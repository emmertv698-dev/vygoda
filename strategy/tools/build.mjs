// Сборка: node tools/build.mjs [--watch]
import * as esbuild from 'esbuild'; import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname, F = root + 'assets/fonts/'; fs.mkdirSync(F, { recursive: true }); fs.mkdirSync(root + 'build', { recursive: true });
for (const s of ['cyrillic', 'latin']) { fs.copyFileSync(`${root}node_modules/@fontsource/forum/files/forum-${s}-400-normal.woff2`, `${F}forum-${s}.woff2`); for (const w of [400, 500, 700]) fs.copyFileSync(`${root}node_modules/@fontsource/alegreya-sans/files/alegreya-sans-${s}-${w}-normal.woff2`, `${F}alegreya-sans-${s}-${w}.woff2`); }
const o = { entryPoints: [root + 'src/app.js'], bundle: true, format: 'esm', minify: true, target: 'es2022', outfile: root + 'build/game.js', logLevel: 'info', legalComments: 'linked', charset: 'utf8' };
if (process.argv.includes('--watch')) { const c = await esbuild.context({ ...o, minify: false, sourcemap: true }); await c.watch(); } else await esbuild.build(o);
