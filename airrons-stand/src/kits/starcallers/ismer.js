// Ismer Kaal, Exiled Chronicler (Starcaller). Data: src/data/towers/starcallers.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { installHusk } from './_husk.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// Read Tomorrow: seeking bolts that never miss, +10% vs carriers and bosses (carrierPct, core).
// P1 Branching Hours: bolts branch on hit. P2 Smouldering Codex: burn and burning pages on the track.
// P3 Tomorrow's Draft: Veiled sight, then predictive strikes on the lead enemy.
const TUNE = { pageEvery: 6, pageR: 26, pageLife: 6, strikeEvery: 5, strikeR: 50 };
registerKind('ismer', {
  params: ['branch', 'branchDmg', 'page', 'pageDmg', 'pageCarrier', 'strike', 'husk'],
  init(t, ctx) { installHusk(ctx); },
  update(t, dt, ctx) {
    const e = t.eff; zonesStep(ctx, t, dt);
    if (ready(t, dt)) { const b = ctx.target(t); if (b) { t.cd = e.rate; aim(t, b); fireProj(ctx, t, b, { proj: 'orb', seek: true, hom: 40, life: 1.4 }); } }
    if (e.page && every(t, 'page', TUNE.pageEvery, dt, 1) && ctx.enemies().length) {
      const pts = ctx.trackPoints(t, e.range);
      for (let i = 0; i < e.page && pts.length; i++) { const p = pts[Math.floor(ctx.rng() * pts.length)]; dropPage(t, ctx, p.x, p.y, TUNE.pageLife, e.pageDmg || 2); }
    }
    if (e.strike && every(t, 'strike', TUNE.strikeEvery, dt, 1.5)) {
      const lead = ctx.targets(t, 'first', { range: 2000 });
      for (let i = 0; i < e.strike && i < Math.max(1, lead.length); i++) {
        const b = lead[i % lead.length]; if (!b) break; const q = predict(ctx, b, 0.25);
        ctx.fx({ k: 'bolt', x: q.x, y: -20, x2: q.x, y2: q.y, life: 0.35, max: 0.35, col: '#ffd27a' });
        boom(ctx, q.x, q.y, TUNE.strikeR, 4 + e.dmg * 2, ctx.src(t, { noHook: true }), 30, '#ffd27a');
      }
    }
  },
  onHit(t, b, ctx, info) {
    const e = t.eff; if (!e.branch || !info.proj || info.proj.branchKid) return;
    const seen = new Set(info.proj.hitSet); seen.add(b.id);
    for (let i = 0; i < e.branch; i++) {
      const nb = ctx.nearest(b.x, b.y, 140, seen, !!e.camo); if (!nb) break; seen.add(nb.id);
      const p = ctx.project(t, nb, { x: b.x, y: b.y, noHook: true, dmg: e.branchDmg ? e.dmg : 1, pierce: 1, seek: true, hom: 40, life: 0.6, proj: 'orb', burn: e.burn });
      if (p) p.branchKid = true;
    }
  },
  drawUnder(t, g, time) { drawZones(g, t, time); },
  draw(t, g, time) { pathGlyph(g, t, time, ['#ffb35a', '#ff6a2a', '#9fd8ff']); },
});
function dropPage(t, ctx, x, y, life, dmg) {
  addZone(t, { x, y, r: TUNE.pageR, life, every: 0.4, look: 'page', fn: (z, ctx) => {
    const e = t.eff, s = ctx.src(t, { noHook: true, dtype: 'flame', burn: 0 });
    for (const en of ctx.inRadius(z.x, z.y, z.r, true)) { if (!e.pageCarrier && ctx.isCarrier(en)) continue; ctx.damage(en, dmg, null, s); }
  } });
}
registerAbility('ismer:firestorm', { name: 'The Ninth Spire Burns', icon: 'sunforged-requiem', cd: 60, run(t, a, ctx) {
  ctx.paths().forEach((p, pi) => { for (let d = 30; d < p.length; d += 50) { const q = ctx.posAt(pi, d); dropPage(t, ctx, q[0], q[1], 8, (t.eff.pageDmg || 2) * 2); } });
  ctx.fx({ k: 'flash', col: 'rgba(255,120,40,.35)', life: 0.6, max: 0.6 });
} });
registerAbility('ismer:rewrite', { name: 'Rewrite', icon: 'time-stop', cd: 70, run(t, a, ctx) {
  for (const b of ctx.enemies()) { if (ctx.isBoss(b)) continue; b.d = Math.max(0, b.d - ctx.def(b).speed * 72 * 3); }
  ctx.fx({ k: 'flash', col: 'rgba(160,200,255,.45)', life: 0.7, max: 0.7 });
} });
