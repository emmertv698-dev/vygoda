#!/usr/bin/env python3
"""Сборка карты мира из открытых данных.
Источники: рельеф — Tilezen/joerd terrarium (AWS Open Data), берега/реки/озёра/города/моря — nvkelso/natural-earth-vector,
растительный покров — Natural Earth II. Запуск: python build_map.py <папка с исходниками> <папка вывода>
"""
import sys, json, math, os, heapq
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from numba import njit
Image.MAX_IMAGE_PIXELS = None
from concurrent.futures import ProcessPoolExecutor
SRC, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 4096, 3432
LON0, LON1, LATN = -12.0, 80.0, 66.0
RAD = math.pi / 180
merc = lambda lat: math.log(math.tan(math.pi / 4 + lat * RAD / 2))
PX = W / ((LON1 - LON0) * RAD)            # пикселей карты на радиан
YTOP = merc(LATN)
def ll2px(lon, lat): return (lon - LON0) * RAD * PX, (YTOP - merc(lat)) * PX
def px2lat(y): return (2 * math.atan(math.exp(YTOP - y / PX)) - math.pi / 2) / RAD
rows_lat = np.array([px2lat(y + .5) for y in range(H)])
KM = 6371.0 / PX * np.cos(rows_lat * RAD)  # км в одном пикселе по строкам
log = lambda *a: print(*a, flush=True)

