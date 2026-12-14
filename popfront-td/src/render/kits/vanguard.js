// Package B render kit: Vanguard world visuals (gate, hedges, rail, auras, watch).
const PATHCOL = ['#ffd23a', '#4fd1ff', '#ff6b9a'];
function tierOf(t, p) { return (t.tiers && t.tiers[p]) || 0; }
function aura(g, t, R, col, tm, dash) { g.save(); g.strokeStyle = col; g.globalAlpha = 0.35 + 0.1 * Math.sin(tm * 3); g.lineWidth = 2; if (dash) g.setLineDash([6, 6]); g.beginPath(); g.arc(t.x, t.y, R, 0, 7); g.stroke(); g.restore(); }
export const DRAW = {
  bramwell: {
    ground(g, t, H, tm) { const s = t.s; if (s && s.buffAtk) aura(g, t, s.buffR || 120, '#ffb347', tm, true); },
    top(g, t, H, tm) {
      const w = Math.min((t.k && t.k.watch) || 0, (t.s && t.s.watchMax) || 10); if (!w) return;
      g.save(); g.translate(t.x - 22, t.y + 10); g.fillStyle = 'rgba(20,16,28,.75)'; g.strokeStyle = '#9fc4ff'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(-11, -8, 22, 15, 4) : g.rect(-11, -8, 22, 15); g.fill(); g.stroke();
      g.fillStyle = '#e8f0ff'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText(String(w), 0, 3); g.restore();
    },
  },
  caldric: {
    ground(g, t, H, tm) {
      const k = t.k, gt = k && k.gate; if (!gt) return; const s = t.s || {};
      const p1 = tierOf(t, 0), p3 = tierOf(t, 2), bars = 2 + p1, nx = -Math.sin(gt.ang), ny = Math.cos(gt.ang), half = 26;
      g.save(); g.translate(gt.x, gt.y);
      if (k.down > 0) { g.fillStyle = '#5a4a3a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(nx * (i - 2) * 9, ny * (i - 2) * 9, 4, 0, 7); g.fill(); } g.strokeStyle = '#ffcf6a'; g.lineWidth = 3; g.beginPath(); g.arc(0, -30, 9, -1.57, -1.57 + 6.283 * (1 - k.down / (s.gateRebuild || 6))); g.stroke(); g.restore(); return; }
      if (k.shut > 0) { g.shadowColor = '#ffffff'; g.shadowBlur = 18; }
      g.strokeStyle = p3 >= 3 ? '#ff7a2a' : '#7a6248'; g.lineWidth = 6; g.beginPath(); g.moveTo(-nx * half, -ny * half); g.lineTo(nx * half, ny * half); g.stroke();
      for (let i = 0; i < bars; i++) { const u = -half + (2 * half) * (i + 0.5) / bars; g.fillStyle = p1 >= 4 ? '#c9c9d6' : '#a8865a'; g.fillRect(nx * u - 2.5, ny * u - 16, 5, 18); }
      g.fillStyle = '#3a2a1a'; g.fillRect(-nx * half - 4, -ny * half - 20, 8, 22); g.fillRect(nx * half - 4, ny * half - 20, 8, 22);
      if (p3 >= 3) for (let i = 0; i < (p3 >= 5 ? 9 : 4); i++) { const u = -half + (2 * half) * (i + 0.5) / (p3 >= 5 ? 9 : 4), fl = 8 + Math.sin(tm * 9 + i) * 3 + (p3 >= 5 ? 10 : 0); g.fillStyle = i % 2 ? '#ffb347' : '#ff6a2a'; g.beginPath(); g.moveTo(nx * u - 4, ny * u - 14); g.quadraticCurveTo(nx * u, ny * u - 14 - fl * 2, nx * u + 4, ny * u - 14); g.fill(); }
      g.shadowBlur = 0; const f = Math.max(0, k.hp / (s.gateHp || 20)); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-16, -32, 32, 4); g.fillStyle = '#ffcf6a'; g.fillRect(-16, -32, 32 * f, 4);
      g.restore();
    },
  },
  vellin: { top(g, t, H, tm) { if (tierOf(t, 2) >= 1) { g.save(); g.strokeStyle = '#d8c9a8'; g.globalAlpha = 0.4; g.lineWidth = 2; g.beginPath(); g.ellipse(t.x, t.y + 8, 22 + tierOf(t, 2) * 3, 8, 0, 0, 7); g.stroke(); g.restore(); } } },
  kaed: {
    ground(g, t, H, tm) {
      const k = t.k; if (!k || !k.hedgeList) return; const p1 = tierOf(t, 0), s = t.s || {};
      for (const h of k.hedgeList) {
        g.save(); g.translate(h.x, h.y); const R = 9 + p1 * 2.5;
        g.fillStyle = h.left > 0 ? '#3f7a2a' : '#4a4a36'; for (let i = 0; i < 6; i++) { const a = i * 1.047 + h.d; g.beginPath(); g.arc(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.4, R * 0.55, 0, 7); g.fill(); }
        g.strokeStyle = '#a8d870'; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.35); g.lineTo(Math.cos(a) * R * 1.1, Math.sin(a) * R * 0.75); g.stroke(); }
        if (s.hedgeDmg) { g.fillStyle = '#d23a3a'; for (let i = 0; i < 3 + p1; i++) { const a = i * 2.4; g.beginPath(); g.arc(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.3 - 2, 1.8, 0, 7); g.fill(); } }
        if (s.hedgeCarrier) { g.strokeStyle = '#7fc95a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R + 6 + Math.sin(tm * 3) * 2, 0, 7); g.stroke(); }
        g.restore();
      }
    },
  },
  kerrig: { top(g, t, H, tm) { const k = t.k; if (k && k.tempest > 0) { g.save(); g.strokeStyle = '#bfe8ff'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(t.x, t.y - 20, 26 + i * 6, tm * 8 + i, tm * 8 + i + 2); g.stroke(); } g.restore(); } } },
  halvard: {
    ground(g, t, H, tm) {
      const s = t.s || {};
      if (s.rustAura) { g.save(); g.fillStyle = 'rgba(196,106,42,.08)'; g.beginPath(); g.arc(t.x, t.y, s.rustAura, 0, 7); g.fill(); g.restore(); }
      if (s.resistR) aura(g, t, s.resistR, '#b08a5a', tm, true);
    },
  },
  brae: {
    ground(g, t, H, tm) {
      const k = t.k; if (!k || !k.rail) return; const r = k.rail, s = t.s || {};
      g.save(); g.strokeStyle = s.forgeBuff ? 'rgba(255,176,74,.55)' : 'rgba(201,201,214,.5)'; g.lineWidth = 4; g.setLineDash([10, 8]); g.lineDashOffset = -tm * 30; g.beginPath();
      for (let d = r.d0; d <= r.d1; d += 10) { const q = H.trackAt(r.path, d); d === r.d0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y); } g.stroke(); g.setLineDash([]);
      for (const d of [r.d0, r.d1]) { const q = H.trackAt(r.path, d); g.fillStyle = '#c9c9d6'; g.beginPath(); g.arc(q.x, q.y, 5, 0, 7); g.fill(); }
      if (s.forgeBuff) { g.fillStyle = 'rgba(255,176,74,' + (0.08 + s.forgeBuff * 0.4) + ')'; g.beginPath(); g.arc(t.x, t.y, 60, 0, 7); g.fill(); }
      g.restore();
    },
  },
};
