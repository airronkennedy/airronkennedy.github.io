// Checks the Choir Husk answers (Nessa P1T2, Ismer P3T2, Vessa P1T3, Adeyo P1T3) and the Mercy ward (Wenna P2T3, Iskera P3T2).
//   node tools/sim/husk-mercy-test.mjs
import { loadCore, seed, spots, mapIdx } from './lib.mjs';
const C = await loadCore(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
function husk(id, tiers) {
  seed(3); C.newGame(mapIdx(C, 'meadow'), 'sandbox'); const G = C.G; G.cash = 1e9;
  const def = C.TOWERS.find(t => t.id === id); const sp = spots(C, def, def.base.range || 150, 0)[0]; const t = C.place(def, sp.x, sp.y);
  for (let p = 0; p < 3; p++) for (let i = 0; i < tiers[p]; i++) C.upgrade(t, p);
  for (let i = 0; i < 4; i++) C.sandboxSpawn('purple', 1, {});
  for (let s = 0; s < 60 * 60; s++) C.step(C.STEP);
  return t.dmgDone || 0;
}
for (const [id, hit, miss] of [['nessa', [2, 0, 0], [1, 0, 0]], ['ismer', [0, 0, 2], [0, 0, 1]], ['vessa', [3, 0, 0], [2, 0, 0]], ['adeyo', [3, 0, 0], [2, 0, 0]]]) {
  const a = husk(id, hit), b = husk(id, miss);
  ok(a > 0 && b === 0, id + ' hurts Choir Husks at ' + hit.join('-') + ' (' + Math.round(a) + ' dmg) and not at ' + miss.join('-') + ' (' + Math.round(b) + ')');
}
// Mercy ward: leaks are forgiven up to the best ward on the map, once per round, and never beyond the leak itself.
function ward(id, tiers) {
  seed(5); C.newGame(mapIdx(C, 'meadow'), 'easy'); const G = C.G; G.cash = 1e9;
  const def = C.TOWERS.find(t => t.id === id); const sp = spots(C, def, def.base.range || 150, 0)[0]; const t = C.place(def, sp.x, sp.y);
  for (let p = 0; p < 3; p++) for (let i = 0; i < tiers[p]; i++) C.upgrade(t, p);
  C.step(C.STEP); C.startRound(); C.step(C.STEP); return { G, t };
}
function leak(G, l) { const b = { x: 0, y: 0 }; G.lives -= l; G.livesLost += l; for (const fn of G.kitOn.leak || []) fn(b, l, null); }
{ const { G, t } = ward('wenna', [0, 3, 0]); ok(t.eff.ward === 6, 'wenna P2T3 ward = ' + t.eff.ward); const l0 = G.lives; leak(G, 4); leak(G, 5); ok(G.lives === l0 - 3, 'wenna ward forgives the first 6 lives of 9 lost (lives ' + (l0 - G.lives) + ' lost)'); }
{ const { G, t } = ward('iskera', [0, 0, 2]); ok(t.eff.ward === 4, 'iskera P3T2 ward = ' + t.eff.ward); const l0 = G.lives; leak(G, 30); ok(G.lives === l0 - 26, 'iskera ward forgives 4 of a 30 leak'); }
{ const { G, t } = ward('iskera', [0, 0, 1]); ok(!t.eff.ward, 'iskera P3T1 has no ward'); }
process.exit(fail ? 1 : 0);
