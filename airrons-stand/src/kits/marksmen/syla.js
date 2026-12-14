// Syla, Chosen Mark. Kind: proj (line after Last Rail T3). Marks the strongest
// enemies in range; every tower deals +markDmg to a Marked enemy.
import { S, k, ready, angTo, inLine, strike, abil, pierce, range } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'syla', kind: 'proj', kinds: ['proj', 'line'],
  params: { markDmg: 1, marks: 1, markCarrier: 0, bounty: 0, roundBounty: 0, carrierBounty: 0 },
  abilities: { volley: abil('volley', 'The Last Rail', 50, 'obliteration-beam', 'Every tower fires at the Mark.') },
  init(t) { k(t).markT = 0; k(t).marked = []; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    st.markT -= dt;
    if (st.markT <= 0) {
      st.markT = 0.25;
      const list = ctx.targets(t, 'strong').slice(0, s.marks);
      st.marked = list;
      for (const e of list) ctx.status(e, 'mark', 0.6, { dmg: s.markDmg, carrier: s.markCarrier, bounty: s.bounty, carrierBounty: s.carrierBounty, by: t.id });
    }
    if (!ready(t, dt, ctx)) return;
    const e = st.marked.find(o => ctx.info(o).alive) || ctx.targets(t, 'strong')[0]; if (!e) { st.cd = 0; return; }
    if (s.kind === 'line') {
      const a = Math.atan2(e.y - (t.y - 20), e.x - t.x), L = range(t, ctx);
      for (const o of inLine(ctx, t.x, t.y - 20, a, L, 10).slice(0, pierce(t, ctx))) strike(t, o, ctx, kit);
      ctx.fx({ k: 'line', x: t.x, y: t.y - 20, a, len: L, w: s.dmg >= 15 ? 10 : 5, col: '#ffe08a', life: 0.2 });
    } else ctx.project(t, e, { speed: s.speed, pierce: pierce(t, ctx), life: range(t, ctx) / s.speed * 1.4, look: 'rail', col: '#ffe08a', hit: o => strike(t, o, ctx, kit) });
    t.anim = 1;
  },
  // Mark: +dmg from every tower; marked carriers take +markCarrier% from everything.
  modify(e, h, ctx) { const m = ctx.statusOf(e, 'mark'); if (!m) return; h.add += m.dmg; if (m.carrier && ctx.info(e).carrier) h.mul += m.carrier; },
  // Marked kills pay bounty (kills by any tower).
  onAnyKill(e, ctx) { const m = ctx.statusOf(e, 'mark'); if (!m) return; let n = m.bounty || 0; const inf = ctx.info(e); if (m.carrierBounty && inf.carrier) n += Math.min(2000, Math.round(m.carrierBounty * inf.layers)); if (n) { ctx.cash(n); ctx.fx({ k: 'text', x: e.x, y: e.y - 20, txt: '+$' + n, col: '#ffe066', life: 1 }); } },
  onRoundEnd(t, ctx) { const s = S(t); if (s.roundBounty) { ctx.cash(s.roundBounty); ctx.fx({ k: 'text', x: t.x, y: t.y - 70, txt: 'Fleet Ledger +$' + s.roundBounty, col: '#ffe066', life: 1.6 }); } },
  ability(t, id, ctx) {
    if (id !== 'volley') return; const e = k(t).marked.find(o => ctx.info(o).alive); if (!e) return;
    for (const o of ctx.towers()) { if (!ctx.info(e).alive) break; const d = Math.max(1, ctx.statsOf(o).dmg || 1) * 3; ctx.fx({ k: 'tether', x0: o.x, y0: o.y - 20, x1: e.x, y1: e.y, col: '#ffe08a', life: 0.3 }); ctx.damage(e, d, 'true', { tower: o, kit: 'syla', tag: 'ability' }); }
  },
};
registerGB(kit);
export default kit;
