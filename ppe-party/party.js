/* Shared helpers for Airron's Showcase: sound, confetti, QR, one shared live game (Supabase), questions. */
(() => {
'use strict';
const T = window.TRIVIA;
const BASE = location.origin + '/ppe-party/';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- sound ---------- */
let ac = null, muted = localStorage.getItem('ppe-party-muted') === '1';
const muteListeners = [];
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
function tone(f, t0, d, type = 'sine', vol = .18, slide) {
  const a = ctx(); if (!a || muted || a.state !== 'running') return;
  const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, s); if (slide) o.frequency.exponentialRampToValueAtTime(slide, s + d);
  g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + .015); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(g).connect(a.destination); o.start(s); o.stop(s + d + .02);
}
const sfx = {
  tick: urgent => tone(urgent ? 1100 : 760, 0, .07, 'square', urgent ? .1 : .05),
  join: () => { tone(660, 0, .12, 'triangle', .14); tone(990, .08, .16, 'triangle', .14); },
  go: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, i * .09, .16, 'triangle', .18)); },
  blip: i => tone(500 + i * 90, 0, .06, 'square', .05),
  correct: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .08, .22, 'triangle', .2)); },
  wrong: () => { tone(220, 0, .35, 'sawtooth', .14, 110); tone(165, .12, .4, 'sawtooth', .12, 80); },
  whoosh: () => tone(300, 0, .3, 'sine', .1, 900),
  fanfare: () => { [523, 523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, i * .13, i > 6 ? .6 : .2, 'triangle', .2)); tone(262, 0, 1.2, 'sine', .1); }
};
function setMuted(m) { muted = !!m; localStorage.setItem('ppe-party-muted', muted ? '1' : '0'); muteListeners.forEach(f => f(muted)); }
function defaultMute(def) { if (localStorage.getItem('ppe-party-muted') === null) muted = def; }

/* ---------- confetti ---------- */
let cv, cx, parts = [], cfRaf = 0;
function ensureCanvas() {
  if (cv) return; cv = document.getElementById('confetti'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.appendChild(cv); }
  cx = cv.getContext('2d'); fit(); addEventListener('resize', fit);
}
function fit() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
function confetti(n, ox = .5, oy = .5, spread = 1) {
  ensureCanvas(); if (reduce) n = Math.round(n / 4);
  const cols = ['#007440', '#ffc83d', '#ff4d5e', '#2f7bff', '#8b5cf6', '#12b76a', '#ffffff'];
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 9) * spread;
    parts.push({ x: innerWidth * ox, y: innerHeight * oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: 4 + Math.random() * 6, c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 100 + Math.random() * 60 }); }
  if (!cfRaf) cfRaf = requestAnimationFrame(cfStep);
}
function cfStep() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 30);
  for (const p of parts) { p.vy += .26; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.globalAlpha = Math.min(1, p.life / 30); cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); }
  cfRaf = parts.length ? requestAnimationFrame(cfStep) : 0;
  if (!parts.length) cx.clearRect(0, 0, innerWidth, innerHeight);
}

/* ---------- QR (client side) ---------- */
function qrSvg(text) {
  const q = window.qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }).replace(/#000000/g, '#003d22');
}

/* ---------- questions ---------- */
const complete = q => q && typeof q.q === 'string' && q.q.trim() && Array.isArray(q.a) && q.a.length === 4 &&
  q.a.every(x => typeof x === 'string' && x.trim()) && Number.isInteger(q.c) && q.c >= 0 && q.c < 4;
async function loadQuestions() {
  let list = null;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
    const r = await fetch(T.url + '/rest/v1/issa_trivia?select=questions&id=eq.1', { headers: { apikey: T.key, Authorization: 'Bearer ' + T.key }, signal: ctl.signal, cache: 'no-store' });
    clearTimeout(t);
    if (r.ok) { const rows = await r.json(); if (rows[0] && Array.isArray(rows[0].questions)) list = rows[0].questions; }
  } catch (e) {}
  let ok = (list || []).filter(complete).slice(0, T.max).map(r => Object.assign({}, r, { slide: slideOf(r) }));
  return ok;
}

