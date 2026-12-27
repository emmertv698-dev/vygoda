#!/usr/bin/env python3
"""Анимированные отряды: 0 A.D. (Wildfire Games) и Millennium A.D. (The Council of Modders), CC BY-SA 3.0.
Скелетная анимация запекается в положения вершин по кадрам; дальше pack_units.mjs упрощает сетки и пишет текстуру кадров.
python build_units.py <0ad/binaries/data/mods/public/art, можно несколько через двоеточие> <millennium/art> <папка для промежуточных данных>"""
import sys, os, re, json, functools, numpy as np, xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dae import NS, fl, node_matrix, load
from PIL import Image
ART, MAD, OUT = sys.argv[1:4]; ROOTS = [os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art'), MAD, *ART.split(':')]; os.makedirs(OUT, exist_ok=True)
A = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1.]])   # Z вверх -> Y вверх
find = lambda rel: next((f'{r}/{rel}' for r in ROOTS if os.path.exists(f'{r}/{rel}')), None)
def mesh_path(rel): return find('meshes/' + rel if rel.endswith('.dae') else 'meshes/' + rel + '.dae')
class Dae:
    """узлы, скин и каналы анимации"""
    def __init__(s, path):
        r = ET.parse(path).getroot(); s.ids = {e.get('id'): e for e in r.iter() if e.get('id')}; s.r = r; s.par = {}; s.loc = {}; s.name = {}; s.order = []
        up = r.find(f'.//{NS}up_axis'); s.A = A if up is not None and up.text.strip() == 'Z_UP' else np.eye(4)
        def walk(n, p):
            i = n.get('id') or n.get('name'); s.par[i] = p; s.loc[i] = n; s.name[i] = n.get('name') or n.get('sid') or i; s.order.append(i)
            for c in n.findall(NS + 'node'): walk(c, i)
        for v in r.iter(NS + 'visual_scene'):
            for n in v.findall(NS + 'node'): walk(n, None)
        s.byname = {}
        for i in s.order: s.byname.setdefault(s.name[i].lower(), i); sid = s.loc[i].get('sid'); s.byname.setdefault((sid or '').lower(), i)
        s.ch = {}; s.dur = 0
        for an in r.iter(NS + 'animation'):
            sm = {q.get('id'): q for q in an.findall(NS + 'sampler')}
            for c in an.findall(NS + 'channel'):
                t = c.get('target'); nd, sub = t.split('/', 1) if '/' in t else (t, ''); q = sm.get(c.get('source')[1:])
                if q is None or nd not in s.loc: continue
                inp = {i.get('semantic'): i.get('source')[1:] for i in q.findall(NS + 'input')}
                if 'INPUT' not in inp or 'OUTPUT' not in inp: continue
                T = s.arr(inp['INPUT']).ravel(); O = s.arr(inp['OUTPUT'])
                if not len(T): continue
                s.ch.setdefault(nd, []).append((sub, T, O)); s.dur = max(s.dur, T[-1]) if O.size // len(T) == 16 else s.dur
    def arr(s, i):
        e = s.ids[i]; a = e.find(NS + 'float_array'); return fl(a.text or '') if a is not None else np.zeros(0)
    def local(s, i, t):
        if t is not None:
            for sub, T, O in s.ch.get(i, []):
                if O.size == len(T) * 16:
                    M = O.reshape(-1, 16); k = np.searchsorted(T, t); 
                    if k <= 0: m = M[0]
                    elif k >= len(T): m = M[-1]
                    else: f = (t - T[k - 1]) / max(1e-9, T[k] - T[k - 1]); m = M[k - 1] * (1 - f) + M[k] * f
                    return m.reshape(4, 4)
        return node_matrix(s.loc[i])
    def world(s, t=None):
        W = {}
        for i in s.order: W[i] = (W[s.par[i]] if s.par[i] else np.eye(4)) @ s.local(i, t)
        return W
    def tcs(s):
        for L in s.ch.values():
            for sub, T, O in L:
                if O.size == len(T) * 16: yield T
