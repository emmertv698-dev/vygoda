#!/usr/bin/env python3
"""Свет и рельеф для новой карты: весь мир (4 точки на единицу) и крупный план середины Европы (16 точек на единицу).
Источники: рельеф Tilezen/joerd terrarium (AWS Open Data), берега, реки и озёра Natural Earth.
Запуск: build_relief.py world|detail <папка с исходниками> <assets/map>"""
import sys, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
Image.MAX_IMAGE_PIXELS = None
MODE, SRC, OUT = sys.argv[1:4]
RAD = math.pi / 180; LON0, LON1, LATN = -12., 80., 66.
merc = lambda lat: math.log(math.tan(math.pi / 4 + lat * RAD / 2)); YT = merc(LATN)
UR = 1024 / ((LON1 - LON0) * RAD)         # единиц карты на радиан
REG = (136, 236, 256)                      # окно крупного плана: x, y, сторона
G = lambda a, s: ndi.gaussian_filter(a, s, mode='nearest')
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(h, w, cell, seed):
    r = np.random.default_rng(seed).random((h // cell + 4, w // cell + 4)).astype(np.float32); z = ndi.zoom(r, cell, order=3)[:h, :w]; return z
def shade(E, km, veg, land, px):
    """E — высота в метрах, km — километров в точке по строкам. Возвращает яркость 0..1, ровное место около 0.5"""
    def hill(A, k, alt, az):
        gy, gx = np.gradient(A); s = k / (km * 1000); nx, ny = -gx * s, -gy * s; l = np.sqrt(nx * nx + ny * ny + 1); a, z = az * RAD, alt * RAD
        return (nx * math.cos(a) * math.cos(z) + ny * math.sin(a) * math.cos(z) + math.sin(z)) / l / math.sin(z)
    az = -128   # свет с северо-запада, низкий
    a = hill(G(E, .6 * px), 9, 34, az); b = hill(G(E, 2.4 * px), 16, 40, az); c = hill(G(E, 8 * px), 30, 45, az)
    L = .44 * a + .32 * b + .24 * c
    for s, k in ((2 * px, 1 / 260.), (6 * px, 1 / 480.), (18 * px, 1 / 900.)):   # впадины темнее, гребни светлее
        d = (E - G(E, s)) * k; L += .13 * np.tanh(d * 2.2)
    L = .5 + (L - 1) * .5
    L += ss(900, 3200, E) * .13
    return L
def polys(name, flt=lambda p: True):
    for f in json.load(open(f'{SRC}/ne/{name}.geojson'))['features']:
        if f['geometry'] and flt(f['properties']):
            g = f['geometry']; cs = g['coordinates']
            for p in (cs if g['type'] == 'MultiPolygon' else [cs]): yield f['properties'], p
def lines(name):
    for f in json.load(open(f'{SRC}/ne/{name}.geojson'))['features']:
        if f['geometry']:
            g = f['geometry']; cs = g['coordinates']
            for p in (cs if g['type'] == 'MultiLineString' else [cs]): yield f['properties'], p
def save(a, f, q): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{f}', quality=q, method=6); print(f, os.path.getsize(f'{OUT}/{f}') // 1024, 'КБ', flush=True)
if MODE == 'world':
    E = np.load(SRC + '/dem.npy'); coast = np.load(SRC + '/coast.npy'); H, W = E.shape
    lat = np.array([(2 * math.atan(math.exp(YT - (y + .5) / 4 / UR)) - math.pi / 2) / RAD for y in range(H)], np.float32); km = (6371 / (UR * 4) * np.cos(lat * RAD))[:, None]
    E = np.where(coast > 0, np.maximum(E, 0), 0); L = shade(E, km, None, coast > 0, 1.); L = .5 + (L - .5) * 1.5; wd = ss(.5, .62, .6 * noise(H, W, 22, 7) + .4 * noise(H, W, 8, 8) + ss(150, 700, E) * .05) * (1 - ss(1500, 2000, E)) * ss(1, 4, coast); L -= wd * .05; L += (noise(H, W, 3, 1) - .5) * .06
    save(L, 'relief.webp', 80)
    h = np.asarray(Image.fromarray(np.where(coast > 0, E, 0).astype(np.float32)).resize((1024, 858), Image.BOX)); Image.fromarray((np.sqrt(np.clip(h, 0, 6000) / 6000) * 255 + .5).astype(np.uint8)).save(OUT + '/h8.png', optimize=True)
    lake = np.load(SRC + '/lake.npy'); riv = np.load(SRC + '/riv.npy'); m = lambda a: np.asarray(Image.fromarray(a.astype(np.float32)).resize((W // 2, H // 2), Image.BOX))
    o = np.stack([np.clip(np.minimum(m(coast) * 8, -m(lake) * 8) + 128, 0, 255), np.clip(m(riv) * 32 + 96, 0, 255), np.zeros((H // 2, W // 2))], -1).astype(np.uint8); Image.fromarray(o).save(OUT + '/water.webp', lossless=True, method=5)
    # номера областей и расстояния до границ одним файлом, вдвое меньше исходных
    A = os.path.dirname(os.path.abspath(__file__)) + '/../assets/map/' if not os.path.exists(SRC + '/prov1.png') else SRC + '/'; a, b, d = (np.asarray(Image.open(A + f))[::2, ::2].astype(np.int32) for f in ('prov1.png', 'prov2.png', 'provd.png'))
    Image.fromarray(np.stack([a & 255, b & 255, a >> 8 | b >> 8 << 2, d], -1).astype(np.uint8), 'RGBA').save(OUT + '/ids.png', optimize=True)
    Image.open(A + 'color.jpg').resize((1024, 858), Image.LANCZOS).save(OUT + '/color.webp', quality=86)
    for f in ('h8.png', 'water.webp', 'ids.png', 'color.webp'): print(f, os.path.getsize(OUT + '/' + f) // 1024)
else:
    X0, Y0, S = REG; N = 4096; K = N / S; n = 256
    TX = lambda u: ((LON0 + u / UR / RAD) + 180) / 360 * n; TY = lambda v: (1 - (YT - v / UR) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(TX(X0)), int(TX(X0 + S)), int(TY(Y0)), int(TY(Y0 + S)); big = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1): a = np.asarray(Image.open(f'{SRC}/dem8/{x}_{y}.png').convert('RGB')).astype(np.float32); big[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    E = np.asarray(Image.fromarray(big).resize((N, N), Image.BICUBIC, box=((TX(X0) - x0) * 256, (TY(Y0) - y0) * 256, (TX(X0 + S) - x0) * 256, (TY(Y0 + S) - y0) * 256)))
    PT = lambda r, k: [(((lon - LON0) * RAD * UR - X0) * k, ((YT - merc(max(-80, min(84, lat)))) * UR - Y0) * k) for lon, lat, *_ in r]
    def fill(names, flt=lambda p: True):
        im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im)
        for nm in names:
            for _, p in polys(nm, flt):
                o = PT(p[0], K); xs = [q[0] for q in o]; ys = [q[1] for q in o]
                if max(xs) < 0 or min(xs) > N or max(ys) < 0 or min(ys) > N or len(o) < 3: continue
                d.polygon(o, fill=255)
                for h in p[1:]: d.polygon(PT(h, K), fill=0)
        return np.asarray(im) > 127
    sdf = lambda m: (ndi.distance_transform_edt(m) - ndi.distance_transform_edt(~m)).astype(np.float32)
    land = fill(['ne_10m_land', 'ne_10m_minor_islands']); lake = fill(['ne_10m_lakes', 'ne_10m_lakes_europe']); coast = G(sdf(land), 1.2); lk = G(sdf(lake), 1.)
    R = np.full((N, N), 99., np.float32); tiers = {}
    for nm in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
        for p, l in lines(nm):
            r = p.get('scalerank', 9); w = 4.4 if r <= 3 else 3.2 if r <= 5 else 2.3 if r <= 7 else 1.6; o = PT(l, K)
            if any(-50 < a < N + 50 and -50 < b < N + 50 for a, b in o): tiers.setdefault(w, []).append(o)
    jx, jy = (noise(N, N, 22, 5) - .5) * 9, (noise(N, N, 22, 6) - .5) * 9; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)   # лёгкие излучины
    for w, L in tiers.items():
        im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im)
        for o in L: d.line(o, fill=255, width=1)
        q = ndi.distance_transform_edt(np.asarray(im) < 127).astype(np.float32); q = ndi.map_coordinates(q, [yy + jy, xx + jx], order=1, mode='nearest'); R = np.minimum(R, G(q, .8) - w)
    lat = np.array([(2 * math.atan(math.exp(YT - (Y0 + (y + .5) / K) / UR)) - math.pi / 2) / RAD for y in range(N)], np.float32); km = (6371 / (UR * K) * np.cos(lat * RAD))[:, None]
    E = np.where(land, np.maximum(E, 0), 0); E = E - 14 * np.exp(-np.maximum(R, 0) / 5) * land; L = shade(E, km, None, land, 1.35)
    # леса: пятна крон с собственной тенью; открытые долины остаются светлыми
    f = .5 * noise(N, N, 90, 7) + .3 * noise(N, N, 34, 8) + .2 * noise(N, N, 13, 9); slope = np.hypot(*np.gradient(G(E, 4))) / (km * 1000) * 1000
    wood = ss(.46, .6, f + np.clip(slope, 0, 120) / 620 + ss(150, 600, E) * .07) * (1 - ss(1500, 2000, E)) * ss(1, 9, coast) * ss(2, 7, R) * ss(-2, -9, lk)
    c = G(np.random.default_rng(3).random((N, N)).astype(np.float32), 1.05); c = (c - c.mean()) / c.std(); gy, gx = np.gradient(c); canopy = np.tanh((gx + gy) * 1.05)
    edge = G(wood, 1.2); gy, gx = np.gradient(edge); L = L * (1 - .2 * wood) + wood * canopy * .1 + np.clip((gx + gy) * .9, -.13, .05)
    # поля: слабая лоскутность вдоль долин
    fl = (1 - wood) * (1 - ss(500, 900, E)); pa = noise(N, N, 9, 12); L += fl * (np.round(pa * 5) / 5 - .5) * .07 * ss(.4, .6, noise(N, N, 60, 13)); L += (np.random.default_rng(4).random((N, N)) - .5) * .018
    save(L, 'relief_eu.webp', 78)
    m = lambda a: np.asarray(Image.fromarray(a).resize((N // 2, N // 2), Image.BOX)); o = np.stack([np.clip(np.minimum(m(coast), -m(lk)) * 2 + 128, 0, 255), np.clip(m(R) * 8 + 96, 0, 255), np.zeros((N // 2, N // 2))], -1).astype(np.uint8)
    Image.fromarray(o).save(OUT + '/water_eu.webp', lossless=True, method=4); print('water_eu', os.path.getsize(OUT + '/water_eu.webp') // 1024)
    Image.fromarray((np.clip(wood, 0, 1) * 255).astype(np.uint8)).resize((1024, 1024), Image.BOX).save(OUT + '/wood_eu.webp', quality=80)
