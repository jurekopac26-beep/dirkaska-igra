// WORLD — realizem 15: Hiva, Uzbekistan (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps within 60 m of the road and the track's own world (js/world-hiva.js) does not draw yet.
// Hooked by a few calls in the track's own builder (js/world-hiva.js; this file loads right after it and is called while the world is built):
// World.api.hvSurf (the road's surface along the lap), hvPad (the ground under the pond), hvBush (the bushes of the scrub), hvFree (no trees on the water, the parking and the small things)
// and hvDraw (all the rest).
// Drawn: the pond (way 699881027: level water, the ground under it and round it shaped to that level), the ground under
// the building on its western shore (way 785693077; the building itself by its outline in js/world-hiva.js, `bo`), the ground of the park (785714852) with the dry fountain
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
// its poles: every 34 m, on both sides, behind the barriers), its height, the looks of the playground and of the memorial's base (its figure is not drawn: docs/realizem.md).
// Drawn into the scenery chunks (scen.get): one new draw call (the water), else only vertices.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, { GB, NRC, box, crH, cyl, clamp, inPoly, lerp, nrDist, nrGH, nrGround, nrNear, polyDist, rng, sstep, valueNoise2, vary, waterMat } = A;
  let T, LOD; A.sync.push(() => { ({ T, LOD } = A); });
  const pts = (f) => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };

  /* ---- the outlines and the points of OSM (metres from the start line, x east, z south; the closed ones without the last point again) ---- */
  const POND = pts([320.3, -565.7, 341.8, -568, 358.4, -569.6, 362.7, -570.1, 364.8, -569.5, 365.6, -567.8, 366.6, -562.2, 368.5, -546.8, 369.8, -537.6, 370.5, -529.7, 370.4, -526.5, 369.2, -524.9, 366.8, -524.5, 361.4, -524, 338.8, -522.2, 319.5, -520.8, 313.9, -520.3, 312.5, -520.6, 311.6, -521.9, 311.1, -525.1, 311.2, -527, 311.9, -528.4, 313.2, -528.9, 317.3, -529.5, 320.7, -530.2, 323.6, -532.8, 325.6, -536, 326, -540.4, 325.3, -544.6, 322.9, -547.7, 319.8, -550.5, 315.3, -552.2, 312.3, -553.4, 310.9, -555.1, 310, -558.1, 309.8, -562.2, 310.2, -563.9, 311.8, -564.8, 314.2, -565.2]);
  const HOUSE = pts([307.7, -565.5, 339.2, -569.4, 338.3, -577.1, 306.6, -574, 307.3, -567.2, 304.1, -566.5, 301.9, -583.3, 260.8, -568.6, 258.2, -532.2, 308.2, -530.4, 313.7, -530.1, 320.2, -531.6, 322.9, -536.5, 323.3, -541.1, 322.2, -546.3, 317.8, -549.6, 312.4, -550.2, 308.9, -550.6]);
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
  // the surface along the road (metres from the first station of the track): 1 paving stones, 2 unpaved (way 790667343); elsewhere asphalt
  const SURF = [[71, 236, 1], [391, 541, 2]];
  A.hvSurf = (s) => { for (const [a, b, k] of SURF) if (s >= a && s < b) return k; return 0; };
  // the footways and the paths as far as 60 m from the road, as lines: 0 surface=paving_stones, 1 no surface tag, 2 surface=ground
  const WAYS = [[
    [150.6, -488.3, 189.9, -487.1, 201.3, -486.8, 210, -489, 219, -494.4, 224.1, -498, 227.7, -500.6, 231.7, -503, 239.4, -506.2, 266.2, -504.2, 299.6, -501.7, 325.6, -499.8, 374.5, -505.1, 416.4, -509.7, 422.5, -510.4, 426, -510.7, 431.5, -508.6],   // way 1039501183
    [369.3, -550, 369.7, -546.4, 372.8, -518.3, 374.5, -505.1],   // way 785714842
    [405.4, -541.1, 416.4, -509.7],   // way 785714845
    [411.1, -543.3, 422.5, -510.4],   // way 785714846
    [587.5, -106.2, 582.1, -116, 564.6, -131.4, 552.7, -156.7],   // way 1427946396
  ], [
    [90.5, -271.9, 84.2, -263.8, 69.6, -235.7, 55.9, -216, 4.8, -239.1],   // way 790667339
    [145.1, -469.6, 177.8, -467.6, 183.5, -464.5, 152.7, -404.4, 139.1, -376.2, 119.9, -336.5, 105.7, -306.9, 101.6, -296.9, 93.6, -277.1, 90.5, -271.9],   // way 790667339
    [458.7, -550.6, 450.6, -527.2, 442.8, -503, 578.6, -423.1],   // way 785886124
    [762.9, -340.9, 799.8, -306.6, 803.1, -282.5, 805.9, -253],   // way 1092293988
    [835.8, -163.5, 871.9, -122, 880.1, -106.4, 881.9, -100.8, 880.2, -90.7],   // way 1092293995
    [422.5, -510.4, 424.9, -494.1, 427.4, -483.7, 444.1, -476.5, 459.6, -455.4, 484.7, -435.6, 552.1, -401.3, 585.5, -388.8, 612.6, -381.3, 626.9, -384.6],   // way 1187396110
    [50.9, -164.4, 37.1, -170.3, 17.3, -177.3, -2.5, -184.3],   // way 785632419
    [17.3, -177.3, 5.8, -147.9],   // way 785632420
    [-2.5, -184.3, 4.7, -201.1],   // way 785632422
    [17.3, -177.3, 23.8, -194.7],   // way 785632423
    [43.2, -187.2, 37.1, -170.3, 25.6, -139.4],   // way 785632424
    [446.3, -556.6, 431.5, -508.6],   // way 785632409
    [415.6, -553.5, 446.3, -556.6],   // way 785714844
    [116.7, -386.1, 139.1, -376.2],   // way 1426824512
    [76.2, -306.4, 101.6, -296.9],   // way 1426824513
    [93.6, -346, 119.9, -336.5],   // way 1426824514
    [36.8, -248, 44.4, -266],   // way 1426824515
    [55.9, -216, 55, -206.8, 59.2, -183.9, 67.9, -153.8],   // way 1426824516
    [69.6, -235.7, 36.8, -248, 20.3, -255],   // way 1426824517
    [618.7, -55.2, 623, -63.6, 626.8, -73.8],   // way 1427946394
    [587.3, 36.5, 582.7, 48.4, 577, 63.9],   // way 1427946395
    [582.7, 48.4, 531.3, 30.4],   // way 1427946397
    [738.9, 29.1, 741.6, 21.8, 771.8, -23.1],   // way 1427946398
    [790, 25.1, 819.6, 38.4],   // way 1427946399
    [829.3, 15.8, 811.1, 18.9, 795, 14.2, 790, 25.1, 782.2, 38.1],   // way 1427946400
    [582, -35.5, 589.3, -59.9, 570.5, -68.6],   // way 1427946404
    [813.3, 46.4, 819.6, 38.4, 829.3, 15.8, 830.6, 7.3, 823, -4.6],   // way 1427946405
    [579.8, -92.5, 626.8, -73.8, 648.5, -65.1, 671.1, -17.3, 677.9, -4.8, 724.9, 10.1, 728.4, 18.4, 741.6, 21.8, 782.2, 38.1, 808.8, 48.6],   // way 1092293980
    [575.4, -81.2, 623, -63.6, 637.1, -57.6, 661, -12.3, 677.9, -4.8, 676.6, -0.2],   // way 1092293981
    [576.5, -16.4, 562.7, 30.2, 587.3, 36.5, 592.1, 37.3],   // way 1092293979
    [582.7, 48.4, 590.9, 49.8],   // way 1038066992
    [413.7, -546.1, 415.3, -549.7, 415.6, -553.5],   // way 1038066658
    [392.1, -553.4, 392.2, -551.8, 392.4, -549.6, 394, -546.1, 396.6, -543.2, 400, -541.4, 403.9, -540.8, 405.4, -541.1, 407.7, -541.5, 411.1, -543.3, 411.8, -544.1, 413.7, -546.1],   // way 1038066658
    [226.6, -550.6, 224.1, -498],   // way 1513115380
    [74.9, -19.1, 81.8, -42.2],   // way 1039534978
    [96.4, -122.3, 70.6, -56.6],   // way 1431435965
  ], [
    [626.9, -384.6, 640.5, -381.1, 668.3, -374.5, 684.6, -367.6],   // way 1092293997
    [684.6, -367.6, 710.6, -354.9, 729.7, -345.4, 766, -306.2, 781.2, -278.4, 783.6, -266.1],   // way 1092293989
    [783.6, -266.1, 785.8, -261.1, 803.7, -219.1, 821.4, -190.1, 835.8, -163.5],   // way 1092293996
    [523, 101.9, 522.2, 97.4, 530.3, 71.8, 515, 64.1, 522.7, 39.6],   // way 1494642100
  ]];
  const WAY_COL = [[0.76, 0.73, 0.68], [0.64, 0.63, 0.59], [0.645, 0.625, 0.57]], WAY_W = [2.2, 2.7, 2.1], WAY_ROB = [1, 0.34, 0.2];   // (WAY_ROB: from what part of the half width the ground comes in)
  const TLAK = [0.86, 0.845, 0.82];   // (the paving's tint on its texture, as the road's own stretch of it)
  // the scrub at the foot of the city wall (natural=scrub: 1038066655, 1038066656, 1038066657, 1038066659)
  const SCRUB = [
    [30.6, -58.5, -35.7, 147.7, -31.4, 149.3, -28.9, 145.8, -17, 149.6, -23.2, 170.6, -36.8, 166, -40.1, 166.8, -47.1, 191.1, -38.5, 196.5, -15.1, 207.1, 278.5, 307.3, 281.6, 296.9, -7, 206.4, -10.9, 203.4, -13.1, 199.2, 0.9, 104.2, 23.9, -1.7, 37, -55.8],
    [463.4, -471.8, 462.2, -468.6, 608.4, -385.4, 613.5, -384.7, 612.5, -387.5, 511.5, -444.9],
    [347.5, -481.2, 353.7, -478.3, 360.5, -477.8, 398.6, -480.6, 403.4, -484.1],
    [92.5, -230.4, 96.3, -228.6, 204, -457.9, 203.1, -460.9, 200.7, -460.9]].map(pts);
  // the overhead line of the trolleybus (trolley_wire=yes): over the road (ways 184642783, 184642770) and the branch (185255185)
  const WIRE = [541, 1089], BRANCH = [431.2, -495.2, 436.1, -506.4, 461.4, -581.6];
  const STOPS = [[379, -489.1], [402.1, -479.7], [656.5, -372.5]];   // (nodes 9560512776, 1286108982, 5351294025: no shelter)
  const PLAY = [-30.5, 159.5], MEMORIAL = [220.9, -529.5];   // (nodes 11945330690, 9569246471)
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
  const offR = (x, z) => { const n = nrNear(x, z); return (n.i < 0 ? 999 : n.dd) - 3.3; }, off = offR;   // (≥ 0: off the road, its barriers and its verges)
  const offW = (x, z) => { const n = nrNear(x, z); return (n.i < 0 ? 999 : n.dd) - 0.5; };   // (a footway runs on over the verge to the barrier's foot)
  const cutOff = (poly, off_) => {   // the part of a small polygon off the road
    const off = off_ || offR, f = poly.map(p => off(p[0], p[1])); if (f.every(v => v >= 0)) return poly; if (f.every(v => v < 0)) return [];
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
  /* hvTrdo: the place on one of OSM's hard areas (the paved square, the parking, the dry fountain), where no grass and no herbs grow (js/world-hiva.js, hivaRob) */
  const TRDO = [PAVING, PARKING, FOUNTAIN];
  A.hvTrdo = (x, z) => TRDO.some(p => inPoly(p, x, z));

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
    // tufts of dry and half-green grass on the lawns, the park and the gardens (sp 6), so they are not one flat green
    for (const [P, gost] of [...GRASS.map(p => [p, 0.3]), [PARK, 0.2], ...GARDENS.map(p => [p, 0.26])]) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
      for (let zz = z0; zz < z1; zz += 2.4) for (let xx = x0; xx < x1; xx += 2.4) {
        const x = xx + (crH(xx, zz, 66) - 0.5) * 2.2, z = zz + (crH(xx, zz, 67) - 0.5) * 2.2; if (crH(xx, zz, 68) > gost || nrDist(x, z) > 34 || !inPoly(P, x, z) || A.hvTrdo(x, z)) continue;
        const n = nrNear(x, z); if (n.i >= 0 && n.dd < 1.2 || excluded(x, z)) continue;
        const h = crH(xx, zz, 69), v = 0.88 + 0.22 * crH(xx, zz, 70); plant(6, x, z, 0.26 + h * 0.26, 0.8 + h * 0.8, [v * 0.98, v * 1.04, v * 0.78]);
      }
    }
  };

  /* ---- the rest, into the scenery chunks: the ground patches, the water, the walls, the fences, the shelters, the benches ---- */
  A.hvDraw = (scen, out, tex, gnd) => {   // (gnd: { ch, pav, mean }, chunks with the ground's texture, with the paving's, and the mean of the ground's)
    const G = A.NR.G, R = rng(1860), n1 = valueNoise2(1861, 6), n2 = valueNoise2(1862, 21);
    const cov = (x, z) => {   // the trees' crowns over the ground (the grid of the terrain's own shade)
      const C = G.cov; if (!C) return 0;
      const gx = clamp((x - G.x0) / NRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / NRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * G.nx + i;
      return clamp((C[k] * (1 - u) + C[k + 1] * u) * (1 - v) + (C[k + G.nx] * (1 - u) + C[k + G.nx + 1] * u) * v, 0, 1);
    };
    const tone = (c, amt) => (x, z) => { const k = (1 + (n1(x, z) - 0.5) * amt + (n2(x, z) - 0.5) * amt) * (1 - 0.25 * cov(x, z)); return [c[0] * k, c[1] * k, c[2] * k]; };
    const nml = (p) => { const a = nrGround(p[0] - 4, p[2]) - nrGround(p[0] + 4, p[2]), b = nrGround(p[0], p[2] - 4) - nrGround(p[0], p[2] + 4), l = Math.hypot(a, 8, b); return [a / l, 8 / l, b / l]; };   // (the ground's slope, not the small triangles': the footways lit evenly)
    const put = (poly, colf, lift, tla, gc) => {   // a small polygon in one triangle of the terrain, laid on it (gc: into the chunks with the ground's or the paving's texture)
      if (poly.length < 3) return;
      const v = poly.map(p => [p[0], (tla || nrGround)(p[0], p[1]) + (lift || LIFT), p[1]]), c = poly.map(p => colf(p[0], p[1])), g = (gc || scen).get(poly[0][0], poly[0][1]), uk = gc && gc === gnd.pav ? 5 : 14;
      for (let i = 1; i + 1 < v.length; i++) {
        if (Math.abs((v[i][0] - v[0][0]) * (v[i + 1][2] - v[0][2]) - (v[i + 1][0] - v[0][0]) * (v[i][2] - v[0][2])) < 2e-3) continue;
        if (gc) g.triON(v[0], v[i], v[i + 1], nml(v[0]), nml(v[i]), nml(v[i + 1]), [v[0][0], v[0][1] - 5, v[0][2]], c[0], c[i], c[i + 1], [v[0][0] / uk, -v[0][2] / uk], [v[i][0] / uk, -v[i][2] / uk], [v[i + 1][0] / uk, -v[i + 1][2] / uk]);
        else if (tla) g.triON(v[0], v[i], v[i + 1], nml(v[0]), nml(v[i]), nml(v[i + 1]), [v[0][0], v[0][1] - 5, v[0][2]], c[0], c[i], c[i + 1]); else
        g.triUp(v[0], v[i], v[i + 1], [c[0], c[i], c[i + 1]]);
      }
    };
    const patch = (con, holes, col, amt, gc) => {   // an area of OSM as a patch on the terrain: a whole triangle of the mesh where the area covers it
      const B = new Map(), colf = tone(col, amt), H = NRC * NRC / 2;
      for (const t of tris(con, holes)) pieces(G, t, (p, i, j, h) => { const k = (j * G.nx + i) * 2 + h; let b = B.get(k); if (!b) B.set(k, b = { a: 0, p: [], i, j, h }); b.a += area(p); b.p.push(p); });
      for (const b of B.values()) {
        const xa = G.x0 + b.i * NRC, za = G.z0 + b.j * NRC;
        if (b.a > H - 0.01) put(cutOff(b.h ? [[xa + NRC, za + NRC], [xa, za + NRC], [xa + NRC, za]] : [[xa, za], [xa + NRC, za], [xa, za + NRC]]), colf, 0, null, gc);
        else for (const p of b.p) put(cutOff(p), colf, 0, null, gc);
      }
    };
    /* what grows: the same areas with the ground's texture, their colour coming in over the last w metres, unevenly (the outline of OSM is
       where a plot ends, not a cut edge); small triangles there, the terrain's own inside */
    const gub = valueNoise2(1863, 2.6), deli = (t, rob, w, fn) => {
      const L = [0, 1, 2].map(k => Math.hypot(t[(k + 1) % 3][0] - t[k][0], t[(k + 1) % 3][1] - t[k][1])), k = L[0] >= L[1] && L[0] >= L[2] ? 0 : L[1] >= L[2] ? 1 : 2;
      if (L[k] < 2.8 || L[k] < 5.7 && nrDist(t[0][0], t[0][1]) > 30 || LOD.tier === 0 && rob((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3) > w * 1.5 + L[k] * 0.6) return fn(t);
      const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; deli([a, m, c], rob, w, fn); deli([m, b, c], rob, w, fn); };
    const zelenica = (con, holes, col, amt, w) => {
      if (!gnd) return patch(con, holes, col, amt);
      const M = gnd.mean, bar = tone([col[0] / M[0], col[1] / M[1], col[2] / M[2]], amt);
      const rob = (x, z) => { let d = Math.abs(polyDist(con, x, z)); for (const h of holes || []) d = Math.min(d, Math.abs(polyDist(h, x, z))); return d; };
      const colf = (x, z) => { const t = sstep(0, 1, (rob(x, z) - 0.1) / (w * (0.7 + 1.6 * gub(x, z)))) * (0.5 + 0.5 * sstep(0.22, 0.62, gub(x + 90, z) * 0.6 + n1(x, z) * 0.4)), c = bar(x, z), g = A.nrGCol(x, z); return [lerp(g[0], c[0], t), lerp(g[1], c[1], t), lerp(g[2], c[2], t)]; };
      for (const t of tris(con, holes)) pieces(G, t, (p) => { for (let k = 1; k + 1 < p.length; k++) deli([p[0], p[k], p[k + 1]], rob, w, (q) => put(cutOff(q), colf, 0, null, gnd.ch)); });
    };
    patch(PARKING, null, [0.4, 0.4, 0.41], 0.06);
    for (const p of GARDENS) zelenica(p, null, [0.4, 0.46, 0.26], 0.2, 2.5);
    zelenica(PARK, [FOUNTAIN], [0.44, 0.47, 0.3], 0.18, 1.2);
    patch(FOUNTAIN, null, [0.76, 0.73, 0.68], 0.05);   // (fountain=dry: flat stone, no water)
    for (const p of GRASS) zelenica(p, null, [0.46, 0.485, 0.31], 0.2, 1.6);
    patch(PAVING, null, gnd ? TLAK : WAY_COL[0], 0.16, gnd && gnd.pav);

    if (pond) {   // the water: the game's shared water (waterMat), one mesh
      const gw = new GB(true), wc = [1, 1, 1], W = pond.W, Q = (p) => [p[0], W, p[1]], uv = (p) => [p[0] / 16, -p[1] / 16];
      for (const [a, b, c] of pond.tr) gw.triO(Q(a), Q(b), Q(c), wc, [a[0], W - 5, a[1]], wc, wc, uv(a), uv(b), uv(c));
      const wm = new THREE.Mesh(gw.geometry(), waterMat(tex, { plain: true, color: 0x41554a, len: 0.7, amp: 0.7, refl: 0.45, land: 0.9, shal: 0, lap: 0.4, surf: 0 }));   // (standing water: a murky green, hardly a wave)
      wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); wm.name = 'hiva pond'; out.root.add(wm); out.dyn.water = tex.water;
    }

    if (gnd && pond) {   // the bank: a band of wet, dark silt round the water, fading out over ~2.5 m
      const vl = (x, z) => { const c = A.nrGCol(x, z), k = lerp(0.6, 1, sstep(0.1, 2.2 + gub(x, z), Math.abs(polyDist(POND, x, z)))); return [c[0] * k, c[1] * k * (0.99 + 0.01 * k), c[2] * k * (0.95 + 0.05 * k)]; };
      for (let i = 0; i < POND.length; i++) { const a = POND[i], b = POND[(i + 1) % POND.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue;
        const h = POND[(i + POND.length - 1) % POND.length], d = POND[(i + 2) % POND.length], N0 = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / L, (p[0] - q[0]) / L]; }, e = N0(a, b), sg = inPoly(POND, (a[0] + b[0]) / 2 + e[0] * 0.3, (a[1] + b[1]) / 2 + e[1] * 0.3) ? -1 : 1;
        const kot = (p, u, v) => { const x = u[0] + v[0], z = u[1] + v[1], L = Math.hypot(x, z) || 1; return (o) => [p[0] + x / L * sg * o, p[1] + z / L * sg * o]; }, A1 = kot(a, N0(h, a), e), B1 = kot(b, e, N0(b, d));
        for (const [o0, o1] of [[-0.4, 1.2], [1.2, 3.4]]) for (const t of [[A1(o0), A1(o1), B1(o1)], [A1(o0), B1(o1), B1(o0)]]) pieces(G, t, (q) => { for (let k = 1; k + 1 < q.length; k++) deli([q[0], q[k], q[k + 1]], () => 0, 1, (w) => { const x = (w[0][0] + w[1][0] + w[2][0]) / 3, z = (w[0][1] + w[1][1] + w[2][1]) / 3; if (!inPoly(HOUSE, x, z)) put(cutOff(w), vl, 0.05, null, gnd.ch); }); });
      }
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
    for (const [k, fl] of typeof HV_DATA !== 'undefined' && HV_DATA.walls || []) if (k === 1) line(fl, 3, (ax, az, bx, bz) => {   // (OSM's retaining wall by the paving: a low flat-topped one of pale stone; its height and stone have no source)
      if (!near(ax, az, bx, bz)) return;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, c = vary([0.72, 0.68, 0.61], R, 0.03);
      box(scen.get(mx, mz), mx, Math.min(nrGround(ax, az), nrGround(bx, bz)) - 0.3, mz, Math.hypot(bx - ax, bz - az) + 0.36, 0.8, 0.36, Math.atan2(bz - az, bx - ax), c, [c[0] * 1.08, c[1] * 1.08, c[2] * 1.07], true);
    });
    for (const f of WALLS) line(f, 6, (ax, az, bx, bz) => { if (near(ax, az, bx, bz)) A.hvZid(ax, az, bx, bz, 1.4, 0.45, vary([0.82, 0.7, 0.54], R, 0.04)); });   // the walls, as the world's mud-brick wall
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
      // (the roof: weathered corrugated sheets, dusty, on a rim of beams; five sheets side by side, each a shade of its own)
      box(g, x, y + 2.2, z, 3.3, 0.12, 2.3, ang, [0.4, 0.39, 0.37], null);   // (it alone casts the shade of the roof)
      for (let k = 0; k < 10; k++) { const lx = -1.62 + k * 0.36, v = (k % 2 ? 0.86 : 1) * (0.93 + 0.14 * crH(x + (k >> 1), z, 80)), t = [0.56 * v, 0.54 * v, 0.49 * v]; box(g, x + lx * c, y + 2.32 + (k % 2 ? 0 : 0.05), z + lx * s, 0.36, 0.05, 2.5, ang, [t[0] * 0.8, t[1] * 0.8, t[2] * 0.8], t, true); }
    }
    for (const [x, z] of BENCHES) {   // the benches: a seat and a back, along the road and facing it
      const n = nrNear(x, z), i = n.i; if (i < 0 || n.dd < 1 || inHouse(x, z)) continue;
      const ang = Math.atan2(T.tz[i], T.tx[i]), c = Math.cos(ang), s = Math.sin(ang), y = nrGround(x, z), g = scen.get(x, z), wood = vary([0.52, 0.38, 0.24], R, 0.06);
      const back = (-s * (x - T.px[i]) + c * (z - T.pz[i])) >= 0 ? 0.2 : -0.2;   // (the side away from the road)
      box(g, x, y + 0.4, z, 1.8, 0.06, 0.45, ang, wood, null, true);
      box(g, x - back * s, y + 0.46, z + back * c, 1.8, 0.4, 0.05, ang, wood, null, true);
      for (const lx of [-0.8, 0.8]) box(g, x + lx * c, y - 0.1, z + lx * s, 0.06, 0.5, 0.4, ang, [0.4, 0.4, 0.42], null, true);
    }

    for (const p of SCRUB) zelenica(p, null, [0.56, 0.53, 0.39], 0.2, 3.5);   // (the ground of the scrub)

    // the footways: strips on the ground, over the patches of the park, the gardens and the bare earth (up to 0.08 over the ground). By the
    // road, a house, a side road or the city wall in small pieces: over the verge as it lies there, and cut close to what stands in the way
    const tlaP = (x, z) => { const g = nrGround(x, z), n = nrNear(x, z); return n.i < 0 || n.dd > 3.4 ? g : Math.max(g, A.hvVerge(n)); };
    const ovira = (x, z) => inHouse(x, z) || A.hvClash(x, z, 0.2);
    const drobi = (t, fn) => {   // (a triangle halved along its longest side, where it meets something)
      const d = t.map((p, i) => Math.hypot(p[0] - t[(i + 1) % 3][0], p[1] - t[(i + 1) % 3][1])), k = d.indexOf(Math.max(...d));
      if (d[k] > 0.8) {
        const o = t.map(p => ovira(p[0], p[1])), dd = Math.min(...t.map(p => { const n = nrNear(p[0], p[1]); return n.i < 0 ? 999 : n.dd; }));
        if (dd - d[k] < 3.4 || o[0] !== o[1] || o[1] !== o[2]) { const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; drobi([a, m, c], fn); drobi([m, b, c], fn); return; }
      }
      const x = (t[0][0] + t[1][0] + t[2][0]) / 3, z = (t[0][1] + t[1][1] + t[2][1]) / 3; if (!ovira(x, z)) fn(t);
    };
    const shoja = (p) => {   // (a trodden path: its corners cut round as feet cut them, a point every ~5 m, a little off the line)
      let q = p; for (let e = 0; e < 2; e++) { const o = [q[0]]; for (let i = 1; i + 1 < q.length; i++) { const [a, b, c] = [q[i - 1], q[i], q[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, u = Math.min(0.33, 2.5 / (e + 1) / la), v = Math.min(0.33, 2.5 / (e + 1) / lc); o.push([lerp(b[0], a[0], u), lerp(b[1], a[1], u)], [lerp(b[0], c[0], v), lerp(b[1], c[1], v)]); } o.push(q[q.length - 1]); q = o; }
      const o = [q[0]]; for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 5)), nx = (b[1] - a[1]) / (l || 1), nz = (a[0] - b[0]) / (l || 1); for (let k = 1; k <= n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n), w = k === n ? 0 : (gub(x, z) - 0.5) * 0.9; o.push([x + nx * w, z + nz * w]); } }
      return o; };
    WAYS.forEach((K, kind) => {
      const C = WAY_COL[kind], M = gnd && kind ? gnd.mean : [1, 1, 1], gc = gnd && (kind ? gnd.ch : gnd.pav), hw = WAY_W[kind] / 2, ro = gnd ? WAY_ROB[kind] : 1, vr = ro < 1 ? [1, ro, -ro, -1] : [1, -1];
      const osn = tone(gnd && !kind ? TLAK : [C[0] / M[0], C[1] / M[1], C[2] / M[2]], gnd ? 0.16 : 0.07);
      for (const f of K) {
        const p = kind && LOD.tier > 0 ? shoja(pts(f)) : pts(f), n = p.length, e = p.map((q, i) => {   // (the mitred offsets)
          const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
          const U = lu ? [u[0] / lu, u[1] / lu] : [v[0] / lv, v[1] / lv], V = lv ? [v[0] / lv, v[1] / lv] : U; let mx = -(U[1] + V[1]), mz = U[0] + V[0]; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l;
          const m = hw / Math.max(0.5, -mx * U[1] + mz * U[0]); return vr.map((k, r) => { const u = kind && Math.abs(k) === 1 ? 0.8 + 0.4 * crH(q[0] + r, q[1], 79) : 1; return [q[0] + mx * m * k * u, q[1] + mz * m * k * u]; });   // (a trodden path is here wider, there narrower)
        });
        for (let i = 0; i + 1 < n; i++) {
          const a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = (a[0] - b[0]) / l;
          const colf = ro < 1 ? (x, z) => {   // (trodden into the ground: its colour comes in towards the sides, unevenly)
            const c = osn(x, z), g = A.nrGCol(x, z), t = 1 - sstep(ro, 1, Math.abs((x - a[0]) * nx + (z - a[1]) * nz) / hw + (gub(x, z) - 0.5) * 0.3); return [lerp(g[0], c[0], t), lerp(g[1], c[1], t), lerp(g[2], c[2], t)]; } : osn;
          for (let r = 0; r + 1 < vr.length; r++) for (const tr of [[e[i][r], e[i][r + 1], e[i + 1][r + 1]], [e[i][r], e[i + 1][r + 1], e[i + 1][r]]])
          pieces(G, tr, (q) => { for (let k = 1; k + 1 < q.length; k++) drobi([q[0], q[k], q[k + 1]], (t) => put(cutOff(t, offW), colf, 0.1, tlaP, gc)); });
        }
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
    {   // the memorial's place: its low stepped stone base alone (no figures: docs/realizem.md)
      const [x, z] = MEMORIAL, g = scen.get(x, z), y = nrGround(x, z), st = [0.66, 0.63, 0.58];
      if (off(x, z) > 0 && !inHouse(x, z)) {
        box(g, x, y - 0.3, z, 4.4, 0.55, 4.4, 0, [0.7, 0.67, 0.62]); box(g, x, y + 0.2, z, 2, 1.1, 2, 0, st);
      }
    }
  };
})();
