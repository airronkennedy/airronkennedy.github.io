// Fixed-timestep simulation: balloons, towers, projectiles, abilities, economy.
import { MAPS, W, H, posAt, distToPath, distToSeg } from './maps.js';
import { BT, rbe, regrowNext } from './bloons.js';
import { TOWERS, HEROES, HERO_XP, heroLevelCost } from './towers.js';
import { roundSpec, hpScale, speedScale, carrierHp, lateBonus } from './rounds.js';
import { sfx } from './audio.js';
import { profileOf, profileKey, deathFx } from './juice.js';
import { CAT, loadM, grant, awardMedal } from './mastery.js';
import { kindFor, abilityFor, normDtype, finalizeStats } from '../src/core/registry.js';
import { makeCtx } from '../src/core/kitctx.js';
import { bossTick } from '../src/core/bosses.js';
export const STEP = 1 / 60, BASE_SPEED = 72;
export const MODES = ['First', 'Last', 'Close', 'Strong'];
export const DIFFS = { easy: { name: 'Easy', rounds: 40, lives: 200, cost: 0.85 }, medium: { name: 'Medium', rounds: 60, lives: 150, cost: 1 }, hard: { name: 'Hard', rounds: 80, lives: 100, cost: 1.08 }, elite: { name: 'Elite', rounds: 100, lives: 50, cost: 1.2 }, chimps: { name: 'CHIMPS', rounds: 100, lives: 1, cost: 1.08, chimps: true }, impop: { name: 'Impoppable', rounds: 100, lives: 1, cost: 1.2, impop: true }, boss: { name: 'Boss', rounds: 120, lives: 150, cost: 1, boss: true, cash: 850 }, halfcash: { name: 'Half Cash', rounds: 60, lives: 150, cost: 1, half: true }, dblhp: { name: 'Double HP MOABs', rounds: 60, lives: 150, cost: 1, dbl: true }, apop: { name: 'Apopalypse', rounds: 60, lives: 150, cost: 1, apop: true }, deflation: { name: 'Deflation', rounds: 60, lives: 150, cost: 1, defl: true, cash: 20000, start: 30 }, sandbox: { name: 'Sandbox', rounds: 1e9, lives: 99999, cost: 1, sandbox: true } };
export let G = null;
let uid = 1;
const DEF = { range: 150, rate: 1, dmg: 1, pierce: 1, speed: 500, count: 1, spread: 0, dtype: 'sharp', camo: false, seek: false, bounce: 0, splash: 0, moab: 0, cer: 0, slow: 0, slowDur: 0, burn: 0, burnDur: 0, stun: 0, moabStun: 0, knock: 0, moabKnock: 0, life: 1, size: 1, freeze: 0, frag: 0, cluster: 0, shards: 0, brittle: 0, critEvery: 0, critDmg: 0, cripple: 0 };
export const price = (c) => Math.max(5, Math.round(c * DIFFS[G.diff].cost / 5) * 5);
export function newGame(mapIdx, diff, heroId) {
  const map = MAPS[mapIdx], d = DIFFS[diff];
  const M = d.chimps ? {} : loadM().owned;
  G = { M, powers: { spikes: 2, trap: 2, time: 2, boost: 2, cash: 2 }, timeStop: 0, bossMode: !!d.boss, boss: null, bossKills: 0, surges: 0, chimps: !!d.chimps, livesLost: 0, sandbox: !!d.sandbox, freeKaed: !!M.freekaed, shield: M.shield ? (M.deepmana ? 50 : 25) : 0, shieldMax: M.shield ? (M.deepmana ? 50 : 25) : 0, sbQueue: [], blackHoleCd: 0, map, mapIdx, diff, heroId: heroId || 'corvin', coins: [], cashEarned: 0, sabotage: 0, sabMult: 1, sabWeaken: 1, showNums: true, hover: null, stickies: [], cash: d.cash || 650, lives: d.lives, round: 0, maxRound: d.rounds, towers: [], bloons: [], projs: [], fx: [], fields: [], phoenixes: [], spawns: [], running: false, time: 0, rtime: 0, speed: 1, auto: false, pops: 0, over: false, won: false, freeplay: false, paused: false, spawnIdx: 0, events: [], dirty: true, stepN: 0, heroPlaced: false };
  if (M.cash) G.cash += 200;
  G.impop = !!d.impop; G.cleared = []; G.totems = []; G.guards = []; G.shards = [];
  G.kitOn = {}; G.allies = []; G.startLives = d.lives; G.noLeakUntil = 0; G.regnant = null;
  G.halfCash = !!d.half; G.dblHp = !!d.dbl; G.apop = !!d.apop; G.defl = !!d.defl; if (d.defl) G.cash = d.cash; if (d.start) G.round = d.start;
  if (d.sandbox) G.cash = 999999;
  return G;
}
function emit(type, data) { G.events.push({ type, ...data }); }
// ---------- towers ----------
export function defOf(id) { return HEROES.find(h => h.id === id) || TOWERS.find(t => t.id === id) || TOWERS.find(t => t.legacyId === id); }
export function earn(n) { if (G.defl) { G.deflBlocked = (G.deflBlocked || 0) + n; return; } if (G.halfCash) n *= 0.5; G.cash += n; G.cashEarned += n; }
export function baseStats(t) {
  const s = Object.assign({}, DEF, JSON.parse(JSON.stringify(t.def.base)), { alts: [] });
  if (t.def.hero) { t.def.lv(s, t.lvl, t); return s; }
  if (t.paragon) { t.def.paragon.stats(s); paragonScale(s, t.degree || 1); return s; }
  for (let tier = 1; tier <= 5; tier++) for (let p = 0; p < 3; p++) if (t.tiers[p] >= tier) t.def.paths[p][tier - 1][4](s);
  if (t.def.schema) finalizeStats(t.def, s);
  return s;
}
export function abilitiesOf(t) { const b = t.base; return b.abils ? b.abils : b.abil ? [b.abil] : []; }
function refresh(t) { t.base = baseStats(t); for (const a of abilitiesOf(t)) if (!(a.id in t.acd)) t.acd[a.id] = a.cd * 0.35; G.dirty = true; }
export function canPlace(def, x, y) {
  const f = def.foot;
  if (x < f || y < f || x > W - f || y > H - f) return false;
  const tw = G.map.trackW / 2 + f * 0.55;
  for (const p of G.map.built) if (distToPath(p, x, y) < tw) return false;
  const wet = (o) => o.k === 'water' || o.k === 'canal';
  if (G.map.sea) { const onIsl = G.map.obstacles.some(o => o.k === 'island' && inObs(o, x, y, def.waterOnly ? f * 0.3 : -f * 0.35)); if (def.waterOnly ? onIsl : (!def.amphibious && !onIsl)) return false; }
  else if (def.waterOnly && !G.map.obstacles.some(o => wet(o) && inObs(o, x, y, -f * 0.35))) return false;
  for (const o of G.map.obstacles) { if (o.k === 'island') continue; if (o.rem && G.cleared && G.cleared.includes(o.rid)) continue; if (def.waterOnly && o.k === 'river') continue; if ((def.waterOnly || def.amphibious) && wet(o)) continue;
    if (o.c) { if (Math.hypot(x - o.c[0], y - o.c[1]) < o.c[2] + f * 0.45) return false; }
    else { const [rx, ry, rw, rh] = o.r; const cx = Math.max(rx, Math.min(x, rx + rw)), cy = Math.max(ry, Math.min(y, ry + rh)); if (Math.hypot(x - cx, y - cy) < f * 0.6) return false; }
  }
  for (const t of G.towers) if (Math.hypot(t.x - x, t.y - y) < (f + t.def.foot) * 0.92) return false;
  return true;
}
export function buyCost(def, x, y) {
  let disc = 0; for (const w of G.towers) if (w.base.support && w.base.support.buyDiscount && Math.hypot(w.x - x, w.y - y) <= w.base.range) disc = Math.max(disc, w.base.support.buyDiscount);
  if (def.id === 'kaed' && G.freeKaed) return 0;
  return price(def.cost * (1 - disc) * (G.M.discount ? 0.95 : 1));
}
export function place(def, x, y) {
  if (def.hero && G.towers.some(t => t.def.hero)) return null;
  const cost = buyCost(def, x, y);
  if (!canPlace(def, x, y) || G.cash < cost) return null;
  G.cash -= cost;
  const t = { id: uid++, def, x, y, tiers: [0, 0, 0], spent: cost, pops: 0, cd: 0.2, altT: {}, mode: 0, camoPri: false, face: 1, anim: 0, acd: {}, aact: {}, shots: 0, lvl: 1, xp: 0, ang: 0, coinQ: [] };
  if (def.id === 'kaed' && G.freeKaed) G.freeKaed = false;
  if (def.hero && G.M.heroic) t.lvl = 3;
  refresh(t); G.towers.push(t); sfx.place(); emit('place', { t });
  return t;
}
// Largest active value of a timed kit buff key on a tower (ctx.buff): upgDiscount, sellBonus, heroXp; abilityCd uses the smallest.
export function kbMax(t, key) { let v = 0; if (t && t.kbuf) for (const k in t.kbuf) { const kb = t.kbuf[k]; if (kb.until > G.time && kb[key] > v) v = kb[key]; } return v; }
function kbMin(t, key) { let v = 1; if (t && t.kbuf) for (const k in t.kbuf) { const kb = t.kbuf[k]; if (kb.until > G.time && kb[key] > 0 && kb[key] < v) v = kb[key]; } return v; }
export function upgradeInfo(t, p) {
  if (t.def.hero) return { state: 'none' };
  const cur = t.tiers[p];
  if (cur >= 5) return { state: 'max' };
  const others = [0, 1, 2].filter(i => i !== p);
  const lockedOther = cur === 0 && others.every(i => t.tiers[i] > 0);
  const capped = cur + 1 > (t.extraRingUntil > G.time ? 3 : 2) && others.some(i => t.tiers[i] > 2); // Selka's Extra Ring opens a 5-3-0 window
  const u = t.def.paths[p][cur];
  const cost = price(u[1] * (1 - Math.min(0.5, (t.eff ? t.eff.discount || 0 : 0) + kbMax(t, 'upgDiscount'))));
  if (lockedOther || capped) return { state: 'locked', u, cost, tier: cur + 1 };
  return { state: G.cash >= cost ? 'ok' : 'poor', u, cost, tier: cur + 1 };
}
export function upgrade(t, p) {
  const inf = upgradeInfo(t, p);
  if (inf.state !== 'ok') { sfx.deny(); return false; }
  G.cash -= inf.cost; t.spent += inf.cost; t.tiers[p]++; refresh(t); sfx.upgrade(); emit('upgrade', { t, p });
  burst(t, ['#ffd23a', '#4fd1ff', '#ff6b9a'][p], inf.u[0]);
  return true;
}
export function burst(t, col, txt) {
  G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 10, R: 70, life: 0.5, max: 0.5, col });
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; G.fx.push({ k: 'spark', x: t.x, y: t.y - 20, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160 - 60, col, life: 0.6, max: 0.6 }); }
  if (txt) G.fx.push({ k: 'callout', x: t.x, y: t.y - 70, txt, col, life: 1.4, max: 1.4 });
}
export function heroLevelUp(t) {
  if (!t.def.hero || t.lvl >= 20) return false;
  const c = heroLevelCost(t); if (G.cash < c) { sfx.deny(); return false; }
  G.cash -= c; t.spent += c; t.xp = HERO_XP(t.lvl); t.lvl++; refresh(t); sfx.upgrade(); burst(t, '#c58cff', 'Level ' + t.lvl); return true;
}
export { heroLevelCost };
export function paragonScale(s, deg) {
  const k = 1 + deg / 100;
  s.dmg = Math.round(s.dmg * k + Math.floor(deg / 10)); s.pierce = Math.round(s.pierce * (1 + deg / 50)); s.rate /= (1 + deg * 0.006); s.moab = Math.round((s.moab || 0) * k); s.boss = 1 + deg * 0.02;
  if (s.orbit) s.orbit.dmg = Math.round(s.orbit.dmg * k); for (const a of s.alts || []) if (a.dmg) a.dmg = Math.round(a.dmg * k);
}
export function paragonInfo(t) {
  const P = t.def.paragon; if (!P || t.paragon || t.def.hero || !G) return null;
  if (!t.tiers.some(x => x >= 5)) return null;
  if (G.towers.some(o => o.paragon && o.def.id === t.def.id)) return null;
  const same = G.towers.filter(o => o.def.id === t.def.id && !o.paragon);
  const has = [0, 1, 2].map(p => same.some(o => o.tiers[p] >= 5));
  const cost = G.sandbox ? 0 : price(P.cost);
  const ready = has.every(Boolean);
  return { ready, has, cost, ok: ready && G.cash >= cost, P, same, degree: paragonDegree(same) };
}
export function paragonDegree(list) {
  let pops = 0, spent = 0, tiers = 0; for (const o of list) { pops += o.pops; spent += o.spent; tiers += o.tiers[0] + o.tiers[1] + o.tiers[2]; }
  const power = Math.min(90000, pops) + spent * 0.15 + Math.max(0, tiers - 21) * 1500;
  return Math.max(1, Math.min(100, 1 + Math.floor(99 * Math.pow(Math.min(1, power / 200000), 0.55))));
}
export function makeParagon(t) {
  const inf = paragonInfo(t); if (!inf || !inf.ok) { sfx.deny(); return null; }
  G.cash -= inf.cost;
  let pops = 0, spent = inf.cost; for (const o of inf.same) { pops += o.pops; spent += o.spent; }
  G.towers = G.towers.filter(o => !inf.same.includes(o)); G.phoenixes = G.phoenixes.filter(p => !inf.same.includes(p.t));
  const p = { id: uid++, def: t.def, x: t.x, y: t.y, tiers: [5, 5, 5], paragon: true, degree: inf.degree, spent, pops, dmgDone: 0, cd: 0.4, altT: {}, mode: t.mode, camoPri: false, face: t.face, anim: 0, acd: {}, aact: {}, shots: 0, lvl: 1, xp: 0, ang: 0, coinQ: [] };
  refresh(p); G.towers.push(p); G.paragons = (G.paragons || 0) + 1;
  G.fx.push({ k: 'flash', col: 'rgba(255,240,255,.75)', life: 0.8, max: 0.8 });
  for (let i = 0; i < 3; i++) G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 10 + i * 20, R: 260 + i * 120, life: 0.9 + i * 0.25, max: 0.9 + i * 0.25, col: ['#ffd23a', '#c58cff', '#7df1ff'][i] });
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; G.fx.push({ k: 'spark', x: p.x, y: p.y - 20, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320 - 60, col: i % 2 ? '#ffd23a' : '#c58cff', life: 0.9, max: 0.9 }); }
  G.fx.push({ k: 'callout', x: p.x, y: p.y - 90, txt: inf.P.name + '  Degree ' + inf.degree, col: '#ffd23a', life: 2.4, max: 2.4 });
  G.shake = 14; sfx.horn(); sfx.ability(); emit('paragon', { t: p });
  return p;
}
export const sellValue = (t) => Math.floor(t.spent * ((G.M.discount ? 0.75 : 0.7) + Math.min(0.2, kbMax(t, 'sellBonus')) + (G.towers.some(w => w !== t && w.base && w.base.favored && Math.hypot(w.x - t.x, w.y - t.y) <= w.base.range) ? 0.1 : 0)));
export function sell(t) {
  if (G.chimps) { sfx.deny(); return false; }
  G.cash += sellValue(t); G.towers = G.towers.filter(x => x !== t); G.phoenixes = G.phoenixes.filter(p => p.t !== t); G.dirty = true; sfx.sell();
  G.fx.push({ k: 'text', x: t.x, y: t.y - 30, txt: '+$' + sellValue(t), col: '#ffe066', life: 1, max: 1 });
}
// ---------- effective stats with support auras and abilities ----------
function computeEff() {
  G.cdMul = 1 + (G.towers.some(w => w.paragon && w.def.id === 'wenna') ? 0.25 : 0) + (G.towers.some(w => w.base.energizer) ? 0.25 : 0) + (G.towers.some(w => w.base.leviathan) ? 0.43 : 0); G.reactor = G.towers.some(w => w.base.reactor);
  const globalRate = G.towers.some(w => abilitiesOf(w).some(a => a.type === 'globalRate' && w.aact[a.id] > 0));
  for (const t of G.towers) {
    const e = Object.assign({}, t.base); let rMul = 1, rate = 1, pierce = 0, dmg = 0, disc = 0, pc = 0;
    if (t.base.kind !== 'support') for (const w of G.towers) {
      const sp = w.base.support; if (!sp || w === t) continue; if (sp.water && !t.def.waterOnly) continue;
      if (!sp.global && Math.hypot(w.x - t.x, w.y - t.y) > w.base.range) continue;
      rMul = Math.max(rMul, sp.range || 1); rate = Math.min(rate, sp.rate || 1); pierce = Math.max(pierce, sp.pierce || 0); dmg = Math.max(dmg, sp.dmg || 0);
      if (sp.camo && !(t.jamT > G.time)) e.camo = true; if (sp.lead) e.lead = true; if (sp.popFrozen) e.popFrozen = true; if (sp.allTypes) { e.dtype = 'normal'; e.allTypes = true; }
      disc = Math.max(disc, sp.discount || 0); pc = Math.max(pc, sp.popCash || 0);
      for (const a of abilitiesOf(w)) if (a.type === 'auraRate' && w.aact[a.id] > 0) rate *= a.mult;
    }
    for (const a of abilitiesOf(t)) if (a.type === 'rate' && t.aact[a.id] > 0) { rate *= a.mult; dmg += a.dmg || 0; }
    if (t.brew && t.brew.until > G.time) { const b = t.brew; dmg += b.dmg; pierce += b.pierce; rMul *= b.range; rate *= b.rate; if (b.lead) e.lead = true; e.moab = (e.moab || 0) + (b.moab || 0); }
    if (t.overclock > G.time) rate /= (t.ocMul || 1.8); if (t.ubStacks) rate /= 1 + 0.04 * t.ubStacks; if (t.selfStacks) rate /= 1 + 0.1 * t.selfStacks;
    if (t.transform && t.transform.until > G.time) { rate *= t.transform.mult; dmg += t.transform.dmg; }
    if (t.def.id === 'syla') { let n = 0; for (const w of G.towers) if (w.base.shinobi && Math.hypot(w.x - t.x, w.y - t.y) <= w.base.range) n++; rate *= Math.pow(0.9, Math.min(20, n)); }
    for (const w of G.towers) for (const a of abilitiesOf(w)) if (a.type === 'zoneRate' && w.aact[a.id] > 0 && Math.hypot(w.x - t.x, w.y - t.y) <= a.r) rate *= a.mult;
    if (G.totems && !t.def.hero) for (const k of G.totems) if (k.kind === 'valor' && Math.hypot(k.x - t.x, k.y - t.y) < 140) { const m = k.t.surgeT > G.time ? 2 : 1; dmg = Math.max(dmg, m); pierce = Math.max(pierce, 2 * m); e.valor = m; }
    if (globalRate) rate *= 0.5;
    if (t.eclipseT > G.time) rate /= 1.6;
    if (G.airSup > G.time && (t.base.kind === 'ace' || t.base.kind === 'heli')) rate *= 0.6;
    if (G.overdrive > G.time) rate /= 1.6; if (G.boostT > G.time) rate *= 0.5;
    if (t.naval && t.naval.until > G.time) { rate *= t.naval.w ? 0.45 : 0.667; pierce += t.naval.w ? 4 : 2; e.camo = true; e.lead = true; }
    if (e.eliteDef && G.bloons.some(b => b.d / G.map.built[b.path].length > 0.75)) rate *= 0.5;
    e.range = t.base.kind === 'hitscan' || t.base.kind === 'support' || t.base.kind === 'farm' ? t.base.range : t.base.range * rMul;
    e.rate = t.base.rate * rate; e.pierce = t.base.pierce + pierce; e.dmg = (t.base.dmg || 0) + dmg; e.discount = disc; e.popBonus = pc;
    if (t.base.wrath) e.rate /= 1 + 0.1 * (t.wrath || 0);
    if (t.base.vengeance) e.rate /= 1 + Math.min(1, G.livesLost * 0.02);
    if (t.base.poplust) { let n = 1; for (const w of G.towers) if (w !== t && w.base.poplust && Math.hypot(w.x - t.x, w.y - t.y) <= 220) n++; n = Math.min(5, n); e.rate *= Math.pow(0.88, n); e.pierce = Math.round(e.pierce * (1 + 0.15 * n)); e.poplustN = n; }
    if (t.base.avatar) { if (G._rbeStep !== G.stepN) { G._rbeStep = G.stepN; G._rbe = 0; for (const b of G.bloons) if (!b.dead) G._rbe += rbe(b.type, b.fort); } e.dmg += Math.min(40, Math.floor(G._rbe / 250)); }
    if (t.def.id === 'depth' && G.towers.some(w => w.base.subCmd && (w === t || Math.hypot(w.x - t.x, w.y - t.y) <= 320))) { e.dmg *= 2; e.pierce += 4; }
    if (t.base.merchant && !t.base.tradeEmpire && G.towers.some(w => w.base.tradeEmpire)) { e.dmg += 1; e.pierce += 1; }
    const cat = CAT[t.def.id], M = G.M;
    if (cat === 'primary') { if (M.edges) e.pierce += 1; if (M.hands) e.rate *= 0.95; }
    if (cat === 'military') { if (M.ordnance) e.moabMul = 1.1; if (M.eagle && e.range < 1000) e.range *= 1.1; }
    if (cat === 'magic') { if (M.resonance && e.range < 1000) e.range *= 1.1; if (M.focus) e.rate *= 0.93; }
    if (e.kind === 'spike' && M.spikes) { e.pierce += 3; e.pileLife *= 1.5; }
    if (t.kbuf) for (const k in t.kbuf) { const kb = t.kbuf[k]; if (kb.until <= G.time) { delete t.kbuf[k]; continue; } if (kb.rate) e.rate *= kb.rate; if (kb.dmg) e.dmg += kb.dmg; if (kb.pierce) e.pierce += kb.pierce; if (kb.range && e.range < 1000) e.range *= kb.range; if (kb.camo) e.camo = true; if (kb.dtype) e.dtype = kb.dtype; }
    if (G.regnant && !G.regnant.dead && e.range < 1000 && Math.hypot(G.regnant.x - t.x, G.regnant.y - t.y) < 200) e.range *= 0.8;
    t.eff = e;
  }
}
// ---------- balloons ----------
function makeBloon(type, o, path, d) {
  const def = BT[type], fort = !!o.fort && !!def.hp;
  const hp = def.hp ? Math.ceil((fort ? def.fhp : def.hp) * (def.moab ? hpScale(G.round) * (G.sabotage > 0 ? G.sabWeaken : 1) : 1)) : 0;
  const b = { id: uid++, type, code: def.code, hp, maxhp: hp, camo: !!o.camo || type === 'ddt', regrow: !!o.regrow, origin: o.origin || type, fort, path, d, x: 0, y: 0, ang: 0, frozen: 0, stun: 0, slowT: 0, slowM: 1, burnT: 0, burnDps: 0, burnAcc: 0, brittle: 0, cripple: 0, rgT: 0, dead: false, born: G.time };
  if (type === 'boss') { b.bossTier = o.bossTier || 1; b.hp = b.maxhp = BOSS_HP[b.bossTier - 1]; b.skulls = 0; b.vortex = !!o.vortex; b.phantom = !!o.phantom; if (b.phantom) b.camo = true; G.boss = b; sfx.bossIn(); }
  if (G.dblHp && def.moab && type !== 'boss') { b.hp *= 2; b.maxhp = b.hp; }
  if (def.moab && !def.finale && type !== 'boss') { const cm = carrierHp(G.diff); if (cm !== 1) { b.hp = Math.max(1, Math.ceil(b.hp * cm)); b.maxhp = b.hp; } }
  const p = posAt(G.map.built[path], d); b.x = p[0]; b.y = p[1]; b.ang = p[2];
  return b;
}
// Blank: the enemy's current layer is skipped straight to its children, with no cash for that layer. Never bosses.
function erase(b, src) { const d = BT[b.type]; if (!b || b.dead || d.bad || d.finale || b.type === 'boss') return false; G.noCashPop = true; try { hit(b, b.hp > 0 ? b.hp : 1, Object.assign({}, src, { dtype: 'true', noHook: true, burn: 0, stun: 0, knock: 0 }), null, true); } finally { G.noCashPop = false; } if (G.fx.length < 400) G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 4, R: 30, life: 0.35, max: 0.35, col: '#e8e0ff' }); return true; }
const popCash = () => G.round <= 50 ? 1 : G.round <= 60 ? 0.5 : G.round <= 85 ? 0.2 : G.round <= 100 ? 0.1 : 0.05;
const ENERGY = ['fireball', 'plasma', 'laser', 'arc', 'sunbeam', 'flame', 'orb'];
function immune(b, src) {
  const imm = BT[b.type].imm; if (!imm || !imm.length || src.allTypes) return false;
  const dt = normDtype(src.dtype);
  if (dt === 'pierce' && b.rustT > G.time && imm.includes('pierce')) return false; // Rust: pierce bites through Rustplate
  if (imm.includes('star') && !(src.tower && src.tower.def && src.tower.def.schema) && ENERGY.includes(src.proj) && dt !== 'true') { G.purpleBlocks = (G.purpleBlocks || 0) + 1; return true; }
  if (dt === 'true') return false;
  if (dt === 'pierce' && src.lead && b.type === 'lead') return false;
  if (imm.includes(dt)) { if ((dt === 'star' || dt === 'flame') && G.fx.length < 400) G.fx.push({ k: 'spark', x: b.x, y: b.y - 6, vx: (Math.random() - 0.5) * 80, vy: -90, col: '#c9a8ff', life: 0.3, max: 0.3 }); G.immBlocks = (G.immBlocks || 0) + 1; return true; }
  return false;
}
export function hit(b, dmg, src, proj, raw) {
  if (dmg >= 1500 && b.type !== undefined && G.fx.length < 430 && (G.critT || 0) < G.time) { G.critT = G.time + 0.3; G.fx.push({ k: 'crit', x: b.x, y: b.y - (BT[b.type].r || 12) - 10, txt: (dmg >= 1e6 ? (dmg / 1e6).toFixed(1) + 'M' : dmg >= 1e4 ? Math.round(dmg / 1000) + 'K' : String(Math.round(dmg))) + (b.type === 'boss' ? ' BOSS HIT' : ' CRIT'), big: dmg >= 5000, col: b.type === 'boss' ? '#ff5a5a' : '#ff9a2a', life: 0.9, max: 0.9 }); G.crits = (G.crits || 0) + 1; }
  if (b.dead) return;
  if (G.kitOn.preHit && !raw) for (const fn of G.kitOn.preHit) src = fn(b, src, kctx) || src; // contract gap: hit modifiers from any tower (Package B)
  if (immune(b, src)) { if (b.type === 'lead' || b.type === 'ddt') sfx.clang(); return; }
  if (b.frozen > 0 && src.dtype === 'sharp' && !src.popFrozen) { sfx.clink(); G.fx.push({ k: 'spark', x: b.x, y: b.y, vx: 0, vy: -60, col: '#dff8ff', life: 0.25, max: 0.25 }); G.frozenBounces = (G.frozenBounces || 0) + 1; return 'frozen'; }
  if (src.decamoHit && b.type !== 'ddt') b.camo = false;
  if (src.stripRegrow) b.regrow = false;
  if (src.gold) b.gold = true;
  if (src.unstable && BT[b.type].moab) b.unstable = Math.max(b.unstable || 0, src.unstable);
  if (src.shrink && !BT[b.type].moab && b.type !== 'red') { b.type = 'red'; b.hp = b.maxhp = 0; b.fort = false; b.regrow = false; G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 4, R: 26, life: 0.3, max: 0.3, col: '#ffd23a' }); }
  const def = BT[b.type];
  let total = dmg;
  if (!raw) { if (def.moab) total += src.moab || 0; if (b.type === 'ceramic') total += src.cer || 0; if (b.frozen > 0) total += b.brittle; total += b.cripple; if (def.moab && src.moabMul) total *= src.moabMul; if (dmg > 0 && b.mired > G.time) total += b.miredAmt || 2; if (src.vsStun && (b.stun > 0 || b.slowT > 0 || b.frozen > 0)) total += src.vsStun; if (b.shockT > G.time) total += 1; if (src.shock) b.shockT = G.time + 1; }
  if (def.moab && src.carrierPct) total *= 1 + src.carrierPct;
  if (!raw && dmg > 0) { if (b.rustT > G.time) total += b.rustAmt || 0; if (b.brittleT > G.time) total += b.brittleAmt || 0; }
  const kt = src.tower && src.tower.def && src.tower.def.schema && !src.noHook ? src.tower : null, kk = kt && kt.eff ? kindFor(kt) : null;
  if (kk && kk.modDmg) total = kk.modDmg(kt, b, total, kctx, src);
  if (G.kitOn.hitAny && !raw) for (const fn of G.kitOn.hitAny) total = fn(b, total, src, kctx); // contract gap (Package B): Mark, Salt, Rust, Debt
  if (def.bad && src.boss) total *= src.boss; if (b.frozen > 0 && src.shatter) { total *= src.shatter; G.shatters = (G.shatters || 0) + 1; }
  if (total <= 0) { status(b, src); return; }
  if (src.tower) src.tower.dmgDone = (src.tower.dmgDone || 0) + total;
  if (kk && kk.onHit) kk.onHit(kt, b, kctx, { dmg: total, proj, src });
  if (b.hp > 0) {
    b.hp -= total;
    if (b.type === 'boss' && b.hp > 0) bossCheck(b);
    if (b.hp > 0) { if (b.type === 'ceramic') sfx.crack(); status(b, src); return; }
    popInto(b, Math.max(0, -b.hp), src, proj);
  } else popInto(b, total - 1, src, proj);
}
function status(b, src) {
  const moab = BT[b.type].moab;
  if (BT[b.type].bad) { if (src.burn) { b.burnDps = Math.max(b.burnDps, src.burn); b.burnT = Math.max(b.burnT, src.burnDur || 1.5); b.burnSrc = src; } if (src.cripple) b.cripple = Math.max(b.cripple, src.cripple); return; }
  if (src.stun && !moab) b.stun = Math.max(b.stun, src.stun);
  if (src.moabStun && moab) b.stun = Math.max(b.stun, src.moabStun);
  if (src.knock && !moab) b.d = Math.max(0, b.d - src.knock);
  if (src.moabKnock && moab) b.d = Math.max(0, b.d - src.moabKnock);
  if (src.slow) { b.slowT = Math.max(b.slowT, src.slowDur || 1); b.slowM = Math.min(b.slowM, 1 - src.slow); }
  if (src.moabSlow && moab) { b.slowT = Math.max(b.slowT, 1); b.slowM = Math.min(b.slowM, src.moabSlow); }
  if (src.burn) { b.burnDps = Math.max(b.burnDps, src.burn); b.burnT = Math.max(b.burnT, src.burnDur || 1.5); b.burnSrc = src; }
  if (src.cripple) b.cripple = Math.max(b.cripple, src.cripple);
  if (src.soak) b.soak = true;
  if (src.moabPin && moab && !(b.pinCd > G.time)) { b.stun = Math.max(b.stun, src.moabPin); b.pinCd = G.time + 5; }
  if (src.strip) { b.regrow = false; b.camo = b.type === 'ddt'; if (b.fort) { b.fort = false; b.hp = Math.ceil(b.hp / 2); b.maxhp = Math.ceil(b.maxhp / 2); } }
}
function popInto(b, left, src, proj) {
  b.dead = true; G.pops++;
  if (b.type === 'boss') bossDown(b);
  if (src.popStun && b.slowT > 0) for (const o of G.bloons) if (!o.dead && o !== b && !BT[o.type].moab && Math.abs(o.x - b.x) < 40 && Math.abs(o.y - b.y) < 40) o.stun = Math.max(o.stun, src.popStun);
  if (src.popPuddle && Math.random() < src.popPuddle && G.fields.length < 150) G.fields.push({ fk: 'acid', x: b.x, y: b.y, r: 22, dmg: 2, life: 3, max: 3, tick: 0, tickRate: 0.3, pierce: 12, src: Object.assign({}, src, { popPuddle: 0, popStun: 0, dtype: 'normal', burn: 0 }) });
  const tw = src.tower; if (tw) tw.pops++;
  if (tw && tw.def && tw.def.schema && tw.eff && !src.noHook) { const k = kindFor(tw); if (k && k.onKill) k.onKill(tw, b, kctx); }
  if (G.kitOn.kill) for (const fn of G.kitOn.kill) fn(b, tw, kctx);
  if (!G.noCashPop) earn((G.siphon > G.time ? 2 : 1) * popCash() * (1 + (tw && tw.eff ? tw.eff.popBonus || 0 : 0)) + (b.gold ? 1 : 0) + (b.type === 'lead' && src.leadGold ? src.leadGold : 0));
  if (b.unstable) { const R = 90; G.fx.push({ k: 'boom', x: b.x, y: b.y, r: R, life: 0.5, max: 0.5, col: '#9dff6a' }); const us = Object.assign({}, src, { unstable: 0, dtype: 'normal' }); for (const o of G.bloons) if (!o.dead && o !== b && Math.hypot(o.x - b.x, o.y - b.y) < R) hit(o, b.unstable, us, null, true); }
  const def = BT[b.type];
  const pk = profileKey(b.type, b), pd = profileOf(b.type, b).deathSfx;
  if (def.moab) { sfx.defeat(pd); G.fx.push({ k: 'boom', x: b.x, y: b.y, r: def.r * 1.6, life: 0.5, max: 0.5 }); G.shake = Math.max(G.shake || 0, def.r / 6); }
  else sfx.defeat(pd);
  G.fx.push({ k: 'pop', x: b.x, y: b.y, col: def.col, life: 0.22, max: 0.22, r: def.r, pf: pk });
  if (b.frozen > 0 && b.shards) for (let i = 0; i < b.shards; i++) { const a = Math.random() * 6.28; spawnProj({ tower: b.shardT, dtype: 'sharp', popFrozen: true, dmg: 1, pierce: 1, speed: 420, life: 0.4, proj: 'shard' }, b.x, b.y, a); }
  const kids = def.kids;
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i];
    const c = makeBloon(k, { camo: b.camo && b.type !== 'ddt' || b.type === 'ddt', regrow: b.regrow || b.type === 'ddt', origin: b.type === 'ddt' ? 'ceramic' : (BT[b.origin] && !BT[b.origin].moab ? b.origin : k), fort: b.fort && BT[k].moab }, b.path, Math.max(0, b.d - i * 7));
    if (b.type === 'ddt') c.regrow = true;
    if (b.gold) c.gold = true;
    c.stun = b.stun * 0.5; c.burnT = 0;
    if (b.soak) { c.soak = true; c.slowT = b.slowT; c.slowM = b.slowM; c.burnT = b.burnT; c.burnDps = b.burnDps; c.burnSrc = b.burnSrc; c.mired = b.mired; c.miredAmt = b.miredAmt; }
    G.bloons.push(c);
    if (proj) proj.hitSet.add(c.id);
    if (left > 0) hit(c, left, src, proj, true);
  }
}
// ---------- rounds ----------
export function startRound() {
  if (G.running || G.over) return false;
  G.round++; G.running = true; G.rtime = 0;
  if ([40, 60, 80, 100, 120].includes(G.round)) sfx.horn();
  const spec = roundSpec(G.round, G.diff), npaths = G.map.built.length; let k = 0;
  G.spawns = [];
  for (const g of spec) for (let i = 0; i < g.n; i++) G.spawns.push({ t: g.start + i * g.spacing, type: g.type, camo: g.camo, regrow: g.regrow, fort: g.fort, path: npaths > 1 ? (k++) % npaths : 0 });
  G.spawns.sort((a, b) => a.t - b.t);
  if (G.bossMode && BOSS_ROUNDS.includes(G.round)) { const tier = BOSS_ROUNDS.indexOf(G.round) + 1; G.spawns.unshift({ t: 2.5, type: 'boss', path: 0, bossTier: tier, vortex: G.bossKind === 'vortex', phantom: G.bossKind === 'phantom' }); G.spawns.sort((a, b) => a.t - b.t); G.fx.push({ k: 'banner', txt: BN() + ' Tier ' + ROMAN[tier - 1] + ' approaches', life: 2.6, max: 2.6 }); }
  for (const t of G.towers) if (t.base.kind === 'farm') { t.coinQ = []; for (let i = 0; i < t.base.coins; i++) t.coinQ.push(1 + i * (9 / t.base.coins)); }
  kitEach('onRoundStart'); fire('roundStart');
  sfx.start(); emit('roundStart', {});
  return true;
}
function endRound() {
  kitEach('onRoundEnd'); fire('roundEnd');
  for (const t of G.towers) if (t.base && t.base.selfOc) { t.selfStacks = Math.min(10, (t.selfStacks || 0) + 1); G.dirty = true; }
  G.running = false;
  let bonus = 100 + G.round; const te = G.towers.some(t => t.base.tradeEmpire);
  for (const t of G.towers) { bonus += Math.round((t.base.bonus || 0) * (te && t.base.merchant && !t.base.tradeEmpire ? 1.25 : 1)); bonus += t.base.income || 0; if (t.base.kind === 'farm') for (const _ of t.coinQ) bonus += t.base.coinVal; t.coinQ = []; }
  if (!G.freeplay && G.round >= 51) bonus = Math.round(bonus);
  bonus += lateBonus(G.diff, G.round);
  if (G.M.supply) bonus += 50;
  if (G.chimps) bonus = 0;
  if (G.halfCash) bonus = Math.round(bonus / 2); if (G.defl || G.apop) bonus = 0; G.cash += bonus; G.cashEarned += bonus; G.roundsCleared = G.round;
  G.fields = G.fields.filter(f => f.fk !== 'pile' || f.longLife);
  if (G.shieldMax) G.shield = Math.min(G.shieldMax, G.shield + (G.M.deepmana ? 10 : 5));
  if (!G.sandbox && G.round % 10 === 0) { grant(1); G.pointsEarned = (G.pointsEarned || 0) + 1; }
  for (const c of G.coins) earn(c.val); G.coins = [];
  for (const t of G.towers) if (t.def.hero && t.lvl < 20) { t.xp += (120 + G.round * 25) * (1 + kbMax(t, 'heroXp')) * (G.M.heroic ? 1.15 : 1) * (G.towers.some(w => w.base.leviathan) ? 1.75 : G.towers.some(w => w.base.energizer) ? 1.5 : 1); while (t.lvl < 20 && t.xp >= HERO_XP(t.lvl)) { t.lvl++; refresh(t); emit('heroLevel', { t }); } }
  G.fx.push({ k: 'banner', txt: 'Round ' + G.round + ' clear  +$' + bonus, life: 1.6, max: 1.6 });
  sfx.roundClear(); emit('roundEnd', { bonus });
  if (!G.freeplay && G.round >= G.maxRound) { G.won = true; G.over = true; if (G.odyssey && G.odyssey.stage === 2) { G.odysseyDone = true; try { localStorage.setItem('pf-odyssey', '1'); } catch (e) {} } if (G.daily) { G.dailyCleared = true; try { localStorage.setItem('pf-daily-' + G.daily.date, '1'); } catch (e) {} } clearSave(); if (!G.sandbox) { awardMedal(G.mapIdx, G.diff); const pts = { easy: 1, medium: 2, hard: 3, elite: 4, chimps: 5, boss: 6, halfcash: 4, dblhp: 4, apop: 5, deflation: 4, impop: 6 }[G.diff] || 0; grant(pts); G.pointsEarned = (G.pointsEarned || 0) + pts; } emit('win', {}); return; }
  saveGame();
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
    if (e.glue && b.slowT > 0.6 && (!e.moabSlow || !BT[b.type].moab || b.slowM <= e.moabSlow)) sc -= 1000;
    if (sc > bs) { bs = sc; best = b; }
  }
  return best;
}
// ---------- projectiles ----------
function spawnProj(s, x, y, ang, target) {
  const sp = s.speed || 500;
  G.projs.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, sp, ang, life: s.life || 1, pierce: s.pierce || 1, dmg: s.dmg, src: s, hitSet: new Set(), bounce: s.bounce || 0, seek: s.seek, target, kind: s.proj || 'jav', size: s.size || 1, splash: s.splash || 0, crit: 0, tier: s.tower && s.tower.tiers ? Math.max(...s.tower.tiers) : 0, trail: [] });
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
    if (!p.target || p.target.dead) p.target = nearestBloon(p.x, p.y, p.src.hom ? 520 : 260, p.hitSet, p.src.camo);
    if (p.target) { const want = Math.atan2(p.target.y - p.y, p.target.x - p.x), cur = Math.atan2(p.vy, p.vx); let d = want - cur; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; const a = cur + Math.max(-(p.src.hom || 8) * dt, Math.min((p.src.hom || 8) * dt, d)) ; p.vx = Math.cos(a) * p.sp; p.vy = Math.sin(a) * p.sp; }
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
    const hr = hit(b, dmg, p.src, p); applyFreeze(b, p.src);
    if (hr !== 'frozen' && G.fx.length < 400) G.fx.push({ k: 'hit', x: b.x, y: b.y, col: p.src.hitCol || '#fff', life: 0.16, max: 0.16 });
    if (p.src.frag && p.kind !== 'shard') for (let i = 0; i < p.src.frag; i++) spawnProj({ tower: p.src.tower, dtype: 'sharp', dmg: 1, pierce: 1, speed: 380, life: 0.3, proj: 'shard' }, b.x, b.y, Math.random() * 6.283);
    p.pierce--;
    if (p.pierce <= 0) { p.dead = true; return; }
    if (p.bounce > 0) { const nb = nearestBloon(b.x, b.y, 150, p.hitSet, true); if (nb) { p.bounce--; const a = Math.atan2(nb.y - p.y, nb.x - p.x); p.vx = Math.cos(a) * p.sp; p.vy = Math.sin(a) * p.sp; p.life = Math.max(p.life, 0.5); p.target = nb; break; } }
  }
  if (p.src.edgeBounce) { if (p.eb === undefined) p.eb = p.src.edgeBounce; if (p.eb > 0 && (p.x < 0 || p.x > W)) { p.vx = -p.vx; p.x = Math.max(0, Math.min(W, p.x)); p.eb--; p.hitSet.clear(); p.life = Math.max(p.life, 0.8); G.edgeBounces = (G.edgeBounces || 0) + 1; } if (p.eb > 0 && (p.y < 0 || p.y > H)) { p.vy = -p.vy; p.y = Math.max(0, Math.min(H, p.y)); p.eb--; p.hitSet.clear(); p.life = Math.max(p.life, 0.8); G.edgeBounces = (G.edgeBounces || 0) + 1; } }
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
  if (G.fx.length < 420 && !t.def.hero) G.fx.push({ k: 'muzzle', x: t.x + Math.cos(ang) * 12, y: t.y - 22 + Math.sin(ang) * 8, a: ang, life: 0.07, max: 0.07 });
  const src = srcOf(t, e);
  t.shots++;
  if (e.drones) { for (let i = 0; i < e.drones; i++) { const da = G.time * 2 + i * 6.283 / e.drones; const dx = t.x + Math.cos(da) * 34, dy = t.y - 40 + Math.sin(da) * 12; spawnProj(src, dx, dy, Math.atan2(b.y - dy, b.x - dx), b); } sfx.zap(); return; }
  if (e.kind === 'proj') {
    const n = e.count || 1;
    for (let i = 0; i < n; i++) {
      const a = ang + (n > 1 ? (i - (n - 1) / 2) * (e.spread * Math.PI / 180) : 0);
      spawnProj(src, t.x + Math.cos(a) * 14, t.y - 14 + Math.sin(a) * 14, a, b);
      if (e.critEvery && t.shots % e.critEvery === 0) G.projs[G.projs.length - 1].crit = e.critDmg + e.dmg;
    }
    sfx.fire(e.proj, t.def.fx);
  } else if (e.kind === 'ring') {
    const n = e.count;
    for (let i = 0; i < n; i++) spawnProj(src, t.x, t.y - 10, i / n * 6.283 + (t.shots % 2) * (3.1416 / n), null);
    sfx.fire('ring', t.def.fx);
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
  if (a.kind === 'foam') { const pts = trackPts(t, e.range); if (!pts.length || !G.bloons.length) return false; const p = pts[Math.floor(Math.random() * pts.length)]; G.fields.push({ fk: 'foam', x: p.x, y: p.y, r: a.r, dmg: a.dmg, life: a.dur, max: a.dur, tick: 0, tickRate: 0.25, src: srcOf(t, e, { dtype: 'normal', decamoHit: true, stripRegrow: true, burn: 0, splash: 0, knock: 0, stun: 0, slow: 0 }) }); G.foams = (G.foams || 0) + 1; return true; }
  if (a.kind === 'btrap') { if (G.fields.some(f => f.fk === 'btrap' && f.owner === t)) return false; const pts = trackPts(t, e.range); if (!pts.length) return false; const p = pts[Math.floor(Math.random() * pts.length)]; G.fields.push({ fk: 'btrap', owner: t, x: p.x, y: p.y, r: a.big ? 40 : 28, fill: 0, cap: a.cap, cash: a.cash, big: a.big, life: 1e9, max: 1e9, tick: 0 }); G.trapsLaid = (G.trapsLaid || 0) + 1; return true; }
  if (a.kind === 'autohook') { const ok = hook(t, a.n, b => b.type === 'moab' || b.type === 'bfb' || b.type === 'zomg', 1); if (ok) G.autoHooks = (G.autoHooks || 0) + 1; return ok; }
  if (a.kind === 'gmissile') { const b = pickTarget(t, e, t.x, t.y, 2000); if (!b) return false; spawnProj(srcOf(t, e, a), t.x, t.y - 14, Math.atan2(b.y - t.y, b.x - t.x), b); G.gmissiles = (G.gmissiles || 0) + 1; return true; }
  if (a.kind === 'nmine') { if (!G.running && !G.bloons.length) return false; if (G.fields.filter(f => f.owner === t).length >= a.max) return false; const pts = trackPts(t, e.range); if (!pts.length) return false; const p = pts[Math.floor(Math.random() * pts.length)]; makePile(t, Object.assign({}, e, { mine: a.mine, dmg: 1, longLife: false }), p.x, p.y, 1, 20); G.navalMines = (G.navalMines || 0) + 1; return true; }
  if (a.kind === 'gcrate') { if (!G.running || G.chimps) return false; const an = Math.random() * 6.283, d = 40 + Math.random() * 60; G.coins.push({ x: t.x, y: t.y - 20, tx: Math.max(30, Math.min(W - 30, t.x + Math.cos(an) * d)), ty: Math.max(30, Math.min(H - 30, t.y + Math.sin(an) * d * 0.7)), val: a.val, age: 0, auto: true, crate: true, t }); G.crates = (G.crates || 0) + 1; return true; }
  if (a.kind === 'gshift') { if (!G.bloons.length) return false; darkshift(t); G.gshifts = (G.gshifts || 0) + 1; return true; }
  if (a.kind === 'meteor') { const pool = G.bloons.filter(o => !o.dead && (!o.camo || e.camo) && Math.hypot(o.x - t.x, o.y - t.y) < e.range * 1.5); if (!pool.length) return false; const s = srcOf(t, e, { dtype: 'normal', knock: 0 }); for (let i = 0; i < a.n; i++) { const m = pool[Math.floor(Math.random() * pool.length)]; G.fx.push({ k: 'meteor', x: m.x, y: m.y, r: a.r, life: 0.5, max: 0.5 }); for (const o of G.bloons.slice()) if (!o.dead && Math.abs(o.x - m.x) < a.r && Math.hypot(o.x - m.x, o.y - m.y) < a.r) hit(o, a.dmg, s, null); } G.meteors = (G.meteors || 0) + 1; sfx.boom(); return true; }
  if (a.kind === 'mireAll') { if (!G.bloons.length) return false; mireAll(t, a); return true; }
  if (a.kind === 'brew') { const cand = G.towers.filter(o => o !== t && o.base.kind !== 'support' && o.base.kind !== 'farm' && Math.hypot(o.x - t.x, o.y - t.y) <= e.range && !(o.brew && o.brew.until > G.time + 1)); if (!cand.length) return false; const o = cand[0]; o.brew = { until: G.time + a.dur, dmg: a.dmg, pierce: a.pierce, range: a.range, rate: a.rate, lead: a.lead, moab: a.moab }; G.fx.push({ k: 'brewfly', x: t.x, y: t.y - 30, x2: o.x, y2: o.y - 30, life: 0.45, max: 0.45 }); G.dirty = true; return true; }
  const b = pickTarget(t, Object.assign({}, e, { range: e.range }));
  if (!b) return false;
  if (a.kind === 'nova') { let n = a.pierce || 999; const s = srcOf(t, e, { knock: 0 }); for (const o of G.bloons.slice()) { if (n <= 0) break; if (o.dead || (o.camo && !e.camo)) continue; if (Math.hypot(o.x - t.x, o.y - t.y) > a.r + BT[o.type].r) continue; hit(o, a.dmg, s, null); n--; } G.fx.push({ k: 'nova', x: t.x, y: t.y, r: a.r, life: 0.35, max: 0.35, col: '#ff8a2a' }); return true; }
  if (a.kind === 'chain') { const s = srcOf(t, e, { dtype: 'normal', burn: 0, knock: 0, slow: 0 }); const seen = new Set([b.id]); G.fx.push({ k: 'bolt', x: t.x, y: t.y - 40, x2: b.x, y2: b.y, life: 0.2, max: 0.2 }); hit(b, a.dmg, s, null); let cur = b; for (let i = 0; i < a.n; i++) { const nb = nearestBloon(cur.x, cur.y, 130, seen, e.camo); if (!nb) break; seen.add(nb.id); G.fx.push({ k: 'bolt', x: cur.x, y: cur.y, x2: nb.x, y2: nb.y, life: 0.2, max: 0.2 }); hit(nb, a.dmg, s, null); cur = nb; } sfx.zap(); return true; }
  if (a.kind === 'vine') { let v = null; for (const o of G.bloons) if (!o.dead && !BT[o.type].moab && (!o.camo || e.camo) && Math.hypot(o.x - t.x, o.y - t.y) <= e.range + 20 && (!v || BT[o.type].tier > BT[v.type].tier)) v = o; if (!v) return false; G.fx.push({ k: 'vine', x: v.x, y: v.y, life: 0.5, max: 0.5 }); G.fields.push({ fk: 'briar', x: v.x, y: v.y, r: 20, dmg: 1, life: a.briar, max: a.briar, tick: 0, tickRate: 0.15, pierce: a.bp, src: srcOf(t, e, { dtype: 'normal', burn: 0, knock: 0 }) }); hit(v, 9999, srcOf(t, e, { dtype: 'normal' }), null, true); G.vines = (G.vines || 0) + 1; return true; }
  if (a.kind === 'field') { G.fields.push({ fk: a.fk, x: b.x, y: b.y, r: a.r, dmg: a.dmg, life: a.dur, max: a.dur, tick: 0, pierce: a.pierce, src: srcOf(t, e, { dtype: a.dtype, burn: 0, splash: 0 }) }); return true; }
  if (a.kind === 'sticky') { let m = null; for (const o of G.bloons) if (!o.dead && BT[o.type].moab && !o.sticky && Math.hypot(o.x - t.x, o.y - t.y) <= e.range + 60 && (!m || o.hp > m.hp)) m = o; if (!m) return false; m.sticky = { t: a.fuse, dmg: a.dmg, src: srcOf(t, e, { dtype: 'normal' }) }; return true; }
  if (a.kind === 'firewall') { G.fields.push({ x: b.x, y: b.y, r: a.r, dmg: a.dmg, life: a.dur, tick: 0, src: srcOf(t, e, { dtype: 'normal', burn: 0 }) }); return true; }
  const s = srcOf(t, e, a); const n = a.count || 1; const ang = Math.atan2(b.y - t.y, b.x - t.x);
  for (let i = 0; i < n; i++) spawnProj(s, t.x, t.y - 14, ang + (n > 1 ? (i - (n - 1) / 2) * (a.spread || 10) * Math.PI / 180 : 0), b);
  return true;
}
// ---------- abilities ----------
export function useAbility(t, a) {
  if (!t || (t.acd[a.id] || 0) > 0 || G.over) { sfx.deny(); return false; }
  t.acd[a.id] = a.cd * (G.M.overclock ? 0.85 : 1) * kbMin(t, 'abilityCd'); if (a.dur) t.aact[a.id] = a.dur;
  const src = srcOf(t, t.eff, { dtype: 'normal', moab: 0, cer: 0 });
  if (a.type === 'kit') { const A = abilityFor(t.def.id, a.kit); if (A && A.run) A.run(t, a, kctx); G.fx.push({ k: 'banner', txt: a.name, life: 1.4, max: 1.4 }); sfx.ability(); emit('ability', { t, a }); G.dirty = true; return true; }
  if (a.type === 'rain') { const list = G.bloons.filter(b => !b.dead).sort(() => Math.random() - 0.5).slice(0, a.n); for (const b of list) { G.fx.push({ k: 'rain', x: b.x, y: b.y, life: 0.4, max: 0.4 }); hit(b, a.dmg, src, null); } }
  else if (a.type === 'strike') { const m = strongest(); if (m) { G.fx.push({ k: 'boom', x: m.x, y: m.y, r: 70, life: 0.6, max: 0.6, col: '#ffd23a' }); hit(m, a.dmg, src, null, true); } }
  else if (a.type === 'moabAll') { for (const b of G.bloons.slice()) if (BT[b.type].moab && !b.dead) { G.fx.push({ k: 'boom', x: b.x, y: b.y, r: 50, life: 0.5, max: 0.5 }); hit(b, a.dmg, src, null, true); } }
  else if (a.type === 'freezeAll') { for (const b of G.bloons.slice()) { if (BT[b.type].moab) { b.slowT = a.dur; b.slowM = 0.5; } else { b.frozen = a.dur; } hit(b, a.dmg, src, null); } G.fx.push({ k: 'flash', col: 'rgba(190,240,255,.55)', life: 0.6, max: 0.6 }); sfx.freeze(); }
  else if (a.type === 'mireAll') { mireAll(t, a); }
  else if (a.type === 'carpet') { for (let i = 0; i < a.n; i++) { const p = G.map.built[i % G.map.built.length]; const q = posAt(p, Math.random() * p.length); G.fx.push({ k: 'boom', x: q[0], y: q[1], r: a.r, life: 0.5 + Math.random() * 0.4, max: 0.9, col: '#ffb02e' }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q[0], b.y - q[1]) < a.r) hit(b, a.dmg, src, null, true); } G.shake = 12; G.carpets = (G.carpets || 0) + 1; sfx.boom(); }
  else if (a.type === 'orbital') { for (const b of G.bloons.slice()) if (!b.dead && BT[b.type].moab) { G.fx.push({ k: 'bolt', x: b.x, y: -20, x2: b.x, y2: b.y, life: 0.5, max: 0.5 }); G.fx.push({ k: 'boom', x: b.x, y: b.y, r: 80, life: 0.6, max: 0.6, col: '#7df1ff' }); hit(b, a.dmg, src, null, true); } if (!G.chimps) { const a2 = Math.random() * 6.283; G.coins.push({ x: t.x, y: t.y - 20, tx: Math.max(30, Math.min(W - 30, t.x + Math.cos(a2) * 60)), ty: Math.max(30, Math.min(H - 30, t.y + Math.sin(a2) * 40)), val: a.crate, age: 0, auto: false, magnet: true, t, crate: true }); } G.fx.push({ k: 'flash', col: 'rgba(125,241,255,.35)', life: 0.5, max: 0.5 }); G.orbitals = (G.orbitals || 0) + 1; }
  else if (a.type === 'overclock') { const c = G.towers.filter(o => o !== t && !o.def.hero && o.base.kind !== 'support' && o.base.kind !== 'farm').sort((p, q) => q.spent - p.spent)[0]; if (c) { c.overclock = G.time + a.dur; burst(c, '#7df1ff', 'Overclock'); G.overclocks = (G.overclocks || 0) + 1; } }
  else if (a.type === 'siphon') { G.siphon = G.time + a.dur; G.fx.push({ k: 'flash', col: 'rgba(255,220,90,.3)', life: 0.5, max: 0.5 }); G.fx.push({ k: 'banner', txt: 'Siphon Surge: double defeat cash', life: 1.6, max: 1.6 }); }
  else if (a.type === 'bounty') { if (!G.chimps) { earn(a.amt); G.lives += a.lives; } G.fx.push({ k: 'text', x: t.x, y: t.y - 40, txt: G.chimps ? 'No income in CHIMPS' : '+$' + a.amt + '  +' + a.lives + ' lives', col: '#9dff6a', life: 1.4, max: 1.4 }); sfx.cash(); }
  else if (a.type === 'meteor') { const m = strongest(); if (m) { G.fx.push({ k: 'boom', x: m.x, y: m.y, r: a.r, life: 0.8, max: 0.8, col: '#ff7a2a' }); G.fx.push({ k: 'flash', col: 'rgba(255,140,40,.45)', life: 0.6, max: 0.6 }); G.shake = 14; for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - m.x, b.y - m.y) < a.r) hit(b, a.dmg, src, null, true); } }
  else if (a.type === 'cash') { if (G.chimps) return true; earn(a.amt); G.fx.push({ k: 'text', x: t.x, y: t.y - 40, txt: '+$' + a.amt, col: '#ffe066', life: 1.4, max: 1.4 }); sfx.cash(); }
  else if (a.type === 'smite') { for (const b of G.bloons.slice()) { if (b.dead) continue; G.fx.push({ k: 'rain', x: b.x, y: b.y, life: 0.4, max: 0.4 }); hit(b, BT[b.type].moab ? a.dmg : a.all, src, null, true); } G.fx.push({ k: 'flash', col: 'rgba(255,240,180,.5)', life: 0.5, max: 0.5 }); }
  else if (a.type === 'stunAll') { for (const b of G.bloons) { if (BT[b.type].bad) continue; if (BT[b.type].moab) { b.slowT = a.dur; b.slowM = 0.5; } else b.stun = Math.max(b.stun, a.dur); } G.fx.push({ k: 'flash', col: 'rgba(120,220,120,.4)', life: 0.5, max: 0.5 }); }
  else if (a.type === 'sabotage') { G.sabotage = a.dur; G.sabMult = a.mult; G.sabWeaken = a.weaken || 1; G.fx.push({ k: 'flash', col: 'rgba(60,20,90,.45)', life: 0.6, max: 0.6 }); }
  else if (a.type === 'transform') { const near = G.towers.filter(o => o !== t && o.base.kind !== 'support' && o.base.kind !== 'farm').sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y)).slice(0, a.n).concat([t]); for (const o of near) { o.transform = { until: G.time + a.dur, mult: a.mult, dmg: a.dmg }; burst(o, '#9dff6a'); } }
  else if (a.type === 'spikeStorm') { spikeStorm(t, a.n); }
  else if (a.type === 'annihilate') { G.fx.push({ k: 'nova', x: t.x, y: t.y, r: a.r, life: 0.6, max: 0.6, col: '#c58cff' }); G.fx.push({ k: 'flash', col: 'rgba(120,60,200,.35)', life: 0.5, max: 0.5 }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - t.x, b.y - t.y) < a.r) hit(b, a.dmg, src, null, true); }
  else if (a.type === 'gz') { G.fx.push({ k: 'flash', col: a.stun ? 'rgba(255,250,230,.85)' : 'rgba(255,240,200,.7)', life: 0.9, max: 0.9 }); for (let i = 0; i < 4; i++) G.fx.push({ k: 'ring', x: 640, y: 360, r: 20 + i * 40, R: 700 + i * 120, life: 0.9 + i * 0.2, max: 0.9 + i * 0.2, col: ['#ffffff', '#ffe27a', '#ff8a2a', '#ff3a3a'][i] }); G.fx.push({ k: 'boom', x: 640, y: 360, r: 520, life: 0.9, max: 0.9 }); G.fx.push({ k: 'banner', txt: a.name, life: 1.6, max: 1.6 }); G.shake = a.stun ? 26 : 18; for (const b of G.bloons.slice()) if (!b.dead) hit(b, a.dmg, src, null, true); if (a.stun) for (const b of G.bloons) if (!b.dead && BT[b.type].moab && b.type !== 'boss') { b.stun = Math.max(b.stun, a.stun); G.tsarStunned = (G.tsarStunned || 0) + 1; } G.groundZeros = (G.groundZeros || 0) + 1; sfx.boom(); }
  else if (a.type === 'finalstrike') { const m = G.bloons.filter(b => !b.dead && BT[b.type].moab).sort((p, q) => (q.type === 'boss') - (p.type === 'boss') || q.hp - p.hp)[0] || strongest(); if (m) { const fx0 = m.x, fy0 = m.y; G.fx.push({ k: 'bolt', x: m.x, y: -30, x2: m.x, y2: m.y, life: 0.7, max: 0.7 }); G.fx.push({ k: 'boom', x: fx0, y: fy0, r: 220, life: 1, max: 1, col: '#c6ff6a' }); G.fx.push({ k: 'flash', col: 'rgba(200,255,120,.5)', life: 0.8, max: 0.8 }); G.shake = 22; hit(m, a.dmg, src, null, true); G.fields.push({ fk: 'fallout', x: fx0, y: fy0, r: a.r, dmg: a.fdmg, life: a.fall, max: a.fall, tick: 0, tickRate: 0.25, src: Object.assign({}, src, { dtype: 'normal', moab: 0, proj: null }) }); G.finalStrikes = (G.finalStrikes || 0) + 1; G.fx.push({ k: 'banner', txt: 'Final Strike', life: 1.6, max: 1.6 }); sfx.boom(); } }
  else if (a.type === 'leap') { const m = strongest(); if (m) { G.fx.push({ k: 'dash', x: t.x, y: t.y - 30, x2: m.x, y2: m.y, life: 0.45, max: 0.45 }); G.fx.push({ k: 'ring', x: m.x, y: m.y, r: 10, R: a.r + 30, life: 0.5, max: 0.5, col: '#ffd0ff' }); const mx = m.x, my = m.y; for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - mx, b.y - my) < a.r + BT[b.type].r * 0.5) hit(b, a.dmg, src, null, true); G.fields.push({ fk: 'blades', x: mx, y: my, r: 70, dmg: a.sdmg, life: a.storm, max: a.storm, tick: 0, tickRate: 0.1, src: Object.assign({}, src, { dtype: 'normal', proj: null }) }); G.leaps = (G.leaps || 0) + 1; G.shake = 8; sfx.ability(); } }
  else if (a.type === 'charge') { G.dashes = G.map.built.map((p, i) => ({ path: i, d: 0, dmg: a.dmg, all: a.all, src: Object.assign({}, src, { proj: null }), hit: new Set() })); G.charges = (G.charges || 0) + 1; G.fx.push({ k: 'banner', txt: 'Sword Charge', life: 1.6, max: 1.6 }); sfx.ability(); }
  else if (a.type === 'bombrun') { let k = 0; for (const p of G.map.built) for (let d = 20; d < p.length; d += 46) { const q = posAt(p, d); if (k++ % 2 === 0) G.fx.push({ k: 'boom', x: q[0], y: q[1], r: a.r, life: 0.5 + (d / p.length) * 0.6, max: 1.1 }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q[0], b.y - q[1]) < a.r) hit(b, BT[b.type].moab ? a.dmg : a.all, src, null, true); } G.shake = 18; G.bombRuns = (G.bombRuns || 0) + 1; G.fx.push({ k: 'banner', txt: 'Carpet Bombing Run', life: 1.6, max: 1.6 }); sfx.boom(); }
  else if (a.type === 'rstorm') { const base = t.gang ?? -Math.PI / 2, s = srcOf(t, t.eff, { proj: 'missile', dmg: a.dmg, splash: 40, pierce: 15, speed: 700, life: 1.4, dtype: 'normal', seek: false, knock: 0, moab: 4 }); for (let i = 0; i < a.n; i++) spawnProj(s, t.x, t.y - 22, base + (Math.random() - 0.5) * 0.9, null); G.rstorms = (G.rstorms || 0) + 1; G.fx.push({ k: 'banner', txt: 'Rocket Storm', life: 1.4, max: 1.4 }); sfx.boom(); }
  else if (a.type === 'oblit') { (G.sweeps || (G.sweeps = [])).push({ t, ang: t.gang ?? 0, left: a.dur, dmg: a.dmg, all: a.all, src: Object.assign({}, src, { proj: null }) }); G.oblits = (G.oblits || 0) + 1; G.fx.push({ k: 'banner', txt: 'Obliteration Beam', life: 1.6, max: 1.6 }); G.fx.push({ k: 'flash', col: 'rgba(255,80,90,.35)', life: 0.6, max: 0.6 }); G.shake = 14; sfx.ability(); }
  else if (a.type === 'eoc') { const pool = G.towers.filter(o => o !== t && !o.def.hero && o.base.kind !== 'support' && o.base.kind !== 'farm'); const c = pool.sort((p, q) => q.spent - p.spent || Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y))[0]; if (c) { c.overclock = G.time + a.dur; c.ocMul = a.mult; if (a.ultra) { c.ubStacks = Math.min(10, (c.ubStacks || 0) + 1); G.ultraMax = Math.max(G.ultraMax || 0, c.ubStacks); } G.dirty = true; burst(c, '#ffd23a', a.ultra ? 'Ultraboost ' + c.ubStacks : 'Overclock'); G.eocs = (G.eocs || 0) + 1; G.lastOc = c; } }
  else if (a.type === 'megaod') { t.megaOd = G.time + a.dur; for (let i = 0; i < 3; i++) G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 20 + i * 20, R: a.r + i * 40, life: 0.7 + i * 0.2, max: 0.7 + i * 0.2, col: ['#ffd23a', '#7df1ff', '#ffffff'][i] }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - t.x, b.y - t.y) < a.r) hit(b, a.dmg, src, null, true); G.megaOds = (G.megaOds || 0) + 1; G.shake = 14; G.fx.push({ k: 'banner', txt: 'Mega-Sentry Overdrive', life: 1.6, max: 1.6 }); sfx.ability(); }
  else if (a.type === 'chinook') supplyDrop(t, a);
  else if (a.type === 'popawe') { t.awe = G.time + a.dur; t.aweEvery = a.every; t.aweT = 0; t.aweSrc = { r: a.r, dmg: a.dmg, stun: a.stun, moabStun: a.moabStun, dtype: 'normal', camo: true, big: a.id === 'cata' }; G.aweCasts = (G.aweCasts || 0) + 1; G.shake = 10; sfx.horn(); G.fx.push({ k: 'banner', txt: a.name, life: 1.8, max: 1.8 }); }
  else if (a.type === 'stomp') stomp(t, a);
  else if (a.type === 'roar') roar(t, a);
  else if (a.type === 'surge') { t.surgeT = G.time + a.dur; G.spiritSurges = (G.spiritSurges || 0) + 1; G.dirty = true; sfx.horn(); G.fx.push({ k: 'banner', txt: 'Spirit Surge', life: 1.4, max: 1.4 }); for (const k of G.totems || []) if (k.t === t) G.fx.push({ k: 'ring', x: k.x, y: k.y, r: 6, R: 90, life: 0.6, max: 0.6, col: '#ffffff' }); }
  else if (a.type === 'guardian') guardian(t, a);
  else if (a.type === 'eclipse') eclipse(t, a);
  else if (a.type === 'supernova') { t.novaT = G.time + a.dur; t.nova = a; G.novas = (G.novas || 0) + 1; sfx.horn(); G.fx.push({ k: 'banner', txt: 'Supernova Convergence', life: 1.8, max: 1.8 }); G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 20, R: 220, life: 0.8, max: 0.8, col: '#ffd23a' }); G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 10, R: 180, life: 0.9, max: 0.9, col: '#9fd8ff' }); }
  else if (a.type === 'airsup') airSup(t, a);
  else if (a.type === 'colossal') { hook(t, 1, () => true, 1); }
  else if (a.type === 'transmute') { let n = 0; for (const b of G.bloons) if (!b.dead && BT[b.type].moab && !BT[b.type].bad) { G.fx.push({ k: 'bolt', x: t.x, y: t.y - 30, x2: b.x, y2: b.y, life: 0.5, max: 0.5 }); G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 10, R: 70, life: 0.5, max: 0.5, col: '#ffd23a' }); b.type = 'red'; b.hp = b.maxhp = 1; b.fort = false; b.regrow = false; b.sticky = null; n++; } G.transmuted = (G.transmuted || 0) + n; G.fx.push({ k: 'flash', col: 'rgba(255,220,80,.45)', life: 0.7, max: 0.7 }); G.fx.push({ k: 'banner', txt: 'Transmute Beam', life: 1.6, max: 1.6 }); sfx.ability(); }
  else if (a.type === 'overdrive') { G.overdrive = G.time + a.dur; G.dirty = true; G.fx.push({ k: 'flash', col: 'rgba(255,240,170,.5)', life: 0.7, max: 0.7 }); G.fx.push({ k: 'banner', txt: 'Beacon Overdrive', life: 1.6, max: 1.6 }); }
  else if (a.type === 'bailout') { if (!G.chimps) { earn(a.cash); G.lives += a.lives; } G.fx.push({ k: 'text', x: t.x, y: t.y - 40, txt: G.chimps ? 'No income in CHIMPS' : '+$' + a.cash + '  +' + a.lives + ' lives', col: '#ffe066', life: 1.6, max: 1.6 }); G.fx.push({ k: 'flash', col: 'rgba(255,215,80,.4)', life: 0.6, max: 0.6 }); sfx.cash(); }
  else if (a.type === 'nuke') { const m = G.bloons.filter(b => !b.dead && BT[b.type].moab).sort((p, q) => (q.type === 'boss') - (p.type === 'boss') || q.hp - p.hp)[0]; if (m) { G.fx.push({ k: 'bolt', x: m.x, y: -30, x2: m.x, y2: m.y, life: 0.6, max: 0.6 }); G.fx.push({ k: 'boom', x: m.x, y: m.y, r: a.r + 40, life: 0.8, max: 0.8, col: '#fff0a0' }); G.fx.push({ k: 'flash', col: 'rgba(255,250,220,.6)', life: 0.7, max: 0.7 }); G.shake = 16; G.nukes = (G.nukes || 0) + 1; hit(m, a.dmg, src, null, true); for (const b of G.bloons.slice()) if (!b.dead && b !== m && Math.hypot(b.x - m.x, b.y - m.y) < a.r) hit(b, 500, src, null, true); sfx.boom(); } }
  else if (a.type === 'naval') { for (const o of G.towers) if (Math.hypot(o.x - t.x, o.y - t.y) <= a.r) { o.naval = { until: G.time + a.dur, w: !!o.def.waterOnly }; G.fx.push({ k: 'ring', x: o.x, y: o.y, r: 8, R: 40, life: 0.5, max: 0.5, col: o.def.waterOnly ? '#7df1ff' : '#ffd23a' }); } G.navalUses = (G.navalUses || 0) + 1; G.dirty = true; G.fx.push({ k: 'nova', x: t.x, y: t.y, r: a.r, life: 0.6, max: 0.6, col: '#7df1ff' }); }
  else if (a.type === 'megamine') { const m = strongest(); if (m) { const p = G.map.built[m.path]; const q = posAt(p, Math.min(p.length - 10, m.d + 50)); G.fields.push({ fk: 'pile', mega: true, x: q[0], y: q[1], r: 30, dmg: 1, life: 30, max: 30, tick: 0, tickRate: 0.05, pierce: 1, maxp: 1, longLife: true, mine: { dmg: a.dmg, r: a.r, stun: a.stun }, owner: t, tier: 5, src: srcOf(t, t.eff, { burn: 0, splash: 0, knock: 0 }) }); G.megaMines = (G.megaMines || 0) + 1; } }
  else if (a.type === 'harpoon') { const pool = G.bloons.filter(b => !b.dead && BT[b.type].moab && !BT[b.type].bad && (a.big || b.type === 'moab' || b.type === 'bfb')).sort((p, q) => BT[q.type].tier - BT[p.type].tier || q.d - p.d).slice(0, a.n); for (const b of pool) { const r0 = Math.round(rbe(b.type, b.fort)), v = Math.round(r0 * a.cash); b.dead = true; G.pops++; t.pops += r0; G.harpooned = (G.harpooned || 0) + 1; if (!G.chimps) earn(v); G.fx.push({ k: 'bolt', x: t.x, y: t.y - 20, x2: b.x, y2: b.y, life: 0.6, max: 0.6 }); G.fx.push({ k: 'boom', x: b.x, y: b.y, r: 70, life: 0.6, max: 0.6, col: '#ffd23a' }); G.fx.push({ k: 'text', x: b.x, y: b.y - 40, txt: G.chimps ? 'Takedown' : '+$' + v, col: '#ffe066', life: 1.4, max: 1.4 }); } G.shake = 8; sfx.boom(); }
  else if (a.type === 'iceAge') { const s2 = Object.assign({}, src, { popFrozen: true, dtype: 'normal' }); for (const b of G.bloons.slice()) { if (b.dead) continue; if (BT[b.type].bad) b.chill = G.time + a.dur; else if (BT[b.type].moab) { b.slowT = a.dur; b.slowM = 0.35; } else { b.frozen = a.dur; b.brittle = Math.max(b.brittle || 0, 6); } hit(b, a.dmg, s2, null); } G.iceAges = (G.iceAges || 0) + 1; G.fx.push({ k: 'flash', col: 'rgba(170,235,255,.6)', life: 0.9, max: 0.9 }); G.fx.push({ k: 'banner', txt: 'Ice Age', life: 1.6, max: 1.6 }); sfx.freeze(); }
  else if (a.type === 'cataclysm') { mireAll(t, { len: a.len, bonus: a.bonus }); for (const b of G.bloons.slice()) { if (b.dead || BT[b.type].bad) continue; b.stun = Math.max(b.stun, a.dur); hit(b, a.dmg, src, null); } G.cataclysms = (G.cataclysms || 0) + 1; G.fx.push({ k: 'flash', col: 'rgba(120,220,60,.45)', life: 0.8, max: 0.8 }); G.fx.push({ k: 'banner', txt: 'Mire Cataclysm', life: 1.6, max: 1.6 }); }
  else if (a.type === 'supernova') { G.fx.push({ k: 'nova', x: t.x, y: t.y, r: 1400, life: 0.9, max: 0.9, col: '#ffe9a8' }); G.fx.push({ k: 'flash', col: 'rgba(255,240,200,.75)', life: 1, max: 1 }); G.fx.push({ k: 'banner', txt: 'Supernova', life: 1.6, max: 1.6 }); G.shake = 22; for (const b of G.bloons.slice()) if (!b.dead) hit(b, BT[b.type].moab ? a.dmg : a.all, src, null, true); G.supernovas = (G.supernovas || 0) + 1; sfx.boom(); }
  else if (a.type === 'darkshift') { darkshift(t); }
  else if (a.type === 'phoenix') { G.phoenixes.push({ t, life: a.dur, dmg: a.dmg, ang: 0, cd: 0, x: t.x, y: t.y }); }
  G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 10, R: 120, life: 0.6, max: 0.6, col: '#ffffff' });
  sfx.ability(); emit('ability', { t, a }); G.dirty = true;
  return true;
}
function mireAll(t, a) { for (const b of G.bloons) { if (b.dead || BT[b.type].bad) continue; b.slowT = Math.max(b.slowT, a.len); b.slowM = Math.min(b.slowM, BT[b.type].moab ? 0.7 : 0.45); b.mired = G.time + a.len; b.miredAmt = a.bonus || 2; } G.fx.push({ k: 'flash', col: 'rgba(110,200,60,.28)', life: 0.5, max: 0.5 }); G.mires = (G.mires || 0) + 1; }
function strongest() { let m = null; for (const b of G.bloons) if (!b.dead && (!m || BT[b.type].tier > BT[m.type].tier || (BT[b.type].tier === BT[m.type].tier && b.d > m.d))) m = b; return m; }
// ---------- main step ----------
export function step(dt) {
  if (!G || G.over || G.paused) return;
  G.time += dt; G.stepN++;
  if (G.dirty || G.stepN % 6 === 0) { computeEff(); G.dirty = false; }
  if (G.running) {
    G.rtime += dt;
    while (G.spawns.length && G.spawns[0].t <= G.rtime) { const s = G.spawns.shift(); let ty = s.type; if (G.siphon > G.time && !BT[ty].moab) { const k = BT[ty].kids; G.siphoned = (G.siphoned || 0) + 1; if (!k.length) continue; ty = k[0]; } const nb = makeBloon(ty, s, s.path, 0); G.bloons.push(nb); onSpawn(nb); }
  }
  // balloons
  const sc = speedScale(G.round);
  for (const b of G.bloons) {
    if (b.dead) continue;
    // Knockback budget: an enemy can be pushed back at most 2000 px in its life (carriers and bosses 450 px), so
    // stacked pushes, drags and rewinds cannot pin a wave at the entrance forever.
    if (b.lastD !== undefined && b.d < b.lastD) { const cap = BT[b.type].moab ? 450 : 2000, used = b.knocked || 0, back = b.lastD - b.d; if (used + back > cap) b.d = b.lastD - Math.max(0, cap - used); b.knocked = Math.min(cap, used + back); }
    if (b.frozen > 0) { b.frozen -= dt; if (b.frozen <= 0 && b.thawSlow) { b.slowT = b.thawDur; b.slowM = 1 - b.thawSlow; } }
    if (b.stun > 0) b.stun -= dt;
    if (b.slowT > 0) { b.slowT -= dt; if (b.slowT <= 0) b.slowM = 1; }
    let v = BT[b.type].speed * BASE_SPEED * sc * (BT[b.type].bad ? 1 : b.slowM * (G.sabotage > 0 ? G.sabMult : 1));
    if (BT[b.type].bad && b.chill > G.time) v *= 0.85;
    if (b.vortex) v *= 1.7; if (b.wind > G.time) v *= 1.5;
    if (G.timeStop > G.time) v *= 0.3;
    if (b.speedMul) v *= b.speedMul;
    if ((b.frozen > 0 || b.stun > 0) && !BT[b.type].bad) v = 0;
    b.d += v * dt; b.lastD = b.d;
    if (G.noLeakUntil > G.time && b.d >= G.map.built[b.path].length - 2) b.d = G.map.built[b.path].length - 2;
    const path = G.map.built[b.path];
    if (b.d >= path.length) { b.dead = true; b.leaked = true;
      if (b.type === 'boss') { G.boss = null; if (!G.sandbox) { G.lives = 0; G.over = true; clearSave(); sfx.leak(); emit('lose', {}); } continue; }
      const bh = G.towers.find(t => t.base.blackHole); if (bh && G.blackHoleCd <= 0) { G.blackHoleCd = bh.base.blackHole; G.swallowed = (G.swallowed || 0) + 1; G.fx.push({ k: 'hole', x: b.x, y: b.y, life: 1, max: 1 }); sfx.boom(); continue; }
      let l = Math.ceil(rbe(b.type, b.fort)); if (G.shield > 0) { const a = Math.min(G.shield, l); G.shield -= a; l -= a; } G.lives -= l; G.livesLost += l; sfx.leak(); emit('leak', { l }); if (G.kitOn.leak) for (const fn of G.kitOn.leak) fn(b, l, kctx); if (G.lives <= 0) { G.lives = 0; G.over = true; clearSave(); emit('lose', {}); } continue; }
    const p = posAt(path, b.d); b.x = p[0]; b.y = p[1]; b.ang = p[2];
    if (BT[b.type].bad && b.type !== 'boss') bossTick(b, dt, G, bossApi);
    if (b.regrow && !BT[b.type].moab) { b.rgT += dt; if (b.rgT >= 3) { b.rgT = 0; const n = regrowNext(b.type, b.origin); if (n) { b.type = n; if (BT[n].hp) { b.hp = b.maxhp = b.fort ? BT[n].fhp : BT[n].hp; } } } }
    if (b.burnT > 0) { b.burnT -= dt; b.burnAcc += b.burnDps * dt; if (b.burnAcc >= 1) { const d = Math.floor(b.burnAcc); b.burnAcc -= d; hit(b, d, Object.assign({}, b.burnSrc, { burn: 0, stun: 0, knock: 0, dtype: 'normal' }), null, true); } }
    if (b.decayT > 0) { b.decayT -= dt; b.decayAcc = (b.decayAcc || 0) + b.decayDps * dt; if (b.decayAcc >= 1) { const d = Math.floor(b.decayAcc); b.decayAcc -= d; hit(b, d, Object.assign({}, b.decaySrc || {}, { dtype: 'true', noHook: true, burn: 0, stun: 0, knock: 0 }), null, true); } }
  }
  buildGrid();
  // fields (fire walls)
  for (const f of G.fields) { if (f.fk === 'btrap') { trapTick(f); continue; } if (f.fk === 'mfire') { fireTick(f, dt); continue; } if (f.fk === 'ctrap') { for (const b of G.bloons) if (f.n > 0 && !b.dead && b.camo && Math.hypot(b.x - f.x, b.y - f.y) < f.r + BT[b.type].r * 0.5) { b.camo = false; f.n--; G.decamoed = (G.decamoed || 0) + 1; G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 6, R: 30, life: 0.4, max: 0.4, col: '#7df1ff' }); } if (f.n <= 0) f.life = 0; continue; } f.life -= dt; f.tick -= dt; if (f.tick <= 0) { f.tick = f.tickRate || 0.15; for (const b of near(f.x, f.y, f.x, f.y, f.r)) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < f.r + BT[b.type].r * 0.5) { hit(b, f.dmg, f.src, null); if (f.pierce !== undefined && --f.pierce <= 0) { f.life = 0; if (f.mine) mineBoom(f); break; } } } }
  G.fields = G.fields.filter(f => f.life > 0);
  if (G.dashes && G.dashes.length) { for (const ds of G.dashes) { const p = G.map.built[ds.path]; const d0 = ds.d; ds.d += 1400 * dt; const q = posAt(p, Math.min(ds.d, p.length - 1)); G.fx.push({ k: 'dash', x: ds.px ?? q[0], y: ds.py ?? q[1], x2: q[0], y2: q[1], life: 0.6, max: 0.6 }); ds.px = q[0]; ds.py = q[1]; G.dashPos = q; for (const b of G.bloons) if (!b.dead && !ds.hit.has(b.id) && b.path === ds.path && b.d >= d0 - 70 && b.d <= ds.d + 70) { ds.hit.add(b.id); hit(b, BT[b.type].moab ? ds.dmg : ds.all, ds.src, null, true); G.chargeHits = (G.chargeHits || 0) + 1; } } G.dashes = G.dashes.filter(ds => ds.d < G.map.built[ds.path].length); }
  if (G.sweeps && G.sweeps.length) { for (const sw of G.sweeps) { const a0 = sw.ang; sw.ang += 3.4 * dt; sw.left -= dt; const ox = sw.t.x, oy = sw.t.y - 22; sw.t.beamVis = { x0: ox, y0: oy, x1: ox + Math.cos(sw.ang) * 1600, y1: oy + Math.sin(sw.ang) * 1600, w: 34, col: '#ff3a5a', until: G.time + 0.06 }; for (const b of G.bloons.slice()) { if (b.dead) continue; let d = Math.atan2(b.y - oy, b.x - ox) - a0; d = ((d % 6.2832) + 6.2832) % 6.2832; if (d <= 3.4 * dt + 0.04) { hit(b, BT[b.type].moab ? sw.dmg : sw.all, sw.src, null, true); G.oblitHits = (G.oblitHits || 0) + 1; } } } G.sweeps = G.sweeps.filter(s => s.left > 0); }
  // sticky bombs
  for (const b of G.bloons) if (b.sticky && !b.dead) { b.sticky.t -= dt; if (b.sticky.t <= 0) { const sk = b.sticky; b.sticky = null; G.fx.push({ k: 'boom', x: b.x, y: b.y, r: 60, life: 0.5, max: 0.5 }); G.shake = 6; hit(b, sk.dmg, sk.src, null, true); } }
  // coins
  const magAll = G.towers.some(t => t.base.magnetAll); for (const c of G.coins) { c.age += dt; if (magAll) c.auto = true; const k = Math.min(1, c.age * 4); c.x += (c.tx - c.x) * k * 0.2; c.y += (c.ty - c.y) * k * 0.2; const hv = G.hover && Math.hypot(G.hover[0] - c.x, G.hover[1] - c.y) < (c.magnet ? 90 : 34); if (c.auto && c.age > 0.4 || hv || c.age > 8) { c.done = true; earn(c.val); sfx.cash(); G.fx.push({ k: 'coinfly', x: c.x, y: c.y, life: 0.5, max: 0.5 }); if (G.showNums) G.fx.push({ k: 'text', x: c.x, y: c.y - 6, txt: '+$' + c.val, col: '#ffe066', life: 0.9, max: 0.9 }); } }
  G.coins = G.coins.filter(c => !c.done);
  if (G.blackHoleCd > 0) G.blackHoleCd -= dt;
  if (G.timeStop > G.time && Math.floor(G.time * 2) !== Math.floor((G.time - dt) * 2)) sfx.tick();
  if (G.sandbox) G.cash = Math.max(G.cash, 999999);
  if (G.sbQueue.length) { G.sbT = (G.sbT || 0) - dt; while (G.sbQueue.length && G.sbT <= 0) { const q = G.sbQueue.shift(); { const nb = makeBloon(q.type, q, q.path, 0); G.bloons.push(nb); onSpawn(nb); } G.sbT = 0.12; } }
  if (G.sabotage > 0) { G.sabotage -= dt; if (G.sabotage <= 0) { G.sabMult = 1; G.sabWeaken = 1; } }
  if (G.marines && G.marines.length) marineStep(dt);
  if ((G.shells && G.shells.length) || (G.craters && G.craters.length)) shellStep(dt);
  // towers
  for (const t of G.towers) {
    const e = t.eff; if (!e) continue;
    for (const id in t.acd) if (t.acd[id] > 0) t.acd[id] -= dt * (G.cdMul || 1) * (G.reactor && t.def.waterOnly ? 1.15 : 1);
    for (const id in t.aact) if (t.aact[id] > 0) t.aact[id] -= dt;
    t.anim = Math.max(0, t.anim - dt * 6);
    if (t.stunT > G.time) { t.stunned = true; continue; } t.stunned = false;
    if (t.def.schema) { const k = kindFor(t); if (k && k.update) { if (!t.kinit && k.init) { t.kinit = 1; k.init(t, kctx); } k.update(t, dt, kctx); } continue; }
    if (e.kind === 'ace') { aceStep(t, e, dt); continue; }
    if (e.kind === 'gun') { gunStep(t, e, dt); continue; }
    if (e.kind === 'heli') { heliStep(t, e, dt); continue; }
    if (e.kind === 'mortar') { mortarStep(t, e, dt); continue; }
    if (e.sky || e.sea || e.land) beastStep(t, e, dt);
    if (e.totemN) totemStep(t, e, dt);
    if (t.novaT > G.time) novaStep(t, e, dt);
    if (e.sentry || e.megas) engExtras(t, e, dt);
    if (e.kind === 'support') continue;
    if (e.kind === 'spike') { t.cd -= dt; if (t.cd <= 0 && (G.running || G.bloons.length)) { layPile(t, e); t.cd = e.rate; } for (const a of e.alts || []) { t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt; if (t.altT[a.id] <= 0 && G.running) { spikeStorm(t, a.n); t.altT[a.id] = a.every; } } continue; }
    if (e.kind === 'farm') { if (G.running && !G.chimps) { for (let i = t.coinQ.length - 1; i >= 0; i--) if (G.rtime >= t.coinQ[i]) { t.coinQ.splice(i, 1); t.anim = 1; const a = Math.random() * 6.283, d = 30 + Math.random() * 40; G.coins.push({ x: t.x, y: t.y - 20, tx: Math.max(20, Math.min(W - 20, t.x + Math.cos(a) * d)), ty: Math.max(20, Math.min(H - 20, t.y + Math.sin(a) * d * 0.7)), val: Math.round(e.coinVal * (G.M.market ? 1.15 : 1)), age: 0, auto: !!e.autoCollect, magnet: !!e.magnet, t }); } } continue; }
    if (e.decamo) for (const b of G.bloons) if (b.camo && b.type !== 'ddt' && Math.hypot(b.x - t.x, b.y - t.y) < e.range) b.camo = false;
    if (e.auraSlow) for (const b of G.bloons) if (Math.hypot(b.x - t.x, b.y - t.y) < e.range) { b.slowT = Math.max(b.slowT, 0.1); b.slowM = Math.min(b.slowM, BT[b.type].moab ? 0.85 : e.auraSlow); }
    if (e.phx) { const have = G.phoenixes.filter(p => p.t === t && p.perm).length; for (let i = have; i < e.phx; i++) G.phoenixes.push({ t, perm: true, gold: true, life: 1e9, dmg: e.phxDmg, ang: i * 3.14, cd: 0, x: t.x, y: t.y }); }
    if (e.permPhoenix && !G.phoenixes.some(p => p.t === t && p.perm)) G.phoenixes.push({ t, perm: true, life: 1e9, dmg: 4, ang: 3, cd: 0, x: t.x, y: t.y });
    if (e.permSab) { G.sabotage = Math.max(G.sabotage, 0.5); G.sabMult = Math.min(G.sabMult, e.permSab); }
    if (e.wrath) { const has = G.bloons.some(b => Math.abs(b.x - t.x) < e.range && Math.abs(b.y - t.y) < e.range); t.wrath = Math.max(0, Math.min(10, (t.wrath || 0) + (has ? dt * 1.5 : -dt * 4))); }
    if (e.orbit) { t.orbT = (t.orbT || 0) - dt; if (t.orbT <= 0) { t.orbT = 0.1; const o = e.orbit, s = srcOf(t, e, { knock: 0 }); for (let i = 0; i < o.n; i++) { const a = G.time * 2.4 + i * 6.283 / o.n; const ox = t.x + Math.cos(a) * o.r, oy = t.y - 10 + Math.sin(a) * o.r * 0.8; for (const b of near(ox, oy, ox, oy, 40)) if (!b.dead && Math.hypot(b.x - ox, b.y - oy) < 16 + BT[b.type].r * 0.6) hit(b, o.dmg, s, null); } } }
    if (e.planes) { const pl = e.planes; t.plT = (t.plT || 0) - dt; t.msT = (t.msT || 0) - dt;
      if (t.plT <= 0) { t.plT = pl.rate; const s = srcOf(t, e, { proj: 'bolt', dmg: pl.dmg, pierce: pl.pierce, speed: 900, life: 0.55, splash: 0, knock: 0, bounce: 0, seek: false, camo: true }); for (let i = 0; i < pl.n; i++) { const q = planePos(t, i, pl.n); const b = nearestBloon(q[0], q[1], 300, null, true); if (b) { spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]), b); G.planeShots = (G.planeShots || 0) + 1; } } }
      if (pl.missile && t.msT <= 0) { t.msT = pl.missile.every; const s = srcOf(t, e, { proj: 'bomb', dmg: pl.missile.dmg, pierce: 20, splash: 55, speed: 620, life: 1.4, moab: pl.missile.moab, seek: true, dtype: 'normal', camo: true, knock: 0, bounce: 0 }); for (let i = 0; i < pl.n; i++) { const q = planePos(t, i, pl.n); const b = nearestBloon(q[0], q[1], 420, null, true); if (b) { spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]), b); G.missiles = (G.missiles || 0) + 1; } } } }
    if (e.frostAura) { t.frT = (t.frT || 0) - dt; if (t.frT <= 0) { t.frT = 0.3; for (const b of G.bloons) { if (b.dead || Math.hypot(b.x - t.x, b.y - t.y) > e.range) continue; if (BT[b.type].bad) { b.chill = G.time + 0.4; G.chilled = (G.chilled || 0) + 1; } else if (BT[b.type].moab) { b.slowT = Math.max(b.slowT, 0.4); b.slowM = Math.min(b.slowM, 0.5); } else { b.frozen = Math.max(b.frozen, 0.5); b.brittle = Math.max(b.brittle || 0, 4); } } } }
    if (e.forest) { t.forT = (t.forT || 0) - dt; if (t.forT <= 0) { t.forT = 0.5; const s = srcOf(t, e, { dtype: 'normal', knock: 0, burn: 0, slow: 0 }); for (const b of G.bloons.slice()) if (!b.dead && (!b.camo || e.camo)) hit(b, Math.hypot(b.x - t.x, b.y - t.y) < e.range ? e.forest.near : e.forest.dmg, s, null); } }
    t.cd -= dt;
    if (t.cd <= 0) { let b = pickTarget(t, e); if (!b && e.intel) b = intelTarget(t, e); if (b) { attack(t, e, b); t.cd = e.rate; if (e.dual) { const m0 = t.mode; t.mode = (m0 + 1) % 4; const b2 = pickTarget(t, e); t.mode = m0; if (b2) { const f = t.face, an = t.ang; attack(t, e, b2); t.face = f; t.ang = an; } } } }
    for (const a of e.alts || []) { t.altT[a.id] = (t.altT[a.id] ?? (a.start ?? a.every)) - dt; if (t.altT[a.id] <= 0) { if (altAttack(t, e, a)) t.altT[a.id] = a.every; else t.altT[a.id] = 0.1; } }
  }
  if (G.allies && G.allies.length) { for (const a of G.allies) { a.life -= dt; if (a.update) a.update(a, dt, kctx); } G.allies = G.allies.filter(a => a.life > 0); }
  if (G.sentries && G.sentries.length) sentryStep(dt);
  if (G.totems && G.totems.length) totemTick(dt);
  if (G.guards && G.guards.length) guardStep(dt);
  // phoenixes
  for (const ph of G.phoenixes) {
    ph.life -= dt; ph.ang += dt * 1.4; ph.x = 640 + Math.cos(ph.ang) * 300; ph.y = 360 + Math.sin(ph.ang) * 190; ph.cd -= dt;
    if (ph.cd <= 0) { const b = nearestBloon(ph.x, ph.y, 2000, null, true); if (b) { ph.cd = 0.18; spawnProj({ tower: ph.t, dtype: 'normal', dmg: ph.dmg, pierce: 8, splash: 30, speed: 700, life: 1.2, proj: 'fireball', camo: true, moab: 2 }, ph.x, ph.y, Math.atan2(b.y - ph.y, b.x - ph.x), b); } }
  }
  G.phoenixes = G.phoenixes.filter(p => p.life > 0);
  if (Math.floor(G.time) !== Math.floor(G.time - dt)) sampleDps();
  for (const p of G.projs) if (!p.dead) updateProj(p, dt);
  G.projs = G.projs.filter(p => !p.dead);
  G.bloons = G.bloons.filter(b => !b.dead);
  for (const f of G.fx) f.life -= dt; G.fx = G.fx.filter(f => f.life > 0); if (G.fx.length > 450) G.fx = G.fx.slice(G.fx.length - 450); // effect cull: heavy late rounds pushed 1300+ at once; keep the newest 450
  if (G.shake) G.shake = Math.max(0, G.shake - dt * 20);
  if (G.apop && G.running && !G.spawns.length && !G.over && G.round < G.maxRound && G.bloons.length) apopNext();
  if (G.running && !G.spawns.length && !G.bloons.length && !G.over) endRound();
}

