// tovik: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'tovik';
export const kind = 'ring-trap';
export const params = ["ringR","hold","rings","holdStop","holdCarrier","ability"];

// Banked Ring: a ring slows 60% for hold seconds, then bites everything still inside.
export function init(t) { base(t, { rings: [] }); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state, list = all(t, ctx);
  for (let i = st.rings.length - 1; i >= 0; i--) { const r = st.rings[i]; r.age += dt;
    for (const e of near(list, r, r.r)) { if (e.carrier) { if (s.holdCarrier) stat(ctx, e, 'hold', Math.min(0.1, s.holdCarrier)); continue; }
      stat(ctx, e, s.holdStop ? 'hold' : 'slow', 0.1, { amt: 0.6 }); }
    if (r.age >= r.hold) { let n = s.pierce || 20; for (const e of near(list, r, r.r)) { if (n-- <= 0) break; hit(t, ctx, e, s.dmg || 3, s); }
      fx(t, { type: 'bite', x: r.x, y: r.y, r: r.r, life: 0.3 }); st.rings.splice(i, 1); } }
  if (st.cd > 0) return; const l = Q(ctx, t, 'first') || []; if (!l.length) return;
  st.cd = s.rate || 3; fired(t);
  for (let k = 0; k < (s.rings || 1); k++) { const e = l[k % l.length]; const at = ahead(ctx, e, e.carrier ? (s.hold || 1.2) : 0.5); st.rings.push({ x: at.x, y: at.y, r: s.ringR || 40, hold: s.hold || 1.2, age: 0 }); }
}
function onRoundEnd(t) { t.state.rings.length = 0; }
export const abilities = { wardenhold(t, ctx) { for (const e of all(t, ctx)) stat(ctx, e, 'hold', e.carrier ? (S(t).holdCarrier || 2.5) : 3); } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
