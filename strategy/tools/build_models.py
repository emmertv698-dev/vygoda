#!/usr/bin/env python3
"""Модели городов, кораблей и гонцов: 0 A.D. (Wildfire Games, CC BY-SA 3.0) и KayKit (CC0) → один набор с общим массивом текстур.
python build_models.py <путь к 0ad/binaries/data/mods/public/art> <папка KayKit> <папка для промежуточных данных>
Средневековый набор: python build_models.py <0ad/…/art> <millennium/art> <папка> med  (Millennium A.D., The Council of Modders, CC BY-SA 3.0)"""
import sys, os, json, re, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dae import Art, load
from PIL import Image
ART, KAY, OUT = sys.argv[1:4]; MED = len(sys.argv) > 4; A = Art([KAY, *ART.split(':')] if MED else ART); os.makedirs(OUT, exist_ok=True)
S = 'structures/'
# стиль: {роль: [(актор, вариант, масштаб)]}
SETS = {
 'roman': dict(center=[('romans/civic_centre', 0)], temple=[('romans/temple_mars', 0)], house=[('romans/house', 0), ('romans/house', 1), ('romans/house', 2), ('romans/house', 3)], fort=[('romans/fortress', 0)], wonder=[('romans/amphitheater_pompeii', 0)]),
 'greek': dict(center=[('hellenes/civic_centre_new', 0)], temple=[('hellenes/temple_b', 0)], house=[('hellenes/house', 0), ('hellenes/house', 1), ('hellenes/house', 2)], fort=[('hellenes/fortress_up', 0)], wonder=[('hellenes/temple_epic', 0)]),
 'celtic': dict(center=[('gauls/civic_centre', 0)], temple=[('britons/temple', 0)], house=[('britons/house', 0), ('gauls/house', 1), ('britons/house', 2), ('gauls/house', 3)], fort=[('britons/fortress', 0)], wonder=[('gauls/wonder', 0)]),
 'iberian': dict(center=[('iberians/civic_center', 0)], temple=[('iberians/temple', 0)], house=[('iberians/house', 0), ('iberians/house', 1), ('iberians/house', 2)], fort=[('iberians/fortress', 0)], wonder=[('iberians/wonder', 0)]),
 'punic': dict(center=[('carthaginians/government_centre', 0)], temple=[('carthaginians/temple_big', 0)], house=[('carthaginians/house', 0), ('carthaginians/house', 1), ('carthaginians/apartment', 0)], fort=[('carthaginians/fortress', 0)], wonder=[('carthaginians/wonder', 0)]),
 'persian': dict(center=[('persians/palace', 0)], temple=[('persians/temple', 0)], house=[('persians/house', 0), ('persians/house', 1), ('persians/house', 2)], fort=[('persians/fortress', 0)], wonder=[('persians/apadana', 0)]),
 'egyptian': dict(center=[('ptolemies/civic_centre', 0)], temple=[('ptolemies/temple', 0)], house=[('ptolemies/house', 0), ('ptolemies/house', 3), ('ptolemies/house', 6)], fort=[('ptolemies/fortress', 0)], wonder=[('ptolemies/lighthouse', 0)]),
 'kushite': dict(center=[('kushites/civic_centre_kush', 0)], temple=[('kushites/temple_amun', 0)], house=[('kushites/house', 0), ('kushites/house', 1), ('kushites/house', 2)], fort=[('kushites/fortress', 0)], wonder=[('kushites/pyramid_large', 0)]),
 'indian': dict(center=[('mauryas/palace', 0)], temple=[('mauryas/temple', 0)], house=[('mauryas/house', 0), ('mauryas/house', 1), ('mauryas/house', 2)], fort=[('mauryas/fortress', 0)], wonder=[('mauryas/big_stupa', 0)]),
 'nomad': dict(center=[('tent_big', 0)], temple=[('tent_kush', 0)], house=[('tent_arab', 0), ('tent_big', 0)], fort=[('tent_arab', 0)], wonder=[('tent_big', 0)]),
}
MSET = {
 'latin': dict(center=[('carolingian/civil_centre', 0)], temple=[('carolingian/church', 0), ('carolingian/lorsch_abbey', 0)], house=[('carolingian/house', 0), ('carolingian/house', 1), ('anglo/house', 0), ('anglo/house', 1)], fort=[('carolingian/mayenne', 0)], wonder=[('carolingian/wonder', 0)]),
 'norse': dict(center=[('norse/jarls_hold', 0)], temple=[('norse/temple', 0)], house=[('norse/house', 0), ('norse/house', 1), ('norse/longhouse', 0)], fort=[('norse/defense_tower', 0)], wonder=[('norse/longhouse', 0)]),
 'byz': dict(center=[('byzantines/civic_center', 0)], temple=[('byzantines/temple', 0), ('byzantines/temple_02', 0)], house=[('byzantines/house', 0), ('byzantines/house', 1), ('byzantines/house', 2)], fort=[('byzantines/fortress', 0)], wonder=[('byzantines/wonder', 0)]),
 'rus': dict(center=[('rus/civic_center', 0)], temple=[('rus/temple', 0)], house=[('rus/house', 0), ('rus/house', 1), ('rus/house', 2)], fort=[('rus/fortress', 0)], wonder=[('rus/palace', 0)]),
 'umay': dict(center=[('umayyads/civic_center', 0)], temple=[('umayyads/temple', 0)], house=[('umayyads/house', 0), ('umayyads/house', 1), ('umayyads/house', 2)], fort=[('umayyads/fortress', 0)], wonder=[('umayyads/palace', 0)]),
}
if MED: SETS = MSET
MISC = {'ship': 'romans/merchantman', 'ship2': 'ptolemies/merchant_ship', 'longship': 'viking/longship'}
DROP = re.compile(r'water|props/(shield|helmet|head|vase|basket|prop_weap|iber_prop_sh)|skeletal/celt|giantcane|stonequarry|kush_statue|hele_gate|wood_c|tent_greek')
tex, texid = [], {}
def texture(rel, root=ART + '/textures/skins/'):
    k = rel
    if k in texid: return texid[k]
    f = rel if rel.startswith('/') else A.f('textures/skins/' + rel) if MED else root + rel
    if not os.path.exists(f):
        for e in ('.png', '.dds', '.jpg'):
            if os.path.exists(os.path.splitext(f)[0] + e): f = os.path.splitext(f)[0] + e; break
        else: print('нет текстуры', rel); return 0
    im = Image.open(f).convert('RGBA').resize((512, 512), Image.LANCZOS); texid[k] = len(tex); tex.append(im); return texid[k]
