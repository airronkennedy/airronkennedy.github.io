// Named build plans for the sim. A plan is a list of purchases made in order. An entry places a new tower
// ({ id, tiers, as }) or, with up: '<as name>', raises an earlier tower's targets so upgrades can be staged.
// smart = a player who knows the counters and stages upgrades; casual = fewer towers, slower upgrades, no late
// counters for the odd enemy; both are sensible, neither is perfect.
// found by tools/sim/search.mjs (hill-climb from a hand plan); the hand-made opener is kept below for reference
const OPEN_H = [
  { id: 'kaed', tiers: [0, 1, 0], as: 'k' }, { id: 'nessa', tiers: [0, 0, 2], as: 'n' }, { id: 'edran', tiers: [0, 0, 0] },
  { id: 'kaed', up: 'k', tiers: [0, 3, 2] }, { id: 'nessa', up: 'n', tiers: [0, 2, 3] },
  { id: 'ondra', tiers: [2, 0, 0], as: 'o' }, { id: 'syla', tiers: [0, 2, 0], as: 's' }, { id: 'ondra', up: 'o', tiers: [3, 0, 2] }, { id: 'syla', up: 's', tiers: [0, 4, 2] },
];
export const PLANS = {
  easy: {
    smart: [{ id: 'kaed', tiers: [0, 3, 2] }, { id: 'nessa', tiers: [0, 2, 3] }, { id: 'corvin', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [3, 0, 2] }, { id: 'liris', tiers: [3, 2, 0] }, { id: 'orlan', tiers: [0, 2, 3] }, { id: 'wess', tiers: [4, 0, 2] }],
    casual: [{ id: 'kaed', tiers: [0, 2, 2] }, { id: 'nessa', tiers: [0, 2, 2] }, { id: 'corvin', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [2, 0, 2] }, { id: 'wess', tiers: [3, 0, 0] }, { id: 'iskera', tiers: [2, 2, 0] }],
    newbie: [{ id: 'kaed', tiers: [0, 2, 0] }, { id: 'nessa', tiers: [0, 2, 1] }, { id: 'ondra', tiers: [2, 0, 1] }, { id: 'wess', tiers: [2, 0, 0] }, { id: 'iskera', tiers: [1, 1, 0] }, { id: 'corvin', tiers: [0, 0, 0] }],
    lean: [{ id: 'kaed', tiers: [0, 2, 0] }, { id: 'nessa', tiers: [0, 2, 2] }, { id: 'corvin', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [3, 0, 1] }, { id: 'wess', tiers: [3, 0, 0] }],
  },
  medium: {
    smart: [{ id: 'kaed', tiers: [0, 3, 2] }, { id: 'nessa', tiers: [0, 2, 3] }, { id: 'selka', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [3, 0, 2] }, { id: 'syla', tiers: [0, 4, 2] }, { id: 'iskera', tiers: [2, 0, 3] }, { id: 'rhedan', tiers: [4, 2, 0] }, { id: 'wess', tiers: [4, 0, 2] }, { id: 'joryn', tiers: [0, 2, 4] }, { id: 'adeyo', tiers: [2, 4, 0] }, { id: 'orrin', tiers: [5, 2, 0] }],
    casual: [{ id: 'kaed', tiers: [0, 2, 2] }, { id: 'nessa', tiers: [0, 2, 2] }, { id: 'selka', tiers: [0, 0, 0] }, { id: 'ondra', tiers: [3, 0, 2] }, { id: 'syla', tiers: [0, 3, 0] }, { id: 'wess', tiers: [3, 0, 2] }, { id: 'rhedan', tiers: [3, 2, 0] }, { id: 'iskera', tiers: [2, 2, 0] }, { id: 'joryn', tiers: [0, 2, 3] }],
  },
  hard: {
    smart: [{"id": "kaed", "tiers": [0, 1, 0], "as": "k"}, {"id": "nessa", "tiers": [0, 0, 2], "as": "n"}, {"id": "vellin", "tiers": [3, 1, 0], "as": "n7"}, {"id": "edran", "tiers": [0, 0, 0]}, {"id": "kaed", "up": "k", "tiers": [0, 3, 2]}, {"id": "nessa", "up": "n", "tiers": [0, 2, 3]}, {"id": "liris", "tiers": [0, 0, 2], "as": "n4"}, {"id": "ondra", "tiers": [2, 0, 0], "as": "o"}, {"id": "syla", "tiers": [0, 2, 0], "as": "s"}, {"id": "ondra", "up": "o", "tiers": [3, 0, 2]}, {"id": "syla", "up": "s", "tiers": [0, 4, 2]}, {"id": "adeyo", "tiers": [4, 2, 0], "as": "n2"}, {"id": "wenna", "tiers": [0, 3, 2], "as": "wn"}, {"id": "rhedan", "tiers": [4, 2, 0]}, {"id": "wess", "tiers": [4, 0, 2], "as": "w"}, {"id": "drosk", "tiers": [0, 2, 4], "as": "d"}, {"id": "brae", "tiers": [2, 0, 4], "as": "n6"}, {"id": "orrin", "tiers": [4, 2, 0], "as": "r"}, {"id": "nessa", "up": "n", "tiers": [0, 2, 5]}, {"id": "ondra", "up": "o", "tiers": [5, 0, 2]}, {"id": "wenna", "up": "wn", "tiers": [0, 5, 2]}],
  },
};
