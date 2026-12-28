/* =========================================================================
   WORLD — Bathurst, Avstralija: the summit boardwalk (docs/proge/bathurst.md, »Raziskava«). Along the ridge, behind the walls on top of
   the hill (s ≈ 1560-2510 m), a public walkway runs beside the circuit: a concrete path about 2 m wide over the slope, short bridges over
   the drains and a raised stretch of metal grid with railings, the lookout over the town and the plains at its far end. Its line is
   OpenStreetMap's (© OpenStreetMap contributors, ODbL: the footways of the walkway, 2026), in the track's metres (x east, z south from the
   start line, as js/tracks/bathurst.js), each point at its OSM distance from the road (at least 9 m) off the track's own centre line, which
   lies a few metres from OSM's here. The walkway goes on past the ridge (s ≈ 2510-3610 m): down the back of the hill, two long stretches
   of raised metal grid above the esses (s ≈ 2890-3160 and 3290-3360 m) and, off the first of them, the lookout's platform (OSM: a metal
   grid deck, tourism=viewpoint, about 11 x 15 m at s ≈ 3080 m). Round the whole lap stand the marshals' shelters (OSM: amenity=shelter,
   building=yes, each about 2 x 3.5 m, 33 of them within 35 m of the road; their OSM names are not used): a small open hut on a slab, its
   open side to the road, placed like the walkway's points; where the game's fence pushes a shelter back onto the
   walkway (s 3152 m), and at the marshal hut at s 1640 m, the walkway goes round behind it. The grid's top is one mesh with a computed picture of open grating (one draw call), its sides and rails and the shelters stand in the builder's own scenery chunks, the
   concrete path is handed on as lines (L.steza) and drawn with the other ways on the ground (js/world-bathurst-okolica.js); only where it is past the walls (nrNear: dd), off the build's excluded places and within 60 m of the centre line.
   Two footbridges stand over the road (OSM: highway=footway, bridge=yes): past the chicane at s 5664 m (way 37594849, 34 m) and over the
   main straight and the pit lane at s 6068 m (way 791554959, 50 m, with its steps 37594859 and 791554958; drawn 1.2 m further back along
   the road, where the game's pit building ends). Their places and lengths are OSM's; no open source gives their build, so the steel sides,
   the width, the height over the road (5.4 m) and the steps of the first one are assumed. The deck clears away between the camera and the car.
   The terrain, the road, the walls and the driving stay.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, L = (API.rbLook || {}).bathurst;
  if (!L) return;
  // the walkway's concrete path, by OSM's footways joined end to end: [x, z, x, z, ...]; drawn as a strip on the ground by js/world-bathurst-okolica.js
  L.steza = [
    [-611, 1037.8, -627.4, 1050, -629.9, 1050.7, -631.2, 1051.2, -633.2, 1051.4, -635.4, 1051.3, -639.1, 1049, -645.8, 1043.7, -650.7, 1040.7, -653, 1040.8, -655.3, 1041.7, -656.5, 1041.9, -658, 1041.5, -685.3, 1020.5, -687.9, 1019.2, -691, 1018.8, -694.3, 1018.8, -697.6, 1018.9, -700.8, 1018.9, -703.8, 1018.1, -706.3, 1016.5, -708.5, 1014.1, -710.6, 1011.3, -712.6, 1008.5, -714.9, 1006.1, -717.4, 1004.5, -740.6, 994.4, -744.9, 993.4, -748.8, 993.5, -753, 995.3, -756, 999.6, -759.4, 1009.6, -772, 1119.8, -775.1, 1122, -787.3, 1122.9, -794.5, 1128.5, -802, 1131.7, -805.3, 1134.8, -810.4, 1143.6, -813.5, 1153.1, -815.1, 1159.9, -815.4, 1161.2, -816.2, 1165.2, -816.5, 1166.4, -817.8, 1174, -826.6, 1245.3, -829.2, 1255.5, -832.3, 1263, -836, 1268, -851.6, 1285.5, -861.4, 1296.1, -868, 1301, -869.7, 1301.7, -892.7, 1309.9, -898.2, 1312.8, -905.1, 1318.2, -918.1, 1325.4],
    [-942, 1333.6, -946.2, 1336.2, -948.6, 1338.9, -950.7, 1343.5, -952.8, 1345.8, -956, 1347.4, -960, 1348.7, -973.6, 1361.8, -1024, 1416.6, -1033.8, 1428.6, -1044.5, 1444.4, -1055.1, 1467.9, -1063.7, 1492.9, -1065.2, 1497.4, -1065.6, 1498.9, -1071.3, 1521.6, -1073, 1534.1, -1074, 1548.3, -1073.7, 1557.7, -1072.4, 1563.9, -1068.4, 1570.8, -1067.6, 1575.7, -1067.5, 1577.2, -1068, 1581.8, -1067.4, 1587.9, -1057.4, 1612.6, -1045.5, 1630.5, -1041.1, 1635.2, -1038.3, 1639, -1034.5, 1648.2, -1015.7, 1674.3, -1002.7, 1684.2],
    [-437.7, 1871.3, -426.9, 1880.9, -423.8, 1881.7, -414.1, 1883.2, -409.8, 1886.5, -405.9, 1889.5, -395.7, 1892.7, -395.4, 1892.9, -381.1, 1897.1, -367.6, 1905.8, -344.7, 1915.7, -340.7, 1918.4, -336.9, 1922.4, -328.2, 1936, -324.1, 1946.7, -320.2, 1958.8, -315.7, 1965.2, -310.5, 1969.8, -302.2, 1974.2, -289.1, 1978.9, -278.8, 1981.3, -276.7, 1981.8, -256.6, 1986, -244, 1987],
    [-953.1, 1765.1, -950.4, 1768.5, -940.3, 1781.8, -929.5, 1791.7, -914.9, 1800.7, -907.7, 1803.9],
    [-643.7, 1817.2, -622.3, 1820.1, -603.2, 1824.8, -540.7, 1839, -526.9, 1840.4],
    [-813.5, 1153.1, -819.8, 1152.1]];
  // the raised metal-grid boardwalk (railings both sides): [the line, half its width or nothing]; last the lookout's platform (a rail across its far end)
  const WAYS = [
    [[-918.1, 1325.4, -942, 1333.6]],
    [[-907.7, 1803.9, -893.3, 1809.5, -881.6, 1812.6, -858.2, 1813.8, -805, 1814, -758.7, 1815.3, -740.1, 1815, -722.6, 1815.7, -711.8, 1815.7, -660.3, 1815.6, -655.6, 1813.5, -647.2, 1813.7, -643.7, 1817.2]],
    [[-526.9, 1840.4, -518.2, 1840.5, -484.7, 1847.5, -437.7, 1871.3]],
    [[-717.2, 1802.9, -717.2, 1815.7], 5.4]];
  // the marshals' shelters: [x, z, the road's heading there (rad), the side of the road (1 / -1)]
  const HUTS = [[-66.4, -22.6, -2.98, 1], [-260.6, -32.8, 2.41, 1], [-318.9, 285.1, 1.74, 1], [-370.7, 681.5, 1.74, -1], [-432.2, 1034.6, 1.80, -1], [-652.6, 1033.3, -2.64, -1], [-802.9, 941.7, -2.92, 1], [-911.8, 973.7, 2.11, 1], [-862.6, 1047.6, 0.86, -1], [-834.5, 1085.9, 1.16, -1], [-826.0, 1153.1, 1.68, -1], [-858.5, 1280.2, 2.26, -1], [-965.3, 1329.6, 2.43, 1], [-1051.7, 1419.9, 2.15, 1], [-1098.2, 1554.9, 1.55, 1], [-1007.6, 1726.2, 1.01, 1], [-962.1, 1790.4, 0.78, 1], [-769.4, 1840.5, 0.01, 1], [-651.4, 1819.4, 0.03, -1], [-516.5, 1846.0, -0.10, -1], [-452.9, 1885.4, 1.21, -1], [-220.8, 2045.7, 1.01, -1], [-174.5, 2138.6, 0.13, 1], [-42.7, 1968.3, -1.13, 1], [2.4, 1735.7, -1.41, 1], [69.9, 1316.6, -1.43, 1], [93.0, 1138.3, -1.42, 1], [132.7, 874.6, -1.41, 1], [251.9, 614.1, -1.25, 1], [164.2, 547.4, -2.04, -1], [198.8, 439.1, -1.43, 1], [259.4, 64.1, -1.53, 1], [132.2, 10.5, -2.98, 1]];
  const WALL = [0.86, 0.85, 0.8], ROOF = [0.6, 0.65, 0.68], SLAB = [0.66, 0.65, 0.61];
  const GRID = [0.3, 0.305, 0.3], RAIL = [0.66, 0.67, 0.66];
  const W0 = 1.0, STEP = 1.5, GH = 0.45, RH = 1.0;   // (half its width, a field between two posts, the deck over the ground, the rail over the deck)
  // the grid's picture: 256 x 256 px = 3 x 3 m of open metal grating seen from above: the dark ground through it, the bearing bars, the frames under it every 1.5 m
  // (OpenStreetMap: surface=metal_grid; the bars' spacing is assumed and drawn wider than real, or nothing of it would be left at the camera's distance)
  const mrezaTex = () => {
    const S = 256, R = API.rng(3080), D = new Uint8Array(S * S * 4);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const k = (y * S + x) * 4, okvir = x % 128 < 7 || y % 128 < 7, rob = x % 128 === 7 || y % 128 === 7, v = (okvir ? 150 : rob ? 52 : y % 8 < 2 ? 122 : x % 16 < 2 ? 104 : 58) + (R() - 0.5) * 14;
      D[k] = v; D[k + 1] = v * 1.01; D[k + 2] = v * (okvir ? 0.99 : 0.94); D[k + 3] = 255;
    }
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  };
  const build = (ctx) => {
    const { nrGround: gH, nrNear } = API, scen = ctx.scen, st = { mreza: 0, zavetja: 0 }, pod = new API.GB(true), one = [1, 1, 1];
    if (!scen || !gH || !nrNear) return st;
    const ok = (x, z) => { const q = nrNear(x, z), i = q.i, d = q.d, dd = q.dd; return !(i >= 0 && dd < 1.2) && d < 60 && !ctx.excluded(x, z); };
    const rail = (g, P0, P1) => {   // a top rail, a thinner one under it and a post
      const s0 = [P0[0], P0[1] + 0.52, P0[2]], s1 = [P1[0], P1[1] + 0.52, P1[2]], r0 = [P0[0], P0[1] + 0.47, P0[2]], r1 = [P1[0], P1[1] + 0.47, P1[2]]; g.tri(s0, s1, r1, RAIL, RAIL, RAIL); g.tri(s0, r1, s1, RAIL, RAIL, RAIL); g.tri(s0, r1, r0, RAIL, RAIL, RAIL); g.tri(s0, r0, r1, RAIL, RAIL, RAIL);
      const hi0 = [P0[0], P0[1] + RH, P0[2]], hi1 = [P1[0], P1[1] + RH, P1[2]], t0 = [hi0[0], hi0[1] - 0.08, hi0[2]], t1 = [hi1[0], hi1[1] - 0.08, hi1[2]];
      g.tri(hi0, hi1, t1, RAIL, RAIL, RAIL); g.tri(hi0, t1, hi1, RAIL, RAIL, RAIL); g.tri(hi0, t1, t0, RAIL, RAIL, RAIL); g.tri(hi0, t0, t1, RAIL, RAIL, RAIL);
      g.tri(P0, hi0, [P0[0] + 0.04, P0[1], P0[2] + 0.04], RAIL, RAIL, RAIL); g.tri(P0, [P0[0] + 0.04, P0[1], P0[2] + 0.04], hi0, RAIL, RAIL, RAIL);
    };
    for (const [P, hw] of WAYS) {
      const W = hw || W0;
      for (let j = 0; j + 3 < P.length; j += 2) {
        const x0 = P[j], z0 = P[j + 1], x1 = P[j + 2], z1 = P[j + 3], len = Math.hypot(x1 - x0, z1 - z0);
        if (len < 0.2) continue;
        const nx = -(z1 - z0) / len * W, nz = (x1 - x0) / len * W, n = Math.max(1, Math.ceil(len / STEP));
        for (let q = 0; q < n; q++) {
          const a = q / n, b = (q + 1) / n, ax = x0 + (x1 - x0) * a, az = z0 + (z1 - z0) * a, bx = x0 + (x1 - x0) * b, bz = z0 + (z1 - z0) * b;
          if (!ok(ax, az) || !ok(bx, bz) || !ok(ax + nx, az + nz) || !ok(ax - nx, az - nz)) continue;
          const y = (x, z) => gH(x, z) + GH;
          const A = [ax + nx, y(ax + nx, az + nz), az + nz], B = [ax - nx, y(ax - nx, az - nz), az - nz], C = [bx - nx, y(bx - nx, bz - nz), bz - nz], D = [bx + nx, y(bx + nx, bz + nz), bz + nz];
          const g = scen.get((ax + bx) / 2, (az + bz) / 2), under = [(ax + bx) / 2, Math.min(A[1], B[1], C[1], D[1]) - 5, (az + bz) / 2];
          const u0 = q * STEP / 3, u1 = u0 + STEP / 3, v1 = W * 2 / 3; pod.quadO(A, B, C, D, one, under, [[u0, 0], [u0, v1], [u1, v1], [u1, 0]]);   // (the top: open grating)
          const dy = GH + 0.1;   // the edges down into the ground, with a railing (a top rail) on each side
          for (const [P0, P1] of [[A, D], [B, C]]) {
            const lo0 = [P0[0], P0[1] - dy, P0[2]], lo1 = [P1[0], P1[1] - dy, P1[2]], mid = [(ax + bx) / 2, P0[1], (az + bz) / 2];
            g.triO(P0, P1, lo1, GRID, mid, GRID, GRID); g.triO(P0, lo1, lo0, GRID, mid, GRID, GRID);
            rail(g, P0, P1);
          }
          if (hw && j === 0 && q === 0) for (let e = 0; e < 4; e++) { const f0 = e / 4, f1 = (e + 1) / 4, m = (f) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f]; rail(g, m(f0), m(f1)); }
          st.mreza++;
        }
      }
    }
    // the marshals' shelters: a slab, three walls, a low front and a flat roof, the open side to the road
    const quad2 = (g, a, b, c, d, col) => { g.tri(a, b, c, col, col, col); g.tri(a, c, d, col, col, col); g.tri(a, c, b, col, col, col); g.tri(a, d, c, col, col, col); };
    for (const [hx, hz, ang, side] of HUTS) {
      const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz * side, vz = ux * side;   // (u along the road, v away from it)
      let x = hx, z = hz, fits = false;
      for (let t = 0; t < 4 && !fits; t++) {   // (where the game's wall or fence stands further out than the real one: a step back, up to 4.5 m)
        x = hx + vx * t * 1.5; z = hz + vz * t * 1.5;
        fits = true;
        for (const [a, b] of [[0, 0], [-1.9, -1.2], [1.9, -1.2], [-1.9, 1.2], [1.9, 1.2]]) { const X = x + ux * a + vx * b, Z = z + uz * a + vz * b, q = nrNear(X, Z); if ((q.i >= 0 && q.dd < 0.8) || ctx.excluded(X, Z)) fits = false; }
      }
      if (!fits) continue;
      const pt = (a, b, y) => [x + ux * a + vx * b, y, z + uz * a + vz * b];
      let lo = 1e9, hi = -1e9; for (const [a, b] of [[-1.75, -1], [1.75, -1], [-1.75, 1], [1.75, 1]]) { const h = gH(x + ux * a + vx * b, z + uz * a + vz * b); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      const g = scen.get(x, z), y0 = hi + 0.12, yb = lo - 0.3, U = 1.75, V = 1, mid = [x, y0 + 1, z];
      g.triO(pt(-U, -V, y0), pt(U, -V, y0), pt(U, V, y0), SLAB, [x, yb - 5, z], SLAB, SLAB); g.triO(pt(-U, -V, y0), pt(U, V, y0), pt(-U, V, y0), SLAB, [x, yb - 5, z], SLAB, SLAB);
      for (const [a0, b0, a1, b1] of [[-U, -V, U, -V], [U, -V, U, V], [U, V, -U, V], [-U, V, -U, -V]]) g.quadO(pt(a0, b0, yb), pt(a1, b1, yb), pt(a1, b1, y0), pt(a0, b0, y0), SLAB, mid);   // (the slab's sides down into the slope)
      quad2(g, pt(-U, V, y0), pt(U, V, y0), pt(U, V, y0 + 2.05), pt(-U, V, y0 + 2.05), WALL);   // the back
      quad2(g, pt(-U, -V, y0), pt(-U, V, y0), pt(-U, V, y0 + 2.05), pt(-U, -V, y0 + 2.2), WALL); quad2(g, pt(U, -V, y0), pt(U, V, y0), pt(U, V, y0 + 2.05), pt(U, -V, y0 + 2.2), WALL);   // the ends
      quad2(g, pt(-U, -V, y0), pt(U, -V, y0), pt(U, -V, y0 + 0.95), pt(-U, -V, y0 + 0.95), WALL);   // the low front
      const R0 = pt(-U - 0.3, -V - 0.5, y0 + 2.26), R1 = pt(U + 0.3, -V - 0.5, y0 + 2.26), R2 = pt(U + 0.3, V + 0.2, y0 + 2.07), R3 = pt(-U - 0.3, V + 0.2, y0 + 2.07), dn = (P) => [P[0], P[1] - 0.1, P[2]];
      quad2(g, R0, R1, R2, R3, ROOF);
      for (const [P0, P1] of [[R0, R1], [R1, R2], [R2, R3], [R3, R0]]) g.quadO(P0, P1, dn(P1), dn(P0), ROOF, mid);
      st.zavetja++;
    }
    if (!pod.empty) { const t = mrezaTex(), M = new THREE.Mesh(pod.geometry(), new THREE.MeshLambertMaterial({ map: t, vertexColors: true })); ctx.out.ownTex.push(t); M.name = 'bt-mreza'; M.receiveShadow = true; ctx.root.add(M); }
    return st;
  };
  // the two footbridges over the road (OpenStreetMap: highway=footway, bridge=yes, layer=1): the deck's two ends [x, z, x, z] (the one on the
  // left of the road first), the point the steps at its left end and at its right end run towards, where the supports stand (m along the deck from its
  // left end: behind the walls, beside the pit lane), the colour of its top. The first at the exit of The Chase (s 5664 m: w37594849, the paths
  // w37594850 and w1580009611 at its ends, no steps mapped), the second over the pit entry (s 6068 m: w791554959, surface=asphalt, its steps
  // w37594859 and w791554958), 1.2 m back along the road, clear of the game's pit building. Not in OpenStreetMap, so assumed: the clearance (5.4 m), the width, the plain grey steel
  const BRVI = [
    [[188, 327.2, 221.9, 332.3], [172.8, 321.5], [233, 333.1], [0.4, 6.1, 27.9, 33.8], [0.52, 0.52, 0.5]],
    [[118.8, 57.7, 127.3, 8.2], [116.8, 71.2], [129.8, -6.9], [0.4, 16.7, 26.8, 49.8], [0.36, 0.36, 0.36]]];
  const JEKLO = [0.56, 0.57, 0.56], KLOP = [0.46, 0.47, 0.46], CIST = 5.4, DEB = 0.45, SIR = 2.6, OGR = 1.25;   // (steel, the treads, the clearance, the deck's depth and width, its sides over it)
  const brvi = (ctx) => {
    const { nrGround: gH, nrNear, GB, ouRod, ouCutMat, T } = API, st = [];
    if (!GB || !ouRod || !ouCutMat || !T || !ctx.root || !ctx.out || !ctx.out.dyn) return st;
    // (what stands between the camera and the car fades, World's view: the deck never hides the car)
    const cut = ctx.out.dyn.ouCut || (ctx.out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } });
    const mat = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), miss = (x, z, r) => { ctx.exclPush(x, z, r); if (ctx.CR && ctx.CR.avoid) ctx.CR.avoid(x, z, r); };
    const pod = ctx.btPod = [];   // the ground under the steps: the footpaths run up to their foot, so js/world-bathurst-okolica.js closes it only once the paths are laid
    for (const [E, levo, desno, stebri, vrh] of BRVI) {
      const g = new GB(), len = Math.hypot(E[2] - E[0], E[3] - E[1]), ux = (E[2] - E[0]) / len, uz = (E[3] - E[1]) / len;
      const P = (t, o, y) => [E[0] + ux * t - uz * o, y, E[1] + uz * t + ux * o];
      // a straight member from a to b (the middle of its underside there), w wide, h high; konca: its two ends closed
      const greda = (a, b, w, h, col, top, konca) => {
        const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, px = -(b[2] - a[2]) / l * w / 2, pz = (b[0] - a[0]) / l * w / 2, C = [(a[0] + b[0]) / 2, (a[1] + b[1] + h) / 2, (a[2] + b[2]) / 2];
        const v = (p, k, y) => [p[0] + px * k, p[1] + y, p[2] + pz * k], a0 = v(a, -1, 0), a1 = v(a, 1, 0), a2 = v(a, 1, h), a3 = v(a, -1, h), b0 = v(b, -1, 0), b1 = v(b, 1, 0), b2 = v(b, 1, h), b3 = v(b, -1, h);
        g.quadO(a3, a2, b2, b3, top || col, C); g.quadO(a0, a1, b1, b0, col, C); g.quadO(a1, a2, b2, b1, col, C); g.quadO(a0, a3, b3, b0, col, C);
        if (konca !== false) { g.quadO(a0, a1, a2, a3, col, C); g.quadO(b0, b1, b2, b3, col, C); }
      };
      const steber = (x, z, y0, y1, w, col) => greda([x - ux * w / 2, y0, z - uz * w / 2], [x + ux * w / 2, y0, z + uz * w / 2], w, y1 - y0, col);
      let blizu = 1e9, cesta = 0;
      for (let t = 0; t <= len; t += 0.5) { const q = nrNear(E[0] + ux * t, E[1] + uz * t); if (q.i >= 0 && q.d < blizu) { blizu = q.d; cesta = T.hy[q.i]; } }
      if (blizu > 1) continue;
      const yd = cesta + CIST, yt = yd + DEB, R = SIR / 2;
      greda(P(0, 0, yt - 0.16), P(len, 0, yt - 0.16), SIR, 0.16, JEKLO, vrh);
      const n = Math.round(len / 2.1);
      for (const o of [-R, R]) {   // each side: the girder, the top chord with a hand rail under it, posts and diagonals
        greda(P(0, o, yd), P(len, o, yd), 0.14, DEB + 0.12, JEKLO);
        greda(P(0, o, yt + OGR - 0.12), P(len, o, yt + OGR - 0.12), 0.12, 0.12, JEKLO);
        greda(P(0, o, yt + 0.66), P(len, o, yt + 0.66), 0.05, 0.05, JEKLO, null, false);
        for (let k = 0; k <= n; k++) {
          const t = len * k / n; ouRod(g, P(t, o, yt + 0.1), P(t, o, yt + OGR - 0.1), 0.055, JEKLO, 4);
          if (k < n) { const t1 = len * (k + 1) / n, gor = k < n / 2; ouRod(g, P(t, o, gor ? yt + 0.1 : yt + OGR - 0.1), P(t1, o, gor ? yt + OGR - 0.1 : yt + 0.1), 0.04, JEKLO, 4); }
        }
      }
      for (const t of stebri) {   // the supports: two posts on a footing, a head beam and a brace
        let lo = 1e9; for (const o of [-R + 0.2, R - 0.2]) { const q = P(t, o, 0); lo = Math.min(lo, gH(q[0], q[2])); }
        for (const o of [-R + 0.2, R - 0.2]) { const q = P(t, o, 0); steber(q[0], q[2], lo - 0.4, yd, 0.26, JEKLO); steber(q[0], q[2], lo - 0.4, gH(q[0], q[2]) + 0.14, 0.7, SLAB); }
        greda(P(t, -R, yd - 0.28), P(t, R, yd - 0.28), 0.26, 0.28, JEKLO);
        ouRod(g, P(t, -R + 0.2, lo + 0.5), P(t, R - 0.2, yd - 0.3), 0.045, JEKLO, 4); ouRod(g, P(t, R - 0.2, lo + 0.5), P(t, -R + 0.2, yd - 0.3), 0.045, JEKLO, 4);
        const c = P(t, 0, 0); miss(c[0], c[2], 2);
      }
      for (let t = 0; t <= len; t += 3) { const c = P(t, 0, 0); miss(c[0], c[2], 2.6); }
      // the steps down at each end: two flights with a landing between them, as many risers as the ground at their foot asks for
      const S = [];
      for (const [x0, z0, [tx, tz]] of [[E[0], E[1], levo], [E[2], E[3], desno]]) {
        const l = Math.hypot(tx - x0, tz - z0), dx = (tx - x0) / l, dz = (tz - z0) / l, W = 0.95, G = 0.29, PL = 1.35, Q = (t, o, y) => [x0 + dx * t - dz * o, y, z0 + dz * t + dx * o];
        let m = 36, m1 = 18, D = 0, tla = 0;
        for (let k = 0; k < 6; k++) { m1 = Math.ceil(m / 2); D = (m - 2) * G + PL; tla = gH(x0 + dx * D, z0 + dz * D); const w = Math.max(6, Math.round((yt - tla) / 0.17)); if (w === m) break; m = w; }
        const r = (yt - tla) / m, t1 = (m1 - 1) * G, t2 = t1 + PL, y1 = yt - m1 * r;
        for (let k = 1; k < m; k++) { if (k === m1) continue; const a = k < m1 ? (k - 1) * G : t2 + (k - m1 - 1) * G, y = yt - k * r; greda(Q(a - 0.02, 0, y - 0.05), Q(a + G, 0, y - 0.05), W * 2, 0.05, KLOP, null, false); }
        greda(Q(t1 - 0.02, 0, y1 - 0.1), Q(t2, 0, y1 - 0.1), W * 2, 0.1, JEKLO, KLOP);
        for (const o of [-W, W]) {
          for (const [a, ya, b, yb] of [[0, yt, t1, y1 + r], [t1, y1, t2, y1], [t2, y1, D, tla + r]]) {   // (the strings, the hand rail and the rail under it, posts)
            greda(Q(a, o, ya - 0.34), Q(b, o, yb - 0.34), 0.07, 0.36, JEKLO);
            greda(Q(a, o, ya + 0.96), Q(b, o, yb + 0.96), 0.06, 0.06, JEKLO, null, false); greda(Q(a, o, ya + 0.5), Q(b, o, yb + 0.5), 0.04, 0.04, JEKLO, null, false);
            const e = Math.max(1, Math.round((b - a) / 1.3)); for (let k = 0; k <= e; k++) { const f = k / e, t = a + (b - a) * f, y = ya + (yb - ya) * f; ouRod(g, Q(t, o, y), Q(t, o, y + 0.98), 0.03, JEKLO, 4); }
          }
          const q = Q((t1 + t2) / 2, o * 0.9, 0); steber(q[0], q[2], gH(q[0], q[2]) - 0.3, y1 - 0.1, 0.16, JEKLO);
        }
        greda(Q(D - 0.15, 0, tla - 0.25), Q(D + 0.9, 0, tla - 0.25), W * 2 + 0.4, 0.29, SLAB);
        for (let t = 0; t <= D + 1; t += 2) { const c = Q(t, 0, 0); pod.push([c[0], c[2], 2]); }
        S.push([m, +r.toFixed(3), +D.toFixed(1)]);
      }
      const M = new THREE.Mesh(g.geometry(), mat); M.name = 'bt-brv'; M.castShadow = M.receiveShadow = true; ctx.root.add(M);
      st.push({ y: +yt.toFixed(2), len: +len.toFixed(1), S, tri: g.P.length / 9 });
    }
    return st;
  };
  const base = L.extra;
  L.extra = function (ctx) {
    const r = (base ? base.call(this, ctx) : null) || {};
    try { r.btSteza = build(ctx); } catch (e) { console.error('bathurst-steza:', e); }
    try { r.btBrvi = brvi(ctx); } catch (e) { console.error('bathurst-brvi:', e); }
    return r;
  };
})();
/* The pit building's roof, balcony and rear blocks. The shared builder (js/world-rbring.js, LK.pitBox) sets a garage with the glazed floor over it
   every 10 m, each level in itself; on the straight's slope (up to 4 %) their flat white roofs made a row of steps. Over them lies one sheet-metal
   roof along the whole building, with its eaves, and before the glazed floor runs an open balcony over the pit lane. Sources: OpenStreetMap (way
   80890302, building:levels=2: from 122 m before the line to 184 m past it, four blocks about 10 m wide standing out 9 m at its back; © OpenStreetMap
   contributors, ODbL) and the owner's description of the building (not an open source: what rests on it alone is an estimate; rooms over the garages, a large open-air balcony over the pit lane; no
   picture was used). No open source gives the roof's sheet and its grey, the balcony's depth or its rail: they are assumed.
   All of it is one mesh of its own: the shared scenery chunks (ctx.scen) drop whatever stands within 7 m of a garage's middle. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, L = (API.rbLook || {}).bathurst;
  if (!L) return;
  const BLOKI = [[-92, -82], [-24, -14], [42, 52], [110, 120]];   // (the rear blocks, metres past the line)
  const ROB = [0.52, 0.54, 0.55], TLAK = [0.58, 0.575, 0.55], OGRAJA = [0.5, 0.52, 0.53], STENA = [0.78, 0.77, 0.74];
  const strehaTex = () => {   // 128 x 128 px: 2.4 m along the building (a standing seam every 0.6 m) by 6 m from the eave to the back (rain streaks)
    const N = 128, R = API.rng(8803), D = new Uint8Array(N * N * 4), stolp = [];
    for (let x = 0; x < N; x++) stolp.push((R() - 0.5) * 7 + [-3, 2, -1, 3][x >> 5]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const e = x % 32, v = 152 + stolp[x] + (R() - 0.5) * 6 + (e === 0 ? 22 : e === 1 ? 10 : e === 2 ? -34 : e === 3 ? -14 : 0), k = (y * N + x) * 4;
      D[k] = v; D[k + 1] = v + 2; D[k + 2] = v + 3; D[k + 3] = 255;
    }
    const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    const k = (64 * N + 16) * 4; t.userData = { uv: [16.5 / N, 64.5 / N], m: [D[k] / 255, D[k + 1] / 255, D[k + 2] / 255] };   // (one texel in the middle of a sheet: the plain colour of the parts that are not sheet)
    return t;
  };
  const boksi = (ctx) => {
    const T = API.T, [Q0, Q1] = [L.pitGaps[0][1], L.pitGaps[1][0]], F = 27.5, B = 1.2, H = 8.47;   // (F: the garages' front from the centre line, 18 m past the pit wall; B: the balcony past that front; H: the roof's top over the road, just over the bays' own)
    const t = strehaTex(), { uv, m: tm } = t.userData, UV = [uv, uv, uv, uv], g = new API.GB(true), one = [1, 1, 1], S = 10, n = Math.round((Q1 - Q0) / S), Ts = 2.4, Tv = 6;
    const P = (q, o, y) => {   // the place o metres left of the centre line, q metres past the line
      const f = (((T.startS + q) % T.len + T.len) % T.len) / T.ds, i = Math.floor(f) % T.N, j = (i + 1) % T.N, u = f - Math.floor(f), m = (a) => a[i] + (a[j] - a[i]) * u;
      return [m(T.px) - m(T.nx) * o, m(T.hy) + y, m(T.pz) - m(T.nz) * o];
    };
    // a bar along the building from q0 to q1, between o0 and o1, y0 and y1 over the road; pl: its long faces (0 under, 1 back, 2 top, 3 to the road), konca: its ends
    const letev = (q0, q1, o0, o1, y0, y1, col, pl = [0, 1, 2, 3], konca = true) => {
      const a = [P(q0, o0, y0), P(q0, o1, y0), P(q0, o1, y1), P(q0, o0, y1)], b = [P(q1, o0, y0), P(q1, o1, y0), P(q1, o1, y1), P(q1, o0, y1)], c = P((q0 + q1) / 2, (o0 + o1) / 2, (y0 + y1) / 2), C = col.map((v, k) => v / tm[k]);
      for (const k of pl) { const e = (k + 1) % 4; g.quadO(a[k], a[e], b[e], b[k], C, c, UV); }
      if (konca) g.quadO(a[0], a[1], a[2], a[3], C, c, UV), g.quadO(b[0], b[1], b[2], b[3], C, c, UV);
    };
    const ploskev = (q0, q1, o0, o1) => g.quadUp(P(q0, o0, H), P(q1, o0, H), P(q1, o1, H), P(q0, o1, H), [one, one, one, one], [[q0 / Ts, o0 / Tv], [q1 / Ts, o0 / Tv], [q1 / Ts, o1 / Tv], [q0 / Ts, o1 / Tv]]);
    for (let k = 0; k < n; k++) {   // (the faces that nobody sees, between the pieces and on the far side, are left out)
      const a = Q0 + k * S - (k ? 0 : 0.4), b = Q0 + (k + 1) * S + (k === n - 1 ? 0.4 : 0), rob = !k || k === n - 1, V = [0, 1, 2, 3];
      ploskev(a, b, F - 1, F + 9.9);
      letev(a, b, F - 1.06, F - 0.9, 7.55, H + 0.03, ROB, V, rob); letev(a, b, F + 9.85, F + 9.98, 7.55, H + 0.03, ROB, [1, 2], rob);   // the eaves
      letev(a, b, F - B, F + 1.3, 4.25, 4.62, TLAK, V, rob);                                                                           // the balcony, its rails and the posts
      letev(a, b, F - B, F - B + 0.09, 5.62, 5.71, OGRAJA, [2, 3], rob); letev(a, b, F - B + 0.02, F - B + 0.07, 5.12, 5.18, OGRAJA, [2, 3], rob);
      for (let p = 0; p < 4; p++) { const q = Q0 + k * S + p * S / 4 - (k || p ? 0 : 0.4); letev(q, q + 0.08, F - B + 0.01, F - B + 0.09, 4.6, 5.65, OGRAJA, [3]); }
    }
    for (const q of [Q0 - 0.42, Q1 + 0.3]) letev(q, q + 0.12, F - 1.06, F + 9.98, 7.55, H + 0.03, ROB);
    for (const [y, h] of [[5.62, 0.09], [5.12, 0.06]]) for (const q of [Q0 - 0.4, Q1 + 0.31]) letev(q, q + 0.09, F - B, F + 1.3, y, y + h, OGRAJA);
    for (const [a, b] of BLOKI) {
      letev(a, b, F + 9, F + 18.8, -2.5, 8, STENA); ploskev(a - 0.2, b + 0.2, F + 9.9, F + 19.1); letev(a - 0.2, b + 0.2, F + 19, F + 19.14, 7.75, H + 0.03, ROB);
      for (const q of [a - 0.3, b + 0.18]) letev(q, q + 0.12, F + 9.9, F + 19.14, 7.75, H + 0.03, ROB);
      const c = P((a + b) / 2, F + 14, 0); ctx.exclPush(c[0], c[2], 8); if (ctx.CR && ctx.CR.exclAdd) ctx.CR.exclAdd(c[0], c[2], 7.5);
    }
    const M = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ map: t, vertexColors: true }));
    ctx.out.ownTex.push(t); M.name = 'bt-streha'; M.castShadow = M.receiveShadow = true; ctx.root.add(M);
    return { tri: g.P.length / 9 };
  };
  const base = L.extra;
  L.extra = function (ctx) {
    const r = (base ? base.call(this, ctx) : null) || {};
    try { r.btBoksi = boksi(ctx); } catch (e) { console.error('bathurst-boksi:', e); }
    return r;
  };
})();

/* The houses, sheds and the two buildings with levels, up close. The builders (js/world-realizem14.js by OpenStreetMap's outlines, js/world-rbring.js
   for the homesteads and the town) leave their walls and roofs in one plain colour each. Within 140 m of the lap the same faces, in the same places, get
   a picture: weatherboard or brick with windows and a door on a stone foot, sheets of corrugated iron on the roofs, the sheds and the big hall, and the white
   building's walls with a row of windows to every level instead of one long strip of glass. OpenStreetMap has the outlines and the levels only: the
   windows, doors, cladding and the iron's faded colours are estimates (the kinds of houses country New South Wales has; no picture was used). All of it
   is one mesh with one computed picture: one draw call; the plain faces are taken out of the scenery's chunks, so nothing is drawn twice. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, L = (API.rbLook || {}).bathurst;
  if (!L) return;
  const S = 512, SIR = 12.8, clamp = (v, a, b) => Math.max(a, Math.min(b, v));   // (the picture: 512 px = 12.8 m along a wall; four rows, from the bottom: weatherboard, brick, iron, panels with windows; the last 14 px plain)
  const PAS = { deske: [1, 127], opeka: [129, 255], plocevina: [257, 383], plosce: [385, 495] }, GOLO = [0.5, 505 / S];
  const OPEKA = [0.7, 0.42, 0.32];
  const hiseTex = () => {
    const R = API.rng(6627), D = new Uint8Array(S * S * 4);
    const pt = (x, y, c, k = 1) => { const q = (y * S + (((x % S) + S) % S)) * 4; for (let e = 0; e < 3; e++) D[q + e] = clamp(c[e] * k * 255, 0, 255); D[q + 3] = 255; };
    const prav = (x0, x1, y0, y1, f) => { for (let y = Math.round(y0); y < Math.round(y1); y++) for (let x = Math.round(x0); x < Math.round(x1); x++) f(x, y); };
    const madez = Array.from({ length: 64 }, () => R() - 0.5), pas = (x) => { const f = x / 8, i = Math.floor(f), u = f - i; return madez[i & 63] * (1 - u) + madez[(i + 1) & 63] * u; };
    const okno = (x0, w, y0, h, okvir) => {   // a frame, panes with the sky in their upper half and a curtain's edge, the sill's light and its shadow under it
      prav(x0 - 3, x0 + w + 3, y0 - 3, y0 + h + 3, (x, y) => pt(x, y, okvir)); prav(x0 - 5, x0 + w + 5, y0 - 8, y0 - 4, (x, y) => pt(x, y, okvir, 0.62));
      prav(x0, x0 + w, y0, y0 + h, (x, y) => { const t = (y - y0) / h, n = Math.abs((x - x0) - w / 2) < 1.2; pt(x, y, n ? okvir : [0.16 + 0.2 * t, 0.2 + 0.24 * t, 0.25 + 0.28 * t], t > 0.93 ? 0.55 : (x - x0) % 40 < 5 ? 1.35 : 1); });
    };
    const vrata = (x0, y0) => { prav(x0 - 3, x0 + 41, y0, y0 + 82, (x, y) => pt(x, y, [0.86, 0.85, 0.8])); prav(x0, x0 + 38, y0, y0 + 79, (x, y) => pt(x, y, [0.3, 0.26, 0.22], (x - x0) % 19 < 2 ? 0.7 : 1)); };
    const M = 128 / 3.4, BELO = [0.93, 0.92, 0.88];   // (px to a metre up a wall)
    for (let y = 0; y < 128; y++) { const r = y % 8, t = 0.97 + R() * 0.05; for (let x = 0; x < S; x++) { const k = (r === 0 ? 0.68 : r === 1 ? 0.86 : r === 7 ? 0.98 : 0.92) * t * (1 + pas(x) * 0.05) * (y < 14 ? 0.86 : 1) * (y > 116 ? 0.68 : 1) + (R() - 0.5) * 0.03; pt(x, y, [k, k, k]); } }   // (boards of 21 cm; the shade under the eaves, the splashed foot)
    const vrsta = []; for (let k = 0; k < 4096; k++) vrsta.push(R());
    for (let y = 0; y < 128; y++) for (let x = 0; x < S; x++) { const r = y >> 2, z = (x + (r & 1) * 5) % S, b = vrsta[(r * 53 + Math.floor(z / 10)) & 4095], f = y % 4 === 0 || z % 10 === 0; const k = (f ? 1.12 : 0.82 + b * 0.32) * (1 + pas(x) * 0.08) * (y < 12 ? 0.84 : 1) * (y > 116 ? 0.68 : 1); pt(x, 128 + y, f ? [0.62, 0.45, 0.37] : OPEKA, k); }
    for (const o of [0, 128]) { for (const m of [1.1, 4.4, 10.2]) okno(m * 40, m === 4.4 ? 74 : 58, o + 1.05 * M, 1.2 * M, BELO); vrata(8.1 * 40, o + 2); }
    for (let y = 0; y < 128; y++) for (let x = 0; x < S; x++) { const e = x % 32, w = Math.sin(x / 8 * 6.2832) * 0.045, r = Math.max(0, pas(x * 3 + 40)) * 0.16 * (0.6 + 0.4 * Math.sin(y / 128 * 6.2832)), k = 0.87 + madez[(x >> 5) + 20] * 0.09 + w + (e < 2 ? -0.2 : e < 4 ? 0.07 : 0) + (y % 64 < 2 ? -0.1 : 0) + (R() - 0.5) * 0.04; pt(x, 256 + y, [k, k - r * 0.5, k - r]); }   // (sheets 0.8 m wide with their laps, streaks of rust)
    for (let y = 0; y < 114; y++) for (let x = 0; x < S; x++) { const e = x % 128, k = 0.86 + madez[(x >> 7) * 2 + 1] * 0.03 + pas(x) * 0.05 + (e < 2 || y < 3 ? -0.26 : y < 6 ? 0.05 : 0) + (R() - 0.5) * 0.025; pt(x, 384 + y, [k, k, k * 0.985]); }
    for (let m = 0; m < 4; m++) okno(m * 128 + 22, 84, 384 + 34, 48, [0.5, 0.52, 0.54]);   // (a level is 3.2 m = 112 px)
    prav(0, S, 498, 512, (x, y) => pt(x, y, [0.88, 0.88, 0.88]));
    const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  };
  const LES = [[0.93, 0.9, 0.82], [0.92, 0.92, 0.88], [0.86, 0.8, 0.66]], ZID = [[0.7, 0.42, 0.32], [0.62, 0.38, 0.3]], LOPA = [[0.86, 0.84, 0.78], [0.8, 0.8, 0.78], [0.66, 0.67, 0.68]], BELA = [0.9, 0.9, 0.89], STEKLO = [0.3, 0.42, 0.55], RAVNA = [0.62, 0.63, 0.66];
  const STREHE = [[0.62, 0.2, 0.14], [0.5, 0.54, 0.56], [0.3, 0.42, 0.34], [0.66, 0.68, 0.7], [0.72, 0.73, 0.75]], ZBLEDELA = [[0.47, 0.25, 0.2], [0.47, 0.5, 0.52], [0.34, 0.42, 0.36], [0.62, 0.64, 0.65], [0.66, 0.67, 0.68]];   // (the iron's colour when new, as the builders have it, and after years of sun)
  const NADSTROPJA = [[277, 358, 100, 4, 13.4], [-662.8, 1840.6, 20, 2, 7]];   // (building:levels: w306191909, w130102153: about where, how far round, the levels, the height over the floor)
  const ista = (C, o, c) => Math.abs(C[o] - c[0]) + Math.abs(C[o + 1] - c[1]) + Math.abs(C[o + 2] - c[2]) < 0.004;
  const hise = (ctx) => {
    const T = API.T, st = { sten: 0, streh: 0 }, g = new API.GB(true), stene = [], blizu = new Map();
    const pri = (x, z) => { const k = Math.round(x / 24) + ',' + Math.round(z / 24); let v = blizu.get(k); if (v === undefined) { const X = Math.round(x / 24) * 24, Z = Math.round(z / 24) * 24, i = T.nearestIdx(X, Z); blizu.set(k, v = Math.hypot(X - T.px[i], Z - T.pz[i]) < 140); } return v; };
    const nad = (x, z) => NADSTROPJA.find((n) => Math.hypot(x - n[0], z - n[1]) < n[2]);
    // one wall: its two ends at the foot, the heights of its foot and its top, the way out of it, the row of the picture, the tint
    const stena = (a, b, y0, y1, n, pas, c, dv) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ins = [(a[0] + b[0]) / 2 - n[0], (y0 + y1) / 2, (a[1] + b[1]) / 2 - n[2]], U = Math.max(1, Math.round(d / 3.2)) * 3.2 / SIR, u0 = pas === 'plosce' || pas === 'plocevina' ? 0 : ((Math.round(a[0] * 7 + a[1] * 3) % 4 + 4) % 4) * 0.25;   // (whole panels; the houses' windows start elsewhere on every wall)
      const kos = (h0, h1, V, C) => { g.quadO([a[0], h0, a[1]], [b[0], h0, b[1]], [b[0], h1, b[1]], [a[0], h1, a[1]], C, ins, V ? [[u0, V[0] / S], [u0 + (pas === 'plosce' ? U : d / SIR), V[0] / S], [u0 + (pas === 'plosce' ? U : d / SIR), V[1] / S], [u0, V[1] / S]] : [GOLO, GOLO, GOLO, GOLO]); };
      const V = PAS[pas], podstavek = [0.5, 0.48, 0.45];
      if (dv) { const [f, h] = dv, hi = y1 - h; if (hi > y0 + 0.05) kos(y0, hi, null, podstavek); for (let k = 0; k < f; k++) kos(hi + k * 3.2, hi + (k + 1) * 3.2, V, c); kos(hi + f * 3.2, y1, null, [c[0] * 0.93, c[1] * 0.93, c[2] * 0.93]); return; }
      if (pas === 'plocevina') { kos(y0, y0 + 0.5, null, podstavek); kos(y0 + 0.5, y1, V, c); return; }
      const f = y1 - y0 > 6.4 ? 2 : 1, dno = y1 - f * 3.2; if (dno > y0 + 0.05) kos(y0, dno, null, podstavek); for (let k = 0; k < f; k++) kos(Math.max(y0, dno + k * 3.2), dno + (k + 1) * 3.2, V, c);
    };
    const kosi = [...ctx.scen.map.values()].filter((o) => o.P.length && !o.A && !o.sw), proc = new Map();   // (which triangles go, chunk by chunk)
    const trik = (o, t) => { const P = o.P, a = t * 9; return [[P[a], P[a + 1], P[a + 2]], [P[a + 3], P[a + 4], P[a + 5]], [P[a + 6], P[a + 7], P[a + 8]]]; };
    for (const o of kosi) { const n = o.P.length / 9, ven = new Uint8Array(n); proc.set(o, ven);
      for (let t = 0; t < n; t++) { const k = t * 9, ny = Math.abs(o.N[k + 1]); if (ny > 0.05) continue;
        const C = o.C, le = LES.find((c) => ista(C, k, c)), zi = !le && ZID.find((c) => ista(C, k, c)), lo = !le && !zi && LOPA.find((c) => ista(C, k, c)), be = !le && !zi && !lo && ista(C, k, BELA), gl = !le && !zi && !lo && !be && ista(C, k, STEKLO); if (!le && !zi && !lo && !be && !gl) continue;
        const A = trik(o, t), x = (A[0][0] + A[1][0] + A[2][0]) / 3, z = (A[0][2] + A[1][2] + A[2][2]) / 3; if (!pri(x, z)) continue; const N = nad(x, z);
        if (gl) { if (N) ven[t] = 1; continue; } if (be && !N) continue;
        const N3 = [o.N[k], 0, o.N[k + 2]], c = zi ? zi.map((v, e) => v / OPEKA[e]) : le || lo || BELA, dv = t + 1 < n && ista(C, k + 9, le || zi || lo || BELA) && Math.abs(o.N[k + 9] - o.N[k]) + Math.abs(o.N[k + 11] - o.N[k + 2]) < 1e-3;
        const B = dv ? trik(o, t + 1) : [], Q = A.concat(B), y0 = Math.min(...Q.map((q) => q[1])), y1 = Math.max(...Q.map((q) => q[1])), dno = Q.filter((q) => q[1] < y0 + 0.02), vrh = Q.filter((q) => q[1] > y1 - 0.02);
        const a = Q[0], b = Q.reduce((p, q) => (Math.hypot(q[0] - a[0], q[2] - a[2]) > Math.hypot(p[0] - a[0], p[2] - a[2]) ? q : p), a), d = Math.hypot(b[0] - a[0], b[2] - a[2]);
        if (dv && dno.length + vrh.length === 6 && d > 1.5 && y1 - y0 > 2.9) {
          stena([a[0], a[2]], [b[0], b[2]], y0, y1, N3, le ? 'deske' : zi ? 'opeka' : lo ? 'plocevina' : 'plosce', c, be ? [N[3], N[4]] : null);
          stene.push([x, z, (b[0] - a[0]) / d, (b[2] - a[2]) / d, y1, d]); st.sten++; ven[t] = ven[t + 1] = 1; t++;
        } else if (!dv && d > 5 && y1 - y0 > 1.2 && !be) {   // the gable's end over the wall: the same colour as the wall under it
          const s = zi || c; g.tri(A[0], A[1], A[2], s, s, s, GOLO, GOLO, GOLO); ven[t] = 1; } } }
    // the roofs, only over the walls found above
    const hisa = (x, y, z) => { let n = null, e = 15 * 15; for (const s of stene) { const d = (s[0] - x) ** 2 + (s[1] - z) ** 2; if (d < e && y > s[4] - 1 && y < s[4] + 5) { e = d; n = s; } } return n; };
    for (const o of kosi) { const n = o.P.length / 9, ven = proc.get(o);
      for (let t = 0; t < n; t++) { const k = t * 9, ny = o.N[k + 1]; if (ven[t] || ny < 0.3) continue; const C = o.C, ravna = ista(C, k, RAVNA); let kt = -1, f = 1;
        if (!ravna) { let e = 0.09; STREHE.forEach((c, j) => { const q = (C[k] + C[k + 1] + C[k + 2]) / (c[0] + c[1] + c[2]), r = Math.abs(C[k] / q - c[0]) + Math.abs(C[k + 1] / q - c[1]) + Math.abs(C[k + 2] / q - c[2]); if (q > 0.72 && q < 1.16 && r < e) { e = r; kt = j; f = q; } }); if (kt < 0 || ny > 0.995) continue; }
        const A = trik(o, t), x = (A[0][0] + A[1][0] + A[2][0]) / 3, y = (A[0][1] + A[1][1] + A[2][1]) / 3, z = (A[0][2] + A[1][2] + A[2][2]) / 3; if (!pri(x, z)) continue; let H = hisa(x, y, z); if (!H) continue; if (!ravna && Math.max(Math.hypot(A[0][0] - A[1][0], A[0][2] - A[1][2]), Math.hypot(A[2][0] - A[1][0], A[2][2] - A[1][2]), Math.hypot(A[0][0] - A[2][0], A[0][2] - A[2][2])) < 5) continue;
        let ux = H[2], uz = H[3]; if (!ravna) { const l = Math.hypot(o.N[k], o.N[k + 2]) || 1; ux = -o.N[k + 2] / l; uz = o.N[k] / l; }   // (the sheets run down the slope)
        const c = ravna ? RAVNA : ZBLEDELA[kt], F = ravna ? 0.95 : 0.6 + 0.4 * f, cc = [c[0] * F * 1.08, c[1] * F * 1.08, c[2] * F * 1.08], uv = (p) => [(p[0] * ux + p[2] * uz) / SIR, (320 + clamp((p[0] * -uz + p[2] * ux - (H[0] * -uz + H[1] * ux)) * 3, -58, 58)) / S];
        g.tri(A[0], A[1], A[2], cc, cc, cc, uv(A[0]), uv(A[1]), uv(A[2])); ven[t] = 1; st.streh++; } }
    if (g.empty) return st;
    for (const o of kosi) { const ven = proc.get(o), n = ven.length; let w = 0; for (let t = 0; t < n; t++) { if (ven[t]) continue; if (w !== t) { for (let k = 0; k < 9; k++) { o.P[w * 9 + k] = o.P[t * 9 + k]; o.N[w * 9 + k] = o.N[t * 9 + k]; o.C[w * 9 + k] = o.C[t * 9 + k]; } if (o.U) for (let k = 0; k < 6; k++) o.U[w * 6 + k] = o.U[t * 6 + k]; } w++; }
      o.P.length = o.N.length = o.C.length = w * 9; if (o.U) o.U.length = w * 6; }
    const t = hiseTex(), m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ map: t, vertexColors: true })); ctx.out.ownTex.push(t); m.name = 'bt-hise'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); ctx.root.add(m); st.tri = g.P.length / 9; return st;
  };
  const base = L.extra;
  L.extra = function (ctx) { const r = (base ? base.call(this, ctx) : null) || {}; try { r.btHise = hise(ctx); } catch (e) { console.error('bathurst-hise:', e); } return r; };
})();
