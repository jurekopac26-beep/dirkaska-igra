/* Medeu: the race day beside the road (World.ext.medeuDan, called once by LOOK.extra in js/world-medeu.js, after the landmarks).
   No car race has been held on this road; what stands here is how the road is closed for a day of racing (docs/proge/medeu-dan-dirke.md):
   the city's traffic police close the road below the rink (red-and-white plastic barriers across the lane, a white police car with a blue
   band and its light bar), the services wait just past the start (the ambulance lemon yellow, as Kazakhstan's ambulances are painted since
   2018; a red fire engine with a white band), red-and-white tape on stakes at the start and the finish and where people may stand, square
   straw bales round the outside of the two hairpins and stacked tyres at their exits, marshal posts (an orange vest, a yellow flag, a red
   extinguisher at the feet) about every 450 m, one-colour canopies and the timing hut at the start, a tow truck and a second ambulance
   past the finish in the gorge. No lettering, no emblems, no names; as few people as possible. Static scenery in the builder's chunks (no
   new material, no new draw call), all of it beyond the barrier line: nothing here collides, driving is not touched. Placed by the
   distance along the track (the start, the finish, the named places of js/tracks/medeu.js, T.corners), so it follows the road when it
   changes. Own random stream.
   Three options (docs/vprasanja.md, dd-medeu): A (recommended) as above, and a taped place for watching by the viewing shelters below the
   dam with a few people; B the least (the closure, tape at the start and the finish, the bales, the marshals, one canopy, one ambulance,
   nobody watching); C as A, and a few more people on the crest of the dam and after the second hairpin, their cars in a row by the road.
   Chosen: C (dd-medeu, 11. 12. 2026); ?dan=A|B|C shows one for the pictures, ?dan=0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, caGround, clamp, cone, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const DAN_ON = true, DAN_DEF = 'C';   // (the user's choice, dd-medeu 11. 12. 2026)
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return DAN_ON ? DAN_DEF : null;
  };

  World.ext.medeuDan = function ({ scen, excluded, out }) {
    const O = option(); if (!O || !T || !scen) return null;
    const M = O === 'B' ? 1 : O === 'C' ? 3 : 2, R = rng(5309), PI = Math.PI;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.px.length - 3) * T.ds, def = T.def || {};
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.12, 0.1], STRAW = [0.84, 0.74, 0.44], STRAW2 = [0.9, 0.82, 0.54], TYRE = [0.14, 0.14, 0.15], STAKE = [0.56, 0.44, 0.3];
    const ORANGE = [0.98, 0.46, 0.08], YELLOW = [0.97, 0.84, 0.12], LEMON = [0.96, 0.9, 0.22], JEANS = [0.22, 0.28, 0.4], SKIN = [0.86, 0.68, 0.54], POLE = [0.52, 0.52, 0.54], BLUE = [0.12, 0.34, 0.74];
    const TENTS = [[0.92, 0.92, 0.9], [0.16, 0.4, 0.72], [0.8, 0.16, 0.14]];   // canopies: one colour each, no print
    const SHIRTS = [[0.84, 0.16, 0.14], [0.2, 0.36, 0.66], [0.95, 0.95, 0.94], [0.3, 0.56, 0.36], [0.95, 0.78, 0.2], [0.55, 0.62, 0.7], [0.62, 0.42, 0.3]];
    const CARS = [[0.9, 0.9, 0.88], [0.7, 0.72, 0.74], [0.8, 0.76, 0.66], [0.4, 0.58, 0.76], [0.7, 0.18, 0.16]];   // (no black or very dark cars)
    const pick = (a) => a[Math.floor(R() * a.length)], lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const st = { option: O, tape: 0, bales: 0, tyres: 0, marshals: 0, canopies: 0, vehicles: 0, barriers: 0, people: 0 };
    // a named place of the track (metres after the start line, from js/tracks/medeu.js), as s from the road's first point
    const named = (head) => { const n = (def.names || []).find(q => String(q.n).indexOf(head) === 0); return n ? sStart + n.d : null; };
    const sView = named('Razgledi'), sDam = named('Jez'), sBridge = named('Most');

    // a point ex metres beyond the barrier line on side (+1 the right) at s: place, ground, the road's height, heading, outward unit vector
    const pt = (s, side, ex) => { s = clamp(s, 2, sMax); const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: caGround(x, z), hy: T.hy[i], rot: T.hd[i], tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, ex, s, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = caGround(x + r, z), b = caGround(x - r, z), c = caGround(x, z + r), d = caGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const lowY = (p, r) => Math.min(p.y, caGround(p.x + r, p.z), caGround(p.x - r, p.z), caGround(p.x, p.z + r), caGround(p.x, p.z - r));
    // its own leg the nearest (not the other leg of a hairpin), off the bridge, no landmark or furniture of the builder's, none of ours,
    // on ground near the road's height (not down the gorge, not up the cutting)
    const nearDD = (x, z) => { const n = vrNear(x, z); return n.i >= 0 ? n.dd : 99; };
    // every street, service road and drive beside the course ([OSM way, width in dm, x, z, ...]: the rows of kind 0 and 1 of WAYS in
    // js/world-medeu-obcestje.js, which draws them; the two lists to be kept the same): nothing of the race day stands on them
    const WAYS = [
      [192592873, 50, 43.6, 20.5, 53.8, 16.6, 110.6, -1.3], [1241972814, 60, 79.7, 53.4, 90.1, 64.9, 102, 80.9, 132.2, 127.6], [1241972814, 60, 247.5, 924.9, 267.2, 914.5, 325.1, 896.5],
      [1241972808, 50, 410.3, 1958.1, 439.8, 1984.2, 463.5, 1997.5, 494.5, 2010.9, 540.5, 2024.8], [536650842, 35, -196, -80.6, -181, -109.2, -181.5, -115.1, -182.5, -117.7],
      [1317807535, 35, -137.1, -80, -134.4, -75.2, -135.8, -70.8, -148.4, -62.6, -146.8, -56.9, -130.3, -52.8, -117.1, -60.9], [1466381109, 35, -186.6, -65.1, -178.4, -47.8, -180, -38.9],
      [771898161, 35, -117.1, -60.9, -109.2, -46.3, -95.1, -22.8, -82.5, -7.6, -48.9, 2.8, -26.9, 14.4, -8.5, 19.5], [1504085549, 35, -0.1, -0, 2.8, -7.6],
      [1207908169, 50, 55.2, 51.3, 61.9, 67.8, 63.4, 77.1, 61.5, 86.8, 46, 101.1, 28.8, 101.9, 22, 110.2, 17.5, 117.1, 11.5, 123.7, 8.6, 125.3, 6, 124.9, -0.6, 121.7, -38.2, 98.7, -41, 94.3, -40.3, 91.5],
      [171513660, 35, 72.8, 45.8, 65.9, 49.2, 61.4, 51.1, 55.2, 51.3, 48.9, 49.1, 28.6, 35.3, 3.9, 22.3, -8.5, 19.5, -35.1, 18.3, -91.5, 21.5],
      [771898163, 35, 90.1, 64.9, 94, 79.8, 102.3, 105.4, 109.2, 121.1, 112.1, 123.7, 115.9, 124.2, 119.2, 123.1, 121.6, 121.2, 122.7, 118.3, 122.3, 112.6],
      [171504569, 35, 71.1, 114.4, 84.2, 114.8, 90.5, 115.9, 93.7, 117.5, 98.3, 121.6, 101.7, 129.3, 101.8, 135.1, 99.3, 141.8, 93.8, 147.3], [1207938438, 50, 46, 101.1, 20.2, 132.1], [1207938439, 50, 28.8, 101.9, 8, 99.1],
      [1414575687, 35, 68.6, 133, 69.6, 138.2, 72.6, 142.9, 77.6, 146.3, 85.2, 148, 93.8, 147.3], [1207938437, 50, 17.5, 117.1, 2, 107.3],
      [171504572, 35, 21.9, 167.6, 29.5, 169.6, 38.9, 169.5, 46.3, 168.6, 77.9, 158.7, 89, 151.3, 93.8, 147.3], [472284859, 35, 256, 844.9, 261.5, 844.7],
      [255190130, 35, 265.7, 938.2, 282.5, 939.1, 322.3, 944.9, 341.3, 946.1, 350.2, 949.9, 360.3, 951.4, 374.2, 951.5, 387.1, 950.5, 405.2, 953.3, 421.1, 951.2, 435.8, 948.5, 467.1, 950.1, 523.9, 949.9, 546.6, 944.2],
      [171513662, 35, 241.5, 1047.4, 233.1, 1051.6, 223.4, 1054.7, 210.5, 1061.5, 200.6, 1066.1, 194.4, 1070.5, 187.8, 1080.9, 183.8, 1091.1, 181.9, 1099.1, 181.9, 1131, 180.9, 1144.6, 176.7, 1160.8, 166.1, 1184, 161.2, 1190.8, 144.8, 1203.5, 116.4, 1220.5, 105.4, 1231.1, 68.4, 1273.6, 65, 1283.4, 66.6, 1300.6, 69.2, 1306.7],
      [472284862, 35, 22.5, 1366.9, 40.6, 1371.8, 55.9, 1376.7, 59.8, 1388.3, 58.5, 1411.1], [171513662, 35, 138, 1465.5, 133.5, 1461.6, 124.1, 1433.8, 101, 1367.9, 98.3, 1362.6],
      [171513662, 35, 83.9, 1592.2, 121.8, 1556.6, 140.8, 1535.3],
    ];
    // the footways and paths that meet the course at the closure and the hairpins (kinds 2 and 3 there): no barrier and no bale on them
    const PATHS = [
      [1414575678, 20, 53.8, 16.6, 19.7, 0.6, -48.1, -32.3, -72.5, -51.5, -167.1, -130.9], [1076461595, 12, -557.4, 223.7, -565.9, 208.2, -578.5, 207.3, -607.3, 206.3, -614.2, 202.3],
      [1076461594, 12, 247.5, 924.9, 236.9, 933, 235.2, 939.2, 237, 951.2, 229.5, 963.8, 210, 971.9], [1421538736, 30, 640.2, 1035, 653.9, 1042.7, 671.2, 1043.4, 700.2, 1040.7],
      [1076461594, 12, 153.4, 1050.5, 134.4, 1039.1, 134.4, 1036.9, 136.4, 1034.6, 142, 1034.6, 148.2, 1032.6, 152.3, 1028, 164.5, 1012.9, 175.3, 996.2, 185.2, 984.4, 186, 984],
      [1058264012, 12, 107.9, 1622.8, 92.1, 1634.7, 80.2, 1641.5, 76.9, 1638.6, 75.1, 1629.9, 77.7, 1622.3, 87.4, 1608.5],
    ];
    const offRows = (rows, x, z, r) => { for (const w of rows) { const lim = w[1] / 20 + r; for (let j = 4; j + 1 < w.length; j += 2) { const ax = w[j - 2], az = w[j - 1], dx = w[j] - ax, dz = w[j + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) < lim) return false; } } return true; };
    const offWay = (x, z, r) => offRows(WAYS, x, z, r), offPath = (x, z, r) => offRows(PATHS, x, z, r);
    const offBridge = (s) => sBridge == null || Math.abs(s - sBridge) > 30;
    const clear = (p, r) => offBridge(p.s) && nearDD(p.x, p.z) >= Math.min(p.ex - 0.6, p.ex * 0.8) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && offWay(p.x, p.z, r) && Math.abs(p.y - p.hy) < 2.2;
    const free = (p, r, maxRough) => clear(p, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.8 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const spot = (sa, sb, side, exs, r, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, maxRough)) return claim(p, r); } return null; };
    const G = (p) => scen.get(p.x, p.z);
    // a vehicle on sloping ground: the plane through the ground under its four wheels (u: the axles along rot, v: +-hw across); the builder
    // returned turns whatever is drawn at height y about p into that plane, no wheel above the ground
    const onSlope = (p, rot, u0, u1, hw) => {
      const g = G(p), c = Math.cos(rot), s = Math.sin(rot), W = [[u0, -hw], [u0, hw], [u1, -hw], [u1, hw]], h = W.map(([u, v]) => caGround(p.x + c * u - s * v, p.z + s * u + c * v));
      const a = (h[2] + h[3] - h[0] - h[1]) / 2 / (u1 - u0), b = (h[1] + h[3] - h[0] - h[2]) / 4 / hw, y = Math.min(...W.map(([u, v], k) => h[k] - a * u - b * v));
      const ln = Math.hypot(a, b, 1), lu = Math.hypot(a, 1), N = [-a / ln, 1 / ln, -b / ln], U = [1 / lu, a / lu, 0], V = [U[1] * N[2], -U[0] * N[2], U[0] * N[1] - U[1] * N[0]];   // (the vehicle's own axes: along, up, across; V = U x N)
      const put = (q) => { const dx = q[0] - p.x, dz = q[2] - p.z, e = dx * c + dz * s, f = dz * c - dx * s, k = q[1] - y, X = U[0] * e + N[0] * k + V[0] * f, Z = U[2] * e + N[2] * k + V[2] * f;
        return [p.x + X * c - Z * s, y + U[1] * e + N[1] * k + V[1] * f, p.z + X * s + Z * c]; };
      const t = Object.create(g); t.tri = (A, B, C, ...rest) => g.tri(put(A), put(B), put(C), ...rest); return { g: t, y }; };
    // two faces of one flat quad (n: roughly its normal, x and z)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const person = (p, fx, fz, shirt, legs) => {   // a standing figure: legs, the body, the head (about 1.75 m), facing (fx, fz)
      const g = G(p), r = Math.atan2(fz, fx), y = p.y - 0.03;
      box(g, p.x, y, p.z, 0.24, 0.84, 0.36, r, legs || JEANS, null, true); box(g, p.x, y + 0.82, p.z, 0.28, 0.62, 0.46, r, shirt, null, true);
      box(g, p.x, y + 1.46, p.z, 0.2, 0.24, 0.2, r, SKIN, lite(SKIN, 0.7), true); claim(p, 0.4);
    };
    const marshal = (p) => {   // a marshal: the orange vest, a yellow flag furled on its stick, the red extinguisher at the feet
      person(p, -p.ox, -p.oz, ORANGE); st.marshals++;
      const g = G(p), hx = p.x + p.tx * 0.32, hz = p.z + p.tz * 0.32, hy = caGround(hx, hz);
      box(g, hx, hy + 0.55, hz, 0.03, 1.0, 0.03, p.rot, POLE, null, true); box(g, hx, hy + 1.18, hz, 0.04, 0.34, 0.12, p.rot, YELLOW, null, true);
      const ex = p.x - p.tx * 0.45 + p.ox * 0.2, ez = p.z - p.tz * 0.45 + p.oz * 0.2; cyl(g, ex, caGround(ex, ez) - 0.02, ez, 0.09, 0.52, 6, RED, RED);
    };
    // red-and-white tape on wooden stakes, 1 m up, the stripes half a metre each
    const tape = (sa, sb, side, ex) => {
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex);
        if (!clear(p, 0.1)) { a = null; continue; }
        const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.05, 1.2, 0.05, p.rot, STAKE, null, true);
        if (a && Math.hypot(p.x - a.x, p.z - a.z) < 4.5) for (let k = 0; k < 6; k++) { const L = (u) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u, a.z + (p.z - a.z) * u];
          const A = L(k / 6), B = L((k + 1) / 6); dq(g, [A[0], A[1] + 0.92, A[2]], [B[0], B[1] + 0.92, B[2]], [B[0], B[1] + 1.0, B[2]], [A[0], A[1] + 1.0, A[2]], k % 2 ? WHITE : RED, [p.ox, p.oz]); }
        a = p; st.tape++; }
    };
    const bale = (p, up) => { const g = G(p), y = lowY(p, 0.6) - 0.04 + (up ? 0.44 : 0), r = p.rot + (R() - 0.5) * 0.12, c = R() < 0.5 ? STRAW : STRAW2;   // a small square bale, 1.0 x 0.45 x 0.5
      box(g, p.x, y, p.z, 1.0, 0.46 + (up ? 0 : p.y - lowY(p, 0.6)), 0.5, r, c, lite(c, 1.06), true); st.bales++; };
    const tyres = (p, n) => { const g = G(p), y = lowY(p, 0.35) - 0.03;   // a stack of n car tyres, bolted together
      cyl(g, p.x, y, p.z, 0.33, 0.21 * n + p.y - y, 8, TYRE, [0.1, 0.1, 0.11], 0.33); st.tyres++; };
    const plastic = (p, k) => { const g = G(p), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.9, 0.82 + p.y - lowY(p, 0.8), 0.45, p.rot, c, lite(c, 1.04), true); st.barriers++; };   // water-filled, red and white in turn
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.24, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.32, p.z, 2.16, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4); st.canopies++;
    };
    const table = (p) => { const g = G(p); box(g, p.x, p.y - 0.02, p.z, 1.6, 0.74, 0.7, p.rot, WHITE, WHITE, true); };
    const hut = (p) => {   // the timing hut: a white box on blocks, its window towards the road
      const g = G(p), y = lowY(p, 1.2) - 0.05, r = p.rot; box(g, p.x, y, p.z, 2.2, 2.4 + p.y - y, 1.9, r, WHITE, lite(WHITE, 0.96), true);
      box(g, p.x - p.ox * 0.96, p.y + 1.15, p.z - p.oz * 0.96, 1.6, 0.6, 0.04, r, [0.3, 0.38, 0.46], null, true);
      box(g, p.x, p.y + 2.4, p.z, 2.4, 0.1, 2.1, r, [0.6, 0.6, 0.62], null, true);
    };
    const lights = (g, x, y, z, rot, col) => box(g, x, y, z, 0.22, 0.12, 1.1, rot, [0.9, 0.9, 0.92], col, true);
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02;   // white with a blue band, the red-and-blue light bar
      parkedCar(g, p.x, y, p.z, rot, WHITE, 0); box(g, p.x, y + 0.62, p.z, 4.42, 0.16, 1.82, rot, BLUE, null, true); lights(g, p.x, y + 1.44, p.z, rot, [0.25, 0.4, 0.95]); st.vehicles++; };
    const ambulance = (p, rot) => { const { g, y } = onSlope(p, rot, -1.5, 1.5, 0.96);   // a lemon-yellow van, a white band, the blue light bar
      parkedCar(g, p.x, y, p.z, rot, LEMON, 4); box(g, p.x, y + 0.74, p.z, 4.62, 0.18, 1.93, rot, WHITE, null, true); lights(g, p.x, y + 1.84, p.z, rot, [0.25, 0.4, 0.95]); st.vehicles++; };
    const truck = (p, rot, col, flat) => {   // the fire engine (red, a white band, a closed body) or the tow truck (orange, a flat bed): cab ahead, +x along rot
      const { g, y } = onSlope(p, rot, -2.2, 2.3, 1.18), c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.2, 2.3]) { const [x, z] = at(d); box(g, x, y, z, 1.0, 1.0, 2.36, rot, TYRE, null, true); }
      { const [x, z] = at(2.5); box(g, x, y + 0.55, z, 1.9, 2.25, 2.4, rot, col, lite(col, 1.08), true); box(g, x + c * 0.96, y + 1.7, z + s * 0.96, 0.04, 0.8, 2.1, rot, [0.24, 0.3, 0.36], null, true); lights(g, x, y + 2.8, z, rot, flat ? [0.98, 0.6, 0.1] : [0.25, 0.4, 0.95]); }
      { const [x, z] = at(-1.0); if (flat) { box(g, x, y + 0.75, z, 5.0, 0.3, 2.4, rot, [0.55, 0.56, 0.58], null, true); box(g, x - c * 1.2, y + 1.05, z - s * 1.2, 0.3, 0.9, 0.3, rot, col, null, true); }
        else { box(g, x, y + 0.55, z, 5.0, 2.45, 2.42, rot, col, lite(col, 1.05), true); box(g, x, y + 1.2, z, 5.03, 0.12, 2.45, rot, WHITE, null, true); } }
      st.vehicles++;
    };
    const car = (p, rot) => { const { g, y } = onSlope(p, rot, -1.5, 1.5, 0.9); parkedCar(g, p.x, y, p.z, rot, pick(CARS)); st.vehicles++; };

    /* ---- the groups ---- */
    const leveller = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += rough(p.x, p.z, 2) + (clear(p, 2) ? 0 : 4); b += rough(q.x, q.z, 2) + (clear(q, 2) ? 0 : 4); } return a <= b ? 1 : -1; };
    const nose = (p) => Math.atan2(-p.oz, -p.ox);   // a vehicle's heading facing the road
    const people = (sa, sb, side, exs, n, step) => { let m = 0;   // a few people standing apart, facing the road
      for (let s = sa; s <= sb && m < n; s += step) { const p = pt(s + (R() - 0.5) * 1.2, side, pick(exs)); if (!free(p, 0.6, 0.7)) continue; person(p, -p.ox + (R() - 0.5) * 0.5, -p.oz + (R() - 0.5) * 0.5, pick(SHIRTS)); st.people++; m++; } };
    const watch = (s0, len, side) => {   // a taped place for watching: the tape along its front, a few people behind it
      tape(s0, s0 + len, side, 1.4); people(s0 + 1, s0 + len - 1, side, [2.4, 3.2], M >= 3 ? 6 : 4, 2.6); };

    // the closure below the rink: red-and-white barriers across the road's first metres beyond the barrier line, the police car beside them
    {
      const row = (s) => [-1, 1].flatMap(side => [0, 1, 2].map(k => ({ side, k, p: pt(s, side, 0.5 + k * 1.95) }))).filter(q => clear(q.p, 0.4) && offWay(q.p.x, q.p.z, 1.05) && offPath(q.p.x, q.p.z, 1.05));
      let best = row(6); for (let s = 8; s <= 30 && best.length < 6; s += 2) { const q = row(s); if (q.length > best.length) best = q; }   // (the first place where the most of them stand clear of the drives and footways)
      for (const { side, k, p } of best) { if (clear(p, 0.4)) { claim(p, 0.9); plastic({ ...p, rot: p.rot + PI / 2 }, k + (side > 0 ? 1 : 0)); } }
      const sd = leveller(10, 40, 4), p = spot(12, 46, sd, [3.5, 5], 2.6, 1.0); if (p) police(p, p.rot + PI);
    }

    // the start: tape both sides past the line, the timing hut at the line, canopies and the services just past it (where the start shows them)
    {
      for (const side of [-1, 1]) tape(sStart - 20, sStart + 60, side, 1.2);
      const sd = leveller(sStart, sStart + 150, 5);
      const h = spot(sStart - 8, sStart + 10, sd, [3.4, 4.4, 5.4], 1.6, 1.0); if (h) { hut(h); const t = pt(h.s + 3, sd, 2.4); if (free(t, 0.9, 0.6)) { claim(t, 0.9); table(t); } }
      const nTent = M >= 2 ? 3 : 1;
      for (let k = 0, s = sStart + 14; k < nTent; k++) { const p = spot(s, s + 16, sd, [4.5, 6.5, 8.5], 2.3, 0.9); if (p) { canopy(p, TENTS[k % TENTS.length]); s = p.s + 4.4; } else s += 16; }
      const a = spot(sStart + 40, sStart + 110, -sd, [3.5, 5, 6.5], 2.6, 1.0) || spot(sStart + 40, sStart + 110, sd, [3.5, 5, 6.5], 2.6, 1.0); if (a) ambulance(a, a.rot);
      if (M >= 2) { const f = spot(sStart + 70, sStart + 160, sd, [4, 5.5, 7], 4.2, 1.2) || spot(sStart + 70, sStart + 160, -sd, [4, 5.5, 7], 4.2, 1.2); if (f) truck(f, f.rot, [0.8, 0.1, 0.08], false); }
      for (let k = 0; k < 2; k++) { const p = spot(sStart + 8 + k * 30, sStart + 20 + k * 30, k ? -sd : sd, [2.2, 3], 0.6, 0.9); if (p) marshal(p); }
    }

    // the hairpins: straw bales along the outside (two high in the tightest), stacked tyres at their exits, a marshal before each
    const tight = (T.corners || []).filter(c => c.sev >= 3 && c.i0 * T.ds > sStart + 60 && c.i1 * T.ds < sFin - 40);
    for (const c of tight) {
      const o = -c.dir, s0 = c.i0 * T.ds - 8, s1 = (c.i1 < c.i0 ? c.i1 + T.px.length : c.i1) * T.ds + 8;
      const mid = (s0 + s1) / 2, half = Math.min((s1 - s0) / 2, c.angle > 2.0 ? 10 : 6);   // bales only round the apex, where a car runs wide
      for (let s = mid - half; s <= mid + half; s += 1.15) { const p = pt(s, o, 1.6); if (!clear(p, 0.5) || !offPath(p.x, p.z, 0.55)) continue; claim(p, 0.45); bale(p, false); if (c.angle > 2.0 && R() < 0.7) bale(p, true); }
      if (M >= 2) for (let k = 0; k < 3; k++) { const p = pt(s1 + 2 + k * 0.7, o, 2.6 + (k % 2) * 0.66); if (clear(p, 0.35)) { claim(p, 0.35); tyres(p, 4 + (k % 2)); } }
      const m = spot(s0 - 30, s0 - 12, o, [3.2, 4.2], 0.6, 0.8); if (m) marshal(m);
    }

    // the marshal posts along the rest of the road, about every 450 m, a short run of tape at each
    for (let s = sStart + 300, k = 0; s < sFin - 200; s += 450, k++) {
      if (tight.some(c => Math.abs(c.i0 * T.ds - s) < 70)) continue;
      const sd = k % 2 ? 1 : -1, p = spot(s, s + 30, sd, [2.6, 3.4], 0.6, 0.8) || spot(s, s + 30, -sd, [2.6, 3.4], 0.6, 0.8);
      if (!p) continue; marshal(p); if (M >= 2) tape(p.s - 12, p.s + 12, p.side, 1.1);
    }

    // the viewing shelters below the dam: a taped place for watching beside them, a few people (A, C)
    if (M >= 2 && sView != null) { const sd = leveller(sView - 60, sView + 20, 3); watch(sView - 54, 26, sd); }

    // C: a few more on the crest of the dam (the side away from the drop) and after the second hairpin, their cars in a row by the road
    if (M >= 3) {
      if (sDam != null) { const sd = leveller(sDam - 40, sDam + 60, 3); watch(sDam + 10, 24, sd); }
      const h2 = tight.length ? tight[tight.length - 1] : null;
      if (h2) { const s = h2.i1 * T.ds + 60, sd = leveller(s, s + 40, 3); watch(s, 22, sd);
        // (their noses 2.5 m past the barrier's line: behind the line of the street lamps, 2.0 m past it, js/world-medeu-resnica.js)
        for (let k = 0, n = 0; k < 12 && n < 3; k++) { const p = pt(s + 30 + k * 5.5, sd, 4.8); if (!free(p, 2.4, 0.9)) continue; claim(p, 2.4); car(p, nose(p)); n++; } }
    }

    // the finish in the gorge: tape both sides, a marshal, the tow truck and a second ambulance past the line (A, C), a canopy
    {
      for (const side of [-1, 1]) tape(sFin - 50, sFin + 6, side, 1.2);
      const sd = leveller(sFin + 14, Math.min(sMax, sFin + 90), 5);
      if (M >= 2) { const t = spot(sFin + 18, Math.min(sMax, sFin + 110), sd, [4, 5.5, 7], 4.2, 1.2); if (t) truck(t, t.rot, [0.98, 0.56, 0.12], true);
        const a = spot(sFin + 18, Math.min(sMax, sFin + 110), sd, [3.5, 5, 6.5], 2.6, 1.0); if (a) ambulance(a, a.rot + PI); }
      const c = spot(sFin - 40, sFin - 12, sd, [5, 7], 2.3, 0.9); if (c) canopy(c, TENTS[1]);
      const m = spot(sFin - 24, sFin - 10, -sd, [2.2, 3], 0.6, 0.9); if (m) marshal(m);
    }

    out.medeuDan = st;   // (what was built: the tests)
    return st;
  };
})();
