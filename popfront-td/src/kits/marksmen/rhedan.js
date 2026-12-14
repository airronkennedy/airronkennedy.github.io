// Rhedan, Brass Compass. Kind: ruled. Ruled lines across the track hit enemies
// that cross them; needles that miss redraw to a new target.
import { S, k, ready, target, strike, abil, pierce, range } from '../vanguard/_lib.js';
import { registerGB } from '../vanguard/_gb.js';
const kit = {
  id: 'rhedan', kind: 'ruled',
  params: { lines: 1, redraw: 0, circleSlow: 0, circleStun: 0, circleCarrier: 0 },
  abilities: { circle: abil('circle', 'Perfect Circle', 50, 'votive-charge', 'Holds everything in the circle for 4s.') },
  init(t, ctx) { kit.rule(t, ctx); },
  rule(t, ctx) {
    const s = S(t), st = k(t), pts = ctx.trackPoints(t.x, t.y, range(t, ctx));
    st.lines = []; const n = s.lines;
    for (let i = 0; i < n && pts.length; i++) { const p = pts[Math.floor((i + 0.5) * pts.length / n)]; st.lines.push({ path: p.path, d: p.d, x: p.x, y: p.y, ang: p.ang, left: pierce(t, ctx) }); }
    const c = pts.length ? pts[Math.floor(pts.length * 0.5)] : null; st.circle = c ? { x: c.x, y: c.y, r: 48, inside: new Set() } : null;
    st.key = n + ':' + range(t, ctx);
  },
  update(t, dt, ctx) {
    const s = S(t), st = k(t);
    if (st.key !== s.lines + ':' + range(t, ctx)) kit.rule(t, ctx);
    for (const L of st.lines) for (const e of ctx.enemies()) {
      const inf = ctx.info(e); if (inf.path !== L.path || L.left <= 0) continue;
      if (inf.prevD < L.d && inf.d >= L.d) { if (inf.veiled && !s.camo) continue; L.left--; strike(t, e, ctx, kit, { tag: 'line' }); ctx.fx({ k: 'spark', x: e.x, y: e.y, col: '#e9d27a', life: 0.2 }); }
    }
    if (st.circle && (s.circleSlow || s.circleStun || s.circleCarrier || st.hold > 0)) {
      const c = st.circle, now = new Set();
      for (const e of ctx.near(c.x, c.y, c.r)) {
        const inf = ctx.info(e); now.add(e);
        if (st.hold > 0) { ctx.status(e, 'hold', 0.1); continue; }
        if (inf.carrier) { if (s.circleCarrier) ctx.status(e, 'slow', 0.3, { amt: s.circleCarrier, carrier: true }); continue; }
        if (s.circleSlow) ctx.status(e, 'slow', 0.3, { amt: s.circleSlow });
        if (s.circleStun && !c.inside.has(e)) ctx.status(e, 'stun', s.circleStun);
      }
      c.inside = now;
    }
    st.hold = Math.max(0, (st.hold || 0) - dt);
    if (!ready(t, dt, ctx)) return;
    for (const L of st.lines) L.left = pierce(t, ctx);
    const e = target(t, ctx); if (!e) { st.cd = 0; return; }
    for (let i = 0; i < (s.count || 1); i++) kit.needle(t, e, ctx, s.redraw || 0, i);
    t.anim = 1;
  },
  needle(t, e, ctx, redraws, i) {
    const s = S(t), R = range(t, ctx);
    ctx.project(t, e, { speed: 600, pierce: 1, life: R / 600 * 1.5, seek: !!s.seek, look: 'needle', col: '#e9d27a', spreadIdx: i,
      hit: o => strike(t, o, ctx, kit),
      miss: (p) => { if (redraws <= 0) return; const n = ctx.targets(t, 'first')[0]; if (n) kit.needle(t, n, ctx, redraws - 1, 0); } });
  },
  ability(t, id) { if (id === 'circle') k(t).hold = 4; },
};
registerGB(kit);
export default kit;
