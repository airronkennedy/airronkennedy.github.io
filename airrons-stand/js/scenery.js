// HD-2D map scenery for the three featured maps, themed on Airron's Fall locations.
// Every visual choice for a map lives in its THEMES entry so a map can be re-themed in one place.
// Static layers are baked once into an offscreen canvas; ambient motion is drawn per frame with
// pre-rendered sprites and capped particle counts.
import { W, H, posAt, distToPath } from './maps.js';
import { IMG } from './render.js';

// Prop sheet: assets/af/area-props.png, 3 columns x 10 rows of 40px cells (Airron's Fall art).
export const PROP = { brazier: 0, disc: 1, pit: 2, crystals: 3, stakes: 4, pool: 5, coal: 6, pick: 7, slab: 8, candles: 9, gallows: 10, bones: 11, stump: 12, fruit: 13, bramble: 14, ore: 15, roof: 16, shards: 17, urn: 18, head: 19, moss: 20, cart: 21, barricade: 22, coalbits: 23, bell: 24, sticks: 25, voidcrack: 26, obsidian: 27, legs: 28, puddle: 29 };

export const THEMES = {
  // Easy: Meadow Bend geometry, re-themed as the Stillmoss Cloister.
  meadow: {
    place: 'Stillmoss Cloister', area: 'stillmoss-cloister', seed: 4101,
    ground: ['#47643a', '#2a4130'], groundTex: 0.5, blotch: ['rgba(120,170,90,.16)', 'rgba(10,30,15,.22)'],
    vista: { h: 150, alpha: 0.85, ridge: 'arches', ridgeCol: '#1d2b22' },
    track: { style: 'flagstone', shadow: 'rgba(8,20,10,.45)', edge: '#2a2a1e', edge2: '#5e5a44', bed: '#b1a888', joint: 'rgba(60,54,36,.55)', hi: 'rgba(255,250,220,.22)', moss: 'rgba(90,140,60,.7)' },
    floor: { kind: 'flagstones', col: 'rgba(170,165,135,.20)', line: 'rgba(20,30,20,.25)' },
    scatter: [['moss', 10, 1.1], ['urn', 4, 0.9], ['candles', 3, 0.8], ['head', 2, 0.9], ['legs', 2, 0.9], ['slab', 4, 1]],
    statues: ['wenna', 'miren'],
    light: { warm: 'rgba(235,255,200,.22)', cool: 'rgba(5,25,20,.36)', vignette: 0.42 },
    ambient: { shafts: 'rgba(225,255,190,', shaftN: 4, mote: [210, 255, 140], moteN: 46, moteKind: 'firefly', fog: 'rgba(205,235,210,', fogA: 0.12, leaves: '#7fa65a', leafN: 14, glows: 'candles' },
    music: 'cloister',
  },
  // Medium: Twin Crossing geometry, re-themed as the Saltglass Fen.
  pond: {
    place: 'Saltglass Fen', area: 'saltglass-fen', seed: 5203,
    ground: ['#36514c', '#1d3033'], groundTex: 0.55, blotch: ['rgba(200,235,225,.12)', 'rgba(5,20,25,.25)'],
    vista: { h: 140, alpha: 0.9, ridge: 'reeds', ridgeCol: '#13221f' },
    track: { style: 'boardwalk', shadow: 'rgba(0,10,12,.5)', edge: '#2a1c10', edge2: '#5a4128', bed: '#a07b4c', plank: ['#a8834f', '#93703f', '#b38c57'], joint: 'rgba(40,24,10,.55)', hi: 'rgba(255,240,210,.2)', post: '#3a2814' },
    floor: { kind: 'salt', col: 'rgba(220,240,232,.20)', line: 'rgba(230,255,245,.18)' },
    scatter: [['crystals', 6, 0.9], ['moss', 8, 1], ['bramble', 4, 0.9], ['pool', 3, 1], ['bell', 1, 0.9], ['stump', 3, 1]],
    statues: ['vessa'],
    light: { warm: 'rgba(200,255,240,.14)', cool: 'rgba(0,15,25,.42)', vignette: 0.48 },
    ambient: { shafts: 'rgba(200,255,245,', shaftN: 2, mote: [180, 255, 240], moteN: 40, moteKind: 'wisp', fog: 'rgba(190,230,225,', fogA: 0.2, leaves: null, leafN: 0, glows: 'wisps' },
    music: 'fen',
  },
  // Hard: Citadel Split geometry, re-themed as the Vespergate Sanctum.
  citadel: {
    place: 'Vespergate Sanctum', area: 'vespergate-sanctum', seed: 6307,
    ground: ['#3b2d47', '#1c1526'], groundTex: 0.35, blotch: ['rgba(255,190,120,.07)', 'rgba(0,0,0,.25)'],
    vista: null,
    track: { style: 'aisle', shadow: 'rgba(0,0,0,.55)', edge: '#1a1320', edge2: '#8a7a5e', bed: '#c9bda4', joint: 'rgba(90,70,50,.4)', hi: 'rgba(255,245,220,.25)', inlay: '#e0b04a' },
    floor: { kind: 'marble', col: 'rgba(120,90,150,.18)', line: 'rgba(224,176,74,.16)' },
    scatter: [['candles', 8, 0.9], ['urn', 3, 0.9], ['bell', 2, 0.9], ['shards', 4, 1], ['brazier', 2, 0.9]],
    statues: ['ilsabet', 'aurel'],
    light: { warm: 'rgba(255,200,130,.18)', cool: 'rgba(10,0,25,.42)', vignette: 0.5 },
    ambient: { shafts: 'rgba(255,215,150,', shaftN: 4, mote: [255, 220, 160], moteN: 38, moteKind: 'dust', fog: 'rgba(160,120,200,', fogA: 0.1, leaves: null, leafN: 0, glows: 'braziers' },
    music: 'sanctum',
  },
};
export function themeOf(map) { return map && THEMES[map.id]; }

