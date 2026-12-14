// Nessa Cinderlock, Bolt-Novice (Starcaller). Data: src/data/towers/starcallers.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { installHusk } from './_husk.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// Last Spark: ricocheting bolts. +1 damage in the last 25% of the track, +2 more while below half lives.
// P1 Spent Wick: more ricochets. P2 Last Spark: exit defense. P3 Novice's Drill: fire rate and extra bolts.
const TUNE = { exitAt: 0.75, exitBase: 1, lowLifeBase: 2, exitCarrierAt: 0.6 };
registerKind('nessa', {
  params: ['exitBonus', 'lowLifeBonus', 'exitRange', 'exitCarrier', 'husk'],
  init(t, ctx) { installHusk(ctx); },
  update(t, dt, ctx) {
    const e = t.eff; if (!ready(t, dt)) return;
    const b = e.exitRange ? ctx.targets(t, 'first', { range: e.range * 1.25 })[0] : ctx.target(t); if (!b) return;
    t.cd = e.rate; aim(t, b); fireProj(ctx, t, b, { proj: 'arc', spread: 10 });
  },
  modDmg(t, b, total, ctx) {
    const e = t.eff, p = ctx.progress(b); let add = 0;
    if (p > TUNE.exitAt) add += TUNE.exitBase + (e.exitBonus || 0);
    if (ctx.G.lives < (ctx.G.startLives || 150) / 2) add += TUNE.lowLifeBase + (e.lowLifeBonus || 0);
    if (e.exitCarrier && p > TUNE.exitCarrierAt && ctx.isCarrier(b)) add += e.exitCarrier;
    return total + add;
  },
  draw(t, g, time) { pathGlyph(g, t, time, ['#7fe3ff', '#ffd23a', '#ff9a5a']); },
});
registerAbility('nessa:laststand', { name: 'Last Stand', icon: 'second-wind', cd: 75, run(t, a, ctx) { ctx.G.noLeakUntil = ctx.time + 5; ctx.fx({ k: 'flash', col: 'rgba(255,220,120,.35)', life: 0.6, max: 0.6 }); } });
registerAbility('nessa:rain', { name: 'Bolt Rain', icon: 'hundred-stars', cd: 45, run(t, a, ctx) {
  const s = ctx.src(t, { noHook: true, dtype: 'true' }); const list = ctx.enemies().filter(b => !b.camo || t.eff.camo).sort(() => ctx.rng() - 0.5).slice(0, 60);
  for (const b of list) { ctx.fx({ k: 'rain', x: b.x, y: b.y, life: 0.4, max: 0.4 }); ctx.damage(b, 20, null, s); }
} });
