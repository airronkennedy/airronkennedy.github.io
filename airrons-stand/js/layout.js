// Gameplay layout: full-screen viewport fit, safe-area insets, high-DPI canvas,
// fullscreen + landscape lock (user-tap only) and the portrait rotate gate.
// In-game screens only; the title, menus, map art and audio are not touched here.
import { W, H } from './maps.js';

export const view = { vw: 1, vh: 1, dpr: 1, scale: 1, ox: 0, oy: 0, inset: { t: 0, r: 0, b: 0, l: 0 } };

let probe = null;
function readInsets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.appendChild(probe);
  }
  const s = getComputedStyle(probe);
  return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
}

// Sizes the canvas to the whole screen (device pixels, capped at 3x) and fits the 1280x720 world
// inside the safe area. Anything left over on wide or tall screens is filled by the game, never a bar.
export function fitView(cv, wrap) {
  const r = wrap.getBoundingClientRect();
  const vw = Math.max(1, Math.round(r.width)), vh = Math.max(1, Math.round(r.height));
  const ins = readInsets();
  const availW = Math.max(1, vw - ins.l - ins.r);
  let s = Math.min(availW / W, vh / H); if (!isFinite(s) || s <= 0) s = 0.5;
  view.vw = vw; view.vh = vh; view.inset = ins; view.scale = s;
  view.ox = ins.l + (availW - W * s) / 2; view.oy = (vh - H * s) / 2;
  view.dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
  const pw = Math.round(vw * view.dpr), ph = Math.round(vh * view.dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
  const st = wrap.style;
  st.setProperty('--sat', ins.t + 'px'); st.setProperty('--sar', ins.r + 'px'); st.setProperty('--sab', ins.b + 'px'); st.setProperty('--sal', ins.l + 'px');
}
export function clientToWorld(cx, cy) { return [(cx - view.ox) / view.scale, (cy - view.oy) / view.scale]; }
export function worldToScreen(x, y) { return [view.ox + x * view.scale, view.oy + y * view.scale]; }
// Width to render the cached map background at so it stays sharp on high-DPI screens.
export function bgWidth() { const need = W * view.scale * view.dpr; return need <= 1280 ? 1280 : need <= 1920 ? 1920 : need <= 2560 ? 2560 : 3200; }

// ---------- fullscreen + orientation ----------
const root = document.documentElement;
export const isTouchDevice = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
const standalone = () => !!(window.matchMedia && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches)) || navigator.standalone === true;
export function fsSupported() { return !!(root.requestFullscreen || root.webkitRequestFullscreen) && document.fullscreenEnabled !== false; }
export function isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
export function lockLandscape() {
  try { const o = screen.orientation; if (o && typeof o.lock === 'function') return o.lock('landscape').then(() => true, () => false); } catch (e) {}
  return Promise.resolve(false);
}
// Must run inside a tap or click. Resolves true when the page is fullscreen afterwards.
export function enterFullscreen() {
  let p = Promise.resolve(isFullscreen());
  if (!isFullscreen() && fsSupported()) {
    try {
      const rq = root.requestFullscreen || root.webkitRequestFullscreen;
      const res = rq.call(root, { navigationUI: 'hide' });
      p = Promise.resolve(res).then(() => true, () => false);
    } catch (e) { p = Promise.resolve(false); }
  }
  return p.then((ok) => { if (isTouchDevice()) lockLandscape(); return ok; });
}
export function exitFullscreen() {
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
  try { const ex = document.exitFullscreen || document.webkitExitFullscreen; if (ex) ex.call(document); } catch (e) {}
}
export function toggleFullscreen() { if (isFullscreen()) exitFullscreen(); else enterFullscreen(); }
let autoDone = false;
// One automatic attempt per page on touch devices, from the first tap once a game is on screen.
export function autoFullscreen() {
  if (autoDone || !isTouchDevice() || isFullscreen() || !fsSupported() || standalone()) return;
  autoDone = true;
  enterFullscreen().then((ok) => { if (!ok) autoDone = false; });
}
// Portrait on a phone: the game asks for landscape instead of squeezing the map.
export function portraitBlocked() {
  if (!window.matchMedia || !matchMedia('(orientation: portrait)').matches || !isTouchDevice()) return false;
  return Math.min(screen.width || 9999, screen.height || 9999) < 600;
}
