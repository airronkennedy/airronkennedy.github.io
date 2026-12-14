// Package B heroes (Corvin, Aurel, Edran, Qorin) as schema heroes on the v1.1 engine.
// Contract v1.1 has no hero shape yet, so this file adapts src/data/heroes/<id>.json:
//   { id, name, cost, sprite, base: Stats (+kit params), levels: [{ lvl, text, stats }] x20,
//     abilities: [{ id, name, lvl, cd, icon, text }] }
// into the engine hero def ({ hero: true, schema: true, perks, lv(s, lvl) }). js/towers.js swaps them in.
import { applyOps } from '../../core/registry.js';
import CORVIN from '../../data/heroes/corvin.json';
import AUREL from '../../data/heroes/aurel.json';
import EDRAN from '../../data/heroes/edran.json';
import QORIN from '../../data/heroes/qorin.json';
import './corvin.js';
import './aurel.js';
import './edran.js';
import './qorin.js';
const LEGACY = { corvin: 'corvin', aurel: 'aurel', edran: 'edran', qorin: 'oryn' };
export function adaptHero(d) {
  return {
    id: d.id, schema: true, hero: true, group: 'hero', legacyId: LEGACY[d.id],
    name: d.name.split(' ')[0], fullName: d.name, role: d.role, cost: d.cost,
    sprite: d.sprite.split('/').pop().replace('.png', ''), key: '0', foot: 20, fx: 'spark',
    desc: d.mechanic, mechanic: d.mechanic, original: d.original, counters: d.counters || {}, data: d,
    base: Object.assign({ dtype: 'true' }, d.base),
    perks: d.levels.map(l => l.text),
    lv(s, lvl) {
      for (const L of d.levels) if (L.lvl <= lvl) applyOps(s, L.stats);
      s.moab = (s.moab || 0) + (s.carrier || 0); s.cer = (s.cer || 0) + (s.tank || 0);
      s.abils = d.abilities.filter(a => lvl >= a.lvl).map(a => ({ id: d.id + ':' + a.id, kit: a.id, name: a.name, icon: a.icon, cd: a.cd, dur: 0, type: 'kit' }));
    },
  };
}
export const GAMEBOT_HEROES = [CORVIN, AUREL, EDRAN, QORIN].map(adaptHero);
