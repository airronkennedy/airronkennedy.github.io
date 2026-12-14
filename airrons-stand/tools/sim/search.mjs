// Hill-climb a build plan against the sim, to find what a strong player could do on a map.
//   node tools/sim/search.mjs --diff hard --from hC --gens 20 [--par 7] [--out /tmp/best.json]
// Score: a win counts 1000 + lives left; a loss counts rounds cleared. Mutations: tier up or down, swap, insert, remove.
import { execFile } from 'child_process';
import fs from 'fs';
import { PLANS } from './plans.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => { if (v.startsWith('--')) a.push([v.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]); return a; }, []));
const diff = args.diff, par = +(args.par || 7), gens = +(args.gens || 15);
const POOL = String(args.pool || 'kaed,kerrig,nessa,pell,orlan,joryn,ylaen,iskera,liris,wess,ondra,syla,orrin,rhedan,drosk,sael,osha,miren,idra,ismer,vessa,bramwell,caldric,vellin,halvard,brae,wenna,adeyo').split(',');
let best = args.fromfile ? JSON.parse(fs.readFileSync(args.fromfile, 'utf8')) : JSON.parse(JSON.stringify(PLANS[diff][args.from])); let n = 0;
const clone = p => JSON.parse(JSON.stringify(p));
const fixTiers = t => { t = t.map(v => Math.max(0, Math.min(5, v))); const idx = [0, 1, 2].sort((a, b) => t[b] - t[a]); if (t[idx[1]] > 2) t[idx[1]] = 2; t[idx[2]] = 0; return t; };
const refs = p => new Set(p.filter(e => e.up).map(e => e.up));
function valid(p) { const seen = new Set(); for (const e of p) { if (e.up && !seen.has(e.up)) return false; if (e.as) seen.add(e.as); } return true; }
function mutate(p) {
  p = clone(p); const k = 1 + Math.floor(Math.random() * 3);
  for (let m = 0; m < k; m++) {
    const r = Math.random(), i = Math.floor(Math.random() * p.length);
    if (r < 0.4) { const e = p[i], j = Math.floor(Math.random() * 3); e.tiers[j] += Math.random() < 0.5 ? 1 : -1; e.tiers = fixTiers(e.tiers); }
    else if (r < 0.6 && i + 1 < p.length) { const t = p[i]; p[i] = p[i + 1]; p[i + 1] = t; }
    else if (r < 0.8) { const id = POOL[Math.floor(Math.random() * POOL.length)], main = Math.floor(Math.random() * 3); const tiers = [0, 0, 0]; tiers[main] = 2 + Math.floor(Math.random() * 3); tiers[(main + 1) % 3] = Math.floor(Math.random() * 3); p.splice(i, 0, { id, tiers: fixTiers(tiers), as: 'n' + (n++) }); }
    else if (p.length > 6 && !(p[i].as && refs(p).has(p[i].as)) && !p[i].up) p.splice(i, 1);
    else if (p[i].up) { p[i].tiers = fixTiers(p[i].tiers.map((v, j) => v + (Math.random() < 0.3 ? 1 : 0))); }
  }
  return valid(p) ? p : null;
}
const evalPlan = p => new Promise(res => execFile('node', ['tools/sim/evalplan.mjs', '--diff', diff, '--plan', JSON.stringify(p)], { maxBuffer: 1e7 }, (e, out) => { try { const r = JSON.parse(out.trim().split('\n').pop()); res({ ...r, score: r.won ? 1000 + r.lives : r.cleared + r.lives / 1000 }); } catch (x) { res({ score: -1 }); } }));
let bestR = await evalPlan(best); console.log('start', JSON.stringify(bestR));
for (let g = 0; g < gens; g++) {
  const cands = []; while (cands.length < par) { const m = mutate(best); if (m) cands.push(m); }
  const rs = await Promise.all(cands.map(evalPlan));
  let bi = -1; rs.forEach((r, i) => { if (r.score > bestR.score && (bi < 0 || r.score > rs[bi].score)) bi = i; });
  if (bi >= 0) { best = cands[bi]; bestR = rs[bi]; fs.writeFileSync(args.out || '/tmp/best-' + diff + '.json', JSON.stringify(best, null, 1)); }
  console.log('gen', g, 'best', JSON.stringify({ won: bestR.won, lives: bestR.lives, cleared: bestR.cleared, score: +bestR.score.toFixed(3) }), 'improved', bi >= 0);
}
console.log(JSON.stringify(best));
