// Package B acceptance: hero kits (Corvin, Aurel, Edran, Qorin) + validity gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DATA, KIT, makeWorld, validateTower } from './gamebot-ctx.mjs';

test('validity gate: hero data', () => { for (const h of DATA.heroes) assert.deepEqual(validateTower(h), [], h.id); });
test('Corvin: crit +1.5% per level, max 30%', () => {
  const W = makeWorld();
  assert.ok(Math.abs(KIT.corvin.critChance(W.tower('corvin', { lvl: 4 })) - 0.06) < 1e-9);
  assert.equal(KIT.corvin.critChance(W.tower('corvin', { lvl: 20 })), 0.3);
});
test('Aurel: towers in range +1.5% damage per hero level', () => {
  const W = makeWorld(), a = W.tower('aurel', { lvl: 10 }), o = W.tower('kaed', { extra: { x: 520, y: 260 } });
  KIT.aurel.update(a, 0.01, W.ctx); assert.ok(Math.abs(W.ctx.buffsOf(o).dmgMul - 0.15) < 1e-9);
});
test('Edran: +50% speed for the first 30s of a round, then tired', () => {
  const W = makeWorld(), t = W.tower('edran');
  assert.equal(KIT.edran.speed(t, W.ctx), 1.5);
  W.tick(1, 31); assert.equal(KIT.edran.speed(t, W.ctx), 0.85);
});
test('Qorin: never targets Veiled, +5% per level to others', () => {
  const W = makeWorld(), t = W.tower('qorin', { lvl: 10, extra: { x: 500, y: 300 } });
  const v = W.enemy({ d: 510, hp: 100, veiled: true, rank: 9 }), n = W.enemy({ d: 530, hp: 100 });
  W.tick(0.01); assert.equal(v.hp, 100); assert.equal(100 - n.hp, 5 * 1.5);
});
test('Hero abilities unlock at Lv3 and Lv10 and have kit handlers', () => {
  for (const h of DATA.heroes) { assert.deepEqual(h.abilities.map(a => a.lvl), [3, 10]); for (const a of h.abilities) assert.ok(KIT[h.id].abilities[a.id]); }
});
