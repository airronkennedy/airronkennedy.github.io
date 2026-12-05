/* ==========================================================================
   LIGHT PARADE  -  deep song analyzer (runs in a Web Worker).
   Listens to a song in several passes and returns a show timeline:
   1. Onsets:  512-point spectra every 64 samples (~2.9 ms), log filterbank,
      SuperFlux-style flux (vibrato-suppressing max filter), peak picking with
      sub-frame refinement. Separate kick / snare / hi-hat / pitched curves.
   2. Beat:    tempo that may drift or change (tempogram + Viterbi), beat
      tracking at ~172 fps in two passes, then every beat snapped to the real
      onset it belongs to, so the grid sits exactly on the hits.
   3. Notes:   multi-resolution spectra (8192 / 4096 / 2048) every 11.6 ms,
      harmonic-sum pitch salience for MIDI 28-100, greedy ghost removal
      (octaves and fifths), note tracking with repeated-note splits, onsets
      snapped to the onset pass, velocities.
   4. Harmony: per-beat pitch-class profiles from the notes, chord templates
      with a stay-put bias; bars (3 or 4) from kicks, bass notes and chord
      changes.
   5. Visual curves at ~86 fps (32 bands, chroma, loudness, brightness),
      sections from self-similarity and energy jumps, a scene running order.
   All times are window centres. Nothing leaves the device.
   ========================================================================== */
'use strict';

const ANALYZER_VERSION = 3;
const SR = 22050;
const N = 1024, HOP = 256, FPS = SR / HOP;            // visual pass, ~86 fps
const CN = 512, CHOP = 64, CFPS = SR / CHOP;          // onset pass, ~344.5 fps
const BFPS = CFPS / 2;                                // beat tracking, ~172 fps
const fr = (sec) => Math.max(1, Math.round(sec * FPS));
const cfr = (sec) => Math.max(1, Math.round(sec * CFPS));
const bfr = (sec) => Math.max(1, Math.round(sec * BFPS));
const tV = (f) => (f * HOP + N / 2) / SR;             // time of a visual-pass frame (window centre)
const tC = (f) => (f * CHOP + CN / 2) / SR;           // time of an onset-pass frame
const NB = 32;
const P0 = 28, P1 = 96, NP = P1 - P0 + 1;             // MIDI range for notes (E1..C7)

/* ---------- maths helpers ---------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function hann(n) { const w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)); return w; }
function movingAvg(a, size) {
  const n = a.length, out = new Float32Array(n), h = Math.max(1, size >> 1);
  let s = 0, lo = 0, hi = -1;
  for (let i = 0; i < n; i++) {
    const L = Math.max(0, i - h), R = Math.min(n - 1, i + h);
    while (hi < R) s += a[++hi];
    while (lo < L) s -= a[lo++];
    out[i] = s / (hi - lo + 1);
  }
  return out;
}
function percentile(a, p) {
  const step = Math.max(1, Math.floor(a.length / 6000));
  const s = []; for (let i = 0; i < a.length; i += step) s.push(a[i]);
  s.sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.floor((p / 100) * (s.length - 1)))] : 0;
}
function norm01(a, lo = 2, hi = 99.5) {
  const L = percentile(a, lo), H = percentile(a, hi), d = H - L || 1, out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = clamp((a[i] - L) / d, 0, 1);
  return out;
}
const toBytes = (a) => Uint8Array.from(a, (v) => Math.round(clamp(v, 0, 1) * 255));
const r3 = (v) => Math.round(v * 1000) / 1000;
const r4 = (v) => Math.round(v * 10000) / 10000;
const r2 = (v) => Math.round(v * 100) / 100;
const zs = (a) => { let m = 0, v = 0; for (const x of a) m += x; m /= a.length || 1; for (const x of a) v += (x - m) * (x - m); const sd = Math.sqrt(v / (a.length || 1)) || 1; return Float32Array.from(a, (x) => x / sd); };

function makeFFT(n) {
  const levels = Math.round(Math.log2(n));
  const rev = new Uint32Array(n);
  for (let i = 0; i < n; i++) { let r = 0, x = i; for (let b = 0; b < levels; b++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
  const cs = new Float32Array(n / 2), sn = new Float32Array(n / 2);
  for (let i = 0; i < n / 2; i++) { cs[i] = Math.cos((2 * Math.PI * i) / n); sn[i] = Math.sin((2 * Math.PI * i) / n); }
  const re = new Float32Array(n), im = new Float32Array(n);
  return function (input, out) {
    for (let i = 0; i < n; i++) { re[rev[i]] = input[i]; im[rev[i]] = 0; }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size;
      for (let i = 0; i < n; i += size) {
        for (let j = 0, k = 0; j < half; j++, k += step) {
          const a = i + j, b = a + half;
          const tr = re[b] * cs[k] + im[b] * sn[k], ti = im[b] * cs[k] - re[b] * sn[k];
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
      }
    }
    for (let i = 0; i <= n / 2; i++) out[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
  };
}
/* windowed frame centred at sample c (zero-padded at the edges) */
function frameAt(x, c, n, win, buf) {
  const s = c - (n >> 1);
  if (s >= 0 && s + n <= x.length) for (let i = 0; i < n; i++) buf[i] = x[s + i] * win[i];
  else for (let i = 0; i < n; i++) { const j = s + i; buf[i] = j >= 0 && j < x.length ? x[j] * win[i] : 0; }
}

/* ==========================================================================
   PASS 1  -  ONSETS (~2.9 ms)
   ========================================================================== */
function onsetPass(x, progress) {
  const nF = Math.max(8, Math.floor((x.length - CN) / CHOP) + 1);
  const nb = CN / 2 + 1, binHz = SR / CN;
  /* log filterbank, 12 bands per octave from 40 Hz, merged where bins are too coarse */
  const bands = [];
  let lastHi = 0;
  for (let i = 0; ; i++) {
    const f0 = 40 * Math.pow(2, i / 12), f1 = 40 * Math.pow(2, (i + 1) / 12);
    if (f0 > 10500) break;
    const lo = Math.max(lastHi, Math.floor(f0 / binHz)), hi = Math.max(lo + 1, Math.floor(f1 / binHz));
    if (hi > lo && hi <= nb) { bands.push([lo, hi, (f0 + f1) / 2]); lastHi = hi; }
  }
  const B = bands.length;
  const region = (lo, hi) => bands.map((b) => b[2] >= lo && b[2] < hi);
  const rKick = region(30, 160), rSn1 = region(170, 450), rSn2 = region(1500, 5200), rHat = region(5500, 11000), rPit = region(80, 4200);
  const win = hann(CN), fft = makeFFT(CN), buf = new Float32Array(CN), mag = new Float32Array(nb);
  const MU = 3;                                     // compare with the frame ~9 ms earlier
  const ring = []; for (let k = 0; k <= MU; k++) ring.push(new Float32Array(B));
  const odf = new Float32Array(nF), oKick = new Float32Array(nF), oSnare = new Float32Array(nF), oHat = new Float32Array(nF), oPitch = new Float32Array(nF);
  for (let f = 0; f < nF; f++) {
    frameAt(x, f * CHOP + CN / 2, CN, win, buf);
    fft(buf, mag);
    const cur = ring[f % (MU + 1)];
    for (let b = 0; b < B; b++) { let e = 0; for (let k = bands[b][0]; k < bands[b][1]; k++) e += mag[k]; cur[b] = Math.log10(1 + 25 * e); }
    if (f >= MU) {
      const old = ring[(f - MU) % (MU + 1)];
      let a = 0, kk = 0, ss = 0, hh = 0, pp = 0;
      for (let b = 0; b < B; b++) {
        const ref = Math.max(old[b], b > 0 ? old[b - 1] : 0, b + 1 < B ? old[b + 1] : 0);   // vibrato-proof reference
        const d = cur[b] - ref;
        if (d > 0) { a += d; if (rKick[b]) kk += d; if (rSn1[b] || rSn2[b]) ss += d; if (rHat[b]) hh += d; if (rPit[b]) pp += d; }
      }
      odf[f] = a; oKick[f] = kk; oSnare[f] = ss; oHat[f] = hh; oPitch[f] = pp;
    }
    if ((f & 4095) === 0) progress(0.02 + 0.2 * (f / nF), 'Hearing every onset…');
  }
  return { nF, odf, oKick, oSnare, oHat, oPitch };
}

