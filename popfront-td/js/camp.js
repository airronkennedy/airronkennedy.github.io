// Campfire main menu: an animated night camp in the ruins. Each companion at the fire is a menu option.
import { TOWERS, HEROES } from './towers.js';
import { MAPS } from './maps.js';
import { PLAY_MAPS, playIdx } from './playmaps.js';
const SW = 1600, SH = 900, FX = 800, FY = 648;
const CAMP = [
  { k: 'settings', label: 'Settings', sub: 'Sound, effects, access', sprite: 'tovik', name: 'Tovik', x: 255, y: 735, s: 0.92 },
  { k: 'heroes', label: 'Heroes', sub: 'Choose your champion', sprite: 'aurel', name: 'Aurel', x: 470, y: 602, s: 0.8 },
  { k: 'towers', label: 'Towers', sub: 'Roster and upgrades', sprite: 'kaed', name: 'Kaed', x: 668, y: 522, s: 0.68 },
  { k: 'modes', label: 'Modes', sub: 'Daily, Odyssey, challenges', sprite: 'syla', name: 'Syla', x: 932, y: 522, s: 0.68 },
  { k: 'progress', label: 'Progress', sub: 'Mastery, awards, career', sprite: 'twen', name: 'Twen', x: 1130, y: 602, s: 0.8 },
  { k: 'guide', label: 'Field Guide', sub: 'Enemies and bosses', sprite: 'wenna', name: 'Wenna', x: 1345, y: 735, s: 0.92 },
  { k: 'play', label: 'Play', sub: 'Pick a map and go', sprite: 'corvin', name: 'Corvin', x: 1010, y: 872, s: 1.08 },
];
const TITLES = { play: ['Play', 'Corvin readies the line'], heroes: ['Heroes', 'Aurel calls the champions'], towers: ['Towers and Upgrades', 'Kaed knows every post'], modes: ['Modes and Challenges', 'Syla keeps the trials'], progress: ['Progress', 'Twen keeps the ledger'], guide: ['Field Guide', 'Wenna lights the way'] };
const IC = {
  play: '<path d="M8 5l12 7-12 7z" fill="currentColor"/>',
  heroes: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 15.2 8.8 17l.6-3.6-2.6-2.5 3.6-.5z" fill="currentColor"/>',
  towers: '<path d="M5 21h14M7 21V9h10v12M6 9V4h3v2h2V4h2v2h2V4h3v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10.5 21v-4h3v4" fill="currentColor"/>',
  modes: '<path d="M12 3l2.2 5.6L20 9l-4.5 3.8L17 19l-5-3.2L7 19l1.5-6.2L4 9l5.8-.4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  progress: '<path d="M5 20V12M10 20V8M15 20v-6M20 20V4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  guide: '<path d="M4 5c3-1.5 5.5-1.5 8 .5 2.5-2 5-2 8-.5v14c-3-1.5-5.5-1.5-8 .5-2.5-2-5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 5.5v14" stroke="currentColor" stroke-width="2"/>',
  settings: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};
