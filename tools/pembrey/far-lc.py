# Pembrey, Wales: the land cover of the horizon (tools/pembrey/farlc.png), on the far grid of tools/pembrey/pembrey.json (100 m cells, +-12 km):
# ESA WorldCover 2021 (CC BY 4.0), the class most of each cell's hundred 10 m samples have. build.py gives each ring of the horizon (def.far)
# the class of the cell that makes its skyline, so the pine forest of the coast, the dune ridge and the sands of the bay, the saltmarsh of the
# estuary and the towns are seen in their own colours, not all as pasture (js/world-pembrey.js peFarCol).
#   pip install --break-system-packages scipy rasterio
#   python3 -I tools/pembrey/far-lc.py
import importlib.util, json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('pp', os.path.join(ROOT, 'tools', 'proga-podatki.py')); pp = importlib.util.module_from_spec(spec); spec.loader.exec_module(pp)
J = json.load(open(os.path.join(HERE, 'pembrey.json'))); g = J['grids']['far']
F = pp.Frame(J['lat0'], J['lon0']); SUB = 10   # (10 x 10 samples per 100 m cell: every 10 m, WorldCover's own cell)
X, Z, lat, lon = pp.cell_centres(F, g['x0'] - g['cell'] / 2 + g['cell'] / SUB / 2, g['z0'] - g['cell'] / 2 + g['cell'] / SUB / 2, g['nx'] * SUB, g['nz'] * SUB, g['cell'] / SUB)
fb = (float(lat.min()) - 0.01, float(lon.min()) - 0.01, float(lat.max()) + 0.01, float(lon.max()) + 0.01)
a, T, epsg = pp.read_mosaic(pp.wc_urls(*fb), *fb)
v = pp.sample_grid(a, T, epsg, lat.ravel(), lon.ravel(), order=0).reshape(g['nz'], SUB, g['nx'], SUB).transpose(0, 2, 1, 3).reshape(g['nz'], g['nx'], SUB * SUB)
v = np.where(v == 0, 80, v).astype(np.int32)   # (no data: the open sea)
CL = np.array([10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100])
cnt = np.stack([(v == c).sum(-1) for c in CL], -1); out = CL[cnt.argmax(-1)].astype(np.uint8)
Image.fromarray(out).save(os.path.join(HERE, 'farlc.png'), optimize=True)
print('farlc', out.shape, {int(c): int((out == c).sum()) for c in CL if (out == c).any()})