/* peak picking with adaptive threshold and sub-frame (parabolic) refinement; returns [[t, strength], ...] */
function pickPeaks(sig, fps, tOf, o) {
  const n = sig.length;
  const preMax = Math.round(o.max * fps), avgW = Math.round(o.avg * fps), gap = Math.round(o.gap * fps);
  const mean = movingAvg(sig, avgW * 2 + 1);
  const floor = percentile(sig, o.floorPct);
  const sd = Math.sqrt(sig.reduce((s, v) => s + v * v, 0) / n) || 1;
  const out = []; let last = -1e9;
  for (let i = preMax; i < n - preMax; i++) {
    const v = sig[i];
    if (v < floor || v < mean[i] + o.delta * sd) continue;
    let isMax = true;
    for (let k = i - preMax; k <= i + preMax; k++) if (sig[k] > v || (sig[k] === v && k < i)) { isMax = false; break; }
    if (!isMax) continue;
    const a = sig[i - 1], c = sig[i + 1], den = a - 2 * v + c;
    const off = den < 0 ? clamp((0.5 * (a - c)) / den, -0.5, 0.5) : 0;
    if (i - last < gap) { if (out.length && v > out[out.length - 1].v) { out[out.length - 1] = { i: i + off, v }; last = i; } continue; }
    out.push({ i: i + off, v }); last = i;
  }
  const top = percentile(out.map((p) => p.v), 95) || 1;
  return out.map((p) => [r4(tOf(p.i) + (o.bias || 0)), r2(clamp(p.v / top, 0.1, 1))]);
}

/* ==========================================================================
   PASS 2  -  TEMPO AND BEATS
   ========================================================================== */
function trackTempo(onset, fps) {
  const n = onset.length;
  const minLag = Math.round((60 * fps) / 200), maxLag = Math.round((60 * fps) / 56);
  const W = Math.round(8 * fps), H = Math.round(1 * fps);
  const lags = []; for (let l = minLag; l <= maxLag; l++) lags.push(l);
  const S = lags.length;
  const prior = lags.map((l) => { const bpm = (60 * fps) / l; return Math.exp(-0.5 * Math.pow(Math.log2(bpm / 118) / 0.85, 2)); });
  const centres = [], rows = [], strength = [];
  const seg = new Float32Array(W);
  for (let w0 = 0; w0 + W <= Math.max(W, n); w0 += H) {
    let m = 0; const len = Math.min(W, n - w0);
    if (len < W / 2) break;
    for (let i = 0; i < len; i++) { seg[i] = onset[w0 + i]; m += seg[i]; }
    m /= len;
    for (let i = 0; i < len; i++) seg[i] -= m;
    let a0 = 0; for (let i = 0; i < len; i++) a0 += seg[i] * seg[i];
    a0 = a0 || 1;
    const acf = new Float32Array(2 * maxLag + 2);
    for (let l = minLag; l <= Math.min(2 * maxLag + 1, len - 1); l++) { let s = 0; for (let i = 0; i + l < len; i++) s += seg[i] * seg[i + l]; acf[l] = s / a0; }
    const row = new Float32Array(S); let best = 0;
    for (let k = 0; k < S; k++) {
      const l = lags[k];
      const v = Math.max(0, acf[l]) + 0.5 * Math.max(0, acf[Math.min(acf.length - 1, 2 * l)]);
      row[k] = v * prior[k];
      best = Math.max(best, Math.max(0, acf[l]));
    }
    rows.push(row); strength.push(best); centres.push(w0 + len / 2);
  }
  if (!rows.length) return { period: new Float32Array(n).fill(fps * 0.5), strength: new Float32Array(n).fill(0) };
  const T = rows.length, lam = 1.6;
  let prev = Float32Array.from(rows[0], (v) => v / (Math.max(...rows[0]) || 1));
  const back = [];
  for (let t = 1; t < T; t++) {
    const mx = Math.max(...rows[t]) || 1, cur = new Float32Array(S), bk = new Int16Array(S);
    for (let b = 0; b < S; b++) {
      let bv = -1e9, bi = 0;
      for (let a = Math.max(0, b - 40); a <= Math.min(S - 1, b + 40); a++) { const v = prev[a] - lam * Math.abs(Math.log2(lags[a] / lags[b])); if (v > bv) { bv = v; bi = a; } }
      for (const a of [Math.round(b / 2), Math.min(S - 1, b * 2)]) if (a >= 0 && a < S) { const v = prev[a] - lam * Math.abs(Math.log2(lags[a] / lags[b])); if (v > bv) { bv = v; bi = a; } }
      cur[b] = bv + rows[t][b] / mx; bk[b] = bi;
    }
    back.push(bk); prev = cur;
  }
  let s = 0; for (let k = 1; k < S; k++) if (prev[k] > prev[s]) s = k;
  const path = new Int16Array(T); path[T - 1] = s;
  for (let t = T - 1; t > 0; t--) { s = back[t - 1][s]; path[t - 1] = s; }
  const fine = Array.from(path, (k, t) => {
    const r = rows[t]; if (k <= 0 || k >= S - 1) return lags[k];
    const a = r[k - 1], b = r[k], c = r[k + 1], den = a - 2 * b + c;
    return lags[k] + (den < 0 ? clamp((0.5 * (a - c)) / den, -0.5, 0.5) : 0);
  });
  const med = fine.map((_, t) => { const w = fine.slice(Math.max(0, t - 4), t + 5).sort((a, b) => a - b); return w[w.length >> 1]; });
  for (let t = 0; t < T; t++) { let s2 = 0, c = 0; for (let k = Math.max(0, t - 2); k <= Math.min(T - 1, t + 2); k++) { s2 += med[k]; c++; } fine[t] = s2 / c; }
  const period = new Float32Array(n), str = new Float32Array(n);
  let k = 0;
  for (let i = 0; i < n; i++) {
    while (k + 1 < T && centres[k + 1] <= i) k++;
    const k2 = Math.min(T - 1, k + 1), span = centres[k2] - centres[k] || 1, f = clamp((i - centres[k]) / span, 0, 1);
    period[i] = fine[k] * (1 - f) + fine[k2] * f;
    str[i] = strength[k] * (1 - f) + strength[k2] * f;
  }
  return { period, strength: str };
}

function trackBeats(onset, period, tightness) {
  const n = onset.length;
  let m = 0, v = 0; for (let i = 0; i < n; i++) m += onset[i]; m /= n;
  for (let i = 0; i < n; i++) v += (onset[i] - m) * (onset[i] - m);
  const sd = Math.sqrt(v / n) || 1;
  const score = new Float32Array(n), back = new Int32Array(n).fill(-1);
  for (let t = 0; t < n; t++) {
    const p = period[t], lo = Math.max(0, Math.round(t - 2 * p)), hi = Math.round(t - p / 2);
    let bv = -1e9, bi = -1;
    for (let c = lo; c <= hi; c++) { const r = Math.log((t - c) / p); const val = score[c] - tightness * r * r; if (val > bv) { bv = val; bi = c; } }
    const o = onset[t] / sd;
    if (bi >= 0) { score[t] = o + bv; back[t] = bi; } else score[t] = o;
  }
  let t = Math.max(0, n - Math.round(2 * period[n - 1]));
  for (let i = t; i < n; i++) if (score[i] > score[t]) t = i;
  const beats = [t];
  while (back[t] >= 0) { t = back[t]; beats.push(t); }
  return beats.reverse();
}

/* ==========================================================================
   PASS 3  -  NOTES
   ========================================================================== */
