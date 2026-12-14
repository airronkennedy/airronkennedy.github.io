// Old Halvard, Rust Baron. Kind: fault. Faults run along the track under the
// strongest enemy and Rust it: Rustplate loses its armor (pierce works) for rustDur.
import { S, k, ready, strike, towersNear, abil, pierce, range } from './_lib.js';
const kit = {
  id: 'halvard', kind: 'fault',
  params: { faultLen: 70, faults: 1, ability: '', carrierStun: 0, rustDur: 3, unplate: false, rustAura: 0, rustCarrier: false, resistR: 0, resolve: 0, buffPierce: 0, buffDmg: 0 },
  abilities: {
    worldfault: abil('worldfault', 'World Fault', 60, 'cataclysm-battery', 'The whole track erupts.'),
    anvil: abil('anvil', 'Did Not Outlive the Anvil', 55, 'riven-anvil', 'Nearby towers deal double damage for 8s.'),
  },
  init(t) { k(t).auraT = 0; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t), R = range(t, ctx);
    if (s.buffPierce || s.buffDmg) ctx.buff(towersNear(ctx, t.x, t.y, R, t), { pierce: s.buffPierce, dmg: s.buffDmg }, 0.3, 'halvard-oath:' + t.id);
    if (s.resistR) for (const o of towersNear(ctx, t.x, t.y, s.resistR, t)) ctx.resistDisable(o, s.resolve ? 1 : 0.5);
    if (s.rustAura) { st.auraT -= dt; if (st.auraT <= 0) { st.auraT = 0.5; for (const e of ctx.near(t.x, t.y, s.rustAura)) kit.rust(t, e, ctx); } }
    if (!ready(t, dt, ctx)) return;
    const list = ctx.targets(t, 'strong'); if (!list.length) { st.cd = 0; return; }
    for (let i = 0; i < (s.faults || 1) && i < list.length; i++) kit.fault(t, list[i], ctx);
    t.anim = 1;
  },
  fault(t, e, ctx) {
    const s = S(t), inf = ctx.info(e), half = s.faultLen / 2;
    const hits = ctx.enemies().filter(o => { const io = ctx.info(o); return io.path === inf.path && Math.abs(io.d - inf.d) <= half; }).slice(0, pierce(t, ctx));
    for (const o of hits) { kit.rust(t, o, ctx); strike(t, o, ctx, kit, { extra: 0 }); }
    ctx.fx({ k: 'fault', path: inf.path, d0: inf.d - half, d1: inf.d + half, col: '#c46a2a', life: 0.45 });
  },
  rust(t, e, ctx) { const s = S(t); ctx.status(e, 'rust', s.rustDur, { carrier: s.rustCarrier }); if (s.unplate) ctx.status(e, 'unplate', 0); },
  onHit(t, e, ctx) { const s = S(t), inf = ctx.info(e); if (inf.carrier && s.carrierStun && !inf.boss) ctx.status(e, 'stun', s.carrierStun); },
  // Rust: Rustplate armor is gone, so pierce hits land; rusted carriers take +25% (Last of the Barons).
  modify(e, h, ctx) {
    const r = ctx.statusOf(e, 'rust'); if (!r) return;
    const inf = ctx.info(e);
    if (inf.rustplate) h.pierceOk = true;
    if (r.carrier && inf.carrier) h.mul += 0.25;
  },
  ability(t, id, ctx) {
    const s = S(t);
    if (id === 'worldfault') { for (const e of ctx.enemies()) { const inf = ctx.info(e); kit.rust(t, e, ctx); ctx.damage(e, 80, 'true', { tower: t, kit: 'halvard', tag: 'ability' }); if (inf.alive && !inf.boss) ctx.status(e, 'stun', inf.carrier ? s.carrierStun || 1 : 1); } ctx.fx({ k: 'flash', col: 'rgba(200,110,40,.35)', life: 0.6 }); ctx.shake(14); }
    if (id === 'anvil') ctx.buff(towersNear(ctx, t.x, t.y, range(t, ctx), t).concat([t]), { dmgMul: 1 }, 8, 'halvard-anvil:' + t.id);
  },
};
export default kit;
