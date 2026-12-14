// Ondra, comet harpooner. Kind: hitscan. Map-wide harpoon; refires on a kill; drags.
import { S, k, ready, target, strike, splash, abil, TAU } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'ondra', kind: 'hitscan',
  params: { drag: 20, dragCarrier: 0, critEvery: 0, critDmg: 0, frag: 0 },
  abilities: {
    reel: abil('reel', 'Fleet Flagship', 90, 'navarch', 'Drags the strongest carrier back to the start.'),
    bombard: abil('bombard', 'Fleet Bombard', 60, 'rocket-storm', '40 harpoons across the map.'),
  },
  init(t) { k(t).throws = 0; },
  update(t, dt, ctx) {
    const st = k(t);
    if (!ready(t, dt, ctx)) return;
    let chain = 0; // a kill refires at once, up to 3 times a cycle (was 8, which put the crowd score at 3-4x the roster)
    while (chain < 3) {
      const e = target(t, ctx); if (!e) { if (!chain) st.cd = 0; break; }
      const r = kit.throwAt(t, e, ctx); chain++;
      if (!r.killed) break;
    }
    t.anim = 1;
  },
  throwAt(t, e, ctx, mulx = 1) {
    const s = S(t), st = k(t); st.throws = (st.throws || 0) + 1;
    const crit = s.critEvery && st.throws % s.critEvery === 0;
    ctx.fx({ k: 'tether', x0: t.x, y0: t.y - 24, x1: e.x, y1: e.y, col: crit ? '#ffd23a' : '#c9d8e8', life: 0.18 });
    const ex = e.x, ey = e.y;
    const r = strike(t, e, ctx, kit, { extra: crit ? s.critDmg : 0, mul: mulx });
    if (crit) ctx.fx({ k: 'text', x: ex, y: ey - 18, txt: 'Crit', col: '#ffd23a', life: 0.6 });
    if (s.splash) splash(t, ex, ey, s.splash, ctx, kit, e, { skipHook: true });
    for (let i = 0; i < (s.frag || 0); i++) ctx.project(t, null, { x: ex, y: ey, ang: i * TAU / s.frag, speed: 420, pierce: 1, life: 0.35, look: 'shard', col: '#d8c0a0', dmg: 1, hit: o => strike(t, o, ctx, kit, { fixed: 1, skipHook: true, noStatus: true }) });
    return r;
  },
  onHit(t, e, ctx) {
    const s = S(t), inf = ctx.info(e); if (!inf.alive || inf.boss) return;
    if (inf.carrier) { if (s.dragCarrier) ctx.push(e, s.dragCarrier); } else if (s.drag) ctx.push(e, s.drag);
  },
  ability(t, id, ctx) {
    if (id === 'reel') { let best = null; for (const e of ctx.enemies()) { const inf = ctx.info(e); if (!inf.carrier || inf.boss) continue; if (!best || inf.rank > ctx.info(best).rank) best = e; } if (best) { ctx.fx({ k: 'tether', x0: t.x, y0: t.y - 24, x1: best.x, y1: best.y, col: '#7fd0ff', life: 0.6 }); ctx.setD(best, 0); } }
    if (id === 'bombard') { const list = ctx.enemies().slice().sort(() => ctx.rand() - 0.5).slice(0, 40); for (const e of list) kit.throwAt(t, e, ctx, 3); }
  },
};
registerGB(kit);
export default kit;
