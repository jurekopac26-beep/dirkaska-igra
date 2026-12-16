# P860 kartica v7 (večji avti, nižje gore): 2x ločljivost, drobne podrobnosti trave in tal, avti iz igre s toplo stransko lučjo
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7)
W, H = 3200, 1800
def noise(w, h, cells, seed, sx=1.0, oct=6):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(oct):
        gw, gh = max(2, int(cells * (2 ** o) * sx)), max(2, int(cells * (2 ** o) * h / w))
        g = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += np.asarray(g, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot
def lerp(a, b, t): return a + (b - a) * t
def col(c): return np.array(c, np.float32)
def box(a, r, ax):
    r = max(1, int(r)); p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge'); c = np.cumsum(p, axis=ax, dtype=np.float64)
    n = a.shape[ax]; return ((np.take(c, range(2 * r + 1, 2 * r + 1 + n), axis=ax) - np.take(c, range(0, n), axis=ax)) / (2 * r + 1)).astype(np.float32)
def blur(a, r):
    r = max(1, int(r / 1.7))
    for _ in range(3): a = box(box(a, r, 0), r, 1)
    return a
def over(img, c, a): return lerp(img, c, np.clip(a, 0, 1)[..., None])
Z = 2; SH = 55 * Z; HOR = 560 * Z + SH; FY = 700 * Z + SH
bg = Image.open(sys.argv[1]).convert('RGB').resize((W, H), Image.LANCZOS)
# v7: nižje obzorje - zgornje nebo raztegnemo, vse ostalo zamaknemo navzdol
bg = Image.fromarray(np.concatenate([np.asarray(bg.crop((0, 0, W, 700)).resize((W, 700 + SH), Image.LANCZOS)), np.asarray(bg)[700:H - SH]], 0))
y = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); x = np.ones((H, 1), np.float32) * np.arange(W, dtype=np.float32)[None, :]
arr = np.asarray(bg).astype(np.float32)
# drobna zrnatost tal (prst) in trave
gr = noise(W, H, 400, 201, oct=3) - 0.5; gr2 = noise(W, H, 900, 202, sx=0.6, oct=2) - 0.5
dm = np.clip((y - FY - 20) / 60, 0, 1); sm = np.clip((y - HOR) / 40, 0, 1) * (1 - dm)
arr *= (1 + gr * 0.16 * dm + gr2 * 0.08 * sm)[..., None]
im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert('RGBA')
src = np.asarray(bg)
dr = ImageDraw.Draw(im, 'RGBA')
# bilke trave v ravnini: barva iz podlage, svetel vrh (protisvetloba)
for i in range(26000):
    yy = rng.uniform(HOR + 10, FY + 40); s = ((yy - HOR) / (FY - HOR)) ** 1.3 * 1.0 + 0.12; xx = rng.uniform(0, W)
    c0 = src[int(min(yy, H - 1)), int(xx)].astype(np.float32); h = rng.uniform(5, 20) * s; lean = rng.uniform(-0.35, 0.25)
    cb = tuple(int(v) for v in np.clip(c0 * rng.uniform(0.72, 0.95), 0, 255)) + (170,)
    ct = tuple(int(v) for v in np.clip(c0 * 1.18 + np.array([18, 12, 0]), 0, 255)) + (190,)
    xt, yt = xx + lean * h, yy - h
    dr.line([xx, yy, (xx + xt) / 2, (yy + yt) / 2], fill=cb, width=1); dr.line([(xx + xt) / 2, (yy + yt) / 2, xt, yt], fill=ct, width=1)
# kamenčki in drobir na makadamu
for i in range(5200):
    yy = rng.uniform(FY + 30, H); s = (yy - FY + 120) / 400; xx = rng.uniform(0, W)
    c0 = src[int(yy), int(xx)].astype(np.float32); r = rng.uniform(0.8, 3.6) * s * (3 if rng.random() < 0.06 else 1)
    dr.ellipse([xx - r * 1.6, yy - r * 0.05, xx + r * 1.5, yy + r * 0.65], fill=tuple(int(v) for v in c0 * 0.55) + (120,))
    dr.ellipse([xx - r * 1.3, yy - r, xx + r * 1.2, yy + r * 0.3], fill=tuple(int(v) for v in np.clip(c0 * rng.uniform(0.8, 1.15), 0, 255)) + (255,))
    dr.ellipse([xx - r * 0.2, yy - r * 0.95, xx + r * 0.9, yy - r * 0.3], fill=(250, 214, 172, 170))
