import { loadImages } from './render.js';
import { ALL } from './towers.js';
import { boot } from './ui.js';
const AF_AREAS = ['stillmoss-cloister', 'saltglass-fen', 'vespergate-sanctum'];
const afImgs = [['af_props', 'assets/af/area-props.png']].concat(AF_AREAS.flatMap(a => [['af_' + a + '_g', 'assets/af/area-' + a + '-ground.png'], ['af_' + a + '_b', 'assets/af/area-' + a + '-backdrop.png']]));
const imgs = ALL.map(d => [d.sprite, 'assets/chars/' + d.sprite + '.png']).concat([['g_quarry', 'assets/ground/quarry.png'], ['g_fen', 'assets/ground/fen.png'], ['g_cloister', 'assets/ground/cloister.png'], ['g_strand', 'assets/ground/strand.png']], afImgs);
loadImages(imgs).then(boot);
