// twen: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from './_util.js';
export const id = 'twen';
export const kind = 'farm';
export const params = ["bricks","brickVal","wall","wallSlow","wallDmg","wallCarrier","discount","upgDiscount","sellBonus","ability"];

// Packed Ash: packs bricks through the round; each brick pays brickVal when the round ends (auto-collected).
// Ash Wall path raises a packed-ash wall ally on the track; Mason's Guild discounts nearby towers.
export function init(t) { base(t, { pile: 0 }); }
export function onRoundStart(t, ctx) { const s = S(t); t.state.pile = 0;
  if (s.wall) ctx.spawnAlly({ type: 'ash-wall', owner: t, hp: s.wall, slow: s.wallSlow || 0, dmg: s.wallDmg || 0, carrier: !!s.wallCarrier }); }
export function update(t, dt, ctx) { tick(t, dt); const s = S(t), st = t.state, n = s.bricks || 4;
  // bricks are packed one by one over the first 20s of a round (visual pile only)
  st.pile = Math.min(n, Math.floor(st.time / (20 / n)));
  if (s.discount || s.upgDiscount || s.sellBonus) ctx.buff(towersNear(t, ctx), { discount: s.discount || 0, upgDiscount: s.upgDiscount || 0, sellBonus: s.sellBonus || 0 }, 0.5); }
export function onRoundEnd(t, ctx) { const s = S(t), pay = (s.bricks || 4) * (s.brickVal || 20); ctx.cash(pay); fx(t, { type: 'bricks', x: t.x, y: t.y, n: s.bricks || 4, life: 1 }); t.state.pile = 0; t.state.time = 0; return pay; }
export const abilities = { bank(t, ctx) { const s = S(t); ctx.cash((s.bricks || 4) * (s.brickVal || 20)); } };

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