# suha trava ob robu poti (levo in desno, pred ravnino)
for i in range(1400):
    yy = rng.uniform(FY + 10, FY + 140); xx = rng.uniform(0, W); s = 1 + (yy - FY) / 140
    h = rng.uniform(10, 34) * s
    for k in range(5):
        a = rng.uniform(-0.6, 0.6); c = (int(rng.uniform(186, 240)), int(rng.uniform(150, 196)), int(rng.uniform(80, 110)), 210)
        dr.line([xx, yy, xx + np.sin(a) * h, yy - np.cos(a) * h], fill=c, width=max(1, int(s)))
# --- avti iz igre (c7: topla stranska luč, šibek odsev laka)
D = sys.argv[2]; marks = json.load(open(D + 'marks.json')); order = sys.argv[3].split(','); sc = float(sys.argv[4])
cars = []
for i, idn in enumerate(order):
    c = Image.open(D + idn + '.png').convert('RGBA')
    if idn == 'kolibri':   # znak na maski proč
        a0 = np.asarray(c).copy(); x1, x2, y1, y2 = 1136, 1168, 998, 1038; w_ = x2 - x1
        L_ = a0[y1:y2, x1 - w_:x1].astype(np.float32); R_ = a0[y1:y2, x2:x2 + w_].astype(np.float32)
        tt = np.linspace(0, 1, w_)[None, :, None]; a0[y1:y2, x1:x2] = (L_ * (1 - tt) + R_ * tt).astype(np.uint8); c = Image.fromarray(a0)
    b = c.getbbox(); k = sc
    cc = c.crop(b); cc = cc.resize((int(cc.width * k), int(cc.height * k)), Image.LANCZOS)
    a = np.asarray(cc).astype(np.float32)
    hy = np.arange(a.shape[0], dtype=np.float32)[:, None] / a.shape[0]
    rgb = a[..., :3] / 255; mx = rgb.max(-1); mn = rgb.min(-1); sat = (mx - mn) / (mx + 1e-3)
    gm = np.clip((0.3 - sat) * 6, 0, 1) * np.clip((0.47 - hy) * 14, 0, 1) * (mx > 0.25)   # zatemnjena stekla
    gm = np.asarray(Image.fromarray((gm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)), np.float32) / 255
    lum = a[..., :3].mean(-1, keepdims=True); a[..., :3] = lerp(a[..., :3], lum * 0.22 + col([16, 22, 34]), gm[..., None] * 0.9)
    lum = a[..., :3].mean(-1, keepdims=True); a[..., :3] = lum + (a[..., :3] - lum) * 1.12   # bolj nasičen lak
    a[..., :3] *= np.array([1.03, 0.99, 0.94]) * (1.0 - 0.10 * np.clip((hy - 0.75) / 0.25, 0, 1))[..., None]   # spodnji del rahlo v senci
    mk = [((p[0] - b[0]) * k, (p[1] - b[1]) * k) for p in marks[idn]]
    cars.append((Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), mk))
