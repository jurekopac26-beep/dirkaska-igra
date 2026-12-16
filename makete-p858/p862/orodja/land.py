# P862 v12: ozadje kartice proge v slogu pokalnih kartic (nebo, gore v meglici, pokrajina države, en svetel avto iz igre)
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1600, 900
def noise(w, h, cells, seed, oct=5):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(oct):
        gw, gh = max(2, int(cells * 2 ** o)), max(2, int(cells * 2 ** o * h / w))
        g = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += np.asarray(g, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot
def lerp(a, b, t): return a + (b - a) * t
def C(c): return np.array(c, np.float32)
def over(img, c, a): return lerp(img, C(c), np.clip(a, 0, 1)[..., None])
Y = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
X = np.ones((H, 1), np.float32) * np.arange(W, dtype=np.float32)[None, :]

# biomi: nebo (vrh, obzorje), oblaki, gore [(višina, hrapavost, barva, sneg)], tla, rastje, morje, vulkan
P = {
 'silkeborg': dict(sky=((70,130,205),(205,222,236)), cl=.55, mt=[(.06,3,(120,150,150),0),(.10,4,(70,110,75),0)], gr=(92,140,62), veg=[('decid',.5),('conifer',.4)], lake=1),
 'kagerod': dict(sky=((80,135,210),(215,228,238)), cl=.5, mt=[(.05,3,(110,140,130),0),(.08,4,(62,96,64),0)], gr=(150,160,70), veg=[('conifer',.6),('decid',.2)], fields=1),
 'sosnova': dict(sky=((75,130,205),(212,224,234)), cl=.5, mt=[(.08,3,(115,140,150),0),(.11,4,(80,112,70),0)], gr=(130,150,62), veg=[('conifer',.6)], fields=1),
 'pembrey': dict(sky=((105,140,180),(205,212,218)), cl=.8, mt=[(.09,2,(120,140,140),0)], gr=(110,150,70), veg=[('bush',.3)], sea=(80,120,140), dunes=(200,190,150)),
 'kildare': dict(sky=((100,135,180),(210,215,220)), cl=.85, mt=[(.04,2,(120,140,140),0)], gr=(80,150,60), veg=[('hedge',.6),('decid',.3)]),
 'aguascalientes': dict(sky=((60,125,210),(225,220,205)), cl=.25, mt=[(.13,4,(160,130,120),0),(.08,5,(150,120,85),0)], gr=(185,160,105), veg=[('cactus',.4),('yucca',.3),('mesq',.3)]),
 'lombok': dict(sky=((55,125,210),(220,230,236)), cl=.6, mt=[(.06,3,(90,130,120),0)], volc=(.30,(95,120,120),0), gr=(85,150,60), veg=[('palm',.6),('decid',.2)], sea=(60,140,170)),
 'buriram': dict(sky=((80,140,200),(232,228,210)), cl=.45, mt=[], gr=(120,165,60), veg=[('palm',.5)], paddy=1),
 'hiva': dict(sky=((80,145,210),(236,228,206)), cl=.15, mt=[(.03,2,(190,170,140),0)], gr=(210,185,140), veg=[('poplar',.25),('bush',.2)], sand=1),
 'batangas': dict(sky=((60,130,210),(222,232,236)), cl=.6, mt=[(.10,3,(100,140,130),0)], volc=(.20,(95,125,115),0), gr=(80,150,55), veg=[('palm',.7)], sea=(70,140,175)),
 'bikernieki': dict(sky=((85,135,200),(215,225,235)), cl=.55, mt=[], gr=(110,140,60), veg=[('pine',.7),('birch',.3)]),
 'zandvoort': dict(sky=((85,140,205),(220,228,234)), cl=.55, mt=[(.05,2,(205,195,150),0)], gr=(140,155,90), veg=[('grass',.9),('bush',.35)], sea=(90,140,160), dunes=(215,200,160)),
 'montreal': dict(sky=((70,135,210),(215,226,236)), cl=.45, mt=[(.06,2,(110,140,150),0)], gr=(95,150,65), veg=[('maple',.6),('decid',.3)], lake=1),
 'quezaltepeque': dict(sky=((60,130,210),(222,230,234)), cl=.55, mt=[(.07,3,(100,140,130),0)], volc=(.27,(85,120,105),0), gr=(95,150,55), veg=[('decid',.4),('palm',.2),('bush',.3)]),
 'sepang': dict(sky=((55,125,205),(225,232,236)), cl=.7, mt=[(.06,3,(95,135,125),0)], gr=(85,150,55), veg=[('oilpalm',.8)]),
 'sakhir': dict(sky=((105,155,205),(238,228,205)), cl=.05, mt=[(.015,2,(205,185,150),0)], gr=(222,198,155), veg=[('date',.15)], sand=1, haze=.25),
 'lusail': dict(sky=((90,150,210),(236,230,210)), cl=.1, mt=[], gr=(220,200,160), veg=[('date',.3)], sand=1, sea=(80,160,180)),
 'tuzla': dict(sky=((70,135,210),(222,228,232)), cl=.4, mt=[(.10,3,(120,140,160),0)], gr=(150,155,80), veg=[('stonepine',.4),('cypress',.3),('bush',.3)], sea=(60,120,170)),
 'envalira': dict(sky=((45,110,210),(205,222,240)), cl=.4, mt=[(.40,5,(130,140,165),1),(.30,6,(110,110,105),1)], gr=(110,135,70), veg=[('pine',.4)], alp=1),
 'cup': dict(sky=((70,140,210),(235,225,205)), cl=.4, mt=[(.08,3,(150,145,160),0)], gr=(170,155,80), veg=[('mesq',.4),('bush',.4)]),
 'riohondo': dict(sky=((70,140,210),(230,225,210)), cl=.35, mt=[(.10,3,(140,145,170),1)], gr=(160,150,80), veg=[('mesq',.5),('bush',.4)]),
 'nring': dict(sky=((85,130,190),(210,218,226)), cl=.7, mt=[(.12,3,(105,125,130),0),(.16,4,(58,90,60),0)], gr=(95,140,60), veg=[('conifer',.6),('decid',.3)]),
 'spa': dict(sky=((85,130,190),(212,220,228)), cl=.75, mt=[(.14,3,(100,125,125),0),(.18,4,(55,90,55),0)], gr=(95,145,60), veg=[('conifer',.5),('decid',.4)]),
 'rbring': dict(sky=((55,120,210),(215,228,240)), cl=.45, mt=[(.38,5,(125,140,165),1),(.24,4,(60,95,70),0)], gr=(100,150,60), veg=[('conifer',.5)], alp=1),
 'livorno': dict(sky=((60,130,215),(226,230,232)), cl=.3, mt=[(.12,3,(130,145,160),0),(.10,4,(110,130,80),0)], gr=(160,160,85), veg=[('cypress',.5),('stonepine',.3),('olive',.3)], sea=(55,125,180)),
 'hakone': dict(sky=((60,125,205),(220,228,236)), cl=.45, mt=[(.14,3,(70,110,80),0)], volc=(.34,(115,130,165),1), gr=(90,140,60), veg=[('cedar',.7),('decid',.3)], lake=1),
 'pikes': dict(sky=((45,105,205),(205,222,240)), cl=.3, mt=[(.44,5,(150,128,120),1),(.26,4,(62,96,70),0)], gr=(120,130,72), veg=[('conifer',.7),('pine',.3)], alp=1),
 'bathurst': dict(sky=((50,125,215),(222,230,236)), cl=.35, mt=[(.12,3,(110,135,130),0),(.10,4,(120,130,80),0)], gr=(190,170,95), veg=[('euc',.7)]),
}

def light_roof(cr):
    # strehe in stekla: temno modro -> svetlo (brez temnih barv na avtu); kolesa in maska spodaj ostanejo
    a = np.asarray(cr.convert('RGBA')).astype(np.float32); bb = cr.getbbox(); y0, y1 = bb[1], bb[3]
    yy = np.arange(a.shape[0])[:, None]; top = (yy < y0 + (y1 - y0) * 0.42)
    mx = a[..., :3].max(-1); m = top & (mx < 110) & (a[..., 3] > 0)
    t = np.clip((mx - 15) / 80, 0, 1)[..., None]
    nc = lerp(np.array([105, 145, 195], np.float32), np.array([235, 242, 252], np.float32), t ** 0.8)
    a[..., :3] = np.where(m[..., None], nc, a[..., :3])
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def scene(t, car, out, seed=0):
    p = P[t]; rng = np.random.default_rng(sum(map(ord, t)) * 31 + seed)
    HOR = int(H * (0.55 if not p.get('alp') else 0.60))
    # nebo
    s0, s1 = C(p['sky'][0]), C(p['sky'][1]); tt = np.clip(Y / HOR, 0, 1) ** 1.6
    img = lerp(s0, s1, tt[..., None]) * np.ones((H, W, 3), np.float32)
    # oblaki: kopasti, svetli vrhovi
    cl = p.get('cl', .4)
    if cl > 0:
        n = noise(W, H, 4, rng.integers(1e6)); m = np.clip((n - (0.62 - cl * 0.22)) * 5, 0, 1) * np.clip(1 - Y / (HOR * 1.02), 0, 1) ** 0.6
        sh = np.clip((noise(W, H, 4, rng.integers(1e6)) - 0.5) * 2 + 0.5, 0, 1)
        gray = 255 - (1 - cl) * 10 - sh * 45 * (cl + .2)
        img = over(img, (0, 0, 0), 0) ; img = lerp(img, np.stack([gray, gray, gray + 6], -1), (m * 0.9)[..., None])
    # gore v meglici (od daleč proti blizu)
    haze = C(p['sky'][1])
    def ridge(hf, rough, cells, sd):
        r = noise(W, 1, cells, sd, oct=rough)[0]; r = (r - r.min()) / (np.ptp(r) + 1e-6)
        r2 = 1 - np.abs(noise(W, 1, cells * 2.2, sd + 1, oct=3)[0] * 2 - 1)
        return HOR - hf * H * (0.25 + 0.75 * (0.65 * r + 0.35 * r2) ** 1.3)
    layers = p.get('mt', [])
    for i, (hf, rough, colr, snow) in enumerate(layers):
        top = ridge(hf, rough, 4 + 2 * i, rng.integers(1e6)); m = Y >= top[None, :]
        k = 0.45 - 0.15 * i; c = lerp(C(colr), haze, k)
        d = np.gradient(top); d = np.convolve(np.convolve(d, np.ones(61) / 61, 'same'), np.ones(31) / 31, 'same'); lit = np.clip(0.5 + d * 0.6, 0, 1)[None, :] * 0.5 + 0.25
        gul = noise(W, H, 14, rng.integers(1e6), oct=4); lit = np.clip(lit + (gul - 0.5) * 0.35, 0, 1)
        depth = np.clip((Y - (HOR - hf * H)) / (hf * H + 1), 0, 1)
        col = c * (0.72 + 0.42 * lit)[..., None] * (1 + 0.08 * (1 - depth))[..., None]
        if snow:
            sl = HOR - hf * H * 0.66 + (noise(W, H, 18, rng.integers(1e6)) - 0.5) * hf * H * 0.35
            sm = np.clip((sl - Y) / 6, 0, 1)
            col = lerp(col, lerp(C((236, 242, 252)), C((150, 165, 200)), (1 - lit)[..., None]), sm[..., None] * (1 - k * 0.5))
        col = lerp(col, haze, (depth * 0.25 + k * 0.4)[..., None])
        img = np.where(m[..., None], col, img)
    if p.get('volc'):
        hf, colr, snow = p['volc']; cx = W * rng.uniform(0.18, 0.36); hw = W * 0.38
        top = HOR - hf * H * np.clip(1 - np.abs(X[0] - cx) / hw, 0, 1) ** 1.25 - hf * H * 0.04 * (np.abs(X[0] - cx) < 26)
        top = np.minimum(top, HOR - (hf * H * 0.92) * np.clip(1 - np.abs(X[0] - cx) / hw, 0, 1) ** 1.1) + 0
        m = Y >= top[None, :]; c = lerp(C(colr), haze, 0.22); col = c * (0.95 + 0.14 * np.tanh((X - cx) / (W * 0.06)) + 0.08 * (noise(W, H, 9, 11, oct=4) - 0.5))[..., None] * (0.95 + 0.1 * noise(W, H, 20, 5, oct=3))[..., None]
        if snow:
            sm = (Y < HOR - hf * H * 0.62) * (noise(W, H, 14, 7) > 0.3); col = lerp(col, C((240, 245, 252)), sm[..., None] * 0.95)
        img = np.where(m[..., None], col, img)
    # morje / jezero ob obzorju
    if p.get('sea') or p.get('lake'):
        sc = C(p.get('sea') or (85, 130, 150)); band = (Y >= HOR - 2) & (Y < HOR + H * (0.05 if p.get('sea') else 0.035))
        wav = noise(W, H, 60, 3, oct=2) * 0.12; img = np.where(band[..., None], sc * (1 + wav[..., None]) , img)
        img[HOR - 2:HOR, :] = lerp(img[HOR - 2:HOR, :], C((235, 240, 240)), 0.5)
    G0 = HOR + int(H * (0.05 if p.get('sea') else 0.035 if p.get('lake') else 0))
    # tla: barva tal, valovitost, polja / riž / pesek
    gc = C(p['gr']); gn = noise(W, H, 12, rng.integers(1e6)); gn2 = noise(W, H, 60, rng.integers(1e6), oct=3)
    g = gc * (0.82 + 0.3 * gn[..., None]) * (0.92 + 0.12 * gn2[..., None])
    dist = np.clip((Y - G0) / (H - G0), 0, 1)
    g = lerp(lerp(g, haze, 0.35), g, dist[..., None] ** 0.5)
    if p.get('fields'):
        st = (np.sin((X - W / 2) / (8 + 260 * dist) * 1.0 + Y * 0.05) > 0.6) * (dist < 0.35)
        g = np.where(st[..., None], g * C((1.12, 1.08, .8)), g)
    if p.get('paddy'):
        st = (np.sin(Y / (2 + 30 * dist) * 3) > 0.85) * (dist < 0.4); g = np.where(st[..., None], lerp(g, C((170, 200, 210)), 0.5), g)
    if p.get('dunes'):
        dn = (noise(W, 1, 6, 9, oct=4)[0] * H * 0.06 + G0 + 6); md = (Y < dn[None, :] + 30) & (Y >= G0)
        g = np.where(md[..., None], C(p['dunes']) * (0.9 + 0.15 * gn[..., None]), g)
    img = np.where((Y >= G0)[..., None], g, img)
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA'); dr = ImageDraw.Draw(im, 'RGBA')
    # rastje: silhuete po pasovih (daleč majhne in v meglici, blizu večje)
    veg = p.get('veg', []); hz = tuple(int(v) for v in haze)
    def tree(x, y, s, kind, k):
        def mix(c, k2=k): return tuple(int(lerp(c[i], hz[i], k2)) for i in range(3)) + (255,)
        trunk = mix((80, 60, 45))
        if kind in ('conifer', 'pine', 'cedar'):
            c = mix((40, 80, 50) if kind != 'pine' else (50, 85, 50)); w = s * (0.28 if kind == 'conifer' else 0.32)
            if kind == 'pine':
                dr.rectangle([x - s * .03, y - s * .6, x + s * .03, y], fill=trunk); dr.ellipse([x - w, y - s, x + w, y - s * .55], fill=c)
            else:
                dr.polygon([(x, y - s), (x - w, y - s * .08), (x + w, y - s * .08)], fill=c); dr.rectangle([x - s * .03, y - s * .1, x + s * .03, y], fill=trunk)
        elif kind in ('decid', 'maple', 'olive', 'birch', 'euc', 'mesq'):
            base = {'decid': (60, 105, 55), 'maple': (75, 120, 50), 'olive': (120, 135, 95), 'birch': (90, 140, 65), 'euc': (110, 135, 100), 'mesq': (110, 120, 70)}[kind]
            tc = (225, 225, 215) if kind == 'birch' else (150, 135, 120) if kind == 'euc' else (80, 60, 45)
            dr.rectangle([x - s * .035, y - s * .55, x + s * .035, y], fill=mix(tc))
            sq = .55 if kind in ('mesq', 'olive') else 1
            for j in range(5):
                ox, oy, r = rng.uniform(-.28, .28) * s, rng.uniform(-.85, -.5) * s * (sq if j else 1), rng.uniform(.18, .3) * s
                cc = tuple(int(v * rng.uniform(.85, 1.12)) for v in base); dr.ellipse([x + ox - r, y + oy - r * sq, x + ox + r, y + oy + r * sq], fill=mix(cc))
        elif kind in ('palm', 'date', 'oilpalm'):
            lean = rng.uniform(-.15, .15) * s if kind == 'palm' else 0; ht = s * (1 if kind != 'oilpalm' else .6)
            dr.line([(x, y), (x + lean, y - ht)], fill=mix((110, 90, 65)), width=max(2, int(s * .05)))
            c = mix((55, 110, 50) if kind != 'date' else (95, 120, 70))
            for a in np.linspace(0, 2 * np.pi, 9, endpoint=False):
                ex, ey = x + lean + np.cos(a) * s * .38, y - ht + np.sin(a) * s * .16 + s * .1
                dr.line([(x + lean, y - ht), ((x + lean + ex) / 2, min(ey, y - ht) - s * .06), (ex, ey)], fill=c, width=max(2, int(s * .045)))
        elif kind == 'cypress':
            c = mix((45, 75, 45)); dr.ellipse([x - s * .09, y - s * 1.1, x + s * .09, y], fill=c)
        elif kind == 'stonepine':
            dr.line([(x, y), (x, y - s * .7)], fill=mix((90, 70, 55)), width=max(2, int(s * .05))); dr.ellipse([x - s * .38, y - s * .95, x + s * .38, y - s * .62], fill=mix((60, 95, 55)))
        elif kind == 'poplar':
            dr.ellipse([x - s * .1, y - s * 1.0, x + s * .1, y], fill=mix((95, 125, 60)))
        elif kind in ('cactus', 'yucca'):
            c = mix((95, 125, 75))
            if kind == 'cactus':
                for ox, oy in ((0, 0), (-.16, -.2), (.15, -.3)):
                    dr.ellipse([x + ox * s - s * .09, y - s * .5 + oy * s * .3, x + ox * s + s * .09, y + oy * s * .1], fill=c)
            else:
                dr.line([(x, y), (x, y - s * .4)], fill=mix((120, 100, 80)), width=max(2, int(s * .04)))
                for a in np.linspace(-2.6, -.5, 7): dr.line([(x, y - s * .4), (x + np.cos(a) * s * .25, y - s * .4 + np.sin(a) * s * .25)], fill=c, width=max(1, int(s * .03)))
        elif kind == 'hedge':
            dr.ellipse([x - s * .9, y - s * .3, x + s * .9, y + s * .05], fill=mix((55, 100, 45)))
        elif kind in ('bush', 'grass'):
            c = mix((105, 120, 70) if kind == 'bush' else (165, 170, 105)); dr.ellipse([x - s * .3, y - s * .25, x + s * .3, y + s * .04], fill=c)
    if veg:
        kinds = [k for k, _ in veg]; wts = np.array([w for _, w in veg]); wts = wts / wts.sum(); dens = sum(w for _, w in veg)
        items = []
        for _ in range(int(220 * dens)):
            d = rng.random() ** 1.7; y = G0 + 4 + d * (H - G0) * 0.55; s = 18 + d * 140
            x = rng.uniform(-40, W + 40)
            if y + s * 0.1 > G0 + (H - G0) * 0.42: continue  # ne čez cesto
            items.append((y, x, s, rng.choice(kinds, p=wts), max(0, 0.45 - d * 0.6)))
        for y, x, s, k, hz_k in sorted(items): tree(x, y, s, k, hz_k)
    # cesta: asfalt čez spodnji del, rdeče-beli robnik, bela črta
    rd = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rr = ImageDraw.Draw(rd)
    yt, yb = G0 + (H - G0) * 0.42, H + 40
    poly = [(-60, yb), (W * 0.06, yt + 40), (W * 0.40, yt), (W + 60, yt + 10), (W + 60, yb)]
    rr.polygon(poly, fill=(82, 84, 88, 255))
    for i in range(0, 34):
        x0 = -60 + i * (W * 0.40 + 60) / 34 * 1.0; t0 = i / 34; t1 = (i + 1) / 34
        a = (lerp(-60, W * .40, t0), lerp(yb - 200, yt, t0 ** .7)); b = (lerp(-60, W * .40, t1), lerp(yb - 200, yt, t1 ** .7))
    kerb = [(W * 0.40 + (W + 60 - W * 0.40) * j / 40, yt + 10 * j / 40) for j in range(41)]
    for j in range(40):
        (x0, y0), (x1, y1) = kerb[j], kerb[j + 1]
        rr.polygon([(x0, y0 - 6), (x1, y1 - 6), (x1, y1 + 6), (x0, y0 + 6)], fill=(200, 40, 40, 255) if j % 2 else (238, 238, 238, 255))
    rr.line([(W * 0.06, yt + 40), (W * 0.40, yt)], fill=(238, 238, 238, 255), width=8)
    rarr = np.asarray(rd).astype(np.float32); an = noise(W, H, 200, 77, oct=2)[..., None]
    rarr[..., :3] *= 0.85 + 0.3 * an; rarr[..., :3] = lerp(rarr[..., :3], C(p['gr']) * 0.6, 0.06)
    im.alpha_composite(Image.fromarray(np.clip(rarr, 0, 255).astype(np.uint8)))
    # avto: senca + izris iz igre
    cars = car if isinstance(car, list) else [(car, 0.34, 0.82, 0.38)]
    for path, fx, fy, fw in sorted(cars, key=lambda c: c[2]):
        cr = light_roof(Image.open(path)); bb = cr.getbbox(); cr = cr.crop(bb).transpose(Image.FLIP_LEFT_RIGHT); cw = int(W * fw); ch = int(cr.height * cw / cr.width)
        cr = cr.resize((cw, ch), Image.LANCZOS); cx, cy = int(W * fx - cw / 2), int(H * fy - ch)
        sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).ellipse([cx + cw * .02, cy + ch * .80, cx + cw * 1.0, cy + ch * 1.06], fill=170); sh = sh.filter(ImageFilter.GaussianBlur(16))
        im.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), 20)] * 3 + [sh]))
        im.alpha_composite(cr, (cx, cy))
    # zračna perspektiva: rahla svetloba z desne, vinjeta
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    a *= (1 + 0.06 * (X / W - .5))[..., None]; a = lerp(a, a * 0.82, (((X / W - .5) ** 2 + (Y / H - .5) ** 2) * 1.2)[..., None])
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((1200, 675), Image.LANCZOS).save(out, quality=80)

if __name__ == '__main__':
    car = sys.argv[1]; dst = sys.argv[2]; ids = sys.argv[3].split(',') if len(sys.argv) > 3 else list(P)
    if car == 'cup':
        for nm, cols in (('cup', ['1f6ee0', '35c8e8', 'e8282c', 'f4c81a']), ('cup-ev', ['4ee6d8', '8fe07a', '7ab8ff', 'ff9a3c'])):
            L = [(f'car/pico-{c}.png', fx, fy, fw) for c, fx, fy, fw in zip(cols, (.26, .43, .60, .76), (.86, .82, .78, .745), (.25, .22, .195, .17))]
            scene('cup', L, f'{dst}/{nm}.webp')
    else:
        for t in ids: scene(t, car, f'{dst}/{t}.webp'); print(t)
