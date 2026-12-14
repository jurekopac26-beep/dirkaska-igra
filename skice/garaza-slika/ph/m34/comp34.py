# ph/m34/comp34.py: message 34 composite. Runs ph/m32/final32.py (ver 1, the dark panel under the chest) with source
# patches, so everything else stays the m32/m33 pipeline byte for byte:
#   0  final32.py's hard-coded scratch path W is replaced by this folder (the parent of ph/), so it runs from any checkout.
#   1  BG(R2): above the back shelves' top line the 2x render is replaced by a flat colour U ("enobarvno kot pod omaro"),
#      before the header overlay, so the header pills sit on it. Matte from a pair of renders of the same view with all
#      groups except KEEP flattened to black (K) and to grey 0x808080 (G): a = 1 - (G-K)/g, g = the local grey of G
#      (it has a vignette). keep: the wings on the shelves stay; drop: everything above the line goes, wings too.
#   2  btn=0: the top buttons (sound, Primerjaj) are not composited; the render shows there.
#   3  the m32 design-zone comparison against the m31 reference is skipped (it belongs to message 32).
#   States after a click (message 34, "kako je, ko klikneš"):
#   4  kk=<dir>: the K render of the clicked state (same view and flattening). Its colours are the premultiplied
#      foreground at the wings' edges in that state (the game's dimming is a post pass, so K has it too). The matte a and
#      the shelves' line still come from the K/G pair of the unclicked view: the geometry is the same, and the G of a
#      dimmed view falls under the D > 80 threshold. Pass the dimmed U too (u = 0.42 * U, garage3d.js DIM.k = 0.58).
#   5  low=0: the bottom row of buttons is hidden, as the game does when a menu opens (garage.js: g-low gets 'hide'):
#      no dark panel under the chest (in the mock-up it belongs to that row), no bar matte, no photo copy of the bar.
#   6  menu=<p>: the DOM menu captured by ph/m34/menu34.mjs over black and over white (<p>_lo/{k,w}.png at 1x,
#      <p>_hi at 2x), composited before the JPEG round trip: A = 1 - (w - k)/255, out = k + (1 - A) * out.
#   Button »Avti | Kamioni« (new message of 14. 12. evening):
#   7  bar=<p> barref=<q>: the bottom row of another group (»Kamioni«: the lorries' cards and price), captured by
#      ph/m34/vozila34.mjs over black and over white (<p>_lo/{k,w}.png, 1x), replaces the photo's row matte (ph/drw/...);
#      the 2x matte is its Lanczos x2, as for the photo's row. Photo pixels of the row are kept only in the 16 x 16 JPEG
#      blocks where that row equals the cars row <q> captured the same way (e.g. the back button); elsewhere the capture.
# Usage: comp34.py <render dir> <tag> <out dir> [bg=none|keep|drop k=<K dir> g=<G dir> [kk=<K dir>]] [btn=0|1]
#                  [u=17,25,50] [low=1|0] [menu=<menu dir prefix>] [bar=<row prefix> barref=<cars row prefix>]
import sys, os, re, glob, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
RDIR, TAG, OUTD = sys.argv[1:4]
opt = dict(a.split('=', 1) for a in sys.argv[4:])
MODE = opt.get('bg', 'none'); BTN = opt.get('btn', '0') == '1'; LOW = opt.get('low', '1') == '1'
U = np.array([float(v) for v in opt.get('u', '17,25,50').split(',')], np.float32)
HB = 1700                                   # 2x rows searched for the shelves' top line
BGINFO = dict(mode=MODE, u=U.tolist())
MENUINFO = {}
BAR = opt.get('bar'); BARINFO = {}

def avg(d):
    sh = sorted(glob.glob(W + d.rstrip('/') + '/mon_j*.png')); acc = None
    for p in sh:
        a = np.asarray(Image.open(p).convert('RGB'))[:HB].astype(np.float64); acc = a if acc is None else acc + a
    return (acc / len(sh)).astype(np.float32), len(sh)

