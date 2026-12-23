// WORLD — realizem 15: Hiva, Uzbekistan (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps within 60 m of the road and the track's own world (js/world-hiva.js) does not draw yet.
// Hooked by a few calls in the track's own builder (js/world-hiva.js; this file loads right after it and is called while the world is built):
// World.api.hvSurf (the road's surface along the lap), hvPad (the ground under the pond), hvBush (the bushes of the scrub), hvFree (no trees on the water, the parking and the small things), hvHouse (the building by
// the pond) and hvDraw (all the rest).
// Drawn: the pond (way 699881027: level water, the ground under it and round it shaped to that level), the building on its western shore
// by its own outline instead of the world's box over the water (way 785693077), the ground of the park (785714852) with the dry fountain
// (785693079), of the asphalt parking (785714853), of the seven gardens (380415572, 380415576, 380415577, 380415578, 380415580, 380415582,
// 380415583), of the three grass areas (785714839, 785714840, 1038066627) and of the paved square (380277865), the walls (380415570,
// 1039133969, 1039133970, 1039133976, 1039133980, 1039133981, 1092293978) and the fences (1039133971, 1039133972, 1039133982) as far as
// 60 m from the road, the five shelters (nodes 11945330687, 11945330721, 11945330737, 11945330761, 11945330762) and the three benches
// (nodes 14173575859, 14173618375, 14173639892). Since 21. 12. also: the road paved over the square before the western gate
// (380277865) and unpaved where OSM says so (790667343), the footways, the scrub at the foot of the city wall, the overhead line of the
// trolleybus with its branch at the bus terminal, the three bus stops, the playground and the memorial (their ids: at the data below).
// Not drawn again (the Hiva world has them): the houses, the city walls with their towers and gates, the minarets, the retaining wall
// (380415568), the piece of the wall 1039133981 by the road, the trees and the bushes, the crossings; the side roads are Realizem E (#793).
// Not drawn at all, said in the pull request: the venues (the legal rule), the steps, the reservoir (1075109641, 58.6 m
// away behind a building), the cemeteries, the gate leaves, the block (n7391725369) and the bumps on the road (the physics stays as it is).
// Assumed and said so in the pull request: the level of the water and its colour, the greener ground of the park, the gardens and the
// grass, the tones of the asphalt and of the paving, the height of the walls (as the world's mud-brick wall), the form of the fences, of
// the shelters and of the benches, the width of the footways, how dense the scrub is, the poles of the overhead line (OSM maps the line, not
// its poles: every 34 m, on both sides, behind the barriers), its height, the looks of the playground and of the memorial (a figure without a face).
// Drawn into the scenery chunks (scen.get): one new draw call (the water), else only vertices.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, { GB, NRC, box, crH, cyl, clamp, inPoly, nrDist, nrGH, nrGround, nrNear, polyDist, rng, valueNoise2, vary, waterMat } = A;
  let T; A.sync.push(() => { ({ T } = A); });
  const pts = (f) => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };

  /* ---- the outlines and the points of OSM (metres from the start line, x east, z south, in the frame of tools/hiva: the ellipsoid's metres per degree
     of tools/hiva/obzidje.py, less the start line's point; the closed ones without the last point again) ---- */
  const POND = pts([320.3, -565.7, 341.8, -568, 358.4, -569.6, 362.7, -570.1, 364.8, -569.5, 365.6, -567.8, 366.6, -562.2, 368.5, -546.8, 369.8, -537.6, 370.5, -529.7, 370.4, -526.5, 369.2, -524.9, 366.8, -524.5, 361.4, -524, 338.8, -522.2, 319.5, -520.8, 313.9, -520.3, 312.5, -520.6, 311.6, -521.9, 311.1, -525.1, 311.2, -527, 311.9, -528.4, 313.2, -528.9, 317.3, -529.5, 320.7, -530.2, 323.6, -532.8, 325.6, -536, 326, -540.4, 325.3, -544.6, 322.9, -547.7, 319.8, -550.5, 315.3, -552.2, 312.3, -553.4, 310.9, -555.1, 310, -558.1, 309.8, -562.2, 310.2, -563.9, 311.8, -564.8, 314.2, -565.2]);
  const HOUSE = pts([307.7, -565.5, 339.2, -569.4, 338.3, -577.1, 306.6, -574, 307.3, -567.2, 304.1, -566.5, 301.9, -583.3, 260.8, -568.6, 258.2, -532.2, 308.2, -530.4, 313.7, -530.1, 320.2, -531.6, 322.9, -536.5, 323.3, -541.1, 322.2, -546.3, 317.8, -549.6, 312.4, -550.2, 308.9, -550.6]);
  const HOUSE2 = pts([489.7, 24, 482.6, 39.4, 478.2, 41.1, 454.3, 29.1, 439.3, 24.4, 443.4, 5.7, 444.9, 6.1, 462.8, 10.2, 467.2, 11.3, 469.5, 6.1, 480.5, 12.5, 492, 19]);   // (way 555904126, by the road: its bounding box would stand on the asphalt; so would ~1 m of its corner at 481.1, 42.6, cut back ~3.5 m along both walls: 1.4 m off the asphalt)
  const FOUNTAIN = pts([197.1, -516.7, 197.2, -514, 195.3, -511.6, 198.1, -509.4, 198, -506.9, 200.3, -506.8, 201.9, -505, 204, -506.9, 207.1, -506.9, 207.1, -510, 209.4, -511.6, 207.1, -513.3, 207.2, -516.4, 204.1, -516.5, 202.6, -518.9, 201, -516.8]);
  const PARK = pts([103, -497.7, 102.4, -493.7, 200.1, -491.3, 209.4, -493.2, 220.4, -498.9, 230.2, -507.1, 233.6, -510.4, 259.6, -508.9, 261.1, -527.8, 236.3, -530.3, 238.4, -559.1]);
  const PARKING = pts([76.8, -188.8, 100.8, -178.8, 102.2, -186.6, 104.7, -194, 110.2, -198.7, 113.5, -200.2, 115.2, -209, 111, -211.5, 109.4, -222, 102, -225.4, 94.5, -228.8, 81.7, -200]);
  const GARDENS = [
    [37.6, -166.4, 31, -148.8, 41.8, -144.1, 44.1, -148.7, 49.7, -161.9],
    [16, -167.4, 12.1, -156.9, 27.6, -150.2, 34, -167.8, 25.2, -171.1, 21.1, -167.9],
    [-1.3, -181.1, -7.5, -165.4, 8.3, -158.6, 12.3, -169, 8.8, -172.7, 7.4, -177.8],
    [54.9, -196.1, 45.5, -187.2, 39.9, -172.5, 52.2, -167.9, 59.2, -184.6, 62.8, -193.1],
    [25.8, -193.9, 22.7, -185.7, 26.2, -182.5, 27.2, -177.2, 36.2, -173.8, 41.6, -188.6],
    [6.2, -200.4, 0.9, -186.9, 9.6, -183.7, 14.1, -186.4, 19.1, -187, 22.2, -195.1],
    [3.2, -201.5, -5.4, -204.3, -13.7, -192.3, -2.4, -188.1]].map(pts);
  const GRASS = [
    [374, -547.7, 376.9, -512, 412.6, -514.7, 404.2, -539.9, 396.6, -542.5, 391.3, -546.4, 387.1, -548.6],
    [419.2, -552.8, 416.8, -546.8, 413.7, -543.5, 423.6, -515.8, 429.4, -516.2, 443.2, -555.5],
    [848.8, 38.4, 849.1, 44.4, 973.1, 38.6, 972.9, 32.6]].map(pts);
  const PAVING = pts([30, -73.2, 37.5, -70.4, 43.2, -68.3, 53.2, -95.5, 56.8, -94.2, 64.2, -115.7, 60.9, -116.9, 68.5, -137.6, 77.1, -134.7, 78.9, -139, 76.4, -138.8, 74.3, -139.3, 73.1, -141.2, 74.8, -146.2, 78.2, -147, 78.6, -147.8, 80, -150.7, 79, -151.7, 78, -153.6, 79, -155.5, 80.4, -156.2, 83.2, -156.7, 84.3, -155.6, 84.4, -154.7, 92.3, -152, 95.2, -155.8, 98.6, -158.6, 106.5, -175.2, 62.8, -193.1, 59.2, -184.6, 52.2, -167.9, 51, -164.9, 49.7, -161.9, 44.1, -148.7, 41.8, -144.1, 53.9, -136.8, 30.4, -74.3]);
  const WALLS = [   // (1092293978 is a closed line; of 1039133981 only the piece the world does not draw)
    [139.1, -213.6, 178.3, -193.5],
    [74.8, 443.6, 122.7, 301.1],
    [198.1, 510.3, 209.2, 495.2, 236.5, 419.8, 263.1, 345.5],
    [-149.8, 233.7, -177, 225.6, -199.7, 284.4, -102.6, 322.5, -99, 310.8, -96.2, 301.5, -82.3, 256, -91.4, 252.9],
    [-99, 310.8, -42.9, 332.3, -27.2, 275.3],
    [647.5, -358.7, 579.5, -175.1, 581.9, -169.7, 579.5, -161.2, 674.4, -116.8, 696.1, -146, 808.4, -81.6, 826, -132.8, 768.2, -227.9, 757.4, -211.7, 748.8, -217.8, 727.1, -182.9, 670.3, -222.2, 729.5, -313, 647.5, -358.7],
    [-82.3, 256, -76.5, 254.8]];
  const FENCES = [   // (1039133982 with a 3 m gap at its gate, node 9569246625)
    [122.7, 301.1, 183.4, 321.3],
    [263.1, 345.5, 237, 336.7],
    [-70.7, 236.1, -58.6, 239.8],
    [-55.8, 240.6, -20.7, 251.3, -27.2, 275.3]];
  const SHELTERS = [[202, 278.6], [125.4, 253.1], [53.6, 229.1], [-37, 181.6], [-7.2, 85.8]];
  const BENCHES = [[73.8, -70], [83.8, -93.9], [86, -106.2]];
  const WIN = [[0.3, 0.28, 0.26], [0.36, 0.32, 0.28], [0.28, 0.36, 0.4]];   // (the windows of the world's houses)
  // the surface along the road (metres from the first station of the track, T.ds, where the ends of the ways lie beside it): 1 paving stones, 2 unpaved (way 790667343); elsewhere asphalt
  const SURF = [[68, 218, 1], [392, 541, 2]];
  A.hvSurf = (s) => { for (const [a, b, k] of SURF) if (s >= a && s < b) return k; return 0; };
  // the footways and the paths as far as 60 m from the road, as lines: 0 surface=paving_stones, 1 no surface tag, 2 surface=ground
  const WAYS = [[
    [150.8, -490.3, 190.1, -489.1, 201.6, -488.8, 210.3, -491, 219.3, -496.4, 224.4, -500.1, 228, -502.7, 232, -505.1, 239.7, -508.3, 266.6, -506.3, 300.1, -503.8, 326.1, -501.8, 375, -507.2, 417, -511.8, 423.1, -512.5, 426.6, -512.8, 432.1, -510.7],   // way 1039501183
    [369.8, -552.3, 370.2, -548.7, 373.4, -520.4, 375, -507.2],   // way 785714842
    [406, -543.3, 417, -511.8],   // way 785714845
    [411.7, -545.5, 423.1, -512.5],   // way 785714846
    [588.3, -106.5, 583, -116.4, 565.5, -131.8, 553.5, -157.2],   // way 1427946396
  ], [
    [90.6, -273, 84.3, -264.8, 69.6, -236.6, 56, -216.8, 4.8, -240],   // way 790667339
    [145.3, -471.5, 178.1, -469.5, 183.8, -466.4, 152.9, -406, 139.3, -377.7, 120.1, -337.8, 105.8, -308.1, 101.7, -298, 93.7, -278.2, 90.6, -273],   // way 790667339
    [459.4, -552.9, 451.3, -529.3, 443.5, -505.1, 579.5, -424.8],   // way 785886124
    [764, -342.2, 801, -307.8, 804.3, -283.6, 807, -253.9],   // way 1092293988
    [837, -164.1, 873.2, -122.4, 881.4, -106.7, 883.2, -101.1, 881.5, -90.9],   // way 1092293995
    [423.1, -512.5, 425.5, -496.1, 428, -485.7, 444.7, -478.5, 460.2, -457.2, 485.4, -437.3, 552.9, -402.9, 586.3, -390.4, 613.5, -382.8, 627.8, -386.2],   // way 1187396110
    [51, -164.9, 37.1, -170.9, 17.3, -177.9, -2.5, -185],   // way 785632419
    [17.3, -177.9, 5.8, -148.4],   // way 785632420
    [-2.5, -185, 4.7, -201.8],   // way 785632422
    [17.3, -177.9, 23.8, -195.4],   // way 785632423
    [43.3, -187.9, 37.1, -170.9, 25.7, -139.8],   // way 785632424
    [446.9, -558.9, 432.1, -510.7],   // way 785632409
    [416.1, -555.8, 446.9, -558.9],   // way 785714844
    [116.9, -387.7, 139.3, -377.7],   // way 1426824512
    [76.3, -307.6, 101.7, -298],   // way 1426824513
    [93.7, -347.4, 120.1, -337.8],   // way 1426824514
    [36.8, -248.9, 44.5, -267],   // way 1426824515
    [56, -216.8, 55.1, -207.5, 59.2, -184.6, 67.9, -154.4],   // way 1426824516
    [69.6, -236.6, 36.8, -248.9, 20.3, -256],   // way 1426824517
    [619.5, -55.2, 623.9, -63.7, 627.7, -74],   // way 1427946394
    [588.1, 36.8, 583.5, 48.7, 577.8, 64.3],   // way 1427946395
    [583.5, 48.7, 532, 30.7],   // way 1427946397
    [740, 29.4, 742.7, 22, 772.9, -23.1],   // way 1427946398
    [791.2, 25.4, 820.8, 38.8],   // way 1427946399
    [830.4, 16, 812.3, 19.1, 796.1, 14.4, 791.2, 25.4, 783.3, 38.5],   // way 1427946400
    [582.8, -35.5, 590.1, -60, 571.3, -68.7],   // way 1427946404
    [814.5, 46.7, 820.8, 38.8, 830.4, 16, 831.8, 7.5, 824.2, -4.5],   // way 1427946405
    [580.6, -92.8, 627.7, -74, 649.5, -65.2, 672.1, -17.3, 678.9, -4.6, 726, 10.3, 729.5, 18.7, 742.7, 22, 783.3, 38.5, 810, 49],   // way 1092293980
    [576.2, -81.4, 623.9, -63.7, 638, -57.7, 661.9, -12.2, 678.9, -4.6, 677.6, -0.1],   // way 1092293981
    [577.3, -16.3, 563.5, 30.4, 588.1, 36.8, 593, 37.6],   // way 1092293979
    [583.5, 48.7, 591.7, 50.2],   // way 1038066992
    [414.3, -548.4, 415.8, -551.9, 416.1, -555.8],   // way 1038066658
    [392.6, -555.7, 392.8, -554.1, 393, -551.9, 394.5, -548.3, 397.2, -545.5, 400.6, -543.7, 404.4, -543, 406, -543.3, 408.3, -543.7, 411.7, -545.5, 412.4, -546.3, 414.3, -548.4],   // way 1038066658
    [226.9, -552.9, 224.4, -500.1],   // way 1513115380
    [75, -19, 81.9, -42.2],   // way 1039534978
    [96.5, -122.7, 70.7, -56.7],   // way 1431435965
  ], [
    [627.8, -386.2, 641.5, -382.6, 669.2, -376, 685.6, -369.1],   // way 1092293997
    [685.6, -369.1, 711.6, -356.3, 730.8, -346.8, 767.1, -307.4, 782.4, -279.5, 784.8, -267.2],   // way 1092293989
    [784.8, -267.2, 786.9, -262.1, 804.8, -219.9, 822.6, -190.8, 837, -164.1],   // way 1092293996
    [523.8, 102.5, 523, 98, 531.1, 72.3, 515.7, 64.5, 523.4, 39.9],   // way 1494642100
  ]];
  const WAY_COL = [[0.76, 0.73, 0.68], [0.68, 0.65, 0.6], [0.7, 0.61, 0.47]], WAY_W = [2.2, 2, 1.4];
  // the scrub at the foot of the city wall (natural=scrub: 1038066655, 1038066656, 1038066657, 1038066659)
  const SCRUB = [
    [30.6, -58.6, -35.8, 148.5, -31.4, 150.1, -29, 146.6, -17, 150.4, -23.3, 171.5, -36.9, 166.9, -40.1, 167.7, -47.2, 192.1, -38.5, 197.5, -15.1, 208.1, 278.9, 308.8, 282, 298.4, -7, 207.4, -11, 204.5, -13.1, 200.3, 0.9, 104.8, 23.9, -1.5, 37, -55.9],
    [464.1, -473.7, 462.8, -470.5, 609.3, -386.9, 614.4, -386.3, 613.4, -389, 512.3, -446.7],
    [348, -483.2, 354.2, -480.3, 361, -479.8, 399.1, -482.6, 403.9, -486.1],
    [92.6, -231.3, 96.4, -229.4, 204.3, -459.8, 203.3, -462.8, 201, -462.8]].map(pts);
  // the overhead line of the trolleybus (trolley_wire=yes): over the road (ways 184642783, 184642770) and the branch (185255185)
  const WIRE = [541, 1090], BRANCH = [431.8, -497.2, 436.7, -508.4, 462.1, -584];
  const STOPS = [[379.5, -491.2], [402.6, -481.7], [657.4, -373.9]];   // (nodes 9560512776, 1286108982, 5351294025: no shelter)
  const PLAY = [-30.5, 160.4], MEMORIAL = [221.2, -531.7];   // (nodes 11945330690, 9569246471)
  const LIFT = 0.04;   // (the patches over the ground: under the verges, +0.06, and under the side roads of Realizem E, +0.07)

  /* ---- polygons: triangles, clipping, the pieces lying in one triangle of the terrain mesh each ---- */
  const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(a) / 2; };
  const tris = (con, holes) => {
    const all = con.concat(...(holes || [])), V = (p) => new THREE.Vector2(p[0], p[1]);
    return THREE.ShapeUtils.triangulateShape(con.map(V), (holes || []).map(h => h.map(V))).map(([a, b, c]) => [all[a], all[b], all[c]]);
  };
  const cut = (poly, a, b, c) => {   // the part of a convex polygon where a·x + b·z + c ≥ 0
    const o = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], dp = a * p[0] + b * p[1] + c, dq = a * q[0] + b * q[1] + c;
      if (dp >= 0) o.push(p);
      if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    return o;
  };
  const pieces = (G, tri, fn) => {   // fn(piece, i, j, half): the terrain cell (i, j) and which of its two triangles (as nrGround)
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of tri) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    const i0 = Math.floor((x0 - G.x0) / NRC), i1 = Math.floor((x1 - G.x0) / NRC), j0 = Math.floor((z0 - G.z0) / NRC), j1 = Math.floor((z1 - G.z0) / NRC);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const xa = G.x0 + i * NRC, za = G.z0 + j * NRC, p = cut(cut(cut(cut(tri, 1, 0, -xa), -1, 0, xa + NRC), 0, 1, -za), 0, -1, za + NRC); if (p.length < 3) continue;
      const a = cut(p, -1, -1, xa + za + NRC), b = cut(p, 1, 1, -(xa + za + NRC));
      if (a.length >= 3) fn(a, i, j, 0);
      if (b.length >= 3) fn(b, i, j, 1);
    }
  };
  const off = (x, z) => { const n = nrNear(x, z); return (n.i < 0 ? 999 : n.dd) - 3.3; };   // (≥ 0: off the road, its barriers and its verges)
  const cutOff = (poly) => {   // the part of a small polygon off the road
    const f = poly.map(p => off(p[0], p[1])); if (f.every(v => v >= 0)) return poly; if (f.every(v => v < 0)) return [];
    const o = [];
    for (let i = 0; i < poly.length; i++) {
      const k = (i + 1) % poly.length, p = poly[i], q = poly[k];
      if (f[i] >= 0) o.push(p);
      if ((f[i] >= 0) !== (f[k] >= 0)) {
        let a = p, b = q; const fa = f[i] >= 0;
        for (let s = 0; s < 8; s++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((off(m[0], m[1]) >= 0) === fa) a = m; else b = m; }
        o.push(fa ? a : b);
      }
    }
    return o;
  };

  /* ---- the pond: level water under the lowest ground beside it; the grid of the terrain shaped to it (the shore on the outline of OSM) ---- */
  let pond = null;   // (of the build in hand: the level and the triangles of the water)
  A.hvPad = (P) => {
    const G = P.G, p0 = P.pad, tr = tris(POND), ov = new Map(), tg = new Map(), cand = new Set();
    for (const t of tr) pieces(G, t, (p, i, j, h) => { const k = (j * G.nx + i) * 2 + h; ov.set(k, (ov.get(k) || 0) + area(p)); });
    for (const [k2, a] of ov) if (a > 0.5) { const c = k2 >> 1; for (const k of (k2 & 1 ? [c + G.nx + 1, c + G.nx, c + 1] : [c, c + 1, c + G.nx])) cand.add(k); }
    const X = (k) => G.x0 + (k % G.nx) * NRC, Z = (k) => G.z0 + Math.floor(k / G.nx) * NRC;
    let W = 1e9;   // (the lowest ground round the water, the building's side left out: the elevation model is not the ground there)
    for (const c of cand) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const k = c + dj * G.nx + di, x = X(k), z = Z(k); if (inPoly(POND, x, z) || inPoly(HOUSE, x, z) || polyDist(HOUSE, x, z) < 4) continue;
      W = Math.min(W, nrGH(k % G.nx, Math.floor(k / G.nx)));
    }
    W -= 0.15;
    for (const k of cand) {   // in the water down to 0.3 m under it, on the shore up to 0.3 m over it, under the building no lower than the shore
      const x = X(k), z = Z(k), d = Math.min(0.3, 0.1 * polyDist(POND, x, z));
      tg.set(k, inPoly(HOUSE, x, z) ? [1, W + 0.15] : inPoly(POND, x, z) ? [-1, W - d] : [0, W + d]); G.h[k] = NaN;
    }
    pond = { W, tr };
    return (x, z, h) => {
      if (p0) h = p0(x, z, h);
      const t = tg.get(Math.round((z - G.z0) / NRC) * G.nx + Math.round((x - G.x0) / NRC));
      return !t ? h : t[0] > 0 ? Math.max(h, t[1]) : t[0] < 0 ? Math.min(h, t[1]) : t[1];
    };
  };

  /* ---- where the world's trees do not grow: the water, the asphalt of the parking, the fountain, the shelters and the benches ---- */
  A.hvFree = () => {
    const o = [];
    const fill = (poly, r, pad) => {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
      for (let x = x0; x < x1 + 4; x += 4) for (let z = z0; z < z1 + 4; z += 4) if (inPoly(poly, x, z) || polyDist(poly, x, z) < pad) o.push([x, z, r]);
    };
    fill(POND, 3.6, 1.5); fill(PARKING, 3.2, 0); o.push([202, -511.6, 7.5]);
    for (const [x, z] of SHELTERS) o.push([x, z, 2.5]);
    for (const [x, z] of BENCHES) o.push([x, z, 2.5]);
    for (const K of WAYS) for (const f of K) for (let q = 0; q + 3 < f.length; q += 2) {   // (the footways)
      const dx = f[q + 2] - f[q], dz = f[q + 3] - f[q + 1], n = Math.ceil(Math.hypot(dx, dz) / 3);
      for (let k = 0; k < n; k++) o.push([f[q] + dx * k / n, f[q + 1] + dz * k / n, 1.8]);
    }
    for (const [x, z] of STOPS) o.push([x, z, 2]);
    o.push([PLAY[0], PLAY[1], 6], [MEMORIAL[0], MEMORIAL[1], 3.5]);
    return o;
  };

  /* ---- the scrub of OSM: the world's own bushes, thick, in the outlines at the foot of the city wall ---- */
  A.hvBush = (plant, excluded) => {
    for (const p of SCRUB) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
      for (let zz = z0; zz < z1; zz += 2.6) for (let xx = x0; xx < x1; xx += 2.6) {
        const x = xx + (crH(xx, zz, 61) - 0.5) * 2.2, z = zz + (crH(xx, zz, 62) - 0.5) * 2.2; if (crH(xx, zz, 63) > 0.55 || !inPoly(p, x, z)) continue;
        const n = nrNear(x, z); if (n.i < 0 || n.dd < 1.2 || nrDist(x, z) > 60 || excluded(x, z)) continue;
        const h = 0.8 + crH(xx, zz, 64) * 1.1, v = 0.86 + crH(xx, zz, 65) * 0.24; plant(3, x, z, h, h * 1.25, [v * 1.04, v, v * 0.9]);
      }
    }
  };

  /* ---- the building by the pond (way 785693077) and the one by the road (way 555904126) by their outlines; the height, the colours and the windows as the world's house box ---- */
  const OUTLINES = [[299, -557.1, HOUSE], [464.5, 19.7, HOUSE2]], outlineAt = (bx, bz) => { const o = OUTLINES.find(q => Math.abs(bx - q[0]) <= 0.5 && Math.abs(bz - q[1]) <= 0.5); return o ? o[2] : null; };
  A.hvOutline = (bx, bz) => outlineAt(bx, bz) === HOUSE2;   // (the building the world's box left out for the road: built all the same, by its outline; no draw of the world's random numbers for it)
  A.hvHouse = (g, bx, bz, y0, hh, wc, R) => {
    const HOUSE = outlineAt(bx, bz);
    if (!HOUSE) return false;
    if (HOUSE !== HOUSE2) R();   // (the one draw of the world's house box: the colours of the houses after it stay as they were)
    const n = HOUSE.length, win = WIN[Math.floor(A.crH(bx, bz, 13) * WIN.length)], par = wc.map(v => v * 0.93);
    let sa = 0, yb = y0 - 0.5;
    for (let i = 0; i < n; i++) { const p = HOUSE[i], q = HOUSE[(i + 1) % n]; sa += p[0] * q[1] - q[0] * p[1]; yb = Math.min(yb, nrGround(p[0], p[1]) - 0.3, nrGround((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) - 0.3); }
    const lv = [[yb, wc]]; for (let f = 1; f <= Math.round(hh / 3.1); f++) { const a = y0 + f * 3.1 - 1.9; lv.push([a, win], [a + 0.9, wc]); }   // (the rows of windows)
    lv.push([y0 + hh, par], [y0 + hh + 0.5, null]);
    for (let i = 0; i < n; i++) {
      const p = HOUSE[i], q = HOUSE[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = sa > 0 ? 1 : -1, ox = s * (q[1] - p[1]) / l, oz = -s * (q[0] - p[0]) / l;   // (out of the building)
      for (let k = 0; k + 1 < lv.length; k++) {
        const ya = lv[k][0], yc = lv[k + 1][0];
        g.quadO([p[0], ya, p[1]], [q[0], ya, q[1]], [q[0], yc, q[1]], [p[0], yc, p[1]], lv[k][1], [(p[0] + q[0]) / 2 - ox, (ya + yc) / 2, (p[1] + q[1]) / 2 - oz]);
      }
    }
    const top = [0.72, 0.64, 0.52], yt = y0 + hh + 0.5;
    for (const [a, b, c] of tris(HOUSE)) g.triUp([a[0], yt, a[1]], [b[0], yt, b[1]], [c[0], yt, c[1]], [top, top, top]);
    return true;
  };

  /* ---- the rest, into the scenery chunks: the ground patches, the water, the walls, the fences, the shelters, the benches ---- */
  A.hvDraw = (scen, out, tex) => {
    const G = A.NR.G, R = rng(1860), n1 = valueNoise2(1861, 6), n2 = valueNoise2(1862, 21);
    const cov = (x, z) => {   // the trees' crowns over the ground (the grid of the terrain's own shade)
      const C = G.cov; if (!C) return 0;
      const gx = clamp((x - G.x0) / NRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / NRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * G.nx + i;
      return clamp((C[k] * (1 - u) + C[k + 1] * u) * (1 - v) + (C[k + G.nx] * (1 - u) + C[k + G.nx + 1] * u) * v, 0, 1);
    };
    const tone = (c, amt) => (x, z) => { const k = (1 + (n1(x, z) - 0.5) * amt + (n2(x, z) - 0.5) * amt) * (1 - 0.25 * cov(x, z)); return [c[0] * k, c[1] * k, c[2] * k]; };
    const put = (poly, colf, lift) => {   // a small polygon in one triangle of the terrain, laid on it
      if (poly.length < 3) return;
      const v = poly.map(p => [p[0], nrGround(p[0], p[1]) + (lift || LIFT), p[1]]), c = poly.map(p => colf(p[0], p[1])), g = scen.get(poly[0][0], poly[0][1]);
      for (let i = 1; i + 1 < v.length; i++) {
        if (Math.abs((v[i][0] - v[0][0]) * (v[i + 1][2] - v[0][2]) - (v[i + 1][0] - v[0][0]) * (v[i][2] - v[0][2])) < 2e-3) continue;
        g.triUp(v[0], v[i], v[i + 1], [c[0], c[i], c[i + 1]]);
      }
    };
    const patch = (con, holes, col, amt) => {   // an area of OSM as a patch on the terrain: a whole triangle of the mesh where the area covers it
      const B = new Map(), colf = tone(col, amt), H = NRC * NRC / 2;
      for (const t of tris(con, holes)) pieces(G, t, (p, i, j, h) => { const k = (j * G.nx + i) * 2 + h; let b = B.get(k); if (!b) B.set(k, b = { a: 0, p: [], i, j, h }); b.a += area(p); b.p.push(p); });
      for (const b of B.values()) {
        const xa = G.x0 + b.i * NRC, za = G.z0 + b.j * NRC;
        if (b.a > H - 0.01) put(cutOff(b.h ? [[xa + NRC, za + NRC], [xa, za + NRC], [xa + NRC, za]] : [[xa, za], [xa + NRC, za], [xa, za + NRC]]), colf);
        else for (const p of b.p) put(cutOff(p), colf);
      }
    };
    patch(PARKING, null, [0.4, 0.4, 0.41], 0.06);
    for (const p of GARDENS) patch(p, null, [0.4, 0.47, 0.25], 0.16);
    patch(PARK, [FOUNTAIN], [0.43, 0.5, 0.27], 0.14);
    patch(FOUNTAIN, null, [0.76, 0.73, 0.68], 0.05);   // (fountain=dry: flat stone, no water)
    for (const p of GRASS) patch(p, null, [0.46, 0.52, 0.28], 0.14);
    patch(PAVING, null, [0.7, 0.67, 0.62], 0.06);

    if (pond) {   // the water: the game's shared water (waterMat), one mesh
      const gw = new GB(true), wc = [1, 1, 1], W = pond.W, Q = (p) => [p[0], W, p[1]], uv = (p) => [p[0] / 16, -p[1] / 16];
      for (const [a, b, c] of pond.tr) gw.triO(Q(a), Q(b), Q(c), wc, [a[0], W - 5, a[1]], wc, wc, uv(a), uv(b), uv(c));
      const wm = new THREE.Mesh(gw.geometry(), waterMat(tex, { plain: true, color: 0x41554a, len: 0.7, amp: 0.7, refl: 0.45, land: 0.9, shal: 0, lap: 0.4, surf: 0 }));   // (standing water: a murky green, hardly a wave)
      wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); wm.name = 'hiva pond'; out.root.add(wm); out.dyn.water = tex.water;
    }

    // the lines: in pieces, those within 60 m of the road and clear of its barriers
    const line = (f, step, fn) => {
      for (let q = 0; q + 3 < f.length; q += 2) {
        const ax = f[q], az = f[q + 1], dx = f[q + 2] - ax, dz = f[q + 3] - az, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / step));
        for (let k = 0; k < n; k++) fn(ax + dx * k / n, az + dz * k / n, ax + dx * (k + 1) / n, az + dz * (k + 1) / n);
      }
    };
    const clear = (x, z) => { const n = nrNear(x, z); return !(n.i >= 0 && n.dd < 0.8); };
    const near = (ax, az, bx, bz) => nrDist((ax + bx) / 2, (az + bz) / 2) <= 60 && clear(ax, az) && clear(bx, bz) && clear((ax + bx) / 2, (az + bz) / 2);
    for (const f of WALLS) line(f, 6, (ax, az, bx, bz) => {   // the walls, as the world's mud-brick wall
      if (!near(ax, az, bx, bz)) return;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, gm = nrGround(mx, mz), y = Math.min(gm, nrGround(ax, az), nrGround(bx, bz)) - 0.4;
      box(scen.get(mx, mz), mx, y, mz, Math.hypot(bx - ax, bz - az) + 0.2, gm + 1.4 - y, 0.45, Math.atan2(bz - az, bx - ax), vary([0.82, 0.7, 0.54], R, 0.04), [0.86, 0.75, 0.58], true);
    });
    const FC = [0.62, 0.62, 0.6];
    const post = (g, x, z, ang) => box(g, x, nrGround(x, z) - 0.2, z, 0.09, 1.8, 0.09, ang, FC, null, true);
    let ex = NaN, ez = NaN;   // (the end of the piece drawn last: its post stands already)
    for (const f of FENCES) line(f, 6, (ax, az, bx, bz) => {   // the fences: posts every ~3 m and two rails
      if (!near(ax, az, bx, bz)) return;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, g = scen.get(mx, mz), ang = Math.atan2(bz - az, bx - ax), len = Math.hypot(bx - ax, bz - az), y = (nrGround(ax, az) + nrGround(bx, bz)) / 2;
      if (!(Math.abs(ax - ex) < 0.01 && Math.abs(az - ez) < 0.01)) post(g, ax, az, ang);
      post(g, mx, mz, ang); post(g, bx, bz, ang); ex = bx; ez = bz;
      for (const h of [0.5, 1.2]) box(g, mx, y + h, mz, len, 0.07, 0.04, ang, FC, null, true);
    });

    const BL = typeof HV_DATA !== 'undefined' && HV_DATA.bld || [];
    const inHouse = (x, z) => {   // (in one of the world's house boxes)
      for (const [bx, bz, Lb, Wb, ang] of BL) { const dx = x - bx, dz = z - bz, c = Math.cos(ang), s = Math.sin(ang); if (Math.abs(dx * c + dz * s) < Lb / 2 + 0.6 && Math.abs(dz * c - dx * s) < Wb / 2 + 0.6) return true; }
      return false;
    };
    for (const [x, z] of SHELTERS) {   // the shelters: four posts and a flat roof, along the road
      const n = nrNear(x, z), i = n.i; if (i < 0 || n.dd < 1.5 || inHouse(x, z)) continue;
      const ang = Math.atan2(T.tz[i], T.tx[i]), c = Math.cos(ang), s = Math.sin(ang), y = nrGround(x, z), g = scen.get(x, z);
      for (const [lx, lz] of [[-1.5, -1], [1.5, -1], [1.5, 1], [-1.5, 1]]) { const px = x + lx * c - lz * s, pz = z + lx * s + lz * c, yp = nrGround(px, pz) - 0.2; box(g, px, yp, pz, 0.1, y + 2.3 - yp, 0.1, ang, [0.56, 0.56, 0.57], null, true); }
      box(g, x, y + 2.3, z, 3.4, 0.12, 2.4, ang, vary([0.85, 0.83, 0.78], R, 0.04), null);
    }
    for (const [x, z] of BENCHES) {   // the benches: a seat and a back, along the road and facing it
      const n = nrNear(x, z), i = n.i; if (i < 0 || n.dd < 1 || inHouse(x, z)) continue;
      const ang = Math.atan2(T.tz[i], T.tx[i]), c = Math.cos(ang), s = Math.sin(ang), y = nrGround(x, z), g = scen.get(x, z), wood = vary([0.52, 0.38, 0.24], R, 0.06);
      const back = (-s * (x - T.px[i]) + c * (z - T.pz[i])) >= 0 ? 0.2 : -0.2;   // (the side away from the road)
      box(g, x, y + 0.4, z, 1.8, 0.06, 0.45, ang, wood, null, true);
      box(g, x - back * s, y + 0.46, z + back * c, 1.8, 0.4, 0.05, ang, wood, null, true);
      for (const lx of [-0.8, 0.8]) box(g, x + lx * c, y - 0.1, z + lx * s, 0.06, 0.5, 0.4, ang, [0.4, 0.4, 0.42], null, true);
    }

    for (const p of SCRUB) patch(p, null, [0.56, 0.53, 0.35], 0.16);   // (the ground of the scrub)

    // the footways: strips on the ground, a hair over the patches of the park and the gardens
    WAYS.forEach((K, kind) => {
      const colf = tone(WAY_COL[kind], 0.07), hw = WAY_W[kind] / 2;
      for (const f of K) {
        const p = pts(f), n = p.length, e = p.map((q, i) => {   // (the mitred offsets)
          const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
          const U = lu ? [u[0] / lu, u[1] / lu] : [v[0] / lv, v[1] / lv], V = lv ? [v[0] / lv, v[1] / lv] : U; let mx = -(U[1] + V[1]), mz = U[0] + V[0]; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l;
          const m = hw / Math.max(0.5, -mx * U[1] + mz * U[0]); return [[q[0] + mx * m, q[1] + mz * m], [q[0] - mx * m, q[1] - mz * m]];
        });
        for (let i = 0; i + 1 < n; i++) for (const tr of [[e[i][0], e[i][1], e[i + 1][1]], [e[i][0], e[i + 1][1], e[i + 1][0]]])
          pieces(G, tr, (q) => { if (!inHouse(q[0][0], q[0][1]) && !A.hvClash(q[0][0], q[0][1], 0.2)) put(cutOff(q), colf, 0.052); });
      }
    });

    // the overhead line: steel poles behind the barriers on both sides, a span wire between them, a pair of wires for each direction
    const ST = [0.5, 0.52, 0.53], WI = [0.2, 0.2, 0.21], HW = 5.7, HP = 6.6, SP = 34;
    const wire = (a, b, d) => {   // (a thin wire between two points)
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * d, nz = dx / l * d, g = scen.get((a[0] + b[0]) / 2, (a[2] + b[2]) / 2), inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const E = (p, k, h) => [p[0] + nx * k, p[1] + h * d, p[2] + nz * k];
      for (const [k0, h0, k1, h1] of [[-1, -1, 1, -1], [1, -1, 0, 1], [0, 1, -1, -1]]) g.quadO(E(a, k0, h0), E(b, k0, h0), E(b, k1, h1), E(a, k1, h1), WI, inn);
    };
    const pole = (x, z) => { const y = nrGround(x, z); cyl(scen.get(x, z), x, y - 0.3, z, 0.13, HP + 0.3, 6, ST, null, 0.09); return [x, y + HP - 0.25, z]; };
    const free = (x, z) => !inHouse(x, z) && !A.hvClash(x, z, 0.9);
    const N = T.N, ds = T.ds, spans = [];
    for (let s = WIRE[0]; s <= WIRE[1]; s += SP) {   // (a pole that would stand in a side road, the wall or a house moves along the road)
      let i = -1; for (const d of [0, 4, -4, 8, -8, 12, -12]) {
        const k = Math.round((s + d) / ds) % N; if (free(T.px[k] + T.nx[k] * (T.br[k] + 1), T.pz[k] + T.nz[k] * (T.br[k] + 1)) && free(T.px[k] - T.nx[k] * (T.bl[k] + 1), T.pz[k] - T.nz[k] * (T.bl[k] + 1))) { i = k; break; }
      }
      if (i >= 0) spans.push(i);
    }
    out.hvSpans = spans.length;   // (tests/browser/znamenitost-asfalt.test.mjs)
    let pv = null;
    for (const i of spans) {
      const P = (o) => [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o], a = pole(...P(T.br[i] + 1)), b = pole(...P(-T.bl[i] - 1)), y = T.hy[i] + HW, q = T.wAt(i) * 0.5, row = [-q - 0.3, -q + 0.3, q - 0.3, q + 0.3].map(o => { const p = P(o); return [p[0], y, p[1]]; });
      wire(a, [row[3][0], y + 0.12, row[3][2]], 0.012); wire([row[3][0], y + 0.12, row[3][2]], [row[0][0], y + 0.12, row[0][2]], 0.012); wire([row[0][0], y + 0.12, row[0][2]], b, 0.012);
      if (pv) row.forEach((p, k) => {   // (along the road, over its bends)
        const n = Math.max(1, Math.round((i - pv.i) * ds / 9)); let c = pv.row[k];
        for (let m = 1; m <= n; m++) { const j = Math.round(pv.i + (i - pv.i) * m / n), t = m / n, o = [-1, -1, 1, 1][k] * T.wAt(j) * 0.5 + [-0.3, 0.3, -0.3, 0.3][k], e = m === n ? p : [T.px[j] + T.nx[j] * o, T.hy[j] + HW - 0.5 * t * (1 - t), T.pz[j] + T.nz[j] * o]; wire(c, e, 0.018); c = e; }
      });
      pv = { i, row };
    }
    {   // the branch at the bus terminal: one pair of wires on brackets
      const f = BRANCH, l = Math.hypot(f[4] - f[2], f[5] - f[3]), ux = (f[4] - f[2]) / l, uz = (f[5] - f[3]) / l; let c = null;
      for (let d = -8; d <= 62; d += 35) {
        const x = f[2] + ux * d, z = f[3] + uz * d; if (d > 0 && nrDist(x, z) > 62) break;
        const y = nrGround(x, z) + HW, e = [-0.3, 0.3].map(o => [x - uz * o, y, z + ux * o]);
        if (d > 0) { const px = x - uz * 5.5, pz = z + ux * 5.5; if (free(px, pz)) { const t = pole(px, pz); wire(t, [x, y + 0.12, z], 0.03); } }
        if (c) e.forEach((p, k) => wire(c[k], p, 0.018)); c = e;
      }
    }

    for (const [x0, z0] of STOPS) {   // the bus stops: a pole with a blank plate, behind the barrier
      const n = nrNear(x0, z0), i = n.i; if (i < 0 || !World.cesta) continue;
      const sd = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 1.4), x = n.dd < 1.4 ? T.px[i] + T.nx[i] * o : x0, z = n.dd < 1.4 ? T.pz[i] + T.nz[i] * o : z0;
      if (!inHouse(x, z)) World.cesta.postaja(scen.get(x, z), x, nrGround(x, z), z, Math.atan2(-sd * T.nz[i], -sd * T.nx[i]), false);
    }
    {   // the playground: a swing's frame and a slide
      const [x, z] = PLAY, g = scen.get(x, z), y = nrGround(x, z), red = [0.7, 0.3, 0.24], blu = [0.3, 0.46, 0.62];
      if (off(x, z) > 0 && !inHouse(x, z)) {
        for (const a of [-1.6, 1.6]) for (const b of [-0.8, 0.8]) box(g, x + a, y - 0.2, z + b, 0.09, 2.6, 0.09, 0, red, null, true);
        box(g, x, y + 2.35, z, 3.4, 0.09, 0.09, 0, red); for (const a of [-1.6, 1.6]) box(g, x + a, y + 2.3, z, 0.09, 0.09, 1.7, 0, red);
        for (const a of [-0.7, 0.7]) { box(g, x + a, y + 0.5, z, 0.5, 0.05, 0.25, 0, blu); for (const e of [-0.2, 0.2]) box(g, x + a + e, y + 0.5, z, 0.03, 1.9, 0.03, 0, ST, null, true); }
        for (const b of [3, 3.6]) box(g, x - 1, y - 0.2, z + b, 0.09, 1.9, 0.09, 0, blu, null, true);
        for (let k = 0; k < 5; k++) box(g, x - 0.8 + k * 0.5, y + 1.4 - k * 0.3, z + 3.3, 0.55, 0.12, 0.6, 0, [0.8, 0.68, 0.3]);
      }
    }
    {   // the memorial: a stone figure without a face on a stepped base
      const [x, z] = MEMORIAL, g = scen.get(x, z), y = nrGround(x, z), st = [0.66, 0.63, 0.58];
      if (off(x, z) > 0 && !inHouse(x, z)) {
        box(g, x, y - 0.3, z, 4.4, 0.55, 4.4, 0, [0.7, 0.67, 0.62]); box(g, x, y + 0.2, z, 2, 1.1, 2, 0, st);
        cyl(g, x, y + 1.3, z, 0.55, 1.5, 7, st, st, 0.34); cyl(g, x, y + 2.8, z, 0.2, 0.36, 6, st, st, 0.15);
      }
    }
  };
})();
