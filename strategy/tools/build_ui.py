# Картинки интерфейса из 0 A.D. (Wildfire Games, CC BY-SA 3.0): фон, портреты, заставки событий, пергамент.
# python3 tools/build_ui.py <…/public/art/textures/ui>
import sys, os
from PIL import Image, ImageFilter, ImageEnhance
R = sys.argv[1]; O = os.path.join(os.path.dirname(__file__), '..', 'assets', 'ui'); os.makedirs(O, exist_ok=True)
def comp(names):
    b = None
    for n in names:
        i = Image.open(f'{R}/pregame/backgrounds/{n}.png').convert('RGBA')
        if b is None: b = Image.new('RGBA', i.size, (0, 0, 0, 255))
        b.alpha_composite(i)
    return b.convert('RGB')
comp([f'kush1_{i}' for i in range(1, 5)]).save(f'{O}/title.jpg', quality=84, progressive=True)
comp([f'hellenes1-{i}' for i in range(1, 4)]).crop((420, 0, 1536, 1024)).resize((837, 768), Image.LANCZOS).save(f'{O}/end.jpg', quality=82, progressive=True)
# заставки событий
T = 'civic_centres temples theater embassies persian_architecture triremes palisades shrine storehouses gathering lighthouse syntagma quinquereme city_walls'.split(); W, H = 512, 208; A = Image.new('RGB', (W * 2, H * 7))
for k, n in enumerate(T):
    i = Image.open(f'{R}/loading/tips/{n}.png').convert('RGB').resize((512, 512)); y = {'theater': 90, 'triremes': 60, 'quinquereme': 40, 'lighthouse': 20, 'shrine': 40}.get(n, 100); A.paste(i.crop((0, y, 512, y + H)), (k % 2 * W, k // 2 * H))
A.save(f'{O}/banners.jpg', quality=82, progressive=True)
# пергамент: бесшовная плитка из середины листа
p = Image.open(f'{R}/loading/parchment.png').convert('RGB').crop((30, 40, 286, 296)); p = p.resize((384, 384), Image.LANCZOS); m = Image.new('RGB', (384, 384)); q = p.copy(); q2 = Image.new('RGB', p.size)
for a, b in ((0, 0), (192, 0), (0, 192), (192, 192)): q2.paste(p.crop((a, b, a + 192, b + 192)), ((a + 192) % 384, (b + 192) % 384))
mask = Image.new('L', p.size, 0); mask.paste(255, (70, 70, 314, 314)); mask = mask.filter(ImageFilter.GaussianBlur(34)); q2.paste(p, (0, 0), mask); q2 = ImageEnhance.Contrast(q2).enhance(.7); q2 = ImageEnhance.Brightness(q2).enhance(1.24); q2.save(f'{O}/paper.jpg', quality=84)
Image.open(f'{R}/global/tile/tile_dark.png').convert('RGB').resize((128, 128), Image.LANCZOS).save(f'{O}/slate.jpg', quality=84)
print({f: os.path.getsize(f'{O}/{f}') // 1024 for f in sorted(os.listdir(O))})
