#!/usr/bin/env python3
# The buildings of Overture Maps (public bucket on AWS, no key) in the boxes of tools/stavbe-vir.mjs --okviri, each with its source.
#   python3 tools/stavbe-vir-prenos.py okviri.json [--izdaja 2026-12-16.0] [--v <dir>]      needs pyarrow and shapely
# -> tools/proga/raw/stavbe-vir/<id>.json (raw/ is not in git): { izdaja, stavbe: [{ vir, ring, h }] }. The buildings of Google Open Buildings
# serve only to know which of the track's own come from there (they stay, credited: O-23-1): of them just the smallest rectangle is kept, no
# footprint, height or id. Do not commit it.
# The bucket holds only the last two releases (python3 ... --izdaje lists them).
import argparse, json, math, os
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
VIRI = {'OpenStreetMap': 'osm', 'Microsoft ML Buildings': 'microsoft', 'Google Open Buildings': 'google'}
BUCKET = 'overturemaps-us-west-2/release/'

def rect(g):   # the smallest rectangle in metres, back in degrees
    from shapely.affinity import scale
    k = math.cos(math.radians(g.centroid.y))
    return scale(scale(g, k, 1, origin=(0, 0)).minimum_rotated_rectangle, 1 / k, 1, origin=(0, 0))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('okviri', nargs='?'); ap.add_argument('--izdaja'); ap.add_argument('--izdaje', action='store_true')
    ap.add_argument('--v', default=os.path.join(HERE, 'proga', 'raw', 'stavbe-vir'))
    a = ap.parse_args()
    import pyarrow.compute as pc, pyarrow.fs as fs, pyarrow.parquet as pq
    from shapely import wkb
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2')
    rel = sorted(i.base_name for i in s3.get_file_info(fs.FileSelector(BUCKET)))
    if a.izdaje: print(' '.join(rel)); return
    rel = a.izdaja or rel[-1]
    box = json.load(open(a.okviri))
    files = [i.path for i in s3.get_file_info(fs.FileSelector(BUCKET + rel + '/theme=buildings/type=building/')) if i.size]
    # the files' footers one by one, only the groups of rows that touch a box remembered (all 512 at once take over 10 GB)
    def groups(p):
        m = pq.read_metadata(p, filesystem=s3); ix = {m.schema.column(i).path: i for i in range(len(m.schema))}; out = []
        for g in range(m.num_row_groups):
            s = {k: m.row_group(g).column(ix['bbox.' + k]).statistics for k in ('xmin', 'xmax', 'ymin', 'ymax')}
            out += [(n, p, g) for n, (x0, y0, x1, y1) in box.items() if s['xmin'].min < x1 and s['xmax'].max > x0 and s['ymin'].min < y1 and s['ymax'].max > y0]
        return out
    def rows(h):
        n, p, g = h; x0, y0, x1, y1 = box[n]
        t = pq.ParquetFile(p, filesystem=s3).read_row_group(g, columns=['sources', 'height', 'geometry', 'bbox']); b = lambda k: pc.struct_field(t['bbox'], k)
        keep = pc.and_(pc.and_(pc.less(b('xmin'), x1), pc.greater(b('xmax'), x0)), pc.and_(pc.less(b('ymin'), y1), pc.greater(b('ymax'), y0)))
        return n, t.filter(keep).drop(['bbox']).to_pylist()
    with ThreadPoolExecutor(6) as ex: hits = [h for r in ex.map(groups, files) for h in r]
    out = {n: [] for n in box}
    with ThreadPoolExecutor(2) as ex:
        for n, rs in ex.map(rows, hits):
            for r in rs:
                src = next((s['dataset'] for s in r['sources'] if not s['property']), r['sources'][0]['dataset']); vir = VIRI.get(src, src)
                g = wkb.loads(r['geometry'])
                if g.geom_type == 'MultiPolygon': g = max(g.geoms, key=lambda q: q.area)
                if vir == 'google': g = rect(g)
                if g.geom_type != 'Polygon': continue
                out[n].append({'vir': vir, 'ring': [[round(x, 7), round(y, 7)] for x, y in g.exterior.coords[:-1]], 'h': 0 if vir == 'google' else r['height'] or 0})
    os.makedirs(a.v, exist_ok=True)
    for n, L in out.items():
        json.dump({'izdaja': rel, 'stavbe': L}, open(os.path.join(a.v, n + '.json'), 'w'))
        print(n, len(L), dict(Counter(r['vir'] for r in L)))

if __name__ == '__main__': main()
