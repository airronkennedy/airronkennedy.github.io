import { test } from 'node:test'; import assert from 'node:assert/strict';
import { makeCtx, tower, run } from './_mockctx.mjs';
import { load } from './_load.mjs';
const M = await load(), K = new Proxy({}, { get: (_, id) => M.REG.KINDS[id] }), distDamage = M.distDamage;
const E = (o) => Object.assign({ hp: 100, speed: 1, d: 0 }, o);
test('Osha: bottles 1 per second while idle (max 5); each bottle adds a meteor', () => {
  const ctx = makeCtx(); const t = tower(K.osha, { range: 180, rate: 2, dmg: 2, pierce: 15, bottle: 5 }, { kitId: 'osha' }); K.osha.init(t, ctx);
  run(t, ctx, 8); assert.equal(Math.floor(t.state.bottles), 5);
  ctx.list.push(E({ x: 50, y: 0 })); const n = K.osha.update(t, 1 / 60, ctx); assert.equal(n, 6); assert.equal(t.state.fx.filter(f => f.type === 'meteor').length, 6);
});
test('Miren: sigil bursts and freezes, then seeds smaller sigils down the track (spreads twice)', () => {
  const a = E({ x: 50, y: 0, d: 10 }), b = E({ x: 120, y: 0, d: 20 }), c = E({ x: 200, y: 0, d: 30 }), d = E({ x: 280, y: 0, d: 40 });
  const ctx = makeCtx([a, b, c, d]); const t = tower(K.miren, { range: 1000, rate: 99, dmg: 1, pierce: 30, freeze: 1 }, { mode: 'last', kitId: 'miren' }); K.miren.init(t, ctx);
  run(t, ctx, 3); const frozen = new Set(ctx.log.status.filter(s => s.id === 'freeze').map(s => s.e));
  assert.ok(frozen.has(a) && frozen.has(b) && frozen.has(c)); assert.ok(!frozen.has(d), 'only two spreads');
});
test('Ruen: hits nothing within 80 px; +1 damage per 60 px to the target', () => {
  const near = E({ x: 50, y: 0, d: 99 }), ctx = makeCtx([near]); const t = tower(K.ruen, { range: 240, rate: 1.6, dmg: 3, pierce: 8, splash: 30, minRange: 80 }, { kitId: 'ruen' }); K.ruen.init(t, ctx);
  run(t, ctx, 0.1); assert.equal(ctx.log.dmg.length, 0);
  const far = E({ x: 180, y: 0 }); ctx.list.push(far); t.state.cd = 0; K.ruen.update(t, 1 / 60, ctx); assert.equal(distDamage(t, far), 6); assert.ok(ctx.log.dmg.some(d => d.e === far && d.amt === 6));
});
test('Idra: beads seek 3 enemies; blanked hits skip a layer (tanks only with Blank Tank)', () => {
  const es = [E({ x: 20, y: 0 }), E({ x: 30, y: 0 }), E({ x: 40, y: 0, tank: true })], ctx = makeCtx(es); const t = tower(K.idra, { range: 140, rate: 1, dmg: 1, count: 3, blank: 1 }, { kitId: 'idra' }); K.idra.init(t, ctx);
  run(t, ctx, 0.05); assert.equal(ctx.log.proj.length, 3); const bl = ctx.log.dmg.filter(d => d.dtype === 'true').map(d => d.e); // blank = the layer is skipped (its hp dealt as true damage)
  assert.equal(bl.length, 2); assert.ok(!bl.includes(es[2]));
});
