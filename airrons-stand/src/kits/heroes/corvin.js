// Corvin Brass (hero). Kind: handcannon. Shots hit every type; crit chance grows per level.
import { S, k, ready, target, strike, abil, pierce, range } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'corvin', kind: 'handcannon', hero: true,
  params: { critPer: 0.015, critMax: 0.3, critMult: 3, critCash: 0 },
  abilities: {
    quickdraw: abil('quickdraw', 'Quickdraw', 35, 'brass-thunder', '6 shots in 1s at the strongest enemy.'),
    bonedice: abil('bonedice', 'Bone Dice', 60, 'lucky-star', 'Roll 2d6. For 10s every tower crits on that roll.'),
  },
  init(t) { k(t).quick = 0; },
  critChance(t) { const s = S(t); return Math.min(s.critMax, s.critPer * (t.lvl || 1)); },
  update(t, dt, ctx) {
    const st = k(t);
    if (st.quick > 0) { st.qT = (st.qT || 0) - dt; if (st.qT <= 0) { st.qT = 1 / 6; st.quick--; const e = ctx.targets(t, 'strong', { range: 9999 })[0]; if (e) kit.fire(t, e, ctx); } }
    if (!ready(t, dt, ctx)) return;
    const e = target(t, ctx); if (!e) { st.cd = 0; return; }
    kit.fire(t, e, ctx); t.anim = 1;
  },
  fire(t, e, ctx) {
    const s = S(t);
    ctx.project(t, e, { speed: s.speed, pierce: pierce(t, ctx), life: 1.2, seek: true, look: 'shell', col: '#ffd27a', hit: o => {
      const crit = ctx.rand() < kit.critChance(t);
      const r = strike(t, o, ctx, kit, { mul: crit ? s.critMult : 1 });
      if (crit && s.critCash) ctx.cash(1);
      return r;
    } });
  },
  ability(t, id, ctx) {
    if (id === 'quickdraw') { k(t).quick = 6; k(t).qT = 0; }
    if (id === 'bonedice') { const roll = 1 + Math.floor(ctx.rand() * 6) + 1 + Math.floor(ctx.rand() * 6); ctx.buff(ctx.towers(), { crit: roll / 12 }, 10, 'corvin-dice'); ctx.fx({ k: 'text', x: t.x, y: t.y - 80, txt: 'Bone Dice: ' + roll, col: '#ffd27a', life: 2 }); }
  },
};
registerGB(kit);
export default kit;
