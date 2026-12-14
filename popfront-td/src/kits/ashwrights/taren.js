// taren: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from './_util.js';
export const id = 'taren';
export const kind = 'proj';
export const params = ["ramp","rampEvery","rampMax","rampCarrier","strip","unplate","rustCarrier","brew","brewDmg","brewTrue","ability"];

// Long Night: +1 damage for every 10s of the current round (max +6). At round end he lights the lantern:
// one burst for his whole bonus on everything in range.
export function init(t) { base(t, { roundT: 0 }); }
export function rampBonus(t) { const s = S(t); return Math.min(6 + (s.rampMax || 0), Math.floor(t.state.roundT / (10 * (s.rampEvery || 1)))); }
export function onRoundStart(t) { t.state.roundT = 0; }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state; st.roundT += dt;
  if (s.brew) ctx.buff(towersNear(t, ctx), { rate: 1 - s.brew, dmg: s.brewDmg || 0, dtype: s.brewTrue ? 'true' : undefined }, 0.5);
  if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 1.3; fired(t); ctx.project(t, tg);
}
export function onHit(t, e, ctx) { const s = S(t), b = rampBonus(t);
  if (b && (!e.carrier || s.rampCarrier)) ctx.damage(e, b, s.dtype || 'flame', t);
  if (s.strip && (!e.carrier || s.rustCarrier)) ctx.status(e, 'rust', 3, { layers: s.strip });
  if (s.unplate && (!e.carrier || s.rustCarrier)) ctx.status(e, 'unplate', 0); }
export function onRoundEnd(t, ctx) { const b = rampBonus(t); if (b) { for (const e of all(t, ctx)) hit(t, ctx, e, b); fx(t, { type: 'lantern', x: t.x, y: t.y, r: S(t).range || 140, life: 0.8 }); } t.state.roundT = 0; return b; }
export const abilities = { light(t, ctx) { t.state.roundT += 60; } };

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
