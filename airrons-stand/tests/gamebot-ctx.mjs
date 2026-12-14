// Deterministic mock ctx for Package B kit tests. Track: path 0 is a straight
// line from (0,300) to (1000,300), so an enemy's x equals its track distance d.
// The kits are bundled with esbuild (like tools/sim) because the v1.1 registry loads them via require.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const entry = path.join(os.tmpdir(), 'gamebot-test-entry-' + process.pid + '.mjs'), out = path.join(os.tmpdir(), 'gamebot-test-bundle-' + process.pid + '.mjs');
fs.writeFileSync(entry, `export { GB } from ${JSON.stringify(ROOT + 'src/kits/vanguard/_gb.js')};\nexport * as REG from ${JSON.stringify(ROOT + 'src/core/registry.js')};\nimport ${JSON.stringify(ROOT + 'src/kits/heroes/_install.js')};\n`);
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const M = await import(pathToFileURL(out).href + '?t=' + Date.now());
export const KIT = M.GB, REG = M.REG;
export const DATA = {
  vanguard: JSON.parse(fs.readFileSync(ROOT + 'src/data/towers/vanguard.json', 'utf8')),
  marksmen: JSON.parse(fs.readFileSync(ROOT + 'src/data/towers/marksmen.json', 'utf8')),
  heroes: ['corvin', 'aurel', 'edran', 'qorin'].map(id => JSON.parse(fs.readFileSync(ROOT + 'src/data/heroes/' + id + '.json', 'utf8'))),
};
export { ROOT };
export function defOf(id) { return DATA.vanguard.towers.concat(DATA.marksmen.towers).find(t => t.id === id) || DATA.heroes.find(h => h.id === id); }
// Effective schema stats for a tower bought to the given tiers (or hero level), as the engine computes them.
export function statsFor(id, tiers = [0, 0, 0], lvl = 1) {
  const def = defOf(id), s = Object.assign({}, KIT[id].params, JSON.parse(JSON.stringify(def.base)));
  if (def.hero) { for (const L of def.levels) if (L.lvl <= lvl) REG.applyOps(s, L.stats); }
  else for (let tier = 1; tier <= 5; tier++) for (let p = 0; p < 3; p++) if (tiers[p] >= tier) REG.applyOps(s, def.paths[p].ups[tier - 1].stats);
  return s;
}
export function makeWorld(opts = {}) {
  let seed = opts.seed || 1;
  const W = { time: 0, round: 1, running: true, enemies: [], towers: [], cashTotal: 0, cashBal: opts.cash || 1000, fxLog: [], shots: [], buffs: new Map(), dmgLog: [] };
  const ctx = {
    get time() { return W.time; }, get round() { return W.round; }, get running() { return W.running; },
    rand: opts.rand || (() => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }),
    targets(t, mode = 'first', o = {}) {
      const R = o.range != null ? o.range : t.s.range, camo = o.camo != null ? o.camo : !!t.s.camo;
      const list = W.enemies.filter(e => !e.dead && (!e.veiled || camo) && Math.hypot(e.x - t.x, e.y - t.y) <= R + 8);
      if (mode === 'first') list.sort((a, b) => b.d - a.d); else if (mode === 'last') list.sort((a, b) => a.d - b.d);
      else if (mode === 'close') list.sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y));
      else list.sort((a, b) => (b.rank || 0) - (a.rank || 0) || b.d - a.d);
      return list;
    },
    project(t, target, o = {}) { const s = Object.assign({ t, target }, o); W.shots.push(s); return s; },
    damage(e, amt, dtype, src = {}) {
      if (e.dead) return { dealt: 0, killed: false };
      const h = { add: 0, mul: 1, pierceOk: false, kit: src.kit, tower: src.tower, tag: src.tag };
      if (e.kx) for (const id in KIT) if (KIT[id].modify) KIT[id].modify(e, h, ctx);
      const b = src.tower ? ctx.buffsOf(src.tower) : {}; h.add += b.dmg || 0; h.mul += b.dmgMul || 0;
      if (e.rustplate && dtype === 'pierce' && !h.pierceOk) { W.dmgLog.push({ e, amt: 0, blocked: true }); return { dealt: 0, killed: false }; }
      const d = (amt + h.add) * h.mul; e.hp -= d; W.dmgLog.push({ e, amt: d, src });
      if (e.hp <= 0) { e.dead = true; if (e.kx) for (const id in KIT) if (KIT[id].onAnyKill) KIT[id].onAnyKill(e, ctx); }
      return { dealt: d, killed: !!e.dead };
    },
    status(e, id, dur, p = {}) {
      if (id === 'slow') { e.slowed = W.time + dur; return; } if (id === 'stun') { e.stunned = W.time + dur; return; }
      if (id === 'freeze') { e.frozen = W.time + dur; return; } if (id === 'unveil') { e.veiled = false; return; }
      if (id === 'burn') { e.burn = p.dps; return; } if (id === 'unplate') { e.plated = false; return; }
      (e.kx || (e.kx = {}))[id] = Object.assign({}, p, { until: W.time + dur });
    },
    statusOf(e, id) { const x = e.kx && e.kx[id]; if (!x || x.until < W.time) return null; return x; },
    clearStatus(e, id) { if (e.kx) delete e.kx[id]; },
    buff(list, mods, dur, key = 'b') { for (const t of list) { if (!W.buffs.has(t)) W.buffs.set(t, {}); W.buffs.get(t)[key] = { mods, until: W.time + dur }; } },
    buffsOf(t) { const o = { atk: 0, dmg: 0, dmgMul: 0, pierce: 0, range: 0, crit: 0, camo: false }; const m = W.buffs.get(t) || {}; for (const k in m) { if (m[k].until < W.time) continue; for (const n in m[k].mods) { if (n === 'camo') o.camo = true; else o[n] += m[k].mods[n] || 0; } } return o; },
    cash(n) { W.cashTotal += n; W.cashBal += n; }, cashNow() { return W.cashBal; }, lives() {}, spawnAlly() { return null; }, on() {},
    info(e) { return { alive: !e.dead, x: e.x, y: e.y, d: e.d, prevD: e.prevD != null ? e.prevD : e.d, path: 0, hp: e.hp, r: 8, carrier: !!e.carrier, boss: !!e.boss, tank: !!e.tank, rustplate: !!e.rustplate, plated: !!e.plated, veiled: !!e.veiled, layers: e.layers || 1, rank: e.rank || 0, slowed: (e.slowed || 0) > W.time, stunned: (e.stunned || 0) > W.time, frozen: (e.frozen || 0) > W.time, held: !!ctx.statusOf(e, 'hold') }; },
    enemies() { return W.enemies.filter(e => !e.dead); }, towers() { return W.towers; }, statsOf(t) { return t.s; },
    near(x, y, R) { return W.enemies.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) <= R + 4); },
    trackNear(x) { const d = Math.max(0, Math.min(1000, x)); return { path: 0, d, x: d, y: 300, ang: 0 }; },
    trackPoints(x, y, R) { const out = []; for (let d = 0; d <= 1000; d += 8) if (Math.hypot(d - x, 300 - y) <= R) out.push({ path: 0, d, x: d, y: 300, ang: 0 }); return out; },
    trackAt(p, d) { return { x: d, y: 300, ang: 0 }; }, trackLen() { return 1000; }, lastBend() { return 0; },
    push(e, px) { e.d = Math.max(0, e.d - px); e.x = e.d; }, setD(e, d) { e.d = d; e.x = d; },
    resistDisable() {}, shield(n, mode) { W.shield = { n, mode }; }, shake() {}, fx(o) { W.fxLog.push(o); },
  };
  W.ctx = ctx;
  W.enemy = (o = {}) => { const e = Object.assign({ hp: 1, d: 0, y: 300 }, o); e.x = e.d; W.enemies.push(e); return e; };
  W.tower = (id, o = {}) => { const t = Object.assign({ id: W.towers.length + 1, x: 500, y: 260, tiers: o.tiers || [0, 0, 0], lvl: o.lvl || 1, mode: 0, k: {} }, o.extra || {}); t.def = { id, hero: !!defOf(id).hero }; t.s = statsFor(id, t.tiers, t.lvl); W.towers.push(t); if (KIT[id] && KIT[id].init) KIT[id].init(t, ctx); return t; };
  W.tick = (dt, n = 1) => { for (let i = 0; i < n; i++) { for (const e of W.enemies) e.prevD = e.d; if (W.move) for (const e of W.enemies) if (!e.dead && !((e.stunned || 0) > W.time) && !ctx.statusOf(e, 'hold')) { e.d += W.move * dt; e.x = e.d; } W.time += dt; for (const t of W.towers) if (KIT[t.def.id]) KIT[t.def.id].update(t, dt, ctx); } };
  return W;
}

