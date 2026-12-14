// Package B (Game Bot) adapter: registers a Package B kit with the v1.1 registry and gives it
// the Package B ctx (the v1.1 ctx plus the extra helpers listed in the PR / CONTRACT notes).
// Kit files stay engine-agnostic: they export a plain kit object and call registerGB(kit).
import { registerKind, registerAbility } from '../../core/registry.js';
import { DRAW as DV } from '../../render/kits/vanguard.js';
import { DRAW as DM } from '../../render/kits/marksmen.js';
import { DRAW as DH } from '../../render/kits/heroes.js';
import * as RC from '../../render/kits/gamebot-common.js';

// Module init order inside the registry's require() chain is not guaranteed, so shared tables are created lazily.
export const GB = (globalThis.__gamebotKits = globalThis.__gamebotKits || {}); // every Package B kit by tower id
const drawFor = (id) => (DV && DV[id]) || (DM && DM[id]) || (DH && DH[id]) || {};
let K = null;                     // engine ctx (v1.1)
let lastStep = -1, lastG = null, lastFrame = -1, enemiesCache = [];
const G = () => K.G;
const rOf = (b) => (K.BT[b.type] && K.BT[b.type].r) || 10;
const isBoss = (b) => K.isBoss(b) || !!(K.BT[b.type] && K.BT[b.type].bad);
const rank = (b) => { const d = K.BT[b.type] || {}; return (isBoss(b) ? 1000 : 0) + (d.tier || 0) * 10 + (b.fort ? 1 : 0); };
function setK(b, id, until, p) { const kx = b.kx || (b.kx = {}); kx[id] = Object.assign({}, p, { until }); if (!b.kTracked) { b.kTracked = true; G().gbKx.push(b); } }
function getK(b, id) { const e = b.kx && b.kx[id]; if (!e) return null; if (e.until < G().time) { delete b.kx[id]; return null; } return e; }
let samples = null, sampleMap = null;
function trackSamples() {
  const g = G(); if (sampleMap === g.map && samples) return samples;
  samples = []; sampleMap = g.map;
  g.map.built.forEach((p, pi) => { for (let d = 0; d <= p.length; d += 8) { const q = K.posAt(pi, d); samples.push({ path: pi, d, x: q[0], y: q[1], ang: q[2] }); } });
  return samples;
}
var NOBUFF = { atk: 0, dmg: 0, dmgMul: 0, pierce: 0, range: 0, crit: 0, camo: false };
export const ctx = {
  get time() { return G().time; }, get round() { return G().round; }, get running() { return !!G().running; },
  rand: () => Math.random(),
  targets(t, mode = 'first', o = {}) { return K.targets(t, mode, { range: o.range != null ? o.range : t.s.range, camo: o.camo != null ? o.camo : !!t.s.camo }); },
  project(t, target, o = {}) {
    const x = o.x != null ? o.x : t.x, y = o.y != null ? o.y : t.y - 24, sp = o.speed || 600;
    const ang = o.ang != null ? o.ang : target ? Math.atan2(target.y - y, target.x - x) : 0;
    const p = { t, x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, sp, life: o.life || 1, life0: o.life || 1, pierce: o.pierce || 1, hits: new Set(), any: false,
      seek: !!o.seek, target, look: o.look || 'bolt', col: o.col || '#fff', hit: o.hit, miss: o.miss, boomer: !!o.boomer, turn: o.turn, turned: false };
    G().gbShots.push(p); return p;
  },
  damage(b, amt, dtype, src = {}) {
    if (!b || b.dead || !(amt > 0)) return { dealt: 0, killed: false };
    const t = src.tower, hp0 = b.hp;
    const s = { tower: t && G().towers.includes(t) ? t : null, dtype: dtype || 'true', camo: true, popFrozen: true, noHook: true, kitId: src.kit, kitTag: src.tag };
    K.damage(b, amt, null, s);
    return { dealt: Math.max(0, hp0 - (b.dead ? 0 : b.hp)), killed: !!b.dead && !b.leaked };
  },
  status(b, id, dur, p = {}) {
    if (!b || b.dead) return; const g = G(), carrier = K.isCarrier(b);
    if (id === 'slow') { if (isBoss(b)) return; if (carrier && !p.carrier) return; b.slowT = Math.max(b.slowT, dur); b.slowM = Math.min(b.slowM, 1 - (p.amt || 0.3)); return; }
    if (id === 'stun') { if (isBoss(b)) return; b.stun = Math.max(b.stun, dur); return; }
    if (id === 'freeze') { if (carrier) return; b.frozen = Math.max(b.frozen, dur); return; }
    if (id === 'burn') { b.burnDps = Math.max(b.burnDps, p.dps || 1); b.burnT = Math.max(b.burnT, dur); b.burnSrc = { tower: p.tower && g.towers.includes(p.tower) ? p.tower : null, dtype: 'true', camo: true, noHook: true }; return; }
    if (id === 'hold') { if (isBoss(b) && !p.boss) return; b.stun = Math.max(b.stun, dur); setK(b, 'hold', g.time + dur, p); return; }
    if (id === 'unveil' || id === 'unplate' || id === 'unregrow') { K.status(b, id, dur, { carriers: true }); return; }
    if (id === 'brittle') { b.brittle = Math.max(b.brittle || 0, p.amt || 1); return; }
    setK(b, id, g.time + dur, p);
  },
  // Kit buffs map onto ctx.buff (engine kbuf): attack speed -> rate multiplier, damage multiplier -> flat
  // damage of that share of the tower's base damage, crit chance -> its expected extra damage.
  buff(list, mods, dur, key = 'gb') {
    for (const o of list) {
      if (!o || !o.base) continue; const bd = o.base.dmg || 1;
      const dmg = (mods.dmg || 0) + (mods.dmgMul || 0) * bd + (mods.crit || 0) * bd;
      K.buff([o], { id: key, rate: mods.atk ? 1 / (1 + mods.atk) : 0, dmg, pierce: mods.pierce || 0, camo: !!mods.camo }, dur);
    }
  },
  buffsOf() { return NOBUFF; }, // engine already folds buffs into t.eff
  cash(n) { if (n >= 0) K.cash(n); else G().cash = Math.max(0, G().cash + n); },
  cashNow() { return G().cash; },
  lives(n) { K.lives(n); },
  spawnAlly(a) { return K.spawnAlly(a); },
  on(ev, fn) { K.on(ev, fn); },
  info(b) {
    const def = K.BT[b.type] || {};
    return { alive: !b.dead, x: b.x, y: b.y, d: b.d, prevD: b.kprev != null ? b.kprev : b.d, path: b.path, hp: b.hp, r: def.r || 10,
      carrier: !!def.moab, boss: isBoss(b), tank: K.isTank(b) || b.type === 'ceramic', rustplate: b.type === 'lead', plated: !!b.fort, veiled: !!b.camo,
      layers: def.moab ? 20 : Math.max(1, (def.tier || 0) + 1), rank: rank(b), slowed: b.slowT > 0, stunned: b.stun > 0, frozen: b.frozen > 0, held: !!getK(b, 'hold') };
  },
  statusOf: (b, id) => getK(b, id),
  clearStatus(b, id) { if (b.kx) delete b.kx[id]; },
  enemies() { return enemiesCache; },
  towers() { return G().towers; },
  statsOf(t) { return t.s || t.eff || {}; },
  near(x, y, R) { const out = []; for (const b of G().bloons) if (!b.dead && Math.hypot(b.x - x, b.y - y) <= R + rOf(b) * 0.5) out.push(b); return out; },
  trackNear(x, y) { let best = null, bd = 1e18; for (const s of trackSamples()) { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < bd) { bd = d; best = s; } } return Object.assign({}, best); },
  trackPoints(x, y, R) { return trackSamples().filter(s => Math.hypot(s.x - x, s.y - y) <= R); },
  trackAt(path, d) { const L = G().map.built[path].length, q = K.posAt(path, Math.max(0, Math.min(L, d))); return { x: q[0], y: q[1], ang: q[2] }; },
  trackLen(path) { return G().map.built[path].length; },
  lastBend(path, d) { const a0 = K.posAt(path, d)[2]; for (let x = d - 40; x > 0; x -= 8) { let da = K.posAt(path, x)[2] - a0; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; if (Math.abs(da) > 0.6) return x; } return 0; },
  push(b, px) { if (!b || b.dead || isBoss(b)) return; b.d = Math.max(0, b.d - px); },
  setD(b, d) { if (!b || b.dead) return; b.d = Math.max(0, d); },
  resistDisable(t, chance) { const g = G(); if (!(t.stunT > g.time) || t.kResist === t.stunT) return; t.kResist = t.stunT; if (Math.random() < chance) { t.stunT = 0; K.fx({ k: 'text', x: t.x, y: t.y - 50, txt: 'Resisted', col: '#ffcf6a', life: 0.8, max: 0.8 }); } },
  shield(n, mode) { const g = G(); if (mode === 'seconds') g.noLeakUntil = Math.max(g.noLeakUntil || 0, g.time + n); else g.gbLeakShield = (g.gbLeakShield || 0) + n; },
  shake(n) { G().shake = Math.max(G().shake || 0, n); },
  fx(o) {
    const life = o.life || 0.3, f = Object.assign({ max: life }, o, { life });
    if (o.k === 'text' || o.k === 'boom' || o.k === 'ring' || o.k === 'flash' || (o.k === 'spark' && o.vx != null)) { if (o.k === 'ring' && f.r == null) f.r = 4; K.fx(f); return; }
    if (G().gbFx.length < 500) G().gbFx.push(f);
  },
};
// ---------- once per game: global hooks (hit modifiers from any tower, leaks, kills) ----------
function hookGame() {
  const g = G(); g.gbShots = []; g.gbFx = []; g.gbKx = []; g.gbLeakShield = 0; lastStep = -1; lastG = g;
  // Rust: pierce hits on Rustplate land while Rusted (runs before immunities)
  K.on('preHit', (b, src) => { if (b.type === 'lead' && src && src.dtype === 'pierce' && getK(b, 'rust')) return Object.assign({}, src, { lead: true }); return src; });
  // Mark, Salt, Rust (carriers), Debt: modify hits from every tower
  K.on('hitAny', (b, total, src) => {
    if (!b.kx || !(total > 0)) return total;
    const h = { add: 0, mul: 1, kit: src && src.kitId, tower: src && src.tower, tag: src && src.kitTag };
    for (const id in GB) if (GB[id].modify) GB[id].modify(b, h, ctx);
    return (total + h.add) * h.mul;
  });
  K.on('leak', (b, ev) => { const gg = G(); if (gg.gbLeakShield > 0) { gg.gbLeakShield--; const l = typeof ev === 'number' ? ev : 1; gg.lives += l; gg.livesLost = Math.max(0, (gg.livesLost || 0) - l); K.fx({ k: 'text', x: 1180, y: 80, txt: 'Leak blocked', col: '#ffcf6a', life: 1, max: 1 }); } });
  K.on('kill', (b) => { if (!b.kx) return; for (const id in GB) if (GB[id].onAnyKill && G().towers.some(t => t.def.id === id)) GB[id].onAnyKill(b, ctx); });
}
function ensure(kctx) { K = kctx; if (lastG !== G()) hookGame(); }
function globalTick(dt) {
  const g = G(); if (g.stepN === lastStep) return; lastStep = g.stepN;
  enemiesCache = g.bloons.filter(b => !b.dead);
  for (const b of enemiesCache) { b.kprev = b.kcur != null ? b.kcur : b.d; b.kcur = b.d; }
  g.gbKx = g.gbKx.filter(b => !b.dead);
  for (const p of g.gbShots) stepShot(p, dt);
  g.gbShots = g.gbShots.filter(p => !p.dead);
  for (const f of g.gbFx) f.life -= dt; g.gbFx = g.gbFx.filter(f => f.life > 0);
}
function stepShot(p, dt) {
  const g = G(); p.life -= dt;
  if (p.boomer) {
    if (!p.turned && p.life <= p.life0 / 2) { p.turned = true; p.hits.clear(); if (p.turn) p.turn(p); }
    if (p.turned) { const a = Math.atan2(p.t.y - 24 - p.y, p.t.x - p.x); p.vx = Math.cos(a) * p.sp; p.vy = Math.sin(a) * p.sp; if (Math.hypot(p.t.x - p.x, p.t.y - 24 - p.y) < 12) p.life = 0; }
  } else if (p.seek) {
    let tg = p.target; if (!tg || tg.dead) { tg = null; let bd = 1e9; for (const b of g.bloons) { if (b.dead || p.hits.has(b) || (b.camo && !(p.t.s || {}).camo)) continue; const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd && d < 260) { bd = d; tg = b; } } p.target = tg; }
    if (tg) { const want = Math.atan2(tg.y - p.y, tg.x - p.x); let cur = Math.atan2(p.vy, p.vx), da = want - cur; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; cur += Math.max(-10 * dt, Math.min(10 * dt, da)); p.vx = Math.cos(cur) * p.sp; p.vy = Math.sin(cur) * p.sp; }
  }
  p.x += p.vx * dt; p.y += p.vy * dt;
  const camo = !!(p.t.s || {}).camo;
  for (const b of g.bloons) {
    if (b.dead || p.hits.has(b) || (b.camo && !camo)) continue;
    if (Math.abs(b.x - p.x) > 30 || Math.abs(b.y - p.y) > 30 || Math.hypot(b.x - p.x, b.y - p.y) > rOf(b) + 6) continue;
    p.hits.add(b); p.any = true; if (p.hit) p.hit(b);
    if (--p.pierce <= 0) { p.dead = true; break; }
  }
  if (p.life <= 0 || p.x < -60 || p.x > 1340 || p.y < -60 || p.y > 780) { p.dead = true; if (!p.any && p.miss) p.miss(p); }
}
// t.s: the tower's effective stats in schema terms (engine eff already includes buffs and support auras)
function prep(t) { const kit = GB[t.def.id], s = Object.assign({}, kit && kit.params, t.eff || t.base); t.s = s; t.k = t.k || {}; return s; }
const H = { ctx, get time() { return G().time; }, trackAt: (p, d) => ctx.trackAt(p, d), statusOf: (b, id) => getK(b, id) };
export function registerGB(kit) {
  const GBK = globalThis.__gamebotKits || (globalThis.__gamebotKits = {}); GBK[kit.id] = kit;
  const D = { get ground() { return drawFor(kit.id).ground; }, get top() { return drawFor(kit.id).top; } };
  registerKind(kit.id, {
    params: Object.keys(kit.params || {}),
    init(t, kctx) { ensure(kctx); prep(t); if (kit.init) kit.init(t, ctx); },
    update(t, dt, kctx) { ensure(kctx); globalTick(dt); prep(t); kit.update(t, dt, ctx); },
    onRoundStart(t, kctx) { ensure(kctx); prep(t); if (kit.onRoundStart) kit.onRoundStart(t, ctx); },
    onRoundEnd(t, kctx) { ensure(kctx); prep(t); if (kit.onRoundEnd) kit.onRoundEnd(t, ctx); },
    drawUnder(t, g, time) { if (!K || lastG !== G() || !t.k) return; if (D.ground) D.ground(g, t, H, time); },
    draw(t, g, time) {
      if (!K || lastG !== G()) return;
      RC.drawTierGear(g, t, time);
      if (D.top && t.k) D.top(g, t, H, time);
      const gg = G(); if (gg.gbFrame !== time) { gg.gbFrame = time; RC.drawStatuses(g, gg.gbKx, H, time); for (const p of gg.gbShots) RC.drawShot(g, p, time); for (const f of gg.gbFx) RC.drawFx(g, f, H, time); }
    },
  });
  for (const [id, a] of Object.entries(kit.abilities || {})) {
    registerAbility(kit.id + ':' + id, { name: a.name, icon: a.icon, cd: a.cd, run(t, ab, kctx) { ensure(kctx); prep(t); if (!t.kinit && kit.init) { t.kinit = 1; kit.init(t, ctx); } if (kit.abilityCd) t.acd[ab.id] = kit.abilityCd(t, { cd: t.acd[ab.id] }); kit.ability(t, id, ctx); } });
  }
  return kit;
}
