# Enemy and keeper art licenses (Airron's Stand)

All files in this folder (assets/enemies/) and assets/chars/{iskera,liris,wess}.png come from Airron's Fall (Airron Kennedy's own game, artifacts/emberfall-arena/public/assets) and are original works: AI-assisted, created with Grok, owned by Airron Kennedy and cleared for commercial use. The source record is Airron's Fall docs/ASSET_LICENSES.md ("Original ... AI-assisted, Created with Grok").

| File | Enemy | Source in Airron's Fall |
|---|---|---|
| gn, mi, as, mo, pp, ch, gl, ab, tc, kb, re, cc, aw, mc, dc, ur, bs | Ember Gnat through the bosses | arena/foes/*, arena/final-boss |

No third-party art is used. Codes cm (Cinder Moth), rh (Rime Husk) and gw (Gloamwing) now have art from Package C (below). They are already in the image list, because js/main.js loads every code in ENEMY_ART (js/bloons.js KEY2CODE). New art must be original or Grok-generated, and must be noted in this file.

## Package C files (Bartenbot)

All files here come from Airron Kennedy's own Airron's Fall art. Nothing comes from another game or franchise, and there is no stock art. Package C made no new AI images: every file is a recolor, upscale or procedural edit of existing Airron's Fall sprites. Those source sprites are AI-assisted per Airron's Fall docs/ASSET_LICENSES.md (credit line "Art created with Grok"), and that record carries over to these derivatives.
Folders and flat files are named by enemy code (CONTRACT.md). The flat gn, mi, as, mo, pp, ch, gl, ab, tc, kb, re, cc, aw, mc, dc, ur and bs files are Airron Bot's copies of the same Airron's Fall sprites. The files listed below are Package C's, and every one is rebuilt by `build_art.py` (deterministic) from his Airron's Fall sprites in `arena/assets`.

| File(s) | Derived from | How |
|---|---|---|
| cm.png, cm/sprite.png | arena/assets/foes/foe-moth.png (Gloam Moth) | Ember-orange recolor + glow |
| rh.png, rh/sprite.png | arena/assets/ashling.webp (Ashling) | Frost-blue recolor + rime crust + cold rim light |
| gw.png (engine size), gw/state0-3.png | foe-moth.png | Dark violet recolor, 4x nearest-neighbor upscale (660x576), procedural tears and veil glow per damage state |
| re/state0-3.png | foes/foe-engine.png | Upscale + procedural cracks, chips and embers (4 damage states) |
| cc/state0-3.png | foes/foe-leaper.png | Same |
| aw/state0-3.png | arena/assets/ash-elite.webp | Same |
| mc/state0-3.png | foes/foe-matron.png | Same, hotter ember seams (the runtime adds gown embers) |
| kb/state0-1.png | foes/foe-knell.png | Whole bell and cracked bell |
| dc/phase1-3.png | foes/foe-cardinal.png | Crozier and tide glow that grows by phase, cracks, water drips |
| ur/phase1-3.png | foes/foe-regent.png (phases 1-2), arena/assets/final-boss.png (phase 3) | Dark aura that deepens by phase, star motes, cracks |
| plated/small, tank, carrier.png | none (original) | Procedural rusted riveted plates, drawn at 1/4 size and upscaled |

The Veiled ash-haze dither, Rekindling ember pulse and flame icon, and the boss auras are drawn at runtime in `src/render/enemies/index.js`. They are original code with no image assets.
