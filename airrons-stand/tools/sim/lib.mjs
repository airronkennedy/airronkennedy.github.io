// Shared harness code: bundles the game core for Node, seeds the RNG, finds placement spots and plays games.
import { build } from 'esbuild';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import fs from 'fs';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OUT = path.join(ROOT, 'tools/sim/out');
let core = null;
export async function loadCore() {
  if (core) return core;
  fs.mkdirSync(OUT, { recursive: true });
  globalThis.localStorage = globalThis.localStorage || { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
  globalThis.window = globalThis.window || globalThis;
  const outfile = path.join(OUT, 'core.mjs');
  await build({ entryPoints: [path.join(ROOT, 'tools/sim/entry.js')], bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error' });
  core = await import(pathToFileURL(outfile).href + '?t=' + Date.now());
  return core;
}
// deterministic Math.random (mulberry32)
export function seed(n) { let a = n >>> 0; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// properties a round asks the defense to answer (children included)
const PROP = { lead: ['rustplate'], black: ['blastproof'], white: ['rimed'], zebra: ['blastproof', 'rimed', 'brute'], purple: ['nullveil'], ceramic: ['tank'], moab: ['carrier'], bfb: ['carrier'], zomg: ['carrier'], bad: ['carrier'], ddt: ['carrier', 'gloamwing', 'veiled'], dc: ['boss'], ur: ['boss', 'veiled'] };
export function roundProps(C, spec) {
  const out = new Set();
  const walk = (ty, depth) => { for (const p of PROP[ty] || []) out.add(p); if (depth < 8) for (const k of C.BT[ty].kids) walk(k, depth + 1); };
  for (const g of spec) { walk(g.type, 0); if (g.camo) out.add('veiled'); if (g.regrow) out.add('rekindling'); if (g.fort) out.add('plated'); }
  return [...out].sort();
}
// legal placement spots, best track coverage first. path: only score that path. On multi-path maps the default
// weights each path by how little the towers already placed cover it, so builds spread over every lane.
export function spots(C, def, range = 160, path) {
  const G = C.G, pts = [];
  G.map.built.forEach((p, pi) => { if (path !== undefined && pi !== path) return; for (let d = 0; d < p.length; d += 12) { const q = C.posAt(p, d); pts.push([q[0], q[1], pi]); } });
  const nP = G.map.built.length, w = new Array(nP).fill(1);
  if (path === undefined && nP > 1) { const cov = new Array(nP).fill(0); for (const t of G.towers) { const r = (t.eff && t.eff.range) || 150; for (const q of pts) if (Math.hypot(q[0] - t.x, q[1] - t.y) < r) cov[q[2]]++; } for (let i = 0; i < nP; i++) w[i] = 1 / (1 + cov[i] / 40); }
  const out = [];
  for (let x = 30; x < 1250; x += 22) for (let y = 30; y < 690; y += 22) {
    if (!C.canPlace(def, x, y)) continue;
    let s = 0; for (const q of pts) if (Math.hypot(q[0] - x, q[1] - y) < range) s += w[q[2]];
    if (s > 0) out.push({ x, y, s });
  }
  return out.sort((a, b) => b.s - a.s);
}
export function defById(C, id) { return C.TOWERS.find(t => t.id === id) || C.HEROES.find(t => t.id === id); }
export function mapIdx(C, id) { const i = C.MAPS.findIndex(m => m.id === id); if (i < 0) throw new Error('no map ' + id); return i; }
export const DIFF_MAP = { easy: 'meadow', medium: 'pond', hard: 'citadel' };
// Play one game with a build plan. plan = [{ id, tiers: [a, b, c] }, ...]: towers are bought in order, then each
// tower's upgrades are bought path by path (main path first) whenever cash allows. Returns a per-round log.
export function playGame(C, { map, diff, plan, seedN = 1, maxRound, stopOnLoss = true, maxSteps = 60 * 60 * 6, spend = 'inOrder', window = 3 }) {
  seed(seedN);
  C.newGame(mapIdx(C, map || DIFF_MAP[diff]), diff);
  const G = C.G; G.auto = false;
  const last = maxRound || G.maxRound;
  const towers = []; const log = [];
  const order = plan.map(p => ({ ...p, def: defById(C, p.id), mainFirst: [0, 1, 2].sort((a, b) => p.tiers[b] - p.tiers[a]) }));
  // 'cheapest': among the first few unfinished plan entries, always buy the cheapest next step (a looser, greedier player)
  const buyCheapest = () => {
    for (let guard = 0; guard < 200; guard++) {
      let best = null;
      let open = 0;
      for (let i = 0; i < order.length && open < window; i++) {
        const o = order[i], t = towers[i];
        if (t === 'none') continue;
        if (!t) { open++; const c = C.buyCost(o.def, 0, 0); if (!best || c < best.c) best = { c, i, place: true }; continue; }
        let p = o.mainFirst.find(p => t.tiers[p] < o.tiers[p]); if (p === undefined) continue; open++;
        const inf = C.upgradeInfo(t, p); if (inf.state === 'locked' || inf.state === 'max') continue;
        if (!best || inf.cost < best.c) best = { c: inf.cost, i, p };
      }
      if (!best || G.cash < best.c) return;
      if (best.place) { const o = order[best.i]; const sp = spots(C, o.def, o.def.base.range || 150); if (!sp.length) { towers[best.i] = 'none'; continue; } const t = C.place(o.def, sp[0].x, sp[0].y); if (!t) return; towers[best.i] = t; }
      else C.upgrade(towers[best.i], best.p);
    }
  };
  const buy = () => {
    if (spend === 'cheapest') return buyCheapest();
    let did = true;
    while (did) {
      did = false;
      for (let i = 0; i < order.length; i++) {
        const o = order[i];
        if (o.up !== undefined && !towers[i]) { const j = order.findIndex(x => x.as === o.up); if (!towers[j]) return; towers[i] = towers[j]; o.def = order[j].def; }
        if (!towers[i]) { const cost = C.buyCost(o.def, 0, 0); if (G.cash < cost) return; const sp = spots(C, o.def, o.def.base.range || 150); if (!sp.length) { towers[i] = 'none'; continue; } const t = C.place(o.def, sp[0].x, sp[0].y); if (!t) return; towers[i] = t; did = true; break; }
        const t = towers[i]; if (t === 'none') continue;
        for (const p of o.mainFirst) {
          while (t.tiers[p] < o.tiers[p]) { const inf = C.upgradeInfo(t, p); if (inf.state === 'ok') { C.upgrade(t, p); did = true; } else break; }
          if (t.tiers[p] < o.tiers[p]) break;
        }
        if (o.tiers.some((v, p) => t.tiers[p] < v)) return; // save up for this tower before moving on
      }
    }
  };
  for (let r = 1; r <= last; r++) {
    buy();
    const waitFor = (() => { for (let i = 0; i < order.length; i++) { const t = towers[i]; if (t === 'none') continue; if (!t) return order[i].id + ' (place)'; const p = order[i].mainFirst.find(p => t.tiers[p] < order[i].tiers[p]); if (p !== undefined) { const inf = C.upgradeInfo(t, p); return order[i].id + ' P' + (p + 1) + ' T' + (t.tiers[p] + 1) + ' ' + inf.state + ' $' + inf.cost; } } return ''; })();
    const spec = C.roundSpec(r, diff);
    const props = roundProps(C, spec);
    const lives0 = G.lives, cash0 = G.cash, earned0 = G.cashEarned, dmg0 = new Map(G.towers.map(t => [t, t.dmgDone || 0]));
    C.startRound();
    let steps = 0; const t0 = G.time;
    while (G.running && !G.over && steps < maxSteps) { C.step(C.STEP); steps++; }
    const secs = G.time - t0;
    const per = G.towers.map(t => ({ id: t.def.id, tiers: t.tiers.join('-'), dmg: (t.dmgDone || 0) - (dmg0.get(t) || 0), spent: t.spent }));
    log.push({ round: r, leaked: Math.max(0, lives0 - G.lives), lives: G.lives, cashStart: Math.round(cash0), cashEnd: Math.round(G.cash), earned: Math.round(G.cashEarned - earned0), secs: +secs.toFixed(1), props, towers: per, value: Math.round(G.towers.reduce((n, t) => n + t.spent, 0)), timedOut: steps >= maxSteps, waitFor });
    if (G.over && !G.won) { if (stopOnLoss) break; }
    if (G.won) break;
  }
  return { map: map || DIFF_MAP[diff], diff, won: !!G.won, roundsCleared: G.roundsCleared || 0, lives: G.lives, log };
}
export function summarize(res) {
  const leaks = res.log.filter(l => l.leaked > 0).map(l => l.round + ':' + l.leaked);
  return (res.won ? 'WIN ' : 'LOSS') + ' ' + res.diff + ' on ' + res.map + ', cleared ' + res.roundsCleared + ', lives ' + res.lives + (leaks.length ? ', leaks ' + leaks.join(' ') : ', no leaks');
}
