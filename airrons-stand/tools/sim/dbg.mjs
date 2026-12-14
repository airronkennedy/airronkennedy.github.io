// Per-round log for one plan: node tools/sim/dbg.mjs --diff hard --plan smart [--from 50]
import { loadCore, playGame } from './lib.mjs';
import { PLANS } from './plans.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => { if (v.startsWith('--')) a.push([v.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]); return a; }, []));
const C = await loadCore();
const known = id => C.TOWERS.some(t => t.id === id) || C.HEROES.some(h => h.id === id);
const r = playGame(C, { diff: args.diff, plan: (args.file ? JSON.parse((await import('fs')).readFileSync(args.file, 'utf8')) : PLANS[args.diff][args.plan || 'smart']).filter(p => known(p.id)), seedN: +(args.seed || 1) });
console.log(r.won ? 'WIN' : 'LOSS', r.lives);
for (const l of r.log) if (l.round >= +(args.from || 0)) console.log([l.round, 'leak', l.leaked, 'lives', l.lives, 'cash', l.cashStart, 'earn', l.earned, 'val', l.value, 'secs', l.secs, l.props.join(','), '[wait ' + l.waitFor + ']'].join(' '), '|', l.towers.slice().sort((a, b) => b.dmg - a.dmg).slice(0, 3).map(t => t.id + t.tiers + ':' + Math.round(t.dmg / Math.max(1, l.secs))).join(' '));
