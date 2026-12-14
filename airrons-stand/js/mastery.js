// Permanent Mastery perks (BTD6 Knowledge-style), medals and points in localStorage.
export const CAT = { kaed: 'primary', kerrig: 'primary', nessa: 'primary', pell: 'primary', miren: 'primary', ondra: 'military', syla: 'military', joryn: 'military', vessa: 'primary', orlan: 'magic', ismer: 'magic', taren: 'magic', adeyo: 'magic', wenna: 'support', twen: 'support' };
export const COLS = [['primary', 'Primary'], ['military', 'Military'], ['magic', 'Magic'], ['support', 'Support']];
export const PERKS = [
  { id: 'cash', col: 'primary', name: 'Bonus Starting Cash', desc: '+$200 starting cash.', cost: 1 },
  { id: 'freekaed', col: 'primary', name: 'Free First Javelineer', desc: 'Your first Kaed each game costs $0.', cost: 1 },
  { id: 'edges', col: 'primary', name: 'Sharper Edges', desc: '+1 pierce for Primary towers.', cost: 2 },
  { id: 'hands', col: 'primary', name: 'Drilled Hands', desc: 'Primary towers attack 5% faster.', cost: 2, req: 'edges' },
  { id: 'ordnance', col: 'military', name: 'Heavy Ordnance', desc: '+10% damage to MOAB-class for Military towers.', cost: 1 },
  { id: 'overclock', col: 'military', name: 'Overclocked Abilities', desc: 'All ability cooldowns 15% shorter.', cost: 2 },
  { id: 'eagle', col: 'military', name: 'Eagle Eye', desc: '+10% range for Military towers.', cost: 1 },
  { id: 'supply', col: 'military', name: 'Supply Line', desc: '+$50 at the end of every round.', cost: 2, req: 'eagle' },
  { id: 'resonance', col: 'magic', name: 'Arcane Resonance', desc: '+10% range for Magic towers.', cost: 1 },
  { id: 'shield', col: 'magic', name: 'Mana Shield', desc: '25 shield lives absorb leaks first and regrow 5 each round.', cost: 2 },
  { id: 'deepmana', col: 'magic', name: 'Deep Mana', desc: 'Mana Shield holds 50 and regrows 10 each round.', cost: 2, req: 'shield' },
  { id: 'focus', col: 'magic', name: 'Spell Focus', desc: 'Magic towers attack 7% faster.', cost: 1 },
  { id: 'heroic', col: 'support', name: 'Heroic Training', desc: 'Heroes start at Level 3 and gain 15% more XP.', cost: 2 },
  { id: 'discount', col: 'support', name: 'Mastery Discounts', desc: 'Towers cost 5% less. Selling refunds 75%.', cost: 1 },
  { id: 'market', col: 'support', name: 'Market Boom', desc: '+15% cash from Twen.', cost: 1 },
  { id: 'spikes', col: 'support', name: 'Spike Masters', desc: 'Spike piles get +3 pierce and last 50% longer.', cost: 1 },
];
const KEY = 'pf-mastery', MKEY = 'pf-medals';
export function loadM() { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) return d; } catch (e) {} return { points: 0, owned: {} }; }
export function saveM(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
export function grant(n) { const d = loadM(); d.points += n; saveM(d); return d; }
export function buyPerk(id) { const d = loadM(), p = PERKS.find(x => x.id === id); if (!p || d.owned[id] || d.points < p.cost || (p.req && !d.owned[p.req])) return false; d.points -= p.cost; d.owned[id] = true; saveM(d); return true; }
export function resetM() { const d = loadM(); for (const id in d.owned) { const p = PERKS.find(x => x.id === id); if (p) d.points += p.cost; } d.owned = {}; saveM(d); return d; }
export function loadMedals() { try { return JSON.parse(localStorage.getItem(MKEY) || '{}'); } catch (e) { return {}; } }
export function awardMedal(map, diff) { const m = loadMedals(); m[map] = m[map] || {}; m[map][diff] = true; try { localStorage.setItem(MKEY, JSON.stringify(m)); } catch (e) {} }
export const ABIL_ICON = { jstorm: 'tempest-diadem', legion: 'hundred-stars', btemp: 'greatsword-slash', estorm: 'orbit-cinders', brain: 'starglass-rosary', btempest: 'needle-swarm', payload: 'spire-lance', payload2: 'starfall', snow: 'tide-shards', azero: 'clarion-gaze', phoenix: 'second-wind', phoenix2: 'sunforged-requiem', cache: 'chest', covert: 'lucky-star', cta: 'vesper-peal', vigil: 'banked-caldera', tax: 'armory-pickup', mono: 'armory-gold', tonic: 'myrrh-veil', ttrans: 'collapsing-firmament', sabo: 'undertow-covenant', gsabo: 'waxen-vow', quick: 'brass-thunder', deadeye: 'critical-ash', rally: 'bellstroke', judge: 'last-vow', snare: 'iron-bark', vstorm: 'litany-coil', sstorm: 'uncounted-needles', carpet: 'cinder-field', annih: 'cathedral-breaker', annih2: 'unending-vigil', dshift: 'grave-sigil', dshift2: 'sunken-nave', mstrike: 'ash-thurible', mstorm: 'uncounted-coals', bounty: 'field-medkit', apex: 'armory-banish', meteor: 'prayer-knot', carpetB: 'dread-barrage', orbital: 'orbital-lance', solar: 'solar-cataclysm', bastion: 'bastion-storm', overclk: 'overclock-core', siphon: 'siphon-surge' };
