/* ==========================================================================
   LIGHT PARADE  -  scenes for the WebGL light engine.
   Every scene reads the per-frame music state F (filled by parade.js):
     F.b[32] band levels (peak-held), F.att[32] band attacks, F.slowB[32],
     F.loud/low/mid/high/cent, F.kick/snare/hat (hit envelopes), F.kicks/
     snares/hats/accents (hits that landed this frame), beat grid (beatF, bp,
     bb, bar, beatNow, downNow, conf, period), F.hue (from the harmony),
     act timing (actT, actP), F.build (a drop is coming), F.ahead() (look-ahead).
   Each scene: fb(F) -> feedback params, enter(), draw(F, A) with A = fade.
   ========================================================================== */
window.LightScenes = (() => {
'use strict';
const R = window.LightGL;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const fract = (x) => x - Math.floor(x);
const mod = (a, n) => ((a % n) + n) % n;
const rnd = (a, b) => a + Math.random() * (b - a);
const mix = (a, b, k) => a + (b - a) * k;

function hsl(h, s, l) {
  h = fract(h);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = fract(t); return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}
const WHITE = [1, 1, 1];
function lerpC(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
function L(x, y, r, c, a, shape, rot) { R.light(x, y, r, c[0], c[1], c[2], a, shape, rot); }
const bandFor = (i, n) => Math.min(31, Math.floor((i * 32) / n));
/* every pitch class has its own colour, arranged around the circle of fifths so harmony looks like harmony */
const pcHue = (p) => (((p % 12) * 7) % 12) / 12;
const noteColour = (p, F) => hsl(pcHue(p) + 0.04 * Math.sin(F.hue * TAU), 0.9, p < 48 ? 0.5 : 0.6);
const noteX = (p, F, margin) => margin + clamp((p - F.pLo) / Math.max(12, F.pHi - F.pLo), 0, 1) * (F.W - 2 * margin);
const noteEnv = (i, F) => {                                    // attack flash, then a held glow while the note sounds
  const nt = F.notes, age = F.t - nt.on[i];
  if (age < 0) return 0;
  const held = F.t < nt.off[i] ? 0.45 : 0.45 * Math.exp(-(F.t - nt.off[i]) * 10);
  return (nt.vel[i] / 255) * (Math.exp(-age * 7) * 0.9 + held);
};

/* ---------- size-dependent layouts ---------- */
let lw = 0, lh = 0, stars = [], frame = [], frameSp = 26, grid = null;
function layout(F) {
  if (F.W === lw && F.H === lh) return;
  lw = F.W; lh = F.H;
  const W = F.W, H = F.H, MIN = Math.min(W, H);
  stars = [];
  const n = Math.round(160 + (W * H) / 5000);
  for (let i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.pow(Math.random(), 4) * 2.6, ph: Math.random() * TAU, sp: rnd(0.5, 2.5), band: (Math.random() * 32) | 0, warm: Math.random() < 0.3 });
  frameSp = MIN < 520 ? 22 : 30;
  const m = frameSp * 0.7, w = W - 2 * m, h = H - 2 * m, P = 2 * (w + h), cnt = Math.max(24, Math.floor(P / frameSp));
  frame = [];
  for (let k = 0; k < cnt; k++) {
    let d = (k / cnt) * P; const dd = d; let x, y;
    if (d < w / 2) { x = W / 2 + d; y = H - m; } else if ((d -= w / 2) < h) { x = W - m; y = H - m - d; }
    else if ((d -= h) < w) { x = W - m - d; y = m; } else if ((d -= w) < h) { x = m; y = m + d; } else { d -= h; x = m + d; y = H - m; }
    frame.push({ x, y, k, u: Math.min(dd, P - dd) / (P / 2) });
  }
  const mg = m + frameSp * 1.2;
  const cell = MIN < 600 ? MIN / 10 : MIN / 13.5;
  const cols = Math.max(5, Math.round((W - 2 * mg) / cell)), rows = Math.max(5, Math.round((H - 2 * mg) / cell));
  const gx = (W - (cols - 1) * cell) / 2, gy = (H - (rows - 1) * cell) / 2;
  const pts = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) pts.push({ i, j, x: gx + i * cell, y: gy + j * cell, peak: 0 });
  grid = { pts, cols, rows, cell, peaks: new Float32Array(cols * 2 + rows * 2 + 64) };
}

/* note flashes: each new note spawns a light that a scene places and animates its own way */
function noteFlashes(store, F, make) {
  for (const i of F.notesNow) { const n = make(F.notes.pitch[i], F.notes.vel[i] / 255, i); if (n) { n.t0 = F.t; store.push(n); } }
  for (let k = store.length - 1; k >= 0; k--) if (F.t - store[k].t0 > (store[k].life || 0.6) || F.t < store[k].t0) store.splice(k, 1);
  return store;
}
const regionY = (p, F, top, bottom) => bottom - clamp((p - F.pLo) / Math.max(12, F.pHi - F.pLo), 0, 1) * (bottom - top);   // high notes higher

/* the edge of bulbs: 'ignite' lights from the bottom centre, 'chase' steps on the beat */
function drawFrame(F, A, mode, rainbow, boost) {
  const ph = Math.floor(F.beatF * 4);
  for (const b of frame) {
    let lv = mode === 'ignite' ? smooth((F.actT - 0.75 - b.u * 2.7) / 0.22) : (mod(b.k - ph, 4) === 0 ? 1 : 0.2);
    lv = clamp(lv * (0.75 + 0.5 * F.loud) + (boost || 0), 0, 1.4);
    const c = rainbow ? hsl(F.hue + (b.k % 7) / 7, 0.9, 0.58) : [1, 0.78, 0.48];
    L(b.x, b.y, frameSp * 0.5, [0.5, 0.42, 0.35], 0.5 * A, 4);
    L(b.x, b.y, frameSp * (0.55 + 0.25 * lv), c, lv * A, 3);
  }
}

function drawStars(F, A, k) {
  for (const s of stars) {
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(F.t * s.sp + s.ph));
    const hit = F.att[s.band] * 1.6 + F.hat * (s.band > 20 ? 0.8 : 0);
    const a = (tw * 0.45 * k + hit) * A;
    const c = s.warm ? [1, 0.85, 0.65] : [0.8, 0.88, 1];
    L(s.x, s.y, s.r * (2.2 + 3 * hit), c, a, hit > 0.35 ? 2 : 0);
  }
}

/* ==========================================================================
   SCENES
   ========================================================================== */
const S = {};

/* Prologue: house lights go down, the sky wakes to the voice. */
S.prologue = {
  fb: () => ({ decay: 0 }),
  draw(F, A) {
    const house = F.act && F.act.house ? 1 - smooth(F.actT / 7) : 0;
    R.layer('sky', `
      void main(){
        vec2 p = v_uv;
        vec3 col = vec3(0.008, 0.01, 0.028) + vec3(0.02, 0.012, 0.05) * p.y;
        float n = fbm(vec2(p.x * 3.0 + u_time * 0.015, p.y * 2.0 - u_time * 0.01));
        col += vec3(0.05, 0.03, 0.1) * n * n * (0.5 + 1.5 * u_loud);
        col += hsv(0.06 + 0.04 * u_hue, 0.85, 1.0) * u_p0.x * exp(-p.y * 5.0) * 0.8;
        col += vec3(1.0, 0.72, 0.42) * u_p0.y * (0.3 + 0.3 * p.y);
        gl_FragColor = vec4(col * u_fade, 1.0);
      }`, { u_p0: [0.1 + 0.5 * F.actP + 0.9 * F.mid + 0.6 * F.kick, house, 0, 0] });
    drawStars(F, A, 0.6 + F.actP * 0.6);
    this.fl = noteFlashes(this.fl || [], F, (p, v) => ({ x: noteX(p, F, F.W * 0.08), y: regionY(p, F, F.H * 0.08, F.H * 0.7) + rnd(-20, 20), p, v, life: 0.9 }));
    for (const n of this.fl) { const age = F.t - n.t0, k = 1 - age / 0.9; L(n.x, n.y, 4 + 18 * n.v * k, lerpC(noteColour(n.p, F), WHITE, 0.5), n.v * k * 1.2 * A, 2); }
    for (let i = 0; i < 40; i++) {
      const x = fract(i * 0.6180339 + Math.sin(F.t * 0.2 + i) * 0.01) * F.W;
      const y = F.H * (1 - fract(i * 0.37 + F.t * (0.01 + (i % 5) * 0.004)));
      L(x, y, 2.5 + 4 * F.mid, [1, 0.7, 0.4], (0.15 + 0.9 * F.att[8 + (i % 12)]) * (1 - y / F.H) * A);
    }
  }
};

