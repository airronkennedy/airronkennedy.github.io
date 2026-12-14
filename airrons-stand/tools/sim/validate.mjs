// Data validity (TOWERS.md 7.3 gate 1) for every file in src/data/towers/: schema, rising costs, declared stats,
// registered abilities, sprites present, no emojis. Exit code 1 on any error.
import fs from 'fs';
import path from 'path';
import { loadCore, ROOT } from './lib.mjs';
const C = await loadCore(); let bad = 0;
for (const d of C.REG.SCHEMA_TOWERS) {
  const errs = C.REG.validateTower(d);
  if (d.sprite && !fs.existsSync(path.join(ROOT, d.sprite.replace(/^airrons-stand\//, '')))) errs.push('missing sprite ' + d.sprite);
  for (const p of d.paths || []) for (const u of p.ups || []) if (u.icon && !fs.existsSync(path.join(ROOT, 'assets/icons', u.icon + '.png'))) errs.push('missing icon ' + u.icon);
  if (errs.length) { bad++; console.log('FAIL ' + d.id + ': ' + errs.join('; ')); } else console.log('ok   ' + d.id);
}
// 5-2-0: a third path must lock, and only one path may pass tier 2
C.newGame(0, 'sandbox'); const def = C.TOWERS.find(t => t.schema); if (def) { C.G.cash = 1e9; const t = C.place(def, 640, 60) || C.place(def, 60, 60) || C.place(def, 1220, 660); if (t) { C.upgrade(t, 0); C.upgrade(t, 1); const lock = C.upgradeInfo(t, 2).state === 'locked'; for (let i = 0; i < 4; i++) C.upgrade(t, 0); C.upgrade(t, 1); const cap = C.upgradeInfo(t, 1).state === 'locked' && t.tiers[1] === 2; console.log((lock && cap ? 'ok  ' : 'FAIL') + ' 5-2-0 lock'); if (!(lock && cap)) bad++; } }
process.exit(bad ? 1 : 0);
