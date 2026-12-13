# k11: variant A's two Cycles passes (linear) -> the canvas the game would draw (premultiplied colour through the game's tone curve,
# the lawn's shadow as black with alpha), as a straight-alpha PNG for the page; and a quick preview over the CSS gradient (no overlays)
# python3 tma.py OBJ LAWN OUTPNG [PREVIEW]
import sys, json, numpy as np
from PIL import Image
K = './'
IN = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
OUT = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
LUM = np.array([.2126, .7152, .0722])
def tone(c, exp=.95):   # the game's CustomToneMapping (js/kariera-atlas-zemljevid.js), per pixel; c: (..., 3) linear
    c = (c * exp / .6) @ IN.T
    a = c * (c + 0.0245786) - 0.000090537; b = c * (0.983729 * c + 0.4329510) + 0.238081
    c = np.clip((a / b) @ OUT.T, 0, 1)
    c = c + (c * c * (3 - 2 * c) - c) * .2; l = c @ LUM
    t = np.clip((l - .08) / (.32 - .08), 0, 1); t = t * t * (3 - 2 * t); k = .92 + (1.2 - .92) * t
    return np.clip(l[..., None] + (c - l[..., None]) * k[..., None], 0, 1)
def load(name):
    m = json.load(open(K + name + '.json')); a = np.fromfile(K + name + '.f32', np.float32).reshape(m['h'], m['w'], 4)
    return np.ascontiguousarray(a[::-1]), m
def lawn_alpha(L, m):   # the lawn's lit fraction F (luminance) -> alpha, A_l chosen so a full sun shadow (open sky) is the game's .4
    rho, E0 = np.array(m['rho']), np.array(m['E0']); cov = L[..., 3]   # (cov: the lawn seen; beyond its far edge nothing, as in the game)
    J = json.load(open(K + 'scene.json')); hm = J['hemi']; skyc = np.array(hm['sky']) * hm['intensity']
    F = np.where(cov > 1e-4, (L[..., :3] @ LUM) / np.maximum(cov, 1e-4), 0) / ((rho * E0) @ LUM); Fs = ((rho * skyc) @ LUM) / ((rho * E0) @ LUM); Al = .4 / (1 - Fs)
    return cov * np.clip(Al * (1 - np.clip(F, 0, 1)), 0, 1), F, Al
def canvas(obj, lawn, m):
    a = obj[..., 3:4]; c = np.where(a > 1e-6, obj[..., :3] / np.maximum(a, 1e-6), 0)
    al, F, Al = lawn_alpha(lawn, m)
    rgb = tone(c) * a; A = a[..., 0] + (1 - a[..., 0]) * al
    return rgb, A, F, Al
def gradient(h, w):   # .atl.near canvas: linear-gradient(160deg, #94a385, #788862 55%, #637b53)
    th = np.radians(160); dx, dy = np.sin(th), np.cos(th); Lg = abs(w * dx) + abs(h * dy)
    y, x = np.mgrid[0:h, 0:w] + .5; t = ((x - w / 2) * dx + (y - h / 2) * dy) / Lg + .5
    c0, c1, c2 = (np.array(v) / 255 for v in ((148, 163, 133), (120, 136, 98), (99, 123, 83)))
    t = t[..., None]; return np.where(t < .55, c0 + (c1 - c0) * np.clip(t / .55, 0, 1), c1 + (c2 - c1) * np.clip((t - .55) / .45, 0, 1))
if __name__ == '__main__':
    obj, m = load(sys.argv[1]); lawn, m2 = load(sys.argv[2])
    if lawn.shape[:2] != obj.shape[:2]:   # (the lawn pass at a lower resolution: its lit fraction is smooth; up to the objects' size)
        h, w = obj.shape[:2]; lawn = np.dstack([np.asarray(Image.fromarray(lawn[..., i]).resize((w, h), Image.BILINEAR)) for i in range(4)])
    rgb, A, F, Al = canvas(obj, lawn, m2)
    st = np.where(A[..., None] > 1e-6, rgb / np.maximum(A[..., None], 1e-6), 0)
    Image.fromarray(np.dstack([np.round(np.clip(st, 0, 1) * 255), np.round(np.clip(A, 0, 1) * 255)]).astype(np.uint8), 'RGBA').save(sys.argv[3])
    print('A_l', round(Al, 4), 'F lawn: p1 %.3f p50 %.3f p99 %.3f max %.3f' % tuple(np.percentile(F, [1, 50, 99]).tolist() + [F.max()]), 'obj px', int((obj[..., 3] > .5).sum()))
    if len(sys.argv) > 4:
        g = gradient(*A.shape); out = rgb + (1 - A[..., None]) * g
        Image.fromarray(np.round(np.clip(out, 0, 1) * 255).astype(np.uint8)).save(sys.argv[4])
