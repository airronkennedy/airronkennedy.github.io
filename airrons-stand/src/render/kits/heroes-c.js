// Hero looks for Maera, Thael, Ilsabet and Selka (Package C). Level replaces tiers: Lv3 and Lv10 add accessories,
// Lv20 adds the crown sigil.
import { drawKeeper, drawFxList, glow, PAINT } from './_common.js';
const C = 'airrons-stand/assets/chars/';
export const LOOK = {
  maera:   { sprite: C + 'maera.png',   glow: '#ff9a50', acc: [['embers', '#ffb060'], ['steam', '#ffd0a0']] },
  thael:   { sprite: C + 'thael.png',   glow: '#a8d8ff', acc: [['frost', '#cfeaff'], ['halo', '#a8d8ff']] },
  ilsabet: { sprite: C + 'ilsabet.png', glow: '#80e0e0', acc: [['drip', '#3a7a8a'], ['motes', '#a0f0f0']] },
  selka:   { sprite: C + 'selka.png',   glow: '#ffe6a0', acc: [['orbit', '#ffe6a0'], ['stars', '#fff4c8']] },
};
export function draw(t, g) { const look = LOOK[t.kitId || t.id]; if (!look) return; const lv = t.level || 1;
  const view = Object.assign({}, t, { tiers: [lv >= 20 ? 5 : lv >= 10 ? 3 : 0, lv >= 3 ? 3 : 0, 0] });
  drawKeeper(view, g, { sprite: look.sprite, glow: look.glow, paths: [look.acc[1], look.acc[0], look.acc[0]] }); drawFxList(t, g); }
function view(t) { const look = LOOK[t.kitId || (t.def && t.def.id) || t.id]; if (!look) return null; const lv = t.level || 1; return [Object.assign({}, t, { tiers: [lv >= 20 ? 5 : lv >= 10 ? 3 : 0, lv >= 3 ? 3 : 0, 0] }), { sprite: look.sprite, glow: look.glow, paths: [look.acc[1], look.acc[0], look.acc[0]] }]; }
export function drawUnder(t, g) { const v = view(t); if (v && t.state) drawKeeper(v[0], g, v[1], 'under'); }
export function drawOver(t, g) { const v = view(t); if (v && t.state) { drawKeeper(v[0], g, v[1], 'over'); drawFxList(t, g); } }
