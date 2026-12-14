// twen: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'twen';
export const kind = 'farm';
export const params = ["bricks","brickVal","wall","wallSlow","wallDmg","wallCarrier","discount","upgDiscount","sellBonus","ability"];

// Packed Ash: packs bricks through the round; each brick pays brickVal when the round ends (auto-collected).
// Ash Wall path raises a packed-ash wall ally on the track; Mason's Guild discounts nearby towers.
export function init(t) { base(t, { pile: 0 }); }
export function onRoundStart(t, ctx) { const s = S(t); t.state.pile = 0; t.state.time = 0; t.state.wallUsed = true; for (const a of t.state.allies || []) a.life = 0;
  if (s.wall) { t.state.allies = walls(t, ctx, s); for (const w of t.state.allies) ctx.spawnAlly(w); } }
// one wall on each track path that passes within reach (multi-path maps), or one wall when there is no track (tests)
function walls(t, ctx, s) { const by = new Map(); for (const p of trackSamples(ctx, 6)) { const d = Math.hypot(p.x - t.x, p.y - t.y), b = by.get(p.path); if (!b || d < b.d) by.set(p.path, { d, x: p.x, y: p.y }); }
  const R = (s.range || 90) + 60, spots = [...by.values()].filter(b => b.d <= R); if (!spots.length) return [wall(t, ctx, s)]; return spots.map(b => Object.assign(wall(t, ctx, s), { x: b.x, y: b.y })); }
// Ash Wall: a packed-ash wall on the nearest stretch of track. Enemies touching it are slowed and bitten; each contact wears it down.
function wall(t, ctx, s) { const a = { type: 'ash-wall', owner: t, hp: s.wall, max: s.wall, slow: s.wallSlow || 0, dmg: s.wallDmg || 0, carrier: !!s.wallCarrier, life: 1e9, x: t.x, y: t.y + 30, tick: 0 };
    a.update = (a, dt, c) => { a.tick -= dt; if (a.tick > 0) return; a.tick = 0.3; for (const e of c.inRadius(a.x, a.y, 18, true)) { const car = c.isCarrier(e); if (car && !a.carrier) continue;
    c.status(e, 'hold', 0.3, { carriers: true }); if (a.slow) c.status(e, 'slow', 1, { amt: a.slow, carriers: true }); if (a.dmg) c.damage(e, a.dmg, 'true', c.src(t, { noHook: true })); a.hp -= car ? 10 : 1; if (a.hp <= 0) { a.life = 0; break; } } };
  return a; }
export function update(t, dt, ctx) { tick(t, dt); const s = S(t), st = t.state, n = s.bricks || 4;
  if (s.wall && !(st.allies || []).some(a => a.life > 0) && !st.wallUsed) { st.wallUsed = true; st.allies = walls(t, ctx, s); for (const w of st.allies) ctx.spawnAlly(w); } // first wall right after the upgrade
  // bricks are packed one by one over the first 20s of a round (visual pile only)
  st.pile = Math.min(n, Math.floor(st.time / (20 / n)));
  if (s.discount || s.upgDiscount || s.sellBonus) buff(ctx, t, towersNear(t, ctx), { discount: s.discount || 0, upgDiscount: s.upgDiscount || 0, sellBonus: s.sellBonus || 0 }, 0.5); }
export function onRoundEnd(t, ctx) { const s = S(t), pay = (s.bricks || 4) * (s.brickVal || 20); ctx.cash(pay); fx(t, { type: 'bricks', x: t.x, y: t.y, n: s.bricks || 4, life: 1 }); t.state.pile = 0; t.state.time = 0; return pay; }
export const abilities = { bank(t, ctx) { const s = S(t); ctx.cash((s.bricks || 4) * (s.brickVal || 20)); } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
