// Synthesized Web Audio SFX. No audio files.
let ctx = null, master = null, muted = false;
const last = {};
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : vol;
  mcomp = ctx.createDynamicsCompressor(); master.connect(mcomp); mcomp.connect(ctx.destination);
}
export function setMuted(m) { muted = m; if (mGain) mGain.gain.value = mLevel(); if (master) master.gain.value = m ? 0 : vol; try { localStorage.setItem('pf-muted', m ? '1' : '0'); } catch (e) {} }
export function isMuted() { return muted; }
let vol = 0.5;
try { vol = +(localStorage.getItem('pf-vol') || 0.5); } catch (e) {}
export function getVolume() { return vol; }
export function setVolume(v) { vol = v; if (master && !muted) master.gain.value = v; try { localStorage.setItem('pf-vol', String(v)); } catch (e) {} }
try { muted = localStorage.getItem('pf-muted') === '1'; } catch (e) {}
function gate(name, ms) { const t = performance.now(); if (last[name] && t - last[name] < ms) return false; last[name] = t; return true; }
let noiseBuf = null;
function noise() {
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; return s;
}
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function tone(type, f0, f1, dur, vol, when = 0) {
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, 0.004, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function burst(dur, vol, type, freq, q = 1, when = 0) {
  const t = ctx.currentTime + when, n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, 0.003, vol, dur);
  n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + dur + 0.05);
}
export const sfx = {
  tick() { if (!ctx || muted) return; tone('square', 1900, 1900, 0.03, 0.07); tone('square', 1300, 1300, 0.03, 0.05, 0.05); },
  pop() { if (!ctx || muted || !gate('pop', 28)) return; const p = 500 + Math.random() * 700; tone('sine', p * 2, p * 0.6, 0.06, 0.22); burst(0.04, 0.18, 'highpass', 2500); },
  crack() { if (!ctx || muted || !gate('crack', 70)) return; burst(0.09, 0.3, 'bandpass', 900, 3); tone('square', 180, 90, 0.06, 0.08); },
  clang() { if (!ctx || muted || !gate('clang', 90)) return; [1, 2.76, 5.4].forEach((m, i) => tone('triangle', 420 * m, 420 * m * 0.98, 0.25 - i * 0.05, 0.08)); },
  freeze() { if (!ctx || muted || !gate('freeze', 150)) return; burst(0.3, 0.16, 'highpass', 6000); for (let i = 0; i < 4; i++) tone('sine', 2400 + i * 500, 3200 + i * 300, 0.06, 0.04, i * 0.03); },
  boom() { if (!ctx || muted || !gate('boom', 60)) return; burst(0.35, 0.45, 'lowpass', 700); tone('sine', 140, 40, 0.3, 0.35); },
  throw() { if (!ctx || muted || !gate('throw', 45)) return; burst(0.05, 0.07, 'bandpass', 1800, 2); },
  shot() { if (!ctx || muted || !gate('shot', 60)) return; burst(0.08, 0.25, 'bandpass', 1400, 1); tone('square', 300, 80, 0.05, 0.08); },
  zap() { if (!ctx || muted || !gate('zap', 60)) return; tone('sawtooth', 900, 1600, 0.08, 0.06); },
  place() { if (!ctx || muted) return; tone('sine', 220, 120, 0.12, 0.35); burst(0.06, 0.2, 'lowpass', 600); },
  upgrade() { if (!ctx || muted) return; [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.18, 0.18, i * 0.06)); },
  cash() { if (!ctx || muted || !gate('cash', 80)) return; tone('sine', 1320, 1320, 0.07, 0.15); tone('sine', 1760, 1760, 0.12, 0.15, 0.06); },
  sell() { if (!ctx || muted) return; tone('sine', 1500, 600, 0.2, 0.18); },
  ability() { if (!ctx || muted) return; tone('sawtooth', 200, 1200, 0.4, 0.14); burst(0.4, 0.15, 'bandpass', 2000, 0.7); },
  roundClear() { if (!ctx || muted) return; [392, 494, 587, 784].forEach((f, i) => tone('triangle', f, f, 0.5, 0.12, i * 0.02)); },
  start() { if (!ctx || muted) return; tone('square', 330, 660, 0.15, 0.1); },
  leak() { if (!ctx || muted || !gate('leak', 200)) return; tone('sawtooth', 140, 70, 0.3, 0.2); },
  deny() { if (!ctx || muted) return; tone('square', 160, 120, 0.12, 0.12); },
  clink() { if (!ctx || muted || !gate('clink', 70)) return; tone('triangle', 2600, 2400, 0.08, 0.1); tone('sine', 3900, 3700, 0.06, 0.06); },
  horn() { if (!ctx || muted) return; [98, 147, 196].forEach((f, i) => { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f, t + 0.25); fl.type = 'lowpass'; fl.frequency.setValueAtTime(300, t); fl.frequency.linearRampToValueAtTime(1600, t + 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.25); g.gain.setValueAtTime(0.16, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 2); o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + 2.1); }); },
  click() { if (!ctx || muted) return; tone('sine', 900, 700, 0.04, 0.12); },
};

