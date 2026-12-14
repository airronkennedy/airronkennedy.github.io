// orlan: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from './_util.js';
export const id = 'orlan';
export const kind = 'aura';
export const params = ["herd","hook","hookCarrier","bell","bellCarrier","ability"];

// Herding: fast enemies in range are slowed toward the herd's average speed; ash burns all in range.
export function init(t) { base(t, { bellT: 0 }); }
export function herdSlow(list) { if (!list.length) return []; const avg = list.reduce((a, e) => a + (e.speed || 1), 0) / list.length;
  return list.map(e => ({ e, amt: (e.speed || 1) > avg ? 1 - avg / (e.speed || 1) : 0 })); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state; if (st.cd > 0) return; const list = all(t, ctx); if (!list.length) return;
  st.cd = s.rate || 1; fired(t);
  for (const { e, amt } of herdSlow(list)) if (amt > 0 && (!e.carrier || s.hookCarrier)) ctx.status(e, 'slow', 1, { amt });
  let n = s.pierce || 30; for (const e of list) { if (n-- <= 0) break; hit(t, ctx, e, s.dmg || 1, s); }
  if (s.hook) { const strays = list.slice(0, s.hook).filter(e => !e.carrier || s.hookCarrier); for (const e of strays) push(ctx, e, 40); }
  if (s.bell) { for (const e of list) ctx.status(e, 'slow', s.bell, { amt: e.carrier ? (s.bellCarrier || 0) : 0.5 }); fx(t, { type: 'bell', x: t.x, y: t.y, r: s.range || 110, life: 0.6 }); }
  fx(t, { type: 'ash', x: t.x, y: t.y, r: s.range || 110, life: 0.5 });
}
export const abilities = { gather(t, ctx) { for (const e of all(t, ctx)) push(ctx, e, 120, 0.4); } };

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
