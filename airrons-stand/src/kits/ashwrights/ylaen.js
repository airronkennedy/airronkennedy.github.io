// ylaen: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'ylaen';
export const kind = 'longorbit';
export const params = ["lapTime","lapDmg","lapMax","lapCarrier","cinders","pathSlow","trail","ability"];

// Long Way Round: one big cinder on a wide ellipse (rotated at placement via t.angle). Hits all it passes.
// Each full lap adds +lapDmg damage (default 1) until the round ends.
export function init(t, ctx) { base(t, { ph: 0, laps: 0, hitCd: new Map(), trail: [] }); if (t.angle === undefined && ctx && ctx.paths) t.angle = bestAngle(t, ctx); }
// With no rotation chosen at placement, turn the ellipse to lie along as much track as possible.
function bestAngle(t, ctx) { const R = S(t).range || 220, r = R * 0.45, pts = trackSamples(ctx, 10).map(p => [p.x, p.y]);
  let best = 0, bs = -1; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 24; let n = 0; for (const p of pts) { const dx = p[0] - t.x, dy = p[1] - t.y, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a), q = (u * u) / (R * R) + (v * v) / (r * r); if (q > 0.8 && q < 1.25) n++; } if (n > bs) { bs = n; best = a; } } return best; }
export function lapBonus(t) { const s = S(t); return Math.min(s.lapMax || 10, t.state.laps * (s.lapDmg || 1)); }
export function cinderPos(t, i) { const s = S(t), n = s.cinders || 1, a = t.state.ph * Math.PI * 2 + i * Math.PI * 2 / n, R = s.range || 220, r = R * 0.45, rot = t.angle || 0;
  const x = Math.cos(a) * R, y = Math.sin(a) * r; return { x: t.x + x * Math.cos(rot) - y * Math.sin(rot), y: t.y + x * Math.sin(rot) + y * Math.cos(rot) }; }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state, lt = (s.lapTime || 6) * (t.state.noHurry ? 0.5 : 1);
  st.ph += dt / lt; while (st.ph >= 1) { st.ph -= 1; st.laps++; fx(t, { type: 'lap', x: t.x, y: t.y, life: 0.5 }); }
  for (const [k, v] of st.hitCd) { if (v - dt <= 0) st.hitCd.delete(k); else st.hitCd.set(k, v - dt); }
  const list = all(t, ctx), dmg = (s.dmg || 1) + lapBonus(t); st.bonus = lapBonus(t); st.cpos = [];
  for (let i = 0; i < (s.cinders || 1); i++) { const c = cinderPos(t, i); st.cpos.push(c);
    if (s.trail) { st.trail.push({ x: c.x, y: c.y, life: s.trail }); if (st.trail.length > 60) st.trail.shift(); }
    const touching = ctx.inRadius ? ctx.inRadius(c.x, c.y, 16, !!s.camo).map(e => (e.carrier = ctx.isCarrier(e), e)) : near(list, c, 20);
    for (const e of touching) { if (st.hitCd.has(e)) continue; st.hitCd.set(e, 0.5);
      // lap growth reaches carriers only with Slow Light
      hit(t, ctx, e, e.carrier && !s.lapCarrier ? (s.dmg || 1) : dmg, s); if (s.pathSlow) stat(ctx, e, 'slow', 1, { amt: s.pathSlow }); } }
  for (let i = st.trail.length - 1; i >= 0; i--) { const p = st.trail[i]; p.life -= dt; if (p.life <= 0) { st.trail.splice(i, 1); continue; } for (const e of near(list, p, 8)) if (!st.hitCd.has(e)) { st.hitCd.set(e, 0.5); hit(t, ctx, e, 1, s); } }
}
export function onRoundEnd(t) { t.state.laps = 0; t.state.noHurry = false; }
export const abilities = { nohurry(t) { t.state.noHurry = true; } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
