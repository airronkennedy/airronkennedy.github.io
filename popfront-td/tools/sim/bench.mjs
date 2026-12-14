// Per tower, path and tier benchmarks (TOWERS.md 5.2 and 7.3 gate 2) for every tower in the registry.
//   node tools/sim/bench.mjs [--towers id,id]   writes tools/sim/out/bench.json and bench.md
// EPS/k = layers removed per second per $1,000 spent, on a fixed crowd lane (Ashlings and Cinder Moths) and a
// single-target lane (a stream of Reliquary Engines, children removed, so it measures carrier damage), from the best placement spot on the Easy map.
// Counter truth: for each counter tag the data claims, the tower at that tier must damage that property.
import fs from 'fs';
import path from 'path';
import { loadCore, seed, spots, mapIdx, OUT } from './lib.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => { if (v.startsWith('--')) a.push([v.slice(2), all[i + 1] || true]); return a; }, []));
const C = await loadCore();
const ids = args.towers ? String(args.towers).split(',') : C.TOWERS.filter(t => t.schema).map(t => t.id);
const PROBE = { veiled: ['green', { camo: true }], rustplate: ['lead', {}], blastproof: ['black', {}], rimed: ['white', {}], nullveil: ['purple', {}], brute: ['zebra', {}], tank: ['ceramic', {}], carrier: ['moab', {}], plated: ['lead', { fort: true }], rekindling: ['green', { regrow: true }], gloamwing: ['ddt', {}] };
function setup(def, tiers) {
  seed(3); C.newGame(mapIdx(C, 'meadow'), 'sandbox'); const G = C.G; G.cash = 1e9;
  const sp = spots(C, def, def.base.range || 150, 0)[0]; // all probes and lanes spawn on path 0 const t = C.place(def, sp.x, sp.y);
  for (let p = 0; p < 3; p++) for (let i = 0; i < tiers[p]; i++) C.upgrade(t, p);
  return t;
}
function lane(def, tiers, kind, secs = 30) {
  const t = setup(def, tiers), G = C.G; const pops0 = G.pops;
  let spawnT = 0, n = 0;
  for (let s = 0; s < secs * 60; s++) {
    spawnT -= C.STEP;
    if (spawnT <= 0) { if (kind === 'crowd') { C.sandboxSpawn(n % 3 ? 'green' : 'pink', 1, {}); spawnT = 0.25; } else if (!G.bloons.some(b => b.type === 'moab') && !G.sbQueue.length) { C.sandboxSpawn('moab', 1, {}); spawnT = 2; } n++; }
    C.step(C.STEP);
    if (kind === 'single') G.bloons = G.bloons.filter(b => b.type === 'moab');
  }
  const spent = t.spent;
  return { eps: (G.pops - pops0) / secs, dps: (t.dmgDone || 0) / secs, spent, epsk: +(((G.pops - pops0) / secs) / (spent / 1000)).toFixed(2), dpsk: +(((t.dmgDone || 0) / secs) / (spent / 1000)).toFixed(2) };
}
function canHurt(def, tiers, prop) {
  const t = setup(def, tiers), G = C.G; const [ty, mods] = PROBE[prop];
  for (let i = 0; i < 6; i++) C.sandboxSpawn(ty, 1, mods);
  for (let s = 0; s < 60 * 90; s++) { C.step(C.STEP); if ((t.dmgDone || 0) > 0 && prop !== 'rekindling' && prop !== 'plated') return true; }
  return (t.dmgDone || 0) > 0;
}
const KEYS = { V: 'veiled', RP: 'rustplate', BP: 'blastproof', RI: 'rimed', NV: 'nullveil', AB: 'brute', TK: 'tank', CA: 'carrier', PL: 'plated', RK: 'rekindling', GW: 'gloamwing' };
const out = []; let md = '# Benchmarks\n\n| Tower | Path | Tier | Spent | Crowd EPS/k | Carrier dmg/s per $1k |\n|---|---|---|---|---|---|\n';
const truth = [];
for (const id of ids) {
  const def = C.TOWERS.find(t => t.id === id); if (!def) continue;
  const base = lane(def, [0, 0, 0], 'crowd'); const baseS = lane(def, [0, 0, 0], 'single', 60);
  out.push({ id, path: 0, tier: 0, ...base, single: baseS.dpsk }); md += '| ' + id + ' | - | 0 | ' + base.spent + ' | ' + base.epsk + ' | ' + baseS.dpsk + ' |\n';
  for (let p = 0; p < 3; p++) for (let tier = 1; tier <= 5; tier++) {
    const tiers = [0, 0, 0]; tiers[p] = tier;
    const c = lane(def, tiers, 'crowd'), s = lane(def, tiers, 'single', 60);
    out.push({ id, path: p + 1, tier, ...c, single: s.dpsk }); md += '| ' + id + ' | ' + (p + 1) + ' | ' + tier + ' | ' + c.spent + ' | ' + c.epsk + ' | ' + s.dpsk + ' |\n';
  }
  const claims = (def.data && def.data.counters) || {};
  for (const [k, v] of Object.entries(claims)) {
    const prop = KEYS[k] || k; if (!PROBE[prop] || prop === 'plated' || prop === 'rekindling') continue;
    const tiers = [0, 0, 0]; const m = /^P(\d)T(\d)$/.exec(v); if (m) tiers[+m[1] - 1] = +m[2];
    const ok = canHurt(def, tiers, prop); truth.push({ id, prop, at: v, ok }); if (!ok) console.log('COUNTER FAIL ' + id + ' ' + prop + ' at ' + v);
  }
  console.log(id + ' done');
}
md += '\n## Counter truth\n\n' + truth.map(x => '- ' + (x.ok ? 'ok ' : 'FAIL ') + x.id + ' ' + x.prop + ' at ' + x.at).join('\n') + '\n';
fs.writeFileSync(path.join(OUT, 'bench.json'), JSON.stringify({ rows: out, truth }, null, 1));
fs.writeFileSync(path.join(OUT, 'bench.md'), md);
console.log('counter truth: ' + truth.filter(x => x.ok).length + '/' + truth.length + ' ok');