const cache = new Map();
function rnd(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function line(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); }
function stroke(g, pts, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; line(g, pts); g.stroke(); }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function nearPaths(map, x, y) { let m = 1e9; for (const p of map.built) { const d = distToPath(p, x, y); if (d < m) m = d; } return m; }
function inObs(map, x, y, pad) { for (const o of map.obstacles) { if (o.c) { if (Math.hypot(x - o.c[0], y - o.c[1]) < o.c[2] + pad) return true; } else { const [rx, ry, rw, rh] = o.r; if (x > rx - pad && x < rx + rw + pad && y > ry - pad && y < ry + rh + pad) return true; } } return false; }
function freeSpots(map, R, n, clear, taken) {
  const out = [];
  for (let i = 0; i < 900 && out.length < n; i++) {
    const x = 40 + R() * (W - 80), y = 60 + R() * (H - 100);
    if (nearPaths(map, x, y) < map.trackW / 2 + clear) continue;
    if (inObs(map, x, y, clear * 0.8)) continue;
    if (taken.some(q => Math.hypot(q[0] - x, q[1] - y) < clear * 1.6)) continue;
    out.push([x, y]); taken.push([x, y]);
  }
  return out;
}
function softShadow(g, x, y, rx, ry, a) { const sg = g.createRadialGradient(x, y, 1, x, y, rx); sg.addColorStop(0, 'rgba(0,0,0,' + a + ')'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = sg; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore(); }
function prop(g, idx, x, y, s) {
  const sh = IMG.af_props; if (!sh) return;
  const sx = (idx % 3) * 40, sy = Math.floor(idx / 3) * 40, d = 40 * s;
  softShadow(g, x + 3 * s, y + 2, 17 * s, 6 * s, 0.4);
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(sh, sx, sy, 40, 40, Math.round(x - d / 2), Math.round(y - d * 0.85), d, d); g.restore();
}

// ---------- baked background ----------
export function drawSceneryBg(map, w = W, h = H) {
  const T = THEMES[map.id]; if (!T) return null;
  const key = map.id + ':' + w; if (cache.has(key)) return cache.get(key);
  const c = mk(w, h), g = c.getContext('2d'); g.scale(w / W, h / H);
  const R = rnd(T.seed);
  groundLayer(g, map, T, R);
  if (T.vista) vistaLayer(g, map, T);
  if (map.id === 'pond') fenWater(g, map, T, R);
  floorDetail(g, map, T, R);
  const taken = [];
  scatterLayer(g, map, T, R, taken);
  statueLayer(g, map, T, R, taken);
  trackLayer(g, map, T, R);
  obstacleLayer(g, map, T, R);
  lightLayer(g, map, T);
  for (const p of map.built) { arrow(g, p, 30, '#ffffff'); arrow(g, p, p.length - 40, '#ffdd55'); }
  cache.set(key, c); return c;
}
function arrow(g, p, d, col) { const q = posAt(p, d); g.save(); g.translate(q[0], q[1]); g.rotate(q[2]); g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 0); g.lineTo(-6, -9); g.lineTo(-2, 0); g.lineTo(-6, 9); g.closePath(); g.fill(); g.stroke(); g.restore(); }

