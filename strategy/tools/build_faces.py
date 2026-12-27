#!/usr/bin/env python3
"""Портреты двора и картины событий из Battle for Wesnoth (GPL v2+). python build_faces.py <wesnoth> <strategy/assets>"""
import sys, os, json
from PIL import Image, ImageFilter, ImageEnhance
W, OUT = sys.argv[1], sys.argv[2]; H = 'data/core/images/portraits/humans/'; C = 'data/campaigns/%s/images/portraits/'
c = lambda k, n: C % {'EI': 'Eastern_Invasion', 'HT': 'Heir_To_The_Throne', 'DD': 'Descent_Into_Darkness', 'TD': 'The_Deceivers_Gambit', 'TR': 'The_Rise_Of_Wesnoth', 'LW': 'Legend_of_Wesmere', 'LI': 'Liberty', 'SA': 'Secrets_of_the_Ancients', 'SB': 'Son_Of_The_Black_Eye', 'SG': 'The_South_Guard', 'TB': 'Two_Brothers', 'SF': 'Sceptre_of_Fire', 'DW': 'Dead_Water', 'HC': 'Heir_To_The_Throne_Classic'}[k] + n
# ключ: путь | роли (r государь, q государыня, c канцлер, t казначей, m маршал, p духовник, a посол) | стиль (w запад, a античность, e восток, n новое время, * любой)
FACES = {
 'king1': (c('EI', 'konrad_II'), 'r', 'w'), 'king2': (c('TD', 'garard'), 'r', 'wa'), 'king3': (c('TD', 'garard-old'), 'r', 'wa'), 'king4': (c('TR', 'haldric'), 'r', 'wae'), 'king5': (c('TR', 'eldaric'), 'r', 'wa'), 'king6': (c('SF', 'haldric-ii-old'), 'r', 'wa'), 'king7': (c('SF', 'haldric-ii'), 'r', 'wa'), 'king9': (c('SF', 'alanin-epilogue'), 'r', 'w'), 'king10': (H + 'master-at-arms', 'rt', 'wn'), 'king11': (c('HT', 'konrad-human'), 'r', 'w'), 'king12': (c('SB', 'howgarth'), 'rm', 'a'), 'king13': (c('LI', 'baldras'), 'r', 'wa'),
 'queen1': (c('HT', 'isolde-old'), 'qa', 'w'), 'queen2': (c('DD', 'karae'), 'q', 'we'), 'queen3': (c('TD', 'asheviere-young'), 'q', 'wn'), 'queen4': (c('SG', 'mari'), 'q', 'a'), 'queen5': (H + 'mage-silver+female', 'q', 'wae'), 'queen6': (c('TR', 'jessica'), 'q', 'wn'), 'queen7': (H + 'mage-white+female', 'q', 'aw'),
 'east1': (c('SB', 'jetto'), 'c', 'e'), 'east2': ('data/core/images/portraits/dunefolk/rover', 'rm', 'e'), 'east3': ('data/core/images/portraits/dunefolk/herbalist', 'rt', 'e'), 'east5': ('data/core/images/portraits/dunefolk/falconer', 'a', 'e'),
 'chan1': (c('DD', 'darken_volk'), 'c', 'w'), 'chan2': (c('TD', 'leollyn'), 'c', 'wae'), 'chan3': (c('TD', 'young_delfador'), 'c', 'wae'), 'chan4': (c('HT', 'delfador-mentoring'), 'c', 'wa'), 'chan5': (H + 'duelist', 'ac', 'nw'), 'chan6': (c('SA', 'captain'), 'ac', 'n'), 'chan7': (c('DW', 'caladon'), 'c', 'w'), 'chan8': (c('LI', 'helicrom'), 'c', 'wn'),
 'tre1': (c('TR', 'tinry'), 't', 'wea'), 'tre2': (H + 'mage-silver', 'tp', 'wen'), 'tre3': (c('TB', 'baran'), 't', 'wa'), 'tre4': (H + 'mage-red', 't', 'wa'), 'tre6': ('data/core/images/portraits/transport/crew-transport_galleon', 't', 'nw'), 'tre7': ('data/core/images/portraits/transport/crew-galleon', 'tr', 'e'),
 'mar1': (H + 'general', 'm', 'w'), 'mar2': (H + 'marshal', 'm', 'w'), 'mar3': (H + 'lieutenant', 'm', 'w'), 'mar4': (c('HT', 'maddock'), 'm', 'w'), 'mar5': (c('LW', 'aldar'), 'm', 'w'), 'mar6': (c('LI', 'dommel'), 'm', 'wn'), 'mar7': (c('EI', 'gweddry'), 'm', 'wn'), 'mar8': (H + 'sergeant', 'm', 'aw'), 'mar9': (c('TD', 'lionel'), 'm', 'w'), 'mar10': (H + 'swordsman-3', 'm', 'e'), 'mar11': (H + 'spearman-2', 'm', 'a'), 'mar12': (H + 'javelineer', 'm', 'n'), 'mar13': (c('SB', 'lanbech'), 'm', 'a'), 'mar14': (H + 'cavalryman', 'm', 'wn'), 'mar15': (H + 'spearman', 'm', 'a'),
 'pri1': (c('HT', 'moremirmu'), 'p', 'w'), 'pri2': (c('EI', 'dacyn'), 'p', 'wae'), 'pri3': (c('TD', 'methor'), 'p', 'we'), 'pri4': (H + 'mage-white', 'p', 'w'), 'pri5': (H + 'mage-light', 'p', 'we'), 'pri6': (c('TR', 'edmond'), 'p', 'wa'), 'pri7': (H + 'mage', 'pa', 'wn'), 'pri8': (H + 'mage-arch', 'p', 'ae'),
 'env1': (H + 'fencer', 'a', 'wn'), 'env2': (c('LW', 'galtrid'), 'a', 'wa'), 'env3': (H + 'bowman', 'a', 'w'), 'spy1': (H + 'assassin', 's', '*'), 'spy2': (H + 'thief', 's', '*'), 'spy3': (H + 'assassin+female', 's', '*'), 'peas': (H + 'peasant', 'x', '*'), 'reb': (H + 'ruffian', 'x', '*'), 'capt': (H + 'pikeman', 'x', 'w'), 'eng': (H + 'halberdier', 'x', 'w'), 'arch': (H + 'longbowman', 'x', 'w'), 'cav': (H + 'grand-knight', 'x', 'w'), 'guard': (H + 'royal-guard', 'x', 'w') }
