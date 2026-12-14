// Airron's Stand tower registry (shared schema contract v1, see TOWERS.md section 8 and airrons-stand/CONTRACT.md).
// Tower data lives in src/data/towers/<file>.json; behaviour per tower in src/kits/<group>/<towerId>.js.
// Both are picked up automatically by file name, so packages never edit a shared index.
//
//   registerKind(kind, { params, init(t, ctx), update(t, dt, ctx), onHit(t, enemy, ctx, info),
//                        modDmg(t, enemy, amount, ctx, src), onKill(t, enemy, ctx), onRoundStart(t, ctx),
//                        onRoundEnd(t, ctx), draw(t, g, time, ctx) })
//   registerAbility(id, { name, icon, cd, dur?, run(t, a, ctx) })   ids may be scoped as '<towerId>:<id>'
export const CORE_STATS = ['range', 'rate', 'dmg', 'pierce', 'speed', 'count', 'spread', 'dtype', 'camo', 'seek', 'bounce', 'splash', 'carrier', 'tank', 'slow', 'slowDur', 'burn', 'burnDur', 'stun', 'knock', 'freeze', 'life', 'size',
  // additive core keys (contract v1.1): see CONTRACT.md
  'kind', 'ability', 'carrierPct', 'buffR', 'buffAtk', 'buffDmg', 'buffPierce', 'buffRange', 'buffCamo', 'unveil', 'unplate', 'unregrow', 'carrierSlow', 'carrierStun', 'proj'];
export const DTYPES = ['pierce', 'blast', 'frost', 'flame', 'star', 'true'];
export const GROUPS = ['vanguard', 'marksmen', 'ashwrights', 'starcallers', 'wardens'];
export const KINDS = {};
export const ABILS = {};
export function registerKind(kind, impl) { KINDS[kind] = Object.assign({ params: [] }, impl); return KINDS[kind]; }
export function registerAbility(id, impl) { ABILS[id] = impl; return impl; }
// a tower's behaviour: its own kit (registered under its id) first, then the shared kind
export function kindFor(t) { const d = t.def || t; return KINDS[d.id] || KINDS[(t.eff && t.eff.kind) || (d.base && d.base.kind)]; }
export function abilityFor(towerId, id) { return ABILS[towerId + ':' + id] || ABILS[id] || null; }

// Legacy dtype names used by the older towers, mapped onto the six Airron's Stand types.
const LEGACY_DT = { sharp: 'pierce', cold: 'frost', magic: 'star', energy: 'star', plasma: 'star', fire: 'flame', normal: 'true', coldplus: 'true' };
export const normDtype = (dt) => LEGACY_DT[dt] || dt || 'true';

// ---- upgrade ops ----
export function applyOps(s, stats) {
  for (const [k, o] of Object.entries(stats || {})) {
    const op = o && typeof o === 'object' && 'op' in o ? o : { op: '=', v: o };
    if (k === 'ability') { (s._abil || (s._abil = [])).push(op.v); continue; }
    const cur = s[k];
    if (op.op === '+') s[k] = (typeof cur === 'number' ? cur : 0) + op.v;
    else if (op.op === '-') s[k] = (typeof cur === 'number' ? cur : 0) - op.v;
    else if (op.op === '*') s[k] = (typeof cur === 'number' ? cur : (k === 'rate' ? 1 : 0)) * op.v;
    else s[k] = op.v;
  }
  return s;
}
// After all upgrades are applied: map schema keys onto the engine's own keys.
export function finalizeStats(def, s) {
  s.moab = (s.moab || 0) + (s.carrier || 0);
  s.cer = (s.cer || 0) + (s.tank || 0);
  if (s.buffAtk || s.buffDmg || s.buffPierce || s.buffCamo || s.buffRange || s.buffR) {
    s.support = { range: 1 + (s.buffRange || (s.buffR ? 0.1 : 0)), rate: 1 - Math.min(0.6, s.buffAtk || 0), dmg: s.buffDmg || 0, pierce: s.buffPierce || 0, camo: !!s.buffCamo, radius: s.buffR || 0 };
  }
  if (s._abil) {
    s.abils = s._abil.map(id => { const A = abilityFor(def.id, id) || {}; return { id: def.id + ':' + id, kit: id, name: A.name || id, icon: A.icon || 'starfall', cd: A.cd || 60, dur: A.dur || 0, type: 'kit' }; });
    delete s._abil;
  }
  return s;
}

