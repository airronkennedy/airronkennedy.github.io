// Wess Coil, Barrel-Duelist (Warden, bells). Data: src/data/towers/bells.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// EASY TO EDIT: Airron may give Wess a fuller design later. Numbers are in bells.json and in TUNE below.
// Second Barrel: a heavy shot. If it defeats its target, the second barrel fires at once as a chain coil
// (4 jumps). P1 First Barrel: heavier shot. P2 Second Barrel: longer coils, then every shot. P3 Quick Draw.
const TUNE = { coilJumps: 4, coilJump: 120, duelShots: 10, duelMult: 3 };
registerKind('wess', {
  params: ['secondBarrel', 'secondAlways', 'chain'],
  update(t, dt, ctx) {
    const e = t.eff; if (!ready(t, dt)) return;
    const list = ctx.targets(t); if (!list.length) return;
    t.cd = e.rate; aim(t, list[0]);
    for (const b of list.slice(0, e.count || 1)) shoot(t, ctx, b, e.dmg);
  },
  draw(t, g, time) { pathGlyph(g, t, time, ['#ffd27a', '#bfe8ff', '#ff9a5a']); },
});
function shoot(t, ctx, b, dmg) {
  const e = t.eff; ctx.fx({ k: 'tracer', x: t.x, y: t.y - 16, x2: b.x, y2: b.y, life: 0.12, max: 0.12 });
  const bx = b.x, by = b.y, killed = ctx.damage(b, dmg, null, ctx.src(t));
  const storm = (t.storm || 0) > ctx.time;
  if (killed || e.secondAlways || storm) {
    for (let k = 0; k < (storm ? 2 : 1); k++) {
      const start = b.dead ? ctx.nearest(bx, by, TUNE.coilJump, null, !!e.camo) : b; if (!start) return;
      chain(ctx, t, start, TUNE.coilJumps + (e.chain || 0), Math.max(1, Math.ceil(e.dmg / 2)), ctx.src(t, { noHook: true }), { x: bx, y: by, jump: TUNE.coilJump, col: '#ffe08a' });
    }
  }
}
registerAbility('wess:coilstorm', { name: 'Not Only for Luck', icon: 'tempest-sovereign', cd: 50, run(t, a, ctx) { t.storm = ctx.time + 10; } });
registerAbility('wess:duel', { name: 'Duel', icon: 'first-strike', cd: 35, run(t, a, ctx) {
  for (let i = 0; i < TUNE.duelShots; i++) { const b = ctx.targets(t, 'strong', { range: t.eff.range * 1.5 })[0]; if (!b) break; shoot(t, ctx, b, t.eff.dmg * TUNE.duelMult); }
} });
