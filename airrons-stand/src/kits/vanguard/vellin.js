// Vellin Ashcourt, Gate-Serjeant. Kind: lance. Double damage to slowed/stunned/held.
import { S, k, ready, target, angTo, inLine, strike, abil, pierce, range } from './_lib.js';
import { registerGB } from './_gb.js';
const kit = {
  id: 'vellin', kind: 'lance',
  params: { lineW: 22, lineInfinite: false, debtMark: 0, stomp: 0, stompR: 30, stompCarrier: 0 },
  abilities: {
    foreclose: abil('foreclose', 'Foreclosure', 60, 'final-strike', '6000 damage to the strongest carrier.'),
    march: abil('march', 'Ashcourt March', 70, 'ice-age', 'Every enemy on the map is slowed 60% for 6s.'),
  },
  init() {},
  update(t, dt, ctx) {
    const s = S(t);
    if (!ready(t, dt, ctx)) return;
    const e = target(t, ctx); if (!e) { k(t).cd = 0; return; }
    // Stomp lands first, so the lance below hits stunned enemies for double.
    if (s.stomp) {
      ctx.fx({ k: 'ring', x: e.x, y: e.y, r: 6, R: s.stompR, col: '#d8c9a8', life: 0.3 });
      for (const o of ctx.near(e.x, e.y, s.stompR)) { const inf = ctx.info(o); if (inf.boss) continue; if (inf.carrier) { if (s.stompCarrier) ctx.status(o, 'stun', s.stompCarrier); } else ctx.status(o, 'stun', s.stomp); }
    }
    const a0 = Math.atan2(e.y - (t.y - 10), e.x - t.x), n = s.count || 1, L = s.lineInfinite ? 2400 : range(t, ctx);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * (s.spread || 0) * Math.PI / 180;
      const list = inLine(ctx, t.x, t.y - 10, a, L, s.lineW / 2).slice(0, pierce(t, ctx));
      for (const o of list) strike(t, o, ctx, kit, { mul: kit.mulFor(t, o, ctx) });
      ctx.fx({ k: 'line', x: t.x, y: t.y - 10, a, len: L, w: s.lineW, col: '#bfe3ff', life: 0.25 });
    }
    t.anim = 1;
  },
  mulFor(t, e, ctx) { const inf = ctx.info(e); return (inf.slowed || inf.stunned || inf.held || inf.frozen) ? 2 : 1; },
  onHit(t, e, ctx) { const s = S(t); if (s.debtMark) ctx.status(e, 'debt', 3, { amt: s.debtMark, by: t.id }); },
  // Debt: Vellin's own hits deal +debtMark% to indebted enemies.
  modify(e, h, ctx) { const d = ctx.statusOf(e, 'debt'); if (d && h.kit === 'vellin' && h.tower && d.by === h.tower.id) h.mul += d.amt; },
  ability(t, id, ctx) {
    if (id === 'foreclose') { let best = null; for (const e of ctx.enemies()) { const inf = ctx.info(e); if (!inf.carrier) continue; if (!best || inf.rank > ctx.info(best).rank || (inf.rank === ctx.info(best).rank && inf.hp > ctx.info(best).hp)) best = e; } if (best) { ctx.fx({ k: 'boom', x: best.x, y: best.y, r: 70, col: '#bfe3ff', life: 0.6 }); ctx.damage(best, 6000, 'true', { tower: t, kit: 'vellin', tag: 'ability' }); } }
    if (id === 'march') { for (const e of ctx.enemies()) ctx.status(e, 'slow', 6, { amt: 0.6, carrier: true }); ctx.fx({ k: 'flash', col: 'rgba(200,190,160,.3)', life: 0.5 }); }
  },
};
registerGB(kit);
export default kit;
