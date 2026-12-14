// idra: Package C kit. Behavior only; visuals live in src/render/kits.
import { S, near, all, first, hit, fx, base, tick, fired, push, towersNear, bonus, dist } from '../ashwrights/_util.js';
export const id = 'idra';
export const kind = 'proj';
export const params = ["blank","blankTank","blankCarrier","heroXp","buffPierce","abilityCd","luckCash","ability"];

// Blank Line: rosary beads seek 3 enemies. 5% of hits blank the enemy: it skips straight to its child
// (no cash for the skipped layer). Tanks only with Blank Tank; carriers only at blankCarrier.
export function init(t) { base(t); }
export function update(t, dt, ctx) {
  tick(t, dt); const s = S(t), st = t.state;
  if (s.heroXp || s.buffPierce || s.abilityCd) ctx.buff(towersNear(t, ctx), { heroXp: s.heroXp || 0, pierce: s.buffPierce || 0, abilityCd: s.abilityCd || 1 }, 0.5);
  if (st.cd > 0) return; const l = ctx.targets(t, 'first') || []; if (!l.length) return; st.cd = s.rate || 1; fired(t);
  for (let k = 0; k < (s.count || 3); k++) ctx.project(t, l[k % l.length]);
}
export function blankChance(t, e) { const s = S(t); if (e.carrier) return s.blankCarrier || 0; if (e.tank && !s.blankTank) return 0; return s.blank || 0.05; }
export function onHit(t, e, ctx) { if (t.state.rnd() < blankChance(t, e)) { ctx.status(e, 'blank', 0); fx(t, { type: 'blank', x: e.x, y: e.y, life: 0.4 }); } }
export function onKill(t, e, ctx) { const s = S(t); if (s.luckCash && t.state.rnd() < s.luckCash) ctx.cash(5); }

export default { id, kind, params, init, update, onHit: typeof onHit === 'function' ? onHit : undefined, onKill: typeof onKill === 'function' ? onKill : undefined, onRoundStart: typeof onRoundStart === 'function' ? onRoundStart : undefined, onRoundEnd: typeof onRoundEnd === 'function' ? onRoundEnd : undefined, abilities: typeof abilities === 'object' ? abilities : {} };