// ---------- validity gate (TOWERS.md section 10 gate 1) ----------
const CORE = new Set(REG.CORE_STATS);
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{FE0F}]/u;
const COUNTER = new Set(['V', 'RP', 'BP', 'RI', 'NV', 'AB', 'TK', 'CA', 'PL', 'RK', 'GW']);
export function validateTower(def) {
  const errs = def.hero ? [] : REG.validateTower(def), kit = KIT[def.id];
  const declared = new Set(Object.keys((kit && kit.params) || {}));
  if (!kit) errs.push('no kit');
  if (!fs.existsSync(ROOT + def.sprite)) errs.push('sprite missing ' + def.sprite);
  if (EMOJI.test(JSON.stringify(def))) errs.push('emoji');
  if (/bloon|balloon|popfront/i.test(JSON.stringify(def))) errs.push('banned wording');
  for (const k of Object.keys(def.base)) if (!CORE.has(k) && !declared.has(k)) errs.push('undeclared base key ' + k);
  for (const k of Object.keys(def.counters || {})) if (!COUNTER.has(k)) errs.push('counter key ' + k);
  if (def.hero) {
    if (def.levels.length !== 20) errs.push('hero levels');
    for (const L of def.levels) for (const k of Object.keys(L.stats)) if (!CORE.has(k) && !declared.has(k)) errs.push('undeclared hero key ' + k);
    for (const a of def.abilities) if (!kit.abilities[a.id]) errs.push('ability without kit ' + a.id);
    return errs;
  }
  if (def.paths.length !== 3) errs.push('paths != 3');
  def.paths.forEach((p, pi) => {
    if (p.ups.length !== 5) errs.push('P' + (pi + 1) + ' tiers != 5');
    p.ups.forEach((u, i) => {
      if (u.tier !== i + 1) errs.push('tier order');
      if (i && u.cost <= p.ups[i - 1].cost) errs.push('P' + (pi + 1) + ' cost not rising at T' + u.tier);
      if (!u.text || !u.name) errs.push('missing text');
      if (u.icon && !fs.existsSync(ROOT + 'assets/icons/' + u.icon + '.png')) errs.push('icon missing ' + u.icon);
      for (const [k, o] of Object.entries(u.stats)) {
        if (!CORE.has(k) && !declared.has(k)) errs.push('undeclared key ' + k + ' (P' + (pi + 1) + 'T' + u.tier + ')');
        if (!['+', '-', '*', '='].includes(o.op)) errs.push('bad op');
        if (k === 'ability' && !(kit.abilities && kit.abilities[o.v] && REG.abilityFor(def.id, o.v))) errs.push('ability without kit ' + o.v);
        if (k === 'kind' && !(kit.kinds || [kit.kind]).includes(o.v)) errs.push('kind switch not handled ' + o.v);
      }
    });
  });
  return errs;
}