aoc = {}
def ao_at(rel, uv):
    if rel not in aoc:
        f = A.f('textures/skins/' + rel); aoc[rel] = np.asarray(Image.open(f).convert('L').resize((256, 256), Image.BOX)).astype(float) / 255 if os.path.exists(f) else None
    a = aoc[rel]
    if a is None: return np.ones(uv.shape[:2])
    u = np.clip((uv[..., 0] % 1.0001 * 255), 0, 255).astype(int); v = np.clip((1 - uv[..., 1] % 1.0001) * 255, 0, 255).astype(int); return a[v, u]
models = {}
def emit(name, parts, scale=1.0, cut=-1.2):
    P, N, U, L, F, O = [], [], [], [], [], []
    for p, n, uv, uv2, base, ao, mat in parts:
        if not base or DROP.search(base): continue
        k = (p[..., 1].max(1) > cut)
        if not k.any(): continue
        p, n, uv = p[k], n[k], uv[k]
        t = texture(base); fl = 2 if mat.startswith('player') else 1 if 'trans' in mat and not mat.startswith('no_') else 0
        o = ao_at(ao, uv2[k]) if ao and uv2 is not None and '_ao' in mat else np.ones(p.shape[:2])
        P.append(p * scale); N.append(n); U.append(np.stack([uv[..., 0], 1 - uv[..., 1]], -1)); L.append(np.full(p.shape[:2], t)); F.append(np.full(p.shape[:2], fl)); O.append(o)
    if not P: print('пусто', name); return
    P, N, U, L, F, O = [np.concatenate(q) for q in (P, N, U, L, F, O)]
    U = U - np.floor(U.min(1, keepdims=True))
    N = N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)
    c = (P.reshape(-1, 3).min(0) + P.reshape(-1, 3).max(0)) / 2; P[..., 0] -= c[0]; P[..., 2] -= c[2]
    with open(f'{OUT}/{name}.raw', 'wb') as f:
        for q, t in ((P, np.float32), (N, np.float32), (U, np.float32), (L, np.uint8), (F, np.uint8), (np.clip(O, 0, 1) * 255, np.uint8)): f.write(np.ascontiguousarray(q).astype(t).tobytes())
    models[name] = len(P)
