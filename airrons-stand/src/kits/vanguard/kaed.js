// Kaed Bramble, Thorn-Ward. Kind: proj. Thorn-spears plus track hedges that apply Thorned.
import { S, k, ready, target, angTo, strike, abil, pierce, range } from './_lib.js';
import { registerGB } from './_gb.js';
const kit = {
  id: 'kaed', kind: 'proj',
  params: { hedgePierce: 10, hedges: 1, hedgeDmg: 0, hedgeSlow: 0, hedgeTank: false, hedgeCarrier: 0, thornBonus: 1 },
  abilities: { storm: abil('storm', 'Thorn Storm', 45, 'uncounted-needles', '4x attack speed for 8s.') },
  init(t, ctx) { const st = k(t); st.storm = 0; kit.layHedges(t, ctx); },
  layHedges(t, ctx) {
    const s = S(t), st = k(t), n = s.hedges || 1;
    const pts = ctx.trackPoints(t.x, t.y, range(t, ctx) * 0.9);
    const old = st.hedgeList || [];
    st.hedgeList = [];
    for (let i = 0; i < n && pts.length; i++) {
      const p = pts[Math.floor((i + 0.5) * pts.length / n)];
      st.hedgeList.push({ path: p.path, d: p.d, x: p.x, y: p.y, ang: p.ang, left: old[i] ? old[i].left : s.hedgePierce, seen: new Set() });
    }
    st.nHedges = n; st.hedgeR = range(t, ctx);
  },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    if (st.nHedges !== s.hedges || st.hedgeR !== range(t, ctx)) kit.layHedges(t, ctx);
    for (const h of st.hedgeList) {
      for (const e of ctx.near(h.x, h.y, 16)) {
        if (h.seen.has(e) || h.left <= 0) continue;
        const inf = ctx.info(e);
        if (inf.carrier) { if (s.hedgeCarrier) { h.seen.add(e); ctx.status(e, 'slow', 2, { amt: s.hedgeCarrier, carrier: true }); } continue; }
        h.seen.add(e); h.left--;
        ctx.status(e, 'thorned', 4, { by: t.id });
        if (s.hedgeSlow) ctx.status(e, 'slow', 1.2, { amt: s.hedgeSlow });
        if (s.hedgeDmg) ctx.damage(e, s.hedgeDmg + (s.hedgeTank && inf.tank ? 3 : 0), s.hedgeTank ? 'true' : s.dtype, { tower: t, kit: 'kaed', tag: 'hedge' });
      }
    }
    st.storm = Math.max(0, st.storm - dt);
    if (!ready(t, dt, ctx, st.storm > 0 ? 4 : 1)) return;
    const e = target(t, ctx); if (!e) { st.cd = 0; return; }
    const a0 = angTo(t, e), n = s.count || 1;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * (s.spread || 0) * Math.PI / 180;
      ctx.project(t, e, { ang: a, speed: s.speed, pierce: pierce(t, ctx), life: range(t, ctx) / s.speed * 1.3, look: 'spear', col: '#9fd36a', hit: o => strike(t, o, ctx, kit, { extra: kit.thorn(t, o, ctx) }) });
    }
    t.anim = 1;
  },
  thorn(t, e, ctx) { return ctx.statusOf(e, 'thorned') ? S(t).thornBonus : 0; },
  onRoundStart(t) { for (const h of k(t).hedgeList || []) { h.left = S(t).hedgePierce; h.seen.clear(); } },
  ability(t, id) { if (id === 'storm') k(t).storm = 8; },
};
registerGB(kit);
export default kit;
