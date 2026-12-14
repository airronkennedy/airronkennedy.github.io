// Final sim table: named plans and greedy random builds, one difficulty per process.
//   node tools/sim/final.mjs --diff hard [--plans smart,casual] [--seeds 12] [--only plans|greedy]
// Prints one JSON object. Run the three difficulties in parallel and merge with tools/sim/table.mjs.
import { loadCore, playGame, seed } from './lib.mjs';
import { PLANS } from './plans.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => { if (v.startsWith('--')) a.push([v.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]); return a; }, []));
const C = await loadCore();
const diff = args.diff, schemaIds = C.TOWERS.filter(t => t.schema).map(t => t.id);
const known = id => schemaIds.includes(id) || C.HEROES.some(h => h.id === id);
const res = { diff, plans: {}, greedy: [] };
const brief = r => ({ won: r.won, lives: r.lives, startLives: C.G.startLives, lostAt: r.won ? null : r.roundsCleared + 1, leaks: r.log.filter(l => l.leaked > 0).map(l => [l.round, l.leaked]) });
if (args.only !== 'greedy') for (const name of String(args.plans || Object.keys(PLANS[diff]).join(',')).split(',')) {
  const plan = PLANS[diff][name].filter(p => known(p.id)); const seedN = +(args.seed || 1);
  const r = playGame(C, { diff, plan, seedN }); res.plans[name] = brief(r);
}
if (args.only !== 'plans') {
  const n = +(args.seeds || 12);
  for (let s = 1; s <= n; s++) {
    seed(s * 7919); const plan = [];
    for (let i = 0; i < 18; i++) { const id = schemaIds[Math.floor(Math.random() * schemaIds.length)], main = Math.floor(Math.random() * 3), sec = (main + 1 + Math.floor(Math.random() * 2)) % 3; const tiers = [0, 0, 0]; tiers[main] = i < 6 ? 3 : i < 12 ? 4 : 5; tiers[sec] = 2; plan.push({ id, tiers }); }
    const r = playGame(C, { diff, plan, seedN: s, spend: 'cheapest' }); res.greedy.push({ seed: s, won: r.won, lives: r.lives, lostAt: r.won ? null : r.roundsCleared + 1 });
  }
}
console.log(JSON.stringify(res));
