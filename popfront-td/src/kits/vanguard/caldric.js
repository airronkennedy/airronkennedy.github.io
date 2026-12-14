// Ser Caldric Morn, Gate Knight. Kind: gate (engine-facing, registry only).
// The gate sits on the nearest track point. Held enemies press on it; it absorbs
// gateHp layers (each held enemy pushes its layer count per second), breaks,
// and rebuilds after gateRebuild seconds.
import { S, k, ready, strike, abil, pierce } from './_lib.js';
import { registerGB } from './_gb.js';
const kit = {
  id: 'caldric', kind: 'gate',
  params: { gateHp: 20, gateRebuild: 6, gateCarrier: 0, gateBoss: 0, roundDmg: 0, gateBurn: 0, burnCarrier: false },
  abilities: { shut: abil('shut', 'The Gate Stays Shut', 50, 'sunken-nave', 'The gate holds everything for 5s.') },
  init(t, ctx) {
    const st = k(t); st.rounds = st.rounds || 0;
    const p = ctx.trackNear(t.x, t.y); st.gate = { path: p.path, d: p.d, x: p.x, y: p.y, ang: p.ang };
    st.hp = S(t).gateHp; st.down = 0; st.held = new Map(); st.shut = 0;
  },
  holds(t, e, ctx) {
    const s = S(t), st = k(t), inf = ctx.info(e);
    if (st.shut > 0) return true;
    if (inf.boss) return s.gateBoss > 0 && (st.held.get(e) || 0) < s.gateBoss;
    if (inf.carrier) return s.gateCarrier > 0 && (st.held.get(e) || 0) < s.gateCarrier;
    return true;
  },
  update(t, dt, ctx) {
    const s = S(t), st = k(t), g = st.gate;
    st.shut = Math.max(0, st.shut - dt);
    if (st.down > 0) { st.down -= dt; if (st.down <= 0) { st.hp = s.gateHp; st.held.clear(); ctx.fx({ k: 'text', x: g.x, y: g.y - 30, txt: 'Gate rebuilt', col: '#ffcf6a', life: 1 }); } }
    st.heldNow = [];
    if (st.down <= 0) {
      for (const e of ctx.enemies()) {
        const inf = ctx.info(e); if (inf.path !== g.path) continue;
        if (inf.d < g.d - 2 || inf.d > g.d + 14) continue;
        if (!kit.holds(t, e, ctx)) continue;
        ctx.setD(e, Math.min(inf.d, g.d)); ctx.status(e, 'hold', 0.1);
        st.held.set(e, (st.held.get(e) || 0) + dt); st.heldNow.push(e);
        if (st.shut <= 0) st.hp -= (inf.layers || 1) * dt;
        if (s.gateBurn && (!inf.carrier || s.burnCarrier)) { e.kGateAcc = (e.kGateAcc || 0) + s.gateBurn * dt; if (e.kGateAcc >= 1) { const n = Math.floor(e.kGateAcc); e.kGateAcc -= n; ctx.damage(e, n, 'flame', { tower: t, kit: 'caldric', tag: 'gateburn' }); } }
      }
      if (st.hp <= 0) { st.down = s.gateRebuild; st.hp = 0; ctx.fx({ k: 'boom', x: g.x, y: g.y, r: 40, col: '#ff9a3a', life: 0.4 }); }
    }
    if (!ready(t, dt, ctx)) return;
    let list = st.heldNow.length ? st.heldNow.slice() : ctx.targets(t, 'first');
    if (!list.length) { st.cd = 0; return; }
    const mul = 1 + Math.min(s.roundDmg >= 0.03 ? 0.9 : 0.45, s.roundDmg * st.rounds);
    for (const e of list.slice(0, pierce(t, ctx))) strike(t, e, ctx, kit, { mul });
    ctx.fx({ k: 'slash', x: list[0].x, y: list[0].y, col: s.dtype === 'flame' ? '#ff8a3a' : '#f2ecdc', life: 0.18 }); t.anim = 1;
  },
  onRoundEnd(t) { k(t).rounds = (k(t).rounds || 0) + 1; },
  ability(t, id) { if (id === 'shut') { const st = k(t); st.shut = 5; st.down = 0; st.hp = Math.max(st.hp, 1); } },
};
registerGB(kit);
export default kit;