def gltf(path):
    import base64
    d = json.load(open(path)); dr = os.path.dirname(path); bufs = [open(os.path.join(dr, b['uri']), 'rb').read() for b in d['buffers']]
    CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = d['accessors'][i]; bv = d['bufferViews'][a['bufferView']]; o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); t = CT[a['componentType']]; n = NC[a['type']]
        st = bv.get('byteStride', 0) or n * np.dtype(t).itemsize
        raw = np.frombuffer(bufs[bv['buffer']], np.uint8)[o:o + st * (a['count'] - 1) + n * np.dtype(t).itemsize]
        if st == n * np.dtype(t).itemsize: return raw.view(t).reshape(-1, n)
        return np.stack([raw[k * st:k * st + n * np.dtype(t).itemsize].view(t) for k in range(a['count'])])
    out = []
    def walk(i, M):
        n = d['nodes'][i]; L_ = np.eye(4)
        if 'matrix' in n: L_ = np.array(n['matrix']).reshape(4, 4).T
        else:
            if 'scale' in n: L_ = np.diag(list(n['scale']) + [1]) @ L_
            if 'rotation' in n:
                x, y, z, w = n['rotation']; R = np.eye(4); R[:3, :3] = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]; L_ = R @ L_
            if 'translation' in n: T = np.eye(4); T[:3, 3] = n['translation']; L_ = T @ L_
        M = M @ L_
        if 'mesh' in n:
            for p in d['meshes'][n['mesh']]['primitives']:
                at = p['attributes']; ix = acc(p['indices']).ravel().astype(int).reshape(-1, 3)
                pos, nor, uv = acc(at['POSITION']).astype(float)[ix], acc(at['NORMAL']).astype(float)[ix], acc(at['TEXCOORD_0']).astype(float)[ix]
                img = d['images'][d['textures'][d['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['uri']
                uv = np.stack([uv[..., 0], 1 - uv[..., 1]], -1)
                out.append((pos @ M[:3, :3].T + M[:3, 3], nor @ M[:3, :3].T, uv, None, os.path.join(dr, img), None, 'no_trans'))
        for c in n.get('children', []): walk(c, M)
    for r in d['scenes'][d.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    return out
for st, roles in SETS.items():
    for role, lst in roles.items():
        for i, (a, pick) in enumerate(lst):
            try: emit(f'{st}_{role}{i}', A.actor(S + a + '.xml', pick))
            except Exception as e: print('!!', st, role, a, repr(e)[:200])
if MED: MISC = {'trade': 'byzantines/merchant_ship', 'war': 'byzantines/dromon_warship', 'knarr': 'norse/knarr'}
for n, a in MISC.items(): emit(n, A.actor(S + a + '.xml'), cut=-9)
def more():
    emit('horse', A.actor('fauna/horse_bay_01.xml') or [(p, n, a, b, 'skeletal/horse_bay_01.png', None, 'no_trans') for p, n, a, b in load(ART + '/meshes/skeletal/horse.dae')[0]], cut=-9)
    emit('camel', [(p, n, a, b, 'skeletal/animal_camel_a.png', None, 'no_trans') for p, n, a, b in load(ART + '/meshes/skeletal/camel.dae')[0]], cut=-9)
    MH = [os.path.join(r, f) for r, _, fs in os.walk(KAY) for f in fs if f.endswith('.gltf')]
    kf = lambda n: next(p for p in MH if p.endswith('/' + n + '.gltf'))
    hexs, city = 15.0, 14.0
    K = {'medieval': dict(center=['building_castle_neutral', 'building_castle_blue'], temple=['building_church_blue'], house=['building_home_A_blue', 'building_home_B_blue', 'building_tavern_blue', 'building_windmill_blue'], fort=['building_tower_A_blue'], wonder=['building_castle_blue'])}
    for role, l in K['medieval'].items():
        i = 0
        for n in l:
            try: emit(f'medieval_{role}{i}', gltf(kf(n)), hexs); i += 1
            except StopIteration: pass
    for role, l in dict(center=['building_H_withoutBase'], temple=['building_G_withoutBase'], house=['building_A_withoutBase', 'building_B_withoutBase', 'building_C_withoutBase', 'building_D_withoutBase', 'building_E_withoutBase', 'building_F_withoutBase'], fort=['watertower'], wonder=['building_H_withoutBase']).items():
        for i, n in enumerate(l): emit(f'modern_{role}{i}', gltf(kf(n)), city)
if not MED: more()
cols = 8; rows = -(-len(tex) // cols); C = Image.new('RGB', (cols * 512, rows * 512)); M = Image.new('L', (cols * 256, rows * 256), 255)
for i, t in enumerate(tex): C.paste(t.convert('RGB'), (i % cols * 512, i // cols * 512)); M.paste(t.getchannel('A').resize((256, 256), Image.LANCZOS), (i % cols * 256, i // cols * 256))
C.save(OUT + '/bld_c.jpg', quality=84); M.save(OUT + '/bld_a.png', optimize=True)
json.dump(dict(models=models, layers=len(tex), cols=cols, rows=rows, tex=list(texid)), open(OUT + '/list.json', 'w')); print(len(models), 'моделей', sum(models.values()), 'треугольников', len(tex), 'текстур')