/* Ignition: three power surges, then the edge lights bulb by bulb. */
S.ignition = {
  fb: (F) => ({ decay: 0.55, zoom: 1.01 + 0.03 * F.kick }),
  draw(F, A) {
    drawStars(F, A, 0.4);
    const surge = Math.pow(F.loud, 1.5) + F.kick * 0.8;
    L(F.CX, F.CY, F.MIN * (0.12 + 0.6 * surge), [1, 0.75, 0.4], 0.8 * surge * A);
    L(F.CX, F.CY, F.MIN * 0.05 * (0.5 + surge), WHITE, surge * A, 2);
    const sweep = clamp((F.actT - 0.75) / 3, 0, 1);
    L(F.CX, F.H * 1.05, F.W * (0.3 + 0.9 * sweep), [1, 0.7, 0.35], 0.35 * sweep * A);
    drawFrame(F, A, 'ignite', false, F.kick * 0.4);
    for (const i of F.notesNow) { const b = frame[Math.floor(clamp((F.notes.pitch[i] - F.pLo) / Math.max(12, F.pHi - F.pLo), 0, 0.999) * frame.length)]; if (b) L(b.x, b.y, frameSp * 1.4, noteColour(F.notes.pitch[i], F), F.notes.vel[i] / 255 * A, 0); }
  }
};

/* Marquee: a wall of bulbs that IS the spectrum. Four layouts, one per eight bars. */
S.marquee = {
  fb: () => ({ decay: 0.45 }),
  seed: 0,
  ownNotes: false,
  /* piano roll in bulbs: each column a slice of the keyboard, each row half a beat, newest at the bottom */
  roll(F, A) {
    const g = grid, nt = F.notes, slot = (F.period || 0.5) / 2, cols = g.cols, rows = g.rows;
    const lit = new Float32Array(cols * rows), hue = new Float32Array(cols * rows);
    for (let i = F.noteFrom(F.t - rows * slot - 4); i < nt.n && nt.on[i] <= F.t; i++) {
      if (nt.off[i] < F.t - rows * slot) continue;
      const c = clamp(Math.round(((nt.pitch[i] - F.pLo) / Math.max(12, F.pHi - F.pLo)) * (cols - 1)), 0, cols - 1);
      const r0 = Math.max(0, Math.floor((F.t - Math.min(F.t, nt.off[i])) / slot)), r1 = Math.min(rows - 1, Math.floor((F.t - nt.on[i]) / slot));
      for (let r = r0; r <= r1; r++) { const k = (rows - 1 - r) * cols + c; const v = (nt.vel[i] / 255) * (r === r1 ? 1.25 : 0.8); if (v > lit[k]) { lit[k] = v; hue[k] = pcHue(nt.pitch[i]); } }
    }
    for (const p of g.pts) {
      const k = p.j * cols + p.i, v = lit[k];
      L(p.x, p.y, g.cell * 0.42, [0.45, 0.4, 0.38], 0.55 * A, 4);
      if (v > 0.02) {
        const newest = p.j === rows - 1 ? 0.35 * F.pulse : 0;
        L(p.x, p.y, g.cell * (0.5 + 0.15 * v), lerpC(hsl(hue[k], 0.9, 0.58), WHITE, newest), Math.min(1.3, v * (0.8 + 0.4 * F.loud) + newest) * A, 3);
      }
    }
  },
  draw(F, A) {
    const g = grid, cell = g.cell, cols = g.cols, rows = g.rows;
    const ci = (cols - 1) / 2, cj = (rows - 1) / 2;
    const mode = mod(Math.floor(Math.max(0, F.bi) / 32), F.notes.n ? 5 : 4);
    if (mode === 4) { this.roll(F, A); drawFrame(F, A, 'chase', false, F.kick * 0.6); return; }
    if (F.snares.length) this.seed = (Math.random() * 97) | 0;
    const pump = 0.25 * F.kick + 0.15 * F.down;
    for (const p of g.pts) {
      let band, v;
      if (mode === 0) {                                  // mirrored EQ, bass in the middle, lit from the centre row out
        band = clamp(Math.round((Math.abs(p.i - ci) / (ci + 0.5)) * 26) + 1, 0, 31);
        const reach = F.d[band] * (cj + 0.6);
        const d = Math.abs(p.j - cj);
        v = d <= reach ? 1 - (d / (reach + 0.001)) * 0.45 : 0.04;
      } else if (mode === 1) {                           // bars from the floor, bass on the left
        band = clamp(Math.round((p.i / (cols - 1)) * 31), 0, 31);
        const reach = F.d[band] * rows;
        const d = rows - 1 - p.j;
        v = d < reach ? 0.55 + 0.45 * (d / Math.max(1, reach)) : 0.04;
      } else if (mode === 2) {                           // rings from the centre, one band per ring
        const d = Math.hypot(p.i - ci, (p.j - cj) * 0.8) / Math.hypot(ci, cj * 0.8);
        band = clamp(Math.round(d * 31), 0, 31);
        v = smooth((F.d[band] - 0.2) / 0.6);
      } else {                                           // chase pattern lit by the spectrum
        band = clamp(Math.round((Math.abs(p.i - ci) / (ci + 0.5)) * 24) + 2, 0, 31);
        const on = mod(p.i + p.j + Math.floor(F.beatF * 2), 3) === 0;
        v = on ? 0.1 + F.d[band] : 0.05;
      }
      const at = F.att[band];
      const lit = v > 0.06;
      v = lit ? clamp(v * (0.45 + 0.55 * F.loud) + pump * 0.6 + at * 0.6, 0, 1.4) : 0;
      if ((p.i * 7 + p.j * 13 + this.seed) % 11 === 0) v = Math.max(v, F.snare * 1.1);
      const dist = Math.abs(p.j - cj) / (cj + 1);
      const c = lerpC(hsl(F.hue + band / 64 + dist * 0.18, 0.95, 0.55), WHITE, clamp(at * 1.1 + (v > 1 ? v - 1 : 0), 0, 0.7));
      L(p.x, p.y, cell * 0.42, [0.45, 0.4, 0.38], 0.55 * A, 4);
      if (v > 0.05) L(p.x, p.y, cell * (0.5 + 0.18 * v), c, Math.min(1.3, v) * A, 3);
    }
    drawFrame(F, A, 'chase', false, F.kick * 0.6);
  }
};

/* Lanterns: orbs bound to bands. They swell when their instrument plays and scatter on the kick. */
S.lanterns = {
  fb: () => ({ decay: 0.84, zoom: 1.003, dy: 0.0009, blur: 1 }),
  items: [],
  enter(F) {
    this.items = [];
    for (let i = 0; i < 46; i++) { const x = Math.random() * F.W, y = Math.random() * F.H; this.items.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, r: rnd(0.025, 0.07), band: bandFor(i, 46), ph: Math.random() * TAU, ring: 0 }); }
  },
  draw(F, A) {
    if (!this.items.length) this.enter(F);
    if (F.kicks.length) for (const o of this.items) { const dx = o.x - F.CX, dy = o.y - F.CY, d = Math.hypot(dx, dy) || 1, k = F.kicks[0] * 420 / (0.6 + d / F.MIN); o.vx += (dx / d) * k; o.vy += (dy / d) * k; }
    if (F.snares.length) for (let k = 0; k < 3; k++) this.items[(Math.random() * this.items.length) | 0].ring = 1;
    for (const i of F.notesNow) { const pc = F.notes.pitch[i] % 12; for (let k = pc; k < this.items.length; k += 12) { const o = this.items[k]; o.note = Math.max(o.note || 0, F.notes.vel[i] / 255); o.noteHue = pcHue(F.notes.pitch[i]); } }
    const rise = 18 + 90 * F.loud;
    for (const o of this.items) {
      o.hy -= rise * F.dt; o.hx += Math.sin(F.t * 0.5 + o.ph) * 12 * F.dt;
      if (o.hy < -60) { o.hy = F.H + 60; o.hx = Math.random() * F.W; o.y = o.hy; o.x = o.hx; }
      o.vx += (o.hx - o.x) * 9 * F.dt; o.vy += (o.hy - o.y) * 9 * F.dt;               // spring home
      o.vx *= Math.exp(-F.dt * 3.5); o.vy *= Math.exp(-F.dt * 3.5);
      o.x += o.vx * F.dt; o.y += o.vy * F.dt;
      o.note = (o.note || 0) * Math.exp(-F.dt * 4);
      const lv = F.d[o.band] * (0.3 + 0.7 * F.b[o.band]), at = Math.max(F.att[o.band], o.note);
      const c = o.note > 0.1 ? hsl(o.noteHue, 0.85, 0.6) : hsl(F.hue + o.band / 40 + 0.5, 0.75, 0.6);
      const r = o.r * F.MIN * (0.7 + 0.8 * lv + 0.6 * at);
      L(o.x, o.y, r * 2.6, c, (0.08 + 0.5 * lv + 1.1 * at) * A);
      L(o.x, o.y, r * 0.9, lerpC(c, WHITE, at * 0.7), (0.15 + 0.6 * lv + 1.3 * at) * A, 3);
      if (o.ring > 0.02) { L(o.x, o.y, r * (1.2 + (1 - o.ring) * 3), c, o.ring * 1.2 * A, 1); o.ring *= Math.exp(-F.dt * 5); }
    }
  }
};

