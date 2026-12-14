// All sound is synthesized live with the Web Audio API. There are no audio files.
// Bus layout: voices -> sfx bus -> master -> compressor -> speakers; music -> music bus -> master.
// See AUDIO_LICENSES.md for the list of every sound and its origin.
let ctx = null, master = null, sfxBus = null, musBus = null, comp = null, verb = null, verbIn = null;
const LS = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
const SS = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) {} };
let muted = LS('pf-muted', '0') === '1';
let mvol = +LS('pf-master', 0.8), vol = +LS('pf-vol', 0.5), musVol = +LS('pf-mvol', 0.45), musicOn = LS('pf-music', '1') !== '0';
function apply() {
  if (!ctx) return; const t = ctx.currentTime;
  master.gain.setTargetAtTime(muted ? 0 : mvol, t, 0.02);
  sfxBus.gain.setTargetAtTime(vol, t, 0.02);
  musBus.gain.setTargetAtTime(musicOn ? musVol * 0.6 : 0, t, 0.05);
}
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC();
  comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
  master = ctx.createGain(); sfxBus = ctx.createGain(); musBus = ctx.createGain();
  sfxBus.connect(master); musBus.connect(master); master.connect(comp); comp.connect(ctx.destination);
  // small generated room reverb shared by music and big sfx
  verb = ctx.createConvolver(); const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  verb.buffer = ir; verbIn = ctx.createGain(); verbIn.gain.value = 0.22; verbIn.connect(verb); verb.connect(master);
  apply();
  if (pendingTheme !== null) { const th = pendingTheme; pendingTheme = null; startMusic(th); }
}
// Autoplay unlock: browsers keep audio suspended until the first user gesture.
if (typeof document !== 'undefined') {
  const unlock = () => { initAudio(); if (ctx && ctx.state === 'suspended') ctx.resume(); };
  for (const ev of ['pointerdown', 'keydown', 'touchend']) document.addEventListener(ev, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
}
export function setMuted(m) { muted = !!m; SS('pf-muted', m ? '1' : '0'); apply(); }
export function isMuted() { return muted; }
export function getMasterVolume() { return mvol; }
export function setMasterVolume(v) { mvol = v; SS('pf-master', v); apply(); }
export function getVolume() { return vol; }
export function setVolume(v) { vol = v; SS('pf-vol', v); apply(); }
export function getMusicVolume() { return musVol; }
export function setMusicVolume(v) { musVol = v; SS('pf-mvol', v); apply(); }
export function setMusic(on) { musicOn = !!on; SS('pf-music', on ? '1' : '0'); apply(); }
export function isMusicOn() { return musicOn; }
export function musicLevel() { return muted || !musicOn ? 0 : musVol * 0.6 * mvol; }

// ---------- voice helpers ----------
const last = {};
function gate(name, ms) { const t = performance.now(); if (last[name] && t - last[name] < ms) return false; last[name] = t; return true; }
const ok = () => ctx && !muted && ctx.state !== 'closed';
const jit = (a) => 1 + (Math.random() * 2 - 1) * a;
let noiseBuf = null;
function noise() { if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loopStart = Math.random() * 0.5; return s; }
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function out(node, wet) { node.connect(sfxBus); if (wet && verbIn) { const s = ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(verbIn); } }
function tone(type, f0, f1, dur, v, when = 0, wet = 0, dest) {
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, 0.004, v, dur); o.connect(g); dest ? g.connect(dest) : out(g, wet); o.start(t); o.stop(t + dur + 0.05); return o;
}
function burst(dur, v, type, freq, q = 1, when = 0, f1, wet = 0) {
  const t = ctx.currentTime + when, n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q; env(g, t, 0.003, v, dur);
  n.connect(f); f.connect(g); out(g, wet); n.start(t, Math.random() * 0.4); n.stop(t + dur + 0.05);
}
// Pop limiter: many pops in one frame are thinned and quieted so mass pops never clip.
let popWin = 0, popN = 0;
function popAllowed() { const t = performance.now(); if (t - popWin > 60) { popWin = t; popN = 0; } popN++; return popN <= 4 ? 1 / Math.sqrt(popN) : 0; }

