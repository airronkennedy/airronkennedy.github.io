// Drosk, Cracked Mask. Kind: proj. Every shot rolls the scales: critChance for critMult.
// Crit kills drop a coin.
import { S, k, ready, target, angTo, strike, splash, abil, pierce, range } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'drosk', kind: 'proj',
  params: { critMult: 3, critChance: 0.25, coin: 1, roundCash: 0 },
  abilities: { gamble: abil('gamble', 'Clean Face Is a Lie', 60, 'last-wager', '50%: double your cash (up to $5000). Otherwise lose $500.') },
  init() {},
  update(t, dt, ctx) {
    const s = S(t);
    if (!ready(t, dt, ctx)) return;
    const e = target(t, ctx); if (!e) { k(t).cd = 0; return; }
    const a0 = angTo(t, e), n = s.count || 1;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * (s.spread || 0) * Math.PI / 180;
      ctx.project(t, e, { ang: a, speed: s.speed, pierce: pierce(t, ctx), life: range(t, ctx) / s.speed * 1.3, look: 'shell', col: '#ffb85a', hit: o => kit.shot(t, o, ctx) });
    }
    t.anim = 1;
  },
  roll(t, ctx) { return ctx.rand() < S(t).critChance; },
  shot(t, e, ctx) {
    const s = S(t), crit = kit.roll(t, ctx), x = e.x, y = e.y;
    const r = strike(t, e, ctx, kit, { mul: crit ? s.critMult : 1, crit });
    if (s.splash) splash(t, x, y, s.splash, ctx, kit, e, { skipHook: true });
    if (crit) ctx.fx({ k: 'text', x, y: y - 16, txt: 'x' + s.critMult, col: '#ffd23a', life: 0.5 });
    return r;
  },
  onKill(t, e, ctx, r, opts) { if (opts && opts.crit) { const v = S(t).coin; ctx.cash(v); ctx.fx({ k: 'coin', x: e.x, y: e.y, txt: '+$' + v, col: '#ffe066', life: 0.9 }); } },
  onRoundEnd(t, ctx) { const s = S(t); if (s.roundCash) ctx.cash(s.roundCash); },
  ability(t, id, ctx) {
    if (id !== 'gamble') return; const cash = ctx.cashNow();
    if (ctx.rand() < 0.5) { const g = Math.min(5000, cash); ctx.cash(g); ctx.fx({ k: 'text', x: t.x, y: t.y - 70, txt: 'Won $' + g, col: '#ffe066', life: 1.6 }); }
    else { const l = Math.min(500, cash); ctx.cash(-l); ctx.fx({ k: 'text', x: t.x, y: t.y - 70, txt: 'Lost $' + l, col: '#ff7a7a', life: 1.6 }); }
  },
};
registerGB(kit);
export default kit;
