// The ctx object every tower kind receives (contract v1, TOWERS.md section 8). It wraps the engine so kits never
// reach into engine internals. The engine builds it once with makeCtx(api) and passes it to every hook.
import { BT } from '../../js/bloons.js';
export function makeCtx(api) {
  const G = () => api.G();
  const alive = () => G().bloons.filter(b => !b.dead);
  const progress = (b) => b.d / G().map.built[b.path].length;
  const MODES = ['first', 'last', 'close', 'strong'];
  const ctx = {
    get G() { return G(); },
    get time() { return G().time; },
    sfx: api.sfx,
    BT,
    enemies: alive,
    def: (e) => BT[e.type],
    code: (e) => BT[e.type].code,
    isCarrier: (e) => !!BT[e.type].moab,
    isTank: (e) => !!BT[e.type].tank,
    isBoss: (e) => !!(BT[e.type].finale || BT[e.type].boss),
    progress,
    // enemies a tower can see in range, best first (mode: 'first' | 'last' | 'close' | 'strong', default = the tower's own mode)
    targets(t, mode, o = {}) {
      const x = o.x ?? t.x, y = o.y ?? t.y, r = o.range ?? t.eff.range, camo = o.camo ?? t.eff.camo;
      const m = mode || MODES[t.mode || 0];
      const out = [];
      for (const b of G().bloons) { if (b.dead || (b.camo && !camo)) continue; const d = Math.hypot(b.x - x, b.y - y); if (d > r + BT[b.type].r) continue; out.push([b, m === 'first' ? progress(b) : m === 'last' ? -progress(b) : m === 'close' ? -d : BT[b.type].tier * 10 + progress(b) + (b.hp || 0) * 1e-4]); }
      out.sort((a, b) => b[1] - a[1]);
      return out.map(p => p[0]);
    },
    target(t, o) { return api.pickTarget(t, o ? Object.assign({}, t.eff, o) : t.eff); },
    inRadius(x, y, r, camo = true) { const out = []; for (const b of G().bloons) if (!b.dead && (!b.camo || camo) && Math.hypot(b.x - x, b.y - y) <= r + BT[b.type].r) out.push(b); return out; },
    nearest: (x, y, r, skip, camo) => api.nearestBloon(x, y, r, skip, camo),
    // center of the densest group of visible enemies within range (for meteors, stars and the like)
    densest(t, range, r = 50) {
      const list = ctx.targets(t, 'first', { range }); let best = null, bn = 0;
      for (const a of list.slice(0, 60)) { let n = 0; for (const b of list) if (Math.abs(b.x - a.x) < r && Math.hypot(b.x - a.x, b.y - a.y) < r) n++; if (n > bn) { bn = n; best = a; } }
      return best ? { x: best.x, y: best.y, n: bn, e: best } : null;
    },
    src: (t, extra) => api.srcOf(t, t.eff, extra),
    // damage one enemy; returns true when that hit defeated it
    damage(e, amt, dtype, src, raw) { if (!e || e.dead) return false; api.hit(e, amt, dtype ? Object.assign({}, src, { dtype }) : src, null, raw); return !!e.dead; },
    project(t, target, o = {}) { const s = api.srcOf(t, t.eff, o); const x = o.x ?? t.x, y = o.y ?? t.y - 14; const ang = o.ang ?? Math.atan2(target.y - y, target.x - x); api.spawnProj(s, x, y, ang, target); return api.lastProj(); },
    status(e, id, dur, p = {}) {
      if (!e || e.dead) return; const d = BT[e.type], g = G();
      if (id === 'slow') { if (d.bad) return; if (d.moab && !p.carriers) return; e.slowT = Math.max(e.slowT, dur); e.slowM = Math.min(e.slowM, 1 - (p.amt ?? 0.3)); }
      else if (id === 'stun' || id === 'hold') { if (d.bad) return; if (d.moab && !p.carriers && id !== 'hold') return; e.stun = Math.max(e.stun, dur); }
      else if (id === 'freeze') { if (d.moab || d.imm.includes('frost')) return; e.frozen = Math.max(e.frozen, dur); }
      else if (id === 'burn') { e.burnDps = Math.max(e.burnDps, p.dps || 1); e.burnT = Math.max(e.burnT, dur); e.burnSrc = p.src || {}; }
      else if (id === 'unveil') { if (e.type === 'ddt' && !p.carriers) return; if (d.finale) return; e.camo = false; }
      else if (id === 'unplate') { if (e.fort && (!d.moab || p.carriers)) { e.fort = false; if (e.hp) { e.hp = Math.ceil(e.hp / 2); e.maxhp = Math.ceil(e.maxhp / 2); } } }
      else if (id === 'unregrow') { e.regrow = false; }
      else if (id === 'knock') { if (d.bad) return; if (d.moab && !p.carriers) return; e.d = Math.max(0, e.d - (p.amt || 10)); }
      else if (id === 'rust') { if (d.moab && !p.carriers) return; e.rustT = Math.max(e.rustT || 0, g.time + dur); e.rustAmt = Math.max(e.rustAmt || 0, p.amt ?? 1); }
      else if (id === 'decay') { if (d.finale && !p.bosses) return; e.decayT = Math.max(e.decayT || 0, dur); e.decayDps = Math.max(e.decayDps || 0, p.dps ?? Math.max(1, Math.round((p.amt || 0.1) * 10))); e.decaySrc = p.src || e.decaySrc || {}; }
      else if (id === 'brittle') { if (d.bad) return; e.brittleT = Math.max(e.brittleT || 0, g.time + dur); e.brittleAmt = Math.max(e.brittleAmt || 0, p.amt ?? 1); }
      else if (id === 'blank') { if (d.moab && !p.carriers) return; if (e.type === 'ceramic' && p.tanks === false) return; api.erase(e, p.src || {}); }
      else if (id === 'mark') { e.marks = e.marks || {}; e.marks[p.key || 'mark'] = g.time + dur; }
    },
    towersNear(x, y, r, except) { return G().towers.filter(o => o !== except && Math.hypot(o.x - x, o.y - y) <= r); },
    // timed buff on other towers: mods = { rate (multiplier, 0.8 = 20% faster), dmg, pierce, range (multiplier), camo }
    buff(towers, mods, dur) { const g = G(); for (const o of towers) { o.kbuf = o.kbuf || {}; o.kbuf[mods.id || 'k'] = Object.assign({ until: g.time + dur }, mods); } g.dirty = true; },
    cash(n) { if (G().chimps) return; api.earn(n); },
    lives(n) { const g = G(); if (g.chimps && n > 0) return; g.lives += n; },
    fx(o) { const g = G(); if (g.fx.length < 430 || o.k === 'banner' || o.k === 'callout') g.fx.push(o); },
    on(ev, fn) { const g = G(); (g.kitOn[ev] || (g.kitOn[ev] = [])).push(fn); },
    spawnAlly(a) { const g = G(); a.life = a.life ?? 1e9; g.allies.push(a); return a; },
    trackPoints: (t, range) => api.trackPts(t, range),
    posAt: (path, d) => api.posAt(G().map.built[path], d),
    paths: () => G().map.built,
    rng: () => Math.random(),
  };
  return ctx;
}
