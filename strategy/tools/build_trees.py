#!/usr/bin/env python3
"""Деревья 0 A.D. → атлас импосторов (цвет+альфа и нормали), растеризация с 4x сглаживанием.
python build_trees.py <art 0ad> <папка вывода>"""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dae import Art
from PIL import Image
from numba import njit
from scipy import ndimage as ndi
ART, OUT = sys.argv[1:3]; A = Art(ART); CELL, SS = 256, 4
SP = ['fir_tree', 'pine', 'oak', 'euro_birch_tree', 'pine_maritime', 'mediterranean_cypress', 'palm_date', 'acacia']
@njit(cache=True)
def raster(P, U, N, L, tex, W, zb, col, nrm):
    for t in range(P.shape[0]):
        a, b, c = P[t, 0], P[t, 1], P[t, 2]
        d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(d) < 1e-9: continue
        x0, x1 = max(0, int(min(a[0], b[0], c[0]))), min(W - 1, int(max(a[0], b[0], c[0])) + 1); y0, y1 = max(0, int(min(a[1], b[1], c[1]))), min(W - 1, int(max(a[1], b[1], c[1])) + 1)
        T = tex[L[t]]; h, w = T.shape[0], T.shape[1]
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + .5, y + .5
                u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / d; v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / d; q = 1 - u - v
                if u < 0 or v < 0 or q < 0: continue
                z = u * a[2] + v * b[2] + q * c[2]
                if z <= zb[y, x]: continue
                s = u * U[t, 0, 0] + v * U[t, 1, 0] + q * U[t, 2, 0]; r = u * U[t, 0, 1] + v * U[t, 1, 1] + q * U[t, 2, 1]
                i = int((s % 1.0) * w) % w; j = int((1 - r % 1.0) * h) % h
                if T[j, i, 3] < 110: continue
                zb[y, x] = z
                for k in range(3): col[y, x, k] = T[j, i, k]; nrm[y, x, k] = u * N[t, 0, k] + v * N[t, 1, k] + q * N[t, 2, k]
C = np.zeros((CELL * 2, CELL * 8, 4), np.uint8); NM = np.zeros((CELL * 2, CELL * 8, 3), np.uint8)
for si, sp in enumerate(SP):
    for var in range(2):
        parts = [q for q in A.actor(f'flora/trees/{sp}.xml', var) if q[4]]
        names = sorted({q[4] for q in parts}); tx = []
        for n in names:
            f = ART + '/textures/skins/' + n
            if not os.path.exists(f): f = os.path.splitext(f)[0] + ('.png' if f.endswith('dds') else '.dds')
            tx.append(np.asarray(Image.open(f).convert('RGBA').resize((512, 512), Image.LANCZOS)).copy())
        P = np.concatenate([q[0] for q in parts]); N = np.concatenate([q[1] for q in parts]); U = np.concatenate([q[2] for q in parts]); Li = np.concatenate([np.full(len(q[0]), names.index(q[4])) for q in parts])
        ry = .6 + var * 2.2; R = np.array([[np.cos(ry), 0, np.sin(ry)], [0, 1, 0], [-np.sin(ry), 0, np.cos(ry)]]); P = P @ R.T
        top = P[..., 1].max(); ctr = np.array([0, top * .45, 0]); NN = P - ctr; NN /= np.maximum(np.linalg.norm(NN, axis=-1, keepdims=True), 1e-6); NN[..., 1] = NN[..., 1] * .7 + .45
        a = np.radians(38); cp, s_ = np.cos(a), np.sin(a)
        X, Y, Z = P[..., 0], P[..., 1] * cp - P[..., 2] * s_, P[..., 1] * s_ + P[..., 2] * cp
        m = P[..., 1] > -.2; W = CELL * SS; ext = max(np.abs(X[m]).max() * 2, top * cp + 2) * 1.04; k = W / ext
        Q = np.stack([X * k + W / 2, W - (Y + 1.0) * k, Z], -1)
        zb = np.full((W, W), -1e9); col = np.zeros((W, W, 3), np.float64); nr = np.zeros((W, W, 3), np.float64)
        raster(Q, U, NN, Li.astype(np.int64), np.stack(tx), W, zb, col, nr)
        al = (zb > -1e8).astype(float); hgt = np.linspace(1.12, .62, W)[:, None]
        ix = ndi.distance_transform_edt(al == 0, return_distances=False, return_indices=True); col = col[ix[0], ix[1]] * hgt[..., None]; nr = nr[ix[0], ix[1]]
        box = lambda v: v.reshape(CELL, SS, CELL, SS, -1).mean((1, 3))
        c2, n2, a2 = box(col), box(nr), box(al[..., None]); n2 /= np.maximum(np.linalg.norm(n2, axis=-1, keepdims=True), 1e-6)
        s = (slice(var * CELL, (var + 1) * CELL), slice(si * CELL, (si + 1) * CELL))
        C[s] = np.concatenate([c2, a2 * 255], -1).clip(0, 255).astype(np.uint8); NM[s] = ((n2 * .5 + .5) * 255).clip(0, 255).astype(np.uint8)
        print(sp, var, len(P), 'покрытие', round(float(a2.mean()), 2), 'размер', round(float(ext), 1))
rgb = Image.fromarray(C[..., :3]); rgb.save(OUT + '/trees_c.jpg', quality=88, subsampling=0); Image.fromarray(C[..., 3]).save(OUT + '/trees_a.png', optimize=True); Image.fromarray(NM).save(OUT + '/trees_n.jpg', quality=85, subsampling=0)
bg = Image.new('RGB', (CELL * 8, CELL * 2), (96, 118, 70)); bg.paste(rgb, (0, 0), Image.fromarray(C[..., 3])); bg.save(sys.argv[3] if len(sys.argv) > 3 else '/tmp/trees_prev.png')
