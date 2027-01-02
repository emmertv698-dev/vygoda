#!/usr/bin/env python3
"""Портреты и сцены из открытой коллекции музея Метрополитен (CC0).
Запуск: build_paint.py <папка p/ s/ e/ + faces.json> <папка вывода>. Источники перечислены в tools/paint.json."""
import json, sys, os
import numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
Image.MAX_IMAGE_PIXELS = None
SRC, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(HERE + '/paint.json')); F = json.load(open(SRC + '/faces.json'))
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)
def grade(a, sat=.86, k=1.):   # единая цветокоррекция: чуть меньше цвета, холодные тени, тёплые света
    y = lum(a)[..., None]; a = y + (a - y) * sat; y = np.clip(y, 0, 1)
    sh = np.array([.90, 1.0, 1.06], np.float32); hi = np.array([1.06, 1.0, .90], np.float32)
    a = a * (sh * (1 - y) + hi * y) * k; return np.clip(a, 0, 1)
def face(it):
    k, v = it; n = str(v[0]); f = F[n]; w, h = f['s']; x, y, fw, fh = f['f'][1:]; cx, cy = x + fw / 2, y + fh / 2
    dx, dy, z = (v[1:] + [0, 0, 1])[:3] if len(v) > 1 else (0, 0, 1)
    mx, my = w * .018, h * .018   # край холста и рама
    if n in ('435896',): mx, my = w * .12, h * .1
    if n in ('459027', '459028'): mx, my = w * .14, h * .05
    H = fh / .335 * z; W = H * .8; W = min(W, w - 2 * mx, (h - 2 * my) * .8); H = W / .8
    X = min(max(cx + dx * W - W / 2, mx), w - mx - W); Y = min(max(cy + dy * H - H * .4, my), h - my - H)
    im = Image.open(SRC + '/' + f['p']).convert('RGB').crop((round(X), round(Y), round(X + W), round(Y + H))).resize((720, 900), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255; u, t = (cx - X) / W, (cy - Y) / H; r = max(.06, fh / H)
    yy, xx = np.mgrid[0:900, 0:720].astype(np.float32); xx = xx / 720 - u; yy = (yy / 900 - t) * 1.25; d = np.hypot(xx, yy)
    m = d < r * .45; fl = float(np.median(lum(a)[m])); a = a ** np.clip(np.log(.47) / np.log(max(.12, min(.9, fl))), .72, 1.5); b0 = float(np.percentile(lum(a), 3)); a = np.clip((a - b0 * .92) / (1 - b0 * .92), 0, 1)
    a = grade(a); dy = np.maximum(yy, 0)
    dim = np.clip((np.hypot(xx * 1.15, np.where(yy > 0, yy * .62, yy * 1.05)) - r * .5) / .8, 0, 1); dim = dim * dim * (3 - 2 * dim)
    br = np.clip((lum(a) - .28) / .4, 0, 1); a = a * (1 - dim * (.5 + .3 * br))[..., None]   # светлый фон уходит в тень, лицо остаётся
    o = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); o = o.filter(ImageFilter.UnsharpMask(1.2, 45, 2)); o.save(f'{OUT}/face/{k}.webp', quality=80, method=6)
    return k, os.path.getsize(f'{OUT}/face/{k}.webp'), round(min(f['s'][0], W)), round(u, 3), round(t, 3), round(r, 3)
CROP = {'choir': (.03, .03, .97, .97), 'torrent': (.17, .03, .82, .86), 'dusk': (.05, .05, .93, .93), 'shore': (.05, .05, .95, .94), 'candle': (.08, .12, .92, .95), 'vault': (.07, .04, .93, .96), 'fight': (.04, .2, .96, .92), 'bank': (.03, .03, .97, .97), 'skull': (.02, .02, .98, .98), 'mill': (.03, .05, .97, .95), 'grape': (.05, .03, .95, .9), 'boats': (.05, .05, .95, .95), 'gothic': (.06, .03, .94, .97)}
def scene(it):
    k, v = it; im = Image.open(f'{SRC}/s/{v[0]}.jpg').convert('RGB'); w, h = im.size; c = CROP.get(k, (.02, .025, .98, .975)); im = im.crop((round(w * c[0]), round(h * c[1]), round(w * c[2]), round(h * c[3]))); w, h = im.size
    H = 1150 if w >= h else 1300; s = min(1, H / h); im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255; fl = float(lum(a).mean()); a = a ** np.clip(np.log(.34) / np.log(max(.1, min(.9, fl))), .72, 1.7); a = grade(a, .84); a = a * .96 + .5 * (a - a.mean()) * .08
    o = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); o.save(f'{OUT}/scene/{k}.webp', quality=72, method=6); return k, os.path.getsize(f'{OUT}/scene/{k}.webp'), o.size
if __name__ == '__main__':
    os.makedirs(OUT + '/face', exist_ok=True); os.makedirs(OUT + '/scene', exist_ok=True); only = set(sys.argv[3:]); pick = lambda d: [x for x in d.items() if not only or x[0] in only]
    with ProcessPoolExecutor(4) as ex:
        R = list(ex.map(face, pick(J['faces']))); S = list(ex.map(scene, pick(J['scenes'])))
    print(len(R), sum(r[1] for r in R) // 1024, 'КБ;', len(S), sum(s[1] for s in S) // 1024, 'КБ'); print([r for r in R if r[2] < 500]); print(S[:60])