function groundLayer(g, map, T, R) {
  const lg = g.createLinearGradient(0, 0, W * 0.3, H); lg.addColorStop(0, T.ground[0]); lg.addColorStop(1, T.ground[1]); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  const tex = IMG['af_' + T.area + '_g'];
  if (tex) { g.save(); g.imageSmoothingEnabled = false; const pat = g.createPattern(tex, 'repeat'); if (pat.setTransform && typeof DOMMatrix !== 'undefined') pat.setTransform(new DOMMatrix().scale(2)); g.globalAlpha = T.groundTex; g.globalCompositeOperation = 'overlay'; g.fillStyle = pat; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = T.groundTex * 0.35; g.fillRect(0, 0, W, H); g.restore(); }
  for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, r = 60 + R() * 150; const rg = g.createRadialGradient(x, y, 2, x, y, r); rg.addColorStop(0, T.blotch[i % 2]); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
}
function vistaLayer(g, map, T) {
  const img = IMG['af_' + T.area + '_b']; if (!img) return;
  const V = T.vista, vh = V.h, band = mk(W, vh), b = band.getContext('2d');
  b.imageSmoothingEnabled = false;
  // Use the upper-middle of the backdrop: the place's skyline and silhouettes.
  const sh = img.height * 0.62, sw = img.width;
  b.drawImage(img, 0, img.height * 0.05, sw, sh, 0, -vh * 0.25, W, vh * 1.25);
  // depth haze toward the ground
  const hz = b.createLinearGradient(0, 0, 0, vh); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, T.ground[0]); b.globalAlpha = 0.55; b.fillStyle = hz; b.fillRect(0, 0, W, vh); b.globalAlpha = 1;
  // near ridge silhouette between the vista and the playfield
  ridge(b, V.ridge, V.ridgeCol, vh);
  b.globalCompositeOperation = 'destination-in';
  const m = b.createLinearGradient(0, 0, 0, vh); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.55, 'rgba(0,0,0,.85)'); m.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = m; b.fillRect(0, 0, W, vh);
  g.save(); g.globalAlpha = V.alpha; g.drawImage(band, 0, 0); g.restore();
}
function ridge(b, kind, col, vh) {
  const R = rnd(kind.length * 99 + 7); b.fillStyle = col;
  if (kind === 'arches') {
    b.beginPath(); b.moveTo(0, vh); let x = 0; while (x < W) { const aw = 70 + R() * 30, top = vh * (0.42 + R() * 0.18); b.lineTo(x, top); b.lineTo(x + 10, top); b.lineTo(x + 10, vh * 0.8); b.arc(x + aw / 2 + 5, vh * 0.8, aw / 2 - 5, Math.PI, 0); b.lineTo(x + aw, top); x += aw; } b.lineTo(W, vh); b.closePath(); b.globalAlpha = 0.75; b.fill(); b.globalAlpha = 1;
  } else if (kind === 'reeds') {
    b.strokeStyle = col; b.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = R() * W, hh = vh * (0.2 + R() * 0.45); b.lineWidth = 1.5 + R() * 1.5; b.globalAlpha = 0.6 + R() * 0.4; b.beginPath(); b.moveTo(x, vh); b.quadraticCurveTo(x + (R() - 0.5) * 10, vh - hh * 0.6, x + (R() - 0.5) * 18, vh - hh); b.stroke(); } b.globalAlpha = 1;
  }
}
function floorDetail(g, map, T, R) {
  const F = T.floor;
  if (F.kind === 'flagstones') {
    for (let k = 0; k < 9; k++) { const cx = R() * W, cy = 120 + R() * (H - 140), n = 6 + (R() * 10 | 0); for (let i = 0; i < n; i++) { const x = cx + (R() - 0.5) * 160, y = cy + (R() - 0.5) * 110, s = 22 + R() * 16; g.save(); g.translate(x, y); g.rotate((R() - 0.5) * 0.3); g.fillStyle = F.col; g.fillRect(-s / 2, -s / 2, s, s * 0.8); g.strokeStyle = F.line; g.lineWidth = 1.5; g.strokeRect(-s / 2, -s / 2, s, s * 0.8); g.restore(); } }
    for (let i = 0; i < 1600; i++) { const x = R() * W, y = R() * H; g.fillStyle = R() < 0.5 ? 'rgba(160,210,110,.13)' : 'rgba(10,30,10,.14)'; g.fillRect(x, y, 2, 3 + R() * 3); }
  } else if (F.kind === 'salt') {
    for (let i = 0; i < 40; i++) { const x = R() * W, y = 100 + R() * (H - 100); g.save(); g.translate(x, y); g.rotate(R() * 3); g.fillStyle = F.col; g.beginPath(); const n = 7, r = 18 + R() * 40; for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.6 + R() * 0.5); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.6); } g.closePath(); g.fill(); g.strokeStyle = F.line; g.lineWidth = 1; g.stroke(); g.restore(); }
    g.strokeStyle = 'rgba(220,250,240,.10)'; g.lineWidth = 1; for (let i = 0; i < 70; i++) { let x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 50; y += (R() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = R() < 0.5 ? 'rgba(200,240,230,.10)' : 'rgba(0,15,15,.16)'; g.fillRect(R() * W, R() * H, 2, 2); }
  } else if (F.kind === 'marble') {
    const s = 64; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { g.fillStyle = ((x + y) / s) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; g.fillRect(x, y, s, s); }
    g.strokeStyle = F.line; g.lineWidth = 1.2; for (let x = 0; x <= W; x += s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += s) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = 'rgba(224,176,74,.22)'; for (let y = 0; y <= H; y += s) for (let x = 0; x <= W; x += s) { g.save(); g.translate(x, y); g.rotate(0.785); g.fillRect(-3, -3, 6, 6); g.restore(); }
    g.strokeStyle = 'rgba(230,210,255,.06)'; g.lineWidth = 1; for (let i = 0; i < 60; i++) { let x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.3) * 40; y += (R() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
    // stained-glass light pools cast across the nave floor
    const cols = ['rgba(255,120,90,.10)', 'rgba(120,170,255,.10)', 'rgba(255,210,110,.12)', 'rgba(190,120,255,.10)'];
    for (let i = 0; i < 9; i++) { const x = 80 + i * 140 + (R() - 0.5) * 40, y = 70 + R() * 40; g.save(); g.translate(x, y); g.transform(1, 0, 0.55, 1, 0, 0); for (let k = 0; k < 3; k++) { g.fillStyle = cols[(i + k) % 4]; g.beginPath(); g.ellipse(k * 16 - 16, 120 + k * 20, 18, 60, 0, 0, 7); g.fill(); } g.restore(); }
  }
}
function scatterLayer(g, map, T, R, taken) {
  for (const [name, n, s] of T.scatter) for (const [x, y] of freeSpots(map, R, n, 38, taken)) prop(g, PROP[name], x, y, s * (0.85 + R() * 0.3));
}
function statueLayer(g, map, T, R, taken) {
  for (const id of T.statues) {
    const img = IMG[id]; if (!img) continue;
    const sp = freeSpots(map, R, 1, 52, taken)[0]; if (!sp) continue;
    const [x, y] = sp, h = 46, w = h * img.width / img.height;
    softShadow(g, x + 6, y + 6, 26, 9, 0.5);
    g.fillStyle = '#4a4740'; g.fillRect(x - 17, y - 4, 34, 12); g.fillStyle = '#6e6a5e'; g.fillRect(x - 15, y - 7, 30, 6); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x - 15, y - 7, 30, 1.5);
    const sc = mk(Math.ceil(w), h), s = sc.getContext('2d'); s.imageSmoothingEnabled = false; s.filter = 'grayscale(1) contrast(1.15) brightness(0.95) sepia(0.25)'; s.drawImage(img, 0, 0, w, h);
    if (s.filter === 'none' || !('filter' in s)) { s.globalCompositeOperation = 'color'; s.fillStyle = '#8a857a'; s.fillRect(0, 0, w, h); s.globalCompositeOperation = 'destination-in'; s.drawImage(img, 0, 0, w, h); }
    if (map.id === 'meadow') { s.globalCompositeOperation = 'source-atop'; s.fillStyle = 'rgba(80,130,60,.35)'; s.fillRect(0, h * 0.55, w, h * 0.45); }
    g.drawImage(sc, x - w / 2, y - 6 - h);
  }
}

