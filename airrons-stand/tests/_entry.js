// Bundled by tests/_load.mjs (esbuild, like tools/sim): the real registry, which auto-loads every kit, plus
// the Package C hero kits (heroes are not in the tower JSON files yet) and a few pure helpers for assertions.
export * as REG from '../src/core/registry.js';
import '../src/kits/heroes/maera.js'; import '../src/kits/heroes/thael.js'; import '../src/kits/heroes/ilsabet.js'; import '../src/kits/heroes/selka.js';
export { rampBonus } from '../src/kits/ashwrights/taren.js';
export { distDamage } from '../src/kits/wardens/ruen.js';
export { attackInterval } from '../src/kits/heroes/thael.js';
export { rangeBuff } from '../src/kits/heroes/selka.js';
export { levelUps } from '../src/kits/heroes/maera.js';