// ---- schema -> engine def adapter ----
const ICON_DEFAULT = ['hundred-stars', 'starfall', 'bright-mind', 'swift-feet', 'heavy-hits'];
export function adaptTower(d, key) {
  const paths = d.paths.map((p, pi) => p.ups.map((u, i) => [u.name, u.cost, u.icon || (p.icons && p.icons[i]) || ICON_DEFAULT[(pi * 2 + i) % ICON_DEFAULT.length], u.text, (s) => applyOps(s, u.stats)]));
  const base = Object.assign({ dtype: 'true' }, d.base);
  return {
    id: d.id, schema: true, group: d.group, name: d.name.split(' ')[0] === 'Ser' || d.name.split(' ')[0] === 'Sister' || d.name.split(' ')[0] === 'Abbess' || d.name.split(' ')[0] === 'Magister' || d.name.split(' ')[0] === 'Old' ? d.name : d.name.split(' ')[0],
    fullName: d.name, role: d.role, cost: d.cost, sprite: (d.sprite || '').split('/').pop().replace('.png', '') || d.id,
    key: key || '', foot: d.foot || 19, fx: d.fx || 'spark', desc: d.mechanic, mechanic: d.mechanic, original: d.original,
    base, paths, pathNames: d.paths.map(p => p.name), pathIdentity: d.paths.map(p => p.identity), counters: d.counters || {}, data: d,
  };
}

// ---- loading: every src/data/towers/*.json and src/kits/<group>/<id>.js ----
const TOWER_FILES = ['vanguard', 'marksmen', 'ashwrights', 'sigils', 'starcallers', 'bells'];
function loadJson(name) { try { return require('../data/towers/' + name + '.json'); } catch (e) { return null; } }
function loadKit(group, id) { try { require('../kits/' + group + '/' + id + '.js'); return true; } catch (e) { if (!/Could not resolve|Cannot find|Unknown|unknown/i.test(String(e && e.message))) throw e; return false; } }
require('./kinds.js');
export const SCHEMA_TOWERS = [];
export const SCHEMA_HEROES = [];
for (const f of TOWER_FILES) {
  const j = loadJson(f); if (!j) continue;
  for (const d of j.towers || []) { loadKit(d.group, d.id); SCHEMA_TOWERS.push(d); }
  for (const h of j.heroes || []) SCHEMA_HEROES.push(h);
}
export function schemaDefs() { return SCHEMA_TOWERS.filter(d => KINDS[d.id] || KINDS[d.base.kind]).map(d => adaptTower(d)); }

// ---- validation (tools/sim/validate.mjs and tests) ----
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}\u{FE0F}]/u;
export function validateTower(d) {
  const errs = [], k = KINDS[d.id] || KINDS[d.base && d.base.kind];
  if (!GROUPS.includes(d.group)) errs.push('bad group ' + d.group);
  if (!k) errs.push('no kind registered for ' + (d.base && d.base.kind));
  if (!d.paths || d.paths.length !== 3) errs.push('needs 3 paths');
  const allowed = new Set(CORE_STATS.concat(k ? k.params : []));
  const chk = (key, where) => { if (!allowed.has(key)) errs.push(where + ': undeclared stat ' + key); };
  for (const key of Object.keys(d.base || {})) chk(key, 'base');
  (d.paths || []).forEach((p, pi) => {
    if (!p.ups || p.ups.length !== 5) errs.push('path ' + (pi + 1) + ' needs 5 tiers');
    let last = 0;
    (p.ups || []).forEach((u, i) => { if (!(u.cost > last)) errs.push('path ' + (pi + 1) + ' tier ' + (i + 1) + ' cost not rising'); last = u.cost; for (const key of Object.keys(u.stats || {})) chk(key, 'P' + (pi + 1) + 'T' + (i + 1));
      if (u.stats && u.stats.ability && !abilityFor(d.id, u.stats.ability.v)) errs.push('P' + (pi + 1) + 'T' + (i + 1) + ': ability ' + u.stats.ability.v + ' not registered'); });
  });
  if (d.base && d.base.dtype && !DTYPES.includes(d.base.dtype)) errs.push('bad dtype ' + d.base.dtype);
  const txt = JSON.stringify(d); if (EMOJI.test(txt)) errs.push('emoji in text');
  return errs;
}
