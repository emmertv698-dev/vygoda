#!/usr/bin/env python3
"""Провинции: рост от исторических центров по рельефу (хребты и реки становятся границами),
сглаживание контуров и поле субпиксельных расстояний до границы. Запуск после build_map.py с теми же аргументами."""
import sys, json, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from numba import njit
import heapq
SRC, OUT = sys.argv[1], sys.argv[2]; HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 4096, 3432; LON0, LON1, LATN = -12.0, 80.0, 66.0; RAD = math.pi / 180
merc = lambda lat: math.log(math.tan(math.pi / 4 + lat * RAD / 2)); PX = W / ((LON1 - LON0) * RAD); YTOP = merc(LATN)
def ll2px(lon, lat): return (lon - LON0) * RAD * PX, (YTOP - merc(lat)) * PX
rows_lat = np.array([(2 * math.atan(math.exp(YTOP - (y + .5) / PX)) - math.pi / 2) / RAD for y in range(H)])
KM = 6371.0 / PX * np.cos(rows_lat * RAD)
log = lambda *a: print(*a, flush=True)
L = lambda n: np.load(f'{SRC}/{n}.npy')
yy, coast, lake, riv, col, dem = L('y'), L('coast'), L('lake'), L('riv'), L('colf').astype(np.float32), L('dem')
land = coast > 0
# ---------- климат ----------
gr = col[..., 1] - col[..., 0]; sm = col.sum(-1)
lat2 = rows_lat[:, None]; lon2 = (np.arange(W) + .5)[None, :] / W * (LON1 - LON0) + LON0
arid = np.clip((10 - gr) / 28 * .6 + (sm - 560) / 140 * .6, 0, 1)
cap = np.where((lat2 > 36) & (lon2 < 44), .55, 1.0); arid = np.minimum(arid, cap)
temp = np.clip(1 - (lat2 - 12) / 54, 0, 1) - np.clip(dem, 0, None) / 6500; temp = np.clip(temp, 0, 1)
forest = np.clip((gr - 6) / 16, 0, 1) * np.clip((612 - sm) / 60, 0, 1) * np.clip((temp - .0) / .06, 0, 1)
np.random.seed(7)
nz = sum(ndi.zoom(np.random.rand(H // s + 3, W // s + 3), s, order=1)[:H, :W] * k for s, k in ((64, .5), (24, .3), (8, .2)))
forest = np.clip(forest * 1.25 - .35 + (nz - .5) * 1.4, 0, 1) * (coast > 2) * (riv > .8) * (lake < -1)
clim = np.stack([ndi.gaussian_filter(np.where(land, arid, arid), 2), ndi.gaussian_filter(forest, 1.0), temp], -1)
Image.fromarray((clim * 255).clip(0, 255).astype(np.uint8)).resize((W // 2, H // 2), Image.BOX).save(OUT + '/climate.jpg', quality=88, subsampling=0)
log('climate')
# ---------- центры ----------
seeds = []; reg = {}
for ln in open(HERE + '/seeds.txt', encoding='utf8'):
    ln = ln.strip()
    if not ln or ln[0] == '#': continue
    if ln[0] == '@':
        p = ln[1:].split(); reg = dict(name=p[0], **dict(q.split('=') for q in p[1:])); continue
    p = ln.split(' ')
    i = next(k for k in range(3, len(p)) if p[k].isdigit() and len(p[k]) == 1)
    kv = {**reg, **dict(q.split('=') for q in p[i + 1:])}
    nm = ' '.join(p[2:i]).split('/'); nm = nm * 3 if len(nm) == 1 else (nm if len(nm) == 3 else [nm[0], nm[1], nm[1]])
    pr = lambda k, d: (lambda v: [v[0], v[min(1, len(v) - 1)], v[2] if len(v) > 2 else '-' if k == 'o' else v[min(1, len(v) - 1)]])(kv.get(k, d).split('/'))
    seeds.append(dict(lat=float(p[0]), lon=float(p[1]), n=nm, w=int(p[i]), reg=reg['name'], d=float(reg['d']), o=pr('o', '-'), c=pr('c', '?'), r=pr('r', 'hellenic/catholic')))
def km(a, b): 
    x = (a['lon'] - b['lon']) * math.cos((a['lat'] + b['lat']) / 2 * RAD) * 111.2; y_ = (a['lat'] - b['lat']) * 111.2
    return math.hypot(x, y_)
nh = len(seeds)
cand = []
for f in json.load(open(f'{SRC}/ne/ne_10m_populated_places.geojson'))['features']:
    p = f['properties']; lo, la = f['geometry']['coordinates']
    if LON0 + .5 < lo < LON1 - .4 and 11.9 < la < LATN - .5 and p.get('NAME_RU'): cand.append((p['SCALERANK'], -p['POP_MAX'], lo, la, p['NAME_RU'].split(' (')[0]))
for sr, pop, lo, la, nm in sorted(cand):
    s = dict(lat=la, lon=lo); near = min(seeds, key=lambda q: km(q, s) / q['d']); dk = km(near, s)
    x, y = map(int, ll2px(lo, la))
    if dk < 1.28 * near['d'] or arid[min(y, H - 1), min(x, W - 1)] > .9 and riv[y, x] > 6 and dk < 2.2 * near['d']: continue
    seeds.append(dict(lat=la, lon=lo, n=[nm] * 3, w=1, reg=near['reg'], d=near['d'], o=['-', '-', '-'], c=near['c'], r=near['r'], auto=1))
log('seeds', nh, '+', len(seeds) - nh)
# ---------- рост ----------
h2, w2 = H // 2, W // 2
ds = lambda a: (a[0::2, 0::2] + a[1::2, 0::2] + a[0::2, 1::2] + a[1::2, 1::2]) / 4
ys, cs, rs = ds(yy), ds(coast), ds(np.minimum(riv, 20)); landh = cs > 0
gyy, gxx = np.gradient(ndi.gaussian_filter(ys, 1.2)); slope = np.hypot(gxx, gyy)
big = L('rivbig'); bigr = ndi.binary_dilation(big[0::4, 0::4] | big[1::4, 1::4] | big[2::4, 2::4] | big[3::4, 3::4])
bigr = np.kron(bigr, np.ones((2, 2), bool))[:h2, :w2]
kmh = (KM[0::2] + KM[1::2])
bump = ndi.zoom(np.random.rand(h2 // 14 + 3, w2 // 14 + 3), 14, order=1)[:h2, :w2]
bump2 = ndi.zoom(np.random.rand(h2 // 5 + 3, w2 // 5 + 3), 5, order=1)[:h2, :w2]
cost = np.maximum(.3, 1 + np.clip(slope * 8, 0, 3.6) + bigr * 1.3 + (bump - .5) * 1.0 + (bump2 - .5) * 1.1).astype(np.float32)
@njit(cache=True)
def grow(sy, sx, sd, cost, ok, kmr, cap):
    h, w = ok.shape; D = np.full((h, w), 1e9, np.float64); O = np.zeros((h, w), np.int32); q = [(0.0, 0, 0, 0)]; q.pop()
    for i in range(len(sy)):
        D[sy[i], sx[i]] = 0; O[sy[i], sx[i]] = i + 1; heapq.heappush(q, (0.0, sy[i], sx[i], i + 1))
    while q:
        d, y, x, o = heapq.heappop(q)
        if d > D[y, x]: continue
        for dy in range(-1, 2):
            for dx in range(-1, 2):
                if dy == 0 and dx == 0: continue
                a, b = y + dy, x + dx
                if a < 0 or b < 0 or a >= h or b >= w or not ok[a, b]: continue
                n = np.float64(d + (1.41421 if dy and dx else 1.0) * cost[a, b] * kmr[a] / sd[o - 1])
                if n < cap and n < D[a, b]: D[a, b] = n; O[a, b] = o; heapq.heappush(q, (n, a, b, o))
    return D, O
idx = ndi.distance_transform_edt(~(landh & (cs > .6)), return_distances=False, return_indices=True)
keep = []; used = set()
for s in seeds:
    x, y = ll2px(s['lon'], s['lat']); x, y = int(np.clip(x / 2, 0, w2 - 1)), int(np.clip(y / 2, 0, h2 - 1))
    if not (0 <= ll2px(s['lon'], s['lat'])[1] < H): log('вне карты', s['n'][2]); continue
    y, x = int(idx[0][y, x]), int(idx[1][y, x])
    if (y, x) in used: log('dup', s['n']); continue
    used.add((y, x)); s['y'], s['x'] = y, x; keep.append(s)
seeds = keep; N = len(seeds)
D, O = grow(np.array([s['y'] for s in seeds]), np.array([s['x'] for s in seeds]), np.array([s['d'] * (1 + .06 * (s['w'] - 1)) for s in seeds], np.float32), cost, landh, kmh.astype(np.float32), 1.75)
# острова без центра — к ближайшей провинции, если недалеко
un = landh & (O == 0); lab, n = ndi.label(un, np.ones((3, 3)))
dist, ix = ndi.distance_transform_edt(O == 0, return_indices=True); sz = np.bincount(lab.ravel())
waste = np.zeros_like(O)
nw = 0; objs = ndi.find_objects(lab)
for k in range(1, n + 1):
    sl = objs[k - 1]; m = lab[sl] == k
    mind = dist[sl][m].min()
    touches = mind < 1.6
    if (sz[k] < 1500 and mind < 45) or (touches and sz[k] < 2600): O[sl][m] = O[ix[0][sl], ix[1][sl]][m]
    else:
        nw += 1; O[sl][m] = N + nw
log('provinces', N, 'waste', nw)
cn = np.bincount(O.ravel(), minlength=N + 1)
for i, q in enumerate(seeds):
    if cn[i + 1] < 150: log('мало', q['n'], cn[i + 1], q['lat'], q['lon'], q['y'], q['x'], [(r['n'][0], round(km(q, r))) for r in seeds if r is not q and km(q, r) < 60])
T = N + nw
# ---------- сглаживание и субпиксельные границы ----------
full = O.copy(); e = ndi.distance_transform_edt(full == 0, return_indices=True); near_ = e[0] < 14; full = np.where(full == 0, np.where(near_, full[e[1][0], e[1][1]], 0), full)
b1 = np.full((H, W), .02, np.float32); b2 = np.zeros((H, W), np.float32); i1 = np.zeros((H, W), np.uint16); i2 = np.zeros((H, W), np.uint16)
for k, sl in enumerate(ndi.find_objects(full), 1):
    if sl is None: log('пусто', k); continue
    a0, a1 = max(0, sl[0].start - 7), min(h2, sl[0].stop + 7); c0, c1 = max(0, sl[1].start - 7), min(w2, sl[1].stop + 7)
    m = ndi.gaussian_filter((full[a0:a1, c0:c1] == k).astype(np.float32), 1.15)
    im = np.asarray(Image.fromarray(m).resize(((c1 - c0) * 2, (a1 - a0) * 2), Image.BICUBIC))
    s = (slice(a0 * 2, a1 * 2), slice(c0 * 2, c1 * 2)); B1, B2, I1, I2 = b1[s], b2[s], i1[s], i2[s]
    t = im > B1; u = ~t & (im > B2)
    B2[t] = B1[t]; I2[t] = I1[t]; B1[t] = im[t]; I1[t] = k; B2[u] = im[u]; I2[u] = k
mar = np.where(i2 > 0, b1 - b2, 1); g = np.gradient(ndi.gaussian_filter(np.where(i2 > 0, b1 - b2, b1), .5)); gm = np.hypot(g[0], g[1])
# вблизи границы |b1-b2| растёт линейно: наклон гауссова ребра = 1/(σ√(2π)) на пиксель
dd = mar / np.maximum(gm, .06); dd = np.minimum(dd, mar * 2 * 1.15 * 2.5066)
dd = np.where(mar < .9, dd, 99); band = dd < 7.9
Image.fromarray(np.where(band, np.clip(dd * 32, 0, 254), 255).astype(np.uint8)).save(OUT + '/provd.png', optimize=True)
Image.fromarray(i1).save(OUT + '/prov1.png', optimize=True); Image.fromarray(np.where(band, i2, 0).astype(np.uint16)).save(OUT + '/prov2.png', optimize=True)
log('ids')
# ---------- море ----------
sh, sw = H // 4, W // 4
seaf = coast[2::4, 2::4] < -.3
lab, n = ndi.label(seaf); szz = np.bincount(lab.ravel()); szz[0] = 0
main = np.isin(lab, np.nonzero(szz > 900)[0])
dc = ndi.distance_transform_edt(main); rng = np.random.default_rng(3); pts = []
order = np.argwhere(main); order = order[np.argsort(-np.minimum(dc[main], 14) + rng.random(len(order)) * 6)]
for y, x in order:
    r = 34 if x < 600 and 330 < y < 620 or (x > 200 and y < 330) else 52
    if all((y - a) ** 2 + (x - b) ** 2 > r * r for a, b in pts): pts.append((y, x))
Ds, Os = grow(np.array([p[0] for p in pts]), np.array([p[1] for p in pts]), np.ones(len(pts), np.float32), np.ones((sh, sw), np.float32), main, np.ones(sh, np.float32), 1e8)
mpoly = [f for f in json.load(open(f'{SRC}/ne/ne_10m_geography_marine_polys.geojson'))['features'] if f['properties'].get('name_ru') or f['properties'].get('NAME_RU')]
from shapely.geometry import shape, Point
mp = [(shape(f['geometry']).buffer(0), (f['properties'].get('name_ru') or f['properties'].get('NAME_RU'))) for f in mpoly]
def sname(y, x):
    lon = (x + .5) * 4 / W * (LON1 - LON0) + LON0; lat = rows_lat[min(H - 1, y * 4 + 2)]
    if 46 < lon < 56 and 36 < lat < 48: return 'Каспийское море'
    c = [(g.area, n) for g, n in mp if g.contains(Point(lon, lat))]
    return min(c)[1].capitalize() if c else 'Открытое море'
seas = [dict(n=sname(*p), x=int(p[1]), y=int(p[0])) for p in pts]
Image.fromarray(Os.astype(np.uint8)).save(OUT + '/sea.png', optimize=True); log('seas', len(pts))
# ---------- соседство ----------
from collections import Counter
adj = Counter(); a = i1[::2, ::2] * (coast[::2, ::2] > 0)
for p, q in ((a[:, :-1], a[:, 1:]), (a[:-1], a[1:])):
    m = (p != q) & (p > 0) & (q > 0); lo = np.minimum(p[m], q[m]); hi = np.maximum(p[m], q[m])
    for k, c in Counter(zip(lo.tolist(), hi.tolist())).items(): adj[k] += c
lowid = i1[2::4, 2::4] * (coast[2::4, 2::4] > 0)
sadj = Counter(); ss = Os
for dy, dx in ((0, 1), (1, 0), (0, 2), (2, 0)):
    for p, q, P, Q in ((lowid[:sh - dy, :sw - dx], ss[dy:, dx:], 0, 0), (lowid[dy:, dx:], ss[:sh - dy, :sw - dx], 0, 0)):
        m = (p > 0) & (q > 0)
        for k, c in Counter(zip(p[m].tolist(), q[m].tolist())).items(): sadj[k] += c
ssadj = set()
for p, q in ((ss[:, :-1], ss[:, 1:]), (ss[:-1], ss[1:])):
    m = (p != q) & (p > 0) & (q > 0); ssadj |= {(min(u, v), max(u, v)) for u, v in zip(p[m].tolist(), q[m].tolist())}
# проливы: провинции по разные стороны воды ближе ~55 км
strait = set(); outl = {}
edge = (lowid > 0) & (ndi.minimum_filter(np.where(lowid > 0, 1, 0), 3) == 0); pe = np.argwhere(edge)
from scipy.spatial import cKDTree
kd = cKDTree(pe)
for (u, v) in kd.query_pairs(6.5):
    A, B = int(lowid[tuple(pe[u])]), int(lowid[tuple(pe[v])])
    if A != B and A <= N and B <= N:
        k = (min(A, B), max(A, B)); d = np.hypot(*(pe[u] - pe[v])) * KM[min(H - 1, pe[u][0] * 4)] * 4
        if k not in adj and d < 60:
            mid = tuple(((pe[u] + pe[v]) // 2).tolist())
            if lowid[mid] == 0: strait.add(k)
# ---------- сводка ----------
i1l = np.where(coast > 0, i1, 0); ids = np.arange(1, T + 1); pxkm = (KM[:, None] ** 2) * np.ones((1, W))
area = ndi.sum(pxkm, i1l, ids); mean = lambda f: ndi.mean(f, i1l, ids)
ma, mt, mh, mf = mean(arid), mean(temp), mean(np.clip(dem, 0, None)), mean(forest)
sl = np.kron(slope, np.ones((2, 2))); ms = mean(sl); mr = mean((np.minimum(riv, 20) < 3).astype(np.float32))
com = ndi.center_of_mass(np.ones_like(i1l, np.uint8), i1l, ids)
coastal = {k[0] for k in sadj}
if '--check' in sys.argv: sys.exit()
P = []
for i, s in enumerate(seeds):
    A, Tm, Hh, F, S_, R_ = [float(v[i]) for v in (ma, mt, mh, mf, ms, mr)]
    if area[i] <= 0: log('нет площади', s['n']); 
    ter = 'mountains' if S_ > .19 else 'desert' if A > .8 and R_ < .16 else 'hills' if S_ > .085 else 'taiga' if Tm < .17 and F > .25 else 'steppe' if A > .4 and Tm < .62 else 'drylands' if A > .5 else 'forest' if F > .38 else 'plains'
    fert = (1 - abs(Tm - .5) * .9) * (1 - A * .72) * (1.0 if S_ < .085 else .8 if S_ < .19 else .55) + R_ * 1.1
    P.append(dict(n=s['n'], x=s['x'] * 2 + 1, y=s['y'] * 2 + 1, cx=round(com[i][1]), cy=round(com[i][0]), a=round(float(area[i])), t=ter, f=round(max(.08, fert), 2), h=round(Hh), rv=round(R_, 2), co=int(i + 1 in coastal), w=s['w'], g=s['reg'], o=s['o'], c=s['c'], r=s['r']))
wst = [dict(x=round(com[N + j][1]), y=round(com[N + j][0]), a=round(float(area[N + j]))) for j in range(nw)]
json.dump(dict(W=W, H=H, lon0=LON0, lon1=LON1, latN=LATN, ymin=-4.0, ymax=12.0, prov=P, waste=wst, seas=seas, adj=[[a, b, c] for (a, b), c in sorted(adj.items()) if c >= 2 and a <= N and b <= N], sadj=[[a, b] for (a, b), c in sorted(sadj.items()) if a <= N and c >= 2], ssadj=[[int(a), int(b)] for a, b in sorted(ssadj)], strait=sorted([int(a), int(b)] for a, b in strait)), open(OUT + '/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter as C
log('terrain', C(p['t'] for p in P), 'edges', len(adj), 'straits', len(strait)); log('area min', min(area[:N]), 'max', max(area[:N]))
# превью
rngc = np.random.default_rng(1).integers(60, 230, (T + 1, 3)); rngc[N + 1:] = 120
pv = rngc[i1[::3, ::3]]; pv[coast[::3, ::3] < 0] = (40, 80, 120); pv[dd[::3, ::3] < 1.2] = 0; pv[coast[::3, ::3] < 0] = (40, 80, 120)
Image.fromarray(pv.astype(np.uint8)).save(SRC + '/prov_prev.png')
