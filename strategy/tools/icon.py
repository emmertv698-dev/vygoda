"""Значок приложения: башня с титульной картины. python3 tools/icon.py"""
import os
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
im = Image.open(R + '/scene/castle.webp').convert('RGB'); W, H = im.size
s = int(H * .56); cx, cy = int(W * .702), int(H * .47); c = im.crop((cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)).resize((1024, 1024), Image.LANCZOS)
c = ImageEnhance.Contrast(ImageEnhance.Brightness(c).enhance(1.45)).enhance(1.2)
v = Image.new('L', (1024, 1024), 0); ImageDraw.Draw(v).ellipse((-90, -90, 1114, 1114), fill=255); c = Image.composite(c, Image.new('RGB', c.size, (7, 9, 12)), v.filter(ImageFilter.GaussianBlur(120)))
m = Image.new('L', (1024, 1024), 0); ImageDraw.Draw(m).ellipse((74, 74, 950, 950), outline=255, width=17); c.paste((232, 190, 106), (0, 0), m)
for n in (192, 512): c.resize((n, n), Image.LANCZOS).save(f'{R}/ui/icon-{n}.png', optimize=True)
