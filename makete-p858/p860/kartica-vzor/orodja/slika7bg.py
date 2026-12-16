# P860 kartica v7 (večji avti, nižje gore): bolj podrobna savana ob zahajanju + avti iz igre (mehkejša svetloba, mehke sence)
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7)
W, H = 1600, 900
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
y = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); x = np.ones((H, 1), np.float32) * np.arange(W, dtype=np.float32)[None, :]
xs = np.arange(W, dtype=np.float32)
HOR = 560; SUN = np.array([1390.0, 515.0])
# --- nebo: globoka modrina zgoraj, svetla sredina, rožnato-zlat pas ob obzorju (pozno popoldne)
t = np.clip(y / HOR, 0, 1)[..., None]
img = lerp(col([18, 64, 158]), col([62, 132, 214]), np.clip(t * 1.5, 0, 1))
img = lerp(img, col([150, 186, 226]), np.clip((t - 0.5) / 0.3, 0, 1) ** 1.3 * 0.7)
img = lerp(img, col([250, 176, 132]), np.clip((t - 0.72) / 0.28, 0, 1) ** 1.3)
img = lerp(img, col([252, 222, 172]), np.clip((t - 0.9) / 0.1, 0, 1) ** 1.5 * 0.7)
ds = np.hypot(x - SUN[0], (y - SUN[1]) * 1.6); glow = np.exp(-ds / 340) * 0.5 + np.exp(-ds / 70) * 0.5 + np.exp(-ds / 18) * 0.6
img = over(img, col([255, 236, 190]), np.clip(glow, 0, 1))
# žarki sonca (mehki)
ang = np.arctan2(y - SUN[1], x - SUN[0]); rays = (np.sin(ang * 23 + 0.7) * 0.5 + 0.5) ** 3 * np.exp(-ds / 520) * (y < SUN[1] + 10)
img = over(img, col([255, 232, 196]), rays * 0.0)
# --- oblaki: kopasti, ravno dno; osvetljeni z desne in od spodaj (nizko sonce), rožnate sence, svetli robovi
def cloud_field(spec, seed):
    Dn = np.zeros((H, W), np.float32); cr = np.random.default_rng(seed)
    for cx, cy, w_, h_ in spec:
        n = int(w_ / 3)
        for k in range(n):
            u = cr.uniform(-1, 1); bx = cx + u * w_ * 0.5; prof = (1 - u * u) ** 0.6
            r = cr.uniform(0.25, 0.6) * h_ * (0.45 + 0.7 * prof)
            by = cy - cr.uniform(0.1, 1.0) * h_ * prof * 0.9
            yb = cy + h_ * 0.08
            Dn += 0.55 * np.exp(-(((x - bx) / (r * 1.25)) ** 2 + ((y - by) / r) ** 2)) * np.clip((yb - y) / 6, 0, 1)
    return Dn
cr0 = np.random.default_rng(21); spec = []
for k in range(42):
    yy = 170 + 360 * cr0.random() ** 0.45; s_ = 0.4 + 0.8 * (1 - (yy - 170) / 360)
    spec.append((cr0.uniform(-40, W + 40), yy, cr0.uniform(70, 210) * s_, cr0.uniform(14, 30) * s_))