D = functools.lru_cache(maxsize=None)(Dae)
def skins(path):
    """[(bind_shape, имена костей, обратные матрицы, веса N×4, индексы N×4, tris(pos idx, nor, uv))]"""
    d = D(path); out = []
    for c in d.r.iter(NS + 'controller'):
        sk = c.find(NS + 'skin')
        if sk is None: continue
        b = sk.find(NS + 'bind_shape_matrix'); B = fl(b.text).reshape(4, 4) if b is not None else np.eye(4); J = {i.get('semantic'): i.get('source')[1:] for i in sk.find(NS + 'joints')}
        ja = d.ids[J['JOINT']]; na = ja.find(NS + 'Name_array'); na = na if na is not None else ja.find(NS + 'IDREF_array'); names = na.text.split(); IB = d.arr(J['INV_BIND_MATRIX']).reshape(-1, 4, 4)
        vw = sk.find(NS + 'vertex_weights'); inp = {i.get('semantic'): (int(i.get('offset')), i.get('source')[1:]) for i in vw.findall(NS + 'input')}; WT = d.arr(inp['WEIGHT'][1]); vc = np.array(vw.find(NS + 'vcount').text.split(), int); v = np.array(vw.find(NS + 'v').text.split(), int).reshape(-1, 2)
        wi = np.zeros((len(vc), 6), int); ww = np.zeros((len(vc), 6)); o = 0
        for k, n in enumerate(vc):
            q = v[o:o + n]; o += n; w = WT[q[:, inp['WEIGHT'][0]]]; j = q[:, inp['JOINT'][0]]; s = np.argsort(-w)[:6]; wi[k, :len(s)] = j[s]; ww[k, :len(s)] = w[s]
        ww /= np.maximum(ww.sum(1, keepdims=True), 1e-9); g = d.ids[sk.get('source')[1:]]; me = g.find(NS + 'mesh'); T = []
        def src(u):
            e = d.ids[u[1:]]
            if e.tag == NS + 'vertices': return src(next(i.get('source') for i in e if i.get('semantic') == 'POSITION'))
            ac = e.find(f'.//{NS}accessor'); return d.arr(u[1:]).reshape(-1, int(ac.get('stride', 1)))
        for p in list(me):
            t = p.tag.replace(NS, '')
            if t not in ('triangles', 'polylist', 'polygons'): continue
            ip = [(i.get('semantic'), i.get('source'), int(i.get('offset'))) for i in p.findall(NS + 'input')]; st = max(i[2] for i in ip) + 1; ps = [np.array((q.text or '').split(), int) for q in p.findall(NS + 'p')]
            if not ps or not len(ps[0]): continue
            if t == 'triangles': ix = ps[0].reshape(-1, 3, st)
            else:
                if t == 'polylist':
                    vv = np.array(p.find(NS + 'vcount').text.split(), int); fr = ps[0].reshape(-1, st); o = 0; pol = []
                    for n in vv: pol.append(fr[o:o + n]); o += n
                else: pol = [q.reshape(-1, st) for q in ps]
                ix = np.array([q[[0, i, i + 1]] for q in pol for i in range(1, len(q) - 1)])
            get = lambda s: next((i for i in ip if i[0] == s), None); V = src(get('VERTEX')[1])[:, :3]; vi = ix[..., get('VERTEX')[2]]; n = get('NORMAL'); u = get('TEXCOORD')
            T.append((V, vi, src(n[1])[:, :3][ix[..., n[2]]] if n else None, src(u[1])[:, :2][ix[..., u[2]]] if u else np.zeros(vi.shape + (2,))))
        out.append((B, names, IB, wi, ww, T))
    return out
# ---- актёры ----
BAD = re.compile(r'garrison|decal|projectile|destruct|smoke|fire|particle|gather|carry|fruit|meat|grain|wood_|ore|rock|sheath|quiver|cape|knot|tail|hair|horn', re.I)
def variant(v, out, last=False):
    if v.get('file'):
        f = find('variants/' + v.get('file'))
        if f: variant(ET.parse(f).getroot(), out)
    m = v.find('mesh')
    if m is not None and m.text: out['mesh'] = m.text.strip()
    for t in v.findall('textures/texture'): out['tex'][t.get('name')] = t.get('file')
    for p in v.findall('props/prop'):
        if p.get('actor'): out['props'][p.get('attachpoint')] = out['props'].get(p.get('attachpoint'), []) + [p.get('actor')]
        else: out['props'].pop(p.get('attachpoint'), None)
    for an in v.findall('animations/animation'): out['anim'].setdefault(an.get('name').lower(), []).append(an.get('file'))
