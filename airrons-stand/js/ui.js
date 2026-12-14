// DOM UI, input, hotkeys and render loop.
import { kindFor } from '../src/core/registry.js';
import { MAPS, W, H } from './maps.js';
import { TOWERS, HEROES, ALL, HERO_XP } from './towers.js';
import { deltaOf, ROMAN, paragonInfo, makeParagon, G, STEP, MODES, DIFFS, newGame, place, canPlace, buyCost, upgrade, upgradeInfo, sell, sellValue, startRound, useAbility, abilitiesOf, price, step, sandboxSpawn, sandboxClear, sandboxResetCds, spikeStorm, heroLevelUp, heroLevelCost, loadGame, readSave, saveGame, planePos, usePower, onTrack } from './engine.js';
import { drawMapBg, drawTower, drawBloon, drawProj, drawFx, drawOverlayFx, drawPhoenix, IMG, drawCoin, drawField, drawDrones, drawVines, drawParagon, drawParagonAura, drawAmbient, drawHull, drawPlane, drawPad, drawAce, drawShock, drawGun, drawBeams, previewRing, HEROFX, COS, drawStar, drawSentries, drawBoost } from './render.js';
import { initAudio, sfx, setMuted, isMuted, setVolume, getVolume, startMusic, setMusic, isMusicOn } from './audio.js';
import { PERKS, COLS, loadM, buyPerk, resetM, grant, loadMedals, ABIL_ICON } from './mastery.js';
import { BT } from './bloons.js';
import { sprite } from './bloons.js';
import { drawHelipad, drawHeli, drawMarines, drawSym, SYM, drawBoss } from './render.js';
import { getMusicVolume, setMusicVolume, musicLevel, getMasterVolume, setMasterVolume } from './audio.js';
import { snapBloons, setAlpha, frame as jFrame, setLow as jLow, scanFx, shakeOffset, drawParticles } from './juice.js';
import { BOSS_HP, heliTarget, kctx } from './engine.js';
import { obstacleAt, clearObstacle } from './engine.js';
import { drawBeasts, drawTotems, drawGuards, drawRemovables, drawPortals14, ambient14, halos14 } from './render.js';
import { posAt } from './maps.js';
import { drawCrater, drawCarriage, drawShells, drawStance } from './render.js';
import { setStance, heroSet, mortarAim } from './engine.js';
import { rbe } from './bloons.js';
import { initCamp } from './camp.js';
import { playIdx } from './playmaps.js';
import { view, fitView, clientToWorld, worldToScreen, bgWidth, autoFullscreen, enterFullscreen, toggleFullscreen, isFullscreen, fsSupported, isTouchDevice, portraitBlocked } from './layout.js';
const $ = (s) => document.querySelector(s);
export const ICON = {
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd23a" stroke="#9a6a00" stroke-width="2"/><path d="M12 6v12M15 8.5c-1-1-5-1.5-5 1s5 1.5 5 4-4 2-5 1" fill="none" stroke="#9a6a00" stroke-width="2" stroke-linecap="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" fill="#ff4d6d" stroke="#7a0e22" stroke-width="2"/></svg>',
  flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="#7de36b" stroke="#1d4d14" stroke-width="2" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
  ff: '<svg viewBox="0 0 24 24"><path d="M3 5l9 7-9 7zM12 5l9 7-9 7z" fill="currentColor"/></svg>',
  ff3: '<svg viewBox="0 0 30 24"><path d="M1 5l8 7-8 7zM10 5l8 7-8 7zM19 5l8 7-8 7z" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pop: '<svg viewBox="0 0 24 24"><g stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/></g><circle cx="12" cy="12" r="3.5" fill="#ff5a5a"/></svg>',
  balloon: '<svg viewBox="0 0 40 52"><ellipse cx="20" cy="20" rx="16" ry="19" fill="#e8333b" stroke="#6b0f13" stroke-width="2.5"/><ellipse cx="13" cy="12" rx="4" ry="6" fill="#fff" opacity=".7" transform="rotate(-25 13 12)"/><path d="M16 39h8l-4 5z" fill="#b0222a"/><path d="M20 44c-3 3 3 5 0 8" stroke="#ddd" stroke-width="1.5" fill="none"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
};
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
let cv, ctx, wrap;
let achT = 1, ody = null, placing = null, hover = null, selected = null, mapPick = 0, diffPick = 'medium', heroPick = 'corvin', bossPick = 'dread', lockPick = null, showNums = true;
try { heroPick = localStorage.getItem('pf-hero') || 'corvin'; bossPick = localStorage.getItem('pf-boss') || 'dread'; showNums = localStorage.getItem('pf-nums') !== '0'; } catch (e) {}
const shopDefs = () => TOWERS.concat([HEROES.find(h => h.id === (G ? G.heroId : heroPick)) || HEROES[0]]);
const PATHNAMES = ['Top', 'Middle', 'Bottom'], PKEYS = [',', '.', '/'];
export function boot() {
  cv = $('#cv'); ctx = cv.getContext('2d'); wrap = $('#wrap');
  buildShop(); buildTitle(); buildHud();
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', () => setTimeout(fit, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', () => { fit(); syncFsBtn(); }); document.addEventListener('webkitfullscreenchange', () => { fit(); syncFsBtn(); });
  fit();
  cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerleave', () => { hover = null; });
  window.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', () => initAudio(), { once: false, capture: true });
  document.addEventListener('click', () => { if (G && !$('#title').classList.contains('show')) autoFullscreen(); });
  $('#go').onclick = goPressed; $('#auto').onclick = () => { G.auto = !G.auto; syncAuto(); sfx.click(); if (G.auto && !G.running) startRound(); };
  $('#mute').onclick = () => { setMuted(!isMuted()); $('#mute').innerHTML = isMuted() ? ICON.mute : ICON.sound; };
  $('#mute').innerHTML = isMuted() ? ICON.mute : ICON.sound;
  if ($('#musicBtn')) { $('#musicBtn').onclick = () => { initAudio(); startMusic(); setMusic(!isMusicOn()); musicIcon(); }; musicIcon(); }
  $('#menuBtn').innerHTML = ICON.menu;
  $('#menuBtn').onclick = () => openMenu();
  if ($('#setBtn')) { $('#setBtn').innerHTML = GEAR; $('#setBtn').onclick = () => openSettings(); }
  requestAnimationFrame(loop);
}
function musicIcon() { const b = $('#musicBtn'); if (!b) return; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/>' + (isMusicOn() ? '' : '<path d="M3 3l18 18" stroke="#ff6b6b" stroke-width="2.6"/>') + '</svg>'; b.classList.toggle('off', !isMusicOn()); }
function fit() { if (!cv) return; fitView(cv, wrap); layoutTick(); }
function toWorld(e) { return clientToWorld(e.clientX, e.clientY); }
// ---------- shop (slide-out tray with drag-and-drop placement) ----------
let pending = null, dragState = null, suppressClick = false, hintT = 0, trayOpen = true, trayRestore = false, panelOpen = false, sellArm = null, rotPaused = false;
const bigScreen = () => view.vw >= 1000 && view.vh >= 560;
function buildShop() {
  const box = $('#shopList'); box.innerHTML = '';
  for (const d of shopDefs()) {
    const b = document.createElement('button'); b.className = 'tcard' + (d.hero ? ' hero' : '') + (G && G.daily && !d.hero && !G.daily.allowed.includes(d.id) ? ' locked' : ''); b.dataset.id = d.id;
    b.innerHTML = '<span class="por" style="background-image:url(assets/chars/' + d.sprite + '.png)"></span><span class="tn">' + d.name + '</span><span class="tr">' + d.role + '</span><span class="tc" data-cost="' + d.cost + '"></span><kbd>' + d.key + '</kbd>';
    b.onclick = () => { if (suppressClick) { suppressClick = false; return; } startPlacing(d); if (isTouchDevice()) showHint('Tap the map to place ' + d.name); };
    b.onmouseenter = () => { if (!dragState) showTip(b, '<b>' + d.name + ' <i>' + d.role + '</i></b>' + d.desc); };
    b.onmouseleave = hideTip;
    b.addEventListener('pointerdown', (e) => trayDown(e, b, d));
    box.appendChild(b);
  }
}
function setTray(open) {
  trayOpen = !!open; const t = $('#tray'); t.classList.toggle('open', trayOpen); $('#app').classList.toggle('tray-open', trayOpen);
  const tab = $('#trayTab'); if (tab) tab.setAttribute('aria-expanded', trayOpen ? 'true' : 'false');
}
function trayAuto() {
  if (selected && panelOpen) { if (trayOpen) { trayRestore = true; setTray(false); } }
  else if (trayRestore) { trayRestore = false; setTray(true); }
}
function showHint(msg, ms = 2200) { const h = $('#hint'); if (!h) return; h.textContent = msg; h.classList.add('show'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('show'), ms); }
function startPlacing(d) {
  if (!G || G.over) return false;
  if (d.hero && G.towers.some(t => t.def.hero)) { sfx.deny(); return false; }
  if (G.daily && !d.hero && !G.daily.allowed.includes(d.id)) { sfx.deny(); return false; }
  if (G.cash < price(d.cost)) { sfx.deny(); flashCash(); return false; }
  placing = d; pending = null; hideConfirm(); select(null); sfx.click(); document.querySelectorAll('.tcard').forEach(c => c.classList.toggle('active', c.dataset.id === d.id));
  return true;
}
function stopPlacing() { placing = null; pending = null; dragState = null; hideConfirm(); $('#app').classList.remove('dragging'); $('#tray').classList.remove('cancel'); document.querySelectorAll('.tcard.active').forEach(c => c.classList.remove('active')); }
function flashCash() { const c = $('#cash'); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }
// Pointer events cover mouse, touch and pen. A mostly horizontal pull from a card starts a drag
// (vertical pulls scroll the tray); a mouse starts dragging after a few pixels.
function trayDown(e, card, d) {
  if (e.button > 0 || !G || G.over || dragState) return;
  dragState = { id: e.pointerId, card, d, sx: e.clientX, sy: e.clientY, type: e.pointerType, on: false, cx: e.clientX, cy: e.clientY };
  try { card.setPointerCapture(e.pointerId); } catch (er) {}
  card.addEventListener('pointermove', trayMove); card.addEventListener('pointerup', trayUp); card.addEventListener('pointercancel', trayCancel);
}
function trayEnd() { const ds = dragState; if (!ds) return; ds.card.removeEventListener('pointermove', trayMove); ds.card.removeEventListener('pointerup', trayUp); ds.card.removeEventListener('pointercancel', trayCancel); try { ds.card.releasePointerCapture(ds.id); } catch (er) {} }
function trayMove(e) {
  const ds = dragState; if (!ds || e.pointerId !== ds.id) return;
  ds.cx = e.clientX; ds.cy = e.clientY;
  if (!ds.on) {
    const dx = e.clientX - ds.sx, dy = e.clientY - ds.sy, dist = Math.hypot(dx, dy);
    const go = ds.type === 'mouse' ? dist > 6 : (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.1);
    if (!go) return;
    if (!startPlacing(ds.d)) { trayEnd(); dragState = null; suppressClick = true; return; }
    ds.on = true; suppressClick = true; $('#app').classList.add('dragging'); hideTip();
    try { ds.card.setPointerCapture(ds.id); } catch (er) {}
  }
  e.preventDefault(); dragAim(ds);
}
function dragAim(ds) {
  const lift = ds.type === 'mouse' ? 0 : 64;
  const w = clientToWorld(ds.cx, ds.cy - lift); ds.wx = w[0]; ds.wy = w[1]; hover = w; G.hover = w; G.hoverT = G.time;
  const r = $('#tray').getBoundingClientRect(); ds.overTray = trayOpen && ds.cx >= r.left && ds.cy >= r.top;
  $('#tray').classList.toggle('cancel', !!ds.overTray);
}
function trayUp(e) {
  const ds = dragState; if (!ds || e.pointerId !== ds.id) return;
  trayEnd();
  if (!ds.on) { dragState = null; return; }
  ds.cx = e.clientX; ds.cy = e.clientY; dragAim(ds);
  const ok = !ds.overTray && canPlace(ds.d, ds.wx, ds.wy) && G.cash >= buyCost(ds.d, ds.wx, ds.wy);
  dragState = null; $('#app').classList.remove('dragging'); $('#tray').classList.remove('cancel');
  if (!ok) { if (!ds.overTray) sfx.deny(); stopPlacing(); hover = null; return; }
  setPending(ds.d, Math.round(ds.wx), Math.round(ds.wy));
}
function trayCancel(e) { const ds = dragState; if (!ds || e.pointerId !== ds.id) return; trayEnd(); const was = ds.on; dragState = null; $('#app').classList.remove('dragging'); $('#tray').classList.remove('cancel'); if (was) stopPlacing(); }
document.addEventListener('touchmove', (e) => { if (dragState && dragState.on && e.cancelable) e.preventDefault(); }, { passive: false });
// Snap the dropped tower to its spot and ask for a confirm before any cash is spent.
function setPending(d, x, y) {
  placing = d; pending = { x, y }; hover = [x, y]; sfx.click(); renderConfirm();
}
function confirmPending() {
  if (!pending || !placing) return;
  const t = place(placing, pending.x, pending.y);
  if (t) { stopPlacing(); select(t); } else { sfx.deny(); flashCash(); }
}
function renderConfirm() {
  const el = $('#pconf'); if (!pending || !placing) { hideConfirm(); return; }
  const cost = buyCost(placing, pending.x, pending.y), ok = G.cash >= cost && canPlace(placing, pending.x, pending.y);
  el.innerHTML = '<button class="pc ok' + (ok ? '' : ' poor') + '" aria-label="Place ' + placing.name + '"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Place</span><b>$' + fmt(cost) + '</b></button><button class="pc no" aria-label="Cancel placement">' + ICON.close + '</button>';
  el.classList.add('show'); if ($('#qtip')) hideQtip();
  el.querySelector('.ok').onclick = confirmPending; el.querySelector('.no').onclick = () => { sfx.click(); stopPlacing(); };
}
function hideConfirm() { const el = $('#pconf'); if (el) { el.classList.remove('show'); el.innerHTML = ''; } }
// ---------- input ----------
function onMove(e) { hover = toWorld(e); if (G) { G.hover = hover; G.hoverT = G.time; } }
function onDown(e) {
  initAudio();
  const [x, y] = toWorld(e); hover = [x, y];
  if (!G) return;
  G.hover = hover; G.hoverT = G.time;
  if (lockPick && G.towers.includes(lockPick)) { lockPick.lockX = x; lockPick.lockY = y; if (lockPick.def.mortar) G.retargets = (G.retargets || 0) + 1; else lockPick.mode = lockPick.def.heli ? 2 : 1; lockPick = null; sfx.click(); renderInspector(); return; }
  if (!placing && G.coins.some(c => Math.hypot(c.x - x, c.y - y) < 40)) return;
  if (powerPick) { if (usePower(powerPick, x, y)) { powerPick = null; renderPowers(); } else sfx.deny(); return; }
  { const ob = obstacleAt(x, y); if (ob) { clearObstacle(ob); return; } }
  if (placing) {
    const ok = canPlace(placing, x, y) && G.cash >= buyCost(placing, x, y);
    if (!ok) { sfx.deny(); if (G.cash < buyCost(placing, x, y)) flashCash(); return; }
    if (e.pointerType === 'mouse' && !pending) { const t = place(placing, x, y); if (t) { if (!e.shiftKey) stopPlacing(); select(t); } else sfx.deny(); }
    else setPending(placing, Math.round(x), Math.round(y));
    return;
  }
  const reach = e.pointerType === 'mouse' ? 0 : 14;
  let best = null, bd = 1e9; for (const t of G.towers) { const d = Math.hypot(t.x - x, t.y - 10 - y); if (d < Math.max(28, t.def.foot + 10) + reach && d < bd) { bd = d; best = t; } }
  select(best);
}
function onKey(e) {
  if (!G || $('#title').classList.contains('show')) return;
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = e.key;
  if (k === ' ') { e.preventDefault(); goPressed(); return; }
  if (k === 'Escape') { stopPlacing(); select(null); return; }
  if (k === 'Enter' && pending) { e.preventDefault(); confirmPending(); return; }
  if (selected && PKEYS.includes(k)) { e.preventDefault(); buy(PKEYS.indexOf(k)); return; }
  if (selected && k === 'Tab') { e.preventDefault(); cycleMode(e.shiftKey ? -1 : 1); return; }
  if (selected && (k === 'Backspace' || k === 'Delete')) { e.preventDefault(); doSell(); return; }
  const d = shopDefs().find(t => t.key === k); if (d) { startPlacing(d); return; }
  const ab = 'qwertyuiop'.indexOf(k.toLowerCase()); if (ab >= 0) { const list = abilityList(); if (list[ab]) { useAbility(list[ab].t, list[ab].a); renderAbilities(true); } }
}
function goPressed() {
  initAudio();
  if (!G || G.over) return;
  if (!G.running) { startRound(); }
  else { G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 3 : 1; sfx.click(); }
  updateGo();
}
function updateGo() { const b = $('#go'); const ic = !G.running ? ICON.play : G.speed === 1 ? ICON.play : G.speed === 2 ? ICON.ff : ICON.ff3; b.innerHTML = ic + '<span class="gl">' + (!G.running ? 'Start' : G.speed + 'x') + '</span>'; b.className = 'go' + (G.running ? ' s' + G.speed : ' ready'); b.title = G.running ? 'Speed ' + G.speed + 'x (Space)' : 'Start round (Space)'; b.setAttribute('aria-label', G.running ? 'Game speed ' + G.speed + 'x. Tap to change' : 'Start round'); }
function syncAuto() { const a = $('#auto'); if (!a) return; a.classList.toggle('on', !!(G && G.auto)); a.setAttribute('aria-pressed', G && G.auto ? 'true' : 'false'); }
// ---------- inspector ----------
function select(t) { if (t !== selected) { sellArm = null; panelOpen = !!t && bigScreen(); } selected = t; trayAuto(); renderInspector(); }
function buy(p) { if (!selected) return; if (selected.def.hero) { if (p === 1) { heroLevelUp(selected); renderInspector(); } return; } if (upgrade(selected, p)) renderInspector(); else { const i = upgradeInfo(selected, p); if (i.state === 'poor') flashCash(); } }
function cycleMode(d) { if (selected.def.mortar) { lockPick = lockPick === selected ? null : selected; sfx.click(); renderInspector(); return; } if (selected.def.stance) { setStance(selected, selected.stance ? 0 : 1); sfx.click(); renderInspector(); return; } const n = selected.def.gun && !(selected.eff && selected.eff.autoAim) ? 2 : (selected.def.modes || MODES).length; selected.mode = (selected.mode + d + n) % n; sfx.click(); renderInspector(); }
function doSell() { if (!selected) return; sellArm = null; sell(selected); select(null); }
// On touch a first tap arms Sell and a second tap within 3 seconds confirms it.
function trySell() { if (!selected) return; if (!isTouchDevice() || (sellArm && sellArm.t === selected && Date.now() < sellArm.until)) { doSell(); return; } sellArm = { t: selected, until: Date.now() + 3000 }; sfx.click(); renderInspector(); setTimeout(() => { if (sellArm && Date.now() >= sellArm.until) { sellArm = null; renderInspector(); } }, 3100); }
let inspKey = '';
function inspSig() { if (!selected) return ''; const t = selected; return [panelOpen ? 1 : 0, sellArm && sellArm.t === t && Date.now() < sellArm.until ? 1 : 0, t.id, t.tiers.join(), !!t.paragon, JSON.stringify(paragonInfo(t) && [paragonInfo(t).ok, paragonInfo(t).has, paragonInfo(t).degree]), t.mode, t.camoPri, t.lvl, t.def.hero ? G.cash >= heroLevelCost(t) : 0, ...[0, 1, 2].map(p => upgradeInfo(t, p).state)].join('|'); }
function renderInspector() {
  const el = $('#insp'), qb = $('#qbar');
  if (!selected || !G.towers.includes(selected)) { selected = null; el.className = 'insp'; qb.className = ''; qb.innerHTML = ''; inspKey = ''; trayAuto(); return; }
  const t = selected, d = t.def;
  if (!panelOpen) { el.className = 'insp'; el.innerHTML = ''; inspKey = inspSig(); renderQuick(t); return; }
  qb.className = ''; qb.innerHTML = '';
  el.className = 'insp show ' + (t.x > W / 2 ? 'left' : 'right');
  let h = '<div class="ihead"><span class="ipor" style="background-image:url(assets/chars/' + d.sprite + '.png)"></span><div><div class="iname">' + d.name + '</div><div class="irole">' + d.role + '</div><div class="ipops">' + ICON.pop + '<b id="ipops">' + fmt(t.pops) + '</b> defeats <span class="idps">DPS <b id="idps">' + fmt(Math.round(t.dps || 0)) + '</b></span></div></div><button class="icol" aria-label="Collapse panel">' + ICON.down + '</button><button class="iclose" aria-label="Deselect tower">' + ICON.close + '</button></div>';
  h += '<div class="itarget"><button class="tprev" aria-label="Previous targeting">' + ICON.left + '</button><span>' + (d.pad || d.heli ? 'Flight: ' : d.stance ? 'Stance: ' : d.mortar ? 'Aim: ' : '') + (d.stance ? d.modes[t.stance || 0] : (d.modes || MODES)[t.mode % (d.modes || MODES).length]) + '<kbd>Tab</kbd></span><button class="tnext" aria-label="Next targeting">' + ICON.right + '</button>' + (t.eff && t.eff.camo ? '<button class="camop' + (t.camoPri ? ' on' : '') + '" title="Camo priority">' + ICON.eye + '</button>' : '') + '</div>';
  if (d.gun || d.heli || d.mortar) h += '<div class="glock"><button class="setlock' + (lockPick === t ? ' on' : '') + '">' + (lockPick === t ? (d.mortar ? 'Click the map to aim' : 'Click the map to lock') : (d.mortar ? 'Set Target' : 'Set Lock')) + '</button></div>';
  if (d.hero) {
    const need = HERO_XP(t.lvl), pct = t.lvl >= 20 ? 100 : Math.min(100, t.xp / need * 100);
    let lv = ''; for (let i = 0; i < 20; i++) lv += '<li class="' + (i < t.lvl ? 'got' : i === t.lvl ? 'next' : '') + '"><b>' + (i + 1) + '</b>' + d.perks[i] + '</li>';
    h += '<div class="hlvl"><b>Level ' + t.lvl + '</b><div class="xbar"><i style="width:' + pct + '%"></i></div>' + (t.lvl < 20 ? '<button class="ubtn ' + (G.cash >= heroLevelCost(t) ? 'ok' : 'poor') + ' hlup"><span class="un">Level ' + (t.lvl + 1) + ': ' + d.perks[t.lvl] + '</span><span class="uc">$' + fmt(heroLevelCost(t)) + '</span><kbd>.</kbd></button>' : '<div class="ubtn max"><span class="un">Max level</span></div>') + '<ol class="perks">' + lv + '</ol></div>';
  } else if (t.paragon) { h += '<div class="para"><div class="pbadge"><small>Degree</small>' + t.degree + '</div><div><b>' + d.paragon.name + '</b><small>Paragon / Tier 6</small><p>' + d.paragon.desc + '</p></div></div>'; } else for (let p = 0; p < 3; p++) {
    const inf = upgradeInfo(t, p), tier = t.tiers[p];
    let pips = ''; for (let i = 0; i < 5; i++) pips += '<i class="' + (i < tier ? 'on' : '') + '"></i>';
    let btn;
    if (inf.state === 'max') btn = '<div class="ubtn max"><span class="un">Path maxed</span><span class="uc">' + d.paths[p][4][0] + '</span></div>';
    else {
      const u = inf.u;
      btn = '<button class="ubtn ' + inf.state + '" data-p="' + p + '"><img src="assets/icons/' + u[2] + '.png" alt=""><span class="un">' + u[0] + '</span><span class="uc">' + (inf.state === 'locked' ? ICON.lock + 'Locked' : '$' + fmt(inf.cost)) + '</span><kbd>' + PKEYS[p] + '</kbd></button>';
    }
    h += '<div class="upath p' + p + '"><div class="pips">' + pips + '</div>' + btn + '</div>';
  }
  const pi = paragonInfo(t); if (pi) h += pi.ready ? '<button class="pbtn' + (pi.ok ? ' ok' : ' poor') + '"><b>Paragon Upgrade</b><span>' + pi.P.name + ' / Degree ' + pi.degree + '</span><em>' + (pi.cost ? '$' + fmt(pi.cost) : 'Free in Sandbox') + '</em></button>' : '<div class="pbtn wait"><b>Paragon: ' + pi.P.name + '</b><span>Needs a Tier 5 on: ' + ['Top', 'Middle', 'Bottom'].filter((_, i) => !pi.has[i]).join(', ') + '</span></div>';
  const armed = !!(sellArm && sellArm.t === t && Date.now() < sellArm.until);
  h += '<div class="ifoot">' + (G.chimps ? '<button class="sell off" disabled>No selling in CHIMPS</button>' : '<button class="sell' + (armed ? ' arm' : '') + '"><span>' + (armed ? 'Tap again to sell' : 'Sell') + '</span><b>$' + fmt(sellValue(t)) + '</b><kbd>Del</kbd></button>') + '<button class="itree" title="Upgrade tree">Tree</button></div>';
  el.innerHTML = h; inspKey = inspSig();
  el.querySelector('.iclose').onclick = () => select(null);
  el.querySelector('.tprev').onclick = () => cycleMode(-1); el.querySelector('.tnext').onclick = () => cycleMode(1);
  const cp = el.querySelector('.camop'); if (cp) cp.onclick = () => { t.camoPri = !t.camoPri; renderInspector(); };
  el.querySelector('.sell').onclick = trySell; el.querySelector('.icol').onclick = () => { panelOpen = false; trayAuto(); renderInspector(); };
  const pb = el.querySelector('.pbtn.ok'); if (pb) pb.onclick = () => { const np = makeParagon(t); if (np) select(np); };
  const sl = el.querySelector('.setlock'); if (sl) sl.onclick = () => { lockPick = t; renderInspector(); };
  el.querySelector('.itree').onclick = () => openTree(t.def.id, t);
  const hl = el.querySelector('.hlup'); if (hl) hl.onclick = () => { heroLevelUp(t); renderInspector(); };
  el.querySelectorAll('.ubtn[data-p]').forEach(b => {
    const p = +b.dataset.p; b.onclick = () => buy(p);
    b.onmouseenter = () => { const inf = upgradeInfo(t, p); if (!inf.u) return; const dl = deltaOf(t, p); G.previewRange = dl && dl.range ? { t, r: dl.range } : null; showTip(b, '<b>' + PATHNAMES[p] + ' Tier ' + inf.tier + ': ' + inf.u[0] + '</b>' + (dl ? '<div class="dstrip">' + dl.list.map(x => '<i>' + x + '</i>').join('') + '</div>' : '') + inf.u[3] + (inf.state === 'locked' ? '<em>Locked: a tower can use two paths, and only one of them can go past Tier 2.</em>' : '')); };
    b.onmouseleave = () => { hideTip(); if (G) G.previewRange = null; };
  });
}
const PATHS_ICON = '<svg viewBox="0 0 24 24"><path d="M12 21v-9M12 12L5 5M12 12l7-7M12 12V4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// The best next upgrade for the quick button: Paragon when ready, else the path already furthest along (cheapest on ties).
function quickUp(t) {
  const d = t.def;
  if (d.hero) { if (t.lvl >= 20) return null; const c = heroLevelCost(t); return { name: 'Level ' + (t.lvl + 1), cost: c, ok: G.cash >= c, act: () => { heroLevelUp(t); renderInspector(); } }; }
  const pi = paragonInfo(t);
  if (pi && pi.ready) return { tag: 'Paragon', name: pi.P.name, cost: pi.cost || 0, ok: pi.ok, act: () => { const np = makeParagon(t); if (np) select(np); } };
  if (t.paragon) return null;
  let best = null;
  for (let p = 0; p < 3; p++) { const i = upgradeInfo(t, p); if (i.state === 'max' || i.state === 'locked' || !i.u) continue; const c = { p, name: i.u[0], cost: i.cost, ok: i.state === 'ok', tier: t.tiers[p] }; if (!best || c.tier > best.tier || (c.tier === best.tier && c.cost < best.cost)) best = c; }
  if (best) { const p = best.p; best.act = () => { if (!upgrade(t, p)) flashCash(); else renderInspector(); }; }
  return best;
}
function renderQuick(t) {
  const qb = $('#qbar'), u = quickUp(t), armed = !!(sellArm && sellArm.t === t && Date.now() < sellArm.until);
  let h = '';
  if (u) h += '<button class="qb up ' + (u.ok ? 'ok' : 'poor') + '" data-a="up"><span class="ql">' + (u.tag || 'Upgrade') + '</span><span class="qn">' + u.name + '</span><b class="qc">' + (u.cost ? '$' + fmt(u.cost) : 'Free') + '</b></button>';
  else h += '<div class="qb max"><span class="ql">Fully upgraded</span></div>';
  if (!G.chimps) h += '<button class="qb sell' + (armed ? ' arm' : '') + '" data-a="sell"><span class="ql">' + (armed ? 'Tap again' : 'Sell') + '</span><b class="qc">$' + fmt(sellValue(t)) + '</b></button>';
  h += '<button class="qb more" data-a="more" aria-label="Upgrade paths and targeting">' + PATHS_ICON + '</button>';
  qb.innerHTML = h; qb.className = 'show'; qb._u = u;
  qb.querySelectorAll('button').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'up') { if (qb._u && qb._u.ok) qb._u.act(); else { sfx.deny(); flashCash(); } }
    else if (a === 'sell') trySell();
    else if (a === 'more') { panelOpen = true; sfx.click(); trayAuto(); renderInspector(); }
  });
}
function showTip(anchor, html) { const tp = $('#tip'); tp.innerHTML = html; tp.classList.add('show'); const r = anchor.getBoundingClientRect(); const tw = tp.offsetWidth; let x = r.left - tw - 10; if (x < 8) x = r.right + 10; if (x + tw > innerWidth - 8) x = Math.max(8, innerWidth - tw - 8); tp.style.left = x + 'px'; tp.style.top = Math.max(8, Math.min(innerHeight - tp.offsetHeight - 8, r.top)) + 'px'; }
function hideTip() { $('#tip').classList.remove('show'); }
// ---------- abilities ----------
function abilityList() { const out = []; if (!G) return out; for (const t of G.towers) for (const a of abilitiesOf(t)) out.push({ t, a }); return out; }
let abKey = '';
function renderAbilities(force) {
  const list = abilityList(); const key = list.map(x => x.t.id + x.a.id).join();
  const bar = $('#abil');
  if (key !== abKey || force) {
    abKey = key; bar.innerHTML = '';
    list.forEach((x, i) => { const b = document.createElement('button'); b.className = 'ab'; b.title = x.a.name + ' (' + x.t.def.name + ')'; b.innerHTML = '<img src="assets/icons/' + (ABIL_ICON[x.a.id] || x.a.icon) + '.png" alt=""><span class="sw"></span><span class="cdn"></span><kbd>' + 'QWERTYUIOP'[i] + '</kbd><span class="al">' + x.a.name + '</span>'; b.onclick = () => { useAbility(x.t, x.a); }; bar.appendChild(b); });
  }
  const btns = bar.children;
  list.forEach((x, i) => { const b = btns[i]; if (!b) return; const cd = Math.max(0, x.t.acd[x.a.id] || 0); const f = cd / x.a.cd; b.style.setProperty('--cd', (f * 360) + 'deg'); b.classList.toggle('ready', cd <= 0); const cn = b.querySelector('.cdn'); const txt = cd > 0 ? String(Math.ceil(cd)) : ''; if (cn.textContent !== txt) cn.textContent = txt; b.classList.toggle('active', (x.t.aact[x.a.id] || 0) > 0); });
}
// ---------- title / menus ----------
function buildTitle() {
  const el = $('#title');
  el.innerHTML = '<div class="tbox"><div class="logo"><h1><span>AIRRON’S</span><em>STAND</em></h1></div><p class="sub">Place heroes. Pick upgrade paths. Hold the ruins of Airron’s Fall. Stand against every wave.</p><div class="maps"></div><div class="modes"><div class="daily" id="daily"></div><div class="odyssey" id="odyssey"></div></div><h3 class="sect">Choose your hero</h3><div class="tbtns"><button class="mastbtn" id="mastBtn">Mastery <b id="mastPts"></b></button><button class="mastbtn treebtn" id="treeBtn">Towers</button><button class="mastbtn achbtn" id="achBtn">Achievements <b id="achN"></b></button><button class="mastbtn guidebtn" id="guideBtn">Field Guide</button><button class="mastbtn setbtn" id="setTBtn">Settings</button></div><div class="heroes"></div><div class="diffs"></div><div class="bpick" id="bossPick"><span>Boss</span><button data-b="dread">Dreadblimp</button><button data-b="vortex">Vortex <small>Storm Overlord</small></button><button data-b="phantom">Phantom <small>Shadow Boss</small></button></div><div class="playrow"><button class="big alt" id="contBtn"></button><button class="big" id="playBtn">' + ICON.play + ' New game</button></div><p class="foot"><a href="/games/">Back to Games Planet</a></p></div>';
  const mbox = el.querySelector('.maps');
  MAPS.forEach((m, i) => {
    const b = document.createElement('button'); b.className = 'mcard' + (i === mapPick ? ' on' : '');
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; b.appendChild(c);
    b.insertAdjacentHTML('beforeend', '<span class="mt ' + m.tier.toLowerCase() + '">' + m.tier + '</span><span class="medals" data-m="' + i + '"></span><b>' + m.name + '</b><small>' + m.blurb + '</small>');
    b.onclick = () => { mapPick = i; sfx.click(); mbox.querySelectorAll('.mcard').forEach((x, j) => x.classList.toggle('on', j === i)); updateCont(); };
    mbox.appendChild(b);
    requestAnimationFrame(() => c.getContext('2d').drawImage(drawMapBg(m, 640, 360), 0, 0, 320, 180));
  });
  const dbox = el.querySelector('.diffs');
  for (const k of Object.keys(DIFFS)) { const b = document.createElement('button'); b.className = 'dbtn ' + k + (k === diffPick ? ' on' : ''); b.innerHTML = '<b>' + DIFFS[k].name + '</b><small>' + (DIFFS[k].impop ? '1 life, 1.2x prices' : DIFFS[k].apop ? 'Nonstop rounds' : DIFFS[k].defl ? 'R31, $20k, no income' : DIFFS[k].half ? 'Half defeat and round cash' : DIFFS[k].dbl ? '2x blimp HP' : DIFFS[k].sandbox ? 'Free build' : DIFFS[k].chimps ? '1 life, no selling' : DIFFS[k].boss ? '120 rounds, 5 bosses' : DIFFS[k].rounds + ' rounds') + '</small>'; b.onclick = () => { diffPick = k; sfx.click(); dbox.querySelectorAll('.dbtn').forEach(x => x.classList.toggle('on', x === b)); updateCont(); }; dbox.appendChild(b); }
  const hbox = el.querySelector('.heroes');
  for (const h of HEROES) { const b = document.createElement('button'); b.className = 'hcard' + (h.id === heroPick ? ' on' : ''); b.dataset.id = h.id; b.title = h.desc; b.dataset.tip = h.desc; b.innerHTML = '<span class="por" style="background-image:url(assets/chars/' + h.sprite + '.png)"></span><b>' + h.name + '</b><small>' + h.role + '</small><em>' + h.desc + '</em>'; b.onclick = () => { heroPick = h.id; try { localStorage.setItem('pf-hero', h.id); } catch (e) {} sfx.click(); hbox.querySelectorAll('.hcard').forEach(x => x.classList.toggle('on', x === b)); }; hbox.appendChild(b); }
  el.querySelectorAll('#bossPick button').forEach(b => { b.classList.toggle('on', b.dataset.b === bossPick); b.onclick = () => { bossPick = b.dataset.b; try { localStorage.setItem('pf-boss', bossPick); } catch (e) {} sfx.click(); el.querySelectorAll('#bossPick button').forEach(x => x.classList.toggle('on', x === b)); }; });
  renderDaily();
  el.querySelector('#playBtn').onclick = () => { initAudio(); startGame(mapPick, diffPick); };
  el.querySelector('#mastBtn').onclick = () => openMastery();
  el.querySelector('#achBtn').onclick = () => openAch(); el.querySelector('#guideBtn').onclick = () => openGuide(); el.querySelector('#setTBtn').onclick = () => openSettings(); renderOdy();
  el.querySelector('#treeBtn').onclick = () => openTree(TOWERS[0].id);
  refreshTitle();
  el.querySelector('#contBtn').onclick = () => { const sv = readSave(mapPick, diffPick); if (sv) { initAudio(); startGame(mapPick, diffPick, sv); } };
  updateCont();
  initCamp(el, { openTree, openMastery, openAch, openCareer, openGuide, openSettings, refreshTitle, sfx, isMuted, setMuted, getVolume, initAudio });
  el.classList.add('show');
}
export function refreshTitle() {
  const md = loadMedals();
  document.querySelectorAll('.medals').forEach(el => { const m = md[el.dataset.m] || {}; el.innerHTML = [['easy', 'E'], ['medium', 'M'], ['hard', 'H'], ['elite', 'X'], ['chimps', 'C'], ['impop', 'I'], ['boss', 'B'], ['halfcash', '$'], ['dblhp', '2x'], ['apop', 'A'], ['deflation', 'D']].map(([k, l]) => '<i class="md ' + k + (m[k] ? ' got' : '') + '" title="' + DIFFS[k].name + (m[k] ? ' cleared' : '') + '">' + l + '</i>').join(''); const card = el.closest('.mcard'); const gold = ['easy', 'medium', 'hard', 'elite'].every(k => m[k]); if (card) { card.classList.toggle('gold', gold && !m.chimps); card.classList.toggle('black', gold && !!m.chimps); } });
  const p = document.querySelector('#mastPts'); if (p) p.textContent = loadM().points + ' pts';
}
function openMastery() {
  const el = $('#mastery'); const d = loadM();
  let h = '<div class="tbox mast"><h2>Mastery</h2><p class="pts">Points: <b>' + d.points + '</b> <small>Earn 1 every 10 rounds cleared and 1 to 4 for each win (Easy to Elite).</small></p><div class="mcols">';
  for (const [c, name] of COLS) { h += '<div class="mcol ' + c + '"><h3>' + name + '</h3>'; for (const p of PERKS.filter(x => x.col === c)) { const own = d.owned[p.id], lock = p.req && !d.owned[p.req]; h += '<button class="perk' + (own ? ' own' : lock ? ' lock' : d.points >= p.cost ? ' can' : '') + '" data-id="' + p.id + '"><b>' + p.name + '</b><span>' + p.desc + '</span><em>' + (own ? 'Unlocked' : lock ? 'Needs ' + PERKS.find(x => x.id === p.req).name : p.cost + ' pt' + (p.cost > 1 ? 's' : '')) + '</em></button>'; } h += '</div>'; }
  h += '</div><div class="playrow"><button class="big alt" id="mReset">Reset points</button><button class="big" id="mClose">Done</button></div></div>';
  el.innerHTML = h; el.classList.add('show');
  el.querySelectorAll('.perk').forEach(b => b.onclick = () => { if (buyPerk(b.dataset.id)) { sfx.upgrade(); openMastery(); } else sfx.deny(); });
  el.querySelector('#mReset').onclick = () => { resetM(); openMastery(); };
  el.querySelector('#mClose').onclick = () => { el.classList.remove('show'); refreshTitle(); };
}
function buildSandbox() {
  const el = $('#sandbox');
  if (!G || !G.sandbox) { el.className = ''; el.innerHTML = ''; return; }
  const types = Object.keys(BT);
  el.className = 'show';
  el.innerHTML = '<button class="sbtog" id="sbTog">Sandbox</button><div class="sbbody"><select id="sbType">' + types.map(t => '<option value="' + t + '"' + (t === 'moab' ? ' selected' : '') + '>' + GNM(t) + '</option>').join('') + '</select><label><input type="checkbox" id="sbCamo">Camo</label><label><input type="checkbox" id="sbRegrow">Regrow</label><label><input type="checkbox" id="sbFort">Fortified</label>' + [1, 10, 50].map(n => '<button class="sbn" data-n="' + n + '">+' + n + '</button>').join('') + '<button id="sbBoss" class="sbboss">Boss Tier I</button><button id="sbVortex" class="sbboss vtx">Vortex Tier I</button><button id="sbPhantom" class="sbboss phm">Phantom Tier I</button><button id="sbClear">Clear</button><button id="sbPops">Reset defeats</button><button id="sbCd">Reset cooldowns</button></div>';
  el.querySelector('#sbTog').onclick = () => el.classList.toggle('min');
  el.querySelectorAll('.sbn').forEach(b => b.onclick = () => { initAudio(); sandboxSpawn(el.querySelector('#sbType').value, +b.dataset.n, { camo: el.querySelector('#sbCamo').checked, regrow: el.querySelector('#sbRegrow').checked, fort: el.querySelector('#sbFort').checked }); });
  el.querySelector('#sbVortex').onclick = () => { initAudio(); sandboxSpawn('boss', 1, { bossTier: 1, vortex: true }); };
  el.querySelector('#sbPhantom').onclick = () => { initAudio(); sandboxSpawn('boss', 1, { bossTier: 1, phantom: true }); };
  el.querySelector('#sbClear').onclick = () => sandboxClear();
  el.querySelector('#sbBoss').onclick = () => { initAudio(); sandboxSpawn('boss', 1, { bossTier: 1 }); };
  el.querySelector('#sbPops').onclick = () => { G.pops = 0; for (const t of G.towers) t.pops = 0; };
  el.querySelector('#sbCd').onclick = () => sandboxResetCds();
}
const DTN = { sharp: 'Sharp', blast: 'Explosive', cold: 'Cold', magic: 'Energy', normal: 'Normal', coldplus: 'Cold' };
let treeT = null, treeWasPaused = false;
function openTree(id, t) {
  const el = $('#tree');
  if (!el.classList.contains('show')) { treeT = t || null; treeWasPaused = !!(G && G.paused); }
  const d = ALL.find(x => x.id === id) || TOWERS[0];
  t = treeT && treeT.def.id === d.id ? treeT : null;
  const pr = (c) => '$' + fmt(G ? price(c) : c);
  let list = '';
  for (const x of ALL) list += '<button class="tl' + (x.id === d.id ? ' on' : '') + (x.hero ? ' hero' : '') + (x.paragon ? ' par' : '') + '" data-id="' + x.id + '"><span class="por" style="background-image:url(assets/chars/' + x.sprite + '.png)"></span><b>' + x.name + '</b><small>' + x.role + '</small></button>';
  const b = d.base || {};
  const stat = (k, v) => '<div><small>' + k + '</small><b>' + v + '</b></div>';
  let st = d.cost ? stat('Cost', pr(d.cost)) : '';
  if (b.range) st += stat('Range', b.range >= 1000 ? 'Global' : b.range);
  if (b.rate) st += stat('Attacks / s', (1 / b.rate).toFixed(b.rate < 0.5 ? 1 : 2));
  if (b.dmg !== undefined && b.kind !== 'farm' && b.kind !== 'support') st += stat('Damage', b.dmg);
  if (b.pierce) st += stat('Pierce', b.pierce + ((b.count || 1) > 1 ? ' x' + b.count : ''));
  if (b.dtype) st += stat('Type', DTN[b.dtype] || b.dtype);
  if (b.kind) st += stat('Camo', b.camo ? 'Yes' : 'No');
  let body;
  if (d.hero) body = '<ol class="tperks">' + d.perks.map((p, i) => '<li class="' + (t && i < t.lvl ? 'own' : '') + '"><b>' + (i + 1) + '</b>' + p + '</li>').join('') + '</ol>';
  else {
    body = '<div class="tpaths">';
    for (let p = 0; p < 3; p++) {
      body += '<div class="tpath p' + p + '"><h4>' + PATHNAMES[p] + ' path</h4>';
      d.paths[p].forEach((u, i) => {
        const k = i + 1; let cls = '';
        if (t) { const others = [0, 1, 2].filter(q => q !== p); if (t.paragon || t.tiers[p] >= k) cls = 'own'; else if ((k > 2 && others.some(q => t.tiers[q] > 2)) || (t.tiers[p] === 0 && others.every(q => t.tiers[q] > 0))) cls = 'lock'; else if (t.tiers[p] === i) cls = 'next'; }
        body += '<div class="tu ' + cls + '"><img src="assets/icons/' + u[2] + '.png" alt=""><div><small>Tier ' + k + (cls === 'own' ? ' / Owned' : cls === 'lock' ? ' / Locked' : cls === 'next' ? ' / Next' : '') + '</small><b>' + u[0] + '</b><span>' + u[3] + '</span></div><em>' + pr(u[1]) + '</em></div>';
      });
      body += '</div>';
    }
    body += '</div>';
    if (d.paragon) { const P = d.paragon, own = t && t.paragon; body += '<div class="tpara' + (own ? ' own' : '') + '"><img src="assets/icons/' + P.icon + '.png" alt=""><div><small>Paragon / Tier 6' + (own ? ' / Owned / Degree ' + t.degree : '') + '</small><b>' + P.name + '</b><span>' + P.desc + '</span><span class="req">Needs a Tier 5 on every path on the map at once. Fusing absorbs every ' + d.name + '. Degree 1 to 100 comes from their defeats, extra tiers and cash invested.</span></div><em>' + pr(P.cost) + '</em></div>'; }
  }
  el.innerHTML = '<div class="tbox tree"><div class="tlist">' + list + '</div><div class="tmain"><div class="thead"><span class="tpor" style="background-image:url(assets/chars/' + d.sprite + '.png)"></span><div class="tinfo"><h2>' + d.name + '</h2><p class="trole">' + d.role + (d.hero ? ' / Hero' : '') + (t ? ' / Your tower: ' + (t.paragon ? 'Paragon, Degree ' + t.degree : t.def.hero ? 'Level ' + t.lvl : t.tiers.join('-')) : '') + '</p><p class="tdesc">' + d.desc + '</p></div><button class="big tclose">Close</button></div><div class="tstats">' + st + '</div>' + body + '</div></div>';
  el.classList.add('show'); if (G) G.paused = true;
  el.querySelectorAll('.tl').forEach(x => x.onclick = () => { sfx.click(); openTree(x.dataset.id); });
  el.querySelector('.tclose').onclick = () => { el.classList.remove('show'); if (G) G.paused = treeWasPaused; treeT = null; };
}
function bossBar() {
  let el = $('#bossbar'); const b = G.boss && !G.boss.dead && G.bloons.includes(G.boss) ? G.boss : null;
  if (!el) { el = document.createElement('div'); el.id = 'bossbar'; $('#wrap').appendChild(el); el.innerHTML = '<div class="bbn"><b>Dreadblimp</b><span class="bbt"></span><span class="bbhp"></span></div><div class="bbbar"><i></i>' + [75, 50, 25].map(p => '<em style="left:' + p + '%"><svg viewBox=\"0 0 24 24\"><path d=\"M12 2C6.5 2 3 5.6 3 10c0 2.6 1.2 4.3 3 5.4V19h2.5v-2h2v2h3v-2h2v2H18v-3.6c1.8-1.1 3-2.8 3-5.4 0-4.4-3.5-8-9-8z\" fill=\"currentColor\" stroke=\"#000\" stroke-width=\"1.2\"/><circle cx=\"8.5\" cy=\"10.5\" r=\"2.2\" fill=\"#000\"/><circle cx=\"15.5\" cy=\"10.5\" r=\"2.2\" fill=\"#000\"/></svg></em>').join('') + '</div>'; }
  el.classList.toggle('show', !!b); if (!b) return;
  el.querySelector('.bbn b').textContent = b.vortex ? 'Vortex' : b.phantom ? 'Phantom' : 'Dreadblimp'; el.classList.toggle('vortex', !!b.vortex); el.classList.toggle('phantom', !!b.phantom); el.querySelector('.bbt').textContent = 'Tier ' + ROMAN[b.bossTier - 1]; el.querySelector('.bbhp').textContent = fmt(Math.max(0, Math.ceil(b.hp))) + ' / ' + fmt(b.maxhp);
  el.querySelector('i').style.width = Math.max(0, b.hp / b.maxhp * 100) + '%'; el.querySelectorAll('em').forEach((e, i) => e.classList.toggle('hit', b.skulls > i));
}
function showQtip(fresh) { let q = $('#qtip'); if (q) q.remove(); let seen = false; try { seen = !!localStorage.getItem('pf-qtip'); } catch (e) {} if (!fresh || seen) return; q = document.createElement('div'); q.id = 'qtip'; q.innerHTML = '<span>Drag a tower from the tray onto the map, then press Start</span><button aria-label="Dismiss tip">Got it</button>'; $('#wrap').appendChild(q); q.querySelector('button').onclick = hideQtip; }
function hideQtip() { const q = $('#qtip'); if (q) q.remove(); try { localStorage.setItem('pf-qtip', '1'); } catch (e) {} }
function updateCont() { const bp = document.querySelector('#bossPick'); if (bp) bp.style.display = diffPick === 'boss' ? '' : 'none'; const b = document.querySelector('#contBtn'); if (!b) return; const sv = readSave(mapPick, diffPick); b.style.display = sv ? '' : 'none'; if (sv) { const h = HEROES.find(x => x.id === sv.heroId); b.innerHTML = 'Continue saved run <small>Round ' + sv.round + ' / ' + (h ? h.name : '') + '</small>'; } }
export function startGame(mi, diff, save) {
  if (save) loadGame(save); else newGame(mi, diff, heroPick); G.bossKind = bossPick; applyCos(); noteMap(mi); G.showNums = showNums; buildShop(); buildSandbox(); startMusic(G.map && G.map.id); placing = null; selected = null; pending = null; dragState = null; sellArm = null; panelOpen = false; trayRestore = false; hideConfirm(); setTray(true); abKey = '-'; $('#abil').innerHTML = ''; buildPowers(); renderInspector(); abKey = '';
  $('#title').classList.remove('show'); $('#end').classList.remove('show'); $('#menu').classList.remove('show');
  syncAuto(); updateGo(); fit(); sfx.start(); showQtip(!save); autoFullscreen();
}
function openMenu() {
  if (!G) return; G.paused = true; const m = $('#menu');
  m.innerHTML = '<div class="tbox small"><h2>Paused</h2><label class="set">Volume<input type="range" id="sVol" min="0" max="1" step="0.05" value="' + getVolume() + '"></label><label class="set">Auto-start rounds<input type="checkbox" id="sAuto"' + (G.auto ? ' checked' : '') + '></label><label class="set">Music<input type="checkbox" id="sMusic"' + (isMusicOn() ? ' checked' : '') + '></label><label class="set">Show cash numbers<input type="checkbox" id="sNums"' + (showNums ? ' checked' : '') + '></label><button class="big" id="mResume">' + ICON.play + ' Resume</button><button class="big alt" id="mRestart">Restart</button><button class="big alt" id="mHome">Map select</button></div>';
  m.classList.add('show');
  m.querySelector('#sVol').oninput = (e) => setVolume(+e.target.value);
  m.querySelector('#sMusic').onchange = (e) => { setMusic(e.target.checked); musicIcon(); };
  m.querySelector('#sAuto').onchange = (e) => { G.auto = e.target.checked; syncAuto(); };
  m.querySelector('#sNums').onchange = (e) => { showNums = e.target.checked; G.showNums = showNums; try { localStorage.setItem('pf-nums', showNums ? '1' : '0'); } catch (er) {} };
  m.querySelector('#mResume').onclick = () => { G.paused = false; m.classList.remove('show'); };
  m.querySelector('#mRestart').onclick = () => startGame(G.mapIdx, G.diff);
  m.querySelector('#mHome').onclick = () => { m.classList.remove('show'); G.paused = false; updateCont(); refreshTitle(); $('#title').classList.add('show'); startMusic('title'); };
}
function showEnd() {
  const e = $('#end'); if (e.classList.contains('show')) return;
  let mvp = null; for (const t of G.towers) if (!mvp || t.pops > mvp.pops) mvp = t;
  const mv = mvp ? '<div class="mvp"><span class="por" style="background-image:url(assets/chars/' + mvp.def.sprite + '.png)"></span><div><small>MVP</small><b>' + mvp.def.name + '</b><span>' + mvp.def.role + ' / ' + mvp.tiers.join('-') + '</span><span class="mp">' + fmt(mvp.pops) + ' defeats</span></div></div>' : '';
  const stats = '<div class="sum"><div><small>Total defeats</small><b>' + fmt(G.pops) + '</b></div><div><small>Rounds cleared</small><b>' + fmt(G.roundsCleared || 0) + '</b></div><div><small>Cash earned</small><b>$' + fmt(G.cashEarned) + '</b></div></div>';
  const dl = G.towers.slice().sort((a, b) => b.pops - a.pops); const tot = dl.reduce((n, t) => n + t.pops, 0) || 1, top = dl.length ? Math.max(1, dl[0].pops) : 1;
  const chart = dl.length ? '<div class="dchart"><h3>Damage Breakdown</h3>' + dl.map(t => '<div class="dbr"><span class="por" style="background-image:url(assets/chars/' + t.def.sprite + '.png)"></span><div class="dbm"><div class="dbt"><b>' + t.def.name + '</b><em class="' + (t.paragon ? 'pg' : t.def.hero ? 'hr' : '') + '">' + (t.paragon ? 'Paragon D' + t.degree : t.def.hero ? 'Lv ' + t.lvl : t.tiers.join('-')) + '</em><span>' + fmt(t.pops) + ' <small>' + (Math.round(t.pops / tot * 1000) / 10) + '%</small></span></div><div class="dbb"><i style="width:' + Math.max(1.5, t.pops / top * 100).toFixed(1) + '%"></i></div></div></div>').join('') + '</div>' : '';
  e.innerHTML = '<div class="tbox small ' + (G.won ? 'win' : 'lose') + '"><h2>' + (G.won ? 'Victory' : 'Defeat') + '</h2><p>' + G.map.name + ' / ' + DIFFS[G.diff].name + '</p>' + stats + (G.pointsEarned ? '<p class="earned">+' + G.pointsEarned + ' Mastery point' + (G.pointsEarned > 1 ? 's' : '') + '</p>' : '') + mv + chart + (G.odysseyDone ? '<p class="earned">Odyssey Trophy earned</p>' : '') + (G.won && G.odyssey && G.odyssey.stage < 2 ? '<button class="big" id="eNext">Next Stage</button>' : G.won ? '<button class="big" id="eFree">Freeplay</button>' : '<button class="big" id="eRetry">Retry</button>') + '<button class="big alt" id="eHome">Map select</button></div>';
  e.classList.add('show');
  checkAch(); const nx = e.querySelector('#eNext'); if (nx) nx.onclick = () => nextStage();
  const f = e.querySelector('#eFree'); if (f) f.onclick = () => { G.over = false; G.won = false; G.freeplay = true; e.classList.remove('show'); saveGame(); updateGo(); };
  const r = e.querySelector('#eRetry'); if (r) r.onclick = () => startGame(G.mapIdx, G.diff);
  e.querySelector('#eHome').onclick = () => { e.classList.remove('show'); updateCont(); refreshTitle(); $('#title').classList.add('show'); startMusic('title'); };
}
// ---------- loop ----------
let lastT = 0, acc = 0, hudT = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (ts - lastT) / 1000 || 0); lastT = ts;
  if (G && !G.paused && !G.over) { acc += dt * (G.running ? G.speed : 1); let n = 0; while (acc >= STEP && n < 12) { snapBloons(G); step(STEP); acc -= STEP; n++; } if (n >= 12) acc = 0; setAlpha(acc / STEP); }
  if (G) { draw(); if (G.events.length) { for (const ev of G.events) if (ev.type === 'roundEnd' || ev.type === 'roundStart') updateGo(); G.events.length = 0; } hudT -= dt; if (hudT <= 0) { hud(); hudT = 0.1; } achT -= dt; if (achT <= 0) { achT = 1; checkAch(); } renderAbilities(); if (G.over) showEnd(); }
}
function hud() {
  layoutTick(); refreshConfirm();
  $('#lives').textContent = fmt(G.lives);
  bossBar();
  if (G.round > 0 && G.towers.length && $('#qtip')) hideQtip();
  const sh = $('#shieldStat'); sh.style.display = G.shieldMax ? '' : 'none'; if (G.shieldMax) $('#shield').textContent = G.shield; $('#cashv').textContent = fmt(G.cash);
  $('#round').textContent = G.sandbox ? 'Sandbox' : G.round + (G.freeplay ? '' : ' / ' + G.maxRound);
  { const rs = document.querySelector('.stat.round'); let pb = rs && rs.querySelector('.rprog'); if (rs && !pb) { rs.insertAdjacentHTML('beforeend', '<i class="rprog"><b></b></i>'); pb = rs.querySelector('.rprog'); } if (pb) { if (G.running && G._rr !== G.round) { G._rr = G.round; G._rt = G.spawns.length + G.bloons.length + 1; } const left = G.spawns.length + G.bloons.length; const pr = G.running ? Math.max(0, Math.min(1, 1 - left / Math.max(1, G._rt || 1))) : (G.round ? 1 : 0); G.roundProg = pr; pb.firstChild.style.width = Math.round(pr * 100) + '%'; } }
  document.querySelectorAll('.tcard').forEach(c => { const d = ALL.find(x => x.id === c.dataset.id); const cost = price(d.cost); c.querySelector('.tc').textContent = '$' + fmt(cost); c.classList.toggle('poor', G.cash < cost || (d.hero && G.towers.some(t => t.def.hero))); });
  if (selected) { if (inspSig() !== inspKey) renderInspector(); else { const p = $('#ipops'); if (p) p.textContent = fmt(selected.pops); const dp = $('#idps'); if (dp) dp.textContent = fmt(Math.round(selected.dps || 0)); } }
}
function draw() {
  const g = ctx, K = view.dpr; g.setTransform(K, 0, 0, K, 0, 0); paintMargins(g); g.save(); g.setTransform(K * view.scale, 0, 0, K * view.scale, K * view.ox, K * view.oy); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  G.lowFx = SET.fx === 'reduced'; jLow(G.lowFx); const jdt = jFrame(G.paused || G.over); scanFx(G); { const so = shakeOffset(G, jdt, G.lowFx); if (so[0] || so[1]) g.translate(so[0], so[1]); }
  { const bw = bgWidth(); g.drawImage(drawMapBg(G.map, bw, Math.round(bw * H / W)), 0, 0, W, H); }
  drawPortals14(g, G, performance.now() / 1000);
  // water shimmer
  const tm = performance.now() / 1000;
  for (const o of G.map.obstacles) if (o.k === 'water') { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(o.c[0], o.c[1], (o.c[2] * 0.3 + ((tm * 14 + i * o.c[2] * 0.35) % (o.c[2] * 0.65))), 0, 7); g.stroke(); } }
  if (G.towers.some(t => t.base.forest)) drawVines(g, G, tm);
  for (const c of G.craters || []) drawCrater(g, c);
  for (const f of G.fields) drawField(g, f);
  // support light
  for (const t of G.towers) if (t.base.kind === 'support') { g.fillStyle = 'rgba(255,230,140,.07)'; g.beginPath(); g.arc(t.x, t.y, t.base.range, 0, 7); g.fill(); }
  if (SET.ranges) { g.save(); g.setLineDash([8, 6]); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.4)'; g.fillStyle = 'rgba(255,255,255,.035)'; for (const t of G.towers) if (t !== selected && t.eff && t.eff.range < 1000) { const hx = t.eff.kind === 'heli' && t.hx !== undefined, cx = hx ? t.hx : t.x, cy = hx ? t.hy : t.y; g.beginPath(); g.arc(cx, cy, t.eff.range, 0, 7); g.fill(); g.stroke(); G.rangeRings = (G.rangeRings || 0) + 1; } g.restore(); }
  if (selected && selected.base.range < 1000) rangeCircle(g, selected.x, selected.y, selected.eff ? selected.eff.range : selected.base.range, true);
  drawRemovables(g, G, tm, hover); halos14(g, G, tm); drawTotems(g, G, tm);
  const bl = G.bloons.slice().sort((a, b) => (a.type in { moab: 1, bfb: 1, zomg: 1, ddt: 1, bad: 1 }) - (b.type in { moab: 1, bfb: 1, zomg: 1, ddt: 1, bad: 1 }));
  for (const b of bl) { drawBloon(g, b); if (SYM.on) drawSym(g, b); }
  const tw = G.towers.slice().sort((a, b) => a.y - b.y);
  for (const t of tw) { if (t.def.waterOnly) drawHull(g, t, tm); if (t.def.pad) drawPad(g, t, tm); if (t.def.heli) drawHelipad(g, t, tm); if (t.def.stance) drawStance(g, t, tm, G.time); if (t.def.mortar) drawCarriage(g, t, tm); if (t.paragon) drawParagonAura(g, t, tm); { const KD = t.def.schema ? kindFor(t) : null; if (KD && KD.drawUnder) KD.drawUnder(t, g, tm, kctx); drawTower(g, t, t === selected, tm); if (KD && KD.draw) KD.draw(t, g, tm, kctx); } if (t.def.gun) drawGun(g, t, tm); if (t.overclock > G.time || t.ubStacks || t.selfStacks) drawBoost(g, t, tm, G.time); if (t.stunT > G.time) drawShock(g, t, tm); if (t.jamT > G.time) drawShock(g, t, tm, '#c58cff'); if (t.paragon) drawParagon(g, t, tm, G.time); if (t.eff && t.eff.drones) drawDrones(g, t, G.time); }
  drawAmbient(g, G.map, tm); ambient14(g, G.map, tm, G.lowFx);
  drawBeasts(g, G, tm); drawGuards(g, G, tm);
  for (const t of G.towers) if (t.eff && t.eff.kind === 'ace' && t.ax !== undefined) drawAce(g, t, tm); for (const t of G.towers) if (t.eff && t.eff.kind === 'heli') drawHeli(g, t, tm, t === selected); drawMarines(g, G, tm); drawShells(g, G, tm, selected); drawBeams(g, G, tm, selected); drawSentries(g, G, tm); if (selected && G.previewRange && G.previewRange.t === selected) previewRing(g, selected, G.previewRange.r); for (const t of G.towers) if (t.eff && t.eff.planes) for (let i = 0; i < t.eff.planes.n; i++) { const q = planePos(t, i, t.eff.planes.n), q2 = planePos(t, i, t.eff.planes.n, 0.05); drawPlane(g, q[0], q[1], Math.atan2(q2[1] - q[1], q2[0] - q[0]), !!t.eff.planes.missile); }
  if (G.boostT > G.time || G.overdrive > G.time) { const a = 0.35 + 0.2 * Math.sin(tm * 8); g.strokeStyle = 'rgba(255,210,60,' + a + ')'; g.lineWidth = 12; g.strokeRect(6, 6, 1268, 708); }
  if (G.timeStop > G.time) { g.fillStyle = 'rgba(90,160,255,' + (0.13 + 0.04 * Math.sin(tm * 6)) + ')'; g.fillRect(0, 0, 1280, 720); }
  for (const c of G.coins) drawCoin(g, c, tm);
  for (const p of G.projs) { drawProj(g, p); if (COS.star) drawStar(g, p, tm); }
  for (const p of G.phoenixes) drawPhoenix(g, p, tm);
  if (SET.fx === 'reduced') { const n0 = G.fx.length; G.fx = G.fx.filter(f => !LOWFX.has(f.k)); G.fxTrimmed = (G.fxTrimmed || 0) + n0 - G.fx.length; }
  for (const f of G.fx) if (G.showNums || (f.k !== 'text' && f.k !== 'callout')) drawFx(g, f);
  drawParticles(g);
  drawGhost(g, tm);
  if (powerPick && powerPick !== 'time' && hover) { const ok = onTrack(hover[0], hover[1]); g.strokeStyle = ok ? '#7df1ff' : '#ff5a5a'; g.lineWidth = 3; g.beginPath(); g.arc(hover[0], hover[1], 22, 0, 7); g.stroke(); }
  { let lb = null; for (const f of G.fx) if (f.k === 'banner') lb = f; for (const f of G.fx) if (f.k !== 'banner' || f === lb) drawOverlayFx(g, f); }
  g.restore(); updateOverlays();
}
function rangeCircle(g, x, y, r, ok) { g.fillStyle = ok ? 'rgba(255,255,255,.16)' : 'rgba(255,40,40,.22)'; g.strokeStyle = ok ? 'rgba(255,255,255,.7)' : 'rgba(255,60,60,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, Math.min(r, 1500), 0, 7); g.fill(); g.stroke(); }
// ---------- powers ----------
let powerPick = null;
const POWERS = [['spikes', 'Road Spikes', 'road-spikes', 'Drop a 25-pierce spike pile anywhere on the track.'], ['trap', 'Camo Trap', 'camo-trap', 'A track rune that strips Camo from the next 100 Camo foes.'], ['time', 'Time Stop', 'time-stop', 'Slows every foe by 70% for 8 seconds.'], ['boost', 'Tower Boost', 'tower-boost', 'Every tower attacks 2x faster for 10 seconds.'], ['cash', 'Cash Drop', 'cash-drop', 'Drops a crate worth $2,000.']];
function buildPowers() {
  let b = $('#pwrBtn');
  if (!b) { b = document.createElement('button'); b.id = 'pwrBtn'; b.className = 'pwrbtn'; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ffe066" stroke="#3a2a00" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Powers</span>'; $('#wrap').appendChild(b); const tr = document.createElement('div'); tr.id = 'pwr'; tr.className = 'pwr'; $('#wrap').appendChild(tr); b.onclick = () => { sfx.click(); $('#pwr').classList.toggle('open'); b.classList.toggle('on', $('#pwr').classList.contains('open')); powerPick = null; renderPowers(); }; }
  powerPick = null; b.style.display = G.chimps ? 'none' : ''; b.classList.remove('on'); const tr = $('#pwr'); tr.classList.remove('open'); tr.style.display = G.chimps ? 'none' : ''; renderPowers();
}
function renderPowers() {
  const tr = $('#pwr'); if (!tr || !G) return; if (!G.powers) G.powers = { spikes: 2, trap: 2, time: 2, boost: 2, cash: 2 };
  tr.innerHTML = POWERS.map(p => { const off = !G.sandbox && !(G.powers[p[0]] > 0); return '<button class="pw' + (powerPick === p[0] ? ' on' : '') + (off ? ' off' : '') + '" data-k="' + p[0] + '" title="' + p[3] + '"><img src="assets/icons/' + p[2] + '.png" alt=""><b>' + p[1] + '</b><small>' + (G.sandbox ? 'Free' : 'x' + G.powers[p[0]]) + '</small></button>'; }).join('');
  tr.querySelectorAll('.pw').forEach(x => x.onclick = () => { const k = x.dataset.k; if (x.classList.contains('off')) { sfx.deny(); return; } initAudio(); if (k === 'time' || k === 'boost' || k === 'cash') { if (usePower(k)) sfx.ability(); powerPick = null; } else { powerPick = powerPick === k ? null : k; placing = null; } renderPowers(); });
}
// test hooks
window.__pf = { checkAch, achState, openAch, startOdyssey, nextStage, COS, applyCos, deltaOf, HEROFX, dailySpec, startDaily, today, startPlacing, getPlacing: () => placing, setLockPick: t => { lockPick = t; }, setBoss: k => { bossPick = k; }, usePower, onTrack, canPlace, planePos, renderPowers, get G() { return G; }, step, openTree, paragonInfo, makeParagon, DIFFS, sandboxSpawn, sandboxClear, spikeStorm, grant, buyPerk, resetM, loadM, loadMedals, refreshTitle, openMastery, BT, HEROES, heroLevelUp, readSave, loadGame, saveGame, select, buy, place, startGame, useAbility, abilitiesOf, upgradeInfo, sell, startRound, MAPS, TOWERS, rbe };

// ---------- M9: daily seeded challenge ----------
export function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
export function dailySpec(date) {
  let h = 2166136261; for (const c of date) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let s = h >>> 0; const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const PI = playIdx(), mi = PI[Math.floor(r() * PI.length)], sea = ['harbor', 'atoll'].includes(MAPS[mi].id);
  const pool = TOWERS.filter(t => !t.waterOnly).map(t => t.id); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const allowed = pool.slice(0, sea ? 5 : 6); if (sea) { const w = TOWERS.filter(t => t.waterOnly); allowed.push(w[Math.floor(r() * w.length)].id); }
  return { date, mi, hero: HEROES[Math.floor(r() * HEROES.length)].id, allowed, cash: [650, 800, 1000, 1200][Math.floor(r() * 4)], target: [40, 50, 60][Math.floor(r() * 3)] };
}
export function startDaily(spec) { const hp = heroPick; heroPick = spec.hero; startGame(spec.mi, 'medium'); heroPick = hp; G.daily = spec; G.maxRound = spec.target; G.cash = spec.cash; buildShop(); }
function renderDaily() {
  const el = document.querySelector('#daily'); if (!el) return; const sp = dailySpec(today()); let done = false; try { done = !!localStorage.getItem('pf-daily-' + sp.date); } catch (e) {}
  const hero = HEROES.find(h => h.id === sp.hero);
  el.innerHTML = '<div class="dlead"><b>Daily Challenge</b><small>' + sp.date + '</small>' + (done ? '<span class="dclear">Daily Clear</span>' : '') + '</div><div class="dinfo"><span>' + MAPS[sp.mi].name + '</span><span>Hero: ' + hero.name + '</span><span>$' + sp.cash + ' start</span><span>Reach round ' + sp.target + '</span></div><div class="droster">' + sp.allowed.map(id => { const d = TOWERS.find(t => t.id === id); return '<i title="' + d.name + '" style="background-image:url(assets/chars/' + d.sprite + '.png)"></i>'; }).join('') + '</div><button class="dplay" id="dailyBtn">Play Daily</button>';
  el.querySelector('#dailyBtn').onclick = () => { initAudio(); startDaily(sp); };
}

// ---------- M10: Odyssey, achievements, cosmetics ----------
const ODY = playIdx().map((mi, i) => [MAPS[mi].id, [30, 40, 50][i]]);
export function startOdyssey() { ody = { stage: 0, lives: null }; launchOdy(); }
function launchOdy() { const [id, tr] = ODY[ody.stage]; const mi = MAPS.findIndex(m => m.id === id); startGame(mi, 'medium'); G.odyssey = { stage: ody.stage }; G.maxRound = tr; if (ody.lives != null) G.lives = ody.lives; G.fx.push({ k: 'banner', txt: 'Odyssey Stage ' + (ody.stage + 1) + ' of 3: ' + G.map.name, life: 2.4, max: 2.4 }); }
export function nextStage() { if (!ody || !G || !G.won || !G.odyssey || G.odyssey.stage >= 2) return false; ody.lives = G.lives; ody.stage++; $('#end').classList.remove('show'); launchOdy(); return true; }
function renderOdy() {
  const el = document.querySelector('#odyssey'); if (!el) return; let done = false; try { done = !!localStorage.getItem('pf-odyssey'); } catch (e) {}
  el.innerHTML = '<div class="olead"><b>Odyssey</b><small>3 stages, shared lives</small>' + (done ? '<span class="dclear">Odyssey Trophy</span>' : '') + '</div><div class="ostages">' + ODY.map(([id, r], i) => '<span>' + (i + 1) + '. ' + MAPS.find(m => m.id === id).name + ' <em>R' + r + '</em></span>').join('') + '</div><button class="dplay" id="odyBtn">Play Odyssey</button>';
  el.querySelector('#odyBtn').onclick = () => { initAudio(); startOdyssey(); };
  const n = document.querySelector('#achN'); if (n) n.textContent = Object.keys(achState().got).length + '/12';
}
const ACH = [['first', 'First Victory', 'Win any game.'], ['explorer', 'Map Explorer', 'Play 3 different maps.'], ['paragon', 'Paragon Architect', 'Fuse any Paragon.'], ['boss', 'Boss Slayer', 'Defeat any Boss.'], ['storm', 'Storm Tamer', 'Defeat the Vortex.'], ['shadow', 'Shadow Hunter', 'Defeat the Phantom.'], ['chimps', 'CHIMPS Champion', 'Win a CHIMPS game.'], ['daily', 'Daily Streaker', 'Clear a Daily Challenge.'], ['odyssey', 'Odyssey Conqueror', 'Clear all 3 Odyssey stages.'], ['million', 'Cash Millionaire', 'Defeat 1,000,000 foes in total.'], ['engineer', 'Master Engineer', 'Reach 10 Ultraboost stacks or fuse the Master Builder.'], ['roster', 'Full Roster', 'Place 10 different tower types in one game.']];
const COSM = [['neon', 'Neon Burst Rings', 'Cyan, magenta and gold ring bursts on every defeat.', null], ['gold', 'Golden Pedestals', 'Gilded rings under Tier 4 and Tier 5 towers.', 'first'], ['star', 'Starlight Projectiles', 'Shimmering star trails on darts and bolts.', 'paragon'], ['royal', 'Royal Blimps', 'Gold trim and crowns on MOAB-class blimps.', 'boss']];
const GLY = ['M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z', 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z', 'M3 8l4 4 5-7 5 7 4-4-2 11H5z', 'M12 3a9 9 0 1 0 0.01 0zm0 4a5 5 0 1 1-0.01 0z'];
function lsj(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function sj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
export function achState() { return { got: lsj('pf-ach', {}), st: lsj('pf-stats', { pops: 0, maps: [] }), cos: lsj('pf-cos', { neon: true }) }; }
function noteMap(mi) { const st = lsj('pf-stats', { pops: 0, maps: [] }); if (!st.maps.includes(mi)) { st.maps.push(mi); sj('pf-stats', st); } }
export function applyCos() { const A = achState(); for (const c of COSM) COS[c[0]] = !!A.cos[c[0]] && (!c[3] || !!A.got[c[3]] || !!(G && G.sandbox)); }
export function checkAch() {
  if (!G || G.sandbox) return []; const A = achState(), got = A.got, st = A.st, fresh = [];
  const add = id => { if (!got[id]) { got[id] = Date.now(); fresh.push(id); G.fx.push({ k: 'banner', txt: 'Achievement: ' + ACH.find(a => a[0] === id)[1], life: 2.2, max: 2.2 }); } };
  const dp = G.pops - (G._ap || 0); if (dp > 0 && !G.sandbox) st.pops += dp; G._ap = G.pops;
  st.tp = st.tp || {}; for (const t of G.towers) { if (t._cp === undefined) t._cp = t.paragon ? t.pops : 0; const d = (t.pops || 0) - t._cp; if (d > 0) st.tp[t.def.id] = (st.tp[t.def.id] || 0) + d; t._cp = t.pops || 0; }
  if (G.won && !G._wc) { G._wc = 1; st.wins = (st.wins || 0) + 1; }
  const bk = (G.bossKills || 0) - (G._bk || 0); if (bk > 0) st.bosses = (st.bosses || 0) + bk; G._bk = G.bossKills || 0;
  const pcn = (G.paragons || 0) - (G._pc || 0); if (pcn > 0) st.paras = (st.paras || 0) + pcn; G._pc = G.paragons || 0;
  G.placedTypes = G.placedTypes || []; for (const t of G.towers) if (!t.def.hero && !G.placedTypes.includes(t.def.id)) G.placedTypes.push(t.def.id);
  let ody = false; try { ody = !!localStorage.getItem('pf-odyssey'); } catch (e) {}
  if (G.won && !G.sandbox) add('first'); if (st.maps.length >= 3) add('explorer'); if (G.paragons > 0) add('paragon'); if (G.bossKills > 0) add('boss'); if (G.killedVortex) add('storm'); if (G.killedPhantom) add('shadow');
  if (G.won && G.chimps) add('chimps'); if (G.dailyCleared) add('daily'); if (ody) add('odyssey'); if (st.pops >= 1e6) add('million');
  if (G.towers.some(t => (t.ubStacks || 0) >= 10 || (t.paragon && t.def.id === 'forge'))) add('engineer'); if (G.placedTypes.length >= 10) add('roster');
  sj('pf-stats', st); if (fresh.length) { sj('pf-ach', got); sfx.cash(); applyCos(); }
  return fresh;
}
export function openAch(tab) {
  if (tab === 'career') return openCareer();
  const el = $('#mastery'), A = achState(), n = Object.keys(A.got).length;
  const prog = { explorer: Math.min(3, A.st.maps.length) + '/3 maps', million: fmt(Math.min(1e6, Math.floor(A.st.pops))) + ' / 1,000,000', roster: G && G.placedTypes ? Math.min(10, G.placedTypes.length) + '/10 this game' : '' };
  let h = '<div class="tbox mast ach"><h2>Achievements</h2>' + achTabs('ach') + '<p class="pts"><b>' + n + '</b> of 12 unlocked</p><div class="achg">';
  ACH.forEach(([id, name, desc], i) => { const g = !!A.got[id]; h += '<div class="achb' + (g ? ' got' : '') + '" data-id="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + GLY[i % 4] + '" fill="currentColor" fill-rule="evenodd"/></svg><div><b>' + name + '</b><span>' + desc + '</span>' + (g ? '<em>Unlocked</em>' : prog[id] ? '<em class="pr">' + prog[id] + '</em>' : '') + '</div></div>'; });
  h += '</div><h3 class="sect">Cosmetics</h3><div class="cosg">';
  for (const [id, name, desc, req] of COSM) { const un = !req || !!A.got[req], on = !!A.cos[id]; h += '<div class="cosr' + (un ? '' : ' lock') + '"><div><b>' + name + '</b><span>' + desc + '</span><em>' + (un ? (req ? 'Unlocked' : 'Unlocked by default') : 'Unlock: ' + ACH.find(a => a[0] === req)[1] + ' / free in Sandbox') + '</em></div><button class="tog' + (on ? ' on' : '') + '" data-c="' + id + '" role="switch" aria-checked="' + on + '"><i></i></button></div>'; }
  h += '</div><div class="playrow"><button class="big" id="aClose">Done</button></div></div>';
  el.classList.remove('lite'); el.innerHTML = h; el.classList.add('show'); wireAchTabs(el);
  el.querySelectorAll('.tog').forEach(b => b.onclick = () => { const st = achState().cos; st[b.dataset.c] = !st[b.dataset.c]; sj('pf-cos', st); applyCos(); sfx.click(); openAch(); });
  el.querySelector('#aClose').onclick = () => { el.classList.remove('show'); renderOdy(); };
}

// ---------- M11: Settings, Field Guide ----------
const GEAR = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.5 7.5 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.5 7.5 0 0 0-1.7 1l-2.5-1-2 3.5L6.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.5 7.5 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.5 7.5 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>';
const LOWFX = new Set(['spark', 'hit', 'pop', 'tracer', 'dash', 'brewfly', 'pop2', 'muzzle', 'crit']);
export const SET = Object.assign({ fx: 'full', cb: false, ranges: false }, lsj('pf-settings', {}));
export function applySet() { SYM.on = !!SET.cb; }
function saveSet() { sj('pf-settings', SET); applySet(); }
export function openSettings() {
  const el = document.querySelector('#mastery'), wasPaused = !!(G && G.paused); if (G && !G.over) G.paused = true;
  const pct = v => Math.round(v * 100) + '%';
  const tgm = () => '<div class="srow"><span><b>Mute All</b><small>Silences sound effects and music</small></span><button class="tog' + (isMuted() ? ' on' : '') + '" id="stMute" role="switch" aria-checked="' + isMuted() + '"><i></i></button></div>';
  const tg = (k, name, sub) => '<div class="srow"><span><b>' + name + '</b><small>' + sub + '</small></span><button class="tog' + (SET[k] ? ' on' : '') + '" data-k="' + k + '" role="switch" aria-checked="' + !!SET[k] + '"><i></i></button></div>';
  el.innerHTML = '<div class="tbox mast setm"><h2>Settings</h2><p class="msub">Sound, effects and accessibility. Saved on this device.</p><div class="setg">' +
    '<label class="srow"><span><b>Master Volume</b><small>Everything you hear</small></span><input type="range" id="stMaster" min="0" max="100" step="1" value="' + Math.round(getMasterVolume() * 100) + '"><em id="stMasterV">' + pct(getMasterVolume()) + '</em></label>' +
    tgm() +
    '<label class="srow"><span><b>SFX Volume</b><small>Hits, shots and alerts</small></span><input type="range" id="stSfx" min="0" max="100" step="1" value="' + Math.round(getVolume() * 100) + '"><em id="stSfxV">' + pct(getVolume()) + '</em></label>' +
    '<label class="srow"><span><b>Music Volume</b><small>Background soundtrack</small></span><input type="range" id="stMus" min="0" max="100" step="1" value="' + Math.round(getMusicVolume() * 100) + '"><em id="stMusV">' + pct(getMusicVolume()) + '</em></label>' +
    '<div class="srow"><span><b>FX Density</b><small>Reduced trims sparks and secondary particles for smoother late-game play.</small></span><div class="seg" id="stFx"><button data-v="full"' + (SET.fx !== 'reduced' ? ' class="on"' : '') + '>Full</button><button data-v="reduced"' + (SET.fx === 'reduced' ? ' class="on"' : '') + '>Reduced</button></div></div>' +
    tg('cb', 'Colorblind Enemy Symbols', 'High-contrast shapes on every enemy tier, letters on blimps and a dashed ring on Camo.') +
    tg('ranges', 'Always Show Ranges', 'Subtle dashed range rings on every placed tower.') +
    '</div><button class="big" id="stClose">Done</button></div>';
  el.classList.toggle('lite', !!(G && !G.over)); el.classList.add('show');
  el.querySelector('#stMaster').oninput = ev => { const v = +ev.target.value / 100; setMasterVolume(v); el.querySelector('#stMasterV').textContent = pct(v); };
  el.querySelector('#stMute').onclick = ev => { const b = ev.currentTarget; setMuted(!isMuted()); b.classList.toggle('on', isMuted()); b.setAttribute('aria-checked', String(isMuted())); const mb = $('#mute'); if (mb) mb.innerHTML = isMuted() ? ICON.mute : ICON.sound; sfx.click(); };
  el.querySelector('#stSfx').oninput = ev => { const v = +ev.target.value / 100; setVolume(v); el.querySelector('#stSfxV').textContent = pct(v); };
  el.querySelector('#stMus').oninput = ev => { const v = +ev.target.value / 100; setMusicVolume(v); el.querySelector('#stMusV').textContent = pct(v); };
  el.querySelectorAll('#stFx button').forEach(b => b.onclick = () => { SET.fx = b.dataset.v; saveSet(); sfx.click(); el.querySelectorAll('#stFx button').forEach(x => x.classList.toggle('on', x === b)); });
  el.querySelectorAll('.tog[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; SET[k] = !SET[k]; saveSet(); sfx.click(); b.classList.toggle('on', SET[k]); b.setAttribute('aria-checked', String(SET[k])); });
  el.querySelector('#stClose').onclick = () => { el.classList.remove('show', 'lite'); if (G && !G.over && !wasPaused) G.paused = false; };
}
const GUIDE = ['red', 'blue', 'green', 'yellow', 'pink', 'black', 'white', 'purple', 'lead', 'zebra', 'rainbow', 'ceramic', 'moab', 'bfb', 'ddt', 'zomg', 'bad', 'dc', 'ur'];
const GNM = k => (BT[k] && BT[k].name) || k;
const IMMN = { pierce: 'Pierce', sharp: 'Pierce', blast: 'Blast', frost: 'Frost', cold: 'Frost', flame: 'Flame', star: 'Star', magic: 'Star' };
const GNOTE = { purple: 'Shrugs off Flame and Star.', lead: 'Rustplate: needs Blast, Flame, Star or true damage.', ddt: 'Always Veiled, very fast, and shrugs off Pierce and Blast.', bad: 'The last carrier. Slows and stuns barely touch her.', ceramic: 'A tank: a tough shell that takes 10 hits.', rainbow: 'Splits into two Ash Brutes.', black: 'Blastproof and small.', white: 'Rimed: ignores Frost.', dc: 'Medium finale. Calls Knellbearers at 75, 50 and 25% and briefly stops the three nearest keepers.', ur: 'Hard finale. Dims nearby range, calls Gloamwings, then speeds up and flickers Veiled.' };
function gImm(ty) { const d = BT[ty], o = []; for (const k of d.imm || []) if (IMMN[k] && !o.includes(IMMN[k])) o.push(IMMN[k]); if (d.camo || d.veiled) o.push('Veiled'); return o; }
function gKids(ty) { const c = {}; for (const k of BT[ty].kids) c[k] = (c[k] || 0) + 1; return Object.entries(c).map(([k, n]) => n + ' ' + GNM(k)).join(', ') || 'Nothing'; }
const BOSSES = [
  { id: 'dread', name: 'The Ash Sovereign', sub: 'The original Boss', mech: 'Heavy armor and a slow, steady advance. Letting it through ends the game, so every skull counts.' },
  { id: 'vortex', name: 'The Storm Sovereign', sub: 'Storm crown', mech: 'Moves 70% faster than the other Bosses. Each skull also sends out a shockwave that stuns keepers within 330 px for 3.5 s and speeds up nearby enemies for 3 s.' },
  { id: 'phantom', name: 'The Hollow Sovereign', sub: 'Shadow crown', mech: 'Always Veiled. Each skull also opens a rift that moves it 7% further down the track and jams keepers within 300 px for 4 s, cutting their Veiled sight support.' }];
const SURGE_TXT = ['14 Knellbearer', '8 Knellbearer, 3 Reliquary Engine', '5 Reliquary Engine, 2 Charnel Colossus', '3 Charnel Colossus, 3 Gloamwing, 1 Ashen Warlord (Plated)', '2 Ashen Warlord, 5 Gloamwing, 3 Charnel Colossus (Plated)'];
const ROMN = ['I', 'II', 'III', 'IV', 'V'];
export function openGuide(tab) {
  tab = tab || 'bloons'; const el = document.querySelector('#mastery');
  let body = '';
  if (tab === 'bloons') body = '<div class="gbl">' + GUIDE.map(ty => { const d = BT[ty], imm = gImm(ty); return '<div class="gb"><canvas data-b="' + ty + '" width="128" height="128"></canvas><div><b>' + GNM(ty) + '</b><div class="gst"><span>HP ' + (d.hp ? d.hp.toLocaleString() + (d.fhp ? ' / ' + d.fhp.toLocaleString() + ' F' : '') : 1) + '</span><span>RBE ' + rbe(ty).toLocaleString() + '</span><span>Speed ' + d.speed.toFixed(2) + 'x</span></div><small>Immune: <i>' + (imm.length ? imm.join(', ') : 'None') + '</i></small><small>Breaks into: ' + gKids(ty) + '</small>' + (GNOTE[ty] ? '<small class="gn">' + GNOTE[ty] + '</small>' : '') + '</div></div>'; }).join('') + '</div><p class="gfoot">Speed is relative to a Red foe. F = Fortified HP. Camo foes need Camo detection to be targeted.</p>';
  else body = '<div class="gboss">' + BOSSES.map(b => '<div class="gbc"><canvas data-boss="' + b.id + '" width="440" height="220"></canvas><b>' + b.name + '</b><small>' + b.sub + '</small><table><tr><th>Tier</th><th>HP</th><th>Surge per skull</th></tr>' + BOSS_HP.map((h, i) => '<tr><td>' + ROMN[i] + '</td><td>' + h.toLocaleString() + '</td><td>' + SURGE_TXT[i] + '</td></tr>').join('') + '</table><p><b>Skulls:</b> at 75%, 50% and 25% HP. Each skull triggers a Boss Surge that spawns reinforcements just behind the Boss.</p><p>' + b.mech + '</p></div>').join('') + '</div>';
  el.classList.remove('lite'); el.innerHTML = '<div class="tbox mast guide"><h2>Field Guide</h2><div class="gtabs"><button data-t="bloons"' + (tab === 'bloons' ? ' class="on"' : '') + '>Enemies</button><button data-t="bosses"' + (tab === 'bosses' ? ' class="on"' : '') + '>Bosses</button></div><div class="gbody">' + body + '</div><button class="big" id="gClose">Done</button></div>';
  el.classList.add('show');
  el.querySelectorAll('canvas[data-b]').forEach(cv => { const s = sprite(cv.dataset.b, false, false, false).c, c = cv.getContext('2d'), k = Math.min(128 / s.width, 128 / s.height) * 0.98; c.drawImage(s, (128 - s.width * k) / 2, (128 - s.height * k) / 2, s.width * k, s.height * k); });
  el.querySelectorAll('canvas[data-boss]').forEach(cv => { const c = cv.getContext('2d'), id = cv.dataset.boss; try { const s = sprite('boss', id === 'phantom', false, false).c, k = Math.min(440 / s.width, 220 / s.height) * 0.95; if (id === 'vortex') c.filter = 'hue-rotate(160deg) saturate(1.3)'; c.drawImage(s, (440 - s.width * k) / 2, (220 - s.height * k) / 2, s.width * k, s.height * k); c.filter = 'none'; } catch (e) {} });
  el.querySelectorAll('.gtabs button').forEach(b => b.onclick = () => { sfx.click(); openGuide(b.dataset.t); });
  el.querySelector('#gClose').onclick = () => el.classList.remove('show');
}
applySet();
Object.assign(window.__pf, { SET, SYM, openSettings, openGuide, applySet, getMusicVolume, musicLevel, getVolume, DIFFS, BOSS_HP, heliTarget, posAt });

// ---------- M12: Career Stats ----------
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export function dailyStreak() { let n = 0; const d = new Date(); try { if (!localStorage.getItem('pf-daily-' + ymd(d))) d.setDate(d.getDate() - 1); while (n < 999 && localStorage.getItem('pf-daily-' + ymd(d))) { n++; d.setDate(d.getDate() - 1); } } catch (e) {} return n; }
function achTabs(cur) { return '<div class="gtabs atabs"><button data-t="ach"' + (cur === 'ach' ? ' class="on"' : '') + '>Achievements</button><button data-t="career"' + (cur === 'career' ? ' class="on"' : '') + '>Career Stats</button></div>'; }
function wireAchTabs(el) { el.querySelectorAll('.atabs button').forEach(b => b.onclick = () => { sfx.click(); if (b.dataset.t === 'career') openCareer(); else openAch(); }); }
const CGLY = ['M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z', 'M4 4h16v4a8 8 0 0 1-16 0zM9 16h6v2h3v3H6v-3h3z', 'M12 3a9 9 0 1 0 0.01 0zm0 4a5 5 0 1 1-0.01 0z', 'M12 2c3 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7z', 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z', 'M3 8l4 4 5-7 5 7 4-4-2 11H5z'];
export function openCareer() {
  const el = $('#mastery'), st = achState().st, md = loadMedals(); let medals = 0; for (const k of playIdx()) for (const x in (md[k] || {})) if (md[k][x]) medals++;
  const ds = dailyStreak();
  const cards = [['Lifetime Defeats', fmt(Math.floor(st.pops || 0))], ['Runs Won', fmt(st.wins || 0)], ['Bosses Defeated', fmt(st.bosses || 0)], ['Daily Streak', ds + (ds === 1 ? ' day' : ' days')], ['Map Medals', medals + ' / ' + playIdx().length * 11], ['Paragons Fused', fmt(st.paras || 0)]];
  const top = Object.entries(st.tp || {}).sort((a, b) => b[1] - a[1]).slice(0, 5), mx = top.length ? top[0][1] : 1;
  let h = '<div class="tbox mast ach career"><h2>Career Stats</h2>' + achTabs('career') + '<div class="cstat">' + cards.map(([k, v], i) => '<div class="cs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + CGLY[i] + '" fill="currentColor" fill-rule="evenodd"/></svg><div><small>' + k + '</small><b>' + v + '</b></div></div>').join('') + '</div>';
  h += '<h3 class="sect">Top 5 Keepers by Lifetime Defeats</h3><div class="ctop">' + (top.length ? top.map(([id, p], i) => { const d = TOWERS.find(x => x.id === id) || HEROES.find(x => x.id === id); return '<div class="cbar"><span class="rk">' + (i + 1) + '</span><i class="cpor" style="background-image:url(assets/chars/' + (d ? d.sprite : 'kaed') + '.png)"></i><div class="cb"><div class="cbl"><b>' + (d ? d.name : id) + '</b><em>' + fmt(Math.floor(p)) + '</em></div><div class="cbt"><span style="width:' + Math.max(3, p / mx * 100).toFixed(1) + '%"></span></div></div></div>'; }).join('') : '<p class="cempty">Finish a game to start your tower leaderboard.</p>') + '</div>';
  h += '<p class="gfoot">Career stats count every non-Sandbox game on this device.</p><div class="playrow"><button class="big" id="aClose">Done</button></div></div>';
  el.classList.remove('lite'); el.innerHTML = h; el.classList.add('show'); wireAchTabs(el);
  el.querySelector('#aClose').onclick = () => { el.classList.remove('show'); renderOdy(); };
}
Object.assign(window.__pf, { setStance, heroSet, mortarAim, openCareer, dailyStreak, place, upgrade });

Object.assign(window.__pf, { obstacleAt, clearObstacle, MAPS, canPlace, buyCost, upgradeInfo });

// ---------- gameplay layout and controls ----------
// Margins: on screens wider or taller than the 16:9 map, a soft enlarged copy of the map fills the rest.
function paintMargins(g) {
  if (!G || (view.ox < 1 && view.oy < 1)) return;
  const small = drawMapBg(G.map, 320, 180), cs = Math.max(view.vw / W, view.vh / H), dw = W * cs, dh = H * cs;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(small, (view.vw - dw) / 2, (view.vh - dh) / 2, dw, dh);
  g.fillStyle = 'rgba(6,18,36,.45)'; g.fillRect(0, 0, view.vw, view.vh);
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.strokeRect(view.ox + 0.5, view.oy + 0.5, W * view.scale - 1, H * view.scale - 1);
}
let tintCv = null;
function drawTinted(g, d, x, y, tm) {
  const R = 120, px = Math.max(64, Math.ceil(2 * R * view.scale * view.dpr)), k = px / (2 * R);
  if (!tintCv) tintCv = document.createElement('canvas'); tintCv.width = px; tintCv.height = px;
  const tg = tintCv.getContext('2d'); tg.setTransform(k, 0, 0, k, px / 2 - x * k, px / 2 - y * k);
  drawTower(tg, { def: d, x, y, tiers: [0, 0, 0], face: 1, anim: 0 }, false, tm, 0.85);
  tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(255,45,45,.62)'; tg.fillRect(0, 0, px, px); tg.globalCompositeOperation = 'source-over';
  g.drawImage(tintCv, x - R, y - R, 2 * R, 2 * R);
}
// The tower being placed: live range ring, red tint over invalid spots, locked in place once dropped.
function drawGhost(g, tm) {
  if (!placing) return;
  const ds = dragState && dragState.on ? dragState : null;
  const pos = pending ? [pending.x, pending.y] : ds ? [ds.wx, ds.wy] : hover;
  if (!pos || pos[0] === undefined) return;
  const [x, y] = pos, d = placing;
  const ok = !(ds && ds.overTray) && canPlace(d, x, y) && G.cash >= buyCost(d, x, y);
  if (d.waterOnly) { g.save(); g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeStyle = 'rgba(110,235,255,' + (0.6 + 0.3 * Math.sin(tm * 5)) + ')'; for (const o of G.map.obstacles) if (o.k === 'water' || o.k === 'canal') { g.beginPath(); if (o.c) g.arc(o.c[0], o.c[1], o.c[2] - 4, 0, 7); else g.rect(o.r[0] + 3, o.r[1] + 3, o.r[2] - 6, o.r[3] - 6); g.stroke(); } g.restore(); g.strokeStyle = ok ? '#7df1ff' : '#ff5a5a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, d.foot + 8, 0, 7); g.stroke(); }
  rangeCircle(g, x, y, d.base.range > 1000 ? 60 : d.base.range, ok);
  g.fillStyle = ok ? 'rgba(255,255,255,.35)' : 'rgba(255,40,40,.5)'; g.beginPath(); g.arc(x, y, d.foot, 0, 7); g.fill();
  if (ok) drawTower(g, { def: d, x, y, tiers: [0, 0, 0], face: 1, anim: 0 }, false, tm, 0.85); else drawTinted(g, d, x, y, tm);
  if (pending) { g.strokeStyle = 'rgba(125,241,255,' + (0.55 + 0.35 * Math.sin(tm * 6)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, d.foot + 6, 0, 7); g.stroke(); }
}
// Floating buttons that follow a tower or a pending placement (screen space, updated each frame).
function placeFloat(el, wx, wy, below) {
  const [sx, sy] = worldToScreen(wx, wy), w = el.offsetWidth, h = el.offsetHeight, ins = view.inset;
  let x = sx - w / 2, y = below ? sy + 34 * view.scale + 10 : sy - 34 * view.scale - h - 10;
  if (y < 56 + ins.t) y = sy + 34 * view.scale + 10; if (y + h > view.vh - 8) y = sy - 34 * view.scale - h - 10;
  const tr = trayOpen ? $('#tray').getBoundingClientRect().left : view.vw;
  x = Math.max(8 + ins.l, Math.min(Math.min(view.vw - ins.r, tr) - w - 8, x));
  el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
}
function updateOverlays() {
  if (pending && placing) { const el = $('#pconf'); if (el.classList.contains('show')) placeFloat(el, pending.x, pending.y, false); }
  const qb = $('#qbar'); if (selected && !panelOpen && qb.classList.contains('show')) placeFloat(qb, selected.x, selected.y, true);
}
function refreshConfirm() {
  if (!pending || !placing) return; const b = $('#pconf .ok'); if (!b) return;
  const cost = buyCost(placing, pending.x, pending.y), ok = G.cash >= cost && canPlace(placing, pending.x, pending.y);
  b.classList.toggle('poor', !ok); const c = b.querySelector('b'); if (c) c.textContent = '$' + fmt(cost);
}
// Phones in portrait get a rotate prompt and the game pauses until they turn the device.
function layoutTick() {
  const r = $('#rotate'); if (!r) return;
  const blocked = !!G && !$('#title').classList.contains('show') && portraitBlocked();
  r.classList.toggle('show', blocked);
  if (blocked && !rotPaused && !G.paused && !G.over) { G.paused = true; rotPaused = true; }
  else if (!blocked && rotPaused) { rotPaused = false; if (!$('#menu').classList.contains('show')) G.paused = false; }
}
function syncFsBtn() {
  const b = $('#fsBtn'); if (!b) return; const on = isFullscreen();
  b.innerHTML = on ? '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  b.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Fullscreen');
}
function buildHud() {
  $('#auto').innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Auto</span>';
  const fs = $('#fsBtn'); if (fs && fsSupported()) { fs.hidden = false; fs.onclick = () => { sfx.click(); toggleFullscreen(); }; syncFsBtn(); }
  const rf = $('#rotFs'); if (rf && fsSupported()) { rf.hidden = false; rf.onclick = () => enterFullscreen(); }
  $('#trayTab').onclick = () => { sfx.click(); trayRestore = false; setTray(!trayOpen); };
  setTray(true);
}
