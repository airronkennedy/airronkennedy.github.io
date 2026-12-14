// pell: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'pell';
export const kind = 'pool';
export const params = ["poolR","poolDur","poolSlow","poolDmg","poolBurst","poolCarrier","aimAnywhere","stunCarrier","ability"];

function onHit() {}
function onKill() {}
function onRoundStart() {}
function onRoundEnd(t) { t.state.pools.length = 0; }
export function init(t, ctx) {
  base(t, { pools: [], tickT: 0 });
  ctx.on('kill', (e) => { // Molten Well: kills inside a pool may burst for 1 around them
    const s = S(t); const p = t.state.pools.find(q => dist(q, e) <= q.r); if (!p) return;
    if (t.state.rnd() < (s.poolBurst || 0.1)) { fx(t, { type: 'poolburst', x: e.x, y: e.y, r: 26 }); for (const n of near(all(t, ctx), e, 26)) if (n !== e) hit(t, ctx, n, 1, s); }
  });
}
export function burst(t, ctx, x, y) {
  const s = S(t), r = s.splash || 24; let n = s.pierce || 14;
  for (const e of near(all(t, ctx), { x, y }, r)) { if (n-- <= 0) break; hit(t, ctx, e, s.dmg || 1, s);
    if (s.stun && (!e.carrier || s.stunCarrier)) stat(ctx, e, 'stun', e.carrier ? s.stunCarrier : s.stun); }
  t.state.pools.push({ x, y, r: s.poolR || 30, life: s.poolDur || 2 });
  fx(t, { type: 'burst', x, y, r, life: 0.35 });
}
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state;
  for (let i = st.pools.length - 1; i >= 0; i--) { st.pools[i].life -= dt; if (st.pools[i].life <= 0) st.pools.splice(i, 1); }
  st.tickT -= dt;
  if (st.tickT <= 0 && st.pools.length) { st.tickT = 0.5; const list = all(t, ctx);
    for (const p of st.pools) for (const e of near(list, p, p.r)) { if (e.carrier && !s.poolCarrier) continue;
      stat(ctx, e, 'burn', 0.6, { dps: s.poolDmg || 1 }); if (s.poolSlow) stat(ctx, e, 'slow', 0.6, { amt: s.poolSlow }); } }
  if (st.cd > 0) return; const tg = (s.aimAnywhere && t.aim) ? t.aim : first(t, ctx); if (!tg) return;
  st.cd = s.rate || 1.5; fired(t);
  for (let k = 0; k < (s.count || 1); k++) burst(t, ctx, tg.x + k * 18, tg.y);
}
export const abilities = { carpet(t, ctx) { const l = all(t, ctx); for (let i = 0; i < 30 && l.length; i++) { const e = l[i % l.length]; burst(t, ctx, e.x, e.y); } } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
