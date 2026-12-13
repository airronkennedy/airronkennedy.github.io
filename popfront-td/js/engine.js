// Fixed-timestep simulation: balloons, towers, projectiles, abilities, economy.
import { MAPS, W, H, posAt, distToPath, distToSeg } from './maps.js';
import { BT, rbe, regrowNext } from './bloons.js';
import { TOWERS, HERO, HERO_XP, heroStats } from './towers.js';
import { roundSpec, hpScale, speedScale } from './rounds.js';
import { sfx } from './audio.js';
export const STEP = 1 / 60, BASE_SPEED = 72;
export const MODES = ['First', 'Last', 'Close', 'Strong'];
export const DIFFS = { easy: { name: 'Easy', rounds: 40, lives: 200, cost: 0.85 }, medium: { name: 'Medium', rounds: 60, lives: 150, cost: 1 }, hard: { name: 'Hard', rounds: 80, lives: 100, cost: 1.08 } };
export let G = null;
let uid = 1;
const DEF = { range: 150, rate: 1, dmg: 1, pierce: 1, speed: 500, count: 1, spread: 0, dtype: 'sharp', camo: false, seek: false, bounce: 0, splash: 0, moab: 0, cer: 0, slow: 0, slowDur: 0, burn: 0, burnDur: 0, stun: 0, moabStun: 0, knock: 0, moabKnock: 0, life: 1, size: 1, freeze: 0, frag: 0, cluster: 0, shards: 0, brittle: 0, critEvery: 0, critDmg: 0, cripple: 0 };
export const price = (c) => Math.max(5, Math.round(c * DIFFS[G.diff].cost / 5) * 5);
export function newGame(mapIdx, diff) {
  const map = MAPS[mapIdx], d = DIFFS[diff];
  G = { map, mapIdx, diff, cash: 650, lives: d.lives, round: 0, maxRound: d.rounds, towers: [], bloons: [], projs: [], fx: [], fields: [], phoenixes: [], spawns: [], running: false, time: 0, rtime: 0, speed: 1, auto: false, pops: 0, over: false, won: false, freeplay: false, paused: false, spawnIdx: 0, events: [], dirty: true, stepN: 0, heroPlaced: false };
  return G;
}
function emit(type, data) { G.events.push({ type, ...data }); }
// ---------- towers ----------
export function defOf(id) { return id === HERO.id ? HERO : TOWERS.find(t => t.id === id); }
export function baseStats(t) {
  const s = Object.assign({}, DEF, JSON.parse(JSON.stringify(t.def.base)), { alts: [] });
  if (t.def.hero) { heroStats(s, t.lvl); return s; }
  for (let tier = 1; tier <= 5; tier++) for (let p = 0; p < 3; p++) if (t.tiers[p] >= tier) t.def.paths[p][tier - 1][4](s);
  return s;
}
export function abilitiesOf(t) { const b = t.base; return b.abils ? b.abils : b.abil ? [b.abil] : []; }
function refresh(t) { t.base = baseStats(t); for (const a of abilitiesOf(t)) if (!(a.id in t.acd)) t.acd[a.id] = a.cd * 0.35; G.dirty = true; }
export function canPlace(def, x, y) {
  const f = def.foot;
  if (x < f || y < f || x > W - f || y > H - f) return false;
  const tw = G.map.trackW / 2 + f * 0.55;
  for (const p of G.map.built) if (distToPath(p, x, y) < tw) return false;
  for (const o of G.map.obstacles) {
    if (o.c) { if (Math.hypot(x - o.c[0], y - o.c[1]) < o.c[2] + f * 0.45) return false; }
    else { const [rx, ry, rw, rh] = o.r; const cx = Math.max(rx, Math.min(x, rx + rw)), cy = Math.max(ry, Math.min(y, ry + rh)); if (Math.hypot(x - cx, y - cy) < f * 0.6) return false; }
  }
  for (const t of G.towers) if (Math.hypot(t.x - x, t.y - y) < (f + t.def.foot) * 0.92) return false;
  return true;
}
export function buyCost(def, x, y) {
  let disc = 0; for (const w of G.towers) if (w.base.support && w.base.support.buyDiscount && Math.hypot(w.x - x, w.y - y) <= w.base.range) disc = Math.max(disc, w.base.support.buyDiscount);
  return price(def.cost * (1 - disc));
}
export function place(def, x, y) {
  if (def.hero && G.towers.some(t => t.def.hero)) return null;
  const cost = buyCost(def, x, y);
  if (!canPlace(def, x, y) || G.cash < cost) return null;
  G.cash -= cost;
  const t = { id: uid++, def, x, y, tiers: [0, 0, 0], spent: cost, pops: 0, cd: 0.2, altT: {}, mode: 0, camoPri: false, face: 1, anim: 0, acd: {}, aact: {}, shots: 0, lvl: 1, xp: 0, ang: 0, coinQ: [] };
  refresh(t); G.towers.push(t); sfx.place(); emit('place', { t });
  return t;
}
export function upgradeInfo(t, p) {
  if (t.def.hero) return { state: 'none' };
  const cur = t.tiers[p];
  if (cur >= 5) return { state: 'max' };
  const others = [0, 1, 2].filter(i => i !== p);
  const lockedOther = cur === 0 && others.every(i => t.tiers[i] > 0);
  const capped = cur + 1 > 2 && others.some(i => t.tiers[i] > 2);
  const u = t.def.paths[p][cur];
  const cost = price(u[1] * (1 - (t.eff ? t.eff.discount || 0 : 0)));
  if (lockedOther || capped) return { state: 'locked', u, cost, tier: cur + 1 };
  return { state: G.cash >= cost ? 'ok' : 'poor', u, cost, tier: cur + 1 };
}
export function upgrade(t, p) {
  const inf = upgradeInfo(t, p);
  if (inf.state !== 'ok') { sfx.deny(); return false; }
  G.cash -= inf.cost; t.spent += inf.cost; t.tiers[p]++; refresh(t); sfx.upgrade(); emit('upgrade', { t, p });
  G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 10, R: 60, life: 0.45, max: 0.45, col: ['#ffd23a', '#4fd1ff', '#ff6b9a'][p] });
  return true;
}
export const sellValue = (t) => Math.floor(t.spent * 0.7);
export function sell(t) {
  G.cash += sellValue(t); G.towers = G.towers.filter(x => x !== t); G.phoenixes = G.phoenixes.filter(p => p.t !== t); G.dirty = true; sfx.sell();
  G.fx.push({ k: 'text', x: t.x, y: t.y - 30, txt: '+$' + sellValue(t), col: '#ffe066', life: 1, max: 1 });
}
// ---------- effective stats with support auras and abilities ----------
function computeEff() {
  const globalRate = G.towers.some(w => abilitiesOf(w).some(a => a.type === 'globalRate' && w.aact[a.id] > 0));
  for (const t of G.towers) {
    const e = Object.assign({}, t.base); let rMul = 1, rate = 1, pierce = 0, dmg = 0, disc = 0, pc = 0;
    if (t.base.kind !== 'support') for (const w of G.towers) {
      const sp = w.base.support; if (!sp || w === t) continue;
      if (Math.hypot(w.x - t.x, w.y - t.y) > w.base.range) continue;
      rMul = Math.max(rMul, sp.range || 1); rate = Math.min(rate, sp.rate || 1); pierce = Math.max(pierce, sp.pierce || 0); dmg = Math.max(dmg, sp.dmg || 0);
      if (sp.camo) e.camo = true; if (sp.lead) e.lead = true; if (sp.allTypes) e.dtype = 'normal';
      disc = Math.max(disc, sp.discount || 0); pc = Math.max(pc, sp.popCash || 0);
      for (const a of abilitiesOf(w)) if (a.type === 'auraRate' && w.aact[a.id] > 0) rate *= a.mult;
    }
    for (const a of abilitiesOf(t)) if (a.type === 'rate' && t.aact[a.id] > 0) { rate *= a.mult; dmg += a.dmg || 0; }
    if (globalRate) rate *= 0.5;
    if (e.eliteDef && G.bloons.some(b => b.d / G.map.built[b.path].length > 0.75)) rate *= 0.5;
    e.range = t.base.kind === 'hitscan' || t.base.kind === 'support' || t.base.kind === 'farm' ? t.base.range : t.base.range * rMul;
    e.rate = t.base.rate * rate; e.pierce = t.base.pierce + pierce; e.dmg = (t.base.dmg || 0) + dmg; e.discount = disc; e.popBonus = pc;
    t.eff = e;
  }
}
// ---------- balloons ----------
function makeBloon(type, o, path, d) {
  const def = BT[type], fort = !!o.fort && !!def.hp;
  const hp = def.hp ? Math.ceil((fort ? def.fhp : def.hp) * (def.moab ? hpScale(G.round) : 1)) : 0;
  const b = { id: uid++, type, hp, maxhp: hp, camo: !!o.camo || type === 'ddt', regrow: !!o.regrow, origin: o.origin || type, fort, path, d, x: 0, y: 0, ang: 0, frozen: 0, stun: 0, slowT: 0, slowM: 1, burnT: 0, burnDps: 0, burnAcc: 0, brittle: 0, cripple: 0, rgT: 0, dead: false, born: G.time };
  const p = posAt(G.map.built[path], d); b.x = p[0]; b.y = p[1]; b.ang = p[2];
  return b;
}
const popCash = () => G.round <= 50 ? 1 : G.round <= 60 ? 0.5 : G.round <= 85 ? 0.2 : 0.1;
function immune(b, src) {
  const dt = src.dtype; if (dt === 'normal') return false;
  const imm = BT[b.type].imm; if (!imm) return false;
  if (dt === 'coldplus') return false;
  if (dt === 'sharp' && src.lead && imm.includes('sharp') && b.type === 'lead') return false;
  return imm.includes(dt);
}
export function hit(b, dmg, src, proj, raw) {
  if (b.dead) return;
  if (immune(b, src)) { if (b.type === 'lead' || b.type === 'ddt') sfx.clang(); return; }
  const def = BT[b.type];
  let total = dmg;
  if (!raw) { if (def.moab) total += src.moab || 0; if (b.type === 'ceramic') total += src.cer || 0; if (b.frozen > 0) total += b.brittle; total += b.cripple; }
  if (total <= 0) return;
  if (b.hp > 0) {
    b.hp -= total;
    if (b.hp > 0) { if (b.type === 'ceramic') sfx.crack(); status(b, src); return; }
    popInto(b, Math.max(0, -b.hp), src, proj);
  } else popInto(b, total - 1, src, proj);
}
function status(b, src) {
  const moab = BT[b.type].moab;
  if (src.stun && !moab) b.stun = Math.max(b.stun, src.stun);
  if (src.moabStun && moab) b.stun = Math.max(b.stun, src.moabStun);
  if (src.knock && !moab) b.d = Math.max(0, b.d - src.knock);
  if (src.moabKnock && moab) b.d = Math.max(0, b.d - src.moabKnock);
  if (src.slow) { b.slowT = Math.max(b.slowT, src.slowDur || 1); b.slowM = Math.min(b.slowM, 1 - src.slow); }
  if (src.moabSlow && moab) { b.slowT = Math.max(b.slowT, 1); b.slowM = Math.min(b.slowM, src.moabSlow); }
  if (src.burn) { b.burnDps = Math.max(b.burnDps, src.burn); b.burnT = Math.max(b.burnT, src.burnDur || 1.5); b.burnSrc = src; }
  if (src.cripple) b.cripple = Math.max(b.cripple, src.cripple);
  if (src.strip) { b.regrow = false; b.camo = b.type === 'ddt'; if (b.fort) { b.fort = false; b.hp = Math.ceil(b.hp / 2); b.maxhp = Math.ceil(b.maxhp / 2); } }
}
function popInto(b, left, src, proj) {
  b.dead = true; G.pops++;
  const tw = src.tower; if (tw) tw.pops++;
  G.cash += popCash() * (1 + (tw && tw.eff ? tw.eff.popBonus || 0 : 0));
  const def = BT[b.type];
  if (def.moab) { sfx.boom(); G.fx.push({ k: 'boom', x: b.x, y: b.y, r: def.r * 1.6, life: 0.5, max: 0.5 }); G.shake = Math.max(G.shake || 0, def.r / 6); }
  else if (b.type === 'lead') sfx.clang(); else sfx.pop();
  G.fx.push({ k: 'pop', x: b.x, y: b.y, col: def.col, life: 0.22, max: 0.22, r: def.r });
  if (b.frozen > 0 && b.shards) for (let i = 0; i < b.shards; i++) { const a = Math.random() * 6.28; spawnProj({ tower: b.shardT, dtype: 'sharp', dmg: 1, pierce: 1, speed: 420, life: 0.4, proj: 'shard' }, b.x, b.y, a); }
  const kids = def.kids;
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i];
    const c = makeBloon(k, { camo: b.camo && b.type !== 'ddt' || b.type === 'ddt', regrow: b.regrow || b.type === 'ddt', origin: b.type === 'ddt' ? 'ceramic' : (BT[b.origin] && !BT[b.origin].moab ? b.origin : k), fort: b.fort && BT[k].moab }, b.path, Math.max(0, b.d - i * 7));
    if (b.type === 'ddt') c.regrow = true;
    c.stun = b.stun * 0.5; c.burnT = 0;
    G.bloons.push(c);
    if (proj) proj.hitSet.add(c.id);
    if (left > 0) hit(c, left, src, proj, true);
  }
}
// ---------- rounds ----------
export function startRound() {
  if (G.running || G.over) return false;
  G.round++; G.running = true; G.rtime = 0;
  const spec = roundSpec(G.round), npaths = G.map.built.length; let k = 0;
  G.spawns = [];
  for (const g of spec) for (let i = 0; i < g.n; i++) G.spawns.push({ t: g.start + i * g.spacing, type: g.type, camo: g.camo, regrow: g.regrow, fort: g.fort, path: npaths > 1 ? (k++) % npaths : 0 });
  G.spawns.sort((a, b) => a.t - b.t);
  for (const t of G.towers) if (t.base.kind === 'farm') { t.coinQ = []; for (let i = 0; i < t.base.coins; i++) t.coinQ.push(1 + i * (9 / t.base.coins)); }
  sfx.start(); emit('roundStart', {});
  return true;
}
function endRound() {
  G.running = false;
  let bonus = 100 + G.round;
  for (const t of G.towers) { bonus += t.base.bonus || 0; bonus += t.base.income || 0; if (t.base.kind === 'farm') for (const _ of t.coinQ) bonus += t.base.coinVal; t.coinQ = []; }
  if (!G.freeplay && G.round >= 51) bonus = Math.round(bonus);
  G.cash += bonus;
  for (const t of G.towers) if (t.def.hero && t.lvl < 20) { t.xp += 120 + G.round * 25; while (t.lvl < 20 && t.xp >= HERO_XP(t.lvl)) { t.lvl++; refresh(t); emit('heroLevel', { t }); } }
  G.fx.push({ k: 'banner', txt: 'Round ' + G.round + ' clear  +$' + bonus, life: 1.6, max: 1.6 });
  sfx.roundClear(); emit('roundEnd', { bonus });
  if (!G.freeplay && G.round >= G.maxRound) { G.won = true; G.over = true; emit('win', {}); return; }
  if (G.auto) setTimeout(() => G && !G.over && startRound(), 400);
}
// ---------- targeting ----------
function progress(b) { return b.d / G.map.built[b.path].length; }
export function pickTarget(t, e, x = t.x, y = t.y, range = e.range) {
  let best = null, bs = -1e18; const camoOnly = e.camo && t.camoPri && G.bloons.some(b => b.camo && Math.hypot(b.x - x, b.y - y) <= range + BT[b.type].r);
  for (const b of G.bloons) {
    if (b.dead || (b.camo && !e.camo)) continue;
    if (camoOnly && !b.camo) continue;
    const dd = Math.hypot(b.x - x, b.y - y); if (dd > range + BT[b.type].r) continue;
    let sc; const m = t.mode;
    if (m === 0) sc = progress(b); else if (m === 1) sc = -progress(b); else if (m === 2) sc = -dd; else sc = BT[b.type].tier * 10 + progress(b);
    if (sc > bs) { bs = sc; best = b; }
  }
  return best;
}
// ---------- projectiles ----------
function spawnProj(s, x, y, ang, target) {
  const sp = s.speed || 500;
  G.projs.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, sp, ang, life: s.life || 1, pierce: s.pierce || 1, dmg: s.dmg, src: s, hitSet: new Set(), bounce: s.bounce || 0, seek: s.seek, target, kind: s.proj || 'jav', size: s.size || 1, splash: s.splash || 0, crit: 0 });
}
function srcOf(t, e, extra) { return Object.assign({ tower: t }, e, extra || {}); }
function explode(p, x, y) {
  const s = p.src, R = p.splash; let n = s.pierce || 10;
  sfx.boom(); G.fx.push({ k: 'boom', x, y, r: R, life: 0.32, max: 0.32, col: s.proj === 'ice' ? '#bfefff' : null });
  for (const b of G.bloons) { if (n <= 0) break; if (b.dead) continue; if (Math.hypot(b.x - x, b.y - y) <= R + BT[b.type].r * 0.6) { applyFreeze(b, s); hit(b, p.dmg, s, null); n--; } }
  if (s.frag) for (let i = 0; i < s.frag; i++) spawnProj({ tower: s.tower, dtype: 'sharp', dmg: 1, pierce: 1, speed: 380, life: 0.35, proj: 'shard', lead: s.lead }, x, y, i / s.frag * 6.283);
  if (s.cluster) for (let i = 0; i < s.cluster; i++) { const a = i / s.cluster * 6.283; G.projs.push({ x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 4, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0.3, pierce: 8, dmg: s.dmg, src: Object.assign({}, s, { cluster: 0, frag: 0, splash: 26, pierce: 8 }), hitSet: new Set(), bounce: 0, kind: 'mini', size: 0.6, splash: 26, fuse: true }); }
}
function applyFreeze(b, s) {
  if (!s.freeze || b.dead) return;
  if (BT[b.type].moab) { if (s.moabSlow) { b.slowT = 1.5; b.slowM = Math.min(b.slowM, s.moabSlow); } return; }
  if ((b.type === 'white' || b.type === 'zebra' || b.type === 'lead') && !s.freezeLead) return;
  b.frozen = Math.max(b.frozen, s.freeze); b.brittle = s.brittle || 0; b.shards = s.shards || 0; b.shardT = s.tower;
  if (s.slow) { b.thawSlow = s.slow; b.thawDur = s.slowDur; }
}
let grid = new Map();
const CELL = 64;
function buildGrid() {
  grid = new Map();
  for (const b of G.bloons) { if (b.dead) continue; const k = ((b.x / CELL) | 0) + ',' + ((b.y / CELL) | 0); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(b); }
}
function near(x0, y0, x1, y1, pad) {
  const out = []; const ax = Math.floor((Math.min(x0, x1) - pad) / CELL), bx = Math.floor((Math.max(x0, x1) + pad) / CELL), ay = Math.floor((Math.min(y0, y1) - pad) / CELL), by = Math.floor((Math.max(y0, y1) + pad) / CELL);
  for (let i = ax; i <= bx; i++) for (let j = ay; j <= by; j++) { const a = grid.get(i + ',' + j); if (a) for (const b of a) out.push(b); }
  return out;
}
function updateProj(p, dt) {
  if (p.seek) {
    if (!p.target || p.target.dead) p.target = nearestBloon(p.x, p.y, 260, p.hitSet, p.src.camo);
    if (p.target) { const want = Math.atan2(p.target.y - p.y, p.target.x - p.x), cur = Math.atan2(p.vy, p.vx); let d = want - cur; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; const a = cur + Math.max(-8 * dt, Math.min(8 * dt, d)) ; p.vx = Math.cos(a) * p.sp; p.vy = Math.sin(a) * p.sp; }
  }
  const x0 = p.x, y0 = p.y; p.x += p.vx * dt; p.y += p.vy * dt; p.ang = Math.atan2(p.vy, p.vx); p.life -= dt;
  if (p.fuse && p.life <= 0) { explode(p, p.x, p.y); p.dead = true; return; }
  const pr = 5 * p.size;
  for (const b of near(x0, y0, p.x, p.y, 60)) {
    if (b.dead || p.hitSet.has(b.id)) continue;
    if (distToSeg(b.x, b.y, x0, y0, p.x, p.y) > BT[b.type].r * 0.9 + pr) continue;
    if (p.splash > 0) { explode(p, b.x, b.y); p.dead = true; return; }
    p.hitSet.add(b.id);
    const dmg = p.crit ? p.crit : p.dmg;
    hit(b, dmg, p.src, p); applyFreeze(b, p.src);
    if (p.src.frag && p.kind !== 'shard') for (let i = 0; i < p.src.frag; i++) spawnProj({ tower: p.src.tower, dtype: 'sharp', dmg: 1, pierce: 1, speed: 380, life: 0.3, proj: 'shard' }, b.x, b.y, Math.random() * 6.283);
    p.pierce--;
    if (p.pierce <= 0) { p.dead = true; return; }
    if (p.bounce > 0) { const nb = nearestBloon(b.x, b.y, 150, p.hitSet, true); if (nb) { p.bounce--; const a = Math.atan2(nb.y - p.y, nb.x - p.x); p.vx = Math.cos(a) * p.sp; p.vy = Math.sin(a) * p.sp; p.life = Math.max(p.life, 0.5); p.target = nb; break; } }
  }
  if (p.life <= 0 || p.x < -60 || p.y < -60 || p.x > W + 60 || p.y > H + 60) p.dead = true;
}
function nearestBloon(x, y, r, skip, camo) {
  let best = null, bd = r;
  for (const b of G.bloons) { if (b.dead || (skip && skip.has(b.id)) || (b.camo && !camo)) continue; const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } }
  return best;
}
// ---------- tower attacks ----------
function attack(t, e, b) {
  const ang = Math.atan2(b.y - t.y, b.x - t.x); t.ang = ang; t.face = b.x < t.x ? -1 : 1; t.anim = 1;
  const src = srcOf(t, e);
  t.shots++;
  if (e.kind === 'proj') {
    const n = e.count || 1;
    for (let i = 0; i < n; i++) {
      const a = ang + (n > 1 ? (i - (n - 1) / 2) * (e.spread * Math.PI / 180) : 0);
      spawnProj(src, t.x + Math.cos(a) * 14, t.y - 14 + Math.sin(a) * 14, a, b);
      if (e.critEvery && t.shots % e.critEvery === 0) G.projs[G.projs.length - 1].crit = e.critDmg + e.dmg;
    }
    if (e.proj === 'bomb' || e.proj === 'missile') sfx.throw(); else if (e.proj === 'bullet') sfx.shot(); else if (e.proj === 'arc') sfx.zap(); else sfx.throw();
  } else if (e.kind === 'ring') {
    const n = e.count;
    for (let i = 0; i < n; i++) spawnProj(src, t.x, t.y - 10, i / n * 6.283 + (t.shots % 2) * (3.1416 / n), null);
    sfx.throw();
  } else if (e.kind === 'nova') {
    let n = e.pierce;
    for (const o of G.bloons) {
      if (n <= 0) break; if (o.dead || (o.camo && !e.camo)) continue;
      if (Math.hypot(o.x - t.x, o.y - t.y) > e.range + BT[o.type].r) continue;
      applyFreeze(o, src); hit(o, e.dmg, src, null); n--;
    }
    G.fx.push({ k: 'nova', x: t.x, y: t.y, r: e.range, life: 0.35, max: 0.35, col: e.fx === 'fire' ? '#ff8a2a' : '#9fe8ff' });
    if (e.fx === 'frost') sfx.freeze(); else sfx.boom();
  } else if (e.kind === 'hitscan') {
    sfx.shot();
    G.fx.push({ k: 'tracer', x: t.x, y: t.y - 16, x2: b.x, y2: b.y, life: 0.12, max: 0.12 });
    const seen = new Set([b.id]); hit(b, e.dmg, src, null);
    if (e.frag) for (let i = 0; i < e.frag; i++) spawnProj({ tower: t, dtype: 'sharp', dmg: 1, pierce: 2, speed: 400, life: 0.3, proj: 'shard' }, b.x, b.y, Math.random() * 6.283);
    let cur = b;
    for (let i = 0; i < (e.bounce || 0); i++) { const nb = nearestBloon(cur.x, cur.y, 170, seen, e.camo); if (!nb) break; seen.add(nb.id); G.fx.push({ k: 'tracer', x: cur.x, y: cur.y, x2: nb.x, y2: nb.y, life: 0.1, max: 0.1 }); hit(nb, e.dmg, src, null); cur = nb; }
  }
}
function altAttack(t, e, a) {
  const b = pickTarget(t, Object.assign({}, e, { range: e.range }));
  if (!b) return false;
  if (a.kind === 'firewall') { G.fields.push({ x: b.x, y: b.y, r: a.r, dmg: a.dmg, life: a.dur, tick: 0, src: srcOf(t, e, { dtype: 'normal', burn: 0 }) }); return true; }
  const s = srcOf(t, e, a); const n = a.count || 1; const ang = Math.atan2(b.y - t.y, b.x - t.x);
  for (let i = 0; i < n; i++) spawnProj(s, t.x, t.y - 14, ang + (n > 1 ? (i - (n - 1) / 2) * (a.spread || 10) * Math.PI / 180 : 0), b);
  return true;
}
// ---------- abilities ----------
export function useAbility(t, a) {
  if (!t || (t.acd[a.id] || 0) > 0 || G.over) { sfx.deny(); return false; }
  t.acd[a.id] = a.cd; if (a.dur) t.aact[a.id] = a.dur;
  const src = srcOf(t, t.eff, { dtype: 'normal', moab: 0, cer: 0 });
  if (a.type === 'rain') { const list = G.bloons.filter(b => !b.dead).sort(() => Math.random() - 0.5).slice(0, a.n); for (const b of list) { G.fx.push({ k: 'rain', x: b.x, y: b.y, life: 0.4, max: 0.4 }); hit(b, a.dmg, src, null); } }
  else if (a.type === 'strike') { const m = strongest(); if (m) { G.fx.push({ k: 'boom', x: m.x, y: m.y, r: 70, life: 0.6, max: 0.6, col: '#ffd23a' }); hit(m, a.dmg, src, null, true); } }
  else if (a.type === 'moabAll') { for (const b of G.bloons.slice()) if (BT[b.type].moab && !b.dead) { G.fx.push({ k: 'boom', x: b.x, y: b.y, r: 50, life: 0.5, max: 0.5 }); hit(b, a.dmg, src, null, true); } }
  else if (a.type === 'freezeAll') { for (const b of G.bloons.slice()) { if (BT[b.type].moab) { b.slowT = a.dur; b.slowM = 0.5; } else { b.frozen = a.dur; } hit(b, a.dmg, src, null); } G.fx.push({ k: 'flash', col: 'rgba(190,240,255,.55)', life: 0.6, max: 0.6 }); sfx.freeze(); }
  else if (a.type === 'cash') { G.cash += a.amt; G.fx.push({ k: 'text', x: t.x, y: t.y - 40, txt: '+$' + a.amt, col: '#ffe066', life: 1.4, max: 1.4 }); sfx.cash(); }
  else if (a.type === 'phoenix') { G.phoenixes.push({ t, life: a.dur, dmg: a.dmg, ang: 0, cd: 0, x: t.x, y: t.y }); }
  G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 10, R: 120, life: 0.6, max: 0.6, col: '#ffffff' });
  sfx.ability(); emit('ability', { t, a }); G.dirty = true;
  return true;
}
function strongest() { let m = null; for (const b of G.bloons) if (!b.dead && (!m || BT[b.type].tier > BT[m.type].tier || (BT[b.type].tier === BT[m.type].tier && b.d > m.d))) m = b; return m; }
// ---------- main step ----------
export function step(dt) {
  if (!G || G.over || G.paused) return;
  G.time += dt; G.stepN++;
  if (G.dirty || G.stepN % 6 === 0) { computeEff(); G.dirty = false; }
  if (G.running) {
    G.rtime += dt;
    while (G.spawns.length && G.spawns[0].t <= G.rtime) { const s = G.spawns.shift(); G.bloons.push(makeBloon(s.type, s, s.path, 0)); }
  }
  // balloons
  const sc = speedScale(G.round);
  for (const b of G.bloons) {
    if (b.dead) continue;
    if (b.frozen > 0) { b.frozen -= dt; if (b.frozen <= 0 && b.thawSlow) { b.slowT = b.thawDur; b.slowM = 1 - b.thawSlow; } }
    if (b.stun > 0) b.stun -= dt;
    if (b.slowT > 0) { b.slowT -= dt; if (b.slowT <= 0) b.slowM = 1; }
    let v = BT[b.type].speed * BASE_SPEED * sc * b.slowM;
    if (b.frozen > 0 || b.stun > 0) v = 0;
    b.d += v * dt;
    const path = G.map.built[b.path];
    if (b.d >= path.length) { b.dead = true; b.leaked = true; const l = Math.ceil(rbe(b.type, b.fort)); G.lives -= l; sfx.leak(); emit('leak', { l }); if (G.lives <= 0) { G.lives = 0; G.over = true; emit('lose', {}); } continue; }
    const p = posAt(path, b.d); b.x = p[0]; b.y = p[1]; b.ang = p[2];
    if (b.regrow && !BT[b.type].moab) { b.rgT += dt; if (b.rgT >= 3) { b.rgT = 0; const n = regrowNext(b.type, b.origin); if (n) { b.type = n; if (BT[n].hp) { b.hp = b.maxhp = b.fort ? BT[n].fhp : BT[n].hp; } } } }
    if (b.burnT > 0) { b.burnT -= dt; b.burnAcc += b.burnDps * dt; if (b.burnAcc >= 1) { const d = Math.floor(b.burnAcc); b.burnAcc -= d; hit(b, d, Object.assign({}, b.burnSrc, { burn: 0, stun: 0, knock: 0, dtype: 'normal' }), null, true); } }
  }
  buildGrid();
  // fields (fire walls)
  for (const f of G.fields) { f.life -= dt; f.tick -= dt; if (f.tick <= 0) { f.tick = 0.15; for (const b of near(f.x, f.y, f.x, f.y, f.r)) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < f.r) hit(b, f.dmg, f.src, null); } }
  G.fields = G.fields.filter(f => f.life > 0);
  // towers
  for (const t of G.towers) {
    const e = t.eff; if (!e) continue;
    for (const id in t.acd) if (t.acd[id] > 0) t.acd[id] -= dt;
    for (const id in t.aact) if (t.aact[id] > 0) t.aact[id] -= dt;
    t.anim = Math.max(0, t.anim - dt * 6);
    if (e.kind === 'support') continue;
    if (e.kind === 'farm') { if (G.running) { for (let i = t.coinQ.length - 1; i >= 0; i--) if (G.rtime >= t.coinQ[i]) { t.coinQ.splice(i, 1); G.cash += e.coinVal; t.anim = 1; G.fx.push({ k: 'coin', x: t.x + (Math.random() - 0.5) * 30, y: t.y - 10, life: 1, max: 1, val: e.coinVal }); sfx.cash(); } } continue; }
    if (e.decamo) for (const b of G.bloons) if (b.camo && b.type !== 'ddt' && Math.hypot(b.x - t.x, b.y - t.y) < e.range) b.camo = false;
    if (e.auraSlow) for (const b of G.bloons) if (Math.hypot(b.x - t.x, b.y - t.y) < e.range) { b.slowT = Math.max(b.slowT, 0.1); b.slowM = Math.min(b.slowM, BT[b.type].moab ? 0.85 : e.auraSlow); }
    if (e.permPhoenix && !G.phoenixes.some(p => p.t === t && p.perm)) G.phoenixes.push({ t, perm: true, life: 1e9, dmg: 4, ang: 3, cd: 0, x: t.x, y: t.y });
    t.cd -= dt;
    if (t.cd <= 0) { const b = pickTarget(t, e); if (b) { attack(t, e, b); t.cd = e.rate; } }
    for (const a of e.alts || []) { t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt; if (t.altT[a.id] <= 0) { if (altAttack(t, e, a)) t.altT[a.id] = a.every; else t.altT[a.id] = 0.1; } }
  }
  // phoenixes
  for (const ph of G.phoenixes) {
    ph.life -= dt; ph.ang += dt * 1.4; ph.x = 640 + Math.cos(ph.ang) * 300; ph.y = 360 + Math.sin(ph.ang) * 190; ph.cd -= dt;
    if (ph.cd <= 0) { const b = nearestBloon(ph.x, ph.y, 2000, null, true); if (b) { ph.cd = 0.18; spawnProj({ tower: ph.t, dtype: 'normal', dmg: ph.dmg, pierce: 8, splash: 30, speed: 700, life: 1.2, proj: 'fireball', camo: true, moab: 2 }, ph.x, ph.y, Math.atan2(b.y - ph.y, b.x - ph.x), b); } }
  }
  G.phoenixes = G.phoenixes.filter(p => p.life > 0);
  for (const p of G.projs) if (!p.dead) updateProj(p, dt);
  G.projs = G.projs.filter(p => !p.dead);
  G.bloons = G.bloons.filter(b => !b.dead);
  for (const f of G.fx) f.life -= dt; G.fx = G.fx.filter(f => f.life > 0);
  if (G.shake) G.shake = Math.max(0, G.shake - dt * 20);
  if (G.running && !G.spawns.length && !G.bloons.length && !G.over) endRound();
}