/* ---------- one shared live game (Supabase table + realtime broadcast) ---------- */
const uid = () => Math.random().toString(36).slice(2, 8);
let sb = null;
function client() { if (!sb) sb = window.supabase.createClient(T.url, T.key, { realtime: { params: { eventsPerSecond: 25 } }, auth: { persistSession: false, autoRefreshToken: false } }); return sb; }
const HDR = () => ({ apikey: T.key, Authorization: 'Bearer ' + T.key, 'Content-Type': 'application/json' });
async function rpc(name, body) {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 8000);
  let r; try { r = await fetch(T.url + '/rest/v1/rpc/' + name, { method: 'POST', headers: HDR(), body: JSON.stringify(body || {}), signal: ac.signal }); } finally { clearTimeout(to); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || ('error ' + r.status));
  return j;
}
async function fetchLive() {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 8000);
  let r; try { r = await fetch(T.url + '/rest/v1/issa_live_game?select=state,updated_at&id=eq.1', { headers: HDR(), cache: 'no-store', signal: ac.signal }); } finally { clearTimeout(to); }
  if (!r.ok) throw new Error('read ' + r.status);
  const rows = await r.json(); return rows[0] ? rows[0].state : null;
}
/* Clock offset: server time - local time, so countdowns match on every device. */
let clockOffset = 0;
async function syncClock() {
  try { const t0 = Date.now(); const r = await fetch(T.url + '/rest/v1/issa_live_game?select=id&id=eq.1', { method: 'HEAD', headers: { apikey: T.key } }); const t1 = Date.now();
    const d = r.headers.get('date'); if (d) { const srv = Date.parse(d); if (!isNaN(srv)) clockOffset = srv + 500 - (t0 + t1) / 2; } } catch (e) {}
  return clockOffset;
}
const now = () => Date.now() + clockOffset;

/* Live subscription: realtime broadcast + polling fallback. cb(state) on each new state. */
function live(cb, opts = {}) {
  const ch = client().channel('ppe-party-live', { config: { broadcast: { self: false } } });
  let last = '', closed = false, poll = 0;
  const emit = st => { if (!st || closed) return; const sig = JSON.stringify(st); if (sig === last) return; last = sig; cb(st); };
  let lastBc = 0, subscribed = false;
  ch.on('broadcast', { event: 'state' }, m => { lastBc = Date.now(); emit(m.payload && m.payload.s); });
  ch.subscribe(status => { subscribed = status === 'SUBSCRIBED'; });
  const refresh = () => fetchLive().then(emit).catch(() => {});
  refresh();
  /* Players and the mirror poll slowly while broadcasts are arriving (saves bandwidth); the host and any page without recent broadcasts poll every second. */
  const fast = opts.pollMs || 1000, slow = opts.slowMs || 0;
  const loop = () => { if (closed) return; refresh(); poll = setTimeout(loop, slow && subscribed && Date.now() - lastBc < 3500 ? slow : fast); };
  poll = setTimeout(loop, fast);
  syncClock();
  return { refresh, announce: st => ch.send({ type: 'broadcast', event: 'state', payload: { s: st } }), close: () => { closed = true; clearTimeout(poll); client().removeChannel(ch); } };
}
/* ---------- slides (a round = slide + question) ---------- */
const slideOf = r => { const s = r && r.slide && typeof r.slide === 'object' ? r.slide : (r && typeof r === 'object' && ('title' in r || 'body' in r || 'img' in r) && !('q' in r) ? r : {}); return { title: String(s.title || ''), body: String(s.body || ''), img: /^https?:\/\//i.test(String(s.img || '')) ? String(s.img) : '' }; };
const slideBullets = s => String(s.body || '').split(/\r?\n/).map(x => x.replace(/^\s*[-•*–]\s*/, '').trim()).filter(Boolean);
const hasSlide = r => { const s = slideOf(r); return !!(s.title.trim() || slideBullets(s).length || s.img); };
const roundComplete = r => complete(r) || hasSlide(r);
function slideEl(r, opts = {}) {
  const s = slideOf(r), h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const el = h('div', 'sv' + (opts.compact ? ' compact' : ''));
  if (opts.label) el.append(h('p', 'sv-kicker', opts.label));
  const grid = h('div', 'sv-grid' + (s.img ? ' has-img' : ''));
  const txt = h('div', 'sv-text');
  txt.append(h('h1', 'sv-title', s.title.trim() || (opts.fallbackTitle || '')));
  txt.append(h('div', 'sv-rule'));
  const bl = slideBullets(s);
  if (bl.length) { const ul = h('ul', 'sv-list'); bl.forEach((b, i) => { const li = h('li', null, b); li.style.animationDelay = (0.15 + i * 0.12) + 's'; ul.append(li); }); txt.append(ul); }
  grid.append(txt);
  if (s.img) { const fig = h('div', 'sv-img'); const im = document.createElement('img'); im.src = s.img; im.alt = s.title || 'Slide image'; im.referrerPolicy = 'no-referrer'; im.onerror = () => { fig.remove(); grid.classList.remove('has-img'); }; fig.append(im); grid.append(fig); }
  el.append(grid);
  return el;
}
window.Party = { T, BASE, sfx, ctx, tone, setMuted, isMuted: () => muted, onMute: f => muteListeners.push(f), defaultMute, confetti, qrSvg, loadQuestions, complete, uid, slideOf, slideBullets, hasSlide, roundComplete, slideEl,
  rpc, fetchLive, live, now, syncClock, joinUrl: () => BASE, displayUrl: () => BASE + 'display/', reduce };
})();
