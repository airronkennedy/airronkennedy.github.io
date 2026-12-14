// Hero maera (Package C). Loaded through Package B's hero loader (src/kits/heroes/_install.js) from
// src/data/heroes/maera.json; the engine sets t.lvl (1..20). Level-gated hit changes use the engine's preHit hook.
import { S, Q, stat, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, register } from '../ashwrights/_util.js';
import { drawUnder as _du, drawOver as _do } from '../../render/kits/heroes-c.js';
export const id = 'maera';
export const kind = 'hero-pool';
export const params = [];
export const L = (t) => t.lvl || t.level || 1;
const now = (t, ctx) => (ctx && typeof ctx.time === 'number' ? ctx.time : t.state.time);
const dtOf = (src) => { const d = src && src.dtype; return d === 'fire' ? 'flame' : d === 'cold' ? 'frost' : d; };
// Kind Cinder: molten bursts. Every 4 levels restore 10 lives. Lv3 Shy Fire: a flame tower burns 50% longer for 30s.
// Lv10 Yard Fires: every flame tower hits every type for 15s. Lv20: Rekindling enemies she hits cannot rekindle.

export function init(t, ctx) { base(t, { lastLv: L(t), shy: null, shyUntil: -1, yardUntil: -1 });
  if (ctx.on) ctx.on('preHit', (b, src) => { const st = t.state, tw = src && src.tower; if (!tw) return src;
    if (st.yardUntil > now(t, ctx) && dtOf(src) === 'flame') src = Object.assign({}, src, { allTypes: true });
    if (tw === st.shy && st.shyUntil > now(t, ctx)) src = Object.assign({}, src, { burnDur: (src.burnDur || 2) * 1.5 });
    return src; }); }
export function levelUps(t, ctx) { const st = t.state, lv = L(t); let gained = 0; for (let l = st.lastLv + 1; l <= lv; l++) if (l % 4 === 0) { ctx.lives(10); gained += 10; fx(t, { type: 'heal', x: t.x, y: t.y, life: 1 }); } st.lastLv = lv; return gained; }
export function update(t, dt, ctx) { tick(t, dt); levelUps(t, ctx); const s = S(t), st = t.state; if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return;
  st.cd = s.rate || 1.2; fired(t); for (const e of near(all(t, ctx), tg, s.splash || 22)) { hit(t, ctx, e, s.dmg || 1, s); if (L(t) >= 20 && (e.regrow || e.rekindling)) stat(ctx, e, 'unregrow', 0); }
  fx(t, { type: 'burst', x: tg.x, y: tg.y, r: s.splash || 22, life: 0.35 }); }
const flameTowers = (t, ctx) => towersNear(t, ctx, true).filter(o => dtOf(o.eff || o.stats || {}) === 'flame');
export const abilities = {
  shyFire(t, ctx, target) { if (L(t) < 3) return false; target = target || flameTowers(t, ctx).sort((a, b) => (b.spent || 0) - (a.spent || 0))[0]; if (!target) return false; t.state.shy = target; t.state.shyUntil = now(t, ctx) + 30; fx(t, { type: 'ring', x: target.x, y: target.y, life: 1 }); return true; },
  yardFires(t, ctx) { if (L(t) < 10) return false; t.state.yardUntil = now(t, ctx) + 15; return true; },
};
const impl = { params, init, update, drawUnder: _du, draw: _do };
export default register(id, impl, abilities);
