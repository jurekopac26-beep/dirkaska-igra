#!/usr/bin/env python3
"""Koror, Palau: the horizon's relief for js/world-koror.js (HZ) out of tools/koror/far.png.

far.png (tools/proga-podatki.py): the Copernicus DEM GLO-30's surface on 100 m cells, 240 x 240 nodes from x0, z0 (the game's
metres: the start line at 0, 0; x east, z south), 12 km round the middle of the road; a 16-bit value (h + 100) * 10, the sea at 0 m.

Written: a byte a node, the height in whole metres (land: at least 1; the sea 0), row by row from the north-west; within 5 km of the
grid's middle (blocks of 2 x 2 cells whose centre node lies within R nodes of node CI, CJ) every node, farther out every second
node of every second row; a 0 is followed by the count of zeros it stands for (1-255). The same rule is in js/world-koror.js.

  python3 -I tools/koror-obzorje.py            prints the constant
  python3 -I tools/koror-obzorje.py --check    compares it with the one in js/world-koror.js
"""
import base64, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
N, CI, CJ, R = 240, 121, 120, 50


def stored():
    nb = (N - 1) // 2   # blocks of 2 x 2 cells a side
    b = np.arange(nb) * 2 + 1
    fine = (b[None, :] - CI) ** 2 + (b[:, None] - CJ) ** 2 <= R * R   # [bj, bi]
    st = np.zeros((N, N), bool)
    st[0:2 * nb + 1:2, 0:2 * nb + 1:2] = True
    for dj in range(3):
        for di in range(3):
            st[dj:dj + 2 * nb:2, di:di + 2 * nb:2] |= fine
    return st


def main():
    im = np.array(Image.open(os.path.join(HERE, 'koror', 'far.png'))).astype(np.float64)
    assert im.shape == (N, N), im.shape
    h = im / 10 - 100
    v = np.where(h > 0.05, np.clip(np.rint(h), 1, 255), 0).astype(np.uint8)
    seq = v[stored()]   # (row by row)
    out, k = bytearray(), 0
    while k < len(seq):
        if seq[k]:
            out.append(int(seq[k])); k += 1; continue
        n = 1
        while k + n < len(seq) and not seq[k + n] and n < 255:
            n += 1
        out += bytes([0, n]); k += n
    b64 = base64.b64encode(bytes(out)).decode()
    line = "  const HZ = { x0: -12700, z0: -11000, n: %d, cell: 100, ci: %d, cj: %d, r: %d, b64: '%s' };" % (N, CI, CJ, R, b64)
    if '--check' in sys.argv:
        src = open(os.path.join(HERE, '..', 'js', 'world-koror.js'), encoding='utf-8').read()
        m = re.search(r"^  const HZ = .*$", src, re.M)
        ok = bool(m) and m.group(0) == line
        print('koror-obzorje:', 'OK' if ok else 'DIFFERENT', len(seq), 'nodes,', len(out), 'bytes')
        sys.exit(0 if ok else 1)
    print(line)


main()
