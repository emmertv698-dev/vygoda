#!/usr/bin/env python3
"""Текстуры ландшафта (0 A.D., CC BY-SA 3.0) → слои массива: цвет 1024 + нормали 512. Музыка — ffmpeg в mp3.
python build_textures.py <art 0ad> <папка вывода>"""
import sys, os
from PIL import Image, ImageEnhance
T, OUT = sys.argv[1] + '/textures/terrain/types/', sys.argv[2]; os.makedirs(OUT, exist_ok=True)
L = [('temperate/grass_02', None), ('aegean_anatolia/grass_01', 'aegean_anatolia/grass_dirt_01'), ('steppe/grass_04', None), ('sahara/sand_04', None), ('sahara/sandstone_cracks_01', None),
     ('mediterranean/cliff_01', None), ('persia/mountain_01', 'temperate/cliff_01'), ('alpine_arctic/snow_01', None), ('baltic_nordic/grass_rocks_01', None), ('aegean_anatolia/farmland_01', None), ('persia/dirt_plants_01', None), ('temperate/forestfloor_004', None)]
def find(p):
    for e in ('.png', '.dds'):
        if os.path.exists(T + p + e): return Image.open(T + p + e)
C = Image.new('RGB', (4 * 1024, 3 * 1024)); N = Image.new('RGB', (4 * 512, 3 * 512), (128, 128, 255))
for i, (c, n) in enumerate(L):
    x, y = i % 4, i // 4
    C.paste(find(c).convert('RGB').resize((1024, 1024), Image.LANCZOS), (x * 1024, y * 1024))
    m = find((n or c) + '_norm')
    if m is None: print('нет нормалей', c); continue
    N.paste(m.convert('RGB').resize((512, 512), Image.LANCZOS), (x * 512, y * 512))
C.save(OUT + '/ground_c.jpg', quality=80); N.save(OUT + '/ground_n.jpg', quality=88, subsampling=0); print('ok')
