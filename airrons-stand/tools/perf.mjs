// Headless Chrome perf check at a heavy late round.
//   node tools/perf.mjs [--diff hard] [--round 63] [--plan /tmp/best-hard.json] [--w 1280 --h 720]
// Builds the plan in the real game (placement by track coverage), jumps to the round before, runs the round with the real
// render loop and reports frame times (rAF gaps), the share of frames over 33 ms, and the peak enemy, projectile and effect counts.
import { chromium } from 'playwright-core';
import { createServer } from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => { if (v.startsWith('--')) a.push([v.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]); return a; }, []));
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const diff = args.diff || 'hard', round = +(args.round || 63), plan = JSON.parse(fs.readFileSync(args.plan || '/tmp/best-hard.json', 'utf8'));
const srv = createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { const x = path.extname(f); s.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.mp3': 'audio/mpeg' }[x] || 'application/octet-stream' }); s.end(d); } }); }).listen(0);
await new Promise(r => srv.on('listening', r)); const port = srv.address().port;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: +(args.w || 1280), height: +(args.h || 720) } });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await p.goto('http://127.0.0.1:' + port + '/airrons-stand/index.html'); await p.waitForFunction(() => window.__pf, null, { timeout: 15000 });
const res = await p.evaluate(async ({ diff, round, plan }) => {
  const pf = window.__pf, mi = { easy: 0, medium: 1, hard: 2 }[diff];
  pf.startGame(mi, diff); const G = pf.G; G.cash = 1e9; G.auto = false;
  const defOf = id => pf.TOWERS.find(t => t.id === id) || pf.HEROES.find(h => h.id === id);
  const spots = (def, range) => { const pts = []; G.map.built.forEach((pa, pi) => { for (let d = 0; d < 1e5; d += 14) { const q = pf.posAt(pa, d); if (!q || d > (pa.length || 1e9)) break; pts.push([q[0], q[1], pi]); } });
    const cov = new Array(G.map.built.length).fill(0); for (const t of G.towers) for (const q of pts) if (Math.hypot(q[0] - t.x, q[1] - t.y) < 150) cov[q[2]]++;
    const out = []; for (let x = 30; x < 1250; x += 22) for (let y = 30; y < 690; y += 22) { if (!pf.canPlace(def, x, y)) continue; let s = 0; for (const q of pts) if (Math.hypot(q[0] - x, q[1] - y) < range) s += 1 / (1 + cov[q[2]] / 40); if (s > 0) out.push([x, y, s]); } return out.sort((a, b) => b[2] - a[2]); };
  const byName = {}; const placed = [];
  for (const e of plan) { let t = e.up ? byName[e.up] : null; const def = defOf(e.id); if (!def) continue;
    if (!t) { const sp = spots(def, def.base.range || 150); if (!sp.length) continue; t = pf.place(def, sp[0][0], sp[0][1]); if (!t) continue; if (e.as) byName[e.as] = t; placed.push(t); }
    for (const pth of [0, 1, 2]) while (t.tiers[pth] < e.tiers[pth]) { const inf = pf.upgradeInfo(t, pth); if (inf.state === 'locked' || inf.state === 'max') break; pf.upgrade(t, pth); } }
  G.round = round - 1; G.cash = 1e9; G.running = false;
  const frames = []; let last = performance.now(), peak = { bloons: 0, projs: 0, fx: 0 }, go = true;
  const tick = now => { frames.push(now - last); last = now; peak.bloons = Math.max(peak.bloons, G.bloons.length); peak.projs = Math.max(peak.projs, (G.projs || G.proj || []).length); peak.fx = Math.max(peak.fx, G.fx.length); if (go) requestAnimationFrame(tick); };
  requestAnimationFrame(tick); pf.startRound();
  const t0 = performance.now();
  while (G.running && !G.over && performance.now() - t0 < 150000) await new Promise(r => setTimeout(r, 250));
  go = false; frames.shift();
  const s = frames.slice().sort((a, b) => a - b), q = f => s[Math.floor(s.length * f)] || 0;
  return { towers: G.towers.length, frames: s.length, medianMs: +q(0.5).toFixed(1), p95Ms: +q(0.95).toFixed(1), p99Ms: +q(0.99).toFixed(1), maxMs: +s[s.length - 1].toFixed(1), over33: +(100 * s.filter(x => x > 33.4).length / s.length).toFixed(1), peak, over: G.over, round: G.round, secs: +((performance.now() - t0) / 1000).toFixed(1) };
}, { diff, round, plan });
console.log(JSON.stringify(res)); console.log(errs.slice(0, 6).join('\n') || 'no page errors');
await b.close(); srv.close();