/* per-frame pitch candidates for visual frames [f0, f1) (even frames only); x may be a slice starting at sample `offset` */
function noteFrames(x, offset, f0, f1, onProgress) {
  const f0s = new Float32Array(NP); for (let p = 0; p < NP; p++) f0s[p] = 440 * Math.pow(2, (p + P0 - 69) / 12);
  const specs = [
    { n: 8192, every: 2 },   // bass: fine frequency resolution
    { n: 4096, every: 1 },   // middle
    { n: 2048, every: 1 }    // high: fine time resolution
  ].map((s) => {
    const nb = s.n / 2 + 1;
    /* whitening window per bin: about a third of an octave */
    const wl = new Int32Array(nb), wh = new Int32Array(nb);
    const minHalf = Math.round(40 / (SR / s.n));
    for (let k = 0; k < nb; k++) { const half = Math.max(minHalf, Math.round(k * 0.15)); wl[k] = Math.max(0, k - half); wh[k] = Math.min(nb - 1, k + half); }
    return Object.assign(s, { fft: makeFFT(s.n), win: hann(s.n), buf: new Float32Array(s.n), mag: new Float32Array(nb), Y: new Float32Array(nb), Rz: new Float32Array(nb), cum: new Float64Array(nb + 1), wl, wh, binHz: SR / s.n });
  });
  const specOf = (p) => (p + P0 < 47 ? 0 : p + P0 < 77 ? 1 : 2);
  const maxH = (p) => Math.max(3, Math.min(12, Math.floor(5000 / f0s[p])));
  const g = (f0, h) => (f0 + 27) / (h * f0 + 320);                 // Klapuri's partial weighting
  const counts = [], vals = [], tops = [];
  const amps = new Float32Array(16);
  /* partial tables: bin and weight of every harmonic of every pitch, computed once */
  const PB = [], PW = [], PN = new Int32Array(NP);
  for (let p = 0; p < NP; p++) {
    const s = specs[specOf(p)], nh = maxH(p), kb = new Int32Array(nh + 1), w = new Float32Array(nh + 1);
    let n = 0;
    for (let h = 1; h <= nh; h++) { const k0 = Math.floor((f0s[p] * h) / s.binHz); if (k0 + 2 >= s.Y.length) break; kb[h] = k0; w[h] = g(f0s[p], h); n = h; }
    PB.push(kb); PW.push(w); PN[p] = n;
  }
  const salAt = (p) => {
    const R = specs[specOf(p)].Rz, kb = PB[p], w = PW[p], nh = PN[p];
    let acc = 0;
    for (let h = 1; h <= nh; h++) {
      const k0 = kb[h];
      let a = R[k0] > R[k0 + 1] ? R[k0] : R[k0 + 1];
      if (h > 1) { if (R[k0 - 1] > a) a = R[k0 - 1]; if (R[k0 + 2] > a) a = R[k0 + 2]; }
      amps[h] = a; acc += w[h] * a;
    }
    return acc;
  };
  const fundAt = (p) => { const R = specs[specOf(p)].Rz, k0 = PB[p][1]; return R[k0] > R[k0 + 1] ? R[k0] : R[k0 + 1]; };
  /* harmonicity: a pitched note has clear peaks at its partials and valleys between them; a drum hit is flat noise */
  const harmonicity = (p) => {
    const s = specs[specOf(p)], Y = s.Y, nh = Math.min(6, PN[p]);
    let pk = 0, va = 0;
    for (let h = 1; h <= nh; h++) {
      const k0 = PB[p][h]; pk += Math.max(Y[k0], Y[k0 + 1]);
      const kv = Math.round(((h + 0.5) * f0s[p]) / s.binHz); if (kv + 1 < Y.length) va += Math.min(Y[kv], Y[kv - 1] || Y[kv], Y[kv + 1]);
      if (h === 1) { const kl = Math.round((0.5 * f0s[p]) / s.binHz); if (kl > 0) va += Y[kl]; }
    }
    return pk / (va + 1e-6);
  };
  const cancel = (p) => {
    /* remove this note's partials from every resolution, smoothed so a shared partial keeps what isn't ours */
    for (const s of specs) {
      const R = s.Rz, nh = Math.max(3, Math.min(14, Math.floor(5200 / f0s[p])));
      const a = new Float32Array(nh + 2), ks = new Int32Array(nh + 2);
      for (let h = 1; h <= nh; h++) {
        const kf = (f0s[p] * h) / s.binHz, k0 = Math.round(kf);
        if (k0 + 1 >= R.length) break;
        ks[h] = k0; a[h] = Math.max(R[k0 - 1] || 0, R[k0], R[k0 + 1]);
      }
      for (let h = 1; h <= nh; h++) {
        if (!ks[h]) continue;
        const nbh = [a[h - 1] || a[h], a[h], a[h + 1] || a[h]];
        const sm = Math.min(a[h], (nbh[0] + nbh[1] + nbh[2]) / 3 * TUNE.smooth);
        for (let k = ks[h] - 2; k <= ks[h] + 2; k++) if (k > 0 && k < R.length) R[k] = Math.max(0, R[k] - sm * (k === ks[h] ? 1 : Math.abs(k - ks[h]) === 1 ? 0.8 : 0.35));
      }
    }
  };
  for (const s of specs) s.done = false;
  for (let f = f0; f < f1; f += 2) {                 // pitch frames every ~23 ms; attacks come from the onset pass
    const c = f * HOP + N / 2 - offset;
    for (const s of specs) {
      if (f % (s.every * 2) === 0 || !s.done) {
        s.done = true;
        frameAt(x, c, s.n, s.win, s.buf);
        s.fft(s.buf, s.mag);
        const gn = 4 / s.n, nb = s.mag.length;
        s.cum[0] = 0; for (let k = 0; k < nb; k++) { s.mag[k] *= gn; s.cum[k + 1] = s.cum[k] + s.mag[k] * s.mag[k]; }
        for (let k = 0; k < nb; k++) { const sig = Math.sqrt((s.cum[s.wh[k] + 1] - s.cum[s.wl[k]]) / (s.wh[k] - s.wl[k] + 1)) + 1e-7; s.Y[k] = s.mag[k] * Math.pow(sig, -0.67); }
      }
      s.Rz.set(s.Y);
    }
    const list = [];
    let first = 0;
    let gate = 0; for (let p = 0; p < NP; p++) gate = Math.max(gate, fundAt(p));
    gate *= 0.06;                                      // pitches with nothing at their fundamental can be skipped
    const banned = new Uint8Array(NP);
    const used = new Uint8Array(NP);
    for (let voice = 0; voice < 7; voice++) {
      let bp = -1, bv = 0;
      for (let p = 0; p < NP; p++) {
        if (banned[p] || used[p] || fundAt(p) < gate) continue;
        const v = salAt(p);
        if (v > bv) {
          /* the fundamental must really be there (rejects undertone ghosts) */
          let side = 0; for (let h = 2; h <= Math.min(4, maxH(p)); h++) side = Math.max(side, amps[h]);
          if (amps[1] < (p + P0 < 40 ? 0.05 : 0.18) * side) continue;
          bv = v; bp = p;
        }
      }
      if (bp < 0) break;
      if (harmonicity(bp) < TUNE.harm) { banned[bp] = 1; voice--; if (banned.reduce((a, b) => a + b, 0) > 12) break; continue; }
      if (bp >= 12 && bp + P0 < 52) {                  // in the bass, prefer the lower octave when it's really there too
        const lv = salAt(bp - 12);
        let side = 0; for (let h = 2; h <= Math.min(4, maxH(bp - 12)); h++) side = Math.max(side, amps[h]);
        const lowFund = amps[1]; salAt(bp); const ownFund = amps[1];
        if (lv >= TUNE.octDown * bv && lowFund >= 0.35 * ownFund && lowFund >= 0.12 * side) { bp -= 12; bv = lv; }
      }
      if (voice === 0) first = bv;
      else if (bv < 0.2 * first) break;
      list.push(bp, bv);
      used[bp] = 1;
      cancel(bp);
    }
    /* overtone check: a pitch sitting on another note's 2nd/3rd/4th/5th/6th partial must be clearly stronger than that partial would be */
    const keep = [];
    for (let i = 0; i < list.length; i += 2) {
      const q = list[i], sq = list[i + 1];
      let ghost = false;
      for (let j = 0; j < list.length; j += 2) {
        const pl = list[j], d = q - pl;
        const need = d === 12 ? TUNE.g12 : d === 19 ? TUNE.g19 : d === 24 || d === 28 || d === 31 ? TUNE.gHi : d === 34 || d === 36 ? TUNE.gHi * 0.93 : d === 38 || d === 40 ? TUNE.gHi * 0.85 : 0;
        if (need) {
          if (sq < need * list[j + 1]) { ghost = true; break; }
        }
      }
      if (!ghost) keep.push(q, sq);
    }
    counts.push(keep.length / 2); for (const v of keep) vals.push(v); tops.push(first);
    if ((f & 255) === 0 && onProgress) onProgress((f - f0) / (f1 - f0));
  }
  return { f0, f1, counts: Uint8Array.from(counts), vals: Float32Array.from(vals), tops: Float32Array.from(tops) };
}