const svg = (k, cls) => '<svg class="' + (cls || 'ci') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
const CARD = {
  mastery: '<path d="M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z" fill="currentColor"/>',
  ach: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM4 5h3v2a3 3 0 0 1-3-2zM20 5h-3v2a3 3 0 0 0 3-2zM10 14h4v3h3v3H7v-3h3z" fill="currentColor"/>',
  career: '<path d="M4 20h16M6 17V11M10 17V6M14 17v-8M18 17V8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  cos: '<path d="M12 3c3 3 6 5 6 10a6 6 0 0 1-12 0c0-2.5 1.5-4.5 3-6 .5 2 1.5 3 3 3 0-2.5-1-4.5 0-7z" fill="currentColor"/>',
  foe: '<path d="M4 4l4 5M20 4l-4 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 6c4.5 0 7 3 7 7 0 3-2 5-4 6v2H9v-2c-2-1-4-3-4-6 0-4 2.5-7 7-7z" fill="currentColor"/><path d="M8.5 12.5l2.5 1.2-2.5 1.2zM15.5 12.5L13 13.7l2.5 1.2z" fill="#120c1e"/>',
  boss: '<path d="M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5z" fill="currentColor"/><circle cx="9" cy="11.5" r="1.4" fill="#120c1e"/><circle cx="15" cy="11.5" r="1.4" fill="#120c1e"/>',
  tree: '<path d="M12 3v18M12 8l-6 4M12 8l6 4M12 14l-5 4M12 14l5 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};
// Field Guide entries. Add a new roster here (for example the Airron's Fall enemy roster) and it shows up as a card.
export const GUIDE_SECTIONS = [
  { id: 'enemies', name: 'Enemy Roster', desc: 'Every foe, how tough it is and what it breaks into', icon: 'foe', tab: 'bloons' },
  { id: 'bosses', name: 'Bosses', desc: 'Tiers, skulls and special powers', icon: 'boss', tab: 'bosses' },
];
const csvg = k => '<svg class="cci" viewBox="0 0 24 24" aria-hidden="true">' + CARD[k] + '</svg>';
let el, cv, g, stage, panel, api, raf = 0, last = 0, T = 0, VW = 0, VH = 0, DPR = 1, S = 1, OX = 0, OY = 0, PAD = 70;
let px = 0, py = 0, tx = 0, ty = 0, FL = 1, layers = null, embers = [], sparks = [], wisps = [], stars = [], openK = null, low = false;
const rng = (seed) => { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export function initCamp(root, a) {
  el = root; api = a;
  const tb = el.querySelector('.tbox');
  const take = s => tb.querySelector(s);
  const maps = take('.maps'), diffs = take('.diffs'), heroes = take('.heroes'), daily = take('#daily'), odyssey = take('#odyssey'), bpick = take('#bossPick'), playrow = take('.playrow');
  const mastBtn = take('#mastBtn'), achBtn = take('#achBtn'), treeBtn = take('#treeBtn'), guideBtn = take('#guideBtn'), setTBtn = take('#setTBtn'), foot = take('.foot a');
  el.classList.add('camp');
  el.innerHTML = '<canvas class="ccv" aria-hidden="true"></canvas><div class="cstage"></div>' +
    '<div class="clogo"><svg class="ccrest" viewBox="0 0 64 72" aria-hidden="true"><defs><linearGradient id="cgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".55" stop-color="#ff9b3d"/><stop offset="1" stop-color="#c2410c"/></linearGradient></defs><path d="M32 3l26 9v20c0 18-12 30-26 37C18 62 6 50 6 32V12z" fill="#1b1430" stroke="url(#cgA)" stroke-width="4"/><path d="M32 18c6 7 11 11 11 20a11 11 0 0 1-22 0c0-5 3-8 5-11 1 4 3 6 6 6 0-5-2-9 0-15z" fill="url(#cgA)"/><path d="M14 56l36-36" stroke="#5ee6ff" stroke-width="2" opacity=".55"/></svg><h1><span>AIRRON’S</span><em>STAND</em></h1><p>Hold the ruins against every wave.</p></div>' +
    '<div class="ctop"><button class="cbtn" id="cMute" aria-label="Sound"></button></div>' +
    '<div class="chint">Choose a companion at the fire</div>' +
    '<a class="cback" href="/games/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Games Planet</a>' +
    '<aside class="cpanel" aria-hidden="true"><header><span class="cpor"></span><div class="cph"><small></small><h2></h2></div><button class="cpx" aria-label="Back to camp"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></header><div class="cpbody"></div></aside><div class="cpool" hidden></div>';
  cv = el.querySelector('.ccv'); g = cv.getContext('2d'); stage = el.querySelector('.cstage'); panel = el.querySelector('.cpanel');
  const body = panel.querySelector('.cpbody'), pool = el.querySelector('.cpool');
  const sec = (k, html) => { const d = document.createElement('div'); d.className = 'csec'; d.dataset.k = k; d.innerHTML = html || ''; body.appendChild(d); return d; };
  // PLAY: summary chips, 3 maps, difficulty, start
  const sPlay = sec('play', '<div class="csum"><button class="cchip" data-go="heroes"><span class="chpor"></span><span><small>Hero</small><b class="chname"></b></span><em>Change</em></button><button class="cchip" data-go="modes"><span class="chico">' + svg('modes') + '</span><span><small>Mode</small><b class="cmname"></b></span><em>Change</em></button></div><h3 class="ch">Map</h3><div class="cmaps"></div><h3 class="ch">Difficulty</h3>');
  const cm = sPlay.querySelector('.cmaps'); cm.appendChild(maps);
  const cards = [...maps.querySelectorAll('.mcard')]; const vis = playIdx();
  cards.forEach((c, i) => { if (!vis.includes(i)) pool.appendChild(c); });
  vis.forEach((mi, j) => { const c = cards[mi]; maps.appendChild(c); const t = c.querySelector('.mt'); if (t) { t.className = 'mt cdiff d' + j; t.textContent = PLAY_MAPS[j].label; } c.dataset.lvl = PLAY_MAPS[j].label; });
  if (!vis.some(mi => cards[mi].classList.contains('on'))) cards[vis[0]].click();
  cards.forEach(c => c.addEventListener('click', () => cards.forEach(x => x.classList.toggle('on', x === c))));
  sPlay.appendChild(diffs);
  const special = document.createElement('div'); special.className = 'diffs cspecial';
  [...diffs.querySelectorAll('.dbtn')].forEach(b => { if (!/\b(easy|medium|hard|elite)\b/.test(b.className)) special.appendChild(b); });
  const allD = () => [...el.querySelectorAll('.dbtn')];
  allD().forEach(b => b.addEventListener('click', () => { allD().forEach(x => x.classList.toggle('on', x === b)); chips(); }));
  sPlay.appendChild(playrow); playrow.classList.add('cplay');
  // HEROES
  const sHer = sec('heroes', '<p class="cnote">Your hero joins every run for free and levels up as rounds pass.</p>'); sHer.appendChild(heroes);
  heroes.addEventListener('click', () => setTimeout(chips, 0));
  // TOWERS
  const sTow = sec('towers', '<p class="cnote">Pick a tower to see its three upgrade paths, Tier 5 picks and its Paragon.</p><div class="ctgrid">' + TOWERS.map(t => '<button class="ctw" data-id="' + t.id + '"><span style="background-image:url(assets/chars/' + t.sprite + '.png)"></span><b>' + t.name + '</b><small>' + t.role + '</small></button>').join('') + '</div>');
  treeBtn.className = 'ccard'; treeBtn.innerHTML = csvg('tree') + '<span><strong>Upgrade Tree</strong><small>Browse every path side by side</small></span>'; sTow.insertBefore(treeBtn, sTow.querySelector('.ctgrid'));
  sTow.querySelectorAll('.ctw').forEach(b => b.onclick = () => { api.sfx.click(); api.openTree(b.dataset.id); });
  // MODES
  const sMod = sec('modes', '<h3 class="ch">Today</h3>'); sMod.appendChild(daily); sMod.appendChild(odyssey);
  sMod.insertAdjacentHTML('beforeend', '<h3 class="ch">Challenge Modes</h3><p class="cnote">Pick a mode, then choose a map in Play.</p>'); sMod.appendChild(special); sMod.appendChild(bpick);
  const toPlay = document.createElement('button'); toPlay.className = 'big cgo'; toPlay.innerHTML = svg('play') + ' Choose a map'; toPlay.onclick = () => openPanel('play'); sMod.appendChild(toPlay);
  // PROGRESS
  const sPro = sec('progress', '<div class="cgrid"></div>'); const pg = sPro.querySelector('.cgrid');
  const pts = mastBtn.querySelector('#mastPts'), achN = achBtn.querySelector('#achN');
  mastBtn.className = 'ccard'; mastBtn.innerHTML = csvg('mastery') + '<span><strong>Mastery</strong><small>Spend points on permanent perks</small></span>'; if (pts) mastBtn.appendChild(pts);
  achBtn.className = 'ccard'; achBtn.innerHTML = csvg('ach') + '<span><strong>Achievements</strong><small>Twelve feats to earn</small></span>'; if (achN) achBtn.appendChild(achN);
  const car = document.createElement('button'); car.className = 'ccard'; car.innerHTML = csvg('career') + '<span><strong>Career Stats</strong><small>Lifetime defeats, wins and top keepers</small></span>'; car.onclick = () => { api.sfx.click(); api.openCareer(); };
  const cos = document.createElement('button'); cos.className = 'ccard'; cos.innerHTML = csvg('cos') + '<span><strong>Cosmetics</strong><small>Defeat bursts, pedestals and trails</small></span>'; cos.onclick = () => { api.sfx.click(); api.openAch(); setTimeout(() => { const c = document.querySelector('#mastery .cosg'); if (c) c.scrollIntoView({ block: 'center' }); }, 30); };
  pg.append(mastBtn, achBtn, car, cos);
  // GUIDE
  const sGui = sec('guide', '<p class="cnote">Know what is coming for the camp.</p><div class="cgrid"></div>'); const gg = sGui.querySelector('.cgrid');
  pool.appendChild(guideBtn);
  for (const e of GUIDE_SECTIONS) { const b = document.createElement('button'); b.className = 'ccard'; b.dataset.guide = e.id; b.innerHTML = csvg(e.icon) + '<span><strong>' + e.name + '</strong><small>' + e.desc + '</small></span>'; b.onclick = () => { api.sfx.click(); api.openGuide(e.tab); }; gg.appendChild(b); }
  pool.appendChild(setTBtn); if (foot) el.querySelector('.cback').href = foot.getAttribute('href');
  // companions
  for (const c of CAMP) {
    const h = 236 * c.s, w = h, dx = c.x - FX, dy = c.y - (FY - 60), lit = Math.max(0.35, 1 - Math.hypot(dx, dy * 1.6) / 1100);
    const ang = Math.atan2(dx, -dy) * 180 / Math.PI;
    const b = document.createElement('button'); b.className = 'cc cc-' + c.k; b.dataset.k = c.k; b.setAttribute('aria-label', c.label + ' (' + c.name + ')');
    b.style.cssText = 'left:' + (c.x - w / 2) + 'px;top:' + (c.y - h) + 'px;width:' + w + 'px;height:' + h + 'px;--lit:' + lit.toFixed(2) + ';--ang:' + ang.toFixed(0) + 'deg;--d:' + (-Math.random() * 3).toFixed(2) + 's;--sx:' + (dx / 9).toFixed(0) + 'px';
    b.innerHTML = '<span class="csh"></span><span class="cring"></span><span class="cfig"><img src="assets/chars/' + c.sprite + '.png" alt="" draggable="false"><span class="crim" style="-webkit-mask-image:url(assets/chars/' + c.sprite + '.png);mask-image:url(assets/chars/' + c.sprite + '.png)"></span></span><span class="clab">' + svg(c.k) + '<b>' + c.label + '</b><i>' + c.name + ' · ' + c.sub + '</i></span>';
    b.onpointerenter = () => hot(c, b); b.onfocus = () => hot(c, b);
    b.onclick = () => select(c, b);
    stage.appendChild(b);
  }
  panel.querySelector('.cpx').onclick = () => closePanel();
  panel.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { api.sfx.click(); openPanel(b.dataset.go); });
  const mb = el.querySelector('#cMute'); const mi = () => { mb.innerHTML = api.isMuted() ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'; };
  mb.onclick = () => { api.setMuted(!api.isMuted()); mi(); }; mi();
  el.addEventListener('pointermove', e => { px = e.clientX / VW * 2 - 1; py = e.clientY / VH * 2 - 1; });
  el.addEventListener('pointerdown', () => campAudio.start(), { passive: true });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && openK && el.classList.contains('show') && !document.querySelector('#mastery.show,#tree.show')) closePanel(); });
  window.addEventListener('resize', resize);
  let wasShown = el.classList.contains('show'); new MutationObserver(() => { const sh = el.classList.contains('show'); if (sh === wasShown) return; wasShown = sh; if (sh) { closePanel(true); chips(); start(); } else stop(); }).observe(el, { attributes: true, attributeFilter: ['class'] });
  try { low = JSON.parse(localStorage.getItem('pf-settings') || '{}').fx === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  const r0 = rng(77); for (let i = 0; i < 14; i++) wisps.push({ x: 120 + r0() * 1360, y: 430 + r0() * 380, p: r0() * 6.28, sp: 0.2 + r0() * 0.4 });
  chips(); resize(); start();
  window.__pf = Object.assign(window.__pf || {}, { camp: { openPanel, closePanel, CAMP, campAudio, state: () => ({ open: openK, w: VW, h: VH, s: S, running: !!raf }) } });
}
function chips() {
  if (!panel) return; const h = el.querySelector('.hcard.on'), hd = h && HEROES.find(x => x.id === h.dataset.id);
  if (hd) { panel.querySelector('.chname').textContent = hd.name; panel.querySelector('.chpor').style.backgroundImage = 'url(assets/chars/' + hd.sprite + '.png)'; }
  const d = el.querySelector('.dbtn.on b'); panel.querySelector('.cmname').textContent = d ? d.textContent : 'Medium';
}
function hot(c, b) { if (stage.querySelector('.cc.hot') !== b) { stage.querySelectorAll('.cc.hot').forEach(x => x.classList.remove('hot')); b.classList.add('hot'); burst(c, 8); window.dispatchEvent(new CustomEvent('camp:hover', { detail: { option: c.k } })); campAudio.blip(c.k === 'play' ? 520 : 380); } }
function select(c, b) {
  api.sfx.click(); campAudio.start(); b.classList.remove('react'); void b.offsetWidth; b.classList.add('react'); burst(c, 26);
  window.dispatchEvent(new CustomEvent('camp:select', { detail: { option: c.k } }));
  if (c.k === 'settings') { api.openSettings(); return; }
  openPanel(c.k);
}
export function openPanel(k) {
  openK = k; const c = CAMP.find(x => x.k === k), t = TITLES[k];
  panel.querySelectorAll('.csec').forEach(s => s.classList.toggle('on', s.dataset.k === k));
  panel.querySelector('.cph small').textContent = t[1]; panel.querySelector('.cph h2').innerHTML = svg(k) + t[0];
  panel.querySelector('.cpor').style.backgroundImage = 'url(assets/chars/' + c.sprite + '.png)';
  panel.querySelector('.cpbody').scrollTop = 0; panel.setAttribute('aria-hidden', 'false');
  stage.querySelectorAll('.cc').forEach(x => x.classList.toggle('sel', x.dataset.k === k));
  el.classList.add('pan'); chips(); if (k === 'play') api.refreshTitle && api.refreshTitle();
}
export function closePanel(silent) { openK = null; if (!panel) return; panel.setAttribute('aria-hidden', 'true'); el.classList.remove('pan'); stage.querySelectorAll('.cc.sel').forEach(x => x.classList.remove('sel')); }
function burst(c, n) { if (low) n = Math.ceil(n / 3); const hy = c.y - 236 * c.s * 0.55; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 120; sparks.push({ x: c.x + (Math.random() - 0.5) * 40, y: hy + (Math.random() - 0.5) * 80, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: 0.6 + Math.random() * 0.5, m: 1.1, c: Math.random() < 0.5 ? '94,230,255' : '255,200,110' }); } }
function start() { if (!raf && el.classList.contains('show')) { last = performance.now(); raf = requestAnimationFrame(loop); } }
function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; campAudio.stop(); }
function resize() {
  if (!cv) return; VW = el.clientWidth || innerWidth; VH = el.clientHeight || innerHeight;
  DPR = Math.min(devicePixelRatio || 1, 2); if (VW * VH * DPR * DPR > 4.2e6) DPR = Math.sqrt(4.2e6 / (VW * VH));
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
  S = Math.min(VW / SW, VH / SH); if (VW / VH > 1.9) S = Math.min(VW / SW, VH / (SH * 0.94)); OX = (VW - SW * S) / 2; OY = (VH - SH * S) / 2;
  if (VH < 520) { S = Math.min(VW / SW, VH / (SH * 0.9)); OX = (VW - SW * S) / 2; OY = VH - SH * S; }
  stage.style.transform = 'translate(' + OX + 'px,' + OY + 'px) scale(' + S + ')';
  el.style.setProperty('--cs', S.toFixed(4)); el.classList.toggle('short', VH < 520);
  buildLayers();
}
// ---------- static layers ----------
function mk() { const c = document.createElement('canvas'); c.width = Math.round((VW + PAD * 2) * DPR); c.height = Math.round(VH * DPR); const x = c.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0); return [c, x]; }
const ridge = (x, a, f, p) => Math.sin(x * f + p) * a + Math.sin(x * f * 2.3 + p * 1.7) * a * 0.45 + Math.sin(x * f * 5.1 + p * 0.3) * a * 0.18;
function buildLayers() {
  const xmin = -OX / S - PAD / S - 40, xmax = (VW - OX) / S + PAD / S + 40, ymax = (VH - OY) / S + 10;
  const st = x => x.setTransform(DPR * S, 0, 0, DPR * S, (PAD + OX) * DPR, OY * DPR);
  // sky
  const [sky, k] = mk(); k.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0);
  let gr = k.createLinearGradient(0, 0, 0, OY + 520 * S); gr.addColorStop(0, '#05061a'); gr.addColorStop(0.45, '#120d33'); gr.addColorStop(0.8, '#2a1640'); gr.addColorStop(1, '#4a2140');
  k.fillStyle = gr; k.fillRect(-PAD, 0, VW + PAD * 2, VH);
  st(k);
  for (const [x, y, r, col] of [[420, 120, 420, 'rgba(110,60,255,.16)'], [760, 210, 360, 'rgba(40,200,220,.10)'], [1100, 90, 380, 'rgba(255,80,170,.10)'], [200, 300, 300, 'rgba(60,120,255,.08)']]) { const q = k.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = q; k.fillRect(x - r, y - r, r * 2, r * 2); }
  const r1 = rng(11); stars = [];
  for (let i = 0; i < 260; i++) { const x = xmin + r1() * (xmax - xmin), y = -OY / S + r1() * (480 + OY / S), z = r1(); k.fillStyle = 'rgba(230,225,255,' + (0.25 + z * 0.6).toFixed(2) + ')'; k.fillRect(x, y, 1 + z * 1.6, 1 + z * 1.6); if (z > 0.86) stars.push({ x, y, z, p: r1() * 6.28 }); }
  // shattered moon
  const mx = 1235, my = 165, mr = 72; let q = k.createRadialGradient(mx, my, mr, mx, my, mr * 3.2); q.addColorStop(0, 'rgba(200,180,255,.28)'); q.addColorStop(1, 'rgba(200,180,255,0)'); k.fillStyle = q; k.beginPath(); k.arc(mx, my, mr * 3.2, 0, 7); k.fill();
  k.save(); k.beginPath(); k.arc(mx, my, mr, 0, 7); k.moveTo(mx + 20, my - 80); k.lineTo(mx + 85, my - 30); k.lineTo(mx + 30, my - 18); k.lineTo(mx + 52, my + 4); k.lineTo(mx + 90, my + 10); k.lineTo(mx + 90, my - 90); k.closePath(); k.clip('evenodd');
  q = k.createRadialGradient(mx - 25, my - 25, 5, mx, my, mr); q.addColorStop(0, '#fbf7ff'); q.addColorStop(0.6, '#c9bdf0'); q.addColorStop(1, '#7d6cb8'); k.fillStyle = q; k.beginPath(); k.arc(mx, my, mr, 0, 7); k.fill();
  k.fillStyle = 'rgba(90,70,150,.35)'; for (const [cx, cy, cr] of [[-22, 14, 12], [8, 30, 8], [-30, -20, 7], [14, -6, 5], [-6, 48, 6]]) { k.beginPath(); k.arc(mx + cx, my + cy, cr, 0, 7); k.fill(); }
  k.strokeStyle = 'rgba(60,40,110,.6)'; k.lineWidth = 1.6; k.beginPath(); k.moveTo(mx - 50, my + 40); k.lineTo(mx - 20, my + 6); k.lineTo(mx + 6, my + 14); k.lineTo(mx + 30, my - 18); k.stroke(); k.restore();
  k.fillStyle = '#b9acea'; for (const [sx, sy, sr, ra] of [[1345, 118, 14, 0.4], [1372, 158, 9, 1.2], [1328, 82, 7, 2], [1402, 128, 5, 0.8], [1390, 92, 4, 2.6]]) { k.save(); k.translate(sx, sy); k.rotate(ra); k.beginPath(); k.moveTo(-sr, -sr * 0.4); k.lineTo(sr * 0.3, -sr); k.lineTo(sr, sr * 0.2); k.lineTo(-sr * 0.2, sr * 0.8); k.closePath(); k.fill(); k.restore(); }
  // far mountains
  const [mt, m] = mk(); st(m);
  for (const [base, amp, f, ph, col, rim] of [[400, 70, 0.006, 1, '#24184a', 'rgba(170,150,255,.35)'], [455, 50, 0.009, 4, '#1a1238', 'rgba(140,120,230,.25)']]) {
    m.beginPath(); m.moveTo(xmin, 560); for (let x = xmin; x <= xmax; x += 8) m.lineTo(x, base - Math.abs(ridge(x, amp, f, ph))); m.lineTo(xmax, 560); m.closePath(); m.fillStyle = col; m.fill();
    m.strokeStyle = rim; m.lineWidth = 1.5; m.beginPath(); for (let x = xmin; x <= xmax; x += 8) m.lineTo(x, base - Math.abs(ridge(x, amp, f, ph))); m.stroke();
  }
  // ruins and fallen tech
  const [ru, u] = mk(); st(u); u.fillStyle = '#120c22';
  u.beginPath(); u.moveTo(xmin, 520); for (let x = xmin; x <= xmax; x += 10) u.lineTo(x, 488 + ridge(x, 8, 0.02, 2)); u.lineTo(xmax, 520); u.closePath(); u.fill();
  const pillar = (x, w, h, cut) => { u.beginPath(); u.moveTo(x, 495); u.lineTo(x, 495 - h); u.lineTo(x + w * 0.35, 495 - h + cut); u.lineTo(x + w * 0.6, 495 - h - cut * 0.4); u.lineTo(x + w, 495 - h + cut * 0.8); u.lineTo(x + w, 495); u.closePath(); u.fill(); u.fillStyle = 'rgba(120,100,200,.18)'; u.fillRect(x, 495 - h + cut, 2, h - cut); u.fillStyle = '#120c22'; };
  pillar(60, 46, 230, 16); pillar(150, 40, 150, 12); pillar(-120, 50, 190, 20); pillar(1540, 44, 170, 14); pillar(1640, 48, 240, 18);
  u.lineWidth = 34; u.strokeStyle = '#120c22'; u.beginPath(); u.arc(330, 495, 105, Math.PI, Math.PI * 1.62); u.stroke(); u.fillRect(209, 380, 34, 115);
  u.save(); u.translate(1300, 470); u.rotate(-0.22); u.beginPath(); u.moveTo(-170, 18); u.lineTo(120, -30); u.lineTo(190, -6); u.lineTo(150, 22); u.lineTo(-120, 40); u.closePath(); u.fill();
  u.beginPath(); u.moveTo(40, -18); u.lineTo(90, -70); u.lineTo(112, -66); u.lineTo(92, -22); u.closePath(); u.fill();
  u.shadowColor = '#5ee6ff'; u.shadowBlur = 10; u.fillStyle = 'rgba(94,230,255,.85)'; for (let i = 0; i < 6; i++) u.fillRect(-90 + i * 32, 6 - i * 4.5, 10, 4); u.fillStyle = 'rgba(255,120,80,.8)'; u.fillRect(150, 4, 6, 6); u.restore();
  // ground
  const [gd, d] = mk(); st(d);
  gr = d.createLinearGradient(0, 490, 0, 900); gr.addColorStop(0, '#1c1430'); gr.addColorStop(0.5, '#130e20'); gr.addColorStop(1, '#0a0712'); d.fillStyle = gr;
  d.beginPath(); d.moveTo(xmin, 505); for (let x = xmin; x <= xmax; x += 10) d.lineTo(x, 498 + ridge(x, 5, 0.03, 5)); d.lineTo(xmax, ymax); d.lineTo(xmin, ymax); d.closePath(); d.fill();
  const r2 = rng(5);
  for (let row = 0; row < 16; row++) { const y = 505 + Math.pow(row / 15, 1.55) * (ymax - 505), sh = 6 + row * 4.2, sw = 30 + row * 11; let x = xmin - r2() * sw;
    while (x < xmax) { const w = sw * (0.7 + r2() * 0.6), l = 8 + r2() * 6, dd = Math.hypot((x + w / 2 - FX) / 1.4, (y - FY) * 2.2);
      if (dd > 150) { d.fillStyle = 'hsl(' + (255 + r2() * 20).toFixed(0) + ',' + (10 + r2() * 8).toFixed(0) + '%,' + l.toFixed(1) + '%)'; d.beginPath(); d.moveTo(x + 2 + r2() * 4, y - sh / 2); d.lineTo(x + w - 2 - r2() * 4, y - sh / 2 + r2() * 2); d.lineTo(x + w - r2() * 3, y + sh / 2); d.lineTo(x + r2() * 3, y + sh / 2 - r2() * 2); d.closePath(); d.fill();
        d.fillStyle = 'rgba(255,255,255,.04)'; d.fillRect(x + 3, y - sh / 2, w - 6, 1.2);
        if (r2() < 0.22) { d.fillStyle = 'rgba(70,120,60,' + (0.18 + r2() * 0.2).toFixed(2) + ')'; d.beginPath(); d.ellipse(x + r2() * w, y + sh * 0.35, w * 0.25, sh * 0.25, 0, 0, 7); d.fill(); }
        if (r2() < 0.1) { d.fillStyle = 'rgba(150,140,170,.25)'; for (let a = 0; a < 5; a++) d.fillRect(x + r2() * w, y + (r2() - 0.5) * sh, 1.5, 1.5); } }
      x += w + 2; } }
  q = d.createRadialGradient(FX, FY + 8, 10, FX, FY + 8, 200); q.addColorStop(0, '#2a1b18'); q.addColorStop(0.6, 'rgba(30,20,22,.8)'); q.addColorStop(1, 'rgba(20,14,22,0)'); d.save(); d.translate(FX, FY + 8); d.scale(1, 0.36); d.translate(-FX, -FY - 8); d.fillStyle = q; d.beginPath(); d.arc(FX, FY + 8, 200, 0, 7); d.fill(); d.restore();
  for (const [x, y, h, w] of [[120, 640, 120, 42], [1480, 630, 110, 40], [600, 880, 160, 58]]) { d.fillStyle = '#1d1630'; d.beginPath(); d.moveTo(x - w / 2, y); d.lineTo(x - w * 0.42, y - h); d.lineTo(x + w * 0.1, y - h - 10); d.lineTo(x + w * 0.45, y - h + 14); d.lineTo(x + w / 2, y); d.closePath(); d.fill(); d.fillStyle = 'rgba(255,255,255,.05)'; d.fillRect(x - w * 0.42, y - h, 3, h); d.fillStyle = 'rgba(0,0,0,.35)'; d.beginPath(); d.ellipse(x + 10, y, w * 0.8, 9, 0, 0, 7); d.fill(); }
  // foreground and vignette
  const [fg, f] = mk(); st(f); f.fillStyle = '#06040b';
  const tuft = (x, y, n, hh) => { for (let i = 0; i < n; i++) { const a = -1.9 + i / n * 1.2, L = hh * (0.6 + ((i * 37) % 10) / 20); f.beginPath(); f.moveTo(x - 5 + i * 4, y); f.quadraticCurveTo(x + i * 4 + Math.cos(a) * L * 0.4, y - L * 0.6, x + i * 4 + Math.cos(a) * L, y + Math.sin(a) * L); f.lineTo(x + i * 4 + 4, y); f.fill(); } };
  tuft(xmin + 30, ymax, 14, 90); tuft(xmax - 120, ymax, 14, 100); tuft(330, ymax, 8, 50); tuft(1250, ymax, 8, 55);
  f.beginPath(); f.moveTo(xmin, ymax); f.lineTo(xmin, 600); f.lineTo(xmin + 70, 610); f.lineTo(xmin + 90, ymax); f.fill();
  f.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0); q = f.createRadialGradient(VW / 2, VH * 0.58, Math.min(VW, VH) * 0.35, VW / 2, VH * 0.58, Math.max(VW, VH) * 0.78); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.62)'); f.fillStyle = q; f.fillRect(-PAD, 0, VW + PAD * 2, VH);
  layers = { sky, mt, ru, gd, fg };
}
// ---------- frame ----------
function loop(now) {
  raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  tx += (px - tx) * Math.min(1, dt * 3); ty += (py - ty) * Math.min(1, dt * 3);
  FL = 0.86 + Math.sin(T * 11) * 0.06 + Math.sin(T * 23.7 + 1) * 0.04 + Math.sin(T * 5.3) * 0.05;
  el.style.setProperty('--fl', FL.toFixed(3));
  if (!layers) return; campAudio.tick(T);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  const L = (c, k, ky) => (g.setTransform(1, 0, 0, 1, 0, 0), g.drawImage(c, Math.round((-PAD - tx * k) * DPR), Math.round(-ty * (ky || 0) * DPR)));
  L(layers.sky, 6, 3);
  g.setTransform(DPR, 0, 0, DPR, (OX - tx * 6) * DPR, (OY - ty * 3) * DPR); g.scale(S, S);
  for (const s of stars) { const a = 0.4 + 0.6 * Math.abs(Math.sin(T * (0.8 + s.z) + s.p)); g.fillStyle = 'rgba(255,250,255,' + a.toFixed(2) + ')'; g.fillRect(s.x - 0.5, s.y - 2, 1.5, 5); g.fillRect(s.x - 2, s.y - 0.5, 5, 1.5); }
  L(layers.mt, 12, 4); L(layers.ru, 22, 6); L(layers.gd, 34, 8);
  g.setTransform(DPR * S, 0, 0, DPR * S, (OX - tx * 34) * DPR, (OY - ty * 8) * DPR);
  // firelight on ground
  g.globalCompositeOperation = 'lighter';
  g.save(); g.translate(FX, FY); g.scale(1, 0.42); let q = g.createRadialGradient(0, 0, 20, 0, 0, 620); q.addColorStop(0, 'rgba(255,140,60,' + (0.42 * FL).toFixed(3) + ')'); q.addColorStop(0.35, 'rgba(255,90,30,' + (0.16 * FL).toFixed(3) + ')'); q.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 620, 0, 7); g.fill(); g.restore();
  // rune glyphs
  for (const [x, y, h] of [[120, 640, 120], [1480, 630, 110], [600, 880, 160]]) { const a = 0.45 + 0.35 * Math.sin(T * 1.6 + x); g.strokeStyle = 'rgba(94,230,255,' + a.toFixed(2) + ')'; g.lineWidth = 3; g.shadowColor = '#5ee6ff'; g.shadowBlur = 14; const cy = y - h * 0.55, r = h * 0.12; g.beginPath(); g.moveTo(x, cy - r * 2); g.lineTo(x, cy + r * 2); g.moveTo(x - r, cy - r); g.lineTo(x + r, cy + r * 0.2); g.moveTo(x + r, cy - r * 1.2); g.lineTo(x - r, cy + r); g.stroke(); g.beginPath(); g.arc(x, cy - r * 2.6, r * 0.45, 0, 7); g.stroke(); }
  g.shadowBlur = 0; g.globalCompositeOperation = 'source-over';
  drawFire();
  // embers, wisps and sparks
  const cap = low ? 26 : 90; if (embers.length < cap && Math.random() < (low ? 0.4 : 0.9)) embers.push({ x: FX + (Math.random() - 0.5) * 80, y: FY - 20 - Math.random() * 40, vx: (Math.random() - 0.5) * 30, vy: -(60 + Math.random() * 110), l: 1.6 + Math.random() * 2.4, m: 4, p: Math.random() * 6.28, r: 1.2 + Math.random() * 2 });
  g.globalCompositeOperation = 'lighter';
  for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.l -= dt; if (e.l <= 0) { embers.splice(i, 1); continue; } e.x += (e.vx + Math.sin(T * 2 + e.p) * 26) * dt; e.y += e.vy * dt; const a = Math.min(1, e.l / 1.2); g.fillStyle = 'rgba(255,' + (120 + Math.floor(a * 100)) + ',50,' + a.toFixed(2) + ')'; g.beginPath(); g.arc(e.x, e.y, e.r * (0.6 + a * 0.6), 0, 7); g.fill(); }
  for (const w of wisps) { const x = w.x + Math.sin(T * w.sp + w.p) * 40, y = w.y + Math.cos(T * w.sp * 1.3 + w.p) * 18, a = 0.25 + 0.25 * Math.sin(T * 2 + w.p); q = g.createRadialGradient(x, y, 0, x, y, 14); q.addColorStop(0, 'rgba(120,240,255,' + a.toFixed(2) + ')'); q.addColorStop(1, 'rgba(120,240,255,0)'); g.fillStyle = q; g.fillRect(x - 14, y - 14, 28, 28); }
  for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.l -= dt; if (s.l <= 0) { sparks.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; s.vx *= 0.98; const a = Math.min(1, s.l * 1.6); g.fillStyle = 'rgba(' + s.c + ',' + a.toFixed(2) + ')'; g.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); }
  g.globalCompositeOperation = 'source-over';
  stage.style.translate = (-tx * 34) + 'px ' + (-ty * 8) + 'px';
  L(layers.fg, 60, 12);
}
function drawFire() {
  const ring = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ring.push([FX + Math.cos(a) * 108, FY + Math.sin(a) * 34, Math.sin(a)]); }
  const stone = ([x, y, sn]) => { g.fillStyle = '#2c2538'; g.beginPath(); g.ellipse(x, y, 24, 14, 0, 0, 7); g.fill(); const lit = sn < 0 ? 0.55 : 0.25; g.fillStyle = 'rgba(255,150,80,' + (lit * FL).toFixed(3) + ')'; g.beginPath(); g.ellipse(x, y - 4, 18, 7, 0, 0, 7); g.fill(); };
  ring.filter(r => r[2] < 0).forEach(stone);
  g.save(); g.translate(FX, FY - 6);
  for (const [ang, len] of [[0.35, 170], [-0.35, 170], [0.05, 150]]) { g.save(); g.rotate(ang); g.fillStyle = '#3a2416'; g.beginPath(); g.roundRect(-len / 2, -12, len, 24, 12); g.fill(); g.fillStyle = '#5a3a22'; g.fillRect(-len / 2 + 10, -10, len - 20, 5); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,110,30,' + (0.55 * FL).toFixed(3) + ')'; g.fillRect(-len * 0.28, -12, len * 0.56, 6); g.restore(); }
  g.restore();
  g.globalCompositeOperation = 'lighter';
  let q = g.createRadialGradient(FX, FY - 70, 8, FX, FY - 70, 260); q.addColorStop(0, 'rgba(255,200,110,' + (0.5 * FL).toFixed(3) + ')'); q.addColorStop(0.5, 'rgba(255,110,40,' + (0.12 * FL).toFixed(3) + ')'); q.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = q; g.beginPath(); g.arc(FX, FY - 70, 260, 0, 7); g.fill();
  const LAY = [['255,70,20', 0.6, 62, 150], ['255,140,40', 0.6, 46, 122], ['255,210,110', 0.6, 30, 88], ['255,246,214', 0.55, 14, 52]];
  LAY.forEach(([col, al, hw, H], li) => { for (let k = -3; k <= 3; k++) { const h = H * (0.62 + 0.38 * Math.abs(Math.sin(T * (2.6 + li * 0.7) + k * 2.3 + li))) * (1 - Math.abs(k) * 0.17), x = FX + k * hw * 0.36, sw = Math.sin(T * 4.6 + k * 1.3 + li) * (10 - li * 2), w = hw * (1 - Math.abs(k) * 0.15), b = FY - 8;
    g.fillStyle = 'rgba(' + col + ',' + (al * (0.75 + 0.25 * FL)).toFixed(3) + ')'; g.beginPath(); g.moveTo(x - w / 2, b); g.quadraticCurveTo(x - w * 0.62, b - h * 0.45, x + sw, b - h); g.quadraticCurveTo(x + w * 0.62, b - h * 0.45, x + w / 2, b); g.quadraticCurveTo(x, b + w * 0.25, x - w / 2, b); g.fill(); } });
  g.globalCompositeOperation = 'source-over';
  ring.filter(r => r[2] >= 0).forEach(stone);
}
// ---------- ambient sound hooks ----------
export const campAudio = (() => {
  let ac = null, out = null, on = false, next = 0;
  const level = () => (api && !api.isMuted() ? 0.5 * (api.getVolume ? api.getVolume() : 0.6) : 0);
  const noise = (dur) => { const b = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  return {
    start() { if (on) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); out = ac.createGain(); out.gain.value = level(); out.connect(ac.destination);
      const n = ac.createBufferSource(); n.buffer = noise(2); n.loop = true; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const gn = ac.createGain(); gn.gain.value = 0.16; n.connect(lp); lp.connect(gn); gn.connect(out); n.start(); on = true; this._n = n; } catch (e) {} },
    stop() { if (!on) return; try { this._n.stop(); out.disconnect(); } catch (e) {} on = false; },
    tick(t) { if (!on) return; out.gain.value = level(); if (t < next) return; next = t + 0.05 + Math.random() * 0.35; try { const s = ac.createBufferSource(); s.buffer = noise(0.03); const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800 + Math.random() * 2500; const gn = ac.createGain(); const n = ac.currentTime; gn.gain.setValueAtTime(0.05 + Math.random() * 0.16, n); gn.gain.exponentialRampToValueAtTime(0.001, n + 0.04); s.connect(hp); hp.connect(gn); gn.connect(out); s.start(n); } catch (e) {} },
    blip(f) { if (!on) return; try { const o = ac.createOscillator(), gn = ac.createGain(), n = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * 1.5, n + 0.12); gn.gain.setValueAtTime(0.0001, n); gn.gain.exponentialRampToValueAtTime(0.08, n + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, n + 0.25); o.connect(gn); gn.connect(out); o.start(n); o.stop(n + 0.3); } catch (e) {} },
    get on() { return on; },
  };
})();
