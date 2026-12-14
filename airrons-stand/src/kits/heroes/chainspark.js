// Shared chain-spark attack for Aurel and Edran.
import { S, strike, canSee } from '../vanguard/_lib.js';
export function chain(t, first, ctx, kit, jumps, col) {
  const hit = new Set(); let cur = first, x0 = t.x, y0 = t.y - 30;
  for (let j = 0; j <= jumps && cur; j++) {
    hit.add(cur); ctx.fx({ k: 'tether', x0, y0, x1: cur.x, y1: cur.y, col, life: 0.15 });
    x0 = cur.x; y0 = cur.y; const cx = cur.x, cy = cur.y;
    strike(t, cur, ctx, kit);
    cur = ctx.near(cx, cy, 90).find(o => !hit.has(o) && canSee(t, o, ctx)) || null;
  }
  return hit.size;
}