/* all frames, split across several workers when the browser allows (results are the same either way) */
async function noteFramesAll(x, nFV, progress) {
  let K = 1;
  try {
    if (typeof Worker !== 'undefined' && typeof self !== 'undefined' && self.location) {
      K = Math.max(1, Math.min(4, ((typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 2) - 1));
      const forced = parseInt(new URLSearchParams(self.location.search).get('k'), 10);   // test hook
      if (forced > 0) K = Math.min(8, forced);
    }
  } catch (e) { K = 1; }
  const say = (fr) => progress(0.3 + 0.45 * fr, 'Finding every note…');
  if (K > 1 && nFV > 4000) {
    try {
      const chunk = Math.ceil(nFV / K / 4) * 4, prog = new Float32Array(K), jobs = [];
      for (let k = 0; k < K; k++) {
        const f0 = k * chunk, f1 = Math.min(nFV, f0 + chunk); if (f0 >= f1) break;
        const s0 = Math.max(0, f0 * HOP + N / 2 - 4200), s1 = Math.min(x.length, f1 * HOP + N / 2 + 4200);
        const part = x.slice(s0, s1);
        jobs.push(new Promise((res, rej) => {
          const w = new Worker(self.location.href);
          w.onmessage = (e) => { const m = e.data; if (m.type === 'frames-progress') { prog[k] = m.p; say(prog.reduce((a, b) => a + b, 0) / K); } else if (m.type === 'frames-done') { w.terminate(); res(m.result); } else { w.terminate(); rej(new Error(m.message || 'worker failed')); } };
          w.onerror = (e) => { w.terminate(); rej(new Error((e && e.message) || 'worker failed')); };
          w.postMessage({ cmd: 'frames', pcm: part.buffer, offset: s0, f0, f1 }, [part.buffer]);
        }));
      }
      return await Promise.all(jobs);
    } catch (e) { /* fall back to doing it here */ }
  }
  return [noteFrames(x, 0, 0, nFV, say)];
}

function notePass(parts, nFV, onsets, progress, kicks) {
  const cands = new Array(nFV), frameTop = new Float32Array(nFV);
  for (const pt of parts) {
    let o = 0;
    for (let f = pt.f0, j = 0; f < pt.f1; f += 2, j++) {
      const n = pt.counts[j], l = Array.from(pt.vals.subarray(o, o + 2 * n)); o += 2 * n;
      cands[f] = l; frameTop[f] = pt.tops[j];
      if (f + 1 < nFV) { cands[f + 1] = l; frameTop[f + 1] = pt.tops[j]; }
    }
  }
  for (let f = 0; f < nFV; f++) if (!cands[f]) cands[f] = [];
  /* global floor: ignore candidates far below the song's typical strongest voice */
  const floorAbs = 0.1 * percentile(frameTop, 90);
  const sal = new Float32Array(nFV * NP);
  for (let f = 0; f < nFV; f++) { const l = cands[f]; for (let i = 0; i < l.length; i += 2) if (l[i + 1] >= floorAbs) sal[f * NP + l[i]] = l[i + 1]; }

  /* track notes per pitch */
  const notes = [];
  const onT = onsets.map((o) => o[0]);
  const nearOnset = (t, before, after, minS) => {
    let lo = 0, hi = onT.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (onT[m] < t - before) lo = m + 1; else hi = m; }
    let best = -1, bs = 0;
    for (let i = lo; i < onT.length && onT[i] <= t + after; i++) { if (onsets[i][1] < (minS || 0)) continue; const sc = onsets[i][1] * Math.exp(-Math.pow((onT[i] - t) / 0.04, 2)); if (sc > bs) { bs = sc; best = i; } }
    return best;
  };
  const onF = new Uint8Array(nFV);
  for (const o of onsets) if (o[1] >= 0.3) { const f = Math.round((o[0] - N / 2 / SR) * FPS); if (f >= 0 && f < nFV) onF[f] = 1; }
  for (let p = 0; p < NP; p++) {
    const minLen = p + P0 < 48 ? 0.12 : 0.07;
    let start = -1, last = -1, peak = 0, early = 0;
    const flush = (endF) => {
      if (start < 0) return;
      const on = tV(start), off = tV(endF) + HOP / SR;
      if (off - on >= minLen) notes.push({ on, off, p: p + P0, v: early || peak });
      start = -1; peak = 0; early = 0;
    };
    for (let f = 0; f < nFV; f++) {
      const s = sal[f * NP + p];
      if (s > 0) {
        if (start < 0) start = f;
        else if (f - last > 3 && (f - last > 9 || nearOnset(tV(f), 0.04, 0.04, 0.2) >= 0)) { flush(last); start = f; }   // short dropouts without a new attack are the same note
        else if (f >= start + 6 && onF[f]) {          // a re-strike of the same pitch: an attack lands and the pitch holds or swells
          const before = Math.min(sal[(f - 1) * NP + p] || s, sal[(f - 2) * NP + p] || s);
          let after = 0; for (let k = f; k < Math.min(nFV, f + 4); k++) after = Math.max(after, sal[k * NP + p]);
          if (after >= TUNE.restrike * before) { flush(f - 1); start = f; }
        }
        last = f; peak = Math.max(peak, s);
        if (f - start < 10) early = Math.max(early, s);
      } else if (start >= 0 && f - last > 9) flush(last);
    }
    flush(last);
  }
  const top = percentile(notes.map((n) => n.v), 95) || 1;
  for (const n of notes) {
    /* long analysis windows hear a note before it starts: look for its attack mostly AFTER the detected start */
    const reach = n.p < 47 ? [0.1, 0.12] : n.p < 77 ? [0.07, 0.1] : [0.06, 0.07];
    const k = nearOnset(n.on + (reach[1] - reach[0]) / 2, (reach[0] + reach[1]) / 2, (reach[0] + reach[1]) / 2, 0.1);
    if (k >= 0) n.on = onT[k]; else if (n.p < 47) n.on += 0.09;
    if (n.off <= n.on + 0.03) n.off = n.on + 0.06;
    n.v = clamp(n.v / top, 0.05, 1);
  }
  notes.sort((a, b) => a.on - b.on || a.p - b.p);
  /* drop faint leftovers that start under a much stronger note */
  const kickT = (kicks || []).map((k) => k[0]);
  const nearKick = (t) => { let lo = 0, hi = kickT.length; while (lo < hi) { const m = (lo + hi) >> 1; if (kickT[m] < t - 0.035) lo = m + 1; else hi = m; } return lo < kickT.length && kickT[lo] <= t + 0.035; };
  const kept = notes.filter((n, i) => {
    if (n.p < 50 && n.off - n.on < 0.16 && nearKick(n.on)) return false;
    let m = 0;
    for (let j = i - 1; j >= 0 && notes[j].on > n.on - 1.5; j--) if (notes[j].off > n.on + 0.02) m = Math.max(m, notes[j].v);
    for (let j = i + 1; j < notes.length && notes[j].on < n.on + 0.1; j++) m = Math.max(m, notes[j].v);
    return n.v >= TUNE.prune * m;
  });
  return { notes: kept, sal };
}

/* chords per beat from the notes' pitch-class profile */
const CHORD_T = [];
for (let r = 0; r < 12; r++) for (const [q, iv] of [[0, [0, 4, 7]], [1, [0, 3, 7]]]) CHORD_T.push({ r, q, pcs: iv.map((i) => (r + i) % 12) });
function chordsFromNotes(notes, beats, duration) {
  if (beats.length < 2) return [];
  const prof = beats.map(() => new Float32Array(12));
  for (const n of notes) {
    for (let i = 0; i + 1 < beats.length; i++) {
      const a = Math.max(n.on, beats[i]), b = Math.min(n.off, beats[i + 1]);
      if (b > a) prof[i][n.p % 12] += (b - a) * n.v * (n.p < 52 ? 2.2 : 1);
      if (beats[i] > n.off) break;
    }
  }
  const out = []; let prev = -1;
  for (let i = 0; i + 1 < beats.length; i++) {
    const pr = prof[i]; let tot = 0; for (const v of pr) tot += v;
    if (tot < 1e-4) { if (prev !== -2) { out.push([r3(beats[i]), -1, -1]); prev = -2; } continue; }
    let best = -1, bs = -1e9;
    CHORD_T.forEach((c, k) => {
      let sc = 0; for (let pc = 0; pc < 12; pc++) { const w = pc === c.pcs[0] ? 1.0 : pc === c.pcs[1] ? 0.85 : pc === c.pcs[2] ? 0.8 : -0.45; sc += w * pr[pc]; }
      sc /= tot; if (k === prev) sc += 0.22;
      if (sc > bs) { bs = sc; best = k; }
    });
    if (bs < 0.25) best = -2;
    if (best !== prev) { out.push(best === -2 ? [r3(beats[i]), -1, -1] : [r3(beats[i]), CHORD_T[best].r, CHORD_T[best].q]); prev = best; }
  }
  return out;
}