export const sfx = {
  click() { if (!ok() || !gate('click', 30)) return; tone('triangle', 1650 * jit(0.03), 1200, 0.03, 0.09); burst(0.012, 0.05, 'highpass', 5000); },
  tick() { if (!ok()) return; tone('square', 1900, 1900, 0.03, 0.05); tone('square', 1300, 1300, 0.03, 0.04, 0.05); },
  // Legacy name kept for old call sites: plays the generic creature defeat, not a balloon pop.
  pop() { sfx.defeat('creature'); },
  // Enemy defeat by profile deathSfx: creature, shatter, dissolve, breakup, boss.
  defeat(kind) {
    if (!ok()) return; const k = popAllowed(); if (!k) return; const j = jit(0.14);
    switch (kind) {
      case 'shatter': burst(0.16, 0.2 * k, 'highpass', 3500 * j, 1, 0, 9000); for (let i = 0; i < 4; i++) tone('triangle', (1800 + Math.random() * 2600) * j, 0, 0.09, 0.05 * k, 0.01 + i * 0.025, 0.25); tone('square', 240 * j, 120, 0.06, 0.05 * k); break;
      case 'dissolve': burst(0.35, 0.09 * k, 'highpass', 1500 * j, 2, 0, 8000, 0.4); tone('sine', 900 * j, 260, 0.4, 0.06 * k, 0, 0.4); tone('sine', 1350 * j, 380, 0.36, 0.03 * k, 0.02, 0.4); break;
      case 'breakup': burst(0.5, 0.36 * k, 'lowpass', 1100 * j, 1, 0, 100, 0.3); tone('sine', 110 * j, 34, 0.45, 0.32 * k); tone('sawtooth', 70 * j, 50, 0.6, 0.05 * k, 0.1); for (let i = 0; i < 5; i++) burst(0.05, 0.08 * k, 'bandpass', 600 + Math.random() * 1600, 3, 0.15 + i * 0.07); break;
      case 'ash': burst(0.12, 0.16 * k, 'lowpass', 1200 * j, 0.7, 0, 300); burst(0.18, 0.05 * k, 'highpass', 3000 * j, 1, 0.03, 1500); tone('sine', 120 * j, 60, 0.08, 0.12 * k); break;
      case 'moth': for (let i = 0; i < 4; i++) burst(0.025, 0.07 * k, 'bandpass', 2600 * j, 3, i * 0.03); tone('sine', 1500 * j, 700, 0.18, 0.04 * k, 0.06, 0.4); break;
      case 'husk': burst(0.14, 0.2 * k, 'highpass', 4200 * j, 1, 0, 9000); for (let i = 0; i < 3; i++) tone('sine', (2800 + i * 900) * j, 3600, 0.07, 0.04 * k, i * 0.02, 0.3); tone('square', 200 * j, 110, 0.06, 0.05 * k); break;
      case 'bell': { const f = 330 * j; [1, 2.4, 3.9, 5.6].forEach((m, i) => tone('triangle', f * m, f * m * 0.94, 0.5 - i * 0.08, 0.06 * k, 0, 0.35)); burst(0.12, 0.16 * k, 'bandpass', 1800 * j, 2); break; }
      case 'carrierbreak': sfx.carrierBreak(3); break;
      case 'boss': sfx.bossDown(); burst(1.0, 0.3, 'lowpass', 700, 1, 0, 60, 0.4); tone('sine', 70, 28, 1.1, 0.35); break;
      default: { // creature: a short body thump and a falling growl
        burst(0.07, 0.2 * k, 'lowpass', 700 * j, 1, 0, 200); tone('sine', 150 * j, 60, 0.09, 0.2 * k);
        const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(190 * j, t); o.frequency.exponentialRampToValueAtTime(85 * j, t + 0.16); f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(900 * j, t); f.frequency.exponentialRampToValueAtTime(420, t + 0.16); env(g, t, 0.01, 0.07 * k, 0.15); o.connect(f); f.connect(g); out(g); o.start(t); o.stop(t + 0.2);
      }
    }
  },
  // Damaging hit on a multi-hit enemy by profile hitSfx: flesh, clang, shimmer, thud.
  hit(kind) {
    if (!ok() || !gate('hit_' + kind, kind === 'flesh' ? 50 : 70)) return; const j = jit(0.12);
    if (kind === 'clang') { const f = 520 * j; [1, 2.76, 5.4].forEach((m, i) => tone('triangle', f * m, f * m * 0.98, 0.16 - i * 0.03, 0.045)); burst(0.02, 0.06, 'highpass', 6000); }
    else if (kind === 'shimmer') { tone('sine', 1800 * j, 2600, 0.08, 0.03, 0, 0.4); }
    else if (kind === 'bellshell') { const f = 300 * j; [1, 2.4, 3.9].forEach((m, i) => tone('triangle', f * m, f * m, 0.28 - i * 0.06, 0.04, 0, 0.3)); }
    else if (kind === 'papery') { burst(0.03, 0.05, 'bandpass', 3000 * j, 3); }
    else if (kind === 'thud') { tone('sine', 90 * j, 50, 0.12, 0.16); burst(0.06, 0.1, 'lowpass', 500 * j); }
    else { burst(0.04, 0.1, 'lowpass', 900 * j); tone('sine', 180 * j, 90, 0.05, 0.08); }
  },
  crack() { if (!ok() || !gate('crack', 70)) return; burst(0.09, 0.26, 'bandpass', 900 * jit(0.1), 3); tone('square', 180, 90, 0.06, 0.06); },
  clang() { if (!ok() || !gate('clang', 90)) return; const f = 420 * jit(0.05); [1, 2.76, 5.4].forEach((m, i) => tone('triangle', f * m, f * m * 0.98, 0.25 - i * 0.05, 0.07, 0, 0.2)); },
  clink() { if (!ok() || !gate('clink', 70)) return; tone('triangle', 2600 * jit(0.05), 2400, 0.08, 0.09); tone('sine', 3900, 3700, 0.06, 0.05); },
  freeze() { if (!ok() || !gate('freeze', 150)) return; burst(0.3, 0.14, 'highpass', 6000); for (let i = 0; i < 4; i++) tone('sine', 2400 + i * 500, 3200 + i * 300, 0.06, 0.035, i * 0.03, 0.3); },
  boom() { if (!ok() || !gate('boom', 60)) return; burst(0.4, 0.42, 'lowpass', 900 * jit(0.15), 1, 0, 120, 0.25); tone('sine', 130 * jit(0.08), 38, 0.32, 0.36); },
  throw() { if (!ok() || !gate('throw', 45)) return; burst(0.06, 0.07, 'bandpass', 1800 * jit(0.15), 2, 0, 900); },
  shot() { if (!ok() || !gate('shot', 55)) return; burst(0.07, 0.24, 'bandpass', 1500 * jit(0.12), 1); tone('square', 280 * jit(0.1), 70, 0.05, 0.07); },
  zap() { if (!ok() || !gate('zap', 60)) return; tone('sawtooth', 900 * jit(0.1), 1700, 0.08, 0.05); tone('square', 2400 * jit(0.1), 600, 0.05, 0.02); },
  // Per-tower attack voices, keyed by projectile and tower effect type.
  fire(proj, fx) {
    if (!ok()) return;
    const kind = FIRE[proj] || (fx === 'frost' ? 'frost' : fx === 'flame' ? 'fire' : fx === 'rune' ? 'arcane' : 'whoosh');
    if (!gate('f_' + kind, kind === 'gun' ? 50 : 65)) return;
    const j = jit(0.12);
    switch (kind) {
      case 'whoosh': burst(0.07, 0.09, 'bandpass', 2200 * j, 3, 0, 700); break;
      case 'blade': burst(0.09, 0.1, 'bandpass', 3200 * j, 4, 0, 1200); tone('triangle', 1800 * j, 2600, 0.04, 0.02); break;
      case 'gun': burst(0.06, 0.24, 'bandpass', 1600 * j, 1); burst(0.03, 0.12, 'highpass', 5000); tone('square', 220 * j, 60, 0.05, 0.07); break;
      case 'launch': tone('sine', 160 * j, 70, 0.12, 0.22); burst(0.12, 0.08, 'bandpass', 1200 * j, 1.5, 0.02, 3000); break;
      case 'zap': tone('sawtooth', 700 * j, 1900, 0.07, 0.05); burst(0.05, 0.06, 'highpass', 6000); break;
      case 'laser': tone('sawtooth', 1800 * j, 300, 0.12, 0.05); tone('sine', 2400 * j, 900, 0.12, 0.04); break;
      case 'arcane': { const f = 660 * j; tone('sine', f, f, 0.22, 0.06, 0, 0.35); tone('sine', f * 1.5, f * 1.5, 0.18, 0.035, 0.02, 0.35); break; }
      case 'fire': burst(0.18, 0.12, 'lowpass', 1400 * j, 1, 0, 500); burst(0.06, 0.05, 'highpass', 4000, 1, 0.04); break;
      case 'frost': for (let i = 0; i < 3; i++) tone('sine', (2600 + i * 700) * j, 3400 + i * 400, 0.05, 0.03, i * 0.025, 0.3); break;
      case 'wind': burst(0.3, 0.1, 'bandpass', 600 * j, 2, 0, 1800); break;
      case 'spin': burst(0.12, 0.08, 'bandpass', 2600 * j, 5, 0, 1400); break;
    }
  },
  place() { if (!ok()) return; tone('sine', 190, 95, 0.14, 0.32); burst(0.08, 0.18, 'lowpass', 700); tone('triangle', 880, 880, 0.12, 0.05, 0.05, 0.3); tone('triangle', 1320, 1320, 0.14, 0.04, 0.09, 0.3); },
  upgrade() { if (!ok()) return; [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.2, 0.15, i * 0.055, 0.35)); for (let i = 0; i < 5; i++) tone('sine', 2093 + i * 260, 2093 + i * 260, 0.06, 0.03, 0.22 + i * 0.03, 0.4); burst(0.25, 0.05, 'highpass', 7000, 1, 0.2); },
  cash() { if (!ok() || !gate('cash', 80)) return; tone('sine', 1320, 1320, 0.07, 0.13); tone('sine', 1760, 1760, 0.12, 0.13, 0.06); },
  sell() { if (!ok()) return; tone('sine', 1500, 600, 0.2, 0.15); tone('triangle', 900, 900, 0.1, 0.06, 0.12); },
  ability() { if (!ok()) return; tone('sawtooth', 200, 1200, 0.4, 0.11, 0, 0.3); burst(0.4, 0.13, 'bandpass', 2000, 0.7, 0, 5000, 0.3); },
  start() { if (!ok()) return; [196, 294, 392].forEach((f, i) => brass(f, 0.5, 0.09, i * 0.0)); tone('sine', 98, 60, 0.3, 0.3); burst(0.12, 0.12, 'lowpass', 500); },
  roundClear() { if (!ok()) return; [[392, 494, 587], [523, 659, 784]].forEach((ch, k) => ch.forEach(f => tone('triangle', f, f, 0.55, 0.07, k * 0.18, 0.4))); tone('sine', 1568, 1568, 0.35, 0.05, 0.4, 0.5); },
  leak() { if (!ok() || !gate('leak', 200)) return; tone('sawtooth', 150, 70, 0.32, 0.17); tone('square', 75, 60, 0.3, 0.06); },
  deny() { if (!ok()) return; tone('square', 170, 120, 0.1, 0.09); tone('square', 130, 100, 0.1, 0.07, 0.08); },
  horn() { if (!ok()) return; [98, 147, 196].forEach(f => brass(f, 2, 0.14)); },
  bossIn() { if (!ok() || !gate('bossIn', 3000)) return; [55, 82.4, 110, 116.5].forEach(f => brass(f, 2.6, 0.12)); for (let i = 0; i < 8; i++) { tone('sine', 70, 45, 0.25, 0.22 * (0.4 + i / 10), i * 0.12); burst(0.12, 0.1, 'lowpass', 300, 1, i * 0.12); } tone('sawtooth', 220, 110, 1.6, 0.05, 0.9, 0.5); },
  // Package C enemy and tower voices (all synthesized here; see AUDIO_LICENSES.md).
  carrierBreak(stage) { if (!ok() || !gate('cbreak', 120)) return; const j = jit(0.08), st = stage || 1;
    tone('sawtooth', 90 * j, 45, 0.35 + st * 0.1, 0.06 + st * 0.02, 0, 0.3); burst(0.3 + st * 0.1, 0.12 + st * 0.05, 'lowpass', 900 * j, 1, 0, 120, 0.3);
    for (let i = 0; i < 2 + st; i++) tone('triangle', (700 + Math.random() * 900) * j, 300, 0.12, 0.04, 0.05 + i * 0.06, 0.2); },
  bossStinger(id) { if (!ok() || !gate('sting', 2000)) return;
    if (id === 'dc') { [146.8, 174.6, 220, 293.7].forEach((f, i) => tone('sine', f, f, 1.8, 0.07, i * 0.12, 0.6)); burst(1.6, 0.08, 'lowpass', 500, 1, 0, 200, 0.5); }
    else { [41.2, 43.7, 61.7].forEach(f => brass(f, 2.4, 0.13)); tone('sine', 55, 30, 2.2, 0.3); burst(2, 0.06, 'bandpass', 300, 4, 0.2, 80, 0.6); } },
  phase(n) { if (!ok() || !gate('phase', 1500)) return; const base = 110 * Math.pow(2, (n || 1) / 12 * 3); tone('sawtooth', base, base * 2, 0.6, 0.06, 0, 0.4); tone('sine', base / 2, base / 4, 0.8, 0.25); burst(0.5, 0.1, 'bandpass', 900, 2, 0, 3000, 0.4); },
  veil() { if (!ok() || !gate('veil', 400)) return; tone('sine', 900, 1400, 0.25, 0.03, 0, 0.6); tone('sine', 1350, 2100, 0.25, 0.02, 0.05, 0.6); },
  rekindle() { if (!ok() || !gate('rekindle', 300)) return; burst(0.25, 0.08, 'bandpass', 700, 1.5, 0, 2400, 0.2); tone('sine', 220, 440, 0.2, 0.05); },
  kit(id, ev) { if (!ok() || !gate('kit_' + id + ev, 70)) return; const j = jit(0.1);
    switch (id + ':' + (ev || 'fire')) {
      case 'pell:fire': case 'maera:fire': tone('sine', 140 * j, 60, 0.16, 0.18); burst(0.22, 0.12, 'lowpass', 1300 * j, 1, 0.04, 400); break;
      case 'tovik:fire': burst(0.2, 0.08, 'bandpass', 900 * j, 2, 0, 400); break;
      case 'tovik:bite': tone('sine', 120 * j, 50, 0.14, 0.2); burst(0.1, 0.16, 'lowpass', 1600 * j); break;
      case 'orlan:fire': { const f = 392 * j; tone('triangle', f, f, 0.25, 0.05, 0, 0.3); tone('triangle', f * 2.7, f * 2.7, 0.15, 0.02, 0, 0.3); burst(0.15, 0.05, 'lowpass', 900); break; }
      case 'twen:cash': [523, 659].forEach((f, i) => tone('square', f, f, 0.06, 0.04, i * 0.05)); burst(0.06, 0.08, 'lowpass', 600); break;
      case 'joryn:fire': burst(0.3, 0.1, 'lowpass', 500 * j, 2, 0, 200); tone('sine', 90 * j, 70, 0.25, 0.08); break;
      case 'talvek:fire': burst(0.18, 0.1, 'bandpass', 1400 * j, 1.5, 0, 500); tone('triangle', 660 * j, 640, 0.3, 0.03, 0.05, 0.4); break;
      case 'taren:fire': tone('triangle', 520 * j, 300, 0.1, 0.06); burst(0.05, 0.05, 'highpass', 3000); break;
      case 'taren:lantern': [220, 277, 330, 440].forEach((f, i) => tone('sine', f, f, 0.9, 0.06, i * 0.07, 0.5)); burst(0.6, 0.1, 'lowpass', 1400, 1, 0, 300, 0.3); break;
      case 'grieve:fire': tone('sine', 300 * j, 200, 0.08, 0.05); break;
      case 'grieve:rise': tone('sawtooth', 60, 120, 0.7, 0.05, 0, 0.5); burst(0.7, 0.08, 'lowpass', 400, 1, 0, 1200, 0.4); break;
      case 'ylaen:lap': tone('sine', 880 * j, 1320, 0.3, 0.04, 0, 0.5); break;
      case 'osha:fire': burst(0.25, 0.12, 'highpass', 2000 * j, 1, 0, 6000); tone('sine', 1200 * j, 200, 0.3, 0.08, 0.15); burst(0.2, 0.2, 'lowpass', 800, 1, 0.3, 100); break;
      case 'osha:bottle': tone('sine', 1760 * j, 1760, 0.12, 0.03, 0, 0.4); break;
      case 'miren:fire': tone('sine', 2000 * j, 2400, 0.12, 0.04, 0, 0.3); break;
      case 'miren:burst': sfx.freeze(); break;
      case 'ruen:fire': tone('sine', 80 * j, 35, 0.3, 0.3); burst(0.3, 0.22, 'lowpass', 600 * j, 1, 0, 80, 0.2); break;
      case 'idra:fire': case 'selka:fire': case 'thael:fire': for (let i = 0; i < 3; i++) tone('sine', (1500 + i * 300) * j, 1500 + i * 300, 0.06, 0.03, i * 0.03, 0.3); break;
      case 'idra:blank': tone('sine', 1000, 1000, 0.25, 0.04, 0, 0.6); tone('sine', 1500, 1500, 0.2, 0.0001, 0.05); break;
      case 'ilsabet:fire': burst(0.25, 0.08, 'bandpass', 700 * j, 1, 0, 1800, 0.3); break;
      default: sfx.fire('', 'flame');
    } },
  bossDown() { if (!ok()) return; [[262, 330, 392], [349, 440, 523], [392, 494, 587, 784]].forEach((ch, k) => ch.forEach(f => brass(f, 0.7 + k * 0.4, 0.07, k * 0.3))); burst(1.2, 0.08, 'highpass', 6000, 1, 0.9, 0, 0.5); },
};
const FIRE = { jav: 'whoosh', vdart: 'whoosh', thorn: 'whoosh', shuriken: 'spin', blade: 'blade', bullet: 'gun', bomb: 'launch', missile: 'launch', potion: 'launch', glob: 'launch', bolt: 'zap', arc: 'zap', laser: 'laser', ray: 'laser', plasma: 'laser', sunbeam: 'laser', flash: 'laser', spirit: 'arcane', orb: 'arcane', fireball: 'fire', flame: 'fire', ice: 'frost', tornado: 'wind', ring: 'spin' };
function brass(f, dur, v, when = 0) {
  const t = ctx.currentTime + when, g = ctx.createGain(), fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(300, t); fl.frequency.linearRampToValueAtTime(1800, t + Math.min(0.6, dur * 0.4));
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  for (const d of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.15); o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.05); }
  fl.connect(g); out(g, 0.35);
}

