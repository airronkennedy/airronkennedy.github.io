// Qorin Dusk (hero). Kind: coil. Closed Eye: never sees Veiled, +5% per level to non-Veiled.
import { S, k, ready, abil, range, strike } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'qorin', kind: 'coil', hero: true,
  params: { closedEye: 0.05 },
  abilities: {
    nullward: abil('nullward', 'Null Ward', 50, 'myrrh-veil', 'Blocks every leak for 5s.'),
    dusk: abil('dusk', 'Dusk', 70, 'eclipse-shift', 'Strips Veiled from every enemy on the map for 10s.'),
  },
  init(t) { k(t).dusk = 0; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    s.camo = false; // Closed Eye: never sees Veiled (Dusk unveils them instead)
    if (st.dusk > 0) { st.dusk -= dt; for (const e of ctx.enemies()) ctx.status(e, 'unveil', 0); }
    if (!ready(t, dt, ctx)) return;
    const list = ctx.targets(t, 'strong', { camo: false }); if (!list.length) { st.cd = 0; return; }
    const e = list[0];
    ctx.fx({ k: 'coil', x0: t.x, y0: t.y - 30, x1: e.x, y1: e.y, col: '#9a8cff', life: 0.25 });
    strike(t, e, ctx, kit, { mul: 1 + s.closedEye * (t.lvl || 1) }); t.anim = 1;
  },
  ability(t, id, ctx) {
    if (id === 'nullward') ctx.shield(5, 'seconds');
    if (id === 'dusk') { k(t).dusk = 10; ctx.fx({ k: 'flash', col: 'rgba(60,40,120,.35)', life: 0.8 }); }
  },
};
registerGB(kit);
export default kit;
