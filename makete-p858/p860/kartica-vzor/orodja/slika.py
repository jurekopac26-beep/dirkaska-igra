# slikarska pokrajina + avti iz igre (izrezi shots3.mjs) -> umetnina kartice
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
rng = np.random.default_rng(7)
W, H = 1600, 900
def noise(w, h, cells, seed, sx=1.0):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(6):
        gw, gh = max(2, int(cells * (2 ** o) * sx)), max(2, int(cells * (2 ** o) * h / w))
        g = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += np.asarray(g, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot
def lerp(a, b, t): return a + (b - a) * t
def col(c): return np.array(c, np.float32)
y = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); x = np.ones((H, 1), np.float32) * np.arange(W, dtype=np.float32)[None, :]
HOR = 545
# --- nebo: večerno, sonce desno
t = np.clip(y / HOR, 0, 1)[..., None]
sky = lerp(col([38, 78, 150]), col([118, 150, 196]), np.clip(t * 1.6, 0, 1)) 
sky = lerp(sky, col([252, 196, 140]), np.clip((t - 0.55) / 0.45, 0, 1) ** 1.3)
sun = np.array([1320, 455.0]); d = np.hypot(x - sun[0], (y - sun[1]) * 1.6)
glow = np.exp(-d / 260)[..., None]; sky = lerp(sky, col([255, 226, 170]), glow * 0.75)
img = sky.copy()
# --- oblaki: raztegnjeni, osvetljeni s spodnje desne
n = noise(W, H, 3, 11, sx=0.35); band = np.exp(-((y - 250) / 150) ** 2) * 0.9 + np.exp(-((y - 120) / 60) ** 2) * 0.5
cl = np.clip((n * band - 0.27) * 8, 0, 1); n2 = noise(W, H, 6, 12, sx=0.5)
cl = cl * (0.6 + 0.4 * n2)
shade = np.clip((noise(W, H, 3, 11, sx=0.35)[np.clip(np.arange(H) + 14, 0, H - 1)] - n) * 6 + 0.5, 0, 1)
ccol = lerp(col([150, 120, 150]), col([255, 222, 190]), (shade * 0.7 + glow[..., 0] * 0.5).clip(0, 1)[..., None])
img = lerp(img, ccol, cl[..., None] * 0.95)
# --- daljni planotni rob (mize): ravni vrhovi, strmi bregovi
def prof(xs, mesas, base, rough, seed):
    p = np.full(xs.shape, float(base)); r = noise(W, 1, 12, seed)[0]
    for cx, half, top, slope in mesas:
        h = np.clip((half + slope - np.abs(xs - cx)) / slope, 0, 1); h = h * h * (3 - 2 * h)
        p = np.minimum(p, lerp(base, top, h))
    return p + (r - 0.5) * rough
