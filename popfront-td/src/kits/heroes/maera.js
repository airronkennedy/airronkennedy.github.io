// Hero maera: Package C kit. t.level is set by the core hero XP system (1..20).
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from '../ashwrights/_util.js';
export const id = 'maera';
export const kind = 'hero-pool';
export const params = ['level'];
// Kind Cinder: molten bursts. Every 4 levels restore 10 lives. Lv3 Shy Fire (a flame tower burns 50% longer).
// Lv10 Yard Fires (every flame tower hits every type for 15s). Lv20: Rekindling enemies she hits cannot rekindle.
export function init(t) { base(t); t.level = t.level || 1; }
export function onLevel(t, ctx, lv) { if (lv % 4 === 0) { ctx.lives(10); fx(t, { type: 'heal', x: t.x, y: t.y, life: 1 }); } }
export function update(t, dt, ctx) { tick(t, dt); const s = S(t), st = t.state; if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return;
  st.cd = s.rate || 1.2; fired(t); for (const e of near(all(t, ctx), tg, 22)) { hit(t, ctx, e, s.dmg || 1, Object.assign({ dtype: 'flame' }, s)); if (t.level >= 20 && e.rekindling) stat(ctx, e, 'unregrow', 99); }
  fx(t, { type: 'burst', x: tg.x, y: tg.y, r: 22, life: 0.35 }); }
export const abilities = {
  shyFire(t, ctx, target) { if (t.level < 3) return false; buff(ctx, t, [target], { burnDur: 1.5 }, 30); return true; },
  yardFires(t, ctx) { if (t.level < 10) return false; buff(ctx, t, (Q(ctx, t, 'towers-global') || []).filter(o => (o.stats || {}).dtype === 'flame'), { dtype: 'true' }, 15); return true; },
};
import { drawUnder as _du, drawOver as _do } from '../../render/kits/heroes.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, onLevel: typeof onLevel === 'function' ? onLevel : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
