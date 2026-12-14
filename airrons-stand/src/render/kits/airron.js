// Visuals for Airron Bot's towers (Starcallers and bells): ground zones and per-path upgrade marks.
// Tier looks: from tier 3 on a path the tower shows that path's sigil in its colour; tier 5 adds a second ring
// and a brighter glow. The base tower glow, orbiters and crown come from drawTower in js/render.js.
export function drawZones(g, t, time) {
  if (!t.zones) return;
  for (const z of t.zones) {
    const a = Math.min(1, z.life / Math.min(1, z.max || 1));
    g.save(); g.globalAlpha = 0.85 * a; g.translate(z.x, z.y);
    if (z.look === 'page') {
      g.rotate(Math.sin(time * 2 + z.x) * 0.2);
      const rg = g.createRadialGradient(0, 0, 2, 0, 0, z.r); rg.addColorStop(0, 'rgba(255,190,90,.55)'); rg.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, z.r, 0, 7); g.fill();
      g.fillStyle = '#f3e3c0'; g.strokeStyle = '#5a3a1a'; g.lineWidth = 1; g.fillRect(-7, -9, 14, 18); g.strokeRect(-7, -9, 14, 18);
      g.strokeStyle = 'rgba(90,60,30,.6)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-5, -5 + i * 4); g.lineTo(5, -5 + i * 4); g.stroke(); }
      g.fillStyle = 'rgba(255,120,30,' + (0.6 + 0.3 * Math.sin(time * 12 + z.y)) + ')'; g.beginPath(); g.moveTo(-7, 9); g.quadraticCurveTo(0, -2 - 4 * Math.sin(time * 9), 7, 9); g.fill();
    } else if (z.look === 'fleck') {
      g.fillStyle = 'rgba(160,200,255,.12)'; g.beginPath(); g.arc(0, 0, z.r, 0, 7); g.fill();
      for (let i = 0; i < 9; i++) { const an = i * 2.4 + z.x, rr = (i * 37 % 100) / 100 * z.r; const tw = 0.5 + 0.5 * Math.sin(time * 6 + i); g.fillStyle = 'rgba(255,245,200,' + tw + ')'; g.fillRect(Math.cos(an) * rr - 1, Math.sin(an) * rr * 0.6 - 1, 2, 2); }
    }
    g.restore();
  }
}
const GLY = [
  (g, s) => { g.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094; g.lineTo(Math.cos(a) * s, Math.sin(a) * s); } g.closePath(); },
  (g, s) => { g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s, 0, 0, s); g.quadraticCurveTo(-s, 0, 0, -s); },
  (g, s) => { g.beginPath(); g.ellipse(0, 0, s, s * 0.55, 0, 0, 7); },
];
export function pathGlyph(g, t, time, cols) {
  const tiers = t.tiers || [0, 0, 0];
  for (let p = 0; p < 3; p++) {
    const tr = tiers[p]; if (tr < 3) continue;
    const big = tr >= 5, col = cols[p];
    g.save(); g.translate(t.x, t.y + 6);
    g.strokeStyle = col; g.globalAlpha = 0.55 + 0.25 * Math.sin(time * 3 + p); g.lineWidth = big ? 2.5 : 1.5;
    g.beginPath(); g.ellipse(0, 0, 26 + p * 3, 10 + p, 0, 0, 7); g.stroke();
    if (big) { g.setLineDash([4, 5]); g.lineDashOffset = -time * 30; g.beginPath(); g.ellipse(0, 0, 34 + p * 3, 13 + p, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    const n = big ? 3 : 1;
    for (let i = 0; i < n; i++) { const a = time * (big ? 1.6 : 1) + i * 2.094 + p; g.save(); g.translate(Math.cos(a) * (28 + p * 3), Math.sin(a) * (11 + p) - 18); g.rotate(a); g.fillStyle = col; g.globalAlpha = 0.9; GLY[p](g, big ? 5 : 4); g.fill(); g.restore(); }
    g.restore();
  }
}