/* ==========================================================================
   MAIN
   ========================================================================== */
const ONSET_BIAS = 0;
/* note-finder tuning (measured on reference songs with every note known) */
const TUNE = { smooth: 1.5, g12: 0.62, g19: 0.55, gHi: 0.55, prune: 0.32, restrike: 1.1, octDown: 0.7, harm: 2.9 };     // measured on reference material; window-centre times already line up

async function analyze(x, progress, dbg) {
  const duration = x.length / SR;
  const T0 = N / 2 / SR;

  /* ---- 1. onsets ---- */
  const O = onsetPass(x, progress);
  const onsets = pickPeaks(O.odf, CFPS, tC, { max: 0.03, avg: 0.1, gap: 0.03, delta: 0.35, floorPct: 35, bias: ONSET_BIAS });
  const kicks = pickPeaks(O.oKick, CFPS, tC, { max: 0.05, avg: 0.15, gap: 0.1, delta: 0.6, floorPct: 55, bias: ONSET_BIAS });
  const snares = pickPeaks(O.oSnare, CFPS, tC, { max: 0.05, avg: 0.15, gap: 0.1, delta: 0.7, floorPct: 60, bias: ONSET_BIAS });
  const hats = pickPeaks(O.oHat, CFPS, tC, { max: 0.025, avg: 0.1, gap: 0.05, delta: 0.5, floorPct: 55, bias: ONSET_BIAS });
  progress(0.24, `Heard ${onsets.length.toLocaleString()} onsets`);

  /* ---- visual pass: spectrum bands, chroma, loudness, section features ---- */
  const nF = Math.max(8, Math.floor((x.length - N) / HOP) + 1);
  const nb = N / 2 + 1, binHz = SR / N;
  const bin = (hz) => clamp(Math.round(hz / binHz), 1, nb - 1);
  const win = hann(N), fft = makeFFT(N), buf = new Float32Array(N), mag = new Float32Array(nb);
  const rms = new Float32Array(nF), eLow = new Float32Array(nF), eMid = new Float32Array(nF), eHigh = new Float32Array(nF);
  const SEG = fr(0.5), SEGT = SEG / FPS, nSeg = Math.ceil(nF / SEG), DIMS = 36;
  const feat = new Float32Array(nSeg * DIMS);
  const edges = []; for (let i = 0; i <= 24; i++) edges.push(bin(40 * Math.pow(10000 / 40, i / 24)));
  const chromaOf = new Int8Array(nb).fill(-1);
  for (let k = bin(80); k <= bin(4000); k++) chromaOf[k] = ((Math.round(12 * Math.log2((k * binHz) / 440) + 69) % 12) + 12) % 12;
  const kLo = [bin(30), bin(150)], kMid = [bin(150), bin(2000)], kHi = [bin(2000), bin(10000)];
  const vEdges = []; for (let i = 0; i <= NB; i++) vEdges.push(30 * Math.pow(10500 / 30, i / NB));
  const vLo = new Int32Array(NB), vHi = new Int32Array(NB);
  for (let b = 0; b < NB; b++) { vLo[b] = Math.max(1, Math.floor(vEdges[b] / binHz)); vHi[b] = Math.max(vLo[b] + 1, Math.floor(vEdges[b + 1] / binHz)); }
  const bandDb = new Float32Array(nF * NB), chromaRaw = new Float32Array(nF * 12), centroid = new Float32Array(nF);
  for (let f = 0; f < nF; f++) {
    frameAt(x, f * HOP + N / 2, N, win, buf);
    fft(buf, mag);
    let tot = 0, lo = 0, mi = 0, hi = 0, cw = 0, cm = 0;
    for (let k = 1; k < nb; k++) {
      const m2 = mag[k] * mag[k]; tot += m2;
      if (k >= kLo[0] && k < kLo[1]) lo += m2; else if (k >= kMid[0] && k < kMid[1]) mi += m2; else if (k >= kHi[0] && k < kHi[1]) hi += m2;
      if (chromaOf[k] >= 0) chromaRaw[f * 12 + chromaOf[k]] += mag[k];
      cw += mag[k] * k; cm += mag[k];
    }
    rms[f] = Math.sqrt(tot / nb); eLow[f] = Math.sqrt(lo); eMid[f] = Math.sqrt(mi); eHigh[f] = Math.sqrt(hi);
    centroid[f] = cm > 0 ? Math.log2(1 + ((cw / cm) * binHz) / 100) : 0;
    for (let b = 0; b < NB; b++) { let e = 0; for (let k = vLo[b]; k < vHi[b]; k++) e += mag[k] * mag[k]; bandDb[f * NB + b] = 10 * Math.log10(e / (vHi[b] - vLo[b]) + 1e-9); }
    const s = Math.floor(f / SEG) * DIMS;
    for (let b = 0; b < 24; b++) { let e = 0; for (let k = edges[b]; k < Math.max(edges[b] + 1, edges[b + 1]); k++) e += mag[k] * mag[k]; feat[s + b] += Math.log1p(50 * Math.sqrt(e)); }
    for (let k = 1; k < nb; k++) if (chromaOf[k] >= 0) feat[s + 24 + chromaOf[k]] += mag[k];
    if ((f & 1023) === 0) progress(0.24 + 0.06 * (f / nF), 'Mapping the spectrum…');
  }
  const E = norm01(movingAvg(rms, fr(0.14)));
  const LOW = norm01(movingAvg(eLow, fr(0.06))), MID = norm01(movingAvg(eMid, fr(0.06))), HIGH = norm01(movingAvg(eHigh, fr(0.06)));
  /* onset curve for the visuals: the crisp curve, max-pooled into each visual frame */
  const onV = new Float32Array(nF);
  for (let f = 0; f < nF; f++) { const c0 = Math.max(0, Math.round((tV(f) - 0.006) * CFPS - CN / 2 / CHOP)); let m = 0; for (let k = c0; k < Math.min(O.nF, c0 + 4); k++) m = Math.max(m, O.odf[k]); onV[f] = m; }
  const ON = norm01(onV, 5, 99.5);
  const bands = new Uint8Array(nF * NB), col = new Float32Array(nF);
  for (let b = 0; b < NB; b++) {
    for (let f = 0; f < nF; f++) col[f] = bandDb[f * NB + b];
    const lo = percentile(col, 12), hi = percentile(col, 99.7), d = Math.max(6, hi - lo);
    for (let f = 0; f < nF; f++) bands[f * NB + b] = Math.round(clamp((col[f] - lo) / d, 0, 1) * 255);
  }
  const chroma = new Uint8Array(nF * 12);
  for (let f = 0; f < nF; f++) { let mx = 0; for (let c = 0; c < 12; c++) mx = Math.max(mx, chromaRaw[f * 12 + c]); if (mx > 0) for (let c = 0; c < 12; c++) chroma[f * 12 + c] = Math.round((chromaRaw[f * 12 + c] / mx) * 255); }
  const loudDb = new Float32Array(nF); for (let f = 0; f < nF; f++) loudDb[f] = 20 * Math.log10(rms[f] + 1e-6);
  const LOUD = norm01(movingAvg(loudDb, fr(0.03)), 3, 99.7);
  const CENT = norm01(movingAvg(centroid, fr(0.1)), 3, 97);

  /* ---- 2. tempo and beats ---- */
  const nB = Math.floor(O.nF / 2);
  const pool = (a) => { const o = new Float32Array(nB); for (let i = 0; i < nB; i++) o[i] = Math.max(a[2 * i], a[2 * i + 1]); return o; };
  const sub = (a, w) => { const m = movingAvg(a, w), o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.max(0, a[i] - m[i]); return o; };
  const W5 = bfr(0.5);
  const zK = zs(sub(pool(O.oKick), W5)), zS = zs(sub(pool(O.oSnare), W5)), zH = zs(sub(pool(O.oHat), W5)), zA = zs(sub(pool(O.odf), W5)), zP = zs(sub(pool(O.oPitch), W5));
  const beatOn = new Float32Array(nB);
  for (let i = 0; i < nB; i++) beatOn[i] = 1.0 * zK[i] + 0.8 * zS[i] + 0.6 * zA[i] + 0.5 * zP[i] + 0.2 * zH[i];
  const beatSm = new Float32Array(nB);
  for (let i = 0; i < nB; i++) beatSm[i] = (2 * beatOn[i] + (beatOn[i - 1] || 0) + (beatOn[i + 1] || 0)) / 4;
  const tB = (i) => tC(2 * i + 0.5);
  /* tempo on a half-rate copy (cheaper), then back to beat-rate frames */
  const nQ = nB >> 1, q = new Float32Array(nQ);
  for (let i = 0; i < nQ; i++) q[i] = Math.max(beatSm[2 * i], beatSm[2 * i + 1]);
  const TQ = trackTempo(q, BFPS / 2);
  const period = new Float32Array(nB), strength = new Float32Array(nB);
  for (let i = 0; i < nB; i++) { const j = Math.min(nQ - 1, i >> 1); period[i] = TQ.period[j] * 2; strength[i] = TQ.strength[j]; }
  /* notes first: the bass line helps decide which side of the beat is "on" */
  progress(0.27, 'Finding every note…');
  const NT = notePass(await noteFramesAll(x, nF, progress), nF, onsets, progress, kicks);
  const notes = NT.notes;
  progress(0.76, `Found ${notes.length.toLocaleString()} notes · locking the beat…`);
  let beatFrames = trackBeats(beatSm, period, 120);
  if (beatFrames.length > 12) {
    const ivs = beatFrames.slice(1).map((f, i) => f - beatFrames[i]);
    const local = ivs.map((_, i) => { const w = ivs.slice(Math.max(0, i - 6), i + 7).sort((a, b) => a - b); return w[w.length >> 1] * 0.5 + (w.reduce((a, b) => a + b) / w.length) * 0.5; });
    const p2 = new Float32Array(nB); let j = 0;
    for (let f = 0; f < nB; f++) { while (j + 1 < local.length && beatFrames[j + 1] <= f) j++; p2[f] = 0.5 * local[Math.min(j, local.length - 1)] + 0.5 * period[f]; }
    beatFrames = trackBeats(beatSm, p2, 120);
  }
  /* confidence */
  const around = movingAvg(beatSm, bfr(4));
  let conf = beatFrames.map((f) => {
    let pk = 0, drum = 0;
    for (let j = Math.max(0, f - 6); j <= Math.min(nB - 1, f + 6); j++) { pk = Math.max(pk, beatSm[j]); drum = Math.max(drum, zK[j], zS[j], 0.7 * zP[j]); }
    const ratio = pk / (around[f] + 1e-6);
    let c = 0.55 * clamp(strength[f] / 0.32, 0, 1) + 0.45 * clamp(ratio / 2.4, 0, 1);
    c *= clamp(drum / 1.5, 0.35, 1);
    const ef = Math.min(nF - 1, Math.round((tB(f) - T0) * FPS));
    if (E[ef] < 0.06) c *= E[ef] / 0.06;
    return c;
  });
  conf = conf.map((c, i) => (c + (conf[i - 1] ?? c) + (conf[i + 1] ?? c)) / 3);
  /* snap every beat to the real onset it belongs to (crisp grid) */
  const onT = onsets.map((o) => o[0]);
  const snapBeat = (t, reach) => {
    let lo = 0, hi = onT.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (onT[m] < t - reach) lo = m + 1; else hi = m; }
    let best = -1, bs = 0;
    for (let i = lo; i < onT.length && onT[i] <= t + reach; i++) { const sc = onsets[i][1] * Math.exp(-Math.pow((onT[i] - t) / 0.025, 2)); if (sc > bs) { bs = sc; best = i; } }
    return best >= 0 && onsets[best][1] >= 0.2 ? onT[best] : t;
  };
  /* phase check: kicks, bass notes and note attacks should sit ON the beat, not between beats */
  let raw = beatFrames.map((f) => tB(f));
  const noteOnT = notes.map((n) => n.on);
  const evid = (t) => {
    const fi = Math.round((t - tB(0)) * BFPS);
    let k = 0; for (let j = Math.max(0, fi - 6); j <= Math.min(nB - 1, fi + 6); j++) k = Math.max(k, zK[j]);
    let bass = 0, mass = 0;
    let lo = 0, hi = noteOnT.length; while (lo < hi) { const m = (lo + hi) >> 1; if (noteOnT[m] < t - 0.045) lo = m + 1; else hi = m; }
    for (let i = lo; i < notes.length && noteOnT[i] <= t + 0.045; i++) { mass += notes[i].v; if (notes[i].p < 52) bass = Math.max(bass, notes[i].v); }
    return 0.35 * Math.min(k, 6) + 1.6 * bass + 0.5 * Math.min(mass, 3);
  };
  if (raw.length > 8) {
    const on = raw.map(evid), mid = raw.map((t, i) => (i + 1 < raw.length ? evid((t + raw[i + 1]) / 2) : 0));
    const flip = raw.map((_, i) => { let a = 0, b = 0; for (let j = Math.max(0, i - 8); j <= Math.min(raw.length - 2, i + 8); j++) { a += on[j]; b += mid[j]; } return b > a * 1.2 ? 1 : 0; });
    const sm = flip.map((_, i) => { const w = flip.slice(Math.max(0, i - 6), i + 7); return w.reduce((x, y) => x + y, 0) * 2 > w.length ? 1 : 0; });
    raw = raw.map((t, i) => (sm[i] && i + 1 < raw.length ? (t + raw[i + 1]) / 2 : t));
  }
  let beats = raw.map((t) => snapBeat(t, 0.05));
  for (let i = 1; i < beats.length; i++) if (beats[i] <= beats[i - 1] + 0.12) beats[i] = Math.max(tB(beatFrames[i]), beats[i - 1] + 0.12);
  const musicStartIdx = Math.max(0, conf.findIndex((c) => c > 0.45));
  const musicStart = beats.length ? beats[musicStartIdx] : 0;
  if (dbg) Object.assign(dbg, { period, strength, beatSm, onsets });

  /* ---- 4. harmony ---- */
  const chords = chordsFromNotes(notes, beats, duration);
  progress(0.8, 'Reading the chords…');

  /* ---- 5. sections (novelty on timbre + harmony, plus energy jumps) ---- */
  const segE = new Float32Array(nSeg);
  for (let s = 0; s < nSeg; s++) { let e = 0, c = 0; for (let f = s * SEG; f < Math.min(nF, (s + 1) * SEG); f++) { e += E[f]; c++; } segE[s] = c ? e / c : 0; }
  const fcopy = new Float32Array(feat.length);
  for (let s = 0; s < nSeg; s++) {
    let cs = 0; for (let d = 24; d < 36; d++) cs += feat[s * DIMS + d];
    for (let d = 0; d < 24; d++) fcopy[s * DIMS + d] = feat[s * DIMS + d] / SEG;
    for (let d = 24; d < 36; d++) fcopy[s * DIMS + d] = cs > 0 ? 0.7 * Math.sqrt(feat[s * DIMS + d] / cs) : 0;
  }
  const meanF = new Float32Array(DIMS);
  for (let s = 0; s < nSeg; s++) for (let d = 0; d < DIMS; d++) meanF[d] += fcopy[s * DIMS + d] / nSeg;
  for (let s = 0; s < nSeg; s++) for (let d = 0; d < DIMS; d++) fcopy[s * DIMS + d] -= meanF[d];
  const nov16 = novelty(fcopy, DIMS, 16), nov8 = novelty(fcopy, DIMS, 8);
  const nov = nov16.map((v, i) => v + 0.5 * nov8[i]);
  progress(0.9, 'Finding the sections…');
  const cands = [];
  for (let s = 2; s < nSeg - 2; s++) if (nov[s] > 0.15 && nov[s] >= nov[s - 1] && nov[s] >= nov[s + 1] && nov[s] >= nov[s - 2] && nov[s] >= nov[s + 2]) cands.push({ t: s * SEGT + T0, w: nov[s] });
  for (let s = 6; s < nSeg - 6; s++) {
    let b = 0, a = 0; for (let k = 1; k <= 6; k++) { b += segE[s - k]; a += segE[s + k - 1]; }
    const j = (a - b) / 6;
    let isMax = true; for (let k = -3; k <= 3; k++) { if (!k) continue; const qq = s + k; let bb = 0, aa = 0; for (let m = 1; m <= 6; m++) { bb += segE[qq - m] || 0; aa += segE[qq + m - 1] || 0; } if (Math.abs((aa - bb) / 6) > Math.abs(j)) isMax = false; }
    if (Math.abs(j) > 0.2 && isMax) cands.push({ t: s * SEGT + T0, w: 1 + Math.abs(j), jump: j });
  }
  cands.sort((p, qq) => qq.w - p.w);
  const MIN_LEN = 7, MAX_LEN = 28;
  const chosen = [];
  for (const c of cands) if (c.t > MIN_LEN * 0.8 && c.t < duration - 4 && chosen.every((d) => Math.abs(d.t - c.t) >= MIN_LEN)) chosen.push(c);
  chosen.sort((p, qq) => p.t - qq.t);
  const win1 = FPS;
  const change = (f) => {
    if (f - win1 < 0 || f + win1 >= nF) return 0;
    let d = 0;
    for (const c of [E, LOW, MID, HIGH, ON]) { let a = 0, b = 0; for (let k = 0; k < win1; k++) { a += c[f - 1 - k]; b += c[f + k]; } d += Math.abs(b - a) / win1; }
    return d;
  };
  for (const c of chosen) {
    const f0 = Math.round((c.t - T0) * FPS), r = Math.round((c.jump ? 3 : 2.5) * FPS);
    let bf = f0, bv = -1;
    for (let f = Math.max(win1, f0 - r); f <= Math.min(nF - win1 - 1, f0 + r); f++) { const v = change(f); if (v > bv) { bv = v; bf = f; } }
    c.t = tV(bf);
  }
  const snap = (t) => { if (!beats.length) return t; let k = 0, bd = 1e9; for (let i = 0; i < beats.length; i++) { const d = Math.abs(beats[i] - t); if (d < bd) { bd = d; k = i; } } return bd < 0.35 ? beats[k] : t; };
  let bounds = [0, ...chosen.map((c) => snap(c.t)), duration];
  const jumps = new Map(chosen.filter((c) => c.jump).map((c) => [snap(c.t), c.jump]));
  const split = [0];
  for (let i = 1; i < bounds.length; i++) {
    const a = bounds[i - 1], b = bounds[i], parts = Math.ceil((b - a) / MAX_LEN);
    for (let p = 1; p < parts; p++) split.push(snap(a + ((b - a) * p) / parts));
    split.push(b);
  }
  bounds = split.filter((t, i) => i === 0 || t - split[i - 1] > 2);
  const sections = [];
  for (let i = 0; i + 1 < bounds.length; i++) {
    const a = bounds[i], b = bounds[i + 1];
    const f0 = Math.floor(a * FPS), f1 = Math.max(f0 + 1, Math.floor(b * FPS));
    let e = 0, l = 0, h = 0; for (let f = f0; f < Math.min(nF, f1); f++) { e += E[f]; l += LOW[f]; h += HIGH[f]; }
    const cnt = Math.max(1, Math.min(nF, f1) - f0);
    const s0 = Math.floor(a / SEGT), s1 = Math.max(s0 + 1, Math.floor(b / SEGT));
    const v = new Float32Array(DIMS);
    for (let s = s0; s < Math.min(nSeg, s1); s++) for (let d = 0; d < DIMS; d++) v[d] += fcopy[s * DIMS + d];
    const hits = kicks.filter((k) => k[0] >= a && k[0] < b).length + snares.filter((k) => k[0] >= a && k[0] < b).length;
    let cs = 0, cn = 0; beats.forEach((t, k) => { if (t >= a && t < b) { cs += conf[k]; cn++; } });
    const nn = notes.filter((n) => n.on >= a && n.on < b).length;
    sections.push({ start: r3(a), end: r3(b), energy: e / cnt, low: l / cnt, high: h / cnt, density: hits / Math.max(1, b - a), drive: cn ? cs / cn : 0, noteRate: nn / Math.max(1, b - a), vec: v, jump: jumps.get(a) || 0 });
  }

  /* ---- bars: kicks, bass notes and chord changes vote for the downbeat ---- */
  const pos = new Array(beats.length).fill(0), bar = new Array(beats.length).fill(0);
  const bassOn = beats.map((t) => notes.some((n) => n.p < 52 && Math.abs(n.on - t) < 0.06) ? 1 : 0);
  const chordChange = beats.map((t) => chords.some((c) => Math.abs(c[0] - t) < 0.02) ? 1 : 0);
  const lowAt = beatFrames.map((f, k) => { let m = 0; for (let j = Math.max(0, f - 6); j <= Math.min(nB - 1, f + 6); j++) m = Math.max(m, zK[j] + 0.4 * zS[j]); return m / 3 + 0.8 * bassOn[k] + 1.2 * chordChange[k]; });
  const meterScore = (idx, g, ph) => { let on = 0, no = 0, off = 0, nf = 0; idx.forEach((k, j) => { if ((j - ph + g * 64) % g === 0) { on += lowAt[k]; no++; } else { off += lowAt[k]; nf++; } }); return (no ? on / no : 0) - (nf ? off / nf : 0); };
  const bestMeter = (idx) => { const out = {}; for (const g of [4, 3]) { let b = { ph: 0, sc: -1e9 }; for (let ph = 0; ph < g; ph++) { const sc = meterScore(idx, g, ph); if (sc > b.sc) b = { ph, sc }; } out[g] = b; } return out; };
  const confident = beats.map((_, k) => k).filter((k) => conf[k] > 0.45);
  const songM = confident.length > 16 ? bestMeter(confident) : { 4: { sc: 1, ph: 0 }, 3: { sc: 0, ph: 0 } };
  const songMeter = songM[3].sc > songM[4].sc * 1.25 && songM[3].sc > 0 ? 3 : 4;
  let barCount = -1, bi = 0;
  for (const sec of sections) {
    const idx = []; while (bi < beats.length && beats[bi] < sec.end) { if (beats[bi] >= sec.start - 0.05) idx.push(bi); bi++; }
    if (!idx.length) continue;
    const m = bestMeter(idx);
    const avgConf = idx.reduce((a, k) => a + conf[k], 0) / idx.length;
    let g = songMeter; const other = g === 4 ? 3 : 4;
    if (idx.length >= 12 && avgConf > 0.4 && m[other].sc > m[g].sc * 1.3 && m[other].sc > 0.3) g = other;
    const ph = m[g].ph;
    sec.meter = g;
    idx.forEach((k, j) => { const p = (j - ph + g * 64) % g; pos[k] = p; if (p === 0 || j === 0) barCount++; bar[k] = barCount; });
  }

  /* ---- repeats share a label, then the running order ---- */
  const reps = [];
  const cosine = (a, b) => { let s = 0, xx = 0, yy = 0; for (let d = 0; d < DIMS; d++) { s += a[d] * b[d]; xx += a[d] * a[d]; yy += b[d] * b[d]; } return s / (Math.sqrt(xx * yy) || 1); };
  for (const sec of sections) {
    let bestL = -1, bs = 0.86;
    reps.forEach((r, L) => { const c = cosine(sec.vec, r.vec); if (c > bs && Math.abs(r.energy - sec.energy) < 0.15 && Math.abs(r.density - sec.density) < 1.5 && Math.abs(r.drive - sec.drive) < 0.3) { bs = c; bestL = L; } });
    if (bestL < 0) { reps.push({ vec: sec.vec, energy: sec.energy, density: sec.density, drive: sec.drive }); bestL = reps.length - 1; }
    sec.label = bestL;
  }
  const acts = chooseScenes(sections, duration, E);
  progress(1, 'Choreographing…');

  const tempi = []; for (let i = 1; i < beats.length; i++) if (conf[i] > 0.4) tempi.push(60 / (beats[i] - beats[i - 1]));
  tempi.sort((a, b) => a - b);
  const qt = (p) => (tempi.length ? tempi[Math.floor(p * (tempi.length - 1))] : 0);
  return {
    v: ANALYZER_VERSION,
    duration: r3(duration),
    bpm: r2(qt(0.5)),
    tempoRange: [Math.round(qt(0.1)), Math.round(qt(0.9))],
    beats: beats.map(r4),
    conf: conf.map((c) => Math.round(clamp(c, 0, 1) * 99)),
    pos, bar,
    musicStart: r4(musicStart),
    onsets,
    accents: onsets.filter((o) => o[1] > 0.6).filter((o, i, a) => i === 0 || o[0] - a[i - 1][0] > 0.2),
    kicks, snares, hats,
    noteOn: Float32Array.from(notes, (n) => n.on), noteOff: Float32Array.from(notes, (n) => n.off),
    notePitch: Uint8Array.from(notes, (n) => n.p), noteVel: Uint8Array.from(notes, (n) => Math.round(n.v * 255)),
    chords,
    curveRate: FPS, curveOffset: r4(T0),
    energy: toBytes(E), low: toBytes(LOW), mid: toBytes(MID), high: toBytes(HIGH), onset: toBytes(ON),
    loud: toBytes(LOUD), cent: toBytes(CENT), bands, nb: NB, chroma, scale: 255,
    sections: sections.map((s) => ({ start: s.start, end: s.end, energy: r2(s.energy), label: s.label, meter: s.meter || 4 })),
    acts
  };
}

