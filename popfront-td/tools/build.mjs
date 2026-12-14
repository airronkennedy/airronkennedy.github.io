// Builds game.js (the file index.html loads) from js/main.js. Usage: npm install, then npm run build.
import { build } from 'esbuild';
import { fileURLToPath } from 'url';
import path from 'path';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
await build({ entryPoints: [path.join(root, 'js/main.js')], bundle: true, format: 'iife', outfile: path.join(root, 'game.js'), logLevel: 'info', target: 'es2020' });
