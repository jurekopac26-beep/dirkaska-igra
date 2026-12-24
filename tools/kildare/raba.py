# Kildare, Irska: the land cover grids (lc.png, lu.png, chm.png) carried on from 150 m to FAR m from the lap, so that the woods and the fields
# build.py's scenery reads (its map reaches 560 m) do not end there (#1627, list item 8). The cells within 150 m stay as they are.
#   python3 tools/kildare/raba.py RAW    (RAW: a folder for the downloads; needs numpy, scipy, Pillow, rasterio), then build.py
# Sources: OpenStreetMap land use (© OpenStreetMap contributors, ODbL 1.0; the API's map call over the grid), ESA WorldCover 2021 (CC BY 4.0),
# Meta / WRI canopy height (CC BY 4.0), read as tools/proga-podatki.py reads them (its functions).
import importlib.util, json, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); FAR = 600
sp = importlib.util.spec_from_file_location('pp', os.path.join(os.path.dirname(HERE), 'proga-podatki.py')); pp = importlib.util.module_from_spec(sp); sp.loader.exec_module(pp)

def main(raw):
    pp.C.update(pp.load_config(os.path.join(HERE, 'config.json'))); pp.C['dist']['grid'] = FAR; os.makedirs(raw, exist_ok=True)
    path = os.path.join(HERE, 'kildare.json'); J = json.load(open(path)); F = pp.Frame(J['lat0'], J['lon0'])
    line = np.array(J['line']).reshape(-1, 2); c = 10.0
    x0, z0, nx, nz = pp.grid_box(line, FAR + 20, c); X, Z, lat, lon = pp.cell_centres(F, x0, z0, nx, nz, c); near = pp.road_distance(line, X, Z) <= FAR
    gb = (float(lat.min()) - 0.002, float(lon.min()) - 0.002, float(lat.max()) + 0.002, float(lon.max()) + 0.002)
    pp.C['box'] = list(gb); pp.step_osm(raw); D = json.load(open(os.path.join(raw, pp.C['id'] + '-osm.json')))
    wc, Tw, ew = pp.read_mosaic(pp.wc_urls(*gb), *gb); new = {}
    new['lc'] = pp.sample_grid(wc, Tw, ew, lat.ravel(), lon.ravel(), order=0).reshape(nz, nx).astype(np.uint8)
    new['lu'] = pp.raster_lu(D, F, x0, z0, nx, nz, c).copy()
    chm, Tc, ec = pp.read_mosaic(pp.chm_urls(*gb), *gb, out_shape='third', resampling='average'); chm = np.where(chm > 60, 0, chm).astype(np.float32)
    acc = np.zeros(X.shape, np.float32)
    for fz in (-0.33, 0, 0.33):
        for fx in (-0.33, 0, 0.33):
            la, lo = F.ll(X + fx * c, Z + fz * c); acc += pp.sample_grid(chm, Tc, ec, la.ravel(), lo.ravel(), order=0).reshape(X.shape)
    new['chm'] = np.round(acc / 9).astype(np.uint8)
    g = J['grids']; old = {k: np.asarray(Image.open(os.path.join(HERE, g[k]['file']))) for k in new}; keep = old['lc'] > 0   # (WorldCover has a class in every cell of the old grid)
    if g['lc']['nx'] != nx:
        i, j = int(round((g['lc']['x0'] - x0) / c)), int(round((g['lc']['z0'] - z0) / c)); h, w = keep.shape
        for k, a in new.items():
            a[~near] = 0; b = a[j:j + h, i:i + w]
            print(k, 'cells within 150 m that the sources give differently today (kept as they were):', int((b[keep] != old[k][keep]).sum()), 'of', int(keep.sum()))
            b[keep] = old[k][keep]; pp.save_png8(os.path.join(HERE, g[k]['file']), a)
            g[k].update(x0=x0, z0=z0, nx=nx, nz=nz); g[k]['enc'] = re.sub(r'farther than \d+ m', 'farther than %d m' % FAR, g[k]['enc'])
        pp.write_data(path, J)
    print('grid', nx, 'x', nz, {k: dict(zip(*[v.tolist() for v in np.unique(a[near], return_counts=True)])) for k, a in new.items() if k != 'chm'})

main(sys.argv[1])
