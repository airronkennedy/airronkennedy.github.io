// Hero ilsabet (Package C). Loaded through Package B's hero loader (src/kits/heroes/_install.js) from
// src/data/heroes/ilsabet.json; the engine sets t.lvl (1..20). Level-gated hit changes use the engine's preHit hook.
import { S, Q, stat, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, register } from '../ashwrights/_util.js';
import { drawUnder as _du, drawOver as _do } from '../../render/kits/heroes-c.js';
export const id = 'ilsabet';
export const kind = 'hero-proj';
export const params = [];
export const L = (t) => t.lvl || t.level || 1;
const now = (t, ctx) => (ctx && typeof ctx.time === 'number' ? ctx.time : t.state.time);
const dtOf = (src) => { const d = src && src.dtype; return d === 'fire' ? 'flame' : d === 'cold' ? 'frost' : d; };
// The Long Game: tide shards. End-of-round cash +2% per level (max +40%) of the round's defeat cash.
// Lv3 Tide Returns: rewind the lead 10 enemies 100 px. Lv10 Drowned Audience: every carrier pulled far back.
// Lv20: round cash doubled on the last 10 rounds.

export function init(t, ctx) { base(t, { popCash: 0 }); ctx.on('kill', () => { t.state.popCash += 1; }); }
export function onRoundStart(t) { t.state.popCash = 0; }
export function roundBonus(t, ctx) { const pct = Math.min(0.4, 0.02 * L(t)); let b = Math.round(t.state.popCash * pct);
  const G = ctx.G; if (L(t) >= 20 && G && G.round > (G.maxRound || 80) - 10) b += t.state.popCash; return b; }
export function onRoundEnd(t, ctx) { const b = roundBonus(t, ctx); if (b) ctx.cash(b); t.state.popCash = 0; return b; }
export function update(t, dt, ctx) { tick(t, dt); const s = S(t), st = t.state; if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 1; fired(t); ctx.project(t, tg); }
export const abilities = {
  tideReturns(t, ctx) { if (L(t) < 3) return false; for (const e of Q(ctx, t, 'global').slice(0, 10)) push(ctx, e, 100); fx(t, { type: 'tide', x: t.x, y: t.y, life: 0.8 }); return true; },
  drownedAudience(t, ctx) { if (L(t) < 10) return false; for (const e of Q(ctx, t, 'global').filter(e => e.carrier)) push(ctx, e, 'bend'); return true; },
};
const impl = { params, init, update, onRoundStart, onRoundEnd, drawUnder: _du, draw: _do };
export default register(id, impl, abilities);