Dn = cloud_field(spec, 3)
fine = noise(W, H, 40, 13, oct=5); Dn = Dn * (0.72 + 0.56 * fine)
Dn = blur(Dn, 2.2); A = np.clip((Dn - 0.33) * 2.4, 0, 1)
sv = np.array([-(x[0, 0] - 0) * 0, 0]);
Dsun = np.roll(np.roll(Dn, 6, 0), -14, 1)   # gostota proti soncu (desno, malo nižje)
Dtop = np.roll(Dn, 12, 0)                    # gostota nad točko (nebo od zgoraj)
lsun = np.clip(0.45 + (Dn - Dsun) * 1.2, 0, 1); ltop = np.clip(0.5 + (Dn - Dtop) * 1.0, 0, 1)
edge = np.clip(1 - (Dn - 0.33) * 3.2, 0, 1)
ccol = lerp(col([170, 128, 160]), col([246, 206, 206]), ltop[..., None] * 0.8)
ccol = lerp(ccol, col([255, 196, 150]), (lsun ** 1.5)[..., None] * 0.85)
ccol = lerp(ccol, col([255, 248, 236]), (np.clip(lsun * ltop - 0.45, 0, 1) * 2)[..., None])
ccol = lerp(ccol, col([255, 236, 210]), (edge * 0.5)[..., None])   # prosojen svetel rob
ccol = over(ccol, col([255, 214, 170]), np.clip(glow, 0, 1) * 0.55)
ccol = lerp(ccol, ccol * col([1.0, 0.92, 0.86]), np.clip((y - 300) / 220, 0, 1)[..., None]); img = over(img, ccol, A * 0.97)
cir = np.clip((noise(W, H, 4, 17, sx=0.15) - 0.55) * 3, 0, 1) * np.exp(-((y - 150) / 80) ** 2)
img = over(img, col([236, 214, 222]), cir * 0.3)
# --- gore: daljni greben + mizaste gore v modro-vijolični meglici
def ridge(base, amp, cells, seed): return base - amp * noise(W, 1, cells, seed, oct=5)[0]
far = ridge(HOR - 6, 34, 4, 61)
fm = y >= far[None, :]
fc = lerp(col([176, 166, 200]), col([222, 196, 196]), np.clip((y - far[None, :]) / 40, 0, 1)[..., None])
img = np.where(fm[..., None], fc, img)
def mesa(img, cx, top, hw, sw, hs, L, base, seed, haze):
    r = noise(W, 1, 40, seed, oct=4)[0]; r2 = noise(W, 1, 5, seed + 1, oct=3)[0]
    d = np.abs(xs - cx) - hw * (0.9 + 0.2 * r2)
    dd = np.clip(d, 0, None)
    prof = top + (r - 0.5) * 3 + hs * np.minimum(1, dd / sw) ** 0.8 + (base - top - hs) * (1 - np.exp(-np.clip(dd - sw, 0, None) / L))
    prof = prof + (r - 0.5) * 6 * (d > 0)
    m = (y >= prof[None, :]) & (y < base + 40)
    side = np.clip((xs - cx) / (hw * 1.2), -1, 1)[None, :]
    rel = np.clip((y - prof[None, :]) / (base - top), 0, 1)
    ero = noise(W, H, 50, seed + 2, sx=3.0, oct=4); ero2 = noise(W, H, 14, seed + 3, sx=1.5, oct=3)
    cap = np.exp(-((y - prof[None, :] - 5) / 6) ** 2) * (d[None, :] < sw * 0.6)
    capsh = np.exp(-((y - prof[None, :] - 17) / 6) ** 2) * (d[None, :] < sw * 0.6)
    slope = (d[None, :] > 0) * 1.0
    face = 0.55 + 0.32 * side + (ero - 0.5) * 0.35 + (ero2 - 0.5) * 0.3 - rel * 0.1 + slope * 0.08 * np.sign(side)
    face = np.clip(face + cap * 0.25 - capsh * 0.15, 0, 1)
    rock = lerp(col([70, 72, 124]), col([206, 118, 84]), face[..., None] ** 0.9)
    rock = lerp(rock, col([246, 172, 120]), (np.clip(face - 0.72, 0, 1) * 2.5)[..., None])
    veg = np.clip(rel * 1.8 - 0.6, 0, 1) * np.clip((ero2 - 0.42) * 4, 0, 1)
    rock = lerp(rock, col([120, 116, 98]), veg[..., None] * 0.45)
    rock = over(rock, col([150, 150, 200]), np.full((H, W), haze * 0.45)); rock = over(rock, col([232, 176, 146]), rel ** 1.8 * 0.25)
    return np.where(m[..., None], rock, img)
