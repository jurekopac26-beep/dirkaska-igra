// WORLD — Vaoala, Samoa: the track's own roadside (docs/proge/vaoala.md, »Ob cesti«), on top of the shared pass (js/world-prelaz.js,
// PL_LOOK.vaoala), which this file changes for Vaoala only. Hooked by wrapping PL_LOOK.vaoala.extra; loaded after js/world-prelaz.js.
// Graphics only: the terrain, the road, its invisible barriers and the driving are untouched.
// What it adds, by the land cover along the road (def.lc: ESA WorldCover 2021, corrected with Sentinel-2) and OpenStreetMap's houses:
//   - the rain forest (lc 1) and the bush (lc 2): its edge against the road a wall of undergrowth, tree ferns, wild banana, and the blankets
//     of the climbing vine (Merremia peltata, the lime-green vine that smothers the forest edges and the clearings of Upolu) over the shrubs;
//   - the open ground (lc 0) and the villages (lc 3, or a house of OpenStreetMap within 30 m): gardens beside the houses, banana and
//     breadfruit, a few clumps of fern and bush between them;
//   - the two car parks OpenStreetMap maps by the road (amenity=parking), empty; the hedges (barrier=hedge) are js/world-zivice.js';
//   - OpenStreetMap's houses (def.bld) as the houses of a Samoan village (one storey of painted block walls on a raised concrete floor, a low
//     hipped roof of corrugated iron) instead of the shared world's alpine huts (below, »houses«),
//     within NEAR m of the road with windows, doors, verandas, posts and a sheeted roof (»fine«);
//   - the shared dwarf pine and juniper mats become leafy bushes, and by the houses coconut palms (L.treeGeo, L.tree); no big grey boulders
//     but on bare ground (L.noRockLC);
//   - the tall trees of the rain forest with buttressed pale trunks and layered crowns of leaves instead of the shared round tree (forestGeo);
//   - behind that edge, 14-36 m from the road where the land cover is forest or bush, a second, denser band: the vine's big blankets, tree
//     ferns, wild banana and the pioneer trees of the secondary forest with their flat umbrella crowns over it (albizia and Macaranga:
//     an assumption by the forest's kind, ESA WorldCover gives no species);
//   - the sea seen from the ridge (the far terrain's wet nodes, def.farDem.lake): the deep blue of open water instead of the default grey-blue,
//     and the coast below the road by OpenStreetMap (tools/vaoala/obala.py): the reef flat (natural=reef) pale turquoise, the surf on its edge
//     white-grey, the shallow water inshore (within 300 m of natural=coastline) lighter, the mangroves (wetland=mangrove) dark green.
// Where each plant stands is not the real place of a plant: they are spread by the land cover, the slope and a hash, as the shared world's
// trees are. Drawn only into the scenery chunks the shared world already fills (no new chunks); the shared ground-shadow pass adds a
// few footprint strips under the mounds (perf on the phone budget within tests/golden/perf.json; no draw call added).
// Data: © OpenStreetMap contributors, ODbL 1.0; ESA WorldCover 2021, CC BY 4.0; Copernicus DEM GLO-30 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.vaoala) return;
  const API = World.api, L = API.PL_LOOK.vaoala;
  const { caGround, caSlope, clamp, cyl, ico, lerp, puff, rpHash, vrLC, vrLCf, vrNear } = API;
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

  // more of OpenStreetMap's own, in the frame of def.bld (read anew on 24. 12. 2026; until then these stood 1-3 m south of the map): the two shade houses of the market garden behind the produce shops of Letava
  // (landuse=greenhouse_horticulture, ~26 x 6 m each), the two produce shops (shop=greengrocer: their stalls go between the shop and the
  // road; the shops themselves are the shared world's houses), the village's court in Vaoala (leisure=pitch, sport=basketball) and the
  // three rows of trees (natural=tree_row; OpenStreetMap gives no species: breadfruit, the common shade tree of the villages, an assumption)
  const SHADE = [[-82.1, 289.6, -56.4, 275.5, -53.2, 281.2, -78.9, 295.4], [-85.7, 283.3, -60.0, 269.1, -56.7, 274.9, -82.5, 289.1]];
  const SHOPS = [[-89.8, 289.0], [-103.2, 300.5]];
  const COURT = [-371.8, 609.4, -333.0, 625.3, -339.2, 640.4, -378.1, 624.5];
  const ROWS = [[-221.4, 529.2, -242.3, 576.3], [-288.9, 512.3, -298.4, 543.8], [-298.5, 481.9, -315.7, 544.8, -310.6, 561.3]];
  // the two car parks (amenity=parking, ways 1458857455 and 1480468707): no surface is mapped, so gravel (an assumption), no lines, no cars
  const PARKS = [[-280.5, 566.1, -261.5, 578.1, -267.8, 588.0, -286.8, 575.9], [-369.3, 323.2, -358.6, 314.7, -350.6, 329.6, -357.5, 334.1]];
  const box = World.box;

  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  // the ground: about a tenth of the satellite's cells near the road (def.col) are white with cloud, which left the grass pale as chalk above
  // Vaoala: their brightness is held to that of the clear cells' median; and the plots of the villages (lc 3) are lawn between the
  // houses, not grey yard (the houses, car parks and side roads are drawn as shapes of their own; the lawn: an assumption, no source by plot)
  L.satL = 0.4;
  const gcol0 = L.gcol;
  L.gcol = function (x, z, A, c, dd) {
    if (gcol0) gcol0(x, z, A, c, dd);
    const vi = vrLCf(x, z, 3) * 0.6; if (vi <= 0) return;
    for (let k = 0; k < 3; k++) c[k] = lerp(c[k], (L.grass[k] + L.grassDry[k]) / 2, vi);
  };

  const FERN = [0.17, 0.33, 0.11], FERN2 = [0.29, 0.44, 0.16], TRUNK = [0.24, 0.17, 0.12], VINE = [0.3, 0.47, 0.13], VINE2 = [0.23, 0.4, 0.11];
  const BAN = [0.2, 0.37, 0.12], BAN2 = [0.35, 0.47, 0.18], BANDRY = [0.55, 0.47, 0.26], STEM = [0.44, 0.5, 0.26];
  const BREAD = [0.13, 0.31, 0.1], BUSH = [0.16, 0.34, 0.11], CROTON = [[0.62, 0.16, 0.1], [0.78, 0.6, 0.12], [0.22, 0.4, 0.14], [0.55, 0.3, 0.1]];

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
  // the plant of its true species (js/world-vrste.js: leaves near the camera, its picture far off); false where that is switched off: the shape below
  const vrsta = (v, x, y, z, r, h, c) => !!(World.vrste && World.vrste.posadi && World.vrste.posadi(v, x, y, z, r, h, c));
  function treeFern(g, x, y, z, h, r, q) {   // a tree fern: a thin dark trunk, a crown of nine fronds
    if (vrsta('praprot', x, y - 0.1, z, r, h + 0.5, [0.21, 0.39, 0.13])) return;
    cyl(g, x, y - 0.2, z, 0.11, h + 0.2, 4, TRUNK, null, 0.09);
    for (let k = 0; k < 9; k++) frond(g, x, y + h, z, (k + q) / 9 * 6.283, r * (0.75 + 0.45 * rpHash(k, q * 97)), 0.3, 0.2 + 0.25 * rpHash(k, q * 43), r * (0.3 + 0.3 * rpHash(k, q * 71)), FERN, FERN2);
  }
  // a banana plant: the green pseudostem, five to seven long paddle leaves, no two alike: the young ones short and upright, the old ones long and
  // hanging, one of them dry and torn (seventh round: six equal leaves in one light green stood on every lawn as the same star)
  function banana(g, x, y, z, h, q, wild) {
    if (vrsta('banana', x, y - 0.1, z, 1.8 + 0.3 * rpHash(5, q * 31), h + 0.7, [0.23, 0.39, 0.14])) return;
    cyl(g, x, y - 0.2, z, 0.13, h + 0.2, 4, STEM, null, 0.1);
    const n = 5 + Math.floor(rpHash(Math.round(q * 977), 3) * (API.LOD.tier === 0 ? 1.4 : 2.99)), tone = 0.86 + 0.28 * rpHash(Math.round(q * 977), 5);
    for (let k = 0; k < n; k++) { const age = rpHash(k, q * 31), dry = k === n - 1 && (wild || q > 3), cb = dry ? BANDRY : sh(BAN, tone), ct = dry ? BANDRY : sh(mix(BAN, BAN2, 0.3 + 0.7 * age), tone);
      frond(g, x, y + h, z, (k + 0.7 * rpHash(k, q * 57)) / n * 6.283 + q, 1.25 + 0.95 * age, 0.26 + 0.12 * age, 0.85 - 0.5 * age, dry ? 1.5 : -0.35 + 1.35 * age, cb, ct); }
  }
  // leaves over a clump (centre x, y, z, radius r, flattened by sy): n kites lying on its upper side, tipped out of it, light and dark, so that
  // the crown's outline is broken and it reads as foliage; spread evenly (the golden angle), hl and hw a leaf's half length and half width
  // (the leaves low on the side turned away from the road stand behind their own clump: left out, unless the road comes round within 60 m on that side)
  function leaves(g, x, y, z, r, sy, n, hl, hw, c0, c1, r_) {
    const inn = [x, y - r * sy, z], a0 = r_() * 6.283, nr = vrNear(x, z).i; let ax = 0, az = 0;
    if (nr >= 0) { const dx = x - T.px[nr], dz = z - T.pz[nr], d = Math.hypot(dx, dz) || 1; if (!seen(x, z, dx / d, dz / d, 3600, 2)) { ax = dx / d; az = dz / d; } }
    if (API.LOD.tier === 0) { n = Math.ceil(n * 0.55); hl *= 1.25; hw *= 1.25; }   // (NIZKA, the phone's budget: fewer, larger leaves)
    for (let k = 0; k < n; k++) {
      const u = 1 - (k + 0.5) / n * 1.15, w = Math.sqrt(Math.max(0, 1 - u * u)), a = a0 + k * 2.39996, c = Math.cos(a), s = Math.sin(a), f = 0.9 + 0.2 * r_(), hk = 0.75 + 0.5 * r_();
      const px = x + c * w * r * f, py = y + u * r * sy * f, pz = z + s * w * r * f, tw = (r_() - 0.5) * 1.6, ca = Math.cos(a + tw), sa = Math.sin(a + tw), L1 = hl * hk, W1 = hw * hk;
      const mt = r_(); if (u < 0.42 && c * ax + s * az > 0.2) continue;
      const dy = L1 * (0.25 - 0.75 * w), col = mix(c0, c1, mt), sd = 0.8 + 0.25 * (u * 0.5 + 0.5), ct = sh(col, sd * 1.12), cb = sh(col, sd * 0.86);
      const B = [px - ca * L1 * 0.7, py - dy * 0.5, pz - sa * L1 * 0.7], E = [px + ca * L1, py + dy, pz + sa * L1], M = [px - sa * W1, py + 0.12 * hl, pz + ca * W1], N = [px + sa * W1, py + 0.12 * hl, pz - ca * W1];
      g.triO(B, M, E, cb, inn, col, ct); g.triO(B, N, E, cb, inn, col, ct);
    }
  }
  const BREAD2 = [0.22, 0.42, 0.13];
  function breadfruit(g, x, y, z, q, r_) {   // a breadfruit tree: a short trunk, a broad dark crown of four clumps under big lobed leaves
    cyl(g, x, y - 0.2, z, 0.22, 4, 5, TRUNK, null, 0.15);
    const R = 2.2 + 0.7 * q, a0 = q * 9;
    puff(g, x, y + 6, z, R, 0.8, BREAD, r_, 0.25, 0.55, 1.15); leaves(g, x, y + 6, z, R, 0.8, 26, 0.75, 0.36, BREAD, BREAD2, r_);
    if (API.LOD.tier > 0) {   // (SREDNJA and VISOKA: six smaller clumps at uneven heights under more leaves; four big ones showed their facets and cast one polygon)
      for (let k = 0; k < 6; k++) { const f = rpHash(k, q * 53), a = a0 + (k + 0.6 * f) * 1.047, d = R * (0.7 + 0.35 * rpHash(k, q * 37)), rr = R * (0.46 + 0.2 * f), h = 4.1 + 1.5 * rpHash(k, q * 91), cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d;
        puff(g, cx, y + h, cz, rr, 0.78, BREAD, r_, 0.3, 0.5, 1.05); leaves(g, cx, y + h, cz, rr, 0.8, 18, 0.62, 0.3, BREAD, BREAD2, r_); }
      return;
    }
    for (let k = 0; k < 3; k++) { const a = a0 + k * 2.094, d = R * 0.85, h = 4.5 + 0.8 * rpHash(k, q * 53), cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d;
      puff(g, cx, y + h, cz, R * 0.8, 0.75, BREAD, r_, 0.25, 0.5, 1.05); leaves(g, cx, y + h, cz, R * 0.8, 0.75, 18, 0.7, 0.34, BREAD, BREAD2, r_); }
  }
  const BARK = [0.62, 0.6, 0.52], CANOPY = [0.16, 0.34, 0.11], CANOPY2 = [0.22, 0.4, 0.13];
  function pioneer(g, x, y, z, h, q, r_, n) {   // a pioneer tree of the secondary forest: a tall thin pale trunk, n (two or three) flat tiers of an umbrella crown
    cyl(g, x, y - 0.2, z, 0.16, h + 0.2, 4, BARK, null, 0.11);
    const col = mix(CANOPY, CANOPY2, q), R = 1.9 + 0.9 * q;
    for (let k = 0; k < n; k++) { const a = q * 11 + k * 6.283 / n, d = R * 0.75, cy = y + h + 0.2 + 0.5 * k, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d;
      puff(g, cx, cy, cz, R, 0.36, col, r_, 0.25, 0.55, 1.1); leaves(g, cx, cy, cz, R, 0.36, 8, 0.7, 0.36, col, CANOPY2, r_); }
  }
  function vine(g, x, y, z, r, q, r_, far) {   // the vine's blanket over the bush: a low mound of two or three uneven humps under broad heart-shaped leaves (far: the second band, fewer and larger leaves)
    const n = !far && r > 2.6 ? 3 : 2, col = mix(VINE, VINE2, q);
    for (let k = 0; k < n; k++) { const a = q * 17 + k * 6.283 / n, d = r * 0.42, rr = r * (0.72 - 0.12 * k), cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = caGround(cx, cz) + rr * 0.12, f = 0.62 + 0.2 * rpHash(k, q * 71);
      puff(g, cx, cy, cz, rr, f, VINE2, r_, 0.3, 0.45, 0.95); leaves(g, cx, cy, cz, rr, f, Math.round(far ? 7 + rr * 3.6 : 9 + rr * 6), far ? 0.66 : 0.5, far ? 0.46 : 0.35, VINE2, col, r_); }
  }
  function shrub(g, x, y, z, r, r_) {   // a bush of the open ground: one low clump under small leaves
    puff(g, x, y + r * 0.3, z, r, 0.75, BUSH, r_, 0.3, 0.5, 1.05); leaves(g, x, y + r * 0.3, z, r, 0.75, 26, 0.34, 0.18, BUSH, [0.28, 0.46, 0.15], r_);
  }
  const GRASS = [[0.28, 0.46, 0.15], [0.36, 0.5, 0.18], [0.22, 0.4, 0.13]];
  function tuft(g, x, y, z, h, q) {   // a tuft of tall grass or low fern: six blades fanning out
    for (let k = 0; k < 6; k++) { const a = (k + q) * 1.047 + rpHash(k, q * 131) * 0.6, c = Math.cos(a), s = Math.sin(a), l = h * (0.55 + 0.35 * rpHash(k, q * 61)), w = 0.12, col = GRASS[(k + Math.floor(q * 3)) % 3];
      leafTri(g, [x - s * w, y - 0.05, z + c * w], [x + s * w, y - 0.05, z - c * w], [x + c * l, y + h * (0.6 + 0.4 * rpHash(k, q * 17)), z + s * l], sh(col, 0.7), sh(col, 1.1)); }
  }

  const CLOTH = [0.17, 0.26, 0.19], CLOTH2 = [0.2, 0.29, 0.215], POST = [0.6, 0.595, 0.58], SEAM = [0.4, 0.43, 0.4], CONC = [0.62, 0.6, 0.56], PAINT = [0.86, 0.85, 0.82];
  const AWN = [[0.2, 0.42, 0.66], [0.72, 0.2, 0.16]], WOOD = [0.5, 0.36, 0.22], FRUIT = [[0.86, 0.76, 0.2], [0.42, 0.6, 0.16], [0.42, 0.3, 0.18], [0.5, 0.36, 0.3]];
  // a quad seen from both sides (the shade cloth: the camera sees its roof from the hill above and its underside from the road)
  function quad2(g, a, b, c, d, col) { g.tri(a, b, c, col, col, col); g.tri(a, c, d, col, col, col); g.tri(a, c, b, col, col, col); g.tri(a, d, c, col, col, col); }
  // a shade house: steel posts every ~4 m, a flat roof and the sides of green shade cloth down to ~0.4 m above the ground
  function shadeHouse(get, p, clear) {
    const A = [p[0], p[1]], B = [p[2], p[3]], D = [p[6], p[7]], ux = B[0] - A[0], uz = B[1] - A[1], vx = D[0] - A[0], vz = D[1] - A[1];
    const nu = Math.max(1, Math.round(Math.hypot(ux, uz) / 4)), nv = Math.max(1, Math.round(Math.hypot(vx, vz) / 3)), H = 2.6;
    const P = (i, j) => [A[0] + ux * i / nu + vx * j / nv, A[1] + uz * i / nu + vz * j / nv];
    const top = (x, z) => caGround(x, z) + H; let n = 0;   // (the roof follows the slope, 2.6 m above the ground at each post: a flat one at the lowest corner's height sank into the rising ground)
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const [ax, az] = P(i, j), [bx, bz] = P(i + 1, j), [cx, cz] = P(i + 1, j + 1), [dx, dz] = P(i, j + 1), mx = (ax + cx) / 2, mz = (az + cz) / 2;
      if (!clear(mx, mz, 1.2)) continue; const g = get(mx, mz); if (!g) continue; n++;
      // (the cloth hangs between its posts, darker in the hollow where dust and leaves gather, a strip a little apart in tone; a wire's pale line over each seam: one flat green sheet before)
      const w = sh(i % 2 ? CLOTH : CLOTH2, 0.92 + 0.16 * rpHash(i + 3, j + 17)), dk = sh(w, 0.78), M = [mx, top(mx, mz) - 0.22 - 0.16 * rpHash(i + 11, j + 5), mz], Q = [[ax, top(ax, az), az], [bx, top(bx, bz), bz], [cx, top(cx, cz), cz], [dx, top(dx, dz), dz]];
      for (let e = 0; e < 4; e++) { const a = Q[e], b = Q[(e + 1) % 4]; g.tri(a, b, M, w, w, dk); g.tri(b, a, M, w, w, dk); }
      const wx = ux / (Math.hypot(ux, uz) || 1) * 0.06, wz = uz / (Math.hypot(ux, uz) || 1) * 0.06, up = (p, e) => [p[0] + wx * e, p[1] + 0.03, p[2] + wz * e];
      leafTri(g, up(Q[0], -1), up(Q[0], 1), up(Q[3], 1), SEAM, SEAM); leafTri(g, up(Q[0], -1), up(Q[3], 1), up(Q[3], -1), SEAM, SEAM);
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
  // a garden's croton: a low green bush with a few coloured leaves standing out of it (a plain red or yellow ball read as a painted boulder)
  function croton(g, x, y, z, q, r_) {
    puff(g, x, y + 0.36, z, 0.5, 0.9, [0.2, 0.38, 0.13], r_, 0.3, 0.55, 1.05);
    for (let k = 0; k < 8; k++) { const col = CROTON[Math.floor(rpHash(k, q * 977) * 4)]; frond(g, x, y + 0.45, z, (k + q) / 8 * 6.283, 0.8 + 0.25 * rpHash(k, q * 331), 0.17, 0.5, -0.1 - 0.25 * (k % 2), sh([0.24, 0.42, 0.14], 0.9), sh(col, 0.85)); }
  }
  // a car park: its outline draped over the ground in cells of ~1.5 m; the gravel worn pale and dark in patches, its edge frayed and running out
  // into the grass (one even tone with a ruler's edge before)
  function park(get, p) {
    const nu = Math.max(2, Math.ceil(Math.hypot(p[2] - p[0], p[3] - p[1]) / 1.5)), nv = Math.max(2, Math.ceil(Math.hypot(p[6] - p[0], p[7] - p[1]) / 1.5));
    const g = get((p[0] + p[4]) / 2, (p[1] + p[5]) / 2); if (!g) return 0;
    const P = (i, j) => { const e = i === 0 || i === nu || j === 0 || j === nv, h = rpHash(i * 13 + 5, j * 7 + 11), u = clamp(i / nu + (i === 0 ? 1 : i === nu ? -1 : 0) * h * 0.5 / nu, 0, 1), v = clamp(j / nv + (j === 0 ? 1 : j === nv ? -1 : 0) * h * 0.5 / nv, 0, 1);
      const x = lerp(lerp(p[0], p[2], u), lerp(p[6], p[4], u), v), z = lerp(lerp(p[1], p[3], u), lerp(p[7], p[5], u), v), w = 0.5 + 0.5 * Math.sin(x * 0.55 + 1.3 * Math.sin(z * 0.37)) * Math.sin(z * 0.48 + 0.9);
      const c0 = sh(mix([0.4, 0.37, 0.32], [0.48, 0.45, 0.4], w), 0.94 + 0.12 * h);
      return { p: [x, caGround(x, z) + (e ? 0.03 : 0.07), z], c: e ? mix(c0, [0.27, 0.34, 0.16], 0.6 + 0.3 * h) : c0 }; };
    const up3 = (a, b, c) => { const n = (b.p[2] - a.p[2]) * (c.p[0] - a.p[0]) - (b.p[0] - a.p[0]) * (c.p[2] - a.p[2]); if (n >= 0) g.tri(a.p, b.p, c.p, a.c, b.c, c.c); else g.tri(a.p, c.p, b.p, a.c, c.c, b.c); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); up3(a, b, c); up3(a, c, d); }
    return 1;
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

  /* ---- the villages' own plants instead of the shared world's (second round, 25. 12. 2026) ---- */
  // no boulders and crags on the lawns, in the forest and the bush: the soil of Upolu's north slope is deep there and OpenStreetMap maps no
  // rock (natural=bare_rock, scree, stone) anywhere round the road; the crags on bare ground (lc 4 up) stay
  L.noRockLC = [0, 1, 2, 3];
  // the roofs' iron as it weathers: the same four paints (bare, red, blue, green), duller than fresh paint
  L.roofs = [[0.55, 0.56, 0.56], [0.42, 0.25, 0.2], [0.3, 0.38, 0.45], [0.33, 0.42, 0.34]];
  // the shared dark mats (the mountain passes' dwarf pine and juniper) become leafy garden and wayside bushes, and here and there by the
  // houses a coconut palm (the species and the places: an assumption; ESA WorldCover gives only the land cover)
  function tube(b, a, e, ra, rb, n, col) {   // a slim tube from a to b, n sides
    const lo = [], hi = [], inn = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2];
    for (let k = 0; k < n; k++) { const an = k / n * 6.283, c = Math.cos(an), w = Math.sin(an); lo.push(b.v(a[0] + c * ra, a[1], a[2] + w * ra, c, 0, w, sh(col, 0.85))); hi.push(b.v(e[0] + c * rb, e[1], e[2] + w * rb, c, 0, w, col)); }
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.t(lo[k], lo[j], hi[j], inn); b.t(lo[k], hi[j], hi[k], inn); }
  }
  function blade(b, x, y, z, a, len, rise, fall, wd, cb, ct) {   // a frond or a leaf, both its faces, lit from above
    const c = Math.cos(a), w = Math.sin(a), mx = x + c * len * 0.5, mz = z + w * len * 0.5, my = y + rise;
    const i0 = b.v(x, y, z, 0, 1, 0, cb), i1 = b.v(mx - w * wd, my, mz + c * wd, -w * 0.3, 0.95, c * 0.3, cb), i2 = b.v(mx + w * wd, my, mz - c * wd, w * 0.3, 0.95, -c * 0.3, cb), i3 = b.v(x + c * len, y + rise - fall, z + w * len, c * 0.3, 0.95, w * 0.3, ct);
    for (const e of [1, -1]) { const inn = [mx, my - e * 5, mz]; b.t(i0, i1, i3, inn); b.t(i0, i3, i2, inn); }
  }
  function bushGeo() {   // unit height and width: two light clumps, broad leaves standing out of them
    const b = new API.AB(), R = API.rng(8101);
    for (const [x, y, z, r, c] of [[0.1, 0.4, 0.04, 0.33, [0.28, 0.45, 0.15]], [-0.2, 0.3, -0.14, 0.27, [0.34, 0.5, 0.18]]]) API.aPuff(b, x, y, z, r, 1.3, c, R, 0.35, 0.55, 1.15);
    for (let k = 0; k < 7; k++) blade(b, 0, 0.5, 0, k / 7 * 6.283 + R() * 0.5, 0.38 + R() * 0.12, 0.34 + R() * 0.12, 0.3, 0.09, [0.26, 0.43, 0.14], [0.44, 0.58, 0.22]);
    return b.geometry();
  }
  function palmGeo() {   // unit height: a slim leaning trunk, twelve arching fronds, the dark cluster of nuts under them
    const b = new API.AB(), R = API.rng(8111), P = [[0, -0.02, 0], [0.03, 0.36, 0], [0.08, 0.66, 0], [0.13, 0.92, 0]];
    for (let k = 0; k < 3; k++) tube(b, P[k], P[k + 1], 0.024 - k * 0.003, 0.021 - k * 0.003, 4, [0.56, 0.52, 0.45]);
    API.aPuff(b, 0.13, 0.89, 0, 0.035, 0.9, [0.38, 0.36, 0.13], R, 0.3, 0.7, 1);
    for (let k = 0; k < 12; k++) blade(b, 0.13, 0.92, 0, k / 12 * 6.283 + R() * 0.35, 0.42 + R() * 0.12, 0.02 + R() * 0.05, 0.1 + R() * 0.12, 0.042, k % 2 ? [0.24, 0.4, 0.13] : [0.3, 0.46, 0.16], [0.46, 0.5, 0.22]);
    return b.geometry();
  }
  // the rain forest's tall tree instead of the shared one, whose crown was six smooth balls (fourth round, 29. 12. 2026): a pale trunk on buttress
  // roots, forking under an uneven, layered crown of clumps with their undersides in shade, and over them sprays of leaves standing out of the
  // outline (ESA WorldCover gives the forest, not its species: the form of an evergreen broadleaf, an assumption). Unit height; one kind, so
  // it takes the shared tree's place in the same draw calls
  // farther off, above NIZKA, two lighter shapes of the same tree (K1228: 1008 indices at every distance were too slow at 820 m): the trunk and the
  // clumps as they are, each corner's three sprays one broad one (past FAR_D[1] on every other corner), without the buttresses and, past
  // FAR_D[1], the branches the crown hides. Their vertices stand behind the full shape's in the same attributes, only the index differs (farForest)
  const FAR_D = [60, 110];   // (m)
  function forestGeo() {   // (every spray starts at a corner of its clump, so the shared far shape on NIZKA, treeLod, takes a clump and its sprays as one)
    const b = new API.AB(), R = API.rng(8123), low = API.LOD.tier === 0, bark = [0.45, 0.41, 0.34], C = [[0.02, 0.86, -0.02, 0.22], [0.2, 0.74, 0.08, 0.2], [-0.18, 0.76, 0.12, 0.2], [-0.02, 0.69, -0.2, 0.2]];
    tube(b, [0, -0.02, 0], [0, 0.56, 0], 0.026, 0.015, low ? 4 : 5, bark);
    const F = [b.I.slice(), b.I.slice()], late = [];   // (the lighter shapes' faces: the trunk)
    if (!low) for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4, c = Math.cos(a), w = Math.sin(a), i0 = b.v(c * 0.075, -0.02, w * 0.075, -w, 0.2, c, sh(bark, 0.8)), i1 = b.v(0, -0.02, 0, -w, 0.2, c, sh(bark, 0.7)), i2 = b.v(c * 0.015, 0.11, w * 0.015, -w, 0.2, c, bark); for (const e of [1, -1]) b.t(i0, i1, i2, [w * e, 0.03, -c * e]); }
    const i1 = b.I.length;
    for (const k of low ? [] : [1, 2, 3]) tube(b, [0, 0.46, 0], [C[k][0] * 0.8, C[k][1] - 0.06, C[k][2] * 0.8], 0.013, 0.008, 3, bark);
    F[0].push(...b.I.slice(i1));
    C.forEach(([x, y, z, r], k) => {
      const c0 = [0.12 + 0.02 * (k % 3), 0.255 + 0.025 * (k % 3), 0.09], c1 = [0.24, 0.41, 0.14], sy = 0.62, v0 = b.P.length / 3, i2 = b.I.length;
      API.aPuff(b, x, y, z, r, sy, c0, R, 0.3, 0.5, 1.05); for (const f of F) f.push(...b.I.slice(i2));
      for (let i = 0; i < 12; i++) {   // (from a corner two or three leafy sprays fan out over the clump and past its outline)
        const V = API.ICO_V[i], P = b.P.slice((v0 + i) * 3, (v0 + i) * 3 + 3); if (V[1] < -0.6 || Math.hypot(P[0], P[2]) < 0.09 && V[1] < 0.5) continue;
        const a = Math.atan2(V[2], V[0]), m = low ? 1 : 3; if (!low) late.push([P, V, a, c0, c1, [x, y - r * sy * 2, z], (i + k) % 2]);
        for (let j = 0; j < m; j++) {
          const t = a + (j - (m - 1) / 2) * 1.5 + (R() - 0.5) * 0.9, l = 0.1 * (0.75 + 0.5 * R()) * (low ? 1.25 : 1), wd = l * 0.36, c = Math.cos(t), d = Math.sin(t), w = Math.hypot(V[0], V[2]), dy = l * (0.35 - 0.75 * w), col = mix(c0, c1, 0.25 + 0.75 * R()), n = [V[0] * 0.6, 0.75, V[2] * 0.6];
          const B = b.v(P[0], P[1], P[2], ...n, sh(col, 0.75)), M = b.v(P[0] + c * l * 0.5 - d * wd, P[1] + dy * 0.3 + 0.008, P[2] + d * l * 0.5 + c * wd, ...n, col), N = b.v(P[0] + c * l * 0.5 + d * wd, P[1] + dy * 0.3 + 0.008, P[2] + d * l * 0.5 - c * wd, ...n, col), E = b.v(P[0] + c * l, P[1] + dy, P[2] + d * l, ...n, sh(col, 1.15)), inn = [x, y - r * sy * 2, z];
          b.t(B, M, E, inn); b.t(B, N, E, inn);
        }
      }
    });
    if (low) return b.geometry();
    const nF = b.I.length;
    for (const [P, V, a, c0, c1, inn, odd] of late) {
      const i = b.I.length, l = 0.128, wd = l * 0.62, c = Math.cos(a), d = Math.sin(a), w = Math.hypot(V[0], V[2]), dy = l * (0.35 - 0.75 * w), col = mix(c0, c1, 0.62), n = [V[0] * 0.6, 0.75, V[2] * 0.6];
      const B = b.v(P[0], P[1], P[2], ...n, sh(col, 0.75)), M = b.v(P[0] + c * l * 0.5 - d * wd, P[1] + dy * 0.3 + 0.008, P[2] + d * l * 0.5 + c * wd, ...n, col), N = b.v(P[0] + c * l * 0.5 + d * wd, P[1] + dy * 0.3 + 0.008, P[2] + d * l * 0.5 - c * wd, ...n, col), E = b.v(P[0] + c * l, P[1] + dy, P[2] + d * l, ...n, sh(col, 1.15));
      b.t(B, M, E, inn); b.t(B, N, E, inn); const f = b.I.slice(i); F[0].push(...f); if (odd) F[1].push(...f);
    }
    b.I.length = nF; const g = b.geometry(); g.userData.far = F; return g;
  }
  // the forest tree's chunks in their lighter shapes, by the distance of the chunk's nearest tree, swapped in place before each picture as the low
  // tier's treeLod does (js/world-prelaz.js): no new draw calls. No camera (World.update(W, 0, null), the world test's pose): every chunk as built
  function farForest(root, out) {
    if (!root || !out || !out.dyn || API.LOD.tier === 0) return 0;
    const L = [], ix = new Map();
    for (const m of root.children) {
      const F = m.isInstancedMesh && m.count && m.userData.tb && m.userData.tb.userData.far, g = m.geometry; if (!F || g.attributes.position !== m.userData.tb.attributes.position) continue;
      if (!ix.has(F)) ix.set(F, F.map((f) => new THREE.BufferAttribute(new Uint16Array(f), 1)));
      const G = [g, ...ix.get(F).map((q) => API.ownRnd(() => { const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(q); h.boundingSphere = g.boundingSphere; h.boundingBox = g.boundingBox; return h; }))];
      let gone = false; const free = () => { if (gone) return; gone = true; for (const h of G) h.dispose(); gone = false; }; for (const h of G) h.addEventListener('dispose', free);   // (Render frees what hangs in the scenery: the other shapes go with it)
      const a = m.instanceMatrix.array, xz = new Float32Array(m.count * 2); let cx = 0, cz = 0, rr = 0;
      for (let k = 0; k < m.count; k++) { cx += xz[k * 2] = m.position.x + a[k * 16 + 12]; cz += xz[k * 2 + 1] = m.position.z + a[k * 16 + 14]; }
      cx /= m.count; cz /= m.count; for (let k = 0; k < m.count; k++) rr = Math.max(rr, Math.hypot(xz[k * 2] - cx, xz[k * 2 + 1] - cz));
      L.push({ m, G, xz, cx, cz, rr });
    }
    const nearer = (c, d, x, z) => { const e = Math.hypot(c.cx - x, c.cz - z); if (e < d - c.rr) return true; if (e >= d + c.rr) return false;
      for (let k = 0; k < c.xz.length; k += 2) { const p = c.xz[k] - x, q = c.xz[k + 1] - z; if (p * p + q * q < d * d) return true; } return false; };
    const prev = out.dyn.afterCam, pose = out.dyn.ext;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); const x = cam.position.x, z = cam.position.z;
      for (const c of L) { const g = c.G[nearer(c, FAR_D[0], x, z) ? 0 : nearer(c, FAR_D[1], x, z) ? 1 : 2]; if (c.m.geometry !== g) c.m.geometry = g; } };
    out.dyn.ext = (t, car, cam, race) => { if (pose) pose(t, car, cam, race); if (!cam) for (const c of L) c.m.geometry = c.G[0]; };
    return L.length;
  }
  let HG = null;   // (the houses in a 32 m grid: made in L.pre)
  const houseBy = (x, z) => { let d = 1e9; if (HG) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of HG.get((Math.floor(x / 32) + a) + ',' + (Math.floor(z / 32) + c)) || []) d = Math.min(d, Math.hypot(b.x - x, b.z - z) - Math.max(b.L, b.W) / 2); return d; };
  L.treeGeo = () => { const G = [bushGeo(), palmGeo(), forestGeo()]; G.forEach((g, i) => { g.userData.vaoala = i; }); G[1].userData.open = true; return G; };   // (open: the palm's single fronds cast whole, without the leaf holes of a closed crown, js/render-senca.js)
  // the plants' shadows on NIZKA (the shared world's coarse copies, js/world.js treeShadow, are one four-sided diamond for every kind: big squares
  // on the lawns and across the road): a shape of this road's own for each kind, 7-20 faces, on the same instances and in the same draw
  // calls: the bush and the tall tree an uneven many-cornered bowl (the crown's lower half, its outline from above the same), the palm a star of narrow fronds
  const SHADE_GEO = [];
  function shadeGeo(kind) {
    if (SHADE_GEO[kind]) return SHADE_GEO[kind];
    const R = API.rng(8200 + kind), P = [], I = [];
    if (kind === 1) { for (let k = 0; k < 10; k++) { const a = (k + 0.5 * R()) / 10 * 6.283, c = Math.cos(a), w = Math.sin(a), l = 0.4 + 0.14 * R(), i = P.length / 3, y = 0.92 + 0.03 * R(), d = 0.05;
      P.push(0.13, 0.92, 0, 0.13 + c * l * 0.5 - w * d, y, w * l * 0.5 + c * d, 0.13 + c * l * 0.5 + w * d, y, w * l * 0.5 - c * d, 0.13 + c * l, y - 0.1, w * l); I.push(i, i + 1, i + 3, i, i + 3, i + 2); } }
    else { const n = kind === 2 ? 11 : 7, rm = kind === 2 ? 0.37 : 0.42, y0 = kind === 2 ? 0.58 : 0, yw = kind === 2 ? 0.8 : 0.5;
      P.push(0, y0, 0); for (let k = 0; k < n; k++) { const a = (k + 0.45 * R()) / n * 6.283, r = rm * (k % 2 ? 0.76 + 0.14 * R() : 0.98 + 0.16 * R()); P.push(Math.cos(a) * r, yw + (R() - 0.5) * 0.08, Math.sin(a) * r); }
      for (let k = 0; k < n; k++) { I.push(1 + k, 1 + (k + 1) % n, 0); } }
    return SHADE_GEO[kind] = { P: new THREE.Float32BufferAttribute(P, 3), I: new THREE.BufferAttribute(new Uint16Array(I), 1) };
  }
  function ownShade(root) {
    let n = 0; const by = new Map(); for (const m of root.children) if (m.isInstancedMesh && m.userData.tb && m.userData.tb.userData.vaoala != null) by.set(m.instanceMatrix, m.userData.tb.userData.vaoala);
    for (const m of root.children) if (m.isInstancedMesh && !m.visible && m.castShadow && by.has(m.instanceMatrix)) { const S = shadeGeo(by.get(m.instanceMatrix)); m.geometry.setAttribute('position', S.P); m.geometry.setIndex(S.I); n++; }
    return n;
  }
  L.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (sp === 0) return [own + 2, hgt, wid, col];   // (the forest's tall trees)
    if (sp !== 1 && sp !== 2) return [sp, hgt, wid, col];
    const d = houseBy(x, z), yard = c === 3 || d < 22;
    if (yard && r4 < 0.24) { if (d < 3.5 || vrNear(x, z).dd < 4.5) return null; return [own + 1, 8.5 + r2 * 6, 6.4 + r3 * 2.4, [0.92 + r3 * 0.16, 0.94 + r2 * 0.12, 0.92]]; }
    if (yard && r4 < 0.6) return null;   // (the mown lawn between the houses)
    if ((c === 1 || c === 2) && r4 < 0.88 && vrNear(x, z).dd > 14) return null;   // (in and behind the second band, which hides most of them)
    const w = 1.4 + r2 * 1.8; return [own, w * (0.5 + r4 * 0.35), w, [0.88 + r3 * 0.24, 0.92 + r2 * 0.14, 0.86 + r4 * 0.16]];
  };

  // room for them before the shared world spreads its trees, bushes and rocks (L.pre: exclusion circles over the shade houses and the court)
  const pre0 = L.pre;
  L.pre = function (o) {
    const r = pre0 ? pre0.call(this, o) : undefined;
    for (const b of o.blds) if (GROUNDS.some(p => Math.hypot(b.x - p[0], b.z - p[1]) < 5)) b.site = 1;
    HOUSES = o.blds.splice(0);   // (OpenStreetMap's houses, drawn by this file: L.extra; their exclusion circles the shared world has already pushed)
    // (the shared world knows a house as at most 34 x 20 m: the parts of a wing that reach past its circle keep the plants out too)
    for (const b of HOUSES) { const w = WING.get(b.x + ',' + b.z), c = Math.cos(b.ang), t = Math.sin(b.ang), R = Math.hypot(b.L, b.W) / 2 + 1.5; if (!w) continue;
      for (let i = 2; i < w.length; i += 4) for (let a = 0; a <= 8; a++) for (let e = 0; e <= 8; e++) { const u = w[i] + (a / 8 - 0.5) * w[i + 2], v = w[i + 1] + (e / 8 - 0.5) * w[i + 3]; if (Math.hypot(u, v) > R) o.exclPush(b.x + c * u - t * v, b.z + t * u + c * v, 2.6); } }
    HG = new Map(); for (const b of HOUSES) if (!b.site) { const key = Math.floor(b.x / 32) + ',' + Math.floor(b.z / 32); (HG.get(key) || HG.set(key, []).get(key)).push(b); }
    for (const p of SHADE.concat([COURT], PARKS)) { const ux = p[2] - p[0], uz = p[3] - p[1], vx = p[6] - p[0], vz = p[7] - p[1], nu = Math.ceil(Math.hypot(ux, uz) / 3), nv = Math.ceil(Math.hypot(vx, vz) / 3);
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) o.exclPush(p[0] + ux * i / nu + vx * j / nv, p[1] + uz * i / nu + vz * j / nv, 2.6); }
    return r;
  };

  // OpenStreetMap's houses (def.bld, the footprints the shared world keeps clear of the road, L.pre) as the houses of a Samoan village instead of
  // the shared world's alpine huts: one storey (OpenStreetMap gives no height or levels in Vaoala) of painted block walls with dark louvred
  // windows and a door, on a raised concrete floor (its plinth reaching down to the lowest corner on a slope), under a low hipped roof of
  // corrugated iron in the colours of PL_LOOK.vaoala.roofs (bare, red, blue, green) with its eaves out past the walls. The footprint is
  // OpenStreetMap's, its sides capped at 34 x 20 m as the shared world caps them. The walls are neutral and light (white, off-white, light
  // grey, pale cream; decision 8. 12., "cB"): a pastel only where a source shows one (OSM building:colour), and on 8. 12. none of the 991
  // buildings OpenStreetMap has around the road carries building:colour, so none is pastel. One shape per part for each of three proportions of length to width
  // (the footprint's area kept), written into the scenery chunks, which the shared world filled with its huts before: no draw calls of their own.
  let HOUSES = [];
  // a church the map gives behind the finish (building=church, way 1433887306, 25 x 16 m): white, its walls and roof higher than a
  // house's (OpenStreetMap gives no height: an assumption); no tower, no cross, no name (nothing of them on the map)
  const CHURCH = [-861.2, 1730.7];
  // the other big buildings OpenStreetMap maps by the road (the church at 806 m, the hall beside it, the school's long houses, the
  // hotel, the kindergarten): by their footprints alone a village house's height would leave them flat sheds; [x, z, walls, roof] as above
  const SITES = [[-256.2, 533.2, 1.7, 1.5], [-346.1, 611.3, 1.35, 1.3], [-891.9, 1462.1, 1.3, 1.3]];
  // the outlines OpenStreetMap draws with more than four corners (building=*, within 80 m of the road, read on 25. 12. 2026): def.bld keeps of each only the
  // rectangle round it, so an L or a T stood here as one big block. [x, z of the house in def.bld, then its wings: u, v (the wing's middle from the
  // house's, along and across the angle of def.bld), length, width, …], the largest wing first: the largest rectangles that fit in the outline, laid over each other
  const WINGS = [
    [-364.5, 347.8, -0.2, 2.6, 36.5, 9.5, 2.5, -1.1, 17.2, 17], [-891.9, 1462.1, 0.8, -1, 13, 23.1, -3.2, 6.1, 21, 8.9, 4.4, -2.5, 20.1, 6.1],
    [-349.3, 457.8, 0.7, 0.6, 19.3, 10.3, -5.3, -1.6, 7.2, 14.8, 3.2, 2.6, 5.3, 14.2], [-392.1, 391.3, -1.7, -0.8, 13.9, 18.1, 1.2, 2.9, 19.7, 10.7], [-383.3, 495.6, 0.3, 0.6, 15.5, 7.5, -3.6, 0.1, 7.7, 8.6],
    [-386.4, 509.8, -1.4, -0.2, 15.9, 9.6, 0.3, -0.6, 19.3, 6.9], [-409.3, 555, -1.7, -0.9, 17.3, 12.4, 1.2, 0.9, 23.1, 8.8, -3, 1.1, 8.3, 16.3],
    [-282.6, 598.3, 1.7, 7.4, 27.1, 8.6, -7.2, -0.4, 9.2, 24.1, 11.4, 0.3, 7.7, 22.7, -12.3, -6.8, 19.4, 6.2],
    [-248.9, 623.7, 8.2, -1.2, 18, 13.4, -7.4, 3.1, 28.7, 6.7, 9.2, -3.1, 20.1, 5.8, -15, 2.6, 13.5, 7.7], [-478.1, 646.8, 1.2, 0.2, 5.9, 7.8, -0.7, -1.5, 9.7, 4.5],
    [-576.7, 739.3, -1.6, 0.3, 15.7, 12.2, 0.8, -1.4, 20.4, 8.9], [-571.9, 788.3, 0.5, -0.7, 13.5, 14.6, 0.3, 2.5, 23, 8.3],
    [-549.3, 808.9, -1.7, 2.3, 12.8, 12.6, 0.6, 0.4, 17.4, 8.9, -2.1, -0.8, 7.5, 18.8, 2.3, 3.1, 20.7, 3.5], [-578.4, 859.1, -1.3, -1.9, 9.1, 12.1, -2.7, -3.1, 11.8, 5.9, 6.7, 5.2, 8.4, 5.9],
    [-533.1, 874.7, -2.3, 2.9, 19.1, 9.9, 1.8, 0.3, 10.9, 15, -1.3, 4.3, 21.2, 7, 3.7, -2.3, 7.1, 20.3], [-425.9, 743.9, 3.9, 0.5, 12.5, 19.8, -0.5, -4.6, 21.3, 9.5, -0.5, 7.3, 21.3, 6.2],
    [-276.5, 382.6, -0.2, 1.4, 15.2, 10.6, 2.2, -0.5, 10.4, 14.4], [-158, 364.7, -0.5, 1.4, 18.3, 10.9, -2.5, 2.8, 22.3, 8.1, 4.2, -0.9, 8.9, 15.6, 1.4, -1.6, 22.1, 4.8],
    [-44.1, 337.3, 2.5, 1, 13, 24.4, -4, -1.5, 25.9, 7.4, 4.5, -7.6, 17.1, 7.3, 0.4, 10.8, 17.1, 4.7], [-7.3, 290.6, 0.2, -1, 21.8, 13.2, -0, 1.5, 5.6, 18.1],
    [-613.8, 1089.6, 0, 0.5, 19.3, 8.9, 3.3, 2.6, 12.7, 13, -4, -2.3, 11.4, 14.3], [-546.2, 1068.7, 0.5, 1, 18, 12.5, -2.5, -1, 11.9, 16.5], [-547.9, 1086.6, -0.7, -1.6, 17.5, 10.9, 2.6, 1.1, 11.1, 16.2],
    [-576.8, 1110, 0.1, -1, 13.5, 8.2, 0.4, 0.5, 6.1, 11.4], [-562.4, 1117.7, 1.2, 1.2, 12.7, 11.8, 0.2, -0.7, 8.2, 15.6, -2, -1.6, 12.7, 8.3], [-562.4, 1134.8, 0.5, 1, 14.4, 9.1, -2.7, -1.1, 7.8, 13.1],
    [-579.5, 1126.8, 0.5, 0.6, 15.7, 11.4, -4, -1.3, 6.7, 15.4], [-623.5, 1222.7, 4.2, 0.1, 10.6, 13.3, 0.8, -1.2, 17.4, 5.5, -11.7, 1.6, 7.5, 5.5], [-661.4, 1262, 1.8, 2.6, 16.5, 9.5, -3.6, -3.9, 15.1, 6.9],
    [-707.2, 1251.5, -0.9, -0.6, 23.3, 9.7, -0.6, 2.7, 10.3, 16.4, 4.4, -1.1, 12.9, 13, 0.1, 0.6, 4.2, 20.5], [-785.8, 1242.5, -2.3, 3.5, 20.2, 11.2, 5.6, -5, 15.2, 11.5, -3.8, 1.1, 23.2, 6.4],
    [-870.2, 1353.4, 2.6, -4.5, 33.5, 13.2, -4.3, -1.3, 19.8, 19.6, -7.4, 2.3, 13.5, 26.7], [-116.4, 254.2, 1.6, -0.6, 6.1, 8.5, -0.6, 1.5, 10.4, 4.2], [-125.5, 229.3, 1.3, 0.2, 9.5, 7, -0.5, -1.6, 13.1, 3.4],
    [-168.1, 295, 0.6, -0.2, 22.1, 10.8, -2.5, -0.4, 15.9, 15.1], [-54.9, 201.5, 2.5, -1, 18.5, 21.5, -2.1, 7, 27.7, 5.5, -13.2, 5, 5.4, 9.6],
    [45.7, 158.1, 2, -0.4, 19.1, 8.9, -3, 1.1, 9.1, 16.8, -3.6, -2.5, 11.9, 9.5], [62.7, 228.2, 0.5, 0.1, 45.8, 7.6, -7.1, -1, 11.5, 9.9, 5.4, 0.9, 5.3, 13.7, -19.6, 2, 5.7, 11.3],
    [-271.6, 278.8, 0.7, -0.4, 14, 12.5, -1.7, 1.4, 18.8, 8.8, 0.4, 2.6, 23.1, 6.4, -1.9, -2.1, 4.9, 15.9], [-111.8, 40.5, 2.8, 1.7, 38.8, 11.3, -10.2, -7, 17.8, 5.9],
    [-45.6, 10.3, -0.6, 1.3, 16.4, 11.9, 3.8, -0.6, 7.6, 15.8], [-575.7, 1273.8, 0, 0.4, 13.7, 15.2, 2, 3, 17.7, 10, -2.2, -3.4, 18.2, 7.5], [-590.8, 1289.1, -1.1, -0.7, 10.5, 14.5, 1, 2.2, 14.6, 8.6],
    [-28.3, 172.4, 4.1, 1.5, 18, 34.8, -3.5, -6.6, 33.1, 18.6, 6.8, 4.3, 23.5, 19.4], [-30.4, -30.2, -1.2, -0.6, 25, 15.6, 6.5, 2.4, 6.6, 21.4, 0.2, -0.8, 27.8, 4.7],
    [-41.9, -19.1, 0.4, 1.2, 16.9, 5.9, -2, -0.5, 7.1, 9.2], [-60.8, -31.6, 0.3, 1.8, 23.5, 11, -6, -0.5, 11, 15.7, 7.7, -0.5, 8.6, 15.7],
    [-416.8, 515.3, 1.7, -0.1, 22.5, 10, -5.9, -1.4, 11.7, 10.7, -5.5, -0.1, 8.3, 13.3], [-89.8, 290.2, 0.1, 0.8, 12.3, 11.9, -0.1, -3.2, 17.8, 4], [-996.9, 2011.7, 0.9, -2, 18.4, 10.1, -4.1, 1.6, 8.3, 17.4],
    [-903.8, 1972.9, 3.2, 3.5, 31.1, 9.5, -6.9, -2.4, 10.9, 21.2],
    [-951.4, 1711.3, -2.9, 0.5, 17.6, 21.3, 0.8, -2.9, 24.9, 14.4],
  ];
  const AB = [1.15, 1.6, 2.3];   // the three proportions (length / width) of the unit shapes
  const WALL = [[0.93, 0.921, 0.9], [0.95, 0.938, 0.91], [0.88, 0.874, 0.86], [0.91, 0.885, 0.83]];   // neutral, light (no building:colour in OSM); each a touch redder than a plain light grey-yellow, which the seasons' recolouring (js/render.js, seasonCol) takes for a leaf: green walls in winter
  const houseGeo = (a, part) => {   // the unit shape: 1 long (x) and 1 / a wide (z); heights in metres (walls 2.6 m, the plinth 1 m down, the roof's rise 1)
    const g = new World.GB(), w = 0.5 / a, W1 = [1, 1, 1], DK = [0.2, 0.22, 0.24], DR = [0.42, 0.3, 0.2], quad = (p, col) => { g.tri(p[0], p[1], p[2], col); g.tri(p[0], p[2], p[3], col); };
    if (part === 0) World.box(g, 0, -1, 0, 1.08, 1, 2 * w + 0.08, 0, W1, null, true);   // the floor's plinth
    else if (part === 1) {   // the walls, the windows (two on each long side, one on each end) and a door
      World.box(g, 0, 0, 0, 1, 2.6, 2 * w, 0, W1, null, true);
      for (const sd of [-1, 1]) { const z = sd * (w + 0.004);
        for (const [x0, x1] of [[-0.38, -0.12], [0.12, 0.38]]) { const p = [[x0, 0.95, z], [x1, 0.95, z], [x1, 2.05, z], [x0, 2.05, z]]; if (sd < 0) p.reverse(); quad(p, DK); }
        const x = sd * 0.504, p = [[x, 0.95, -w * 0.45], [x, 0.95, w * 0.45], [x, 2.05, w * 0.45], [x, 2.05, -w * 0.45]]; if (sd > 0) p.reverse(); quad(p, DK); }
      quad([[-0.05, 0.02, w + 0.005], [0.05, 0.02, w + 0.005], [0.05, 2.1, w + 0.005], [-0.05, 2.1, w + 0.005]], DR);
    } else {   // the hipped roof, its eaves 6 % out past the walls, the ridge along the length; the soffit under the eaves
      const ex = 0.56, ez = w + 0.06, rx = Math.max(0, ex - ez), e = [[-ex, 0, -ez], [ex, 0, -ez], [ex, 0, ez], [-ex, 0, ez]], r0 = [-rx, 1, 0], r1 = [rx, 1, 0], E = [0.86, 0.86, 0.86], T1 = [1.06, 1.06, 1.06];   // (the sheets darker with dirt towards the eaves)
      const q4 = (a, b, c, d) => { g.tri(a, b, c, E, E, T1); g.tri(a, c, d, E, T1, T1); };
      q4(e[3], e[2], r1, r0); q4(e[1], e[0], r0, r1); g.tri(e[2], e[1], r1, E, E, T1); g.tri(e[0], e[3], r0, E, E, T1);
      quad([e[0], e[1], e[2], e[3]], [0.55, 0.55, 0.55]);
    }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  };
  // a house by the road (within NEAR m of it), in metres instead of the stretched unit shape: windows of a window's size in white frames, on the
  // side to the road often a veranda under the roof (the wall set back, posts on the outline's edge), the roof's iron in sheets down the
  // slope, and where the ground falls away posts and a dark set-back base under the floor instead of a tall blank plinth. The outline is
  // OpenStreetMap's; the parts are an assumption (the map gives none of them). b: the house, Lb x Wb its sides, fl the floor, H the walls, rh the roof's rise
  const NEAR = 34;
  // does any piece of the road within 150 m lie in front of the wall through (x, z) that faces (nx, nz)? A wall no part of the road sees gets no windows and door
  const seen = (x, z, nx, nz, r2 = 22500, m = -6) => { for (let i = T.startIdx - 20, e = Math.min(T.px.length, T.finishIdx + 60); i < e; i += 4) { const dx = T.px[i] - x, dz = T.pz[i] - z; if (dx * dx + dz * dz < r2 && dx * nx + dz * nz > m) return true; } return false; };
  // under(x, z, y): for one wing of several, is the point inside another wing (y: under its roof; without y: within its walls); door: 0 = this wing has none
  function fine(g, b, Lb, Wb, c, s, fl, lo, H, rh, wl, rf, pl, front, q, big, under, door = 1) {
    const hx = Lb / 2, hz = Wb / 2, P = (u, y, v) => [b.x + c * u - s * v, y, b.z + s * u + c * v], inn = [b.x, fl + H / 2, b.z], ang = Math.atan2(s, c);
    const ver = !big && Wb > 6.5 && Lb > 7 && q < 0.7 && !(under && [-0.48, -0.25, 0, 0.25, 0.48].some(t => { const p = P(t * Lb, 0, front * (hz - 0.8)); return under(p[0], p[2]); })) ? 1.7 : 0;   // (the veranda's depth)
    const z0 = front > 0 ? -hz : -hz + ver, z1 = front > 0 ? hz - ver : hz, FR = [0.9, 0.892, 0.87], DK = [0.17, 0.2, 0.22], wb = sh(wl, 0.84);
    const bx = (u0, u1, v0, v1, y0, y1, col, bot) => { const [mx, , mz] = P((u0 + u1) / 2, 0, (v0 + v1) / 2); box(g, mx, y0, mz, u1 - u0, y1 - y0, v1 - v0, ang, col, null, !bot); };
    const drop = fl - lo;
    if (drop < 1.3) bx(-hx - 0.15, hx + 0.15, -hz - 0.15, hz + 0.15, lo - 0.3, fl, pl);
    else {   // on a slope: the floor a slab, posts under its edge, the base behind them set back and dark
      bx(-hx - 0.15, hx + 0.15, -hz - 0.15, hz + 0.15, fl - 0.28, fl, pl, 1); 
      // the base's four walls in bays between its piers, black under the floor and lighter down where the day reaches in; a beam round the
      // slab's edge on the posts (one flat dark sheet before). The bays only on a side the road sees
      const bk = Math.min(1.5, hx * 0.3, hz * 0.3), ub = hx - bk, vb = hz - bk, by = fl - 0.28, bi = [b.x, by, b.z];
      for (const [long, sg] of [[1, -1], [1, 1], [0, -1], [0, 1]]) { const half = long ? ub : vb, off = sg * (long ? vb : ub), p = (t, y, e = 0) => long ? P(t, y, off + sg * e) : P(off + sg * e, y, t), o = p(0, 0), vis = long ? seen(o[0], o[2], -s * sg, c * sg) : seen(o[0], o[2], c * sg, s * sg);
        const m = vis ? Math.max(2, Math.round(half * 2 / 3.4)) : 1;
        for (let i = 0; i < m; i++) { const t0 = lerp(-half, half, i / m), t1 = lerp(-half, half, (i + 1) / m), f = 0.92 + 0.16 * rpHash(i + 3, Math.round(q * 991) + long * 2 + sg), hiC = sh(pl, 0.26 * f), loC = sh(pl, 0.62 * f);
          g.quadO(p(t0, lo - 0.3), p(t1, lo - 0.3), p(t1, by), p(t0, by), loC, bi, null, [loC, loC, hiC, hiC]);
          if (vis && i && API.LOD.tier > 0) { const a = sh(pl, 0.72), d = sh(pl, 0.34); g.quadO(p(t0 - 0.2, lo - 0.3, 0.06), p(t0 + 0.2, lo - 0.3, 0.06), p(t0 + 0.2, by, 0.06), p(t0 - 0.2, by, 0.06), a, bi, null, [a, a, d, d]); } }
        if (vis) { const a = sh(pl, 0.7), E = (long ? hz : hx) - 0.04, q4 = (t, y) => long ? P(t, y, sg * E) : P(sg * E, y, t), h2 = (long ? hx : hz) - 0.04; g.quadO(q4(-h2, by - 0.2), q4(h2, by - 0.2), q4(h2, by), q4(-h2, by), a, bi); } }
      const nu = Math.max(2, Math.round(Lb / 3.4)), nv = Math.max(1, Math.round(Wb / 3.4));
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { if (i && i < nu && j && j < nv) continue; const u = lerp(-hx + 0.15, hx - 0.15, i / nu), v = lerp(-hz + 0.15, hz - 0.15, j / nv), y = caGround(b.x + c * u - s * v, b.z + s * u + c * v); if (y < fl - 0.5) bx(u - 0.13, u + 0.13, v - 0.13, v + 0.13, y - 0.4, fl - 0.28, sh(pl, 0.9)); }
    }
    const wall = (a, d) => { if (under && [0.03, 0.25, 0.5, 0.75, 0.97].every(t => { const p = P(lerp(a[0], d[0], t), 0, lerp(a[1], d[1], t)); return under(p[0], p[2]); })) return; const A = P(a[0], fl, a[1]), B = P(d[0], fl, d[1]), up = (p) => [p[0], fl + H, p[2]]; g.quadO(A, B, up(B), up(A), wl, inn, null, [wb, wb, wl, wl]); };
    wall([-hx, z0], [hx, z0]); wall([-hx, z1], [hx, z1]); wall([-hx, z0], [-hx, z1]); wall([hx, z0], [hx, z1]);
    // an opening on a wall: long = on a long side (at v), else on an end (at u); at along it, w wide, from y0 to y1
    const pane = (long, off, at, w, y0, y1, col, e) => { const o = off + Math.sign(off - (long ? (z0 + z1) / 2 : 0)) * e, p = (t, y) => long ? P(t, fl + y, o) : P(o, fl + y, t); g.quadO(p(at - w / 2, y0), p(at + w / 2, y0), p(at + w / 2, y1), p(at - w / 2, y1), col, inn); };
    const w0 = big ? H * 0.28 : 0.95, w1 = big ? H * 0.72 : 2.1, ww = big ? 1.1 : 1.5;
    // (a wing's window keeps 1.5 m from the next wing's wall, measured from its middle, moved along the wall by up to 0.9 m for it: the end windows of two wings nearly touched)
    const win = (long, off, at) => { if (under) { const e = off + Math.sign(off - (long ? (z0 + z1) / 2 : 0)) * 0.3, t0 = long ? -hx : z0, t1 = long ? hx : z1, free = (a) => [-1.5, -0.6, 0.6, 1.5].every(t => { const p = long ? P(a + t, 0, e) : P(e, 0, a + t); return !under(p[0], p[2]); });
      const d = [0, 0.45, -0.45, 0.9, -0.9].find(v => (!v || at + v > t0 + 1 && at + v < t1 - 1) && free(at + v)); if (d === undefined) return; at += d; } pane(long, off, at, ww + 0.22, w0 - 0.11, w1 + 0.11, FR, 0.02); pane(long, off, at, ww, w0, w1, DK, 0.035); if (!big) pane(long, off, at, 0.07, w0, w1, FR, 0.05); };
    const sees = (long, off) => { const sg = Math.sign(off - (long ? (z0 + z1) / 2 : 0)), p = long ? P(0, 0, off) : P(off, 0, 0); return long ? seen(p[0], p[2], -s * sg, c * sg) : seen(p[0], p[2], c * sg, s * sg); };
    const nw = clamp(Math.round(Lb / (big ? 3.2 : 3.4)), 2, 9), dk = Math.floor(nw / 2);
    for (const off of [z0, z1]) if (sees(1, off)) for (let i = 0; i < nw; i++) { const at = (-0.5 + (i + 0.5) / nw) * Lb, isF = (off === z1) === (front > 0);
      if (isF && i === dk && door) { pane(1, off, at, big ? 2.2 : 1.05, 0.02, big ? 2.6 : 2.1, FR, 0.02); pane(1, off, at, big ? 2 : 0.88, 0.02, big ? 2.5 : 2.02, [0.36, 0.27, 0.2], 0.035); } else win(1, off, at); }
    if (z1 - z0 > 4) for (const off of [-hx, hx]) if (sees(0, off)) for (const t of z1 - z0 > 7 ? [0.27, 0.73] : [0.5]) win(0, off, lerp(z0, z1, t));
    if (ver) { const v = front > 0 ? hz - 0.12 : -hz + 0.12, m = Math.max(2, Math.round(Lb / 3.2)); for (let i = 0; i <= m; i++) { const u = lerp(-hx + 0.12, hx - 0.12, i / m); bx(u - 0.07, u + 0.07, v - 0.07, v + 0.07, fl, fl + H, FR); }
      bx(-hx, hx, v - 0.03, v + 0.03, fl + 0.82, fl + 0.9, FR, 1); }
    // the roof: hips at 45 degrees in plan, its sheets ~1 m wide laid down the slope, a tone apart, now and then one rustier; the fascia light
    const ov = T.cpS.some(q => { const i = Math.round(q / T.ds); return Math.hypot(T.px[i] - b.x, T.pz[i] - b.z) < 20; }) ? 0.3 : 0.55;   // (short eaves by a checkpoint: its board stands at the house's edge)
    const ex = hx + ov, ez = hz + ov, y = fl + H, m = Math.min(ex, ez);
    const face = (half, turn, sg) => { const n = Math.max(2, Math.round((half - m) * 2 / 1.1)), k = Math.max(2, Math.round(m / 1.1)), U = []; for (let i = 0; i <= k; i++) U.push(-half + m * i / k); if (half > m + 0.01) for (let i = 1; i <= n; i++) U.push(-half + m + (half - m) * 2 * i / n); for (let i = 1; i <= k; i++) U.push(half - m + m * i / k);
      const pt = (u, t) => { const v = sg * (turn ? ex : ez) - sg * m * t; return turn ? P(v, y + rh * t, u) : P(u, y + rh * t, v); };
      const o = pt(0, 0), nx = (turn ? c : -s) * sg, nz = (turn ? s : c) * sg;
      if (!seen(o[0], o[2], nx, nz)) {   // the slope turned away from the whole road: its sheets one plain face
        const A = pt(-half, 0), B = pt(half, 0), C = pt(half - m, 1), D = pt(-half + m, 1), in2 = [b.x, y - 6, b.z], a0 = sh(rf, 0.85), a1 = sh(rf, 1.05);
        g.triO(A, B, C, a0, in2, a0, a1); if (half > m + 0.01) g.triO(A, C, D, a0, in2, a1, a1);
      } else for (let i = 0; i + 1 < U.length; i++) { const t0 = Math.min(1, (half - Math.abs(U[i])) / m), t1 = Math.min(1, (half - Math.abs(U[i + 1])) / m), h = rpHash(i + half * 10 | 0, q * 991 + sg + turn * 2), f = (i % 2 ? 0.95 : 1.02) * (0.98 + 0.04 * h);
        const cl = h > 0.93 ? (rf[0] > rf[1] * 1.4 || rf[2] > rf[1] * 1.1 ? sh(rf, 0.84) : mix(rf, [0.45, 0.3, 0.2], 0.35)) : rf,   // (red and blue paint only darker: a browner sheet alone would turn white with the winter's snow)
          lo_ = sh(cl, f * 0.86), up = (t) => sh(cl, f * (0.86 + 0.2 * t)), A = pt(U[i], 0), B = pt(U[i + 1], 0), C = pt(U[i + 1], t1), D = pt(U[i], t0), in2 = [b.x, y - 6, b.z];
        if (under && [A, B, C, D].every(p => under(p[0], p[2], p[1]))) continue;
        if (t1 > 1e-3) g.triO(A, B, C, lo_, in2, lo_, up(t1)); if (t0 > 1e-3) g.triO(A, C, D, lo_, in2, up(t1), up(t0)); }
      const e0 = pt(-half, 0), e1 = pt(half, 0), dn = (p) => [p[0], p[1] - 0.18, p[2]]; g.quadO(dn(e0), dn(e1), e1, e0, sh(rf, 0.72), inn); };
    face(ex, 0, 1); face(ex, 0, -1); face(ez, 1, 1); face(ez, 1, -1);
    g.quadO(P(-ex, y - 0.02, -ez), P(ex, y - 0.02, -ez), P(ex, y - 0.02, ez), P(-ex, y - 0.02, ez), [0.5, 0.5, 0.48], [b.x, y + 5, b.z]);
  }
  // a wing of a house further off: the plinth, the walls with a dark window every ~3.4 m, the hipped roof, no sheets and no frames
  function plain(g, b, Lb, Wb, c, s, fl, lo, H, rh, wl, rf, pl, under) {
    const hx = Lb / 2, hz = Wb / 2, P = (u, y, v) => [b.x + c * u - s * v, y, b.z + s * u + c * v], inn = [b.x, fl + H / 2, b.z], DK = [0.2, 0.22, 0.24], wb = sh(wl, 0.84), E = sh(rf, 0.86), Tp = sh(rf, 1.06);
    for (const [long, off] of [[1, -hz], [1, hz], [0, -hx], [0, hx]]) {
      const half = long ? hx : hz, sg = Math.sign(off), p = (t, y, e = 0) => long ? P(t, y, off + sg * e) : P(off + sg * e, y, t), cov = (t) => { const w = p(t, 0, 0.3); return under(w[0], w[2]); };
      if ([-0.97, -0.5, 0, 0.5, 0.97].every(t => cov(t * half))) continue;
      g.quadO(p(-half, lo - 0.3, 0.12), p(half, lo - 0.3, 0.12), p(half, fl, 0.12), p(-half, fl, 0.12), pl, inn);
      g.quadO(p(-half, fl), p(half, fl), p(half, fl + H), p(-half, fl + H), wl, inn, null, [wb, wb, wl, wl]);
      const o = p(0, 0), nx = (long ? -s : c) * sg, nz = (long ? c : s) * sg; if (seen(o[0], o[2], nx, nz)) for (let n = clamp(Math.round(half * 2 / 3.4), 1, 6), i = 0; i < n; i++) { const t = (-1 + (2 * i + 1) / n) * half; if (![-1.5, -0.6, 0.6, 1.5].some(e => cov(t + e))) g.quadO(p(t - 0.75, fl + 0.95, 0.03), p(t + 0.75, fl + 0.95, 0.03), p(t + 0.75, fl + 2.05, 0.03), p(t - 0.75, fl + 2.05, 0.03), DK, inn); }
    }
    const ex = hx + 0.55, ez = hz + 0.55, m = Math.min(ex, ez), y = fl + H, in2 = [b.x, y - 6, b.z], a = [P(-ex, y, -ez), P(ex, y, -ez), P(ex, y, ez), P(-ex, y, ez)], lg = ex >= ez, r0 = lg ? P(-ex + m, y + rh, 0) : P(0, y + rh, -ez + m), r1 = lg ? P(ex - m, y + rh, 0) : P(0, y + rh, ez - m);
    const f4 = (p, q, r, t) => { g.triO(p, q, r, E, in2, E, Tp); g.triO(p, r, t, E, in2, Tp, Tp); };
    if (lg) { f4(a[0], a[1], r1, r0); f4(a[3], a[2], r1, r0); g.triO(a[0], a[3], r0, E, in2, E, Tp); g.triO(a[1], a[2], r1, E, in2, E, Tp); }
    else { f4(a[0], a[3], r1, r0); f4(a[1], a[2], r1, r0); g.triO(a[0], a[1], r0, E, in2, E, Tp); g.triO(a[3], a[2], r1, E, in2, E, Tp); }
    g.quadO(a[0], a[1], a[2], a[3], sh(rf, 0.55), [b.x, y + 5, b.z]);
  }
  // a house of several wings (WINGS): one floor, one height of the walls and one pitch of the roof for all, so the hips of the wings meet in valleys as over the
  // real outline; each further wing 3 cm smaller and lower, so no two faces lie in one plane
  function winged(g, b, c, s, fl, lo, H, wl, rf, pl, w, near, front, q, big) {
    const n = (w.length - 2) / 4, V = [];
    for (let i = 0; i < n; i++) { const [u, v, l, d] = w.slice(2 + 4 * i, 6 + 4 * i); V.push({ x: b.x + c * u - s * v, z: b.z + s * u + c * v, hx: l / 2 - 0.03 * i, hz: d / 2 - 0.03 * i, dy: -0.03 * i }); }
    const pitch = Math.min(0.44, 3.2 / Math.max(...V.map(o => Math.min(o.hx, o.hz) + 0.55)));
    let door = 1;
    V.forEach((o, i) => {
      const under = (x, z, y) => V.some((p, j) => { if (j === i) return false; const dx = x - p.x, dz = z - p.z, u = Math.abs(c * dx + s * dz), v = Math.abs(c * dz - s * dx);
        return y == null ? u < p.hx + 0.02 && v < p.hz + 0.02 : u < p.hx + 0.55 && v < p.hz + 0.55 && y < fl + H + p.dy + pitch * Math.min(p.hx + 0.55 - u, p.hz + 0.55 - v) - 0.005; });
      const h = H + o.dy, rh = pitch * (Math.min(o.hx, o.hz) + 0.55);
      if (!near) { plain(g, o, o.hx * 2, o.hz * 2, c, s, fl, lo, h, rh, wl, rf, pl, under); return; }
      const turn = o.hz > o.hx, C = turn ? -s : c, S = turn ? c : s, Lw = 2 * Math.max(o.hx, o.hz), Ww = 2 * Math.min(o.hx, o.hz), nr = vrNear(o.x, o.z), ni = nr.i;   // (a wing longer across: its own long side along u)
      const fr = ni >= 0 ? ((T.px[ni] - o.x) * -S + (T.pz[ni] - o.z) * C < 0 ? -1 : 1) : front, dv = fr * (Ww / 2 + 0.3), free = door && !under(o.x - S * dv, o.z + C * dv);
      fine(g, o, Lw, Ww, C, S, fl, lo, h, rh, wl, rf, pl, fr, q, big, under, free ? 1 : 0); if (free) door = 0;
    });
  }
  // four entries of def.bld are no building but the outline of a whole plot OpenStreetMap tags as one, with its buildings mapped inside it (92 x 66 m,
  // 281 x 265 m, 146 x 93 m, 94 x 80 m): cut to 34 x 20 m each stood here as a house that is not there; [x, z] as in def.bld
  const GROUNDS = [[-362.5, 597.9], [-216.3, 500.6], [-871, 1473.9], [-854.9, 1733.2]];
  const WING = new Map(WINGS.map(w => [w[0] + ',' + w[1], w]));
  const houses = (k) => {
    const { vary, rng } = API, R = rng(L.seed + 29), parts = AB.map(a => [0, 1, 2].map(p => houseGeo(a, p).attributes));
    // a unit part into the chunk g: scaled (sxz along and across, sy up), turned by the house's angle (c, s), at (x, y, z), its colours times col
    const put = (g, at, x, y, z, c, s, sxz, sy, col) => {
      const P = at.position.array, N = at.normal.array, C = at.color.array;
      for (let i = 0; i < P.length; i += 3) {
        const u = P[i] * sxz, v = P[i + 2] * sxz, nu = N[i] / sxz, nh = N[i + 1] / sy, nv = N[i + 2] / sxz, l = Math.hypot(nu, nh, nv) || 1;
        g.P.push(x + c * u - s * v, y + P[i + 1] * sy, z + s * u + c * v); g.N.push((c * nu - s * nv) / l, nh / l, (s * nu + c * nv) / l);
        g.C.push(C[i] * col[0], C[i + 1] * col[1], C[i + 2] * col[2]);
      } };
    let n = 0, nf = 0, nw = 0;
    for (const b of HOUSES) {   // (b.site: OpenStreetMap's outline of a site, not a building: its random numbers drawn as a house's, its shape thrown away)
      let Lb = b.L, Wb = b.W, ang = b.ang; if (Wb > Lb) { Lb = b.W; Wb = b.L; ang += Math.PI / 2; }
      const c = Math.cos(ang), s = Math.sin(ang); let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2], [Lb / 2, Wb / 2], [-Lb / 2, Wb / 2], [0, 0]]) { const y = caGround(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const r = Lb / Wb, j = r < 1.36 ? 0 : r < 1.92 ? 1 : 2, sxz = Math.sqrt(Lb * Wb * AB[j]), small = b.kind === 1, ch = !b.site && Math.hypot(b.x - CHURCH[0], b.z - CHURCH[1]) < 4, st = b.site ? null : ch ? [0, 0, 1.8, 1.7] : SITES.find(p => Math.hypot(b.x - p[0], b.z - p[1]) < 4), fl = hi + (small ? 0.15 : 0.4), wh = st ? st[2] : small ? 0.85 : 1;
      const g = b.site ? new World.GB() : k.scen.get(b.x, b.z), P = parts[j], wl0 = vary(WALL[Math.floor(R() * WALL.length)], R, 0.04), rf = vary(L.roofs[Math.floor(R() * L.roofs.length)], R, 0.07);
      const wl = st ? [0.95, 0.944, 0.93] : wl0; if (ch && k.out) k.out.vaoalaChurch = 1;
      const pl = vary([0.64, 0.62, 0.58], R, 0.05), rh = clamp(0.22 * Math.sqrt(Lb * Wb / AB[j]), 0.6, 3.2) * (st ? st[3] : 1);
      if (b.site) continue;
      const nr = vrNear(b.x, b.z), d = nr.i >= 0 ? nr.dd - Wb / 2 : 1e9, i = nr.i;
      const wg = !small && WING.get(b.x + ',' + b.z);
      if (wg) {   // (the wings in the angle of def.bld, not the one turned to the longer side)
        const front = i >= 0 && (T.px[i] - b.x) * -s + (T.pz[i] - b.z) * c < 0 ? -1 : 1, near = d < NEAR || !!st;
        winged(g, b, Math.cos(b.ang), Math.sin(b.ang), fl, lo, 2.6 * wh, wl, rf, pl, wg, near, front, rpHash(Math.round(b.x), Math.round(b.z)), st); n++; nw++; if (near) nf++; continue;
      }
      if (!small && (d < NEAR || st) && Lb > 5 && Wb > 4) {
        const front = i >= 0 && (T.px[i] - b.x) * -s + (T.pz[i] - b.z) * c < 0 ? -1 : 1;
        fine(g, b, Lb, Wb, c, s, fl, lo, 2.6 * wh, rh, wl, rf, pl, front, rpHash(Math.round(b.x), Math.round(b.z)), st); n++; nf++; continue;
      }
      put(g, P[0], b.x, fl, b.z, c, s, sxz, fl - lo + 0.3, pl);
      put(g, P[1], b.x, fl, b.z, c, s, sxz, wh, wl);
      put(g, P[2], b.x, fl + 2.6 * wh, b.z, c, s, sxz, rh, rf);
      n++;
    }
    if (k.out) { k.out.vaoalaFine = nf; k.out.vaoalaWings = nw; }
    return n;
  };

  const ex0 = L.extra;
  L.extra = function (k) {
    if (ex0) ex0.call(this, k);
    const { scen, excluded, onSide } = k, def = T.def, nHouse = houses(k);
    // only the scenery chunks the shared world already fills: a new chunk would be a new draw call (and one more in the shadow pass)
    // (and the chunks of the houses: the shared world filled them with its huts before the houses became this file's, so the plants in them stay)
    const hCh = new Set(HOUSES.map(b => Math.floor(b.x / scen.size) + ',' + Math.floor(b.z / scen.size)));
    const chunk = (x, z) => { const key = Math.floor(x / scen.size) + ',' + Math.floor(z / scen.size), g = hCh.has(key) ? scen.get(x, z) : scen.map.get(key); return g && (!g.empty || g.skala || hCh.has(key)) ? g : null; };   // (skala: a chunk that only a left-out rock would have filled, L.noRockLC)
    let seed = 7711; const r_ = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // the houses (OpenStreetMap, def.bld) in a 40 m grid, to tell a village garden from the bush
    const hg = new Map(); for (const b of def.bld || []) { const key = Math.floor(b[0] / 40) + ',' + Math.floor(b[1] / 40); (hg.get(key) || hg.set(key, []).get(key)).push(b); }
    const nearHouse = (x, z, d) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of hg.get((Math.floor(x / 40) + a) + ',' + (Math.floor(z / 40) + c)) || [])
      if (Math.hypot(b[0] - x, b[1] - z) < d + Math.max(b[2], b[3]) * 0.5) return true; return false; };
    const s0 = T.startS, sF = T.finishS, st = { fern: 0, banana: 0, bread: 0, vine: 0, bush: 0 };
    const clearOf = (x, z, r) => { const n = vrNear(x, z); return n.i >= 0 && Math.abs(n.lat) > (T.bl[n.i] + T.br[n.i]) * 0.5 + r; };
    const atBoard = (s, m) => T.cpS.some(c => Math.abs(c - s) < m);   // (a checkpoint's posts and board stand there)
    for (let s = s0 - 40; s < sF + 150; s += 2.6) {
      if (Math.abs(s - s0) < 22 || Math.abs(s - sF) < 30 || atBoard(s, 4)) continue;   // (the start's and the finish's gantries, the marshals, the crowd)
      for (const side of [-1, 1]) {
        const q = rpHash(Math.round(s * 10), side + 7);
        const o = 1.2 + q * q * 16, [x, z] = onSide(s, side, o);
        if (excluded(x, z) || !clearOf(x, z, 1.6) || caSlope(x, z) > 1.1) continue;
        const g = chunk(x, z); if (!g) continue;
        const y = caGround(x, z), c = vrLC(x, z), vil = c === 3 || nearHouse(x, z, 30), q2 = rpHash(Math.round(s * 7), side + 19);
        if (!vil && (c === 1 || c === 2)) {   // the forest's edge and the bush
          if (q2 < 0.34) { treeFern(g, x, y, z, 2.2 + 2.6 * q, 2.2 + q, q2 * 9); st.fern++; }
          else if (q2 < 0.56) { banana(g, x, y, z, 2.3 + q, q2 * 5, 1); st.banana++; }
          else { vine(g, x, y, z, Math.min(1.6 + 2.2 * q2, 0.5 + o * 0.9), q, r_); st.vine++; }
        } else if (vil) {   // the gardens by the houses
          if (q2 < 0.4) { banana(g, x, y, z, 2.1 + q * 0.8, q2 * 5, 0); st.banana++; }
          else if (q2 < 0.52 && o > 6) { breadfruit(g, x, y, z, q, r_); st.bread++; }
          else if (q2 < 0.74) { croton(g, x, y, z, q, r_); st.bush++; }
        } else if (q2 < 0.48) {   // the open ground: a few clumps of fern and bush, banana gone wild
          if (q2 < 0.12) { treeFern(g, x, y, z, 1.6 + 1.5 * q, 1.8, q2 * 9); st.fern++; }
          else if (q2 < 0.2) { banana(g, x, y, z, 2 + q, q2 * 5, 1); st.banana++; }
          else { shrub(g, x, y, z, 1 + 0.7 * q, r_); st.bush++; }
        }
      }
    }
    // the open lawns further in (seventh round: only knee-high bushes stood on them, most of all towards the finish): now and then a breadfruit tree, a
    // clump of banana or a pair of bushes, 9-24 m out (the places an assumption; ESA WorldCover gives grass with single trees)
    st.lawn = 0;
    for (let s = s0 - 30, step = API.LOD.tier === 0 ? 32 : 15; s < sF + 120; s += step) for (const side of [-1, 1]) {
      const q = rpHash(Math.round(s * 10) + 611, side + 83), q2 = rpHash(Math.round(s * 7) + 907, side + 97), [x, z] = onSide(s + 6 * q2, side, Math.abs(s - sF) < 40 ? 19 + 7 * q : 9 + 15 * q);   // (by the finish behind its barriers and flags)
      const c = vrLC(x, z); if (c === 1 || c === 2 || Math.abs(s - s0) < 30 || excluded(x, z, 2) || !clearOf(x, z, 5) || caSlope(x, z) > 0.9 || houseBy(x, z) < 5) continue;
      const g = chunk(x, z); if (!g) continue; const y = caGround(x, z);
      if (q2 < (API.LOD.tier === 0 ? 0.15 : 0.4)) { breadfruit(g, x, y, z, q * 0.8, r_); st.bread++; }
      else if (q2 < 0.75) for (let i = 0; i < (API.LOD.tier === 0 ? 2 : 3); i++) { const a = q * 9 + i * 2.3, d = 0.5 + 0.7 * i, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; banana(g, X, caGround(X, Z), Z, 1.5 + 1.3 * rpHash(i, q * 71), q2 * 5 + i * 1.7, 1); st.banana++; }
      else { shrub(g, x, y, z, 1.3 + 0.5 * q, r_); shrub(g, x + 1.5, caGround(x + 1.5, z + 0.8), z + 0.8, 0.9, r_); st.bush += 2; }
      st.lawn++;
    }
    // tall grass and low fern beyond the mown verge: tufts in drifts, thick along the forest and the bush, thin by the gardens
    st.tuft = 0;
    for (let s = s0 - 40; s < sF + 150; s += 1) {
      if (Math.abs(s - s0) < 22 || Math.abs(s - sF) < 30) continue;
      for (const side of [-1, 1]) {
        const q = rpHash(Math.round(s * 10) + 15485, side + 57), drift = 0.5 + 0.5 * Math.sin(s * 0.09 + side * 2) * Math.sin(s * 0.031 + side), [x, z] = onSide(s, side, 0.7 + q * q * 9);
        const c = vrLC(x, z), vil = c === 3 || nearHouse(x, z, 18); if (rpHash(Math.round(s * 7) + 32452, side + 71) > (vil ? 0.15 : c === 1 || c === 2 ? 0.55 + 0.45 * drift : 0.75 * drift)) continue;
        if (excluded(x, z) || !clearOf(x, z, 0.5) || caSlope(x, z) > 1.1) continue;
        const g = chunk(x, z); if (!g) continue;
        tuft(g, x, caGround(x, z), z, 0.6 + 0.6 * q, q); st.tuft++;
      }
    }
    // the second band, 14-36 m out where the land cover is forest or bush: denser and taller than the edge, so the road runs in a green cut
    st.band = 0;
    for (let s = s0 - 40; s < sF + 150; s += 4) {
      if (Math.abs(s - s0) < 30 || Math.abs(s - sF) < 40 || atBoard(s, 5)) continue;
      for (const side of [-1, 1]) for (const row of [0, 1]) {   // (two rows: 14-25 m and 25-36 m)
        const q = rpHash(Math.round(s * 10) + row * 7919, side + 31), o = 14 + 11 * row + 11 * q, [x, z] = onSide(s + row * 1.5, side, o);
        if (excluded(x, z) || !clearOf(x, z, 4) || caSlope(x, z) > 1.0) continue;
        const c = vrLC(x, z); if (c !== 1 && c !== 2 || nearHouse(x, z, 25)) continue;
        const g = chunk(x, z); if (!g) continue;
        const y = caGround(x, z), q2 = rpHash(Math.round(s * 7) + row * 104729, side + 43);
        if (q2 < 0.45) { vine(g, x, y, z, 2.4 + 2.4 * q, q2 * 2, r_, 1); st.vine++; }
        else if (q2 < 0.7) { treeFern(g, x, y, z, 3 + 2.5 * q, 2.4 + q, q2 * 9); st.fern++; }
        else if (q2 < 0.9) { pioneer(g, x, y, z, 6 + 3 * q, q, r_, 2 + (row === 0 && q > 0.5)); st.pioneer = (st.pioneer || 0) + 1; }
        else { banana(g, x, y, z, 2.4 + q, q2 * 5, 1); st.banana++; }
        st.band++;
      }
    }
    // OpenStreetMap's shade houses, the stalls by the produce shops, the court, the rows of trees
    st.shade = 0; st.stall = 0; st.court = 0; st.row = 0;
    for (const p of SHADE) st.shade += shadeHouse(chunk, p, clearOf);
    SHOPS.forEach(([bx, bz], q) => {   // the stall on the shop's road side, its long side along the road
      const n = vrNear(bx, bz), side = n.lat > 0 ? 1 : -1; let i = n.i; if (i < 0) return;   // (vrNear's answer is one shared object: read it at once)
      const cp = T.cpS.find(c => Math.abs(c - i * T.ds) < 6); if (cp !== undefined) i = Math.round((cp + (i * T.ds < cp ? -6 : 6)) / T.ds);   // (along the road from the checkpoint's board)
      const [x, z] = onSide(i * T.ds, side, 1.4); if (vrNear(x, z).dd < 0.9) return;   // (0.9 m clear of the barrier on its own side: clearOf takes the mean of the two sides, and the left one is 14 m out here)
      const g = chunk(x, z); if (!g) return;
      stall(g, x, caGround(x, z), z, Math.atan2(T.nz[i], T.nx[i]) + 1.571, q); st.stall++; });
    st.court = court(chunk, COURT);
    // (a mapped tree gives way only to a side road and to a house's own footprint, not to the round clearings the scattered plants keep)
    const inHouse = (x, z) => HOUSES.some(b => { const c = Math.cos(b.ang), w = Math.sin(b.ang), dx = x - b.x, dz = z - b.z, u = c * dx + w * dz, v = c * dz - w * dx, W = WING.get(b.x + ',' + b.z);
      if (W) { for (let i = 2; i < W.length; i += 4) if (Math.abs(u - W[i]) < W[i + 2] / 2 + 0.8 && Math.abs(v - W[i + 1]) < W[i + 3] / 2 + 0.8) return true; return false; }
      return Math.abs(u) < b.L / 2 + 0.8 && Math.abs(v) < b.W / 2 + 0.8; });
    st.park = 0; for (const p of PARKS) st.park += park(chunk, p);
    for (const r of ROWS) for (let j = 0; j + 3 < r.length; j += 2) {
      const ax = r[j], az = r[j + 1], bx = r[j + 2], bz = r[j + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 7));
      for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n); if (excluded(x, z, 2) || inHouse(x, z) || !clearOf(x, z, 3)) continue; const g = chunk(x, z); if (!g) continue;
        breadfruit(g, x, caGround(x, z), z, rpHash(i, j + 5) * 0.6, r_); st.row++; }
    }
    st.shadow = API.LOD.tier === 0 ? ownShade(k.root) : 0; st.far = farForest(k.root, k.out);
    st.house = nHouse; if (k.out) k.out.vaoala = st;
  };
})();
