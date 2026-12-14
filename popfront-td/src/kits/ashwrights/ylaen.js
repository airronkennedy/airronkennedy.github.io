// ylaen: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from './_util.js';
export const id = 'ylaen';
export const kind = 'longorbit';
export const params = ["lapTime","lapDmg","lapMax","lapCarrier","cinders","pathSlow","trail","ability"];

// Long Way Round: one big cinder on a wide ellipse (rotated at placement via t.angle). Hits all it passes.
// Each full lap adds +lapDmg damage (default 1) until the round ends.
export function init(t) { base(t, { ph: 0, laps: 0, hitCd: new Map(), trail: [] }); }
export function lapBonus(t) { const s = S(t); return Math.min(s.lapMax || 10, t.state.laps * (s.lapDmg || 1)); }
export function cinderPos(t, i) { const s = S(t), n = s.cinders || 1, a = t.state.ph * Math.PI * 2 + i * Math.PI * 2 / n, R = s.range || 220, r = R * 0.45, rot = t.angle || 0;
  const x = Math.cos(a) * R, y = Math.sin(a) * r; return { x: t.x + x * Math.cos(rot) - y * Math.sin(rot), y: t.y + x * Math.sin(rot) + y * Math.cos(rot) }; }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state, lt = (s.lapTime || 6) * (t.state.noHurry ? 0.5 : 1);
  st.ph += dt / lt; while (st.ph >= 1) { st.ph -= 1; st.laps++; fx(t, { type: 'lap', x: t.x, y: t.y, life: 0.5 }); }
  for (const [k, v] of st.hitCd) { if (v - dt <= 0) st.hitCd.delete(k); else st.hitCd.set(k, v - dt); }
  const list = all(t, ctx), dmg = (s.dmg || 1) + lapBonus(t);
  for (let i = 0; i < (s.cinders || 1); i++) { const c = cinderPos(t, i);
    if (s.trail) { st.trail.push({ x: c.x, y: c.y, life: s.trail }); if (st.trail.length > 60) st.trail.shift(); }
    for (const e of near(list, c, 16)) { if (st.hitCd.has(e)) continue; st.hitCd.set(e, 0.5); if (e.carrier && !s.lapCarrier && !s.carrier) continue;
      hit(t, ctx, e, dmg, s); if (s.pathSlow) ctx.status(e, 'slow', 1, { amt: s.pathSlow }); } }
  for (let i = st.trail.length - 1; i >= 0; i--) { const p = st.trail[i]; p.life -= dt; if (p.life <= 0) { st.trail.splice(i, 1); continue; } for (const e of near(list, p, 8)) if (!st.hitCd.has(e)) { st.hitCd.set(e, 0.5); hit(t, ctx, e, 1, s); } }
}
export function onRoundEnd(t) { t.state.laps = 0; t.state.noHurry = false; }
export const abilities = { nohurry(t) { t.state.noHurry = true; } };

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