/* ---------- self-similarity novelty (Foote) ---------- */
function novelty(feat, dims, L) {
  const n = feat.length / dims;
  const unit = new Float32Array(feat.length);
  for (let i = 0; i < n; i++) {
    let s = 0; for (let d = 0; d < dims; d++) s += feat[i * dims + d] ** 2;
    s = Math.sqrt(s) || 1; for (let d = 0; d < dims; d++) unit[i * dims + d] = feat[i * dims + d] / s;
  }
  const sim = (a, b) => { a = clamp(a, 0, n - 1); b = clamp(b, 0, n - 1); let s = 0; for (let d = 0; d < dims; d++) s += unit[a * dims + d] * unit[b * dims + d]; return s; };
  const g = new Float32Array(2 * L); for (let i = 0; i < 2 * L; i++) g[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / (2 * L));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let a = 0; a < 2 * L; a += 2) for (let b = 0; b < 2 * L; b += 2) { const sign = (a < L) === (b < L) ? 1 : -1; s += sign * g[a] * g[b] * sim(i - L + a, i - L + b); }
    out[i] = Math.max(0, s);
  }
  let mx = 0; for (const v of out) mx = Math.max(mx, v);
  if (mx > 0) for (let i = 0; i < n; i++) out[i] /= mx;
  return out;
}

