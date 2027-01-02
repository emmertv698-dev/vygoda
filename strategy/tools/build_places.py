#!/usr/bin/env python3
"""Круглые картинки владений для карты: один лист из картин assets/scene. Запуск: build_places.py"""
import os, sys
from PIL import Image, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); Z = 168
# картина: центр кадра (доля ширины и высоты) и размер кадра относительно высоты
L = [('oldc', .17, .42, .8), ('castle', .5, .45, .7), ('hague', .44, .62, .5), ('entry', .78, .62, .55), ('alkm', .42, .6, .6), ('grain', .35, .6, .6), ('field', .5, .6, .7), ('mill', .3, .45, .62), ('harvest', .4, .5, .7), ('rocks', .5, .5, .8), ('forge', .3, .5, .8), ('torrent', .5, .5, .7), ('gold', .5, .4, .7), ('river', .5, .5, .8), ('bridge', .36, .62, .55), ('cascade', .6, .42, .7), ('gothic', .5, .35, .6), ('church', .5, .4, .8), ('vault', .5, .5, .8), ('candle', .5, .5, .7), ('wroad', .68, .5, .75), ('wood', .5, .5, .8), ('hunt', .5, .5, .8), ('dune', .5, .6, .7), ('fish', .4, .5, .8), ('ships', .6, .45, .7), ('grape', .5, .5, .6), ('boats', .32, .6, .62), ('cot', .36, .5, .6), ('vale', .6, .45, .7), ('port', .4, .7, .6), ('venice', .5, .5, .8), ('croad', .45, .6, .7), ('spire', .5, .4, .8), ('choir', .5, .45, .8), ('guard', .5, .5, .8), ('table', .5, .5, .8), ('bank', .5, .5, .8), ('feast', .5, .5, .8), ('dance', .5, .5, .8)]
if __name__ == '__main__':
    C = 8; o = Image.new('RGB', (C * Z, (len(L) + C - 1) // C * Z))
    for n, (k, x, y, s) in enumerate(L):
        im = Image.open(f'{R}/assets/scene/{k}.webp').convert('RGB'); w, h = im.size; q = min(w, h) * s; X = min(max(w * x - q / 2, 0), w - q); Y = min(max(h * y - q / 2, 0), h - q)
        t = im.crop((int(X), int(Y), int(X + q), int(Y + q))).resize((Z, Z), Image.LANCZOS); t = ImageEnhance.Brightness(t).enhance(1.25); t = ImageEnhance.Color(t).enhance(1.15); o.paste(t, (n % C * Z, n // C * Z))
    o.save(f'{R}/assets/ui/places.webp', quality=80, method=6); print(len(L), os.path.getsize(f'{R}/assets/ui/places.webp')); print(' '.join(k for k, *_ in L))
    if len(sys.argv) > 1: o.save(sys.argv[1])
