// Sister Wenna Varrow, Mendicant (Warden, bells). Data: src/data/towers/bells.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { installMercy } from './_mercy.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// Toll for the Lost: a shockwave every 3s. +1 damage for every 25 lives lost this game (up to +6).
// Towers in her bell range get +10% range (buffR, core support aura).
// P1 Quiet Bell: bigger toll. P2 Mercy: lives and tower buffs. P3 Toll for the Lost: grows from losses.
registerKind('wenna', {
  params: ['lifeGain', 'lostMax', 'lostEvery', 'lostCarrier', 'ward'],
  init(t, ctx) { installMercy(ctx); },
  update(t, dt, ctx) {
    const e = t.eff; if (!ready(t, dt)) return; if (!ctx.targets(t).length) return;
    t.cd = e.rate; t.anim = 1;
    shock(ctx, t.x, t.y, e.range, e.dmg + lostBonus(t, ctx), ctx.src(t), e.pierce, '#ffd27a');
  },
  modDmg(t, b, total, ctx) { return t.eff.lostCarrier && ctx.isCarrier(b) ? total + lostBonus(t, ctx) : total; },
  onRoundEnd(t, ctx) { if (t.eff.lifeGain) ctx.lives(t.eff.lifeGain); },
  drawUnder(t, g, time) { bellAura(g, t, time, '#ffd27a'); },
  draw(t, g, time) { pathGlyph(g, t, time, ['#ffd27a', '#9dff9a', '#c8b0ff']); },
});
function lostBonus(t, ctx) { const e = t.eff; return Math.min(e.lostMax || 6, Math.floor((ctx.G.livesLost || 0) / (e.lostEvery || 25))); }
function bellAura(g, t, time, col) { if (!t.eff || !t.eff.support) return; g.save(); g.globalAlpha = 0.07; g.fillStyle = col; g.beginPath(); g.arc(t.x, t.y, t.eff.range, 0, 7); g.fill(); g.restore(); }
registerAbility('wenna:toll', { name: 'The Shockwave Is Not Small', icon: 'unending-vigil', cd: 90, run(t, a, ctx) {
  const s = ctx.src(t, { noHook: true, dtype: 'true' });
  for (const b of ctx.enemies()) ctx.damage(b, 2000, null, s, true);
  ctx.fx({ k: 'nova', x: t.x, y: t.y, r: 1400, life: 0.9, max: 0.9, col: '#ffe9a8' });
} });
registerAbility('wenna:mercy', { name: 'Mercy', icon: 'golden-bailout', cd: 120, run(t, a, ctx) { ctx.lives(100); ctx.fx({ k: 'text', x: t.x, y: t.y - 40, txt: '+100 lives', col: '#9dff9a', life: 1.4, max: 1.4 }); } });
