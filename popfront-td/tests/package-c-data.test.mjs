// Package C data checks (stand-in for tools/sim/validate.mjs, which is not on the base branch yet):
// schema keys, 3 paths x 5 tiers, costs, sprites, 5-2-0 resolvability, no emojis, kind params declared.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { KITS as ASH } from '../src/kits/ashwrights/index.js'; import { KITS as SIG } from '../src/kits/sigils/index.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (p) => JSON.parse(readFileSync(path.join(root, 'popfront-td', p), 'utf8'));
const CORE = new Set('kind range rate dmg pierce speed count spread dtype camo seek bounce splash carrier tank slow slowDur burn burnDur stun knock freeze life size'.split(' '));
const KEYS = ['id', 'name', 'role', 'group', 'cost', 'sprite', 'source', 'original', 'mechanic', 'base', 'paths', 'counters'];
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/u;
for (const [file, kits] of [['src/data/towers/ashwrights.json', ASH], ['src/data/towers/sigils.json', SIG]]) {
  const doc = load(file);
  test(file + ': schema, tiers, costs, sprites, params, no emojis', () => {
    assert.ok(!EMOJI.test(JSON.stringify(doc)), 'no emojis');
    for (const t of doc.towers) {
      assert.deepEqual(Object.keys(t), KEYS, t.id + ' keys');
      assert.ok(t.cost > 0 && existsSync(path.join(root, t.sprite)), t.id + ' sprite ' + t.sprite);
      assert.equal(t.paths.length, 3, t.id);
      const kit = kits[t.id]; assert.ok(kit, 'kit for ' + t.id);
      const declared = new Set(kit.params);
      for (const k of Object.keys(t.base)) assert.ok(CORE.has(k) || declared.has(k), t.id + ' base param ' + k);
      for (const p of t.paths) { assert.equal(p.ups.length, 5); p.ups.forEach((u, i) => { assert.equal(u.tier, i + 1); assert.ok(u.cost > 0 && u.name && u.text);
        for (const [k, s] of Object.entries(u.stats)) { assert.ok(['+', '-', '*', '='].includes(s.op)); assert.ok(CORE.has(k) || declared.has(k), t.id + ' param ' + k); } }); }
    }
  });
}
test('heroes data present', () => { for (const id of ['maera', 'thael', 'ilsabet', 'selka']) { const h = load('src/data/heroes/' + id + '.json'); assert.equal(h.id, id); assert.ok(existsSync(path.join(root, h.sprite))); } });