/* Ribbons: six bands of the spectrum drawn as their last two seconds, flowing out from the centre. */
S.ribbons = {
  fb: () => ({ decay: 0.55, blur: 1 }),
  draw(F, A) {
    const groups = [[0, 3], [4, 8], [9, 13], [14, 19], [20, 25], [26, 31]];
    const N = 70, span = 2.2, half = F.W / 2;
    const amp = F.H * 0.12;
    for (let k = 0; k < 6; k++) {
      const base = F.H * (0.86 - k * 0.145);
      const c = hsl(F.hue + k * 0.11, 0.9, 0.6);
      const vals = new Float32Array(N);
      for (let i = 0; i < N; i++) { const age = (i / (N - 1)) * span; let v = 0; for (let b = groups[k][0]; b <= groups[k][1]; b++) v += F.bandAt(b, F.t - age) + F.bandAt(b, F.t - age - 0.025) + F.bandAt(b, F.t - age + 0.025); vals[i] = v / (3 * (groups[k][1] - groups[k][0] + 1)); }
      let lo = 1, hi = 0; for (let i = 0; i < N; i++) { lo = Math.min(lo, vals[i]); hi = Math.max(hi, vals[i]); }
      for (let i = 0; i < N; i++) vals[i] = 0.15 * vals[i] + 0.85 * (vals[i] - lo) / Math.max(0.15, hi - lo);
      for (const side of [-1, 1]) {
        const pts = [], wid = [];
        for (let i = 0; i < N; i++) {
          const age = (i / (N - 1)) * span, v = vals[i];
          const x = F.CX + side * (i / (N - 1)) * (half + 20);
          pts.push(x, base - amp * v * (1 - 0.35 * age / span));
          wid.push(2 + 12 * v * (1 - 0.7 * age / span) + (i === 0 ? 10 * F.kick : 0));
        }
        R.strip(pts, wid, c[0], c[1], c[2], (0.25 + 0.9 * F.loud) * A);
      }
      let head = 0, at = 0; for (let b = groups[k][0]; b <= groups[k][1]; b++) { head += F.b[b]; at = Math.max(at, F.att[b]); }
      head /= groups[k][1] - groups[k][0] + 1;
      const y = base - amp * head;
      L(F.CX, y, 10 + 40 * at + 20 * head, lerpC(c, WHITE, at), (0.4 + 1.6 * at) * A, at > 0.3 ? 2 : 0);
    }
    if (F.kicks.length) L(F.CX, F.H * 0.86, F.MIN * 0.5, hsl(F.hue, 0.8, 0.6), F.kicks[0] * 0.8 * A, 1);
    this.fl = noteFlashes(this.fl || [], F, (p, v) => ({ p, v, k: clamp(Math.floor(((p - F.pLo) / Math.max(12, F.pHi - F.pLo)) * 6), 0, 5), dir: Math.random() < 0.5 ? -1 : 1, life: 0.7 }));
    for (const n of this.fl) { const age = F.t - n.t0, k = 1 - age / 0.7, y = F.H * (0.86 - n.k * 0.145) - F.H * 0.12 * 0.5; L(F.CX + n.dir * age * F.W * 0.6, y, 6 + 16 * n.v * k, lerpC(noteColour(n.p, F), WHITE, 0.4), n.v * k * 1.3 * A, 2); }
  }
};

/* Crystal: shards that glint with the highs, glitter on every hi-hat, a shatter on the snare. */
S.crystal = {
  fb: () => ({ decay: 0.5 }),
  bits: [], shocks: [],
  enter() { this.bits = []; this.shocks = []; },
  spark(x, y, vx, vy, s, life) { if (this.bits.length < 1600) this.bits.push({ x, y, vx, vy, s, life: 0, max: life, h: Math.random() < 0.7 ? rnd(0.52, 0.62) : rnd(0.75, 0.85) }); },
  draw(F, A) {
    R.layer('shards', `
      vec2 h2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      void main(){
        vec2 p = v_uv * vec2(u_res.x / u_res.y, 1.0) * 5.0;
        vec2 i = floor(p), f = fract(p);
        float d1 = 8.0, d2 = 8.0; vec2 id = vec2(0.0);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          vec2 g = vec2(float(x), float(y));
          vec2 o = h2(i + g); o = 0.5 + 0.45 * sin(u_time * 0.4 + 6.2831 * o);
          float d = length(g + o - f);
          if (d < d1) { d2 = d1; d1 = d; id = i + g; } else if (d < d2) d2 = d;
        }
        float edge = 1.0 - smoothstep(0.0, 0.06, d2 - d1);
        float cellLit = hash(id + floor(u_time * 6.0)) < u_hat * 0.35 ? 1.0 : 0.0;
        float b = spec(fract(hash(id) * 0.6 + 0.4));
        vec3 ice = hsv(0.56 + 0.08 * u_hue, 0.45, 1.0);
        vec3 col = ice * edge * (0.08 + 0.7 * u_high + 0.9 * u_hat) + ice * (0.04 + 0.35 * b * b + 0.6 * cellLit) * (1.0 - d1) * 0.5;
        col += vec3(0.7, 0.85, 1.0) * u_p0.x * exp(-abs(length((v_uv - 0.5) * vec2(u_res.x / u_res.y, 1.0)) - u_p0.y) * 30.0);
        gl_FragColor = vec4(col * u_fade, 1.0);
      }`, { u_p0: [this.shocks.length ? this.shocks[0].a : 0, this.shocks.length ? this.shocks[0].r : 0, 0, 0] });
    for (const s of F.hats) for (let k = 0; k < 6; k++) this.spark(Math.random() * F.W, Math.random() * F.H, 0, rnd(20, 60), 4 + 10 * s, 0.35);
    for (const s of F.snares) { const x = rnd(0.2, 0.8) * F.W, y = rnd(0.2, 0.7) * F.H; for (let k = 0; k < 36; k++) { const a = Math.random() * TAU, v = rnd(80, 420) * s; this.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(4, 12), rnd(0.5, 1)); } }
    for (const i of F.notesNow) { const pp = F.notes.pitch[i], v = F.notes.vel[i] / 255, x = noteX(pp, F, F.W * 0.08), y = regionY(pp, F, F.H * 0.12, F.H * 0.85); for (let k = 0; k < 4 + 8 * v; k++) { const a = Math.random() * TAU, sp = rnd(30, 160) * v; this.spark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 3 + 6 * v, 0.5); } }
    for (const s of F.kicks) this.shocks.unshift({ t0: F.t, s });
    this.shocks = this.shocks.filter((sh) => { const age = F.t - sh.t0; sh.r = age * 1.3; sh.a = sh.s * (1 - age / 0.7); return age < 0.7; });
    const rain = (20 + 220 * F.high) * F.dt;
    for (let k = 0; k < rain; k++) if (Math.random() < rain - k) this.spark(Math.random() * F.W, -10, rnd(-10, 10), rnd(120, 260), rnd(2, 5), 3);
    this.bits = this.bits.filter((p) => (p.life += F.dt) < p.max && p.y < F.H + 20);
    for (const p of this.bits) {
      p.x += p.vx * F.dt; p.y += p.vy * F.dt; p.vx *= Math.exp(-F.dt * 1.5); p.vy = p.vy * Math.exp(-F.dt * 1.5) + 40 * F.dt;
      const k = 1 - p.life / p.max;
      L(p.x, p.y, p.s * (0.6 + k), hsl(p.h + F.hue * 0.1, 0.5, 0.8), (0.4 + 0.8 * k) * A, 2, F.t * 2 + p.x);
    }
  }
};

