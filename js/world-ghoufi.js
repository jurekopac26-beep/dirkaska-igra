/* =========================================================================
   WORLD — Ghoufi, Alžirija (theme 'ghoufi'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style; its own
   things in S.extra. Made by tools/nova-proga.mjs (the style from tools/predogled/proge.json).
   The road runs along the rim of the canyon, the canyon below it, 70-80 m deep (Copernicus DEM). Its own things, all within
   about 60 m of the road (the chase camera's band):
   - the old stone village on the canyon's wall below the road (s 465-735, about 17-26 % of the track, closest round the viewpoint at about 22 %):
     cubic houses of ochre stone stacked down the slope, flat roofs with a low lip, dark doorways and windows, some of them roofless ruins;
   - the river Oued Labiod on the canyon's floor (OSM way 335697911, width 60 m): a gravel bed and its water laid on the terrain (never digging it),
     on the terrain's lowest line near the OSM line (the DEM smooths the canyon: the OSM line lies on its slope in the game);
   - the palms of the oasis on the canyon's floor (the orchard of OpenStreetMap, way 520836757, and along the river's bed);
   - the dwellings cut into the canyon's wall under the rim (caves);
   - the dry stream that comes down to the river past the start (OSM way 1130916934, waterway=stream, intermittent=yes);
   - the rock faces, the retaining wall and the two car parks beside the road, along their OSM lines (cliffs, wall, parks);
   - the service road and the power line near the start (OSM ways 1014038882 and 1130916932), for the look only (card 310);
   - the viewpoint (OSM node 3135560243): a plain terrace on the rim with a low stone parapet round its canyon side, nothing else on it
     (decision 24. 12. 2026: OSM has the node only, no outline; the terrace, the houses and the caves are a marked assumption, docs/proge/ghoufi.md).
   No signs, inscriptions, statues or ornaments. The guardrails of the shared builder (S.rails) and the barrier line keep the cars on the road.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore) return;
  const STONE = [0.64, 0.5, 0.36], STONE2 = [0.55, 0.43, 0.31], STONE3 = [0.7, 0.58, 0.44], ROOF = [0.58, 0.47, 0.35], DARK = [0.12, 0.09, 0.07], DARK2 = [0.27, 0.21, 0.16], PAVE = [0.7, 0.64, 0.54];
  const TRUNK = [0.42, 0.34, 0.25], TRUNK2 = [0.33, 0.27, 0.2], FROND = [0.3, 0.42, 0.17], FROND2 = [0.42, 0.5, 0.2], DEAD = [0.55, 0.47, 0.3];
  const VX = 288.9, VZ = 491.7;   // (the viewpoint, in the track's metres: x east, z south)
  // the oasis on the canyon's floor (OSM: the orchard's outline near the road and the river's line)
  const ORCH = [[505.8, 495.6], [456.9, 447.7], [437.4, 392], [441.3, 325.5], [469.7, 312.8], [503.9, 321.6], [500, 270.8], [461.8, 261], [411, 273.7], [399.3, 288.6], [366, 282], [350.4, 319.7], [367, 344.1], [396.3, 416], [417.8, 484.9], [432, 545], [444.7, 569.5]];
  const RIVER = [[469.3, 224.8], [440, 228.8], [404.3, 224.8], [384.2, 248.3], [370, 259.3], [343.2, 280.1], [329.5, 335.3], [325.6, 374.9], [354.9, 415.7], [367.6, 448.2], [377.6, 498.8], [390.6, 518.9], [421.4, 532.1], [436.8, 560.2], [436.5, 596.6], [244.4, 709.8], [109.5, 648.2], [37.1, 650.2], [-41, 706]];

  // a house of the old village on the slope: a box from below the ground at its lowest corner to a little over its highest one (the houses step
  // down the wall, each roof under the next one up), a low lip round its flat earthen roof; a ruin roofless: its dark inside within the lip.
  // Dark openings on the three sides that are not against the slope (the frame's v > 0: down the slope)
  function house(g, x, z, w, d, rot, hTop, col, ruin, R, gH) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => [x + u * c - v * s, z + u * s + v * c], { box } = World.api;
    let lo = 1e9, hi = -1e9; for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) { const [px, pz] = P(u, v), y = gH(px, pz); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const y0 = lo - 1.2, y1 = hi + hTop, lip = ruin ? 0.9 + R() * 0.8 : 0.4, top = ruin ? y1 - lip + 0.25 : y1;
    box(g, x, y0, z, w, top - y0, d, rot, col, ruin ? DARK2 : ROOF, true);
    const lc = ruin ? col : STONE3;
    for (const [u, v, L, rr] of [[0, -d / 2 + 0.17, w, 0], [0, d / 2 - 0.17, w, 0], [-w / 2 + 0.17, 0, d - 0.7, Math.PI / 2], [w / 2 - 0.17, 0, d - 0.7, Math.PI / 2]]) {
      const [px, pz] = P(u, v), yb = ruin ? top - 0.2 : y1 - 0.05; box(g, px, yb, pz, L, (ruin ? y1 - (R() < 0.4 ? R() * lip * 0.7 : 0) : y1 + lip) - yb, 0.34, rot + rr, lc, ruin ? STONE2 : STONE3, true); }
    // the openings: a doorway and a window on the side down the slope, now and then a window on an end
    const inn = [x, (y0 + y1) / 2, z];
    const hole = (u, v, nu, nv, wd, yb, ht) => { const [ax, az] = P(u - nv * wd / 2, v + nu * wd / 2), [bx, bz] = P(u + nv * wd / 2, v - nu * wd / 2);
      const ox = (nu * c - nv * s) * 0.03, oz = (nu * s + nv * c) * 0.03;
      g.quadO([ax + ox, yb, az + oz], [bx + ox, yb, bz + oz], [bx + ox, yb + ht, bz + oz], [ax + ox, yb + ht, az + oz], DARK, inn); };
    const [fx, fz] = P(0, d / 2), yf = Math.max(y0 + 0.4, gH(fx, fz) - 0.2);
    if (yf + 2.3 < y1) hole(R() < 0.5 ? -w * 0.2 : w * 0.2, d / 2, 0, 1, 1, yf, 1.9);
    if (yf + 3.6 < y1) hole(R() < 0.5 ? w * 0.24 : -w * 0.26, d / 2, 0, 1, 0.7, yf + 2.6, 0.8);
    for (const sd of [-1, 1]) if (R() < 0.5) { const [ex, ez] = P(sd * w / 2, d * 0.1), ye = gH(ex, ez) + 0.7; if (ye + 1.2 < y1) hole(sd * w / 2, d * 0.1, sd, 0, 0.6, ye, 0.8); }
  }

  // a date palm: a leaning trunk (5 sides, darker at its foot), a crown of 8 arching fronds (each a creased blade, lit from above), a few dead ones hanging
  function palm(g, x, y, z, h, R) {
    if (World.vrste && World.vrste.posadi && World.vrste.posadi('datlja', x, y - 0.1, z, Math.min(4.6, 1.6 + 0.3 * h), h + 1.2, FROND)) g = new World.api.GB();   // (the palm itself: js/world-vrste.js; the old shape goes into a mesh nobody keeps, the draws from R stay in their order)
    const lean = R() * 0.12, la = R() * Math.PI * 2, tx = x + Math.cos(la) * lean * h, tz = z + Math.sin(la) * lean * h, ty = y + h, n = 5, r0 = 0.32, r1 = 0.22;
    for (let k = 0; k < n; k++) {
      const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
      const b0 = [x + Math.cos(a0) * r0, y - 0.3, z + Math.sin(a0) * r0], b1 = [x + Math.cos(a1) * r0, y - 0.3, z + Math.sin(a1) * r0];
      const t0 = [tx + Math.cos(a0) * r1, ty, tz + Math.sin(a0) * r1], t1 = [tx + Math.cos(a1) * r1, ty, tz + Math.sin(a1) * r1];
      g.quadO(b0, b1, t1, t0, TRUNK, [(x + tx) / 2, y + h / 2, (z + tz) / 2], null, [TRUNK2, TRUNK2, TRUNK, TRUNK]);
    }
    const top = [tx, ty + 0.3, tz], nf = 8, a00 = R() * Math.PI;
    for (let k = 0; k < nf; k++) {
      const a = a00 + k / nf * Math.PI * 2 + (R() - 0.5) * 0.4, L = h * (0.42 + R() * 0.12), ca = Math.cos(a), sa = Math.sin(a), wx = -sa * 0.55, wz = ca * 0.55;
      const mid = [tx + ca * L * 0.55, ty + 0.9 + R() * 0.4, tz + sa * L * 0.55], tip = [tx + ca * L, ty - 0.6 - R() * 0.8, tz + sa * L];
      const col = R() < 0.4 ? FROND2 : FROND, below = [mid[0], mid[1] - 3, mid[2]];
      g.triO(top, [mid[0] + wx, mid[1] - 0.25, mid[2] + wz], mid, col, below, col, col);
      g.triO(top, mid, [mid[0] - wx, mid[1] - 0.25, mid[2] - wz], col, below, col, col);
      g.triO(mid, [mid[0] + wx, mid[1] - 0.25, mid[2] + wz], tip, col, below, col, col);
      g.triO(mid, tip, [mid[0] - wx, mid[1] - 0.25, mid[2] - wz], col, below, col, col);
    }
    for (let k = 0; k < 2; k++) { const a = R() * Math.PI * 2, ca = Math.cos(a) * 0.5, sa = Math.sin(a) * 0.5;   // (the dead fronds, hanging down the trunk)
      g.quadO([tx + ca - sa * 0.3, ty, tz + sa + ca * 0.3], [tx + ca + sa * 0.3, ty, tz + sa - ca * 0.3], [tx + ca * 2 + sa * 0.2, ty - 2.2, tz + sa * 2 - ca * 0.2], [tx + ca * 2 - sa * 0.2, ty - 2.2, tz + sa * 2 + ca * 0.2], DEAD, [tx, ty - 1, tz]); }
  }

  const inPoly = (x, z, P) => { let a = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) a = !a; return a; };

  /* THE ROCK FACES, THE RETAINING WALL AND THE CAR PARKS (OpenStreetMap, in the track's metres; docs/proge/ghoufi-raziskava.md): the canyon's rim
     beside the road (way 1130863921, natural=cliff, 36 m from it at the nearest), the face over the bend (1130863922, 12 m), the wall that holds
     the rest area (1130863923, barrier=retaining_wall, 6 m) and the two car parks (1130863924 and 1130863920, amenity=parking). OSM's rule: the
     lower side is on the right of a cliff's and of a retaining wall's line. No source gives their heights or the car parks' surface. */
  const CLIFFS = [
    [[-104.4, 881.6], [-120.5, 828.5], [-126.4, 764.6], [-103.4, 704.7], [-75.1, 660.8], [-46.2, 632.6], [40.3, 579.5], [99.4, 577.5], [152.2, 588.2], [186.5, 591.7], [217.3, 584.8], [299.9, 616], [373.7, 661.8], [407.4, 685.2], [441.6, 686.2], [449.4, 665.7], [445, 630.1], [435, 614.6], [413.5, 575.8], [377.1, 524.6], [357.5, 487.6], [355.3, 472.3], [361.2, 446.2]],
    [[-261.8, 665.2], [-267.2, 695.9], [-272.6, 739.8], [-271.1, 772.9], [-280.9, 796.8], [-300.9, 812.9], [-314.1, 826], [-312.2, 833.3]]];
  const WALL = [[-193.1, 770.2], [-179.2, 780.7], [-149.4, 771], [-148.6, 758.8]];
  const PARKS = [
    [[-158.2, 749], [-148.6, 758.8], [-149.4, 771], [-179.2, 780.7], [-193.1, 770.2], [-178.5, 763.9], [-162.1, 755.1], [-158.2, 749]],
    [[-505, 870.3], [-496.2, 894.2], [-474.7, 926.1], [-507, 930.5], [-549.2, 886.4], [-535.6, 886.4], [-520.4, 882.3], [-510.1, 877.2], [-505, 870.3]]];
  // the dry stream (OSM way 1130916934, waterway=stream, intermittent=yes) from about 110 m of the road down to the river, 29 m from the road at the nearest
  const STREAM = [[-137.2, -226.0], [-103.4, -209.9], [-77.0, -180.7], [-64.6, -166.5], [-44.5, -141.2], [-36.0, -115.4], [-41.4, -74.0], [-22.3, -58.4], [-4.7, -50.1], [23.7, -25.7], [73.0, -31.1], [82.8, -20.4], [84.3, 10.8], [107.3, 28.4], [122.9, 41.0], [142.2, 46.6], [146.4, 68.1], [143.4, 85.6], [143.9, 103.6], [150.5, 115.6], [179.3, 117.5], [196.2, 127.5], [217.2, 143.8], [233.6, 174.5], [247.8, 183.5], [268.1, 168.9], [280.8, 162.1], [304.7, 165.3], [318.4, 179.9], [327.2, 194.8], [346.5, 218.9], [351.2, 226.2], [357.8, 237.2], [369.7, 259.3]];
  /* THE MAIN ROAD RN 31 (OSM way 1130842164, highway=primary, lanes=2), which the race's road leaves and comes back to: [width, points]. With it the race's
     own way (308263161) from the junction to the first drawn metre and from the last one to its end node, and the four one-way links there (457453460, 457453461,
     457453462, 457453464: highway=unclassified, oneway=yes). For the look only: no side roads for the physics, the traffic or the AI. OSM gives no
     widths, surfaces or markings: 7 m for the two lanes, 4.5 m for the links and the asphalt are assumed (0: the width of the race's road), no lines are drawn */
  const RN = [
    [7, [[-1287.5, -18.5], [-1235.8, -16.5], [-1165, -15.1], [-1087, -19.3], [-985.5, -21.7], [-965.1, -21.6], [-959, -21.6], [-937.5, -21.4], [-899.7, -21], [-833.2, -20.9], [-817.2, -21.8], [-801.3, -24.4], [-785.8, -29], [-743.4, -45.9], [-704.3, -62.1], [-664.6, -76.9], [-645.3, -82.2], [-632.4, -83.6], [-619.2, -84.1], [-593.9, -83.1], [-548.3, -81.1], [-501.2, -78.5], [-410.7, -75.7], [-393.1, -78.3], [-378.3, -82.9], [-363.6, -90.3], [-349.7, -98.6], [-313.1, -121.7], [-274.5, -141.4], [-256.1, -147.8], [-237.3, -152.1], [-204.7, -159.3], [-182.7, -161.3], [-164.1, -161.9], [-143, -162], [-122.2, -159.3], [-93, -157.6], [-63.7, -160.1], [-50.8, -162.8], [-35.5, -167.3], [24.1, -193.7], [57, -209.8], [90.7, -223.4]]],
    [0, [[-164.1, -161.9], [-150.2, -133.9], [-122.1, -103.9]]],
    [0, [[-947.8, 36], [-951.9, 28.7]]],
    [4.5, [[-985.5, -21.7], [-976.7, -11.5], [-967.8, 3.1], [-951.9, 28.7]]],
    [4.5, [[-965.1, -21.6], [-962.5, -4.9], [-951.9, 28.7]]],
    [4.5, [[-951.9, 28.7], [-956.1, 0.9], [-959, -21.6]]],
    [4.5, [[-951.9, 28.7], [-951.4, 15.6], [-950.6, 6.5], [-950, -3], [-944.3, -15.7], [-937.5, -21.4]]]];
  /* THE SERVICE ROAD AND THE POWER LINE (card 310, 23. 12. 2026; OpenStreetMap, fetched 23. 12. 2026, in the track's metres). The service road
     (way 1014038882, highway=service, 601 m, no surface or width in OSM): a track of trodden gravel SERVICE_W wide (an estimate), for the look only.
     The power line (way 1130916932, power=line, 635 m, five nodes; no voltage, cables or tower nodes in OSM): a steel tower on each of the way's
     nodes (assumed: OSM maps a line's nodes at its towers), PYLON_H high, one crossarm, three conductors (all estimates) */
  const SERVICE = [[335.7, -136.1], [312.4, -128.7], [307.3, -118.7], [302.9, -103.6], [298.0, -92.2], [288.7, -77.8], [279.4, -65.4], [271.6, -61.2], [261.3, -59.8], [248.3, -59.0], [237.3, -55.4], [227.8, -49.3], [216.5, -47.1], [205.5, -47.1], [189.8, -51.5], [177.4, -52.9], [167.3, -52.7], [161.5, -48.6], [157.3, -37.8], [153.9, -24.2], [153.9, -17.1], [156.6, -10.6], [160.7, -1.3], [163.4, 8.2], [169.0, 24.5], [175.2, 33.0], [184.2, 41.8], [198.4, 47.9], [224.6, 57.6], [240.2, 62.0], [252.2, 60.3], [262.3, 55.4], [273.3, 42.8], [281.6, 32.8], [289.7, 24.8], [313.2, 2.6], [317.6, -4.7], [319.0, -13.2], [321.2, -42.7], [323.2, -52.9], [328.3, -61.2], [373.5, -96.3]];
  const SERVICE_W = 3, TRACKCOL = [0.7, 0.63, 0.5];
  const POWER = [[-253.8, -65.6], [-242.0, -4.7], [-229.3, 134.1], [-213.6, 273.5], [-176.0, 564.3]];
  const PYLON_H = 18, ARM = 3.2, STEEL = [0.56, 0.57, 0.56], STEEL2 = [0.46, 0.47, 0.47], WIRE = [0.3, 0.31, 0.32];
  const ASPH = [0.3, 0.3, 0.31];
  // points about every `step` metres along a line: [x, z, the way's direction (unit)]
  function along(L, step) {
    const out = [];
    for (let i = 0; i + 1 < L.length; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / step));
      for (let k = 0; k < n + (i + 2 === L.length ? 1 : 0); k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n, (bx - ax) / l, (bz - az) / l]); }
    return out;
  }
  const nearLine = (L, x, z) => { let e = 1e9; for (let i = 0; i + 1 < L.length; i++) { const [ax, az] = L[i], dx = L[i + 1][0] - ax, dz = L[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); e = Math.min(e, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return e; };
  // past the barrier line on the road's either side by `m` metres (nothing here may stand where a car drives)
  function clearOf(x, z, m) { const A = World.api, T = A.T, n = A.vrNear(x, z); if (n.i < 0) return true; const i = n.i, d = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(d) > (d > 0 ? T.br[i] : T.bl[i]) + m; }

  // the same, or beyond either end of the race's road (nothing is drawn or driven there)
  function offRoad(x, z, m) { const T = World.api.T, e = T.N - 1; if ((x - T.px[0]) * T.tx[0] + (z - T.pz[0]) * T.tz[0] < 0 && Math.hypot(x - T.px[0], z - T.pz[0]) < 90) return true;
    if ((x - T.px[e]) * T.tx[e] + (z - T.pz[e]) * T.tz[e] > 0 && Math.hypot(x - T.px[e], z - T.pz[e]) < 90) return true; return clearOf(x, z, m); }

  /* a cliff on the smooth terrain (GLO-30 spreads its drop over a slope; the ground is not dug): along the OSM line the rock runs level from the
     line out to its low side and breaks off there down to the ground, so its height is the terrain's own fall over that reach (1.2 m or more, else
     no rock there; at most 7 m). In two beds, the lower one standing out, its edge uneven; its random numbers its own (the rest of the scenery stays) */
  const TOPS = [];   // (the rock faces' tops, drawn by river() in the textured mesh)
  function cliffs(ctx, placed) {
    const { scen } = ctx, A = World.api, gH = A.vrGround, R = A.rng(4171); let n = 0;
    TOPS.length = 0;
    // softer (card 308, 23. 12. 2026): the edge's reach, its crest and its bed are smoothed along the line (no saw teeth), the crest lies a little
    // under the ground's own level and every face takes the colour of the ground round it (ROCK_K of it: bare rock a shade darker), on the same line
    const ROCK_K = [0.9, 0.8, 0.86], sm = (V) => V.map((_, k) => { let t = 0, m = 0; for (let j = Math.max(0, k - 2); j <= Math.min(V.length - 1, k + 2); j++) { t += V[j]; m++; } return t / m; });
    for (const L of CLIFFS) {
      const P = along(L, 4), O = sm(P.map(() => 3.6 + R() * 4.2)), JA = sm(P.map(() => R())), JB = sm(P.map(() => R())), JM = sm(P.map(() => R())), Q = [];
      P.forEach(([x, z, tx, tz], k) => {
        const nx = -tz, nz = tx, o = O[k], j = (R() - 0.5) * 0.04, y0 = gH(x, z), lo = gH(x + nx * (o + 1.2), z + nz * (o + 1.2)), h = Math.min(7, y0 - lo);
        const free = clearOf(x, z, 1) && clearOf(x + nx * (o + 1.2), z + nz * (o + 1.2), 1) && !placed.some(p => Math.hypot(p[0] - x - nx * o / 2, p[1] - z - nz * o / 2) < p[2] + o / 2 + 1);
        const top = lo + h, mid = lo + h * (0.45 + JM[k] * 0.15), at = (d, y) => [x + nx * d, y, z + nz * d], G = (d) => ctx.gColAt(x + nx * d, z + nz * d);
        Q.push({ ok: free && h > 1.2, j, in: at(-3, lo), a: at(-0.5 + JA[k] * 2.4, top - 0.3), b: at(o * 0.92, top - 0.9 + JB[k] * 0.5), col: G(0), lip: G(o * 0.92), foot: G(o + 1.2), c: at(o, mid), d: at(o + 0.8, mid - 0.15), e: at(o + 1.2, lo - 0.8), x, z });
      });
      // a face at least four pieces long (16 m): a shorter one would be a loose slab on the slope
      for (let a = 0; a < Q.length; a++) { let b = a; while (b < Q.length && Q[b].ok) b++; if (b - a < 5) for (let k = a; k < b; k++) Q[k].ok = false; a = b; }
      for (let k = 1; k < Q.length; k++) { const q = Q[k - 1], p = Q[k];
        if (q.ok && p.ok) { const g = scen.get(p.x, p.z), in1 = [p.in[0], p.in[1] - 20, p.in[2]];
          const f = (Q, K) => Q.foot.map((v, i) => (v * 0.6 + Q.lip[i] * 0.4) * K + Q.j);   // (a face: the colour of the ground at its foot and at its lip)
          TOPS.push([q.a, p.a, p.b, q.b, [q.col, p.col, p.lip, q.lip], in1]);   // (its top is drawn by river() in the bed's mesh, with the ground's texture and slope: it showed as a pale band on the rim, 900-1100 m; 23. 12. 2026)
          g.quadO(q.b, p.b, p.c, q.c, f(p, ROCK_K[0]), p.in, null, [f(q, ROCK_K[0]), f(p, ROCK_K[0]), f(p, ROCK_K[1]), f(q, ROCK_K[1])]);
          g.quadO(q.c, p.c, p.d, q.d, f(p, ROCK_K[2]), in1, null, [f(q, ROCK_K[2]), f(p, ROCK_K[2]), f(p, ROCK_K[2]), f(q, ROCK_K[2])]);
          g.quadO(q.d, p.d, p.e, q.e, f(p, ROCK_K[1]), p.in, null, [f(q, ROCK_K[1]), f(p, ROCK_K[1]), p.foot, q.foot]); n++; }
      }
    }
    return n;
  }

  /* the rest area's retaining wall: courses of the local stone from under the ground on its low side up to the car park's level, a low coping on it */
  function wall(ctx) {
    const { scen } = ctx, A = World.api, gH = A.vrGround, R = A.rng(4172), P = along(WALL, 3); let n = 0;
    for (let k = 0; k + 1 < P.length; k++) { const [ax, az] = P[k], [bx, bz] = P[k + 1], l = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2, nx = -(bz - az) / l, nz = (bx - ax) / l;
      if (![[ax, az], [bx, bz]].every(([u, v]) => clearOf(u, v, 0.6))) continue;
      const top = Math.max(gH(x, z), gH(x - nx * 1.5, z - nz * 1.5)) + 0.45, lo = Math.min(gH(ax + nx, az + nz), gH(bx + nx, bz + nz), gH(x, z)) - 0.6, rot = Math.atan2(bz - az, bx - ax), j = (R() - 0.5) * 0.07, g = scen.get(x, z);
      A.box(g, x, lo, z, l + 0.1, top - lo, 0.5, rot, STONE2.map(v => v + j), STONE3, true);
      A.box(g, x, top, z, l + 0.12, 0.14, 0.66, rot, STONE3, STONE3, true); n++; }
    return n;
  }

  /* the car parks: their OSM outlines as trodden gravel laid on the ground, cell by cell (2.5 m, the terrain's cells halved), cut to
     the outline and to the road's edge, a little paler than the ground round them (worn by the tyres), the outline's own edge fading into it. Their level ground is the builder's (def.pulls) */
  function parks(ctx, g) {
    const { P } = ctx, A = World.api, gH = A.vrGround, C = 2.5; let n = 0;
    const cut = (Q, ax, c, sg) => { const o = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], da = sg * (a[ax] - c), db = sg * (b[ax] - c); if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
    for (const L of PARKS) {
      const Q = L.slice(0, -1), X = Q.map(p => p[0]), Z = Q.map(p => p[1]), x0 = P.G.x0 + Math.floor((Math.min(...X) - P.G.x0) / C) * C, z0 = P.G.z0 + Math.floor((Math.min(...Z) - P.G.z0) / C) * C;
      for (let x = x0; x < Math.max(...X); x += C) { const col = cut(cut(Q, 0, x, 1), 0, x + C, -1); if (col.length < 3) continue;
        for (let z = z0; z < Math.max(...Z); z += C) { const c = cut(cut(col, 1, z, 1), 1, z + C, -1); if (c.length < 3) continue;
          const f = ([u, v]) => { const m = A.vrNear(u, v); return m.i < 0 ? 9 : m.dd - 0.6; }, E = [];   // (the part beyond the road's edge)
          for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], fa = f(a), fb = f(b); if (fa >= 0) E.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); E.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
          if (E.length < 3) continue;
          const V = E.map(([u, v]) => [u, gH(u, v) + 0.07, v]), uv = E.map(([u, v]) => [u / 10, -v / 10]), below = [V[0][0], V[0][1] - 20, V[0][2]];
          const cc = E.map(([u, v]) => { const w = 0.15 + 0.4 * Math.min(1, nearLine(L, u, v) / 3), G = ctx.gColAt(u, v); return G.map((q, i) => (q + (PAVE[i] - q) * w) * 0.88); });
          for (let k = 1; k + 1 < V.length; k++) g.triO(V[0], V[k], V[k + 1], cc[0], below, cc[k], cc[k + 1], uv[0], uv[k], uv[k + 1]); n++; } }
    }
    return n;
  }

  /* THE RIVER (OSM way 335697911: waterway=river, width=60, the Oued Labiod), drawn on the game's terrain, never digging it. Copernicus GLO-30
     smooths the steep canyon: near the road the OSM line lies on the slope, the terrain's floor 60-100 m off it. So the river follows the lowest line
     of the terrain across the canyon near the OSM line (every 5 m the lowest ground within 120 m across, a small cost for the distance from the line;
     a median, then smoothed over ~60 m), on the floor: the ground within 3.5 m of its lowest, at most the OSM width (60 m). On it a gravel bed and
     the water, both laid on the terrain. ESA WorldCover 2021 (10 m) has no water on the canyon's floor (crops, grass and some bare ground along the
     OSM line, the oasis): the water is narrower than its cells, so it is a stream (WATER_W, an approximation: no source gives its width) along
     the floor's lowest line, in a gravel bed of the OSM width (BED_W 60), narrower where the terrain's floor is; the orchard's palms beside it.
     WATER_W 0: the water over the whole bed. */
  const WATER_W = 8, BED_W = 60, BED_UP = 0.25, WATER_UP = 0.45, GRAVEL = [0.66, 0.62, 0.55], SHAL = [0.66, 0.6, 0.42], DEEP = [0.48, 0.43, 0.3];   // (a shallow stream of a half-dry land, its water the colour of its silt: docs/proge/ghoufi-raziskava.md)
  const STREAM_W = 3;   // (no source gives the stream's width: an approximation, a narrow bed of gravel)
  let RL = null;   // this build's river (made in keepOut, before the trees; drawn in extra): rows { x, z, nx, nz, a, b } (the floor from a to b across)
  function riverLayout() {
    const A = World.api, gH = A.vrGround, P = [];
    for (let i = 0; i + 1 < RIVER.length; i++) { const [ax, az] = RIVER[i], [bx, bz] = RIVER[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 5));
      for (let k = 0; k < n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    P.push(RIVER[RIVER.length - 1]);
    const nrm = (Q, k, r) => { const a = Q[Math.max(0, k - r)], b = Q[Math.min(Q.length - 1, k + r)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; return [-tz / l, tx / l]; };
    const avg = (V, r) => V.map((_, k) => { let s = 0, n = 0; for (let j = Math.max(0, k - r); j <= Math.min(V.length - 1, k + r); j++) { s += V[j]; n++; } return s / n; });
    let O = P.map((p, k) => { const [nx, nz] = nrm(P, k, 3); let bo = 0, bc = 1e9;
      for (let o = -120; o <= 120; o += 2.5) { const c = gH(p[0] + nx * o, p[1] + nz * o) + 0.06 * Math.abs(o); if (c < bc) { bc = c; bo = o; } } return bo; });
    O = O.map((_, k) => { const w = O.slice(Math.max(0, k - 4), k + 5).sort((a, b) => a - b); return w[w.length >> 1]; });
    for (let r = 0; r < 3; r++) O = avg(O, 6);
    let C = P.map((p, k) => { const [nx, nz] = nrm(P, k, 3); return [p[0] + nx * O[k], p[1] + nz * O[k]]; });
    for (let r = 0; r < 2; r++) { const X = avg(C.map(c => c[0]), 3), Z = avg(C.map(c => c[1]), 3); C = X.map((x, k) => [x, Z[k]]); }
    const L = [C[0]]; let acc = 0;   // (the line again every 5 m)
    for (let k = 1; k < C.length; k++) { const [ax, az] = C[k - 1], [bx, bz] = C[k], d = Math.hypot(bx - ax, bz - az);
      for (let t = 5 - acc; t <= d; t += 5) L.push([ax + (bx - ax) * t / d, az + (bz - az) * t / d]); acc = (acc + d) % 5; }
    const rows = L.map((p, k) => { const [nx, nz] = nrm(L, k, 2), g = (o) => gH(p[0] + nx * o, p[1] + nz * o); let lo = 1e9;
      for (let o = -9; o <= 9; o += 3) lo = Math.min(lo, g(o));
      let a = -3, b = 3; while (a > -30 && g(a - 3) < lo + 3.5) a -= 3; while (b < 30 && g(b + 3) < lo + 3.5) b += 3;
      return { x: p[0], z: p[1], nx, nz, a, b }; });
    const As = avg(avg(rows.map(r => r.a), 3), 3), Bs = avg(avg(rows.map(r => r.b), 3), 3);
    const h = BED_W ? BED_W / 2 : 1e9;
    rows.forEach((r, k) => { r.a = Math.min(Math.max(As[k], -h), -4); r.b = Math.max(Math.min(Bs[k], h), 4); });
    return rows;
  }
  // how far (x, z) is out of the river's bed (negative: in it), from the nearest row
  const bedOut = (x, z) => { let e = 1e9; for (const r of RL) { const m = (r.a + r.b) / 2, d = Math.hypot(x - r.x - r.nx * m, z - r.z - r.nz * m) - (r.b - r.a) / 2; if (d < e) e = d; } return e; };
  function keepOut(push) {
    RL = riverLayout();
    for (let k = 0; k < RL.length; k += 2) { const r = RL[k], m = (r.a + r.b) / 2; push(r.x + r.nx * m, r.z + r.nz * m, (r.b - r.a) / 2 + 3); }
    for (const L of CLIFFS) for (const [x, z] of along(L, 6)) push(x, z, 5);
    for (const [x, z] of along(WALL, 3)) push(x, z, 2);
    for (const [x, z] of along(STREAM, 3)) push(x, z, STREAM_W / 2 + 0.8);
    for (const L of PARKS) for (const [x, z] of along(L, 4)) push(x, z, 3);
    for (const [x, z] of along(SERVICE, 3)) if (clearOf(x, z, SERVICE_W / 2 + 2)) push(x, z, SERVICE_W / 2 + 0.8);
    for (const [x, z] of POWER) if (clearOf(x, z, 4)) push(x, z, 3);
    for (const [w0, L] of RN) for (const [x, z] of along(L, 4)) { const w = w0 || 2 * World.api.T.w; if (offRoad(x, z, w / 2 + 2)) push(x, z, w / 2 + 1); }
  }
  function river(ctx, tex) {
    const { root, out, P } = ctx, A = World.api, gH = A.vrGround, n = RL.length, TL = A.VRC * A.VRT;
    // only over the full terrain tiles (5 m cells: vrGround is exactly their surface; the coarse ring's 10 m cells would cover the ribbon)
    const full = (x, z) => A.vrTileOn(Math.floor((x - P.G.x0) / TL), Math.floor((z - P.G.z0) / TL)) === 1;
    const near = RL.map(r => [r.a - 5, r.b + 5].every(o => full(r.x + r.nx * o, r.z + r.nz * o)) && full(r.x + r.nx * (r.a + r.b) / 2, r.z + r.nz * (r.a + r.b) / 2));
    const jit = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s) - 0.5; };
    const strip = (g, cols, up, col, uvS) => {   // a ribbon over the rows: cols(r) the offsets across, col(r, j, x, z) the colour
      const row = (r) => cols(r).map((o, j) => { const x = r.x + r.nx * o, z = r.z + r.nz * o; return { p: [x, gH(x, z) + up, z], c: col(r, j, x, z), u: [x / uvS, -z / uvS] }; });
      let P0 = row(RL[0]);
      for (let k = 1; k < n; k++) { const P1 = row(RL[k]);
        if (near[k] && near[k - 1]) for (let j = 0; j + 1 < P0.length; j++) g.quadUp(P0[j].p, P0[j + 1].p, P1[j + 1].p, P1[j].p, [P0[j].c, P0[j + 1].c, P1[j + 1].c, P1[j].c], [P0[j].u, P0[j + 1].u, P1[j + 1].u, P1[j].u]);
        P0 = P1; }
    };
    const NB = 10, NG = 14, add = (g, mat) => { if (g.empty) return 0; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); return 1; };
    // the bed: gravel (BED_W about the lowest line, at most the floor; a point every ~4 m across, on the terrain's 5 m cells), its outer 5 m blending into the terrain's own colour
    const bed = new A.GB(true);
    strip(bed, (r) => [r.a - 5].concat(Array.from({ length: NG + 1 }, (_, j) => r.a + (r.b - r.a) * j / NG), [r.b + 5]), BED_UP,
      (r, j, x, z) => j === 0 || j === NG + 2 ? ctx.gColAt(x, z) : GRAVEL.map(v => v + jit(x, z) * 0.08), 10);
    // the dry stream's bed: STREAM_W of gravel along the OSM line, 1 m on either side of it blending into the ground (laid on it, not dug; no water: intermittent)
    let nS = 0, Q0 = null;
    for (const [x, z, tx, tz] of along(STREAM, 2.5)) {
      const h = (STREAM_W + jit(x, z)) / 2, Q = [-h - 1, -h, 0, h, h + 1].map((o, j) => { const u = x - tz * o, v = z + tx * o; return { p: [u, gH(u, v) + (j === 0 || j === 4 ? 0.04 : 0.12), v], c: j === 0 || j === 4 ? ctx.gColAt(u, v) : GRAVEL.map(k => k * (j === 2 ? 0.92 : 1) + jit(u, v) * 0.07), u: [u / 10, -v / 10] }; });
      if (!full(x, z) || !clearOf(x, z, h + 2) || (RL && bedOut(x, z) < 0)) { Q0 = null; continue; }
      if (Q0) { for (let j = 0; j < 4; j++) bed.quadUp(Q0[j].p, Q0[j + 1].p, Q[j + 1].p, Q[j].p, [Q0[j].c, Q0[j + 1].c, Q[j + 1].c, Q[j].c], [Q0[j].u, Q0[j + 1].u, Q[j + 1].u, Q[j].u]); nS++; }
      Q0 = Q; }
    // RN 31 and its links: ribbons on the terrain, in the bed's mesh, the outer metre fading into the ground
    let nRN = 0;
    const wid = (w) => w || 2 * A.T.w, onRN = (u, v, own) => RN.some(([w, L]) => L !== own && nearLine(L, u, v) < wid(w) / 2);
    for (const [w, L] of RN) { let R0 = null; const h = wid(w) / 2;
      for (const [x, z, tx, tz] of along(L, 2.5)) {
        if (!full(x, z) || !offRoad(x, z, h + 2)) { R0 = null; continue; }
        const Q = [-h - 1, -h, -h / 2, 0, h / 2, h, h + 1].map((o, j) => { const u = x - tz * o, v = z + tx * o, e = (j === 0 || j === 6) && !onRN(u, v, L); return { p: [u, gH(u, v) + (j === 0 || j === 6 ? 0.04 : 0.14), v], c: e ? ctx.gColAt(u, v) : ASPH, u: [u / 10, -v / 10] }; });
        if (R0) { for (let j = 0; j < 6; j++) bed.quadUp(R0[j].p, R0[j + 1].p, Q[j + 1].p, Q[j].p, [R0[j].c, R0[j + 1].c, Q[j + 1].c, Q[j].c], [R0[j].u, R0[j + 1].u, Q[j + 1].u, Q[j].u]); nRN++; }
        R0 = Q; } }
    // the service road (OSM way 1014038882): a gravel track on the terrain, in the bed's mesh, its outer metre fading into the ground; two paler wheel ruts
    let nSv = 0, V0 = null;
    for (const [x, z, tx, tz] of along(SERVICE, 2.5)) {
      const h = SERVICE_W / 2;
      if (!full(x, z) || !clearOf(x, z, h + 2) || (RL && bedOut(x, z) < 0)) { V0 = null; continue; }
      const Q = [-h - 1, -h, -h * 0.45, 0, h * 0.45, h, h + 1].map((o, j) => { const u = x - tz * o, v = z + tx * o, G = ctx.gColAt(u, v), e = j === 0 || j === 6, k = j === 2 || j === 4 ? 1.05 : j === 3 ? 0.9 : 0.97;
        return { p: [u, gH(u, v) + (e ? 0.04 : 0.12), v], c: e ? G : TRACKCOL.map((t, i) => (t * 0.6 + G[i] * 0.4) * k + jit(u, v) * 0.05), u: [u / 10, -v / 10] }; });
      if (V0) { for (let j = 0; j < 6; j++) bed.quadUp(V0[j].p, V0[j + 1].p, Q[j + 1].p, Q[j].p, [V0[j].c, V0[j + 1].c, Q[j + 1].c, Q[j].c], [V0[j].u, V0[j + 1].u, Q[j + 1].u, Q[j].u]); nSv++; }
      V0 = Q; }
    // the rock faces' tops: the ground's colour, texture and slope (the terrain's own normal at each corner, so the sun lights them as the ground beside them: a level ledge shone as a pale band on the shaded rim)
    const gN = (v) => { const dx = (gH(v[0] + 2.5, v[2]) - gH(v[0] - 2.5, v[2])) / 5, dz = (gH(v[0], v[2] + 2.5) - gH(v[0], v[2] - 2.5)) / 5, l = Math.hypot(dx, 1, dz); return [-dx / l, 1 / l, -dz / l]; };
    for (const [a, b, c, d, cols, inn] of TOPS) { const V = [a, b, c, d], N = V.map(gN), U = V.map(v => [v[0] / 10, -v[2] / 10]);
      for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) bed.triON(V[i], V[j], V[k], N[i], N[j], N[k], inn, cols[i], cols[j], cols[k], U[i], U[j], U[k]); }
    const nP = parks(ctx, bed);   // (the car parks in the same mesh: the same gravel's texture, no draw call of their own)
    // the water: the whole bed (WATER_W 0) or WATER_W metres on the lowest line; shallow at its edges, deeper inside
    const wat = new A.GB(true), wa = (r) => WATER_W ? Math.min(WATER_W, r.b - r.a - 2) : r.b - r.a - 2;
    strip(wat, (r) => { const h = wa(r) / 2, m = Math.max(r.a + h + 1, Math.min(r.b - h - 1, 0)); return Array.from({ length: NB + 1 }, (_, j) => m - h + 2 * h * j / NB); }, WATER_UP,
      (r, j) => { const t = Math.min(1, Math.min(j, NB - j) / (WATER_W ? 3 : 2)); return [0, 1, 2].map(i => SHAL[i] + (DEEP[i] - SHAL[i]) * t); }, 14);
    const off = (f) => ({ polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f * 2 });
    // the shared water texture is sea blue and would tint the silt to turquoise: only its ripples (the brightness) are used, the colour is SHAL and DEEP
    const wMat = new THREE.MeshPhongMaterial(Object.assign({ map: tex.water, vertexColors: true, shininess: 50, specular: 0x24303a }, off(-4)));
    wMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= sqrt(dot(texture2D(map, vUv).rgb, vec3(0.2126, 0.7152, 0.0722)) / 0.47);'); };
    wMat.customProgramCacheKey = () => 'ghoufi-mulj';
    const nm = add(bed, new THREE.MeshLambertMaterial(Object.assign({ map: A.vrGritTex(), vertexColors: true }, off(-2))))
      + add(wat, wMat);
    if (!wat.empty) out.dyn.water = tex.water;
    return { meshes: nm, stream: nS, parks: nP, rn31: nRN, service: nSv };
  }

  /* the power line (OSM way 1130916932): a steel tower on each node of the way (four legs drawn as a tapering shaft, a crossarm, three
     insulators), three conductors sagging between them (8 pieces a span, thin ribbons seen from the side and from above). No tower where a car
     drives (none is nearer than 60 m to the road); in the scenery's chunks, no draw call of its own */
  function power(ctx) {
    const { scen, exclPush } = ctx, A = World.api, gH = A.vrGround, tops = []; let nT = 0, nW = 0;
    const beam = (g, a, b, r, col) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1; let ux = -dz, uz = dx; const ul = Math.hypot(ux, uz); if (ul < 1e-6) { ux = 1; uz = 0; } else { ux /= ul; uz /= ul; }
      const vx = (dy * uz) / l, vy = (dz * ux - dx * uz) / l, vz = (-dy * ux) / l, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const c = (p, su, sv) => [p[0] + (ux * su + vx * sv) * r, p[1] + vy * sv * r, p[2] + (uz * su + vz * sv) * r];
      for (const [s0, t0, s1, t1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.quadO(c(a, s0, t0), c(a, s1, t1), c(b, s1, t1), c(b, s0, t0), col, m); };
    POWER.forEach(([x, z], k) => {
      if (!clearOf(x, z, 4)) { tops.push(null); return; }
      const p = POWER[Math.max(0, k - 1)], q = POWER[Math.min(POWER.length - 1, k + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l, ax = -tz, az = tx;
      const y = Math.min(gH(x, z), gH(x + 1.5, z), gH(x - 1.5, z), gH(x, z + 1.5), gH(x, z - 1.5)) - 0.5, g = scen.get(x, z), H = y + 0.5 + PYLON_H;
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(g, [x + (ax * su + tx * sv) * 1.5, y, z + (az * su + tz * sv) * 1.5], [x + (ax * su + tx * sv) * 0.3, H, z + (az * su + tz * sv) * 0.3], 0.09, STEEL);
      for (const f of [0.3, 0.62, 0.86]) { const r = 1.5 - 1.2 * f, yy = y + (H - y) * f, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([su, sv]) => [x + (ax * su + tx * sv) * r, yy, z + (az * su + tz * sv) * r]);
        for (let i = 0; i < 4; i++) beam(g, C[i], C[(i + 1) % 4], 0.06, STEEL2); }
      beam(g, [x - ax * ARM, H - 1.6, z - az * ARM], [x + ax * ARM, H - 1.6, z + az * ARM], 0.11, STEEL);
      for (const u of [-ARM, ARM]) beam(g, [x + ax * u, H - 1.6, z + az * u], [x, H - 0.1, z], 0.05, STEEL2);
      const T = [-ARM + 0.15, 0, ARM - 0.15].map((u) => [x + ax * u, H - (u ? 2.5 : 1.0), z + az * u]);
      T.forEach((t, i) => { if (i !== 1) beam(g, [t[0], H - 1.6, t[2]], t, 0.07, [0.62, 0.68, 0.64]); });   // (the insulators; the middle conductor on the tower's top)
      tops.push(T); exclPush(x, z, 3); nT++;
    });
    for (let k = 1; k < tops.length; k++) { const P = tops[k - 1], Q = tops[k]; if (!P || !Q) continue;
      for (let m = 0; m < 3; m++) { const a = P[m], b = Q[m], L = Math.hypot(b[0] - a[0], b[2] - a[2]), sag = L * L / 8 / 1500, ox = -(b[2] - a[2]) / L * 0.05, oz = (b[0] - a[0]) / L * 0.05, wr = 0.05;
        for (let i = 0; i < 8; i++) { const pt = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t], p0 = pt(i / 8), p1 = pt((i + 1) / 8), g = scen.get((p0[0] + p1[0]) / 2, (p0[2] + p1[2]) / 2), mx = (p0[0] + p1[0]) / 2, mz = (p0[2] + p1[2]) / 2;
          for (const sd of [-1, 1]) g.quadO(p0, p1, [p1[0], p1[1] + wr * 2, p1[2]], [p0[0], p0[1] + wr * 2, p0[2]], WIRE, [mx + ox * 200 * sd, p0[1], mz + oz * 200 * sd]);
          g.quadO([p0[0] - ox, p0[1] + wr, p0[2] - oz], [p1[0] - ox, p1[1] + wr, p1[2] - oz], [p1[0] + ox, p1[1] + wr, p1[2] + oz], [p0[0] + ox, p0[1] + wr, p0[2] + oz], WIRE, [mx, p0[1] + 10, mz]); }
        nW++; } }
    return { towers: nT, wires: nW };
  }

  /* THE LANDMARK, one replaceable function (decision 15. 11. 2026, docs/odlocitve.md, PR #701: the main landmark will come from Blender as a .glb in
     assets/landmarks/): the old stone village on the canyon's wall. To swap it, replace this function's body with the model's placement; it returns the
     footprints it took ([x, z, r]) and keeps the scenery out of them with exclPush. Called first in extra (the random draws of the rest follow it). */
  function landmark(ctx, roadAt) {
    const { scen, R, exclPush } = ctx, A = World.api, T = A.T, gH = A.vrGround;
    /* the village: spots on the canyon's side of the road, 24-62 m out, 6-48 m under the road, on the wall (steep), clustered round the viewpoint */
    const S0 = T.startS + 465, S1 = T.startS + 735, placed = [];
    for (let s = S0; s < S1; s += 3.5) {
      const i = T.idx(s), dv = Math.hypot(T.px[i] - VX, T.pz[i] - VZ), dens = dv < 70 ? 0.9 : dv < 140 ? 0.6 : 0.35;
      for (const side of [-1, 1]) for (let d = 22 + R() * 4; d < 62; d += 4.5 + R() * 2.5) {
        if (R() > dens) continue;
        const x = T.px[i] + T.nx[i] * side * d + (R() - 0.5) * 3, z = T.pz[i] + T.nz[i] * side * d + (R() - 0.5) * 3, [rd, ry] = roadAt(x, z), g0 = gH(x, z);
        if (rd < 19 || g0 > ry - 5 || g0 < ry - 50 || A.vrSlope(x, z) < 0.4) continue;
        const w = 3.4 + R() * 2.6, dd = 3.2 + R() * 2;
        if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + Math.max(w, dd) * 0.5 + 0.4)) continue;
        // the house faces down the slope: its frame's v along the fall of the ground
        const gx = gH(x + 2, z) - gH(x - 2, z), gz = gH(x, z + 2) - gH(x, z - 2), ang = Math.atan2(-gz, -gx), k = R(), j = (R() - 0.5) * 0.06;
        const col = (k < 0.45 ? STONE : k < 0.8 ? STONE2 : STONE3).map(v => v + j);
        house(scen.get(x, z), x, z, w, dd, ang - Math.PI / 2, 0.8 + R() * 1.8, col, R() < 0.4, R, gH);
        placed.push([x, z, Math.max(w, dd) * 0.5]); exclPush(x, z, Math.max(w, dd) * 0.75);
      }
    }
    return placed;
  }

  /* the dwellings cut into the soft rock under the rim (the public descriptions of the site: the houses turn into troglodyte dwellings higher
     up the wall, under the rim; docs/proge/ghoufi-raziskava.md): s 610-735 after the start line, on the canyon's side of the road, 20-44 m out,
     3-26 m under the road, on the steep ground. Each a dark opening in the slope facing down it, a stone lintel over it and a low
     walled front of the local stone beside it (a part of them only the bare opening). Assumed: the size, the number and the place of each */
  function caves(ctx, roadAt, placed) {
    const { scen, R, exclPush } = ctx, A = World.api, T = A.T, gH = A.vrGround, { box } = A, got = [];
    for (let s = T.startS + 610; s < T.startS + 735; s += 4) {
      const i = T.idx(s);
      for (const side of [-1, 1]) for (let d = 20 + R() * 3; d < 44; d += 5 + R() * 3) {
        if (R() > 0.45) continue;
        const x = T.px[i] + T.nx[i] * side * d + (R() - 0.5) * 2, z = T.pz[i] + T.nz[i] * side * d + (R() - 0.5) * 2, [rd, ry] = roadAt(x, z), g0 = gH(x, z);
        if (rd < 18 || g0 > ry - 3 || g0 < ry - 26 || A.vrSlope(x, z) < 0.35) continue;
        if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 2.2) || got.some(p => Math.hypot(p[0] - x, p[1] - z) < 4.5)) continue;
        // down the slope (the opening looks out of it), and across it (the opening's width)
        let gx = gH(x + 1.5, z) - gH(x - 1.5, z), gz = gH(x, z + 1.5) - gH(x, z - 1.5); const gl = Math.hypot(gx, gz) || 1; gx /= -gl; gz /= -gl;
        const ux = -gz, uz = gx, w = 1.4 + R() * 1.2, h = 1.5 + R() * 0.6, y = g0 + 0.1, o = 0.35, g = scen.get(x, z);
        const a = [x - ux * w / 2 + gx * o, y, z - uz * w / 2 + gz * o], b = [x + ux * w / 2 + gx * o, y, z + uz * w / 2 + gz * o];
        g.quadO(a, b, [b[0], y + h, b[2]], [a[0], y + h, a[2]], DARK, [x - gx * 2, y + h / 2, z - gz * 2]);
        const rot = Math.atan2(uz, ux);
        box(g, x + gx * (o + 0.15), y + h, z + gz * (o + 0.15), w + 0.6, 0.35, 0.45, rot, STONE2, STONE3, true);   // (the lintel)
        if (R() < 0.65) { const sd = R() < 0.5 ? -1 : 1, L = 0.9 + R() * 1.4, cx = x + ux * sd * (w / 2 + L / 2) + gx * (o + 0.1), cz = z + uz * sd * (w / 2 + L / 2) + gz * (o + 0.1);
          box(g, cx, gH(cx, cz) - 0.6, cz, L, h + 0.6 + R() * 0.5, 0.5, rot, STONE, STONE3, true); }   // (the walled front beside it)
        got.push([x, z]); exclPush(x, z, 2.5);
      }
    }
    return got.length;
  }

  function extra(ctx, tex) {
    const { scen, R, exclPush } = ctx, A = World.api, T = A.T, gH = A.vrGround;
    // the road's height and distance near (x, z): the nearest of the track's samples
    const roadAt = (x, z) => { let bd = 1e9, bi = 0; for (let i = 0; i < T.N; i += 2) { const d = Math.hypot(T.px[i] - x, T.pz[i] - z); if (d < bd) { bd = d; bi = i; } } return [bd, T.hy[bi], bi]; };

    const placed = landmark(ctx, roadAt), nCaves = caves(ctx, roadAt, placed);
    const nCliff = cliffs(ctx, placed), nWall = wall(ctx);
    const nRiver = river(ctx, tex);
    const nPow = power(ctx);

    /* the palms of the oasis: on the canyon's floor (over 50 m under the road), in the orchard or along the river's bed (not in it), within about
       150 m of the road */
    let np = 0;
    for (let k = 0; k < 2600 && np < 260; k++) {
      const x = -24 + R() * 520, z = 210 + R() * 520;
      const inO = inPoly(x, z, ORCH), dr = RL ? bedOut(x, z) : 1e9; if ((!inO && dr > 20) || dr < 2) continue;
      const [rd, ry] = roadAt(x, z); if (rd > 150 || rd < 30) continue;
      const y = gH(x, z); if (y > ry - 45) continue;
      palm(scen.get(x, z), x, y, z, 7 + R() * 7, R); np++;
    }

    /* the viewpoint: a plain terrace on the rim and its low parapet on the canyon's side; no benches, no furniture (no source for any: 24. 12. 2026) */
    {
      const [, ry, bi] = roadAt(VX, VZ), { box } = A, g = scen.get(VX, VZ);
      // the canyon's side: away from the road's sample
      const ax = VX - T.px[bi], az = VZ - T.pz[bi], al = Math.hypot(ax, az) || 1, ox = ax / al, oz = az / al, rot = Math.atan2(oz, ox) + Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot);
      // (the terrace's frame: u along the road, v towards it, so the canyon is at -v; the floor 5 cm over the highest ground under it)
      let y = ry - 1.2; for (let u = -5.5; u <= 5.5; u += 0.5) for (let v = -3.25; v <= 3.25; v += 0.5) y = Math.max(y, gH(VX + u * c - v * s, VZ + u * s + v * c));
      y += 0.05;
      box(g, VX, y - 3, VZ, 11, 3, 6.5, rot, STONE2, PAVE, true);
      for (const [u, v, L, rr] of [[0, -3.05, 11, 0], [-5.3, 0, 6.1, Math.PI / 2], [5.3, 0, 6.1, Math.PI / 2]]) {
        box(g, VX + u * c - v * s, y, VZ + u * s + v * c, L, 0.85, 0.5, rot + rr, STONE, STONE3, true); }
      exclPush(VX, VZ, 10);
    }
    ctx.out.ghoufi = { houses: placed.length, caves: nCaves, cliffs: nCliff, wall: nWall, parks: nRiver.parks, stream: nRiver.stream, rn31: nRiver.rn31, service: nRiver.service, pylons: nPow.towers, wires: nPow.wires, palms: np, river: RL ? RL.length : 0, riverMeshes: nRiver.meshes };
    if (World.ext.ghoufiDan) World.ext.ghoufiDan(ctx);   // the race day beside the road (js/world-ghoufi-dan.js)
    if (World.ext.goreRob) World.ext.goreRob(ctx, 'ghoufi');   // (the roadside ground from the chase camera: js/world-chase-bt11.js)
  }

  World.ext.ghoufi = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 1717, snow: 'none',
    road: { line: 'none' },
    ground: { grass: [0.62, 0.52, 0.37], forest: [0.46, 0.42, 0.3], shrub: [0.52, 0.47, 0.33], built: [0.6, 0.53, 0.42], rock: [0.66, 0.53, 0.39], dry: [0.72, 0.62, 0.46] },
    trees: { kinds: ['broad'], forest: 0, open: 0 },
    rockCols: [[0.66, 0.54, 0.4], [0.6, 0.48, 0.35], [0.7, 0.58, 0.44], [0.56, 0.45, 0.33]],   // (card 309, 23. 12. 2026: the boulders ochre, as the ground round them; no source gives a single rock's colour)
    poles: null,   // (no snow poles beside a road at 720 m on the edge of the Sahara)
    skiers: 0, nets: false, snowbanks: false,
    animals: [],
    fans: 0.1,
    keepOut,
    extra: (ctx) => extra(ctx, tex),
  });
})();
