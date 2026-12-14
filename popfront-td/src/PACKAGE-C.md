# Package C integration notes (Bartenbot)

Package C covers the ground, fire and sigil kits, 4 heroes, and all enemy art and audio. Everything sits in the section 9 layout, so no core file is edited.
Phase 0 has not landed on airrons-stand/overhaul yet (no src/core, registry, validator or harness). Until it does, nothing here is imported by `js/main.js`. The only live changes are the new FX profiles in `js/juice.js` and the new voices in `js/audio.js`.

## Wiring
- Kits: `src/kits/{ashwrights,sigils,heroes}/index.js` export `KITS` and `register(registerKind)`, which registers each kit under its **tower id**. Taren and Idra share base.kind "proj", so resolve hooks by tower id first, then by kind.
- Draw: `src/render/kits/{ashwrights,sigils,heroes}.js` export `draw(t, g)` and `attachDraw(KITS)`. Call `setArtBase('')` from popfront-td/.
- Enemies: `src/render/enemies/index.js` provides `ENEMY_ART` (code to sprite, states or phases, size, fxProfile), `drawEnemy(g, e, x, y, {T, dx, dy, rot, onState})`, `preload()`, `setRoot('../')` and `fxProfileOf(code)`. Set `BT[code].fxProfile = ENEMY_ART[code].profile`. `onState` fires when a carrier or boss changes damage state or phase. Wire it to `sfx.carrierBreak(i)` or `sfx.phase(i)`.
- Audio: `sfx.kit(towerId, event)`, `sfx.bossStinger('dc'|'ur')`, `sfx.phase(n)`, `sfx.veil()` and `sfx.rekindle()`. Enemy defeats and hits come from the profiles.

## ctx assumptions (frozen API, details the contract leaves open)
- `targets(t, mode)` modes used: `first` (sorted by track progress), `all` (in range), `global` (whole track), `towers` (towers in range), `towers-global`. An optional `t.mode` overrides first.
- Status params: `slow {amt}`, `burn {dps}`, `hold {back: px | 'bend'}` (pushback through the shared hold id), `rust {layers}`, `decay {amt, spread}`, `brittle {amt}`. `blank` and `unplate` use dur 0 (instant).
- Events: `pop(enemy, srcTower)`, `kill(enemy)` and `leak(enemy)`. Heroes also get `onLevel(t, ctx, level)`.
- Tower fields read: `stats` (resolved), `state` (kit-owned), `tiers` ([a, b, c]), `level`, `angle` (Ylaen placement rotation), `aim` (Pell aim-anywhere), `kitId` and `size`.
- Enemy fields read: `x`, `y`, `d`, `speed`, `hp`, `maxHp` (or `fhp`), `type`, `carrier`, `tank`, `veiled`, `plated` and `rekindling` (or `regrow`).
- Abilities are exported as `kit.abilities[name](t, ctx, target?)`, using the names from the data's `ability` stat.

## Tests
`node --test tests/package-c-data.test.mjs tests/ashwrights.test.mjs tests/sigils.test.mjs tests/heroes-c.test.mjs` runs 20 deterministic tests against a mock ctx. The data test stands in for `tools/sim/validate.mjs` until that exists. `tests/gallery-c.html` is a dev-only visual gallery that runs the real kits.
