// Sael, Returning Water. Kind: boomer. Tide shards go out and come back, hitting
// on both passes, and leave a sea-glass mark where they turn.
import { S, k, ready, target, angTo, strike, abil, pierce, range } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'sael', kind: 'boomer',
  params: { returns: true, carrierSlow: 0, glassMark: 1, glassDmg: 1, glassMarks: 2, glassTank: false, glassCarrier: false },
  abilities: { lowtide: abil('lowtide', 'Low Tide', 70, 'time-stop', 'All enemies frozen for 3s.') },
  init(t) { k(t).glass = []; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    for (const gm of st.glass) {
      gm.life -= dt;
      for (const e of ctx.near(gm.x, gm.y, 14)) {
        if (gm.left <= 0 || gm.seen.has(e)) continue; const inf = ctx.info(e);
        if (inf.carrier && !s.glassCarrier) continue; if (inf.veiled && !s.camo) continue;
        gm.seen.add(e); gm.left--; ctx.damage(e, s.glassDmg + (s.glassTank && inf.tank ? 3 : 0), s.glassTank ? 'true' : s.dtype, { tower: t, kit: 'sael', tag: 'glass' });
      }
    }
    st.glass = st.glass.filter(g => g.life > 0 && g.left > 0);
    if (!ready(t, dt, ctx)) return;
    const e = target(t, ctx); if (!e) { st.cd = 0; return; }
    const a0 = angTo(t, e), n = s.count || 1, R = range(t, ctx);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * 0.35;
      ctx.project(t, null, { ang: a, speed: 380, pierce: pierce(t, ctx), life: (R / 380) * 2, boomer: true, look: 'shard', col: '#8fe3ff', hit: o => strike(t, o, ctx, kit),
        turn: (p) => kit.leaveGlass(t, p.x, p.y) });
    }
    t.anim = 1;
  },
  leaveGlass(t, x, y) { const s = S(t), st = k(t); st.glass.push({ x, y, life: 6, left: s.glassMark, seen: new Set() }); while (st.glass.length > s.glassMarks) st.glass.shift(); },
  onHit(t, e, ctx) { const s = S(t), inf = ctx.info(e); if (inf.carrier && s.carrierSlow && inf.alive) ctx.status(e, 'slow', 1.5, { amt: s.carrierSlow, carrier: true }); },
  ability(t, id, ctx) {
    if (id !== 'lowtide') return;
    for (const e of ctx.enemies()) { const inf = ctx.info(e); if (inf.carrier) ctx.status(e, 'stun', inf.boss ? 1 : 3); else ctx.status(e, 'freeze', 3); }
    ctx.fx({ k: 'flash', col: 'rgba(150,220,255,.45)', life: 0.6 });
  },
};
registerGB(kit);
export default kit;
