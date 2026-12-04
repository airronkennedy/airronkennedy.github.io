/* Supplies tool (/ops/supplies/): per building, supply items with an expected (par) amount, an actual count and what to bring from the warehouse.
   Makes the warehouse supplies form (SuppliesForm) as a PDF. Data: WPSupplies (shared/supplies.js). Nothing is uploaded. */
(() => {
'use strict';
const SP = window.WPSupplies, ST = window.WPStore, SF = window.SuppliesForm;
const $ = id => document.getElementById(id), root = $('sp-view');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let view = { name: 'home', id: '' }, started = false;

function toast(msg, undo) {
  const t = $('sp-toast'); t.replaceChildren(document.createTextNode(msg));
  if (undo) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.onclick = () => { clearTimeout(toast.t); t.classList.remove('on'); undo(); }; t.append(b); }
  t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), undo ? 7000 : 2600);
}
const todayYmd = () => ST.todayYmd();
const stamp = () => { const y = todayYmd(), p = y.split('-').map(Number); return DOW[new Date(p[0], p[1] - 1, p[2], 12).getDay()] + '-' + y; };
const slug = t => String(t).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'building';
const fmtN = n => n == null ? '' : String(n);
function filterKey(){ return 'wp.view.team.' + (((ST && ST.SITE) || {}).id || 'salem'); }
function readFilter(){ try { const v = sessionStorage.getItem(filterKey()); if (v === 'all' || /^[0-9]+$/.test(v)) return v; } catch (e) {} return 'all'; }
function writeFilter(v){ try { sessionStorage.setItem(filterKey(), v); } catch (e) {} }
function teamsWithBuildings(){
  if (ST && ST.buildingsByTeam) return ST.buildingsByTeam().filter(t => t.buildings.length);
  return [];
}
function teamOf(b){
  const t = (ST && ST.siteTeams ? ST.siteTeams() : []).find(x => x.teamId && b && x.teamId === b.team);
  return t || { n: 0, name: '' };
}
function viewOf(){
  const built = teamsWithBuildings();
  const show = built.length > 1;
  let f = readFilter();
  if (!show) f = 'all';
  else if (f !== 'all' && !built.some(t => String(t.n) === f)) f = 'all';
  const teamId = (f !== 'all' && show) ? (built.find(t => String(t.n) === f) || {}).teamId : '';
  return { f, show, built, teamId };
}

/* ---------- PDFs ---------- */
function pagesFor(b, opts) {
  const lines = SP.sheetLines(b.id, opts);
  return SF.paginate(b.name + ' Supplies', lines);
}
function save(doc, name) { doc.save(name); }
function makeSheet(b, opts) {
  const lines = SP.sheetLines(b.id, opts);
  if (!lines.length) { toast('Nothing to bring for ' + b.name + ' yet. Fill in expected and count, or type a bring amount.'); return; }
  const doc = SF.buildPDF(window.jspdf.jsPDF, pagesFor(b, opts), { building: b.name });
  save(doc, slug(b.name) + '-Supplies-' + stamp() + '.pdf'); toast('Warehouse sheet made for ' + b.name + '.');
}
function blankSheet(b) {
  const doc = SF.buildPDF(window.jspdf.jsPDF, [{ title: b.name + ' Supplies', entries: [] }], { building: b.name });
  save(doc, slug(b.name) + '-Supplies-BLANK.pdf');
}
function routeSheet(opts) {
  const vt = viewOf();
  const stops = (SP.todayRouteFor ? SP.todayRouteFor(todayYmd(), vt.teamId || undefined) : SP.todayRoute()).filter(b => SP.needs(b.id).length);
  if (!stops.length) { toast('No supplies needed on today\u2019s route yet.'); return; }
  let pages = []; stops.forEach(b => { pages = pages.concat(pagesFor(b, opts)); });
  const doc = SF.buildPDF(window.jspdf.jsPDF, pages, {});
  save(doc, 'Todays-Route-Supplies-' + stamp() + '.pdf'); toast('One PDF for ' + stops.length + (stops.length === 1 ? ' stop.' : ' stops.'));
}

