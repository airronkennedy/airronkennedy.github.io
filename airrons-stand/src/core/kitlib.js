// Small helpers for tower kits. Any package may import these; only Airron Bot edits this file.
export const aim = (t, b) => { t.ang = Math.atan2(b.y - t.y, b.x - t.x); t.face = b.x < t.x ? -1 : 1; t.anim = 1; };
// returns true once every 'period' seconds (first fire after 'first' seconds)
export function every(t, key, period, dt, first) {
  const k = t.kt || (t.kt = {}); k[key] = (k[key] ?? (first ?? period)) - dt;
  if (k[key] <= 0) { k[key] = period; return true; } return false;
}
// the standard attack clock: true when the tower should attack now
export function ready(t, dt) { t.cd -= dt; return t.cd <= 0; }
export function fireProj(ctx, t, b, extra = {}) {
  const e = t.eff, n = extra.count ?? e.count ?? 1, sp = (extra.spread ?? e.spread ?? 12) * Math.PI / 180;
  const ang = Math.atan2(b.y - (t.y - 14), b.x - t.x), out = [];
  for (let i = 0; i < n; i++) out.push(ctx.project(t, b, Object.assign({ proj: e.proj || 'bolt', seek: true, hom: 7, life: Math.max(0.6, e.range / (e.speed || 500) * 1.4) }, extra, { ang: ang + (n > 1 ? (i - (n - 1) / 2) * sp : 0) })));
  return out;
}
// shockwave around a point: hits up to 'pierce' enemies within r
export function shock(ctx, x, y, r, dmg, src, pierce = 999, col = '#ffe6a8', seeVeiled) {
  const hit = []; let n = pierce;
  for (const e of ctx.inRadius(x, y, r, seeVeiled ?? !!src.camo)) { if (n-- <= 0) break; ctx.damage(e, dmg, null, src); hit.push(e); }
  ctx.fx({ k: 'ring', x, y: y - 6, r: 8, R: r, life: 0.4, max: 0.4, col });
  return hit;
}
// explosion: hits everything in r (veiled included), up to 'pierce'
export function boom(ctx, x, y, r, dmg, src, pierce = 999, col) {
  ctx.fx({ k: 'boom', x, y, r, life: 0.35, max: 0.35, col });
  const out = []; let n = pierce;
  for (const e of ctx.inRadius(x, y, r, true)) { if (n-- <= 0) break; ctx.damage(e, dmg, null, src); out.push(e); }
  return out;
}
// chain light: first target, then up to 'jumps' more, each the nearest unvisited enemy within o.jump px
export function chain(ctx, t, first, jumps, dmg, src, o = {}) {
  const seen = new Set([first.id]), hit = [first], col = o.col || '#bfe8ff';
  ctx.fx({ k: 'bolt', x: o.x ?? t.x, y: o.y ?? t.y - 30, x2: first.x, y2: first.y, life: 0.2, max: 0.2, col });
  ctx.damage(first, dmg, null, src);
  let cur = first;
  for (let i = 0; i < jumps; i++) {
    const nb = ctx.nearest(cur.x, cur.y, o.jump || 120, seen, !!src.camo); if (!nb) break;
    seen.add(nb.id); if (o.fx !== false && i < 24) ctx.fx({ k: 'bolt', x: cur.x, y: cur.y, x2: nb.x, y2: nb.y, life: 0.2, max: 0.2, col });
    ctx.damage(nb, dmg, null, src); hit.push(nb); cur = nb;
  }
  return hit;
}
// kit-managed ground effects (pages, flecks, rain). Drawn by src/render/kits/airron.js drawZones().
export function addZone(t, z) { (t.zones || (t.zones = [])).push(Object.assign({ tick: 0, max: z.life }, z)); }
export function zonesStep(ctx, t, dt) {
  if (!t.zones || !t.zones.length) return;
  for (const z of t.zones) { z.life -= dt; z.tick -= dt; if (z.tick <= 0) { z.tick = z.every || 0.25; z.fn(z, ctx); } }
  t.zones = t.zones.filter(z => z.life > 0);
}
// where an enemy will be 'sec' seconds from now (ignores slows)
export function predict(ctx, b, sec) { const p = ctx.posAt(b.path, b.d + ctx.def(b).speed * 72 * sec); return { x: p[0], y: p[1] }; }
