"""Маленькие портреты для карты: один файл assets/face/_all.webp, 12 в ряд, по алфавиту."""
import glob, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'face'); F = sorted(f for f in glob.glob(R + '/*.webp') if os.path.basename(f)[0] != '_'); S, C = 128, 12
im = Image.new('RGB', (C * S, -(-len(F) // C) * S))
for i, f in enumerate(F): im.paste(Image.open(f).convert('RGB').crop((80, 40, 640, 600)).resize((S, S), Image.LANCZOS), (i % C * S, i // C * S))
im.save(R + '/_all.webp', quality=82, method=6); print(len(F), im.size)