/* ---------- pick a scene for each section ---------- */
const NAMES = { prologue: 'Lights Down', ignition: '', marquee: 'Marquee', lanterns: 'Lanterns', ribbons: 'Prism Ribbons', crystal: 'Crystal Rain',
  kaleido: 'Kaleidoscope', rings: 'Pulse', grid: 'Neon Horizon', aurora: 'Aurora', beams: 'Searchlights', embers: 'Embers', finale: 'Grand Finale', nova: '',
  tunnel: 'Tunnel', swarm: 'Swarm', keys: 'Keys' };
const POOLS = {
  calm: ['lanterns', 'aurora', 'crystal', 'embers', 'swarm'],
  mid: ['keys', 'ribbons', 'swarm', 'kaleido', 'crystal', 'beams', 'aurora', 'lanterns'],
  loud: ['marquee', 'keys', 'tunnel', 'grid', 'rings', 'beams', 'kaleido', 'ribbons']
};
function roman(n) { const m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; }

function chooseScenes(sections, duration, E) {
  const es = sections.map((s) => s.energy).slice().sort((a, b) => a - b);
  const rank = (e) => (es.length > 1 ? es.filter((x) => x < e).length / (es.length - 1) : 0.5);
  /* how hard a section drives: loudness (relative and absolute) plus how busy and steady the drums are */
  const level = (s) => {
    const v = 0.4 * rank(s.energy) + 0.35 * clamp(s.energy / 0.55, 0, 1) + 0.25 * clamp(s.density / 4, 0, 1) * s.drive;
    return v < 0.33 ? 'calm' : v > 0.6 ? 'loud' : 'mid';
  };
  const used = {}, byLabel = {};
  const acts = [];
  let prev = '', prev2 = '';
  /* the ending: a loud cut-off gets the closing bloom; the stretch before it is the finale */
  let tailE = 0; { const nF = E.length, tail = Math.round(1.5 * FPS); for (let f = Math.max(0, nF - tail); f < nF; f++) tailE += E[f]; tailE /= Math.max(1, Math.min(tail, nF)); }
  const loudEnd = tailE > 0.45 && duration > 20;
  const last = sections.length - 1;
  const novaFrom = loudEnd ? (sections[last].end - sections[last].start < 7 && last > 0 ? last : -1) : -2;
  let finaleAt = -1;
  for (let i = sections.length - 1 - (novaFrom === last ? 1 : 0); i > 0; i--) {
    if (sections[i].start < duration * 0.55) break;
    if (level(sections[i]) !== 'calm' && sections[i].end - sections[i].start >= 5) { finaleAt = i; break; }
  }
  sections.forEach((s, i) => {
    const lv = level(s);
    let id;
    if (i === 0 && lv !== 'loud' && s.end - s.start >= 4) id = 'prologue';
    else if (i === novaFrom) id = 'nova';
    else if (i === finaleAt) id = 'finale';
    else if (byLabel[s.label] && byLabel[s.label] !== prev && !['prologue', 'finale', 'nova'].includes(byLabel[s.label])) id = byLabel[s.label];
    else {
      const pool = POOLS[lv];
      let best = null, bs = -1e9;
      pool.forEach((c, k) => {
        let sc = -k * 0.6 - 4 * (used[c] || 0);
        if (c === prev) sc -= 100;
        if (c === prev2) sc -= 3;
        if (s.low > 0.55 && (c === 'rings' || c === 'grid' || c === 'tunnel')) sc += 3;
        if (s.high > 0.5 && (c === 'crystal' || c === 'kaleido')) sc += 3;
        if (c === 'keys') sc += s.noteRate > 3 ? 4 : s.noteRate > 1.5 ? 1.5 : -3;     // lots of notes: show them as a keyboard of light
        if (c === 'embers' && s.start < duration * 0.5) sc -= 4;
        if (c === 'lanterns' && s.start > duration * 0.7) sc -= 2;
        if (sc > bs) { bs = sc; best = c; }
      });
      id = best;
    }
    if (!byLabel[s.label]) byLabel[s.label] = id;
    used[id] = (used[id] || 0) + 1;
    const fade = id === 'prologue' ? 0 : s.jump > 0.2 ? 0.18 : lv === 'calm' ? 1.3 : lv === 'loud' ? 0.4 : 0.8;
    acts.push({ t: s.start, id, name: NAMES[id], fade, hit: s.jump > 0.2, house: i === 0 && id === 'prologue' });
    prev2 = prev; prev = id;
  });

  /* ignition into the first big rise after a quiet start */
  let ig = -1, rise = 0.08;
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1], b = sections[i];
    if (level(a) !== 'loud' && level(b) === 'loud' && b.start >= 8 && b.start - a.start >= 6 && b.energy - a.energy > rise) { rise = b.energy - a.energy; ig = i; }
  }
  if (ig > 0 && acts[ig].t === sections[ig].start) {
    acts.splice(ig, 0, { t: r3(sections[ig].start - 3.45), id: 'ignition', name: '', fade: 0.25 });
    acts[ig + 1].fade = 0.35;
  }
  /* a loud ending inside a long last section: bloom over the final seconds */
  if (novaFrom === -1) {
    const t = r3(Math.max(acts[acts.length - 1].t + 3, duration - 4.6));
    if (t < duration - 1.5) acts.push({ t, id: 'nova', name: '', fade: 0.8 });
  }
  let n = 0;
  for (const a of acts) a.n = a.id === 'prologue' ? 'Prologue' : a.id === 'finale' ? 'Finale' : a.name ? 'Scene ' + roman(++n) : '';
  return acts;
}

