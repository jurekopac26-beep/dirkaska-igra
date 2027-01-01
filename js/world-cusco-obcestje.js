/* ===================================================================================================================================
   WORLD — Cusco, Peru: the roadside by the fortress from OpenStreetMap (22. 11. 2026), laid over the gore world js/world-cusco.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   How: World.ext.cusco is wrapped; while it runs, World.gore.build gets this file's keepOut (no trees on the ways, the hedges and the
   ruins) and extra (their meshes) after its own. js/world-cusco.js is not changed.
   Drawn (OSM):
     the hedges w1039912185, w1039912186, w1039912187, w1039906924, w1039906925 (barrier=hedge), only where they stand past the barrier
     line: OSM has most of the first three 5-12 m from the road's middle, on the verge the game lets one drive on out to its barrier
     line (about 15 m here), and with no collisions (the driving does not change) a car would go through them, so there they are left
     out (all of w1039912185); drawn are w1039912186 from about the finish on, w1039912187 past the road's end and the last two, left of
     the road past the finish, 17-63 m out;
     the side road w29093554 (highway=unclassified, lanes=1, surface=paved, smoothness=bad: patched asphalt), the concrete paths
     w709383930, w709383931, w709383932, the compacted footway w1032037824, the earth footways w68247887 and w1492010506, the service
     way w172247912 (surface=ground);
     from 21. 12. 2026 (OSM of that day) also w309669615 (tertiary, asphalt, 2 lanes), the track w91906085 (tracktype=grade5) and the main
     road PE-28G northwards from the junction (w82315404), and the speed bump n10252467931 (paint across the road only);
     from 23. 12. 2026 the hedges w1039912188, w1039912197 and the earth paths w691120617, w691120616, w1184905365, w1039912211, w1039912210,
     w1185064183 (both sides of the road), w1039906929 (highway=path / footway, no surface or width in OSM: earth, 1 m, assumed);
     the fortress wall's ruins w480271264, w480271265 (barrier=wall, ruins=yes): low courses of stone with gaps.
   Assumed (not in OSM): the hedges a) clipped, 1.3 m high and 1 m wide, or b) grown free, 2.2 m and 1.5 m (World.cuscoObcestje.hedge);
     the ruins up to 1.2 m; the widths: side road 3.4 m, concrete paths 1.6 m, footways 1-1.2 m, service way 3 m, w309669615 6 m, w91906085 2.6 m, PE-28G 7 m;
     the bump's paint.
   The two roads that leave the road at 16-30 degrees (w309669615, w82315404): their mouths run along the asphalt's edge, with rounded
   corners (8 m, assumed) and by the road the road's tone; the service way's corners are cut round (4 m, assumed).
   Where a way meets the road it stops at the asphalt's edge (and at the car park's), laid over the verge on a low fill of earth (the
   ditch under it); its other ends and where it is not drawn further fade into the ground.
   Not drawn: the locked gate w1120930471 (on the game's verge, as the hedges there), the track w83070427, the ticket booth, the toilets, the bins, the parking by the street (w709383928).
   The map board, the gate n6668272936, the bus stop, the retaining walls, tree rows, woods and further buildings: js/world-cusco-realizem.js.
   No def.sideRoads, stubs or gaps: driving, physics and def.hills are unchanged.
   Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«), 22. 11. 2026
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.cusco !== 'function') return;
  const API = World.api, { GB, box, clamp, lerp, rng, vrGround, vrNear } = API;

  // ---- the data: x east, z south, metres from the track's origin; flat x, z lists ----
  const HEDGES = [
    [-223.5, -295.2, -209.2, -300.3, -199.1, -312.4],   // w1039912185
    [-196.6, -317.1, -181.5, -344.1, -173.4, -374.8, -165.1, -419.7, -162.2, -453.0, -163.6, -484.1, -172.2, -516.8, -182.1, -538.5, -191.8, -559.5,
      -143.9, -564.5, -70.3, -577.5, -44.2, -578.2],   // w1039912186
    [-10.8, -583.0, -34.6, -587.2, -62.0, -589.0, -86.6, -585.7, -108.3, -582.2, -134.2, -578.8, -148.6, -585.0, -157.3, -592.8],   // w1039912187
    [-193.6, -620.9, -216.9, -607.1, -218.5, -608.3, -250.8, -632.5, -264.5, -640.9],   // w1039906924
    [-218.5, -608.3, -222.1, -649.5, -246.5, -662.5],   // w1039906925
    [29.2, -629.7, 27.8, -674.3, 76.4, -675.0],   // w1039912197
    [21.8, -584.9, 37.1, -585.8, 41.3, -597.2, 46.8, -613.9, 55.6, -621.1, 69.1, -634.1, 69.9, -648.8, 69.9, -660.2, 74.5, -668.0, 80.6, -675.2, 87.7, -684.7] ];   // w1039912188
  const WAYS = [   // [kind, x, z, ...], each from its end at the road or at another way
    [0, -346.9, -375.0, -352.0, -408.8, -348.6, -439.4, -331.5, -463.3, -309.2, -516.5, -311.2, -528.0, -320.0, -539.6, -330.7, -550.2],   // w29093554
    [1, -271.1, -316.0, -273.0, -314.0, -273.7, -313.2, -274.9, -311.9, -285.1, -299.9],   // w709383930 (from the road)
    [1, -285.1, -299.9, -288.3, -303.0, -291.9, -309.3, -293.0, -314.6, -295.7, -321.3, -300.7, -329.1, -306.5, -336.4, -313.9, -343.8, -316.5, -347.9, -317.5, -354.8],   // w709383931 (to the car park)
    [1, -285.1, -299.9, -287.0, -297.7, -282.3, -293.1, -270.4, -283.5],   // w709383932
    [2, -274.9, -311.9, -261.3, -301.0, -241.3, -292.4, -213.3, -286.8, -201.8, -284.8, -187.0, -283.4, -176.7, -282.5, -171.8, -281.5, -168.4, -279.2, -166.4, -275.9,
      -166.1, -273.0, -167.8, -268.7],   // w1032037824
    [3, -311.3, -264.3, -323.0, -276.4, -336.7, -288.7, -363.4, -334.8, -387.8, -377.5, -408.7, -413.3, -450.6, -438.7],   // w68247887
    [3, -174.1, -607.0, -175.8, -635.1, -176.1, -686.1],   // w1492010506 (from the road)
    [4, -192.3, -604.6, -197.8, -607.5, -205.5, -602.6, -212.0, -583.6, -216.1, -573.4, -227.6, -528.8, -225.5, -523.4, -216.3, -515.6, -206.6, -502.0, -205.0, -494.6,
      -207.2, -488.3, -226.1, -467.2, -235.9, -441.9, -242.9, -419.9],   // w172247912 (from the road)
    [5, 267.6, -1058.3, 277.8, -1032.0, 310.0, -936.3, 318.5, -921.3, 323.1, -916.8, 329.9, -910.1, 352.3, -896.6, 381.1, -881.8, 393.9, -864.8, 399.6, -845.3,
      404.7, -821.8, 412.2, -811.9],   // w309669615 (from the road, s 1776)
    [6, 591.4, -1255.6, 578.4, -1256.6, 573.7, -1259.2, 570.0, -1261.2, 563.6, -1268.8, 559.4, -1281.9, 550.0, -1302.7, 535.9, -1322.5, 513.9, -1336.7, 494.0, -1357.5,
      476.2, -1375.9],   // w91906085 (from the road, s 2384)
    [7, 1035.2, -1364.9, 1037.6, -1345.1, 1051.7, -1206.0, 1061.3, -1095.5],   // w82315404 (PE-28G northwards, from the junction, s 2926)
    [3, 99.7, -750.2, 99.8, -747.0, 99.9, -695.3, 93.0, -676.7, 88.8, -668.8, 82.7, -665.6, 80.9, -661.6, 81.4, -653.3, 86.5, -637.4, 96.3, -622.2, 100.4, -616.0],   // w691120617 (from the road, s 1357)
    [3, 116.2, -769.9, 132.7, -764.1, 135.9, -756.3, 140.9, -759.3, 150.2, -753.8, 159.0, -759.1, 178.8, -750.6, 178.5, -755.5, 196.0, -766.9, 206.2, -765.1, 234.1, -774.6,
      262.1, -783.9, 264.8, -784.2],   // w691120616 (from the road, s 1382)
    [3, 241.7, -1081.6, 245.1, -1093.0, 249.0, -1105.4, 249.6, -1115.5, 249.1, -1124.2],   // w1184905365 (from the road, s 1739)
    [3, 413.8, -960.5, 362.6, -979.0, 346.4, -994.0, 349.9, -1017.7, 365.8, -1081.4, 381.5, -1099.6],   // w1039912211 (from the road, s 1975)
    [3, 573.5, -1258.5, 578.1, -1239.1, 576.3, -1205.1, 563.3, -1195.3, 552.8, -1170.2, 533.5, -1150.5],   // w1039912210 (from w91906085)
    [3, 983.3, -1333.1, 990.1, -1324.0, 1060.9, -948.0],   // w1185064183 (from the road, s 2859, uphill)
    [3, 983.3, -1333.1, 985.7, -1355.6, 997.9, -1362.2, 1000.7, -1370.1],   // w1185064183 (from the road, down)
    [3, 983.3, -1333.1, 966.4, -1268.7, 935.9, -1269.6, 767.7, -1146.7] ];   // w1039906929 (from the road, s 2859)
  const BUMP = 656;   // n10252467931 (traffic_calming=bump): metres after the start
  const RUINS = [[-150.7, -539.2, -143.3, -539.3, -143.1, -517.5, -137.5, -517.6], [-136.2, -565.5, -136.6, -545.6, -128.9, -545.4],   // w480271264, w480271265
    [94.7, -692.9, 82.7, -670.0, 82.5, -657.4, 87.6, -645.8],
    [105.6, -716.3, 111.0, -714.7, 120.6, -712.0, 119.5, -707.4, 117.7, -699.9, 117.1, -697.1, 109.1, -674.2],
    [111.0, -714.7, 102.6, -677.4, 109.1, -674.2],
    [119.5, -707.4, 128.8, -705.0, 126.7, -697.9, 117.7, -699.9]];   // w480271229, w480271236, w480271226, w480271233 (right of 1277-1347 m)
  // the ways' kinds: half width, the soft edge beyond it, colour (times the map), on the asphalt map, metres drawn from the way's start
  const WK = [[1.7, 0.45, [0.74, 0.73, 0.7], 1, 150], [0.8, 0.3, [0.56, 0.555, 0.52], 0, 200], [0.6, 0.5, [0.45, 0.42, 0.33], 0, 200],
    [0.5, 0.5, [0.45, 0.41, 0.32], 0, 130], [1.5, 0.7, [0.45, 0.42, 0.34], 0, 130],
    [3, 0.45, [0.62, 0.61, 0.59], 1, 190], [1.3, 0.7, [0.46, 0.42, 0.33], 0, 140], [3.5, 0.45, [0.6, 0.6, 0.6], 1, 190]];
  // the hedges: their cross-section (across -1..1, up 0..1), height, width, how much the size wanders
  const HP = {
    a: { P: [[-0.92, 0], [-1, 0.25], [-1, 0.85], [-0.85, 1], [0.85, 1], [1, 0.85], [1, 0.25], [0.92, 0]], H: 1.3, W: 1.0, j: 0.12, top: 0.16 },
    b: { P: [[-0.8, 0], [-1, 0.3], [-0.95, 0.7], [-0.6, 0.95], [0, 1], [0.6, 0.95], [0.95, 0.7], [1, 0.3], [0.8, 0]], H: 2.2, W: 1.5, j: 0.2 } };
  const HB = [0.09, 0.1, 0.055], HT = [0.15, 0.165, 0.09], HL = [0.43, 0.48, 0.31], ROAD = [0.47, 0.47, 0.48], FILL_T = [0.43, 0.39, 0.3], FILL_B = [0.4, 0.42, 0.28], FADE = 8;
  const CO = World.cuscoObcestje = { hedge: 'a', keepOut, extra, rockOff, stats: null, skale: [], balvani: [], meje, robovi, vrh: (x, z) => ground(x, z)[0] };   // (of the build that is running: balvani, the builder's rocks that stay; skale, every rock drawn)
  // for the soft dark foot and the uneven edges (js/world-cusco.js stiki): the hedges' lengths as drawn, the ways every 3 m
  function meje(fn) { const K = hk(); for (const L of HEDGES) { const Q = resample(L, 3); for (let q = 0; q + 3 < Q.length; q += 2) { const dx = Q[q + 2] - Q[q], dz = Q[q + 3] - Q[q + 1], l = Math.hypot(dx, dz) || 1;
    if (hedgeOut(Q[q], Q[q + 1], K) && hedgeOut(Q[q + 2], Q[q + 3], K)) fn([Q[q], Q[q + 1]], [Q[q + 2], Q[q + 3]], -dz / l, dx / l, K.W / 2); } } }
  function robovi(fn) { for (const W of WAYS) { const [hw, , , asf, maxL] = WK[W[0]], Q = resample(W.slice(1), 3); let s = 0;
    for (let q = 0; q + 3 < Q.length && s < maxL - 8; q += 2) { const dx = Q[q + 2] - Q[q], dz = Q[q + 3] - Q[q + 1], l = Math.hypot(dx, dz) || 1; fn(Q[q], Q[q + 1], dx / l, dz / l, hw, asf); s += l; } } }
  const hk = () => HP[CO.hedge === 'b' ? 'b' : 'a'];

  // ---- helpers (no rng: the world's own random sequence stays as it was) ----
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patch = (x, z) => { const u = x / 9, v = z / 9, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };
  const tone = (c, x, z) => { const f = 0.95 + 0.08 * patch(x + 500, z); return [c[0] * f, c[1] * f, c[2] * f]; };
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const resample = (L, step) => {   // a flat x, z list -> points at most step m apart, its corners kept
    const out = [L[0], L[1]];
    for (let q = 0; q + 3 < L.length; q += 2) {
      const ax = L[q], az = L[q + 1], bx = L[q + 2], bz = L[q + 3], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
      for (let t = 1; t <= m; t++) out.push(ax + (bx - ax) * t / m, az + (bz - az) * t / m);
    }
    return out;
  };
  const rounded = (L, cut) => {   // the corners cut round (a quadratic curve from `cut` m before the corner to `cut` m after it): a car does not turn on the spot
    const out = [L[0], L[1]];
    for (let q = 2; q + 3 < L.length; q += 2) {
      const x = L[q], z = L[q + 1], ax = L[q - 2] - x, az = L[q - 1] - z, bx = L[q + 2] - x, bz = L[q + 3] - z, la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1, a = Math.min(cut, la * 0.48) / la, b = Math.min(cut, lb * 0.48) / lb;
      for (let j = 0; j <= 4; j++) { const t = j / 4, u = (1 - t) * (1 - t) * a, v = t * t * b; out.push(x + ax * u + bx * v, z + az * u + bz * v); }
    }
    out.push(L[L.length - 2], L[L.length - 1]); return out;
  };
  const frame = (Q) => {   // per point: the unit normal (to the way's right), the tangent and the mitre (how much wider a corner must be)
    const n = Q.length / 2, F = [];
    const segN = (j) => { const dx = Q[2 * j + 2] - Q[2 * j], dz = Q[2 * j + 3] - Q[2 * j + 1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };
    for (let k = 0; k < n; k++) {
      const a = k > 0 ? segN(k - 1) : null, b = k < n - 1 ? segN(k) : null, m = a && b ? [a[0] + b[0], a[1] + b[1]] : (a || b), l = Math.hypot(m[0], m[1]) || 1, nx = m[0] / l, nz = m[1] / l;
      F.push({ nx, nz, tx: nz, tz: -nx, mi: a && b ? 1 / Math.max(0.5, nx * a[0] + nz * a[1]) : 1 });
    }
    return F;
  };
  const along = (L, step, maxS, fn) => { const Q = resample(L, step); let s = 0; for (let k = 0; k < Q.length; k += 2) { if (k) s += Math.hypot(Q[k] - Q[k - 2], Q[k + 1] - Q[k - 1]); if (s > maxS) break; fn(Q[k], Q[k + 1]); } };
  // the verge's height at offset o from sample i on a side: js/world-gore.js vProf without snow or side-road mouths (Cusco has neither)
  const vergeY = (T, i, side, o) => {
    const bar = side > 0 ? T.br[i] : T.bl[i], e = T.wAt ? T.wAt(i) : T.w, y = T.hy[i];
    const gAt = (q) => vrGround(T.px[i] + T.nx[i] * side * q, T.pz[i] + T.nz[i] * side * q) - y, lift = (q, h) => [q, Math.max(h, gAt(q) + 0.05)];
    const Q = API.sledProf(T, i, side, [[e + 0.6, -0.02], lift(Math.max(e + 1.2, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]);
    let k = 0; while (k < Q.length - 2 && Q[k + 1][0] < o) k++;
    const a = Q[k], b = Q[k + 1]; return y + a[1] + (b[1] - a[1]) * clamp((o - a[0]) / Math.max(1e-3, b[0] - a[0]), 0, 1);
  };

  // a hedge stands only past the barrier line (the verge inside it is driven on): far enough out for its near side to clear it
  const hedgeOut = (x, z, K) => { const nr = vrNear(x, z); return nr.i < 0 || nr.dd >= K.W / 2 + 0.4; };

  // ---- no trees (nor rocks) on what is drawn here: gore.build calls this before it plants them (after vrPrep) ----
  function keepOut(push) {
    const K = hk();
    for (const L of HEDGES) along(L, 3, 1e9, (x, z) => { if (hedgeOut(x, z, K)) push(x, z, K.W / 2 + 1.5); });
    for (const W of WAYS) { const [hw, , , , maxL] = WK[W[0]]; along(W.slice(1), 3, maxL + 4, (x, z) => push(x, z, hw + 1.2)); }
    for (const L of RUINS) along(L, 2, 1e9, (x, z) => push(x, z, 1.8));
  }

  // a rock of size sz (js/world-gore.js: up to 1.25 x 1.28 sz to a side) that would reach onto a way: keepOut looks at its middle only. Nor does the
  // builder draw the others: js/world-cusco.js puts a block of the track's own limestone in each place (balvani)
  function rockOff(x, z, sz) {
    for (const W of WAYS) { const [hw, , , , maxL] = WK[W[0]], r = hw + sz * 1.6; let s = 0;
      for (let q = 1; q + 3 < W.length && s <= maxL; q += 2) { if (segD(x, z, W[q], W[q + 1], W[q + 2], W[q + 3]) < r) { CO.rocksOut = (CO.rocksOut || 0) + 1; return true; } s += Math.hypot(W[q + 2] - W[q], W[q + 3] - W[q + 1]); } }
    CO.balvani.push([x, z, sz]); return true;
  }

  // ---- the meshes: gore.build calls this (ctx: its scenery chunks, root, car parks, buildings, crowd) after its own extra ----
  // the way's height at (x, z): on the ground, or over the verge a straight fill from the road's edge out to the ground past the ditch;
  // [height, the verge's height under it (NaN off the verge)]
  const ground = (x, z) => {
    const T = API.T, nr = vrNear(x, z), gy = vrGround(x, z);
    if (nr.i < 0) return [gy + 0.07, NaN];
    const i = nr.i, side = nr.lat > 0 ? 1 : -1, o = Math.abs(nr.lat), o1 = (side > 0 ? T.br[i] : T.bl[i]) + 1.9, hn = nr.hn, dh = hn - T.hy[i];
    if (o >= o1) return [gy + 0.07, NaN];
    const o0 = (T.wAt ? T.wAt(i) : T.w) + 0.6, yOut = vergeY(T, i, side, o1) + dh, yEdge = hn - 0.02, vb = vergeY(T, i, side, o) + dh;
    return [Math.max(yEdge + (yOut - yEdge) * clamp((o - o0) / Math.max(0.5, o1 - o0), 0, 1), vb) + 0.05, vb];
  };
  function extra(ctx, tex) {
    const st = CO.stats = { hedge: CO.hedge === 'b' ? 'b' : 'a', hedgeRings: 0, hedgeDropped: 0, hedgeM: 0, ways: 0, wayM: 0, fills: 0, meshes: 0, stones: 0 };
    if (!ctx || !ctx.scen || !ctx.root) return;
    const T = API.T, pads = (ctx.P && ctx.P.pads) || [], blds = ctx.blds || [], CR = ctx.CR && typeof ctx.CR.avoid === 'function' ? ctx.CR : null;
    const U = {
      T, CR,
      inPad: (x, z, m) => { for (const p of pads) if (Math.hypot(x - p.x, z - p.z) < p.r + m) return true; return false; },
      inBld: (x, z, m) => { for (const b of blds) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0);
        if (Math.abs(c * dx + s * dz) < b.L / 2 + m && Math.abs(-s * dx + c * dz) < b.W / 2 + m) return true; } return false; },
      dd: (x, z) => { const nr = vrNear(x, z); return nr.i < 0 ? 1e9 : nr.dd; },
      // over the verge (out to 1.9 m past the barrier line): the verge's own height there, else NaN
      verge: (x, z) => { const nr = vrNear(x, z); if (nr.i < 0) return NaN; const i = nr.i, side = nr.lat > 0 ? 1 : -1, o = Math.abs(nr.lat), dh = nr.hn - T.hy[i];
        return o >= (side > 0 ? T.br[i] : T.bl[i]) + 1.9 ? NaN : vergeY(T, i, side, o) + dh; },
    };
    U.base = (x, z) => { const g = vrGround(x, z) - 0.15, v = U.verge(x, z); return isNaN(v) ? g : Math.min(g, v - 0.1); };   // where a hedge's or a stone's foot goes
    lay(ctx, tex, st, U);
    hedges(ctx, st, U);
    ruins(ctx, st, U);
  }

  // the ways: rows across every 1.25 m (both soft edges, the half widths, the middle of the wide ones), on the ground; one mesh per 200 m
  // square for the opaque middle and one see-through for the soft edges and the fading stretches, per map
  function lay(ctx, tex, st, U) {
    const T = U.T, R0 = (T.w || 3.8) + 0.05, TILE = 200, tiles = new Map();
    const grit = typeof API.vrGritTex === 'function' ? API.vrGritTex() : null, asphT = (tex && tex.asphalt) || grit;
    const onRoad = (x, z) => { const nr = vrNear(x, z); return nr.i >= 0 && nr.d < R0; };
    const hard = (x, z) => onRoad(x, z) || U.inPad(x, z, 0.3);   // the cuts the ways run up to without fading: the asphalt, the car park
    const gbAt = (x, z, asph, fade) => { const key = (asph ? 'a' : 'g') + (fade ? 'f' : 'o') + Math.floor(x / TILE) + ',' + Math.floor(z / TILE);
      let t = tiles.get(key); if (!t) tiles.set(key, t = { g: new GB(true, fade), asph, fade }); return t.g; };
    const joined = (W, x, z) => { for (const V of WAYS) if (V !== W) for (let q = 1; q + 3 < V.length; q += 2) if (segD(x, z, V[q], V[q + 1], V[q + 2], V[q + 3]) < 1.5) return true; return false; };
    const nor = (p) => { if (p.n) return p.n; const e = 0.9, y = (dx, dz) => ground(p[0] + dx, p[2] + dz)[0], dx = y(e, 0) - y(-e, 0), dz = y(0, e) - y(0, -e), l = Math.hypot(dx, 2 * e, dz); return p.n = [-dx / l, 2 * e / l, -dz / l]; };   // the way's own slope over 1.8 m, kept with the point
    CO.tla = (x, z) => { const v = ground(x, z)[1]; return isNaN(v) ? vrGround(x, z) : v; };   // the ground as drawn, the verge's own height on the verge (js/world-cusco-realizem.js: the courts' lines)
    // a free end (not on another way) short of the asphalt but within 8 m of the road's middle (OSM's node is off the road's line):
    // carried on to the middle, so it is cut at the asphalt's edge like the others and does not fade out on the verge
    const toRoad = (W, x, z) => { if (joined(W, x, z)) return null; const nr = vrNear(x, z); return nr.i >= 0 && nr.d >= R0 && nr.d < 8 ? [x - T.nx[nr.i] * nr.lat, z - T.nz[nr.i] * nr.lat] : null; };
    const obCesti = (W, d) => { const t = sm((d - R0) / 12); return W[0] ? t : 0.6 + 0.4 * t; };   // how much of its own colour an asphalt way keeps at d from the road's middle (the old lane is lighter than the road up to its mouth)
    // the mouth's rounded corner on the way's side sg: E, where the way's edge leaves the asphalt's, A 8 m (the narrow lane: 3.5 m) on along the way, B as far along the
    // road, the curve A-B bent towards E; a fan with a soft rim, over the verge with the fill's side under it
    const mouth = (W, Q, F, s, n, sg) => {
      const [hw, e, col] = WK[W[0]], rc = W[0] ? 8 : 3.5, hi = (hw - 0.35) * sg, at = (k) => [Q[2 * k] + F[k].nx * hi, Q[2 * k + 1] + F[k].nz * hi];   // (begun 35 cm inside the way, whose own edge is uneven)
      let k = 0; while (k < n && !hard(...at(k))) k++; while (k < n && hard(...at(k))) k++; if (k >= n || k < 1) return;
      const [x0, z0] = at(k - 1), [x1, z1] = at(k); let t = 0; while (t < 1 && hard(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) t += 0.05;
      const E = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t], nr = vrNear(E[0], E[1]); if (nr.i < 0) return;
      let ka = k; while (ka < n - 1 && s[ka] < s[k] + rc) ka++;
      const A = at(ka), side = nr.lat > 0 ? 1 : -1, d = (T.tx[nr.i] * F[k].nx + T.tz[nr.i] * F[k].nz) * sg > 0 ? 1 : -1;
      const ib = clamp(nr.i + d * Math.round(rc / T.ds), 0, T.px.length - 1), rw = side * (R0 - 0.05), B = [T.px[ib] + T.nx[ib] * rw, T.pz[ib] + T.nz[ib] * rw];
      const m = 8, C = [], S1 = [], cM = (x, z) => { const q = vrNear(x, z), u = q.i < 0 ? 1 : obCesti(W, q.d), c = tone(col, x, z); return [0, 1, 2].map((j) => ROAD[j] + (c[j] - ROAD[j]) * u); };
      for (let j = 0; j <= m; j++) { const u = j / m, a = (1 - u) * (1 - u), b = u * u, c = 2 * u * (1 - u); C.push([A[0] * a + E[0] * c + B[0] * b, A[1] * a + E[1] * c + B[1] * b]); }
      const V = (x, z, al) => { const h = ground(x, z), c = cM(x, z); return { p: [x, h[0] + 0.006, z], vb: h[1], c: [c[0], c[1], c[2], al], uv: [x / 3, z / 3] }; };
      for (let j = 0; j <= m; j++) { const a = C[Math.max(0, j - 1)], b = C[Math.min(m, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
        if (nx * (C[j][0] - E[0]) + nz * (C[j][1] - E[1]) < 0) { nx = -nx; nz = -nz; } const r = j === m ? 0 : e; S1.push(V(C[j][0] + nx * r, C[j][1] + nz * r, 0)); }
      const c0 = V(E[0], E[1], 1), g = gbAt(E[0], E[1], 1, 0), gf = gbAt(E[0], E[1], 1, 1), half = (q) => V((q[0] + E[0]) / 2, (q[1] + E[1]) / 2, 1), P1 = C.map((q) => V(q[0], q[1], 1)), H1 = C.map(half);
      for (let j = 0; j < m; j++) { const a = P1[j], b = P1[j + 1], ha = H1[j], hb = H1[j + 1], ra = S1[j], rb = S1[j + 1];
        g.triUp(c0.p, ha.p, hb.p, [c0.c, ha.c, hb.c], [c0.uv, ha.uv, hb.uv]);
        g.quadUp(ha.p, hb.p, b.p, a.p, [ha.c, hb.c, b.c, a.c], [ha.uv, hb.uv, b.uv, a.uv]);
        gf.quadUp(a.p, b.p, rb.p, ra.p, [a.c, b.c, rb.c, ra.c], [a.uv, b.uv, rb.uv, ra.uv]);
        if (isNaN(ra.vb) || isNaN(rb.vb) || (ra.p[1] - ra.vb < 0.08 && rb.p[1] - rb.vb < 0.08)) continue;
        ctx.scen.get(E[0], E[1]).quadO(ra.p, rb.p, [rb.p[0], rb.vb - 0.06, rb.p[2]], [ra.p[0], ra.vb - 0.06, ra.p[2]], FILL_T, [E[0], c0.p[1] - 0.3, E[1]], null, [FILL_T, FILL_T, FILL_B, FILL_B]); st.fills++; }
      st.mouths = (st.mouths || 0) + 1;
    };
    const RE = World.cuscoRealizem;   // (naTerasi: the earth behind the retaining walls covers the ground; a way fades out before it)
    for (const W of WAYS) {
      let L = W.slice(1); const a = toRoad(W, L[0], L[1]), b = toRoad(W, L[L.length - 2], L[L.length - 1]); if (a) L = a.concat(L); if (b) L = L.concat(b); if (W[0] === 4) L = rounded(L, 4); if (W[0] === 1) L = rounded(L, 1.6);   // (a footpath turns in a curve, its corner is not a spike)
      const obl = W[0] === 5 || W[0] === 7;   // the two roads that leave the road at 16-30 degrees: their mouths follow the asphalt's edge
      if (obl) { const l = Math.hypot(L[2] - L[0], L[3] - L[1]) || 1; L = [L[0] - (L[2] - L[0]) / l * 8, L[1] - (L[3] - L[1]) / l * 8].concat(L); }   // begun 8 m further back on the asphalt: its outer corner is not cut square
      const [hw, e, col, asph, maxL] = WK[W[0]], Q = resample(L, 1.25), n = Q.length / 2, F = frame(Q);
      const OF = hw > 1 ? [-hw - e, -hw, 0, hw, hw + e] : [-hw - e, -hw, hw, hw + e], AX = hw > 1 ? [0, 1, 1, 1, 0] : [0, 1, 1, 0];
      const s = [0], H = [], Sf = [], fd = new Float64Array(n);
      for (let k = 1; k < n; k++) s.push(s[k - 1] + Math.hypot(Q[2 * k] - Q[2 * k - 2], Q[2 * k + 1] - Q[2 * k - 1]));
      for (let k = 0; k < n; k++) { const x = Q[2 * k], z = Q[2 * k + 1], bet = W[0] === 1; H.push(bet ? onRoad(x, z) : hard(x, z)); Sf.push(!H[k] && (s[k] > maxL || (bet && U.inPad(x, z, -5)) || U.inBld(x, z, 0.3) || (RE && RE.naTerasi(x, z, hw)))); }
      // how far to the nearest soft cut (a free end, a building, the end of what is drawn): one pass forwards, one back; a hard cut resets it
      let c = !H[0] && !joined(W, Q[0], Q[1]) ? 0 : -1e9;
      for (let k = 0; k < n; k++) { if (H[k]) c = -1e9; else if (Sf[k]) c = s[k]; fd[k] = s[k] - c; }
      c = !H[n - 1] && !joined(W, Q[2 * n - 2], Q[2 * n - 1]) ? s[n - 1] : 1e9;
      for (let k = n - 1; k >= 0; k--) { if (H[k]) c = 1e9; else if (Sf[k]) c = s[k]; fd[k] = Math.min(fd[k], c - s[k]); }
      const rows = new Array(n).fill(null);
      for (let k = 0; k < n; k++) {
        if (Sf[k] || (H[k] && !obl)) continue;
        const f = F[k], x = Q[2 * k], z = Q[2 * k + 1], zem = !asph && W[0] !== 1, aL = sm(fd[k] / (zem ? 1.8 * FADE : FADE));   // (zem: a way of trodden earth)
        // an oblique mouth: the part of the row that is off the asphalt, from the asphalt's edge out (on the asphalt entirely: no row)
        let oa = -1e9, ob = 1e9;
        if (obl) { const at = (o) => hard(x + f.nx * o, z + f.nz * o), lo = OF[0] * f.mi, hi = OF[OF.length - 1] * f.mi, ha = at(lo), hb = at(hi);
          if (ha && hb) continue; if (H[k] && !ha && !hb) continue;
          if (ha) { let o = lo; while (o < hi && at(o)) o += 0.05; oa = o; } if (hb) { let o = hi; while (o > lo && at(o)) o -= 0.05; ob = o; } }
        // near a hard cut each vertex slides along the way to its edge, so the end follows the asphalt's (or the car park's) edge
        let dir = 0, pull = false;
        for (let j = 1; j <= 6 && !dir && !obl; j++) { if (k - j >= 0 && H[k - j]) { dir = 1; pull = j === 1; } else if (k + j < n && H[k + j]) { dir = -1; pull = j === 1; } }
        let c3 = tone(col, x, z);
        if (W[0] === 0) { const pf = patch(x * 2.3 + 71, z * 2.3) > 0.7 ? 0.84 : 1; c3 = [c3[0] * pf, c3[1] * pf, c3[2] * pf]; }   // the patches on the worn asphalt
        if (asph) { const nr = vrNear(x, z), t = nr.i < 0 ? 1 : obCesti(W, nr.d); c3 = [0, 1, 2].map((q) => ROAD[q] + (c3[q] - ROAD[q]) * t); }   // by the road as worn as the road
        const p = [], cl = [], uv = [], vb = [];
        for (let q = 0; q < OF.length; q++) {
          const wv = asph ? (patch(x * 4 + q * 37, z * 4) - 0.5) * 0.5 * (OF[q] < 0 ? -1 : OF[q] > 0 ? 1 : 0) : 0;   // (the edge of the asphalt worn uneven)
          const wz = (zem || W[0] === 1) && OF[q] ? (zem ? 1 : 0.28) * ((patch(x * 5 + q * 37, z * 5) - 0.5) * 0.9 + (patch(x * 13 + 7, z * 13 + q * 53) - 0.5) * 0.5) * (Math.abs(OF[q]) > hw ? 1.25 : 0.8) * Math.min(1, hw) * Math.sign(OF[q]) : 0;   // (nobody cut its edge: it wanders, and the soft rim more than the trodden middle)
          const o = clamp(OF[q] * (W[0] === 1 ? Math.min(1.2, f.mi) : f.mi) * (zem ? 0.5 + 0.5 * aL : 1) + wv + wz, oa, ob), ed = o === oa || o === ob; let vx = x + f.nx * o, vz = z + f.nz * o;
          if (dir) {
            const ux = f.tx * dir * 0.1, uz = f.tz * dir * 0.1;
            if (hard(vx, vz)) { for (let m = 0; m < 60 && hard(vx, vz); m++) { vx += ux; vz += uz; } }
            else if (pull) { for (let m = 0; m < 15 && !hard(vx - ux, vz - uz); m++) { vx -= ux; vz -= uz; } }
          }
          const gr = ground(vx, vz);
          p.push([vx, gr[0], vz]); vb.push(gr[1]); cl.push([c3[0], c3[1], c3[2], (ed ? 1 : AX[q]) * aL]); uv.push([(obl ? o : OF[q]) / 3, s[k] / 3]);
        }
        rows[k] = { p, cl, uv, vb, aL, x, z };
        if (U.CR && k % 2 === 0 && U.dd(x, z) < 60) U.CR.avoid(x, z, hw + 0.4);
      }
      // past the verge the ground can bulge between a row's points (a slope that steepens): there the way is raised over it, or it would show through in teeth
      for (let k = 1; k < n; k++) { const r0 = rows[k - 1], r1 = rows[k]; if (!r0 || !r1) continue;
        for (let q = 0; q + 1 < OF.length; q++) { const C = [r0.p[q], r1.p[q], r1.p[q + 1], r0.p[q + 1]]; const past = [r0.vb[q], r1.vb[q], r1.vb[q + 1], r0.vb[q + 1]].filter(isNaN).length; if (!past) continue; let ex = 0;   // (past < 4: across the verge's edge, a crest)
          for (const [u, v] of [[0.5, 0.5], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
            const w = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v], P = [0, 1, 2].map((j) => C[0][j] * w[0] + C[1][j] * w[1] + C[2][j] * w[2] + C[3][j] * w[3]);
            ex = Math.max(ex, past < 4 ? Math.min(0.3, ground(P[0], P[2])[0] - P[1]) : vrGround(P[0], P[2]) + 0.05 - P[1]); }
          if (ex > 0) { st.raised = (st.raised || 0) + 1; for (const c of C) c[1] += ex; } } }
      let drawn = false;
      for (let k = 1; k < n; k++) {
        const r0 = rows[k - 1], r1 = rows[k]; if (!r0 || !r1) continue;
        const xm = (r0.x + r1.x) / 2, zm = (r0.z + r1.z) / 2, full = r0.aL > 0.999 && r1.aL > 0.999;
        for (let q = 0; q + 1 < OF.length; q++) {
          const g = gbAt(xm, zm, asph, !(full && AX[q] === 1 && AX[q + 1] === 1));
          const a = r0.p[q], b = r1.p[q], c = r1.p[q + 1], d = r0.p[q + 1];   // lit with the ground's own normals: with each triangle's own a way across a slope showed teeth
          g.quadON(a, b, c, d, nor(a), nor(b), nor(c), nor(d), [xm, Math.min(a[1], c[1]) - 50, zm], r0.cl[q], r1.cl[q], r1.cl[q + 1], r0.cl[q + 1], [r0.uv[q], r1.uv[q], r1.uv[q + 1], r0.uv[q + 1]]);
        }
        // over the verge: the fill's sides, down into the verge (the ditch under the way)
        for (const q of [0, OF.length - 1]) {
          const a = r0.p[q], b = r1.p[q], ya = isNaN(r0.vb[q]) ? vrGround(a[0], a[2]) : r0.vb[q], yb = isNaN(r1.vb[q]) ? vrGround(b[0], b[2]) : r1.vb[q];
          if (isNaN(r0.vb[q]) && isNaN(r1.vb[q])) continue;
          if (a[1] - ya < 0.08 && b[1] - yb < 0.08) continue;
          ctx.scen.get(xm, zm).quadO(a, b, [b[0], yb - 0.06, b[2]], [a[0], ya - 0.06, a[2]], FILL_T, [xm, (a[1] + b[1]) / 2 - 0.3, zm], null, [FILL_T, FILL_T, FILL_B, FILL_B]);
          st.fills++;
        }
        st.wayM += Math.hypot(r1.x - r0.x, r1.z - r0.z); drawn = true;
      }
      if (drawn) st.ways++;
      if (asph) for (const sg of [-1, 1]) mouth(W, Q, F, s, n, sg);
    }
    // the speed bump: a painted strip across the asphalt, yellow and dark bars (the paint is assumed); the road under it stays flat
    { const s0 = T.startS + BUMP, i = T.idx(s0), e = (T.wAt ? T.wAt(i) : T.w) - 0.25, n = 12, g = gbAt(T.px[i], T.pz[i], 0, 0);
      const at = (k, o) => { const f = (s0 + k) / T.ds, a = Math.floor(f), t = f - a, m = (A) => A[a] + (A[a + 1] - A[a]) * t; return [m(T.px) + m(T.nx) * o, m(T.hy) + 0.035, m(T.pz) + m(T.nz) * o]; };
      for (let q = 0; q < n; q++) { const o0 = -e + 2 * e * q / n, o1 = -e + 2 * e * (q + 1) / n, c = q % 2 ? [0.2, 0.2, 0.2] : [0.86, 0.68, 0.14];
        g.quadUp(at(-0.6, o0), at(0.6, o0), at(0.6, o1), at(-0.6, o1), [c, c, c, c], [[o0 / 3, 0], [o0 / 3, 0.4], [o1 / 3, 0.4], [o1 / 3, 0]]); } st.bump = 1; }
    const mats = {};
    // trodden earth and worn concrete: lighter and darker patches by place, a little redder or greyer (the soft noise of js/world-cusco.js, out.cuLisa).
    // uVzK 0: the relief that js/vzmetenje.js lays over the ground draws even dark stripes across a narrow way; the rest of it (fog, rain, clouds) stays
    const teptano = (m) => { const E = World.ext.cuscoEvkalipt, nz = !!(E && E.nizka());
      m.onBeforeCompile = (sh) => { sh.uniforms.uCuP = { get value() { return ctx.out.cuLisa || null; } };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCuP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCuP = position.xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#define uVzK 0.0\nuniform sampler2D uCuP; varying vec2 vCuP;').replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 pA = texture2D( uCuP, vCuP * 0.11 ).rgb - 0.5, pB = texture2D( uCuP, vCuP.yx * 0.43 + 0.3 ).rgb - 0.5, pC = ${nz ? 'vec3( 0.0 )' : 'texture2D( uCuP, vCuP * 1.7 + 0.6 ).rgb - 0.5'};
    diffuseColor.rgb *= ( 1.0 + 0.35 * pA.r + 0.4 * pB.g + 0.3 * pC.b ) * ( 1.0 + vec3( 0.05, 0.0, -0.07 ) * ( 2.0 * pA.g + pB.b ) ); }`); };
      m.customProgramCacheKey = () => 'cuPot' + (nz ? 'n' : ''); return m; };
    const mat = (asph, fade) => { const key = (asph ? 'a' : 'g') + (fade ? 'f' : 'o');
      if (mats[key]) return mats[key];
      const m = mats[key] = new THREE.MeshLambertMaterial(Object.assign({ map: asph ? asphT : grit, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }, fade ? { transparent: true, depthWrite: false } : {}));
      return asph ? m : teptano(m); };
    CO.gritT = grit;
    for (const t of tiles.values()) {
      if (t.g.empty) continue;
      const m = new THREE.Mesh(t.g.geometry(), mat(t.asph, t.fade));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'roadside-ways'; if (t.fade) m.renderOrder = 1;
      ctx.root.add(m); st.meshes++;
    }
  }
  API.sync.push(() => { CO.tla = CO.gritT = null; });   // (from lay: the last build's holds that whole world)

  // the hedges: a tube of the cross-section every 1.5 m (wider at the corners), its foot in the ground (in the ditch over the verge);
  // left out where it would stand inside the barrier line, in a building or on a car park, closed with a lid where it stops
  function hedges(ctx, st, U) {
    const K = hk(), PR = K.P, np = PR.length, E = World.ext.cuscoEvkalipt, LL = E && E.grm ? new API.Chunks(128, true) : null, RL = rng(3391), jedro = LL ? 0.5 : 1, VIS = LL && !E.nizka(), NL = VIS ? 14 : 7, GR = VIS ? [-0.34, 0, 0.34] : [-0.25, 0.25];
    for (let h = 0; h < HEDGES.length; h++) {
      const Q = resample(HEDGES[h], 1.5), n = Q.length / 2, F = frame(Q), R = [];
      for (let k = 0; k < n; k++) {
        const x = Q[2 * k], z = Q[2 * k + 1], dd = U.dd(x, z);
        if (!hedgeOut(x, z, K) || U.inBld(x, z, K.W / 2 + 0.2) || U.inPad(x, z, K.W / 2 + 0.2)) { R.push(null); st.hedgeDropped++; continue; }
        const f = F[k], gc = vrGround(x, z), Hk = K.H * jedro * (1 + K.j * (patch(x * 0.9 + 40, z * 0.9) - 0.5) * 2 + 0.3 * (patch(x * 2.6 + 11, z * 2.6) - 0.5)), Wk = K.W / 2 * jedro * (1 + K.j * (patch(x * 0.7, z * 0.7 + 90) - 0.5) * 2 + 0.36 * (patch(x * 2.1 + 63, z * 2.1) - 0.5)) * f.mi;
        const ring = [], cols = [], tn = 0.9 + 0.2 * patch(x * 0.5 + 200, z * 0.5);
        for (let j = 0; j < np; j++) {
          const px = PR[j][0], py = PR[j][1], jj = 1 + K.j * 0.6 * (hash(h * 7919 + k, j) - 0.5), o = px * Wk * jj, vx = x + f.nx * o, vz = z + f.nz * o;
          ring.push([vx, (1 - py) * U.base(vx, vz) + py * (gc + Hk * jj + (K.top || 0) * (hash(h * 15485863 + k, j + 53) - 0.5) * (py > 0.8 ? 2 : 0)), vz]);
          const v = tn * (0.96 + 0.08 * hash(h * 104729 + k, j + 31));
          cols.push([(HB[0] + (HT[0] - HB[0]) * py) * v, (HB[1] + (HT[1] - HB[1]) * py) * v, (HB[2] + (HT[2] - HB[2]) * py) * v]);
        }
        R.push({ x, z, gc, Hk, ring, cols }); st.hedgeRings++;
        if (U.CR && k % 2 === 0 && dd < 60) U.CR.avoid(x, z, K.W / 2 + 0.6);
      }
      // where it stops it is lower and thinner, and a last clump of leaves closes it: no cut end
      if (LL) for (let k = 0; k < n; k++) { const A = R[k], pv = k > 0 && R[k - 1], nx = k < n - 1 && R[k + 1]; if (!A || !pv === !nx) continue;
        for (const p of A.ring) { const y0 = Math.min(p[1], A.gc); p[0] = lerp(A.x, p[0], 0.6); p[2] = lerp(A.z, p[2], 0.6); p[1] = lerp(y0, p[1], 0.66); } A.Hk *= 0.66;
        const nb = pv || nx, l = Math.hypot(nb.x - A.x, nb.z - A.z) || 1, x = A.x - (nb.x - A.x) / l * 0.1, z = A.z - (nb.z - A.z) / l * 0.1, r = K.W * 0.62, RK = rng(h * 977 + k); E.grm(LL.get(x, z), x, A.gc, z, r, K.H * 0.8 / r, HL, RK, NL); }
      for (let k = 1; k < n; k++) {
        const A = R[k - 1], B = R[k]; if (!A || !B) continue;
        const g = ctx.scen.get((A.x + B.x) / 2, (A.z + B.z) / 2), inside = [(A.x + B.x) / 2, (A.gc + B.gc) / 2 + 0.45 * (A.Hk + B.Hk) / 2, (A.z + B.z) / 2];
        for (let j = 0; j + 1 < np; j++) g.quadO(A.ring[j], B.ring[j], B.ring[j + 1], A.ring[j + 1], A.cols[j], inside, null, [A.cols[j], B.cols[j], B.cols[j + 1], A.cols[j + 1]]);
        if (LL) for (const q of GR) {   // the shrubs of a length, grown into each other: each its own height, width, tone and place across; their leaves reach the grass
          const m = 0.5 + q + (RL() - 0.5) * 0.24, x = lerp(A.x, B.x, m) + (RL() - 0.5) * 0.3, z = lerp(A.z, B.z, m) + (RL() - 0.5) * 0.3, hv = (A.Hk + B.Hk) / 2 / (K.H * jedro), hh = hash(h * 7001 + k, 4 + Math.sign(q)), v = (0.84 + 0.32 * patch(x * 0.35 + 70, z * 0.35)) * (0.84 + 0.32 * RL());
          const r = K.W * (0.58 + RL() * 0.26) * (0.8 + 0.3 * hv), hg = K.H * hv * (0.84 + 0.28 * RL()) * (hh < 0.12 ? 0.74 : hh > 0.86 ? 1.14 : 1), su = 0.95 + 0.12 * hh;   // (here and there a lower one, or one that was not cut)
          E.grm(LL.get(x, z), x, Math.min(vrGround(x, z), lerp(A.gc, B.gc, m)), z, r, hg / r, [HL[0] * v * su, HL[1] * v, HL[2] * v], RL, NL); }
        st.hedgeM += Math.hypot(B.x - A.x, B.z - A.z);
      }
      for (let k = 0; k < n; k++) {   // the lids
        const A = R[k]; if (!A) continue;
        const pv = k > 0 && R[k - 1], nx = k < n - 1 && R[k + 1]; if (!pv === !nx) continue;
        const nb = pv || nx, dx = nb.x - A.x, dz = nb.z - A.z, l = Math.hypot(dx, dz) || 1, g = ctx.scen.get(A.x, A.z);
        const inside = [A.x + dx / l * 0.5, A.gc + A.Hk * 0.45, A.z + dz / l * 0.5], ctr = [A.x, A.gc + A.Hk * 0.4, A.z], cc = A.cols[np >> 1];
        for (let j = 0; j < np; j++) { const j1 = (j + 1) % np; g.triO(ctr, A.ring[j], A.ring[j1], cc, inside, A.cols[j], A.cols[j1]); }
      }
    }
    if (LL) { const mat = E.listje(), d = VIS && E.listjeS(); LL.addTo(ctx.root, mat, VIS, true); if (d) ctx.root.traverse(m => { if (m.material === mat) m.customDepthMaterial = d; }); }   // (the leaves' own ragged shadow on HIGH; on NIZKA only the body's)
  }

  // the ruins: the fortress wall's stones in courses (0.9 m through, 0.5-1 m long, 0.3-0.5 m high), as many courses as a slow noise along
  // the wall says (none: a gap), up to 1.2 m; the stones' colours as the walls' in js/world-cusco.js (from a hash, not the world's rng)
  function ruins(ctx, st, U) {
    for (let r = 0; r < RUINS.length; r++) {
      const L = RUINS[r];
      for (let q = 0; q + 3 < L.length; q += 2) {
        const ax = L[q], az = L[q + 1], bx = L[q + 2], bz = L[q + 3], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, rot = Math.atan2(uz, ux);
        for (let t = 0, k = 0; t < len - 0.25; k++) {
          const id = r * 1000 + q * 50 + k, sl = Math.min(len - t, 0.5 + 0.5 * hash(id, 1)), cx = ax + ux * (t + sl / 2), cz = az + uz * (t + sl / 2);
          t += sl;
          if (U.dd(cx, cz) < 0.8) continue;
          const nc = Math.floor(0.3 + 3 * patch(cx * 0.8 + 300, cz * 0.8));
          let y = Infinity;
          for (const a of [-0.5, 0.5]) for (const b of [-0.45, 0.45]) y = Math.min(y, U.base(cx + ux * a * sl - uz * b, cz + uz * a * sl + ux * b) + 0.07);
          const y0 = y, g = ctx.scen.get(cx, cz);
          for (let c = 0; c < nc; c++) {
            const sh = 0.3 + 0.2 * hash(id, c + 7); if (y + sh - y0 > 1.2 + 0.15) break;
            const tt = 0.56 + hash(id, c + 13) * 0.16, w = (hash(id, c + 17) - 0.5) * 0.05, qq = hash(id, c + 19) < 0.12 ? -0.08 : 0;
            const col = [tt + 0.03 + w + qq, tt + 0.01 + qq, tt - 0.04 - w * 0.5 + qq], top = [col[0] * 1.06, col[1] * 1.06, col[2] * 1.06];
            const off = (hash(id, c + 23) - 0.5) * 0.08, dep = 0.9 - c * 0.08 - 0.06 * hash(id, c + 29);
            box(g, cx - uz * off, y, cz + ux * off, sl - 0.04 - 0.05 * hash(id, c + 31), sh, dep, rot + (hash(id, c + 37) - 0.5) * 0.06, col, top, c > 0);
            y += sh; st.stones++;
          }
        }
      }
    }
  }

  // ---- the hook: World.ext.cusco runs as before, with gore.build handed this file's keepOut and extra after its own ----
  const ext = World.ext, baseExt = ext.cusco;
  ext.cusco = function (scene, tex, opts) {
    const gore = World.gore, build = gore.build;
    CO.skale.length = CO.balvani.length = 0;
    gore.build = function (sc, tx, op, S) {
      gore.build = build; let root = null;
      const S2 = Object.assign({}, S, {
        rockOff,
        keepOut: (push) => { if (typeof S.keepOut === 'function') S.keepOut(push); keepOut(push); },
        extra: (ctx) => { root = ctx.root; const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx, tx); return r; },
      });
      const out = build.call(this, sc, tx, op, S2);
      // the boards share one picture, clear round the curve signs: cut there, or each yellow diamond stands on a black square
      if (root) root.traverse((o) => { const m = o.isMesh && o.material, i = m && m.map && m.map.isCanvasTexture && m.map.image; if (i && i.width === 1024 && i.height === 1024 && !m.alphaTest && !m.transparent) { m.alphaTest = 0.5; m.needsUpdate = true; } });
      return out;
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
