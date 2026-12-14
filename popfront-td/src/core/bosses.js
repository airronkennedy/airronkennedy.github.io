// Boss and big-carrier behaviour: the Drowned Cardinal (Medium finale), the Unlit Regnant (Hard finale)
// and the Matron of Cinders' Burning Gown. Called every step for enemies whose BT entry has bad: 1.
export function bossTick(b, dt, G, api) {
  const frac = b.maxhp ? b.hp / b.maxhp : 1;
  const spawn = (type, n, gap, mods) => { for (let i = 0; i < n; i++) { const c = api.makeBloon(type, mods || {}, b.path, Math.max(0, b.d - 20 - i * gap)); G.bloons.push(c); } };
  if (b.type === 'dc') {
    b.tide = b.tide ?? 0;
    const th = [0.75, 0.5, 0.25];
    while (b.tide < 3 && frac <= th[b.tide]) { b.tide++; spawn('ceramic', 6, 10); G.fx.push({ k: 'banner', txt: 'Tidecall', life: 1.4, max: 1.4 }); G.fx.push({ k: 'ring', x: b.x, y: b.y, r: 20, R: 160, life: 0.8, max: 0.8, col: '#5ad0e0' }); api.sfx && api.sfx.horn && api.sfx.horn(); }
    b.croz = (b.croz ?? 8) - dt;
    if (b.croz <= 0) {
      b.croz = 15;
      const near = G.towers.filter(t => !t.def.hero || true).filter(t => !(t.base && t.base.boarHide)).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y)).slice(0, 3);
      for (const t of near) { t.stunT = G.time + 2; G.fx.push({ k: 'bolt', x: b.x, y: b.y - 40, x2: t.x, y2: t.y - 20, life: 0.4, max: 0.4 }); }
      G.crozier = (G.crozier || 0) + 1;
    }
  } else if (b.type === 'ur') {
    G.regnant = b;
    const ph = frac > 0.66 ? 1 : frac > 0.33 ? 2 : 3;
    if (ph !== b.phase) { b.phase = ph; if (ph > 1) { G.fx.push({ k: 'banner', txt: ph === 2 ? 'The Regnant calls the Gloamwings' : 'The Regnant moves', life: 1.8, max: 1.8 }); api.sfx && api.sfx.horn && api.sfx.horn(); } }
    if (ph >= 2) { b.summ = (b.summ ?? 2) - dt; if (b.summ <= 0) { b.summ = 20; spawn('ddt', 4, 24); } }
    if (ph === 3) { b.speedMul = 2; b.veilT = (b.veilT ?? 10) - dt; if (b.veilT <= 0) b.veilT = 10; b.camo = b.veilT > 7; } else b.speedMul = 1;
  } else if (b.type === 'bad') {
    if (frac < 0.5) { b.gown = (b.gown ?? 0) - dt; if (b.gown <= 0) { b.gown = 2; spawn('pink', 1, 0); } }
  }
}