/* Kaleidoscope: a mirrored shader fed by the spectrum, folded back into itself every frame. */
S.kaleido = {
  fb: (F) => ({ decay: 0.62, zoom: 1.015 + 0.04 * F.kick + 0.02 * F.build, rot: 0.006 * (F.bar & 1 ? 1 : -1) + 0.02 * F.snare }),
  spin: 0,
  draw(F, A) {
    const segs = [6, 8, 10, 12][mod(Math.floor(Math.max(0, F.bar) / 4), 4)];
    this.spin += F.dt * (0.15 + 0.8 * F.loud) + (F.beatNow ? 0.12 : 0);
    R.layer('kaleido', `
      void main(){
        vec2 p = (v_uv - 0.5) * vec2(u_res.x / u_res.y, 1.0);
        float r = length(p), a = atan(p.y, p.x) + u_p0.y;
        float seg = 6.2831853 / u_p0.x;
        a = mod(a, seg); a = abs(a - seg * 0.5);
        vec2 q = vec2(cos(a), sin(a)) * r;
        float v = 0.0; float hueOff = 0.0;
        for (int i = 0; i < 8; i++) {
          float fi = float(i);
          float rr = fract(fi / 8.0 + u_p0.z) * 0.75;
          float s = spec(fi / 8.0 + 0.04); s = s * s;
          float w = exp(-pow((r - rr) * (55.0 - 20.0 * s), 2.0));
          v += w * (0.1 + 1.6 * s * s);
          hueOff += w * fi * 0.07;
        }
        float petal = sin(q.x * 22.0 - u_time * 3.0) * sin(q.y * 30.0 + u_beat * 3.14159);
        v += smoothstep(0.6, 1.0, petal) * (0.08 + 0.7 * u_high + 0.8 * u_hat) * exp(-r * 2.2);
        float spoke = exp(-a * a * 1400.0) * (0.15 + 1.1 * u_snare) * smoothstep(0.02, 0.2, r) * exp(-r * 1.2);
        vec3 col = hsv(u_hue + r * 0.5 + hueOff, 0.8, 1.0) * v + vec3(1.0, 0.95, 0.9) * spoke;
        col += hsv(u_hue + 0.5, 0.6, 1.0) * exp(-r * r * 90.0) * (0.2 + 1.0 * u_kick);
        gl_FragColor = vec4(col * u_fade * (0.3 + 0.55 * u_loud), 1.0);
      }`, { u_p0: [segs, this.spin, F.t * (0.08 + 0.25 * F.loud) + F.beatF * 0.06, 0] });
    this.fl = noteFlashes(this.fl || [], F, (p, v) => ({ p, v, r: 0.06 + 0.42 * clamp((p - F.pLo) / Math.max(12, F.pHi - F.pLo), 0, 1), a: pcHue(p) * TAU / segs, life: 0.5 }));
    for (const n of this.fl) {
      const age = F.t - n.t0, k = 1 - age / 0.5, rad = n.r * F.MIN * (1 + age * 0.6), c = noteColour(n.p, F);
      for (let sgm = 0; sgm < segs; sgm++) { const a = this.spin + (sgm * TAU) / segs + (sgm & 1 ? -n.a : n.a); L(F.CX + Math.cos(a) * rad, F.CY + Math.sin(a) * rad, 4 + 10 * n.v * k, c, n.v * k * A, 2); }
    }
  }
};

/* Pulse: a sunburst of the spectrum; shockwaves on kicks, sparks on snares. */
S.rings = {
  fb: (F) => ({ decay: F.MIN < 600 ? 0.6 : 0.72, zoom: 1.02 + 0.035 * F.kick }),
  shocks: [], sparks: [],
  enter() { this.shocks = []; this.sparks = []; },
  draw(F, A) {
    const n = F.MIN < 600 ? 40 : 64, dens = F.MIN < 600 ? 0.6 : 1, r0 = F.MIN * (0.11 + 0.05 * F.low + 0.04 * F.kick), rot = F.beatF * (TAU / n) * 0.5 + F.t * 0.05;
    for (let i = 0; i < n; i++) {
      const band = Math.round((i < n / 2 ? i : n - 1 - i) * 31 / (n / 2 - 1));
      const lv = F.d[band] * (0.4 + 0.6 * F.b[band]), at = F.att[band];
      const a = rot + (i / n) * TAU, len = F.MIN * (0.03 + 0.4 * lv + 0.15 * at);
      const c = lerpC(hsl(F.hue + band / 48, 0.9, 0.58), WHITE, at * 0.8);
      const ca = Math.cos(a), sa = Math.sin(a);
      R.strip([F.CX + ca * r0, F.CY + sa * r0, F.CX + ca * (r0 + len), F.CY + sa * (r0 + len)], 4 + 6 * at, c[0], c[1], c[2], (0.25 + 0.7 * lv + 0.8 * at) * dens * A);
      L(F.CX + ca * (r0 + len), F.CY + sa * (r0 + len), 4 + 10 * at, c, (0.25 + 1.2 * at) * dens * A, at > 0.4 ? 2 : 0);
    }
    const core = hsl(F.hue + 0.5, 0.7, 0.6);
    L(F.CX, F.CY, r0 * 1.3, core, (0.15 + 0.4 * F.low + 0.7 * F.kick) * A);
    L(F.CX, F.CY, r0 * 0.45, WHITE, (0.25 + 0.7 * F.kick) * A, 2);
    const lampR = r0 + F.MIN * 0.47, lit = new Float32Array(12);
    for (const i of F.active) { const pc = F.notes.pitch[i] % 12; lit[pc] = Math.max(lit[pc], noteEnv(i, F)); }
    for (let pc = 0; pc < 12; pc++) { const a = (((pc * 7) % 12) / 12) * TAU - Math.PI / 2, x = F.CX + Math.cos(a) * lampR, y = F.CY + Math.sin(a) * lampR, c = hsl(pc * 7 / 12, 0.9, 0.58); L(x, y, 9, [0.45, 0.4, 0.38], 0.5 * A, 4); if (lit[pc] > 0.02) { L(x, y, 10 + 14 * lit[pc], c, (0.5 + 1.2 * lit[pc]) * A, 3); R.strip([F.CX + Math.cos(a) * r0, F.CY + Math.sin(a) * r0, x, y], 2 + 4 * lit[pc], c[0], c[1], c[2], 0.35 * lit[pc] * A); } }
    for (const s of F.kicks) this.shocks.push({ t0: F.t, s, c: hsl(F.hue, 0.7, 0.65) });
    for (const s of F.snares) { this.shocks.push({ t0: F.t, s: s * 0.5, c: [0.6, 0.9, 1] }); for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; this.sparks.push({ x: F.CX, y: F.CY, vx: Math.cos(a) * F.MIN * 1.2, vy: Math.sin(a) * F.MIN * 1.2, life: 0 }); } }
    this.shocks = this.shocks.filter((sh) => { const age = F.t - sh.t0; if (age > 0.8) return false; L(F.CX, F.CY, F.MIN * (0.12 + age * 1.1), sh.c, sh.s * (1 - age / 0.8) * 1.1 * A, 1); return true; });
    this.sparks = this.sparks.filter((p) => { p.life += F.dt; p.x += p.vx * F.dt; p.y += p.vy * F.dt; L(p.x, p.y, 5, [0.8, 0.95, 1], (1 - p.life / 0.5) * A, 2); return p.life < 0.5; });
  }
};

