# Audio licenses

Every sound in this game is synthesized at runtime with the Web Audio API in `js/audio.js`.
There are no audio files, samples or third-party sound assets. All sounds are original work
written for this game and are release-safe (no attribution or license obligations).

| Sound | Where it plays | Origin |
| --- | --- | --- |
| UI click (`click`) | Menu and HUD buttons | Original, procedural (triangle blip + noise tick) |
| Time tick (`tick`) | Time Stop power | Original, procedural (square blips) |
| Creature defeat (`defeat: creature`) | Enemy layer defeated, creature profile | Original, procedural (low-passed noise thump + filtered sawtooth growl, pitch jitter, voice limiter) |
| Armor shatter (`defeat: shatter`) | Armored profile defeated | Original, procedural (high-passed noise + random metallic partials) |
| Stealth dissolve (`defeat: dissolve`) | Stealth profile defeated | Original, procedural (rising noise sweep + falling sine glide, reverb) |
| Carrier breakup (`defeat: breakup`) | Carrier profile defeated | Original, procedural (low noise boom + sub sine + debris clicks) |
| Boss death (`defeat: boss`, `bossDown`) | Boss defeated | Original, procedural (rumble + brass chord progression) |
| Hits (`hit: flesh / clang / shimmer / thud`) | Damaging hits on multi-hit enemies | Original, procedural |
| Armor crack / clang / clink | Ceramic-type crack, immune hits, frozen bounces | Original, procedural |
| Tower attacks (`fire`: whoosh, blade, gun, launch, zap, laser, arcane, fire, frost, wind, spin) | Each tower attack, chosen by projectile and effect type | Original, procedural |
| Legacy shot / throw / zap / boom / freeze | Abilities and special attacks | Original, procedural |
| Placement (`place`) | Tower placed | Original, procedural (thud + two-note chime) |
| Upgrade (`upgrade`) | Tower upgraded | Original, procedural (arpeggio + sparkle) |
| Sell, cash, deny, leak, ability | Economy and alerts | Original, procedural |
| Round start (`start`) | Round begins | Original, procedural (brass swell + drum) |
| Round end (`roundClear`) | Round cleared | Original, procedural (two-chord cadence + chime) |
| Horn (`horn`) | Milestone rounds, surges | Original, procedural (filtered detuned sawtooth brass) |
| Boss stinger (`bossIn`) | A boss appears | Original, procedural (low brass cluster + timpani roll) |
| Music: Title | Title and the other maps | Original composition, procedural sequencer |
| Music: Stillmoss Cloister | Easy map | Original composition (D dorian harp, flute, hand drum in rounds) |
| Music: Saltglass Fen | Medium map | Original composition (A aeolian bells, drone, soft pulse) |
| Music: Vespergate Sanctum | Hard map | Original composition (organ, choir pad, timpani in rounds) |
| Room reverb | Shared by music and large effects | Generated impulse response (decaying noise), original |

Volume: master, SFX and music sliders plus Mute All in Settings, saved to localStorage
(`pf-master`, `pf-vol`, `pf-mvol`, `pf-muted`, `pf-music`). Audio unlocks on the first
pointer, key or touch input.
