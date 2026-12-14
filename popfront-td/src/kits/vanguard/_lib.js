// Shared helpers for Package B kits (Vanguard, Marksmen, heroes).
// Kits only talk to the engine through ctx (TOWERS.md section 8) plus the
// small set of extra ctx helpers listed in src/kits/README.md.

export const MODES = ['first', 'last', 'close', 'strong'];
export const TAU = Math.PI * 2;

// Stats: t.s is the tower's effective Stats (base + upgrades + support buffs).
export function S(t) { return t.s; }
export function k(t) { return t.k || (t.k = {}); }

// Kit buffs from other towers (ctx.buff) summed for this tower.
export function buffs(t, ctx) { return ctx.buffsOf ? ctx.buffsOf(t) : { atk: 0, dmg: 0, dmgMul: 0, pierce: 0, range: 0 }; }
export function range(t, ctx) { return S(t).range + (buffs(t, ctx).range || 0); }
export function pierce(t, ctx) { return Math.max(1, Math.round(S(t).pierce + (buffs(t, ctx).pierce || 0))); }

// Cooldown helper: returns true when an attack is ready. speedMul > 1 is faster.
export function ready(t, dt, ctx, speedMul = 1, key = 'cd') {
  const st = k(t), b = buffs(t, ctx);
  st[key] = (st[key] ?? 0) - dt * speedMul * (1 + (b.atk || 0));
  if (st[key] > 0) return false;
  st[key] += S(t).rate; if (st[key] < 0) st[key] = 0;
  return true;
}

export function mode(t) { return MODES[t.mode || 0] || 'first'; }
export function target(t, ctx, m) { const list = ctx.targets(t, m || mode(t)); return list.length ? list[0] : null; }
export function angTo(t, e) { return Math.atan2(e.y - t.y, e.x - t.x); }
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

// Damage for one hit using core Stats: dmg + tank/carrier bonuses.
export function baseDmg(t, e, ctx, extra = 0) {
  const s = S(t), inf = ctx.info(e);
  let d = s.dmg + extra;
  if (inf.tank && s.tank) d += s.tank;
  if (inf.carrier && s.carrier) d += s.carrier;
  return d;
}

// One hit with the core on-hit statuses (slow, stun, knock, burn, freeze).
// opts: { extra, mul, dtype, noStatus, kitOnHit }
export function strike(t, e, ctx, kit, opts = {}) {
  const s = S(t), inf = ctx.info(e);
  if (!inf.alive) return { dealt: 0, killed: false };
  let d = opts.fixed != null ? opts.fixed : baseDmg(t, e, ctx, opts.extra || 0) * (opts.mul || 1);
  const r = ctx.damage(e, d, opts.dtype || s.dtype, { tower: t, kit: kit && kit.id, tag: opts.tag });
  if (!opts.noStatus && ctx.info(e).alive) coreStatus(t, e, ctx);
  if (kit && kit.onHit && !opts.skipHook) kit.onHit(t, e, ctx, r, opts);
  if (r.killed && kit && kit.onKill) kit.onKill(t, e, ctx, r, opts);
  return r;
}
export function coreStatus(t, e, ctx) {
  const s = S(t), inf = ctx.info(e);
  if (s.slow) ctx.status(e, 'slow', s.slowDur || 1, { amt: s.slow, carrier: false });
  if (s.stun && !inf.carrier) ctx.status(e, 'stun', s.stun);
  if (s.knock && !inf.carrier) ctx.push(e, s.knock);
  if (s.burn && (!inf.carrier || s.burnCarrier)) ctx.status(e, 'burn', s.burnDur || 1.5, { dps: s.burn, tower: t });
  if (s.freeze && !inf.carrier) ctx.status(e, 'freeze', s.freeze);
}

// Splash around a point (excluding the centre enemy already hit).
export function splash(t, x, y, R, ctx, kit, skip, opts = {}) {
  let n = 0;
  for (const o of ctx.near(x, y, R)) { if (o === skip) continue; if (!canSee(t, o, ctx)) continue; strike(t, o, ctx, kit, Object.assign({ tag: 'splash' }, opts)); if (++n >= 40) break; }
  return n;
}
export function canSee(t, e, ctx) { const inf = ctx.info(e); return !inf.veiled || !!S(t).camo; }

// Enemies inside a line segment from (x0,y0) at angle a, length L, half-width w.
export function inLine(ctx, x0, y0, a, L, w) {
  const cx = Math.cos(a), cy = Math.sin(a), out = [];
  for (const e of ctx.enemies()) {
    const dx = e.x - x0, dy = e.y - y0, along = dx * cx + dy * cy; if (along < 0 || along > L) continue;
    const perp = Math.abs(-dx * cy + dy * cx); if (perp <= w + (ctx.info(e).r || 8)) out.push({ e, along });
  }
  out.sort((p, q) => p.along - q.along); return out.map(o => o.e);
}
// Enemies inside an arc (cleave) centred on angle a with total width deg.
export function inArc(ctx, x0, y0, a, R, deg) {
  const half = deg * Math.PI / 360, out = [];
  for (const e of ctx.enemies()) {
    const dd = Math.hypot(e.x - x0, e.y - y0); if (dd > R + (ctx.info(e).r || 8)) continue;
    let da = Math.atan2(e.y - y0, e.x - x0) - a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    if (deg >= 360 || Math.abs(da) <= half) out.push(e);
  }
  return out;
}
// Towers within R of a point.
export function towersNear(ctx, x, y, R, self) { return ctx.towers().filter(o => o !== self && Math.hypot(o.x - x, o.y - y) <= R); }
// Ability helper: describe an ability def for the bridge/UI.
export function abil(id, name, cd, icon, text) { return { id, name, cd, icon, text }; }
// Tier of path p (0-based) on tower t.
export function tier(t, p) { return (t.tiers && t.tiers[p]) || 0; }
