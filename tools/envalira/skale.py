#!/usr/bin/env python3
"""Envalira, Andora: where bare rock may show through the snow (EVO_ROCK of js/world-envalira-obcestje.js).

  python3 tools/envalira/skale.py    prints the constant to paste into the module

ESA WorldCover 2021 (lc.png, 10 m cells, class 60: bare or sparse vegetation; CC BY 4.0) where the Copernicus DEM GLO-30 (dem.png)
is 14 degrees steep or more: wind and the slope keep less snow there. The cells' middles in the circuit's metres (origin: the start
line, x east, z south). That rock shows there in winter, and how much, is an estimate: the land cover is of the snow-free season.
"""
import json, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(HERE, 'envalira.json')))['grids']
D, L = G['dem'], G['lc']
lc = np.asarray(Image.open(os.path.join(HERE, 'lc.png')))
dem = np.asarray(Image.open(os.path.join(HERE, 'dem.png'))).astype(float) / 10 - 100   # (0.1 m steps)
gz, gx = np.gradient(dem, 20)
S = np.degrees(np.arctan(np.hypot(gx, gz)))


def slope(x, z):
    u, v = (x - D['x0']) / 20, (z - D['z0']) / 20
    i, j = int(u), int(v)
    u, v = u - i, v - j
    return (S[j, i] * (1 - u) + S[j, i + 1] * u) * (1 - v) + (S[j + 1, i] * (1 - u) + S[j + 1, i + 1] * u) * v


out = []
for j, i in zip(*np.where(lc == 60)):
    x, z = L['x0'] + (i + 0.5) * 10, L['z0'] + (j + 0.5) * 10
    if slope(x, z) >= 14:
        out += [int(x), int(z)]
print('  const EVO_ROCK = [%s];' % ','.join(map(str, out)))
