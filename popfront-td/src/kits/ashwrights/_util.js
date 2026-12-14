// Shared helpers for Package C kits (Ashwrights, Sigils, heroes). Pure functions, no DOM.
// Kits only talk to the engine through the frozen registry ctx (TOWERS.md section 8).
export function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const S = (t) => t.stats || t.s || {};
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function near(list, p, r) { const out = []; for (const e of list || []) if (e && !e.dead && dist(e, p) <= r + (e.r || 0)) out.push(e); return out; }
export function all(t, ctx) { return ctx.targets(t, 'all') || []; }
export function first(t, ctx) { const l = ctx.targets(t, t.mode || 'first'); return l && l.length ? l[0] : null; }
// Extra damage vs tanks and carriers (core stat keys tank and carrier, TOWERS.md section 8).
export function bonus(s, e) { return (e.carrier ? (s.carrier || 0) : 0) + (e.tank ? (s.tank || 0) : 0); }
export function hit(t, ctx, e, amt, s) { s = s || S(t); ctx.damage(e, amt + bonus(s, e), s.dtype || 'flame', t); }
// Visual event list read by src/render/kits/*. Kits push, update ages and trims.
export function fx(t, o) { const st = t.state; (st.fx || (st.fx = [])).push(Object.assign({ age: 0, life: 0.4 }, o)); if (st.fx.length > 48) st.fx.shift(); }
export function ageFx(t, dt) { const l = t.state.fx; if (!l) return; for (let i = l.length - 1; i >= 0; i--) { l[i].age += dt; if (l[i].age >= l[i].life) l.splice(i, 1); } }
export function base(t, extra) { t.state = Object.assign({ cd: 0, time: 0, fireT: -9, fx: [], rnd: rng((t.id || 1) * 7919 + ((t.x | 0) << 8) + (t.y | 0)) }, extra || {}); }
export function tick(t, dt) { t.state.time += dt; t.state.cd -= dt; ageFx(t, dt); }
export function fired(t) { t.state.fireT = t.state.time; }
// Pushback through the shared hold status: engine moves the enemy back params.back px along the track.
export function push(ctx, e, px, dur) { ctx.status(e, 'hold', dur || 0.15, { back: px }); }
export function towersNear(t, ctx) { return ctx.targets(t, 'towers') || []; }
