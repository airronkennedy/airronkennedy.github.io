/* ==========================================================================
   LIGHT PARADE  -  song analyzer (runs in a Web Worker).
   Input: mono PCM at 22,050 Hz. Output: a show timeline the light engine plays:
   - a tempo that is allowed to drift and change (tempogram + Viterbi),
   - beats from dynamic programming, each with a confidence score,
   - bars of 3 or 4 beats, chosen per section,
   - kick, snare and hi-hat hits from band-limited spectral flux,
   - energy, low, mid, high and onset curves at 50 frames a second,
   - sections from a self-similarity novelty curve plus big energy jumps,
   - repeated sections labelled alike, then a running order of scenes.
   Nothing here touches the network; the audio never leaves the device.
   ========================================================================== */
'use strict';

const ANALYZER_VERSION = 2;
const SR = 22050, N = 1024, HOP = 256, FPS = SR / HOP; // ~86 frames per second
const fr = (sec) => Math.max(1, Math.round(sec * FPS));   // seconds -> frames
const NB = 32;                                              // spectrum bands for the visuals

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
  const step = Math.max(1, Math.floor(a.length / 4000));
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
const r2 = (v) => Math.round(v * 100) / 100;

/* In-place radix-2 FFT returning magnitudes. */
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

/* ---------- events: adaptive-threshold peak picking ---------- */
function pickEvents(sig, opts) {
  const { gap, k, win, floorPct } = opts;
  const n = sig.length;
  const mean = movingAvg(sig, win);
  const sq = new Float32Array(n); for (let i = 0; i < n; i++) sq[i] = sig[i] * sig[i];
  const msq = movingAvg(sq, win);
  const floor = percentile(sig, floorPct);
  const peaks = [];
  let last = -1e9;
  for (let i = 2; i < n - 2; i++) {
    const v = sig[i];
    if (v < floor) continue;
    if (!(v >= sig[i - 1] && v >= sig[i + 1] && v >= sig[i - 2] && v >= sig[i + 2])) continue;
    const sd = Math.sqrt(Math.max(0, msq[i] - mean[i] * mean[i]));
    const thr = mean[i] + k * sd;
    if (v <= thr) continue;
    if (i - last < gap) { if (peaks.length && v > peaks[peaks.length - 1][1]) { peaks[peaks.length - 1] = [i, v]; last = i; } continue; }
    peaks.push([i, v]); last = i;
  }
  const top = percentile(peaks.map((p) => p[1]), 95) || 1;
  return peaks.map(([i, v]) => [r3(i / FPS), r2(clamp(v / top, 0.15, 1))]);
}

