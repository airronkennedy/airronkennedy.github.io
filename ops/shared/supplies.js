/* Work Planet supplies data (window.WPSupplies). One localStorage key, additive, never overwrites:
   airron.workplanet.supplies.v1 = {v:1, created, ini, lists:{<buildingId>:{name, items:[{id,item,unit,par,count,bring,countAt,added}]}}}
   - par = expected amount (optional), count = actual count (optional), bring = manual bring amount (optional).
   - Bring from warehouse = manual bring if typed, else max(par - count, 0) when both numbers are filled in.
   - A raw backup of every Work Planet key is taken once, before this key is first created (WPStore.supplyBackup()).
   - Reactive: every save calls WPStore.noteChange(KEY), so hub, Management Assistant and the Supplies page update at once. */
(function () {
'use strict';
const KEY = 'airron.workplanet.supplies.v1';
const S = () => window.WPStore;
const trim = v => typeof v === 'string' ? v.trim() : '';
const low = v => trim(String(v == null ? '' : v)).toLowerCase();
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
function num(v) { if (v === '' || v == null) return null; const n = Number(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null; }
function read() { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' && v.lists ? v : null; } catch (e) { return null; } }
function data() { return read() || { v: 1, created: '', ini: '', lists: {} }; }
function save(d) {
  try {
    if (localStorage.getItem(KEY) == null) { if (S() && S().supplyBackup) S().supplyBackup(); if (!d.created) d.created = new Date().toISOString(); }
    localStorage.setItem(KEY, JSON.stringify(d));
    if (S() && S().noteChange) S().noteChange(KEY);
    return true;
  } catch (e) { return false; }
}
function buildings() { try { return S().buildings(S().defaultTeamId()).filter(b => !b.inactive); } catch (e) { return []; } }
function allBuildings() { try { return S().buildings().filter(b => !b.inactive); } catch (e) { return []; } }
/* Buildings for one team, or every team in the site when teamId is omitted. */
function buildingsFor(teamId) { if (teamId) { try { return S().buildings(teamId).filter(b => !b.inactive); } catch (e) { return []; } } return allBuildings(); }
function byName(name) { return allBuildings().find(b => low(b.name) === low(name)) || null; }
function byId(id) { return allBuildings().find(b => b.id === id) || null; }
function listOf(d, bid, create) {
  let l = d.lists[bid];
  if (!l && create) { const b = byId(bid); l = d.lists[bid] = { name: b ? b.name : '', items: [] }; }
  return l || null;
}
function bringOf(it) {
  if (!it) return null;
  const m = num(it.bring); if (m != null) return m;
  const p = num(it.par), c = num(it.count);
  if (p != null && c != null) return Math.max(Math.round((p - c) * 100) / 100, 0);
  return null;
}
const isManual = it => num(it && it.bring) != null;
function items(bid) { const l = listOf(data(), bid, false); return l ? l.items.map(x => Object.assign({}, x)) : []; }
function needs(bid) { return items(bid).map(x => ({ id: x.id, item: x.item, unit: x.unit || '', qty: bringOf(x) })).filter(x => x.qty != null && x.qty > 0); }
function add(bid, item, unit, par) {
  item = trim(item); if (!item || !byId(bid)) return null;
  const d = data(), l = listOf(d, bid, true);
  let it = l.items.find(x => low(x.item) === low(item));
  if (it) return Object.assign({}, it);          // idempotent: same item twice keeps the first one
  it = { id: uid(), item, unit: trim(unit), par: num(par), count: null, bring: null, countAt: '', added: S().todayYmd() };
  l.items.push(it); save(d); return Object.assign({}, it);
}
function update(bid, id, patch) {
  const d = data(), l = listOf(d, bid, false); if (!l) return false;
  const it = l.items.find(x => x.id === id); if (!it) return false;
  ['item', 'unit'].forEach(k => { if (patch[k] != null) it[k] = trim(patch[k]) || (k === 'item' ? it.item : ''); });
  ['par', 'count', 'bring'].forEach(k => { if (k in patch) it[k] = num(patch[k]); });
  if ('count' in patch) it.countAt = num(patch.count) == null ? '' : S().todayYmd();
  return save(d);
}
function remove(bid, id) {
  const d = data(), l = listOf(d, bid, false); if (!l) return null;
  const i = l.items.findIndex(x => x.id === id); if (i < 0) return null;
  const gone = l.items.splice(i, 1)[0]; save(d); return gone;
}
function restore(bid, it) {        // undo a remove
  const d = data(), l = listOf(d, bid, true); if (l.items.some(x => x.id === it.id || low(x.item) === low(it.item))) return false;
  l.items.push(it); return save(d);
}
function clearBring(bid) { const d = data(), l = listOf(d, bid, false); if (!l) return false; l.items.forEach(x => { x.bring = null; }); return save(d); }
function initials() { const d = read(); return (d && d.ini) || (S() ? S().initials() : '') || ''; }
function setInitials(v) { const d = data(); d.ini = trim(v).toUpperCase().slice(0, 6); return save(d); }
/* lines for the warehouse form: bring amounts only (what he should bring). */
function sheetLines(bid, opts) {
  opts = opts || {};
  const ymd = opts.date || S().todayYmd(), ini = opts.initials ? initials() : '';
  return needs(bid).map(n => ({ date: ymd, item: n.item, qty: String(n.qty), unit: n.unit, initials: ini }));
}
function todayRoute(ymd) {
  let names = []; try { names = S().scheduledOn(ymd || S().todayYmd()); } catch (e) {}
  return names.map(n => byName(n)).filter(Boolean);
}
/* Today's stops for every team (or one team). Used by the Supplies page; todayRoute() stays default-team so Management Assistant and the boss view stay Team 9. */
function todayRouteFor(ymd, teamId) {
  const date = ymd || (S() ? S().todayYmd() : '');
  let names = [];
  try {
    if (teamId) names = S().scheduledOn(date, teamId);
    else if (S().scheduledByTeam) S().scheduledByTeam(date).forEach(t => (t.stops || []).forEach(n => { if (!names.some(x => low(x) === low(n))) names.push(n); }));
    else names = S().scheduledOn(date);
  } catch (e) {}
  return names.map(n => {
    const b = byName(n);
    if (!b) return null;
    const t = (S().siteTeams ? S().siteTeams() : []).find(x => x.teamId && x.teamId === b.team);
    return Object.assign({}, b, { teamN: t ? t.n : 0, teamName: t ? t.name : '' });
  }).filter(Boolean);
}
function routeNeeds(ymd) { return todayRoute(ymd).map(b => ({ id: b.id, name: b.name, needs: needs(b.id) })); }
function routeNeedsFor(ymd, teamId) { return todayRouteFor(ymd, teamId).map(b => ({ id: b.id, name: b.name, teamN: b.teamN, teamName: b.teamName, needs: needs(b.id) })); }
function summary() {          // compact view for the boss snapshot and reports
  const d = read(); if (!d) return [];
  return Object.keys(d.lists).map(bid => {
    const b = byId(bid), l = d.lists[bid]; if (!b || !l.items.length) return null;
    return { building: b.name, items: l.items.map(x => ({ item: x.item, unit: x.unit || '', par: num(x.par), count: num(x.count), bring: bringOf(x) })) };
  }).filter(Boolean);
}
function totals() {
  const d = read(); let items = 0, bring = 0, blds = 0;
  if (d) Object.keys(d.lists).forEach(bid => { const l = d.lists[bid]; if (!byId(bid) || !l.items.length) return; blds++; items += l.items.length; bring += l.items.filter(x => (bringOf(x) || 0) > 0).length; });
  return { buildings: blds, items, bring };
}
/* Add today's bring list to Management Assistant -> Orders (the existing supply request list). Same day + building = one row. */
const ORDERS_KEY = 'airron.workplanet.garten.v1.orders';
function ordersText(bid) { return needs(bid).map(n => n.item + (n.unit ? ' (' + n.unit + ')' : '') + ': ' + n.qty).join('\n'); }
function addToOrders(bid) {
  const b = byId(bid), text = ordersText(bid); if (!b || !text) return 'empty';
  let rows = []; try { rows = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'); if (!Array.isArray(rows)) rows = []; } catch (e) { rows = []; }
  const ymd = S().todayYmd(), src = 'supplies:' + ymd + ':' + bid;
  const ex = rows.find(r => r && r.src === src);
  if (ex) { if (ex.status === 'Requested' && ex.items !== text) { ex.items = text; localStorage.setItem(ORDERS_KEY, JSON.stringify(rows)); S().noteChange(ORDERS_KEY); return 'updated'; } return 'exists'; }
  rows.push({ id: uid(), date: ymd, team: '', site: b.name, items: text, status: 'Requested', signature: false, notes: 'From Supplies: bring from warehouse', src });
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(rows)); S().noteChange(ORDERS_KEY); return 'added'; } catch (e) { return 'error'; }
}
window.WPSupplies = { addToOrders, ordersText, KEY, num, items, needs, add, update, remove, restore, clearBring, bringOf, isManual, initials, setInitials, sheetLines, todayRoute, todayRouteFor, routeNeeds, routeNeedsFor, summary, totals, buildings, buildingsFor, allBuildings, byName, byId, read };
})();
