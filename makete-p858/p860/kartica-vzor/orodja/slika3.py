# P860 kartica v3: slikarska angolska savana (plasti) + avti iz igre z gladkim lakom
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
HOR = 565; SUN = np.array([1360.0, 500.0])
# --- nebo: globoko modro -> svetlo -> toplo zlato ob obzorju; sonce desno nizko
t = np.clip(y / HOR, 0, 1)[..., None]
img = lerp(col([34, 70, 140]), col([96, 140, 196]), np.clip(t * 1.5, 0, 1))
img = lerp(img, col([246, 200, 150]), np.clip((t - 0.5) / 0.5, 0, 1) ** 1.6)
ds = np.hypot(x - SUN[0], (y - SUN[1]) * 1.5); glow = (np.exp(-ds / 300) * 0.8 + np.exp(-ds / 60) * 0.5)
img = over(img, col([255, 232, 182]), glow)
# --- oblaki: kopasti, ravno dno, osvetljeni od sonca (desno spodaj), senčni del vijoličast
Dn = np.zeros((H, W), np.float32); cr = np.random.default_rng(3)
for cx, cy, w_, h_ in [(180, 430, 260, 45), (560, 455, 300, 40), (1020, 440, 280, 50), (1450, 420, 220, 45), (760, 330, 300, 45), (1250, 300, 200, 35), (330, 290, 220, 32), (1560, 360, 120, 25), (40, 360, 150, 26)]:
    for k in range(int(w_ / 4)):
        bx = cx + cr.uniform(-w_, w_) * 0.5; r = cr.uniform(0.15, 0.55) * h_ * (1.2 - abs(bx - cx) / w_)
        by = cy - cr.uniform(0, 1.0) * h_ * (1 - abs(bx - cx) / w_ * 1.5)
        Dn += 0.5 * np.exp(-(((x - bx) / (r * 1.3)) ** 2 + ((y - by) / r) ** 2)) * np.clip((cy + h_ * 0.15 - y) / 8, 0, 1)
