// Headless entry for the simulation harness: the real game logic, no rendering, no audio.
export * from '../../js/engine.js';
export { MAPS, posAt } from '../../js/maps.js';
export { TOWERS, HEROES } from '../../js/towers.js';
export { BT, rbe, KEY2CODE } from '../../js/bloons.js';
export { roundSpec, roundCount } from '../../js/rounds.js';
export { PLAY_MAPS } from '../../js/playmaps.js';
export * as REG from '../../src/core/registry.js';
