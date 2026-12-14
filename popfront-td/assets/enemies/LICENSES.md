# Enemy art licenses (Package C)

All files here are Airron Kennedy's own art. Nothing comes from another game or franchise, and no stock art or AI image generation was used.
Every file is rebuilt by `build_art.py` (deterministic) from his Airron's Fall sprites in `arena/assets`.

| File(s) | Derived from | How |
|---|---|---|
| cinder-moth/sprite.png | arena/assets/foes/foe-moth.png (Gloam Moth) | Ember-orange recolor + glow |
| rime-husk/sprite.png | arena/assets/ashling.webp (Ashling) | Frost-blue recolor + rime crust + cold rim light |
| gloamwing/state0-3.png | foe-moth.png | Dark violet recolor, 4x nearest-neighbor upscale (660x576), procedural tears and veil glow per damage state |
| reliquary-engine/state0-3.png | foes/foe-engine.png | Upscale + procedural cracks, chips and embers (4 damage states) |
| charnel-colossus/state0-3.png | foes/foe-leaper.png | Same |
| ashen-warlord/state0-3.png | arena/assets/ash-elite.webp | Same |
| matron-of-cinders/state0-3.png | foes/foe-matron.png | Same, hotter ember seams (the runtime adds gown embers) |
| knellbearer/state0-1.png | foes/foe-knell.png | Whole bell and cracked bell |
| drowned-cardinal/phase1-3.png | foes/foe-cardinal.png | Crozier and tide glow that grows by phase, cracks, water drips |
| unlit-regnant/phase1-3.png | foes/foe-regent.png (phases 1-2), arena/assets/final-boss.png (phase 3) | Dark aura that deepens by phase, star motes, cracks |
| plated/small, tank, carrier.png | none (original) | Procedural rusted riveted plates, drawn at 1/4 size and upscaled |

The Veiled ash-haze dither, Rekindling ember pulse and flame icon, and the boss auras are drawn at runtime in `src/render/enemies/index.js`. They are original code with no image assets.
