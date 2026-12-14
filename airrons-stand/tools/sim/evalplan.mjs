// node tools/sim/evalplan.mjs --diff hard --plan '<json>' [--seed 1]   prints { won, lives, cleared } as JSON
import { loadCore, playGame } from './lib.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => { if (v.startsWith('--')) a.push([v.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]); return a; }, []));
const C = await loadCore();
const known = id => C.TOWERS.some(t => t.id === id) || C.HEROES.some(h => h.id === id);
const r = playGame(C, { diff: args.diff, plan: JSON.parse(args.plan).filter(p => known(p.id)), seedN: +(args.seed || 1) });
console.log(JSON.stringify({ won: r.won, lives: r.lives, cleared: r.roundsCleared, leaks: r.log.filter(l => l.leaked > 0).map(l => [l.round, l.leaked]) }));
