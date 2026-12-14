// Liris Candleward, Night-Bell (Warden, bells). Data: src/data/towers/bells.json. Package A (Airron Bot).
import { registerKind, registerAbility } from '../../core/registry.js';
import { aim, ready, every, fireProj, shock, boom, chain, addZone, zonesStep, predict } from '../../core/kitlib.js';
import { drawZones, pathGlyph } from '../../render/kits/airron.js';

// EASY TO EDIT: Airron may give Liris a fuller design later. Numbers are in bells.json and in TUNE below.
// Breath: chain light leaps between foes. When a tank or carrier falls in her range she gains a Breath; with
// enough Breaths her next attack chains through 40 foes for triple damage.
// P1 Wrist Bells: longer chains. P2 Measured Toll: every Nth attack hits hard. P3 Deep Breath: Breath bursts.
const TUNE = { jump: 115, breathNeed: 3, breathChain: 40, breathMult: 3, anyFrac: 1 / 20 };
registerKind('liris', {
  params: ['chain', 'tollEvery', 'tollDmg', 'tollStun', 'breathNeed', 'breathAny', 'breathDmg', 'breathCarrier'],
  init(t, ctx) {
    t.breath = 0;
    ctx.on('kill', (b, tw, ctx) => {
      if (!ctx.G.towers.includes(t) || !t.eff || Math.hypot(b.x - t.x, b.y - t.y) > t.eff.range + 20) return;
      const need = t.eff.breathNeed || TUNE.breathNeed;
      if (ctx.isTank(b) || ctx.isCarrier(b)) t.breath = Math.min(need, t.breath + 1);
      else if (t.eff.breathAny) t.breath = Math.min(need, t.breath + TUNE.anyFrac);
    });
  },
  update(t, dt, ctx) {
    const e = t.eff; if (!ready(t, dt)) return; const b = ctx.target(t); if (!b) return;
    t.cd = e.rate; aim(t, b); t.shots = (t.shots || 0) + 1;
    const need = e.breathNeed || TUNE.breathNeed;
    if (t.breath >= need) { t.breath -= need; chain(ctx, t, b, TUNE.breathChain, e.dmg * TUNE.breathMult + (e.breathDmg || 0), ctx.src(t, { breath: true }), { jump: TUNE.jump * 1.3, col: '#fff3b0' }); ctx.fx({ k: 'ring', x: t.x, y: t.y - 10, r: 6, R: 60, life: 0.4, max: 0.4, col: '#fff3b0' }); }
    else if (e.tollEvery && t.shots % e.tollEvery === 0) chain(ctx, t, b, e.chain || 5, e.tollDmg || e.dmg, ctx.src(t, { stun: e.tollStun || 0 }), { jump: TUNE.jump, col: '#ffd27a' });
    else chain(ctx, t, b, e.chain || 5, e.dmg, ctx.src(t), { jump: TUNE.jump });
  },
  modDmg(t, b, total, ctx, src) { return src.breath && t.eff.breathCarrier && ctx.isCarrier(b) ? total + t.eff.breathCarrier : total; },
  draw(t, g, time) {
    pathGlyph(g, t, time, ['#bfe8ff', '#ffd27a', '#fff3b0']);
    const need = (t.eff && t.eff.breathNeed) || TUNE.breathNeed; g.save();
    for (let i = 0; i < need; i++) { const on = t.breath >= i + 1; g.fillStyle = on ? '#fff3b0' : 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(t.x - (need - 1) * 5 + i * 10, t.y + 16, 3, 0, 7); g.fill(); }
    g.restore();
  },
});
registerAbility('liris:breath', { name: 'A Breath She Did Not Have', icon: 'spirit-surge', cd: 40, run(t, a, ctx) { t.breath = t.eff.breathNeed || TUNE.breathNeed; } });
