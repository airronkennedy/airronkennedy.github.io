// Hero selka (Package C). Loaded through Package B's hero loader (src/kits/heroes/_install.js) from
// src/data/heroes/selka.json; the engine sets t.lvl (1..20). Level-gated hit changes use the engine's preHit hook.
import { S, Q, stat, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, register } from '../ashwrights/_util.js';
import { drawUnder as _du, drawOver as _do } from '../../render/kits/heroes-c.js';
export const id = 'selka';
export const kind = 'hero-proj';
export const params = [];
export const L = (t) => t.lvl || t.level || 1;
const now = (t, ctx) => (ctx && typeof ctx.time === 'number' ? ctx.time : t.state.time);
const dtOf = (src) => { const d = src && src.dtype; return d === 'fire' ? 'flame' : d === 'cold' ? 'frost' : d; };
// Turning Rings: rosary beads. Towers in her range get +1.2% range per level.
// Lv3 Extra Ring: one tower gets +1 tier cap (5-3-0) for 20s. Lv10 Orrery: every ability recharges 50% instantly.

export function init(t) { base(t); }
export function rangeBuff(t) { return 0.012 * L(t); }
export function update(t, dt, ctx) { tick(t, dt); const s = S(t), st = t.state;
  buff(ctx, t, towersNear(t, ctx), { range: 1 + rangeBuff(t) }, 0.5);
  if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 1; fired(t); ctx.project(t, tg); }
export const abilities = {
  // engine gap: the 5-2-0 cap check in upgradeInfo needs to honour target.extraRingUntil > G.time (noted for Airron Bot)
  extraRing(t, ctx, target) { if (L(t) < 3) return false; target = target || towersNear(t, ctx).sort((a, b) => (b.spent || 0) - (a.spent || 0))[0]; if (!target) return false;
    target.extraRingUntil = now(t, ctx) + 20; fx(t, { type: 'ring', x: target.x, y: target.y, life: 1 }); return true; },
  orrery(t, ctx) { if (L(t) < 10) return false; for (const o of towersNear(t, ctx, true).concat([t])) if (o.acd) for (const k in o.acd) o.acd[k] = Math.max(0, o.acd[k] * 0.5); return true; },
};
const impl = { params, init, update, drawUnder: _du, draw: _do };
export default register(id, impl, abilities);
