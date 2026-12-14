// grieve: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from './_util.js';
export const id = 'grieve';
export const kind = 'orbit';
export const params = ["cinders","revEvery","revHp","revCount","revTank","revCarrier","decay","decaySpread","decayCarrier"];

// Twice-Buried: cinders orbit Grieve. Every 30 layers he pops, a Revenant rises and walks the track backward (5 layers).
export function init(t, ctx) { base(t, { ang: 0, layers: 0, hitCd: new Map() });
  ctx.on('pop', (e, src) => { if (src === t) addLayers(t, ctx, 1); }); }
export function addLayers(t, ctx, n) { const s = S(t), st = t.state, every = Math.round(30 * (s.revEvery || 1)); st.layers += n;
  while (st.layers >= every) { st.layers -= every; for (let k = 0; k < (s.revCount || 1); k++) ctx.spawnAlly({ type: 'revenant', owner: t, backward: true, hp: s.revHp || 5, tank: !!s.revTank, carrier: !!s.revCarrier }); fx(t, { type: 'rise', x: t.x, y: t.y, life: 0.8 }); } }
export function cinderPos(t) { const s = S(t), n = s.cinders || 3, R = (s.range || 80) * 0.7, out = []; for (let i = 0; i < n; i++) { const a = t.state.ang + i * Math.PI * 2 / n; out.push({ x: t.x + Math.cos(a) * R, y: t.y + Math.sin(a) * R }); } return out; }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state; st.ang += dt * 2.4; const list = all(t, ctx);
  for (const [k, v] of st.hitCd) { if (v - dt <= 0) st.hitCd.delete(k); else st.hitCd.set(k, v - dt); }
  for (const c of cinderPos(t)) { let n = s.pierce || 3; for (const e of near(list, c, 12)) { if (n <= 0) break; if (st.hitCd.has(e)) continue; n--; st.hitCd.set(e, s.rate || 0.5);
    hit(t, ctx, e, s.dmg || 1, s); if (s.decay && (!e.carrier || s.decayCarrier)) ctx.status(e, 'decay', 3, { amt: s.decay, spread: !!s.decaySpread }); } }
}

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