img = mesa(img, 1560, 505, 90, 8, 10, 70, HOR + 2, 71, 0.55)
img = mesa(img, 40, 500, 130, 8, 10, 80, HOR + 2, 101, 0.55)
img = mesa(img, 1140, 488, 200, 14, 14, 150, HOR + 4, 91, 0.42)
img = mesa(img, 470, 478, 230, 16, 16, 170, HOR + 5, 81, 0.38)
img = over(img, col([246, 204, 166]), np.exp(-((y - HOR + 2) / 22) ** 2) * 0.45)
# --- vmesna plast: nizki valoviti griči v meglici
hp = HOR + 4 - 22 * noise(W, 1, 6, 131, oct=4)[0] * np.clip(np.abs(xs - 800) / 500, 0.2, 1)
hm = (y >= hp[None, :]) & (y < HOR + 14)
hn = noise(W, H, 30, 132, sx=3)
hc = lerp(col([150, 140, 150]), col([196, 168, 150]), np.clip((y - hp[None, :]) / 20, 0, 1)[..., None]) * (0.92 + 0.14 * hn[..., None])
hc = lerp(hc, col([110, 120, 96]), (np.clip(hn - 0.55, 0, 1) * 2)[..., None] * 0.35)
img = np.where(hm[..., None], hc, img)
# --- savana: zlata trava, valovita ravnina, sence oblakov
gy = np.clip((y - HOR) / (H - HOR), 0, 1)
gn = noise(W, H, 40, 41, sx=4.0); gs = noise(W, H, 220, 42, sx=10.0, oct=3)
grass = lerp(col([240, 188, 104]), col([184, 120, 46]), gy[..., None] ** 0.8)
grass = grass * (0.85 + 0.24 * gn[..., None]) * (0.9 + 0.18 * gs[..., None])
grass = lerp(grass, col([132, 136, 70]), (np.clip(noise(W, H, 8, 43, sx=2.5) - 0.55, 0, 1) * 2.2)[..., None] * 0.5)
cs = np.clip((noise(W, H, 3, 44, sx=0.5) - 0.5) * 4, 0, 1); grass = grass * (1 - 0.16 * cs[..., None])
grass = over(grass, col([248, 214, 172]), np.clip(1 - (y - HOR) / 90, 0, 1) * 0.6)
img = np.where((y >= HOR)[..., None], grass, img)
# --- makadam spredaj: rdečkasta prst, pot s kolesnicami, kamenčki
fy = 700
fe = fy + 26 * noise(W, 1, 7, 51)[0][None, :]
dt = np.clip((y - fe) / 50, 0, 1)
dn = noise(W, H, 60, 52, sx=2.5); dn2 = noise(W, H, 300, 53); dn3 = noise(W, H, 14, 55, sx=3)
dirt = lerp(col([212, 128, 72]), col([128, 62, 34]), np.clip((y - fy) / 240, 0, 1)[..., None] ** 0.9) * (0.84 + 0.26 * dn[..., None]) * (0.9 + 0.16 * dn2[..., None])
road = np.exp(-((y - 790 - (x - 800) * 0.015) / 70) ** 2)   # svetlejša utrjena pot pod avti
dirt = lerp(dirt, col([226, 170, 118]) * (0.9 + 0.2 * dn3[..., None]), (road * 0.5)[..., None])
for yo, sl, w_ in [(742, 0.012, 5), (760, 0.012, 6), (834, -0.01, 8), (858, -0.01, 9)]:
    rut = np.exp(-((y - yo - (x - 800) * sl + (dn3 - 0.5) * 6) / w_) ** 2)
    dirt = dirt * (1 - 0.13 * rut[..., None] * (0.6 + 0.6 * dn[..., None]))
    rl = np.exp(-((y - yo - w_ * 1.4 - (x - 800) * sl) / (w_ * 0.6)) ** 2); dirt = lerp(dirt, col([240, 196, 150]), (rl * 0.18)[..., None])
img = over(img, dirt, dt)
img = over(img, col([238, 186, 132]), np.clip((noise(W, H, 5, 54, sx=1.5) - 0.42) * 2, 0, 1) * np.exp(-((y - 705) / 80) ** 2) * 0.35)
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
dr = ImageDraw.Draw(im, 'RGBA')
for i in range(4200):   # trava v ravnici
    yy = rng.uniform(HOR + 3, fy + 26); s = ((yy - HOR) / (fy - HOR)) ** 1.2 * 0.9 + 0.1; xx = rng.uniform(0, W); h = rng.uniform(4, 14) * s
    c = (int(rng.uniform(196, 248)), int(rng.uniform(156, 206)), int(rng.uniform(86, 128)), 150)
    dr.line([xx, yy, xx + rng.uniform(-3, 3) * s, yy - h], fill=c, width=1)
