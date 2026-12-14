// ruen: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from '../ashwrights/_util.js';
export const id = 'ruen';
export const kind = 'distance';
export const params = ["minRange","distBonus","globalRange","stunCarrier","unplate","ability"];

// Keep Distance: hits nothing within minRange (80 px). Damage grows +1 per 60 px to the target.
export function distDamage(t, e) { const s = S(t), d = Math.hypot(e.x - t.x, e.y - t.y); return (s.dmg || 3) + Math.floor(d / 60) * (s.distBonus ? 1 + s.distBonus : 1); }
export function init(t) { base(t); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state; if (st.cd > 0) return; const min = s.minRange === undefined ? 80 : s.minRange;
  const list = (ctx.targets(t, s.globalRange ? 'global' : 'first') || []).filter(e => Math.hypot(e.x - t.x, e.y - t.y) >= min); if (!list.length) return;
  st.cd = s.rate || 1.6; fired(t); const tg = list[0], dmg = distDamage(t, tg), r = s.splash || 30; let p = s.pierce || 8;
  for (const e of near(all(t, ctx).concat(list), tg, r).filter((e, i, a) => a.indexOf(e) === i)) { if (p-- <= 0) break; hit(t, ctx, e, dmg, s);
    if (s.stun) ctx.status(e, 'stun', e.carrier ? (s.stunCarrier || 0) : s.stun); if (s.unplate) ctx.status(e, 'unplate', 0); }
  fx(t, { type: 'quake', x: tg.x, y: tg.y, r, life: 0.4 }); return dmg;
}
export const abilities = { deep(t, ctx) { for (const e of all(t, ctx)) hit(t, ctx, e, 60); } };

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