Dn = Dn * (0.7 + 0.6 * noise(W, H, 10, 13))
Dn = blur(Dn, 3); A = np.clip((Dn - 0.35) * 2.2, 0, 1)
Ds = np.roll(np.roll(Dn, 14, 0), -10, 1)   # gostota nad točko (proti soncu desno zgoraj)
lit = np.clip(0.35 + (Dn - Ds) * 1.1 + (noise(W, H, 30, 14) - 0.5) * 0.5, 0, 1)
ccol = lerp(col([150, 130, 168]), col([255, 238, 214]), lit[..., None]); ccol = lerp(ccol, col([255, 250, 240]), np.clip(lit - 0.8, 0, 1)[..., None] * 3); ccol = over(ccol, col([255, 210, 150]), glow * 0.6)
img = over(img, ccol, A * 0.92)
# tanke koprene
cir = np.clip((noise(W, H, 4, 17, sx=0.2) - 0.55) * 3, 0, 1) * np.exp(-((y - 100) / 90) ** 2)
img = over(img, col([240, 214, 214]), cir * 0.35)
# --- gore: daljno pogorje (modrikasto) + mizaste planote z robom, točilom in jarki
xs = np.arange(W, dtype=np.float32)
def ridge(base, amp, cells, seed): return base - amp * noise(W, 1, cells, seed, oct=5)[0]
far = ridge(HOR - 4, 40, 5, 61)
fm = y >= far[None, :]
img = np.where(fm[..., None], over(lerp(col([150, 150, 182]), col([200, 176, 178]), np.clip((y - far[None, :]) / 60, 0, 1)[..., None]), col([236, 200, 178]), np.ones((H, W)) * 0.25), img)
def mesa(img, cx, top, hw, cliff, talus, base, seed, haze):
    r = noise(W, 1, 30, seed, oct=4)[0]; r2 = noise(W, 1, 6, seed + 1, oct=3)[0]
    d = np.abs(xs - cx) - hw - (r2 - 0.5) * hw * 0.25
    toph = top + (r - 0.5) * 6 + np.clip(d, 0, None) * 0   # skoraj raven vrh
    prof = np.where(d < 0, toph, np.where(d < cliff, toph + (np.clip(d, 0, None) / cliff) ** 1.5 * (talus * 0.18), top + talus * 0.18 + (base - top - talus * 0.18) * (1 - np.exp(-np.clip(d - cliff, 0, None) / talus * 1.3))))
    prof = prof + (r - 0.5) * 8 * (d > 0)
    m = (y >= prof[None, :]) & (y < base + 30)
    side = np.sign(xs - cx)[None, :]   # desna stran proti soncu
    gully = noise(W, H, 60, seed + 2, sx=6.0, oct=4)  # navpični jarki
    rib = noise(W, H, 22, seed + 3, sx=3.0, oct=3); gully = gully * 0.6 + rib * 0.4
    ldist = np.clip((y - prof[None, :]) / 40, 0, 1); gully = lerp(gully * 0 + 0.5, gully, ldist * 0.7 + 0.3)
    capb = np.clip(1 - (y - prof[None, :]) / 22, 0, 1) * (d[None, :] < hw * 0.1 + cliff)   # pas skal pod vrhom
    depth = np.clip((y - prof[None, :]) / (base - top), 0, 1)
    shade = np.clip(0.5 + 0.35 * side + (gully - 0.5) * 1.4 * (1 - capb) - depth * 0.15, 0, 1)
    rock = lerp(col([104, 76, 104]), col([226, 140, 92]), shade[..., None])
    rock = lerp(rock, lerp(col([140, 82, 70]), col([246, 168, 108]), np.clip(0.4 + 0.5 * side, 0, 1)[..., None]), capb[..., None] * 0.8)
    rock = lerp(rock, col([118, 112, 76]), (np.clip(depth * 1.6 - 0.5, 0, 1) * (gully > 0.48))[..., None] * 0.5)   # grmičevje na pobočju
    topg = np.clip(1 - (y - prof[None, :]) / 4, 0, 1)
    rock = lerp(rock, col([112, 110, 74]), topg[..., None] * 0.7)
    rock = over(rock, col([168, 150, 186]), np.full((H, W), haze * 0.7)); rock = over(rock, col([240, 204, 178]), depth * 0.35)
    return np.where(m[..., None], rock, img)
img = mesa(img, 1180, 440, 190, 24, 200, HOR + 6, 91, 0.45)
img = mesa(img, 520, 420, 230, 28, 230, HOR + 8, 81, 0.4)
img = mesa(img, 1530, 480, 60, 14, 120, HOR + 4, 71, 0.55)
img = mesa(img, 60, 470, 90, 14, 130, HOR + 4, 101, 0.55)
# meglica ob vznožju
img = over(img, col([244, 206, 170]), np.exp(-((y - HOR) / 38) ** 2) * 0.75)
# --- savana: zlata trava, sence oblakov, pasovi grmovja za globino
gy = np.clip((y - HOR) / (H - HOR), 0, 1)
gn = noise(W, H, 40, 41, sx=4.0); gs = noise(W, H, 200, 42, sx=10.0, oct=3)
grass = lerp(col([226, 184, 118]), col([170, 124, 60]), gy[..., None] ** 0.8)
grass = grass * (0.84 + 0.25 * gn[..., None]) * (0.88 + 0.2 * gs[..., None])
grass = lerp(grass, col([128, 132, 66]), (np.clip(noise(W, H, 8, 43, sx=2) - 0.55, 0, 1) * 2.2)[..., None] * 0.55)
cs = np.clip((noise(W, H, 3, 44, sx=0.6) - 0.5) * 4, 0, 1); grass = grass * (1 - 0.18 * cs[..., None])   # sence oblakov
grass = over(grass, col([246, 206, 160]), np.clip(1 - (y - HOR) / 110, 0, 1) * 0.55)
img = np.where((y >= HOR)[..., None], grass, img)
# --- tla spredaj: rdeča laterit prst, kolesnice, prah
fy = 690
fe = fy + 30 * noise(W, 1, 6, 51)[0][None, :]
dt = np.clip((y - fe) / 70, 0, 1)
dn = noise(W, H, 50, 52, sx=2.5); dn2 = noise(W, H, 260, 53)
dirt = lerp(col([200, 120, 70]), col([132, 68, 38]), np.clip((y - fy) / 260, 0, 1)[..., None]) * (0.82 + 0.3 * dn[..., None]) * (0.9 + 0.18 * dn2[..., None])
rut = np.exp(-((y - (fy + 120) - (x - 800) * 0.02) / 10) ** 2) + np.exp(-((y - (fy + 170) + (x - 800) * 0.015) / 12) ** 2)
dirt = dirt * (1 - 0.12 * rut[..., None] * (0.6 + 0.6 * dn[..., None]))
img = over(img, dirt, dt)
img = over(img, col([236, 178, 120]), np.clip((noise(W, H, 5, 54, sx=1.5) - 0.45) * 2, 0, 1) * np.exp(-((y - 700) / 90) ** 2) * 0.35)   # prah v zraku
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
dr = ImageDraw.Draw(im, 'RGBA')
for i in range(3200):   # trava v ravnici (perspektiva)
    yy = rng.uniform(HOR + 4, fy + 20); s = ((yy - HOR) / (fy - HOR)) ** 1.2 * 0.9 + 0.1; xx = rng.uniform(0, W); h = rng.uniform(4, 13) * s
    c = (int(rng.uniform(190, 245)), int(rng.uniform(150, 200)), int(rng.uniform(80, 120)), 160)
    dr.line([xx, yy, xx + rng.uniform(-3, 3) * s, yy - h], fill=c, width=1)
