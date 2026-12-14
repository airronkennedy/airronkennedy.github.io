// talvek: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from './_util.js';
export const id = 'talvek';
export const kind = 'swing';
export const params = ["knock","lantern","lanternBuff","unveilLit","lanternGlobal","carrierKnock","shieldLeak","reviveTower","leakDamage","ability"];

// Lantern for Others: Talvek cannot see Veiled himself, but every other tower in his lantern light can.
// His censer swings a ring of hot ash that shoves enemies back.
export function init(t, ctx) { base(t, { shield: 0, swingA: 0 }); t.camoBlind = true;
  ctx.on('leak', (e) => { const s = S(t); if (s.shieldLeak && t.state.shield < s.shieldLeak) { t.state.shield++; ctx.lives(1); } }); }
export function litTowers(t, towers) { const s = S(t), R = s.lanternGlobal ? Infinity : (s.lantern || 120); return towers.filter(o => o !== t && Math.hypot(o.x - t.x, o.y - t.y) <= R); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state; st.swingA += dt * 4;
  const lit = litTowers(t, towersNear(t, ctx)); const mods = { camo: true }; if (s.lanternBuff) mods.rate = 1 - s.lanternBuff;
  if (lit.length) buff(ctx, t, lit, mods, 0.3);
  if (s.unveilLit) { const R = s.lanternGlobal ? 1e9 : (s.lantern || 120); const lit = ctx.inRadius ? ctx.inRadius(t.x, t.y, R, true) : all(t, ctx); for (const e of lit) if (e.veiled || e.camo) stat(ctx, e, 'unveil', 0.3); }
  if (st.cd > 0) return; const list = (all(t, ctx)).filter(e => !e.veiled); if (!list.length) return;
  st.cd = s.rate || 1.6; fired(t); let n = s.pierce || 25;
  for (const e of list) { if (n-- <= 0) break; hit(t, ctx, e, s.dmg || 1, s); if (!e.carrier) push(ctx, e, s.knock || 10); else if (s.carrierKnock) push(ctx, e, s.carrierKnock); }
  fx(t, { type: 'swing', x: t.x, y: t.y, r: s.range || 100, life: 0.3 });
}
export function onRoundEnd(t) { t.state.shield = 0; }
export const abilities = { censer(t, ctx) { for (const e of all(t, ctx)) { hit(t, ctx, e, 20); push(ctx, e, 80); } }, relist(t, ctx) { ctx.lives(25); } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/ashwrights.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
