// Sigil (Warden) tower VFX and upgrade looks for Osha, Miren, Ruen and Idra (Package C).
import { drawKeeper, drawFxList, glow, PAINT } from './_common.js';
const C = 'airrons-stand/assets/chars/';
export const LOOK = {
  osha:  { sprite: C + 'osha.png',  glow: '#bfffe6', paths: [['bottles', '#bfffe6'], ['meteor', '#e8f0ff'], ['halo', '#bfffe6']] },
  miren: { sprite: C + 'miren.png', glow: '#bfe8ff', paths: [['sigil', '#bfe8ff'], ['shards', '#e0f6ff'], ['halo', '#a8d0ff']] },
  ruen:  { sprite: C + 'ruen.png',  glow: '#6ad0c0', paths: [['quake', '#e0b080'], ['sigil', '#6ad0c0'], ['sash', '#3ab0a0']] },
  idra:  { sprite: C + 'idra.png', glow: '#fff0c8', paths: [['blank', '#ffffff'], ['motes', '#ffe6a0'], ['stars', '#fff0b0']] },
};
function ground(t, g) { const st = t.state || {}, T = st.time || 0, s = t.eff || t.stats || {};
  switch (t.kitId || t.id) {
    case 'osha': { const n = Math.floor(st.bottles || 0); for (let i = 0; i < Math.min(n, 12); i++) { const a = T * 0.8 + i * 6.283 / Math.min(n, 12), x = t.x + Math.cos(a) * 20, y = t.y - 16 + Math.sin(a) * 7; glow(g, x, y, 6, '#bfffe6', 0.8); g.fillStyle = '#e8fff6'; g.fillRect(x - 1.5, y - 3, 3, 5); } break; }
    case 'miren': for (const sg of st.sigils || []) { const k = Math.min(1, sg.age / 0.6), r = 34 * sg.size; PAINT.sigil(g, sg.x, sg.y, r * 2.2, '#bfe8ff', T, 1); glow(g, sg.x, sg.y, r * k, '#d8f2ff', 0.35 * k); } break;
    case 'ruen': { const min = s.minRange === undefined ? 80 : s.minRange; if (min > 0) { g.strokeStyle = 'rgba(106,208,192,0.18)'; g.setLineDash([4, 6]); g.beginPath(); ell(g, t.x, t.y, min, min * 0.45, 0, 0, 6.283); g.stroke(); g.setLineDash([]); } break; }
    case 'idra': for (let i = 0; i < (s.count || 3) && i < 20; i++) { const a = T * 1.6 + i * 6.283 / Math.min(20, s.count || 3); glow(g, t.x + Math.cos(a) * 16, t.y - 22 + Math.sin(a) * 6, 3.5, '#fff0c0', 0.9); } break;
  } }
const lookOf = (t) => LOOK[t.kitId || (t.def && t.def.id) || t.id];
export function draw(t, g) { const look = lookOf(t); if (!look) return; ground(t, g); drawKeeper(t, g, look); drawFxList(t, g); }
export function drawUnder(t, g) { const look = lookOf(t); if (!look || !t.state) return; ground(t, g); drawKeeper(t, g, look, 'under'); }
export function drawOver(t, g) { const look = lookOf(t); if (!look || !t.state) return; drawKeeper(t, g, look, 'over'); drawFxList(t, g); }
// Clamped ellipse: animated radii can dip below zero for a frame.
function ell(g, x, y, a, b, r, s0, s1) { g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, s0, s1); }
