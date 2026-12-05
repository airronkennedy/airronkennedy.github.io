/* ==========================================================================
   LIGHT PARADE  -  a choreographed, abstract light show in fourteen scenes.
   Timing comes from timeline.js (beats, accents and energy measured from the
   5:06 recording). The song itself is the visitor's own copy: it is loaded
   once from their device and kept there (IndexedDB). Nothing is uploaded.

   Debug / preview: /fun/parade/?preview=120   silent run from 2:00
                    /fun/parade/?preview=120&still   one frozen frame
   ========================================================================== */
(() => {
'use strict';

const TL = window.PARADE_TIMELINE;
const $ = (s) => document.querySelector(s);
const cv = $('#show');
const ctx = cv.getContext('2d', { alpha: false });
const qs = new URLSearchParams(location.search);
const PREVIEW = qs.has('preview') ? (parseFloat(qs.get('preview')) || 0) : null;
const STILL = qs.has('still');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;

/* ---------- settings (per device, best effort) ---------- */
const prefs = {
  get(k, d) { try { const v = localStorage.getItem('light-parade-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('light-parade-' + k, JSON.stringify(v)); } catch {} }
};
let offsetMs = prefs.get('offset', 0);
let showTitles = prefs.get('titles', true);
let gentle = prefs.get('gentle', reduceMotion);

/* ---------- the running order ---------- */
const ACTS = [
  { t: 0,       id: 'prologue', n: 'Prologue',  name: 'Lights Down',   fade: 0 },
  { t: 34.4,    id: 'ignition', n: '',          name: '',              fade: 0.25 },
  { t: 38.429,  id: 'marquee',  n: 'Act I',     name: 'Marquee',       fade: 0.35 },
  { t: 95.318,  id: 'lanterns', n: 'Act II',    name: 'Lanterns',      fade: 1.2 },
  { t: 119.258, id: 'ribbons',  n: 'Act III',   name: 'Prism Ribbons', fade: 0.8 },
  { t: 143.081, id: 'crystal',  n: 'Act IV',    name: 'Crystal Rain',  fade: 1.0 },
  { t: 155.3,   id: 'kaleido',  n: 'Act V',     name: 'Kaleidoscope',  fade: 1.5 },
  { t: 188.801, id: 'rings',    n: 'Act VI',    name: 'Pulse',         fade: 0.6 },
  { t: 201.154, id: 'grid',     n: 'Act VII',   name: 'Neon Horizon',  fade: 0.8 },
  { t: 221.031, id: 'aurora',   n: 'Act VIII',  name: 'Aurora',        fade: 1.2 },
  { t: 237.122, id: 'beams',    n: 'Act IX',    name: 'Searchlights',  fade: 0.8 },
  { t: 273.694, id: 'embers',   n: 'Interlude', name: 'Embers',        fade: 1.5 },
  { t: 286.883, id: 'finale',   n: 'Finale',    name: 'Grand Finale',  fade: 0.6 },
  { t: 301.4,   id: 'nova',     n: '',          name: '',              fade: 0.8 }
];
const DURATION = TL.duration;
const BEATS = TL.beats;
const ACC = TL.accents;
const MUSIC = TL.musicStart;

/* ---------- small helpers ---------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const fract = (x) => x - Math.floor(x);
const mod = (a, n) => ((a % n) + n) % n;
function rnd(a, b) { return a + Math.random() * (b - a); }
function lastIndex(arr, t, get) {
  let lo = 0, hi = arr.length - 1, ans = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (get(arr[m]) <= t) { ans = m; lo = m + 1; } else hi = m - 1; }
  return ans;
}
const beatAt = (t) => lastIndex(BEATS, t, (x) => x);
const accentAt = (t) => lastIndex(ACC, t, (a) => a[0]);
const B0 = beatAt(MUSIC + 0.01);
const BEAMS_START = beatAt(237.13) - B0;
function curve(arr, t) {
  const x = t * TL.curveRate, i = Math.floor(x);
  if (i <= 0) return arr[0] / 99;
  if (i >= arr.length - 1) return arr[arr.length - 1] / 99;
  const f = x - i;
  return (arr[i] * (1 - f) + arr[i + 1] * f) / 99;
}
function actIndexAt(t) { let i = 0; while (i + 1 < ACTS.length && ACTS[i + 1].t <= t) i++; return i; }

/* A parade of colours: ruby, sapphire, emerald, amber, violet, rose, cyan. */
const PAL = [[0, 85, 55], [215, 90, 58], [140, 80, 48], [42, 95, 56], [285, 80, 62], [330, 85, 62], [190, 90, 52]];
const pal = (i) => PAL[mod(i, PAL.length)];

/* ---------- canvas + layout ---------- */
let W = 0, H = 0, MIN = 0, CX = 0, CY = 0, DPR = 1;
let layoutDirty = true;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 1.75);
  W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  MIN = Math.min(W, H); CX = W / 2; CY = H / 2;
  layoutDirty = true;
}
window.addEventListener('resize', resize);
resize();

/* Glow sprites, cached per colour. A = alpha of the scene being drawn (for crossfades). */
let A = 1;
const sprites = new Map();
function sprite(h, s, l) {
  h = mod(Math.round(h / 6) * 6, 360);
  const key = h + '|' + s + '|' + l;
  let c = sprites.get(key);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `hsla(${h},${s}%,${Math.min(97, l + 38)}%,1)`);
  gr.addColorStop(0.16, `hsla(${h},${s}%,${Math.min(90, l + 14)}%,.9)`);
  gr.addColorStop(0.42, `hsla(${h},${s}%,${l}%,.32)`);
  gr.addColorStop(1, `hsla(${h},${s}%,${l}%,0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  sprites.set(key, c);
  return c;
}
function glow(x, y, r, h, s, l, a) {
  a *= A;
  if (a <= 0.004 || r <= 0.3) return;
  ctx.globalAlpha = a > 1 ? 1 : a;
  ctx.drawImage(sprite(h, s, l), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}
function hsla(h, s, l, a) { return `hsla(${mod(h, 360)},${s}%,${l}%,${clamp(a * A, 0, 1)})`; }

/* Stars, motes, the marquee frame and the bulb grid depend on screen size. */
let stars = [], motes = [], frame = [], grid = { pts: [], cols: 0, rows: 0, cell: 0 }, frameSp = 30;
function ensureLayout() {
  if (!layoutDirty) return;
  layoutDirty = false;
  stars = [];
  const n = Math.round(110 + (W * H) / 6500);
  for (let i = 0; i < n; i++) {
    stars.push({ x: Math.random(), y: Math.random(), r: Math.pow(Math.random(), 3) * 1.8 + 0.5,
      tw: Math.random() * TAU, sp: rnd(0.4, 2.2), h: [215, 42, 285, 0][i % 4], s: Math.random() < 0.7 ? 0 : 55, flare: 0 });
  }
  motes = [];
  for (let i = 0; i < 46; i++) motes.push({ x: Math.random(), y: Math.random(), sp: rnd(0.008, 0.03), ph: Math.random() * TAU, h: rnd(20, 50) });

  /* marquee frame: bulbs around the edge, ordered from bottom centre both ways */
  frameSp = MIN < 520 ? 22 : 30;
  const m = frameSp * 0.7;
  const w = W - 2 * m, h = H - 2 * m;
  const P = 2 * (w + h), cnt = Math.max(24, Math.floor(P / frameSp));
  frame = [];
  for (let k = 0; k < cnt; k++) {
    let d = (k / cnt) * P; const dd = d; let x, y;
    if (d < w / 2) { x = CX + d; y = H - m; }
    else if ((d -= w / 2) < h) { x = W - m; y = H - m - d; }
    else if ((d -= h) < w) { x = W - m - d; y = m; }
    else if ((d -= w) < h) { x = m; y = m + d; }
    else { d -= h; x = m + d; y = H - m; }
    frame.push({ x, y, k, u: Math.min(dd, P - dd) / (P / 2) });
  }

  /* bulb grid inside the frame */
  const mg = m + frameSp * 1.3;
  const cell = MIN < 600 ? MIN / 9 : MIN / 12;
  const cols = Math.max(4, Math.round((W - 2 * mg) / cell)), rows = Math.max(4, Math.round((H - 2 * mg) / cell));
  const gx = (W - (cols - 1) * cell) / 2, gy = (H - (rows - 1) * cell) / 2;
  const pts = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) pts.push({ i, j, x: gx + i * cell, y: gy + j * cell });
  grid = { pts, cols, rows, cell };
}

/* ---------- per-frame musical state ---------- */
const F = { t: 0, dt: 0, E: 0, L: 0, M: 0, Hh: 0, bi: 0, bp: 0, bb: 0, bar: 0, beatF: 0, pulse: 0, down: 0, actT: 0, actP: 0, flash: 0 };
let lastFlashAt = -9;
function flash(amount) {
  if (gentle) return;
  if (F.t - lastFlashAt < 0.35) return; // never more than ~3 a second
  lastFlashAt = F.t;
  F.flash = Math.max(F.flash, amount);
}
function updateState(t, dt) {
  F.t = t; F.dt = dt;
  F.E = curve(TL.energy, t); F.L = curve(TL.low, t); F.M = curve(TL.mid, t); F.Hh = curve(TL.high, t);
  const i = beatAt(t);
  const bt = i >= 0 ? BEATS[i] : 0;
  const nx = i + 1 < BEATS.length ? BEATS[i + 1] : bt + 60 / TL.bpm;
  F.bp = i >= 0 ? clamp((t - bt) / (nx - bt), 0, 1) : 0;
  F.bi = i - B0;
  F.bb = mod(F.bi, 4);
  F.bar = Math.floor(F.bi / 4);
  F.beatF = F.bi + F.bp;
  F.pulse = gentle ? 0.55 * Math.exp(-F.bp * 2.2) : Math.exp(-F.bp * 4.5);
  F.down = F.bb === 0 ? F.pulse : 0;
}

/* ---------- reusable pieces ---------- */
function drawStars(k) {
  for (const s of stars) {
    s.flare *= Math.exp(-F.dt * 3);
    const b = (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(F.t * s.sp + s.tw))) * k + s.flare;
    glow(s.x * W, s.y * H, s.r * 3.2 + s.flare * 14, s.h, s.s, 72, b * 0.85);
  }
}
/* mode 'ignite': bulbs switch on from bottom centre outward. 'chase': classic marquee chase. */
function drawFrame(k, mode, rainbow) {
  const ph = Math.floor(F.beatF * 4);
  for (const b of frame) {
    let lv;
    if (mode === 'ignite') lv = smooth((F.actT - 0.75 - b.u * 2.7) / 0.25);
    else lv = mod(b.k - ph, 4) === 0 ? 1 : 0.22;
    lv *= k;
    const c = rainbow ? pal(Math.floor(b.k / 2)) : [42, 55, 62];
    glow(b.x, b.y, frameSp * 0.2, 30, 20, 40, 0.35 * k);           // glass
    glow(b.x, b.y, frameSp * (0.55 + 0.35 * lv), c[0], c[1], c[2], lv * 0.9);
    glow(b.x, b.y, frameSp * 0.16, c[0], 25, 88, lv);
  }
}
/* expanding rings, shared by Pulse and the finale */
let rings = [];
function addRing(strength, h) { rings.push({ t0: F.t, s: strength, h }); }
function drawRings(k) {
  const speed = MIN * 0.55, life = 1.7;
  rings = rings.filter((r) => F.t - r.t0 < life && F.t >= r.t0);
  ctx.lineCap = 'round';
  for (const r of rings) {
    const age = (F.t - r.t0) / life, rad = (F.t - r.t0) * speed + MIN * 0.04;
    const a = r.s * (1 - age) * k;
    ctx.strokeStyle = hsla(r.h, 90, 60, a * 0.25); ctx.lineWidth = 4 + 18 * r.s * (1 - age);
    ctx.beginPath(); ctx.arc(CX, CY, rad, 0, TAU); ctx.stroke();
    ctx.strokeStyle = hsla(r.h, 70, 82, a * 0.9); ctx.lineWidth = 1.5 + 3 * r.s * (1 - age);
    ctx.beginPath(); ctx.arc(CX, CY, rad, 0, TAU); ctx.stroke();
  }
}

/* ==========================================================================
   SCENES
   Each scene: trail (how much the last frame is wiped), enter(), draw(),
   optional onBeat() / onAccent(strength).
   ========================================================================== */
const S = {};

/* Prologue: the house goes dark, stars wake to the announcer's voice. */
S.prologue = {
  trail: 1,
  draw() {
    const p = clamp(F.t / 34, 0, 1);
    const house = 1 - smooth(F.t / 7);              // house lights going down
    if (house > 0.01) { glow(CX, CY, Math.max(W, H) * 1.1, 38, 60, 45, 0.55 * house); glow(CX, H * 0.15, Math.max(W, H) * 0.7, 40, 40, 60, 0.35 * house); }
    drawStars((0.35 + 0.5 * p + F.M * 0.6) * (1 - 0.6 * house));
    const hg = (0.12 + 0.5 * p) * (0.55 + 0.9 * F.M);
    glow(CX, H * 1.08, Math.max(W, H) * 0.85, 32, 90, 48, hg * 0.55);
    glow(CX, H * 1.02, W * 0.55, 18, 100, 55, hg * 0.4);
    for (const m of motes) {
      const y = mod(m.y - F.t * m.sp, 1) * H;
      const x = (m.x + Math.sin(F.t * 0.3 + m.ph) * 0.02) * W;
      glow(x, y, 3 + 3 * F.M, m.h, 90, 60, (0.15 + 0.5 * F.M) * (0.3 + 0.7 * p) * (y / H));
    }
  },
  onAccent(s) { if (stars.length) { const st = stars[(Math.random() * stars.length) | 0]; st.flare = 0.6 * s; } }
};

/* Ignition: three power surges, then the marquee frame lights bulb by bulb. */
S.ignition = {
  trail: 0.7,
  draw() {
    drawStars(0.35);
    const surge = Math.pow(F.E, 1.6);
    glow(CX, CY, MIN * (0.15 + 0.55 * surge), 42, 90, 62, surge * 0.9);
    glow(CX, CY, MIN * 0.08 * (0.5 + surge), 0, 0, 90, surge);
    const sweep = clamp((F.actT - 0.75) / 3, 0, 1);
    glow(CX, H * 1.05, W * (0.3 + 0.9 * sweep), 40, 90, 55, 0.3 * sweep);
    drawFrame(1, 'ignite');
  },
  onAccent(s) { if (F.actT < 1.2) flash(0.22 * s); }
};

/* Act I, Marquee: a giant bulb sign with a new pattern every eight bars. */
S.marquee = {
  trail: 1,
  draw() {
    const g = grid, cell = g.cell;
    const phrase = mod(Math.floor(Math.max(0, F.bi) / 32), 4);
    const pattern = [0, 2, 1, 3][phrase];
    const ci = (g.cols - 1) / 2, cj = (g.rows - 1) / 2;
    const lift = 0.5 + 0.6 * F.E;
    for (const b of g.pts) {
      let v = 0, c;
      if (pattern === 0) {          // diagonal waves rolling across
        const x = F.beatF - (b.i * 0.45 + b.j * 0.3);
        const f = mod(x, 2);
        v = f < 0.7 ? 1 - f / 0.7 : 0;
        c = pal(Math.floor(x / 2));
      } else if (pattern === 1) {   // checkerboard trading places on the beat
        const par = (b.i + b.j + F.bi) & 1;
        v = par ? (gentle ? 0.55 : 0.35 + 0.65 * F.pulse) : 0.06;
        c = pal(F.bar + par * 3);
      } else if (pattern === 2) {   // ripples from the centre
        const d = Math.hypot(b.i - ci, b.j - cj);
        const x = F.beatF * 1.5 - d * 0.55;
        const f = fract(x);
        v = Math.pow(Math.max(0, 1 - Math.abs(f - 0.5) * 3.2), 2);
        c = pal(Math.floor(x));
      } else {                      // a snake sweeping the columns
        const i = b.j & 1 ? g.cols - 1 - b.i : b.i;
        const d = mod(F.beatF * 2 - i, g.cols);
        v = Math.exp(-d * 0.9);
        c = pal(b.j + F.bar);
      }
      v = clamp(v * lift + 0.14 * F.down, 0, 1);
      glow(b.x, b.y, cell * 0.13, 30, 15, 35, 0.4);                    // dark glass
      if (v > 0.02) {
        glow(b.x, b.y, cell * (0.38 + 0.3 * v), c[0], c[1], c[2], v * 0.95);
        glow(b.x, b.y, cell * 0.12, c[0], 30, 88, v);
      }
    }
    drawFrame(0.9, 'chase');
  },
  onBeat() { if (mod(F.bi, 32) === 0 && F.bi >= 0) flash(0.14); }
};

/* Act II, Lanterns: soft orbs drifting upward, each breathing on its own beat. */
S.lanterns = {
  trail: 0.5,
  items: [],
  enter() {
    this.items = [];
    const hues = [190, 170, 250, 320, 35, 210];
    for (let i = 0; i < 34; i++) {
      this.items.push({ x: Math.random(), y: Math.random() * 1.2, r: rnd(0.025, 0.08), vy: rnd(0.015, 0.045),
        ph: Math.random() * TAU, h: hues[i % hues.length], beat: i % 4 });
    }
  },
  draw() {
    glow(CX, H * 1.1, Math.max(W, H) * 0.9, 230, 70, 35, 0.22 + 0.2 * F.L);
    for (const o of this.items) {
      o.y -= o.vy * F.dt;
      if (o.y < -0.15) { o.y = 1.15; o.x = Math.random(); }
      const x = (o.x + Math.sin(F.t * 0.4 + o.ph) * 0.03) * W, y = o.y * H;
      const hit = F.bb === o.beat ? F.pulse : 0;
      const b = 0.3 + 0.45 * F.E + 0.55 * hit;
      const r = o.r * MIN;
      glow(x, y, r * 2.4, o.h, 70, 55, b * 0.35);
      glow(x, y, r * (0.8 + 0.25 * hit), o.h, 60, 66, b * 0.75);
    }
  }
};

/* Act III, Prism Ribbons: five bands of light weaving with the bass. */
S.ribbons = {
  trail: 0.45,
  draw() {
    const hues = [330, 200, 48, 280, 150];
    const amp = H * (0.05 + 0.11 * F.L) * (1 + 0.5 * F.pulse);
    const step = W / 56;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      const h = hues[k] + F.bar * 8;
      const base = CY + (k - 2) * H * 0.085;
      const freq = 0.006 + k * 0.0012, sp = 1.1 + k * 0.25;
      ctx.beginPath();
      for (let x = -step; x <= W + step; x += step) {
        const y = base + Math.sin(x * freq + F.t * sp + k) * amp + Math.sin(x * 0.017 - F.t * 0.8 + k * 2) * amp * 0.35;
        if (x < 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hsla(h, 90, 55, 0.12); ctx.lineWidth = 22; ctx.stroke();
      ctx.strokeStyle = hsla(h, 90, 62, 0.35); ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = hsla(h, 60, 86, 0.85 * (0.5 + 0.5 * F.E)); ctx.lineWidth = 1.8; ctx.stroke();
      /* glints running along the ribbon, one lap every two bars */
      for (let g = 0; g < 3; g++) {
        const x = mod((F.beatF / 8 + g / 3 + k * 0.13), 1) * W;
        const y = base + Math.sin(x * freq + F.t * sp + k) * amp + Math.sin(x * 0.017 - F.t * 0.8 + k * 2) * amp * 0.35;
        glow(x, y, 10 + 18 * F.pulse, h, 80, 70, 0.8);
      }
    }
  },
  onAccent(s) { if (s > 0.9) flash(0.1); }
};

/* Act IV, Crystal Rain: glitter falling through shimmering bands. */
S.crystal = {
  trail: 0.6,
  bits: [], acc: 0,
  enter() { this.bits = []; this.acc = 0; },
  spark(x, y, vx, vy, big) {
    const h = Math.random() < 0.6 ? rnd(190, 225) : (Math.random() < 0.5 ? 285 : 0);
    this.bits.push({ x, y, vx, vy, s: big ? rnd(3, 6) : rnd(1.4, 3.6), h, sat: h === 0 ? 0 : 70, ph: Math.random() * TAU, life: 0, max: rnd(2.5, 5) });
  },
  draw() {
    const rate = (40 + 260 * F.Hh) * (0.35 + 0.65 * F.E);
    this.acc += rate * F.dt;
    while (this.acc > 1 && this.bits.length < 420) { this.acc--; this.spark(Math.random() * W, -10, rnd(-8, 8), rnd(0.1, 0.3) * H, false); }
    this.acc = Math.min(this.acc, 5);
    const band = F.bp * H * 1.2 - H * 0.1;
    const gr = ctx.createLinearGradient(0, band - 40, 0, band + 40);
    gr.addColorStop(0, 'rgba(160,200,255,0)'); gr.addColorStop(0.5, hsla(205, 80, 75, 0.14 * (0.4 + F.E))); gr.addColorStop(1, 'rgba(160,200,255,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.fillRect(0, band - 40, W, 80);
    ctx.lineCap = 'round';
    this.bits = this.bits.filter((p) => (p.life += F.dt) < p.max && p.y < H + 20);
    for (const p of this.bits) {
      p.x += p.vx * F.dt; p.y += p.vy * F.dt;
      const tw = 0.5 + 0.5 * Math.sin(F.t * 9 + p.ph);
      const near = Math.max(0, 1 - Math.abs(p.y - band) / 60);
      const a = (0.35 + 0.65 * tw) * (1 - p.life / p.max) * (0.5 + 0.8 * F.E) + near * 0.5;
      const s = p.s * (1 + near);
      ctx.strokeStyle = hsla(p.h, p.sat, 88, a); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p.x - s * 2, p.y); ctx.lineTo(p.x + s * 2, p.y); ctx.moveTo(p.x, p.y - s * 2); ctx.lineTo(p.x, p.y + s * 2); ctx.stroke();
      glow(p.x, p.y, s * 2.5, p.h, p.sat, 70, a * 0.6);
    }
  },
  onAccent(s) {
    const x = rnd(0.15, 0.85) * W, y = rnd(0.15, 0.7) * H;
    const n = Math.round(10 + 16 * s);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(30, 140); this.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, true); }
  }
};

/* Act V, Kaleidoscope: twelve mirrored wedges turning a click on every beat. */
S.kaleido = {
  trail: 0.35,
  draw() {
    const N = 12, wedge = Math.PI / N;
    const step = Math.min(1, F.bp * 2.2);
    const ease = 1 - Math.pow(1 - step, 3);
    const rot = (F.bi + ease) * (Math.PI / 24) + F.t * 0.04;
    const bloom = smooth(F.actT / 4);
    const maxR = Math.hypot(W, H) * 0.55 * (0.25 + 0.75 * bloom);
    const hue = 280 + F.bar * 17;
    const els = [];
    for (let e = 0; e < 9; e++) {
      const r = mod(MIN * 0.07 * e + F.beatF * MIN * 0.035, maxR);
      const a = (0.5 + 0.5 * Math.sin(F.t * 0.7 + e * 1.7)) * wedge;
      els.push([Math.cos(a) * r, Math.sin(a) * r, hue + e * 22, r / maxR]);
    }
    const size = MIN * (0.018 + 0.035 * F.Hh + 0.03 * F.pulse);
    for (let s = 0; s < N; s++) {
      ctx.save();
      ctx.translate(CX, CY); ctx.rotate(rot + s * 2 * wedge);
      if (s & 1) ctx.scale(1, -1);
      ctx.strokeStyle = hsla(hue + 40, 80, 70, 0.35 * (0.4 + F.E)); ctx.lineWidth = 1.2;
      ctx.beginPath();
      els.forEach((p, i) => { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.stroke();
      for (const p of els) glow(p[0], p[1], size * (0.6 + p[3]), p[2], 85, 60, 0.55 + 0.4 * F.E);
      ctx.restore();
    }
    glow(CX, CY, MIN * (0.06 + 0.1 * F.pulse), hue, 60, 80, 0.7 * bloom);
  }
};

/* Act VI, Pulse: shockwaves on every beat, a big one on every downbeat. */
S.rings = {
  trail: 0.5,
  enter() { rings = []; },
  draw() {
    const spin = F.t * 0.2;
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const a = spin + (i / 24) * TAU;
      ctx.strokeStyle = hsla(i & 1 ? 320 : 25, 80, 60, 0.07 + 0.08 * F.L);
      ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(CX + Math.cos(a) * MIN * 2, CY + Math.sin(a) * MIN * 2); ctx.stroke();
    }
    drawRings(1);
    glow(CX, CY, MIN * (0.1 + 0.18 * F.L + 0.08 * F.pulse), F.bar & 1 ? 320 : 25, 90, 60, 0.7);
    glow(CX, CY, MIN * 0.05, 0, 0, 92, 0.6 + 0.4 * F.pulse);
  },
  onBeat() { addRing(F.bb === 0 ? 1 : 0.5, F.bb === 0 ? 0 : (F.bar & 1 ? 320 : 25)); }
};

/* Act VII, Neon Horizon: a grid road racing toward you under a striped sun. */
S.grid = {
  trail: 1,
  lasers: [],
  enter() { this.lasers = []; },
  draw() {
    const y0 = H * (W > H ? 0.56 : 0.52);
    drawStars(0.35);
    /* sun */
    const R = MIN * 0.2 * (1 + 0.06 * F.L + 0.05 * F.pulse);
    const sy = y0 - R * 0.42;
    glow(CX, sy, R * 3.2, 330, 90, 55, 0.45 + 0.2 * F.L);
    ctx.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, y0); ctx.clip();
    const sg = ctx.createLinearGradient(0, sy - R, 0, sy + R);
    sg.addColorStop(0, hsla(48, 100, 62, 1)); sg.addColorStop(0.55, hsla(330, 90, 58, 1)); sg.addColorStop(1, hsla(285, 80, 45, 1));
    ctx.globalAlpha = 1; ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(CX, sy, R, 0, TAU); ctx.fill();
    ctx.fillStyle = '#000';
    for (let i = 0; i < 6; i++) {
      const yy = sy + R * (0.05 + i * 0.17) + fract(F.beatF / 2) * R * 0.17;
      ctx.fillRect(CX - R, yy, R * 2, 2 + i * 1.6);
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter';
    /* floor */
    ctx.fillStyle = hsla(285, 70, 8, 1); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over'; ctx.fillRect(0, y0, W, H - y0); ctx.globalCompositeOperation = 'lighter';
    const lineH = 315;
    ctx.lineWidth = 1.5;
    for (let k = -14; k <= 14; k++) {
      ctx.strokeStyle = hsla(lineH, 90, 62, 0.55);
      ctx.beginPath(); ctx.moveTo(CX + k * W * 0.012, y0); ctx.lineTo(CX + k * W * 0.16, H); ctx.stroke();
    }
    for (let m = 0; m < 14; m++) {
      const d = (m + fract(F.beatF)) / 14;
      const y = y0 + (H - y0) * Math.pow(d, 2.4);
      ctx.strokeStyle = hsla(lineH, 90, 65, 0.2 + 0.7 * d);
      ctx.lineWidth = 0.8 + 2.2 * d;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    glow(CX, y0, W * 0.6, 320, 90, 60, 0.25 + 0.25 * F.pulse);
    /* lasers fired on the downbeat */
    this.lasers = this.lasers.filter((l) => F.t - l.t0 < 1.8 && F.t >= l.t0);
    for (const l of this.lasers) {
      const age = (F.t - l.t0) / 1.8, a = (1 - age);
      const ang = l.a0 + (l.a1 - l.a0) * smooth(age * 1.5);
      const ex = CX + Math.cos(ang) * MIN * 2, ey = y0 + Math.sin(ang) * MIN * 2;
      ctx.strokeStyle = hsla(185, 100, 60, 0.3 * a); ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(CX, y0); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = hsla(185, 80, 85, 0.9 * a); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(CX, y0); ctx.lineTo(ex, ey); ctx.stroke();
    }
  },
  onBeat() {
    if (F.bb === 0) {
      const side = F.bar & 1 ? 1 : -1;
      this.lasers.push({ t0: F.t, a0: -Math.PI / 2 + side * 0.15, a1: -Math.PI / 2 + side * 1.1 });
      this.lasers.push({ t0: F.t, a0: -Math.PI / 2 - side * 0.15, a1: -Math.PI / 2 - side * 1.1 });
    }
  }
};

/* Act VIII, Aurora: curtains of green and violet light rippling overhead. */
S.aurora = {
  trail: 0.5,
  draw() {
    drawStars(0.5);
    const bands = [[140, 285], [170, 305], [120, 200]];
    const step = Math.max(4, W / 110);
    for (let b = 0; b < 3; b++) {
      const top = H * 0.05, bot = H * 0.85;
      const gr = ctx.createLinearGradient(0, top, 0, bot);
      gr.addColorStop(0, hsla(bands[b][1], 80, 55, 0));
      gr.addColorStop(0.45, hsla(bands[b][1], 80, 55, 0.12));
      gr.addColorStop(0.8, hsla(bands[b][0], 90, 55, 0.28));
      gr.addColorStop(1, hsla(bands[b][0], 90, 60, 0));
      ctx.fillStyle = gr; ctx.globalAlpha = 1;
      const swell = (0.55 + 0.6 * F.E + 0.3 * F.pulse);
      for (let x = 0; x < W; x += step) {
        const base = H * (0.42 + 0.1 * b) + Math.sin(x * 0.004 + F.t * 0.3 + b) * H * 0.07 + Math.sin(x * 0.011 - F.t * 0.5) * H * 0.03;
        const hh = H * (0.16 + 0.12 * (0.5 + 0.5 * Math.sin(x * 0.007 + F.t * 0.45 + b * 2))) * swell;
        ctx.fillRect(x, base - hh, step + 1, hh + H * 0.03);
        if (((x / step) | 0) % 3 === 0) glow(x, base + H * 0.02, step * 1.6, bands[b][0], 90, 62, 0.25 * swell);
      }
    }
  }
};

/* Act IX, Searchlights: beams from the floor that sweep, converge and scissor. */
S.beams = {
  trail: 1,
  ang: [],
  enter() { this.ang = []; },
  draw() {
    const K = W > H ? 7 : 5;
    const phrase = mod(Math.floor((F.bi - BEAMS_START) / 16), 3);
    const colour = F.t > 255.4;
    const fx = CX + Math.sin(F.t * 0.7) * W * 0.3, fy = H * 0.18;
    glow(CX, H * 1.1, Math.max(W, H) * 0.9, 40, 30, 40, 0.18 + 0.15 * F.E);
    for (let k = 0; k < K; k++) {
      const sx = W * (k + 0.5) / K, sy = H + 8;
      let target;
      if (phrase === 0) target = -Math.PI / 2 + Math.sin(F.t * (0.55 + 0.08 * k) + k * 1.3) * 0.55;
      else if (phrase === 1) target = Math.atan2(fy - sy, fx - sx);
      else target = -Math.PI / 2 + (k & 1 ? 1 : -1) * (0.15 + 0.5 * Math.abs(Math.sin(F.beatF * Math.PI / 4)));
      if (this.ang[k] === undefined) this.ang[k] = target;
      this.ang[k] += (target - this.ang[k]) * Math.min(1, F.dt * 5);
      const a = this.ang[k], len = Math.hypot(W, H) * 1.15, spread = 0.055 + 0.02 * F.L;
      const c = colour ? pal(k + Math.floor(F.bar / 2)) : [44, 45, 75];
      const lit = 0.35 + 0.45 * F.E + 0.35 * F.down;
      const gr = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      gr.addColorStop(0, hsla(c[0], c[1], c[2], 0.55 * lit));
      gr.addColorStop(0.6, hsla(c[0], c[1], c[2], 0.12 * lit));
      gr.addColorStop(1, hsla(c[0], c[1], c[2], 0));
      ctx.fillStyle = gr; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a - spread) * len, sy + Math.sin(a - spread) * len);
      ctx.lineTo(sx + Math.cos(a + spread) * len, sy + Math.sin(a + spread) * len);
      ctx.closePath(); ctx.fill();
      glow(sx, sy - 6, frameSp * 2.2, c[0], c[1], 80, 0.8 * lit);
    }
  },
  onAccent(s) { if (s > 0.95) flash(0.08); }
};

/* Interlude, Embers: everything banks down to a glow, one bulb per bar like a heartbeat. */
S.embers = {
  trail: 0.5,
  bits: [], acc: 0,
  enter() { this.bits = []; this.acc = 0; },
  draw() {
    this.acc += (16 + 30 * F.E) * F.dt;
    while (this.acc > 1) { this.acc--; this.bits.push({ x: Math.random() * W, y: H + 6, vy: rnd(18, 60), ph: Math.random() * TAU, life: 0, max: rnd(4, 8), h: rnd(15, 42) }); }
    this.bits = this.bits.filter((p) => (p.life += F.dt) < p.max);
    for (const p of this.bits) {
      p.y -= p.vy * F.dt;
      const x = p.x + Math.sin(F.t * 0.8 + p.ph) * 14;
      const fl = 0.6 + 0.4 * Math.sin(F.t * 13 + p.ph * 5);
      glow(x, p.y, 3 + 3 * fl, p.h, 95, 55, fl * Math.sin(Math.PI * p.life / p.max) * 0.9);
    }
    const n = 9, gap = Math.min(W * 0.9 / n, 70), x0 = CX - gap * (n - 1) / 2;
    const lit = mod(F.bar, n);
    for (let i = 0; i < n; i++) {
      const v = i === lit ? 0.25 + 0.75 * F.down + 0.25 : 0.12;
      glow(x0 + i * gap, CY, gap * 0.12, 30, 15, 35, 0.4);
      glow(x0 + i * gap, CY, gap * (0.25 + 0.35 * v), 36, 90, 55, v);
    }
  }
};

/* Finale: rockets launch on beats one and three and burst on arrival; accents fire extra shells. */
S.finale = {
  trail: 0.28,
  sparks: [], rockets: [], flares: [],
  enter() { this.sparks = []; this.rockets = []; this.flares = []; rings = []; },
  burst(strength, x, y, hue) {
    const c = hue === undefined ? pal((Math.random() * 7) | 0) : [hue, 90, 58];
    const n = Math.round((55 + 60 * strength) * clamp(MIN / 700, 0.7, 1.25));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.12, v = MIN * rnd(0.25, 0.55) * (0.75 + 0.45 * strength);
      const white = Math.random() < 0.15;
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(1.3, 2.2), h: white ? 45 : c[0], s: white ? 25 : c[1], tw: Math.random() * TAU });
    }
    this.flares.push({ x, y, h: c[0], t0: F.t, s: strength });
    if (this.sparks.length > 1400) this.sparks.splice(0, this.sparks.length - 1400);
  },
  launch() {
    const beat = 60 / TL.bpm;
    this.rockets.push({ x: rnd(0.15, 0.85) * W, ty: rnd(0.15, 0.45) * H, t0: F.t, dur: beat * 0.95, h: pal((Math.random() * 7) | 0)[0] });
  },
  draw() {
    drawFrame(0.8, 'chase', true);
    drawRings(0.6);
    this.rockets = this.rockets.filter((r) => {
      const k = (F.t - r.t0) / r.dur;
      if (k >= 1 || k < 0) { if (k >= 1) this.burst(0.9, r.x, r.ty, r.h); return false; }
      const y = H + 10 + (r.ty - H - 10) * (1 - Math.pow(1 - k, 2));
      glow(r.x, y, 5, 40, 60, 75, 1);
      glow(r.x, y + 14, 3, 30, 90, 60, 0.6);
      return true;
    });
    this.flares = this.flares.filter((f) => F.t - f.t0 < 0.45 && F.t >= f.t0);
    for (const f of this.flares) { const k = 1 - (F.t - f.t0) / 0.45; glow(f.x, f.y, MIN * 0.28 * f.s * (1.2 - k * 0.4), f.h, 70, 72, 0.7 * k); }
    const g = MIN * 0.26, drag = Math.exp(-F.dt * 1.5);
    this.sparks = this.sparks.filter((p) => (p.life += F.dt) < p.max);
    for (const p of this.sparks) {
      p.vx *= drag; p.vy = p.vy * drag + g * F.dt;
      p.x += p.vx * F.dt; p.y += p.vy * F.dt;
      const k = 1 - p.life / p.max;
      const tw = k < 0.4 ? 0.5 + 0.5 * Math.sin(F.t * 30 + p.tw) : 1;   // crackle as they die
      glow(p.x, p.y, 3 + 8 * k, p.h, p.s, 60, k * tw);
      if (k > 0.35) glow(p.x, p.y, 2.2, p.h, 20, 90, k);
    }
  },
  onBeat() {
    if (F.bb === 0 || F.bb === 2) this.launch();
    if (F.bb === 0) addRing(0.8, pal(F.bar)[0]);
  },
  onAccent(s) { if (s > 0.7) { this.burst(s, rnd(0.18, 0.82) * W, rnd(0.15, 0.5) * H); if (s > 0.95) flash(0.12); } }
};

/* The last chord: everything blooms into one white-gold light. */
S.nova = {
  trail: 0.5,
  bits: [],
  enter() { this.bits = []; },
  draw() {
    const p = clamp((F.t - 301.4) / (DURATION - 301.4), 0, 1);
    const rot = F.t * 0.35;
    for (let i = 0; i < 16; i++) {
      const a = rot + (i / 16) * TAU, len = Math.hypot(W, H) * (0.3 + 0.7 * p);
      const gr = ctx.createLinearGradient(CX, CY, CX + Math.cos(a) * len, CY + Math.sin(a) * len);
      gr.addColorStop(0, hsla(45, 90, 75, 0.35 * (0.3 + p))); gr.addColorStop(1, hsla(45, 90, 75, 0));
      ctx.fillStyle = gr; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(CX, CY);
      ctx.lineTo(CX + Math.cos(a - 0.04) * len, CY + Math.sin(a - 0.04) * len);
      ctx.lineTo(CX + Math.cos(a + 0.04) * len, CY + Math.sin(a + 0.04) * len);
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, v = MIN * rnd(0.3, 0.9); this.bits.push({ x: CX, y: CY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, h: pal((Math.random() * 7) | 0)[0] }); }
    this.bits = this.bits.filter((b) => (b.life += F.dt) < 1.6);
    for (const b of this.bits) { b.x += b.vx * F.dt; b.y += b.vy * F.dt; glow(b.x, b.y, 3, b.h, 80, 70, 1 - b.life / 1.6); }
    glow(CX, CY, MIN * (0.12 + 1.5 * Math.pow(p, 1.5)), 42, 70, 66, 0.55 + 0.45 * p);
    glow(CX, CY, MIN * (0.06 + 0.55 * p), 0, 0, 92, 0.95);
    if (p > 0.4) { ctx.globalAlpha = 1; ctx.fillStyle = hsla(45, 80, 85, 0.35 * Math.pow((p - 0.4) / 0.6, 2)); ctx.fillRect(0, 0, W, H); }
  }
};

/* The lobby: a calm loop behind the menu. */
S.idle = {
  trail: 1,
  draw() {
    drawStars(0.55);
    glow(CX, H * 1.08, Math.max(W, H) * 0.85, 32, 90, 48, 0.25);
    const ph = Math.floor(F.t * 3);
    for (const b of frame) {
      const lv = mod(b.k - ph, 5) === 0 ? 0.55 : 0.12;
      glow(b.x, b.y, frameSp * 0.2, 30, 20, 40, 0.35);
      glow(b.x, b.y, frameSp * (0.5 + 0.3 * lv), 42, 55, 62, lv);
    }
  }
};

/* ==========================================================================
   RENDERER
   ========================================================================== */
let curAct = -1, prevBeat = -2, prevAcc = -2, lastT = -1;
const entered = new Set();
function enterScene(id) { const s = S[id]; if (s && s.enter) s.enter(); entered.add(id); }

function resync(t) {
  prevBeat = beatAt(t); prevAcc = accentAt(t);
  curAct = actIndexAt(t);
  rings = [];
  for (const a of ACTS) if (S[a.id].enter) S[a.id].enter();
}

function render(t, dt, live) {
  ensureLayout();
  updateState(t, dt);
  const ai = actIndexAt(t);
  if (ai !== curAct) {
    if (ai === curAct + 1) enterScene(ACTS[ai].id); else resync(t);
    curAct = ai;
    if (live) sceneTitle(ACTS[ai]);
  }
  const act = ACTS[ai];
  F.actT = t - act.t;
  const next = ACTS[ai + 1];
  F.actP = clamp(F.actT / ((next ? next.t : DURATION) - act.t), 0, 1);

  /* musical events since the last frame */
  if (live) {
    const scene = S[act.id];
    const bi = beatAt(t);
    if (bi > prevBeat && bi - prevBeat < 4) { if (scene.onBeat) scene.onBeat(); }
    prevBeat = bi;
    const ci = accentAt(t);
    for (let k = prevAcc + 1; k <= ci && ci - prevAcc < 6; k++) if (scene.onAccent) scene.onAccent(ACC[k][1]);
    prevAcc = ci;
  }

  /* wipe: frame-rate independent trails */
  const fadeK = act.fade > 0 ? smooth(F.actT / act.fade) : 1;
  const prev = ai > 0 && fadeK < 1 ? ACTS[ai - 1] : null;
  let trail = S[act.id].trail;
  if (prev) trail = Math.max(trail * fadeK, S[prev.id].trail * (1 - fadeK));
  const wipe = trail >= 1 ? 1 : 1 - Math.pow(1 - trail, Math.max(dt, 1 / 120) * 60);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.fillStyle = `rgba(0,0,0,${wipe})`;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';

  if (prev) {
    const saved = F.actT; F.actT = t - prev.t;
    A = 1 - fadeK; S[prev.id].draw();
    F.actT = saved;
  }
  A = fadeK; S[act.id].draw();
  A = 1;

  F.flash *= Math.exp(-dt * 9);
  if (F.flash > 0.01) { ctx.globalAlpha = 1; ctx.fillStyle = `rgba(255,244,228,${F.flash})`; ctx.fillRect(0, 0, W, H); }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

function renderIdle(t, dt) {
  ensureLayout();
  updateState(0, dt);
  F.t = t; F.dt = dt;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  A = 1; S.idle.draw();
  ctx.globalCompositeOperation = 'source-over';
}

/* ==========================================================================
   AUDIO: the visitor's own file, remembered on this device
   ========================================================================== */
const DB = 'light-parade', STORE = 'audio', KEY = 'song';
function openDb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function loadSaved() {
  try {
    const db = await openDb();
    return await new Promise((res) => {
      const q = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
      q.onsuccess = () => res(q.result || null); q.onerror = () => res(null);
    });
  } catch { return null; }
}
async function save(rec) {
  try {
    const db = await openDb();
    return await new Promise((res) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(rec, KEY);
      tx.oncomplete = () => res(true); tx.onerror = () => res(false); tx.onabort = () => res(false);
    });
  } catch { return false; }
}

let audio = null, songUrl = null;
const clock = { at: -1, base: 0, perf: 0, out: 0 };
function songTime() {
  if (!audio) return 0;
  const at = audio.currentTime, p = performance.now();
  if (audio.paused) { clock.at = at; clock.base = at; clock.perf = p; clock.out = at; return at; }
  if (at !== clock.at) { clock.at = at; clock.base = at; clock.perf = p; }
  let t = clock.base + ((p - clock.perf) / 1000) * (audio.playbackRate || 1);
  if (t - at > 0.25) t = at;
  if (t < clock.out && clock.out - t < 0.08) t = clock.out; // stay monotonic through small corrections
  clock.out = t;
  return t;
}

function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

function useSong(blob, name, remembered) {
  if (songUrl) URL.revokeObjectURL(songUrl);
  if (audio) { audio.pause(); audio.removeAttribute('src'); }
  songUrl = URL.createObjectURL(blob);
  audio = new Audio();
  audio.preload = 'auto';
  audio.src = songUrl;
  audio.addEventListener('ended', endShow);
  audio.addEventListener('error', () => {
    setLobby('needs');
    $('#song-error').textContent = 'That file couldn’t be played here. Try an .m4a or .mp3 copy.';
    $('#song-error').hidden = false;
  });
  audio.addEventListener('loadedmetadata', () => {
    const d = audio.duration;
    const note = $('#song-note');
    if (isFinite(d) && Math.abs(d - DURATION) > 2.5) {
      note.textContent = `Heads up: this show is timed to the ${fmt(DURATION)} recording and yours is ${fmt(d)}, so some cues may land early or late.`;
    } else {
      note.textContent = remembered ? 'Song saved on this device. One tap and the show starts.' : 'Saved on this device, so next time it’s one tap.';
    }
  });
  $('#song-name').textContent = name || 'your song';
  setLobby('ready');
}

function setLobby(state) {
  $('#needs-song').hidden = state !== 'needs';
  $('#ready').hidden = state !== 'ready';
  if (state === 'ready') $('#song-error').hidden = true;
}

$('#song-file').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const buf = await f.arrayBuffer();
  const type = f.type || 'audio/mp4';
  const ok = await save({ buf, type, name: f.name });
  useSong(new Blob([buf], { type }), f.name, false);
  if (!ok) $('#song-note').textContent = 'This browser wouldn’t keep a copy, so you’ll pick the file again next time.';
});
$('#swap').addEventListener('click', () => { setLobby('needs'); $('#song-file').click(); });

/* ==========================================================================
   SHOW FLOW: lobby -> show -> curtain
   ========================================================================== */
let mode = 'lobby';
let wake = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && mode === 'show') keepAwake(); });

function begin(from) {
  if (!audio) return;
  try { audio.currentTime = from || 0; } catch {}
  const playing = audio.play();
  try { const el = document.documentElement; if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch {}
  keepAwake();
  mode = 'show';
  document.body.classList.add('showing');
  $('#lobby').hidden = true; $('#curtain').hidden = true;
  resync(from || 0); curAct = -1;
  clock.out = 0;
  if (playing && playing.catch) playing.catch(() => { mode = 'lobby'; document.body.classList.remove('showing'); $('#lobby').hidden = false; });
}
function endShow() {
  if (mode !== 'show') return;
  mode = 'curtain';
  hideHud();
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  setTimeout(() => { if (mode === 'curtain') $('#curtain').hidden = false; }, 1600);
  try { wake && wake.release(); } catch {}
}
function exitShow() {
  if (audio) audio.pause();
  mode = 'lobby';
  hideHud();
  document.body.classList.remove('showing');
  $('#curtain').hidden = true; $('#lobby').hidden = false;
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch {}
  try { wake && wake.release(); } catch {}
}
$('#begin').addEventListener('click', () => begin(0));
$('#again').addEventListener('click', () => begin(0));

/* scene title cards */
let titleTimer = 0;
function sceneTitle(act) {
  const el = $('#scene-title');
  if (!showTitles || !act.name || mode !== 'show') return;
  el.querySelector('.n').textContent = act.n;
  el.querySelector('.name').textContent = act.name;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(titleTimer);
  titleTimer = setTimeout(() => el.classList.remove('on'), 3200);
}

/* HUD: tap anywhere during the show */
let hudTimer = 0;
const hud = $('#hud');
function showHud() { hud.hidden = false; clearTimeout(hudTimer); hudTimer = setTimeout(hideHud, 3500); }
function hideHud() { hud.hidden = true; clearTimeout(hudTimer); }
cv.addEventListener('click', () => { if (mode === 'show') { hud.hidden ? showHud() : hideHud(); } });
hud.addEventListener('pointerdown', () => showHud());
$('#pp').addEventListener('click', () => {
  if (!audio) return;
  if (audio.paused) { audio.play(); $('#pp').textContent = 'Pause'; } else { audio.pause(); $('#pp').textContent = 'Play'; }
});
$('#restart').addEventListener('click', () => { if (audio) { audio.currentTime = 0; resync(0); curAct = -1; clock.out = 0; if (audio.paused) audio.play(); $('#pp').textContent = 'Pause'; } });
$('#exit').addEventListener('click', exitShow);
const seek = $('#seek');
seek.max = String(Math.round(DURATION));
seek.addEventListener('input', () => { if (audio) { audio.currentTime = parseFloat(seek.value); clock.out = 0; resync(audio.currentTime); curAct = -1; } });
function showOffset() { $('#offset').textContent = offsetMs === 0 ? 'on time' : offsetMs > 0 ? offsetMs + ' ms early' : -offsetMs + ' ms late'; }
$('#earlier').addEventListener('click', () => { offsetMs += 40; prefs.set('offset', offsetMs); showOffset(); });
$('#later').addEventListener('click', () => { offsetMs -= 40; prefs.set('offset', offsetMs); showOffset(); });
showOffset();

/* options */
const optTitles = $('#opt-titles'), optGentle = $('#opt-gentle');
optTitles.checked = showTitles; optGentle.checked = gentle;
optTitles.addEventListener('change', () => { showTitles = optTitles.checked; prefs.set('titles', showTitles); });
optGentle.addEventListener('change', () => { gentle = optGentle.checked; prefs.set('gentle', gentle); });

document.addEventListener('keydown', (e) => {
  if (mode !== 'show' || !audio) return;
  if (e.key === ' ') { e.preventDefault(); $('#pp').click(); }
  else if (e.key === 'ArrowRight') { audio.currentTime = Math.min(DURATION - 1, audio.currentTime + 5); clock.out = 0; }
  else if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); clock.out = 0; resync(audio.currentTime); curAct = -1; }
  else if (e.key === 'Escape') exitShow();
});

/* ==========================================================================
   MAIN LOOP
   ========================================================================== */
let lastPerf = performance.now();
let previewT = PREVIEW || 0;
function loop() {
  const p = performance.now();
  const dt = Math.min(0.1, (p - lastPerf) / 1000);
  lastPerf = p;
  if (PREVIEW !== null) {
    if (!STILL) previewT += dt;
    if (previewT >= DURATION) previewT = 0;
    if (!STILL) render(previewT, dt, true);
  } else if (mode === 'show') {
    const t = clamp(songTime() + offsetMs / 1000, 0, DURATION);
    if (lastT >= 0 && (t < lastT - 0.05 || t - lastT > 0.75)) { resync(t); curAct = -1; }
    const paused = audio && audio.paused;
    render(t, paused ? 0 : dt, !paused);
    lastT = t;
    if (!hud.hidden) { seek.value = String(audio ? audio.currentTime : 0); $('#clock').textContent = fmt(audio ? audio.currentTime : 0) + ' / ' + fmt(DURATION); }
  } else if (mode === 'lobby') {
    renderIdle(p / 1000, dt);
  }
  requestAnimationFrame(loop);
}

/* still preview: simulate the three seconds before the frame so trails and particles look right */
if (PREVIEW !== null) {
  document.body.classList.add('showing', 'preview');
  $('#lobby').hidden = true;
  mode = 'preview';
  if (STILL) {
    const t0 = Math.max(0, previewT - 3);
    resync(t0); curAct = actIndexAt(t0);
    for (let t = t0; t < previewT; t += 1 / 60) render(t, 1 / 60, true);
    render(previewT, 1 / 60, true);
    document.body.dataset.ready = '1';
  } else {
    resync(previewT); curAct = actIndexAt(previewT);
  }
} else {
  loadSaved().then((rec) => {
    if (rec && rec.buf) useSong(new Blob([rec.buf], { type: rec.type || 'audio/mp4' }), rec.name, true);
    else setLobby('needs');
  });
}
requestAnimationFrame(loop);
})();