// ---------- track ----------
function trackLayer(g, map, T, R) {
  const tw = map.trackW, K = T.track;
  g.save(); g.translate(6, 9); for (const p of map.built) stroke(g, p.points, tw + 22, 'rgba(0,0,0,.14)'); for (const p of map.built) stroke(g, p.points, tw + 12, K.shadow); g.restore();
  for (const p of map.built) stroke(g, p.points, tw + 12, K.edge);
  for (const p of map.built) stroke(g, p.points, tw + 6, K.edge2);
  for (const p of map.built) stroke(g, p.points, tw, K.bed);
  if (K.style === 'flagstone') {
    for (const p of map.built) for (let d = 0; d < p.length; d += 20 + R() * 6) { const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]); g.strokeStyle = K.joint; g.lineWidth = 1.6; const off = (R() - 0.5) * 4; g.beginPath(); g.moveTo(q[0] + nx * tw * 0.48 + off, q[1] + ny * tw * 0.48); g.lineTo(q[0] - nx * tw * 0.48 + off, q[1] - ny * tw * 0.48); g.stroke(); if (R() < 0.5) { g.beginPath(); g.moveTo(q[0] + Math.cos(q[2]) * 4, q[1] + Math.sin(q[2]) * 4); g.lineTo(q[0] + Math.cos(q[2]) * 16, q[1] + Math.sin(q[2]) * 16); g.stroke(); } if (R() < 0.35) { g.fillStyle = 'rgba(255,250,225,.12)'; g.beginPath(); g.arc(q[0] + nx * (R() - 0.5) * tw * 0.7, q[1] + ny * (R() - 0.5) * tw * 0.7, 5 + R() * 6, 0, 7); g.fill(); } for (const s of [-1, 1]) if (R() < 0.6) { g.fillStyle = K.moss; g.beginPath(); g.arc(q[0] + nx * s * tw * 0.5, q[1] + ny * s * tw * 0.5, 2 + R() * 4, 0, 7); g.fill(); } }
  } else if (K.style === 'boardwalk') {
    for (const p of map.built) for (let d = 0; d < p.length; d += 9) { const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]); g.strokeStyle = K.plank[(d / 9 | 0) % 3]; g.lineWidth = 7.5; g.lineCap = 'butt'; const L = tw * 0.5 - 1 + (R() - 0.5) * 2; g.beginPath(); g.moveTo(q[0] + nx * L, q[1] + ny * L); g.lineTo(q[0] - nx * L, q[1] - ny * L); g.stroke(); g.strokeStyle = K.joint; g.lineWidth = 1; g.beginPath(); g.moveTo(q[0] + nx * L + Math.cos(q[2]) * 4.5, q[1] + ny * L + Math.sin(q[2]) * 4.5); g.lineTo(q[0] - nx * L + Math.cos(q[2]) * 4.5, q[1] - ny * L + Math.sin(q[2]) * 4.5); g.stroke(); if (R() < 0.3) { g.fillStyle = 'rgba(30,18,6,.6)'; g.fillRect(q[0] + nx * L * 0.7 - 1, q[1] + ny * L * 0.7 - 1, 2, 2); g.fillRect(q[0] - nx * L * 0.7 - 1, q[1] - ny * L * 0.7 - 1, 2, 2); } }
    g.lineCap = 'round';
    for (const p of map.built) for (let d = 0; d < p.length; d += 58) { const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]); for (const s of [-1, 1]) { const x = q[0] + nx * s * (tw / 2 + 4), y = q[1] + ny * s * (tw / 2 + 4); softShadow(g, x + 3, y + 4, 7, 4, 0.5); g.fillStyle = K.post; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,190,.35)'; g.beginPath(); g.arc(x - 1, y - 1, 1.8, 0, 7); g.fill(); } }
    for (const p of map.built) for (const s of [-1, 1]) { g.save(); g.strokeStyle = 'rgba(220,200,160,.35)'; g.lineWidth = 1.2; g.beginPath(); for (let d = 0; d <= p.length; d += 6) { const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]), sag = Math.sin((d % 58) / 58 * Math.PI) * 2; const x = q[0] + nx * s * (tw / 2 + 4 + sag), y = q[1] + ny * s * (tw / 2 + 4 + sag); d ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); }
  } else if (K.style === 'aisle') {
    for (const p of map.built) for (let d = 0; d < p.length; d += 26) { const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]); g.strokeStyle = K.joint; g.lineWidth = 1.2; g.beginPath(); g.moveTo(q[0] + nx * tw * 0.48, q[1] + ny * tw * 0.48); g.lineTo(q[0] - nx * tw * 0.48, q[1] - ny * tw * 0.48); g.stroke(); if (R() < 0.4) { g.strokeStyle = 'rgba(120,100,140,.18)'; g.beginPath(); g.moveTo(q[0] + nx * (R() - 0.5) * tw * 0.8, q[1] + ny * (R() - 0.5) * tw * 0.8); g.lineTo(q[0] + Math.cos(q[2]) * 14, q[1] + Math.sin(q[2]) * 14); g.stroke(); } }
    for (const p of map.built) for (const s of [-1, 1]) { g.save(); g.strokeStyle = K.inlay; g.globalAlpha = 0.75; g.lineWidth = 1.6; g.beginPath(); for (let d = 0; d <= p.length; d += 6) { const q = posAt(p, d), nx = -Math.sin(q[2]), ny = Math.cos(q[2]); const x = q[0] + nx * s * (tw / 2 - 5), y = q[1] + ny * s * (tw / 2 - 5); d ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); }
    for (const p of map.built) for (let d = 26; d < p.length; d += 52) { const q = posAt(p, d); g.save(); g.translate(q[0], q[1]); g.rotate(q[2]); g.fillStyle = 'rgba(224,176,74,.55)'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(0, -4); g.lineTo(7, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); }
  }
  // bevel: top-left highlight, bottom-right shade, so the track reads as raised
  g.save(); g.translate(-1, -2); for (const p of map.built) { g.globalAlpha = 0.9; stroke(g, p.points, 2, K.hi); } g.restore();
  for (const p of map.built) { const lg = 0; g.save(); g.globalAlpha = 0.12; g.translate(0, tw * 0.18); g.restore(); }
}

