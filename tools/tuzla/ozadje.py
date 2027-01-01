# Tuzla, Turčija: the horizon round the circuit (def.far for Riverside's rsFar) out to 50 km: the Sea of Marmara to the south and the south-
# west (the coast of Tuzla, Pendik and Kartal, the islands off it, the hills of the far shore across the gulf), the town on the coast and on
# the hills (Istanbul's Asian side), the reservoirs to the north, the Black Sea far to the north.
#   python3 -I tools/tuzla/ozadje.py   -> tools/tuzla/ozadje.json (the rings; tools/tuzla/build.py puts them in js/tracks/tuzla.js)
# The land in cells of 100 m round the start line (x east, z south), 100 x 100 km; in rings round the circuit's middle (FAR_R) x 180
# directions the top of what stands there and what it is (c: 0 the land, 1 the town, 2 the water).
# Sources: the surface Copernicus DEM GLO-30 as it is (a surface model: the hills with their woods and the town's roofs as seen from afar);
# built-up and water ESA WorldCover 2021 (classes 50 and 80: the coast and the reservoirs' shores as the satellite sees them). Overpass is
# blocked in the cloud sessions and the OSM API's map call can not take 100 x 100 km of a city: OSM's coastline and landuse not used here.
import base64, importlib.util, json, math, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('pp', os.path.join(ROOT, 'tools', 'proga-podatki.py')); pp = importlib.util.module_from_spec(spec); spec.loader.exec_module(pp)
J = json.load(open(os.path.join(HERE, 'tuzla.json')))
F = pp.Frame(J['lat0'], J['lon0'])
X0, Z0, N, CELL, SUB = -50000.0, -50000.0, 1000, 100.0, 4   # (SUB x SUB samples a cell for the classes: 25 m apart)
FAR_R = [1500, 2000, 2700, 3500, 4500, 5600, 7000, 8500, 10000, 12000, 14500, 17500, 21000, 25000, 30000, 36000, 43000, 50000]   # the rings' outer distances (m)
NA, STEP, Q = 180, 4, 85   # directions; the heights' step (m: the highest 1020 m, the hills on the far edge cut there); beyond 7 km a
# ring's land top the 85th percentile of its samples, not the highest: the surface model's single towers and crowns are a few pixels there,
# the skyline between them lower

def grids():
    la_n, lo_w = F.ll(X0 - 500, Z0 - 500); la_s, lo_e = F.ll(X0 + N * CELL + 500, Z0 + N * CELL + 500)
    la0, la1, lo0, lo1 = float(la_s), float(la_n), float(lo_w), float(lo_e)
    print('box %.4f..%.4f N, %.4f..%.4f E' % (la0, la1, lo0, lo1))
    ii = np.arange(N); xx, zz = np.meshgrid(X0 + (ii + 0.5) * CELL, Z0 + (ii + 0.5) * CELL)
    a, T, e = pp.read_mosaic(pp.dem_urls(la0, lo0, la1, lo1), la0, lo0, la1, lo1)   # (the cells' middles, bilinear; 0 over the sea)
    h = pp.sample_grid(a, T, e, *F.ll(xx, zz), 1).astype(np.float64); h[~np.isfinite(h)] = 0
    w, Tw, ew = pp.read_mosaic(pp.wc_urls(la0, lo0, la1, lo1), la0, lo0, la1, lo1, out_shape='third', resampling='nearest')
    fw = np.zeros((N, N)); fb = np.zeros((N, N)); o = (np.arange(SUB) + 0.5) / SUB * CELL
    for dz in o:   # (SUB x SUB samples of WorldCover in each cell: water where half the cell is water, built-up where half of it is built)
        for dx in o:
            v = pp.sample_grid(w, Tw, ew, *F.ll(X0 + ii[None, :] * CELL + dx + 0 * zz, Z0 + ii[:, None] * CELL + dz + 0 * xx), 0).round()
            fw += (v == 80); fb += (v == 50)
    cl = np.where(fw >= SUB * SUB / 2, 2, np.where(fb >= SUB * SUB / 2, 1, 0)).astype(np.uint8)
    sea = (cl == 2) & (h < 3); h[sea] = 0   # (the sea's level: GLO-30's waves and ships out)
    print('water %.1f %% (sea %.1f %%), built-up %.1f %%, surface %.0f..%.0f m' % (100 * (cl == 2).mean(), 100 * sea.mean(), 100 * (cl == 1).mean(), h.min(), h.max()))
    return h, cl

def rings(A, Cl):
    line = np.array(J['line']).reshape(-1, 2); cx, cz = (float(v) for v in line.mean(0)); hb = bytearray(); cb = bytearray()
    for k, r1 in enumerate(FAR_R):
        r0 = FAR_R[k - 1] if k else 1100; rr = np.arange(r0, r1 + 1, 40)
        for q in range(NA):
            az = ((q + np.array([-0.33, 0, 0.33])) / NA * 2 * math.pi)[:, None]   # (a third of a direction's width either side: no hill missed between two)
            i = ((cx + np.sin(az) * rr - X0) // CELL).astype(int).ravel(); j = ((cz - np.cos(az) * rr - Z0) // CELL).astype(int).ravel()   # (az clockwise from north: x east, z south)
            ok = (i >= 0) & (i < N) & (j >= 0) & (j < N); h = A[j[ok], i[ok]]; c = Cl[j[ok], i[ok]]; wt = c == 2; ld = h[~wt]
            # the water where most of the ring's piece is water (the sea's level, a reservoir's), else the land's top: the town where much
            # of the land there is built-up
            if wt.mean() >= 0.6 or not len(ld): top, cc = h[wt].max(), 2
            else: top, cc = (ld.max() if r1 <= 7000 else np.percentile(ld, Q)), 1 if (c[~wt] == 1).mean() >= 0.45 else 0
            hb.append(int(min(255, max(0, round(top / STEP))))); cb.append(cc)
    return dict(x=round(cx, 1), z=round(cz, 1), na=NA, r=FAR_R, lo=0, step=STEP, b64=base64.b64encode(bytes(hb)).decode(), c=base64.b64encode(bytes(cb)).decode())

if __name__ == '__main__':
    R = rings(*grids())
    json.dump(R, open(os.path.join(HERE, 'ozadje.json'), 'w'), separators=(',', ':')); print('wrote tools/tuzla/ozadje.json')
