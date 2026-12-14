// orlan: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'orlan';
export const kind = 'aura';
export const params = ["herd","hook","hookCarrier","bell","bellCarrier","ability"];

// Herding: fast enemies in range are slowed toward the herd's average speed; ash burns all in range.
export function init(t) { base(t, { bellT: 0 }); }
export function herdSlow(list, ctx) { if (!list.length) return []; const sp = (e) => ctx ? speedOf(ctx, e) : (e.speed || 1); const avg = list.reduce((a, e) => a + sp(e), 0) / list.length;
  return list.map(e => ({ e, amt: sp(e) > avg ? 1 - avg / sp(e) : 0 })); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state; if (st.cd > 0) return; const list = all(t, ctx); if (!list.length) return;
  st.cd = s.rate || 1; fired(t);
  for (const { e, amt } of herdSlow(list, ctx)) if (amt > 0 && (!e.carrier || s.hookCarrier)) stat(ctx, e, 'slow', 1, { amt });
  let n = s.pierce || 30; for (const e of list) { if (n-- <= 0) break; hit(t, ctx, e, s.dmg || 1, s); }
  if (s.hook) { const strays = list.slice(0, s.hook).filter(e => !e.carrier || s.hookCarrier); for (const e of strays) push(ctx, e, 40); }
  if (s.bell) { for (const e of list) stat(ctx, e, 'slow', s.bell, { amt: e.carrier ? (s.bellCarrier || 0) : 0.5 }); fx(t, { type: 'bell', x: t.x, y: t.y, r: s.range || 110, life: 0.6 }); }
  fx(t, { type: 'ash', x: t.x, y: t.y, r: s.range || 110, life: 0.5 });
}
export const abilities = { gather(t, ctx) { for (const e of all(t, ctx)) push(ctx, e, 120, 0.4); } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
