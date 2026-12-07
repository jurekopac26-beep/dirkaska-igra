#!/usr/bin/env python3
# The flyover's frames (raw/maps/fly-<track>/NNNNN.jpg, flyover.mjs) are drawn by several browsers at once: frame k by worker k % P.
# A worker whose light came out a little different (Pikes Peak, 7. 12. 2026: every 4th frame darker, mostly the sky) makes the video
# flicker. This takes it off: per frame its low-frequency colour (a 22 x 14 grid per colour), less the frames' round it (9 frames, two of
# each phase), averaged within the worker's phase over its 7 frames round this one (the motion's part averages out), smoothed up to the
# frame and taken off. Only where some phase is off by more than 1 (of 255) on average; the corrected frames go to <dir>/dfl/, which
# flyover.mjs encodes from when it is complete.
# python3 deflicker.py raw/maps/fly-pikes [P]   (P: the workers, 4 as flyover.mjs's PARALLEL); env CHECK=1: only say how far off
import sys, os, json, shutil, numpy as np
from PIL import Image

GW, GH = 22, 14


def low(a, W, H):   # the frame's low-frequency colour (GH x GW x 3)
    return np.asarray(Image.fromarray(a).resize((GW, GH), Image.BOX)).astype(np.float32)


def corrections(L, P, loop):
    N = len(L)
    wts = np.array([0.5, 1, 1, 1, 1, 1, 1, 1, 0.5]) / 8   # (two of each phase, the ends halved)
    T = np.zeros_like(L)
    for i, w in enumerate(wts):
        j = np.arange(N) + i - 4
        j = j % N if loop else j.clip(0, N - 1)
        T += w * L[j]
    D = L - T   # (the frame's own light less its neighbours': the worker's offset plus the motion's)
    C = np.zeros_like(D)
    for ph in range(P):
        idx = np.arange(ph, N, P)
        for q, k in enumerate(idx):
            C[k] = D[idx[max(0, q - 3):min(len(idx), q + 4)]].mean(0)
    return C, max(abs(float(D[ph::P].mean())) for ph in range(P))


def main(d, P=4):
    info = json.load(open(os.path.join(d, 'info.json')))
    N, W, H = info['frames'], info['W'], info['H']
    f = lambda k: os.path.join(d, '%05d.jpg' % k)
    L = np.stack([low(np.asarray(Image.open(f(k)).convert('RGB')), W, H) for k in range(N)])
    C, dev = corrections(L, P, bool(info.get('loop')))
    print(os.path.basename(d.rstrip('/')), 'flicker %.2f' % dev, '(fixed)' if dev > 1.0 and not os.environ.get('CHECK') else '', flush=True)
    out = os.path.join(d, 'dfl')
    if os.environ.get('CHECK'): return
    if dev <= 1.0:   # (an earlier run's corrected frames, of frames since drawn again: gone, so that flyover.mjs takes these)
        if os.path.isdir(out): shutil.rmtree(out)
        return
    os.makedirs(out, exist_ok=True)
    for k in range(N):
        a = np.asarray(Image.open(f(k)).convert('RGB')).astype(np.float32)
        c = np.stack([np.asarray(Image.fromarray(C[k][..., i]).resize((W, H), Image.BICUBIC)) for i in range(3)], -1)
        Image.fromarray((a - c).round().clip(0, 255).astype(np.uint8)).save(os.path.join(out, '%05d.jpg' % k), quality=95)
    L2 = np.stack([low(np.asarray(Image.open(os.path.join(out, '%05d.jpg' % k)).convert('RGB')), W, H) for k in range(N)])
    print(os.path.basename(d.rstrip('/')), 'after %.2f' % corrections(L2, P, bool(info.get('loop')))[1], flush=True)


if __name__ == '__main__':
    main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 4)
