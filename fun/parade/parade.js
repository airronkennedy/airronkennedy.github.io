/* ==========================================================================
   LIGHT PARADE  -  app shell.
   Turns the song's analysis into a per-frame music state F (band levels with
   peak-hold, attacks, hit envelopes, beat grid, harmony colour, build-ups,
   look-ahead), runs the running order of scenes with crossfades, and drives
   the WebGL engine's feedback and post effects from the music.
   Audio is the visitor's own file, kept on their device (IndexedDB).

   Debug: ?preview=SECONDS&tl=/path/analysis.json[&acts=parade][&still]
   ========================================================================== */
(() => {
'use strict';

const PARADE_TL = window.PARADE_TIMELINE;
const R = window.LightGL;
const { S, layout, overlay, footlights } = window.LightScenes;
const $ = (s) => document.querySelector(s);
const cv = $('#show');
const qs = new URLSearchParams(location.search);
const PREVIEW = qs.has('preview') ? (parseFloat(qs.get('preview')) || 0) : null;
const STILL = qs.has('still');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ANALYZER_URL = "/fun/parade/analyzer.js?v=20261205e" + (new URLSearchParams(location.search).get("analyzerK") ? "&k=" + new URLSearchParams(location.search).get("analyzerK") : "");
const ANALYZER_VERSION = 3;

const prefs = {
  get(k, d) { try { const v = localStorage.getItem('light-parade-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('light-parade-' + k, JSON.stringify(v)); } catch {} }
};
let offsetMs = prefs.get('offset', 0);
let showTitles = prefs.get('titles', true);
let gentle = prefs.get('gentle', reduceMotion);

/* the parade's hand-made running order */
const PARADE_ACTS = [
  { t: 0,       id: 'prologue', n: 'Prologue',  name: 'Lights Down',   fade: 0, house: true },
  { t: 34.4,    id: 'ignition', n: '',          name: '',              fade: 0.25 },
  { t: 38.429,  id: 'marquee',  n: 'Act I',     name: 'Marquee',       fade: 0.15, hit: true },
  { t: 95.318,  id: 'lanterns', n: 'Act II',    name: 'Lanterns',      fade: 1.2 },
  { t: 119.258, id: 'ribbons',  n: 'Act III',   name: 'Prism Ribbons', fade: 0.6 },
  { t: 143.081, id: 'crystal',  n: 'Act IV',    name: 'Crystal Rain',  fade: 1.0 },
  { t: 155.3,   id: 'kaleido',  n: 'Act V',     name: 'Kaleidoscope',  fade: 1.5 },
  { t: 188.801, id: 'rings',    n: 'Act VI',    name: 'Pulse',         fade: 0.4 },
  { t: 201.154, id: 'grid',     n: 'Act VII',   name: 'Neon Horizon',  fade: 0.6 },
  { t: 221.031, id: 'aurora',   n: 'Act VIII',  name: 'Aurora',        fade: 1.2 },
  { t: 237.122, id: 'beams',    n: 'Act IX',    name: 'Searchlights',  fade: 0.6 },
  { t: 273.694, id: 'embers',   n: 'Interlude', name: 'Embers',        fade: 1.5 },
  { t: 286.883, id: 'finale',   n: 'Finale',    name: 'Grand Finale',  fade: 0.4, hit: true },
  { t: 301.4,   id: 'nova',     n: '',          name: '',              fade: 0.6 }
];
const enrichActs = (acts) => acts.filter((a) => S[a.id]);

/* ---------- helpers ---------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mod = (a, n) => ((a % n) + n) % n;
function lastIndex(arr, t, get) { let lo = 0, hi = arr.length - 1, ans = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (get(arr[m]) <= t) { ans = m; lo = m + 1; } else hi = m - 1; } return ans; }
function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
const evT = (e) => e[0];

/* ==========================================================================
   SHOW STATE
   ========================================================================== */
let TL = null, ACTS = PARADE_ACTS, DURATION = 1, BEATS = [], ACC = [], KICKS = [], SNARES = [], HATS = [], CONF = null, POS = null, BAR = null;
let B0 = 0, FPS = 86, NF = 1, HOUSE_INTRO = false, actLoud = [], COFF = 0;
let NON = new Float32Array(0), NOFF = new Float32Array(0), NP_ = new Uint8Array(0), NV = new Uint8Array(0), CHORDS = [], ONSETS = [];
function setShow(tl, acts, houseIntro) {
  TL = tl; ACTS = acts; DURATION = tl.duration; BEATS = tl.beats; ACC = tl.accents || []; KICKS = tl.kicks || []; SNARES = tl.snares || []; HATS = tl.hats || [];
  CONF = tl.conf || null; POS = tl.pos || null; BAR = tl.bar || null; HOUSE_INTRO = !!houseIntro;
  FPS = tl.curveRate; NF = tl.loud.length; COFF = tl.curveOffset || 0;
  NON = tl.noteOn || new Float32Array(0); NOFF = tl.noteOff || new Float32Array(0); NP_ = tl.notePitch || new Uint8Array(0); NV = tl.noteVel || new Uint8Array(0);
  CHORDS = tl.chords || []; ONSETS = tl.onsets || [];
  /* the song's playing range, so note lights use the whole width */
  if (NP_.length) { const ps = Array.from(NP_).sort((a, b) => a - b); F.pLo = Math.max(24, ps[Math.floor(ps.length * 0.02)] - 2); F.pHi = Math.min(100, ps[Math.floor(ps.length * 0.98)] + 2); if (F.pHi - F.pLo < 24) F.pHi = F.pLo + 24; }
  F.notes = { on: NON, off: NOFF, pitch: NP_, vel: NV, n: NON.length };
  B0 = lastIndex(BEATS, (tl.musicStart || 0) + 0.01, (x) => x);
  actLoud = ACTS.map((a, i) => { const e = i + 1 < ACTS.length ? ACTS[i + 1].t : DURATION; let s = 0, n = 0; for (let f = Math.floor(a.t * FPS); f < Math.min(NF, Math.floor(e * FPS)); f += 4) { s += tl.loud[f]; n++; } return n ? s / n / 255 : 0; });
  resetState();
}
function mergeParade(an) {
  /* the parade keeps its hand-checked beat grid, each beat nudged onto the exact attack it belongs to */
  const on = an.onsets || [];
  const beats = PARADE_TL.beats.map((t) => {
    let best = t, bs = 0;
    for (let i = lastIndex(on, t - 0.04, evT) + 1; i < on.length && on[i][0] <= t + 0.04; i++) { const sc = on[i][1] * Math.exp(-Math.pow((on[i][0] - t) / 0.02, 2)); if (sc > bs && on[i][1] >= 0.25) { bs = sc; best = on[i][0]; } }
    return best;
  });
  return Object.assign({}, an, { beats, conf: null, pos: null, bar: null, musicStart: PARADE_TL.musicStart, accents: PARADE_TL.accents });
}

/* ==========================================================================
   PER-FRAME MUSIC STATE
   ========================================================================== */
const F = {
  t: 0, dt: 0, W: 1, H: 1, MIN: 1, CX: 0, CY: 0, g: 1,
  b: new Float32Array(32), att: new Float32Array(32), slowB: new Float32Array(32), raw: new Float32Array(32),
  d: new Float32Array(32), dLo: new Float32Array(32), dHi: new Float32Array(32).fill(1),   // d = band level auto-gained to the last few seconds
  loud: 0, low: 0, mid: 0, high: 0, cent: 0, kick: 0, snare: 0, hat: 0, on: 0,
  kicks: [], snares: [], hats: [], accents: [], beatNow: false, downNow: false,
  beatF: 0, bp: 0, bb: 0, bar: 0, bi: 0, conf: 1, period: 0.5, pulse: 0, down: 0,
  hue: 0.08, act: null, actT: 0, actP: 0, actStartBeat: 0, build: 0, breath: 0,
  notes: { on: new Float32Array(0), off: new Float32Array(0), pitch: new Uint8Array(0), vel: new Uint8Array(0), n: 0 }, notesNow: [], active: [], pLo: 36, pHi: 84,
  chord: -1, chordQ: -1, chordNow: false, onsetsNow: [],
  ahead(kind, horizon) {
    const list = kind === 'kicks' ? KICKS : kind === 'snares' ? SNARES : kind === 'hats' ? HATS : ACC;
    const out = []; let i = lastIndex(list, F.t, evT) + 1;
    while (i < list.length && list[i][0] <= F.t + horizon) out.push(list[i++]);
    return out;
  },
  bandAt(b, time) { const f = clamp(Math.floor((time - COFF) * FPS), 0, NF - 1); return TL.bands[f * 32 + b] / 255; },
  /* first note index starting at or after time */
  noteFrom(time) { let lo = 0, hi = NON.length; while (lo < hi) { const m = (lo + hi) >> 1; if (NON[m] < time) lo = m + 1; else hi = m; } return lo; }
};
let lastFi = -1, hueX = Math.cos(0.5), hueY = Math.sin(0.5), flashV = 0, lastFlash = -9;
let pK = -2, pS = -2, pH = -2, pA = -2, pB = -2, pN = -1, pC = -2, pO = -2;
const specBytes = new Uint8Array(32), histBytes = new Uint8Array(32 * 128), chromaBytes = new Uint8Array(12);
function resetState() {
  lastFi = -1; F.b.fill(0); F.att.fill(0); F.slowB.fill(0); F.d.fill(0); F.dLo.fill(0); F.dHi.fill(1); flashV = 0;
  pK = lastIndex(KICKS, F.t, evT); pS = lastIndex(SNARES, F.t, evT); pH = lastIndex(HATS, F.t, evT); pA = lastIndex(ACC, F.t, evT); pB = lastIndex(BEATS, F.t, (x) => x);
  pN = F.noteFrom(F.t + 1e-6) - 1; pC = lastIndex(CHORDS, F.t, evT); pO = lastIndex(ONSETS, F.t, evT);
  /* notes already sounding at this moment */
  F.active = []; for (let i = F.noteFrom(F.t - 12); i <= pN; i++) if (NOFF[i] > F.t) F.active.push(i);
}
function flash(v) { if (gentle) return; if (F.t - lastFlash < 0.34 && F.t >= lastFlash) return; lastFlash = F.t; flashV = Math.max(flashV, v); }
function newEvents(list, prev, out) {
  out.length = 0;
  const i = lastIndex(list, F.t, evT);
  if (i - prev > 0 && i - prev < 10) for (let k = Math.max(0, prev + 1); k <= i; k++) out.push(list[k][1]);
  return i;
}
const env = (list, t, decay) => { const i = lastIndex(list, t, evT); return i < 0 ? 0 : list[i][1] * Math.exp(-(t - list[i][0]) * decay); };

function updateState(t, dt) {
  F.t = t; F.dt = dt; F.g = gentle ? 0.45 : 1;
  const bands = TL.bands, fi = clamp(Math.floor((t - COFF) * FPS), 0, NF - 1);
  const from = lastFi >= 0 && fi >= lastFi && fi - lastFi < 12 ? lastFi + 1 : fi;
  /* peak-hold across every analysis frame since the last screen frame, so no hit is ever skipped */
  for (let b = 0; b < 32; b++) { let m = 0; for (let f = from; f <= fi; f++) m = Math.max(m, bands[f * 32 + b]); F.raw[b] = m / 255; }
  lastFi = fi;
  const rel = Math.exp(-dt * 9), relA = Math.exp(-dt * 11), relS = Math.exp(-dt * 2.5);
  let lo = 0, mi = 0, hi = 0;
  for (let b = 0; b < 32; b++) {
    const v = F.raw[b];
    let avg = 0, n = 0; for (let f = Math.max(0, fi - 14); f <= fi - 4; f++) { avg += bands[f * 32 + b]; n++; }
    avg = n ? avg / n / 255 : v;
    const at = clamp((v - avg) * 2.6, 0, 1);
    F.b[b] = Math.max(v, F.b[b] * rel);
    F.att[b] = Math.max(at, F.att[b] * relA);
    F.slowB[b] = F.slowB[b] * relS + v * (1 - relS);
    /* auto-gain: track this band's recent floor and ceiling so busy, loud passages still show the beat */
    const up = 1 - Math.exp(-dt / 2.5), fast = 1 - Math.exp(-dt / 0.05);
    F.dLo[b] = v < F.dLo[b] ? F.dLo[b] + (v - F.dLo[b]) * fast : F.dLo[b] + (v - F.dLo[b]) * up * 0.6;
    F.dHi[b] = v > F.dHi[b] ? F.dHi[b] + (v - F.dHi[b]) * fast : F.dHi[b] + (v - F.dHi[b]) * up * 0.6;
    const dn = clamp((v - F.dLo[b]) / Math.max(0.12, F.dHi[b] - F.dLo[b]), 0, 1);
    F.d[b] = Math.max(dn, F.d[b] * rel);
    if (b < 6) lo += F.b[b]; else if (b < 19) mi += F.b[b]; else hi += F.b[b];
    specBytes[b] = Math.round(F.b[b] * 255);
  }
  F.low = lo / 6; F.mid = mi / 13; F.high = hi / 13;
  let L = 0; for (let f = from; f <= fi; f++) L = Math.max(L, TL.loud[f]);
  F.loud = Math.max(L / 255, F.loud * Math.exp(-dt * 6));
  F.cent = TL.cent[fi] / 255;
  F.on = TL.onset[fi] / 255 * F.g;
  /* notes that started since the last frame, and the ones still sounding */
  F.notesNow.length = 0;
  const ni = F.noteFrom(t + 1e-6) - 1;
  if (ni > pN && ni - pN < 200) for (let k = Math.max(0, pN + 1); k <= ni; k++) { F.notesNow.push(k); F.active.push(k); }
  pN = ni;
  if (F.active.length) F.active = F.active.filter((k) => NOFF[k] > t);
  /* chord: the colour locks to it */
  const ci = lastIndex(CHORDS, t, evT);
  F.chordNow = ci !== pC && ci >= 0; pC = ci;
  if (ci >= 0) { F.chord = CHORDS[ci][1]; F.chordQ = CHORDS[ci][2]; } else { F.chord = -1; F.chordQ = -1; }
  pO = newEvents(ONSETS, pO, F.onsetsNow);
  /* hits */
  pK = newEvents(KICKS, pK, F.kicks); pS = newEvents(SNARES, pS, F.snares); pH = newEvents(HATS, pH, F.hats); pA = newEvents(ACC, pA, F.accents);
  F.kick = env(KICKS, t, 9) * F.g; F.snare = env(SNARES, t, 7) * F.g; F.hat = env(HATS, t, 16) * F.g;
  /* beat grid */
  const i = lastIndex(BEATS, t, (x) => x);
  F.beatNow = i > pB && i - pB < 4; pB = i;
  const bt = i >= 0 ? BEATS[i] : 0, nx = i + 1 < BEATS.length ? BEATS[i + 1] : bt + (i > 0 ? bt - BEATS[i - 1] : 0.5);
  F.period = Math.max(0.2, nx - bt);
  F.bp = i >= 0 ? clamp((t - bt) / (nx - bt), 0, 1) : 0;
  F.bi = i - B0;
  if (POS && i >= 0) { F.bb = POS[i]; F.bar = BAR[i]; } else { F.bb = mod(F.bi, 4); F.bar = Math.floor(F.bi / 4); }
  F.beatF = F.bi + F.bp;
  F.conf = CONF ? (i >= 0 ? CONF[i] / 99 : 0) : 1;
  F.downNow = F.beatNow && F.bb === 0 && F.conf > 0.35;
  if (F.conf < 0.35) F.beatNow = false;
  const beatEnv = Math.exp(-F.bp * 4.5);
  F.pulse = (F.conf * beatEnv + (1 - F.conf) * Math.max(F.kick, F.snare * 0.8, F.on * 0.7)) * F.g;
  F.down = F.bb === 0 ? F.pulse : 0;
  /* colour follows the harmony: chroma on the circle of fifths, eased */
  let x = 0, y = 0, tot = 0;
  for (let f = Math.max(0, fi - 20); f <= fi; f++) for (let c = 0; c < 12; c++) { const w = TL.chroma[f * 12 + c] / 255, w2 = w * w; const a = (mod(c * 7, 12) / 12) * Math.PI * 2; x += Math.cos(a) * w2; y += Math.sin(a) * w2; tot += w2; }
  if (tot > 0) { x /= tot; y /= tot; }                       // a clear chord pulls hard, noise barely moves it
  if (F.chord >= 0) { const a = (mod(F.chord * 7, 12) / 12 + (F.chordQ === 1 ? 0.04 : 0)) * Math.PI * 2; x = Math.cos(a); y = Math.sin(a); }
  const k = 1 - Math.exp(-dt / (F.chord >= 0 ? 0.12 : 0.4));
  hueX += (x - hueX) * k; hueY += (y - hueY) * k;
  const m = Math.hypot(hueX, hueY) || 1; hueX /= m; hueY /= m;
  F.hue = mod(Math.atan2(hueY, hueX) / (Math.PI * 2), 1);
  for (let c = 0; c < 12; c++) chromaBytes[c] = TL.chroma[fi * 12 + c];
  /* recent spectrum history for the shader layers (row 0 = now, ~1.5 s back) */
  for (let r = 0; r < 128; r++) { const f = Math.max(0, fi - r); histBytes.set(bands.subarray(f * 32, f * 32 + 32), r * 32); }
}

/* build-ups and drops, from the running order and the loudness of what's next */
function anticipation(ai) {
  const next = ACTS[ai + 1];
  F.build = 0; F.breath = 0;
  if (!next) return;
  const tn = next.t - F.t;
  const rise = (actLoud[ai + 1] || 0) - (actLoud[ai] || 0);
  if ((next.hit || rise > 0.12) && tn < 6) F.build = Math.pow(1 - tn / 6, 2) * (next.hit ? 1 : 0.6);
  if (next.hit && tn < 0.28) F.breath = 1 - tn / 0.28;
}

/* ==========================================================================
   RENDERER
   ========================================================================== */
let curAct = -1, lastT = -1;
function actIndexAt(t) { let i = 0; while (i + 1 < ACTS.length && ACTS[i + 1].t <= t) i++; return i; }
function enter(id) { const s = S[id]; if (s && s.enter) s.enter(F); }
function resync(t) {
  F.t = t; resetState();
  for (const a of ACTS) enter(a.id);
  R.clearHistory();
  curAct = -1;
}
const frameU = {};
function render(t, dt, live) {
  updateState(t, live ? dt : 0);
  const ai = actIndexAt(t);
  if (ai !== curAct) {
    if (ai === curAct + 1) { enter(ACTS[ai].id); if (ACTS[ai].hit && live) flash(0.45); } else if (curAct !== -1) resync(t);
    curAct = ai;
    if (live) sceneTitle(ACTS[ai]);
  }
  const act = ACTS[ai], next = ACTS[ai + 1];
  F.act = act; F.actT = t - act.t; F.actP = clamp(F.actT / ((next ? next.t : DURATION) - act.t), 0, 1);
  F.actStartBeat = lastIndex(BEATS, act.t + 0.01, (x) => x) - B0;
  anticipation(ai);
  for (const s of F.accents) if (s > 0.95 && F.loud > 0.6) flash(0.14);

  const fadeK = act.fade > 0 ? smooth(F.actT / act.fade) : 1;
  const prev = ai > 0 && fadeK < 1 ? ACTS[ai - 1] : null;
  const fbC = S[act.id].fb(F);
  let fb = fbC;
  if (prev) {
    const fbP = S[prev.id].fb(F), k = fadeK;
    fb = {}; for (const key of ['decay', 'zoom', 'rot', 'dx', 'dy', 'hue', 'blur']) { const a = fbP[key] === undefined ? (key === 'zoom' ? 1 : 0) : fbP[key], b = fbC[key] === undefined ? (key === 'zoom' ? 1 : 0) : fbC[key]; fb[key] = a + (b - a) * k; }
  }
  /* feedback is tuned per 60 fps frame; keep trails the same length at any frame rate */
  const fr = clamp((live ? dt : 1 / 60) * 60, 0.25, 4);
  fb = Object.assign({}, fb, { decay: Math.pow(Math.min(0.97, fb.decay || 0), fr), zoom: Math.pow(fb.zoom || 1, fr), rot: (fb.rot || 0) * fr, dx: (fb.dx || 0) * fr, dy: (fb.dy || 0) * fr, hue: (fb.hue || 0) * fr });

  R.setAudio(specBytes, histBytes, chromaBytes);
  Object.assign(frameU, { u_res: [F.W, F.H], u_time: t, u_beat: F.beatF, u_bp: F.bp, u_loud: F.loud, u_low: F.low, u_mid: F.mid, u_high: F.high,
    u_kick: F.kick, u_snare: F.snare, u_hat: F.hat, u_on: F.on, u_hue: F.hue, u_conf: F.conf, u_build: F.build, u_bar: F.bar });
  R.begin(fb, frameU);
  if (prev) { const sv = [F.act, F.actT, F.actP]; F.act = prev; F.actT = t - prev.t; F.actP = clamp(F.actT / Math.max(0.01, act.t - prev.t), 0, 1); frameU.u_fade = 1 - fadeK; frameU.u_actT = F.actT; S[prev.id].draw(F, 1 - fadeK); [F.act, F.actT, F.actP] = sv; }
  frameU.u_fade = fadeK; frameU.u_actT = F.actT;
  S[act.id].draw(F, fadeK);
  overlay(F, act.id === 'embers' || act.id === 'prologue' ? 0.4 : 1);
  if (!S[act.id].ownNotes) footlights(F, fadeK * (act.id === 'prologue' ? 0.6 : 1));
  if (prev && !S[prev.id].ownNotes && S[act.id].ownNotes) footlights(F, 1 - fadeK);
  if (HOUSE_INTRO && t < 3.5) R.light(F.CX, F.CY, Math.max(F.W, F.H) * 1.1, 1, 0.7, 0.4, 0.55 * (1 - smooth(t / 3)), 0);

  flashV *= Math.exp(-(live ? dt : 0.016) * 7);
  const g = F.g;
  R.end({
    exposure: (0.6 + 0.55 * F.loud + 0.3 * F.kick + 0.25 * F.build) * (1 - 0.55 * F.breath),
    bloom: 0.5 + 0.9 * F.loud + 0.9 * F.kick + 0.4 * F.build,
    split: (0.001 + 0.007 * F.snare + 0.004 * F.kick + 0.004 * F.build) * g,
    punch: 1 + (0.05 * F.kick + 0.02 * F.snare) * g + 0.015 * F.build,
    shake: F.loud > 0.55 ? [(Math.random() - 0.5) * 0.008 * F.kick * g, (Math.random() - 0.5) * 0.008 * F.kick * g] : [0, 0],
    vig: 0.5 - 0.25 * F.kick,
    flash: flashV,
    thresh: 0.28,
    grain: 0.012
  });
}

const idleTL = { bands: new Uint8Array(32), loud: new Uint8Array(1), cent: new Uint8Array(1), onset: new Uint8Array(1), chroma: new Uint8Array(12), curveRate: 86, duration: 1, beats: [] };
function renderIdle(time, dt) {
  const saved = TL; TL = idleTL; NF = 1;
  updateState(0, dt); TL = saved; if (TL) NF = TL.loud.length;
  F.t = time; F.dt = dt; F.hue = 0.08;
  frameU.u_fade = 1;
  R.setAudio(specBytes, histBytes, chromaBytes);
  R.begin({ decay: 0 }, frameU);
  S.idle.draw(F, 1);
  R.end({ exposure: 0.9, bloom: 0.8, split: 0.001, punch: 1, vig: 0.5, flash: 0, thresh: 0.3, grain: 0.01 });
}

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  F.W = w; F.H = h; F.MIN = Math.min(w, h); F.CX = w / 2; F.CY = h / 2;
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  if (R.ok) R.resize(w, h, window.devicePixelRatio || 1);
  layout(F);
}

/* ==========================================================================
   STORAGE
   ========================================================================== */
const DB = 'light-parade', STORE = 'audio', KEY = 'song';
function openDb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 2);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains('songs')) db.createObjectStore('songs', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function idb(store, mode, fn) {
  try {
    const db = await openDb();
    return await new Promise((res) => {
      const tx = db.transaction(store, mode), q = fn(tx.objectStore(store));
      let out = null; if (q) q.onsuccess = () => { out = q.result; };
      tx.oncomplete = () => res(mode === 'readonly' ? out : true);
      tx.onerror = () => res(mode === 'readonly' ? null : false); tx.onabort = () => res(mode === 'readonly' ? null : false);
    });
  } catch { return mode === 'readonly' ? null : false; }
}

/* ==========================================================================
   ANALYSIS (decode on this device, analyze in a worker)
   ========================================================================== */
async function decodeMono(buf) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) throw new Error('This browser can’t read audio files.');
  const ac = new OAC(1, 22050, 22050);
  const ab = await new Promise((res, rej) => { const p = ac.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
  const n = ab.length, ch = ab.numberOfChannels, mono = new Float32Array(n);
  for (let c = 0; c < ch; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / ch; }
  if (Math.abs(ab.sampleRate - 22050) < 1) return mono;
  const ratio = ab.sampleRate / 22050, m = Math.floor(n / ratio), out = new Float32Array(m);
  for (let i = 0; i < m; i++) { const x = i * ratio, k = Math.floor(x), f = x - k; out[i] = mono[k] * (1 - f) + (mono[k + 1] || 0) * f; }
  return out;
}
function runAnalyzer(pcm, onProgress) {
  return new Promise((res, rej) => {
    let w;
    try { w = new Worker(ANALYZER_URL); } catch { rej(new Error('This browser can’t run the analyzer.')); return; }
    w.onmessage = (e) => { const m = e.data; if (m.type === 'progress') onProgress(m.p, m.stage); else if (m.type === 'done') { w.terminate(); res(m.timeline); } else { w.terminate(); rej(new Error(m.message || 'Analysis failed.')); } };
    w.onerror = (e) => { w.terminate(); rej(new Error(e.message || 'Analysis failed.')); };
    w.postMessage({ pcm: pcm.buffer }, [pcm.buffer]);
  });
}
async function analyzeBuffer(buf, onProgress) {
  onProgress(0.01, 'Reading the song…');
  const pcm = await decodeMono(buf.slice(0));
  if (pcm.length / 22050 > 20 * 60) throw new Error('That song is over 20 minutes. Try something shorter.');
  if (pcm.length / 22050 < 10) throw new Error('That clip is under 10 seconds. Try a full song.');
  onProgress(0.04, 'Listening…');
  return runAnalyzer(pcm, (p, stage) => onProgress(p, stage || 'Listening…'));
}
function progressUI(box) {
  return (p, label) => { box.hidden = false; box.querySelector('.fill').style.width = Math.round(clamp(p || 0, 0, 1) * 100) + '%'; box.querySelector('.label').textContent = label || ''; };
}

/* ==========================================================================
   AUDIO + CLOCK
   ========================================================================== */
let audio = null;
const clock = { at: -1, base: 0, perf: 0, out: 0 };
function songTime() {
  if (!audio) return 0;
  const at = audio.currentTime, p = performance.now();
  if (audio.paused) { clock.at = at; clock.base = at; clock.perf = p; clock.out = at; return at; }
  if (at !== clock.at) { clock.at = at; clock.base = at; clock.perf = p; }
  let t = clock.base + ((p - clock.perf) / 1000) * (audio.playbackRate || 1);
  if (t - at > 0.25) t = at;
  if (t < clock.out && clock.out - t < 0.08) t = clock.out;
  clock.out = t;
  return t;
}
function makeAudio(blob) { const a = new Audio(); a.preload = 'auto'; a.src = URL.createObjectURL(blob); a.addEventListener('ended', endShow); return a; }

/* ---------- parade song ---------- */
let paradeAudio = null, paradeTL = null, paradeRec = null;
function setLobby(state) {
  $('#needs-song').hidden = state !== 'needs';
  $('#ready').hidden = state !== 'ready';
  if (state === 'ready') $('#song-error').hidden = true;
}
async function useParade(rec, fresh) {
  paradeRec = rec;
  if (paradeAudio) { paradeAudio.pause(); URL.revokeObjectURL(paradeAudio.src); }
  const blob = new Blob([rec.buf], { type: rec.type || 'audio/mp4' });
  paradeAudio = makeAudio(blob);
  $('#song-name').textContent = rec.name || 'your song';
  setLobby('ready');
  $('#begin').disabled = true;
  const note = $('#song-note');
  if (!rec.analysis || rec.analysis.v !== ANALYZER_VERSION) {
    const bar = progressUI($('#parade-progress'));
    try {
      rec.analysis = await analyzeBuffer(rec.buf, (p, l) => bar(p, l));
      await idb(STORE, 'readwrite', (st) => st.put(rec, KEY));
    } catch (e) { $('#parade-progress').hidden = true; $('#song-error').textContent = (e && e.message) || 'Couldn’t read that file.'; $('#song-error').hidden = false; return; }
    $('#parade-progress').hidden = true;
  }
  paradeTL = mergeParade(rec.analysis);
  const d = rec.analysis.duration;
  note.textContent = Math.abs(d - PARADE_TL.duration) > 2.5
    ? `Heads up: this show is timed to the ${fmt(PARADE_TL.duration)} recording and yours is ${fmt(d)}, so some cues may land early or late.`
    : fresh ? 'Saved on this device, so next time it’s one tap.' : 'Song saved on this device. One tap and the show starts.';
  $('#begin').disabled = !R.ok;
}
$('#song-file').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
  const rec = { buf: await f.arrayBuffer(), type: f.type || 'audio/mp4', name: f.name };
  await idb(STORE, 'readwrite', (st) => st.put(rec, KEY));
  useParade(rec, true);
});
$('#swap').addEventListener('click', () => { setLobby('needs'); $('#song-file').click(); });

/* ---------- any song library ---------- */
let library = [], anySel = null, anyAudio = null, anyBusyNow = false;
const anyBar = progressUI($('#any-progress'));
function anyBusy(on, p, label) {
  anyBusyNow = on;
  if (on) anyBar(p, label); else $('#any-progress').hidden = true;
  $('#any-add').classList.toggle('disabled', on);
  $('#any-begin').disabled = on || !anySel || !anyAudio || !R.ok;
}
function anyError(msg) { const e = $('#any-error'); e.textContent = msg || ''; e.hidden = !msg; }
async function addSong(file) {
  if (anyBusyNow) return;
  anyError('');
  try {
    const buf = await file.arrayBuffer();
    const tl = await analyzeBuffer(buf, (p, l) => anyBusy(true, p, l));
    const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const rec = { id, name: file.name.replace(/\.[a-z0-9]+$/i, ''), type: file.type || 'audio/mp4', size: file.size, created: Date.now(), timeline: tl };
    const kept = (await idb('blobs', 'readwrite', (st) => st.put({ id, buf }))) && (await idb('songs', 'readwrite', (st) => st.put(rec)));
    if (!kept) { rec.memBlob = new Blob([buf], { type: rec.type }); anyError('This browser wouldn’t keep a copy, so the song is only here until you leave the page.'); }
    library.unshift(rec);
    renderLibrary();
    await selectSong(rec.id, new Blob([buf], { type: rec.type }));
  } catch (e) { anyError((e && e.message) || 'That file couldn’t be read. Try an .m4a or .mp3.'); }
  finally { anyBusy(false); }
}
async function selectSong(id, blob) {
  const rec = library.find((r) => r.id === id);
  if (!rec) return;
  anySel = rec; renderLibrary();
  if (!blob) {
    const b = rec.memBlob ? null : await idb('blobs', 'readonly', (st) => st.get(id));
    blob = rec.memBlob || (b && new Blob([b.buf], { type: rec.type }));
    if (!blob) { anyError('That song’s audio is missing on this device. Remove it and add it again.'); return; }
  }
  if (!rec.timeline || rec.timeline.v !== ANALYZER_VERSION) {
    try {
      rec.timeline = await analyzeBuffer(await blob.arrayBuffer(), (p, l) => anyBusy(true, p, l));
      await idb('songs', 'readwrite', (st) => { const { memBlob, ...plain } = rec; return st.put(plain); });
      renderLibrary();
    } catch (e) { anyError((e && e.message) || 'Couldn’t analyze that song.'); anyBusy(false); return; }
  }
  if (anyAudio) { anyAudio.pause(); URL.revokeObjectURL(anyAudio.src); }
  anyAudio = makeAudio(blob);
  anyAudio.addEventListener('error', () => anyError('That file couldn’t be played here. Try an .m4a or .mp3 copy.'));
  prefs.set('any-last', id);
  anyBusy(false);
}
async function removeSong(id) {
  await idb('songs', 'readwrite', (st) => st.delete(id)); await idb('blobs', 'readwrite', (st) => st.delete(id));
  library = library.filter((r) => r.id !== id);
  if (anySel && anySel.id === id) { anySel = null; if (anyAudio) { anyAudio.pause(); anyAudio = null; } }
  renderLibrary(); anyBusy(false);
}
function describe(tl) {
  const scenes = tl.acts.filter((a) => a.name).length;
  const [lo, hi] = tl.tempoRange || [0, 0];
  const tempo = !tl.bpm ? 'free tempo' : Math.abs(hi - lo) > 8 ? `${lo}–${hi} BPM` : `~${Math.round(tl.bpm)} BPM`;
  const odd = (tl.sections || []).some((s) => s.meter === 3) ? ' · 3/4 parts' : '';
  const nn = tl.noteOn ? tl.noteOn.length : 0;
  return `${fmt(tl.duration)} · ${tempo}${odd} · ${nn.toLocaleString()} notes · ${scenes} scenes`;
}
function renderLibrary() {
  const ul = $('#library'); ul.textContent = '';
  for (const rec of library) {
    const li = document.createElement('li'); if (anySel && anySel.id === rec.id) li.className = 'sel';
    const pick = document.createElement('button'); pick.type = 'button'; pick.className = 'pick'; pick.setAttribute('aria-pressed', anySel && anySel.id === rec.id ? 'true' : 'false');
    const t = document.createElement('span'); t.className = 'title'; t.textContent = rec.name;
    const m = document.createElement('span'); m.className = 'sub'; m.textContent = rec.timeline && rec.timeline.v === ANALYZER_VERSION ? describe(rec.timeline) : 'tap to re-listen with the new engine';
    pick.append(t, m); pick.addEventListener('click', () => { anyError(''); selectSong(rec.id); });
    const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'link remove'; rm.textContent = 'Remove'; rm.setAttribute('aria-label', 'Remove ' + rec.name);
    rm.addEventListener('click', () => removeSong(rec.id));
    li.append(pick, rm); ul.append(li);
  }
  $('#library-empty').hidden = library.length > 0;
}
async function loadLibrary() {
  const all = (await idb('songs', 'readonly', (st) => st.getAll())) || [];
  library = all.sort((a, b) => b.created - a.created);
  renderLibrary();
  const last = prefs.get('any-last', null);
  if (last && library.some((r) => r.id === last)) selectSong(last); else anyBusy(false);
}
$('#any-file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) addSong(f); });
function setTab(name) {
  prefs.set('tab', name);
  for (const k of ['parade', 'any']) { $('#tab-' + k).setAttribute('aria-selected', String(k === name)); $('#panel-' + k).hidden = k !== name; }
}
$('#tab-parade').addEventListener('click', () => setTab('parade'));
$('#tab-any').addEventListener('click', () => setTab('any'));

/* ==========================================================================
   SHOW FLOW
   ========================================================================== */
let mode = 'lobby', wake = null, lastKind = 'parade';
async function keepAwake() { try { if ('wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && mode === 'show') keepAwake(); });
function begin(from, kind) {
  kind = kind || lastKind;
  if (kind === 'any') { if (!anyAudio || !anySel || !anySel.timeline) return; audio = anyAudio; setShow(anySel.timeline, enrichActs(anySel.timeline.acts), true); }
  else { if (!paradeAudio || !paradeTL) return; audio = paradeAudio; setShow(paradeTL, PARADE_ACTS, false); }
  lastKind = kind;
  seek.max = String(Math.round(DURATION));
  try { audio.currentTime = from || 0; } catch {}
  const playing = audio.play();
  try { const el = document.documentElement; if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch {}
  keepAwake();
  mode = 'show';
  document.body.classList.add('showing');
  $('#lobby').hidden = true; $('#curtain').hidden = true;
  resync(from || 0); lastT = -1;
  clock.out = 0;
  if (playing && playing.catch) playing.catch(() => { mode = 'lobby'; document.body.classList.remove('showing'); $('#lobby').hidden = false; });
}
function endShow() {
  if (mode !== 'show') return;
  mode = 'curtain'; hideHud();
  setTimeout(() => { if (mode === 'curtain') $('#curtain').hidden = false; }, 1600);
  try { wake && wake.release(); } catch {}
}
function exitShow() {
  if (audio) audio.pause();
  mode = 'lobby'; hideHud();
  document.body.classList.remove('showing');
  $('#curtain').hidden = true; $('#lobby').hidden = false;
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch {}
  try { wake && wake.release(); } catch {}
}
$('#begin').addEventListener('click', () => begin(0, 'parade'));
$('#any-begin').addEventListener('click', () => begin(0, 'any'));
$('#again').addEventListener('click', () => begin(0));

let titleTimer = 0;
function sceneTitle(act) {
  const el = $('#scene-title');
  if (!showTitles || !act.name || mode !== 'show') return;
  el.querySelector('.n').textContent = act.n || '';
  el.querySelector('.name').textContent = act.name;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(titleTimer); titleTimer = setTimeout(() => el.classList.remove('on'), 3000);
}

let hudTimer = 0;
const hud = $('#hud');
function showHud() { hud.hidden = false; clearTimeout(hudTimer); hudTimer = setTimeout(hideHud, 3500); }
function hideHud() { hud.hidden = true; clearTimeout(hudTimer); }
cv.addEventListener('click', () => { if (mode === 'show') { hud.hidden ? showHud() : hideHud(); } });
hud.addEventListener('pointerdown', () => showHud());
$('#pp').addEventListener('click', () => { if (!audio) return; if (audio.paused) { audio.play(); $('#pp').textContent = 'Pause'; } else { audio.pause(); $('#pp').textContent = 'Play'; } });
$('#restart').addEventListener('click', () => { if (audio) { audio.currentTime = 0; clock.out = 0; resync(0); if (audio.paused) audio.play(); $('#pp').textContent = 'Pause'; } });
$('#exit').addEventListener('click', exitShow);
const seek = $('#seek');
seek.addEventListener('input', () => { if (audio) { audio.currentTime = parseFloat(seek.value); clock.out = 0; resync(audio.currentTime); } });
function showOffset() { $('#offset').textContent = offsetMs === 0 ? 'on time' : offsetMs > 0 ? offsetMs + ' ms early' : -offsetMs + ' ms late'; }
$('#earlier').addEventListener('click', () => { offsetMs += 30; prefs.set('offset', offsetMs); showOffset(); });
$('#later').addEventListener('click', () => { offsetMs -= 30; prefs.set('offset', offsetMs); showOffset(); });
showOffset();
const optTitles = $('#opt-titles'), optGentle = $('#opt-gentle');
optTitles.checked = showTitles; optGentle.checked = gentle;
optTitles.addEventListener('change', () => { showTitles = optTitles.checked; prefs.set('titles', showTitles); });
optGentle.addEventListener('change', () => { gentle = optGentle.checked; prefs.set('gentle', gentle); });
document.addEventListener('keydown', (e) => {
  if (mode !== 'show' || !audio) return;
  if (e.key === ' ') { e.preventDefault(); $('#pp').click(); }
  else if (e.key === 'ArrowRight') { audio.currentTime = Math.min(DURATION - 1, audio.currentTime + 5); clock.out = 0; }
  else if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); clock.out = 0; }
  else if (e.key === 'Escape') exitShow();
});

/* ==========================================================================
   MAIN LOOP
   ========================================================================== */
let lastPerf = performance.now(), previewT = PREVIEW || 0;
function loop() {
  const p = performance.now();
  const dt = Math.min(0.1, (p - lastPerf) / 1000);
  lastPerf = p;
  if (R.ok) {
    if (mode === 'preview') { if (!STILL) { previewT += dt; if (previewT >= DURATION) previewT = 0; render(previewT, dt, true); } }
    else if (mode === 'show') {
      const t = clamp(songTime() + offsetMs / 1000, 0, DURATION);
      if (lastT >= 0 && (t < lastT - 0.05 || t - lastT > 0.75)) resync(t);
      const paused = audio && audio.paused;
      render(t, paused ? 0 : dt, !paused);
      lastT = t;
      if (!hud.hidden) { seek.value = String(audio ? audio.currentTime : 0); $('#clock').textContent = fmt(audio ? audio.currentTime : 0) + ' / ' + fmt(DURATION); }
    } else if (mode === 'lobby' || mode === 'curtain') renderIdle(p / 1000, dt);
    R.frameTime(dt * 1000);
  }
  requestAnimationFrame(loop);
}

/* ---------- start ---------- */
const glOk = R.init(cv);
window.addEventListener('resize', resize);
resize();
if (!glOk) {
  for (const id of ['#gl-error-p', '#gl-error-a']) { const el = $(id); if (el) el.hidden = false; }
}
function toTyped(tl) {
  for (const k of ['energy', 'low', 'mid', 'high', 'onset', 'loud', 'cent', 'bands', 'chroma', 'notePitch', 'noteVel']) if (tl[k] && !ArrayBuffer.isView(tl[k])) tl[k] = Uint8Array.from(tl[k]);
  for (const k of ['noteOn', 'noteOff']) if (tl[k] && !ArrayBuffer.isView(tl[k])) tl[k] = Float32Array.from(tl[k]);
  return tl;
}
if (PREVIEW !== null) {
  document.body.classList.add('showing', 'preview');
  $('#lobby').hidden = true;
  mode = 'preview';
  fetch(qs.get('tl')).then((r) => r.json()).then((raw) => {
    const tl = toTyped(raw);
    if (qs.get('acts') === 'parade') setShow(mergeParade(tl), PARADE_ACTS, false); else setShow(tl, enrichActs(tl.acts), true);
    window.__lp = {
      /* deterministic stepping for tests: render frames from t0 at a fixed rate */
      run(t0, t1, fps) { resync(Math.max(0, t0)); for (let t = Math.max(0, t0); t <= t1 + 1e-6; t += 1 / fps) render(t, 1 / fps, true); },
      trace(t0, t1, fps) { const out = []; resync(Math.max(0, t0)); for (let t = Math.max(0, t0); t <= t1 + 1e-6; t += 1 / fps) { render(t, 1 / fps, true); out.push(R.readLuma()); } return out; },
      acts: ACTS
    };
    if (STILL) { window.__lp.run(previewT - 2, previewT, 30); }
    else resync(previewT);
    document.body.dataset.ready = '1';
  });
} else {
  setTab(qs.get('tab') || prefs.get('tab', 'parade'));
  idb(STORE, 'readonly', (st) => st.get(KEY)).then((rec) => { if (rec && rec.buf) useParade(rec, false); else setLobby('needs'); });
  loadLibrary();
}
requestAnimationFrame(loop);
})();