# ---------- рельеф ----------
def build_dem():
    f = SRC + '/dem.npy'
    if os.path.exists(f): return np.load(f)
    x0, x1, y0, y1 = 59, 92, 32, 60
    big = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            a = np.asarray(Image.open(f'{SRC}/dem/{x}_{y}.png').convert('RGB')).astype(np.float32)
            big[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    n = 32768
    left = (LON0 + 180) / 360 * n - x0 * 256; right = (LON1 + 180) / 360 * n - x0 * 256
    top = (1 - YTOP / math.pi) / 2 * n - y0 * 256; bot = top + H * (right - left) / W
    d = np.asarray(Image.fromarray(big).resize((W, H), Image.BOX, box=(left, top, right, bot)))
    np.save(f, d); return d

def polys(name, flt=lambda p: True):
    for f in json.load(open(f'{SRC}/ne/{name}.geojson'))['features']:
        if not f['geometry'] or not flt(f['properties']): continue
        g = f['geometry']; cs = g['coordinates']
        for poly in (cs if g['type'] == 'MultiPolygon' else [cs]): yield f['properties'], poly
def ring_px(r, s):
    return [((lon - LON0) * RAD * PX * s, (YTOP - merc(max(-80, min(84, lat)))) * PX * s) for lon, lat, *_ in r]
def draw_polys(img, it, s, fill=255):
    d = ImageDraw.Draw(img)
    for _, poly in it:
        o = ring_px(poly[0], s); xs = [p[0] for p in o]; ys = [p[1] for p in o]
        if max(xs) < 0 or min(xs) > img.width or max(ys) < 0 or min(ys) > img.height or len(o) < 3: continue
        d.polygon(o, fill=fill)
        for h in poly[1:]: d.polygon(ring_px(h, s), fill=0 if fill else 255)
def edt2(mask2):  # расстояние до края в пикселях карты (маска в 2x)
    a = ndi.distance_transform_edt(mask2).astype(np.float32)
    return (a[0::2, 0::2] + a[1::2, 0::2] + a[0::2, 1::2] + a[1::2, 1::2]) / 8
def pool_job(k):
    if k == 'ne2': return ne2()
    m, inv = MASKS[k]
    return edt2(~m if inv else m)
MASKS = {}
def ne2():
    f = SRC + '/ne2.npy'
    if os.path.exists(f): return np.load(f)
    a = np.asarray(Image.open(SRC + '/ne2/NE2_HR_LC.tif'))
    s = a.shape[1] / 360
    xs = ((np.arange(W) + .5) / W * (LON1 - LON0) + LON0 + 180) * s
    ys = (90 - rows_lat) * s
    y0, x0 = int(ys[0]) - 4, int(xs[0]) - 4
    b = a[y0:int(ys[-1]) + 5, x0:int(xs[-1]) + 5].astype(np.float32)
    yi = np.clip(ys - y0, 0, b.shape[0] - 2); xi = np.clip(xs - x0, 0, b.shape[1] - 2)
    y1, x1 = yi.astype(int), xi.astype(int); fy = (yi - y1)[:, None, None]; fx = (xi - x1)[None, :, None]
    t = b[y1][:, x1] * (1 - fx) + b[y1][:, x1 + 1] * fx
    u = b[y1 + 1][:, x1] * (1 - fx) + b[y1 + 1][:, x1 + 1] * fx
    o = (t * (1 - fy) + u * fy).astype(np.uint8); np.save(f, o); return o

dem = build_dem(); log('dem', dem.min(), dem.max())
im = Image.new('L', (W * 2, H * 2), 0)
draw_polys(im, polys('ne_10m_land'), 2); draw_polys(im, polys('ne_10m_minor_islands'), 2)
land2 = np.asarray(im) > 127
im = Image.new('L', (W * 2, H * 2), 0)
SEAS = ('Caspian Sea', 'Aral Sea')
lk = [(p, g) for p, g in polys('ne_10m_lakes') if p.get('scalerank', 9) <= 6]
draw_polys(im, [x for x in lk if (x[0].get('name') or '') in SEAS or 'Aral' in (x[0].get('name') or '')], 2)
# Арал в исторических берегах (до 1960-х)
ARAL = [(58.3,44.2),(58.25,45.0),(58.6,45.6),(59.3,46.3),(60.2,46.6),(61.0,46.75),(61.8,46.55),(61.7,46.0),(61.2,45.6),(61.1,45.0),(60.9,44.5),(61.0,44.2),(60.3,43.9),(59.6,43.6),(59.0,43.55),(58.5,43.8)]
ImageDraw.Draw(im).polygon(ring_px(ARAL, 2), fill=255)
insea2 = np.asarray(im) > 127
im = Image.new('L', (W * 2, H * 2), 0)
# водохранилища убираем: их не было большую часть истории
draw_polys(im, [x for x in lk if (x[0].get('name') or '') not in SEAS and 'eserv' not in (x[0].get('featurecla') or '')], 2)
lake2 = (np.asarray(im) > 127) & ~insea2
land2 = land2 & ~insea2
land2 = ndi.binary_opening(land2, iterations=1) | (land2 & (ndi.uniform_filter(land2.astype(np.float32), 5) > .35))
land2_ = land2
log('masks')

# ---------- реки ----------
riv = np.full((H, W), 99., np.float32)
def draw_rivers():
    im = [Image.new('L', (W * 2, H * 2), 0) for _ in range(4)]
    ds = [ImageDraw.Draw(i) for i in im]
    for name in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
        for f in json.load(open(f'{SRC}/ne/{name}.geojson'))['features']:
            g, p = f['geometry'], f['properties']
            if not g or p.get('featurecla') in ('Canal', 'River (Intermittent)') and p.get('scalerank', 9) > 6: continue
            sr = p.get('scalerank', 9) or 9
            if name.endswith('europe'): sr = max(sr, 7)
            if sr > 9: continue
            k = 0 if sr <= 3 else 1 if sr <= 5 else 2 if sr <= 7 else 3
            for ln in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
                pts = ring_px(ln, 2)
                if max(q[0] for q in pts) < 0 or min(q[0] for q in pts) > W * 2: continue
                ds[k].line(pts, fill=255, width=1)
    return [np.asarray(i) > 0 for i in im]
rm = draw_rivers()
MASKS.update(ci=(land2, 0), co=(land2, 1), li=(lake2, 0), lo=(lake2, 1), r0=(rm[0], 1), r1=(rm[1], 1), r2=(rm[2], 1), r3=(rm[3], 1))
import multiprocessing as mp
with ProcessPoolExecutor(4, mp_context=mp.get_context('fork')) as ex:
    keys = ['ne2'] + list(MASKS); R = dict(zip(keys, ex.map(pool_job, keys)))
coast = ndi.gaussian_filter(R['ci'] - R['co'], .7); lake = R['li'] - R['lo']; land = coast > 0
log('land frac', land.mean())
for k, hw in zip(('r0', 'r1', 'r2', 'r3'), (1.35, 1.0, .7, .45)): riv = np.minimum(riv, ndi.gaussian_filter(R[k], .6) - hw)
rivbig = rm[0] | rm[1]
log('rivers')

# ---------- высота в мировых единицах (1 ед. = 4 пикселя карты) ----------
h = dem.copy()
lab, n = ndi.label(lake > -1)
if n:
    mn = np.full(n + 1, 1e9, np.float32); q = lab > 0; np.minimum.at(mn, lab[q], h[q]); h[q] = mn[lab[q]]
ramp = np.clip(coast, 0, 14)
hl = np.maximum(h, 4 + 5 * ramp)
y = 4.6 * np.power(np.clip(hl, 0, None) / 3000, .82)
y = np.where(coast < 6, np.minimum(y, .05 + .09 * np.clip(coast, 0, 6) + y * np.clip(coast / 6, 0, 1)), y)
dep = np.clip(-h, 0, 5000); inland_sea = coast < 0
ysea = -np.minimum(.18 * np.clip(-coast, 0, 30) ** .8, .35 + 2.2 * np.power(np.maximum(dep, 40) / 3000, .5))
y = np.where(land, y, ysea).astype(np.float32)
y = y * (1 - .0) - np.where((riv < 1.5) & land, .05 * np.clip(1.5 - riv, 0, 2), 0)
YMIN, YMAX = -4.0, 12.0
log('y', y.min(), y.max())
yh = np.asarray(Image.fromarray(ndi.gaussian_filter(y, .5)).resize((W // 2, H // 2), Image.BOX))
enc = np.clip((yh - YMIN) / (YMAX - YMIN) * 65535, 0, 65535).astype(np.uint16)
enc = (enc >> 3) << 3   # 13 бит достаточно, файл заметно меньше
Image.fromarray(enc).save(OUT + '/height.png', optimize=True)
gy, gx = np.gradient(ndi.gaussian_filter(y, .35)); 
nx, nz = -gx * 4 , -gy * 4                    # шаг 1px = 0.25 ед.
ln = np.sqrt(nx ** 2 + nz ** 2 + 1); nx /= ln; nz /= ln
blur = ndi.gaussian_filter(y, 7); cav = np.clip(.5 + (y - blur) * .55, 0, 1)
nrm = np.stack([nx * .5 + .5, nz * .5 + .5, cav], -1)
Image.fromarray((nrm * 255).clip(0, 255).astype(np.uint8)).save(OUT + '/normal.jpg', quality=86, subsampling=0, optimize=True)
log('height+normal')

# ---------- климат из Natural Earth II ----------
col = R['ne2']
# заливаем море цветом ближайшего берега, чтобы не было синей каймы
bad = (coast < 1.5) | (lake > -1) | ((col[..., 2].astype(int) > col[..., 0].astype(int) + 8))
idx = ndi.distance_transform_edt(bad, return_distances=False, return_indices=True)
colf = col[idx[0], idx[1]]
colf = np.stack([ndi.gaussian_filter(colf[..., c].astype(np.float32), 1.2) for c in range(3)], -1)
Image.fromarray(colf.clip(0, 255).astype(np.uint8)).resize((W // 2, H // 2), Image.LANCZOS).save(OUT + '/color.jpg', quality=88, subsampling=0)
np.save(SRC + '/colf.npy', colf.astype(np.uint8)); np.save(SRC + '/y.npy', y); np.save(SRC + '/coast.npy', coast); np.save(SRC + '/lake.npy', lake); np.save(SRC + '/riv.npy', riv.astype(np.float32)); np.save(SRC + '/rivbig.npy', rivbig)
Image.fromarray(np.stack([np.clip(coast * 8 + 128, 0, 255), np.clip(riv * 32 + 96, 0, 255), np.clip(lake * 16 + 128, 0, 255)], -1).astype(np.uint8)).save(OUT + '/water.png', optimize=True)
log('done stage 1')
