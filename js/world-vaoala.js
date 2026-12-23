// WORLD — Vaoala, Samoa: the track's own roadside (docs/proge/vaoala.md, »Ob cesti«), on top of the shared pass (js/world-prelaz.js,
// PL_LOOK.vaoala), which this file changes for Vaoala only. Hooked by wrapping PL_LOOK.vaoala.extra; loaded after js/world-prelaz.js.
// Graphics only: the terrain, the road, its invisible barriers and the driving are untouched.
// What it adds, by the land cover along the road (def.lc: ESA WorldCover 2021, corrected with Sentinel-2) and OpenStreetMap's houses:
//   - the rain forest (lc 1) and the bush (lc 2): its edge against the road a wall of undergrowth, tree ferns, wild banana, and the blankets
//     of the climbing vine (Merremia peltata, the lime-green vine that smothers the forest edges and the clearings of Upolu) over the shrubs;
//   - the open ground (lc 0) and the villages (lc 3, or a house of OpenStreetMap within 30 m): gardens beside the houses, banana and
//     breadfruit, a few clumps of fern and bush between them;
//   - the three hedges OpenStreetMap maps in Vaoala (barrier=hedge), drawn as hedges of croton (red, yellow and green leaves: an assumption,
//     OpenStreetMap gives no species; croton is the common hedge plant of Samoan villages);
//   - behind that edge, 14-36 m from the road where the land cover is forest or bush, a second, denser band: the vine's big blankets, tree
//     ferns, wild banana and the pioneer trees of the secondary forest with their flat umbrella crowns over it (albizia and Macaranga:
//     an assumption by the forest's kind, ESA WorldCover gives no species);
//   - the sea seen from the ridge (the far terrain's wet nodes, def.farDem.lake): the deep blue of open water instead of the default grey-blue,
//     and the coast below the road by OpenStreetMap (tools/vaoala/obala.py): the reef flat (natural=reef) pale turquoise, the surf on its edge
//     white-grey, the shallow water inshore (within 300 m of natural=coastline) lighter, the mangroves (wetland=mangrove) dark green.
// Where each plant stands is not the real place of a plant: they are spread by the land cover, the slope and a hash, as the shared world's
// trees are. Drawn only into the scenery chunks the shared world already fills (no new chunks); the shared ground-shadow pass adds a
// few footprint strips under the mounds (perf on the phone budget within tests/golden/perf.json; the second band adds ~50k vertices, no draw call).
// Data: © OpenStreetMap contributors, ODbL 1.0; ESA WorldCover 2021, CC BY 4.0; Copernicus DEM GLO-30 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.vaoala) return;
  const API = World.api, L = API.PL_LOOK.vaoala;
  const { caGround, caSlope, clamp, cyl, ico, lerp, rpHash, vrLC, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the far sea: open water off the north coast of Upolu
  L.far = Object.assign({}, L.far, { wet: [0.07, 0.27, 0.4] });
  // the coast below the road in the far view: the far grid's nodes (j * nx + i of def.farDem) on OpenStreetMap's reef (R), the surf on the
  // reef's edge (S), the shallow water inshore (C) and the mangroves (M); tools/vaoala/obala.py
  const COAST = {"R":[553,625,626,627,698,699,700,701,772,773,774,775,776,777,778,779,846,847,848,849,850,851,852,922,924,925,930,988,996,997,998,999,1002,1003,1004,1070,1071,1072,1075,1076,1077,1143,1144,1145,1147,1148,1149,1150,1151,1152,1153,1217,1218,1220,1221,1222,1223,1224,1225,1226,1227,1228,1290,1291,1292,1293,1294,1295,1296,1297,1298,1299,1300,1301,1302,1370,1371,1372,1373,1374,1375,1376,1445,1446,1447,1448,1518,1519,1520,1591,1592,1665,1666,1740,1892,1897,1967,1970,2042,2043],"S":[551,552,554,555,624,628,697,702,703,704,705,706,771,840,841,853,915,926,927,929,931,989,1000,1001,1005,1073,1074,1078,1079,1080,1146,1154,1155,1219,1229,1303,1449,1521,1593,1594,1667,1668,1741,1814,1891,1893,1894,1896,1964,1968,1969],"C":[16,17,18,90,91,92,166,167,240,313,385,386,387,388,396,397,398,459,460,461,462,469,471,472,534,535,536,542,545,607,608,609,610,615,616,618,619,683,684,688,689,692,696,757,758,759,762,763,765,766,769,831,833,834,835,836,839,842,908,916,917,1450,1451,1452,1522,1523,1524,1525,1595,1596,1597,1598,1669,1670,1742],"M":[690,830,837,907,910,980,981,983,993,1141,1142,1213,1214,1215,1288,1436,1437]};
  const COASTC = { R: [0.2, 0.5, 0.5], S: [0.55, 0.68, 0.7], C: [0.12, 0.38, 0.45], M: [0.1, 0.22, 0.1] };
  L.farPost = function (F) {
    const a = F.mesh.geometry.attributes.color, n = a.count;
    for (const c in COAST) for (const k of COAST[c]) if (k < n) { const q = (rpHash(k, 41) - 0.5) * 0.06; a.setXYZ(k, COASTC[c][0] + q, COASTC[c][1] + q, COASTC[c][2] + q); }
    a.needsUpdate = true;
  };

  // the hedges of OpenStreetMap (tools/vaoala/vaoala.json, walls: barrier=hedge), in the game's metres (WGS84 on the game's origin)
  const HEDGES = [
    [-342.8, 487.7, -323.2, 495.7],
    [-428.9, 445.9, -316.7, 491.1],
    [-340.0, 529.1, -323.2, 495.7],
    [-377.0, 423.8, -357.4, 431.7],
    [-379.5, 473.2, -351.0, 484.6],
    [-405.8, 462.7, -386.2, 470.7],
    [-434.9, 449.5, -415.3, 457.5],
  ];

  // more of OpenStreetMap's own, in the same frame: the two shade houses of the market garden behind the produce shops of Letava
  // (landuse=greenhouse_horticulture, ~26 x 6 m each), the two produce shops (shop=greengrocer: their stalls go between the shop and the
  // road; the shops themselves are the shared world's houses), the village's court in Vaoala (leisure=pitch, sport=basketball) and the
  // three rows of trees (natural=tree_row; OpenStreetMap gives no species: breadfruit, the common shade tree of the villages, an assumption)
  const SHADE = [[-82.2, 289.8, -56.5, 275.6, -53.3, 281.4, -79.0, 295.5], [-85.8, 283.4, -60.0, 269.3, -56.8, 275.1, -82.5, 289.2]];
  const SHOPS = [[-91.0, 291.0], [-102.9, 302.0]];
  const COURT = [-371.9, 609.6, -333.0, 625.5, -339.3, 640.6, -378.2, 624.7];
  const ROWS = [[-221.5, 529.4, -242.4, 576.5], [-288.9, 512.5, -298.5, 544.0], [-298.6, 482.0, -315.8, 544.9, -310.7, 561.5]];
  const box = World.box;

  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const FERN = [0.24, 0.46, 0.13], FERN2 = [0.36, 0.56, 0.18], TRUNK = [0.24, 0.17, 0.12], VINE = [0.24, 0.42, 0.11], VINE2 = [0.18, 0.34, 0.09];
  const BAN = [0.32, 0.56, 0.16], BAN2 = [0.5, 0.6, 0.22], BANDRY = [0.55, 0.47, 0.26], STEM = [0.44, 0.5, 0.26];
  const BREAD = [0.13, 0.31, 0.1], BUSH = [0.16, 0.34, 0.11], CROTON = [[0.31, 0.17, 0.1], [0.4, 0.4, 0.13], [0.17, 0.33, 0.12], [0.27, 0.25, 0.1]];
  const TARO = [0.2, 0.42, 0.16], WEED = [[0.24, 0.42, 0.14], [0.32, 0.46, 0.17], [0.2, 0.36, 0.13], [0.42, 0.44, 0.2]];

  // one leaf triangle, wound so it faces up (the chase camera looks down on it)
  function leafTri(g, a, b, c, ca, cc) {
    const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
    if (uz * vx - ux * vz >= 0) g.tri(a, b, c, ca, ca, cc); else g.tri(a, c, b, ca, cc, ca);
  }
  // a frond or a leaf: from the base out to the tip at angle a, arching up by rise at its middle and drooping by fall at the tip
  function frond(g, x, y, z, a, len, wid, rise, fall, cb, ct) {
    const c = Math.cos(a), s = Math.sin(a), px = -s, pz = c;
    const m = [x + c * len * 0.5, y + rise, z + s * len * 0.5], t = [x + c * len, y - fall, z + s * len];
    const l = [m[0] + px * wid, m[1], m[2] + pz * wid], r = [m[0] - px * wid, m[1], m[2] - pz * wid], b = [x, y, z];
    leafTri(g, b, l, m, cb, cb); leafTri(g, b, m, r, cb, cb); leafTri(g, l, t, m, cb, ct); leafTri(g, m, t, r, cb, ct);
  }
  function treeFern(g, x, y, z, h, r, q) {   // a tree fern: a thin dark trunk, a crown of nine fronds
    cyl(g, x, y - 0.2, z, 0.11, h + 0.2, 4, TRUNK, null, 0.09);
    for (let k = 0; k < 9; k++) frond(g, x, y + h, z, (k + q) / 9 * 6.283, r * (0.85 + 0.3 * rpHash(k, q * 97)), 0.32, 0.25, r * 0.45, FERN, FERN2);
  }
  function banana(g, x, y, z, h, q, wild) {   // a banana plant: the green pseudostem, six long paddle leaves, one of them dry and torn
    cyl(g, x, y - 0.2, z, 0.13, h + 0.2, 4, STEM, null, 0.1);
    for (let k = 0; k < 6; k++) frond(g, x, y + h, z, (k + q) / 6 * 6.283 + q, 1.7 + 0.5 * rpHash(k, q * 31), 0.34, 0.45, 0.7,
      k === 5 && wild ? BANDRY : BAN, k === 5 && wild ? BANDRY : BAN2);
  }
  function breadfruit(g, x, y, z, q, r_) {   // a breadfruit tree: a short trunk, a broad dark crown
    cyl(g, x, y - 0.2, z, 0.22, 3.6, 4, TRUNK, null, 0.17);
    ico(g, x, y + 5.2, z, 3.1 + q, 0.72, BREAD, r_, 0.25);
  }
  const BARK = [0.62, 0.6, 0.52], CANOPY = [0.16, 0.34, 0.11], CANOPY2 = [0.22, 0.4, 0.13];
  function pioneer(g, x, y, z, h, q, r_) {   // a pioneer tree of the secondary forest: a tall thin pale trunk, a flat umbrella crown
    cyl(g, x, y - 0.2, z, 0.16, h + 0.2, 4, BARK, null, 0.11);
    ico(g, x, y + h + 0.6, z, 2.8 + 1.6 * q, 0.34, mix(CANOPY, CANOPY2, q), r_, 0.25);
  }
  function vine(g, x, y, z, r, q, r_) {   // the vine's blanket over the bush: a low green mound with a smaller one leaning on it
    const a = q * 23, d = r * 0.8; ico(g, x, y + r * 0.3, z, r * 0.9, 0.55, mix(VINE, VINE2, q), r_, 0.34);
    ico(g, x + Math.cos(a) * d, y + r * 0.18, z + Math.sin(a) * d, r * (0.4 + 0.3 * q), 0.7, mix(VINE2, BUSH, q), r_, 0.34);
  }

  // a bush: two to four lobes of different size leaning together (one ball alone read as a ball), dark green with the leaf's colour in the lit lobes
  function bush(g, x, y, z, r, col, q, r_) {
    const n = 2 + Math.floor(q * 2.99);
    for (let k = 0; k < n; k++) { const a = q * 17 + k * 2.4, d = k ? r * (0.55 + 0.25 * rpHash(k, q * 71)) : 0, rr = r * (k ? 0.5 + 0.3 * rpHash(k, q * 53) : 0.8);
      ico(g, x + Math.cos(a) * d, y + rr * 0.5, z + Math.sin(a) * d, rr, 0.72 + 0.35 * rpHash(k, q * 29), mix(BUSH, col, k ? 0.35 + 0.5 * rpHash(k, q * 13) : 0.35), r_, 0.32); }
  }
  // a tuft of broad leaves (taro in the gardens, ginger and weeds on the uncut edge of the verge): h is the height of its leaves
  function tuft(g, x, y, z, h, q, c) {
    const n = 4 + Math.floor(q * 2.99); for (let k = 0; k < n; k++) frond(g, x, y - 0.03, z, (k + q) / n * 6.283, h * (1 + 0.5 * rpHash(k, q * 41)), h * 0.24, h * 0.8, -h * 0.35, sh(c, 0.7), sh(c, 1 + 0.2 * rpHash(k, q * 11)));
  }

  const CLOTH = [0.12, 0.3, 0.17], CLOTH2 = [0.16, 0.36, 0.2], POST = [0.6, 0.6, 0.58], CONC = [0.62, 0.6, 0.56], PAINT = [0.86, 0.86, 0.82];
  const AWN = [[0.2, 0.42, 0.66], [0.72, 0.2, 0.16]], WOOD = [0.5, 0.36, 0.22], FRUIT = [[0.86, 0.76, 0.2], [0.42, 0.6, 0.16], [0.42, 0.3, 0.18], [0.5, 0.36, 0.3]];
  // a quad seen from both sides (the shade cloth: the camera sees its roof from the hill above and its underside from the road)
  function quad2(g, a, b, c, d, col) { g.tri(a, b, c, col, col, col); g.tri(a, c, d, col, col, col); g.tri(a, c, b, col, col, col); g.tri(a, d, c, col, col, col); }
  // a shade house: steel posts every ~4 m, a flat roof and the sides of green shade cloth down to ~0.4 m above the ground
  function shadeHouse(get, p, clear) {
    const A = [p[0], p[1]], B = [p[2], p[3]], D = [p[6], p[7]], ux = B[0] - A[0], uz = B[1] - A[1], vx = D[0] - A[0], vz = D[1] - A[1];
    const nu = Math.max(1, Math.round(Math.hypot(ux, uz) / 4)), nv = Math.max(1, Math.round(Math.hypot(vx, vz) / 3)), H = 2.6;
    const P = (i, j) => [A[0] + ux * i / nu + vx * j / nv, A[1] + uz * i / nu + vz * j / nv];
    const top = (x, z) => caGround(x, z) + H; let n = 0;   // (the net follows the slope: a level one ran into the hill at its upper end)
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const [ax, az] = P(i, j), [bx, bz] = P(i + 1, j), [cx, cz] = P(i + 1, j + 1), [dx, dz] = P(i, j + 1), mx = (ax + cx) / 2, mz = (az + cz) / 2;
      if (!clear(mx, mz, 1.2)) continue; const g = get(mx, mz); if (!g) continue; n++;
      quad2(g, [ax, top(ax, az), az], [bx, top(bx, bz), bz], [cx, top(cx, cz), cz], [dx, top(dx, dz), dz], (i + j) % 2 ? CLOTH : CLOTH2);
      const side = (x0, z0, x1, z1) => quad2(g, [x0, caGround(x0, z0) + 0.4, z0], [x1, caGround(x1, z1) + 0.4, z1], [x1, top(x1, z1), z1], [x0, top(x0, z0), z0], CLOTH);
      if (j === 0) side(ax, az, bx, bz); if (j === nv - 1) side(dx, dz, cx, cz); if (i === 0) side(ax, az, dx, dz); if (i === nu - 1) side(bx, bz, cx, cz);
      for (const [x, z] of [[ax, az], [bx, bz], [cx, cz], [dx, dz]]) if (clear(x, z, 0.6)) { const y = caGround(x, z); cyl(g, x, y - 0.2, z, 0.05, H + 0.2, 4, POST); }
    }
    return n;
  }
  // a produce stall: a trestle table under a striped awning on four poles, the fruit in heaps on it (bananas, coconuts, taro)
  function stall(g, x, y, z, rot, q) {
    const c = Math.cos(rot), s = Math.sin(rot), at = (a, b) => [x + a * c - b * s, z + a * s + b * c];
    box(g, x, y + 0.75, z, 2.4, 0.08, 0.9, rot, WOOD);
    for (const [a, b] of [[-1.1, -0.38], [1.1, -0.38], [-1.1, 0.38], [1.1, 0.38]]) { const [px, pz] = at(a, b); box(g, px, y, pz, 0.07, 0.75, 0.07, rot, WOOD); }
    for (const [a, b] of [[-1.35, -0.7], [1.35, -0.7], [-1.35, 0.7], [1.35, 0.7]]) { const [px, pz] = at(a, b); cyl(g, px, y, pz, 0.04, 2.3, 4, POST); }
    for (let k = 0; k < 4; k++) { const [px, pz] = at(-1.35 + 0.675 * k + 0.3375, 0); box(g, px, y + 2.25, pz, 0.675, 0.05, 1.6, rot, AWN[(k + q) % 2]); }
    for (let k = 0; k < 5; k++) { const [px, pz] = at(-0.9 + 0.45 * k, -0.1 + 0.1 * (k % 2)); ico(g, px, y + 0.88, pz, 0.2, 0.7, FRUIT[(k + q) % 4], () => 0.5, 0); }
  }
  // the court: a slab of concrete draped over the ground, its white lines, a hoop at each end on a steel post
  function court(get, p) {
    const A = [p[0], p[1]], B = [p[2], p[3]], D = [p[6], p[7]], ux = B[0] - A[0], uz = B[1] - A[1], vx = D[0] - A[0], vz = D[1] - A[1];
    const Lu = Math.hypot(ux, uz), Lv = Math.hypot(vx, vz), nu = 8, nv = 4, cx = A[0] + (ux + vx) / 2, cz = A[1] + (uz + vz) / 2;
    const P = (i, j, e = 0) => { const x = A[0] + ux * i / nu + vx * j / nv, z = A[1] + uz * i / nu + vz * j / nv; return [x, caGround(x, z) + 0.06 + e, z]; };
    const g = get(cx, cz); if (!g) return 0;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); leafTri(g, a, b, c, CONC, CONC); leafTri(g, a, c, d, CONC, CONC); }
    const line = (i0, j0, i1, j1) => { const a = P(i0, j0, 0.01), b = P(i1, j1, 0.01), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, wx = -dz / l * 0.06, wz = dx / l * 0.06;
      leafTri(g, [a[0] - wx, a[1], a[2] - wz], [b[0] - wx, b[1], b[2] - wz], [b[0] + wx, b[1], b[2] + wz], PAINT, PAINT); leafTri(g, [a[0] - wx, a[1], a[2] - wz], [b[0] + wx, b[1], b[2] + wz], [a[0] + wx, a[1], a[2] + wz], PAINT, PAINT); };
    const m = 0.08 * nv; line(0.5, m, nu - 0.5, m); line(0.5, nv - m, nu - 0.5, nv - m); line(0.5, m, 0.5, nv - m); line(nu - 0.5, m, nu - 0.5, nv - m); line(nu / 2, m, nu / 2, nv - m);
    const rot = Math.atan2(uz, ux);
    for (const e of [0.5, nu - 0.5]) { const [x, y, z] = P(e, nv / 2), k = e < nu / 2 ? 1 : -1, ex = ux / Lu * k, ez = uz / Lu * k;
      cyl(g, x - ex * 0.6, y - 0.2, z - ez * 0.6, 0.07, 3.3, 5, POST);
      box(g, x, y + 2.9, z, 0.05, 1.05, 1.8, rot, PAINT);
      const rx = x + ex * 0.35, rz = z + ez * 0.35; for (let t = 0; t < 8; t++) { const a0 = t / 8 * 6.283, a1 = (t + 1) / 8 * 6.283;
        box(g, rx + Math.cos((a0 + a1) / 2) * 0.23, y + 3.05, rz + Math.sin((a0 + a1) / 2) * 0.23, 0.18, 0.03, 0.03, (a0 + a1) / 2 + 1.571, AWN[1]); } }
    return 1;
  }

  // the houses by the road the shared world leaves out because the game's wider road cuts them (decision hise-ob-cesti, 1: drawn, moved back by up to
  // 10 m): each moves straight away from the road by the least that clears the barrier's line by 1.2 m (the produce shops by 3.4 m, room for
  // the stall in front), without running into a neighbour or a side road's mouth. One that is already there (moved by the shared world) stays as it is
  let HISE = null;
  function back(o) {
    const def = T.def, D = T.ds; HISE = { premaknjene: [], brez: [] };
    const pts = (b, m = 0) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), out = []; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const a = u * (b.L / 2 + m), e = v * (b.W / 2 + m); out.push([b.x + c * a - s * e, b.z + s * a + c * e]); } return out; };
    const inside = (b, x, z) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c + dz * s) < b.L / 2 && Math.abs(dz * c - dx * s) < b.W / 2; };
    const hits = (a, b) => pts(a).some(p => inside(b, p[0], p[1])) || pts(b).some(p => inside(a, p[0], p[1]));
    const road = (b) => (def.stranske || []).some(r => { const p = r[6], w = r[3] / 2 + 0.5; for (let k = 0; k + 3 < p.length; k += 2) { const l = Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]), n = Math.ceil(l / 1.5);
      for (let i = 0; i <= n; i++) { const x = lerp(p[k], p[k + 2], i / n), z = lerp(p[k + 1], p[k + 3], i / n); if (inside({ ...b, L: b.L + 2 * w, W: b.W + 2 * w }, x, z)) return true; } } return false; });
    for (const [x, z, l, w, ang, h, kind] of def.bld || []) {
      if (l < 2 || w < 2) continue; const n = vrNear(x, z), i = n.i, side = n.lat >= 0 ? 1 : -1; if (i < 0 || Math.abs(n.lat) > 60) continue;
      if (o.blds.some(b => b.ang === ang && Math.hypot(b.x - x, b.z - z) < 6)) continue;
      const near = o.blds.filter(b => Math.hypot(b.x - x, b.z - z) < 60), shop = SHOPS.some(q => Math.hypot(q[0] - x, q[1] - z) < 8), room = shop ? 3.4 : 1.2; let got = null;
      const as0 = { x, z, L: Math.min(l, 34), W: Math.min(w, 20), ang }, built = new Set(near.filter(a => hits(a, as0)));   // (wings of one building on the map already touch: up to 2 m into each other is not seen)
      for (const f of [1, 0.85, 0.75]) for (let m = 0; m <= 10 && !got; m += 0.5) {   // (the last resort of a big one between the road and its neighbour: drawn smaller, by a quarter at the most)
        const b = { x: x + T.nx[i] * side * m, z: z + T.nz[i] * side * m, L: Math.min(l, 34) * f, W: Math.min(w, 20) * f, ang, h, kind };
        if (pts(b).every(p => { const q = vrNear(p[0], p[1]); return q.i < 0 || q.dd >= room; }) && !near.some(a => hits(a, b) && !(m <= 2 && built.has(a))) && !road(b)) got = [b, m, f]; }
      const at = Math.round(i * D - T.startS);
      if (!got) { HISE.brez.push(at); continue; }
      o.blds.push(got[0]); o.exclPush(got[0].x, got[0].z, Math.hypot(got[0].L, got[0].W) / 2 + 2.5); HISE.premaknjene.push(got[2] < 1 ? [at, got[1], got[2]] : [at, got[1]]);
    }
  }

  // room for them before the shared world spreads its trees, bushes and rocks (L.pre: exclusion circles over the shade houses and the court)
  const pre0 = L.pre;
  L.pre = function (o) {
    const r = pre0 ? pre0.call(this, o) : undefined;
    back(o);
    for (const p of SHADE.concat([COURT])) { const ux = p[2] - p[0], uz = p[3] - p[1], vx = p[6] - p[0], vz = p[7] - p[1], nu = Math.ceil(Math.hypot(ux, uz) / 3), nv = Math.ceil(Math.hypot(vx, vz) / 3);
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) o.exclPush(p[0] + ux * i / nu + vx * j / nv, p[1] + uz * i / nu + vz * j / nv, 2.6); }
    return r;
  };

  const ex0 = L.extra;
  L.extra = function (k) {
    if (ex0) ex0.call(this, k);
    const { scen, excluded, onSide } = k, def = T.def;
    // (a new chunk is a new draw call, one more in the shadow pass: only the ones by the road, where the shared world has no house of its own
    // (above Vaoala and past Tiapapata) and the roadside stayed bare)
    const chunk = (x, z) => scen.get(x, z);
    let seed = 7711; const r_ = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // the houses (OpenStreetMap, def.bld) in a 40 m grid, to tell a village garden from the bush
    const hg = new Map(); for (const b of def.bld || []) { const key = Math.floor(b[0] / 40) + ',' + Math.floor(b[1] / 40); (hg.get(key) || hg.set(key, []).get(key)).push(b); }
    const nearHouse = (x, z, d) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of hg.get((Math.floor(x / 40) + a) + ',' + (Math.floor(z / 40) + c)) || [])
      if (Math.hypot(b[0] - x, b[1] - z) < d + Math.max(b[2], b[3]) * 0.5) return true; return false; };
    const s0 = T.startS, sF = T.finishS, st = { fern: 0, banana: 0, bread: 0, vine: 0, bush: 0, hedge: 0, tuft: 0 };
    const clearOf = (x, z, r) => { const n = vrNear(x, z); return n.i >= 0 && Math.abs(n.lat) > (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) + r; };   // (each side's own barrier)
    // a wide plant (ext: how far its leaves reach) moved out until it stays behind the barrier's line: a mound of 2-3 m hung up to 2.3 m over it,
    // at 1194 m nearly to the asphalt. null: something stands where it would go
    const behind = (s, side, o, x, z, ext) => { const n = vrNear(x, z), d = n.i < 0 ? 0 : ext - (Math.abs(n.lat) - (n.lat > 0 ? T.br[n.i] : T.bl[n.i])); if (d <= 0) return [x, z];
      const p = onSide(s, side, o + d); return excluded(p[0], p[1]) || !clearOf(p[0], p[1], 1.6) || !chunk(p[0], p[1]) ? null : p; };
    const mound = (f, s, side, o, x, z, r, reach, ...a) => { const p = behind(s, side, o, x, z, r * reach); if (p) f(chunk(p[0], p[1]), p[0], caGround(p[0], p[1]), p[1], r, ...a); return p ? 1 : 0; };
    const VINE_R = 1.5, BUSH_R = 1.6;   // (the reach of vine() and bush() in their radius: the farthest lobe)
    for (let s = s0 - 40; s < sF + 150; s += 2.6) {
      if (Math.abs(s - s0) < 22 || Math.abs(s - sF) < 30) continue;   // (the start's and the finish's gantries, the marshals, the crowd)
      for (const side of [-1, 1]) {
        const q = rpHash(Math.round(s * 10), side + 7);
        const o = 1.2 + q * q * 16, [x, z] = onSide(s, side, o);
        if (excluded(x, z) || !clearOf(x, z, 1.6) || caSlope(x, z) > 1.1) continue;
        const g = chunk(x, z); if (!g) continue;
        const [xo, zo] = onSide(s, side, o + 12), co = vrLC(xo, zo);   // (the land cover's 16 m cells call the forest's own edge grass: the cell behind it counts too)
        const y = caGround(x, z), c0 = vrLC(x, z), c = c0 === 0 && (co === 1 || co === 2) ? co : c0, vil = c0 === 3 || nearHouse(x, z, 30), q2 = rpHash(Math.round(s * 7), side + 19);
        if (!vil && (c === 1 || c === 2)) {   // the forest's edge and the bush
          if (q2 < 0.34) { treeFern(g, x, y, z, 2.2 + 2.6 * q, 2.2 + q, q2 * 9); st.fern++; }
          else if (q2 < 0.56) { banana(g, x, y, z, 2.3 + q, q2 * 5, 1); st.banana++; }
          else st.vine += mound(vine, s, side, o, x, z, 1.6 + 2.2 * q2, VINE_R, q, r_);
        } else if (vil) {   // the gardens by the houses
          if (q2 < 0.4) { banana(g, x, y, z, 2.1 + q * 0.8, q2 * 5, 0); st.banana++; }
          else if (q2 < 0.52 && o > 6) { breadfruit(g, x, y, z, q, r_); st.bread++; }
          else if (q2 < 0.66) st.bush += mound(bush, s, side, o, x, z, 0.6 + 0.6 * q, BUSH_R, CROTON[Math.floor(q2 * 97) % 4], q, r_);
          else if (q2 < 0.9) { for (let k = 0; k < 3; k++) { const a = q * 9 + k * 2.1, tx = x + Math.cos(a) * 0.9, tz = z + Math.sin(a) * 0.9; tuft(g, tx, caGround(tx, tz), tz, 0.6 + 0.3 * rpHash(k, q * 7), rpHash(k, q * 19), TARO); } st.tuft += 3; }
        } else if (q2 > 0.3 && q2 < 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(s * 0.043 + side))) {   // the pasture's uncut patches: tall grass and weeds, here and there a tree left standing
          if (o > 7 && q2 < 0.36) { breadfruit(g, x, y, z, q, r_); st.bread++; }
          else { for (let k = 0; k < 4; k++) { const a = q * 9 + k * 1.7, d = 0.6 + 1.3 * rpHash(k, q * 31), tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d; tuft(g, tx, caGround(tx, tz), tz, 0.45 + 0.5 * rpHash(k, q * 7), rpHash(k, q * 19), WEED[(k + Math.floor(q * 40)) % 4]); } st.tuft += 4; }
        } else if (q2 < 0.3) {   // the open ground: a few clumps of fern and bush, banana gone wild
          if (q2 < 0.12) { treeFern(g, x, y, z, 1.6 + 1.5 * q, 1.8, q2 * 9); st.fern++; }
          else if (q2 < 0.2) { banana(g, x, y, z, 2 + q, q2 * 5, 1); st.banana++; }
          else st.bush += mound(bush, s, side, o, x, z, 0.8 + 0.9 * q, BUSH_R, mix(BUSH, VINE2, q2 * 2), q, r_);
        }
      }
    }
    // the forest's edge, close to the barrier's line where forest or bush stands behind it: a hedge of vines, fern and ginger without gaps
    st.edge = 0;
    for (let s = s0 - 40; s < sF + 150; s += 1.7) {
      if (Math.abs(s - s0) < 22 || Math.abs(s - sF) < 30) continue;
      for (const side of [-1, 1]) {
        const q = rpHash(Math.round(s * 10), side + 61), q2 = rpHash(Math.round(s * 7), side + 67), o = 1.6 + 4.5 * q, [x, z] = onSide(s, side, o), [xo, zo] = onSide(s, side, o + 10), c = vrLC(xo, zo);
        if (c !== 1 && c !== 2 || excluded(x, z) || !clearOf(x, z, 1.4) || caSlope(x, z) > 1.2 || nearHouse(x, z, 14)) continue;
        const g = chunk(x, z), y = caGround(x, z); if (!g) continue;
        if (q2 < 0.4) { if (!mound(bush, s, side, o, x, z, 0.9 + 1.1 * q, BUSH_R, mix(BUSH, VINE, q2), q, r_)) continue; }
        else if (q2 < 0.6) treeFern(g, x, y, z, 1.2 + 1.6 * q, 1.7 + 0.6 * q, q2 * 9);
        else tuft(g, x, y, z, 0.9 + 0.8 * q, q, WEED[Math.floor(q2 * 40) % 3]);
        st.edge++;
      }
    }
    // the uncut edge of the verge: low tufts (up to ~0.45 m, nothing a car would feel) in the last metres before the barrier's line, in patches, so
    // the strip beside the asphalt is not one even lawn
    st.verge = 0;
    for (let s = s0 + 24; s < sF - 30; s += 1.3) for (const side of [-1, 1]) {
      const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], free = bar - T.def.halfWidth - 1.5, patch = 0.5 + 0.5 * Math.sin(s * 0.11 + side * 2) * Math.sin(s * 0.037 + side);
      const q = rpHash(Math.round(s * 10), side + 83), q2 = rpHash(Math.round(s * 7), side + 89); if (free < 0.8 || q2 > 0.3 + 0.6 * patch) continue;
      const d = bar - 0.4 - q * q * free * 0.75, x = T.px[i] + T.nx[i] * side * d, z = T.pz[i] + T.nz[i] * side * d; if (excluded(x, z)) continue;
      const v = k.vergeAt(i, side, d), g = chunk(x, z); if (v < -1.5 || !g) continue;
      tuft(g, x, T.hy[i] + v, z, 0.2 + 0.26 * rpHash(Math.round(s * 3), side + 97), q, WEED[Math.floor(q2 * 80) % 4]); st.verge++;
    }
    // the second band, 14-36 m out where the land cover is forest or bush: denser and taller than the edge, so the road runs in a green cut
    st.band = 0;
    for (let s = s0 - 40; s < sF + 150; s += 3) {
      if (Math.abs(s - s0) < 30 || Math.abs(s - sF) < 40) continue;
      for (const side of [-1, 1]) for (const row of [0, 1]) {   // (two rows: 14-25 m and 25-36 m)
        const q = rpHash(Math.round(s * 10) + row * 7919, side + 31), o = 14 + 11 * row + 11 * q, [x, z] = onSide(s + row * 1.5, side, o);
        if (excluded(x, z) || !clearOf(x, z, 4) || caSlope(x, z) > 1.0) continue;
        const c = vrLC(x, z); if (c !== 1 && c !== 2 || nearHouse(x, z, 25)) continue;
        const g = chunk(x, z); if (!g) continue;
        const y = caGround(x, z), q2 = rpHash(Math.round(s * 7) + row * 104729, side + 43);
        if (q2 < 0.45) st.vine += mound(vine, s + row * 1.5, side, o, x, z, 2.4 + 2.4 * q, VINE_R, q2 * 2, r_);
        else if (q2 < 0.7) { treeFern(g, x, y, z, 3 + 2.5 * q, 2.4 + q, q2 * 9); st.fern++; }
        else if (q2 < 0.9) { pioneer(g, x, y, z, 6 + 3 * q, q, r_); st.pioneer = (st.pioneer || 0) + 1; }
        else { banana(g, x, y, z, 2.4 + q, q2 * 5, 1); st.banana++; }
        st.band++;
      }
    }
    // the hedges: a row of croton clumps, 1.1 m apart
    for (const [ax, az, bx, bz] of HEDGES) {
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.1));
      for (let j = 0; j <= n; j++) { const x = lerp(ax, bx, j / n), z = lerp(az, bz, j / n); const g = chunk(x, z); if (!g || !clearOf(x, z, 1)) continue;
        ico(g, x, caGround(x, z) + 0.55, z, 0.66 + 0.1 * rpHash(j, 5), 1.1, mix(BUSH, CROTON[(j * 7 + 3) % 4], 0.4 + 0.3 * rpHash(j, 9)), r_, 0.25); st.hedge++; }
    }
    // OpenStreetMap's shade houses, the stalls by the produce shops, the court, the rows of trees
    st.shade = 0; st.stall = 0; st.court = 0; st.row = 0;
    for (const p of SHADE) st.shade += shadeHouse(chunk, p, clearOf);
    SHOPS.forEach(([bx, bz], q) => {   // the stall on the shop's road side, its long side along the road
      const n = vrNear(bx, bz), i = n.i, side = n.lat > 0 ? 1 : -1; if (i < 0) return;   // (vrNear's answer is one shared object: read it at once)
      const [x, z] = onSide(i * T.ds, side, 1.4); if (!clearOf(x, z, 0.9)) return; const g = chunk(x, z); if (!g) return;
      stall(g, x, caGround(x, z), z, Math.atan2(T.nz[i], T.nx[i]) + 1.571, q); st.stall++; });
    st.court = court(chunk, COURT);
    for (const r of ROWS) for (let j = 0; j + 3 < r.length; j += 2) {
      const ax = r[j], az = r[j + 1], bx = r[j + 2], bz = r[j + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 7));
      for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n); if (!clearOf(x, z, 3)) continue; const g = chunk(x, z); if (!g) continue;
        breadfruit(g, x, caGround(x, z), z, rpHash(i, j + 5) * 0.6, r_); st.row++; }
    }
    if (k.out) { k.out.vaoala = st; k.out.vaoalaHise = HISE; }
  };
})();
