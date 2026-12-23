// WORLD — Vaoala, Samoa: the footpaths and the car park of OpenStreetMap beside the road (docs/proge/vaoala.md, »Ob cesti«), on top of
// js/world-vaoala.js; loaded after it. The side roads and their mouths are the shared world's (def.stranske, World.cesta.stranske).
// Graphics only: the terrain, the road, its invisible barriers and the driving are untouched. The paths are drawn only into the scenery
// chunks the shared world already fills (no draw call more); the car park may open one of its own. The places are OpenStreetMap's (highway=path, amenity=parking), laid on the game's origin (WGS84, the
// track lies 0.2 m off the map in the median). OpenStreetMap gives no surface or width: trodden red-brown earth 1.2 m wide and pale gravel are
// assumptions (the soil's colour as the shoulders of the road, World.cesta.PROGE.vaoala).
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.vaoala) return;
  const API = World.api, L = API.PL_LOOK.vaoala, { caGround, lerp, rpHash, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // [x, z, x, z, ...] in the game's metres
  const PATHS = [
    [16.1, 191.1, 38.6, 206.6, 42.2, 219.2],
    [-99.4, 311.8, -96.1, 303.1, -85.5, 299.2, -75.8, 302.8],
    [-89.0, 309.1, -84.9, 317.1, -100.0, 409.3],
    [-95.3, 310.7, -94.3, 325.9, -107.9, 408.6],
    [-111.3, 314.8, -130.5, 279.0, -157.0, 254.1],
    [-129.2, 320.4, -136.5, 311.8, -150.8, 294.7, -186.2, 260.3],
    [-136.5, 311.8, -152.7, 316.3, -185.4, 305.7],
    [-227.7, 339.2, -256.4, 296.1],
    [-288.3, 339.5, -298.6, 340.3, -301.0, 341.9, -307.6, 341.6, -310.0, 338.6, -329.9, 334.4, -345.4, 337.0, -353.7, 334.0],   // (round the hut at -304.1, 338.4: the game's wider road moves it onto the path)
    [-346.0, 483.6, -352.0, 499.4],   // (ends at the wall of the house: the map's last 5 m run under the house the game moved back)
    // the extension to Tiapapata (2000-3260 m)
    [-834.4, 1403.2, -844.8, 1407.3, -848.6, 1431.4],
    [-973.0, 1945.1, -978.4, 1936.3, -990.8, 1926.2, -1003.9, 1907.8, -1016.0, 1895.7, -1039.5, 1884.5],
    [-1043.4, 1963.4, -1017.2, 1955.7],
    [-1096.8, 1962.5, -1043.4, 1963.4, -1042.8, 1932.2],
    [-1058.7, 1926.8, -1066.3, 1937.9, -1096.8, 1962.5],
    [-1096.8, 1962.5, -1157.5, 1961.9],
  ];
  const PARK = [-369.4, 323.4, -358.6, 314.9, -350.7, 329.8, -357.6, 334.3];   // (the other car park of the map, at 815 m, is def.pulls)
  const HW = 0.6, LIFT = 0.06, EARTH = [0.44, 0.31, 0.21], EDGE = [0.33, 0.33, 0.17], GRAVEL = [0.6, 0.56, 0.48];

  // a point every ~1.5 m of a path with the direction across it
  function rows(p) {
    const out = [];
    for (let k = 0; k + 3 < p.length; k += 2) {
      const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], l = Math.hypot(dx, dz) || 1, n = Math.max(1, Math.round(l / 1.5));
      for (let i = k ? 1 : 0; i <= n; i++) out.push([p[k] + dx * i / n, p[k + 1] + dz * i / n, -dz / l, dx / l]);
    }
    for (let i = 1; i < out.length - 1; i++) { const a = out[i - 1], b = out[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; out[i][2] = -dz / l; out[i][3] = dx / l; }
    return out;
  }
  const inPark = (u, v) => { const [ax, az, bx, bz, cx, cz, dx, dz] = PARK; return [lerp(lerp(ax, bx, u), lerp(dx, cx, u), v), lerp(lerp(az, bz, u), lerp(dz, cz, u), v)]; };
  function up(g, a, b, c, ca, cb, cc) {   // a triangle that faces up
    if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0) g.tri(a, b, c, ca, cb, cc); else g.tri(a, c, b, ca, cc, cb);
  }

  // nothing grows on them (L.pre: before the shared world spreads its trees and bushes)
  const pre0 = L.pre;
  L.pre = function (o) {
    const r = pre0 ? pre0.call(this, o) : undefined;
    for (const p of PATHS) for (const q of rows(p)) o.exclPush(q[0], q[1], HW + 0.9);
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const [x, z] = inPark(i / 4, j / 4); o.exclPush(x, z, 3); }
    return r;
  };

  const ex0 = L.extra;
  L.extra = function (k) {
    if (ex0) ex0.call(this, k);
    const { scen } = k, st = { path: 0, park: 0 };
    const chunk = (x, z) => scen.get(x, z);
    const clear = (x, z) => { const n = vrNear(x, z); return n.i < 0 || Math.abs(n.lat) > (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) + 1.9; };   // (the road's verge is drawn to 1.9 m past the barrier's line)
    const at = (x, z) => [x, caGround(x, z) + LIFT, z];
    const n = 8;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => at(...inPark(a / n, b / n))), g = scen.get((P[0][0] + P[2][0]) / 2, (P[0][2] + P[2][2]) / 2);
      const t = 0.92 + 0.16 * rpHash(i, j + 91), c = GRAVEL.map(v => v * t); up(g, P[0], P[1], P[2], c, c, c); up(g, P[0], P[2], P[3], c, c, c); st.park++;
    }
    PATHS.forEach((p, pi) => {
      let prev = null;
      rows(p).forEach((q, i) => {
        if (!clear(q[0], q[1])) { prev = null; return; }
        const w = HW * (0.85 + 0.3 * rpHash(i, pi + 3)), t = 0.9 + 0.2 * rpHash(i, pi + 57), mid = EARTH.map(v => v * t);
        const row = [at(q[0] - q[2] * w, q[1] - q[3] * w), at(q[0], q[1]), at(q[0] + q[2] * w, q[1] + q[3] * w), mid];
        const g = prev && chunk((q[0] + prev[1][0]) / 2, (q[1] + prev[1][2]) / 2);
        if (g) {
          for (const e of [0, 2]) { up(g, prev[e], row[e], prev[1], EDGE, EDGE, prev[3]); up(g, row[e], row[1], prev[1], EDGE, mid, prev[3]); }
          st.path++;
        }
        prev = row;
      });
    });
    if (k.out) k.out.vaoalaPoti = st;
  };
})();
