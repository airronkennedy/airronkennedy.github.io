// Hand-authored rounds 1-80. Group syntax: "count type spacing start", type code + mods (~ camo, + regrow, # fortified).
const T = { r: 'red', b: 'blue', g: 'green', y: 'yellow', p: 'pink', k: 'black', w: 'white', u: 'purple', l: 'lead', z: 'zebra', n: 'rainbow', c: 'ceramic', M: 'moab', B: 'bfb', Z: 'zomg', D: 'ddt', X: 'bad' };
const R = [
 '20 r .9 0',
 '35 r .6 0',
 '25 r .6 0|5 b .8 6',
 '35 r .5 0|18 b .6 4',
 '5 r .8 0|27 b .5 2',
 '15 r .5 0|15 b .5 3|4 g .9 8',
 '20 r .4 0|25 b .4 3|5 g .8 10',
 '10 r .4 0|20 b .4 2|14 g .5 7',
 '30 g .4 0',
 '102 b .18 0',
 '10 r .5 0|20 b .4 1|12 g .5 4|3 y 1 9',
 '15 b .4 0|10 g .5 3|5 y .8 6',
 '50 b .3 0|23 g .35 5',
 '49 r .25 0|15 b .3 4|10 g .4 7|9 y .5 10',
 '20 r .3 0|15 g .4 3|12 y .45 7|5 p .6 11',
 '20 g .3 0|8 y .4 5',
 '12 y+ .5 0',
 '80 g .22 0',
 '10 g .4 0|4 y .5 4|5 y+ .6 7|7 p .5 10',
 '6 k .7 0',
 '14 y .4 0|8 p .4 4',
 '16 w .6 0',
 '7 k .6 0|7 w .6 4',
 '1 g~ 1 0|20 b .4 1',
 '10 u .6 0|31 y+ .3 3',
 '23 p .35 0|4 z 1 6',
 '100 r .1 0|60 b .12 3|45 g .15 6|45 y .15 9',
 '6 l 1.2 0',
 '25 y+ .3 0|12 p .4 5',
 '9 l .9 0',
 '8 z .8 0|4 k+ .6 4|4 w+ .6 6',
 '25 k .4 0|20 w .4 3|5 u .6 7',
 '20 y~ .35 0|13 r~ .3 4',
 '160 y .1 0|6 z .9 8',
 '35 p .3 0|30 k .3 4|25 w .3 7|5 n 1.2 11',
 '140 p .12 0|10 g~ .4 6',
 '25 k .3 0|20 w .3 3|7 l+ .8 6|15 z~ .5 9',
 '42 p .2 0|17 w .4 3|11 l .7 6|10 z .6 9|2 c 1.5 12',
 '10 k .4 0|10 w .4 2|20 z .4 5|18 n .5 9',
 '1 M 1 0',
 '60 k .2 0|60 z .2 4',
 '6 n+ .8 0|6 c 1 4',
 '10 n .5 0|7 c .9 3',
 '50 z .2 0',
 '200 p .06 0|8 c 1 6|14 u .3 3',
 '2 M 1.6 0|20 n~ .3 4',
 '70 p~ .15 0|12 c+ .7 6|20 u .25 2',
 '120 p .08 0|50 c .35 4',
 '343 g .03 0|20 z .3 6|20 n .3 9|10 c+ 1 12',
 '20 l .5 0|8 c# .9 4|2 M 2 9',
 '10 n .5 0|28 c .5 3',
 '25 n+ .3 0|10 c 1 3|2 M 2 8',
 '80 p~ .1 0|3 M 2 5',
 '35 c .3 0|2 M 2 6',
 '45 c .25 0',
 '40 n+ .3 0|1 B 1 6',
 '40 n .2 0|10 c+ .5 3|1 B 1 8',
 '20 n .3 0|5 M .8 4|29 c .3 6',
 '50 l# .25 0|35 c .3 5',
 '28 n~+ .2 0|8 M .7 4',
 '20 c+ .3 0|5 M .6 4',
 '3 B 1.6 0|30 c .2 3|30 u .15 1',
 '76 l .12 0|25 c# .3 6',
 '9 M .5 0',
 '3 B 1 0|60 c .15 3',
 '1 Z 1 0',
 '15 c# .3 0|8 M .6 3',
 '29 n~ .2 0|4 B 1 4',
 '60 c .1 0|20 c~ .3 4',
 '200 n .05 0|4 M .8 6',
 '10 M# .5 0',
 '7 B .8 0',
 '1 Z 1 0|8 D .6 4',
 '10 M .5 0|4 B .8 3|2 Z 2 6',
 '5 D .6 0|30 c# .2 3|3 B 1 6',
 '50 c~+ .1 0|8 B .6 4|40 u .1 2',
 '3 Z 1.5 0|8 D .5 4',
 '6 B# .6 0|1 Z 1 4|12 D .4 6',
 '2 Z# 2 0|6 D .4 4|10 B .5 6',
 '6 Z 1.2 0|14 D .3 4|20 c# .2 8',
 '12 M# .4 0|6 B .7 3',
 '40 c#+ .1 0|4 Z 1.2 3',
 '8 B# .5 0|10 D .3 4',
 '20 M# .25 0|3 Z# 1.5 4',
 '60 c~#+ .08 0|10 B .4 3',
 '5 Z .9 0|12 M# .3 4',
 '18 D .25 0|6 B# .5 4',
 '30 M# .2 0|5 Z# 1 3',
 '10 B# .3 0|4 Z# 1 3|30 c# .1 6',
 '30 D .15 0|4 Z 1 4',
 '12 Z .6 0',
 '20 B# .3 0|8 Z# .8 4',
 '45 D .1 0|6 Z# .8 4',
 '50 M# .1 0|10 Z .5 4',
 '60 D .08 0|4 B# .5 4',
 '14 Z# .5 0|20 B# .2 4',
 '25 Z .35 0|40 D .1 6',
 '40 B# .15 0|16 Z# .4 4|60 u .08 2',
 '80 D .06 0|10 Z# .5 4',
 '1 X 1 0|20 D .3 8|6 Z# 1 12',
];
function parse(src) {
  return src.split('|').map(g => {
    const [n, code, sp, st] = g.trim().split(/\s+/);
    return { n: +n, type: T[code[0]], camo: code.includes('~'), regrow: code.includes('+'), fort: code.includes('#'), spacing: +sp, start: +st };
  });
}
export const ROUNDS = R.map(parse);
// Freeplay (after 100): scaled MOAB-class waves.
export function roundSpec(r) {
  if (r <= ROUNDS.length) return ROUNDS[r - 1];
  const k = r - 80, out = [];
  if (r % 20 === 0) out.push({ n: Math.floor(r / 100) + 1, type: 'bad', fort: r > 120, spacing: 3, start: 6 });
  out.push({ n: 10 + k, type: 'ceramic', fort: true, regrow: true, camo: k % 2 === 0, spacing: 0.2, start: 0 });
  out.push({ n: 2 + Math.floor(k / 2), type: 'bfb', fort: k > 4, spacing: 0.6, start: 3 });
  out.push({ n: 1 + Math.floor(k / 3), type: 'zomg', fort: k > 6, spacing: 1.2, start: 6 });
  out.push({ n: 4 + k, type: 'ddt', spacing: 0.4, start: 8 });
  return out;
}
// Freeplay health ramp
export function hpScale(r) { return r <= 80 ? 1 : r <= 100 ? 1 + (r - 80) * 0.02 : 1.4 + (r - 100) * 0.05; }
export function speedScale(r) { return r <= 80 ? 1 : 1 + Math.min(0.6, (r - 80) * 0.02); }
