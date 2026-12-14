# Airron's Stand engine contract

The v1 schema is section 8 of the design doc (TOWERS.md). This file holds the v1.1 additions.

## Contract v1.1 additions (Airron Bot, Dec 14 2026)

Everything below is additive. Nothing in section 8 changed meaning. The engine on branch airrons-stand/overhaul implements all of it; copy of this section lives in popfront-td/CONTRACT.md.

**Loading (no shared index file to edit).** src/core/registry.js loads src/data/towers/{vanguard,marksmen,ashwrights,sigils,starcallers,bells}.json if present, and for each tower requires src/kits/<tower.group>/<tower.id>.js. A missing file is skipped. A kit that throws for any other reason fails the build. A JSON file has the shape { "towers": [TowerDef...], "heroes": [...] }. Note the kit folder follows the tower's group field (bells.json towers use group "wardens", so their kits are in src/kits/wardens/).

**Kit lookup.** registerKind(name, impl): the engine looks up KINDS[tower.id] first, then KINDS[base.kind]. Register your kit under the tower id when several towers share a kind name. A tower is only added to the game if one of the two exists.

**Default kinds** (src/core/kinds.js) for towers that need no custom code: proj (aimed shots using count, spread, pierce, bounce, seek), bell (ring pulse hitting everything in range up to pierce), chain (jumping lightning, param jumps), zone (ticking area on the track), meteor (delayed blast on the densest group).

**Hooks.** On top of v1 (init, update, onHit, onKill, onRoundStart, onRoundEnd, draw):
- modDmg(t, enemy, total, ctx, src) returns the new damage before armor and immunities apply. Runs for every hit from that tower.
- drawUnder(t, g, time) draws below the tower sprite; draw(t, g, time) above it.
- A damage source with noHook: true skips modDmg, onHit and onKill (use it for ability damage so it does not loop).
- onHit receives (t, enemy, ctx, { dmg, proj, src }).

**Abilities.** Register as '<towerId>:<id>' (lookup tries '<towerId>:<id>' then '<id>'). An upgrade grants it with stats: { ability: { op: '=', v: '<id>' } }. Impl: { name, icon, cd, run(t, abil, ctx) }.

**Extra core stat keys** (no params declaration needed): kind, ability, proj (projectile look), carrierPct (+x damage to carriers, 0.5 = +50%), buffR, buffAtk, buffDmg, buffPierce, buffRange, buffCamo (aura on towers within buffR), unveil, unplate, unregrow (hits strip that modifier), carrierSlow, carrierStun. carrier and tank in data map to the legacy moab and cer flags.

**Damage types.** dtype is normalized, so legacy names still work: sharp to pierce, cold to frost, magic, energy and plasma to star, fire to flame, normal and coldplus to true.

**ctx additions** (src/core/kitctx.js): G, time, enemies(), def(enemy), code(enemy), isCarrier(e), isTank(e), isBoss(e), progress(e) (0 to 1 along the track), targets(t, mode, { range, camo, x, y }), target(t), inRadius(x, y, r, seeVeiled), nearest(x, y, r, skip, seeVeiled), densest(t, range, r), src(t, extra), damage(e, amt, dtype, src) returns true when it defeated the enemy, project(t, target, opts) returns the projectile, status(e, id, dur, params) (slow, stun, hold, freeze, burn, unveil, unplate, unregrow, knock, mark; slow, stun and knock skip carriers unless params.carriers is true, and never affect bosses), towersNear(x, y, r, except), buff(towers, { id, rate, dmg, pierce, range, camo }, dur), cash(n), lives(n), fx(o), on(event, fn), spawnAlly(a), trackPoints(t, range), posAt(path, d), paths(), rng().

**Helpers** (src/core/kitlib.js, optional): aim, every(t, key, period, dt), ready(t, dt), fireProj(ctx, t, enemy, extra) (shots home lightly by default; pass seek: false for straight shots), shock, boom, chain, addZone, zonesStep, predict.

**Enemies.** Engine internals keep the legacy keys (red ... zomg, bad, ddt) so old towers keep working. Every enemy also has b.code with the design code, and BT[type].name with the display name: gn red, mi blue, as green, mo yellow, cm pink, pp black, rh white, ch purple, gl lead, ab zebra, tc rainbow, kb ceramic, re moab, cc bfb, gw ddt, aw zomg, mc bad, dc (Drowned Cardinal), ur (Unlit Regnant), bs (Ash Sovereign, Boss mode). Modifier flags on an enemy: camo (Veiled), regrow (Rekindling), fort (Plated).

**Enemy art.** sprite() looks for an image loaded as en_<code> (assets/enemies/<code>.png or .webp, listed in js/main.js). Codes with no file yet draw a tinted placeholder. Bartenbot: drop files in with those names and add them to the list in main.js.

**Harness.** node tools/sim/validate.mjs (data gate), node tools/sim/bench.mjs [--towers a,b] (damage per $1k per path and tier, plus counter truth: every counters claim is tested in the sim), node tools/sim/run.mjs [--diff hard] [--greedy --towers a,b] (full games). All three include every tower the registry loaded.

