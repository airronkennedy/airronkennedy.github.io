import { loadImages } from './render.js';
import { ALL } from './towers.js';
import { boot } from './ui.js';
const imgs = ALL.map(d => [d.sprite, 'assets/chars/' + d.sprite + '.png']).concat([['g_quarry', 'assets/ground/quarry.png'], ['g_fen', 'assets/ground/fen.png'], ['g_cloister', 'assets/ground/cloister.png'], ['g_strand', 'assets/ground/strand.png']]);
loadImages(imgs).then(boot);