// ---------- save / resume ----------
const SAVE = (m, d) => 'pf-save-' + m + '-' + d;
export function saveGame() {
  if (G && (G.daily || G.odyssey)) return;
  if (G.sandbox || G.chimps) return;
  try {
    const data = { v: 2, mapIdx: G.mapIdx, diff: G.diff, heroId: G.heroId, round: G.round, cash: G.cash, lives: G.lives, pops: G.pops, cashEarned: G.cashEarned, freeplay: G.freeplay, cleared: G.cleared || [], ts: Date.now(),
      towers: G.towers.map(t => ({ id: t.def.id, x: t.x, y: t.y, tiers: t.tiers, spent: t.spent, pops: t.pops, mode: t.mode, camoPri: t.camoPri, lvl: t.lvl, xp: t.xp, paragon: !!t.paragon, degree: t.degree || 0 })) };
    localStorage.setItem(SAVE(G.mapIdx, G.diff), JSON.stringify(data));
  } catch (e) {}
}
export function clearSave() { try { localStorage.removeItem(SAVE(G.mapIdx, G.diff)); } catch (e) {} }
export function readSave(m, d) { try { const s = localStorage.getItem(SAVE(m, d)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
export function loadGame(data) {
  newGame(data.mapIdx, data.diff, data.heroId);
  Object.assign(G, { round: data.round, cash: data.cash, lives: data.lives, pops: data.pops, cashEarned: data.cashEarned || 0, freeplay: !!data.freeplay, roundsCleared: data.round, cleared: data.cleared || [] });
  for (const s of data.towers) {
    const def = defOf(s.id); if (!def) continue;
    const t = { id: uid++, def, x: s.x, y: s.y, tiers: s.tiers, spent: s.spent, pops: s.pops, cd: 0.2, altT: {}, mode: s.mode || 0, camoPri: !!s.camoPri, face: 1, anim: 0, acd: {}, aact: {}, shots: 0, lvl: s.lvl || 1, xp: s.xp || 0, ang: 0, coinQ: [], paragon: !!s.paragon, degree: s.degree || 0 };
    refresh(t); G.towers.push(t);
  }
  return G;
}

// ---------- spike layer ----------
function trackPts(t, range) {
  if (t._tp && t._tpR === range && t._tpX === t.x && t._tpY === t.y) return t._tp;
  const out = [];
  G.map.built.forEach((p, pi) => { for (let d = 0; d < p.length; d += 10) { const q = posAt(p, d); if (Math.hypot(q[0] - t.x, q[1] - t.y) <= range) out.push({ x: q[0], y: q[1], d, pi, prog: d / p.length }); } });
  t._tp = out; t._tpR = range; t._tpX = t.x; t._tpY = t.y; return out;
}
function makePile(t, e, x, y, pierce, life) {
  G.fields.push({ fk: 'pile', x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, r: 15, dmg: e.dmg, life, max: life, tick: 0, tickRate: 0.06, pierce, maxp: pierce, longLife: !!e.longLife, mine: e.mine, owner: t, tier: Math.max(...t.tiers), src: srcOf(t, e, { burn: 0, splash: 0, knock: 0 }) });
}
function layPile(t, e) {
  const pts = trackPts(t, e.range); if (!pts.length) return;
  let p;
  const m = t.mode;
  if (m === 1) { p = pts.reduce((a, b) => Math.hypot(b.x - t.x, b.y - t.y) < Math.hypot(a.x - t.x, a.y - t.y) ? b : a); }
  else if (m === 2) { p = pts.reduce((a, b) => b.prog > a.prog ? b : a); }
  else if (m === 3 || e.smart) { let lead = null; for (const b of G.bloons) if (!b.dead && (!lead || b.d / G.map.built[b.path].length > lead.d / G.map.built[lead.path].length)) lead = b; const ahead = lead ? pts.filter(q => q.pi === lead.path && q.d > lead.d) : []; p = ahead.length ? ahead.reduce((a, b) => b.d < a.d ? b : a) : pts.reduce((a, b) => b.prog > a.prog ? b : a); }
  else p = pts[Math.floor(Math.random() * pts.length)];
  t.anim = 1; t.face = p.x < t.x ? -1 : 1;
  G.fx.push({ k: 'brewfly', x: t.x, y: t.y - 30, x2: p.x, y2: p.y, life: 0.3, max: 0.3, col: '#c9ccd4' });
  makePile(t, e, p.x, p.y, e.pierce, e.pileLife);
  G.piles = (G.piles || 0) + 1;
}
export function spikeStorm(t, n) {
  const e = t.eff || t.base;
  for (let i = 0; i < n; i++) { const pi = i % G.map.built.length, p = G.map.built[pi]; const q = posAt(p, Math.random() * p.length); makePile(t, e, q[0], q[1], Math.max(3, Math.round(e.pierce * 0.6)), 12); }
  G.fx.push({ k: 'flash', col: 'rgba(220,220,230,.35)', life: 0.4, max: 0.4 });
}
function mineBoom(f) {
  const m = f.mine; G.fx.push({ k: 'boom', x: f.x, y: f.y, r: m.r, life: 0.45, max: 0.45, col: m.dmg > 50 ? '#9fe8ff' : null }); sfx.boom();
  const s = Object.assign({}, f.src, { dtype: 'normal', moabStun: m.stun || 0, stun: m.stun || 0 });
  for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < m.r) hit(b, m.dmg, s, null);
}
function darkshift(t) {
  let lead = null; for (const b of G.bloons) if (!b.dead && (!lead || b.d / G.map.built[b.path].length > lead.d / G.map.built[lead.path].length)) lead = b;
  if (!lead) return false;
  const p = G.map.built[lead.path], tx = t.x, ty = t.y;
  G.towers = G.towers.filter(o => o !== t);
  for (let k = 0; k < 200; k++) { const q = posAt(p, Math.min(p.length - 20, lead.d + 60 + Math.random() * 120)); const a = Math.random() * 6.283, r = G.map.trackW / 2 + t.def.foot + 6 + Math.random() * 30; const x = q[0] + Math.cos(a) * r, y = q[1] + Math.sin(a) * r; if (canPlace(t.def, x, y)) { G.fx.push({ k: 'hole', x: tx, y: ty, life: 0.6, max: 0.6 }); t.x = x; t.y = y; G.fx.push({ k: 'hole', x, y, life: 0.6, max: 0.6 }); G.shifts = (G.shifts || 0) + 1; break; } }
  G.towers.push(t); G.dirty = true; return true;
}
// ---------- sandbox ----------
export function sandboxSpawn(type, n, mods) { for (let i = 0; i < n; i++) G.sbQueue.push({ type, camo: !!mods.camo, regrow: !!mods.regrow, fort: !!mods.fort, bossTier: mods.bossTier || 1, vortex: !!mods.vortex, phantom: !!mods.phantom, path: i % G.map.built.length }); }
export function sandboxClear() { G.bloons = []; G.sbQueue = []; G.spawns = []; }
export function sandboxResetCds() { for (const t of G.towers) for (const id in t.acd) t.acd[id] = 0; }

// dps sampling
export function sampleDps() { if (!G) return; for (const t of G.towers) { (t.dh || (t.dh = [])).push(t.dmgDone || 0); if (t.dh.length > 6) t.dh.shift(); t.dps = t.dh.length > 1 ? (t.dh[t.dh.length - 1] - t.dh[0]) / (t.dh.length - 1) : 0; } }

// ---------- boss event ----------
export const BOSS_ROUNDS = [40, 60, 80, 100, 120];
export const BOSS_HP = [20000, 75000, 300000, 1200000, 4000000];
export const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const SURGE = [[['ceramic', 14]], [['ceramic', 8], ['moab', 3]], [['moab', 5], ['bfb', 2]], [['bfb', 3], ['ddt', 3], ['zomg', 1]], [['zomg', 2], ['ddt', 5], ['bfb', 3]]];
function bossCheck(b) {
  while (b.skulls < 3 && b.hp <= b.maxhp * (0.75 - 0.25 * b.skulls)) { b.skulls++; bossSurge(b); if (b.vortex) shockwave(b); if (b.phantom) rift(b); }
}
function bossSurge(b) {
  G.surges++; sfx.horn(); G.shake = 16;
  G.fx.push({ k: 'flash', col: 'rgba(255,60,60,.35)', life: 0.6, max: 0.6 });
  for (let i = 0; i < 3; i++) G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 20 + i * 30, R: 300 + i * 110, life: 0.8 + i * 0.2, max: 0.8 + i * 0.2, col: ['#ff3a3a', '#ffd23a', '#ffffff'][i] });
  G.fx.push({ k: 'banner', txt: 'Boss Surge ' + b.skulls + ' of 3', life: 1.8, max: 1.8 });
  let n = 0;
  for (const [ty, c] of SURGE[b.bossTier - 1]) for (let i = 0; i < c; i++) { const nb = makeBloon(ty, { fort: b.bossTier >= 4 && BT[ty].moab }, b.path, Math.max(0, b.d - 40 - n * 16)); G.bloons.push(nb); n++; }
  emit('bossSurge', { tier: b.bossTier, n: b.skulls });
}
function bossDown(b) {
  const bounty = [5000, 15000, 40000, 90000, 200000][b.bossTier - 1];
  G.bossKills++; G.boss = null; if (b.vortex) G.killedVortex = true; if (b.phantom) G.killedPhantom = true;
  if (!G.chimps) earn(bounty);
  G.fx.push({ k: 'flash', col: 'rgba(255,240,180,.7)', life: 0.9, max: 0.9 });
  for (let i = 0; i < 4; i++) G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 20, R: 200 + i * 120, life: 0.9 + i * 0.2, max: 0.9 + i * 0.2, col: ['#ffd23a', '#ff7ad9', '#7df1ff', '#ffffff'][i] });
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; G.fx.push({ k: 'spark', x: b.x, y: b.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340 - 80, col: i % 2 ? '#ffd23a' : '#ff5a5a', life: 1, max: 1 }); }
  G.fx.push({ k: 'banner', txt: BN(b) + ' Tier ' + ROMAN[b.bossTier - 1] + ' defeated  +$' + bounty, life: 3, max: 3 });
  G.shake = 18; sfx.defeat('boss'); deathFx(b.x, b.y, '#ff7a3a', 60, 'boss'); emit('bossDown', { tier: b.bossTier, bounty });
}

