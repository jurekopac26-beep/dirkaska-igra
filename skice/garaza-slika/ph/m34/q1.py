# Vrsta izrisov za sporočilo 34 (regali zadaj; par črno/sivo ozadje za masko nad regali); po dva hkrati
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
Z = {"zt": "20.63", "ztc": "0,3.7943245660988767,8.109723736048965"}
KEEP = [53, 21, 20]
V = {'a1': ({"ra": "0"}, {"wall": {"back": {}}}), 'a2': ({"ra": "0", "rs": "0.94"}, {"wall": {"back": {}}}), 'a3': ({"ra": "12.9"}, {})}
jobs = []
for k in sys.argv[1].split(','):
    v, k2 = k[:2], k[2:]
    q, pa = V[v]; pa = dict(pa)
    if k2: pa.update({"bg": k2, "keep": KEEP})
    jobs.append(('m34_' + k, {"q": dict(Z, **q), "post": "@ph/m34/post34.js", "postArg": pa}))
def run(j):
    r = subprocess.run(['node', 'ph/m33/run33.mjs', j[0], 'hi', json.dumps(j[1])], cwd=W, capture_output=True, text=True)
    return j[0] + ': ' + (r.stdout.strip()[-260:] or r.stderr[-400:])
with ThreadPoolExecutor(2) as ex:
    for s in ex.map(run, jobs): print(s, flush=True)