// ---------- obstacles ----------
function obstacleLayer(g, map, T, R) {
  if (map.id === 'meadow') for (const o of map.obstacles) { if (o.k === 'tree') mossTree(g, o.c[0], o.c[1], o.c[2], R); else if (o.k === 'rock') columnDrum(g, o.c[0], o.c[1], o.c[2], R); }
  if (map.id === 'pond') for (const o of map.obstacles) { if (o.k === 'tree') drownedTree(g, o.c[0], o.c[1], o.c[2], R); }
  if (map.id === 'citadel') sanctum(g, map, R);
}
function mossTree(g, x, y, r, R) {
  softShadow(g, x + r * 0.35, y + r * 0.55, r * 1.25, r * 0.6, 0.5);
  g.strokeStyle = '#3a2c1c'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { const a = R() * 6.283; g.beginPath(); g.moveTo(x, y + r * 0.2); g.quadraticCurveTo(x + Math.cos(a) * r * 0.6, y + r * 0.2 + Math.sin(a) * r * 0.3, x + Math.cos(a) * r * 1.05, y + r * 0.3 + Math.sin(a) * r * 0.45); g.stroke(); }
  const L = [['#1e3a22', 1, 0], ['#2c5230', 0.86, 0.1], ['#3d6b3a', 0.68, 0.2], ['#5a8a46', 0.45, 0.3]];
  for (const [col, k, o] of L) { g.fillStyle = col; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + R() * 0.4, d = r * k * 0.45; g.beginPath(); g.arc(x + Math.cos(a) * d - o * r * 0.5, y + Math.sin(a) * d * 0.85 - o * r * 0.7, r * k * 0.55, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(200,240,150,.18)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.5, r * 0.26, 0, 7); g.fill();
  g.strokeStyle = 'rgba(120,170,90,.55)'; g.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = R() * 3.14, sx = x + Math.cos(a) * r * 0.85, sy = y + Math.sin(a) * r * 0.5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (R() - 0.5) * 3, sy + 8 + R() * 10); g.stroke(); }
}
function columnDrum(g, x, y, r, R) {
  softShadow(g, x + r * 0.3, y + r * 0.45, r * 1.3, r * 0.55, 0.5);
  g.save(); g.translate(x, y); g.rotate(R() * 0.6 - 0.3);
  g.fillStyle = '#5c5a50'; g.fillRect(-r * 1.2, -r * 0.35, r * 2.4, r * 0.95);
  const lg = g.createLinearGradient(0, -r * 0.6, 0, r * 0.6); lg.addColorStop(0, '#c9c4b0'); lg.addColorStop(1, '#7c786a'); g.fillStyle = lg; g.fillRect(-r * 1.2, -r * 0.6, r * 2.4, r * 0.95);
  g.strokeStyle = 'rgba(40,40,30,.35)'; g.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * r * 0.3, -r * 0.6); g.lineTo(i * r * 0.3, r * 0.35); g.stroke(); }
  g.fillStyle = '#d8d3bf'; g.beginPath(); g.ellipse(r * 1.2, -r * 0.12, r * 0.22, r * 0.48, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,60,50,.6)'; g.stroke();
  g.fillStyle = 'rgba(90,140,60,.75)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((R() - 0.5) * r * 2, -r * 0.6 + R() * r * 0.4, 2 + R() * 4, 0, 7); g.fill(); }
  g.restore();
}
function drownedTree(g, x, y, r, R) {
  softShadow(g, x + r * 0.3, y + r * 0.5, r * 1.1, r * 0.5, 0.5);
  g.strokeStyle = '#1f1a16'; g.lineCap = 'round';
  const branch = (bx, by, a, len, w, depth) => { const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len * 0.8; g.lineWidth = w; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2 + (R() - 0.5) * 8, (by + ey) / 2 + (R() - 0.5) * 8, ex, ey); g.stroke(); if (depth > 0) { branch(ex, ey, a - 0.5 - R() * 0.3, len * 0.62, w * 0.6, depth - 1); branch(ex, ey, a + 0.4 + R() * 0.3, len * 0.6, w * 0.6, depth - 1); } };
  for (let i = 0; i < 5; i++) branch(x, y, i / 5 * 6.283 + R() * 0.5, r * 0.55, 4.5, 2);
  g.fillStyle = '#2a231c'; g.beginPath(); g.arc(x, y, r * 0.26, 0, 7); g.fill();
  g.fillStyle = 'rgba(110,190,170,.35)'; for (let i = 0; i < 10; i++) { const a = R() * 6.283, d = R() * r * 0.9; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 4 + R() * 4, 2, a, 0, 7); g.fill(); }
}
function fenWater(g, map, T, R) {
  const pools = map.obstacles.filter(o => o.k === 'water');
  const union = () => { g.beginPath(); for (const o of pools) { g.moveTo(o.c[0] + o.c[2], o.c[1]); g.arc(o.c[0], o.c[1], o.c[2], 0, 6.2832); } };
  // salt crust rim and dark mud ring
  for (const o of pools) { const [x, y, r] = o.c; g.fillStyle = 'rgba(15,25,22,.55)'; g.beginPath(); g.arc(x + 3, y + 5, r + 13, 0, 7); g.fill(); }
  for (const o of pools) { const [x, y, r] = o.c; g.fillStyle = '#c8ddd4'; g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.283, rr = r + 7 + Math.sin(k * 3.1 + x) * 2.5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  g.save(); union(); g.clip();
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const o of pools) { bx0 = Math.min(bx0, o.c[0] - o.c[2]); by0 = Math.min(by0, o.c[1] - o.c[2]); bx1 = Math.max(bx1, o.c[0] + o.c[2]); by1 = Math.max(by1, o.c[1] + o.c[2]); }
  const wg = g.createLinearGradient(0, by0, 0, by1); wg.addColorStop(0, '#2d7f7a'); wg.addColorStop(0.5, '#1b5a5c'); wg.addColorStop(1, '#0e3a40'); g.fillStyle = wg; g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
  const img = IMG['af_' + T.area + '_b'];
  if (img) { g.save(); g.globalAlpha = 0.45; g.imageSmoothingEnabled = false; g.translate(0, by0 + by1); g.scale(1, -1); g.drawImage(img, 0, img.height * 0.15, img.width, img.height * 0.6, bx0 - 20, by0, bx1 - bx0 + 40, by1 - by0); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(150,255,235,.10)'; g.lineWidth = 1.2; for (let i = 0; i < 60; i++) { const x = bx0 + R() * (bx1 - bx0), y = by0 + R() * (by1 - by0); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + R() * 14, y); g.stroke(); } g.globalCompositeOperation = 'source-over';
  const ig = g.createRadialGradient((bx0 + bx1) / 2, by0, 10, (bx0 + bx1) / 2, by0, (by1 - by0)); ig.addColorStop(0, 'rgba(0,0,0,0)'); ig.addColorStop(1, 'rgba(0,10,15,.35)'); g.fillStyle = ig; g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
  g.restore();
  // reeds and lily pads along the rims
  for (const o of pools) { const [x, y, r] = o.c; for (let i = 0; i < r / 4; i++) { const a = R() * 6.283, d = r + 4 + R() * 6, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (nearPaths(map, px, py) < map.trackW / 2 + 6) continue; g.strokeStyle = R() < 0.5 ? '#2f4a2c' : '#4c6a3a'; g.lineWidth = 1.6; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(px, py); g.lineTo(px + (R() - 0.5) * 8, py - 8 - R() * 10); g.stroke(); } } for (let i = 0; i < r / 18; i++) { const a = R() * 6.283, d = R() * r * 0.8; g.fillStyle = '#3f6e4a'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 4 + R() * 3, 0.4, 6.0); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.fill(); } }
}
function sanctum(g, map, R) {
  for (const o of map.obstacles) if (o.r && o.k === 'wall') wallBlock(g, o.r, R);
  for (const o of map.obstacles) if (o.k === 'keep') chapel(g, o.r, R);
  for (const o of map.obstacles) if (o.k === 'tower') bellTower(g, o.c[0], o.c[1], o.c[2]);
  for (const o of map.obstacles) if (o.k === 'well') font(g, o.c[0], o.c[1], o.c[2]);
}
function wallBlock(g, [x, y, w, h], R) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 6, y + 8, w, h);
  const lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, '#5d5468'); lg.addColorStop(1, '#3a3244'); g.fillStyle = lg; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let yy = y; yy < y + h; yy += 10) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); for (let xx = x + ((yy - y) / 10 % 2) * 12; xx < x + w; xx += 24) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 10); g.stroke(); } }
  g.fillStyle = 'rgba(255,240,255,.14)'; g.fillRect(x, y, w, 2);
  if (w > h * 3) { for (let xx = x + 40; xx < x + w - 20; xx += 92) { const wy = y + h / 2; const gl = g.createRadialGradient(xx, wy, 1, xx, wy, 26); gl.addColorStop(0, 'rgba(255,200,110,.6)'); gl.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gl; g.beginPath(); g.arc(xx, wy, 26, 0, 7); g.fill(); g.fillStyle = '#ffcf6a'; g.beginPath(); g.moveTo(xx - 4, wy + h * 0.3); g.lineTo(xx - 4, wy - h * 0.15); g.arc(xx, wy - h * 0.15, 4, Math.PI, 0); g.lineTo(xx + 4, wy + h * 0.3); g.closePath(); g.fill(); g.fillStyle = '#2a2030'; g.fillRect(xx - 0.75, wy - h * 0.3, 1.5, h * 0.6); } for (let xx = x + 86; xx < x + w; xx += 92) { g.fillStyle = '#6a6076'; g.fillRect(xx - 6, y - 4, 12, h + 8); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(xx + 6, y - 4, 3, h + 8); } }
  else { for (let xx = x + 6; xx < x + w - 6; xx += 22) { g.fillStyle = '#6e6480'; g.fillRect(xx, y - 6, 13, 8); } }
}
function chapel(g, [x, y, w, h], R) {
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 10, y + 12, w, h);
  for (const [bx, by] of [[x - 8, y + 10], [x + w - 4, y + 10], [x - 8, y + h - 22], [x + w - 4, y + h - 22]]) { g.fillStyle = '#4a4054'; g.fillRect(bx, by, 12, 12); }
  const lg = g.createLinearGradient(x, 0, x + w, 0); lg.addColorStop(0, '#3a3046'); lg.addColorStop(0.5, '#5a4e6a'); lg.addColorStop(1, '#2c2436'); g.fillStyle = lg; g.fillRect(x, y, w, h);
  // slate roof ridges
  g.fillStyle = '#2a2234'; g.beginPath(); g.moveTo(x + 6, y + 6); g.lineTo(x + w / 2, y + h / 2 - 8); g.lineTo(x + w - 6, y + 6); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 6, y + h - 6); g.lineTo(x + w / 2, y + h / 2 + 8); g.lineTo(x + w - 6, y + h - 6); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x + i * w / 8, y); g.lineTo(x + i * w / 8, y + h); g.stroke(); }
  g.strokeStyle = '#e0b04a'; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, w - 6, h - 6);
  // rose window glowing from within
  const cx = x + w / 2, cy = y + h / 2, rr = Math.min(w, h) * 0.24;
  const gl = g.createRadialGradient(cx, cy, 2, cx, cy, rr * 2.6); gl.addColorStop(0, 'rgba(255,210,120,.7)'); gl.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, rr * 2.6, 0, 7); g.fill();
  const cols = ['#ff6a5a', '#5aa0ff', '#ffd25a', '#b46aff', '#5affc8', '#ff9a3a'];
  for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 6]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rr, i / 12 * 6.283, (i + 1) / 12 * 6.283); g.closePath(); g.fill(); }
  g.strokeStyle = '#2a2030'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.stroke(); } g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, rr * 0.4, 0, 7); g.fillStyle = '#fff0c0'; g.fill(); g.stroke();
}
function bellTower(g, x, y, r) {
  softShadow(g, x + 8, y + 10, r * 1.3, r * 0.8, 0.55);
  g.fillStyle = '#3a3244'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  for (let k = 0; k < 5; k++) { const kk = 1 - k / 5; g.fillStyle = ['#463c54', '#524664', '#5e5272', '#6a5e80', '#7a6e90'][k]; g.beginPath(); g.arc(x - (1 - kk) * r * 0.25, y - (1 - kk) * r * 0.3, r * kk * 0.92, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(x - r * 0.25, y - r * 0.3); g.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); g.stroke(); }
  g.fillStyle = '#e0b04a'; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.3, 3, 0, 7); g.fill();
  g.strokeStyle = '#e0b04a'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}
