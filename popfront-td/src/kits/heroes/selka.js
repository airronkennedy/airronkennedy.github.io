// Hero selka: Package C kit. t.level is set by the core hero XP system (1..20).
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear } from '../ashwrights/_util.js';
export const id = 'selka';
export const kind = 'hero-proj';
export const params = ['level'];
// Turning Rings: rosary beads. Towers in her range get +1.2% range per level.
// Lv3 Extra Ring: one tower gets +1 upgrade tier cap (5-3-0) for 20s. Lv10 Orrery: all abilities recharge 50% instantly.
export function init(t) { base(t); t.level = t.level || 1; }
export function rangeBuff(t) { return 0.012 * (t.level || 1); }
export function update(t, dt, ctx) { tick(t, dt); const s = S(t), st = t.state;
  ctx.buff(towersNear(t, ctx).filter(o => o !== t), { range: rangeBuff(t) }, 0.5);
  if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 1; fired(t); ctx.project(t, tg); }
export const abilities = {
  extraRing(t, ctx, target) { if (t.level < 3) return false; ctx.buff([target], { tierCap2: 3 }, 20); fx(t, { type: 'ring', x: target.x, y: target.y, life: 1 }); return true; },
  orrery(t, ctx) { if (t.level < 10) return false; ctx.buff(ctx.targets(t, 'towers-global') || [], { abilityCharge: 0.5 }, 0); return true; },
};
export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, onLevel: typeof onLevel === 'function' ? onLevel : undefined, abilities };
