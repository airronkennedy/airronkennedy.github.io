# Package C integration notes (Bartenbot)

Package C adds the 9 Ashwrights, the 4 Sigils, the heroes Maera, Thael, Ilsabet and Selka, enemy art for the new codes and carrier/boss damage states, FX profiles and Web Audio voices. It follows CONTRACT.md v1.1 and Package B's hero loader.

## Wiring
- Towers: `src/data/towers/ashwrights.json` and `sigils.json` (frozen schema). Kits are `src/kits/ashwrights/<id>.js` and `src/kits/wardens/<id>.js` (the Sigils' group is "wardens"). They load automatically, are registered under the tower id with registerKind, and register abilities as `<towerId>:<id>`.
- Heroes: `src/data/heroes/<id>.json` in Package B's hero shape (base.kind, 20 levels, abilities at Lv3 and Lv10). Each hero has 3 entries in `src/kits/heroes/_install.js`: the JSON import, the kit import, and the adaptHero array. Maera replaces the legacy vyrra entry and Thael replaces solenne. Ilsabet and Selka replace the legacy entries with the same ids. Level-gated hit changes (Maera's Shy Fire and Yard Fires, Thael's Rime Page) use the engine's `preHit` hook. There is no second loader and no extra hit hook.
- Draw: `src/render/kits/{ashwrights,sigils,heroes-c}.js` (drawUnder/drawOver). Package B owns `heroes.js`.
- Enemy art: flat `assets/enemies/<code>.png` for cm, rh and gw. These are already in js/main.js's image list through ENEMY_ART (KEY2CODE). Large damage-state and phase renders are in `assets/enemies/<code>/stateN.png` / `phaseN.png`, with `src/render/enemies/index.js` (drawEnemy, stateIndex, fxProfileOf, onState).
- Audio: `sfx.kit(towerId, event)`, `sfx.carrierBreak(i)`, `sfx.bossStinger('dc'|'ur')`, `sfx.phase(n)`, `sfx.veil()`, `sfx.rekindle()`. See AUDIO_LICENSES.md.

## Open items for the engine owner
- js/bloons.js does not draw damage states or phases yet. Call drawEnemy, or stateIndex plus the state images, and wire onState to sfx.carrierBreak / sfx.phase.
- Selka's Extra Ring sets `target.extraRingUntil`. The 5-2-0 cap check in upgradeInfo has to honour it before the 5-3-0 window works.
- No engine statuses exist for rust, decay, brittle or blank. The kits approximate them: rust and blank as true damage, decay as burn, brittle as mark. Twen's upgDiscount/sellBonus and Idra's heroXp/abilityCd buffs are not supported by ctx.buff.
- bench.mjs picks placements without regard to the path, so on multi-path maps it can test the wrong path. tools/sim/out/probe-c3.mjs (not committed) is a path-aware check.

## Tests
`node --test tests/package-c-data.test.mjs tests/ashwrights.test.mjs tests/sigils.test.mjs tests/heroes-c.test.mjs` runs 20 tests. `tests/gallery-c.html` is a dev-only gallery. Build it with `esbuild tests/gallery-c.js --bundle --format=esm --outfile=tools/sim/out/gallery-c.js`.
