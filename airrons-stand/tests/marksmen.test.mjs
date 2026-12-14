// Package B acceptance: one deterministic test per Marksmen mechanic + validity gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DATA, KIT, makeWorld, validateTower } from './gamebot-ctx.mjs';

test('validity gate: marksmen data', () => {
  assert.equal(DATA.marksmen.towers.length, 6);
  for (const d of DATA.marksmen.towers) assert.deepEqual(validateTower(d), [], d.id);
});
test('Ondra: map-wide harpoon refires instantly on a kill and drags', () => {
  const W = makeWorld(), t = W.tower('ondra', { extra: { x: 100, y: 100 } });
  const a = W.enemy({ d: 900, hp: 2 }), b = W.enemy({ d: 800, hp: 50 });
  W.tick(0.01);
  assert.ok(a.dead, 'first throw kills'); assert.equal(50 - b.hp, 2, 'second throw same tick');
  assert.equal(b.d, 780, 'tether drags 20px');
});
test('Syla: Mark adds +1 to hits from every tower', () => {
  const W = makeWorld(), t = W.tower('syla', { extra: { x: 500, y: 300 } });
  const e = W.enemy({ d: 520, hp: 100, rank: 5 }); W.tick(0.01);
  assert.ok(W.ctx.statusOf(e, 'mark'));
  for (const id of [11, 12, 13]) { const hp0 = e.hp; W.ctx.damage(e, 1, 'pierce', { tower: { id } }); assert.equal(hp0 - e.hp, 2); }
});
test('Syla: Rail Line switches to line shots; marked kills pay bounty', () => {
  const W = makeWorld(), t = W.tower('syla', { tiers: [0, 3, 2], extra: { x: 500, y: 300 } });
  assert.equal(t.s.kind, 'line');
  const e = W.enemy({ d: 560, hp: 1, rank: 1 }); W.tick(0.01);
  assert.ok(e.dead); assert.equal(W.cashTotal, 5);
});
test('Orrin: attack speed ramps 2%/s to +40% and resets each round', () => {
  const W = makeWorld(), t = W.tower('orrin');
  W.tick(0.5, 10); assert.ok(Math.abs(t.k.ramp - 0.1) < 1e-9);
  W.tick(0.5, 100); assert.equal(t.k.ramp, 0.4);
  KIT.orrin.onRoundEnd(t, W.ctx); assert.equal(t.k.ramp, 0);
  const W2 = makeWorld(), t2 = W2.tower('orrin', { tiers: [5, 2, 0], extra: { x: 500, y: 300 } }); W2.enemy({ d: 520, hp: 1e6 });
  W2.tick(0.05, 20); assert.ok(W2.shots.length >= 12, 'twelve sigils each fire');
});
test('Rhedan: enemies crossing a ruled line take a hit', () => {
  const W = makeWorld(); W.move = 100; const t = W.tower('rhedan', { extra: { x: 500, y: 330 } });
  const L = t.k.lines[0]; const e = W.enemy({ d: L.d - 5, hp: 100 });
  t.k.cd = 99; W.tick(0.1);
  assert.equal(100 - e.hp, 1);
});
test('Drosk: crits deal 3x and crit kills drop a $1 coin', () => {
  const rolls = [0.1]; const W = makeWorld({ rand: () => rolls.length ? rolls.shift() : 0.9 }), t = W.tower('drosk');
  const e = W.enemy({ d: 500, hp: 100 }); KIT.drosk.shot(t, e, W.ctx); assert.equal(100 - e.hp, 6);
  const f = W.enemy({ d: 600, hp: 1 }); KIT.drosk.shot(t, f, W.ctx); assert.ok(f.dead); assert.equal(W.cashTotal, 0, 'non-crit kill no coin');
  rolls.push(0.01); const g = W.enemy({ d: 700, hp: 1 }); KIT.drosk.shot(t, g, W.ctx); assert.equal(W.cashTotal, 1);
});
test('Sael: shard turn leaves a sea-glass mark that hits', () => {
  const W = makeWorld(), t = W.tower('sael', { tiers: [0, 0, 3], extra: { x: 500, y: 300 } });
  W.enemy({ d: 540, hp: 1e6 }); W.tick(0.01);
  const shot = W.shots[0]; assert.ok(shot.boomer && shot.turn);
  shot.turn({ x: 600, y: 300 }); const e = W.enemy({ d: 600, hp: 100 });
  W.tick(0.01); assert.equal(100 - e.hp, 2, 'Glass Field marks deal 2');
});
