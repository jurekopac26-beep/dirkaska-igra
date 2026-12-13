# Izrez in povečava: crop.py <slika> <r0> <r1> <c0> <c1> <povečava> <izhod> [druga slika za razliko x32]
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.int16)
r0, r1, c0, c1, k = [int(v) for v in sys.argv[2:7]]
out = sys.argv[7]
A = a[r0:r1, c0:c1]
tiles = [A]
if len(sys.argv) > 8:
    b = np.asarray(Image.open(sys.argv[8]).convert('RGB')).astype(np.int16)[r0:r1, c0:c1]
    d = np.abs(A - b).max(axis=2)
    D = np.clip(d * 64, 0, 255)
    tiles += [b, np.stack([D, D, D], axis=2)]
im = np.concatenate([np.repeat(np.repeat(t, k, axis=0), k, axis=1) for t in tiles], axis=1).astype(np.uint8)
Image.fromarray(im).save(out)
print(out, im.shape)