// ---------- M6: water, carrier planes, powers ----------
function inObs(o, x, y, pad) { if (o.c) return Math.hypot(x - o.c[0], y - o.c[1]) < o.c[2] + pad; const [rx, ry, rw, rh] = o.r; return x > rx - pad && x < rx + rw + pad && y > ry - pad && y < ry + rh + pad; }
export function planePos(t, i, n, ahead = 0) { const a = (G.time + ahead) * 0.5 + i * 6.283 / n + (t.id % 7); return [640 + Math.cos(a) * (430 + i * 30), 360 + Math.sin(a) * (220 + i * 25)]; }
export function onTrack(x, y) { return G.map.built.some(p => distToPath(p, x, y) < G.map.trackW / 2 + 4); }
export function usePower(kind, x, y) {
  if (!G || G.chimps || G.over) return false;
  if (!G.powers) G.powers = { spikes: 2, trap: 2, time: 2, boost: 2, cash: 2 };
  if (!G.sandbox && !(G.powers[kind] > 0)) return false;
  if (kind === 'boost') { G.boostT = G.time + 10; G.dirty = true; G.fx.push({ k: 'flash', col: 'rgba(255,215,80,.4)', life: 0.6, max: 0.6 }); G.fx.push({ k: 'banner', txt: 'Tower Boost', life: 1.4, max: 1.4 }); sfx.ability(); }
  else if (kind === 'cash') { G.coins.push({ x: 640, y: 80, tx: 640, ty: 320, val: 2000, age: 0, auto: true, crate: true }); G.fx.push({ k: 'banner', txt: 'Cash Drop', life: 1.4, max: 1.4 }); sfx.cash(); }
  else if (kind === 'time') { G.timeStop = G.time + 8; G.fx.push({ k: 'flash', col: 'rgba(110,180,255,.4)', life: 0.6, max: 0.6 }); G.fx.push({ k: 'banner', txt: 'Time Stop', life: 1.4, max: 1.4 }); sfx.freeze(); }
  else {
    if (!onTrack(x, y)) return false;
    if (kind === 'spikes') G.fields.push({ fk: 'pile', power: true, x, y, r: 18, dmg: 1, life: 1e9, max: 1e9, tick: 0, tickRate: 0.05, pierce: 25, maxp: 25, longLife: true, owner: null, tier: 3, src: { dtype: 'normal', dmg: 1, pierce: 1, camo: true, moab: 0, cer: 0 } });
    else if (kind === 'trap') G.fields.push({ fk: 'ctrap', x, y, r: 24, life: 1e9, max: 1e9, n: 100 });
    else return false;
    sfx.place();
  }
  if (!G.sandbox) G.powers[kind]--;
  G.powersUsed = (G.powersUsed || 0) + 1; return true;
}

