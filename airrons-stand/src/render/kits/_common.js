// Shared tower rendering for Package C (Ashwrights, Sigils, heroes). Canvas 2D only, no DOM beyond Image.
// Every look is original procedural art layered on Airron's own Airron's Fall keeper sprites.
const IMG = new Map(); let ART_BASE = '';
export function setArtBase(b) { ART_BASE = b || ''; }
export function sprite(path) { if (!path || typeof Image === 'undefined') return null; const url = ART_BASE + path.replace(/^airrons-stand\//, ''); let im = IMG.get(url); if (!im) { im = new Image(); im.src = url; IMG.set(url, im); } return im.complete && im.naturalWidth ? im : null; }
export const tiersOf = (t) => t.tiers || t.up || [0, 0, 0];
export const lerp = (a, b, k) => a + (b - a) * k;
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
export { rgba };
function glow(g, x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
export { glow };
// Deterministic hash noise so particles do not flicker between frames.
const h1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// Accessory painters. sz = sprite height, k = 1 at tier 3, 2 at tier 5.
export const PAINT = {
  embers(g, x, y, sz, col, T, k) { for (let i = 0; i < 4 + k * 4; i++) { const p = (T * 0.6 + h1(i)) % 1, px = x + (h1(i + 9) - 0.5) * sz * 0.8, py = y - p * sz * 1.1; g.fillStyle = rgba(col, 1 - p); const s = 1.5 + k * 0.6; g.fillRect(px, py, s, s); } },
  steam(g, x, y, sz, col, T, k) { for (let i = 0; i < 2 + k * 2; i++) { const p = (T * 0.4 + i / (2 + k * 2)) % 1; glow(g, x - sz * 0.18 + Math.sin(p * 6 + i) * 4, y - sz * (0.75 + p * 0.5), 5 + p * 8 * k, col, 0.35 * (1 - p)); } },
  drip(g, x, y, sz, col, T, k) { g.fillStyle = col; for (let i = 0; i < 2 + k; i++) { const p = (T * 0.8 + h1(i + 3)) % 1, px = x + (h1(i) - 0.5) * sz * 0.5; g.beginPath(); ell(g, px, y - sz * 0.35 + p * sz * 0.3, 1.6, 2.4 + p * 1.5, 0, 0, 6.283); g.fill(); } g.beginPath(); ell(g, x, y + 1, sz * 0.22 * k, sz * 0.05 * k, 0, 0, 6.283); g.fill(); },
  halo(g, x, y, sz, col, T, k) { g.strokeStyle = rgba(col, 0.75); g.lineWidth = 1 + k * 0.6; g.beginPath(); ell(g, x, y - sz * 1.02, sz * (0.16 + 0.04 * k), sz * 0.05, 0, 0, 6.283); g.stroke(); glow(g, x, y - sz * 1.02, sz * 0.25 * k, col, 0.25); },
  motes(g, x, y, sz, col, T, k) { for (let i = 0; i < 3 + k * 2; i++) { const a = T * (0.9 + h1(i) * 0.6) + i * 2.1, r = sz * (0.35 + 0.1 * k); const px = x + Math.cos(a) * r, py = y - sz * 0.5 + Math.sin(a) * r * 0.4; glow(g, px, py, 3 + k, col, 0.9); } },
  orbit(g, x, y, sz, col, T, k) { g.strokeStyle = rgba(col, 0.35); g.lineWidth = 1; g.beginPath(); ell(g, x, y - sz * 0.45, sz * 0.48, sz * 0.16, 0, 0, 6.283); g.stroke(); for (let i = 0; i < k + 1; i++) { const a = T * 2 + i * Math.PI; glow(g, x + Math.cos(a) * sz * 0.48, y - sz * 0.45 + Math.sin(a) * sz * 0.16, 5, col, 1); } },
  rings(g, x, y, sz, col, T, k) { for (let i = 0; i < k + 1; i++) { const p = (T * 0.5 + i / (k + 1)) % 1; g.strokeStyle = rgba(col, 0.6 * (1 - p)); g.lineWidth = 2; g.beginPath(); ell(g, x, y, sz * (0.2 + p * 0.4), sz * (0.06 + p * 0.12), 0, 0, 6.283); g.stroke(); } },
  frost(g, x, y, sz, col, T, k) { g.strokeStyle = rgba(col, 0.9); g.lineWidth = 1.2; for (let i = 0; i < 2 + k * 2; i++) { const a = i * 2.4 + T * 0.3, r = sz * 0.42, px = x + Math.cos(a) * r, py = y - sz * 0.5 + Math.sin(a) * r * 0.5, s = 2.5 + k; g.beginPath(); g.moveTo(px - s, py); g.lineTo(px + s, py); g.moveTo(px, py - s); g.lineTo(px, py + s); g.stroke(); } },
  lantern(g, x, y, sz, col, T, k) { const fl = 0.85 + 0.15 * Math.sin(T * 9) * Math.sin(T * 5.3); glow(g, x + sz * 0.18, y - sz * 0.45, sz * (0.35 + 0.2 * k) * fl, col, 0.45); },
  blocks(g, x, y, sz, col, T, k) { g.fillStyle = col; g.strokeStyle = 'rgba(20,12,8,0.8)'; for (let i = 0; i < 2 + k * 2; i++) { const bx = x + sz * 0.28 + (i % 3) * 6, by = y - 4 - Math.floor(i / 3) * 4; g.fillRect(bx, by, 5, 3.5); g.strokeRect(bx, by, 5, 3.5); } },
  sigil(g, x, y, sz, col, T, k) { g.save(); g.translate(x, y); g.scale(1, 0.35); g.rotate(T * 0.4); g.strokeStyle = rgba(col, 0.8); g.lineWidth = 2; const r = sz * (0.32 + 0.08 * k); g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * 2 * Math.PI / 3 * 1; const b = i * Math.PI / 3; if (i === 0) g.moveTo(Math.cos(b) * r, Math.sin(b) * r); else g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.stroke(); g.beginPath(); g.arc(0, 0, r * 1.15, 0, 6.283); g.stroke(); g.restore(); },
  stars(g, x, y, sz, col, T, k) { for (let i = 0; i < 3 + k * 2; i++) { const tw = Math.max(0, Math.sin(T * 3 + i * 1.7)), px = x + (h1(i + 4) - 0.5) * sz, py = y - sz * (0.2 + h1(i + 8) * 0.9), s = 2 + tw * (2 + k); g.fillStyle = rgba(col, tw); g.fillRect(px - s / 2, py - 0.5, s, 1); g.fillRect(px - 0.5, py - s / 2, 1, s); } },
};
const ALIAS = { hook: 'halo', bell: 'rings', wall: 'blocks', bricks: 'blocks', coins: 'stars', heal: 'stars', moss: 'drip', trail: 'embers', bottles: 'motes', meteor: 'stars', shards: 'frost', quake: 'rings', sash: 'embers', blank: 'sigil' };
export function paint(name, g, x, y, sz, col, T, k) { const f = PAINT[name] || PAINT[ALIAS[name]]; if (f) f(g, x, y, sz, col, T, k); }

// Draw a keeper on its pad: shadow, path aura, idle breathing, attack squash, tier accessories, T5 crown.
// layer: 'all' (gallery: draws the sprite too), 'under' (engine drawUnder: auras and T5 sigil) or 'over' (engine draw: attack glow, accessories).
export function drawKeeper(t, g, look, layer = 'all') {
  const st = t.state || {}, T = st.time || 0, x = t.x, y = t.y, sz = t.size || 46, tiers = tiersOf(t);
  const top = tiers.indexOf(Math.max(...tiers)), tier = Math.max(...tiers);
  const pcol = tier ? look.paths[top][1] : look.glow;
  if (layer !== 'over') {
  if (layer === 'all') { g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); ell(g, x, y + 2, sz * 0.32, sz * 0.1, 0, 0, 6.283); g.fill(); }
  if (tier >= 3) glow(g, x, y, sz * (tier >= 5 ? 0.75 : 0.5), pcol, tier >= 5 ? 0.45 : 0.25);
  if (tier >= 5) PAINT.sigil(g, x, y + 1, sz, pcol, T, 1);
  if (layer === 'under') return; }
  const since = T - (st.fireT ?? -9), atk = since < 0.18 ? Math.sin(since / 0.18 * Math.PI) : 0;
  const breathe = Math.sin(T * 2.2 + (t.id || 0)) * 0.018;
  const im = layer === 'all' ? sprite(look.sprite) : null;
  if (layer === 'all') { g.save(); g.translate(x, y); g.scale(1 + atk * 0.08, 1 + breathe - atk * 0.06);
  if (im) { const h = sz, w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, -w / 2, -h, w, h); }
  else { g.fillStyle = look.glow; g.beginPath(); ell(g, 0, -sz * 0.45, sz * 0.22, sz * 0.42, 0, 0, 6.283); g.fill(); }
  g.restore(); }
  if (atk > 0) glow(g, x + sz * 0.15, y - sz * 0.5, sz * 0.3 * atk, look.glow, 0.6 * atk);
  for (let p = 0; p < 3; p++) if (tiers[p] >= 3) paint(look.paths[p][0], g, x, y, sz, look.paths[p][1], T, tiers[p] >= 5 ? 2 : 1);
  // tier pips (gallery only; the game HUD shows tiers itself)
  if (layer === 'all') for (let p = 0, i = 0; p < 3; p++) for (let k = 0; k < tiers[p]; k++, i++) { const px = x - 18 + i * 5.2, py = y + 8; g.fillStyle = look.paths[p][1]; g.beginPath(); g.moveTo(px, py - 2); g.lineTo(px + 2, py); g.lineTo(px, py + 2); g.lineTo(px - 2, py); g.fill(); }
}

// Event visuals pushed by kits through fx(): drawn on top of the field.
export function drawFxList(t, g) {
  for (const f of (t.state && t.state.fx) || []) { const k = f.age / f.life, a = 1 - k;
    switch (f.type) {
      case 'burst': case 'poolburst': case 'meteor': glow(g, f.x, f.y, (f.r || 20) * (0.5 + k), f.type === 'meteor' ? '#cfe8ff' : '#ff8a30', a * 0.8); if (f.type === 'meteor' && k < 0.3) { g.strokeStyle = 'rgba(220,240,255,' + (1 - k / 0.3) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(f.x - 30 * (1 - k / 0.3) - 6, f.y - 70 * (1 - k / 0.3) - 14); g.lineTo(f.x, f.y); g.stroke(); } break;
      case 'bite': case 'quake': case 'swing': case 'bell': case 'ash': case 'lantern': case 'tide': case 'lap': { const col = { bite: '#ff9a40', quake: '#e0b080', swing: '#ffb060', bell: '#e8d0a0', ash: '#c8a080', lantern: '#ffe2a0', tide: '#80e0e0', lap: '#ffcf70' }[f.type];
        g.strokeStyle = rgba(col, a * 0.8); g.lineWidth = f.type === 'quake' ? 4 * a : 2; g.beginPath(); ell(g, f.x, f.y, (f.r || 40) * (f.type === 'bite' ? 1 : 0.4 + k * 0.6), (f.r || 40) * (f.type === 'bite' ? 0.45 : (0.4 + k * 0.6) * 0.45), 0, 0, 6.283); g.stroke(); break; }
      case 'shatter': case 'blank': case 'frost': for (let i = 0; i < 6; i++) { const ang = i * 1.047 + f.x, r = (f.r || 20) * k; g.fillStyle = f.type === 'blank' ? 'rgba(255,255,255,' + a + ')' : 'rgba(200,236,255,' + a + ')'; g.fillRect(f.x + Math.cos(ang) * r - 1.5, f.y + Math.sin(ang) * r * 0.6 - 1.5, 3, 3); } break;
      case 'rise': case 'heal': case 'ring': case 'bricks': glow(g, f.x, f.y - 20 - k * 20, 18, f.type === 'rise' ? '#9fe8ff' : f.type === 'heal' ? '#9cf0a0' : '#ffd25a', a * 0.7); break;
    } }
}
// Clamped ellipse: animated radii can dip below zero for a frame.
function ell(g, x, y, a, b, r, s0, s1) { g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, s0, s1); }
