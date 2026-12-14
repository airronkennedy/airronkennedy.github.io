// grieve: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'grieve';
export const kind = 'orbit';
export const params = ["cinders","revEvery","revHp","revCount","revTank","revCarrier","decay","decaySpread","decayCarrier"];

// Twice-Buried: cinders orbit Grieve. Every 30 layers he pops, a Revenant rises and walks the track backward (5 layers).
export function init(t, ctx) { base(t, { ang: 0, layers: 0, hitCd: new Map(), allies: [] }); }
// every layer Grieve defeats counts toward the next Revenant
export function onKill(t, e, ctx) { addLayers(t, ctx, 1); }
function revenant(t, ctx, s) { const a = { type: 'revenant', owner: t, backward: true, hp: s.revHp || 5, tank: !!s.revTank, carrier: !!s.revCarrier, life: 40, path: 0, x: t.x, y: t.y, hitCd: new Map() };
  const P = ctx.paths ? ctx.paths() : null; if (P && P[0]) { a.d = P[0].length - 1; /* walks the first path from its exit back to the entrance */ a.update = (a, dt, c) => { a.d -= 70 * dt; const p = c.posAt(a.path, Math.max(0, a.d)); a.x = p[0]; a.y = p[1];
    for (const [k, v] of a.hitCd) { if (v - dt <= 0) a.hitCd.delete(k); else a.hitCd.set(k, v - dt); }
    for (const e of c.inRadius(a.x, a.y, 14, true)) { if (a.hitCd.has(e)) continue; if (c.isCarrier(e) && !a.carrier) continue; if (c.isTank(e) && !a.tank && !a.carrier) continue; a.hitCd.set(e, 0.4); c.damage(e, 1, 'true', c.src(t, { noHook: true })); if (--a.hp <= 0) break; }
    if (a.d <= 0 || a.hp <= 0) a.life = 0; }; }
  t.state.allies.push(a); if (t.state.allies.length > 12) t.state.allies.shift(); return a; }
export function addLayers(t, ctx, n) { const s = S(t), st = t.state, every = Math.round(30 * (s.revEvery || 1)); st.layers += n;
  while (st.layers >= every) { st.layers -= every; for (let k = 0; k < (s.revCount || 1); k++) ctx.spawnAlly(revenant(t, ctx, s)); fx(t, { type: 'rise', x: t.x, y: t.y, life: 0.8 }); } }
export function cinderPos(t) { const s = S(t), n = s.cinders || 3, R = (s.range || 80) * 0.7, out = []; for (let i = 0; i < n; i++) { const a = t.state.ang + i * Math.PI * 2 / n; out.push({ x: t.x + Math.cos(a) * R, y: t.y + Math.sin(a) * R }); } return out; }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state; st.ang += dt * 2.4; st.cpos = cinderPos(t); st.allies = st.allies.filter(a => a.life > 0); const list = all(t, ctx);
  for (const [k, v] of st.hitCd) { if (v - dt <= 0) st.hitCd.delete(k); else st.hitCd.set(k, v - dt); }
  for (const c of st.cpos) { let n = s.pierce || 3; for (const e of near(list, c, 12)) { if (n <= 0) break; if (st.hitCd.has(e)) continue; n--; st.hitCd.set(e, s.rate || 0.5);
    hit(t, ctx, e, s.dmg || 1, s); if (s.decay && (!e.carrier || s.decayCarrier)) stat(ctx, e, 'decay', 3, { amt: s.decay, spread: !!s.decaySpread }); } }
}

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
