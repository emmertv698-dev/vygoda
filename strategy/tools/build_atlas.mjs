// Список лиц в порядке атласа assets/face/_all.webp (сам атлас собирает tools/build_atlas.py)
import fs from 'node:fs'; const R = new URL('..', import.meta.url).pathname; const L = fs.readdirSync(R + 'assets/face').filter(f => f.endsWith('.webp') && f[0] !== '_').map(f => f.slice(0, -5)).sort();
fs.writeFileSync(R + 'src/data/atlas.js', `// Сгенерировано tools/build_atlas.mjs: порядок лиц в assets/face/_all.webp, 12 в ряд\nexport const ATLAS = ${JSON.stringify(L).replaceAll('"', "'")};\n`); console.log(L.length);
