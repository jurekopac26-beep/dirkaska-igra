/* Medeu, Kazakhstan: what else OpenStreetMap has along the road (the package "čim bolj kot v resnici", 21. 12. 2026), for the look only,
   nothing to hit but the walls beside the road and the guard rails (def.rock, tools/medeu-ovire.mjs): the street lamps of the lit stretches (lit=yes; the lamps themselves are not mapped: one about every 40 m is ours), the
   walls beside the road behind the dam and the concrete retaining walls by the finish, the mapped guard rails where the builder has none of its
   own, the fences, the fountain on its ring of paving, the paved square by the start, the two escape lanes before the finish, the rows
   of trees and the rock faces. The mapped lines are © OpenStreetMap contributors, ODbL (docs/zasluge/medeu.md); no height is mapped on
   any of them: the heights below are ours. The course's data, the road, its barriers and the physics stay as they are.

   The road's room in the game is wider than the real verge (its barrier stands ~5 m past the asphalt), so what the map has closer than that is
   set back to just past the barrier, at the same place along the road. All of it goes into the scenery's own chunks (scen): no draw calls
   of its own. Loaded after js/world-medeu-obcestje.js, whose hooks it wraps. */
(() => { 'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, { TAU, cyl, ico, ouRod, caGround, clamp, rpHash, vrNear } = API, LK = API.PL_LOOK.medeu; if (!LK) return;
  let T, LAMP = [], ROW = [], RIBS = [], FOUNT = null, HOUSES = [];
  API.sync.push(() => { ({ T } = API); LAMP = []; ROW = []; RIBS = []; FOUNT = null; HOUSES = []; });   // (the last build's places freed at the next build)

  /* ---- the data (game metres, x east, z south; s: metres along the course from its first point) ---- */
  const LIT = [[0, 2868], [3584, 5191]];                 // the stretches with lit=yes, metres after the start line (behind the dam there is none)
  const STEP = 40, SIDE = 1;                             // the lamps' spacing and side: ours
  // [from s, to s (after the start line), side (1 right), height, thickness]: the ways 1524302609 (barrier=yes) and 1524302610 (barrier=wall)
  const BYROAD = [[2944, 3332, -1, 0.8, 0.3], [3058, 3306, 1, 1.2, 0.35]];
  // the retaining walls: [height over the ground, the line]: 1379300569, 1379300572, 1379300573, 1340540634
  const WALLS = [
    [1.2, [1102.9, 2321.2, 1137.2, 2317.9]],
    [1.6, [1101.7, 2339.9, 1150.2, 2337.0, 1160.0, 2337.2, 1167.4, 2340.1, 1172.8, 2346.3]],
    [1.6, [1217.6, 2363.8, 1190.9, 2361.1, 1170.3, 2358.8, 1157.0, 2359.5, 1144.5, 2361.4, 1134.8, 2364.9, 1114.1, 2373.0]],
    [1.4, [-578.3, 194.0, -578.2, 189.6, -571.4, 185.7, -570.3, 178.1, -562.9, 178.4, -564.5, 193.3, -566.7, 192.9, -570.9, 193.0, -578.3, 194.0]]];
  // the guard rails of the map where the builder has none (its own stand along 1340540820, s 826-836, and the rest of 1448570121):
  // [from s, to s, side]: 1448570113, 1448570122, 1448570121
  const RAILS = [[2074, 2098, -1], [2092, 2180, -1], [2188, 2232, -1], [2392, 2424, -1]];
  // where the old road runs beside this one the rail stands between the two (the user's decision of 31. 12. 2026, 882 A): [metres after the start
  // line, the rail's distance from the road's middle], straight between them; read by tools/medeu-ovire.mjs too
  const RAIL_NEAR = [[2092, 6.2], [2134, 10.4]];
  // the fences 1317810290, 1421544116
  const FENCES = [
    [-122.9, 10.1, -150.5, 6.6, -198.7, -21.1, -200.9, -44.2, -195.1, -45.9, -178.4, -47.8, -169.1, -48.9, -151.8, -47.9, -122.6, -41.2, -112.1, -39.8],
    [539.6, 2019.9, 542.3, 2022.8, 547.8, 2024.6, 554.4, 2026.7]];
  // 1317807541: the middle and the radius (mapped: 83.7, 129.6 and 5.4 m; there it would reach over the game's barrier, so it is smaller and set
  // back within its ring of paving: just past the road's room)
  const FOUNTAIN = [83.7, 129.6, 3.4];
  const SQUARE = [15.6, -10.4, 17.2, -14.9, 24.9, -34.2, 18.0, -43.8, 12.9, -42.5, 15.6, -37.1, -2.7, -21.8, -2.6, -19.0, 2.2, -16.8, 6.5, -14.7];   // 1504085563
  LK.medeuSquare = SQUARE;   // (its paving: world-medeu-obcestje.js, area)
  // the escape lanes (highway=escape, asphalt) 1379300575 and 1379300578, from the road out: [width, the line]
  const ESCAPE = [[4.5, [1089.3, 2345.7, 1079.8, 2324.8, 1059.8, 2290.1]], [4.5, [1187.2, 2459.2, 1198.8, 2495.9, 1207.8, 2521.0, 1209.5, 2530.6]]];
  // the rows of trees 1279246590-92, 1317810303 (no species mapped) and two single trees
  const TREES = [[252.4, 1042.7, 326.1, 1040.1], [336.6, 1040.3, 371.7, 1038.8], [431.1, 1038.5, 383.1, 1038.6], [-176.7, -123.0, -188.9, -136.9, -336.1, -211.3]];
  const LONE = [[-166.9, -62.6], [-145.2, -48.8]];
  // the rock faces (natural=cliff) 1326228626, 1326228270, 1326228269
  // bare rock (OpenStreetMap ways 171513673, 1340518136, 1367644171, 1367672047; ODbL), as game metres, simplified to 4 m
  const BARE = [
    [-14, 1105, -30, 1043, -22, 986, -32, 964, -48, 956, -46, 946, -37, 924, 0, 893, 69, 864, 73, 843, 101, 813, 105, 779, 90, 678, 63, 621, -7, 504, -20, 500, -49, 514, -73, 493, -54, 471, -8, 476, 20, 510,
      131, 717, 179, 866, 178, 971, 163, 988, 152, 974, 147, 928, 143, 991, 127, 1028, 132, 1061, 139, 1061, 146, 1133, 141, 1145, 92, 1184, 6, 1282, -10, 1276, -26, 1254, -30, 1227, -55, 1207, -43, 1174, -30, 1173,
      -25, 1166, -29, 1156, -9, 1147],
    [-350, 282, -282, 293, -185, 333, -168, 345, -166, 369, -183, 363, -182, 346, -188, 340, -228, 321, -289, 309, -301, 312],
    [-140, 1253, -161, 1208, -157, 1187, -137, 1182, -100, 1208, -68, 1250, -52, 1250, -24, 1274, -33, 1296, -60, 1309, -88, 1296, -87, 1282, -102, 1279, -128, 1339, -140, 1348, -162, 1348, -143, 1316, -121, 1301, -115, 1281, -121, 1249],
    [185, 1661, 169, 1679, 167, 1703, 205, 1727, 207, 1750, 242, 1765]];
  const CLIFFS = [
    [-172.7, 402.5, -174.0, 392.2, -177.3, 383.7, -177.1, 372.1, -181.2, 360.4, -178.7, 352.3, -180.2, 343.6, -185.8, 336.7, -198.2, 333.0, -212.7, 325.5, -225.8, 317.6, -244.6, 314.7,
      -260.2, 313.0, -275.9, 308.6, -286.9, 305.9, -298.5, 309.5, -307.8, 304.7, -313.8, 296.4, -325.2, 295.3, -334.6, 297.6, -339.8, 303.8],
    [103.1, 810.3, 104.8, 798.4, 106.8, 776.0, 100.0, 742.9, 96.3, 723.7, 96.3, 701.8, 94.0, 688.0, 91.8, 674.7, 83.0, 657.1, 68.8, 630.2, 65.1, 618.6, 45.1, 591.7, 23.3, 545.0, 3.7, 510.1,
      -5.1, 501.3, -18.4, 497.5, -31.3, 506.3, -47.1, 511.1, -70.5, 490.6],
    [200.9, 834.7, 196.1, 828.0, 202.3, 812.6, 209.4, 797.3, 204.1, 788.8, 196.1, 777.0, 192.9, 758.2, 173.4, 747.0, 169.9, 725.5, 168.4, 704.9, 161.0, 694.0, 144.5, 681.7, 127.3, 675.8,
      118.3, 665.9, 117.9, 655.2]];

  const CONC = [0.6, 0.59, 0.56], CONC_T = [0.68, 0.67, 0.64], STEEL = [0.74, 0.76, 0.77], PAVE = [0.62, 0.6, 0.56], ASPH = [0.3, 0.3, 0.31], WATER = [0.3, 0.47, 0.53];
  const ROCK = [[0.5, 0.47, 0.45], [0.56, 0.52, 0.49], [0.45, 0.44, 0.42], [0.6, 0.55, 0.52]], LEAF = [[0.21, 0.31, 0.13], [0.25, 0.34, 0.15], [0.19, 0.29, 0.13]], BARK = [0.36, 0.31, 0.26];
  const OUT = 1.95, SIGN_LINE = 1.6;                     // (past the barrier: where things may stand; no exclusion reaches the signs' line)

  /* ---- where a point is by the road ---- */
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; const i = n.i; return { i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1, s: i * T.ds + (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i] }; };
  const past = (x, z) => { const n = near(x, z); return n ? Math.abs(n.lat) - bar(n.i, n.sd) : 99; };   // (metres past the barrier's line of the nearest road)
  const at = (s, o) => { const f0 = s / T.ds, i = clamp(Math.floor(f0), 0, T.N - 2), f = f0 - i, L = (a) => a[i] + (a[i + 1] - a[i]) * f; return [L(T.px) + L(T.nx) * o, L(T.pz) + L(T.nz) * o, L(T.hy)]; };
  const byBar = (s, sd, extra) => { const i = clamp(Math.round(s / T.ds), 0, T.N - 1); return at(s, sd * (bar(i, sd) + extra)); };
  const inBld = (b, x, z, m) => { const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c + dz * s) < (b.L || 0) / 2 + m && Math.abs(-dx * s + dz * c) < (b.W || 0) / 2 + m; };
  // a line of the map (x0,z0,x1,z1...) as points no more than d apart
  const walk = (Q, d) => { const R = [[Q[0], Q[1]]]; for (let j = 2; j < Q.length; j += 2) { const ax = Q[j - 2], az = Q[j - 1], n = Math.max(1, Math.ceil(Math.hypot(Q[j] - ax, Q[j + 1] - az) / d)); for (let k = 1; k <= n; k++) R.push([ax + (Q[j] - ax) * k / n, az + (Q[j + 1] - az) * k / n]); } return R; };
  // the distance to a line of the map
  const dLine = (Q, x, z) => { let m = 1e9; for (let j = 2; j < Q.length; j += 2) { const ax = Q[j - 2], az = Q[j - 1], dx = Q[j] - ax, dz = Q[j + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };

  /* ---- before the terrain: the places, and the builder's trees, plants and rocks kept off them ---- */
  const basePre = LK.pre;
  LK.pre = function (o) {
    const taken = [], rec = (x, z, r) => { taken.push([x, z, r]); return o.exclPush(x, z, r); };
    const r = basePre ? basePre.call(this, Object.assign({}, o, { exclPush: rec })) : undefined; if (!T) return r;
    const pads = (o.P && o.P.pads) || [], blds = (o.blds || []).concat(LK.medeuHouses ? LK.medeuHouses() : []), own = (T.def.bld || []).map((b) => ({ x: b[0], z: b[1], L: b[2], W: b[3], ang: b[4] }));
    HOUSES = blds.concat(own);
    const roads = (T.def.stranske || []).map((q) => [q[3] || 5, q[q.length - 1]]).filter((q) => Array.isArray(q[1]) && q[1].length >= 4);   // (side roads in the course's data, should it have them)
    const keep = (x, z, rr) => { for (; rr >= 0.45; rr *= 0.8) { let ok = true; for (let k = 0; k < 8 && ok; k++) if (past(x + Math.cos(k * TAU / 8) * rr, z + Math.sin(k * TAU / 8) * rr) < SIGN_LINE) ok = false; if (ok) { const e = o.exclPush(x, z, rr); if (e) e.mr = 1; return true; } } return false; };
    const free = (x, z, m) => past(x, z) >= OUT - 0.1 && !pads.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + m) && !blds.some((b) => inBld(b, x, z, m)) && !own.some((b) => inBld(b, x, z, m)) &&
      !taken.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] + m) && !roads.some((q) => dLine(q[1], x, z) < q[0] / 2 + 0.8 + m) && !ESCAPE.some((q) => dLine(q[1], x, z) < q[0] / 2 + 0.8 + m);

    // the lamps: at each step of a lit stretch the first free place of a few about it, on their own side of the road, else across it
    LAMP = []; for (const [a, b] of LIT) for (let s = a + STEP / 2; s < b; s += STEP) {
      let hit = null; for (const sd of [SIDE, -SIDE]) { for (const ds of [0, 3, -3, 6, -6, 9, -9]) { const S = T.startS + s + ds; if (Math.abs(S - T.startS) < 14 || Math.abs(S - T.finishS) < 14) continue;
        const [x, z] = byBar(S, sd, 2.0); if (free(x, z, 0.4)) { hit = { x, z, s: S, sd }; break; } } if (hit) break; }
      if (hit && !LAMP.some((q) => Math.hypot(q.x - hit.x, q.z - hit.z) < 18)) { LAMP.push(hit); keep(hit.x, hit.z, 1.2); } }

    // the trees of the rows, ~6 m apart; one within the road's room set back past the barrier
    ROW = []; const tree = (x, z) => { const n = near(x, z); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 2.6) [x, z] = byBar(n.s, n.sd, 2.6);
      if (!free(x, z, 0.6) || LAMP.some((q) => Math.hypot(q.x - x, q.z - z) < 4.5) || ROW.some((q) => Math.hypot(q[0] - x, q[1] - z) < 4)) return; ROW.push([x, z]); keep(x, z, 1.8); };
    for (const Q of TREES) for (const [x, z] of walk(Q, 6)) tree(x, z); for (const [x, z] of LONE) tree(x, z);

    FOUNT = null; { let [x, z, R] = FOUNTAIN; const n = near(x, z), d = R + OUT + 0.05 - past(x, z); if (n && d > 0 && d < 5) { x += T.nx[n.i] * n.sd * d; z += T.nz[n.i] * n.sd * d; } if (past(x, z) >= R + OUT - 0.2) { FOUNT = [x, z, R]; keep(x, z, R + 0.6); } }
    for (const Q of CLIFFS) for (const [x, z] of walk(Q, 4)) keep(x, z, 3);
    // the ribs of the bare rock by the road, off everything else
    RIBS = []; { const R = API.rng(8852); for (const Q of BARE) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < Q.length; j += 2) { x0 = Math.min(x0, Q[j]); x1 = Math.max(x1, Q[j]); z0 = Math.min(z0, Q[j + 1]); z1 = Math.max(z1, Q[j + 1]); }
      for (let X = x0; X < x1; X += 8) for (let Z = z0; Z < z1; Z += 8) { const x = X + R() * 8, z = Z + R() * 8, a = 1.4 + 3.4 * R() * R(), k = R(); if (k > 0.42 || !inPoly(Q, x, z)) continue; const m = past(x, z); if (m > 34 || m < a + 2.2 || !free(x, z, a)) continue; RIBS.push([x, z, a]); keep(x, z, a + 0.4); } } }
    for (const [, Q] of WALLS) for (const [x, z] of walk(Q, 2.5)) keep(x, z, 1.2);
    for (const Q of FENCES) for (const [x, z] of walk(Q, 2.5)) keep(x, z, 1);
    for (const [a, b, sd] of BYROAD) for (let s = a; s <= b; s += 2.5) { const p = byBar(T.startS + s, sd, 2.1); keep(p[0], p[1], 1); }
    for (const [W, Q] of ESCAPE) for (const [x, z] of walk(Q, 3)) keep(x, z, W / 2 + 0.8);
    { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < SQUARE.length; j += 2) { x0 = Math.min(x0, SQUARE[j]); x1 = Math.max(x1, SQUARE[j]); z0 = Math.min(z0, SQUARE[j + 1]); z1 = Math.max(z1, SQUARE[j + 1]); }
      for (let x = x0; x <= x1; x += 3) for (let z = z0; z <= z1; z += 3) if (inPoly(SQUARE, x, z)) keep(x, z, 2.2); }
    return r;
  };
  const inPoly = (Q, x, z) => { let c = false; for (let j = 0, k = Q.length - 2; j < Q.length; k = j, j += 2) if ((Q[j + 1] > z) !== (Q[k + 1] > z) && x < (Q[k] - Q[j]) * (z - Q[j + 1]) / (Q[k + 1] - Q[j + 1]) + Q[j]) c = !c; return c; };

  /* ---- after the terrain: the drawing ---- */
  /* ---- the ground (25. 12.): mountain grass and grit instead of one grey grit over everything ---- */
  // One own picture, 10 m of ground: r = tussocks of grass seen from above, g = gravel and stones, b = soft blotches (all with the mean 0.5). The terrain and the verges
  // take it in the same way, so that they meet without a seam: how much grass there is comes from the vertex colour (grit and rock are nearly grey, grass is not) and
  // is broken up by the blotches, so that the grass ends in tufts and tongues; the sun lights the tussocks' and the stones' near side. Rock faces and snow stay as they were.
  function tlaTex() {
    const S = 512, R = API.rng(8841), cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, grey = (v, a) => 'rgba(' + v + ',' + v + ',' + v + ',' + a + ')';
    const wrap = (c, x, y, r, f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const X = x + i * S, Y = y + j * S; if (X < -r || Y < -r || X > S + r || Y > S + r) continue; c.save(); c.translate(X, Y); f(c); c.restore(); } };
    const b = cv().getContext('2d'); b.fillStyle = grey(118, 1); b.fillRect(0, 0, S, S);
    for (let k = 0; k < 15000; k++) { const q = R(), r = 0.7 + 1.5 * q * q, x = R() * S, y = R() * S, v = 88 + R() * 82 | 0; b.fillStyle = grey(52, 0.4); b.fillRect(x - r * 0.7, y - r * 0.7, r * 2.2, r * 2.2); b.fillStyle = grey(v, 0.95); b.fillRect(x - r, y - r, r * 2, r * 1.7); }   // the grit
    for (let k = 0; k < 420; k++) { const q = R(), r = 2 + 6.5 * q ** 4, x = R() * S, y = R() * S, v = 112 + R() * 62 | 0, el = 0.62 + 0.38 * R(), rot = R() * 3.14, V = []; for (let j = 0; j < 8; j++) { const an = j / 8 * 6.283, d = r * (0.82 + 0.22 * R()); V.push([Math.cos(an) * d, Math.sin(an) * d * el]); }   // the stones in it
      const poly = (c) => { c.beginPath(); V.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
      wrap(b, x, y, r * 1.6, (c) => { c.rotate(rot); c.save(); c.scale(1.22, 1.22); c.fillStyle = grey(45, 0.4); poly(c); c.fill(); c.restore(); c.fillStyle = grey(v, 1); poly(c); c.fill(); c.scale(0.6, 0.6); c.fillStyle = grey(v + 16, 0.6); poly(c); c.fill(); }); }
    const db = b.getImageData(0, 0, S, S).data, G = 64, N = new Float32Array(G * G), lat = (n) => { const L = new Float32Array(n * n); for (let i = 0; i < n * n; i++) L[i] = R(); return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); const q = (p, r) => L[((r % n + n) % n) * n + (p % n + n) % n]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; }; };
    const n1 = lat(3), n2 = lat(7), n3 = lat(16); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) N[j * G + i] = n1(i / G, j / G) * 0.45 + n2(i / G, j / G) * 0.35 + n3(i / G, j / G) * 0.2;
    // the turf: noise of tufts and single stalks, combed along the lean of the grass (each point is the mean along its own stalk); two such layers lie across each other, the higher one shows
    const I = new Float32Array(S * S), da = new Float32Array(S * S).fill(-1e9), DX = new Float32Array(G * G), DY = new Float32Array(G * G), M = S - 1, q8 = S / G;
    for (let lay = 0; lay < 2; lay++) { const l1 = lat(6), l2 = lat(15), c1 = lat(96), c2 = lat(41);
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const an = (lay ? 2.35 : 0.75) + (l1(i / G, j / G) - 0.5) * 2.2 + (l2(i / G, j / G) - 0.5) * 2.6; DX[j * G + i] = Math.cos(an); DY[j * G + i] = Math.sin(an); }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) I[j * S + i] = R() * 1.7 + c1(i / S, j / S) * 1.5 + c2(i / S, j / S) * 1.1;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let q = I[j * S + i]; for (let w = -1; w < 2; w += 2) { let x = i + 0.5, y = j + 0.5; for (let n = 0; n < 5; n++) { const c = (((y & M) / q8) | 0) * G + (((x & M) / q8) | 0); x += DX[c] * w; y += DY[c] * w; q += I[(y & M) * S + (x & M)]; } } const k = j * S + i; if (q > da[k]) da[k] = q; } }
    const stat = (at, n) => { let m = 0, q = 0; for (let k = 0; k < n; k++) m += at(k); m /= n; for (let k = 0; k < n; k++) q += (at(k) - m) ** 2; return [m, Math.sqrt(q / n) || 1]; }, sa = stat((k) => da[k], S * S), sb = stat((k) => db[k * 4], S * S), sn = stat((k) => N[k], G * G);
    const out = cv(), x = out.getContext('2d'), im = x.createImageData(S, S), d = im.data, u8 = (v) => Math.max(0, Math.min(255, v * 255)), bil = (px, py) => { const u = px / S * G, v = py / S * G, i = u | 0, j = v | 0, f = u - i, g = v - j, i1 = (i + 1) % G, j1 = (j + 1) % G; return (N[j * G + i] * (1 - f) + N[j * G + i1] * f) * (1 - g) + (N[j1 * G + i] * (1 - f) + N[j1 * G + i1] * f) * g; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = (j * S + i) * 4; d[k] = u8(0.5 + (da[j * S + i] - sa[0]) / sa[1] * 0.17); d[k + 1] = u8(0.5 + (db[k] - sb[0]) / sb[1] * 0.13); d[k + 2] = u8(0.5 + (bil(i, j) - sn[0]) / sn[1] * 0.2); d[k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(out); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const meanR = (t) => { try { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.drawImage(t.image, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let m = 0; for (let k = 0; k < d.length; k += 4) m += d[k]; return m / 1024 / 255; } catch (e) { return 0.75; } };
  // On the steep (side: the terrain, which knows its height) the picture is seen from the side, so that it is not smeared, and the steepest of it is broken granite with grass on its ledges.
  LK.medeuWarm = (sh, k) => { sh.fragmentShader = sh.fragmentShader.replace(AMB, k ? AMB.replace('diffuseColor.rgb', 'diffuseColor.rgb * mix( vec3( 0.94, 1.0, 1.08 ), vec3( 1.2, 1.07, 0.9 ), ' + k + ' )') : AMW); };   // (the same warm shade for the ways of js/world-medeu-obcestje.js)
  // A look-up inside an `if` has no reliable derivatives of its own (a neighbouring point may skip it), so its mip level could be wrong: seams and flicker. The level is worked out before the branch
  // (MD_LV, from the derivatives of the varyings; both pictures are 512 px and without anisotropy, so it is the level the plain look-up takes) and MD_TL reads at it: l is that level + log2 of the
  // look-up's scale, b the bias. textureGrad would do the same, but cost 45 to 90 % of the frame (software drawing). Without WebGL2 it stays the plain look-up.
  const MD_TL = '#if __VERSION__ >= 300\n#define MD_TL( s, p, l, b ) textureLod( s, p, ( l ) + ( b ) )\n#define MD_DX( v ) dFdx( v )\n#define MD_DY( v ) dFdy( v )\n#else\n#define MD_TL( s, p, l, b ) texture2D( s, p, b )\n#define MD_DX( v ) ( v )\n#define MD_DY( v ) ( v )\n#endif\n#define MD_LV( x, y ) ( 9.0 + 0.5 * log2( max( max( dot( x, x ), dot( y, y ) ), 1e-12 ) ) )\n';
  // The grain of the stones and the walls needs real derivatives: WebGL 1 has them by an extension (m.extensions); without it there is no grain, but the shader still compiles.
  const MD_OD = '( __VERSION__ >= 300 || defined( GL_OES_standard_derivatives ) )';
  const TLA_GLSL = (mean, side) => ['#include <color_fragment>', '#ifdef USE_COLOR', '{',
    'float mdL = max( vColor.r + vColor.g, 1e-3 ), mdK = 1.0 - pkSc; vec2 mdGx = MD_DX( vUv ), mdGy = MD_DY( vUv ); float mdGl = MD_LV( mdGx, mdGy );' + (side ? ' float mdYx = MD_DX( vPkY ) * 0.1, mdYy = MD_DY( vPkY ) * 0.1;' : ''),   // (pkW, the snow of the shared shader, is only there in the winter: its colour is worked out below, its glitter stays)
    'if ( mdK > 0.01 ) {',
    (side ? '  vec4 mdA = vec4( 0.0 ), mdB' : '  vec4 mdA = MD_TL( mdTla, vUv, mdGl, -0.5 ), mdB') + ' = MD_TL( mdTla, mat2( 0.79, 0.61, -0.61, 0.79 ) * vUv * 0.31 + vec2( 0.17, 0.63 ), mdGl - 1.692, 0.0 );',
    side ? [
    '  vec3 mdNw = normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ); float mdSt = 1.0 - smoothstep( 0.6, 0.84, mdNw.y ), mdSs = mdSt, mdRo = 0.0; vec3 mdRk = vec3( 0.0 ); vec2 mdU = vec2( vUv.x, vPkY * 0.1 ), mdW = vec2( vUv.y, vPkY * 0.1 );',
    '#ifdef SV_LOW\n  mdSs = smoothstep( 0.14, 0.86, mdSt );\n#endif\n  if ( mdSs < 1.0 ) mdA = MD_TL( mdTla, vUv, mdGl, -0.5 );',   // (on the steepest only the picture from the side is seen)
    '  if ( mdSs > 0.01 ) {',   // (LOW: less of the ground is looked up twice, the rock from one side only, the lit sides only near the road: on a phone with the cheaper shadows 1500 m was 12 % dearer than before, now 8 %)
    '    vec4 mdT; vec2 mdUx = vec2( mdGx.x, mdYx ), mdUy = vec2( mdGy.x, mdYy ), mdWa = vec2( mdGx.y, mdYx ), mdWb = vec2( mdGy.y, mdYy ); float mdUl = MD_LV( mdUx, mdUy ), mdWl = MD_LV( mdWa, mdWb );\n#ifdef SV_LOW\n    float mdWx = step( abs( mdNw.z ), abs( mdNw.x ) );\n#else\n    float mdWx = smoothstep( 0.35, 0.65, abs( mdNw.x ) / ( abs( mdNw.x ) + abs( mdNw.z ) + 1e-4 ) );\n#endif',
    '    if ( mdWx < 0.01 ) { mdT = MD_TL( mdTla, mdU, mdUl, -0.5 ); mdRk = MD_TL( mdGra, mdU, mdUl, -0.5 ).rgb; } else if ( mdWx > 0.99 ) { mdT = MD_TL( mdTla, mdW, mdWl, -0.5 ); mdRk = MD_TL( mdGra, mdW, mdWl, -0.5 ).rgb; }',   // (from the side it faces; both only on the corners)
    '    else { mdT = mix( MD_TL( mdTla, mdU, mdUl, -0.5 ), MD_TL( mdTla, mdW, mdWl, -0.5 ), mdWx ); mdRk = mix( MD_TL( mdGra, mdU, mdUl, -0.5 ), MD_TL( mdGra, mdW, mdWl, -0.5 ), mdWx ).rgb; }',
    '    mdA = mix( mdA, mdT, mdSs );',
    '  }'].join('\n') : '',
    '  float mdC = MD_TL( mdTla, mat2( 0.34, -0.94, 0.94, 0.34 ) * vUv * 0.083 + vec2( 0.4, 0.1 ), mdGl - 3.591, 0.0 ).b, mdN = mdA.b * 0.3 + mdB.b * 0.4 + mdC * 0.3;',
    '  float mdG = smoothstep( 0.1, 0.4, 1.0 - 2.0 * vColor.b / mdL ), mdH = smoothstep( -0.12, 0.12, mdG - 0.12 - 0.72 * mdN + ( mdA.r - 0.5 ) * 0.5 );',   // the share of grass, and the same as patches with a ragged edge
    '  vec3 mdV = max( vColor + ( mdH - mdG ) * vec3( -0.11, -0.05, -0.4 ) * mdL * 0.5, vec3( 0.03 ) );',
    '  float mdL2 = clamp( mdA.r * 0.72 + mdB.r * 0.5 - 0.11, 0.0, 1.0 ), mdQ = mix( 1.0 + ( mdA.g - 0.5 ) * 0.95 + ( mdB.g - 0.5 ) * 0.5, 1.0, mdH ); mdV *= mix( vec3( 1.0 ), mix( vec3( 0.6, 0.63, 0.58 ), vec3( 1.38, 1.34, 1.52 ), mdL2 ), mdH );',
    '  mdV *= mix( vec3( 1.0 + ( mdB.b - 0.5 ) * 0.25 ), vec3( 1.0 ) + ( mdB.b * 0.5 + mdC * 0.5 - 0.5 ) * vec3( 0.62, 0.34, 0.2 ) + ( mdA.b - 0.5 ) * 0.22, mdH ) * mdQ;',   // straw and green by turns
    '  float mdMn = min( vColor.r, min( vColor.g, vColor.b ) ), mdWi = smoothstep( 0.53, 0.57, mdMn ) * ' + (side ? '1.0' : 'step( 0.62, mdMn )') + ', mdSn = mdWi * smoothstep( 0.3, 0.62, ( mdMn - 0.6 ) * 3.4 + mdN * 0.8 );',   // the snow of the winter (js/render.js paints it into the vertex colours; in the other seasons no ground is this light)
    '  if ( mdWi > 0.0 ) { mdV = mix( mdV, dot( mdV, vec3( 0.4, 0.45, 0.15 ) ) * vec3( 0.66, 0.6, 0.5 ), mdWi ); float mdD = ( mdC - 0.5 ) * 0.5 + ( mdB.b - 0.5 ) * 0.34; mdV = mix( mdV, vColor * ( vec3( 0.82, 0.82, 0.83 ) + mdD * vec3( 0.8, 0.7, 0.52 ) ) * ( 1.0 + ( mdA.g - 0.5 ) * 0.24 ), mdSn ); mdSno = mdSn * mdK; }',   // wind-blown: bluish hollows, whiter ridges
    side ? '  mdRo = smoothstep( 0.42, 0.56, mdSt * 0.66 + ( mdN - 0.5 ) * 0.75 + ( mdRk.r - 0.7 ) * 0.5 - 0.1 * mdG ); mdRk = mix( mdRk, dot( mdRk, vec3( 0.333 ) ) * vec3( 0.76, 0.77, 0.775 ), mdDez ); mdV = mix( mdV, mdRk * mix( mix( vec3( 0.668, 0.665, 0.672 ), vec3( 0.7, 0.665, 0.625 ), mdDez ), vec3( 0.42, 0.44, 0.47 ), mdWi ), mdRo ); mdSno *= 1.0 - mdRo; mdRok = mdRo * mdK;' : '',
    '  diffuseColor.rgb = mix( diffuseColor.rgb, diffuse * ' + mean + ' * mdV, mdK );',
    '  #if NUM_DIR_LIGHTS > 0',
    '#ifdef SV_LOW', '#define MD_REL 25.0, 40.0', '#else', '#define MD_REL 70.0, 110.0', '#endif',
    '    float mdNe = ( 1.0 - smoothstep( MD_REL, fogDepth ) ) * ( 1.0 - mdDez )' + (side ? ' * ( 1.0 - mdSt )' : '') + '; if ( mdNe > 0.0 ) {',   // (no sun, no lit sides: not worked out in the rain, nor where the camera is too far to see them)
    '    vec3 mdS = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 mdO = vec2( mdS.x, -mdS.z ); float mdM = length( mdO ); vec2 mdE = mdA.rg - MD_TL( mdTla, vUv + mdO / max( mdM, 1e-3 ) * 0.008, mdGl, -0.5 ).rg;',
    '    pkE = mix( pkE, mix( mdE.y, mdE.x * 0.7, mdH ) * ( 0.9 - 0.5 * mdSn ) * min( mdM / max( mdS.y, 0.2 ), 2.5 ) * mdNe, mdK ); }',
    '  #endif',
    '} }', '#endif'].join('\n');
  const AMB = 'reflectedLight.indirectDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb );', AMW = AMB.replace('diffuseColor.rgb', 'diffuseColor.rgb * vec3( 1.2, 1.07, 0.9 )');   // (the shaded ground gets some of the warmth of the sunlit slope opposite)
  const DIR = 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();';
  // The shared ground's own look-ups: where its pkSc is 0 the drawing above replaces all they give, where it is 1 only the mean is left of them; so they are not made (the same picture, faster).
  const PK_MAP = /#ifdef USE_MAP\n  vec4 pkT[\s\S]*?\n  #endif\n\n#endif/;
  function tla({ root, tMat, out }) {
    const t = tlaTex(), dez = out.medeuDez, gr = out.medeuGranit, mean = meanR(tMat.map).toFixed(3), u = (sh) => { sh.uniforms.mdTla = { value: t }; sh.uniforms.mdDez = dez; }, had = tMat.onBeforeCompile, G = TLA_GLSL(mean); (out.ownTex = out.ownTex || []).push(t); out.medeuTla = t;
    tMat.onBeforeCompile = function (sh, r) { had.call(this, sh, r); u(sh); sh.fragmentShader = sh.fragmentShader.replace(PK_MAP, 'diffuseColor.rgb *= ' + mean + ';'); sh.uniforms.mdGra = { value: gr }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + MD_TL + 'uniform sampler2D mdTla, mdGra; uniform float mdDez; float mdRok = 0.0, mdSno = 0.0;').replace('#include <color_fragment>', TLA_GLSL(mean, true)).replace(AMB, AMB.replace('diffuseColor.rgb', 'diffuseColor.rgb * mix( mix( vec3( 1.2, 1.07, 0.9 ), vec3( 0.94, 1.0, 1.08 ), mdSno ), mix( vec3( 1.39, 1.255, 1.08 ), vec3( 1.25, 1.2, 1.14 ), mdDez ), mdRok )')); };   // (the granite is painted for the sun, so its shade gets as much more)
    tMat.customProgramCacheKey = () => 'medeuTla9'; tMat.needsUpdate = true; root.traverse((m) => { if (m.isMesh && m.material === tMat) m.renderOrder = 5; });   // (drawn last of the opaque: not worked out under trees, ways and houses)
    const grit = API.vrGritTex(), done = new Set(); root.traverse((m) => { const q = m.isMesh && m.material; if (!q || Array.isArray(q) || q.map !== grit || q.transparent || !q.vertexColors || !q.isMeshLambertMaterial || done.has(q)) return; done.add(q);
      q.onBeforeCompile = (sh) => { u(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + MD_TL + 'uniform sampler2D mdTla; uniform float mdDez; float mdSno = 0.0;')
        .replace('#include <map_fragment>', 'float pkE = 0.0, pkSt = 0.0, pkSc = 0.0, pkW = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );\ndiffuseColor.rgb *= ' + mean + ';').replace('#include <color_fragment>', G).replace(AMB, AMB.replace('diffuseColor.rgb', 'diffuseColor.rgb * mix( vec3( 1.2, 1.07, 0.9 ), vec3( 0.94, 1.0, 1.08 ), mdSno )')).replace(DIR, DIR.replace('getShadowMask()', 'getShadowMask() * clamp( 1.0 + pkE, 0.4, 1.7 )')); };
      q.customProgramCacheKey = () => 'medeuTla7R'; q.needsUpdate = true; });
    return done.size;
  }

  // The ground's own colours by the road (LOOK.gcol, over the shared ones): the satellite's 10 m pixels are half asphalt there, so its share gives way to late-summer grass
  // (green, straw and lush by turns), the forest's floor under trees and bare earth on the steep. On the verge grit lies along the asphalt and gives way to the grass
  // before the barrier, somewhere sooner and somewhere (where cars stop) later; behind the barrier the slope goes on in the same colour. Rock, scree and snow stay.
  // How green the ground by the road is (NDVI in tenths, 15 m cells to 110 m from the road; 'b'-'z' before a digit repeats it 2-26 times, '.' = nothing): Sentinel-2, 29 August 2025
  // (contains modified Copernicus Sentinel data), written by tools/medeu/zelenost.py. GN: the ground's colour at that greenness: bare grit, dry late-summer grass, green grass; the hues between red, green and
  // blue follow the same picture (red over green 1.06 where it is dry, 0.92 where it is lush), the lightness stays the game's.
  const GREENMAP = { x0: -675, z0: -195, nx: 132, cell: 15, rle: 'z.z.z.z.z.z.i.2b32125z.z.z.z.t.2b3b2124b5z.z.z.z.q.b2321b012b34z.z.z.z.o.e1f0136z.z.z.z.n.0d1g01354z.z.z.z.k.10b12b121f0c10z.z.z.z.i.d12d32g0b1b0z.z.z.z.g.2b1f2321e0b1b013z.z.z.z.e.42b1b2c132b10e1b01b3z.z.z.z.d.642e12343b2e1b024b36z.z.z.z.c.641b0c14b53c2e1453b54z.z.z.z.b.54310102b5c43c2b125c643z.z.z.z.c.653b212d5b4b3b21256b5468z.z.z.z.d.b4323c454c3d24b6b578z.z.z.z.d.b54d34545b43b235b6436b7z.z.z.n.h8b7e87643532c454b5321346534b7z.z.z.k.b7i8b7d8c7c6b5d65b432b136756b8z.z.z.g.c8c7i8f765g8767654b2c1367c8z.z.z.e.f8b7g8b7b8d7437f86b34b53e247c8z.z.z.c.g8c7d87b8b6e8743578c7862d12b323125c8z.z.z..i8c7c8b7b8b6f874346c5b63b1b0232d137b8z.z.y.c8b7g87h867g8545b6d542c1c2b1b01478z.z.y.8d7p8b7g8767e875b2c32321c026z.z.y.c8b767z8h8654320b1d014z.z.y.b8b76568b7z8h851e0c1z.z.y.7b8b75468b7z8h873e012z.z.z.7b8b7634b67z87g872e0b1z.z.z.c8c7b4567b8e7z8861f0z.z.z..c87b86b56f7b67y8751e0z.z.z.b.c87c87b6b7e8d7c87r8b741d0z.z.z.d.r87b6b56b7m8.8c751b0z.z.z.f.h87c87f8765435678c7h8z.z.z.p.g87c87f8b7b6c5d67g8b7z.z.z.p.m8f76b7b676546c7f8z.z.z.q.h8r7b64b6f8z.z.z.t.b87b87c.6c7b8j7c57e8z.z.z.z.e.b7c8c78d786467f8c78z.z.z.z.c.8f76568646f8f78z.z.z.z.d.c76b5787b67e87b6d7b8z.z.z.z.e.c57b86b7e87b6d7b87z.z.z.z.e.57c876b7d8d7b87b87z.z.z.z.e.7e8c7c87c678c7c8z.z.z.z.d.7e8c7876c56g7b8z.z.z.z.c.d7b8767b6543b456g7z.z.z.z.d.6f87b64b34325e7b67z.z.z.z.c.7h876d5b36g7z.z.z.z.d.7c87b8b7b6b543246f76z.z.z.z.c.6b7b678b76b5c4346b78b765z.z.z.z.d.c56e75c4b5456787b6b5z.z.z.z.e.b6c7875b45b6425787b654z.z.z.z.g.e75b4567523568b7656z.z.z.z.l.b45c621467865b6z.z.z.z.l.4e542467865654z.z.z.z.l.c5676b567864b54z.z.z.z.l.b5b6c7d64354b5z.z.z.z.l.b6d76d4b54b54z.z.z.z.k.676b7b65b456c5b4z.z.z.z.l.c6567424b65d4z.z.z.z.l.e675b2b64b34b3z.z.z.z.l.b76b752046532b34z.z.z.z.l.8d74102b5c34b5z.z.z.z.l.c7641b046c54b5z.z.z.z.m.b6752103c65235z.z.z.z.m.b6763102676424b6z.z.z.z.l.b6764210567534b7z.z.z.z.m.7b643b1367534b75z.z.z.z.l.b65b3c2b5b45765z.z.z.z.l.7654d2b34356b54z.z.z.z.l.6b42c12c3e45z.z.z.z.k.3b21b012b32345656b75z.z.z.z.i.b1d02b3b4567d6b56545z.z.z.z.d.1c0b12b4c56e5b4b65e6z.z.z.z..0b12134345f4b6576b56d5c45z.z.z.w.1b2135b34c3b45b656b5k4b3c2z.z.z.q.1b21354d3b4c5n43c43b212z.z.z.o.12323b5f4b32b1b2g4d3c4321b23z.z.z.m.b124345b4b5e432123h4b3d43c1c2z.z.z.j.d12c45c4g5f4b5b4c5e43d1b21z.z.z.i.10b12g4h54c54g5d45423d23z.z.z.h.e01b345c4q56c5c4542e34z.z.z.h.e0134c54j5b65f6b545c43b23e4z.z.z.f.f0124d5f4c34d54d54b3543b2b1234c3z.z.z.f.e0b123c2g3c2d3b2b3l23b434z.z.z.g.d0c12b32b3l2b1b2b1c2d1c2345b45z.z.z.g.d012134d3l21d2c1b21234b3b4d5z.z.z.g.e0b134g3b2d323b2d34b3d4f5b65z.z.z.g.d01b212d34b5g4c3c4b565c45b656765b65z.z.z.f.b1c01c2c1b2b4b565b6h5d65c4b65b65b45z.z.z.f.c1c0b12d123b4b5c6767b676b5b67b643b4d542z.z.z.g.c1d0g1b234b5i6c576z.z.z.s.21f0d1b0b13b45z.z.z.z.g.2c1f0c10b12343z.z.z.z.g.b42b1e0d1012c32z.z.z.z.g.64b21d0c10c12c3z.z.z.z.g.4b5421c0d1g2z.z.z.z.g.3b4b5b2b12c12343c2z.z.z.z.h.b434b3c453b2b45432z.z.z.z.i.53b23b545654b3565z.z.z.z.j.b6543675b4545b456z.z.z.z.k.d76b86b45467b56z.z.z.z.k.8g7676546b5z.z.z.z.l.8b7g6b5b3c4z.z.z.z.l.76d45d4323b54z.z.z.z.k.643b21b2b34b323b5z.z.z.z.k.4321c0b1c23213b5z.z.z.z.k.21e0c12421256z.z.z.z.k.b2e0b12343b157z.z.z.z.l.210f1c3b14b6z.z.z.z.l.10f1b23213b5z.z.z.z.l.2b12b12b12b323b5z.z.z.z.m.10b1b2b12b32356z.z.z.z.m.1b012c12b32367z.z.z.z.m.1b0d12e356z.z.z.z.m.1c010123b4b356z.z.z.z.n.e012b453467z.z.z.z.n.g1b5b45c656z.z.z.z.k.12b3b216b567d6b7z.z.z.z.j.b2b3421456b7f87z.z.z.z.i.e4215687i8z.z.z.z.h.b6b543247l8z.z.z.z.g.c6b543267l8z.z.z.z.f.b5d6b4c7c87g8z.z.z.z.g.c56767d876b7g8z.z.z.z.f.b5678b7d87b5b7f8z.z.z.z.g.67h875467g8z.z.z.z.g.i876b57g8z.z.z.z.h.b87d8c7646h8z.z.z.z.i.b7b8d76567c8b7c8z.z.z.z.k.i7c8b7c87z.z.z.z.k.7e8c7h86z.z.z.z.j.6787c8c7g876z.z.z.z.j.676f7d8b7b876z.z.z.z.i.d6c7b67c8b7c8b7c.46567b65z.z.z.x.c787b6c7b8c7e8.65b45b7c656z.z.z.v.b87b6g7i876b5e6534b5z.z.z.s.78j7l876b567642d4z.z.z.r.h7b8c7k876b5b7532b345z.z.z.r.6c787c8c7j87b87b676543d45z.z.z.q.67f8767d8c787b6d7d654e56z.z.z.q.b7d878b7d8b78i7d656b56c7z.z.z.q.d87b8767d8c7678e7f6546b87z.z.z.r.f8767c8d767c878c76c54357875z.z.z.r.e8b7b6f7678h76b543567c6z.z.z.q.7c8c754b56b7b6787b5b7b6c7b5b45b656z.z.z.r.78c765b6b5d678743f676b54356765z.z.z.q.c76b56b87b6567876324b6d5b676346b7b6z.z.z.q.b76b5e87c5653b23c4c3c56534c676z.z.z.q.7b67f876b54c2b12b4b2b43b54345c6z.z.z.r.b7h876b753b1.13432b4345b4345c6z.z.z.r.i87c863d.1c3b54b6b5324b56z.z.z.u.b7d87b876e.b134c5d6534b67b8z.z.z.v.8b7b8i.134c5c67645b7b8b76z.z.z.z.i.b45b645c6b4b6c7654z.z.z.z.i.b56523b47645d65d4z.z.z.z.g.56763c256435b65f4z.z.z.z.g.6b765c45b34b56h5z.z.z.z.e.6e7b65b3434b6g54z.z.z.z.e.f765323b45c656e5z.z.z.z.d.6c78b764345b4c6b5b6d5z.z.z.z.d.67c87653b4b345b6b5b6d5z.z.z.z.d.6c87652454323565b67b6c5z.z.z.z.d.b87b8624b532b3456c765c6z.z.z.z.e.c8743b53b234b567g6z.z.z.z.f.876b4b54345b4b6f5b6z.z.z.z.g.65b3b6c54345b4c5d6z.z.z.z.h.32b65b45d43b5d6b5z.z.z.z.h.3e4b5b4b3g56z.z.z.z.i.5b23b4b5e4c345b6z.z.z.z.i.6423c4c542d1234z.z.z.z.j.75b23b4c53c1e2z.z.z.z.j.76323b4b5424b543c2z.z.z.z.j.863234b5b46b7b6d5z.z.z.z.j.874345434b5b6f7z.z.z.z.j.8743f45b6e7z.z.z.z.j.b7643c4545676e7z.z.z.z.j.b764c34b5e6c7z.z.z.z.j.8b764323b4b56e7z.z.z.z.k.c763b23c45c76b7z.z.z.z.k.b7b6312b323787c6z.z.z.z.l.7b64b234b378b76z.z.z.z.n.765423b535c76z.z.z.z.o.b64b345456b76z.z.z.z.p.6b4b3b545b6z.z.z.z.r.54b34b645z.z.z.z.t.532356e.' };
  const GN = [[0.6, 0.565, 0.495], [0.585, 0.545, 0.445], [0.575, 0.53, 0.405], [0.56, 0.51, 0.365], [0.53, 0.485, 0.325], [0.485, 0.465, 0.29], [0.415, 0.44, 0.25], [0.365, 0.425, 0.225], [0.33, 0.41, 0.205]];
  let gmA = null; const greenAt = (x, z) => {   // (-1 where the map has nothing)
    const M = GREENMAP; if (!gmA) { gmA = []; let k = 1; for (const ch of M.rle) { if (ch >= 'a') { k = ch.charCodeAt(0) - 96; continue; } const v = ch === '.' ? -1 : +ch; while (k-- > 0) gmA.push(v); k = 1; } }
    const u = (x - M.x0) / M.cell, v = (z - M.z0) / M.cell, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= M.nx - 1 || (j + 2) * M.nx > gmA.length) return -1;
    let s = 0, w = 0; for (let q = 0; q < 4; q++) { const a = gmA[(j + (q >> 1)) * M.nx + i + (q & 1)], b = (q & 1 ? u - i : 1 - u + i) * (q >> 1 ? v - j : 1 - v + j); if (a >= 0) { s += a * b; w += b; } }
    return w > 0.05 ? s / w : -1;
  };
  const GC = { grass: [0.44, 0.465, 0.245], straw: [0.59, 0.515, 0.34], lush: [0.335, 0.425, 0.205], floor: [0.37, 0.36, 0.22], litter: [0.45, 0.355, 0.25], soil: [0.51, 0.435, 0.345], grit: [0.57, 0.535, 0.435], rock: [0.6, 0.555, 0.505] };
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, to = (C, q, k) => { C[0] += (q[0] - C[0]) * k; C[1] += (q[1] - C[1]) * k; C[2] += (q[2] - C[2]) * k; }, GQ = [0, 0, 0], GS = [0, 0, 0];
  LK.verge = [0.56, 0.55, 0.5, 0]; LK.rockCols = [[0.72, 0.65, 0.59], [0.78, 0.69, 0.62], [0.67, 0.62, 0.57], [0.77, 0.66, 0.58], [0.7, 0.65, 0.6], [0.63, 0.59, 0.54]];   // (the stones and the boulders: the granite's light greys with its pink cast, as the crags beside them)
  LK.gcol = (x, z, A, C, dd) => {
    const P = API.VR, lc = API.vrLC(x, z); if (Math.min(C[0], C[1], C[2]) > 0.7) return;
    const n2 = P.n2(x, z), n4 = P.n4(x, z), n6 = P.n6(x, z), own = lc === 7 && dd < 120 ? (LK.vegLC(x, z, 0) ? 0.3 + 0.55 * ss(0.36, 0.6, n4 * 0.6 + n6 * 0.4) : 0.2 + 0.45 * ss(0.55, 0.78, n4 * 0.6 + n6 * 0.4)) : lc === 4 || lc === 5 || lc === 7 ? 0.25 : lc === 3 ? 0.45 : 0.78 - 0.4 * ss(20, 160, dd);
    if (lc === 1) { GQ[0] = GC.floor[0]; GQ[1] = GC.floor[1]; GQ[2] = GC.floor[2]; to(GQ, GC.litter, 0.6 * ss(0.5, 0.8, n4)); to(GQ, GC.lush, 0.5 * ss(0.5, 0.75, n2)); }
    else { GQ[0] = GC.grass[0]; GQ[1] = GC.grass[1]; GQ[2] = GC.grass[2]; to(GQ, GC.straw, 0.85 * ss(0.42, 0.75, n2 * 0.6 + n4 * 0.4)); to(GQ, GC.lush, 0.8 * ss(0.5, 0.78, P.c5(x, z) * 0.6 + P.c2(x, z) * 0.4)); }
    const gr = lc === 1 || dd > 105 ? -1 : greenAt(x, z);   // (the measured greenness, in patches: each metre a little drier or greener than its cell)
    if (gr >= 0) { const q = clamp(gr + (n4 * 0.5 + n2 * 0.3 + n6 * 0.2 - 0.5) * 5.5, 0, 7.99), i = Math.floor(q), k = 1 - ss(75, 105, dd); GS[0] = GN[i][0]; GS[1] = GN[i][1]; GS[2] = GN[i][2]; to(GS, GN[i + 1], q - i); to(GQ, GS, k); }
    to(GQ, GC.soil, 0.55 * ss(0.62, 0.85, n6 * 0.6 + n4 * 0.4)); to(C, GQ, own); if (dd < 90 && BARE.some((Q) => inPoly(Q, x, z))) to(C, GC.rock, 0.3 + 0.65 * ss(0.36, 0.62, n4 * 0.5 + n6 * 0.5));   // (OpenStreetMap: bare rock, grass in its hollows)
    if (dd > 1 && dd < 60 && lc !== 1 && (LK.medeuGreen || []).some((Q) => inPoly(Q, x, z))) to(C, GC.lush, 0.4 + 0.35 * n4);   // (OpenStreetMap: landuse=grass, natural=grassland)
    if (dd < 4) { const q = API.vrNear(x, z), e = q.i < 0 ? 9 : q.d - T.w; to(C, GC.grit, dd > 0 ? 0.35 * (1 - dd / 4) * ss(0.4, 0.8, n2) : e < 1 ? 1 : 0.12 + 0.6 * ss(0.5, 0.85, n2 * 0.65 + n4 * 0.35)); }
  };

  /* ---- granite (25. 12.): broken faces along the mapped cliffs, ribs on the mapped bare rock, boulders at their foot ---- */
  const STONE = [[0.8, 0.735, 0.67], [0.73, 0.68, 0.63], [0.87, 0.775, 0.695], [0.665, 0.625, 0.585]], TURF = [0.5, 0.53, 0.29], SUN = [-0.687, 0.64, 0.344];
  // granite from a few metres (512 px = 10 m, seamless): three sets of joints, unevenly spaced, that come and go, the rock between them leaning out and broken back at the next one, lit from above, dark in the clefts; runs of water, rust, lichen and grain over it
  function graTex() {
    const S = 512, Q = API.rng(6127), lat = (n, m) => { const L = new Float32Array(n * m); for (let i = 0; i < n * m; i++) L[i] = Q(); return (u, v) => { const x = u * n, y = v * m, i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); const q = (p, r) => L[((r % m + m) % m) * n + (p % n + n) % n]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; }; };
    const n4=lat(4,4),n9=lat(9,9),n26=lat(26,26),n27=lat(26,26),n70=lat(70,70),n150=lat(150,150),run=lat(40,3);
    // the joints: a set of parallel breaks a*u+b*v, unevenly spaced; between two breaks the face leans out and is broken back at the next one
    const joints=(a,b,n,tilt)=>{const E=[0],R=[];for(let k=0;k<n;k++){E.push(E[k]+0.35+Q()*Q()*2.2);R.push([Q()-0.5,Q()])}const L=E[n];for(let k=0;k<=n;k++)E[k]/=L;
    return(u,v,o)=>{let p=a*u+b*v;p-=Math.floor(p);let k=0;while(p>E[k+1])k++;const w=E[k+1]-E[k],f=(p-E[k])/w;const z=(q)=>R[q%n][0]*0.5,g=ss(0.72,1,f);o[0]=((f<0.8?f/0.8:(1-f)/0.2)-0.5)*w*tilt*(0.35+R[k][1])+z(k)+(z(k+1)-z(k))*g;o[1]=R[k][0];o[2]=Math.min(f,1-f)*w;}};
    const J=[joints(1,3,7,4),joints(3,-1,7,4),joints(-2,3,5,3)],o=[0,0,0];
    const H=new Float32Array(S*S),W=new Float32Array(S*S);
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i/S,v=j/S,U=u+(n9(u,v)-0.5)*0.045+(n27(v,u)-0.5)*0.02+(n70(u,v)-0.5)*0.009,V=v+(n9(v,u)-0.5)*0.04+(n27(u,v)-0.5)*0.02+(n70(v,u)-0.5)*0.009;
    let h=0,t=0;for(let k=0;k<3;k++){J[k](U,V,o);const m=ss(0.34,0.6,[n4(u,v),n4(v,u+0.4),n9(u+0.3,v)][k]);h+=o[0]*m;t+=o[1]*m}
    const r=1-Math.abs(2*n26(u,v)-1),r2=1-Math.abs(2*n70(v,u)-1);
    H[j*S+i]=h+0.9*n9(u,v)+0.22*r*n70(u,v)+0.16*r2*n9(v,u)+0.12*n150(u,v);W[j*S+i]=t}
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), D = im.data, M = S - 1, h = (i, j) => H[(j & M) * S + (i & M)];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S, h0 = h(i, j), up = h(i, j - 1) - h(i, j + 1), si = h(i - 1, j) - h(i + 1, j), low = (h(i - 5, j) + h(i + 5, j) + h(i, j - 5) + h(i, j + 5)) / 4 - h0, far = (h(i - 14, j) + h(i + 14, j) + h(i, j - 14) + h(i, j + 14)) / 4 - h0, gr = Q() - 0.5, big = n4(u, v);
      let L=0.80+0.2*W[j*S+i]+Math.max(-0.3,Math.min(0.13,-1.0*up-0.5*si))-0.4*Math.max(0,Math.min(0.5,low))-0.3*Math.max(-0.4,Math.min(0.6,far))+0.2*(big-0.5)+0.1*gr+0.1*(n150(v,u)-0.5);L*=1-0.24*ss(0.55,0.85,run(u,v))*ss(0.35,0.65,big);
      const t = ss(0.45, 0.78, n9(u + 0.37, v + 0.11)), l = 0.45 * ss(0.55, 0.74, n26(v + 0.2, u) * 0.55 + n4(v, u + 0.3) * 0.45) * (gr > -0.2 ? 1 : 0.3), k = (j * S + i) * 4; D[k] = 255 * Math.min(1, L * (1 + 0.05 * t) * (1 - 0.1 * l)); D[k + 1] = 255 * Math.min(1, L * (1 - 0.02 * t) * (1 - 0.02 * l)); D[k + 2] = 255 * Math.min(1, L * (1 - 0.09 * t) * (1 - 0.26 * l)); D[k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  // a net of points V[row][column] as rock: flat faces split this way and that, one tint to a block, each point's shade K (cracks dark, edges light), turf where a face lies flat; what is turned from the sun is painted lighter and warmer, for the light the road and the slope opposite throw back at it
  function net(G, V, K, ins, sd, wrap, cap) {   // (cap: from this row on the ground's own colour, the face's top sinks into the slope)
    for (let r = 0; r + 1 < V.length; r++) { const A = V[r], B = V[r + 1], n = A.length; for (let c = 0; c + (wrap ? 0 : 1) < n; c++) { const d = (c + 1) % n, P = [A[c], A[d], B[d], B[c]]; if (!P[0] || !P[1] || !P[2] || !P[3]) continue;
      const g = G(P[0][0], P[0][2]), k = [K[r][c], K[r][d], K[r + 1][d], K[r + 1][c]], In = ins(c), s0 = STONE[(rpHash(sd + (c >> 1), (r >> 1) + 5) * 4) | 0], w = rpHash(sd + c, r + 90);
      for (const [i, j, m] of w < 0.5 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) { const a = P[i], b = P[j], q = P[m], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz); if (nl < 1e-4) continue;
        if ((a[0] - In[0]) * nx + (a[1] - In[1]) * ny + (a[2] - In[2]) * nz < 0) nl = -nl; nx /= nl; ny /= nl; nz /= nl;
        const f = 0.5 * ss(0.72, 0.95, ny) * (0.35 + 0.65 * w), e = 1 + 0.6 * (1 - ss(-0.1, 0.55, nx * SUN[0] + ny * SUN[1] + nz * SUN[2])), C = [(s0[0] + (TURF[0] - s0[0]) * f) * e, (s0[1] + (TURF[1] - s0[1]) * f) * (0.05 + 0.95 * e), (s0[2] + (TURF[2] - s0[2]) * f) * (0.12 + 0.88 * e)], gc = cap && r >= cap ? API.plGCol((a[0] + b[0]) / 2, (a[2] + b[2]) / 2) : null, sh = (v) => gc ? [gc[0] * 1.1, gc[1] * 1.1, gc[2] * 1.1] : [C[0] * v, C[1] * v, C[2] * v], top = Math.abs(ny) > 0.8, X = Math.abs(nx) > Math.abs(nz), uv = (p) => top ? [p[0] / 10, p[2] / 10] : [(X ? p[2] : p[0]) / 10, p[1] / 10];
        g.triO(a, b, q, sh(k[i]), In, sh(k[j]), sh(k[m]), uv(a), uv(b), uv(q)); } } }
  }
  // one rock out of the ground: n points round in rings [reach, height]; each point stands on its own ground, lvl of it level with the rock's middle (the slope's lower side is the taller one)
  function lump(G, x, z, a, b, h, rot, sd, n, RG, lvl) {
    const y0 = caGround(x, z), c = Math.cos(rot), s = Math.sin(rot), V = [], K = [];
    RG.forEach(([ro, hi], r) => { const A = [], B = []; for (let k = 0; k < n; k++) { const t = TAU * (k + 0.4 * (r & 1)) / n, ca = Math.cos(t), sa = Math.sin(t), j = rpHash(sd + k, sd * 3 + r * 7), m = ro * (1 + 0.4 * (rpHash(sd * 5 + k, 77) - 0.5) + 0.24 * (j - 0.5)) / Math.pow(Math.abs(ca * ca * ca) + Math.abs(sa * sa * sa), 1 / 3);
      const u = ca * a * m, v = sa * b * m, px = x + u * c - v * s, pz = z + u * s + v * c, gy = ro ? caGround(px, pz) : y0; A.push([px, (r ? gy + (y0 - gy) * lvl : Math.min(gy, y0)) + hi * h * (ro ? 0.85 + 0.3 * rpHash(sd + k * 3, r + 11) : 1), pz]); B.push(0.7 + 0.34 * clamp(hi, 0, 1) + 0.16 * (j - 0.5)); } V.push(A); K.push(B); });
    const In = [x, y0 - 0.2 * h, z]; net(G, V, K, () => In, sd, true);
  }
  const RIB = [[1.04, -0.35], [1, 0.32], [0.86, 0.74], [0.52, 0.97], [0, 1.02]], COB = [[0.95, -0.3], [1, 0.38], [0.66, 0.86], [0, 1]];
  function granite(root, out, taken, st) {
    const ch = new API.Chunks(160, true), G = (x, z) => ch.get(x, z), nA = API.valueNoise2(9301, 6), nB = API.valueNoise2(9302, 2.4), nH = API.valueNoise2(9303, 16), D = 1.2, R = 8;
    CLIFFS.forEach((Q, l) => {
      const S = walk(Q, D).map(([x, z]) => { const e = 4, gx = (caGround(x + e, z) - caGround(x - e, z)) / (2 * e), gz = (caGround(x, z + e) - caGround(x, z - e)) / (2 * e); return { x, z, gx, gz, ok: Math.hypot(gx, gz) > 0.25 && past(x, z) > 3 && !taken(x, z, 1) ? 1 : 0 }; }), n = S.length;
      const sm = (k, f) => { let a = 0, w = 0; for (let d = -5; d <= 5; d++) { const m = 6 - Math.abs(d); if (S[k + d]) a += f(S[k + d]) * m; w += m; } return a / w; };   // (beyond its ends there is nothing: the face runs out)
      const V = [], O = [], K = [], In = []; for (let r = 0; r <= R + 2; r++) { V.push([]); O.push([]); K.push([]); }
      for (let k = 0; k < n; k++) { const q = S[k], gx = sm(k, (p) => p.gx), gz = sm(k, (p) => p.gz), gl = Math.hypot(gx, gz) || 1, ux = gx / gl, uz = gz / gl, y0 = caGround(q.x, q.z), rise = caGround(q.x + ux * 6, q.z + uz * 6) - y0, s = k * D, w = l * 57;
        const h = clamp(rise * 1.05, 0, 5.2) * (0.66 + 0.6 * nH(s, w)) * ss(0.3, 0.9, sm(k, (p) => p.ok)), none = !q.ok || h < 0.6, l1 = 0.24 + 0.3 * nA(s, 60 + w), l2 = 0.62 + 0.25 * nA(s, 90 + w); In.push([q.x + ux * 5, y0 - 2, q.z + uz * 5]);
        for (let r = 0; r <= R + 2; r++) { const t = Math.min(1, r / R); let y = y0 - 0.7 + (h + 0.7) * t, o = -0.6 + 0.26 * h * t + 1.5 * (Math.round(nA(s, y * 1.5 + w) * 5) / 5 - 0.5) + 0.7 * (nB(s, y * 1.6 + w) - 0.5) + 0.7 * ss(l1 - 0.07, l1 + 0.07, t) + 0.7 * ss(l2 - 0.07, l2 + 0.07, t); if (r > R) o += r === R + 1 ? 0.8 : 1.7;
          const x = q.x + ux * o, z = q.z + uz * o; if (r > R) y = caGround(x, z) + (r === R + 1 ? 0.06 : -0.6); O[r].push(o); V[r].push(none ? null : [x, y, z]); } }
      for (let r = 0; r <= R + 2; r++) for (let k = 0; k < n; k++) { const a = O[r], m = ((a[k - 1] ?? a[k]) + (a[k + 1] ?? a[k])) / 2, wet = ss(0.62, 0.85, nB(k * D * 1.4, 33 + l * 57)); K[r].push(clamp(0.84 + 0.24 * Math.min(1, r / R) - 0.42 * (a[k] - m) - 0.16 * wet + 0.12 * (rpHash(k, r + 400) - 0.5), 0.5, 1.16)); }
      net(G, V, K, (c) => In[c], 71 + l * 13, false, R); st.faces += V[0].filter(Boolean).length;
      for (let k = 1; k < n; k += 2) { if (!V[0][k] || rpHash(k, 610 + l) > 0.55) continue; const q = S[k], gl = Math.hypot(q.gx, q.gz) || 1, o = 0.9 + 2.4 * rpHash(k, 620 + l), x = q.x - q.gx / gl * o, z = q.z - q.gz / gl * o, r = 0.28 + 0.62 * Math.pow(rpHash(k, 630 + l), 2); if (past(x, z) < r + OUT || taken(x, z, r) || onLane(x, z, r + 0.5)) continue; lump(G, x, z, r, r * (0.7 + 0.3 * rpHash(k, 640)), r * (0.9 + 0.5 * rpHash(k, 650)), rpHash(k, 660) * TAU, 900 + k + l * 400, 7, COB, 0.4); st.stones++; }
    });
    RIBS.forEach(([x, z, a0], k) => { const q = rpHash(k, 700), gx = caGround(x + 3, z) - caGround(x - 3, z), gz = caGround(x, z + 3) - caGround(x, z - 3), a = a0 * clamp(1.25 - Math.hypot(gx, gz) / 6 * 0.9, 0.5, 1); lump(G, x, z, a, a * (0.55 + 0.3 * q), a * (0.42 + 0.3 * rpHash(k, 701)), Math.atan2(gz, gx) + (rpHash(k, 702) - 0.5) * 1.6, 2000 + k * 17, 11, RIB, a < a0 ? 0.35 : 0.55);   // (on a steep slope smaller and lower: no slab standing out of it)
       st.ribs++;
      for (let m = 0; m < 3; m++) { if (rpHash(k * 3 + m, 710) > 0.6) continue; const t = rpHash(k * 3 + m, 711) * TAU, d = a * (1.1 + 0.8 * rpHash(k * 3 + m, 712)), px = x + Math.cos(t) * d, pz = z + Math.sin(t) * d, r = 0.25 + 0.5 * Math.pow(rpHash(k * 3 + m, 713), 2); if (past(px, pz) < r + OUT || taken(px, pz, r) || onLane(px, pz, r + 0.5)) continue; lump(G, px, pz, r, r * 0.8, r * 1.1, t, 5000 + k * 9 + m, 7, COB, 0.4); st.stones++; } });
    const t = out.medeuGranit, gm = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); gm.onBeforeCompile = (sh) => { sh.uniforms.mdDez = out.medeuDez; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float mdDez;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat mdLu = dot( diffuseColor.rgb, vec3( 0.333 ) ); diffuseColor.rgb = mix( mix( diffuseColor.rgb, mdLu * vec3( 1.06, 1.0, 0.92 ), 0.8 ), mdLu / ( 0.75 + 0.75 * mdLu ) * vec3( 0.8, 0.785, 0.76 ), mdDez );').replace(AMB, AMB.replace('diffuseColor.rgb', 'diffuseColor.rgb * mix( vec3( 1.11, 1.06, 0.99 ), vec3( 1.12, 1.08, 1.03 ), mdDez )')); }; gm.customProgramCacheKey = () => 'medeuGranit4';   // (wet and with no sun: grey and darker than the ground's grit, not chalk white)
    for (const g of ch.map.values()) st.granite += g.P.length / 3; ch.addTo(root, gm, true, true);
  }

  /* ---- the trees and shrubs (25. 12.): own shapes instead of the builder's (a thin dark spruce, two dark flat shrubs): Schrenk's spruce in whorls of boughs down to the ground, birch, wild apple and
     hawthorn, soft shrubs in groups, mats of juniper. Which kind stands where follows the map (js/world-medeu.js woodAt); birch or apple is ours: the map says only broadleaved ---- */
  // every vertex carries aMd: x 0 bark, 1 a clump of leaves (yzw its own normal, for the ragged rim), 2 … 3 a whorl from its stem to its rim (y its turn)
  const TA = Math.PI * 2, tn = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  class MB extends API.AB {
    constructor() { super(); this.M = []; this.k = 0; this.e = [0, 0, 0]; }
    v(x, y, z, nx, ny, nz, c) { this.M.push(this.k, ...this.e); return super.v(x, y, z, nx, ny, nz, c); }
    fit(r, q) { const P = this.P; if (!q) { q = 0; for (let k = 0; k < P.length; k += 3) q = Math.max(q, Math.hypot(P[k], P[k + 2])); q = r / q; } this.q = q; for (let k = 0; k < P.length; k += 3) { P[k] *= q; P[k + 2] *= q; } return this; }   // (the crown's reach, of the tree's width)
    geometry() { const g = super.geometry(); g.setAttribute('aMd', new THREE.Float32BufferAttribute(this.M, 4)); return g; }
  }
  function whorl(b, y0, r, h, n, rim, stem, R) {   // boughs round the stem: a low cone, its rim hanging unevenly
    const l0 = Math.hypot(r, h), nh = h / l0, ny = r / l0 + 0.35, l = Math.hypot(nh, ny), rot = R() * TA, id = [], inn = [0, y0 + h * 0.3, 0];
    b.e = [R(), 0, 0]; b.k = 2; const tip = b.v(0, y0 + h, 0, 0, 1, 0, stem); b.k = 3;
    for (let k = 0; k < n; k++) { const a = rot + k / n * TA, q = r * (0.9 + R() * 0.16), c = Math.cos(a), s = Math.sin(a); id.push(b.v(c * q, y0 + (R() - 0.5) * h * 0.25, s * q, c * nh / l, ny / l, s * nh / l, rim)); }
    for (let k = 0; k < n; k++) b.t(id[k], id[(k + 1) % n], tip, inn);
    b.k = 0;
  }
  function spruceGeo(lo, far) {
    const b = new MB(), R = API.rng(5101), m = far ? 6 : lo ? 7 : 10, n = far ? 5 : lo ? 6 : 8, rim = [0.26, 0.34, 0.215], stem = [0.105, 0.15, 0.1];
    API.aTrunk(b, 0, -0.03, 0, 0.055, 0.3, 5, [0.34, 0.285, 0.235]);
    for (let j = 0; j < m; j++) { const u = j / (m - 1); whorl(b, 0.055 + 0.815 * u, 0.035 + 0.465 * Math.pow(1 - u, 0.8), 0.13 + 0.06 * (1 - u), n, tn(rim, (0.86 + 0.2 * u) * (0.94 + R() * 0.12)), tn(stem, 0.9 + u * 0.9), R); }
    return b;
  }
  const IV = [], IF = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  for (const [x, y, z] of [[-1, 2, 0], [1, 2, 0], [-1, -2, 0], [1, -2, 0], [0, -1, 2], [0, 1, 2], [0, -1, -2], [0, 1, -2], [2, 0, -1], [2, 0, 1], [-2, 0, -1], [-2, 0, 1]]) { const f = (v) => Math.sign(v) * (Math.abs(v) === 2 ? 0.850651 : 0.525731); IV.push([f(x), f(y), f(z)]); }
  const OV = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0], [0, -1, 0]], OF = [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4, 1, 0, 5, 2, 1, 5, 3, 2, 5, 0, 3, 5], FAR = { r: 1.2, d: 130 };
  // a crown of soft clumps in rings [height, ring's radius, clumps, clump's radius], shaded as one crown (its light side and its dark foot), the faces turned into it left out
  // (far: the same clumps as octahedra, a little larger, for the same outline)
  function crown(b, G, sy, col, lo, hi, jit, R, cut, far) {
    const V = far ? OV : IV, F = far ? OF : IF, big = far ? FAR.r : 1;
    const L = []; for (const [y, d, n, r] of G) { const a0 = R() * TA; for (let k = 0; k < n; k++) { const a = a0 + (k + (R() - 0.5) * 0.5) / n * TA, q = d * (0.85 + R() * 0.3); L.push([Math.cos(a) * q, y + (R() - 0.5) * 0.07, Math.sin(a) * q, r * (0.88 + R() * 0.24)]); } }
    let y0 = 9, y1 = -9, rx = 0; for (const q of L) { y0 = Math.min(y0, q[1] - q[3] * sy); y1 = Math.max(y1, q[1] + q[3] * sy); rx = Math.max(rx, Math.hypot(q[0], q[2]) + q[3]); }
    const cy = (y0 + y1) / 2, ry = (y1 - y0) / 2; b.k = 1;
    for (const [x, y, z, r0] of L) { const r = r0 * big, id = [], tint = 0.9 + R() * 0.2, inn = [x, y, z], ox = x / rx, oy = (y - cy) / ry, oz = z / rx;
      for (let i = 0; i < 12; i++) { const v = V[i], k = 1 + (R() - 0.5) * jit; if (!v) continue; const px = x + v[0] * r * k, py = y + v[1] * r * sy * k, pz = z + v[2] * r * k;
        let nx = v[0] * 0.5 + px / rx * 0.75, ny = v[1] * 0.5 + (py - cy) / ry * 0.75 + 0.2, nz = v[2] * 0.5 + pz / rx * 0.75; const l = Math.hypot(nx, ny, nz) || 1, u = clamp((py - y0) / (y1 - y0), 0, 1), s = tint * (lo + (hi - lo) * (0.6 * u + 0.4 * Math.pow(v[1] * 0.5 + 0.5, 2)));
        b.e = [v[0], v[1] / sy, v[2]]; id.push(b.v(px, py, pz, nx / l, ny / l, nz / l, [col[0] * s * (1 + 0.08 * u), col[1] * s, col[2] * s * (1 - 0.12 * u)])); }
      for (let f = 0; f < F.length; f += 3) { const p = V[F[f]], q = V[F[f + 1]], w = V[F[f + 2]], my = (p[1] + q[1] + w[1]) / 3; if ((cut != null && my < cut) || ((p[0] + q[0] + w[0]) * ox + my * 3 * oy + (p[2] + q[2] + w[2]) * oz) / 3 < -0.3) continue; b.t(id[F[f]], id[F[f + 1]], id[F[f + 2]], inn); } }
    b.k = 0; return b;
  }
  function birchGeo(far, q) { const b = new MB(), R = API.rng(5102); API.aTrunk(b, 0, -0.03, 0, 0.028, 0.6, 5, [0.76, 0.74, 0.7]);
    return crown(b, [[0.89, 0, 1, 0.13], [0.75, 0.1, 3, 0.15], [0.57, 0.16, 4, 0.165], [0.4, 0.13, 3, 0.15]], 0.85, [0.33, 0.385, 0.2], 0.5, 1.15, 0.45, R, null, far).fit(0.4, q); }
  function appleGeo(far, q) { const b = new MB(), R = API.rng(5103); API.aTrunk(b, 0, -0.03, 0, 0.035, 0.42, 5, [0.42, 0.36, 0.3]);
    return crown(b, [[0.8, 0, 1, 0.18], [0.66, 0.16, 4, 0.18], [0.44, 0.2, 5, 0.17]], 0.95, [0.275, 0.33, 0.185], 0.45, 1.15, 0.45, R, null, far).fit(0.4, q); }
  function shrubGeo(far, q) { return crown(new MB(), [[0.52, 0, 1, 0.27], [0.32, 0.24, 4, 0.2]], 1.6, [0.29, 0.335, 0.195], 0.5, 1.15, 0.5, API.rng(5104), -0.45, far).fit(0.55, q); }
  function juniperGeo(far, q) { return crown(new MB(), [[0.45, 0, 1, 0.3], [0.32, 0.25, 4, 0.22]], 1.6, [0.24, 0.29, 0.21], 0.6, 1.1, 0.5, API.rng(5105), -0.45, far).fit(0.55, q); }
  const geo0 = LK.treeGeo, tree0 = LK.tree;
  LK.treeGeo = () => [...geo0(), ...[(far) => spruceGeo(API.LOD.tier === 0, far), birchGeo, appleGeo, shrubGeo, juniperGeo].map((f) => { const b = f(false), g = b.geometry(); g.userData.mdFar = f(true, b.q); return g; })];
  // Far off (28. 12.): most of the forest's triangles were 200 m and more away, a shrub of 60 of them a few pixels large. Each shape carries its coarser one (mdFar) behind its own in the same buffers;
  // a chunk wholly beyond FAR.d of the camera draws that part. The shadow pass always draws the full shape (the range is put back after every draw).
  function farther(root) {
    const M = new Map(), v = new THREE.Vector3(); let n = 0;
    root.traverse((o) => { const b = o.isInstancedMesh && o.userData.tb, f = b && b.userData.mdFar; if (!f) return;
      let g = M.get(b); if (!g) { g = API.ownRnd(() => new THREE.BufferGeometry()); const n0 = b.attributes.position.count;
        const f0 = API.LOD.tier > 1 && b.userData.mdFar.I.length < 130 ? mini(f) : { P: [], N: [], C: [], M: [], I: [] };   // (the low kinds' third shape: dalec)
        for (const [k, w, a] of [['position', 3, [...f.P, ...f0.P]], ['normal', 3, [...f.N, ...f0.N]], ['color', 3, [...f.C, ...f0.C]], ['aMd', 4, [...f.M, ...f0.M]]]) { const A = new Float32Array(n0 * w + a.length); A.set(b.attributes[k].array); A.set(a, n0 * w); g.setAttribute(k, new THREE.BufferAttribute(A, w)); }
        g.setIndex([...b.index.array, ...f.I.map((i) => i + n0), ...f0.I.map((i) => i + n0 + f.P.length / 3)]); g.userData.mdPart = [b.index.count, f.I.length, f0.I.length]; g.boundingSphere = b.boundingSphere; g.userData.treeH = b.userData.treeH; M.set(b, g); }
      const q = o.geometry, full = b.index.count, far = f.I.length; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.setDrawRange(0, full); o.userData.tb = g; n++;
      if (API.LOD.tier > 1) return;   // (VISOKA: dalec)
      o.onBeforeRender = (r, s, cam) => { const e = cam.matrixWorld.elements, c = q.boundingSphere; v.copy(c.center).applyMatrix4(o.matrixWorld); if (Math.hypot(v.x - e[12], v.y - e[13], v.z - e[14]) > c.radius + FAR.d) q.setDrawRange(full, far); };
      o.onAfterRender = () => q.setDrawRange(0, full); });
    return n;
  }
  // the low kinds' coarsest shape, 15 faces round the crown: a top, a waist and a foot of five corners, in the crown's own colours (far away, and in the far shadows: DAL.mini, DAL.shadow)
  function mini(f) {
    const P = f.P, n = P.length / 3, R = { P: [], N: [], C: [], M: [], I: [] }; let y0 = 9, y1 = -9, r = 0; for (let i = 0; i < n; i++) { y0 = Math.min(y0, P[i * 3 + 1]); y1 = Math.max(y1, P[i * 3 + 1]); r = Math.max(r, Math.hypot(P[i * 3], P[i * 3 + 2])); } y0 = Math.max(y0, 0);
    const h = y1 - y0, col = (a, b) => { const q = [0, 0, 0]; let m = 0; for (let i = 0; i < n; i++) { const u = (P[i * 3 + 1] - y0) / h; if (u < a || u > b) continue; m++; for (let k = 0; k < 3; k++) q[k] += f.C[i * 3 + k]; } return q.map((v) => v / (m || 1)); };
    const v = (x, y, z, ny, c) => { const l = Math.hypot(x, ny, z) || 1; R.P.push(x, y, z); R.N.push(x / l, ny / l, z / l); R.C.push(...c); R.M.push(0, 0, 0, 0); };
    const wide = (a, b) => { const q = []; for (let i = 0; i < n; i++) { const u = (P[i * 3 + 1] - y0) / h; if (u >= a && u <= b) q.push(Math.hypot(P[i * 3], P[i * 3 + 2])); } q.sort((p, q) => q - p); return q.length ? q[Math.floor(q.length * 0.25)] : 0; };   // (its own outline: a spruce stays a cone)
    const wf = wide(0, 0.35) || r * 0.6, wm = Math.max(wide(0.35, 0.68), wf * 0.5);
    v(0, y1, 0, 1, col(0.6, 1)); for (const [u, q, ny, c] of [[0.5, wm, r * 0.6, col(0.3, 0.75)], [0.08, wf, 0, col(0, 0.4)]]) for (let k = 0; k < 5; k++) { const a = (k + (u > 0.3 ? 0 : 0.5)) / 5 * TA; v(Math.cos(a) * q, y0 + h * u, Math.sin(a) * q, ny, c); }
    for (let k = 0; k < 5; k++) { const a = 1 + k, b = 1 + (k + 1) % 5, c = 6 + k, d = 6 + (k + 1) % 5; R.I.push(0, b, a, a, b, c, b, d, c); } return R;
  }
  // a small thing's coarse shape: its points gathered into g x g x g cells, the triangles that are left flat, in the mean of their colours; behind the full one in the same buffers (as the trees')
  function coarse(b, gx, gy) {
    const P = b.attributes.position, C = b.attributes.color, w = C.itemSize, I = b.index, n = I ? I.count : P.count, X = [9, 9, 9], Y = [-9, -9, -9], G = [gx, gy, gx], K = new Map(), at = [], O = { position: [], normal: [], color: [] };
    for (let i = 0; i < P.count; i++) for (let k = 0; k < 3; k++) { const v = P.array[i * 3 + k]; X[k] = Math.min(X[k], v); Y[k] = Math.max(Y[k], v); }
    for (let i = 0; i < P.count; i++) { let q = 0; for (let k = 0; k < 3; k++) q = q * 16 + Math.min(G[k] - 1, Math.floor((P.array[i * 3 + k] - X[k]) / (Y[k] - X[k] || 1) * G[k])); let e = K.get(q); if (!e) K.set(q, e = [0, 0, 0, 0]); for (let k = 0; k < 3; k++) e[k] += P.array[i * 3 + k]; e[3]++; at.push(e); }
    for (const e of K.values()) for (let k = 0; k < 3; k++) e[k] /= e[3];
    const T0 = new Map(); for (let t = 0; t < n; t += 3) { const j = [0, 1, 2].map((k) => I ? I.array[t + k] : t + k), V = j.map((i) => at[i]); if (V[0] === V[1] || V[1] === V[2] || V[0] === V[2]) continue;
      const ux = V[1][0] - V[0][0], uy = V[1][1] - V[0][1], uz = V[1][2] - V[0][2], vx = V[2][0] - V[0][0], vy = V[2][1] - V[0][1], vz = V[2][2] - V[0][2], N = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...N); if (l < 1e-6) continue;
      const id = V.map((e) => [...K.values()].indexOf(e)).sort((p, q) => p - q).join(); if (T0.has(id)) continue; T0.set(id, 1);
      for (let k = 0; k < 3; k++) { O.position.push(V[k][0], V[k][1], V[k][2]); O.normal.push(N[0] / l, N[1] / l, N[2] / l); for (let c = 0; c < w; c++) O.color.push((C.array[j[0] * w + c] + C.array[j[1] * w + c] + C.array[j[2] * w + c]) / 3); } }
    if (O.position.length < 18) { const q = [0, 0, 0]; for (const k in O) O[k].length = 0;   // (blades of grass fall into nothing: every third of them, broader)
      for (let t = 0; t + 2 < n; t += 9) { const j = [0, 1, 2].map((k) => I ? I.array[t + k] : t + k); for (let k = 0; k < 3; k++) q[k] = (P.array[j[0] * 3 + k] + P.array[j[1] * 3 + k] + P.array[j[2] * 3 + k]) / 3;
        for (const i of j) { O.position.push(q[0] + (P.array[i * 3] - q[0]) * 2.4, P.array[i * 3 + 1], q[2] + (P.array[i * 3 + 2] - q[2]) * 2.4); for (let k = 0; k < 3; k++) O.normal.push(b.attributes.normal.array[i * 3 + k]); for (let c = 0; c < w; c++) O.color.push(C.array[i * w + c]); } } }
    return O;
  }
  const mdG = new Map();   // (a small thing's shape -> the two in one; a coarse one that would save less than a third is left out: the shrubs keep their leaves)
  function joined(b, gx, gy) {
    let g = mdG.get(b); if (g) return g; const O = coarse(b, gx, gy), n0 = b.attributes.position.count, m = O.position.length / 3; g = API.ownRnd(() => new THREE.BufferGeometry());
    for (const k in b.attributes) { const a = b.attributes[k], w = a.itemSize, A = new a.array.constructor((n0 + m) * w); A.set(a.array); if (O[k]) A.set(O[k], n0 * w); g.setAttribute(k, new THREE.BufferAttribute(A, w, a.normalized)); }
    const full = b.index ? b.index.count : n0; if (b.index) g.setIndex([...b.index.array, ...O.position.slice(0, m).map((_, i) => n0 + i)]); g.userData.mdPart = [full, m < full * 0.7 ? m : 0, 0]; mdG.set(b, g); return g;
  }
  // VISOKA draws to the haze's end whatever it is (nothing is hidden by distance there), up to 1.9 million vertices where the road shows the whole valley (29. 12.). Before each picture, for each chunk of plants and stones:
  // is any of its boxes in the view (three.js asks only the ball round it), which of its shapes is large enough on the screen, how many of its things (the largest first) are more than a dot, and does its shadow fall into the view.
  // The view's part is set in the mesh's own onBeforeRender, the shadow map's before both (three.js draws the shadows between). NIZKA and SREDNJA keep their own ways.
  const DAL = { tree: 105, mini: 220, stone: 60, dot: 0.0011, shadow: 70, full: 60, cell: 192, most: 25, group: 110, waste: 1200 };
  function dalec(o) {
    mdB.clear(); mdG.clear();
    if (API.LOD.tier < 2) return null; const root = o.root, L = [], R = [], Q = [], seen = new Set(), F = new THREE.Frustum(), S = new THREE.Frustum(), M4 = new THREE.Matrix4(), d = new THREE.Vector3(), pl = []; let sun, kids = -1;
    const inside = (q, f) => { if (!f.intersectsBox(q.B)) return false; for (const b of q.b) if (f.intersectsBox(b)) return true; return false; };
    const past = (b, p) => { const n = p.normal; return n.x * (n.x > 0 ? b.max.x : b.min.x) + n.y * (n.y > 0 ? b.max.y : b.min.y) + n.z * (n.z > 0 ? b.max.z : b.min.z) + p.constant < -1; };
    function take(m) {   // one chunk
      if (seen.has(m)) return; seen.add(m); const vb = m.userData.vb, g = m.geometry; if (!m.isInstancedMesh || !vb || !vb.length || Object.values(g.attributes).some((a) => a.isInstancedBufferAttribute)) return;
      m.updateWorldMatrix(true, false); const tb = m.userData.tb, small = !m.castShadow; let part = tb && tb.userData.mdPart, size = null;
      if (small && !part) {   // stones, tufts, herbs and low shrubs: the largest first, the coarse shape
        const base = g.index ? g.index : g.attributes.position, key = g.attributes.position; let b = mdB.get(key); if (!b) { b = new THREE.BufferGeometry(); for (const k in g.attributes) b.setAttribute(k, g.attributes[k]); if (g.index) b.setIndex(g.index); mdB.set(key, b); }
        const j = joined(b, base.count > 250 ? 4 : 3, 3); for (const k in j.attributes) g.setAttribute(k, j.attributes[k]); if (j.index) g.setIndex(j.index); part = j.userData.mdPart;
        const n = m.count, A = m.instanceMatrix, a = A.array, c = m.instanceColor, h = (i) => Math.max(Math.hypot(a[i * 16], a[i * 16 + 2]), a[i * 16 + 5]), ord = Array.from({ length: n }, (_, i) => i).sort((p, q) => h(q) - h(p) || p - q), a0 = a.slice(), c0 = c && c.array.slice(); size = ord.map(h);
        ord.forEach((i, k) => { a.set(a0.subarray(i * 16, i * 16 + 16), k * 16); if (c) c.array.set(c0.subarray(i * 3, i * 3 + 3), k * 3); }); A.needsUpdate = true; if (c) c.needsUpdate = true;
      }
      if (!part) part = [g.index ? g.index.count : g.attributes.position.count, 0, 0];
      const q = { m, g, b: vb.map((b) => b.clone().applyMatrix4(m.matrixWorld)), part, size, n: m.count, stone: small, st: 0, len: part[0] }; q.B = q.b.reduce((t, b) => t.union(b), new THREE.Box3()); L.push(q);
      m.onBeforeRender = () => { g.setDrawRange(q.st, q.len); }; m.onAfterRender = () => { if (m.castShadow) g.setDrawRange(q.s0, q.s1); };
    }
    // a large still mesh (the ground's tiles, the ways, the stream, the houses): its triangles stay in their order, in runs of 200 with a box each; drawn from the first run in the view to the last (the same picture, only what is outside it left out)
    const NOP = THREE.Object3D.prototype.onBeforeRender;
    function still(m) {
      if (seen.has(m) || !m.isMesh || m.isInstancedMesh || m.isSkinnedMesh) return; seen.add(m); const g = m.geometry, P = g && g.attributes.position; if (!P || !P.array || P.isInterleavedBufferAttribute || g.isInstancedBufferGeometry || P.usage !== THREE.StaticDrawUsage || g.drawRange.count !== Infinity || g.drawRange.start || m.onBeforeRender !== NOP || !m.frustumCulled || Array.isArray(m.material)) return;
      const I = g.index, n = I ? I.count : P.count, W = 600; if (n < 900) return; m.updateWorldMatrix(true, false); const B = [], v = new THREE.Vector3();
      for (let t = 0; t < n; t += W) { const b = new THREE.Box3(); for (let i = t; i < Math.min(n, t + W); i++) b.expandByPoint(v.fromBufferAttribute(P, I ? I.array[i] : i).applyMatrix4(m.matrixWorld)); B.push(b.expandByScalar(0.6)); }
      const q = { m, g, b: B, n, W, ver: P.version, st: 0, len: Infinity, s0: 0, s1: Infinity }; R.push(q); m.onBeforeRender = () => { if (m.geometry === g) g.setDrawRange(q.st, q.len); }; m.onAfterRender = () => { if (m.castShadow) g.setDrawRange(q.s0, q.s1); };
    }
    const run = (q, see) => { const B = q.b; let i = 0, j = B.length - 1; while (i <= j && !see(B[i])) i++; if (i > j) return [0, 0]; while (!see(B[j])) j--; return [i * q.W, Math.min(q.n, (j + 1) * q.W) - i * q.W]; }, inF = (b) => F.intersectsBox(b), inS = (b) => { if (!S.intersectsBox(b)) return false; for (const p of pl) if (past(b, p)) return false; return true; };
    // a few things in each chunk are many draws for little: far away a cell's chunks of one shape are drawn as one, where few of them are out of the view: DAL.waste vertices for each draw saved (near by each has its own shape), and so are its shadows
    function groups() {
      const M = new Map(), id = new Map(); for (const q of L) { if (q.gr || q.solo) continue; const m = q.m, s = q.g.attributes.position; if (!id.has(s)) id.set(s, id.size);   // (an attribute has no uuid of its own: its number keeps the kinds apart)
        const k = [Math.floor(m.position.x / DAL.cell), Math.floor(m.position.z / DAL.cell), id.get(s), m.material.id, !!m.instanceColor, m.renderOrder, m.castShadow].join(); let e = M.get(k); if (!e) M.set(k, e = []); e.push(q); }
      const v = new THREE.Vector3();
      for (const e of M.values()) { const N = e.reduce((t, q) => t + q.n, 0); if (e.length < 2 || N / e.length > DAL.most && !e[0].m.castShadow) { for (const q of e) q.solo = 1; continue; } const a = e[0].m, G = a.geometry, c = !!a.instanceColor, all = [];
        for (const q of e) for (let i = 0; i < q.n; i++) { const A = q.m.instanceMatrix.array; all.push([q, i, Math.max(Math.hypot(A[i * 16], A[i * 16 + 2]), A[i * 16 + 5])]); } if (e[0].size) all.sort((p, q) => q[2] - p[2]);
        const g = API.ownRnd(() => new THREE.BufferGeometry()); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); if (G.index) g.setIndex(G.index); const im = API.ownRnd(() => new THREE.InstancedMesh(g, a.material, N)), A = im.instanceMatrix.array, B = new THREE.Box3(); if (c) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
        all.forEach(([q, i], k) => { const m = q.m; A.set(m.instanceMatrix.array.subarray(i * 16, i * 16 + 16), k * 16); v.subVectors(m.position, a.position); A[k * 16 + 12] += v.x; A[k * 16 + 13] += v.y; A[k * 16 + 14] += v.z; if (c) im.instanceColor.array.set(m.instanceColor.array.subarray(i * 3, i * 3 + 3), k * 3); });
        for (const q of e) B.union(q.B); g.boundingSphere = B.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.center.sub(a.position); im.position.copy(a.position); im.updateMatrix(); im.matrixAutoUpdate = false; im.castShadow = false; im.receiveShadow = a.receiveShadow; im.renderOrder = a.renderOrder; im.customDepthMaterial = a.customDepthMaterial; im.name = 'medeu dalec'; seen.add(im); h.add(im); im.updateWorldMatrix(true, false);
        const r = { m: im, g, e, n: N, size: e[0].size && all.map((q) => q[2]), part: e[0].part, stone: e[0].stone, thin: N / e.length <= DAL.most || !!e[0].part[2], st: 0, len: 0, s0: 0, s1: 0 }; im.onBeforeRender = () => g.setDrawRange(r.st, r.len); im.onAfterRender = () => { if (im.castShadow) g.setDrawRange(r.s0, r.s1); }; Q.push(r); for (const q of e) q.gr = r; }
    }
    const shade = (q, on, r) => { const [n0, n1, n2] = q.part, t = n2 && r > DAL.shadow, f = n1 && !t && r > DAL.full; q.s0 = !on ? 0 : t ? n0 + n1 : f ? n0 : 0; q.s1 = !on ? 0 : t ? n2 : f ? n1 : n0; q.g.setDrawRange(q.s0, q.s1); };
    // which shape of a chunk (or a cell of them) at r metres, and how many of its things
    const pick = (q, r) => { const D = DAL, [n0, n1, n2] = q.part, lod = q.stone ? (n1 && r > D.stone ? 1 : 0) : n2 && n0 < 200 && r > D.mini ? 2 : n1 && r > D.tree ? 1 : 0; q.st = lod === 2 ? n0 + n1 : lod ? n0 : 0; q.len = lod === 2 ? n2 : lod ? n1 : n0; if (!q.size) return 1;
      const s = r * D.dot; let a = 0, b = q.n; if (q.size[b - 1] >= s) a = b; else while (a < b) { const c = (a + b) >> 1; if (q.size[c] >= s) a = c + 1; else b = c; } q.m.count = a; return a; };
    const h = new THREE.Object3D(); h.name = 'medeu dalec'; h.isLOD = true; h.levels = []; h.autoUpdate = true; h.matrixAutoUpdate = false; h.userData.vse = () => { for (const q of L) q.m.count = q.n; for (const q of Q) q.m.count = q.n; };   // (vse: every thing counted again, for the tests: how many are drawn follows the camera)
    h.update = (cam) => {   // (three.js asks it before what comes after it in the root: it is the root's first)
      if (kids !== root.children.length) { kids = root.children.length; root.traverse((m) => { if (m.isInstancedMesh) take(m); else still(m); }); groups(); kids = root.children.length; }
      if (!sun) { let s = root; while (s.parent) s = s.parent; s.traverse((q) => { if (!sun && q.isDirectionalLight && q.castShadow) sun = q; }); }
      const e = cam.matrixWorld.elements, x = e[12], y = e[13], z = e[14], D = DAL; F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); pl.length = 0; let sh = false;
      if (sun && sun.castShadow) { sh = true; sun.shadow.updateMatrices(sun); S.copy(sun.shadow.getFrustum()); d.subVectors(sun.target.position, sun.position); for (const p of F.planes) if (p.normal.dot(d) <= 0) pl.push(p); }
      for (const q of R) { const m = q.m; if (m.geometry !== q.g || q.g.attributes.position.version !== q.ver) { q.st = q.s0 = 0; q.len = q.s1 = Infinity; q.g.setDrawRange(0, Infinity); m.layers.mask = 1; continue; }
        [q.st, q.len] = run(q, inF); if (m.castShadow) { [q.s0, q.s1] = sh ? run(q, inS) : [0, 0]; q.g.setDrawRange(q.s0, q.s1); } m.layers.mask = q.len || (m.castShadow && q.s1) ? 1 : 0; }
      for (const q of L) { const m = q.m; q.vis = inside(q, F); let r = Infinity; if (q.vis || m.castShadow) for (const b of q.b) { const dx = Math.max(b.min.x - x, 0, x - b.max.x), dy = Math.max(b.min.y - y, 0, y - b.max.y), dz = Math.max(b.min.z - z, 0, z - b.max.z); r = Math.min(r, dx * dx + dy * dy + dz * dz); } q.r = Math.sqrt(r); }
      for (const q of L) q.on = q.m.castShadow && sh && S.intersectsBox(q.B) && q.b.some(inS);
      for (const q of Q) { let n = 0, r = Infinity, k = 0, rs = Infinity, a = 0, b = 0; for (const c of q.e) { if (c.vis) { n++; a += c.n; r = Math.min(r, c.r); } if (c.on) { k++; b += c.n; rs = Math.min(rs, c.r); } } q.on = q.thin && n > 1 && r > D.group && (q.n - a) * q.part[q.part[1] ? 1 : 0] < D.waste * (n - 1); const see = q.on && pick(q, r) > 0; if (!see) q.len = 0;
        const m = q.m; m.castShadow = q.e[0].m.castShadow; q.sh = k > 1 && rs > D.shadow && (q.n - b) * (q.part[2] || q.part[0]) < D.waste * (k - 1); if (m.castShadow) { shade(q, q.sh, rs); m.layers.mask = see || q.sh ? 1 : 0; } else m.layers.mask = see ? 1 : 0; }
      for (const q of L) { const m = q.m; let see = q.vis && !(q.gr && q.gr.on); if (see) see = pick(q, q.r) > 0; if (!see) q.len = 0;
        if (m.castShadow) { const on = q.on && !(q.gr && q.gr.sh); shade(q, on, q.r); m.layers.mask = see || on ? 1 : 0; } else m.layers.mask = see ? 1 : 0; }
    };
    root.add(h); root.children.unshift(root.children.pop()); return h;
  }
  const mdB = new Map();
  LK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    const q = tree0(x, z, c, sp, hgt, wid, col, r2, r3, r4, own); if (!q) return q;
    const [k, h, w, t] = q, V = API.VR, j = r2 - 0.5;
    if (k === 0) { const e = API.vrNear(x, z), hs = h * 1.12, ws = hs * (0.31 + r2 * 0.07); return [own + 1, hs, e.i >= 0 ? Math.min(ws, Math.max(1.2, (e.dd - 0.6) / 0.53)) : ws, [0.87 + r4 * 0.2, 0.91 + r4 * 0.13 + r2 * 0.03, 0.9 + r4 * 0.07]]; }
    if (k === own) return h >= 4 && V.n3(x + 37, z - 11) + j * 0.5 > 0.5 ? [own + 2, h * 1.08, Math.min(w, h * 0.7), t] : [own + 3, h, w, t];
    if (k !== 1 && k !== 2) return q;
    if (c !== 1 && V.n2(x, z) + j * 0.3 < 0.42) return null;   // (in groups, the meadow open between them)
    if (k === 2) return [own + 5, 0.4 + r4 * 0.45, Math.min(w, 1.5 + r2 * 1.7), [0.92 + r3 * 0.14, 0.94 + r4 * 0.1, 0.94]];
    const hs = 0.7 + 1.5 * r4 * r4 + 0.3 * r2; return [own + 4, hs, Math.min(w, hs * (1.3 + r2 * 0.6)), [0.86 + r3 * 0.24, 0.9 + r4 * 0.16, 0.86 + r2 * 0.14]];
  };
  function listTex() {   // the leaves (256 px = 8 m of the crown): tufts over one another, the later the farther out; r their light (dark gaps between), g how far out they reach (the crown's ragged rim), b each tuft's own hue
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), im = q.createImageData(S, S), D = im.data, H = new Float32Array(S * S), L = new Float32Array(S * S), C = new Float32Array(S * S), R = API.rng(5107), N = 390;
    for (let j = 0; j < N; j++) { const cx = R() * S, cy = R() * S, h0 = 0.1 + 0.76 * j / N, big = 4 + R() * 6, own = 0.72 + R() * 0.5, hue = R(), n = 4 + Math.floor(R() * 4);
      for (let k = 0; k < n; k++) { const a0 = R() * 6.283, d = big * Math.sqrt(R()), lx = Math.round(cx + Math.cos(a0) * d), ly = Math.round(cy + Math.sin(a0) * d), la = a0 + (R() - 0.5) * 2, rl = 5 + R() * 4.5, rw = rl * (0.5 + R() * 0.2), hh = h0 + R() * 0.14, ca = Math.cos(la), sa = Math.sin(la), br = own * (0.78 + R() * 0.44), e = Math.ceil(rl);
        for (let v = -e; v <= e; v++) for (let u = -e; u <= e; u++) { const p = (u * ca + v * sa) / rl, w = (v * ca - u * sa) / rw, m = p * p + w * w; if (m >= 1) continue;
          const i = ((ly + v) & 255) * S + ((lx + u) & 255); if (hh > H[i]) { H[i] = hh; L[i] = br * (1.1 - 0.4 * m) * (1 + 0.16 * w) * (1 - 0.18 * (ly + v - cy) / big); C[i] = hue; } } } }
    for (let i = 0; i < S * S; i++) { const h = H[i]; D[i * 4] = 255 * clamp(h ? (0.2 + 0.72 * h) * L[i] : 0.03, 0, 1); D[i * 4 + 1] = 255 * clamp(h, 0, 1); D[i * 4 + 2] = 255 * C[i]; D[i * 4 + 3] = 255; }
    q.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const LIST_V = '#include <project_vertex>\nfloat mdQ = aMd.y * 6.2831853; vec2 mdO = transformed.xz; vMdN = objectNormal; vec3 mdE = aMd.yzw;\n#ifdef USE_INSTANCING\nmat3 mdI = mat3( instanceMatrix ); vec3 mdS = vec3( dot( mdI[ 0 ], mdI[ 0 ] ), dot( mdI[ 1 ], mdI[ 1 ] ), dot( mdI[ 2 ], mdI[ 2 ] ) ); vMdN = mdI * ( objectNormal / mdS ); mdE = mdI * ( mdE / mdS ); mdO = ( mdI * transformed ).xz;\n#endif\n' +
    'vMdN = normalize( vMdN ); vMdA = vec4( aMd.x, dot( normalize( normalMatrix * mdE + vec3( 1e-6 ) ), normalize( - mvPosition.xyz ) ), cos( mdQ ) * mdO.x - sin( mdQ ) * mdO.y, sin( mdQ ) * mdO.x + cos( mdQ ) * mdO.y );';
  const LIST = ['#include <color_fragment>',   // (one look-up along the face's main direction, outside any branch: the tufts keep their contrast, and it is cheap)
    'vec3 mdW = abs( vMdN ), mdP = vOuW * 0.125, mdT = texture2D( mdLst, mdW.y > max( mdW.x, mdW.z ) ? mdP.xz : mdW.x > mdW.z ? mdP.zy : mdP.xy, - 0.6 ).rgb;',
    'if ( vMdA.x > 1.5 ) {   // a whorl: nine boughs, dark between them and by the stem, light at their tips',
    '  float mdR = vMdA.x - 2.0, mdB = abs( fract( atan( vMdA.w, vMdA.z ) * 1.4323945 ) - 0.5 ) * 2.0; mdB *= mdB;',
    '  if ( mdR > 1.02 - 0.3 * mdB - 0.28 * ( 1.0 - mdT.g ) ) discard;',
    '  diffuseColor.rgb *= ( 0.75 + 0.4 * smoothstep( 0.35, 0.95, mdR ) ) * ( 1.14 - 0.5 * mdB ) * ( 0.62 + 0.55 * mdT.r );',
    '} else if ( vMdA.x > 0.5 ) {   // a clump of leaves: ragged towards its own rim, its tufts light, the gaps between them dark',
    '  if ( mdT.g < ( 0.76 - vMdA.y ) * 1.05 ) discard;',
    '  diffuseColor.rgb *= ( 0.2 + 1.75 * mdT.r ) * mix( vec3( 0.93, 1.0, 1.05 ), vec3( 1.12, 1.03, 0.85 ), mdT.b );', '}'].join('\n');
  function listje({ root, out }) {   // the trees' material of this world gets the leaves (a geometry without aMd stays as it is: the missing attribute reads 0)
    let m = null; root.traverse((q) => { if (!m && q.isInstancedMesh && q.geometry.attributes.aMd) m = q.material; }); if (!m) return null;
    const t = listTex(), had = m.onBeforeCompile; (out.ownTex = out.ownTex || []).push(t);
    m.onBeforeCompile = function (sh, r) { had.call(this, sh, r); sh.uniforms.mdLst = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMd; varying vec4 vMdA; varying vec3 vMdN;').replace('#include <project_vertex>', LIST_V);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mdLst; varying vec4 vMdA; varying vec3 vMdN;').replace('#include <color_fragment>', LIST).replace(AMB, AMB.replace('diffuseColor.rgb', 'diffuseColor.rgb * vec3( 1.12, 1.05, 0.92 )')); };
    m.customProgramCacheKey = () => 'medeuList'; m.needsUpdate = true; farther(root); return m;
  }

  // What grows behind the barrier (25. 12.), in patches: low herbs with grass round them in the ground's own colour (some straw, some dark green) and groups of low shrubs. No map has
  // single plants: ours, by the land cover (none on built-up ground, water and mapped ways), all past the barrier line with their whole reach, the shrubs past the signs too.
  // The herb: a flat cushion of leaves, blades leaning out of it (each shows its upper face), lit as the ground is. Low: the bush of three clumps
  function herbGeo() { const R = API.rng(5112), b = crown(new MB(), [[0.26, 0, 1, 0.34]], 0.8, [0.6, 0.6, 0.6], 0.66, 1.06, 0.55, R, -0.1), N = b.N, C0 = [0.44, 0.44, 0.42], C1 = [0.7, 0.69, 0.62];
    for (let i = 0; i < 13; i++) { const a = (i + R() * 0.7) / 13 * TA, q = 0.06 + 0.2 * R(), l = 0.24 + 0.3 * R(), h = 0.45 + 0.55 * R(), w = 0.06 + 0.035 * R(), c = Math.cos(a), s = Math.sin(a), u = tn(C1, 0.86 + 0.28 * R());
      b.t(b.v(c * q - s * w, 0, s * q + c * w, c, 0.4, s, C0), b.v(c * q + s * w, 0, s * q - c * w, c, 0.4, s, C0), b.v(c * (q + l), h, s * (q + l), c, 0.4, s, u), [c * (q + l), 0, s * (q + l)]); }
    for (let i = 0; i < N.length; i += 3) { const x = N[i] * 0.4, y = N[i + 1] * 0.4 + 0.75, z = N[i + 2] * 0.4, l = Math.hypot(x, y, z); N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l; }
    return b.fit(0.5).geometry(); }
  const lowGeo = () => crown(new MB(), [[0.42, 0.2, 3, 0.3]], 1.2, [0.29, 0.335, 0.195], 0.5, 1.15, 0.5, API.rng(5113), -0.35).fit(0.55).geometry();
  function pokrov(o, ex) {
    if (!o.tMatT) return null; const H = rpHash, V = API.VR, n = [0, 0], herb = new API.IChunks(herbGeo(), o.tMatT, 128), bush = new API.IChunks(lowGeo(), o.tMatT, 128), Q = [0, 0, 0];
    for (let s = T.startS - 50, j = 0; s < T.finishS + 60; s += 1.25, j++) for (const sd of [-1, 1]) for (let t = 0; t < 3; t++) {
      const q = j * 6 + t * 2 + (sd > 0 ? 1 : 0), a = H(q, 71), b = H(q, 72), k = H(q, 73) > (H((j >> 3) * 2 + (sd > 0 ? 1 : 0), 70) > 0.5 ? 0.66 : 0.94) ? 1 : 0, h = k ? 0.55 + 0.8 * a : 0.32 + 0.45 * H(q, 74), w = h * (k ? 1.3 + 0.7 * H(q, 75) : 1.7 + 1.2 * H(q, 75)), r = w * (k ? 0.55 : 0.5), [x, z] = byBar(s + a * 1.25, sd, (k ? 2.3 : 0.35) + r + Math.pow(b, 1.6) * 14);
      if (V.n4(x, z) * 0.55 + V.n6(x, z) * 0.45 + (H(q, 76) - 0.5) * 0.4 < 0.5 || past(x, z) < r + 0.3 || onLane(x, z, r + 0.4) || ex(x, z) || o.inLake(x, z)) continue;
      const lc = API.vrLC(x, z), bare = lc === 4 || lc === 7; if (lc === 3 || lc === 5 || lc === 6 || API.caSlope(x, z) > 0.95 || (bare && a > (k ? 0.4 : 0.62))) continue;
      const f = V.n2(x, z) * 0.6 + H(q, 77) * 0.4, g = 1.24 + 0.34 * H(q, 78), G = API.plGCol(x, z); for (let i = 0; i < 3; i++) Q[i] = G[i];
      if (bare) to(Q, GC.grass, 0.65); if (f < 0.34) to(Q, GC.straw, 0.22); else if (f > 0.56) to(Q, [0.24, 0.32, 0.15], 0.7);
      (k ? bush : herb).add(x, caGround(x, z) - 0.06, z, b * TAU, w, h, k ? [0.86 + 0.3 * b, 0.9 + 0.2 * H(q, 79), 0.86 + 0.2 * a] : tn(Q, g)); n[k]++;
    }
    herb.addTo(o.root, false); bush.addTo(o.root, false); return n;
  }

  // The two small ponds in the valley (def.lakes): not a deep mountain lake's one blue. Shallow, with the stream's silt: grey-green, its bed shows at the shore, darker patches and the sky
  // lie on it in drifts (a guess at the tones: the map gives only the shores). The shared builder's points get the colours, the water picture
  // (a strong blue) gives only its ripples.
  function ribnik(o) {
    const L = o.P.lakes, V = API.VR; let n = 0; if (!L.length) return n;
    for (const m of o.root.children) { const g = m.geometry, c = m.material && m.material.isMeshPhongMaterial && m.material.map === o.out.dyn.water && g && g.attributes.color; if (!c || c.normalized) continue;
      const p = g.attributes.position, b = L.find((k) => Math.abs(p.getY(0) - k.h) < 0.01 && p.getX(0) > k.x0 - 20 && p.getX(0) < k.x1 + 20 && p.getZ(0) > k.z0 - 20 && p.getZ(0) < k.z1 + 20); if (!b) continue;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = API.vrWater(x, z).e, d = ss(0, 9, e + (V.n6(x, z) - 0.5) * 6), w = ss(0.42, 0.72, V.n4(x * 0.7 + z * 0.5, z * 1.6)) * 0.4;
        c.setXYZ(i, ...[[0.2, 0.075, 0.24], [0.19, 0.135, 0.3], [0.13, 0.125, 0.31]].map(([q, r, t]) => { const u = q + (r - q) * d; return u + (t - u) * w; })); n++; }
      c.needsUpdate = true; if (m.material.userData.medeu) continue; m.material.userData.medeu = 1;
      m.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'float mdV = mapTexelToLinear( texture2D( map, vUv ) ).g; diffuseColor.rgb *= 0.72 + mdV * 1.15;'); }; m.material.customProgramCacheKey = () => 'medeuRibnik'; m.material.needsUpdate = true; }
    return n;
  }

  // The stones, the concrete and the plaster from close by (27. 12.): the scenery's one material (vertex colours only) has a grain within about 100 m of the camera (it hangs some 60 m behind the car). What it is on is told by
  // its colour: the pink cast of the stones gets the granite's picture, the plain greys (walls, dam, houses' plaster) runs of water, blotches and grit; everything more colourful stays.
  const SCEN_GLSL = ['#include <color_fragment>', '#if defined( USE_COLOR ) && ' + MD_OD, '{ float mdX = max( vColor.r, max( vColor.g, vColor.b ) ), mdS = ( mdX - min( vColor.r, min( vColor.g, vColor.b ) ) ) / max( mdX, 1e-3 );',
    'float mdF = 1.0 - smoothstep( 80.0, 125.0, distance( vOuW, ouCam ) ); mdF *= ( 1.0 - smoothstep( 0.24, 0.3, mdS ) ) * step( vColor.b, vColor.r + 0.03 ) * smoothstep( 0.2, 0.34, mdX ); vec3 mdDx = dFdx( vOuW ), mdDy = dFdy( vOuW );', 'if ( mdF > 0.01 ) {',
    'vec3 mdM = abs( cross( mdDx, mdDy ) ); bool mdUp = mdM.y > max( mdM.x, mdM.z ) * 1.2, mdSi = mdM.x > mdM.z; vec2 mdU = mdUp ? vOuW.xz : mdSi ? vOuW.zy : vOuW.xy, mdUx = mdUp ? mdDx.xz : mdSi ? mdDx.zy : mdDx.xy, mdUy = mdUp ? mdDy.xz : mdSi ? mdDy.zy : mdDy.xy; float mdUl = MD_LV( mdUx, mdUy );',
    'if ( mdS > 0.115 ) { vec3 mdT = MD_TL( mdGra, mdU * 0.17, mdUl - 2.556, -0.5 ).rgb, mdT2 = MD_TL( mdGra, mdU * 0.83, mdUl - 0.269, -0.5 ).rgb; diffuseColor.rgb *= mix( vec3( 1.0 ), mdT * mdT * 1.62, mdF * 0.72 ) * mix( vec3( 1.0 ), mdT2 * mdT2 * 1.62, mdF * 0.6 );',   // (twice: the big boulders' veins and, five times finer, the grain a stone of half a metre shows too)
    '  float mdLu = dot( diffuseColor.rgb, vec3( 0.333 ) ); diffuseColor.rgb = mix( mix( diffuseColor.rgb, mdLu * vec3( 1.01, 1.0, 0.98 ), 0.8 * mdF ), mdLu / ( 0.75 + 0.75 * mdLu ) * vec3( 1.02, 0.99, 0.95 ), mdDez * mdF ); }',   // (wet: grey, as the crags)
    'else { vec4 mdT = MD_TL( mdTla, mdU * 0.23, mdUl - 2.12, -0.5 ); vec2 mdRs = mdUp ? vec2( 0.09 ) : vec2( 0.31, 0.02 ); mdUx *= mdRs; mdUy *= mdRs; float mdR = MD_TL( mdTla, mdU * mdRs, MD_LV( mdUx, mdUy ), 0.0 ).b - 0.5; diffuseColor.rgb *= 1.0 + mdF * ( ( mdT.g - 0.5 ) * 0.3 + ( mdT.b - 0.5 ) * 0.22 + min( mdR, 0.1 ) * vec3( 0.55, 0.6, 0.68 ) ); }',
    '} }', '#endif'].join('\n');
  function scenMat(m, out) {
    const had = m.onBeforeCompile, key = m.customProgramCacheKey; m.onBeforeCompile = function (sh, r) { had.call(this, sh, r); sh.uniforms.mdGra = { value: out.medeuGranit }; sh.uniforms.mdTla = { value: out.medeuTla }; sh.uniforms.mdDez = out.medeuDez;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + MD_TL + 'uniform sampler2D mdTla, mdGra; uniform float mdDez;').replace('#include <color_fragment>', SCEN_GLSL); };
    m.customProgramCacheKey = function () { return key.call(this) + '|medeuBliz2'; }; m.extensions = Object.assign({}, m.extensions, { derivatives: true }); m.needsUpdate = true;
  }

  // The strewn stones and the boulders of the slopes (28. 12., instanced; the shared pasture's, found by their unit stone's grey, a little warm all over): their own copy of that material with the granite's
  // grain, and grey in the rain as the crags. The pasture's cushions of plants, which share the material, keep it as it is.
  const KAMEN = ['#include <color_fragment>', '{', '#if ' + MD_OD, 'float mdF = 1.0 - smoothstep( 80.0, 125.0, distance( vOuW, ouCam ) ); vec3 mdDx = dFdx( vOuW ), mdDy = dFdy( vOuW ); if ( mdF > 0.01 ) {',
    'vec3 mdM = abs( cross( mdDx, mdDy ) ); bool mdUp = mdM.y > max( mdM.x, mdM.z ) * 1.2, mdSi = mdM.x > mdM.z; vec2 mdU = mdUp ? vOuW.xz : mdSi ? vOuW.zy : vOuW.xy, mdUx = mdUp ? mdDx.xz : mdSi ? mdDx.zy : mdDx.xy, mdUy = mdUp ? mdDy.xz : mdSi ? mdDy.zy : mdDy.xy; float mdUl = MD_LV( mdUx, mdUy );',
    'vec3 mdT = MD_TL( mdGra, mdU * 0.71, mdUl - 0.494, -0.5 ).rgb; diffuseColor.rgb *= mix( vec3( 1.0 ), mdT * mdT * 1.62, mdF * 0.85 ); }', '#endif',
    'float mdLu = dot( diffuseColor.rgb, vec3( 0.333 ) ); diffuseColor.rgb = mix( mix( diffuseColor.rgb, mdLu * vec3( 1.01, 1.0, 0.98 ), 0.8 ), mdLu / ( 0.75 + 0.75 * mdLu ) * vec3( 1.02, 0.99, 0.95 ), mdDez ); }'].join('\n');
  function kamni({ root, out }) {
    const M = new Map(); let n = 0;
    root.traverse((q) => { const m = q.material; if (!q.isInstancedMesh || !m || m.map || !m.vertexColors || !/ouCut$/.test(m.customProgramCacheKey() + '')) return;
      const a = q.geometry.attributes.color, C = a.array, w = a.itemSize; for (let i = 0; i < C.length; i += w) if (C[i] - C[i + 1] < 0.01 || C[i + 1] < C[i + 2] || C[i] - C[i + 2] > 0.075) return;
      let c = M.get(m); if (!c) { c = new THREE.MeshLambertMaterial({ vertexColors: true }); const had = m.onBeforeCompile, key = m.customProgramCacheKey; c.side = m.side;
        c.onBeforeCompile = function (sh, r) { had.call(this, sh, r); sh.uniforms.mdGra = { value: out.medeuGranit }; sh.uniforms.mdDez = out.medeuDez; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + MD_TL + 'uniform sampler2D mdGra; uniform float mdDez;').replace('#include <color_fragment>', KAMEN); };
        c.customProgramCacheKey = function () { return key.call(this) + '|medeuKamen'; }; c.extensions = { derivatives: true }; M.set(m, c); }
      q.material = c; n++; });
    return n;
  }

  const baseX = LK.extra;
  const onLane = (x, z, m) => ESCAPE.some((q) => dLine(q[1], x, z) < q[0] / 2 + m) || !!(LK.medeuOnWay && LK.medeuOnWay(x, z, m));
  LK.medeuOnLane = () => true;   // (out here, not in the hook below: asked by js/world-chase-bt35.js, whose loose roadside patches stay off this road; kept free of the built world)
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; if (!T) return r; o.out.medeuDez = { value: 0 }; const gr = o.out.medeuGranit = graTex(); (o.out.ownTex = o.out.ownTex || []).push(gr); o.tMatT = listje(o); o.out.medeuResnica = lay(o); o.out.medeuResnica.pokrov = pokrov(o, o.excluded);
    o.out.medeuResnica.tla = tla(o); if (o.matV) scenMat(o.matV, o.out); o.out.medeuResnica.kamni = kamni(o); o.out.medeuResnica.ribnik = ribnik(o); dalec(o); o.excluded = () => true; return r; };   // (the shared roadside patches and tufts, js/world-chase-bt20.js, -bt35.js, -bt80.js, stay off this road: its verges are drawn below, »Medeu, resnični kraj« 25. 12.)

  function lay({ scen, root, out, P, excl, CR, tMatT }) {
    const st = { lamps: 0, low: 0, walls: 0, byroad: 0, rails: 0, fence: 0, fountain: 0, square: 0, escape: 0, trees: 0, faces: 0, ribs: 0, stones: 0, granite: 0, verts: 0 }, count = () => { let v = 0; for (const g of scen.map.values()) v += g.P.length / 3; return v; }, v0 = count();
    const PF = out.propFloor, others = (excl || []).filter((e) => !e.mr), G = (x, z) => scen.get(x, z), pads = (P && P.pads) || [];
    const taken = (x, z, m) => others.some((e) => Math.hypot(x - e.x, z - e.z) < e.r + m), inPad = (x, z) => pads.some((p) => Math.hypot(x - p.x, z - p.z) < p.r - 0.5);

    // a wall on the ground along points [x, z]: its two faces and its top; a piece whose end is within the road's room or in something else's place left out
    const wall = (Q, h, th, col, top) => { let n = 0; for (let j = 0; j + 1 < Q.length; j++) { const [ax, az] = Q[j], [bx, bz] = Q[j + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.2 || L > 7) continue;
      if (past(ax, az) < OUT - 0.1 || past(bx, bz) < OUT - 0.1 || taken((ax + bx) / 2, (az + bz) / 2, 0.2)) continue;
      const nx = -(bz - az) / L * th / 2, nz = (bx - ax) / L * th / 2, ga = caGround(ax, az), gb = caGround(bx, bz), g = G((ax + bx) / 2, (az + bz) / 2), mid = [(ax + bx) / 2, (ga + gb) / 2, (az + bz) / 2], tone = 0.9 + 0.16 * rpHash(j, 611), c1 = col.map((v) => v * tone), c2 = top.map((v) => v * tone);   // (cast in lengths, each its own shade)
      const V = (x, y, z, s) => [x + nx * s, y, z + nz * s], a0 = ga - 0.8, b0 = gb - 0.8, a1 = ga + h, b1 = gb + h;
      for (const s of [-1, 1]) g.quadO(V(ax, a0, az, s), V(bx, b0, bz, s), V(bx, b1, bz, s), V(ax, a1, az, s), c1, mid);
      g.quadO(V(ax, a1, az, -1), V(bx, b1, bz, -1), V(bx, b1, bz, 1), V(ax, a1, az, 1), c2, mid);
      for (const [x, z, y0, y1] of [[ax, az, a0, a1], [bx, bz, b0, b1]]) g.quadO(V(x, y0, z, -1), V(x, y0, z, 1), V(x, y1, z, 1), V(x, y1, z, -1), c1, mid);
      n += L; } return n; };

    for (const q of LAMP) { const y = caGround(q.x, q.z), i = clamp(Math.round(q.s / T.ds), 0, T.N - 1), d = T.hy[i] - y; if (Math.abs(d) > 4 || taken(q.x, q.z, 0.3)) { st.low++; continue; }   // (none on a bank far below or above the road)
      World.cesta.svetilka(G(q.x, q.z), q.x, y, q.z, Math.atan2(-q.sd * T.nz[i], -q.sd * T.nx[i]), 8.2 + Math.max(0, d)); CR.avoid(q.x, q.z, 0.7); st.lamps++; }

    for (const [a, b, sd, h, th] of BYROAD) { const Q = []; for (let s = a; s <= b; s += 4) { const p = byBar(T.startS + s, sd, 2.1); Q.push([p[0], p[1]]); } st.byroad += wall(Q, h, th, CONC, CONC_T); }
    for (const [h, Q] of WALLS) st.walls += wall(walk(Q, 3), h, 0.4, CONC, CONC_T);

    // the guard rails: a post every 4 m and the beam between them (two bands, as the wave of a real one); the mapped rail runs between this road and the
    // old one, and the game's wider verge pushes it out onto the old road: no post on a way's surface
    const onWay = LK.medeuOnWay || (() => false);
    const [N0, N1] = RAIL_NEAR, nearRail = (s, sd) => (sd < 0 && s >= N0[0] && s <= N1[0] ? N0[1] + (N1[1] - N0[1]) * (s - N0[0]) / (N1[0] - N0[0]) : 0);
    for (const [a, b, sd] of RAILS) { let A = null; for (let s = a; s <= b; s += 4) { const nr = nearRail(s, sd), p = nr ? at(T.startS + s, sd * nr) : byBar(T.startS + s, sd, 2.0), B = (nr || past(p[0], p[1]) >= OUT - 0.1) && !taken(p[0], p[1], 0.2) && !onWay(p[0], p[1], 0.3) ? [p[0], caGround(p[0], p[1]), p[1]] : null;
      if (B) { cyl(G(B[0], B[2]), B[0], B[1] - 0.3, B[2], 0.06, 1.0, 4, STEEL); if (A) { for (const y of [0.5, 0.66]) ouRod(G(B[0], B[2]), [A[0], A[1] + y, A[2]], [B[0], B[1] + y, B[2]], 0.075, STEEL, 4); st.rails += 4; } } A = B; } }

    // the fences: posts and three rails
    for (const F of FENCES) { let A = null; for (const [x, z] of walk(F, 3)) { const B = past(x, z) >= OUT && !taken(x, z, 0) ? [x, caGround(x, z), z] : null;
      if (B) { cyl(G(x, z), x, B[1] - 0.3, z, 0.045, 1.9, 4, STEEL); if (A) { for (const y of [0.25, 0.85, 1.5]) ouRod(G(x, z), [A[0], A[1] + y, A[2]], [x, B[1] + y, z], 0.03, STEEL, 3); st.fence += Math.hypot(x - A[0], z - A[2]); } } A = B; } }

    // the fountain: a round basin, its wall 0.5 m over the highest ground about it, the water still
    if (FOUNT) { const [fx, fz, R] = FOUNT, n = 20, g = G(fx, fz), P0 = (r, k, y) => [fx + Math.cos(k * TAU / n) * r, y, fz + Math.sin(k * TAU / n) * r]; let hi = caGround(fx, fz), lo = hi;
      for (let k = 0; k < n; k++) { const p = P0(R, k, 0), y = caGround(p[0], p[2]); hi = Math.max(hi, y); lo = Math.min(lo, y); } const y1 = hi + 0.5, yw = hi + 0.32, c = [fx, hi, fz];
      for (let k = 0; k < n; k++) { const mid = P0(R - 0.2, k + 0.5, y1 - 0.4); g.quadO(P0(R, k, lo - 0.4), P0(R, k + 1, lo - 0.4), P0(R, k + 1, y1), P0(R, k, y1), CONC, mid); g.quadO(P0(R - 0.4, k, yw), P0(R - 0.4, k + 1, yw), P0(R - 0.4, k + 1, y1), P0(R - 0.4, k, y1), CONC, mid);
        g.quadUp(P0(R - 0.4, k, y1), P0(R, k, y1), P0(R, k + 1, y1), P0(R - 0.4, k + 1, y1), [CONC_T, CONC_T, CONC_T, CONC_T]); g.triUp([fx, yw, fz], P0(R - 0.4, k, yw), P0(R - 0.4, k + 1, yw), [WATER, WATER, WATER]); }
      cyl(g, fx, hi - 0.2, fz, 0.55, 0.95, 10, CONC, CONC_T); CR.avoid(fx, fz, R + 0.5); st.fountain = 1; }

    // the escape lanes: a ribbon of asphalt six cells wide, over the verge at its own height and in under the road's edge (world-medeu-obcestje.js's
    // rule, without the culvert); its rows 0.5 m apart within the road's room (the verge's ditch has folds that narrow), 1.5 m past it
    const yAt = (x, z) => { const g = caGround(x, z), n = near(x, z); if (!n) return [g + 0.07, 0]; const a = Math.abs(n.lat), w = T.wAt ? T.wAt(n.i) : T.w, ry = at(n.s, 0)[2]; if (a > bar(n.i, n.sd) + 1.9) return [g + 0.07, 0];
      if (a <= w - 0.3) return [ry - 0.06, 1]; if (a <= w) return [ry + 0.02, 0]; const f = clamp(n.s / T.ds, 0, T.N - 1), i = Math.min(T.N - 2, Math.floor(f)), v = (d) => PF({ d, i, s: -1 }, true) * (1 - f + i) + PF({ d, i: i + 1, s: -1 }, true) * (f - i); if (!PF) return [g + 0.07, 0];
      let y = v(n.lat); for (const e of [0.5, 1]) y = Math.max(y, Math.min(v(n.sd * Math.max(w, a - e)), v(n.lat + n.sd * e))); return [Math.max(g, ry + y) + 0.07, 0]; };   // (the ditch filled under the lane)
    // (the lane meets the road at a sharp angle: its cells are cut along the asphalt's edge, whole ones left a saw's teeth of the verge between them and
    // lay over the edge line; lit by one normal to a row, as the other ways: each triangle's own showed as lighter and darker pieces)
    const edge = (v) => { const n = near(v[0], v[2]); return n ? Math.abs(n.lat) - (T.wAt ? T.wAt(n.i) : T.w) : 9; };
    const cut = (Q) => { const D = Q.map(edge), O = []; if (D.every((d) => d >= 0)) return Q; for (let k = 0; k < Q.length; k++) { const n = (k + 1) % Q.length, a = Q[k], b = Q[n]; if (D[k] >= 0) O.push(a);
      if ((D[k] >= 0) !== (D[n] >= 0)) { let lo = 0, hi = 1, x = 0, z = 0; for (let t = 0; t < 14; t++) { const f = (lo + hi) / 2; x = a[0] + (b[0] - a[0]) * f; z = a[2] + (b[2] - a[2]) * f; if ((edge([x, 0, z]) >= 0) === (D[k] >= 0)) lo = f; else hi = f; } O.push([x, at(near(x, z).s, 0)[2] + 0.01, z]); } } return O; };
    for (const [W, Q0] of ESCAPE) { const M = 6, Q = walk(Q0, 0.5).filter((p, j, A) => j % 3 === 0 || j === A.length - 1 || past(p[0], p[1]) < OUT + W), R = Q.map((p, j) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(Q.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = []; for (let m = 0; m <= M; m++) { const e = (m / M - 0.5) * W, x = p[0] - (b[1] - a[1]) / L * e, z = p[1] + (b[0] - a[0]) / L * e, y = yAt(x, z); r.push([x, y[0], z, y[1]]); } return r; }); if (LK.medeuDrape) LK.medeuDrape(R, 3); const NR = LK.medeuRowN ? LK.medeuRowN(R) : R.map(() => [0, 1, 0]);
      for (let j = 0; j + 1 < R.length; j++) for (let m = 0; m < M; m++) { const q = cut([R[j][m], R[j][m + 1], R[j + 1][m + 1], R[j + 1][m]]); if (q.length < 3) continue; const w = 0.95 + 0.08 * rpHash(j >> 4, 77), c = ASPH.map((v) => v * w); const g = G(R[j][m][0], R[j][m][2]), V = q.map((v) => v.slice(0, 3)), nv = (k) => { const v = q[k]; return R[j + 1].includes(v) ? NR[j + 1] : NR[j]; }; for (let k = 1; k + 1 < V.length; k++) g.triON(V[0], V[k], V[k + 1], nv(0), nv(k), nv(k + 1), [V[0][0], V[0][1] - 9, V[0][2]], c, c, c); st.escape++; } }

    // the rows' trees (their species is not mapped): as the valley's birch and wild apple
    { const RT = [birchGeo, appleGeo].map((f) => new API.IChunks(f().geometry(), tMatT, 160)); ROW.forEach(([x, z], k) => { if (taken(x, z, 0.3)) return; const q = k % 4 === 3 ? 1 : 0, h = (q ? 4.4 : 6.8) + 2.4 * rpHash(k, 51);
      RT[q].add(x, caGround(x, z) - 0.15, z, rpHash(k, 52) * TAU, h * (q ? 1.05 : 0.6), h, [0.88 + 0.24 * rpHash(k, 53), 0.94 + 0.14 * rpHash(k, 54), 0.9], true); CR.avoid(x, z, 0.8); st.trees++; }); for (const q of RT) q.addTo(root, true); }

    granite(root, out, taken, st);

    st.verts = count() - v0; for (const k in st) st[k] = Math.round(st[k]); return st;
  }
})();