/* ---------- views ---------- */
function card(b, today) {
  const its = SP.items(b.id), nb = SP.needs(b.id).length;
  const sub = its.length ? its.length + (its.length === 1 ? ' item' : ' items') + (nb ? ' \u00b7 <b>' + nb + ' to bring</b>' : ' \u00b7 nothing to bring') : 'No supplies set up yet';
  return '<li><button type="button" class="sp-card' + (today ? ' today' : '') + '" data-act="open" data-id="' + esc(b.id) + '"><span class="n">' + esc(b.name) + '</span><span class="s">' + sub + '</span></button></li>';
}
function cardsHtml(list, today, group) {
  if (!group) return list.map(b => card(b, today)).join('');
  const order = [];
  list.forEach(b => { const n = b.teamN || teamOf(b).n; if (!order.includes(n)) order.push(n); });
  return order.map(n => {
    const ts = list.filter(b => (b.teamN || teamOf(b).n) === n);
    const name = (ts[0] && (ts[0].teamName || teamOf(ts[0]).name)) || ('Team ' + n);
    return '<li class="sp-tg">' + esc(name) + '</li>' + ts.map(b => card(b, today)).join('');
  }).join('');
}
function home() {
  const vt = viewOf();
  const all = (SP.buildingsFor ? SP.buildingsFor(vt.teamId || undefined) : SP.buildings()).map(b => Object.assign({}, b, { teamN: teamOf(b).n, teamName: teamOf(b).name }));
  const route = (SP.todayRouteFor ? SP.todayRouteFor(todayYmd(), vt.teamId || undefined) : SP.todayRoute());
  const rid = new Set(route.map(b => b.id));
  const routeNeedCount = route.filter(b => SP.needs(b.id).length).length;
  const others = all.filter(b => !rid.has(b.id));
  const group = vt.show && vt.f === 'all';
  const filterBar = vt.show ? '<div class="sp-tfilter" role="group" aria-label="Team">' +
    '<button type="button" class="sp-chip" data-act="filter" data-team="all" aria-pressed="' + (vt.f === 'all' ? 'true' : 'false') + '">All teams</button>' +
    vt.built.map(t => '<button type="button" class="sp-chip" data-act="filter" data-team="' + t.n + '" aria-pressed="' + (vt.f === String(t.n) ? 'true' : 'false') + '">' + esc(t.name) + '</button>').join('') +
    '</div>' : '';
  root.innerHTML = '<p class="sp-hint">Set what each building should have, count what is there, and see what to bring from the warehouse.</p>' + filterBar +
    '<button type="button" class="sp-btn primary" data-act="route"' + (routeNeedCount ? '' : ' disabled') + '>All of today\u2019s route (' + routeNeedCount + (routeNeedCount === 1 ? ' stop' : ' stops') + ' with supplies)</button>' +
    '<label class="sp-chk"><input type="checkbox" id="sp-ini"> Put my initials on the lines</label>' +
    (route.length ? '<h2 class="sp-h2">Today\u2019s route</h2><ul class="sp-cards">' + cardsHtml(route, true, group) + '</ul>' : '') +
    '<h2 class="sp-h2">' + (route.length ? 'Other buildings' : 'Buildings') + '</h2>' +
    (others.length ? '<ul class="sp-cards">' + cardsHtml(others, false, group) + '</ul>' : (all.length ? '<p class="sp-hint">All your buildings are on today\u2019s route.</p>' : '<div class="sp-empty">No buildings yet. Add one on the <a href="/ops/teams-hub/">Teams hub</a> or in <a href="/ops/manage/">Manage</a> and it shows up here by itself.</div>'));
}
function building(b) {
  const its = SP.items(b.id), nb = SP.needs(b.id).length;
  const rows = its.map(x => {
    const auto = SP.bringOf(Object.assign({}, x, { bring: null })), manual = SP.isManual(x), br = SP.bringOf(x);
    return '<div class="sp-row" data-id="' + esc(x.id) + '"><div class="it"><div class="nm">' + esc(x.item) + (x.unit ? ' <small>(' + esc(x.unit) + ')</small>' : '') + (br ? '<span class="sp-flag">bring ' + esc(br) + '</span>' : '') + '</div><button type="button" class="sp-x" data-act="del" data-item="' + esc(x.id) + '" aria-label="Remove ' + esc(x.item) + '">\u00d7</button></div>' +
      '<div class="sp-grid"><div><label for="p-' + esc(x.id) + '">Expected</label><input id="p-' + esc(x.id) + '" data-f="par" inputmode="decimal" value="' + esc(fmtN(x.par)) + '" placeholder="\u2014"></div>' +
      '<div><label for="c-' + esc(x.id) + '">Count</label><input id="c-' + esc(x.id) + '" data-f="count" inputmode="decimal" value="' + esc(fmtN(x.count)) + '" placeholder="\u2014"></div>' +
      '<div class="bring"><label for="b-' + esc(x.id) + '">Bring</label><input id="b-' + esc(x.id) + '" data-f="bring" inputmode="decimal" value="' + esc(manual ? fmtN(x.bring) : '') + '" placeholder="' + (auto != null ? esc(auto) + ' auto' : '\u2014') + '"></div></div></div>';
  }).join('');
  const lib = ST.supplies().map(s => '<option value="' + esc(s.item) + '" data-unit="' + esc(s.unit || '') + '">').join('');
  root.innerHTML = '<div class="sp-bhead"><button type="button" class="sp-linkbtn" style="text-align:left" data-act="home">\u2190 All buildings</button></div>' +
    '<h2 class="sp-title">' + esc(b.name) + ' supplies</h2>' +
    '<p class="sp-hint">Bring = expected \u2212 count (never below 0), or type your own amount. Blank numbers are fine.</p>' +
    '<button type="button" class="sp-btn primary" data-act="make"' + (nb ? '' : ' disabled') + '>Make warehouse sheet (' + nb + (nb === 1 ? ' line' : ' lines') + ')</button>' +
    '<label class="sp-chk"><input type="checkbox" id="sp-ini"> Put my initials on the lines</label>' +
    '<div class="sp-two"><button type="button" class="sp-btn sm" data-act="blank">Blank form</button><button type="button" class="sp-btn sm" data-act="order"' + (nb ? '' : ' disabled') + '>Add to supply request</button></div>' +
    '<h2 class="sp-h2">Items</h2>' + (rows || '<div class="sp-empty">No items yet. Add what this building needs below.</div>') +
    '<div class="sp-add"><strong>Add an item</strong><input class="sp-in" id="a-item" list="a-lib" placeholder="Item (for example Toilet paper)" autocomplete="off"><datalist id="a-lib">' + lib + '</datalist>' +
    '<div class="sp-two"><input class="sp-in" id="a-unit" list="a-units" placeholder="Unit (cs, ea, roll\u2026)" autocomplete="off"><input class="sp-in" id="a-par" inputmode="decimal" placeholder="Expected (optional)"></div>' +
    '<datalist id="a-units"><option value="cs"><option value="ea"><option value="roll"><option value="gal"><option value="bx"><option value="pkg."></datalist>' +
    '<button type="button" class="sp-btn" data-act="add">Add item</button></div>';
}
function render() {
  if (!started) return;
  const keep = document.getElementById('sp-ini'), ini = keep ? keep.checked : false;
  if (view.name === 'building') { const b = SP.byId(view.id); if (!b) { view = { name: 'home', id: '' }; home(); } else building(b); } else home();
  const c = document.getElementById('sp-ini'); if (c) c.checked = ini || localStorage.getItem('wp.supplies.ini') === '1';
}
function safeRender() {
  if (!started) return;
  const a = document.activeElement; if (a && root.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) return;
  render();
}
const wantIni = () => { const c = $('sp-ini'); return !!(c && c.checked); };
function ensureIni() {
  if (!wantIni()) return true;
  if (SP.initials()) return true;
  const v = (window.prompt('Your initials for the form (saved once):', '') || '').trim();
  if (!v) { toast('No initials added.'); return false; }
  SP.setInitials(v); if (ST.setInitials && !ST.initials()) ST.setInitials(v); return true;
}

