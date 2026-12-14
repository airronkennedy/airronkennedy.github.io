// Edran Lumen (hero). Kind: chainspark. First Watch: fast early in each round, then tired.
import { S, k, ready, target, towersNear, abil, range } from '../vanguard/_lib.js';
import { chain } from './chainspark.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'edran', kind: 'chainspark', hero: true,
  params: { jumps: 3, firstWatch: 30, firstRate: 0.5, tired: 0.15, globalSight: false },
  abilities: {
    overcharge: abil('overcharge', 'Overcharge', 40, 'overclock-core', 'Nearby towers +30% attack speed for 8s.'),
    stormwatch: abil('stormwatch', 'Storm Watch', 70, 'tempest-diadem', 'A 15s storm strikes enemies along the whole track.'),
  },
  init(t) { const st = k(t); st.rt = 0; st.storm = 0; },
  speed(t, ctx) { const s = S(t), st = k(t); if (!ctx.running) return 1; return st.rt < s.firstWatch ? 1 + s.firstRate : 1 - s.tired; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    if (ctx.running) st.rt += dt;
    if (s.globalSight) ctx.buff(ctx.towers(), { camo: true }, 0.3, 'edran-sight');
    if (st.storm > 0) { st.storm -= dt; st.sT = (st.sT || 0) - dt; if (st.sT <= 0) { st.sT = 0.5; const list = ctx.enemies().slice().sort(() => ctx.rand() - 0.5).slice(0, 6); for (const e of list) { ctx.fx({ k: 'bolt', x: e.x, y: e.y, col: '#a8d8ff', life: 0.3 }); ctx.damage(e, 6 + (t.lvl || 1), 'star', { tower: t, kit: 'edran', tag: 'ability' }); } } }
    if (!ready(t, dt, ctx, kit.speed(t, ctx))) return;
    const e = target(t, ctx); if (!e) { st.cd = 0; return; }
    chain(t, e, ctx, kit, s.jumps, '#a8d8ff'); t.anim = 1;
  },
  onRoundStart(t) { k(t).rt = 0; },
  ability(t, id, ctx) {
    if (id === 'overcharge') ctx.buff(towersNear(ctx, t.x, t.y, range(t, ctx), t), { atk: 0.3 }, 8, 'edran-over:' + t.id);
    if (id === 'stormwatch') { k(t).storm = 15; k(t).sT = 0; }
  },
};
registerGB(kit);
export default kit;
