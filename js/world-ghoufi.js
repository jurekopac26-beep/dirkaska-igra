/* =========================================================================
   WORLD — Ghoufi, Alžirija (theme 'ghoufi'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style; its own
   things in S.extra. Made by tools/nova-proga.mjs (the style from tools/predogled/proge.json).
   The road runs along the rim of the canyon, the canyon below it, 70-80 m deep (Copernicus DEM). Its own things, all within
   about 60 m of the road (the chase camera's band):
   - the old stone village on the canyon's wall below the road (s 465-735, about 17-26 % of the track, closest round the viewpoint at about 22 %):
     cubic houses of ochre stone stacked down the slope, flat roofs with a low lip, dark doorways and windows, some of them roofless ruins;
   - the river Oued Labiod on the canyon's floor (OSM way 335697911, width 60 m): a stream, its gravel and the gardens beside it,
     painted on the terrain's own triangles (never digging it),
     on the terrain's lowest line near the OSM line (the DEM smooths the canyon: the OSM line lies on its slope in the game);
   - the oasis on the canyon's floor (the orchard of OpenStreetMap, way 520836757, and along the river's bed): palms, fruit trees, thickets;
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
  const STONE = [0.64, 0.54, 0.43], STONE2 = [0.56, 0.475, 0.385], STONE3 = [0.7, 0.61, 0.49], DARK = [0.12, 0.09, 0.07], PAVE = [0.68, 0.62, 0.52];
  const VX = 288.9, VZ = 491.7;   // (the viewpoint, in the track's metres: x east, z south)
  // the oasis on the canyon's floor (OSM: the orchard's outline near the road and the river's line)
  const ORCH = [[505.8, 495.6], [456.9, 447.7], [437.4, 392], [441.3, 325.5], [469.7, 312.8], [503.9, 321.6], [500, 270.8], [461.8, 261], [411, 273.7], [399.3, 288.6], [366, 282], [350.4, 319.7], [367, 344.1], [396.3, 416], [417.8, 484.9], [432, 545], [444.7, 569.5]];
  const RIVER = [[469.3, 224.8], [440, 228.8], [404.3, 224.8], [384.2, 248.3], [370, 259.3], [343.2, 280.1], [329.5, 335.3], [325.6, 374.9], [354.9, 415.7], [367.6, 448.2], [377.6, 498.8], [390.6, 518.9], [421.4, 532.1], [436.8, 560.2], [436.5, 596.6], [244.4, 709.8], [109.5, 648.2], [37.1, 650.2], [-41, 706]];

  // a house of the old village on the slope, noted for village(): its floor plan, from under the ground at its lowest corner to a little over its
  // highest one (the houses step down the wall, each roof under the next one up)
  function house(x, z, w, d, rot, hTop, col, ruin, R, gH, at) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => [x + u * c - v * s, z + u * s + v * c];
    let lo = 1e9, hi = -1e9; for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) { const [px, pz] = P(u, v), y = gH(px, pz); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const y1 = hi + hTop, [fx, fz] = P(0, d / 2), yf = Math.max(lo - 0.8, gH(fx, fz) - 0.2);
    // (the draws of the first version's boxes, used up: every later house, cave and palm stays in its place)
    if (ruin) { R(); for (let k = 0; k < 4; k++) if (R() < 0.4) R(); }
    if (yf + 2.3 < y1) R(); if (yf + 3.6 < y1) R(); R(); R();
    VAS.list.push(Object.assign({ x, z, w, d, rot, lo, hi, y1, yf, col, ruin }, at));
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
     widths, surfaces or markings: 7 m for the two lanes, 4.5 m for the links and the asphalt are assumed (0: the width of the race's road), no lines are drawn on them */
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
     line out to its low side and breaks off there down to the ground, so its height is the terrain's own fall over that reach (0.9 m or more, else
     no rock there). In three beds, each lower one standing out, its edge uneven; its random numbers its own (the rest of the scenery stays) */
  const RIMS = [];   // (its sections in pairs, drawn by rims() in the skin's mesh: the same rock, texture and light as the slope round it)
  function cliffs(ctx, placed) {
    const A = World.api, gH = A.vrGround, R = A.rng(4171); let n = 0;
    RIMS.length = 0;
    // the top is the slope above it running on a little flatter, in the ground's own colour, light and marl, so that it is no pale band beside it (decision 308); the
    // edge runs smoothly along the line, a little broken in blocks of 2-8 m (each with its own reach, height and ledges), and only its last metre is bare rock
    const sm = (V, w) => V.map((_, k) => { let t = 0, m = 0; for (let j = Math.max(0, k - w); j <= Math.min(V.length - 1, k + w); j++) { t += V[j]; m++; } return t / m; });
    for (const L of CLIFFS) {
      const P = along(L, 2), O = sm(P.map(() => 3.2 + R() * 4.4), 3), JA = sm(P.map(() => R()), 1), Q = []; let left = 0, bo = 0, bh = 0, b1 = 0.5, b2 = 0.5, bl = 1;
      const GU = sm(P.map(([x, z, tx, tz]) => Math.min(1.1, Math.max(0, (gH(x + tz * 4, z - tx * 4) - gH(x - tz * 2, z + tx * 2)) / 6))), 2);   // how steeply the ground falls across the line
      P.forEach(([x, z, tx, tz], k) => {
        if (left-- <= 0) { left = 1 + Math.floor(R() * 3.5); bo = (R() - 0.5) * 1.1; bh = (R() - 0.5) * 0.36; b1 = 0.2 + R() * 0.8; b2 = 0.2 + R() * 0.9; bl = 0.93 + R() * 0.1; }
        const nx = -tz, nz = tx, g = GU[k], o = O[k] + bo, far = o + 0.4 + b1 + b2, y0 = gH(x, z), lo = gH(x + nx * far, z + nz * far), T = (d) => y0 + bh - 0.55 * g * Math.max(0, d), e = T(o) - 0.22 - R() * 0.2, h = e - lo;
        const free = clearOf(x, z, 1) && clearOf(x + nx * far, z + nz * far, 1) && !placed.some(p => Math.hypot(p[0] - x - nx * o / 2, p[1] - z - nz * o / 2) < p[2] + o / 2 + 1);
        const at = (d, y) => [x + nx * d, y, z + nz * d], G = (d, l) => { const c = ctx.gColAt(x + nx * d, z + nz * d); return [c[0] * l, c[1] * l, c[2] * l]; }, d0 = -0.9 + JA[k] * 1.9, c1 = G(o, bl), c2 = G(far, bl), cm = c1.map((v, i) => (v + c2[i]) / 2), ms = -A.sstep(0.33, 0.75, g);
        // from the back of its top over the edge down its three beds to its foot in the ground; n: the light of the slope for the top's own points (its fall per metre), s: the ground's marl there, running out to the bare edge
        Q.push({ ok: free && h > 0.9, in: at(-3, lo), nx, nz, v: [at(d0, T(d0) - 0.28), at(o * 0.5, T(o * 0.5) - R() * 0.1), at(o - 0.5, T(o - 0.5) - 0.04), at(o, e), at(o + 0.12, e - h * 0.38), at(o + 0.12 + b1, e - h * 0.4 - 0.1), at(o + 0.2 + b1, e - h * 0.72), at(o + 0.2 + b1 + b2, e - h * 0.75 - 0.1), at(far, lo - 0.9)],
          n: [g, g * (0.86 + R() * 0.16), g * (0.76 + R() * 0.2)], s: [ms, ms * 0.8, 0.03], c: [G(d0, 1), G(o * 0.5, 0.5 + bl * 0.5), G(o - 0.5, bl), c1, cm, cm, cm, c2, c2], st: [0, 0, 0.08, 1, 0.1, 1, 0.1, 1], k: [[1, 1], [1, 1], [1, 0.96], [1.06, 0.8], [0.86, 1.04], [1.06, 0.8], [0.86, 1.03], [1.05, 0.8]] });
      });
      // a face at least 16 m long: a shorter one would be a loose slab on the slope
      for (let a = 0; a < Q.length; a++) { let b = a; while (b < Q.length && Q[b].ok) b++; if (b - a < 9) for (let k = a; k < b; k++) Q[k].ok = false; a = b; }
      for (let k = 1; k < Q.length; k++) if (Q[k - 1].ok && Q[k].ok) { RIMS.push([Q[k - 1], Q[k]]); n++; }
    }
    return n;
  }

  /* the rest area's retaining wall: rubble from under the ground on its low side up to the car park's level, a low coping of single stones on it */
  function wall(ctx) {
    const A = World.api, gH = A.vrGround, Q = A.rng(4172), P = along(WALL, 1.5), runs = [[]]; let n = 0;
    P.forEach(([x, z], k) => { const [ax, az] = P[Math.max(0, k - 1)], [bx, bz] = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l;
      if (!clearOf(x, z, 0.6)) { runs.push([]); return; }
      runs[runs.length - 1].push([x, z, Math.max(gH(x, z), gH(x - nx * 1.5, z - nz * 1.5)) + 0.42 + (Q() - 0.5) * 0.06, Math.min(gH(x + nx, z + nz), gH(x, z)) - 0.6]); });
    for (const L of runs) if (L.length > 1) { dry(vasAt(L[0][0], L[0][1]), L, 0.55, tone(WALLC, 0.84), true, Q); n += L.length - 1; }
    return n;
  }

  /* the car parks: their OSM outlines as trodden gravel laid on the ground, cell by cell (2.5 m, the terrain's cells halved), cut to
     the outline and to the road's edge, a little paler than the ground round them (worn by the tyres), the outline's own edge fading into it. Their level ground is the builder's (def.pulls) */
  /* signed distance past the barrier line on the point's own side of the road (metres; below 0 where a car drives) */
  const past = (x, z) => { const T = World.api.T, n = World.api.vrNear(x, z); return n.i < 0 ? 99 : Math.abs(n.lat) - (n.lat > 0 ? T.br[n.i] : T.bl[n.i]); };
  let PAD = null; const ss = (a, b, v) => World.api.sstep(a, b, v);
  function padPlan() {
    PAD = PARKS.map((Q) => { const E = [], X = Q.map(p => p[0]), Z = Q.map(p => p[1]);
      for (let i = 0; i + 1 < Q.length; i++) if (past((Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2) > 1.6) E.push([Q[i], Q[i + 1]]);
      return { Q, E, b: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)] }; });
  }
  // how much of a car park's gravel lies at a point, 0 ... 1 (the rock, the stones and the plants keep off it); PADE: how far in from the outline
  let PADE = 0;
  function padAt(x, z) {
    PADE = 0; if (!PAD) return 0;
    for (const { Q, E, b } of PAD) {
      if (x < b[0] || x > b[1] || z < b[2] || z > b[3] || past(x, z) < -0.6) continue;
      const drop = World.api.vrGround(x, z) - World.api.T.hy[World.api.vrNear(x, z).i]; let inn = false;
      for (let i = 0, j = Q.length - 2; i < Q.length - 1; j = i++) if ((Q[i][1] > z) !== (Q[j][1] > z) && x < (Q[j][0] - Q[i][0]) * (z - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) inn = !inn;
      if (!inn) continue;
      PADE = 1e9; for (const L of E) PADE = Math.min(PADE, nearLine(L, x, z));
      return ss(0, 1.8, PADE) * ss(-1.5, -0.6, drop);
    }
    return 0;
  }
  function parks(ctx) {
    const A = World.api, T = A.T, gH = A.vrGround, W = [-0.5, 0.35, 1.2, 2.2, 3.4, 4.8, 6.4, 8, 9.6, 11.2, 12.8, 14.4, 16, 17.6, 19.2, 20.8, 22.4], p = [], c = [], u = [], I = []; let n = 0;
    const put = (x, y, z, col, a) => { p.push(x, y, z); c.push(col[0], col[1], col[2], a); u.push(x / 10, -z / 10); return p.length / 3 - 1; };
    for (const { Q } of PAD) {
      const m = A.vrNear((Q[0][0] + Q[3][0]) / 2, (Q[0][1] + Q[3][1]) / 2), i0 = m.i, sd = m.lat > 0 ? 1 : -1, st = Math.max(1, Math.round(1.6 * T.N / T.len)), rows = [];
      const at = (i, q) => { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + q); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; };
      // (its height: the ground's, and next to the road filled up to the road's own)
      const hgt = (i, x, z, q, e) => { const g = gH(x, z) + 0.07; return g + Math.max(0, T.hy[i] + 0.02 - 0.02 * Math.max(0, q) - g) * (1 - ss(2, 8, q)) * ss(0, 2.4, e); };
      for (let i = Math.max(0, i0 - st * 32); i <= Math.min(T.N - 1, i0 + st * 32); i += st) {
        let any = 0; const row = W.map((q) => { const [x, z] = at(i, q), a = padAt(x, z), e = PADE; any = Math.max(any, a); const G = ctx.gColAt(x, z), k = 1.0 + 0.07 * (vn(x / 7, z / 7) - 0.5); return { x, z, a: a * ss(-0.5, 0.35, q) * (0.3 + 0.7 * ss(0.4, 4.6, e)), y: hgt(i, x, z, q, e), c: G.map((g, j) => (g * 0.5 + PAVE[j] * 0.5) * [1.0, 1.01, 1.04][j] * k) }; });
        rows.push(any > 0.02 ? { i, V: row.map(v => put(v.x, v.y, v.z, v.c, v.a)), a: row.map(v => v.a) } : null);
      }
      for (let r = 0; r + 1 < rows.length; r++) { const a = rows[r], b = rows[r + 1]; if (!a || !b) continue;
        for (let k = 0; k + 1 < W.length; k++) { if (a.a[k] + a.a[k + 1] + b.a[k] + b.a[k + 1] < 0.02) continue; const q = [a.V[k], a.V[k + 1], b.V[k + 1], b.V[k]]; if (sd < 0) I.push(q[0], q[2], q[1], q[0], q[3], q[2]); else I.push(q[0], q[1], q[2], q[0], q[2], q[3]); n++; } }
      // the wheels' tracks: in from the road, round and out again, a little paler where the dust is packed, broken up by the shader's grain
      const R = rows.filter(Boolean); if (R.length < 8) continue;
      for (const [f0, f1, dq] of [[0.06, 0.94, 3.2], [0.2, 0.86, 6.6]]) for (const w of [-0.78, 0.78]) { let L = null;
        for (let r = Math.round(f0 * (R.length - 1)), r1 = Math.round(f1 * (R.length - 1)), ra = r; r <= r1; r++) { const t = (r - ra) / (r1 - ra), q = -0.2 + dq * Math.pow(Math.sin(Math.PI * t), 0.7) + w, i = R[r].i;
          const V = [-0.42, 0, 0.42].map((d) => { const [x, z] = at(i, q + d), a = padAt(x, z), e = PADE, G = ctx.gColAt(x, z); return put(x, hgt(i, x, z, q + d, e) + 0.02, z, G.map((g, j) => (g * 0.4 + PAVE[j] * 0.6) * 1.13), d ? 0 : 0.58 * a * ss(-0.5, 0.8, q)); });
          if (L) for (let k = 0; k < 2; k++) { const s = [L[k], L[k + 1], V[k + 1], V[k]]; if (sd < 0) I.push(s[0], s[2], s[1], s[0], s[3], s[2]); else I.push(s[0], s[1], s[2], s[0], s[2], s[3]); }
          L = V; } }
    }
    if (!I.length) return 0;
    const g = new THREE.BufferGeometry(), X = rockTex(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals(); wideAttr(g);
    const mat = new THREE.MeshLambertMaterial({ map: A.vrGritTex(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    // the ground's own stones (STONY) go on under the gravel's thin edge and lie pressed in flat where the tyres have packed it
    mat.onBeforeCompile = (sh) => { sh.uniforms.ghT = { value: X.t }; sh.uniforms.ghG0 = { value: X.h };
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D ghT; uniform sampler2D ghG0; varying vec2 vGh;').replace('#include <color_fragment>', `#include <color_fragment>
#ifdef USE_MAP
  vec2 ghP = vUv * 10.0;   // metres: x, -z
  ${STONY}
  vec4 ghA = texture2D( ghT, ghP / 7.0 + 0.13, ${LB} ); float ghS = diffuseColor.a;
  diffuseColor.a = smoothstep( 0.22, 0.86, ghS * 1.3 + ( ghA.b - 0.5 ) * 0.8 + ( ghRu.g - 0.5 ) * 0.5 ) * smoothstep( 0.0, 0.2, ghS );
  diffuseColor.rgb *= mix( 0.7 + 0.62 * ghRu.g, 0.56 + 0.92 * ghRu.g, 0.7 * ghEs ) * ( 1.0 + 0.24 * ( ghA.b - 0.5 ) + 0.3 * ( vGh.y - 0.5 ) );
  diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, ${GSAT} );
#endif`); wideVert(sh); };
    const kP = 'ghoufi-prod-lo'; mat.customProgramCacheKey = () => kP;
    const o = new THREE.Mesh(g, mat); o.name = 'prod'; o.receiveShadow = true; o.renderOrder = 1; o.matrixAutoUpdate = false; ctx.root.add(o);
    return n;
  }

  /* THE RIVER (OSM way 335697911: waterway=river, width=60, the Oued Labiod), drawn on the game's terrain, never digging it. Copernicus GLO-30
     smooths the steep canyon: near the road the OSM line lies on the slope, the terrain's floor 60-100 m off it. So the river follows the lowest line
     of the terrain across the canyon near the OSM line (every 5 m the lowest ground within 120 m across, a small cost for the distance from the line;
     a median, then smoothed over ~60 m), on the floor: the ground within 3.5 m of its lowest, at most the OSM width (60 m). On it the painted
     floor (floorMap below). ESA WorldCover 2021 (10 m) has no water on the canyon's floor (crops, grass and some bare ground along the
     OSM line, the oasis): the water is narrower than its cells, so it is a stream (WATER_W, an approximation: no source gives its width) along
     the floor's lowest line, in a gravel bed of the OSM width (BED_W 60), narrower where the terrain's floor is; the gardens and palms beside it. */
  const WATER_W = 8, BED_W = 60, GRAVEL = [0.66, 0.62, 0.55];   // (a shallow stream of a half-dry land, its water the colour of its silt: docs/proge/ghoufi-raziskava.md)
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
  // how far (x, z) is out of the river's bed (negative: in it), from the nearest row; the rows are kept in cells of 16 m, each with the rows that come within 24 m of it (none: 1e9)
  let BQ = null, BQL = null;
  const bedOut = (x, z) => {
    if (BQL !== RL) { BQ = new Map(); BQL = RL; for (const r of RL) { const m = (r.a + r.b) / 2, X = r.x + r.nx * m, Z = r.z + r.nz * m, d = (r.b - r.a) / 2 + 24;
      for (let i = Math.floor((X - d) / 16); i <= Math.floor((X + d) / 16); i++) for (let j = Math.floor((Z - d) / 16); j <= Math.floor((Z + d) / 16); j++) { const k = i * 4096 + j, c = BQ.get(k); if (c) c.push(r); else BQ.set(k, [r]); } } }
    let e = 1e9; const c = BQ.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)); if (!c) return e;
    for (const r of c) { const m = (r.a + r.b) / 2, d = Math.hypot(x - r.x - r.nx * m, z - r.z - r.nz * m) - (r.b - r.a) / 2; if (d < e) e = d; } return e; };
  function keepOut(push) {
    RL = riverLayout();
    for (let k = 0; k < RL.length; k += 2) { const r = RL[k], m = (r.a + r.b) / 2; push(r.x + r.nx * m, r.z + r.nz * m, (r.b - r.a) / 2 + 3); }
    for (const L of CLIFFS) for (const [x, z] of along(L, 6)) push(x, z, 5);
    for (const [x, z] of along(WALL, 3)) push(x, z, 2);
    for (const [x, z] of along(STREAM, 3)) push(x, z, STREAM_W / 2 + 0.8);
    padPlan(); for (const L of PARKS) for (const [x, z] of along(L, 3)) if (padAt(x, z) > 0 || PADE > 0) push(x, z, 1.5);
    for (const [x, z] of along(SERVICE, 3)) if (clearOf(x, z, SERVICE_W / 2 + 2)) push(x, z, SERVICE_W / 2 + 0.8);
    for (const [x, z] of POWER) if (clearOf(x, z, 4)) push(x, z, 3);
    for (const [w0, L] of RN) for (const [x, z] of along(L, 4)) { const w = w0 || 2 * World.api.T.w; if (offRoad(x, z, w / 2 + 2)) push(x, z, w / 2 + 1); }
  }
  /* the canyon's floor: the stream winding in its gravel, bars and side arms, an older bank on either side with the gardens' plots under the
     palms. One painted map (a point every ~0.55 m) on the terrain's own triangles, drawn a second time (the same corners, so it lies on them
     exactly, on the coarse tiles too): r = metres inside the water, g = light and shade (in the water: how broken it is), b = how far inside the
     painted floor (under 0.5: the terrain itself shows), a = gravel, earth, green. From the sources: the bed's width (OSM), where the floor is
     green and where bare (GREEN below); the stream's course in its bed, its width, the bars and the plots' shapes are an approximation */
  const FLOOR = { N: 1024, R: 58, plan: null, trees: [], t: null };
  const hsh = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
  /* where the floor is green: the share of the ground that plants cover, in tenths, for cells of 10 m (a letter: that many cells in a row with none).
     Measured, not assumed: NDVI of the median of seven clear Sentinel-2 L2A scenes (summers 2024, 2025, 2026; 0.11 bare ground, 0.55 full cover; contains
     modified Copernicus Sentinel data 2024, 2025, 2026). The gardens are a belt in the first bend, its widest part at the belt's end; the second bend is bare */
  const GREEN = 'S1111101111/Q113323224422323/P12333343112223334/P45321221b12465/O4642010111c2553/O441011111321b124/O6301221013311110013/O53012211246522432/N411132212389935852/N30124211259996664321/N1033212226898543232/M3004312223479743223/M4003224432246532223/M2012248732343321/M1011245531222321/M1a122321113222/L121a32321122321/L141a24432122221/M4210027641122212/M3320014552342122/M24310025744522332/N3621014644322322/N5741002543222212/N463200245322221/O4212014532331/O311310554332001/O310110464322101/O411a375322111/P2220016753312201/P22200148852233211/P321a2696434332201/P22b24885444322023/Q21a14787896322334/R1b25899994335434/W14799998666423/W158998986884211/W189999869964231/Y7999976995623/Y4999975899843/Y2999569999732/n11H498389988833/i345631111001C144369977976/g3233221d11C12357755789/f2111m1z1265335889/e11b1k32z143246999/d2a1n11s1e11345899/c410011r11r11b1443687/b310011011011111j101r1c13377/00432022122222122111121g11011v2356/00220121123211111012221j1112a1q136/0221022112112111111212111i1111111n11002/2121021111111111111101111l1111011o1/10101101111011121110011o1110021h11/0110210111a1143100221q11011/020021001c1222101011q1353/0101211f1021b1o1028972d11/1001211g1k1h11499731b121a1/a1101c11z169932111101220011/0021011c11r1f4851122221122111/0011011a1u1f122111232211/a1111a32E11b111/c11L1011011';
  let greenA = null;
  function green(x, z) {   // 0 to 1, smooth between the cells
    if (!greenA) { greenA = GREEN.split('/').map(r => { const o = new Float32Array(67); let i = 0; for (const c of r) { const k = c.charCodeAt(0); if (k < 58) o[i++] = (k - 48) / 10; else i += k > 96 ? k - 94 : k - 36; } return o; }); }
    const u = (x + 75) / 10, v = (z - 195) / 10, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; if (i < 0 || i > 65 || j < 0 || j > greenA.length - 2) return 0;
    const p = greenA[j], q = greenA[j + 1]; return (p[i] * (1 - a) + p[i + 1] * a) * (1 - b) + (q[i] * (1 - a) + q[i + 1] * a) * b;
  }
  function floorPlan() {   // every metre along the stream: its middle c and half width w, the gravel from g0 to g1, the bed from a to b
    const A = World.api, R = A.rng(4191), n = RL.length, S = 5 * (n - 1);
    const wob = (L) => { const q = Array.from({ length: 64 }, R); return (s) => { const t = s / L, i = Math.floor(t), f = t - i, g = f * f * (3 - 2 * f); return q[i & 63] * (1 - g) + q[(i + 1) & 63] * g; }; };
    const w1 = wob(61), w2 = wob(23), w3 = wob(34), w4 = wob(27), w5 = wob(31), F = {}; for (const k of ['x', 'z', 'nx', 'nz', 'a', 'b', 'c', 'w', 'g0', 'g1']) F[k] = new Float32Array(S + 2);
    const b0 = new Float32Array(S + 2), b1 = new Float32Array(S + 2);
    for (let s = 0; s < S + 2; s++) {
      const q = Math.min(n - 1.001, s / 5), k = q | 0, t = q - k; for (const i of ['x', 'z', 'nx', 'nz', 'a', 'b']) F[i][s] = RL[k][i] + (RL[k + 1][i] - RL[k][i]) * t;
      const w = F.w[s] = (0.5 + 0.62 * w3(s)) * WATER_W / 2, c = F.c[s] = Math.max(F.a[s] + w + 4, Math.min(F.b[s] - w - 4, 7.5 * (2 * w1(s) - 1) + 2.8 * (2 * w2(s) - 1)));
      const bare = (o) => 14 * Math.max(0, 1 - green(F.x[s] + F.nx[s] * o, F.z[s] + F.nz[s] * o) / 0.15);   // (no green beside the stream: a wide bed of gravel)
      b0[s] = bare(c - w - 14); b1[s] = bare(c + w + 14); }
    const soft = (V, s) => { let v = 0, m = 0; for (let j = Math.max(0, s - 24); j < Math.min(S + 2, s + 25); j++) { const q = 25 - Math.abs(j - s); v += V[j] * q; m += q; } return v / m; };   // (its width changes gradually)
    for (let s = 0; s < S + 2; s++) { const c = F.c[s], w = F.w[s]; F.g0[s] = Math.max(F.a[s], c - w - 2.5 - 6.5 * w4(s) - soft(b0, s)); F.g1[s] = Math.min(F.b[s], c + w + 2.5 + 6.5 * w5(s) + soft(b1, s)); }
    const arms = []; for (let s = 25 + R() * 40; s < S - 60; s += 95 + R() * 70) arms.push([s, 42 + R() * 60, R() < 0.5 ? -1 : 1, 5 + R() * 5, 0.55 + R() * 0.7]);
    const g = (k, s) => { const q = Math.max(0, Math.min(S, s)), i = q | 0; return F[k][i] + (F[k][i + 1] - F[k][i]) * (q - i); };
    const at = (s, o) => [g('x', s) + g('nx', s) * o, g('z', s) + g('nz', s) * o];
    // the metre along the stream and the distance across it of a place
    const so = (x, z) => { let e = 1e9, K = 0, U = 0, V = 1; for (let k = 0; k + 1 < n; k++) { const a = RL[k], b = RL[k + 1], dx = b.x - a.x, dz = b.z - a.z, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))), px = x - a.x - dx * u, pz = z - a.z - dz * u, d = px * px + pz * pz; if (d < e) { e = d; K = k; U = u; V = pz * dx - px * dz; } } return [5 * (K + U), e < 1e9 ? Math.sign(V) * Math.sqrt(e) : 1e9]; };
    // a garden's plot: rows of them beside the gravel, 6.4 m deep and about 11 m long; m = metres inside its border
    const plots = new Map(), PD = 6.4, PL = 11;
    const plot = (s, side, f) => { const t = Math.floor(f / PD), sh = 7 * hsh(t, side, 1), J = (i) => i + 0.4 * (hsh(i, t, side) - 0.5), u = s / PL + sh; let i = Math.floor(u); if (u < J(i)) i--; else if (u > J(i + 1)) i++;
      const key = (i * 16 + t) * 2 + (side > 0 ? 1 : 0); let p = plots.get(key);
      if (!p) { const sc = (i + 0.5 - sh) * PL, e = side > 0 ? g('g1', sc) : g('g0', sc), [x, z] = at(sc, e + side * PD * (t + 0.5)), h = hsh(i, t, side + 5);
        const near = (2 * green(x, z) + green(x - 14, z) + green(x + 14, z) + green(x, z - 14) + green(x, z + 14)) / 6;   // (green round about too: a single tree makes no garden)
        plots.set(key, p = { on: Math.abs(e + side * PD * (t + 1)) < FLOOR.R - 4 && sc > 4 && sc < S - 4 && h < (near - 0.2) * 3 && A.vrSlope(x, z) < 0.42, kind: hsh(i, t, side + 9), tone: hsh(i, t, side + 13) }); }
      p.m = Math.min((u - J(i)) * PL, (J(i + 1) - u) * PL, f - PD * t, PD * (t + 1) - f); return p; };
    return FLOOR.plan = { F, S, arms, g, at, so, plot };
  }
  // what grows on the floor: [kind, x, z, size]; the palms of extra()'s loop are in the list already
  function floorGround(ctx) {   // where the terrain goes on for 30 m all round: a tree on its very edge stands against nothing, as if in the sky
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const r of RL) { x0 = Math.min(x0, r.x - 48); x1 = Math.max(x1, r.x + 48); z0 = Math.min(z0, r.z - 48); z1 = Math.max(z1, r.z + 48); }
    const n = 160, W = Math.max(x1 - x0, z1 - z0), on = new Uint8Array(n * n), e = W / n; FLOOR.B = [x0, z0, W];
    for (const m of ctx.out.ground.children) { const p = m.geometry.attributes.position.array, I = m.geometry.index.array, b = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere);
      if (b.center.x + b.radius < x0 || b.center.x - b.radius > x0 + W || b.center.z + b.radius < z0 || b.center.z - b.radius > z0 + W) continue;
      for (let k = 0; k < I.length; k += 3) { const [ax, az, bx, bz, cx, cz] = [I[k], I[k + 1], I[k + 2]].flatMap(i => [(p[i * 3] - x0) / e, (p[i * 3 + 2] - z0) / e]), D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (!D) continue;
        for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 0.5)); j < n && j + 0.5 <= Math.max(az, bz, cz); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)); i < n && i + 0.5 <= Math.max(ax, bx, cx); i++) {
          const u = ((i + 0.5 - ax) * (cz - az) - (cx - ax) * (j + 0.5 - az)) / D, v = ((bx - ax) * (j + 0.5 - az) - (i + 0.5 - ax) * (bz - az)) / D; if (u >= -0.01 && v >= -0.01 && u + v <= 1.01) on[j * n + i] = 1; } } }
    const at = (x, z) => { const i = Math.floor((x - x0) / e), j = Math.floor((z - z0) / e); return i >= 0 && j >= 0 && i < n && j < n && on[j * n + i] === 1; };
    FLOOR.solid = (x, z) => { for (let q = 0; q < 8; q++) if (!at(x + 30 * Math.cos(q * 0.785), z + 30 * Math.sin(q * 0.785))) return false; return at(x, z); };
  }
  function grove() {
    const A = World.api, gH = A.vrGround, R = A.rng(4192), P = FLOOR.plan, L = FLOOR.trees;
    const put = (kind, want, tries, size, off, gap) => { let n = 0;
      for (let k = 0; k < tries && n < want; k++) {
        const s = R() * P.S, side = R() < 0.5 ? -1 : 1, f = off(R), o = side > 0 ? P.g('g1', s) + f : P.g('g0', s) - f, [x, z] = P.at(s, o), q = R(), h = size(R);
        if (q > (green(x, z) - 0.08) * 1.6 || !FLOOR.solid(x, z) || Math.abs(o - P.g('c', s)) < P.g('w', s) + 1.2 || A.vrSlope(x, z) > 0.55) continue;
        if (!L.every(t => Math.hypot(t[1] - x, t[2] - z) > Math.min(gap, t[0] === kind ? gap : 2.4))) continue;
        L.push([kind, x, z, h]); n++; } return n; };
    put(0, 214 - L.length, 16000, (r) => 6.5 + 6.5 * r(), (r) => 0.6 + 42 * r(), 3.6);
    put(1, 130, 12000, (r) => 2.8 + 1.8 * r(), (r) => 1.5 + 42 * r(), 3.4);
    put(2, 220, 14000, (r) => 0.9 + 1.5 * r() * r(), (r) => -3 + (r() < 0.6 ? 7 : 45) * r(), 1.5);
  }
  function floorMap() {
    if (FLOOR.t) return FLOOR.t;
    const A = World.api, R = A.rng(4193), N = FLOOR.N, P = FLOOR.plan, F = P.F, n = RL.length, D = new Uint8Array(N * N * 4), DD = new Float32Array(N * N).fill(FLOOR.R * FLOOR.R), SS = new Float32Array(N * N), OO = new Float32Array(N * N);
    const B = FLOOR.B, [x0, z0, W] = B, E = W / N, q01 = (v) => v < 0 ? 0 : v > 255 ? 255 : v;
    for (let k = 0; k + 1 < n; k++) {   // the nearest place of the stream's line for every point within R
      const a = RL[k], b = RL[k + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz, i0 = Math.max(0, Math.floor((Math.min(a.x, b.x) - FLOOR.R - x0) / E)), i1 = Math.min(N - 1, Math.ceil((Math.max(a.x, b.x) + FLOOR.R - x0) / E)), j0 = Math.max(0, Math.floor((Math.min(a.z, b.z) - FLOOR.R - z0) / E)), j1 = Math.min(N - 1, Math.ceil((Math.max(a.z, b.z) + FLOOR.R - z0) / E));
      for (let j = j0; j <= j1; j++) { const pz = z0 + (j + 0.5) * E - a.z; for (let i = i0; i <= i1; i++) { const px = x0 + (i + 0.5) * E - a.x; let u = (px * dx + pz * dz) / l2; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = px - dx * u, ez = pz - dz * u, d = ex * ex + ez * ez, q = j * N + i;
        if (d < DD[q]) { DD[q] = d; SS[q] = 5 * (k + u); OO[q] = (ez * dx - ex * dz < 0 ? -1 : 1) * Math.sqrt(d); } } } }
    for (let j = 0, q = 0; j < N; j++) for (let i = 0; i < N; i++, q++) {
      if (DD[q] >= FLOOR.R * FLOOR.R) continue; const s = SS[q], o = OO[q], k = Math.min(P.S, s) | 0, t = s - k, a = F.a[k] + (F.a[k + 1] - F.a[k]) * t, b = F.b[k] + (F.b[k + 1] - F.b[k]) * t; if (o < a - 40 || o > b + 40) continue;
      const x = x0 + (i + 0.5) * E, z = z0 + (j + 0.5) * E, c = F.c[k] + (F.c[k + 1] - F.c[k]) * t, w = F.w[k] + (F.w[k + 1] - F.w[k]) * t, g0 = F.g0[k] + (F.g0[k + 1] - F.g0[k]) * t, g1 = F.g1[k] + (F.g1[k + 1] - F.g1[k]) * t;
      const n1 = vn(x / 2.7, z / 2.7), n2 = vn(x / 8 + 31, z / 8), n3 = R(), bar = vn(s / 15, (o - 0.7 * c) / 2.6 + 50);
      let d = w - Math.abs(o - c) + (n1 - 0.5) * 1.2; for (const [s0, len, sd, sep, hw] of P.arms) if (s > s0 && s < s0 + len) d = Math.max(d, hw - Math.abs(o - c - sd * (w + sep * Math.pow(Math.sin((s - s0) / len * Math.PI), 0.7))) + (n1 - 0.5) * 0.8);
      const side = o > c ? 1 : -1, f = side > 0 ? o - g1 : g0 - o, fn = f + (n2 - 0.5) * 2.4 + (n1 - 0.5) * 1.2; let cov = Math.min(o - a, b - o) + (n2 - 0.5) * 5 + (n1 - 0.5) * 2, g, e;
      if (d > 0) { g = Math.max(0, 1 - Math.abs(vn(s / 9 + 1.6 * (n2 - 0.5), 3.3 + (o - c) / 6) - 0.64) / 0.13) * (0.15 + 1.1 * n1) + (d < 0.6 ? 0.2 : 0); e = 0; }   // (a riffle where the noise says so)
      else {
        g = 0.62 + (bar - 0.5) * 0.34 + (n3 - 0.5) * 0.16 + Math.sin((o - c) * 2.1 + n2 * 9) * 0.03; e = bar < 0.36 ? (0.36 - bar) * 1.3 : 0;   // bars of pale stones, silt between them
        if (fn > 0) {   // over the cut bank
          const p = f > 0 ? P.plot(s, side, f) : null; e = 0.24 + (n2 - 0.5) * 0.2; g = 0.6 + (n1 - 0.5) * 0.3 + (n3 - 0.5) * 0.14; if (n1 > 0.66 && n3 > 0.3) { e = 0.8; g = 0.42; }
          if (p && p.on) { const m = p.m; cov = Math.max(cov, m + 0.4);
            if (m < 0.42) { e = 0.2; g = 0.62 + (n3 - 0.5) * 0.24; } else if (m < 1) { e = 0.36; g = 0.36; }
            else { const y = p.kind, l = Math.sin((y < 0.5 ? f : s) * 4.2); g = 0.52 + 0.16 * p.tone + (n3 - 0.5) * 0.12 + (n1 - 0.5) * 0.12; e = 0.42; if (y > 0.3) { e = y > 0.62 ? 0.78 + 0.2 * p.tone : 0.46 + 0.12 * p.tone; g += l * (y > 0.62 ? 0.06 : 0.11); } } }
          if (fn < 0.75 && n2 > 0.3) { g *= 0.55; } } }
      const r = q * 4; D[r] = q01(127.5 + d * 16); D[r + 1] = q01(g * 255); D[r + 2] = q01(127.5 + cov * 32); D[r + 3] = q01(e * 255); }
    // single stones on the gravel: lit on the side of the day's sun, a shade behind them
    const spot = (x, z, r, fn) => { const i0 = Math.max(0, Math.floor((x - r - x0) / E)), i1 = Math.min(N - 1, Math.ceil((x + r - x0) / E)), j0 = Math.max(0, Math.floor((z - r - z0) / E)), j1 = Math.min(N - 1, Math.ceil((z + r - z0) / E));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = (x0 + (i + 0.5) * E - x) / r, v = (z0 + (j + 0.5) * E - z) / r, m = u * u + v * v, q = (j * N + i) * 4; if (m < 1) fn(q, m, u, v); } };
    for (let k = 0; k < 520; k++) { const s = R() * P.S, side = R() < 0.5 ? -1 : 1, c = P.g('c', s), w = P.g('w', s), o = c + side * (w + 0.4 + (R() * R()) * 9), [x, z] = P.at(s, o), r = 0.45 + R() * R() * 1.1;
      spot(x + 0.7 * r, z + 0.62 * r, r * 1.1, (q) => { if (D[q] < 128) D[q + 1] *= 0.55; }); spot(x, z, r, (q, m, u, v) => { D[q] = Math.min(D[q], 96); D[q + 1] = q01(255 * (0.66 - 0.24 * (u * 0.74 + v * 0.67))); D[q + 3] = 16; }); }
    for (const [kind, x, z, h] of FLOOR.trees) { const r = kind === 0 ? 3.1 : kind === 1 ? h * 0.75 : h * 1.1, y = kind === 0 ? h * 0.22 : h * 0.2; spot(x + 0.74 * y, z + 0.67 * y, r, (q, m) => { if (D[q] < 128) D[q + 1] *= 1 - 0.5 * (1 - m); }); }
    const t = FLOOR.t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
  }
  // stones, earth and green from the map; the water the colour of its silt (docs/proge/ghoufi-raziskava.md), streaks drawn along by the current (the
  // shared water picture's own offset is the clock: World.update moves it; whole numbers of it, so that its wrap does not show), the sky on it
  function floorMat(tex) {
    const m = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 70, specular: 0x6a675c, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), U = { ghR: { value: floorMap() }, ghT: { value: rockTex().t }, ghB: { value: new THREE.Vector3(...FLOOR.B) } };
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = 'uniform vec3 ghB;\nvarying vec2 vGm;\nvarying vec4 vGf;\nvarying vec2 vGw;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
	vGm = ( position.xz - ghB.xy ) / ghB.z; vGw = position.xz;
	vGf = vec4( 4.0 * uvTransform[ 2 ].x - uv.x / 27.0, uv.y / 6.5, 6.0 * uvTransform[ 2 ].x - uv.x / 16.0, uv.y / 4.1 );`);
      sh.fragmentShader = 'uniform sampler2D ghR;\nuniform sampler2D ghT;\nvarying vec2 vGm;\nvarying vec4 vGf;\nvarying vec2 vGw;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `vec4 gm = texture2D( ghR, vGm );
	if ( gm.b < 0.5 ) discard;
	float gd = ( gm.r - 0.5 ) * 15.94, gw = smoothstep( -0.14, 0.16, gd ), g1 = 0.5, g2 = 0.5, g3 = 0.5;   // (the water's look-ups only in the water, the mud's only on the mud)
	if ( gw > 0.0 ) { g1 = texture2D( ghT, vGf.xy, ${LB} ).b; g2 = texture2D( ghT, vGf.zw, ${LB} ).b; }
	if ( gw < 1.0 && gm.b > 0.5 ) g3 = texture2D( ghT, vGw / 7.3, ${LB} ).b;
	vec3 gl = mix( vec3( 0.62, 0.56, 0.46 ), vec3( 0.52, 0.44, 0.325 ), smoothstep( 0.06, 0.42, gm.a ) );
	gl = mix( gl, vec3( 0.36, 0.4, 0.215 ), smoothstep( 0.5, 0.95, gm.a ) ) * ( 0.36 + gm.g + 0.3 * ( g3 - 0.5 ) );
	gl *= mix( 0.6, 1.0, smoothstep( 0.1, 1.5, - gd + 0.8 * ( g3 - 0.5 ) ) );
	vec3 gv = mix( vec3( 0.43, 0.365, 0.25 ), vec3( 0.235, 0.2, 0.135 ), smoothstep( 0.0, 2.2, gd ) ) * ( 1.0 + 0.5 * ( g1 - 0.5 ) + 0.3 * ( g2 - 0.5 ) );
	gv = mix( gv, vec3( 0.7, 0.66, 0.57 ), 0.7 * smoothstep( 0.28, 0.6, gm.g * ( 0.35 + 1.3 * g2 ) ) );
	diffuseColor.rgb = mix( mix( vColor, gl, smoothstep( 0.5, 0.72, gm.b ) ), gv, gw );`)
        .replace('#include <color_fragment>', '')
        .replace('#include <specularmap_fragment>', 'float specularStrength = gw;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize( mix( normal, normalize( ( viewMatrix * vec4( 0.5 * ( g1 - 0.5 ), 1.0, 0.5 * ( g2 - 0.5 ), 0.0 ) ).xyz ), gw ) );')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	reflectedLight.directSpecular /= 1.0 + 4.0 * max( reflectedLight.directSpecular.r, reflectedLight.directSpecular.g );   // (muddy water: under the low sun of the dawn the glint stays a sheen, at most a quarter, and does not burn out)`)
        .replace('#include <envmap_fragment>', `#ifdef USE_FOG
	outgoingLight = mix( outgoingLight, mix( fogColor, vec3( 0.6, 0.67, 0.74 ), 0.4 ), gw * ( 0.12 + 0.88 * pow( 1.0 - clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ), 4.0 ) ) );
	#endif`); };
    m.customProgramCacheKey = () => 'ghoufi-dno-lo'; return m;
  }
  // the terrain's triangles under the painted floor, in pieces of 260 m along the stream
  function floorMeshes(ctx, tex) {
    const P = FLOOR.plan, mat = floorMat(tex), D = FLOOR.t.image.data, N = FLOOR.N, [x0, z0, W] = FLOOR.B, C = new Map(), M = N >> 4, BL = new Uint8Array(M * M), tx = (v) => Math.min(N - 1, Math.max(0, Math.floor(v / W * N))) >> 4, cov = (x, z) => { const i = Math.floor((x - x0) / W * N), j = Math.floor((z - z0) / W * N); return i < 0 || j < 0 || i >= N || j >= N ? 0 : D[(j * N + i) * 4 + 2]; };
    for (let j = 0, q = 2; j < N; j++) for (let i = 0; i < N; i++, q += 4) if (D[q] > 126) BL[(j >> 4) * M + (i >> 4)] = 1;   // (blocks of the map that hold any of the floor)
    for (const m of ctx.out.ground.children) { const g = m.geometry, p = g.attributes.position.array, nn = g.attributes.normal.array, cc = g.attributes.color.array, I = g.index.array, b = g.boundingSphere, memo = [];
      if (b.center.x + b.radius < x0 || b.center.x - b.radius > x0 + W || b.center.z + b.radius < z0 || b.center.z - b.radius > z0 + W) continue;
      const uv = (i) => memo[i] || (memo[i] = P.so(p[i * 3], p[i * 3 + 2]));
      for (let k = 0; k < I.length; k += 3) { const ia = I[k] * 3, ib = I[k + 1] * 3, ic = I[k + 2] * 3, a0 = Math.min(p[ia], p[ib], p[ic]), a1 = Math.max(p[ia], p[ib], p[ic]), b0 = Math.min(p[ia + 2], p[ib + 2], p[ic + 2]), b1 = Math.max(p[ia + 2], p[ib + 2], p[ic + 2]);
        if (a1 < x0 || a0 > x0 + W || b1 < z0 || b0 > z0 + W) continue; let on = false; for (let j = tx(b0 - z0), j1 = tx(b1 - z0), i0 = tx(a0 - x0), i1 = tx(a1 - x0); j <= j1 && !on; j++) for (let i = i0; i <= i1; i++) if (BL[j * M + i]) { on = true; break; }
        if (!on) continue; on = false; for (let z = b0; z <= b1 && !on; z += 1) for (let x = a0; x <= a1; x += 1) if (cov(x, z) > 126) { on = true; break; }
        if (!on) continue; const T = [I[k], I[k + 1], I[k + 2]], u = T.map(uv), key = Math.floor(u[0][0] / 260); let c = C.get(key); if (!c) C.set(key, c = { p: [], n: [], c: [], u: [] });
        T.forEach((i, j) => { for (let q = 0; q < 3; q++) { c.p.push(p[i * 3 + q]); c.n.push(nn[i * 3 + q]); c.c.push(cc[i * 3 + q]); } c.u.push(u[j][0], u[j][1]); }); } }
    const map = FLOOR.t; let nm = 0; for (const c of C.values()) { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', c.p, 3], ['normal', c.n, 3], ['color', c.c, 3], ['uv', c.u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
      g.addEventListener('dispose', () => map.dispose()); const m = new THREE.Mesh(g, mat); m.name = 'struga'; m.receiveShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial(); m.userData.noAO = m.userData.lj = true; m.matrixAutoUpdate = false; m.updateMatrix(); ctx.root.add(m); nm++; }
    return nm;
  }
  function river(ctx, tex) {
    const { root, out, P } = ctx, A = World.api, gH = A.vrGround, TL = A.VRC * A.VRT;
    // only over the full terrain tiles (5 m cells: vrGround is exactly their surface; the coarse ring's 10 m cells would cover the ribbon)
    const full = (x, z) => A.vrTileOn(Math.floor((x - P.G.x0) / TL), Math.floor((z - P.G.z0) / TL)) === 1;
    const jit = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s) - 0.5; };
    const add = (g, mat) => { if (g.empty) return 0; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); return 1; };
    // the gravel of the dry stream, the car parks and the side roads, in pieces of 160 m
    const bed = { M: new Map(), at(p) { const k = Math.floor(p[0] / 160) + ',' + Math.floor(p[2] / 160); let g = this.M.get(k); if (!g) this.M.set(k, g = new A.GB(true)); return g; }, quadUp(...a) { this.at(a[0]).quadUp(...a); }, triO(...a) { this.at(a[0]).triO(...a); } };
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
    const nP = parks(ctx);
    const off = (f) => ({ polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f * 2 });
    const bMat = new THREE.MeshLambertMaterial(Object.assign({ map: A.vrGritTex(), vertexColors: true }, off(-2))); let nm = floorMeshes(ctx, tex);
    for (const g of bed.M.values()) nm += add(g, bMat);
    if (nm) out.dyn.water = tex.water;   // (moved by World.update)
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
    const { R, exclPush } = ctx, A = World.api, T = A.T, gH = A.vrGround;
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
        house(x, z, w, dd, ang - Math.PI / 2, 0.8 + R() * 1.8, col, R() < 0.4, R, gH, { s, rd });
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
    const { R, exclPush } = ctx, A = World.api, T = A.T, gH = A.vrGround, { box } = A, got = [];
    for (let s = T.startS + 610; s < T.startS + 735; s += 4) {
      const i = T.idx(s);
      for (const side of [-1, 1]) for (let d = 20 + R() * 3; d < 44; d += 5 + R() * 3) {
        if (R() > 0.45) continue;
        const x = T.px[i] + T.nx[i] * side * d + (R() - 0.5) * 2, z = T.pz[i] + T.nz[i] * side * d + (R() - 0.5) * 2, [rd, ry] = roadAt(x, z), g0 = gH(x, z);
        if (rd < 18 || g0 > ry - 3 || g0 < ry - 26 || A.vrSlope(x, z) < 0.35) continue;
        if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 2.2) || got.some(p => Math.hypot(p[0] - x, p[1] - z) < 4.5)) continue;
        // down the slope (the opening looks out of it), and across it (the opening's width)
        let gx = gH(x + 1.5, z) - gH(x - 1.5, z), gz = gH(x, z + 1.5) - gH(x, z - 1.5); const gl = Math.hypot(gx, gz) || 1; gx /= -gl; gz /= -gl;
        const ux = -gz, uz = gx, w = 1.4 + R() * 1.2, h = 1.5 + R() * 0.6, y = g0 + 0.1, o = 0.35, g = vasAt(x, z);
        const a = [x - ux * w / 2 + gx * o, y, z - uz * w / 2 + gz * o], b = [x + ux * w / 2 + gx * o, y, z + uz * w / 2 + gz * o];
        g.dUV = UV[2][0]; g.quadO(a, b, [b[0], y + h, b[2]], [a[0], y + h, a[2]], DARK, [x - gx * 2, y + h / 2, z - gz * 2]);
        const rot = Math.atan2(uz, ux);
        box(g, x + gx * (o + 0.15), y + h, z + gz * (o + 0.15), w + 0.6, 0.3, 0.45, rot, WOOD, WOOD, true); g.dUV = UV[1][0];   // (the lintel)
        if (R() < 0.65) { const sd = R() < 0.5 ? -1 : 1, L = 0.9 + R() * 1.4, cx = x + ux * sd * (w / 2 + L / 2) + gx * (o + 0.1), cz = z + uz * sd * (w / 2 + L / 2) + gz * (o + 0.1);
          box(g, cx, gH(cx, cz) - 0.6, cz, L, h + 0.6 + R() * 0.5, 0.5, rot, WALLC, tone(WALLC, 1.15), true); }   // (the walled front beside it)
        g.dUV = null;
        got.push([x, z]); exclPush(x, z, 2.5);
      }
    }
    return got.length;
  }

  /* ---------------- the rock (26. 12.): bedded limestone and soft sandstone with bands of marl (docs/proge/ghoufi-raziskava.md; the sources give the
     bedding and its ochre, red and pale bands, not the beds' thickness: 0.5-5.8 m is an assumption). Three parts, all generated:
     - rockTex: ghT, 12 m a tile (r: bare rock from above in slabs with open joints, g: its height, b: soft noise, a: a bed's face from the side) and
       ghS, the column of beds over 102.4 m of height (r: light, g: how much of a riser, b: pale or red, a: the shade under the bed above);
     - rockMat: the shared ground material with that rock, its earth and its bands on top (no draw call, no vertex);
     - skin: on the slopes within ~60 m of the road the same beds as real steps, cut out of the terrain's own surface ---------------- */
  const BEDP = 102.4; let BEDS = null, BEDI = null, GT = null, NT = null;
  function beds() {   // the column: { b: foot, h: thickness, r: the riser's share, s: hardness, l: light, u: 0 red .. 1 pale }
    if (BEDS) return BEDS;
    const R = World.api.rng(4182); BEDS = []; let y = 0, go = true;
    const add = (h, r, s, l, u) => { if (y + h > BEDP - 2.6) return false; BEDS.push({ b: y, h, r, s, l, u }); y += h; return true; };
    while (go) {   // a packet of one to three hard beds (thin partings between them), then a slope of marl under its own rubble
      const u = R() < 0.35 ? 0.15 + R() * 0.25 : 0.6 + R() * 0.4, m = 1 + Math.floor(R() * 2.7);
      for (let q = 0; q < m && go; q++) { go = add(1.5 + R() * 2.3, 0.16 + R() * 0.12, 1, 0.98 + R() * 0.14, World.api.clamp(u + (R() - 0.5) * 0.2, 0, 1)); if (go && q < m - 1 && R() < 0.55) go = add(0.5 + R() * 0.4, 0.5, 0, 0.84 + R() * 0.06, 0.2); }
      if (go) go = add(2.2 + R() * 3.6, 0.5, 0, 0.86 + R() * 0.12, 0.1 + R() * 0.4);
    }
    BEDS.push({ b: y, h: BEDP - y, r: 0.2, s: 1, l: 1.02, u: 0.7 });
    BEDI = new Uint8Array(1024); for (let q = 0, k = 0; q < 1024; q++) { while (k < BEDS.length - 1 && q / 10 >= BEDS[k].b + BEDS[k].h) k++; BEDI[q] = k; }
    return BEDS;
  }
  const bedIdx = (g) => { const q = g - Math.floor(g / BEDP) * BEDP; let k = BEDI[Math.min(1023, Math.floor(q * 10))]; if (k < BEDS.length - 1 && q >= BEDS[k].b + BEDS[k].h) k++; return k; };
  function vn(x, z) {   // smooth value noise, 0..1
    if (!NT) { const R = World.api.rng(4184); NT = new Float32Array(4096); for (let k = 0; k < 4096; k++) NT[k] = R(); }
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), t = (p, q) => NT[((q & 63) << 6) | (p & 63)];
    return (t(i, j) * (1 - a) + t(i + 1, j) * a) * (1 - b) + (t(i, j + 1) * (1 - a) + t(i + 1, j + 1) * a) * b;
  }
  // two patterns that repeat over a square tile (u, v = 0..1): soft noise on an m x m grid, and jittered cells under a square measure turned by `turn`
  // -> [distance, distance to the joint in metres (L: the tile), the cell's number 0..1, the way to its middle x, y in metres]
  const tileNoise = (R, m, n = m) => { const t = new Float32Array(m * n); for (let k = 0; k < m * n; k++) t[k] = R();
    return (u, v) => { const x = u * m, y = v * n, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); let i0 = i % m, j0 = j % n; if (i0 < 0) i0 += m; if (j0 < 0) j0 += n;
      const i1 = i0 + 1 === m ? 0 : i0 + 1, j1 = j0 + 1 === n ? 0 : (j0 + 1) * m; j0 *= m; return (t[j0 + i0] * (1 - p) + t[j0 + i1] * p) * (1 - q) + (t[j1 + i0] * (1 - p) + t[j1 + i1] * p) * q; }; };
  const tileCells = (R, m, turn, L) => { const px = [], pz = [], id = [], c = Math.cos(turn), s = Math.sin(turn), o = [0, 0, 0, 0, 0], O = [[0, -1, 1], [0, 1, -1]]; for (let k = 0; k < m * m; k++) { px.push(0.76 * R()); pz.push(0.76 * R()); id.push(R()); }
    const least = (p, f) => p < 0 ? f + 0.12 : p > 0 ? 1.12 - f : f < 0.12 ? 0.12 - f : f > 0.88 ? f - 0.88 : 0;   // (a cell's middle lies 0.12 to 0.88 along it)
    return (u, v) => { const x = u * m, y = v * m, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, P = O[fx < 0.5 ? 0 : 1], Q = O[fy < 0.5 ? 0 : 1]; let i0 = i % m, j0 = j % m, a = 9, b = 9, w = 0, wx = 0, wy = 0; if (i0 < 0) i0 += m; if (j0 < 0) j0 += m;
      for (let n = 0; n < 9; n++) { const p = P[n % 3], q = Q[(n / 3) | 0], lx = least(p, fx), ly = least(q, fy); if ((lx * lx + ly * ly) * 0.62 > b * b) continue;   // (the square measure is at least 0.789 of the distance)
        let k = i0 + p, l = j0 + q; if (k < 0) k += m; else if (k >= m) k -= m; if (l < 0) l += m; else if (l >= m) l -= m; k += l * m;
        const dx = i + p + 0.12 + px[k] - x, dy = j + q + 0.12 + pz[k] - y, e = Math.abs(dx * c + dy * s), f = Math.abs(dy * c - dx * s), M = Math.max(e, f), r = M > 0 ? Math.min(e, f) / M : 0, h = M * 0.72 + Math.sqrt(1 + r * r) * M * 0.28;
        if (h < a) { b = a; a = h; w = k; wx = dx; wy = dy; } else if (h < b) b = h; }
      o[0] = a; o[1] = (b - a) / m * L; o[2] = id[w]; o[3] = wx / m * L; o[4] = wy / m * L; return o; }; };
  /* Loose stones seen from above, drawn into a tile L m wide: broken, angular, the small ones many; lit on the side of the day's sun (u: x, v: -z), a short
     shade behind them. at: how likely one lies at (u, v); hg: the channel g takes their height too */
  const GRUS = 7.3;
  function rubble(d, n, L, R, count, r0, r1, base, at, hg) {
    const q = n / L, sx = -0.74, sy = 0.67;
    for (let k = 0; k < count; k++) {
      const u = R(), v = R(), t = R(), r = (r0 + (r1 - r0) * t * t * t) * q, a = R() * 3.14, el = 0.62 + 0.38 * R(), tone = base * (1.02 + 0.5 * (R() - 0.35)), c = Math.cos(a), s = Math.sin(a), cut = [0, 1, 2, 3, 4].map((e) => [e * 1.2566 + R() * 0.8, 0.72 + 0.25 * R()]).map(([w, m]) => [Math.cos(w), Math.sin(w), m]);
      if (R() > at(u, v)) continue; const w = Math.ceil(r * 1.9) + 1, cx = u * n, cy = v * n;
      for (let y = Math.floor(cy - w); y <= cy + w; y++) for (let x = Math.floor(cx - w); x <= cx + w; x++) {
        const o = (((y % n) + n) % n * n + ((x % n) + n) % n) * 4, dx = (x + 0.5 - cx) / r, dy = (y + 0.5 - cy) / r;
        const far = (X, Y) => { const p = X * c + Y * s, z = (Y * c - X * s) / el; let m = 0; for (const e of cut) m = Math.max(m, (p * e[0] + z * e[1]) / e[2]); return m; };
        const f = far(dx, dy), aa = Math.min(1, Math.max(0, (1 - f) * r + 0.5));
        if (aa > 0) { const l = tone * (1 + 0.34 * (dx * sx + dy * sy) * Math.min(1, f * 1.5)) * 255; d[o] += (Math.min(255, l) - d[o]) * aa; if (hg) d[o + 1] += (Math.min(255, d[o + 1] + 34 * (1 - f * f)) - d[o + 1]) * aa; }
        else { const h = far(dx + sx * 0.55, dy + sy * 0.55); if (h < 1.15) d[o] *= 1 - 0.42 * Math.min(1, (1.15 - h) * 3); }
      }
    }
  }
  /* The stony ground (1. 1.): broken limestone of every size over the earth, thick here and thin there, drawn into the free channels of a tile L m wide:
     g its light without the sun's direction (each stone's own tone, the shade at its foot, the grain of the earth), a how far it stands out of the earth.
     The shaders (STONY) light its sides by the sun of the hour and let the earth cover the low ones. */
  function debris(d, n, L, R, at) {
    const q = n / L, S = [], g1 = tileNoise(R, 128), g2 = tileNoise(R, 300), A = World.api;
    for (let k = 0; k < n * n; k++) { const u = (k % n + 0.5) / n, v = ((k / n | 0) + 0.5) / n; d[k * 4 + 1] = 255 * (0.5 + (g1(u, v) - 0.5) * 0.14 + (g2(u, v) - 0.5) * 0.2); d[k * 4 + 3] = 0; }
    for (let k = 0; k < 11000; k++) { const u = R(), v = R(), r = 0.016 / Math.sqrt(1 - R() * 0.9936), a = R() * 6.283, e = R(), t = R(), m = 5 + (R() * 3 | 0), cut = []; for (let i = 0; i < m; i++) { const w = (i + R() * 0.75) / m * 6.283 + a; cut.push([Math.cos(w), Math.sin(w), 0.7 + 0.3 * R()]); }
      const s = { u, v, r, c: Math.cos(a), s: Math.sin(a), el: 0.6 + 0.4 * e, t, b: 0.25 + 0.5 * R(), x: R() - 0.5, y: R() - 0.5, cut }; if (R() < at(u, v)) S.push(s); }
    S.sort((a, b) => a.r - b.r);
    for (const s of S) { const r = s.r * q, w = Math.ceil(r * 1.7) + 1, cx = s.u * n, cy = s.v * n, H = Math.pow(s.r * 5 * (0.6 + 0.7 * s.t), 0.6), tone = 0.5 * (0.9 + 0.44 * s.t);
      for (let y = Math.floor(cy - w); y <= cy + w; y++) for (let x = Math.floor(cx - w); x <= cx + w; x++) {
        const o = (((y % n) + n) % n * n + ((x % n) + n) % n) * 4, dx = (x + 0.5 - cx) / r, dy = (y + 0.5 - cy) / r, p = dx * s.c + dy * s.s, l = (dy * s.c - dx * s.s) / s.el; let f = 0; for (const e of s.cut) f = Math.max(f, (p * e[0] + l * e[1]) / e[2]);
        const aa = A.clamp((1 - f) * r + 0.5, 0, 1), up = Math.min(1, (1 - f) / s.b);   // (up: its sides lean, its top is flat and a little askew)
        if (aa > 0) { d[o + 1] += (Math.min(255, tone * (0.86 + 0.14 * up) * 255) - d[o + 1]) * aa; d[o + 3] += (Math.min(255, 255 * H * (0.3 + 0.7 * up) * (1 + 0.5 * (s.x * p + s.y * l))) - d[o + 3]) * aa; }
        else if (f < 1.6) d[o + 1] *= 1 - 0.5 * (1.6 - f) * Math.min(1, r / 3); }
    }
  }
  function rockTex() {
    if (GT) return GT;
    const A = World.api, R = A.rng(4181), ss = A.sstep, n = 512, L = 12, d = new Uint8Array(n * n * 4);
    const oct = m => tileNoise(R, m);
    const o4 = oct(4), o8 = oct(8), o16 = oct(16), o32 = oct(32), o64 = oct(64), o128 = oct(128);
    // slabs: jittered cells under a square measure turned by ~25 degrees (joints in two sets, as bedded rock breaks)
    const cells = (m, turn) => tileCells(R, m, turn, L);
    const big = cells(5, 0.44), mid = cells(12, 0.3), small = cells(34, 0.3);
    // a bed's face: thin plates and thick benches that wave and fade along the bed, upright cracks that wander and end, hollows where a block has gone, dark streaks
    const row = [], crack = [], gone = []; for (let y = 0; y < L - 0.04;) { const h = Math.min(L - y, R() < 0.5 ? 0.07 + R() * 0.12 : 0.28 + R() * 0.75), js = []; for (let x = R() * 1.6; x < L - 0.5; x += 0.5 + h * 0.6 + R() * R() * 5) js.push([x, R(), R() < 0.34 ? 1 : 0.12]); row.push({ y, h, t: R(), js }); y += h; }
    for (let k = 0; k < 13; k++) crack.push([R() * L, R() * L, 0.5 + R() * 1.5, 0.02 + R() * 0.05]);
    for (let k = 0; k < 15; k++) gone.push([R() * L, R() * L, 0.3 + R() * 0.65, 0.14 + R() * 0.26]);
    const strk = tileNoise(R, 30, 3), wav = tileNoise(R, 6, 3), wob = tileNoise(R, 9, 20), per = (a) => { a = Math.abs(a); if (a >= L) a %= L; return a > L / 2 ? L - a : a; };
    const rowOf = (y) => { let k = 0; while (k < row.length - 1 && y >= row[k].y + row[k].h) k++; return row[k]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, v = (j + 0.5) / n, k = (j * n + i) * 4, f0 = o16(u, v), f1 = o32(u, v), f2 = o64(u, v), f3 = o128(u, v), f8 = o8(u, v), so = o4(u, v) * 0.4 + f8 * 0.3 + f0 * 0.18 + f1 * 0.12;
      // from above: big slabs, some of them broken again; a joint is open here, closed there
      const wu = u + (f0 - 0.5) * 0.022 + (f1 - 0.5) * 0.012, wv = v + (o16(v, u) - 0.5) * 0.022 + (f2 - 0.5) * 0.006, op = ss(0.3, 0.72, f8), g = big(wu, wv), e1 = g[1], id = g[2], til = g[3] * (id - 0.5) * 0.3 + g[4] * (((id * 7.3) % 1) - 0.5) * 0.3;
      const q = mid(wu, wv), e2 = q[1], qi = q[2], br = id > 0.3 ? 1 : 0.2, s3 = small(wu, wv);
      const j1 = (1 - ss(0.015, 0.05 + 0.09 * op, e1)) * (0.1 + 0.9 * op), j2 = (1 - ss(0.01, 0.03 + 0.07 * (1 - op), e2)) * br * (0.08 + 0.55 * qi) * (0.3 + 0.7 * op), j3 = s3[2] > 0.62 ? (1 - ss(0.005, 0.03, s3[1])) * 0.35 : 0, jo = 1 - Math.max(j1, j2), pit = ss(0.66, 0.85, f2 * 0.6 + f3 * 0.4);
      const al = 0.5 + (id - 0.5) * 0.12 + (qi - 0.5) * 0.17 * br + (f0 - 0.5) * 0.14 + (f1 - 0.5) * 0.16 + (f2 - 0.5) * 0.16 + (f3 - 0.5) * 0.16 - pit * 0.1;
      d[k] = 255 * A.clamp(al * (0.66 + 0.34 * jo) * (1 - 0.4 * j3), 0, 1);
      d[k + 1] = 255 * A.clamp((0.5 + (id - 0.5) * 0.3 + (qi - 0.5) * 0.34 * br + til * 0.35 + (f0 - 0.5) * 0.2 + (f1 - 0.5) * 0.12 + (f2 - 0.5) * 0.08) * (0.5 + 0.5 * jo) - 0.06 * j3 + (f3 - 0.5) * 0.05 - pit * 0.05, 0, 1);
      d[k + 2] = 255 * A.clamp(0.5 + (so - 0.5) * 1.5, 0, 1);
      const X = u * L + (wob(u, v) - 0.5) * 0.9 + (f1 - 0.5) * 0.3 + (f2 - 0.5) * 0.1, Y = (((v * L + (wav(u, v) - 0.5) * 0.7 + (f0 - 0.5) * 0.1 + (f1 - 0.5) * 0.05) % L) + L) % L, r = rowOf(Y), y = Y - r.y; let e = 9, js = 0, bt = r.js[r.js.length - 1][1], ck = 0, ho = 0;
      for (const p of r.js) { const h = per(X - p[0]); if (h < e) { e = h; js = p[2]; } if (X >= p[0]) bt = p[1]; }
      for (const c of crack) { const w = per(Y - c[1]) / c[2]; if (w < 1) ck = Math.max(ck, 1 - ss(0.5, 1.6, per(X - c[0]) / (c[3] * (1.15 - w)))); }
      for (const c of gone) { const w = per(X - c[0]) / c[2]; let h = Y - c[1]; h = (h > L / 2 ? h - L : h < -L / 2 ? h + L : h) / c[3]; const q = w * w + h * h; if (q < 1) ho = Math.max(ho, (1 - q * q) * (0.35 + 0.65 * ss(-0.8, 0.7, h))); }
      const seam = 1 - (1 - ss(0, 0.025 + r.h * 0.1, y)) * (0.2 + 0.55 * ss(0.3, 0.62, o8(v, u))), jt = 1 - (1 - ss(0.004, 0.035 + 0.03 * op, e)) * (0.12 + 0.3 * op) * js;
      d[k + 3] = 255 * A.clamp((0.54 + (r.t - 0.5) * 0.2 + (bt - 0.5) * 0.12 + (f0 - 0.5) * 0.16 + (f1 - 0.5) * 0.2 + (f2 - 0.5) * 0.2 + (f3 - 0.5) * 0.16 + (strk(u, v) - 0.5) * 0.14 * ss(0.4, 0.7, f8) + 0.1 * (y / r.h - 0.5)) * seam * jt * (1 - 0.6 * ck) * (1 - 0.5 * ho), 0, 1);
    }
    rubble(d, n, L, R, 520, 0.045, 0.13, 0.5, () => 1, 1);
    const mk = (dat, w, h) => { const t = new THREE.DataTexture(dat, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t; };
    const B = beds(), e = new Uint8Array(512 * 4);
    for (let q = 0; q < 512; q++) { const y = (q + 0.5) / 512 * BEDP, b = B[bedIdx(y)], f = (y - b.b) / b.h, ri = f < b.r + 0.12 ? b.s : 0, sd = f < b.r + 0.12 ? A.lerp(0.4, 1, f / (b.r + 0.12)) : A.lerp(1, 0.7, ss(0.6, 1, f));
      e[q * 4] = 255 * A.clamp((b.l - 0.7) / 0.6, 0, 1); e[q * 4 + 1] = 255 * ri; e[q * 4 + 2] = 255 * b.u; e[q * 4 + 3] = 255 * (1 - (1 - sd) * (0.2 + 0.8 * b.s)); }
    // the walls beyond the skin are painted: seen from across, a stepped wall is nearly all faces, with a dark undercut where the soft bed starts below
    const w = new Uint8Array(1024 * 4);
    for (let q = 0; q < 1024; q++) { const y = (q + 0.5) / 1024 * BEDP, b = B[bedIdx(y)], f = (y - b.b) / b.h, up = b.h - (y - b.b), face = 0.7 + 0.18 * b.u;
      w[q * 4] = 255 * A.clamp((b.l - 0.7) / 0.6, 0, 1); w[q * 4 + 1] = 255 * b.s * (f < face ? 1 : 0); w[q * 4 + 2] = 255 * b.u;
      w[q * 4 + 3] = 255 * (b.s ? A.lerp(1, 0.88, ss(face, 1, f)) : b.h < 1.2 ? 0.5 : A.lerp(1, 0.5, 1 - ss(0.12, 0.75, up))); }
    // the loose stones of the verge and of the road's edge from close by (GRUS m a tile, 14 mm a pixel): r their light, b soft noise (both read in one look-up, in place of ghT's second one)
    const e4 = new Uint8Array(n * n * 4), h8 = oct(5), h20 = oct(20), h60 = oct(60), h256 = oct(256); let mr = 0;
    for (let k = 0; k < n * n; k++) { const u = (k % n + 0.5) / n, v = ((k / n | 0) + 0.5) / n, so = h8(u, v) * 0.5 + h20(u, v) * 0.3 + h60(u, v) * 0.2; e4[k * 4] = 255 * A.clamp(0.45 + (h60(u, v) - 0.5) * 0.2 + (h256(u, v) - 0.5) * 0.14, 0, 1); e4[k * 4 + 2] = 255 * A.clamp(0.5 + (so - 0.5) * 1.5, 0, 1); }
    rubble(e4, n, GRUS, R, 1000, 0.03, 0.17, 0.52, (u, v) => 0.25 + 0.75 * ss(0.4, 0.62, h8(u, v) * 0.6 + h20(u, v) * 0.4));
    for (let k = 0; k < n * n; k++) mr += e4[k * 4] / (n * n); for (let k = 0; k < n * n; k++) e4[k * 4] = A.clamp(e4[k * 4] + 0.45 * 255 - mr, 0, 255);
    debris(e4, n, GRUS, A.rng(4195), (u, v) => 0.3 + 0.7 * ss(0.35, 0.65, h8(u, v) * 0.6 + h20(u, v) * 0.4));
    // two look-ups in one (1. 1.). h: the debris with its height 3.4 cm towards the day's sun beside it (r, for LIFT). In the two channels of g that the road's edge does
    // not read: ghT's soft noise and the same noise 0.0317 of the tile further on (the runnels of the canyon's wall).
    const e5 = new Uint8Array(n * n * 4);
    for (let k = 0; k < n * n; k++) { const i = k % n, j = k / n | 0, a = (i + n - 2) % n, b = (i + n - 1) % n, q = (j + 1) % n * n, r = (j + 2) % n * n, h = (x) => e4[x * 4 + 3];
      e5[k * 4] = 0.313 * h(q + a) + 0.107 * h(q + b) + 0.432 * h(r + a) + 0.148 * h(r + b) + 0.5; e5[k * 4 + 1] = e4[k * 4 + 1]; e5[k * 4 + 3] = h(k); }
    for (let k = 0; k < n * n; k++) { const i = k % n; e4[k * 4 + 1] = d[k * 4 + 2]; e4[k * 4 + 3] = d[(k - i + (i + 16) % n) * 4 + 2]; }
    return (GT = { t: mk(d, n, n), g: mk(e4, n, n), h: mk(e5, n, n), s: mk(e, 512, 1), w: mk(w, 1024, 1) });
  }
  /* The shared ground material (js/world-pikes.js pkGroundMat, untouched) with this track's rock on top; sk: the skin's own variant (its beds are in its
     vertex colours and its steps), else the terrain and the verge. Never cameraPosition here (Lambert in r128 keeps it at 0). */
  /* The ground from few look-ups, at every tier. The wide patches (ghB.b, ghC.b) come with the vertices (ghVz), the shared material's second, steep and
     relief look-ups are left out or taken only where they show: 3 to 6 look-ups a pixel instead of 7 to 14. */
  // The same at every tier: no anisotropy (on VISOKA it cost 10 to 14 % of a frame), the ground's look-ups half a mip level sharper instead (LB): the picture keeps its sharpness
  const LB = '-0.5';
  const wideVert = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ghVz;\nvarying vec2 vGh;').replace(/#include <begin_vertex>(\s*vSteep = steep; vPkY = position\.y;)?/, 'vGh = ghVz;$1\n#include <begin_vertex>'); };   // (nothing between the point and its place on the screen: js/perf-mesta.js then knows the shader as three.js's own)
  // the attribute ghVz: the texture's patches (its b) at the vertex, at the two scales of ghB and ghC, smoothed over 5 and 3 m: the ground's vertices are 5 m
  // apart, the rock's skin's 0.4 m, and where they meet the two must show the same patch
  function wideAttr(g) {
    if (g.attributes.ghVz || !g.attributes.uv) return;
    const D = rockTex().t.image, N = D.width, uv = g.attributes.uv, n = uv.count, o = new Uint8Array(n * 2);
    const small = (q) => { const M = N / q, b = new Float32Array(M * M); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) b[(y / q | 0) * M + (x / q | 0)] += D.data[(y * N + x) * 4 + 2] / (q * q); return b; };
    if (!GT.b) { GT.b = small(32); GT.c = small(64); }
    const at = (B, u, v) => { const M = Math.sqrt(B.length), w = M - 1; u = u * M - 0.5; v = v * M - 0.5; const x = Math.floor(u), y = Math.floor(v), a = u - x, c = v - y, p = (y & w) * M, q = ((y + 1) & w) * M; return (B[p + (x & w)] * (1 - a) + B[p + ((x + 1) & w)] * a) * (1 - c) + (B[q + (x & w)] * (1 - a) + B[q + ((x + 1) & w)] * a) * c; };
    for (let i = 0; i < n; i++) { const u = uv.getX(i), v = uv.getY(i); o[i * 2] = at(GT.b, u * 0.131 + 0.37, v * 0.131 + 0.37); o[i * 2 + 1] = at(GT.c, u * 0.43, v * 0.43); }
    g.setAttribute('ghVz', new THREE.BufferAttribute(o, 2, true));
  }
  // equal vertices of a mesh without an index drawn once: the picture stays the same, the vertex shader runs less often
  function weld(g) {
    if (g.index || !g.attributes.position) return;
    const N = Object.keys(g.attributes).map((k) => [k, g.attributes[k]]), n = g.attributes.position.count; if (N.some((a) => a[1].isInterleavedBufferAttribute)) return;
    let H = 1; while (H < n * 2) H *= 2; const T = new Int32Array(H).fill(-1), I = new Uint32Array(n), F = new Uint32Array(n), B = N.map(([, a]) => [new Uint8Array(a.array.buffer, a.array.byteOffset, a.array.byteLength), a.itemSize * a.array.BYTES_PER_ELEMENT]); let m = 0;
    const same = (i, j) => { for (const [b, w] of B) for (let k = 0; k < w; k++) if (b[i * w + k] !== b[j * w + k]) return false; return true; };
    for (let i = 0; i < n; i++) { let h = 17; for (const [b, w] of B) for (let k = 0; k < w; k++) h = Math.imul(h ^ b[i * w + k], 16777619); h = (h ^ (h >>> 15)) & (H - 1);
      while (T[h] >= 0 && !same(F[T[h]], i)) h = (h + 1) & (H - 1); if (T[h] < 0) { F[m] = i; T[h] = m++; } I[i] = T[h]; }
    if (m > n * 0.8) return;
    for (const [k, a] of N) { const w = a.itemSize, o = new a.array.constructor(m * w); for (let j = 0; j < m; j++) for (let q = 0; q < w; q++) o[j * w + q] = a.array[F[j] * w + q]; g.setAttribute(k, new THREE.BufferAttribute(o, w, a.normalized)); }
    g.setIndex(new THREE.BufferAttribute(m < 65536 ? new Uint16Array(I) : I, 1));
  }
  /* What is too small to be seen from afar is not drawn there: every triangle carries the size of its stone or plant (SIZE while it is laid out, 1e9 = always
     drawn), a chunk's triangles lie from the largest to the smallest, and its draw range ends where the size falls below FAR of the distance (about two pixels; the lowest step draws fewer pixels, there it is three times FAR).
     up: from the smallest to the largest, and the range begins there: the ledges' blocks are drawn before the slope that they cover, so it is not shaded twice
     (not the mesh kamni: of two solid stones in one place tools/trki/ovire.js keeps the first, the larger). */
  let SIZE = 1e9; const FAR = 0.0044;
  function bySize(c, up) {
    const n = c.z.length / 3, o = Array.from({ length: n }, (_, i) => i).sort((a, b) => (up ? c.z[a * 3] - c.z[b * 3] : c.z[b * 3] - c.z[a * 3]) || a - b), out = {};
    for (const [k, w] of [['p', 9], ['n', 9], ['c', 9], ['u', 6], ['s', 3], ['z', 3], ['e', 3]]) if (c[k]) { const a = new Float32Array(n * w), b = c[k]; for (let i = 0; i < n; i++) for (let q = 0; q < w; q++) a[i * w + q] = b[o[i] * w + q]; out[k] = a; }
    return out;
  }
  function byDist(m, z, up) {
    if (!((up ? z[0] : z[z.length - 1]) < 1e9)) return; const B = m.geometry.boundingSphere, n = z.length, far = World.api.LOD.tier > 0 ? FAR : 3 * FAR;
    m.onBeforeRender = (r, sc, cam) => { const lim = Math.max(0, cam.position.distanceTo(B.center) - B.radius) * far; let a = 0, b = n / 3; while (a < b) { const k = (a + b) >> 1; if (z[k * 3] >= lim === !up) a = k + 1; else b = k; } if (up) m.geometry.setDrawRange(a * 3, n - a * 3); else m.geometry.setDrawRange(0, a * 3); };
  }
  const GSAT = '0.76';   // the ground's colour nearer the satellite's (docs/proge/ghoufi-raziskava.md: 2 to 9 too saturated)
  // a face turned from the sun gets no direct light: its shadow need not be looked up (the same picture, a good part of the time of the canyon's shaded slopes)
  const SUNLIT = ['reflectedLight.directDiffuse *=', 'if ( dot( reflectedLight.directDiffuse, vec3( 1.0 ) ) > 0.0 ) reflectedLight.directDiffuse *='];
  /* The stony ground beside the road (1. 1.), one text for the ground and for the verge, so that neither the stones nor the colour break at the seam between the two meshes.
     STONY looks the stones up (debris()): ghRu, the earth's level among them ghEl, where a stone stands out ghEs; the wide patches bend the tile a little, so
     that it does not come back in rows. EARTH is their colour: diffuseColor the earth, ghV the bare vertex colour, ghK the slabs of rock (ghA) in it. */
  const STONY = `vec2 ghEp = ghP / ${GRUS.toFixed(1)} + 0.21 + 0.1 * ( vGh.yx - 0.5 );
  vec4 ghRu = texture2D( ghG0, ghEp, ${LB} );
  float ghEl = mix( 0.44, 0.1, smoothstep( 0.32, 0.66, vGh.y * 0.6 + vGh.x * 0.4 ) ), ghEs = smoothstep( ghEl, ghEl + 0.09, ghRu.a );`;
  const EARTH = `  diffuseColor.rgb *= mix( vec3( 1.02, 0.97, 0.91 ), vec3( 1.02, 1.04, 1.05 ), smoothstep( 0.3, 0.7, ghB.b ) ) * ( 0.98 + 0.5 * ( ghC.b - 0.5 ) );
  vec3 ghR = ghV * vec3( 1.05, 1.04, 1.0 ) * ( 0.48 + 1.1 * ghA.r ) * ( 0.94 + 0.3 * ( ghC.b - 0.5 ) );
  ghR = mix( ghR, ghV * ( 0.9 + 0.3 * ghA.b ), 0.6 * smoothstep( 0.42, 0.3, ghA.r ) );   // (blown sand lies in the joints)
  diffuseColor.rgb = mix( diffuseColor.rgb, ghR * ( 0.55 + 0.9 * ghRu.g ), ghK );
  diffuseColor.rgb = mix( diffuseColor.rgb, ghV * vec3( 1.06, 1.07, 1.08 ) * ( 0.42 + 1.16 * ghRu.g ), ghEs );   // (the loose stones, a little paler and greyer than the earth, lie on the slabs too)`;
  // (how much of the sun's light a stone's side gets more than the level earth: its height here less that 3.4 cm towards the day's sun (ghRu.r), turned round when the
  // sun (ghTo) stands on the other side; ghRe the sun's slant)
  const LIFT = `( max( ghRu.a, ghEl ) - max( ghRu.r, ghEl ) ) * dot( ghTo, vec2( -0.741, 0.671 ) ) * 1.15 * min( ghRe, 1.5 ) * ghNo`;
  // the wind's ripples the shared relief (js/vzmetenje.js) draws beside the road are dunes' ones; this ground is stony: a third of them is left to be seen
  const CALM = '\n#define uVzK ( uVzK * 0.3 )';
  function rockMat(m, sk) {
    const f0 = m.onBeforeCompile, X = rockTex();
    m.onBeforeCompile = (sh, r) => {
      f0(sh, r);
      const mean = ((/pkG = mix\( pkG, mix\( pkR, ([\d.]+)/.exec(sh.fragmentShader) || [])[1]) || '0.9';
      sh.uniforms.ghT = { value: X.t }; sh.uniforms.ghS = { value: X.s }; sh.uniforms.ghG0 = { value: X.h }; if (!sk) { sh.uniforms.ghZ = { value: X.w }; sh.uniforms.ghGw = { value: X.g }; }
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n#define GHSUN vec3( -0.496, 0.744, -0.449 )\n#define GHSAT ' + GSAT + CALM + '\nuniform sampler2D ghT; uniform sampler2D ghS; uniform sampler2D ghG0;' + (sk ? '' : ' uniform sampler2D ghZ; uniform sampler2D ghGw;') + ' varying vec2 vGh; varying vec2 vGo;')
        .replace('clamp( 1.0 + pkE, 0.4, 1.7 )', 'clamp( 1.0 + pkE, 0.12, 2.2 )')
        .replace(...SUNLIT)
        .replace('vec4 pkT = texture2D( map, vUv );', `  vec3 ghN = normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz );
  float ghM = clamp( - vSteep, 0.0, 1.0 );   // (below zero: ${sk ? 'a slope of marl' : 'the skin cuts the beds here, none are painted'})
  vec2 ghP = vUv * 10.0;   // metres: x, -z
  vec4 ghB = vec4( vGh.x ), ghC = vec4( vGh.y );
  float ghSl = ${sk ? 'max( max( pkSt, ghM ), 1.0 - smoothstep( 0.8, 0.95, ghN.y ) )' : '1.0 - smoothstep( 0.8, 0.95, ghN.y )'};
  float ghW = ghB.b * 0.55 + ghC.b * 0.45;   // the wide patches: earth and bare rock
  vec4 ghA = vec4( 0.5 ); ${sk ? '' : 'if ( ghW > 0.22 || ghSl > 0.06 ) '}ghA = texture2D( ghT, ghP / 12.0, ${LB} );   // (level earth all the way: no slabs to look up)
  float ghK = smoothstep( 0.52, 0.6, ghW * 0.7 + ghA.g * 0.36 + ${sk ? '0.1 * ghSl + 2.4 * clamp( pkSt, 0.0, 0.1 )' : '0.1 * ghSl'} );   // (the higher slabs come out of the earth first)
  ${STONY}
  vec4 pkT = vec4( ${mean} * ( 0.52 + 0.98 * ghRu.g ) );   // (the earth: its grain, the shade at the stones' feet)`)
        .replace('#include <color_fragment>', `#include <color_fragment>
#ifdef USE_MAP
  pkSt = max( pkSt, 0.0 );
  float ghOn = vGo.x;   // how much of the day's sun there is: 1 by day, about a half in the evening, 0 in the rain, at dawn (from the other side) and at night
  vec3 ghV = vColor.rgb * ${mean};
${EARTH}${sk ? '\n  pkSt *= 1.0 - smoothstep( 0.46, 0.74, ghN.y );   // (a leaning face shows its broken top like the slabs around it, only an upright one its layers)' : ''}
  #if NUM_DIR_LIGHTS > 0
    float ghRe = min( pkOl / max( pkL.y, 0.2 ), 2.5 ), ghNo = ( 1.0 - max( pkSt, ghSl ) ) * ( 1.0 - smoothstep( 18.0, 36.0, fogDepth ) ); vec2 ghTo = pkO / max( pkOl, 1e-3 );
    if ( ghNo > 0.02 && dot( vLightFront, vec3( 1.0 ) ) > 0.0 && dot( directionalLights[ 0 ].color, vec3( 1.0 ) ) > 0.3 ) {   // (the relief works on the sun's light only: in the rain, 0.08 of it, nothing to see)
      pkE = ${LIFT}; }
  #endif
  if ( ghSl > 0.06 ) {
    
    float ghF = texture2D( ghT, vec2( abs( ghN.x ) < abs( ghN.z ) ? ghP.x : ghP.y + 3.7, vPkY ) / 12.0, ${LB} ).a;   // (one side's look-up, the way the face looks; the marl takes its rills from the same one)
    vec3 ghJ = mix( vec3( 1.06, 0.98, 0.9 ), vec3( 1.0, 1.02, 1.0 ), 0.5 ) * ( 0.55 + 0.26 * ghF + 0.2 * ghC.b + 0.46 * ghA.r );
    ${sk ? `// (a leaning bed hardly out of the ground and the marl between the beds: the same as the ground's own slope beside them)
    diffuseColor.rgb = mix( mix( diffuseColor.rgb, ghV * ghJ, 0.85 * ghSl * ( 1.0 - pkSt ) ), ghV * vec3( 1.085, 1.045, 0.995 ) * ( 0.55 + 1.22 * ghF ) * ( 0.8 + 0.4 * ghC.b ), pkSt );
    #if NUM_DIR_LIGHTS > 0
      pkE = mix( pkE, ( ghF - 0.5 ) * 0.6, pkSt );
    #endif` : `// The canyon's wall: runnels down the slope (a soft noise drawn out downwards and, for the light on their sides, its slope
    // along the wall) wear the beds back unevenly, so that no bed runs along the wall like a line on a map.
    bool ghAl = abs( ghN.x ) < abs( ghN.z ); vec2 ghGu = vec2( 0.5, 0.0 );
    if ( ghM < 0.99 ) {
      ghGu = texture2D( ghGw, vec2( ghAl ? ghP.x : ghP.y + 3.7, vPkY / 4.15 ) / 41.0, ${LB} ).ga; ghGu.y = ghGu.x - ghGu.y; }
    float ghH = vPkY + ( ghB.b - 0.5 ) * 2.6 + ( ghC.b - 0.5 ) * 1.8 + ( ghA.b - 0.5 ) * 1.4 + ( ghGu.x - 0.5 ) * 3.0 + ( ghF - 0.5 ) * 0.5;
    vec4 ghD = texture2D( ghZ, vec2( ghH / ${BEDP.toFixed(1)}, 0.5 ) );
    ghD.g *= ( 0.04 + 0.96 * smoothstep( 0.38, 0.52, ghC.b * 0.3 + ghA.b * 0.3 + ghGu.x * 0.4 ) ) * ( 1.0 - ghM ) * ( 1.0 - smoothstep( 0.7, 0.88, ghN.y ) );   // (a bed comes and goes along the slope)
    vec3 ghU = mix( mix( vec3( 1.045, 1.0, 0.95 ), vec3( 1.06, 1.05, 1.02 ), ghD.b ) * ( 0.81 + 0.54 * ghD.r ), vec3( 1.0 ), ghM );
    diffuseColor.rgb = mix( mix( diffuseColor.rgb, ghV * ghJ, ghSl * ( 0.7 + 0.15 * ghM ) ) * mix( vec3( 1.0 ), ghU, ghSl ), ghV * ghU * ( 0.56 + 0.98 * ghF ), ghSl * ghD.g )
      * mix( 1.0, ghD.a * 0.9 + 0.1, ghSl * smoothstep( 0.42, 0.6, ghA.b * 0.3 + ghC.b * 0.3 + ghGu.x * 0.4 ) * ( 0.6 + 0.8 * ghF ) * ( 1.0 - ghM ) );
    #if NUM_DIR_LIGHTS > 0
      vec2 ghG = normalize( ghN.xz + vec2( 1e-4 ) ); float ghQ = max( dot( ghN, pkL ), 0.12 );
      float ghE = mix( max( pkL.y, 0.0 ), max( dot( normalize( vec3( ghG.x, 0.35, ghG.y ) ), pkL ), 0.0 ), ghD.g ) / ghQ - 1.0;
      pkE = mix( pkE, clamp( ghE + ghGu.y * 8.0 * ( ghAl ? pkL.x : - pkL.z ), -0.5, 0.45 ) + ( ghF - 0.5 ) * ( 0.25 + 0.6 * ghD.g ), ghSl * 0.85 * ( 1.0 - ghM ) );
    #endif`}
  }
  // the light of the day's sun is in the vertices' colours (lit(): full sun softer, the shade lit from the sunlit ground); without that sun it comes off again
  diffuseColor.rgb *= vGo.y;
  diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, GHSAT );
#endif`)
        .replace('#include <lightmap_fragment>', `#include <lightmap_fragment>
#ifdef USE_MAP
  reflectedLight.indirectDiffuse *= 1.0 + mix( 0.12, 1.0, ghOn ) * ${sk ? 'max( 0.75 * pkSt, 0.35 * ( 1.0 - smoothstep( 0.8, 0.95, ghN.y ) ) )' : '0.35 * ghSl'};   // (the sunlit wall across lights the faces in the shade)
#endif`);
      { wideVert(sh); let F = sh.fragmentShader;
        F = F.replace(/texture2D\( map, vUv \* 0\.173 \+ vec2\( 0\.31, 0\.57 \) \)\.r \/ [\d.]+/, '( 0.7 + 0.6 * vGh.y )').replace('if ( pkSt > 0.01 ) {', 'if ( false ) {').replace(/pkE = \( pkT\.g - texture2D\( map, vUv \+ pkO[^;]*;/, '');
        // no snow here (its sheen left out), and the normal and the sun already in the world's axes with the vertices: vPkN, vPkV
        const swap = (S, x, y) => { if (!S.includes(x)) throw new Error('ghoufi: ' + x); return S.replace(x, y); };
        F = F.replace(/pkW = smoothstep\( 0\.76[^;]*;/, 'pkW = 0.0;'); F = swap(F, 'if ( pkW > 0.0 ) {', 'if ( false ) {');
        F = swap(F, 'normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz )', 'normalize( vPkN )'); F = swap(F, 'vec3 pkL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz;', 'vec3 pkL = vPkV;');
        sh.vertexShader = swap(sh.vertexShader, 'vPkN = transformedNormal;', 'vPkN = objectNormal;').replace(/vPkV = -mvPosition\.xyz;/, '#if NUM_DIR_LIGHTS > 0\n  vPkV = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz;\n#endif');
        sh.fragmentShader = F;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#define GHSUN vec3( -0.496, 0.744, -0.449 )\nvarying vec2 vGo;').replace('#include <project_vertex>', `#include <project_vertex>
  vGo = vec2( 1.0 );
  #if NUM_DIR_LIGHTS > 0
    vGo.x = smoothstep( 0.1, 0.75, dot( normalize( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz ), GHSUN ) * dot( directionalLights[ 0 ].color, vec3( 0.3, 0.59, 0.11 ) ) );
  #endif
  float ghLs = dot( normalize( normal ), GHSUN );
  vGo.y = mix( 0.865 / ( ( 1.0 - ${sk ? 'mix( 0.34, 0.46, step( 0.5, steep ) )' : '0.34'} * smoothstep( 0.55, 1.0, ghLs ) ) * ( 1.34 - 0.34 * smoothstep( 0.02, 0.5, ghLs ) ) ), 1.0, vGo.x );`); }
    };
    m.customProgramCacheKey = () => (sk ? 'pkGround2-ghoufi-s' : 'pkGround2-ghoufi') + '-lo';
    m.needsUpdate = true; return m;
  }

  /* The steps: every triangle of the terrain's surface (a 2.5 m grid, 5 m from ~30 m out, split the way the terrain is) cut at the foot and the lip of each
     bed it crosses; between them the ground runs up fast (the riser), then nearly level (the tread). Never under the terrain, level with it at each bed's
     foot, so the terrain below stays as it is. From 2.4 m past the barrier line on, so nothing of it is in a car's reach. */
  const SKIN = { h: null };
  function skin(ctx, placed) {
    const A = World.api, { P } = ctx, G = P.G, gH = A.vrGround, CS = A.VRC, B = beds(), nx2 = G.nx * 2, V = new Map(), CH = new Map(), ss = A.sstep, cl = A.clamp;
    // the beds wave, and break back unevenly from one block (a cell of the 2.5 m grid) to the next
    const J = new Float32Array(4096), rj = A.rng(4190), jt = (i, j) => J[((j & 63) << 6) | (i & 63)]; for (let k = 0; k < 4096; k++) J[k] = rj() - 0.5;
    const jag = (x, z) => { const u = (x - G.x0) / CS * 2, v = (z - G.z0) / CS * 2, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (jt(i, j) * (1 - a) + jt(i + 1, j) * a) * (1 - b) + (jt(i, j + 1) * (1 - a) + jt(i + 1, j + 1) * a) * b; };
    const warp = (x, z, sl = A.vrSlope(x, z)) => (vn(x / 31, z / 31) - 0.5) * 1.8 + (vn(x / 5 + 17, z / 5 + 5) - 0.5) * 0.45 + jag(x, z) * 1.1 * cl(sl * 1.5, 0.38, 1);
    const low = B.map((b) => 0.92 * (1 - ss(1.8, 3.4, b.h * (1 - b.r))));   // (a low bed is a broken row of outcrops, a thick one a cliff)
    const amp = (k, x, z) => cl((vn(x / 21 + 7.3 * k, z / 21 + 3.1 * k) - 0.18) * 1.9, 0, 1) * 0.88 * B[k].s * (low[k] > 0 ? 1 - low[k] * ss(0.42, 0.62, vn(x / 5.2 + 11.1 * k, z / 5.2 + 5.7 * k)) : 1);
    const near = placed.filter(p => p).concat([[-178.5, 726, 5]]), reach = (x, z, sl) => {   // how much of the steps there is at (x, z), sl: the slope there; (the last place: right of the road at 1185 m one broad face turned from the sun lay on the slope like a grey sheet)
      if (sl <= 0.16) return 0; const n = A.vrNear(x, z); if (n.i < 0) return 0; const dd = n.dd;
      let a = ss(2.4, 8.5, dd) * ss(0.16, 0.4, sl) * (1 - ss(44, 55, dd)); if (a <= 0) return 0;
      if (RL) a *= ss(2, 7, bedOut(x, z));
      for (const p of near) { const dx = p[0] - x, dz = p[1] - z, m = p[2] + 5; if (dx * dx + dz * dz < m * m) a *= ss(1.2, 5, Math.hypot(dx, dz) - p[2]); }
      return a <= 0 || ctx.excluded(x, z) || padAt(x, z) > 0 ? 0 : a; };
    SKIN.h = (x, z) => { const y = gH(x, z), sl = A.vrSlope(x, z), a = reach(x, z, sl); if (a <= 0) return y; const g = y + warp(x, z, sl), k = bedIdx(g), b = B[k], f = (g - Math.floor(g / BEDP) * BEDP - b.b) / b.h; return y + a * amp(k, x, z) * b.h * (Math.min(1, f / b.r) - f); };
    const corner = (i, j) => {   // a corner of the skin's grid with its share of the steps; the rest (fill) only once a step is drawn there
      const key = j * nx2 + i; let v = V.get(key); if (v) return v; const x = G.x0 + i * CS / 2, z = G.z0 + j * CS / 2, sl = A.vrSlope(x, z);
      V.set(key, v = { x, z, y: 0, g: 0, a: reach(x, z, sl), gx: 0, gz: 0, hx: 0, hz: 0, r: 0, gr: 0, b: 0, sl, on: false }); return v; };
    const fill = (v) => { if (v.on) return; v.on = true;
      const x = v.x, z = v.z, y = gH(x, z), w = warp(x, z, v.sl), gx = (gH(x + 1.25, z) - gH(x - 1.25, z)) / 2.5, gz = (gH(x, z + 1.25) - gH(x, z - 1.25)) / 2.5, c = ctx.gCol(x, z, y, 1 / Math.hypot(gx, 1, gz), 20);
      v.y = y; v.g = y + w; v.gx = gx; v.gz = gz; v.hx = gx + (warp(x + 1, z) - w); v.hz = gz + (warp(x, z + 1) - w); v.r = c[0]; v.gr = c[1]; v.b = c[2]; };
    const LIP = [];   // the beds' lips, piece by piece, for the broken stone in front of them (ledges)
    const KEYS = ['x', 'z', 'y', 'g', 'a', 'gx', 'gz', 'hx', 'hz', 'r', 'gr', 'b'], mix = (u, v, t) => { const o = {}; for (const k of KEYS) o[k] = u[k] + (v[k] - u[k]) * t; return o; };
    const chunk = (x, z) => { const key = Math.floor(x / 32) + ',' + Math.floor(z / 32); let c = CH.get(key); if (!c) CH.set(key, c = { p: [], n: [], c: [], u: [], s: [], z: [], e: [] }); return c; };
    const sunny = (nx, ny, nz) => -0.496 * nx + 0.744 * ny - 0.449 * nz;   // how squarely the afternoon sun meets a face
    const lit = (s, k) => (1 - k * ss(0.55, 1, s)) * (1 + 0.34 * (1 - ss(0.02, 0.5, s)));   // full sun must not burn the pale rock out, and a face in shade gets the light of the sunlit ground before it
    const vert = (C, x, y, z, nx, ny, nz, r, g, b, s, e = 9) => { const q = lit(sunny(nx, ny, nz), s > 0.5 ? 0.46 : 0.34); r *= q; g *= q; b *= q; C.p.push(x, y, z); C.n.push(nx, ny, nz); C.c.push(r, g, b); C.u.push(x / 10, -z / 10); C.s.push(s); C.z.push(SIZE); if (C.e) C.e.push(e); };   // (e: how far it stands out of the ground, metres; see krajAll)
    const lipAt = (v, k) => {   // at the lip: its height, how far out (w, along dx, dz) and how deep (H) the bed's foot lies below it, e: how far it stands out of the slope
      const bd = B[k], e = v.a * amp(k, v.x, v.z), q = Math.hypot(v.hx, v.hz) || 1e-3, w = cl(bd.r * bd.h / q, 0.2, 3.2), dx = -v.hx / q, dz = -v.hz / q, y = v.y + e * bd.h * (1 - bd.r) + 0.02;
      return { x: v.x, z: v.z, y, dx, dz, w, H: Math.max(0.05, y - gH(v.x + dx * w, v.z + dz * w)), e: e * bd.h * (1 - bd.r), r: v.r, g: v.gr, b: v.b }; };
    const emit = (poly, k, base, part) => {
      const bd = B[k]; if (!bd.s) return; { let e = 0; for (const v of poly) e = Math.max(e, v.a * amp(k, v.x, v.z)); if (e * bd.h < 0.12) return; }
      if (!part) { const L = base + bd.b + bd.r * bd.h, E = poly.filter((v) => Math.abs(v.g - L) < 1e-5); if (E.length === 2) LIP.push({ k, base, v: E.map((v) => lipAt(v, k)) }); }   // (no step here: the terrain itself, in the same material, is the slope of marl)
      const N = poly.length, C = chunk(poly[0].x, poly[0].z), Q = [], hue = [1.11 - 0.06 * bd.u, 0.95 + 0.08 * bd.u, 0.84 + 0.17 * bd.u].map((h) => h + (1 - h) * 0.45 * low[k]);   // (a low outcrop is weathered towards the ground's own tone, a cliff keeps its ochre)
      for (const v of poly) {
        const f = cl((v.g - base - bd.b) / bd.h, 0, 1), e = v.a * amp(k, v.x, v.z), y = v.y + e * bd.h * (Math.min(1, f / bd.r) - f) + 0.02, far = part ? Math.max(ss(0.5, 2.4, (f - bd.r) * bd.h / Math.max(0.2, Math.hypot(v.gx, v.gz))), ss(0.35, 1, (f - bd.r) / (1 - bd.r))) : 0, on = ss(0.2, 0.9, e * bd.h), m = e * (part ? -0.6 + 0.48 * far : 1 / bd.r - 1) * on, gl = part ? 1 : ss(0.55, 1.3, Math.hypot(v.gx + m * v.hx, v.gz + m * v.hz)) * ss(0.1, 0.95, f / bd.r), t = part ? on * 0.4 * (1 - far) : on * gl * 0.5;   // (gl: a face too gentle to be bare rock stays ground)
        const sh = part ? A.lerp(1, 0.84, ss(0.62, 1, f) * e * B[(k + 1) % B.length].s) : A.lerp(1, A.lerp(1 - 0.36 * e, 1.08, cl(f / bd.r, 0, 1)), gl) * (1 - 0.42 * ss(0.24, 0.5, e * bd.h * (1 - bd.r)) * ss(0, 0.7, f / bd.r)), l = (1 + (bd.l - 1) * t) * sh;
        Q.push([v.x, y, v.z, -(v.gx + m * v.hx), 1, -(v.gz + m * v.hz), v.r * l * (1 + (hue[0] - 1) * t), v.gr * l * (1 + (hue[1] - 1) * t), v.b * l * (1 + (hue[2] - 1) * t), part ? (on * (1 - far) - 1) * ss(0.33, 0.75, Math.hypot(v.gx, v.gz)) : cl(e / 0.3, 0, 1) * gl * on, gl * on, e * bd.h]);
      }
      for (let q = 1; q + 1 < N; q++) {
        const a = Q[0], b = Q[q], c = Q[q + 1]; const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz); if (l < 1e-5) continue; nx /= l; ny /= l; nz /= l;
        for (const v of [a, b, c]) { const h = Math.hypot(v[3], 1, v[5]), w = part ? 0 : 0.65 * v[10]; let px = v[3] / h * (1 - w) + nx * w, py = (1 - w) / h + ny * w, pz = v[5] / h * (1 - w) + nz * w; { const m = Math.hypot(px, py, pz) || 1; px /= m; py /= m; pz /= m; } const d = 1 - 0.2 * low[k] * ss(0.45, 0.95, sunny(px, py, pz)) * cl(v[9], 0, 1); vert(C, v[0], v[1], v[2], px, py, pz, v[6] * d, v[7] * d, v[8] * d, v[9], v[11]); }
      }
    };
    const cut = (poly, L, lo, hi) => { for (let q = 0; q < poly.length; q++) { const u = poly[q], v = poly[(q + 1) % poly.length]; if (u.g <= L) lo.push(u); if (u.g >= L) hi.push(u); if ((u.g < L && v.g > L) || (u.g > L && v.g < L)) { const m = u.g < v.g ? mix(u, v, (L - u.g) / (v.g - u.g)) : mix(v, u, (L - v.g) / (u.g - v.g)); m.g = L; lo.push(m); hi.push(m); } } };
    const tri = (p, q, r) => {
      if (p.a + q.a + r.a < 0.03) return; fill(p); fill(q); fill(r);
      let poly = [p, q, r]; const lo = Math.min(p.g, q.g, r.g), top = Math.max(p.g, q.g, r.g); let base = Math.floor(lo / BEDP) * BEDP, k = bedIdx(lo), part = B[k].s && lo - base < B[k].b + B[k].r * B[k].h ? 0 : 1;
      for (let guard = 0; guard < 40; guard++) {
        const L = base + B[k].b + (part ? B[k].h : B[k].r * B[k].h);
        if (L >= top - 1e-4) { emit(poly, k, base, part); return; }
        const a = [], b = []; cut(poly, L, a, b); if (a.length > 2) emit(a, k, base, part); poly = b; if (poly.length < 3) return;
        if (part) { if (++k >= B.length) { k = 0; base += BEDP; } part = B[k].s ? 0 : 1; } else part = 1;
      }
    };
    for (let j = 1; j < G.nz - 2; j++) for (let i = 1; i < G.nx - 2; i++) {
      const o = j * G.nx + i, dd = Math.min(G.dd[o], G.dd[o + 1], G.dd[o + G.nx], G.dd[o + G.nx + 1]); if (dd > 55) continue;
      const st = dd < 20 ? 1 : 2;
      for (let b = 0; b < 2; b += st) for (let a = 0; a < 2; a += st) {
        const c00 = corner(2 * i + a, 2 * j + b), c10 = corner(2 * i + a + st, 2 * j + b), c01 = corner(2 * i + a, 2 * j + b + st), c11 = corner(2 * i + a + st, 2 * j + b + st);
        tri(c00, c01, c10); tri(c10, c01, c11);
      }
    }
    // the terrain under the skin: no painted beds there (steep below zero, see rockMat)
    for (const m of ctx.out.ground.children) { const g = m.geometry, p = g.attributes.position, st = g.attributes.steep, cc = g.attributes.color, nn = g.attributes.normal; if (!st) continue;
      for (let q = 0; q < p.count; q++) { const nr = A.vrNear(p.getX(q), p.getZ(q)), dd = nr.i < 0 ? 99 : nr.dd, f = 1 - ss(44, 55, dd); if (f > 0) st.setX(q, -f);
        const e = 1 + ss(1.5, 5, dd) * (lit(sunny(nn.getX(q), nn.getY(q), nn.getZ(q)), 0.34) - 1); cc.setXYZ(q, cc.getX(q) * e, cc.getY(q) * e, cc.getZ(q) * e); }   // (the slopes between the beds in the skin's own tone, see vert)
      st.needsUpdate = cc.needsUpdate = true; }
    return { CH, chunk, vert, LIP, B };
  }
  /* Angular blocks and stones: broken out of the beds, lying at their feet and along the road's edge, thicker in patches; the ground's own colour in the four
     ochres of card 309. Own random numbers. */
  function stones(ctx, SK) {
    const A = World.api, T = A.T, R = A.rng(4183), { chunk, vert } = SK, SH = SK.SH = new Map(); let n = 0;
    const own = (x, z) => { const k = Math.floor(x / 65) + ',' + Math.floor(z / 65); let c = SH.get(k); if (!c) SH.set(k, c = { p: [], n: [], c: [], u: [], s: [], z: [] }); return c; };
    const TINT = [[1.01, 0.98, 0.94], [0.9, 0.87, 0.84], [1.07, 1.05, 1.01], [0.87, 0.81, 0.75]];
    const put = (x, z, s, hgt) => {
      const y = SKIN.h(x, z), C = s > 0.6 ? own(x, z) : chunk(x, z), big = s > 0.85, m = s > 0.6 ? 6 : s > 0.42 ? 5 : 4, rot = R() * 6.28, sq = 0.56 + R() * 0.44, c0 = ctx.gColAt(x, z), k = TINT[Math.floor(R() * 4)], l = (0.98 + R() * 0.2) * (big ? 0.9 : 1), c = Math.cos(rot), sn = Math.sin(rot), tx = (R() - 0.5) * 0.5, tz = (R() - 0.5) * 0.5;
      const e = 0.3 + s * 0.4, gx = (SKIN.h(x + e, z) - SKIN.h(x - e, z)) / e / 2, gz = (SKIN.h(x, z + e) - SKIN.h(x, z - e)) / e / 2;   // it leans with the slope, its foot follows the ground
      const A0 = [], R0 = []; for (let q = 0; q < m; q++) { A0.push((q + (R() - 0.5) * 0.6) / m * 6.283); R0.push(s * (0.4 + R() * 0.2)); }
      const ring = (f, h, w) => A0.map((a, q) => { const r = R0[q] * f * (1 + (R() - 0.5) * w), u = Math.cos(a) * r, v = Math.sin(a) * r * sq, X = u * c - v * sn, Z = u * sn + v * c; return [x + X, h < 0 ? SKIN.h(x + X, z + Z) + h * (0.1 + s * 0.14) : y + (X * gx + Z * gz) * 0.6 + hgt * h * (0.9 + R() * 0.2) + (X * tx + Z * tz) * h, z + Z, h]; });
      const L = big ? [ring(1.06, -1, 0), ring(1.0, 0.58, 0.16), ring(0.64, 1, 0.3)] : [ring(1.04, -1, 0), ring(0.68, 1, 0.3)];
      if (Math.hypot(gx, gz) > 1.15 || L[0].some((p) => Math.abs(p[1] - y - (p[0] - x) * gx - (p[2] - z) * gz) > 0.3 + s * 0.45)) return;   // (none on a bed's broken face or over its lip)
      SIZE = s * 0.8;
      const f = (a, b, d, sh, st) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const h = Math.hypot(nx, ny, nz) || 1; nx /= h; ny /= h; nz /= h; for (const p of [a, b, d]) { const q = p[3] > 0 ? sh : sh * 0.72; let ex = p[0] - x, ey = (p[1] - y - hgt * 0.25) * 1.4, ez = p[2] - z; const m = 0.45 / (Math.hypot(ex, ey, ez) || 1); vert(C, p[0], p[1], p[2], nx * 0.55 + ex * m, ny * 0.55 + ey * m, nz * 0.55 + ez * m, c0[0] * k[0] * l * q, c0[1] * k[1] * l * q, c0[2] * k[2] * l * q, st); } };
      for (let w = 0; w + 1 < L.length; w++) for (let q = 0; q < m; q++) { const e = (q + 1) % m, a = L[w], b = L[w + 1]; f(a[q], b[q], b[e], 1.14, 0.7); f(a[q], b[e], a[e], 1.14, 0.7); }
      const hi = L[L.length - 1]; for (let q = 1; q < m - 1; q++) f(hi[0], hi[q + 1], hi[q], 1.12, 0.1);
      if (s > 0.42) { const G = chunk(x, z), nn = Math.hypot(gx, 1, gz), ms = -A.sstep(0.33, 0.75, Math.hypot(gx, gz)), rm = L[0].reduce((v, p) => v + Math.hypot(p[0] - x, p[2] - z), 0) / m, at = (p, w, u, d) => { const X = x + (p[0] - x) * w, Z = z + (p[2] - z) * w; return [X, SKIN.h(X, Z) + u, Z, d]; }, O = L[0].map((p) => at(p, Math.max(1.2, rm / Math.hypot(p[0] - x, p[2] - z) + 0.55), 0.025, 1)), I = L[0].map((p) => at(p, big ? 1 : 0.9, 0.04, 0.52));   // the shade at its foot, running out on the ground
        for (let q = 0; q < m; q++) { const e = (q + 1) % m; for (const p of [I[q], I[e], O[q], O[q], I[e], O[e]]) vert(G, p[0], p[1], p[2], -gx / nn, 1 / nn, -gz / nn, c0[0] * p[3], c0[1] * p[3], c0[2] * p[3], ms); } }
      SIZE = 1e9; n++;
    };
    for (let s = T.startS - 60; s < T.finishS + 90 && s < T.len - 4; s += 1.6) for (const side of [-1, 1]) {
      const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], pa = vn(s / 14 + side * 9, 3.7), many = A.sstep(0.35, 0.8, pa);
      for (let q = 0; q < 5; q++) {
        if (R() > 0.07 + many * 0.5) { R(); continue; }
        const o = bar + 2.1 + Math.pow(R(), 1.7) * 26, x = T.px[i] + T.nx[i] * side * o + (R() - 0.5) * 1.6 * T.tx[i], z = T.pz[i] + T.nz[i] * side * o + (R() - 0.5) * 1.6 * T.tz[i];
        const nr = A.vrNear(x, z); if (nr.i < 0 || nr.dd < 1.9 || ctx.excluded(x, z) || padAt(x, z) > 0.1 || (RL && bedOut(x, z) < 0.5)) continue;
        const far = A.sstep(3, 12, nr.dd), big = R() < 0.05 + 0.13 * far, s0 = big ? 0.75 + R() * (0.35 + 1.5 * far) : 0.22 + Math.pow(R(), 1.7) * 0.56;
        if (s0 < 0.2 + nr.dd * 0.013) continue;   // (too small to be seen from the road)
        put(x, z, s0, s0 * (0.34 + R() * 0.42)); if (big) for (let e = 0, m = 2 + Math.floor(R() * 5); e < m; e++) { const a = R() * 6.28, r = s0 * (0.65 + R() * 1.5), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, v = Math.max(0.24, s0 * (0.18 + R() * R() * 0.5)); if (A.vrNear(X, Z).dd > 1.9 && !ctx.excluded(X, Z)) put(X, Z, v, v * (0.4 + R() * 0.35)); }
      }
    }
    return n;
  }
  /* The ledges' broken stone: the bed's edge as a row of blocks between upright joints, each split along the bed's own seams, some set back, some without their top,
     some gone; the riser of the skin behind them is the shade in the gaps and the apron at their foot. Not solid: the blocks stay within the riser's width. Own random numbers. */
  function ledges(ctx, SK) {
    const A = World.api, R = A.rng(4198), ss = A.sstep, cl = A.clamp, mix = A.lerp, gH = A.vrGround, { vert, chunk, LIP, B } = SK, PL = SK.PL = new Map(); let n = 0, fallen = 0;
    // Which block casts a shadow: only one whose own shadow stays within 3 m. The hillside casts none, so from a block on a steep slope it would
    // pass through the hill and lie far below, a battlement over the ground beside the road. (y: the block's top)
    const casts = (x, z, y) => { for (let d = 3; d < 40; d += 3) { const u = y - 1.11 * d - gH(x + 0.741 * d, z + 0.671 * d); if (u > (d > 3 ? -1.2 : 0)) return false; if (u < -9) break; } return true; };
    // The blocks are drawn once, with the skin. Their shadows come from plain shapes of their own, the upright faces alone (the top is always lit, so it has no
    // part in a shadow), one for blocks of a column that lie flush, in the meshes `police`, which are drawn into the shadows only (rockMeshes)
    const sen = (O, vis) => { const m = O.length, X = O.reduce((s, p) => s + p[0], 0) / m, Z = O.reduce((s, p) => s + p[1], 0) / m, k = Math.floor(X / 72) + ',' + Math.floor(Z / 72); let S = PL.get(k); if (!S) PL.set(k, S = []);
      for (let q = 0; q < m; q++) if (vis[q]) { const a = O[q], b = O[(q + 1) % m], [d, e] = (b[1] - a[1]) * (a[0] - X) - (b[0] - a[0]) * (a[1] - Z) > 0 ? [a, b] : [b, a]; S.push(d[0], d[3], d[1], d[0], d[2], d[1], e[0], e[2], e[1], d[0], d[3], d[1], e[0], e[2], e[1], e[0], e[3], e[1]); } };
    const TINT = [[1.02, 0.985, 1.04], [0.93, 0.9, 0.96], [1.06, 1.03, 1.1], [0.92, 0.875, 0.88], [0.98, 0.96, 1.04]];
    const ENDS = new Map(), seen = new Set(), lines = [];   // the lips' pieces joined end to end
    for (const l of LIP) for (const v of l.v) { const s = v.key = l.k + '|' + Math.round(l.base) + '|' + Math.round(v.x * 50) + '|' + Math.round(v.z * 50), q = ENDS.get(s); if (q) q.push(l); else ENDS.set(s, [l]); }
    const walk = (l, q) => { const L = [l.v[q]]; for (;;) { seen.add(l); const v = l.v[1 - q]; L.push(v); const m = ENDS.get(v.key).find((o) => !seen.has(o)); if (!m) break; q = m.v[0].key === v.key ? 0 : 1; l = m; } lines.push([l.k, L]); };
    for (const l of LIP) for (const q of [0, 1]) if (!seen.has(l) && ENDS.get(l.v[q].key).length === 1) walk(l, q);
    for (const l of LIP) if (!seen.has(l)) walk(l, 0);
    const SEAM = B.map(() => { const a = 0.45 + R() * 0.6; return [a, a + 0.5 + R() * 0.7]; });   // the bed's own seams, metres below its lip
    // a block: O its outline from above [x, z, top, foot, the ground's colour where its top runs out into the ground], the faces between its points q, q + 1 where vis[q], its edges worn by c
    const block = (C, O, vis, col, size, c) => {
      SIZE = size; const m = O.length, M = [0, 0, 0]; for (const p of O) { M[0] += p[0] / m; M[1] += (p[2] + p[3]) / m / 2; M[2] += p[1] / m; }
      const tri = (a, b, d, k, st) => { let nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); const h = Math.hypot(nx, ny, nz); if (h < 1e-6) return;
        const sg = nx * (a[0] - M[0]) + ny * (a[1] - M[1]) + nz * (a[2] - M[2]) < 0 ? -1 : 1; nx *= sg / h; ny *= sg / h; nz *= sg / h;
        for (const p of sg > 0 ? [a, b, d] : [a, d, b]) { const ex = p[0] - M[0], ey = p[1] - M[1], ez = p[2] - M[2], w = 0.24 / (Math.hypot(ex, ey, ez) || 1), q = p[3] * k, g = p[4]; if (g) vert(C, p[0], p[1], p[2], 0, 1, 0, g[0], g[1], g[2], 0); else vert(C, p[0], p[1], p[2], nx * 0.76 + ex * w, ny * 0.76 + ey * w, nz * 0.76 + ez * w, col[0] * q, col[1] * q, col[2] * q, st); } };
      const T = O.map((p, q) => { const w = c && !p[4] && (vis[q] || vis[(q + m - 1) % m]) ? c * 1.5 / (Math.hypot(M[0] - p[0], M[2] - p[1]) || 1) : 0; return [mix(p[0], M[0], w), p[2], mix(p[1], M[2], w), 1, p[4]]; }), U = O.map((p) => [p[0], p[2] - c, p[1], 1]), F = O.map((p) => [p[0], p[3], p[1], 0.66]);
      for (let q = 0; q < m; q++) if (vis[q]) { const e = (q + 1) % m; tri(F[q], U[q], U[e], 0.95, 0.85); tri(F[q], U[e], F[e], 0.95, 0.85); if (c) { tri(U[q], T[q], T[e], 1.08, 0.3); tri(U[q], T[e], U[e], 1.08, 0.3); } }
      for (let q = 1; q + 1 < m; q++) tri(T[0], T[q], T[q + 1], 1.06, 0.1);
      n++;
    };
    for (const [k, L] of lines) {
      const S = [0]; for (let q = 1; q < L.length; q++) S.push(S[q - 1] + Math.hypot(L[q].x - L[q - 1].x, L[q].z - L[q - 1].z)); const len = S[S.length - 1]; if (len < 0.9) continue;
      const at0 = (s) => { let q = 1; while (q < S.length - 1 && S[q] < s) q++; const a = L[q - 1], b = L[q], t = cl((s - S[q - 1]) / Math.max(1e-6, S[q] - S[q - 1]), 0, 1), o = {}; for (const i of ['x', 'z', 'y', 'dx', 'dz', 'w', 'H', 'e', 'r', 'g', 'b']) o[i] = mix(a[i], b[i], t); const h = Math.hypot(o.dx, o.dz) || 1; o.dx /= h; o.dz /= h; return o; };
      // the blocks' fronts run on smoothly where the lip has a notch or a nose: each looks at the fronts up to 1.2 m to both sides of it
      const at = (s) => { const o = at0(s), r = Math.min(1.2, s, len - s); if (r < 0.1) return o; let X = 0, Z = 0; for (const [d, f] of [[-1, 0.12], [-0.5, 0.25], [0, 0.26], [0.5, 0.25], [1, 0.12]]) { const p = d ? at0(s + d * r) : o; X += (p.x + p.dx * p.w - o.x) * f; Z += (p.z + p.dz * p.w - o.z) * f; }
        const h = Math.hypot(X, Z); if (X * o.dx + Z * o.dz > 0.35 * o.w) { o.dx = X / h; o.dz = Z / h; o.w = h; } else o.w *= 0.5; return o; };
      const mid = at(len / 2), dm = A.vrNear(mid.x, mid.z).dd, far = dm > 24, worn = dm < 17, col = []; let run = R();
      // the columns: each [a, b, its blocks [depth of the top, of the foot, how far out, top open]]
      for (let s = R() * 0.5; s < len - 0.35;) {
        const q = []; for (let i = 0; i < 12; i++) q.push(R()); const gap = 0.02 + q[0] * 0.035, s1 = Math.min(len, s + (far ? 1.7 + q[1] * 2.2 : 0.6 + q[1] * 0.9 + q[2] * q[2] * 1.5)), a = at(s + gap), b = at(s1 - gap), E = Math.min(a.e, b.e), w = (a.w + b.w) / 2, H = (a.H + b.H) / 2; s = s1; run = mix(run, q[3], 0.5);
        if (E < 0.2 + q[4] * 0.16 || H < 0.35) { col.push(null); continue; }
        const fa = cl(a.w / w, 0.5, 1.6) * Math.min(1, 1.25 * a.e / Math.max(a.e, b.e) + 0.15), fb = cl(b.w / w, 0.5, 1.6) * Math.min(1, 1.25 * b.e / Math.max(a.e, b.e) + 0.15), lx = b.x - a.x, lz = b.z - a.z, nar = ((b.dx * fb - a.dx * fa) * lx + (b.dz * fb - a.dz * fa) * lz) / (lx * lx + lz * lz + 1e-6);   // (how much it narrows per metre outwards)
        const u = Math.min(1.7, w * (0.58 + 0.34 * run + (q[6] - 0.5) * 0.14), nar < 0 ? -0.6 / nar : 9), Hv = Math.max(0.3, H * Math.min(1, u / w)), J = SEAM[k], bl = [], ds = [0], one = Math.max(a.e, b.e) > E * 1.35, step = !one && Hv > 0.55 && q[5] < (far ? 0.3 : 0.14);   // (one: ends of very different height, a single block; step: broken, its upper block well back; a column left out would bare the flat face behind it)
        if (step) ds.push(Hv * (0.3 + 0.35 * q[8])); else if (!one && J[0] + 0.3 < Hv && q[7] > (far ? 0.5 : 0.22)) ds.push(J[0] + (q[8] - 0.5) * 0.1); if (!step && !one && J[1] + 0.35 < Hv && q[9] > (far ? 0.7 : 0.3)) ds.push(J[1] + (q[8] - 0.5) * 0.12);
        const kind = step ? 0.7 : q[10], up = (q[11] - 0.5) * 0.1 - (kind > 0.9 && ds.length < 2 ? Math.min(0.13, H * 0.25) : 0);
        for (let i = 0; i < ds.length; i++) { if (!i && ds.length > 1 && kind > 0.84) continue; bl.push([ds[i] - (i ? 0 : up), i + 1 < ds.length ? ds[i + 1] + 0.04 : 9, u * (i + 1 < ds.length ? kind < 0.58 ? 0.94 + (q[8] - 0.5) * 0.1 : 0.4 + q[2] * 0.3 : 1), i]); }
        col.push({ a, b, bl, q, fa, fb, u, gap, ex: lx / (Math.hypot(lx, lz) || 1), ez: lz / (Math.hypot(lx, lz) || 1) });
      }
      col.forEach((c, i) => { if (!c) return; if (!col[i - 1]) c.fa *= 0.5; if (!col[i + 1]) c.fb *= 0.5; });   // (beside a gap and at the ledge's end a block reaches less far out)
      const front = (c, d, f) => { if (!c) return -9; for (const o of c.bl) if (d >= o[0] && d < o[1]) return o[2] * c[f]; return -9; };
      col.forEach((c, i) => { if (!c) return; const { a, b, q, fa, fb, gap, ex, ez } = c, ti = TINT[Math.floor(q[6] * 5)], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; let W = null;   // (W: the column's shadow, a little wider than the column, so that no light falls through the joints)
        for (const [d0, d1, u, j] of c.bl) {
          const dz = (q[7] - 0.5) * 0.12, P = (p, v, h, t = 0) => [p.x + p.dx * v + ex * t, p.z + p.dz * v + ez * t, p.y - d0 + h, 0], back = j ? Math.max(-0.2, u - 1.1) : -0.12 - q[9] * 0.2, BA = P(a, back, 0, j ? 0 : -gap), BB = P(b, back, 0, j ? 0 : gap), FA = P(a, u * fa + dz, (q[1] - 0.5) * 0.07), FB = P(b, u * fb - dz, (q[2] - 0.5) * 0.07);
          if (!j) for (const [p, o] of [[BA, a], [BB, b]]) { p[2] = SKIN.h(p[0], p[1]) - 0.03; p[4] = [o.r, o.g, o.b]; }   // (the bench's earth runs out over the slab and closes the joints)
          for (const [p, y] of [[BA, a.y], [BB, b.y], [FA, a.y], [FB, b.y]]) p[3] = Math.min(d1 > 8 ? gH(p[0], p[1]) - 0.12 : y - d1, p[2] - 0.12);
          const D = Math.min(d0 + 0.25, (d0 + Math.min(d1, 2.5)) / 2), O = [BA], vis = [front(col[i - 1], D, 'fb') < u * fa - 0.06], ch = (p, r, v) => [mix(p[0], r[0], v), mix(p[1], r[1], v), mix(p[2], r[2], v) - 0.015, mix(p[3], r[3], v)], cut = !far && q[0] < 0.42, v = 0.1 + q[5] * 0.22;
          if (cut && q[0] < 0.21) { O.push(ch(FA, BA, v * 0.7), ch(FA, FB, v)); vis.push(true, true); } else { O.push(FA); vis.push(true); }
          if (cut && q[0] >= 0.21) { O.push(ch(FB, FA, v), ch(FB, BB, v * 0.7)); vis.push(true, true); } else { O.push(FB); vis.push(front(col[i + 1], D, 'fa') < u * fb - 0.06); }
          if (cut && q[0] >= 0.21) vis[vis.length - 1] = front(col[i + 1], D, 'fa') < u * fb - 0.06; O.push(BB); vis.push(false);
          const li = 0.93 + q[3] * 0.14 - (j ? 0.04 : 0), cc = [(a.r + b.r) / 2 * ti[0] * li, (a.g + b.g) / 2 * ti[1] * li, (a.b + b.b) / 2 * ti[2] * li];
          block(chunk(mx, mz), O, vis, cc, cl((FA[2] - FA[3] + FB[2] - FB[3]) * 0.65, 0.4, far ? 1.4 : 0.8), worn ? 0.05 + q[4] * 0.04 : 0);
          const V = [vis[0], true, vis[vis.length - 2], false]; if (W && Math.abs(W.u - u) < 0.2) { [BA, FA, FB, BB].forEach((p, e) => { W.O[e][3] = Math.min(W.O[e][3], p[3]); W.V[e] = W.V[e] || V[e]; }); continue; }
          if (W) sen(W.O, W.V); W = casts(mx, mz, (a.y + b.y) / 2 - d0) ? { u, V, O: [BA, FA, FB, BB].map((p, e) => [p[0] + ex * (e < 2 ? -0.1 : 0.1), p[1] + ez * (e < 2 ? -0.1 : 0.1), p[2], p[3]]) } : null;
        } if (W) sen(W.O, W.V); });
      // broken off and lying below, in heaps; no higher than 0.38 m where a car gets to
      if (!far) for (let s = 0.4; s < len - 0.2; s += 0.45 + R() * 0.8) {
        const q = []; for (let i = 0; i < 10; i++) q.push(R()); const o = at(s); if (o.e < 0.26 || q[0] > 0.8 * ss(0.4, 0.68, vn(o.x / 7.3 + 5.1, o.z / 7.3 + 8.7))) continue;
        const u = o.w + 0.25 + q[1] * q[1] * 2.8, x = o.x + o.dx * u - o.dz * (q[2] - 0.5), z = o.z + o.dz * u + o.dx * (q[2] - 0.5), nr = A.vrNear(x, z), dd = nr.i < 0 ? -1 : nr.dd; if (dd < 2.8 || ctx.excluded(x, z) || padAt(x, z) > 0) continue;
        const l = 0.15 + 0.36 * q[3] * q[3], w = l * (0.6 + 0.35 * q[4]), h = Math.min(dd < 12.5 ? 0.36 : 0.7, l * (0.75 + 0.7 * q[5])), t = q[6] * 6.283, ct = Math.cos(t), st = Math.sin(t), y = SKIN.h(x, z), ti = TINT[Math.floor(q[7] * 5)], li = 0.94 + 0.16 * q[8];
        const O = [[-1, -0.9 + 0.3 * q[1]], [0.75 + 0.2 * q[2], -1], [1, 0.5 * q[9]], [0.5, 1], [-0.95 + 0.35 * q[5], 0.9]].map(([a, b]) => { const px = x + a * l * ct - b * w * st, pz = z + a * l * st + b * w * ct, g = SKIN.h(px, pz); return [px, pz, mix(y, g, 0.7) + h * (1 + a * (q[9] - 0.5) * 0.5 + b * (q[4] - 0.5) * 0.5), Math.min(g, y) - 0.08]; });
        const V = [true, true, true, true, true]; block(chunk(x, z), O, V, [o.r * ti[0] * li, o.g * ti[1] * li, o.b * ti[2] * li], Math.min(l * 2, h * 1.3), dd < 17 && l > 0.25 ? 0.025 + 0.02 * q[4] : 0); fallen++; if (l > 0.28 && casts(x, z, y + h)) sen(O, V);
      }
      // the shade at their foot, running out on the ground: before every column from under its block outwards
      if (!far) col.forEach((c, i) => { if (!c) return; const { a, b, u, gap, ex, ez } = c, gx = (a.dx + b.dx) * a.H / a.w * 0.25, gz = (a.dz + b.dz) * a.H / a.w * 0.25, h = Math.hypot(gx, 1, gz), Q = [];
        for (const [o, f, t, nb] of [[a, c.fa, -gap - 0.03, col[i - 1]], [b, c.fb, gap + 0.03, col[i + 1]]]) {
          const X = o.x + ex * t, Z = o.z + ez * t, v = u * f * 0.9 - 0.05, w = o.w + 0.45 + 0.35 * Math.max(0, o.dx * 0.741 + o.dz * 0.671), x = X + o.dx * w, z = Z + o.dz * w, k = 1 - 0.46 * ss(0.2, 0.55, o.e) * (nb ? 1 : 0.25);
          Q.push([X + o.dx * v, o.y - o.H * v / o.w + 0.04, Z + o.dz * v, k, 9], [x, gH(x, z) + 0.03, z, 1, 0]);
        }
        const [p, q, r, s] = Q, G = chunk(p[0], p[2]); if (p[3] + r[3] > 1.98) return;
        for (const e of (q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]) < 0 ? [p, q, r, r, q, s] : [p, r, q, q, r, s]) vert(G, e[0], e[1], e[2], gx / h, 1 / h, gz / h, a.r * e[3], a.g * e[3], a.b * e[3], 0, e[4]); });
    }
    SIZE = 1e9; return [n - fallen, fallen];
  }
  function rockMeshes(ctx, SK, mat) {
    let nv = 0, nm = 0;
    for (const [c, sh] of [[SK.CH, ''], [SK.SH, 'kamni']].flatMap(([M, sh]) => [...M.values()].map((c) => [bySize(c, !sh), sh]))) { if (!c.p.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(c.u, 2)); g.setAttribute('steep', new THREE.Float32BufferAttribute(c.s, 1)); g.userData.e = c.e; g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.name = sh || 'skala'; m.receiveShadow = true; m.castShadow = !!sh; m.matrixAutoUpdate = false; m.userData.noAO = true; m.userData.lj = true; byDist(m, c.z, !sh); ctx.root.add(m); nv += c.p.length / 3; nm++; }
    // the ledges' shadows: nothing is drawn of these meshes in the picture itself
    for (const p of SK.PL.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = 'police'; m.castShadow = true; m.matrixAutoUpdate = false; m.userData.noAO = m.userData.lj = m.userData.samoSenca = true;
      m.onBeforeRender = () => g.setDrawRange(0, 0); m.onAfterRender = () => g.setDrawRange(0, Infinity); ctx.root.add(m); nv += p.length / 3; nm++; }
    return { verts: nv, meshes: nm };
  }
  /* The rim's rock along the two OSM cliffs (cliffs() above has laid out its sections): its top, its broken edge and its beds in the skin's mesh */
  function rims(SK) {
    const { chunk, vert } = SK;
    const tri = (a, b, c, ca, cb, cc, inn, st) => {
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const h = Math.hypot(nx, ny, nz); if (h < 1e-6) return;
      const sg = nx * (a[0] - inn[0]) + ny * (a[1] - inn[1]) + nz * (a[2] - inn[2]) < 0 ? -1 : 1; nx *= sg / h; ny *= sg / h; nz *= sg / h; const C = chunk(a[0], a[2]);
      for (const [p, q] of sg > 0 ? [[a, ca], [b, cb], [c, cc]] : [[a, ca], [c, cc], [b, cb]]) vert(C, p[0], p[1], p[2], nx, ny, nz, q[0], q[1], q[2], st); };
    const lit = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const soft = (q, p, w) => { const C = chunk(p.v[w][0], p.v[w][2]); for (const [u, k] of [[q, w], [p, w + 1], [p, w], [q, w], [q, w + 1], [p, w + 1]]) { const g = u.n[k], m = Math.hypot(g, 1), c = u.c[k]; vert(C, u.v[k][0], u.v[k][1], u.v[k][2], u.nx * g / m, 1 / m, u.nz * g / m, c[0], c[1], c[2], u.s[k]); } };
    for (const [q, p] of RIMS) {
      const top = [p.in[0], p.in[1] - 20, p.in[2]];
      for (let w = 0; w + 1 < q.v.length; w++) {
        if (w < 2) { soft(q, p, w); continue; }
        const s = q.st[w], a = lit(q.c[w], q.k[w][0]), b = lit(p.c[w], p.k[w][0]), c = lit(p.c[w + 1], p.k[w][1]), d = lit(q.c[w + 1], q.k[w][1]), inn = s > 0.5 ? p.in : top;
        tri(q.v[w], p.v[w], p.v[w + 1], a, b, c, inn, s); tri(q.v[w], p.v[w + 1], q.v[w + 1], a, c, d, inn, s); }
    }
  }
  /* The verges (the builder's ribbons, on the plain grey grit): the ground's ochre, its patches, its bare slabs and drifts of gravel, on a copy of the material */
  function vergeMat(ctx) {
    const X = rockTex(), grit = World.api.vrGritTex(); let mat = null, n = 0;
    ctx.root.traverse((o) => { const m = o.material; if (!o.isMesh || !m || !m.isMeshLambertMaterial || m.map !== grit || m.polygonOffset || o.userData.stranska) return;
      if (!mat) { mat = m.clone();
        mat.onBeforeCompile = (sh) => { sh.uniforms.ghT = { value: X.t }; sh.uniforms.ghG0 = { value: X.h };
          sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D ghT; uniform sampler2D ghG0; varying vec2 vGh;' + CALM).replace(SUNLIT[0], SUNLIT[1] + ' ghRl *').replace('#include <map_fragment>', '').replace('#include <color_fragment>', `#include <color_fragment>
  float ghRl = 1.0;
#ifdef USE_MAP
  vec2 ghP = vUv * 10.0;   // metres: x, -z
  ${STONY}
  vec4 ghA = texture2D( ghT, ghP / 12.0, ${LB} ), ghB = vec4( vGh.x ), ghC = vec4( vGh.y );
  float ghK = smoothstep( 0.52, 0.6, ( ghB.b * 0.55 + ghC.b * 0.45 ) * 0.7 + ghA.g * 0.36 );
  vec3 ghV = diffuse * vColor.rgb * 0.937;
  diffuseColor.rgb = ghV * ( 0.52 + 0.98 * ghRu.g ) * mix( 1.0, 0.7 + 0.6 * ghC.g, 0.55 );   // (as the ground's own shader does it)
${EARTH}
  #if NUM_DIR_LIGHTS > 0
    vec3 ghL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; float ghLo = length( ghL.xz ), ghRe = ghLo / max( ghL.y, 0.2 ), ghNo = 1.0 - smoothstep( 18.0, 36.0, fogDepth ); vec2 ghTo = vec2( ghL.x, -ghL.z ) / max( ghLo, 1e-3 );
    if ( ghNo > 0.02 && dot( directionalLights[ 0 ].color, vec3( 1.0 ) ) > 0.3 ) ghRl = clamp( 1.0 + ${LIFT}, 0.12, 2.2 );
  #endif
  diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, ${GSAT} );
#endif`); wideVert(sh); };
        mat.customProgramCacheKey = () => 'ghoufi-rob-lo'; }
      o.material = mat; softDitch(o); n++; });
    return n;
  }
  /* The country rock in the ground's colour (28. 12.): the hillsides over the canyon show its beds too, paler limestone and redder marl along the height (the
     column of beds(), evened out over 2 m of height, as wide as the terrain's grid can show), wavering and coming and going; none on level ground and none on
     the steep faces, where the rock's own beds are drawn. Only the vertices' colours: nothing more to draw. */
  let BANDS = null;
  function bandAt(g) {
    if (!BANDS) { const B = beds(), n = 512, H = BEDP / n, u = [], W = 5; for (let k = 0; k < n; k++) { const b = B[bedIdx((k + 0.5) * H)]; u.push(b.s ? 0.35 + 0.65 * b.u : 0.12 + 0.3 * b.u); }
      let m = 0; BANDS = new Float32Array(n); for (let k = 0; k < n; k++) { let q = 0; for (let j = -W; j <= W; j++) q += u[(k + j + n) % n]; BANDS[k] = q / (2 * W + 1); m += BANDS[k] / n; } for (let k = 0; k < n; k++) BANDS[k] = World.api.clamp((BANDS[k] - m) * 3.4, -1, 1); }
    const q = (g / BEDP - Math.floor(g / BEDP)) * 512, i = Math.floor(q), f = q - i; return BANDS[i & 511] * (1 - f) + BANDS[(i + 1) & 511] * f;
  }
  const KC = [1, 1, 1];
  function kraj(x, z) {   // the ground's colour at (x, z) times this
    const A = World.api, y = A.vrGround(x, z), sl = A.vrSlope(x, z), a = ss(0.05, 0.16, sl) * (1 - 0.75 * ss(0.5, 0.8, sl)) * ss(0.2, 0.5, vn(x / 47 + 4.4, z / 47 + 9.2) + 0.12);
    const t = bandAt(y + (vn(x / 31, z / 31) - 0.5) * 1.8 + (vn(x / 11 + 17, z / 11 + 5) - 0.5) * 0.9) * a, c = t > 0 ? [0.16, 0.18, 0.23] : [0.05, 0.115, 0.18], w = 0.09 * ss(0.5, 0.85, sl); for (let q = 0; q < 3; q++) KC[q] = (1 + c[q] * t) * (1 + w * (1 + 0.12 * q)); return KC;   // (Sentinel-2: the canyon's walls are paler and calmer than the ground above them, none is rust-red)
  }
  /* The shared builder greys the ground evenly within 4 m of the barrier line (trodden, ploughed). On this bare stony ground such places come and go, on the
     verge and on the land behind it by the same measure, so that the two meet without a step. */
  const TROD = [0.5, 0.48, 0.4];
  const trod = (v, dd, x, z) => { const t = ss(4, 0.6, dd) * 0.45, f = t * (0.2 + 0.8 * ss(0.34, 0.68, vn(x / 5.3 + 31.7, z / 5.3 - 12.4))); return v.map((b, j) => (b - TROD[j] * t) / (1 - t) * (1 - f) + TROD[j] * f); };
  function krajAll(ctx, gm) {
    const A = World.api, T = A.T, all = [], near = new Map(), cell = (i, j) => i * 100003 + j, CELL = 2.5;
    ctx.root.traverse((o) => { if (!o.isMesh || Array.isArray(o.material) || !o.geometry.attributes.color) return; const rob = String(o.material.customProgramCacheKey()) === 'ghoufi-rob-lo';
      if (o.material === gm || rob || /^(skala|kamni|police|rob-ceste)$/.test(o.name)) all.push([o, o.material === gm, rob]); });
    all.sort((a, b) => b[1] - a[1]);   // (the ground first: the verge's outer edge, and the rock where it hardly stands out of the ground, take their colour, light and wide patches from it)
    // the ground's own colour, normal and wide patches (ghVz) over (x, z), out of its triangle there
    const at = (x, z) => { for (const [g, a, b, c] of near.get(cell(Math.floor(x / CELL), Math.floor(z / CELL))) || []) {
      const p = g.attributes.position, x0 = p.getX(a), z0 = p.getZ(a), ux = p.getX(b) - x0, uz = p.getZ(b) - z0, vx = p.getX(c) - x0, vz = p.getZ(c) - z0, d = ux * vz - uz * vx; if (Math.abs(d) < 1e-9) continue;
      const s = ((x - x0) * vz - (z - z0) * vx) / d, t = (ux * (z - z0) - uz * (x - x0)) / d; if (s < -1e-3 || t < -1e-3 || s + t > 1.001) continue;
      return [g.attributes.color, g.attributes.normal, g.attributes.ghVz].map((q) => [0, 1, 2].slice(0, q.itemSize).map((j) => q.array[a * q.itemSize + j] * (1 - s - t) + q.array[b * q.itemSize + j] * s + q.array[c * q.itemSize + j] * t)); } return null; };
    for (const [o, land, rob] of all) { const g = o.geometry, p = g.attributes.position, c = g.attributes.color, N = g.attributes.normal, out = g.userData.e; if (land || rob || out) wideAttr(g); const V = g.attributes.ghVz;
      for (let k = 0; k < p.count; k++) { if (c.itemSize === 4 && c.getW(k) < 0.999) continue; const x = p.getX(k), z = p.getZ(k), m = kraj(x, z); let v = [c.getX(k), c.getY(k), c.getZ(k)];
        if ((rob || land) && A.vrDist(x, z) < 18) { const n = A.vrNear(x, z); if (n.i >= 0 && n.dd < 4) v = trod(v, n.dd, x, z); }
        v = v.map((b, j) => b * m[j]);
        if (rob || out) { const n = A.vrNear(x, z), w = out ? 1 - ss(0.12, 0.5, out[k]) : n.i < 0 ? 0 : ss(0.1, 1.75, Math.abs(n.lat) - (n.lat > 0 ? T.br[n.i] : T.bl[n.i])), E = w > 0 ? at(x, z) : null;
          if (E) { const e = [N.getX(k), N.getY(k), N.getZ(k)].map((b, j) => b + (E[1][j] - b) * w), l = Math.hypot(...e); v = v.map((b, j) => b + (E[0][j] - b) * w); N.setXYZ(k, e[0] / l, e[1] / l, e[2] / l); N.needsUpdate = true;
            if (V) for (let j = 0; j < 2; j++) V.array[k * 2 + j] += (E[2][j] - V.array[k * 2 + j]) * w; } }
        c.setXYZ(k, v[0], v[1], v[2]);
        if (rob && PAD) { const n = A.vrNear(x, z), q = n.i < 0 ? 9 : past(x, z); if (q < 1 && q > -6) { const o = Math.sign(n.lat) * (1.6 - Math.min(0, q)), a = padAt(x + A.T.nx[n.i] * o, z + A.T.nz[n.i] * o) * ss(-5, -0.4, q) * 0.9;   // (beside a car park its pale trodden gravel runs out over the verge)
          if (a > 0) { const G = ctx.gColAt(x, z), v = [c.getX(k), c.getY(k), c.getZ(k)].map((b, j) => b + ((G[j] * 0.5 + PAVE[j] * 0.5) * [1.0, 1.01, 1.04][j] - b) * a); c.setXYZ(k, v[0], v[1], v[2]); } } } }
      c.needsUpdate = true; if (!land || !g.index) continue;
      for (let I = g.index, k = 0; k < I.count; k += 3) { const q = [I.getX(k), I.getX(k + 1), I.getX(k + 2)], X = q.map((e) => p.getX(e)), Z = q.map((e) => p.getZ(e)); if (A.vrDist(X[0], Z[0]) > 62) continue;
        for (let i = Math.floor(Math.min(...X) / CELL); i * CELL <= Math.max(...X); i++) for (let j = Math.floor(Math.min(...Z) / CELL); j * CELL <= Math.max(...Z); j++) { const h = cell(i, j); if (!near.has(h)) near.set(h, []); near.get(h).push([g, ...q]); } } }
  }
  /* Own plants: one texture drawn here (blades, twigs, leaves, fronds), one mesh per 65 m (fewer triangles outside the picture). Sources name the kinds of the Aures' southern slope (esparto grass, white wormwood, Phoenician juniper) and of its oases (oleander, tamarisk, fruit trees), not their places at Ghoufi: number and places are an assumption (on the canyon's floor their density follows the satellite: GREEN). */
  let FT = null; const FW = 512;
  const FL = { alfa: [0, 0, 128, 128], alfa2: [128, 0, 128, 128], armoise: [256, 0, 128, 128], sec: [384, 0, 128, 128], laurier: [0, 128, 128, 128], tamaris: [128, 128, 128, 128], fruit: [256, 128, 128, 128], genevrier: [384, 128, 128, 128], palme: [0, 256, 512, 96], seche: [0, 352, 512, 64], tronc: [0, 416, 256, 96], brins: [256, 416, 128, 96], paille: [384, 416, 128, 96] };
  function floraTex() {
    if (FT) return FT;
    const R = World.api.rng(4185), cv = document.createElement('canvas'); cv.width = cv.height = FW; const g = cv.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round';
    const ink = (h, s, l) => `hsl(${h.toFixed(0)},${s.toFixed(0)}%,${Math.max(4, Math.min(92, l)).toFixed(0)}%)`;
    const cell = (k, f) => { const [x, y, w, h] = FL[k]; g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); g.clip(); g.translate(x, y); f(w, h); g.restore(); };
    /* The low plants are seen from above (the chase camera looks down on the verge), so their pictures are too: needles and twigs from the heart outwards, one
       pixel (about a centimetre) wide, the long old ones lowest. Esparto grass: thin rolled leaves, grey-green among straw. */
    const Q = World.api.rng(4196);
    const needle = (x0, y0, xm, ym, x1, y1, b, hue, sat, l, tip) => { const G = g.createLinearGradient(x0, y0, x1, y1); G.addColorStop(0, ink(hue - 8, sat, l * 0.42)); G.addColorStop(0.42, ink(hue, sat, l)); G.addColorStop(1, ink(hue - tip, sat + 3, l * 1.16)); g.strokeStyle = G; g.lineWidth = b; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xm, ym, x1, y1); g.stroke(); };
    const straw = (d) => (d ? [41 + Q() * 6, 22, 1.2, 2] : [57 + Q() * 15, 14 + Q() * 5, 1, 9]);
    const mop = (n, old, l) => (w) => { const f = Q() * 6.28, c = w / 2;
      for (let k = 0; k < n; k++) { const t = k / n, a = Q() * 6.283, L = c * (0.87 + 0.08 * Math.sin(a * 3 + f) + 0.05 * Math.sin(a * 7 + 2 * f)) * (1 - 0.66 * Math.pow(t, 1.3)) * (0.7 + 0.3 * Q()), r0 = c * (0.05 + 0.2 * Q()) * (1 - 0.5 * t), e = a + (Q() - 0.5) * 0.9, m = a + (e - a) * 0.25, q = (r0 + L) * 0.55, [hue, sat, li, tip] = straw(Q() < old * (1.5 - t));
        needle(c + Math.cos(a) * r0, c + Math.sin(a) * r0, c + Math.cos(m) * q, c + Math.sin(m) * q, c + Math.cos(e) * L, c + Math.sin(e) * L, 1.5 * (1.1 - 0.45 * t) * (0.75 + 0.5 * Q()), hue, sat, l * li * (0.62 + 0.5 * t) * (0.72 + 0.56 * Q()), tip); } };
    // the same needles from the side: a fan from one foot, the outer ones bending over
    const fan = (n, old, l) => (w, h) => { for (let k = 0; k < n; k++) { const a = Q() + Q() - 1, L = h * (0.5 + 0.47 * Math.sqrt(Q())) * (1 - 0.3 * a * a), x0 = w * (0.5 + a * 0.13 + (Q() - 0.5) * 0.06), x1 = w * (0.5 + a * 0.47), [hue, sat, li, tip] = straw(Q() < old);
      needle(x0, h, x0 + (x1 - x0) * 0.3, h - L * 0.8, x1, h - L * (1 - 0.34 * a * a), 1.4 * (0.6 + 0.5 * Q()), hue, sat, l * li * (0.7 + 0.36 * k / n) * (0.78 + 0.44 * Q()), tip); } };
    // white wormwood from above: a low cushion of fine shoots set with tiny grey leaves
    const cushion = (n, hue, sat, l) => (w) => { const f = Q() * 6.28, c = w / 2;
      for (let k = 0; k < n; k++) { const t = k / n, a = Q() * 6.283, L = c * (0.82 + 0.09 * Math.sin(a * 4 + f) + 0.07 * Math.sin(a * 9 + f)) * (1 - 0.86 * Math.pow(t, 1.2)) * (0.75 + 0.3 * Q()), e = a + (Q() - 0.5) * 0.5, x0 = c + Math.cos(a) * L * 0.3, y0 = c + Math.sin(a) * L * 0.3, x1 = c + Math.cos(e) * L, y1 = c + Math.sin(e) * L, li = l * (0.6 + 0.42 * t) * (0.78 + 0.44 * Q());
        g.strokeStyle = ink(36, 16, l * 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        for (let i = 0; i < 8; i++) { const u = 0.25 + 0.8 * i / 7, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, d = e + (i % 2 ? 1 : -1) * (0.5 + Q() * 0.5), m = 1.8 + Q() * 2.2; g.strokeStyle = ink(hue + (Q() - 0.5) * 20, sat, li * (0.72 + 0.46 * u) * (0.82 + 0.36 * Q())); g.lineWidth = 1.15; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(d) * m, y + Math.sin(d) * m); g.stroke(); } } };
    // a dry shrub from above: thin forked twigs, the ground seen between them, a few leaves left
    const twigs = (n, l) => (w) => { const c = w / 2, go = (x, y, a, L, b, d, li) => { const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L; g.strokeStyle = ink(32 + Q() * 9, 15, li); g.lineWidth = b; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.25) * L * 0.5, y + Math.sin(a + 0.25) * L * 0.5, x1, y1); g.stroke();
        if (d) for (let e = 0, m = 2 + (Q() < 0.5); e < m; e++) go(x1, y1, a + (Q() - 0.5) * 1.5, L * (0.5 + 0.35 * Q()), b * 0.72, d - 1, li * (1.02 + 0.16 * Q())); else if (Q() < 0.42) { g.fillStyle = ink(52 + Q() * 14, 17, l * (0.84 + 0.3 * Q())); g.beginPath(); g.ellipse(x1, y1, 1.8, 1.1, a, 0, 6.3); g.fill(); } };
      for (let k = 0; k < n; k++) { const t = k / n, a = k * 2.4 + Q() * 0.8; go(c + Math.cos(a) * 3 * Q(), c + Math.sin(a) * 3 * Q(), a, c * (0.43 - 0.2 * t) * (0.8 + 0.4 * Q()), 1.9, 2, l * (0.52 + 0.55 * t) * (0.85 + 0.3 * Q())); } };
    // a clump of juniper: n tufts of short cord-like twigs, each light on top and dark at its foot, loose at the outline, with dark gaps between them
    const sprays = (n, hue, sat, l) => (w) => { const c = w / 2;
      for (let k = 0; k < n; k++) { const t = k / (n - 1), a = k * 2.4 + Q() * 0.7, r = c * 0.7 * Math.sqrt(1 - t) * (0.78 + 0.34 * Q()), x0 = c + Math.cos(a) * r, y0 = c + Math.sin(a) * r, q = c * (0.17 + 0.1 * Q()), li = l * (0.72 + 0.34 * t) * (0.84 + 0.32 * Q()), h = hue + (Q() - 0.5) * 14;
        for (let i = 0; i < 150; i++) { const u = i / 150, d = Q() * 6.283, p = q * Math.sqrt(Q()) * (1.25 - 0.85 * u), m = u < 0.3 ? 5 + Q() * 4 : 2.6 + Q() * 3.4, e = d + (Q() - 0.5) * 1.5, x = x0 + Math.cos(d) * p, y = y0 + Math.sin(d) * p;
          g.strokeStyle = ink(h + (Q() - 0.5) * 20, sat * (0.8 + 0.4 * Q()), li * (u < 0.3 ? 0.36 + 0.3 * Q() : 0.5 + 0.62 * u * (0.7 + 0.6 * Q()))); g.lineWidth = u < 0.3 ? 1.9 : 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(e) * m, y + Math.sin(e) * m); g.stroke(); } } };
    // foliage in m clumps, each light above and dark below, with gaps between them; the lower ones stand in front
    const leaves = (m, n, hue, sat, l, dab) => (w, h) => { const K = []; for (let k = 0; k < m; k++) { const a = R() * 6.283, r = Math.sqrt(R()) * 0.34; K.push([w * (0.5 + Math.cos(a) * r), h * (0.5 + Math.sin(a) * r), w * (0.09 + R() * 0.08)]); }
      K.sort((a, b) => a[1] - b[1]); for (const [cx, cy, cr] of K) { const P = []; for (let k = 0; k < n; k++) { const a = R() * 6.283, r = Math.pow(R(), 0.6) * cr * (0.9 + 0.35 * Math.sin(a * 5 + cx)); P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85, 0.5 - 0.5 * Math.sin(a) * r / cr]); }
        P.sort((a, b) => a[2] - b[2]).forEach((p) => { g.fillStyle = ink(hue + (R() - 0.5) * 14, sat, l * (0.44 + 0.74 * p[2] + 0.26 * (R() - 0.5))); g.beginPath(); g.ellipse(p[0], p[1], dab * (0.6 + R() * 0.8), dab * 0.45, R() * 3.14, 0, 6.3); g.fill(); }); } };
    const frond = (hue, sat, l, gap, ragged) => (w, h) => {
      for (let x = 34; x < w - 4; x += gap) for (const sd of [-1, 1]) { if (R() < ragged) continue; const q = x / w, L = h * 0.5 * Math.pow(Math.sin(Math.PI * (0.13 + 0.8 * q)), 0.55) * (0.86 + R() * 0.18); g.strokeStyle = ink(hue + (R() - 0.5) * 14, sat, l * (0.62 + 0.62 * R()) * (sd < 0 ? 1.12 : 0.9)); g.lineWidth = 3.6; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + L * 0.45, h / 2 + sd * L * 0.62, x + L * (0.75 + 0.2 * R()), h / 2 + sd * L); g.stroke(); }
      g.strokeStyle = ink(hue - 14, sat, l * 1.35); g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 10, h / 2); g.stroke(); };
    cell('alfa', mop(330, 0.22, 37)); cell('alfa2', mop(290, 0.66, 40)); cell('armoise', cushion(230, 70, 9, 47)); cell('sec', twigs(26, 44)); cell('brins', fan(95, 0.2, 39)); cell('paille', fan(85, 0.68, 42));
    cell('laurier', leaves(11, 60, 92, 30, 36, 6)); cell('tamaris', leaves(12, 70, 80, 22, 44, 4.4)); cell('fruit', leaves(12, 56, 88, 30, 38, 6)); cell('genevrier', sprays(19, 71, 13, 43));
    cell('palme', frond(82, 34, 40, 5.5, 0.02)); cell('seche', frond(36, 38, 46, 7, 0.22));
    cell('tronc', (w, h) => { g.fillStyle = ink(30, 24, 36); g.fillRect(0, 0, w, h); for (let y = 0, r = 0; y < h + 12; y += 9, r++) for (let x = (r % 2) * 11 - 11; x < w + 11; x += 22) { g.fillStyle = ink(31, 26, 40 + R() * 20); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y - 9); g.lineTo(x + 20, y); g.lineTo(x + 10, y + 5); g.fill(); g.strokeStyle = ink(26, 26, 20); g.lineWidth = 1.6; g.stroke(); } });
    // empty pixels take their cell's mean colour: no dark fringe in the smaller mip levels
    const D = g.getImageData(0, 0, FW, FW).data, O = new Uint8Array(D.length); O.set(D);
    for (const [x0, y0, w, h] of Object.values(FL)) { let r = 0, v = 0, b = 0, n = 0; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const q = (y * FW + x) * 4; if (D[q + 3] > 200) { r += D[q]; v += D[q + 1]; b += D[q + 2]; n++; } }
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const q = (y * FW + x) * 4; if (D[q + 3] < 24) { O[q] = r / n; O[q + 1] = v / n; O[q + 2] = b / n; } } }
    FT = new THREE.DataTexture(O, FW, FW, THREE.RGBAFormat); FT.magFilter = THREE.LinearFilter; FT.minFilter = THREE.LinearMipmapLinearFilter; FT.generateMipmaps = false;
    // the smaller pictures: every cell keeps the share of itself that is drawn (thin blades would vanish with distance)
    const share = (P, W, c, k) => { const q = W / FW, x1 = Math.floor((c[0] + c[2]) * q), y1 = Math.floor((c[1] + c[3]) * q); let n = 0, m = 0; for (let y = Math.ceil(c[1] * q); y < y1; y++) for (let x = Math.ceil(c[0] * q); x < x1; x++) { m++; if (P[(y * W + x) * 4 + 3] * k > 76) n++; } return n / (m || 1); };
    const C0 = Object.values(FL).map((c) => share(O, FW, c, 1)); FT.mipmaps = [{ data: O, width: FW, height: FW }];
    for (let W = FW / 2, P = O; W >= 1; W /= 2) { const N = new Uint8Array(W * W * 4); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) for (let e = 0; e < 4; e++) { const a = (y * 2 * W * 2 + x * 2) * 4 + e; N[(y * W + x) * 4 + e] = (P[a] + P[a + 4] + P[a + W * 8] + P[a + W * 8 + 4]) / 4; } const M = N.slice();
      if (W > 15) Object.values(FL).forEach((c, i) => { let lo = 0.5, hi = 6; for (let q = 0; q < 9; q++) { const k = (lo + hi) / 2; if (share(N, W, c, k) < C0[i]) lo = k; else hi = k; } const q = W / FW; for (let y = Math.floor(c[1] * q); y < (c[1] + c[3]) * q; y++) for (let x = Math.floor(c[0] * q); x < (c[0] + c[2]) * q; x++) { const a = (y * W + x) * 4 + 3; M[a] = Math.min(255, N[a] * hi); } });
      FT.mipmaps.push({ data: M, width: W, height: W }); P = N; }
     FT.anisotropy = 1; FT.needsUpdate = true;
    return FT;
  }
  const FLORA = {   // the plants' own buffers, one per 130 m
    CH: null,
    chunk(x, z) { const k = Math.floor(x / 65) + ',' + Math.floor(z / 65); let c = this.CH.get(k); if (!c) this.CH.set(k, c = { p: [], n: [], c: [], u: [], z: [] }); return c; },
    // a, b along the foot, c, d along the top; its picture k (a range f0..f1 of its length), colours below and above, one normal
    quad(C, a, b, c, d, k, lo, hi, N, f0 = 0, f1 = 1) { const [x, y, w, h] = FL[k], u0 = (x + 1.5 + (w - 3) * f0) / FW, u1 = (x + 1.5 + (w - 3) * f1) / FW, v0 = (y + 1.5) / FW, v1 = (y + h - 1.5) / FW;
      for (const [p, u, v, q] of [[a, u0, v1, lo], [b, u1, v1, lo], [c, u1, v0, hi], [a, u0, v1, lo], [c, u1, v0, hi], [d, u0, v0, hi]]) { C.p.push(p[0], p[1], p[2]); C.n.push(N[0], N[1], N[2]); C.c.push(q[0], q[1], q[2]); C.u.push(u, v); C.z.push(SIZE); } }
  };
  let FOOT = [];   // the plants' feet [x, y, z, radius, slope x, slope z]: the shade under each (edges below)
  // where a plant stands and how its ground slopes; leaf = one picture: the middle of its foot, half its width, the way up
  const stand = (x, z, y = SKIN.h(x, z)) => { const q = 0.4, f = (a, b) => Math.max(-1, Math.min(1, (a - b) / (2 * q))); return { C: FLORA.chunk(x, z), x, z, y, dx: f(SKIN.h(x + q, z), SKIN.h(x - q, z)), dz: f(SKIN.h(x, z + q), SKIN.h(x, z - q)) }; };
  function leaf(Q, X, Y, Z, ux, uz, vx, vy, vz, k, lo, hi, N) { const P = (a, b) => { const p = X + ux * a + vx * b, q = Z + uz * a + vz * b; return [Q.x + p, Q.y + Y + vy * b + p * Q.dx + q * Q.dz, Q.z + q]; }; FLORA.quad(Q.C, P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), k, lo, hi, N); }
  const shade = (c, k) => c.map((v) => v * k);
  // the picture k seen from above, laid over a low pyramid: half its side e, its rim y0 and its heart y1 above the ground, turned by a
  function pile(Q, e, y0, y1, k, a, lo, hi, lean) {
    const [x, y, w] = FL[k], m = (x + w / 2) / FW, n = (y + w / 2) / FW, r = (w / 2 - 1.5) / FW, C = Q.C, V = [];
    for (let i = 0; i < 4; i++) { const u = i === 1 || i === 2 ? 1 : -1, v = i > 1 ? 1 : -1, c = Math.cos(a), d = Math.sin(a), p = (u * c - v * d) * e, q = (u * d + v * c) * e; V.push([p, q, m + u * r, n + v * r]); }
    const put = (p, q, h, u, v, c, N) => { C.p.push(Q.x + p, Q.y + h + p * Q.dx + q * Q.dz, Q.z + q); C.n.push(N[0], N[1], N[2]); C.c.push(c[0], c[1], c[2]); C.u.push(u, v); C.z.push(SIZE); };
    for (let i = 0; i < 4; i++) { put(lean[0], lean[1], y1, m, n, hi, [0, 1, 0]); for (const P of [V[i], V[(i + 1) % 4]]) put(P[0], P[1], y0, P[2], P[3], lo, [P[0] / e * 0.5, 0.7, P[1] / e * 0.5]); }
  }
  // a tussock or a low shrub s wide and h tall: two such pyramids, the upper one smaller and turned, and for the grass n fans of upright needles
  const FAN = { alfa: 'brins', alfa2: 'paille' };
  function tussock(Q, s, h, k, tint, R, n = 3) {
    FOOT.push([Q.x, Q.y, Q.z, s * (FAN[k] ? 0.6 : 0.52), Q.dx, Q.dz, h]);
    const a0 = R() * 6.28, b = 0.86 + R() * 0.28, e = s * 0.56, L = [(R() - 0.5) * 0.2 * s, (R() - 0.5) * 0.2 * s];
    SIZE = Math.max(h, s * 0.6) * 1.2;
    pile(Q, e, -0.03, h * 0.66, k, a0, shade(tint, b * 0.7), shade(tint, b * 0.86), L);
    if (n) pile(Q, e * 0.7, h * 0.3, h, k, a0 + 0.785, shade(tint, b * 0.84), shade(tint, b * 1.08), L);
    if (FAN[k]) for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n + (R() - 0.5) * 0.5, c = Math.cos(a), d = Math.sin(a), w = s * 0.46; leaf(Q, c * s * 0.06, -0.04, d * s * 0.06, -d * w, c * w, c * s * 0.24, h * (1.12 + R() * 0.2), d * s * 0.24, FAN[k], shade(tint, b * 0.66), shade(tint, b * 0.92), [c * 0.5, 0.86, d * 0.5]); }
    SIZE = 1e9;
  }
  // a crown of leaves, a bush when y0 = 0: n pictures lying over a dome r wide and h tall, light above and dark below
  function crown(Q, r, h, y0, k, tint, R, n, size = 0.6) {
    const a0 = R() * 6.28, b = 0.86 + R() * 0.28, lo = y0 ? -0.45 : 0.1; SIZE = y0 ? 1e9 : h;
    for (let e = 0; e < n; e++) {
      const s = Math.min(0.99, lo + (1 - lo) * (e + 0.2 + 0.6 * R()) / n), a = a0 + e * 2.4 + (R() - 0.5) * 0.5, c = Math.cos(a), d = Math.sin(a), o = Math.sqrt(1 - s * s), w = r * size * (0.82 + R() * 0.36), j = r * (0.72 + 0.2 * R()), y = y0 + (y0 ? h * (0.5 + 0.42 * s) : h * 0.84 * s), t = (s - lo) / (1 - lo);
      leaf(Q, c * o * j + c * s * w, y - o * w, d * o * j + d * s * w, -d * w, c * w, -c * s * w * 2, o * w * 2, -d * s * w * 2, k, shade(tint, b * (0.56 + 0.42 * t)), shade(tint, b * (0.74 + 0.42 * t)), [c * o * 0.55, 0.72 + 0.4 * s, d * o * 0.55]);   // (light comes through a leaf: none is black on the side away from the sun)
    }
    SIZE = 1e9;
  }
  // a juniper, r its radius and h its height: a few upright clumps, each standing on the slope by itself, grazed uneven (one smooth dome laid on the slope looked like a leaf)
  function juniper(Q, r, h, R) {
    const n = 4 + (R() * 2.5 | 0), a0 = R() * 6.28, b = 0.9 + R() * 0.2;
    FOOT.push([Q.x, Q.y, Q.z, r * 1.2, Q.dx, Q.dz, h * 0.6]);
    for (let k = 0; k < n; k++) { const a = a0 + k * 6.283 / (n - 1) + (R() - 0.5) * 0.7, o = k ? r * (0.44 + 0.24 * R()) : 0, e = r * (k ? 0.36 + 0.2 * R() : 0.6), H = h * (k ? 0.42 + 0.36 * R() : 1), x = Math.cos(a) * o, z = Math.sin(a) * o, t = shade([1.05, 1, 0.97], b * (0.9 + 0.24 * R()));
      const P = { C: Q.C, x: Q.x + x, z: Q.z + z, y: Q.y + x * Q.dx + z * Q.dz, dx: Q.dx * 0.35, dz: Q.dz * 0.35 }; SIZE = H * 1.2;
      pile(P, e * 1.05, H * 0.52, H * 0.84, 'genevrier', R() * 6.28, shade(t, 0.72), shade(t, 1.08), [(R() - 0.5) * 0.5 * e, (R() - 0.5) * 0.5 * e]);
      for (let i = 0, q = R() * 3.14; i < 3; i++) { const u = q + i * 1.047, c = Math.cos(u), d = Math.sin(u), y = (R() - 0.5) * 0.5 * e; leaf(P, -d * y, -0.06 * H, c * y, c * e * 1.08, d * e * 1.08, 0, H * (0.98 + 0.16 * R()), 0, 'genevrier', shade(t, 0.5), shade(t, 1.02), [-d * 0.3, 0.86, c * 0.3]); } }
    SIZE = 1e9;
  }
  function plants(ctx) {
    const A = World.api, T = A.T, R = A.rng(4186), W = [1, 1, 1], DRY = [1.05, 1.02, 0.97]; let n = 0;
    const free = (x, z) => { const nr = A.vrNear(x, z); return nr.i >= 0 && nr.dd > 2.1 && !ctx.excluded(x, z) && padAt(x, z) < 0.05 && !(RL && bedOut(x, z) < 1) && A.vrSlope(x, z) < 0.8 ? nr.dd : -1; };
    for (let s = T.startS - 70; s < T.finishS + 110 && s < T.len - 4; s += 2.4) for (const side of [-1, 1]) {
      const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], many = A.sstep(0.3, 0.72, vn(s / 21 + side * 7, 9.3));
      for (let q = 0; q < 4; q++) {
        if (R() > 0.12 + many * 0.52) continue;
        const o = bar + 2.4 + Math.pow(R(), 1.35) * 34, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, d = free(x, z); if (d < 0) continue;
        const r = R(), dry = R() < 0.35;
        if (r < 0.56) for (let e = 0, m = 1 + Math.floor(R() * 4); e < m; e++) { const a = R() * 6.28, w = e ? 0.7 + R() * 1.1 : 0, X = x + Math.cos(a) * w, Z = z + Math.sin(a) * w; if (free(X, Z) < 0) continue; const v = 0.7 + R() * 0.7; tussock(stand(X, Z), v, v * (0.5 + R() * 0.2), dry ? 'alfa2' : 'alfa', dry ? DRY : W, R); n++; }
        else if (r < 0.8) { const v = 0.45 + R() * 0.55; tussock(stand(x, z), v, v * (0.42 + R() * 0.16), 'armoise', W, R); n++; }
        else if (r < 0.94 || d < 7) { const v = 0.6 + R() * 0.7; tussock(stand(x, z), v, v * 0.52, 'sec', W, R); n++; }
        else { const v = 0.6 + R() * 0.6; juniper(stand(x, z), v, v * (1.5 + R() * 0.7), R); n++; }
      }
      // low dry tufts at the verge's outer edge, on the road's side of the barrier line (the verge's own height); nothing nearer to the asphalt
      for (let q = 0; q < 2; q++) { const p = R(), e = R(), v = 0.32 + R() * 0.34, g = R(); if (p > 0.1 + many * 0.5) continue;
        const o = bar - 0.25 - e * 1.5, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o; if (o < (T.wAt ? T.wAt(i) : T.w) + 2.2 || ctx.excluded(x, z)) continue; const nr = A.vrNear(x, z); if (nr.i < 0 || nr.dd < -2.6) continue;
        tussock(stand(x, z, ctx.vergeY(i, side, o)), v, v * 0.6, g < 0.6 ? 'alfa2' : 'sec', DRY, R, 2); n++; }
    }
    return n;
  }
  /* Between them smaller tufts, a hand or two wide (young esparto grass, dry annuals, seedlings of wormwood): most where the larger plants stand too */
  function tufts(ctx) {
    const A = World.api, T = A.T, R = A.rng(4197), K = [['alfa2', 0.3], ['alfa', 0.5], ['sec', 0.8], ['armoise', 1]]; let n = 0;
    for (let s = T.startS - 70; s < T.finishS + 110 && s < T.len - 4; s += 2.4) for (const side of [-1, 1]) {
      const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], many = A.sstep(0.3, 0.72, vn(s / 21 + side * 7, 9.3));
      for (let q = 0; q < 4; q++) {
        const p = R(), e = R(), a = (R() - 0.5) * 2.4, v = 0.16 + Math.pow(R(), 1.6) * 0.3, g = R(), b = 0.9 + R() * 0.2; if (p > 0.1 + many * 0.42) continue;
        const o = bar - 1.1 + e * 13, x = T.px[i] + T.nx[i] * side * o + T.nz[i] * a, z = T.pz[i] + T.nz[i] * side * o - T.nx[i] * a, nr = A.vrNear(x, z);
        if (nr.i < 0 || nr.dd === 0 && Math.abs(nr.lat) < A.T.w + 2.4 || ctx.excluded(x, z) || padAt(x, z) > 0.05 || (RL && bedOut(x, z) < 1) || A.vrSlope(x, z) > 0.8) continue;
        tussock(nr.dd < 2 ? stand(x, z, ctx.vergeY(nr.i, Math.sign(nr.lat), Math.abs(nr.lat))) : stand(x, z), v, v * 0.5, K.find((c) => g < c[1])[0], [1.04 * b, 1.02 * b, 0.98 * b], R, 0); n++; }
    }
    return n;
  }
  // a date palm h tall: 13 fronds from its top, the inner ones upright and light, the outer ones arching down, dead ones hanging, the trunk two crossed pictures
  function palm(x, y, z, h, R) {
    const C = FLORA.chunk(x, z), a0 = R() * 6.28, la = R() * 6.28, le = R() * 0.09 * h, X = x + Math.cos(la) * le, Z = z + Math.sin(la) * le, Y = y + h, b = 0.84 + 0.28 * R(), q = R(), n = 13, tint = [0.92 + 0.16 * q, 0.86 + 0.06 * q, 0.98];
    for (let i = 0; i < 2; i++) { const c = Math.cos(a0 + i * 1.57) * 0.25, s = Math.sin(a0 + i * 1.57) * 0.25; FLORA.quad(C, [x - c * 1.3, y - 0.3, z - s * 1.3], [X - c, Y, Z - s], [X + c, Y, Z + s], [x + c * 1.3, y - 0.3, z + s * 1.3], 'tronc', [0.62, 0.62, 0.62], [1, 1, 1], [c * 2.6, 0.5, s * 2.6]); }
    const frond = (az, e, bend, L, w, k, lo, hi) => {
      const ca = Math.cos(az), sa = Math.sin(az), r = (R() - 0.5) * 0.9, W = [-sa * Math.cos(r) * w, Math.sin(r) * w, ca * Math.cos(r) * w], N = [ca * 0.45, 0.8, sa * 0.45], go = (p, a) => [p[0] + ca * Math.cos(a) * L / 2, p[1] + Math.sin(a) * L / 2, p[2] + sa * Math.cos(a) * L / 2], at = (p, f) => [p[0] + W[0] * f, p[1] + W[1] * f, p[2] + W[2] * f];
      const p0 = [X, Y, Z], p1 = go(p0, e), p2 = go(p1, e - bend); FLORA.quad(C, at(p0, -0.7), at(p1, -1), at(p1, 1), at(p0, 0.7), k, lo, hi, N, 0, 0.5); FLORA.quad(C, at(p1, -1), at(p2, -1), at(p2, 1), at(p1, 1), k, lo, hi, N, 0.5, 1); };
    for (let i = 0; i < n; i++) { const t = i / (n - 1), f = b * (1.08 - 0.42 * t); SIZE = i % 5 === 2 || i % 5 === 4 ? 1.2 : 1e9; frond(a0 + i * 2.4 + (R() - 0.5) * 0.3, 1.3 - 1.35 * t, 0.7 + 0.4 * t, 3.5 + 1.2 * R(), 0.62, 'palme', shade(tint, f * 0.74), shade(tint, f)); }
    SIZE = 1; for (let i = 0; i < 3; i++) frond(a0 + i * 2.2 + R(), -1.15, 0.3, 1.7 + 0.6 * R(), 0.34, 'seche', [0.72, 0.7, 0.66], [0.92, 0.9, 0.86]); SIZE = 1e9;
  }
  // what grows on the canyon's floor (FLOOR.trees): palms, the gardens' fruit trees, thickets of oleander and tamarisk along the water
  function oasis() {
    const R = World.api.rng(4194), gH = World.api.vrGround, N = [0, 0, 0];
    for (const [kind, x, z, h] of FLOOR.trees) { const y = gH(x, z); N[kind]++;
      if (!kind) { palm(x, y, z, h, R); continue; }
      const Q = { C: FLORA.chunk(x, z), x, z, y, dx: 0, dz: 0 }, q = R();
      if (kind === 1) { const a = R() * 3.14; for (let i = 0; i < 2; i++) { const c = Math.cos(a + i * 1.57) * 0.13, s = Math.sin(a + i * 1.57) * 0.13; FLORA.quad(Q.C, [x - c, y - 0.2, z - s], [x - c, y + h * 0.55, z - s], [x + c, y + h * 0.55, z + s], [x + c, y - 0.2, z + s], 'tronc', [0.5, 0.5, 0.5], [0.8, 0.8, 0.8], [c * 5, 0.5, s * 5]); }
        crown(Q, h * (0.4 + 0.12 * R()), h * 0.74, h * 0.2, 'fruit', [0.74 + 0.26 * q, 0.76 + 0.1 * q, 0.84], R, 9, 0.66); }
      else crown(Q, h * (0.75 + 0.35 * R()), h, 0, q < 0.6 ? 'laurier' : 'tamaris', q < 0.6 ? [0.86, 0.88, 0.86] : [0.94, 0.94, 0.92], R, 7, 0.66); }
    return N;
  }
  function floraMeshes(ctx) {
    const map = floraTex(), mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.3, side: THREE.DoubleSide }); let nv = 0, nm = 0;
    // both sides of a leaf in the light of its one normal
    // (so the light of the other side is not worked out at all: DOUBLE_SIDED off in the shaders, both sides still drawn)
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.split('( gl_FrontFacing ) ? vLightFront : vLightBack').join('vLightFront').split('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack').join('vIndirectFront'); for (const k of ['vertexShader', 'fragmentShader']) sh[k] = '#undef DOUBLE_SIDED\n' + sh[k]; };
    mat.customProgramCacheKey = () => 'ghoufi-flora2';
    for (const c of [...FLORA.CH.values()].map((c) => bySize(c))) { if (!c.p.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(c.u, 2)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.name = 'rastje'; m.matrixAutoUpdate = false; m.userData.noAO = true; m.userData.lj = true; byDist(m, c.z); ctx.root.add(m); nv += c.p.length / 3; nm++; }
    FLORA.CH = null;
    return { verts: nv, meshes: nm };
  }
  /* The road's edge and the shade under the plants (27. 12.), one see-through mesh per ~130 m of road:
     - the grit of the verge lies over the edge of the asphalt and over the builder's even shoulder strip in a ragged band, wider here and narrower there
       (vertex alpha 1 to 2: how much of it, broken up by the ground's own noise and rubble in the shader);
     - under every plant a soft dark patch (alpha 0 to 1), so that it stands on the ground in the rain and in the shade too.
     The widths are an assumption (docs/proge/ghoufi-raziskava.md); only a picture on the ground, no height or barrier changes. */
  function edges(ctx) {
    const A = World.api, T = A.T, X = rockTex(), SR = ctx.out.cestaRob || [], CH = new Map(); let n = 0;
    const chunk = (i) => { const k = Math.floor(i * T.len / T.N / 65); let c = CH.get(k); if (!c) CH.set(k, c = { p: [], n: [], c: [], u: [], I: [] }); return c; };
    const put = (C, x, y, z, N, c, a) => { C.p.push(x, y, z); C.n.push(N[0], N[1], N[2]); C.c.push(c[0], c[1], c[2], a); C.u.push(x / 10, -z / 10); return C.p.length / 3 - 1; };
    const UP = [0, 1, 0], ds = T.len / T.N, open = (i) => SR.some((u) => i * ds > u[0] - 3 && i * ds < u[1] + 3);
    for (const side of [-1, 1]) { let L = null, LC = null;
      const row = (C, i) => { const s = i * ds, w = T.wAt ? T.wAt(i) : T.w, bar = side > 0 ? T.br[i] : T.bl[i], f = vn(s / 9 + side * 31, 2.7), g = vn(s / 2.3 + side * 17, 6.1);
        const inn = 0.26 + 0.2 * f + 0.06 * g, out = Math.min(bar - w - 0.9, 1.15 + 1.1 * vn(s / 13 + side * 5, 8.8)), V = [];
        for (const [o, a] of [[w - 0.35 - inn * 1.3, 1], [w - inn * 0.45, 1.42], [w + 0.6, 1.9], [w + out, 1]]) {
          const q = side * o, x = T.px[i] + T.nx[i] * q, z = T.pz[i] + T.nz[i] * q, y = o > w + 0.6 ? ctx.vergeY(i, side, o) + 0.02 : T.hy[i] + (o > w ? 0.002 : 0.032), c = ctx.gColAt(x, z); V.push(put(C, x, y, z, UP, c, a)); }
        return V; };
      for (let i = 0; i < T.N - 2;) {   // (the whole road: the back of the starting grid stands 160 m before the start line)
        const j = Math.abs(Math.sin(T.hd[i + 2] - T.hd[i])) < 0.05 && chunk(i) === chunk(i + 2) ? i + 2 : i + 1;   // (every 4 m where the road runs straight)
        if (open(i) || open(j)) { L = null; i = j; continue; }
        const C = chunk(i); if (!L || LC !== C) L = row(C, i); LC = C; const V = row(C, j);
        for (let k = 0; k < 3; k++) { const q = [L[k], L[k + 1], V[k + 1], V[k]]; if (side < 0) C.I.push(q[0], q[2], q[1], q[0], q[3], q[2]); else C.I.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
        L = V; i = j; n++; } }
    /* The road's markings (30. 12.: 11 m of road and lines), in the same meshes after the grit, so without a draw call of their own (vertex alpha 2.5 = paint).
       White, as Algeria marks its roads (docs/proge/ghoufi-raziskava.md); the pattern is the French one it follows: the centre 3 m dashes and 10 m gaps, 3 m and
       1.33 m for 52 m before an unbroken stretch, unbroken through the tighter bends; the edge lines unbroken, broken off at a side road on its side only. */
    const PAINT = [0.9, 0.89, 0.84], at = (s, q) => { const f = Math.max(0, Math.min(T.N - 1.001, s / ds)), i = Math.floor(f), t = f - i, j = i + 1, m = (A1) => A1[i] + (A1[j] - A1[i]) * t; return [m(T.px) + m(T.nx) * q, m(T.hy) + 0.034, m(T.pz) + m(T.nz) * q]; };
    const line = (s0, s1, o0, o1, sd) => {   // from s0 to s1 along the road, from o0 to o1 across it (sd: measured in from that side's edge; 0: from the middle), split at the road's own samples
      for (let a = s0; a < s1 - 0.02;) { const i = Math.floor(a / ds + 1e-4), b = Math.min(s1, (i + 1) * ds), C = chunk(i), q = (s, o) => { if (!sd) return o; const k = T.idx(s); return sd * ((T.wAt ? T.wAt(k) : T.w) - o); }, K = [];
        for (const [s, o] of [[a, o0], [a, o1], [b, o1], [b, o0]]) { const p = at(s, q(s, o)); K.push(put(C, p[0], p[1], p[2], UP, PAINT, 2.5)); }
        if (sd < 0) C.I.push(K[0], K[2], K[1], K[0], K[3], K[2]); else C.I.push(K[0], K[1], K[2], K[0], K[2], K[3]);
        a = b; } };
    const END = (T.N - 2) * ds, full = [];   // (the unbroken stretches of the centre line)
    for (const c of T.corners) if (c.sev >= 2) { const a = Math.max(0, c.i0 * ds - 30), b = Math.min(END, c.i1 * ds + 30), l = full[full.length - 1]; if (l && a < l[1] + 60) l[1] = Math.max(l[1], b); else full.push([a, b]); }
    for (const [a, b] of full) line(a, b, -0.075, 0.075, 0);
    for (let k = 0, from = 0; k <= full.length; k++) { const to = k < full.length ? full[k][0] : END, warn = k < full.length ? Math.max(from, to - 52) : to;
      for (let s = from + 5; s + 3 <= warn; s += 13) line(s, s + 3, -0.075, 0.075, 0);
      for (let s = to - 4.33; k < full.length && s >= warn; s -= 4.33) line(s, s + 3, -0.075, 0.075, 0);
      if (k < full.length) from = full[k][1]; }
    for (const side of [-1, 1]) { let s = 0; for (const [a, b] of SR.filter((u) => !u[2] || u[2] === side).map((u) => [u[0] - 1, u[1] + 1]).sort((p, q) => p[0] - q[0]).concat([[END, END]])) { if (a > s) line(s, Math.min(a, END), 0.68, 0.5, side); s = Math.max(s, b); } }
    const DARK = [0.13, 0.105, 0.075];
    // (the shade under a plant lies a little away from the day's sun, by a quarter of the plant's height, and is that much longer)
    for (const [x, y, z, r, dx, dz, h] of FOOT) { const nr = A.vrNear(x, z); if (nr.i < 0 || Math.abs(nr.lat) > 38) continue;   // (farther out it is a pixel or two)
      const C = chunk(nr.i), m = Math.hypot(dx, 1, dz), N = [-dx / m, 1 / m, -dz / m], R0 = [], lg = r + h * 0.25;
      for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { const o = a * lg + h * 0.28, X1 = 0.741 * o - 0.671 * b * r, Z1 = 0.671 * o + 0.741 * b * r; R0.push(put(C, x + X1, y + 0.045 + X1 * dx + Z1 * dz, z + Z1, N, DARK, r < 0.75 ? 0.48 : 0.62)); C.u[C.u.length - 2] = a; C.u[C.u.length - 1] = b; }
      C.I.push(R0[0], R0[1], R0[2], R0[0], R0[2], R0[3]); }
    FOOT = [];
    const mat = new THREE.MeshLambertMaterial({ map: A.vrGritTex(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    mat.onBeforeCompile = (sh) => { sh.uniforms.ghG0 = { value: X.g };
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D ghG0;').replace('#include <color_fragment>', `
#ifdef USE_MAP
  float ghS = vColor.a;
  if ( ghS < 0.999 ) diffuseColor = vec4( vColor.rgb, ghS * ( 1.0 - smoothstep( 0.1, 1.0, length( vUv ) ) ) );   // the shade under a plant (vUv: from its foot, -1 to 1)
  else if ( ghS > 2.0 ) {   // the painted lines: worn thin and chipped by the grit's own noise, in long faded stretches (metres: x, -z)
    vec4 ghE = texture2D( ghG0, vUv * 1.754 + 0.4, ${LB} ), ghF = texture2D( ghG0, vUv * 0.27 + 0.1 );
    diffuseColor.rgb = vColor.rgb * ( 0.86 + 0.28 * ghE.b );
    diffuseColor.a = ( 0.86 + 0.3 * ( ghF.b - 0.5 ) ) * ( 1.0 - 0.62 * smoothstep( 0.5, 0.72, ghE.r + ( ghF.r - 0.45 ) * 0.5 ) );
  }
  else {
    vec2 ghP = vUv * 10.0;   // metres: x, -z
    vec4 ghE = texture2D( ghG0, ghP / 5.7 + 0.4, ${LB} );
    diffuseColor.rgb *= ( 0.63 + 0.62 * ghE.r ) * vColor.rgb * vec3( 1.0, 0.99, 0.96 ) * ( 0.98 + 1.0 * ( ghE.r - 0.45 ) + 0.16 * ( ghE.b - 0.5 ) );
    diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, ${GSAT} );
    float ghQ = ghS - 0.93 + ( ghE.b - 0.5 ) * 0.3;   // grit, and a thin dust blown further in over the asphalt
    diffuseColor.a = max( smoothstep( 0.5, 0.68, ghQ + ( ghE.r - 0.45 ) * 0.8 ), 0.34 * smoothstep( 0.1, 0.6, ghQ ) ) * smoothstep( 0.0, 0.2, ghS - 1.0 );
  }
  if ( diffuseColor.a < 0.02 ) discard;
#endif`); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', ''); };
    const kE = 'ghoufi-rob-ceste-crte'; mat.customProgramCacheKey = () => kE;
    let nm = 0, nv = 0;
    for (const C of CH.values()) { if (!C.I.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(C.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(C.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C.c, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(C.u, 2)); g.setIndex(C.I);
      const m = new THREE.Mesh(g, mat); m.name = 'rob-ceste'; m.receiveShadow = true; m.renderOrder = 0.5; m.matrixAutoUpdate = false; m.userData.noAO = true; m.userData.lj = true; ctx.root.add(m); nm++; nv += C.I.length; }
    return { rows: n, meshes: nm, verts: nv };
  }
  /* The ditch at the barrier line is one even fold along the whole road: its light comes and goes as if worn down and filled here and there (the normals only,
     the heights stay) */
  function softDitch(o) {
    const p = o.geometry.attributes.position, q = o.geometry.attributes.normal; if (!q || o.userData.ghZ) return; o.userData.ghZ = true;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), w = 0.45 + 0.5 * ss(0.3, 0.65, vn(x / 11 + 3.1, z / 11 + 7.7)); let a = q.getX(k) * (1 - w), b = q.getY(k) * (1 - w) + w, c = q.getZ(k) * (1 - w); const m = Math.hypot(a, b, c) || 1; q.setXYZ(k, a / m, b / m, c / m); }
    q.needsUpdate = true;
  }
  /* ---------------- the village (26. 12.): walls of the local stone bonded with earth, flat earthen roofs carried by palm trunks and branches, many
     houses in ruin (docs/proge/ghoufi-raziskava.md). The places and the number of the houses are those of `landmark`; the stones' size, the upper
     rooms, the ruins' shapes and which house is the tall communal store are assumptions.
     - vasTex: 4 m a tile (r: the wall's courses of rubble, g: a stone's hue, b: the beaten earth of the roofs, a: loose stones seen from above);
     - vasMat: picks by the face's direction: a wall gets the courses along its own length, a face that looks up the earth. A face's kind is in uv.x:
       0 wall or roof by its direction, 1 loose stones on top (copings, rubble), 2 timber and dark openings, 3 paving. No mesh but one per 130 m ---------------- */
  const VAS = { CH: null, tex: null, list: [] }, WOOD = [0.4, 0.32, 0.23], WALLC = [0.67, 0.585, 0.47], EARTHC = [0.67, 0.6, 0.49];
  const UV = [0, 1, 2, 3].map(k => [[k, 0], [k, 0], [k, 0], [k, 0]]), tone = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
  const vasAt = (x, z) => { const k = Math.floor(x / 30) + ',' + Math.floor(z / 30); let g = VAS.CH.get(k); if (!g) VAS.CH.set(k, g = new World.api.GB(true)); return g; };
  function vasTex() {
    if (VAS.tex) return VAS.tex;
    const A = World.api, R = A.rng(4187), ss = A.sstep, n = 512, L = 4, d = new Uint8Array(n * n * 4), oct = m => tileNoise(R, m);
    const o4 = oct(4), o8 = oct(8), o8b = oct(8), o24 = oct(24), o24b = oct(24), o64 = oct(64), o128 = oct(128), big = tileCells(R, 10, 0.4, L), peb = tileCells(R, 30, 0.2, L);
    const rows = []; for (let y = 0; y < L - 0.01;) { let h = 0.16 + R() * 0.19; if (L - y - h < 0.16) h = L - y; const st = [];
      for (let x = 0; x < L - 0.01;) { let w = 0.2 + h * 0.4 + R() * R() * 0.6; if (L - x - w < 0.22) w = L - x; st.push({ x, w, l: R(), u: R() }); x += w; } rows.push({ y, h, o: R() * L, st }); y += h; }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, v = (j + 0.5) / n, k = (j * n + i) * 4, f1 = o24(u, v), f2 = o64(u, v), f3 = o128(u, v);
      // the wall: rough courses, each stone with its own tone and hue, lit on its upper edge, dark in the joint under it
      const yy = (v * L + (o8(u, v) - 0.5) * 0.15 + (f1 - 0.5) * 0.06 + L) % L; let r = 0; while (r < rows.length - 1 && yy >= rows[r].y + rows[r].h) r++; r = rows[r];
      const xx = (u * L + (o8b(u, v) - 0.5) * 0.12 + (o24b(u, v) - 0.5) * 0.07 + r.o + L) % L; let s = 0; while (s < r.st.length - 1 && xx >= r.st[s].x + r.st[s].w) s++; s = r.st[s];
      const p = xx - s.x, q = yy - r.y, ex = Math.min(p, s.w - p), ey = Math.min(q, r.h - q), c = 0.07, e = ex < c && ey < c ? c - Math.hypot(c - ex, c - ey) : Math.min(ex, ey);
      const jw = 0.008 + 0.03 * o4(u, v), m = ss(jw, jw + 0.022, e), st = 0.6 + (s.l - 0.5) * 0.46 + (f1 - 0.5) * 0.14 + (f2 - 0.5) * 0.16 + (f3 - 0.5) * 0.12 + 0.13 * (1 - ss(0, 0.08, r.h - q)) - 0.2 * (1 - ss(0, 0.09, q));
      const mo = 0.2 + 0.24 * o4(v, u) + (f2 - 0.5) * 0.12;
      d[k] = 255 * A.clamp(mo + (st - mo) * m, 0, 1); d[k + 1] = 255 * A.clamp(0.5 + (s.u - 0.5) * m, 0, 1);
      // the beaten earth: soft patches, small stones in it
      const g = peb(u, v), pe = g[2] > 0.72 ? 1 - ss(0.025, 0.045, g[0] / 30 * L) : 0;
      d[k + 2] = 255 * A.clamp(0.5 + (o8(v, u) - 0.5) * 0.34 + (f1 - 0.5) * 0.24 + (f2 - 0.5) * 0.2 + (f3 - 0.5) * 0.14 + pe * (g[2] > 0.86 ? 0.2 : -0.2), 0, 1);
      // loose stones: rough blocks with dark gaps
      const b = big(u + (f1 - 0.5) * 0.02, v + (o24b(u, v) - 0.5) * 0.02);
      d[k + 3] = 255 * A.clamp((0.56 + (b[2] - 0.5) * 0.5 + (f2 - 0.5) * 0.16 + (f3 - 0.5) * 0.12 + (b[3] * 0.4 + b[4] * 0.6) * 0.5) * (0.3 + 0.7 * ss(0.006, 0.06, b[1])), 0, 1);
    }
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true;
    return VAS.tex = t;
  }
  function vasMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }), X = vasTex();
    m.onBeforeCompile = (sh) => {
      sh.uniforms.vsT = { value: X };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vVp; varying vec3 vVn; varying float vVk;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vVp = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vVn = normal; vVk = uv.x;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D vsT; varying vec3 vVp; varying vec3 vVn; varying float vVk;').replace(...SUNLIT)
        .replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec3 n = normalize( vVn );
    vec2 q = vec2( dot( vVp.xz, normalize( vec2( -n.z, n.x ) + 1e-4 ) ), vVp.y ) / 4.0;
    // one look-up, the wall's or the roof's, whichever way the face looks: read before the branches, so that its level of detail is a sure one (a face has one
    // normal and one kind, so the place read does not jump within it)
    vec4 t = texture2D( vsT, n.y < 0.72 ? q : vVp.xz / 4.0 );
    vec3 k;
    if ( vVk > 1.5 && vVk < 2.5 ) k = vec3( 1.0 );
    else if ( n.y < 0.72 ) k = mix( vec3( 1.12, 0.99, 0.86 ), vec3( 0.98, 1.02, 1.05 ), t.g ) * ( 0.38 + 1.16 * t.r ) * 1.02;
    else { vec3 earth = vec3( 1.02, 1.0, 0.97 ) * ( 0.52 + 0.96 * t.b ), loose = mix( vec3( 1.12, 0.96, 0.83 ), vec3( 1.0, 1.02, 1.04 ), t.g ) * ( 0.36 + 1.2 * t.a ); k = vVk < 0.5 ? earth : vVk < 1.5 ? loose : mix( earth, loose, 0.34 ); }
    diffuseColor.rgb *= k;
  if ( vVk < 1.5 || vVk > 2.5 ) diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, 0.8 );   // (the valley's own stone: the rock's calm colour, js: GSAT)
  }`);
    };
    m.customProgramCacheKey = () => 'ghoufi-vas2-lo';
    return m;
  }

  /* one room: four walls of uneven height round a flat roof, or round a ruin's floor of rubble. P(u, v): the house's frame -> [x, z]; b = [u0, u1, v0, v1];
     yf: the walls' foot (under the ground), yr: the roof's level, top(k, t): the wall's height over it on side k (0 up the slope, 1 at +u, 2 down the
     slope, 3 at -u) at the share t of its length; seg: the longest piece of a wall */
  function room(g, P, b, yf, yr, top, seg, wc, rc, ruin, Q) {
    const [u0, u1, v0, v1] = b, uc = (u0 + u1) / 2, vc = (v0 + v1) / 2, th = 0.5, BAT = 0.05, j = () => (Q() - 0.5) * 0.26;
    const C = [[u0 + j(), v0 + j()], [u1 + j(), v0 + j()], [u1 + j(), v1 + j()], [u0 + j(), v1 + j()]], I = C.map(([u, v]) => [u + (u < uc ? th : -th), v + (v < vc ? th : -th)]), N = [];
    const mix = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], at = (p, y) => { const [x, z] = P(p[0], p[1]); return [x, y, z]; };
    for (let k = 0; k < 4; k++) { const a = C[k], c = C[(k + 1) % 4], n = Math.max(1, Math.round(Math.hypot(a[0] - c[0], a[1] - c[1]) / (k === 2 && !ruin ? 9 : seg)));
      for (let i = 0; i < n; i++) N.push({ o: mix(a, c, i / n), i: mix(I[k], I[(k + 1) % 4], i / n), h: yr + top(k, i / n) }); }
    const mid = at([uc, vc], (yf + yr) / 2), foot = p => [p[0] + (p[0] - uc) * BAT, p[1] + (p[1] - vc) * BAT], cap = tone(wc, 1.16), lo = tone(wc, 0.62), hi = tone(wc, 0.95);
    for (let k = 0; k < N.length; k++) { const a = N[k], c = N[(k + 1) % N.length], f = 0.94 + Q() * 0.12, m = mix(a.o, c.o, 0.5);
      g.quadO(at(foot(a.o), yf), at(foot(c.o), yf), at(c.o, c.h), at(a.o, a.h), tone(wc, f), mid, UV[0]);
      g.quadO(at(a.o, a.h), at(c.o, c.h), at(c.i, c.h), at(a.i, a.h), tone(cap, f), [mid[0], yf - 9, mid[2]], UV[1]);
      const out = at([m[0] * 3 - uc * 2, m[1] * 3 - vc * 2], yr);
      if (Math.max(a.h, c.h) > yr + 0.12) g.quadO(at(a.i, yr - 0.1), at(c.i, yr - 0.1), at(c.i, c.h), at(a.i, a.h), wc, out, UV[0], [lo, lo, hi, hi]); }
    const dn = [mid[0], yf - 9, mid[2]];
    if (!ruin) { const c0 = at([uc, vc], yr - 0.03), e = tone(rc, 0.82), q = I.map(p => at(p, yr)); for (let k = 0; k < 4; k++) g.triO(c0, q[k], q[(k + 1) % 4], tone(rc, 1.05), dn, e, e, UV[0][0], UV[0][0], UV[0][0]); }
    else {   // (the fallen roof and walls: a floor of rubble, heaped to one corner)
      const n = 3, H = [], cu = Q() < 0.5 ? 0 : 1, cv = Q() < 0.5 ? 0 : 1; for (let q = 0; q <= n; q++) for (let p = 0; p <= n; p++) { const w = Math.max(0, 1 - Math.hypot(p / n - cu, q / n - cv)); H.push([mix(mix(I[0], I[1], p / n), mix(I[3], I[2], p / n), q / n), yr + w * 0.9 + Q() * 0.3 - 0.1]); }
      for (let q = 0; q < n; q++) for (let p = 0; p < n; p++) { const v = [H[q * (n + 1) + p], H[q * (n + 1) + p + 1], H[(q + 1) * (n + 1) + p + 1], H[(q + 1) * (n + 1) + p]].map(a => at(a[0], a[1])); g.quadO(v[0], v[1], v[2], v[3], tone(rc, 0.72 + Q() * 0.2), dn, UV[1]); }
      for (let k = 0, m = 1 + Math.floor(Q() * 3); k < m; k++) { const t = 0.15 + Q() * 0.7, s = Math.min(0.9, Math.max(0.1, t + (Q() - 0.5) * 0.5)), y0 = yr + 0.5 + Q() * 0.5, fall = Q() < 0.5; beam(g, at(mix(I[0], I[1], t), y0 + 0.25), at(mix(I[3], I[2], s), fall ? yr + 0.1 : y0 + Q() * 0.3), 0.09 + Q() * 0.04); }
    }
    // an opening on side k at the share t, its foot at y: dark, a timber lintel over it
    return (k, t, y, w, h) => { const a = C[k], c = C[(k + 1) % 4], L = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, nu = (c[1] - a[1]) / L, nv = -(c[0] - a[0]) / L, sg = nu * (a[0] - uc) + nv * (a[1] - vc) < 0 ? -1 : 1;
      const S = (s, yy, o) => { const p = mix(a, c, t + s / L), f = 1 + BAT * A01((yr - yy) / Math.max(0.5, yr - yf)); return at([uc + (p[0] - uc) * f + nu * sg * o, vc + (p[1] - vc) * f + nv * sg * o], yy); };
      g.quadO(S(-w / 2, y, 0.04), S(w / 2, y, 0.04), S(w / 2, y + h, 0.04), S(-w / 2, y + h, 0.04), DARK, mid, UV[2]);
      g.quadO(S(-w / 2 - 0.2, y + h, 0.09), S(w / 2 + 0.2, y + h, 0.09), S(w / 2 + 0.2, y + h + 0.17, 0.09), S(-w / 2 - 0.2, y + h + 0.17, 0.09), WOOD, mid, UV[2]); };
  }
  const A01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  // a trunk or a branch used as a beam: three faces of it, from a to b
  function beam(g, a, b, r) {
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, px = -dz / l * r, pz = dx / l * r, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - r, (a[2] + b[2]) / 2];
    const at = (p, s, y) => [p[0] + px * s, p[1] + y, p[2] + pz * s];
    g.quadO(at(a, -0.6, r), at(b, -0.6, r), at(b, 0.6, r), at(a, 0.6, r), tone(WOOD, 1.15), mid, UV[2]);
    for (const s of [-1, 1]) g.quadO(at(a, s * 0.6, r), at(b, s * 0.6, r), at(b, s, -r), at(a, s, -r), tone(WOOD, 0.8), mid, UV[2]);
  }
  /* a free wall of dry stone along the points L ([x, z, top, foot]), th thick, with a row of single coping stones on it if cop */
  function dry(g, L, th, col, cop, Q) {
    const n = L.length, D = L.map((p, k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * th / 2, (b[0] - a[0]) / l * th / 2]; });
    const at = (k, s, y) => [L[k][0] + D[k][0] * s, y, L[k][1] + D[k][1] * s];
    for (let k = 0; k + 1 < n; k++) { const f = tone(col, 0.94 + Q() * 0.12), mid = [(L[k][0] + L[k + 1][0]) / 2, (L[k][2] + L[k][3]) / 2, (L[k][1] + L[k + 1][1]) / 2];
      for (const s of [-1, 1]) g.quadO(at(k, s * 1.08, L[k][3]), at(k + 1, s * 1.08, L[k + 1][3]), at(k + 1, s, L[k + 1][2]), at(k, s, L[k][2]), f, mid, UV[0]);
      if (!cop) g.quadO(at(k, -1, L[k][2]), at(k + 1, -1, L[k + 1][2]), at(k + 1, 1, L[k + 1][2]), at(k, 1, L[k][2]), tone(f, 1.14), [mid[0], mid[1] - 9, mid[2]], UV[1]);
      else for (let l = Math.hypot(L[k + 1][0] - L[k][0], L[k + 1][1] - L[k][1]), s = 0; s < l - 0.05;) { let w = 0.38 + Q() * 0.4; if (l - s - w < 0.3) w = l - s; const p = i => [L[k][0] + (L[k + 1][0] - L[k][0]) * i / l, L[k][1] + (L[k + 1][1] - L[k][1]) * i / l, L[k][2] + (L[k + 1][2] - L[k][2]) * i / l], c = p(s + w / 2), r = Math.atan2(L[k + 1][1] - L[k][1], L[k + 1][0] - L[k][0]) + (Q() - 0.5) * 0.05;
        World.api.box(g, c[0], c[2] - 0.02, c[1], w - 0.05, 0.12 + Q() * 0.07, th + 0.12 + (Q() - 0.5) * 0.08, r, tone(col, 0.98), tone(col, 1.08 + Q() * 0.26), true); s += w; } }
    for (const k of [0, n - 1]) { const q = k ? n - 2 : 1, i = [L[q][0], (L[k][2] + L[k][3]) / 2, L[q][1]]; g.quadO(at(k, -1.08, L[k][3]), at(k, 1.08, L[k][3]), at(k, 1, L[k][2]), at(k, -1, L[k][2]), tone(col, 0.95), i, UV[0]); }
  }
  // the houses of the list (js: house): most with a lip round the roof, some with a room on it, the ruins open to the sky
  function village(ctx) {
    const A = World.api, T = A.T, Q = A.rng(4188), gH = A.vrGround; let nR = 0, nU = 0, st = null, sb = 0;
    // the tall communal store in the middle of the village: the largest standing house near the viewpoint
    for (const h of VAS.list) { const dv = Math.hypot(h.x - VX, h.z - VZ); if (!h.ruin && dv > 22 && dv < 75 && h.rd < 48 && h.w * h.d > sb) { sb = h.w * h.d; st = h; } }
    for (const h of VAS.list) {
      const { x, z, w, d, rot, lo, hi, ruin, yf } = h, g = vasAt(x, z), c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => [x + u * c - v * s, z + u * s + v * c], wc = WALLC.map((v, k) => v + (h.col[k] - STONE[k]) * 0.55 + (Q() - 0.5) * 0.03), rc = tone(EARTHC, 0.94 + Q() * 0.12);
      const y0 = lo - 1.2, y1 = h.y1 + (h === st ? 5.2 : 0), b = [-w / 2, w / 2, -d / 2, d / 2];
      if (ruin) { nR++;
        const lip = 1.1 + Q() * 1.1, br = Math.floor(Q() * 4), bt = 0.2 + Q() * 0.6, ph = Q() * 9, H = [0, 0, 0, 0].map(() => 0.6 + Q() * 0.6);
        room(g, P, b, y0, y1 - lip, (k, t) => { const e = t === 0 ? 1.05 : 0.82, n = 0.5 + 0.5 * Math.sin(ph + (k + t) * 7.3) * Math.sin(ph * 2 + (k + t) * 17.1), f = (H[k] * (1 - t) + H[(k + 1) % 4] * t) * e * (0.62 + 0.55 * n) * (k === br && Math.abs(t - bt) < 0.3 ? 0.25 : 1); return Math.max(0.05, Math.round(lip * f / 0.22) * 0.22); }, 0.75, wc, EARTHC, true, Q)
          (Q() < 0.5 ? 1 : 3, 0.35 + Q() * 0.3, Math.max(gH(...P(w / 2, 0)), gH(...P(-w / 2, 0))) + 0.3, 0.8, 1.2);
        if (Q() < 0.6) { const sd = Q() < 0.5 ? -1 : 1, m = 2 + Math.floor(Q() * 3), v = (Q() - 0.3) * d * 0.6, L = []; for (let k = 0; k <= m; k++) { const [px, pz] = P(sd * (w / 2 - 0.1 + k * 1.05), v + (Q() - 0.5) * 0.3), y = gH(px, pz); L.push([px, pz, y + (0.9 - 0.7 * k / m) * (0.6 + Q() * 0.6), y - 0.8]); } dry(g, L, 0.5, wc, false, Q); }
        continue; }
      const lp = 0.3 + Q() * 0.16, open = room(g, P, b, y0, y1, () => lp + (Q() - 0.5) * 0.16, 1.7, wc, rc, false, Q);
      if (yf + 2.3 < y1) open(2, 0.3 + Q() * 0.4, yf, 1, 1.9);
      for (const k of [1, 3]) { const [px, pz] = P(k === 1 ? w / 2 : -w / 2, 0), ye = gH(px, pz) + 0.6; if (ye + 1.3 < y1) open(k, 0.3 + Q() * 0.4, ye, 0.6, 0.75);
        if (h === st) for (let y = ye + 2.1; y + 1.1 < y1; y += 1.9) for (const t of [0.27, 0.7]) open(k, t, y, 0.5, 0.65); }
      if (h === st) { for (let y = hi + 1; y + 1 < y1; y += 1.9) for (const t of [0.27, 0.7]) open(0, t, y, 0.5, 0.65); }
      else if (w > 3.9 && Q() < 0.36) { nU++;   // (a room on the roof, at the end away from the coming car, its door to the roof's free part)
        const i = T.idx(h.s), far = c * T.tx[i] + s * T.tz[i] > 0 ? 1 : -1, m = w * (0.42 + Q() * 0.12), r = far > 0 ? [w / 2 - m, w / 2 - 0.05, -d / 2 + 0.05, d / 2 - 0.05] : [-w / 2 + 0.05, -w / 2 + m, -d / 2 + 0.05, d / 2 - 0.05], yt = y1 + 1.9 + Q() * 0.5, l2 = 0.16 + Q() * 0.14;
        const o2 = room(g, P, r, y1 - 0.2, yt, () => l2 + (Q() - 0.5) * 0.1, 1.9, tone(wc, 1.04), tone(rc, 1.03), false, Q); o2(far > 0 ? 3 : 1, 0.35 + Q() * 0.3, y1 + 0.05, 0.8, 1.5); }
    }
    return { ruins: nR, upper: nU, store: st ? 1 : 0 };
  }
  function vasMeshes(ctx) {
    const mat = vasMat(); let n = 0, m = 0;
    for (const g of VAS.CH.values()) { if (g.empty) continue; const o = new THREE.Mesh(g.geometry(), mat); o.name = 'vas'; o.castShadow = o.receiveShadow = true; o.userData.lj = true; ctx.out.root.add(o); n += g.P.length / 3; m++; }
    return { verts: n, meshes: m };
  }
  // the scene's hook, once for good and with the one before it called too (the rain's and the snow's looks of the other tracks hang on it); set outside
  // hideBehind, whose scope holds the world: SHADE is the world being shown, let go at the first picture without it
  let SHADE = null; const HOOKED = new WeakSet();
  function hookScene(scene) {
    if (HOOKED.has(scene)) return; HOOKED.add(scene);
    const pre = scene.onBeforeRender;
    scene.onBeforeRender = function (r, s, cam) { pre.apply(this, arguments); if (SHADE && SHADE.scene === this && !SHADE.run(r, cam)) SHADE = null; };
  }
  /* Of the ground and the verges only the stretch in view is drawn (js/perf-mesta.js, markOne; the picture is the same): the triangles of each mesh
     lie in the order of the road beside them, so what lies out of view is at the two ends of the list. */
  function alongRoad(ctx, own) {
    const A = World.api, PM = World.perfMesta; if (!PM || !PM.markOne) return 0; let sc = ctx.root, n = 0; while (sc.parent) sc = sc.parent;
    const near = new Map(), at = (x, z) => { const a = Math.round(x / 4), b = Math.round(z / 4), k = (a + 4096) * 8192 + b + 4096; let i = near.get(k); if (i === undefined) near.set(k, i = A.vrNear(a * 4, b * 4).i); return i; };
    ctx.root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !own(o)) return;
      const g = o.geometry, P = g.attributes.position.array, I = g.index && g.index.array, nt = Math.floor((I ? I.length : P.length / 3) / 3), K = new Int32Array(nt);
      for (let k = 0; k < nt; k++) { const a = (I ? I[k * 3] : k * 3) * 3, b = (I ? I[k * 3 + 1] : k * 3 + 1) * 3, c = (I ? I[k * 3 + 2] : k * 3 + 2) * 3; K[k] = at((P[a] + P[b] + P[c]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3); }
      const O = Array.from(K, (_, i) => i).sort((a, b) => K[a] - K[b] || a - b), turn = (B, w) => { const C = B.slice(); for (let i = 0; i < nt; i++) C.set(B.subarray(O[i] * w, O[i] * w + w), i * w); return C; };
      if (I) { I.set(turn(I, 3)); g.index.needsUpdate = true; } else for (const k in g.attributes) { const q = g.attributes[k]; q.array.set(turn(q.array, q.itemSize * 3)); q.needsUpdate = true; }
      if (PM.markOne(o, sc, 300)) n++; });
    return n;
  }
  /* What lies wholly behind the ground is not drawn (the canyon behind its own rim, the village under it): the picture is the same.
     In cells of 2.5 m: O = the lowest drawn ground in a cell and its eight neighbours (one without its full ground hides nothing). A mesh keeps, per cell,
     its highest point. A line of sight from the view's cell to a mesh's cell that passes under O on its way is blocked for every eye and every point of the two
     cells (each is within 1.8 m of its cell's middle, so the true line stays within the neighbours). Worked out again when the view comes into another cell. */
  function hideBehind(ctx, names) {
    const G = ctx.P.G, E = World.api.VRC, C = E / 2, w = G.nx, nx = 2 * (w - 1), nz = 2 * (G.nz - 1), H = new Float32Array(w * G.nz).fill(1e9), N = new Uint8Array(nx * nz >> 2), L = new Float32Array(nx * nz).fill(-1e9), O = new Float32Array(nx * nz).fill(-1e9), ground = ctx.out.ground.children;
    const tris = (g, f) => { const p = g.attributes.position.array, I = g.index && g.index.array, n = I ? I.length : p.length / 3;
      for (let k = 0; k < n; k += 3) { const a = (I ? I[k] : k) * 3, b = (I ? I[k + 1] : k + 1) * 3, c = (I ? I[k + 2] : k + 2) * 3;
        f(Math.min(p[a], p[b], p[c]) - G.x0, Math.max(p[a], p[b], p[c]) - G.x0, Math.min(p[a + 2], p[b + 2], p[c + 2]) - G.z0, Math.max(p[a + 2], p[b + 2], p[c + 2]) - G.z0, p[a + 1], p[b + 1], p[c + 1]); } };
    for (const m of ground) { const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const q = Math.round((p.getZ(k) - G.z0) / E) * w + Math.round((p.getX(k) - G.x0) / E); if (p.getY(k) < H[q]) H[q] = p.getY(k); }
      tris(m.geometry, (x0, x1, z0, z1) => { if (Math.abs(x1 - x0 - E) < 0.01 && Math.abs(z1 - z0 - E) < 0.01) N[Math.floor((z0 + z1) / 2 / E) * (nx >> 1) + Math.floor((x0 + x1) / 2 / E)]++; }); }
    for (let j = 0, k = 0; j < nz >> 1; j++) for (let i = 0; i < nx >> 1; i++, k++) { if (N[k] !== 2) continue;   // (a cell in four quarters: the lowest corner of each; its middle by the lower of the two diagonals)
      const o = j * w + i, a = H[o], b = H[o + 1], c = H[o + w], d = H[o + w + 1], m = Math.min(a + d, b + c) / 2, q = j * 2 * nx + i * 2; L[q] = Math.min(a, (a + b) / 2, (a + c) / 2, m); L[q + 1] = Math.min(b, (a + b) / 2, (b + d) / 2, m); L[q + nx] = Math.min(c, (a + c) / 2, (c + d) / 2, m); L[q + nx + 1] = Math.min(d, (b + d) / 2, (c + d) / 2, m); }
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { let h = 1e9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) h = Math.min(h, L[(j + v) * nx + i + u]); O[j * nx + i] = h; }
    let last = 1, steps = 0, frame = -1;   // (last: how far from the view the last line was blocked, tried first; steps: the frame's work, at most STEPS and one mesh: the rest is drawn until its turn)
    const STEPS = 6000, over = (ei, ej, ey, di, dj, h, t) => { steps++; const a = Math.round(ei + di * t), b = Math.round(ej + dj * t); return a >= 0 && b >= 0 && a < nx && b < nz && O[b * nx + a] > ey + (h - ey) * t + 0.3; };
    const blocked = (ei, ej, ey, i, j, h) => { const di = i - ei, dj = j - ej, n = Math.max(Math.abs(di), Math.abs(dj)); if (last < n && over(ei, ej, ey, di, dj, h, last / n)) return true;
      for (let s = 1; s < n; s++) if (over(ei, ej, ey, di, dj, h, s / n)) { last = s; return true; } return false; };
    const put = (M, i, j, h) => { const k = (j + 4096) * 8192 + i + 4096, o = M.get(k); if (o === undefined || h > o) M.set(k, h); }, list = (M) => { const Q = new Float32Array(M.size * 3); let n = 0; for (const [k, h] of M) { Q[n++] = k % 8192 - 4096; Q[n++] = Math.floor(k / 8192) - 4096; Q[n++] = h; } return Q; };
    // is every cell of the list Q behind the ground for the eye e (at: the cell seen last time, tried first)
    const behind = (Q) => { let ci = 1e9, cj = 0, top = 0, hid = false, at = 0; const n = Q.length;
      return (e, f) => { const i = Math.floor((e.x - G.x0) / C), j = Math.floor((e.z - G.z0) / C); if (i === ci && j === cj && e.y <= top && e.y > top - 4) return hid; if (f !== frame) { frame = f; steps = 0; } if (steps > STEPS) return false; ci = i; cj = j; top = e.y + 1.5; hid = false;
        if (i < 0 || j < 0 || i >= nx || j >= nz || L[j * nx + i] < -1e8 || e.y < L[j * nx + i] + 1) return hid; for (let q = 0; q < n; q += 3) { const o = (at + q) % n; if (!blocked(i, j, top, Q[o], Q[o + 1], Q[o + 2])) { at = o; return hid; } } return hid = true; }; };
    let nm = 0; const cast = [], add = (m) => { const M = new Map(), g = m.geometry, far = m.onBeforeRender; let keep = 0;
      tris(g, (x0, x1, z0, z1, a, b, c) => { const h = Math.max(a, b, c); for (let j = Math.floor(z0 / C), j1 = Math.floor(z1 / C); j <= j1; j++) for (let i = Math.floor(x0 / C), i1 = Math.floor(x1 / C); i <= i1; i++) put(M, i, j, h); });
      const Q = list(M), look = behind(Q); if (m.castShadow) { cast.push({ m, Q, look: null }); m.userData.sencaPoKadru = true; } if (m.userData.samoSenca) { nm++; return; }
      m.onBeforeRender = function (r, sc, cam) { far.apply(this, arguments); keep = g.drawRange.count; if (cam.isPerspectiveCamera && look(cam.position, r.info.render.frame)) g.setDrawRange(0, 0); };
      m.onAfterRender = () => { if (g.drawRange.count !== keep) g.setDrawRange(0, keep); };   // (its shadow is cast as before)
      nm++; };
    ctx.root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && names.test(o.name)) add(o); }); for (const m of ground) add(m);
    /* A shadow all of whose way (from the mesh along the light down to the ground, 0.7 m higher for its soft edge) lies behind the ground is not cast either:
       asked before the shadow map is drawn (hookScene). */
    let sc = ctx.root; while (sc.parent) sc = sc.parent; let sun = null, turns = 0; const D = new THREE.Vector3(), d = new THREE.Vector3();
    const sweep = () => { const f = Math.hypot(D.x, D.z), n = Math.max(Math.abs(D.x), Math.abs(D.z)) || 1, dx = -D.x / n, dz = -D.z / n, dy = C * D.y / n;
      for (const o of cast) { const M = new Map(); for (let q = 0; q < o.Q.length; q += 3) { let h = o.Q[q + 2] + 0.7; for (let k = 0; k < 160; k++, h -= dy) { const a = Math.round(o.Q[q] + dx * k), b = Math.round(o.Q[q + 1] + dz * k); put(M, a, b, h); if (a < 0 || b < 0 || a >= nx || b >= nz || h < O[b * nx + a]) break; } } o.look = f > 0.05 ? behind(list(M)) : null; } };
    const run = (r, cam) => { if (!ctx.root.parent) { for (const o of cast) o.m.castShadow = true; return false; }
      if (!sun) sc.traverse((o) => { if (o.isDirectionalLight && o.castShadow) sun = o; }); if (!sun || turns > 3) return true;
      d.copy(sun.position).sub(sun.target.position).normalize(); if (d.dot(D) < 0.99999) { D.copy(d); turns++; sweep(); if (turns > 3) { for (const o of cast) o.m.castShadow = true; return true; } }   // (a light that keeps moving: all cast)
      for (const o of cast) o.m.castShadow = !(cam.isPerspectiveCamera && o.look && o.look(cam.position, r.info.render.frame)); return true; };
    if (sc.isScene && cast.length) { SHADE = { scene: sc, run }; hookScene(sc); }
    return nm;
  }
  /* The build's own plans, needed only while the world is made: let go at its end, or they keep the whole world alive once the track is left
     (SKIN.h alone held all of it: 435 MB instead of 199). Each build makes them anew. */
  function letGo() {
    SKIN.h = null; VAS.CH = null; VAS.list = []; RL = BQ = BQL = PAD = null; RIMS.length = 0; FOOT = [];
    FLOOR.plan = FLOOR.t = FLOOR.solid = null; FLOOR.trees = [];
  }
  function extra(ctx, tex) {
    const { scen, R, exclPush } = ctx, A = World.api, T = A.T, gH = A.vrGround;
    // the road's height and distance near (x, z): the nearest of the track's samples
    const roadAt = (x, z) => { let bd = 1e9, bi = 0; for (let i = 0; i < T.N; i += 2) { const d = Math.hypot(T.px[i] - x, T.pz[i] - z); if (d < bd) { bd = d; bi = i; } } return [bd, T.hy[bi], bi]; };

    VAS.CH = new Map(); VAS.list = [];
    const placed = landmark(ctx, roadAt), nCaves = caves(ctx, roadAt, placed), nVas = village(ctx);
    const nCliff = cliffs(ctx, placed), nWall = wall(ctx);
    const nPow = power(ctx);

    /* the palms of the oasis: on the canyon's floor (over 50 m under the road), in the orchard or along the river's bed (not in it), within about
       150 m of the road */
    let np = 0; FLOOR.trees = []; FLOOR.t = null; floorPlan(); floorGround(ctx);
    for (let k = 0; k < 2600 && np < 260; k++) {
      const x = -24 + R() * 520, z = 210 + R() * 520;
      const inO = inPoly(x, z, ORCH), dr = RL ? bedOut(x, z) : 1e9; if ((!inO && dr > 20) || dr < 2) continue;
      const [rd, ry] = roadAt(x, z); if (rd > 150 || rd < 30) continue;
      const y = gH(x, z); if (y > ry - 45) continue;
      const h = 7 + R() * 7; if (hsh(x, z, 3) < (green(x, z) - 0.08) * 1.6 && FLOOR.solid(x, z)) FLOOR.trees.push([0, x, z, h]); np++; for (let i = 0; i < 45; i++) R();   // (the draws of the palms' earlier shape: everything after them stays where it was)
    }
    grove();
    const nRiver = river(ctx, tex);   // (its map carries the trees' shade)

    /* the viewpoint: a plain terrace on the rim and its low parapet on the canyon's side; no benches, no furniture (no source for any: 24. 12. 2026) */
    {
      const [, ry, bi] = roadAt(VX, VZ), g = vasAt(VX, VZ);
      // the canyon's side: away from the road's sample
      const ax = VX - T.px[bi], az = VZ - T.pz[bi], al = Math.hypot(ax, az) || 1, ox = ax / al, oz = az / al, rot = Math.atan2(oz, ox) + Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot);
      // (the terrace's frame: u along the road, v towards it, so the canyon is at -v; the floor 5 cm over the highest ground under it)
      let y = ry - 1.2; for (let u = -5.5; u <= 5.5; u += 0.5) for (let v = -3.25; v <= 3.25; v += 0.5) y = Math.max(y, gH(VX + u * c - v * s, VZ + u * s + v * c));
      y += 0.05;
      // (its edge a wall of rubble, the floor slabs trodden full of earth; the parapet of dry stone, 0.85 m with its uneven coping, open to the road)
      const Q = A.rng(4189), F = (u, v, h) => [VX + u * c - v * s, y + h, VZ + u * s + v * c], n = 6;
      for (let q = 0; q < 4; q++) for (let p = 0; p < n; p++) { const u = k => -5.5 + 11 * k / n, v = k => -3.25 + 6.5 * k / 4, sh = (p, q) => tone(PAVE, q === 0 || p === 0 || p === n ? 0.72 : 0.9 + ((p * 7 + q * 3) % 5) * 0.03);
        g.quadUp(F(u(p), v(q), 0), F(u(p + 1), v(q), 0), F(u(p + 1), v(q + 1), 0), F(u(p), v(q + 1), 0), [sh(p, q), sh(p + 1, q), sh(p + 1, q + 1), sh(p, q + 1)], UV[3]); }
      const E = [[-5.5, -3.25], [5.5, -3.25], [5.5, 3.25], [-5.5, 3.25]]; E.forEach(([u, v], k) => { const [a, b] = E[(k + 1) % 4]; g.quadO(F(u, v, -3), F(a, b, -3), F(a, b, 0), F(u, v, 0), WALLC, F(0, 0, -1.5), UV[0]); });
      const L = []; for (const [a, b, m] of [[[-5.24, 3.05], [-5.24, -2.98], 5], [[-5.24, -2.98], [5.24, -2.98], 9], [[5.24, -2.98], [5.24, 3.05], 5]]) for (let k = L.length ? 1 : 0; k <= m; k++) { const [x, , z] = F(a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m, 0); L.push([x, z, y + 0.69 + (Q() - 0.5) * 0.05, y - 0.05]); }
      dry(g, L, 0.46, WALLC, true, Q);
      exclPush(VX, VZ, 10);
    }
    ctx.out.ghoufi = { houses: placed.length, caves: nCaves, cliffs: nCliff, wall: nWall, parks: nRiver.parks, stream: nRiver.stream, rn31: nRiver.rn31, service: nRiver.service, pylons: nPow.towers, wires: nPow.wires, palms: np, river: RL ? RL.length : 0, riverMeshes: nRiver.meshes };
    if (World.ext.ghoufiDan) World.ext.ghoufiDan(ctx);   // the race day beside the road (js/world-ghoufi-dan.js)
    // the rock last: every place taken is known by now
    const G0 = ctx.out.ground.children[0], SK = skin(ctx, placed), nSt = stones(ctx, SK), nLe = ledges(ctx, SK); rims(SK); vergeMat(ctx); FLORA.CH = new Map(); FOOT = []; const nPl = plants(ctx) + tufts(ctx), nTr = oasis(), nEd = edges(ctx);
    if (G0) rockMat(G0.material, false);
    Object.assign(ctx.out.ghoufi, { stones: nSt, ledges: nLe, plants: nPl, palms: nTr[0], fruit: nTr[1], thickets: nTr[2], rock: rockMeshes(ctx, SK, rockMat(World.api.pkGroundMat(), true)), flora: floraMeshes(ctx), edge: nEd, village: Object.assign(nVas, vasMeshes(ctx)) });
    if (G0) krajAll(ctx, G0.material);
    // the dearest pixels last, behind all that already stands in front of them (depth test): the verges, then the ground;
    // the village, the canyon's floor and the plants, mostly hidden behind the near slope, after it
    if (G0) ctx.root.traverse((o) => { if (!o.isMesh || Array.isArray(o.material) || o.material.transparent) return; const k = String(o.material.customProgramCacheKey()); if (/^(pkGround2-ghoufi(-s)?|ghoufi-rob)-lo$/.test(k)) wideAttr(o.geometry); if (/^(skala|vas|struga|rastje|kamni|police)$/.test(o.name) || k === 'ghoufi-rob-lo') weld(o.geometry); if (o.material === G0.material) o.renderOrder = 3; else if (k === 'ghoufi-rob-lo') o.renderOrder = 2; else if (o.name === 'vas') o.renderOrder = 4; else if (o.name === 'struga') o.renderOrder = 5; else if (o.name === 'rastje') o.renderOrder = 6; });
    if (G0) ctx.out.ghoufi.along = alongRoad(ctx, (o) => o.material === G0.material || String(o.material.customProgramCacheKey()) === 'ghoufi-rob-lo');
    if (G0) ctx.out.ghoufi.behind = hideBehind(ctx, /^(skala|kamni|police|vas|struga|rastje|rob-ceste)$/);
    letGo();
  }

  World.ext.ghoufi = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 1717, snow: 'none',
    road: { line: 'none' },
    ground: { grass: [0.6, 0.553, 0.455], forest: [0.45, 0.425, 0.33], shrub: [0.53, 0.49, 0.395], built: [0.585, 0.54, 0.46], rock: [0.64, 0.565, 0.47], dry: [0.685, 0.63, 0.525] },
    trees: { kinds: ['broad'], forest: 0, open: 0 },
    rockCols: [[0.66, 0.54, 0.4], [0.6, 0.48, 0.35], [0.7, 0.58, 0.44], [0.56, 0.45, 0.33]],   // (card 309, 23. 12. 2026: the boulders ochre, as the ground round them; no source gives a single rock's colour)
    poles: null,   // (no snow poles beside a road at 720 m on the edge of the Sahara)
    skiers: 0, nets: false, snowbanks: false,
    animals: [], rocks: false,   // (its own angular blocks: stones())
    fans: 0.1,
    keepOut,
    extra: (ctx) => extra(ctx, tex),
  });
})();
