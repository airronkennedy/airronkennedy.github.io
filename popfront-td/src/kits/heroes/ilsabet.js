// Hero ilsabet: Package C kit. t.level is set by the core hero XP system (1..20).
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from '../ashwrights/_util.js';
export const id = 'ilsabet';
export const kind = 'hero-proj';
export const params = ['level'];
// The Long Game: tide shards. End-of-round cash +2% per level (max +40%), based on the round's pop cash.
// Lv3 Tide Returns: rewind the lead 10 enemies 100 px. Lv10 Drowned Audience: every carrier pulled back to the last bend.
// Lv20: round cash doubled on the last 10 rounds.
export function init(t, ctx) { base(t, { popCash: 0 }); t.level = t.level || 1; ctx.on('kill', () => { t.state.popCash += 1; }); }
export function onRoundStart(t) { t.state.popCash = 0; }
export function roundBonus(t, ctx) { const pct = Math.min(0.4, 0.02 * (t.level || 1)); let b = Math.round(t.state.popCash * pct);
  if ((t.level || 1) >= 20 && ctx.round && ctx.lastRound && ctx.round > ctx.lastRound - 10) b += t.state.popCash; return b; }
export function onRoundEnd(t, ctx) { const b = roundBonus(t, ctx); if (b) ctx.cash(b); t.state.popCash = 0; return b; }
export function update(t, dt, ctx) { tick(t, dt); const s = S(t), st = t.state; if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 1; fired(t); ctx.project(t, tg); }
export const abilities = {
  tideReturns(t, ctx) { if (t.level < 3) return false; for (const e of (Q(ctx, t, 'global') || []).slice(0, 10)) push(ctx, e, 100, 0.3); fx(t, { type: 'tide', x: t.x, y: t.y, life: 0.8 }); return true; },
  drownedAudience(t, ctx) { if (t.level < 10) return false; for (const e of (Q(ctx, t, 'global') || []).filter(e => e.carrier)) stat(ctx, e, 'hold', 0.3, { back: 'bend' }); return true; },
};
import { drawUnder as _du, drawOver as _do } from '../../render/kits/heroes.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, onLevel: typeof onLevel === 'function' ? onLevel : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
