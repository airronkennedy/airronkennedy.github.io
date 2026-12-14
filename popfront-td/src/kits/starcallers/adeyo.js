// Abbess Adeyo Venn, Null Abbess (Starcaller). Data: src/data/towers/starcallers.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// Widening Silence: a silence zone around her. Foes inside take damage 4 times a second. The zone grows 5% each
// second it holds a foe (up to 1.25x, more with path 1) and shrinks back when empty.
// P1 bigger room, P2 falling stars on the densest group, P3 rests that stop everything in the zone.
const TUNE = { grow: 0.05, shrink: 0.12, baseMax: 1.25, starEvery: 4, starR: 46, restEvery: 8 };
const R = (t) => t.eff.range * (t.zs || 1);
registerKind('adeyo', {
  params: ['zoneGrow', 'zoneMax', 'zoneSlow', 'star', 'starPull', 'restStun', 'restCarrier'],
  update(t, dt, ctx) {
    const e = t.eff; t.zs = t.zs || 1;
    const inside = ctx.inRadius(t.x, t.y, R(t), !!e.camo);
    const max = TUNE.baseMax + (e.zoneMax || 0);
    t.zs = inside.length ? Math.min(max, t.zs * (1 + TUNE.grow * dt)) : Math.max(1, t.zs - TUNE.shrink * dt);
    if (ready(t, dt)) {
      t.cd = e.rate; let n = e.pierce; const s = ctx.src(t);
      for (const b of inside) { if (n-- <= 0) break; ctx.damage(b, e.dmg, null, s); if (e.zoneSlow) ctx.status(b, 'slow', 0.4, { amt: e.zoneSlow }); }
    }
    if (e.star && every(t, 'star', TUNE.starEvery, dt, 1)) {
      const used = [];
      for (let i = 0; i < e.star; i++) {
        const list = ctx.targets(t, 'strong', { range: R(t) * 1.6 }).filter(b => used.every(u => Math.hypot(u.x - b.x, u.y - b.y) > TUNE.starR));
        const c = list[0]; if (!c) break; used.push(c);
        ctx.fx({ k: 'meteor', x: c.x, y: c.y, r: TUNE.starR, life: 0.5, max: 0.5 });
        const hit = boom(ctx, c.x, c.y, TUNE.starR, 3 + e.dmg * 3, ctx.src(t, { noHook: true }), 40, '#c8b0ff');
        if (e.starPull) for (const b of hit) ctx.status(b, 'knock', 0, { amt: 14 });
      }
    }
    if (e.restStun && every(t, 'rest', TUNE.restEvery, dt, 2) && inside.length) {
      for (const b of inside) ctx.status(b, e.restCarrier ? 'hold' : 'stun', e.restStun, { carriers: !!e.restCarrier });
      ctx.fx({ k: 'nova', x: t.x, y: t.y, r: R(t), life: 0.4, max: 0.4, col: '#e6dcff' });
    }
  },
  drawUnder(t, g, time) {
    const r = R(t); g.save(); g.globalAlpha = 0.16 + 0.05 * Math.sin(time * 2); g.fillStyle = '#5a3aa0'; g.beginPath(); g.arc(t.x, t.y, r, 0, 7); g.fill();
    g.globalAlpha = 0.5; g.strokeStyle = '#c8b0ff'; g.lineWidth = 2; g.setLineDash([6, 8]); g.lineDashOffset = -time * 20; g.beginPath(); g.arc(t.x, t.y, r, 0, 7); g.stroke(); g.restore();
  },
  draw(t, g, time) { pathGlyph(g, t, time, ['#c8b0ff', '#fff0b0', '#e6dcff']); },
});
registerAbility('adeyo:firmament', { name: 'Collapsing Firmament', icon: 'collapsing-firmament', cd: 75, run(t, a, ctx) {
  const s = ctx.src(t, { noHook: true, dtype: 'true' }); const list = ctx.enemies();
  for (let i = 0; i < 40 && list.length; i++) { const b = list[Math.floor(ctx.rng() * list.length)]; boom(ctx, b.x, b.y, 60, 150, s, 999, '#8a6aff'); }
  ctx.fx({ k: 'flash', col: 'rgba(40,20,90,.45)', life: 0.7, max: 0.7 });
} });
registerAbility('adeyo:silence', { name: 'Silence', icon: 'time-stop', cd: 90, run(t, a, ctx) {
  for (const b of ctx.enemies()) ctx.status(b, 'hold', 4, { carriers: true });
  ctx.fx({ k: 'flash', col: 'rgba(230,220,255,.5)', life: 0.8, max: 0.8 });
} });
