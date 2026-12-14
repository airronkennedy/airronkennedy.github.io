// joryn: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from './_util.js';
export const id = 'joryn';
export const kind = 'trap';
export const params = ["tar","setTime","setSlow","unregrow","tarCarrier","tarRoot","lifeGain","shieldLeak","burnCarrier","ability"];

// Let It Set: tar patches start as a 20% slow and harden over setTime (5s) to setSlow (60%) and 2 damage per hit.
export function init(t, ctx) { base(t, { patches: [], shield: 0 });
  ctx.on('leak', (e) => { const s = S(t); if (s.shieldLeak && t.state.shield < s.shieldLeak) { t.state.shield++; ctx.lives(1); } }); }
export function patchState(p, s) { const k = Math.min(1, p.age / (s.setTime || 5)); return { k, slow: 0.2 + ((s.setSlow || 0.6) - 0.2) * k, set: k >= 1 }; }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state, list = all(t, ctx);
  for (let i = st.patches.length - 1; i >= 0; i--) { const p = st.patches[i]; p.age += dt; p.hitT -= dt; const ps = patchState(p, s);
    for (const e of near(list, p, 22)) {
      if (e.carrier) { if (s.tarCarrier) ctx.status(e, 'slow', 0.1, { amt: s.tarCarrier }); if (ps.set && s.tarRoot) ctx.status(e, 'hold', 0.1); continue; }
      ctx.status(e, 'slow', 0.1, { amt: ps.slow }); if (s.unregrow && ps.set) ctx.status(e, 'unregrow', 1);
      if (s.burn) ctx.status(e, 'burn', 1, { dps: s.burn }); }
    if (ps.set && p.hitT <= 0) { p.hitT = 0.5; for (const e of near(list, p, 22)) { if (p.pierce-- <= 0) break; if (e.carrier && !s.burnCarrier && !s.carrier) continue; hit(t, ctx, e, (s.dmg || 1) + 1, s); } }
    if (p.pierce <= 0 || p.age > 14) st.patches.splice(i, 1); }
  if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 2.5; fired(t);
  st.patches.push({ x: tg.x, y: tg.y, age: 0, hitT: 0, pierce: s.pierce || 15 }); if (st.patches.length > 8) st.patches.shift();
}
export function onRoundEnd(t, ctx) { const s = S(t); if (s.lifeGain) ctx.lives(s.lifeGain); t.state.shield = 0; }
export const abilities = { pitfire(t, ctx) { for (const p of t.state.patches) p.age = 99; for (const e of all(t, ctx)) ctx.status(e, 'burn', 4, { dps: 6 }); } };

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
