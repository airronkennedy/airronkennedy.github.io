// Package B render kit: Marksmen world visuals (sigils, ruled lines, sea-glass).
function tierOf(t, p) { return (t.tiers && t.tiers[p]) || 0; }
export const DRAW = {
  ondra: { top(g, t, H, tm) { const s = t.s || {}; if (s.critEvery && t.k) { const n = s.critEvery, c = (t.k.throws || 0) % n; g.save(); for (let i = 0; i < n && n > 1; i++) { g.fillStyle = i < c ? '#ffd23a' : 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(t.x - (n - 1) * 4 + i * 8, t.y + 16, 2.5, 0, 7); g.fill(); } g.restore(); } } },
  syla: { top(g, t, H, tm) { const s = t.s || {}; if (s.roundBounty) { g.save(); g.fillStyle = '#ffd23a'; g.globalAlpha = 0.8; g.beginPath(); g.arc(t.x + 18, t.y + 8, 4 + Math.sin(tm * 4), 0, 7); g.fill(); g.restore(); } } },
  orrin: {
    top(g, t, H, tm) {
      const s = t.s || {}, n = s.sigils || 2, k = t.k || {}, ramp = k.ramp || 0;
      g.save();
      for (let i = 0; i < n; i++) {
        const a = tm * 1.6 + i * 6.283 / n, x = t.x + Math.cos(a) * 34, y = t.y - 24 + Math.sin(a) * 14;
        g.shadowColor = '#b9a8ff'; g.shadowBlur = 6 + ramp * 20; g.fillStyle = s.dtype === 'true' ? '#fff0a0' : '#b9a8ff';
        g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 2.5 : 6, b = j * Math.PI / 4 + tm * 2; g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.closePath(); g.fill();
      }
      g.restore();
    },
  },
  rhedan: {
    ground(g, t, H, tm) {
      const k = t.k; if (!k || !k.lines) return; const s = t.s || {};
      g.save();
      for (const L of k.lines) { const nx = -Math.sin(L.ang), ny = Math.cos(L.ang), h = 24; g.strokeStyle = L.left > 0 ? '#e9d27a' : 'rgba(233,210,122,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(L.x - nx * h, L.y - ny * h); g.lineTo(L.x + nx * h, L.y + ny * h); g.stroke(); g.fillStyle = '#e9d27a'; g.beginPath(); g.arc(L.x - nx * h, L.y - ny * h, 2.5, 0, 7); g.arc(L.x + nx * h, L.y + ny * h, 2.5, 0, 7); g.fill(); }
      if (k.circle && (s.circleSlow || k.hold > 0)) { const c = k.circle; g.strokeStyle = k.hold > 0 ? '#ffffff' : '#d9b45a'; g.lineWidth = k.hold > 0 ? 4 : 2; g.setLineDash(s.circleStun ? [] : [6, 5]); g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.stroke(); g.setLineDash([]); if (s.circleCarrier) { g.beginPath(); g.arc(c.x, c.y, c.r - 6, 0, 7); g.stroke(); } }
      g.restore();
    },
  },
  drosk: { top(g, t, H, tm) { const s = t.s || {}; if (s.critChance >= 0.6) { g.save(); g.strokeStyle = '#ffd23a'; g.globalAlpha = 0.5 + 0.3 * Math.sin(tm * 6); g.lineWidth = 2; g.beginPath(); g.arc(t.x, t.y - 30, 30, 0, 7); g.stroke(); g.restore(); } } },
  sael: {
    ground(g, t, H, tm) {
      const k = t.k; if (!k || !k.glass) return; const s = t.s || {};
      g.save();
      for (const gm of k.glass) { g.globalAlpha = Math.min(1, gm.life); g.fillStyle = s.glassCarrier ? '#d8fff2' : '#a8ffe0'; g.strokeStyle = '#ffffff'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const a = i * 2.1 + gm.x; g.beginPath(); const x = gm.x + Math.cos(a) * 6, y = gm.y + Math.sin(a) * 4; g.moveTo(x, y - 4); g.lineTo(x + 3, y); g.lineTo(x, y + 4); g.lineTo(x - 3, y); g.closePath(); g.fill(); g.stroke(); } }
      g.restore();
    },
  },
};