root.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, b = view.id ? SP.byId(view.id) : null;
  if (a === 'open') { view = { name: 'building', id: t.dataset.id }; render(); window.scrollTo(0, 0); }
  else if (a === 'home') { view = { name: 'home', id: '' }; render(); }
  else if (a === 'filter') { writeFilter(t.dataset.team || 'all'); render(); }
  else if (a === 'route') { if (ensureIni()) routeSheet({ initials: wantIni() }); }
  else if (a === 'make' && b) { if (ensureIni()) makeSheet(b, { initials: wantIni() }); }
  else if (a === 'blank' && b) blankSheet(b);
  else if (a === 'order' && b) { const r = SP.addToOrders(b.id); toast(r === 'added' ? 'Added to Orders in the Management Assistant.' : r === 'updated' ? 'Updated today\u2019s request in Orders.' : r === 'exists' ? 'Already in Orders for today.' : 'Nothing to add yet.'); }
  else if (a === 'del' && b) { const gone = SP.remove(b.id, t.dataset.item); if (gone) toast('Removed ' + gone.item + '.', () => { SP.restore(b.id, gone); render(); }); render(); }
  else if (a === 'add' && b) {
    const item = $('a-item').value, unit = $('a-unit').value, par = $('a-par').value;
    if (!item.trim()) { toast('Type the item first.'); $('a-item').focus(); return; }
    const lib = ST.supplies().find(s => s.item.toLowerCase() === item.trim().toLowerCase());
    SP.add(b.id, item, unit || (lib && lib.unit) || '', par); render(); toast('Added ' + item.trim() + '.');
  }
});
root.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'sp-ini') { try { localStorage.setItem('wp.supplies.ini', t.checked ? '1' : '0'); } catch (x) {} return; }
  const f = t.dataset && t.dataset.f; if (!f || !view.id) return;
  const row = t.closest('.sp-row'); SP.update(view.id, row.dataset.id, { [f]: t.value }); render();
});
function init() {
  started = true;
  const m = /^#b\/(.+)$/.exec(location.hash || ''); if (m && SP.byId(decodeURIComponent(m[1]))) view = { name: 'building', id: decodeURIComponent(m[1]) };
  $('sp-app').hidden = false; render();
  if (ST.onChange) ST.onChange(safeRender);
}
const start = () => { if (!started) init(); };
window.addEventListener('workplanet-unlocked', start);
if (document.body.classList.contains('unlocked')) start();
})();