for i in range(1100):   # kamni in šopi trave spredaj
    yy = rng.uniform(fy + 10, H); s = (yy - fy + 60) / 200; xx = rng.uniform(0, W)
    if rng.random() < 0.5:
        r = rng.uniform(1.5, 6) * s; dr.ellipse([xx - r * 1.5, yy - r * 0.2, xx + r * 1.7, yy + r * 0.7], fill=(70, 38, 24, 120))
        dr.ellipse([xx - r * 1.3, yy - r, xx + r * 1.2, yy + r * 0.3], fill=(150, 104, 80, 255)); dr.ellipse([xx - r * 0.2, yy - r * 0.9, xx + r * 1.0, yy - r * 0.1], fill=(236, 186, 140, 220))
    else:
        h = rng.uniform(8, 26) * s
        for k in range(6): a = rng.uniform(-0.8, 0.8); dr.line([xx, yy, xx + np.sin(a) * h, yy - np.cos(a) * h], fill=(int(rng.uniform(170, 230)), int(rng.uniform(140, 180)), 76, 220), width=max(1, int(2 * s)))
for i in range(420):
    yy = rng.uniform(HOR + 6, fy - 5); s_ = ((yy - HOR) / (fy - HOR)); xx = rng.uniform(0, W); rr = (1.5 + 9 * s_ ** 1.3) * rng.uniform(0.6, 1.4)
    g = int(rng.uniform(0, 30))
    for k in range(5):
        ox_, oy_ = rng.normal(0, rr * 0.9), rng.normal(0, rr * 0.25); q = rr * rng.uniform(0.5, 0.9)
        dr.ellipse([xx + ox_ - q * 1.2, yy + oy_ - q, xx + ox_ + q * 1.2, yy + oy_ + q * 0.3], fill=(58 + g, 70 + g, 34, 230))
    dr.ellipse([xx - rr * 0.2, yy - rr * 1.0, xx + rr * 1.1, yy - rr * 0.5], fill=(150 + g, 146 + g, 70, 170))