xs = np.arange(W, dtype=np.float32)
far = prof(xs, [(560, 230, 392, 130), (1130, 200, 380, 150), (1480, 120, 430, 120), (130, 120, 440, 140)], 500, 10, 21)
m = (y >= far[None, :]) & (y < HOR + 40)
streak = noise(W, H, 40, 22, sx=0.25); lit = np.clip((noise(W, H, 8, 23) - 0.35) * 2, 0, 1)
gr = np.gradient(far); face = np.clip(0.5 + np.repeat(gr[None, :], H, 0) * 0.35, 0, 1)
strata = 0.5 + 0.5 * np.sin(y * 0.33 + streak * 7)
below = np.clip((y - far[None, :]) / 9, 0, 1)
fc = lerp(col([118, 86, 112]), col([232, 152, 106]), (face * 0.7 + lit * 0.3)[..., None])
fc = fc * (0.86 + 0.2 * strata[..., None]) * (0.9 + 0.2 * streak[..., None])
fc = lerp(col([96, 98, 70]), fc, below[..., None])   # grmičevje na robu planote
fc = lerp(fc, col([236, 190, 168]), 0.3)   # meglica
img = np.where(m[..., None], fc, img)
# --- bližnji griči, olivno rjavi
near = prof(xs, [(300, 380, 470, 220), (950, 300, 480, 260), (1450, 260, 490, 200)], 540, 14, 31)
m2 = (y >= near[None, :]) & (y < HOR + 60)
hc = lerp(col([120, 112, 78]), col([176, 140, 92]), (noise(W, H, 20, 32) * 0.7 + lit * 0.3)[..., None]); hc = lerp(hc, col([214, 178, 150]), 0.25)
img = np.where(m2[..., None], hc, img)
# --- savana: travna ravnica (zlato -> oker), vodoravne proge
gy = np.clip((y - HOR) / (H - HOR), 0, 1)
gn = noise(W, H, 30, 41, sx=3.0); gn2 = noise(W, H, 90, 42, sx=4.0)
grass = lerp(col([206, 168, 104]), col([168, 128, 62]), gy[..., None])
grass = grass * (0.82 + 0.3 * gn[..., None]) * (0.9 + 0.15 * gn2[..., None])
grass = lerp(grass, col([120, 128, 64]), (np.clip(noise(W, H, 10, 43, sx=2) - 0.55, 0, 1) * 2)[..., None] * 0.6)   # zelene zaplate
gm = y >= HOR + 0
img = np.where(gm[..., None], lerp(grass, col([236, 196, 160]), np.clip(1 - (y - HOR) / 90, 0, 1)[..., None] * 0.45), img)
# --- tla spredaj: rdeča prst, kamenje
fy = 720
dirt_t = np.clip((y - fy + 40 * noise(W, 1, 8, 51)[0][None, :]) / 60, 0, 1)
dn = noise(W, H, 60, 52, sx=2.5); dn2 = noise(W, H, 200, 53)
dirt = lerp(col([176, 104, 62]), col([128, 70, 40]), np.clip((y - fy) / 180, 0, 1)[..., None]) * (0.8 + 0.35 * dn[..., None]) * (0.9 + 0.2 * dn2[..., None])
img = lerp(img, dirt, dirt_t[..., None])
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
dr = ImageDraw.Draw(im, 'RGBA')
# kamenje in šopi trave
for i in range(900):
    yy = rng.uniform(fy - 20, H); s = (yy - fy + 60) / 180; xx = rng.uniform(0, W)
    if rng.random() < 0.45:
        r = rng.uniform(1.5, 6) * s; dr.ellipse([xx - r * 1.4, yy - r, xx + r * 1.4, yy + r * 0.6], fill=(92, 56, 36, 170)); dr.ellipse([xx - r * 1.2, yy - r * 1.1, xx + r, yy + r * 0.1], fill=(214, 160, 118, 200))
    else:
        h = rng.uniform(6, 22) * s
        for k in range(5): a = rng.uniform(-0.7, 0.7); dr.line([xx, yy, xx + np.sin(a) * h, yy - np.cos(a) * h], fill=(int(rng.uniform(150, 210)), int(rng.uniform(130, 170)), 70, 220), width=max(1, int(2 * s)))
# trava v ravnici
for i in range(2600):
    yy = rng.uniform(HOR + 5, fy); s = (yy - HOR) / (fy - HOR) * 0.8 + 0.2; xx = rng.uniform(0, W); h = rng.uniform(3, 10) * s
    c = (int(rng.uniform(170, 230)), int(rng.uniform(140, 185)), int(rng.uniform(70, 105)), 170)
    dr.line([xx, yy, xx + rng.uniform(-2, 2), yy - h], fill=c, width=1)