// ---------- M7 ----------
function hook(t, n, allow, cash) {
  const pool = G.bloons.filter(b => !b.dead && b.type !== 'boss' && BT[b.type].moab && allow(b)).sort((p, q) => BT[q.type].tier - BT[p.type].tier || q.d - p.d).slice(0, n);
  for (const b of pool) { const r0 = Math.round(rbe(b.type, b.fort)), v = Math.round(r0 * cash); b.dead = true; G.pops++; t.pops += r0; G.harpooned = (G.harpooned || 0) + 1; if (b.type === 'bad') G.badHooked = (G.badHooked || 0) + 1; if (!G.chimps) earn(v); G.fx.push({ k: 'bolt', x: t.x, y: t.y - 20, x2: b.x, y2: b.y, life: 0.6, max: 0.6 }); G.fx.push({ k: 'boom', x: b.x, y: b.y, r: b.type === 'bad' ? 120 : 70, life: 0.6, max: 0.6, col: '#ffd23a' }); G.fx.push({ k: 'text', x: b.x, y: b.y - 40, txt: G.chimps ? 'Hooked' : '+$' + v, col: '#ffe066', life: 1.4, max: 1.4 }); }
  if (pool.length) { G.shake = 8; sfx.boom(); }
  return pool.length > 0;
}
function intelTarget(t, e) {
  for (const o of G.towers) { if (o === t || !o.eff || o.eff.kind === 'support' || o.eff.kind === 'farm' || o.eff.range > 1000) continue; const b = pickTarget(t, e, o.x, o.y, o.eff.range); if (b) { G.intelShots = (G.intelShots || 0) + 1; return b; } }
  return null;
}
function onSpawn(b) {
  if (!BT[b.type].moab) return;
  for (const t of G.towers) if (t.eff && t.eff.preempt) { for (let i = 0; i < (t.eff.preBarrage || 1); i++) G.fx.push({ k: 'bolt', x: t.x + (i - 1) * 14, y: t.y - 20, x2: b.x + (i - 1) * 10, y2: b.y, life: 0.4 + i * 0.1, max: 0.5 }); if (t.eff.preBarrage) G.barrages = (G.barrages || 0) + 1; G.fx.push({ k: 'boom', x: b.x, y: b.y, r: 60, life: 0.5, max: 0.5, col: '#ff8a2a' }); G.preempts = (G.preempts || 0) + 1; hit(b, t.eff.preempt, srcOf(t, t.eff, { dtype: 'normal', knock: 0 }), null, true); }
}

