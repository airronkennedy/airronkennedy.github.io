// Deterministic stand-in for the engine ctx (src/core/kitctx.js, CONTRACT.md v1.1) for Package C kit tests.
export function makeCtx(enemies = [], towers = []) {
  const log = { dmg: [], status: [], buff: [], cash: 0, lives: 0, allies: [], proj: [] }, ev = {};
  const ctx = {
    log, list: enemies, enemies: () => enemies.filter(e => !e.dead), towers,
    isCarrier: (e) => !!e.carrier, isTank: (e) => !!e.tank, isBoss: () => false, def: (e) => ({ speed: e.speed || 1 }),
    targets(t, mode, o = {}) { const s = t.eff || t.stats || {}, x = o.x ?? t.x, y = o.y ?? t.y, R = o.range ?? s.range ?? 100, camo = o.camo ?? s.camo; const m = mode || t.mode || 'first';
      const l = enemies.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) <= R && (!(e.veiled || e.camo) || camo)).sort((a, b) => (b.d || 0) - (a.d || 0)); return m === 'last' ? l.reverse() : l; },
    inRadius(x, y, r) { return enemies.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) <= r); },
    towersNear(x, y, r, except) { return towers.filter(o => o !== except && Math.hypot(o.x - x, o.y - y) <= r); },
    project(t, target) { log.proj.push(target); ctx.damage(target, (t.eff || {}).dmg || 1, (t.eff || {}).dtype, t); const k = t.kit; if (k && k.onHit) k.onHit(t, target, ctx, {}); },
    damage(e, amt, dtype) { log.dmg.push({ e, amt, dtype }); e.hp = (e.hp ?? 1) - amt; return e.hp <= 0; },
    status(e, id, dur, params) { log.status.push({ e, id, dur, params }); },
    buff(list, mods, dur) { log.buff.push({ list, mods, dur }); },
    cash(n) { log.cash += n; }, lives(n) { log.lives += n; },
    spawnAlly(a) { log.allies.push(a); return a; },
    on(name, fn) { (ev[name] || (ev[name] = [])).push(fn); },
    emit(name, ...a) { for (const f of ev[name] || []) f(...a, ctx); },
  };
  return ctx;
}
export function tower(kit, stats, extra) { const s = Object.assign({}, stats); return Object.assign({ id: 1, x: 0, y: 0, kitId: extra && extra.kitId, kit, eff: s, stats: s }, extra || {}); }
export function run(t, ctx, secs, dt = 1 / 60) { for (let i = 0; i < Math.round(secs / dt); i++) t.kit.update(t, dt, ctx); }
