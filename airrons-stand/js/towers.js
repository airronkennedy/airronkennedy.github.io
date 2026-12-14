// Tower roster: 9 character towers x 3 paths x 5 tiers (135 upgrades) + 1 hero.
// Each upgrade: [name, cost, icon, description, apply(stats)]
import { schemaDefs } from '../src/core/registry.js';
import { GAMEBOT_HEROES } from '../src/kits/heroes/_install.js';
const mul = (s, k, v) => { s[k] *= v; };
// Legacy slot list: ids, hotkeys, footprints and fx of the old tower slots. The schema towers
// (src/data/towers/*.json + src/kits/) replace every slot below, keeping its hotkey.
export const TOWERS = [
{ id: 'kaed', key: '1', foot: 19, fx: 'glaive' },
{ id: 'kerrig', key: '2', foot: 19, fx: 'flame' },
{ id: 'nessa', key: '3', foot: 19, fx: 'spark' },
{ id: 'pell', key: '4', foot: 21, fx: 'blast' },
{ id: 'miren', key: '5', foot: 19, fx: 'frost' },
{ id: 'ismer', key: '6', foot: 19, fx: 'flame' },
{ id: 'ondra', key: '7', foot: 19, fx: 'spark' },
{ id: 'wenna', key: '8', foot: 26, fx: 'rune' },
{ id: 'twen', key: '9', foot: 22, fx: 'coin' },
{ id: 'taren', key: 'z', foot: 19, fx: 'brew' },
{ id: 'syla', key: 'x', foot: 18, fx: 'shadow' },
{ id: 'joryn', key: 'c', foot: 20, fx: 'glaive' },
{ id: 'adeyo', key: 'v', foot: 22, fx: 'shadow' },
{ id: 'vessa', key: 'b', foot: 18, fx: 'brew' },
{ id: 'orlan', key: 'n', foot: 19, fx: 'spark' },
{ id: 'halven', key: 'm', foot: 22, fx: 'spark' },
{ id: 'depth', key: 'l', foot: 20, fx: 'spark' },
{ id: 'sky', key: 'k', foot: 20, fx: 'spark' },
{ id: 'iron', key: 'j', foot: 20, fx: 'spark' }
];
// Airron's Stand schema towers (src/data/towers/*.json + src/kits/) replace the old slot they rebuild
// (same id, or status "existing:<old id>") and keep its hotkey; new towers are appended.
for (const d of schemaDefs()) {
  const st = d.data && d.data.status && String(d.data.status).startsWith('existing:') ? String(d.data.status).slice(9) : d.id;
  const i = TOWERS.findIndex(x => x.id === d.id || x.id === st);
  if (i >= 0) { const o = TOWERS[i]; d.key = o.key; d.foot = d.data.foot || o.foot; if (!d.data.fx) d.fx = o.fx; if (o.id !== d.id) d.legacyId = o.id; TOWERS[i] = d; }
  else TOWERS.push(d);
}
// Old hero slots (ids only). The Package B heroes replace each one by id or legacyId.
export let HEROES = ['corvin', 'aurel', 'ilsabet', 'edran', 'selka', 'vyrra', 'solenne', 'oryn'].map(id => ({ id }));
export const HERO = HEROES[0];
export const HERO_XP = (lvl) => Math.round(180 * Math.pow(lvl, 1.6));
export const heroLevelCost = (t) => Math.max(50, Math.round((HERO_XP(t.lvl) - t.xp) * 0.9 / 5) * 5);
// Package B heroes (src/kits/heroes/_install.js) replace their old slots; contract v1.1 has no hero loader yet.
for (const h of GAMEBOT_HEROES) { const i = HEROES.findIndex(x => x.id === h.id || x.id === h.legacyId); if (i >= 0) HEROES[i] = h; else HEROES.push(h); }
export const ALL = TOWERS.concat(HEROES);