function font(g, x, y, r) {
  softShadow(g, x + 5, y + 7, r * 1.3, r * 0.7, 0.5);
  g.fillStyle = '#5a5066'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + 0.39; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = '#e0b04a'; g.lineWidth = 2; g.stroke();
  const wg = g.createRadialGradient(x, y, 2, x, y, r * 0.7); wg.addColorStop(0, '#d8fbff'); wg.addColorStop(0.6, '#5ac8e0'); wg.addColorStop(1, '#1e5a78'); g.fillStyle = wg; g.beginPath(); g.arc(x, y, r * 0.66, 0, 7); g.fill();
}

function lightLayer(g, map, T) {
  const L = T.light;
  const lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, L.warm); lg.addColorStop(0.55, 'rgba(0,0,0,0)'); lg.addColorStop(1, L.cool); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  // ambient occlusion along track edges
  g.save(); g.globalCompositeOperation = 'multiply'; for (const p of map.built) stroke(g, p.points, map.trackW + 30, 'rgba(200,200,200,.18)'); g.restore();
  const vg = g.createRadialGradient(W / 2, H * 0.55, H * 0.42, W / 2, H / 2, W * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + L.vignette + ')'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  // bottom foreground haze for depth (tilt-shift feel)
  const fg = g.createLinearGradient(0, H - 70, 0, H); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = fg; g.fillRect(0, H - 70, W, 70);
}