/* Neon Horizon: the skyline is the spectrum, the sun breathes with the bass, lasers fire on the snare. */
S.grid = {
  fb: () => ({ decay: 0.25 }),
  lasers: [],
  enter() { this.lasers = []; },
  draw(F, A) {
    const hz = F.W > F.H ? 0.42 : 0.47;                     // horizon height from the bottom (0..1)
    const sunR = (F.W > F.H ? 0.2 : 0.16) * (1 + 0.12 * F.low + 0.08 * F.kick);
    R.layer('synth', `
      void main(){
        vec2 uv = v_uv; float hz = u_p0.x; vec2 asp = vec2(u_res.x / u_res.y, 1.0);
        vec3 col;
        if (uv.y > hz) {
          float t = (uv.y - hz) / (1.0 - hz);
          col = mix(hsv(0.86 + u_hue * 0.15, 0.85, 0.32 + 0.3 * u_low), vec3(0.015, 0.0, 0.05), pow(t, 0.6));
          vec2 sp = (uv - vec2(0.5, hz + u_p0.y * 0.55)) * asp;
          float R = u_p0.y, d = length(sp);
          float band = fract((sp.y / R) * 4.0 - u_beat * 0.5);
          float cut = sp.y < 0.15 * R ? step(0.28 + 0.25 * (-sp.y / R), band) : 1.0;
          float sun = smoothstep(R, R - 0.003, d) * cut;
          vec3 sc = mix(vec3(1.0, 0.18, 0.55), vec3(1.0, 0.86, 0.3), clamp(sp.y / R * 0.5 + 0.5, 0.0, 1.0));
          col += sc * sun * (0.55 + 0.35 * u_kick);
          col += sc * exp(-d * 3.5) * (0.15 + 0.4 * u_low);
        } else {
          float z = max(hz - uv.y, 0.001);
          float depth = 0.1 / z;
          float lw = 0.1 / (z * z) / u_res.y * 1.6;
          float v = depth + u_beat;
          float fy = fract(v); float ly = 1.0 - smoothstep(0.0, lw, min(fy, 1.0 - fy));
          float xw = (uv.x - 0.5) * depth * asp.x * 3.0;
          float vw = depth * asp.x * 3.0 / u_res.x * 1.6;
          float fx = fract(xw); float lx = 1.0 - smoothstep(0.0, vw, min(fx, 1.0 - fx));
          float fog = exp(-depth * 0.15);
          vec3 lc = hsv(0.86 + u_hue * 0.15, 0.8, 1.0);
          col = vec3(0.02, 0.0, 0.05) + lc * max(ly, lx) * fog * (0.5 + 0.9 * u_kick + 0.4 * u_loud);
          col += lc * exp(-z * 18.0) * (0.3 + 0.5 * u_low);
        }
        gl_FragColor = vec4(col, u_fade);
      }`, { u_p0: [hz, sunR, 0, 0] }, 'over');
    /* skyline: the spectrum, mirrored, sitting on the horizon */
    const y0 = F.H * (1 - hz), pts = [], wid = [], n = 64;
    for (let i = 0; i <= n; i++) {
      const band = Math.round(Math.abs(i - n / 2) / (n / 2) * 31);
      pts.push((i / n) * F.W, y0 - F.H * (0.02 + 0.16 * F.d[band] * (0.4 + 0.6 * F.b[band]) + 0.06 * F.att[band]));
      wid.push(3 + 6 * F.att[band]);
    }
    const c = hsl(F.hue + 0.5, 0.85, 0.6);
    R.strip(pts, wid, c[0], c[1], c[2], (0.6 + F.loud) * A);
    drawStarsTop(F, A, y0);
    this.fl = noteFlashes(this.fl || [], F, (p, v) => ({ p, v, x: noteX(p, F, F.W * 0.05), life: 0.8 }));
    for (const n of this.fl) { const age = F.t - n.t0, k = 1 - age / 0.8, y = y0 - age * F.H * 0.55 * (0.6 + n.v); const c = noteColour(n.p, F); R.strip([n.x, y, n.x, Math.min(y0, y + 40 + 60 * n.v)], 3 + 3 * n.v, c[0], c[1], c[2], n.v * k * A); L(n.x, y, 5 + 8 * n.v, lerpC(c, WHITE, 0.5), n.v * k * A, 2); }
    for (const s of F.snares) if (s > 0.4) { const side = Math.random() < 0.5 ? 1 : -1; this.lasers.push({ t0: F.t, a: -Math.PI / 2 + side * rnd(0.25, 0.9), s }); }
    if (F.downNow) { this.lasers.push({ t0: F.t, a: -Math.PI / 2 + 0.6, s: 0.8 }); this.lasers.push({ t0: F.t, a: -Math.PI / 2 - 0.6, s: 0.8 }); }
    this.lasers = this.lasers.filter((l) => {
      const age = F.t - l.t0; if (age > 0.5) return false;
      const k = 1 - age / 0.5, len = F.H * 1.5;
      R.strip([F.CX, y0, F.CX + Math.cos(l.a) * len, y0 + Math.sin(l.a) * len], 3 + 6 * k, 0.4, 1, 1, l.s * k * 1.4 * A);
      return true;
    });
  }
};
function drawStarsTop(F, A, yMax) {
  for (const s of stars) if (s.y < yMax * 0.9) {
    const hit = F.att[s.band] * 1.4 + (s.band > 22 ? F.hat * 0.6 : 0);
    L(s.x, s.y, s.r * (2 + 3 * hit), [0.85, 0.85, 1], (0.12 + hit) * A, hit > 0.4 ? 2 : 0);
  }
}

/* Aurora: curtains whose heights are the bands (bass low, highs high); kicks send a wave across. */
S.aurora = {
  fb: () => ({ decay: 0.7, dy: 0.0012, blur: 1 }),
  wave: 0, waveS: 0,
  draw(F, A) {
    if (F.kicks.length) { this.wave = 0; this.waveS = F.kicks[0]; }
    this.wave += F.dt * 1.6; this.waveS *= Math.exp(-F.dt * 2);
    R.layer('aurora', `
      void main(){
        vec2 uv = v_uv; float asp = u_res.x / u_res.y;
        vec3 col = vec3(0.0);
        for (int L = 0; L < 3; L++) {
          float fl = float(L);
          float x = uv.x * asp * (1.2 + 0.4 * fl) + fl * 3.1;
          float base = 0.28 + 0.16 * fl + 0.08 * sin(x * 1.3 + u_time * 0.35 + fl) + 0.05 * noise(vec2(x * 0.9, u_time * 0.25 + fl * 4.0));
          float h = uv.y - base;
          float s = spec(clamp(0.1 + fl * 0.3 + h * 0.8, 0.0, 1.0));
          float curtain = smoothstep(0.0, 0.02, h) * exp(-max(h, 0.0) * (3.5 - 2.5 * s)) ;
          float rays = 0.5 + 0.5 * fbm3(vec2(x * 8.0, u_time * 0.6 + fl));
          float w = exp(-pow((uv.x - u_p0.x) * 6.0, 2.0)) * u_p0.y;
          vec3 c = mix(hsv(0.36 + u_hue * 0.2 + fl * 0.05, 0.9, 1.0), hsv(0.78 + u_hue * 0.1, 0.8, 1.0), clamp(h * 2.5, 0.0, 1.0));
          col += c * curtain * rays * (0.12 + 1.3 * s + 1.5 * w) ;
        }
        gl_FragColor = vec4(col * u_fade * (0.4 + 0.9 * u_loud), 1.0);
      }`, { u_p0: [this.wave % 1.6 - 0.3, this.waveS, 0, 0] });
    drawStarsTop(F, A, F.H * 0.6);
    this.fl = noteFlashes(this.fl || [], F, (p, v) => ({ p, v, x: noteX(p, F, F.W * 0.06), life: 1.0 }));
    for (const n of this.fl) { const age = F.t - n.t0, k = Math.pow(1 - age, 1.5), c = noteColour(n.p, F), top = F.H * 0.1, bot = F.H * (0.35 + 0.35 * n.v); R.strip([n.x, top, n.x, bot], 6 + 10 * n.v, c[0], c[1], c[2], 0.5 * n.v * k * A); }
  }
};

