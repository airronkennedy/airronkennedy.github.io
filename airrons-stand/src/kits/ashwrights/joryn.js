// joryn: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'joryn';
export const kind = 'trap';
export const params = ["tar","setTime","setSlow","unregrow","tarCarrier","tarRoot","lifeGain","shieldLeak","burnCarrier","ability"];

// Let It Set: tar patches start as a 20% slow and harden over setTime (5s) to setSlow (60%) and 2 damage per hit.
export function init(t, ctx) { base(t, { patches: [], shield: 0 });
  ctx.on('leak', (e) => { const s = S(t); if (s.shieldLeak && t.state.shield < s.shieldLeak) { t.state.shield++; ctx.lives(1); } }); }
export function patchState(p, s) { const k = Math.min(1, p.age / (s.setTime || 5)); return { k, slow: 0.2 + ((s.setSlow || 0.6) - 0.2) * k, set: k >= 1 }; }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state, list = all(t, ctx);
  for (let i = st.patches.length - 1; i >= 0; i--) { const p = st.patches[i]; p.age += dt; p.hitT -= dt; const ps = patchState(p, s); p.k = ps.k; p.set = ps.set;
    for (const e of near(list, p, 22)) {
      if (e.carrier) { if (s.tarCarrier) stat(ctx, e, 'slow', 0.1, { amt: s.tarCarrier }); if (ps.set && s.tarRoot) stat(ctx, e, 'hold', 0.1); continue; }
      stat(ctx, e, 'slow', 0.1, { amt: ps.slow }); if (s.unregrow && ps.set) stat(ctx, e, 'unregrow', 1);
      if (s.burn) stat(ctx, e, 'burn', 1, { dps: s.burn }); }
    // warm tar bites for dmg; once set it bites for dmg + 1 (2 at base)
    if (p.hitT <= 0) { p.hitT = 0.5; for (const e of near(list, p, 22)) { if (p.pierce <= 0) break; p.pierce--; hit(t, ctx, e, (s.dmg || 1) + (ps.set ? 1 : 0), s); } }
    if (p.pierce <= 0 || p.age > 14) st.patches.splice(i, 1); }
  if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 2.5; fired(t);
  const at = ahead(ctx, tg, 0.4); st.patches.push({ x: at.x, y: at.y, age: 0, hitT: 0, pierce: s.pierce || 15 }); if (st.patches.length > 8) st.patches.shift();
}
export function onRoundEnd(t, ctx) { const s = S(t); if (s.lifeGain) ctx.lives(s.lifeGain); t.state.shield = 0; }
export const abilities = { pitfire(t, ctx) { for (const p of t.state.patches) p.age = 99; for (const e of all(t, ctx)) stat(ctx, e, 'burn', 4, { dps: 6 }); } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
