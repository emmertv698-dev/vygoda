#!/usr/bin/env python3
# Вырезает головы портретов в один лист: python3 tools/build_heads.py  ->  assets/ui/heads.webp + src/data/heads.js
# Центр лица задан вручную в процентах кадра: у портретов разная композиция.
import glob, json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); C = 128; COL = 10
H = dict(arch=(37,14), capt=(36,40,38), cav=(40,12,30), chan1=(46,11), chan2=(53,13), chan3=(46,16), chan4=(49,14), chan5=(41,17), chan6=(36,17), chan7=(44,17), chan8=(46,16), east1=(54,13), east2=(54,11),
  east3=(47,13), east5=(82,30,32), eng=(37,35,34), env1=(44,13), env2=(43,15), env3=(48,13), guard=(51,22), king1=(49,14), king10=(41,15), king11=(49,15), king12=(46,36,38), king13=(53,14), king2=(43,15),
  king3=(44,14), king4=(42,14), king5=(51,13), king6=(51,14), king7=(58,14), king9=(66,13), mar1=(54,19), mar10=(44,13), mar11=(49,25), mar12=(46,23), mar13=(49,17), mar14=(34,13,32), mar15=(44,19),
  mar2=(44,21), mar3=(51,25), mar4=(49,15), mar5=(56,14), mar6=(39,33), mar7=(54,13), mar8=(41,20), mar9=(53,12), peas=(41,19), pri1=(46,20), pri2=(41,20), pri3=(63,26,36), pri4=(41,15), pri5=(51,19), pri7=(44,18),
  pri8=(40,33,38), queen1=(42,14), queen2=(38,15), queen3=(49,17), queen4=(54,13), queen5=(49,13), queen6=(56,15), queen7=(58,19), reb=(56,15), spy1=(63,13), spy2=(53,14), spy3=(41,13), tre1=(53,17), tre2=(39,26), tre3=(54,15), tre4=(49,14), tre6=(56,14), tre7=(56,14))
L = sorted(os.path.basename(f)[:-5] for f in glob.glob(R + '/assets/face/*.webp')); im = Image.new('RGBA', (COL * C, -(-len(L) // COL) * C), (0, 0, 0, 0))
for i, k in enumerate(L):
    a = Image.open(f'{R}/assets/face/{k}.webp').convert('RGBA'); w = a.size[0]; x, y, *s = H[k]; s = (s[0] if s else 42) * w / 100; x0 = x * w / 100 - s / 2; y0 = max(-s * .06, y * w / 100 - s * .4)
    im.alpha_composite(a.transform((C, C), Image.EXTENT, (x0, y0, x0 + s, y0 + s), Image.BICUBIC), (i % COL * C, i // COL * C))
im.save(R + '/assets/ui/heads.webp', quality=86, method=6)
open(R + '/src/data/heads.js', 'w').write('// Создано tools/build_heads.py: порядок голов на листе assets/ui/heads.webp\nexport const HEADS = ' + json.dumps(L) + ';\n')