// ---------- M8: Skywing aircraft, Vortex boss ----------
const BN = (b) => { const k = b ? (b.vortex ? 'vortex' : b.phantom ? 'phantom' : 'dread') : G.bossKind; return k === 'vortex' ? 'Vortex' : k === 'phantom' ? 'Phantom' : 'Dreadblimp'; };
export function acePos(t, ahead = 0) {
  const e = t.eff || t.base, sp = (e.aceSpd || 1) * (e.doom ? 0.6 : 1), m = (t.mode || 0) % 3;
  const cx = m === 2 ? (t.chx ?? t.x) : t.x, cy = m === 2 ? (t.chy ?? t.y) : t.y;
  const a = (G.time + ahead) * 1.6 * sp + (t.id % 5);
  let x, y;
  if (m === 1) { const R = e.doom ? 300 : 210; x = cx + Math.sin(a * 0.7) * R; y = cy - 10 + Math.sin(a * 1.4) * R * 0.45; }
  else { const R = m === 2 ? (e.doom ? 120 : 85) : (e.doom ? 230 : 150); x = cx + Math.cos(a) * R; y = cy - 10 + Math.sin(a) * R * 0.62; }
  return [Math.max(16, Math.min(W - 16, x)), Math.max(16, Math.min(H - 16, y))];
}
function dropBomb(s, x, y) { spawnProj(s, x, y, Math.PI / 2, null); const p = G.projs[G.projs.length - 1]; p.fuse = true; }
function aceStep(t, e, dt) {
  if (t.chx === undefined) { t.chx = t.x; t.chy = t.y; }
  if ((t.mode || 0) % 3 === 2) { let lead = null; for (const b of G.bloons) if (!b.dead && (!b.camo || e.camo) && (!lead || progress(b) > progress(lead))) lead = b; const tx = lead ? lead.x : t.x, ty = lead ? lead.y : t.y, k = Math.min(1, dt * 2.2); t.chx += (tx - t.chx) * k; t.chy += (ty - t.chy) * k; }
  const q = acePos(t), q2 = acePos(t, 0.04); t.ax = q[0]; t.ay = q[1]; t.aang = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
  t.cd -= dt;
  if (t.cd <= 0) { const b = nearestBloon(q[0], q[1], e.range, null, e.camo); if (b) { t.cd = e.rate; t.shots++; t.anim = 1; t.face = b.x < t.x ? -1 : 1; const s = srcOf(t, e); if (e.ring) { const off = G.time * 2; for (let i = 0; i < e.ring; i++) spawnProj(s, q[0], q[1], off + i / e.ring * 6.283, null); G.aceRings = (G.aceRings || 0) + 1; } else { const n = e.count || 1, ang = Math.atan2(b.y - q[1], b.x - q[0]); for (let i = 0; i < n; i++) spawnProj(s, q[0], q[1], ang + (n > 1 ? (i - (n - 1) / 2) * (e.spread || 8) * Math.PI / 180 : 0), b); } G.aceShots = (G.aceShots || 0) + 1; } }
  for (const a of e.alts || []) { t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt; if (t.altT[a.id] <= 0) t.altT[a.id] = aceAlt(t, e, a, q) ? a.every : 0.1; }
}
function aceAlt(t, e, a, q) {
  if (!G.bloons.length) return false;
  if (a.kind === 'pine') { if (!nearestBloon(q[0], q[1], 260, null, true)) return false; dropBomb(srcOf(t, e, { proj: 'bomb', dmg: a.dmg, splash: a.splash, pierce: a.pierce, speed: 40, life: 0.7, dtype: 'normal', seek: false, ring: 0, knock: 0 }), q[0], q[1]); G.pineapples = (G.pineapples || 0) + 1; return true; }
  if (a.kind === 'bombrun') { if (!G.map.built.some(p => distToPath(p, q[0], q[1]) < 70)) return false; const s = srcOf(t, e, { proj: 'bomb', dmg: a.dmg, splash: a.splash, pierce: a.pierce, moab: a.moab, speed: 30, life: 0.45, dtype: 'normal', seek: false, knock: 0 }); for (let i = 0; i < a.n; i++) dropBomb(s, q[0] + (i - (a.n - 1) / 2) * 22, q[1]); G.bomberDrops = (G.bomberDrops || 0) + 1; return true; }
  if (a.kind === 'acemis') { let pool = G.bloons.filter(b => !b.dead && BT[b.type].moab && Math.hypot(b.x - q[0], b.y - q[1]) < 650).sort((p, r) => r.hp - p.hp); if (!pool.length) { const b = nearestBloon(q[0], q[1], e.range * 1.4, null, true); if (!b) return false; pool = [b]; } const s = srcOf(t, e, { proj: 'missile', dmg: a.dmg, moab: a.moab, pierce: 8, splash: 40, speed: 620, life: 1.6, seek: true, hom: 12, dtype: 'normal', camo: true, knock: 0 }); for (let i = 0; i < a.n; i++) { const b = pool[i % pool.length]; spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]) + (i - (a.n - 1) / 2) * 0.3, b); } G.aceMissiles = (G.aceMissiles || 0) + a.n; return true; }
  if (a.kind === 'aceshot') { const b = nearestBloon(q[0], q[1], e.range * 1.2, null, e.camo); if (!b) return false; const s = srcOf(t, e, { proj: a.proj, dmg: a.dmg, splash: a.splash, pierce: a.pierce, moab: a.moab, speed: a.speed, life: a.life, seek: true, hom: e.hom || 14, dtype: 'normal', knock: 0 }); const n = a.count || 1, ang = Math.atan2(b.y - q[1], b.x - q[0]); for (let i = 0; i < n; i++) spawnProj(s, q[0], q[1], ang + (i - (n - 1) / 2) * 0.22, b); G.spectreBombs = (G.spectreBombs || 0) + n; return true; }
  if (a.kind === 'acering') { if (!nearestBloon(q[0], q[1], e.range, null, true)) return false; const s = srcOf(t, e, { dmg: a.dmg, pierce: a.pierce, seek: false }); for (let i = 0; i < a.n; i++) spawnProj(s, q[0], q[1], i / a.n * 6.283, null); G.doomRings = (G.doomRings || 0) + 1; return true; }
  return false;
}
function shockwave(b) {
  const R = 330; G.shockwaves = (G.shockwaves || 0) + 1; G.shake = 18; sfx.horn();
  G.fx.push({ k: 'flash', col: 'rgba(110,220,255,.4)', life: 0.6, max: 0.6 });
  for (let i = 0; i < 3; i++) G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 20 + i * 25, R: R + i * 40, life: 0.7 + i * 0.2, max: 0.7 + i * 0.2, col: ['#7df1ff', '#e6f6ff', '#3aa0ff'][i] });
  for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283; G.fx.push({ k: 'bolt', x: b.x, y: b.y, x2: b.x + Math.cos(an) * R * 0.9, y2: b.y + Math.sin(an) * R * 0.9, life: 0.4, max: 0.4 }); }
  for (const t of G.towers) if (Math.hypot(t.x - b.x, t.y - b.y) < R) { t.stunT = G.time + 3.5; G.towersShocked = (G.towersShocked || 0) + 1; }
  for (const o of G.bloons) if (!o.dead && o !== b && Math.hypot(o.x - b.x, o.y - b.y) < 260) o.wind = G.time + 3;
  G.fx.push({ k: 'banner', txt: 'Vortex Shockwave', life: 1.6, max: 1.6 });
}

