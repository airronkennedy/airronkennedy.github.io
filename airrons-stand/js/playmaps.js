// The maps players can pick: one Easy, one Medium and one Hard. Other maps stay in the code but are hidden.
// To swap a map, change its id here (ids live in maps.js).
import { MAPS } from './maps.js';
export const PLAY_MAPS = [{ id: 'meadow', label: 'Easy' }, { id: 'pond', label: 'Medium' }, { id: 'citadel', label: 'Hard' }];
export function playIdx() {
  const out = [];
  for (const p of PLAY_MAPS) { const i = MAPS.findIndex(m => m.id === p.id); if (i >= 0 && !out.includes(i)) out.push(i); }
  for (let i = 0; out.length < PLAY_MAPS.length && i < MAPS.length; i++) if (!out.includes(i)) out.push(i);
  return out;
}