for i in range(240):   # grmi v ravnini (perspektiva), osvetljeni z desne
    yy = rng.uniform(HOR + 5, fy - 2); s_ = ((yy - HOR) / (fy - HOR)); xx = rng.uniform(0, W); rr = (1.4 + 9 * s_ ** 1.3) * rng.uniform(0.6, 1.4)
    g = int(rng.uniform(0, 30)); hz = 1 - s_
    base_c = np.array([56 + g, 70 + g, 34]) * (1 - hz * 0.5) + np.array([196, 170, 150]) * hz * 0.5
    dr.ellipse([xx - rr * 1.6, yy - rr * 0.15, xx + rr * 1.2, yy + rr * 0.35], fill=(120, 84, 46, 90))
    for k in range(6):
        ox_, oy_ = rng.normal(0, rr * 0.9), rng.normal(0, rr * 0.25); q = rr * rng.uniform(0.5, 0.9)
        dr.ellipse([xx + ox_ - q * 1.2, yy + oy_ - q, xx + ox_ + q * 1.2, yy + oy_ + q * 0.3], fill=tuple(int(v) for v in base_c) + (235,))
    lc = np.array([168 + g, 160 + g, 78]) * (1 - hz * 0.4) + np.array([240, 210, 170]) * hz * 0.4
    dr.ellipse([xx - rr * 0.1, yy - rr * 1.0, xx + rr * 1.2, yy - rr * 0.45], fill=tuple(int(v) for v in lc) + (180,))
for i in range(950):   # kamenčki in šopi trave spredaj
    yy = rng.uniform(fy + 8, H); s = (yy - fy + 60) / 200; xx = rng.uniform(0, W)
    onroad = abs(yy - 790 - (xx - 800) * 0.015) < 55
    if rng.random() < (0.8 if onroad else 0.62):
        r = rng.uniform(1.0, 5) * s; dr.ellipse([xx - r * 1.8, yy - r * 0.1, xx + r * 1.4, yy + r * 0.6], fill=(80, 40, 22, 110))
        dr.ellipse([xx - r * 1.3, yy - r, xx + r * 1.2, yy + r * 0.3], fill=(int(rng.uniform(140, 175)), 100, 76, 255)); dr.ellipse([xx - r * 0.1, yy - r * 0.95, xx + r * 1.0, yy - r * 0.15], fill=(240, 194, 150, 220))
    elif not onroad:
        h = rng.uniform(8, 28) * s
        for k in range(7): a = rng.uniform(-0.8, 0.8); dr.line([xx, yy, xx + np.sin(a) * h, yy - np.cos(a) * h], fill=(int(rng.uniform(176, 236)), int(rng.uniform(144, 186)), 78, 225), width=max(1, int(2 * s)))