/* Searchlights: eight beams, each tied to its own band, choreographed per phrase; the snare strobes them. */
S.beams = {
  fb: () => ({ decay: 0.3 }),
  ang: new Float32Array(8), int: new Float32Array(8), srcX: new Float32Array(8), set: false,
  draw(F, A) {
    const K = 8, bandsOf = [1, 4, 8, 12, 16, 20, 25, 29];
    this.noteK = this.noteK || new Float32Array(8);
    for (let k = 0; k < 8; k++) this.noteK[k] *= Math.exp(-F.dt * 6);
    for (const i of F.notesNow) { const k = Math.round(((F.notes.pitch[i] % 12) * 7) % 12 * 8 / 12) % 8; this.noteK[k] = Math.max(this.noteK[k], 1.4 * F.notes.vel[i] / 255); }
    const spreadK = F.W < F.H ? 0.6 : 1;                                   // tighter fans in portrait
    const startB = F.actStartBeat || 0;
    const phrase = mod(Math.floor((F.bi - startB) / 16), 4);
    const fx = 0.5 + Math.sin(F.t * 0.8) * 0.3, fy = 0.82;
    for (let k = 0; k < K; k++) {
      const sx = (k + 0.5) / K;
      let target;
      if (phrase === 0) target = Math.PI / 2 + Math.sin(F.t * (0.7 + 0.1 * k) + k * 1.3) * 0.55 * spreadK;
      else if (phrase === 1) target = Math.atan2(fy, fx - sx);
      else if (phrase === 2) target = Math.PI / 2 + (k & 1 ? 1 : -1) * (0.12 + 0.5 * Math.abs(Math.sin(F.beatF * Math.PI / 4))) * spreadK;
      else target = Math.PI / 2 + ((k / (K - 1)) - 0.5) * 1.4 * (F.bb & 1 ? 1 : -1) * spreadK;
      if (!this.set) this.ang[k] = target;
      this.ang[k] += (target - this.ang[k]) * Math.min(1, F.dt * 7);
      const b = bandsOf[k];
      this.int[k] = 0.08 + 1.5 * F.att[b] + 0.6 * F.d[b] * F.b[b] + 0.3 * F.kick + (F.snare > 0.6 ? F.snare * 0.9 * F.g : 0) + (this.noteK ? this.noteK[k] : 0);
      this.srcX[k] = sx;
    }
    this.set = true;
    R.layer('beams', `
      uniform float u_ang[8]; uniform float u_int[8]; uniform float u_sx[8];
      void main(){
        vec2 asp = vec2(u_res.x / u_res.y, 1.0);
        vec2 p = v_uv * asp;
        vec3 col = vec3(0.0);
        float fog = 0.55 + 0.45 * fbm3(p * 2.5 + vec2(u_time * 0.08, u_time * 0.05));
        for (int i = 0; i < 8; i++) {
          vec2 s = vec2(u_sx[i] * asp.x, -0.02);
          vec2 d = vec2(cos(u_ang[i]), sin(u_ang[i]));
          vec2 q = p - s;
          float along = dot(q, d);
          float perp = abs(q.x * d.y - q.y * d.x);
          float narrow = clamp(asp.x * 1.2, 0.45, 1.0);                      // thinner beams on a tall phone screen
          float w = (0.005 + along * (0.03 + 0.015 * u_low)) * narrow;
          float beam = exp(-pow(perp / w, 2.0)) * smoothstep(0.0, 0.03, along) * exp(-along * 0.55);
          vec3 c = mix(hsv(u_hue + float(i) * 0.09, 0.7, 1.0), vec3(1.0), clamp(u_int[i] - 1.0, 0.0, 1.0));
          col += c * beam * u_int[i] * fog;
          col += c * exp(-length(q) * 28.0) * u_int[i] * 0.6;
        }
        col += hsv(u_hue, 0.4, 0.15) * (1.0 - v_uv.y) * (0.3 + u_loud);
        gl_FragColor = vec4(col * u_fade, 1.0);
      }`, { u_ang: this.ang, u_int: this.int, u_sx: this.srcX });
  }
};

/* Embers: the quiet scene. Embers rise with the hi-hats; a row of bulbs breathes on the kick. */
S.embers = {
  fb: () => ({ decay: 0.86, dy: 0.0015, blur: 1 }),
  bits: [],
  enter() { this.bits = []; },
  draw(F, A) {
    const rate = (10 + 50 * F.loud) * F.dt + F.hats.length * 3;
    for (let k = 0; k < rate; k++) if (Math.random() < rate - k) this.bits.push({ x: Math.random() * F.W, y: F.H + 6, vy: rnd(25, 70), ph: Math.random() * TAU, life: 0, max: rnd(3, 6), h: rnd(0.02, 0.1) });
    for (const i of F.notesNow) { const v = F.notes.vel[i] / 255; this.bits.push({ x: noteX(F.notes.pitch[i], F, F.W * 0.06), y: F.H * 0.92, vy: 120 + 200 * v, ph: Math.random() * TAU, life: 0, max: 1.6, h: pcHue(F.notes.pitch[i]), note: v }); }
    this.bits = this.bits.filter((p) => (p.life += F.dt) < p.max);
    for (const p of this.bits) {
      p.y -= p.vy * (1 + 1.5 * F.loud) * F.dt;
      if (p.note) { L(p.x, p.y, 4 + 8 * p.note, hsl(p.h, 0.9, 0.6), p.note * (1 - p.life / p.max) * 1.3 * A, 2); continue; }
      const fl = 0.6 + 0.4 * Math.sin(F.t * 13 + p.ph * 5);
      L(p.x + Math.sin(F.t * 0.8 + p.ph) * 14, p.y, 2 + 3 * fl, hsl(p.h, 0.95, 0.55), fl * Math.sin(Math.PI * p.life / p.max) * (0.6 + F.mid) * A);
    }
    const n = 9, gap = Math.min(F.W * 0.9 / n, 70), x0 = F.CX - gap * (n - 1) / 2, lit = mod(F.bar, n);
    for (let i = 0; i < n; i++) {
      const band = 2 + i * 3;
      const v = 0.1 + 0.6 * F.b[band] + 0.9 * F.att[band] + (i === lit ? 0.6 * F.down : 0) + 0.3 * F.kick;
      L(x0 + i * gap, F.CY, gap * 0.42, [0.45, 0.4, 0.38], 0.5 * A, 4);
      L(x0 + i * gap, F.CY, gap * (0.35 + 0.25 * v), [1, 0.62, 0.3], Math.min(1.3, v) * A, 3);
    }
  }
};

/* Finale: fireworks timed in advance so every shell bursts exactly on its hit. */
S.finale = {
  fb: () => ({ decay: 0.8, dy: -0.0006, blur: 1 }),
  sparks: [], rockets: [], planned: new Set(), lastBurst: -9,
  enter() { this.sparks = []; this.rockets = []; this.planned = new Set(); },
  burst(x, y, s, hue) {
    const n = Math.round((50 + 90 * s) * clamp(Math.min(R.width, R.height) / 700, 0.7, 1.3));
    const c = hsl(hue, 0.9, 0.6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.1, v = Math.min(R.width, R.height) * rnd(0.3, 0.6) * (0.7 + 0.5 * s);
      const white = Math.random() < 0.15;
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(1.2, 2.2), c: white ? [1, 0.95, 0.85] : c, tw: Math.random() * TAU });
    }
    this.sparks.push({ x, y, vx: 0, vy: 0, life: 0, max: 0.35, c: [1, 0.97, 0.9], big: s });
    if (this.sparks.length > 2200) this.sparks.splice(0, this.sparks.length - 2200);
  },
  draw(F, A) {
    /* plan shells for hits coming up in the next 0.9 s */
    const up = F.ahead('accents', 0.9).concat(F.ahead('snares', 0.9).filter((e) => e[1] > 0.55), F.ahead('kicks', 0.9).filter((e) => e[1] > 0.75));
    if (F.beatNow && F.bb % 2 === 0) up.push([F.t + F.period * 0.95, 0.5]);
    up.sort((a, b) => a[0] - b[0]);
    for (const [te, s] of up) {
      const key = Math.round(te * 100);
      if (this.planned.has(key) || te - this.lastBurst < 0.16) continue;
      this.planned.add(key); this.lastBurst = te;
      const flight = clamp(te - F.t, 0.18, 0.75);
      let hue = F.hue + Math.random() * 0.6, x = rnd(0.12, 0.88) * F.W;
      const ni = F.noteFrom(te - 0.03);
      if (ni < F.notes.n && F.notes.on[ni] <= te + 0.03) { hue = pcHue(F.notes.pitch[ni]); x = noteX(F.notes.pitch[ni], F, F.W * 0.12); }   // the note that lands with this hit
      this.rockets.push({ x, ty: rnd(0.12, 0.48) * F.H, t0: te - flight, te, s, hue });
    }
    this.rockets = this.rockets.filter((r) => {
      if (F.t >= r.te) { this.burst(r.x, r.ty, r.s, r.hue); return false; }
      const k = clamp((F.t - r.t0) / (r.te - r.t0), 0, 1);
      const y = F.H + 10 + (r.ty - F.H - 10) * (1 - Math.pow(1 - k, 2));
      L(r.x, y, 5, [1, 0.85, 0.6], A, 0);
      L(r.x, y + 12, 3, [1, 0.6, 0.3], 0.6 * A, 0);
      return true;
    });
    const g = F.MIN * 0.3, drag = Math.exp(-F.dt * 1.4);
    this.sparks = this.sparks.filter((p) => (p.life += F.dt) < p.max);
    for (const p of this.sparks) {
      if (p.big) { const k = 1 - p.life / p.max; L(p.x, p.y, F.MIN * 0.3 * p.big * (1.2 - k * 0.5), p.c, k * A); continue; }
      p.vx *= drag; p.vy = p.vy * drag + g * F.dt; p.x += p.vx * F.dt; p.y += p.vy * F.dt;
      const k = 1 - p.life / p.max;
      const crackle = k < 0.45 ? 0.3 + 0.7 * Math.max(F.hat, 0.5 + 0.5 * Math.sin(F.t * 40 + p.tw)) : 1;
      L(p.x, p.y, 2.5 + 7 * k, p.c, k * crackle * A, k < 0.4 ? 2 : 0);
    }
    drawFrame(F, A, 'chase', true, F.kick * 0.5);
  }
};