/* ---------- worker plumbing ---------- */
if (typeof self !== 'undefined' && typeof self.postMessage === 'function' && typeof window === 'undefined') {
  self.onmessage = async (e) => {
    try {
      if (e.data.cmd === 'frames') {                  // a helper worker: one slice of the note frames
        const d = e.data, result = noteFrames(new Float32Array(d.pcm), d.offset, d.f0, d.f1, (p) => self.postMessage({ type: 'frames-progress', p }));
        self.postMessage({ type: 'frames-done', result }, [result.counts.buffer, result.vals.buffer, result.tops.buffer]);
        return;
      }
      const pcm = new Float32Array(e.data.pcm);
      const timeline = await analyze(pcm, (p, stage) => self.postMessage({ type: 'progress', p, stage }));
      const xfer = ['energy', 'low', 'mid', 'high', 'onset', 'loud', 'cent', 'bands', 'chroma', 'noteOn', 'noteOff', 'notePitch', 'noteVel'].map((k) => timeline[k].buffer);
      self.postMessage({ type: 'done', timeline }, xfer);
    } catch (err) {
      self.postMessage({ type: 'error', message: String((err && err.message) || err) });
    }
  };
}
if (typeof module !== 'undefined') module.exports = { analyze, ANALYZER_VERSION, TUNE };
