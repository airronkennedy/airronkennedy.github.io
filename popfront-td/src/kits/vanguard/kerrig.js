// Kerrig Salt, Shoal-Duelist. Kind: ring (wave after Tide Partner T3).
// Salt: the next hit from any tower bursts one Salt stack for +saltDmg.
import { S, k, ready, strike, abil, pierce, range, TAU } from './_lib.js';
import { registerGB } from './_gb.js';
const kit = {
  id: 'kerrig', kind: 'ring', kinds: ['ring', 'wave'],
  params: { saltDmg: 1, saltStack: 1, saltCarrier: false, saltSpread: false, carrierKnock: 0 },
  abilities: {
    riptide: abil('riptide', 'Riptide Duel', 60, 'tempest-sovereign', 'A huge wave pushes everything back to the last bend.'),
    tempest: abil('tempest', 'Shoal Tempest', 40, 'tempest-diadem', '3x speed and +3 damage for 6s.'),
  },
  init(t) { k(t).tempest = 0; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    st.tempest = Math.max(0, st.tempest - dt);
    if (st.wave) { kit.waveStep(t, dt, ctx); }
    if (!ready(t, dt, ctx, st.tempest > 0 ? 3 : 1)) return;
    if (!ctx.targets(t, 'first').length) { st.cd = 0; return; }
    const extra = st.tempest > 0 ? 3 : 0;
    if (s.kind === 'wave') { st.wave = { r: 10, hit: new Set(), left: pierce(t, ctx), extra }; t.anim = 1; return; }
    const n = s.count || 8;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + (ctx.time * 0.7) % TAU;
      ctx.project(t, null, { ang: a, speed: 520, pierce: pierce(t, ctx), life: range(t, ctx) / 520, look: 'blade', col: '#dff4ff', hit: o => strike(t, o, ctx, kit, { extra }) });
    }
    t.anim = 1;
  },
  waveStep(t, dt, ctx) {
    const st = k(t), w = st.wave, R = range(t, ctx);
    w.r += 420 * dt;
    for (const e of ctx.near(t.x, t.y, w.r)) { if (w.hit.has(e) || w.left <= 0) continue; if (!ctx.info(e).alive) continue; if (ctx.info(e).veiled && !S(t).camo) continue; w.hit.add(e); w.left--; strike(t, e, ctx, kit, { extra: w.extra }); }
    ctx.fx({ k: 'ring', x: t.x, y: t.y, r: Math.max(4, w.r - 12), R: w.r, col: '#8fd8ff', life: 0.08 });
    if (w.r >= R) st.wave = null;
  },
  onHit(t, e, ctx) {
    const s = S(t), inf = ctx.info(e);
    if (!inf.alive) return;
    if (s.carrierKnock && inf.carrier && !inf.boss) ctx.push(e, s.carrierKnock);
    if (inf.carrier && !s.saltCarrier) return;
    const cur = ctx.statusOf(e, 'salt'); const n = Math.min(s.saltStack, (cur ? cur.n : 0) + 1);
    ctx.status(e, 'salt', 6, { n, dmg: s.saltDmg, spread: s.saltSpread, carrier: s.saltCarrier });
  },
  // Global hit modifier: burst one Salt stack on the next hit from any tower.
  modify(e, h, ctx) {
    const sl = ctx.statusOf(e, 'salt'); if (!sl || sl.n <= 0) return;
    h.add += sl.dmg; sl.n--; if (sl.n <= 0) ctx.clearStatus(e, 'salt');
    ctx.fx({ k: 'spark', x: e.x, y: e.y - 6, col: '#ffffff', life: 0.25 });
    if (sl.spread) for (const o of ctx.near(e.x, e.y, 40)) { if (o === e) continue; const io = ctx.info(o); if (io.carrier && !sl.carrier) continue; if (!ctx.statusOf(o, 'salt')) ctx.status(o, 'salt', 6, { n: 1, dmg: sl.dmg, spread: false, carrier: sl.carrier }); }
  },
  ability(t, id, ctx) {
    if (id === 'tempest') k(t).tempest = 6;
    if (id === 'riptide') { for (const e of ctx.enemies()) { const inf = ctx.info(e); if (inf.boss) continue; ctx.setD(e, ctx.lastBend(inf.path, inf.d)); } ctx.fx({ k: 'flash', col: 'rgba(120,200,255,.35)', life: 0.6 }); }
  },
};
registerGB(kit);
export default kit;