im = im.filter(ImageFilter.GaussianBlur(0.55))
# --- drevesa: akacije s polno ploščato krošnjo, baobabi
def tree(im, cx, base, s, seed, kind='acacia', haze=0.0):
    r = np.random.default_rng(seed)
    hw = 165 * s; ct = base - 230 * s; th = 46 * s
    x0, x1, y0, y1 = int(cx - hw * 1.3), int(cx + hw * 1.3), int(ct - th * 1.5), int(base + 4)
    x0c, y0c = max(0, x0), max(0, y0); x1c, y1c = min(W, x1), min(H, y1)
    if x1c <= x0c or y1c <= y0c: return im
    pw, ph = x1c - x0c, y1c - y0c; px = np.arange(pw)[None, :] + x0c; py = np.arange(ph)[:, None] + y0c
    lay = Image.new('RGBA', (pw, ph), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    bark = (86, 62, 48, 255)
    if kind == 'acacia':
        fx, fyk = cx + r.uniform(-8, 8) * s, base - 95 * s
        d.line([cx - x0c, base - y0c, fx - x0c, fyk - y0c], fill=bark, width=max(2, int(14 * s)))
        for k in range(7):
            tx = cx + (k - 3) / 3 * hw * 0.8 + r.uniform(-10, 10) * s
            d.line([fx - x0c, fyk - y0c, tx - x0c, ct + th * 0.4 - y0c], fill=bark, width=max(1, int((10 - abs(k - 3) * 2.2) * s)))
    else:
        tw = 42 * s; tht = 150 * s
        d.polygon([(cx - tw - x0c, base - y0c), (cx - tw * 0.75 - x0c, base - tht - y0c), (cx + tw * 0.75 - x0c, base - tht - y0c), (cx + tw - x0c, base - y0c)], fill=(132, 108, 92, 255))
        d.polygon([(cx + tw * 0.25 - x0c, base - y0c), (cx + tw * 0.3 - x0c, base - tht - y0c), (cx + tw * 0.75 - x0c, base - tht - y0c), (cx + tw - x0c, base - y0c)], fill=(178, 146, 120, 255))
        for k in range(10):
            a = -np.pi / 2 + r.uniform(-1.2, 1.2); L = r.uniform(45, 90) * s; bx0 = cx + r.uniform(-tw * 0.6, tw * 0.6)
            d.line([bx0 - x0c, base - tht - y0c, bx0 + np.cos(a) * L - x0c, base - tht + np.sin(a) * L - y0c], fill=(120, 96, 80, 255), width=max(1, int(8 * s)))
        hw = 110 * s; ct = base - tht - 55 * s; th = 40 * s
    trunk = np.asarray(lay).astype(np.float32)
    # gostota krošnje: veliko mehkih kep, ravno zgoraj
    Dc = np.zeros((ph, pw), np.float32); n = int(60 + 40 * s) if kind == 'acacia' else 30
    for k in range(n):
        bx = cx + r.uniform(-1, 1) * hw * (0.95 if kind == 'acacia' else 1.0); u = abs(bx - cx) / hw
        by = ct + r.uniform(-0.2, 0.7) * th * (1 - 0.3 * u); rr = r.uniform(0.22, 0.42) * th * (1.2 - 0.4 * u) + 2
        Dc += np.exp(-(((px - bx) / (rr * 1.7)) ** 2 + ((py - by) / rr) ** 2))
    if kind == 'acacia': Dc *= np.clip((py - (ct - th * 0.55)) / (th * 0.25) + 1, 0, 1)   # ploščat vrh
    fn = noise(pw, ph, max(3, pw / max(3, 9 * s)), seed + 5, oct=3)
    Dc = Dc * (0.75 + 0.5 * fn)
    a = np.clip((Dc - 0.45) * 3.2, 0, 1)
    Dsh = np.roll(np.roll(Dc, -max(1, int(8 * s)), 1), max(1, int(7 * s)), 0)
    lt = np.clip(0.5 + (Dc - Dsh) * -0.8 + (ct - py) / th * 0.35 + (fn - 0.5) * 0.9, 0, 1)
    cc = lerp(col([20, 38, 16]), col([98, 124, 42]), lt[..., None]); cc = lerp(cc, col([196, 170, 78]), (np.clip(lt - 0.75, 0, 1) * 2.5)[..., None] * 0.6)
    base_rgb = np.asarray(im.crop((x0c, y0c, x1c, y1c))).astype(np.float32)
    out = base_rgb.copy(); ta = trunk[..., 3:4] / 255
    tr = trunk[..., :3] * (1 - 0.35 * a[..., None]); out[..., :3] = lerp(out[..., :3], tr, ta)
    out[..., :3] = lerp(out[..., :3], cc, a[..., None])
    hz = col([240, 204, 172]); out[..., :3] = lerp(out[..., :3], hz, haze * np.clip(ta[..., 0] + a, 0, 1)[..., None])
    im.paste(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)), (x0c, y0c)); return im
for i in range(55):   # daljni pas dreves
    xx = rng.uniform(0, W); yy = rng.uniform(HOR + 3, HOR + 30); s = 0.05 + (yy - HOR) / 30 * 0.05
    im = tree(im, xx, yy, s, 200 + i, 'baobab' if rng.random() < 0.12 else 'acacia', haze=0.55 - (yy - HOR) / 30 * 0.2)
for i in range(14):
    xx = rng.uniform(0, W); yy = rng.uniform(HOR + 32, HOR + 95); s = 0.13 + (yy - HOR) / 95 * 0.15
    if 380 < xx < 1220: continue
    im = tree(im, xx, yy, s, 300 + i, 'baobab' if rng.random() < 0.25 else 'acacia', haze=0.28)
im = tree(im, 905, HOR + 52, 0.36, 5, 'baobab', haze=0.24)
im = tree(im, 640, HOR + 34, 0.2, 6, 'acacia', haze=0.32)
im = tree(im, 185, 668, 1.15, 1); im = tree(im, 1455, 655, 0.95, 2)
# platnena tekstura (čopič) in zračna perspektiva
bt = noise(W, H, 160, 81, sx=0.35, oct=2) - 0.5
arr = np.asarray(im).astype(np.float32); arr[..., :3] *= (1 + bt * 0.06)[..., None]
arr[..., :3] = over(arr[..., :3], col([248, 214, 176]), np.exp(-((y - HOR - 4) / 18) ** 2) * 0.2)
im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
im.convert('RGB').save(sys.argv[1])
