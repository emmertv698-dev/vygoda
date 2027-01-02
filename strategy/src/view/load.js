// Загрузка файлов и разбор PNG без участия браузера: он мог бы исказить номера областей.
export const BASE = new URL('.', document.baseURI).href; export const url = p => new URL('assets/' + p, BASE).href;
export async function get(path) { const r = await fetch(url(path)); if (!r.ok) throw Error(`${path}: ${r.status}`); return r; }
export async function png(path) {
  const b = new Uint8Array(await (await get(path)).arrayBuffer()), v = new DataView(b.buffer); let o = 8, W = 0, H = 0, bits = 8, ct = 0; const parts = [];
  while (o < b.length) { const n = v.getUint32(o), t = String.fromCharCode(b[o + 4], b[o + 5], b[o + 6], b[o + 7]); if (t === 'IHDR') { W = v.getUint32(o + 8); H = v.getUint32(o + 12); bits = b[o + 16]; ct = b[o + 17]; } else if (t === 'IDAT') parts.push(b.subarray(o + 8, o + 8 + n)); else if (t === 'IEND') break; o += 12 + n; }
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[ct], bpp = ch * bits / 8, st = W * bpp, raw = new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), out = new Uint8Array(st * H);
  for (let y = 0, i = 0; y < H; y++) { const f = raw[i++], r = y * st, u = r - st; if (f === 0) { out.set(raw.subarray(i, i + st), r); i += st; continue; }
    for (let x = 0; x < st; x++, i++) { const a = x >= bpp ? out[r + x - bpp] : 0, c = y ? out[u + x] : 0; let p = 0; if (f === 1) p = a; else if (f === 2) p = c; else if (f === 3) p = a + c >> 1; else { const d = x >= bpp && y ? out[u + x - bpp] : 0, q = a + c - d, pa = Math.abs(q - a), pb = Math.abs(q - c), pc = Math.abs(q - d); p = pa <= pb && pa <= pc ? a : pb <= pc ? c : d; } out[r + x] = raw[i] + p; } }
  return { W, H, ch, d: out }; }
export const bitmap = async path => createImageBitmap(await (await get(path)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
