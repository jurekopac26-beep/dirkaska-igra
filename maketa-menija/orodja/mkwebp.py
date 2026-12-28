# Mockup only: raw/tracks/w_<id>.png and w_<id>-rain.png (dio2.mjs with "wet" in the job) -> site/assets/tracks/<id>.webp and <id>-rain.webp.
# Both are cut to the same box (the dry model's), so the wet model lies exactly over the dry one; the wet one also gets the game's
# rainy colour grade (render.js: less saturated, a little cooler).
import io, os, sys
from PIL import Image, ImageEnhance
IDS = ['jezero', 'riviera', 'gora', 'monaco', 'rbring', 'suzuka', 'spa', 'pikes', 'ouninpohja', 'nring']
OUT = sys.argv[1] if len(sys.argv) > 1 else '../assets/tracks'
if len(sys.argv) > 2: IDS = sys.argv[2:]   # (python3 mkwebp.py <folder> <track> ...: only those)
RAW = os.environ.get('RAW', 'raw/tracks')   # (tools/slike-prog.mjs: its own folder)
LIM = os.environ.get('LIM', '')   # (the folder of the present pictures: the new files stay near their size)

def grade(im):
    rgb, a = im.convert('RGB'), im.split()[3]
    rgb = ImageEnhance.Color(rgb).enhance(0.8)
    r, g, b = rgb.split()
    rgb = Image.merge('RGB', (r.point(lambda v: int(v * 0.97)), g, b.point(lambda v: min(255, int(v * 1.03)))))
    out = rgb.convert('RGBA'); out.putalpha(a); return out

def encode(im, name, w, qs):   # the first quality of qs whose file is at most 1.18 times the present one (LIM), else the last
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    old = os.path.join(LIM, name + '.webp') if LIM else ''; top = os.path.getsize(old) * 1.18 if old and os.path.exists(old) else 1e9
    for q in qs:
        f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6)
        if f.tell() <= top: return f.getvalue(), im.size, True
    return f.getvalue(), im.size, False

tot = 0
for tid in IDS:
    dry = Image.open('%s/w_%s.png' % (RAW, tid)).convert('RGBA'); wet = Image.open('%s/w_%s-rain.png' % (RAW, tid)).convert('RGBA')
    bb = dry.split()[3].point(lambda x: 255 if x > 10 else 0).getbbox(); pad = 14
    bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(dry.width, bb[2] + pad), min(dry.height, bb[3] + pad))
    pair = [(im.crop(bb), name) for im, name in ((dry, tid), (grade(wet), tid + '-rain'))]
    for w, qs in ((820, (80, 72, 64)), (740, (76, 64)), (660, (76, 64)), (600, (76, 64))) if LIM else ((820, (80,)),):   # (smaller files: first a lower quality, then a narrower picture)
        got = [encode(im, name, w, qs) for im, name in pair]
        if all(ok for _, _, ok in got): break
    for (_, name), (data, size, _) in zip(pair, got):
        open(os.path.join(OUT, name + '.webp'), 'wb').write(data); tot += len(data)
    print(tid, size, 'KB', [len(g[0]) // 1024 for g in got])
print('total', tot // 1024, 'KB')
