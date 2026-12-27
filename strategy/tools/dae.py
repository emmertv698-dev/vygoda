"""Минимальный читатель COLLADA + резолвер акторов 0 A.D. → треугольники с материалами."""
import xml.etree.ElementTree as ET, numpy as np, os, re, functools
NS = '{http://www.collada.org/2005/11/COLLADASchema}'
def fl(t): return np.array(t.split(), dtype=np.float64)
def node_matrix(n):
    M = np.eye(4)
    for c in n:
        t = c.tag.replace(NS, '')
        if t == 'matrix': M = M @ fl(c.text).reshape(4, 4)
        elif t == 'translate': T = np.eye(4); T[:3, 3] = fl(c.text); M = M @ T
        elif t == 'scale': S = np.diag(list(fl(c.text)) + [1]); M = M @ S
        elif t == 'rotate':
            x, y, z, a = fl(c.text); a = np.radians(a); v = np.array([x, y, z]); ln = np.linalg.norm(v)
            if ln < 1e-9: continue
            x, y, z = v / ln; c_, s_ = np.cos(a), np.sin(a); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
            R = np.eye(4); R[:3, :3] = np.eye(3) + s_ * K + (1 - c_) * K @ K; M = M @ R
    return M
@functools.lru_cache(maxsize=None)
def load(path):
    r = ET.parse(path).getroot()
    ids = {e.get('id'): e for e in r.iter() if e.get('id')}
    up = r.find(f'.//{NS}up_axis'); up = up.text.strip() if up is not None else 'Y_UP'
    un = r.find(f'.//{NS}asset/{NS}unit'); un = float(un.get('meter', 1)) if un is not None else 1
    def src(url):
        e = ids[url[1:]]
        if e.tag == NS + 'vertices': return src(next(i.get('source') for i in e if i.get('semantic') == 'POSITION'))
        a = e.find(NS + 'float_array'); acc = e.find(f'.//{NS}accessor'); st = int(acc.get('stride', 1)) if acc is not None else 3
        return fl(a.text or '').reshape(-1, st)
    tris = []; props = {}
    def geom(g, M):
        mesh = g.find(NS + 'mesh')
        if mesh is None: return
        for p in list(mesh):
            t = p.tag.replace(NS, '')
            if t not in ('triangles', 'polylist', 'polygons'): continue
            inp = [(i.get('semantic'), i.get('source'), int(i.get('offset')), i.get('set')) for i in p.findall(NS + 'input')]
            st = max(i[2] for i in inp) + 1
            ps = [np.array((q.text or '').split(), dtype=np.int64) for q in p.findall(NS + 'p')]
            if t == 'triangles': idx = ps[0].reshape(-1, 3, st) if ps and len(ps[0]) else None
            else:
                if t == 'polylist':
                    vc = np.array(p.find(NS + 'vcount').text.split(), dtype=int); flat = ps[0].reshape(-1, st); o = 0; polys = []
                    for v in vc: polys.append(flat[o:o + v]); o += v
                else: polys = [q.reshape(-1, st) for q in ps]
                out = [q[[0, i, i + 1]] for q in polys for i in range(1, len(q) - 1)]
                idx = np.array(out) if out else None
            if idx is None or not len(idx): continue
            get = lambda s: [i for i in inp if i[0] == s]
            V = src(get('VERTEX')[0][1])[:, :3]; pos = V[idx[..., get('VERTEX')[0][2]]]
            vn = get('NORMAL')
            if vn: nor = src(vn[0][1])[:, :3][idx[..., vn[0][2]]]
            else:
                f = np.cross(pos[:, 1] - pos[:, 0], pos[:, 2] - pos[:, 0]); nor = np.repeat(f[:, None], 3, 1)
            uvs = [src(i[1])[:, :2][idx[..., i[2]]] for i in get('TEXCOORD')]
            if not uvs: uvs = [np.zeros(pos.shape[:2] + (2,))]
            pos = pos @ M[:3, :3].T + M[:3, 3]; NM = np.linalg.inv(M[:3, :3]).T; nor = nor @ NM.T
            if np.linalg.det(M[:3, :3]) < 0: pos, nor, uvs = pos[:, ::-1], nor[:, ::-1], [u[:, ::-1] for u in uvs]
            tris.append((pos, nor, uvs[0], uvs[1] if len(uvs) > 1 else None))
    def walk(n, M):
        M = M @ node_matrix(n); nm = n.get('name') or n.get('id') or ''
        m = re.match(r'prop[-_](.+)', nm)
        if m: props[m.group(1).lower()] = M
        for c in n:
            t = c.tag.replace(NS, '')
            if t == 'instance_geometry' and c.get('url')[1:] in ids: geom(ids[c.get('url')[1:]], M)
            elif t == 'instance_controller' and c.get('url')[1:] in ids:
                sk = ids[c.get('url')[1:]].find(NS + 'skin')
                if sk is not None:
                    b = sk.find(NS + 'bind_shape_matrix'); B = fl(b.text).reshape(4, 4) if b is not None else np.eye(4)
                    geom(ids[sk.get('source')[1:]], B)
            elif t == 'node': walk(c, M)
    for vs in r.iter(NS + 'visual_scene'):
        for n in vs.findall(NS + 'node'): walk(n, np.eye(4))
        break
    # к системе Y вверх (0 A.D. внутри: x вправо, y вверх, z вперёд)
    A = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1.]]) if up == 'Z_UP' else np.eye(4)
    flip = up == 'Z_UP'
    S = np.diag([un, un, un, 1]) if abs(un - 1) > 1e-6 and un > .5 else np.eye(4)
    out = []
    for p, n, a, b in tris:
        p = p @ A[:3, :3].T; n = n @ A[:3, :3].T
        if flip: p, n, a = p[:, ::-1], n[:, ::-1], a[:, ::-1]; b = b[:, ::-1] if b is not None else None
        out.append((p, n, a, b))
    return out, {k: A @ m @ A.T for k, m in props.items()}

