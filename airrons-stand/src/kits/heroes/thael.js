// Hero thael (Package C). Loaded through Package B's hero loader (src/kits/heroes/_install.js) from
// src/data/heroes/thael.json; the engine sets t.lvl (1..20). Level-gated hit changes use the engine's preHit hook.
import { S, Q, stat, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, register } from '../ashwrights/_util.js';
import { drawUnder as _du, drawOver as _do } from '../../render/kits/heroes-c.js';
export const id = 'thael';
export const kind = 'hero-proj';
export const params = [];
export const L = (t) => t.lvl || t.level || 1;
const now = (t, ctx) => (ctx && typeof ctx.time === 'number' ? ctx.time : t.state.time);
const dtOf = (src) => { const d = src && src.dtype; return d === 'fire' ? 'flame' : d === 'cold' ? 'frost' : d; };
// Cold Draft: frost beads, attack speed +2% per level. Lv3 Frost Ink: freeze 60 enemies 1.5s.
// Lv10 Rime Page: frost damage hits Rimed and Rustplate for 20s.

export function init(t, ctx) { base(t, { rimeUntil: -1 });
  if (ctx.on) ctx.on('preHit', (b, src) => (src && src.tower && t.state.rimeUntil > now(t, ctx) && dtOf(src) === 'frost') ? Object.assign({}, src, { allTypes: true }) : src); }
export function attackInterval(t) { return (S(t).rate || 0.9) / (1 + 0.02 * L(t)); }
export function update(t, dt, ctx) { tick(t, dt); const st = t.state; if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = attackInterval(t); fired(t); ctx.project(t, tg); }
export const abilities = {
  frostInk(t, ctx) { if (L(t) < 3) return false; const l = Q(ctx, t, 'global').slice(0, 60); for (const e of l) if (!e.carrier) stat(ctx, e, 'freeze', 1.5); fx(t, { type: 'frost', x: t.x, y: t.y, life: 0.8 }); return l.length; },
  rimePage(t, ctx) { if (L(t) < 10) return false; t.state.rimeUntil = now(t, ctx) + 20; return true; },
};
const impl = { params, init, update, drawUnder: _du, draw: _do };
export default register(id, impl, abilities);
