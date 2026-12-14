// Hero thael: Package C kit. t.level is set by the core hero XP system (1..20).
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from '../ashwrights/_util.js';
export const id = 'thael';
export const kind = 'hero-proj';
export const params = ['level'];
// Cold Draft: frost beads, attack speed +2% per level. Lv3 Frost Ink: freeze 60 enemies 1.5s.
// Lv10 Rime Page: frost damage hits Rimed and Rustplate for 20s.
export function init(t) { base(t); t.level = t.level || 1; }
export function attackInterval(t) { return (S(t).rate || 0.9) / (1 + 0.02 * (t.level || 1)); }
export function update(t, dt, ctx) { tick(t, dt); const st = t.state; if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = attackInterval(t); fired(t); ctx.project(t, tg); }
export const abilities = {
  frostInk(t, ctx) { if (t.level < 3) return false; const l = (Q(ctx, t, 'global') || []).slice(0, 60); for (const e of l) if (!e.carrier) stat(ctx, e, 'freeze', 1.5); fx(t, { type: 'frost', x: t.x, y: t.y, life: 0.8 }); return l.length; },
  rimePage(t, ctx) { if (t.level < 10) return false; buff(ctx, t, (Q(ctx, t, 'towers-global') || []).filter(o => (o.stats || {}).dtype === 'frost'), { frostPierceImm: true }, 20); return true; },
};
import { drawUnder as _du, drawOver as _do } from '../../render/kits/heroes.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, onLevel: typeof onLevel === 'function' ? onLevel : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