/* ---------- tempo that can change: tempogram + Viterbi ---------- */
function trackTempo(onset) {
  const n = onset.length;
  const minLag = Math.round((60 * FPS) / 200), maxLag = Math.round((60 * FPS) / 56);
  const W = Math.round(8 * FPS), H = Math.round(1 * FPS);
  const lags = []; for (let l = minLag; l <= maxLag; l++) lags.push(l);
  const S = lags.length;
  const prior = lags.map((l) => { const bpm = (60 * FPS) / l; return Math.exp(-0.5 * Math.pow(Math.log2(bpm / 118) / 0.85, 2)); });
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
  if (!rows.length) return { period: new Float32Array(n).fill(FPS * 0.5), strength: new Float32Array(n).fill(0) };
  /* Viterbi: reward periodicity, charge for tempo jumps (cheap for small drifts, dear for octave leaps) */
  const T = rows.length, lam = 1.6;
  const cost = new Float32Array(S * S);
  for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) cost[a * S + b] = lam * Math.abs(Math.log2(lags[a] / lags[b]));
  let prev = Float32Array.from(rows[0], (v) => v / (Math.max(...rows[0]) || 1));
  const back = [];
  for (let t = 1; t < T; t++) {
    const mx = Math.max(...rows[t]) || 1, cur = new Float32Array(S), bk = new Int16Array(S);
    for (let b = 0; b < S; b++) {
      let bv = -1e9, bi = 0;
      for (let a = 0; a < S; a++) { const v = prev[a] - cost[a * S + b]; if (v > bv) { bv = v; bi = a; } }
      cur[b] = bv + rows[t][b] / mx; bk[b] = bi;
    }
    back.push(bk); prev = cur;
  }
  let s = 0; for (let k = 1; k < S; k++) if (prev[k] > prev[s]) s = k;
  const path = new Int16Array(T); path[T - 1] = s;
  for (let t = T - 1; t > 0; t--) { s = back[t - 1][s]; path[t - 1] = s; }
  /* sub-frame lag per window (parabolic peak), so 117.4 BPM doesn't get rounded to 120 */
  const fine = Array.from(path, (k, t) => {
    const r = rows[t]; if (k <= 0 || k >= S - 1) return lags[k];
    const a = r[k - 1], b = r[k], c = r[k + 1], den = a - 2 * b + c;
    return lags[k] + (den < 0 ? clamp(0.5 * (a - c) / den, -0.5, 0.5) : 0);
  });
  /* steady the estimate: median of 9 windows, then a short average (a ramp still comes through) */
  const med = fine.map((_, t) => { const w = fine.slice(Math.max(0, t - 4), t + 5).sort((a, b) => a - b); return w[w.length >> 1]; });
  for (let t = 0; t < T; t++) { let s2 = 0, c = 0; for (let k = Math.max(0, t - 2); k <= Math.min(T - 1, t + 2); k++) { s2 += med[k]; c++; } fine[t] = s2 / c; }
  /* per-frame period and periodicity strength, interpolated between window centres */
  const period = new Float32Array(n), str = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let k = 0; while (k + 1 < T && centres[k + 1] <= i) k++;
    const k2 = Math.min(T - 1, k + 1), span = centres[k2] - centres[k] || 1, f = clamp((i - centres[k]) / span, 0, 1);
    period[i] = fine[k] * (1 - f) + fine[k2] * f;
    str[i] = strength[k] * (1 - f) + strength[k2] * f;
  }
  return { period, strength: str };
}

/* ---------- beats: dynamic programming with a moving period ---------- */
function trackBeats(onset, period, tightness) {
  const n = onset.length;
  let m = 0, v = 0; for (let i = 0; i < n; i++) m += onset[i]; m /= n;
  for (let i = 0; i < n; i++) v += (onset[i] - m) * (onset[i] - m);
  const sd = Math.sqrt(v / n) || 1;
  const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = onset[i] / sd;
  const score = new Float32Array(n), back = new Int32Array(n).fill(-1);
  for (let t = 0; t < n; t++) {
    const p = period[t], lo = Math.max(0, Math.round(t - 2 * p)), hi = Math.round(t - p / 2);
    let bv = -1e9, bi = -1;
    for (let c = lo; c <= hi; c++) {
      const r = Math.log((t - c) / p);
      const val = score[c] - tightness * r * r;
      if (val > bv) { bv = val; bi = c; }
    }
    if (bi >= 0) { score[t] = o[t] + bv; back[t] = bi; } else score[t] = o[t];
  }
  const tailP = period[n - 1];
  let t = Math.max(0, n - Math.round(2 * tailP));
  for (let i = t; i < n; i++) if (score[i] > score[t]) t = i;
  const beats = [t];
  while (back[t] >= 0) { t = back[t]; beats.push(t); }
  return beats.reverse();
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
    for (let a = 0; a < 2 * L; a += 2) for (let b = 0; b < 2 * L; b += 2) {   // every other cell: plenty, twice as fast
      const sign = (a < L) === (b < L) ? 1 : -1;
      s += sign * g[a] * g[b] * sim(i - L + a, i - L + b);
    }
    out[i] = Math.max(0, s);
  }
  let mx = 0; for (const v of out) mx = Math.max(mx, v);
  if (mx > 0) for (let i = 0; i < n; i++) out[i] /= mx;
  return out;
}

/* ==========================================================================
   MAIN
   ========================================================================== */
