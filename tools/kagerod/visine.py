# Kågeröd, Švedska: the ground's heights from the national laser scan, for the terrain by the road (tools/kagerod/build.py --dem).
#   python3 -I tools/kagerod/visine.py [folder for the tiles]   -> tools/kagerod/lidar.png (LIDAR's grid in build.py: 6 m cells, 0.1 m)
# Source: Markhöjdmodell Nedladdning, © Lantmäteriet, CC0 (bare ground, 1 m), read through Mapterhorn's terrain tiles (zoom 16, terrarium:
# metres = R * 256 + G + B / 256 - 32768).
import math, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B

Z = 16; N = 2 ** Z; OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(); os.makedirs(OUT, exist_ok=True)
la0, lo0 = math.radians(B.J['lat0']), B.J['lon0']; e2 = 0.00669437999; w = 1 - e2 * math.sin(la0) ** 2
MY = math.radians(6378137 * (1 - e2) / w ** 1.5); MX = math.radians(6378137 / math.sqrt(w) * math.cos(la0))   # (kagerod.json's frame: metres in a degree)

def px(x, z):   # the tiles' pixel (512 px each) under a point of the game
    la = np.radians(B.J['lat0'] - z / MY); return (lo0 + x / MX + 180) / 360 * N * 512, (1 - np.arcsinh(np.tan(la)) / math.pi) / 2 * N * 512

L = B.LIDAR; c = L['cell']
X, Y = np.meshgrid(L['x0'] + (np.arange(L['nx']) + 0.5) * c, L['z0'] + (np.arange(L['nz']) + 0.5) * c); u, v = px(X, Y)
tx, ty = range(int(u.min() // 512), int(u.max() // 512) + 1), range(int(v.min() // 512), int(v.max() // 512) + 1); M = np.zeros((len(ty) * 512, len(tx) * 512), np.float32)
for i in tx:
    for j in ty:
        f = os.path.join(OUT, '%d_%d.webp' % (i, j))
        if not os.path.exists(f): subprocess.run(['curl', '-sf', '-o', f, 'https://tiles.mapterhorn.com/%d/%d/%d.webp' % (Z, i, j)], check=True)
        t = np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
        M[(j - ty[0]) * 512:(j - ty[0] + 1) * 512, (i - tx[0]) * 512:(i - tx[0] + 1) * 512] = t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
res = 2 * math.pi * 6378137 * math.cos(la0) / (N * 512); M = ndimage.gaussian_filter(M, 0.35 * c / res)   # (the cells' own means)
h = ndimage.map_coordinates(M, [v - ty[0] * 512 - 0.5, u - tx[0] * 512 - 0.5], order=1)
Image.fromarray(np.round((h + 100) * 10).astype(np.uint16)).save(os.path.join(B.HERE, L['file']), optimize=True)
print('wrote', L['file'], h.shape, 'heights %.1f .. %.1f m, %d tiles' % (h.min(), h.max(), len(tx) * len(ty)))