// ---------- ambient motion (per frame) ----------
const spr = {};
function glow(rgb) { const k = 'g' + rgb; if (spr[k]) return spr[k]; const c = mk(64, 64), g = c.getContext('2d'); const rg = g.createRadialGradient(32, 32, 1, 32, 32, 32); rg.addColorStop(0, 'rgba(' + rgb + ',1)'); rg.addColorStop(0.25, 'rgba(' + rgb + ',.45)'); rg.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return (spr[k] = c); }
function shaft(col) { const k = 's' + col; if (spr[k]) return spr[k]; const c = mk(200, 820), g = c.getContext('2d'); const lg = g.createLinearGradient(0, 0, 200, 0); lg.addColorStop(0, col + '0)'); lg.addColorStop(0.5, col + '1)'); lg.addColorStop(1, col + '0)'); g.fillStyle = lg; g.fillRect(0, 0, 200, 820); g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 0, 820); vg.addColorStop(0, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 200, 820); return (spr[k] = c); }
function fogTex(col, seed) { const k = 'f' + col + seed; if (spr[k]) return spr[k]; const c = mk(640, 360), g = c.getContext('2d'), R = rnd(seed); for (let i = 0; i < 46; i++) { const x = R() * 640, y = R() * 360, r = 40 + R() * 90; for (const ox of [-640, 0, 640]) { const rg = g.createRadialGradient(x + ox, y, 1, x + ox, y, r); rg.addColorStop(0, col + (0.35 + R() * 0.3) + ')'); rg.addColorStop(1, col + '0)'); g.fillStyle = rg; g.beginPath(); g.arc(x + ox, y, r, 0, 7); g.fill(); } } g.globalCompositeOperation = 'destination-in'; const vm = g.createLinearGradient(0, 0, 0, 360); vm.addColorStop(0, 'rgba(0,0,0,0)'); vm.addColorStop(0.3, 'rgba(0,0,0,1)'); vm.addColorStop(0.7, 'rgba(0,0,0,1)'); vm.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vm; g.fillRect(0, 0, 640, 360); return (spr[k] = c); }
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');
export function drawSceneryAmbient(g, map, tm, low) {
  const T = THEMES[map.id]; if (!T) return false;
  const A = T.ambient, n = low ? 0.4 : 1, slow = RM && RM.matches ? 0.35 : 1, t = tm * slow;
  // drifting fog: two layers at different speeds give a parallax sense of depth
  const fogA = A.fogA * (low ? 0.6 : 1);
  if (fogA > 0) { g.save(); for (let L = 0; L < (low ? 1 : 2); L++) { const tex = fogTex(A.fog, T.seed + L * 31), sp = (L ? 9 : 4), ox = -((t * sp) % 1280); g.globalAlpha = fogA * (L ? 0.7 : 1); g.drawImage(tex, ox, L ? 80 : 300, 1280, 720 * (L ? 0.55 : 0.6)); g.drawImage(tex, ox + 1280, L ? 80 : 300, 1280, 720 * (L ? 0.55 : 0.6)); } g.restore(); }
  // light shafts
  if (A.shaftN) { g.save(); g.globalCompositeOperation = 'lighter'; const sp = shaft(A.shafts); for (let i = 0; i < Math.ceil(A.shaftN * n); i++) { const x = 120 + i * (W / A.shaftN) + Math.sin(t * 0.15 + i * 2) * 40; g.globalAlpha = 0.07 + 0.05 * Math.sin(t * 0.5 + i * 1.7); g.save(); g.translate(x, -40); g.rotate(-0.42); g.drawImage(sp, -100, 0, 160 + (i % 2) * 70, 900); g.restore(); } g.restore(); }
  // motes: fireflies, wisps or dust
  const [r0, g0, b0] = A.mote, gl = glow(r0 + ',' + g0 + ',' + b0);
  g.save(); g.globalCompositeOperation = 'lighter';
  const N = Math.round(A.moteN * n);
  for (let i = 0; i < N; i++) {
    const s1 = i * 0.618, ph = (t * (A.moteKind === 'dust' ? 0.012 : 0.02) + s1) % 1;
    let x = (i * 271.3 + Math.sin(t * 0.4 + i) * 40) % W, y = (i * 163.9 + Math.cos(t * 0.33 + i * 1.3) * 30) % H;
    if (A.moteKind === 'dust') y = (y + ph * 120) % H;
    const tw = A.moteKind === 'firefly' ? Math.max(0, Math.sin(t * 2.2 + i * 1.9)) : 0.5 + 0.5 * Math.sin(t * 1.3 + i);
    const s = A.moteKind === 'wisp' ? 16 + (i % 3) * 6 : A.moteKind === 'firefly' ? 12 : 6;
    g.globalAlpha = (A.moteKind === 'dust' ? 0.35 : 0.8) * tw; g.drawImage(gl, x - s / 2, y - s / 2, s, s);
  }
  g.restore();
  // falling leaves
  if (A.leaves && A.leafN) { g.fillStyle = A.leaves; for (let i = 0; i < Math.round(A.leafN * n); i++) { const ph = (t * 0.05 + i * 0.137) % 1, x = (i * 389.1 + t * 18 + Math.sin(t + i) * 30) % W, y = ph * H; g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.globalAlpha = 0.75 * Math.sin(ph * Math.PI); g.beginPath(); g.ellipse(0, 0, 4, 1.8, 0, 0, 7); g.fill(); g.restore(); } }
  // map-specific glows and water motion
  if (A.glows === 'candles') {
    for (const o of map.obstacles) if (o.k === 'tree') { const [x, y, r] = o.c, sw = Math.sin(t * 1.1 + x * 0.05) * r * 0.05; g.fillStyle = 'rgba(170,220,120,.16)'; g.beginPath(); g.arc(x - r * 0.3 + sw, y - r * 0.45, r * 0.42, 0, 7); g.fill(); }
  } else if (A.glows === 'wisps') {
    const pools = map.obstacles.filter(o => o.k === 'water');
    g.save(); g.beginPath(); for (const o of pools) { g.moveTo(o.c[0] + o.c[2], o.c[1]); g.arc(o.c[0], o.c[1], o.c[2] - 1, 0, 6.2832); } g.clip();
    g.strokeStyle = 'rgba(200,255,240,.16)'; g.lineWidth = 1.4; for (const o of pools) { const [x, y, r] = o.c; for (let k = 0; k < 5; k++) { g.beginPath(); for (let s = 0; s <= 10; s++) { const xx = x - r + s * r / 5, yy = y - r + (k + 0.5) * r * 0.4 + Math.sin(t * 1.2 + s * 0.8 + k * 1.7) * 3; s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const o = pools[i % pools.length], a = Math.max(0, Math.sin(t * 2 + i * 2.1)); if (a < 0.7) continue; g.fillStyle = 'rgba(255,255,255,' + ((a - 0.7) * 2) + ')'; g.beginPath(); g.ellipse(o.c[0] + Math.cos(i * 1.7) * o.c[2] * 0.6, o.c[1] + Math.sin(i * 2.3) * o.c[2] * 0.6, 7, 1.4, 0, 0, 7); g.fill(); }
    g.restore();
  } else if (A.glows === 'braziers') {
    const pts = []; for (const o of map.obstacles) { if (o.k === 'tower') pts.push([o.c[0] - o.c[2] * 0.25, o.c[1] - o.c[2] * 0.3, 54]); if (o.k === 'keep') { const [x, y, w, h] = o.r; pts.push([x + w / 2, y + h / 2, 90]); } if (o.k === 'well') pts.push([o.c[0], o.c[1], 50]); }
    g.save(); g.globalCompositeOperation = 'lighter'; const fl = glow('255,170,80'), cy = glow('120,220,255');
    for (const [x, y, r] of pts) { const f = 0.75 + 0.15 * Math.sin(t * 9 + x) + 0.1 * Math.sin(t * 23 + y); g.globalAlpha = 0.45 * f; const s = r * 2 * f; g.drawImage(r === 50 ? cy : fl, x - s / 2, y - s / 2, s, s); }
    for (let xx = 40; xx < W - 20; xx += 92) for (const yy of [13, 707]) { const f = 0.7 + 0.3 * Math.sin(t * 7 + xx); g.globalAlpha = 0.35 * f; g.drawImage(fl, xx - 30, yy - 30, 60, 60); }
    g.restore();
  }
  return true;
}