function analyze(x, progress, dbg) {
  const duration = x.length / SR;
  const nF = Math.max(8, Math.floor((x.length - N) / HOP) + 1);
  const nb = N / 2 + 1, binHz = SR / N;
  const bin = (hz) => clamp(Math.round(hz / binHz), 1, nb - 1);
  const win = hann(N), fft = makeFFT(N);
  const buf = new Float32Array(N), mag = new Float32Array(nb), logm = new Float32Array(nb), prev = new Float32Array(nb);

  const rms = new Float32Array(nF), eLow = new Float32Array(nF), eMid = new Float32Array(nF), eHigh = new Float32Array(nF);
  const fAll = new Float32Array(nF), fKick = new Float32Array(nF), fSnare = new Float32Array(nF), fHat = new Float32Array(nF);

  /* section features: 24 log bands + 12-pitch chroma, pooled every 0.5 s */
  const SEG = fr(0.5), SEGT = SEG / FPS, nSeg = Math.ceil(nF / SEG), DIMS = 36;
  const feat = new Float32Array(nSeg * DIMS);
  const edges = []; for (let i = 0; i <= 24; i++) edges.push(bin(40 * Math.pow(10000 / 40, i / 24)));
  const chromaOf = new Int8Array(nb).fill(-1);
  for (let k = bin(80); k <= bin(4000); k++) chromaOf[k] = ((Math.round(12 * Math.log2((k * binHz) / 440) + 69) % 12) + 12) % 12;

  const kLo = [bin(30), bin(150)], kMid = [bin(150), bin(2000)], kHi = [bin(2000), bin(10000)];
  /* the visuals' spectrum: 32 log-spaced bands, 30 Hz - 10.5 kHz, as dB per frame */
  const vEdges = []; for (let i = 0; i <= NB; i++) vEdges.push(30 * Math.pow(10500 / 30, i / NB));
  const vLo = new Int32Array(NB), vHi = new Int32Array(NB);
  for (let b = 0; b < NB; b++) { vLo[b] = Math.max(1, Math.floor(vEdges[b] / binHz)); vHi[b] = Math.max(vLo[b] + 1, Math.floor(vEdges[b + 1] / binHz)); }
  const bandDb = new Float32Array(nF * NB);
  const chromaRaw = new Float32Array(nF * 12);
  const pc = new Int8Array(nb).fill(-1);
  for (let k = bin(65); k <= bin(2100); k++) pc[k] = ((Math.round(12 * Math.log2((k * binHz) / 440) + 69) % 12) + 12) % 12;
  const centroid = new Float32Array(nF);
  const kSnA = [bin(180), bin(420)], kSnB = [bin(1500), bin(5000)], kHat = [bin(6000), bin(10500)];

  for (let f = 0; f < nF; f++) {
    const off = f * HOP;
    for (let i = 0; i < N; i++) buf[i] = (x[off + i] || 0) * win[i];
    fft(buf, mag);
    let tot = 0, lo = 0, mi = 0, hi = 0, fa = 0, fk = 0, fs = 0, fh = 0;
    for (let k = 1; k < nb; k++) {
      const m2 = mag[k] * mag[k]; tot += m2;
      if (k >= kLo[0] && k < kLo[1]) lo += m2; else if (k >= kMid[0] && k < kMid[1]) mi += m2; else if (k >= kHi[0] && k < kHi[1]) hi += m2;
      const lm = Math.log1p(100 * mag[k]); logm[k] = lm;
      const d = lm - prev[k];
      if (d > 0) {
        fa += d;
        if (k >= kLo[0] && k < kLo[1]) fk += d;
        if ((k >= kSnA[0] && k < kSnA[1]) || (k >= kSnB[0] && k < kSnB[1])) fs += d;
        if (k >= kHat[0] && k < kHat[1]) fh += d;
      }
    }
    prev.set(logm);
    for (let b = 0; b < NB; b++) { let e = 0; for (let k = vLo[b]; k < vHi[b]; k++) e += mag[k] * mag[k]; bandDb[f * NB + b] = 10 * Math.log10(e / (vHi[b] - vLo[b]) + 1e-9); }
    let cw = 0, cm = 0;
    for (let k = 1; k < nb; k++) { if (pc[k] >= 0) chromaRaw[f * 12 + pc[k]] += mag[k]; cw += mag[k] * k; cm += mag[k]; }
    centroid[f] = cm > 0 ? Math.log2(1 + (cw / cm) * binHz / 100) : 0;
    rms[f] = Math.sqrt(tot / nb); eLow[f] = Math.sqrt(lo); eMid[f] = Math.sqrt(mi); eHigh[f] = Math.sqrt(hi);
    fAll[f] = fa; fKick[f] = fk; fSnare[f] = fs; fHat[f] = fh;
    const s = Math.floor(f / SEG) * DIMS;
    for (let b = 0; b < 24; b++) { let e = 0; for (let k = edges[b]; k < Math.max(edges[b] + 1, edges[b + 1]); k++) e += mag[k] * mag[k]; feat[s + b] += Math.log1p(50 * Math.sqrt(e)); }
    for (let k = 1; k < nb; k++) if (chromaOf[k] >= 0) feat[s + 24 + chromaOf[k]] += mag[k];
    if ((f & 511) === 0) progress(0.05 + 0.6 * (f / nF));
  }
  if (nF > 0) { fAll[0] = fKick[0] = fSnare[0] = fHat[0] = 0; }

  /* curves (0..1) */
  const E = norm01(movingAvg(rms, fr(0.14)));
  const LOW = norm01(movingAvg(eLow, fr(0.06))), MID = norm01(movingAvg(eMid, fr(0.06))), HIGH = norm01(movingAvg(eHigh, fr(0.06)));
  const onsetRaw = new Float32Array(nF);
  const fAvg = movingAvg(fAll, fr(0.5));
  for (let i = 0; i < nF; i++) onsetRaw[i] = Math.max(0, fAll[i] - fAvg[i]);
  const ON = norm01(onsetRaw, 5, 99.5);
  /* each band uses its own full range across the song, so quiet instruments still move the lights */
  const bands = new Uint8Array(nF * NB), col = new Float32Array(nF);
  for (let b = 0; b < NB; b++) {
    for (let f = 0; f < nF; f++) col[f] = bandDb[f * NB + b];
    const lo = percentile(col, 12), hi = percentile(col, 99.7), d = Math.max(6, hi - lo);
    for (let f = 0; f < nF; f++) bands[f * NB + b] = Math.round(clamp((col[f] - lo) / d, 0, 1) * 255);
  }
  const chroma = new Uint8Array(nF * 12);
  for (let f = 0; f < nF; f++) {
    let mx = 0; for (let c = 0; c < 12; c++) mx = Math.max(mx, chromaRaw[f * 12 + c]);
    if (mx > 0) for (let c = 0; c < 12; c++) chroma[f * 12 + c] = Math.round((chromaRaw[f * 12 + c] / mx) * 255);
  }
  const loudDb = new Float32Array(nF); for (let f = 0; f < nF; f++) loudDb[f] = 20 * Math.log10(rms[f] + 1e-6);
  const LOUD = norm01(movingAvg(loudDb, fr(0.03)), 3, 99.7);
  const CENT = norm01(movingAvg(centroid, fr(0.1)), 3, 97);
  progress(0.68);

  /* drum hits */
  const sub = (a) => { const m = movingAvg(a, fr(0.5)), o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.max(0, a[i] - m[i]); return o; };
  const kickSig = sub(fKick), snareSig = sub(fSnare), hatSig = sub(fHat);
  const kicks = pickEvents(kickSig, { gap: fr(0.12), k: 1.2, win: fr(1), floorPct: 55 });
  const snares = pickEvents(snareSig, { gap: fr(0.12), k: 1.3, win: fr(1), floorPct: 60 });
  const hats = pickEvents(hatSig, { gap: fr(0.06), k: 1.0, win: fr(0.8), floorPct: 55 });
  progress(0.72);

  /* tempo and beats run on a drum-weighted onset curve, so busy hi-hats can't fool the tempo */
  const zs = (a) => { let m = 0, v = 0; for (const x of a) m += x; m /= a.length || 1; for (const x of a) v += (x - m) * (x - m); const sd = Math.sqrt(v / (a.length || 1)) || 1; return Float32Array.from(a, (x) => x / sd); };
  const zK = zs(kickSig), zS = zs(snareSig), zH = zs(hatSig), zA = zs(onsetRaw);
  const beatOn = new Float32Array(nF);
  for (let i = 0; i < nF; i++) beatOn[i] = 1.0 * zK[i] + 0.8 * zS[i] + 0.5 * zA[i] + 0.25 * zH[i];
  const beatSm = new Float32Array(nF);
  for (let i = 0; i < nF; i++) beatSm[i] = (2 * beatOn[i] + (beatOn[i - 1] || 0) + (beatOn[i + 1] || 0)) / 4;
  const { period, strength } = trackTempo(beatSm);
  if (dbg) Object.assign(dbg, { period, strength, beatSm, onsetRaw, kickSig });
  progress(0.8);
  let beatFrames = trackBeats(beatSm, period, 120);
  /* second pass: re-measure the local period from the beats themselves, then track again */
  if (beatFrames.length > 12) {
    const ivs = beatFrames.slice(1).map((f, i) => f - beatFrames[i]);
    const local = ivs.map((_, i) => { const w = ivs.slice(Math.max(0, i - 6), i + 7).sort((a, b) => a - b); return w[w.length >> 1] * 0.5 + (w.reduce((a, b) => a + b) / w.length) * 0.5; });
    const p2 = new Float32Array(nF);
    let j = 0;
    for (let f = 0; f < nF; f++) { while (j + 1 < local.length && beatFrames[j + 1] <= f) j++; p2[f] = 0.5 * local[Math.min(j, local.length - 1)] + 0.5 * period[f]; }
    beatFrames = trackBeats(beatSm, p2, 120);
  }
  const beats = beatFrames.map((f) => f / FPS);
  progress(0.85);

  /* beat confidence: periodicity here and onset at the beat versus around it */
  const around = movingAvg(beatSm, FPS * 4);
  let conf = beatFrames.map((f) => {
    let pk = 0; for (let j = Math.max(0, f - 3); j <= Math.min(nF - 1, f + 3); j++) pk = Math.max(pk, beatSm[j]);
    const ratio = pk / (around[f] + 1e-6);
    let c = 0.55 * clamp(strength[f] / 0.32, 0, 1) + 0.45 * clamp(ratio / 2.4, 0, 1);
    let drum = 0; for (let j = Math.max(0, f - 3); j <= Math.min(nF - 1, f + 3); j++) drum = Math.max(drum, zK[j], zS[j]);
    c *= clamp(drum / 1.5, 0.35, 1);              // no drum near the beat: trust it less
    if (E[f] < 0.06) c *= E[f] / 0.06;
    return c;
  });
  conf = conf.map((c, i) => (c + (conf[i - 1] ?? c) + (conf[i + 1] ?? c)) / 3);
  const musicStartIdx = Math.max(0, conf.findIndex((c) => c > 0.45));
  const musicStart = beats.length ? beats[musicStartIdx] : 0;

  /* sections: novelty on timbre + harmony, plus big energy jumps */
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
  progress(0.93);

  const cands = [];
  for (let s = 2; s < nSeg - 2; s++) if (nov[s] > 0.15 && nov[s] >= nov[s - 1] && nov[s] >= nov[s + 1] && nov[s] >= nov[s - 2] && nov[s] >= nov[s + 2]) cands.push({ t: s * SEGT, w: nov[s] });
  for (let s = 6; s < nSeg - 6; s++) {
    let b = 0, a = 0; for (let k = 1; k <= 6; k++) { b += segE[s - k]; a += segE[s + k - 1]; }
    const j = (a - b) / 6;
    let isMax = true; for (let k = -3; k <= 3; k++) { if (!k) continue; const q = s + k; let bb = 0, aa = 0; for (let m = 1; m <= 6; m++) { bb += segE[q - m] || 0; aa += segE[q + m - 1] || 0; } if (Math.abs((aa - bb) / 6) > Math.abs(j)) isMax = false; }
    if (Math.abs(j) > 0.2 && isMax) cands.push({ t: s * SEGT, w: 1 + Math.abs(j), jump: j });
  }
  cands.sort((p, q) => q.w - p.w);
  const MIN_LEN = 7, MAX_LEN = 28;
  const chosen = [];
  for (const c of cands) if (c.t > MIN_LEN * 0.8 && c.t < duration - 4 && chosen.every((d) => Math.abs(d.t - c.t) >= MIN_LEN)) chosen.push(c);
  chosen.sort((p, q) => p.t - q.t);
  /* refine each boundary to the moment the sound actually changes (drums in, drop, cut) */
  const win1 = FPS;
  const change = (f) => {
    if (f - win1 < 0 || f + win1 >= nF) return 0;
    let d = 0;
    for (const c of [E, LOW, MID, HIGH, ON]) { let a = 0, b = 0; for (let k = 0; k < win1; k++) { a += c[f - 1 - k]; b += c[f + k]; } d += Math.abs(b - a) / win1; }
    return d;
  };
  for (const c of chosen) {
    const f0 = Math.round(c.t * FPS), r = Math.round((c.jump ? 3 : 2.5) * FPS);
    let bf = f0, bv = -1;
    for (let f = Math.max(win1, f0 - r); f <= Math.min(nF - win1 - 1, f0 + r); f++) { const v = change(f); if (v > bv) { bv = v; bf = f; } }
    c.t = bf / FPS;
  }
  const snap = (t) => { if (!beats.length) return t; let k = 0, bd = 1e9; for (let i = 0; i < beats.length; i++) { const d = Math.abs(beats[i] - t); if (d < bd) { bd = d; k = i; } } return bd < 0.35 ? beats[k] : t; };
  let bounds = [0, ...chosen.map((c) => snap(c.t)), duration];
  const jumps = new Map(chosen.filter((c) => c.jump).map((c) => [snap(c.t), c.jump]));
  /* keep the show moving: split long stretches into even parts */
  const split = [0];
  for (let i = 1; i < bounds.length; i++) {
    const a = bounds[i - 1], b = bounds[i], parts = Math.ceil((b - a) / MAX_LEN);
    for (let p = 1; p < parts; p++) split.push(snap(a + ((b - a) * p) / parts));
    split.push(b);
  }
  bounds = split.filter((t, i) => i === 0 || t - split[i - 1] > 2);

  /* describe each section */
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
    sections.push({ start: r3(a), end: r3(b), energy: e / cnt, low: l / cnt, high: h / cnt, density: hits / Math.max(1, b - a), drive: cn ? cs / cn : 0, vec: v, jump: jumps.get(a) || 0 });
  }

  /* bars: 3 or 4 beats. A song-wide choice first, then a section may differ only on strong evidence. */
  const pos = new Array(beats.length).fill(0), bar = new Array(beats.length).fill(0);
  const lowAt = beatFrames.map((f) => { let m = 0; for (let j = Math.max(0, f - 3); j <= Math.min(nF - 1, f + 3); j++) m = Math.max(m, zK[j] + 0.4 * zS[j]); return m; });
  const meterScore = (idx, g, ph) => {
    let on = 0, no = 0, off = 0, nf = 0;
    idx.forEach((k, j) => { if ((j - ph + g * 64) % g === 0) { on += lowAt[k]; no++; } else { off += lowAt[k]; nf++; } });
    return (no ? on / no : 0) - (nf ? off / nf : 0);
  };
  const bestMeter = (idx) => {
    const out = {};
    for (const g of [4, 3]) { let b = { ph: 0, sc: -1e9 }; for (let ph = 0; ph < g; ph++) { const sc = meterScore(idx, g, ph); if (sc > b.sc) b = { ph, sc }; } out[g] = b; }
    return out;
  };
  const confident = beats.map((_, k) => k).filter((k) => conf[k] > 0.45);
  const songM = confident.length > 16 ? bestMeter(confident) : { 4: { sc: 1 }, 3: { sc: 0 } };
  const songMeter = songM[3].sc > songM[4].sc * 1.25 && songM[3].sc > 0 ? 3 : 4;
  let barCount = -1, bi = 0;
  for (const sec of sections) {
    const idx = []; while (bi < beats.length && beats[bi] < sec.end) { if (beats[bi] >= sec.start - 0.05) idx.push(bi); bi++; }
    if (!idx.length) continue;
    const m = bestMeter(idx);
    const avgConf = idx.reduce((a, k) => a + conf[k], 0) / idx.length;
    let g = songMeter;
    const other = g === 4 ? 3 : 4;
    if (idx.length >= 12 && avgConf > 0.5 && m[other].sc > m[g].sc * 1.3 && m[other].sc > 0.3) g = other;
    const ph = m[g].ph;
    sec.meter = g;
    idx.forEach((k, j) => { const p = (j - ph + g * 64) % g; pos[k] = p; if (p === 0 || j === 0) barCount++; bar[k] = barCount; });
  }

  /* label repeats: sections that sound alike share a label (and later a scene) */
  const labels = [], reps = [];
  const cosine = (a, b) => { let s = 0, x = 0, y = 0; for (let d = 0; d < DIMS; d++) { s += a[d] * b[d]; x += a[d] * a[d]; y += b[d] * b[d]; } return s / (Math.sqrt(x * y) || 1); };
  for (const sec of sections) {
    let bestL = -1, bs = 0.86;
    reps.forEach((r, L) => { const c = cosine(sec.vec, r.vec); if (c > bs && Math.abs(r.energy - sec.energy) < 0.15 && Math.abs(r.density - sec.density) < 1.5 && Math.abs(r.drive - sec.drive) < 0.3) { bs = c; bestL = L; } });
    if (bestL < 0) { reps.push({ vec: sec.vec, energy: sec.energy, density: sec.density, drive: sec.drive }); bestL = reps.length - 1; }
    sec.label = bestL; labels.push(bestL);
  }

  /* running order */
  const acts = chooseScenes(sections, duration, E);
  progress(1);

  const tempi = []; for (let i = 1; i < beats.length; i++) if (conf[i] > 0.4) tempi.push(60 / (beats[i] - beats[i - 1]));
  tempi.sort((a, b) => a - b);
  const q = (p) => (tempi.length ? tempi[Math.floor(p * (tempi.length - 1))] : 0);

  return {
    v: ANALYZER_VERSION,
    duration: r3(duration),
    bpm: r2(q(0.5)),
    tempoRange: [Math.round(q(0.1)), Math.round(q(0.9))],
    beats: beats.map(r3),
    conf: conf.map((c) => Math.round(clamp(c, 0, 1) * 99)),
    pos, bar,
    musicStart: r3(musicStart),
    accents: pickEvents(onsetRaw, { gap: fr(0.24), k: 2.2, win: fr(4), floorPct: 90 }).filter((a) => a[1] > 0.45),
    kicks, snares, hats,
    curveRate: FPS,
    energy: toBytes(E), low: toBytes(LOW), mid: toBytes(MID), high: toBytes(HIGH), onset: toBytes(ON),
    loud: toBytes(LOUD), cent: toBytes(CENT), bands, nb: NB, chroma, scale: 255,
    sections: sections.map((s) => ({ start: s.start, end: s.end, energy: r2(s.energy), label: s.label, meter: s.meter || 4 })),
    acts
  };
}