ov = 0.33; span = sum(c.width for c, _ in cars) - sum(c.width for c, _ in cars[1:]) * ov
x0 = (W - span) / 2; groundY = 872 * Z
for i, (c, mk) in enumerate(cars):
    gy_ = groundY + (i % 2) * 6 * Z
    wheelsY = max(p[1] for p in mk[4:8]); ox = x0; oy = gy_ - wheelsY
    dl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(dl)
    rx = ox + max(p[0] for p in mk[4:8]); ry = oy + wheelsY
    for j in range(90):
        px_, py_ = rx + rng.normal(20, 100), ry + rng.normal(-56, 44); r = rng.uniform(24, 90)
        dd.ellipse([px_ - r, py_ - r * 0.62, px_ + r, py_ + r * 0.62], fill=(232, 186, 138, int(rng.uniform(8, 22))))
    im = Image.alpha_composite(im, dl.filter(ImageFilter.GaussianBlur(20)))
    pts = [(ox + p[0], oy + p[1]) for p in (mk[4], mk[5], mk[7], mk[6])]
    cx = sum(p[0] for p in pts) / 4; cy = sum(p[1] for p in pts) / 4
    sh = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(sh)
    sd.polygon([(cx + (p[0] - cx) * 1.35 - 36, cy + (p[1] - cy) * 1.9 + 4) for p in pts], fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(40))
    s2 = Image.new('L', (W, H), 0); sd2 = ImageDraw.Draw(s2)
    sd2.polygon([(cx + (p[0] - cx) * 1.02, cy + (p[1] - cy) * 1.1) for p in pts], fill=150); s2 = s2.filter(ImageFilter.GaussianBlur(14))
    for p in pts: sd2.ellipse([p[0] - 28, p[1] - 8, p[0] + 28, p[1] + 10], fill=220)
    s2 = s2.filter(ImageFilter.GaussianBlur(5))
    m_ = np.clip(np.asarray(sh, np.float32) / 255 * 0.85 + np.asarray(s2, np.float32) / 255 * 0.62, 0, 0.9)
    arr = np.asarray(im).astype(np.float32); arr[..., :3] = lerp(arr[..., :3], arr[..., :3] * col([0.42, 0.34, 0.36]), m_[..., None]); im = Image.fromarray(arr.astype(np.uint8))
    im.alpha_composite(c, (int(ox), int(oy)))
    gl = np.zeros((H, W), np.float32)
    for p in (mk[2], mk[3]):
        hx, hy_ = ox + p[0], oy + p[1]; dd_ = np.hypot(x - hx, (y - hy_) * 1.25)
        gl += np.exp(-dd_ / 10) * 1.0 + np.exp(-dd_ / 34) * 0.45 + np.exp(-dd_ / 110) * 0.16
    g = np.clip(gl, 0, 1)[..., None]; arr = np.asarray(im).astype(np.float32); arr[..., :3] = arr[..., :3] + (255 - arr[..., :3]) * g * np.array([1, 0.97, 0.88]); im = Image.fromarray(arr.astype(np.uint8))
    x0 = ox + c.width * (1 - ov)
# bližnja trava ob robovih (globinska ostrina)
fg = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fd = ImageDraw.Draw(fg)
for side_x in ():   # v6: brez bližnje trave (kot vzorec)
    for xx in side_x:
        yy = rng.uniform(1660, 1800); h = rng.uniform(80, 190)
        for k in range(6):
            a = rng.uniform(-0.5, 0.5); c = (int(rng.uniform(150, 210)), int(rng.uniform(110, 160)), int(rng.uniform(56, 80)), 235)
            fd.line([xx, yy, xx + np.sin(a) * h, yy - np.cos(a) * h], fill=c, width=int(rng.uniform(4, 9)))
im = Image.alpha_composite(im, fg.filter(ImageFilter.GaussianBlur(6)))
# prah pred avti, sončna meglica, barvno uravnavanje, vinjeta, zrno
dl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(dl)
for j in range(50):
    px_, py_ = rng.uniform(200, 3000), rng.normal(1700, 50); r = rng.uniform(40, 120)
    dd.ellipse([px_ - r, py_ - r * 0.4, px_ + r, py_ + r * 0.4], fill=(236, 190, 140, int(rng.uniform(6, 14))))
im = Image.alpha_composite(im, dl.filter(ImageFilter.GaussianBlur(24)))
arr = np.asarray(im).astype(np.float32)[..., :3]
sd_ = np.hypot(x - 1390 * Z, (y - 515 * Z - SH) * 1.4); arr = arr + (255 - arr) * (np.exp(-sd_ / 900) * 0.12)[..., None] * np.array([1, 0.9, 0.75])
lum = arr.mean(-1, keepdims=True); arr = lum + (arr - lum) * 1.06   # rahlo bolj nasičeno
arr = arr * np.array([1.02, 1.0, 0.97])
v = np.clip(1 - 0.28 * (((x - W / 2) / (W / 2)) ** 2 + ((y - H * 0.55) / (H * 0.7)) ** 2), 0.62, 1)
arr *= v[..., None]; arr += (rng.random((H, W, 1)).astype(np.float32) - 0.5) * 5
Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(sys.argv[5])
