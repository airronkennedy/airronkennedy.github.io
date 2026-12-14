// Vessa Nyxil, Star-Abbess (Starcaller). Data: src/data/towers/starcallers.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { installHusk } from './_husk.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// Star-Flecks: calls a meteor on the biggest group in range. Impacts leave star-flecks that slow 30% for 2s.
// Her blast is 20% wider than its listed splash. P1 wider meteors, P2 slows and stuns, P3 more meteors.
const TUNE = { wider: 1.2, fleckSlow: 0.3, fleckDur: 2 };
registerKind('vessa', {
  params: ['pull', 'fleckSlow', 'fleckDur', 'fleckStun', 'fleckCarrier', 'husk'],
  init(t, ctx) { installHusk(ctx); },
  update(t, dt, ctx) {
    const e = t.eff; zonesStep(ctx, t, dt);
    if (!ready(t, dt)) return;
    const r = (e.splash || 45) * TUNE.wider, used = [];
    for (let i = 0; i < (e.count || 1); i++) {
      const list = ctx.targets(t, 'first', {}).filter(b => used.every(u => Math.hypot(u.x - b.x, u.y - b.y) > r));
      let best = null, bn = 0; for (const a of list.slice(0, 40)) { let n = 0; for (const b of list) if (Math.hypot(b.x - a.x, b.y - a.y) < r) n++; if (n > bn) { bn = n; best = a; } }
      if (!best) break; used.push(best);
    }
    if (!used.length) return;
    t.cd = e.rate; t.anim = 1;
    for (const c of used) impact(t, ctx, c.x, c.y, r, e.dmg, e.pierce);
  },
  drawUnder(t, g, time) { drawZones(g, t, time); },
  draw(t, g, time) { pathGlyph(g, t, time, ['#fff0b0', '#9fd8ff', '#c8b0ff']); },
});
function impact(t, ctx, x, y, r, dmg, pierce) {
  const e = t.eff, slow = e.fleckSlow || TUNE.fleckSlow, dur = e.fleckDur || TUNE.fleckDur;
  ctx.fx({ k: 'meteor', x, y, r, life: 0.5, max: 0.5 });
  const hit = boom(ctx, x, y, r, dmg, ctx.src(t), pierce, '#ffe6a8');
  for (const b of hit) {
    if (ctx.isCarrier(b)) { if (e.fleckCarrier) ctx.status(b, 'slow', dur, { amt: e.fleckCarrier, carriers: true }); }
    else { ctx.status(b, 'slow', dur, { amt: slow }); if (e.fleckStun) ctx.status(b, 'stun', e.fleckStun); if (e.pull) ctx.status(b, 'knock', 0, { amt: e.pull * 0.5 }); }
  }
  addZone(t, { x, y, r: r * 0.8, life: dur, every: 0.25, look: 'fleck', fn: (z, ctx) => { for (const b of ctx.inRadius(z.x, z.y, z.r, true)) if (!ctx.isCarrier(b)) ctx.status(b, 'slow', 0.3, { amt: slow }); else if (e.fleckCarrier) ctx.status(b, 'slow', 0.3, { amt: e.fleckCarrier, carriers: true }); } });
}
registerAbility('vessa:mire', { name: 'Star Mire', icon: 'mire-cataclysm', cd: 60, run(t, a, ctx) {
  for (const b of ctx.enemies()) ctx.status(b, 'slow', 8, ctx.isCarrier(b) ? { amt: t.eff.fleckCarrier || 0.3, carriers: true } : { amt: 0.5 });
  ctx.fx({ k: 'flash', col: 'rgba(160,200,255,.35)', life: 0.6, max: 0.6 });
} });
registerAbility('vessa:starrain', { name: 'Abbess of Stars', icon: 'collapsing-firmament', cd: 70, run(t, a, ctx) {
  const list = ctx.enemies();
  for (let i = 0; i < 60 && list.length; i++) { const b = list[Math.floor(ctx.rng() * list.length)]; impact(t, ctx, b.x, b.y, 50, 6 + t.eff.dmg * 2, 40); }
} });