def BG(R2):
    if MODE == 'none': return R2
    K, nk = avg(opt['k']); G, ng = avg(opt['g']); N = R2[:HB]
    KK0, nkk = avg(opt['kk']) if 'kk' in opt else (K, 0)
    D = (G - K).mean(2)
    pure = (K.max(2) < 0.5) & (D > 80)
    num = ndi.gaussian_filter(np.where(pure, D, 0).astype(np.float32), 40)
    den = ndi.gaussian_filter(pure.astype(np.float32), 40)
    gm = float(np.median(D[pure]))
    g = np.where(den > 0.02, num / np.maximum(den, 1e-6), gm)
    a = np.clip(1.0 - D / g, 0, 1)
    fg = a > 0.5
    L = np.zeros(fg.shape, np.int32); L[-1] = fg[-1]
    for y in range(HB - 2, -1, -1): L[y] = (L[y + 1] + 1) * fg[y]
    long_ = L >= 150                                                   # the shelf body, not a wing blade
    has = long_.any(0); yt = np.where(has, long_.argmax(0), -1).astype(np.float64)
    xs = np.nonzero(has)[0]; ys = yt[xs]; inl = np.ones(len(xs), bool)
    for _ in range(8):
        k, c = np.polyfit(xs[inl], ys[inl], 1); res = ys - (k * xs + c); inl = np.abs(res) < 3
    x0, x1 = int(xs[inl].min()), int(xs[inl].max())
    X = np.arange(N.shape[1]); line = k * X + c                         # 2x row where a crosses 0.5 (top of the body)
    y = np.arange(HB)[:, None].astype(np.float32)
    inside = (X >= x0) & (X <= x1)
    R = y < (line + 4)[None, :]                                        # the region that may change
    aa, KK = a, KK0
    if MODE == 'drop':                                                 # nothing above the line stays
        top = y < np.floor(line - 2)[None, :]
        aa = np.where(top, 0.0, a); KK = np.where(top[..., None], 0.0, KK0)
    w = np.clip((aa - 0.98) / 0.02, 0, 1)[..., None]
    comp = w * N + (1 - w) * (KK + (1 - aa)[..., None] * U)
    cb = np.clip(line[None, :] - y, 0, 1)[..., None]                   # beyond the row's ends: U above the line, 1 px edge
    comp = np.where(inside[None, :, None], comp, cb * U + (1 - cb) * N)
    out = R2.copy(); out[:HB] = np.where(R[..., None], comp, N)
    BGINFO.update(shots=[nk, ng], g_median=round(gm, 2), g_range=[round(float(g.min()), 1), round(float(g.max()), 1)],
                  line_2x=[round(float(k), 6), round(float(c), 3)], line_1x_at=[round(float((k * 0 + c) / 2), 2), round(float((k * 2159 + c) / 2), 2)],
                  inliers=int(inl.sum()), cols_with_body=int(has.sum()), res_max=round(float(np.abs(res[inl]).max()), 2),
                  row_extent_2x=[x0, x1], region_rows_2x=[0, int(np.ceil((line + 4).max()))],
                  changed_px_2x=int((np.abs(out[:HB] - R2[:HB]).max(2) > 0.5).sum()))
    if 'kk' in opt:                                                    # K of the clicked state: what lies outside the matte
        zone = R & inside[None, :]
        BGINFO['kk'] = dict(dir=opt['kk'], shots=nkk, px_outside_matte=int((zone & (a < 0.02) & (KK0.max(2) > 2)).sum()),
                            max_outside_matte=round(float(KK0[zone & (a < 0.02)].max()), 1))
    return out

def MENU(o, s):
    if 'menu' not in opt: return o
    d = W + opt['menu'].rstrip('/') + ('_lo/' if s == 1 else '_hi/')
    Km = np.asarray(Image.open(d + 'k.png').convert('RGB')).astype(np.float32)
    Wm = np.asarray(Image.open(d + 'w.png').convert('RGB')).astype(np.float32)
    assert Km.shape == o.shape == Wm.shape, (Km.shape, Wm.shape, o.shape)
    A = np.clip(1.0 - (Wm - Km) / 255.0, 0, 1)
    Km = np.minimum(Km, 255.0 * A)                                     # premultiplied colour stays within its alpha
    m = A.max(2) > 0.002; ys, xs = np.nonzero(m)
    MENUINFO[f'x{s}'] = dict(dir=d.replace(W, ''), px=int(m.sum()), opaque_px=int((A.min(2) > 0.999).sum()),
                             bbox=[int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())] if len(ys) else None)
    return Km + (1 - A) * o

