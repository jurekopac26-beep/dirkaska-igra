# downloads OSM (api.openstreetmap.org, map call) for the Monaco circuit's surroundings in pieces; raw XML kept outside the repository
import os, sys, time, urllib.request
out = sys.argv[1]
UA = 'track-data-tool/1.0'
lat0, lat1, lon0, lon1 = 43.7290, 43.7450, 7.4140, 7.4370
dl, dn = 0.004, 0.00575
la = lat0; k = 0
while la < lat1 - 1e-9:
    lo = lon0
    while lo < lon1 - 1e-9:
        p = os.path.join(out, 'm_%.4f_%.4f.osm' % (la, lo))
        if not os.path.exists(p):
            url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%.5f,%.5f,%.5f,%.5f' % (lo, la, lo + dn, la + dl)
            for t in range(4):
                try:
                    r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=120); d = r.read()
                    open(p, 'wb').write(d); print(os.path.basename(p), len(d)); break
                except Exception as e:
                    print('retry', p, e); time.sleep(3 * (t + 1))
            time.sleep(1)
        lo += dn; k += 1
    la += dl
print('pieces', k)
