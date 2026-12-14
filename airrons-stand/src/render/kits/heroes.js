// Package B render kit: hero auras (Aurel's Hymn, Edran's First Watch, Qorin's Closed Eye).
export const DRAW = {
  aurel: { ground(g, t, H, tm) { const s = t.s || {}; if (s.hymnGlobal) return; g.save(); g.fillStyle = 'rgba(255,233,168,.06)'; g.beginPath(); g.arc(t.x, t.y, s.range || 160, 0, 7); g.fill(); g.restore(); } },
  edran: { top(g, t, H, tm) { const s = t.s || {}, k = t.k || {}; if (H.ctx.running && k.rt < s.firstWatch) { g.save(); g.strokeStyle = '#a8d8ff'; g.globalAlpha = 0.6; g.lineWidth = 2; g.beginPath(); g.arc(t.x, t.y - 28, 26, -1.57, -1.57 + 6.283 * (1 - k.rt / s.firstWatch)); g.stroke(); g.restore(); } } },
  qorin: { top(g, t, H, tm) { const k = t.k || {}; if (k.dusk > 0) { g.save(); g.fillStyle = 'rgba(60,40,120,.18)'; g.beginPath(); g.arc(t.x, t.y, 60 + Math.sin(tm * 3) * 6, 0, 7); g.fill(); g.restore(); } } },
  corvin: {},
};