// ---------- music: one generative score per map, scheduled ahead on the audio clock ----------
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const SCORES = {
  // Title and the other maps keep the original bright loop.
  title: { bpm: 128, root: 57, prog: [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-2, 2, 5]], lead: [76, 0, 79, 81, 79, 0, 76, 74, 72, 0, 74, 76, 74, 72, 69, 0, 76, 0, 79, 81, 84, 0, 83, 81, 79, 0, 76, 74, 76, 0, 0, 0], leadWave: 'square', leadVol: 0.045, bass: 'triangle', pad: 'sine', padVol: 0.02, arp: false, hat: true, drum: 'pop' },
  // Stillmoss Cloister: D dorian, harp arpeggios, soft wooden flute, hand drum in rounds.
  cloister: { bpm: 84, root: 50, prog: [[0, 3, 7, 10], [5, 9, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], lead: [74, 0, 0, 77, 76, 0, 74, 0, 72, 0, 74, 0, 0, 0, 69, 0, 74, 0, 0, 77, 79, 0, 81, 0, 79, 77, 76, 0, 74, 0, 0, 0], leadWave: 'sine', leadVol: 0.05, vibrato: 5, bass: 'triangle', pad: 'sine', padVol: 0.03, arp: 'triangle', hat: false, drum: 'hand' },
  // Saltglass Fen: A aeolian, glassy bells over a slow drone, sparse and misty.
  fen: { bpm: 70, root: 45, prog: [[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -3, 0, 5], [-5, -1, 2, 7]], lead: [76, 0, 0, 0, 79, 0, 76, 0, 0, 0, 74, 0, 72, 0, 0, 0, 76, 0, 0, 0, 81, 0, 79, 0, 0, 76, 0, 0, 74, 0, 0, 0], leadWave: 'bell', leadVol: 0.05, bass: 'sine', pad: 'triangle', padVol: 0.025, arp: false, hat: false, drum: 'soft', drone: true },
  // Vespergate Sanctum: C phrygian-minor, organ chords, choir pad, timpani pulse in rounds.
  sanctum: { bpm: 96, root: 48, prog: [[0, 3, 7, 12], [1, 5, 8, 13], [-2, 3, 7, 10], [-4, 0, 3, 8]], lead: [72, 0, 75, 0, 79, 0, 0, 77, 75, 0, 73, 0, 72, 0, 0, 0, 79, 0, 80, 0, 79, 0, 77, 0, 75, 0, 77, 0, 72, 0, 0, 0], leadWave: 'organ', leadVol: 0.035, bass: 'sawtooth', pad: 'choir', padVol: 0.03, arp: false, hat: false, drum: 'timpani' },
};
const MAP_SCORE = { meadow: 'cloister', pond: 'fen', citadel: 'sanctum' };
let mTimer = null, nextT = 0, stepI = 0, score = SCORES.title, pendingTheme = null, curName = 'title';
function mnote(type, f, t, dur, v, dest, wet) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (type === 'pad' ? 0.25 : 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const mk = (w, fr, det = 0) => { const o = ctx.createOscillator(); o.type = w; o.frequency.value = fr; o.detune.value = det; o.connect(g); o.start(t); o.stop(t + dur + 0.05); return o; };
  if (type === 'bell') { mk('sine', f); const g2 = ctx.createGain(); g2.gain.value = 0.3; const o2 = ctx.createOscillator(); o2.frequency.value = f * 2.76; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + dur * 0.5); }
  else if (type === 'organ') { mk('square', f); mk('sine', f * 2); mk('sine', f * 1.5, 2); }
  else if (type === 'choir') { mk('sawtooth', f, -8); mk('sawtooth', f, 8); }
  else if (type === 'pad') { mk('sine', f, -5); mk('sine', f, 5); }
  else mk(type, f);
  let node = g;
  if (type === 'choir' || type === 'organ' || type === 'sawtooth') { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = type === 'choir' ? 900 : 1600; g.connect(fl); node = fl; }
  node.connect(dest || musBus); if (wet && verbIn) { const s = ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(verbIn); s.gain.setValueAtTime(wet, t); }
}
function drumHit(kind, t, accent) {
  const g = ctx.createGain(); g.connect(musBus);
  if (kind === 'timpani') { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(accent ? 98 : 73, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.4); env(g, t, 0.005, accent ? 0.28 : 0.18, 0.5); o.connect(g); o.start(t); o.stop(t + 0.6); }
  else { const n = noise(), f = ctx.createBiquadFilter(); f.type = kind === 'hand' ? 'bandpass' : 'lowpass'; f.frequency.value = kind === 'hand' ? (accent ? 260 : 420) : 200; f.Q.value = kind === 'hand' ? 2 : 1; env(g, t, 0.003, kind === 'soft' ? 0.06 : accent ? 0.18 : 0.1, kind === 'hand' ? 0.12 : 0.25); n.connect(f); f.connect(g); n.start(t); n.stop(t + 0.3); }
}
function schedule() {
  if (!ctx) return;
  const S = score, spb = 60 / S.bpm / 2, running = !!(window.__pf && window.__pf.G && window.__pf.G.running);
  while (nextT < ctx.currentTime + 0.35) {
    const i = stepI % 32, bar = Math.floor(stepI / 8) % S.prog.length, ch = S.prog[bar], root = S.root, t = nextT;
    const ln = S.lead[i]; if (ln) mnote(S.leadWave, mtof(ln), t, spb * (S.leadWave === 'bell' ? 3 : 1.6), S.leadVol, null, 0.3);
    if (i % 8 === 0) { mnote(S.bass, mtof(root + ch[0] - 12), t, spb * 7.5, S.bass === 'sawtooth' ? 0.05 : 0.11); for (const n of ch) mnote(S.pad === 'choir' ? 'choir' : 'pad', mtof(root + 12 + n), t, spb * 8, S.padVol, null, 0.4); }
    else if (!S.arp && i % 2 === 0 && S.drum === 'pop') mnote(S.bass, mtof(root + ch[0] - 12), t, spb * 1.8, 0.1);
    if (S.arp && i % 1 === 0) { const n = ch[i % ch.length] + (i % 8 >= 4 ? 12 : 0); mnote(S.arp, mtof(root + 12 + n), t, spb * 2.2, 0.035, null, 0.3); }
    if (S.drone && i === 0) mnote('pad', mtof(root - 12), t, spb * 32, 0.05);
    if (S.hat && i % 2 === 1) { const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); n.connect(f); f.connect(g); g.connect(musBus); n.start(t); n.stop(t + 0.06); }
    if (running && S.drum !== 'pop') { if (S.drum === 'timpani' ? i % 4 === 0 : S.drum === 'hand' ? i % 2 === 0 : i % 8 === 4) drumHit(S.drum, t, i % 8 === 0); }
    nextT += spb; stepI++;
  }
}
// theme: a map id (meadow, pond, citadel) or nothing for the title loop.
export function startMusic(theme) {
  const name = theme === undefined ? (mTimer ? curName : (pendingTheme ? MAP_SCORE[pendingTheme] || 'title' : 'title')) : (MAP_SCORE[theme] || 'title');
  if (!ctx) { if (theme !== undefined) pendingTheme = theme; return; }
  if (mTimer && name === curName) return;
  if (mTimer && name !== curName) { // short crossfade into the new score
    const t = ctx.currentTime; musBus.gain.cancelScheduledValues(t); musBus.gain.setTargetAtTime(0, t, 0.15);
    setTimeout(() => { curName = name; score = SCORES[name]; stepI = 0; nextT = ctx.currentTime + 0.05; apply(); }, 450); return;
  }
  curName = name; score = SCORES[name]; stepI = 0; nextT = ctx.currentTime + 0.1; mTimer = setInterval(schedule, 100);
}
export function currentScore() { return curName; }
