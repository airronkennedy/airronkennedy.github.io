import { chromium } from 'playwright-core';
import { createServer } from 'http'; import fs from 'fs'; import path from 'path';
const root = '/workspace/stand-wt';
const srv = createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { const x = path.extname(f); s.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.mp3': 'audio/mpeg' }[x] || 'application/octet-stream' }); s.end(d); } }); }).listen(0);
await new Promise(r => srv.on('listening', r)); const port = srv.address().port;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const p = await ctx.newPage(); const errs = [];
p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url().replace(/.*airrons-stand/, '')); });
p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await p.goto('http://127.0.0.1:' + port + '/airrons-stand/index.html'); await p.waitForFunction(() => window.__pf, null, { timeout: 15000 });
const res = await p.evaluate(async () => {
  const out = {}; const pf = window.__pf;
  for (const [mi, d] of [[0, 'easy'], [1, 'medium'], [2, 'hard']]) { try { pf.startGame(mi, d); out['map' + mi] = 'started'; } catch (e) { out['map' + mi] = 'ERR ' + e.message; } }
  return out;
});
console.log(JSON.stringify(res), Object.keys(await p.evaluate(() => Object.keys(window.__pf))).length);
// first-visit tip vs Place button on phone landscape
await p.evaluate(() => { localStorage.removeItem('pf-qtip'); window.__pf.startGame(0, 'easy'); });
await p.waitForTimeout(600);
console.log(await p.evaluate(() => ({ qtip: !!document.querySelector('#qtip'), keys: Object.keys(window.__pf).join(',').slice(0, 300) })));
const pl = await p.evaluate(async () => { const pf = window.__pf; const T = pf.TOWERS || []; const ids = ['ismer','nessa','adeyo','vessa','wenna','iskera','liris','wess']; const out = {}; pf.G.cash = 1e7; let x = 100;
  for (const id of ids) { const def = (pf.TOWERS || []).find(t => t.id === id); if (!def) { out[id] = 'nodef'; continue; } let t = null; for (let yy = 60; yy < 660 && !t; yy += 30) for (let xx = 60; xx < 1200 && !t; xx += 40) if (pf.canPlace(def, xx, yy)) t = pf.place ? pf.place(def, xx, yy) : null; out[id] = t ? 'placed' : 'noplace'; }
  return out; });
console.log(JSON.stringify(pl));
await p.screenshot({ path: '/workspace/td-shots/stand-smoke.png' });
console.log(errs.slice(0, 8).join('\n') || 'no page errors');
await b.close(); srv.close();
