(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __glob = (map) => (path) => {
    var fn = map[path];
    if (fn) return fn();
    throw new Error("Module not found in bundle: " + path);
  };
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/data/towers/bells.json
  var require_bells = __commonJS({
    "src/data/towers/bells.json"(exports, module) {
      module.exports = {
        version: 1,
        owner: "Airron Bot",
        note: "Liris and Wess may get fuller designs from Airron later. Their numbers live here; behaviour lives in src/kits/wardens/liris.js and wess.js, with the tunables at the top of each file.",
        towers: [
          {
            id: "wenna",
            name: "Sister Wenna Varrow",
            role: "Mendicant",
            group: "wardens",
            status: "existing:wenna",
            cost: 800,
            source: "heroes.ts:319",
            sprite: "assets/chars/wenna.png",
            original: "Mendicant of the Quiet Bell; bellstroke (shockwave); Quiet Bell Mercy: every 4 levels heal 35% and shockwave. Rings once for every wanderer who did not come home.",
            mechanic: "Toll for the Lost: rings a shockwave every 3s. She gets +1 damage for every 25 lives lost this game (max +6). Towers in her bell range get +10% range.",
            base: {
              kind: "bell",
              range: 110,
              rate: 3,
              dmg: 1,
              pierce: 40,
              dtype: "star",
              buffR: 110,
              lostMax: 6,
              lostEvery: 25
            },
            paths: [
              {
                name: "Quiet Bell",
                identity: "Bigger shockwave.",
                ups: [
                  {
                    tier: 1,
                    name: "Bronze Clapper",
                    cost: 260,
                    stats: {
                      dmg: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "+1 damage.",
                    icon: "bellstroke"
                  },
                  {
                    tier: 2,
                    name: "Long Toll",
                    cost: 480,
                    stats: {
                      range: {
                        op: "+",
                        v: 30
                      },
                      pierce: {
                        op: "+",
                        v: 30
                      }
                    },
                    text: "+30 range, +30 pierce.",
                    icon: "vesper-peal"
                  },
                  {
                    tier: 3,
                    name: "Shock Toll",
                    cost: 1200,
                    stats: {
                      stun: {
                        op: "=",
                        v: 0.5
                      }
                    },
                    text: "The toll stuns for 0.5s.",
                    icon: "pop-and-awe"
                  },
                  {
                    tier: 4,
                    name: "Great Bell",
                    cost: 5200,
                    stats: {
                      dmg: {
                        op: "+",
                        v: 5
                      },
                      carrier: {
                        op: "+",
                        v: 15
                      }
                    },
                    text: "+5 damage, +15 vs carriers.",
                    icon: "cathedral-breaker"
                  },
                  {
                    tier: 5,
                    name: "The Shockwave Is Not Small",
                    cost: 45e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "toll"
                      },
                      dmg: {
                        op: "+",
                        v: 15
                      }
                    },
                    text: "Ability: a map-wide toll for 2000 damage. +15 damage.",
                    icon: "unending-vigil"
                  }
                ]
              },
              {
                name: "Mercy",
                identity: "Lives and buffs.",
                ups: [
                  {
                    tier: 1,
                    name: "Small Mercy",
                    cost: 285,
                    stats: {
                      lifeGain: {
                        op: "=",
                        v: 2
                      }
                    },
                    text: "+2 lives per round.",
                    icon: "vital-spark"
                  },
                  {
                    tier: 2,
                    name: "Mercy Mends",
                    cost: 530,
                    stats: {
                      buffAtk: {
                        op: "+",
                        v: 0.1
                      }
                    },
                    text: "Nearby towers 10% faster.",
                    icon: "beacon-overdrive"
                  },
                  {
                    tier: 3,
                    name: "Bell Sight",
                    cost: 1320,
                    stats: {
                      buffCamo: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Nearby towers see Veiled.",
                    icon: "clarion-gaze"
                  },
                  {
                    tier: 4,
                    name: "Quiet Mercy",
                    cost: 5720,
                    stats: {
                      lifeGain: {
                        op: "=",
                        v: 10
                      },
                      buffDmg: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "+10 lives.",
                    icon: "field-medkit"
                  },
                  {
                    tier: 5,
                    name: "Every Wanderer",
                    cost: 49500,
                    stats: {
                      ability: {
                        op: "=",
                        v: "mercy"
                      },
                      buffAtk: {
                        op: "+",
                        v: 0.2
                      }
                    },
                    text: "Ability Mercy: +100 lives.",
                    icon: "golden-bailout"
                  }
                ]
              },
              {
                name: "Toll for the Lost",
                identity: "Grows from losses.",
                ups: [
                  {
                    tier: 1,
                    name: "Remember",
                    cost: 235,
                    stats: {
                      lostMax: {
                        op: "+",
                        v: 4
                      }
                    },
                    text: "Bonus from losses can reach +10.",
                    icon: "prayer-knot"
                  },
                  {
                    tier: 2,
                    name: "Lost Count",
                    cost: 430,
                    stats: {
                      lostEvery: {
                        op: "*",
                        v: 0.6
                      }
                    },
                    text: "Gains +1 for every 15 lives lost.",
                    icon: "waxen-vow"
                  },
                  {
                    tier: 3,
                    name: "Wanderer's Toll",
                    cost: 1080,
                    stats: {
                      dtype: {
                        op: "=",
                        v: "true"
                      }
                    },
                    text: "The toll hits every type.",
                    icon: "endless-litany"
                  },
                  {
                    tier: 4,
                    name: "Did Not Come Home",
                    cost: 4680,
                    stats: {
                      lostCarrier: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Bonus vs carriers doubled.",
                    icon: "last-vow"
                  },
                  {
                    tier: 5,
                    name: "The Last Bell",
                    cost: 40500,
                    stats: {
                      lostMax: {
                        op: "+",
                        v: 20
                      }
                    },
                    text: "Bonus from losses can reach +30.",
                    icon: "sunken-nave"
                  }
                ]
              }
            ],
            counters: {
              rustplate: "base",
              blastproof: "base",
              rimed: "base",
              brute: "base",
              carrier: "P1T4",
              veiled: "P2T3",
              gloamwing: "P2T3",
              nullveil: "P3T3"
            }
          },
          {
            id: "iskera",
            name: "Iskera Dene",
            role: "Bell-Sister",
            group: "wardens",
            status: "new",
            cost: 350,
            source: "newKeepers.ts:91",
            sprite: "assets/chars/iskera.png",
            original: 'Bell-sister of the Damp Clapper; bellstroke; Soft Clapper: every 4 levels shockwave + heal 22%. "A wet bell tells the truth. A dry one only shows off."',
            mechanic: "Wet Bell Tells the Truth: her bell strips Veiled from every enemy it hits, for good. Rings harder (+1 damage) in wet weather: on maps with water near her.",
            base: {
              kind: "bell",
              range: 100,
              rate: 2.5,
              dmg: 1,
              pierce: 20,
              dtype: "frost",
              camo: true,
              unveil: true
            },
            paths: [
              {
                name: "Damp Clapper",
                identity: "Truth.",
                ups: [
                  {
                    tier: 1,
                    name: "Truth Ring",
                    cost: 180,
                    stats: {
                      range: {
                        op: "+",
                        v: 20
                      }
                    },
                    text: "+20 range.",
                    icon: "bellstroke"
                  },
                  {
                    tier: 2,
                    name: "Hard Truth",
                    cost: 320,
                    stats: {
                      unplate: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Strips Plated.",
                    icon: "riven-anvil"
                  },
                  {
                    tier: 3,
                    name: "Truth for All",
                    cost: 750,
                    stats: {
                      unregrow: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Strips Rekindling.",
                    icon: "ember-aegis"
                  },
                  {
                    tier: 4,
                    name: "Truth Toll",
                    cost: 3300,
                    stats: {
                      unveilCarrier: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Strips Veiled from carriers.",
                    icon: "myrrh-veil"
                  },
                  {
                    tier: 5,
                    name: "Nothing Hidden",
                    cost: 3e4,
                    stats: {
                      ability: {
                        op: "=",
                        v: "truth"
                      },
                      range: {
                        op: "+",
                        v: 80
                      }
                    },
                    text: "Ability Truth: strip Veiled, Plated and Rekindling from every foe. +80 range.",
                    icon: "open-eye-sermon"
                  }
                ]
              },
              {
                name: "Rain Walk",
                identity: "Rain slow.",
                ups: [
                  {
                    tier: 1,
                    name: "Drizzle",
                    cost: 200,
                    stats: {
                      slow: {
                        op: "=",
                        v: 0.25
                      },
                      slowDur: {
                        op: "=",
                        v: 2
                      }
                    },
                    text: "Her bell slows foes 25%.",
                    icon: "tide-shards"
                  },
                  {
                    tier: 2,
                    name: "Rain",
                    cost: 350,
                    stats: {
                      slow: {
                        op: "=",
                        v: 0.5
                      }
                    },
                    text: "Slows 50%.",
                    icon: "undertow-covenant"
                  },
                  {
                    tier: 3,
                    name: "Cold Rain",
                    cost: 825,
                    stats: {
                      freeze: {
                        op: "=",
                        v: 0.5
                      },
                      dtype: {
                        op: "=",
                        v: "frost"
                      }
                    },
                    text: "The bell freezes foes for 0.5s.",
                    icon: "ice-age"
                  },
                  {
                    tier: 4,
                    name: "Storm Walk",
                    cost: 3630,
                    stats: {
                      carrierSlow: {
                        op: "=",
                        v: 0.3
                      }
                    },
                    text: "Slows carriers 30%.",
                    icon: "absolute-frostweaver"
                  },
                  {
                    tier: 5,
                    name: "Downpour",
                    cost: 33e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "rain"
                      },
                      carrierSlow: {
                        op: "=",
                        v: 0.5
                      }
                    },
                    text: "Ability Downpour: rain slows the whole map.",
                    icon: "sovereign-tempest"
                  }
                ]
              },
              {
                name: "For the Living",
                identity: "Heal and buff.",
                ups: [
                  {
                    tier: 1,
                    name: "Living First",
                    cost: 160,
                    stats: {
                      buffAtk: {
                        op: "+",
                        v: 0.08
                      }
                    },
                    text: "Nearby 8% faster.",
                    icon: "swift-feet"
                  },
                  {
                    tier: 2,
                    name: "Rung Back",
                    cost: 290,
                    stats: {
                      lifeGain: {
                        op: "=",
                        v: 2
                      }
                    },
                    text: "+2 lives each round.",
                    icon: "second-wind"
                  },
                  {
                    tier: 3,
                    name: "Living Bell",
                    cost: 675,
                    stats: {
                      buffPierce: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "Nearby towers +1 pierce.",
                    icon: "prayer-knot"
                  },
                  {
                    tier: 4,
                    name: "Wet Season",
                    cost: 2970,
                    stats: {
                      buffDmg: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "Nearby towers +1 damage.",
                    icon: "heavy-hits"
                  },
                  {
                    tier: 5,
                    name: "Rings for the Living",
                    cost: 27e3,
                    stats: {
                      buffAtk: {
                        op: "+",
                        v: 0.2
                      },
                      buffDmg: {
                        op: "+",
                        v: 2
                      }
                    },
                    text: "Nearby towers 20% faster and +2 damage.",
                    icon: "vesper-peal"
                  }
                ]
              }
            ],
            counters: {
              veiled: "base",
              blastproof: "base",
              nullveil: "base",
              gloamwing: "base",
              plated: "P1T2",
              rekindling: "P1T3",
              carrier: "P1T4"
            }
          },
          {
            id: "liris",
            name: "Liris Candleward",
            role: "Night-Bell",
            group: "wardens",
            status: "new",
            cost: 400,
            source: "newKeepers.ts:322",
            sprite: "assets/chars/liris.png",
            original: "Night-bell of the Candleward; litany-coil (light leaps foe to foe); Measured Toll: every 5 levels reroll, heal, shockwave. Bells at her wrists; when something large falls, she takes a breath.",
            mechanic: "Breath: chain light leaps 5 enemies. When a tank or carrier dies in range, she gains a Breath. At 3 Breaths her next attack chains through 40 enemies for triple damage.",
            base: {
              kind: "chain",
              range: 140,
              rate: 1.2,
              dmg: 1,
              pierce: 5,
              dtype: "star",
              chain: 5
            },
            paths: [
              {
                name: "Wrist Bells",
                identity: "Longer chains.",
                ups: [
                  {
                    tier: 1,
                    name: "Little Bells",
                    cost: 180,
                    stats: {
                      chain: {
                        op: "+",
                        v: 2
                      }
                    },
                    text: "+2 jumps.",
                    icon: "litany-coil"
                  },
                  {
                    tier: 2,
                    name: "Ringing Chain",
                    cost: 320,
                    stats: {
                      chain: {
                        op: "+",
                        v: 4
                      },
                      dmg: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "+4 jumps, +1 damage.",
                    icon: "chain-spark"
                  },
                  {
                    tier: 3,
                    name: "Bell Rope",
                    cost: 750,
                    stats: {
                      dtype: {
                        op: "=",
                        v: "true"
                      }
                    },
                    text: "Chains hit every type.",
                    icon: "endless-litany"
                  },
                  {
                    tier: 4,
                    name: "Bell Choir",
                    cost: 3300,
                    stats: {
                      chain: {
                        op: "+",
                        v: 10
                      },
                      carrier: {
                        op: "+",
                        v: 8
                      }
                    },
                    text: "+10 jumps, +8 vs carriers.",
                    icon: "vesper-peal"
                  },
                  {
                    tier: 5,
                    name: "Cannot Sneak Up",
                    cost: 3e4,
                    stats: {
                      chain: {
                        op: "+",
                        v: 30
                      },
                      camo: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "+30 jumps. Sees Veiled.",
                    icon: "tempest-diadem"
                  }
                ]
              },
              {
                name: "Measured Toll",
                identity: "Rhythm.",
                ups: [
                  {
                    tier: 1,
                    name: "Count",
                    cost: 200,
                    stats: {
                      tollEvery: {
                        op: "=",
                        v: 4
                      },
                      tollDmg: {
                        op: "=",
                        v: 4
                      }
                    },
                    text: "Every 4th attack hits for 4.",
                    icon: "plumb-line"
                  },
                  {
                    tier: 2,
                    name: "Measure",
                    cost: 350,
                    stats: {
                      rate: {
                        op: "*",
                        v: 0.8
                      }
                    },
                    text: "Attacks 20% faster.",
                    icon: "swift-feet"
                  },
                  {
                    tier: 3,
                    name: "Toll",
                    cost: 825,
                    stats: {
                      tollEvery: {
                        op: "=",
                        v: 3
                      },
                      tollDmg: {
                        op: "=",
                        v: 12
                      }
                    },
                    text: "Every 3rd attack hits for 12.",
                    icon: "bellstroke"
                  },
                  {
                    tier: 4,
                    name: "Heavy Toll",
                    cost: 3630,
                    stats: {
                      tollStun: {
                        op: "=",
                        v: 0.6
                      }
                    },
                    text: "Tolls stun.",
                    icon: "pop-and-awe"
                  },
                  {
                    tier: 5,
                    name: "Measured Night",
                    cost: 33e3,
                    stats: {
                      tollEvery: {
                        op: "=",
                        v: 2
                      },
                      tollDmg: {
                        op: "=",
                        v: 60
                      }
                    },
                    text: "Every 2nd attack hits for 60.",
                    icon: "unending-vigil"
                  }
                ]
              },
              {
                name: "Deep Breath",
                identity: "Breath bursts.",
                ups: [
                  {
                    tier: 1,
                    name: "Easy Breath",
                    cost: 160,
                    stats: {
                      breathNeed: {
                        op: "=",
                        v: 2
                      }
                    },
                    text: "Needs only 2 Breaths.",
                    icon: "second-wind"
                  },
                  {
                    tier: 2,
                    name: "Any Breath",
                    cost: 290,
                    stats: {
                      breathAny: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Any foe defeated in range counts as 1/20 of a Breath.",
                    icon: "vital-spark"
                  },
                  {
                    tier: 3,
                    name: "Night Air",
                    cost: 675,
                    stats: {
                      camo: {
                        op: "=",
                        v: true
                      },
                      breathDmg: {
                        op: "=",
                        v: 5
                      }
                    },
                    text: "Sees Veiled.",
                    icon: "bright-mind"
                  },
                  {
                    tier: 4,
                    name: "Held Breath",
                    cost: 2970,
                    stats: {
                      breathCarrier: {
                        op: "+",
                        v: 50
                      }
                    },
                    text: "Breath attacks deal +50 to carriers.",
                    icon: "moab-takedown"
                  },
                  {
                    tier: 5,
                    name: "A Breath She Did Not Have",
                    cost: 27e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "breath"
                      }
                    },
                    text: "Ability: gain a full set of Breaths at once.",
                    icon: "spirit-surge"
                  }
                ]
              }
            ],
            counters: {
              rustplate: "base",
              blastproof: "base",
              rimed: "base",
              brute: "base",
              nullveil: "P1T3",
              carrier: "P1T4",
              veiled: "P1T5",
              gloamwing: "P1T5"
            }
          },
          {
            id: "wess",
            name: "Wess Coil",
            role: "Barrel-Duelist",
            group: "wardens",
            status: "new",
            cost: 475,
            source: "newKeepers.ts:581",
            sprite: "assets/chars/wess.png",
            original: 'Barrel-duelist of the Coil; litany-coil; Second Barrel: every 4 levels shockwave + heal. "The second barrel is not a secret. It is a habit."',
            mechanic: "Second Barrel: fires a heavy shot. If it kills, the second barrel fires instantly as a chain coil (4 jumps). Alternate habit: you can swap which barrel leads.",
            base: {
              kind: "twin",
              range: 150,
              rate: 1,
              dmg: 2,
              pierce: 1,
              dtype: "star",
              secondBarrel: true
            },
            paths: [
              {
                name: "First Barrel",
                identity: "Heavy shot.",
                ups: [
                  {
                    tier: 1,
                    name: "Heavy Coil",
                    cost: 180,
                    stats: {
                      dmg: {
                        op: "+",
                        v: 2
                      }
                    },
                    text: "+2 damage.",
                    icon: "brass-thunder"
                  },
                  {
                    tier: 2,
                    name: "Long Barrel",
                    cost: 320,
                    stats: {
                      range: {
                        op: "+",
                        v: 40
                      }
                    },
                    text: "+40 range.",
                    icon: "plumb-line"
                  },
                  {
                    tier: 3,
                    name: "Brass Slug",
                    cost: 750,
                    stats: {
                      dtype: {
                        op: "=",
                        v: "true"
                      },
                      tank: {
                        op: "+",
                        v: 5
                      }
                    },
                    text: "Shots hit every type. +5 vs tanks.",
                    icon: "riven-anvil"
                  },
                  {
                    tier: 4,
                    name: "Coil Slug",
                    cost: 3300,
                    stats: {
                      dmg: {
                        op: "+",
                        v: 8
                      },
                      carrier: {
                        op: "+",
                        v: 15
                      }
                    },
                    text: "+8 damage, +15 vs carriers.",
                    icon: "heavy-hits"
                  },
                  {
                    tier: 5,
                    name: "First and Last",
                    cost: 3e4,
                    stats: {
                      dmg: {
                        op: "+",
                        v: 40
                      },
                      carrier: {
                        op: "+",
                        v: 80
                      }
                    },
                    text: "+40 damage, +80 vs carriers.",
                    icon: "final-strike"
                  }
                ]
              },
              {
                name: "Second Barrel",
                identity: "Chains.",
                ups: [
                  {
                    tier: 1,
                    name: "Habit",
                    cost: 200,
                    stats: {
                      chain: {
                        op: "+",
                        v: 2
                      }
                    },
                    text: "The coil jumps 2 more times.",
                    icon: "litany-coil"
                  },
                  {
                    tier: 2,
                    name: "Double Habit",
                    cost: 350,
                    stats: {
                      secondAlways: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Second barrel fires every shot.",
                    icon: "chain-spark"
                  },
                  {
                    tier: 3,
                    name: "Coil Storm",
                    cost: 825,
                    stats: {
                      chain: {
                        op: "+",
                        v: 6
                      },
                      dmg: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "+6 jumps, +1 damage.",
                    icon: "endless-litany"
                  },
                  {
                    tier: 4,
                    name: "Lucky Coil",
                    cost: 3630,
                    stats: {
                      camo: {
                        op: "=",
                        v: true
                      },
                      chain: {
                        op: "+",
                        v: 10
                      }
                    },
                    text: "Sees Veiled. +10 jumps.",
                    icon: "lucky-star"
                  },
                  {
                    tier: 5,
                    name: "Not Only for Luck",
                    cost: 33e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "coilstorm"
                      },
                      chain: {
                        op: "+",
                        v: 20
                      }
                    },
                    text: "Ability: 10s of double coils. +20 jumps.",
                    icon: "tempest-sovereign"
                  }
                ]
              },
              {
                name: "Quick Draw",
                identity: "Speed.",
                ups: [
                  {
                    tier: 1,
                    name: "Quick",
                    cost: 160,
                    stats: {
                      rate: {
                        op: "*",
                        v: 0.8
                      }
                    },
                    text: "Fires 20% faster.",
                    icon: "swift-feet"
                  },
                  {
                    tier: 2,
                    name: "Quicker",
                    cost: 290,
                    stats: {
                      rate: {
                        op: "*",
                        v: 0.8
                      }
                    },
                    text: "Fires 20% faster again.",
                    icon: "rapid-fire"
                  },
                  {
                    tier: 3,
                    name: "Fan",
                    cost: 675,
                    stats: {
                      count: {
                        op: "=",
                        v: 3
                      }
                    },
                    text: "Fires at 3 foes at once.",
                    icon: "armory-projectiles"
                  },
                  {
                    tier: 4,
                    name: "Duel",
                    cost: 2970,
                    stats: {
                      ability: {
                        op: "=",
                        v: "duel"
                      }
                    },
                    text: "Ability Duel: 10 shots at the strongest foe.",
                    icon: "first-strike"
                  },
                  {
                    tier: 5,
                    name: "Fastest Coil",
                    cost: 27e3,
                    stats: {
                      rate: {
                        op: "*",
                        v: 0.4
                      }
                    },
                    text: "Fires 2.5x as fast.",
                    icon: "last-wager"
                  }
                ]
              }
            ],
            counters: {
              rustplate: "base",
              blastproof: "base",
              rimed: "base",
              brute: "base",
              nullveil: "P1T3",
              tank: "P1T3",
              carrier: "P1T4",
              veiled: "P2T4",
              gloamwing: "P2T4"
            }
          }
        ]
      };
    }
  });

  // src/data/towers/starcallers.json
  var require_starcallers = __commonJS({
    "src/data/towers/starcallers.json"(exports, module) {
      module.exports = {
        version: 1,
        owner: "Airron Bot",
        towers: [
          {
            id: "ismer",
            name: "Ismer Kaal",
            role: "Exiled Chronicler",
            group: "starcallers",
            status: "existing:ismer",
            cost: 400,
            source: "heroes.ts:368",
            sprite: "assets/chars/ismer.png",
            original: 'Exiled Chronicler of the Ninth Spire; ember-bolt (seeking spark); Branching Hours: XP +1.2%/level, +10% vs elites/bosses. "I have read tomorrow twice."',
            mechanic: "Read Tomorrow: bolts aim where the enemy will be, so they never miss. +10% damage to carriers and bosses.",
            base: {
              kind: "proj",
              range: 140,
              rate: 1.1,
              dmg: 1,
              pierce: 3,
              speed: 520,
              dtype: "star",
              seek: true,
              carrierPct: 0.1
            },
            paths: [
              {
                name: "Branching Hours",
                identity: "Bolts that branch.",
                ups: [
                  {
                    tier: 1,
                    name: "Fork",
                    cost: 180,
                    stats: {
                      branch: {
                        op: "=",
                        v: 1
                      }
                    },
                    text: "Bolts branch once on hit.",
                    icon: "ember-bolt"
                  },
                  {
                    tier: 2,
                    name: "Two Drafts",
                    cost: 320,
                    stats: {
                      branch: {
                        op: "=",
                        v: 2
                      }
                    },
                    text: "Branch twice.",
                    icon: "chain-spark"
                  },
                  {
                    tier: 3,
                    name: "Branching Ember",
                    cost: 750,
                    stats: {
                      branchDmg: {
                        op: "=",
                        v: 1
                      },
                      dmg: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "Branches deal full damage. +1 damage.",
                    icon: "uncounted-coals"
                  },
                  {
                    tier: 4,
                    name: "Every Tomorrow",
                    cost: 3300,
                    stats: {
                      branch: {
                        op: "=",
                        v: 4
                      },
                      pierce: {
                        op: "+",
                        v: 6
                      }
                    },
                    text: "Branch 4 times.",
                    icon: "needle-swarm"
                  },
                  {
                    tier: 5,
                    name: "Both Drafts",
                    cost: 3e4,
                    stats: {
                      branch: {
                        op: "=",
                        v: 8
                      },
                      dmg: {
                        op: "+",
                        v: 4
                      },
                      carrier: {
                        op: "+",
                        v: 10
                      }
                    },
                    text: "Bolts branch 8 times. +4 damage, +10 vs carriers.",
                    icon: "uncounted-needles"
                  }
                ]
              },
              {
                name: "Smouldering Codex",
                identity: "Fire pages.",
                ups: [
                  {
                    tier: 1,
                    name: "Burning Margin",
                    cost: 200,
                    stats: {
                      burn: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "Bolts set foes alight.",
                    icon: "cinder-field"
                  },
                  {
                    tier: 2,
                    name: "Fire Page",
                    cost: 350,
                    stats: {
                      page: {
                        op: "=",
                        v: 1
                      }
                    },
                    text: "Drops a burning page on the track every 6s.",
                    icon: "molten-well"
                  },
                  {
                    tier: 3,
                    name: "Codex Wall",
                    cost: 825,
                    stats: {
                      page: {
                        op: "=",
                        v: 3
                      },
                      dtype: {
                        op: "=",
                        v: "flame"
                      }
                    },
                    text: "3 pages.",
                    icon: "banked-caldera"
                  },
                  {
                    tier: 4,
                    name: "Spire Fire",
                    cost: 3630,
                    stats: {
                      pageDmg: {
                        op: "=",
                        v: 6
                      },
                      tank: {
                        op: "+",
                        v: 6
                      }
                    },
                    text: "Pages burn hotter: 6 damage, +6 vs tanks.",
                    icon: "cinder-mantle"
                  },
                  {
                    tier: 5,
                    name: "The Ninth Spire Burns",
                    cost: 33e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "firestorm"
                      },
                      pageCarrier: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Ability: pages along the whole track.",
                    icon: "sunforged-requiem"
                  }
                ]
              },
              {
                name: "Tomorrow's Draft",
                identity: "Precognition.",
                ups: [
                  {
                    tier: 1,
                    name: "Foresight",
                    cost: 160,
                    stats: {
                      camo: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Sees Veiled.",
                    icon: "bright-mind"
                  },
                  {
                    tier: 2,
                    name: "Next Line",
                    cost: 290,
                    stats: {
                      range: {
                        op: "+",
                        v: 30
                      }
                    },
                    text: "+30 range.",
                    icon: "plumb-line"
                  },
                  {
                    tier: 3,
                    name: "Written Before",
                    cost: 675,
                    stats: {
                      strike: {
                        op: "=",
                        v: 1
                      }
                    },
                    text: "Every 5s, a strike lands where the lead enemy will be.",
                    icon: "clarion-gaze"
                  },
                  {
                    tier: 4,
                    name: "Branching Prophecy",
                    cost: 2970,
                    stats: {
                      strike: {
                        op: "=",
                        v: 3
                      },
                      dtype: {
                        op: "=",
                        v: "true"
                      }
                    },
                    text: "3 strikes, every type.",
                    icon: "open-eye-sermon"
                  },
                  {
                    tier: 5,
                    name: "Tomorrow Happened",
                    cost: 27e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "rewrite"
                      },
                      strike: {
                        op: "=",
                        v: 6
                      },
                      carrier: {
                        op: "+",
                        v: 30
                      }
                    },
                    text: "Ability Rewrite: rewinds all enemies 3 seconds.",
                    icon: "time-stop"
                  }
                ]
              }
            ],
            counters: {
              rustplate: "base",
              blastproof: "base",
              rimed: "base",
              brute: "base",
              carrier: "P1T5",
              tank: "P2T4",
              veiled: "P3T1",
              gloamwing: "P3T1",
              nullveil: "P3T4"
            }
          },
          {
            id: "nessa",
            name: "Nessa Cinderlock",
            role: "Bolt-Novice",
            group: "starcallers",
            status: "existing:nessa",
            cost: 325,
            source: "newKeepers.ts:230",
            sprite: "assets/chars/nessa.png",
            original: 'Bolt-novice of the Spent Wick; ember-bolt; Last Spark: +1.4% attack speed/level. "I aim better when I should not still be standing." Sharper when the fire is nearly out.',
            mechanic: "Last Spark: bolts ricochet. They deal +1 damage to enemies in the last 25% of the track, and +2 more when you are below half lives.",
            base: {
              kind: "proj",
              range: 170,
              rate: 1.1,
              dmg: 1,
              pierce: 4,
              speed: 560,
              dtype: "star",
              bounce: 3
            },
            paths: [
              {
                name: "Spent Wick",
                identity: "Ricochets.",
                ups: [
                  {
                    tier: 1,
                    name: "Split Bolt",
                    cost: 180,
                    stats: {
                      bounce: {
                        op: "+",
                        v: 1
                      },
                      pierce: {
                        op: "+",
                        v: 2
                      }
                    },
                    text: "+1 bounce, +2 pierce.",
                    icon: "chain-spark"
                  },
                  {
                    tier: 2,
                    name: "Chain Bolt",
                    cost: 320,
                    stats: {
                      bounce: {
                        op: "+",
                        v: 3
                      }
                    },
                    text: "+3 bounces.",
                    icon: "ember-bolt"
                  },
                  {
                    tier: 3,
                    name: "Seeking Ricochet",
                    cost: 750,
                    stats: {
                      seek: {
                        op: "=",
                        v: true
                      },
                      bounce: {
                        op: "=",
                        v: 12
                      }
                    },
                    text: "Bolts seek and bounce 12 times.",
                    icon: "endless-litany"
                  },
                  {
                    tier: 4,
                    name: "Arc Bolt",
                    cost: 3300,
                    stats: {
                      dtype: {
                        op: "=",
                        v: "true"
                      },
                      dmg: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "Bolts hit every type. +1 damage.",
                    icon: "litany-coil"
                  },
                  {
                    tier: 5,
                    name: "Endless Ricochet",
                    cost: 3e4,
                    stats: {
                      bounce: {
                        op: "=",
                        v: 50
                      },
                      dmg: {
                        op: "+",
                        v: 3
                      },
                      rate: {
                        op: "*",
                        v: 0.5
                      }
                    },
                    text: "50 bounces, +3 damage, fires twice as fast.",
                    icon: "uncounted-needles"
                  }
                ]
              },
              {
                name: "Last Spark",
                identity: "Exit defense.",
                ups: [
                  {
                    tier: 1,
                    name: "Late Aim",
                    cost: 200,
                    stats: {
                      exitBonus: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "+2 damage near the exit.",
                    icon: "critical-ash"
                  },
                  {
                    tier: 2,
                    name: "Should Not Be Standing",
                    cost: 350,
                    stats: {
                      lowLifeBonus: {
                        op: "+",
                        v: 3
                      }
                    },
                    text: "+5 damage while you are below half lives.",
                    icon: "last-vow"
                  },
                  {
                    tier: 3,
                    name: "Exit Watch",
                    cost: 825,
                    stats: {
                      camo: {
                        op: "=",
                        v: true
                      },
                      exitRange: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Sees Veiled, prioritizes the exit.",
                    icon: "bright-mind"
                  },
                  {
                    tier: 4,
                    name: "Final Spark",
                    cost: 3630,
                    stats: {
                      exitCarrier: {
                        op: "+",
                        v: 30
                      }
                    },
                    text: "+30 damage to carriers near the exit.",
                    icon: "final-strike"
                  },
                  {
                    tier: 5,
                    name: "Wick Nearly Out",
                    cost: 33e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "laststand"
                      }
                    },
                    text: "Ability Last Stand: nothing can leak for 5s.",
                    icon: "second-wind"
                  }
                ]
              },
              {
                name: "Novice's Drill",
                identity: "Fire rate.",
                ups: [
                  {
                    tier: 1,
                    name: "Fast Draw",
                    cost: 160,
                    stats: {
                      rate: {
                        op: "*",
                        v: 0.8
                      }
                    },
                    text: "Fires 20% faster.",
                    icon: "swift-feet"
                  },
                  {
                    tier: 2,
                    name: "Repeater",
                    cost: 290,
                    stats: {
                      count: {
                        op: "=",
                        v: 2
                      }
                    },
                    text: "Fires 2 bolts.",
                    icon: "rapid-fire"
                  },
                  {
                    tier: 3,
                    name: "Heavy Repeater",
                    cost: 675,
                    stats: {
                      dmg: {
                        op: "+",
                        v: 1
                      },
                      rate: {
                        op: "*",
                        v: 0.6
                      }
                    },
                    text: "+1 damage and 40% faster.",
                    icon: "armory-projectiles"
                  },
                  {
                    tier: 4,
                    name: "Bolt Rain",
                    cost: 2970,
                    stats: {
                      ability: {
                        op: "=",
                        v: "rain"
                      }
                    },
                    text: "Ability Bolt Rain: 20 damage to 60 foes.",
                    icon: "hundred-stars"
                  },
                  {
                    tier: 5,
                    name: "Storm of Bolts",
                    cost: 27e3,
                    stats: {
                      rate: {
                        op: "*",
                        v: 0.6
                      },
                      count: {
                        op: "=",
                        v: 3
                      }
                    },
                    text: "3 bolts, 40% faster.",
                    icon: "sovereign-tempest"
                  }
                ]
              }
            ],
            counters: {
              rustplate: "base",
              blastproof: "base",
              rimed: "base",
              brute: "base",
              nullveil: "P1T4",
              veiled: "P2T3",
              gloamwing: "P2T3",
              carrier: "P2T4"
            }
          },
          {
            id: "adeyo",
            name: "Abbess Adeyo Venn",
            role: "Null Abbess",
            group: "starcallers",
            status: "existing:adeyo",
            cost: 2200,
            source: "heroes.ts:442",
            sprite: "assets/chars/adeyo.png",
            original: 'Abbess of the Null Choir; starfall (falling star bursts where enemies gather); Widening Silence shockwave. "She makes room for the dark, and the room keeps getting wider."',
            mechanic: "Widening Silence: a silence zone on the track. Enemies inside take damage 4 times a second. The zone grows 5% each second it holds an enemy, and shrinks back when empty.",
            base: {
              kind: "zone",
              range: 120,
              rate: 0.25,
              dmg: 1,
              pierce: 999,
              dtype: "star",
              zoneGrow: true
            },
            paths: [
              {
                name: "Widening Silence",
                identity: "Bigger room.",
                ups: [
                  {
                    tier: 1,
                    name: "Wider Rest",
                    cost: 400,
                    stats: {
                      zoneMax: {
                        op: "+",
                        v: 0.5
                      }
                    },
                    text: "The zone can grow to 1.75x.",
                    icon: "eclipse-shift"
                  },
                  {
                    tier: 2,
                    name: "Long Rest",
                    cost: 800,
                    stats: {
                      zoneMax: {
                        op: "+",
                        v: 1
                      }
                    },
                    text: "The zone can grow to 2.75x.",
                    icon: "prayer-knot"
                  },
                  {
                    tier: 3,
                    name: "Null Room",
                    cost: 2e3,
                    stats: {
                      dtype: {
                        op: "=",
                        v: "true"
                      }
                    },
                    text: "Silence hits every type.",
                    icon: "myrrh-veil"
                  },
                  {
                    tier: 4,
                    name: "Silence Waits",
                    cost: 8e3,
                    stats: {
                      zoneSlow: {
                        op: "=",
                        v: 0.4
                      }
                    },
                    text: "Foes in the zone are slowed 40%.",
                    icon: "primordial-mire"
                  },
                  {
                    tier: 5,
                    name: "The Room Keeps Getting Wider",
                    cost: 6e4,
                    stats: {
                      zoneMax: {
                        op: "+",
                        v: 1.5
                      },
                      carrier: {
                        op: "+",
                        v: 40
                      }
                    },
                    text: "The zone can grow past 4x. +40 vs carriers.",
                    icon: "astral-sovereign"
                  }
                ]
              },
              {
                name: "Starfall",
                identity: "Falling stars.",
                ups: [
                  {
                    tier: 1,
                    name: "First Star",
                    cost: 440,
                    stats: {
                      star: {
                        op: "=",
                        v: 1
                      }
                    },
                    text: "A star falls on the densest group every 4s.",
                    icon: "starfall"
                  },
                  {
                    tier: 2,
                    name: "Star Choir",
                    cost: 880,
                    stats: {
                      star: {
                        op: "=",
                        v: 3
                      }
                    },
                    text: "3 stars at a time.",
                    icon: "hundred-stars"
                  },
                  {
                    tier: 3,
                    name: "Collapsing Star",
                    cost: 2200,
                    stats: {
                      starPull: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Stars pull enemies in.",
                    icon: "collapsing-firmament"
                  },
                  {
                    tier: 4,
                    name: "Firmament",
                    cost: 8800,
                    stats: {
                      star: {
                        op: "=",
                        v: 6
                      },
                      carrier: {
                        op: "+",
                        v: 60
                      }
                    },
                    text: "6 stars, +60 vs carriers.",
                    icon: "orbital-lance"
                  },
                  {
                    tier: 5,
                    name: "Collapsing Firmament",
                    cost: 66e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "firmament"
                      }
                    },
                    text: "Ability: 40 singularities.",
                    icon: "orbital-cataclysm"
                  }
                ]
              },
              {
                name: "Rests",
                identity: "Pause the world.",
                ups: [
                  {
                    tier: 1,
                    name: "Rest",
                    cost: 360,
                    stats: {
                      camo: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Sees Veiled.",
                    icon: "bright-mind"
                  },
                  {
                    tier: 2,
                    name: "Breath Rest",
                    cost: 720,
                    stats: {
                      restStun: {
                        op: "=",
                        v: 0.5
                      }
                    },
                    text: "Every 8s, all in zone stop 0.5s.",
                    icon: "waxen-vow"
                  },
                  {
                    tier: 3,
                    name: "Measure Rest",
                    cost: 1800,
                    stats: {
                      restStun: {
                        op: "=",
                        v: 1.2
                      }
                    },
                    text: "Rests hold foes for 1.2s.",
                    icon: "votive-charge"
                  },
                  {
                    tier: 4,
                    name: "Whole Rest",
                    cost: 7200,
                    stats: {
                      restCarrier: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Rests also hold carriers.",
                    icon: "unending-vigil"
                  },
                  {
                    tier: 5,
                    name: "Null Choir",
                    cost: 54e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "silence"
                      }
                    },
                    text: "Ability Silence: every enemy on the map stops 4s.",
                    icon: "time-stop"
                  }
                ]
              }
            ],
            counters: {
              rustplate: "base",
              blastproof: "base",
              rimed: "base",
              brute: "base",
              nullveil: "P1T3",
              carrier: "P1T5",
              veiled: "P3T1",
              gloamwing: "P3T1"
            }
          },
          {
            id: "vessa",
            name: "Vessa Nyxil",
            role: "Star-Abbess",
            group: "starcallers",
            status: "existing:vessa",
            cost: 450,
            source: "newKeepers.ts:392",
            sprite: "assets/chars/vessa.png",
            original: 'Star-abbess of the Nyxil Choir; starfall; Dark Choir: area +1.4%/level, +16% damage. "The choir does not need a hymn. It needs room."',
            mechanic: "Star-Flecks: calls a meteor on the biggest cluster in range. Each impact leaves star-flecks that slow 30% for 2s. Her blast is 20% wider than it looks.",
            base: {
              kind: "meteor",
              range: 200,
              rate: 2,
              dmg: 2,
              pierce: 25,
              dtype: "star",
              splash: 45
            },
            paths: [
              {
                name: "Dark Choir",
                identity: "Wider meteors.",
                ups: [
                  {
                    tier: 1,
                    name: "Room",
                    cost: 180,
                    stats: {
                      splash: {
                        op: "+",
                        v: 15
                      }
                    },
                    text: "Wider meteors.",
                    icon: "starfall"
                  },
                  {
                    tier: 2,
                    name: "More Room",
                    cost: 320,
                    stats: {
                      splash: {
                        op: "+",
                        v: 20
                      },
                      pierce: {
                        op: "+",
                        v: 15
                      }
                    },
                    text: "Wider meteors, +15 pierce.",
                    icon: "solar-cataclysm"
                  },
                  {
                    tier: 3,
                    name: "Choir Gravity",
                    cost: 750,
                    stats: {
                      pull: {
                        op: "=",
                        v: 30
                      }
                    },
                    text: "Impacts pull enemies 30 px in.",
                    icon: "ember-pull"
                  },
                  {
                    tier: 4,
                    name: "Silent Choir",
                    cost: 3300,
                    stats: {
                      dmg: {
                        op: "+",
                        v: 4
                      },
                      dtype: {
                        op: "=",
                        v: "true"
                      }
                    },
                    text: "Meteors hit every type. +4 damage.",
                    icon: "supernova"
                  },
                  {
                    tier: 5,
                    name: "It Needs Room",
                    cost: 3e4,
                    stats: {
                      splash: {
                        op: "=",
                        v: 160
                      },
                      dmg: {
                        op: "+",
                        v: 10
                      },
                      carrier: {
                        op: "+",
                        v: 30
                      }
                    },
                    text: "Huge meteors. +10 damage, +30 vs carriers.",
                    icon: "cataclysm-battery"
                  }
                ]
              },
              {
                name: "Starfleck Mire",
                identity: "Slows.",
                ups: [
                  {
                    tier: 1,
                    name: "Fleck Dust",
                    cost: 200,
                    stats: {
                      fleckSlow: {
                        op: "=",
                        v: 0.45
                      }
                    },
                    text: "Star-flecks slow 45%.",
                    icon: "mire-cataclysm"
                  },
                  {
                    tier: 2,
                    name: "Long Dust",
                    cost: 350,
                    stats: {
                      fleckDur: {
                        op: "=",
                        v: 4
                      }
                    },
                    text: "Star-flecks last 4s.",
                    icon: "primordial-mire"
                  },
                  {
                    tier: 3,
                    name: "Fleck Bind",
                    cost: 825,
                    stats: {
                      fleckStun: {
                        op: "=",
                        v: 0.4
                      }
                    },
                    text: "Impacts stun for 0.4s.",
                    icon: "ice-age"
                  },
                  {
                    tier: 4,
                    name: "Gravity Mire",
                    cost: 3630,
                    stats: {
                      fleckCarrier: {
                        op: "=",
                        v: 0.3
                      }
                    },
                    text: "Star-flecks slow carriers 30%.",
                    icon: "faultline"
                  },
                  {
                    tier: 5,
                    name: "Star Mire",
                    cost: 33e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "mire"
                      },
                      fleckCarrier: {
                        op: "=",
                        v: 0.6
                      }
                    },
                    text: "Ability: mire every foe on the map. Carriers slow 60%.",
                    icon: "absolute-frostweaver"
                  }
                ]
              },
              {
                name: "Shaved Head",
                identity: "Fast casting.",
                ups: [
                  {
                    tier: 1,
                    name: "Nothing to Catch",
                    cost: 160,
                    stats: {
                      rate: {
                        op: "*",
                        v: 0.8
                      }
                    },
                    text: "Casts 20% faster.",
                    icon: "swift-feet"
                  },
                  {
                    tier: 2,
                    name: "Star Sight",
                    cost: 290,
                    stats: {
                      camo: {
                        op: "=",
                        v: true
                      }
                    },
                    text: "Sees Veiled.",
                    icon: "bright-mind"
                  },
                  {
                    tier: 3,
                    name: "Twin Fall",
                    cost: 675,
                    stats: {
                      count: {
                        op: "=",
                        v: 2
                      }
                    },
                    text: "2 meteors.",
                    icon: "starglass-rosary"
                  },
                  {
                    tier: 4,
                    name: "Rain of Stars",
                    cost: 2970,
                    stats: {
                      count: {
                        op: "=",
                        v: 4
                      },
                      rate: {
                        op: "*",
                        v: 0.8
                      }
                    },
                    text: "4 meteors, 20% faster.",
                    icon: "hundred-stars"
                  },
                  {
                    tier: 5,
                    name: "Abbess of Stars",
                    cost: 27e3,
                    stats: {
                      ability: {
                        op: "=",
                        v: "starrain"
                      },
                      count: {
                        op: "=",
                        v: 6
                      }
                    },
                    text: "Ability Abbess of Stars: 60 meteors. 6 meteors per cast.",
                    icon: "collapsing-firmament"
                  }
                ]
              }
            ],
            counters: {
              rustplate: "base",
              blastproof: "base",
              rimed: "base",
              brute: "base",
              nullveil: "P1T4",
              carrier: "P1T5",
              veiled: "P3T2",
              gloamwing: "P3T2"
            }
          }
        ]
      };
    }
  });

  // require("../data/towers/**/*.json") in src/core/registry.js
  var globRequire_data_towers_json;
  var init_ = __esm({
    'require("../data/towers/**/*.json") in src/core/registry.js'() {
      globRequire_data_towers_json = __glob({
        "../data/towers/bells.json": () => require_bells(),
        "../data/towers/starcallers.json": () => require_starcallers()
      });
    }
  });

  // src/core/kitlib.js
  function every(t, key, period, dt, first) {
    const k = t.kt || (t.kt = {});
    k[key] = (k[key] ?? (first ?? period)) - dt;
    if (k[key] <= 0) {
      k[key] = period;
      return true;
    }
    return false;
  }
  function ready(t, dt) {
    t.cd -= dt;
    return t.cd <= 0;
  }
  function fireProj(ctx3, t, b, extra2 = {}) {
    const e = t.eff, n = extra2.count ?? e.count ?? 1, sp = (extra2.spread ?? e.spread ?? 12) * Math.PI / 180;
    const ang = Math.atan2(b.y - (t.y - 14), b.x - t.x), out2 = [];
    for (let i = 0; i < n; i++) out2.push(ctx3.project(t, b, Object.assign({ proj: e.proj || "bolt", life: Math.max(0.6, e.range / (e.speed || 500) * 1.4) }, extra2, { ang: ang + (n > 1 ? (i - (n - 1) / 2) * sp : 0) })));
    return out2;
  }
  function shock(ctx3, x, y, r, dmg, src, pierce = 999, col = "#ffe6a8", seeVeiled) {
    const hit2 = [];
    let n = pierce;
    for (const e of ctx3.inRadius(x, y, r, seeVeiled ?? !!src.camo)) {
      if (n-- <= 0) break;
      ctx3.damage(e, dmg, null, src);
      hit2.push(e);
    }
    ctx3.fx({ k: "ring", x, y: y - 6, r: 8, R: r, life: 0.4, max: 0.4, col });
    return hit2;
  }
  function boom(ctx3, x, y, r, dmg, src, pierce = 999, col) {
    ctx3.fx({ k: "boom", x, y, r, life: 0.35, max: 0.35, col });
    const out2 = [];
    let n = pierce;
    for (const e of ctx3.inRadius(x, y, r, true)) {
      if (n-- <= 0) break;
      ctx3.damage(e, dmg, null, src);
      out2.push(e);
    }
    return out2;
  }
  function chain(ctx3, t, first, jumps, dmg, src, o = {}) {
    const seen = /* @__PURE__ */ new Set([first.id]), hit2 = [first], col = o.col || "#bfe8ff";
    ctx3.fx({ k: "bolt", x: o.x ?? t.x, y: o.y ?? t.y - 30, x2: first.x, y2: first.y, life: 0.2, max: 0.2, col });
    ctx3.damage(first, dmg, null, src);
    let cur = first;
    for (let i = 0; i < jumps; i++) {
      const nb = ctx3.nearest(cur.x, cur.y, o.jump || 120, seen, !!src.camo);
      if (!nb) break;
      seen.add(nb.id);
      if (o.fx !== false && i < 24) ctx3.fx({ k: "bolt", x: cur.x, y: cur.y, x2: nb.x, y2: nb.y, life: 0.2, max: 0.2, col });
      ctx3.damage(nb, dmg, null, src);
      hit2.push(nb);
      cur = nb;
    }
    return hit2;
  }
  function addZone(t, z) {
    (t.zones || (t.zones = [])).push(Object.assign({ tick: 0, max: z.life }, z));
  }
  function zonesStep(ctx3, t, dt) {
    if (!t.zones || !t.zones.length) return;
    for (const z of t.zones) {
      z.life -= dt;
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = z.every || 0.25;
        z.fn(z, ctx3);
      }
    }
    t.zones = t.zones.filter((z) => z.life > 0);
  }
  function predict(ctx3, b, sec) {
    const p = ctx3.posAt(b.path, b.d + ctx3.def(b).speed * 72 * sec);
    return { x: p[0], y: p[1] };
  }
  var aim;
  var init_kitlib = __esm({
    "src/core/kitlib.js"() {
      aim = (t, b) => {
        t.ang = Math.atan2(b.y - t.y, b.x - t.x);
        t.face = b.x < t.x ? -1 : 1;
        t.anim = 1;
      };
    }
  });

  // src/render/kits/airron.js
  function drawZones(g2, t, time) {
    if (!t.zones) return;
    for (const z of t.zones) {
      const a = Math.min(1, z.life / Math.min(1, z.max || 1));
      g2.save();
      g2.globalAlpha = 0.85 * a;
      g2.translate(z.x, z.y);
      if (z.look === "page") {
        g2.rotate(Math.sin(time * 2 + z.x) * 0.2);
        const rg = g2.createRadialGradient(0, 0, 2, 0, 0, z.r);
        rg.addColorStop(0, "rgba(255,190,90,.55)");
        rg.addColorStop(1, "rgba(255,90,20,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(0, 0, z.r, 0, 7);
        g2.fill();
        g2.fillStyle = "#f3e3c0";
        g2.strokeStyle = "#5a3a1a";
        g2.lineWidth = 1;
        g2.fillRect(-7, -9, 14, 18);
        g2.strokeRect(-7, -9, 14, 18);
        g2.strokeStyle = "rgba(90,60,30,.6)";
        for (let i = 0; i < 4; i++) {
          g2.beginPath();
          g2.moveTo(-5, -5 + i * 4);
          g2.lineTo(5, -5 + i * 4);
          g2.stroke();
        }
        g2.fillStyle = "rgba(255,120,30," + (0.6 + 0.3 * Math.sin(time * 12 + z.y)) + ")";
        g2.beginPath();
        g2.moveTo(-7, 9);
        g2.quadraticCurveTo(0, -2 - 4 * Math.sin(time * 9), 7, 9);
        g2.fill();
      } else if (z.look === "fleck") {
        g2.fillStyle = "rgba(160,200,255,.12)";
        g2.beginPath();
        g2.arc(0, 0, z.r, 0, 7);
        g2.fill();
        for (let i = 0; i < 9; i++) {
          const an = i * 2.4 + z.x, rr = i * 37 % 100 / 100 * z.r;
          const tw = 0.5 + 0.5 * Math.sin(time * 6 + i);
          g2.fillStyle = "rgba(255,245,200," + tw + ")";
          g2.fillRect(Math.cos(an) * rr - 1, Math.sin(an) * rr * 0.6 - 1, 2, 2);
        }
      }
      g2.restore();
    }
  }
  function pathGlyph(g2, t, time, cols) {
    const tiers = t.tiers || [0, 0, 0];
    for (let p = 0; p < 3; p++) {
      const tr = tiers[p];
      if (tr < 3) continue;
      const big = tr >= 5, col = cols[p];
      g2.save();
      g2.translate(t.x, t.y + 6);
      g2.strokeStyle = col;
      g2.globalAlpha = 0.55 + 0.25 * Math.sin(time * 3 + p);
      g2.lineWidth = big ? 2.5 : 1.5;
      g2.beginPath();
      g2.ellipse(0, 0, 26 + p * 3, 10 + p, 0, 0, 7);
      g2.stroke();
      if (big) {
        g2.setLineDash([4, 5]);
        g2.lineDashOffset = -time * 30;
        g2.beginPath();
        g2.ellipse(0, 0, 34 + p * 3, 13 + p, 0, 0, 7);
        g2.stroke();
        g2.setLineDash([]);
      }
      const n = big ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const a = time * (big ? 1.6 : 1) + i * 2.094 + p;
        g2.save();
        g2.translate(Math.cos(a) * (28 + p * 3), Math.sin(a) * (11 + p) - 18);
        g2.rotate(a);
        g2.fillStyle = col;
        g2.globalAlpha = 0.9;
        GLY[p](g2, big ? 5 : 4);
        g2.fill();
        g2.restore();
      }
      g2.restore();
    }
  }
  var GLY;
  var init_airron = __esm({
    "src/render/kits/airron.js"() {
      GLY = [
        (g2, s) => {
          g2.beginPath();
          for (let i = 0; i < 3; i++) {
            const a = -Math.PI / 2 + i * 2.094;
            g2.lineTo(Math.cos(a) * s, Math.sin(a) * s);
          }
          g2.closePath();
        },
        (g2, s) => {
          g2.beginPath();
          g2.moveTo(0, -s);
          g2.quadraticCurveTo(s, 0, 0, s);
          g2.quadraticCurveTo(-s, 0, 0, -s);
        },
        (g2, s) => {
          g2.beginPath();
          g2.ellipse(0, 0, s, s * 0.55, 0, 0, 7);
        }
      ];
    }
  });

  // src/kits/starcallers/adeyo.js
  var adeyo_exports = {};
  var TUNE, R;
  var init_adeyo = __esm({
    "src/kits/starcallers/adeyo.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      TUNE = { grow: 0.05, shrink: 0.12, baseMax: 1.25, starEvery: 4, starR: 46, restEvery: 8 };
      R = (t) => t.eff.range * (t.zs || 1);
      registerKind("adeyo", {
        params: ["zoneGrow", "zoneMax", "zoneSlow", "star", "starPull", "restStun", "restCarrier"],
        update(t, dt, ctx3) {
          const e = t.eff;
          t.zs = t.zs || 1;
          const inside = ctx3.inRadius(t.x, t.y, R(t), !!e.camo);
          const max = TUNE.baseMax + (e.zoneMax || 0);
          t.zs = inside.length ? Math.min(max, t.zs * (1 + TUNE.grow * dt)) : Math.max(1, t.zs - TUNE.shrink * dt);
          if (ready(t, dt)) {
            t.cd = e.rate;
            let n = e.pierce;
            const s = ctx3.src(t);
            for (const b of inside) {
              if (n-- <= 0) break;
              ctx3.damage(b, e.dmg, null, s);
              if (e.zoneSlow) ctx3.status(b, "slow", 0.4, { amt: e.zoneSlow });
            }
          }
          if (e.star && every(t, "star", TUNE.starEvery, dt, 1)) {
            const used = [];
            for (let i = 0; i < e.star; i++) {
              const list = ctx3.targets(t, "strong", { range: R(t) * 1.6 }).filter((b) => used.every((u) => Math.hypot(u.x - b.x, u.y - b.y) > TUNE.starR));
              const c = list[0];
              if (!c) break;
              used.push(c);
              ctx3.fx({ k: "meteor", x: c.x, y: c.y, r: TUNE.starR, life: 0.5, max: 0.5 });
              const hit2 = boom(ctx3, c.x, c.y, TUNE.starR, 3 + e.dmg * 3, ctx3.src(t, { noHook: true }), 40, "#c8b0ff");
              if (e.starPull) for (const b of hit2) ctx3.status(b, "knock", 0, { amt: 14 });
            }
          }
          if (e.restStun && every(t, "rest", TUNE.restEvery, dt, 2) && inside.length) {
            for (const b of inside) ctx3.status(b, e.restCarrier ? "hold" : "stun", e.restStun, { carriers: !!e.restCarrier });
            ctx3.fx({ k: "nova", x: t.x, y: t.y, r: R(t), life: 0.4, max: 0.4, col: "#e6dcff" });
          }
        },
        drawUnder(t, g2, time) {
          const r = R(t);
          g2.save();
          g2.globalAlpha = 0.16 + 0.05 * Math.sin(time * 2);
          g2.fillStyle = "#5a3aa0";
          g2.beginPath();
          g2.arc(t.x, t.y, r, 0, 7);
          g2.fill();
          g2.globalAlpha = 0.5;
          g2.strokeStyle = "#c8b0ff";
          g2.lineWidth = 2;
          g2.setLineDash([6, 8]);
          g2.lineDashOffset = -time * 20;
          g2.beginPath();
          g2.arc(t.x, t.y, r, 0, 7);
          g2.stroke();
          g2.restore();
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#c8b0ff", "#fff0b0", "#e6dcff"]);
        }
      });
      registerAbility("adeyo:firmament", { name: "Collapsing Firmament", icon: "collapsing-firmament", cd: 75, run(t, a, ctx3) {
        const s = ctx3.src(t, { noHook: true, dtype: "true" });
        const list = ctx3.enemies();
        for (let i = 0; i < 40 && list.length; i++) {
          const b = list[Math.floor(ctx3.rng() * list.length)];
          boom(ctx3, b.x, b.y, 60, 150, s, 999, "#8a6aff");
        }
        ctx3.fx({ k: "flash", col: "rgba(40,20,90,.45)", life: 0.7, max: 0.7 });
      } });
      registerAbility("adeyo:silence", { name: "Silence", icon: "time-stop", cd: 90, run(t, a, ctx3) {
        for (const b of ctx3.enemies()) ctx3.status(b, "hold", 4, { carriers: true });
        ctx3.fx({ k: "flash", col: "rgba(230,220,255,.5)", life: 0.8, max: 0.8 });
      } });
    }
  });

  // src/kits/starcallers/ismer.js
  var ismer_exports = {};
  function dropPage(t, ctx3, x, y, life, dmg) {
    addZone(t, { x, y, r: TUNE2.pageR, life, every: 0.4, look: "page", fn: (z, ctx4) => {
      const e = t.eff, s = ctx4.src(t, { noHook: true, dtype: "flame", burn: 0 });
      for (const en of ctx4.inRadius(z.x, z.y, z.r, true)) {
        if (!e.pageCarrier && ctx4.isCarrier(en)) continue;
        ctx4.damage(en, dmg, null, s);
      }
    } });
  }
  var TUNE2;
  var init_ismer = __esm({
    "src/kits/starcallers/ismer.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      TUNE2 = { pageEvery: 6, pageR: 26, pageLife: 6, strikeEvery: 5, strikeR: 50 };
      registerKind("ismer", {
        params: ["branch", "branchDmg", "page", "pageDmg", "pageCarrier", "strike"],
        update(t, dt, ctx3) {
          const e = t.eff;
          zonesStep(ctx3, t, dt);
          if (ready(t, dt)) {
            const b = ctx3.target(t);
            if (b) {
              t.cd = e.rate;
              aim(t, b);
              fireProj(ctx3, t, b, { proj: "orb", seek: true, hom: 40, life: 1.4 });
            }
          }
          if (e.page && every(t, "page", TUNE2.pageEvery, dt, 1) && ctx3.enemies().length) {
            const pts = ctx3.trackPoints(t, e.range);
            for (let i = 0; i < e.page && pts.length; i++) {
              const p = pts[Math.floor(ctx3.rng() * pts.length)];
              dropPage(t, ctx3, p.x, p.y, TUNE2.pageLife, e.pageDmg || 2);
            }
          }
          if (e.strike && every(t, "strike", TUNE2.strikeEvery, dt, 1.5)) {
            const lead = ctx3.targets(t, "first", { range: 2e3 });
            for (let i = 0; i < e.strike && i < Math.max(1, lead.length); i++) {
              const b = lead[i % lead.length];
              if (!b) break;
              const q = predict(ctx3, b, 0.25);
              ctx3.fx({ k: "bolt", x: q.x, y: -20, x2: q.x, y2: q.y, life: 0.35, max: 0.35, col: "#ffd27a" });
              boom(ctx3, q.x, q.y, TUNE2.strikeR, 4 + e.dmg * 2, ctx3.src(t, { noHook: true }), 30, "#ffd27a");
            }
          }
        },
        onHit(t, b, ctx3, info) {
          const e = t.eff;
          if (!e.branch || !info.proj || info.proj.branchKid) return;
          const seen = new Set(info.proj.hitSet);
          seen.add(b.id);
          for (let i = 0; i < e.branch; i++) {
            const nb = ctx3.nearest(b.x, b.y, 140, seen, !!e.camo);
            if (!nb) break;
            seen.add(nb.id);
            const p = ctx3.project(t, nb, { x: b.x, y: b.y, noHook: true, dmg: e.branchDmg ? e.dmg : 1, pierce: 1, seek: true, hom: 40, life: 0.6, proj: "orb", burn: e.burn });
            if (p) p.branchKid = true;
          }
        },
        drawUnder(t, g2, time) {
          drawZones(g2, t, time);
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#ffb35a", "#ff6a2a", "#9fd8ff"]);
        }
      });
      registerAbility("ismer:firestorm", { name: "The Ninth Spire Burns", icon: "sunforged-requiem", cd: 60, run(t, a, ctx3) {
        ctx3.paths().forEach((p, pi) => {
          for (let d = 30; d < p.length; d += 50) {
            const q = ctx3.posAt(pi, d);
            dropPage(t, ctx3, q[0], q[1], 8, (t.eff.pageDmg || 2) * 2);
          }
        });
        ctx3.fx({ k: "flash", col: "rgba(255,120,40,.35)", life: 0.6, max: 0.6 });
      } });
      registerAbility("ismer:rewrite", { name: "Rewrite", icon: "time-stop", cd: 70, run(t, a, ctx3) {
        for (const b of ctx3.enemies()) {
          if (ctx3.isBoss(b)) continue;
          b.d = Math.max(0, b.d - ctx3.def(b).speed * 72 * 3);
        }
        ctx3.fx({ k: "flash", col: "rgba(160,200,255,.45)", life: 0.7, max: 0.7 });
      } });
    }
  });

  // src/kits/starcallers/nessa.js
  var nessa_exports = {};
  var TUNE3;
  var init_nessa = __esm({
    "src/kits/starcallers/nessa.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      TUNE3 = { exitAt: 0.75, exitBase: 1, lowLifeBase: 2, exitCarrierAt: 0.6 };
      registerKind("nessa", {
        params: ["exitBonus", "lowLifeBonus", "exitRange", "exitCarrier"],
        update(t, dt, ctx3) {
          const e = t.eff;
          if (!ready(t, dt)) return;
          const b = e.exitRange ? ctx3.targets(t, "first", { range: e.range * 1.25 })[0] : ctx3.target(t);
          if (!b) return;
          t.cd = e.rate;
          aim(t, b);
          fireProj(ctx3, t, b, { proj: "arc", spread: 10 });
        },
        modDmg(t, b, total, ctx3) {
          const e = t.eff, p = ctx3.progress(b);
          let add2 = 0;
          if (p > TUNE3.exitAt) add2 += TUNE3.exitBase + (e.exitBonus || 0);
          if (ctx3.G.lives < (ctx3.G.startLives || 150) / 2) add2 += TUNE3.lowLifeBase + (e.lowLifeBonus || 0);
          if (e.exitCarrier && p > TUNE3.exitCarrierAt && ctx3.isCarrier(b)) add2 += e.exitCarrier;
          return total + add2;
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#7fe3ff", "#ffd23a", "#ff9a5a"]);
        }
      });
      registerAbility("nessa:laststand", { name: "Last Stand", icon: "second-wind", cd: 75, run(t, a, ctx3) {
        ctx3.G.noLeakUntil = ctx3.time + 5;
        ctx3.fx({ k: "flash", col: "rgba(255,220,120,.35)", life: 0.6, max: 0.6 });
      } });
      registerAbility("nessa:rain", { name: "Bolt Rain", icon: "hundred-stars", cd: 45, run(t, a, ctx3) {
        const s = ctx3.src(t, { noHook: true, dtype: "true" });
        const list = ctx3.enemies().filter((b) => !b.camo || t.eff.camo).sort(() => ctx3.rng() - 0.5).slice(0, 60);
        for (const b of list) {
          ctx3.fx({ k: "rain", x: b.x, y: b.y, life: 0.4, max: 0.4 });
          ctx3.damage(b, 20, null, s);
        }
      } });
    }
  });

  // src/kits/starcallers/vessa.js
  var vessa_exports = {};
  function impact(t, ctx3, x, y, r, dmg, pierce) {
    const e = t.eff, slow = e.fleckSlow || TUNE4.fleckSlow, dur = e.fleckDur || TUNE4.fleckDur;
    ctx3.fx({ k: "meteor", x, y, r, life: 0.5, max: 0.5 });
    const hit2 = boom(ctx3, x, y, r, dmg, ctx3.src(t), pierce, "#ffe6a8");
    for (const b of hit2) {
      if (ctx3.isCarrier(b)) {
        if (e.fleckCarrier) ctx3.status(b, "slow", dur, { amt: e.fleckCarrier, carriers: true });
      } else {
        ctx3.status(b, "slow", dur, { amt: slow });
        if (e.fleckStun) ctx3.status(b, "stun", e.fleckStun);
        if (e.pull) ctx3.status(b, "knock", 0, { amt: e.pull * 0.5 });
      }
    }
    addZone(t, { x, y, r: r * 0.8, life: dur, every: 0.25, look: "fleck", fn: (z, ctx4) => {
      for (const b of ctx4.inRadius(z.x, z.y, z.r, true)) if (!ctx4.isCarrier(b)) ctx4.status(b, "slow", 0.3, { amt: slow });
      else if (e.fleckCarrier) ctx4.status(b, "slow", 0.3, { amt: e.fleckCarrier, carriers: true });
    } });
  }
  var TUNE4;
  var init_vessa = __esm({
    "src/kits/starcallers/vessa.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      TUNE4 = { wider: 1.2, fleckSlow: 0.3, fleckDur: 2 };
      registerKind("vessa", {
        params: ["pull", "fleckSlow", "fleckDur", "fleckStun", "fleckCarrier"],
        update(t, dt, ctx3) {
          const e = t.eff;
          zonesStep(ctx3, t, dt);
          if (!ready(t, dt)) return;
          const r = (e.splash || 45) * TUNE4.wider, used = [];
          for (let i = 0; i < (e.count || 1); i++) {
            const list = ctx3.targets(t, "first", {}).filter((b) => used.every((u) => Math.hypot(u.x - b.x, u.y - b.y) > r));
            let best = null, bn = 0;
            for (const a of list.slice(0, 40)) {
              let n = 0;
              for (const b of list) if (Math.hypot(b.x - a.x, b.y - a.y) < r) n++;
              if (n > bn) {
                bn = n;
                best = a;
              }
            }
            if (!best) break;
            used.push(best);
          }
          if (!used.length) return;
          t.cd = e.rate;
          t.anim = 1;
          for (const c of used) impact(t, ctx3, c.x, c.y, r, e.dmg, e.pierce);
        },
        drawUnder(t, g2, time) {
          drawZones(g2, t, time);
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#fff0b0", "#9fd8ff", "#c8b0ff"]);
        }
      });
      registerAbility("vessa:mire", { name: "Star Mire", icon: "mire-cataclysm", cd: 60, run(t, a, ctx3) {
        for (const b of ctx3.enemies()) ctx3.status(b, "slow", 8, ctx3.isCarrier(b) ? { amt: t.eff.fleckCarrier || 0.3, carriers: true } : { amt: 0.5 });
        ctx3.fx({ k: "flash", col: "rgba(160,200,255,.35)", life: 0.6, max: 0.6 });
      } });
      registerAbility("vessa:starrain", { name: "Abbess of Stars", icon: "collapsing-firmament", cd: 70, run(t, a, ctx3) {
        const list = ctx3.enemies();
        for (let i = 0; i < 60 && list.length; i++) {
          const b = list[Math.floor(ctx3.rng() * list.length)];
          impact(t, ctx3, b.x, b.y, 50, 6 + t.eff.dmg * 2, 40);
        }
      } });
    }
  });

  // src/kits/wardens/iskera.js
  var iskera_exports = {};
  var TUNE5;
  var init_iskera = __esm({
    "src/kits/wardens/iskera.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      TUNE5 = { wetRange: 170 };
      registerKind("iskera", {
        params: ["unveilCarrier", "lifeGain"],
        init(t, ctx3) {
          const m = ctx3.G.map;
          t.wet = m.id === "pond" || (m.obstacles || []).some((o) => (o.k === "water" || o.k === "canal" || o.k === "river") && o.c && Math.hypot(o.c[0] - t.x, o.c[1] - t.y) < TUNE5.wetRange + o.c[2]);
        },
        update(t, dt, ctx3) {
          const e = t.eff;
          if (!ready(t, dt)) return;
          const near2 = ctx3.inRadius(t.x, t.y, e.range, true);
          if (!near2.length) return;
          t.cd = e.rate;
          t.anim = 1;
          for (const b of near2) {
            if (e.unveil) ctx3.status(b, "unveil", 0, { carriers: !!e.unveilCarrier });
            if (e.unplate) ctx3.status(b, "unplate", 0);
            if (e.unregrow) ctx3.status(b, "unregrow", 0);
            if (ctx3.isCarrier(b)) {
              if (e.carrierSlow) ctx3.status(b, "slow", e.slowDur || 2, { amt: e.carrierSlow, carriers: true });
            } else {
              if (e.slow) ctx3.status(b, "slow", e.slowDur || 2, { amt: e.slow });
              if (e.freeze) ctx3.status(b, "freeze", e.freeze);
            }
          }
          shock(ctx3, t.x, t.y, e.range, e.dmg + (t.wet ? 1 : 0), ctx3.src(t, { slow: 0, freeze: 0 }), e.pierce, "#9fe3ff", true);
        },
        onRoundEnd(t, ctx3) {
          if (t.eff.lifeGain) ctx3.lives(t.eff.lifeGain);
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#9fe3ff", "#6fb0ff", "#9dff9a"]);
        }
      });
      registerAbility("iskera:truth", { name: "Nothing Hidden", icon: "open-eye-sermon", cd: 60, run(t, a, ctx3) {
        for (const b of ctx3.enemies()) {
          ctx3.status(b, "unveil", 0, { carriers: true });
          ctx3.status(b, "unplate", 0, { carriers: true });
          ctx3.status(b, "unregrow", 0);
        }
        ctx3.fx({ k: "flash", col: "rgba(200,240,255,.45)", life: 0.6, max: 0.6 });
      } });
      registerAbility("iskera:rain", { name: "Downpour", icon: "sovereign-tempest", cd: 60, run(t, a, ctx3) {
        for (const b of ctx3.enemies()) {
          if (ctx3.isCarrier(b)) ctx3.status(b, "slow", 8, { amt: t.eff.carrierSlow || 0.3, carriers: true });
          else {
            ctx3.status(b, "slow", 8, { amt: 0.5 });
            ctx3.status(b, "freeze", 1);
          }
        }
        ctx3.fx({ k: "flash", col: "rgba(120,180,255,.35)", life: 0.8, max: 0.8 });
      } });
    }
  });

  // src/kits/wardens/liris.js
  var liris_exports = {};
  var TUNE6;
  var init_liris = __esm({
    "src/kits/wardens/liris.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      TUNE6 = { jump: 115, breathNeed: 3, breathChain: 40, breathMult: 3, anyFrac: 1 / 20 };
      registerKind("liris", {
        params: ["chain", "tollEvery", "tollDmg", "tollStun", "breathNeed", "breathAny", "breathDmg", "breathCarrier"],
        init(t, ctx3) {
          t.breath = 0;
          ctx3.on("kill", (b, tw, ctx4) => {
            if (!ctx4.G.towers.includes(t) || !t.eff || Math.hypot(b.x - t.x, b.y - t.y) > t.eff.range + 20) return;
            const need = t.eff.breathNeed || TUNE6.breathNeed;
            if (ctx4.isTank(b) || ctx4.isCarrier(b)) t.breath = Math.min(need, t.breath + 1);
            else if (t.eff.breathAny) t.breath = Math.min(need, t.breath + TUNE6.anyFrac);
          });
        },
        update(t, dt, ctx3) {
          const e = t.eff;
          if (!ready(t, dt)) return;
          const b = ctx3.target(t);
          if (!b) return;
          t.cd = e.rate;
          aim(t, b);
          t.shots = (t.shots || 0) + 1;
          const need = e.breathNeed || TUNE6.breathNeed;
          if (t.breath >= need) {
            t.breath -= need;
            chain(ctx3, t, b, TUNE6.breathChain, e.dmg * TUNE6.breathMult + (e.breathDmg || 0), ctx3.src(t, { breath: true }), { jump: TUNE6.jump * 1.3, col: "#fff3b0" });
            ctx3.fx({ k: "ring", x: t.x, y: t.y - 10, r: 6, R: 60, life: 0.4, max: 0.4, col: "#fff3b0" });
          } else if (e.tollEvery && t.shots % e.tollEvery === 0) chain(ctx3, t, b, e.chain || 5, e.tollDmg || e.dmg, ctx3.src(t, { stun: e.tollStun || 0 }), { jump: TUNE6.jump, col: "#ffd27a" });
          else chain(ctx3, t, b, e.chain || 5, e.dmg, ctx3.src(t), { jump: TUNE6.jump });
        },
        modDmg(t, b, total, ctx3, src) {
          return src.breath && t.eff.breathCarrier && ctx3.isCarrier(b) ? total + t.eff.breathCarrier : total;
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#bfe8ff", "#ffd27a", "#fff3b0"]);
          const need = t.eff && t.eff.breathNeed || TUNE6.breathNeed;
          g2.save();
          for (let i = 0; i < need; i++) {
            const on = t.breath >= i + 1;
            g2.fillStyle = on ? "#fff3b0" : "rgba(255,255,255,.18)";
            g2.beginPath();
            g2.arc(t.x - (need - 1) * 5 + i * 10, t.y + 16, 3, 0, 7);
            g2.fill();
          }
          g2.restore();
        }
      });
      registerAbility("liris:breath", { name: "A Breath She Did Not Have", icon: "spirit-surge", cd: 40, run(t, a, ctx3) {
        t.breath = t.eff.breathNeed || TUNE6.breathNeed;
      } });
    }
  });

  // src/kits/wardens/wenna.js
  var wenna_exports = {};
  function lostBonus(t, ctx3) {
    const e = t.eff;
    return Math.min(e.lostMax || 6, Math.floor((ctx3.G.livesLost || 0) / (e.lostEvery || 25)));
  }
  function bellAura(g2, t, time, col) {
    if (!t.eff || !t.eff.support) return;
    g2.save();
    g2.globalAlpha = 0.07;
    g2.fillStyle = col;
    g2.beginPath();
    g2.arc(t.x, t.y, t.eff.range, 0, 7);
    g2.fill();
    g2.restore();
  }
  var init_wenna = __esm({
    "src/kits/wardens/wenna.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      registerKind("wenna", {
        params: ["lifeGain", "lostMax", "lostEvery", "lostCarrier"],
        update(t, dt, ctx3) {
          const e = t.eff;
          if (!ready(t, dt)) return;
          if (!ctx3.targets(t).length) return;
          t.cd = e.rate;
          t.anim = 1;
          shock(ctx3, t.x, t.y, e.range, e.dmg + lostBonus(t, ctx3), ctx3.src(t), e.pierce, "#ffd27a");
        },
        modDmg(t, b, total, ctx3) {
          return t.eff.lostCarrier && ctx3.isCarrier(b) ? total + lostBonus(t, ctx3) : total;
        },
        onRoundEnd(t, ctx3) {
          if (t.eff.lifeGain) ctx3.lives(t.eff.lifeGain);
        },
        drawUnder(t, g2, time) {
          bellAura(g2, t, time, "#ffd27a");
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#ffd27a", "#9dff9a", "#c8b0ff"]);
        }
      });
      registerAbility("wenna:toll", { name: "The Shockwave Is Not Small", icon: "unending-vigil", cd: 90, run(t, a, ctx3) {
        const s = ctx3.src(t, { noHook: true, dtype: "true" });
        for (const b of ctx3.enemies()) ctx3.damage(b, 2e3, null, s, true);
        ctx3.fx({ k: "nova", x: t.x, y: t.y, r: 1400, life: 0.9, max: 0.9, col: "#ffe9a8" });
      } });
      registerAbility("wenna:mercy", { name: "Mercy", icon: "golden-bailout", cd: 120, run(t, a, ctx3) {
        ctx3.lives(100);
        ctx3.fx({ k: "text", x: t.x, y: t.y - 40, txt: "+100 lives", col: "#9dff9a", life: 1.4, max: 1.4 });
      } });
    }
  });

  // src/kits/wardens/wess.js
  var wess_exports = {};
  function shoot(t, ctx3, b, dmg) {
    const e = t.eff;
    ctx3.fx({ k: "tracer", x: t.x, y: t.y - 16, x2: b.x, y2: b.y, life: 0.12, max: 0.12 });
    const bx = b.x, by = b.y, killed = ctx3.damage(b, dmg, null, ctx3.src(t));
    const storm = (t.storm || 0) > ctx3.time;
    if (killed || e.secondAlways || storm) {
      for (let k = 0; k < (storm ? 2 : 1); k++) {
        const start2 = b.dead ? ctx3.nearest(bx, by, TUNE7.coilJump, null, !!e.camo) : b;
        if (!start2) return;
        chain(ctx3, t, start2, TUNE7.coilJumps + (e.chain || 0), Math.max(1, Math.ceil(e.dmg / 2)), ctx3.src(t, { noHook: true }), { x: bx, y: by, jump: TUNE7.coilJump, col: "#ffe08a" });
      }
    }
  }
  var TUNE7;
  var init_wess = __esm({
    "src/kits/wardens/wess.js"() {
      init_registry();
      init_kitlib();
      init_airron();
      TUNE7 = { coilJumps: 4, coilJump: 120, duelShots: 10, duelMult: 3 };
      registerKind("wess", {
        params: ["secondBarrel", "secondAlways", "chain"],
        update(t, dt, ctx3) {
          const e = t.eff;
          if (!ready(t, dt)) return;
          const list = ctx3.targets(t);
          if (!list.length) return;
          t.cd = e.rate;
          aim(t, list[0]);
          for (const b of list.slice(0, e.count || 1)) shoot(t, ctx3, b, e.dmg);
        },
        draw(t, g2, time) {
          pathGlyph(g2, t, time, ["#ffd27a", "#bfe8ff", "#ff9a5a"]);
        }
      });
      registerAbility("wess:coilstorm", { name: "Not Only for Luck", icon: "tempest-sovereign", cd: 50, run(t, a, ctx3) {
        t.storm = ctx3.time + 10;
      } });
      registerAbility("wess:duel", { name: "Duel", icon: "first-strike", cd: 35, run(t, a, ctx3) {
        for (let i = 0; i < TUNE7.duelShots; i++) {
          const b = ctx3.targets(t, "strong", { range: t.eff.range * 1.5 })[0];
          if (!b) break;
          shoot(t, ctx3, b, t.eff.dmg * TUNE7.duelMult);
        }
      } });
    }
  });

  // require("../kits/**/*/**/*.js") in src/core/registry.js
  var globRequire_kits_js;
  var init_2 = __esm({
    'require("../kits/**/*/**/*.js") in src/core/registry.js'() {
      globRequire_kits_js = __glob({
        "../kits/starcallers/adeyo.js": () => (init_adeyo(), __toCommonJS(adeyo_exports)),
        "../kits/starcallers/ismer.js": () => (init_ismer(), __toCommonJS(ismer_exports)),
        "../kits/starcallers/nessa.js": () => (init_nessa(), __toCommonJS(nessa_exports)),
        "../kits/starcallers/vessa.js": () => (init_vessa(), __toCommonJS(vessa_exports)),
        "../kits/wardens/iskera.js": () => (init_iskera(), __toCommonJS(iskera_exports)),
        "../kits/wardens/liris.js": () => (init_liris(), __toCommonJS(liris_exports)),
        "../kits/wardens/wenna.js": () => (init_wenna(), __toCommonJS(wenna_exports)),
        "../kits/wardens/wess.js": () => (init_wess(), __toCommonJS(wess_exports))
      });
    }
  });

  // src/core/kinds.js
  var kinds_exports = {};
  var init_kinds = __esm({
    "src/core/kinds.js"() {
      init_registry();
      init_kitlib();
      registerKind("proj", { params: ["proj", "hom", "life"], update(t, dt, ctx3) {
        if (!ready(t, dt)) return;
        const b = ctx3.target(t);
        if (!b) return;
        t.cd = t.eff.rate;
        aim(t, b);
        fireProj(ctx3, t, b);
      } });
      registerKind("bell", { params: [], update(t, dt, ctx3) {
        if (!ready(t, dt)) return;
        const e = t.eff;
        if (!ctx3.targets(t).length) return;
        t.cd = e.rate;
        t.anim = 1;
        shock(ctx3, t.x, t.y, e.range, e.dmg, ctx3.src(t), e.pierce);
      } });
      registerKind("chain", { params: ["chain"], update(t, dt, ctx3) {
        if (!ready(t, dt)) return;
        const b = ctx3.target(t);
        if (!b) return;
        t.cd = t.eff.rate;
        aim(t, b);
        chain(ctx3, t, b, t.eff.chain || 3, t.eff.dmg, ctx3.src(t));
      } });
      registerKind("zone", { params: [], update(t, dt, ctx3) {
        if (!ready(t, dt)) return;
        t.cd = t.eff.rate;
        shock(ctx3, t.x, t.y, t.eff.range, t.eff.dmg, ctx3.src(t), t.eff.pierce, "rgba(160,120,255,.6)");
      } });
      registerKind("meteor", { params: [], update(t, dt, ctx3) {
        if (!ready(t, dt)) return;
        const c = ctx3.densest(t, t.eff.range, t.eff.splash || 40);
        if (!c) return;
        t.cd = t.eff.rate;
        t.anim = 1;
        ctx3.fx({ k: "meteor", x: c.x, y: c.y, r: t.eff.splash || 40, life: 0.5, max: 0.5 });
        boom(ctx3, c.x, c.y, t.eff.splash || 40, t.eff.dmg, ctx3.src(t), t.eff.pierce);
      } });
    }
  });

  // src/core/registry.js
  function registerKind(kind, impl) {
    KINDS[kind] = Object.assign({ params: [] }, impl);
    return KINDS[kind];
  }
  function registerAbility(id, impl) {
    ABILS[id] = impl;
    return impl;
  }
  function kindFor(t) {
    const d = t.def || t;
    return KINDS[d.id] || KINDS[t.eff && t.eff.kind || d.base && d.base.kind];
  }
  function abilityFor(towerId, id) {
    return ABILS[towerId + ":" + id] || ABILS[id] || null;
  }
  function applyOps(s, stats) {
    for (const [k, o] of Object.entries(stats || {})) {
      const op = o && typeof o === "object" && "op" in o ? o : { op: "=", v: o };
      if (k === "ability") {
        (s._abil || (s._abil = [])).push(op.v);
        continue;
      }
      const cur = s[k];
      if (op.op === "+") s[k] = (typeof cur === "number" ? cur : 0) + op.v;
      else if (op.op === "-") s[k] = (typeof cur === "number" ? cur : 0) - op.v;
      else if (op.op === "*") s[k] = (typeof cur === "number" ? cur : k === "rate" ? 1 : 0) * op.v;
      else s[k] = op.v;
    }
    return s;
  }
  function finalizeStats(def, s) {
    s.moab = (s.moab || 0) + (s.carrier || 0);
    s.cer = (s.cer || 0) + (s.tank || 0);
    if (s.buffAtk || s.buffDmg || s.buffPierce || s.buffCamo || s.buffRange || s.buffR) {
      s.support = { range: 1 + (s.buffRange || (s.buffR ? 0.1 : 0)), rate: 1 - Math.min(0.6, s.buffAtk || 0), dmg: s.buffDmg || 0, pierce: s.buffPierce || 0, camo: !!s.buffCamo, radius: s.buffR || 0 };
    }
    if (s._abil) {
      s.abils = s._abil.map((id) => {
        const A = abilityFor(def.id, id) || {};
        return { id: def.id + ":" + id, kit: id, name: A.name || id, icon: A.icon || "starfall", cd: A.cd || 60, dur: A.dur || 0, type: "kit" };
      });
      delete s._abil;
    }
    return s;
  }
  function adaptTower(d, key) {
    const paths = d.paths.map((p, pi) => p.ups.map((u, i) => [u.name, u.cost, u.icon || p.icons && p.icons[i] || ICON_DEFAULT[(pi * 2 + i) % ICON_DEFAULT.length], u.text, (s) => applyOps(s, u.stats)]));
    const base = Object.assign({ dtype: "true" }, d.base);
    return {
      id: d.id,
      schema: true,
      group: d.group,
      name: d.name.split(" ")[0] === "Ser" || d.name.split(" ")[0] === "Sister" || d.name.split(" ")[0] === "Abbess" || d.name.split(" ")[0] === "Magister" || d.name.split(" ")[0] === "Old" ? d.name : d.name.split(" ")[0],
      fullName: d.name,
      role: d.role,
      cost: d.cost,
      sprite: (d.sprite || "").split("/").pop().replace(".png", "") || d.id,
      key: key || "",
      foot: d.foot || 19,
      fx: d.fx || "spark",
      desc: d.mechanic,
      mechanic: d.mechanic,
      original: d.original,
      base,
      paths,
      pathNames: d.paths.map((p) => p.name),
      pathIdentity: d.paths.map((p) => p.identity),
      counters: d.counters || {},
      data: d
    };
  }
  function loadJson(name) {
    try {
      return globRequire_data_towers_json("../data/towers/" + name + ".json");
    } catch (e) {
      return null;
    }
  }
  function loadKit(group, id) {
    try {
      globRequire_kits_js("../kits/" + group + "/" + id + ".js");
      return true;
    } catch (e) {
      if (!/Could not resolve|Cannot find|Unknown|unknown/i.test(String(e && e.message))) throw e;
      return false;
    }
  }
  function schemaDefs() {
    return SCHEMA_TOWERS.filter((d) => KINDS[d.id] || KINDS[d.base.kind]).map((d) => adaptTower(d));
  }
  var KINDS, ABILS, LEGACY_DT, normDtype, ICON_DEFAULT, TOWER_FILES, SCHEMA_TOWERS, SCHEMA_HEROES;
  var init_registry = __esm({
    "src/core/registry.js"() {
      init_();
      init_2();
      KINDS = {};
      ABILS = {};
      LEGACY_DT = { sharp: "pierce", cold: "frost", magic: "star", energy: "star", plasma: "star", fire: "flame", normal: "true", coldplus: "true" };
      normDtype = (dt) => LEGACY_DT[dt] || dt || "true";
      ICON_DEFAULT = ["hundred-stars", "starfall", "bright-mind", "swift-feet", "heavy-hits"];
      TOWER_FILES = ["vanguard", "marksmen", "ashwrights", "sigils", "starcallers", "bells"];
      init_kinds();
      SCHEMA_TOWERS = [];
      SCHEMA_HEROES = [];
      for (const f of TOWER_FILES) {
        const j = loadJson(f);
        if (!j) continue;
        for (const d of j.towers || []) {
          loadKit(d.group, d.id);
          SCHEMA_TOWERS.push(d);
        }
        for (const h of j.heroes || []) SCHEMA_HEROES.push(h);
      }
    }
  });

  // js/maps.js
  var W = 1280;
  var H = 720;
  function cr(pts, seg = 14) {
    const out2 = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out2.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    out2.push(pts[pts.length - 1]);
    return out2;
  }
  function buildPath(points) {
    const cum = [0];
    for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    return { points, cum, length: cum[cum.length - 1] };
  }
  function posAt(path, d) {
    const { points, cum } = path;
    if (d <= 0) {
      const a2 = points[0], b2 = points[1];
      return [a2[0], a2[1], Math.atan2(b2[1] - a2[1], b2[0] - a2[0])];
    }
    if (d >= path.length) {
      const a2 = points[points.length - 2], b2 = points[points.length - 1];
      return [b2[0], b2[1], Math.atan2(b2[1] - a2[1], b2[0] - a2[0])];
    }
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (cum[m] <= d) lo = m;
      else hi = m;
    }
    const a = points[lo], b = points[lo + 1], t = (d - cum[lo]) / (cum[lo + 1] - cum[lo] || 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  function distToSeg(px2, py2, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px2 - ax) * dx + (py2 - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px2 - ax - dx * t, py2 - ay - dy * t);
  }
  function distToPath(path, x, y) {
    let m = 1e9;
    const p = path.points;
    for (let i = 0; i < p.length - 1; i++) {
      const d = distToSeg(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]);
      if (d < m) m = d;
    }
    return m;
  }
  var MAPS = [
    {
      id: "meadow",
      name: "Stillmoss Cloister",
      tier: "Beginner",
      theme: "meadow",
      trackW: 44,
      blurb: "A mossy flagstone path winds through a ruined cloister. Long straights and wide loops, plenty of room to build.",
      paths: [[[-40, 150], [180, 150], [300, 205], [330, 330], [262, 450], [300, 575], [440, 625], [560, 545], [565, 330], [620, 205], [760, 165], [870, 245], [850, 400], [770, 505], [830, 612], [985, 635], [1105, 545], [1115, 380], [1040, 255], [1085, 120], [1320, 108]]],
      obstacles: [{ c: [140, 420, 42], k: "tree" }, { c: [430, 410, 34], k: "tree" }, { c: [700, 420, 30], k: "rock" }, { c: [980, 420, 46], k: "tree" }, { c: [1200, 640, 40], k: "tree" }, { c: [430, 60, 30], k: "tree" }, { c: [960, 90, 26], k: "rock" }, { c: [60, 650, 36], k: "tree" }]
    },
    {
      id: "pond",
      name: "Saltglass Fen",
      tier: "Intermediate",
      theme: "pond",
      trackW: 42,
      blurb: "A boardwalk figure-eight crosses itself above the salt pools of the fen. Strong choke points.",
      paths: [[[-40, 640], [200, 600], [420, 480], [640, 360], [860, 245], [1040, 200], [1150, 320], [1070, 500], [860, 470], [640, 360], [420, 245], [235, 205], [125, 310], [170, 430], [255, 520], [300, 760]]],
      obstacles: [{ c: [640, 590, 92], k: "water" }, { c: [575, 560, 50], k: "water" }, { c: [712, 610, 55], k: "water" }, { c: [640, 120, 54], k: "water" }, { c: [1230, 90, 34], k: "tree" }, { c: [40, 80, 34], k: "tree" }, { c: [1e3, 660, 36], k: "tree" }]
    },
    {
      id: "citadel",
      name: "Vespergate Sanctum",
      tier: "Advanced",
      theme: "citadel",
      trackW: 38,
      blurb: "Two marble aisles split around the sanctum chapel. Tight pockets, alternating waves.",
      paths: [
        [[-40, 170], [210, 170], [300, 250], [470, 255], [560, 170], [760, 165], [850, 255], [960, 300], [1060, 360], [1320, 360]],
        [[-40, 560], [210, 560], [300, 470], [470, 465], [560, 550], [760, 555], [850, 465], [960, 420], [1060, 360], [1320, 360]]
      ],
      obstacles: [{ r: [600, 300, 130, 120], k: "keep" }, { r: [0, 0, 1280, 26], k: "wall" }, { r: [0, 694, 1280, 26], k: "wall" }, { r: [330, 330, 110, 60], k: "wall" }, { c: [1150, 150, 40], k: "tower" }, { c: [1150, 570, 40], k: "tower" }, { c: [120, 360, 34], k: "well" }]
    },
    {
      id: "harbor",
      name: "Sunken Harbor",
      tier: "Intermediate",
      theme: "harbor",
      trackW: 40,
      blurb: "Plank bridges cross deep canals. Build on the stone quays between the water.",
      paths: [[[-40, 150], [250, 150], [420, 190], [470, 330], [430, 520], [520, 600], [760, 610], [900, 540], [930, 380], [880, 220], [980, 120], [1120, 170], [1150, 330], [1100, 500], [1170, 620], [1320, 640]]],
      obstacles: [{ r: [0, 300, 1280, 100], k: "canal" }, { r: [610, 400, 80, 320], k: "canal" }, { c: [210, 350, 30], k: "boat" }, { c: [1040, 352, 26], k: "boat" }, { c: [650, 520, 22], k: "boat" }, { r: [60, 40, 40, 40], k: "crate" }, { r: [104, 50, 30, 30], k: "crate" }, { r: [1186, 30, 44, 44], k: "crate" }, { r: [290, 640, 40, 40], k: "crate" }, { c: [560, 250, 12], k: "bollard" }, { c: [740, 255, 12], k: "bollard" }, { c: [1010, 460, 12], k: "bollard" }, { c: [200, 460, 12], k: "bollard" }, { r: [120, 266, 110, 30], k: "pier" }, { r: [860, 404, 100, 30], k: "pier" }]
    },
    {
      id: "obsidian",
      name: "Obsidian Crossroads",
      tier: "Expert",
      theme: "obsidian",
      trackW: 34,
      blurb: "Four lanes take turns sending waves. Every one meets at the molten core.",
      paths: [
        [[-40, 190], [200, 190], [380, 250], [520, 330], [640, 360], [760, 390], [900, 470], [1080, 530], [1320, 530]],
        [[900, -40], [900, 160], [840, 260], [720, 320], [640, 360], [560, 400], [440, 460], [380, 560], [380, 760]],
        [[1320, 190], [1080, 190], [900, 250], [760, 330], [640, 360], [520, 390], [380, 470], [200, 530], [-40, 530]],
        [[900, 760], [900, 560], [840, 460], [720, 400], [640, 360], [560, 320], [440, 260], [380, 160], [380, -40]]
      ],
      obstacles: [{ c: [640, 170, 44], k: "lava" }, { c: [640, 552, 44], k: "lava" }, { c: [170, 360, 46], k: "lava" }, { c: [1110, 360, 46], k: "lava" }, { c: [640, 360, 30], k: "core" }, { c: [100, 70, 28], k: "basalt" }, { c: [1180, 650, 28], k: "basalt" }, { c: [1180, 70, 28], k: "basalt" }, { c: [100, 650, 28], k: "basalt" }]
    },
    {
      id: "atoll",
      name: "Coral Atoll",
      tier: "Intermediate",
      theme: "atoll",
      trackW: 40,
      sea: true,
      blurb: "A boardwalk winds across a turquoise lagoon. Ships build on the water, land towers on 3 coral islands.",
      paths: [[[-40, 200], [220, 190], [360, 260], [400, 420], [330, 560], [440, 650], [640, 620], [760, 520], [720, 380], [760, 200], [900, 110], [1020, 170], [1e3, 330], [900, 470], [960, 610], [1140, 600], [1320, 520]]],
      obstacles: [{ c: [190, 430, 100], k: "island" }, { c: [560, 330, 105], k: "island" }, { c: [1130, 360, 100], k: "island" }, { c: [150, 390, 14], k: "palm" }, { c: [600, 280, 14], k: "palm" }, { c: [1170, 320, 14], k: "palm" }, { c: [1100, 420, 12], k: "palm" }, { c: [230, 500, 10], k: "rock2" }, { c: [520, 380, 10], k: "rock2" }]
    },
    {
      id: "frostveil",
      name: "Frostveil Ravine",
      tier: "Advanced",
      theme: "frost",
      trackW: 40,
      blurb: "An icy canyon split by a frozen river. Ships use the thawed pools. Clear 3 ice boulders to open prime spots.",
      paths: [[[-40, 110], [230, 110], [360, 190], [380, 330], [300, 470], [360, 600], [560, 640], [720, 580], [760, 430], [700, 300], [780, 170], [940, 120], [1080, 200], [1100, 360], [1010, 500], [1080, 630], [1320, 640]]],
      obstacles: [
        { r: [440, 0, 50, 720], k: "river" },
        { c: [465, 250, 40], k: "water" },
        { c: [465, 470, 40], k: "water" },
        { c: [100, 250, 30], k: "snow" },
        { c: [1220, 90, 32], k: "snow" },
        { c: [1220, 300, 28], k: "snow" },
        { c: [640, 40, 28], k: "snow" },
        { c: [120, 660, 30], k: "snow" },
        { c: [60, 420, 24], k: "pine" },
        { c: [1240, 500, 24], k: "pine" },
        { c: [980, 40, 22], k: "pine" },
        { c: [560, 400, 34], k: "iceboulder", rem: 500, rid: "ib1" },
        { c: [880, 330, 34], k: "iceboulder", rem: 500, rid: "ib2" },
        { c: [220, 300, 34], k: "iceboulder", rem: 500, rid: "ib3" }
      ]
    },
    {
      id: "astral",
      name: "Astral Sanctuary",
      tier: "Expert",
      theme: "astral",
      trackW: 36,
      blurb: "Twin lanes circle a floating void temple. Shatter 3 void obelisks to claim the central vantage spots.",
      paths: [[[-40, 170], [200, 170], [330, 250], [520, 230], [640, 150], [760, 230], [950, 250], [1080, 170], [1320, 170]], [[-40, 550], [200, 550], [330, 470], [520, 490], [640, 570], [760, 490], [950, 470], [1080, 550], [1320, 550]]],
      deco: [[360, 300, 560, 120]],
      obstacles: [
        { c: [160, 360, 58], k: "void" },
        { c: [1120, 360, 58], k: "void" },
        { c: [640, 40, 16], k: "rune" },
        { c: [640, 680, 16], k: "rune" },
        { c: [60, 50, 14], k: "rune" },
        { c: [1220, 670, 14], k: "rune" },
        { c: [1220, 50, 14], k: "rune" },
        { c: [60, 670, 14], k: "rune" },
        { c: [440, 360, 30], k: "obelisk", rem: 750, rid: "vo1" },
        { c: [640, 360, 30], k: "obelisk", rem: 750, rid: "vo2" },
        { c: [840, 360, 30], k: "obelisk", rem: 750, rid: "vo3" }
      ]
    }
  ];
  function prepareMap(m) {
    m.built = m.paths.map((p) => buildPath(cr(p)));
    return m;
  }
  MAPS.forEach(prepareMap);

  // src/data/enemies.json
  var enemies_default = {
    version: "2026-12-14-design-1",
    types: {
      gn: {
        id: "ember-gnat",
        name: "Ember Gnat",
        bloon: "red",
        tier: 1,
        hp: 1,
        speed: 1,
        kids: [],
        imm: [],
        src: "foes/roster.ts:366",
        sprite: "arena/foes/foe-gnat.png",
        art: "exists",
        rbe: 1,
        rbeFortified: 1,
        code: "gn"
      },
      mi: {
        id: "soot-mite",
        name: "Soot Mite",
        bloon: "blue",
        tier: 2,
        hp: 1,
        speed: 1.4,
        kids: [
          "gn"
        ],
        imm: [],
        src: "foes/roster.ts:111",
        sprite: "arena/foes/foe-mote.png",
        art: "exists",
        rbe: 2,
        rbeFortified: 2,
        code: "mi"
      },
      as: {
        id: "ashling",
        name: "Ashling",
        bloon: "green",
        tier: 3,
        hp: 1,
        speed: 1.8,
        kids: [
          "mi"
        ],
        imm: [],
        src: "enemySprites.ts:11 (stock kind ashling)",
        sprite: "arena/ashling.webp",
        art: "exists",
        rbe: 3,
        rbeFortified: 3,
        code: "as"
      },
      mo: {
        id: "gloam-moth",
        name: "Gloam Moth",
        bloon: "yellow",
        tier: 4,
        hp: 1,
        speed: 3.2,
        kids: [
          "as"
        ],
        imm: [],
        src: "foes/roster.ts:195",
        sprite: "arena/foes/foe-moth.png",
        art: "exists",
        rbe: 4,
        rbeFortified: 4,
        code: "mo"
      },
      cm: {
        id: "cinder-moth",
        name: "Cinder Moth",
        bloon: "pink",
        tier: 5,
        hp: 1,
        speed: 3.5,
        kids: [
          "mo"
        ],
        imm: [],
        src: "new (ember recolor of Gloam Moth)",
        sprite: "NEW cinder-moth.png",
        art: "new: recolor of foe-moth (ember orange, glowing wings)",
        rbe: 5,
        rbeFortified: 5,
        code: "cm"
      },
      pp: {
        id: "pyre-pilgrim",
        name: "Pyre Pilgrim",
        bloon: "black",
        tier: 6,
        hp: 1,
        speed: 1.8,
        kids: [
          "cm",
          "cm"
        ],
        imm: [
          "blast"
        ],
        prop: "Blastproof (its fire-cracks swallow blasts)",
        src: "foes/roster.ts:174 (Rust Pilgrim)",
        sprite: "arena/foes/foe-pilgrim.png",
        art: "exists",
        rbe: 11,
        rbeFortified: 11,
        code: "pp"
      },
      rh: {
        id: "rime-husk",
        name: "Rime Husk",
        bloon: "white",
        tier: 6,
        hp: 1,
        speed: 2,
        kids: [
          "cm",
          "cm"
        ],
        imm: [
          "frost"
        ],
        prop: "Rimed (frost-immune)",
        src: "new (Rime/Thael frost theme, newKeepers.ts:465)",
        sprite: "NEW rime-husk.png",
        art: "new: frost-blue ashling variant with rime crust",
        rbe: 11,
        rbeFortified: 11,
        code: "rh"
      },
      ch: {
        id: "choir-husk",
        name: "Choir Husk",
        bloon: "purple",
        tier: 6,
        hp: 1,
        speed: 3,
        kids: [
          "cm",
          "cm"
        ],
        imm: [
          "flame",
          "star"
        ],
        prop: "Null-veiled (immune to flame and star)",
        src: "foes/roster.ts:132",
        sprite: "arena/foes/foe-chanter.png",
        art: "exists",
        rbe: 11,
        rbeFortified: 11,
        code: "ch"
      },
      gl: {
        id: "grave-lancer",
        name: "Grave Lancer",
        bloon: "lead",
        tier: 7,
        hp: 1,
        fhp: 4,
        speed: 1,
        kids: [
          "pp",
          "pp"
        ],
        imm: [
          "pierce",
          "frost"
        ],
        prop: "Rustplate (immune to pierce and frost)",
        src: "foes/roster.ts:153",
        sprite: "arena/foes/foe-lancer.png",
        art: "exists",
        rbe: 23,
        rbeFortified: 26,
        code: "gl"
      },
      ab: {
        id: "ash-brute",
        name: "Ash Brute",
        bloon: "zebra",
        tier: 8,
        hp: 1,
        speed: 1.8,
        kids: [
          "pp",
          "rh"
        ],
        imm: [
          "blast",
          "frost"
        ],
        prop: "Blastproof + Rimed",
        src: "enemySprites.ts:11 (stock kind brute)",
        sprite: "arena/ash-brute.webp",
        art: "exists",
        rbe: 23,
        rbeFortified: 23,
        code: "ab"
      },
      tc: {
        id: "tithe-collector",
        name: "Tithe Collector",
        bloon: "rainbow",
        tier: 9,
        hp: 1,
        speed: 2.2,
        kids: [
          "ab",
          "ab"
        ],
        imm: [],
        src: "foes/roster.ts:258",
        sprite: "arena/foes/foe-tithe.png",
        art: "exists",
        rbe: 47,
        rbeFortified: 47,
        code: "tc"
      },
      kb: {
        id: "knellbearer",
        name: "Knellbearer",
        bloon: "ceramic",
        tier: 10,
        hp: 10,
        fhp: 20,
        speed: 2.5,
        kids: [
          "tc",
          "tc"
        ],
        imm: [],
        prop: "Tank (bronze bell shell)",
        src: "foes/roster.ts:216",
        sprite: "arena/foes/foe-knell.png",
        art: "exists; needs 2 cracked-bell damage states",
        rbe: 104,
        rbeFortified: 114,
        code: "kb"
      },
      re: {
        id: "reliquary-engine",
        name: "Reliquary Engine",
        bloon: "MOAB",
        tier: 11,
        hp: 200,
        fhp: 400,
        speed: 1,
        kids: [
          "kb",
          "kb",
          "kb",
          "kb"
        ],
        imm: [],
        carrier: true,
        src: "foes/roster.ts:237",
        sprite: "arena/foes/foe-engine.png",
        art: "exists; needs 4 damage states",
        rbe: 616,
        rbeFortified: 856,
        code: "re"
      },
      cc: {
        id: "charnel-colossus",
        name: "Charnel Colossus",
        bloon: "BFB",
        tier: 12,
        hp: 700,
        fhp: 1400,
        speed: 0.25,
        kids: [
          "re",
          "re",
          "re",
          "re"
        ],
        imm: [],
        carrier: true,
        src: "foes/roster.ts:279 (Charnel Leaper)",
        sprite: "arena/foes/foe-leaper.png",
        art: "exists at small scale; needs a large hi-res render + 4 damage states",
        rbe: 3164,
        rbeFortified: 4824,
        code: "cc"
      },
      gw: {
        id: "gloamwing",
        name: "Gloamwing",
        bloon: "DDT",
        tier: 12,
        hp: 400,
        fhp: 800,
        speed: 2.75,
        kids: [
          "kb",
          "kb",
          "kb",
          "kb"
        ],
        imm: [
          "pierce",
          "blast"
        ],
        veiled: true,
        carrier: true,
        src: "new (giant Gloam Moth, foes/roster.ts:195)",
        sprite: "NEW gloamwing.png",
        art: "new: huge dark moth carrier, veiled shimmer, 3 damage states",
        rbe: 816,
        rbeFortified: 1256,
        code: "gw"
      },
      aw: {
        id: "ashen-warlord",
        name: "Ashen Warlord",
        bloon: "ZOMG",
        tier: 13,
        hp: 4e3,
        fhp: 8e3,
        speed: 0.18,
        kids: [
          "cc",
          "cc",
          "cc",
          "cc"
        ],
        imm: [],
        carrier: true,
        src: "enemySprites.ts:11 (stock kind elite)",
        sprite: "arena/ash-elite.webp",
        art: "exists; needs large render + 4 damage states",
        rbe: 16656,
        rbeFortified: 27296,
        code: "aw"
      },
      mc: {
        id: "matron-of-cinders",
        name: "Matron of Cinders",
        bloon: "BAD",
        tier: 14,
        hp: 2e4,
        fhp: 4e4,
        speed: 0.18,
        kids: [
          "aw",
          "aw",
          "gw",
          "gw",
          "gw"
        ],
        imm: [],
        carrier: true,
        noStun: true,
        trait: "Burning Gown: sheds a Cinder Moth every 2s while below 50% hp.",
        src: "foes/roster.ts:300",
        sprite: "arena/foes/foe-matron.png",
        art: "exists; needs large render + 4 damage states + gown ember VFX",
        rbe: 55760,
        rbeFortified: 98360,
        code: "mc"
      },
      dc: {
        id: "drowned-cardinal",
        name: "The Drowned Cardinal",
        bloon: "boss (Medium finale)",
        tier: 15,
        hp: 9e3,
        fhp: 9e3,
        speed: 0.2,
        kids: [],
        boss: true,
        noStun: true,
        trait: "Tidecall: at 75/50/25% hp spawns 6 Knellbearers. Crozier Light: every 15s disables the 3 nearest towers for 2s (Halvard Boar Hide resists).",
        src: "foes/roster.ts:322",
        sprite: "arena/foes/foe-cardinal.png",
        art: "exists; needs large render, crozier glow, 3 phase states",
        imm: [],
        rbe: 9e3,
        rbeFortified: 9e3,
        code: "dc"
      },
      ur: {
        id: "unlit-regnant",
        name: "The Unlit Regnant",
        bloon: "boss (Hard finale)",
        tier: 16,
        hp: 6e4,
        fhp: 6e4,
        speed: 0.12,
        kids: [],
        boss: true,
        noStun: true,
        trait: "Phase 1 Dark Between Stars: towers within 200 px lose 20% range. Phase 2 (66%): summons 4 Gloamwings every 20s. Phase 3 (33%): moves 2x speed, becomes Veiled every 10s for 3s.",
        src: "foes/roster.ts:344",
        sprite: "arena/foes/foe-regent.png + arena/final-boss.png",
        art: "exists; needs large render + 3 phase states + dark aura VFX",
        imm: [],
        rbe: 6e4,
        rbeFortified: 6e4,
        code: "ur"
      }
    },
    modifiers: {
      v: {
        name: "Veiled",
        bloon: "camo",
        rule: "Only towers with Veiled sight (camo) can target it. Unveil effects strip it.",
        art: "runtime shader: ash-haze dither + 40% alpha",
        src: "AF gloam/veil theme (Talvek Veil, Gloam Moth)"
      },
      r: {
        name: "Rekindling",
        bloon: "regrow",
        rule: "Regains one layer every 3s up to its spawn type. Unregrow / Maera Lv20 snuff it.",
        art: "runtime: ember pulse overlay + small flame icon",
        src: "AF Pell / Maera rekindle theme"
      },
      p: {
        name: "Plated",
        bloon: "fortified",
        rule: "Lancer armor x4, tank shell x2, carriers x2 hp. Unplate strips it.",
        art: "NEW overlay: rusted plate pieces per size (small, tank, carrier)",
        src: "AF Rust Barons (heroes.ts:394)"
      }
    },
    maps: [
      {
        slot: "easy",
        area: "Stillmoss Cloister",
        rounds: 40,
        lives: 200,
        startCash: 650,
        costMult: 0.85,
        mapId: "meadow"
      },
      {
        slot: "medium",
        area: "Saltglass Fen",
        rounds: 60,
        lives: 150,
        startCash: 650,
        costMult: 1,
        mapId: "pond"
      },
      {
        slot: "hard",
        area: "Vespergate Sanctum",
        rounds: 80,
        lives: 100,
        startCash: 650,
        costMult: 1.08,
        mapId: "citadel"
      }
    ],
    finales: {
      easy: {
        round: 40,
        src: "2 re 3 0|8 kb .8 4",
        name: "The Engines Arrive"
      },
      medium: {
        round: 60,
        src: "1 dc 1 0|6 re 2 6",
        name: "The Drowned Cardinal"
      },
      hard: {
        round: 80,
        src: "1 ur 1 0|8 gw 3 10",
        name: "Throne of the Unlit Sky"
      }
    },
    roundSets: {
      easy: [
        {
          round: 1,
          groups: "20 gn .9 0",
          rbe: 20
        },
        {
          round: 2,
          groups: "35 gn .6 0",
          rbe: 35
        },
        {
          round: 3,
          groups: "25 gn .6 0|5 mi .8 6",
          rbe: 35
        },
        {
          round: 4,
          groups: "35 gn .5 0|18 mi .6 4",
          rbe: 71
        },
        {
          round: 5,
          groups: "5 gn .8 0|27 mi .5 2",
          rbe: 59
        },
        {
          round: 6,
          groups: "15 gn .5 0|15 mi .5 3|4 as .9 8",
          rbe: 57
        },
        {
          round: 7,
          groups: "20 gn .5 0|20 mi .5 3|5 as .8 9",
          rbe: 75
        },
        {
          round: 8,
          groups: "10 gn .5 0|20 mi .45 2|14 as .6 8",
          rbe: 92
        },
        {
          round: 9,
          groups: "30 as .5 0",
          rbe: 90
        },
        {
          round: 10,
          groups: "102 mi .25 0",
          rbe: 204
        },
        {
          round: 11,
          groups: "10 gn .5 0|10 mi .5 2|12 as .5 6|2 mo .9 12",
          rbe: 74
        },
        {
          round: 12,
          groups: "15 mi .4 0|10 as .5 4|5 mo .7 9",
          rbe: 80
        },
        {
          round: 13,
          groups: "50 mi .3 0|23 as .4 6",
          rbe: 169
        },
        {
          round: 14,
          groups: "49 gn .25 0|15 mi .4 4|10 as .5 8|9 mo .6 12|3 cm .8 16",
          rbe: 160
        },
        {
          round: 15,
          groups: "20 gn .4 0|15 as .5 4|12 mo .5 8|5 cm .7 12",
          rbe: 138
        },
        {
          round: 16,
          groups: "20 as .4 0|8 mo .5 4|10 cm .5 8",
          rbe: 142
        },
        {
          round: 17,
          groups: "8 mo.r .5 0|6 cm .5 4",
          rbe: 62
        },
        {
          round: 18,
          groups: "80 as .2 0",
          rbe: 240
        },
        {
          round: 19,
          groups: "10 as .4 0|4 mo .5 3|5 mo.r .5 6|7 cm .5 9",
          rbe: 101
        },
        {
          round: 20,
          groups: "6 pp .8 0|10 cm .5 4",
          rbe: 116
        },
        {
          round: 21,
          groups: "14 cm .4 0|10 mo .4 4|4 pp .8 9",
          rbe: 154
        },
        {
          round: 22,
          groups: "16 rh .6 0|8 cm .5 6",
          rbe: 216
        },
        {
          round: 23,
          groups: "7 pp .6 0|7 rh .6 3",
          rbe: 154
        },
        {
          round: 24,
          groups: "1 as.v 1 0|20 mi .4 2|4 as.v 1.2 8",
          rbe: 55
        },
        {
          round: 25,
          groups: "10 ch .6 0|20 mo.r .4 3",
          rbe: 190
        },
        {
          round: 26,
          groups: "23 cm .35 0|4 ab .9 6",
          rbe: 207
        },
        {
          round: 27,
          groups: "100 gn .1 0|60 mi .12 4|45 as .15 8|45 mo .18 12",
          rbe: 535
        },
        {
          round: 28,
          groups: "6 gl 1 0|10 cm .4 4",
          rbe: 188
        },
        {
          round: 29,
          groups: "65 mo .25 0|12 cm.r .4 8",
          rbe: 320
        },
        {
          round: 30,
          groups: "9 gl .8 0|8 pp .5 5",
          rbe: 295
        },
        {
          round: 31,
          groups: "8 ab .7 0|2 ab.r .8 5",
          rbe: 230
        },
        {
          round: 32,
          groups: "25 pp .4 0|28 rh .4 4|8 ch .5 9",
          rbe: 671
        },
        {
          round: 33,
          groups: "20 mo.v .3 0|13 cm .4 4",
          rbe: 145
        },
        {
          round: 34,
          groups: "160 mo .12 0|6 ab .7 10",
          rbe: 778
        },
        {
          round: 35,
          groups: "35 cm .3 0|30 pp .35 5|25 rh .35 10|5 tc 1 14",
          rbe: 1015
        },
        {
          round: 36,
          groups: "81 cm .18 0|6 gl .6 10",
          rbe: 543
        },
        {
          round: 37,
          groups: "7 tc .8 0|20 pp.v .4 4|10 gl .6 9",
          rbe: 779
        },
        {
          round: 38,
          groups: "42 cm .2 0|17 rh .4 5|10 ab .6 9|2 kb 1.2 14",
          rbe: 835
        },
        {
          round: 39,
          groups: "10 pp .4 0|10 rh .4 3|20 ab .4 6|10 tc .6 10|18 ab.r .5 13",
          rbe: 1564
        },
        {
          round: 40,
          groups: "2 re 3 0|8 kb .8 4",
          rbe: 2064
        }
      ],
      medium: [
        {
          round: 1,
          groups: "20 gn .9 0",
          rbe: 20
        },
        {
          round: 2,
          groups: "35 gn .6 0",
          rbe: 35
        },
        {
          round: 3,
          groups: "25 gn .6 0|5 mi .8 6",
          rbe: 35
        },
        {
          round: 4,
          groups: "35 gn .5 0|18 mi .6 4",
          rbe: 71
        },
        {
          round: 5,
          groups: "5 gn .8 0|27 mi .5 2",
          rbe: 59
        },
        {
          round: 6,
          groups: "15 gn .5 0|15 mi .5 3|4 as .9 8",
          rbe: 57
        },
        {
          round: 7,
          groups: "20 gn .5 0|20 mi .5 3|5 as .8 9",
          rbe: 75
        },
        {
          round: 8,
          groups: "10 gn .5 0|20 mi .45 2|14 as .6 8",
          rbe: 92
        },
        {
          round: 9,
          groups: "30 as .5 0",
          rbe: 90
        },
        {
          round: 10,
          groups: "102 mi .25 0",
          rbe: 204
        },
        {
          round: 11,
          groups: "10 gn .5 0|10 mi .5 2|12 as .5 6|2 mo .9 12",
          rbe: 74
        },
        {
          round: 12,
          groups: "15 mi .4 0|10 as .5 4|5 mo .7 9",
          rbe: 80
        },
        {
          round: 13,
          groups: "50 mi .3 0|23 as .4 6",
          rbe: 169
        },
        {
          round: 14,
          groups: "49 gn .25 0|15 mi .4 4|10 as .5 8|9 mo .6 12|3 cm .8 16",
          rbe: 160
        },
        {
          round: 15,
          groups: "20 gn .4 0|15 as .5 4|12 mo .5 8|5 cm .7 12",
          rbe: 138
        },
        {
          round: 16,
          groups: "20 as .4 0|8 mo .5 4|10 cm .5 8",
          rbe: 142
        },
        {
          round: 17,
          groups: "8 mo.r .5 0|6 cm .5 4",
          rbe: 62
        },
        {
          round: 18,
          groups: "80 as .2 0",
          rbe: 240
        },
        {
          round: 19,
          groups: "10 as .4 0|4 mo .5 3|5 mo.r .5 6|7 cm .5 9",
          rbe: 101
        },
        {
          round: 20,
          groups: "6 pp .8 0|10 cm .5 4",
          rbe: 116
        },
        {
          round: 21,
          groups: "14 cm .4 0|10 mo .4 4|4 pp .8 9",
          rbe: 154
        },
        {
          round: 22,
          groups: "16 rh .6 0|8 cm .5 6",
          rbe: 216
        },
        {
          round: 23,
          groups: "7 pp .6 0|7 rh .6 3",
          rbe: 154
        },
        {
          round: 24,
          groups: "1 as.v 1 0|20 mi .4 2|4 as.v 1.2 8",
          rbe: 55
        },
        {
          round: 25,
          groups: "10 ch .6 0|20 mo.r .4 3",
          rbe: 190
        },
        {
          round: 26,
          groups: "23 cm .35 0|4 ab .9 6",
          rbe: 207
        },
        {
          round: 27,
          groups: "100 gn .1 0|60 mi .12 4|45 as .15 8|45 mo .18 12",
          rbe: 535
        },
        {
          round: 28,
          groups: "6 gl 1 0|10 cm .4 4",
          rbe: 188
        },
        {
          round: 29,
          groups: "65 mo .25 0|12 cm.r .4 8",
          rbe: 320
        },
        {
          round: 30,
          groups: "9 gl .8 0|8 pp .5 5",
          rbe: 295
        },
        {
          round: 31,
          groups: "8 ab .7 0|2 ab.r .8 5",
          rbe: 230
        },
        {
          round: 32,
          groups: "25 pp .4 0|28 rh .4 4|8 ch .5 9",
          rbe: 671
        },
        {
          round: 33,
          groups: "20 mo.v .3 0|13 cm .4 4",
          rbe: 145
        },
        {
          round: 34,
          groups: "160 mo .12 0|6 ab .7 10",
          rbe: 778
        },
        {
          round: 35,
          groups: "35 cm .3 0|30 pp .35 5|25 rh .35 10|5 tc 1 14",
          rbe: 1015
        },
        {
          round: 36,
          groups: "81 cm .18 0|6 gl .6 10",
          rbe: 543
        },
        {
          round: 37,
          groups: "7 tc .8 0|20 pp.v .4 4|10 gl .6 9",
          rbe: 779
        },
        {
          round: 38,
          groups: "42 cm .2 0|17 rh .4 5|10 ab .6 9|2 kb 1.2 14",
          rbe: 835
        },
        {
          round: 39,
          groups: "10 pp .4 0|10 rh .4 3|20 ab .4 6|10 tc .6 10|18 ab.r .5 13",
          rbe: 1564
        },
        {
          round: 40,
          groups: "1 re 1 0|4 kb 1.5 3",
          rbe: 1032
        },
        {
          round: 41,
          groups: "60 pp .25 0|60 ab .25 6",
          rbe: 2040
        },
        {
          round: 42,
          groups: "6 tc.r .6 0|1 re 1 4",
          rbe: 898
        },
        {
          round: 43,
          groups: "10 tc .5 0|7 kb .7 4",
          rbe: 1198
        },
        {
          round: 44,
          groups: "50 ab .25 0|10 ch .4 8",
          rbe: 1260
        },
        {
          round: 45,
          groups: "200 mo .07 0|8 cm.v .35 10",
          rbe: 840
        },
        {
          round: 46,
          groups: "1 re 1 0|35 ch .3 3",
          rbe: 1001
        },
        {
          round: 47,
          groups: "70 cm.v .15 0|12 kb .6 8",
          rbe: 1598
        },
        {
          round: 48,
          groups: "120 mo.r .1 0|50 tc .25 8",
          rbe: 2830
        },
        {
          round: 49,
          groups: "343 as .05 0|20 tc .25 10|28 kb .45 14",
          rbe: 4881
        },
        {
          round: 50,
          groups: "8 kb .5 0|20 tc .25 3|2 re 2 8",
          rbe: 3004
        },
        {
          round: 51,
          groups: "10 gl.p .6 0|20 tc .3 4",
          rbe: 1200
        },
        {
          round: 52,
          groups: "25 tc.v .3 0|2 re 2 6",
          rbe: 2407
        },
        {
          round: 53,
          groups: "80 cm.v .1 0|3 re 1.5 6",
          rbe: 2248
        },
        {
          round: 54,
          groups: "35 kb .35 0|2 re 2 8",
          rbe: 4872
        },
        {
          round: 55,
          groups: "45 kb.r .3 0|1 re 1 10",
          rbe: 5296
        },
        {
          round: 56,
          groups: "40 tc.v .25 0|2 re 1.5 6",
          rbe: 3112
        },
        {
          round: 57,
          groups: "1 cc 1 0|20 kb .4 3",
          rbe: 5244
        },
        {
          round: 58,
          groups: "30 kb .3 0|3 re 1.2 6",
          rbe: 4968
        },
        {
          round: 59,
          groups: "25 kb.r .3 0|1 cc 1 5|2 re 1.5 8",
          rbe: 6996
        },
        {
          round: 60,
          groups: "1 dc 1 0|6 re 2 6",
          rbe: 12696
        }
      ],
      hard: [
        {
          round: 1,
          groups: "20 gn .9 0",
          rbe: 20
        },
        {
          round: 2,
          groups: "35 gn .6 0",
          rbe: 35
        },
        {
          round: 3,
          groups: "25 gn .6 0|5 mi .8 6",
          rbe: 35
        },
        {
          round: 4,
          groups: "35 gn .5 0|18 mi .6 4",
          rbe: 71
        },
        {
          round: 5,
          groups: "5 gn .8 0|27 mi .5 2",
          rbe: 59
        },
        {
          round: 6,
          groups: "15 gn .5 0|15 mi .5 3|4 as .9 8",
          rbe: 57
        },
        {
          round: 7,
          groups: "20 gn .5 0|20 mi .5 3|5 as .8 9",
          rbe: 75
        },
        {
          round: 8,
          groups: "10 gn .5 0|20 mi .45 2|14 as .6 8",
          rbe: 92
        },
        {
          round: 9,
          groups: "30 as .5 0",
          rbe: 90
        },
        {
          round: 10,
          groups: "102 mi .25 0",
          rbe: 204
        },
        {
          round: 11,
          groups: "10 gn .5 0|10 mi .5 2|12 as .5 6|2 mo .9 12",
          rbe: 74
        },
        {
          round: 12,
          groups: "15 mi .4 0|10 as .5 4|5 mo .7 9",
          rbe: 80
        },
        {
          round: 13,
          groups: "50 mi .3 0|23 as .4 6",
          rbe: 169
        },
        {
          round: 14,
          groups: "49 gn .25 0|15 mi .4 4|10 as .5 8|9 mo .6 12|3 cm .8 16",
          rbe: 160
        },
        {
          round: 15,
          groups: "20 gn .4 0|15 as .5 4|12 mo .5 8|5 cm .7 12",
          rbe: 138
        },
        {
          round: 16,
          groups: "20 as .4 0|8 mo .5 4|10 cm .5 8",
          rbe: 142
        },
        {
          round: 17,
          groups: "8 mo.r .5 0|6 cm .5 4",
          rbe: 62
        },
        {
          round: 18,
          groups: "80 as .2 0",
          rbe: 240
        },
        {
          round: 19,
          groups: "10 as .4 0|4 mo .5 3|5 mo.r .5 6|7 cm .5 9",
          rbe: 101
        },
        {
          round: 20,
          groups: "6 pp .8 0|10 cm .5 4",
          rbe: 116
        },
        {
          round: 21,
          groups: "14 cm .4 0|10 mo .4 4|4 pp .8 9",
          rbe: 154
        },
        {
          round: 22,
          groups: "16 rh .6 0|8 cm .5 6",
          rbe: 216
        },
        {
          round: 23,
          groups: "7 pp .6 0|7 rh .6 3",
          rbe: 154
        },
        {
          round: 24,
          groups: "1 as.v 1 0|20 mi .4 2|4 as.v 1.2 8",
          rbe: 55
        },
        {
          round: 25,
          groups: "10 ch .6 0|20 mo.r .4 3",
          rbe: 190
        },
        {
          round: 26,
          groups: "23 cm .35 0|4 ab .9 6",
          rbe: 207
        },
        {
          round: 27,
          groups: "100 gn .1 0|60 mi .12 4|45 as .15 8|45 mo .18 12",
          rbe: 535
        },
        {
          round: 28,
          groups: "6 gl 1 0|10 cm .4 4",
          rbe: 188
        },
        {
          round: 29,
          groups: "65 mo .25 0|12 cm.r .4 8",
          rbe: 320
        },
        {
          round: 30,
          groups: "9 gl .8 0|8 pp .5 5",
          rbe: 295
        },
        {
          round: 31,
          groups: "8 ab .7 0|2 ab.r .8 5",
          rbe: 230
        },
        {
          round: 32,
          groups: "25 pp .4 0|28 rh .4 4|8 ch .5 9",
          rbe: 671
        },
        {
          round: 33,
          groups: "20 mo.v .3 0|13 cm .4 4",
          rbe: 145
        },
        {
          round: 34,
          groups: "160 mo .12 0|6 ab .7 10",
          rbe: 778
        },
        {
          round: 35,
          groups: "35 cm .3 0|30 pp .35 5|25 rh .35 10|5 tc 1 14",
          rbe: 1015
        },
        {
          round: 36,
          groups: "81 cm .18 0|6 gl .6 10",
          rbe: 543
        },
        {
          round: 37,
          groups: "7 tc .8 0|20 pp.v .4 4|10 gl .6 9",
          rbe: 779
        },
        {
          round: 38,
          groups: "42 cm .2 0|17 rh .4 5|10 ab .6 9|2 kb 1.2 14",
          rbe: 835
        },
        {
          round: 39,
          groups: "10 pp .4 0|10 rh .4 3|20 ab .4 6|10 tc .6 10|18 ab.r .5 13",
          rbe: 1564
        },
        {
          round: 40,
          groups: "1 re 1 0|4 kb 1.5 3",
          rbe: 1032
        },
        {
          round: 41,
          groups: "60 pp .25 0|60 ab .25 6",
          rbe: 2040
        },
        {
          round: 42,
          groups: "6 tc.r .6 0|1 re 1 4",
          rbe: 898
        },
        {
          round: 43,
          groups: "10 tc .5 0|7 kb .7 4",
          rbe: 1198
        },
        {
          round: 44,
          groups: "50 ab .25 0|10 ch .4 8",
          rbe: 1260
        },
        {
          round: 45,
          groups: "200 mo .07 0|8 cm.v .35 10",
          rbe: 840
        },
        {
          round: 46,
          groups: "1 re 1 0|35 ch .3 3",
          rbe: 1001
        },
        {
          round: 47,
          groups: "70 cm.v .15 0|12 kb .6 8",
          rbe: 1598
        },
        {
          round: 48,
          groups: "120 mo.r .1 0|50 tc .25 8",
          rbe: 2830
        },
        {
          round: 49,
          groups: "343 as .05 0|20 tc .25 10|28 kb .45 14",
          rbe: 4881
        },
        {
          round: 50,
          groups: "8 kb .5 0|20 tc .25 3|2 re 2 8",
          rbe: 3004
        },
        {
          round: 51,
          groups: "10 gl.p .6 0|20 tc .3 4",
          rbe: 1200
        },
        {
          round: 52,
          groups: "25 tc.v .3 0|2 re 2 6",
          rbe: 2407
        },
        {
          round: 53,
          groups: "80 cm.v .1 0|3 re 1.5 6",
          rbe: 2248
        },
        {
          round: 54,
          groups: "35 kb .35 0|2 re 2 8",
          rbe: 4872
        },
        {
          round: 55,
          groups: "45 kb.r .3 0|1 re 1 10",
          rbe: 5296
        },
        {
          round: 56,
          groups: "40 tc.v .25 0|2 re 1.5 6",
          rbe: 3112
        },
        {
          round: 57,
          groups: "1 cc 1 0|20 kb .4 3",
          rbe: 5244
        },
        {
          round: 58,
          groups: "30 kb .3 0|3 re 1.2 6",
          rbe: 4968
        },
        {
          round: 59,
          groups: "25 kb.r .3 0|1 cc 1 5|2 re 1.5 8",
          rbe: 6996
        },
        {
          round: 60,
          groups: "1 cc 1 0|4 re 1.5 4|30 tc.p .3 8",
          rbe: 7038
        },
        {
          round: 61,
          groups: "150 cm.v .05 0|5 re .8 8",
          rbe: 3830
        },
        {
          round: 62,
          groups: "2 cc 2 0|40 kb .25 4",
          rbe: 10488
        },
        {
          round: 63,
          groups: "75 kb .12 0|40 kb.r .15 8",
          rbe: 11960
        },
        {
          round: 64,
          groups: "8 re .6 0|3 gl.p .5 3",
          rbe: 5006
        },
        {
          round: 65,
          groups: "1 aw 1 0|10 kb.p .4 4",
          rbe: 17796
        },
        {
          round: 66,
          groups: "4 cc 1.5 0|20 kb.p .3 6",
          rbe: 14936
        },
        {
          round: 67,
          groups: "10 re .5 0|60 tc .15 5",
          rbe: 8980
        },
        {
          round: 68,
          groups: "3 cc 1 0|10 re.p .5 3",
          rbe: 18052
        },
        {
          round: 69,
          groups: "1 aw 1 0|8 re .6 4",
          rbe: 21584
        },
        {
          round: 70,
          groups: "6 gw .8 0|20 kb .3 5",
          rbe: 6976
        },
        {
          round: 71,
          groups: "2 aw 3 0|20 kb.p .2 5",
          rbe: 35592
        },
        {
          round: 72,
          groups: "10 re.p .4 0|4 cc.p 1 5",
          rbe: 27856
        },
        {
          round: 73,
          groups: "10 gw .5 0|2 aw 3 6",
          rbe: 41472
        },
        {
          round: 74,
          groups: "6 cc .8 0|120 kb .08 5",
          rbe: 31464
        },
        {
          round: 75,
          groups: "3 aw 2 0|10 gw .5 6",
          rbe: 58128
        },
        {
          round: 76,
          groups: "1 mc 1 0|10 kb.p .3 6",
          rbe: 56900
        },
        {
          round: 77,
          groups: "30 kb.p .1 0|12 gw .35 4|8 cc .6 8",
          rbe: 38524
        },
        {
          round: 78,
          groups: "4 aw 1.5 0|12 re.p .3 4|15 gw .3 9",
          rbe: 89136
        },
        {
          round: 79,
          groups: "1 mc 1 0|10 gw .4 5",
          rbe: 63920
        },
        {
          round: 80,
          groups: "1 ur 1 0|8 gw 3 10",
          rbe: 66528
        }
      ]
    }
  };

  // js/bloons.js
  var KEY2CODE = { red: "gn", blue: "mi", green: "as", yellow: "mo", pink: "cm", black: "pp", white: "rh", purple: "ch", lead: "gl", zebra: "ab", rainbow: "tc", ceramic: "kb", moab: "re", bfb: "cc", ddt: "gw", zomg: "aw", bad: "mc", dc: "dc", ur: "ur", boss: "bs" };
  var CODE2KEY = Object.fromEntries(Object.entries(KEY2CODE).map(([k, c]) => [c, k]));
  var VIS = {
    red: { col: "#e8742b", r: 11, h: 24 },
    blue: { col: "#6b6f7a", r: 11.5, h: 26 },
    green: { col: "#7a8a6a", r: 12, h: 34 },
    yellow: { col: "#6a5aa0", r: 12.5, h: 32 },
    pink: { col: "#ff8a3a", r: 13, h: 34 },
    black: { col: "#8a4a2a", r: 11, h: 36 },
    white: { col: "#bfe6ff", r: 11, h: 36 },
    purple: { col: "#a070ff", r: 12.5, h: 36 },
    lead: { col: "#8c96a3", r: 13.5, h: 36 },
    zebra: { col: "#3a3a44", r: 13, h: 38 },
    rainbow: { col: "#d9a04a", r: 14, h: 44 },
    ceramic: { col: "#b5713a", r: 15, h: 48 },
    moab: { col: "#6a5a4a", r: 34, len: 78, h: 84 },
    bfb: { col: "#7a3a32", r: 44, len: 100, h: 104 },
    zomg: { col: "#c9a24a", r: 52, len: 124, h: 120 },
    ddt: { col: "#3b2a5a", r: 30, len: 70, h: 74 },
    bad: { col: "#ff7a2a", r: 60, len: 150, h: 150 },
    dc: { col: "#5ab0c0", r: 64, len: 150, h: 160 },
    ur: { col: "#2a2440", r: 72, len: 170, h: 184 },
    boss: { col: "#2c2e3a", r: 78, len: 210, h: 210 }
  };
  var FINALE = { dc: 1, ur: 1 };
  var BT = {};
  for (const [code, t] of Object.entries(enemies_default.types)) {
    const key = CODE2KEY[code];
    if (!key) continue;
    const v = VIS[key] || { col: "#888", r: 12, h: 30 };
    const carrier = !!(t.carrier || key === "moab" || key === "bfb" || key === "zomg" || key === "ddt" || key === "bad" || FINALE[key]);
    const e = Object.assign({}, v, { code, name: t.name, tier: t.tier, speed: t.speed, kids: (t.kids || []).map((c) => CODE2KEY[c]), imm: (t.imm || []).slice() });
    if (t.hp > 1 || carrier || key === "lead") {
      e.hp = t.hp;
      e.fhp = t.hpFortified || t.fhp || (key === "lead" ? 4 : carrier ? t.hp * 2 : key === "ceramic" ? t.hp * 2 : t.hp);
    }
    if (carrier) {
      e.moab = 1;
      e.carrier = 1;
    }
    if (key === "ceramic") e.tank = 1;
    if (key === "ddt") {
      e.camo = 1;
      e.veiled = 1;
    }
    if (key === "bad" || FINALE[key]) e.bad = 1;
    if (FINALE[key]) {
      e.finale = 1;
      e.fhp = e.hp;
      e.fxProfile = "boss";
    }
    BT[key] = e;
  }
  BT.boss = Object.assign({}, VIS.boss, { code: "bs", name: "The Ash Sovereign", tier: 15, speed: 0.13, kids: [], imm: [], hp: 2e4, fhp: 2e4, moab: 1, carrier: 1, bad: 1, boss: 1, fxProfile: "boss" });
  BT.red.rbe = 1;
  var rbeMemo = {};
  function rbe(t, fort) {
    const k = t + (fort ? "f" : "");
    if (rbeMemo[k]) return rbeMemo[k];
    const d = BT[t];
    let v = d.hp ? fort && d.fhp ? d.fhp : d.hp : 1;
    if (t === "lead") v = 1;
    for (const c of d.kids) v += rbe(c, fort && BT[c].moab);
    return rbeMemo[k] = v;
  }
  var REGROW_CHAIN = {
    base: ["red", "blue", "green", "yellow", "pink"],
    black: ["black"],
    white: ["white"],
    purple: ["purple"],
    lead: ["black", "lead"],
    zebra: ["black", "zebra"],
    rainbow: ["black", "zebra", "rainbow"],
    ceramic: ["black", "zebra", "rainbow", "ceramic"]
  };
  function regrowNext(cur, origin) {
    const chain2 = REGROW_CHAIN.base.concat(REGROW_CHAIN[origin] || []);
    const i = chain2.indexOf(cur), o = chain2.indexOf(origin);
    if (i < 0 || o < 0 || i >= o) return null;
    return chain2[i + 1];
  }
  var EIMG = {};
  function setEnemyImages(m) {
    EIMG = m || {};
    cache.clear();
  }
  var ENEMY_ART = Object.keys(KEY2CODE).map((k) => KEY2CODE[k]);
  var PLACEHOLDER = { cm: ["mo", "#ff7a1a", 0.55], rh: ["as", "#9fe3ff", 0.55], gw: ["mo", "#2a1640", 0.62] };
  var cache = /* @__PURE__ */ new Map();
  function enemyImage(code) {
    if (EIMG["en_" + code]) return { img: EIMG["en_" + code] };
    const ph = PLACEHOLDER[code];
    if (ph && EIMG["en_" + ph[0]]) return { img: EIMG["en_" + ph[0]], tint: ph[1], k: ph[2] };
    return null;
  }
  function tinted(img, col, k) {
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g2 = c.getContext("2d");
    g2.imageSmoothingEnabled = false;
    g2.drawImage(img, 0, 0);
    g2.globalCompositeOperation = "source-atop";
    g2.globalAlpha = k;
    g2.fillStyle = col;
    g2.fillRect(0, 0, c.width, c.height);
    return c;
  }
  function rnd7() {
    let s = 7;
    return () => (s = (s * 9301 + 49297) % 233280) / 233280;
  }
  function sprite(t, camo, regrow, fort) {
    const key = t + (camo ? "c" : "") + (regrow ? "r" : "") + (fort ? "f" : "");
    if (cache.has(key)) return cache.get(key);
    const d = BT[t];
    const h = d.h || d.r * 2.6;
    const S2 = Math.ceil(Math.max(h, d.len || 0) * 1.25 + 14);
    const c = document.createElement("canvas");
    c.width = c.height = S2 * 2;
    const g2 = c.getContext("2d");
    g2.scale(2, 2);
    g2.translate(S2 / 2, S2 / 2);
    g2.imageSmoothingEnabled = false;
    const im = enemyImage(d.code);
    let w = h, top = -h / 2;
    if (im) {
      const src = im.tint ? tinted(im.img, im.tint, im.k) : im.img;
      w = h * src.width / src.height;
      top = -h * 0.55;
      if (camo || t === "ddt") g2.globalAlpha = 0.55;
      g2.drawImage(src, -w / 2, top, w, h);
      g2.globalAlpha = 1;
    } else {
      g2.fillStyle = "rgba(20,14,18,.92)";
      g2.beginPath();
      g2.ellipse(0, 0, d.r * 0.9, h * 0.45, 0, 0, 7);
      g2.fill();
      g2.fillStyle = d.col;
      g2.beginPath();
      g2.arc(0, -h * 0.08, d.r * 0.35, 0, 7);
      g2.fill();
      g2.strokeStyle = "rgba(0,0,0,.7)";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.ellipse(0, 0, d.r * 0.9, h * 0.45, 0, 0, 7);
      g2.stroke();
    }
    if (camo || t === "ddt") {
      const rr = rnd7();
      g2.fillStyle = "rgba(200,190,220,.28)";
      for (let i = 0; i < 26; i++) {
        const x = (rr() - 0.5) * w, y = top + rr() * h;
        g2.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
      g2.strokeStyle = "rgba(180,160,255,.45)";
      g2.lineWidth = 1;
      g2.setLineDash([3, 3]);
      g2.beginPath();
      g2.ellipse(0, top + h / 2, w * 0.55, h * 0.55, 0, 0, 7);
      g2.stroke();
      g2.setLineDash([]);
    }
    if (fort) {
      const bw = Math.max(10, w * 0.7), y1 = top + h * 0.42, th = Math.max(3, h * 0.09);
      for (const yy of d.moab ? [y1 - h * 0.18, y1 + h * 0.14] : [y1]) {
        g2.fillStyle = "#7a4a2a";
        g2.strokeStyle = "#2a1608";
        g2.lineWidth = 1.2;
        g2.fillRect(-bw / 2, yy, bw, th);
        g2.strokeRect(-bw / 2, yy, bw, th);
        g2.fillStyle = "#c98a4a";
        for (let i = 0; i < 4; i++) g2.fillRect(-bw / 2 + (i + 0.5) * bw / 4 - 1, yy + th / 2 - 1, 2, 2);
      }
    }
    if (regrow) {
      const hx = w * 0.32, hy = top + h * 0.15, s2 = d.moab ? 8 : 5;
      g2.fillStyle = "#ff7a1a";
      g2.strokeStyle = "#3a1200";
      g2.lineWidth = 1;
      g2.beginPath();
      g2.moveTo(hx, hy - s2 * 1.6);
      g2.quadraticCurveTo(hx + s2, hy - s2 * 0.2, hx + s2 * 0.6, hy + s2 * 0.6);
      g2.quadraticCurveTo(hx, hy + s2, hx - s2 * 0.6, hy + s2 * 0.6);
      g2.quadraticCurveTo(hx - s2, hy - s2 * 0.2, hx, hy - s2 * 1.6);
      g2.fill();
      g2.stroke();
      g2.fillStyle = "#ffe27a";
      g2.beginPath();
      g2.arc(hx, hy + s2 * 0.15, s2 * 0.35, 0, 7);
      g2.fill();
    }
    const out2 = { c, S: S2 };
    cache.set(key, out2);
    return out2;
  }
  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g2 = n >> 8 & 255, b = n & 255;
    const f = (v) => Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p);
    return "rgb(" + f(r) + "," + f(g2) + "," + f(b) + ")";
  }

  // js/towers.js
  init_registry();
  var mul = (s, k, v) => {
    s[k] *= v;
  };
  var TOWERS = [
    {
      id: "kaed",
      fx: "glaive",
      name: "Kaed",
      role: "Javelineer",
      cost: 200,
      sprite: "kaed",
      key: "1",
      foot: 19,
      desc: "Throws javelins. Cheap, quick, reliable.",
      base: { kind: "proj", proj: "jav", range: 150, rate: 0.95, dmg: 1, pierce: 2, speed: 640, dtype: "sharp", life: 0.6 },
      paths: [
        [
          ["Barbed Tips", 140, "thorn-pike", "+1 pierce.", (s) => {
            s.pierce += 1;
          }],
          ["Serrated Heads", 170, "needle-swarm", "+2 pierce and +1 damage to Ceramics.", (s) => {
            s.pierce += 2;
            s.cer += 1;
          }],
          ["Ricochet Javelins", 330, "chain-spark", "Javelins bounce to 3 more foes after a hit.", (s) => {
            s.bounce += 3;
            s.pierce += 2;
          }],
          ["Tempered Steel", 1900, "riven-anvil", "Pops Lead and every other type. +2 damage, +6 pierce.", (s) => {
            s.dtype = "normal";
            s.dmg += 2;
            s.pierce += 6;
            s.size = 1.4;
          }],
          ["Juggernaut Lance", 13e3, "spire-lance", "A giant rolling lance. +5 damage, 60 pierce, +10 vs Ceramic, +8 vs MOAB-class.", (s) => {
            s.dmg += 5;
            s.pierce += 52;
            s.cer += 10;
            s.moab += 8;
            s.bounce += 6;
            s.size = 2.2;
            s.speed *= 0.8;
            s.life = 1.4;
          }]
        ],
        [
          ["Quick Hands", 100, "swift-feet", "Throws 15% faster.", (s) => mul(s, "rate", 0.85)],
          ["Very Quick Hands", 190, "rapid-fire", "Throws 20% faster again.", (s) => mul(s, "rate", 0.8)],
          ["Triple Throw", 400, "armory-projectiles", "Throws 3 javelins in a spread.", (s) => {
            s.count = 3;
            s.spread = 18;
          }],
          ["Storm Captain", 7200, "tempest-diadem", "Throws 40% faster. Ability: Javelin Storm, 4x attack speed for 8s.", (s) => {
            mul(s, "rate", 0.6);
            s.abil = { id: "jstorm", name: "Javelin Storm", icon: "tempest-diadem", cd: 45, dur: 8, type: "rate", mult: 0.25 };
          }],
          ["Sky Legion", 36e3, "hundred-stars", "5 javelins per throw, +2 damage. Ability: Legion Barrage, 6x speed for 10s.", (s) => {
            s.count = 5;
            s.spread = 30;
            s.dmg += 2;
            s.dtype = s.dtype === "sharp" ? "sharp" : s.dtype;
            s.abil = { id: "legion", name: "Legion Barrage", icon: "hundred-stars", cd: 50, dur: 10, type: "rate", mult: 1 / 6 };
          }]
        ],
        [
          ["Long Reach", 90, "plumb-line", "+35 range and faster javelins.", (s) => {
            s.range += 35;
            s.speed *= 1.25;
          }],
          ["Hawk Eye", 120, "bright-mind", "Detects Camo foes. +25 range.", (s) => {
            s.camo = true;
            s.range += 25;
          }],
          ["Marked Shots", 550, "critical-ash", "Every 5th javelin crits for 15 damage.", (s) => {
            s.critEvery = 5;
            s.critDmg = 15;
          }],
          ["Siege Spear", 4e3, "cometfleet-harpoon", "+8 vs MOAB-class, +3 pierce, crits every 4th throw.", (s) => {
            s.moab += 8;
            s.pierce += 3;
            s.critEvery = 4;
            s.critDmg = 25;
          }],
          ["Dragonbane Spear", 2e4, "starfall", "Pops Lead. Crits for 60 every 3rd throw, +25 vs MOAB-class.", (s) => {
            s.dtype = "normal";
            s.critEvery = 3;
            s.critDmg = 60;
            s.moab += 25;
            s.range += 30;
          }]
        ]
      ]
    },
    {
      id: "kerrig",
      fx: "flame",
      name: "Kerrig",
      role: "Bladedancer",
      cost: 280,
      sprite: "kerrig",
      key: "2",
      foot: 19,
      desc: "Spins and flings 8 blades in every direction.",
      base: { kind: "ring", proj: "blade", range: 100, rate: 1.2, dmg: 1, pierce: 1, speed: 420, count: 8, dtype: "sharp", life: 0.28 },
      paths: [
        [
          ["Sharper Edges", 150, "greatsword-slash", "+1 pierce per blade.", (s) => {
            s.pierce += 1;
          }],
          ["Ember Steel", 300, "ember-bolt", "Blades burn and pop Lead.", (s) => {
            s.dtype = "normal";
            s.burn += 1;
            s.burnDur = 1.5;
          }],
          ["Blade Inferno", 600, "cinder-mantle", "Replaces blades with a ring of fire that hits everything in range.", (s) => {
            s.kind = "nova";
            s.fx = "fire";
            s.dmg += 1;
            s.pierce = 60;
            s.rate *= 0.75;
            s.range += 15;
          }],
          ["Crucible Dance", 3500, "molten-well", "+1 damage, stronger burn, +4 vs MOAB-class.", (s) => {
            s.dmg += 1;
            s.burn += 2;
            s.moab += 4;
            s.pierce += 40;
          }],
          ["Sunblade Maelstrom", 45e3, "sunforged-requiem", "Ring of fire nearly every tick. +3 damage, +10 vs MOAB-class.", (s) => {
            s.dmg += 3;
            s.rate = 0.12;
            s.burn += 4;
            s.moab += 10;
            s.range += 30;
          }]
        ],
        [
          ["Faster Spin", 100, "swift-feet", "Attacks 25% faster.", (s) => mul(s, "rate", 0.75)],
          ["Even Faster Spin", 225, "rapid-fire", "Attacks 25% faster again.", (s) => mul(s, "rate", 0.75)],
          ["Blade Whirl", 500, "orbit-cinders", "Throws 16 blades.", (s) => {
            s.count = 16;
          }],
          ["Tempest Dance", 3200, "tempest-diadem", "Ability: Blade Tempest, triple speed and +3 damage for 6s.", (s) => {
            s.abil = { id: "btemp", name: "Blade Tempest", icon: "tempest-diadem", cd: 40, dur: 6, type: "rate", mult: 0.33, dmg: 3 };
            mul(s, "rate", 0.85);
          }],
          ["Thousand Cuts", 32e3, "collapsing-firmament", "24 blades. Ability: Endless Storm, 5x speed and +5 damage for 10s.", (s) => {
            s.count = 24;
            s.abil = { id: "estorm", name: "Endless Storm", icon: "collapsing-firmament", cd: 45, dur: 10, type: "rate", mult: 0.2, dmg: 5 };
          }]
        ],
        [
          ["Long Arms", 100, "plumb-line", "+20 range.", (s) => {
            s.range += 20;
            s.life *= 1.2;
          }],
          ["Keen Senses", 300, "bright-mind", "Detects Camo. 12 blades.", (s) => {
            s.camo = true;
            s.count = Math.max(s.count, 12);
          }],
          ["Staggering Blows", 500, "heavy-hits", "+2 pierce, +2 vs Ceramic, knocks foes back.", (s) => {
            s.pierce += 2;
            s.cer += 2;
            s.knock += 6;
          }],
          ["Concussive Edges", 2800, "bellstroke", "Hits stun foes for 0.5s. +2 damage.", (s) => {
            s.stun = 0.5;
            s.dmg += 2;
          }],
          ["Riptide Dervish", 16e3, "undertow-covenant", "20 blades, +8 vs MOAB-class, 1s stun, stuns MOABs briefly.", (s) => {
            s.count = Math.max(s.count, 20);
            s.moab += 8;
            s.stun = 1;
            s.moabStun = 0.3;
            s.dmg += 1;
          }]
        ]
      ]
    },
    {
      id: "nessa",
      fx: "spark",
      name: "Nessa",
      role: "Ricochet Crossbow",
      cost: 325,
      sprite: "nessa",
      key: "3",
      foot: 19,
      desc: "Bolts ricochet from foe to foe.",
      base: { kind: "proj", proj: "bolt", range: 170, rate: 1.1, dmg: 1, pierce: 4, speed: 560, dtype: "sharp", bounce: 3, life: 1.2 },
      paths: [
        [
          ["Split Bolts", 140, "needle-swarm", "+2 pierce, +1 bounce.", (s) => {
            s.pierce += 2;
            s.bounce += 1;
          }],
          ["Chain Bolts", 250, "chain-spark", "+3 pierce, +3 bounces.", (s) => {
            s.pierce += 3;
            s.bounce += 3;
          }],
          ["Gravebound Ricochet", 1500, "grave-sigil", "Bolts seek and ricochet up to 12 times. 18 pierce.", (s) => {
            s.pierce = 18;
            s.bounce = 12;
            s.seek = true;
            mul(s, "rate", 0.75);
          }],
          ["Arc Lightning", 3200, "litany-coil", "Bolts become lightning: pop Lead and Purple, +1 damage.", (s) => {
            s.dtype = "normal";
            s.dmg += 1;
            s.proj = "arc";
            s.pierce += 10;
            s.bounce += 8;
          }],
          ["Endless Ricochet", 28e3, "endless-litany", "60 pierce, +3 damage, attacks twice as fast.", (s) => {
            s.pierce = 60;
            s.bounce = 50;
            s.dmg += 3;
            mul(s, "rate", 0.5);
          }]
        ],
        [
          ["Fast Draw", 200, "swift-feet", "Fires 20% faster.", (s) => mul(s, "rate", 0.8)],
          ["Repeater", 280, "armory-projectiles", "Fires 2 bolts per shot.", (s) => {
            s.count = 2;
            s.spread = 10;
          }],
          ["Heavy Repeater", 1300, "rapid-fire", "+1 damage and 40% faster.", (s) => {
            s.dmg += 1;
            mul(s, "rate", 0.6);
          }],
          ["Iron Rain", 3e3, "starglass-rosary", "Ability: Bolt Rain, 20 damage to 60 foes across the map.", (s) => {
            s.abil = { id: "brain", name: "Bolt Rain", icon: "starglass-rosary", cd: 40, type: "rain", dmg: 20, n: 60 };
          }],
          ["Storm of Bolts", 24e3, "hundred-stars", "Fires 40% faster. Ability: Bolt Tempest, 80 damage to 120 foes.", (s) => {
            mul(s, "rate", 0.6);
            s.count = 3;
            s.abil = { id: "btempest", name: "Bolt Tempest", icon: "hundred-stars", cd: 40, type: "rain", dmg: 80, n: 120 };
          }]
        ],
        [
          ["Weighted Bolts", 100, "heavy-hits", "+2 damage to Ceramics. +20 range.", (s) => {
            s.cer += 2;
            s.range += 20;
          }],
          ["Concussive Shots", 300, "bellstroke", "Hits stun foes for 0.3s. Detects Camo.", (s) => {
            s.stun = 0.3;
            s.camo = true;
          }],
          ["Kinetic Ram", 1600, "cathedral-breaker", "Knocks foes back and +3 vs MOAB-class.", (s) => {
            s.knock += 8;
            s.moab += 3;
          }],
          ["MOAB Breaker", 3400, "faultline", "+10 vs MOAB-class and briefly stuns them.", (s) => {
            s.moab += 10;
            s.moabStun = 0.25;
          }],
          ["Titan Splitter", 2e4, "spire-lance", "+30 vs MOAB-class, +10 vs Ceramic, +3 damage.", (s) => {
            s.moab += 30;
            s.cer += 10;
            s.dmg += 3;
            s.moabKnock = 8;
          }]
        ]
      ]
    },
    {
      id: "pell",
      fx: "blast",
      name: "Pell",
      role: "Bombardier",
      cost: 525,
      sprite: "pell",
      key: "4",
      foot: 21,
      desc: "Lobs explosive charges. Cannot pop Black or Zebra.",
      base: { kind: "proj", proj: "bomb", range: 150, rate: 1.5, dmg: 1, pierce: 14, speed: 420, dtype: "blast", splash: 40, life: 1 },
      paths: [
        [
          ["Bigger Bombs", 350, "brass-thunder", "Larger blast, +8 pierce.", (s) => {
            s.splash += 12;
            s.pierce += 8;
          }],
          ["Heavy Charges", 650, "heavy-hits", "+1 damage.", (s) => {
            s.dmg += 1;
          }],
          ["Big Boomer", 1100, "last-wager", "+2 damage, huge blast, 40 pierce.", (s) => {
            s.dmg += 2;
            s.splash = 80;
            s.pierce = 40;
          }],
          ["Shockwave Payload", 3800, "faultline", "Explosions stun foes for 1s. +1 damage.", (s) => {
            s.dmg += 1;
            s.stun = 1;
          }],
          ["Groundbreaker", 5e4, "collapsing-firmament", "+5 damage, 130 blast radius, stuns MOAB-class.", (s) => {
            s.dmg += 5;
            s.splash = 130;
            s.pierce = 100;
            s.stun = 2;
            s.moabStun = 0.5;
          }]
        ],
        [
          ["Faster Reload", 250, "swift-feet", "Attacks 25% faster.", (s) => mul(s, "rate", 0.75)],
          ["Missile Launcher", 400, "cometfleet-harpoon", "Fast missiles, +30 range.", (s) => {
            s.speed *= 2;
            s.range += 30;
            mul(s, "rate", 0.85);
            s.proj = "missile";
          }],
          ["MOAB Mauler", 900, "cathedral-breaker", "+15 vs MOAB-class.", (s) => {
            s.moab += 15;
          }],
          ["MOAB Assassin", 3e3, "spire-lance", "+15 vs MOAB-class. Ability: Payload Strike, 750 damage to the strongest MOAB-class.", (s) => {
            s.moab += 15;
            s.abil = { id: "payload", name: "Payload Strike", icon: "spire-lance", cd: 30, type: "strike", dmg: 750 };
          }],
          ["MOAB Eliminator", 25e3, "starfall", "+70 vs MOAB-class. Payload Strike deals 4500 every 10s.", (s) => {
            s.moab += 70;
            s.abil = { id: "payload2", name: "Eliminate", icon: "starfall", cd: 10, type: "strike", dmg: 4500 };
          }]
        ],
        [
          ["Extra Range", 200, "plumb-line", "+28 range.", (s) => {
            s.range += 28;
          }],
          ["Frag Shrapnel", 300, "tide-shards", "Explosions throw 8 sharp fragments.", (s) => {
            s.frag = 8;
          }],
          ["Cluster Charges", 800, "orbit-cinders", "Explosions drop 6 mini bombs.", (s) => {
            s.cluster = 6;
          }],
          ["Recursive Cluster", 2800, "cinder-field", "More, stronger clusters. +1 damage.", (s) => {
            s.cluster = 10;
            s.dmg += 1;
          }],
          ["Firestorm Blitz", 35e3, "sunforged-requiem", "16 clusters, +3 damage, detects Camo, explosions burn.", (s) => {
            s.cluster = 16;
            s.dmg += 3;
            s.camo = true;
            s.burn += 3;
            s.burnDur = 2;
          }]
        ]
      ]
    },
    {
      id: "miren",
      fx: "frost",
      name: "Miren",
      role: "Frostcaller",
      cost: 500,
      sprite: "miren",
      key: "5",
      foot: 19,
      desc: "Freezes nearby foes solid. White and Zebra are immune.",
      base: { kind: "nova", fx: "frost", range: 90, rate: 2.4, dmg: 1, pierce: 40, dtype: "cold", freeze: 1.5 },
      paths: [
        [
          ["Permafrost", 100, "tide-shards", "Thawed foes stay 50% slowed.", (s) => {
            s.slow = 0.5;
            s.slowDur = 2;
          }],
          ["Cold Snap", 350, "clarion-gaze", "Freezes and pops Lead, White and Zebra.", (s) => {
            s.dtype = "coldplus";
            s.freezeLead = true;
          }],
          ["Ice Shards", 1500, "needle-swarm", "Frozen foes shatter into 3 shards when popped. Shards cut through ice.", (s) => {
            s.shards = 3;
          }],
          ["Embrittlement", 2200, "hundred-stars", "Frozen foes take +1 damage from everything. Slows MOABs.", (s) => {
            s.brittle = 1;
            s.moabSlow = 0.6;
            s.camo = true;
          }],
          ["Super Brittle", 28e3, "starglass-rosary", "Frozen foes take +5 damage. +3 damage.", (s) => {
            s.brittle = 5;
            s.dmg += 3;
          }]
        ],
        [
          ["Enhanced Freeze", 225, "swift-feet", "Attacks faster, freezes longer.", (s) => {
            mul(s, "rate", 0.75);
            s.freeze += 0.5;
          }],
          ["Deep Freeze", 350, "ember-aegis", "+1 damage.", (s) => {
            s.dmg += 1;
          }],
          ["Arctic Wind", 2900, "myrrh-veil", "Aura slows every foe in range by 60%. +25 range.", (s) => {
            s.auraSlow = 0.4;
            s.range += 25;
          }],
          ["Snowstorm", 3e3, "tempest-diadem", "Ability: Snowstorm, freezes every foe on screen for 4s.", (s) => {
            s.abil = { id: "snow", name: "Snowstorm", icon: "tempest-diadem", cd: 30, type: "freezeAll", dur: 4, dmg: 1 };
          }],
          ["Absolute Zero", 26e3, "collapsing-firmament", "Ability freezes everything for 10s and slows MOABs.", (s) => {
            s.abil = { id: "azero", name: "Absolute Zero", icon: "collapsing-firmament", cd: 20, type: "freezeAll", dur: 10, dmg: 3 };
            mul(s, "rate", 0.6);
          }]
        ],
        [
          ["Larger Radius", 100, "plumb-line", "+20 range.", (s) => {
            s.range += 20;
          }],
          ["Re-Freeze", 200, "bright-mind", "Detects Camo. Freezes longer.", (s) => {
            s.camo = true;
            s.freeze += 0.4;
          }],
          ["Cryo Lance", 2e3, "spire-lance", "Fires freezing bolts at long range.", (s) => {
            s.kind = "proj";
            s.proj = "ice";
            s.range += 100;
            s.splash = 34;
            s.speed = 520;
            s.pierce = 8;
            s.rate = 0.9;
            s.life = 1.2;
          }],
          ["Icicle Drill", 2e3, "thorn-pike", "+6 vs MOAB-class, slows MOABs.", (s) => {
            s.moab += 6;
            s.moabSlow = 0.6;
            s.dmg += 1;
          }],
          ["Icicle Spire", 3e4, "tempest-diadem", "+3 damage, +20 vs MOAB-class, huge pierce.", (s) => {
            s.dmg += 3;
            s.moab += 20;
            s.pierce += 30;
            s.splash += 20;
            mul(s, "rate", 0.5);
          }]
        ]
      ]
    },
    {
      id: "ismer",
      fx: "flame",
      name: "Ismer",
      role: "Pyromancer",
      cost: 400,
      sprite: "ismer",
      key: "6",
      foot: 19,
      desc: "Casts magic orbs. Cannot pop Purple.",
      base: { kind: "proj", proj: "orb", range: 175, rate: 1.1, dmg: 1, pierce: 3, speed: 450, dtype: "magic", life: 1 },
      paths: [
        [
          ["Guided Orbs", 150, "clarion-gaze", "Orbs seek their target.", (s) => {
            s.seek = true;
          }],
          ["Arcane Blast", 600, "ember-bolt", "+1 damage, faster orbs.", (s) => {
            s.dmg += 1;
            s.speed *= 1.3;
          }],
          ["Arcane Mastery", 1300, "bright-mind", "+1 damage, +4 pierce, much faster, +30 range.", (s) => {
            s.dmg += 1;
            s.pierce += 4;
            mul(s, "rate", 0.55);
            s.range += 30;
          }],
          ["Arcane Spike", 9e3, "spire-lance", "+2 damage, +10 vs MOAB-class.", (s) => {
            s.dmg += 2;
            s.moab += 10;
          }],
          ["Archmage Sovereign", 32e3, "open-eye-sermon", "Three orbs per cast, +4 damage, detects Camo.", (s) => {
            s.dmg += 4;
            s.pierce += 10;
            s.count = 3;
            s.spread = 14;
            s.camo = true;
          }]
        ],
        [
          ["Fireball", 300, "cinder-mantle", "Adds a fireball that explodes every 2.2s.", (s) => {
            s.alts.push({ id: "fireball", every: 2.2, kind: "proj", proj: "fireball", dmg: 1, pierce: 12, splash: 32, dtype: "normal", speed: 420, life: 1.2, burn: 1, burnDur: 1.5 });
          }],
          ["Wall of Embers", 800, "cinder-field", "Drops a wall of fire on the track every 5.5s.", (s) => {
            s.alts.push({ id: "firewall", every: 5.5, kind: "firewall", dmg: 1, dur: 4.5, r: 34 });
          }],
          ["Dragon's Breath", 3e3, "molten-well", "Adds a constant flamethrower.", (s) => {
            s.alts.push({ id: "flame", every: 0.1, kind: "proj", proj: "flame", dmg: 1, pierce: 4, dtype: "normal", speed: 520, life: 0.3, burn: 1, burnDur: 1 });
          }],
          ["Phoenix Rising", 4200, "second-wind", "Ability: Phoenix, a fire bird that blasts foes for 20s.", (s) => {
            s.abil = { id: "phoenix", name: "Phoenix", icon: "second-wind", cd: 60, dur: 20, type: "phoenix", dmg: 3 };
          }],
          ["Eternal Phoenix", 54e3, "sunforged-requiem", "A permanent phoenix. Ability summons a second, stronger one.", (s) => {
            s.permPhoenix = true;
            s.abil = { id: "phoenix2", name: "Lord Phoenix", icon: "sunforged-requiem", cd: 60, dur: 20, type: "phoenix", dmg: 12 };
          }]
        ],
        [
          ["Sight Rune", 300, "open-eye-sermon", "Detects Camo.", (s) => {
            s.camo = true;
          }],
          ["Ember Brands", 400, "ember-pull", "Orbs burn foes.", (s) => {
            s.burn += 1;
            s.burnDur = 3;
          }],
          ["Shimmer", 2e3, "myrrh-veil", "Removes Camo from foes in range.", (s) => {
            s.decamo = true;
          }],
          ["Necrotic Spirits", 2500, "grave-sigil", "Adds two seeking spirits with 20 pierce.", (s) => {
            s.alts.push({ id: "spirit", every: 1.6, kind: "proj", proj: "spirit", count: 2, spread: 40, dmg: 1, pierce: 20, dtype: "normal", speed: 260, life: 3, seek: true });
          }],
          ["Lich Ascendant", 24e3, "waxen-vow", "Hits strip Regrow, Camo and Fortified. +20 vs MOAB-class.", (s) => {
            s.strip = true;
            s.moab += 20;
            s.dmg += 2;
          }]
        ]
      ]
    },
    {
      id: "ondra",
      fx: "spark",
      name: "Ondra",
      role: "Longshot",
      cost: 350,
      sprite: "ondra",
      key: "7",
      foot: 19,
      desc: "Hits anything she can see, anywhere on the map.",
      base: { kind: "hitscan", range: 2e3, rate: 1.6, dmg: 2, pierce: 1, dtype: "sharp" },
      paths: [
        [
          ["Full Metal Rounds", 350, "riven-anvil", "Pops Lead. 4 damage.", (s) => {
            s.dtype = "normal";
            s.dmg = 4;
          }],
          ["Large Calibre", 1300, "brass-thunder", "7 damage.", (s) => {
            s.dmg = 7;
          }],
          ["Deadly Precision", 2500, "critical-ash", "20 damage, +15 vs Ceramic.", (s) => {
            s.dmg = 20;
            s.cer += 15;
          }],
          ["Maim Rounds", 5e3, "faultline", "30 damage. Stuns MOAB-class for 1.5s.", (s) => {
            s.dmg = 30;
            s.moabStun = 1.5;
            s.stun = 1.5;
          }],
          ["Cripple Shot", 27e3, "cathedral-breaker", "60 damage. Hit foes take +5 damage from all sources.", (s) => {
            s.dmg = 60;
            s.cripple = 5;
            s.moabStun = 3;
          }]
        ],
        [
          ["Night Vision", 300, "bright-mind", "Detects Camo.", (s) => {
            s.camo = true;
          }],
          ["Shrapnel Shot", 450, "tide-shards", "Hits spray 5 sharp fragments.", (s) => {
            s.frag = 5;
          }],
          ["Bouncing Bullet", 3200, "chain-spark", "Bullets bounce to 3 more foes. +1 damage.", (s) => {
            s.bounce = 3;
            s.dmg += 1;
          }],
          ["Supply Ops", 7500, "chest", "Bounces 5 times. Ability: Airdrop Cache, gain $1200.", (s) => {
            s.bounce = 5;
            s.abil = { id: "cache", name: "Airdrop Cache", icon: "chest", cd: 60, type: "cash", amt: 1200 };
          }],
          ["Elite Ops", 14e3, "lucky-star", "Fires twice as fast. Ability: Covert Strike, 500 to every MOAB-class.", (s) => {
            mul(s, "rate", 0.5);
            s.abil = { id: "covert", name: "Covert Strike", icon: "lucky-star", cd: 45, type: "moabAll", dmg: 500 };
          }]
        ],
        [
          ["Fast Firing", 400, "swift-feet", "Fires 30% faster.", (s) => mul(s, "rate", 0.7)],
          ["Even Faster Firing", 400, "rapid-fire", "Fires 30% faster again.", (s) => mul(s, "rate", 0.7)],
          ["Semi-Automatic", 3500, "armory-attack-speed", "Fires 3x faster.", (s) => mul(s, "rate", 0.33)],
          ["Full Auto", 4750, "needle-swarm", "Fires 2x faster, +1 damage.", (s) => {
            mul(s, "rate", 0.5);
            s.dmg += 1;
          }],
          ["Elite Defender", 13e3, "last-vow", "Fires faster still, and doubles speed when foes reach the last stretch.", (s) => {
            mul(s, "rate", 0.6);
            s.eliteDef = true;
          }]
        ]
      ]
    },
    {
      id: "wenna",
      fx: "rune",
      name: "Wenna",
      role: "Lanternkeeper",
      cost: 1e3,
      sprite: "wenna",
      key: "8",
      foot: 26,
      desc: "Support. Towers in her light get +15% range.",
      base: { kind: "support", range: 140, support: { range: 1.15 } },
      paths: [
        [
          ["Brighter Lantern", 400, "votive-charge", "+25 light radius.", (s) => {
            s.range += 25;
          }],
          ["Steady Drums", 1500, "bellstroke", "Towers in light attack 15% faster.", (s) => {
            s.support.rate = 0.85;
          }],
          ["Drillmaster", 2500, "armory-experience", "Towers in light get +1 pierce.", (s) => {
            s.support.pierce = 1;
          }],
          ["Lantern Dawn", 6e3, "last-vow", "Towers in light get +1 damage.", (s) => {
            s.support.dmg = 1;
          }],
          ["Sunbearer", 25e3, "sunforged-requiem", "Towers in light get +2 damage and pop every foe type.", (s) => {
            s.support.dmg = 2;
            s.support.allTypes = true;
          }]
        ],
        [
          ["Watchtower Lens", 1800, "open-eye-sermon", "Towers in light detect Camo.", (s) => {
            s.support.camo = true;
          }],
          ["Kindling", 3500, "ember-pull", "Towers in light pop Lead.", (s) => {
            s.support.lead = true;
          }],
          ["Hall of Wardens", 5e3, "sunken-nave", "Upgrades for towers in light cost 15% less.", (s) => {
            s.support.discount = 0.15;
          }],
          ["Call to Arms", 2e4, "vesper-peal", "Ability: Call to Arms, towers in light attack 2x faster for 12s.", (s) => {
            s.abil = { id: "cta", name: "Call to Arms", icon: "vesper-peal", cd: 45, dur: 12, type: "auraRate", mult: 0.5 };
          }],
          ["Homeland Vigil", 4e4, "banked-caldera", "Ability: every tower on the map attacks 2x faster for 20s.", (s) => {
            s.abil = { id: "vigil", name: "Homeland Vigil", icon: "banked-caldera", cd: 60, dur: 20, type: "globalRate", mult: 0.5 };
          }]
        ],
        [
          ["Guild Discount", 500, "armory-gold", "Towers bought in light cost 10% less.", (s) => {
            s.support.buyDiscount = 0.1;
          }],
          ["Trade Charter", 500, "armory-rerolls", "Upgrades in light cost 5% less.", (s) => {
            s.support.discount = Math.max(s.support.discount || 0, 0.05);
          }],
          ["Lantern Town", 1e4, "armory-field-coins", "Pops by towers in light give 50% more cash.", (s) => {
            s.support.popCash = 0.5;
          }],
          ["Market City", 15e3, "armory-pickup", "Earn $1500 at the end of each round.", (s) => {
            s.income = 1500;
          }],
          ["Golden Exchange", 3e4, "lucky-star", "Earn $4000 each round.", (s) => {
            s.income = 4e3;
          }]
        ]
      ]
    },
    {
      id: "twen",
      fx: "coin",
      name: "Twen",
      role: "Coinsmith",
      cost: 1250,
      sprite: "twen",
      key: "9",
      foot: 22,
      desc: "Forges coins every round. 4 coins worth $20 each.",
      base: { kind: "farm", range: 60, coins: 4, coinVal: 20 },
      paths: [
        [
          ["Bigger Purse", 500, "armory-field-coins", "+2 coins per round.", (s) => {
            s.coins += 2;
          }],
          ["Busy Forge", 600, "hearth-nail", "+3 coins per round.", (s) => {
            s.coins += 3;
          }],
          ["Coin Mint", 3e3, "riven-anvil", "Forges ingots worth $70 instead.", (s) => {
            s.coinVal = 70;
            s.coins = Math.max(4, s.coins - 3);
          }],
          ["Royal Mint", 19e3, "banked-caldera", "Ingots worth $300.", (s) => {
            s.coinVal = 300;
          }],
          ["Treasury of Ages", 1e5, "lucky-star", "Ingots worth $1200.", (s) => {
            s.coinVal = 1200;
          }]
        ],
        [
          ["Long-Life Coins", 300, "armory-field-magnet", "Coins worth +$5 and are pulled to you.", (s) => {
            s.coinVal += 5;
            s.magnet = true;
          }],
          ["Valuable Coins", 800, "armory-gold", "Coins worth 25% more.", (s) => {
            s.coinVal = Math.round(s.coinVal * 1.25);
          }],
          ["Ledger Hall", 3650, "chest", "+$200 at the end of each round.", (s) => {
            s.bonus = (s.bonus || 0) + 200;
          }],
          ["Grand Exchange", 7200, "armory-pickup", "Ability: Collect Taxes, gain $2000.", (s) => {
            s.abil = { id: "tax", name: "Collect Taxes", icon: "armory-pickup", cd: 60, type: "cash", amt: 2e3 };
          }],
          ["Gilded Monopoly", 6e4, "starglass-rosary", "+$400 per round. Ability: Monopoly, gain $5000.", (s) => {
            s.bonus = (s.bonus || 0) + 400;
            s.abil = { id: "mono", name: "Monopoly", icon: "starglass-rosary", cd: 60, type: "cash", amt: 5e3 };
          }]
        ],
        [
          ["Market Cart", 250, "armory-pickup", "+$40 each round. Coins collect themselves.", (s) => {
            s.bonus = (s.bonus || 0) + 40;
            s.autoCollect = true;
          }],
          ["Wholesale", 400, "armory-rerolls", "Coins worth 20% more.", (s) => {
            s.coinVal = Math.round(s.coinVal * 1.2);
          }],
          ["Trade Caravan", 2700, "armory-move-speed", "+$300 at the end of each round.", (s) => {
            s.bonus = (s.bonus || 0) + 300;
          }],
          ["Caravan Network", 15e3, "armory-field-turret", "+$800 at the end of each round.", (s) => {
            s.bonus = (s.bonus || 0) + 800;
          }],
          ["Wealth of Nations", 25e3, "hundred-stars", "+$2000 at the end of each round.", (s) => {
            s.bonus = (s.bonus || 0) + 2e3;
          }]
        ]
      ]
    },
    {
      id: "taren",
      name: "Taren",
      role: "Brewmaster",
      cost: 550,
      sprite: "taren",
      key: "z",
      foot: 19,
      fx: "brew",
      desc: "Throws acid potions that pop Lead and burn away layers. Brews power up nearby towers.",
      base: { kind: "proj", proj: "potion", range: 150, rate: 1.6, dmg: 1, pierce: 8, speed: 420, dtype: "normal", splash: 24, burn: 1, burnDur: 2, burnCol: "acid", life: 1 },
      paths: [
        [
          ["Larger Potions", 250, "molten-well", "Bigger splash, +4 pierce.", (s) => {
            s.splash += 8;
            s.pierce += 4;
          }],
          ["Acid Dip", 350, "ember-pull", "Brews a nearby tower every 4s: it pops Lead and deals +1 to MOAB-class for 10s.", (s) => {
            s.alts.push({ id: "brew", every: 4, kind: "brew", dur: 10, lead: true, moab: 1, dmg: 0, pierce: 0, rate: 1, range: 1 });
          }],
          ["Berserker Brew", 1250, "second-wind", "Brews now also give +1 damage, +2 pierce, +10% range and 15% faster attacks for 12s.", (s) => {
            const b = s.alts.find((a) => a.id === "brew");
            Object.assign(b, { every: 3, dur: 12, dmg: 1, pierce: 2, range: 1.1, rate: 0.85 });
          }],
          ["Stronger Stimulant", 3e3, "vital-spark", "Brews give +2 damage, +4 pierce and 25% faster attacks. Brews every 2s.", (s) => {
            const b = s.alts.find((a) => a.id === "brew");
            Object.assign(b, { every: 2, dur: 15, dmg: 2, pierce: 4, rate: 0.75, range: 1.15 });
          }],
          ["Permanent Brew", 6e4, "starglass-rosary", "Brews never wear off. +3 damage, +6 pierce, +1 vs MOAB-class.", (s) => {
            const b = s.alts.find((a) => a.id === "brew");
            Object.assign(b, { every: 1, dur: 1e9, dmg: 3, pierce: 6, rate: 0.7, range: 1.2, moab: 2 });
          }]
        ],
        [
          ["Stronger Acid", 250, "cinder-field", "Acid burns twice as hard and lasts longer.", (s) => {
            s.burn += 1;
            s.burnDur = 3;
          }],
          ["Perishing Potions", 400, "heavy-hits", "+5 vs MOAB-class, +3 vs Ceramic.", (s) => {
            s.moab += 5;
            s.cer += 3;
          }],
          ["Unstable Concoction", 3e3, "last-wager", "Hit MOAB-class carry a concoction. When they pop, it explodes for 60 damage.", (s) => {
            s.unstable = 60;
          }],
          ["Transforming Tonic", 4500, "myrrh-veil", "Ability: Tonic, Taren becomes a monster for 20s: 8x speed, +4 damage.", (s) => {
            s.abil = { id: "tonic", name: "Transforming Tonic", icon: "myrrh-veil", cd: 60, dur: 20, type: "rate", mult: 0.125, dmg: 4 };
          }],
          ["Total Transformation", 45e3, "collapsing-firmament", "Ability: Taren and the 4 closest towers transform for 20s: 6x speed, +6 damage.", (s) => {
            s.unstable = 120;
            s.abil = { id: "ttrans", name: "Total Transformation", icon: "collapsing-firmament", cd: 50, dur: 20, type: "transform", n: 4, mult: 1 / 6, dmg: 6 };
          }]
        ],
        [
          ["Faster Throwing", 300, "swift-feet", "Throws 20% faster.", (s) => mul(s, "rate", 0.8)],
          ["Acid Pool", 400, "tide-shards", "Drops a pool of acid on the track every 3s.", (s) => {
            s.alts.push({ id: "pool", every: 3, kind: "field", fk: "acid", dmg: 1, dur: 6, r: 26, pierce: 14, dtype: "normal" });
          }],
          ["Lead to Gold", 1e3, "armory-gold", "Lead foes popped by Taren pay $50.", (s) => {
            s.leadGold = 50;
            s.camo = true;
          }],
          ["Rubber to Gold", 3e3, "armory-field-coins", "Hit foes turn golden: every layer popped pays +$1 more.", (s) => {
            s.gold = true;
          }],
          ["Bloon Master Alchemist", 6e4, "unending-vigil", "Shrinks any non-MOAB foe it hits down to a Red. +2 damage.", (s) => {
            s.shrink = true;
            s.dmg += 2;
            mul(s, "rate", 0.6);
          }]
        ]
      ]
    },
    {
      id: "syla",
      name: "Syla",
      role: "Shadowblade",
      cost: 400,
      sprite: "syla",
      key: "x",
      foot: 18,
      fx: "shadow",
      desc: "Fast shuriken thrower. Sees Camo from the start.",
      base: { kind: "proj", proj: "shuriken", range: 165, rate: 0.7, dmg: 1, pierce: 2, speed: 720, dtype: "sharp", camo: true, life: 0.7 },
      paths: [
        [
          ["Ninja Discipline", 300, "swift-feet", "Attacks 20% faster, +15 range.", (s) => {
            mul(s, "rate", 0.8);
            s.range += 15;
          }],
          ["Sharp Shurikens", 350, "thorn-pike", "+2 pierce.", (s) => {
            s.pierce += 2;
          }],
          ["Double Shot", 850, "armory-projectiles", "Throws 2 shurikens.", (s) => {
            s.count = 2;
            s.spread = 12;
          }],
          ["Bloonjitsu", 2800, "needle-swarm", "Throws 5 shurikens.", (s) => {
            s.count = 5;
            s.spread = 20;
          }],
          ["Grandmaster", 35e3, "hundred-stars", "8 shurikens, 2x speed, +2 damage. Shurikens cut through ice.", (s) => {
            s.count = 8;
            s.spread = 30;
            mul(s, "rate", 0.5);
            s.dmg += 2;
            s.popFrozen = true;
          }]
        ],
        [
          ["Distraction", 250, "ember-pull", "Hits push foes back.", (s) => {
            s.knock += 7;
          }],
          ["Counter-Espionage", 350, "open-eye-sermon", "Hits strip Camo from foes.", (s) => {
            s.decamoHit = true;
          }],
          ["Shinobi Tactics", 900, "grave-sigil", "Every Shadowblade in range attacks 10% faster (stacks up to 20).", (s) => {
            s.shinobi = true;
          }],
          ["Bloon Sabotage", 5e3, "undertow-covenant", "Ability: Sabotage, every foe moves at half speed for 15s.", (s) => {
            s.abil = { id: "sabo", name: "Sabotage", icon: "undertow-covenant", cd: 60, dur: 15, type: "sabotage", mult: 0.5 };
          }],
          ["Grand Saboteur", 22e3, "waxen-vow", "Sabotage lasts 30s, and MOAB-class arriving during it have 40% less health.", (s) => {
            s.abil = { id: "gsabo", name: "Grand Sabotage", icon: "waxen-vow", cd: 60, dur: 30, type: "sabotage", mult: 0.5, weaken: 0.6 };
          }]
        ],
        [
          ["Seeking Shuriken", 250, "clarion-gaze", "Shurikens seek foes.", (s) => {
            s.seek = true;
          }],
          ["Caltrops", 450, "iron-bark", "Scatters caltrops on the track every 4.4s.", (s) => {
            s.alts.push({ id: "caltrops", every: 4.4, kind: "field", fk: "spikes", dmg: 1, dur: 10, r: 16, pierce: 6, dtype: "sharp" });
          }],
          ["Flash Bomb", 2750, "lucky-star", "Throws a flash bomb every 4s that stuns foes for 1s.", (s) => {
            s.alts.push({ id: "flash", every: 4, kind: "proj", proj: "flash", dmg: 1, pierce: 50, splash: 55, dtype: "blast", stun: 1, speed: 500, life: 1 });
          }],
          ["Sticky Bomb", 5e3, "cinder-mantle", "Every 6s sticks a bomb to the strongest MOAB-class. It blows for 500.", (s) => {
            s.alts.push({ id: "sticky", every: 6, kind: "sticky", dmg: 500, fuse: 3 });
          }],
          ["Master Bomber", 4e4, "starfall", "Sticky bombs every 3s for 1000. Bigger flash bombs.", (s) => {
            s.alts = s.alts.map((a) => a.id === "sticky" ? Object.assign({}, a, { every: 3, dmg: 1e3 }) : a.id === "flash" ? Object.assign({}, a, { every: 2.5, splash: 80, dmg: 3 }) : a);
          }]
        ]
      ]
    },
    {
      id: "joryn",
      name: "Joryn",
      role: "Trapmaker",
      cost: 1e3,
      sprite: "joryn",
      key: "c",
      foot: 20,
      fx: "glaive",
      modes: ["Normal", "Close", "Far", "Smart"],
      desc: "Lays piles of spikes right on the track. Piles clear at the end of each round.",
      base: { kind: "spike", range: 120, rate: 1.75, dmg: 1, pierce: 5, dtype: "sharp", pileLife: 25 },
      paths: [
        [
          ["Bigger Stacks", 600, "iron-bark", "+5 spikes per pile.", (s) => {
            s.pierce += 5;
          }],
          ["White Hot Spikes", 600, "molten-well", "Spikes pop Lead and Frozen foes.", (s) => {
            s.dtype = "normal";
            s.popFrozen = true;
          }],
          ["Spiked Balls", 2300, "heavy-hits", "+1 damage, +3 vs Ceramic.", (s) => {
            s.dmg += 1;
            s.cer += 3;
          }],
          ["Spiked Mines", 9e3, "last-wager", "When a pile runs out it explodes for 10 damage.", (s) => {
            s.mine = { dmg: 10, r: 60 };
          }],
          ["Super Mines", 12e4, "collapsing-firmament", "Piles become plasma mines that blast for 200 and stun MOAB-class.", (s) => {
            s.mine = { dmg: 200, r: 120, stun: 1 };
            s.dmg += 2;
            s.rate *= 1.6;
          }]
        ],
        [
          ["Faster Production", 800, "swift-feet", "Makes piles 20% faster.", (s) => {
            s.rate *= 0.8;
          }],
          ["Even Faster Production", 1100, "rapid-fire", "Makes piles 25% faster.", (s) => {
            s.rate *= 0.75;
          }],
          ["MOAB SHREDR", 4e3, "thorn-pike", "+8 vs MOAB-class.", (s) => {
            s.moab += 8;
          }],
          ["Spike Storm", 5500, "uncounted-needles", "Ability: Spike Storm, carpets the whole track in 120 piles.", (s) => {
            s.abil = { id: "sstorm", name: "Spike Storm", icon: "uncounted-needles", cd: 60, type: "spikeStorm", n: 120 };
          }],
          ["Carpet of Spikes", 4e4, "cinder-field", "Drops a 30-pile Spike Storm every 15s. Ability drops 300 piles.", (s) => {
            s.alts.push({ id: "carpet", every: 15, kind: "storm", n: 30 });
            s.abil = { id: "carpet", name: "Carpet of Spikes", icon: "cinder-field", cd: 40, type: "spikeStorm", n: 300 };
          }]
        ],
        [
          ["Long Reach", 150, "plumb-line", "+40 range. Pick Normal, Close, Far or Smart placement with targeting.", (s) => {
            s.range += 40;
          }],
          ["Smart Spikes", 400, "bright-mind", "+2 spikes per pile, piles land ahead of the leading foe.", (s) => {
            s.pierce += 2;
            s.smart = true;
          }],
          ["Long Life Spikes", 1400, "second-wind", "Piles last twice as long and stay through the end of the round.", (s) => {
            s.pileLife *= 2;
            s.longLife = true;
          }],
          ["Deadly Spikes", 3500, "critical-ash", "+2 damage, +5 vs Ceramic.", (s) => {
            s.dmg += 2;
            s.cer += 5;
          }],
          ["Perma-Spike", 3e4, "unending-vigil", "Huge 40-spike piles that persist across rounds.", (s) => {
            s.pierce += 30;
            s.pileLife = 1e9;
            s.longLife = true;
            s.perma = true;
          }]
        ]
      ]
    },
    {
      id: "adeyo",
      name: "Adeyo",
      role: "Void Sovereign",
      cost: 2500,
      sprite: "adeyo",
      key: "v",
      foot: 22,
      fx: "shadow",
      desc: "Endgame powerhouse. A torrent of void darts, many per second.",
      base: { kind: "proj", proj: "vdart", range: 200, rate: 0.06, dmg: 1, pierce: 1, speed: 950, dtype: "sharp", life: 0.45 },
      paths: [
        [
          ["Laser Blasts", 2500, "chain-spark", "Energy lasers: +1 pierce and cut through ice.", (s) => {
            s.proj = "laser";
            s.dtype = "magic";
            s.popFrozen = true;
            s.pierce += 1;
          }],
          ["Plasma Blasts", 5e3, "litany-coil", "Plasma: +1 damage, +2 pierce, 2x speed.", (s) => {
            s.proj = "plasma";
            s.dmg += 1;
            s.pierce += 2;
            s.rate *= 0.5;
          }],
          ["Sun Avatar", 2e4, "sunforged-requiem", "Three sun beams per shot: +2 damage, 8 pierce, pops every type.", (s) => {
            s.proj = "sunbeam";
            s.count = 3;
            s.spread = 12;
            s.dmg += 2;
            s.pierce = 8;
            s.dtype = "normal";
          }],
          ["Sun Temple", 1e5, "sunken-nave", "5 beams, +5 damage, 20 pierce. Towers in range get +1 damage and +10% range.", (s) => {
            s.count = 5;
            s.spread = 20;
            s.dmg += 5;
            s.pierce = 20;
            s.support = { dmg: 1, range: 1.1 };
          }],
          ["True Sovereign", 5e5, "lucky-star", "7 golden beams, +10 damage, +15 vs MOAB-class. Every tower on the map gets +2 damage.", (s) => {
            s.count = 7;
            s.spread = 28;
            s.dmg += 10;
            s.moab += 15;
            s.support = { dmg: 2, range: 1.15, global: true };
            s.size = 1.4;
          }]
        ],
        [
          ["Super Range", 1e3, "plumb-line", "+50 range, faster darts.", (s) => {
            s.range += 50;
            s.speed *= 1.2;
            s.life *= 1.3;
          }],
          ["Epic Range", 1400, "clarion-gaze", "+60 range, +1 pierce.", (s) => {
            s.range += 60;
            s.pierce += 1;
            s.life *= 1.3;
          }],
          ["Robo-Dualist", 8e3, "armory-field-turret", "Fires two independent streams. Every 15th shot crits for 10.", (s) => {
            s.dual = true;
            s.critEvery = 15;
            s.critDmg = 10;
          }],
          ["Tech Annihilator", 12e3, "cathedral-breaker", "Ability: Annihilate, 2000 damage to every foe near Adeyo.", (s) => {
            s.abil = { id: "annih", name: "Annihilate", icon: "cathedral-breaker", cd: 45, type: "annihilate", dmg: 2e3, r: 260 };
          }],
          ["Anti-Bloon Sovereign", 7e4, "unending-vigil", "+4 damage. Annihilate deals 8000 every 30s.", (s) => {
            s.dmg += 4;
            s.abil = { id: "annih2", name: "Anti-Bloon", icon: "unending-vigil", cd: 30, type: "annihilate", dmg: 8e3, r: 320 };
          }]
        ],
        [
          ["Knockback", 3e3, "heavy-hits", "Darts push foes back and slow MOAB-class.", (s) => {
            s.knock += 6;
            s.moabSlow = 0.8;
          }],
          ["Ultravision", 1200, "open-eye-sermon", "Detects Camo. +30 range.", (s) => {
            s.camo = true;
            s.range += 30;
          }],
          ["Dark Knight", 5500, "grave-sigil", "Pops Purple, +3 vs MOAB-class. Ability: Darkshift, teleports to the front of the wave.", (s) => {
            s.dtype = "normal";
            s.moab += 3;
            s.abil = { id: "dshift", name: "Darkshift", icon: "grave-sigil", cd: 20, type: "darkshift" };
          }],
          ["Dark Champion", 6e4, "sunken-nave", "+2 damage, +6 vs MOAB-class. Darkshift every 8s.", (s) => {
            s.dmg += 2;
            s.moab += 6;
            s.abil = { id: "dshift2", name: "Dark Champion", icon: "sunken-nave", cd: 8, type: "darkshift" };
          }],
          ["Legend of the Night", 24e4, "collapsing-firmament", "A black hole swallows any foe about to leak (30s recharge). +3 damage.", (s) => {
            s.dmg += 3;
            s.blackHole = 30;
          }]
        ]
      ]
    },
    {
      id: "vessa",
      fx: "brew",
      name: "Vessa",
      role: "Mirebinder",
      cost: 275,
      sprite: "vessa",
      key: "b",
      foot: 18,
      desc: "Flings sticky mire that slows foes. Later paths melt crowds and pin blimps in place.",
      base: { kind: "proj", proj: "glob", range: 160, rate: 1, dmg: 0, pierce: 1, speed: 520, dtype: "normal", slow: 0.5, slowDur: 6, glue: true, life: 0.8, hitCol: "#9be05a" },
      paths: [
        [
          ["Soaking Mire", 200, "myrrh-veil", "Mire soaks through every layer, so popped children stay slowed.", (s) => {
            s.soak = true;
          }],
          ["Corrosive Mire", 300, "cinder-field", "Mire eats through foes, popping 1 layer every second.", (s) => {
            s.burn = 1;
            s.burnDur = 6;
            s.burnCol = "acid";
          }],
          ["Dissolver", 2500, "molten-well", "Pops 3 layers per second and strips Regrow.", (s) => {
            s.burn = 3;
            s.stripRegrow = true;
          }],
          ["Liquefier", 5e3, "banked-caldera", "Pops 7 layers per second and attacks faster.", (s) => {
            s.burn = 7;
            s.rate *= 0.75;
          }],
          ["Bloon Solver", 22e3, "collapsing-firmament", "Pops 18 layers per second, melts Ceramics and leaves acid puddles on pops.", (s) => {
            s.burn = 18;
            s.cer += 8;
            s.moab += 4;
            s.popPuddle = 0.25;
            s.rate *= 0.6;
            s.pierce += 2;
          }]
        ],
        [
          ["Bigger Globs", 100, "heavy-hits", "Globs hit 2 foes.", (s) => {
            s.pierce += 1;
          }],
          ["Mire Splatter", 970, "tide-shards", "Globs splatter, slowing 6 foes in an area.", (s) => {
            s.splash = 30;
            s.pierce = 6;
          }],
          ["Mire Hose", 1950, "rapid-fire", "Shoots mire 2.5x as fast.", (s) => {
            s.rate *= 0.4;
          }],
          ["Mire Strike", 3200, "ash-thurible", "Ability: Mire Strike coats every foe on screen. Mired foes take +2 damage from every hit.", (s) => {
            s.abil = { id: "mstrike", name: "Mire Strike", icon: "ash-thurible", cd: 30, type: "mireAll", dur: 0, len: 10, bonus: 2 };
          }],
          ["Mire Storm", 15e3, "uncounted-coals", "Coats the whole screen every 3s. Mired foes turn brittle and take +3 damage. Ability lasts longer.", (s) => {
            s.alts.push({ id: "mstormA", every: 3, kind: "mireAll", len: 4, bonus: 3 });
            s.abil = { id: "mstorm", name: "Mire Storm", icon: "uncounted-coals", cd: 20, type: "mireAll", dur: 0, len: 14, bonus: 3 };
          }]
        ],
        [
          ["Stickier Mire", 120, "iron-bark", "Slow lasts almost twice as long.", (s) => {
            s.slowDur = 11;
          }],
          ["Stronger Slow", 400, "undertow-covenant", "Slows foes by 65%.", (s) => {
            s.slow = 0.65;
          }],
          ["MOAB Mire", 3400, "cometfleet-harpoon", "Mire slows MOAB, BFB, ZOMG and DDT blimps to 55% speed.", (s) => {
            s.moabSlow = 0.55;
            s.pierce += 1;
          }],
          ["Relentless Mire", 3e3, "faultline", "Each pop of a mired foe stuns nearby foes for a moment.", (s) => {
            s.popStun = 0.5;
            s.range += 15;
          }],
          ["Super Mire", 28e3, "waxen-vow", "Mire pins MOAB-class blimps in place for 1.6s, and they crawl at 30% speed after.", (s) => {
            s.moabSlow = 0.3;
            s.moabPin = 1.6;
            s.rate *= 0.8;
            s.camo = true;
          }]
        ]
      ]
    },
    {
      id: "orlan",
      fx: "spark",
      name: "Orlan",
      role: "Stormcaller",
      cost: 425,
      sprite: "orlan",
      key: "n",
      foot: 19,
      desc: "Hurls a spread of 5 thorns. Commands lightning, tornadoes, living brambles and wrath.",
      base: { kind: "proj", proj: "thorn", range: 160, rate: 1.1, dmg: 1, pierce: 1, speed: 620, count: 5, spread: 12, dtype: "sharp", life: 0.42 },
      paths: [
        [
          ["Hard Thorns", 250, "thorn-pike", "Thorns pop Lead and Frozen foes. +1 pierce.", (s) => {
            s.dtype = "normal";
            s.popFrozen = true;
            s.pierce += 1;
          }],
          ["Heart of Thunder", 1e3, "chain-spark", "Calls chain lightning that arcs through 7 foes.", (s) => {
            s.alts.push({ id: "thunder", every: 2.2, kind: "chain", dmg: 1, n: 7 });
          }],
          ["Druid of the Storm", 1650, "tempest-diadem", "Summons tornadoes that blow foes back along the track.", (s) => {
            s.alts.push({ id: "tornado", every: 2.6, proj: "tornado", dmg: 0, pierce: 30, speed: 260, knock: 70, life: 1.6, size: 1.2, dtype: "normal" });
          }],
          ["Ball Lightning", 4500, "vital-spark", "Hurls freezing ball lightning that seeks and shocks foes.", (s) => {
            s.alts.push({ id: "ball", every: 3.2, proj: "orb", dmg: 2, pierce: 40, speed: 240, life: 3, seek: true, freeze: 0.6, dtype: "normal", camo: true });
            s.alts.find((a) => a.id === "thunder").dmg = 3;
          }],
          ["Superstorm", 6e4, "collapsing-firmament", "Giant tornadoes blow back MOABs and DDTs and shred everything inside.", (s) => {
            const t = s.alts.find((a) => a.id === "tornado");
            Object.assign(t, { every: 1.4, dmg: 10, pierce: 120, knock: 150, moabKnock: 90, size: 2.6, life: 2.2, moab: 30 });
            s.alts.find((a) => a.id === "thunder").n = 14;
            s.dmg += 3;
          }]
        ],
        [
          ["Thorn Swarm", 250, "needle-swarm", "Throws 8 thorns per attack.", (s) => {
            s.count = 8;
            s.spread = 10;
          }],
          ["Heart of Oak", 350, "hearth-nail", "Thorns strip Regrow from foes.", (s) => {
            s.stripRegrow = true;
          }],
          ["Druid of the Jungle", 950, "litany-coil", "Vines grab and instantly destroy the strongest non-blimp foe, leaving briars behind.", (s) => {
            s.alts.push({ id: "vine", every: 1.6, kind: "vine", briar: 6, bp: 12 });
          }],
          ["Jungle's Bounty", 5e3, "field-medkit", "Ability: Jungle's Bounty grants $350 and 10 lives.", (s) => {
            s.abil = { id: "bounty", name: "Jungle's Bounty", icon: "field-medkit", cd: 45, type: "bounty", amt: 350, lives: 10 };
            const v = s.alts.find((a) => a.id === "vine");
            v.every = 1.1;
          }],
          ["Spirit of the Forest", 35e3, "endless-litany", "Covers the entire track in permanent bramble vines that damage every foe, strongest near Orlan.", (s) => {
            s.forest = { dmg: 2, near: 12 };
            s.alts.find((a) => a.id === "vine").every = 0.6;
          }]
        ],
        [
          ["Druidic Reach", 100, "plumb-line", "+30 range and +1 pierce.", (s) => {
            s.range += 30;
            s.pierce += 1;
          }],
          ["Heart of Vengeance", 300, "ember-pull", "Attacks faster for every life you have lost, up to double speed.", (s) => {
            s.vengeance = true;
          }],
          ["Druid of Wrath", 600, "brass-thunder", "Attack speed builds up while foes stay in range, up to 2x.", (s) => {
            s.wrath = true;
            s.camo = true;
          }],
          ["Poplust", 2500, "votive-charge", "Each Poplust Stormcaller nearby (up to 5) boosts speed and pierce of all of them.", (s) => {
            s.poplust = true;
            s.dmg += 1;
          }],
          ["Avatar of Wrath", 45e3, "open-eye-sermon", "Massive damage that scales with the total foe strength on screen.", (s) => {
            s.avatar = true;
            s.dmg += 4;
            s.moab += 6;
          }]
        ]
      ]
    },
    {
      id: "halven",
      fx: "spark",
      name: "Halven",
      role: "Corsair",
      cost: 500,
      sprite: "halven",
      key: "m",
      foot: 22,
      waterOnly: true,
      desc: "Water only. A corsair ship that fires bolts from both sides. Place it in ponds and canals.",
      base: { kind: "proj", proj: "bolt", range: 170, rate: 1, dmg: 1, pierce: 4, speed: 700, count: 2, spread: 8, dtype: "sharp", life: 0.5 },
      paths: [
        [
          ["Faster Shooting", 350, "rapid-fire", "Shoots 25% faster.", (s) => mul(s, "rate", 0.75)],
          ["Double Shot", 550, "armory-projectiles", "Fires 4 bolts per volley.", (s) => {
            s.count = 4;
            s.spread = 12;
          }],
          ["Destroyer", 2950, "brass-thunder", "Ultra-fast volleys: shoots 5x faster.", (s) => mul(s, "rate", 0.2)],
          ["Sky Carrier", 7200, "cometfleet-harpoon", "Launches 3 mini-planes that circle the whole map and fire bolts at anything they see.", (s) => {
            s.planes = { n: 3, rate: 0.35, dmg: 2, pierce: 3 };
            s.range += 20;
          }],
          ["Carrier Flagship", 25e3, "hundred-stars", "3 upgraded aces that also fire seeking missiles. Nearby water towers attack 20% faster.", (s) => {
            s.planes = { n: 3, rate: 0.12, dmg: 5, pierce: 6, missile: { every: 1.2, dmg: 12, moab: 20 } };
            s.support = { rate: 0.8, water: true };
            s.dmg += 1;
          }]
        ],
        [
          ["Grape Shot", 500, "tide-shards", "Adds a burst of 5 grapes.", (s) => {
            s.alts.push({ id: "grape", every: 1, proj: "bolt", count: 5, spread: 14, dmg: 1, pierce: 1, speed: 620, life: 0.45, dtype: "sharp" });
          }],
          ["Hot Shot", 500, "molten-well", "Burning grapes pop Lead and Frozen foes.", (s) => {
            const g2 = s.alts.find((a) => a.id === "grape");
            Object.assign(g2, { dtype: "normal", popFrozen: true, burn: 1, burnDur: 3, proj: "fireball" });
          }],
          ["Cannon Ship", 1200, "heavy-hits", "Adds heavy explosive cannonballs.", (s) => {
            s.alts.push({ id: "cannon", every: 1.6, proj: "bomb", dmg: 3, pierce: 25, splash: 45, speed: 560, life: 0.8, dtype: "normal", moab: 4 });
          }],
          ["MOAB Takedown", 6500, "moab-takedown", "Ability: MOAB Takedown harpoons the strongest MOAB or BFB and reels it in for an instant kill and bonus cash.", (s) => {
            s.abil = { id: "takedown", name: "MOAB Takedown", icon: "moab-takedown", cd: 30, type: "harpoon", n: 1, cash: 1 };
            s.moab += 3;
          }],
          ["Pirate Lord", 26e3, "pirate-lord", "Ability: grabs up to 3 blimps at once, ZOMGs and DDTs included, for double cash.", (s) => {
            s.abil = { id: "pirate", name: "Pirate Lord", icon: "pirate-lord", cd: 30, type: "harpoon", n: 3, big: true, cash: 2 };
            s.moab += 8;
            s.dmg += 1;
          }]
        ],
        [
          ["Long Range", 180, "plumb-line", "+60 range.", (s) => {
            s.range += 60;
            s.speed *= 1.2;
          }],
          ["Crow's Nest", 400, "bright-mind", "Detects Camo foes.", (s) => {
            s.camo = true;
            s.range += 15;
          }],
          ["Merchant Vessel", 2300, "chest", "Earns $250 at the end of each round.", (s) => {
            s.bonus = 250;
            s.merchant = true;
          }],
          ["Favored Trades", 5500, "armory-gold", "Earns $550 per round. Towers nearby sell for 10% more.", (s) => {
            s.bonus = 550;
            s.favored = true;
          }],
          ["Trade Empire", 23e3, "starglass-rosary", "Earns $1,000 per round. Every other Merchant Corsair earns 25% more and gets +1 damage and pierce.", (s) => {
            s.bonus = 1e3;
            s.tradeEmpire = true;
            s.dmg += 1;
          }]
        ]
      ]
    },
    {
      id: "depth",
      fx: "spark",
      name: "Depthcaller",
      role: "Submarine",
      cost: 325,
      sprite: "orrin",
      key: "l",
      foot: 20,
      waterOnly: true,
      desc: "Water only. A submarine that fires homing darts. Can strike anywhere other towers can see.",
      base: { kind: "proj", proj: "bolt", range: 150, rate: 0.75, dmg: 1, pierce: 2, speed: 700, seek: true, dtype: "sharp", life: 0.7 },
      paths: [
        [
          ["Longer Range", 130, "plumb-line", "+40 range.", (s) => {
            s.range += 40;
          }],
          ["Advanced Intel", 500, "clarion-gaze", "Can shoot any foe inside another tower's range anywhere on the map.", (s) => {
            s.intel = true;
            s.life = 2.6;
            s.speed = 820;
          }],
          ["Submerge and Support", 700, "undertow-covenant", "Submerges and strips Camo from foes in range.", (s) => {
            s.decamo = true;
            s.camo = true;
          }],
          ["Bloontonium Reactor", 2500, "vital-spark", "A damaging water-ring pulse. Water tower abilities recharge 15% faster.", (s) => {
            s.reactor = true;
            s.alts.push({ id: "reactor", every: 0.5, kind: "nova", r: 120, dmg: 2, pierce: 60 });
          }],
          ["Energizer", 22e3, "votive-charge", "Every ability on the map recharges 20% faster and heroes gain 50% more XP.", (s) => {
            s.energizer = true;
            s.alts.find((a) => a.id === "reactor").dmg = 6;
            s.dmg += 1;
          }]
        ],
        [
          ["Barbed Darts", 300, "thorn-pike", "+2 pierce.", (s) => {
            s.pierce += 2;
          }],
          ["Heat-tipped Darts", 400, "molten-well", "Pops Lead and Frozen foes. +1 damage.", (s) => {
            s.dtype = "normal";
            s.popFrozen = true;
            s.dmg += 1;
          }],
          ["Ballistic Missile", 1300, "cometfleet-harpoon", "Adds global-range homing explosive missiles.", (s) => {
            s.alts.push({ id: "bmis", every: 1.5, kind: "gmissile", proj: "bomb", dmg: 4, pierce: 20, splash: 45, speed: 600, life: 3.5, seek: true, dtype: "normal", moab: 6, camo: true });
          }],
          ["First Strike Capability", 13e3, "first-strike", "Ability: First Strike launches a 10,000 damage nuclear missile at the strongest blimp or Boss.", (s) => {
            s.abil = { id: "fstrike", name: "First Strike", icon: "first-strike", cd: 45, type: "nuke", dmg: 1e4, r: 120 };
            s.alts.find((a) => a.id === "bmis").dmg = 10;
          }],
          ["Pre-Emptive Strike", 32e3, "brass-thunder", "Fires a 750 damage missile at every MOAB-class blimp the instant it spawns.", (s) => {
            s.preempt = 750;
          }]
        ],
        [
          ["Twin Guns", 450, "armory-projectiles", "Fires 2 darts.", (s) => {
            s.count = 2;
            s.spread = 8;
          }],
          ["Airburst Darts", 1e3, "tide-shards", "Darts burst into 3 on impact.", (s) => {
            s.frag = 3;
          }],
          ["Triple Guns", 1100, "rapid-fire", "Fires 3 darts, 20% faster.", (s) => {
            s.count = 3;
            s.spread = 10;
            mul(s, "rate", 0.8);
          }],
          ["Armor Piercing Darts", 3e3, "spire-lance", "+1 damage, +8 vs MOAB-class.", (s) => {
            s.dmg += 1;
            s.moab += 8;
          }],
          ["Sub Commander", 25e3, "unending-vigil", "Doubles damage and adds +4 pierce for every Depthcaller nearby, itself included.", (s) => {
            s.subCmd = true;
            s.dmg += 2;
          }]
        ]
      ]
    },
    {
      id: "sky",
      fx: "spark",
      name: "Skywing",
      role: "Aircraft",
      cost: 800,
      sprite: "rhedan",
      key: "k",
      foot: 20,
      pad: true,
      modes: ["Circle", "Figure-8", "Wing-Chase"],
      desc: "Launches an aircraft from its airfield that flies over the map firing darts. Pick a flight path in the inspector: Circle, Figure-8 or Wing-Chase.",
      base: { kind: "ace", proj: "jav", range: 170, rate: 0.55, dmg: 1, pierce: 5, speed: 720, dtype: "sharp", life: 0.5, count: 1, ring: 0 },
      paths: [
        [
          ["Rapid Fire", 650, "rapid-fire", "Shoots 30% faster.", (s) => {
            s.rate *= 0.7;
          }],
          ["Lots More Darts", 650, "armory-projectiles", "Fires a radial ring of 12 darts.", (s) => {
            s.ring = 12;
          }],
          ["Fighter Plane", 4200, "cometfleet-harpoon", "Adds seeking anti-MOAB missiles.", (s) => {
            s.alts.push({ id: "fmis", kind: "acemis", every: 1, n: 2, dmg: 18, moab: 20 });
          }],
          ["Operation: Dart Storm", 18e3, "needle-swarm", "A 16-dart radial volley, twice as often.", (s) => {
            s.ring = 16;
            s.rate *= 0.5;
            s.dtype = "normal";
          }],
          ["Sky Shredder", 3e4, "starfall", "A rapid 32-dart storm and heavy anti-MOAB missiles.", (s) => {
            s.ring = 32;
            s.rate *= 0.6;
            s.dmg += 2;
            const m = s.alts.find((a) => a.id === "fmis");
            Object.assign(m, { every: 0.5, n: 4, dmg: 60, moab: 60 });
          }]
        ],
        [
          ["Exploding Pineapple", 200, "molten-well", "Drops an exploding pineapple every 2 seconds.", (s) => {
            s.alts.push({ id: "pine", kind: "pine", every: 2, dmg: 3, splash: 60, pierce: 30 });
          }],
          ["Spy Plane", 350, "clarion-gaze", "Detects Camo foes.", (s) => {
            s.camo = true;
          }],
          ["Bomber Ace", 1100, "heavy-hits", "Drops bomb salvos whenever it flies over the track.", (s) => {
            s.alts.push({ id: "bomber", kind: "bombrun", every: 1.1, n: 3, dmg: 4, splash: 55, pierce: 30, moab: 4 });
          }],
          ["Ground Zero", 14e3, "ground-zero", "Ability: Ground Zero drops a 1,200 damage bomb on the whole screen.", (s) => {
            s.abil = { id: "gz", name: "Ground Zero", icon: "ground-zero", cd: 60, type: "gz", dmg: 1200 };
            s.alts.find((a) => a.id === "bomber").dmg = 10;
          }],
          ["Tsar Bomba", 35e3, "tsar-bomba", "Ability: Tsar Bomba deals 4,000 damage to the whole screen and stuns surviving blimps for 8 seconds.", (s) => {
            s.abil = { id: "tsar", name: "Tsar Bomba", icon: "tsar-bomba", cd: 60, type: "gz", dmg: 4e3, stun: 8 };
            s.alts.find((a) => a.id === "bomber").dmg = 30;
          }]
        ],
        [
          ["Sharper Darts", 450, "thorn-pike", "+3 pierce.", (s) => {
            s.pierce += 3;
          }],
          ["Centered Path", 300, "plumb-line", "Flies 25% faster with +20 range.", (s) => {
            s.aceSpd = 1.25;
            s.range += 20;
          }],
          ["Neva-Miss Targeting", 2200, "clarion-gaze", "Darts strongly home in on foes and never miss.", (s) => {
            s.seek = true;
            s.hom = 22;
            s.range += 40;
            s.life = 0.9;
          }],
          ["Spectre", 24e3, "brass-thunder", "Rapid alternating homing darts and explosive bombs.", (s) => {
            s.rate *= 0.35;
            s.count = 2;
            s.spread = 8;
            s.dtype = "normal";
            s.dmg += 1;
            s.alts.push({ id: "spbomb", kind: "aceshot", every: 0.25, proj: "bomb", dmg: 4, splash: 45, pierce: 20, moab: 4, count: 1, speed: 600, life: 0.9 });
          }],
          ["Flying Fortress", 9e4, "unending-vigil", "Triple streams of homing darts and triple streams of bombs.", (s) => {
            s.count = 3;
            s.spread = 12;
            s.dmg += 3;
            s.rate *= 0.8;
            s.moab += 4;
            Object.assign(s.alts.find((a) => a.id === "spbomb"), { count: 3, dmg: 10, every: 0.2 });
          }]
        ]
      ]
    },
    {
      id: "iron",
      fx: "spark",
      name: "Ironclad",
      role: "Gun Turret",
      cost: 850,
      sprite: "drosk",
      key: "j",
      foot: 20,
      gun: true,
      modes: ["Follow Cursor", "Lock Target", "Auto-Target"],
      desc: "A heavy rotating gun turret with unlimited range. Aims at your pointer, at a locked point, or (with B.A.D.S.) auto-aims. Tab switches aiming mode.",
      base: { kind: "gun", proj: "jav", range: 2e3, rate: 0.2, dmg: 1, pierce: 1, speed: 950, dtype: "sharp", life: 0.9, count: 1, spread: 10, swivel: 4, barrels: 1 },
      paths: [
        [
          ["Focused Firing", 300, "plumb-line", "Much tighter spread.", (s) => {
            s.spread = 3;
          }],
          ["Laser Shock", 900, "chain-spark", "Foes hit take +1 damage from follow-up hits for 1 second.", (s) => {
            s.shock = 1;
          }],
          ["Laser Cannon", 3e3, "orbital-lance", "Fires piercing violet energy bolts.", (s) => {
            s.proj = "laser";
            s.dtype = "energy";
            s.pierce += 3;
            s.dmg += 1;
            s.speed = 1200;
          }],
          ["Plasma Accelerator", 12e3, "votive-charge", "A continuous plasma beam to the aim point that deals rapid damage.", (s) => {
            s.beam = { dmg: 3, w: 12, len: "aim", col: "#c58cff", proj: "plasma", pierce: 40 };
            s.beamOnly = true;
          }],
          ["Ray of Doom", 58e3, "sunforged-requiem", "A colossal crimson laser across the whole screen that vaporizes every foe on the line.", (s) => {
            s.beam = { dmg: 12, w: 24, len: 2e3, col: "#ff2a3a", proj: "ray", pierce: 9999 };
            s.beamOnly = true;
            s.moab += 6;
          }]
        ],
        [
          ["Faster Barrel Spin", 900, "rapid-fire", "Fires 25% faster.", (s) => {
            s.rate *= 0.75;
          }],
          ["Powerful Darts", 1100, "thorn-pike", "+2 pierce and faster darts.", (s) => {
            s.pierce += 2;
            s.speed *= 1.3;
          }],
          ["Hydra Rocket Pods", 3200, "cometfleet-harpoon", "Adds explosive rockets that pop Lead.", (s) => {
            s.alts.push({ id: "hydra", kind: "rocket", every: 0.7, count: 2, dmg: 2, splash: 40, pierce: 15, moab: 2 });
          }],
          ["Rocket Storm", 7500, "dread-barrage", "Ability: Rocket Storm sprays a cone of 44 explosive rockets.", (s) => {
            s.abil = { id: "rstorm", name: "Rocket Storm", icon: "rocket-storm", cd: 30, type: "rstorm", n: 44, dmg: 6 };
            s.alts.find((a) => a.id === "hydra").count = 3;
          }],
          ["M.A.D.", 45e3, "moab-takedown", "MOAB Assured Destroyer: huge anti-blimp mega-rockets.", (s) => {
            s.alts.push({ id: "mad", kind: "mad", every: 1.2, dmg: 20, moab: 600, splash: 70, pierce: 30 });
            s.abil.n = 60;
          }]
        ],
        [
          ["Faster Swivel", 300, "plumb-line", "Turns twice as fast.", (s) => {
            s.swivel = 9;
          }],
          ["Buckshot", 1200, "tide-shards", "Fires a 6-pellet shotgun blast that knocks foes back.", (s) => {
            s.count = 6;
            s.spread = 22;
            s.dmg += 1;
            s.knock = 8;
            s.rate *= 1.2;
          }],
          ["Rapid Shot", 2200, "armory-projectiles", "Fires 30% faster and pops Lead.", (s) => {
            s.rate *= 0.7;
            s.dtype = "normal";
          }],
          ["Bloon Area Denial System", 21e3, "unending-vigil", "B.A.D.S.: 4 barrels and the Auto-Target aiming mode.", (s) => {
            s.barrels = 4;
            s.autoAim = true;
            s.camo = true;
            s.swivel = 14;
          }],
          ["Bloon Exclusion Zone", 52e3, "brass-thunder", "B.E.Z.: 6 barrels of relentless auto-aiming, knockback hail.", (s) => {
            s.barrels = 6;
            s.knock = 14;
            s.dmg += 2;
            s.rate *= 0.6;
            s.moab += 4;
          }]
        ]
      ]
    },
    {
      id: "forge",
      fx: "spark",
      name: "Forgehand",
      role: "Engineer",
      cost: 400,
      sprite: "tovik",
      key: "h",
      foot: 20,
      desc: "Fires nails and builds gadgets: sentry turrets, cleansing foam, tower overclocks and bloon traps.",
      base: { kind: "proj", proj: "jav", range: 150, rate: 0.7, dmg: 1, pierce: 3, speed: 700, dtype: "sharp", life: 0.5 },
      paths: [
        [
          ["Sentry Gun", 500, "armory-projectiles", "Builds small sentry turrets nearby that shoot foes.", (s) => {
            s.sentry = { every: 7, life: 20, kinds: ["basic"], max: 3 };
          }],
          ["Faster Engineering", 400, "rapid-fire", "Builds sentries much more often.", (s) => {
            s.sentry.every = 4.5;
          }],
          ["Sprockets", 600, "overclock-core", "Forgehand and his sentries attack faster.", (s) => {
            s.rate *= 0.8;
            s.sentry.fast = 0.65;
          }],
          ["Sentry Expert", 2500, "riven-anvil", "Builds Elemental Sentries: Crushing, Boom, Cold and Energy.", (s) => {
            s.sentry.kinds = ["crush", "boom", "cold", "energy"];
            s.sentry.max = 4;
          }],
          ["Sentry Champion", 3e4, "votive-charge", "Rapid Plasma Sentries that explode for heavy damage when they expire.", (s) => {
            Object.assign(s.sentry, { kinds: ["plasma"], every: 1.5, life: 10, max: 6 });
          }]
        ],
        [
          ["Larger Service Area", 250, "plumb-line", "+40 range.", (s) => {
            s.range += 40;
          }],
          ["Deconstruction", 350, "heavy-hits", "+2 damage to MOAB-class and +1 to Ceramics and Fortified.", (s) => {
            s.moab += 2;
            s.cer += 1;
          }],
          ["Cleansing Foam", 800, "tide-shards", "Sprays foam onto the track that strips Camo and Regrow and pops Lead.", (s) => {
            s.alts.push({ id: "foam", kind: "foam", every: 2.2, dmg: 1, r: 34, dur: 6 });
          }],
          ["Overclock", 13e3, "overclock-core", "Ability: Overclock makes the strongest friendly tower attack 66% faster for 30 seconds.", (s) => {
            s.abil = { id: "eoc", name: "Overclock", icon: "overclock-core", cd: 45, type: "eoc", dur: 30, mult: 1.66 };
          }],
          ["Ultraboost", 6e4, "ultraboost", "Each Overclock also gives a permanent +4% attack speed stack, up to 10.", (s) => {
            Object.assign(s.abil, { name: "Ultraboost", icon: "ultraboost", ultra: true, cd: 35 });
          }]
        ],
        [
          ["Oversize Nails", 450, "thorn-pike", "+1 damage and +5 pierce.", (s) => {
            s.dmg += 1;
            s.pierce += 5;
          }],
          ["Pin", 300, "iron-bark", "Nails briefly pin regular foes in place.", (s) => {
            s.stun = 0.5;
          }],
          ["Double Gun", 1e3, "rapid-fire", "Fires 2 nails, 20% faster.", (s) => {
            s.count = 2;
            s.spread = 8;
            s.rate *= 0.8;
          }],
          ["Bloon Trap", 3200, "chest", "Drops a trap on the track that swallows up to 500 RBE of foes, then bursts into cash.", (s) => {
            s.alts.push({ id: "trap", kind: "btrap", every: 3, cap: 500, cash: 1, big: false });
          }],
          ["XXXL Trap", 48e3, "xxxl-trap", "A colossal trap that swallows MOABs, BFBs, ZOMGs and DDTs whole for big cash.", (s) => {
            Object.assign(s.alts.find((a) => a.id === "trap"), { cap: 12e3, cash: 1.5, big: true, every: 2 });
          }]
        ]
      ]
    },
    {
      id: "heli",
      fx: "spark",
      name: "Windrider",
      role: "Heli-Pilot",
      cost: 1600,
      sprite: "ruen",
      key: "g",
      foot: 20,
      heli: true,
      modes: ["Pursuit", "Follow Cursor", "Lock In Place"],
      desc: "Flies a rotor helicopter from a helipad anywhere on the map. Pursuit chases the lead foes, Follow Cursor tracks your pointer and Lock In Place hovers where you set it. Tab switches flight mode.",
      base: { kind: "heli", proj: "jav", range: 190, rate: 0.6, dmg: 1, pierce: 3, speed: 760, dtype: "sharp", life: 0.55, count: 2, spread: 8, hspd: 240 },
      paths: [
        [
          ["Quad Darts", 800, "armory-projectiles", "Fires 4 darts at a time.", (s) => {
            s.count = 4;
          }],
          ["Pursuit Boost", 500, "rapid-fire", "Flies 50% faster and tracks targets more tightly.", (s) => {
            s.hspd *= 1.5;
            s.track = 1;
          }],
          ["Razor Rotors", 1750, "greatsword-slash", "Spinning rotor blades pop foes directly beneath the helicopter, including Lead.", (s) => {
            s.rotor = { dmg: 2, r: 46, every: 0.2 };
          }],
          ["Apache Dartship", 19600, "dread-barrage", "Rapid darts, a machine gun and explosive rockets.", (s) => {
            s.rate *= 0.6;
            s.dmg += 1;
            s.dtype = "normal";
            s.alts.push({ id: "mg", kind: "hshot", every: 0.07, proj: "bullet", dmg: 2, pierce: 2, speed: 1100, life: 0.5 });
            s.alts.push({ id: "rk", kind: "hshot", every: 0.8, proj: "missile", dmg: 4, pierce: 20, splash: 45, moab: 4, speed: 650, life: 1.2, count: 2 });
          }],
          ["Apache Prime", 45e3, "orbital-lance", "A massive plasma-laser cannon and heavy homing rockets.", (s) => {
            s.dmg += 2;
            s.moab += 4;
            s.alts.push({ id: "pl", kind: "hshot", every: 0.25, proj: "laser", dmg: 12, pierce: 12, moab: 20, speed: 1300, life: 0.6, laser: 1 });
            Object.assign(s.alts.find((a) => a.id === "rk"), { every: 0.5, dmg: 15, moab: 30, splash: 60, count: 3, seek: 1 });
          }]
        ],
        [
          ["Bigger Jets", 300, "plumb-line", "Flies 25% faster and +20 range.", (s) => {
            s.hspd *= 1.25;
            s.range += 20;
          }],
          ["IFR", 600, "clarion-gaze", "Can detect and shoot Camo foes.", (s) => {
            s.camo = true;
          }],
          ["Downdraft", 3e3, "tide-shards", "Rotor wash blows regular foes back along the track.", (s) => {
            s.downdraft = { every: 1.1, r: 80, push: 70 };
          }],
          ["Support Chinook", 12e3, "chest", "Ability: Supply Drop gives $1,800 and 10 lives (no income in CHIMPS).", (s) => {
            s.abil = { id: "chinook", name: "Supply Drop", icon: "supply-drop", cd: 60, type: "chinook", amt: 1800, lives: 10 };
          }],
          ["Special Poperations", 3e4, "brass-thunder", "Supply Drop gives $3,200 and lands a Marine Gunner on the map for 30 seconds.", (s) => {
            Object.assign(s.abil, { name: "Special Poperations", icon: "special-poperations", amt: 3200, marine: 30, cd: 50 });
          }]
        ],
        [
          ["Faster Darts", 250, "thorn-pike", "Darts fly faster and +1 pierce.", (s) => {
            s.speed *= 1.3;
            s.pierce += 1;
          }],
          ["Faster Firing", 350, "rapid-fire", "Fires 30% faster.", (s) => {
            s.rate *= 0.7;
          }],
          ["MOAB Shove", 3e3, "heavy-hits", "Pushes MOAB, BFB and ZOMG blimps back along the track and slows them.", (s) => {
            s.shove = { r: 110, push: 50, slow: 0.3 };
          }],
          ["Comanche Defense", 8500, "needle-swarm", "Calls in 3 mini-helis for 15 seconds whenever foes pass halfway down the track.", (s) => {
            s.minis = { n: 3, dur: 15, cd: 25 };
          }],
          ["Comanche Commander", 35e3, "unending-vigil", "Three permanent mini-helis escort the main chopper.", (s) => {
            s.minis = { n: 3, perm: true };
            s.rate *= 0.8;
            s.dmg += 1;
          }]
        ]
      ]
    },
    {
      id: "mortar",
      fx: "spark",
      name: "Siegeborn",
      role: "Mortar",
      cost: 750,
      sprite: "talvek",
      key: "f",
      foot: 20,
      mortar: true,
      modes: ["Target Reticle"],
      desc: "Lobs high-arcing artillery shells anywhere on the map. Shells land at a target reticle: press Set Target (or Tab), then click any spot.",
      base: { kind: "mortar", range: 2e3, rate: 1.6, dmg: 1, pierce: 14, splash: 42, dtype: "blast", acc: 34, camo: true },
      paths: [
        [
          ["Bigger Blast", 300, "heavy-hits", "+14 blast radius and +4 pierce.", (s) => {
            s.splash += 14;
            s.pierce += 4;
          }],
          ["Bloon Buster", 500, "thorn-pike", "+2 damage per shell.", (s) => {
            s.dmg += 2;
          }],
          ["Shell Shock", 900, "chain-spark", "Blasts stun regular foes for 0.6 seconds.", (s) => {
            s.stun = 0.6;
          }],
          ["The Big One", 11e3, "dread-barrage", "A massive blast radius and heavy Ceramic damage.", (s) => {
            s.splash += 40;
            s.pierce += 20;
            s.dmg += 2;
            s.cer += 6;
            s.moab += 4;
          }],
          ["The Biggest One", 4e4, "sunforged-requiem", "A colossal shockwave crater that stuns Ceramics and MOAB-class blimps.", (s) => {
            s.splash += 60;
            s.pierce += 60;
            s.dmg += 8;
            s.cer += 10;
            s.moab += 20;
            s.stun = 1;
            s.moabStun = 0.8;
            s.nuke = true;
          }]
        ],
        [
          ["Faster Reload", 300, "rapid-fire", "Reloads 20% faster.", (s) => {
            s.rate *= 0.8;
          }],
          ["Rapid Reload", 500, "rapid-fire", "Reloads 25% faster.", (s) => {
            s.rate *= 0.75;
          }],
          ["Heavy Shells", 900, "iron-bark", "Shells pop Lead and Black and deal +2 to Ceramic, Fortified and stunned foes.", (s) => {
            s.dtype = "normal";
            s.cer += 2;
            s.vsStun = (s.vsStun || 0) + 2;
            s.fortDmg = 2;
          }],
          ["Artillery Battery", 7e3, "brass-thunder", "Fires 3 times as fast.", (s) => {
            s.rate /= 3;
          }],
          ["Pop and Awe", 28e3, "starfall", "Ability: Pop and Awe rains stunning shells across the whole map for 8 seconds. Passive: +4 damage to stunned foes.", (s) => {
            s.vsStun = (s.vsStun || 0) + 4;
            s.abil = { id: "popawe", name: "Pop and Awe", icon: "pop-and-awe", cd: 50, type: "popawe", dur: 8, every: 0.06, dmg: 6, r: 60, stun: 0.8, moabStun: 0.3 };
          }]
        ],
        [
          ["Increased Accuracy", 200, "plumb-line", "Shells land much closer to the reticle.", (s) => {
            s.acc = 10;
          }],
          ["Burny Stuff", 500, "orbit-cinders", "Shells set foes on fire.", (s) => {
            s.burn = 1;
            s.burnDur = 3;
          }],
          ["Signal Flare", 550, "clarion-gaze", "Blasts strip Camo from every foe they hit.", (s) => {
            s.decamoHit = true;
          }],
          ["Shattering Shells", 11e3, "tide-shards", "Blasts strip Fortified armor from Ceramics, Lead and MOAB-class blimps, halving their remaining HP.", (s) => {
            s.shatter = true;
            s.moab += 2;
          }],
          ["Blooncineration", 32e3, "votive-charge", "Leaves a roaring Wall of Fire at the reticle that shreds blimps and strips Fortified.", (s) => {
            s.burn = 4;
            s.cin = true;
            s.alts.push({ id: "cin", kind: "cinder", every: 1.2, r: 64, dur: 4, dps: 30, moab: 90 });
          }]
        ]
      ]
    },
    {
      id: "warden",
      fx: "rune",
      name: "Wildwarden",
      role: "Beast Handler",
      cost: 650,
      sprite: "osha",
      key: "d",
      foot: 19,
      beast: true,
      desc: "Strikes nearby foes with a spirit staff. Every path summons a Companion Beast that fights on the map: Sky beasts carry foes backward, Sea beasts chomp blimps and Land beasts crush crowds.",
      base: { kind: "proj", proj: "spirit", range: 125, rate: 0.95, dmg: 1, pierce: 2, speed: 700, life: 0.32, dtype: "normal" },
      paths: [
        [
          ["Hawk", 250, "swift-feet", "Summons a Hawk that dives at foes.", (s) => {
            s.sky = 1;
          }],
          ["Horned Owl", 600, "open-eye-sermon", "A Horned Owl that strikes harder and sees Camo.", (s) => {
            s.sky = 2;
            s.camo = true;
          }],
          ["Golden Eagle", 2600, "gilded-sovereign", "Swoops onto foes and carries them backward along the track.", (s) => {
            s.sky = 3;
          }],
          ["Giant Condor", 9500, "tempest-diadem", "Picks up MOABs and BFBs and carries them backward.", (s) => {
            s.sky = 4;
          }],
          ["Sky Sovereign Roc", 42e3, "sovereign-tempest", "A massive winged titan that swoops down to knock back and shred ZOMGs and DDTs.", (s) => {
            s.sky = 5;
          }]
        ],
        [
          ["Barracuda", 300, "tide-shards", "Summons a Barracuda that bites foes.", (s) => {
            s.sea = 1;
          }],
          ["Great White", 700, "undertow-covenant", "A Great White with a stronger bite.", (s) => {
            s.sea = 2;
          }],
          ["Orca", 3e3, "colossal-hook", "Leaps out of the water with massive single-target chomp bursts.", (s) => {
            s.sea = 3;
          }],
          ["Abyssal Thrasher", 11e3, "sunken-nave", "Drags MOABs and BFBs under for huge damage.", (s) => {
            s.sea = 4;
            s.camo = true;
          }],
          ["Megalodon", 48e3, "abyssal-leviathan", "A colossal apex chomp with huge splash that can one-bite weakened ZOMGs and BADs.", (s) => {
            s.sea = 5;
          }]
        ],
        [
          ["Velociraptor", 280, "thorn-pike", "Summons a Velociraptor that slashes groups of foes.", (s) => {
            s.land = 1;
          }],
          ["Adasaurus", 650, "heavy-hits", "A faster, stronger raptor.", (s) => {
            s.land = 2;
          }],
          ["T-Rex", 3400, "faultline", "Massive area chomps. Ability: Primal Stomp stuns and crushes foes in a huge radius.", (s) => {
            s.land = 3;
            s.abil = { id: "stomp", name: "Primal Stomp", icon: "primal-stomp", cd: 40, type: "stomp", r: 230, dmg: 40, moab: 400, stun: 2, moabStun: 1 };
          }],
          ["Giganotosaurus", 38e3, "ground-zero", "Huge rapid area crushes. Ability upgrades to a screen-shaking Mega Stomp.", (s) => {
            s.land = 4;
            s.abil = { id: "stomp", name: "Mega Stomp", icon: "primal-stomp", cd: 35, type: "stomp", r: 420, dmg: 300, moab: 4e3, stun: 3, moabStun: 1.6, big: true };
          }],
          ["Primal Titan", 6e4, "riven-anvil", "The Giganotosaurus reaches apex size with even bigger crushes.", (s) => {
            s.land = 5;
            s.abil = { id: "stomp", name: "Mega Stomp", icon: "primal-stomp", cd: 30, type: "stomp", r: 460, dmg: 500, moab: 7e3, stun: 3, moabStun: 1.8, big: true };
          }]
        ]
      ]
    }
  ];
  for (const d of schemaDefs()) {
    const st = d.data && d.data.status && String(d.data.status).startsWith("existing:") ? String(d.data.status).slice(9) : d.id;
    const i = TOWERS.findIndex((x) => x.id === d.id || x.id === st);
    if (i >= 0) {
      const o = TOWERS[i];
      d.key = o.key;
      d.foot = d.data.foot || o.foot;
      if (!d.data.fx) d.fx = o.fx;
      if (o.id !== d.id) d.legacyId = o.id;
      TOWERS[i] = d;
    } else TOWERS.push(d);
  }
  var HEROES = [
    {
      id: "corvin",
      name: "Corvin",
      role: "Gunslinger Hero",
      cost: 600,
      sprite: "corvin",
      key: "0",
      foot: 20,
      hero: true,
      fx: "spark",
      desc: "Quick-draw pistols that pop every type. Abilities: Quickdraw (Lv 3), Dead-Eye Volley (Lv 10).",
      base: { kind: "proj", proj: "bullet", range: 170, rate: 0.6, dmg: 1, pierce: 2, speed: 900, dtype: "normal", life: 0.4 },
      perks: ["Twin pistols", "Attacks 10% faster", "Ability: Quickdraw", "+1 pierce", "Detects Camo", "+1 damage", "+20 range", "Fires 2 bullets", "+3 vs MOAB-class", "Ability: Dead-Eye Volley", "Attacks 15% faster", "+2 pierce", "+1 damage", "+5 vs MOAB-class", "Attacks 15% faster", "Fires 3 bullets", "+2 damage", "+10 vs MOAB-class", "Attacks 20% faster", "Dead-Eye deals 6000, +3 damage"],
      lv(s, lvl) {
        if (lvl >= 2) s.rate *= 0.9;
        if (lvl >= 4) s.pierce += 1;
        if (lvl >= 5) s.camo = true;
        if (lvl >= 6) s.dmg += 1;
        if (lvl >= 7) s.range += 20;
        if (lvl >= 8) {
          s.count = 2;
          s.spread = 8;
        }
        if (lvl >= 9) s.moab += 3;
        if (lvl >= 11) s.rate *= 0.85;
        if (lvl >= 12) s.pierce += 2;
        if (lvl >= 13) s.dmg += 1;
        if (lvl >= 14) s.moab += 5;
        if (lvl >= 15) s.rate *= 0.85;
        if (lvl >= 16) s.count = 3;
        if (lvl >= 17) s.dmg += 2;
        if (lvl >= 18) s.moab += 10;
        if (lvl >= 19) s.rate *= 0.8;
        if (lvl >= 20) {
          s.dmg += 3;
          s.pierce += 4;
        }
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "quick", name: "Quickdraw", icon: "brass-thunder", cd: 50, dur: 8, type: "rate", mult: 0.33 });
        if (lvl >= 10) s.abils.push({ id: "deadeye", name: "Dead-Eye Volley", icon: "critical-ash", cd: 60, type: "strike", dmg: lvl >= 20 ? 6e3 : 2e3 });
      }
    },
    {
      id: "aurel",
      name: "Aurel",
      role: "Paladin Hero",
      cost: 750,
      sprite: "aurel",
      key: "0",
      foot: 21,
      hero: true,
      fx: "rune",
      desc: "Sweeping blade strikes around him. Abilities: Rally Banner (Lv 3), Judgement (Lv 10).",
      base: { kind: "nova", fx: "slash", range: 75, rate: 0.9, dmg: 1, pierce: 6, dtype: "normal" },
      perks: ["Sweeping strikes", "+2 pierce", "Ability: Rally Banner", "Attacks 15% faster", "+1 damage", "Detects Camo", "+15 range", "+4 vs MOAB-class", "+4 pierce", "Ability: Judgement", "+1 damage", "Attacks 15% faster", "Strikes stun for 0.4s", "+8 vs MOAB-class", "+20 range", "+2 damage", "Rally Banner lasts 15s", "+15 vs MOAB-class", "Attacks 25% faster", "Judgement deals 5000, +3 damage"],
      lv(s, lvl) {
        if (lvl >= 2) s.pierce += 2;
        if (lvl >= 4) s.rate *= 0.85;
        if (lvl >= 5) s.dmg += 1;
        if (lvl >= 6) s.camo = true;
        if (lvl >= 7) s.range += 15;
        if (lvl >= 8) s.moab += 4;
        if (lvl >= 9) s.pierce += 4;
        if (lvl >= 11) s.dmg += 1;
        if (lvl >= 12) s.rate *= 0.85;
        if (lvl >= 13) s.stun = 0.4;
        if (lvl >= 14) s.moab += 8;
        if (lvl >= 15) s.range += 20;
        if (lvl >= 16) s.dmg += 2;
        if (lvl >= 18) s.moab += 15;
        if (lvl >= 19) s.rate *= 0.75;
        if (lvl >= 20) s.dmg += 3;
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "rally", name: "Rally Banner", icon: "vesper-peal", cd: 45, dur: lvl >= 17 ? 15 : 10, type: "zoneRate", r: 220, mult: 0.5 });
        if (lvl >= 10) s.abils.push({ id: "judge", name: "Judgement", icon: "sunforged-requiem", cd: 60, type: "smite", dmg: lvl >= 20 ? 5e3 : 1500, all: 20 });
      }
    },
    {
      id: "ilsabet",
      name: "Ilsabet",
      role: "Verdant Witch Hero",
      cost: 700,
      sprite: "ilsabet",
      key: "0",
      foot: 19,
      hero: true,
      fx: "frost",
      desc: "Chain lightning that arcs between foes. Abilities: Briar Snare (Lv 3), Verdant Storm (Lv 10).",
      base: { kind: "proj", proj: "arc", range: 180, rate: 1, dmg: 1, pierce: 4, speed: 650, dtype: "normal", bounce: 3, life: 0.8 },
      perks: ["Chain lightning", "+1 bounce", "Ability: Briar Snare", "Attacks 15% faster", "Detects Camo", "+1 damage", "+2 bounces", "+20 range", "+3 pierce", "Ability: Verdant Storm", "+1 damage", "Attacks 15% faster", "+5 vs MOAB-class", "+3 bounces", "+2 damage", "Fires 2 bolts", "Briar Snare lasts 4s", "+10 vs MOAB-class", "Attacks 25% faster", "Verdant Storm hits 300 foes for 120"],
      lv(s, lvl) {
        if (lvl >= 2) s.bounce += 1;
        if (lvl >= 4) s.rate *= 0.85;
        if (lvl >= 5) s.camo = true;
        if (lvl >= 6) s.dmg += 1;
        if (lvl >= 7) s.bounce += 2;
        if (lvl >= 8) s.range += 20;
        if (lvl >= 9) s.pierce += 3;
        if (lvl >= 11) s.dmg += 1;
        if (lvl >= 12) s.rate *= 0.85;
        if (lvl >= 13) s.moab += 5;
        if (lvl >= 14) s.bounce += 3;
        if (lvl >= 15) s.dmg += 2;
        if (lvl >= 16) {
          s.count = 2;
          s.spread = 14;
        }
        if (lvl >= 18) s.moab += 10;
        if (lvl >= 19) s.rate *= 0.75;
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "snare", name: "Briar Snare", icon: "iron-bark", cd: 40, type: "stunAll", dur: lvl >= 17 ? 4 : 2 });
        if (lvl >= 10) s.abils.push({ id: "vstorm", name: "Verdant Storm", icon: "tempest-diadem", cd: 60, type: "rain", dmg: lvl >= 20 ? 120 : 40, n: lvl >= 20 ? 300 : 150 });
      }
    },
    {
      id: "edran",
      name: "Edran",
      role: "Tactician Hero",
      cost: 750,
      sprite: "edran",
      key: "0",
      foot: 19,
      hero: true,
      fx: "coin",
      desc: "Orbiting arcane drones and bonus cash every round. Lv 8 gives every tower Camo detection. Abilities: Overclock (Lv 3), Siphon Surge (Lv 10).",
      base: { kind: "proj", proj: "laser", range: 180, rate: 0.7, dmg: 1, pierce: 2, speed: 900, dtype: "normal", life: 0.4, drones: 1, income: 30 },
      perks: ["Arcane drone, +$30 each round", "Attacks 10% faster", "Ability: Overclock", "+1 pierce, +$15 income per level", "Second drone", "+1 damage", "+25 range", "Global Camo detection for every tower", "+3 vs MOAB-class", "Ability: Siphon Surge", "Attacks 15% faster", "Third drone", "+1 damage", "+2 pierce", "Attacks 15% faster", "+6 vs MOAB-class", "+2 damage", "Attacks 15% faster", "+30 range", "+$200 bonus income each round"],
      lv(s, lvl) {
        s.income = 15 + lvl * 15 + (lvl >= 20 ? 200 : 0);
        if (lvl >= 2) s.rate *= 0.9;
        if (lvl >= 4) s.pierce += 1;
        if (lvl >= 5) s.drones = 2;
        if (lvl >= 6) s.dmg += 1;
        if (lvl >= 7) s.range += 25;
        if (lvl >= 8) {
          s.camo = true;
          s.support = { camo: true, global: true };
        }
        if (lvl >= 9) s.moab += 3;
        if (lvl >= 11) s.rate *= 0.85;
        if (lvl >= 12) s.drones = 3;
        if (lvl >= 13) s.dmg += 1;
        if (lvl >= 14) s.pierce += 2;
        if (lvl >= 15) s.rate *= 0.85;
        if (lvl >= 16) s.moab += 6;
        if (lvl >= 17) s.dmg += 2;
        if (lvl >= 18) s.rate *= 0.85;
        if (lvl >= 19) s.range += 30;
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "overclk", name: "Overclock", icon: "overclock-core", cd: 45, type: "overclock", dur: 10 });
        if (lvl >= 10) s.abils.push({ id: "siphon", name: "Siphon Surge", icon: "siphon-surge", cd: 60, type: "siphon", dur: 12 });
      }
    },
    {
      id: "selka",
      name: "Selka",
      role: "Water Admiral Hero",
      cost: 800,
      sprite: "selka",
      key: "0",
      foot: 19,
      hero: true,
      fx: "spark",
      amphibious: true,
      desc: "Amphibious: place her on land or water. Revolver shots and floating naval mines, and she speeds up water towers. Abilities: Naval Tactics (Lv 3), Mega Mine (Lv 10).",
      base: { kind: "proj", proj: "bullet", range: 175, rate: 0.55, dmg: 1, pierce: 2, speed: 950, dtype: "normal", life: 0.4 },
      perks: ["Revolver and naval mines", "Attacks 10% faster", "Ability: Naval Tactics", "Water towers attack 10% faster", "+1 pierce", "Detects Camo", "Up to 8 mines", "+1 damage", "Mines deal 20", "Ability: Mega Mine", "Attacks 15% faster", "+3 vs MOAB-class", "Bigger mine blasts that stun", "+2 pierce", "Mines every 1.8s", "+2 damage", "Mines deal 60", "+8 vs MOAB-class", "Attacks 20% faster", "Mega Mine deals 30,000"],
      lv(s, lvl) {
        s.alts = [{ id: "nmine", every: lvl >= 15 ? 1.8 : 3, kind: "nmine", max: lvl >= 7 ? 8 : 5, mine: { dmg: lvl >= 17 ? 60 : lvl >= 9 ? 20 : 6, r: lvl >= 13 ? 80 : 55, stun: lvl >= 13 ? 0.4 : 0 } }];
        if (lvl >= 2) s.rate *= 0.9;
        if (lvl >= 4) s.support = { rate: 0.9, water: true, global: true };
        if (lvl >= 5) s.pierce += 1;
        if (lvl >= 6) s.camo = true;
        if (lvl >= 8) s.dmg += 1;
        if (lvl >= 11) s.rate *= 0.85;
        if (lvl >= 12) s.moab += 3;
        if (lvl >= 14) s.pierce += 2;
        if (lvl >= 16) s.dmg += 2;
        if (lvl >= 18) s.moab += 8;
        if (lvl >= 19) s.rate *= 0.8;
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "naval", name: "Naval Tactics", icon: "naval-tactics", cd: 40, type: "naval", dur: 10, r: 260 });
        if (lvl >= 10) s.abils.push({ id: "mmine", name: "Mega Mine", icon: "mega-mine", cd: 50, type: "megamine", dmg: lvl >= 20 ? 3e4 : 8e3, r: 220, stun: 2.5 });
      }
    },
    {
      id: "vyrra",
      name: "Vyrra",
      role: "Twin-Blade Hero",
      cost: 650,
      sprite: "maera",
      key: "0",
      foot: 19,
      hero: true,
      fx: "glaive",
      desc: "Short range, blistering twin-blade slashes and built-in Camo sight. Deals extra damage to stunned, slowed and MOAB-class foes as she levels. Abilities: Leaping Sword (Lv 3), Sword Charge (Lv 10).",
      base: { kind: "nova", fx: "slash", range: 62, rate: 0.2, dmg: 1, pierce: 4, dtype: "normal", camo: true },
      perks: ["Twin blades and Camo sight", "Attacks 10% faster", "Ability: Leaping Sword", "+1 damage to stunned, slowed or frozen", "+2 pierce", "+2 vs MOAB-class", "+10 range", "+1 damage", "+3 damage to stunned, slowed or frozen", "Ability: Sword Charge", "Attacks 15% faster", "+6 vs MOAB-class", "+3 pierce", "+1 damage", "Attacks 15% faster", "+6 damage to stunned, slowed or frozen", "Blade storm lasts 6s", "+15 vs MOAB-class", "Attacks 20% faster", "Sword Charge deals 6000, +3 damage"],
      lv(s, lvl) {
        if (lvl >= 2) s.rate *= 0.9;
        if (lvl >= 4) s.vsStun = 1;
        if (lvl >= 5) s.pierce += 2;
        if (lvl >= 6) s.moab += 2;
        if (lvl >= 7) s.range += 10;
        if (lvl >= 8) s.dmg += 1;
        if (lvl >= 9) s.vsStun = 3;
        if (lvl >= 11) s.rate *= 0.85;
        if (lvl >= 12) s.moab += 6;
        if (lvl >= 13) s.pierce += 3;
        if (lvl >= 14) s.dmg += 1;
        if (lvl >= 15) s.rate *= 0.85;
        if (lvl >= 16) s.vsStun = 6;
        if (lvl >= 18) s.moab += 15;
        if (lvl >= 19) s.rate *= 0.8;
        if (lvl >= 20) s.dmg += 3;
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "leap", name: "Leaping Sword", icon: "leaping-sword", cd: 35, type: "leap", dmg: lvl >= 20 ? 1500 : 400, r: 90, storm: lvl >= 17 ? 6 : 4, sdmg: lvl >= 20 ? 40 : 10 });
        if (lvl >= 10) s.abils.push({ id: "charge", name: "Sword Charge", icon: "sword-charge", cd: 55, type: "charge", dmg: lvl >= 20 ? 6e3 : 1500, all: lvl >= 20 ? 60 : 20 });
      }
    },
    {
      id: "solenne",
      name: "Solenne",
      role: "Solar / Lunar Hero",
      cost: 800,
      sprite: "thael",
      key: "0",
      foot: 19,
      hero: true,
      fx: "glaive",
      stance: true,
      modes: ["Solar Form", "Lunar Form"],
      desc: "Switches between Solar Form (long-range piercing sun-lances that burn and pop Lead) and Lunar Form (rapid homing frost-moons that slow and strip Camo). Tab switches stance. Abilities: Eclipse Shift (Lv 3), Supernova Convergence (Lv 10).",
      base: { kind: "proj", proj: "laser", range: 250, rate: 0.85, dmg: 2, pierce: 6, speed: 1e3, dtype: "normal", life: 0.6, burn: 1, burnDur: 2 },
      perks: ["Solar and Lunar stances", "Attacks 10% faster", "Ability: Eclipse Shift", "+2 pierce", "+1 damage", "+15 range", "+3 vs MOAB-class", "Attacks 12% faster, stronger Lunar slow", "+1 damage", "Ability: Supernova Convergence", "+3 pierce", "+8 vs MOAB-class", "Attacks 15% faster", "+2 damage", "+20 range", "+15 vs MOAB-class", "Attacks 15% faster", "+3 damage", "+5 pierce", "Eclipse Shift 1500 damage, Supernova triples"],
      lv(s, lvl, t) {
        if (t && t.stance === 1) Object.assign(s, { proj: "ice", range: 175, rate: 0.28, dmg: 1, pierce: 3, speed: 760, dtype: "cold", seek: true, hom: 10, slow: 0.45, slowDur: 1.2, camo: true, decamoHit: true, burn: 0, burnDur: 0 });
        if (lvl >= 2) s.rate *= 0.9;
        if (lvl >= 4) s.pierce += 2;
        if (lvl >= 5) s.dmg += 1;
        if (lvl >= 6) s.range += 15;
        if (lvl >= 7) s.moab += 3;
        if (lvl >= 8) {
          s.rate *= 0.88;
          if (s.slow) s.slow = 0.6;
        }
        if (lvl >= 9) s.dmg += 1;
        if (lvl >= 11) s.pierce += 3;
        if (lvl >= 12) s.moab += 8;
        if (lvl >= 13) s.rate *= 0.85;
        if (lvl >= 14) s.dmg += 2;
        if (lvl >= 15) s.range += 20;
        if (lvl >= 16) s.moab += 15;
        if (lvl >= 17) s.rate *= 0.85;
        if (lvl >= 18) s.dmg += 3;
        if (lvl >= 19) s.pierce += 5;
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "eclipse", name: "Eclipse Shift", icon: "eclipse-shift", cd: 30, type: "eclipse", dmg: lvl >= 20 ? 1500 : lvl >= 10 ? 400 : 120, r: 170, dur: 8 });
        if (lvl >= 10) s.abils.push({ id: "supernova", name: "Supernova Convergence", icon: "supernova", cd: 60, type: "supernova", dur: 10, dmg: lvl >= 20 ? 120 : 40, moab: lvl >= 20 ? 360 : 120 });
      }
    },
    {
      id: "oryn",
      name: "Oryn",
      role: "Totem Summoner Hero",
      cost: 750,
      sprite: "qorin",
      key: "0",
      foot: 19,
      hero: true,
      fx: "rune",
      totems: true,
      desc: "Plants up to 3 glowing Spirit Totems beside the track: Storm Totems zap foes, Frost Totems slow them and Valor Totems give nearby towers +1 damage and +2 pierce. Abilities: Spirit Surge (Lv 3), Ancestral Convergence (Lv 10).",
      base: { kind: "proj", proj: "orb", range: 220, rate: 0.9, dmg: 1, pierce: 3, speed: 760, life: 0.5, dtype: "normal", totemN: 1, totemDmg: 2 },
      perks: ["Storm Totem", "Attacks 10% faster", "Ability: Spirit Surge", "Frost Totem (2 totems)", "+1 damage", "+20 range", "Valor Totem (3 totems)", "Totems zap harder", "+2 pierce", "Ability: Ancestral Convergence", "Attacks 12% faster", "Totems zap harder", "+2 damage", "+20 range", "Guardian hits harder", "Totems zap harder", "Attacks 15% faster", "+3 damage", "+4 pierce", "Spirit Surge and Guardian maxed"],
      lv(s, lvl) {
        s.totemN = lvl >= 7 ? 3 : lvl >= 4 ? 2 : 1;
        s.totemDmg = 2 + (lvl >= 8 ? 3 : 0) + (lvl >= 12 ? 6 : 0) + (lvl >= 16 ? 12 : 0);
        if (lvl >= 2) s.rate *= 0.9;
        if (lvl >= 5) s.dmg += 1;
        if (lvl >= 6) s.range += 20;
        if (lvl >= 9) s.pierce += 2;
        if (lvl >= 11) s.rate *= 0.88;
        if (lvl >= 13) s.dmg += 2;
        if (lvl >= 14) s.range += 20;
        if (lvl >= 17) s.rate *= 0.85;
        if (lvl >= 18) s.dmg += 3;
        if (lvl >= 19) s.pierce += 4;
        s.abils = [];
        if (lvl >= 3) s.abils.push({ id: "surge", name: "Spirit Surge", icon: "spirit-surge", cd: 35, type: "surge", dur: 8 });
        if (lvl >= 10) s.abils.push({ id: "ancestral", name: "Ancestral Convergence", icon: "ancestral-convergence", cd: 60, type: "guardian", speed: 170, dmg: lvl >= 20 ? 60 : lvl >= 15 ? 25 : 10, moab: lvl >= 20 ? 1200 : lvl >= 15 ? 450 : 160 });
      }
    }
  ];
  var HERO = HEROES[0];
  var HERO_XP = (lvl) => Math.round(180 * Math.pow(lvl, 1.6));
  var heroLevelCost = (t) => Math.max(50, Math.round((HERO_XP(t.lvl) - t.xp) * 0.9 / 5) * 5);
  var ALL = TOWERS.concat(HEROES);
  var PARAGONS = {
    kaed: { name: "Apex Javelineer", cost: 18e4, icon: "starfall", desc: "Triple plasma-bolt volleys that bounce off the map edges and shred blimps. Ability: Apex Volley.", stats: (s) => Object.assign(s, { kind: "proj", proj: "plasma", range: 320, rate: 0.14, dmg: 14, pierce: 45, speed: 1150, count: 3, spread: 10, dtype: "normal", camo: true, life: 1.6, edgeBounce: 3, bounce: 2, moab: 30, cer: 14, size: 1.6, abil: { id: "apex", name: "Apex Volley", icon: "armory-banish", cd: 30, dur: 8, type: "rate", mult: 0.3 } }) },
    nessa: { name: "Glaive Dominus", cost: 24e4, icon: "chain-spark", desc: "A permanent storm of orbiting glaives, rapid ricochet bolts, and a heavy glaive that knocks blimps back.", stats: (s) => Object.assign(s, { kind: "proj", proj: "bolt", range: 270, rate: 0.07, dmg: 10, pierce: 30, speed: 900, dtype: "normal", camo: true, bounce: 10, life: 1.3, cer: 10, moab: 12, size: 1.4, orbit: { n: 6, r: 80, dmg: 25 }, alts: [{ id: "mglaive", every: 1.2, proj: "blade", dmg: 120, pierce: 30, speed: 700, moabKnock: 10, knock: 14, life: 1, size: 3, moab: 300 }] }) },
    syla: { name: "Ascended Shadow", cost: 28e4, icon: "grave-sigil", desc: "Permanent global Sabotage, a seeking shuriken storm, sticky blimp bombs, and Camo sight for every tower.", stats: (s) => Object.assign(s, { kind: "proj", proj: "shuriken", range: 250, rate: 0.05, dmg: 9, pierce: 10, speed: 900, count: 4, spread: 14, seek: true, camo: true, dtype: "normal", life: 1, moab: 10, permSab: 0.65, support: { camo: true, global: true }, alts: [{ id: "psticky", every: 0.7, kind: "sticky", fuse: 1, dmg: 3e3 }] }) },
    kerrig: { name: "Crucible of Blades", cost: 3e5, icon: "sunforged-requiem", desc: "A blazing 360-degree inferno ring and a maelstrom of blades. Ability: Mega Meteor.", stats: (s) => Object.assign(s, { kind: "ring", proj: "blade", range: 200, rate: 0.09, dmg: 10, pierce: 18, speed: 620, count: 32, dtype: "normal", camo: true, life: 0.45, burn: 20, burnDur: 3, moab: 15, cer: 8, size: 1.3, alts: [{ id: "inferno", every: 0.3, kind: "nova", r: 170, dmg: 30, pierce: 200 }], abil: { id: "meteor", name: "Mega Meteor", icon: "prayer-knot", cd: 25, type: "meteor", dmg: 25e3, r: 180 } }) },
    pell: { name: "Dreadnought Artillery", cost: 22e4, icon: "dread-barrage", desc: "Massive triple cluster shells that stun and shred blimps. Ability: Carpet Barrage rains explosions across the whole track.", stats: (s) => Object.assign(s, { kind: "proj", proj: "bomb", range: 300, rate: 0.22, dmg: 30, pierce: 60, speed: 720, count: 3, spread: 14, dtype: "normal", camo: true, splash: 70, cluster: 8, life: 1.2, size: 2, moab: 40, stun: 0.3, moabStun: 0.4, abil: { id: "carpetB", name: "Carpet Barrage", icon: "dread-barrage", cd: 30, type: "carpet", n: 40, dmg: 900, r: 60 } }) },
    ondra: { name: "Orbital Marksman", cost: 26e4, icon: "orbital-lance", desc: "A global hyper-speed railgun that melts blimps and throws bouncing shrapnel. Ability: Orbital Strike blasts every blimp and drops a supply crate.", stats: (s) => Object.assign(s, { kind: "hitscan", range: 2e3, rate: 0.05, dmg: 60, pierce: 1, dtype: "normal", camo: true, moab: 200, frag: 6, bounce: 4, rail: true, abil: { id: "orbital", name: "Orbital Strike", icon: "orbital-lance", cd: 35, type: "orbital", dmg: 3e4, crate: 2500 } }) },
    ismer: { name: "Magus Eternal", cost: 28e4, icon: "solar-cataclysm", desc: "Two permanent golden phoenixes, relentless meteor salvos and fire walls on the track. Ability: Solar Cataclysm.", stats: (s) => Object.assign(s, { kind: "proj", proj: "fireball", range: 300, rate: 0.08, dmg: 25, pierce: 20, speed: 800, dtype: "normal", camo: true, splash: 30, burn: 30, burnDur: 3, life: 1, moab: 20, phx: 2, phxDmg: 60, alts: [{ id: "meteors", every: 1.2, kind: "meteor", n: 5, dmg: 400, r: 60 }, { id: "pwall", every: 2, kind: "firewall", r: 42, dmg: 30, dur: 4 }], abil: { id: "solar", name: "Solar Cataclysm", icon: "solar-cataclysm", cd: 40, type: "smite", dmg: 4e4, all: 9999 } }) },
    joryn: { name: "Iron Bastion", cost: 24e4, icon: "bastion-storm", desc: "Blankets nearby track in explosive Super-Mines and fires an automatic Bastion Storm every 12 seconds. Ability: Bastion Barrage.", stats: (s) => Object.assign(s, { kind: "spike", range: 200, rate: 0.08, dmg: 8, pierce: 40, dtype: "normal", camo: true, popFrozen: true, moab: 20, cer: 10, pileLife: 30, longLife: true, mine: { dmg: 2e3, r: 90, stun: 0.6 }, alts: [{ id: "bstorm", every: 12, kind: "storm", n: 60 }], abil: { id: "bastion", name: "Bastion Barrage", icon: "bastion-storm", cd: 40, type: "spikeStorm", n: 400 } }) },
    miren: { name: "Absolute Frostweaver", cost: 2e5, icon: "absolute-frostweaver", desc: "A permanent sub-zero aura that freezes everything nearby and even chills BADs. Frozen foes shatter for triple damage. Ability: Ice Age.", stats: (s) => Object.assign(s, { kind: "nova", fx: "frost", range: 240, rate: 0.3, dmg: 12, pierce: 500, dtype: "normal", freeze: 1.4, freezeLead: true, popFrozen: true, camo: true, moab: 40, cer: 20, shatter: 3, frostAura: true, moabSlow: 0.5, alts: [], abil: { id: "iceage", name: "Ice Age", icon: "ice-age", cd: 40, type: "iceAge", dur: 10, dmg: 500 } }) },
    vessa: { name: "Primordial Mire", cost: 21e4, icon: "primordial-mire", desc: "A global corrosive mire that melts Ceramics and blimps and leaves every foe brittle for +4 damage. Ability: Mire Cataclysm locks the whole track down.", stats: (s) => Object.assign(s, { kind: "proj", proj: "glob", range: 2e3, rate: 0.1, dmg: 6, pierce: 20, speed: 900, life: 2, dtype: "normal", camo: true, splash: 45, slow: 0.6, slowDur: 4, moabSlow: 0.5, burn: 60, burnDur: 5, burnCol: "acid", cer: 30, moab: 40, soak: true, stripRegrow: true, seek: true, alts: [{ id: "pmire", every: 2, kind: "mireAll", len: 4, bonus: 4 }], abil: { id: "mcata", name: "Mire Cataclysm", icon: "mire-cataclysm", cd: 45, type: "cataclysm", dur: 6, len: 15, bonus: 8, dmg: 800 } }) },
    orlan: { name: "Tempest Sovereign", cost: 23e4, icon: "tempest-sovereign", desc: "Permanent map-wide bramble vines, chained superstorms that hurl blimps back, and Avatar of Wrath damage that grows with the threat. Ability: Sovereign Tempest.", stats: (s) => Object.assign(s, { kind: "proj", proj: "thorn", range: 300, rate: 0.1, dmg: 14, pierce: 10, speed: 800, count: 12, spread: 10, life: 0.6, dtype: "normal", camo: true, popFrozen: true, moab: 25, cer: 12, stripRegrow: true, wrath: true, avatar: true, forest: { dmg: 20, near: 80 }, alts: [{ id: "sthunder", every: 0.7, kind: "chain", dmg: 60, n: 30 }, { id: "sstorm", every: 1, proj: "tornado", dmg: 40, pierce: 300, speed: 280, knock: 160, moabKnock: 60, life: 2.4, size: 3, dtype: "normal", moab: 80, camo: true }], abil: { id: "stemp", name: "Sovereign Tempest", icon: "sovereign-tempest", cd: 40, type: "rain", dmg: 5e3, n: 500 } }) },
    adeyo: { name: "True Astral Sovereign", cost: 4e5, icon: "astral-sovereign", desc: "The ultimate Paragon. Triple golden-void sunbeams, a global Darkshift to the front of every wave, a black hole that swallows leaks, and +3 damage for every tower. Ability: Supernova.", stats: (s) => Object.assign(s, { kind: "proj", proj: "sunbeam", range: 460, rate: 0.035, dmg: 40, pierce: 45, speed: 1300, count: 3, spread: 9, life: 0.8, dtype: "normal", camo: true, popFrozen: true, moab: 120, cer: 30, size: 1.8, blackHole: 4, support: { dmg: 3, range: 1.15, global: true }, alts: [{ id: "gshift", every: 6, kind: "gshift" }], abil: { id: "snova", name: "Supernova", icon: "supernova", cd: 50, type: "supernova", dmg: 2e5, all: 99999 } }) },
    taren: { name: "Grand Alchemist", cost: 22e4, icon: "grand-alchemist", desc: "A permanent map-wide God-Brew: every tower gets +3 damage, +4 pierce, 25% faster attacks and pops Lead and Frozen. Rapid acid-gold flasks. Ability: Transmute Beam shrinks every non-Boss blimp to a Red.", stats: (s) => Object.assign(s, { kind: "proj", proj: "potion", range: 280, rate: 0.08, dmg: 20, pierce: 30, speed: 700, count: 3, spread: 14, dtype: "normal", camo: true, splash: 50, burn: 40, burnDur: 3, burnCol: "acid", life: 1, moab: 30, cer: 20, support: { global: true, dmg: 3, pierce: 4, rate: 0.8, lead: true, popFrozen: true }, alts: [], abil: { id: "tbeam", name: "Transmute Beam", icon: "transmute-beam", cd: 50, type: "transmute" } }) },
    wenna: { name: "Citadel Beacon", cost: 25e4, icon: "citadel-beacon", desc: "A global beacon: every tower attacks 30% faster with 25% more range and Camo sight, and every ability recharges 20% faster. Fires radiant pulse waves. Ability: Beacon Overdrive.", stats: (s) => Object.assign(s, { kind: "nova", fx: "rune", range: 260, rate: 0.6, dmg: 25, pierce: 300, dtype: "normal", camo: true, moab: 40, cer: 20, support: { global: true, rate: 0.77, range: 1.25, camo: true }, alts: [], abil: { id: "bover", name: "Beacon Overdrive", icon: "beacon-overdrive", cd: 45, type: "overdrive", dur: 10 } }) },
    twen: { name: "Gilded Sovereign", cost: 23e4, icon: "gilded-sovereign", desc: "Collects every coin on screen, drops golden cash crates all round, pays $5,000 at the end of each round and fires golden coin volleys. Ability: Golden Bailout.", stats: (s) => Object.assign(s, { kind: "proj", proj: "bullet", range: 260, rate: 0.07, dmg: 15, pierce: 6, speed: 900, count: 5, spread: 24, life: 0.6, dtype: "normal", camo: true, moab: 30, magnetAll: true, bonus: 5e3, alts: [{ id: "gcrate", every: 3.5, kind: "gcrate", val: 1500 }], abil: { id: "bail", name: "Golden Bailout", icon: "golden-bailout", cd: 60, type: "bailout", cash: 15e3, lives: 50 } }) },
    halven: { name: "Navarch of the Seas", cost: 26e4, icon: "navarch", desc: "6 flagship jets with darts and missiles, automatic grappling hooks that reel in MOABs, BFBs and ZOMGs, and a buff for every water tower. Ability: Colossal Hook can even reel in a BAD.", stats: (s) => Object.assign(s, { kind: "proj", proj: "bolt", range: 300, rate: 0.05, dmg: 12, pierce: 10, speed: 900, count: 4, spread: 12, life: 0.6, dtype: "normal", camo: true, moab: 40, planes: { n: 6, rate: 0.06, dmg: 20, pierce: 8, missile: { every: 0.6, dmg: 150, moab: 300 } }, support: { rate: 0.7, water: true, global: true, dmg: 2 }, alts: [{ id: "ahook", every: 3, start: 0.6, kind: "autohook", n: 1 }], abil: { id: "chook", name: "Colossal Hook", icon: "colossal-hook", cd: 45, type: "colossal" } }) },
    depth: { name: "Abyssal Leviathan", cost: 27e4, icon: "abyssal-leviathan", desc: "Every ability on the map recharges 30% faster and heroes gain 75% more XP. Rapid armor-piercing homing torpedoes and a Pre-Emptive barrage on every MOAB-class blimp that spawns. Ability: Final Strike.", stats: (s) => Object.assign(s, { kind: "proj", proj: "missile", range: 320, rate: 0.06, dmg: 18, pierce: 6, speed: 760, count: 3, spread: 12, seek: true, hom: 14, splash: 30, dtype: "normal", camo: true, life: 1.6, moab: 40, intel: true, preempt: 4e3, preBarrage: 3, leviathan: true, alts: [{ id: "torp", every: 0.8, kind: "gmissile", proj: "missile", dmg: 60, pierce: 30, splash: 60, speed: 640, life: 3.5, seek: true, dtype: "normal", moab: 200, camo: true }], abil: { id: "final", name: "Final Strike", icon: "final-strike", cd: 50, type: "finalstrike", dmg: 18e3, r: 160, fall: 8, fdmg: 120 } }) },
    sky: { name: "Goliath Doomship", cost: 3e5, icon: "goliath-doomship", desc: "A massive winged dreadnought that sweeps the map with triple homing dart streams, radial volleys, bombs and anti-MOAB missiles. Ability: Carpet Bombing Run lays a line of super-bombs down the whole track.", stats: (s) => Object.assign(s, { kind: "ace", doom: true, proj: "bolt", range: 260, rate: 0.05, dmg: 16, pierce: 12, speed: 900, count: 3, spread: 14, seek: true, hom: 22, dtype: "normal", camo: true, life: 0.9, moab: 30, aceSpd: 0.8, ring: 0, alts: [{ id: "dring", kind: "acering", every: 0.6, n: 24, dmg: 10, pierce: 6 }, { id: "dmis", kind: "acemis", every: 0.4, n: 4, dmg: 250, moab: 400 }, { id: "dbomb", kind: "aceshot", every: 0.2, proj: "bomb", dmg: 30, splash: 60, pierce: 40, moab: 30, count: 3, speed: 650, life: 0.9 }], abil: { id: "crun", name: "Carpet Bombing Run", icon: "carpet-bombing", cd: 45, type: "bombrun", dmg: 5e3, all: 300, r: 60 } }) },
    iron: { name: "Omni-Obliterator", cost: 32e4, icon: "omni-obliterator", desc: "A permanent crimson Ray of Doom, M.A.D. mega-rockets and a 6-barrel auto-aiming hailstorm. Ability: Obliteration Beam sweeps a 360-degree plasma beam across the whole map.", stats: (s) => Object.assign(s, { kind: "gun", proj: "bolt", range: 2e3, rate: 0.05, dmg: 14, pierce: 8, speed: 1200, dtype: "normal", camo: true, life: 1, count: 2, spread: 6, swivel: 18, barrels: 6, autoAim: true, knock: 10, moab: 30, beam: { dmg: 40, w: 30, len: 2e3, col: "#ff2a3a", proj: "ray", pierce: 9999 }, alts: [{ id: "mad", kind: "mad", every: 0.6, dmg: 80, moab: 2500, splash: 90, pierce: 60 }], abil: { id: "oblit", name: "Obliteration Beam", icon: "obliteration-beam", cd: 45, type: "oblit", dmg: 3e3, all: 200, dur: 2 } }) },
    forge: { name: "Master Builder", cost: 28e4, icon: "master-builder", desc: "Three colossal Mega-Sentries (Laser, Plasma-Bomb, Frost-Cannon), endless Plasma Sentries, XXXL traps and a +10% attack speed self-overclock every round, up to 10 stacks. Ability: Mega-Sentry Overdrive.", stats: (s) => Object.assign(s, { kind: "proj", proj: "jav", range: 260, rate: 0.06, dmg: 12, pierce: 20, speed: 900, count: 3, spread: 10, dtype: "normal", camo: true, life: 0.7, moab: 20, megas: true, selfOc: true, sentry: { every: 1.2, life: 8, kinds: ["plasma"], max: 8 }, alts: [{ id: "foam", kind: "foam", every: 1.5, dmg: 6, r: 44, dur: 6 }, { id: "trap", kind: "btrap", every: 1.5, cap: 4e4, cash: 1.5, big: true }], abil: { id: "megaod", name: "Mega-Sentry Overdrive", icon: "mega-overdrive", cd: 45, type: "megaod", dur: 8, dmg: 3e3, r: 340 } }) },
    heli: { name: "Sky Sovereign", cost: 3e5, icon: "sky-sovereign", desc: "A heavy gunship with Apache Prime plasma-lasers, homing rockets, razor rotors, MOAB Shove and 4 permanent escort gunships. Ability: Air Superiority rains an orbital missile barrage along the whole track and boosts every flying tower.", stats: (s) => Object.assign(s, { kind: "heli", proj: "bolt", range: 260, rate: 0.05, dmg: 10, pierce: 10, speed: 1100, count: 6, spread: 10, dtype: "normal", camo: true, life: 0.6, moab: 20, hspd: 420, track: 1, rotor: { dmg: 30, r: 70, every: 0.15 }, shove: { r: 160, push: 60, slow: 0.3 }, minis: { n: 4, perm: true, big: true }, alts: [{ id: "pl", kind: "hshot", every: 0.08, proj: "laser", dmg: 80, pierce: 20, moab: 150, speed: 1400, life: 0.6, count: 2, laser: 1 }, { id: "rk", kind: "hshot", every: 0.25, proj: "missile", dmg: 60, pierce: 30, splash: 80, moab: 200, speed: 700, life: 1.4, count: 4, seek: 1 }], abil: { id: "airsup", name: "Air Superiority", icon: "air-superiority", cd: 40, type: "airsup", dur: 15, n: 48, dmg: 2500 } }) },
    mortar: { name: "Cataclysm Battery", cost: 32e4, icon: "cataclysm-battery", desc: "A triple-barrel battery firing rapid Biggest One shells with permanent Blooncineration firestorms. Strips Camo and Fortified. Ability: Orbital Cataclysm turns the whole map into a 10-second artillery apocalypse.", stats: (s) => Object.assign(s, { kind: "mortar", range: 2e3, rate: 0.12, dmg: 40, pierce: 120, splash: 160, count: 3, acc: 26, dtype: "normal", camo: true, cer: 20, moab: 60, stun: 1, moabStun: 1, nuke: true, burn: 30, burnDur: 3, decamoHit: true, shatter: true, cin: true, vsStun: 8, fortDmg: 10, alts: [{ id: "cin", kind: "cinder", every: 0.6, r: 90, dur: 5, dps: 200, moab: 600 }], abil: { id: "cata", name: "Orbital Cataclysm", icon: "orbital-cataclysm", cd: 45, type: "popawe", dur: 10, every: 0.03, dmg: 900, r: 100, stun: 1.2, moabStun: 0.6 } }) },
    warden: { name: "Primal Chimera", cost: 3e5, icon: "primal-chimera", desc: "Summons all three apex beasts at once: the Sky Roc, the Megalodon and the Giganotosaurus fight in unison. Ability: Apex Roar stuns every foe on the map and sends the beasts into a triple-speed rampage.", stats: (s) => Object.assign(s, { kind: "proj", proj: "spirit", range: 220, rate: 0.2, dmg: 30, pierce: 12, speed: 900, life: 0.4, dtype: "normal", camo: true, moab: 40, sky: 6, sea: 6, land: 6, abil: { id: "roar", name: "Apex Roar", icon: "apex-roar", cd: 45, type: "roar", dur: 8, stun: 3, moabStun: 1.5, dmg: 200, moab: 6e3 } }) }
  };
  for (const t of TOWERS) if (PARAGONS[t.id]) t.paragon = PARAGONS[t.id];

  // js/rounds.js
  function parseGroups(src) {
    return src.split("|").map((g2) => {
      const [n, code, sp, st] = g2.trim().split(/\s+/);
      const [c, mods = ""] = code.split(".");
      const type = CODE2KEY[c];
      if (!type) throw new Error("Unknown enemy code " + c);
      return { n: +n, type, code: c, camo: mods.includes("v"), regrow: mods.includes("r"), fort: mods.includes("p"), spacing: +sp, start: +st };
    });
  }
  var SETS = {};
  for (const k of Object.keys(enemies_default.roundSets)) SETS[k] = enemies_default.roundSets[k].map((r) => parseGroups(r.groups));
  var setFor = (diff) => SETS[diff] || (diff === "easy" || diff === "medium" ? SETS[diff] : SETS.hard);
  var ROUNDS = SETS.hard;
  function roundSpec(r, diff) {
    const set = setFor(diff || "hard");
    if (r <= set.length) return set[r - 1];
    const k = r - set.length, out2 = [];
    if (r % 20 === 0) out2.push({ n: Math.floor(r / 100) + 1, type: "bad", fort: r > 120, spacing: 3, start: 6 });
    out2.push({ n: 10 + k, type: "ceramic", fort: true, regrow: true, camo: k % 2 === 0, spacing: 0.2, start: 0 });
    out2.push({ n: 2 + Math.floor(k / 2), type: "bfb", fort: k > 4, spacing: 0.6, start: 3 });
    out2.push({ n: 1 + Math.floor(k / 3), type: "zomg", fort: k > 6, spacing: 1.2, start: 6 });
    out2.push({ n: 4 + k, type: "ddt", spacing: 0.4, start: 8 });
    return out2;
  }
  var FINALES = enemies_default.finales;
  function hpScale(r) {
    return r <= 80 ? 1 : r <= 100 ? 1 + (r - 80) * 0.02 : 1.4 + (r - 100) * 0.05;
  }
  function speedScale(r) {
    return r <= 80 ? 1 : 1 + Math.min(0.6, (r - 80) * 0.02);
  }

  // js/audio.js
  var ctx = null;
  var master = null;
  var sfxBus = null;
  var musBus = null;
  var comp = null;
  var verb = null;
  var verbIn = null;
  var LS = (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : v;
    } catch (e) {
      return d;
    }
  };
  var SS = (k, v) => {
    try {
      localStorage.setItem(k, String(v));
    } catch (e) {
    }
  };
  var muted = LS("pf-muted", "0") === "1";
  var mvol = +LS("pf-master", 0.8);
  var vol = +LS("pf-vol", 0.5);
  var musVol = +LS("pf-mvol", 0.45);
  var musicOn = LS("pf-music", "1") !== "0";
  function apply() {
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(muted ? 0 : mvol, t, 0.02);
    sfxBus.gain.setTargetAtTime(vol, t, 0.02);
    musBus.gain.setTargetAtTime(musicOn ? musVol * 0.6 : 0, t, 0.05);
  }
  function initAudio() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 10;
    comp.ratio.value = 6;
    comp.attack.value = 3e-3;
    comp.release.value = 0.2;
    master = ctx.createGain();
    sfxBus = ctx.createGain();
    musBus = ctx.createGain();
    sfxBus.connect(master);
    musBus.connect(master);
    master.connect(comp);
    comp.connect(ctx.destination);
    verb = ctx.createConvolver();
    const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    verb.buffer = ir;
    verbIn = ctx.createGain();
    verbIn.gain.value = 0.22;
    verbIn.connect(verb);
    verb.connect(master);
    apply();
    if (pendingTheme !== null) {
      const th = pendingTheme;
      pendingTheme = null;
      startMusic(th);
    }
  }
  if (typeof document !== "undefined") {
    const unlock = () => {
      initAudio();
      if (ctx && ctx.state === "suspended") ctx.resume();
    };
    for (const ev of ["pointerdown", "keydown", "touchend"]) document.addEventListener(ev, unlock, { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else ctx.resume();
    });
  }
  function setMuted(m) {
    muted = !!m;
    SS("pf-muted", m ? "1" : "0");
    apply();
  }
  function isMuted() {
    return muted;
  }
  function getMasterVolume() {
    return mvol;
  }
  function setMasterVolume(v) {
    mvol = v;
    SS("pf-master", v);
    apply();
  }
  function getVolume() {
    return vol;
  }
  function setVolume(v) {
    vol = v;
    SS("pf-vol", v);
    apply();
  }
  function getMusicVolume() {
    return musVol;
  }
  function setMusicVolume(v) {
    musVol = v;
    SS("pf-mvol", v);
    apply();
  }
  function setMusic(on) {
    musicOn = !!on;
    SS("pf-music", on ? "1" : "0");
    apply();
  }
  function isMusicOn() {
    return musicOn;
  }
  function musicLevel() {
    return muted || !musicOn ? 0 : musVol * 0.6 * mvol;
  }
  var last = {};
  function gate(name, ms) {
    const t = performance.now();
    if (last[name] && t - last[name] < ms) return false;
    last[name] = t;
    return true;
  }
  var ok = () => ctx && !muted && ctx.state !== "closed";
  var jit = (a) => 1 + (Math.random() * 2 - 1) * a;
  var noiseBuf = null;
  function noise() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loopStart = Math.random() * 0.5;
    return s;
  }
  function env(g2, t, a, peak, dec) {
    g2.gain.setValueAtTime(1e-4, t);
    g2.gain.exponentialRampToValueAtTime(Math.max(2e-4, peak), t + a);
    g2.gain.exponentialRampToValueAtTime(1e-4, t + a + dec);
  }
  function out(node, wet) {
    node.connect(sfxBus);
    if (wet && verbIn) {
      const s = ctx.createGain();
      s.gain.value = wet;
      node.connect(s);
      s.connect(verbIn);
    }
  }
  function tone(type, f0, f1, dur, v, when = 0, wet = 0, dest) {
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g2, t, 4e-3, v, dur);
    o.connect(g2);
    dest ? g2.connect(dest) : out(g2, wet);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  }
  function burst(dur, v, type, freq, q = 1, when = 0, f1, wet = 0) {
    const t = ctx.currentTime + when, n = noise(), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.Q.value = q;
    env(g2, t, 3e-3, v, dur);
    n.connect(f);
    f.connect(g2);
    out(g2, wet);
    n.start(t, Math.random() * 0.4);
    n.stop(t + dur + 0.05);
  }
  var popWin = 0;
  var popN = 0;
  function popAllowed() {
    const t = performance.now();
    if (t - popWin > 60) {
      popWin = t;
      popN = 0;
    }
    popN++;
    return popN <= 4 ? 1 / Math.sqrt(popN) : 0;
  }
  var sfx = {
    click() {
      if (!ok() || !gate("click", 30)) return;
      tone("triangle", 1650 * jit(0.03), 1200, 0.03, 0.09);
      burst(0.012, 0.05, "highpass", 5e3);
    },
    tick() {
      if (!ok()) return;
      tone("square", 1900, 1900, 0.03, 0.05);
      tone("square", 1300, 1300, 0.03, 0.04, 0.05);
    },
    // Legacy name kept for old call sites: plays the generic creature defeat, not a balloon pop.
    pop() {
      sfx.defeat("creature");
    },
    // Enemy defeat by profile deathSfx: creature, shatter, dissolve, breakup, boss.
    defeat(kind) {
      if (!ok()) return;
      const k = popAllowed();
      if (!k) return;
      const j = jit(0.14);
      switch (kind) {
        case "shatter":
          burst(0.16, 0.2 * k, "highpass", 3500 * j, 1, 0, 9e3);
          for (let i = 0; i < 4; i++) tone("triangle", (1800 + Math.random() * 2600) * j, 0, 0.09, 0.05 * k, 0.01 + i * 0.025, 0.25);
          tone("square", 240 * j, 120, 0.06, 0.05 * k);
          break;
        case "dissolve":
          burst(0.35, 0.09 * k, "highpass", 1500 * j, 2, 0, 8e3, 0.4);
          tone("sine", 900 * j, 260, 0.4, 0.06 * k, 0, 0.4);
          tone("sine", 1350 * j, 380, 0.36, 0.03 * k, 0.02, 0.4);
          break;
        case "breakup":
          burst(0.5, 0.36 * k, "lowpass", 1100 * j, 1, 0, 100, 0.3);
          tone("sine", 110 * j, 34, 0.45, 0.32 * k);
          tone("sawtooth", 70 * j, 50, 0.6, 0.05 * k, 0.1);
          for (let i = 0; i < 5; i++) burst(0.05, 0.08 * k, "bandpass", 600 + Math.random() * 1600, 3, 0.15 + i * 0.07);
          break;
        case "ash":
          burst(0.12, 0.16 * k, "lowpass", 1200 * j, 0.7, 0, 300);
          burst(0.18, 0.05 * k, "highpass", 3e3 * j, 1, 0.03, 1500);
          tone("sine", 120 * j, 60, 0.08, 0.12 * k);
          break;
        case "moth":
          for (let i = 0; i < 4; i++) burst(0.025, 0.07 * k, "bandpass", 2600 * j, 3, i * 0.03);
          tone("sine", 1500 * j, 700, 0.18, 0.04 * k, 0.06, 0.4);
          break;
        case "husk":
          burst(0.14, 0.2 * k, "highpass", 4200 * j, 1, 0, 9e3);
          for (let i = 0; i < 3; i++) tone("sine", (2800 + i * 900) * j, 3600, 0.07, 0.04 * k, i * 0.02, 0.3);
          tone("square", 200 * j, 110, 0.06, 0.05 * k);
          break;
        case "bell": {
          const f = 330 * j;
          [1, 2.4, 3.9, 5.6].forEach((m, i) => tone("triangle", f * m, f * m * 0.94, 0.5 - i * 0.08, 0.06 * k, 0, 0.35));
          burst(0.12, 0.16 * k, "bandpass", 1800 * j, 2);
          break;
        }
        case "carrierbreak":
          sfx.carrierBreak(3);
          break;
        case "boss":
          sfx.bossDown();
          burst(1, 0.3, "lowpass", 700, 1, 0, 60, 0.4);
          tone("sine", 70, 28, 1.1, 0.35);
          break;
        default: {
          burst(0.07, 0.2 * k, "lowpass", 700 * j, 1, 0, 200);
          tone("sine", 150 * j, 60, 0.09, 0.2 * k);
          const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
          o.type = "sawtooth";
          o.frequency.setValueAtTime(190 * j, t);
          o.frequency.exponentialRampToValueAtTime(85 * j, t + 0.16);
          f.type = "bandpass";
          f.Q.value = 4;
          f.frequency.setValueAtTime(900 * j, t);
          f.frequency.exponentialRampToValueAtTime(420, t + 0.16);
          env(g2, t, 0.01, 0.07 * k, 0.15);
          o.connect(f);
          f.connect(g2);
          out(g2);
          o.start(t);
          o.stop(t + 0.2);
        }
      }
    },
    // Damaging hit on a multi-hit enemy by profile hitSfx: flesh, clang, shimmer, thud.
    hit(kind) {
      if (!ok() || !gate("hit_" + kind, kind === "flesh" ? 50 : 70)) return;
      const j = jit(0.12);
      if (kind === "clang") {
        const f = 520 * j;
        [1, 2.76, 5.4].forEach((m, i) => tone("triangle", f * m, f * m * 0.98, 0.16 - i * 0.03, 0.045));
        burst(0.02, 0.06, "highpass", 6e3);
      } else if (kind === "shimmer") {
        tone("sine", 1800 * j, 2600, 0.08, 0.03, 0, 0.4);
      } else if (kind === "bellshell") {
        const f = 300 * j;
        [1, 2.4, 3.9].forEach((m, i) => tone("triangle", f * m, f * m, 0.28 - i * 0.06, 0.04, 0, 0.3));
      } else if (kind === "papery") {
        burst(0.03, 0.05, "bandpass", 3e3 * j, 3);
      } else if (kind === "thud") {
        tone("sine", 90 * j, 50, 0.12, 0.16);
        burst(0.06, 0.1, "lowpass", 500 * j);
      } else {
        burst(0.04, 0.1, "lowpass", 900 * j);
        tone("sine", 180 * j, 90, 0.05, 0.08);
      }
    },
    crack() {
      if (!ok() || !gate("crack", 70)) return;
      burst(0.09, 0.26, "bandpass", 900 * jit(0.1), 3);
      tone("square", 180, 90, 0.06, 0.06);
    },
    clang() {
      if (!ok() || !gate("clang", 90)) return;
      const f = 420 * jit(0.05);
      [1, 2.76, 5.4].forEach((m, i) => tone("triangle", f * m, f * m * 0.98, 0.25 - i * 0.05, 0.07, 0, 0.2));
    },
    clink() {
      if (!ok() || !gate("clink", 70)) return;
      tone("triangle", 2600 * jit(0.05), 2400, 0.08, 0.09);
      tone("sine", 3900, 3700, 0.06, 0.05);
    },
    freeze() {
      if (!ok() || !gate("freeze", 150)) return;
      burst(0.3, 0.14, "highpass", 6e3);
      for (let i = 0; i < 4; i++) tone("sine", 2400 + i * 500, 3200 + i * 300, 0.06, 0.035, i * 0.03, 0.3);
    },
    boom() {
      if (!ok() || !gate("boom", 60)) return;
      burst(0.4, 0.42, "lowpass", 900 * jit(0.15), 1, 0, 120, 0.25);
      tone("sine", 130 * jit(0.08), 38, 0.32, 0.36);
    },
    throw() {
      if (!ok() || !gate("throw", 45)) return;
      burst(0.06, 0.07, "bandpass", 1800 * jit(0.15), 2, 0, 900);
    },
    shot() {
      if (!ok() || !gate("shot", 55)) return;
      burst(0.07, 0.24, "bandpass", 1500 * jit(0.12), 1);
      tone("square", 280 * jit(0.1), 70, 0.05, 0.07);
    },
    zap() {
      if (!ok() || !gate("zap", 60)) return;
      tone("sawtooth", 900 * jit(0.1), 1700, 0.08, 0.05);
      tone("square", 2400 * jit(0.1), 600, 0.05, 0.02);
    },
    // Per-tower attack voices, keyed by projectile and tower effect type.
    fire(proj, fx) {
      if (!ok()) return;
      const kind = FIRE[proj] || (fx === "frost" ? "frost" : fx === "flame" ? "fire" : fx === "rune" ? "arcane" : "whoosh");
      if (!gate("f_" + kind, kind === "gun" ? 50 : 65)) return;
      const j = jit(0.12);
      switch (kind) {
        case "whoosh":
          burst(0.07, 0.09, "bandpass", 2200 * j, 3, 0, 700);
          break;
        case "blade":
          burst(0.09, 0.1, "bandpass", 3200 * j, 4, 0, 1200);
          tone("triangle", 1800 * j, 2600, 0.04, 0.02);
          break;
        case "gun":
          burst(0.06, 0.24, "bandpass", 1600 * j, 1);
          burst(0.03, 0.12, "highpass", 5e3);
          tone("square", 220 * j, 60, 0.05, 0.07);
          break;
        case "launch":
          tone("sine", 160 * j, 70, 0.12, 0.22);
          burst(0.12, 0.08, "bandpass", 1200 * j, 1.5, 0.02, 3e3);
          break;
        case "zap":
          tone("sawtooth", 700 * j, 1900, 0.07, 0.05);
          burst(0.05, 0.06, "highpass", 6e3);
          break;
        case "laser":
          tone("sawtooth", 1800 * j, 300, 0.12, 0.05);
          tone("sine", 2400 * j, 900, 0.12, 0.04);
          break;
        case "arcane": {
          const f = 660 * j;
          tone("sine", f, f, 0.22, 0.06, 0, 0.35);
          tone("sine", f * 1.5, f * 1.5, 0.18, 0.035, 0.02, 0.35);
          break;
        }
        case "fire":
          burst(0.18, 0.12, "lowpass", 1400 * j, 1, 0, 500);
          burst(0.06, 0.05, "highpass", 4e3, 1, 0.04);
          break;
        case "frost":
          for (let i = 0; i < 3; i++) tone("sine", (2600 + i * 700) * j, 3400 + i * 400, 0.05, 0.03, i * 0.025, 0.3);
          break;
        case "wind":
          burst(0.3, 0.1, "bandpass", 600 * j, 2, 0, 1800);
          break;
        case "spin":
          burst(0.12, 0.08, "bandpass", 2600 * j, 5, 0, 1400);
          break;
      }
    },
    place() {
      if (!ok()) return;
      tone("sine", 190, 95, 0.14, 0.32);
      burst(0.08, 0.18, "lowpass", 700);
      tone("triangle", 880, 880, 0.12, 0.05, 0.05, 0.3);
      tone("triangle", 1320, 1320, 0.14, 0.04, 0.09, 0.3);
    },
    upgrade() {
      if (!ok()) return;
      [523, 659, 784, 1047].forEach((f, i) => tone("triangle", f, f, 0.2, 0.15, i * 0.055, 0.35));
      for (let i = 0; i < 5; i++) tone("sine", 2093 + i * 260, 2093 + i * 260, 0.06, 0.03, 0.22 + i * 0.03, 0.4);
      burst(0.25, 0.05, "highpass", 7e3, 1, 0.2);
    },
    cash() {
      if (!ok() || !gate("cash", 80)) return;
      tone("sine", 1320, 1320, 0.07, 0.13);
      tone("sine", 1760, 1760, 0.12, 0.13, 0.06);
    },
    sell() {
      if (!ok()) return;
      tone("sine", 1500, 600, 0.2, 0.15);
      tone("triangle", 900, 900, 0.1, 0.06, 0.12);
    },
    ability() {
      if (!ok()) return;
      tone("sawtooth", 200, 1200, 0.4, 0.11, 0, 0.3);
      burst(0.4, 0.13, "bandpass", 2e3, 0.7, 0, 5e3, 0.3);
    },
    start() {
      if (!ok()) return;
      [196, 294, 392].forEach((f, i) => brass(f, 0.5, 0.09, i * 0));
      tone("sine", 98, 60, 0.3, 0.3);
      burst(0.12, 0.12, "lowpass", 500);
    },
    roundClear() {
      if (!ok()) return;
      [[392, 494, 587], [523, 659, 784]].forEach((ch, k) => ch.forEach((f) => tone("triangle", f, f, 0.55, 0.07, k * 0.18, 0.4)));
      tone("sine", 1568, 1568, 0.35, 0.05, 0.4, 0.5);
    },
    leak() {
      if (!ok() || !gate("leak", 200)) return;
      tone("sawtooth", 150, 70, 0.32, 0.17);
      tone("square", 75, 60, 0.3, 0.06);
    },
    deny() {
      if (!ok()) return;
      tone("square", 170, 120, 0.1, 0.09);
      tone("square", 130, 100, 0.1, 0.07, 0.08);
    },
    horn() {
      if (!ok()) return;
      [98, 147, 196].forEach((f) => brass(f, 2, 0.14));
    },
    bossIn() {
      if (!ok() || !gate("bossIn", 3e3)) return;
      [55, 82.4, 110, 116.5].forEach((f) => brass(f, 2.6, 0.12));
      for (let i = 0; i < 8; i++) {
        tone("sine", 70, 45, 0.25, 0.22 * (0.4 + i / 10), i * 0.12);
        burst(0.12, 0.1, "lowpass", 300, 1, i * 0.12);
      }
      tone("sawtooth", 220, 110, 1.6, 0.05, 0.9, 0.5);
    },
    // Package C enemy and tower voices (all synthesized here; see AUDIO_LICENSES.md).
    carrierBreak(stage2) {
      if (!ok() || !gate("cbreak", 120)) return;
      const j = jit(0.08), st = stage2 || 1;
      tone("sawtooth", 90 * j, 45, 0.35 + st * 0.1, 0.06 + st * 0.02, 0, 0.3);
      burst(0.3 + st * 0.1, 0.12 + st * 0.05, "lowpass", 900 * j, 1, 0, 120, 0.3);
      for (let i = 0; i < 2 + st; i++) tone("triangle", (700 + Math.random() * 900) * j, 300, 0.12, 0.04, 0.05 + i * 0.06, 0.2);
    },
    bossStinger(id) {
      if (!ok() || !gate("sting", 2e3)) return;
      if (id === "dc") {
        [146.8, 174.6, 220, 293.7].forEach((f, i) => tone("sine", f, f, 1.8, 0.07, i * 0.12, 0.6));
        burst(1.6, 0.08, "lowpass", 500, 1, 0, 200, 0.5);
      } else {
        [41.2, 43.7, 61.7].forEach((f) => brass(f, 2.4, 0.13));
        tone("sine", 55, 30, 2.2, 0.3);
        burst(2, 0.06, "bandpass", 300, 4, 0.2, 80, 0.6);
      }
    },
    phase(n) {
      if (!ok() || !gate("phase", 1500)) return;
      const base = 110 * Math.pow(2, (n || 1) / 12 * 3);
      tone("sawtooth", base, base * 2, 0.6, 0.06, 0, 0.4);
      tone("sine", base / 2, base / 4, 0.8, 0.25);
      burst(0.5, 0.1, "bandpass", 900, 2, 0, 3e3, 0.4);
    },
    veil() {
      if (!ok() || !gate("veil", 400)) return;
      tone("sine", 900, 1400, 0.25, 0.03, 0, 0.6);
      tone("sine", 1350, 2100, 0.25, 0.02, 0.05, 0.6);
    },
    rekindle() {
      if (!ok() || !gate("rekindle", 300)) return;
      burst(0.25, 0.08, "bandpass", 700, 1.5, 0, 2400, 0.2);
      tone("sine", 220, 440, 0.2, 0.05);
    },
    kit(id, ev) {
      if (!ok() || !gate("kit_" + id + ev, 70)) return;
      const j = jit(0.1);
      switch (id + ":" + (ev || "fire")) {
        case "pell:fire":
        case "maera:fire":
          tone("sine", 140 * j, 60, 0.16, 0.18);
          burst(0.22, 0.12, "lowpass", 1300 * j, 1, 0.04, 400);
          break;
        case "tovik:fire":
          burst(0.2, 0.08, "bandpass", 900 * j, 2, 0, 400);
          break;
        case "tovik:bite":
          tone("sine", 120 * j, 50, 0.14, 0.2);
          burst(0.1, 0.16, "lowpass", 1600 * j);
          break;
        case "orlan:fire": {
          const f = 392 * j;
          tone("triangle", f, f, 0.25, 0.05, 0, 0.3);
          tone("triangle", f * 2.7, f * 2.7, 0.15, 0.02, 0, 0.3);
          burst(0.15, 0.05, "lowpass", 900);
          break;
        }
        case "twen:cash":
          [523, 659].forEach((f, i) => tone("square", f, f, 0.06, 0.04, i * 0.05));
          burst(0.06, 0.08, "lowpass", 600);
          break;
        case "joryn:fire":
          burst(0.3, 0.1, "lowpass", 500 * j, 2, 0, 200);
          tone("sine", 90 * j, 70, 0.25, 0.08);
          break;
        case "talvek:fire":
          burst(0.18, 0.1, "bandpass", 1400 * j, 1.5, 0, 500);
          tone("triangle", 660 * j, 640, 0.3, 0.03, 0.05, 0.4);
          break;
        case "taren:fire":
          tone("triangle", 520 * j, 300, 0.1, 0.06);
          burst(0.05, 0.05, "highpass", 3e3);
          break;
        case "taren:lantern":
          [220, 277, 330, 440].forEach((f, i) => tone("sine", f, f, 0.9, 0.06, i * 0.07, 0.5));
          burst(0.6, 0.1, "lowpass", 1400, 1, 0, 300, 0.3);
          break;
        case "grieve:fire":
          tone("sine", 300 * j, 200, 0.08, 0.05);
          break;
        case "grieve:rise":
          tone("sawtooth", 60, 120, 0.7, 0.05, 0, 0.5);
          burst(0.7, 0.08, "lowpass", 400, 1, 0, 1200, 0.4);
          break;
        case "ylaen:lap":
          tone("sine", 880 * j, 1320, 0.3, 0.04, 0, 0.5);
          break;
        case "osha:fire":
          burst(0.25, 0.12, "highpass", 2e3 * j, 1, 0, 6e3);
          tone("sine", 1200 * j, 200, 0.3, 0.08, 0.15);
          burst(0.2, 0.2, "lowpass", 800, 1, 0.3, 100);
          break;
        case "osha:bottle":
          tone("sine", 1760 * j, 1760, 0.12, 0.03, 0, 0.4);
          break;
        case "miren:fire":
          tone("sine", 2e3 * j, 2400, 0.12, 0.04, 0, 0.3);
          break;
        case "miren:burst":
          sfx.freeze();
          break;
        case "ruen:fire":
          tone("sine", 80 * j, 35, 0.3, 0.3);
          burst(0.3, 0.22, "lowpass", 600 * j, 1, 0, 80, 0.2);
          break;
        case "idra:fire":
        case "selka:fire":
        case "thael:fire":
          for (let i = 0; i < 3; i++) tone("sine", (1500 + i * 300) * j, 1500 + i * 300, 0.06, 0.03, i * 0.03, 0.3);
          break;
        case "idra:blank":
          tone("sine", 1e3, 1e3, 0.25, 0.04, 0, 0.6);
          tone("sine", 1500, 1500, 0.2, 1e-4, 0.05);
          break;
        case "ilsabet:fire":
          burst(0.25, 0.08, "bandpass", 700 * j, 1, 0, 1800, 0.3);
          break;
        default:
          sfx.fire("", "flame");
      }
    },
    bossDown() {
      if (!ok()) return;
      [[262, 330, 392], [349, 440, 523], [392, 494, 587, 784]].forEach((ch, k) => ch.forEach((f) => brass(f, 0.7 + k * 0.4, 0.07, k * 0.3)));
      burst(1.2, 0.08, "highpass", 6e3, 1, 0.9, 0, 0.5);
    }
  };
  var FIRE = { jav: "whoosh", vdart: "whoosh", thorn: "whoosh", shuriken: "spin", blade: "blade", bullet: "gun", bomb: "launch", missile: "launch", potion: "launch", glob: "launch", bolt: "zap", arc: "zap", laser: "laser", ray: "laser", plasma: "laser", sunbeam: "laser", flash: "laser", spirit: "arcane", orb: "arcane", fireball: "fire", flame: "fire", ice: "frost", tornado: "wind", ring: "spin" };
  function brass(f, dur, v, when = 0) {
    const t = ctx.currentTime + when, g2 = ctx.createGain(), fl = ctx.createBiquadFilter();
    fl.type = "lowpass";
    fl.frequency.setValueAtTime(300, t);
    fl.frequency.linearRampToValueAtTime(1800, t + Math.min(0.6, dur * 0.4));
    g2.gain.setValueAtTime(1e-4, t);
    g2.gain.linearRampToValueAtTime(v, t + 0.12);
    g2.gain.setValueAtTime(v, t + dur * 0.6);
    g2.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    for (const d of [-6, 6]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f * 0.97, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.15);
      o.detune.value = d;
      o.connect(fl);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    fl.connect(g2);
    out(g2, 0.35);
  }
  var mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  var SCORES = {
    // Title and the other maps keep the original bright loop.
    title: { bpm: 128, root: 57, prog: [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-2, 2, 5]], lead: [76, 0, 79, 81, 79, 0, 76, 74, 72, 0, 74, 76, 74, 72, 69, 0, 76, 0, 79, 81, 84, 0, 83, 81, 79, 0, 76, 74, 76, 0, 0, 0], leadWave: "square", leadVol: 0.045, bass: "triangle", pad: "sine", padVol: 0.02, arp: false, hat: true, drum: "pop" },
    // Stillmoss Cloister: D dorian, harp arpeggios, soft wooden flute, hand drum in rounds.
    cloister: { bpm: 84, root: 50, prog: [[0, 3, 7, 10], [5, 9, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], lead: [74, 0, 0, 77, 76, 0, 74, 0, 72, 0, 74, 0, 0, 0, 69, 0, 74, 0, 0, 77, 79, 0, 81, 0, 79, 77, 76, 0, 74, 0, 0, 0], leadWave: "sine", leadVol: 0.05, vibrato: 5, bass: "triangle", pad: "sine", padVol: 0.03, arp: "triangle", hat: false, drum: "hand" },
    // Saltglass Fen: A aeolian, glassy bells over a slow drone, sparse and misty.
    fen: { bpm: 70, root: 45, prog: [[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -3, 0, 5], [-5, -1, 2, 7]], lead: [76, 0, 0, 0, 79, 0, 76, 0, 0, 0, 74, 0, 72, 0, 0, 0, 76, 0, 0, 0, 81, 0, 79, 0, 0, 76, 0, 0, 74, 0, 0, 0], leadWave: "bell", leadVol: 0.05, bass: "sine", pad: "triangle", padVol: 0.025, arp: false, hat: false, drum: "soft", drone: true },
    // Vespergate Sanctum: C phrygian-minor, organ chords, choir pad, timpani pulse in rounds.
    sanctum: { bpm: 96, root: 48, prog: [[0, 3, 7, 12], [1, 5, 8, 13], [-2, 3, 7, 10], [-4, 0, 3, 8]], lead: [72, 0, 75, 0, 79, 0, 0, 77, 75, 0, 73, 0, 72, 0, 0, 0, 79, 0, 80, 0, 79, 0, 77, 0, 75, 0, 77, 0, 72, 0, 0, 0], leadWave: "organ", leadVol: 0.035, bass: "sawtooth", pad: "choir", padVol: 0.03, arp: false, hat: false, drum: "timpani" }
  };
  var MAP_SCORE = { meadow: "cloister", pond: "fen", citadel: "sanctum" };
  var mTimer = null;
  var nextT = 0;
  var stepI = 0;
  var score = SCORES.title;
  var pendingTheme = null;
  var curName = "title";
  function mnote(type, f, t, dur, v, dest, wet) {
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(1e-4, t);
    g2.gain.exponentialRampToValueAtTime(v, t + (type === "pad" ? 0.25 : 0.01));
    g2.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    const mk3 = (w, fr, det = 0) => {
      const o = ctx.createOscillator();
      o.type = w;
      o.frequency.value = fr;
      o.detune.value = det;
      o.connect(g2);
      o.start(t);
      o.stop(t + dur + 0.05);
      return o;
    };
    if (type === "bell") {
      mk3("sine", f);
      const g22 = ctx.createGain();
      g22.gain.value = 0.3;
      const o2 = ctx.createOscillator();
      o2.frequency.value = f * 2.76;
      o2.connect(g22);
      g22.connect(g2);
      o2.start(t);
      o2.stop(t + dur * 0.5);
    } else if (type === "organ") {
      mk3("square", f);
      mk3("sine", f * 2);
      mk3("sine", f * 1.5, 2);
    } else if (type === "choir") {
      mk3("sawtooth", f, -8);
      mk3("sawtooth", f, 8);
    } else if (type === "pad") {
      mk3("sine", f, -5);
      mk3("sine", f, 5);
    } else mk3(type, f);
    let node = g2;
    if (type === "choir" || type === "organ" || type === "sawtooth") {
      const fl = ctx.createBiquadFilter();
      fl.type = "lowpass";
      fl.frequency.value = type === "choir" ? 900 : 1600;
      g2.connect(fl);
      node = fl;
    }
    node.connect(dest || musBus);
    if (wet && verbIn) {
      const s = ctx.createGain();
      s.gain.value = wet;
      node.connect(s);
      s.connect(verbIn);
      s.gain.setValueAtTime(wet, t);
    }
  }
  function drumHit(kind, t, accent) {
    const g2 = ctx.createGain();
    g2.connect(musBus);
    if (kind === "timpani") {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(accent ? 98 : 73, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 0.4);
      env(g2, t, 5e-3, accent ? 0.28 : 0.18, 0.5);
      o.connect(g2);
      o.start(t);
      o.stop(t + 0.6);
    } else {
      const n = noise(), f = ctx.createBiquadFilter();
      f.type = kind === "hand" ? "bandpass" : "lowpass";
      f.frequency.value = kind === "hand" ? accent ? 260 : 420 : 200;
      f.Q.value = kind === "hand" ? 2 : 1;
      env(g2, t, 3e-3, kind === "soft" ? 0.06 : accent ? 0.18 : 0.1, kind === "hand" ? 0.12 : 0.25);
      n.connect(f);
      f.connect(g2);
      n.start(t);
      n.stop(t + 0.3);
    }
  }
  function schedule() {
    if (!ctx) return;
    const S2 = score, spb = 60 / S2.bpm / 2, running = !!(window.__pf && window.__pf.G && window.__pf.G.running);
    while (nextT < ctx.currentTime + 0.35) {
      const i = stepI % 32, bar = Math.floor(stepI / 8) % S2.prog.length, ch = S2.prog[bar], root2 = S2.root, t = nextT;
      const ln = S2.lead[i];
      if (ln) mnote(S2.leadWave, mtof(ln), t, spb * (S2.leadWave === "bell" ? 3 : 1.6), S2.leadVol, null, 0.3);
      if (i % 8 === 0) {
        mnote(S2.bass, mtof(root2 + ch[0] - 12), t, spb * 7.5, S2.bass === "sawtooth" ? 0.05 : 0.11);
        for (const n of ch) mnote(S2.pad === "choir" ? "choir" : "pad", mtof(root2 + 12 + n), t, spb * 8, S2.padVol, null, 0.4);
      } else if (!S2.arp && i % 2 === 0 && S2.drum === "pop") mnote(S2.bass, mtof(root2 + ch[0] - 12), t, spb * 1.8, 0.1);
      if (S2.arp && i % 1 === 0) {
        const n = ch[i % ch.length] + (i % 8 >= 4 ? 12 : 0);
        mnote(S2.arp, mtof(root2 + 12 + n), t, spb * 2.2, 0.035, null, 0.3);
      }
      if (S2.drone && i === 0) mnote("pad", mtof(root2 - 12), t, spb * 32, 0.05);
      if (S2.hat && i % 2 === 1) {
        const n = noise(), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
        f.type = "highpass";
        f.frequency.value = 7e3;
        g2.gain.setValueAtTime(0.025, t);
        g2.gain.exponentialRampToValueAtTime(1e-4, t + 0.05);
        n.connect(f);
        f.connect(g2);
        g2.connect(musBus);
        n.start(t);
        n.stop(t + 0.06);
      }
      if (running && S2.drum !== "pop") {
        if (S2.drum === "timpani" ? i % 4 === 0 : S2.drum === "hand" ? i % 2 === 0 : i % 8 === 4) drumHit(S2.drum, t, i % 8 === 0);
      }
      nextT += spb;
      stepI++;
    }
  }
  function startMusic(theme) {
    const name = theme === void 0 ? mTimer ? curName : pendingTheme ? MAP_SCORE[pendingTheme] || "title" : "title" : MAP_SCORE[theme] || "title";
    if (!ctx) {
      if (theme !== void 0) pendingTheme = theme;
      return;
    }
    if (mTimer && name === curName) return;
    if (mTimer && name !== curName) {
      const t = ctx.currentTime;
      musBus.gain.cancelScheduledValues(t);
      musBus.gain.setTargetAtTime(0, t, 0.15);
      setTimeout(() => {
        curName = name;
        score = SCORES[name];
        stepI = 0;
        nextT = ctx.currentTime + 0.05;
        apply();
      }, 450);
      return;
    }
    curName = name;
    score = SCORES[name];
    stepI = 0;
    nextT = ctx.currentTime + 0.1;
    mTimer = setInterval(schedule, 100);
  }

  // js/juice.js
  var RM = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)");
  var reducedMotion = () => !!(RM && RM.matches);
  var alpha = 1;
  function snapBloons(G2) {
    for (const b of G2.bloons) {
      b._px = b.x;
      b._py = b.y;
    }
  }
  function setAlpha(a) {
    alpha = Math.max(0, Math.min(1, a));
  }
  function lerpPos(b) {
    if (b._px === void 0) return null;
    const dx = b.x - b._px, dy = b.y - b._py;
    if (dx * dx + dy * dy > 3600) return null;
    return [b._px + dx * alpha, b._py + dy * alpha];
  }
  var P = [];
  var last2 = 0;
  var cap = 260;
  var now = () => performance.now() / 1e3;
  function add(p) {
    if (P.length >= cap) P.shift();
    P.push(p);
  }
  function setLow(low2) {
    cap = low2 ? 90 : 260;
  }
  function frame(paused) {
    hitBudget = 14;
    const t = now(), dt = last2 ? Math.min(0.05, t - last2) : 0;
    last2 = t;
    if (paused) return 0;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life -= dt;
      if (p.life <= 0) {
        P.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(p.drag || 0.9, dt * 10);
      p.vy *= Math.pow(p.drag || 0.9, dt * 10);
      p.vy += (p.grav || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += (p.spin || 0) * dt;
    }
    return dt;
  }
  var FX_PROFILES = {
    creature: { hitFx: "flesh", deathFx: "creature", hitSfx: "flesh", deathSfx: "creature", move: "walk", ichor: "#3a1a14" },
    armored: { hitFx: "spark", deathFx: "shatter", hitSfx: "clang", deathSfx: "shatter", move: "march", ichor: "#8a8f99" },
    stealth: { hitFx: "wisp", deathFx: "dissolve", hitSfx: "shimmer", deathSfx: "dissolve", move: "hover", ichor: "#b48aff" },
    carrier: { hitFx: "spark", deathFx: "breakup", hitSfx: "thud", deathSfx: "breakup", move: "lumber", ichor: "#5a4a3a" },
    boss: { hitFx: "spark", deathFx: "bossdeath", hitSfx: "thud", deathSfx: "boss", move: "lumber", ichor: "#ff7a3a" },
    // Airron's Stand enemy families (Package C, src/render/enemies ENEMY_ART[code].profile).
    ash: { hitFx: "flesh", deathFx: "creature", hitSfx: "flesh", deathSfx: "ash", move: "walk", ichor: "#4a3a30" },
    moth: { hitFx: "wisp", deathFx: "dissolve", hitSfx: "papery", deathSfx: "moth", move: "hover", ichor: "#d89a50" },
    husk: { hitFx: "spark", deathFx: "shatter", hitSfx: "clang", deathSfx: "husk", move: "march", ichor: "#a8d0f0" },
    bell: { hitFx: "spark", deathFx: "shatter", hitSfx: "bellshell", deathSfx: "bell", move: "march", ichor: "#b08a50" },
    gloam: { hitFx: "wisp", deathFx: "breakup", hitSfx: "shimmer", deathSfx: "carrierbreak", move: "hover", ichor: "#7a50c0" }
  };
  var TYPE_PROFILE = { red: "creature", blue: "creature", green: "creature", yellow: "creature", pink: "creature", black: "creature", white: "creature", zebra: "creature", rainbow: "creature", purple: "stealth", lead: "armored", ceramic: "armored", moab: "carrier", bfb: "carrier", zomg: "carrier", ddt: "stealth", bad: "carrier", boss: "boss" };
  function profileKey(type, b) {
    const d = BT[type];
    if (d && d.fxProfile) return d.fxProfile;
    if (b && b.camo && !(d && d.moab) && type !== "boss") return "stealth";
    return TYPE_PROFILE[type] || (d && d.moab ? "carrier" : "creature");
  }
  function profileOf(type, b) {
    return FX_PROFILES[profileKey(type, b)] || FX_PROFILES.creature;
  }
  function motion(b) {
    const P2 = profileOf(b.type, b), d = b.d || 0, id = b.id || 0;
    switch (P2.move) {
      case "walk": {
        const ph = d * 0.16 + id;
        return [Math.sin(ph * 0.5) * 0.8, -Math.abs(Math.sin(ph)) * 2.6 + 1, Math.sin(ph) * 0.07];
      }
      case "march": {
        const ph = d * 0.11 + id;
        return [0, -Math.abs(Math.sin(ph)) * 1.6 + 0.6, Math.sin(ph) * 0.03];
      }
      case "hover": {
        const t = now() * 2.2 + id;
        return [Math.sin(t * 0.6) * 1.5, Math.sin(t) * 3 - 3, Math.sin(t * 0.8) * 0.05];
      }
      case "lumber": {
        const ph = d * 0.05 + id;
        return [0, Math.sin(ph) * 1.2, Math.sin(ph * 0.5) * 0.025];
      }
    }
    return [0, 0, 0];
  }
  function dark(col, k) {
    const m = /^#?([0-9a-f]{6})$/i.exec(col || "");
    if (!m) return col || "#333";
    const n = parseInt(m[1], 16);
    const r = (n >> 16) * k | 0, g2 = (n >> 8 & 255) * k | 0, b = (n & 255) * k | 0;
    return "rgb(" + r + "," + g2 + "," + b + ")";
  }
  function deathFx(x, y, col, r, pk) {
    const P2 = FX_PROFILES[pk] || FX_PROFILES.creature;
    r = r || 12;
    if (P2.deathFx === "creature") {
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * 6.283, sp = 70 + Math.random() * 120;
        add({ k: "drop", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, grav: 520, drag: 0.85, rot: 0, life: 0.3 + Math.random() * 0.2, max: 0.5, col: i % 2 ? P2.ichor : dark(col, 0.45), s: 2 + Math.random() * 1.6 });
      }
      for (let i = 0; i < 3; i++) add({ k: "ash", x: x + (Math.random() - 0.5) * r, y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, drag: 0.7, grav: -10, rot: 0, life: 0.45, max: 0.45, s: r * 0.5 });
      add({ k: "stain", x, y: y + r * 0.5, vx: 0, vy: 0, rot: Math.random() * 3, life: 1.2, max: 1.2, s: r * 0.6, col: dark(col, 0.3) });
    } else if (P2.deathFx === "shatter") {
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * 6.283, sp = 140 + Math.random() * 160;
        add({ k: "plate", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, grav: 600, drag: 0.85, rot: a, spin: (Math.random() - 0.5) * 24, life: 0.45 + Math.random() * 0.2, max: 0.65, col: i % 3 ? "#9aa1ab" : dark(col, 0.8), s: 3 + Math.random() * 3 });
      }
      impact2(x, y, "#fff2c0");
      impact2(x, y, "#ffd27a");
      add({ k: "ring", x, y, vx: 0, vy: 0, rot: 0, life: 0.2, max: 0.2, s: r * 2, col: "#e8eef8" });
    } else if (P2.deathFx === "dissolve") {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * 6.283;
        add({ k: "wisp", x: x + Math.cos(a) * r * 0.6, y: y + Math.sin(a) * r * 0.6, vx: Math.cos(a) * 20, vy: -40 - Math.random() * 40, drag: 0.8, grav: -40, rot: a, spin: 4, life: 0.6 + Math.random() * 0.3, max: 0.9, col: i % 2 ? "#c9a4ff" : "#7df1ff", s: 3 + Math.random() * 2 });
      }
      add({ k: "ghost", x, y, vx: 0, vy: -30, drag: 0.9, rot: 0, life: 0.4, max: 0.4, s: r * 1.1, col: "#b48aff" });
    } else if (P2.deathFx === "breakup" || P2.deathFx === "bossdeath") {
      const boss = P2.deathFx === "bossdeath", n = boss ? 18 : 12;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, sp = 120 + Math.random() * 220;
        add({ k: "chunk", x: x + (Math.random() - 0.5) * r, y: y + (Math.random() - 0.5) * r * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, grav: 520, drag: 0.88, rot: a, spin: (Math.random() - 0.5) * 10, life: 0.7 + Math.random() * 0.5, max: 1.2, col: i % 3 ? "#4a3c30" : dark(col, 0.7), s: 5 + Math.random() * (boss ? 9 : 6) });
      }
      blast(x, y, r * (boss ? 1.6 : 1.1), boss ? "#ffb04a" : null);
      if (boss) {
        add({ k: "pillar", x, y, vx: 0, vy: 0, rot: 0, life: 1.1, max: 1.1, s: r * 1.4 });
        setTimeout(() => blast(x + r * 0.6, y - r * 0.3, r, "#ffd27a"), 180);
        setTimeout(() => blast(x - r * 0.5, y + r * 0.2, r * 1.2, "#ff8a3a"), 360);
        kick(10);
      } else kick(Math.min(7, r / 8));
    }
  }
  function hitFx(x, y, pk) {
    const P2 = FX_PROFILES[pk] || FX_PROFILES.creature;
    if (P2.hitFx === "flesh") {
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * 6.283, sp = 50 + Math.random() * 60;
        add({ k: "drop", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, grav: 500, drag: 0.85, rot: 0, life: 0.2, max: 0.2, col: P2.ichor, s: 1.6 });
      }
    } else if (P2.hitFx === "spark") impact2(x, y, "#ffe9a8");
    else if (P2.hitFx === "wisp") add({ k: "wisp", x, y, vx: 0, vy: -30, drag: 0.8, rot: 0, spin: 3, life: 0.3, max: 0.3, col: "#c9a4ff", s: 2.5 });
  }
  function impact2(x, y, col) {
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * 6.283, sp = 90 + Math.random() * 90;
      add({ k: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.7, rot: a, life: 0.14 + Math.random() * 0.08, max: 0.22, col: col || "#fff6d0", s: 1.6 });
    }
  }
  function blast(x, y, r, col) {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * 6.283, sp = r * (1 + Math.random() * 2);
      add({ k: "smoke", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, drag: 0.6, grav: -30, rot: 0, life: 0.6 + Math.random() * 0.4, max: 1, s: r * (0.25 + Math.random() * 0.2) });
    }
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * 6.283, sp = 200 + Math.random() * 220;
      add({ k: "ember", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, grav: 380, drag: 0.85, rot: 0, life: 0.45 + Math.random() * 0.3, max: 0.75, col: col || "#ffb04a", s: 2 });
    }
    add({ k: "ring", x, y, vx: 0, vy: 0, rot: 0, life: 0.3, max: 0.3, s: r * 1.5, col: col || "#ffe0a0" });
  }
  function drawParticles(g2) {
    for (const p of P) {
      const k = p.life / p.max;
      if (p.k === "drop") {
        g2.globalAlpha = Math.min(1, k * 2);
        g2.fillStyle = p.col;
        g2.beginPath();
        g2.arc(p.x, p.y, p.s, 0, 7);
        g2.fill();
        g2.globalAlpha = 1;
        continue;
      }
      if (p.k === "ash") {
        g2.save();
        g2.globalAlpha = 0.4 * k;
        g2.fillStyle = "#5a524c";
        g2.beginPath();
        g2.arc(p.x, p.y, p.s * (1.5 - k * 0.5), 0, 7);
        g2.fill();
        g2.restore();
        continue;
      }
      if (p.k === "stain") {
        g2.save();
        g2.globalAlpha = 0.35 * Math.min(1, k * 2);
        g2.fillStyle = p.col;
        g2.translate(p.x, p.y);
        g2.rotate(p.rot);
        g2.beginPath();
        g2.ellipse(0, 0, p.s * 1.3, p.s * 0.55, 0, 0, 7);
        g2.fill();
        g2.restore();
        continue;
      }
      if (p.k === "plate" || p.k === "chunk") {
        g2.save();
        g2.translate(p.x, p.y);
        g2.rotate(p.rot);
        g2.globalAlpha = Math.min(1, k * 2.5);
        g2.fillStyle = p.col;
        if (p.k === "plate") {
          g2.beginPath();
          g2.moveTo(-p.s, -p.s * 0.5);
          g2.lineTo(p.s, -p.s * 0.2);
          g2.lineTo(p.s * 0.4, p.s * 0.6);
          g2.lineTo(-p.s * 0.7, p.s * 0.4);
          g2.closePath();
          g2.fill();
          g2.fillStyle = "rgba(255,255,255,.6)";
          g2.fillRect(-p.s * 0.8, -p.s * 0.45, p.s * 1.2, 1);
        } else {
          g2.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
          g2.fillStyle = "rgba(0,0,0,.35)";
          g2.fillRect(-p.s / 2, p.s * 0.15, p.s, p.s * 0.18);
        }
        g2.restore();
        continue;
      }
      if (p.k === "wisp") {
        g2.save();
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = k * 0.8;
        g2.fillStyle = p.col;
        g2.beginPath();
        g2.arc(p.x + Math.sin(p.rot) * 4, p.y, p.s * (0.6 + k * 0.6), 0, 7);
        g2.fill();
        g2.restore();
        continue;
      }
      if (p.k === "ghost") {
        g2.save();
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = k * 0.5;
        g2.strokeStyle = p.col;
        g2.lineWidth = 2;
        g2.beginPath();
        g2.arc(p.x, p.y, p.s * (1.6 - k * 0.6), 0, 7);
        g2.stroke();
        g2.restore();
        continue;
      }
      if (p.k === "pillar") {
        g2.save();
        g2.globalCompositeOperation = "lighter";
        const lg = g2.createLinearGradient(p.x - p.s, 0, p.x + p.s, 0);
        lg.addColorStop(0, "rgba(255,200,120,0)");
        lg.addColorStop(0.5, "rgba(255,235,190," + 0.7 * k + ")");
        lg.addColorStop(1, "rgba(255,200,120,0)");
        g2.fillStyle = lg;
        g2.fillRect(p.x - p.s, 0, p.s * 2, p.y + 20);
        g2.restore();
        continue;
      }
      if (p.k === "shard") {
        g2.save();
        g2.translate(p.x, p.y);
        g2.rotate(p.rot);
        g2.globalAlpha = Math.min(1, k * 2);
        g2.fillStyle = p.col;
        g2.beginPath();
        g2.moveTo(-p.s, -p.s * 0.6);
        g2.lineTo(p.s, 0);
        g2.lineTo(-p.s * 0.5, p.s * 0.7);
        g2.closePath();
        g2.fill();
        g2.fillStyle = "rgba(255,255,255,.55)";
        g2.fillRect(-p.s * 0.6, -p.s * 0.35, p.s * 0.6, 1);
        g2.restore();
      } else if (p.k === "flash") {
        g2.save();
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = k;
        g2.fillStyle = "#ffffff";
        g2.beginPath();
        g2.arc(p.x, p.y, p.s * (1.2 - k * 0.4), 0, 7);
        g2.fill();
        g2.restore();
      } else if (p.k === "ring") {
        g2.save();
        g2.globalAlpha = k * 0.85;
        g2.strokeStyle = p.col;
        g2.lineWidth = 1 + 3 * k;
        g2.beginPath();
        g2.arc(p.x, p.y, p.s * (1 - k * 0.65), 0, 7);
        g2.stroke();
        g2.restore();
      } else if (p.k === "spark" || p.k === "ember") {
        g2.save();
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = k;
        g2.strokeStyle = p.col;
        g2.lineWidth = p.s;
        g2.lineCap = "round";
        g2.beginPath();
        g2.moveTo(p.x, p.y);
        g2.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        g2.stroke();
        g2.restore();
      } else if (p.k === "smoke") {
        g2.save();
        g2.globalAlpha = 0.35 * k;
        g2.fillStyle = "#4a4248";
        g2.beginPath();
        g2.arc(p.x, p.y, p.s * (1.6 - k * 0.6), 0, 7);
        g2.fill();
        g2.restore();
      }
    }
  }
  function scanFx(G2) {
    let pops = 0;
    for (const f of G2.fx) {
      if (f._j) continue;
      f._j = 1;
      if (f.k === "pop") {
        if (pops++ < 10) deathFx(f.x, f.y, f.col || "#888888", f.r, f.pf || "creature");
      } else if (f.k === "hit") {
        if (!f.pf) impact2(f.x, f.y, f.col);
      } else if (f.k === "boom") {
        blast(f.x, f.y, f.r || 40, f.col);
        if ((f.r || 0) >= 70) kick(Math.min(8, f.r / 14));
      }
    }
  }
  var extra = 0;
  function kick(a) {
    extra = Math.max(extra, a);
  }
  function shakeOffset(G2, dt, low2) {
    extra = Math.max(0, extra - dt * 24);
    if (reducedMotion()) return [0, 0];
    const m = Math.min(Math.max(G2.shake || 0, extra), 10) * (low2 ? 0.5 : 1);
    if (m < 0.05) return [0, 0];
    const t = now() * 38;
    return [(Math.sin(t) + Math.sin(t * 1.7 + 1.3) * 0.5) * m * 0.55, (Math.cos(t * 1.3) + Math.sin(t * 2.3 + 0.7) * 0.5) * m * 0.55];
  }
  var white = /* @__PURE__ */ new WeakMap();
  function whiteOf(c) {
    let w = white.get(c);
    if (w) return w;
    w = document.createElement("canvas");
    w.width = c.width;
    w.height = c.height;
    const g2 = w.getContext("2d");
    g2.drawImage(c, 0, 0);
    g2.globalCompositeOperation = "source-in";
    g2.fillStyle = "#ffffff";
    g2.fillRect(0, 0, w.width, w.height);
    white.set(c, w);
    return w;
  }
  var hitBudget = 14;
  function bloonFeel(b) {
    const t = now();
    if (b._lt !== void 0 && (b._lt !== b.type || b._lh !== void 0 && b.hp < b._lh)) {
      b._fl = t;
      if (b._lt === b.type && hitBudget > 0) {
        hitBudget--;
        const pk = profileKey(b.type, b);
        hitFx(b.x, b.y, pk);
        sfx.hit && sfx.hit(FX_PROFILES[pk].hitSfx);
      }
    }
    b._lt = b.type;
    b._lh = b.hp;
    return b._fl ? Math.max(0, 1 - (t - b._fl) / 0.12) : 0;
  }

  // js/mastery.js
  var CAT = { kaed: "primary", kerrig: "primary", nessa: "primary", pell: "primary", miren: "primary", ondra: "military", syla: "military", joryn: "military", vessa: "primary", orlan: "magic", ismer: "magic", taren: "magic", adeyo: "magic", wenna: "support", twen: "support" };
  var COLS = [["primary", "Primary"], ["military", "Military"], ["magic", "Magic"], ["support", "Support"]];
  var PERKS = [
    { id: "cash", col: "primary", name: "Bonus Starting Cash", desc: "+$200 starting cash.", cost: 1 },
    { id: "freekaed", col: "primary", name: "Free First Javelineer", desc: "Your first Kaed each game costs $0.", cost: 1 },
    { id: "edges", col: "primary", name: "Sharper Edges", desc: "+1 pierce for Primary towers.", cost: 2 },
    { id: "hands", col: "primary", name: "Drilled Hands", desc: "Primary towers attack 5% faster.", cost: 2, req: "edges" },
    { id: "ordnance", col: "military", name: "Heavy Ordnance", desc: "+10% damage to MOAB-class for Military towers.", cost: 1 },
    { id: "overclock", col: "military", name: "Overclocked Abilities", desc: "All ability cooldowns 15% shorter.", cost: 2 },
    { id: "eagle", col: "military", name: "Eagle Eye", desc: "+10% range for Military towers.", cost: 1 },
    { id: "supply", col: "military", name: "Supply Line", desc: "+$50 at the end of every round.", cost: 2, req: "eagle" },
    { id: "resonance", col: "magic", name: "Arcane Resonance", desc: "+10% range for Magic towers.", cost: 1 },
    { id: "shield", col: "magic", name: "Mana Shield", desc: "25 shield lives absorb leaks first and regrow 5 each round.", cost: 2 },
    { id: "deepmana", col: "magic", name: "Deep Mana", desc: "Mana Shield holds 50 and regrows 10 each round.", cost: 2, req: "shield" },
    { id: "focus", col: "magic", name: "Spell Focus", desc: "Magic towers attack 7% faster.", cost: 1 },
    { id: "heroic", col: "support", name: "Heroic Training", desc: "Heroes start at Level 3 and gain 15% more XP.", cost: 2 },
    { id: "discount", col: "support", name: "Mastery Discounts", desc: "Towers cost 5% less. Selling refunds 75%.", cost: 1 },
    { id: "market", col: "support", name: "Market Boom", desc: "+15% cash from Twen.", cost: 1 },
    { id: "spikes", col: "support", name: "Spike Masters", desc: "Spike piles get +3 pierce and last 50% longer.", cost: 1 }
  ];
  var KEY = "pf-mastery";
  var MKEY = "pf-medals";
  function loadM() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d) return d;
    } catch (e) {
    }
    return { points: 0, owned: {} };
  }
  function saveM(d) {
    try {
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) {
    }
  }
  function grant(n) {
    const d = loadM();
    d.points += n;
    saveM(d);
    return d;
  }
  function buyPerk(id) {
    const d = loadM(), p = PERKS.find((x) => x.id === id);
    if (!p || d.owned[id] || d.points < p.cost || p.req && !d.owned[p.req]) return false;
    d.points -= p.cost;
    d.owned[id] = true;
    saveM(d);
    return true;
  }
  function resetM() {
    const d = loadM();
    for (const id in d.owned) {
      const p = PERKS.find((x) => x.id === id);
      if (p) d.points += p.cost;
    }
    d.owned = {};
    saveM(d);
    return d;
  }
  function loadMedals() {
    try {
      return JSON.parse(localStorage.getItem(MKEY) || "{}");
    } catch (e) {
      return {};
    }
  }
  function awardMedal(map, diff) {
    const m = loadMedals();
    m[map] = m[map] || {};
    m[map][diff] = true;
    try {
      localStorage.setItem(MKEY, JSON.stringify(m));
    } catch (e) {
    }
  }
  var ABIL_ICON = { jstorm: "tempest-diadem", legion: "hundred-stars", btemp: "greatsword-slash", estorm: "orbit-cinders", brain: "starglass-rosary", btempest: "needle-swarm", payload: "spire-lance", payload2: "starfall", snow: "tide-shards", azero: "clarion-gaze", phoenix: "second-wind", phoenix2: "sunforged-requiem", cache: "chest", covert: "lucky-star", cta: "vesper-peal", vigil: "banked-caldera", tax: "armory-pickup", mono: "armory-gold", tonic: "myrrh-veil", ttrans: "collapsing-firmament", sabo: "undertow-covenant", gsabo: "waxen-vow", quick: "brass-thunder", deadeye: "critical-ash", rally: "bellstroke", judge: "last-vow", snare: "iron-bark", vstorm: "litany-coil", sstorm: "uncounted-needles", carpet: "cinder-field", annih: "cathedral-breaker", annih2: "unending-vigil", dshift: "grave-sigil", dshift2: "sunken-nave", mstrike: "ash-thurible", mstorm: "uncounted-coals", bounty: "field-medkit", apex: "armory-banish", meteor: "prayer-knot", carpetB: "dread-barrage", orbital: "orbital-lance", solar: "solar-cataclysm", bastion: "bastion-storm", overclk: "overclock-core", siphon: "siphon-surge" };

  // js/engine.js
  init_registry();

  // src/core/kitctx.js
  function makeCtx(api2) {
    const G2 = () => api2.G();
    const alive = () => G2().bloons.filter((b) => !b.dead);
    const progress2 = (b) => b.d / G2().map.built[b.path].length;
    const MODES2 = ["first", "last", "close", "strong"];
    const ctx3 = {
      get G() {
        return G2();
      },
      get time() {
        return G2().time;
      },
      sfx: api2.sfx,
      BT,
      enemies: alive,
      def: (e) => BT[e.type],
      code: (e) => BT[e.type].code,
      isCarrier: (e) => !!BT[e.type].moab,
      isTank: (e) => !!BT[e.type].tank,
      isBoss: (e) => !!(BT[e.type].finale || BT[e.type].boss),
      progress: progress2,
      // enemies a tower can see in range, best first (mode: 'first' | 'last' | 'close' | 'strong', default = the tower's own mode)
      targets(t, mode, o = {}) {
        const x = o.x ?? t.x, y = o.y ?? t.y, r = o.range ?? t.eff.range, camo = o.camo ?? t.eff.camo;
        const m = mode || MODES2[t.mode || 0];
        const out2 = [];
        for (const b of G2().bloons) {
          if (b.dead || b.camo && !camo) continue;
          const d = Math.hypot(b.x - x, b.y - y);
          if (d > r + BT[b.type].r) continue;
          out2.push([b, m === "first" ? progress2(b) : m === "last" ? -progress2(b) : m === "close" ? -d : BT[b.type].tier * 10 + progress2(b) + (b.hp || 0) * 1e-4]);
        }
        out2.sort((a, b) => b[1] - a[1]);
        return out2.map((p) => p[0]);
      },
      target(t, o) {
        return api2.pickTarget(t, o ? Object.assign({}, t.eff, o) : t.eff);
      },
      inRadius(x, y, r, camo = true) {
        const out2 = [];
        for (const b of G2().bloons) if (!b.dead && (!b.camo || camo) && Math.hypot(b.x - x, b.y - y) <= r + BT[b.type].r * 0.6) out2.push(b);
        return out2;
      },
      nearest: (x, y, r, skip, camo) => api2.nearestBloon(x, y, r, skip, camo),
      // center of the densest group of visible enemies within range (for meteors, stars and the like)
      densest(t, range, r = 50) {
        const list = ctx3.targets(t, "first", { range });
        let best = null, bn = 0;
        for (const a of list.slice(0, 60)) {
          let n = 0;
          for (const b of list) if (Math.abs(b.x - a.x) < r && Math.hypot(b.x - a.x, b.y - a.y) < r) n++;
          if (n > bn) {
            bn = n;
            best = a;
          }
        }
        return best ? { x: best.x, y: best.y, n: bn, e: best } : null;
      },
      src: (t, extra2) => api2.srcOf(t, t.eff, extra2),
      // damage one enemy; returns true when that hit defeated it
      damage(e, amt, dtype, src, raw) {
        if (!e || e.dead) return false;
        api2.hit(e, amt, dtype ? Object.assign({}, src, { dtype }) : src, null, raw);
        return !!e.dead;
      },
      project(t, target, o = {}) {
        const s = api2.srcOf(t, t.eff, o);
        const x = o.x ?? t.x, y = o.y ?? t.y - 14;
        const ang = o.ang ?? Math.atan2(target.y - y, target.x - x);
        api2.spawnProj(s, x, y, ang, target);
        return api2.lastProj();
      },
      status(e, id, dur, p = {}) {
        if (!e || e.dead) return;
        const d = BT[e.type], g2 = G2();
        if (id === "slow") {
          if (d.bad) return;
          if (d.moab && !p.carriers) return;
          e.slowT = Math.max(e.slowT, dur);
          e.slowM = Math.min(e.slowM, 1 - (p.amt ?? 0.3));
        } else if (id === "stun" || id === "hold") {
          if (d.bad) return;
          if (d.moab && !p.carriers && id !== "hold") return;
          e.stun = Math.max(e.stun, dur);
        } else if (id === "freeze") {
          if (d.moab || d.imm.includes("frost")) return;
          e.frozen = Math.max(e.frozen, dur);
        } else if (id === "burn") {
          e.burnDps = Math.max(e.burnDps, p.dps || 1);
          e.burnT = Math.max(e.burnT, dur);
          e.burnSrc = p.src || {};
        } else if (id === "unveil") {
          if (e.type === "ddt" && !p.carriers) return;
          if (d.finale) return;
          e.camo = false;
        } else if (id === "unplate") {
          if (e.fort && (!d.moab || p.carriers)) {
            e.fort = false;
            if (e.hp) {
              e.hp = Math.ceil(e.hp / 2);
              e.maxhp = Math.ceil(e.maxhp / 2);
            }
          }
        } else if (id === "unregrow") {
          e.regrow = false;
        } else if (id === "knock") {
          if (d.bad) return;
          if (d.moab && !p.carriers) return;
          e.d = Math.max(0, e.d - (p.amt || 10));
        } else if (id === "mark") {
          e.marks = e.marks || {};
          e.marks[p.key || "mark"] = g2.time + dur;
        }
      },
      towersNear(x, y, r, except) {
        return G2().towers.filter((o) => o !== except && Math.hypot(o.x - x, o.y - y) <= r);
      },
      // timed buff on other towers: mods = { rate (multiplier, 0.8 = 20% faster), dmg, pierce, range (multiplier), camo }
      buff(towers, mods, dur) {
        const g2 = G2();
        for (const o of towers) {
          o.kbuf = o.kbuf || {};
          o.kbuf[mods.id || "k"] = Object.assign({ until: g2.time + dur }, mods);
        }
        g2.dirty = true;
      },
      cash(n) {
        if (G2().chimps) return;
        api2.earn(n);
      },
      lives(n) {
        const g2 = G2();
        if (g2.chimps && n > 0) return;
        g2.lives += n;
      },
      fx(o) {
        const g2 = G2();
        if (g2.fx.length < 430 || o.k === "banner" || o.k === "callout") g2.fx.push(o);
      },
      on(ev, fn) {
        const g2 = G2();
        (g2.kitOn[ev] || (g2.kitOn[ev] = [])).push(fn);
      },
      spawnAlly(a) {
        const g2 = G2();
        a.life = a.life ?? 1e9;
        g2.allies.push(a);
        return a;
      },
      trackPoints: (t, range) => api2.trackPts(t, range),
      posAt: (path, d) => api2.posAt(G2().map.built[path], d),
      paths: () => G2().map.built,
      rng: () => Math.random()
    };
    return ctx3;
  }

  // src/core/bosses.js
  function bossTick(b, dt, G2, api2) {
    const frac = b.maxhp ? b.hp / b.maxhp : 1;
    const spawn = (type, n, gap, mods) => {
      for (let i = 0; i < n; i++) {
        const c = api2.makeBloon(type, mods || {}, b.path, Math.max(0, b.d - 20 - i * gap));
        G2.bloons.push(c);
      }
    };
    if (b.type === "dc") {
      b.tide = b.tide ?? 0;
      const th = [0.75, 0.5, 0.25];
      while (b.tide < 3 && frac <= th[b.tide]) {
        b.tide++;
        spawn("ceramic", 6, 10);
        G2.fx.push({ k: "banner", txt: "Tidecall", life: 1.4, max: 1.4 });
        G2.fx.push({ k: "ring", x: b.x, y: b.y, r: 20, R: 160, life: 0.8, max: 0.8, col: "#5ad0e0" });
        api2.sfx && api2.sfx.horn && api2.sfx.horn();
      }
      b.croz = (b.croz ?? 8) - dt;
      if (b.croz <= 0) {
        b.croz = 15;
        const near2 = G2.towers.filter((t) => !t.def.hero || true).filter((t) => !(t.base && t.base.boarHide)).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y)).slice(0, 3);
        for (const t of near2) {
          t.stunT = G2.time + 2;
          G2.fx.push({ k: "bolt", x: b.x, y: b.y - 40, x2: t.x, y2: t.y - 20, life: 0.4, max: 0.4 });
        }
        G2.crozier = (G2.crozier || 0) + 1;
      }
    } else if (b.type === "ur") {
      G2.regnant = b;
      const ph = frac > 0.66 ? 1 : frac > 0.33 ? 2 : 3;
      if (ph !== b.phase) {
        b.phase = ph;
        if (ph > 1) {
          G2.fx.push({ k: "banner", txt: ph === 2 ? "The Regnant calls the Gloamwings" : "The Regnant moves", life: 1.8, max: 1.8 });
          api2.sfx && api2.sfx.horn && api2.sfx.horn();
        }
      }
      if (ph >= 2) {
        b.summ = (b.summ ?? 2) - dt;
        if (b.summ <= 0) {
          b.summ = 20;
          spawn("ddt", 4, 24);
        }
      }
      if (ph === 3) {
        b.speedMul = 2;
        b.veilT = (b.veilT ?? 10) - dt;
        if (b.veilT <= 0) b.veilT = 10;
        b.camo = b.veilT > 7;
      } else b.speedMul = 1;
    } else if (b.type === "bad") {
      if (frac < 0.5) {
        b.gown = (b.gown ?? 0) - dt;
        if (b.gown <= 0) {
          b.gown = 2;
          spawn("pink", 1, 0);
        }
      }
    }
  }

  // js/engine.js
  var STEP = 1 / 60;
  var BASE_SPEED = 72;
  var MODES = ["First", "Last", "Close", "Strong"];
  var DIFFS = { easy: { name: "Easy", rounds: 40, lives: 200, cost: 0.85 }, medium: { name: "Medium", rounds: 60, lives: 150, cost: 1 }, hard: { name: "Hard", rounds: 80, lives: 100, cost: 1.08 }, elite: { name: "Elite", rounds: 100, lives: 50, cost: 1.2 }, chimps: { name: "CHIMPS", rounds: 100, lives: 1, cost: 1.08, chimps: true }, impop: { name: "Impoppable", rounds: 100, lives: 1, cost: 1.2, impop: true }, boss: { name: "Boss", rounds: 120, lives: 150, cost: 1, boss: true, cash: 850 }, halfcash: { name: "Half Cash", rounds: 60, lives: 150, cost: 1, half: true }, dblhp: { name: "Double HP MOABs", rounds: 60, lives: 150, cost: 1, dbl: true }, apop: { name: "Apopalypse", rounds: 60, lives: 150, cost: 1, apop: true }, deflation: { name: "Deflation", rounds: 60, lives: 150, cost: 1, defl: true, cash: 2e4, start: 30 }, sandbox: { name: "Sandbox", rounds: 1e9, lives: 99999, cost: 1, sandbox: true } };
  var G = null;
  var uid = 1;
  var DEF = { range: 150, rate: 1, dmg: 1, pierce: 1, speed: 500, count: 1, spread: 0, dtype: "sharp", camo: false, seek: false, bounce: 0, splash: 0, moab: 0, cer: 0, slow: 0, slowDur: 0, burn: 0, burnDur: 0, stun: 0, moabStun: 0, knock: 0, moabKnock: 0, life: 1, size: 1, freeze: 0, frag: 0, cluster: 0, shards: 0, brittle: 0, critEvery: 0, critDmg: 0, cripple: 0 };
  var price = (c) => Math.max(5, Math.round(c * DIFFS[G.diff].cost / 5) * 5);
  function newGame(mapIdx, diff, heroId) {
    const map = MAPS[mapIdx], d = DIFFS[diff];
    const M = d.chimps ? {} : loadM().owned;
    G = { M, powers: { spikes: 2, trap: 2, time: 2, boost: 2, cash: 2 }, timeStop: 0, bossMode: !!d.boss, boss: null, bossKills: 0, surges: 0, chimps: !!d.chimps, livesLost: 0, sandbox: !!d.sandbox, freeKaed: !!M.freekaed, shield: M.shield ? M.deepmana ? 50 : 25 : 0, shieldMax: M.shield ? M.deepmana ? 50 : 25 : 0, sbQueue: [], blackHoleCd: 0, map, mapIdx, diff, heroId: heroId || "corvin", coins: [], cashEarned: 0, sabotage: 0, sabMult: 1, sabWeaken: 1, showNums: true, hover: null, stickies: [], cash: d.cash || 650, lives: d.lives, round: 0, maxRound: d.rounds, towers: [], bloons: [], projs: [], fx: [], fields: [], phoenixes: [], spawns: [], running: false, time: 0, rtime: 0, speed: 1, auto: false, pops: 0, over: false, won: false, freeplay: false, paused: false, spawnIdx: 0, events: [], dirty: true, stepN: 0, heroPlaced: false };
    if (M.cash) G.cash += 200;
    G.impop = !!d.impop;
    G.cleared = [];
    G.totems = [];
    G.guards = [];
    G.shards = [];
    G.kitOn = {};
    G.allies = [];
    G.startLives = d.lives;
    G.noLeakUntil = 0;
    G.regnant = null;
    G.halfCash = !!d.half;
    G.dblHp = !!d.dbl;
    G.apop = !!d.apop;
    G.defl = !!d.defl;
    if (d.defl) G.cash = d.cash;
    if (d.start) G.round = d.start;
    if (d.sandbox) G.cash = 999999;
    return G;
  }
  function emit(type, data) {
    G.events.push({ type, ...data });
  }
  function defOf(id) {
    return HEROES.find((h) => h.id === id) || TOWERS.find((t) => t.id === id) || TOWERS.find((t) => t.legacyId === id);
  }
  function earn(n) {
    if (G.defl) {
      G.deflBlocked = (G.deflBlocked || 0) + n;
      return;
    }
    if (G.halfCash) n *= 0.5;
    G.cash += n;
    G.cashEarned += n;
  }
  function baseStats(t) {
    const s = Object.assign({}, DEF, JSON.parse(JSON.stringify(t.def.base)), { alts: [] });
    if (t.def.hero) {
      t.def.lv(s, t.lvl, t);
      return s;
    }
    if (t.paragon) {
      t.def.paragon.stats(s);
      paragonScale(s, t.degree || 1);
      return s;
    }
    for (let tier = 1; tier <= 5; tier++) for (let p = 0; p < 3; p++) if (t.tiers[p] >= tier) t.def.paths[p][tier - 1][4](s);
    if (t.def.schema) finalizeStats(t.def, s);
    return s;
  }
  function abilitiesOf(t) {
    const b = t.base;
    return b.abils ? b.abils : b.abil ? [b.abil] : [];
  }
  function refresh(t) {
    t.base = baseStats(t);
    for (const a of abilitiesOf(t)) if (!(a.id in t.acd)) t.acd[a.id] = a.cd * 0.35;
    G.dirty = true;
  }
  function canPlace(def, x, y) {
    const f = def.foot;
    if (x < f || y < f || x > W - f || y > H - f) return false;
    const tw = G.map.trackW / 2 + f * 0.55;
    for (const p of G.map.built) if (distToPath(p, x, y) < tw) return false;
    const wet = (o) => o.k === "water" || o.k === "canal";
    if (G.map.sea) {
      const onIsl = G.map.obstacles.some((o) => o.k === "island" && inObs(o, x, y, def.waterOnly ? f * 0.3 : -f * 0.35));
      if (def.waterOnly ? onIsl : !def.amphibious && !onIsl) return false;
    } else if (def.waterOnly && !G.map.obstacles.some((o) => wet(o) && inObs(o, x, y, -f * 0.35))) return false;
    for (const o of G.map.obstacles) {
      if (o.k === "island") continue;
      if (o.rem && G.cleared && G.cleared.includes(o.rid)) continue;
      if (def.waterOnly && o.k === "river") continue;
      if ((def.waterOnly || def.amphibious) && wet(o)) continue;
      if (o.c) {
        if (Math.hypot(x - o.c[0], y - o.c[1]) < o.c[2] + f * 0.45) return false;
      } else {
        const [rx, ry, rw, rh] = o.r;
        const cx = Math.max(rx, Math.min(x, rx + rw)), cy = Math.max(ry, Math.min(y, ry + rh));
        if (Math.hypot(x - cx, y - cy) < f * 0.6) return false;
      }
    }
    for (const t of G.towers) if (Math.hypot(t.x - x, t.y - y) < (f + t.def.foot) * 0.92) return false;
    return true;
  }
  function buyCost(def, x, y) {
    let disc = 0;
    for (const w of G.towers) if (w.base.support && w.base.support.buyDiscount && Math.hypot(w.x - x, w.y - y) <= w.base.range) disc = Math.max(disc, w.base.support.buyDiscount);
    if (def.id === "kaed" && G.freeKaed) return 0;
    return price(def.cost * (1 - disc) * (G.M.discount ? 0.95 : 1));
  }
  function place(def, x, y) {
    if (def.hero && G.towers.some((t2) => t2.def.hero)) return null;
    const cost = buyCost(def, x, y);
    if (!canPlace(def, x, y) || G.cash < cost) return null;
    G.cash -= cost;
    const t = { id: uid++, def, x, y, tiers: [0, 0, 0], spent: cost, pops: 0, cd: 0.2, altT: {}, mode: 0, camoPri: false, face: 1, anim: 0, acd: {}, aact: {}, shots: 0, lvl: 1, xp: 0, ang: 0, coinQ: [] };
    if (def.id === "kaed" && G.freeKaed) G.freeKaed = false;
    if (def.hero && G.M.heroic) t.lvl = 3;
    refresh(t);
    G.towers.push(t);
    sfx.place();
    emit("place", { t });
    return t;
  }
  function upgradeInfo(t, p) {
    if (t.def.hero) return { state: "none" };
    const cur = t.tiers[p];
    if (cur >= 5) return { state: "max" };
    const others = [0, 1, 2].filter((i) => i !== p);
    const lockedOther = cur === 0 && others.every((i) => t.tiers[i] > 0);
    const capped = cur + 1 > 2 && others.some((i) => t.tiers[i] > 2);
    const u = t.def.paths[p][cur];
    const cost = price(u[1] * (1 - (t.eff ? t.eff.discount || 0 : 0)));
    if (lockedOther || capped) return { state: "locked", u, cost, tier: cur + 1 };
    return { state: G.cash >= cost ? "ok" : "poor", u, cost, tier: cur + 1 };
  }
  function upgrade(t, p) {
    const inf = upgradeInfo(t, p);
    if (inf.state !== "ok") {
      sfx.deny();
      return false;
    }
    G.cash -= inf.cost;
    t.spent += inf.cost;
    t.tiers[p]++;
    refresh(t);
    sfx.upgrade();
    emit("upgrade", { t, p });
    burst2(t, ["#ffd23a", "#4fd1ff", "#ff6b9a"][p], inf.u[0]);
    return true;
  }
  function burst2(t, col, txt) {
    G.fx.push({ k: "ring", x: t.x, y: t.y, r: 10, R: 70, life: 0.5, max: 0.5, col });
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * 6.283;
      G.fx.push({ k: "spark", x: t.x, y: t.y - 20, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160 - 60, col, life: 0.6, max: 0.6 });
    }
    if (txt) G.fx.push({ k: "callout", x: t.x, y: t.y - 70, txt, col, life: 1.4, max: 1.4 });
  }
  function heroLevelUp(t) {
    if (!t.def.hero || t.lvl >= 20) return false;
    const c = heroLevelCost(t);
    if (G.cash < c) {
      sfx.deny();
      return false;
    }
    G.cash -= c;
    t.spent += c;
    t.xp = HERO_XP(t.lvl);
    t.lvl++;
    refresh(t);
    sfx.upgrade();
    burst2(t, "#c58cff", "Level " + t.lvl);
    return true;
  }
  function paragonScale(s, deg) {
    const k = 1 + deg / 100;
    s.dmg = Math.round(s.dmg * k + Math.floor(deg / 10));
    s.pierce = Math.round(s.pierce * (1 + deg / 50));
    s.rate /= 1 + deg * 6e-3;
    s.moab = Math.round((s.moab || 0) * k);
    s.boss = 1 + deg * 0.02;
    if (s.orbit) s.orbit.dmg = Math.round(s.orbit.dmg * k);
    for (const a of s.alts || []) if (a.dmg) a.dmg = Math.round(a.dmg * k);
  }
  function paragonInfo(t) {
    const P2 = t.def.paragon;
    if (!P2 || t.paragon || t.def.hero || !G) return null;
    if (!t.tiers.some((x) => x >= 5)) return null;
    if (G.towers.some((o) => o.paragon && o.def.id === t.def.id)) return null;
    const same = G.towers.filter((o) => o.def.id === t.def.id && !o.paragon);
    const has = [0, 1, 2].map((p) => same.some((o) => o.tiers[p] >= 5));
    const cost = G.sandbox ? 0 : price(P2.cost);
    const ready2 = has.every(Boolean);
    return { ready: ready2, has, cost, ok: ready2 && G.cash >= cost, P: P2, same, degree: paragonDegree(same) };
  }
  function paragonDegree(list) {
    let pops = 0, spent = 0, tiers = 0;
    for (const o of list) {
      pops += o.pops;
      spent += o.spent;
      tiers += o.tiers[0] + o.tiers[1] + o.tiers[2];
    }
    const power = Math.min(9e4, pops) + spent * 0.15 + Math.max(0, tiers - 21) * 1500;
    return Math.max(1, Math.min(100, 1 + Math.floor(99 * Math.pow(Math.min(1, power / 2e5), 0.55))));
  }
  function makeParagon(t) {
    const inf = paragonInfo(t);
    if (!inf || !inf.ok) {
      sfx.deny();
      return null;
    }
    G.cash -= inf.cost;
    let pops = 0, spent = inf.cost;
    for (const o of inf.same) {
      pops += o.pops;
      spent += o.spent;
    }
    G.towers = G.towers.filter((o) => !inf.same.includes(o));
    G.phoenixes = G.phoenixes.filter((p2) => !inf.same.includes(p2.t));
    const p = { id: uid++, def: t.def, x: t.x, y: t.y, tiers: [5, 5, 5], paragon: true, degree: inf.degree, spent, pops, dmgDone: 0, cd: 0.4, altT: {}, mode: t.mode, camoPri: false, face: t.face, anim: 0, acd: {}, aact: {}, shots: 0, lvl: 1, xp: 0, ang: 0, coinQ: [] };
    refresh(p);
    G.towers.push(p);
    G.paragons = (G.paragons || 0) + 1;
    G.fx.push({ k: "flash", col: "rgba(255,240,255,.75)", life: 0.8, max: 0.8 });
    for (let i = 0; i < 3; i++) G.fx.push({ k: "ring", x: p.x, y: p.y, r: 10 + i * 20, R: 260 + i * 120, life: 0.9 + i * 0.25, max: 0.9 + i * 0.25, col: ["#ffd23a", "#c58cff", "#7df1ff"][i] });
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * 6.283;
      G.fx.push({ k: "spark", x: p.x, y: p.y - 20, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320 - 60, col: i % 2 ? "#ffd23a" : "#c58cff", life: 0.9, max: 0.9 });
    }
    G.fx.push({ k: "callout", x: p.x, y: p.y - 90, txt: inf.P.name + "  Degree " + inf.degree, col: "#ffd23a", life: 2.4, max: 2.4 });
    G.shake = 14;
    sfx.horn();
    sfx.ability();
    emit("paragon", { t: p });
    return p;
  }
  var sellValue = (t) => Math.floor(t.spent * ((G.M.discount ? 0.75 : 0.7) + (G.towers.some((w) => w !== t && w.base && w.base.favored && Math.hypot(w.x - t.x, w.y - t.y) <= w.base.range) ? 0.1 : 0)));
  function sell(t) {
    if (G.chimps) {
      sfx.deny();
      return false;
    }
    G.cash += sellValue(t);
    G.towers = G.towers.filter((x) => x !== t);
    G.phoenixes = G.phoenixes.filter((p) => p.t !== t);
    G.dirty = true;
    sfx.sell();
    G.fx.push({ k: "text", x: t.x, y: t.y - 30, txt: "+$" + sellValue(t), col: "#ffe066", life: 1, max: 1 });
  }
  function computeEff() {
    G.cdMul = 1 + (G.towers.some((w) => w.paragon && w.def.id === "wenna") ? 0.25 : 0) + (G.towers.some((w) => w.base.energizer) ? 0.25 : 0) + (G.towers.some((w) => w.base.leviathan) ? 0.43 : 0);
    G.reactor = G.towers.some((w) => w.base.reactor);
    const globalRate = G.towers.some((w) => abilitiesOf(w).some((a) => a.type === "globalRate" && w.aact[a.id] > 0));
    for (const t of G.towers) {
      const e = Object.assign({}, t.base);
      let rMul = 1, rate = 1, pierce = 0, dmg = 0, disc = 0, pc = 0;
      if (t.base.kind !== "support") for (const w of G.towers) {
        const sp = w.base.support;
        if (!sp || w === t) continue;
        if (sp.water && !t.def.waterOnly) continue;
        if (!sp.global && Math.hypot(w.x - t.x, w.y - t.y) > w.base.range) continue;
        rMul = Math.max(rMul, sp.range || 1);
        rate = Math.min(rate, sp.rate || 1);
        pierce = Math.max(pierce, sp.pierce || 0);
        dmg = Math.max(dmg, sp.dmg || 0);
        if (sp.camo && !(t.jamT > G.time)) e.camo = true;
        if (sp.lead) e.lead = true;
        if (sp.popFrozen) e.popFrozen = true;
        if (sp.allTypes) {
          e.dtype = "normal";
          e.allTypes = true;
        }
        disc = Math.max(disc, sp.discount || 0);
        pc = Math.max(pc, sp.popCash || 0);
        for (const a of abilitiesOf(w)) if (a.type === "auraRate" && w.aact[a.id] > 0) rate *= a.mult;
      }
      for (const a of abilitiesOf(t)) if (a.type === "rate" && t.aact[a.id] > 0) {
        rate *= a.mult;
        dmg += a.dmg || 0;
      }
      if (t.brew && t.brew.until > G.time) {
        const b = t.brew;
        dmg += b.dmg;
        pierce += b.pierce;
        rMul *= b.range;
        rate *= b.rate;
        if (b.lead) e.lead = true;
        e.moab = (e.moab || 0) + (b.moab || 0);
      }
      if (t.overclock > G.time) rate /= t.ocMul || 1.8;
      if (t.ubStacks) rate /= 1 + 0.04 * t.ubStacks;
      if (t.selfStacks) rate /= 1 + 0.1 * t.selfStacks;
      if (t.transform && t.transform.until > G.time) {
        rate *= t.transform.mult;
        dmg += t.transform.dmg;
      }
      if (t.def.id === "syla") {
        let n = 0;
        for (const w of G.towers) if (w.base.shinobi && Math.hypot(w.x - t.x, w.y - t.y) <= w.base.range) n++;
        rate *= Math.pow(0.9, Math.min(20, n));
      }
      for (const w of G.towers) for (const a of abilitiesOf(w)) if (a.type === "zoneRate" && w.aact[a.id] > 0 && Math.hypot(w.x - t.x, w.y - t.y) <= a.r) rate *= a.mult;
      if (G.totems && !t.def.hero) {
        for (const k of G.totems) if (k.kind === "valor" && Math.hypot(k.x - t.x, k.y - t.y) < 140) {
          const m = k.t.surgeT > G.time ? 2 : 1;
          dmg = Math.max(dmg, m);
          pierce = Math.max(pierce, 2 * m);
          e.valor = m;
        }
      }
      if (globalRate) rate *= 0.5;
      if (t.eclipseT > G.time) rate /= 1.6;
      if (G.airSup > G.time && (t.base.kind === "ace" || t.base.kind === "heli")) rate *= 0.6;
      if (G.overdrive > G.time) rate /= 1.6;
      if (G.boostT > G.time) rate *= 0.5;
      if (t.naval && t.naval.until > G.time) {
        rate *= t.naval.w ? 0.45 : 0.667;
        pierce += t.naval.w ? 4 : 2;
        e.camo = true;
        e.lead = true;
      }
      if (e.eliteDef && G.bloons.some((b) => b.d / G.map.built[b.path].length > 0.75)) rate *= 0.5;
      e.range = t.base.kind === "hitscan" || t.base.kind === "support" || t.base.kind === "farm" ? t.base.range : t.base.range * rMul;
      e.rate = t.base.rate * rate;
      e.pierce = t.base.pierce + pierce;
      e.dmg = (t.base.dmg || 0) + dmg;
      e.discount = disc;
      e.popBonus = pc;
      if (t.base.wrath) e.rate /= 1 + 0.1 * (t.wrath || 0);
      if (t.base.vengeance) e.rate /= 1 + Math.min(1, G.livesLost * 0.02);
      if (t.base.poplust) {
        let n = 1;
        for (const w of G.towers) if (w !== t && w.base.poplust && Math.hypot(w.x - t.x, w.y - t.y) <= 220) n++;
        n = Math.min(5, n);
        e.rate *= Math.pow(0.88, n);
        e.pierce = Math.round(e.pierce * (1 + 0.15 * n));
        e.poplustN = n;
      }
      if (t.base.avatar) {
        if (G._rbeStep !== G.stepN) {
          G._rbeStep = G.stepN;
          G._rbe = 0;
          for (const b of G.bloons) if (!b.dead) G._rbe += rbe(b.type, b.fort);
        }
        e.dmg += Math.min(40, Math.floor(G._rbe / 250));
      }
      if (t.def.id === "depth" && G.towers.some((w) => w.base.subCmd && (w === t || Math.hypot(w.x - t.x, w.y - t.y) <= 320))) {
        e.dmg *= 2;
        e.pierce += 4;
      }
      if (t.base.merchant && !t.base.tradeEmpire && G.towers.some((w) => w.base.tradeEmpire)) {
        e.dmg += 1;
        e.pierce += 1;
      }
      const cat = CAT[t.def.id], M = G.M;
      if (cat === "primary") {
        if (M.edges) e.pierce += 1;
        if (M.hands) e.rate *= 0.95;
      }
      if (cat === "military") {
        if (M.ordnance) e.moabMul = 1.1;
        if (M.eagle && e.range < 1e3) e.range *= 1.1;
      }
      if (cat === "magic") {
        if (M.resonance && e.range < 1e3) e.range *= 1.1;
        if (M.focus) e.rate *= 0.93;
      }
      if (e.kind === "spike" && M.spikes) {
        e.pierce += 3;
        e.pileLife *= 1.5;
      }
      if (t.kbuf) for (const k in t.kbuf) {
        const kb = t.kbuf[k];
        if (kb.until <= G.time) {
          delete t.kbuf[k];
          continue;
        }
        if (kb.rate) e.rate *= kb.rate;
        if (kb.dmg) e.dmg += kb.dmg;
        if (kb.pierce) e.pierce += kb.pierce;
        if (kb.range && e.range < 1e3) e.range *= kb.range;
        if (kb.camo) e.camo = true;
      }
      if (G.regnant && !G.regnant.dead && e.range < 1e3 && Math.hypot(G.regnant.x - t.x, G.regnant.y - t.y) < 200) e.range *= 0.8;
      t.eff = e;
    }
  }
  function makeBloon(type, o, path, d) {
    const def = BT[type], fort = !!o.fort && !!def.hp;
    const hp = def.hp ? Math.ceil((fort ? def.fhp : def.hp) * (def.moab ? hpScale(G.round) * (G.sabotage > 0 ? G.sabWeaken : 1) : 1)) : 0;
    const b = { id: uid++, type, code: def.code, hp, maxhp: hp, camo: !!o.camo || type === "ddt", regrow: !!o.regrow, origin: o.origin || type, fort, path, d, x: 0, y: 0, ang: 0, frozen: 0, stun: 0, slowT: 0, slowM: 1, burnT: 0, burnDps: 0, burnAcc: 0, brittle: 0, cripple: 0, rgT: 0, dead: false, born: G.time };
    if (type === "boss") {
      b.bossTier = o.bossTier || 1;
      b.hp = b.maxhp = BOSS_HP[b.bossTier - 1];
      b.skulls = 0;
      b.vortex = !!o.vortex;
      b.phantom = !!o.phantom;
      if (b.phantom) b.camo = true;
      G.boss = b;
      sfx.bossIn();
    }
    if (G.dblHp && def.moab && type !== "boss") {
      b.hp *= 2;
      b.maxhp = b.hp;
    }
    const p = posAt(G.map.built[path], d);
    b.x = p[0];
    b.y = p[1];
    b.ang = p[2];
    return b;
  }
  var popCash = () => G.round <= 50 ? 1 : G.round <= 60 ? 0.5 : G.round <= 85 ? 0.2 : G.round <= 100 ? 0.1 : 0.05;
  var ENERGY = ["fireball", "plasma", "laser", "arc", "sunbeam", "flame", "orb"];
  function immune(b, src) {
    const imm = BT[b.type].imm;
    if (!imm || !imm.length || src.allTypes) return false;
    const dt = normDtype(src.dtype);
    if (imm.includes("star") && !(src.tower && src.tower.def && src.tower.def.schema) && ENERGY.includes(src.proj) && dt !== "true") {
      G.purpleBlocks = (G.purpleBlocks || 0) + 1;
      return true;
    }
    if (dt === "true") return false;
    if (dt === "pierce" && src.lead && b.type === "lead") return false;
    if (imm.includes(dt)) {
      if ((dt === "star" || dt === "flame") && G.fx.length < 400) G.fx.push({ k: "spark", x: b.x, y: b.y - 6, vx: (Math.random() - 0.5) * 80, vy: -90, col: "#c9a8ff", life: 0.3, max: 0.3 });
      G.immBlocks = (G.immBlocks || 0) + 1;
      return true;
    }
    return false;
  }
  function hit(b, dmg, src, proj, raw) {
    if (dmg >= 1500 && b.type !== void 0 && G.fx.length < 430 && (G.critT || 0) < G.time) {
      G.critT = G.time + 0.3;
      G.fx.push({ k: "crit", x: b.x, y: b.y - (BT[b.type].r || 12) - 10, txt: (dmg >= 1e6 ? (dmg / 1e6).toFixed(1) + "M" : dmg >= 1e4 ? Math.round(dmg / 1e3) + "K" : String(Math.round(dmg))) + (b.type === "boss" ? " BOSS HIT" : " CRIT"), big: dmg >= 5e3, col: b.type === "boss" ? "#ff5a5a" : "#ff9a2a", life: 0.9, max: 0.9 });
      G.crits = (G.crits || 0) + 1;
    }
    if (b.dead) return;
    if (immune(b, src)) {
      if (b.type === "lead" || b.type === "ddt") sfx.clang();
      return;
    }
    if (b.frozen > 0 && src.dtype === "sharp" && !src.popFrozen) {
      sfx.clink();
      G.fx.push({ k: "spark", x: b.x, y: b.y, vx: 0, vy: -60, col: "#dff8ff", life: 0.25, max: 0.25 });
      G.frozenBounces = (G.frozenBounces || 0) + 1;
      return "frozen";
    }
    if (src.decamoHit && b.type !== "ddt") b.camo = false;
    if (src.stripRegrow) b.regrow = false;
    if (src.gold) b.gold = true;
    if (src.unstable && BT[b.type].moab) b.unstable = Math.max(b.unstable || 0, src.unstable);
    if (src.shrink && !BT[b.type].moab && b.type !== "red") {
      b.type = "red";
      b.hp = b.maxhp = 0;
      b.fort = false;
      b.regrow = false;
      G.fx.push({ k: "ring", x: b.x, y: b.y, r: 4, R: 26, life: 0.3, max: 0.3, col: "#ffd23a" });
    }
    const def = BT[b.type];
    let total = dmg;
    if (!raw) {
      if (def.moab) total += src.moab || 0;
      if (b.type === "ceramic") total += src.cer || 0;
      if (b.frozen > 0) total += b.brittle;
      total += b.cripple;
      if (def.moab && src.moabMul) total *= src.moabMul;
      if (dmg > 0 && b.mired > G.time) total += b.miredAmt || 2;
      if (src.vsStun && (b.stun > 0 || b.slowT > 0 || b.frozen > 0)) total += src.vsStun;
      if (b.shockT > G.time) total += 1;
      if (src.shock) b.shockT = G.time + 1;
    }
    if (def.moab && src.carrierPct) total *= 1 + src.carrierPct;
    const kt = src.tower && src.tower.def && src.tower.def.schema && !src.noHook ? src.tower : null, kk = kt && kt.eff ? kindFor(kt) : null;
    if (kk && kk.modDmg) total = kk.modDmg(kt, b, total, kctx, src);
    if (def.bad && src.boss) total *= src.boss;
    if (b.frozen > 0 && src.shatter) {
      total *= src.shatter;
      G.shatters = (G.shatters || 0) + 1;
    }
    if (total <= 0) {
      status(b, src);
      return;
    }
    if (src.tower) src.tower.dmgDone = (src.tower.dmgDone || 0) + total;
    if (kk && kk.onHit) kk.onHit(kt, b, kctx, { dmg: total, proj, src });
    if (b.hp > 0) {
      b.hp -= total;
      if (b.type === "boss" && b.hp > 0) bossCheck(b);
      if (b.hp > 0) {
        if (b.type === "ceramic") sfx.crack();
        status(b, src);
        return;
      }
      popInto(b, Math.max(0, -b.hp), src, proj);
    } else popInto(b, total - 1, src, proj);
  }
  function status(b, src) {
    const moab = BT[b.type].moab;
    if (BT[b.type].bad) {
      if (src.burn) {
        b.burnDps = Math.max(b.burnDps, src.burn);
        b.burnT = Math.max(b.burnT, src.burnDur || 1.5);
        b.burnSrc = src;
      }
      if (src.cripple) b.cripple = Math.max(b.cripple, src.cripple);
      return;
    }
    if (src.stun && !moab) b.stun = Math.max(b.stun, src.stun);
    if (src.moabStun && moab) b.stun = Math.max(b.stun, src.moabStun);
    if (src.knock && !moab) b.d = Math.max(0, b.d - src.knock);
    if (src.moabKnock && moab) b.d = Math.max(0, b.d - src.moabKnock);
    if (src.slow) {
      b.slowT = Math.max(b.slowT, src.slowDur || 1);
      b.slowM = Math.min(b.slowM, 1 - src.slow);
    }
    if (src.moabSlow && moab) {
      b.slowT = Math.max(b.slowT, 1);
      b.slowM = Math.min(b.slowM, src.moabSlow);
    }
    if (src.burn) {
      b.burnDps = Math.max(b.burnDps, src.burn);
      b.burnT = Math.max(b.burnT, src.burnDur || 1.5);
      b.burnSrc = src;
    }
    if (src.cripple) b.cripple = Math.max(b.cripple, src.cripple);
    if (src.soak) b.soak = true;
    if (src.moabPin && moab && !(b.pinCd > G.time)) {
      b.stun = Math.max(b.stun, src.moabPin);
      b.pinCd = G.time + 5;
    }
    if (src.strip) {
      b.regrow = false;
      b.camo = b.type === "ddt";
      if (b.fort) {
        b.fort = false;
        b.hp = Math.ceil(b.hp / 2);
        b.maxhp = Math.ceil(b.maxhp / 2);
      }
    }
  }
  function popInto(b, left, src, proj) {
    b.dead = true;
    G.pops++;
    if (b.type === "boss") bossDown(b);
    if (src.popStun && b.slowT > 0) {
      for (const o of G.bloons) if (!o.dead && o !== b && !BT[o.type].moab && Math.abs(o.x - b.x) < 40 && Math.abs(o.y - b.y) < 40) o.stun = Math.max(o.stun, src.popStun);
    }
    if (src.popPuddle && Math.random() < src.popPuddle && G.fields.length < 150) G.fields.push({ fk: "acid", x: b.x, y: b.y, r: 22, dmg: 2, life: 3, max: 3, tick: 0, tickRate: 0.3, pierce: 12, src: Object.assign({}, src, { popPuddle: 0, popStun: 0, dtype: "normal", burn: 0 }) });
    const tw = src.tower;
    if (tw) tw.pops++;
    if (tw && tw.def && tw.def.schema && tw.eff && !src.noHook) {
      const k = kindFor(tw);
      if (k && k.onKill) k.onKill(tw, b, kctx);
    }
    if (G.kitOn.kill) for (const fn of G.kitOn.kill) fn(b, tw, kctx);
    earn((G.siphon > G.time ? 2 : 1) * popCash() * (1 + (tw && tw.eff ? tw.eff.popBonus || 0 : 0)) + (b.gold ? 1 : 0) + (b.type === "lead" && src.leadGold ? src.leadGold : 0));
    if (b.unstable) {
      const R2 = 90;
      G.fx.push({ k: "boom", x: b.x, y: b.y, r: R2, life: 0.5, max: 0.5, col: "#9dff6a" });
      const us = Object.assign({}, src, { unstable: 0, dtype: "normal" });
      for (const o of G.bloons) if (!o.dead && o !== b && Math.hypot(o.x - b.x, o.y - b.y) < R2) hit(o, b.unstable, us, null, true);
    }
    const def = BT[b.type];
    const pk = profileKey(b.type, b), pd = profileOf(b.type, b).deathSfx;
    if (def.moab) {
      sfx.defeat(pd);
      G.fx.push({ k: "boom", x: b.x, y: b.y, r: def.r * 1.6, life: 0.5, max: 0.5 });
      G.shake = Math.max(G.shake || 0, def.r / 6);
    } else sfx.defeat(pd);
    G.fx.push({ k: "pop", x: b.x, y: b.y, col: def.col, life: 0.22, max: 0.22, r: def.r, pf: pk });
    if (b.frozen > 0 && b.shards) for (let i = 0; i < b.shards; i++) {
      const a = Math.random() * 6.28;
      spawnProj({ tower: b.shardT, dtype: "sharp", popFrozen: true, dmg: 1, pierce: 1, speed: 420, life: 0.4, proj: "shard" }, b.x, b.y, a);
    }
    const kids = def.kids;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i];
      const c = makeBloon(k, { camo: b.camo && b.type !== "ddt" || b.type === "ddt", regrow: b.regrow || b.type === "ddt", origin: b.type === "ddt" ? "ceramic" : BT[b.origin] && !BT[b.origin].moab ? b.origin : k, fort: b.fort && BT[k].moab }, b.path, Math.max(0, b.d - i * 7));
      if (b.type === "ddt") c.regrow = true;
      if (b.gold) c.gold = true;
      c.stun = b.stun * 0.5;
      c.burnT = 0;
      if (b.soak) {
        c.soak = true;
        c.slowT = b.slowT;
        c.slowM = b.slowM;
        c.burnT = b.burnT;
        c.burnDps = b.burnDps;
        c.burnSrc = b.burnSrc;
        c.mired = b.mired;
        c.miredAmt = b.miredAmt;
      }
      G.bloons.push(c);
      if (proj) proj.hitSet.add(c.id);
      if (left > 0) hit(c, left, src, proj, true);
    }
  }
  function startRound() {
    if (G.running || G.over) return false;
    G.round++;
    G.running = true;
    G.rtime = 0;
    if ([40, 60, 80, 100, 120].includes(G.round)) sfx.horn();
    const spec = roundSpec(G.round, G.diff), npaths = G.map.built.length;
    let k = 0;
    G.spawns = [];
    for (const g2 of spec) for (let i = 0; i < g2.n; i++) G.spawns.push({ t: g2.start + i * g2.spacing, type: g2.type, camo: g2.camo, regrow: g2.regrow, fort: g2.fort, path: npaths > 1 ? k++ % npaths : 0 });
    G.spawns.sort((a, b) => a.t - b.t);
    if (G.bossMode && BOSS_ROUNDS.includes(G.round)) {
      const tier = BOSS_ROUNDS.indexOf(G.round) + 1;
      G.spawns.unshift({ t: 2.5, type: "boss", path: 0, bossTier: tier, vortex: G.bossKind === "vortex", phantom: G.bossKind === "phantom" });
      G.spawns.sort((a, b) => a.t - b.t);
      G.fx.push({ k: "banner", txt: BN() + " Tier " + ROMAN[tier - 1] + " approaches", life: 2.6, max: 2.6 });
    }
    for (const t of G.towers) if (t.base.kind === "farm") {
      t.coinQ = [];
      for (let i = 0; i < t.base.coins; i++) t.coinQ.push(1 + i * (9 / t.base.coins));
    }
    kitEach("onRoundStart");
    fire("roundStart");
    sfx.start();
    emit("roundStart", {});
    return true;
  }
  function endRound() {
    kitEach("onRoundEnd");
    fire("roundEnd");
    for (const t of G.towers) if (t.base && t.base.selfOc) {
      t.selfStacks = Math.min(10, (t.selfStacks || 0) + 1);
      G.dirty = true;
    }
    G.running = false;
    let bonus = 100 + G.round;
    const te = G.towers.some((t) => t.base.tradeEmpire);
    for (const t of G.towers) {
      bonus += Math.round((t.base.bonus || 0) * (te && t.base.merchant && !t.base.tradeEmpire ? 1.25 : 1));
      bonus += t.base.income || 0;
      if (t.base.kind === "farm") for (const _ of t.coinQ) bonus += t.base.coinVal;
      t.coinQ = [];
    }
    if (!G.freeplay && G.round >= 51) bonus = Math.round(bonus);
    if (G.M.supply) bonus += 50;
    if (G.chimps) bonus = 0;
    if (G.halfCash) bonus = Math.round(bonus / 2);
    if (G.defl || G.apop) bonus = 0;
    G.cash += bonus;
    G.cashEarned += bonus;
    G.roundsCleared = G.round;
    G.fields = G.fields.filter((f) => f.fk !== "pile" || f.longLife);
    if (G.shieldMax) G.shield = Math.min(G.shieldMax, G.shield + (G.M.deepmana ? 10 : 5));
    if (!G.sandbox && G.round % 10 === 0) {
      grant(1);
      G.pointsEarned = (G.pointsEarned || 0) + 1;
    }
    for (const c of G.coins) earn(c.val);
    G.coins = [];
    for (const t of G.towers) if (t.def.hero && t.lvl < 20) {
      t.xp += (120 + G.round * 25) * (G.M.heroic ? 1.15 : 1) * (G.towers.some((w) => w.base.leviathan) ? 1.75 : G.towers.some((w) => w.base.energizer) ? 1.5 : 1);
      while (t.lvl < 20 && t.xp >= HERO_XP(t.lvl)) {
        t.lvl++;
        refresh(t);
        emit("heroLevel", { t });
      }
    }
    G.fx.push({ k: "banner", txt: "Round " + G.round + " clear  +$" + bonus, life: 1.6, max: 1.6 });
    sfx.roundClear();
    emit("roundEnd", { bonus });
    if (!G.freeplay && G.round >= G.maxRound) {
      G.won = true;
      G.over = true;
      if (G.odyssey && G.odyssey.stage === 2) {
        G.odysseyDone = true;
        try {
          localStorage.setItem("pf-odyssey", "1");
        } catch (e) {
        }
      }
      if (G.daily) {
        G.dailyCleared = true;
        try {
          localStorage.setItem("pf-daily-" + G.daily.date, "1");
        } catch (e) {
        }
      }
      clearSave();
      if (!G.sandbox) {
        awardMedal(G.mapIdx, G.diff);
        const pts = { easy: 1, medium: 2, hard: 3, elite: 4, chimps: 5, boss: 6, halfcash: 4, dblhp: 4, apop: 5, deflation: 4, impop: 6 }[G.diff] || 0;
        grant(pts);
        G.pointsEarned = (G.pointsEarned || 0) + pts;
      }
      emit("win", {});
      return;
    }
    saveGame();
    if (G.auto) setTimeout(() => G && !G.over && startRound(), 400);
  }
  function progress(b) {
    return b.d / G.map.built[b.path].length;
  }
  function pickTarget(t, e, x = t.x, y = t.y, range = e.range) {
    let best = null, bs = -1e18;
    const camoOnly = e.camo && t.camoPri && G.bloons.some((b) => b.camo && Math.hypot(b.x - x, b.y - y) <= range + BT[b.type].r);
    for (const b of G.bloons) {
      if (b.dead || b.camo && !e.camo) continue;
      if (camoOnly && !b.camo) continue;
      const dd = Math.hypot(b.x - x, b.y - y);
      if (dd > range + BT[b.type].r) continue;
      let sc;
      const m = t.mode;
      if (m === 0) sc = progress(b);
      else if (m === 1) sc = -progress(b);
      else if (m === 2) sc = -dd;
      else sc = BT[b.type].tier * 10 + progress(b);
      if (e.glue && b.slowT > 0.6 && (!e.moabSlow || !BT[b.type].moab || b.slowM <= e.moabSlow)) sc -= 1e3;
      if (sc > bs) {
        bs = sc;
        best = b;
      }
    }
    return best;
  }
  function spawnProj(s, x, y, ang, target) {
    const sp = s.speed || 500;
    G.projs.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, sp, ang, life: s.life || 1, pierce: s.pierce || 1, dmg: s.dmg, src: s, hitSet: /* @__PURE__ */ new Set(), bounce: s.bounce || 0, seek: s.seek, target, kind: s.proj || "jav", size: s.size || 1, splash: s.splash || 0, crit: 0, tier: s.tower && s.tower.tiers ? Math.max(...s.tower.tiers) : 0, trail: [] });
  }
  function srcOf(t, e, extra2) {
    return Object.assign({ tower: t }, e, extra2 || {});
  }
  function explode(p, x, y) {
    const s = p.src, R2 = p.splash;
    let n = s.pierce || 10;
    sfx.boom();
    G.fx.push({ k: "boom", x, y, r: R2, life: 0.32, max: 0.32, col: s.proj === "ice" ? "#bfefff" : null });
    for (const b of G.bloons) {
      if (n <= 0) break;
      if (b.dead) continue;
      if (Math.hypot(b.x - x, b.y - y) <= R2 + BT[b.type].r * 0.6) {
        applyFreeze(b, s);
        hit(b, p.dmg, s, null);
        n--;
      }
    }
    if (s.frag) for (let i = 0; i < s.frag; i++) spawnProj({ tower: s.tower, dtype: "sharp", dmg: 1, pierce: 1, speed: 380, life: 0.35, proj: "shard", lead: s.lead }, x, y, i / s.frag * 6.283);
    if (s.cluster) for (let i = 0; i < s.cluster; i++) {
      const a = i / s.cluster * 6.283;
      G.projs.push({ x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 4, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0.3, pierce: 8, dmg: s.dmg, src: Object.assign({}, s, { cluster: 0, frag: 0, splash: 26, pierce: 8 }), hitSet: /* @__PURE__ */ new Set(), bounce: 0, kind: "mini", size: 0.6, splash: 26, fuse: true });
    }
  }
  function applyFreeze(b, s) {
    if (!s.freeze || b.dead) return;
    if (BT[b.type].moab) {
      if (s.moabSlow) {
        b.slowT = 1.5;
        b.slowM = Math.min(b.slowM, s.moabSlow);
      }
      return;
    }
    if ((b.type === "white" || b.type === "zebra" || b.type === "lead") && !s.freezeLead) return;
    b.frozen = Math.max(b.frozen, s.freeze);
    b.brittle = s.brittle || 0;
    b.shards = s.shards || 0;
    b.shardT = s.tower;
    if (s.slow) {
      b.thawSlow = s.slow;
      b.thawDur = s.slowDur;
    }
  }
  var grid = /* @__PURE__ */ new Map();
  var CELL = 64;
  function buildGrid() {
    grid = /* @__PURE__ */ new Map();
    for (const b of G.bloons) {
      if (b.dead) continue;
      const k = (b.x / CELL | 0) + "," + (b.y / CELL | 0);
      let a = grid.get(k);
      if (!a) grid.set(k, a = []);
      a.push(b);
    }
  }
  function near(x0, y0, x1, y1, pad) {
    const out2 = [];
    const ax = Math.floor((Math.min(x0, x1) - pad) / CELL), bx = Math.floor((Math.max(x0, x1) + pad) / CELL), ay = Math.floor((Math.min(y0, y1) - pad) / CELL), by = Math.floor((Math.max(y0, y1) + pad) / CELL);
    for (let i = ax; i <= bx; i++) for (let j = ay; j <= by; j++) {
      const a = grid.get(i + "," + j);
      if (a) for (const b of a) out2.push(b);
    }
    return out2;
  }
  function updateProj(p, dt) {
    if (p.seek) {
      if (!p.target || p.target.dead) p.target = nearestBloon(p.x, p.y, p.src.hom ? 520 : 260, p.hitSet, p.src.camo);
      if (p.target) {
        const want = Math.atan2(p.target.y - p.y, p.target.x - p.x), cur = Math.atan2(p.vy, p.vx);
        let d = want - cur;
        while (d > Math.PI) d -= 6.283;
        while (d < -Math.PI) d += 6.283;
        const a = cur + Math.max(-(p.src.hom || 8) * dt, Math.min((p.src.hom || 8) * dt, d));
        p.vx = Math.cos(a) * p.sp;
        p.vy = Math.sin(a) * p.sp;
      }
    }
    const x0 = p.x, y0 = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.ang = Math.atan2(p.vy, p.vx);
    p.life -= dt;
    if (p.fuse && p.life <= 0) {
      explode(p, p.x, p.y);
      p.dead = true;
      return;
    }
    const pr = 5 * p.size;
    for (const b of near(x0, y0, p.x, p.y, 60)) {
      if (b.dead || p.hitSet.has(b.id)) continue;
      if (distToSeg(b.x, b.y, x0, y0, p.x, p.y) > BT[b.type].r * 0.9 + pr) continue;
      if (p.splash > 0) {
        explode(p, b.x, b.y);
        p.dead = true;
        return;
      }
      p.hitSet.add(b.id);
      const dmg = p.crit ? p.crit : p.dmg;
      const hr = hit(b, dmg, p.src, p);
      applyFreeze(b, p.src);
      if (hr !== "frozen" && G.fx.length < 400) G.fx.push({ k: "hit", x: b.x, y: b.y, col: p.src.hitCol || "#fff", life: 0.16, max: 0.16 });
      if (p.src.frag && p.kind !== "shard") for (let i = 0; i < p.src.frag; i++) spawnProj({ tower: p.src.tower, dtype: "sharp", dmg: 1, pierce: 1, speed: 380, life: 0.3, proj: "shard" }, b.x, b.y, Math.random() * 6.283);
      p.pierce--;
      if (p.pierce <= 0) {
        p.dead = true;
        return;
      }
      if (p.bounce > 0) {
        const nb = nearestBloon(b.x, b.y, 150, p.hitSet, true);
        if (nb) {
          p.bounce--;
          const a = Math.atan2(nb.y - p.y, nb.x - p.x);
          p.vx = Math.cos(a) * p.sp;
          p.vy = Math.sin(a) * p.sp;
          p.life = Math.max(p.life, 0.5);
          p.target = nb;
          break;
        }
      }
    }
    if (p.src.edgeBounce) {
      if (p.eb === void 0) p.eb = p.src.edgeBounce;
      if (p.eb > 0 && (p.x < 0 || p.x > W)) {
        p.vx = -p.vx;
        p.x = Math.max(0, Math.min(W, p.x));
        p.eb--;
        p.hitSet.clear();
        p.life = Math.max(p.life, 0.8);
        G.edgeBounces = (G.edgeBounces || 0) + 1;
      }
      if (p.eb > 0 && (p.y < 0 || p.y > H)) {
        p.vy = -p.vy;
        p.y = Math.max(0, Math.min(H, p.y));
        p.eb--;
        p.hitSet.clear();
        p.life = Math.max(p.life, 0.8);
        G.edgeBounces = (G.edgeBounces || 0) + 1;
      }
    }
    if (p.life <= 0 || p.x < -60 || p.y < -60 || p.x > W + 60 || p.y > H + 60) p.dead = true;
  }
  function nearestBloon(x, y, r, skip, camo) {
    let best = null, bd = r;
    for (const b of G.bloons) {
      if (b.dead || skip && skip.has(b.id) || b.camo && !camo) continue;
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < bd) {
        bd = d;
        best = b;
      }
    }
    return best;
  }
  function attack(t, e, b) {
    const ang = Math.atan2(b.y - t.y, b.x - t.x);
    t.ang = ang;
    t.face = b.x < t.x ? -1 : 1;
    t.anim = 1;
    if (G.fx.length < 420 && !t.def.hero) G.fx.push({ k: "muzzle", x: t.x + Math.cos(ang) * 12, y: t.y - 22 + Math.sin(ang) * 8, a: ang, life: 0.07, max: 0.07 });
    const src = srcOf(t, e);
    t.shots++;
    if (e.drones) {
      for (let i = 0; i < e.drones; i++) {
        const da = G.time * 2 + i * 6.283 / e.drones;
        const dx = t.x + Math.cos(da) * 34, dy = t.y - 40 + Math.sin(da) * 12;
        spawnProj(src, dx, dy, Math.atan2(b.y - dy, b.x - dx), b);
      }
      sfx.zap();
      return;
    }
    if (e.kind === "proj") {
      const n = e.count || 1;
      for (let i = 0; i < n; i++) {
        const a = ang + (n > 1 ? (i - (n - 1) / 2) * (e.spread * Math.PI / 180) : 0);
        spawnProj(src, t.x + Math.cos(a) * 14, t.y - 14 + Math.sin(a) * 14, a, b);
        if (e.critEvery && t.shots % e.critEvery === 0) G.projs[G.projs.length - 1].crit = e.critDmg + e.dmg;
      }
      sfx.fire(e.proj, t.def.fx);
    } else if (e.kind === "ring") {
      const n = e.count;
      for (let i = 0; i < n; i++) spawnProj(src, t.x, t.y - 10, i / n * 6.283 + t.shots % 2 * (3.1416 / n), null);
      sfx.fire("ring", t.def.fx);
    } else if (e.kind === "nova") {
      let n = e.pierce;
      for (const o of G.bloons) {
        if (n <= 0) break;
        if (o.dead || o.camo && !e.camo) continue;
        if (Math.hypot(o.x - t.x, o.y - t.y) > e.range + BT[o.type].r) continue;
        applyFreeze(o, src);
        hit(o, e.dmg, src, null);
        n--;
      }
      G.fx.push({ k: "nova", x: t.x, y: t.y, r: e.range, life: 0.35, max: 0.35, col: e.fx === "fire" ? "#ff8a2a" : "#9fe8ff" });
      if (e.fx === "frost") sfx.freeze();
      else sfx.boom();
    } else if (e.kind === "hitscan") {
      sfx.shot();
      G.fx.push({ k: "tracer", x: t.x, y: t.y - 16, x2: b.x, y2: b.y, life: 0.12, max: 0.12 });
      const seen = /* @__PURE__ */ new Set([b.id]);
      hit(b, e.dmg, src, null);
      if (e.frag) for (let i = 0; i < e.frag; i++) spawnProj({ tower: t, dtype: "sharp", dmg: 1, pierce: 2, speed: 400, life: 0.3, proj: "shard" }, b.x, b.y, Math.random() * 6.283);
      let cur = b;
      for (let i = 0; i < (e.bounce || 0); i++) {
        const nb = nearestBloon(cur.x, cur.y, 170, seen, e.camo);
        if (!nb) break;
        seen.add(nb.id);
        G.fx.push({ k: "tracer", x: cur.x, y: cur.y, x2: nb.x, y2: nb.y, life: 0.1, max: 0.1 });
        hit(nb, e.dmg, src, null);
        cur = nb;
      }
    }
  }
  function altAttack(t, e, a) {
    if (a.kind === "foam") {
      const pts = trackPts(t, e.range);
      if (!pts.length || !G.bloons.length) return false;
      const p = pts[Math.floor(Math.random() * pts.length)];
      G.fields.push({ fk: "foam", x: p.x, y: p.y, r: a.r, dmg: a.dmg, life: a.dur, max: a.dur, tick: 0, tickRate: 0.25, src: srcOf(t, e, { dtype: "normal", decamoHit: true, stripRegrow: true, burn: 0, splash: 0, knock: 0, stun: 0, slow: 0 }) });
      G.foams = (G.foams || 0) + 1;
      return true;
    }
    if (a.kind === "btrap") {
      if (G.fields.some((f) => f.fk === "btrap" && f.owner === t)) return false;
      const pts = trackPts(t, e.range);
      if (!pts.length) return false;
      const p = pts[Math.floor(Math.random() * pts.length)];
      G.fields.push({ fk: "btrap", owner: t, x: p.x, y: p.y, r: a.big ? 40 : 28, fill: 0, cap: a.cap, cash: a.cash, big: a.big, life: 1e9, max: 1e9, tick: 0 });
      G.trapsLaid = (G.trapsLaid || 0) + 1;
      return true;
    }
    if (a.kind === "autohook") {
      const ok2 = hook(t, a.n, (b2) => b2.type === "moab" || b2.type === "bfb" || b2.type === "zomg", 1);
      if (ok2) G.autoHooks = (G.autoHooks || 0) + 1;
      return ok2;
    }
    if (a.kind === "gmissile") {
      const b2 = pickTarget(t, e, t.x, t.y, 2e3);
      if (!b2) return false;
      spawnProj(srcOf(t, e, a), t.x, t.y - 14, Math.atan2(b2.y - t.y, b2.x - t.x), b2);
      G.gmissiles = (G.gmissiles || 0) + 1;
      return true;
    }
    if (a.kind === "nmine") {
      if (!G.running && !G.bloons.length) return false;
      if (G.fields.filter((f) => f.owner === t).length >= a.max) return false;
      const pts = trackPts(t, e.range);
      if (!pts.length) return false;
      const p = pts[Math.floor(Math.random() * pts.length)];
      makePile(t, Object.assign({}, e, { mine: a.mine, dmg: 1, longLife: false }), p.x, p.y, 1, 20);
      G.navalMines = (G.navalMines || 0) + 1;
      return true;
    }
    if (a.kind === "gcrate") {
      if (!G.running || G.chimps) return false;
      const an = Math.random() * 6.283, d = 40 + Math.random() * 60;
      G.coins.push({ x: t.x, y: t.y - 20, tx: Math.max(30, Math.min(W - 30, t.x + Math.cos(an) * d)), ty: Math.max(30, Math.min(H - 30, t.y + Math.sin(an) * d * 0.7)), val: a.val, age: 0, auto: true, crate: true, t });
      G.crates = (G.crates || 0) + 1;
      return true;
    }
    if (a.kind === "gshift") {
      if (!G.bloons.length) return false;
      darkshift(t);
      G.gshifts = (G.gshifts || 0) + 1;
      return true;
    }
    if (a.kind === "meteor") {
      const pool = G.bloons.filter((o) => !o.dead && (!o.camo || e.camo) && Math.hypot(o.x - t.x, o.y - t.y) < e.range * 1.5);
      if (!pool.length) return false;
      const s2 = srcOf(t, e, { dtype: "normal", knock: 0 });
      for (let i = 0; i < a.n; i++) {
        const m = pool[Math.floor(Math.random() * pool.length)];
        G.fx.push({ k: "meteor", x: m.x, y: m.y, r: a.r, life: 0.5, max: 0.5 });
        for (const o of G.bloons.slice()) if (!o.dead && Math.abs(o.x - m.x) < a.r && Math.hypot(o.x - m.x, o.y - m.y) < a.r) hit(o, a.dmg, s2, null);
      }
      G.meteors = (G.meteors || 0) + 1;
      sfx.boom();
      return true;
    }
    if (a.kind === "mireAll") {
      if (!G.bloons.length) return false;
      mireAll(t, a);
      return true;
    }
    if (a.kind === "brew") {
      const cand = G.towers.filter((o2) => o2 !== t && o2.base.kind !== "support" && o2.base.kind !== "farm" && Math.hypot(o2.x - t.x, o2.y - t.y) <= e.range && !(o2.brew && o2.brew.until > G.time + 1));
      if (!cand.length) return false;
      const o = cand[0];
      o.brew = { until: G.time + a.dur, dmg: a.dmg, pierce: a.pierce, range: a.range, rate: a.rate, lead: a.lead, moab: a.moab };
      G.fx.push({ k: "brewfly", x: t.x, y: t.y - 30, x2: o.x, y2: o.y - 30, life: 0.45, max: 0.45 });
      G.dirty = true;
      return true;
    }
    const b = pickTarget(t, Object.assign({}, e, { range: e.range }));
    if (!b) return false;
    if (a.kind === "nova") {
      let n2 = a.pierce || 999;
      const s2 = srcOf(t, e, { knock: 0 });
      for (const o of G.bloons.slice()) {
        if (n2 <= 0) break;
        if (o.dead || o.camo && !e.camo) continue;
        if (Math.hypot(o.x - t.x, o.y - t.y) > a.r + BT[o.type].r) continue;
        hit(o, a.dmg, s2, null);
        n2--;
      }
      G.fx.push({ k: "nova", x: t.x, y: t.y, r: a.r, life: 0.35, max: 0.35, col: "#ff8a2a" });
      return true;
    }
    if (a.kind === "chain") {
      const s2 = srcOf(t, e, { dtype: "normal", burn: 0, knock: 0, slow: 0 });
      const seen = /* @__PURE__ */ new Set([b.id]);
      G.fx.push({ k: "bolt", x: t.x, y: t.y - 40, x2: b.x, y2: b.y, life: 0.2, max: 0.2 });
      hit(b, a.dmg, s2, null);
      let cur = b;
      for (let i = 0; i < a.n; i++) {
        const nb = nearestBloon(cur.x, cur.y, 130, seen, e.camo);
        if (!nb) break;
        seen.add(nb.id);
        G.fx.push({ k: "bolt", x: cur.x, y: cur.y, x2: nb.x, y2: nb.y, life: 0.2, max: 0.2 });
        hit(nb, a.dmg, s2, null);
        cur = nb;
      }
      sfx.zap();
      return true;
    }
    if (a.kind === "vine") {
      let v = null;
      for (const o of G.bloons) if (!o.dead && !BT[o.type].moab && (!o.camo || e.camo) && Math.hypot(o.x - t.x, o.y - t.y) <= e.range + 20 && (!v || BT[o.type].tier > BT[v.type].tier)) v = o;
      if (!v) return false;
      G.fx.push({ k: "vine", x: v.x, y: v.y, life: 0.5, max: 0.5 });
      G.fields.push({ fk: "briar", x: v.x, y: v.y, r: 20, dmg: 1, life: a.briar, max: a.briar, tick: 0, tickRate: 0.15, pierce: a.bp, src: srcOf(t, e, { dtype: "normal", burn: 0, knock: 0 }) });
      hit(v, 9999, srcOf(t, e, { dtype: "normal" }), null, true);
      G.vines = (G.vines || 0) + 1;
      return true;
    }
    if (a.kind === "field") {
      G.fields.push({ fk: a.fk, x: b.x, y: b.y, r: a.r, dmg: a.dmg, life: a.dur, max: a.dur, tick: 0, pierce: a.pierce, src: srcOf(t, e, { dtype: a.dtype, burn: 0, splash: 0 }) });
      return true;
    }
    if (a.kind === "sticky") {
      let m = null;
      for (const o of G.bloons) if (!o.dead && BT[o.type].moab && !o.sticky && Math.hypot(o.x - t.x, o.y - t.y) <= e.range + 60 && (!m || o.hp > m.hp)) m = o;
      if (!m) return false;
      m.sticky = { t: a.fuse, dmg: a.dmg, src: srcOf(t, e, { dtype: "normal" }) };
      return true;
    }
    if (a.kind === "firewall") {
      G.fields.push({ x: b.x, y: b.y, r: a.r, dmg: a.dmg, life: a.dur, tick: 0, src: srcOf(t, e, { dtype: "normal", burn: 0 }) });
      return true;
    }
    const s = srcOf(t, e, a);
    const n = a.count || 1;
    const ang = Math.atan2(b.y - t.y, b.x - t.x);
    for (let i = 0; i < n; i++) spawnProj(s, t.x, t.y - 14, ang + (n > 1 ? (i - (n - 1) / 2) * (a.spread || 10) * Math.PI / 180 : 0), b);
    return true;
  }
  function useAbility(t, a) {
    if (!t || (t.acd[a.id] || 0) > 0 || G.over) {
      sfx.deny();
      return false;
    }
    t.acd[a.id] = a.cd * (G.M.overclock ? 0.85 : 1);
    if (a.dur) t.aact[a.id] = a.dur;
    const src = srcOf(t, t.eff, { dtype: "normal", moab: 0, cer: 0 });
    if (a.type === "kit") {
      const A = abilityFor(t.def.id, a.kit);
      if (A && A.run) A.run(t, a, kctx);
      G.fx.push({ k: "banner", txt: a.name, life: 1.4, max: 1.4 });
      sfx.ability();
      emit("ability", { t, a });
      G.dirty = true;
      return true;
    }
    if (a.type === "rain") {
      const list = G.bloons.filter((b) => !b.dead).sort(() => Math.random() - 0.5).slice(0, a.n);
      for (const b of list) {
        G.fx.push({ k: "rain", x: b.x, y: b.y, life: 0.4, max: 0.4 });
        hit(b, a.dmg, src, null);
      }
    } else if (a.type === "strike") {
      const m = strongest();
      if (m) {
        G.fx.push({ k: "boom", x: m.x, y: m.y, r: 70, life: 0.6, max: 0.6, col: "#ffd23a" });
        hit(m, a.dmg, src, null, true);
      }
    } else if (a.type === "moabAll") {
      for (const b of G.bloons.slice()) if (BT[b.type].moab && !b.dead) {
        G.fx.push({ k: "boom", x: b.x, y: b.y, r: 50, life: 0.5, max: 0.5 });
        hit(b, a.dmg, src, null, true);
      }
    } else if (a.type === "freezeAll") {
      for (const b of G.bloons.slice()) {
        if (BT[b.type].moab) {
          b.slowT = a.dur;
          b.slowM = 0.5;
        } else {
          b.frozen = a.dur;
        }
        hit(b, a.dmg, src, null);
      }
      G.fx.push({ k: "flash", col: "rgba(190,240,255,.55)", life: 0.6, max: 0.6 });
      sfx.freeze();
    } else if (a.type === "mireAll") {
      mireAll(t, a);
    } else if (a.type === "carpet") {
      for (let i = 0; i < a.n; i++) {
        const p = G.map.built[i % G.map.built.length];
        const q = posAt(p, Math.random() * p.length);
        G.fx.push({ k: "boom", x: q[0], y: q[1], r: a.r, life: 0.5 + Math.random() * 0.4, max: 0.9, col: "#ffb02e" });
        for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q[0], b.y - q[1]) < a.r) hit(b, a.dmg, src, null, true);
      }
      G.shake = 12;
      G.carpets = (G.carpets || 0) + 1;
      sfx.boom();
    } else if (a.type === "orbital") {
      for (const b of G.bloons.slice()) if (!b.dead && BT[b.type].moab) {
        G.fx.push({ k: "bolt", x: b.x, y: -20, x2: b.x, y2: b.y, life: 0.5, max: 0.5 });
        G.fx.push({ k: "boom", x: b.x, y: b.y, r: 80, life: 0.6, max: 0.6, col: "#7df1ff" });
        hit(b, a.dmg, src, null, true);
      }
      if (!G.chimps) {
        const a2 = Math.random() * 6.283;
        G.coins.push({ x: t.x, y: t.y - 20, tx: Math.max(30, Math.min(W - 30, t.x + Math.cos(a2) * 60)), ty: Math.max(30, Math.min(H - 30, t.y + Math.sin(a2) * 40)), val: a.crate, age: 0, auto: false, magnet: true, t, crate: true });
      }
      G.fx.push({ k: "flash", col: "rgba(125,241,255,.35)", life: 0.5, max: 0.5 });
      G.orbitals = (G.orbitals || 0) + 1;
    } else if (a.type === "overclock") {
      const c = G.towers.filter((o) => o !== t && !o.def.hero && o.base.kind !== "support" && o.base.kind !== "farm").sort((p, q) => q.spent - p.spent)[0];
      if (c) {
        c.overclock = G.time + a.dur;
        burst2(c, "#7df1ff", "Overclock");
        G.overclocks = (G.overclocks || 0) + 1;
      }
    } else if (a.type === "siphon") {
      G.siphon = G.time + a.dur;
      G.fx.push({ k: "flash", col: "rgba(255,220,90,.3)", life: 0.5, max: 0.5 });
      G.fx.push({ k: "banner", txt: "Siphon Surge: double pop cash", life: 1.6, max: 1.6 });
    } else if (a.type === "bounty") {
      if (!G.chimps) {
        earn(a.amt);
        G.lives += a.lives;
      }
      G.fx.push({ k: "text", x: t.x, y: t.y - 40, txt: G.chimps ? "No income in CHIMPS" : "+$" + a.amt + "  +" + a.lives + " lives", col: "#9dff6a", life: 1.4, max: 1.4 });
      sfx.cash();
    } else if (a.type === "meteor") {
      const m = strongest();
      if (m) {
        G.fx.push({ k: "boom", x: m.x, y: m.y, r: a.r, life: 0.8, max: 0.8, col: "#ff7a2a" });
        G.fx.push({ k: "flash", col: "rgba(255,140,40,.45)", life: 0.6, max: 0.6 });
        G.shake = 14;
        for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - m.x, b.y - m.y) < a.r) hit(b, a.dmg, src, null, true);
      }
    } else if (a.type === "cash") {
      if (G.chimps) return true;
      earn(a.amt);
      G.fx.push({ k: "text", x: t.x, y: t.y - 40, txt: "+$" + a.amt, col: "#ffe066", life: 1.4, max: 1.4 });
      sfx.cash();
    } else if (a.type === "smite") {
      for (const b of G.bloons.slice()) {
        if (b.dead) continue;
        G.fx.push({ k: "rain", x: b.x, y: b.y, life: 0.4, max: 0.4 });
        hit(b, BT[b.type].moab ? a.dmg : a.all, src, null, true);
      }
      G.fx.push({ k: "flash", col: "rgba(255,240,180,.5)", life: 0.5, max: 0.5 });
    } else if (a.type === "stunAll") {
      for (const b of G.bloons) {
        if (BT[b.type].bad) continue;
        if (BT[b.type].moab) {
          b.slowT = a.dur;
          b.slowM = 0.5;
        } else b.stun = Math.max(b.stun, a.dur);
      }
      G.fx.push({ k: "flash", col: "rgba(120,220,120,.4)", life: 0.5, max: 0.5 });
    } else if (a.type === "sabotage") {
      G.sabotage = a.dur;
      G.sabMult = a.mult;
      G.sabWeaken = a.weaken || 1;
      G.fx.push({ k: "flash", col: "rgba(60,20,90,.45)", life: 0.6, max: 0.6 });
    } else if (a.type === "transform") {
      const near2 = G.towers.filter((o) => o !== t && o.base.kind !== "support" && o.base.kind !== "farm").sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y)).slice(0, a.n).concat([t]);
      for (const o of near2) {
        o.transform = { until: G.time + a.dur, mult: a.mult, dmg: a.dmg };
        burst2(o, "#9dff6a");
      }
    } else if (a.type === "spikeStorm") {
      spikeStorm(t, a.n);
    } else if (a.type === "annihilate") {
      G.fx.push({ k: "nova", x: t.x, y: t.y, r: a.r, life: 0.6, max: 0.6, col: "#c58cff" });
      G.fx.push({ k: "flash", col: "rgba(120,60,200,.35)", life: 0.5, max: 0.5 });
      for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - t.x, b.y - t.y) < a.r) hit(b, a.dmg, src, null, true);
    } else if (a.type === "gz") {
      G.fx.push({ k: "flash", col: a.stun ? "rgba(255,250,230,.85)" : "rgba(255,240,200,.7)", life: 0.9, max: 0.9 });
      for (let i = 0; i < 4; i++) G.fx.push({ k: "ring", x: 640, y: 360, r: 20 + i * 40, R: 700 + i * 120, life: 0.9 + i * 0.2, max: 0.9 + i * 0.2, col: ["#ffffff", "#ffe27a", "#ff8a2a", "#ff3a3a"][i] });
      G.fx.push({ k: "boom", x: 640, y: 360, r: 520, life: 0.9, max: 0.9 });
      G.fx.push({ k: "banner", txt: a.name, life: 1.6, max: 1.6 });
      G.shake = a.stun ? 26 : 18;
      for (const b of G.bloons.slice()) if (!b.dead) hit(b, a.dmg, src, null, true);
      if (a.stun) {
        for (const b of G.bloons) if (!b.dead && BT[b.type].moab && b.type !== "boss") {
          b.stun = Math.max(b.stun, a.stun);
          G.tsarStunned = (G.tsarStunned || 0) + 1;
        }
      }
      G.groundZeros = (G.groundZeros || 0) + 1;
      sfx.boom();
    } else if (a.type === "finalstrike") {
      const m = G.bloons.filter((b) => !b.dead && BT[b.type].moab).sort((p, q) => (q.type === "boss") - (p.type === "boss") || q.hp - p.hp)[0] || strongest();
      if (m) {
        const fx0 = m.x, fy0 = m.y;
        G.fx.push({ k: "bolt", x: m.x, y: -30, x2: m.x, y2: m.y, life: 0.7, max: 0.7 });
        G.fx.push({ k: "boom", x: fx0, y: fy0, r: 220, life: 1, max: 1, col: "#c6ff6a" });
        G.fx.push({ k: "flash", col: "rgba(200,255,120,.5)", life: 0.8, max: 0.8 });
        G.shake = 22;
        hit(m, a.dmg, src, null, true);
        G.fields.push({ fk: "fallout", x: fx0, y: fy0, r: a.r, dmg: a.fdmg, life: a.fall, max: a.fall, tick: 0, tickRate: 0.25, src: Object.assign({}, src, { dtype: "normal", moab: 0, proj: null }) });
        G.finalStrikes = (G.finalStrikes || 0) + 1;
        G.fx.push({ k: "banner", txt: "Final Strike", life: 1.6, max: 1.6 });
        sfx.boom();
      }
    } else if (a.type === "leap") {
      const m = strongest();
      if (m) {
        G.fx.push({ k: "dash", x: t.x, y: t.y - 30, x2: m.x, y2: m.y, life: 0.45, max: 0.45 });
        G.fx.push({ k: "ring", x: m.x, y: m.y, r: 10, R: a.r + 30, life: 0.5, max: 0.5, col: "#ffd0ff" });
        const mx = m.x, my = m.y;
        for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - mx, b.y - my) < a.r + BT[b.type].r * 0.5) hit(b, a.dmg, src, null, true);
        G.fields.push({ fk: "blades", x: mx, y: my, r: 70, dmg: a.sdmg, life: a.storm, max: a.storm, tick: 0, tickRate: 0.1, src: Object.assign({}, src, { dtype: "normal", proj: null }) });
        G.leaps = (G.leaps || 0) + 1;
        G.shake = 8;
        sfx.ability();
      }
    } else if (a.type === "charge") {
      G.dashes = G.map.built.map((p, i) => ({ path: i, d: 0, dmg: a.dmg, all: a.all, src: Object.assign({}, src, { proj: null }), hit: /* @__PURE__ */ new Set() }));
      G.charges = (G.charges || 0) + 1;
      G.fx.push({ k: "banner", txt: "Sword Charge", life: 1.6, max: 1.6 });
      sfx.ability();
    } else if (a.type === "bombrun") {
      let k = 0;
      for (const p of G.map.built) for (let d = 20; d < p.length; d += 46) {
        const q = posAt(p, d);
        if (k++ % 2 === 0) G.fx.push({ k: "boom", x: q[0], y: q[1], r: a.r, life: 0.5 + d / p.length * 0.6, max: 1.1 });
        for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q[0], b.y - q[1]) < a.r) hit(b, BT[b.type].moab ? a.dmg : a.all, src, null, true);
      }
      G.shake = 18;
      G.bombRuns = (G.bombRuns || 0) + 1;
      G.fx.push({ k: "banner", txt: "Carpet Bombing Run", life: 1.6, max: 1.6 });
      sfx.boom();
    } else if (a.type === "rstorm") {
      const base = t.gang ?? -Math.PI / 2, s = srcOf(t, t.eff, { proj: "missile", dmg: a.dmg, splash: 40, pierce: 15, speed: 700, life: 1.4, dtype: "normal", seek: false, knock: 0, moab: 4 });
      for (let i = 0; i < a.n; i++) spawnProj(s, t.x, t.y - 22, base + (Math.random() - 0.5) * 0.9, null);
      G.rstorms = (G.rstorms || 0) + 1;
      G.fx.push({ k: "banner", txt: "Rocket Storm", life: 1.4, max: 1.4 });
      sfx.boom();
    } else if (a.type === "oblit") {
      (G.sweeps || (G.sweeps = [])).push({ t, ang: t.gang ?? 0, left: a.dur, dmg: a.dmg, all: a.all, src: Object.assign({}, src, { proj: null }) });
      G.oblits = (G.oblits || 0) + 1;
      G.fx.push({ k: "banner", txt: "Obliteration Beam", life: 1.6, max: 1.6 });
      G.fx.push({ k: "flash", col: "rgba(255,80,90,.35)", life: 0.6, max: 0.6 });
      G.shake = 14;
      sfx.ability();
    } else if (a.type === "eoc") {
      const pool = G.towers.filter((o) => o !== t && !o.def.hero && o.base.kind !== "support" && o.base.kind !== "farm");
      const c = pool.sort((p, q) => q.spent - p.spent || Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y))[0];
      if (c) {
        c.overclock = G.time + a.dur;
        c.ocMul = a.mult;
        if (a.ultra) {
          c.ubStacks = Math.min(10, (c.ubStacks || 0) + 1);
          G.ultraMax = Math.max(G.ultraMax || 0, c.ubStacks);
        }
        G.dirty = true;
        burst2(c, "#ffd23a", a.ultra ? "Ultraboost " + c.ubStacks : "Overclock");
        G.eocs = (G.eocs || 0) + 1;
        G.lastOc = c;
      }
    } else if (a.type === "megaod") {
      t.megaOd = G.time + a.dur;
      for (let i = 0; i < 3; i++) G.fx.push({ k: "ring", x: t.x, y: t.y, r: 20 + i * 20, R: a.r + i * 40, life: 0.7 + i * 0.2, max: 0.7 + i * 0.2, col: ["#ffd23a", "#7df1ff", "#ffffff"][i] });
      for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - t.x, b.y - t.y) < a.r) hit(b, a.dmg, src, null, true);
      G.megaOds = (G.megaOds || 0) + 1;
      G.shake = 14;
      G.fx.push({ k: "banner", txt: "Mega-Sentry Overdrive", life: 1.6, max: 1.6 });
      sfx.ability();
    } else if (a.type === "chinook") supplyDrop(t, a);
    else if (a.type === "popawe") {
      t.awe = G.time + a.dur;
      t.aweEvery = a.every;
      t.aweT = 0;
      t.aweSrc = { r: a.r, dmg: a.dmg, stun: a.stun, moabStun: a.moabStun, dtype: "normal", camo: true, big: a.id === "cata" };
      G.aweCasts = (G.aweCasts || 0) + 1;
      G.shake = 10;
      sfx.horn();
      G.fx.push({ k: "banner", txt: a.name, life: 1.8, max: 1.8 });
    } else if (a.type === "stomp") stomp(t, a);
    else if (a.type === "roar") roar(t, a);
    else if (a.type === "surge") {
      t.surgeT = G.time + a.dur;
      G.spiritSurges = (G.spiritSurges || 0) + 1;
      G.dirty = true;
      sfx.horn();
      G.fx.push({ k: "banner", txt: "Spirit Surge", life: 1.4, max: 1.4 });
      for (const k of G.totems || []) if (k.t === t) G.fx.push({ k: "ring", x: k.x, y: k.y, r: 6, R: 90, life: 0.6, max: 0.6, col: "#ffffff" });
    } else if (a.type === "guardian") guardian(t, a);
    else if (a.type === "eclipse") eclipse(t, a);
    else if (a.type === "supernova") {
      t.novaT = G.time + a.dur;
      t.nova = a;
      G.novas = (G.novas || 0) + 1;
      sfx.horn();
      G.fx.push({ k: "banner", txt: "Supernova Convergence", life: 1.8, max: 1.8 });
      G.fx.push({ k: "ring", x: t.x, y: t.y, r: 20, R: 220, life: 0.8, max: 0.8, col: "#ffd23a" });
      G.fx.push({ k: "ring", x: t.x, y: t.y, r: 10, R: 180, life: 0.9, max: 0.9, col: "#9fd8ff" });
    } else if (a.type === "airsup") airSup(t, a);
    else if (a.type === "colossal") {
      hook(t, 1, () => true, 1);
    } else if (a.type === "transmute") {
      let n = 0;
      for (const b of G.bloons) if (!b.dead && BT[b.type].moab && !BT[b.type].bad) {
        G.fx.push({ k: "bolt", x: t.x, y: t.y - 30, x2: b.x, y2: b.y, life: 0.5, max: 0.5 });
        G.fx.push({ k: "ring", x: b.x, y: b.y, r: 10, R: 70, life: 0.5, max: 0.5, col: "#ffd23a" });
        b.type = "red";
        b.hp = b.maxhp = 1;
        b.fort = false;
        b.regrow = false;
        b.sticky = null;
        n++;
      }
      G.transmuted = (G.transmuted || 0) + n;
      G.fx.push({ k: "flash", col: "rgba(255,220,80,.45)", life: 0.7, max: 0.7 });
      G.fx.push({ k: "banner", txt: "Transmute Beam", life: 1.6, max: 1.6 });
      sfx.ability();
    } else if (a.type === "overdrive") {
      G.overdrive = G.time + a.dur;
      G.dirty = true;
      G.fx.push({ k: "flash", col: "rgba(255,240,170,.5)", life: 0.7, max: 0.7 });
      G.fx.push({ k: "banner", txt: "Beacon Overdrive", life: 1.6, max: 1.6 });
    } else if (a.type === "bailout") {
      if (!G.chimps) {
        earn(a.cash);
        G.lives += a.lives;
      }
      G.fx.push({ k: "text", x: t.x, y: t.y - 40, txt: G.chimps ? "No income in CHIMPS" : "+$" + a.cash + "  +" + a.lives + " lives", col: "#ffe066", life: 1.6, max: 1.6 });
      G.fx.push({ k: "flash", col: "rgba(255,215,80,.4)", life: 0.6, max: 0.6 });
      sfx.cash();
    } else if (a.type === "nuke") {
      const m = G.bloons.filter((b) => !b.dead && BT[b.type].moab).sort((p, q) => (q.type === "boss") - (p.type === "boss") || q.hp - p.hp)[0];
      if (m) {
        G.fx.push({ k: "bolt", x: m.x, y: -30, x2: m.x, y2: m.y, life: 0.6, max: 0.6 });
        G.fx.push({ k: "boom", x: m.x, y: m.y, r: a.r + 40, life: 0.8, max: 0.8, col: "#fff0a0" });
        G.fx.push({ k: "flash", col: "rgba(255,250,220,.6)", life: 0.7, max: 0.7 });
        G.shake = 16;
        G.nukes = (G.nukes || 0) + 1;
        hit(m, a.dmg, src, null, true);
        for (const b of G.bloons.slice()) if (!b.dead && b !== m && Math.hypot(b.x - m.x, b.y - m.y) < a.r) hit(b, 500, src, null, true);
        sfx.boom();
      }
    } else if (a.type === "naval") {
      for (const o of G.towers) if (Math.hypot(o.x - t.x, o.y - t.y) <= a.r) {
        o.naval = { until: G.time + a.dur, w: !!o.def.waterOnly };
        G.fx.push({ k: "ring", x: o.x, y: o.y, r: 8, R: 40, life: 0.5, max: 0.5, col: o.def.waterOnly ? "#7df1ff" : "#ffd23a" });
      }
      G.navalUses = (G.navalUses || 0) + 1;
      G.dirty = true;
      G.fx.push({ k: "nova", x: t.x, y: t.y, r: a.r, life: 0.6, max: 0.6, col: "#7df1ff" });
    } else if (a.type === "megamine") {
      const m = strongest();
      if (m) {
        const p = G.map.built[m.path];
        const q = posAt(p, Math.min(p.length - 10, m.d + 50));
        G.fields.push({ fk: "pile", mega: true, x: q[0], y: q[1], r: 30, dmg: 1, life: 30, max: 30, tick: 0, tickRate: 0.05, pierce: 1, maxp: 1, longLife: true, mine: { dmg: a.dmg, r: a.r, stun: a.stun }, owner: t, tier: 5, src: srcOf(t, t.eff, { burn: 0, splash: 0, knock: 0 }) });
        G.megaMines = (G.megaMines || 0) + 1;
      }
    } else if (a.type === "harpoon") {
      const pool = G.bloons.filter((b) => !b.dead && BT[b.type].moab && !BT[b.type].bad && (a.big || b.type === "moab" || b.type === "bfb")).sort((p, q) => BT[q.type].tier - BT[p.type].tier || q.d - p.d).slice(0, a.n);
      for (const b of pool) {
        const r0 = Math.round(rbe(b.type, b.fort)), v = Math.round(r0 * a.cash);
        b.dead = true;
        G.pops++;
        t.pops += r0;
        G.harpooned = (G.harpooned || 0) + 1;
        if (!G.chimps) earn(v);
        G.fx.push({ k: "bolt", x: t.x, y: t.y - 20, x2: b.x, y2: b.y, life: 0.6, max: 0.6 });
        G.fx.push({ k: "boom", x: b.x, y: b.y, r: 70, life: 0.6, max: 0.6, col: "#ffd23a" });
        G.fx.push({ k: "text", x: b.x, y: b.y - 40, txt: G.chimps ? "Takedown" : "+$" + v, col: "#ffe066", life: 1.4, max: 1.4 });
      }
      G.shake = 8;
      sfx.boom();
    } else if (a.type === "iceAge") {
      const s2 = Object.assign({}, src, { popFrozen: true, dtype: "normal" });
      for (const b of G.bloons.slice()) {
        if (b.dead) continue;
        if (BT[b.type].bad) b.chill = G.time + a.dur;
        else if (BT[b.type].moab) {
          b.slowT = a.dur;
          b.slowM = 0.35;
        } else {
          b.frozen = a.dur;
          b.brittle = Math.max(b.brittle || 0, 6);
        }
        hit(b, a.dmg, s2, null);
      }
      G.iceAges = (G.iceAges || 0) + 1;
      G.fx.push({ k: "flash", col: "rgba(170,235,255,.6)", life: 0.9, max: 0.9 });
      G.fx.push({ k: "banner", txt: "Ice Age", life: 1.6, max: 1.6 });
      sfx.freeze();
    } else if (a.type === "cataclysm") {
      mireAll(t, { len: a.len, bonus: a.bonus });
      for (const b of G.bloons.slice()) {
        if (b.dead || BT[b.type].bad) continue;
        b.stun = Math.max(b.stun, a.dur);
        hit(b, a.dmg, src, null);
      }
      G.cataclysms = (G.cataclysms || 0) + 1;
      G.fx.push({ k: "flash", col: "rgba(120,220,60,.45)", life: 0.8, max: 0.8 });
      G.fx.push({ k: "banner", txt: "Mire Cataclysm", life: 1.6, max: 1.6 });
    } else if (a.type === "supernova") {
      G.fx.push({ k: "nova", x: t.x, y: t.y, r: 1400, life: 0.9, max: 0.9, col: "#ffe9a8" });
      G.fx.push({ k: "flash", col: "rgba(255,240,200,.75)", life: 1, max: 1 });
      G.fx.push({ k: "banner", txt: "Supernova", life: 1.6, max: 1.6 });
      G.shake = 22;
      for (const b of G.bloons.slice()) if (!b.dead) hit(b, BT[b.type].moab ? a.dmg : a.all, src, null, true);
      G.supernovas = (G.supernovas || 0) + 1;
      sfx.boom();
    } else if (a.type === "darkshift") {
      darkshift(t);
    } else if (a.type === "phoenix") {
      G.phoenixes.push({ t, life: a.dur, dmg: a.dmg, ang: 0, cd: 0, x: t.x, y: t.y });
    }
    G.fx.push({ k: "ring", x: t.x, y: t.y, r: 10, R: 120, life: 0.6, max: 0.6, col: "#ffffff" });
    sfx.ability();
    emit("ability", { t, a });
    G.dirty = true;
    return true;
  }
  function mireAll(t, a) {
    for (const b of G.bloons) {
      if (b.dead || BT[b.type].bad) continue;
      b.slowT = Math.max(b.slowT, a.len);
      b.slowM = Math.min(b.slowM, BT[b.type].moab ? 0.7 : 0.45);
      b.mired = G.time + a.len;
      b.miredAmt = a.bonus || 2;
    }
    G.fx.push({ k: "flash", col: "rgba(110,200,60,.28)", life: 0.5, max: 0.5 });
    G.mires = (G.mires || 0) + 1;
  }
  function strongest() {
    let m = null;
    for (const b of G.bloons) if (!b.dead && (!m || BT[b.type].tier > BT[m.type].tier || BT[b.type].tier === BT[m.type].tier && b.d > m.d)) m = b;
    return m;
  }
  function step(dt) {
    if (!G || G.over || G.paused) return;
    G.time += dt;
    G.stepN++;
    if (G.dirty || G.stepN % 6 === 0) {
      computeEff();
      G.dirty = false;
    }
    if (G.running) {
      G.rtime += dt;
      while (G.spawns.length && G.spawns[0].t <= G.rtime) {
        const s = G.spawns.shift();
        let ty2 = s.type;
        if (G.siphon > G.time && !BT[ty2].moab) {
          const k = BT[ty2].kids;
          G.siphoned = (G.siphoned || 0) + 1;
          if (!k.length) continue;
          ty2 = k[0];
        }
        const nb = makeBloon(ty2, s, s.path, 0);
        G.bloons.push(nb);
        onSpawn(nb);
      }
    }
    const sc = speedScale(G.round);
    for (const b of G.bloons) {
      if (b.dead) continue;
      if (b.frozen > 0) {
        b.frozen -= dt;
        if (b.frozen <= 0 && b.thawSlow) {
          b.slowT = b.thawDur;
          b.slowM = 1 - b.thawSlow;
        }
      }
      if (b.stun > 0) b.stun -= dt;
      if (b.slowT > 0) {
        b.slowT -= dt;
        if (b.slowT <= 0) b.slowM = 1;
      }
      let v = BT[b.type].speed * BASE_SPEED * sc * (BT[b.type].bad ? 1 : b.slowM * (G.sabotage > 0 ? G.sabMult : 1));
      if (BT[b.type].bad && b.chill > G.time) v *= 0.85;
      if (b.vortex) v *= 1.7;
      if (b.wind > G.time) v *= 1.5;
      if (G.timeStop > G.time) v *= 0.3;
      if (b.speedMul) v *= b.speedMul;
      if ((b.frozen > 0 || b.stun > 0) && !BT[b.type].bad) v = 0;
      b.d += v * dt;
      if (G.noLeakUntil > G.time && b.d >= G.map.built[b.path].length - 2) b.d = G.map.built[b.path].length - 2;
      const path = G.map.built[b.path];
      if (b.d >= path.length) {
        b.dead = true;
        b.leaked = true;
        if (b.type === "boss") {
          G.boss = null;
          if (!G.sandbox) {
            G.lives = 0;
            G.over = true;
            clearSave();
            sfx.leak();
            emit("lose", {});
          }
          continue;
        }
        const bh = G.towers.find((t) => t.base.blackHole);
        if (bh && G.blackHoleCd <= 0) {
          G.blackHoleCd = bh.base.blackHole;
          G.swallowed = (G.swallowed || 0) + 1;
          G.fx.push({ k: "hole", x: b.x, y: b.y, life: 1, max: 1 });
          sfx.boom();
          continue;
        }
        let l = Math.ceil(rbe(b.type, b.fort));
        if (G.shield > 0) {
          const a = Math.min(G.shield, l);
          G.shield -= a;
          l -= a;
        }
        G.lives -= l;
        G.livesLost += l;
        sfx.leak();
        emit("leak", { l });
        if (G.kitOn.leak) for (const fn of G.kitOn.leak) fn(b, l, kctx);
        if (G.lives <= 0) {
          G.lives = 0;
          G.over = true;
          clearSave();
          emit("lose", {});
        }
        continue;
      }
      const p = posAt(path, b.d);
      b.x = p[0];
      b.y = p[1];
      b.ang = p[2];
      if (BT[b.type].bad && b.type !== "boss") bossTick(b, dt, G, bossApi);
      if (b.regrow && !BT[b.type].moab) {
        b.rgT += dt;
        if (b.rgT >= 3) {
          b.rgT = 0;
          const n = regrowNext(b.type, b.origin);
          if (n) {
            b.type = n;
            if (BT[n].hp) {
              b.hp = b.maxhp = b.fort ? BT[n].fhp : BT[n].hp;
            }
          }
        }
      }
      if (b.burnT > 0) {
        b.burnT -= dt;
        b.burnAcc += b.burnDps * dt;
        if (b.burnAcc >= 1) {
          const d = Math.floor(b.burnAcc);
          b.burnAcc -= d;
          hit(b, d, Object.assign({}, b.burnSrc, { burn: 0, stun: 0, knock: 0, dtype: "normal" }), null, true);
        }
      }
    }
    buildGrid();
    for (const f of G.fields) {
      if (f.fk === "btrap") {
        trapTick(f);
        continue;
      }
      if (f.fk === "mfire") {
        fireTick(f, dt);
        continue;
      }
      if (f.fk === "ctrap") {
        for (const b of G.bloons) if (f.n > 0 && !b.dead && b.camo && Math.hypot(b.x - f.x, b.y - f.y) < f.r + BT[b.type].r * 0.5) {
          b.camo = false;
          f.n--;
          G.decamoed = (G.decamoed || 0) + 1;
          G.fx.push({ k: "ring", x: b.x, y: b.y, r: 6, R: 30, life: 0.4, max: 0.4, col: "#7df1ff" });
        }
        if (f.n <= 0) f.life = 0;
        continue;
      }
      f.life -= dt;
      f.tick -= dt;
      if (f.tick <= 0) {
        f.tick = f.tickRate || 0.15;
        for (const b of near(f.x, f.y, f.x, f.y, f.r)) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < f.r + BT[b.type].r * 0.5) {
          hit(b, f.dmg, f.src, null);
          if (f.pierce !== void 0 && --f.pierce <= 0) {
            f.life = 0;
            if (f.mine) mineBoom(f);
            break;
          }
        }
      }
    }
    G.fields = G.fields.filter((f) => f.life > 0);
    if (G.dashes && G.dashes.length) {
      for (const ds of G.dashes) {
        const p = G.map.built[ds.path];
        const d0 = ds.d;
        ds.d += 1400 * dt;
        const q = posAt(p, Math.min(ds.d, p.length - 1));
        G.fx.push({ k: "dash", x: ds.px ?? q[0], y: ds.py ?? q[1], x2: q[0], y2: q[1], life: 0.6, max: 0.6 });
        ds.px = q[0];
        ds.py = q[1];
        G.dashPos = q;
        for (const b of G.bloons) if (!b.dead && !ds.hit.has(b.id) && b.path === ds.path && b.d >= d0 - 70 && b.d <= ds.d + 70) {
          ds.hit.add(b.id);
          hit(b, BT[b.type].moab ? ds.dmg : ds.all, ds.src, null, true);
          G.chargeHits = (G.chargeHits || 0) + 1;
        }
      }
      G.dashes = G.dashes.filter((ds) => ds.d < G.map.built[ds.path].length);
    }
    if (G.sweeps && G.sweeps.length) {
      for (const sw of G.sweeps) {
        const a0 = sw.ang;
        sw.ang += 3.4 * dt;
        sw.left -= dt;
        const ox = sw.t.x, oy = sw.t.y - 22;
        sw.t.beamVis = { x0: ox, y0: oy, x1: ox + Math.cos(sw.ang) * 1600, y1: oy + Math.sin(sw.ang) * 1600, w: 34, col: "#ff3a5a", until: G.time + 0.06 };
        for (const b of G.bloons.slice()) {
          if (b.dead) continue;
          let d = Math.atan2(b.y - oy, b.x - ox) - a0;
          d = (d % 6.2832 + 6.2832) % 6.2832;
          if (d <= 3.4 * dt + 0.04) {
            hit(b, BT[b.type].moab ? sw.dmg : sw.all, sw.src, null, true);
            G.oblitHits = (G.oblitHits || 0) + 1;
          }
        }
      }
      G.sweeps = G.sweeps.filter((s) => s.left > 0);
    }
    for (const b of G.bloons) if (b.sticky && !b.dead) {
      b.sticky.t -= dt;
      if (b.sticky.t <= 0) {
        const sk = b.sticky;
        b.sticky = null;
        G.fx.push({ k: "boom", x: b.x, y: b.y, r: 60, life: 0.5, max: 0.5 });
        G.shake = 6;
        hit(b, sk.dmg, sk.src, null, true);
      }
    }
    const magAll = G.towers.some((t) => t.base.magnetAll);
    for (const c of G.coins) {
      c.age += dt;
      if (magAll) c.auto = true;
      const k = Math.min(1, c.age * 4);
      c.x += (c.tx - c.x) * k * 0.2;
      c.y += (c.ty - c.y) * k * 0.2;
      const hv = G.hover && Math.hypot(G.hover[0] - c.x, G.hover[1] - c.y) < (c.magnet ? 90 : 34);
      if (c.auto && c.age > 0.4 || hv || c.age > 8) {
        c.done = true;
        earn(c.val);
        sfx.cash();
        G.fx.push({ k: "coinfly", x: c.x, y: c.y, life: 0.5, max: 0.5 });
        if (G.showNums) G.fx.push({ k: "text", x: c.x, y: c.y - 6, txt: "+$" + c.val, col: "#ffe066", life: 0.9, max: 0.9 });
      }
    }
    G.coins = G.coins.filter((c) => !c.done);
    if (G.blackHoleCd > 0) G.blackHoleCd -= dt;
    if (G.timeStop > G.time && Math.floor(G.time * 2) !== Math.floor((G.time - dt) * 2)) sfx.tick();
    if (G.sandbox) G.cash = Math.max(G.cash, 999999);
    if (G.sbQueue.length) {
      G.sbT = (G.sbT || 0) - dt;
      while (G.sbQueue.length && G.sbT <= 0) {
        const q = G.sbQueue.shift();
        {
          const nb = makeBloon(q.type, q, q.path, 0);
          G.bloons.push(nb);
          onSpawn(nb);
        }
        G.sbT = 0.12;
      }
    }
    if (G.sabotage > 0) {
      G.sabotage -= dt;
      if (G.sabotage <= 0) {
        G.sabMult = 1;
        G.sabWeaken = 1;
      }
    }
    if (G.marines && G.marines.length) marineStep(dt);
    if (G.shells && G.shells.length || G.craters && G.craters.length) shellStep(dt);
    for (const t of G.towers) {
      const e = t.eff;
      if (!e) continue;
      for (const id in t.acd) if (t.acd[id] > 0) t.acd[id] -= dt * (G.cdMul || 1) * (G.reactor && t.def.waterOnly ? 1.15 : 1);
      for (const id in t.aact) if (t.aact[id] > 0) t.aact[id] -= dt;
      t.anim = Math.max(0, t.anim - dt * 6);
      if (t.stunT > G.time) {
        t.stunned = true;
        continue;
      }
      t.stunned = false;
      if (t.def.schema) {
        const k = kindFor(t);
        if (k && k.update) {
          if (!t.kinit && k.init) {
            t.kinit = 1;
            k.init(t, kctx);
          }
          k.update(t, dt, kctx);
        }
        continue;
      }
      if (e.kind === "ace") {
        aceStep(t, e, dt);
        continue;
      }
      if (e.kind === "gun") {
        gunStep(t, e, dt);
        continue;
      }
      if (e.kind === "heli") {
        heliStep(t, e, dt);
        continue;
      }
      if (e.kind === "mortar") {
        mortarStep(t, e, dt);
        continue;
      }
      if (e.sky || e.sea || e.land) beastStep(t, e, dt);
      if (e.totemN) totemStep(t, e, dt);
      if (t.novaT > G.time) novaStep(t, e, dt);
      if (e.sentry || e.megas) engExtras(t, e, dt);
      if (e.kind === "support") continue;
      if (e.kind === "spike") {
        t.cd -= dt;
        if (t.cd <= 0 && (G.running || G.bloons.length)) {
          layPile(t, e);
          t.cd = e.rate;
        }
        for (const a of e.alts || []) {
          t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt;
          if (t.altT[a.id] <= 0 && G.running) {
            spikeStorm(t, a.n);
            t.altT[a.id] = a.every;
          }
        }
        continue;
      }
      if (e.kind === "farm") {
        if (G.running && !G.chimps) {
          for (let i = t.coinQ.length - 1; i >= 0; i--) if (G.rtime >= t.coinQ[i]) {
            t.coinQ.splice(i, 1);
            t.anim = 1;
            const a = Math.random() * 6.283, d = 30 + Math.random() * 40;
            G.coins.push({ x: t.x, y: t.y - 20, tx: Math.max(20, Math.min(W - 20, t.x + Math.cos(a) * d)), ty: Math.max(20, Math.min(H - 20, t.y + Math.sin(a) * d * 0.7)), val: Math.round(e.coinVal * (G.M.market ? 1.15 : 1)), age: 0, auto: !!e.autoCollect, magnet: !!e.magnet, t });
          }
        }
        continue;
      }
      if (e.decamo) {
        for (const b of G.bloons) if (b.camo && b.type !== "ddt" && Math.hypot(b.x - t.x, b.y - t.y) < e.range) b.camo = false;
      }
      if (e.auraSlow) {
        for (const b of G.bloons) if (Math.hypot(b.x - t.x, b.y - t.y) < e.range) {
          b.slowT = Math.max(b.slowT, 0.1);
          b.slowM = Math.min(b.slowM, BT[b.type].moab ? 0.85 : e.auraSlow);
        }
      }
      if (e.phx) {
        const have = G.phoenixes.filter((p) => p.t === t && p.perm).length;
        for (let i = have; i < e.phx; i++) G.phoenixes.push({ t, perm: true, gold: true, life: 1e9, dmg: e.phxDmg, ang: i * 3.14, cd: 0, x: t.x, y: t.y });
      }
      if (e.permPhoenix && !G.phoenixes.some((p) => p.t === t && p.perm)) G.phoenixes.push({ t, perm: true, life: 1e9, dmg: 4, ang: 3, cd: 0, x: t.x, y: t.y });
      if (e.permSab) {
        G.sabotage = Math.max(G.sabotage, 0.5);
        G.sabMult = Math.min(G.sabMult, e.permSab);
      }
      if (e.wrath) {
        const has = G.bloons.some((b) => Math.abs(b.x - t.x) < e.range && Math.abs(b.y - t.y) < e.range);
        t.wrath = Math.max(0, Math.min(10, (t.wrath || 0) + (has ? dt * 1.5 : -dt * 4)));
      }
      if (e.orbit) {
        t.orbT = (t.orbT || 0) - dt;
        if (t.orbT <= 0) {
          t.orbT = 0.1;
          const o = e.orbit, s = srcOf(t, e, { knock: 0 });
          for (let i = 0; i < o.n; i++) {
            const a = G.time * 2.4 + i * 6.283 / o.n;
            const ox = t.x + Math.cos(a) * o.r, oy = t.y - 10 + Math.sin(a) * o.r * 0.8;
            for (const b of near(ox, oy, ox, oy, 40)) if (!b.dead && Math.hypot(b.x - ox, b.y - oy) < 16 + BT[b.type].r * 0.6) hit(b, o.dmg, s, null);
          }
        }
      }
      if (e.planes) {
        const pl = e.planes;
        t.plT = (t.plT || 0) - dt;
        t.msT = (t.msT || 0) - dt;
        if (t.plT <= 0) {
          t.plT = pl.rate;
          const s = srcOf(t, e, { proj: "bolt", dmg: pl.dmg, pierce: pl.pierce, speed: 900, life: 0.55, splash: 0, knock: 0, bounce: 0, seek: false, camo: true });
          for (let i = 0; i < pl.n; i++) {
            const q = planePos(t, i, pl.n);
            const b = nearestBloon(q[0], q[1], 300, null, true);
            if (b) {
              spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]), b);
              G.planeShots = (G.planeShots || 0) + 1;
            }
          }
        }
        if (pl.missile && t.msT <= 0) {
          t.msT = pl.missile.every;
          const s = srcOf(t, e, { proj: "bomb", dmg: pl.missile.dmg, pierce: 20, splash: 55, speed: 620, life: 1.4, moab: pl.missile.moab, seek: true, dtype: "normal", camo: true, knock: 0, bounce: 0 });
          for (let i = 0; i < pl.n; i++) {
            const q = planePos(t, i, pl.n);
            const b = nearestBloon(q[0], q[1], 420, null, true);
            if (b) {
              spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]), b);
              G.missiles = (G.missiles || 0) + 1;
            }
          }
        }
      }
      if (e.frostAura) {
        t.frT = (t.frT || 0) - dt;
        if (t.frT <= 0) {
          t.frT = 0.3;
          for (const b of G.bloons) {
            if (b.dead || Math.hypot(b.x - t.x, b.y - t.y) > e.range) continue;
            if (BT[b.type].bad) {
              b.chill = G.time + 0.4;
              G.chilled = (G.chilled || 0) + 1;
            } else if (BT[b.type].moab) {
              b.slowT = Math.max(b.slowT, 0.4);
              b.slowM = Math.min(b.slowM, 0.5);
            } else {
              b.frozen = Math.max(b.frozen, 0.5);
              b.brittle = Math.max(b.brittle || 0, 4);
            }
          }
        }
      }
      if (e.forest) {
        t.forT = (t.forT || 0) - dt;
        if (t.forT <= 0) {
          t.forT = 0.5;
          const s = srcOf(t, e, { dtype: "normal", knock: 0, burn: 0, slow: 0 });
          for (const b of G.bloons.slice()) if (!b.dead && (!b.camo || e.camo)) hit(b, Math.hypot(b.x - t.x, b.y - t.y) < e.range ? e.forest.near : e.forest.dmg, s, null);
        }
      }
      t.cd -= dt;
      if (t.cd <= 0) {
        let b = pickTarget(t, e);
        if (!b && e.intel) b = intelTarget(t, e);
        if (b) {
          attack(t, e, b);
          t.cd = e.rate;
          if (e.dual) {
            const m0 = t.mode;
            t.mode = (m0 + 1) % 4;
            const b2 = pickTarget(t, e);
            t.mode = m0;
            if (b2) {
              const f = t.face, an = t.ang;
              attack(t, e, b2);
              t.face = f;
              t.ang = an;
            }
          }
        }
      }
      for (const a of e.alts || []) {
        t.altT[a.id] = (t.altT[a.id] ?? (a.start ?? a.every)) - dt;
        if (t.altT[a.id] <= 0) {
          if (altAttack(t, e, a)) t.altT[a.id] = a.every;
          else t.altT[a.id] = 0.1;
        }
      }
    }
    if (G.allies && G.allies.length) {
      for (const a of G.allies) {
        a.life -= dt;
        if (a.update) a.update(a, dt, kctx);
      }
      G.allies = G.allies.filter((a) => a.life > 0);
    }
    if (G.sentries && G.sentries.length) sentryStep(dt);
    if (G.totems && G.totems.length) totemTick(dt);
    if (G.guards && G.guards.length) guardStep(dt);
    for (const ph of G.phoenixes) {
      ph.life -= dt;
      ph.ang += dt * 1.4;
      ph.x = 640 + Math.cos(ph.ang) * 300;
      ph.y = 360 + Math.sin(ph.ang) * 190;
      ph.cd -= dt;
      if (ph.cd <= 0) {
        const b = nearestBloon(ph.x, ph.y, 2e3, null, true);
        if (b) {
          ph.cd = 0.18;
          spawnProj({ tower: ph.t, dtype: "normal", dmg: ph.dmg, pierce: 8, splash: 30, speed: 700, life: 1.2, proj: "fireball", camo: true, moab: 2 }, ph.x, ph.y, Math.atan2(b.y - ph.y, b.x - ph.x), b);
        }
      }
    }
    G.phoenixes = G.phoenixes.filter((p) => p.life > 0);
    if (Math.floor(G.time) !== Math.floor(G.time - dt)) sampleDps();
    for (const p of G.projs) if (!p.dead) updateProj(p, dt);
    G.projs = G.projs.filter((p) => !p.dead);
    G.bloons = G.bloons.filter((b) => !b.dead);
    for (const f of G.fx) f.life -= dt;
    G.fx = G.fx.filter((f) => f.life > 0);
    if (G.shake) G.shake = Math.max(0, G.shake - dt * 20);
    if (G.apop && G.running && !G.spawns.length && !G.over && G.round < G.maxRound && G.bloons.length) apopNext();
    if (G.running && !G.spawns.length && !G.bloons.length && !G.over) endRound();
  }
  var SAVE = (m, d) => "pf-save-" + m + "-" + d;
  function saveGame() {
    if (G && (G.daily || G.odyssey)) return;
    if (G.sandbox || G.chimps) return;
    try {
      const data = {
        v: 2,
        mapIdx: G.mapIdx,
        diff: G.diff,
        heroId: G.heroId,
        round: G.round,
        cash: G.cash,
        lives: G.lives,
        pops: G.pops,
        cashEarned: G.cashEarned,
        freeplay: G.freeplay,
        cleared: G.cleared || [],
        ts: Date.now(),
        towers: G.towers.map((t) => ({ id: t.def.id, x: t.x, y: t.y, tiers: t.tiers, spent: t.spent, pops: t.pops, mode: t.mode, camoPri: t.camoPri, lvl: t.lvl, xp: t.xp, paragon: !!t.paragon, degree: t.degree || 0 }))
      };
      localStorage.setItem(SAVE(G.mapIdx, G.diff), JSON.stringify(data));
    } catch (e) {
    }
  }
  function clearSave() {
    try {
      localStorage.removeItem(SAVE(G.mapIdx, G.diff));
    } catch (e) {
    }
  }
  function readSave(m, d) {
    try {
      const s = localStorage.getItem(SAVE(m, d));
      return s ? JSON.parse(s) : null;
    } catch (e) {
      return null;
    }
  }
  function loadGame(data) {
    newGame(data.mapIdx, data.diff, data.heroId);
    Object.assign(G, { round: data.round, cash: data.cash, lives: data.lives, pops: data.pops, cashEarned: data.cashEarned || 0, freeplay: !!data.freeplay, roundsCleared: data.round, cleared: data.cleared || [] });
    for (const s of data.towers) {
      const def = defOf(s.id);
      if (!def) continue;
      const t = { id: uid++, def, x: s.x, y: s.y, tiers: s.tiers, spent: s.spent, pops: s.pops, cd: 0.2, altT: {}, mode: s.mode || 0, camoPri: !!s.camoPri, face: 1, anim: 0, acd: {}, aact: {}, shots: 0, lvl: s.lvl || 1, xp: s.xp || 0, ang: 0, coinQ: [], paragon: !!s.paragon, degree: s.degree || 0 };
      refresh(t);
      G.towers.push(t);
    }
    return G;
  }
  function trackPts(t, range) {
    if (t._tp && t._tpR === range && t._tpX === t.x && t._tpY === t.y) return t._tp;
    const out2 = [];
    G.map.built.forEach((p, pi) => {
      for (let d = 0; d < p.length; d += 10) {
        const q = posAt(p, d);
        if (Math.hypot(q[0] - t.x, q[1] - t.y) <= range) out2.push({ x: q[0], y: q[1], d, pi, prog: d / p.length });
      }
    });
    t._tp = out2;
    t._tpR = range;
    t._tpX = t.x;
    t._tpY = t.y;
    return out2;
  }
  function makePile(t, e, x, y, pierce, life) {
    G.fields.push({ fk: "pile", x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, r: 15, dmg: e.dmg, life, max: life, tick: 0, tickRate: 0.06, pierce, maxp: pierce, longLife: !!e.longLife, mine: e.mine, owner: t, tier: Math.max(...t.tiers), src: srcOf(t, e, { burn: 0, splash: 0, knock: 0 }) });
  }
  function layPile(t, e) {
    const pts = trackPts(t, e.range);
    if (!pts.length) return;
    let p;
    const m = t.mode;
    if (m === 1) {
      p = pts.reduce((a, b) => Math.hypot(b.x - t.x, b.y - t.y) < Math.hypot(a.x - t.x, a.y - t.y) ? b : a);
    } else if (m === 2) {
      p = pts.reduce((a, b) => b.prog > a.prog ? b : a);
    } else if (m === 3 || e.smart) {
      let lead = null;
      for (const b of G.bloons) if (!b.dead && (!lead || b.d / G.map.built[b.path].length > lead.d / G.map.built[lead.path].length)) lead = b;
      const ahead = lead ? pts.filter((q) => q.pi === lead.path && q.d > lead.d) : [];
      p = ahead.length ? ahead.reduce((a, b) => b.d < a.d ? b : a) : pts.reduce((a, b) => b.prog > a.prog ? b : a);
    } else p = pts[Math.floor(Math.random() * pts.length)];
    t.anim = 1;
    t.face = p.x < t.x ? -1 : 1;
    G.fx.push({ k: "brewfly", x: t.x, y: t.y - 30, x2: p.x, y2: p.y, life: 0.3, max: 0.3, col: "#c9ccd4" });
    makePile(t, e, p.x, p.y, e.pierce, e.pileLife);
    G.piles = (G.piles || 0) + 1;
  }
  function spikeStorm(t, n) {
    const e = t.eff || t.base;
    for (let i = 0; i < n; i++) {
      const pi = i % G.map.built.length, p = G.map.built[pi];
      const q = posAt(p, Math.random() * p.length);
      makePile(t, e, q[0], q[1], Math.max(3, Math.round(e.pierce * 0.6)), 12);
    }
    G.fx.push({ k: "flash", col: "rgba(220,220,230,.35)", life: 0.4, max: 0.4 });
  }
  function mineBoom(f) {
    const m = f.mine;
    G.fx.push({ k: "boom", x: f.x, y: f.y, r: m.r, life: 0.45, max: 0.45, col: m.dmg > 50 ? "#9fe8ff" : null });
    sfx.boom();
    const s = Object.assign({}, f.src, { dtype: "normal", moabStun: m.stun || 0, stun: m.stun || 0 });
    for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < m.r) hit(b, m.dmg, s, null);
  }
  function darkshift(t) {
    let lead = null;
    for (const b of G.bloons) if (!b.dead && (!lead || b.d / G.map.built[b.path].length > lead.d / G.map.built[lead.path].length)) lead = b;
    if (!lead) return false;
    const p = G.map.built[lead.path], tx2 = t.x, ty2 = t.y;
    G.towers = G.towers.filter((o) => o !== t);
    for (let k = 0; k < 200; k++) {
      const q = posAt(p, Math.min(p.length - 20, lead.d + 60 + Math.random() * 120));
      const a = Math.random() * 6.283, r = G.map.trackW / 2 + t.def.foot + 6 + Math.random() * 30;
      const x = q[0] + Math.cos(a) * r, y = q[1] + Math.sin(a) * r;
      if (canPlace(t.def, x, y)) {
        G.fx.push({ k: "hole", x: tx2, y: ty2, life: 0.6, max: 0.6 });
        t.x = x;
        t.y = y;
        G.fx.push({ k: "hole", x, y, life: 0.6, max: 0.6 });
        G.shifts = (G.shifts || 0) + 1;
        break;
      }
    }
    G.towers.push(t);
    G.dirty = true;
    return true;
  }
  function sandboxSpawn(type, n, mods) {
    for (let i = 0; i < n; i++) G.sbQueue.push({ type, camo: !!mods.camo, regrow: !!mods.regrow, fort: !!mods.fort, bossTier: mods.bossTier || 1, vortex: !!mods.vortex, phantom: !!mods.phantom, path: i % G.map.built.length });
  }
  function sandboxClear() {
    G.bloons = [];
    G.sbQueue = [];
    G.spawns = [];
  }
  function sandboxResetCds() {
    for (const t of G.towers) for (const id in t.acd) t.acd[id] = 0;
  }
  function sampleDps() {
    if (!G) return;
    for (const t of G.towers) {
      (t.dh || (t.dh = [])).push(t.dmgDone || 0);
      if (t.dh.length > 6) t.dh.shift();
      t.dps = t.dh.length > 1 ? (t.dh[t.dh.length - 1] - t.dh[0]) / (t.dh.length - 1) : 0;
    }
  }
  var BOSS_ROUNDS = [40, 60, 80, 100, 120];
  var BOSS_HP = [2e4, 75e3, 3e5, 12e5, 4e6];
  var ROMAN = ["I", "II", "III", "IV", "V"];
  var SURGE = [[["ceramic", 14]], [["ceramic", 8], ["moab", 3]], [["moab", 5], ["bfb", 2]], [["bfb", 3], ["ddt", 3], ["zomg", 1]], [["zomg", 2], ["ddt", 5], ["bfb", 3]]];
  function bossCheck(b) {
    while (b.skulls < 3 && b.hp <= b.maxhp * (0.75 - 0.25 * b.skulls)) {
      b.skulls++;
      bossSurge(b);
      if (b.vortex) shockwave(b);
      if (b.phantom) rift(b);
    }
  }
  function bossSurge(b) {
    G.surges++;
    sfx.horn();
    G.shake = 16;
    G.fx.push({ k: "flash", col: "rgba(255,60,60,.35)", life: 0.6, max: 0.6 });
    for (let i = 0; i < 3; i++) G.fx.push({ k: "ring", x: b.x, y: b.y, r: 20 + i * 30, R: 300 + i * 110, life: 0.8 + i * 0.2, max: 0.8 + i * 0.2, col: ["#ff3a3a", "#ffd23a", "#ffffff"][i] });
    G.fx.push({ k: "banner", txt: "Boss Surge " + b.skulls + " of 3", life: 1.8, max: 1.8 });
    let n = 0;
    for (const [ty2, c] of SURGE[b.bossTier - 1]) for (let i = 0; i < c; i++) {
      const nb = makeBloon(ty2, { fort: b.bossTier >= 4 && BT[ty2].moab }, b.path, Math.max(0, b.d - 40 - n * 16));
      G.bloons.push(nb);
      n++;
    }
    emit("bossSurge", { tier: b.bossTier, n: b.skulls });
  }
  function bossDown(b) {
    const bounty = [5e3, 15e3, 4e4, 9e4, 2e5][b.bossTier - 1];
    G.bossKills++;
    G.boss = null;
    if (b.vortex) G.killedVortex = true;
    if (b.phantom) G.killedPhantom = true;
    if (!G.chimps) earn(bounty);
    G.fx.push({ k: "flash", col: "rgba(255,240,180,.7)", life: 0.9, max: 0.9 });
    for (let i = 0; i < 4; i++) G.fx.push({ k: "ring", x: b.x, y: b.y, r: 20, R: 200 + i * 120, life: 0.9 + i * 0.2, max: 0.9 + i * 0.2, col: ["#ffd23a", "#ff7ad9", "#7df1ff", "#ffffff"][i] });
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * 6.283;
      G.fx.push({ k: "spark", x: b.x, y: b.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340 - 80, col: i % 2 ? "#ffd23a" : "#ff5a5a", life: 1, max: 1 });
    }
    G.fx.push({ k: "banner", txt: BN(b) + " Tier " + ROMAN[b.bossTier - 1] + " defeated  +$" + bounty, life: 3, max: 3 });
    G.shake = 18;
    sfx.defeat("boss");
    deathFx(b.x, b.y, "#ff7a3a", 60, "boss");
    emit("bossDown", { tier: b.bossTier, bounty });
  }
  function inObs(o, x, y, pad) {
    if (o.c) return Math.hypot(x - o.c[0], y - o.c[1]) < o.c[2] + pad;
    const [rx, ry, rw, rh] = o.r;
    return x > rx - pad && x < rx + rw + pad && y > ry - pad && y < ry + rh + pad;
  }
  function planePos(t, i, n, ahead = 0) {
    const a = (G.time + ahead) * 0.5 + i * 6.283 / n + t.id % 7;
    return [640 + Math.cos(a) * (430 + i * 30), 360 + Math.sin(a) * (220 + i * 25)];
  }
  function onTrack(x, y) {
    return G.map.built.some((p) => distToPath(p, x, y) < G.map.trackW / 2 + 4);
  }
  function usePower(kind, x, y) {
    if (!G || G.chimps || G.over) return false;
    if (!G.powers) G.powers = { spikes: 2, trap: 2, time: 2, boost: 2, cash: 2 };
    if (!G.sandbox && !(G.powers[kind] > 0)) return false;
    if (kind === "boost") {
      G.boostT = G.time + 10;
      G.dirty = true;
      G.fx.push({ k: "flash", col: "rgba(255,215,80,.4)", life: 0.6, max: 0.6 });
      G.fx.push({ k: "banner", txt: "Tower Boost", life: 1.4, max: 1.4 });
      sfx.ability();
    } else if (kind === "cash") {
      G.coins.push({ x: 640, y: 80, tx: 640, ty: 320, val: 2e3, age: 0, auto: true, crate: true });
      G.fx.push({ k: "banner", txt: "Cash Drop", life: 1.4, max: 1.4 });
      sfx.cash();
    } else if (kind === "time") {
      G.timeStop = G.time + 8;
      G.fx.push({ k: "flash", col: "rgba(110,180,255,.4)", life: 0.6, max: 0.6 });
      G.fx.push({ k: "banner", txt: "Time Stop", life: 1.4, max: 1.4 });
      sfx.freeze();
    } else {
      if (!onTrack(x, y)) return false;
      if (kind === "spikes") G.fields.push({ fk: "pile", power: true, x, y, r: 18, dmg: 1, life: 1e9, max: 1e9, tick: 0, tickRate: 0.05, pierce: 25, maxp: 25, longLife: true, owner: null, tier: 3, src: { dtype: "normal", dmg: 1, pierce: 1, camo: true, moab: 0, cer: 0 } });
      else if (kind === "trap") G.fields.push({ fk: "ctrap", x, y, r: 24, life: 1e9, max: 1e9, n: 100 });
      else return false;
      sfx.place();
    }
    if (!G.sandbox) G.powers[kind]--;
    G.powersUsed = (G.powersUsed || 0) + 1;
    return true;
  }
  function hook(t, n, allow, cash) {
    const pool = G.bloons.filter((b) => !b.dead && b.type !== "boss" && BT[b.type].moab && allow(b)).sort((p, q) => BT[q.type].tier - BT[p.type].tier || q.d - p.d).slice(0, n);
    for (const b of pool) {
      const r0 = Math.round(rbe(b.type, b.fort)), v = Math.round(r0 * cash);
      b.dead = true;
      G.pops++;
      t.pops += r0;
      G.harpooned = (G.harpooned || 0) + 1;
      if (b.type === "bad") G.badHooked = (G.badHooked || 0) + 1;
      if (!G.chimps) earn(v);
      G.fx.push({ k: "bolt", x: t.x, y: t.y - 20, x2: b.x, y2: b.y, life: 0.6, max: 0.6 });
      G.fx.push({ k: "boom", x: b.x, y: b.y, r: b.type === "bad" ? 120 : 70, life: 0.6, max: 0.6, col: "#ffd23a" });
      G.fx.push({ k: "text", x: b.x, y: b.y - 40, txt: G.chimps ? "Hooked" : "+$" + v, col: "#ffe066", life: 1.4, max: 1.4 });
    }
    if (pool.length) {
      G.shake = 8;
      sfx.boom();
    }
    return pool.length > 0;
  }
  function intelTarget(t, e) {
    for (const o of G.towers) {
      if (o === t || !o.eff || o.eff.kind === "support" || o.eff.kind === "farm" || o.eff.range > 1e3) continue;
      const b = pickTarget(t, e, o.x, o.y, o.eff.range);
      if (b) {
        G.intelShots = (G.intelShots || 0) + 1;
        return b;
      }
    }
    return null;
  }
  function onSpawn(b) {
    if (!BT[b.type].moab) return;
    for (const t of G.towers) if (t.eff && t.eff.preempt) {
      for (let i = 0; i < (t.eff.preBarrage || 1); i++) G.fx.push({ k: "bolt", x: t.x + (i - 1) * 14, y: t.y - 20, x2: b.x + (i - 1) * 10, y2: b.y, life: 0.4 + i * 0.1, max: 0.5 });
      if (t.eff.preBarrage) G.barrages = (G.barrages || 0) + 1;
      G.fx.push({ k: "boom", x: b.x, y: b.y, r: 60, life: 0.5, max: 0.5, col: "#ff8a2a" });
      G.preempts = (G.preempts || 0) + 1;
      hit(b, t.eff.preempt, srcOf(t, t.eff, { dtype: "normal", knock: 0 }), null, true);
    }
  }
  var BN = (b) => {
    const k = b ? b.vortex ? "vortex" : b.phantom ? "phantom" : "dread" : G.bossKind;
    return k === "vortex" ? "Vortex" : k === "phantom" ? "Phantom" : "Dreadblimp";
  };
  function acePos(t, ahead = 0) {
    const e = t.eff || t.base, sp = (e.aceSpd || 1) * (e.doom ? 0.6 : 1), m = (t.mode || 0) % 3;
    const cx = m === 2 ? t.chx ?? t.x : t.x, cy = m === 2 ? t.chy ?? t.y : t.y;
    const a = (G.time + ahead) * 1.6 * sp + t.id % 5;
    let x, y;
    if (m === 1) {
      const R2 = e.doom ? 300 : 210;
      x = cx + Math.sin(a * 0.7) * R2;
      y = cy - 10 + Math.sin(a * 1.4) * R2 * 0.45;
    } else {
      const R2 = m === 2 ? e.doom ? 120 : 85 : e.doom ? 230 : 150;
      x = cx + Math.cos(a) * R2;
      y = cy - 10 + Math.sin(a) * R2 * 0.62;
    }
    return [Math.max(16, Math.min(W - 16, x)), Math.max(16, Math.min(H - 16, y))];
  }
  function dropBomb(s, x, y) {
    spawnProj(s, x, y, Math.PI / 2, null);
    const p = G.projs[G.projs.length - 1];
    p.fuse = true;
  }
  function aceStep(t, e, dt) {
    if (t.chx === void 0) {
      t.chx = t.x;
      t.chy = t.y;
    }
    if ((t.mode || 0) % 3 === 2) {
      let lead = null;
      for (const b of G.bloons) if (!b.dead && (!b.camo || e.camo) && (!lead || progress(b) > progress(lead))) lead = b;
      const tx2 = lead ? lead.x : t.x, ty2 = lead ? lead.y : t.y, k = Math.min(1, dt * 2.2);
      t.chx += (tx2 - t.chx) * k;
      t.chy += (ty2 - t.chy) * k;
    }
    const q = acePos(t), q2 = acePos(t, 0.04);
    t.ax = q[0];
    t.ay = q[1];
    t.aang = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
    t.cd -= dt;
    if (t.cd <= 0) {
      const b = nearestBloon(q[0], q[1], e.range, null, e.camo);
      if (b) {
        t.cd = e.rate;
        t.shots++;
        t.anim = 1;
        t.face = b.x < t.x ? -1 : 1;
        const s = srcOf(t, e);
        if (e.ring) {
          const off = G.time * 2;
          for (let i = 0; i < e.ring; i++) spawnProj(s, q[0], q[1], off + i / e.ring * 6.283, null);
          G.aceRings = (G.aceRings || 0) + 1;
        } else {
          const n = e.count || 1, ang = Math.atan2(b.y - q[1], b.x - q[0]);
          for (let i = 0; i < n; i++) spawnProj(s, q[0], q[1], ang + (n > 1 ? (i - (n - 1) / 2) * (e.spread || 8) * Math.PI / 180 : 0), b);
        }
        G.aceShots = (G.aceShots || 0) + 1;
      }
    }
    for (const a of e.alts || []) {
      t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt;
      if (t.altT[a.id] <= 0) t.altT[a.id] = aceAlt(t, e, a, q) ? a.every : 0.1;
    }
  }
  function aceAlt(t, e, a, q) {
    if (!G.bloons.length) return false;
    if (a.kind === "pine") {
      if (!nearestBloon(q[0], q[1], 260, null, true)) return false;
      dropBomb(srcOf(t, e, { proj: "bomb", dmg: a.dmg, splash: a.splash, pierce: a.pierce, speed: 40, life: 0.7, dtype: "normal", seek: false, ring: 0, knock: 0 }), q[0], q[1]);
      G.pineapples = (G.pineapples || 0) + 1;
      return true;
    }
    if (a.kind === "bombrun") {
      if (!G.map.built.some((p) => distToPath(p, q[0], q[1]) < 70)) return false;
      const s = srcOf(t, e, { proj: "bomb", dmg: a.dmg, splash: a.splash, pierce: a.pierce, moab: a.moab, speed: 30, life: 0.45, dtype: "normal", seek: false, knock: 0 });
      for (let i = 0; i < a.n; i++) dropBomb(s, q[0] + (i - (a.n - 1) / 2) * 22, q[1]);
      G.bomberDrops = (G.bomberDrops || 0) + 1;
      return true;
    }
    if (a.kind === "acemis") {
      let pool = G.bloons.filter((b) => !b.dead && BT[b.type].moab && Math.hypot(b.x - q[0], b.y - q[1]) < 650).sort((p, r) => r.hp - p.hp);
      if (!pool.length) {
        const b = nearestBloon(q[0], q[1], e.range * 1.4, null, true);
        if (!b) return false;
        pool = [b];
      }
      const s = srcOf(t, e, { proj: "missile", dmg: a.dmg, moab: a.moab, pierce: 8, splash: 40, speed: 620, life: 1.6, seek: true, hom: 12, dtype: "normal", camo: true, knock: 0 });
      for (let i = 0; i < a.n; i++) {
        const b = pool[i % pool.length];
        spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]) + (i - (a.n - 1) / 2) * 0.3, b);
      }
      G.aceMissiles = (G.aceMissiles || 0) + a.n;
      return true;
    }
    if (a.kind === "aceshot") {
      const b = nearestBloon(q[0], q[1], e.range * 1.2, null, e.camo);
      if (!b) return false;
      const s = srcOf(t, e, { proj: a.proj, dmg: a.dmg, splash: a.splash, pierce: a.pierce, moab: a.moab, speed: a.speed, life: a.life, seek: true, hom: e.hom || 14, dtype: "normal", knock: 0 });
      const n = a.count || 1, ang = Math.atan2(b.y - q[1], b.x - q[0]);
      for (let i = 0; i < n; i++) spawnProj(s, q[0], q[1], ang + (i - (n - 1) / 2) * 0.22, b);
      G.spectreBombs = (G.spectreBombs || 0) + n;
      return true;
    }
    if (a.kind === "acering") {
      if (!nearestBloon(q[0], q[1], e.range, null, true)) return false;
      const s = srcOf(t, e, { dmg: a.dmg, pierce: a.pierce, seek: false });
      for (let i = 0; i < a.n; i++) spawnProj(s, q[0], q[1], i / a.n * 6.283, null);
      G.doomRings = (G.doomRings || 0) + 1;
      return true;
    }
    return false;
  }
  function shockwave(b) {
    const R2 = 330;
    G.shockwaves = (G.shockwaves || 0) + 1;
    G.shake = 18;
    sfx.horn();
    G.fx.push({ k: "flash", col: "rgba(110,220,255,.4)", life: 0.6, max: 0.6 });
    for (let i = 0; i < 3; i++) G.fx.push({ k: "ring", x: b.x, y: b.y, r: 20 + i * 25, R: R2 + i * 40, life: 0.7 + i * 0.2, max: 0.7 + i * 0.2, col: ["#7df1ff", "#e6f6ff", "#3aa0ff"][i] });
    for (let i = 0; i < 10; i++) {
      const an = i / 10 * 6.283;
      G.fx.push({ k: "bolt", x: b.x, y: b.y, x2: b.x + Math.cos(an) * R2 * 0.9, y2: b.y + Math.sin(an) * R2 * 0.9, life: 0.4, max: 0.4 });
    }
    for (const t of G.towers) if (Math.hypot(t.x - b.x, t.y - b.y) < R2) {
      t.stunT = G.time + 3.5;
      G.towersShocked = (G.towersShocked || 0) + 1;
    }
    for (const o of G.bloons) if (!o.dead && o !== b && Math.hypot(o.x - b.x, o.y - b.y) < 260) o.wind = G.time + 3;
    G.fx.push({ k: "banner", txt: "Vortex Shockwave", life: 1.6, max: 1.6 });
  }
  function turn(cur, want, max) {
    let d = want - cur;
    while (d > Math.PI) d -= 6.2832;
    while (d < -Math.PI) d += 6.2832;
    return cur + Math.max(-max, Math.min(max, d));
  }
  function gunFallback(t, e) {
    let best = null;
    for (const b of G.bloons) if (!b.dead && (!b.camo || e.camo) && (!best || BT[b.type].tier > BT[best.type].tier || BT[b.type].tier === BT[best.type].tier && progress(b) > progress(best))) best = b;
    return best;
  }
  function gunAim(t, e) {
    const m = (t.mode || 0) % 3;
    if (m === 1 && t.lockX !== void 0) return [t.lockX, t.lockY];
    if (m === 0 && G.hover && G.time - (G.hoverT ?? -99) < 3) return G.hover;
    const b = gunFallback(t, e);
    return b ? [b.x, b.y] : null;
  }
  function gunTargets(t, e, n) {
    return G.bloons.filter((b) => !b.dead && (!b.camo || e.camo)).sort((p, q) => BT[q.type].tier - BT[p.type].tier || progress(q) - progress(p)).slice(0, n);
  }
  function fireGun(t, e, ang, b) {
    const s = srcOf(t, e), n = e.count || 1, mx = t.x + Math.cos(ang) * 26, my = t.y - 22 + Math.sin(ang) * 26;
    for (let i = 0; i < n; i++) spawnProj(s, mx, my, ang + (Math.random() - 0.5) * 2 * (e.spread || 0) * Math.PI / 180, b);
    G.gunShots = (G.gunShots || 0) + n;
  }
  function beamHit(t, e, ang, len) {
    const bm = e.beam, ox = t.x + Math.cos(ang) * 24, oy = t.y - 22 + Math.sin(ang) * 24, cx = Math.cos(ang), cy = Math.sin(ang);
    let n = bm.pierce;
    const s = srcOf(t, e, { proj: bm.proj, dtype: "normal", knock: 0 });
    for (const b of G.bloons.slice()) {
      if (n <= 0) break;
      if (b.dead || b.camo && !e.camo) continue;
      const dx = b.x - ox, dy = b.y - oy, al = dx * cx + dy * cy;
      if (al < 0 || al > len) continue;
      if (Math.abs(dx * cy - dy * cx) > bm.w + BT[b.type].r * 0.6) continue;
      hit(b, bm.dmg, s, null);
      n--;
      G.beamHits = (G.beamHits || 0) + 1;
    }
    t.beamVis = { x0: ox, y0: oy, x1: ox + cx * len, y1: oy + cy * len, w: bm.w, col: bm.col, until: G.time + 0.08 };
  }
  function gunStep(t, e, dt) {
    const my = t.y - 22, m = (t.mode || 0) % 3, auto = m === 2 && e.autoAim;
    if (t.lockX === void 0) {
      const p = G.map.built[0];
      const q = posAt(p, p.length * 0.45);
      t.lockX = q[0];
      t.lockY = q[1];
    }
    let aim2 = null, tg = null;
    if (auto) {
      tg = gunTargets(t, e, e.barrels || 1);
      if (tg.length) aim2 = [tg[0].x, tg[0].y];
    } else aim2 = gunAim(t, e);
    t.aimPt = aim2;
    if (aim2) {
      const want = Math.atan2(aim2[1] - my, aim2[0] - t.x);
      t.gang = turn(t.gang ?? want, want, (e.swivel || 4) * dt);
    }
    if (e.beam && aim2 && G.bloons.length) {
      t.bT = (t.bT || 0) - dt;
      if (t.bT <= 0) {
        t.bT = 0.05;
        const len = e.beam.len === "aim" ? Math.max(60, Math.hypot(aim2[0] - t.x, aim2[1] - my)) : e.beam.len;
        beamHit(t, e, t.gang, len);
      }
    }
    t.cd -= dt;
    if (t.cd <= 0 && aim2 && G.bloons.length) {
      const n = e.barrels || 1;
      if (auto && tg.length) {
        t.cd = e.rate;
        t.bang = [];
        for (let i = 0; i < n; i++) {
          const b = tg[i % tg.length], a = Math.atan2(b.y - my, b.x - t.x);
          t.bang[i] = a;
          fireGun(t, e, a, b);
        }
        G.autoAimShots = (G.autoAimShots || 0) + n;
        t.anim = 1;
      } else if (!e.beamOnly || n > 1) {
        t.cd = e.rate;
        t.bang = null;
        for (let i = 0; i < (e.beamOnly ? 0 : n); i++) fireGun(t, e, t.gang + (i - (n - 1) / 2) * 0.07);
        t.anim = 1;
      }
    }
    for (const a of e.alts || []) {
      t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt;
      if (t.altT[a.id] <= 0) {
        if (aim2 && G.bloons.length) {
          t.altT[a.id] = a.every;
          const mad = a.kind === "mad";
          const s = srcOf(t, e, { proj: "missile", dmg: a.dmg, splash: a.splash, pierce: a.pierce, moab: a.moab, speed: mad ? 520 : 700, life: 2, dtype: "normal", seek: mad, hom: mad ? 6 : 0, size: mad ? 2.2 : 1, knock: 0, camo: true });
          const c = a.count || 1;
          let target = null;
          if (mad) {
            target = G.bloons.filter((b) => !b.dead && BT[b.type].moab).sort((p, q) => q.hp - p.hp)[0] || null;
            G.madRockets = (G.madRockets || 0) + 1;
          } else G.hydraRockets = (G.hydraRockets || 0) + c;
          for (let i = 0; i < c; i++) spawnProj(s, t.x, my, (target ? Math.atan2(target.y - my, target.x - t.x) : t.gang) + (i - (c - 1) / 2) * 0.12, target);
        } else t.altT[a.id] = 0.1;
      }
    }
  }
  function rift(b) {
    const p = G.map.built[b.path], x0 = b.x, y0 = b.y;
    b.d = Math.min(p.length * 0.97, b.d + p.length * 0.07);
    const q = posAt(p, b.d);
    b.x = q[0];
    b.y = q[1];
    b.ang = q[2];
    G.rifts = (G.rifts || 0) + 1;
    G.shake = 12;
    sfx.horn();
    for (const [x, y] of [[x0, y0], [b.x, b.y]]) {
      for (let i = 0; i < 3; i++) G.fx.push({ k: "ring", x, y, r: 10 + i * 18, R: 150 + i * 50, life: 0.8 + i * 0.2, max: 0.8 + i * 0.2, col: ["#c58cff", "#5a2a8a", "#ffffff"][i] });
      G.fx.push({ k: "portal", x, y, life: 1.4, max: 1.4 });
    }
    let n = 0;
    for (const t of G.towers) if (Math.hypot(t.x - x0, t.y - y0) < 300 || Math.hypot(t.x - b.x, t.y - b.y) < 300) {
      t.jamT = G.time + 4;
      n++;
    }
    G.jammed = (G.jammed || 0) + n;
    G.dirty = true;
    G.fx.push({ k: "banner", txt: "Shadow Rift", life: 1.6, max: 1.6 });
  }
  function deltaOf(t, p) {
    const inf = upgradeInfo(t, p);
    if (!inf || !inf.u) return null;
    const s0 = baseStats(t), s1 = baseStats(t);
    inf.u[4](s1);
    const out2 = [];
    const d = (k, lab) => {
      const v = Math.round(((s1[k] || 0) - (s0[k] || 0)) * 10) / 10;
      if (v) out2.push((v > 0 ? "+" : "") + v + " " + lab);
    };
    d("dmg", "Dmg");
    d("pierce", "Pierce");
    d("range", "Range");
    d("moab", "MOAB");
    d("count", "Shots");
    if (s1.rate && s0.rate && s1.rate < s0.rate - 1e-6) out2.push("+" + Math.round((s0.rate / s1.rate - 1) * 100) + "% Speed");
    if (s1.camo && !s0.camo) out2.push("Camo");
    if ((s1.dtype === "normal" || s1.lead) && !(s0.dtype === "normal" || s0.lead)) out2.push("Lead");
    if ((s1.abil || s1.abils && s1.abils.length) && JSON.stringify(s1.abil || null) !== JSON.stringify(s0.abil || null)) out2.push("Ability");
    if ((s1.alts || []).length > (s0.alts || []).length) out2.push("New attack");
    if ((s1.spread || 0) < (s0.spread || 0)) out2.push("Accuracy");
    if ((s1.knock || 0) > (s0.knock || 0)) out2.push("Knockback");
    if ((s1.barrels || 1) > (s0.barrels || 1)) out2.push("+" + (s1.barrels - (s0.barrels || 1)) + " Barrels");
    if (s1.beam && !s0.beam) out2.push("Beam");
    if (s1.shock && !s0.shock) out2.push("Shock");
    if ((s1.swivel || 0) > (s0.swivel || 0)) out2.push("Faster swivel");
    const er = t.eff ? t.eff.range : s0.range, nr = s1.range > s0.range && s0.range < 1e3 ? er * s1.range / s0.range : 0;
    return { list: out2.length ? out2 : ["Special"], range: nr ? Math.round(nr) : 0 };
  }
  var SENTRY = {
    basic: { rate: 0.5, dmg: 1, pierce: 2, proj: "jav", dtype: "sharp", col: "#c9ccd4" },
    crush: { rate: 0.6, dmg: 3, pierce: 3, proj: "bullet", dtype: "normal", moab: 3, col: "#b98a5a" },
    boom: { rate: 0.9, dmg: 2, pierce: 12, proj: "bomb", dtype: "normal", splash: 40, col: "#ff8a2a" },
    cold: { rate: 0.7, dmg: 1, pierce: 6, proj: "ice", dtype: "normal", slow: 0.5, slowDur: 1.5, col: "#9fefff" },
    energy: { rate: 0.4, dmg: 2, pierce: 8, proj: "laser", dtype: "energy", col: "#ff4d6d" },
    plasma: { rate: 0.15, dmg: 4, pierce: 5, proj: "plasma", dtype: "normal", boom: { r: 90, dmg: 30 }, col: "#7df1ff" },
    mlaser: { rate: 0.05, dmg: 20, pierce: 6, proj: "laser", dtype: "normal", mega: 1, col: "#ff4d6d" },
    mplasma: { rate: 0.25, dmg: 60, pierce: 40, proj: "bomb", dtype: "normal", splash: 70, moab: 100, mega: 1, col: "#7df1ff" },
    mfrost: { rate: 0.3, dmg: 30, pierce: 30, proj: "ice", dtype: "normal", slow: 0.6, slowDur: 2, moab: 40, mega: 1, col: "#cff3ff" }
  };
  function spawnSentry(t, e, kind, life, i) {
    const d = SENTRY[kind], mega = !!d.mega, k = t.paragon ? 1 + (t.degree || 1) / 100 : 1;
    const a = mega ? i * 2.094 - 1.57 : Math.random() * 6.283, r = mega ? 62 : 38 + Math.random() * 34;
    const x = Math.max(20, Math.min(W - 20, t.x + Math.cos(a) * r)), y = Math.max(30, Math.min(H - 20, t.y + Math.sin(a) * r * 0.75));
    const fast = e.sentry && e.sentry.fast || 1;
    G.sentries.push({ t, kind, x, y, life, max: life, cd: 0.3, rate: d.rate * fast, range: mega ? 320 : 170, mega, col: d.col, boom: d.boom, ang: 0, src: { dtype: d.dtype, dmg: Math.round(d.dmg * k), pierce: d.pierce, proj: d.proj, speed: 720, life: 0.6, splash: d.splash || 0, moab: Math.round((d.moab || 0) * k), slow: d.slow || 0, slowDur: d.slowDur || 0, camo: true, knock: 0 } });
    G.sentriesBuilt = (G.sentriesBuilt || 0) + 1;
    if (mega) G.megaBuilt = (G.megaBuilt || 0) + 1;
  }
  function engExtras(t, e, dt) {
    if (!G.sentries) G.sentries = [];
    if (e.sentry) {
      t.senT = (t.senT ?? 1) - dt;
      if (t.senT <= 0 && (G.running || G.bloons.length)) {
        t.senT = e.sentry.every;
        const mine = G.sentries.filter((s) => s.t === t && !s.mega && s.life > 0);
        if (mine.length >= e.sentry.max) mine[0].life = 1e-3;
        const ks = e.sentry.kinds;
        spawnSentry(t, e, ks[Math.floor(Math.random() * ks.length)], e.sentry.life);
      }
    }
    if (e.megas && !G.sentries.some((s) => s.t === t && s.mega)) ["mlaser", "mplasma", "mfrost"].forEach((k, i) => spawnSentry(t, e, k, 1e9, i));
  }
  function sentryStep(dt) {
    for (const s of G.sentries) {
      const od = s.mega && s.t.megaOd > G.time ? 3 : 1;
      s.life -= dt;
      s.cd -= dt * od;
      if (s.cd <= 0 && s.life > 0) {
        const b = nearestBloon(s.x, s.y, s.range, null, true);
        if (b) {
          s.cd = s.rate;
          s.ang = Math.atan2(b.y - (s.y - 10), b.x - s.x);
          spawnProj(Object.assign({ tower: s.t }, s.src), s.x, s.y - 10, s.ang, b);
          G.sentryShots = (G.sentryShots || 0) + 1;
        }
      }
      if (s.life <= 0 && s.boom && !s.boomed) {
        s.boomed = true;
        G.fx.push({ k: "boom", x: s.x, y: s.y, r: s.boom.r, life: 0.5, max: 0.5, col: "#7df1ff" });
        const src = { tower: s.t, dtype: "normal", knock: 0 };
        for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - s.x, b.y - s.y) < s.boom.r) hit(b, s.boom.dmg, src, null, true);
        G.sentryBooms = (G.sentryBooms || 0) + 1;
        sfx.boom();
      }
    }
    G.sentries = G.sentries.filter((s) => s.life > 0 && G.towers.includes(s.t));
  }
  function trapTick(f) {
    if (!G.towers.includes(f.owner)) {
      f.life = 0;
      return;
    }
    let full = false;
    for (const b of G.bloons) {
      if (b.dead || b.type === "boss" || BT[b.type].bad || Math.hypot(b.x - f.x, b.y - f.y) > f.r + BT[b.type].r * 0.5) continue;
      if (BT[b.type].moab && !f.big) continue;
      const v = Math.ceil(rbe(b.type, b.fort));
      if (f.fill + v > f.cap) {
        if (f.fill > 0) full = true;
        continue;
      }
      b.dead = true;
      f.fill += v;
      G.pops += v;
      f.owner.pops += v;
      G.trapSwallowed = (G.trapSwallowed || 0) + 1;
      if (BT[b.type].moab) G.trapBlimps = (G.trapBlimps || 0) + 1;
      G.fx.push({ k: "ring", x: f.x, y: f.y, r: 4, R: f.r + 10, life: 0.3, max: 0.3, col: "#ffd23a" });
    }
    if (full || f.fill >= f.cap * 0.98) {
      const v = Math.round(f.fill * f.cash);
      if (!G.chimps) earn(v);
      G.trapCash = (G.trapCash || 0) + (G.chimps ? 0 : v);
      G.trapsFull = (G.trapsFull || 0) + 1;
      f.life = 0;
      G.fx.push({ k: "boom", x: f.x, y: f.y, r: f.r + 30, life: 0.5, max: 0.5, col: "#ffd23a" });
      G.fx.push({ k: "text", x: f.x, y: f.y - 30, txt: G.chimps ? "Trap full" : "+$" + v, col: "#ffe066", life: 1.4, max: 1.4 });
      sfx.cash();
    }
  }
  function heliTarget(t, e) {
    const m = (t.mode || 0) % 3;
    if (m === 2 && t.lockX !== void 0) return [t.lockX, t.lockY];
    if (m === 1 && G.hover && G.time - (G.hoverT ?? -99) < 3) return G.hover;
    let lead = null;
    for (const b of G.bloons) if (!b.dead && (!b.camo || e.camo) && (!lead || progress(b) > progress(lead))) lead = b;
    if (lead) {
      const p = G.map.built[lead.path];
      const q = posAt(p, Math.max(0, lead.d - (e.track ? 15 : 55)));
      return [q[0], q[1] - 8];
    }
    return [t.x, t.y - 40];
  }
  function miniPos(t, i, n) {
    const a = G.time * 2.2 + i / n * 6.283;
    return [t.hx + Math.cos(a) * 62, t.hy + Math.sin(a) * 38];
  }
  function heliStep(t, e, dt) {
    if (t.hx === void 0) {
      t.hx = t.x;
      t.hy = t.y - 30;
      t.hang = -1.57;
    }
    if (t.lockX === void 0) {
      const p = G.map.built[0];
      const q = posAt(p, p.length * 0.45);
      t.lockX = q[0];
      t.lockY = q[1];
    }
    const tg = heliTarget(t, e), dx = tg[0] - t.hx, dy = tg[1] - t.hy, dist = Math.hypot(dx, dy), sp = (e.hspd || 240) * (G.airSup > G.time ? 1.4 : 1);
    if (dist > 4) {
      const k = Math.min(dist, sp * dt);
      t.hx += dx / dist * k;
      t.hy += dy / dist * k;
      t.flown = (t.flown || 0) + k;
      t.hang = turn(t.hang ?? 0, Math.atan2(dy, dx), 6 * dt);
    }
    t.hx = Math.max(16, Math.min(W - 16, t.hx));
    t.hy = Math.max(16, Math.min(H - 16, t.hy));
    t.cd -= dt;
    if (t.cd <= 0) {
      const b = nearestBloon(t.hx, t.hy, e.range, null, e.camo);
      if (b) {
        t.cd = e.rate;
        t.shots++;
        t.anim = 1;
        const s = srcOf(t, e), n = e.count || 1, ang = Math.atan2(b.y - t.hy, b.x - t.hx);
        for (let i = 0; i < n; i++) spawnProj(s, t.hx, t.hy, ang + (n > 1 ? (i - (n - 1) / 2) * (e.spread || 8) * Math.PI / 180 : 0), b);
        G.heliShots = (G.heliShots || 0) + n;
      }
    }
    if (e.rotor) {
      t.rotT = (t.rotT || 0) - dt;
      if (t.rotT <= 0) {
        t.rotT = e.rotor.every;
        const s = srcOf(t, e, { dtype: "normal", knock: 0, moab: 0 });
        for (const b of G.bloons.slice()) if (!b.dead && (!b.camo || e.camo) && Math.hypot(b.x - t.hx, b.y - t.hy) < e.rotor.r + BT[b.type].r * 0.5) {
          const wl = b.type === "lead";
          hit(b, e.rotor.dmg, s, null);
          G.rotorHits = (G.rotorHits || 0) + 1;
          if (wl) G.rotorLead = (G.rotorLead || 0) + 1;
        }
      }
    }
    if (e.downdraft) {
      t.ddT = (t.ddT || 0) - dt;
      if (t.ddT <= 0) {
        t.ddT = e.downdraft.every;
        let n = 0;
        for (const b of G.bloons) if (!b.dead && !BT[b.type].moab && (!b.camo || e.camo) && Math.hypot(b.x - t.hx, b.y - t.hy) < e.downdraft.r) {
          b.d = Math.max(0, b.d - e.downdraft.push);
          n++;
        }
        if (n) {
          G.downdrafts = (G.downdrafts || 0) + n;
          G.fx.push({ k: "ring", x: t.hx, y: t.hy, r: 10, R: e.downdraft.r, life: 0.4, max: 0.4, col: "#dff6ff" });
        }
      }
    }
    if (e.shove) {
      for (const b of G.bloons) if (!b.dead && BT[b.type].moab && !BT[b.type].bad && Math.hypot(b.x - t.hx, b.y - t.hy) < e.shove.r) {
        const f = b.type === "zomg" ? 0.5 : b.type === "bfb" ? 0.75 : 1;
        b.d = Math.max(0, b.d - e.shove.push * f * dt);
        b.slowT = Math.max(b.slowT, 0.15);
        b.slowM = Math.min(b.slowM, e.shove.slow);
        G.shoveT = (G.shoveT || 0) + dt;
      }
    }
    if (e.minis) {
      if (e.minis.perm) t.miniUntil = 1e12;
      else if (!(t.miniCd > G.time) && G.bloons.some((b) => !b.dead && progress(b) > 0.5)) {
        t.miniUntil = G.time + e.minis.dur;
        t.miniCd = G.time + e.minis.dur + e.minis.cd;
        G.comancheCalls = (G.comancheCalls || 0) + 1;
        G.fx.push({ k: "banner", txt: "Comanche Defense", life: 1.4, max: 1.4 });
      }
      if (t.miniUntil > G.time) {
        t.minisOn = e.minis.n;
        t.mcd = (t.mcd || 0) - dt;
        if (t.mcd <= 0) {
          t.mcd = e.minis.big ? 0.12 : 0.22;
          const s = srcOf(t, e, { proj: e.minis.big ? "laser" : "jav", dmg: e.minis.big ? 30 : 2, pierce: e.minis.big ? 8 : 3, speed: 900, life: 0.5, seek: false, knock: 0, dtype: "normal", camo: true, splash: 0 });
          for (let i = 0; i < e.minis.n; i++) {
            const q = miniPos(t, i, e.minis.n), b = nearestBloon(q[0], q[1], 210, null, true);
            if (b) {
              spawnProj(s, q[0], q[1], Math.atan2(b.y - q[1], b.x - q[0]), b);
              G.miniShots = (G.miniShots || 0) + 1;
            }
          }
        }
      } else t.minisOn = 0;
    }
    for (const a of e.alts || []) {
      t.altT[a.id] = (t.altT[a.id] ?? a.every) - dt;
      if (t.altT[a.id] > 0) continue;
      const b = nearestBloon(t.hx, t.hy, e.range * (a.laser ? 1.4 : 1.2), null, e.camo);
      if (!b) {
        t.altT[a.id] = 0.1;
        continue;
      }
      t.altT[a.id] = a.every;
      let tg2 = b;
      if (a.seek || a.laser) {
        const m = G.bloons.filter((x) => !x.dead && BT[x.type].moab && (!x.camo || e.camo) && Math.hypot(x.x - t.hx, x.y - t.hy) < e.range * 1.6);
        if (m.length) tg2 = m.sort((p, q) => q.hp - p.hp)[0];
      }
      const s = srcOf(t, e, { proj: a.proj, dmg: a.dmg, pierce: a.pierce, splash: a.splash || 0, moab: a.moab || 0, speed: a.speed, life: a.life, seek: !!a.seek, hom: a.seek ? 10 : 0, dtype: "normal", knock: 0, size: a.laser ? 1.6 : 1 });
      const n = a.count || 1, ang = Math.atan2(tg2.y - t.hy, tg2.x - t.hx);
      for (let i = 0; i < n; i++) spawnProj(s, t.hx, t.hy, ang + (i - (n - 1) / 2) * 0.12, tg2);
      G.heliAlt = G.heliAlt || {};
      G.heliAlt[a.id] = (G.heliAlt[a.id] || 0) + n;
      if (a.laser) G.fx.push({ k: "bolt", x: t.hx, y: t.hy, x2: tg2.x, y2: tg2.y, life: 0.12, max: 0.12 });
    }
  }
  function marineStep(dt) {
    for (const m of G.marines) {
      m.cd -= dt;
      if (m.cd <= 0) {
        let best = null;
        for (const b of G.bloons) if (!b.dead && (!best || BT[b.type].tier > BT[best.type].tier || BT[b.type].tier === BT[best.type].tier && progress(b) > progress(best))) best = b;
        if (best) {
          m.cd = 0.09;
          m.ang = Math.atan2(best.y - m.y, best.x - m.x);
          spawnProj(m.src, m.x, m.y - 6, m.ang, best);
          G.marineShots = (G.marineShots || 0) + 1;
        }
      }
    }
    G.marines = G.marines.filter((m) => m.until > G.time);
  }
  function supplyDrop(t, a) {
    const x = t.hx ?? t.x, y = t.hy ?? t.y;
    if (!G.chimps) {
      earn(a.amt);
      G.lives += a.lives;
    }
    G.supplyDrops = (G.supplyDrops || 0) + 1;
    sfx.cash();
    G.fx.push({ k: "crate", x, y: y + 12, life: 1.6, max: 1.6 });
    G.fx.push({ k: "text", x, y: y - 34, txt: G.chimps ? "No income in CHIMPS" : "+$" + a.amt + "  +" + a.lives + " lives", col: "#ffe066", life: 1.6, max: 1.6 });
    if (a.marine) {
      G.marines = G.marines || [];
      G.marines.push({ x: Math.max(30, Math.min(W - 30, x + 30)), y: Math.max(40, Math.min(H - 30, y + 26)), until: G.time + a.marine, cd: 0.4, ang: 0, src: srcOf(t, t.eff, { proj: "bullet", dmg: 4, pierce: 3, speed: 1300, life: 1.2, seek: true, hom: 10, camo: true, dtype: "normal", moab: 4, knock: 0, splash: 0, count: 1 }) });
      G.marinesDeployed = (G.marinesDeployed || 0) + 1;
      G.fx.push({ k: "banner", txt: "Marine Gunner deployed", life: 1.4, max: 1.4 });
    }
  }
  function airSup(t, a) {
    G.airSup = G.time + a.dur;
    G.airSups = (G.airSups || 0) + 1;
    G.dirty = true;
    G.shake = 14;
    sfx.boom();
    G.fx.push({ k: "banner", txt: "Air Superiority", life: 1.8, max: 1.8 });
    const s = srcOf(t, t.eff, { dtype: "normal", knock: 0 });
    for (let i = 0; i < a.n; i++) {
      const p = G.map.built[i % G.map.built.length], q = posAt(p, p.length * ((i + 0.5) / a.n));
      G.fx.push({ k: "boom", x: q[0], y: q[1], r: 70, life: 0.6, max: 0.6, col: "#ffb02e" });
      for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q[0], b.y - q[1]) < 75) {
        hit(b, a.dmg, s, null);
        G.orbitalHits = (G.orbitalHits || 0) + 1;
      }
    }
  }
  function apopNext() {
    G.running = false;
    G.apopAdvances = (G.apopAdvances || 0) + 1;
    G.roundsCleared = G.round;
    for (const t of G.towers) if (t.def.hero && t.lvl < 20) {
      t.xp += 120 + G.round * 25;
      while (t.lvl < 20 && t.xp >= HERO_XP(t.lvl)) {
        t.lvl++;
        refresh(t);
        emit("heroLevel", { t });
      }
    }
    G.fx.push({ k: "banner", txt: "Round " + (G.round + 1) + " incoming", life: 1.2, max: 1.2 });
    startRound();
  }
  function setStance(t, v) {
    if (!t || !t.def.stance) return;
    t.stance = v ? 1 : 0;
    refresh(t);
    G.dirty = true;
    G.stanceSwaps = (G.stanceSwaps || 0) + 1;
  }
  function heroSet(t, lvl) {
    t.lvl = lvl;
    refresh(t);
  }
  function eclipse(t, a) {
    setStance(t, t.stance ? 0 : 1);
    t.eclipseT = G.time + a.dur;
    G.eclipses = (G.eclipses || 0) + 1;
    G.dirty = true;
    G.shake = 8;
    sfx.boom();
    G.fx.push({ k: "ring", x: t.x, y: t.y, r: 10, R: a.r, life: 0.6, max: 0.6, col: "#ffffff" });
    G.fx.push({ k: "ring", x: t.x, y: t.y, r: 20, R: a.r * 1.1, life: 0.8, max: 0.8, col: t.stance ? "#9fd8ff" : "#ffd23a" });
    const s = srcOf(t, t.eff, { dtype: "normal", knock: 0 });
    for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - t.x, b.y - t.y) < a.r) {
      hit(b, a.dmg, s, null);
      G.eclipseHits = (G.eclipseHits || 0) + 1;
    }
  }
  function novaStep(t, e, dt) {
    t.nvT = (t.nvT || 0) - dt;
    if (t.nvT > 0) return;
    t.nvT = 0.07;
    const a = t.nova || { dmg: 40, moab: 120 };
    let b = null;
    for (const x of G.bloons) if (!x.dead && Math.hypot(x.x - t.x, x.y - t.y) < e.range * 1.6 && (!b || BT[x.type].tier > BT[b.type].tier)) b = x;
    if (!b) return;
    const ang = Math.atan2(b.y - t.y + 20, b.x - t.x);
    spawnProj(srcOf(t, e, { proj: "laser", dmg: a.dmg, moab: a.moab, pierce: 10, dtype: "normal", speed: 1400, life: 0.7, burn: 3, burnDur: 2, seek: false, knock: 0, camo: true }), t.x - 8, t.y - 30, ang, b);
    spawnProj(srcOf(t, e, { proj: "ice", dmg: Math.round(a.dmg * 0.6), moab: Math.round(a.moab * 0.6), pierce: 6, seek: true, hom: 14, slow: 0.5, slowDur: 1, camo: true, decamoHit: true, dtype: "normal", speed: 900, life: 0.9, knock: 0 }), t.x + 8, t.y - 30, ang, b);
    G.fx.push({ k: "beam2", x: t.x - 8, y: t.y - 30, x2: b.x, y2: b.y, col: "#ffd23a", w: 4, life: 0.1, max: 0.1 });
    G.fx.push({ k: "beam2", x: t.x + 8, y: t.y - 30, x2: b.x + 4, y2: b.y - 4, col: "#9fd8ff", w: 3, life: 0.1, max: 0.1 });
    G.novaShots = (G.novaShots || 0) + 2;
  }
  function mortarAim(t) {
    if (t.lockX === void 0) {
      let best = null, bd = 1e9;
      for (const p of G.map.built) for (let i = 0; i <= 80; i++) {
        const q = posAt(p, p.length * i / 80), dd = Math.hypot(q[0] - t.x, q[1] - t.y);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      }
      t.lockX = best[0];
      t.lockY = best[1];
    }
    return [t.lockX, t.lockY];
  }
  function mortarStep(t, e, dt) {
    const aim2 = mortarAim(t);
    t.gang = Math.atan2(aim2[1] - (t.y - 20), aim2[0] - t.x);
    t.cd -= dt;
    if (t.cd <= 0 && G.bloons.length) {
      t.cd = e.rate;
      t.anim = 1;
      t.shots++;
      for (let i = 0; i < (e.count || 1); i++) fireShell(t, e, aim2, i);
    }
    for (const a of e.alts || []) if (a.kind === "cinder") {
      t.altT[a.id] = (t.altT[a.id] ?? 0.4) - dt;
      if (t.altT[a.id] <= 0 && G.bloons.length) {
        t.altT[a.id] = a.every;
        G.fields.push({ fk: "mfire", x: aim2[0] + (Math.random() - 0.5) * 30, y: aim2[1] + (Math.random() - 0.5) * 20, r: a.r, life: a.dur, max: a.dur, dps: a.dps, moab: a.moab, tick: 0, src: srcOf(t, e, { dtype: "normal", knock: 0, stun: 0, moabStun: 0, burn: 0, decamoHit: false }), shatter: !!e.shatter });
        G.firePools = (G.firePools || 0) + 1;
      }
    }
    if (t.awe > G.time) {
      t.aweT = (t.aweT || 0) - dt;
      while (t.aweT <= 0) {
        t.aweT += t.aweEvery;
        const p = G.map.built[Math.floor(Math.random() * G.map.built.length)], q = posAt(p, p.length * (0.04 + Math.random() * 0.92));
        blast2(t, e, q[0], q[1], t.aweSrc);
        G.aweShells = (G.aweShells || 0) + 1;
      }
    }
  }
  function fireShell(t, e, aim2, i) {
    const a = Math.random() * 6.283, r = Math.random() * (e.acc ?? 34), x = aim2[0] + Math.cos(a) * r, y = aim2[1] + Math.sin(a) * r * 0.7;
    const x0 = t.x + Math.cos(t.gang) * 20 + (i - ((e.count || 1) - 1) / 2) * 12, y0 = t.y - 26;
    G.shells = G.shells || [];
    G.shells.push({ t, x0, y0, x, y, p: -i * 0.08, dur: 0.45 + Math.hypot(x - x0, y - y0) / 1800, big: !!e.nuke });
    G.shellsFired = (G.shellsFired || 0) + 1;
  }
  function shellStep(dt) {
    for (const s of G.shells || []) {
      s.p += dt / s.dur;
      if (s.p >= 1) {
        s.done = true;
        if (G.towers.includes(s.t) && s.t.eff) blast2(s.t, s.t.eff, s.x, s.y);
      }
    }
    if (G.shells) G.shells = G.shells.filter((s) => !s.done);
    for (const c of G.craters || []) c.life -= dt;
    if (G.craters) G.craters = G.craters.filter((c) => c.life > 0);
  }
  function blast2(t, e, x, y, over) {
    const R2 = over && over.r || e.splash || 40, src = srcOf(t, e, Object.assign({ knock: 0, splash: 0 }, over || {}));
    let n = over ? 999 : e.pierce;
    G.fx.push({ k: "boom", x, y, r: R2, life: 0.45, max: 0.45, col: e.cin || over && over.big ? "#ff6a2a" : void 0 });
    G.craters = G.craters || [];
    if (G.craters.length > 60) G.craters.shift();
    G.craters.push({ x, y, r: R2 * 0.6, life: 4 });
    if (e.nuke && !over || over && over.big) {
      G.fx.push({ k: "ring", x, y, r: 10, R: R2 * 1.5, life: 0.6, max: 0.6, col: "#ffd27a" });
      G.shake = Math.max(G.shake || 0, 7);
      G.nukes = (G.nukes || 0) + 1;
    }
    sfx.boom();
    for (const b of G.bloons.slice()) {
      if (n <= 0) break;
      if (b.dead || Math.hypot(b.x - x, b.y - y) > R2 + BT[b.type].r * 0.5) continue;
      if (src.decamoHit && b.camo && b.type !== "ddt") {
        b.camo = false;
        G.flared = (G.flared || 0) + 1;
      }
      let bonus = 0;
      if (b.fort) bonus += e.fortDmg || 0;
      if (e.shatter && b.fort && !BT[b.type].bad && b.type !== "boss") {
        b.fort = false;
        b.hp = Math.ceil(b.hp / 2);
        b.maxhp = Math.ceil(b.maxhp / 2);
        G.shattered = (G.shattered || 0) + 1;
      }
      hit(b, (src.dmg || 1) + bonus, src, null);
      n--;
      G.blastHits = (G.blastHits || 0) + 1;
      if (!b.dead && b.stun > 0) {
        G.shellStuns = (G.shellStuns || 0) + 1;
        if (BT[b.type].moab) G.moabStuns = (G.moabStuns || 0) + 1;
      }
    }
  }
  function fireTick(f, dt) {
    f.life -= dt;
    f.tick -= dt;
    if (f.tick > 0) return;
    f.tick = 0.2;
    for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < f.r + BT[b.type].r * 0.4) {
      if (f.shatter && b.fort && !BT[b.type].bad && b.type !== "boss") {
        b.fort = false;
        b.hp = Math.ceil(b.hp / 2);
        b.maxhp = Math.ceil(b.maxhp / 2);
        G.shattered = (G.shattered || 0) + 1;
        G.fireShatter = (G.fireShatter || 0) + 1;
      }
      hit(b, Math.max(1, Math.round(f.dps * 0.2)) + (BT[b.type].moab ? Math.round(f.moab * 0.2) : 0), f.src, null, true);
      G.fireTicks = (G.fireTicks || 0) + 1;
    }
  }
  var BEAST = {
    sky: { cd: [0, 1.1, 0.9, 1.5, 1.3, 1, 0.45], dmg: [0, 2, 4, 10, 40, 400, 1200], r: [0, 170, 200, 240, 280, 340, 2e3] },
    sea: { cd: [0, 1, 0.8, 1.1, 0.95, 0.85, 0.35], dmg: [0, 3, 6, 30, 90, 600, 1800], r: [0, 150, 170, 210, 250, 320, 2e3] },
    land: { cd: [0, 0.9, 0.7, 0.75, 0.5, 0.28, 0.14], dmg: [0, 1, 2, 6, 18, 70, 220], r: [0, 140, 160, 190, 220, 280, 2e3], aoe: [0, 26, 34, 64, 84, 120, 160] }
  };
  var isBlimp = (b) => !!BT[b.type].moab;
  function beastPick(t, R2, want) {
    let best = null;
    for (const b of G.bloons) {
      if (b.dead || b.carriedBy) continue;
      if (Math.hypot(b.x - t.x, b.y - t.y) > R2) continue;
      if (want && !want(b)) continue;
      if (!best || BT[b.type].tier > BT[best.type].tier || BT[b.type].tier === BT[best.type].tier && progress(b) > progress(best)) best = b;
    }
    return best;
  }
  function trackNear(t) {
    let best = null, bd = 1e9;
    for (const p of G.map.built) for (let i = 0; i <= 80; i++) {
      const q = posAt(p, p.length * i / 80), d = Math.hypot(q[0] - t.x, q[1] - t.y);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    return best ? [best[0], best[1]] : [t.x, t.y];
  }
  function beastStep(t, e, dt) {
    t.bst = t.bst || {};
    const k = t.paragon ? 1 + (t.degree || 1) / 40 : 1, rage = t.rampT > G.time ? 3 : 1;
    const src = srcOf(t, e, { dtype: "normal", knock: 0, stun: 0, slow: 0, burn: 0 });
    for (const kind of ["sky", "sea", "land"]) {
      const lv = e[kind] || 0;
      if (!lv) {
        if (t.bst[kind]) delete t.bst[kind];
        continue;
      }
      let B = t.bst[kind];
      if (!B) {
        B = t.bst[kind] = { kind, x: t.x + (kind === "sea" ? 40 : kind === "land" ? -30 : 0), y: t.y + (kind === "sky" ? -50 : 20), tx: null, ty: null, cd: 0.6, act: 0, carry: null, face: 1, born: G.time };
        G.beastsSummoned = (G.beastsSummoned || 0) + 1;
        G.fx.push({ k: "ring", x: B.x, y: B.y, r: 4, R: 40, life: 0.5, max: 0.5, col: "#9dffb0" });
      }
      B.lv = lv;
      B.act = Math.max(0, B.act - dt);
      const T2 = BEAST[kind], R2 = T2.r[lv];
      if (kind === "sky" && B.carry) {
        const b = B.carry;
        if (b.dead || !G.bloons.includes(b)) {
          B.carry = null;
        } else {
          b.stun = Math.max(b.stun, 0.12);
          const v = (isBlimp(b) ? 170 : 240) * dt;
          b.d = Math.max(0, b.d - v);
          G.carryDist = (G.carryDist || 0) + v;
          const q = posAt(G.map.built[b.path], b.d);
          b.x = q[0];
          b.y = q[1];
          B.x = b.x;
          B.y = b.y - 26;
          B.face = -1;
          B.carryT -= dt;
          if (B.carryT <= 0) {
            b.carriedBy = null;
            B.carry = null;
            hit(b, Math.round(T2.dmg[lv] * k), src, null, true);
            G.fx.push({ k: "ring", x: b.x, y: b.y, r: 6, R: 40, life: 0.4, max: 0.4, col: "#ffe08a" });
          }
          continue;
        }
      }
      const home = kind === "sky" ? [t.x + Math.cos(G.time * 1.6 + t.id) * 46, t.y - 46 + Math.sin(G.time * 1.6 + t.id) * 18] : kind === "sea" ? t.seaHome || (t.seaHome = trackNear(t)) : [t.x - 34, t.y + 18];
      if (B.tx !== null && B.act <= 0) {
        B.tx = null;
        B.ty = null;
      }
      const gx = B.tx ?? home[0], gy = B.ty ?? home[1];
      const sp = (kind === "sky" ? 520 : kind === "sea" ? 300 : 260) * (rage > 1 ? 1.6 : 1), dx = gx - B.x, dy = gy - B.y, dd = Math.hypot(dx, dy);
      if (dd > 1) {
        const m = Math.min(dd, sp * dt);
        B.x += dx / dd * m;
        B.y += dy / dd * m;
        if (Math.abs(dx) > 2) B.face = dx > 0 ? 1 : -1;
      }
      B.cd -= dt * rage;
      if (B.cd > 0 || !G.bloons.length) continue;
      if (kind === "sky") {
        const b = beastPick(t, R2, (x) => x.type !== "boss" && (!x.camo || e.camo || lv >= 5));
        if (!b) continue;
        B.cd = T2.cd[lv];
        B.tx = b.x;
        B.ty = b.y - 20;
        B.act = 0.35;
        B.x += (b.x - B.x) * 0.6;
        B.y += (b.y - 20 - B.y) * 0.6;
        G.skyDives = (G.skyDives || 0) + 1;
        const big = isBlimp(b), heavy = ["zomg", "ddt", "bad"].includes(b.type);
        if (heavy) {
          const kb = lv >= 5 ? b.type === "bad" ? lv >= 6 ? 90 : 0 : 160 : 0;
          if (kb) {
            b.d = Math.max(0, b.d - kb);
            G.knockbacks = (G.knockbacks || 0) + 1;
          }
          hit(b, Math.round(T2.dmg[lv] * k * (lv >= 5 ? 3 : 1)), src, null, true);
          if (lv >= 5) {
            G.rocHits = (G.rocHits || 0) + 1;
            G.fx.push({ k: "ring", x: b.x, y: b.y, r: 10, R: 80, life: 0.5, max: 0.5, col: "#ffd27a" });
          }
        } else if (big && lv >= 4 || !big && lv >= 3) {
          b.carriedBy = t.id;
          B.carry = b;
          B.carryT = big ? 1.4 : 1;
          G.carried = (G.carried || 0) + 1;
          if (big) G.carriedMoab = (G.carriedMoab || 0) + 1;
          G.fx.push({ k: "ring", x: b.x, y: b.y, r: 4, R: 30, life: 0.3, max: 0.3, col: "#ffffff" });
        } else hit(b, Math.round(T2.dmg[lv] * k), src, null, true);
      } else if (kind === "sea") {
        const b = beastPick(t, R2, (x) => !x.camo || e.camo || lv >= 4);
        if (!b) continue;
        B.cd = T2.cd[lv];
        B.tx = b.x;
        B.ty = b.y + 6;
        B.act = 0.45;
        B.x += (b.x - B.x) * 0.7;
        B.y += (b.y - B.y) * 0.7;
        G.seaChomps = (G.seaChomps || 0) + 1;
        let d = T2.dmg[lv] * k;
        const big = isBlimp(b);
        if (big && lv >= 4) {
          d *= lv >= 5 ? 3 : 2.5;
          if (b.type !== "boss" && b.type !== "bad" && b.type !== "zomg") b.stun = Math.max(b.stun, lv >= 5 ? 0.9 : 0.7);
          if (lv === 4) G.drags = (G.drags || 0) + 1;
        }
        if (lv >= 5 && (b.type === "zomg" || b.type === "bad") && b.hp <= 4e3 * k) {
          d = b.hp + 1;
          G.oneBites = (G.oneBites || 0) + 1;
        }
        const hp0 = b.hp;
        hit(b, Math.round(d), src, null, true);
        if (lv >= 5) {
          G.megaChomps = (G.megaChomps || 0) + 1;
          if (big) G.megaBlimpDmg = (G.megaBlimpDmg || 0) + Math.max(0, hp0 - Math.max(0, b.dead ? 0 : b.hp));
        }
        if (lv >= 3) {
          for (const o of G.bloons.slice()) if (o !== b && !o.dead && Math.hypot(o.x - b.x, o.y - b.y) < (lv >= 5 ? 90 : 40)) hit(o, Math.round((lv >= 5 ? 40 : 4) * k), src, null, true);
        }
        G.fx.push({ k: "ring", x: b.x, y: b.y, r: 8, R: lv >= 5 ? 90 : 36, life: 0.4, max: 0.4, col: "#7fd8ff" });
        if (lv >= 5) G.shake = Math.max(G.shake || 0, 4);
      } else {
        const b = beastPick(t, R2, (x) => !x.camo || e.camo || lv >= 5);
        if (!b) continue;
        B.cd = T2.cd[lv];
        B.tx = b.x;
        B.ty = b.y + 10;
        B.act = 0.3;
        B.x += (b.x - B.x) * 0.5;
        B.y += (b.y - B.y) * 0.5;
        const A = T2.aoe[lv];
        let n = 0;
        for (const o of G.bloons.slice()) if (!o.dead && Math.hypot(o.x - b.x, o.y - b.y) < A + BT[o.type].r * 0.5) {
          hit(o, Math.round(T2.dmg[lv] * k * (isBlimp(o) && lv >= 3 ? 3 : 1)), src, null, true);
          n++;
          if (n > 40) break;
        }
        G.landChomps = (G.landChomps || 0) + 1;
        G.landHits = (G.landHits || 0) + n;
        G.fx.push({ k: "ring", x: b.x, y: b.y, r: 6, R: A, life: 0.3, max: 0.3, col: "#ffb070" });
      }
    }
  }
  function stomp(t, a) {
    const B = t.bst && t.bst.land, cx = B ? B.x : t.x, cy = B ? B.y : t.y, src = srcOf(t, t.eff, { dtype: "normal", knock: 0 });
    G.stomps = (G.stomps || 0) + 1;
    G.shake = a.big ? 18 : 9;
    sfx.boom();
    if (B) B.stompT = G.time + 0.7;
    G.fx.push({ k: "ring", x: cx, y: cy, r: 10, R: a.r, life: 0.7, max: 0.7, col: "#ffb070" });
    G.fx.push({ k: "ring", x: cx, y: cy, r: 30, R: a.r * 0.7, life: 0.5, max: 0.5, col: "#fff0c0" });
    G.fx.push({ k: "boom", x: cx, y: cy, r: 80, life: 0.5, max: 0.5, col: "#c8803a" });
    G.fx.push({ k: "banner", txt: a.big ? "Mega Stomp" : "Primal Stomp", life: 1.2, max: 1.2 });
    for (const b of G.bloons.slice()) {
      if (b.dead || Math.hypot(b.x - cx, b.y - cy) > a.r) continue;
      const bl = isBlimp(b);
      if (b.type !== "boss") b.stun = Math.max(b.stun, bl ? a.moabStun : a.stun);
      hit(b, bl ? a.moab : a.dmg, src, null, true);
      G.stompHits = (G.stompHits || 0) + 1;
    }
  }
  function roar(t, a) {
    t.rampT = G.time + a.dur;
    G.roars = (G.roars || 0) + 1;
    G.shake = 20;
    sfx.horn();
    G.fx.push({ k: "banner", txt: "Apex Roar", life: 1.8, max: 1.8 });
    G.fx.push({ k: "flash", col: "rgba(255,200,120,.45)", life: 0.7, max: 0.7 });
    G.fx.push({ k: "ring", x: t.x, y: t.y, r: 20, R: 900, life: 1, max: 1, col: "#ffd27a" });
    const src = srcOf(t, t.eff, { dtype: "normal", knock: 0 });
    for (const b of G.bloons.slice()) {
      if (b.dead) continue;
      if (b.type !== "boss") b.stun = Math.max(b.stun, isBlimp(b) ? a.moabStun : a.stun);
      hit(b, isBlimp(b) ? a.moab : a.dmg, src, null, true);
      G.roarHits = (G.roarHits || 0) + 1;
    }
  }
  var TOTEMS = ["storm", "frost", "valor"];
  function totemStep(t, e, dt) {
    G.totems = G.totems || [];
    t.totT = (t.totT ?? 1.2) - dt;
    if (t.totT > 0) return;
    t.totT = 3.5;
    const mine = G.totems.filter((k) => k.t === t);
    if (mine.length >= e.totemN) return;
    const kind = TOTEMS.find((x) => !mine.some((k) => k.kind === x)) || "storm";
    let spot = null;
    for (let i = 0; i < 60 && !spot; i++) {
      const p = G.map.built[Math.floor(Math.random() * G.map.built.length)], q = posAt(p, p.length * (0.05 + Math.random() * 0.9)), side = Math.random() < 0.5 ? 1 : -1, off = G.map.trackW / 2 + 18, x = q[0] + Math.cos(q[2] + 1.5708) * off * side, y = q[1] + Math.sin(q[2] + 1.5708) * off * side;
      if (Math.hypot(x - t.x, y - t.y) < e.range && x > 20 && x < W - 20 && y > 40 && y < H - 20 && !G.totems.some((k) => Math.hypot(k.x - x, k.y - y) < 50) && G.map.built.every((pp) => distToPath(pp, x, y) > G.map.trackW / 2 + 8)) spot = [x, y];
    }
    if (!spot) {
      const a = mine.length * 2.1;
      spot = [t.x + Math.cos(a) * 60, t.y + Math.sin(a) * 45];
    }
    G.totems.push({ t, kind, x: spot[0], y: spot[1], cd: 0.5, born: G.time, pulse: 0 });
    G.totemsPlaced = (G.totemsPlaced || 0) + 1;
    G.dirty = true;
    G.fx.push({ k: "ring", x: spot[0], y: spot[1], r: 4, R: 46, life: 0.5, max: 0.5, col: kind === "storm" ? "#ffe066" : kind === "frost" ? "#8fe3ff" : "#ff9a5a" });
  }
  function totemTick(dt) {
    G.totems = G.totems.filter((k) => G.towers.includes(k.t));
    for (const k of G.totems) {
      const surge = k.t.surgeT > G.time, e = k.t.eff || {};
      k.pulse = Math.max(0, k.pulse - dt);
      k.cd -= dt * (surge ? 4 : 1);
      if (k.cd > 0) continue;
      if (k.kind === "storm") {
        k.cd = 0.75;
        const src = srcOf(k.t, e, { dtype: "normal", knock: 0 });
        const list = G.bloons.filter((b) => !b.dead && !b.camo && Math.hypot(b.x - k.x, b.y - k.y) < 150).sort((p, q) => progress(q) - progress(p)).slice(0, surge ? 3 : 1);
        for (const b of list) {
          G.fx.push({ k: "beam2", x: k.x, y: k.y - 34, x2: b.x, y2: b.y, col: "#ffe066", w: 3, life: 0.12, max: 0.12 });
          hit(b, (e.totemDmg || 2) * (BT[b.type].moab ? 3 : 1), src, null, true);
          G.zaps = (G.zaps || 0) + 1;
          if (surge) G.surgeZaps = (G.surgeZaps || 0) + 1;
        }
        if (list.length) k.pulse = 0.3;
      } else if (k.kind === "frost") {
        k.cd = 0.4;
        let n = 0;
        const src = srcOf(k.t, e, { dtype: "normal", knock: 0 });
        for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - k.x, b.y - k.y) < 125) {
          b.slowT = Math.max(b.slowT, 0.6);
          b.slowM = Math.min(b.slowM, BT[b.type].moab ? 0.75 : 0.5);
          n++;
          if (surge) {
            hit(b, 1, src, null, true);
            G.surgeFrost = (G.surgeFrost || 0) + 1;
          }
        }
        G.frostSlows = (G.frostSlows || 0) + n;
        if (n) k.pulse = 0.3;
      } else {
        k.cd = 1;
        k.pulse = 0.3;
      }
    }
  }
  function guardian(t, a) {
    G.guards = G.guards || [];
    G.convergences = (G.convergences || 0) + 1;
    sfx.horn();
    G.fx.push({ k: "banner", txt: "Ancestral Convergence", life: 1.8, max: 1.8 });
    G.map.built.forEach((p, i) => G.guards.push({ t, path: i, d: p.length - 10, sp: a.speed || 170, dmg: a.dmg, moab: a.moab, tick: 0, x: 0, y: 0, ang: 0, born: G.time }));
  }
  function guardStep(dt) {
    for (const q of G.guards) {
      const p = G.map.built[q.path];
      q.d -= q.sp * dt;
      const s = posAt(p, Math.max(0, q.d));
      q.x = s[0];
      q.y = s[1];
      q.ang = s[2];
      q.tick -= dt;
      if (q.tick <= 0) {
        q.tick = 0.2;
        const src = srcOf(q.t, q.t.eff || {}, { dtype: "normal", knock: 0 });
        for (const b of G.bloons.slice()) if (!b.dead && Math.hypot(b.x - q.x, b.y - q.y) < 64 + BT[b.type].r * 0.5) {
          hit(b, BT[b.type].moab ? q.moab : q.dmg, src, null, true);
          G.guardHits = (G.guardHits || 0) + 1;
        }
      }
    }
    G.guards = G.guards.filter((q) => q.d > 0 && G.towers.includes(q.t));
  }
  function obstacleAt(x, y) {
    if (!G || !G.cleared) return null;
    return G.map.obstacles.find((o) => o.rem && !G.cleared.includes(o.rid) && inObs(o, x, y, 6)) || null;
  }
  function clearObstacle(o) {
    if (!o || !o.rem || G.cleared.includes(o.rid)) return false;
    const c = G.sandbox ? 0 : o.rem, [x, y, r] = o.c;
    if (G.cash < c) {
      sfx.deny();
      G.fx.push({ k: "text", x, y: y - r - 14, txt: "Need $" + c, col: "#ff7a7a", life: 1, max: 1 });
      return false;
    }
    G.cash -= c;
    G.cleared.push(o.rid);
    G.obsCleared = (G.obsCleared || 0) + 1;
    G.dirty = true;
    const col = o.k === "obelisk" ? "#b98bff" : "#cfefff";
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * 6.283, s = 80 + Math.random() * 220;
      G.fx.push({ k: "spark", x: x + Math.cos(a) * r * 0.4, y: y + Math.sin(a) * r * 0.4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, col, life: 0.7, max: 0.7 });
    }
    G.fx.push({ k: "ring", x, y, r: 6, R: r * 2.2, life: 0.5, max: 0.5, col });
    G.fx.push({ k: "boom", x, y, r: r * 1.4, life: 0.45, max: 0.45, col });
    G.shards = G.shards || [];
    G.shards.push({ x, y, r, col, born: G.time, obelisk: o.k === "obelisk", seed: Math.random() * 99 });
    G.fx.push({ k: "text", x, y: y - r - 10, txt: c ? "-$" + c : "Cleared", col: "#ffe066", life: 1, max: 1 });
    G.shake = Math.max(G.shake || 0, 6);
    sfx.boom();
    return true;
  }
  var kctx = makeCtx({ G: () => G, hit, spawnProj, lastProj: () => G.projs[G.projs.length - 1], srcOf, pickTarget, nearestBloon, trackPts, posAt, earn, sfx });
  var bossApi = { makeBloon, sfx };
  function kitEach(hook2) {
    for (const t of G.towers) if (t.def.schema && t.eff) {
      const k = kindFor(t);
      if (k && k[hook2]) k[hook2](t, kctx);
    }
  }
  function fire(ev) {
    const l = G.kitOn && G.kitOn[ev];
    if (l) for (const fn of l) fn(kctx);
  }

  // js/scenery.js
  var PROP = { brazier: 0, disc: 1, pit: 2, crystals: 3, stakes: 4, pool: 5, coal: 6, pick: 7, slab: 8, candles: 9, gallows: 10, bones: 11, stump: 12, fruit: 13, bramble: 14, ore: 15, roof: 16, shards: 17, urn: 18, head: 19, moss: 20, cart: 21, barricade: 22, coalbits: 23, bell: 24, sticks: 25, voidcrack: 26, obsidian: 27, legs: 28, puddle: 29 };
  var THEMES = {
    // Easy: Meadow Bend geometry, re-themed as the Stillmoss Cloister.
    meadow: {
      place: "Stillmoss Cloister",
      area: "stillmoss-cloister",
      seed: 4101,
      ground: ["#47643a", "#2a4130"],
      groundTex: 0.5,
      blotch: ["rgba(120,170,90,.16)", "rgba(10,30,15,.22)"],
      vista: { h: 150, alpha: 0.85, ridge: "arches", ridgeCol: "#1d2b22" },
      track: { style: "flagstone", shadow: "rgba(8,20,10,.45)", edge: "#2a2a1e", edge2: "#5e5a44", bed: "#b1a888", joint: "rgba(60,54,36,.55)", hi: "rgba(255,250,220,.22)", moss: "rgba(90,140,60,.7)" },
      floor: { kind: "flagstones", col: "rgba(170,165,135,.20)", line: "rgba(20,30,20,.25)" },
      scatter: [["moss", 10, 1.1], ["urn", 4, 0.9], ["candles", 3, 0.8], ["head", 2, 0.9], ["legs", 2, 0.9], ["slab", 4, 1]],
      statues: ["wenna", "miren"],
      light: { warm: "rgba(235,255,200,.22)", cool: "rgba(5,25,20,.36)", vignette: 0.42 },
      ambient: { shafts: "rgba(225,255,190,", shaftN: 4, mote: [210, 255, 140], moteN: 46, moteKind: "firefly", fog: "rgba(205,235,210,", fogA: 0.12, leaves: "#7fa65a", leafN: 14, glows: "candles" },
      music: "cloister"
    },
    // Medium: Twin Crossing geometry, re-themed as the Saltglass Fen.
    pond: {
      place: "Saltglass Fen",
      area: "saltglass-fen",
      seed: 5203,
      ground: ["#36514c", "#1d3033"],
      groundTex: 0.55,
      blotch: ["rgba(200,235,225,.12)", "rgba(5,20,25,.25)"],
      vista: { h: 140, alpha: 0.9, ridge: "reeds", ridgeCol: "#13221f" },
      track: { style: "boardwalk", shadow: "rgba(0,10,12,.5)", edge: "#2a1c10", edge2: "#5a4128", bed: "#a07b4c", plank: ["#a8834f", "#93703f", "#b38c57"], joint: "rgba(40,24,10,.55)", hi: "rgba(255,240,210,.2)", post: "#3a2814" },
      floor: { kind: "salt", col: "rgba(220,240,232,.20)", line: "rgba(230,255,245,.18)" },
      scatter: [["crystals", 6, 0.9], ["moss", 8, 1], ["bramble", 4, 0.9], ["pool", 3, 1], ["bell", 1, 0.9], ["stump", 3, 1]],
      statues: ["vessa"],
      light: { warm: "rgba(200,255,240,.14)", cool: "rgba(0,15,25,.42)", vignette: 0.48 },
      ambient: { shafts: "rgba(200,255,245,", shaftN: 2, mote: [180, 255, 240], moteN: 40, moteKind: "wisp", fog: "rgba(190,230,225,", fogA: 0.2, leaves: null, leafN: 0, glows: "wisps" },
      music: "fen"
    },
    // Hard: Citadel Split geometry, re-themed as the Vespergate Sanctum.
    citadel: {
      place: "Vespergate Sanctum",
      area: "vespergate-sanctum",
      seed: 6307,
      ground: ["#3b2d47", "#1c1526"],
      groundTex: 0.35,
      blotch: ["rgba(255,190,120,.07)", "rgba(0,0,0,.25)"],
      vista: null,
      track: { style: "aisle", shadow: "rgba(0,0,0,.55)", edge: "#1a1320", edge2: "#8a7a5e", bed: "#c9bda4", joint: "rgba(90,70,50,.4)", hi: "rgba(255,245,220,.25)", inlay: "#e0b04a" },
      floor: { kind: "marble", col: "rgba(120,90,150,.18)", line: "rgba(224,176,74,.16)" },
      scatter: [["candles", 8, 0.9], ["urn", 3, 0.9], ["bell", 2, 0.9], ["shards", 4, 1], ["brazier", 2, 0.9]],
      statues: ["ilsabet", "aurel"],
      light: { warm: "rgba(255,200,130,.18)", cool: "rgba(10,0,25,.42)", vignette: 0.5 },
      ambient: { shafts: "rgba(255,215,150,", shaftN: 4, mote: [255, 220, 160], moteN: 38, moteKind: "dust", fog: "rgba(160,120,200,", fogA: 0.1, leaves: null, leafN: 0, glows: "braziers" },
      music: "sanctum"
    }
  };
  function themeOf(map) {
    return map && THEMES[map.id];
  }
  var cache2 = /* @__PURE__ */ new Map();
  function rnd(seed) {
    let s = seed >>> 0 || 1;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
  }
  function line(g2, pts) {
    g2.beginPath();
    g2.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g2.lineTo(pts[i][0], pts[i][1]);
  }
  function stroke(g2, pts, w, col) {
    g2.strokeStyle = col;
    g2.lineWidth = w;
    g2.lineJoin = "round";
    g2.lineCap = "round";
    line(g2, pts);
    g2.stroke();
  }
  function mk(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function nearPaths(map, x, y) {
    let m = 1e9;
    for (const p of map.built) {
      const d = distToPath(p, x, y);
      if (d < m) m = d;
    }
    return m;
  }
  function inObs2(map, x, y, pad) {
    for (const o of map.obstacles) {
      if (o.c) {
        if (Math.hypot(x - o.c[0], y - o.c[1]) < o.c[2] + pad) return true;
      } else {
        const [rx, ry, rw, rh] = o.r;
        if (x > rx - pad && x < rx + rw + pad && y > ry - pad && y < ry + rh + pad) return true;
      }
    }
    return false;
  }
  function freeSpots(map, R2, n, clear, taken) {
    const out2 = [];
    for (let i = 0; i < 900 && out2.length < n; i++) {
      const x = 40 + R2() * (W - 80), y = 60 + R2() * (H - 100);
      if (nearPaths(map, x, y) < map.trackW / 2 + clear) continue;
      if (inObs2(map, x, y, clear * 0.8)) continue;
      if (taken.some((q) => Math.hypot(q[0] - x, q[1] - y) < clear * 1.6)) continue;
      out2.push([x, y]);
      taken.push([x, y]);
    }
    return out2;
  }
  function softShadow(g2, x, y, rx, ry, a) {
    const sg = g2.createRadialGradient(x, y, 1, x, y, rx);
    sg.addColorStop(0, "rgba(0,0,0," + a + ")");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    g2.save();
    g2.translate(x, y);
    g2.scale(1, ry / rx);
    g2.translate(-x, -y);
    g2.fillStyle = sg;
    g2.beginPath();
    g2.arc(x, y, rx, 0, 7);
    g2.fill();
    g2.restore();
  }
  function prop(g2, idx, x, y, s) {
    const sh = IMG.af_props;
    if (!sh) return;
    const sx = idx % 3 * 40, sy = Math.floor(idx / 3) * 40, d = 40 * s;
    softShadow(g2, x + 3 * s, y + 2, 17 * s, 6 * s, 0.4);
    g2.save();
    g2.imageSmoothingEnabled = false;
    g2.drawImage(sh, sx, sy, 40, 40, Math.round(x - d / 2), Math.round(y - d * 0.85), d, d);
    g2.restore();
  }
  function drawSceneryBg(map, w = W, h = H) {
    const T2 = THEMES[map.id];
    if (!T2) return null;
    const key = map.id + ":" + w;
    if (cache2.has(key)) return cache2.get(key);
    const c = mk(w, h), g2 = c.getContext("2d");
    g2.scale(w / W, h / H);
    const R2 = rnd(T2.seed);
    groundLayer(g2, map, T2, R2);
    if (T2.vista) vistaLayer(g2, map, T2);
    if (map.id === "pond") fenWater(g2, map, T2, R2);
    floorDetail(g2, map, T2, R2);
    const taken = [];
    scatterLayer(g2, map, T2, R2, taken);
    statueLayer(g2, map, T2, R2, taken);
    trackLayer(g2, map, T2, R2);
    obstacleLayer(g2, map, T2, R2);
    lightLayer(g2, map, T2);
    for (const p of map.built) {
      arrow(g2, p, 30, "#ffffff");
      arrow(g2, p, p.length - 40, "#ffdd55");
    }
    cache2.set(key, c);
    return c;
  }
  function arrow(g2, p, d, col) {
    const q = posAt(p, d);
    g2.save();
    g2.translate(q[0], q[1]);
    g2.rotate(q[2]);
    g2.fillStyle = col;
    g2.strokeStyle = "rgba(0,0,0,.55)";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(10, 0);
    g2.lineTo(-6, -9);
    g2.lineTo(-2, 0);
    g2.lineTo(-6, 9);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.restore();
  }
  function groundLayer(g2, map, T2, R2) {
    const lg = g2.createLinearGradient(0, 0, W * 0.3, H);
    lg.addColorStop(0, T2.ground[0]);
    lg.addColorStop(1, T2.ground[1]);
    g2.fillStyle = lg;
    g2.fillRect(0, 0, W, H);
    const tex = IMG["af_" + T2.area + "_g"];
    if (tex) {
      g2.save();
      g2.imageSmoothingEnabled = false;
      const pat = g2.createPattern(tex, "repeat");
      if (pat.setTransform && typeof DOMMatrix !== "undefined") pat.setTransform(new DOMMatrix().scale(2));
      g2.globalAlpha = T2.groundTex;
      g2.globalCompositeOperation = "overlay";
      g2.fillStyle = pat;
      g2.fillRect(0, 0, W, H);
      g2.globalCompositeOperation = "source-over";
      g2.globalAlpha = T2.groundTex * 0.35;
      g2.fillRect(0, 0, W, H);
      g2.restore();
    }
    for (let i = 0; i < 26; i++) {
      const x = R2() * W, y = R2() * H, r = 60 + R2() * 150;
      const rg = g2.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, T2.blotch[i % 2]);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(x, y, r, 0, 7);
      g2.fill();
    }
  }
  function vistaLayer(g2, map, T2) {
    const img = IMG["af_" + T2.area + "_b"];
    if (!img) return;
    const V = T2.vista, vh = V.h, band = mk(W, vh), b = band.getContext("2d");
    b.imageSmoothingEnabled = false;
    const sh = img.height * 0.62, sw = img.width;
    b.drawImage(img, 0, img.height * 0.05, sw, sh, 0, -vh * 0.25, W, vh * 1.25);
    const hz = b.createLinearGradient(0, 0, 0, vh);
    hz.addColorStop(0, "rgba(0,0,0,0)");
    hz.addColorStop(1, T2.ground[0]);
    b.globalAlpha = 0.55;
    b.fillStyle = hz;
    b.fillRect(0, 0, W, vh);
    b.globalAlpha = 1;
    ridge(b, V.ridge, V.ridgeCol, vh);
    b.globalCompositeOperation = "destination-in";
    const m = b.createLinearGradient(0, 0, 0, vh);
    m.addColorStop(0, "rgba(0,0,0,1)");
    m.addColorStop(0.55, "rgba(0,0,0,.85)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    b.fillStyle = m;
    b.fillRect(0, 0, W, vh);
    g2.save();
    g2.globalAlpha = V.alpha;
    g2.drawImage(band, 0, 0);
    g2.restore();
  }
  function ridge(b, kind, col, vh) {
    const R2 = rnd(kind.length * 99 + 7);
    b.fillStyle = col;
    if (kind === "arches") {
      b.beginPath();
      b.moveTo(0, vh);
      let x = 0;
      while (x < W) {
        const aw = 70 + R2() * 30, top = vh * (0.42 + R2() * 0.18);
        b.lineTo(x, top);
        b.lineTo(x + 10, top);
        b.lineTo(x + 10, vh * 0.8);
        b.arc(x + aw / 2 + 5, vh * 0.8, aw / 2 - 5, Math.PI, 0);
        b.lineTo(x + aw, top);
        x += aw;
      }
      b.lineTo(W, vh);
      b.closePath();
      b.globalAlpha = 0.75;
      b.fill();
      b.globalAlpha = 1;
    } else if (kind === "reeds") {
      b.strokeStyle = col;
      b.lineCap = "round";
      for (let i = 0; i < 260; i++) {
        const x = R2() * W, hh = vh * (0.2 + R2() * 0.45);
        b.lineWidth = 1.5 + R2() * 1.5;
        b.globalAlpha = 0.6 + R2() * 0.4;
        b.beginPath();
        b.moveTo(x, vh);
        b.quadraticCurveTo(x + (R2() - 0.5) * 10, vh - hh * 0.6, x + (R2() - 0.5) * 18, vh - hh);
        b.stroke();
      }
      b.globalAlpha = 1;
    }
  }
  function floorDetail(g2, map, T2, R2) {
    const F = T2.floor;
    if (F.kind === "flagstones") {
      for (let k = 0; k < 9; k++) {
        const cx = R2() * W, cy = 120 + R2() * (H - 140), n = 6 + (R2() * 10 | 0);
        for (let i = 0; i < n; i++) {
          const x = cx + (R2() - 0.5) * 160, y = cy + (R2() - 0.5) * 110, s = 22 + R2() * 16;
          g2.save();
          g2.translate(x, y);
          g2.rotate((R2() - 0.5) * 0.3);
          g2.fillStyle = F.col;
          g2.fillRect(-s / 2, -s / 2, s, s * 0.8);
          g2.strokeStyle = F.line;
          g2.lineWidth = 1.5;
          g2.strokeRect(-s / 2, -s / 2, s, s * 0.8);
          g2.restore();
        }
      }
      for (let i = 0; i < 1600; i++) {
        const x = R2() * W, y = R2() * H;
        g2.fillStyle = R2() < 0.5 ? "rgba(160,210,110,.13)" : "rgba(10,30,10,.14)";
        g2.fillRect(x, y, 2, 3 + R2() * 3);
      }
    } else if (F.kind === "salt") {
      for (let i = 0; i < 40; i++) {
        const x = R2() * W, y = 100 + R2() * (H - 100);
        g2.save();
        g2.translate(x, y);
        g2.rotate(R2() * 3);
        g2.fillStyle = F.col;
        g2.beginPath();
        const n = 7, r = 18 + R2() * 40;
        for (let k = 0; k < n; k++) {
          const a = k / n * 6.283, rr = r * (0.6 + R2() * 0.5);
          g2.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.6);
        }
        g2.closePath();
        g2.fill();
        g2.strokeStyle = F.line;
        g2.lineWidth = 1;
        g2.stroke();
        g2.restore();
      }
      g2.strokeStyle = "rgba(220,250,240,.10)";
      g2.lineWidth = 1;
      for (let i = 0; i < 70; i++) {
        let x = R2() * W, y = R2() * H;
        g2.beginPath();
        g2.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += (R2() - 0.5) * 50;
          y += (R2() - 0.5) * 30;
          g2.lineTo(x, y);
        }
        g2.stroke();
      }
      for (let i = 0; i < 900; i++) {
        g2.fillStyle = R2() < 0.5 ? "rgba(200,240,230,.10)" : "rgba(0,15,15,.16)";
        g2.fillRect(R2() * W, R2() * H, 2, 2);
      }
    } else if (F.kind === "marble") {
      const s = 64;
      for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
        g2.fillStyle = (x + y) / s % 2 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.08)";
        g2.fillRect(x, y, s, s);
      }
      g2.strokeStyle = F.line;
      g2.lineWidth = 1.2;
      for (let x = 0; x <= W; x += s) {
        g2.beginPath();
        g2.moveTo(x, 0);
        g2.lineTo(x, H);
        g2.stroke();
      }
      for (let y = 0; y <= H; y += s) {
        g2.beginPath();
        g2.moveTo(0, y);
        g2.lineTo(W, y);
        g2.stroke();
      }
      g2.fillStyle = "rgba(224,176,74,.22)";
      for (let y = 0; y <= H; y += s) for (let x = 0; x <= W; x += s) {
        g2.save();
        g2.translate(x, y);
        g2.rotate(0.785);
        g2.fillRect(-3, -3, 6, 6);
        g2.restore();
      }
      g2.strokeStyle = "rgba(230,210,255,.06)";
      g2.lineWidth = 1;
      for (let i = 0; i < 60; i++) {
        let x = R2() * W, y = R2() * H;
        g2.beginPath();
        g2.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          x += (R2() - 0.3) * 40;
          y += (R2() - 0.5) * 30;
          g2.lineTo(x, y);
        }
        g2.stroke();
      }
      const cols = ["rgba(255,120,90,.10)", "rgba(120,170,255,.10)", "rgba(255,210,110,.12)", "rgba(190,120,255,.10)"];
      for (let i = 0; i < 9; i++) {
        const x = 80 + i * 140 + (R2() - 0.5) * 40, y = 70 + R2() * 40;
        g2.save();
        g2.translate(x, y);
        g2.transform(1, 0, 0.55, 1, 0, 0);
        for (let k = 0; k < 3; k++) {
          g2.fillStyle = cols[(i + k) % 4];
          g2.beginPath();
          g2.ellipse(k * 16 - 16, 120 + k * 20, 18, 60, 0, 0, 7);
          g2.fill();
        }
        g2.restore();
      }
    }
  }
  function scatterLayer(g2, map, T2, R2, taken) {
    for (const [name, n, s] of T2.scatter) for (const [x, y] of freeSpots(map, R2, n, 38, taken)) prop(g2, PROP[name], x, y, s * (0.85 + R2() * 0.3));
  }
  function statueLayer(g2, map, T2, R2, taken) {
    for (const id of T2.statues) {
      const img = IMG[id];
      if (!img) continue;
      const sp = freeSpots(map, R2, 1, 52, taken)[0];
      if (!sp) continue;
      const [x, y] = sp, h = 46, w = h * img.width / img.height;
      softShadow(g2, x + 6, y + 6, 26, 9, 0.5);
      g2.fillStyle = "#4a4740";
      g2.fillRect(x - 17, y - 4, 34, 12);
      g2.fillStyle = "#6e6a5e";
      g2.fillRect(x - 15, y - 7, 30, 6);
      g2.fillStyle = "rgba(255,255,255,.15)";
      g2.fillRect(x - 15, y - 7, 30, 1.5);
      const sc = mk(Math.ceil(w), h), s = sc.getContext("2d");
      s.imageSmoothingEnabled = false;
      s.filter = "grayscale(1) contrast(1.15) brightness(0.95) sepia(0.25)";
      s.drawImage(img, 0, 0, w, h);
      if (s.filter === "none" || !("filter" in s)) {
        s.globalCompositeOperation = "color";
        s.fillStyle = "#8a857a";
        s.fillRect(0, 0, w, h);
        s.globalCompositeOperation = "destination-in";
        s.drawImage(img, 0, 0, w, h);
      }
      if (map.id === "meadow") {
        s.globalCompositeOperation = "source-atop";
        s.fillStyle = "rgba(80,130,60,.35)";
        s.fillRect(0, h * 0.55, w, h * 0.45);
      }
      g2.drawImage(sc, x - w / 2, y - 6 - h);
    }
  }
  function trackLayer(g2, map, T2, R2) {
    const tw = map.trackW, K = T2.track;
    g2.save();
    g2.translate(6, 9);
    for (const p of map.built) stroke(g2, p.points, tw + 22, "rgba(0,0,0,.14)");
    for (const p of map.built) stroke(g2, p.points, tw + 12, K.shadow);
    g2.restore();
    for (const p of map.built) stroke(g2, p.points, tw + 12, K.edge);
    for (const p of map.built) stroke(g2, p.points, tw + 6, K.edge2);
    for (const p of map.built) stroke(g2, p.points, tw, K.bed);
    if (K.style === "flagstone") {
      for (const p of map.built) for (let d = 0; d < p.length; d += 20 + R2() * 6) {
        const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]);
        g2.strokeStyle = K.joint;
        g2.lineWidth = 1.6;
        const off = (R2() - 0.5) * 4;
        g2.beginPath();
        g2.moveTo(q[0] + nx * tw * 0.48 + off, q[1] + ny * tw * 0.48);
        g2.lineTo(q[0] - nx * tw * 0.48 + off, q[1] - ny * tw * 0.48);
        g2.stroke();
        if (R2() < 0.5) {
          g2.beginPath();
          g2.moveTo(q[0] + Math.cos(q[2]) * 4, q[1] + Math.sin(q[2]) * 4);
          g2.lineTo(q[0] + Math.cos(q[2]) * 16, q[1] + Math.sin(q[2]) * 16);
          g2.stroke();
        }
        if (R2() < 0.35) {
          g2.fillStyle = "rgba(255,250,225,.12)";
          g2.beginPath();
          g2.arc(q[0] + nx * (R2() - 0.5) * tw * 0.7, q[1] + ny * (R2() - 0.5) * tw * 0.7, 5 + R2() * 6, 0, 7);
          g2.fill();
        }
        for (const s of [-1, 1]) if (R2() < 0.6) {
          g2.fillStyle = K.moss;
          g2.beginPath();
          g2.arc(q[0] + nx * s * tw * 0.5, q[1] + ny * s * tw * 0.5, 2 + R2() * 4, 0, 7);
          g2.fill();
        }
      }
    } else if (K.style === "boardwalk") {
      for (const p of map.built) for (let d = 0; d < p.length; d += 9) {
        const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]);
        g2.strokeStyle = K.plank[(d / 9 | 0) % 3];
        g2.lineWidth = 7.5;
        g2.lineCap = "butt";
        const L = tw * 0.5 - 1 + (R2() - 0.5) * 2;
        g2.beginPath();
        g2.moveTo(q[0] + nx * L, q[1] + ny * L);
        g2.lineTo(q[0] - nx * L, q[1] - ny * L);
        g2.stroke();
        g2.strokeStyle = K.joint;
        g2.lineWidth = 1;
        g2.beginPath();
        g2.moveTo(q[0] + nx * L + Math.cos(q[2]) * 4.5, q[1] + ny * L + Math.sin(q[2]) * 4.5);
        g2.lineTo(q[0] - nx * L + Math.cos(q[2]) * 4.5, q[1] - ny * L + Math.sin(q[2]) * 4.5);
        g2.stroke();
        if (R2() < 0.3) {
          g2.fillStyle = "rgba(30,18,6,.6)";
          g2.fillRect(q[0] + nx * L * 0.7 - 1, q[1] + ny * L * 0.7 - 1, 2, 2);
          g2.fillRect(q[0] - nx * L * 0.7 - 1, q[1] - ny * L * 0.7 - 1, 2, 2);
        }
      }
      g2.lineCap = "round";
      for (const p of map.built) for (let d = 0; d < p.length; d += 58) {
        const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]);
        for (const s of [-1, 1]) {
          const x = q[0] + nx * s * (tw / 2 + 4), y = q[1] + ny * s * (tw / 2 + 4);
          softShadow(g2, x + 3, y + 4, 7, 4, 0.5);
          g2.fillStyle = K.post;
          g2.beginPath();
          g2.arc(x, y, 4.5, 0, 7);
          g2.fill();
          g2.fillStyle = "rgba(255,230,190,.35)";
          g2.beginPath();
          g2.arc(x - 1, y - 1, 1.8, 0, 7);
          g2.fill();
        }
      }
      for (const p of map.built) for (const s of [-1, 1]) {
        g2.save();
        g2.strokeStyle = "rgba(220,200,160,.35)";
        g2.lineWidth = 1.2;
        g2.beginPath();
        for (let d = 0; d <= p.length; d += 6) {
          const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]), sag = Math.sin(d % 58 / 58 * Math.PI) * 2;
          const x = q[0] + nx * s * (tw / 2 + 4 + sag), y = q[1] + ny * s * (tw / 2 + 4 + sag);
          d ? g2.lineTo(x, y) : g2.moveTo(x, y);
        }
        g2.stroke();
        g2.restore();
      }
    } else if (K.style === "aisle") {
      for (const p of map.built) for (let d = 0; d < p.length; d += 26) {
        const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]);
        g2.strokeStyle = K.joint;
        g2.lineWidth = 1.2;
        g2.beginPath();
        g2.moveTo(q[0] + nx * tw * 0.48, q[1] + ny * tw * 0.48);
        g2.lineTo(q[0] - nx * tw * 0.48, q[1] - ny * tw * 0.48);
        g2.stroke();
        if (R2() < 0.4) {
          g2.strokeStyle = "rgba(120,100,140,.18)";
          g2.beginPath();
          g2.moveTo(q[0] + nx * (R2() - 0.5) * tw * 0.8, q[1] + ny * (R2() - 0.5) * tw * 0.8);
          g2.lineTo(q[0] + Math.cos(q[2]) * 14, q[1] + Math.sin(q[2]) * 14);
          g2.stroke();
        }
      }
      for (const p of map.built) for (const s of [-1, 1]) {
        g2.save();
        g2.strokeStyle = K.inlay;
        g2.globalAlpha = 0.75;
        g2.lineWidth = 1.6;
        g2.beginPath();
        for (let d = 0; d <= p.length; d += 6) {
          const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]);
          const x = q[0] + nx * s * (tw / 2 - 5), y = q[1] + ny * s * (tw / 2 - 5);
          d ? g2.lineTo(x, y) : g2.moveTo(x, y);
        }
        g2.stroke();
        g2.restore();
      }
      for (const p of map.built) for (let d = 26; d < p.length; d += 52) {
        const q = posAt(p, d);
        g2.save();
        g2.translate(q[0], q[1]);
        g2.rotate(q[2]);
        g2.fillStyle = "rgba(224,176,74,.55)";
        g2.beginPath();
        g2.moveTo(-7, 0);
        g2.lineTo(0, -4);
        g2.lineTo(7, 0);
        g2.lineTo(0, 4);
        g2.closePath();
        g2.fill();
        g2.restore();
      }
    }
    g2.save();
    g2.translate(-1, -2);
    for (const p of map.built) {
      g2.globalAlpha = 0.9;
      stroke(g2, p.points, 2, K.hi);
    }
    g2.restore();
    for (const p of map.built) {
      const lg = 0;
      g2.save();
      g2.globalAlpha = 0.12;
      g2.translate(0, tw * 0.18);
      g2.restore();
    }
  }
  function obstacleLayer(g2, map, T2, R2) {
    if (map.id === "meadow") for (const o of map.obstacles) {
      if (o.k === "tree") mossTree(g2, o.c[0], o.c[1], o.c[2], R2);
      else if (o.k === "rock") columnDrum(g2, o.c[0], o.c[1], o.c[2], R2);
    }
    if (map.id === "pond") for (const o of map.obstacles) {
      if (o.k === "tree") drownedTree(g2, o.c[0], o.c[1], o.c[2], R2);
    }
    if (map.id === "citadel") sanctum(g2, map, R2);
  }
  function mossTree(g2, x, y, r, R2) {
    softShadow(g2, x + r * 0.35, y + r * 0.55, r * 1.25, r * 0.6, 0.5);
    g2.strokeStyle = "#3a2c1c";
    g2.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const a = R2() * 6.283;
      g2.beginPath();
      g2.moveTo(x, y + r * 0.2);
      g2.quadraticCurveTo(x + Math.cos(a) * r * 0.6, y + r * 0.2 + Math.sin(a) * r * 0.3, x + Math.cos(a) * r * 1.05, y + r * 0.3 + Math.sin(a) * r * 0.45);
      g2.stroke();
    }
    const L = [["#1e3a22", 1, 0], ["#2c5230", 0.86, 0.1], ["#3d6b3a", 0.68, 0.2], ["#5a8a46", 0.45, 0.3]];
    for (const [col, k, o] of L) {
      g2.fillStyle = col;
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * 6.283 + R2() * 0.4, d = r * k * 0.45;
        g2.beginPath();
        g2.arc(x + Math.cos(a) * d - o * r * 0.5, y + Math.sin(a) * d * 0.85 - o * r * 0.7, r * k * 0.55, 0, 7);
        g2.fill();
      }
    }
    g2.fillStyle = "rgba(200,240,150,.18)";
    g2.beginPath();
    g2.arc(x - r * 0.35, y - r * 0.5, r * 0.26, 0, 7);
    g2.fill();
    g2.strokeStyle = "rgba(120,170,90,.55)";
    g2.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const a = R2() * 3.14, sx = x + Math.cos(a) * r * 0.85, sy = y + Math.sin(a) * r * 0.5;
      g2.beginPath();
      g2.moveTo(sx, sy);
      g2.lineTo(sx + (R2() - 0.5) * 3, sy + 8 + R2() * 10);
      g2.stroke();
    }
  }
  function columnDrum(g2, x, y, r, R2) {
    softShadow(g2, x + r * 0.3, y + r * 0.45, r * 1.3, r * 0.55, 0.5);
    g2.save();
    g2.translate(x, y);
    g2.rotate(R2() * 0.6 - 0.3);
    g2.fillStyle = "#5c5a50";
    g2.fillRect(-r * 1.2, -r * 0.35, r * 2.4, r * 0.95);
    const lg = g2.createLinearGradient(0, -r * 0.6, 0, r * 0.6);
    lg.addColorStop(0, "#c9c4b0");
    lg.addColorStop(1, "#7c786a");
    g2.fillStyle = lg;
    g2.fillRect(-r * 1.2, -r * 0.6, r * 2.4, r * 0.95);
    g2.strokeStyle = "rgba(40,40,30,.35)";
    g2.lineWidth = 1.5;
    for (let i = -3; i <= 3; i++) {
      g2.beginPath();
      g2.moveTo(i * r * 0.3, -r * 0.6);
      g2.lineTo(i * r * 0.3, r * 0.35);
      g2.stroke();
    }
    g2.fillStyle = "#d8d3bf";
    g2.beginPath();
    g2.ellipse(r * 1.2, -r * 0.12, r * 0.22, r * 0.48, 0, 0, 7);
    g2.fill();
    g2.strokeStyle = "rgba(60,60,50,.6)";
    g2.stroke();
    g2.fillStyle = "rgba(90,140,60,.75)";
    for (let i = 0; i < 8; i++) {
      g2.beginPath();
      g2.arc((R2() - 0.5) * r * 2, -r * 0.6 + R2() * r * 0.4, 2 + R2() * 4, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function drownedTree(g2, x, y, r, R2) {
    softShadow(g2, x + r * 0.3, y + r * 0.5, r * 1.1, r * 0.5, 0.5);
    g2.strokeStyle = "#1f1a16";
    g2.lineCap = "round";
    const branch = (bx, by, a, len, w, depth) => {
      const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len * 0.8;
      g2.lineWidth = w;
      g2.beginPath();
      g2.moveTo(bx, by);
      g2.quadraticCurveTo((bx + ex) / 2 + (R2() - 0.5) * 8, (by + ey) / 2 + (R2() - 0.5) * 8, ex, ey);
      g2.stroke();
      if (depth > 0) {
        branch(ex, ey, a - 0.5 - R2() * 0.3, len * 0.62, w * 0.6, depth - 1);
        branch(ex, ey, a + 0.4 + R2() * 0.3, len * 0.6, w * 0.6, depth - 1);
      }
    };
    for (let i = 0; i < 5; i++) branch(x, y, i / 5 * 6.283 + R2() * 0.5, r * 0.55, 4.5, 2);
    g2.fillStyle = "#2a231c";
    g2.beginPath();
    g2.arc(x, y, r * 0.26, 0, 7);
    g2.fill();
    g2.fillStyle = "rgba(110,190,170,.35)";
    for (let i = 0; i < 10; i++) {
      const a = R2() * 6.283, d = R2() * r * 0.9;
      g2.beginPath();
      g2.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 4 + R2() * 4, 2, a, 0, 7);
      g2.fill();
    }
  }
  function fenWater(g2, map, T2, R2) {
    const pools = map.obstacles.filter((o) => o.k === "water");
    const union = () => {
      g2.beginPath();
      for (const o of pools) {
        g2.moveTo(o.c[0] + o.c[2], o.c[1]);
        g2.arc(o.c[0], o.c[1], o.c[2], 0, 6.2832);
      }
    };
    for (const o of pools) {
      const [x, y, r] = o.c;
      g2.fillStyle = "rgba(15,25,22,.55)";
      g2.beginPath();
      g2.arc(x + 3, y + 5, r + 13, 0, 7);
      g2.fill();
    }
    for (const o of pools) {
      const [x, y, r] = o.c;
      g2.fillStyle = "#c8ddd4";
      g2.beginPath();
      for (let k = 0; k <= 40; k++) {
        const a = k / 40 * 6.283, rr = r + 7 + Math.sin(k * 3.1 + x) * 2.5;
        g2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      g2.closePath();
      g2.fill();
    }
    g2.save();
    union();
    g2.clip();
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    for (const o of pools) {
      bx0 = Math.min(bx0, o.c[0] - o.c[2]);
      by0 = Math.min(by0, o.c[1] - o.c[2]);
      bx1 = Math.max(bx1, o.c[0] + o.c[2]);
      by1 = Math.max(by1, o.c[1] + o.c[2]);
    }
    const wg = g2.createLinearGradient(0, by0, 0, by1);
    wg.addColorStop(0, "#2d7f7a");
    wg.addColorStop(0.5, "#1b5a5c");
    wg.addColorStop(1, "#0e3a40");
    g2.fillStyle = wg;
    g2.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    const img = IMG["af_" + T2.area + "_b"];
    if (img) {
      g2.save();
      g2.globalAlpha = 0.45;
      g2.imageSmoothingEnabled = false;
      g2.translate(0, by0 + by1);
      g2.scale(1, -1);
      g2.drawImage(img, 0, img.height * 0.15, img.width, img.height * 0.6, bx0 - 20, by0, bx1 - bx0 + 40, by1 - by0);
      g2.restore();
    }
    g2.globalCompositeOperation = "lighter";
    g2.strokeStyle = "rgba(150,255,235,.10)";
    g2.lineWidth = 1.2;
    for (let i = 0; i < 60; i++) {
      const x = bx0 + R2() * (bx1 - bx0), y = by0 + R2() * (by1 - by0);
      g2.beginPath();
      g2.moveTo(x, y);
      g2.lineTo(x + 10 + R2() * 14, y);
      g2.stroke();
    }
    g2.globalCompositeOperation = "source-over";
    const ig = g2.createRadialGradient((bx0 + bx1) / 2, by0, 10, (bx0 + bx1) / 2, by0, by1 - by0);
    ig.addColorStop(0, "rgba(0,0,0,0)");
    ig.addColorStop(1, "rgba(0,10,15,.35)");
    g2.fillStyle = ig;
    g2.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    g2.restore();
    for (const o of pools) {
      const [x, y, r] = o.c;
      for (let i = 0; i < r / 4; i++) {
        const a = R2() * 6.283, d = r + 4 + R2() * 6, px2 = x + Math.cos(a) * d, py2 = y + Math.sin(a) * d;
        if (nearPaths(map, px2, py2) < map.trackW / 2 + 6) continue;
        g2.strokeStyle = R2() < 0.5 ? "#2f4a2c" : "#4c6a3a";
        g2.lineWidth = 1.6;
        for (let k = 0; k < 3; k++) {
          g2.beginPath();
          g2.moveTo(px2, py2);
          g2.lineTo(px2 + (R2() - 0.5) * 8, py2 - 8 - R2() * 10);
          g2.stroke();
        }
      }
      for (let i = 0; i < r / 18; i++) {
        const a = R2() * 6.283, d = R2() * r * 0.8;
        g2.fillStyle = "#3f6e4a";
        g2.beginPath();
        g2.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 4 + R2() * 3, 0.4, 6);
        g2.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        g2.fill();
      }
    }
  }
  function sanctum(g2, map, R2) {
    for (const o of map.obstacles) if (o.r && o.k === "wall") wallBlock(g2, o.r, R2);
    for (const o of map.obstacles) if (o.k === "keep") chapel(g2, o.r, R2);
    for (const o of map.obstacles) if (o.k === "tower") bellTower(g2, o.c[0], o.c[1], o.c[2]);
    for (const o of map.obstacles) if (o.k === "well") font(g2, o.c[0], o.c[1], o.c[2]);
  }
  function wallBlock(g2, [x, y, w, h], R2) {
    g2.fillStyle = "rgba(0,0,0,.4)";
    g2.fillRect(x + 6, y + 8, w, h);
    const lg = g2.createLinearGradient(0, y, 0, y + h);
    lg.addColorStop(0, "#5d5468");
    lg.addColorStop(1, "#3a3244");
    g2.fillStyle = lg;
    g2.fillRect(x, y, w, h);
    g2.strokeStyle = "rgba(0,0,0,.35)";
    g2.lineWidth = 1;
    for (let yy = y; yy < y + h; yy += 10) {
      g2.beginPath();
      g2.moveTo(x, yy);
      g2.lineTo(x + w, yy);
      g2.stroke();
      for (let xx = x + (yy - y) / 10 % 2 * 12; xx < x + w; xx += 24) {
        g2.beginPath();
        g2.moveTo(xx, yy);
        g2.lineTo(xx, yy + 10);
        g2.stroke();
      }
    }
    g2.fillStyle = "rgba(255,240,255,.14)";
    g2.fillRect(x, y, w, 2);
    if (w > h * 3) {
      for (let xx = x + 40; xx < x + w - 20; xx += 92) {
        const wy = y + h / 2;
        const gl = g2.createRadialGradient(xx, wy, 1, xx, wy, 26);
        gl.addColorStop(0, "rgba(255,200,110,.6)");
        gl.addColorStop(1, "rgba(255,160,60,0)");
        g2.fillStyle = gl;
        g2.beginPath();
        g2.arc(xx, wy, 26, 0, 7);
        g2.fill();
        g2.fillStyle = "#ffcf6a";
        g2.beginPath();
        g2.moveTo(xx - 4, wy + h * 0.3);
        g2.lineTo(xx - 4, wy - h * 0.15);
        g2.arc(xx, wy - h * 0.15, 4, Math.PI, 0);
        g2.lineTo(xx + 4, wy + h * 0.3);
        g2.closePath();
        g2.fill();
        g2.fillStyle = "#2a2030";
        g2.fillRect(xx - 0.75, wy - h * 0.3, 1.5, h * 0.6);
      }
      for (let xx = x + 86; xx < x + w; xx += 92) {
        g2.fillStyle = "#6a6076";
        g2.fillRect(xx - 6, y - 4, 12, h + 8);
        g2.fillStyle = "rgba(0,0,0,.3)";
        g2.fillRect(xx + 6, y - 4, 3, h + 8);
      }
    } else {
      for (let xx = x + 6; xx < x + w - 6; xx += 22) {
        g2.fillStyle = "#6e6480";
        g2.fillRect(xx, y - 6, 13, 8);
      }
    }
  }
  function chapel(g2, [x, y, w, h], R2) {
    g2.fillStyle = "rgba(0,0,0,.45)";
    g2.fillRect(x + 10, y + 12, w, h);
    for (const [bx, by] of [[x - 8, y + 10], [x + w - 4, y + 10], [x - 8, y + h - 22], [x + w - 4, y + h - 22]]) {
      g2.fillStyle = "#4a4054";
      g2.fillRect(bx, by, 12, 12);
    }
    const lg = g2.createLinearGradient(x, 0, x + w, 0);
    lg.addColorStop(0, "#3a3046");
    lg.addColorStop(0.5, "#5a4e6a");
    lg.addColorStop(1, "#2c2436");
    g2.fillStyle = lg;
    g2.fillRect(x, y, w, h);
    g2.fillStyle = "#2a2234";
    g2.beginPath();
    g2.moveTo(x + 6, y + 6);
    g2.lineTo(x + w / 2, y + h / 2 - 8);
    g2.lineTo(x + w - 6, y + 6);
    g2.closePath();
    g2.fill();
    g2.beginPath();
    g2.moveTo(x + 6, y + h - 6);
    g2.lineTo(x + w / 2, y + h / 2 + 8);
    g2.lineTo(x + w - 6, y + h - 6);
    g2.closePath();
    g2.fill();
    g2.strokeStyle = "rgba(255,255,255,.08)";
    g2.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      g2.beginPath();
      g2.moveTo(x + i * w / 8, y);
      g2.lineTo(x + i * w / 8, y + h);
      g2.stroke();
    }
    g2.strokeStyle = "#e0b04a";
    g2.lineWidth = 2;
    g2.strokeRect(x + 3, y + 3, w - 6, h - 6);
    const cx = x + w / 2, cy = y + h / 2, rr = Math.min(w, h) * 0.24;
    const gl = g2.createRadialGradient(cx, cy, 2, cx, cy, rr * 2.6);
    gl.addColorStop(0, "rgba(255,210,120,.7)");
    gl.addColorStop(1, "rgba(255,150,60,0)");
    g2.fillStyle = gl;
    g2.beginPath();
    g2.arc(cx, cy, rr * 2.6, 0, 7);
    g2.fill();
    const cols = ["#ff6a5a", "#5aa0ff", "#ffd25a", "#b46aff", "#5affc8", "#ff9a3a"];
    for (let i = 0; i < 12; i++) {
      g2.fillStyle = cols[i % 6];
      g2.beginPath();
      g2.moveTo(cx, cy);
      g2.arc(cx, cy, rr, i / 12 * 6.283, (i + 1) / 12 * 6.283);
      g2.closePath();
      g2.fill();
    }
    g2.strokeStyle = "#2a2030";
    g2.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283;
      g2.beginPath();
      g2.moveTo(cx, cy);
      g2.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      g2.stroke();
    }
    g2.beginPath();
    g2.arc(cx, cy, rr, 0, 7);
    g2.stroke();
    g2.beginPath();
    g2.arc(cx, cy, rr * 0.4, 0, 7);
    g2.fillStyle = "#fff0c0";
    g2.fill();
    g2.stroke();
  }
  function bellTower(g2, x, y, r) {
    softShadow(g2, x + 8, y + 10, r * 1.3, r * 0.8, 0.55);
    g2.fillStyle = "#3a3244";
    g2.beginPath();
    g2.arc(x, y, r, 0, 7);
    g2.fill();
    for (let k = 0; k < 5; k++) {
      const kk = 1 - k / 5;
      g2.fillStyle = ["#463c54", "#524664", "#5e5272", "#6a5e80", "#7a6e90"][k];
      g2.beginPath();
      g2.arc(x - (1 - kk) * r * 0.25, y - (1 - kk) * r * 0.3, r * kk * 0.92, 0, 7);
      g2.fill();
    }
    g2.strokeStyle = "rgba(0,0,0,.25)";
    g2.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283;
      g2.beginPath();
      g2.moveTo(x - r * 0.25, y - r * 0.3);
      g2.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92);
      g2.stroke();
    }
    g2.fillStyle = "#e0b04a";
    g2.beginPath();
    g2.arc(x - r * 0.25, y - r * 0.3, 3, 0, 7);
    g2.fill();
    g2.strokeStyle = "#e0b04a";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.arc(x, y, r, 0, 7);
    g2.stroke();
  }
  function font(g2, x, y, r) {
    softShadow(g2, x + 5, y + 7, r * 1.3, r * 0.7, 0.5);
    g2.fillStyle = "#5a5066";
    g2.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * 6.283 + 0.39;
      g2.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    g2.closePath();
    g2.fill();
    g2.strokeStyle = "#e0b04a";
    g2.lineWidth = 2;
    g2.stroke();
    const wg = g2.createRadialGradient(x, y, 2, x, y, r * 0.7);
    wg.addColorStop(0, "#d8fbff");
    wg.addColorStop(0.6, "#5ac8e0");
    wg.addColorStop(1, "#1e5a78");
    g2.fillStyle = wg;
    g2.beginPath();
    g2.arc(x, y, r * 0.66, 0, 7);
    g2.fill();
  }
  function lightLayer(g2, map, T2) {
    const L = T2.light;
    const lg = g2.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, L.warm);
    lg.addColorStop(0.55, "rgba(0,0,0,0)");
    lg.addColorStop(1, L.cool);
    g2.fillStyle = lg;
    g2.fillRect(0, 0, W, H);
    g2.save();
    g2.globalCompositeOperation = "multiply";
    for (const p of map.built) stroke(g2, p.points, map.trackW + 30, "rgba(200,200,200,.18)");
    g2.restore();
    const vg = g2.createRadialGradient(W / 2, H * 0.55, H * 0.42, W / 2, H / 2, W * 0.7);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0," + L.vignette + ")");
    g2.fillStyle = vg;
    g2.fillRect(0, 0, W, H);
    const fg = g2.createLinearGradient(0, H - 70, 0, H);
    fg.addColorStop(0, "rgba(0,0,0,0)");
    fg.addColorStop(1, "rgba(0,0,0,.25)");
    g2.fillStyle = fg;
    g2.fillRect(0, H - 70, W, 70);
  }
  var spr = {};
  function glow(rgb) {
    const k = "g" + rgb;
    if (spr[k]) return spr[k];
    const c = mk(64, 64), g2 = c.getContext("2d");
    const rg = g2.createRadialGradient(32, 32, 1, 32, 32, 32);
    rg.addColorStop(0, "rgba(" + rgb + ",1)");
    rg.addColorStop(0.25, "rgba(" + rgb + ",.45)");
    rg.addColorStop(1, "rgba(" + rgb + ",0)");
    g2.fillStyle = rg;
    g2.fillRect(0, 0, 64, 64);
    return spr[k] = c;
  }
  function shaft(col) {
    const k = "s" + col;
    if (spr[k]) return spr[k];
    const c = mk(200, 820), g2 = c.getContext("2d");
    const lg = g2.createLinearGradient(0, 0, 200, 0);
    lg.addColorStop(0, col + "0)");
    lg.addColorStop(0.5, col + "1)");
    lg.addColorStop(1, col + "0)");
    g2.fillStyle = lg;
    g2.fillRect(0, 0, 200, 820);
    g2.globalCompositeOperation = "destination-in";
    const vg = g2.createLinearGradient(0, 0, 0, 820);
    vg.addColorStop(0, "rgba(0,0,0,1)");
    vg.addColorStop(1, "rgba(0,0,0,0)");
    g2.fillStyle = vg;
    g2.fillRect(0, 0, 200, 820);
    return spr[k] = c;
  }
  function fogTex(col, seed) {
    const k = "f" + col + seed;
    if (spr[k]) return spr[k];
    const c = mk(640, 360), g2 = c.getContext("2d"), R2 = rnd(seed);
    for (let i = 0; i < 46; i++) {
      const x = R2() * 640, y = R2() * 360, r = 40 + R2() * 90;
      for (const ox of [-640, 0, 640]) {
        const rg = g2.createRadialGradient(x + ox, y, 1, x + ox, y, r);
        rg.addColorStop(0, col + (0.35 + R2() * 0.3) + ")");
        rg.addColorStop(1, col + "0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(x + ox, y, r, 0, 7);
        g2.fill();
      }
    }
    g2.globalCompositeOperation = "destination-in";
    const vm = g2.createLinearGradient(0, 0, 0, 360);
    vm.addColorStop(0, "rgba(0,0,0,0)");
    vm.addColorStop(0.3, "rgba(0,0,0,1)");
    vm.addColorStop(0.7, "rgba(0,0,0,1)");
    vm.addColorStop(1, "rgba(0,0,0,0)");
    g2.fillStyle = vm;
    g2.fillRect(0, 0, 640, 360);
    return spr[k] = c;
  }
  var RM2 = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)");
  function drawSceneryAmbient(g2, map, tm, low2) {
    const T2 = THEMES[map.id];
    if (!T2) return false;
    const A = T2.ambient, n = low2 ? 0.4 : 1, slow = RM2 && RM2.matches ? 0.35 : 1, t = tm * slow;
    const fogA = A.fogA * (low2 ? 0.6 : 1);
    if (fogA > 0) {
      g2.save();
      for (let L = 0; L < (low2 ? 1 : 2); L++) {
        const tex = fogTex(A.fog, T2.seed + L * 31), sp = L ? 9 : 4, ox = -(t * sp % 1280);
        g2.globalAlpha = fogA * (L ? 0.7 : 1);
        g2.drawImage(tex, ox, L ? 80 : 300, 1280, 720 * (L ? 0.55 : 0.6));
        g2.drawImage(tex, ox + 1280, L ? 80 : 300, 1280, 720 * (L ? 0.55 : 0.6));
      }
      g2.restore();
    }
    if (A.shaftN) {
      g2.save();
      g2.globalCompositeOperation = "lighter";
      const sp = shaft(A.shafts);
      for (let i = 0; i < Math.ceil(A.shaftN * n); i++) {
        const x = 120 + i * (W / A.shaftN) + Math.sin(t * 0.15 + i * 2) * 40;
        g2.globalAlpha = 0.07 + 0.05 * Math.sin(t * 0.5 + i * 1.7);
        g2.save();
        g2.translate(x, -40);
        g2.rotate(-0.42);
        g2.drawImage(sp, -100, 0, 160 + i % 2 * 70, 900);
        g2.restore();
      }
      g2.restore();
    }
    const [r0, g0, b0] = A.mote, gl = glow(r0 + "," + g0 + "," + b0);
    g2.save();
    g2.globalCompositeOperation = "lighter";
    const N = Math.round(A.moteN * n);
    for (let i = 0; i < N; i++) {
      const s1 = i * 0.618, ph = (t * (A.moteKind === "dust" ? 0.012 : 0.02) + s1) % 1;
      let x = (i * 271.3 + Math.sin(t * 0.4 + i) * 40) % W, y = (i * 163.9 + Math.cos(t * 0.33 + i * 1.3) * 30) % H;
      if (A.moteKind === "dust") y = (y + ph * 120) % H;
      const tw = A.moteKind === "firefly" ? Math.max(0, Math.sin(t * 2.2 + i * 1.9)) : 0.5 + 0.5 * Math.sin(t * 1.3 + i);
      const s = A.moteKind === "wisp" ? 16 + i % 3 * 6 : A.moteKind === "firefly" ? 12 : 6;
      g2.globalAlpha = (A.moteKind === "dust" ? 0.35 : 0.8) * tw;
      g2.drawImage(gl, x - s / 2, y - s / 2, s, s);
    }
    g2.restore();
    if (A.leaves && A.leafN) {
      g2.fillStyle = A.leaves;
      for (let i = 0; i < Math.round(A.leafN * n); i++) {
        const ph = (t * 0.05 + i * 0.137) % 1, x = (i * 389.1 + t * 18 + Math.sin(t + i) * 30) % W, y = ph * H;
        g2.save();
        g2.translate(x, y);
        g2.rotate(t * 2 + i);
        g2.globalAlpha = 0.75 * Math.sin(ph * Math.PI);
        g2.beginPath();
        g2.ellipse(0, 0, 4, 1.8, 0, 0, 7);
        g2.fill();
        g2.restore();
      }
    }
    if (A.glows === "candles") {
      for (const o of map.obstacles) if (o.k === "tree") {
        const [x, y, r] = o.c, sw = Math.sin(t * 1.1 + x * 0.05) * r * 0.05;
        g2.fillStyle = "rgba(170,220,120,.16)";
        g2.beginPath();
        g2.arc(x - r * 0.3 + sw, y - r * 0.45, r * 0.42, 0, 7);
        g2.fill();
      }
    } else if (A.glows === "wisps") {
      const pools = map.obstacles.filter((o) => o.k === "water");
      g2.save();
      g2.beginPath();
      for (const o of pools) {
        g2.moveTo(o.c[0] + o.c[2], o.c[1]);
        g2.arc(o.c[0], o.c[1], o.c[2] - 1, 0, 6.2832);
      }
      g2.clip();
      g2.strokeStyle = "rgba(200,255,240,.16)";
      g2.lineWidth = 1.4;
      for (const o of pools) {
        const [x, y, r] = o.c;
        for (let k = 0; k < 5; k++) {
          g2.beginPath();
          for (let s = 0; s <= 10; s++) {
            const xx = x - r + s * r / 5, yy = y - r + (k + 0.5) * r * 0.4 + Math.sin(t * 1.2 + s * 0.8 + k * 1.7) * 3;
            s ? g2.lineTo(xx, yy) : g2.moveTo(xx, yy);
          }
          g2.stroke();
        }
      }
      g2.globalCompositeOperation = "lighter";
      for (let i = 0; i < 18; i++) {
        const o = pools[i % pools.length], a = Math.max(0, Math.sin(t * 2 + i * 2.1));
        if (a < 0.7) continue;
        g2.fillStyle = "rgba(255,255,255," + (a - 0.7) * 2 + ")";
        g2.beginPath();
        g2.ellipse(o.c[0] + Math.cos(i * 1.7) * o.c[2] * 0.6, o.c[1] + Math.sin(i * 2.3) * o.c[2] * 0.6, 7, 1.4, 0, 0, 7);
        g2.fill();
      }
      g2.restore();
    } else if (A.glows === "braziers") {
      const pts = [];
      for (const o of map.obstacles) {
        if (o.k === "tower") pts.push([o.c[0] - o.c[2] * 0.25, o.c[1] - o.c[2] * 0.3, 54]);
        if (o.k === "keep") {
          const [x, y, w, h] = o.r;
          pts.push([x + w / 2, y + h / 2, 90]);
        }
        if (o.k === "well") pts.push([o.c[0], o.c[1], 50]);
      }
      g2.save();
      g2.globalCompositeOperation = "lighter";
      const fl = glow("255,170,80"), cy = glow("120,220,255");
      for (const [x, y, r] of pts) {
        const f = 0.75 + 0.15 * Math.sin(t * 9 + x) + 0.1 * Math.sin(t * 23 + y);
        g2.globalAlpha = 0.45 * f;
        const s = r * 2 * f;
        g2.drawImage(r === 50 ? cy : fl, x - s / 2, y - s / 2, s, s);
      }
      for (let xx = 40; xx < W - 20; xx += 92) for (const yy of [13, 707]) {
        const f = 0.7 + 0.3 * Math.sin(t * 7 + xx);
        g2.globalAlpha = 0.35 * f;
        g2.drawImage(fl, xx - 30, yy - 30, 60, 60);
      }
      g2.restore();
    }
    return true;
  }

  // js/render.js
  var IMG = {};
  function loadImages(list) {
    return Promise.all(list.map(([k, src]) => new Promise((res) => {
      const i = new Image();
      i.onload = () => {
        IMG[k] = i;
        res();
      };
      i.onerror = () => res();
      i.src = src;
    })));
  }
  var bgCache = /* @__PURE__ */ new Map();
  function rnd2(seed) {
    let s = seed;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
  }
  function tree(g2, x, y, r) {
    g2.fillStyle = "rgba(0,0,0,.25)";
    g2.beginPath();
    g2.ellipse(x + 6, y + r * 0.7, r, r * 0.45, 0, 0, 7);
    g2.fill();
    const cols = ["#2f6b2a", "#3c8a33", "#4fa53f"];
    for (let i = 0; i < 3; i++) {
      g2.fillStyle = cols[i];
      g2.beginPath();
      g2.arc(x - i * r * 0.12, y - i * r * 0.15, r * (1 - i * 0.22), 0, 7);
      g2.fill();
    }
    g2.fillStyle = "rgba(255,255,255,.12)";
    g2.beginPath();
    g2.arc(x - r * 0.35, y - r * 0.4, r * 0.3, 0, 7);
    g2.fill();
  }
  function rock(g2, x, y, r) {
    g2.fillStyle = "rgba(0,0,0,.25)";
    g2.beginPath();
    g2.ellipse(x + 4, y + r * 0.5, r, r * 0.45, 0, 0, 7);
    g2.fill();
    const lg = g2.createLinearGradient(x, y - r, x, y + r);
    lg.addColorStop(0, "#b9b7ae");
    lg.addColorStop(1, "#6d6a62");
    g2.fillStyle = lg;
    g2.beginPath();
    g2.moveTo(x - r, y + r * 0.3);
    g2.lineTo(x - r * 0.6, y - r * 0.6);
    g2.lineTo(x + r * 0.2, y - r * 0.8);
    g2.lineTo(x + r, y - r * 0.1);
    g2.lineTo(x + r * 0.8, y + r * 0.5);
    g2.closePath();
    g2.fill();
  }
  function drawMapBg(map, w = W, h = H) {
    const sc = drawSceneryBg(map, w, h);
    if (sc) return sc;
    const key = map.id + w;
    if (bgCache.has(key)) return bgCache.get(key);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g2 = c.getContext("2d");
    g2.scale(w / W, h / H);
    const R2 = rnd2(map.id.length * 977 + 13);
    const th = map.theme;
    if (th === "harbor" || th === "obsidian" || th === "atoll" || th === "frost" || th === "astral") {
      drawThemed(g2, map, R2);
      light14(g2, map);
      bgCache.set(key, c);
      return c;
    }
    const base = th === "citadel" ? ["#8d8676", "#7b7465"] : th === "pond" ? ["#4f9a3c", "#3f8431"] : ["#6dbb45", "#58a63a"];
    const lg = g2.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, base[0]);
    lg.addColorStop(1, base[1]);
    g2.fillStyle = lg;
    g2.fillRect(0, 0, W, H);
    const tex = IMG[th === "citadel" ? "g_cloister" : th === "pond" ? "g_fen" : null];
    if (tex) {
      g2.globalAlpha = th === "citadel" ? 0.55 : 0.22;
      g2.fillStyle = g2.createPattern(tex, "repeat");
      g2.fillRect(0, 0, W, H);
      g2.globalAlpha = 1;
    }
    if (th === "citadel") {
      g2.strokeStyle = "rgba(0,0,0,.12)";
      g2.lineWidth = 1;
      for (let x = 0; x < W; x += 48) {
        g2.beginPath();
        g2.moveTo(x, 0);
        g2.lineTo(x, H);
        g2.stroke();
      }
      for (let y = 0; y < H; y += 48) {
        g2.beginPath();
        g2.moveTo(0, y);
        g2.lineTo(W, y);
        g2.stroke();
      }
    } else for (let i = 0; i < 1400; i++) {
      g2.fillStyle = R2() < 0.5 ? "rgba(255,255,160,.08)" : "rgba(0,40,0,.1)";
      const x = R2() * W, y = R2() * H;
      g2.fillRect(x, y, 2, 5);
    }
    if (th === "meadow") for (let i = 0; i < 90; i++) {
      g2.fillStyle = ["#fff7d6", "#ffd84a", "#ff9ec7", "#c9b6ff"][i % 4];
      g2.beginPath();
      g2.arc(R2() * W, R2() * H, 2.2, 0, 7);
      g2.fill();
    }
    for (const o of map.obstacles) if (o.k === "water") {
      const [x, y, r] = o.c;
      const wg = g2.createRadialGradient(x, y, r * 0.2, x, y, r);
      wg.addColorStop(0, "#5fc6f0");
      wg.addColorStop(1, "#2477b8");
      g2.fillStyle = "#c9b47e";
      g2.beginPath();
      g2.arc(x, y, r + 7, 0, 7);
      g2.fill();
      g2.fillStyle = wg;
      g2.beginPath();
      g2.arc(x, y, r, 0, 7);
      g2.fill();
    }
    for (const o of map.obstacles) if (o.k === "water") {
      const [x, y, r] = o.c;
      g2.fillStyle = "#3fa34a";
      for (let i = 0; i < 3; i++) {
        const a = R2() * 6.28, d = R2() * r * 0.6;
        g2.beginPath();
        g2.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 7, 0.4, 6);
        g2.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        g2.fill();
      }
    }
    const tw = map.trackW;
    const ptex = IMG[th === "citadel" ? "g_strand" : "g_quarry"];
    for (const p of map.built) {
      stroke2(g2, p.points, tw + 12, th === "citadel" ? "#4a443a" : "#7a5a32");
    }
    for (const p of map.built) {
      stroke2(g2, p.points, tw, th === "citadel" ? "#b8ad95" : "#d8b97a");
    }
    if (ptex) for (const p of map.built) {
      g2.save();
      g2.globalAlpha = 0.35;
      g2.strokeStyle = g2.createPattern(ptex, "repeat");
      g2.lineWidth = tw;
      g2.lineJoin = g2.lineCap = "round";
      line2(g2, p.points);
      g2.stroke();
      g2.restore();
    }
    for (const p of map.built) {
      g2.save();
      g2.setLineDash([2, 18]);
      stroke2(g2, p.points, 3, "rgba(255,255,255,.18)");
      g2.restore();
    }
    for (const o of map.obstacles) {
      if (o.k === "tree") tree(g2, o.c[0], o.c[1], o.c[2]);
      else if (o.k === "rock") rock(g2, o.c[0], o.c[1], o.c[2]);
      else if (o.k === "well") {
        g2.fillStyle = "#5a554b";
        g2.beginPath();
        g2.arc(o.c[0], o.c[1], o.c[2], 0, 7);
        g2.fill();
        g2.fillStyle = "#245f8a";
        g2.beginPath();
        g2.arc(o.c[0], o.c[1], o.c[2] * 0.62, 0, 7);
        g2.fill();
      } else if (o.k === "tower") {
        const [x, y, r] = o.c;
        g2.fillStyle = "rgba(0,0,0,.3)";
        g2.beginPath();
        g2.arc(x + 6, y + 8, r, 0, 7);
        g2.fill();
        g2.fillStyle = "#6b6457";
        g2.beginPath();
        g2.arc(x, y, r, 0, 7);
        g2.fill();
        g2.fillStyle = "#857d6e";
        g2.beginPath();
        g2.arc(x, y, r * 0.75, 0, 7);
        g2.fill();
        g2.fillStyle = "#007440";
        g2.fillRect(x - 3, y - r * 1.2, 6, r * 0.9);
      } else if (o.r) {
        const [x, y, w2, h2] = o.r;
        g2.fillStyle = "rgba(0,0,0,.3)";
        g2.fillRect(x + 6, y + 6, w2, h2);
        g2.fillStyle = "#6b6457";
        g2.fillRect(x, y, w2, h2);
        g2.fillStyle = "#7f7768";
        for (let i = x; i < x + w2; i += 22) g2.fillRect(i, y - 6, 13, 8);
        if (o.k === "keep") {
          g2.fillStyle = "#585246";
          g2.fillRect(x + 20, y + 20, w2 - 40, h2 - 40);
          g2.fillStyle = "#ffcc55";
          g2.fillRect(x + w2 / 2 - 6, y + h2 / 2 - 10, 12, 20);
        }
      }
    }
    if (th === "meadow") for (let i = 0; i < 26; i++) {
      const x = R2() * W, y = R2() * H;
      if (map.built.every((p) => nearPath(p, x, y) > 70)) tree(g2, x, y, 14 + R2() * 10);
    }
    for (const p of map.built) {
      arrow2(g2, p, 30, "#ffffff");
      arrow2(g2, p, p.length - 40, "#ffdd55");
    }
    light14(g2, map);
    const out2 = c;
    bgCache.set(key, out2);
    return out2;
  }
  function nearPath(p, x, y) {
    let m = 1e9;
    for (const q of p.points) {
      const d = Math.hypot(q[0] - x, q[1] - y);
      if (d < m) m = d;
    }
    return m;
  }
  function arrow2(g2, p, d, col) {
    const [x, y, a] = posAt(p, Math.max(0, Math.min(p.length, d)));
    const cx = Math.max(24, Math.min(W - 24, x)), cy = Math.max(24, Math.min(H - 24, y));
    g2.save();
    g2.translate(cx, cy);
    g2.rotate(a);
    g2.fillStyle = col;
    g2.strokeStyle = "rgba(0,0,0,.5)";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(14, 0);
    g2.lineTo(-8, -11);
    g2.lineTo(-3, 0);
    g2.lineTo(-8, 11);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.restore();
  }
  function line2(g2, pts) {
    g2.beginPath();
    g2.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) g2.lineTo(p[0], p[1]);
  }
  function stroke2(g2, pts, w, col) {
    g2.strokeStyle = col;
    g2.lineWidth = w;
    g2.lineJoin = "round";
    g2.lineCap = "round";
    line2(g2, pts);
    g2.stroke();
  }
  var PATHCOL = ["#ffd23a", "#4fd1ff", "#ff6b9a"];
  var THEME = { glaive: ["#ffd23a", "#fff3b0"], flame: ["#ff7a1a", "#ffd27a"], spark: ["#7fe3ff", "#ffffff"], blast: ["#ff5a3a", "#ffc070"], frost: ["#9fe8ff", "#ffffff"], rune: ["#c58cff", "#fff0ff"], coin: ["#ffd23a", "#fff6c0"], brew: ["#7dff5a", "#e0ffd0"], shadow: ["#8a6bff", "#e0d8ff"] };
  function orbiter(g2, kind, col, x, y, a, t) {
    g2.save();
    g2.translate(x, y);
    if (kind === "glaive" || kind === "shadow") {
      g2.rotate(t * 8 + a);
      g2.fillStyle = col;
      g2.beginPath();
      for (let i = 0; i < 4; i++) {
        const r = i % 2 ? 2 : 6;
        g2.lineTo(Math.cos(i * 1.571) * r, Math.sin(i * 1.571) * r);
        g2.lineTo(Math.cos(i * 1.571 + 0.785) * 2, Math.sin(i * 1.571 + 0.785) * 2);
      }
      g2.fill();
    } else if (kind === "flame" || kind === "blast") {
      const s = 4 + Math.sin(t * 12 + a) * 1.5;
      g2.fillStyle = col;
      g2.beginPath();
      g2.moveTo(0, -s * 1.8);
      g2.quadraticCurveTo(s, 0, 0, s);
      g2.quadraticCurveTo(-s, 0, 0, -s * 1.8);
      g2.fill();
      g2.fillStyle = "#fff2b0";
      g2.beginPath();
      g2.arc(0, 0, s * 0.35, 0, 7);
      g2.fill();
    } else if (kind === "frost") {
      g2.rotate(a);
      g2.fillStyle = "#e8fbff";
      g2.strokeStyle = col;
      g2.lineWidth = 1;
      g2.beginPath();
      g2.moveTo(0, -6);
      g2.lineTo(3, 0);
      g2.lineTo(0, 6);
      g2.lineTo(-3, 0);
      g2.closePath();
      g2.fill();
      g2.stroke();
    } else if (kind === "coin") {
      g2.scale(Math.abs(Math.cos(t * 4 + a)), 1);
      g2.fillStyle = "#ffd23a";
      g2.strokeStyle = "#9a6a00";
      g2.lineWidth = 1.2;
      g2.beginPath();
      g2.arc(0, 0, 4.5, 0, 7);
      g2.fill();
      g2.stroke();
    } else if (kind === "brew") {
      g2.fillStyle = col;
      g2.globalAlpha *= 0.85;
      g2.beginPath();
      g2.arc(0, 0, 3 + Math.sin(t * 5 + a), 0, 7);
      g2.fill();
      g2.strokeStyle = "#fff";
      g2.lineWidth = 0.8;
      g2.stroke();
    } else {
      g2.rotate(t * 2 + a);
      g2.strokeStyle = col;
      g2.lineWidth = 1.5;
      g2.strokeRect(-3.5, -3.5, 7, 7);
      g2.fillStyle = col;
      g2.fillRect(-1.2, -1.2, 2.4, 2.4);
    }
    g2.restore();
  }
  function attackAnim(g2, t, th, scale) {
    const k = t.anim, a = t.ang || 0, fx = t.def.fx, proj = t.eff && t.eff.proj, hy = -30 * scale;
    g2.save();
    g2.globalCompositeOperation = "lighter";
    if (fx === "slash" || fx === "glaive" || proj === "blade") {
      const sw = (1 - k) * 2.2, r = 30 * scale;
      g2.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        g2.globalAlpha = k * (0.7 - i * 0.2);
        g2.strokeStyle = i ? th[0] : "#ffffff";
        g2.lineWidth = 5 - i * 1.3;
        g2.beginPath();
        g2.arc(0, hy + 8, r + i * 4, a - 1.1 + sw * 0.4, a - 1.1 + sw * 0.4 + 1.4 * k + 0.3);
        g2.stroke();
      }
    } else if (fx === "rune" || fx === "frost" || fx === "spark" || fx === "flame" || fx === "shadow" || fx === "brew") {
      const rg = g2.createRadialGradient(Math.cos(a) * 14, hy + Math.sin(a) * 8, 1, Math.cos(a) * 14, hy + Math.sin(a) * 8, 18 * k + 4);
      rg.addColorStop(0, "#ffffff");
      rg.addColorStop(0.35, th[0]);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      g2.globalAlpha = k;
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(Math.cos(a) * 14, hy + Math.sin(a) * 8, 18 * k + 4, 0, 7);
      g2.fill();
    } else {
      g2.globalAlpha = k * 0.9;
      g2.fillStyle = th[1] || "#fff";
      g2.beginPath();
      g2.arc(Math.cos(a) * 16, hy + 6 + Math.sin(a) * 9, 3 + 4 * k, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function drawTower(g2, t, sel, time, alpha2 = 1) {
    const img = IMG[t.def.sprite];
    const maxT = Math.max(...t.tiers), mp = t.tiers.indexOf(maxT);
    const th = THEME[t.def.fx] || THEME.glaive;
    const pc = PATHCOL[mp];
    const scale = 1 + (maxT >= 5 ? 0.16 : maxT >= 4 ? 0.1 : maxT >= 3 ? 0.05 : 0) + (t.def.hero ? 0.08 + (t.lvl || 1) * 4e-3 : 0);
    const f = t.def.foot;
    g2.save();
    g2.globalAlpha = alpha2;
    g2.translate(t.x - (t.anim || 0) * 2.2 * (t.face || 1), t.y + (alpha2 === 1 ? Math.sin(time * 2.2 + (t.id || 0)) * 0.7 : 0));
    if (maxT >= 5) {
      const rg = g2.createRadialGradient(0, -10, 4, 0, -10, f * 3.2);
      rg.addColorStop(0, th[0] + "aa");
      rg.addColorStop(1, th[0] + "00");
      g2.fillStyle = rg;
      g2.globalAlpha = alpha2 * (0.55 + 0.25 * Math.sin(time * 3));
      g2.beginPath();
      g2.arc(0, -10, f * 3.2, 0, 7);
      g2.fill();
      g2.globalAlpha = alpha2;
    }
    g2.fillStyle = "rgba(0,0,0,.28)";
    g2.beginPath();
    g2.ellipse(0, 6, f * 0.95, f * 0.45, 0, 0, 7);
    g2.fill();
    pedestal14(g2, t, f, maxT, pc, time, alpha2);
    if (COS.gold && maxT >= 4) {
      const gg = g2.createLinearGradient(-f, 0, f, 0);
      gg.addColorStop(0, "#8a5a00");
      gg.addColorStop(0.5, "#fff0a0");
      gg.addColorStop(1, "#8a5a00");
      g2.strokeStyle = gg;
      g2.lineWidth = 4;
      g2.beginPath();
      g2.ellipse(0, 8, f + 10, f * 0.5 + 6, 0, 0, 7);
      g2.stroke();
      g2.fillStyle = "#ffd23a";
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785 + time * 0.5;
        g2.beginPath();
        g2.arc(Math.cos(a) * (f + 10), 8 + Math.sin(a) * (f * 0.5 + 6), 2.2, 0, 7);
        g2.fill();
      }
      COS.drawn++;
    }
    if (t.def.hero) {
      g2.strokeStyle = "#c58cff";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.ellipse(0, 6, f + 2, f * 0.48, 0, 0, 7);
      g2.stroke();
      heroEvo(g2, t, f, time, alpha2);
    }
    const back = [], front = [];
    if (maxT >= 4) {
      const n = maxT >= 5 ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const a = time * 1.8 + i * 6.283 / n;
        const o = { x: Math.cos(a) * (f + 12), y: -16 + Math.sin(a) * (f * 0.45 + 6), a };
        (Math.sin(a) < 0 ? back : front).push(o);
      }
    }
    for (const o of back) orbiter(g2, t.def.fx, th[0], o.x, o.y, o.a, time);
    if (img) {
      const h = 60 * scale, w = h * img.width / img.height;
      const ka = t.anim || 0, ke = ka * ka * (3 - 2 * ka), rec = ke * 4.5, sq = 1 + 0.09 * Math.sin(ka * Math.PI * 1.4) * ka;
      g2.save();
      if (alpha2 === 1 && ka > 0 && t.ang !== void 0) g2.translate(-Math.cos(t.ang) * ke * 2.5, -Math.sin(t.ang) * ke * 1.5);
      g2.scale(t.face * (2 - sq), 1);
      g2.translate(-rec, 0);
      if (maxT >= 4 || t.transform && t.transform.until > (window.__pf && window.__pf.G ? window.__pf.G.time : 0)) {
        g2.shadowColor = t.transform ? "#7dff5a" : th[0];
        g2.shadowBlur = maxT >= 5 ? 16 : 9;
      }
      g2.imageSmoothingEnabled = false;
      g2.drawImage(img, -w / 2, 8 - h * sq, w, h * sq);
      g2.restore();
    }
    for (const o of front) orbiter(g2, t.def.fx, th[0], o.x, o.y, o.a, time);
    if (alpha2 === 1 && (t.anim || 0) > 0.12) attackAnim(g2, t, th, scale);
    if (maxT >= 5) {
      const y = -66 * scale - 4 + Math.sin(time * 3) * 2;
      g2.fillStyle = pc;
      g2.strokeStyle = "#2a1a00";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.moveTo(-8, y + 5);
      g2.lineTo(-8, y - 2);
      g2.lineTo(-4, y + 1);
      g2.lineTo(0, y - 5);
      g2.lineTo(4, y + 1);
      g2.lineTo(8, y - 2);
      g2.lineTo(8, y + 5);
      g2.closePath();
      g2.fill();
      g2.stroke();
    }
    if (t.brew && window.__pf && window.__pf.G && t.brew.until > window.__pf.G.time) {
      for (let i = 0; i < 3; i++) {
        const yy = -((time * 30 + i * 18) % 54);
        g2.fillStyle = "rgba(125,255,90," + (1 + yy / 54) + ")";
        g2.beginPath();
        g2.arc(Math.sin(time * 3 + i * 2) * 10, yy - 10, 2.5, 0, 7);
        g2.fill();
      }
    }
    g2.restore();
  }
  function bodyXf(g2, b, d) {
    const mo = motion(b);
    g2.translate(mo[0], mo[1]);
    if (d.moab) g2.rotate(b.ang + mo[2]);
    else {
      g2.rotate(mo[2]);
      if (b.ang !== void 0 && Math.cos(b.ang) < -0.2) g2.scale(-1, 1);
    }
  }
  function drawBloon(g2, b) {
    const ip = lerpPos(b), fl = bloonFeel(b), ox = b.x, oy = b.y;
    if (ip) {
      b.x = ip[0];
      b.y = ip[1];
    }
    const d = BT[b.type], boss = b.type === "boss";
    g2.save();
    if (!boss && fl > 0) {
      g2.translate(b.x, b.y);
      g2.scale(1 + 0.12 * fl, 1 - 0.1 * fl);
      g2.translate(-b.x, -b.y);
    }
    drawBloon0(g2, b);
    if (fl > 0 && !boss && d) {
      const s = sprite(b.type, b.camo, b.regrow, b.fort);
      g2.translate(b.x, b.y);
      bodyXf(g2, b, d);
      g2.globalCompositeOperation = "lighter";
      g2.globalAlpha = fl * 0.75;
      g2.drawImage(whiteOf(s.c), -s.S / 2, -s.S / 2, s.S, s.S);
    }
    g2.restore();
    b.x = ox;
    b.y = oy;
  }
  function drawBloon0(g2, b) {
    if (b.type === "boss") {
      drawBoss(g2, b);
      bossDmg14(g2, b);
      return;
    }
    const d = BT[b.type];
    const s = sprite(b.type, b.camo, b.regrow, b.fort);
    g2.save();
    g2.translate(b.x, b.y);
    bodyXf(g2, b, d);
    if (b.frozen > 0) g2.filter = "none";
    if (d.moab) thruster14(g2, d, b);
    g2.drawImage(s.c, -s.S / 2, -s.S / 2, s.S, s.S);
    if (COS.royal && d.moab) {
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.ellipse(0, 0, (d.len || 80) * 0.42, d.r * 0.55, 0, 0, 7);
      g2.stroke();
      g2.fillStyle = "#ffd23a";
      g2.strokeStyle = "#5a3a00";
      g2.lineWidth = 1.5;
      const cy = -d.r * 0.2;
      g2.beginPath();
      g2.moveTo(-9, cy + 6);
      g2.lineTo(-9, cy - 2);
      g2.lineTo(-4, cy + 2);
      g2.lineTo(0, cy - 6);
      g2.lineTo(4, cy + 2);
      g2.lineTo(9, cy - 2);
      g2.lineTo(9, cy + 6);
      g2.closePath();
      g2.fill();
      g2.stroke();
      COS.drawn++;
    }
    if (d.moab) dmg14(g2, d, b);
    if (b.type === "ceramic" && b.hp < b.maxhp) {
      const k = 1 - b.hp / b.maxhp;
      g2.strokeStyle = "rgba(40,15,0,.8)";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.moveTo(-6, -10);
      g2.lineTo(-1, -2);
      g2.lineTo(-5, 4);
      if (k > 0.4) {
        g2.moveTo(5, -9);
        g2.lineTo(2, 0);
        g2.lineTo(7, 6);
      }
      if (k > 0.7) {
        g2.moveTo(-2, 6);
        g2.lineTo(3, 12);
      }
      g2.stroke();
    }
    if (b.frozen > 0) {
      g2.fillStyle = "rgba(190,240,255,.55)";
      g2.strokeStyle = "#e8fbff";
      g2.lineWidth = 1.5;
      g2.beginPath();
      const r = d.r + 4;
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        g2.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g2.closePath();
      g2.fill();
      g2.stroke();
    }
    if (b.stun > 0) {
      g2.fillStyle = "#ffe066";
      for (let i = 0; i < 3; i++) {
        const a = performance.now() / 200 + i * 2.1;
        g2.beginPath();
        g2.arc(Math.cos(a) * d.r * 0.7, -d.r - 4 + Math.sin(a) * 3, 2.2, 0, 7);
        g2.fill();
      }
    }
    if (b.sticky) {
      g2.fillStyle = "#222";
      g2.beginPath();
      g2.arc(0, -d.r * 0.5, 7, 0, 7);
      g2.fill();
      g2.fillStyle = Math.sin(performance.now() / 60) > 0 ? "#ff3030" : "#ffd23a";
      g2.beginPath();
      g2.arc(0, -d.r * 0.5, 2.5, 0, 7);
      g2.fill();
    }
    if (b.gold) {
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.arc(0, 0, d.r * 0.95, 0, 7);
      g2.stroke();
    }
    if (b.burnT > 0) {
      g2.fillStyle = b.burnSrc && b.burnSrc.burnCol === "acid" ? "rgba(120,255,80,.7)" : "rgba(255,120,30,.7)";
      g2.beginPath();
      g2.arc(0, -d.r * 0.6, d.r * 0.35 + Math.random() * 2, 0, 7);
      g2.fill();
    }
    g2.restore();
    if (d.moab) {
      const w = d.len * 0.7;
      g2.fillStyle = "rgba(0,0,0,.6)";
      g2.fillRect(b.x - w / 2, b.y - d.r - 14, w, 5);
      g2.fillStyle = "#ff4d4d";
      g2.fillRect(b.x - w / 2, b.y - d.r - 14, w * b.hp / b.maxhp, 5);
    }
  }
  var TRAIL = { glob: "#9be05a", thorn: "#9bd06a", tornado: "#e6eef6", vdart: "#b48aff", laser: "#ff4d6d", plasma: "#7df1ff", sunbeam: "#ffe27a", jav: "#fff3b0", bolt: "#d8e0ea", arc: "#9fefff", bomb: "#ffb02e", mini: "#ffb02e", missile: "#ffcf70", orb: "#d79cff", spirit: "#9dffb0", fireball: "#ff8a1e", flame: "#ff8a1e", ice: "#cff3ff", bullet: "#ffe48a", potion: "#7dff5a", shuriken: "#b9a8ff", flash: "#ffffff", shard: "#dff8ff", blade: "#ffffff" };
  function drawProj(g2, p) {
    const tc = TRAIL[p.kind] || "#fff", tl = p.kind === "blade" ? 0.02 : 0.045 + (p.tier >= 3 ? 0.03 : 0);
    if (p.vx !== void 0) {
      const lg = g2.createLinearGradient(p.x - p.vx * tl, p.y - p.vy * tl, p.x, p.y);
      lg.addColorStop(0, tc + "00");
      lg.addColorStop(1, tc + (p.tier >= 3 ? "dd" : "88"));
      g2.strokeStyle = lg;
      g2.lineWidth = (p.tier >= 4 ? 5 : p.tier >= 3 ? 3.5 : 2) * (p.size || 1);
      g2.lineCap = "round";
      g2.beginPath();
      g2.moveTo(p.x - p.vx * tl, p.y - p.vy * tl);
      g2.lineTo(p.x, p.y);
      g2.stroke();
    }
    if (p.tier >= 4) {
      g2.fillStyle = tc + "55";
      g2.beginPath();
      g2.arc(p.x, p.y, 9 * (p.size || 1), 0, 7);
      g2.fill();
    }
    g2.save();
    g2.translate(p.x, p.y);
    g2.rotate(p.ang || 0);
    const s = p.size || 1;
    switch (p.kind) {
      case "jav":
        g2.strokeStyle = "#6b4a2a";
        g2.lineWidth = 2.5 * s;
        g2.beginPath();
        g2.moveTo(-12 * s, 0);
        g2.lineTo(8 * s, 0);
        g2.stroke();
        g2.fillStyle = p.crit ? "#ff5a3a" : "#d9dde3";
        g2.beginPath();
        g2.moveTo(14 * s, 0);
        g2.lineTo(7 * s, -3.5 * s);
        g2.lineTo(7 * s, 3.5 * s);
        g2.fill();
        break;
      case "blade":
        g2.rotate(performance.now() / 40);
        g2.fillStyle = "#e8edf3";
        g2.strokeStyle = "#59606b";
        g2.lineWidth = 1;
        for (let i = 0; i < 2; i++) {
          g2.rotate(Math.PI);
          g2.beginPath();
          g2.moveTo(0, 0);
          g2.lineTo(9, -2);
          g2.lineTo(0, 3);
          g2.fill();
          g2.stroke();
        }
        break;
      case "bolt":
      case "shard":
        g2.strokeStyle = p.kind === "shard" ? "#cfefff" : "#3b2a1a";
        g2.lineWidth = 2;
        g2.beginPath();
        g2.moveTo(-9, 0);
        g2.lineTo(7, 0);
        g2.stroke();
        g2.fillStyle = "#c9d0d8";
        g2.beginPath();
        g2.moveTo(10, 0);
        g2.lineTo(5, -3);
        g2.lineTo(5, 3);
        g2.fill();
        break;
      case "arc":
        g2.strokeStyle = "#bff3ff";
        g2.lineWidth = 2;
        g2.shadowColor = "#6fe0ff";
        g2.shadowBlur = 10;
        g2.beginPath();
        g2.moveTo(-10, 0);
        for (let i = -6; i <= 10; i += 4) g2.lineTo(i, (Math.random() - 0.5) * 7);
        g2.stroke();
        break;
      case "bomb":
      case "mini":
        g2.fillStyle = "#222";
        g2.beginPath();
        g2.arc(0, 0, (p.kind === "mini" ? 4 : 7) * s, 0, 7);
        g2.fill();
        g2.fillStyle = "#ffb02e";
        g2.beginPath();
        g2.arc(-3, -3, 2, 0, 7);
        g2.fill();
        break;
      case "missile":
        g2.fillStyle = "#ddd";
        g2.fillRect(-9, -3, 16, 6);
        g2.fillStyle = "#d33";
        g2.beginPath();
        g2.moveTo(11, 0);
        g2.lineTo(7, -3);
        g2.lineTo(7, 3);
        g2.fill();
        g2.fillStyle = "#ffb02e";
        g2.beginPath();
        g2.arc(-11, 0, 3 + Math.random() * 2, 0, 7);
        g2.fill();
        break;
      case "orb":
      case "spirit": {
        const c = p.kind === "spirit" ? "#9dffb0" : "#c070ff";
        const rg = g2.createRadialGradient(0, 0, 1, 0, 0, 9);
        rg.addColorStop(0, "#fff");
        rg.addColorStop(0.4, c);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(0, 0, 9, 0, 7);
        g2.fill();
        break;
      }
      case "fireball":
      case "flame": {
        const rg = g2.createRadialGradient(0, 0, 1, 0, 0, p.kind === "flame" ? 10 : 12);
        rg.addColorStop(0, "#fff6a0");
        rg.addColorStop(0.45, "#ff8a1e");
        rg.addColorStop(1, "rgba(255,40,0,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(0, 0, 12, 0, 7);
        g2.fill();
        break;
      }
      case "ice":
        g2.fillStyle = "#d8f6ff";
        g2.strokeStyle = "#6fc6e8";
        g2.beginPath();
        g2.moveTo(12, 0);
        g2.lineTo(-6, -5);
        g2.lineTo(-2, 0);
        g2.lineTo(-6, 5);
        g2.closePath();
        g2.fill();
        g2.stroke();
        break;
      case "potion":
        g2.rotate(performance.now() / 90);
        g2.fillStyle = "#7dff5a";
        g2.strokeStyle = "#1d4d14";
        g2.lineWidth = 1.5;
        g2.beginPath();
        g2.arc(0, 2, 6, 0, 7);
        g2.fill();
        g2.stroke();
        g2.fillStyle = "#c9b48a";
        g2.fillRect(-2, -8, 4, 5);
        g2.fillStyle = "#fff";
        g2.beginPath();
        g2.arc(-2, 0, 1.6, 0, 7);
        g2.fill();
        break;
      case "shuriken":
        g2.rotate(performance.now() / 30);
        g2.fillStyle = p.tier >= 5 ? "#ffd23a" : "#cfd6e0";
        g2.strokeStyle = "#2b2f3a";
        g2.lineWidth = 1;
        g2.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? 2.2 : 8;
          g2.lineTo(Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r);
        }
        g2.closePath();
        g2.fill();
        g2.stroke();
        break;
      case "flash":
        g2.fillStyle = "#333";
        g2.beginPath();
        g2.arc(0, 0, 6, 0, 7);
        g2.fill();
        g2.fillStyle = "#fff";
        g2.beginPath();
        g2.arc(0, 0, 2.5 + Math.random() * 2, 0, 7);
        g2.fill();
        break;
      case "vdart":
        g2.fillStyle = "#c9a8ff";
        g2.fillRect(-6, -1.5, 12, 3);
        break;
      case "laser":
        g2.fillStyle = "#ff4d6d";
        g2.fillRect(-10, -1.8, 20, 3.6);
        g2.fillStyle = "#fff";
        g2.fillRect(-8, -0.6, 16, 1.2);
        break;
      case "plasma": {
        const rg = g2.createRadialGradient(0, 0, 1, 0, 0, 8);
        rg.addColorStop(0, "#fff");
        rg.addColorStop(0.4, "#7df1ff");
        rg.addColorStop(1, "rgba(0,120,255,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.ellipse(0, 0, 11, 6, 0, 0, 7);
        g2.fill();
        break;
      }
      case "sunbeam": {
        g2.fillStyle = "rgba(255,200,60,.55)";
        g2.fillRect(-16 * s, -4 * s, 30 * s, 8 * s);
        g2.fillStyle = "#fff6c0";
        g2.fillRect(-14 * s, -1.6 * s, 28 * s, 3.2 * s);
        break;
      }
      case "glob": {
        g2.fillStyle = "#8fd14f";
        g2.strokeStyle = "#3d6b1c";
        g2.lineWidth = 1.5;
        g2.beginPath();
        g2.ellipse(0, 0, 6 * s, 4.5 * s, 0, 0, 7);
        g2.fill();
        g2.stroke();
        g2.fillStyle = "rgba(255,255,255,.5)";
        g2.beginPath();
        g2.arc(-2 * s, -1.5 * s, 1.5 * s, 0, 7);
        g2.fill();
        break;
      }
      case "thorn":
        g2.fillStyle = "#6a9a2a";
        g2.strokeStyle = "#24400f";
        g2.lineWidth = 1;
        g2.beginPath();
        g2.moveTo(7 * s, 0);
        g2.lineTo(-5 * s, -2.5 * s);
        g2.lineTo(-5 * s, 2.5 * s);
        g2.closePath();
        g2.fill();
        g2.stroke();
        break;
      case "tornado": {
        g2.rotate(-p.ang);
        const tt = performance.now() / 70;
        for (let i = 0; i < 5; i++) {
          g2.strokeStyle = "rgba(225,235,245," + (0.8 - i * 0.12) + ")";
          g2.lineWidth = 2.4;
          g2.beginPath();
          g2.ellipse(Math.sin(tt + i) * 2 * s, (-12 + i * 6) * s, (15 - i * 2.4) * s, (4.2 - i * 0.45) * s, 0, tt + i, tt + i + 4.6);
          g2.stroke();
        }
        break;
      }
      case "bullet":
        g2.fillStyle = "#ffe48a";
        g2.fillRect(-6, -1.5, 12, 3);
        break;
      default:
        g2.fillStyle = "#fff";
        g2.beginPath();
        g2.arc(0, 0, 3, 0, 7);
        g2.fill();
    }
    g2.restore();
  }
  function drawFx(g2, f) {
    if ((f.k === "pop" || f.k === "pop2") && f.pf) return;
    if (f.k === "crate") return drawCrate(g2, f);
    if (f.k === "beam2") return drawBeam2(g2, f);
    if (f.k === "pop2" || f.k === "muzzle" || f.k === "crit") return fx14(g2, f);
    const k = f.life / f.max;
    if (f.k === "pop" && COS.neon) {
      const kk = f.life / f.max, rr = f.r * (2.2 - kk * 1.2);
      g2.save();
      g2.globalAlpha = kk;
      g2.lineWidth = 2.5;
      ["#22f0ff", "#ff3ad8", "#ffd23a"].forEach((c, i) => {
        g2.strokeStyle = c;
        g2.beginPath();
        g2.arc(f.x, f.y, rr * (0.6 + i * 0.25), 0, 7);
        g2.stroke();
      });
      g2.restore();
      COS.drawn++;
    }
    if (f.k === "pop") {
      g2.strokeStyle = "#fff";
      g2.lineWidth = 2;
      const r = f.r * (1.6 - k * 0.8);
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        g2.beginPath();
        g2.moveTo(f.x + Math.cos(a) * r * 0.5, f.y + Math.sin(a) * r * 0.5);
        g2.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r);
        g2.stroke();
      }
      g2.fillStyle = f.col;
      g2.globalAlpha = k;
      g2.beginPath();
      g2.arc(f.x, f.y, f.r * 0.5 * k, 0, 7);
      g2.fill();
      g2.globalAlpha = 1;
    } else if (f.k === "boom") {
      const r = f.r * (1.2 - k * 0.6);
      const rg = g2.createRadialGradient(f.x, f.y, 1, f.x, f.y, r);
      rg.addColorStop(0, f.col || "rgba(255,250,200," + k + ")");
      rg.addColorStop(0.5, f.col ? "rgba(160,230,255," + k * 0.6 + ")" : "rgba(255,140,40," + k * 0.8 + ")");
      rg.addColorStop(1, "rgba(120,40,0,0)");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(f.x, f.y, r, 0, 7);
      g2.fill();
    } else if (f.k === "dash") {
      g2.save();
      g2.globalAlpha = k;
      g2.strokeStyle = "#ff9af0";
      g2.shadowColor = "#ff5ce1";
      g2.shadowBlur = 16;
      g2.lineCap = "round";
      g2.lineWidth = 12 * k + 2;
      g2.beginPath();
      g2.moveTo(f.x, f.y);
      g2.lineTo(f.x2, f.y2);
      g2.stroke();
      g2.strokeStyle = "#ffffff";
      g2.lineWidth = 3 * k + 1;
      g2.stroke();
      g2.restore();
    } else if (f.k === "portal") {
      g2.save();
      g2.translate(f.x, f.y);
      g2.globalAlpha = Math.min(1, k * 2);
      const rg = g2.createRadialGradient(0, 0, 4, 0, 0, 70);
      rg.addColorStop(0, "rgba(10,0,20,.95)");
      rg.addColorStop(0.6, "rgba(120,50,200,.6)");
      rg.addColorStop(1, "rgba(200,140,255,0)");
      g2.fillStyle = rg;
      g2.scale(1, 0.55);
      g2.beginPath();
      g2.arc(0, 0, 70, 0, 7);
      g2.fill();
      g2.strokeStyle = "#d79cff";
      g2.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        g2.beginPath();
        g2.arc(0, 0, 30 + i * 14, f.life * 4 + i, f.life * 4 + i + 3.6);
        g2.stroke();
      }
      g2.restore();
    } else if (f.k === "nova") {
      g2.strokeStyle = f.col;
      g2.globalAlpha = k;
      g2.lineWidth = 6 * k + 1;
      g2.beginPath();
      g2.arc(f.x, f.y, f.r * (1 - k * 0.7), 0, 7);
      g2.stroke();
      g2.globalAlpha = 1;
    } else if (f.k === "ring") {
      g2.strokeStyle = f.col;
      g2.globalAlpha = k;
      g2.lineWidth = 4;
      g2.beginPath();
      g2.arc(f.x, f.y, f.r + (f.R - f.r) * (1 - k), 0, 7);
      g2.stroke();
      g2.globalAlpha = 1;
    } else if (f.k === "spark") {
      const t = 1 - k;
      g2.fillStyle = f.col;
      g2.globalAlpha = k;
      g2.beginPath();
      g2.arc(f.x + f.vx * t * 0.5, f.y + f.vy * t * 0.5 + 120 * t * t, 2.5, 0, 7);
      g2.fill();
      g2.globalAlpha = 1;
    } else if (f.k === "hit") {
      g2.strokeStyle = f.col;
      g2.globalAlpha = k;
      g2.lineWidth = 2;
      const r = 4 + (1 - k) * 10;
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.4;
        g2.beginPath();
        g2.moveTo(f.x + Math.cos(a) * r * 0.4, f.y + Math.sin(a) * r * 0.4);
        g2.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r);
        g2.stroke();
      }
      g2.globalAlpha = 1;
    } else if (f.k === "brewfly") {
      const t = 1 - k, x = f.x + (f.x2 - f.x) * t, y = f.y + (f.y2 - f.y) * t - Math.sin(t * Math.PI) * 50;
      g2.fillStyle = "#7dff5a";
      g2.strokeStyle = "#1d4d14";
      g2.beginPath();
      g2.arc(x, y, 6, 0, 7);
      g2.fill();
      g2.stroke();
    } else if (f.k === "coinfly") {
      const t = 1 - k, x = f.x + (150 - f.x) * t, y = f.y + (20 - f.y) * t;
      g2.fillStyle = "#ffd23a";
      g2.strokeStyle = "#9a6a00";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.arc(x, y, 8 * k + 3, 0, 7);
      g2.fill();
      g2.stroke();
    } else if (f.k === "callout") {
      const y = f.y - (1 - k) * 26;
      g2.globalAlpha = Math.min(1, k * 3);
      g2.font = "900 18px system-ui, sans-serif";
      g2.textAlign = "center";
      g2.lineWidth = 5;
      g2.strokeStyle = "#111";
      g2.fillStyle = f.col;
      g2.strokeText(f.txt, f.x, y);
      g2.fillText(f.txt, f.x, y);
      g2.globalAlpha = 1;
    } else if (f.k === "hole") {
      const r = 34 * Math.sin(k * Math.PI);
      const rg = g2.createRadialGradient(f.x, f.y, 1, f.x, f.y, r + 1);
      rg.addColorStop(0, "#000");
      rg.addColorStop(0.6, "rgba(60,20,110,.9)");
      rg.addColorStop(1, "rgba(160,90,255,0)");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(f.x, f.y, r + 1, 0, 7);
      g2.fill();
      g2.strokeStyle = "rgba(200,160,255," + k + ")";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.arc(f.x, f.y, r * 0.8, k * 9, k * 9 + 4);
      g2.stroke();
    } else if (f.k === "bolt") {
      g2.save();
      g2.strokeStyle = "#e6f6ff";
      g2.shadowColor = "#7dc8ff";
      g2.shadowBlur = 10;
      g2.lineWidth = 2.5 * k + 0.5;
      g2.beginPath();
      g2.moveTo(f.x, f.y);
      for (let i = 1; i < 6; i++) {
        const u = i / 6;
        g2.lineTo(f.x + (f.x2 - f.x) * u + (Math.random() - 0.5) * 14, f.y + (f.y2 - f.y) * u + (Math.random() - 0.5) * 14);
      }
      g2.lineTo(f.x2, f.y2);
      g2.stroke();
      g2.restore();
    } else if (f.k === "vine") {
      g2.strokeStyle = "#5fbf3a";
      g2.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.256;
        g2.beginPath();
        g2.moveTo(f.x, f.y);
        g2.quadraticCurveTo(f.x + Math.cos(a + 1) * 14, f.y + Math.sin(a + 1) * 14, f.x + Math.cos(a) * 26 * (1 - k * 0.5), f.y + Math.sin(a) * 26 * (1 - k * 0.5));
        g2.stroke();
      }
    } else if (f.k === "meteor") {
      if (k > 0.55) {
        const u = (k - 0.55) / 0.45;
        const mx = f.x - u * 90, my = f.y - u * 240;
        const tg = g2.createLinearGradient(mx, my, mx - 40, my - 100);
        tg.addColorStop(0, "rgba(255,200,80,.9)");
        tg.addColorStop(1, "rgba(255,80,0,0)");
        g2.strokeStyle = tg;
        g2.lineWidth = 9;
        g2.beginPath();
        g2.moveTo(mx, my);
        g2.lineTo(mx - 40, my - 100);
        g2.stroke();
        g2.fillStyle = "#ffe9a0";
        g2.beginPath();
        g2.arc(mx, my, 8, 0, 7);
        g2.fill();
      } else {
        const u = 1 - k / 0.55;
        const rg = g2.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * (0.4 + u * 0.7));
        rg.addColorStop(0, "rgba(255,240,170," + (1 - u) + ")");
        rg.addColorStop(0.5, "rgba(255,130,30," + 0.8 * (1 - u) + ")");
        rg.addColorStop(1, "rgba(255,60,0,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(f.x, f.y, f.r * (0.4 + u * 0.7), 0, 7);
        g2.fill();
      }
    } else if (f.k === "tracer") {
      g2.strokeStyle = "rgba(255,240,170," + k + ")";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.moveTo(f.x, f.y);
      g2.lineTo(f.x2, f.y2);
      g2.stroke();
    } else if (f.k === "rain") {
      g2.strokeStyle = "rgba(230,230,255," + k + ")";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.moveTo(f.x - 20 * k, f.y - 60 * k);
      g2.lineTo(f.x, f.y);
      g2.stroke();
    } else if (f.k === "text" || f.k === "coin") {
      const y = f.y - (1 - k) * 30;
      g2.globalAlpha = Math.min(1, k * 2);
      if (f.k === "coin") {
        g2.fillStyle = "#ffd23a";
        g2.strokeStyle = "#a3730d";
        g2.lineWidth = 2;
        g2.beginPath();
        g2.arc(f.x, y, 8, 0, 7);
        g2.fill();
        g2.stroke();
      }
      g2.font = "900 16px system-ui, sans-serif";
      g2.lineWidth = 4;
      g2.strokeStyle = "#2a1a00";
      g2.fillStyle = f.col || "#ffe066";
      const txt = f.txt || "+$" + f.val;
      g2.textAlign = "center";
      g2.strokeText(txt, f.x, y - 12);
      g2.fillText(txt, f.x, y - 12);
      g2.globalAlpha = 1;
    }
  }
  function drawOverlayFx(g2, f) {
    const k = f.life / f.max;
    if (f.k === "flash") {
      g2.fillStyle = f.col;
      g2.globalAlpha = k;
      g2.fillRect(0, 0, W, H);
      g2.globalAlpha = 1;
    }
    if (f.k === "banner") {
      g2.globalAlpha = Math.min(1, k * 3);
      g2.font = "900 38px system-ui, sans-serif";
      g2.textAlign = "center";
      g2.lineWidth = 8;
      g2.strokeStyle = "#123";
      g2.fillStyle = "#fff";
      g2.strokeText(f.txt, W / 2, 120);
      g2.fillText(f.txt, W / 2, 120);
      g2.globalAlpha = 1;
    }
  }
  function drawPhoenix(g2, p, time) {
    g2.save();
    g2.translate(p.x, p.y);
    g2.rotate(p.ang + Math.PI / 2);
    const rg = g2.createRadialGradient(0, 0, 2, 0, 0, 34);
    rg.addColorStop(0, "rgba(255,240,160,.95)");
    rg.addColorStop(0.5, "rgba(255,120,20,.6)");
    rg.addColorStop(1, "rgba(255,40,0,0)");
    g2.fillStyle = rg;
    g2.beginPath();
    g2.arc(0, 0, 34, 0, 7);
    g2.fill();
    const fl = Math.sin(time * 14) * 8;
    g2.fillStyle = "#ff7a1a";
    g2.beginPath();
    g2.moveTo(0, -16);
    g2.quadraticCurveTo(-30, -6 + fl, -36, 10);
    g2.quadraticCurveTo(-14, 2, 0, 12);
    g2.quadraticCurveTo(14, 2, 36, 10);
    g2.quadraticCurveTo(30, -6 + fl, 0, -16);
    g2.fill();
    g2.fillStyle = "#fff2a8";
    g2.beginPath();
    g2.ellipse(0, 0, 5, 12, 0, 0, 7);
    g2.fill();
    g2.restore();
  }
  function drawCoin(g2, c, time) {
    const y = c.y - Math.abs(Math.sin(time * 5 + c.x)) * 3;
    g2.fillStyle = "rgba(0,0,0,.25)";
    g2.beginPath();
    g2.ellipse(c.x, c.y + 8, 8, 3, 0, 0, 7);
    g2.fill();
    g2.save();
    g2.translate(c.x, y);
    g2.scale(0.6 + 0.4 * Math.abs(Math.cos(time * 3 + c.x)), 1);
    const big = c.val >= 70;
    g2.fillStyle = big ? "#ffcf3a" : "#ffd23a";
    g2.strokeStyle = "#9a6a00";
    g2.lineWidth = 2;
    if (big) {
      g2.beginPath();
      g2.moveTo(-11, 5);
      g2.lineTo(-7, -5);
      g2.lineTo(7, -5);
      g2.lineTo(11, 5);
      g2.closePath();
      g2.fill();
      g2.stroke();
    } else {
      g2.beginPath();
      g2.arc(0, 0, 9, 0, 7);
      g2.fill();
      g2.stroke();
      g2.fillStyle = "#fff6c0";
      g2.beginPath();
      g2.arc(-3, -3, 2.5, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function drawField(g2, f) {
    if (f.fk === "ctrap") {
      drawTrap(g2, f);
      return;
    }
    if (f.fk === "mfire") {
      drawFirePool(g2, f);
      return;
    }
    const k = Math.min(1, f.life / Math.min(1, f.max || 1));
    if (f.fk === "acid") {
      const rg = g2.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
      rg.addColorStop(0, "rgba(150,255,90," + 0.7 * k + ")");
      rg.addColorStop(1, "rgba(40,160,20,0)");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(f.x, f.y, f.r, 0, 7);
      g2.fill();
      for (let i = 0; i < 3; i++) {
        const a = performance.now() / 400 + i * 2;
        g2.strokeStyle = "rgba(220,255,200," + 0.6 * k + ")";
        g2.beginPath();
        g2.arc(f.x + Math.cos(a) * f.r * 0.5, f.y + Math.sin(a) * f.r * 0.4, 2.5, 0, 7);
        g2.stroke();
      }
    } else if (f.fk === "pile") {
      const n = Math.max(1, Math.min(9, Math.ceil(f.pierce / Math.max(1, f.maxp) * 9)));
      const tier = f.tier || 0;
      const col = tier >= 5 ? "#9fe8ff" : f.mine ? "#ff8a5a" : tier >= 3 ? "#ffd27a" : "#c9ccd4";
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + f.x * 0.1, r = i % 3 * 4;
        const x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r;
        g2.fillStyle = "rgba(0,0,0,.35)";
        g2.beginPath();
        g2.arc(x + 1, y + 2, 3, 0, 7);
        g2.fill();
        g2.fillStyle = col;
        g2.strokeStyle = "#3a3f4a";
        g2.lineWidth = 0.8;
        g2.beginPath();
        g2.moveTo(x, y - 6);
        g2.lineTo(x + 3.5, y + 2);
        g2.lineTo(x - 3.5, y + 2);
        g2.closePath();
        g2.fill();
        g2.stroke();
      }
      if (f.mine) {
        g2.fillStyle = Math.sin(performance.now() / 120) > 0 ? "#ff3030" : "#601010";
        g2.beginPath();
        g2.arc(f.x, f.y, 2.5, 0, 7);
        g2.fill();
      }
    } else if (f.fk === "fallout") {
      const tm = performance.now() / 1e3;
      const rg = g2.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r);
      rg.addColorStop(0, "rgba(210,255,120," + 0.55 * k + ")");
      rg.addColorStop(0.7, "rgba(120,230,60," + 0.3 * k + ")");
      rg.addColorStop(1, "rgba(60,160,20,0)");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(f.x, f.y, f.r, 0, 7);
      g2.fill();
      g2.strokeStyle = "rgba(220,255,140," + 0.7 * k + ")";
      g2.lineWidth = 2;
      g2.setLineDash([8, 8]);
      g2.beginPath();
      g2.arc(f.x, f.y, f.r * (0.85 + 0.05 * Math.sin(tm * 4)), tm, tm + 6.2);
      g2.stroke();
      g2.setLineDash([]);
    } else if (f.fk === "blades") {
      const tm = performance.now() / 1e3;
      g2.save();
      g2.translate(f.x, f.y);
      g2.globalAlpha = k;
      for (let i = 0; i < 6; i++) {
        const a = tm * 9 + i * 1.047;
        g2.save();
        g2.rotate(a);
        g2.fillStyle = i % 2 ? "#ffd0ff" : "#ffffff";
        g2.shadowColor = "#ff7ae6";
        g2.shadowBlur = 8;
        g2.beginPath();
        g2.moveTo(f.r * 0.25, -3);
        g2.lineTo(f.r * 0.95, 0);
        g2.lineTo(f.r * 0.25, 3);
        g2.closePath();
        g2.fill();
        g2.restore();
      }
      g2.strokeStyle = "rgba(255,150,240,.5)";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.arc(0, 0, f.r, 0, 7);
      g2.stroke();
      g2.restore();
    } else if (f.fk === "foam") {
      g2.save();
      g2.globalAlpha = Math.min(1, k * 1.5);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + f.x, r = i % 3 * f.r * 0.3;
        g2.fillStyle = i % 2 ? "rgba(255,255,255,.85)" : "rgba(200,240,255,.8)";
        g2.beginPath();
        g2.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.7, 5 + i % 3 * 2, 0, 7);
        g2.fill();
      }
      g2.restore();
    } else if (f.fk === "btrap") {
      const w = f.big ? 46 : 30, h = f.big ? 34 : 22;
      g2.save();
      g2.translate(f.x, f.y);
      g2.fillStyle = "rgba(0,0,0,.3)";
      g2.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
      g2.fillStyle = f.big ? "#3a3226" : "#4a4f5a";
      g2.strokeStyle = f.big ? "#ffd23a" : "#1d2027";
      g2.lineWidth = 2;
      g2.fillRect(-w / 2, -h / 2, w, h);
      g2.strokeRect(-w / 2, -h / 2, w, h);
      g2.fillStyle = "#1d2027";
      for (let i = 0; i < 5; i++) {
        g2.beginPath();
        g2.moveTo(-w / 2 + 3 + i * (w - 6) / 4 - 3, -h / 2);
        g2.lineTo(-w / 2 + 3 + i * (w - 6) / 4, -h / 2 + 6);
        g2.lineTo(-w / 2 + 3 + i * (w - 6) / 4 + 3, -h / 2);
        g2.fill();
      }
      g2.fillStyle = "#0b0d12";
      g2.fillRect(-w / 2 + 3, h / 2 - 7, w - 6, 4);
      g2.fillStyle = "#ffd23a";
      g2.fillRect(-w / 2 + 3, h / 2 - 7, (w - 6) * Math.min(1, f.fill / f.cap), 4);
      g2.restore();
    } else if (f.fk === "briar") {
      g2.strokeStyle = "#4a7a22";
      g2.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + f.x;
        g2.beginPath();
        g2.moveTo(f.x, f.y);
        g2.quadraticCurveTo(f.x + Math.cos(a + 0.6) * 10, f.y + Math.sin(a + 0.6) * 10, f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r);
        g2.stroke();
      }
      g2.fillStyle = "#7a4a22";
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + f.x;
        g2.beginPath();
        g2.arc(f.x + Math.cos(a) * f.r * 0.6, f.y + Math.sin(a) * f.r * 0.6, 1.8, 0, 7);
        g2.fill();
      }
    } else if (f.fk === "spikes") {
      g2.fillStyle = "rgba(60,60,70," + k + ")";
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + f.x;
        const x = f.x + Math.cos(a) * f.r * 0.6, y = f.y + Math.sin(a) * f.r * 0.6;
        g2.beginPath();
        g2.moveTo(x, y - 4);
        g2.lineTo(x + 3.5, y + 2.5);
        g2.lineTo(x - 3.5, y + 2.5);
        g2.closePath();
        g2.fill();
      }
    } else {
      const rg = g2.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
      rg.addColorStop(0, "rgba(255,220,90,.75)");
      rg.addColorStop(1, "rgba(255,60,0,0)");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(f.x, f.y, f.r * (0.9 + Math.random() * 0.15), 0, 7);
      g2.fill();
    }
  }
  function drawAmbient(g2, map, time) {
    if (themeOf(map)) return;
    if (map.theme === "frost" || map.theme === "astral") ambient13(g2, map, time);
    if (map.theme === "obsidian") {
      for (const o of map.obstacles) if (o.k === "lava") {
        const [x, y, r] = o.c;
        g2.fillStyle = "rgba(255,170,50," + (0.1 + 0.08 * Math.sin(time * 2 + x)) + ")";
        g2.beginPath();
        g2.arc(x, y, r * 1.3, 0, 7);
        g2.fill();
      }
      for (let i = 0; i < 30; i++) {
        const x = i * 1337.7 % W, ph = (time * 0.22 + i * 0.137) % 1, y = H - ph * H;
        g2.fillStyle = "rgba(255," + (120 + i % 5 * 22) + ",40," + 0.65 * (1 - ph) + ")";
        g2.fillRect(x + Math.sin(time + i) * 12, y, 2.5, 2.5);
      }
      const pulse = 0.22 + 0.12 * Math.sin(time * 3);
      const cg = g2.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, 95);
      cg.addColorStop(0, "rgba(255,200,90," + pulse + ")");
      cg.addColorStop(1, "rgba(255,90,0,0)");
      g2.fillStyle = cg;
      g2.beginPath();
      g2.arc(W / 2, H / 2, 95, 0, 7);
      g2.fill();
    }
    if (map.theme === "harbor") {
      g2.fillStyle = "rgba(255,255,255,.22)";
      for (const o of map.obstacles) if (o.k === "canal") {
        const [x, y, w, h] = o.r;
        for (let i = 0; i < 14; i++) {
          const u = (time * 0.04 + i * 0.0714) % 1;
          const px2 = w > h ? x + u * w : x + 8 + i * 37 % (w - 24), py2 = w > h ? y + 8 + i * 23 % (h - 16) : y + u * h;
          g2.fillRect(px2, py2, w > h ? 16 : 2, w > h ? 2 : 14);
        }
      }
      for (const o of map.obstacles) if (o.k === "boat") {
        const [x, y, r] = o.c;
        g2.strokeStyle = "rgba(255,255,255,.35)";
        g2.lineWidth = 1.5;
        g2.beginPath();
        g2.ellipse(x, y + 4, r * (1.1 + 0.08 * Math.sin(time * 2 + x)), r * 0.45, 0, 0, 7);
        g2.stroke();
      }
    }
    for (const o of map.obstacles) {
      if (o.k === "tree") {
        const [x, y, r] = o.c, sw = Math.sin(time * 1.3 + x * 0.05) * r * 0.06;
        g2.fillStyle = "rgba(120,200,90,.35)";
        g2.beginPath();
        g2.arc(x - r * 0.25 + sw, y - r * 0.35, r * 0.45, 0, 7);
        g2.fill();
        g2.fillStyle = "rgba(255,255,255,.1)";
        g2.beginPath();
        g2.arc(x - r * 0.35 + sw * 1.5, y - r * 0.45, r * 0.22, 0, 7);
        g2.fill();
      }
      if (map.theme === "citadel" && (o.k === "tower" || o.k === "keep")) {
        const pts = o.c ? [[o.c[0], o.c[1] - o.c[2] * 0.8]] : [[o.r[0] + 10, o.r[1] + 10], [o.r[0] + o.r[2] - 10, o.r[1] + 10], [o.r[0] + 10, o.r[1] + o.r[3] - 10], [o.r[0] + o.r[2] - 10, o.r[1] + o.r[3] - 10]];
        for (const [x, y] of pts) {
          const fl = 0.75 + Math.sin(time * 17 + x) * 0.12 + Math.random() * 0.1;
          const rg = g2.createRadialGradient(x, y, 1, x, y, 26 * fl);
          rg.addColorStop(0, "rgba(255,220,120,.9)");
          rg.addColorStop(0.3, "rgba(255,140,40,.45)");
          rg.addColorStop(1, "rgba(255,100,0,0)");
          g2.fillStyle = rg;
          g2.beginPath();
          g2.arc(x, y, 26 * fl, 0, 7);
          g2.fill();
        }
      }
    }
  }
  function drawVines(g2, G2, tm) {
    g2.save();
    for (const p of G2.map.built) {
      const pts = p.points;
      g2.strokeStyle = "rgba(52,110,30,.8)";
      g2.lineWidth = 5;
      g2.setLineDash([14, 6]);
      g2.beginPath();
      pts.forEach((q, i) => i ? g2.lineTo(q[0], q[1]) : g2.moveTo(q[0], q[1]));
      g2.stroke();
      g2.setLineDash([]);
      g2.strokeStyle = "rgba(120,190,60,.85)";
      g2.lineWidth = 2;
      g2.beginPath();
      pts.forEach((q, i) => i ? g2.lineTo(q[0] + 6 * Math.sin(i * 0.5), q[1] + 6 * Math.cos(i * 0.5)) : g2.moveTo(q[0], q[1]));
      g2.stroke();
      let acc2 = 0;
      for (let i = 1; i < pts.length; i++) {
        acc2 += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (acc2 < 22) continue;
        acc2 = 0;
        const q = pts[i], sw = Math.sin(tm * 2 + i) * 1.2;
        g2.fillStyle = i % 3 ? "#7a4a22" : "#c2e870";
        g2.beginPath();
        g2.moveTo(q[0] + sw, q[1] - 7);
        g2.lineTo(q[0] + 3, q[1]);
        g2.lineTo(q[0] - 3, q[1]);
        g2.closePath();
        g2.fill();
        if (i % 2) {
          g2.fillStyle = "#4f9a2a";
          g2.beginPath();
          g2.ellipse(q[0] + 7, q[1] + 3, 4, 2, 0.6, 0, 7);
          g2.fill();
        }
      }
    }
    g2.restore();
  }
  function drawParagonAura(g2, t, tm) {
    g2.save();
    g2.translate(t.x, t.y);
    const rg = g2.createRadialGradient(0, -12, 4, 0, -12, 85);
    rg.addColorStop(0, "rgba(255,230,140,.5)");
    rg.addColorStop(0.5, "rgba(197,140,255,.28)");
    rg.addColorStop(1, "rgba(197,140,255,0)");
    g2.fillStyle = rg;
    g2.beginPath();
    g2.arc(0, -12, 85, 0, 7);
    g2.fill();
    for (let i = 0; i < 3; i++) {
      const R2 = 62 - i * 10;
      g2.strokeStyle = "hsla(" + (tm * 80 + i * 120) % 360 + ",95%,65%,.7)";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.ellipse(0, 4, R2, R2 * 0.42, 0, tm * (i + 1), tm * (i + 1) + 4.2);
      g2.stroke();
    }
    g2.restore();
  }
  function drawParagon(g2, t, tm, gt) {
    g2.save();
    g2.translate(t.x, t.y);
    const e = t.eff || t.base;
    if (e.orbit) {
      const o = e.orbit;
      for (let i = 0; i < o.n; i++) {
        const a = gt * 2.4 + i * 6.283 / o.n;
        g2.save();
        g2.translate(Math.cos(a) * o.r, -10 + Math.sin(a) * o.r * 0.8);
        g2.rotate(tm * 12);
        g2.shadowColor = "#ffd23a";
        g2.shadowBlur = 10;
        g2.fillStyle = "#ffe9a8";
        g2.strokeStyle = "#7a4a00";
        g2.lineWidth = 1.2;
        g2.beginPath();
        for (let j = 0; j < 3; j++) {
          const b = j * 2.094;
          g2.moveTo(0, 0);
          g2.quadraticCurveTo(Math.cos(b + 0.5) * 9, Math.sin(b + 0.5) * 9, Math.cos(b) * 14, Math.sin(b) * 14);
          g2.quadraticCurveTo(Math.cos(b - 0.3) * 5, Math.sin(b - 0.3) * 5, 0, 0);
        }
        g2.fill();
        g2.stroke();
        g2.restore();
      }
    }
    const y = -96 + Math.sin(tm * 3) * 2;
    const grd = g2.createLinearGradient(-14, y - 8, 14, y + 6);
    grd.addColorStop(0, "#ffd23a");
    grd.addColorStop(0.5, "#ff7ad9");
    grd.addColorStop(1, "#7df1ff");
    g2.fillStyle = grd;
    g2.strokeStyle = "#2a1040";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(-14, y + 7);
    g2.lineTo(-14, y - 3);
    g2.lineTo(-8, y + 2);
    g2.lineTo(-4, y - 9);
    g2.lineTo(0, y + 1);
    g2.lineTo(4, y - 9);
    g2.lineTo(8, y + 2);
    g2.lineTo(14, y - 3);
    g2.lineTo(14, y + 7);
    g2.closePath();
    g2.fill();
    g2.stroke();
    const bx = 24, by = -34;
    g2.fillStyle = "#1a0f2a";
    g2.strokeStyle = "#ffd23a";
    g2.lineWidth = 2.5;
    g2.beginPath();
    for (let j = 0; j < 6; j++) {
      const a = j * 1.047 + 0.52;
      g2.lineTo(bx + Math.cos(a) * 15, by + Math.sin(a) * 15);
    }
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.fillStyle = "#ffe9a8";
    g2.font = "900 12px system-ui, sans-serif";
    g2.textAlign = "center";
    g2.textBaseline = "middle";
    g2.fillText(String(t.degree), bx, by + 1);
    g2.restore();
  }
  function drawThemed(g2, map, R2) {
    const th = map.theme, tw = map.trackW;
    if (th === "frost") drawFrost(g2, map, R2, tw);
    else if (th === "astral") drawAstral(g2, map, R2, tw);
    else if (th === "atoll") drawAtoll(g2, map, R2, tw);
    else if (th === "harbor") {
      const lg = g2.createLinearGradient(0, 0, 0, H);
      lg.addColorStop(0, "#a8a090");
      lg.addColorStop(1, "#8a8274");
      g2.fillStyle = lg;
      g2.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 26) for (let x = y / 26 % 2 * 22 - 22; x < W; x += 44) {
        g2.fillStyle = R2() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.08)";
        g2.fillRect(x + 1, y + 1, 42, 24);
      }
      g2.fillStyle = "rgba(40,90,40,.25)";
      for (let i = 0; i < 120; i++) g2.fillRect(R2() * W, R2() * H, 3, 2);
      for (const o of map.obstacles) if (o.k === "canal") {
        const [x, y, w, h] = o.r;
        g2.fillStyle = "#4e463b";
        g2.fillRect(x - 7, y - 7, w + 14, h + 14);
        g2.fillStyle = "#6a6052";
        g2.fillRect(x - 4, y - 4, w + 8, h + 8);
      }
      for (const o of map.obstacles) if (o.k === "canal") {
        const [x, y, w, h] = o.r;
        const hz = w > h;
        const wg = g2.createLinearGradient(x, y, hz ? x : x + w, hz ? y + h : y);
        wg.addColorStop(0, "#174f7c");
        wg.addColorStop(0.5, "#2a86c4");
        wg.addColorStop(1, "#14466f");
        g2.fillStyle = wg;
        g2.fillRect(x, y, w, h);
        g2.strokeStyle = "rgba(255,255,255,.16)";
        g2.lineWidth = 2;
        for (let i = 0; i < 40; i++) {
          const px2 = x + R2() * w, py2 = y + R2() * h;
          g2.beginPath();
          if (hz) {
            g2.moveTo(px2, py2);
            g2.lineTo(px2 + 12, py2);
          } else {
            g2.moveTo(px2, py2);
            g2.lineTo(px2, py2 + 12);
          }
          g2.stroke();
        }
      }
      for (const o of map.obstacles) if (o.k === "pier") {
        const [x, y, w, h] = o.r;
        g2.fillStyle = "rgba(0,0,0,.3)";
        g2.fillRect(x + 4, y + 4, w, h);
        g2.fillStyle = "#6b4626";
        g2.fillRect(x, y, w, h);
        g2.fillStyle = "#a2723f";
        for (let i = x + 2; i < x + w - 2; i += 9) g2.fillRect(i, y + 2, 7, h - 4);
      }
      for (const o of map.obstacles) if (o.k === "boat") {
        const [x, y, r] = o.c;
        g2.save();
        g2.translate(x, y);
        g2.fillStyle = "rgba(0,0,0,.25)";
        g2.beginPath();
        g2.ellipse(3, 5, r, r * 0.4, 0, 0, 7);
        g2.fill();
        g2.fillStyle = "#5a3a1a";
        g2.beginPath();
        g2.ellipse(0, 0, r, r * 0.4, 0, 0, 7);
        g2.fill();
        g2.fillStyle = "#c99a5a";
        g2.beginPath();
        g2.ellipse(0, 0, r * 0.8, r * 0.27, 0, 0, 7);
        g2.fill();
        g2.strokeStyle = "#3a2410";
        g2.lineWidth = 2;
        g2.beginPath();
        g2.moveTo(0, 0);
        g2.lineTo(0, -r * 1.1);
        g2.stroke();
        g2.fillStyle = "#f2ead8";
        g2.beginPath();
        g2.moveTo(2, -r * 1.05);
        g2.lineTo(r * 0.7, -r * 0.25);
        g2.lineTo(2, -r * 0.2);
        g2.closePath();
        g2.fill();
        g2.restore();
      }
      for (const p of map.built) stroke2(g2, p.points, tw + 12, "#3e2a18");
      for (const p of map.built) stroke2(g2, p.points, tw, "#b8874f");
      for (const p of map.built) {
        g2.save();
        g2.setLineDash([3, 8]);
        stroke2(g2, p.points, tw - 2, "rgba(70,45,20,.5)");
        g2.restore();
      }
      for (const p of map.built) {
        g2.save();
        g2.setLineDash([10, 30]);
        stroke2(g2, p.points, tw + 8, "rgba(40,26,12,.55)");
        g2.restore();
      }
      for (const o of map.obstacles) {
        if (o.k === "crate") {
          const [x, y, w, h] = o.r;
          g2.fillStyle = "rgba(0,0,0,.3)";
          g2.fillRect(x + 4, y + 5, w, h);
          g2.fillStyle = "#a8733d";
          g2.fillRect(x, y, w, h);
          g2.strokeStyle = "#5a3a1a";
          g2.lineWidth = 2.5;
          g2.strokeRect(x + 1, y + 1, w - 2, h - 2);
          g2.beginPath();
          g2.moveTo(x + 2, y + 2);
          g2.lineTo(x + w - 2, y + h - 2);
          g2.moveTo(x + w - 2, y + 2);
          g2.lineTo(x + 2, y + h - 2);
          g2.stroke();
        } else if (o.k === "bollard") {
          const [x, y, r] = o.c;
          g2.fillStyle = "rgba(0,0,0,.3)";
          g2.beginPath();
          g2.arc(x + 3, y + 4, r, 0, 7);
          g2.fill();
          g2.fillStyle = "#2b2f36";
          g2.beginPath();
          g2.arc(x, y, r, 0, 7);
          g2.fill();
          g2.fillStyle = "#56606c";
          g2.beginPath();
          g2.arc(x - r * 0.25, y - r * 0.25, r * 0.5, 0, 7);
          g2.fill();
        }
      }
    } else {
      const lg = g2.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 760);
      lg.addColorStop(0, "#3e2626");
      lg.addColorStop(1, "#141113");
      g2.fillStyle = lg;
      g2.fillRect(0, 0, W, H);
      g2.strokeStyle = "rgba(0,0,0,.5)";
      g2.lineWidth = 2;
      for (let y = 0; y < H + 50; y += 46) for (let x = -30; x < W + 60; x += 56) {
        const ox = x + Math.floor(y / 46) % 2 * 28;
        g2.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = k * 1.047 + 0.52;
          g2.lineTo(ox + Math.cos(a) * 30, y + Math.sin(a) * 27);
        }
        g2.closePath();
        g2.stroke();
      }
      for (let i = 0; i < 46; i++) {
        let x = R2() * W, y = R2() * H;
        g2.strokeStyle = "rgba(255," + (90 + R2() * 80 | 0) + ",20," + (0.25 + R2() * 0.35) + ")";
        g2.lineWidth = 1.5;
        g2.beginPath();
        g2.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += (R2() - 0.5) * 44;
          y += (R2() - 0.5) * 44;
          g2.lineTo(x, y);
        }
        g2.stroke();
      }
      for (const o of map.obstacles) if (o.k === "lava") {
        const [x, y, r] = o.c;
        g2.fillStyle = "#1a0f0c";
        g2.beginPath();
        g2.arc(x, y, r + 10, 0, 7);
        g2.fill();
        const lgr = g2.createRadialGradient(x, y, 2, x, y, r);
        lgr.addColorStop(0, "#fff0a0");
        lgr.addColorStop(0.35, "#ffb020");
        lgr.addColorStop(0.8, "#e0420c");
        lgr.addColorStop(1, "#6a1404");
        g2.fillStyle = lgr;
        g2.beginPath();
        g2.arc(x, y, r, 0, 7);
        g2.fill();
        g2.fillStyle = "rgba(40,10,4,.55)";
        for (let k = 0; k < 5; k++) {
          const a = R2() * 6.28, d = R2() * r * 0.7;
          g2.beginPath();
          g2.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 6 + R2() * 6, 3 + R2() * 3, R2() * 3, 0, 7);
          g2.fill();
        }
      }
      const cg = g2.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 170);
      cg.addColorStop(0, "rgba(255,150,40,.8)");
      cg.addColorStop(1, "rgba(255,60,0,0)");
      g2.fillStyle = cg;
      g2.beginPath();
      g2.arc(W / 2, H / 2, 170, 0, 7);
      g2.fill();
      for (const p of map.built) stroke2(g2, p.points, tw + 12, "#0d0a0a");
      for (const p of map.built) stroke2(g2, p.points, tw, "#5e524b");
      for (const p of map.built) {
        g2.save();
        g2.setLineDash([2, 14]);
        stroke2(g2, p.points, 3, "rgba(255,140,60,.35)");
        g2.restore();
      }
      const core = map.obstacles.find((o) => o.k === "core");
      if (core) {
        const [x, y, r] = core.c;
        const lgr = g2.createRadialGradient(x, y, 2, x, y, r);
        lgr.addColorStop(0, "#fff6c0");
        lgr.addColorStop(0.5, "#ff9a20");
        lgr.addColorStop(1, "#a02a06");
        g2.fillStyle = "#120b0a";
        g2.beginPath();
        g2.arc(x, y, r + 8, 0, 7);
        g2.fill();
        g2.fillStyle = lgr;
        g2.beginPath();
        g2.arc(x, y, r, 0, 7);
        g2.fill();
        g2.strokeStyle = "rgba(255,170,60,.75)";
        g2.lineWidth = 3;
        g2.beginPath();
        g2.arc(x, y, r + 22, 0, 7);
        g2.stroke();
        g2.strokeStyle = "rgba(255,120,30,.5)";
        g2.beginPath();
        g2.arc(x, y, r + 40, 0, 7);
        g2.stroke();
      }
      for (const o of map.obstacles) if (o.k === "basalt") {
        const [x, y, r] = o.c;
        g2.fillStyle = "rgba(0,0,0,.45)";
        g2.beginPath();
        g2.arc(x + 5, y + 6, r, 0, 7);
        g2.fill();
        g2.fillStyle = "#2a2528";
        g2.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = k * 1.047;
          g2.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        g2.closePath();
        g2.fill();
        g2.fillStyle = "#3f383b";
        g2.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = k * 1.047;
          g2.lineTo(x + Math.cos(a) * r * 0.6, y - 4 + Math.sin(a) * r * 0.6);
        }
        g2.closePath();
        g2.fill();
      }
    }
    for (const p of map.built) {
      arrow2(g2, p, 30, "#ffffff");
      arrow2(g2, p, p.length - 40, "#ffdd55");
    }
  }
  function drawBoss(g2, b) {
    const tm = performance.now() / 1e3, L = 210, Hh = 92, tier = b.bossTier || 1;
    const tc = b.phantom ? "#d79cff" : b.vortex ? "#7df1ff" : ["#ffd23a", "#ff8a2a", "#ff3a3a", "#c58cff", "#7df1ff"][tier - 1];
    if (b.phantom) {
      g2.save();
      g2.translate(b.x, b.y);
      g2.rotate(b.ang);
      for (let i = 3; i >= 1; i--) {
        g2.fillStyle = "rgba(150,90,230," + (0.18 - i * 0.04) + ")";
        g2.beginPath();
        g2.ellipse(-i * 46 - Math.sin(tm * 3 + i) * 6, Math.sin(tm * 2 + i) * 8, 110 - i * 10, 44 - i * 4, 0, 0, 7);
        g2.fill();
      }
      g2.restore();
    }
    if (b.vortex) {
      g2.save();
      g2.translate(b.x, b.y);
      for (let i = 0; i < 3; i++) {
        g2.strokeStyle = ["rgba(125,241,255,.55)", "rgba(230,246,255,.4)", "rgba(58,160,255,.5)"][i];
        g2.lineWidth = 3;
        g2.beginPath();
        g2.arc(0, 0, 120 + i * 18, tm * (2 + i) + i, tm * (2 + i) + i + 2.2);
        g2.stroke();
      }
      g2.restore();
    }
    g2.save();
    g2.translate(b.x, b.y);
    g2.rotate(b.ang);
    g2.fillStyle = "rgba(0,0,0,.35)";
    g2.beginPath();
    g2.ellipse(8, 18, L * 0.52, Hh * 0.5, 0, 0, 7);
    g2.fill();
    g2.fillStyle = "#1b1b24";
    g2.strokeStyle = "#000";
    g2.lineWidth = 3;
    for (const s of [-1, 1]) {
      g2.beginPath();
      g2.moveTo(-L * 0.3, s * Hh * 0.3);
      g2.lineTo(-L * 0.6, s * Hh * 0.78);
      g2.lineTo(-L * 0.66, s * Hh * 0.66);
      g2.lineTo(-L * 0.5, s * Hh * 0.16);
      g2.closePath();
      g2.fill();
      g2.stroke();
      g2.fillStyle = tc;
      g2.fillRect(-L * 0.6, s * Hh * 0.62 - 3, 14, 6);
      g2.fillStyle = "#1b1b24";
    }
    const hg = g2.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
    if (b.phantom) {
      hg.addColorStop(0, "#7a5aa8");
      hg.addColorStop(0.45, "#2e1a48");
      hg.addColorStop(1, "#0c0614");
    } else if (b.vortex) {
      hg.addColorStop(0, "#8fdcf0");
      hg.addColorStop(0.45, "#2f6f8e");
      hg.addColorStop(1, "#0d2230");
    } else {
      hg.addColorStop(0, "#62667a");
      hg.addColorStop(0.45, "#2c2e3a");
      hg.addColorStop(1, "#121319");
    }
    g2.fillStyle = hg;
    g2.beginPath();
    g2.ellipse(0, 0, L / 2, Hh / 2, 0, 0, 7);
    g2.fill();
    g2.stroke();
    g2.strokeStyle = "rgba(0,0,0,.6)";
    g2.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      const x = i * L * 0.12, yy = Hh / 2 * Math.sqrt(Math.max(0, 1 - (x / (L / 2)) ** 2));
      g2.beginPath();
      g2.moveTo(x, -yy);
      g2.lineTo(x, yy);
      g2.stroke();
    }
    g2.beginPath();
    g2.ellipse(0, 0, L / 2 * 0.97, Hh * 0.2, 0, 0, 7);
    g2.stroke();
    g2.fillStyle = "#9aa0b4";
    for (let i = -3; i <= 2; i++) for (const s of [-1, 1]) {
      g2.beginPath();
      g2.arc(i * L * 0.12 + L * 0.06, s * Hh * 0.31, 2.3, 0, 7);
      g2.fill();
    }
    g2.fillStyle = tc;
    for (let i = 0; i < tier; i++) g2.fillRect(-L * 0.4 + i * 9, -Hh * 0.08, 5, Hh * 0.16);
    g2.fillStyle = "#8a8fa3";
    g2.strokeStyle = "#000";
    g2.lineWidth = 3;
    g2.beginPath();
    g2.moveTo(L / 2 - 8, -14);
    g2.lineTo(L / 2 + 28, 0);
    g2.lineTo(L / 2 - 8, 14);
    g2.closePath();
    g2.fill();
    g2.stroke();
    const pulse = 0.75 + 0.25 * Math.sin(tm * 5), cx = L * 0.14;
    const cg = g2.createRadialGradient(cx, 0, 2, cx, 0, 34);
    cg.addColorStop(0, "#ffffff");
    cg.addColorStop(0.3, tc);
    cg.addColorStop(1, "rgba(255,40,40,0)");
    g2.globalAlpha = pulse;
    g2.fillStyle = cg;
    g2.beginPath();
    g2.arc(cx, 0, 34, 0, 7);
    g2.fill();
    g2.globalAlpha = 1;
    g2.fillStyle = "#0c0c10";
    g2.beginPath();
    g2.arc(cx, 0, 14, 0, 7);
    g2.fill();
    g2.fillStyle = tc;
    g2.beginPath();
    g2.arc(cx, 0, 8.5 * pulse, 0, 7);
    g2.fill();
    const dm = 1 - b.hp / b.maxhp;
    if (dm > 0.2) {
      g2.strokeStyle = "rgba(255,120,40,.9)";
      g2.lineWidth = 2;
      for (let i = 0; i < Math.floor(dm * 9); i++) {
        const x = -L * 0.36 + i * 22, y = (i % 2 ? -1 : 1) * Hh * 0.24;
        g2.beginPath();
        g2.moveTo(x, y);
        g2.lineTo(x + 8, y + 6);
        g2.lineTo(x + 3, y + 14);
        g2.stroke();
      }
    }
    g2.restore();
  }
  function drawDrones(g2, t, gt) {
    const n = t.eff.drones;
    for (let i = 0; i < n; i++) {
      const a = gt * 2 + i * 6.283 / n;
      const x = t.x + Math.cos(a) * 34, y = t.y - 40 + Math.sin(a) * 12;
      g2.save();
      g2.translate(x, y);
      g2.fillStyle = "rgba(0,0,0,.25)";
      g2.beginPath();
      g2.ellipse(0, 42, 8, 3, 0, 0, 7);
      g2.fill();
      g2.strokeStyle = "rgba(180,230,255,.6)";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.ellipse(0, -2, 13, 3.5, 0, 0, 7);
      g2.stroke();
      g2.fillStyle = "#2c3446";
      g2.strokeStyle = "#0a0d14";
      g2.lineWidth = 1.5;
      g2.beginPath();
      for (let k = 0; k < 6; k++) {
        const b = k * 1.047;
        g2.lineTo(Math.cos(b) * 8, Math.sin(b) * 6);
      }
      g2.closePath();
      g2.fill();
      g2.stroke();
      g2.fillStyle = "#7df1ff";
      g2.shadowColor = "#7df1ff";
      g2.shadowBlur = 8;
      g2.beginPath();
      g2.arc(0, 0, 3, 0, 7);
      g2.fill();
      g2.restore();
    }
  }
  function drawTrap(g2, f) {
    const t = performance.now() / 1e3;
    g2.save();
    g2.translate(f.x, f.y);
    g2.fillStyle = "rgba(20,60,80,.55)";
    g2.beginPath();
    g2.arc(0, 0, f.r, 0, 7);
    g2.fill();
    g2.strokeStyle = "#7df1ff";
    g2.lineWidth = 2.5;
    g2.beginPath();
    g2.arc(0, 0, f.r - 2, 0, 7);
    g2.stroke();
    g2.rotate(t * 0.8);
    g2.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      g2.beginPath();
      g2.moveTo(Math.cos(a) * (f.r - 9), Math.sin(a) * (f.r - 9));
      g2.lineTo(Math.cos(a) * (f.r - 3), Math.sin(a) * (f.r - 3));
      g2.stroke();
    }
    g2.rotate(-t * 0.8);
    g2.fillStyle = "#dffbff";
    g2.beginPath();
    g2.ellipse(0, 0, 9, 5, 0, 0, 7);
    g2.fill();
    g2.fillStyle = "#0b3a4a";
    g2.beginPath();
    g2.arc(0, 0, 3, 0, 7);
    g2.fill();
    g2.font = "900 10px system-ui, sans-serif";
    g2.textAlign = "center";
    g2.fillStyle = "#7df1ff";
    g2.fillText(String(f.n), 0, f.r + 11);
    g2.restore();
  }
  function drawHull(g2, t, tm) {
    g2.save();
    g2.translate(t.x, t.y + 6);
    g2.strokeStyle = "rgba(255,255,255,.45)";
    g2.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const r = 30 + (tm * 18 + i * 12) % 24;
      g2.globalAlpha = 1 - (tm * 18 + i * 12) % 24 / 24;
      g2.beginPath();
      g2.ellipse(0, 4, r, r * 0.42, 0, 0, 7);
      g2.stroke();
    }
    g2.globalAlpha = 1;
    g2.fillStyle = "#5a3418";
    g2.strokeStyle = "#2a1608";
    g2.lineWidth = 3;
    g2.beginPath();
    g2.moveTo(-32, -4);
    g2.lineTo(32, -4);
    g2.lineTo(22, 12);
    g2.lineTo(-22, 12);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.fillStyle = "#8a5a2a";
    g2.fillRect(-28, -6, 56, 5);
    g2.fillStyle = "#1a1a22";
    for (const s of [-1, 1]) {
      g2.beginPath();
      g2.arc(s * 20, 3, 3, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function drawPlane(g2, x, y, ang, ace) {
    g2.save();
    g2.translate(x, y + 18);
    g2.globalAlpha = 0.25;
    g2.fillStyle = "#000";
    g2.beginPath();
    g2.ellipse(0, 0, 14, 5, 0, 0, 7);
    g2.fill();
    g2.restore();
    g2.save();
    g2.translate(x, y);
    g2.rotate(ang);
    g2.strokeStyle = "rgba(255,255,255,.35)";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(-14, -6);
    g2.lineTo(-30, -6);
    g2.moveTo(-14, 6);
    g2.lineTo(-30, 6);
    g2.stroke();
    g2.fillStyle = ace ? "#ffd23a" : "#d8e2ee";
    g2.strokeStyle = "#1a2233";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(16, 0);
    g2.lineTo(-12, -4);
    g2.lineTo(-12, 4);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.beginPath();
    g2.moveTo(4, 0);
    g2.lineTo(-6, -15);
    g2.lineTo(-10, -15);
    g2.lineTo(-6, 0);
    g2.lineTo(-10, 15);
    g2.lineTo(-6, 15);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.fillStyle = ace ? "#c0392b" : "#3a7bd5";
    g2.beginPath();
    g2.arc(4, 0, 2.5, 0, 7);
    g2.fill();
    g2.restore();
  }
  function drawAtoll(g2, map, R2, tw) {
    const lg = g2.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, 820);
    lg.addColorStop(0, "#46e3d8");
    lg.addColorStop(0.55, "#1fb3c8");
    lg.addColorStop(1, "#0c6c98");
    g2.fillStyle = lg;
    g2.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) {
      g2.fillStyle = ["rgba(255,120,150,.16)", "rgba(255,200,120,.15)", "rgba(120,255,200,.12)"][i % 3];
      g2.beginPath();
      g2.arc(R2() * W, R2() * H, 6 + R2() * 16, 0, 7);
      g2.fill();
    }
    g2.lineWidth = 1.6;
    for (let i = 0; i < 260; i++) {
      const x = R2() * W, y = R2() * H;
      g2.strokeStyle = "rgba(255,255,255," + (0.05 + R2() * 0.12) + ")";
      g2.beginPath();
      g2.arc(x, y, 6 + R2() * 10, 3.6, 5.8);
      g2.stroke();
    }
    for (const o of map.obstacles) if (o.k === "island") {
      const [x, y, r] = o.c;
      const sh = g2.createRadialGradient(x, y, r * 0.8, x, y, r + 46);
      sh.addColorStop(0, "rgba(190,255,245,.85)");
      sh.addColorStop(1, "rgba(190,255,245,0)");
      g2.fillStyle = sh;
      g2.beginPath();
      g2.arc(x, y, r + 46, 0, 7);
      g2.fill();
      g2.fillStyle = "rgba(0,0,0,.15)";
      g2.beginPath();
      g2.ellipse(x + 5, y + 7, r, r * 0.96, 0, 0, 7);
      g2.fill();
      const sg = g2.createRadialGradient(x - r * 0.3, y - r * 0.3, 8, x, y, r);
      sg.addColorStop(0, "#fbeec0");
      sg.addColorStop(1, "#e0bd74");
      g2.fillStyle = sg;
      g2.beginPath();
      for (let k = 0; k <= 36; k++) {
        const a = k / 36 * 6.283, rr = r * (0.96 + 0.04 * Math.sin(k * 2.3 + x));
        g2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      g2.closePath();
      g2.fill();
      for (let k = 0; k < 26; k++) {
        const a = R2() * 6.283;
        g2.fillStyle = ["#ff7a8a", "#ffb05a", "#ff5ad0"][k % 3];
        g2.beginPath();
        g2.arc(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6), 3 + R2() * 3, 0, 7);
        g2.fill();
      }
      const gg = g2.createRadialGradient(x, y, 4, x, y, r * 0.6);
      gg.addColorStop(0, "#7fd35a");
      gg.addColorStop(1, "#4fa83a");
      g2.fillStyle = gg;
      g2.beginPath();
      g2.ellipse(x, y, r * 0.58, r * 0.5, 0, 0, 7);
      g2.fill();
      g2.fillStyle = "rgba(30,90,30,.35)";
      for (let k = 0; k < 30; k++) {
        const a = R2() * 6.283, d = R2() * r * 0.5;
        g2.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 3, 2);
      }
    }
    for (const p of map.built) {
      for (let d = 0; d < p.length; d += 34) {
        const q = posAt(p, d);
        const nx = -Math.sin(q[2]), ny = Math.cos(q[2]);
        for (const s of [-1, 1]) {
          g2.fillStyle = "rgba(0,0,0,.25)";
          g2.beginPath();
          g2.arc(q[0] + nx * s * (tw / 2 + 3) + 2, q[1] + ny * s * (tw / 2 + 3) + 3, 4, 0, 7);
          g2.fill();
          g2.fillStyle = "#4a2c14";
          g2.beginPath();
          g2.arc(q[0] + nx * s * (tw / 2 + 3), q[1] + ny * s * (tw / 2 + 3), 4, 0, 7);
          g2.fill();
        }
      }
    }
    for (const p of map.built) stroke2(g2, p.points, tw + 10, "#5a3a1e");
    for (const p of map.built) stroke2(g2, p.points, tw, "#c99760");
    for (const p of map.built) {
      g2.save();
      g2.setLineDash([2, 7]);
      stroke2(g2, p.points, tw - 2, "rgba(95,58,26,.55)");
      g2.restore();
    }
    for (const p of map.built) {
      g2.save();
      g2.setLineDash([22, 10]);
      stroke2(g2, p.points, 3, "rgba(255,235,190,.35)");
      g2.restore();
    }
    for (const o of map.obstacles) {
      if (o.k === "palm") {
        const [x, y, r] = o.c;
        g2.fillStyle = "rgba(0,0,0,.25)";
        g2.beginPath();
        g2.ellipse(x + 8, y + 6, r * 1.4, r * 0.6, 0, 0, 7);
        g2.fill();
        g2.strokeStyle = "#7a5228";
        g2.lineWidth = 5;
        g2.beginPath();
        g2.moveTo(x, y + r);
        g2.quadraticCurveTo(x + 4, y, x + 2, y - r);
        g2.stroke();
        g2.fillStyle = "#2f9a3a";
        for (let k = 0; k < 6; k++) {
          const a = k * 1.047 + 0.3;
          g2.beginPath();
          g2.ellipse(x + 2 + Math.cos(a) * r * 0.9, y - r + Math.sin(a) * r * 0.55, r * 0.95, r * 0.32, a, 0, 7);
          g2.fill();
        }
        g2.fillStyle = "#6b3f1a";
        g2.beginPath();
        g2.arc(x + 2, y - r + 3, 3.5, 0, 7);
        g2.fill();
      } else if (o.k === "rock2") {
        const [x, y, r] = o.c;
        g2.fillStyle = "rgba(0,0,0,.25)";
        g2.beginPath();
        g2.ellipse(x + 3, y + 4, r, r * 0.7, 0, 0, 7);
        g2.fill();
        g2.fillStyle = "#8a8f96";
        g2.beginPath();
        g2.ellipse(x, y, r, r * 0.75, 0, 0, 7);
        g2.fill();
        g2.fillStyle = "#b4b9c0";
        g2.beginPath();
        g2.ellipse(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.3, 0, 0, 7);
        g2.fill();
      }
    }
  }
  function drawPad(g2, t, tm) {
    g2.save();
    g2.translate(t.x, t.y + 6);
    g2.fillStyle = "rgba(0,0,0,.3)";
    g2.beginPath();
    g2.roundRect(-40, -12, 82, 30, 8);
    g2.fill();
    g2.fillStyle = "#3c4049";
    g2.strokeStyle = "#1d2027";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.roundRect(-42, -15, 84, 28, 8);
    g2.fill();
    g2.stroke();
    g2.strokeStyle = "#f2f2e6";
    g2.lineWidth = 2;
    g2.setLineDash([7, 6]);
    g2.beginPath();
    g2.moveTo(-34, -1);
    g2.lineTo(34, -1);
    g2.stroke();
    g2.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const on = Math.floor(tm * 3 + i) % 6 === 0;
      g2.fillStyle = on ? "#ffe27a" : "#6a5a2a";
      g2.beginPath();
      g2.arc(-35 + i * 14, -12, 1.8, 0, 7);
      g2.fill();
      g2.beginPath();
      g2.arc(-35 + i * 14, 10, 1.8, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function drawAce(g2, t, tm) {
    const e = t.eff || t.base, x = t.ax, y = t.ay, ang = t.aang || 0;
    if (e.doom) {
      g2.save();
      g2.translate(x + 10, y + 34);
      g2.globalAlpha = 0.28;
      g2.fillStyle = "#000";
      g2.beginPath();
      g2.ellipse(0, 0, 70, 22, 0, 0, 7);
      g2.fill();
      g2.restore();
      g2.save();
      g2.translate(x, y);
      g2.rotate(ang);
      const gl = 0.6 + 0.4 * Math.sin(tm * 8);
      for (const s of [-1, 1]) {
        g2.fillStyle = "rgba(255,140,40," + gl * 0.6 + ")";
        g2.beginPath();
        g2.ellipse(-62, s * 18, 16, 6, 0, 0, 7);
        g2.fill();
      }
      g2.fillStyle = "#2b2f3d";
      g2.strokeStyle = "#0b0c12";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.moveTo(66, 0);
      g2.lineTo(10, -16);
      g2.lineTo(-20, -74);
      g2.lineTo(-44, -76);
      g2.lineTo(-38, -18);
      g2.lineTo(-58, -14);
      g2.lineTo(-58, 14);
      g2.lineTo(-38, 18);
      g2.lineTo(-44, 76);
      g2.lineTo(-20, 74);
      g2.lineTo(10, 16);
      g2.closePath();
      g2.fill();
      g2.stroke();
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.moveTo(-6, -22);
      g2.lineTo(-28, -66);
      g2.moveTo(-6, 22);
      g2.lineTo(-28, 66);
      g2.stroke();
      g2.fillStyle = "#4a5066";
      g2.beginPath();
      g2.ellipse(4, 0, 44, 13, 0, 0, 7);
      g2.fill();
      g2.stroke();
      for (const yy of [-34, 0, 34]) {
        g2.fillStyle = "#ff5a2a";
        g2.shadowColor = "#ff8a2a";
        g2.shadowBlur = 10;
        g2.beginPath();
        g2.arc(-10, yy, 5, 0, 7);
        g2.fill();
        g2.shadowBlur = 0;
      }
      g2.fillStyle = "#7df1ff";
      g2.beginPath();
      g2.ellipse(30, 0, 9, 5, 0, 0, 7);
      g2.fill();
      g2.restore();
      return;
    }
    const mp = t.tiers ? t.tiers.indexOf(Math.max(...t.tiers)) : 0, mx = t.tiers ? Math.max(...t.tiers) : 0;
    const body = mx < 3 ? "#d8e2ee" : ["#ffd23a", "#e04a3a", "#9fb4c8"][mp], sc = 1.25 + mx * 0.08;
    g2.save();
    g2.translate(x + 4, y + 22);
    g2.globalAlpha = 0.25;
    g2.fillStyle = "#000";
    g2.beginPath();
    g2.ellipse(0, 0, 16 * sc, 6 * sc, 0, 0, 7);
    g2.fill();
    g2.restore();
    g2.save();
    g2.translate(x, y);
    g2.rotate(ang);
    g2.scale(sc, sc);
    g2.strokeStyle = "rgba(255,255,255,.4)";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(-8, -15);
    g2.lineTo(-34, -15);
    g2.moveTo(-8, 15);
    g2.lineTo(-34, 15);
    g2.stroke();
    g2.fillStyle = body;
    g2.strokeStyle = "#1a2233";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(18, 0);
    g2.lineTo(-12, -4);
    g2.lineTo(-12, 4);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.beginPath();
    g2.moveTo(6, 0);
    g2.lineTo(-6, -17);
    g2.lineTo(-11, -17);
    g2.lineTo(-7, 0);
    g2.lineTo(-11, 17);
    g2.lineTo(-6, 17);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.beginPath();
    g2.moveTo(-10, 0);
    g2.lineTo(-16, -6);
    g2.lineTo(-17, 6);
    g2.closePath();
    g2.fill();
    g2.stroke();
    if (mx >= 5) {
      g2.fillStyle = "#ffffff";
      g2.shadowColor = body;
      g2.shadowBlur = 12;
      g2.beginPath();
      g2.arc(-12, 0, 3, 0, 7);
      g2.fill();
      g2.shadowBlur = 0;
    }
    g2.fillStyle = "#3a7bd5";
    g2.beginPath();
    g2.arc(6, 0, 2.6, 0, 7);
    g2.fill();
    g2.restore();
  }
  function drawShock(g2, t, tm, col) {
    g2.save();
    g2.strokeStyle = col || "#7df1ff";
    g2.shadowColor = col || "#3aa0ff";
    g2.shadowBlur = 10;
    g2.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a0 = tm * 6 + i * 2.1;
      g2.beginPath();
      for (let j = 0; j <= 6; j++) {
        const a = a0 + j * 0.25, r = 26 + (j % 2 ? 6 : -4);
        g2.lineTo(t.x + Math.cos(a) * r, t.y - 20 + Math.sin(a) * r * 0.8);
      }
      g2.stroke();
    }
    g2.restore();
  }
  var HEROFX = { lv10: 0, lv20: 0 };
  function heroEvo(g2, t, f, time, alpha2) {
    const lv = t.lvl || 1;
    if (lv < 10) return;
    HEROFX.lv10++;
    const pulse = 0.55 + 0.45 * Math.sin(time * 4);
    const sil = g2.createLinearGradient(-f, 0, f, 0);
    sil.addColorStop(0, "#9aa6b8");
    sil.addColorStop(0.5, "#ffffff");
    sil.addColorStop(1, "#9aa6b8");
    g2.strokeStyle = sil;
    g2.lineWidth = 3;
    g2.beginPath();
    g2.ellipse(0, 6, f + 7, f * 0.48 + 4, 0, 0, 7);
    g2.stroke();
    g2.fillStyle = "#e6ecf5";
    for (let i = 0; i < 4; i++) {
      const a = i * 1.5708 + 0.785;
      const x = Math.cos(a) * (f + 7), y = 6 + Math.sin(a) * (f * 0.48 + 4);
      g2.beginPath();
      g2.moveTo(x, y - 4);
      g2.lineTo(x + 3, y);
      g2.lineTo(x, y + 4);
      g2.lineTo(x - 3, y);
      g2.closePath();
      g2.fill();
    }
    g2.globalAlpha = alpha2 * pulse * 0.8;
    g2.strokeStyle = "#9fefff";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.ellipse(0, 6, f + 12 + pulse * 4, f * 0.48 + 7 + pulse * 2, 0, 0, 7);
    g2.stroke();
    g2.globalAlpha = alpha2;
    if (lv < 20) return;
    HEROFX.lv20++;
    const rg = g2.createRadialGradient(0, -24, 6, 0, -24, f * 3.4);
    rg.addColorStop(0, "rgba(255,226,122,.55)");
    rg.addColorStop(1, "rgba(255,200,60,0)");
    g2.fillStyle = rg;
    g2.globalAlpha = alpha2 * (0.7 + 0.3 * pulse);
    g2.beginPath();
    g2.arc(0, -24, f * 3.4, 0, 7);
    g2.fill();
    g2.globalAlpha = alpha2;
    g2.strokeStyle = "#ffd23a";
    g2.lineWidth = 3;
    g2.shadowColor = "#ffd23a";
    g2.shadowBlur = 12;
    g2.beginPath();
    g2.ellipse(0, 6, f + 16, f * 0.48 + 9, 0, 0, 7);
    g2.stroke();
    g2.beginPath();
    g2.ellipse(0, -68, 13, 4, 0, 0, 7);
    g2.stroke();
    g2.shadowBlur = 0;
    for (let i = 0; i < 6; i++) {
      const a = time * 1.6 + i * 1.047, x = Math.cos(a) * (f + 20), y = -22 + Math.sin(a) * (f * 0.5 + 10);
      g2.fillStyle = i % 2 ? "#fff4c0" : "#ffd23a";
      g2.save();
      g2.translate(x, y);
      g2.rotate(time * 3 + i);
      g2.beginPath();
      for (let j = 0; j < 8; j++) {
        const r = j % 2 ? 1.6 : 4.2, b = j * 0.785;
        g2.lineTo(Math.cos(b) * r, Math.sin(b) * r);
      }
      g2.closePath();
      g2.fill();
      g2.restore();
    }
  }
  function drawGun(g2, t, tm) {
    const ang = t.gang ?? -Math.PI / 2, n = t.eff && t.eff.barrels || 1, big = t.paragon ? 1.4 : 1;
    g2.save();
    g2.translate(t.x, t.y - 22);
    g2.fillStyle = "#2a2e36";
    g2.strokeStyle = "#0b0d12";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.arc(0, 0, 13 * big, 0, 7);
    g2.fill();
    g2.stroke();
    g2.fillStyle = "#8a929f";
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      g2.beginPath();
      g2.arc(Math.cos(a) * 9 * big, Math.sin(a) * 9 * big, 1.4, 0, 7);
      g2.fill();
    }
    const angs = t.bang && t.bang.length ? t.bang : null;
    for (let i = 0; i < Math.min(n, 6); i++) {
      g2.save();
      g2.rotate(angs ? angs[i % angs.length] : ang);
      const off = angs ? 0 : (i - (Math.min(n, 6) - 1) / 2) * 5 * big;
      const rec = (t.anim || 0) * 4;
      g2.fillStyle = t.paragon ? "#5a1a22" : "#3c424e";
      g2.strokeStyle = "#0b0d12";
      g2.lineWidth = 1.5;
      g2.fillRect(6 - rec, off - 3 * big, 26 * big, 6 * big);
      g2.strokeRect(6 - rec, off - 3 * big, 26 * big, 6 * big);
      g2.fillStyle = t.paragon ? "#ff3a4a" : "#ffb02e";
      g2.fillRect(28 * big - rec, off - 2, 4, 4);
      g2.restore();
    }
    g2.fillStyle = t.paragon ? "#ff3a4a" : "#ffd23a";
    g2.beginPath();
    g2.arc(0, 0, 4, 0, 7);
    g2.fill();
    g2.restore();
  }
  function drawBeams(g2, G2, tm, sel) {
    for (const t of G2.towers) {
      const v = t.beamVis;
      if (v && v.until > G2.time) {
        g2.save();
        g2.lineCap = "round";
        g2.globalAlpha = 0.35;
        g2.strokeStyle = v.col;
        g2.lineWidth = v.w * 2.2;
        g2.beginPath();
        g2.moveTo(v.x0, v.y0);
        g2.lineTo(v.x1, v.y1);
        g2.stroke();
        g2.globalAlpha = 0.9;
        g2.shadowColor = v.col;
        g2.shadowBlur = 18;
        g2.lineWidth = v.w * (0.9 + 0.15 * Math.sin(tm * 40));
        g2.stroke();
        g2.strokeStyle = "#ffffff";
        g2.shadowBlur = 0;
        g2.lineWidth = Math.max(2, v.w * 0.3);
        g2.stroke();
        g2.restore();
      }
      if (t.def.gun && (t.mode || 0) % 3 === 1 && t.lockX !== void 0) {
        g2.save();
        g2.globalAlpha = t === sel ? 0.95 : 0.5;
        g2.strokeStyle = "#ff5a5a";
        g2.lineWidth = 2;
        g2.beginPath();
        g2.arc(t.lockX, t.lockY, 14, 0, 7);
        g2.moveTo(t.lockX - 22, t.lockY);
        g2.lineTo(t.lockX - 6, t.lockY);
        g2.moveTo(t.lockX + 6, t.lockY);
        g2.lineTo(t.lockX + 22, t.lockY);
        g2.moveTo(t.lockX, t.lockY - 22);
        g2.lineTo(t.lockX, t.lockY - 6);
        g2.moveTo(t.lockX, t.lockY + 6);
        g2.lineTo(t.lockX, t.lockY + 22);
        g2.stroke();
        g2.restore();
      }
    }
  }
  function previewRing(g2, t, r) {
    g2.save();
    g2.setLineDash([10, 7]);
    g2.lineDashOffset = -performance.now() / 40;
    g2.strokeStyle = "#5ff0ff";
    g2.lineWidth = 3;
    g2.shadowColor = "#5ff0ff";
    g2.shadowBlur = 8;
    g2.beginPath();
    g2.arc(t.x, t.y, Math.min(r, 1500), 0, 7);
    g2.stroke();
    g2.restore();
  }
  var COS = { neon: false, gold: false, star: false, royal: false, drawn: 0 };
  function drawStar(g2, p, tm) {
    if (!["jav", "bolt", "shard", "bullet", "shuriken", "thorn"].includes(p.kind)) return;
    const s = 3 + Math.sin(tm * 20 + p.x) * 1.2;
    g2.save();
    g2.translate(p.x - p.vx * 0.012, p.y - p.vy * 0.012);
    g2.rotate(tm * 6);
    g2.fillStyle = "#fffbe0";
    g2.shadowColor = "#ffe27a";
    g2.shadowBlur = 8;
    g2.beginPath();
    for (let j = 0; j < 8; j++) {
      const r = j % 2 ? s * 0.35 : s * 1.5, a = j * 0.785;
      g2.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g2.closePath();
    g2.fill();
    g2.restore();
    COS.drawn++;
  }
  function drawSentries(g2, G2, tm) {
    for (const s of G2.sentries || []) {
      const sc = s.mega ? 1.9 : 1, blink = s.boom && s.life < 1.5 && Math.sin(tm * 24) > 0;
      g2.save();
      g2.translate(s.x, s.y);
      g2.scale(sc, sc);
      g2.fillStyle = "rgba(0,0,0,.3)";
      g2.beginPath();
      g2.ellipse(0, 4, 12, 4, 0, 0, 7);
      g2.fill();
      g2.strokeStyle = "#2a2e36";
      g2.lineWidth = 2.5;
      g2.beginPath();
      g2.moveTo(0, -6);
      g2.lineTo(-9, 4);
      g2.moveTo(0, -6);
      g2.lineTo(9, 4);
      g2.moveTo(0, -6);
      g2.lineTo(0, 5);
      g2.stroke();
      if (s.mega) {
        g2.shadowColor = s.col;
        g2.shadowBlur = 12;
      }
      g2.fillStyle = blink ? "#ffffff" : s.col;
      g2.strokeStyle = "#11141a";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.arc(0, -10, 6.5, 0, 7);
      g2.fill();
      g2.stroke();
      g2.shadowBlur = 0;
      g2.save();
      g2.translate(0, -10);
      g2.rotate(s.ang || 0);
      g2.fillStyle = "#3c424e";
      g2.fillRect(3, -2, 10, 4);
      g2.restore();
      g2.restore();
    }
  }
  function drawBoost(g2, t, tm, gt) {
    if (t.overclock > gt) {
      g2.save();
      g2.translate(t.x, t.y - 26);
      g2.rotate(tm * 1.5);
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 3;
      g2.shadowColor = "#ffd23a";
      g2.shadowBlur = 10;
      g2.beginPath();
      g2.arc(0, 0, 30, 0, 7);
      g2.stroke();
      g2.fillStyle = "#ffd23a";
      for (let i = 0; i < 12; i++) {
        g2.save();
        g2.rotate(i * 0.5236);
        g2.fillRect(28, -3, 7, 6);
        g2.restore();
      }
      g2.restore();
    }
    const n = t.ubStacks || t.selfStacks;
    if (n) {
      const lab = (t.ubStacks ? "UB " : "OC ") + n;
      g2.save();
      g2.font = "800 11px system-ui, sans-serif";
      const w = g2.measureText(lab).width + 10;
      g2.fillStyle = t.ubStacks >= 10 || t.selfStacks >= 10 ? "#ffd23a" : "#1d2d50";
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.roundRect(t.x + 12, t.y - 70, w, 16, 6);
      g2.fill();
      g2.stroke();
      g2.fillStyle = t.ubStacks >= 10 || t.selfStacks >= 10 ? "#1a1200" : "#ffe27a";
      g2.fillText(lab, t.x + 17, t.y - 58);
      g2.restore();
    }
  }
  function drawHelipad(g2, t, tm) {
    g2.save();
    g2.translate(t.x, t.y + 8);
    g2.fillStyle = "rgba(0,0,0,.3)";
    g2.beginPath();
    g2.ellipse(2, 4, 42, 17, 0, 0, 7);
    g2.fill();
    g2.fillStyle = "#3a3f48";
    g2.strokeStyle = "#ffd23a";
    g2.lineWidth = 3;
    g2.beginPath();
    g2.ellipse(0, 0, 40, 16, 0, 0, 7);
    g2.fill();
    g2.stroke();
    g2.strokeStyle = "#f2f2e6";
    g2.lineWidth = 3;
    g2.beginPath();
    g2.moveTo(-30, -2);
    g2.lineTo(-22, -2);
    g2.moveTo(-26, -7);
    g2.lineTo(-26, 3);
    g2.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785, on = Math.floor(tm * 4 + i) % 8 === 0;
      g2.fillStyle = on ? "#7dff8a" : "#2a6a3a";
      g2.beginPath();
      g2.arc(Math.cos(a) * 34, Math.sin(a) * 13, 1.8, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function heliBody(g2, x, y, ang, sc, body, tm) {
    g2.save();
    g2.translate(x + 8 * sc, y + 26 * sc);
    g2.globalAlpha = 0.22;
    g2.fillStyle = "#000";
    g2.beginPath();
    g2.ellipse(0, 0, 26 * sc, 9 * sc, 0, 0, 7);
    g2.fill();
    g2.restore();
    g2.save();
    g2.translate(x, y);
    g2.rotate(ang);
    g2.scale(sc, sc);
    g2.fillStyle = shade(body, -0.25);
    g2.strokeStyle = "#14161c";
    g2.lineWidth = 1.5;
    g2.beginPath();
    g2.moveTo(-8, -3);
    g2.lineTo(-38, -2);
    g2.lineTo(-38, 2);
    g2.lineTo(-8, 4);
    g2.closePath();
    g2.fill();
    g2.stroke();
    g2.fillStyle = body;
    g2.beginPath();
    g2.roundRect(-42, -9, 8, 18, 2);
    g2.fill();
    g2.stroke();
    const tr = tm * 40;
    g2.strokeStyle = "rgba(230,240,255,.85)";
    g2.lineWidth = 1.6;
    g2.beginPath();
    g2.moveTo(-38 + Math.cos(tr) * 7, Math.sin(tr) * 7);
    g2.lineTo(-38 - Math.cos(tr) * 7, -Math.sin(tr) * 7);
    g2.stroke();
    g2.strokeStyle = "#22252c";
    g2.lineWidth = 2.2;
    g2.beginPath();
    g2.moveTo(-10, 13);
    g2.lineTo(16, 13);
    g2.moveTo(-10, -13);
    g2.lineTo(16, -13);
    g2.stroke();
    const grd = g2.createLinearGradient(0, -12, 0, 12);
    grd.addColorStop(0, shade(body, 0.35));
    grd.addColorStop(1, shade(body, -0.35));
    g2.fillStyle = grd;
    g2.strokeStyle = "#14161c";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.ellipse(2, 0, 21, 11.5, 0, 0, 7);
    g2.fill();
    g2.stroke();
    g2.fillStyle = "rgba(140,220,255,.92)";
    g2.beginPath();
    g2.ellipse(13, 0, 8, 6.5, 0, 0, 7);
    g2.fill();
    g2.fillStyle = "rgba(255,255,255,.65)";
    g2.beginPath();
    g2.ellipse(15, -2.5, 3, 2, 0, 0, 7);
    g2.fill();
    g2.restore();
    g2.save();
    g2.translate(x, y);
    g2.scale(sc, sc);
    g2.fillStyle = "rgba(220,235,255,.13)";
    g2.beginPath();
    g2.arc(0, 0, 31, 0, 7);
    g2.fill();
    const ra = tm * 26;
    g2.strokeStyle = "rgba(28,32,40,.88)";
    g2.lineWidth = 3.6;
    g2.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const a = ra + i * 1.5708;
      g2.beginPath();
      g2.moveTo(0, 0);
      g2.lineTo(Math.cos(a) * 31, Math.sin(a) * 31);
      g2.stroke();
    }
    g2.strokeStyle = "rgba(255,255,255,.18)";
    g2.lineWidth = 1;
    g2.beginPath();
    g2.arc(0, 0, 29, ra, ra + 1.2);
    g2.stroke();
    g2.fillStyle = "#ffd23a";
    g2.beginPath();
    g2.arc(0, 0, 3.8, 0, 7);
    g2.fill();
    g2.restore();
  }
  function drawHeli(g2, t, tm, sel) {
    if (t.hx === void 0) return;
    const e = t.eff || t.base, mt = Math.max(...t.tiers), mp = t.tiers.indexOf(mt);
    const body = t.paragon ? "#3a2a6a" : mt >= 4 && mp === 0 ? "#4a5a2a" : mt >= 4 && mp === 1 ? "#7a6a3a" : mt >= 4 && mp === 2 ? "#2a4a72" : "#c0392b";
    const sc = t.paragon ? 1.9 : mt >= 5 ? 1.45 : mt >= 4 ? 1.25 : mt >= 3 ? 1.1 : 1;
    if (sel && (t.mode || 0) % 3 === 2 && t.lockX !== void 0) {
      g2.save();
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 2;
      g2.setLineDash([5, 4]);
      g2.beginPath();
      g2.arc(t.lockX, t.lockY, 16, 0, 7);
      g2.stroke();
      g2.setLineDash([]);
      g2.beginPath();
      g2.moveTo(t.lockX - 22, t.lockY);
      g2.lineTo(t.lockX + 22, t.lockY);
      g2.moveTo(t.lockX, t.lockY - 22);
      g2.lineTo(t.lockX, t.lockY + 22);
      g2.stroke();
      g2.restore();
    }
    if (e.rotor) {
      g2.save();
      g2.strokeStyle = "rgba(255,110,70,.5)";
      g2.lineWidth = 2;
      g2.setLineDash([6, 5]);
      g2.lineDashOffset = -tm * 60;
      g2.beginPath();
      g2.arc(t.hx, t.hy, e.rotor.r, 0, 7);
      g2.stroke();
      g2.restore();
    }
    if (e.shove) {
      g2.save();
      g2.fillStyle = "rgba(120,200,255,.08)";
      g2.beginPath();
      g2.arc(t.hx, t.hy, e.shove.r, 0, 7);
      g2.fill();
      g2.restore();
    }
    if (t.minisOn) for (let i = 0; i < t.minisOn; i++) {
      const q = miniPos(t, i, t.minisOn);
      heliBody(g2, q[0], q[1], t.hang || 0, t.paragon ? 0.95 : 0.55, t.paragon ? "#5a3a9a" : "#2a4a72", tm + i * 0.3);
    }
    heliBody(g2, t.hx, t.hy, t.hang || 0, sc, body, tm);
    if (t.paragon) {
      g2.save();
      g2.strokeStyle = "rgba(197,140,255,.6)";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.arc(t.hx, t.hy, 66 + Math.sin(tm * 4) * 4, 0, 7);
      g2.stroke();
      g2.restore();
    }
  }
  function drawMarines(g2, G2, tm) {
    for (const m of G2.marines || []) {
      g2.save();
      g2.translate(m.x, m.y);
      g2.fillStyle = "rgba(0,0,0,.3)";
      g2.beginPath();
      g2.ellipse(0, 12, 14, 5, 0, 0, 7);
      g2.fill();
      g2.fillStyle = "#3d5a2a";
      g2.strokeStyle = "#14161c";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.roundRect(-7, -6, 14, 17, 4);
      g2.fill();
      g2.stroke();
      g2.fillStyle = "#e0b48a";
      g2.beginPath();
      g2.arc(0, -11, 6, 0, 7);
      g2.fill();
      g2.stroke();
      g2.fillStyle = "#2a3a1e";
      g2.beginPath();
      g2.arc(0, -12.5, 6.8, 3.14, 0);
      g2.fill();
      g2.rotate(m.ang || 0);
      g2.fillStyle = "#1d1f24";
      g2.fillRect(2, -2, 22, 4);
      g2.restore();
      const f = Math.max(0, (m.until - G2.time) / 30);
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.arc(m.x, m.y, 20, -1.57, -1.57 + 6.283 * f);
      g2.stroke();
    }
  }
  function drawCrate(g2, f) {
    const p = 1 - f.life / f.max, y = f.y - 60 * (1 - Math.min(1, p * 1.6));
    g2.save();
    g2.globalAlpha = Math.min(1, f.life * 2);
    g2.translate(f.x, y);
    if (p < 0.62) {
      g2.fillStyle = "#e8e2d0";
      g2.strokeStyle = "#5a5040";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.arc(0, -26, 18, 3.14, 0);
      g2.fill();
      g2.stroke();
      g2.beginPath();
      g2.moveTo(-18, -26);
      g2.lineTo(-7, -6);
      g2.moveTo(18, -26);
      g2.lineTo(7, -6);
      g2.stroke();
    }
    g2.fillStyle = "#a8763a";
    g2.strokeStyle = "#4a2e10";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.rect(-11, -8, 22, 17);
    g2.fill();
    g2.stroke();
    g2.beginPath();
    g2.moveTo(-11, -8);
    g2.lineTo(11, 9);
    g2.moveTo(11, -8);
    g2.lineTo(-11, 9);
    g2.stroke();
    g2.restore();
  }
  var SYM = { on: false, drawn: 0 };
  var SYMS = { red: "circle", blue: "tri", green: "square", yellow: "diamond", pink: "star", black: "hex", white: "cross", purple: "plus", lead: "bar", zebra: "stripes", rainbow: "ring", ceramic: "oct" };
  function drawSym(g2, b) {
    if (b.dead || b.type === "boss") return;
    const d = BT[b.type];
    g2.save();
    g2.translate(b.x, b.y);
    g2.lineWidth = 2.2;
    g2.strokeStyle = "#000";
    g2.fillStyle = "#fff";
    g2.lineJoin = "round";
    if (d.moab) {
      const r = 13;
      g2.beginPath();
      g2.arc(0, 0, r, 0, 7);
      g2.fill();
      g2.stroke();
      g2.fillStyle = "#000";
      g2.font = "900 15px system-ui,sans-serif";
      g2.textAlign = "center";
      g2.textBaseline = "middle";
      g2.fillText({ moab: "M", bfb: "B", zomg: "Z", ddt: "D", bad: "X" }[b.type] || "?", 0, 1);
    } else {
      const r = Math.max(5.5, d.r * 0.5), s = SYMS[b.type];
      g2.beginPath();
      const poly = (pts) => {
        pts.forEach((p, i) => i ? g2.lineTo(p[0], p[1]) : g2.moveTo(p[0], p[1]));
        g2.closePath();
      };
      const plus = (rot) => {
        const w = r * 0.36, P2 = [[-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w], [w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w]];
        poly(P2.map(([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]));
      };
      if (s === "circle") g2.arc(0, 0, r * 0.85, 0, 7);
      else if (s === "tri") poly([[0, -r], [r * 0.95, r * 0.75], [-r * 0.95, r * 0.75]]);
      else if (s === "square") g2.rect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
      else if (s === "diamond") poly([[0, -r], [r, 0], [0, r], [-r, 0]]);
      else if (s === "star") {
        const P2 = [];
        for (let i = 0; i < 10; i++) {
          const a = -1.5708 + i * 0.6283, q = i % 2 ? r * 0.45 : r;
          P2.push([Math.cos(a) * q, Math.sin(a) * q]);
        }
        poly(P2);
      } else if (s === "hex" || s === "oct") {
        const n = s === "hex" ? 6 : 8, P2 = [];
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.283 + (n === 8 ? 0.39 : 0);
          P2.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        poly(P2);
      } else if (s === "cross") plus(0.785);
      else if (s === "plus") plus(0);
      else if (s === "bar") g2.rect(-r, -r * 0.32, r * 2, r * 0.64);
      else if (s === "stripes") {
        g2.rect(-r, -r * 0.75, r * 2, r * 0.5);
        g2.rect(-r, r * 0.25, r * 2, r * 0.5);
      } else if (s === "ring") {
        g2.arc(0, 0, r, 0, 7);
        g2.moveTo(r * 0.45, 0);
        g2.arc(0, 0, r * 0.45, 0, 7, true);
      }
      g2.fill("evenodd");
      g2.stroke();
      if (b.camo) {
        g2.setLineDash([3, 3]);
        g2.strokeStyle = "#fff";
        g2.lineWidth = 2;
        g2.beginPath();
        g2.arc(0, 0, r + 5, 0, 7);
        g2.stroke();
      }
    }
    g2.restore();
    SYM.drawn++;
  }
  function drawBeam2(g2, f) {
    g2.save();
    g2.globalAlpha = Math.max(0, f.life / f.max);
    g2.strokeStyle = f.col;
    g2.lineWidth = f.w || 4;
    g2.shadowColor = f.col;
    g2.shadowBlur = 10;
    g2.lineCap = "round";
    g2.beginPath();
    g2.moveTo(f.x, f.y);
    g2.lineTo(f.x2, f.y2);
    g2.stroke();
    g2.restore();
  }
  function drawCrater(g2, c) {
    g2.save();
    g2.globalAlpha = Math.min(1, c.life / 1.5) * 0.55;
    g2.translate(c.x, c.y);
    const gr = g2.createRadialGradient(0, 0, 2, 0, 0, c.r);
    gr.addColorStop(0, "rgba(20,12,8,.95)");
    gr.addColorStop(0.6, "rgba(55,32,18,.6)");
    gr.addColorStop(1, "rgba(60,40,20,0)");
    g2.fillStyle = gr;
    g2.beginPath();
    g2.ellipse(0, 0, c.r, c.r * 0.7, 0, 0, 7);
    g2.fill();
    g2.restore();
  }
  function drawFirePool(g2, f) {
    const tm = performance.now() / 1e3, k = Math.min(1, f.life / 0.8);
    g2.save();
    g2.translate(f.x, f.y);
    g2.globalAlpha = 0.88 * k;
    const gr = g2.createRadialGradient(0, 0, 4, 0, 0, f.r);
    gr.addColorStop(0, "rgba(255,240,150,.95)");
    gr.addColorStop(0.35, "rgba(255,140,30,.85)");
    gr.addColorStop(0.8, "rgba(200,40,10,.55)");
    gr.addColorStop(1, "rgba(120,20,0,0)");
    g2.fillStyle = gr;
    g2.beginPath();
    g2.ellipse(0, 0, f.r, f.r * 0.72, 0, 0, 7);
    g2.fill();
    for (let i = 0; i < 11; i++) {
      const a = i * 0.571 + tm * 0.6, rr = f.r * 0.6 * (0.35 + 0.65 * (i * 37 % 10) / 10), x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.7, h = 10 + 8 * Math.sin(tm * 9 + i * 1.7);
      g2.fillStyle = i % 2 ? "rgba(255,205,70,.92)" : "rgba(255,110,20,.88)";
      g2.beginPath();
      g2.moveTo(x - 5, y);
      g2.quadraticCurveTo(x, y - h * 1.7, x + 5, y);
      g2.fill();
    }
    g2.restore();
  }
  function drawCarriage(g2, t, tm) {
    const ang = t.gang ?? -1.2, sc = t.paragon ? 1.3 : 1;
    g2.save();
    g2.translate(t.x, t.y + 6);
    g2.scale(sc, sc);
    g2.fillStyle = "rgba(0,0,0,.3)";
    g2.beginPath();
    g2.ellipse(2, 8, 40, 13, 0, 0, 7);
    g2.fill();
    const bar = t.paragon ? 3 : 1, rec = (t.anim || 0) * 6;
    for (let i = 0; i < bar; i++) {
      g2.save();
      g2.translate((i - (bar - 1) / 2) * 13, -6);
      g2.rotate(Math.cos(ang) < 0 ? -2.25 : -0.9);
      g2.fillStyle = t.paragon ? "#5a4a8a" : "#3a3f48";
      g2.strokeStyle = "#14161c";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.roundRect(-6 - rec, -7, 36, 14, 5);
      g2.fill();
      g2.stroke();
      g2.fillStyle = "#c9a04a";
      g2.fillRect(12 - rec, -7, 4, 14);
      g2.fillStyle = "#111";
      g2.beginPath();
      g2.ellipse(30 - rec, 0, 3, 7, 0, 0, 7);
      g2.fill();
      g2.restore();
    }
    g2.fillStyle = "#5a4430";
    g2.strokeStyle = "#1a120a";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.roundRect(-30, -4, 60, 13, 4);
    g2.fill();
    g2.stroke();
    for (const sx of [-22, 22]) {
      g2.fillStyle = "#2a2622";
      g2.beginPath();
      g2.arc(sx, 10, 9, 0, 7);
      g2.fill();
      g2.stroke();
      g2.strokeStyle = "#6a5a3a";
      g2.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) {
        const a = k * 0.785;
        g2.beginPath();
        g2.moveTo(sx + Math.cos(a) * 7, 10 + Math.sin(a) * 7);
        g2.lineTo(sx - Math.cos(a) * 7, 10 - Math.sin(a) * 7);
        g2.stroke();
      }
      g2.strokeStyle = "#1a120a";
      g2.lineWidth = 2;
      g2.fillStyle = "#c9a04a";
      g2.beginPath();
      g2.arc(sx, 10, 2.5, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function drawShells(g2, G2, tm, sel) {
    for (const t of G2.towers) if (t.def.mortar && t.lockX !== void 0) {
      const p = 0.5 + 0.5 * Math.sin(tm * 5), on = t === sel, R2 = Math.min(170, t.eff && t.eff.splash || 40);
      g2.save();
      g2.translate(t.lockX, t.lockY);
      g2.strokeStyle = "rgba(255,170,40," + (on ? 0.95 : 0.6) + ")";
      g2.lineWidth = on ? 3 : 2;
      g2.setLineDash([8, 6]);
      g2.lineDashOffset = -tm * 30;
      g2.beginPath();
      g2.arc(0, 0, R2 * (0.92 + 0.08 * p), 0, 7);
      g2.stroke();
      g2.setLineDash([]);
      g2.beginPath();
      g2.arc(0, 0, 10 + 4 * p, 0, 7);
      g2.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * 1.5708 + tm * 0.8;
        g2.beginPath();
        g2.moveTo(Math.cos(a) * 15, Math.sin(a) * 15);
        g2.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
        g2.stroke();
      }
      g2.fillStyle = "rgba(255,150,30," + (0.18 + 0.18 * p) + ")";
      g2.beginPath();
      g2.arc(0, 0, 8, 0, 7);
      g2.fill();
      g2.restore();
    }
    for (const s of G2.shells || []) {
      if (s.p < 0) continue;
      const p = Math.min(1, s.p), x = s.x0 + (s.x - s.x0) * p, y = s.y0 + (s.y - s.y0) * p, h = Math.sin(Math.PI * p) * (80 + Math.hypot(s.x - s.x0, s.y - s.y0) * 0.25);
      g2.fillStyle = "rgba(0,0,0,.25)";
      g2.beginPath();
      g2.ellipse(x, y, 6, 3, 0, 0, 7);
      g2.fill();
      g2.fillStyle = s.big ? "#ffb02e" : "#2a2a2e";
      g2.strokeStyle = "#ffd27a";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.arc(x, y - h, s.big ? 8 : 6, 0, 7);
      g2.fill();
      g2.stroke();
    }
  }
  function drawStance(g2, t, tm, gt) {
    const nova = t.novaT > gt, lunar = t.stance === 1, cols = nova ? ["#ffd23a", "#9fd8ff"] : lunar ? ["#9fd8ff", "#e6f6ff"] : ["#ffd23a", "#ff8a2a"];
    g2.save();
    g2.translate(t.x, t.y + 4);
    if (!lunar || nova) {
      g2.fillStyle = "rgba(255,210,60,.22)";
      g2.beginPath();
      g2.ellipse(0, 0, 32, 13, 0, 0, 7);
      g2.fill();
    }
    if (lunar || nova) {
      g2.fillStyle = "rgba(160,210,255,.24)";
      g2.beginPath();
      g2.ellipse(0, 0, 27, 11, 0, 0, 7);
      g2.fill();
    }
    for (let i = 0; i < (nova ? 2 : 1); i++) {
      g2.save();
      g2.strokeStyle = cols[i];
      g2.globalAlpha = 0.85;
      g2.lineWidth = 3;
      g2.setLineDash(lunar && !nova ? [14, 8] : [4, 6]);
      g2.lineDashOffset = tm * (i ? -40 : 40);
      g2.beginPath();
      g2.ellipse(0, 0, 36 + i * 9, 15 + i * 4, 0, 0, 7);
      g2.stroke();
      g2.restore();
    }
    if (t.eclipseT > gt) {
      g2.strokeStyle = "rgba(255,255,255,.75)";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.ellipse(0, 0, 48 + 4 * Math.sin(tm * 8), 19, 0, 0, 7);
      g2.stroke();
    }
    g2.restore();
    g2.save();
    g2.translate(t.x + 24, t.y - 56);
    if (!lunar || nova) {
      g2.fillStyle = "#ffd23a";
      g2.shadowColor = "#ffb02e";
      g2.shadowBlur = 8;
      g2.beginPath();
      g2.arc(0, 0, 6, 0, 7);
      g2.fill();
      g2.strokeStyle = "#ffd23a";
      g2.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785 + tm;
        g2.beginPath();
        g2.moveTo(Math.cos(a) * 8.5, Math.sin(a) * 8.5);
        g2.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
        g2.stroke();
      }
    }
    if (lunar || nova) {
      g2.translate(nova ? -30 : 0, 0);
      g2.shadowColor = "#9fd8ff";
      g2.shadowBlur = 8;
      g2.fillStyle = "#e6f3ff";
      g2.beginPath();
      g2.arc(0, 0, 7.5, 0, 7);
      g2.arc(3.5, -2.5, 6.2, 0, 7, true);
      g2.fill("evenodd");
    }
    g2.restore();
  }
  function rrect13(g2, x, y, w, h, r) {
    g2.beginPath();
    g2.moveTo(x + r, y);
    g2.arcTo(x + w, y, x + w, y + h, r);
    g2.arcTo(x + w, y + h, x, y + h, r);
    g2.arcTo(x, y + h, x, y, r);
    g2.arcTo(x, y, x + w, y, r);
    g2.closePath();
  }
  function drawFrost(g2, map, R2, tw) {
    const lg = g2.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, "#eef6fc");
    lg.addColorStop(1, "#c3d6e8");
    g2.fillStyle = lg;
    g2.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      g2.fillStyle = R2() < 0.5 ? "rgba(255,255,255,.6)" : "rgba(110,140,180,.12)";
      g2.fillRect(R2() * W, R2() * H, 2, 2);
    }
    for (const side of [0, 1]) {
      g2.fillStyle = "#8c9db3";
      g2.beginPath();
      g2.moveTo(0, side ? H : 0);
      for (let x = 0; x <= W; x += 40) g2.lineTo(x, side ? H - 14 - R2() * 16 : 14 + R2() * 16);
      g2.lineTo(W, side ? H : 0);
      g2.closePath();
      g2.fill();
      g2.fillStyle = "rgba(255,255,255,.7)";
      g2.beginPath();
      g2.moveTo(0, side ? H - 10 : 10);
      for (let x = 0; x <= W; x += 40) g2.lineTo(x, side ? H - 8 - R2() * 6 : 8 + R2() * 6);
      g2.lineTo(W, side ? H - 10 : 10);
      g2.lineTo(W, side ? H : 0);
      g2.lineTo(0, side ? H : 0);
      g2.fill();
    }
    for (const o of map.obstacles) if (o.k === "river") {
      const [x, y, w, h] = o.r;
      g2.fillStyle = "#7d97b0";
      g2.fillRect(x - 7, y, w + 14, h);
      const rg = g2.createLinearGradient(x, 0, x + w, 0);
      rg.addColorStop(0, "#9fcfe8");
      rg.addColorStop(0.5, "#dff4fd");
      rg.addColorStop(1, "#9fcfe8");
      g2.fillStyle = rg;
      g2.fillRect(x, y, w, h);
      g2.strokeStyle = "rgba(255,255,255,.75)";
      g2.lineWidth = 1.4;
      for (let i = 0; i < 22; i++) {
        let px2 = x + R2() * w, py2 = R2() * h;
        g2.beginPath();
        g2.moveTo(px2, py2);
        for (let k = 0; k < 3; k++) {
          px2 = Math.max(x, Math.min(x + w, px2 + (R2() - 0.5) * 24));
          py2 += R2() * 26;
          g2.lineTo(px2, py2);
        }
        g2.stroke();
      }
    }
    for (const o of map.obstacles) if (o.k === "water") {
      const [x, y, r] = o.c;
      g2.fillStyle = "#e8f6ff";
      g2.beginPath();
      g2.arc(x, y, r + 7, 0, 7);
      g2.fill();
      const wg = g2.createRadialGradient(x, y, r * 0.2, x, y, r);
      wg.addColorStop(0, "#3f8fc8");
      wg.addColorStop(1, "#1d5a8f");
      g2.fillStyle = wg;
      g2.beginPath();
      g2.arc(x, y, r, 0, 7);
      g2.fill();
      g2.fillStyle = "rgba(255,255,255,.8)";
      for (let i = 0; i < 4; i++) {
        const a = R2() * 6.28;
        g2.beginPath();
        g2.ellipse(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, 8, 4, a, 0, 7);
        g2.fill();
      }
    }
    for (const p of map.built) stroke2(g2, p.points, tw + 12, "#7f93a8");
    for (const p of map.built) stroke2(g2, p.points, tw, "#f4f8fb");
    for (const p of map.built) {
      g2.save();
      g2.setLineDash([3, 16]);
      stroke2(g2, p.points, 3, "rgba(110,140,175,.45)");
      g2.restore();
    }
    for (const o of map.obstacles) {
      if (o.k === "snow") {
        const [x, y, r] = o.c;
        g2.fillStyle = "rgba(90,120,160,.3)";
        g2.beginPath();
        g2.ellipse(x + 5, y + 7, r, r * 0.65, 0, 0, 7);
        g2.fill();
        g2.fillStyle = "#ffffff";
        g2.beginPath();
        g2.ellipse(x, y, r, r * 0.7, 0, 0, 7);
        g2.fill();
        g2.fillStyle = "#dbe9f5";
        g2.beginPath();
        g2.ellipse(x + r * 0.2, y + r * 0.2, r * 0.7, r * 0.4, 0, 0, 7);
        g2.fill();
      } else if (o.k === "pine") {
        const [x, y, r] = o.c;
        g2.fillStyle = "rgba(60,80,110,.3)";
        g2.beginPath();
        g2.ellipse(x + 6, y + r * 0.7, r, r * 0.35, 0, 0, 7);
        g2.fill();
        for (let k = 0; k < 3; k++) {
          const yy = y + r * 0.6 - k * r * 0.55, ww = r * (1 - k * 0.25);
          g2.fillStyle = "#2f5a4a";
          g2.beginPath();
          g2.moveTo(x - ww, yy);
          g2.lineTo(x, yy - r * 0.9);
          g2.lineTo(x + ww, yy);
          g2.closePath();
          g2.fill();
          g2.fillStyle = "#ffffff";
          g2.beginPath();
          g2.moveTo(x - ww * 0.5, yy - r * 0.45);
          g2.lineTo(x, yy - r * 0.9);
          g2.lineTo(x + ww * 0.5, yy - r * 0.45);
          g2.closePath();
          g2.fill();
        }
      }
    }
    if (g2.getTransform().a !== 1) {
      for (const o of map.obstacles) if (o.rem) remDraw(g2, o, 0, false);
    }
  }
  function drawAstral(g2, map, R2, tw) {
    const lg = g2.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 780);
    lg.addColorStop(0, "#2c1858");
    lg.addColorStop(0.6, "#140b33");
    lg.addColorStop(1, "#06041a");
    g2.fillStyle = lg;
    g2.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) {
      const x = R2() * W, y = R2() * H, r = 120 + R2() * 160, ng = g2.createRadialGradient(x, y, 4, x, y, r);
      ng.addColorStop(0, ["rgba(160,90,255,.22)", "rgba(60,200,255,.16)", "rgba(255,110,200,.14)"][i % 3]);
      ng.addColorStop(1, "rgba(0,0,0,0)");
      g2.fillStyle = ng;
      g2.beginPath();
      g2.arc(x, y, r, 0, 7);
      g2.fill();
    }
    for (let i = 0; i < 420; i++) {
      g2.fillStyle = "rgba(255,255,255," + (0.2 + R2() * 0.7) + ")";
      const s = R2() < 0.1 ? 2.2 : 1.2;
      g2.fillRect(R2() * W, R2() * H, s, s);
    }
    for (const d of map.deco || []) {
      const [x, y, w, h] = d;
      g2.fillStyle = "rgba(0,0,0,.45)";
      rrect13(g2, x + 8, y + 12, w, h, 18);
      g2.fill();
      const pg = g2.createLinearGradient(0, y, 0, y + h);
      pg.addColorStop(0, "#5a4a8a");
      pg.addColorStop(1, "#2e2452");
      g2.fillStyle = pg;
      rrect13(g2, x, y, w, h, 18);
      g2.fill();
      g2.strokeStyle = "rgba(185,139,255,.75)";
      g2.lineWidth = 3;
      g2.stroke();
      g2.strokeStyle = "rgba(185,139,255,.25)";
      g2.lineWidth = 1.5;
      for (let k = 1; k < 7; k++) {
        g2.beginPath();
        g2.moveTo(x + k * w / 7, y + 8);
        g2.lineTo(x + k * w / 7, y + h - 8);
        g2.stroke();
      }
    }
    for (const o of map.obstacles) if (o.k === "void") {
      const [x, y, r] = o.c;
      const vg = g2.createRadialGradient(x, y, 2, x, y, r);
      vg.addColorStop(0, "#000000");
      vg.addColorStop(0.7, "#12052a");
      vg.addColorStop(1, "#5b2cb0");
      g2.fillStyle = vg;
      g2.beginPath();
      g2.arc(x, y, r, 0, 7);
      g2.fill();
      g2.strokeStyle = "rgba(185,139,255,.8)";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.arc(x, y, r + 4, 0, 7);
      g2.stroke();
      for (let k = 0; k < 3; k++) {
        g2.strokeStyle = "rgba(120,200,255," + (0.5 - k * 0.12) + ")";
        g2.lineWidth = 2;
        g2.beginPath();
        g2.arc(x, y, r * (0.35 + k * 0.2), k, k + 3.6);
        g2.stroke();
      }
    }
    for (const p of map.built) stroke2(g2, p.points, tw + 20, "rgba(150,110,255,.22)");
    for (const p of map.built) stroke2(g2, p.points, tw + 10, "#170e30");
    for (const p of map.built) stroke2(g2, p.points, tw, "#4a3f72");
    for (const p of map.built) {
      g2.save();
      g2.setLineDash([4, 14]);
      stroke2(g2, p.points, 3, "rgba(200,170,255,.5)");
      g2.restore();
    }
    for (const o of map.obstacles) if (o.k === "rune") {
      const [x, y, r] = o.c;
      g2.fillStyle = "rgba(0,0,0,.4)";
      g2.beginPath();
      g2.ellipse(x + 3, y + 5, r, r * 0.6, 0, 0, 7);
      g2.fill();
      g2.fillStyle = "#3a3358";
      g2.beginPath();
      g2.arc(x, y, r, 0, 7);
      g2.fill();
      g2.strokeStyle = "#7df1ff";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.moveTo(x, y - r * 0.6);
      g2.lineTo(x - r * 0.4, y + r * 0.4);
      g2.lineTo(x + r * 0.4, y + r * 0.4);
      g2.closePath();
      g2.stroke();
    }
    if (g2.getTransform().a !== 1) {
      for (const o of map.obstacles) if (o.rem) remDraw(g2, o, 0, false);
    }
  }
  function ambient13(g2, map, time) {
    if (map.theme === "frost") {
      g2.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 60; i++) {
        const ph = (time * 0.07 + i * 0.0167) % 1, x = (i * 211.3 + Math.sin(time * 0.8 + i) * 30) % W, y = ph * H;
        g2.beginPath();
        g2.arc(x, y, 1.2 + i % 3 * 0.6, 0, 7);
        g2.fill();
      }
    } else {
      for (let i = 0; i < 36; i++) {
        const ph = (time * 0.05 + i * 0.0278) % 1, x = i * 353.7 % W + Math.sin(time + i) * 10, y = H - ph * H;
        g2.fillStyle = (i % 2 ? "rgba(185,139,255," : "rgba(125,241,255,") + 0.7 * (1 - ph) + ")";
        g2.fillRect(x, y, 2.4, 2.4);
      }
      for (const o of map.obstacles) if (o.k === "rune") {
        const a = 0.25 + 0.2 * Math.sin(time * 2 + o.c[0]);
        const rg = g2.createRadialGradient(o.c[0], o.c[1], 2, o.c[0], o.c[1], o.c[2] * 2.4);
        rg.addColorStop(0, "rgba(125,241,255," + a + ")");
        rg.addColorStop(1, "rgba(125,241,255,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(o.c[0], o.c[1], o.c[2] * 2.4, 0, 7);
        g2.fill();
      }
    }
  }
  function remDraw(g2, o, tm, hl) {
    const [x, y, r] = o.c;
    g2.save();
    g2.fillStyle = "rgba(0,0,0,.35)";
    g2.beginPath();
    g2.ellipse(x + 5, y + r * 0.6, r * 1.05, r * 0.42, 0, 0, 7);
    g2.fill();
    if (o.k === "obelisk") {
      const h = r * 2.6, w = r * 0.85, by = y + r * 0.55;
      const lg = g2.createLinearGradient(x - w, 0, x + w, 0);
      lg.addColorStop(0, "#1b1030");
      lg.addColorStop(0.5, "#44307a");
      lg.addColorStop(1, "#140b24");
      g2.fillStyle = lg;
      g2.beginPath();
      g2.moveTo(x - w, by);
      g2.lineTo(x - w * 0.65, by - h);
      g2.lineTo(x, by - h - r * 0.5);
      g2.lineTo(x + w * 0.65, by - h);
      g2.lineTo(x + w, by);
      g2.closePath();
      g2.fill();
      g2.strokeStyle = "#8a6cff";
      g2.lineWidth = 2;
      g2.stroke();
      const a = 0.55 + 0.35 * Math.sin(tm * 3 + x);
      const rg = g2.createRadialGradient(x, by - h * 0.5, 2, x, by - h * 0.5, r * 1.7);
      rg.addColorStop(0, "rgba(170,120,255," + 0.35 * a + ")");
      rg.addColorStop(1, "rgba(170,120,255,0)");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.arc(x, by - h * 0.5, r * 1.7, 0, 7);
      g2.fill();
      g2.strokeStyle = "rgba(200,165,255," + a + ")";
      g2.lineWidth = 2.5;
      g2.beginPath();
      g2.moveTo(x, by - h * 0.85);
      g2.lineTo(x - 6, by - h * 0.6);
      g2.lineTo(x + 6, by - h * 0.42);
      g2.lineTo(x, by - h * 0.18);
      g2.stroke();
    } else {
      g2.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * 6.283 + 0.3, rr = r * (0.82 + 0.18 * Math.sin(i * 2.7 + x));
        g2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85);
      }
      g2.closePath();
      const lg = g2.createLinearGradient(x - r, y - r, x + r, y + r);
      lg.addColorStop(0, "#f4fcff");
      lg.addColorStop(0.45, "#a9dcf5");
      lg.addColorStop(1, "#4a86b0");
      g2.fillStyle = lg;
      g2.fill();
      g2.strokeStyle = "#2f6a90";
      g2.lineWidth = 2;
      g2.stroke();
      g2.strokeStyle = "rgba(255,255,255,.8)";
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.moveTo(x - r * 0.5, y - r * 0.2);
      g2.lineTo(x - r * 0.1, y - r * 0.55);
      g2.lineTo(x + r * 0.3, y - r * 0.1);
      g2.moveTo(x - r * 0.1, y - r * 0.55);
      g2.lineTo(x - r * 0.05, y + r * 0.4);
      g2.stroke();
      g2.fillStyle = "rgba(255,255,255,.9)";
      g2.beginPath();
      g2.arc(x - r * 0.35, y - r * 0.35, r * 0.12, 0, 7);
      g2.fill();
    }
    if (hl) {
      g2.strokeStyle = "rgba(255,230,120," + (0.6 + 0.3 * Math.sin(tm * 6)) + ")";
      g2.lineWidth = 3;
      g2.setLineDash([6, 5]);
      g2.beginPath();
      g2.arc(x, y, r + 9, 0, 7);
      g2.stroke();
      g2.setLineDash([]);
    }
    g2.restore();
  }
  function drawRemovables(g2, G2, tm, hover2) {
    if (!G2.cleared) return;
    for (const o of G2.map.obstacles) {
      if (!o.rem || G2.cleared.includes(o.rid)) continue;
      const hl = !!hover2 && Math.hypot(hover2[0] - o.c[0], hover2[1] - o.c[1]) < o.c[2] + 8;
      remDraw(g2, o, tm, hl);
      if (hl) {
        const c = G2.sandbox ? 0 : o.rem, txt = c ? "Clear for $" + c : "Clear (free)", ok2 = G2.cash >= c;
        g2.save();
        g2.font = "800 13px system-ui, sans-serif";
        const w = g2.measureText(txt).width + 20, x = o.c[0], y = o.c[1] - o.c[2] - (o.k === "obelisk" ? o.c[2] * 2 : 0) - 20;
        g2.fillStyle = "rgba(14,10,24,.9)";
        rrect13(g2, x - w / 2, y - 12, w, 24, 8);
        g2.fill();
        g2.strokeStyle = ok2 ? "#ffd23a" : "#ff6a6a";
        g2.lineWidth = 2;
        g2.stroke();
        g2.fillStyle = ok2 ? "#ffe9a8" : "#ff9a9a";
        g2.textAlign = "center";
        g2.textBaseline = "middle";
        g2.fillText(txt, x, y + 1);
        g2.restore();
      }
    }
    for (const s of G2.shards || []) {
      const k = (G2.time - s.born) / 0.9;
      if (k >= 1) continue;
      g2.save();
      g2.globalAlpha = 1 - k;
      g2.fillStyle = s.col;
      g2.strokeStyle = s.obelisk ? "#2a1850" : "#2f6a90";
      g2.lineWidth = 1.5;
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628 + s.seed, d = s.r * (0.3 + k * 2.2), px2 = s.x + Math.cos(a) * d, py2 = s.y + Math.sin(a) * d * 0.8 - 30 * k + 60 * k * k, z = s.r * 0.32 * (1 - k * 0.5);
        g2.save();
        g2.translate(px2, py2);
        g2.rotate(a + k * 8);
        g2.beginPath();
        g2.moveTo(0, -z);
        g2.lineTo(z * 0.7, z * 0.6);
        g2.lineTo(-z * 0.7, z * 0.4);
        g2.closePath();
        g2.fill();
        g2.stroke();
        g2.restore();
      }
      g2.restore();
    }
  }
  var SKYC = [null, ["#8a5a2b", "#d9b48a"], ["#8d8a80", "#eee8d6"], ["#c8962a", "#fff0b0"], ["#2a2a30", "#e0e0e0"], ["#6a3cc8", "#ffd27a"], ["#ff7a3a", "#ffe9a8"]];
  var SEAC = [null, "#9fb3c0", "#7d8c99", "#1b1d24", "#1f6a70", "#23385c", "#3a2a7a"];
  var LANDC = [null, ["#6a8f3a", "#c8e08a"], ["#4f7a52", "#b0d8a8"], ["#7a4a2a", "#e0b080"], ["#5a2a2a", "#e08a6a"], ["#7a2a12", "#ffb070"], ["#c84a1a", "#ffe0a0"]];
  function glow13(g2, x, y, r, c) {
    const rg = g2.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, c);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g2.fillStyle = rg;
    g2.beginPath();
    g2.arc(x, y, r, 0, 7);
    g2.fill();
  }
  function drawSky(g2, B, tm, t) {
    const lv = Math.min(B.lv, 6), s = 7 + lv * 3.4 + (lv >= 5 ? 8 : 0), c = SKYC[lv], f = Math.sin(tm * (lv >= 5 ? 6 : 11) + t.id);
    g2.save();
    g2.fillStyle = "rgba(0,0,0,.22)";
    g2.beginPath();
    g2.ellipse(B.x, B.y + 36, s * 1.4, s * 0.38, 0, 0, 7);
    g2.fill();
    g2.translate(B.x, B.y);
    if (lv >= 5) glow13(g2, 0, 0, s * 2.6, "rgba(255,215,130,.4)");
    g2.scale(B.face, 1);
    g2.fillStyle = c[0];
    for (const sd of [-1, 1]) {
      g2.beginPath();
      g2.moveTo(s * 0.3, 0);
      g2.quadraticCurveTo(-s * 0.1, sd * s * (1 + f * 0.4), -s * 0.6, sd * s * (1.9 + f * 0.7));
      g2.lineTo(-s * 0.9, sd * s * 0.25);
      g2.closePath();
      g2.fill();
    }
    g2.fillStyle = c[1];
    for (const sd of [-1, 1]) {
      g2.beginPath();
      g2.moveTo(-s * 0.2, sd * s * 0.4);
      g2.lineTo(-s * 0.55, sd * s * (1.5 + f * 0.6));
      g2.lineTo(-s * 0.75, sd * s * 0.4);
      g2.closePath();
      g2.fill();
    }
    g2.fillStyle = c[0];
    g2.beginPath();
    g2.ellipse(0, 0, s * 0.95, s * 0.42, 0, 0, 7);
    g2.fill();
    g2.beginPath();
    g2.moveTo(-s * 0.85, 0);
    g2.lineTo(-s * 1.55, -s * 0.38);
    g2.lineTo(-s * 1.55, s * 0.38);
    g2.closePath();
    g2.fill();
    g2.fillStyle = c[1];
    g2.beginPath();
    g2.arc(s * 0.82, 0, s * 0.36, 0, 7);
    g2.fill();
    g2.fillStyle = "#ffcc33";
    g2.beginPath();
    g2.moveTo(s * 1.1, -s * 0.12);
    g2.lineTo(s * 1.5, 0);
    g2.lineTo(s * 1.1, s * 0.12);
    g2.closePath();
    g2.fill();
    g2.fillStyle = "#111";
    g2.beginPath();
    g2.arc(s * 0.95, -s * 0.13, Math.max(1.2, s * 0.07), 0, 7);
    g2.fill();
    if (B.carry) {
      g2.strokeStyle = "#ffcc33";
      g2.lineWidth = 2.5;
      g2.beginPath();
      g2.moveTo(-2, s * 0.3);
      g2.lineTo(-5, s + 10);
      g2.moveTo(4, s * 0.3);
      g2.lineTo(6, s + 10);
      g2.stroke();
    }
    g2.restore();
  }
  function drawSea(g2, B, tm, t) {
    const lv = Math.min(B.lv, 6), s = 9 + lv * 3.6 + (lv >= 5 ? 10 : 0), ch = B.act > 0, sw = Math.sin(tm * 6 + t.id) * 0.12;
    g2.save();
    g2.translate(B.x, B.y);
    g2.fillStyle = "rgba(40,130,190,.45)";
    g2.beginPath();
    g2.ellipse(0, 2, s * 1.8, s * 0.75, 0, 0, 7);
    g2.fill();
    g2.strokeStyle = "rgba(190,240,255,.65)";
    g2.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const rr = s * (1.1 + (tm * 0.8 + i * 0.5) % 1 * 0.9);
      g2.beginPath();
      g2.ellipse(0, 2, rr * 1.5, rr * 0.55, 0, 0, 7);
      g2.stroke();
    }
    if (lv >= 5) glow13(g2, 0, 0, s * 2.4, "rgba(120,170,255,.35)");
    g2.scale(B.face, 1);
    g2.fillStyle = SEAC[lv];
    g2.beginPath();
    g2.ellipse(0, 0, s * 1.3, s * 0.45, sw, 0, 7);
    g2.fill();
    g2.beginPath();
    g2.moveTo(-s * 1.1, 0);
    g2.lineTo(-s * 1.85, -s * 0.6);
    g2.lineTo(-s * 1.6, 0);
    g2.lineTo(-s * 1.85, s * 0.6);
    g2.closePath();
    g2.fill();
    g2.beginPath();
    g2.moveTo(-s * 0.25, -s * 0.35);
    g2.lineTo(s * 0.1, -s * 1.1);
    g2.lineTo(s * 0.45, -s * 0.35);
    g2.closePath();
    g2.fill();
    if (lv === 3) {
      g2.fillStyle = "#ffffff";
      g2.beginPath();
      g2.ellipse(s * 0.55, -s * 0.14, s * 0.22, s * 0.1, 0, 0, 7);
      g2.fill();
      g2.beginPath();
      g2.ellipse(0, s * 0.25, s * 0.85, s * 0.15, 0, 0, 7);
      g2.fill();
    } else {
      g2.fillStyle = "rgba(255,255,255,.55)";
      g2.beginPath();
      g2.ellipse(0, s * 0.22, s * 0.9, s * 0.13, 0, 0, 7);
      g2.fill();
    }
    g2.fillStyle = lv >= 4 ? "#7df1ff" : "#ffffff";
    g2.beginPath();
    g2.arc(s * 0.85, -s * 0.12, Math.max(1.5, s * 0.08), 0, 7);
    g2.fill();
    if (ch) {
      g2.fillStyle = "#4a0f1a";
      g2.beginPath();
      g2.moveTo(s * 1.2, 0);
      g2.arc(s * 1.2, 0, s * 0.55, -0.75, 0.75);
      g2.closePath();
      g2.fill();
      g2.fillStyle = "#ffffff";
      for (let i = 0; i < 4; i++) {
        const xx = s * 1.3 + i * s * 0.1;
        g2.beginPath();
        g2.moveTo(xx, -s * 0.3);
        g2.lineTo(xx + s * 0.05, -s * 0.12);
        g2.lineTo(xx + s * 0.1, -s * 0.3);
        g2.fill();
        g2.beginPath();
        g2.moveTo(xx, s * 0.3);
        g2.lineTo(xx + s * 0.05, s * 0.12);
        g2.lineTo(xx + s * 0.1, s * 0.3);
        g2.fill();
      }
    }
    g2.restore();
  }
  function drawLand(g2, B, tm, t, gt) {
    const lv = Math.min(B.lv, 6), s = 8 + lv * 3.4 + (lv >= 4 ? 6 : 0), c = LANDC[lv], st = Math.sin(tm * 10 + t.id), stomp2 = B.stompT > gt;
    g2.save();
    g2.fillStyle = "rgba(0,0,0,.3)";
    g2.beginPath();
    g2.ellipse(B.x, B.y + s * 0.95, s * 1.6, s * 0.36, 0, 0, 7);
    g2.fill();
    g2.translate(B.x, B.y - (stomp2 ? Math.abs(Math.sin(tm * 18)) * 8 : 0));
    if (lv >= 5) glow13(g2, 0, 0, s * 2.2, "rgba(255,150,80,.35)");
    g2.scale(B.face, 1);
    g2.fillStyle = c[0];
    g2.beginPath();
    g2.moveTo(-s * 0.6, -s * 0.15);
    g2.quadraticCurveTo(-s * 1.6, -s * 0.25 + st * 2, -s * 2.15, s * 0.1);
    g2.lineTo(-s * 0.6, s * 0.35);
    g2.closePath();
    g2.fill();
    g2.fillRect(-s * 0.4 + st * s * 0.1, s * 0.15, s * 0.3, s * 0.8);
    g2.fillRect(s * 0.1 - st * s * 0.1, s * 0.15, s * 0.3, s * 0.8);
    g2.beginPath();
    g2.ellipse(0, 0, s * 0.95, s * 0.55, -0.15, 0, 7);
    g2.fill();
    g2.fillStyle = c[1];
    g2.beginPath();
    g2.ellipse(s * 0.1, s * 0.2, s * 0.6, s * 0.24, -0.1, 0, 7);
    g2.fill();
    if (lv >= 3) {
      g2.fillStyle = c[1];
      for (let i = 0; i < 5; i++) {
        const xx = -s * 0.7 + i * s * 0.32;
        g2.beginPath();
        g2.moveTo(xx, -s * 0.42);
        g2.lineTo(xx + s * 0.12, -s * 0.72);
        g2.lineTo(xx + s * 0.24, -s * 0.42);
        g2.closePath();
        g2.fill();
      }
    }
    g2.fillStyle = c[0];
    g2.beginPath();
    g2.ellipse(s * 0.98, -s * 0.58, s * 0.58, s * 0.36, -0.2, 0, 7);
    g2.fill();
    const jo = B.act > 0 || stomp2 ? 0.55 : 0.12;
    g2.beginPath();
    g2.moveTo(s * 0.7, -s * 0.42);
    g2.lineTo(s * 1.55, -s * 0.42 + jo * s * 0.6);
    g2.lineTo(s * 0.75, -s * 0.22);
    g2.closePath();
    g2.fill();
    if (jo > 0.2) {
      g2.fillStyle = "#ffffff";
      for (let i = 0; i < 3; i++) {
        const xx = s * (1 + i * 0.16);
        g2.beginPath();
        g2.moveTo(xx, -s * 0.45);
        g2.lineTo(xx + s * 0.05, -s * 0.32);
        g2.lineTo(xx + s * 0.1, -s * 0.45);
        g2.fill();
      }
    }
    g2.fillStyle = "#ffe066";
    g2.beginPath();
    g2.arc(s * 1.08, -s * 0.7, Math.max(1.5, s * 0.08), 0, 7);
    g2.fill();
    g2.strokeStyle = c[0];
    g2.lineWidth = Math.max(2, s * 0.12);
    g2.beginPath();
    g2.moveTo(s * 0.6, -s * 0.05);
    g2.lineTo(s * 0.85, s * 0.2);
    g2.stroke();
    g2.restore();
  }
  function drawBeasts(g2, G2, tm) {
    for (const t of G2.towers) {
      if (!t.bst) continue;
      if (t.bst.sea) drawSea(g2, t.bst.sea, tm, t);
      if (t.bst.land) drawLand(g2, t.bst.land, tm, t, G2.time);
      if (t.bst.sky) drawSky(g2, t.bst.sky, tm, t);
      if (t.rampT > G2.time) for (const k of ["sky", "sea", "land"]) {
        const B = t.bst[k];
        if (B) {
          g2.strokeStyle = "rgba(255,120,60," + (0.5 + 0.3 * Math.sin(tm * 12)) + ")";
          g2.lineWidth = 3;
          g2.beginPath();
          g2.arc(B.x, B.y, 34, 0, 7);
          g2.stroke();
        }
      }
    }
  }
  var TCOL13 = { storm: "#ffe066", frost: "#8fe3ff", valor: "#ff9a5a" };
  function drawTotems(g2, G2, tm) {
    for (const k of G2.totems || []) {
      const col = TCOL13[k.kind], surge = k.t.surgeT > G2.time, grow = Math.min(1, (G2.time - k.born) * 3);
      g2.save();
      g2.translate(k.x, k.y);
      if (k.kind === "valor") {
        g2.strokeStyle = "rgba(255,154,90,.35)";
        g2.lineWidth = 2;
        g2.setLineDash([5, 7]);
        g2.beginPath();
        g2.arc(0, 0, 140, 0, 7);
        g2.stroke();
        g2.setLineDash([]);
      }
      if (k.pulse > 0) {
        g2.strokeStyle = col;
        g2.globalAlpha = k.pulse / 0.3 * 0.6;
        g2.lineWidth = 3;
        g2.beginPath();
        g2.arc(0, 0, k.kind === "frost" ? 125 * (1 - k.pulse / 0.3 * 0.5) : 40, 0, 7);
        g2.stroke();
        g2.globalAlpha = 1;
      }
      g2.scale(grow, grow);
      glow13(g2, 0, -20, surge ? 52 : 32, col + (surge ? "cc" : "88"));
      g2.fillStyle = "rgba(0,0,0,.3)";
      g2.beginPath();
      g2.ellipse(2, 4, 13, 4, 0, 0, 7);
      g2.fill();
      g2.fillStyle = "#5a3a22";
      g2.fillRect(-8, -36, 16, 40);
      g2.fillStyle = "#7a5232";
      g2.fillRect(-8, -36, 6, 40);
      g2.fillStyle = col;
      g2.fillRect(-8, -30, 16, 3);
      g2.fillRect(-8, -16, 16, 3);
      g2.fillStyle = "#1a0f08";
      g2.fillRect(-5, -26, 3, 4);
      g2.fillRect(2, -26, 3, 4);
      g2.fillRect(-4, -11, 8, 2);
      g2.fillStyle = col;
      g2.strokeStyle = "#1a0f08";
      g2.lineWidth = 1.5;
      g2.beginPath();
      if (k.kind === "storm") {
        g2.moveTo(3, -56);
        g2.lineTo(-7, -42);
        g2.lineTo(0, -42);
        g2.lineTo(-3, -32);
        g2.lineTo(8, -46);
        g2.lineTo(1, -46);
        g2.closePath();
      } else if (k.kind === "frost") {
        g2.moveTo(0, -56);
        g2.lineTo(9, -45);
        g2.lineTo(0, -34);
        g2.lineTo(-9, -45);
        g2.closePath();
      } else {
        g2.moveTo(0, -56);
        g2.quadraticCurveTo(10, -46, 6, -36);
        g2.lineTo(-6, -36);
        g2.quadraticCurveTo(-10, -46, 0, -56);
        g2.closePath();
      }
      g2.fill();
      g2.stroke();
      g2.restore();
    }
  }
  function drawGuards(g2, G2, tm) {
    for (const q of G2.guards || []) {
      g2.save();
      g2.translate(q.x, q.y);
      glow13(g2, 0, -24, 80, "rgba(160,225,255,.5)");
      const sw = Math.sin(tm * 8) * 0.5;
      g2.fillStyle = "rgba(0,30,60,.25)";
      g2.beginPath();
      g2.ellipse(0, 8, 34, 10, 0, 0, 7);
      g2.fill();
      g2.strokeStyle = "rgba(200,240,255,.9)";
      g2.lineCap = "round";
      g2.lineWidth = 9;
      g2.beginPath();
      g2.moveTo(-9, -10);
      g2.lineTo(-12 - sw * 10, 8);
      g2.moveTo(9, -10);
      g2.lineTo(12 + sw * 10, 8);
      g2.stroke();
      g2.fillStyle = "rgba(190,235,255,.85)";
      g2.beginPath();
      g2.ellipse(0, -32, 20, 28, 0, 0, 7);
      g2.fill();
      g2.lineWidth = 8;
      g2.beginPath();
      g2.moveTo(-17, -46);
      g2.lineTo(-34, -24 + sw * 18);
      g2.moveTo(17, -46);
      g2.lineTo(34, -24 - sw * 18);
      g2.stroke();
      g2.beginPath();
      g2.arc(0, -68, 13, 0, 7);
      g2.fill();
      g2.lineWidth = 3;
      g2.beginPath();
      g2.moveTo(-8, -78);
      g2.lineTo(-16, -94);
      g2.lineTo(-22, -92);
      g2.moveTo(-16, -94);
      g2.lineTo(-12, -102);
      g2.moveTo(8, -78);
      g2.lineTo(16, -94);
      g2.lineTo(22, -92);
      g2.moveTo(16, -94);
      g2.lineTo(12, -102);
      g2.stroke();
      g2.fillStyle = "#ffffff";
      g2.beginPath();
      g2.arc(-5, -69, 2.5, 0, 7);
      g2.arc(5, -69, 2.5, 0, 7);
      g2.fill();
      g2.restore();
    }
  }
  function light14(g2, map) {
    const th = map.theme;
    const warm = { meadow: "rgba(255,236,170,.20)", pond: "rgba(255,236,170,.18)", citadel: "rgba(255,226,170,.20)", harbor: "rgba(255,240,200,.16)", atoll: "rgba(255,250,210,.18)", obsidian: "rgba(255,140,60,.14)", frost: "rgba(230,245,255,.20)", astral: "rgba(190,150,255,.14)" }[th] || "rgba(255,240,200,.16)";
    const cool = { obsidian: "rgba(20,0,10,.30)", astral: "rgba(5,0,25,.30)", frost: "rgba(40,70,120,.20)" }[th] || "rgba(10,30,60,.22)";
    const lg = g2.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, warm);
    lg.addColorStop(0.5, "rgba(0,0,0,0)");
    lg.addColorStop(1, cool);
    g2.fillStyle = lg;
    g2.fillRect(0, 0, W, H);
    for (const o of map.obstacles) if (o.c && ["tree", "rock", "tower", "basalt", "palm", "pine", "snow", "rune", "boat", "bollard", "well"].includes(o.k)) {
      const [x, y, r] = o.c;
      const sg = g2.createRadialGradient(x + r * 0.5, y + r * 0.7, 2, x + r * 0.5, y + r * 0.7, r * 1.5);
      sg.addColorStop(0, "rgba(0,0,0,.16)");
      sg.addColorStop(1, "rgba(0,0,0,0)");
      g2.fillStyle = sg;
      g2.beginPath();
      g2.arc(x + r * 0.5, y + r * 0.7, r * 1.5, 0, 7);
      g2.fill();
    }
    for (const p of map.built) {
      g2.save();
      g2.globalAlpha = 0.16;
      g2.translate(-1, -1.5);
      stroke2(g2, p.points, 2, "#ffffff");
      g2.restore();
    }
    const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,.34)");
    g2.fillStyle = vg;
    g2.fillRect(0, 0, W, H);
  }
  function drawPortals14(g2, G2, tm) {
    const fx = !G2.lowFx;
    G2.map.built.forEach((p) => {
      let d0 = 0;
      while (d0 < p.length) {
        const q = posAt(p, d0);
        if (q[0] > 6 && q[0] < W - 6 && q[1] > 6 && q[1] < H - 6) break;
        d0 += 6;
      }
      let d1 = p.length;
      while (d1 > 0) {
        const q = posAt(p, d1);
        if (q[0] > 6 && q[0] < W - 6 && q[1] > 6 && q[1] < H - 6) break;
        d1 -= 6;
      }
      for (const [d, col, entry] of [[d0, "125,241,255", true], [d1, "255,110,80", false]]) {
        const q = posAt(p, d), a = q[2] + Math.PI / 2;
        g2.save();
        g2.translate(q[0], q[1]);
        g2.rotate(a);
        const pul = 0.6 + 0.3 * Math.sin(tm * 3 + d);
        const rg = g2.createRadialGradient(0, 0, 2, 0, 0, 46);
        rg.addColorStop(0, "rgba(" + col + "," + 0.55 * pul + ")");
        rg.addColorStop(1, "rgba(" + col + ",0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.ellipse(0, 0, 46, 22, 0, 0, 7);
        g2.fill();
        g2.strokeStyle = "rgba(" + col + ",.9)";
        g2.lineWidth = 3;
        g2.beginPath();
        g2.ellipse(0, 0, G2.map.trackW * 0.62, 9, 0, 0, 7);
        g2.stroke();
        g2.strokeStyle = "rgba(255,255,255,.7)";
        g2.lineWidth = 1.2;
        g2.beginPath();
        g2.ellipse(0, 0, G2.map.trackW * 0.62, 9, 0, tm * 2, tm * 2 + 2);
        g2.stroke();
        g2.restore();
        if (entry && fx) for (let i = 0; i < 3; i++) {
          const u = (tm * 0.7 + i / 3) % 1, c = posAt(p, d + 14 + u * 110);
          g2.save();
          g2.translate(c[0], c[1]);
          g2.rotate(c[2]);
          g2.globalAlpha = Math.sin(u * Math.PI) * 0.75;
          g2.strokeStyle = "#ffffff";
          g2.lineWidth = 3;
          g2.lineCap = "round";
          g2.beginPath();
          g2.moveTo(-5, -8);
          g2.lineTo(3, 0);
          g2.lineTo(-5, 8);
          g2.stroke();
          g2.restore();
        }
      }
    });
  }
  function ambient14(g2, map, tm, low2) {
    if (drawSceneryAmbient(g2, map, tm, low2)) return;
    const th = map.theme, n = low2 ? 0.4 : 1;
    if (th === "meadow" || th === "pond" || th === "citadel") {
      g2.save();
      g2.globalCompositeOperation = "lighter";
      for (let i = 0; i < (low2 ? 2 : 4); i++) {
        const x = (i * 380 + tm * 14) % (W + 600) - 300, a = 0.05 + 0.03 * Math.sin(tm * 0.7 + i);
        const lg = g2.createLinearGradient(x, 0, x + 160, 0);
        lg.addColorStop(0, "rgba(255,240,190,0)");
        lg.addColorStop(0.5, "rgba(255,240,190," + a + ")");
        lg.addColorStop(1, "rgba(255,240,190,0)");
        g2.fillStyle = lg;
        g2.beginPath();
        g2.moveTo(x, -10);
        g2.lineTo(x + 160, -10);
        g2.lineTo(x + 420, H + 10);
        g2.lineTo(x + 260, H + 10);
        g2.closePath();
        g2.fill();
      }
      g2.restore();
      for (let i = 0; i < 44 * n; i++) {
        const ph = (tm * 0.03 + i * 0.0227) % 1, x = (i * 293.1 + Math.sin(tm * 0.6 + i) * 24) % W, y = (i * 157.7 + ph * 220) % H;
        g2.fillStyle = th === "citadel" ? "rgba(255,240,210," + (0.35 + 0.3 * Math.sin(tm * 2 + i)) + ")" : "rgba(255,250,180," + (0.45 + 0.35 * Math.sin(tm * 2 + i)) + ")";
        g2.beginPath();
        g2.arc(x, y, 1.6, 0, 7);
        g2.fill();
      }
      for (const o of map.obstacles) if (o.k === "water") {
        const [x, y, r] = o.c;
        g2.save();
        g2.beginPath();
        g2.arc(x, y, r - 2, 0, 7);
        g2.clip();
        g2.strokeStyle = "rgba(255,255,255,.22)";
        g2.lineWidth = 1.5;
        for (let k = 0; k < 6; k++) {
          g2.beginPath();
          for (let s = 0; s <= 12; s++) {
            const xx = x - r + s * r / 6, yy = y - r + k * r / 3 + Math.sin(tm * 1.6 + s * 0.9 + k) * 4;
            s ? g2.lineTo(xx, yy) : g2.moveTo(xx, yy);
          }
          g2.stroke();
        }
        g2.restore();
      }
      if (th === "citadel") {
        for (const o of map.obstacles) if (o.k === "tower") {
          const [x, y, r] = o.c;
          g2.strokeStyle = "#3a2a1a";
          g2.lineWidth = 2;
          g2.beginPath();
          g2.moveTo(x, y - r * 0.2);
          g2.lineTo(x, y - r - 26);
          g2.stroke();
          g2.fillStyle = "#d83a3a";
          g2.beginPath();
          g2.moveTo(x, y - r - 26);
          for (let s = 0; s <= 6; s++) g2.lineTo(x + s * 5, y - r - 26 + Math.sin(tm * 6 + s * 0.8) * 2.5);
          for (let s = 6; s >= 0; s--) g2.lineTo(x + s * 5, y - r - 12 + Math.sin(tm * 6 + s * 0.8) * 2.5);
          g2.closePath();
          g2.fill();
          g2.fillStyle = "#ffd23a";
          g2.beginPath();
          g2.arc(x + 14, y - r - 19 + Math.sin(tm * 6 + 2.2) * 2.5, 2.5, 0, 7);
          g2.fill();
        }
      }
    } else if (th === "harbor" || th === "atoll") {
      g2.save();
      g2.globalCompositeOperation = "lighter";
      for (let i = 0; i < 70 * n; i++) {
        const x = i * 211.7 % W, y = i * 97.3 % H, a = Math.max(0, Math.sin(tm * 2.2 + i * 1.7));
        if (a < 0.6) continue;
        g2.fillStyle = "rgba(255,255,255," + (a - 0.6) * 1.6 + ")";
        g2.beginPath();
        g2.ellipse(x, y, 5, 1.2, 0.3, 0, 7);
        g2.fill();
      }
      g2.restore();
      for (const o of map.obstacles) if (o.k === "island") {
        const [x, y, r] = o.c;
        for (let k = 0; k < 2; k++) {
          const u = (tm * 0.25 + k * 0.5) % 1;
          g2.strokeStyle = "rgba(255,255,255," + 0.45 * (1 - u) + ")";
          g2.lineWidth = 2.5;
          g2.beginPath();
          g2.arc(x, y, r + 4 + u * 22, 0, 7);
          g2.stroke();
        }
      }
    } else if (th === "obsidian") {
      for (const o of map.obstacles) if (o.k === "lava" || o.k === "core") {
        const [x, y, r] = o.c, a = 0.18 + 0.12 * Math.sin(tm * 2.4 + x * 0.01);
        const rg = g2.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2);
        rg.addColorStop(0, "rgba(255,120,30," + a + ")");
        rg.addColorStop(1, "rgba(255,60,0,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(x, y, r * 2.2, 0, 7);
        g2.fill();
      }
    } else if (th === "frost") {
      for (const o of map.obstacles) if (o.k === "water") {
        const [x, y, r] = o.c;
        for (let k = 0; k < 5; k++) {
          const a = Math.max(0, Math.sin(tm * 2 + k * 1.9 + x));
          if (a < 0.5) continue;
          const px2 = x + Math.cos(k * 1.3) * r * 0.6, py2 = y + Math.sin(k * 1.3) * r * 0.6, s = 3 + a * 4;
          g2.strokeStyle = "rgba(255,255,255," + a + ")";
          g2.lineWidth = 1.5;
          g2.beginPath();
          g2.moveTo(px2 - s, py2);
          g2.lineTo(px2 + s, py2);
          g2.moveTo(px2, py2 - s);
          g2.lineTo(px2, py2 + s);
          g2.stroke();
        }
      }
      for (let i = 0; i < 30 * n; i++) {
        const ph = (tm * 0.12 + i * 0.033) % 1, x = (i * 137.3 + tm * 40) % W, y = ph * H;
        g2.fillStyle = "rgba(255,255,255,.9)";
        g2.beginPath();
        g2.arc(x, y, 2.2, 0, 7);
        g2.fill();
      }
    } else if (th === "astral") {
      for (let i = 0; i < 3; i++) {
        const x = (i * 470 + tm * 9) % (W + 400) - 200, y = 120 + i * 230 + Math.sin(tm * 0.3 + i) * 30, rg = g2.createRadialGradient(x, y, 4, x, y, 170);
        rg.addColorStop(0, ["rgba(185,139,255,.12)", "rgba(125,241,255,.10)", "rgba(255,110,200,.09)"][i]);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.ellipse(x, y, 240, 110, 0.3, 0, 7);
        g2.fill();
      }
      for (let i = 0; i < 90 * n; i++) {
        const a = Math.max(0, Math.sin(tm * 1.8 + i * 2.3));
        if (a < 0.55) continue;
        const x = i * 331.7 % W, y = i * 191.3 % H, s = (a - 0.55) * 9;
        g2.strokeStyle = "rgba(255,255,255," + a + ")";
        g2.lineWidth = 1;
        g2.beginPath();
        g2.moveTo(x - s, y);
        g2.lineTo(x + s, y);
        g2.moveTo(x, y - s);
        g2.lineTo(x, y + s);
        g2.stroke();
      }
    }
  }
  function halos14(g2, G2, tm) {
    for (const t of G2.towers) {
      if (t.overclock > G2.time) {
        g2.save();
        g2.translate(t.x, t.y + 4);
        g2.rotate(tm * 1.5);
        g2.strokeStyle = "rgba(255,210,60,.85)";
        g2.lineWidth = 3;
        g2.setLineDash([6, 4]);
        g2.beginPath();
        g2.arc(0, 0, t.def.foot + 12, 0, 7);
        g2.stroke();
        g2.setLineDash([]);
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628;
          g2.fillStyle = "#ffd23a";
          g2.fillRect(Math.cos(a) * (t.def.foot + 15) - 2, Math.sin(a) * (t.def.foot + 15) - 2, 4, 4);
        }
        g2.restore();
      }
      if (t.brew && t.brew.until > G2.time) {
        const rg = g2.createRadialGradient(t.x, t.y - 10, 4, t.x, t.y - 10, t.def.foot * 2.2);
        rg.addColorStop(0, "rgba(80,255,160,.35)");
        rg.addColorStop(0.6, "rgba(255,210,80,.15)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(t.x, t.y - 10, t.def.foot * 2.2, 0, 7);
        g2.fill();
        for (let i = 0; i < 4; i++) {
          const u = (tm * 0.8 + i * 0.25) % 1;
          g2.fillStyle = "rgba(140,255,180," + (1 - u) + ")";
          g2.beginPath();
          g2.arc(t.x + Math.sin(i * 2 + tm) * 10, t.y - 10 - u * 34, 2.5, 0, 7);
          g2.fill();
        }
      }
      if (t.def.id === "wenna") {
        const a = 0.18 + 0.06 * Math.sin(tm * 2.5 + t.id);
        const rg = g2.createRadialGradient(t.x, t.y - 14, 4, t.x, t.y - 14, 70);
        rg.addColorStop(0, "rgba(255,200,110," + a + ")");
        rg.addColorStop(1, "rgba(255,170,60,0)");
        g2.fillStyle = rg;
        g2.beginPath();
        g2.arc(t.x, t.y - 14, 70, 0, 7);
        g2.fill();
      }
    }
    for (const k of G2.totems || []) {
      g2.save();
      g2.strokeStyle = "rgba(185,139,255,.55)";
      g2.lineWidth = 2;
      g2.setLineDash([3, 7]);
      g2.lineDashOffset = -tm * 30;
      g2.beginPath();
      g2.moveTo(k.t.x, k.t.y - 20);
      g2.lineTo(k.x, k.y - 30);
      g2.stroke();
      g2.restore();
    }
  }
  function pedestal14(g2, t, f, maxT, pc, time, alpha2) {
    const para = !!t.paragon;
    g2.fillStyle = "rgba(0,0,0,.32)";
    g2.beginPath();
    g2.ellipse(2, 9, f + 9, f * 0.5 + 6, 0, 0, 7);
    g2.fill();
    const rim = para ? "#ffe9a8" : maxT >= 5 ? "#fff0a0" : maxT >= 4 ? "#e8b540" : maxT >= 3 ? "#d8dde6" : "#6a4a2a";
    const top = para ? "#2a1a50" : maxT >= 5 ? "#5a4a7a" : maxT >= 4 ? "#6e6658" : maxT >= 3 ? "#8b8f98" : "#9a7a52";
    const side = para ? "#140a2a" : maxT >= 3 ? "#4a4c52" : "#5a3e22";
    g2.fillStyle = side;
    g2.beginPath();
    g2.ellipse(0, 8, f + 6, f * 0.5 + 4, 0, 0, 7);
    g2.fill();
    const lg = g2.createLinearGradient(-f, 0, f, 0);
    lg.addColorStop(0, top);
    lg.addColorStop(0.4, shade(top, 0.25));
    lg.addColorStop(1, shade(top, -0.2));
    g2.fillStyle = lg;
    g2.beginPath();
    g2.ellipse(0, 5, f + 4, f * 0.5 + 2, 0, 0, 7);
    g2.fill();
    if (maxT < 3 && !para) {
      g2.strokeStyle = "rgba(40,24,10,.5)";
      g2.lineWidth = 1;
      for (let i = -2; i <= 2; i++) {
        g2.beginPath();
        g2.moveTo(i * f * 0.38, 5 - f * 0.5 * Math.sqrt(Math.max(0, 1 - (i * 0.38 * f / (f + 4)) ** 2)));
        g2.lineTo(i * f * 0.38, 5 + f * 0.5 * Math.sqrt(Math.max(0, 1 - (i * 0.38 * f / (f + 4)) ** 2)));
        g2.stroke();
      }
    }
    g2.strokeStyle = rim;
    g2.lineWidth = maxT >= 4 || para ? 3 : 2;
    g2.beginPath();
    g2.ellipse(0, 5, f + 4, f * 0.5 + 2, 0, 0, 7);
    g2.stroke();
    g2.strokeStyle = "rgba(255,255,255,.35)";
    g2.lineWidth = 1.2;
    g2.beginPath();
    g2.ellipse(0, 5, f + 2, f * 0.5, 0, 3.4, 5.9);
    g2.stroke();
    if (maxT >= 3) {
      g2.strokeStyle = pc;
      g2.lineWidth = maxT >= 5 ? 3.5 : 2.5;
      g2.globalAlpha = alpha2 * (0.6 + 0.3 * Math.sin(time * 4));
      g2.beginPath();
      g2.ellipse(0, 5, f + 8, f * 0.5 + 5, 0, 0, 7);
      g2.stroke();
      g2.globalAlpha = alpha2;
      for (let i = 0; i < maxT; i++) {
        const a = Math.PI / 2 + (i - (maxT - 1) / 2) * 0.32;
        g2.fillStyle = pc;
        g2.beginPath();
        g2.arc(Math.cos(a) * (f + 4), 5 + Math.sin(a) * (f * 0.5 + 2), 2, 0, 7);
        g2.fill();
      }
    }
    if (maxT >= 4 && !para) {
      g2.save();
      g2.globalAlpha = alpha2 * 0.8;
      g2.strokeStyle = maxT >= 5 ? pc : "#e8b540";
      g2.lineWidth = 1.5;
      g2.setLineDash([4, 6]);
      g2.lineDashOffset = -time * 20;
      g2.beginPath();
      g2.ellipse(0, 5, f + 13, f * 0.5 + 8, 0, 0, 7);
      g2.stroke();
      g2.restore();
    }
    if (maxT >= 5 && !para) {
      const rg = g2.createRadialGradient(0, 5, 2, 0, 5, f + 14);
      rg.addColorStop(0, pc + "55");
      rg.addColorStop(1, pc + "00");
      g2.fillStyle = rg;
      g2.beginPath();
      g2.ellipse(0, 5, f + 14, f * 0.5 + 9, 0, 0, 7);
      g2.fill();
    }
    if (para) {
      for (let k = 0; k < 2; k++) {
        g2.save();
        g2.globalAlpha = alpha2 * 0.9;
        g2.strokeStyle = k ? "#7df1ff" : "#ff6ad8";
        g2.lineWidth = 2;
        g2.setLineDash([10, 6]);
        g2.lineDashOffset = (k ? 1 : -1) * time * 40;
        g2.beginPath();
        g2.ellipse(0, 5, f + 12 + k * 6, f * 0.5 + 7 + k * 3, 0, 0, 7);
        g2.stroke();
        g2.restore();
      }
      for (let i = 0; i < 6; i++) {
        const a = time * 1.4 + i * 1.047;
        g2.fillStyle = "#fff6c0";
        g2.beginPath();
        g2.arc(Math.cos(a) * (f + 15), 5 + Math.sin(a) * (f * 0.5 + 9), 2.2, 0, 7);
        g2.fill();
      }
    }
  }
  function thruster14(g2, d, b) {
    const L = (d.len || 80) / 2, tm = performance.now() / 1e3, fl = 0.75 + 0.25 * Math.sin(tm * 30 + b.id);
    for (const oy of [-d.r * 0.32, d.r * 0.32]) {
      const x = -L - 2;
      const lg = g2.createLinearGradient(x, 0, x - 26 * fl, 0);
      lg.addColorStop(0, "rgba(255,255,220,.95)");
      lg.addColorStop(0.3, "rgba(255,170,60,.85)");
      lg.addColorStop(1, "rgba(255,60,20,0)");
      g2.fillStyle = lg;
      g2.beginPath();
      g2.moveTo(x, oy - 5);
      g2.quadraticCurveTo(x - 28 * fl, oy, x, oy + 5);
      g2.closePath();
      g2.fill();
      g2.fillStyle = "#2a2e36";
      g2.fillRect(x - 1, oy - 6, 6, 12);
      g2.fillStyle = "rgba(255,200,120,.9)";
      g2.fillRect(x - 1, oy - 3, 2, 6);
    }
  }
  function dmg14(g2, d, b) {
    const k = b.hp / b.maxhp, L = (d.len || 80) / 2, r = d.r * 0.85, tm = performance.now() / 1e3;
    g2.strokeStyle = "rgba(255,255,255,.28)";
    g2.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      g2.beginPath();
      g2.moveTo(i * L * 0.25, -r * 0.8);
      g2.quadraticCurveTo(i * L * 0.27, 0, i * L * 0.25, r * 0.8);
      g2.stroke();
    }
    g2.fillStyle = "rgba(255,255,255,.55)";
    for (let i = -3; i <= 3; i++) {
      g2.beginPath();
      g2.arc(i * L * 0.25, -r * 0.72, 1.1, 0, 7);
      g2.fill();
    }
    if (k < 0.66) {
      g2.strokeStyle = "rgba(20,10,5,.75)";
      g2.lineWidth = 2;
      g2.beginPath();
      g2.moveTo(-L * 0.35, -r * 0.55);
      g2.lineTo(-L * 0.2, -r * 0.1);
      g2.lineTo(-L * 0.3, r * 0.3);
      g2.moveTo(L * 0.2, -r * 0.4);
      g2.lineTo(L * 0.1, 0);
      g2.stroke();
      g2.fillStyle = "rgba(60,40,20,.35)";
      g2.beginPath();
      g2.ellipse(L * 0.3, r * 0.3, 8, 4, 0.4, 0, 7);
      g2.fill();
    }
    if (k < 0.33) {
      g2.strokeStyle = "rgba(10,5,0,.85)";
      g2.lineWidth = 2.5;
      g2.beginPath();
      g2.moveTo(-L * 0.6, r * 0.2);
      g2.lineTo(-L * 0.45, -r * 0.3);
      g2.lineTo(-L * 0.55, -r * 0.7);
      g2.moveTo(L * 0.45, -r * 0.6);
      g2.lineTo(L * 0.3, -r * 0.1);
      g2.lineTo(L * 0.5, r * 0.5);
      g2.moveTo(0, r * 0.7);
      g2.lineTo(L * 0.05, r * 0.2);
      g2.stroke();
      for (let i = 0; i < 4; i++) {
        const u = (tm * 0.9 + i * 0.25 + b.id * 0.13) % 1;
        g2.fillStyle = "rgba(70,70,75," + 0.5 * (1 - u) + ")";
        g2.beginPath();
        g2.arc(-L * 0.2 - u * 40, -r * 0.4 - u * 28, 5 + u * 12, 0, 7);
        g2.fill();
      }
      if (Math.sin(tm * 17 + b.id) > 0.7) {
        g2.fillStyle = "#ffe680";
        g2.beginPath();
        g2.arc(L * 0.3, -r * 0.1, 3, 0, 7);
        g2.fill();
        g2.strokeStyle = "#fff";
        g2.lineWidth = 1;
        g2.beginPath();
        g2.moveTo(L * 0.3 - 6, -r * 0.1);
        g2.lineTo(L * 0.3 + 6, -r * 0.1);
        g2.stroke();
      }
    }
  }
  function bossDmg14(g2, b) {
    if (!b.maxhp) return;
    const k = b.hp / b.maxhp, tm = performance.now() / 1e3;
    if (k >= 0.66) return;
    g2.save();
    g2.translate(b.x, b.y);
    g2.rotate(b.ang);
    g2.strokeStyle = "rgba(10,5,0,.8)";
    g2.lineWidth = 3;
    g2.beginPath();
    g2.moveTo(-50, -20);
    g2.lineTo(-30, 4);
    g2.lineTo(-44, 26);
    g2.moveTo(40, -24);
    g2.lineTo(26, 0);
    g2.stroke();
    if (k < 0.33) for (let i = 0; i < 6; i++) {
      const u = (tm * 0.8 + i / 6) % 1;
      g2.fillStyle = "rgba(60,60,66," + 0.55 * (1 - u) + ")";
      g2.beginPath();
      g2.arc(-20 - u * 70, -10 - u * 40 + i % 2 * 20, 8 + u * 18, 0, 7);
      g2.fill();
    }
    g2.restore();
  }
  function fx14(g2, f) {
    const k = f.life / f.max;
    if (f.k === "pop2") {
      const r = f.r * (0.6 + (1 - k) * 1.6);
      g2.save();
      g2.globalAlpha = k;
      g2.strokeStyle = "#ffffff";
      g2.lineWidth = 2.5;
      g2.beginPath();
      g2.arc(f.x, f.y, r, 0, 7);
      g2.stroke();
      g2.fillStyle = f.col;
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + f.r, d = r * 1.1;
        g2.save();
        g2.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d + (1 - k) * 8);
        g2.rotate(a + (1 - k) * 4);
        g2.beginPath();
        g2.moveTo(0, -3);
        g2.quadraticCurveTo(4, 0, 0, 4);
        g2.quadraticCurveTo(-3, 0, 0, -3);
        g2.fill();
        g2.restore();
      }
      g2.restore();
      return;
    }
    if (f.k === "muzzle") {
      g2.save();
      g2.translate(f.x, f.y);
      g2.rotate(f.a);
      g2.globalAlpha = k;
      const lg = g2.createRadialGradient(10, 0, 1, 10, 0, 16);
      lg.addColorStop(0, "rgba(255,255,230,1)");
      lg.addColorStop(0.4, "rgba(255,200,90,.8)");
      lg.addColorStop(1, "rgba(255,120,40,0)");
      g2.fillStyle = lg;
      g2.beginPath();
      g2.moveTo(2, -6);
      g2.lineTo(26, 0);
      g2.lineTo(2, 6);
      g2.closePath();
      g2.fill();
      g2.beginPath();
      g2.arc(8, 0, 7, 0, 7);
      g2.fill();
      g2.restore();
      return;
    }
    if (f.k === "crit") {
      const y = f.y - (1 - k) * 34;
      g2.save();
      g2.globalAlpha = Math.min(1, k * 3);
      g2.font = "900 " + (f.big ? 22 : 17) + "px system-ui, sans-serif";
      g2.textAlign = "center";
      g2.lineWidth = 5;
      g2.strokeStyle = "rgba(30,8,0,.9)";
      g2.strokeText(f.txt, f.x, y);
      const lg = g2.createLinearGradient(0, y - 14, 0, y + 4);
      lg.addColorStop(0, "#fff6c0");
      lg.addColorStop(1, f.col || "#ff9a2a");
      g2.fillStyle = lg;
      g2.fillText(f.txt, f.x, y);
      g2.restore();
    }
  }

  // js/ui.js
  init_registry();

  // js/playmaps.js
  var PLAY_MAPS = [{ id: "meadow", label: "Easy" }, { id: "pond", label: "Medium" }, { id: "citadel", label: "Hard" }];
  function playIdx() {
    const out2 = [];
    for (const p of PLAY_MAPS) {
      const i = MAPS.findIndex((m) => m.id === p.id);
      if (i >= 0 && !out2.includes(i)) out2.push(i);
    }
    for (let i = 0; out2.length < PLAY_MAPS.length && i < MAPS.length; i++) if (!out2.includes(i)) out2.push(i);
    return out2;
  }

  // js/camp.js
  var SW = 1600;
  var SH = 900;
  var FX = 800;
  var FY = 648;
  var CAMP = [
    { k: "settings", label: "Settings", sub: "Sound, effects, access", sprite: "tovik", name: "Tovik", x: 255, y: 735, s: 0.92 },
    { k: "heroes", label: "Heroes", sub: "Choose your champion", sprite: "aurel", name: "Aurel", x: 470, y: 602, s: 0.8 },
    { k: "towers", label: "Towers", sub: "Roster and upgrades", sprite: "kaed", name: "Kaed", x: 668, y: 522, s: 0.68 },
    { k: "modes", label: "Modes", sub: "Daily, Odyssey, challenges", sprite: "syla", name: "Syla", x: 932, y: 522, s: 0.68 },
    { k: "progress", label: "Progress", sub: "Mastery, awards, career", sprite: "twen", name: "Twen", x: 1130, y: 602, s: 0.8 },
    { k: "guide", label: "Field Guide", sub: "Enemies and bosses", sprite: "wenna", name: "Wenna", x: 1345, y: 735, s: 0.92 },
    { k: "play", label: "Play", sub: "Pick a map and go", sprite: "corvin", name: "Corvin", x: 1010, y: 872, s: 1.08 }
  ];
  var TITLES = { play: ["Play", "Corvin readies the line"], heroes: ["Heroes", "Aurel calls the champions"], towers: ["Towers and Upgrades", "Kaed knows every post"], modes: ["Modes and Challenges", "Syla keeps the trials"], progress: ["Progress", "Twen keeps the ledger"], guide: ["Field Guide", "Wenna lights the way"] };
  var IC = {
    play: '<path d="M8 5l12 7-12 7z" fill="currentColor"/>',
    heroes: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 15.2 8.8 17l.6-3.6-2.6-2.5 3.6-.5z" fill="currentColor"/>',
    towers: '<path d="M5 21h14M7 21V9h10v12M6 9V4h3v2h2V4h2v2h2V4h3v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10.5 21v-4h3v4" fill="currentColor"/>',
    modes: '<path d="M12 3l2.2 5.6L20 9l-4.5 3.8L17 19l-5-3.2L7 19l1.5-6.2L4 9l5.8-.4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
    progress: '<path d="M5 20V12M10 20V8M15 20v-6M20 20V4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
    guide: '<path d="M4 5c3-1.5 5.5-1.5 8 .5 2.5-2 5-2 8-.5v14c-3-1.5-5.5-1.5-8 .5-2.5-2-5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 5.5v14" stroke="currentColor" stroke-width="2"/>',
    settings: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  };
  var svg = (k, cls) => '<svg class="' + (cls || "ci") + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>";
  var CARD = {
    mastery: '<path d="M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z" fill="currentColor"/>',
    ach: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM4 5h3v2a3 3 0 0 1-3-2zM20 5h-3v2a3 3 0 0 0 3-2zM10 14h4v3h3v3H7v-3h3z" fill="currentColor"/>',
    career: '<path d="M4 20h16M6 17V11M10 17V6M14 17v-8M18 17V8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    cos: '<path d="M12 3c3 3 6 5 6 10a6 6 0 0 1-12 0c0-2.5 1.5-4.5 3-6 .5 2 1.5 3 3 3 0-2.5-1-4.5 0-7z" fill="currentColor"/>',
    foe: '<path d="M4 4l4 5M20 4l-4 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 6c4.5 0 7 3 7 7 0 3-2 5-4 6v2H9v-2c-2-1-4-3-4-6 0-4 2.5-7 7-7z" fill="currentColor"/><path d="M8.5 12.5l2.5 1.2-2.5 1.2zM15.5 12.5L13 13.7l2.5 1.2z" fill="#120c1e"/>',
    boss: '<path d="M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5z" fill="currentColor"/><circle cx="9" cy="11.5" r="1.4" fill="#120c1e"/><circle cx="15" cy="11.5" r="1.4" fill="#120c1e"/>',
    tree: '<path d="M12 3v18M12 8l-6 4M12 8l6 4M12 14l-5 4M12 14l5 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  };
  var GUIDE_SECTIONS = [
    { id: "enemies", name: "Enemy Roster", desc: "Every foe, how tough it is and what it breaks into", icon: "foe", tab: "bloons" },
    { id: "bosses", name: "Bosses", desc: "Tiers, skulls and special powers", icon: "boss", tab: "bosses" }
  ];
  var csvg = (k) => '<svg class="cci" viewBox="0 0 24 24" aria-hidden="true">' + CARD[k] + "</svg>";
  var el;
  var cv;
  var g;
  var stage;
  var panel;
  var api;
  var raf = 0;
  var last3 = 0;
  var T = 0;
  var VW = 0;
  var VH = 0;
  var DPR = 1;
  var S = 1;
  var OX = 0;
  var OY = 0;
  var PAD = 70;
  var px = 0;
  var py = 0;
  var tx = 0;
  var ty = 0;
  var FL = 1;
  var layers = null;
  var embers = [];
  var sparks = [];
  var wisps = [];
  var stars = [];
  var openK = null;
  var low = false;
  var rng = (seed) => {
    let s = seed >>> 0 || 1;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
  };
  function initCamp(root2, a) {
    el = root2;
    api = a;
    const tb = el.querySelector(".tbox");
    const take = (s) => tb.querySelector(s);
    const maps = take(".maps"), diffs = take(".diffs"), heroes = take(".heroes"), daily = take("#daily"), odyssey = take("#odyssey"), bpick = take("#bossPick"), playrow = take(".playrow");
    const mastBtn = take("#mastBtn"), achBtn = take("#achBtn"), treeBtn = take("#treeBtn"), guideBtn = take("#guideBtn"), setTBtn = take("#setTBtn"), foot = take(".foot a");
    el.classList.add("camp");
    el.innerHTML = '<canvas class="ccv" aria-hidden="true"></canvas><div class="cstage"></div><div class="clogo"><svg class="ccrest" viewBox="0 0 64 72" aria-hidden="true"><defs><linearGradient id="cgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".55" stop-color="#ff9b3d"/><stop offset="1" stop-color="#c2410c"/></linearGradient></defs><path d="M32 3l26 9v20c0 18-12 30-26 37C18 62 6 50 6 32V12z" fill="#1b1430" stroke="url(#cgA)" stroke-width="4"/><path d="M32 18c6 7 11 11 11 20a11 11 0 0 1-22 0c0-5 3-8 5-11 1 4 3 6 6 6 0-5-2-9 0-15z" fill="url(#cgA)"/><path d="M14 56l36-36" stroke="#5ee6ff" stroke-width="2" opacity=".55"/></svg><h1><span>AIRRON\u2019S</span><em>STAND</em></h1><p>Hold the ruins against every wave.</p></div><div class="ctop"><button class="cbtn" id="cMute" aria-label="Sound"></button></div><div class="chint">Choose a companion at the fire</div><a class="cback" href="/games/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Games Planet</a><aside class="cpanel" aria-hidden="true"><header><span class="cpor"></span><div class="cph"><small></small><h2></h2></div><button class="cpx" aria-label="Back to camp"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></header><div class="cpbody"></div></aside><div class="cpool" hidden></div>';
    cv = el.querySelector(".ccv");
    g = cv.getContext("2d");
    stage = el.querySelector(".cstage");
    panel = el.querySelector(".cpanel");
    const body = panel.querySelector(".cpbody"), pool = el.querySelector(".cpool");
    const sec = (k, html) => {
      const d = document.createElement("div");
      d.className = "csec";
      d.dataset.k = k;
      d.innerHTML = html || "";
      body.appendChild(d);
      return d;
    };
    const sPlay = sec("play", '<div class="csum"><button class="cchip" data-go="heroes"><span class="chpor"></span><span><small>Hero</small><b class="chname"></b></span><em>Change</em></button><button class="cchip" data-go="modes"><span class="chico">' + svg("modes") + '</span><span><small>Mode</small><b class="cmname"></b></span><em>Change</em></button></div><h3 class="ch">Map</h3><div class="cmaps"></div><h3 class="ch">Difficulty</h3>');
    const cm = sPlay.querySelector(".cmaps");
    cm.appendChild(maps);
    const cards = [...maps.querySelectorAll(".mcard")];
    const vis = playIdx();
    cards.forEach((c, i) => {
      if (!vis.includes(i)) pool.appendChild(c);
    });
    vis.forEach((mi2, j) => {
      const c = cards[mi2];
      maps.appendChild(c);
      const t = c.querySelector(".mt");
      if (t) {
        t.className = "mt cdiff d" + j;
        t.textContent = PLAY_MAPS[j].label;
      }
      c.dataset.lvl = PLAY_MAPS[j].label;
    });
    if (!vis.some((mi2) => cards[mi2].classList.contains("on"))) cards[vis[0]].click();
    cards.forEach((c) => c.addEventListener("click", () => cards.forEach((x) => x.classList.toggle("on", x === c))));
    sPlay.appendChild(diffs);
    const special = document.createElement("div");
    special.className = "diffs cspecial";
    [...diffs.querySelectorAll(".dbtn")].forEach((b) => {
      if (!/\b(easy|medium|hard|elite)\b/.test(b.className)) special.appendChild(b);
    });
    const allD = () => [...el.querySelectorAll(".dbtn")];
    allD().forEach((b) => b.addEventListener("click", () => {
      allD().forEach((x) => x.classList.toggle("on", x === b));
      chips();
    }));
    sPlay.appendChild(playrow);
    playrow.classList.add("cplay");
    const sHer = sec("heroes", '<p class="cnote">Your hero joins every run for free and levels up as rounds pass.</p>');
    sHer.appendChild(heroes);
    heroes.addEventListener("click", () => setTimeout(chips, 0));
    const sTow = sec("towers", '<p class="cnote">Pick a tower to see its three upgrade paths, Tier 5 picks and its Paragon.</p><div class="ctgrid">' + TOWERS.map((t) => '<button class="ctw" data-id="' + t.id + '"><span style="background-image:url(assets/chars/' + t.sprite + '.png)"></span><b>' + t.name + "</b><small>" + t.role + "</small></button>").join("") + "</div>");
    treeBtn.className = "ccard";
    treeBtn.innerHTML = csvg("tree") + "<span><strong>Upgrade Tree</strong><small>Browse every path side by side</small></span>";
    sTow.insertBefore(treeBtn, sTow.querySelector(".ctgrid"));
    sTow.querySelectorAll(".ctw").forEach((b) => b.onclick = () => {
      api.sfx.click();
      api.openTree(b.dataset.id);
    });
    const sMod = sec("modes", '<h3 class="ch">Today</h3>');
    sMod.appendChild(daily);
    sMod.appendChild(odyssey);
    sMod.insertAdjacentHTML("beforeend", '<h3 class="ch">Challenge Modes</h3><p class="cnote">Pick a mode, then choose a map in Play.</p>');
    sMod.appendChild(special);
    sMod.appendChild(bpick);
    const toPlay = document.createElement("button");
    toPlay.className = "big cgo";
    toPlay.innerHTML = svg("play") + " Choose a map";
    toPlay.onclick = () => openPanel("play");
    sMod.appendChild(toPlay);
    const sPro = sec("progress", '<div class="cgrid"></div>');
    const pg = sPro.querySelector(".cgrid");
    const pts = mastBtn.querySelector("#mastPts"), achN = achBtn.querySelector("#achN");
    mastBtn.className = "ccard";
    mastBtn.innerHTML = csvg("mastery") + "<span><strong>Mastery</strong><small>Spend points on permanent perks</small></span>";
    if (pts) mastBtn.appendChild(pts);
    achBtn.className = "ccard";
    achBtn.innerHTML = csvg("ach") + "<span><strong>Achievements</strong><small>Twelve feats to earn</small></span>";
    if (achN) achBtn.appendChild(achN);
    const car = document.createElement("button");
    car.className = "ccard";
    car.innerHTML = csvg("career") + "<span><strong>Career Stats</strong><small>Lifetime pops, wins and top towers</small></span>";
    car.onclick = () => {
      api.sfx.click();
      api.openCareer();
    };
    const cos = document.createElement("button");
    cos.className = "ccard";
    cos.innerHTML = csvg("cos") + "<span><strong>Cosmetics</strong><small>Pop bursts, pedestals and trails</small></span>";
    cos.onclick = () => {
      api.sfx.click();
      api.openAch();
      setTimeout(() => {
        const c = document.querySelector("#mastery .cosg");
        if (c) c.scrollIntoView({ block: "center" });
      }, 30);
    };
    pg.append(mastBtn, achBtn, car, cos);
    const sGui = sec("guide", '<p class="cnote">Know what is coming for the camp.</p><div class="cgrid"></div>');
    const gg = sGui.querySelector(".cgrid");
    pool.appendChild(guideBtn);
    for (const e of GUIDE_SECTIONS) {
      const b = document.createElement("button");
      b.className = "ccard";
      b.dataset.guide = e.id;
      b.innerHTML = csvg(e.icon) + "<span><strong>" + e.name + "</strong><small>" + e.desc + "</small></span>";
      b.onclick = () => {
        api.sfx.click();
        api.openGuide(e.tab);
      };
      gg.appendChild(b);
    }
    pool.appendChild(setTBtn);
    if (foot) el.querySelector(".cback").href = foot.getAttribute("href");
    for (const c of CAMP) {
      const h = 236 * c.s, w = h, dx = c.x - FX, dy = c.y - (FY - 60), lit = Math.max(0.35, 1 - Math.hypot(dx, dy * 1.6) / 1100);
      const ang = Math.atan2(dx, -dy) * 180 / Math.PI;
      const b = document.createElement("button");
      b.className = "cc cc-" + c.k;
      b.dataset.k = c.k;
      b.setAttribute("aria-label", c.label + " (" + c.name + ")");
      b.style.cssText = "left:" + (c.x - w / 2) + "px;top:" + (c.y - h) + "px;width:" + w + "px;height:" + h + "px;--lit:" + lit.toFixed(2) + ";--ang:" + ang.toFixed(0) + "deg;--d:" + (-Math.random() * 3).toFixed(2) + "s;--sx:" + (dx / 9).toFixed(0) + "px";
      b.innerHTML = '<span class="csh"></span><span class="cring"></span><span class="cfig"><img src="assets/chars/' + c.sprite + '.png" alt="" draggable="false"><span class="crim" style="-webkit-mask-image:url(assets/chars/' + c.sprite + ".png);mask-image:url(assets/chars/" + c.sprite + '.png)"></span></span><span class="clab">' + svg(c.k) + "<b>" + c.label + "</b><i>" + c.name + " \xB7 " + c.sub + "</i></span>";
      b.onpointerenter = () => hot(c, b);
      b.onfocus = () => hot(c, b);
      b.onclick = () => select(c, b);
      stage.appendChild(b);
    }
    panel.querySelector(".cpx").onclick = () => closePanel();
    panel.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
      api.sfx.click();
      openPanel(b.dataset.go);
    });
    const mb = el.querySelector("#cMute");
    const mi = () => {
      mb.innerHTML = api.isMuted() ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    };
    mb.onclick = () => {
      api.setMuted(!api.isMuted());
      mi();
    };
    mi();
    el.addEventListener("pointermove", (e) => {
      px = e.clientX / VW * 2 - 1;
      py = e.clientY / VH * 2 - 1;
    });
    el.addEventListener("pointerdown", () => campAudio.start(), { passive: true });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && openK && el.classList.contains("show") && !document.querySelector("#mastery.show,#tree.show")) closePanel();
    });
    window.addEventListener("resize", resize);
    let wasShown = el.classList.contains("show");
    new MutationObserver(() => {
      const sh = el.classList.contains("show");
      if (sh === wasShown) return;
      wasShown = sh;
      if (sh) {
        closePanel(true);
        chips();
        start();
      } else stop();
    }).observe(el, { attributes: true, attributeFilter: ["class"] });
    try {
      low = JSON.parse(localStorage.getItem("pf-settings") || "{}").fx === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
    }
    const r0 = rng(77);
    for (let i = 0; i < 14; i++) wisps.push({ x: 120 + r0() * 1360, y: 430 + r0() * 380, p: r0() * 6.28, sp: 0.2 + r0() * 0.4 });
    chips();
    resize();
    start();
    window.__pf = Object.assign(window.__pf || {}, { camp: { openPanel, closePanel, CAMP, campAudio, state: () => ({ open: openK, w: VW, h: VH, s: S, running: !!raf }) } });
  }
  function chips() {
    if (!panel) return;
    const h = el.querySelector(".hcard.on"), hd = h && HEROES.find((x) => x.id === h.dataset.id);
    if (hd) {
      panel.querySelector(".chname").textContent = hd.name;
      panel.querySelector(".chpor").style.backgroundImage = "url(assets/chars/" + hd.sprite + ".png)";
    }
    const d = el.querySelector(".dbtn.on b");
    panel.querySelector(".cmname").textContent = d ? d.textContent : "Medium";
  }
  function hot(c, b) {
    if (stage.querySelector(".cc.hot") !== b) {
      stage.querySelectorAll(".cc.hot").forEach((x) => x.classList.remove("hot"));
      b.classList.add("hot");
      burst3(c, 8);
      window.dispatchEvent(new CustomEvent("camp:hover", { detail: { option: c.k } }));
      campAudio.blip(c.k === "play" ? 520 : 380);
    }
  }
  function select(c, b) {
    api.sfx.click();
    campAudio.start();
    b.classList.remove("react");
    void b.offsetWidth;
    b.classList.add("react");
    burst3(c, 26);
    window.dispatchEvent(new CustomEvent("camp:select", { detail: { option: c.k } }));
    if (c.k === "settings") {
      api.openSettings();
      return;
    }
    openPanel(c.k);
  }
  function openPanel(k) {
    openK = k;
    const c = CAMP.find((x) => x.k === k), t = TITLES[k];
    panel.querySelectorAll(".csec").forEach((s) => s.classList.toggle("on", s.dataset.k === k));
    panel.querySelector(".cph small").textContent = t[1];
    panel.querySelector(".cph h2").innerHTML = svg(k) + t[0];
    panel.querySelector(".cpor").style.backgroundImage = "url(assets/chars/" + c.sprite + ".png)";
    panel.querySelector(".cpbody").scrollTop = 0;
    panel.setAttribute("aria-hidden", "false");
    stage.querySelectorAll(".cc").forEach((x) => x.classList.toggle("sel", x.dataset.k === k));
    el.classList.add("pan");
    chips();
    if (k === "play") api.refreshTitle && api.refreshTitle();
  }
  function closePanel(silent) {
    openK = null;
    if (!panel) return;
    panel.setAttribute("aria-hidden", "true");
    el.classList.remove("pan");
    stage.querySelectorAll(".cc.sel").forEach((x) => x.classList.remove("sel"));
  }
  function burst3(c, n) {
    if (low) n = Math.ceil(n / 3);
    const hy = c.y - 236 * c.s * 0.55;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 40 + Math.random() * 120;
      sparks.push({ x: c.x + (Math.random() - 0.5) * 40, y: hy + (Math.random() - 0.5) * 80, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: 0.6 + Math.random() * 0.5, m: 1.1, c: Math.random() < 0.5 ? "94,230,255" : "255,200,110" });
    }
  }
  function start() {
    if (!raf && el.classList.contains("show")) {
      last3 = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    campAudio.stop();
  }
  function resize() {
    if (!cv) return;
    VW = el.clientWidth || innerWidth;
    VH = el.clientHeight || innerHeight;
    DPR = Math.min(devicePixelRatio || 1, 2);
    if (VW * VH * DPR * DPR > 42e5) DPR = Math.sqrt(42e5 / (VW * VH));
    cv.width = Math.round(VW * DPR);
    cv.height = Math.round(VH * DPR);
    S = Math.min(VW / SW, VH / SH);
    if (VW / VH > 1.9) S = Math.min(VW / SW, VH / (SH * 0.94));
    OX = (VW - SW * S) / 2;
    OY = (VH - SH * S) / 2;
    if (VH < 520) {
      S = Math.min(VW / SW, VH / (SH * 0.9));
      OX = (VW - SW * S) / 2;
      OY = VH - SH * S;
    }
    stage.style.transform = "translate(" + OX + "px," + OY + "px) scale(" + S + ")";
    el.style.setProperty("--cs", S.toFixed(4));
    el.classList.toggle("short", VH < 520);
    buildLayers();
  }
  function mk2() {
    const c = document.createElement("canvas");
    c.width = Math.round((VW + PAD * 2) * DPR);
    c.height = Math.round(VH * DPR);
    const x = c.getContext("2d");
    x.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0);
    return [c, x];
  }
  var ridge2 = (x, a, f, p) => Math.sin(x * f + p) * a + Math.sin(x * f * 2.3 + p * 1.7) * a * 0.45 + Math.sin(x * f * 5.1 + p * 0.3) * a * 0.18;
  function buildLayers() {
    const xmin = -OX / S - PAD / S - 40, xmax = (VW - OX) / S + PAD / S + 40, ymax = (VH - OY) / S + 10;
    const st = (x) => x.setTransform(DPR * S, 0, 0, DPR * S, (PAD + OX) * DPR, OY * DPR);
    const [sky, k] = mk2();
    k.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0);
    let gr = k.createLinearGradient(0, 0, 0, OY + 520 * S);
    gr.addColorStop(0, "#05061a");
    gr.addColorStop(0.45, "#120d33");
    gr.addColorStop(0.8, "#2a1640");
    gr.addColorStop(1, "#4a2140");
    k.fillStyle = gr;
    k.fillRect(-PAD, 0, VW + PAD * 2, VH);
    st(k);
    for (const [x, y, r, col] of [[420, 120, 420, "rgba(110,60,255,.16)"], [760, 210, 360, "rgba(40,200,220,.10)"], [1100, 90, 380, "rgba(255,80,170,.10)"], [200, 300, 300, "rgba(60,120,255,.08)"]]) {
      const q2 = k.createRadialGradient(x, y, 0, x, y, r);
      q2.addColorStop(0, col);
      q2.addColorStop(1, "rgba(0,0,0,0)");
      k.fillStyle = q2;
      k.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const r1 = rng(11);
    stars = [];
    for (let i = 0; i < 260; i++) {
      const x = xmin + r1() * (xmax - xmin), y = -OY / S + r1() * (480 + OY / S), z = r1();
      k.fillStyle = "rgba(230,225,255," + (0.25 + z * 0.6).toFixed(2) + ")";
      k.fillRect(x, y, 1 + z * 1.6, 1 + z * 1.6);
      if (z > 0.86) stars.push({ x, y, z, p: r1() * 6.28 });
    }
    const mx = 1235, my = 165, mr = 72;
    let q = k.createRadialGradient(mx, my, mr, mx, my, mr * 3.2);
    q.addColorStop(0, "rgba(200,180,255,.28)");
    q.addColorStop(1, "rgba(200,180,255,0)");
    k.fillStyle = q;
    k.beginPath();
    k.arc(mx, my, mr * 3.2, 0, 7);
    k.fill();
    k.save();
    k.beginPath();
    k.arc(mx, my, mr, 0, 7);
    k.moveTo(mx + 20, my - 80);
    k.lineTo(mx + 85, my - 30);
    k.lineTo(mx + 30, my - 18);
    k.lineTo(mx + 52, my + 4);
    k.lineTo(mx + 90, my + 10);
    k.lineTo(mx + 90, my - 90);
    k.closePath();
    k.clip("evenodd");
    q = k.createRadialGradient(mx - 25, my - 25, 5, mx, my, mr);
    q.addColorStop(0, "#fbf7ff");
    q.addColorStop(0.6, "#c9bdf0");
    q.addColorStop(1, "#7d6cb8");
    k.fillStyle = q;
    k.beginPath();
    k.arc(mx, my, mr, 0, 7);
    k.fill();
    k.fillStyle = "rgba(90,70,150,.35)";
    for (const [cx, cy, cr2] of [[-22, 14, 12], [8, 30, 8], [-30, -20, 7], [14, -6, 5], [-6, 48, 6]]) {
      k.beginPath();
      k.arc(mx + cx, my + cy, cr2, 0, 7);
      k.fill();
    }
    k.strokeStyle = "rgba(60,40,110,.6)";
    k.lineWidth = 1.6;
    k.beginPath();
    k.moveTo(mx - 50, my + 40);
    k.lineTo(mx - 20, my + 6);
    k.lineTo(mx + 6, my + 14);
    k.lineTo(mx + 30, my - 18);
    k.stroke();
    k.restore();
    k.fillStyle = "#b9acea";
    for (const [sx, sy, sr, ra] of [[1345, 118, 14, 0.4], [1372, 158, 9, 1.2], [1328, 82, 7, 2], [1402, 128, 5, 0.8], [1390, 92, 4, 2.6]]) {
      k.save();
      k.translate(sx, sy);
      k.rotate(ra);
      k.beginPath();
      k.moveTo(-sr, -sr * 0.4);
      k.lineTo(sr * 0.3, -sr);
      k.lineTo(sr, sr * 0.2);
      k.lineTo(-sr * 0.2, sr * 0.8);
      k.closePath();
      k.fill();
      k.restore();
    }
    const [mt, m] = mk2();
    st(m);
    for (const [base, amp, f2, ph, col, rim] of [[400, 70, 6e-3, 1, "#24184a", "rgba(170,150,255,.35)"], [455, 50, 9e-3, 4, "#1a1238", "rgba(140,120,230,.25)"]]) {
      m.beginPath();
      m.moveTo(xmin, 560);
      for (let x = xmin; x <= xmax; x += 8) m.lineTo(x, base - Math.abs(ridge2(x, amp, f2, ph)));
      m.lineTo(xmax, 560);
      m.closePath();
      m.fillStyle = col;
      m.fill();
      m.strokeStyle = rim;
      m.lineWidth = 1.5;
      m.beginPath();
      for (let x = xmin; x <= xmax; x += 8) m.lineTo(x, base - Math.abs(ridge2(x, amp, f2, ph)));
      m.stroke();
    }
    const [ru, u] = mk2();
    st(u);
    u.fillStyle = "#120c22";
    u.beginPath();
    u.moveTo(xmin, 520);
    for (let x = xmin; x <= xmax; x += 10) u.lineTo(x, 488 + ridge2(x, 8, 0.02, 2));
    u.lineTo(xmax, 520);
    u.closePath();
    u.fill();
    const pillar = (x, w, h, cut) => {
      u.beginPath();
      u.moveTo(x, 495);
      u.lineTo(x, 495 - h);
      u.lineTo(x + w * 0.35, 495 - h + cut);
      u.lineTo(x + w * 0.6, 495 - h - cut * 0.4);
      u.lineTo(x + w, 495 - h + cut * 0.8);
      u.lineTo(x + w, 495);
      u.closePath();
      u.fill();
      u.fillStyle = "rgba(120,100,200,.18)";
      u.fillRect(x, 495 - h + cut, 2, h - cut);
      u.fillStyle = "#120c22";
    };
    pillar(60, 46, 230, 16);
    pillar(150, 40, 150, 12);
    pillar(-120, 50, 190, 20);
    pillar(1540, 44, 170, 14);
    pillar(1640, 48, 240, 18);
    u.lineWidth = 34;
    u.strokeStyle = "#120c22";
    u.beginPath();
    u.arc(330, 495, 105, Math.PI, Math.PI * 1.62);
    u.stroke();
    u.fillRect(209, 380, 34, 115);
    u.save();
    u.translate(1300, 470);
    u.rotate(-0.22);
    u.beginPath();
    u.moveTo(-170, 18);
    u.lineTo(120, -30);
    u.lineTo(190, -6);
    u.lineTo(150, 22);
    u.lineTo(-120, 40);
    u.closePath();
    u.fill();
    u.beginPath();
    u.moveTo(40, -18);
    u.lineTo(90, -70);
    u.lineTo(112, -66);
    u.lineTo(92, -22);
    u.closePath();
    u.fill();
    u.shadowColor = "#5ee6ff";
    u.shadowBlur = 10;
    u.fillStyle = "rgba(94,230,255,.85)";
    for (let i = 0; i < 6; i++) u.fillRect(-90 + i * 32, 6 - i * 4.5, 10, 4);
    u.fillStyle = "rgba(255,120,80,.8)";
    u.fillRect(150, 4, 6, 6);
    u.restore();
    const [gd, d] = mk2();
    st(d);
    gr = d.createLinearGradient(0, 490, 0, 900);
    gr.addColorStop(0, "#1c1430");
    gr.addColorStop(0.5, "#130e20");
    gr.addColorStop(1, "#0a0712");
    d.fillStyle = gr;
    d.beginPath();
    d.moveTo(xmin, 505);
    for (let x = xmin; x <= xmax; x += 10) d.lineTo(x, 498 + ridge2(x, 5, 0.03, 5));
    d.lineTo(xmax, ymax);
    d.lineTo(xmin, ymax);
    d.closePath();
    d.fill();
    const r2 = rng(5);
    for (let row = 0; row < 16; row++) {
      const y = 505 + Math.pow(row / 15, 1.55) * (ymax - 505), sh = 6 + row * 4.2, sw = 30 + row * 11;
      let x = xmin - r2() * sw;
      while (x < xmax) {
        const w = sw * (0.7 + r2() * 0.6), l = 8 + r2() * 6, dd = Math.hypot((x + w / 2 - FX) / 1.4, (y - FY) * 2.2);
        if (dd > 150) {
          d.fillStyle = "hsl(" + (255 + r2() * 20).toFixed(0) + "," + (10 + r2() * 8).toFixed(0) + "%," + l.toFixed(1) + "%)";
          d.beginPath();
          d.moveTo(x + 2 + r2() * 4, y - sh / 2);
          d.lineTo(x + w - 2 - r2() * 4, y - sh / 2 + r2() * 2);
          d.lineTo(x + w - r2() * 3, y + sh / 2);
          d.lineTo(x + r2() * 3, y + sh / 2 - r2() * 2);
          d.closePath();
          d.fill();
          d.fillStyle = "rgba(255,255,255,.04)";
          d.fillRect(x + 3, y - sh / 2, w - 6, 1.2);
          if (r2() < 0.22) {
            d.fillStyle = "rgba(70,120,60," + (0.18 + r2() * 0.2).toFixed(2) + ")";
            d.beginPath();
            d.ellipse(x + r2() * w, y + sh * 0.35, w * 0.25, sh * 0.25, 0, 0, 7);
            d.fill();
          }
          if (r2() < 0.1) {
            d.fillStyle = "rgba(150,140,170,.25)";
            for (let a = 0; a < 5; a++) d.fillRect(x + r2() * w, y + (r2() - 0.5) * sh, 1.5, 1.5);
          }
        }
        x += w + 2;
      }
    }
    q = d.createRadialGradient(FX, FY + 8, 10, FX, FY + 8, 200);
    q.addColorStop(0, "#2a1b18");
    q.addColorStop(0.6, "rgba(30,20,22,.8)");
    q.addColorStop(1, "rgba(20,14,22,0)");
    d.save();
    d.translate(FX, FY + 8);
    d.scale(1, 0.36);
    d.translate(-FX, -FY - 8);
    d.fillStyle = q;
    d.beginPath();
    d.arc(FX, FY + 8, 200, 0, 7);
    d.fill();
    d.restore();
    for (const [x, y, h, w] of [[120, 640, 120, 42], [1480, 630, 110, 40], [600, 880, 160, 58]]) {
      d.fillStyle = "#1d1630";
      d.beginPath();
      d.moveTo(x - w / 2, y);
      d.lineTo(x - w * 0.42, y - h);
      d.lineTo(x + w * 0.1, y - h - 10);
      d.lineTo(x + w * 0.45, y - h + 14);
      d.lineTo(x + w / 2, y);
      d.closePath();
      d.fill();
      d.fillStyle = "rgba(255,255,255,.05)";
      d.fillRect(x - w * 0.42, y - h, 3, h);
      d.fillStyle = "rgba(0,0,0,.35)";
      d.beginPath();
      d.ellipse(x + 10, y, w * 0.8, 9, 0, 0, 7);
      d.fill();
    }
    const [fg, f] = mk2();
    st(f);
    f.fillStyle = "#06040b";
    const tuft = (x, y, n, hh) => {
      for (let i = 0; i < n; i++) {
        const a = -1.9 + i / n * 1.2, L = hh * (0.6 + i * 37 % 10 / 20);
        f.beginPath();
        f.moveTo(x - 5 + i * 4, y);
        f.quadraticCurveTo(x + i * 4 + Math.cos(a) * L * 0.4, y - L * 0.6, x + i * 4 + Math.cos(a) * L, y + Math.sin(a) * L);
        f.lineTo(x + i * 4 + 4, y);
        f.fill();
      }
    };
    tuft(xmin + 30, ymax, 14, 90);
    tuft(xmax - 120, ymax, 14, 100);
    tuft(330, ymax, 8, 50);
    tuft(1250, ymax, 8, 55);
    f.beginPath();
    f.moveTo(xmin, ymax);
    f.lineTo(xmin, 600);
    f.lineTo(xmin + 70, 610);
    f.lineTo(xmin + 90, ymax);
    f.fill();
    f.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0);
    q = f.createRadialGradient(VW / 2, VH * 0.58, Math.min(VW, VH) * 0.35, VW / 2, VH * 0.58, Math.max(VW, VH) * 0.78);
    q.addColorStop(0, "rgba(0,0,0,0)");
    q.addColorStop(1, "rgba(0,0,0,.62)");
    f.fillStyle = q;
    f.fillRect(-PAD, 0, VW + PAD * 2, VH);
    layers = { sky, mt, ru, gd, fg };
  }
  function loop(now2) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now2 - last3) / 1e3);
    last3 = now2;
    T += dt;
    tx += (px - tx) * Math.min(1, dt * 3);
    ty += (py - ty) * Math.min(1, dt * 3);
    FL = 0.86 + Math.sin(T * 11) * 0.06 + Math.sin(T * 23.7 + 1) * 0.04 + Math.sin(T * 5.3) * 0.05;
    el.style.setProperty("--fl", FL.toFixed(3));
    if (!layers) return;
    campAudio.tick(T);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    const L = (c, k, ky) => (g.setTransform(1, 0, 0, 1, 0, 0), g.drawImage(c, Math.round((-PAD - tx * k) * DPR), Math.round(-ty * (ky || 0) * DPR)));
    L(layers.sky, 6, 3);
    g.setTransform(DPR, 0, 0, DPR, (OX - tx * 6) * DPR, (OY - ty * 3) * DPR);
    g.scale(S, S);
    for (const s of stars) {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(T * (0.8 + s.z) + s.p));
      g.fillStyle = "rgba(255,250,255," + a.toFixed(2) + ")";
      g.fillRect(s.x - 0.5, s.y - 2, 1.5, 5);
      g.fillRect(s.x - 2, s.y - 0.5, 5, 1.5);
    }
    L(layers.mt, 12, 4);
    L(layers.ru, 22, 6);
    L(layers.gd, 34, 8);
    g.setTransform(DPR * S, 0, 0, DPR * S, (OX - tx * 34) * DPR, (OY - ty * 8) * DPR);
    g.globalCompositeOperation = "lighter";
    g.save();
    g.translate(FX, FY);
    g.scale(1, 0.42);
    let q = g.createRadialGradient(0, 0, 20, 0, 0, 620);
    q.addColorStop(0, "rgba(255,140,60," + (0.42 * FL).toFixed(3) + ")");
    q.addColorStop(0.35, "rgba(255,90,30," + (0.16 * FL).toFixed(3) + ")");
    q.addColorStop(1, "rgba(255,60,0,0)");
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, 0, 620, 0, 7);
    g.fill();
    g.restore();
    for (const [x, y, h] of [[120, 640, 120], [1480, 630, 110], [600, 880, 160]]) {
      const a = 0.45 + 0.35 * Math.sin(T * 1.6 + x);
      g.strokeStyle = "rgba(94,230,255," + a.toFixed(2) + ")";
      g.lineWidth = 3;
      g.shadowColor = "#5ee6ff";
      g.shadowBlur = 14;
      const cy = y - h * 0.55, r = h * 0.12;
      g.beginPath();
      g.moveTo(x, cy - r * 2);
      g.lineTo(x, cy + r * 2);
      g.moveTo(x - r, cy - r);
      g.lineTo(x + r, cy + r * 0.2);
      g.moveTo(x + r, cy - r * 1.2);
      g.lineTo(x - r, cy + r);
      g.stroke();
      g.beginPath();
      g.arc(x, cy - r * 2.6, r * 0.45, 0, 7);
      g.stroke();
    }
    g.shadowBlur = 0;
    g.globalCompositeOperation = "source-over";
    drawFire();
    const cap2 = low ? 26 : 90;
    if (embers.length < cap2 && Math.random() < (low ? 0.4 : 0.9)) embers.push({ x: FX + (Math.random() - 0.5) * 80, y: FY - 20 - Math.random() * 40, vx: (Math.random() - 0.5) * 30, vy: -(60 + Math.random() * 110), l: 1.6 + Math.random() * 2.4, m: 4, p: Math.random() * 6.28, r: 1.2 + Math.random() * 2 });
    g.globalCompositeOperation = "lighter";
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.l -= dt;
      if (e.l <= 0) {
        embers.splice(i, 1);
        continue;
      }
      e.x += (e.vx + Math.sin(T * 2 + e.p) * 26) * dt;
      e.y += e.vy * dt;
      const a = Math.min(1, e.l / 1.2);
      g.fillStyle = "rgba(255," + (120 + Math.floor(a * 100)) + ",50," + a.toFixed(2) + ")";
      g.beginPath();
      g.arc(e.x, e.y, e.r * (0.6 + a * 0.6), 0, 7);
      g.fill();
    }
    for (const w of wisps) {
      const x = w.x + Math.sin(T * w.sp + w.p) * 40, y = w.y + Math.cos(T * w.sp * 1.3 + w.p) * 18, a = 0.25 + 0.25 * Math.sin(T * 2 + w.p);
      q = g.createRadialGradient(x, y, 0, x, y, 14);
      q.addColorStop(0, "rgba(120,240,255," + a.toFixed(2) + ")");
      q.addColorStop(1, "rgba(120,240,255,0)");
      g.fillStyle = q;
      g.fillRect(x - 14, y - 14, 28, 28);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.l -= dt;
      if (s.l <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 60 * dt;
      s.vx *= 0.98;
      const a = Math.min(1, s.l * 1.6);
      g.fillStyle = "rgba(" + s.c + "," + a.toFixed(2) + ")";
      g.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
    }
    g.globalCompositeOperation = "source-over";
    stage.style.translate = -tx * 34 + "px " + -ty * 8 + "px";
    L(layers.fg, 60, 12);
  }
  function drawFire() {
    const ring = [];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283;
      ring.push([FX + Math.cos(a) * 108, FY + Math.sin(a) * 34, Math.sin(a)]);
    }
    const stone = ([x, y, sn]) => {
      g.fillStyle = "#2c2538";
      g.beginPath();
      g.ellipse(x, y, 24, 14, 0, 0, 7);
      g.fill();
      const lit = sn < 0 ? 0.55 : 0.25;
      g.fillStyle = "rgba(255,150,80," + (lit * FL).toFixed(3) + ")";
      g.beginPath();
      g.ellipse(x, y - 4, 18, 7, 0, 0, 7);
      g.fill();
    };
    ring.filter((r) => r[2] < 0).forEach(stone);
    g.save();
    g.translate(FX, FY - 6);
    for (const [ang, len] of [[0.35, 170], [-0.35, 170], [0.05, 150]]) {
      g.save();
      g.rotate(ang);
      g.fillStyle = "#3a2416";
      g.beginPath();
      g.roundRect(-len / 2, -12, len, 24, 12);
      g.fill();
      g.fillStyle = "#5a3a22";
      g.fillRect(-len / 2 + 10, -10, len - 20, 5);
      g.globalCompositeOperation = "lighter";
      g.fillStyle = "rgba(255,110,30," + (0.55 * FL).toFixed(3) + ")";
      g.fillRect(-len * 0.28, -12, len * 0.56, 6);
      g.restore();
    }
    g.restore();
    g.globalCompositeOperation = "lighter";
    let q = g.createRadialGradient(FX, FY - 70, 8, FX, FY - 70, 260);
    q.addColorStop(0, "rgba(255,200,110," + (0.5 * FL).toFixed(3) + ")");
    q.addColorStop(0.5, "rgba(255,110,40," + (0.12 * FL).toFixed(3) + ")");
    q.addColorStop(1, "rgba(255,80,20,0)");
    g.fillStyle = q;
    g.beginPath();
    g.arc(FX, FY - 70, 260, 0, 7);
    g.fill();
    const LAY = [["255,70,20", 0.6, 62, 150], ["255,140,40", 0.6, 46, 122], ["255,210,110", 0.6, 30, 88], ["255,246,214", 0.55, 14, 52]];
    LAY.forEach(([col, al, hw, H2], li) => {
      for (let k = -3; k <= 3; k++) {
        const h = H2 * (0.62 + 0.38 * Math.abs(Math.sin(T * (2.6 + li * 0.7) + k * 2.3 + li))) * (1 - Math.abs(k) * 0.17), x = FX + k * hw * 0.36, sw = Math.sin(T * 4.6 + k * 1.3 + li) * (10 - li * 2), w = hw * (1 - Math.abs(k) * 0.15), b = FY - 8;
        g.fillStyle = "rgba(" + col + "," + (al * (0.75 + 0.25 * FL)).toFixed(3) + ")";
        g.beginPath();
        g.moveTo(x - w / 2, b);
        g.quadraticCurveTo(x - w * 0.62, b - h * 0.45, x + sw, b - h);
        g.quadraticCurveTo(x + w * 0.62, b - h * 0.45, x + w / 2, b);
        g.quadraticCurveTo(x, b + w * 0.25, x - w / 2, b);
        g.fill();
      }
    });
    g.globalCompositeOperation = "source-over";
    ring.filter((r) => r[2] >= 0).forEach(stone);
  }
  var campAudio = /* @__PURE__ */ (() => {
    let ac = null, out2 = null, on = false, next = 0;
    const level = () => api && !api.isMuted() ? 0.5 * (api.getVolume ? api.getVolume() : 0.6) : 0;
    const noise2 = (dur) => {
      const b = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return b;
    };
    return {
      start() {
        if (on) return;
        try {
          ac = ac || new (window.AudioContext || window.webkitAudioContext)();
          if (ac.state === "suspended") ac.resume();
          out2 = ac.createGain();
          out2.gain.value = level();
          out2.connect(ac.destination);
          const n = ac.createBufferSource();
          n.buffer = noise2(2);
          n.loop = true;
          const lp = ac.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.value = 380;
          const gn = ac.createGain();
          gn.gain.value = 0.16;
          n.connect(lp);
          lp.connect(gn);
          gn.connect(out2);
          n.start();
          on = true;
          this._n = n;
        } catch (e) {
        }
      },
      stop() {
        if (!on) return;
        try {
          this._n.stop();
          out2.disconnect();
        } catch (e) {
        }
        on = false;
      },
      tick(t) {
        if (!on) return;
        out2.gain.value = level();
        if (t < next) return;
        next = t + 0.05 + Math.random() * 0.35;
        try {
          const s = ac.createBufferSource();
          s.buffer = noise2(0.03);
          const hp = ac.createBiquadFilter();
          hp.type = "highpass";
          hp.frequency.value = 1800 + Math.random() * 2500;
          const gn = ac.createGain();
          const n = ac.currentTime;
          gn.gain.setValueAtTime(0.05 + Math.random() * 0.16, n);
          gn.gain.exponentialRampToValueAtTime(1e-3, n + 0.04);
          s.connect(hp);
          hp.connect(gn);
          gn.connect(out2);
          s.start(n);
        } catch (e) {
        }
      },
      blip(f) {
        if (!on) return;
        try {
          const o = ac.createOscillator(), gn = ac.createGain(), n = ac.currentTime;
          o.type = "triangle";
          o.frequency.setValueAtTime(f, n);
          o.frequency.exponentialRampToValueAtTime(f * 1.5, n + 0.12);
          gn.gain.setValueAtTime(1e-4, n);
          gn.gain.exponentialRampToValueAtTime(0.08, n + 0.02);
          gn.gain.exponentialRampToValueAtTime(1e-4, n + 0.25);
          o.connect(gn);
          gn.connect(out2);
          o.start(n);
          o.stop(n + 0.3);
        } catch (e) {
        }
      },
      get on() {
        return on;
      }
    };
  })();

  // js/layout.js
  var view = { vw: 1, vh: 1, dpr: 1, scale: 1, ox: 0, oy: 0, inset: { t: 0, r: 0, b: 0, l: 0 } };
  var probe = null;
  function readInsets() {
    if (!probe) {
      probe = document.createElement("div");
      probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
      document.body.appendChild(probe);
    }
    const s = getComputedStyle(probe);
    return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
  }
  function fitView(cv3, wrap2) {
    const r = wrap2.getBoundingClientRect();
    const vw = Math.max(1, Math.round(r.width)), vh = Math.max(1, Math.round(r.height));
    const ins = readInsets();
    const availW = Math.max(1, vw - ins.l - ins.r);
    let s = Math.min(availW / W, vh / H);
    if (!isFinite(s) || s <= 0) s = 0.5;
    view.vw = vw;
    view.vh = vh;
    view.inset = ins;
    view.scale = s;
    view.ox = ins.l + (availW - W * s) / 2;
    view.oy = (vh - H * s) / 2;
    view.dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    const pw = Math.round(vw * view.dpr), ph = Math.round(vh * view.dpr);
    if (cv3.width !== pw || cv3.height !== ph) {
      cv3.width = pw;
      cv3.height = ph;
    }
    cv3.style.width = vw + "px";
    cv3.style.height = vh + "px";
    const st = wrap2.style;
    st.setProperty("--sat", ins.t + "px");
    st.setProperty("--sar", ins.r + "px");
    st.setProperty("--sab", ins.b + "px");
    st.setProperty("--sal", ins.l + "px");
  }
  function clientToWorld(cx, cy) {
    return [(cx - view.ox) / view.scale, (cy - view.oy) / view.scale];
  }
  function worldToScreen(x, y) {
    return [view.ox + x * view.scale, view.oy + y * view.scale];
  }
  function bgWidth() {
    const need = W * view.scale * view.dpr;
    return need <= 1280 ? 1280 : need <= 1920 ? 1920 : need <= 2560 ? 2560 : 3200;
  }
  var root = document.documentElement;
  var isTouchDevice = () => !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  var standalone = () => !!(window.matchMedia && (matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches)) || navigator.standalone === true;
  function fsSupported() {
    return !!(root.requestFullscreen || root.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
  }
  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function lockLandscape() {
    try {
      const o = screen.orientation;
      if (o && typeof o.lock === "function") return o.lock("landscape").then(() => true, () => false);
    } catch (e) {
    }
    return Promise.resolve(false);
  }
  function enterFullscreen() {
    let p = Promise.resolve(isFullscreen());
    if (!isFullscreen() && fsSupported()) {
      try {
        const rq = root.requestFullscreen || root.webkitRequestFullscreen;
        const res = rq.call(root, { navigationUI: "hide" });
        p = Promise.resolve(res).then(() => true, () => false);
      } catch (e) {
        p = Promise.resolve(false);
      }
    }
    return p.then((ok2) => {
      if (isTouchDevice()) lockLandscape();
      return ok2;
    });
  }
  function exitFullscreen() {
    try {
      if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
    } catch (e) {
    }
    try {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex) ex.call(document);
    } catch (e) {
    }
  }
  function toggleFullscreen() {
    if (isFullscreen()) exitFullscreen();
    else enterFullscreen();
  }
  var autoDone = false;
  function autoFullscreen() {
    if (autoDone || !isTouchDevice() || isFullscreen() || !fsSupported() || standalone()) return;
    autoDone = true;
    enterFullscreen().then((ok2) => {
      if (!ok2) autoDone = false;
    });
  }
  function portraitBlocked() {
    if (!window.matchMedia || !matchMedia("(orientation: portrait)").matches || !isTouchDevice()) return false;
    return Math.min(screen.width || 9999, screen.height || 9999) < 600;
  }

  // js/ui.js
  var $ = (s) => document.querySelector(s);
  var ICON = {
    coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd23a" stroke="#9a6a00" stroke-width="2"/><path d="M12 6v12M15 8.5c-1-1-5-1.5-5 1s5 1.5 5 4-4 2-5 1" fill="none" stroke="#9a6a00" stroke-width="2" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" fill="#ff4d6d" stroke="#7a0e22" stroke-width="2"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="#7de36b" stroke="#1d4d14" stroke-width="2" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
    ff: '<svg viewBox="0 0 24 24"><path d="M3 5l9 7-9 7zM12 5l9 7-9 7z" fill="currentColor"/></svg>',
    ff3: '<svg viewBox="0 0 30 24"><path d="M1 5l8 7-8 7zM10 5l8 7-8 7zM19 5l8 7-8 7z" fill="currentColor"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pop: '<svg viewBox="0 0 24 24"><g stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/></g><circle cx="12" cy="12" r="3.5" fill="#ff5a5a"/></svg>',
    balloon: '<svg viewBox="0 0 40 52"><ellipse cx="20" cy="20" rx="16" ry="19" fill="#e8333b" stroke="#6b0f13" stroke-width="2.5"/><ellipse cx="13" cy="12" rx="4" ry="6" fill="#fff" opacity=".7" transform="rotate(-25 13 12)"/><path d="M16 39h8l-4 5z" fill="#b0222a"/><path d="M20 44c-3 3 3 5 0 8" stroke="#ddd" stroke-width="1.5" fill="none"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>'
  };
  var fmt = (n) => Math.floor(n).toLocaleString("en-US");
  var cv2;
  var ctx2;
  var wrap;
  var achT = 1;
  var ody = null;
  var placing = null;
  var hover = null;
  var selected = null;
  var mapPick = 0;
  var diffPick = "medium";
  var heroPick = "corvin";
  var bossPick = "dread";
  var lockPick = null;
  var showNums = true;
  try {
    heroPick = localStorage.getItem("pf-hero") || "corvin";
    bossPick = localStorage.getItem("pf-boss") || "dread";
    showNums = localStorage.getItem("pf-nums") !== "0";
  } catch (e) {
  }
  var shopDefs = () => TOWERS.concat([HEROES.find((h) => h.id === (G ? G.heroId : heroPick)) || HEROES[0]]);
  var PATHNAMES = ["Top", "Middle", "Bottom"];
  var PKEYS = [",", ".", "/"];
  function boot() {
    cv2 = $("#cv");
    ctx2 = cv2.getContext("2d");
    wrap = $("#wrap");
    buildShop();
    buildTitle();
    buildHud();
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", () => setTimeout(fit, 250));
    if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
    document.addEventListener("fullscreenchange", () => {
      fit();
      syncFsBtn();
    });
    document.addEventListener("webkitfullscreenchange", () => {
      fit();
      syncFsBtn();
    });
    fit();
    cv2.addEventListener("pointermove", onMove);
    cv2.addEventListener("pointerdown", onDown);
    cv2.addEventListener("pointerleave", () => {
      hover = null;
    });
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", () => initAudio(), { once: false, capture: true });
    document.addEventListener("click", () => {
      if (G && !$("#title").classList.contains("show")) autoFullscreen();
    });
    $("#go").onclick = goPressed;
    $("#auto").onclick = () => {
      G.auto = !G.auto;
      syncAuto();
      sfx.click();
      if (G.auto && !G.running) startRound();
    };
    $("#mute").onclick = () => {
      setMuted(!isMuted());
      $("#mute").innerHTML = isMuted() ? ICON.mute : ICON.sound;
    };
    $("#mute").innerHTML = isMuted() ? ICON.mute : ICON.sound;
    if ($("#musicBtn")) {
      $("#musicBtn").onclick = () => {
        initAudio();
        startMusic();
        setMusic(!isMusicOn());
        musicIcon();
      };
      musicIcon();
    }
    $("#menuBtn").innerHTML = ICON.menu;
    $("#menuBtn").onclick = () => openMenu();
    if ($("#setBtn")) {
      $("#setBtn").innerHTML = GEAR;
      $("#setBtn").onclick = () => openSettings();
    }
    requestAnimationFrame(loop2);
  }
  function musicIcon() {
    const b = $("#musicBtn");
    if (!b) return;
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/>' + (isMusicOn() ? "" : '<path d="M3 3l18 18" stroke="#ff6b6b" stroke-width="2.6"/>') + "</svg>";
    b.classList.toggle("off", !isMusicOn());
  }
  function fit() {
    if (!cv2) return;
    fitView(cv2, wrap);
    layoutTick();
  }
  function toWorld(e) {
    return clientToWorld(e.clientX, e.clientY);
  }
  var pending = null;
  var dragState = null;
  var suppressClick = false;
  var hintT = 0;
  var trayOpen = true;
  var trayRestore = false;
  var panelOpen = false;
  var sellArm = null;
  var rotPaused = false;
  var bigScreen = () => view.vw >= 1e3 && view.vh >= 560;
  function buildShop() {
    const box = $("#shopList");
    box.innerHTML = "";
    for (const d of shopDefs()) {
      const b = document.createElement("button");
      b.className = "tcard" + (d.hero ? " hero" : "") + (G && G.daily && !d.hero && !G.daily.allowed.includes(d.id) ? " locked" : "");
      b.dataset.id = d.id;
      b.innerHTML = '<span class="por" style="background-image:url(assets/chars/' + d.sprite + '.png)"></span><span class="tn">' + d.name + '</span><span class="tr">' + d.role + '</span><span class="tc" data-cost="' + d.cost + '"></span><kbd>' + d.key + "</kbd>";
      b.onclick = () => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        startPlacing(d);
        if (isTouchDevice()) showHint("Tap the map to place " + d.name);
      };
      b.onmouseenter = () => {
        if (!dragState) showTip(b, "<b>" + d.name + " <i>" + d.role + "</i></b>" + d.desc);
      };
      b.onmouseleave = hideTip;
      b.addEventListener("pointerdown", (e) => trayDown(e, b, d));
      box.appendChild(b);
    }
  }
  function setTray(open) {
    trayOpen = !!open;
    const t = $("#tray");
    t.classList.toggle("open", trayOpen);
    $("#app").classList.toggle("tray-open", trayOpen);
    const tab = $("#trayTab");
    if (tab) tab.setAttribute("aria-expanded", trayOpen ? "true" : "false");
  }
  function trayAuto() {
    if (selected && panelOpen) {
      if (trayOpen) {
        trayRestore = true;
        setTray(false);
      }
    } else if (trayRestore) {
      trayRestore = false;
      setTray(true);
    }
  }
  function showHint(msg, ms = 2200) {
    const h = $("#hint");
    if (!h) return;
    h.textContent = msg;
    h.classList.add("show");
    clearTimeout(hintT);
    hintT = setTimeout(() => h.classList.remove("show"), ms);
  }
  function startPlacing(d) {
    if (!G || G.over) return false;
    if (d.hero && G.towers.some((t) => t.def.hero)) {
      sfx.deny();
      return false;
    }
    if (G.daily && !d.hero && !G.daily.allowed.includes(d.id)) {
      sfx.deny();
      return false;
    }
    if (G.cash < price(d.cost)) {
      sfx.deny();
      flashCash();
      return false;
    }
    placing = d;
    pending = null;
    hideConfirm();
    select2(null);
    sfx.click();
    document.querySelectorAll(".tcard").forEach((c) => c.classList.toggle("active", c.dataset.id === d.id));
    return true;
  }
  function stopPlacing() {
    placing = null;
    pending = null;
    dragState = null;
    hideConfirm();
    $("#app").classList.remove("dragging");
    $("#tray").classList.remove("cancel");
    document.querySelectorAll(".tcard.active").forEach((c) => c.classList.remove("active"));
  }
  function flashCash() {
    const c = $("#cash");
    c.classList.remove("flash");
    void c.offsetWidth;
    c.classList.add("flash");
  }
  function trayDown(e, card, d) {
    if (e.button > 0 || !G || G.over || dragState) return;
    dragState = { id: e.pointerId, card, d, sx: e.clientX, sy: e.clientY, type: e.pointerType, on: false, cx: e.clientX, cy: e.clientY };
    try {
      card.setPointerCapture(e.pointerId);
    } catch (er) {
    }
    card.addEventListener("pointermove", trayMove);
    card.addEventListener("pointerup", trayUp);
    card.addEventListener("pointercancel", trayCancel);
  }
  function trayEnd() {
    const ds = dragState;
    if (!ds) return;
    ds.card.removeEventListener("pointermove", trayMove);
    ds.card.removeEventListener("pointerup", trayUp);
    ds.card.removeEventListener("pointercancel", trayCancel);
    try {
      ds.card.releasePointerCapture(ds.id);
    } catch (er) {
    }
  }
  function trayMove(e) {
    const ds = dragState;
    if (!ds || e.pointerId !== ds.id) return;
    ds.cx = e.clientX;
    ds.cy = e.clientY;
    if (!ds.on) {
      const dx = e.clientX - ds.sx, dy = e.clientY - ds.sy, dist = Math.hypot(dx, dy);
      const go = ds.type === "mouse" ? dist > 6 : Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.1;
      if (!go) return;
      if (!startPlacing(ds.d)) {
        trayEnd();
        dragState = null;
        suppressClick = true;
        return;
      }
      ds.on = true;
      suppressClick = true;
      $("#app").classList.add("dragging");
      hideTip();
      try {
        ds.card.setPointerCapture(ds.id);
      } catch (er) {
      }
    }
    e.preventDefault();
    dragAim(ds);
  }
  function dragAim(ds) {
    const lift = ds.type === "mouse" ? 0 : 64;
    const w = clientToWorld(ds.cx, ds.cy - lift);
    ds.wx = w[0];
    ds.wy = w[1];
    hover = w;
    G.hover = w;
    G.hoverT = G.time;
    const r = $("#tray").getBoundingClientRect();
    ds.overTray = trayOpen && ds.cx >= r.left && ds.cy >= r.top;
    $("#tray").classList.toggle("cancel", !!ds.overTray);
  }
  function trayUp(e) {
    const ds = dragState;
    if (!ds || e.pointerId !== ds.id) return;
    trayEnd();
    if (!ds.on) {
      dragState = null;
      return;
    }
    ds.cx = e.clientX;
    ds.cy = e.clientY;
    dragAim(ds);
    const ok2 = !ds.overTray && canPlace(ds.d, ds.wx, ds.wy) && G.cash >= buyCost(ds.d, ds.wx, ds.wy);
    dragState = null;
    $("#app").classList.remove("dragging");
    $("#tray").classList.remove("cancel");
    if (!ok2) {
      if (!ds.overTray) sfx.deny();
      stopPlacing();
      hover = null;
      return;
    }
    setPending(ds.d, Math.round(ds.wx), Math.round(ds.wy));
  }
  function trayCancel(e) {
    const ds = dragState;
    if (!ds || e.pointerId !== ds.id) return;
    trayEnd();
    const was = ds.on;
    dragState = null;
    $("#app").classList.remove("dragging");
    $("#tray").classList.remove("cancel");
    if (was) stopPlacing();
  }
  document.addEventListener("touchmove", (e) => {
    if (dragState && dragState.on && e.cancelable) e.preventDefault();
  }, { passive: false });
  function setPending(d, x, y) {
    placing = d;
    pending = { x, y };
    hover = [x, y];
    sfx.click();
    renderConfirm();
  }
  function confirmPending() {
    if (!pending || !placing) return;
    const t = place(placing, pending.x, pending.y);
    if (t) {
      stopPlacing();
      select2(t);
    } else {
      sfx.deny();
      flashCash();
    }
  }
  function renderConfirm() {
    const el2 = $("#pconf");
    if (!pending || !placing) {
      hideConfirm();
      return;
    }
    const cost = buyCost(placing, pending.x, pending.y), ok2 = G.cash >= cost && canPlace(placing, pending.x, pending.y);
    el2.innerHTML = '<button class="pc ok' + (ok2 ? "" : " poor") + '" aria-label="Place ' + placing.name + '"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Place</span><b>$' + fmt(cost) + '</b></button><button class="pc no" aria-label="Cancel placement">' + ICON.close + "</button>";
    el2.classList.add("show");
    el2.querySelector(".ok").onclick = confirmPending;
    el2.querySelector(".no").onclick = () => {
      sfx.click();
      stopPlacing();
    };
  }
  function hideConfirm() {
    const el2 = $("#pconf");
    if (el2) {
      el2.classList.remove("show");
      el2.innerHTML = "";
    }
  }
  function onMove(e) {
    hover = toWorld(e);
    if (G) {
      G.hover = hover;
      G.hoverT = G.time;
    }
  }
  function onDown(e) {
    initAudio();
    const [x, y] = toWorld(e);
    hover = [x, y];
    if (!G) return;
    G.hover = hover;
    G.hoverT = G.time;
    if (lockPick && G.towers.includes(lockPick)) {
      lockPick.lockX = x;
      lockPick.lockY = y;
      if (lockPick.def.mortar) G.retargets = (G.retargets || 0) + 1;
      else lockPick.mode = lockPick.def.heli ? 2 : 1;
      lockPick = null;
      sfx.click();
      renderInspector();
      return;
    }
    if (!placing && G.coins.some((c) => Math.hypot(c.x - x, c.y - y) < 40)) return;
    if (powerPick) {
      if (usePower(powerPick, x, y)) {
        powerPick = null;
        renderPowers();
      } else sfx.deny();
      return;
    }
    {
      const ob = obstacleAt(x, y);
      if (ob) {
        clearObstacle(ob);
        return;
      }
    }
    if (placing) {
      const ok2 = canPlace(placing, x, y) && G.cash >= buyCost(placing, x, y);
      if (!ok2) {
        sfx.deny();
        if (G.cash < buyCost(placing, x, y)) flashCash();
        return;
      }
      if (e.pointerType === "mouse" && !pending) {
        const t = place(placing, x, y);
        if (t) {
          if (!e.shiftKey) stopPlacing();
          select2(t);
        } else sfx.deny();
      } else setPending(placing, Math.round(x), Math.round(y));
      return;
    }
    const reach = e.pointerType === "mouse" ? 0 : 14;
    let best = null, bd = 1e9;
    for (const t of G.towers) {
      const d = Math.hypot(t.x - x, t.y - 10 - y);
      if (d < Math.max(28, t.def.foot + 10) + reach && d < bd) {
        bd = d;
        best = t;
      }
    }
    select2(best);
  }
  function onKey(e) {
    if (!G || $("#title").classList.contains("show")) return;
    if (e.target && e.target.tagName === "INPUT") return;
    const k = e.key;
    if (k === " ") {
      e.preventDefault();
      goPressed();
      return;
    }
    if (k === "Escape") {
      stopPlacing();
      select2(null);
      return;
    }
    if (k === "Enter" && pending) {
      e.preventDefault();
      confirmPending();
      return;
    }
    if (selected && PKEYS.includes(k)) {
      e.preventDefault();
      buy(PKEYS.indexOf(k));
      return;
    }
    if (selected && k === "Tab") {
      e.preventDefault();
      cycleMode(e.shiftKey ? -1 : 1);
      return;
    }
    if (selected && (k === "Backspace" || k === "Delete")) {
      e.preventDefault();
      doSell();
      return;
    }
    const d = shopDefs().find((t) => t.key === k);
    if (d) {
      startPlacing(d);
      return;
    }
    const ab = "qwertyuiop".indexOf(k.toLowerCase());
    if (ab >= 0) {
      const list = abilityList();
      if (list[ab]) {
        useAbility(list[ab].t, list[ab].a);
        renderAbilities(true);
      }
    }
  }
  function goPressed() {
    initAudio();
    if (!G || G.over) return;
    if (!G.running) {
      startRound();
    } else {
      G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 3 : 1;
      sfx.click();
    }
    updateGo();
  }
  function updateGo() {
    const b = $("#go");
    const ic = !G.running ? ICON.play : G.speed === 1 ? ICON.play : G.speed === 2 ? ICON.ff : ICON.ff3;
    b.innerHTML = ic + '<span class="gl">' + (!G.running ? "Start" : G.speed + "x") + "</span>";
    b.className = "go" + (G.running ? " s" + G.speed : " ready");
    b.title = G.running ? "Speed " + G.speed + "x (Space)" : "Start round (Space)";
    b.setAttribute("aria-label", G.running ? "Game speed " + G.speed + "x. Tap to change" : "Start round");
  }
  function syncAuto() {
    const a = $("#auto");
    if (!a) return;
    a.classList.toggle("on", !!(G && G.auto));
    a.setAttribute("aria-pressed", G && G.auto ? "true" : "false");
  }
  function select2(t) {
    if (t !== selected) {
      sellArm = null;
      panelOpen = !!t && bigScreen();
    }
    selected = t;
    trayAuto();
    renderInspector();
  }
  function buy(p) {
    if (!selected) return;
    if (selected.def.hero) {
      if (p === 1) {
        heroLevelUp(selected);
        renderInspector();
      }
      return;
    }
    if (upgrade(selected, p)) renderInspector();
    else {
      const i = upgradeInfo(selected, p);
      if (i.state === "poor") flashCash();
    }
  }
  function cycleMode(d) {
    if (selected.def.mortar) {
      lockPick = lockPick === selected ? null : selected;
      sfx.click();
      renderInspector();
      return;
    }
    if (selected.def.stance) {
      setStance(selected, selected.stance ? 0 : 1);
      sfx.click();
      renderInspector();
      return;
    }
    const n = selected.def.gun && !(selected.eff && selected.eff.autoAim) ? 2 : (selected.def.modes || MODES).length;
    selected.mode = (selected.mode + d + n) % n;
    sfx.click();
    renderInspector();
  }
  function doSell() {
    if (!selected) return;
    sellArm = null;
    sell(selected);
    select2(null);
  }
  function trySell() {
    if (!selected) return;
    if (!isTouchDevice() || sellArm && sellArm.t === selected && Date.now() < sellArm.until) {
      doSell();
      return;
    }
    sellArm = { t: selected, until: Date.now() + 3e3 };
    sfx.click();
    renderInspector();
    setTimeout(() => {
      if (sellArm && Date.now() >= sellArm.until) {
        sellArm = null;
        renderInspector();
      }
    }, 3100);
  }
  var inspKey = "";
  function inspSig() {
    if (!selected) return "";
    const t = selected;
    return [panelOpen ? 1 : 0, sellArm && sellArm.t === t && Date.now() < sellArm.until ? 1 : 0, t.id, t.tiers.join(), !!t.paragon, JSON.stringify(paragonInfo(t) && [paragonInfo(t).ok, paragonInfo(t).has, paragonInfo(t).degree]), t.mode, t.camoPri, t.lvl, t.def.hero ? G.cash >= heroLevelCost(t) : 0, ...[0, 1, 2].map((p) => upgradeInfo(t, p).state)].join("|");
  }
  function renderInspector() {
    const el2 = $("#insp"), qb = $("#qbar");
    if (!selected || !G.towers.includes(selected)) {
      selected = null;
      el2.className = "insp";
      qb.className = "";
      qb.innerHTML = "";
      inspKey = "";
      trayAuto();
      return;
    }
    const t = selected, d = t.def;
    if (!panelOpen) {
      el2.className = "insp";
      el2.innerHTML = "";
      inspKey = inspSig();
      renderQuick(t);
      return;
    }
    qb.className = "";
    qb.innerHTML = "";
    el2.className = "insp show " + (t.x > W / 2 ? "left" : "right");
    let h = '<div class="ihead"><span class="ipor" style="background-image:url(assets/chars/' + d.sprite + '.png)"></span><div><div class="iname">' + d.name + '</div><div class="irole">' + d.role + '</div><div class="ipops">' + ICON.pop + '<b id="ipops">' + fmt(t.pops) + '</b> pops <span class="idps">DPS <b id="idps">' + fmt(Math.round(t.dps || 0)) + '</b></span></div></div><button class="icol" aria-label="Collapse panel">' + ICON.down + '</button><button class="iclose" aria-label="Deselect tower">' + ICON.close + "</button></div>";
    h += '<div class="itarget"><button class="tprev" aria-label="Previous targeting">' + ICON.left + "</button><span>" + (d.pad || d.heli ? "Flight: " : d.stance ? "Stance: " : d.mortar ? "Aim: " : "") + (d.stance ? d.modes[t.stance || 0] : (d.modes || MODES)[t.mode % (d.modes || MODES).length]) + '<kbd>Tab</kbd></span><button class="tnext" aria-label="Next targeting">' + ICON.right + "</button>" + (t.eff && t.eff.camo ? '<button class="camop' + (t.camoPri ? " on" : "") + '" title="Camo priority">' + ICON.eye + "</button>" : "") + "</div>";
    if (d.gun || d.heli || d.mortar) h += '<div class="glock"><button class="setlock' + (lockPick === t ? " on" : "") + '">' + (lockPick === t ? d.mortar ? "Click the map to aim" : "Click the map to lock" : d.mortar ? "Set Target" : "Set Lock") + "</button></div>";
    if (d.hero) {
      const need = HERO_XP(t.lvl), pct = t.lvl >= 20 ? 100 : Math.min(100, t.xp / need * 100);
      let lv = "";
      for (let i = 0; i < 20; i++) lv += '<li class="' + (i < t.lvl ? "got" : i === t.lvl ? "next" : "") + '"><b>' + (i + 1) + "</b>" + d.perks[i] + "</li>";
      h += '<div class="hlvl"><b>Level ' + t.lvl + '</b><div class="xbar"><i style="width:' + pct + '%"></i></div>' + (t.lvl < 20 ? '<button class="ubtn ' + (G.cash >= heroLevelCost(t) ? "ok" : "poor") + ' hlup"><span class="un">Level ' + (t.lvl + 1) + ": " + d.perks[t.lvl] + '</span><span class="uc">$' + fmt(heroLevelCost(t)) + "</span><kbd>.</kbd></button>" : '<div class="ubtn max"><span class="un">Max level</span></div>') + '<ol class="perks">' + lv + "</ol></div>";
    } else if (t.paragon) {
      h += '<div class="para"><div class="pbadge"><small>Degree</small>' + t.degree + "</div><div><b>" + d.paragon.name + "</b><small>Paragon / Tier 6</small><p>" + d.paragon.desc + "</p></div></div>";
    } else for (let p = 0; p < 3; p++) {
      const inf = upgradeInfo(t, p), tier = t.tiers[p];
      let pips = "";
      for (let i = 0; i < 5; i++) pips += '<i class="' + (i < tier ? "on" : "") + '"></i>';
      let btn;
      if (inf.state === "max") btn = '<div class="ubtn max"><span class="un">Path maxed</span><span class="uc">' + d.paths[p][4][0] + "</span></div>";
      else {
        const u = inf.u;
        btn = '<button class="ubtn ' + inf.state + '" data-p="' + p + '"><img src="assets/icons/' + u[2] + '.png" alt=""><span class="un">' + u[0] + '</span><span class="uc">' + (inf.state === "locked" ? ICON.lock + "Locked" : "$" + fmt(inf.cost)) + "</span><kbd>" + PKEYS[p] + "</kbd></button>";
      }
      h += '<div class="upath p' + p + '"><div class="pips">' + pips + "</div>" + btn + "</div>";
    }
    const pi = paragonInfo(t);
    if (pi) h += pi.ready ? '<button class="pbtn' + (pi.ok ? " ok" : " poor") + '"><b>Paragon Upgrade</b><span>' + pi.P.name + " / Degree " + pi.degree + "</span><em>" + (pi.cost ? "$" + fmt(pi.cost) : "Free in Sandbox") + "</em></button>" : '<div class="pbtn wait"><b>Paragon: ' + pi.P.name + "</b><span>Needs a Tier 5 on: " + ["Top", "Middle", "Bottom"].filter((_, i) => !pi.has[i]).join(", ") + "</span></div>";
    const armed = !!(sellArm && sellArm.t === t && Date.now() < sellArm.until);
    h += '<div class="ifoot">' + (G.chimps ? '<button class="sell off" disabled>No selling in CHIMPS</button>' : '<button class="sell' + (armed ? " arm" : "") + '"><span>' + (armed ? "Tap again to sell" : "Sell") + "</span><b>$" + fmt(sellValue(t)) + "</b><kbd>Del</kbd></button>") + '<button class="itree" title="Upgrade tree">Tree</button></div>';
    el2.innerHTML = h;
    inspKey = inspSig();
    el2.querySelector(".iclose").onclick = () => select2(null);
    el2.querySelector(".tprev").onclick = () => cycleMode(-1);
    el2.querySelector(".tnext").onclick = () => cycleMode(1);
    const cp = el2.querySelector(".camop");
    if (cp) cp.onclick = () => {
      t.camoPri = !t.camoPri;
      renderInspector();
    };
    el2.querySelector(".sell").onclick = trySell;
    el2.querySelector(".icol").onclick = () => {
      panelOpen = false;
      trayAuto();
      renderInspector();
    };
    const pb = el2.querySelector(".pbtn.ok");
    if (pb) pb.onclick = () => {
      const np = makeParagon(t);
      if (np) select2(np);
    };
    const sl = el2.querySelector(".setlock");
    if (sl) sl.onclick = () => {
      lockPick = t;
      renderInspector();
    };
    el2.querySelector(".itree").onclick = () => openTree(t.def.id, t);
    const hl = el2.querySelector(".hlup");
    if (hl) hl.onclick = () => {
      heroLevelUp(t);
      renderInspector();
    };
    el2.querySelectorAll(".ubtn[data-p]").forEach((b) => {
      const p = +b.dataset.p;
      b.onclick = () => buy(p);
      b.onmouseenter = () => {
        const inf = upgradeInfo(t, p);
        if (!inf.u) return;
        const dl = deltaOf(t, p);
        G.previewRange = dl && dl.range ? { t, r: dl.range } : null;
        showTip(b, "<b>" + PATHNAMES[p] + " Tier " + inf.tier + ": " + inf.u[0] + "</b>" + (dl ? '<div class="dstrip">' + dl.list.map((x) => "<i>" + x + "</i>").join("") + "</div>" : "") + inf.u[3] + (inf.state === "locked" ? "<em>Locked: a tower can use two paths, and only one of them can go past Tier 2.</em>" : ""));
      };
      b.onmouseleave = () => {
        hideTip();
        if (G) G.previewRange = null;
      };
    });
  }
  var PATHS_ICON = '<svg viewBox="0 0 24 24"><path d="M12 21v-9M12 12L5 5M12 12l7-7M12 12V4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function quickUp(t) {
    const d = t.def;
    if (d.hero) {
      if (t.lvl >= 20) return null;
      const c = heroLevelCost(t);
      return { name: "Level " + (t.lvl + 1), cost: c, ok: G.cash >= c, act: () => {
        heroLevelUp(t);
        renderInspector();
      } };
    }
    const pi = paragonInfo(t);
    if (pi && pi.ready) return { tag: "Paragon", name: pi.P.name, cost: pi.cost || 0, ok: pi.ok, act: () => {
      const np = makeParagon(t);
      if (np) select2(np);
    } };
    if (t.paragon) return null;
    let best = null;
    for (let p = 0; p < 3; p++) {
      const i = upgradeInfo(t, p);
      if (i.state === "max" || i.state === "locked" || !i.u) continue;
      const c = { p, name: i.u[0], cost: i.cost, ok: i.state === "ok", tier: t.tiers[p] };
      if (!best || c.tier > best.tier || c.tier === best.tier && c.cost < best.cost) best = c;
    }
    if (best) {
      const p = best.p;
      best.act = () => {
        if (!upgrade(t, p)) flashCash();
        else renderInspector();
      };
    }
    return best;
  }
  function renderQuick(t) {
    const qb = $("#qbar"), u = quickUp(t), armed = !!(sellArm && sellArm.t === t && Date.now() < sellArm.until);
    let h = "";
    if (u) h += '<button class="qb up ' + (u.ok ? "ok" : "poor") + '" data-a="up"><span class="ql">' + (u.tag || "Upgrade") + '</span><span class="qn">' + u.name + '</span><b class="qc">' + (u.cost ? "$" + fmt(u.cost) : "Free") + "</b></button>";
    else h += '<div class="qb max"><span class="ql">Fully upgraded</span></div>';
    if (!G.chimps) h += '<button class="qb sell' + (armed ? " arm" : "") + '" data-a="sell"><span class="ql">' + (armed ? "Tap again" : "Sell") + '</span><b class="qc">$' + fmt(sellValue(t)) + "</b></button>";
    h += '<button class="qb more" data-a="more" aria-label="Upgrade paths and targeting">' + PATHS_ICON + "</button>";
    qb.innerHTML = h;
    qb.className = "show";
    qb._u = u;
    qb.querySelectorAll("button").forEach((b) => b.onclick = () => {
      const a = b.dataset.a;
      if (a === "up") {
        if (qb._u && qb._u.ok) qb._u.act();
        else {
          sfx.deny();
          flashCash();
        }
      } else if (a === "sell") trySell();
      else if (a === "more") {
        panelOpen = true;
        sfx.click();
        trayAuto();
        renderInspector();
      }
    });
  }
  function showTip(anchor, html) {
    const tp = $("#tip");
    tp.innerHTML = html;
    tp.classList.add("show");
    const r = anchor.getBoundingClientRect();
    const tw = tp.offsetWidth;
    let x = r.left - tw - 10;
    if (x < 8) x = r.right + 10;
    if (x + tw > innerWidth - 8) x = Math.max(8, innerWidth - tw - 8);
    tp.style.left = x + "px";
    tp.style.top = Math.max(8, Math.min(innerHeight - tp.offsetHeight - 8, r.top)) + "px";
  }
  function hideTip() {
    $("#tip").classList.remove("show");
  }
  function abilityList() {
    const out2 = [];
    if (!G) return out2;
    for (const t of G.towers) for (const a of abilitiesOf(t)) out2.push({ t, a });
    return out2;
  }
  var abKey = "";
  function renderAbilities(force) {
    const list = abilityList();
    const key = list.map((x) => x.t.id + x.a.id).join();
    const bar = $("#abil");
    if (key !== abKey || force) {
      abKey = key;
      bar.innerHTML = "";
      list.forEach((x, i) => {
        const b = document.createElement("button");
        b.className = "ab";
        b.title = x.a.name + " (" + x.t.def.name + ")";
        b.innerHTML = '<img src="assets/icons/' + (ABIL_ICON[x.a.id] || x.a.icon) + '.png" alt=""><span class="sw"></span><span class="cdn"></span><kbd>' + "QWERTYUIOP"[i] + '</kbd><span class="al">' + x.a.name + "</span>";
        b.onclick = () => {
          useAbility(x.t, x.a);
        };
        bar.appendChild(b);
      });
    }
    const btns = bar.children;
    list.forEach((x, i) => {
      const b = btns[i];
      if (!b) return;
      const cd = Math.max(0, x.t.acd[x.a.id] || 0);
      const f = cd / x.a.cd;
      b.style.setProperty("--cd", f * 360 + "deg");
      b.classList.toggle("ready", cd <= 0);
      const cn = b.querySelector(".cdn");
      const txt = cd > 0 ? String(Math.ceil(cd)) : "";
      if (cn.textContent !== txt) cn.textContent = txt;
      b.classList.toggle("active", (x.t.aact[x.a.id] || 0) > 0);
    });
  }
  function buildTitle() {
    const el2 = $("#title");
    el2.innerHTML = '<div class="tbox"><div class="logo"><h1><span>AIRRON\u2019S</span><em>STAND</em></h1></div><p class="sub">Place heroes. Pick upgrade paths. Hold the ruins of Airron\u2019s Fall. Stand against every wave.</p><div class="maps"></div><div class="modes"><div class="daily" id="daily"></div><div class="odyssey" id="odyssey"></div></div><h3 class="sect">Choose your hero</h3><div class="tbtns"><button class="mastbtn" id="mastBtn">Mastery <b id="mastPts"></b></button><button class="mastbtn treebtn" id="treeBtn">Towers</button><button class="mastbtn achbtn" id="achBtn">Achievements <b id="achN"></b></button><button class="mastbtn guidebtn" id="guideBtn">Field Guide</button><button class="mastbtn setbtn" id="setTBtn">Settings</button></div><div class="heroes"></div><div class="diffs"></div><div class="bpick" id="bossPick"><span>Boss</span><button data-b="dread">Dreadblimp</button><button data-b="vortex">Vortex <small>Storm Overlord</small></button><button data-b="phantom">Phantom <small>Shadow Boss</small></button></div><div class="playrow"><button class="big alt" id="contBtn"></button><button class="big" id="playBtn">' + ICON.play + ' New game</button></div><p class="foot"><a href="/games/">Back to Games Planet</a></p></div>';
    const mbox = el2.querySelector(".maps");
    MAPS.forEach((m, i) => {
      const b = document.createElement("button");
      b.className = "mcard" + (i === mapPick ? " on" : "");
      const c = document.createElement("canvas");
      c.width = 320;
      c.height = 180;
      b.appendChild(c);
      b.insertAdjacentHTML("beforeend", '<span class="mt ' + m.tier.toLowerCase() + '">' + m.tier + '</span><span class="medals" data-m="' + i + '"></span><b>' + m.name + "</b><small>" + m.blurb + "</small>");
      b.onclick = () => {
        mapPick = i;
        sfx.click();
        mbox.querySelectorAll(".mcard").forEach((x, j) => x.classList.toggle("on", j === i));
        updateCont();
      };
      mbox.appendChild(b);
      requestAnimationFrame(() => c.getContext("2d").drawImage(drawMapBg(m, 640, 360), 0, 0, 320, 180));
    });
    const dbox = el2.querySelector(".diffs");
    for (const k of Object.keys(DIFFS)) {
      const b = document.createElement("button");
      b.className = "dbtn " + k + (k === diffPick ? " on" : "");
      b.innerHTML = "<b>" + DIFFS[k].name + "</b><small>" + (DIFFS[k].impop ? "1 life, 1.2x prices" : DIFFS[k].apop ? "Nonstop rounds" : DIFFS[k].defl ? "R31, $20k, no income" : DIFFS[k].half ? "Half pop and round cash" : DIFFS[k].dbl ? "2x blimp HP" : DIFFS[k].sandbox ? "Free build" : DIFFS[k].chimps ? "1 life, no selling" : DIFFS[k].boss ? "120 rounds, 5 bosses" : DIFFS[k].rounds + " rounds") + "</small>";
      b.onclick = () => {
        diffPick = k;
        sfx.click();
        dbox.querySelectorAll(".dbtn").forEach((x) => x.classList.toggle("on", x === b));
        updateCont();
      };
      dbox.appendChild(b);
    }
    const hbox = el2.querySelector(".heroes");
    for (const h of HEROES) {
      const b = document.createElement("button");
      b.className = "hcard" + (h.id === heroPick ? " on" : "");
      b.dataset.id = h.id;
      b.title = h.desc;
      b.dataset.tip = h.desc;
      b.innerHTML = '<span class="por" style="background-image:url(assets/chars/' + h.sprite + '.png)"></span><b>' + h.name + "</b><small>" + h.role + "</small><em>" + h.desc + "</em>";
      b.onclick = () => {
        heroPick = h.id;
        try {
          localStorage.setItem("pf-hero", h.id);
        } catch (e) {
        }
        sfx.click();
        hbox.querySelectorAll(".hcard").forEach((x) => x.classList.toggle("on", x === b));
      };
      hbox.appendChild(b);
    }
    el2.querySelectorAll("#bossPick button").forEach((b) => {
      b.classList.toggle("on", b.dataset.b === bossPick);
      b.onclick = () => {
        bossPick = b.dataset.b;
        try {
          localStorage.setItem("pf-boss", bossPick);
        } catch (e) {
        }
        sfx.click();
        el2.querySelectorAll("#bossPick button").forEach((x) => x.classList.toggle("on", x === b));
      };
    });
    renderDaily();
    el2.querySelector("#playBtn").onclick = () => {
      initAudio();
      startGame(mapPick, diffPick);
    };
    el2.querySelector("#mastBtn").onclick = () => openMastery();
    el2.querySelector("#achBtn").onclick = () => openAch();
    el2.querySelector("#guideBtn").onclick = () => openGuide();
    el2.querySelector("#setTBtn").onclick = () => openSettings();
    renderOdy();
    el2.querySelector("#treeBtn").onclick = () => openTree(TOWERS[0].id);
    refreshTitle();
    el2.querySelector("#contBtn").onclick = () => {
      const sv = readSave(mapPick, diffPick);
      if (sv) {
        initAudio();
        startGame(mapPick, diffPick, sv);
      }
    };
    updateCont();
    initCamp(el2, { openTree, openMastery, openAch, openCareer, openGuide, openSettings, refreshTitle, sfx, isMuted, setMuted, getVolume, initAudio });
    el2.classList.add("show");
  }
  function refreshTitle() {
    const md = loadMedals();
    document.querySelectorAll(".medals").forEach((el2) => {
      const m = md[el2.dataset.m] || {};
      el2.innerHTML = [["easy", "E"], ["medium", "M"], ["hard", "H"], ["elite", "X"], ["chimps", "C"], ["impop", "I"], ["boss", "B"], ["halfcash", "$"], ["dblhp", "2x"], ["apop", "A"], ["deflation", "D"]].map(([k, l]) => '<i class="md ' + k + (m[k] ? " got" : "") + '" title="' + DIFFS[k].name + (m[k] ? " cleared" : "") + '">' + l + "</i>").join("");
      const card = el2.closest(".mcard");
      const gold = ["easy", "medium", "hard", "elite"].every((k) => m[k]);
      if (card) {
        card.classList.toggle("gold", gold && !m.chimps);
        card.classList.toggle("black", gold && !!m.chimps);
      }
    });
    const p = document.querySelector("#mastPts");
    if (p) p.textContent = loadM().points + " pts";
  }
  function openMastery() {
    const el2 = $("#mastery");
    const d = loadM();
    let h = '<div class="tbox mast"><h2>Mastery</h2><p class="pts">Points: <b>' + d.points + '</b> <small>Earn 1 every 10 rounds cleared and 1 to 4 for each win (Easy to Elite).</small></p><div class="mcols">';
    for (const [c, name] of COLS) {
      h += '<div class="mcol ' + c + '"><h3>' + name + "</h3>";
      for (const p of PERKS.filter((x) => x.col === c)) {
        const own = d.owned[p.id], lock = p.req && !d.owned[p.req];
        h += '<button class="perk' + (own ? " own" : lock ? " lock" : d.points >= p.cost ? " can" : "") + '" data-id="' + p.id + '"><b>' + p.name + "</b><span>" + p.desc + "</span><em>" + (own ? "Unlocked" : lock ? "Needs " + PERKS.find((x) => x.id === p.req).name : p.cost + " pt" + (p.cost > 1 ? "s" : "")) + "</em></button>";
      }
      h += "</div>";
    }
    h += '</div><div class="playrow"><button class="big alt" id="mReset">Reset points</button><button class="big" id="mClose">Done</button></div></div>';
    el2.innerHTML = h;
    el2.classList.add("show");
    el2.querySelectorAll(".perk").forEach((b) => b.onclick = () => {
      if (buyPerk(b.dataset.id)) {
        sfx.upgrade();
        openMastery();
      } else sfx.deny();
    });
    el2.querySelector("#mReset").onclick = () => {
      resetM();
      openMastery();
    };
    el2.querySelector("#mClose").onclick = () => {
      el2.classList.remove("show");
      refreshTitle();
    };
  }
  function buildSandbox() {
    const el2 = $("#sandbox");
    if (!G || !G.sandbox) {
      el2.className = "";
      el2.innerHTML = "";
      return;
    }
    const types = Object.keys(BT);
    el2.className = "show";
    el2.innerHTML = '<button class="sbtog" id="sbTog">Sandbox</button><div class="sbbody"><select id="sbType">' + types.map((t) => '<option value="' + t + '"' + (t === "moab" ? " selected" : "") + ">" + t.toUpperCase() + "</option>").join("") + '</select><label><input type="checkbox" id="sbCamo">Camo</label><label><input type="checkbox" id="sbRegrow">Regrow</label><label><input type="checkbox" id="sbFort">Fortified</label>' + [1, 10, 50].map((n) => '<button class="sbn" data-n="' + n + '">+' + n + "</button>").join("") + '<button id="sbBoss" class="sbboss">Boss Tier I</button><button id="sbVortex" class="sbboss vtx">Vortex Tier I</button><button id="sbPhantom" class="sbboss phm">Phantom Tier I</button><button id="sbClear">Clear</button><button id="sbPops">Reset pops</button><button id="sbCd">Reset cooldowns</button></div>';
    el2.querySelector("#sbTog").onclick = () => el2.classList.toggle("min");
    el2.querySelectorAll(".sbn").forEach((b) => b.onclick = () => {
      initAudio();
      sandboxSpawn(el2.querySelector("#sbType").value, +b.dataset.n, { camo: el2.querySelector("#sbCamo").checked, regrow: el2.querySelector("#sbRegrow").checked, fort: el2.querySelector("#sbFort").checked });
    });
    el2.querySelector("#sbVortex").onclick = () => {
      initAudio();
      sandboxSpawn("boss", 1, { bossTier: 1, vortex: true });
    };
    el2.querySelector("#sbPhantom").onclick = () => {
      initAudio();
      sandboxSpawn("boss", 1, { bossTier: 1, phantom: true });
    };
    el2.querySelector("#sbClear").onclick = () => sandboxClear();
    el2.querySelector("#sbBoss").onclick = () => {
      initAudio();
      sandboxSpawn("boss", 1, { bossTier: 1 });
    };
    el2.querySelector("#sbPops").onclick = () => {
      G.pops = 0;
      for (const t of G.towers) t.pops = 0;
    };
    el2.querySelector("#sbCd").onclick = () => sandboxResetCds();
  }
  var DTN = { sharp: "Sharp", blast: "Explosive", cold: "Cold", magic: "Energy", normal: "Normal", coldplus: "Cold" };
  var treeT = null;
  var treeWasPaused = false;
  function openTree(id, t) {
    const el2 = $("#tree");
    if (!el2.classList.contains("show")) {
      treeT = t || null;
      treeWasPaused = !!(G && G.paused);
    }
    const d = ALL.find((x) => x.id === id) || TOWERS[0];
    t = treeT && treeT.def.id === d.id ? treeT : null;
    const pr = (c) => "$" + fmt(G ? price(c) : c);
    let list = "";
    for (const x of ALL) list += '<button class="tl' + (x.id === d.id ? " on" : "") + (x.hero ? " hero" : "") + (x.paragon ? " par" : "") + '" data-id="' + x.id + '"><span class="por" style="background-image:url(assets/chars/' + x.sprite + '.png)"></span><b>' + x.name + "</b><small>" + x.role + "</small></button>";
    const b = d.base || {};
    const stat = (k, v) => "<div><small>" + k + "</small><b>" + v + "</b></div>";
    let st = d.cost ? stat("Cost", pr(d.cost)) : "";
    if (b.range) st += stat("Range", b.range >= 1e3 ? "Global" : b.range);
    if (b.rate) st += stat("Attacks / s", (1 / b.rate).toFixed(b.rate < 0.5 ? 1 : 2));
    if (b.dmg !== void 0 && b.kind !== "farm" && b.kind !== "support") st += stat("Damage", b.dmg);
    if (b.pierce) st += stat("Pierce", b.pierce + ((b.count || 1) > 1 ? " x" + b.count : ""));
    if (b.dtype) st += stat("Type", DTN[b.dtype] || b.dtype);
    if (b.kind) st += stat("Camo", b.camo ? "Yes" : "No");
    let body;
    if (d.hero) body = '<ol class="tperks">' + d.perks.map((p, i) => '<li class="' + (t && i < t.lvl ? "own" : "") + '"><b>' + (i + 1) + "</b>" + p + "</li>").join("") + "</ol>";
    else {
      body = '<div class="tpaths">';
      for (let p = 0; p < 3; p++) {
        body += '<div class="tpath p' + p + '"><h4>' + PATHNAMES[p] + " path</h4>";
        d.paths[p].forEach((u, i) => {
          const k = i + 1;
          let cls = "";
          if (t) {
            const others = [0, 1, 2].filter((q) => q !== p);
            if (t.paragon || t.tiers[p] >= k) cls = "own";
            else if (k > 2 && others.some((q) => t.tiers[q] > 2) || t.tiers[p] === 0 && others.every((q) => t.tiers[q] > 0)) cls = "lock";
            else if (t.tiers[p] === i) cls = "next";
          }
          body += '<div class="tu ' + cls + '"><img src="assets/icons/' + u[2] + '.png" alt=""><div><small>Tier ' + k + (cls === "own" ? " / Owned" : cls === "lock" ? " / Locked" : cls === "next" ? " / Next" : "") + "</small><b>" + u[0] + "</b><span>" + u[3] + "</span></div><em>" + pr(u[1]) + "</em></div>";
        });
        body += "</div>";
      }
      body += "</div>";
      if (d.paragon) {
        const P2 = d.paragon, own = t && t.paragon;
        body += '<div class="tpara' + (own ? " own" : "") + '"><img src="assets/icons/' + P2.icon + '.png" alt=""><div><small>Paragon / Tier 6' + (own ? " / Owned / Degree " + t.degree : "") + "</small><b>" + P2.name + "</b><span>" + P2.desc + '</span><span class="req">Needs a Tier 5 on every path on the map at once. Fusing absorbs every ' + d.name + ". Degree 1 to 100 comes from their pops, extra tiers and cash invested.</span></div><em>" + pr(P2.cost) + "</em></div>";
      }
    }
    el2.innerHTML = '<div class="tbox tree"><div class="tlist">' + list + '</div><div class="tmain"><div class="thead"><span class="tpor" style="background-image:url(assets/chars/' + d.sprite + '.png)"></span><div class="tinfo"><h2>' + d.name + '</h2><p class="trole">' + d.role + (d.hero ? " / Hero" : "") + (t ? " / Your tower: " + (t.paragon ? "Paragon, Degree " + t.degree : t.def.hero ? "Level " + t.lvl : t.tiers.join("-")) : "") + '</p><p class="tdesc">' + d.desc + '</p></div><button class="big tclose">Close</button></div><div class="tstats">' + st + "</div>" + body + "</div></div>";
    el2.classList.add("show");
    if (G) G.paused = true;
    el2.querySelectorAll(".tl").forEach((x) => x.onclick = () => {
      sfx.click();
      openTree(x.dataset.id);
    });
    el2.querySelector(".tclose").onclick = () => {
      el2.classList.remove("show");
      if (G) G.paused = treeWasPaused;
      treeT = null;
    };
  }
  function bossBar() {
    let el2 = $("#bossbar");
    const b = G.boss && !G.boss.dead && G.bloons.includes(G.boss) ? G.boss : null;
    if (!el2) {
      el2 = document.createElement("div");
      el2.id = "bossbar";
      $("#wrap").appendChild(el2);
      el2.innerHTML = '<div class="bbn"><b>Dreadblimp</b><span class="bbt"></span><span class="bbhp"></span></div><div class="bbbar"><i></i>' + [75, 50, 25].map((p) => '<em style="left:' + p + '%"><svg viewBox="0 0 24 24"><path d="M12 2C6.5 2 3 5.6 3 10c0 2.6 1.2 4.3 3 5.4V19h2.5v-2h2v2h3v-2h2v2H18v-3.6c1.8-1.1 3-2.8 3-5.4 0-4.4-3.5-8-9-8z" fill="currentColor" stroke="#000" stroke-width="1.2"/><circle cx="8.5" cy="10.5" r="2.2" fill="#000"/><circle cx="15.5" cy="10.5" r="2.2" fill="#000"/></svg></em>').join("") + "</div>";
    }
    el2.classList.toggle("show", !!b);
    if (!b) return;
    el2.querySelector(".bbn b").textContent = b.vortex ? "Vortex" : b.phantom ? "Phantom" : "Dreadblimp";
    el2.classList.toggle("vortex", !!b.vortex);
    el2.classList.toggle("phantom", !!b.phantom);
    el2.querySelector(".bbt").textContent = "Tier " + ROMAN[b.bossTier - 1];
    el2.querySelector(".bbhp").textContent = fmt(Math.max(0, Math.ceil(b.hp))) + " / " + fmt(b.maxhp);
    el2.querySelector("i").style.width = Math.max(0, b.hp / b.maxhp * 100) + "%";
    el2.querySelectorAll("em").forEach((e, i) => e.classList.toggle("hit", b.skulls > i));
  }
  function showQtip(fresh) {
    let q = $("#qtip");
    if (q) q.remove();
    let seen = false;
    try {
      seen = !!localStorage.getItem("pf-qtip");
    } catch (e) {
    }
    if (!fresh || seen) return;
    q = document.createElement("div");
    q.id = "qtip";
    q.innerHTML = '<span>Drag a tower from the tray onto the map, then press Start</span><button aria-label="Dismiss tip">Got it</button>';
    $("#wrap").appendChild(q);
    q.querySelector("button").onclick = hideQtip;
  }
  function hideQtip() {
    const q = $("#qtip");
    if (q) q.remove();
    try {
      localStorage.setItem("pf-qtip", "1");
    } catch (e) {
    }
  }
  function updateCont() {
    const bp = document.querySelector("#bossPick");
    if (bp) bp.style.display = diffPick === "boss" ? "" : "none";
    const b = document.querySelector("#contBtn");
    if (!b) return;
    const sv = readSave(mapPick, diffPick);
    b.style.display = sv ? "" : "none";
    if (sv) {
      const h = HEROES.find((x) => x.id === sv.heroId);
      b.innerHTML = "Continue saved run <small>Round " + sv.round + " / " + (h ? h.name : "") + "</small>";
    }
  }
  function startGame(mi, diff, save) {
    if (save) loadGame(save);
    else newGame(mi, diff, heroPick);
    G.bossKind = bossPick;
    applyCos();
    noteMap(mi);
    G.showNums = showNums;
    buildShop();
    buildSandbox();
    startMusic(G.map && G.map.id);
    placing = null;
    selected = null;
    pending = null;
    dragState = null;
    sellArm = null;
    panelOpen = false;
    trayRestore = false;
    hideConfirm();
    setTray(true);
    abKey = "-";
    $("#abil").innerHTML = "";
    buildPowers();
    renderInspector();
    abKey = "";
    $("#title").classList.remove("show");
    $("#end").classList.remove("show");
    $("#menu").classList.remove("show");
    syncAuto();
    updateGo();
    fit();
    sfx.start();
    showQtip(!save);
    autoFullscreen();
  }
  function openMenu() {
    if (!G) return;
    G.paused = true;
    const m = $("#menu");
    m.innerHTML = '<div class="tbox small"><h2>Paused</h2><label class="set">Volume<input type="range" id="sVol" min="0" max="1" step="0.05" value="' + getVolume() + '"></label><label class="set">Auto-start rounds<input type="checkbox" id="sAuto"' + (G.auto ? " checked" : "") + '></label><label class="set">Music<input type="checkbox" id="sMusic"' + (isMusicOn() ? " checked" : "") + '></label><label class="set">Show cash pop-ups<input type="checkbox" id="sNums"' + (showNums ? " checked" : "") + '></label><button class="big" id="mResume">' + ICON.play + ' Resume</button><button class="big alt" id="mRestart">Restart</button><button class="big alt" id="mHome">Map select</button></div>';
    m.classList.add("show");
    m.querySelector("#sVol").oninput = (e) => setVolume(+e.target.value);
    m.querySelector("#sMusic").onchange = (e) => {
      setMusic(e.target.checked);
      musicIcon();
    };
    m.querySelector("#sAuto").onchange = (e) => {
      G.auto = e.target.checked;
      syncAuto();
    };
    m.querySelector("#sNums").onchange = (e) => {
      showNums = e.target.checked;
      G.showNums = showNums;
      try {
        localStorage.setItem("pf-nums", showNums ? "1" : "0");
      } catch (er) {
      }
    };
    m.querySelector("#mResume").onclick = () => {
      G.paused = false;
      m.classList.remove("show");
    };
    m.querySelector("#mRestart").onclick = () => startGame(G.mapIdx, G.diff);
    m.querySelector("#mHome").onclick = () => {
      m.classList.remove("show");
      G.paused = false;
      updateCont();
      refreshTitle();
      $("#title").classList.add("show");
      startMusic("title");
    };
  }
  function showEnd() {
    const e = $("#end");
    if (e.classList.contains("show")) return;
    let mvp = null;
    for (const t of G.towers) if (!mvp || t.pops > mvp.pops) mvp = t;
    const mv = mvp ? '<div class="mvp"><span class="por" style="background-image:url(assets/chars/' + mvp.def.sprite + '.png)"></span><div><small>MVP</small><b>' + mvp.def.name + "</b><span>" + mvp.def.role + " / " + mvp.tiers.join("-") + '</span><span class="mp">' + fmt(mvp.pops) + " pops</span></div></div>" : "";
    const stats = '<div class="sum"><div><small>Total pops</small><b>' + fmt(G.pops) + "</b></div><div><small>Rounds cleared</small><b>" + fmt(G.roundsCleared || 0) + "</b></div><div><small>Cash earned</small><b>$" + fmt(G.cashEarned) + "</b></div></div>";
    const dl = G.towers.slice().sort((a, b) => b.pops - a.pops);
    const tot = dl.reduce((n, t) => n + t.pops, 0) || 1, top = dl.length ? Math.max(1, dl[0].pops) : 1;
    const chart = dl.length ? '<div class="dchart"><h3>Damage Breakdown</h3>' + dl.map((t) => '<div class="dbr"><span class="por" style="background-image:url(assets/chars/' + t.def.sprite + '.png)"></span><div class="dbm"><div class="dbt"><b>' + t.def.name + '</b><em class="' + (t.paragon ? "pg" : t.def.hero ? "hr" : "") + '">' + (t.paragon ? "Paragon D" + t.degree : t.def.hero ? "Lv " + t.lvl : t.tiers.join("-")) + "</em><span>" + fmt(t.pops) + " <small>" + Math.round(t.pops / tot * 1e3) / 10 + '%</small></span></div><div class="dbb"><i style="width:' + Math.max(1.5, t.pops / top * 100).toFixed(1) + '%"></i></div></div></div>').join("") + "</div>" : "";
    e.innerHTML = '<div class="tbox small ' + (G.won ? "win" : "lose") + '"><h2>' + (G.won ? "Victory" : "Defeat") + "</h2><p>" + G.map.name + " / " + DIFFS[G.diff].name + "</p>" + stats + (G.pointsEarned ? '<p class="earned">+' + G.pointsEarned + " Mastery point" + (G.pointsEarned > 1 ? "s" : "") + "</p>" : "") + mv + chart + (G.odysseyDone ? '<p class="earned">Odyssey Trophy earned</p>' : "") + (G.won && G.odyssey && G.odyssey.stage < 2 ? '<button class="big" id="eNext">Next Stage</button>' : G.won ? '<button class="big" id="eFree">Freeplay</button>' : '<button class="big" id="eRetry">Retry</button>') + '<button class="big alt" id="eHome">Map select</button></div>';
    e.classList.add("show");
    checkAch();
    const nx = e.querySelector("#eNext");
    if (nx) nx.onclick = () => nextStage();
    const f = e.querySelector("#eFree");
    if (f) f.onclick = () => {
      G.over = false;
      G.won = false;
      G.freeplay = true;
      e.classList.remove("show");
      saveGame();
      updateGo();
    };
    const r = e.querySelector("#eRetry");
    if (r) r.onclick = () => startGame(G.mapIdx, G.diff);
    e.querySelector("#eHome").onclick = () => {
      e.classList.remove("show");
      updateCont();
      refreshTitle();
      $("#title").classList.add("show");
      startMusic("title");
    };
  }
  var lastT = 0;
  var acc = 0;
  var hudT = 0;
  function loop2(ts) {
    requestAnimationFrame(loop2);
    const dt = Math.min(0.1, (ts - lastT) / 1e3 || 0);
    lastT = ts;
    if (G && !G.paused && !G.over) {
      acc += dt * (G.running ? G.speed : 1);
      let n = 0;
      while (acc >= STEP && n < 12) {
        snapBloons(G);
        step(STEP);
        acc -= STEP;
        n++;
      }
      if (n >= 12) acc = 0;
      setAlpha(acc / STEP);
    }
    if (G) {
      draw();
      if (G.events.length) {
        for (const ev of G.events) if (ev.type === "roundEnd" || ev.type === "roundStart") updateGo();
        G.events.length = 0;
      }
      hudT -= dt;
      if (hudT <= 0) {
        hud();
        hudT = 0.1;
      }
      achT -= dt;
      if (achT <= 0) {
        achT = 1;
        checkAch();
      }
      renderAbilities();
      if (G.over) showEnd();
    }
  }
  function hud() {
    layoutTick();
    refreshConfirm();
    $("#lives").textContent = fmt(G.lives);
    bossBar();
    if (G.round > 0 && G.towers.length && $("#qtip")) hideQtip();
    const sh = $("#shieldStat");
    sh.style.display = G.shieldMax ? "" : "none";
    if (G.shieldMax) $("#shield").textContent = G.shield;
    $("#cashv").textContent = fmt(G.cash);
    $("#round").textContent = G.sandbox ? "Sandbox" : G.round + (G.freeplay ? "" : " / " + G.maxRound);
    {
      const rs = document.querySelector(".stat.round");
      let pb = rs && rs.querySelector(".rprog");
      if (rs && !pb) {
        rs.insertAdjacentHTML("beforeend", '<i class="rprog"><b></b></i>');
        pb = rs.querySelector(".rprog");
      }
      if (pb) {
        if (G.running && G._rr !== G.round) {
          G._rr = G.round;
          G._rt = G.spawns.length + G.bloons.length + 1;
        }
        const left = G.spawns.length + G.bloons.length;
        const pr = G.running ? Math.max(0, Math.min(1, 1 - left / Math.max(1, G._rt || 1))) : G.round ? 1 : 0;
        G.roundProg = pr;
        pb.firstChild.style.width = Math.round(pr * 100) + "%";
      }
    }
    document.querySelectorAll(".tcard").forEach((c) => {
      const d = ALL.find((x) => x.id === c.dataset.id);
      const cost = price(d.cost);
      c.querySelector(".tc").textContent = "$" + fmt(cost);
      c.classList.toggle("poor", G.cash < cost || d.hero && G.towers.some((t) => t.def.hero));
    });
    if (selected) {
      if (inspSig() !== inspKey) renderInspector();
      else {
        const p = $("#ipops");
        if (p) p.textContent = fmt(selected.pops);
        const dp = $("#idps");
        if (dp) dp.textContent = fmt(Math.round(selected.dps || 0));
      }
    }
  }
  function draw() {
    const g2 = ctx2, K = view.dpr;
    g2.setTransform(K, 0, 0, K, 0, 0);
    paintMargins(g2);
    g2.save();
    g2.setTransform(K * view.scale, 0, 0, K * view.scale, K * view.ox, K * view.oy);
    g2.beginPath();
    g2.rect(0, 0, W, H);
    g2.clip();
    G.lowFx = SET.fx === "reduced";
    setLow(G.lowFx);
    const jdt = frame(G.paused || G.over);
    scanFx(G);
    {
      const so = shakeOffset(G, jdt, G.lowFx);
      if (so[0] || so[1]) g2.translate(so[0], so[1]);
    }
    {
      const bw = bgWidth();
      g2.drawImage(drawMapBg(G.map, bw, Math.round(bw * H / W)), 0, 0, W, H);
    }
    drawPortals14(g2, G, performance.now() / 1e3);
    const tm = performance.now() / 1e3;
    for (const o of G.map.obstacles) if (o.k === "water") {
      g2.strokeStyle = "rgba(255,255,255,.25)";
      g2.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        g2.beginPath();
        g2.arc(o.c[0], o.c[1], o.c[2] * 0.3 + (tm * 14 + i * o.c[2] * 0.35) % (o.c[2] * 0.65), 0, 7);
        g2.stroke();
      }
    }
    if (G.towers.some((t) => t.base.forest)) drawVines(g2, G, tm);
    for (const c of G.craters || []) drawCrater(g2, c);
    for (const f of G.fields) drawField(g2, f);
    for (const t of G.towers) if (t.base.kind === "support") {
      g2.fillStyle = "rgba(255,230,140,.07)";
      g2.beginPath();
      g2.arc(t.x, t.y, t.base.range, 0, 7);
      g2.fill();
    }
    if (SET.ranges) {
      g2.save();
      g2.setLineDash([8, 6]);
      g2.lineWidth = 1.5;
      g2.strokeStyle = "rgba(255,255,255,.4)";
      g2.fillStyle = "rgba(255,255,255,.035)";
      for (const t of G.towers) if (t !== selected && t.eff && t.eff.range < 1e3) {
        const hx = t.eff.kind === "heli" && t.hx !== void 0, cx = hx ? t.hx : t.x, cy = hx ? t.hy : t.y;
        g2.beginPath();
        g2.arc(cx, cy, t.eff.range, 0, 7);
        g2.fill();
        g2.stroke();
        G.rangeRings = (G.rangeRings || 0) + 1;
      }
      g2.restore();
    }
    if (selected && selected.base.range < 1e3) rangeCircle(g2, selected.x, selected.y, selected.eff ? selected.eff.range : selected.base.range, true);
    drawRemovables(g2, G, tm, hover);
    halos14(g2, G, tm);
    drawTotems(g2, G, tm);
    const bl = G.bloons.slice().sort((a, b) => (a.type in { moab: 1, bfb: 1, zomg: 1, ddt: 1, bad: 1 }) - (b.type in { moab: 1, bfb: 1, zomg: 1, ddt: 1, bad: 1 }));
    for (const b of bl) {
      drawBloon(g2, b);
      if (SYM.on) drawSym(g2, b);
    }
    const tw = G.towers.slice().sort((a, b) => a.y - b.y);
    for (const t of tw) {
      if (t.def.waterOnly) drawHull(g2, t, tm);
      if (t.def.pad) drawPad(g2, t, tm);
      if (t.def.heli) drawHelipad(g2, t, tm);
      if (t.def.stance) drawStance(g2, t, tm, G.time);
      if (t.def.mortar) drawCarriage(g2, t, tm);
      if (t.paragon) drawParagonAura(g2, t, tm);
      {
        const KD = t.def.schema ? kindFor(t) : null;
        if (KD && KD.drawUnder) KD.drawUnder(t, g2, tm, kctx);
        drawTower(g2, t, t === selected, tm);
        if (KD && KD.draw) KD.draw(t, g2, tm, kctx);
      }
      if (t.def.gun) drawGun(g2, t, tm);
      if (t.overclock > G.time || t.ubStacks || t.selfStacks) drawBoost(g2, t, tm, G.time);
      if (t.stunT > G.time) drawShock(g2, t, tm);
      if (t.jamT > G.time) drawShock(g2, t, tm, "#c58cff");
      if (t.paragon) drawParagon(g2, t, tm, G.time);
      if (t.eff && t.eff.drones) drawDrones(g2, t, G.time);
    }
    drawAmbient(g2, G.map, tm);
    ambient14(g2, G.map, tm, G.lowFx);
    drawBeasts(g2, G, tm);
    drawGuards(g2, G, tm);
    for (const t of G.towers) if (t.eff && t.eff.kind === "ace" && t.ax !== void 0) drawAce(g2, t, tm);
    for (const t of G.towers) if (t.eff && t.eff.kind === "heli") drawHeli(g2, t, tm, t === selected);
    drawMarines(g2, G, tm);
    drawShells(g2, G, tm, selected);
    drawBeams(g2, G, tm, selected);
    drawSentries(g2, G, tm);
    if (selected && G.previewRange && G.previewRange.t === selected) previewRing(g2, selected, G.previewRange.r);
    for (const t of G.towers) if (t.eff && t.eff.planes) for (let i = 0; i < t.eff.planes.n; i++) {
      const q = planePos(t, i, t.eff.planes.n), q2 = planePos(t, i, t.eff.planes.n, 0.05);
      drawPlane(g2, q[0], q[1], Math.atan2(q2[1] - q[1], q2[0] - q[0]), !!t.eff.planes.missile);
    }
    if (G.boostT > G.time || G.overdrive > G.time) {
      const a = 0.35 + 0.2 * Math.sin(tm * 8);
      g2.strokeStyle = "rgba(255,210,60," + a + ")";
      g2.lineWidth = 12;
      g2.strokeRect(6, 6, 1268, 708);
    }
    if (G.timeStop > G.time) {
      g2.fillStyle = "rgba(90,160,255," + (0.13 + 0.04 * Math.sin(tm * 6)) + ")";
      g2.fillRect(0, 0, 1280, 720);
    }
    for (const c of G.coins) drawCoin(g2, c, tm);
    for (const p of G.projs) {
      drawProj(g2, p);
      if (COS.star) drawStar(g2, p, tm);
    }
    for (const p of G.phoenixes) drawPhoenix(g2, p, tm);
    if (SET.fx === "reduced") {
      const n0 = G.fx.length;
      G.fx = G.fx.filter((f) => !LOWFX.has(f.k));
      G.fxTrimmed = (G.fxTrimmed || 0) + n0 - G.fx.length;
    }
    for (const f of G.fx) if (G.showNums || f.k !== "text" && f.k !== "callout") drawFx(g2, f);
    drawParticles(g2);
    drawGhost(g2, tm);
    if (powerPick && powerPick !== "time" && hover) {
      const ok2 = onTrack(hover[0], hover[1]);
      g2.strokeStyle = ok2 ? "#7df1ff" : "#ff5a5a";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.arc(hover[0], hover[1], 22, 0, 7);
      g2.stroke();
    }
    {
      let lb = null;
      for (const f of G.fx) if (f.k === "banner") lb = f;
      for (const f of G.fx) if (f.k !== "banner" || f === lb) drawOverlayFx(g2, f);
    }
    g2.restore();
    updateOverlays();
  }
  function rangeCircle(g2, x, y, r, ok2) {
    g2.fillStyle = ok2 ? "rgba(255,255,255,.16)" : "rgba(255,40,40,.22)";
    g2.strokeStyle = ok2 ? "rgba(255,255,255,.7)" : "rgba(255,60,60,.9)";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.arc(x, y, Math.min(r, 1500), 0, 7);
    g2.fill();
    g2.stroke();
  }
  var powerPick = null;
  var POWERS = [["spikes", "Road Spikes", "road-spikes", "Drop a 25-pierce spike pile anywhere on the track."], ["trap", "Camo Trap", "camo-trap", "A track rune that strips Camo from the next 100 Camo foes."], ["time", "Time Stop", "time-stop", "Slows every foe by 70% for 8 seconds."], ["boost", "Tower Boost", "tower-boost", "Every tower attacks 2x faster for 10 seconds."], ["cash", "Cash Drop", "cash-drop", "Drops a crate worth $2,000."]];
  function buildPowers() {
    let b = $("#pwrBtn");
    if (!b) {
      b = document.createElement("button");
      b.id = "pwrBtn";
      b.className = "pwrbtn";
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ffe066" stroke="#3a2a00" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Powers</span>';
      $("#wrap").appendChild(b);
      const tr2 = document.createElement("div");
      tr2.id = "pwr";
      tr2.className = "pwr";
      $("#wrap").appendChild(tr2);
      b.onclick = () => {
        sfx.click();
        $("#pwr").classList.toggle("open");
        b.classList.toggle("on", $("#pwr").classList.contains("open"));
        powerPick = null;
        renderPowers();
      };
    }
    powerPick = null;
    b.style.display = G.chimps ? "none" : "";
    b.classList.remove("on");
    const tr = $("#pwr");
    tr.classList.remove("open");
    tr.style.display = G.chimps ? "none" : "";
    renderPowers();
  }
  function renderPowers() {
    const tr = $("#pwr");
    if (!tr || !G) return;
    if (!G.powers) G.powers = { spikes: 2, trap: 2, time: 2, boost: 2, cash: 2 };
    tr.innerHTML = POWERS.map((p) => {
      const off = !G.sandbox && !(G.powers[p[0]] > 0);
      return '<button class="pw' + (powerPick === p[0] ? " on" : "") + (off ? " off" : "") + '" data-k="' + p[0] + '" title="' + p[3] + '"><img src="assets/icons/' + p[2] + '.png" alt=""><b>' + p[1] + "</b><small>" + (G.sandbox ? "Free" : "x" + G.powers[p[0]]) + "</small></button>";
    }).join("");
    tr.querySelectorAll(".pw").forEach((x) => x.onclick = () => {
      const k = x.dataset.k;
      if (x.classList.contains("off")) {
        sfx.deny();
        return;
      }
      initAudio();
      if (k === "time" || k === "boost" || k === "cash") {
        if (usePower(k)) sfx.ability();
        powerPick = null;
      } else {
        powerPick = powerPick === k ? null : k;
        placing = null;
      }
      renderPowers();
    });
  }
  window.__pf = { checkAch, achState, openAch, startOdyssey, nextStage, COS, applyCos, deltaOf, HEROFX, dailySpec, startDaily, today, startPlacing, getPlacing: () => placing, setLockPick: (t) => {
    lockPick = t;
  }, setBoss: (k) => {
    bossPick = k;
  }, usePower, onTrack, canPlace, planePos, renderPowers, get G() {
    return G;
  }, step, openTree, paragonInfo, makeParagon, DIFFS, sandboxSpawn, sandboxClear, spikeStorm, grant, buyPerk, resetM, loadM, loadMedals, refreshTitle, openMastery, BT, HEROES, heroLevelUp, readSave, loadGame, saveGame, select: select2, buy, place, startGame, useAbility, abilitiesOf, upgradeInfo, sell, startRound, MAPS, TOWERS, rbe };
  function today() {
    const d = /* @__PURE__ */ new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dailySpec(date) {
    let h = 2166136261;
    for (const c of date) {
      h ^= c.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    let s = h >>> 0;
    const r = () => {
      s = s + 1831565813 >>> 0;
      let t = s;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const PI = playIdx(), mi = PI[Math.floor(r() * PI.length)], sea = ["harbor", "atoll"].includes(MAPS[mi].id);
    const pool = TOWERS.filter((t) => !t.waterOnly).map((t) => t.id);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const allowed = pool.slice(0, sea ? 5 : 6);
    if (sea) {
      const w = TOWERS.filter((t) => t.waterOnly);
      allowed.push(w[Math.floor(r() * w.length)].id);
    }
    return { date, mi, hero: HEROES[Math.floor(r() * HEROES.length)].id, allowed, cash: [650, 800, 1e3, 1200][Math.floor(r() * 4)], target: [40, 50, 60][Math.floor(r() * 3)] };
  }
  function startDaily(spec) {
    const hp = heroPick;
    heroPick = spec.hero;
    startGame(spec.mi, "medium");
    heroPick = hp;
    G.daily = spec;
    G.maxRound = spec.target;
    G.cash = spec.cash;
    buildShop();
  }
  function renderDaily() {
    const el2 = document.querySelector("#daily");
    if (!el2) return;
    const sp = dailySpec(today());
    let done = false;
    try {
      done = !!localStorage.getItem("pf-daily-" + sp.date);
    } catch (e) {
    }
    const hero = HEROES.find((h) => h.id === sp.hero);
    el2.innerHTML = '<div class="dlead"><b>Daily Challenge</b><small>' + sp.date + "</small>" + (done ? '<span class="dclear">Daily Clear</span>' : "") + '</div><div class="dinfo"><span>' + MAPS[sp.mi].name + "</span><span>Hero: " + hero.name + "</span><span>$" + sp.cash + " start</span><span>Reach round " + sp.target + '</span></div><div class="droster">' + sp.allowed.map((id) => {
      const d = TOWERS.find((t) => t.id === id);
      return '<i title="' + d.name + '" style="background-image:url(assets/chars/' + d.sprite + '.png)"></i>';
    }).join("") + '</div><button class="dplay" id="dailyBtn">Play Daily</button>';
    el2.querySelector("#dailyBtn").onclick = () => {
      initAudio();
      startDaily(sp);
    };
  }
  var ODY = playIdx().map((mi, i) => [MAPS[mi].id, [30, 40, 50][i]]);
  function startOdyssey() {
    ody = { stage: 0, lives: null };
    launchOdy();
  }
  function launchOdy() {
    const [id, tr] = ODY[ody.stage];
    const mi = MAPS.findIndex((m) => m.id === id);
    startGame(mi, "medium");
    G.odyssey = { stage: ody.stage };
    G.maxRound = tr;
    if (ody.lives != null) G.lives = ody.lives;
    G.fx.push({ k: "banner", txt: "Odyssey Stage " + (ody.stage + 1) + " of 3: " + G.map.name, life: 2.4, max: 2.4 });
  }
  function nextStage() {
    if (!ody || !G || !G.won || !G.odyssey || G.odyssey.stage >= 2) return false;
    ody.lives = G.lives;
    ody.stage++;
    $("#end").classList.remove("show");
    launchOdy();
    return true;
  }
  function renderOdy() {
    const el2 = document.querySelector("#odyssey");
    if (!el2) return;
    let done = false;
    try {
      done = !!localStorage.getItem("pf-odyssey");
    } catch (e) {
    }
    el2.innerHTML = '<div class="olead"><b>Odyssey</b><small>3 stages, shared lives</small>' + (done ? '<span class="dclear">Odyssey Trophy</span>' : "") + '</div><div class="ostages">' + ODY.map(([id, r], i) => "<span>" + (i + 1) + ". " + MAPS.find((m) => m.id === id).name + " <em>R" + r + "</em></span>").join("") + '</div><button class="dplay" id="odyBtn">Play Odyssey</button>';
    el2.querySelector("#odyBtn").onclick = () => {
      initAudio();
      startOdyssey();
    };
    const n = document.querySelector("#achN");
    if (n) n.textContent = Object.keys(achState().got).length + "/12";
  }
  var ACH = [["first", "First Victory", "Win any game."], ["explorer", "Map Explorer", "Play 3 different maps."], ["paragon", "Paragon Architect", "Fuse any Paragon."], ["boss", "Boss Slayer", "Defeat any Boss."], ["storm", "Storm Tamer", "Defeat the Vortex."], ["shadow", "Shadow Hunter", "Defeat the Phantom."], ["chimps", "CHIMPS Champion", "Win a CHIMPS game."], ["daily", "Daily Streaker", "Clear a Daily Challenge."], ["odyssey", "Odyssey Conqueror", "Clear all 3 Odyssey stages."], ["million", "Pop Millionaire", "Defeat 1,000,000 foes in total."], ["engineer", "Master Engineer", "Reach 10 Ultraboost stacks or fuse the Master Builder."], ["roster", "Full Roster", "Place 10 different tower types in one game."]];
  var COSM = [["neon", "Neon Pop Bursts", "Cyan, magenta and gold ring bursts on pops.", null], ["gold", "Golden Pedestals", "Gilded rings under Tier 4 and Tier 5 towers.", "first"], ["star", "Starlight Projectiles", "Shimmering star trails on darts and bolts.", "paragon"], ["royal", "Royal Blimps", "Gold trim and crowns on MOAB-class blimps.", "boss"]];
  var GLY2 = ["M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z", "M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z", "M3 8l4 4 5-7 5 7 4-4-2 11H5z", "M12 3a9 9 0 1 0 0.01 0zm0 4a5 5 0 1 1-0.01 0z"];
  function lsj(k, d) {
    try {
      return JSON.parse(localStorage.getItem(k)) || d;
    } catch (e) {
      return d;
    }
  }
  function sj(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
    }
  }
  function achState() {
    return { got: lsj("pf-ach", {}), st: lsj("pf-stats", { pops: 0, maps: [] }), cos: lsj("pf-cos", { neon: true }) };
  }
  function noteMap(mi) {
    const st = lsj("pf-stats", { pops: 0, maps: [] });
    if (!st.maps.includes(mi)) {
      st.maps.push(mi);
      sj("pf-stats", st);
    }
  }
  function applyCos() {
    const A = achState();
    for (const c of COSM) COS[c[0]] = !!A.cos[c[0]] && (!c[3] || !!A.got[c[3]] || !!(G && G.sandbox));
  }
  function checkAch() {
    if (!G || G.sandbox) return [];
    const A = achState(), got = A.got, st = A.st, fresh = [];
    const add2 = (id) => {
      if (!got[id]) {
        got[id] = Date.now();
        fresh.push(id);
        G.fx.push({ k: "banner", txt: "Achievement: " + ACH.find((a) => a[0] === id)[1], life: 2.2, max: 2.2 });
      }
    };
    const dp = G.pops - (G._ap || 0);
    if (dp > 0 && !G.sandbox) st.pops += dp;
    G._ap = G.pops;
    st.tp = st.tp || {};
    for (const t of G.towers) {
      if (t._cp === void 0) t._cp = t.paragon ? t.pops : 0;
      const d = (t.pops || 0) - t._cp;
      if (d > 0) st.tp[t.def.id] = (st.tp[t.def.id] || 0) + d;
      t._cp = t.pops || 0;
    }
    if (G.won && !G._wc) {
      G._wc = 1;
      st.wins = (st.wins || 0) + 1;
    }
    const bk = (G.bossKills || 0) - (G._bk || 0);
    if (bk > 0) st.bosses = (st.bosses || 0) + bk;
    G._bk = G.bossKills || 0;
    const pcn = (G.paragons || 0) - (G._pc || 0);
    if (pcn > 0) st.paras = (st.paras || 0) + pcn;
    G._pc = G.paragons || 0;
    G.placedTypes = G.placedTypes || [];
    for (const t of G.towers) if (!t.def.hero && !G.placedTypes.includes(t.def.id)) G.placedTypes.push(t.def.id);
    let ody2 = false;
    try {
      ody2 = !!localStorage.getItem("pf-odyssey");
    } catch (e) {
    }
    if (G.won && !G.sandbox) add2("first");
    if (st.maps.length >= 3) add2("explorer");
    if (G.paragons > 0) add2("paragon");
    if (G.bossKills > 0) add2("boss");
    if (G.killedVortex) add2("storm");
    if (G.killedPhantom) add2("shadow");
    if (G.won && G.chimps) add2("chimps");
    if (G.dailyCleared) add2("daily");
    if (ody2) add2("odyssey");
    if (st.pops >= 1e6) add2("million");
    if (G.towers.some((t) => (t.ubStacks || 0) >= 10 || t.paragon && t.def.id === "forge")) add2("engineer");
    if (G.placedTypes.length >= 10) add2("roster");
    sj("pf-stats", st);
    if (fresh.length) {
      sj("pf-ach", got);
      sfx.cash();
      applyCos();
    }
    return fresh;
  }
  function openAch(tab) {
    if (tab === "career") return openCareer();
    const el2 = $("#mastery"), A = achState(), n = Object.keys(A.got).length;
    const prog = { explorer: Math.min(3, A.st.maps.length) + "/3 maps", million: fmt(Math.min(1e6, Math.floor(A.st.pops))) + " / 1,000,000", roster: G && G.placedTypes ? Math.min(10, G.placedTypes.length) + "/10 this game" : "" };
    let h = '<div class="tbox mast ach"><h2>Achievements</h2>' + achTabs("ach") + '<p class="pts"><b>' + n + '</b> of 12 unlocked</p><div class="achg">';
    ACH.forEach(([id, name, desc], i) => {
      const g2 = !!A.got[id];
      h += '<div class="achb' + (g2 ? " got" : "") + '" data-id="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + GLY2[i % 4] + '" fill="currentColor" fill-rule="evenodd"/></svg><div><b>' + name + "</b><span>" + desc + "</span>" + (g2 ? "<em>Unlocked</em>" : prog[id] ? '<em class="pr">' + prog[id] + "</em>" : "") + "</div></div>";
    });
    h += '</div><h3 class="sect">Cosmetics</h3><div class="cosg">';
    for (const [id, name, desc, req] of COSM) {
      const un = !req || !!A.got[req], on = !!A.cos[id];
      h += '<div class="cosr' + (un ? "" : " lock") + '"><div><b>' + name + "</b><span>" + desc + "</span><em>" + (un ? req ? "Unlocked" : "Unlocked by default" : "Unlock: " + ACH.find((a) => a[0] === req)[1] + " / free in Sandbox") + '</em></div><button class="tog' + (on ? " on" : "") + '" data-c="' + id + '" role="switch" aria-checked="' + on + '"><i></i></button></div>';
    }
    h += '</div><div class="playrow"><button class="big" id="aClose">Done</button></div></div>';
    el2.classList.remove("lite");
    el2.innerHTML = h;
    el2.classList.add("show");
    wireAchTabs(el2);
    el2.querySelectorAll(".tog").forEach((b) => b.onclick = () => {
      const st = achState().cos;
      st[b.dataset.c] = !st[b.dataset.c];
      sj("pf-cos", st);
      applyCos();
      sfx.click();
      openAch();
    });
    el2.querySelector("#aClose").onclick = () => {
      el2.classList.remove("show");
      renderOdy();
    };
  }
  var GEAR = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.5 7.5 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.5 7.5 0 0 0-1.7 1l-2.5-1-2 3.5L6.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.5 7.5 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.5 7.5 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>';
  var LOWFX = /* @__PURE__ */ new Set(["spark", "hit", "pop", "tracer", "dash", "brewfly", "pop2", "muzzle", "crit"]);
  var SET = Object.assign({ fx: "full", cb: false, ranges: false }, lsj("pf-settings", {}));
  function applySet() {
    SYM.on = !!SET.cb;
  }
  function saveSet() {
    sj("pf-settings", SET);
    applySet();
  }
  function openSettings() {
    const el2 = document.querySelector("#mastery"), wasPaused = !!(G && G.paused);
    if (G && !G.over) G.paused = true;
    const pct = (v) => Math.round(v * 100) + "%";
    const tgm = () => '<div class="srow"><span><b>Mute All</b><small>Silences sound effects and music</small></span><button class="tog' + (isMuted() ? " on" : "") + '" id="stMute" role="switch" aria-checked="' + isMuted() + '"><i></i></button></div>';
    const tg = (k, name, sub) => '<div class="srow"><span><b>' + name + "</b><small>" + sub + '</small></span><button class="tog' + (SET[k] ? " on" : "") + '" data-k="' + k + '" role="switch" aria-checked="' + !!SET[k] + '"><i></i></button></div>';
    el2.innerHTML = '<div class="tbox mast setm"><h2>Settings</h2><p class="msub">Sound, effects and accessibility. Saved on this device.</p><div class="setg"><label class="srow"><span><b>Master Volume</b><small>Everything you hear</small></span><input type="range" id="stMaster" min="0" max="100" step="1" value="' + Math.round(getMasterVolume() * 100) + '"><em id="stMasterV">' + pct(getMasterVolume()) + "</em></label>" + tgm() + '<label class="srow"><span><b>SFX Volume</b><small>Pops, shots and alerts</small></span><input type="range" id="stSfx" min="0" max="100" step="1" value="' + Math.round(getVolume() * 100) + '"><em id="stSfxV">' + pct(getVolume()) + '</em></label><label class="srow"><span><b>Music Volume</b><small>Background soundtrack</small></span><input type="range" id="stMus" min="0" max="100" step="1" value="' + Math.round(getMusicVolume() * 100) + '"><em id="stMusV">' + pct(getMusicVolume()) + '</em></label><div class="srow"><span><b>FX Density</b><small>Reduced trims sparks and secondary particles for smoother late-game play.</small></span><div class="seg" id="stFx"><button data-v="full"' + (SET.fx !== "reduced" ? ' class="on"' : "") + '>Full</button><button data-v="reduced"' + (SET.fx === "reduced" ? ' class="on"' : "") + ">Reduced</button></div></div>" + tg("cb", "Colorblind Enemy Symbols", "High-contrast shapes on every enemy tier, letters on blimps and a dashed ring on Camo.") + tg("ranges", "Always Show Ranges", "Subtle dashed range rings on every placed tower.") + '</div><button class="big" id="stClose">Done</button></div>';
    el2.classList.toggle("lite", !!(G && !G.over));
    el2.classList.add("show");
    el2.querySelector("#stMaster").oninput = (ev) => {
      const v = +ev.target.value / 100;
      setMasterVolume(v);
      el2.querySelector("#stMasterV").textContent = pct(v);
    };
    el2.querySelector("#stMute").onclick = (ev) => {
      const b = ev.currentTarget;
      setMuted(!isMuted());
      b.classList.toggle("on", isMuted());
      b.setAttribute("aria-checked", String(isMuted()));
      const mb = $("#mute");
      if (mb) mb.innerHTML = isMuted() ? ICON.mute : ICON.sound;
      sfx.click();
    };
    el2.querySelector("#stSfx").oninput = (ev) => {
      const v = +ev.target.value / 100;
      setVolume(v);
      el2.querySelector("#stSfxV").textContent = pct(v);
    };
    el2.querySelector("#stMus").oninput = (ev) => {
      const v = +ev.target.value / 100;
      setMusicVolume(v);
      el2.querySelector("#stMusV").textContent = pct(v);
    };
    el2.querySelectorAll("#stFx button").forEach((b) => b.onclick = () => {
      SET.fx = b.dataset.v;
      saveSet();
      sfx.click();
      el2.querySelectorAll("#stFx button").forEach((x) => x.classList.toggle("on", x === b));
    });
    el2.querySelectorAll(".tog[data-k]").forEach((b) => b.onclick = () => {
      const k = b.dataset.k;
      SET[k] = !SET[k];
      saveSet();
      sfx.click();
      b.classList.toggle("on", SET[k]);
      b.setAttribute("aria-checked", String(SET[k]));
    });
    el2.querySelector("#stClose").onclick = () => {
      el2.classList.remove("show", "lite");
      if (G && !G.over && !wasPaused) G.paused = false;
    };
  }
  var GUIDE = ["red", "blue", "green", "yellow", "pink", "black", "white", "purple", "lead", "zebra", "rainbow", "ceramic", "moab", "bfb", "ddt", "zomg", "bad"];
  var GNM = (k) => ({ bfb: "BFB", zomg: "ZOMG", ddt: "DDT", bad: "BAD", moab: "MOAB" })[k] || k[0].toUpperCase() + k.slice(1);
  var IMMN = { sharp: "Sharp", blast: "Explosive", cold: "Frozen", magic: "Magic" };
  var GNOTE = { purple: "Also shrugs off Energy, Fire and Plasma.", lead: "Needs Lead-popping attacks.", ddt: "Always Camo and very fast.", bad: "The biggest blimp. Ignores most slows.", ceramic: "Tough shell takes 10 hits.", rainbow: "Splits into two Zebras.", black: "Small and hard to hit.", white: "Small and hard to hit." };
  function gImm(ty2) {
    const d = BT[ty2], o = [];
    for (const k of d.imm || []) if (IMMN[k] && !o.includes(IMMN[k])) o.push(IMMN[k]);
    if (d.camo) o.push("Camo");
    return o;
  }
  function gKids(ty2) {
    const c = {};
    for (const k of BT[ty2].kids) c[k] = (c[k] || 0) + 1;
    return Object.entries(c).map(([k, n]) => n + " " + GNM(k)).join(", ") || "Nothing";
  }
  var BOSSES = [
    { id: "dread", name: "Dreadblimp", sub: "The original Boss", mech: "Heavy armor and a slow, steady advance. Leaking it ends the game, so every skull counts." },
    { id: "vortex", name: "Vortex", sub: "Storm Overlord", mech: "Moves 70% faster than the other Bosses. Each skull also fires a Vortex Shockwave that stuns towers within 330 px for 3.5 s and speeds up nearby balloons for 3 s." },
    { id: "phantom", name: "Phantom", sub: "Shadow Boss", mech: "Always Camo. Each skull also opens a Shadow Rift that teleports it 7% further down the track and jams towers within 300 px for 4 s, cutting their Camo support." }
  ];
  var SURGE_TXT = ["14 Ceramic", "8 Ceramic, 3 MOAB", "5 MOAB, 2 BFB", "3 BFB, 3 DDT, 1 ZOMG (Fortified)", "2 ZOMG, 5 DDT, 3 BFB (Fortified)"];
  var ROMN = ["I", "II", "III", "IV", "V"];
  function openGuide(tab) {
    tab = tab || "bloons";
    const el2 = document.querySelector("#mastery");
    let body = "";
    if (tab === "bloons") body = '<div class="gbl">' + GUIDE.map((ty2) => {
      const d = BT[ty2], imm = gImm(ty2);
      return '<div class="gb"><canvas data-b="' + ty2 + '" width="128" height="128"></canvas><div><b>' + GNM(ty2) + '</b><div class="gst"><span>HP ' + (d.hp ? d.hp.toLocaleString() + (d.fhp ? " / " + d.fhp.toLocaleString() + " F" : "") : 1) + "</span><span>RBE " + rbe(ty2).toLocaleString() + "</span><span>Speed " + d.speed.toFixed(2) + "x</span></div><small>Immune: <i>" + (imm.length ? imm.join(", ") : "None") + "</i></small><small>Pops into: " + gKids(ty2) + "</small>" + (GNOTE[ty2] ? '<small class="gn">' + GNOTE[ty2] + "</small>" : "") + "</div></div>";
    }).join("") + '</div><p class="gfoot">Speed is relative to a Red foe. F = Fortified HP. Camo foes need Camo detection to be targeted.</p>';
    else body = '<div class="gboss">' + BOSSES.map((b) => '<div class="gbc"><canvas data-boss="' + b.id + '" width="440" height="220"></canvas><b>' + b.name + "</b><small>" + b.sub + "</small><table><tr><th>Tier</th><th>HP</th><th>Surge per skull</th></tr>" + BOSS_HP.map((h, i) => "<tr><td>" + ROMN[i] + "</td><td>" + h.toLocaleString() + "</td><td>" + SURGE_TXT[i] + "</td></tr>").join("") + "</table><p><b>Skulls:</b> at 75%, 50% and 25% HP. Each skull triggers a Boss Surge that spawns reinforcements just behind the Boss.</p><p>" + b.mech + "</p></div>").join("") + "</div>";
    el2.classList.remove("lite");
    el2.innerHTML = '<div class="tbox mast guide"><h2>Field Guide</h2><div class="gtabs"><button data-t="bloons"' + (tab === "bloons" ? ' class="on"' : "") + '>Enemies</button><button data-t="bosses"' + (tab === "bosses" ? ' class="on"' : "") + '>Bosses</button></div><div class="gbody">' + body + '</div><button class="big" id="gClose">Done</button></div>';
    el2.classList.add("show");
    el2.querySelectorAll("canvas[data-b]").forEach((cv3) => {
      const s = sprite(cv3.dataset.b, false, false, false).c, c = cv3.getContext("2d"), k = Math.min(128 / s.width, 128 / s.height) * 0.98;
      c.drawImage(s, (128 - s.width * k) / 2, (128 - s.height * k) / 2, s.width * k, s.height * k);
    });
    el2.querySelectorAll("canvas[data-boss]").forEach((cv3) => {
      const c = cv3.getContext("2d"), id = cv3.dataset.boss;
      c.save();
      c.scale(1.45, 1.45);
      try {
        drawBoss(c, { x: 152, y: 76, ang: 0, hp: 1, maxhp: 1, bossTier: id === "dread" ? 3 : 1, skulls: 0, vortex: id === "vortex", phantom: id === "phantom", id: 1, d: 0 });
      } catch (e) {
      }
      c.restore();
    });
    el2.querySelectorAll(".gtabs button").forEach((b) => b.onclick = () => {
      sfx.click();
      openGuide(b.dataset.t);
    });
    el2.querySelector("#gClose").onclick = () => el2.classList.remove("show");
  }
  applySet();
  Object.assign(window.__pf, { SET, SYM, openSettings, openGuide, applySet, getMusicVolume, musicLevel, getVolume, DIFFS, BOSS_HP, heliTarget, posAt });
  var ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function dailyStreak() {
    let n = 0;
    const d = /* @__PURE__ */ new Date();
    try {
      if (!localStorage.getItem("pf-daily-" + ymd(d))) d.setDate(d.getDate() - 1);
      while (n < 999 && localStorage.getItem("pf-daily-" + ymd(d))) {
        n++;
        d.setDate(d.getDate() - 1);
      }
    } catch (e) {
    }
    return n;
  }
  function achTabs(cur) {
    return '<div class="gtabs atabs"><button data-t="ach"' + (cur === "ach" ? ' class="on"' : "") + '>Achievements</button><button data-t="career"' + (cur === "career" ? ' class="on"' : "") + ">Career Stats</button></div>";
  }
  function wireAchTabs(el2) {
    el2.querySelectorAll(".atabs button").forEach((b) => b.onclick = () => {
      sfx.click();
      if (b.dataset.t === "career") openCareer();
      else openAch();
    });
  }
  var CGLY = ["M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z", "M4 4h16v4a8 8 0 0 1-16 0zM9 16h6v2h3v3H6v-3h3z", "M12 3a9 9 0 1 0 0.01 0zm0 4a5 5 0 1 1-0.01 0z", "M12 2c3 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7z", "M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z", "M3 8l4 4 5-7 5 7 4-4-2 11H5z"];
  function openCareer() {
    const el2 = $("#mastery"), st = achState().st, md = loadMedals();
    let medals = 0;
    for (const k of playIdx()) for (const x in md[k] || {}) if (md[k][x]) medals++;
    const ds = dailyStreak();
    const cards = [["Lifetime Pops", fmt(Math.floor(st.pops || 0))], ["Runs Won", fmt(st.wins || 0)], ["Bosses Defeated", fmt(st.bosses || 0)], ["Daily Streak", ds + (ds === 1 ? " day" : " days")], ["Map Medals", medals + " / " + playIdx().length * 11], ["Paragons Fused", fmt(st.paras || 0)]];
    const top = Object.entries(st.tp || {}).sort((a, b) => b[1] - a[1]).slice(0, 5), mx = top.length ? top[0][1] : 1;
    let h = '<div class="tbox mast ach career"><h2>Career Stats</h2>' + achTabs("career") + '<div class="cstat">' + cards.map(([k, v], i) => '<div class="cs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + CGLY[i] + '" fill="currentColor" fill-rule="evenodd"/></svg><div><small>' + k + "</small><b>" + v + "</b></div></div>").join("") + "</div>";
    h += '<h3 class="sect">Top 5 Towers by Lifetime Pops</h3><div class="ctop">' + (top.length ? top.map(([id, p], i) => {
      const d = TOWERS.find((x) => x.id === id) || HEROES.find((x) => x.id === id);
      return '<div class="cbar"><span class="rk">' + (i + 1) + '</span><i class="cpor" style="background-image:url(assets/chars/' + (d ? d.sprite : "kaed") + '.png)"></i><div class="cb"><div class="cbl"><b>' + (d ? d.name : id) + "</b><em>" + fmt(Math.floor(p)) + '</em></div><div class="cbt"><span style="width:' + Math.max(3, p / mx * 100).toFixed(1) + '%"></span></div></div></div>';
    }).join("") : '<p class="cempty">Finish a game to start your tower leaderboard.</p>') + "</div>";
    h += '<p class="gfoot">Career stats count every non-Sandbox game on this device.</p><div class="playrow"><button class="big" id="aClose">Done</button></div></div>';
    el2.classList.remove("lite");
    el2.innerHTML = h;
    el2.classList.add("show");
    wireAchTabs(el2);
    el2.querySelector("#aClose").onclick = () => {
      el2.classList.remove("show");
      renderOdy();
    };
  }
  Object.assign(window.__pf, { setStance, heroSet, mortarAim, openCareer, dailyStreak, place, upgrade });
  Object.assign(window.__pf, { obstacleAt, clearObstacle, MAPS, canPlace, buyCost, upgradeInfo });
  function paintMargins(g2) {
    if (!G || view.ox < 1 && view.oy < 1) return;
    const small = drawMapBg(G.map, 320, 180), cs = Math.max(view.vw / W, view.vh / H), dw = W * cs, dh = H * cs;
    g2.imageSmoothingEnabled = true;
    g2.imageSmoothingQuality = "high";
    g2.drawImage(small, (view.vw - dw) / 2, (view.vh - dh) / 2, dw, dh);
    g2.fillStyle = "rgba(6,18,36,.45)";
    g2.fillRect(0, 0, view.vw, view.vh);
    g2.strokeStyle = "rgba(255,255,255,.16)";
    g2.lineWidth = 1;
    g2.strokeRect(view.ox + 0.5, view.oy + 0.5, W * view.scale - 1, H * view.scale - 1);
  }
  var tintCv = null;
  function drawTinted(g2, d, x, y, tm) {
    const R2 = 120, px2 = Math.max(64, Math.ceil(2 * R2 * view.scale * view.dpr)), k = px2 / (2 * R2);
    if (!tintCv) tintCv = document.createElement("canvas");
    tintCv.width = px2;
    tintCv.height = px2;
    const tg = tintCv.getContext("2d");
    tg.setTransform(k, 0, 0, k, px2 / 2 - x * k, px2 / 2 - y * k);
    drawTower(tg, { def: d, x, y, tiers: [0, 0, 0], face: 1, anim: 0 }, false, tm, 0.85);
    tg.setTransform(1, 0, 0, 1, 0, 0);
    tg.globalCompositeOperation = "source-atop";
    tg.fillStyle = "rgba(255,45,45,.62)";
    tg.fillRect(0, 0, px2, px2);
    tg.globalCompositeOperation = "source-over";
    g2.drawImage(tintCv, x - R2, y - R2, 2 * R2, 2 * R2);
  }
  function drawGhost(g2, tm) {
    if (!placing) return;
    const ds = dragState && dragState.on ? dragState : null;
    const pos = pending ? [pending.x, pending.y] : ds ? [ds.wx, ds.wy] : hover;
    if (!pos || pos[0] === void 0) return;
    const [x, y] = pos, d = placing;
    const ok2 = !(ds && ds.overTray) && canPlace(d, x, y) && G.cash >= buyCost(d, x, y);
    if (d.waterOnly) {
      g2.save();
      g2.setLineDash([8, 6]);
      g2.lineWidth = 3;
      g2.strokeStyle = "rgba(110,235,255," + (0.6 + 0.3 * Math.sin(tm * 5)) + ")";
      for (const o of G.map.obstacles) if (o.k === "water" || o.k === "canal") {
        g2.beginPath();
        if (o.c) g2.arc(o.c[0], o.c[1], o.c[2] - 4, 0, 7);
        else g2.rect(o.r[0] + 3, o.r[1] + 3, o.r[2] - 6, o.r[3] - 6);
        g2.stroke();
      }
      g2.restore();
      g2.strokeStyle = ok2 ? "#7df1ff" : "#ff5a5a";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.arc(x, y, d.foot + 8, 0, 7);
      g2.stroke();
    }
    rangeCircle(g2, x, y, d.base.range > 1e3 ? 60 : d.base.range, ok2);
    g2.fillStyle = ok2 ? "rgba(255,255,255,.35)" : "rgba(255,40,40,.5)";
    g2.beginPath();
    g2.arc(x, y, d.foot, 0, 7);
    g2.fill();
    if (ok2) drawTower(g2, { def: d, x, y, tiers: [0, 0, 0], face: 1, anim: 0 }, false, tm, 0.85);
    else drawTinted(g2, d, x, y, tm);
    if (pending) {
      g2.strokeStyle = "rgba(125,241,255," + (0.55 + 0.35 * Math.sin(tm * 6)) + ")";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.arc(x, y, d.foot + 6, 0, 7);
      g2.stroke();
    }
  }
  function placeFloat(el2, wx, wy, below) {
    const [sx, sy] = worldToScreen(wx, wy), w = el2.offsetWidth, h = el2.offsetHeight, ins = view.inset;
    let x = sx - w / 2, y = below ? sy + 34 * view.scale + 10 : sy - 34 * view.scale - h - 10;
    if (y < 56 + ins.t) y = sy + 34 * view.scale + 10;
    if (y + h > view.vh - 8) y = sy - 34 * view.scale - h - 10;
    const tr = trayOpen ? $("#tray").getBoundingClientRect().left : view.vw;
    x = Math.max(8 + ins.l, Math.min(Math.min(view.vw - ins.r, tr) - w - 8, x));
    el2.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
  }
  function updateOverlays() {
    if (pending && placing) {
      const el2 = $("#pconf");
      if (el2.classList.contains("show")) placeFloat(el2, pending.x, pending.y, false);
    }
    const qb = $("#qbar");
    if (selected && !panelOpen && qb.classList.contains("show")) placeFloat(qb, selected.x, selected.y, true);
  }
  function refreshConfirm() {
    if (!pending || !placing) return;
    const b = $("#pconf .ok");
    if (!b) return;
    const cost = buyCost(placing, pending.x, pending.y), ok2 = G.cash >= cost && canPlace(placing, pending.x, pending.y);
    b.classList.toggle("poor", !ok2);
    const c = b.querySelector("b");
    if (c) c.textContent = "$" + fmt(cost);
  }
  function layoutTick() {
    const r = $("#rotate");
    if (!r) return;
    const blocked = !!G && !$("#title").classList.contains("show") && portraitBlocked();
    r.classList.toggle("show", blocked);
    if (blocked && !rotPaused && !G.paused && !G.over) {
      G.paused = true;
      rotPaused = true;
    } else if (!blocked && rotPaused) {
      rotPaused = false;
      if (!$("#menu").classList.contains("show")) G.paused = false;
    }
  }
  function syncFsBtn() {
    const b = $("#fsBtn");
    if (!b) return;
    const on = isFullscreen();
    b.innerHTML = on ? '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.setAttribute("aria-label", on ? "Exit fullscreen" : "Fullscreen");
  }
  function buildHud() {
    $("#auto").innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Auto</span>';
    const fs = $("#fsBtn");
    if (fs && fsSupported()) {
      fs.hidden = false;
      fs.onclick = () => {
        sfx.click();
        toggleFullscreen();
      };
      syncFsBtn();
    }
    const rf = $("#rotFs");
    if (rf && fsSupported()) {
      rf.hidden = false;
      rf.onclick = () => enterFullscreen();
    }
    $("#trayTab").onclick = () => {
      sfx.click();
      trayRestore = false;
      setTray(!trayOpen);
    };
    setTray(true);
  }

  // js/main.js
  var AF_AREAS = ["stillmoss-cloister", "saltglass-fen", "vespergate-sanctum"];
  var afImgs = [["af_props", "assets/af/area-props.png"]].concat(AF_AREAS.flatMap((a) => [["af_" + a + "_g", "assets/af/area-" + a + "-ground.png"], ["af_" + a + "_b", "assets/af/area-" + a + "-backdrop.png"]]));
  var WEBP = { as: 1, ab: 1, aw: 1 };
  var enemyImgs = ENEMY_ART.map((c) => ["en_" + c, "assets/enemies/" + c + (WEBP[c] ? ".webp" : ".png")]);
  var imgs = ALL.map((d) => [d.sprite, "assets/chars/" + d.sprite + ".png"]).concat([["g_quarry", "assets/ground/quarry.png"], ["g_fen", "assets/ground/fen.png"], ["g_cloister", "assets/ground/cloister.png"], ["g_strand", "assets/ground/strand.png"]], afImgs, enemyImgs);
  loadImages(imgs).then(() => {
    setEnemyImages(IMG);
    boot();
  });
})();