# --- drevesa: akacije (dežnik) in baobab, manjša v daljavi
def acacia(cx, base, s, dark=(52, 66, 34), lite=(128, 136, 62), seed=0):
    r = np.random.default_rng(seed); top = base - 210 * s
    for k in range(5):   # veje
        tx = cx + (k - 2) * 60 * s + r.uniform(-15, 15) * s
        dr.line([cx + r.uniform(-6, 6) * s, base, tx, top + 25 * s], fill=(70, 52, 38, 255), width=max(1, int((9 - abs(k - 2) * 2) * s)))
    dr.line([cx, base, cx, base - 90 * s], fill=(66, 48, 34, 255), width=max(2, int(12 * s)))
    for k in range(int(70 * max(s, 0.2))):
        ex = cx + r.normal(0, 85 * s); ey = top + r.normal(0, 9 * s); rw = r.uniform(25, 55) * s; rh = rw * 0.32
        dr.ellipse([ex - rw, ey - rh, ex + rw, ey + rh], fill=dark + (235,))
    for k in range(int(45 * max(s, 0.2))):
        ex = cx + r.normal(10 * s, 75 * s); ey = top - r.uniform(2, 12) * s; rw = r.uniform(14, 34) * s; rh = rw * 0.28
        dr.ellipse([ex - rw, ey - rh, ex + rw, ey + rh], fill=lite + (int(r.uniform(120, 200)),))
    for k in range(int(500 * max(s, 0.05))):
        ex = cx + r.normal(0, 95 * s); ey = top + r.normal(-3 * s, 11 * s); rw = r.uniform(2, 6) * max(s, 0.4)
        c = (int(r.uniform(30, 150)), int(r.uniform(50, 150)), int(r.uniform(20, 60)), 230)
        dr.ellipse([ex - rw, ey - rw * 0.6, ex + rw, ey + rw * 0.6], fill=c)
def baobab(cx, base, s, seed=0):
    r = np.random.default_rng(seed); tw = 34 * s; th = 120 * s
    dr.polygon([(cx - tw, base), (cx - tw * 0.8, base - th), (cx + tw * 0.8, base - th), (cx + tw, base)], fill=(120, 96, 80, 255))
    dr.polygon([(cx + tw * 0.2, base), (cx + tw * 0.3, base - th), (cx + tw * 0.8, base - th), (cx + tw, base)], fill=(160, 128, 104, 255))
    for k in range(9):
        a = -np.pi / 2 + r.uniform(-1.1, 1.1); L = r.uniform(40, 80) * s; x0 = cx + r.uniform(-tw * 0.6, tw * 0.6); y0 = base - th
        x1, y1 = x0 + np.cos(a) * L, y0 + np.sin(a) * L; dr.line([x0, y0, x1, y1], fill=(110, 88, 74, 255), width=max(1, int(7 * s)))
        for j in range(3): rw = r.uniform(10, 20) * s; dr.ellipse([x1 - rw, y1 - rw * 0.6, x1 + rw, y1 + rw * 0.6], fill=(84, 98, 46, 220))
# daljna drevesa (droben pas)
for i in range(60):
    xx = rng.uniform(0, W); yy = rng.uniform(HOR + 2, HOR + 40); s = 0.06 + (yy - HOR) / 40 * 0.08
    (baobab if rng.random() < 0.15 else acacia)(xx, yy, s, seed=i) if True else None
for i in range(14):
    xx = rng.uniform(0, W); yy = rng.uniform(HOR + 40, HOR + 120); s = 0.16 + (yy - HOR) / 120 * 0.2
    if 380 < xx < 1250 and yy > HOR + 60: continue
    (baobab if rng.random() < 0.3 else acacia)(xx, yy, s, seed=100 + i)
