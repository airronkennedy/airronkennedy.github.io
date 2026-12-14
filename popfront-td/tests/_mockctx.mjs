// Deterministic mock of the frozen registry ctx (TOWERS.md section 8) for Package C kit tests.
export function makeCtx(enemies = [], towers = []) {
  const log = { dmg: [], status: [], buff: [], cash: 0, lives: 0, allies: [], proj: [] }, ev = {};
  const ctx = {
    log, enemies, towers,
    targets(t, mode) {
      if (mode === 'towers') return towers.filter(o => Math.hypot(o.x - t.x, o.y - t.y) <= ((t.stats || {}).range || 100));
      if (mode === 'towers-global') return towers;
      const R = mode === 'global' ? Infinity : ((t.stats || {}).range || 100);
      return enemies.filter(e => !e.dead && Math.hypot(e.x - t.x, e.y - t.y) <= R && (!e.veiled || (t.stats || {}).camo)).sort((a, b) => (b.d || 0) - (a.d || 0));
    },
    project(t, target) { log.proj.push(target); ctx.damage(target, (t.stats || {}).dmg || 1, (t.stats || {}).dtype, t); if (t.kit && t.kit.onHit) t.kit.onHit(t, target, ctx); },
    damage(e, amt, dtype, src) { log.dmg.push({ e, amt, dtype }); e.hp = (e.hp ?? 1) - amt; },
    status(e, id, dur, params) { log.status.push({ e, id, dur, params }); },
    buff(list, mods, dur) { log.buff.push({ list, mods, dur }); },
    cash(n) { log.cash += n; }, lives(n) { log.lives += n; },
    spawnAlly(def) { log.allies.push(def); },
    on(name, fn) { (ev[name] || (ev[name] = [])).push(fn); },
    emit(name, ...a) { for (const f of ev[name] || []) f(...a); },
  };
  return ctx;
}
export function tower(kit, stats, extra) { const t = Object.assign({ id: 1, x: 0, y: 0, kitId: kit.id, kit, stats: Object.assign({}, stats) }, extra || {}); return t; }
export function run(t, ctx, secs, dt = 1 / 60) { for (let i = 0; i < Math.round(secs / dt); i++) t.kit.update(t, dt, ctx); }
// Resolve a TowerDef's stats for a tier set (5-2-0 style), applying ops in order.
export function statsFor(def, tiers) { const s = Object.assign({}, def.base);
  def.paths.forEach((p, i) => p.ups.slice(0, tiers[i]).forEach(u => { for (const [k, { op, v }] of Object.entries(u.stats)) {
    const c = s[k] ?? (op === '*' ? 1 : 0); s[k] = op === '+' ? c + v : op === '-' ? c - v : op === '*' ? c * v : v; } })); return s; }