// ---------- background music (scheduled synth loop) ----------
let musicOn = true, mGain = null, mTimer = null, nextT = 0, stepI = 0;
try { musicOn = localStorage.getItem('pf-music') !== '0'; } catch (e) {}
const BPM = 128, SPB = 60 / BPM / 2;
const LEAD = [76, 0, 79, 81, 79, 0, 76, 74, 72, 0, 74, 76, 74, 72, 69, 0, 76, 0, 79, 81, 84, 0, 83, 81, 79, 0, 76, 74, 76, 0, 0, 0];
const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function note(type, f, t, dur, vol) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(mGain); o.start(t); o.stop(t + dur + 0.02); }
function schedule() {
  if (!ctx || !mGain) return;
  while (nextT < ctx.currentTime + 0.3) {
    const i = stepI % 32, bar = Math.floor(stepI / 8) % 4, ch = CHORDS[bar];
    if (LEAD[i]) note('square', mtof(LEAD[i]), nextT, SPB * 0.9, 0.05);
    if (i % 2 === 0) note('triangle', mtof(ch[0] - 12), nextT, SPB * 1.8, 0.12);
    if (i % 4 === 2) ch.forEach(m => note('sine', mtof(m), nextT, SPB * 1.5, 0.025));
    if (i % 2 === 1) { const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(0.03, nextT); g.gain.exponentialRampToValueAtTime(0.0001, nextT + 0.05); n.connect(f); f.connect(g); g.connect(mGain); n.start(nextT); n.stop(nextT + 0.06); }
    nextT += SPB; stepI++;
  }
}
export function startMusic() {
  if (!ctx || mTimer) return;
  mGain = ctx.createGain(); mGain.gain.value = mLevel(); mGain.connect(mcomp || master);
  nextT = ctx.currentTime + 0.1; mTimer = setInterval(schedule, 120);
}
export function setMusic(on) { musicOn = on; if (mGain) mGain.gain.value = mLevel(); try { localStorage.setItem('pf-music', on ? '1' : '0'); } catch (e) {} }
export function isMusicOn() { return musicOn; }

let mcomp = null, mvol = 0.45;
try { const v = localStorage.getItem('pf-mvol'); if (v !== null) mvol = +v; } catch (e) {}
function mLevel() { return musicOn && !muted ? mvol * 0.6 : 0; }
export function getMusicVolume() { return mvol; }
export function setMusicVolume(v) { mvol = v; if (mGain) mGain.gain.value = mLevel(); try { localStorage.setItem('pf-mvol', String(v)); } catch (e) {} }
export function musicLevel() { return mGain ? mGain.gain.value : mLevel(); }