ART = {   # картины: событие или местность -> файл
 'hall': (c('TR', '').replace('portraits/', 'story/trow_intro_07.webp'), 'hall'), 'death': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_08.webp', 0), 'siege': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_01-A_Summer_of_Storms.webp', 0), 'ruin': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_02.webp', 0), 'land': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_01.webp', 0), 'ship': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_13-Peoples_in_Decline.webp', 0), 'storm': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_06.webp', 0), 'duel': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_04.webp', 0), 'camp': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_04b-The_Midlands.webp', 0), 'sail': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land.webp', 0), 'statue': ('data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_10.jpg', 0), 'knight': ('data/campaigns/Two_Brothers/images/story/Two_Brothers_M1P2.webp', 0), 'forge': ('data/core/images/story/blacksmith.webp', 0), 'bones': ('data/core/images/story/bones.webp', 0), 'city_s': ('data/campaigns/The_South_Guard/images/story/summer.webp', 0), 'city_f': ('data/campaigns/The_South_Guard/images/story/fall.webp', 0), 'city_w': ('data/campaigns/The_South_Guard/images/story/winter.webp', 0),
 'f_plains': ('data/core/images/story/landscape-bridge_sun.webp', 0), 'f_field': ('data/core/images/story/landscape-battlefield_nohu.webp', 0), 'f_hills': ('data/core/images/story/landscape-hills-01.webp', 0), 'f_forest': ('data/core/images/story/landscape-hills-02.webp', 0), 'f_mountains': ('data/core/images/story/landscape-mountains-04.webp', 0), 'f_steppe': ('data/core/images/story/landscape-plain.webp', 0), 'f_desert': ('data/core/images/story/landscape-mountains-03.webp', 0), 'f_coast': ('data/core/images/story/landscape-coast.webp', 0), 'f_castle': ('data/core/images/story/landscape-castle.webp', 0), 'f_winter': ('data/campaigns/The_South_Guard/images/story/winter4.webp', 0) }
def find(p):
    p = p.replace(H + 'crew', H + 'x')
    for e in ('', '.webp', '.png', '.jpg'):
        q = os.path.join(W, p + e)
        if os.path.isfile(q): return q
    import glob
    g = glob.glob(os.path.join(W, os.path.dirname(p), '*'))
    b = os.path.basename(p); m = [x for x in g if os.path.basename(x).startswith(b[:7])]
    return sorted(m)[0] if m else None
os.makedirs(OUT + '/face', exist_ok=True); os.makedirs(OUT + '/art', exist_ok=True); idx, src, tot = {}, [], 0
for k, (p, roles, st) in FACES.items():
    q = find(p)
    if not q: print('нет', k, p); continue
    im = Image.open(q).convert('RGBA'); bb = im.getbbox(); im = im.crop(bb); w, h = im.size
    # голова: самый верх силуэта в средней трети; кадр по пояс
    a = im.split()[3]; s = max(w, h)
    cv = Image.new('RGBA', (s, s)); cv.paste(im, ((s - w) // 2, s - h)); cv = cv.resize((300, 300), Image.LANCZOS)
    f = f'{OUT}/face/{k}.webp'; cv.save(f, quality=82, method=6); tot += os.path.getsize(f); idx[k] = [roles, st]; src.append((k, os.path.relpath(q, W)))
for k, (p, m) in ART.items():
    q = os.path.join(W, p.replace('images/story', 'images/story')) if os.path.isfile(os.path.join(W, p)) else find(p)
    if not q: print('нет', k, p); continue
    im = Image.open(q).convert('RGB'); w, h = im.size
    if m == 'hall': im = im.crop((int(w * .55), 0, int(w * .86), int(h * .62))).filter(ImageFilter.GaussianBlur(9)); im = ImageEnhance.Brightness(im).enhance(.8)
    ar = 16 / 9 if k[:2] != 'ci' else 2.6; w, h = im.size
    if w / h > ar: x = int((w - h * ar) / 2); im = im.crop((x, 0, w - x, h))
    else: y = int((h - w / ar) * .4); im = im.crop((0, y, w, y + int(w / ar)))
    W2 = 640 if m == 'hall' else 1000; im = im.resize((W2, int(W2 / ar)), Image.LANCZOS); f = f'{OUT}/art/{k}.webp'; im.save(f, quality=72, method=6); tot += os.path.getsize(f); src.append((k, os.path.relpath(q, W)))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/data/faces.js'), 'w').write('// Создано tools/build_faces.py: ключ -> [роли, стили]\nexport const FACES = ' + json.dumps(idx, separators=(',', ':')) + ';\n'); open(OUT + '/face/SOURCES.txt', 'w', encoding='utf8').write('Battle for Wesnoth, https://github.com/wesnoth/wesnoth — GNU GPL v2 or later. Обрезано и уменьшено.\n' + '\n'.join(f'{a}\t{b}' for a, b in src) + '\n'); print(len(idx), 'портретов', round(tot / 1e6, 2), 'МБ')
