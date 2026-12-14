// Dev gallery for Package C. Bundle first: npx esbuild tests/gallery-c.js --bundle --format=esm --outfile=tools/sim/out/gallery-c.js
// runs the real kits against a mock ctx and draws every look.
// Not linked from the game. Rows: T0, T3 and T5 (5-2-0) per keeper, heroes at Lv1/Lv3/Lv20, then enemy art.
import { makeCtx } from './_mockctx.mjs';
import { KINDS, applyOps } from '../src/core/registry.js';
import '../src/kits/heroes/maera.js'; import '../src/kits/heroes/thael.js'; import '../src/kits/heroes/ilsabet.js'; import '../src/kits/heroes/selka.js';
const statsFor = (def, tiers) => { const s = Object.assign({}, def.base); def.paths.forEach((p, i) => p.ups.slice(0, tiers[i]).forEach(u => applyOps(s, u.stats))); return s; };
const ASHW = ['pell', 'tovik', 'orlan', 'twen', 'joryn', 'talvek', 'taren', 'grieve', 'ylaen'], HER = KINDS;
import { draw as drawAsh } from '../src/render/kits/ashwrights.js';
import { draw as drawSig } from '../src/render/kits/sigils.js';
import { draw as drawHero } from '../src/render/kits/heroes-c.js';
import { setArtBase } from '../src/render/kits/_common.js';
import { drawEnemy, setRoot, preload } from '../src/render/enemies/index.js';
setArtBase('../'); setRoot('../../'); preload();
const g = document.getElementById('c').getContext('2d');
const [ashDoc, sigDoc] = await Promise.all(['../src/data/towers/ashwrights.json', '../src/data/towers/sigils.json'].map(u => fetch(new URL(u, location.href.replace(/tools\/sim\/out\/.*$/, 'tests/'))).then(r => r.json())));
const defs = [...ashDoc.towers, ...sigDoc.towers]; const kits = KINDS;
const tiles = [], W = 1280 / 17;
defs.forEach((d, i) => { const p = i % 3; [[0, 0, 0], null, null].forEach((_, row) => {
  const tiers = [0, 0, 0]; if (row === 1) tiers[p] = 3; if (row === 2) { tiers[p] = 5; tiers[(p + 1) % 3] = 2; }
  const stats = statsFor(d, tiers); if (d.id === 'ylaen') stats.range = 30; else stats.range = Math.min(stats.range || 60, 60);
  const x = W * i + W / 2, y = 108 + row * 112, enemies = [0, 1, 2].map(k => ({ x: x - 22 + k * 22, y: y + 18, hp: 1e9, speed: 1 + k, d: k, veiled: false }));
  const t = { id: i * 3 + row + 1, x, y, kitId: d.id, kit: kits[d.id], stats, eff: stats, tiers, size: 46, angle: 0 }; const ctx = makeCtx(enemies, []);
  t.kit.init(t, ctx); if (d.id === 'twen' && t.kit.onRoundStart) t.kit.onRoundStart(t, ctx); tiles.push({ t, ctx, draw: ASHW.includes(d.id) ? drawAsh : drawSig, label: row === 0 ? d.name.split(' ')[0] : '' }); }); });
['maera', 'thael', 'ilsabet', 'selka'].forEach((id, i) => [1, 3, 20].forEach((lv, row) => {
  const x = W * (13 + i) + W / 2, y = 108 + row * 112, t = { id: 100 + i * 3 + row, x, y, kitId: id, kit: HER[id], stats: { range: 60, rate: 1.2, dmg: 1 }, eff: { range: 60, rate: 1.2, dmg: 1 }, level: lv, size: 46 };
  const ctx = makeCtx([{ x: x + 10, y: y + 16, hp: 1e9, d: 1 }], []); t.kit.init(t, ctx); tiles.push({ t, ctx, draw: drawHero, label: row === 0 ? id[0].toUpperCase() + id.slice(1) : '' }); }));
const EN = [['gn'], ['mi'], ['as', { rekindling: true }], ['mo', { veiled: true }], ['cm'], ['pp'], ['rh'], ['ch'], ['gl', { plated: true }], ['ab'], ['tc'], ['kb', { hp: 1, maxHp: 2, plated: true }],
  ['re', { hp: 1, maxHp: 1 }], ['re', { hp: 0.1, maxHp: 1 }], ['cc', { hp: 0.4, maxHp: 1 }], ['gw', { hp: 1, maxHp: 1, veiled: true }], ['gw', { hp: 0.1, maxHp: 1 }], ['aw', { hp: 0.6, maxHp: 1, plated: true }],
  ['mc', { hp: 0.2, maxHp: 1 }], ['dc', { hp: 1, maxHp: 1 }], ['dc', { hp: 0.2, maxHp: 1 }], ['ur', { hp: 1, maxHp: 1 }], ['ur', { hp: 0.5, maxHp: 1 }], ['ur', { hp: 0.1, maxHp: 1 }]];
let T = 0, last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  g.fillStyle = '#1d1a16'; g.fillRect(0, 0, 1280, 720); const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, 'rgba(60,70,50,0.35)'); gr.addColorStop(1, 'rgba(20,16,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1280, 720);
  g.fillStyle = '#e8dcc8'; g.font = '600 15px Georgia, serif'; g.fillText("Airron's Stand: Ashwrights, Sigils and heroes (T0 / T3 / T5 at 5-2-0; heroes Lv1 / Lv3 / Lv20)", 12, 22);
  g.font = '11px sans-serif'; g.fillStyle = 'rgba(232,220,200,0.55)'; ['T0', 'T3', 'T5'].forEach((s, r) => g.fillText(s, 4, 112 + r * 112));
  for (const tl of tiles) { tl.t.kit.update(tl.t, dt, tl.ctx); tl.draw(tl.t, g); if (tl.label) { g.fillStyle = '#e8dcc8'; g.textAlign = 'center'; g.fillText(tl.label, tl.t.x, 48); g.textAlign = 'left'; } }
  g.strokeStyle = 'rgba(232,220,200,0.15)'; g.beginPath(); g.moveTo(0, 400); g.lineTo(1280, 400); g.stroke();
  g.fillStyle = '#e8dcc8'; g.font = '600 15px Georgia, serif'; g.fillText('Enemies: Veiled, Rekindling and Plated overlays; carrier damage states; boss phases', 12, 422);
  EN.forEach(([code, o], i) => { const row = i < 12 ? 0 : 1, col = row ? i - 12 : i, x = 60 + col * 100, y = row ? 708 : 540; const e = Object.assign({ type: code, id: i }, o || {});
    drawEnemy(g, e, x, y, { T, scale: row ? 0.6 : 1.5 }); });
  requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__galleryReady = true;
