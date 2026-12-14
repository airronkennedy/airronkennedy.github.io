// Package B shared rendering: per-path tier gear, kit projectiles, kit VFX and
// kit status marks. Original vector art drawn in code (no image assets).
const PATHCOL = ['#ffd23a', '#4fd1ff', '#ff6b9a'];
// Three motifs per tower (one per path): [shape, colour].
export const GEAR = {
  bramwell: [['blade', '#e8e2d0'], ['flask', '#ffb347'], ['shield', '#9fc4ff']],
  caldric: [['bars', '#c9b48a'], ['blade', '#f2ecdc'], ['flame', '#ff8a3a']],
  vellin: [['lance', '#bfe3ff'], ['scale', '#c58cff'], ['boot', '#d8c9a8']],
  kaed: [['leaf', '#7fc95a'], ['spear', '#c9e7a0'], ['eye', '#9fd36a']],
  kerrig: [['salt', '#ffffff'], ['wave', '#6fc8ff'], ['feet', '#bfe8ff']],
  halvard: [['crack', '#c46a2a'], ['anvil', '#d0884a'], ['shield', '#b08a5a']],
  brae: [['boot', '#c9c9d6'], ['hammer', '#ffcf6a'], ['flame', '#ffb04a']],
  ondra: [['hook', '#c9d8e8'], ['lens', '#ffd23a'], ['shard', '#d8c0a0']],
  syla: [['target', '#ffe08a'], ['rail', '#fff2c0'], ['coin', '#ffd23a']],
  orrin: [['moon', '#b9a8ff'], ['scroll', '#e6dcff'], ['star', '#fff0a0']],
  rhedan: [['rule', '#e9d27a'], ['quill', '#f4ead0'], ['compass', '#d9b45a']],
  drosk: [['scale', '#ffd23a'], ['coin', '#ffe066'], ['mask', '#ffb85a']],
  sael: [['shard', '#8fe3ff'], ['wave', '#9fd8ff'], ['glass', '#a8ffe0']],
  corvin: [['cannon', '#ffd27a']], aurel: [['star', '#ffe9a8']], edran: [['bolt', '#a8d8ff']], qorin: [['eye', '#9a8cff']],
};
function shape(g, kind, s) {
  g.beginPath();
  switch (kind) {
    case 'blade': case 'lance': case 'spear': case 'rail': { const L = kind === 'lance' || kind === 'rail' ? 12 : 9; g.moveTo(-1.5, L); g.lineTo(-1.5, -L + 3); g.lineTo(0, -L); g.lineTo(1.5, -L + 3); g.lineTo(1.5, L); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-5, L - 4); g.lineTo(5, L - 4); g.stroke(); break; }
    case 'flask': g.arc(0, 3, 6, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.rect(-2, -7, 4, 5); g.fill(); g.stroke(); break;
    case 'shield': g.moveTo(-7, -7); g.lineTo(7, -7); g.lineTo(6, 2); g.lineTo(0, 9); g.lineTo(-6, 2); g.closePath(); g.fill(); g.stroke(); break;
    case 'bars': for (let i = -1; i <= 1; i++) { g.rect(i * 5 - 1.5, -8, 3, 16); } g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8, -3); g.lineTo(8, -3); g.moveTo(-8, 4); g.lineTo(8, 4); g.stroke(); break;
    case 'flame': g.moveTo(0, -10); g.quadraticCurveTo(8, 0, 4, 8); g.quadraticCurveTo(0, 10, -4, 8); g.quadraticCurveTo(-8, 0, 0, -10); g.fill(); g.stroke(); break;
    case 'scale': g.moveTo(0, -8); g.lineTo(0, 8); g.moveTo(-8, -4); g.lineTo(8, -4); g.stroke(); g.beginPath(); g.arc(-7, 2, 3.5, 0, Math.PI); g.arc(7, 2, 3.5, 0, Math.PI); g.fill(); g.stroke(); break;
    case 'boot': g.moveTo(-4, -8); g.lineTo(3, -8); g.lineTo(3, 3); g.lineTo(8, 5); g.lineTo(8, 8); g.lineTo(-4, 8); g.closePath(); g.fill(); g.stroke(); break;
    case 'leaf': g.moveTo(0, -9); g.quadraticCurveTo(9, 0, 0, 9); g.quadraticCurveTo(-9, 0, 0, -9); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -7); g.lineTo(0, 7); g.stroke(); break;
    case 'eye': g.ellipse(0, 0, 9, 5, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.fillStyle = '#1a1420'; g.arc(0, 0, 2.5, 0, 7); g.fill(); break;
    case 'salt': for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.rect(Math.cos(a) * 5 - 1.5, Math.sin(a) * 5 - 1.5, 3, 3); } g.fill(); g.stroke(); break;
    case 'wave': g.moveTo(-9, 2); for (let x = -9; x <= 9; x += 3) g.lineTo(x, 2 + Math.sin(x * 0.6) * 4); g.lineTo(9, 8); g.lineTo(-9, 8); g.closePath(); g.fill(); g.stroke(); break;
    case 'feet': g.ellipse(-4, 2, 3, 6, -0.3, 0, 7); g.ellipse(4, -2, 3, 6, 0.3, 0, 7); g.fill(); g.stroke(); break;
    case 'crack': g.moveTo(-9, -6); g.lineTo(-3, 0); g.lineTo(-6, 3); g.lineTo(2, 8); g.lineTo(0, 2); g.lineTo(9, -4); g.lineWidth = 3; g.stroke(); break;
    case 'anvil': g.moveTo(-9, -4); g.lineTo(9, -4); g.lineTo(5, 1); g.lineTo(5, 4); g.lineTo(8, 8); g.lineTo(-8, 8); g.lineTo(-5, 4); g.lineTo(-5, 1); g.closePath(); g.fill(); g.stroke(); break;
    case 'hammer': g.rect(-1.5, -4, 3, 13); g.fill(); g.stroke(); g.beginPath(); g.rect(-8, -9, 16, 6); g.fill(); g.stroke(); break;
    case 'hook': g.arc(0, 2, 6, 0, Math.PI, false); g.moveTo(6, 2); g.lineTo(6, -9); g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(-6, 2); g.lineTo(-9, -1); g.stroke(); break;
    case 'lens': g.arc(0, 0, 7, 0, 7); g.stroke(); g.globalAlpha *= 0.5; g.fill(); break;
    case 'shard': case 'glass': g.moveTo(0, -9); g.lineTo(6, 0); g.lineTo(0, 9); g.lineTo(-6, 0); g.closePath(); g.fill(); g.stroke(); break;
    case 'target': g.arc(0, 0, 7, 0, 7); g.moveTo(-10, 0); g.lineTo(-3, 0); g.moveTo(10, 0); g.lineTo(3, 0); g.moveTo(0, -10); g.lineTo(0, -3); g.moveTo(0, 10); g.lineTo(0, 3); g.lineWidth = 2; g.stroke(); break;
    case 'coin': g.arc(0, 0, 7, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 4, 0, 7); g.stroke(); break;
    case 'moon': g.arc(0, 0, 8, 0.6, 5.7); g.arc(3, 0, 6, 5.2, 1.1, true); g.closePath(); g.fill(); g.stroke(); break;
    case 'scroll': g.rect(-7, -8, 14, 16); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, -3); g.lineTo(4, -3); g.moveTo(-4, 1); g.lineTo(4, 1); g.moveTo(-4, 5); g.lineTo(2, 5); g.stroke(); break;
    case 'star': for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); break;
    case 'rule': g.rect(-10, -3, 20, 6); g.fill(); g.stroke(); g.beginPath(); for (let x = -8; x <= 8; x += 4) { g.moveTo(x, -3); g.lineTo(x, 0); } g.stroke(); break;
    case 'quill': g.moveTo(6, -10); g.quadraticCurveTo(-6, -2, -6, 10); g.quadraticCurveTo(2, 0, 6, -10); g.fill(); g.stroke(); break;
    case 'compass': g.arc(0, 0, 8, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -7); g.lineTo(2.5, 0); g.lineTo(0, 7); g.lineTo(-2.5, 0); g.closePath(); g.fill(); break;
    case 'mask': g.ellipse(0, 0, 9, 8, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.fillStyle = '#1a1420'; g.ellipse(-3.5, -1, 2, 1.5, 0, 0, 7); g.ellipse(3.5, -1, 2, 1.5, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-2, 1); g.lineTo(3, 6); g.stroke(); break;
    case 'cannon': g.rect(-9, -3, 14, 6); g.fill(); g.stroke(); g.beginPath(); g.arc(-6, 4, 3, 0, 7); g.fill(); g.stroke(); break;
    case 'bolt': g.moveTo(2, -10); g.lineTo(-5, 1); g.lineTo(0, 1); g.lineTo(-2, 10); g.lineTo(5, -2); g.lineTo(0, -2); g.closePath(); g.fill(); g.stroke(); break;
    default: g.arc(0, 0, 6, 0, 7); g.fill(); g.stroke();
  }
}
// One badge per bought path. Every tier adds something: T1 badge, T2 rim,
// T3 path-coloured glow and gem, T4 orbiting motes, T5 halo with crown points.
export function drawTierGear(g, t, tm) {
  const set = GEAR[t.def.id]; if (!set) return;
  const tiers = t.def.hero ? [Math.min(5, Math.ceil((t.lvl || 1) / 4))] : t.tiers;
  const slots = [[-27, -22], [27, -22], [0, -82]];
  g.save(); g.translate(t.x, t.y);
  tiers.forEach((n, p) => {
    if (!n || !set[p]) return;
    const [kind, col] = set[p], [sx, sy] = t.def.hero ? [24, -30] : slots[p], pc = PATHCOL[p];
    g.save(); g.translate(sx, sy + Math.sin(tm * 2 + p) * 1.2);
    const sc = 0.62 + 0.1 * n; g.scale(sc, sc);
    if (n >= 3) { g.shadowColor = pc; g.shadowBlur = 6 + n * 2; }
    if (n >= 2) { g.fillStyle = 'rgba(20,16,28,.55)'; g.strokeStyle = pc; g.lineWidth = 1.5 + (n >= 4 ? 1 : 0); g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = col; g.strokeStyle = '#1a1420'; g.lineWidth = 1.4; shape(g, kind, sc);
    g.shadowBlur = 0;
    if (n >= 3) { g.fillStyle = pc; g.beginPath(); g.arc(9, 9, 2.6, 0, 7); g.fill(); }
    if (n >= 4) { const m = n >= 5 ? 5 : 3; for (let i = 0; i < m; i++) { const a = tm * 2.4 + i * 6.283 / m; g.fillStyle = pc; g.beginPath(); g.arc(Math.cos(a) * 17, Math.sin(a) * 17, 1.8, 0, 7); g.fill(); } }
    if (n >= 5) { g.strokeStyle = pc; g.globalAlpha = 0.6 + 0.3 * Math.sin(tm * 4); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.stroke(); g.globalAlpha = 1; g.fillStyle = pc; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 6 - 3, -18); g.lineTo(i * 6, -25 - (i ? 0 : 3)); g.lineTo(i * 6 + 3, -18); g.closePath(); g.fill(); } }
    g.restore();
    // tier pips under the badge
    for (let i = 0; i < n; i++) { g.fillStyle = pc; g.beginPath(); g.arc(sx - (n - 1) * 3 + i * 6, sy + 13, 1.8, 0, 7); g.fill(); }
  });
  g.restore();
}
export function drawShot(g, p, tm) {
  const a = Math.atan2(p.vy, p.vx);
  g.save(); g.translate(p.x, p.y); g.rotate(a); g.strokeStyle = p.col; g.fillStyle = p.col; g.lineCap = 'round';
  switch (p.look) {
    case 'spear': g.lineWidth = 2.5; g.beginPath(); g.moveTo(-12, 0); g.lineTo(6, 0); g.stroke(); g.beginPath(); g.moveTo(10, 0); g.lineTo(4, -3); g.lineTo(4, 3); g.closePath(); g.fill(); break;
    case 'blade': g.rotate(tm * 20); g.lineWidth = 2; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.moveTo(0, -6); g.lineTo(0, 6); g.stroke(); break;
    case 'needle': g.lineWidth = 1.5; g.beginPath(); g.moveTo(-9, 0); g.lineTo(5, 0); g.stroke(); g.globalAlpha = 0.5; g.beginPath(); g.arc(5, 0, 2.5, 0, 7); g.fill(); break;
    case 'rail': g.lineWidth = 3; g.shadowColor = p.col; g.shadowBlur = 8; g.beginPath(); g.moveTo(-16, 0); g.lineTo(6, 0); g.stroke(); break;
    case 'shell': g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.globalAlpha = 0.4; g.beginPath(); g.arc(-6, 0, 3, 0, 7); g.fill(); break;
    case 'shard': g.rotate(tm * 10); g.beginPath(); g.moveTo(0, -6); g.lineTo(4, 0); g.lineTo(0, 6); g.lineTo(-4, 0); g.closePath(); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke(); break;
    default: g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill();
  }
  g.restore();
}
export function drawFx(g, f, H, tm) {
  const k = Math.max(0, f.life / (f.max || 0.3));
  g.save(); g.globalAlpha = Math.min(1, k * 1.4); g.strokeStyle = f.col || '#fff'; g.fillStyle = f.col || '#fff'; g.lineCap = 'round';
  switch (f.k) {
    case 'arc': { const half = (f.deg || 120) * Math.PI / 360; g.lineWidth = 6 * k + 1; g.beginPath(); g.arc(f.x, f.y - 10, f.r * (0.6 + 0.4 * (1 - k)), f.a - half, f.a + half); g.stroke(); break; }
    case 'line': g.lineWidth = (f.w || 8) * k; g.shadowColor = f.col; g.shadowBlur = 10; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(f.a) * f.len, f.y + Math.sin(f.a) * f.len); g.stroke(); break;
    case 'tether': g.lineWidth = 2; g.beginPath(); g.moveTo(f.x0, f.y0); g.lineTo(f.x1, f.y1); g.stroke(); g.beginPath(); g.arc(f.x1, f.y1, 4, 0, 7); g.fill(); break;
    case 'coil': { g.lineWidth = 2; g.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const u = i / n, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u, o = Math.sin(u * 18 + tm * 20) * 5; i ? g.lineTo(x + o, y - o) : g.moveTo(x, y); } g.stroke(); break; }
    case 'fault': { g.lineWidth = 5 * k + 1; g.beginPath(); let first = true; for (let d = f.d0; d <= f.d1; d += 10) { const q = H.trackAt(f.path, d), j = ((d * 7) % 9) - 4.5; first ? g.moveTo(q.x + j, q.y - j) : g.lineTo(q.x + j, q.y - j); first = false; } g.stroke(); break; }
    case 'slash': g.lineWidth = 3; g.beginPath(); g.moveTo(f.x - 12, f.y - 12); g.lineTo(f.x + 12, f.y + 8); g.stroke(); break;
    case 'bolt': g.lineWidth = 2; g.beginPath(); g.moveTo(f.x, f.y - 90); g.lineTo(f.x + 8, f.y - 55); g.lineTo(f.x - 6, f.y - 30); g.lineTo(f.x, f.y); g.stroke(); break;
    case 'star': g.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? 3 : 8) * (1.5 - k * 0.5), a = i * Math.PI / 5; g.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); } g.closePath(); g.fill(); break;
    case 'coin': g.beginPath(); g.arc(f.x, f.y - (1 - k) * 20, 5, 0, 7); g.fill(); g.font = 'bold 11px sans-serif'; g.fillText(f.txt || '', f.x + 8, f.y - (1 - k) * 20 + 4); break;
    case 'spark': g.beginPath(); g.arc(f.x, f.y, 3 * k + 1, 0, 7); g.fill(); break;
    default: break;
  }
  g.restore();
}
const SCOL = { mark: '#ffe08a', salt: '#ffffff', thorned: '#7fc95a', rust: '#d0703a', debt: '#c58cff', hold: '#cfcfcf' };
export function drawStatuses(g, list, H, tm) {
  if (!list) return;
  g.save();
  for (const b of list) {
    if (b.dead || !b.kx) continue; const x = b.x, y = b.y;
    const m = H.statusOf(b, 'mark'); if (m) { g.strokeStyle = SCOL.mark; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 14 + Math.sin(tm * 6) * 2, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + tm; g.beginPath(); g.moveTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); g.lineTo(x + Math.cos(a) * 19, y + Math.sin(a) * 19); g.stroke(); } }
    const s = H.statusOf(b, 'salt'); if (s) { g.fillStyle = SCOL.salt; for (let i = 0; i < s.n; i++) { g.fillRect(x - 8 + i * 6, y - 18, 3, 3); } }
    if (H.statusOf(b, 'thorned')) { g.strokeStyle = SCOL.thorned; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const a = i * 2.1 + tm * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); g.stroke(); } }
    if (H.statusOf(b, 'rust')) { g.strokeStyle = SCOL.rust; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.arc(x, y, 11, 0, 7); g.stroke(); g.setLineDash([]); }
    if (H.statusOf(b, 'debt')) { g.fillStyle = SCOL.debt; g.beginPath(); g.moveTo(x - 5, y - 22); g.lineTo(x, y - 17); g.lineTo(x + 5, y - 22); g.closePath(); g.fill(); }
  }
  g.restore();
}