baobab(1010, HOR + 52, 0.55, seed=5)
acacia(190, 700, 1.35, seed=1); acacia(1470, 690, 1.15, seed=2)
im = im.filter(ImageFilter.GaussianBlur(0.6))
# zračna perspektiva: topla meglica ob obzorju
haze = Image.new('RGBA', (W, H), (250, 206, 160, 0)); ha = np.clip(np.exp(-((np.arange(H) - HOR) / 70.0) ** 2) * 70, 0, 255).astype(np.uint8)
haze.putalpha(Image.fromarray(np.repeat(ha[:, None], W, 1))); im = Image.alpha_composite(im, haze)
# --- avti
D = sys.argv[1]; marks = json.load(open(D + 'marks.json')); order = sys.argv[2].split(',')
sc = float(sys.argv[3]) if len(sys.argv) > 3 else 0.52
cars = []
for i, idn in enumerate(order):
    c = Image.open(D + idn + '.png'); b = c.getbbox(); k = sc * (1 + i * 0.035)
    cc = c.crop(b); cc = cc.resize((int(cc.width * k), int(cc.height * k)), Image.LANCZOS)
    mk = [((p[0] - b[0]) * k, (p[1] - b[1]) * k) for p in marks[idn]]
    # topla večerna barva na avtu
    a = np.asarray(cc).astype(np.float32); mx = a[..., :3].max(-1, keepdims=True); mn = a[..., :3].min(-1, keepdims=True); wh = np.clip((mn - 150) / 90, 0, 1) * np.clip(1 - (mx - mn) / 60, 0, 1)
    sat = ((mx - mn)[..., 0] > 70) & (a[..., 3] > 200); body = np.median(a[..., :3][sat], 0) if sat.sum() > 50 else np.array([200, 200, 200])
    lum = a[..., :3].mean(-1, keepdims=True) / 255.0
    a[..., :3] = lerp(a[..., :3], np.clip(body * (0.75 + 0.6 * lum), 0, 255), wh * 0.85)   # bleščanje strehe -> barva karoserije s svetlim odsevom
    a[..., :3] = a[..., :3] * np.array([1.04, 0.97, 0.9])
    cars.append((Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), mk))
tot = sum(c.width for c, _ in cars); ov = 0.3; span = tot - sum(c.width for c, _ in cars[1:]) * ov
x0 = (W - span) / 2; groundY = 800
for i, (c, mk) in enumerate(cars):
    gy = groundY - 26 * (len(cars) - 1 - i) * 0 + i * 8 - 30
    wheelsY = max(p[1] for p in mk[4:8]); ox = x0; oy = gy - wheelsY
    # senca
    sh = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(sh); pts = [(ox + p[0], oy + p[1]) for p in (mk[4], mk[5], mk[7], mk[6])]
    cx = sum(p[0] for p in pts) / 4; cy = sum(p[1] for p in pts) / 4
    sd.polygon([(cx + (p[0] - cx) * 1.25, cy + (p[1] - cy) * 1.6) for p in pts], fill=190); sh = sh.filter(ImageFilter.GaussianBlur(14))
    im = Image.composite(Image.new('RGBA', (W, H), (40, 22, 14, 255)), im, sh)
    # prah za zadnjimi kolesi
    for p in (mk[5], mk[7]):
        for j in range(26):
            px, py = ox + p[0] + rng.normal(30, 40), oy + p[1] + rng.normal(-14, 12); r = rng.uniform(10, 34)
            dl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(dl).ellipse([px - r, py - r * 0.6, px + r, py + r * 0.6], fill=(214, 168, 120, int(rng.uniform(14, 34))))
            im = Image.alpha_composite(im, dl.filter(ImageFilter.GaussianBlur(8)))
    im.alpha_composite(c, (int(ox), int(oy)))
    # žarometi: sij in odsev
    gl = np.zeros((H, W), np.float32)
    for p in (mk[2], mk[3]):
        hx, hy = ox + p[0], oy + p[1]; dd = np.hypot(x - hx, (y - hy) * 1.25)
        gl += np.exp(-dd / 9) * 1.0 + np.exp(-dd / 40) * 0.35 + np.exp(-np.abs(y - hy) / 2.5) * np.exp(-np.abs(x - hx) / 70) * 0.35
    g = np.clip(gl, 0, 1)[..., None]; arr = np.asarray(im).astype(np.float32); arr[..., :3] = arr[..., :3] + (255 - arr[..., :3]) * g * np.array([1, 0.97, 0.88]); im = Image.fromarray(arr.astype(np.uint8))
    x0 = ox + c.width * (1 - ov)
# mehka vinjeta
v = np.clip(1 - 0.35 * (((x - W / 2) / (W / 2)) ** 2 + ((y - H * 0.55) / (H * 0.7)) ** 2), 0.55, 1)
arr = np.asarray(im).astype(np.float32); arr[..., :3] *= v[..., None]; Image.fromarray(arr.astype(np.uint8)).convert('RGB').save(sys.argv[4] if len(sys.argv) > 4 else D + 'umetnina.png')
