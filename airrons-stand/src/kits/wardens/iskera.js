// Iskera Dene, Bell-Sister (Warden, bells). Data: src/data/towers/bells.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { installMercy } from './_mercy.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// Wet Bell Tells the Truth: her frost bell strips Veiled from every foe it reaches, for good. +1 damage when
// she stands near water (Saltglass Fen counts as wet). P1 strips more properties, P2 rain slows and freezes,
// P3 buffs nearby towers and gives lives.
const TUNE = { wetRange: 170 };
registerKind('iskera', {
  params: ['unveilCarrier', 'lifeGain', 'ward'],
  init(t, ctx) { installMercy(ctx); const m = ctx.G.map; t.wet = m.id === 'pond' || (m.obstacles || []).some(o => (o.k === 'water' || o.k === 'canal' || o.k === 'river') && o.c && Math.hypot(o.c[0] - t.x, o.c[1] - t.y) < TUNE.wetRange + o.c[2]); },
  update(t, dt, ctx) {
    const e = t.eff; if (!ready(t, dt)) return;
    const near = ctx.inRadius(t.x, t.y, e.range, true); if (!near.length) return;
    t.cd = e.rate; t.anim = 1;
    for (const b of near) {
      if (e.unveil) ctx.status(b, 'unveil', 0, { carriers: !!e.unveilCarrier });
      if (e.unplate) ctx.status(b, 'unplate', 0);
      if (e.unregrow) ctx.status(b, 'unregrow', 0);
      if (ctx.isCarrier(b)) { if (e.carrierSlow) ctx.status(b, 'slow', e.slowDur || 2, { amt: e.carrierSlow, carriers: true }); }
      else { if (e.slow) ctx.status(b, 'slow', e.slowDur || 2, { amt: e.slow }); if (e.freeze) ctx.status(b, 'freeze', e.freeze); }
    }
    shock(ctx, t.x, t.y, e.range, e.dmg + (t.wet ? 1 : 0), ctx.src(t, { slow: 0, freeze: 0 }), e.pierce, '#9fe3ff', true);
  },
  onRoundEnd(t, ctx) { if (t.eff.lifeGain) ctx.lives(t.eff.lifeGain); },
  draw(t, g, time) { pathGlyph(g, t, time, ['#9fe3ff', '#6fb0ff', '#9dff9a']); },
});
registerAbility('iskera:truth', { name: 'Nothing Hidden', icon: 'open-eye-sermon', cd: 60, run(t, a, ctx) {
  for (const b of ctx.enemies()) { ctx.status(b, 'unveil', 0, { carriers: true }); ctx.status(b, 'unplate', 0, { carriers: true }); ctx.status(b, 'unregrow', 0); }
  ctx.fx({ k: 'flash', col: 'rgba(200,240,255,.45)', life: 0.6, max: 0.6 });
} });
registerAbility('iskera:rain', { name: 'Downpour', icon: 'sovereign-tempest', cd: 60, run(t, a, ctx) {
  for (const b of ctx.enemies()) { if (ctx.isCarrier(b)) ctx.status(b, 'slow', 8, { amt: t.eff.carrierSlow || 0.3, carriers: true }); else { ctx.status(b, 'slow', 8, { amt: 0.5 }); ctx.status(b, 'freeze', 1); } }
  ctx.fx({ k: 'flash', col: 'rgba(120,180,255,.35)', life: 0.8, max: 0.8 });
} });
