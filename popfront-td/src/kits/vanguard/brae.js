// Brae, Moving Plate. Kind: patrol (engine-facing, registry only).
// Brae walks back and forth along a rail laid on the track near where he is placed.
import { S, k, ready, strike, splash, towersNear, abil, pierce, range } from './_lib.js';
import { registerGB } from './_gb.js';
const kit = {
  id: 'brae', kind: 'patrol',
  params: { patrolLen: 120, moveSpeed: 60, charge: 0, patrolAnywhere: false, stunCarrier: 0, forgeBuff: 0, forgeReveal: false, forgePierce: 0, forgeDmg: 0 },
  abilities: { charge: abil('charge', 'The Walking Anvil', 45, 'sword-charge', 'Crashes along the whole rail for 3000.') },
  init(t, ctx) { const st = k(t); if (!st.home) st.home = { x: t.x, y: t.y }; kit.layRail(t, ctx); },
  layRail(t, ctx) {
    const s = S(t), st = k(t), p = ctx.trackNear(st.home.x, st.home.y), len = ctx.trackLen(p.path);
    const L = s.patrolAnywhere ? len : Math.min(len, s.patrolLen);
    let d0 = p.d - L / 2, d1 = p.d + L / 2; if (d0 < 0) { d1 -= d0; d0 = 0; } if (d1 > len) { d0 -= d1 - len; d1 = len; } d0 = Math.max(0, d0);
    st.rail = { path: p.path, d0, d1 }; st.pos = st.pos == null ? p.d : Math.min(d1, Math.max(d0, st.pos)); st.dir = st.dir || 1; st.railKey = L;
    kit.place(t, ctx);
  },
  place(t, ctx) { const st = k(t), q = ctx.trackAt(st.rail.path, st.pos); t.x = q.x; t.y = q.y; t.face = Math.cos(q.ang) * st.dir >= 0 ? 1 : -1; },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    const want = s.patrolAnywhere ? ctx.trackLen(st.rail.path) : s.patrolLen; if (want !== st.railKey) kit.layRail(t, ctx);
    st.pos += st.dir * s.moveSpeed * dt;
    if (st.pos >= st.rail.d1) { st.pos = st.rail.d1; st.dir = -1; } else if (st.pos <= st.rail.d0) { st.pos = st.rail.d0; st.dir = 1; }
    kit.place(t, ctx);
    if (s.charge) for (const e of ctx.near(t.x, t.y, 18)) { const inf = ctx.info(e); if (inf.carrier || (e.kBraeT || 0) > ctx.time) continue; e.kBraeT = ctx.time + 0.8; ctx.push(e, 12); }
    if (s.forgeBuff) ctx.buff(towersNear(ctx, t.x, t.y, 60, t), { atk: s.forgeBuff, pierce: s.forgePierce, dmg: s.forgeDmg }, 5, 'brae-forge:' + t.id);
    if (s.forgeReveal) for (const e of ctx.near(t.x, t.y, 80)) ctx.status(e, 'unveil', 0);
    if (!ready(t, dt, ctx)) return;
    const list = ctx.targets(t, 'close'); if (!list.length) { st.cd = 0; return; }
    for (const e of list.slice(0, pierce(t, ctx))) { strike(t, e, ctx, kit); if (s.splash) splash(t, e.x, e.y, s.splash, ctx, kit, e, { skipHook: true }); }
    ctx.fx({ k: 'boom', x: list[0].x, y: list[0].y, r: Math.max(18, s.splash || 0), col: '#ffcf6a', life: 0.25 }); t.anim = 1;
  },
  onHit(t, e, ctx) { const s = S(t), inf = ctx.info(e); if (inf.carrier && s.stunCarrier && inf.alive && !inf.boss) ctx.status(e, 'stun', s.stunCarrier); },
  ability(t, id, ctx) {
    if (id !== 'charge') return; const st = k(t), r = st.rail;
    for (const e of ctx.enemies()) { const inf = ctx.info(e); if (inf.path === r.path && inf.d >= r.d0 - 20 && inf.d <= r.d1 + 20) ctx.damage(e, 3000, 'true', { tower: t, kit: 'brae', tag: 'ability' }); }
    ctx.fx({ k: 'fault', path: r.path, d0: r.d0, d1: r.d1, col: '#ffcf6a', life: 0.6 }); ctx.shake(10);
  },
};
registerGB(kit);
export default kit;