/* Nova: the last chord blooms into one white-gold light, rays turning with the spectrum. */
S.nova = {
  fb: () => ({ decay: 0.6, zoom: 1.03 }),
  draw(F, A) {
    const p = F.actP;
    R.layer('nova', `
      void main(){
        vec2 q = (v_uv - 0.5) * vec2(u_res.x / u_res.y, 1.0);
        float r = length(q), a = atan(q.y, q.x);
        float rays = 0.0;
        for (int i = 0; i < 3; i++) { float fi = float(i); rays += pow(max(0.0, cos(a * (8.0 + fi * 5.0) + u_time * (0.4 - fi * 0.3))), 12.0) * spec(0.1 + fi * 0.3); }
        float core = exp(-r * r * (60.0 - 50.0 * u_p0.x));
        vec3 col = vec3(1.0, 0.85, 0.55) * (rays * exp(-r * 1.5) * (0.4 + 1.5 * u_p0.x) + core * (0.6 + 1.2 * u_p0.x));
        col += vec3(1.0, 0.9, 0.75) * smoothstep(0.4, 1.0, u_p0.x) * 0.6;
        gl_FragColor = vec4(col * u_fade, 1.0);
      }`, { u_p0: [p, 0, 0, 0] });
    this.fl = noteFlashes(this.fl || [], F, (pp, v) => ({ pp, v, a: pcHue(pp) * TAU, life: 0.5 }));
    for (const n of this.fl) { const age = F.t - n.t0, k = 1 - age / 0.5, c = noteColour(n.pp, F); R.strip([F.CX, F.CY, F.CX + Math.cos(n.a) * F.MIN * 0.9, F.CY + Math.sin(n.a) * F.MIN * 0.9], 4 + 10 * n.v, c[0], c[1], c[2], n.v * k * A); }
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * TAU + F.t * 0.3, len = F.MIN * (0.15 + 0.5 * F.b[i]) * (0.5 + p);
      L(F.CX + Math.cos(a) * len, F.CY + Math.sin(a) * len, 4 + 12 * F.att[i], [1, 0.9, 0.7], (0.4 + F.att[i]) * A, 2);
    }
  }
};

/* Tunnel: the spectrum's recent past flows out of the centre toward you; kicks punch the camera. */
S.tunnel = {
  fb: (F) => ({ decay: 0.45, zoom: 1.03 + 0.06 * F.kick }),
  dist: 0,
  draw(F, A) {
    this.dist += F.dt * (0.6 + 2.2 * F.loud + 1.5 * F.kick) * (0.5 / clamp(F.period, 0.25, 1));
    R.layer('tunnel', `
      void main(){
        vec2 q = (v_uv - 0.5) * vec2(u_res.x / u_res.y, 1.0);
        float r = length(q) + 1e-4, a = atan(q.y, q.x);
        float z = 0.25 / r + u_p0.x;
        float ang = fract(a / 6.2831853 + 0.5 + u_p0.y);
        float band = abs(ang - 0.5) * 2.0;
        float age = clamp(r * 1.35, 0.0, 1.0);
        float v = hist(band, age);
        float rings = pow(0.5 + 0.5 * cos(z * 6.2831853), 8.0);
        float spokes = pow(0.5 + 0.5 * cos(ang * 6.2831853 * 16.0), 12.0);
        float lit = v * v * (0.25 + 1.6 * rings + 0.5 * spokes * u_high);
        vec3 col = hsv(u_hue + band * 0.35 + z * 0.02, 0.85, 1.0) * lit * smoothstep(0.02, 0.15, r);
        col += vec3(1.0) * exp(-r * 30.0) * (0.5 + 2.0 * u_kick);
        gl_FragColor = vec4(col * u_fade * (0.35 + 0.6 * u_loud), 1.0);
      }`, { u_p0: [this.dist, F.t * 0.02 + F.beatF * 0.01, 0, 0] });
    this.fl = noteFlashes(this.fl || [], F, (p, v) => ({ p, v, a: pcHue(p) * TAU, life: 0.8 }));
    for (const n of this.fl) { const age = F.t - n.t0, z = Math.pow(age / 0.8, 1.6), rad = F.MIN * (0.04 + 0.75 * z), c = noteColour(n.p, F); L(F.CX + Math.cos(n.a) * rad, F.CY + Math.sin(n.a) * rad, 3 + 26 * z * (0.5 + n.v), lerpC(c, WHITE, 0.3), n.v * (1 - z * 0.7) * 1.2 * A, z > 0.5 ? 0 : 2); }
  }
};

/* Swarm: thousands of lights riding a flow field; kicks blow them outward, snares flip the current. */
S.swarm = {
  fb: () => ({ decay: 0.8, zoom: 1.0 }),
  n: 0, x: null, y: null, vx: null, vy: null, flip: 1,
  enter(F) {
    this.n = Math.round(clamp((F.W * F.H) / 220, 1200, 3200));
    this.x = new Float32Array(this.n); this.y = new Float32Array(this.n); this.vx = new Float32Array(this.n); this.vy = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) { this.x[i] = Math.random() * F.W; this.y[i] = Math.random() * F.H; }
  },
  draw(F, A) {
    if (!this.x || this.x.length === 0) this.enter(F);
    if (F.snares.length) this.flip = -this.flip;
    const kick = F.kicks.length ? F.kicks[0] : 0;
    this.fl = noteFlashes(this.fl || [], F, (p, v) => ({ p, v, x: noteX(p, F, F.W * 0.08), y: regionY(p, F, F.H * 0.12, F.H * 0.88), life: 0.6 }));
    for (const n of this.fl) { const k = 1 - (F.t - n.t0) / 0.6; L(n.x, n.y, 10 + 30 * n.v * k, noteColour(n.p, F), n.v * k * A, 0); L(n.x, n.y, 4 + 8 * n.v, WHITE, n.v * k * A, 2); }
    const sp = 30 + 260 * F.loud, sc = 0.004, t = F.t * 0.15;
    for (let i = 0; i < this.n; i++) {
      let x = this.x[i], y = this.y[i];
      /* curl of a stream function: incompressible, so the swarm swirls without bunching up */
      const ax = 1.0 * sc, by = 1.3 * sc, cx = 0.7 * sc, dy2 = 0.9 * sc;
      const s1 = Math.sin(ax * x + t), c1 = Math.cos(ax * x + t), s2 = Math.sin(by * y - 0.7 * t), c2 = Math.cos(by * y - 0.7 * t), c3 = Math.cos(cx * x - dy2 * y + 1.3 * t);
      const px = ax * c1 * s2 + 0.6 * cx * c3, py = by * s1 * c2 - 0.6 * dy2 * c3;
      const m = Math.hypot(px, py) || 1;
      let vx = this.vx[i] * Math.exp(-F.dt * 3), vy = this.vy[i] * Math.exp(-F.dt * 3);
      for (const n of this.fl) { const ex = n.x - x, ey = n.y - y, dd = ex * ex + ey * ey; if (dd < 14000) { const k = (1 - (F.t - n.t0) / 0.6) * n.v * 900 / (60 + Math.sqrt(dd)); vx += ex * k * F.dt; vy += ey * k * F.dt; } }
      const dx = x - F.CX, dy = y - F.CY, d = Math.hypot(dx, dy) || 1;
      if (kick) { vx += (dx / d) * kick * 320; vy += (dy / d) * kick * 320; }
      vx -= (dx / F.MIN) * 240 * F.dt; vy -= (dy / F.MIN) * 240 * F.dt;
      x += ((py / m) * sp * this.flip + vx) * F.dt; y += ((-px / m) * sp * this.flip + vy) * F.dt;
      if (x < 0) x += F.W; else if (x > F.W) x -= F.W;
      if (y < 0) y += F.H; else if (y > F.H) y -= F.H;
      this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy;
      const band = i & 31;
      const c = hsl(F.hue + band / 64 + (i & 1) * 0.5, 0.85, 0.6);
      L(x, y, 2 + 3 * F.att[band], c, (0.16 + 0.6 * F.d[band] + 1.2 * F.att[band] + (i % 7 === 0 ? F.hat : 0)) * A, 0);
    }
  }
};