im = im.filter(ImageFilter.GaussianBlur(0.6))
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
    cc = lerp(col([34, 50, 24]), col([150, 152, 66]), lt[..., None]); cc = lerp(cc, col([208, 176, 92]), (np.clip(lt - 0.75, 0, 1) * 2.5)[..., None] * 0.6)
    base_rgb = np.asarray(im.crop((x0c, y0c, x1c, y1c))).astype(np.float32)
    out = base_rgb.copy(); ta = trunk[..., 3:4] / 255
    tr = trunk[..., :3] * (1 - 0.35 * a[..., None]); out[..., :3] = lerp(out[..., :3], tr, ta)
    out[..., :3] = lerp(out[..., :3], cc, a[..., None])
    hz = col([240, 204, 172]); out[..., :3] = lerp(out[..., :3], hz, haze * np.clip(ta[..., 0] + a, 0, 1)[..., None])
    im.paste(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)), (x0c, y0c)); return im
for i in range(70):   # daljni pas
    xx = rng.uniform(0, W); yy = rng.uniform(HOR + 3, HOR + 34); s = 0.05 + (yy - HOR) / 34 * 0.06
    im = tree(im, xx, yy, s, 200 + i, 'baobab' if rng.random() < 0.12 else 'acacia', haze=0.5 - (yy - HOR) / 34 * 0.2)
for i in range(16):
    xx = rng.uniform(0, W); yy = rng.uniform(HOR + 36, HOR + 100); s = 0.14 + (yy - HOR) / 100 * 0.16
    if 420 < xx < 1180: continue
    im = tree(im, xx, yy, s, 300 + i, 'baobab' if rng.random() < 0.25 else 'acacia', haze=0.25)
im = tree(im, 900, HOR + 60, 0.42, 5, 'baobab', haze=0.2)
im = tree(im, 190, 660, 1.15, 1); im = tree(im, 1450, 650, 0.95, 2)
# zračna perspektiva ob obzorju
arr = np.asarray(im).astype(np.float32); arr[..., :3] = over(arr[..., :3], col([248, 210, 170]), np.exp(-((y - HOR - 6) / 24) ** 2) * 0.35); im = Image.fromarray(arr.astype(np.uint8))
# --- avti: gladek lak (brez lis odseva), topla svetloba
def paint(a, mk):
    rgb = a[..., :3]; al = a[..., 3]; h_, w_ = al.shape; yy = np.arange(h_)[:, None] * np.ones((1, w_))
    mx = rgb.max(-1); mn = rgb.min(-1); lum = rgb.mean(-1); sat = (mx - mn) / (mx + 1)
    sel = (sat > 0.45) & (al > 200); body = np.median(rgb[sel], 0)
    bc = body - body.mean(); cc = rgb - lum[..., None]
    cos = (cc * bc).sum(-1) / (np.linalg.norm(cc, axis=-1) * np.linalg.norm(bc) + 1e-3)
    hl = min(mk[2][1], mk[3][1])
    pc = (al > 200) & (sat > 0.28) & (cos > 0.88)
    gl = (al > 200) & (sat <= 0.3) & (lum > 120) & (yy < hl - 6)
    # gl samo, kjer je okoli lak (streha, pokrov), ne stekla
    near = blur(pc.astype(np.float32), 40) > 0.08; gl = gl & near
    pm = pc | gl
    bl = body.mean(); L = np.where(pc, lum, bl * 1.05)
    r = w_ * 0.03; Lb = blur(L * pm, r) / (blur(pm.astype(np.float32), r) + 1e-3)
    s = np.clip(1 + 0.75 * (Lb / bl - 1), 0.55, 1.35)
    top = np.clip((hl - yy) / (hl + 1), 0, 1)   # zgornje ploskve malo svetlejše
    new = body[None, None, :] * (s * (1 + 0.12 * top))[..., None]
    sp = blur(gl.astype(np.float32), r * 2.5) * 0.18 + np.exp(-((yy - hl * 0.55) / (hl * 0.12)) ** 2) * 0.12 * top
    new = lerp(new, col([255, 244, 226]), np.clip(sp, 0, 0.5)[..., None])
    m = blur(pm.astype(np.float32), 1.2) * (al > 200)
    rgb2 = lerp(rgb, new, np.clip(m, 0, 1)[..., None])
    # stekla: gladka temna modrikasta z mehkim odsevom
    gm = (al > 200) & (sat <= 0.3) & (yy < hl - 4) & ~pm
    gmf = gm.astype(np.float32); rg = w_ * 0.02
    gL = blur(np.minimum(lum, 105) * gmf, rg) / (blur(gmf, rg) + 1e-3)
    gcol = col([52, 66, 86])[None, None, :] * (0.7 + 0.6 * gL / 105)[..., None]
    gcol = lerp(gcol, col([170, 186, 204]), (np.clip(blur((lum > 150).astype(np.float32) * gmf, rg * 3), 0, 1) * 0.35)[..., None])
    gb = blur(gmf, 1.2) * (al > 200)
    rgb2 = lerp(rgb2, gcol, (np.clip(gb, 0, 1) * 0.9)[..., None])
    a[..., :3] = rgb2 * np.array([1.04, 0.98, 0.92]); return a
