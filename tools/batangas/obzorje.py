# Batangas, Filipini: the far horizon beyond the far grid (12 km): the highest ground in 400 m cells, +-52 km round the circuit
# (Copernicus DEM GLO-30, read at 90 m, each cell the highest sample within ~200 m; 0 = the sea), for the outer rings of def.far
# (tools/batangas/build.py): the mountains to the north and north-east (Makiling, Banahaw), Malarayat over Lipa, the hills to the
# west and the sea of Tayabas Bay to the east (docs/proge/batangas.md, "Raziskava kraja").
#   pip install rasterio; python3 -I tools/batangas/obzorje.py   -> tools/batangas/far2.png, tools/batangas/far2.json
import importlib.util, json, math, os
import numpy as np
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('pp', os.path.join(ROOT, 'tools', 'proga-podatki.py')); PP = importlib.util.module_from_spec(spec); spec.loader.exec_module(PP)
J = json.load(open(os.path.join(HERE, 'batangas.json')))
F = PP.Frame(J['lat0'], J['lon0'])
line = np.array(J['line']).reshape(-1, 2); cx, cz = float(line[:, 0].mean()), float(line[:, 1].mean())
R, CELL = 52000.0, 400.0
n = int(2 * R / CELL); x0, z0 = math.floor((cx - R) / CELL) * CELL, math.floor((cz - R) / CELL) * CELL
la0, lo0 = F.ll(x0, z0 + n * CELL); la1, lo1 = F.ll(x0 + n * CELL, z0)   # (z south: the box's south-west corner is its smallest x, largest z)
la0, lo0, la1, lo1 = float(la0) - 0.01, float(lo0) - 0.01, float(la1) + 0.01, float(lo1) + 0.01
a, T, epsg = PP.read_mosaic(PP.dem_urls(la0, lo0, la1, lo1), la0, lo0, la1, lo1, out_shape='third', resampling='nearest')
a = np.where(np.isfinite(a), np.maximum(a, 0), 0).astype(np.float32)
a = ndimage.maximum_filter(a, size=5)   # (90 m samples: the highest within ~200 m of a cell's middle, no peak lost between cells)
X, Z, lat, lon = PP.cell_centres(F, x0, z0, n, n, CELL)
v = PP.sample_grid(a, T, epsg, lat.ravel(), lon.ravel(), order=0).reshape(n, n)
PP.save_png16(os.path.join(HERE, 'far2.png'), v)
json.dump(dict(file='far2.png', x0=x0, z0=z0, nx=n, nz=n, cell=CELL, enc='uint16 (h + 100) * 10, h in m above sea level; row 0 = z0 (north), col 0 = x0 (west)',
               what='surface (Copernicus DEM GLO-30 at 90 m, the highest within ~200 m of each cell), 0 = sea'), open(os.path.join(HERE, 'far2.json'), 'w'), indent=1)
print('far2', n, n, float(v.max()))
