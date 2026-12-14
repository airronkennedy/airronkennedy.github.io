import { test } from 'node:test'; import assert from 'node:assert/strict';
import { makeCtx, tower, run } from './_mockctx.mjs';
import { load } from './_load.mjs';
const M = await load(), K = new Proxy({}, { get: (_, id) => M.REG.KINDS[id] });
const E = (o) => Object.assign({ hp: 100, speed: 1, d: 0 }, o);
const sum = (l) => l.reduce((a, d) => a + d.amt, 0);

test('Pell: burst leaves a burning tar pool; a kill in the pool bursts for 1 around it', () => {
  const a = E({ x: 50, y: 0 }), b = E({ x: 60, y: 0 }), ctx = makeCtx([a, b]); const t = tower(K.pell, { range: 150, rate: 1.5, dmg: 1, pierce: 14, dtype: 'flame', poolR: 30, poolDur: 2, poolBurst: 1 }, { kitId: 'pell' });
  K.pell.init(t, ctx); run(t, ctx, 0.1);
  assert.equal(t.state.pools.length, 1); assert.ok(ctx.log.status.some(s => s.id === 'burn'));
  const before = ctx.log.dmg.length; ctx.emit('kill', a); assert.ok(ctx.log.dmg.slice(before).some(d => d.e === b && d.amt === 1));
});
test('Tovik: ring slows 60% for 1.2s, then bites for 3', () => {
  const a = E({ x: 40, y: 0 }), ctx = makeCtx([a]); const t = tower(K.tovik, { range: 130, rate: 3, dmg: 3, pierce: 20, ringR: 40, hold: 1.2 }, { kitId: 'tovik' });
  K.tovik.init(t, ctx); run(t, ctx, 1.0); assert.ok(ctx.log.status.some(s => s.id === 'slow' && s.params.amt === 0.6)); assert.equal(sum(ctx.log.dmg), 0);
  run(t, ctx, 0.3); assert.equal(sum(ctx.log.dmg), 3);
});
test('Orlan: fast enemies slow toward the herd average; ash burns all in range', () => {
  const f = E({ x: 30, y: 0, speed: 3 }), s = E({ x: 40, y: 0, speed: 1 }), ctx = makeCtx([f, s]); const t = tower(K.orlan, { range: 110, rate: 1, dmg: 1, pierce: 30 }, { kitId: 'orlan' });
  K.orlan.init(t, ctx); run(t, ctx, 0.05); const sl = ctx.log.status.filter(x => x.id === 'slow');
  assert.equal(sl.length, 1); assert.equal(sl[0].e, f); assert.ok(Math.abs(sl[0].params.amt - (1 - 2 / 3)) < 1e-9); assert.equal(ctx.log.dmg.length, 2);
});
test('Twen: pays 4 x $20 per round', () => {
  const ctx = makeCtx(); const t = tower(K.twen, { bricks: 4, brickVal: 20 }, { kitId: 'twen' }); K.twen.init(t, ctx); K.twen.onRoundStart(t, ctx); run(t, ctx, 25);
  assert.equal(t.state.pile, 4); K.twen.onRoundEnd(t, ctx); assert.equal(ctx.log.cash, 80);
});
test('Joryn: tar starts at a 20% slow and sets over 5s into a 60% slow with 2 damage per hit', () => {
  const a = E({ x: 30, y: 0 }), ctx = makeCtx([a]); const t = tower(K.joryn, { range: 110, rate: 99, dmg: 1, pierce: 15 }, { kitId: 'joryn' }); K.joryn.init(t, ctx);
  run(t, ctx, 0.05); assert.ok(Math.abs(ctx.log.status.filter(s => s.id === 'slow')[0].params.amt - 0.2) < 0.01); assert.equal(ctx.log.dmg[0].amt, 1, 'warm tar bites for 1');
  run(t, ctx, 5.6); const last = ctx.log.status.filter(s => s.id === 'slow').at(-1); assert.ok(Math.abs(last.params.amt - 0.6) < 1e-9); assert.equal(ctx.log.dmg.at(-1).amt, 2, 'set tar bites for 2');
});
test('Talvek: lights other towers for Veiled sight, but cannot hit Veiled himself', () => {
  const v = E({ x: 30, y: 0, veiled: true }), other = { x: 60, y: 0 }, ctx = makeCtx([v], [other]); const t = tower(K.talvek, { range: 100, rate: 1.6, dmg: 1, pierce: 25, knock: 10, lantern: 120 }, { kitId: 'talvek' });
  ctx.towers.push(t); K.talvek.init(t, ctx); run(t, ctx, 0.1);
  assert.ok(ctx.log.buff.some(b => b.list.includes(other) && !b.list.includes(t) && b.mods.camo)); assert.equal(ctx.log.dmg.length, 0);
});
test('Taren: +1 per 10s of round (max +6) and a lantern burst for the bonus at round end', () => {
  const ctx = makeCtx(); const t = tower(K.taren, { range: 140, rate: 1.3, dmg: 1 }, { kitId: 'taren' }); K.taren.init(t, ctx); K.taren.onRoundStart(t);
  run(t, ctx, 30.05); assert.equal((await_bonus(t)), 3); run(t, ctx, 60); assert.equal(await_bonus(t), 6);
  const a = E({ x: 20, y: 0 }); ctx.list.push(a); const b = K.taren.onRoundEnd(t, ctx); assert.equal(b, 6); assert.ok(ctx.log.dmg.some(d => d.e === a && d.amt === 6));
});
function await_bonus(t) { return M.rampBonus(t); }
test('Grieve: every 30 layers popped raises a 5-layer Revenant walking backward', () => {
  const ctx = makeCtx(); const t = tower(K.grieve, { range: 80, rate: 0.5, dmg: 1, pierce: 3, cinders: 3 }, { kitId: 'grieve' }); K.grieve.init(t, ctx);
  for (let i = 0; i < 29; i++) K.grieve.onKill(t, {}, ctx); assert.equal(ctx.log.allies.length, 0); K.grieve.onKill(t, {}, ctx);
  assert.equal(ctx.log.allies.length, 1); assert.equal(ctx.log.allies[0].hp, 5); assert.equal(ctx.log.allies[0].backward, true);
});
test('Ylaen: the cinder hits what it passes and each lap adds +1 until the round ends', () => {
  const a = E({ x: 220, y: 0 }), ctx = makeCtx([a]); const t = tower(K.ylaen, { range: 220, dmg: 1, pierce: 999, lapTime: 6 }, { kitId: 'ylaen' }); K.ylaen.init(t, ctx);
  run(t, ctx, 0.05); assert.equal(ctx.log.dmg[0].amt, 1); run(t, ctx, 6.2); assert.equal(t.state.laps, 1); run(t, ctx, 6.0); assert.equal(t.state.laps, 2); assert.ok(ctx.log.dmg.some(d => d.amt === 2), 'a later lap hits harder');
  K.ylaen.onRoundEnd(t); assert.equal(t.state.laps, 0);
});
