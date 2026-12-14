// Package B acceptance: one deterministic test per Vanguard mechanic + validity gate.
// Run: node --test tests/vanguard.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { DATA, KIT, makeWorld, validateTower, statsFor } from './gamebot-ctx.mjs';

test('validity gate: vanguard data', () => {
  assert.equal(DATA.vanguard.towers.length, 7);
  for (const d of DATA.vanguard.towers) assert.deepEqual(validateTower(d), [], d.id);
});
test('every vanguard tier applies its stats', () => {
  for (const d of DATA.vanguard.towers) for (let p = 0; p < 3; p++) for (let n = 1; n <= 5; n++) {
    const tiers = [0, 0, 0]; tiers[p] = n; const s = statsFor(d.id, tiers);
    for (const [k, o] of Object.entries(d.paths[p].ups[n - 1].stats)) if (o.op === '=' && k !== 'dtype' && k !== 'kind') assert.equal(s[k], o.v, d.id + ' P' + (p + 1) + 'T' + n + ' ' + k);
  }
});
test('Bramwell: Long Watch gains 1 stack per round, capped by watchMax', () => {
  const W = makeWorld(), t = W.tower('bramwell');
  for (let i = 0; i < 12; i++) KIT.bramwell.onRoundEnd(t, W.ctx);
  assert.equal(KIT.bramwell.watch(t), 10);
  const W2 = makeWorld(), t2 = W2.tower('bramwell', { tiers: [0, 0, 1] });
  for (let i = 0; i < 20; i++) KIT.bramwell.onRoundEnd(t2, W2.ctx);
  assert.equal(KIT.bramwell.watch(t2), 15);
});
test('Caldric: gate holds 20 layers then rebuilds after 6s', () => {
  const W = makeWorld(); W.move = 100; const t = W.tower('caldric', { extra: { x: 500, y: 330 } });
  const gd = t.k.gate.d; assert.equal(t.k.hp, 20);
  const e = W.enemy({ d: gd - 30, hp: 1e9, layers: 4 });
  W.tick(0.05, 20); // walk into the gate
  assert.ok(Math.abs(e.d - gd) < 1, 'enemy stopped at gate');
  W.tick(0.05, 90); // 4 layers/s pressure for ~4.5s more -> 20 absorbed
  assert.ok(t.k.down > 0, 'gate broke after absorbing 20 layers');
  const passD = e.d; W.tick(0.05, 10); assert.ok(e.d > passD, 'enemy passes broken gate');
  W.tick(0.05, 120); assert.ok(t.k.down <= 0 && t.k.hp === 20, 'gate rebuilt');
});
test('Vellin: double damage to stunned enemies', () => {
  const W = makeWorld(), t = W.tower('vellin', { extra: { x: 300, y: 300 } });
  const a = W.enemy({ d: 400, hp: 100 }), b = W.enemy({ d: 420, hp: 100, stunned: 99 });
  W.tick(0.01);
  assert.equal(100 - a.hp, 3); assert.equal(100 - b.hp, 6);
});
test("Kaed: hedge applies Thorned and spears add +1", () => {
  const W = makeWorld(), t = W.tower('kaed', { extra: { x: 500, y: 330 } });
  const h = t.k.hedgeList[0]; const e = W.enemy({ d: h.d, hp: 100 });
  W.tick(0.01); assert.ok(W.ctx.statusOf(e, 'thorned'), 'thorned');
  const shot = W.shots.find(s => s.hit); assert.ok(shot, 'spear thrown');
  const hp0 = e.hp; shot.hit(e); assert.equal(hp0 - e.hp, 2, 'base 1 + thorn 1');
});
test('Kerrig: Salt bursts for +1 on the next hit from any tower', () => {
  const W = makeWorld(), t = W.tower('kerrig'), e = W.enemy({ d: 500, hp: 100 });
  KIT.kerrig.onHit(t, e, W.ctx);
  assert.equal(W.ctx.statusOf(e, 'salt').n, 1);
  const other = { id: 99 }; W.ctx.damage(e, 1, 'pierce', { tower: other });
  assert.equal(100 - e.hp, 2); assert.equal(W.ctx.statusOf(e, 'salt'), null);
  W.ctx.damage(e, 1, 'pierce', { tower: other }); assert.equal(100 - e.hp, 3, 'only one burst');
});
test('Kerrig: Wave Dance switches to a rolling wave', () => {
  const W = makeWorld(), t = W.tower('kerrig', { tiers: [0, 3, 0], extra: { x: 500, y: 300 } });
  assert.equal(t.s.kind, 'wave'); W.enemy({ d: 540, hp: 100 });
  W.tick(0.05, 6); assert.ok(W.dmgLog.length >= 1);
});
test('Halvard: fault Rusts Rustplate so pierce damage lands', () => {
  const W = makeWorld(), e = W.enemy({ d: 500, hp: 100, rustplate: true });
  assert.equal(W.ctx.damage(e, 1, 'pierce', {}).dealt, 0, 'rustplate blocks pierce');
  const t = W.tower('halvard', { extra: { x: 500, y: 330 } }); W.tick(0.01);
  assert.ok(W.ctx.statusOf(e, 'rust'));
  const hp0 = e.hp; W.ctx.damage(e, 1, 'pierce', {}); assert.equal(hp0 - e.hp, 1);
  W.time += 3.1; assert.equal(W.ctx.damage(e, 1, 'pierce', {}).dealt, 0, 'rust wears off after 3s');
});
test('Brae: moves along his rail and stays within it', () => {
  const W = makeWorld(), t = W.tower('brae', { extra: { x: 500, y: 330 } });
  const r = t.k.rail; assert.equal(r.d1 - r.d0, 120);
  const xs = []; for (let i = 0; i < 100; i++) { W.tick(0.05); xs.push(t.x); }
  assert.ok(Math.max(...xs) - Math.min(...xs) > 100, 'walks the rail');
  assert.ok(Math.min(...xs) >= r.d0 - 0.01 && Math.max(...xs) <= r.d1 + 0.01, 'stays on rail');
  const t5 = W.tower('brae', { tiers: [5, 2, 0], extra: { x: 500, y: 330 } }); assert.equal(t5.k.rail.d1 - t5.k.rail.d0, 1000, 'rail can cover any track');
});
