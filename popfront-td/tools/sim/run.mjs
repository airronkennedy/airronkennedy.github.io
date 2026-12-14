// Headless simulation runner.
//   node tools/sim/run.mjs                       all three maps with the default build plans, plus greedy bots
//   node tools/sim/run.mjs --diff hard --plan '[{"id":"nessa","tiers":[0,2,5]}]'
//   node tools/sim/run.mjs --greedy --towers ismer,nessa,wess --seeds 20
// Works over every tower in the registry (src/data/towers/*.json), so other packages' towers join in once merged.
// Writes tools/sim/out/report.json and report.md: leaks per round, money curve, DPS per tower and path, and the
// counters each round needs.
import fs from 'fs';
import path from 'path';
import { loadCore, playGame, summarize, OUT, seed, spots, mapIdx, DIFF_MAP, roundProps } from './lib.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => { if (v.startsWith('--')) a.push([v.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]); return a; }, []));
const C = await loadCore();
const schemaIds = C.TOWERS.filter(t => t.schema).map(t => t.id);
// Default plans: answers for every property using whatever towers are registered (Airron Bot's 8 to start).
const PLANS = {
  // Full-roster builds a sensible player might make (heroes first, then a cheap opener, answers in time for the
  // round 25 Choir Husks, the round 40 engines and the late Gloamwing and Warlord waves).
  easy: [{ id: 'kaed', tiers: [0, 3, 2] }, { id: 'nessa', tiers: [0, 2, 3] }, { id: 'corvin', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [3, 0, 2] }, { id: 'liris', tiers: [3, 2, 0] }, { id: 'orlan', tiers: [0, 2, 3] }, { id: 'wess', tiers: [4, 0, 2] }],
  medium: [{ id: 'kaed', tiers: [0, 3, 2] }, { id: 'nessa', tiers: [0, 2, 3] }, { id: 'selka', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [3, 0, 2] }, { id: 'syla', tiers: [0, 4, 2] }, { id: 'iskera', tiers: [2, 0, 3] }, { id: 'rhedan', tiers: [4, 2, 0] }, { id: 'wess', tiers: [4, 0, 2] }, { id: 'joryn', tiers: [0, 2, 4] }, { id: 'adeyo', tiers: [2, 4, 0] }, { id: 'orrin', tiers: [5, 2, 0] }],
  hard: [{ id: 'kaed', tiers: [0, 3, 2] }, { id: 'nessa', tiers: [0, 2, 3] }, { id: 'edran', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [3, 0, 2] }, { id: 'syla', tiers: [0, 4, 2] }, { id: 'wenna', tiers: [0, 3, 2] }, { id: 'rhedan', tiers: [4, 2, 0] }, { id: 'wess', tiers: [4, 0, 2] }, { id: 'drosk', tiers: [0, 2, 4] }, { id: 'adeyo', tiers: [2, 4, 0] }, { id: 'syla', tiers: [0, 5, 2] }, { id: 'ondra', tiers: [5, 0, 2] }, { id: 'wess', tiers: [5, 0, 2] }, { id: 'orrin', tiers: [5, 2, 0] }, { id: 'joryn', tiers: [0, 2, 5] }, { id: 'idra', tiers: [0, 2, 5] }, { id: 'adeyo', tiers: [2, 5, 0] }],
};
function greedy({ diff, ids, seedN, maxRound }) {
  // Build a randomized plan from the pool: each tower gets a main path to tier 3-5 and a second path to 0-2.
  seed(seedN * 7919);
  const plan = [];
  for (let i = 0; i < 18; i++) {
    const id = ids[Math.floor(Math.random() * ids.length)], main = Math.floor(Math.random() * 3), sec = (main + 1 + Math.floor(Math.random() * 2)) % 3;
    const tiers = [0, 0, 0]; tiers[main] = i < 6 ? 3 : i < 12 ? 4 : 5; tiers[sec] = 2; plan.push({ id, tiers });
  }
  return playGame(C, { diff, plan, seedN, maxRound, spend: 'cheapest' });
}
const report = { when: new Date().toISOString(), towers: schemaIds, games: [], greedy: {} };
const diffs = args.diff ? [args.diff] : ['easy', 'medium', 'hard'];
for (const diff of diffs) {
  const plan = args.plan ? JSON.parse(args.plan) : PLANS[diff].filter(p => schemaIds.includes(p.id) || C.HEROES.some(h => h.id === p.id));
  if (!args.greedy) {
    const res = playGame(C, { diff, plan, map: args.map, seedN: +(args.seed || 1), maxRound: args.rounds ? +args.rounds : undefined });
    console.log(summarize(res));
    report.games.push({ diff, plan, ...res });
  }
  if (args.greedy || !args.plan) {
    const ids = args.towers ? String(args.towers).split(',') : schemaIds, n = +(args.seeds || 12); let wins = 0; const cleared = [];
    for (let s = 1; s <= n; s++) { const r = greedy({ diff, ids, seedN: s }); if (r.won) wins++; cleared.push(r.roundsCleared); }
    report.greedy[diff] = { seeds: n, wins, winRate: +(wins / n).toFixed(2), medianCleared: cleared.sort((a, b) => a - b)[Math.floor(n / 2)], cleared };
    console.log('greedy ' + diff + ': ' + wins + '/' + n + ' wins, median round reached ' + report.greedy[diff].medianCleared);
  }
}
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
let md = '# Airron\'s Stand sim report\n\nTowers in registry: ' + schemaIds.join(', ') + '\n\n';
for (const g of report.games) {
  md += '## ' + g.diff + ' (' + g.map + '): ' + (g.won ? 'win' : 'loss at round ' + (g.roundsCleared + 1)) + ', lives left ' + g.lives + '\n\n| Round | Leaked | Lives | Cash start | Earned | Value on map | Secs | Counters needed | Top damage |\n|---|---|---|---|---|---|---|---|---|\n';
  for (const l of g.log) { const top = l.towers.slice().sort((a, b) => b.dmg - a.dmg).slice(0, 2).map(t => t.id + ' ' + t.tiers + ' ' + Math.round(t.dmg / Math.max(1, l.secs)) + '/s').join(', '); md += '| ' + [l.round, l.leaked, l.lives, l.cashStart, l.earned, l.value, l.secs, l.props.join(' '), top].join(' | ') + ' |\n'; }
  md += '\n';
}
for (const [d, gr] of Object.entries(report.greedy)) md += '- Greedy bots on ' + d + ': ' + gr.wins + '/' + gr.seeds + ' wins, median round reached ' + gr.medianCleared + '\n';
fs.writeFileSync(path.join(OUT, 'report.md'), md);
console.log('wrote ' + path.relative(process.cwd(), path.join(OUT, 'report.md')));
