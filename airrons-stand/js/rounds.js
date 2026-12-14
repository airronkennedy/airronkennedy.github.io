// Round sets for Airron's Stand. All three maps share one 80-round master list (src/data/enemies.json,
// roundSets): Easy plays 1-39 plus its own finale, Medium 1-59 plus the Drowned Cardinal, Hard 1-79 plus the
// Unlit Regnant. Group syntax: "count code[.mods] spacing start", mods v = Veiled, r = Rekindling, p = Plated.
import EN from '../src/data/enemies.json';
import { CODE2KEY } from './bloons.js';
export function parseGroups(src) {
  return src.split('|').map(g => {
    const [n, code, sp, st] = g.trim().split(/\s+/);
    const [c, mods = ''] = code.split('.');
    const type = CODE2KEY[c]; if (!type) throw new Error('Unknown enemy code ' + c);
    return { n: +n, type, code: c, camo: mods.includes('v'), regrow: mods.includes('r'), fort: mods.includes('p'), spacing: +sp, start: +st };
  });
}
const SETS = {};
for (const k of Object.keys(EN.roundSets)) SETS[k] = EN.roundSets[k].map(r => parseGroups(r.groups));
// Longer modes (Elite, CHIMPS and the rest) use the Hard list.
const setFor = (diff) => SETS[diff] || (diff === 'easy' || diff === 'medium' ? SETS[diff] : SETS.hard);
export const ROUNDS = SETS.hard;
export function roundCount(diff) { return setFor(diff).length; }
export function roundSpec(r, diff) {
  const set = setFor(diff || 'hard');
  if (r <= set.length) return set[r - 1];
  // Freeplay: scaled carrier waves past the end of the list.
  const k = r - set.length, out = [];
  if (r % 20 === 0) out.push({ n: Math.floor(r / 100) + 1, type: 'bad', fort: r > 120, spacing: 3, start: 6 });
  out.push({ n: 10 + k, type: 'ceramic', fort: true, regrow: true, camo: k % 2 === 0, spacing: 0.2, start: 0 });
  out.push({ n: 2 + Math.floor(k / 2), type: 'bfb', fort: k > 4, spacing: 0.6, start: 3 });
  out.push({ n: 1 + Math.floor(k / 3), type: 'zomg', fort: k > 6, spacing: 1.2, start: 6 });
  out.push({ n: 4 + k, type: 'ddt', spacing: 0.4, start: 8 });
  return out;
}
export const FINALES = EN.finales;
// Freeplay health ramp
export function hpScale(r) { return r <= 80 ? 1 : r <= 100 ? 1 + (r - 80) * 0.02 : 1.4 + (r - 100) * 0.05; }
export function speedScale(r) { return r <= 80 ? 1 : 1 + Math.min(0.6, (r - 80) * 0.02); }

// Carrier hp multiplier per difficulty (enemies.json maps[].carrierHp, default 1). Finale bosses are not scaled.
export function carrierHp(diff) { const m = (EN.maps || []).find(x => x.slot === diff); return (m && m.carrierHp) || 1; }

// Extra round-end cash from round 40 on (enemies.json maps[].lateBonus per round past 39). Keeps income near the design curve.
export function lateBonus(diff, round) { const m = (EN.maps || []).find(x => x.slot === diff); return m && m.lateBonus && round >= 40 ? Math.round(m.lateBonus * (round - 39)) : 0; }