def actor(path, pick):
    f = find('actors/' + path)
    if not f: return None
    r = ET.parse(f).getroot(); r = r if r.tag == 'actor' else r.find('.//actor'); out = dict(mesh=None, tex={}, props={}, anim={}, mat=(r.findtext('material') or 'default.xml').strip())
    for gi, g in enumerate(r.findall('group')):
        vs = [v for v in g.findall('variant') if float(v.get('frequency', 0)) > 0] or [v for v in g.findall('variant') if len(g.findall('variant')) == 1]
        if vs: variant(vs[(pick * 7 + gi * 3) % len(vs) if pick else 0], out)
        for v in g.findall('variant'):   # смерть и бой лежат в отдельных вариантах
            if v.get('file') and not float(v.get('frequency', 0) or 0):
                q = dict(mesh=None, tex={}, props={}, anim={}); variant(v, q)
                for k, a in q['anim'].items(): out['anim'].setdefault(k, a)
    return out
tex, texid = [], {}
def texture(rel):
    if rel in texid: return texid[rel]
    f = find('textures/skins/' + rel)
    if not f:
        for e in ('.png', '.dds'):
            f = f or find('textures/skins/' + os.path.splitext(rel)[0] + e)
    if not f: print('  нет текстуры', rel); texid[rel] = 0; return 0
    texid[rel] = len(tex); tex.append(Image.open(f).convert('RGBA')); return texid[rel]
def yup(p, n): return p @ A[:3, :3].T, n @ A[:3, :3].T
def parts(act, pick, clip, times, M=None, depth=0, over={}, drop=None):
    """→ [(P[F,T,3,3], N, uv, layer, flag)] для списка моментов времени; clip — файл анимации скелета этого актёра"""
    a = act if isinstance(act, dict) else actor(act, pick)
    if not a: return []
    F = len(times); M = M if M is not None else [np.eye(4)] * F; res = []; mp = a['mesh'] and mesh_path(a['mesh']); W = None
    if mp:
        d = D(mp); sk = skins(mp); base = a['tex'].get('baseTex'); fg = 2 if a['mat'].startswith('player') else 1 if 'trans' in a['mat'] and not a['mat'].startswith('no_') else 0
        an = D(find('animation/' + clip)) if clip and find('animation/' + clip) else None
        if an: W = [an.world(t) for t in times]
        rest = d.world()
        if sk and an:
            for B, names, IB, wi, ww, T in sk:
                S = []
                for f in range(F):
                    m = np.zeros((len(names), 4, 4))
                    for j, nm in enumerate(names):
                        i = an.byname.get(nm.lower()); m[j] = (W[f][i] if i else rest.get(d.byname.get(nm.lower()), np.eye(4))) @ IB[j]
                    S.append(M[f] @ A @ np.einsum('vk,vkij->vij', ww, m[wi]) @ B)
                for V, vi, nr, uv in T:
                    H = np.c_[V, np.ones(len(V))]; P = np.stack([np.einsum('vij,vj->vi', s, H)[:, :3] for s in S]); 
                    if nr is None: g = np.cross(V[vi[:, 1]] - V[vi[:, 0]], V[vi[:, 2]] - V[vi[:, 0]]); nr = np.repeat(g[:, None], 3, 1)
                    Nn = np.stack([np.einsum('tcij,tcj->tci', s[:, :3, :3][vi], nr) for s in S])
                    res.append((P[:, vi][:, :, ::-1], Nn[:, :, ::-1], uv[:, ::-1], base, fg))
        else:
            for p, n, u, u2 in load(mp)[0]:
                if 'gastraphetes' in a['mesh'] and 'custom' in TRIM: k = np.abs(p[..., 0]).max(1) < .24; p, n, u = p[k] * [1, 1.3, 1], n[k], u[k]   # мушкет: ложе без лука
                res.append((np.stack([p @ m[:3, :3].T + m[:3, 3] for m in M]), np.stack([n @ np.linalg.inv(m[:3, :3]) for m in M]), u, base, fg))
        if depth < 3:
            for ap, acts in a['props'].items():
                for q in acts:
                    if BAD.search(q) or (drop and drop.search(q)): continue
                    q = over.get(ap, q); k = (ap or 'root').lower(); pn = next((d.byname[z] for z in ('prop_' + k, 'prop-' + k) if z in d.byname), None)
                    if k == 'root': PM = M; cl = clip
                    else:
                        cl = None; bone = d.par[pn] if pn else d.byname.get(k)
                        if not bone: continue
                        L = np.linalg.inv(rest[bone]) @ rest[pn] if pn else np.eye(4); bn = d.name[bone].lower()
                        PM = [M[f] @ A @ ((W[f][an.byname[bn]] if an and bn in an.byname else rest[bone]) @ L) @ A for f in range(F)]
                    b = actor(q, pick)
                    if not b: continue
                    if k.startswith('rider'): res += parts(b, pick, RID[0], RID[1], PM, depth + 1, over, drop); continue
                    res += parts(b, pick, cl, times, PM, depth + 1, over, drop)
    return res
