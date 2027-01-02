// Сборка: node tools/build.mjs [--watch]
import * as esbuild from 'esbuild'; import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname; fs.mkdirSync(root + 'build', { recursive: true });
const o = { entryPoints: [root + 'src/shell/main.js'], bundle: true, format: 'esm', minify: true, target: 'es2022', outfile: root + 'build/game.js', logLevel: 'info', legalComments: 'linked', charset: 'utf8' };
if (process.argv.includes('--watch')) { const c = await esbuild.context({ ...o, minify: false, sourcemap: true }); await c.watch(); } else await esbuild.build(o);
