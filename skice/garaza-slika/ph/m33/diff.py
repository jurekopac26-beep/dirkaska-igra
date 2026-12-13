# ph/m33/diff.py: primerjava dveh končnih slik do piksla (število, največja razlika, pasovi, okvirji povezanih področij).
#   venv/bin/python -I ph/m33/diff.py <slika A> <slika B> [izhodna slika razlik]
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
A = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.int16)
B = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.int16)
print('shape', A.shape, B.shape)
D = np.abs(A - B).max(axis=2)
n = int((D > 0).sum())
print('changed px', n, '= %.3f %%' % (100 * n / D.size), ' max', int(D.max()), ' mean of changed %.2f' % (D[D > 0].mean() if n else 0))
for t in (1, 2, 4, 8, 16, 32, 64):
    print('  > %2d: %7d' % (t, int((D > t).sum())))
ys, xs = np.nonzero(D)
if n:
    print('bbox rows %d..%d cols %d..%d' % (ys.min(), ys.max(), xs.min(), xs.max()))
    H = A.shape[0]; step = H // 36
    for y in range(0, H, step):
        s = D[y:y + step]
        if (s > 0).any():
            print('  rows %4d-%4d  px %6d  max %3d  cols %4d..%4d' % (y, y + step, int((s > 0).sum()), int(s.max()), np.nonzero(s)[1].min(), np.nonzero(s)[1].max()))
    lab, k = ndimage.label(ndimage.binary_dilation(D > 0, iterations=6))
    print('regions', k)
    obj = ndimage.find_objects(lab)
    R = []
    for i, sl in enumerate(obj):
        m = (lab[sl] == i + 1) & (D[sl] > 0)
        R.append((int(m.sum()), int(D[sl][m].max()), sl[0].start, sl[0].stop, sl[1].start, sl[1].stop))
    R.sort(reverse=True)
    for r in R[:25]:
        print('  px %6d max %3d rows %4d..%4d cols %4d..%4d' % r)
if len(sys.argv) > 3:
    V = np.repeat(np.clip(D * 8, 0, 255)[:, :, None], 3, axis=2).astype(np.uint8)
    Image.fromarray(V).save(sys.argv[3])
