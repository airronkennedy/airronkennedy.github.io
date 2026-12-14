// miren: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, Q, stat, ahead, trackSamples, near, all, first, hit, fx, base, tick, fired, push, buff, towersNear, dist, speedOf, register } from '../ashwrights/_util.js';
export const id = 'miren';
export const kind = 'sigil';
export const params = ["anchorMul","freeze","spread","spreadSize","freezeArmor","brittle","carrierSlow","buffRange","buffCamo","buffAtk","ability"];

// Rumour: brands a glass sigil that bursts and freezes. Each burst seeds a smaller sigil further down the track
// (spreads twice by default; Rumour path raises the generation count).
export function init(t) { base(t, { sigils: [] }); }
// A sigil bursts 0.6s after it is branded, so it is laid where the enemy will be then (carriers and fast enemies outrun a sigil at their feet).
const lead = (ctx, e) => (e.carrier ? ahead(ctx, e, 0.6) : { x: e.x, y: e.y });
export function seed(t, x, y, gen, size) { t.state.sigils.push({ x, y, gen, size, age: 0 }); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state, list = all(t, ctx), gens = s.spread || 2;
  for (let i = st.sigils.length - 1; i >= 0; i--) { const g = st.sigils[i]; g.age += dt; if (g.age < 0.6) continue; st.sigils.splice(i, 1);
    const r = 34 * g.size; let p = Math.max(3, Math.round((s.pierce || 30) * g.size));
    for (const e of near(list, g, r)) { if (p-- <= 0) break; hit(t, ctx, e, (s.dmg || 1) * (e.id === g.tid ? (s.anchorMul || 3) : 1), s); // the branded enemy takes the full burst
      if (!e.carrier) { if (!(e.tank || e.plated) || s.freezeArmor) stat(ctx, e, 'freeze', s.freeze || 1); } else if (s.carrierSlow) stat(ctx, e, 'slow', 1.5, { amt: s.carrierSlow });
      if (s.brittle) stat(ctx, e, 'brittle', 3, { amt: s.brittle }); }
    fx(t, { type: 'shatter', x: g.x, y: g.y, r, life: 0.4 });
    if (g.gen < gens) { const ahead = list.filter(e => (e.d || 0) > (g.d || 0) && Math.hypot(e.x - g.x, e.y - g.y) < 140).sort((a, b) => (b.d || 0) - (a.d || 0))[0];
      if (ahead) { const at = lead(ctx, ahead), ng = { x: at.x, y: at.y, gen: g.gen + 1, size: g.size * (s.spreadSize ? 0.9 : 0.75), age: 0, d: ahead.d || 0 }; st.sigils.push(ng); } } }
  if (s.buffRange || s.buffAtk || s.buffCamo) buff(ctx, t, towersNear(t, ctx), { range: 1 + (s.buffRange || 0), rate: 1 - (s.buffAtk || 0), camo: !!s.buffCamo }, 0.5);
  if (st.cd > 0) return; const tg = first(t, ctx); if (!tg) return; st.cd = s.rate || 2; fired(t);
  const at = lead(ctx, tg); st.sigils.push({ x: at.x, y: at.y, gen: 0, size: 1, age: 0, d: tg.d || 0, tid: tg.id });
}
export const abilities = { court(t, ctx) { buff(ctx, t, towersNear(t, ctx), { rate: 0.5 }, 10); } };

import { drawUnder as _du, drawOver as _do } from '../../render/kits/sigils.js';
const impl = { params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, modDmg: typeof modDmg === 'function' ? modDmg : undefined, drawUnder: _du, draw: _do };
export default register(id, impl, typeof abilities === 'object' ? abilities : {});
