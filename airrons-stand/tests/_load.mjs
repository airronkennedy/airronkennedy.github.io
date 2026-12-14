import { build } from 'esbuild';
import { fileURLToPath, pathToFileURL } from 'url'; import path from 'path'; import fs from 'fs';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '..', 'tools', 'sim', 'out', 'package-c-tests-' + process.pid + '.mjs');
let mod = null;
export async function load() { if (mod) return mod; fs.mkdirSync(path.dirname(out), { recursive: true });
  globalThis.localStorage = globalThis.localStorage || { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
  await build({ entryPoints: [path.join(here, '_entry.js')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
  mod = await import(pathToFileURL(out).href); return mod; }