// ---------- M9: Ironclad gun turret, Phantom boss ----------
function turn(cur, want, max) { let d = want - cur; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return cur + Math.max(-max, Math.min(max, d)); }
function gunFallback(t, e) { let best = null; for (const b of G.bloons) if (!b.dead && (!b.camo || e.camo) && (!best || BT[b.type].tier > BT[best.type].tier || (BT[b.type].tier === BT[best.type].tier && progress(b) > progress(best)))) best = b; return best; }
export function gunAim(t, e) {
  const m = (t.mode || 0) % 3;
  if (m === 1 && t.lockX !== undefined) return [t.lockX, t.lockY];
  if (m === 0 && G.hover && G.time - (G.hoverT ?? -99) < 3) return G.hover;
  const b = gunFallback(t, e); return b ? [b.x, b.y] : null;
}
function gunTargets(t, e, n) { return G.bloons.filter(b => !b.dead && (!b.camo || e.camo)).sort((p, q) => BT[q.type].tier - BT[p.type].tier || progress(q) - progress(p)).slice(0, n); }
function fireGun(t, e, ang, b) { const s = srcOf(t, e), n = e.count || 1, mx = t.x + Math.cos(ang) * 26, my = t.y - 22 + Math.sin(ang) * 26; for (let i = 0; i < n; i++) spawnProj(s, mx, my, ang + (Math.random() - 0.5) * 2 * (e.spread || 0) * Math.PI / 180, b); G.gunShots = (G.gunShots || 0) + n; }
function beamHit(t, e, ang, len) {
  const bm = e.beam, ox = t.x + Math.cos(ang) * 24, oy = t.y - 22 + Math.sin(ang) * 24, cx = Math.cos(ang), cy = Math.sin(ang); let n = bm.pierce;
  const s = srcOf(t, e, { proj: bm.proj, dtype: 'normal', knock: 0 });
  for (const b of G.bloons.slice()) { if (n <= 0) break; if (b.dead || (b.camo && !e.camo)) continue; const dx = b.x - ox, dy = b.y - oy, al = dx * cx + dy * cy; if (al < 0 || al > len) continue; if (Math.abs(dx * cy - dy * cx) > bm.w + BT[b.type].r * 0.6) continue; hit(b, bm.dmg, s, null); n--; G.beamHits = (G.beamHits || 0) + 1; }
  t.beamVis = { x0: ox, y0: oy, x1: ox + cx * len, y1: oy + cy * len, w: bm.w, col: bm.col, until: G.time + 0.08 };
}
function gunStep(t, e, dt) {
  const my = t.y - 22, m = (t.mode || 0) % 3, auto = m === 2 && e.autoAim;
  if (t.lockX === undefined) { const p = G.map.built[0]; const q = posAt(p, p.length * 0.45); t.lockX = q[0]; t.lockY = q[1]; }
  let aim = null, tg = null;
  if (auto) { tg = gunTargets(t, e, e.barrels || 1); if (tg.length) aim = [tg[0].x, tg[0].y]; } else aim = gunAim(t, e);
  t.aimPt = aim;
  if (aim) { const want = Math.atan2(aim[1] - my, aim[0] - t.x); t.gang = turn(t.gang ?? want, want, (e.swivel || 4) * dt); }
  if (e.beam && aim && G.bloons.length) { t.bT = (t.bT || 0) - dt; if (t.bT <= 0) { t.bT = 0.05; const len = e.beam.len === 'aim' ? Math.max(60, Math.hypot(aim[0] - t.x, aim[1] - my)) : e.beam.len; beamHit(t, e, t.gang, len); } }
  t.cd -= dt;
  if (t.cd <= 0 && aim && G.bloons.length) {
    const n = e.barrels || 1;
    if (auto && tg.length) { t.cd = e.rate; t.bang = []; for (let i = 0; i < n; i++) { const b = tg[i % tg.length], a = Math.atan2(b.y - my, b.x - t.x); t.bang[i] = a; fireGun(t, e, a, b); } G.autoAimShots = (G.autoAimShots || 0) + n; t.anim = 1; }
    else if (!e.beamOnly || n > 1) { t.cd = e.rate; t.bang = null; for (let i = 0; i < (e.beamOnly ? 0 : n); i++) fireGun(t, e, t.gang + (i - (n - 1) / 2) * 0.07); t.anim = 1; }
  }
  for (const a of e.alts || []) { t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt; if (t.altT[a.id] <= 0) { if (aim && G.bloons.length) { t.altT[a.id] = a.every; const mad = a.kind === 'mad'; const s = srcOf(t, e, { proj: 'missile', dmg: a.dmg, splash: a.splash, pierce: a.pierce, moab: a.moab, speed: mad ? 520 : 700, life: 2, dtype: 'normal', seek: mad, hom: mad ? 6 : 0, size: mad ? 2.2 : 1, knock: 0, camo: true }); const c = a.count || 1; let target = null; if (mad) { target = G.bloons.filter(b => !b.dead && BT[b.type].moab).sort((p, q) => q.hp - p.hp)[0] || null; G.madRockets = (G.madRockets || 0) + 1; } else G.hydraRockets = (G.hydraRockets || 0) + c; for (let i = 0; i < c; i++) spawnProj(s, t.x, my, (target ? Math.atan2(target.y - my, target.x - t.x) : t.gang) + (i - (c - 1) / 2) * 0.12, target); } else t.altT[a.id] = 0.1; } }
}
function rift(b) {
  const p = G.map.built[b.path], x0 = b.x, y0 = b.y; b.d = Math.min(p.length * 0.97, b.d + p.length * 0.07); const q = posAt(p, b.d); b.x = q[0]; b.y = q[1]; b.ang = q[2];
  G.rifts = (G.rifts || 0) + 1; G.shake = 12; sfx.horn();
  for (const [x, y] of [[x0, y0], [b.x, b.y]]) { for (let i = 0; i < 3; i++) G.fx.push({ k: 'ring', x, y, r: 10 + i * 18, R: 150 + i * 50, life: 0.8 + i * 0.2, max: 0.8 + i * 0.2, col: ['#c58cff', '#5a2a8a', '#ffffff'][i] }); G.fx.push({ k: 'portal', x, y, life: 1.4, max: 1.4 }); }
  let n = 0; for (const t of G.towers) if (Math.hypot(t.x - x0, t.y - y0) < 300 || Math.hypot(t.x - b.x, t.y - b.y) < 300) { t.jamT = G.time + 4; n++; } G.jammed = (G.jammed || 0) + n; G.dirty = true;
  G.fx.push({ k: 'banner', txt: 'Shadow Rift', life: 1.6, max: 1.6 });
}
export function deltaOf(t, p) {
  const inf = upgradeInfo(t, p); if (!inf || !inf.u) return null;
  const s0 = baseStats(t), s1 = baseStats(t); inf.u[4](s1); const out = [];
  const d = (k, lab) => { const v = Math.round(((s1[k] || 0) - (s0[k] || 0)) * 10) / 10; if (v) out.push((v > 0 ? '+' : '') + v + ' ' + lab); };
  d('dmg', 'Dmg'); d('pierce', 'Pierce'); d('range', 'Range'); d('moab', 'MOAB'); d('count', 'Shots');
  if (s1.rate && s0.rate && s1.rate < s0.rate - 1e-6) out.push('+' + Math.round((s0.rate / s1.rate - 1) * 100) + '% Speed');
  if (s1.camo && !s0.camo) out.push('Camo'); if ((s1.dtype === 'normal' || s1.lead) && !(s0.dtype === 'normal' || s0.lead)) out.push('Lead');
  if ((s1.abil || (s1.abils && s1.abils.length)) && JSON.stringify(s1.abil || null) !== JSON.stringify(s0.abil || null)) out.push('Ability');
  if ((s1.alts || []).length > (s0.alts || []).length) out.push('New attack'); if ((s1.spread || 0) < (s0.spread || 0)) out.push('Accuracy'); if ((s1.knock || 0) > (s0.knock || 0)) out.push('Knockback'); if ((s1.barrels || 1) > (s0.barrels || 1)) out.push('+' + (s1.barrels - (s0.barrels || 1)) + ' Barrels'); if (s1.beam && !s0.beam) out.push('Beam'); if (s1.shock && !s0.shock) out.push('Shock'); if ((s1.swivel || 0) > (s0.swivel || 0)) out.push('Faster swivel');
  const er = t.eff ? t.eff.range : s0.range, nr = s1.range > s0.range && s0.range < 1000 ? er * s1.range / s0.range : 0;
  return { list: out.length ? out : ['Special'], range: nr ? Math.round(nr) : 0 };
}