/* Keys: every note the analyzer found, as a waterfall of light rising from a keyboard line. */
S.keys = {
  ownNotes: true,
  fb: () => ({ decay: 0.3 }),
  rings: [],
  enter() { this.rings = []; },
  draw(F, A) {
    const nt = F.notes, keyY = F.H * (F.W > F.H ? 0.84 : 0.86), speed = F.H * 0.26, span = keyY / speed;
    const m = Math.max(14, F.W * 0.04), keyW = (F.W - 2 * m) / Math.max(12, F.pHi - F.pLo);
    R.layer('keysbg', `
      void main(){
        float y = v_uv.y; float ky = u_p0.x;
        vec3 c = hsv(u_hue, 0.7, 1.0);
        vec3 col = c * 0.05 * exp(-abs(y - ky) * 6.0) * (0.6 + 1.5 * u_loud);
        col += c * 0.25 * exp(-pow((y - ky) * 90.0, 2.0)) * (0.4 + 0.6 * u_kick);
        float lane = abs(fract((v_uv.x - u_p0.y) / u_p0.z) - 0.5);
        col += vec3(0.05, 0.05, 0.08) * smoothstep(0.48, 0.5, lane) * step(ky, y) * 0.5;
        float fb = fract((y - ky) * u_p0.w - u_bp); float bd = min(fb, 1.0 - fb);
        float beatLine = exp(-bd * bd * 3000.0) * step(ky, y);
        col += c * 0.08 * beatLine;
        gl_FragColor = vec4(col * u_fade, 1.0);
      }`, { u_p0: [1 - keyY / F.H, m / F.W, keyW / F.W, F.H / (speed * (F.period || 0.5))] });
    /* falling history: notes from the last few seconds rise above the line */
    for (let i = F.noteFrom(F.t - span - 4); i < nt.n && nt.on[i] <= F.t; i++) {
      const top = keyY - (F.t - nt.on[i]) * speed, bot = Math.min(keyY, keyY - (F.t - nt.off[i]) * speed);
      if (bot < 0 || top > keyY) continue;
      const x = noteX(nt.pitch[i], F, m), c = noteColour(nt.pitch[i], F), v = nt.vel[i] / 255;
      const sounding = F.t < nt.off[i];
      const w = Math.max(5, keyW * (nt.pitch[i] < 48 ? 1.1 : 0.9));
      const fade = sounding ? 1 : 0.35 + 0.65 * Math.exp(-(F.t - nt.off[i]) * 1.5);
      R.strip([x, Math.max(0, top), x, bot], w * 2.6, c[0], c[1], c[2], (0.12 + 0.3 * v) * fade * A);          // glow
      R.strip([x, Math.max(0, top), x, bot], w, c[0], c[1], c[2], (0.55 + 0.9 * v) * fade * A);                 // body
      if (top > 0) L(x, top, w * 0.9, lerpC(c, WHITE, 0.6), (0.5 + 0.8 * v) * fade * A, 0);                        // the attack, riding up
      if (sounding) { const e = noteEnv(i, F); L(x, keyY, w * 1.6 + 14 * v, c, (0.6 + 1.2 * e) * A, 3); L(x, keyY - w * 3, w * 5, c, 0.35 * e * A, 0); }
    }
    for (const i of F.notesNow) { const x = noteX(nt.pitch[i], F, m), v = nt.vel[i] / 255; this.rings.push({ x, t0: F.t, c: noteColour(nt.pitch[i], F), v }); }
    this.rings = this.rings.filter((r) => { const age = F.t - r.t0; if (age > 0.45) return false; L(r.x, keyY, 6 + age * 120 * (0.5 + r.v), r.c, r.v * (1 - age / 0.45) * 1.4 * A, 1); L(r.x, keyY, 8 + 26 * r.v, WHITE, r.v * Math.exp(-age * 14) * A, 2); return true; });
    for (let p = Math.ceil(F.pLo); p <= F.pHi; p++) L(noteX(p, F, m), keyY, Math.max(3, keyW * 0.55), [0.5, 0.45, 0.42], 0.5 * A, 4);
  }
};

/* Footlights: a row of small bulbs along the bottom of every scene, one per pitch; every note lights its bulb. */
const sparks = [];
function footlights(F, A) {
  if (A <= 0.01 || !F.notes.n) return;
  const nt = F.notes, m = Math.max(14, F.W * 0.04), y = F.H - Math.max(frameSp * 1.9, F.H * 0.04);
  const step = (F.W - 2 * m) / Math.max(12, F.pHi - F.pLo), r = Math.max(3, Math.min(8, step * 0.48));
  for (const i of F.active) {
    const e = noteEnv(i, F); if (e < 0.02) continue;
    const x = noteX(nt.pitch[i], F, m), c = noteColour(nt.pitch[i], F);
    L(x, y, r * (2.4 + 2.4 * e), c, (0.45 + 1.3 * e) * A, 3);
    R.strip([x, y, x, y - (30 + 140 * e) * (F.H / 800)], r * 2.2, c[0], c[1], c[2], 0.35 * e * A);    // a little beam of light up from the bulb
  }
  for (const i of F.notesNow) { const v = nt.vel[i] / 255; sparks.push({ x: noteX(nt.pitch[i], F, m), y, t0: F.t, v, c: noteColour(nt.pitch[i], F) }); }
  for (let k = sparks.length - 1; k >= 0; k--) {
    const sp = sparks[k], age = F.t - sp.t0;
    if (age > 0.4 || age < 0) { sparks.splice(k, 1); continue; }
    L(sp.x, sp.y - age * 90 * (0.6 + sp.v), r * (1.2 + 2 * sp.v), lerpC(sp.c, WHITE, 0.4), sp.v * (1 - age / 0.4) * A, 2);
  }
}

/* Lobby: a calm loop behind the menu. */
S.idle = {
  fb: () => ({ decay: 0 }),
  draw(F, A) {
    drawStars(F, A, 0.8);
    L(F.CX, F.H * 1.08, Math.max(F.W, F.H) * 0.8, [1, 0.6, 0.3], 0.25 * A);
    const ph = Math.floor(F.t * 3);
    for (const b of frame) {
      const lv = mod(b.k - ph, 5) === 0 ? 0.7 : 0.15;
      L(b.x, b.y, frameSp * 0.5, [0.5, 0.42, 0.35], 0.5 * A, 4);
      L(b.x, b.y, frameSp * (0.5 + 0.2 * lv), [1, 0.78, 0.48], lv * A, 3);
    }
  }
};

/* Glitter over everything: every hi-hat throws a few sparks, every accent a bigger star. */
const glitter = [];
function overlay(F, k) {
  for (const s of F.hats) for (let i = 0; i < 2; i++) glitter.push({ x: Math.random() * F.W, y: Math.random() * F.H, t0: F.t, s, r: 3 + 7 * s });
  for (const s of F.accents) glitter.push({ x: rnd(0.1, 0.9) * F.W, y: rnd(0.1, 0.9) * F.H, t0: F.t, s: 1.2 * s, r: 18 + 30 * s });
  for (let i = glitter.length - 1; i >= 0; i--) {
    const g = glitter[i], age = F.t - g.t0;
    if (age > 0.22 || age < 0) { glitter.splice(i, 1); continue; }
    L(g.x, g.y, g.r, [1, 0.97, 0.92], g.s * (1 - age / 0.22) * k, 2, 0.6);
  }
}

return { S, layout, overlay, footlights, hsl };
})();
