# Primerjalni pas: panel.py <izhod> <merilo> <r0> <r1> <c0> <c1> <slika> [<slika> ...]   (isti izrez iz vsake slike, drug ob drugem)
import sys
import numpy as np
from PIL import Image
out, sc = sys.argv[1], float(sys.argv[2])
r0, r1, c0, c1 = [int(v) for v in sys.argv[3:7]]
tiles = []
for p in sys.argv[7:]:
    im = Image.open(p).convert('RGB')
    k = im.size[0] / 1080.0
    t = im.crop((int(c0 * k), int(r0 * k), int(c1 * k), int(r1 * k)))
    t = t.resize((max(1, round((c1 - c0) * sc)), max(1, round((r1 - r0) * sc))), Image.LANCZOS)
    tiles.append(np.asarray(t))
sep = np.full((tiles[0].shape[0], 8, 3), 255, np.uint8)
row = []
for i, t in enumerate(tiles):
    if i: row.append(sep)
    row.append(t)
Image.fromarray(np.concatenate(row, axis=1)).save(out)
print(out, [t.shape for t in tiles])