/* ---------- pick a scene for each section ---------- */
const NAMES = { prologue: 'Lights Down', ignition: '', marquee: 'Marquee', lanterns: 'Lanterns', ribbons: 'Prism Ribbons', crystal: 'Crystal Rain',
  kaleido: 'Kaleidoscope', rings: 'Pulse', grid: 'Neon Horizon', aurora: 'Aurora', beams: 'Searchlights', embers: 'Embers', finale: 'Grand Finale', nova: '',
  tunnel: 'Tunnel', swarm: 'Swarm' };
const POOLS = {
  calm: ['lanterns', 'aurora', 'crystal', 'embers', 'swarm'],
  mid: ['ribbons', 'swarm', 'kaleido', 'crystal', 'beams', 'aurora', 'lanterns'],
  loud: ['marquee', 'tunnel', 'grid', 'rings', 'beams', 'kaleido', 'ribbons']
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
  self.onmessage = (e) => {
    try {
      const pcm = new Float32Array(e.data.pcm);
      const timeline = analyze(pcm, (p) => self.postMessage({ type: 'progress', p }));
      const xfer = ['energy', 'low', 'mid', 'high', 'onset', 'loud', 'cent', 'bands', 'chroma'].map((k) => timeline[k].buffer);
      self.postMessage({ type: 'done', timeline }, xfer);
    } catch (err) {
      self.postMessage({ type: 'error', message: String((err && err.message) || err) });
    }
  };
}
if (typeof module !== 'undefined') module.exports = { analyze, ANALYZER_VERSION };
