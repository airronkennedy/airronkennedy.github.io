// Orrin, Sunken Observatory. Kind: orbit. Sigils orbit and fire seeking needles.
// Attack speed ramps +2%/s during a round up to rampMax, then resets.
import { S, k, strike, abil, pierce, range, TAU } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'orrin', kind: 'orbit',
  params: { sigils: 2, rampMax: 0.4, globalLane: false, unveil: false },
  abilities: {
    constellation: abil('constellation', 'Constellation', 45, 'hundred-stars', '30 star needles at 30 enemies.'),
    constellation2: abil('constellation2', 'Observatory Rises', 45, 'collapsing-firmament', '50 star needles at 50 enemies, 40 damage each.'),
    skymoved: abil('skymoved', 'Sky Moved', 90, 'solar-cataclysm', 'Every enemy on screen takes 1500.'),
  },
  init(t) { const st = k(t); st.ramp = 0; st.sig = []; },
  sigilPos(t, i, n, time) { const a = time * 1.6 + i * TAU / n; return { x: t.x + Math.cos(a) * 34, y: t.y - 24 + Math.sin(a) * 14 }; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t), n = s.sigils;
    if (ctx.running) st.ramp = Math.min(s.rampMax, st.ramp + 0.02 * dt);
    while (st.sig.length < n) st.sig.push((st.sig.length / n) * s.rate);
    st.sig.length = n;
    const R = s.globalLane ? 9999 : range(t, ctx);
    const list = ctx.targets(t, 'first', { range: R }); if (!list.length) return;
    for (let i = 0; i < n; i++) {
      st.sig[i] -= dt * (1 + st.ramp) * (1 + (ctx.buffsOf ? ctx.buffsOf(t).atk || 0 : 0));
      if (st.sig[i] > 0) continue; st.sig[i] += s.rate;
      const p = kit.sigilPos(t, i, n, ctx.time), e = list[i % list.length];
      ctx.project(t, e, { x: p.x, y: p.y, speed: 560, pierce: pierce(t, ctx), life: 2.5, seek: true, look: 'needle', col: '#b9a8ff', hit: o => strike(t, o, ctx, kit) });
    }
  },
  onHit(t, e, ctx) { if (S(t).unveil) ctx.status(e, 'unveil', 0); },
  onRoundEnd(t) { k(t).ramp = 0; },
  ability(t, id, ctx) {
    const s = S(t);
    if (id === 'constellation' || id === 'constellation2') {
      const n = id === 'constellation' ? 30 : 50, dmg = id === 'constellation' ? 10 : 40;
      const list = ctx.enemies().slice().sort((a, b) => ctx.info(b).rank - ctx.info(a).rank).slice(0, n);
      for (const e of list) { ctx.fx({ k: 'star', x: e.x, y: e.y, col: '#b9a8ff', life: 0.5 }); ctx.damage(e, dmg + (ctx.info(e).tank ? s.tank || 0 : 0), 'true', { tower: t, kit: 'orrin', tag: 'ability' }); }
    }
    if (id === 'skymoved') { for (const e of ctx.enemies()) ctx.damage(e, 1500, 'true', { tower: t, kit: 'orrin', tag: 'ability' }); ctx.fx({ k: 'flash', col: 'rgba(185,168,255,.45)', life: 0.8 }); }
  },
};
registerGB(kit);
export default kit;