D = sys.argv[1]; marks = json.load(open(D + 'marks.json')); order = sys.argv[2].split(','); sc = float(sys.argv[3])
cars = []
for i, idn in enumerate(order):
    c = Image.open(D + idn + '.png'); b = c.getbbox(); k = sc * (1 + i * 0.035)
    cc = c.crop(b); cc = cc.resize((int(cc.width * k), int(cc.height * k)), Image.LANCZOS)
    mk = [((p[0] - b[0]) * k, (p[1] - b[1]) * k) for p in marks[idn]]
    a = np.asarray(cc).astype(np.float32)
    cars.append((Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), mk))
tot = sum(c.width for c, _ in cars); ov = 0.12; span = tot - sum(c.width for c, _ in cars[1:]) * ov
x0 = (W - span) / 2; groundY = 800
for i, (c, mk) in enumerate(cars):
    gy_ = groundY + i * 8 - 30
    wheelsY = max(p[1] for p in mk[4:8]); ox = x0; oy = gy_ - wheelsY
    sh = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(sh); pts = [(ox + p[0], oy + p[1]) for p in (mk[4], mk[5], mk[7], mk[6])]
    cx = sum(p[0] for p in pts) / 4; cy = sum(p[1] for p in pts) / 4
    sd.polygon([(cx + (p[0] - cx) * 1.25 - 25, cy + (p[1] - cy) * 1.6) for p in pts], fill=200); sh = sh.filter(ImageFilter.GaussianBlur(14))
    im = Image.composite(Image.new('RGBA', (W, H), (52, 26, 16, 255)), im, sh)
    for p in (mk[5], mk[7]):
        dl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(dl)
        for j in range(30):
            px_, py_ = ox + p[0] + rng.normal(30, 45), oy + p[1] + rng.normal(-16, 14); r = rng.uniform(10, 36)
            dd.ellipse([px_ - r, py_ - r * 0.6, px_ + r, py_ + r * 0.6], fill=(222, 172, 122, int(rng.uniform(14, 34))))
        im = Image.alpha_composite(im, dl.filter(ImageFilter.GaussianBlur(9)))
    im.alpha_composite(c, (int(ox), int(oy)))
    gl = np.zeros((H, W), np.float32)
    for p in (mk[2], mk[3]):
        hx, hy = ox + p[0], oy + p[1]; dd = np.hypot(x - hx, (y - hy) * 1.25)
        gl += np.exp(-dd / 9) + np.exp(-dd / 40) * 0.35 + np.exp(-np.abs(y - hy) / 2.5) * np.exp(-np.abs(x - hx) / 70) * 0.35
    g = np.clip(gl, 0, 1)[..., None]; arr = np.asarray(im).astype(np.float32); arr[..., :3] = arr[..., :3] + (255 - arr[..., :3]) * g * np.array([1, 0.97, 0.88]); im = Image.fromarray(arr.astype(np.uint8))
    x0 = ox + c.width * (1 - ov)
v = np.clip(1 - 0.3 * (((x - W / 2) / (W / 2)) ** 2 + ((y - H * 0.55) / (H * 0.7)) ** 2), 0.6, 1)
arr = np.asarray(im).astype(np.float32); arr[..., :3] *= v[..., None]; Image.fromarray(arr.astype(np.uint8)).convert('RGB').save(sys.argv[4])
