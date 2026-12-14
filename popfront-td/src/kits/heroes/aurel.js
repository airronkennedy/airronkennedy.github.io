// Ser Aurel Hask (hero). Kind: chainspark. Hymn: towers in range +1.5% damage per level.
import { S, k, ready, target, towersNear, abil, range } from '../vanguard/_lib.js';
import { chain } from './chainspark.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'aurel', kind: 'chainspark', hero: true,
  params: { jumps: 4, hymn: 0.015, hymnGlobal: false },
  abilities: {
    embershield: abil('embershield', 'Ember Shield', 45, 'ember-aegis', 'Blocks the next 5 leaks.'),
    deadstar: abil('deadstar', 'Dead Star Storm', 60, 'starfall', 'Lightning hits 100 enemies for 40.'),
  },
  init() {},
  update(t, dt, ctx) {
    const s = S(t), lv = t.lvl || 1;
    const list = s.hymnGlobal ? ctx.towers().filter(o => o !== t) : towersNear(ctx, t.x, t.y, range(t, ctx), t);
    ctx.buff(list, { dmgMul: s.hymn * lv }, 0.3, 'aurel-hymn');
    if (!ready(t, dt, ctx)) return;
    const e = target(t, ctx); if (!e) { k(t).cd = 0; return; }
    chain(t, e, ctx, kit, s.jumps, '#ffe9a8'); t.anim = 1;
  },
  ability(t, id, ctx) {
    if (id === 'embershield') ctx.shield(5, 'leaks');
    if (id === 'deadstar') { const list = ctx.enemies().slice(0, 100); for (const e of list) { ctx.fx({ k: 'bolt', x: e.x, y: e.y, col: '#ffe9a8', life: 0.3 }); ctx.damage(e, 40, 'star', { tower: t, kit: 'aurel', tag: 'ability' }); } }
  },
};
registerGB(kit);
export default kit;
