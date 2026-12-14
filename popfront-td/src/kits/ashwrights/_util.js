// Shared helpers for Package C kits (Ashwrights, Sigils, heroes). Pure functions, no DOM.
// Kits talk to the engine only through the registry ctx (TOWERS.md section 8 + CONTRACT.md v1.1).
import { registerKind, registerAbility } from '../../core/registry.js';
export function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const S = (t) => t.eff || t.stats || {};
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Engine enemies keep legacy keys; annotate the flags kits read (carrier, tank, veiled, plated).
function tag(ctx, e) { if (ctx.isCarrier) { e.carrier = ctx.isCarrier(e); e.tank = ctx.isTank(e); e.veiled = !!e.camo; e.plated = !!e.fort; } return e; }
export const speedOf = (ctx, e) => e.speed ?? (ctx.def ? (ctx.def(e).speed || 1) : 1);
// Enemies: mode null = the tower's own targeting mode; 'all' = everything visible in range; 'global' = whole track.
export function Q(ctx, t, mode) {
  const l = mode === 'global' ? ctx.targets(t, 'first', { range: 1e9 }) : ctx.targets(t, mode === 'all' ? 'first' : (mode || undefined));
  for (const e of l) tag(ctx, e); return l;
}
export function near(list, p, r) { const out = []; for (const e of list || []) if (e && !e.dead && dist(e, p) <= r) out.push(e); return out; }
export const all = (t, ctx) => Q(ctx, t, 'all');
// Ground effects hit what stands in them, Veiled included (like blasts), but only inside the tower's reach.
export function around(t, ctx, x, y, r) { if (ctx.inRadius) return ctx.inRadius(x, y, r, true).map(e => tag(ctx, e)); return near(all(t, ctx), { x, y }, r); }
export function first(t, ctx) { const l = Q(ctx, t, null); return l.length ? l[0] : null; }
export function towersNear(t, ctx, global) { const r = global ? 1e9 : (S(t).range || 100); return ctx.towersNear ? ctx.towersNear(t.x, t.y, r, t) : []; }
// Damage. In the engine the tower's src carries its carrier/tank bonuses; the bare mock path adds them here.
export function hit(t, ctx, e, amt, s, extra) { s = s || S(t);
  if (ctx.src) return ctx.damage(e, amt, s.dtype || 'flame', ctx.src(t, extra));
  return ctx.damage(e, amt + (e.carrier ? (s.carrier || 0) : 0) + (e.tank ? (s.tank || 0) : 0), s.dtype || 'flame', t); }
// Status ids from the design mapped onto the ones the engine implements (kitctx status()).
export function stat(ctx, e, id, dur, p) { p = Object.assign({ carriers: true }, p || {});
  switch (id) {
    case 'hold': if (p.back) return ctx.status(e, 'knock', 0, { amt: p.back === 'bend' ? 200 : p.back, carriers: true }); return ctx.status(e, 'hold', dur, p);
    // Without the engine (unit-test mocks), fall back to the old approximations.
    case 'rust': if (!ctx.G) return ctx.damage(e, p.layers || 1, 'true', p.tower); { const src = ctx.src && p.tower ? ctx.src(p.tower, { noHook: true }) : p.tower; ctx.status(e, 'rust', dur || 3, { amt: 1, carriers: p.carriers }); return p.layers ? ctx.damage(e, p.layers, 'true', src) : false; }
    case 'decay': if (!ctx.G) return ctx.status(e, 'burn', dur, { dps: Math.max(1, Math.round((p.amt || 0.1) * 10)) }); return ctx.status(e, 'decay', dur, { amt: p.amt || 0.1, src: ctx.src && p.tower ? ctx.src(p.tower, { noHook: true }) : undefined });
    case 'brittle': if (!ctx.G) return ctx.status(e, 'mark', dur, { key: 'brittle' }); return ctx.status(e, 'brittle', dur, { amt: p.amt || 1 });
    case 'blank': if (!ctx.G) return ctx.damage(e, Math.max(1, e.hp || 1), 'true', p.tower); return ctx.status(e, 'blank', 0, { carriers: !!p.carriers, src: ctx.src && p.tower ? ctx.src(p.tower, { noHook: true }) : {} });
    default: return ctx.status(e, id, dur, p);
  } }
// Where an enemy will be in 'sec' seconds (engine track; the mock has no track, so it stays put).
export function ahead(ctx, e, sec) { if (ctx.posAt && e.path !== undefined && e.d !== undefined) { const p = ctx.posAt(e.path, e.d + speedOf(ctx, e) * 72 * sec); if (p) return { x: p[0], y: p[1] }; } return { x: e.x, y: e.y }; }
// Points along every track path ({ x, y, path, d }), sampled every 'step' px. Empty without a track (mock).
export function trackSamples(ctx, step = 8) { const out = []; if (!ctx.paths || !ctx.posAt) return out; ctx.paths().forEach((P, pi) => { for (let d = 0; d < P.length; d += step) { const q = ctx.posAt(pi, d); out.push({ x: q[0], y: q[1], path: pi, d }); } }); return out; }
export function push(ctx, e, px) { stat(ctx, e, 'hold', 0, { back: px }); }
export function buff(ctx, t, list, mods, dur) { if (list.length) ctx.buff(list, Object.assign({ id: t.kitId || (t.def && t.def.id) || 'pc' }, mods), dur); }
// Visual event list read by src/render/kits/*. Kits push, update ages and trims.
export function fx(t, o) { const s = t.state; (s.fx || (s.fx = [])).push(Object.assign({ age: 0, life: 0.4 }, o)); if (s.fx.length > 48) s.fx.shift(); }
export function ageFx(t, dt) { const l = t.state.fx; if (!l) return; for (let i = l.length - 1; i >= 0; i--) { l[i].age += dt; if (l[i].age >= l[i].life) l.splice(i, 1); } }
export function base(t, extra) { t.kitId = t.kitId || (t.def && t.def.id); t.state = Object.assign({ cd: 0, time: 0, fireT: -9, fx: [], rnd: rng((t.id || 1) * 7919 + ((t.x | 0) << 8) + (t.y | 0)) }, extra || {}); }
export function tick(t, dt) { t.state.time += dt; t.state.cd -= dt; ageFx(t, dt); }
export function fired(t) { t.state.fireT = t.state.time; t.anim = 1; }
const NAMES = { 'pell:carpet': 'Kindly Burns', 'tovik:wardenhold': 'Warden of the Ember Lane', 'orlan:gather': 'The Ones That Wander', 'twen:bank': 'Hard to Bruise', 'joryn:pitfire': 'Lose a Hand', 'talvek:censer': 'Thurible of the Veil', 'talvek:relist': 'The List Was Early', 'taren:light': 'Sentence Over', 'ylaen:nohurry': 'No Hurry', 'osha:fall': 'Light Can Hear You', 'osha:still': 'Absolute Stillness', 'miren:court': 'The Court Is Larger', 'ruen:deep': 'Deepest Blow' };
const ICONS = ['hundred-stars', 'starfall', 'bright-mind', 'swift-feet', 'heavy-hits'];
// Register a kit under its tower id (CONTRACT v1.1) plus its abilities as '<towerId>:<id>'.
export function register(id, impl, abilities, names) {
  impl.abilities = abilities || {}; registerKind(id, impl);
  Object.entries(abilities || {}).forEach(([k, fn], i) => registerAbility(id + ':' + k, { name: (names && names[k]) || NAMES[id + ':' + k] || k, icon: ICONS[i % ICONS.length], cd: 60, run: (t, a, ctx) => fn(t, ctx) }));
  return impl;
}
