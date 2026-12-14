// Choir Husks are immune to star and flame. A Starcaller with the husk stat reads the Husk's silence and hits it as
// true damage instead. Only Choir Husks (code ch) are affected, so lead, black and the other immunities still hold.
// Installed once per game from each kit's init; the engine resets kitOn on every new game.
export function installHusk(ctx) {
  const on = ctx.G.kitOn; if (on.huskOn) return; on.huskOn = true;
  ctx.on('preHit', (b, src) => {
    const tw = src && src.tower; if (!tw || !tw.eff || !tw.eff.husk || src.dtype === 'true' || ctx.code(b) !== 'ch') return src;
    return Object.assign({}, src, { dtype: 'true' });
  });
}