SKIP = re.compile(r'garrison|decal|projectile|destruct|foundation|special/common|dust|smoke|fire|particle|shadow|/units/|rally|flag_', re.I)
class Art:
    def __init__(s, art): s.roots = art if isinstance(art, list) else [art]
    def f(s, rel): return next((f'{r}/{rel}' for r in s.roots if os.path.exists(f'{r}/{rel}')), f'{s.roots[0]}/{rel}')
    def variant(s, v, out):
        if v.get('file'):
            f = s.f(f"variants/{v.get('file')}")
            if os.path.exists(f): s.variant(ET.parse(f).getroot(), out)
        m = v.find('mesh')
        if m is not None and m.text: out['mesh'] = m.text.strip()
        for t in v.findall('textures/texture'): out['tex'][t.get('name')] = t.get('file')
        for p in v.findall('props/prop'):
            if p.get('actor'): out['props'].setdefault(p.get('attachpoint'), []).append(p.get('actor'))
            else: out['props'].pop(p.get('attachpoint'), None)
        c = v.find('color')
        if c is not None and c.text: out['color'] = [int(q) / 255 for q in c.text.split()]
    def actor(s, path, pick=0, M=np.eye(4), depth=0, props=True):
        """→ список (pos,nrm,uv,uv2,base,ao,material)"""
        f = s.f(f'actors/{path}')
        if not os.path.exists(f): return []
        r = ET.parse(f).getroot()
        if r.tag != 'actor':
            a = r.find('.//actor'); 
            if a is None: return []
            r = a
        out = dict(mesh=None, tex={}, props={})
        for g in r.findall('group'):
            vs = [v for v in g.findall('variant') if float(v.get('frequency', 0)) > 0 and not re.search('destr|death|garrisoned$|winter|snow|autumn', v.get('name') or '', re.I)] or [v for v in g.findall('variant') if len(g.findall('variant')) == 1]
            if vs: s.variant(vs[pick % len(vs)], out)
        mat = (r.findtext('material') or 'default.xml').strip(); res = []
        pts = {}
        if out['mesh']:
            mf = s.f(f"meshes/{out['mesh']}" + ('' if out['mesh'].endswith('.dae') else '.dae'))
            if os.path.exists(mf):
                tr, pts = load(mf); NM = np.linalg.inv(M[:3, :3]).T
                for p, n, a, b in tr:
                    res.append((p @ M[:3, :3].T + M[:3, 3], n @ NM.T, a, b, out['tex'].get('baseTex'), out['tex'].get('aoTex'), mat))
        if props and depth < 3:
            for ap, acts in out['props'].items():
                for a in acts:
                    if SKIP.search(a): continue
                    P = pts.get((ap or 'root').lower(), np.eye(4) if (ap or 'root') == 'root' else None)
                    if P is None: continue
                    res += s.actor(a, pick, M @ P, depth + 1)
        return res
