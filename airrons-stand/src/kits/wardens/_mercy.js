// Mercy ward (Wenna's Mercy path and Iskera's For the Living): the first few lives lost each round are given back.
// The best ward on the map counts; wards from several towers do not add up. It forgives small leaks and does nothing
// against a leak that is bigger than the ward, so it is a cushion, not an answer.
export function installMercy(ctx) {
  const on = ctx.G.kitOn; if (on.mercyOn) return; on.mercyOn = true;
  ctx.on('roundStart', () => { const G = ctx.G; G.mercyLeft = G.towers.reduce((m, t) => Math.max(m, (t.eff && t.eff.ward) || 0), 0); });
  ctx.on('leak', (b, l) => {
    const G = ctx.G; if (!(G.mercyLeft > 0) || !(l > 0)) return;
    const back = Math.min(G.mercyLeft, l); G.mercyLeft -= back; G.lives += back; G.livesLost = Math.max(0, (G.livesLost || 0) - back);
    ctx.fx({ k: 'text', x: b.x, y: b.y - 20, txt: '+' + back + ' mercy', col: '#9dff9a', life: 1.1, max: 1.1 });
  });
}