RID = [None, None]; TRIM = ['']
def clipfile(a, *names):
    for n in names:
        for k in (n, n.lower()):
            L = [q for q in a['anim'].get(k, []) if q and find('animation/' + q)]
            if L: return L[0]
    return None
def frames(clip, n, loop):
    d = D(find('animation/' + clip)); T = next(d.tcs()); t0, t1 = T[0], T[-1]; return [t0 + (t1 - t0) * k / (n if loop else n - 1) for k in range(n)], t1 - t0
C = [('idle', 6, 1, ('idle',)), ('walk', 12, 1, ('walk', 'run')), ('attack', 12, 1, ('attack_melee', 'attack_ranged', 'attack_capture')), ('death', 8, 0, ('death',))]
units = {}
def emit(name, act, pick=0, scale=1.0, over={}, drop=None, clips={}, rclips={}, ranged=False, tint=None):
    a = actor(act, pick); assert a, act; TRIM[0] = 'custom' if act.startswith('custom/') else ''
    rid = next((actor(q, pick) for ap, L in a['props'].items() if ap and ap.startswith('rider') for q in L), None); FR = []; info = {}; U = None
    for cn, n, loop, keys in C:
        ks = (('attack_ranged',) + keys) if cn == 'attack' and ranged else keys; cf = clips.get(cn) or clipfile(a, *ks); 
        if not cf: cf = clips.get('idle') or clipfile(a, 'idle')
        ts, dur = frames(cf, n, loop)
        if rid:
            rf = rclips.get(cn) or clipfile(rid, *ks) or rclips.get('idle') or clipfile(rid, 'idle'); rt, _ = frames(rf, n, loop); RID[0], RID[1] = rf, rt
        L = parts(a, pick, cf, ts, None, 0, over, drop); info[cn] = [cf.split('/')[-1], RID[0] and rid and RID[0].split('/')[-1]]
        if U is None: U = [(u, b, f) for _, _, u, b, f in L]
        if len(L) != len(U): print('  !! разное число частей', name, cn, len(L), len(U))
        FR.append((np.concatenate([p for p, *_ in L], 1), np.concatenate([n_ for _, n_, *_ in L], 1)))
    P = np.concatenate([f[0] for f in FR]) * scale; Nn = np.concatenate([f[1] for f in FR]); Nn /= np.maximum(np.linalg.norm(Nn, axis=-1, keepdims=True), 1e-9)
    uv = np.concatenate([np.stack([u[..., 0], 1 - u[..., 1]], -1) for u, _, _ in U]); uv -= np.floor(uv.min(1, keepdims=True) + 1e-4); la = np.concatenate([np.full(u.shape[:2], texture(b) if b else 0) for u, b, _ in U]); fl_ = np.concatenate([np.full(u.shape[:2], f) for u, _, f in U])
    with open(f'{OUT}/{name}.raw', 'wb') as f:
        for q, t in ((P, np.float32), (Nn, np.float32), (uv, np.float32), (la, np.uint8), (fl_, np.uint8)): f.write(np.ascontiguousarray(q).astype(t).tobytes())
    units[name] = dict(tris=P.shape[1], frames=P.shape[0]); b = P[0].reshape(-1, 3); print(name, P.shape[1], 'тр.', len(U), 'частей', 'высота', round(b[:, 1].max(), 2), info)