// ---------- M10: Forgehand sentries and traps ----------
const SENTRY = {
  basic: { rate: 0.5, dmg: 1, pierce: 2, proj: 'jav', dtype: 'sharp', col: '#c9ccd4' },
  crush: { rate: 0.6, dmg: 3, pierce: 3, proj: 'bullet', dtype: 'normal', moab: 3, col: '#b98a5a' },
  boom: { rate: 0.9, dmg: 2, pierce: 12, proj: 'bomb', dtype: 'normal', splash: 40, col: '#ff8a2a' },
  cold: { rate: 0.7, dmg: 1, pierce: 6, proj: 'ice', dtype: 'normal', slow: 0.5, slowDur: 1.5, col: '#9fefff' },
  energy: { rate: 0.4, dmg: 2, pierce: 8, proj: 'laser', dtype: 'energy', col: '#ff4d6d' },
  plasma: { rate: 0.15, dmg: 4, pierce: 5, proj: 'plasma', dtype: 'normal', boom: { r: 90, dmg: 30 }, col: '#7df1ff' },
  mlaser: { rate: 0.05, dmg: 20, pierce: 6, proj: 'laser', dtype: 'normal', mega: 1, col: '#ff4d6d' },
  mplasma: { rate: 0.25, dmg: 60, pierce: 40, proj: 'bomb', dtype: 'normal', splash: 70, moab: 100, mega: 1, col: '#7df1ff' },
  mfrost: { rate: 0.3, dmg: 30, pierce: 30, proj: 'ice', dtype: 'normal', slow: 0.6, slowDur: 2, moab: 40, mega: 1, col: '#cff3ff' },
};
export { SENTRY };
function spawnSentry(t, e, kind, life, i) {
  const d = SENTRY[kind], mega = !!d.mega, k = t.paragon ? 1 + (t.degree || 1) / 100 : 1;
  const a = mega ? i * 2.094 - 1.57 : Math.random() * 6.283, r = mega ? 62 : 38 + Math.random() * 34;
  const x = Math.max(20, Math.min(W - 20, t.x + Math.cos(a) * r)), y = Math.max(30, Math.min(H - 20, t.y + Math.sin(a) * r * 0.75));
  const fast = (e.sentry && e.sentry.fast) || 1;
  G.sentries.push({ t, kind, x, y, life, max: life, cd: 0.3, rate: d.rate * fast, range: mega ? 320 : 170, mega, col: d.col, boom: d.boom, ang: 0, src: { dtype: d.dtype, dmg: Math.round(d.dmg * k), pierce: d.pierce, proj: d.proj, speed: 720, life: 0.6, splash: d.splash || 0, moab: Math.round((d.moab || 0) * k), slow: d.slow || 0, slowDur: d.slowDur || 0, camo: true, knock: 0 } });
  G.sentriesBuilt = (G.sentriesBuilt || 0) + 1; if (mega) G.megaBuilt = (G.megaBuilt || 0) + 1;
}
function engExtras(t, e, dt) {
  if (!G.sentries) G.sentries = [];
  if (e.sentry) { t.senT = (t.senT ?? 1) - dt; if (t.senT <= 0 && (G.running || G.bloons.length)) { t.senT = e.sentry.every; const mine = G.sentries.filter(s => s.t === t && !s.mega && s.life > 0); if (mine.length >= e.sentry.max) mine[0].life = 0.001; const ks = e.sentry.kinds; spawnSentry(t, e, ks[Math.floor(Math.random() * ks.length)], e.sentry.life); } }
  if (e.megas && !G.sentries.some(s => s.t === t && s.mega)) ['mlaser', 'mplasma', 'mfrost'].forEach((k, i) => spawnSentry(t, e, k, 1e9, i));
}
function sentryStep(dt) {
  for (const s of G.sentries) {
    const od = s.mega && s.t.megaOd > G.time ? 3 : 1;
    s.life -= dt; s.cd -= dt * od;
    if (s.cd <= 0 && s.life > 0) { const b = nearestBloon(s.x, s.y, s.range, null, true); if (b) { s.cd = s.rate; s.ang = Math.atan2(b.y - (s.y - 10), b.x - s.x); spawnProj(Object.assign({ tower: s.t }, s.src), s.x, s.y - 10, s.ang, b); G.sentryShots = (G.sentryShots || 0) + 1; } }
    if (s.life <= 0 && s.boom && !s.boomed) { s.boomed = true; G.fx.push({ k: 'boom', x: s.x, y: s.y, r: s.boom.r, life: 0.5, max: 0.5, col: '#7df1ff' }); const src = { tower: s.t, dtype: 'normal', knock: 0 }; for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - s.x, b.y - s.y) < s.boom.r) hit(b, s.boom.dmg, src, null, true); G.sentryBooms = (G.sentryBooms || 0) + 1; sfx.boom(); }
  }
  G.sentries = G.sentries.filter(s => s.life > 0 && G.towers.includes(s.t));
}
function trapTick(f) {
  if (!G.towers.includes(f.owner)) { f.life = 0; return; }
  let full = false;
  for (const b of G.bloons) {
    if (b.dead || b.type === 'boss' || BT[b.type].bad || Math.hypot(b.x - f.x, b.y - f.y) > f.r + BT[b.type].r * 0.5) continue;
    if (BT[b.type].moab && !f.big) continue;
    const v = Math.ceil(rbe(b.type, b.fort));
    if (f.fill + v > f.cap) { if (f.fill > 0) full = true; continue; }
    b.dead = true; f.fill += v; G.pops += v; f.owner.pops += v; G.trapSwallowed = (G.trapSwallowed || 0) + 1; if (BT[b.type].moab) G.trapBlimps = (G.trapBlimps || 0) + 1;
    G.fx.push({ k: 'ring', x: f.x, y: f.y, r: 4, R: f.r + 10, life: 0.3, max: 0.3, col: '#ffd23a' });
  }
  if (full || f.fill >= f.cap * 0.98) { const v = Math.round(f.fill * f.cash); if (!G.chimps) earn(v); G.trapCash = (G.trapCash || 0) + (G.chimps ? 0 : v); G.trapsFull = (G.trapsFull || 0) + 1; f.life = 0; G.fx.push({ k: 'boom', x: f.x, y: f.y, r: f.r + 30, life: 0.5, max: 0.5, col: '#ffd23a' }); G.fx.push({ k: 'text', x: f.x, y: f.y - 30, txt: G.chimps ? 'Trap full' : '+$' + v, col: '#ffe066', life: 1.4, max: 1.4 }); sfx.cash(); }
}

// ---------- M11: Windrider helicopter ----------
export function heliTarget(t, e) {
  const m = (t.mode || 0) % 3;
  if (m === 2 && t.lockX !== undefined) return [t.lockX, t.lockY];
  if (m === 1 && G.hover && G.time - (G.hoverT ?? -99) < 3) return G.hover;
  let lead = null; for (const b of G.bloons) if (!b.dead && (!b.camo || e.camo) && (!lead || progress(b) > progress(lead))) lead = b;
  if (lead) { const p = G.map.built[lead.path]; const q = posAt(p, Math.max(0, lead.d - (e.track ? 15 : 55))); return [q[0], q[1] - 8]; }
  return [t.x, t.y - 40];
}
export function miniPos(t, i, n) { const a = G.time * 2.2 + i / n * 6.283; return [t.hx + Math.cos(a) * 62, t.hy + Math.sin(a) * 38]; }
function heliStep(t, e, dt) {
  if (t.hx === undefined) { t.hx = t.x; t.hy = t.y - 30; t.hang = -1.57; }
  if (t.lockX === undefined) { const p = G.map.built[0]; const q = posAt(p, p.length * 0.45); t.lockX = q[0]; t.lockY = q[1]; }
  const tg = heliTarget(t, e), dx = tg[0] - t.hx, dy = tg[1] - t.hy, dist = Math.hypot(dx, dy), sp = (e.hspd || 240) * (G.airSup > G.time ? 1.4 : 1);
  if (dist > 4) { const k = Math.min(dist, sp * dt); t.hx += dx / dist * k; t.hy += dy / dist * k; t.flown = (t.flown || 0) + k; t.hang = turn(t.hang ?? 0, Math.atan2(dy, dx), 6 * dt); }
  t.hx = Math.max(16, Math.min(W - 16, t.hx)); t.hy = Math.max(16, Math.min(H - 16, t.hy));
  t.cd -= dt;
  if (t.cd <= 0) { const b = nearestBloon(t.hx, t.hy, e.range, null, e.camo); if (b) { t.cd = e.rate; t.shots++; t.anim = 1; const s = srcOf(t, e), n = e.count || 1, ang = Math.atan2(b.y - t.hy, b.x - t.hx); for (let i = 0; i < n; i++) spawnProj(s, t.hx, t.hy, ang + (n > 1 ? (i - (n - 1) / 2) * (e.spread || 8) * Math.PI / 180 : 0), b); G.heliShots = (G.heliShots || 0) + n; } }
  if (e.rotor) { t.rotT = (t.rotT || 0) - dt; if (t.rotT <= 0) { t.rotT = e.rotor.every; const s = srcOf(t, e, { dtype: 'normal', knock: 0, moab: 0 }); for (const b of G.bloons.slice()) if (!b.dead && (!b.camo || e.camo) && Math.hypot(b.x - t.hx, b.y - t.hy) < e.rotor.r + BT[b.type].r * 0.5) { const wl = b.type === 'lead'; hit(b, e.rotor.dmg, s, null); G.rotorHits = (G.rotorHits || 0) + 1; if (wl) G.rotorLead = (G.rotorLead || 0) + 1; } } }
  if (e.downdraft) { t.ddT = (t.ddT || 0) - dt; if (t.ddT <= 0) { t.ddT = e.downdraft.every; let n = 0; for (const b of G.bloons) if (!b.dead && !BT[b.type].moab && (!b.camo || e.camo) && Math.hypot(b.x - t.hx, b.y - t.hy) < e.downdraft.r) { b.d = Math.max(0, b.d - e.downdraft.push); n++; } if (n) { G.downdrafts = (G.downdrafts || 0) + n; G.fx.push({ k: 'ring', x: t.hx, y: t.hy, r: 10, R: e.downdraft.r, life: 0.4, max: 0.4, col: '#dff6ff' }); } } }
  if (e.shove) for (const b of G.bloons) if (!b.dead && BT[b.type].moab && !BT[b.type].bad && Math.hypot(b.x - t.hx, b.y - t.hy) < e.shove.r) { const f = b.type === 'zomg' ? 0.5 : b.type === 'bfb' ? 0.75 : 1; b.d = Math.max(0, b.d - e.shove.push * f * dt); b.slowT = Math.max(b.slowT, 0.15); b.slowM = Math.min(b.slowM, e.shove.slow); G.shoveT = (G.shoveT || 0) + dt; }
  if (e.minis) {
    if (e.minis.perm) t.miniUntil = 1e12;
    else if (!(t.miniCd > G.time) && G.bloons.some(b => !b.dead && progress(b) > 0.5)) { t.miniUntil = G.time + e.minis.dur; t.miniCd = G.time + e.minis.dur + e.minis.cd; G.comancheCalls = (G.comancheCalls || 0) + 1; G.fx.push({ k: 'banner', txt: 'Comanche Defense', life: 1.4, max: 1.4 }); }
    if (t.miniUntil > G.time) { t.minisOn = e.minis.n; t.mcd = (t.mcd || 0) - dt; if (t.mcd <= 0) { t.mcd = e.minis.big ? 0.12 : 0.22; const s = srcOf(t, e, { proj: e.minis.big ? 'laser' : 'jav', dmg: e.minis.big ? 30 : 2, pierce: e.minis.big ? 8 : 3, speed: 900, life: 0.5, seek: false, knock: 0, dtype: 'normal', camo: true, splash: 0 }); for (let i = 0; i < e.minis.n; i++) { const q = miniPos(t, i, e.minis.n), b = nearestBloon(q[0], q[1], 210, null, true); if (b) { spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]), b); G.miniShots = (G.miniShots || 0) + 1; } } } } else t.minisOn = 0;
  }
  for (const a of e.alts || []) { t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt; if (t.altT[a.id] > 0) continue; const b = nearestBloon(t.hx, t.hy, e.range * (a.laser ? 1.4 : 1.2), null, e.camo); if (!b) { t.altT[a.id] = 0.1; continue; } t.altT[a.id] = a.every; let tg2 = b; if (a.seek || a.laser) { const m = G.bloons.filter(x => !x.dead && BT[x.type].moab && (!x.camo || e.camo) && Math.hypot(x.x - t.hx, x.y - t.hy) < e.range * 1.6); if (m.length) tg2 = m.sort((p, q) => q.hp - p.hp)[0]; } const s = srcOf(t, e, { proj: a.proj, dmg: a.dmg, pierce: a.pierce, splash: a.splash || 0, moab: a.moab || 0, speed: a.speed, life: a.life, seek: !!a.seek, hom: a.seek ? 10 : 0, dtype: 'normal', knock: 0, size: a.laser ? 1.6 : 1 }); const n = a.count || 1, ang = Math.atan2(tg2.y - t.hy, tg2.x - t.hx); for (let i = 0; i < n; i++) spawnProj(s, t.hx, t.hy, ang + (i - (n - 1) / 2) * 0.12, tg2); G.heliAlt = G.heliAlt || {}; G.heliAlt[a.id] = (G.heliAlt[a.id] || 0) + n; if (a.laser) G.fx.push({ k: 'bolt', x: t.hx, y: t.hy, x2: tg2.x, y2: tg2.y, life: 0.12, max: 0.12 }); }
}
function marineStep(dt) {
  for (const m of G.marines) { m.cd -= dt; if (m.cd <= 0) { let best = null; for (const b of G.bloons) if (!b.dead && (!best || BT[b.type].tier > BT[best.type].tier || (BT[b.type].tier === BT[best.type].tier && progress(b) > progress(best)))) best = b; if (best) { m.cd = 0.09; m.ang = Math.atan2(best.y - m.y, best.x - m.x); spawnProj(m.src, m.x, m.y - 6, m.ang, best); G.marineShots = (G.marineShots || 0) + 1; } } }
  G.marines = G.marines.filter(m => m.until > G.time);
}
function supplyDrop(t, a) {
  const x = t.hx ?? t.x, y = t.hy ?? t.y; if (!G.chimps) { earn(a.amt); G.lives += a.lives; }
  G.supplyDrops = (G.supplyDrops || 0) + 1; sfx.cash();
  G.fx.push({ k: 'crate', x, y: y + 12, life: 1.6, max: 1.6 });
  G.fx.push({ k: 'text', x, y: y - 34, txt: G.chimps ? 'No income in CHIMPS' : '+$' + a.amt + '  +' + a.lives + ' lives', col: '#ffe066', life: 1.6, max: 1.6 });
  if (a.marine) { G.marines = G.marines || []; G.marines.push({ x: Math.max(30, Math.min(W - 30, x + 30)), y: Math.max(40, Math.min(H - 30, y + 26)), until: G.time + a.marine, cd: 0.4, ang: 0, src: srcOf(t, t.eff, { proj: 'bullet', dmg: 4, pierce: 3, speed: 1300, life: 1.2, seek: true, hom: 10, camo: true, dtype: 'normal', moab: 4, knock: 0, splash: 0, count: 1 }) }); G.marinesDeployed = (G.marinesDeployed || 0) + 1; G.fx.push({ k: 'banner', txt: 'Marine Gunner deployed', life: 1.4, max: 1.4 }); }
}
function airSup(t, a) {
  G.airSup = G.time + a.dur; G.airSups = (G.airSups || 0) + 1; G.dirty = true; G.shake = 14; sfx.boom();
  G.fx.push({ k: 'banner', txt: 'Air Superiority', life: 1.8, max: 1.8 });
  const s = srcOf(t, t.eff, { dtype: 'normal', knock: 0 });
  for (let i = 0; i < a.n; i++) { const p = G.map.built[i % G.map.built.length], q = posAt(p, p.length * ((i + 0.5) / a.n)); G.fx.push({ k: 'boom', x: q[0], y: q[1], r: 70, life: 0.6, max: 0.6, col: '#ffb02e' }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q[0], b.y - q[1]) < 75) { hit(b, a.dmg, s, null); G.orbitalHits = (G.orbitalHits || 0) + 1; } }
}

// ---------- M12: Siegeborn mortar, Solenne, Apopalypse ----------
function apopNext() {
  G.running = false; G.apopAdvances = (G.apopAdvances || 0) + 1; G.roundsCleared = G.round;
  for (const t of G.towers) if (t.def.hero && t.lvl < 20) { t.xp += 120 + G.round * 25; while (t.lvl < 20 && t.xp >= HERO_XP(t.lvl)) { t.lvl++; refresh(t); emit('heroLevel', { t }); } }
  G.fx.push({ k: 'banner', txt: 'Round ' + (G.round + 1) + ' incoming', life: 1.2, max: 1.2 });
  startRound();
}
export function setStance(t, v) { if (!t || !t.def.stance) return; t.stance = v ? 1 : 0; refresh(t); G.dirty = true; G.stanceSwaps = (G.stanceSwaps || 0) + 1; }
export function heroSet(t, lvl) { t.lvl = lvl; refresh(t); }
function eclipse(t, a) {
  setStance(t, t.stance ? 0 : 1); t.eclipseT = G.time + a.dur; G.eclipses = (G.eclipses || 0) + 1; G.dirty = true; G.shake = 8; sfx.boom();
  G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 10, R: a.r, life: 0.6, max: 0.6, col: '#ffffff' }); G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 20, R: a.r * 1.1, life: 0.8, max: 0.8, col: t.stance ? '#9fd8ff' : '#ffd23a' });
  const s = srcOf(t, t.eff, { dtype: 'normal', knock: 0 }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - t.x, b.y - t.y) < a.r) { hit(b, a.dmg, s, null); G.eclipseHits = (G.eclipseHits || 0) + 1; }
}
function novaStep(t, e, dt) {
  t.nvT = (t.nvT || 0) - dt; if (t.nvT > 0) return; t.nvT = 0.07; const a = t.nova || { dmg: 40, moab: 120 };
  let b = null; for (const x of G.bloons) if (!x.dead && Math.hypot(x.x - t.x, x.y - t.y) < e.range * 1.6 && (!b || BT[x.type].tier > BT[b.type].tier)) b = x; if (!b) return;
  const ang = Math.atan2(b.y - t.y + 20, b.x - t.x);
  spawnProj(srcOf(t, e, { proj: 'laser', dmg: a.dmg, moab: a.moab, pierce: 10, dtype: 'normal', speed: 1400, life: 0.7, burn: 3, burnDur: 2, seek: false, knock: 0, camo: true }), t.x - 8, t.y - 30, ang, b);
  spawnProj(srcOf(t, e, { proj: 'ice', dmg: Math.round(a.dmg * 0.6), moab: Math.round(a.moab * 0.6), pierce: 6, seek: true, hom: 14, slow: 0.5, slowDur: 1, camo: true, decamoHit: true, dtype: 'normal', speed: 900, life: 0.9, knock: 0 }), t.x + 8, t.y - 30, ang, b);
  G.fx.push({ k: 'beam2', x: t.x - 8, y: t.y - 30, x2: b.x, y2: b.y, col: '#ffd23a', w: 4, life: 0.1, max: 0.1 }); G.fx.push({ k: 'beam2', x: t.x + 8, y: t.y - 30, x2: b.x + 4, y2: b.y - 4, col: '#9fd8ff', w: 3, life: 0.1, max: 0.1 });
  G.novaShots = (G.novaShots || 0) + 2;
}
export function mortarAim(t) {
  if (t.lockX === undefined) { let best = null, bd = 1e9; for (const p of G.map.built) for (let i = 0; i <= 80; i++) { const q = posAt(p, p.length * i / 80), dd = Math.hypot(q[0] - t.x, q[1] - t.y); if (dd < bd) { bd = dd; best = q; } } t.lockX = best[0]; t.lockY = best[1]; }
  return [t.lockX, t.lockY];
}
function mortarStep(t, e, dt) {
  const aim = mortarAim(t); t.gang = Math.atan2(aim[1] - (t.y - 20), aim[0] - t.x);
  t.cd -= dt;
  if (t.cd <= 0 && G.bloons.length) { t.cd = e.rate; t.anim = 1; t.shots++; for (let i = 0; i < (e.count || 1); i++) fireShell(t, e, aim, i); }
  for (const a of e.alts || []) if (a.kind === 'cinder') { t.altT[a.id] = (t.altT[a.id] ?? 0.4) - dt; if (t.altT[a.id] <= 0 && G.bloons.length) { t.altT[a.id] = a.every; G.fields.push({ fk: 'mfire', x: aim[0] + (Math.random() - 0.5) * 30, y: aim[1] + (Math.random() - 0.5) * 20, r: a.r, life: a.dur, max: a.dur, dps: a.dps, moab: a.moab, tick: 0, src: srcOf(t, e, { dtype: 'normal', knock: 0, stun: 0, moabStun: 0, burn: 0, decamoHit: false }), shatter: !!e.shatter }); G.firePools = (G.firePools || 0) + 1; } }
  if (t.awe > G.time) { t.aweT = (t.aweT || 0) - dt; while (t.aweT <= 0) { t.aweT += t.aweEvery; const p = G.map.built[Math.floor(Math.random() * G.map.built.length)], q = posAt(p, p.length * (0.04 + Math.random() * 0.92)); blast(t, e, q[0], q[1], t.aweSrc); G.aweShells = (G.aweShells || 0) + 1; } }
}
function fireShell(t, e, aim, i) {
  const a = Math.random() * 6.283, r = Math.random() * (e.acc ?? 34), x = aim[0] + Math.cos(a) * r, y = aim[1] + Math.sin(a) * r * 0.7;
  const x0 = t.x + Math.cos(t.gang) * 20 + (i - ((e.count || 1) - 1) / 2) * 12, y0 = t.y - 26;
  G.shells = G.shells || []; G.shells.push({ t, x0, y0, x, y, p: -i * 0.08, dur: 0.45 + Math.hypot(x - x0, y - y0) / 1800, big: !!e.nuke }); G.shellsFired = (G.shellsFired || 0) + 1;
}
function shellStep(dt) {
  for (const s of G.shells || []) { s.p += dt / s.dur; if (s.p >= 1) { s.done = true; if (G.towers.includes(s.t) && s.t.eff) blast(s.t, s.t.eff, s.x, s.y); } }
  if (G.shells) G.shells = G.shells.filter(s => !s.done);
  for (const c of G.craters || []) c.life -= dt; if (G.craters) G.craters = G.craters.filter(c => c.life > 0);
}
function blast(t, e, x, y, over) {
  const R = (over && over.r) || e.splash || 40, src = srcOf(t, e, Object.assign({ knock: 0, splash: 0 }, over || {})); let n = over ? 999 : e.pierce;
  G.fx.push({ k: 'boom', x, y, r: R, life: 0.45, max: 0.45, col: e.cin || (over && over.big) ? '#ff6a2a' : undefined });
  G.craters = G.craters || []; if (G.craters.length > 60) G.craters.shift(); G.craters.push({ x, y, r: R * 0.6, life: 4 });
  if ((e.nuke && !over) || (over && over.big)) { G.fx.push({ k: 'ring', x, y, r: 10, R: R * 1.5, life: 0.6, max: 0.6, col: '#ffd27a' }); G.shake = Math.max(G.shake || 0, 7); G.nukes = (G.nukes || 0) + 1; }
  sfx.boom();
  for (const b of G.bloons.slice()) {
    if (n <= 0) break; if (b.dead || Math.hypot(b.x - x, b.y - y) > R + BT[b.type].r * 0.5) continue;
    if (src.decamoHit && b.camo && b.type !== 'ddt') { b.camo = false; G.flared = (G.flared || 0) + 1; }
    let bonus = 0; if (b.fort) bonus += e.fortDmg || 0;
    if (e.shatter && b.fort && !BT[b.type].bad && b.type !== 'boss') { b.fort = false; b.hp = Math.ceil(b.hp / 2); b.maxhp = Math.ceil(b.maxhp / 2); G.shattered = (G.shattered || 0) + 1; }
    hit(b, (src.dmg || 1) + bonus, src, null); n--; G.blastHits = (G.blastHits || 0) + 1;
    if (!b.dead && b.stun > 0) { G.shellStuns = (G.shellStuns || 0) + 1; if (BT[b.type].moab) G.moabStuns = (G.moabStuns || 0) + 1; }
  }
}
function fireTick(f, dt) {
  f.life -= dt; f.tick -= dt; if (f.tick > 0) return; f.tick = 0.2;
  for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < f.r + BT[b.type].r * 0.4) {
    if (f.shatter && b.fort && !BT[b.type].bad && b.type !== 'boss') { b.fort = false; b.hp = Math.ceil(b.hp / 2); b.maxhp = Math.ceil(b.maxhp / 2); G.shattered = (G.shattered || 0) + 1; G.fireShatter = (G.fireShatter || 0) + 1; }
    hit(b, Math.max(1, Math.round(f.dps * 0.2)) + (BT[b.type].moab ? Math.round(f.moab * 0.2) : 0), f.src, null, true); G.fireTicks = (G.fireTicks || 0) + 1;
  }
}

