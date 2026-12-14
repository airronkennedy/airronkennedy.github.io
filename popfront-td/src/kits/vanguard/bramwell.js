// Ser Bramwell Tunn, Barrow Knight. Kind: cleave. Long Watch stacks per round.
import { S, k, ready, target, angTo, inArc, strike, towersNear, abil, pierce, range } from './_lib.js';
const kit = {
  id: 'bramwell', kind: 'cleave',
  params: { arc: 120, buffAtk: 0, buffR: 120, toast: 0, buffPierce: 0, ability: '', buffDmg: 0, abilityCd: 1, watchMax: 10, watchDmg: 0 },
  abilities: { feast: abil('feast', 'Barrow Feast', 45, 'first-strike', 'Nearby towers +50% damage for 10s.') },
  init(t) { const st = k(t); st.watch = st.watch || 0; st.swing = 0; },
  watch(t) { const s = S(t); return Math.min(k(t).watch || 0, s.watchMax); },
  update(t, dt, ctx) {
    const s = S(t), st = k(t), w = kit.watch(t);
    st.swing = Math.max(0, (st.swing || 0) - dt);
    if (s.buffAtk || s.buffPierce || s.buffDmg) ctx.buff(towersNear(ctx, t.x, t.y, s.buffR || 120, t), { atk: s.buffAtk, pierce: s.buffPierce, dmg: s.buffDmg }, 0.3, 'bramwell-flask:' + t.id);
    if (!ready(t, dt, ctx, 1 + 0.03 * w)) return;
    const e = target(t, ctx); if (!e) { k(t).cd = 0; return; }
    const a = angTo(t, e); st.ang = a; st.swing = 0.25;
    const hits = inArc(ctx, t.x, t.y, a, range(t, ctx), s.arc).slice(0, pierce(t, ctx));
    const mul = 1 + s.watchDmg * w;
    for (const o of hits) strike(t, o, ctx, kit, { mul });
    ctx.fx({ k: 'arc', x: t.x, y: t.y, a, r: range(t, ctx), deg: s.arc, col: s.dtype === 'true' ? '#ffd27a' : '#e8e2d0', life: 0.22 });
    t.anim = 1;
  },
  onRoundStart(t, ctx) {
    const s = S(t);
    if (s.toast && ctx.round % s.toast === 0) { ctx.buff(towersNear(ctx, t.x, t.y, s.buffR || 120, t), { dmgMul: 0.2 }, 60, 'bramwell-toast:' + t.id); ctx.fx({ k: 'text', x: t.x, y: t.y - 60, txt: 'Another Round', col: '#ffcf6a', life: 1.4 }); }
  },
  onRoundEnd(t) { const st = k(t); st.watch = Math.min(S(t).watchMax, (st.watch || 0) + 1); },
  ability(t, id, ctx) { if (id === 'feast') ctx.buff(towersNear(ctx, t.x, t.y, S(t).buffR || 120, t), { dmgMul: 0.5 }, 10, 'bramwell-feast:' + t.id); },
  abilityCd(t, a) { return a.cd * (S(t).abilityCd || 1); },
};
export default kit;