# ---- танк из Warzone 2100 (GPL v2+): корпус, гусеницы, башня из файлов PIE ----
def pie(path):
    L = open(path).read().split('\n'); tx = L[2].split(); pts, tr, con = [], [], []; i = 0; lv = 0
    while i < len(L):
        t = L[i].split()
        if not t: i += 1; continue
        if t[0] == 'LEVEL': lv = int(t[1])
        if t[0] == 'POINTS' and lv <= 1: n = int(t[1]); pts = [list(map(float, L[i + 1 + k].split()[:3])) for k in range(n)]; i += n
        elif t[0] == 'POLYGONS' and lv <= 1:
            n = int(t[1]); 
            for k in range(n):
                q = L[i + 1 + k].split(); f = int(q[0], 16); c = int(q[1]); ix = list(map(int, q[2:2 + c])); o = 2 + c + (4 if f & 0x4000 else 0); uv = list(map(float, q[o:o + 2 * c])); tr.append((ix, uv))
            i += n
        elif t[0] == 'CONNECTORS' and lv <= 1: n = int(t[1]); con = [list(map(float, L[i + 1 + k].split()[:3])) for k in range(n)]; i += n
        i += 1
    return np.array(pts), tr, con, tx[2]
def tank(name, wz, spec, scale):
    P, U, La = [], [], []; body = None
    for f, at in spec:
        pts, tr, con, tx = pie(f'{wz}/data/base/components/{f}'); off = np.array(at if not isinstance(at, int) else [body[at][0], body[at][2], body[at][1]]) if at is not None else np.zeros(3)
        if body is None and con: body = con
        if tx not in texid: texid[tx] = len(tex); tex.append(Image.open(f'{wz}/tp/{tx}').convert('RGBA'))
        big = max(max(u) for _, u in tr) > 1.5; k = 256 if big else 1
        for ix, uv in tr:
            for j in range(1, len(ix) - 1): q = [0, j, j + 1]; P.append(pts[[ix[z] for z in q]] + off); U.append([[uv[z * 2] / k, uv[z * 2 + 1] / k] for z in q]); La.append(texid[tx])
    P = np.array(P) * scale; P[..., 1] -= P[..., 1].min(); n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); F = sum(c[1] for c in C); T = len(P); Fr = np.repeat(P[None], F, 0).copy(); N_ = np.repeat(np.repeat(n[:, None], 3, 1)[None], F, 0)
    o = C[0][1] + C[1][1]
    for k in range(C[2][1]): Fr[o + k, :, :, 2] -= .35 * np.exp(-k * .7) * (k > 0)   # отдача
    uv = np.array(U)
    with open(f'{OUT}/{name}.raw', 'wb') as f:
        for q, t in ((Fr, np.float32), (N_, np.float32), (uv, np.float32), (np.repeat(np.array(La)[:, None], 3, 1), np.uint8), (np.zeros((T, 3)), np.uint8)): f.write(np.ascontiguousarray(q).astype(t).tobytes())
    units[name] = dict(tris=T, frames=F); print(name, T, 'тр.', P.reshape(-1, 3).min(0), P.reshape(-1, 3).max(0))
LIST = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'units.json')))
if len(sys.argv) > 5: LIST = []; tank('tank', sys.argv[5], [('bodies/drhbod09.pie', None), ('prop/prhltrk3.pie', None), ('prop/prhrtrk3.pie', None), ('weapons/trhcan.pie', 0), ('weapons/gnhcan.pie', 0)], .062)
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
for u in LIST:
    if only and u['id'] not in only: continue
    try: emit(u['id'], u['a'], u.get('pick', 0), u.get('s', 1.0), u.get('over', {}), re.compile(u['drop']) if u.get('drop') else None, u.get('clips', {}), u.get('rclips', {}), u.get('ranged', False))
    except Exception as e: import traceback; print('!!', u['id'], repr(e)[:300]); traceback.print_exc(limit=3)
SZ = 256; cols = 8; rows = -(-len(tex) // cols); I = Image.new('RGB', (cols * SZ, rows * SZ)); K = Image.new('L', (cols * SZ // 2, rows * SZ // 2), 255)
for i, t in enumerate(tex): I.paste(t.convert('RGB').resize((SZ, SZ), Image.LANCZOS), (i % cols * SZ, i // cols * SZ)); K.paste(t.getchannel('A').resize((SZ // 2, SZ // 2), Image.LANCZOS), (i % cols * SZ // 2, i // cols * SZ // 2))
I.save(OUT + '/unit_c.jpg', quality=84); K.save(OUT + '/unit_a.png', optimize=True)
json.dump(dict(units=units, layers=len(tex), cols=cols, rows=rows, clips=[[c[0], c[1], c[2]] for c in C], tex=list(texid)), open(OUT + '/list.json', 'w')); print(len(units), 'отрядов', len(tex), 'текстур')
