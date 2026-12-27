// Сварка вершин, упрощение (meshoptimizer) и упаковка моделей в один бинарный файл.
// node pack_models.mjs <промежуточная папка> <папка вывода> [приставка набора]
import { binPng } from './bin_png.mjs';
import fs from 'node:fs'; import path from 'node:path';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
const [src, out, set = ''] = process.argv.slice(2); await S.ready; await E.ready; fs.mkdirSync(out, { recursive: true });
const list = JSON.parse(fs.readFileSync(src + '/list.json'));
const budget = n => /_house/.test(n) ? (/modern|medieval/.test(n) ? 900 : set ? 760 : 520) : /_center/.test(n) ? 2000 : /_temple/.test(n) ? (set ? 2100 : 1500) : /_fort/.test(n) ? (set ? 2200 : 1500) : /_wonder/.test(n) ? (set ? 3600 : 2400) : /ship|trade|war|knarr/.test(n) ? 1300 : 520;
const chunks = []; let off = 0; const meta = {}; let total = 0;
const push = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4, o = off; chunks.push(b, Buffer.alloc(pad)); off += b.length + pad; return o; };
const half = v => { const f = new Float32Array([v]), i = new Uint32Array(f.buffer)[0]; const s = i >>> 16 & 0x8000; let e = (i >>> 23 & 255) - 112, m = i >>> 13 & 0x3ff; if (e <= 0) return s; if (e > 30) return s | 0x7bff; return s | e << 10 | m; };
for (const [name, tris] of Object.entries(list.models)) {
  const buf = fs.readFileSync(`${src}/${name}.raw`), n = tris * 3, ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
  const P = new Float32Array(ab, 0, n * 3), N = new Float32Array(ab, n * 12, n * 3), U = new Float32Array(ab, n * 24, n * 2), L = new Uint8Array(ab, n * 32, n), F = new Uint8Array(ab, n * 33, n), O = new Uint8Array(ab, n * 34, n);
  const map = new Map(), idx = new Uint32Array(n), vs = [];
  for (let i = 0; i < n; i++) {
    const k = [Math.round(P[i * 3] * 50), Math.round(P[i * 3 + 1] * 50), Math.round(P[i * 3 + 2] * 50), Math.round(N[i * 3] * 8), Math.round(N[i * 3 + 1] * 8), Math.round(N[i * 3 + 2] * 8), Math.round(U[i * 2] * 256), Math.round(U[i * 2 + 1] * 256), L[i], F[i]].join();
    let v = map.get(k); if (v === undefined) { map.set(k, v = vs.length); vs.push(i); } idx[i] = v;
  }
  const nv = vs.length, pos = new Float32Array(nv * 3), at = new Float32Array(nv * 6);
  vs.forEach((i, j) => { for (let c = 0; c < 3; c++) { pos[j * 3 + c] = P[i * 3 + c]; at[j * 6 + c] = N[i * 3 + c]; } at[j * 6 + 3] = U[i * 2]; at[j * 6 + 4] = U[i * 2 + 1]; at[j * 6 + 5] = L[i] * 4; });
  const T = budget(name) * 3; let r = idx;
  if (idx.length > T) { r = S.simplifyWithAttributes(idx, pos, 3, at, 6, [.35, .35, .35, .5, .5, 1], null, T, .12)[0]; if (r.length > T * 1.35) { const q = S.simplifySloppy(r, pos, 3, null, Math.round(T * 1.1), .06)[0]; if (q.length > T * .45) r = q; } }
  const [rm, uniq] = E.reorderMesh(r, true, true);   // r уже переиндексирован
  let mx = 0; for (const v of pos) mx = Math.max(mx, Math.abs(v)); const sc = mx / 32767;
  const p = new Int16Array(uniq * 4), nn = new Int8Array(uniq * 4), uv = new Uint16Array(uniq * 2), ex = new Uint8Array(uniq * 4);
  let ymax = 0, rad = 0;
  for (let j = 0; j < nv; j++) { const k = rm[j]; if (k === 0xffffffff) continue; const i = vs[j]; for (let c = 0; c < 3; c++) { p[k * 4 + c] = Math.round(pos[j * 3 + c] / sc); nn[k * 4 + c] = Math.round(N[i * 3 + c] * 127); } uv[k * 2] = half(U[i * 2]); uv[k * 2 + 1] = half(U[i * 2 + 1]); ex[k * 4] = L[i]; ex[k * 4 + 1] = F[i]; ex[k * 4 + 2] = O[i]; ymax = Math.max(ymax, pos[j * 3 + 1]); rad = Math.max(rad, Math.hypot(pos[j * 3], pos[j * 3 + 2])); }
  meta[name] = { v: uniq, i: r.length, s: +sc.toPrecision(6), h: +ymax.toFixed(2), r: +rad.toFixed(2), p: push(p), n: push(nn), u: push(uv), e: push(ex), x: push(uniq > 65535 ? new Uint32Array(r) : new Uint16Array(r)) }; total += r.length / 3;
}
binPng(Buffer.concat(chunks), `${out}/${set}models.png`); fs.writeFileSync(`${out}/${set}models.json`, JSON.stringify({ layers: list.layers, cols: list.cols, rows: list.rows, models: meta }));
for (const f of ['bld_c.jpg', 'bld_a.png']) fs.copyFileSync(`${src}/${f}`, `${out}/${set}${f}`);
console.log(Object.keys(meta).length, 'моделей', total | 0, 'тр.', (off / 1e6).toFixed(1), 'МБ', Object.entries(meta).map(([k, m]) => k + ':' + (m.i / 3 | 0)).join(' '));
