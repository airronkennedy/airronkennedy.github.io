// Default kinds that any schema tower can use with core stats alone. A tower that needs its own behaviour
// registers a kit under its own id (registerKind('<towerId>', ...)), which takes priority over these.
import { registerKind } from './registry.js';
import { aim, ready, fireProj, shock, chain, boom } from './kitlib.js';
registerKind('proj', { params: ['proj', 'hom', 'life'], update(t, dt, ctx) { if (!ready(t, dt)) return; const b = ctx.target(t); if (!b) return; t.cd = t.eff.rate; aim(t, b); fireProj(ctx, t, b); } });
registerKind('bell', { params: [], update(t, dt, ctx) { if (!ready(t, dt)) return; const e = t.eff; if (!ctx.targets(t).length) return; t.cd = e.rate; t.anim = 1; shock(ctx, t.x, t.y, e.range, e.dmg, ctx.src(t), e.pierce); } });
registerKind('chain', { params: ['chain'], update(t, dt, ctx) { if (!ready(t, dt)) return; const b = ctx.target(t); if (!b) return; t.cd = t.eff.rate; aim(t, b); chain(ctx, t, b, t.eff.chain || 3, t.eff.dmg, ctx.src(t)); } });
registerKind('zone', { params: [], update(t, dt, ctx) { if (!ready(t, dt)) return; t.cd = t.eff.rate; shock(ctx, t.x, t.y, t.eff.range, t.eff.dmg, ctx.src(t), t.eff.pierce, 'rgba(160,120,255,.6)'); } });
registerKind('meteor', { params: [], update(t, dt, ctx) { if (!ready(t, dt)) return; const c = ctx.densest(t, t.eff.range, t.eff.splash || 40); if (!c) return; t.cd = t.eff.rate; t.anim = 1; ctx.fx({ k: 'meteor', x: c.x, y: c.y, r: t.eff.splash || 40, life: 0.5, max: 0.5 }); boom(ctx, c.x, c.y, t.eff.splash || 40, t.eff.dmg, ctx.src(t), t.eff.pierce); } });