def BARCAP():                                                          # 7: the other group's row (1x matte + photo blocks)
    def cap(p):
        d = W + p.rstrip('/') + '_lo/'
        return [np.asarray(Image.open(d + f).convert('RGB')).astype(np.float32) for f in ('k.png', 'w.png')]
    k, w = cap(BAR); kr, wr = cap(opt['barref'])
    A = np.clip(1.0 - (w - k) / 255.0, 0, 1).mean(2)[..., None].repeat(3, 2).astype(np.float32)
    K = np.minimum(k, 255.0 * A)                                       # premultiplied colour stays within its alpha
    diff = (k != kr).any(2) | (w != wr).any(2)
    H, Wd = diff.shape; bd = np.zeros(((H + 15) // 16, (Wd + 15) // 16), bool); ys, xs = np.nonzero(diff)
    bd[ys // 16, xs // 16] = True
    same = ~bd.repeat(16, 0).repeat(16, 1)[:H, :Wd]
    BARINFO.update(dir=BAR, ref=opt['barref'], diff_px=int(diff.sum()), diff_blocks16=int(bd.sum()),
                   diff_bbox=[int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())] if len(ys) else None)
    return K, A, same

src = open(W + 'ph/m32/final32.py').read()
src, n = re.subn(r"^W = '[^']*'$", lambda _: 'W = ' + repr(W), src, count=1, flags=re.M)
assert n == 1
def sub(a, b):
    global src
    assert src.count(a) == 1, a
    src = src.replace(a, b)
sub("R2raw = R2\nR2, dinfo = design(R2raw, VER)",
    "R2raw = BG(R2)\nR2, dinfo = design(R2raw, VER) if LOW else (R2raw, dict(hidden='g-low: no panel, no bar'))")
sub("o[BTN1:BTN1 + 180] = over(o[BTN1:BTN1 + 180], Kb, Ab)", "if BTN: o[BTN1:BTN1 + 180] = over(o[BTN1:BTN1 + 180], Kb, Ab)")
sub("o[2 * BTN1:2 * BTN1 + 360] = over(o[2 * BTN1:2 * BTN1 + 360], Kb2, Ab2)",
    "if BTN: o[2 * BTN1:2 * BTN1 + 360] = over(o[2 * BTN1:2 * BTN1 + 360], Kb2, Ab2)")
sub("    if os.path.exists(ref):", "    if False:")
sub("chk = dict(tag=TAG, ver=VER, render=RD.replace(W, ''), shots=len(shots))",
    "chk = dict(tag=TAG, ver=VER, render=RD.replace(W, ''), shots=len(shots), bg=BGINFO, buttons=BTN)\n"
    "if not LOW or 'menu' in OPT: chk.update(low=LOW, menu=MENUINFO)")
sub("o[:] = np.where(tb, over(o, Kbar, Abar), o)", "if LOW: o[:] = np.where(tb, over(o, Kbar, Abar), o)")
sub("o[:] = np.where(tb, over(o, Kbar2, Abar2), o)", "if LOW: o[:] = np.where(tb, over(o, Kbar2, Abar2), o)")
sub("COPY1 = Mh1 | Mb1", "COPY1 = (Mh1 | Mb1) if LOW else Mh1")
sub("COPY2 = Mh2 | Mb2", "COPY2 = (Mh2 | Mb2) if LOW else Mh2")
sub("o8 = jpeg_rt(u8(o)).copy()", "o = MENU(o, 1)\no8 = jpeg_rt(u8(o)).copy()")
sub("o[COPY2] = PH2[COPY2]", "o = MENU(o, 2)\no[COPY2] = PH2[COPY2]")
if BAR:
    sub("Kbar = ld(W + 'ph/drw/r_matte/m_black.png')\n", "Kbar = ld(W + 'ph/drw/r_matte/m_black.png')\nKbar, Abar, SAME1 = BARCAP()\n")
    sub("Mb1 = erode(abg > 0.999, 1)\n", "Mb1 = erode(abg > 0.999, 1) & SAME1\n")
    sub("Mb2 = erode(abg2 > 0.999, 3)\n", "Mb2 = erode(abg2 > 0.999, 3) & erode(SAME1.repeat(2, 0).repeat(2, 1), 3)\n")
    sub("chk.update(low=LOW, menu=MENUINFO)", "chk.update(low=LOW, menu=MENUINFO)\nif BAR: chk['bar'] = BARINFO")
sys.argv = ['final32.py', RDIR, '1', TAG, OUTD]
exec(compile(src, 'final32.py (comp34 patches)', 'exec'),
     dict(__name__='__main__', BG=BG, BGINFO=BGINFO, BTN=BTN, LOW=LOW, MENU=MENU, MENUINFO=MENUINFO, OPT=opt,
          BAR=BAR, BARCAP=BARCAP, BARINFO=BARINFO))
