# Vrsta izrisov za sporočilo 34, različica B: regali ravno (a1) brez kril na zgornji polici; N + par črno/sivo ozadje; po dva hkrati
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
Z = {"zt": "20.63", "ztc": "0,3.7943245660988767,8.109723736048965", "ra": "0"}
KEEP = [53, 21, 20]
jobs = []
NB = sys.argv[2] if len(sys.argv) > 2 else 'm34_a1n'          # ime izrisa (m34_a1m: nowing any)
NW = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}      # možnosti nowing
for bg in sys.argv[1].split(','):
    pa = {"wall": {"back": {}}, "nowing": NW}
    if bg != 'n': pa.update({"bg": bg, "keep": KEEP})
    jobs.append((NB + ('' if bg == 'n' else bg), {"q": dict(Z), "post": "@ph/m34/post34.js", "postArg": pa}))
def run(j):
    r = subprocess.run(['node', 'ph/m33/run33.mjs', j[0], 'hi', json.dumps(j[1])], cwd=W, capture_output=True, text=True)
    return j[0] + ': ' + (r.stdout.strip()[-260:] or r.stderr[-400:])
with ThreadPoolExecutor(2) as ex:
    for s in ex.map(run, jobs): print(s, flush=True)
