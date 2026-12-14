// osha: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from '../ashwrights/_util.js';
export const id = 'osha';
export const kind = 'charge';
export const params = ["bottle","bottleRate","bottleBetween","auraSlow","auraCarrier","ability"];

// Still Light: with no enemy in range Osha bottles fen-light (1/s, max bottle). Each bottle adds a meteor to her next attack.
export function init(t) { base(t, { bottles: 0 }); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state, list = all(t, ctx), cap = s.bottle || 5;
  // Idle (or between rounds with Fen Cellar) she bottles at full rate; mid-fight she still fills 40% as fast, so the Bottles path pays off in a crowd.
  st.bottles = Math.min(cap, st.bottles + dt * (s.bottleRate || 1) * (!list.length || s.bottleBetween ? 1 : 0.4));
  if (s.auraSlow) for (const e of list) stat(ctx, e, 'slow', 0.3, { amt: e.carrier ? (s.auraCarrier || 0) : s.auraSlow });
  if (st.cd > 0 || !list.length) return; st.cd = s.rate || 2; fired(t);
  const n = 1 + Math.floor(st.bottles); st.bottles -= Math.floor(st.bottles);
  for (let k = 0; k < n; k++) meteor(t, ctx, list[k % list.length]);
  return n;
}
export function meteor(t, ctx, tg) { const s = S(t), r = 18 + (s.splash || 0); let p = s.pierce || 15;
  for (const e of near(all(t, ctx), tg, r)) { if (p-- <= 0) break; hit(t, ctx, e, s.dmg || 2, s); if (s.stun && e.carrier) stat(ctx, e, 'stun', s.stun); }
  fx(t, { type: 'meteor', x: tg.x, y: tg.y, r, life: 0.5 }); }
export const abilities = { fall(t, ctx) { for (const e of all(t, ctx)) meteor(t, ctx, e); }, still(t, ctx) { for (const e of all(t, ctx)) stat(ctx, e, 'hold', 3); } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/sigils.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