// ---------- M13: Wildwarden beasts, Oryn totems, removable obstacles ----------
const BEAST = { sky: { cd: [0, 1.1, 0.9, 1.5, 1.3, 1.0, 0.45], dmg: [0, 2, 4, 10, 40, 400, 1200], r: [0, 170, 200, 240, 280, 340, 2000] },
  sea: { cd: [0, 1.0, 0.8, 1.1, 0.95, 0.85, 0.35], dmg: [0, 3, 6, 30, 90, 600, 1800], r: [0, 150, 170, 210, 250, 320, 2000] },
  land: { cd: [0, 0.9, 0.7, 0.75, 0.5, 0.28, 0.14], dmg: [0, 1, 2, 6, 18, 70, 220], r: [0, 140, 160, 190, 220, 280, 2000], aoe: [0, 26, 34, 64, 84, 120, 160] } };
const isBlimp = b => !!BT[b.type].moab;
function beastPick(t, R, want) { let best = null; for (const b of G.bloons) { if (b.dead || b.carriedBy) continue; if (Math.hypot(b.x - t.x, b.y - t.y) > R) continue; if (want && !want(b)) continue; if (!best || BT[b.type].tier > BT[best.type].tier || (BT[b.type].tier === BT[best.type].tier && progress(b) > progress(best))) best = b; } return best; }
function trackNear(t) { let best = null, bd = 1e9; for (const p of G.map.built) for (let i = 0; i <= 80; i++) { const q = posAt(p, p.length * i / 80), d = Math.hypot(q[0] - t.x, q[1] - t.y); if (d < bd) { bd = d; best = q; } } return best ? [best[0], best[1]] : [t.x, t.y]; }
function beastStep(t, e, dt) {
  t.bst = t.bst || {}; const k = t.paragon ? 1 + (t.degree || 1) / 40 : 1, rage = t.rampT > G.time ? 3 : 1;
  const src = srcOf(t, e, { dtype: 'normal', knock: 0, stun: 0, slow: 0, burn: 0 });
  for (const kind of ['sky', 'sea', 'land']) {
    const lv = e[kind] || 0; if (!lv) { if (t.bst[kind]) delete t.bst[kind]; continue; }
    let B = t.bst[kind]; if (!B) { B = t.bst[kind] = { kind, x: t.x + (kind === 'sea' ? 40 : kind === 'land' ? -30 : 0), y: t.y + (kind === 'sky' ? -50 : 20), tx: null, ty: null, cd: 0.6, act: 0, carry: null, face: 1, born: G.time }; G.beastsSummoned = (G.beastsSummoned || 0) + 1; G.fx.push({ k: 'ring', x: B.x, y: B.y, r: 4, R: 40, life: 0.5, max: 0.5, col: '#9dffb0' }); }
    B.lv = lv; B.act = Math.max(0, B.act - dt); const T = BEAST[kind], R = T.r[lv];
    if (kind === 'sky' && B.carry) { const b = B.carry; if (b.dead || !G.bloons.includes(b)) { B.carry = null; } else { b.stun = Math.max(b.stun, 0.12); const v = (isBlimp(b) ? 170 : 240) * dt; b.d = Math.max(0, b.d - v); G.carryDist = (G.carryDist || 0) + v; const q = posAt(G.map.built[b.path], b.d); b.x = q[0]; b.y = q[1]; B.x = b.x; B.y = b.y - 26; B.face = -1; B.carryT -= dt; if (B.carryT <= 0) { b.carriedBy = null; B.carry = null; hit(b, Math.round(T.dmg[lv] * k), src, null, true); G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 6, R: 40, life: 0.4, max: 0.4, col: '#ffe08a' }); } continue; } }
    const home = kind === 'sky' ? [t.x + Math.cos(G.time * 1.6 + t.id) * 46, t.y - 46 + Math.sin(G.time * 1.6 + t.id) * 18] : kind === 'sea' ? (t.seaHome || (t.seaHome = trackNear(t))) : [t.x - 34, t.y + 18];
    if (B.tx !== null && B.act <= 0) { B.tx = null; B.ty = null; }
    const gx = B.tx ?? home[0], gy = B.ty ?? home[1];
    const sp = (kind === 'sky' ? 520 : kind === 'sea' ? 300 : 260) * (rage > 1 ? 1.6 : 1), dx = gx - B.x, dy = gy - B.y, dd = Math.hypot(dx, dy); if (dd > 1) { const m = Math.min(dd, sp * dt); B.x += dx / dd * m; B.y += dy / dd * m; if (Math.abs(dx) > 2) B.face = dx > 0 ? 1 : -1; }
    B.cd -= dt * rage; if (B.cd > 0 || !G.bloons.length) continue;
    if (kind === 'sky') {
      const b = beastPick(t, R, x => x.type !== 'boss' && (!x.camo || e.camo || lv >= 5)); if (!b) continue;
      B.cd = T.cd[lv]; B.tx = b.x; B.ty = b.y - 20; B.act = 0.35; B.x += (b.x - B.x) * 0.6; B.y += (b.y - 20 - B.y) * 0.6; G.skyDives = (G.skyDives || 0) + 1;
      const big = isBlimp(b), heavy = ['zomg', 'ddt', 'bad'].includes(b.type);
      if (heavy) { const kb = lv >= 5 ? (b.type === 'bad' ? (lv >= 6 ? 90 : 0) : 160) : 0; if (kb) { b.d = Math.max(0, b.d - kb); G.knockbacks = (G.knockbacks || 0) + 1; } hit(b, Math.round(T.dmg[lv] * k * (lv >= 5 ? 3 : 1)), src, null, true); if (lv >= 5) { G.rocHits = (G.rocHits || 0) + 1; G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 10, R: 80, life: 0.5, max: 0.5, col: '#ffd27a' }); } }
      else if ((big && lv >= 4) || (!big && lv >= 3)) { b.carriedBy = t.id; B.carry = b; B.carryT = big ? 1.4 : 1.0; G.carried = (G.carried || 0) + 1; if (big) G.carriedMoab = (G.carriedMoab || 0) + 1; G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 4, R: 30, life: 0.3, max: 0.3, col: '#ffffff' }); }
      else hit(b, Math.round(T.dmg[lv] * k), src, null, true);
    } else if (kind === 'sea') {
      const b = beastPick(t, R, x => !x.camo || e.camo || lv >= 4); if (!b) continue;
      B.cd = T.cd[lv]; B.tx = b.x; B.ty = b.y + 6; B.act = 0.45; B.x += (b.x - B.x) * 0.7; B.y += (b.y - B.y) * 0.7; G.seaChomps = (G.seaChomps || 0) + 1;
      let d = T.dmg[lv] * k; const big = isBlimp(b);
      if (big && lv >= 4) { d *= lv >= 5 ? 3 : 2.5; if (b.type !== 'boss' && b.type !== 'bad' && b.type !== 'zomg') b.stun = Math.max(b.stun, lv >= 5 ? 0.9 : 0.7); if (lv === 4) G.drags = (G.drags || 0) + 1; }
      if (lv >= 5 && (b.type === 'zomg' || b.type === 'bad') && b.hp <= 4000 * k) { d = b.hp + 1; G.oneBites = (G.oneBites || 0) + 1; }
      const hp0 = b.hp; hit(b, Math.round(d), src, null, true); if (lv >= 5) { G.megaChomps = (G.megaChomps || 0) + 1; if (big) G.megaBlimpDmg = (G.megaBlimpDmg || 0) + Math.max(0, hp0 - Math.max(0, b.dead ? 0 : b.hp)); }
      if (lv >= 3) for (const o of G.bloons.slice()) if (o !== b && !o.dead && Math.hypot(o.x - b.x, o.y - b.y) < (lv >= 5 ? 90 : 40)) hit(o, Math.round((lv >= 5 ? 40 : 4) * k), src, null, true);
      G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 8, R: lv >= 5 ? 90 : 36, life: 0.4, max: 0.4, col: '#7fd8ff' }); if (lv >= 5) G.shake = Math.max(G.shake || 0, 4);
    } else {
      const b = beastPick(t, R, x => !x.camo || e.camo || lv >= 5); if (!b) continue;
      B.cd = T.cd[lv]; B.tx = b.x; B.ty = b.y + 10; B.act = 0.3; B.x += (b.x - B.x) * 0.5; B.y += (b.y - B.y) * 0.5;
      const A = T.aoe[lv]; let n = 0; for (const o of G.bloons.slice()) if (!o.dead && Math.hypot(o.x - b.x, o.y - b.y) < A + BT[o.type].r * 0.5) { hit(o, Math.round(T.dmg[lv] * k * (isBlimp(o) && lv >= 3 ? 3 : 1)), src, null, true); n++; if (n > 40) break; }
      G.landChomps = (G.landChomps || 0) + 1; G.landHits = (G.landHits || 0) + n; G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 6, R: A, life: 0.3, max: 0.3, col: '#ffb070' });
    }
  }
}
function stomp(t, a) {
  const B = t.bst && t.bst.land, cx = B ? B.x : t.x, cy = B ? B.y : t.y, src = srcOf(t, t.eff, { dtype: 'normal', knock: 0 });
  G.stomps = (G.stomps || 0) + 1; G.shake = a.big ? 18 : 9; sfx.boom(); if (B) B.stompT = G.time + 0.7;
  G.fx.push({ k: 'ring', x: cx, y: cy, r: 10, R: a.r, life: 0.7, max: 0.7, col: '#ffb070' }); G.fx.push({ k: 'ring', x: cx, y: cy, r: 30, R: a.r * 0.7, life: 0.5, max: 0.5, col: '#fff0c0' }); G.fx.push({ k: 'boom', x: cx, y: cy, r: 80, life: 0.5, max: 0.5, col: '#c8803a' });
  G.fx.push({ k: 'banner', txt: a.big ? 'Mega Stomp' : 'Primal Stomp', life: 1.2, max: 1.2 });
  for (const b of G.bloons.slice()) { if (b.dead || Math.hypot(b.x - cx, b.y - cy) > a.r) continue; const bl = isBlimp(b); if (b.type !== 'boss') b.stun = Math.max(b.stun, bl ? a.moabStun : a.stun); hit(b, bl ? a.moab : a.dmg, src, null, true); G.stompHits = (G.stompHits || 0) + 1; }
}
function roar(t, a) {
  t.rampT = G.time + a.dur; G.roars = (G.roars || 0) + 1; G.shake = 20; sfx.horn();
  G.fx.push({ k: 'banner', txt: 'Apex Roar', life: 1.8, max: 1.8 }); G.fx.push({ k: 'flash', col: 'rgba(255,200,120,.45)', life: 0.7, max: 0.7 }); G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 20, R: 900, life: 1, max: 1, col: '#ffd27a' });
  const src = srcOf(t, t.eff, { dtype: 'normal', knock: 0 });
  for (const b of G.bloons.slice()) { if (b.dead) continue; if (b.type !== 'boss') b.stun = Math.max(b.stun, isBlimp(b) ? a.moabStun : a.stun); hit(b, isBlimp(b) ? a.moab : a.dmg, src, null, true); G.roarHits = (G.roarHits || 0) + 1; }
}
const TOTEMS = ['storm', 'frost', 'valor'];
function totemStep(t, e, dt) {
  G.totems = G.totems || []; t.totT = (t.totT ?? 1.2) - dt; if (t.totT > 0) return; t.totT = 3.5;
  const mine = G.totems.filter(k => k.t === t); if (mine.length >= e.totemN) return;
  const kind = TOTEMS.find(x => !mine.some(k => k.kind === x)) || 'storm';
  let spot = null;
  for (let i = 0; i < 60 && !spot; i++) { const p = G.map.built[Math.floor(Math.random() * G.map.built.length)], q = posAt(p, p.length * (0.05 + Math.random() * 0.9)), side = Math.random() < 0.5 ? 1 : -1, off = G.map.trackW / 2 + 18, x = q[0] + Math.cos(q[2] + 1.5708) * off * side, y = q[1] + Math.sin(q[2] + 1.5708) * off * side;
    if (Math.hypot(x - t.x, y - t.y) < e.range && x > 20 && x < W - 20 && y > 40 && y < H - 20 && !G.totems.some(k => Math.hypot(k.x - x, k.y - y) < 50) && G.map.built.every(pp => distToPath(pp, x, y) > G.map.trackW / 2 + 8)) spot = [x, y]; }
  if (!spot) { const a = mine.length * 2.1; spot = [t.x + Math.cos(a) * 60, t.y + Math.sin(a) * 45]; }
  G.totems.push({ t, kind, x: spot[0], y: spot[1], cd: 0.5, born: G.time, pulse: 0 }); G.totemsPlaced = (G.totemsPlaced || 0) + 1; G.dirty = true;
  G.fx.push({ k: 'ring', x: spot[0], y: spot[1], r: 4, R: 46, life: 0.5, max: 0.5, col: kind === 'storm' ? '#ffe066' : kind === 'frost' ? '#8fe3ff' : '#ff9a5a' });
}
function totemTick(dt) {
  G.totems = G.totems.filter(k => G.towers.includes(k.t));
  for (const k of G.totems) {
    const surge = k.t.surgeT > G.time, e = k.t.eff || {}; k.pulse = Math.max(0, k.pulse - dt); k.cd -= dt * (surge ? 4 : 1); if (k.cd > 0) continue;
    if (k.kind === 'storm') { k.cd = 0.75; const src = srcOf(k.t, e, { dtype: 'normal', knock: 0 }); const list = G.bloons.filter(b => !b.dead && !b.camo && Math.hypot(b.x - k.x, b.y - k.y) < 150).sort((p, q) => progress(q) - progress(p)).slice(0, surge ? 3 : 1);
      for (const b of list) { G.fx.push({ k: 'beam2', x: k.x, y: k.y - 34, x2: b.x, y2: b.y, col: '#ffe066', w: 3, life: 0.12, max: 0.12 }); hit(b, (e.totemDmg || 2) * (BT[b.type].moab ? 3 : 1), src, null, true); G.zaps = (G.zaps || 0) + 1; if (surge) G.surgeZaps = (G.surgeZaps || 0) + 1; } if (list.length) k.pulse = 0.3; }
    else if (k.kind === 'frost') { k.cd = 0.4; let n = 0; const src = srcOf(k.t, e, { dtype: 'normal', knock: 0 }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - k.x, b.y - k.y) < 125) { b.slowT = Math.max(b.slowT, 0.6); b.slowM = Math.min(b.slowM, BT[b.type].moab ? 0.75 : 0.5); n++; if (surge) { hit(b, 1, src, null, true); G.surgeFrost = (G.surgeFrost || 0) + 1; } } G.frostSlows = (G.frostSlows || 0) + n; if (n) k.pulse = 0.3; }
    else { k.cd = 1; k.pulse = 0.3; }
  }
}
function guardian(t, a) {
  G.guards = G.guards || []; G.convergences = (G.convergences || 0) + 1; sfx.horn();
  G.fx.push({ k: 'banner', txt: 'Ancestral Convergence', life: 1.8, max: 1.8 });
  G.map.built.forEach((p, i) => G.guards.push({ t, path: i, d: p.length - 10, sp: a.speed || 170, dmg: a.dmg, moab: a.moab, tick: 0, x: 0, y: 0, ang: 0, born: G.time }));
}
function guardStep(dt) {
  for (const q of G.guards) { const p = G.map.built[q.path]; q.d -= q.sp * dt; const s = posAt(p, Math.max(0, q.d)); q.x = s[0]; q.y = s[1]; q.ang = s[2]; q.tick -= dt;
    if (q.tick <= 0) { q.tick = 0.2; const src = srcOf(q.t, q.t.eff || {}, { dtype: 'normal', knock: 0 }); for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q.x, b.y - q.y) < 64 + BT[b.type].r * 0.5) { hit(b, BT[b.type].moab ? q.moab : q.dmg, src, null, true); G.guardHits = (G.guardHits || 0) + 1; } } }
  G.guards = G.guards.filter(q => q.d > 0 && G.towers.includes(q.t));
}
export function obstacleAt(x, y) { if (!G || !G.cleared) return null; return G.map.obstacles.find(o => o.rem && !G.cleared.includes(o.rid) && inObs(o, x, y, 6)) || null; }
export function clearObstacle(o) {
  if (!o || !o.rem || G.cleared.includes(o.rid)) return false;
  const c = G.sandbox ? 0 : o.rem, [x, y, r] = o.c;
  if (G.cash < c) { sfx.deny(); G.fx.push({ k: 'text', x, y: y - r - 14, txt: 'Need $' + c, col: '#ff7a7a', life: 1, max: 1 }); return false; }
  G.cash -= c; G.cleared.push(o.rid); G.obsCleared = (G.obsCleared || 0) + 1; G.dirty = true;
  const col = o.k === 'obelisk' ? '#b98bff' : '#cfefff';
  for (let i = 0; i < 24; i++) { const a = Math.random() * 6.283, s = 80 + Math.random() * 220; G.fx.push({ k: 'spark', x: x + Math.cos(a) * r * 0.4, y: y + Math.sin(a) * r * 0.4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, col, life: 0.7, max: 0.7 }); }
  G.fx.push({ k: 'ring', x, y, r: 6, R: r * 2.2, life: 0.5, max: 0.5, col }); G.fx.push({ k: 'boom', x, y, r: r * 1.4, life: 0.45, max: 0.45, col });
  G.shards = G.shards || []; G.shards.push({ x, y, r, col, born: G.time, obelisk: o.k === 'obelisk', seed: Math.random() * 99 });
  G.fx.push({ k: 'text', x, y: y - r - 10, txt: c ? '-$' + c : 'Cleared', col: '#ffe066', life: 1, max: 1 });
  G.shake = Math.max(G.shake || 0, 6); sfx.boom(); return true;
}

// ---------- schema tower kits (src/core/registry.js) ----------
export const kctx = makeCtx({ G: () => G, hit, erase, spawnProj, lastProj: () => G.projs[G.projs.length - 1], srcOf, pickTarget, nearestBloon, trackPts, posAt, earn, sfx });
const bossApi = { makeBloon, sfx };
function kitEach(hook) { for (const t of G.towers) if (t.def.schema && t.eff) { const k = kindFor(t); if (k && k[hook]) k[hook](t, kctx); } }
function fire(ev) { const l = G.kitOn && G.kitOn[ev]; if (l) for (const fn of l) fn(kctx); }
