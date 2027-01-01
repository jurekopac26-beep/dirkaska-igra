"""Zürich: the ground beside the road where a retaining wall holds it well above the road (swisstopo's terrain model swissALTI3D of 2026, 0.5 m, open
data on https://data.geo.admin.ch; Source: Federal Office of Topography swisstopo). The game's own ground is smoothed towards the road's height.

  python3 tools/zurich/teren.py <folder for the tiles>   -> tools/zurich/zurich-teren.json (build.py world writes it into js/data/zurich.js, 'ter')

STRETCHES: the walls as measured on the same model: the steepest step beside the road every 5-20 m of the lap, and OpenStreetMap's walls for the turns.
Output, one row a stretch: [side (1 right, -1 left), the wall's line [lap metre, metres from the axis, ...], how far the step is upright there
[lap metre, 0 a slope .. 1 a wall, ...], how far the measured ground counts there [lap metre, 0 .. 1, ...], the first row's lap metre, the offsets of
the columns, rows every 5 m: the ground's height over the road in decimetres]. In front of the wall a row repeats the height just behind it.
STAIRS: the two ways up along Seilergraben's wall, measured on the same model: [side, 1 steps or 0 a ramp, [lap metre, front edge, back edge (metres
from the axis), height over the road in decimetres (99: as high as the street above), ...]]."""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # (posnetek.py beside it; -I leaves its folder off the path)
from posnetek import HERE, HEIGHT, ROOT, Tiles

STEP, COLS = 5, [8, 10, 12, 14, 17, 20, 25, 32, 40, 52]
STRETCHES = [
    # Kreuzbühlstrasse, right: a slope, then the wall under the terrace, the side street at 1330 m, a lower wall
    [1, [1140, 11, 1222, 11, 1230, 8.5, 1240, 8.2, 1250, 8, 1260, 7.5, 1270, 7, 1280, 8.5, 1285, 10, 1300, 9, 1320, 12, 1340, 10.5, 1345, 13.2, 1350, 8, 1360, 7.5, 1370, 7, 1380, 10.2, 1440, 10],
     [1140, 0, 1212, 0, 1222, 1, 1284, 1, 1290, 0, 1337, 0, 1341, 1, 1380, 1, 1386, 0, 1440, 0], [1140, 0, 1160, 1, 1416, 1, 1436, 0]],
    # Bergstrasse, right: the wall before and after the side street at 2510 m; it ends before the lane at 2604 m
    [1, [2450, 30, 2466, 30, 2471, 22.2, 2480, 20.5, 2486, 14, 2490, 12.5, 2495, 8, 2515, 8, 2520, 7.2, 2530, 8.5, 2540, 7.2, 2550, 10.2, 2555, 10.2, 2565, 8, 2580, 8.2, 2590, 7.2, 2595, 13, 2600, 19.2, 2604, 28, 2608, 40, 2616, 84],
     [2450, 0, 2488, 0, 2494, 1, 2501, 1, 2504, 0, 2513, 0, 2517, 1, 2600, 1, 2602, 0], [2450, 0, 2466, 1, 2600, 1, 2604, 0]],
    # Bergstrasse, left: gardens that climb from the pavement, one short wall
    [-1, [2606, 8.5, 2870, 8.5], [2606, 0, 2632, 0, 2637, 1, 2650, 1, 2655, 0, 2870, 0], [2606, 0, 2618, 1, 2850, 1, 2870, 0]],
    # Seilergraben, right: the long wall under the upper street, at Central the high one behind the square's corner
    [1, [4080, 11, 4104, 12.5, 4120, 12, 4140, 12.2, 4160, 11.8, 4180, 11.8, 4200, 11.2, 4216, 11.3, 4219, 13.3, 4229, 13.3, 4231, 12.2, 4240, 12, 4260, 11.8, 4280, 11.5, 4300, 11.8, 4320, 12.2, 4328, 12.4, 4350, 12.4, 4357, 9.4, 4360, 9.5, 4380, 9.2, 4400, 9.2,
         4420, 9, 4440, 9.2, 4460, 8.8, 4480, 9, 4500, 9, 4520, 9.8, 4530, 9.4, 4538, 13.2, 4550, 14, 4554, 16.8, 4558, 19.5, 4564, 24, 4568, 25.8, 4580, 27, 4588, 25.5, 4592, 30, 4596, 42, 4604, 84],
     [4080, 0, 4108, 0, 4116, 1, 4604, 1], [4080, 0, 4100, 1, 4604, 1]],
]

STAIRS = [
    [1, 1, [4208, 11.3, 13.2, 99, 4217.5, 11.3, 13.2, 99, 4218, 11.3, 13.2, 29, 4220, 11.25, 13.2, 26.5, 4222, 11.25, 13.2, 18.5, 4224, 11.25, 13.2, 12.5, 4226, 11.25, 13.2, 6.5, 4228, 11.25, 13.2, 1, 4229, 11.25, 13.2, -2]],
    [1, 0, [4326, 9.9, 12.3, -2, 4328, 9.8, 12.3, 2, 4331, 9.7, 12.3, 6, 4334, 9.7, 12.3, 11, 4337, 9.6, 12.3, 15, 4340, 9.55, 12.3, 20, 4343, 9.5, 12.3, 25, 4346, 9.4, 12.3, 30, 4349, 9.3, 12.3, 34, 4352, 9.2, 12.3, 39,
            4355, 9.3, 12.3, 99, 4364, 9.45, 12.3, 99]],
]

def axis():   # the game's own axis: every 2 m of the lap the point and the normal to the right
    js = ("const C=require(%r).loadCore();const T=new C.Track(C.TRACKS.find(t=>t.id==='zurich'));const r=[];"
          "for(let i=0;i<T.N;i++)r.push([T.px[i],T.pz[i],T.nx[i],T.nz[i]]);process.stdout.write(JSON.stringify(r))") % os.path.join(ROOT, 'tests', 'lib', 'core.js')
    return np.array(json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout))

def main(folder):
    TE, P = Tiles(folder, HEIGHT('ch.swisstopo.swissalti3d', 'swissalti3d_2026'), 0.5, [1], 'tla'), axis(); out = []
    def prof(m, o):   # the ground at the offsets o, over the road
        x, z, nx, nz = P[int(round(m / 2)) % len(P)]; h = lambda q: TE.at(x + nx * q, z + nz * q)[..., 0].astype(float)
        return h(o) - np.median(h(np.arange(-2, 2.1, 0.5)))
    for side, line, wall, full in STRETCHES:
        rows = []
        for m in range(line[0], line[-2] + 1, STEP):
            l = float(np.interp(m, line[::2], line[1::2])); o = np.maximum(np.array(COLS, float), l + 1)
            q = np.stack([prof(m + d, side * (o + e)) for d in (-2, 0, 2) for e in (0, 0.5, 1)])
            rows.append([int(v) for v in np.round(np.median(q, 0) * 10)])
        out.append([side, line, wall, full, line[0], COLS, rows])
        print('side %d, %d-%d m: the ground at %d m from the axis %.1f to %.1f m over the road' % (side, line[0], line[-2], COLS[3], min(r[3] for r in rows) / 10, max(r[3] for r in rows) / 10))
    with open(os.path.join(HERE, 'zurich-teren.json'), 'w') as f: json.dump({'ter': out, 'stairs': STAIRS}, f, separators=(',', ':'))

if __name__ == '__main__': main(sys.argv[1])
