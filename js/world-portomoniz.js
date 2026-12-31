/* =========================================================================
   WORLD — Porto Moniz, Portugal (docs/proge/portomoniz.md): the regional road ER101 from Santa down the north slope of Madeira to the town by
   the sea, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.portomoniz) and
   its own landmarks (L.pre, L.extra): the Atlantic (one sheet of water at the sea's level with the surf along the black lava of the shore, the
   model's sea floor dug down under it; the far view's ocean in its blue), the islet with its lighthouse off the point, the white houses under
   their orange tiles (OpenStreetMap's footprints, in place of the shared builder's huts), the terraces' dry-stone walls along the slope, the
   vines in their windbreaks of dry heather on the lower slopes, the eucalyptus and laurel of the woods (instead of the shared builder's
   spruce), the palms of the town, the agapanthus along the verges, the two viewpoints, the wayside shrine and the fountain with the statue in
   the roundabout at the line. Places from OpenStreetMap (ODbL 1.0); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { Chunks, GB, IChunks, TAU, box, caGround, caSlope, clamp, cyl, gable, ico, lerp, rng, rpHash, sstep, vary, vrDist, vrLC, vrNear } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); EM = null; });   // (EM holds the whole world it is from: not through the other tracks)

  /* ---- the look: Madeira's north coast in summer: the green of the terraces and the woods, the dark basalt of the cliffs and the scree, the
     orange tile roofs; Portugal's road markings (white, the centre line dashed 4 m / 10 m) and signs (the red chevrons, the warning triangles) ---- */
  const LOOK = API.PL_LOOK.portomoniz = {
    seed: 5310, bkSmooth: 1, cragSit: 1, board: 'PORTO MONIZ', sub: 'MADEIRA', banner: ['SANTA · PORTO MONIZ', '465 M → 29 M · 8 CURVAS'],
    grass: [0.33, 0.46, 0.21], grassDry: [0.49, 0.49, 0.3], grassLush: [0.26, 0.44, 0.17], shrub: [0.15, 0.26, 0.12],
    rock: [0.35, 0.33, 0.31], rockWarm: [0.45, 0.37, 0.31], lichen: [0.42, 0.43, 0.36], scree: [0.4, 0.37, 0.33],
    sat: 0.5, satV: 1.15, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.44, 0.43, 0.41], [0.5, 0.47, 0.43], [0.39, 0.38, 0.37], [0.55, 0.49, 0.43], [0.47, 0.42, 0.38], [0.41, 0.4, 0.39]],   // (the basalt: dark grey, a little brown, the red-brown of the tuff)
    centre: [0.95, 0.95, 0.92], dash: [4, 10], solidNear: 70,
    shoulder: [0.68, 0.78, 0.92],
    cragFar: 1, blockFar: 22, mouthOut: true, noRockLC: [1, 3], flowers: 0, plantR: [140, 45],   // (the ledges below carry the rock: no lone smooth boulders on the green slopes, no cushions of mixed flowers, no source names them here)
    fans: [[0.86, 0.1, 0.1], [0.12, 0.42, 0.2], [0.95, 0.95, 0.95], [0.98, 0.82, 0.14], [0.14, 0.32, 0.62], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.55, 0.62, 0.7]],
    cars: [[0.9, 0.9, 0.88], [0.72, 0.73, 0.74], [0.5, 0.53, 0.58], [0.24, 0.36, 0.6], [0.6, 0.12, 0.1], [0.42, 0.43, 0.45]],
    roofs: [[0.8, 0.46, 0.32], [0.74, 0.41, 0.29], [0.84, 0.53, 0.38], [0.66, 0.4, 0.3], [0.72, 0.48, 0.38]],
    sheep: 0, portal: 0, shrubR: 110,   // (the phone's load: the heath's shrubs only within 110 m of the road, past it the ground's own shrub colour, as on the other passes)
    // (the far slopes: the woods of laurel, eucalyptus and pine up to ~1,250 m, the heath of the plateau above them, the basalt on the steep
    // faces; the sea: wet, the far land's water, the Atlantic's deep blue where the shared far view takes a look's own (irFar))
    far: { lo: [0.3, 0.42, 0.2], hi: [0.36, 0.34, 0.3], dw: [0.36, 0.36, 0.24], snow: 9000, tree: [1350, 1150], fc: [0.13, 0.24, 0.11], dwb: [1200, 1350, 1900, 1750], rk: [1750, 1900], wet: [0.2, 0.35, 0.52] },
  };

  /* ---- the places of the landmarks (OpenStreetMap, game metres: x east, z south from the start line) ---- */
  const VIEW1 = [524, -407], SHRINE = [482, -426], VIEW2 = [322, -508];   // (the viewpoint above the town and the wayside shrine by it, the viewpoint over the coast lower down)
  const ROUND = [1043, -810], LIGHT = [1362, -1231];   // (the roundabout at the line, its fountain and statue; the lighthouse on the islet off the point)
  // the town's three palms and its single trees by the road (natural=tree, leaf_type of the palms; OSM, ODbL 1.0, read 21. 12. 2026): the
  // invented palms that stood here are gone; the trees are laurels as the game's others (the map does not say which kind)
  const PALMS = [[1035.1, -846.6], [1052.6, -841.9], [1054.0, -848.7]];
  const TREES = [[479.9, -102.7], [475.0, -105.6], [467.4, -103.8], [462.9, -107.7], [459.1, -112.7], [457.0, -118.2], [456.0, -124.2], [455.0, -129.4],   // (by the roundabout above)
    [650.9, -710.9], [654.5, -717.4], [659.9, -724.2], [664.2, -725.1], [669.7, -726.0], [646.7, -742.6], [656.0, -746.5], [652.7, -760.7],   // (by the square)
    [1011.1, -770.2], [1019.8, -775.5], [965.1, -823.5], [980.5, -820.0], [994.9, -816.3],   // (before the finish)
    [1108.0, -833.3], [1097.4, -836.4], [1087.0, -815.7], [1064.0, -854.6], [1062.0, -848.2], [1059.1, -840.6]];   // (past it, by the sea)
  // the low forest on the slope between the hairpins (natural=wood, w134208099; OSM, ODbL 1.0, read 23. 12. 2026), ~1,730-3,400 m after the start:
  // no vines in it, no scrub, few of the terraces' walls, but low trees close together (L.extra); [x, z, x, z, ...]
  const WOOD = [
    -739, -120, -748, -154, -708, -192, -671, -218, -611, -228, -598, -253, -608, -274, -600, -290, -551, -264, -502, -267, -464, -290, -383, -304, -304,
    -315, -243, -290, -178, -304, -125, -349, -112, -397, -40, -434, 79, -525, 103, -595, 121, -595, 125, -593, 130, -494, 140, -472, 172, -477, 206,
    -509, 238, -548, 262, -566, 314, -605, 444, -619, 449, -607, 484, -604, 489, -623, 548, -594, 578, -571, 560, -546, 478, -437, 448, -423, 446, -380,
    431, -350, 378, -363, 340, -348, 278, -316, 220, -313, 136, -279, 69, -232, 10, -226, 3, -192, -37, -178, -73, -174, -73, -147, -121, -122, -149, -88,
    -155, -58, -217, -69, -228, -76, -254, -78, -283, -51, -316, -103, -294, -159, -348, -164, -364, -152, -401, -164, -417, -136, -425, -74, -387, -37,
    -369, -4, -366, 11, -377, 38, -392, 57, -389, 88, -429, 110, -426, 127, -438, 131, -442, 97, -436, 90, -435, 42, -443, 16, -457, -10, -510, -38, -541,
    -37, -560, -23, -582, -52, -574, -70, -608, -151, -623, -174, -662, -163, -667, -133, -687, -132, -692, -111, -712, -109];
  // the two woods by the first 670 m, on the road's right (landuse=forest w1185560670 and natural=wood w1185560671; OSM, ODbL 1.0, read
  // 25. 12. 2026): the satellite's cover has mostly grass and scrub there, so the low forest stands on them by the same rule
  const WOODS = [WOOD, [80, -69, 80, -55, 76, -39, 52, -22, 70, 2, 96, -1, 115, 33, 163, 25, 200, 12, 229, -6, 244, -31, 229, -46, 251, -61, 273, -59, 284, -75,
    316, -92, 243, -106, 234, -124, 173, -141, 163, -106, 111, -86, 80, -98, 67, -87],
    [234, -124, 242, -144, 345, -137, 405, -120, 374, -51, 332, -50, 314, -24, 279, -31, 251, -61, 273, -59, 284, -75, 316, -92, 243, -106]]
    .map(p => ({ p, b: [0, 1].map(k => { const a = p.filter((v, i) => (i & 1) === k); return [Math.min(...a), Math.max(...a)]; }) }));
  const inside = ({ p, b }, x, z) => { if (x < b[0][0] || x > b[0][1] || z < b[1][0] || z > b[1][1]) return false;
    let c = false; for (let a = 0, d = p.length - 2; a < p.length; d = a, a += 2) { const za = p[a + 1], zb = p[d + 1];
      if ((za > z) !== (zb > z) && x < (p[d] - p[a]) * (z - za) / (zb - za) + p[a]) c = !c; } return c; };
  const inWood = (x, z) => WOODS.some(w => inside(w, x, z));
  const marks = [];   // (the build under way: [what, x, z, the road's heading, the side, the road's index])
  const mapped = [];   // (the mapped trees' places)
  let HOUSES = [], LC0 = null;   // (OpenStreetMap's buildings, taken from the shared builder; the land cover as the data has it, before L.pre's changes)
  const SCRUB = 0.5;   // (the scrub's cells where the noise is below this: the pasture's grass)

  // a place by the road beyond its barrier: the map's point, moved out along the road's normal when it lies within the road's room (o: metres
  // beyond the barrier); [x, z, the road's heading there, the side, the road's index]
  function besideRoad(x0, z0, o) {
    const n = vrNear(x0, z0); let x = x0, z = z0; if (n.i < 0) return [x, z, 0, 1, -1];
    const i = n.i, sd = n.lat >= 0 ? 1 : -1, bar = sd > 0 ? T.br[i] : T.bl[i];
    if (Math.abs(n.lat) < bar + o) { const to = sd * (bar + o); x += T.nx[i] * (to - n.lat); z += T.nz[i] * (to - n.lat); }
    return [x, z, T.hd[i], sd, i];
  }

  /* ---- before the terrain: the sea floor dug down under the water, the land cover's forest left to this file's own trees, the natural pools
     at the shore left to the sea, the shared builder's huts taken over (the white houses: L.extra), the landmarks' level plots and room ---- */
  LOOK.pre = function ({ P, exclPush, blds }) {
    marks.length = 0; mapped.length = 0; HOUSES = blds.splice(0, blds.length);
    const seaY = -P.D.base;
    for (let k = 0; k < P.dem.length; k++) if (P.dem[k] < seaY + 1.2) P.dem[k] = seaY - 8;   // (the model's sea at 0 m: the floor ~8 m under the water)
    // (the land cover for the shared builder: the forest a class it plants nothing on (5: its lakes are def.lakes', not the cover's), this file's
    // eucalyptus and laurel there over the satellite's colour; the scrub in patches, about half of it the pasture's grass (fewer of the shared
    // builder's mats: the phone's load); no snow (the surf, a pale cliff): the rock)
    const lc = P.lc, L = P.L; LC0 = Uint8Array.from(lc);
    for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) { const k = j * L.nx + i, c = lc[k];
      if (c === 1 || ((c === 0 || c === 2) && inWood(L.x0 + (i + 0.5) * L.cell, L.z0 + (j + 0.5) * L.cell))) lc[k] = 5; else if (c === 6) lc[k] = 4;   // (the low forest's cells too)
      else if (c === 2 && P.n5(L.x0 + (i + 0.5) * L.cell, L.z0 + (j + 0.5) * L.cell) < SCRUB) lc[k] = 0; }
    for (let k = P.lakes.length - 1; k >= 0; k--) if (P.lakes[k].h < seaY + 12) P.lakes.splice(k, 1);   // (the pools in the lava: the sea's)
    const pad = (x, z, i, r) => { const p = { x, z, r, b: 8, h: T.hy[i] - 0.25 }; P.pads.push(p); exclPush(x, z, r + 2); };
    { const [x, z, hd, sd, i] = besideRoad(VIEW1[0], VIEW1[1], 4.5); if (i >= 0) { pad(x, z, i, 6); marks.push(['view', x, z, hd, sd, i]); } }
    { const [x, z, hd, sd, i] = besideRoad(SHRINE[0], SHRINE[1], 1.2); marks.push(['shrine', x, z, hd, sd, i]); exclPush(x, z, 1.8); }
    { const [x, z, hd, sd, i] = besideRoad(VIEW2[0], VIEW2[1], 4.0); if (i >= 0) { pad(x, z, i, 5); marks.push(['view', x, z, hd, sd, i]); } }
    { const [x, z, hd, sd, i] = besideRoad(ROUND[0], ROUND[1], 5.0); if (i >= 0) { pad(x, z, i, 5); marks.push(['round', x, z, hd, sd, i]); } }
    marks.push(['light', LIGHT[0], LIGHT[1], 0, 1, -1]); exclPush(LIGHT[0], LIGHT[1], 7);
    for (const [x0, z0] of PALMS) { const [x, z, hd, sd, i] = besideRoad(x0, z0, 1.5); marks.push(['palm', x, z, hd, sd, i]); exclPush(x, z, 1.6); }
    for (const [x0, z0] of TREES) { let [x, z, , , i] = besideRoad(x0, z0, 1.8);
      if (i >= 0 && LOOK.inLot && LOOK.inLot(x, z)) for (let d = 0.5, x1 = x, z1 = z; d < 14; d += 0.5) {   // (moved onto a car park: along the road to its edge, as on the map)
        const e = [1, -1].find((k) => !LOOK.inLot(x1 + T.tx[i] * d * k, z1 + T.tz[i] * d * k)); if (e) { [x, z] = besideRoad(x1 + T.tx[i] * d * e, z1 + T.tz[i] * d * e, 1.8); if (!LOOK.inLot(x, z)) break; } }
      mapped.push([x, z]); exclPush(x, z, 2.2); }
  };

  // The houses the shared builder left out (a corner under 1.2 m past the road's barrier; the game's road is wider than the real one): moved
  // straight back from the road in steps of 2.5 m, up to 10 m, and set down only where they reach into nothing: no other house, side road,
  // landmark, mapped tree, nor what the roadside's file lays (room: its circles [x, z, r]; called at the end of its LK.pre). The barrier
  // and the road stay as they are (the user's choice, 23. 12. 2026: hise-zamik 3). Kept at the end of HOUSES: the others' colours do not change
  const BACK = { list: [], left: 0 };
  LOOK.back = BACK;
  LOOK.housesBack = function (P, exclPush, room) {
    BACK.list = []; BACK.left = 0;
    const cor = (b, m) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), l = b.L / 2 + m, w = b.W / 2 + m; return [[0, 0], [-l, -w], [l, -w], [l, w], [-l, w]].map(([u, v]) => [b.x + c * u - s * v, b.z + s * u + c * v]); };
    const gap = (a, b) => {   // (two rectangles: the widest gap over their four axes; under 0 they overlap by that much)
      const A = cor(a, 0), B = cor(b, 0); let g = -1e9;
      for (const t of [a.ang, a.ang + Math.PI / 2, b.ang, b.ang + Math.PI / 2]) { const c = Math.cos(t), s = Math.sin(t), pa = A.map(p => p[0] * c + p[1] * s), pb = B.map(p => p[0] * c + p[1] * s);
        g = Math.max(g, Math.min(...pa) - Math.max(...pb), Math.min(...pb) - Math.max(...pa)); } return g; };
    const reach = (b, x, z, r) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z, u = Math.max(0, Math.abs(dx * c + dz * s) - b.L / 2), v = Math.max(0, Math.abs(dz * c - dx * s) - b.W / 2); return u * u + v * v < r * r; };
    const things = [...room, ...P.pads.map(p => [p.x, p.z, p.r]), ...mapped.map(([x, z]) => [x, z, 1]), ...marks.map(([k, x, z]) => [x, z, k === 'light' ? 7 : 1.5])];
    const onRoad = (b) => { for (let i = 0; i < T.N; i++) if (reach(b, T.px[i], T.pz[i], T.def.halfWidth + 5)) return true; return false; };   // (at least 5 m from the asphalt)
    const onStub = (b) => { for (let u = -b.L / 2; u <= b.L / 2 + 0.01; u += b.L / Math.ceil(b.L)) for (let v = -b.W / 2; v <= b.W / 2 + 0.01; v += b.W / Math.ceil(b.W)) {
      const c = Math.cos(b.ang), s = Math.sin(b.ang); if (API.vrStubAt(b.x + c * u - s * v, b.z + s * u + c * v, 0.3)) return true; } return false; };
    for (const [x0, z0, L0, W0, ang, h, kind] of T.def.bld || []) {
      if (L0 < 2 || W0 < 2) continue; const b = { x: x0, z: z0, L: L0, W: W0, ang, h, kind };   // (the test on the map's footprint, as the builder's; drawn up to 34 x 20 m)
      const hit = () => { for (const [x, z] of cor(b, 0)) { const n = vrNear(x, z); if (n.i >= 0 && n.dd < 1.2) return n; } return null; };
      let n = hit(); if (!n || HOUSES.some(o => Math.hypot(o.x - x0, o.z - z0) < 0.5)) continue;   // (it stands already)
      b.L = Math.min(L0, 34); b.W = Math.min(W0, 20); let k = 0;
      for (; n && k < 4; k++) { const i = n.i, sd = (b.x - T.px[i]) * T.nx[i] + (b.z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1; b.x += T.nx[i] * sd * 2.5; b.z += T.nz[i] * sd * 2.5; n = hit(); }
      if (n || API.vrDist(b.x, b.z) >= 430 || onRoad(b) || HOUSES.some(o => gap(b, o) < 0) || things.some(([x, z, r]) => reach(b, x, z, r)) || onStub(b)) { BACK.left++; continue; }
      b.back = k * 2.5; HOUSES.push(b); BACK.list.push(b); exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5); }
  };

  /* ---- the trees of leaf cards (the user's answer of 25. 12. 2026, question 692: the trees more like the real ones; so not the soft clumps of
     5. 11. 2026): a trunk, branches and sprays of leaves on small cards round a dark inside, the leaves painted by species in one picture of this
     build (atlasTex). By the sources in docs/proge/portomoniz.md: the blue gum with long hanging leaves on pale bark shed in strips; the laurel
     and the faya, dense crowns of dark lance leaves; the tree heath, upright feathery plumes. Unit height 1 as before, the instances scale and
     tint them ---- */
  const AN = 1024, AC = 256, AMEAN = 0.575;
  const cell = (i, j) => [(i * AC + 8) / AN, 1 - ((j + 1) * AC - 8) / AN, ((i + 1) * AC - 8) / AN, 1 - (j * AC + 8) / AN];   // (u0, v bottom, u1, v top)
  const CE = { euc: [cell(0, 0), cell(1, 0)], laur: [cell(2, 0), cell(3, 0)], faya: [cell(0, 1), cell(3, 0)], heath: [cell(1, 1), cell(2, 1)], core: cell(3, 1), fern: cell(0, 2),
    hang: [cell(1, 2), cell(2, 2)], grass: [cell(3, 2), cell(0, 3)], shrub: cell(1, 3), aeon: cell(2, 3), bark: cell(3, 3) };
  let AT = null;
  // the picture, 4 x 4 cells: r = tone, g = how solid (the leaves' cut and their shadow's), b = hue (0 brown twig, 0.5 the plant's own green, 1 a
  // yellow young leaf or a dry blade); what is empty has the mean tone, so nothing dark bleeds into the edges
  const aniso = (t) => { if (t.anisotropy !== 1) { t.anisotropy = 1; t.needsUpdate = true; } };   // (one tap a look-up, on every tier)
  function atlasTex() {
    if (AT) return AT;
    const c = document.createElement('canvas'), R = rng(6121), PI = Math.PI; c.width = c.height = AN;
    const x = c.getContext('2d'), q = (v) => Math.round(clamp(v, 0, 1) * 255), col = (t, s, h) => 'rgb(' + q(t) + ',' + q(s) + ',' + q(h) + ')', rr = (a, b) => a + (b - a) * R();
    x.fillStyle = col(AMEAN, 0, 0.5); x.fillRect(0, 0, AN, AN); x.lineCap = 'round';
    const into = (i, j, f) => { x.save(); x.beginPath(); x.rect(i * AC, j * AC, AC, AC); x.clip(); x.translate(i * AC, j * AC); f(); x.restore(); };
    // a leaf from (px, py) toward a, l long, w wide, bent by k: a dark half and a light one
    const leaf = (px, py, a, l, w, t, h, k = 0) => {
      const ca = Math.cos(a), sa = Math.sin(a), ex = px + ca * l, ey = py + sa * l, mx = px + ca * l * 0.42 - sa * l * k, my = py + sa * l * 0.42 + ca * l * k;
      x.fillStyle = col(t * 0.82, 1, h); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(mx - sa * w, my + ca * w, ex, ey); x.quadraticCurveTo(mx + sa * w, my - ca * w, px, py); x.fill();
      x.fillStyle = col(t * 1.14, 1, h); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(mx - sa * w, my + ca * w, ex, ey); x.quadraticCurveTo(mx, my, px, py); x.fill();
    };
    const line = (P, w, t, h) => { x.strokeStyle = col(t, 1, h); x.lineWidth = w; x.beginPath(); x.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) x.lineTo(P[i], P[i + 1]); x.stroke(); };
    // a cushion of leaves seen from outside: fifteen small leafy clumps, each light on top and dark below, with dark gaps between them; tip: how yellow the young leaves on top
    const round = () => { const P = [[128, 128, 34]]; for (const [m, d0, r0, r1] of [[5, 47, 24, 34], [9, 91, 17, 28]]) for (let k = 0; k < m; k++) { const a = (k + rr(-0.28, 0.28)) / m * TAU, d = d0 * rr(0.84, 1.1); P.push([128 + Math.cos(a) * d, 128 + Math.sin(a) * d, rr(r0, r1)]); } return P; };
    const cushion = (P, n, l, w, tip, hang) => {
      for (let k = 0; k < n * 5; k++) { const h = P[k % P.length], a = R() * TAU, d = Math.sqrt(R()) * h[2]; leaf(h[0] + Math.cos(a) * d, h[1] + Math.sin(a) * d, hang ? PI / 2 + rr(-0.6, 0.6) : R() * TAU, l * rr(0.8, 1.3), w, rr(0.13, 0.3), 0.46); }
      P.sort((a, b) => a[1] - b[1]); for (const [hx, hy, r] of P) { const br = rr(0.8, 1.14); for (let k = 0; k < n; k++) {
        const f = k / n, a = R() * TAU, d = Math.sqrt(R()) * r * (0.98 - f * 0.3), px = hx + Math.cos(a) * d, py = hy + Math.sin(a) * d * 0.92 - f * r * 0.24, u = (hy - py) / r;
        leaf(px, py, hang ? PI / 2 - Math.cos(a) * 0.55 + rr(-0.5, 0.5) : a + rr(-0.8, 0.8), l * rr(0.7, 1.15), w * rr(0.8, 1.2), clamp(0.5 + u * 0.4 + f * 0.17 + rr(-0.12, 0.12), 0.16, 1) * br, 0.5 + tip * R() * Math.max(0, u + f - 0.4), rr(-0.12, 0.12)); } }
    };
    into(2, 0, () => cushion(round(), 36, 18, 7, 0.22)); into(0, 1, () => cushion(round(), 42, 15.5, 5, 0.42));
    // a branch from below with side twigs, leaves along both sides of each
    // the blue gum: an airy spray, small bunches of long hanging leaves at the ends of forked twigs, the sky between them
    const gum = (P) => { P = P.map(([a, b, r]) => [a + rr(-6, 6), b + rr(-6, 6), r * rr(0.88, 1.14)]); for (const [a, b, r] of P) { const s = rr(0.4, 0.6); line([128, 148, lerp(128, a, s) + rr(-9, 9), lerp(148, b, s * 0.8) - 8, a, b - r * 0.3], 2.6, 0.5, 0.2); } cushion(P, 30, 27, 5.6, 0.16, true); };
    into(0, 0, () => gum([[122, 40, 24], [172, 52, 20], [70, 58, 22], [214, 86, 20], [38, 98, 19], [108, 92, 25], [160, 104, 24], [72, 132, 21], [128, 146, 22], [200, 142, 21], [96, 190, 19], [164, 188, 20], [34, 158, 15]]));
    into(1, 0, () => gum([[96, 34, 22], [148, 48, 23], [196, 60, 18], [48, 70, 20], [112, 88, 23], [172, 98, 22], [222, 114, 16], [66, 116, 22], [30, 128, 14], [124, 138, 24], [188, 150, 21], [80, 168, 20], [146, 186, 21], [108, 212, 15]]));
    // a bough of the same leaves: a forked twig with clumps along it, open on one side
    into(3, 0, () => { line([124, 252, 122, 178, 134, 112, 126, 52], 5, 0.4, 0.1); line([123, 190, 84, 142, 70, 92], 3, 0.4, 0.1); line([130, 150, 176, 118, 190, 78], 3, 0.4, 0.1);
      cushion([[126, 46, 27], [166, 60, 21], [88, 66, 23], [198, 84, 24], [138, 90, 28], [56, 104, 23], [98, 112, 26], [178, 122, 27], [214, 128, 17], [134, 142, 28], [76, 154, 24], [172, 168, 23], [112, 182, 22]].map(([a, b, r]) => [a + rr(-5, 5), b + rr(-5, 5), r * rr(0.9, 1.12)]), 34, 17, 6.4, 0.3); });
    // the tree heath: plumes of fine needles, upright and spreading, the ones behind dark
    const plumes = (n) => { for (let t = 0; t < 3; t++) for (let k = 0; k < n; k++) {
      const a = -PI / 2 + rr(-0.95, 0.95), px = 128 + rr(-34, 34), py = 250 - rr(0, 74), L = rr(80, 148) * (1 - Math.abs(a + PI / 2) * 0.22), kk = rr(-0.25, 0.25), m = Math.round(L / 2.3), v = [0.34, 0.58, 0.84][t] * rr(0.86, 1.14);
      let bx = px, by = py, aa = a; line([px, py, px + Math.cos(a) * L * 0.5, py + Math.sin(a) * L * 0.5], 2.4, 0.4, 0.08);
      for (let i = 0; i < m; i++) { const f = i / m, l = (1 - f * 0.72) * 17; aa = a + kk * f; bx += Math.cos(aa) * L / m; by += Math.sin(aa) * L / m; if (f < 0.12) continue;
        for (const s of [1, -1]) { const u = aa + s * rr(0.35, 1.05); line([bx, by, bx + Math.cos(u) * l, by + Math.sin(u) * l], 2.5, v * (0.62 + f * 0.62) * rr(0.8, 1.2), 0.46 + f * 0.26); } }
    } };
    into(1, 1, () => plumes(9)); into(2, 1, () => plumes(12));
    // the dark inside of a crown, solid
    into(3, 1, () => { x.fillStyle = col(0.3, 1, 0.5); x.fillRect(0, 0, AC, AC); for (let k = 0; k < 420; k++) leaf(rr(0, AC), rr(0, AC), R() * TAU, rr(16, 34), rr(7, 13), rr(0.16, 0.5), 0.5, rr(-0.1, 0.1)); });
    // a fern: fronds arching out from the middle, their leaflets shorter to the tip
    into(0, 2, () => { for (let t = 0; t < 2; t++) for (let k = 0; k < 9; k++) {
      const a = -PI / 2 + (k / 8 - 0.5) * 2.5 + rr(-0.12, 0.12), L = rr(112, 146), drop = Math.abs(Math.cos(a)) * rr(34, 74), v = t ? 0.86 : 0.5; let ox = 128, oy = 246;
      for (let i = 1; i <= 24; i++) { const f = i / 24, px = 128 + Math.cos(a) * L * f, py = 246 + Math.sin(a) * L * f + drop * f * f, d = Math.atan2(py - oy, px - ox), l = 27 * Math.sin(PI * Math.min(1, 0.16 + f * 0.8)) + 3; line([ox, oy, px, py], 1.8, v * 0.8, 0.3);
        for (const s of [1, -1]) leaf(px, py, d + s * 1.15, l, 6.4, v * rr(0.84, 1.18), 0.52 + f * 0.2); ox = px; oy = py; }
    } });
    // what hangs over a wall or a rock: trailing stems with small leaves, close at the top, a few long ones
    const hang = (n, w) => { for (let t = 0; t < 3; t++) for (let k = 0; k < n; k++) {
      let px = rr(14, 242), py = 6; const L = rr(50, 236) * (0.55 + 0.45 * R()), v = [0.36, 0.58, 0.84][t] * rr(0.85, 1.15); let a = PI / 2;
      for (let y = 0; y < L; y += 7) { a = PI / 2 + Math.sin(y * 0.05 + k) * 0.3; const nx = clamp(px + Math.cos(a) * 7, 12, 244), ny = py + 7; line([px, py, nx, ny], 1.6, 0.42, 0.14); px = nx; py = ny; for (const s of [1, -1]) leaf(px, py, a + s * rr(0.6, 1.5), rr(11, 19) * (1 - y / L * 0.35), w, v * rr(0.8, 1.2), 0.5 + 0.3 * R() * t / 2); }
    } };
    into(1, 2, () => hang(9, 11)); into(2, 2, () => hang(6, 8));
    // tufts of grass: blades from below; dry: the share of yellow ones
    const tuft = (n, w, h0, h1, dry) => { for (let t = 0; t < 3; t++) for (let k = 0; k < n; k++) {
      const px = 128 + rr(-1, 1) * w, lean = (px - 128) / w * 0.5 + rr(-0.42, 0.42), L = rr(h0, h1) * (1 - Math.abs(lean) * 0.3), d = R() < dry, ex = px + Math.sin(lean) * L, ey = 250 - Math.cos(lean) * L * 0.96, mx = px + Math.sin(lean) * L * 0.3, my = 250 - L * 0.62, b = rr(2.2, 4);
      x.fillStyle = col([0.42, 0.66, 0.92][t] * rr(0.84, 1.16), 1, d ? rr(0.85, 1) : rr(0.5, 0.66)); x.beginPath(); x.moveTo(px - b, 250); x.quadraticCurveTo(mx - b, my, ex, ey); x.quadraticCurveTo(mx + b, my, px + b, 250); x.fill();
    } };
    into(3, 2, () => tuft(34, 58, 80, 190, 0.18)); into(0, 3, () => tuft(26, 46, 130, 236, 0.62));
    // a low shrub from outside: a few leafy clumps, each light on top and dark below, with gaps between them, so it still reads as leaves from afar
    into(1, 3, () => {
      const P = [[128, 130, 46]]; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + rr(-0.25, 0.25), d = rr(66, 84); P.push([128 + Math.cos(a) * d, 130 + Math.sin(a) * d, rr(28, 42)]); }
      for (let k = 0; k < 200; k++) { const h = P[k % 8], a = R() * TAU, d = Math.sqrt(R()) * h[2]; leaf(h[0] + Math.cos(a) * d, h[1] + Math.sin(a) * d, R() * TAU, rr(14, 24), 8, rr(0.14, 0.3), 0.45); }
      P.sort((a, b) => a[1] - b[1]); for (const [hx, hy, r] of P) { const br = rr(0.82, 1.12); for (let k = 0; k < 54; k++) {
        const f = k / 54, a = R() * TAU, d = Math.sqrt(R()) * r * (0.9 - f * 0.3), px = hx + Math.cos(a) * d, py = hy + Math.sin(a) * d * 0.9 - f * r * 0.26, u = (hy - py) / r;
        leaf(px, py, a + rr(-0.8, 0.8), rr(12, 19), 7, clamp(0.5 + u * 0.42 + f * 0.16 + rr(-0.1, 0.1), 0.18, 1) * br, 0.5 + 0.22 * R() * Math.max(0, u + f - 0.5), rr(-0.12, 0.12)); } }
    });
    // the houseleeks of the sea cliffs (Aeonium): flat rosettes of spoon leaves, ring in ring
    into(2, 3, () => { for (const [px, py, r] of [[84, 92, 66], [178, 104, 58], [122, 184, 62], [204, 196, 40], [48, 198, 38]]) for (let g = 0; g < 4; g++) { const n = 17 - g * 3, l = r * (1 - g * 0.22);
      for (let i = 0; i < n; i++) { const a = i / n * TAU + g * 0.3; leaf(px, py, a, l, l * 0.62, (0.5 + g * 0.15) * rr(0.9, 1.1), 0.6 + g * 0.08); } } });
    // bark, solid: pale, in long strips
    into(3, 3, () => { x.fillStyle = col(0.62, 1, 0.5); x.fillRect(0, 0, AC, AC); for (let k = 0; k < 150; k++) { const px = rr(0, AC), py = rr(-60, AC), L = rr(40, 170); line([px, py, px + rr(-5, 5), py + L * 0.5, px + rr(-7, 7), py + L], rr(1.5, 7), rr(0.42, 0.82), R() < 0.2 ? 0.16 : 0.5); } });
    AT = new THREE.CanvasTexture(c); AT.name = 'pmAtlas'; aniso(AT); return AT;
  }
  // the plant's shape in metres (w, h: one unit of its instances' scales in the middle of their sizes); every corner lit as a part of the crown
  // the levels of a plant's shape: by its index, n = how many of its indices draw it in full, f = how many after them
  // draw it from more than d metres away (0: nothing). levels() below picks them chunk by chunk; the far set casts the shadow too
  const LV = new WeakMap();
  class Cards {
    constructor(w, h) { this.w = w; this.h = h; this.P = []; this.N = []; this.C = []; this.U = []; this.I = []; }
    v(x, y, z, nx, ny, nz, c, s, u, v) {
      const w = this.w, h = this.h, a = nx * w, b = ny * h, d = nz * w, l = Math.hypot(a, b, d) || 1;
      this.P.push(x / w, y / h, z / w); this.N.push(a / l, b / l, d / l); this.C.push(c[0] * s, c[1] * s, c[2] * s); this.U.push(u, v); return this.P.length / 3 - 1;
    }
    // a card round p facing d, half its size a by b, turned by roll (0: its picture upright), shades s0 below and s1 above, lit from the middle o
    card(p, d, a, b, roll, e, c, s0, s1, o, up = 0.3, flip = false) {
      const l = Math.hypot(d[0], d[2]) || 1, rx = d[2] / l, rz = -d[0] / l, tx = d[1] * rz, ty = d[2] * rx - d[0] * rz, tz = -d[1] * rx, C = Math.cos(roll), S = Math.sin(roll), k = [];
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const f = i * a * C - j * b * S, g = i * a * S + j * b * C, X = p[0] + rx * f + tx * g, Y = p[1] + ty * g, Z = p[2] + rz * f + tz * g, nx = X - o[0], ny = Y - o[1], nz = Z - o[2], m = Math.hypot(nx, ny, nz) || 1;
        k.push(this.v(X, Y, Z, nx / m, ny / m + up, nz / m, c, g < 0 ? s0 : s1, (i < 0) !== flip ? e[0] : e[2], j < 0 ? e[1] : e[3]));
      }
      this.I.push(k[0], k[1], k[2], k[0], k[2], k[3]);
    }
    tube(P, n, c, e = CE.bark) {   // a trunk or a branch through P: [x, y, z, radius, shade]
      let last = null;
      P.forEach(([x, y, z, r, s], j) => {
        const ring = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, X = Math.cos(a), Z = Math.sin(a); ring.push(this.v(x + X * r, y, z + Z * r, X, 0.1, Z, c, s, lerp(e[0], e[2], i / n), lerp(e[1], e[3], j / (P.length - 1)))); }
        if (last) for (let i = 0; i < n; i++) this.I.push(last[i], ring[i], ring[i + 1], last[i], ring[i + 1], last[i + 1]); last = ring;
      });
    }
    core(x, y, z, r, ry, n, c, s) {   // the dark inside: a drum with two caps
      const e = CE.core, top = this.v(x, y + ry, z, 0, 1, 0, c, s, (e[0] + e[2]) / 2, e[3]), bot = this.v(x, y - ry, z, 0, -1, 0, c, s * 0.7, (e[0] + e[2]) / 2, e[1]), A = [], B = [];
      for (let i = 0; i <= n; i++) { const a = i / n * TAU, X = Math.cos(a), Z = Math.sin(a), u = lerp(e[0], e[2], i / n); A.push(this.v(x + X * r, y - ry * 0.32, z + Z * r, X, 0.1, Z, c, s * 0.8, u, lerp(e[1], e[3], 0.32))); B.push(this.v(x + X * r * 0.8, y + ry * 0.55, z + Z * r * 0.8, X, 0.7, Z, c, s, u, lerp(e[1], e[3], 0.75))); }
      for (let i = 0; i < n; i++) this.I.push(bot, A[i], A[i + 1], A[i], B[i], B[i + 1], A[i], B[i + 1], A[i + 1], B[i], top, B[i + 1]);
    }
    far(d) { this.n0 = this.I.length; this.d0 = d; }   // what follows is the same plant for more than d metres away: fewer and larger sprays (LV)
    geometry() {
      const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
      F('position', this.P, 3); F('normal', this.N, 3); F('color', this.C, 3); F('uv', this.U, 2); g.setIndex(this.I);
      if (this.n0) LV.set(g.index, { n: this.n0, f: this.I.length - this.n0, d: this.d0 }); return g;
    }
  }
  // a dense crown: n sprays shared among its lobes [x, y, z, r, ry] by their size, on what of them is outside the others, each turned to the
  // light a little; the lower and inner ones darker
  function crown(b, L, n, a, E, c, R, y0, y1) {
    const sum = L.reduce((s, l) => s + l[3] * l[3], 0), o = [L[0][0], y0 + (y1 - y0) * 0.25, L[0][2]];
    for (const l of L) {
      const m = Math.max(3, Math.round(n * 1.25 * l[3] * l[3] / sum)); let ph = R() * TAU;
      for (let i = 0; i < m; i++) {
        const y = 1 - (i + 0.5) / m * 1.5, s = Math.sqrt(Math.max(0, 1 - y * y)); ph += 2.39996; const d = [Math.cos(ph) * s, y, Math.sin(ph) * s], q = 0.84 + R() * 0.24, p = [l[0] + d[0] * l[3] * q, l[1] + d[1] * l[4] * q, l[2] + d[2] * l[3] * q];
        if (p[1] < y0 || L.some((k) => k !== l && Math.hypot((p[0] - k[0]) / k[3], (p[1] - k[1]) / k[4], (p[2] - k[2]) / k[3]) < 0.72)) continue;
        const f = i ? [d[0] + (R() - 0.5) * 0.9, d[1] + 0.35 + (R() - 0.5) * 0.7, d[2] + (R() - 0.5) * 0.9] : [d[0] * 0.5, 1, d[2] * 0.5], h = Math.hypot(f[0], f[1], f[2]) || 1, g = clamp((p[1] - y0) / (y1 - y0), 0, 1), k = a * (i ? 0.82 + R() * 0.4 : 1.4), t = 0.64 + 0.46 * g;   // (the first one lies flat and closes the top)
        b.card(p, [f[0] / h, f[1] / h, f[2] / h], k, k, (R() - 0.5) * 1.6, E[!i || R() < 0.72 ? 0 : 1], vary(c, R, 0.09), t * 0.72, t * 1.2, o, 0.3, R() < 0.5);
      }
    }
  }
  function eucGeo() {   // the blue gum: a tall pale trunk shedding its bark, a few long branches, airy bunches of hanging leaves at their ends (~165 faces)
    const b = new Cards(10.6, 22), R = rng(5317), bark = [0.56, 0.53, 0.455], col = [0.32, 0.415, 0.315];
    b.tube([[0, -0.6, 0, 0.42, 0.62], [0.22, 6.5, 0.1, 0.3, 0.92], [-0.1, 13.5, -0.12, 0.2, 1], [0.12, 19.6, 0.05, 0.06, 0.9]], 6, bark);
    const ends = [[0.12, 20.2, 0.05, 1.2]];
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + R() * 0.7, y0 = 8.6 + i * 1.35 + R() * 0.8, r = 2.55 + R() * 0.75 - i * 0.12, y1 = y0 + 2.5 + R() * 1.6, X = Math.cos(a), Z = Math.sin(a);
      b.tube([[X * 0.12, y0, Z * 0.12, 0.11, 0.9], [X * r * 0.62, lerp(y0, y1, 0.5), Z * r * 0.62, 0.075, 0.96], [X * r, y1, Z * r, 0.03, 0.9]], 3, bark); ends.push([X * r, y1, Z * r, 1]);
    }
    for (const [x, y, z, k] of ends) { const a0 = R() * TAU, f = clamp((y - 9) / 12, 0, 1); for (let j = 0; j < 5; j++) {
      const a = a0 + j * 1.2566 + (R() - 0.5) * 0.5, tl = 0.25 + R() * 0.45, r = j ? 0.75 * k : 0.1, d = [Math.cos(a) * Math.cos(tl), Math.sin(tl), Math.sin(a) * Math.cos(tl)], s = (0.6 + 0.42 * f) * (0.9 + R() * 0.2);
      b.card([x + Math.cos(a) * r, y - 0.55 + (R() - 0.5) * 0.9, z + Math.sin(a) * r], d, 1.18 * k, 1.42 * k, (R() - 0.5) * 0.5, CE.euc[j % 2], vary(col, R, 0.08), s * 0.8, s * 1.12, [0, 13, 0], 0.3, R() < 0.5);
    } }
    {   // (from afar: the trunk and two sprays a bunch, ~45 faces)
      b.far(38); b.tube([[0, -0.6, 0, 0.42, 0.62], [0.1, 10, 0, 0.27, 0.96], [0.12, 19.6, 0.05, 0.06, 0.9]], 3, bark);
      for (const [x, y, z, k] of ends) { const a0 = R() * TAU, f = clamp((y - 9) / 12, 0, 1); for (let j = 0; j < 2; j++) {
        const a = a0 + j * Math.PI, tl = 0.35 + R() * 0.4, d = [Math.cos(a) * Math.cos(tl), Math.sin(tl), Math.sin(a) * Math.cos(tl)], s = 0.6 + 0.42 * f;
        b.card([x + Math.cos(a) * 0.35 * k, y - 0.5, z + Math.sin(a) * 0.35 * k], d, 1.62 * k, 1.75 * k, (R() - 0.5) * 0.5, CE.euc[j], vary(col, R, 0.08), s * 0.8, s * 1.12, [0, 13, 0], 0.3, R() < 0.5);
      } }
    }
    return b.geometry();
  }
  function laurelGeo() {   // the laurel and the til of the old woods, the fruit trees by the houses: a short trunk that forks under a dense crown of several domes (~240 faces, on NIZKA ~170)
    const b = new Cards(9.4, 10), R = rng(5319), col = [0.178, 0.25, 0.136], bark = [0.33, 0.305, 0.27];
    b.tube([[0, -0.4, 0, 0.32, 0.7], [0.12, 2.6, 0.08, 0.22, 0.9], [0.5, 5, 0.3, 0.1, 0.7]], 5, bark); b.tube([[0.1, 2.2, 0.06, 0.15, 0.85], [-1.3, 4.6, -0.7, 0.07, 0.7]], 3, bark);
    const lobes = [[0, 6.5, 0, 2.75, 2.5], [2.25, 5.1, 0.9, 1.95, 1.75], [-2.1, 5.3, -1.1, 2.05, 1.8], [0.4, 4.8, -2.4, 1.85, 1.6], [-1.5, 5.6, 2.1, 1.8, 1.65], [2.3, 6.6, -1.5, 1.35, 1.25], [0.2, 5.0, 0.6, 2.1, 1.9]];
    b.core(0, 5.4, 0, 2.35, 2.3, 6, col, 1.75);
    crown(b, lobes, LOD.tier > 0 ? 76 : 60, LOD.tier > 0 ? 0.9 : 0.98, CE.laur, col, R, 2.7, 9);   // (NIZKA: fewer and larger)
    { b.far(38); b.tube([[0, -0.4, 0, 0.32, 0.7], [0.4, 4.6, 0.25, 0.14, 0.75]], 3, bark); b.core(0, 5.4, 0, 2.35, 2.3, 4, col, 1.75); crown(b, lobes, 26, 1.42, CE.laur, col, R, 2.7, 9); }   // (from afar: ~70 faces)
    return b.geometry();
  }
  // the scrub of the banks between the legs, for the shared builder's places and sizes (one unit wide): three or four bushes of their own height grown together, not
  // one dome; the tree heath's shoots stand out of it, the faya and the laurel close round it (kind 0 mostly heath, 1 mostly broad leaves; ~100 faces)
  function bushGeo(kind) {
    const b = new Cards(1.2, 0.66), R = rng(5347 + kind * 11), he = [0.2, 0.225, 0.13], fa = [0.142, 0.195, 0.108];
    const L = kind ? [[-0.1, 0.06, 0.29, 0.5, 0], [0.32, -0.16, 0.22, 0.6, 1], [0.14, 0.38, 0.2, 0.3, 0], [-0.42, -0.24, 0.17, 0.34, 0]] : [[0.12, -0.04, 0.28, 0.64, 1], [-0.3, 0.2, 0.24, 0.42, 0], [-0.2, -0.32, 0.2, 0.5, 1], [0.4, 0.3, 0.16, 0.28, 0]];
    L.forEach(([x, z, r, h, heath], k) => {
      const c = heath ? he : fa, o = [x, h * 0.2, z], a0 = R() * TAU; if (k < 2) b.core(x, h * 0.4, z, r * 0.74, h * 0.42, k ? 3 : 4, c, 1.75);
      b.card([x, h * 0.86, z], [Math.cos(a0) * 0.35, 0.94, Math.sin(a0) * 0.35], r * 0.95, r * 1.05, R() * TAU, CE.shrub, vary(c, R, 0.08), 0.98, 1.14, o, 0.6, R() < 0.5);   // (its top closed)
      const n = heath ? 9 : 8; for (let i = 0; i < n; i++) {
        const u = i % 2, a = a0 + i / n * TAU + (R() - 0.5) * 0.5, tl = heath ? 0.3 + R() * 0.45 : 0.5 + u * 0.35 + R() * 0.25, q = heath ? 0.42 + (1 - u) * 0.42 : 0.86 - u * 0.36, y = h * (heath ? 0.36 + u * 0.36 : 0.32 + u * 0.36) + (R() - 0.5) * 0.05, g = clamp(y / 0.6, 0, 1), m = (heath ? 0.68 : 0.62) * (0.85 + R() * 0.35);
        b.card([x + Math.cos(a) * r * q, y, z + Math.sin(a) * r * q], [Math.cos(a) * Math.cos(tl), Math.sin(tl), Math.sin(a) * Math.cos(tl)], r * m, Math.min(0.26, h * (heath ? 0.46 : 0.42)) * (0.9 + R() * 0.3), (R() - 0.5) * 0.7, heath ? CE.heath[i % 3 ? 0 : 1] : CE.shrub, vary(c, R, 0.14), 0.44 + 0.28 * g, 0.96 + 0.26 * g, o, 0.35, R() < 0.5);
      }
    });
    b.far(16); L.forEach(([x, z, r, h, heath], k) => {   // (from afar: ~30 faces)
      const c = heath ? he : fa, o = [x, h * 0.2, z], a0 = R() * TAU, e = heath ? CE.heath[0] : CE.shrub; if (k < 2) b.core(x, h * 0.4, z, r * 0.74, h * 0.42, 3, c, 1.75);
      b.card([x, h * 0.86, z], [Math.cos(a0) * 0.35, 0.94, Math.sin(a0) * 0.35], r * 1.1, r * 1.2, R() * TAU, CE.shrub, vary(c, R, 0.08), 0.98, 1.14, o, 0.6);
      for (let i = 0; i < 3; i++) { const a = a0 + i / 3 * TAU, tl = 0.45 + R() * 0.2, q = 0.68; b.card([x + Math.cos(a) * r * q, h * 0.48, z + Math.sin(a) * r * q], [Math.cos(a) * Math.cos(tl), Math.sin(tl), Math.sin(a) * Math.cos(tl)], r * 1.15, Math.min(0.4, h * 0.72), (R() - 0.5) * 0.5, e, vary(c, R, 0.14), 0.52, 1.1, o, 0.4, R() < 0.5); }
    });
    return b.geometry();
  }
  function matGeo() {   // the knee-high scrub in the pasture, where the shared builder sets four green balls: a low hummock of broad leaves and heath, a fern by it (30 faces); high in the middle, so on a slope it never shows as a ring
    const b = new Cards(1.6, 0.57), R = rng(5399), he = [0.195, 0.225, 0.125], sh = [0.15, 0.2, 0.11], o = [0, -0.3, 0];
    const at = (a, r, y, tl, w, h, e, c, s0) => b.card([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * Math.cos(tl), Math.sin(tl), Math.sin(a) * Math.cos(tl)], w, h, (R() - 0.5) * 0.5, e, vary(c, R, 0.14), s0, 1.1, o, 0.5, R() < 0.5);
    b.card([0.02, 0.48, -0.02], [0.1, 0.99, 0.05], 0.44, 0.42, 0.7, CE.shrub, vary(sh, R, 0.08), 1, 1.12, o, 0.6);
    for (let i = 0; i < 7; i++) at(i / 7 * TAU + R() * 0.4, 0.44 + R() * 0.1, 0.22 + R() * 0.07, 0.5 + R() * 0.3, 0.36 + R() * 0.08, 0.4, CE.shrub, sh, 0.5);
    for (let i = 0; i < 5; i++) at(i * 2.39996 + 0.5, 0.2 + i * 0.09, 0.42 - i * 0.03, 0.3 + R() * 0.35, 0.32, 0.27 + R() * 0.06, CE.heath[i % 2], he, 0.62);
    at(0.44, 0.72, 0.12, 0.76, 0.4, 0.24, CE.fern, [0.2, 0.28, 0.125], 0.8); at(3.7, 0.7, 0.12, 0.76, 0.38, 0.24, CE.fern, [0.2, 0.28, 0.125], 0.8);
    return b.geometry();
  }
  function lowGeo(kind) {   // the low forest's trees, leafy to the ground: 0 the faya and the laurel, 1 the tree heath on its thin twisted stems (~75 faces); 2 either far from the road (~35)
    const b = new Cards(4, 4), R = rng(5327 + kind), heath = kind === 1, col = heath ? [0.196, 0.25, 0.158] : [0.178, 0.25, 0.128], bark = [0.33, 0.29, 0.25];
    const L2 = [[0.1, 2.2, 0, 1.45, 1.6], [-0.7, 1.5, 0.6, 1.15, 1.2]];
    if (kind === 2) { b.core(0, 1.7, 0, 1.25, 1.75, 5, col, 1.4); crown(b, L2, 9, 1.18, CE.faya, col, R, 0.5, 3.9); { b.far(32); b.core(0, 1.7, 0, 1.25, 1.75, 3, col, 1.4); crown(b, L2, 5, 1.6, CE.faya, col, R, 0.5, 3.9); } return b.geometry(); }
    if (!heath) { b.core(0, 1.65, 0, 1.15, 1.6, 5, col, 1.4); crown(b, [[0.15, 2.45, -0.1, 1.3, 1.35], [-0.85, 1.7, 0.55, 1.1, 1.15], [0.8, 1.45, 0.7, 1, 1.1], [0.2, 1.4, -1, 1, 1.1]], 20, 0.86, CE.faya, col, R, 0.35, 3.8);
      { b.far(22); b.core(0, 1.65, 0, 1.15, 1.6, 4, col, 1.4); crown(b, L2, 9, 1.18, CE.faya, col, R, 0.5, 3.8); } return b.geometry(); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; b.tube([[Math.cos(a) * 0.14, -0.3, Math.sin(a) * 0.14, 0.075, 0.7], [Math.cos(a) * 0.75, 2.1, Math.sin(a) * 0.75, 0.04, 0.8]], 3, bark); }
    b.core(0, 2.05, 0, 0.8, 1.2, 5, col, 1.15);
    for (let i = 0; i < 21; i++) { const f = i / 20, a = i * 2.39996, r = 0.3 + (1 - f) * 1.15, y = 1.05 + f * 1.95 + (R() - 0.5) * 0.3, tl = 0.2 + R() * 0.5, d = [Math.cos(a) * Math.cos(tl), Math.sin(tl), Math.sin(a) * Math.cos(tl)], s = 0.56 + 0.52 * f;
      b.card([Math.cos(a) * r, y, Math.sin(a) * r], d, 0.78, 0.95, (R() - 0.5) * 0.7, CE.heath[i % 2], vary(col, R, 0.1), s * 0.7, s * 1.16, [0, 1.2, 0], 0.35, R() < 0.5); }
    { b.far(22); b.core(0, 2.05, 0, 0.8, 1.2, 4, col, 1.15);
      for (let i = 0; i < 9; i++) { const f = i / 8, a = i * 2.39996, r = 0.25 + (1 - f) * 0.95, y = 1.15 + f * 1.8, tl = 0.3 + R() * 0.4, s = 0.56 + 0.52 * f;
        b.card([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * Math.cos(tl), Math.sin(tl), Math.sin(a) * Math.cos(tl)], 1.2, 1.18, (R() - 0.5) * 0.7, CE.heath[i % 2], vary(col, R, 0.1), s * 0.7, s * 1.16, [0, 1.2, 0], 0.35, R() < 0.5); } }
    return b.geometry();
  }
  // the small plants of the banks and the verge: 0 grass with a fern, 1 a bush over ferns, 2 what hangs over the edge of a rock (its front to +z) with
  // grass on the edge and houseleeks below, 3 the low grass by the asphalt, 4 ferns on a steep face
  function tuftGeo(kind) {
    const b = new Cards(1, 1), R = rng(5341 + kind), gr = [0.18, 0.272, 0.148], fe = [0.157, 0.215, 0.106], bu = [0.178, 0.25, 0.122];
    const put = (a, r, y, w, h, e, c, tl, s0 = 0.72, s1 = 1.12) => { const C = Math.cos(tl), X = Math.cos(a), Z = Math.sin(a); b.card([X * (r - h * Math.sin(tl)), y + h * C, Z * (r - h * Math.sin(tl))], [X * C, Math.sin(tl), Z * C], w, h, (R() - 0.5) * 0.16, e, vary(c, R, 0.1), s0, s1, [0, -0.8, 0], 0.5, R() < 0.5); };
    if (kind === 0) { for (let i = 0; i < 3; i++) put(i * 2.09 + R(), 0.06, -0.06, 0.42 + R() * 0.1, 0.3 + R() * 0.12, CE.grass[i % 2], gr, -0.12 - R() * 0.3, 0.46, 1.34); put(4, 0.12, -0.05, 0.46, 0.26, CE.fern, fe, -0.55); }
    if (kind === 1) { for (let i = 0; i < 5; i++) put(i * 1.257 + R() * 0.4, 0.3, 0.02 + (i % 2) * 0.3, 0.62, 0.5, CE.shrub, bu, 0.25, 0.6, 1.1); put(1, 0, 0.55, 0.55, 0.4, CE.shrub, bu, 0.5, 0.9, 1.2); put(0.6, 0.5, -0.05, 0.5, 0.26, CE.fern, fe, -0.6); put(3.4, 0.5, -0.05, 0.5, 0.26, CE.fern, fe, -0.6); }
    if (kind === 2) {
      const f = (x, y, z, w, h, e, c, u, s0, s1) => b.card([x, y, z], [u, 0.12, 1], w, h, (R() - 0.5) * 0.12, e, vary(c, R, 0.08), s0, s1, [0, -0.4, -1.5], 0.25, R() < 0.5);
      f(-0.28, -0.52, 0.1, 0.62, 0.6, CE.hang[0], fe, -0.25, 0.8, 1.1); f(0.42, -0.4, 0.13, 0.5, 0.46, CE.hang[1], fe, 0.3, 0.8, 1.1); f(-0.3, 0.2, 0, 0.42, 0.28, CE.grass[0], gr, -0.4, 0.75, 1.1); f(0.35, 0.17, -0.05, 0.4, 0.25, CE.grass[1], gr, 0.5, 0.75, 1.1); f(0.16, -0.86, 0.17, 0.2, 0.2, CE.aeon, [0.27, 0.38, 0.17], 0, 0.95, 1.1);
    }
    if (kind === 3) { for (let i = 0; i < 4; i++) put(i * 1.57 + R() * 0.5, 0.05, -0.08, 0.5, 0.3 + R() * 0.08, CE.fern, fe, -0.45 - R() * 0.35); put(2.4, 0, -0.05, 0.38, 0.32, CE.grass[1], gr, -0.2); }
    return b.geometry();
  }
  // the box of a chunk's plants (their feet, in the world); fit() then puts the chunk's bounds around the plants themselves, the shared ones being centred on its square:
  // fewer chunks are drawn, in the picture and in the shadow map
  const feet = (o) => { const M = o.instanceMatrix.array, O = [o.position.x, 0, o.position.z], B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = 0; i < o.count; i++) if (M[i * 16 + 5]) for (let k = 0; k < 3; k++) { const v = M[i * 16 + 12 + k] + O[k]; B[k] = Math.min(B[k], v); B[k + 3] = Math.max(B[k + 3], v); } return B; };
  function fit(o, own) {
    const g = o.geometry, p = g.attributes.position, M = o.instanceMatrix.array, B = feet(o); if (B[3] < B[0]) return;
    if (!own.has(p)) { const t = new THREE.BufferGeometry(); t.setAttribute('position', p); t.computeBoundingSphere(); own.set(p, t.boundingSphere); }
    const s = own.get(p), c = new THREE.Vector3((B[0] + B[3]) / 2 - o.position.x, (B[1] + B[4]) / 2 + s.center.y, (B[2] + B[5]) / 2 - o.position.z); let r = 0;
    for (let i = 0; i < o.count; i++) { const j = i * 16, k = Math.max(Math.hypot(M[j], M[j + 1], M[j + 2]), Math.hypot(M[j + 4], M[j + 5], M[j + 6])); if (M[j + 5]) r = Math.max(r, Math.hypot(M[j + 12] - c.x, M[j + 13] + s.center.y * M[j + 5] - c.y, M[j + 14] - c.z) + k * (s.radius + Math.hypot(s.center.x, s.center.z))); }
    if (r < g.boundingSphere.radius) g.boundingSphere = new THREE.Sphere(c, r);
  }
  // the plants' levels (LV), chunk by chunk and by the camera's distance to the nearest point of the chunk's box: each chunk has its own BufferGeometry over
  // the shared arrays, so only its draw range changes; no shapes of its own, nothing left behind at a change of track
  function levels(root, out) {
    const L = [], prev = out.dyn.afterCam, e = (p, B, k) => Math.max(B[k] - p, 0, p - B[k + 3]);
    root.traverse((o) => {
      const q = o.isInstancedMesh && o.geometry.index && LV.get(o.geometry.index); if (!q || o.geometry.drawRange.start) return;
      o.geometry.setDrawRange(0, q.n); L.push({ g: o.geometry, B: feet(o), q, on: true });
    });
    out.dyn.afterCam = (cam, car) => {
      if (prev) prev(cam, car); const p = cam.position;
      for (const c of L) { const on = Math.hypot(e(p.x, c.B, 0), e(p.y, c.B, 1), e(p.z, c.B, 2)) < c.q.d + (c.on ? 8 : 0); if (on !== c.on) { c.on = on; c.g.setDrawRange(on ? 0 : c.q.n, on ? c.q.n : c.q.f); } }
    };
  }
  function shadeGeo(g) {   // the shadow of a plant without a far shape (the shared bushes): three upright sprays and a flat one through the crown (8 faces)
    if (g.userData.pmShade) return g.userData.pmShade;
    const P = g.attributes.position, C = g.attributes.color, U = [], Q = [], I = [], e = CE.laur[0]; let y0 = 9, y1 = -9, r = 0;
    for (let i = 0; i < P.count; i++) if (C.getY(i) > C.getX(i) * 1.08) { y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); r = Math.max(r, Math.hypot(P.getX(i), P.getZ(i))); }
    const quad = (q) => { const n = Q.length / 3; q.forEach((v, k) => { Q.push(v[0], v[1], v[2]); U.push(k === 0 || k === 3 ? e[0] : e[2], k < 2 ? e[1] : e[3]); }); I.push(n, n + 1, n + 2, n, n + 2, n + 3); }, ym = (y0 + y1) / 2;
    for (let k = 0; k < 3; k++) { const x = Math.cos(k * 1.0472) * r, z = Math.sin(k * 1.0472) * r; quad([[-x, y0, -z], [x, y0, z], [x, y1, z], [-x, y1, -z]]); } quad([[-r, ym, -r], [r, ym, -r], [r, ym, r], [-r, ym, r]]);
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); return g.userData.pmShade = o;
  }
  // a crown's shadow: the plant's far shape (LV) with every spray drawn as a full kite of about its leaves' share: ragged like the leaves, and the shadow
  // pass reads no picture (a cut-out there cost more than the whole crown in the picture)
  function kiteGeo(g, q, w) {   // (w: a slim kite's width)
    if (g.userData.pmKite) return g.userData.pmKite;
    const P = g.attributes.position, C = g.attributes.color, X = g.index, Q = [], I = [], lo = LOD.tier === 0, big = q.d > 32, at = (k) => X.getX(q.n + k), put = (i) => { Q.push(P.getX(i), P.getY(i), P.getZ(i)); return Q.length / 3 - 1; }; let nth = 0;
    for (let k = 0; k < q.f; k += 3) {
      const a = at(k), leaf = C.getY(a) > C.getX(a) * 1.08 && k + 5 < q.f && at(k + 3) === a && at(k + 4) === at(k + 2) && at(k + 1) === a + 1 && at(k + 5) === a + 3;
      if (!leaf) { I.push(put(a), put(at(k + 1)), put(at(k + 2))); continue; }
      k += 3; if (lo && nth++ % 2) continue;   // (NIZKA: every other spray, larger)
      // (a slim kite's sharp ends drew a star of spikes on the road round every crown: the leaves' share is taken off all round instead; the tall crowns get
      // six uneven corners, as many faces as the two crossed kites they had; the palms' fronds stay slim)
      const n = Q.length / 3, h = (j) => { const t = Math.sin(a * 12.9898 + j * 78.233) * 43758.5453; return t - Math.floor(t); };
      if (big && !lo) {
        for (let j = 0; j < 6; j++) { const t = (j + 0.7 * h(j)) * TAU / 6, r = 0.33 + 0.18 * h(j + 9), u = 0.5 + Math.cos(t) * r, v = 0.5 + Math.sin(t) * r, K = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v]; for (const G of ['getX', 'getY', 'getZ']) Q.push(K.reduce((e, k0, i) => e + k0 * P[G](a + i), 0)); }
        I.push(n, n + 1, n + 2, n, n + 2, n + 3, n, n + 3, n + 4, n, n + 4, n + 5); continue;
      }
      for (let j = 0; j < 4; j++) put(a + j);
      const M = [0, 1, 2].map(c => (Q[n * 3 + c] + Q[(n + 1) * 3 + c] + Q[(n + 2) * 3 + c] + Q[(n + 3) * 3 + c]) / 4), f = lo ? big ? 0.78 : 0.9 : 0.79;
      for (let j = 0; j < 4; j++) { const e = w ? j % 2 ? w : 1 : f * (0.84 + 0.32 * h(j)); for (let c = 0; c < 3; c++) Q[(n + j) * 3 + c] = M[c] + (Q[(n + j) * 3 + c] - M[c]) * e; }
      I.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); o.setIndex(I); return g.userData.pmKite = o;
  }
  /* winter: the pictures and shaders below are made for the summer's grass, on the snow they came out burnt white, green and brown. js/render.js seasonWorld
     has every material worked out anew when the season changes, so under snow (WIN) the ground, the strip by the road and the walls take the shared
     builder's own shader and picture back (snowy), the leaves lose their warm tints (FROST). The key gets '-w'; in summer nothing changes */
  const PM_LO = new WeakMap(), PM_SENCE = { configurable: true, enumerable: true, get() { return undefined; }, set(v) { if (v) v.push(...PM_LO.get(this)); Object.defineProperty(this, 'shadowLo', { value: v, writable: true, configurable: true, enumerable: true }); } };   // (an accessor that holds nothing of the world: V8 keeps it in the shape of `out`, shared by all the tracks, docs/nestabilni-testi.md, 51)
  const WIN = (out) => !!out && out.seasonKey === 'winter';
  function snowy(m, out, snow) {   // (called once m has its own shader; was: what the shared builder gave it, asBuilt; snow: the height the slope's rock is laid by)
    const was = m.userData.pmWas, own = m.onBeforeCompile, key = m.customProgramCacheKey; delete m.userData.pmWas;
    const w0 = was.map; let sm = m.map, wm = w0; Object.defineProperty(m, 'map', { get: () => WIN(out) ? wm : sm, set: (t) => { if (WIN(out)) { if (t !== sm) wm = t; } else if (t !== w0 && t !== wm) sm = t; }, enumerable: true, configurable: true });   // (js/world-prehod.js takes the land's mean colour from this picture too: from the summer's packed one the road's edge came out orange)
    m.onBeforeCompile = (sh, r) => {
      // (three.js keeps the uniforms of the last program it built, also when it goes back to an earlier one: both programs get the pictures of both, else the rough slope was lost in the summer after a winter)
      const o = { uniforms: {}, vertexShader: sh.vertexShader, fragmentShader: sh.fragmentShader }; Object.assign(o.uniforms, sh.uniforms); (WIN(out) ? own : was.f).call(m, o, r); for (const k in o.uniforms) if (!(k in sh.uniforms)) sh.uniforms[k] = o.uniforms[k];
      if (!WIN(out)) return own(sh, r); was.f.call(m, sh, r);
      if (!snow) return;
      vlow(sh, snow[1]); if (snow[0] === 'vPmY') { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPmY;').replace('#include <project_vertex>', '#include <project_vertex>\nvPmY = position.y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPmY;'); }
      sh.uniforms.pmRk = { value: RT };
      // (this track's lighter grass turns to a lighter snow: back to the shade it has elsewhere, on NIZKA it was burnt out. The gravel's colours under the snow came out pink: grey.
      // A steep face was one flat grey: the basalt's own picture there, snow on its ledges and in patches down the slope)
      const F = sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pmRk;').replace('#include <color_fragment>', ['#include <color_fragment>',
        'diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.895, 0.92, 0.94 ), smoothstep( 0.6, 0.8, min( vColor.r, min( vColor.g, vColor.b ) ) ) );',
        '{ float pmL = dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.955, 1.0, 1.065 ) * pmL, 0.8 );',
        '  float pmK = smoothstep( 0.2, 0.42, vPmW.x ); vec2 pmU = vec2( vPmW.z < 0.5 ? vUv.x * 0.625 : vUv.y * 0.625 + 0.37, ' + snow[0] + ' * 0.0625 );',   // (before the condition: at its edge the neighbouring pixels must know it too, or the picture's level is undefined)
        '  if ( pmK > 0.0 ) {',
        '    vec3 pmF = texture2D( pmRk, pmU ).rgb; float pmQ = texture2D( pmRk, pmU * vec2( 0.31, 0.17 ) + 0.4, 2.0 ).r;',
        '    vec3 pmC = mix( vec3( 0.4, 0.41, 0.425 ), vec3( 0.4, 0.38, 0.35 ), pmF.g ) * ( 0.55 + 1.35 * pmF.r );',
        '    float pmS = smoothstep( 0.3, 0.68, pmF.r + pmF.b * 0.25 + ( pmQ - 0.45 ) * 1.6 - ( vPmW.x - 0.4 ) * 0.5 );',
        '    diffuseColor.rgb = mix( diffuseColor.rgb, mix( pmC, vec3( 0.72, 0.765, 0.83 ) * ( 0.8 + 0.3 * pmF.r ), pmS ), pmK ); } }'].join('\n'))
        // (the band by the road, js/world-prehod.js, is laid after this in the colour of a dry earth: under the snow it came out pink)
        .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\n{ float pmL = dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.955, 1.0, 1.065 ) * pmL, 0.85 ); }');
      if (!/pmRk, pmU/.test(F)) throw new Error('portomoniz: snow shader'); };
    m.customProgramCacheKey = () => WIN(out) ? key() + '-w' : key(); winter(m, out);
  }
  // (a wrapper of the shared files may have kept the key as it was in summer: a define tells the two programs apart)
  function winter(m, out) { let d = m.defines; Object.defineProperty(m, 'defines', { get: () => WIN(out) ? Object.assign({ PM_WIN: '' }, d) : d, set: (v) => { d = v; }, enumerable: true, configurable: true }); }
  const asBuilt = (m) => { m.userData.pmWas = { f: m.onBeforeCompile, map: m.map }; };
  // (the snow lies on the leaves that catch the light, between them the dark leaves show: one pale tint for all came out yellow-green in the sun)
  const FROST = (on) => '{ float pmW = dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.62, 0.66, 0.68 ) * ( 0.03 + 0.8 * pmW ), vec3( 0.4, 0.43, 0.5 ) * ( 0.75 + 0.7 * pmW ), smoothstep( 0.17, 0.34, pmW ) ), ' + on + ' ); }';
  /* the material of the cards: js/world-ouni.js ouCutMat first (what stands before the car fades), then the picture. The cut keeps the leaves' share
     as the picture gets smaller with the distance; both sides of a card are lit as its front, and a little of the light comes through from behind */
  function cardMat(out) {
    const tex = atlasTex(), m = API.ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), out.dyn.ouCut), first = m.onBeforeCompile; if (!out.ownTex.includes(tex)) out.ownTex.push(tex);
    m.onBeforeCompile = (sh, r) => {
      first(sh, r); gate(sh); sh5(sh, 1); sh.uniforms.pmAt = { value: tex };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPmU;\nvarying vec3 vPmP;').replace('#include <project_vertex>', '#include <project_vertex>\nvPmU = uv; vPmP = mvPosition.xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pmAt;\nvarying vec2 vPmU;\nvarying vec3 vPmP;')
        .replace('#include <color_fragment>', ['#include <color_fragment>',
          // (the gaps are thrown away at once: a plain edge, no fading)
          'vec4 pmT = texture2D( pmAt, vPmU ); vec2 pmX = fwidth( vPmU ) * ' + AN.toFixed(1) + '; float pmL = max( 0.0, 0.5 * log2( max( dot( pmX, pmX ), 1e-6 ) ) ); if ( pmT.g * ( 1.0 + 0.28 * pmL ) < 0.5 ) discard;',
          'diffuseColor.rgb *= clamp( 1.0 + ( pmT.r / ' + AMEAN.toFixed(3) + ' - 1.0 ) * ( 1.0 + 0.24 * pmL ), 0.3, 1.5 ) * ( pmT.b < 0.5 ? mix( vec3( 1.5, 0.98, 0.72 ), vec3( 1.0 ), pmT.b * 2.0 ) : mix( vec3( 1.0 ), vec3( 1.5, 1.22, 0.7 ), pmT.b * 2.0 - 1.0 ) );', 'float pmLf = step( vColor.r * 1.06, vColor.g );', WIN(out) ? FROST('1.0') : ''].join('\n'))
        .replace('reflectedLight.indirectDiffuse += ( gl_FrontFacing ) ? vIndirectFront : vIndirectBack;', 'reflectedLight.indirectDiffuse += max( vIndirectFront, vIndirectBack ) * 1.25;\n#if NUM_DIR_LIGHTS > 0\n  reflectedLight.indirectDiffuse += directionalLights[ 0 ].color * vec3( ' + (WIN(out) ? '0.3, 0.32, 0.365' : '0.86, 0.84, 0.52') + ' ) * pmLf;\n#endif')
        .replace('reflectedLight.directDiffuse = ( gl_FrontFacing ) ? vLightFront : vLightBack;', 'reflectedLight.directDiffuse = vLightFront + vLightBack * 0.28;');
    };
    m.extensions = { derivatives: true }; m.alphaToCoverage = false; m.customProgramCacheKey = () => 'ouCut-pmT6-0' + (WIN(out) ? '-w' : ''); m.name = 'pmTree'; winter(m, out); return m;
  }
  /* the leaves on the crowns' soft clumps: sprays of leaves with dark gaps between them, 2.8 m a tile, laid on each clump from its own side; the
     clump's rim is ragged (what is gap in the picture is left out there). r = tone, b = how solid (this build's own materials only; a trunk or
     a stone keeps its plain colour: it is not green) */
  let LT = null;
  const LMEAN = 0.7;   // (the picture's mean tone, measured)
  function leafTex() {
    if (LT) return LT;
    const S = 256, c = document.createElement('canvas'), R = rng(5407); c.width = c.height = S;
    const x = c.getContext('2d'), q = (v) => Math.round(clamp(v, 0, 1) * 255), tone = (v, s) => 'rgb(' + q(v) + ',' + q(v) + ',' + q(s) + ')';
    x.fillStyle = tone(0.3, 0.12); x.fillRect(0, 0, S, S);
    for (let t = 0; t < 3; t++) for (let k = 0; k < 90; k++) {   // (three layers of sprays, the deep ones dark, the top ones light)
      const px = R() * S, py = R() * S, r = 15 + R() * 13 - t * 3, n = 11 + Math.floor(R() * 6), a0 = R() * TAU, v = [0.42, 0.6, 0.8][t] * (0.88 + R() * 0.26), so = [0.35, 0.6, 0.92][t], L = [];
      for (let i = 0; i < n; i++) L.push([a0 + i / n * TAU + (R() - 0.5) * 0.6, r * (0.35 + R() * 0.5), 5 + R() * 5, (R() - 0.5) * 1.1, v * (0.78 + R() * 0.44)]);
      for (const dx of px < 40 ? [0, S] : px > S - 40 ? [0, -S] : [0]) for (const dy of py < 40 ? [0, S] : py > S - 40 ? [0, -S] : [0])
        for (const [a, d, l, w, u] of L) { x.fillStyle = tone(u, so); x.beginPath(); x.ellipse(px + dx + Math.cos(a) * d, py + dy + Math.sin(a) * d, l, l * 0.46, a + w, 0, TAU); x.fill(); }
    }
    LT = new THREE.CanvasTexture(c); LT.name = 'pmLeaf'; LT.wrapS = LT.wrapT = THREE.RepeatWrapping; return LT;
  }
  // js/world-ouni.js ouCutMat's screen-door, the same pixels, worked out only where something fades
  const QA = '  vec2 ouQ = mod(', QB = 'ouB.y + 0.5 ) / 16.0 ) discard;', gate = (sh) => { const f = sh.fragmentShader; if (!f.includes(QA) || !f.includes(QB)) throw new Error('portomoniz: ouCut shader'); sh.fragmentShader = f.replace(QA, '  if ( ouF > 0.0 ) {\n' + QA).replace(QB, QB + ' }'); };
  // a shadow on these materials costs less than the shared ones. The soft edge of js/render-senca.js (getShadowSoft: 16 look-ups at every pixel) first asks six
  // of them, the point's own two texels and the four corners: all lit or all dark is the answer, only an edge takes the other ten (the same soft edge).
  // three.js's plain filter (no soft edge) takes the five a telephone's does (js/render.js shadowLite), not seventeen. On the cards one look-up in both (o)
  const SHI = '#include <shadowmap_pars_fragment>', sh5 = (sh, o) => { const A = '#if defined( SHADOWMAP_TYPE_PCF )', B = '  return ( texture2DCompare( shadowMap, uv + vec2( 0.0, 0.0 ) * d, z )', c = THREE.ShaderChunk.shadowmap_pars_fragment;
    if (!sh.fragmentShader.includes(SHI) || !c.includes(A) || c.split(B).length !== 2) throw new Error('portomoniz: shadow shader');
    const at = (x, y) => 'texture2DCompare( shadowMap, uv + vec2( ' + x + ', ' + y + ' ) * d, z )', q = c.replace(A, '#if 0');
    const six = '  float pmQ = ' + [[0, 0], [1, 1], [-1, -1], [2, -1], [-1, 2], [2, 2]].map(([x, y]) => at(x.toFixed(1), y.toFixed(1))).join(' + ') + ';\n  if ( pmQ < 0.5 ) return 0.0; if ( pmQ > 5.5 ) return 1.0;\n';
    sh.fragmentShader = sh.fragmentShader.replace(SHI, () => o ? q.replace(B, '  return texture2DCompare( shadowMap, c.xy, z );\n' + B).replace(/shadow = \( texture2DCompare\( shadowMap, shadowCoord\.xy, shadowCoord\.z \) \* 2\.0[^;]*;/, 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );') : q.replace(B, six + B)); };
  function leafy(m, out) {   // (m: a material of js/world-ouni.js ouCutMat: its shader first, then the leaves)
    const first = m.onBeforeCompile, tex = leafTex(); if (!out.ownTex.includes(tex)) out.ownTex.push(tex);
    m.onBeforeCompile = (sh, r) => {
      const win = WIN(out); first(sh, r); gate(sh); sh5(sh, 1); sh.uniforms.pmLeaf = { value: tex };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPmP;\nvarying vec3 vPmN;\nvarying vec3 vPmV;' + (win ? '\nvarying float vPmG;' : ''))
        .replace('#include <project_vertex>', '#include <project_vertex>\n' + (win ? 'vPmG = step( color.r * 1.04, color.g ); ' : '') + 'vPmP = position; vPmN = normal;\n#ifdef USE_INSTANCING\nvPmP = mat3( instanceMatrix ) * position + fract( instanceMatrix[ 3 ].xyz * 0.173 ) * 2.78; vPmN = mat3( instanceMatrix ) * normal;\n#endif\nvPmV = - mvPosition.xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pmLeaf;\nvarying vec3 vPmP;\nvarying vec3 vPmN;\nvarying vec3 vPmV;' + (win ? '\nvarying float vPmG;' : ''))
        .replace('#include <color_fragment>', ['#include <color_fragment>',
          'vec3 pmN = normalize( vPmN ), pmA = abs( pmN ); vec2 pmU = pmA.y > max( pmA.x, pmA.z ) ? vPmP.xz : ( pmA.x > pmA.z ? vPmP.zy : vPmP.xy );',
          'vec4 pmL = texture2D( pmLeaf, pmU * 0.36 ); float pmG = ' + (win ? 'step( 0.5, vPmG )' : 'step( vColor.r * 1.06, vColor.g )') + ', pmC = texture2D( pmLeaf, pmU * 0.083 + vec2( 0.37, 0.11 ) ).r;',
          'float pmR = abs( dot( normalize( vPmV ), ( viewMatrix * vec4( pmN, 0.0 ) ).xyz ) );',
          'if ( pmG * ( 1.0 - smoothstep( 0.1, 0.55, pmR ) ) * 0.95 > pmL.b ) discard;',
          'diffuseColor.rgb *= mix( vec3( 1.0 ), pmL.r / ' + LMEAN.toFixed(3) + ' * ( 0.62 + 0.38 * pmC / ' + LMEAN.toFixed(3) + ' ) * mix( vec3( 0.93, 0.98, 1.05 ), vec3( 1.05, 1.02, 0.92 ), pmL.r ), pmG );', win ? FROST('1.0') : ''].join('\n'));
    };
    m.customProgramCacheKey = () => 'ouCut-pm-1' + (WIN(out) ? '-w' : ''); winter(m, out); m.needsUpdate = true; return m;
  }
  function palmGeo() {   // a Canary palm: a stout ringed trunk, a crown of long fronds arching out and down (both faces), a few dead ones hanging below
    const g = new GB(), tr = [0.48, 0.42, 0.34], fr = [0.2, 0.36, 0.14], dead = [0.55, 0.47, 0.3];
    cyl(g, 0, 0, 0, 0.05, 0.86, 7, tr, tr, 0.042);
    for (let k = 0; k < 11; k++) {
      const a = k / 11 * TAU + (k % 2) * 0.2, ca = Math.cos(a), sa = Math.sin(a), px = -sa, pz = ca, d = k % 3 === 2, c = d ? dead : fr;
      const pts = d ? [[0.02, 0.84], [0.1, 0.7], [0.13, 0.52]] : [[0.02, 0.86], [0.2, 0.96], [0.36, 0.92], [0.47, 0.78]];
      for (let q = 0; q + 1 < pts.length; q++) {
        const [r0, y0] = pts[q], [r1, y1] = pts[q + 1], w0 = 0.07 * (1 - q / pts.length), w1 = 0.07 * (1 - (q + 1) / pts.length) + 0.005;
        const A = [ca * r0 - px * w0, y0, sa * r0 - pz * w0], B = [ca * r0 + px * w0, y0, sa * r0 + pz * w0], C = [ca * r1 + px * w1, y1, sa * r1 + pz * w1], D = [ca * r1 - px * w1, y1, sa * r1 - pz * w1];
        const mid = [(r0 + r1) / 2 * ca, (y0 + y1) / 2, (r0 + r1) / 2 * sa];
        g.quadO(A, B, C, D, c, [mid[0], mid[1] - 1, mid[2]]); g.quadO(A, D, C, B, c, [mid[0], mid[1] + 1, mid[2]]);
      }
    }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function agaGeo() {   // an agapanthus: a tuft of narrow leaves arching out and down, five stalks with their round heads of blue flowers (~105 faces, on NIZKA ~80)
    const g = new GB(), R = rng(5323), lf = [0.18, 0.29, 0.125], fl = [0.42, 0.46, 0.84], st = [0.3, 0.42, 0.2], N = LOD.tier > 0 ? 11 : 8, heads = [];
    for (let k = 0; k < N; k++) {
      const a = (k + (R() - 0.5) * 0.6) / N * TAU, ca = Math.cos(a), sa = Math.sin(a), l = 0.34 + R() * 0.16, h = 0.3 + R() * 0.14, w = 0.028, p = (r, y, s) => [ca * r - sa * w * s, y, sa * r + ca * w * s], c = vary(lf, R, 0.14), d = [c[0] * 0.62, c[1] * 0.62, c[2] * 0.62];
      const A = p(0.03, 0, -1), B = p(0.03, 0, 1), C = p(l * 0.55, h, 1), D = p(l * 0.55, h, -1), E = [ca * l * 1.25, h * 0.5, sa * l * 1.25];
      g.quadO(A, B, C, D, null, [ca, -1, sa], null, [d, d, c, c]); g.quadO(A, B, C, D, null, [0, 9, 0], null, [d, d, d, d]); g.triO(C, D, E, c, [0, -9, 0]);
    }
    for (const [x, z, h] of [[0.05, 0.02, 0.95], [-0.1, 0.07, 0.8], [0.04, -0.12, 0.86], [0.16, 0.09, 0.74], [-0.13, -0.1, 0.9]].slice(0, LOD.tier > 0 ? 5 : 4)) {
      g.triO([x - 0.014, 0, z], [x + 0.014, 0, z], [x, h, z], st, [x, h / 2, z - 1]); g.triO([x, 0, z - 0.014], [x, 0, z + 0.014], [x, h, z], st, [x - 1, h / 2, z]);
      const c = vary(fl, R, 0.1), m = [x, h + 0.04, z], hi = [c[0] * 1.12, c[1] * 1.12, Math.min(1, c[2] * 1.08)], lo = [c[0] * 0.72, c[1] * 0.72, c[2] * 0.82], ring = [0, 1, 2, 3].map(q => { const a = q / 4 * TAU + x * 9; return [x + Math.cos(a) * 0.085, m[1], z + Math.sin(a) * 0.085]; });
      for (let q = 0; q < 4; q++) { const a = ring[q], b = ring[(q + 1) % 4]; g.triO(a, b, [x, m[1] + 0.075, z], hi, m); g.triO(a, b, [x, m[1] - 0.06, z], lo, m); }
      heads.push([x, z, h, hi, lo]);
    }
    const near = g.geometry().attributes.position.count, lc = [lf[0] * 0.85, lf[1] * 0.85, lf[2] * 0.85];   // (from afar: the tuft as eight blades, a stalk of one face, a head of four: ~33 faces)
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, ca = Math.cos(a), sa = Math.sin(a); g.triO([-sa * 0.05, 0, ca * 0.05], [sa * 0.05, 0, -ca * 0.05], [ca * 0.4, 0.27, sa * 0.4], lc, [ca, -1, sa]); }
    for (const [x, z, h, hi, lo] of heads) { const y = h + 0.04, P = [0, 1, 2].map(q => [x + Math.cos(q * 2.094 + x * 9) * 0.1, y - 0.03, z + Math.sin(q * 2.094 + x * 9) * 0.1]), m = [x, y, z];
      g.triO([x - 0.016, 0, z], [x + 0.016, 0, z], [x, h, z], st, [x, h / 2, z - 1]); for (let q = 0; q < 3; q++) g.triO(P[q], P[(q + 1) % 3], [x, y + 0.08, z], hi, m); g.triO(P[0], P[1], P[2], lo, m); }
    const geo = g.geometry(), all = geo.attributes.position.count; geo.setIndex(Array.from({ length: all }, (_, k) => k)); LV.set(geo.index, { n: near, f: all - near, d: 20 }); geo.computeBoundingSphere(); return geo;
  }

  /* ---- the track's own picture sheet (one material for all of it). From the top: dry basalt masonry, basalt in layers with a thin reddish
     seam of tuff between the flows (the geosites of Porto Moniz, geodiversidade.madeira.gov.pt), vine leaves, dry heather brush, rows of roof
     tiles. Nearly grey, the colours come from the vertices; it repeats sideways every 3.5 m ---- */
  const KU = 1 / 3.5, KIT = { stone: [0.754, 0.996, 1.7], rock: [0.504, 0.746, 3.4], vine: [0.379, 0.496, 2.2], heath: [0.254, 0.371, 1.6], tile: [0.004, 0.246, 2.9] };   // (v at the band's foot and top, its height in metres)
  let KT = null;
  function brush(x, W, R) {
      const tone = (v, a, t) => { const q = (k) => Math.round(clamp(255 * v * k, 0, 255)); return 'rgba(' + q(1 + (t || 0)) + ',' + q(1) + ',' + q(1 - (t || 0)) + ',' + (a == null ? 1 : a) + ')'; };
      const poly = (P) => { for (const dx of [-W, 0, W]) { x.beginPath(); P.forEach((p, k) => (k ? x.lineTo(p[0] + dx, p[1]) : x.moveTo(p[0] + dx, p[1]))); x.closePath(); x.fill(); } };
      const line = (P, w) => { x.lineWidth = w; for (const dx of [-W, 0, W]) { x.beginPath(); P.forEach((p, k) => (k ? x.lineTo(p[0] + dx, p[1]) : x.moveTo(p[0] + dx, p[1]))); x.stroke(); } };
      const band = (y0, y1, bg, f) => { x.save(); x.beginPath(); x.rect(0, y0, W, y1 - y0); x.clip(); x.fillStyle = bg; x.fillRect(0, y0, W, y1 - y0); f(); x.restore(); };
      // a rough block: its shadow, its face, a lighter upper part, a few pits
      const block = (cx, cy, w, h, v, t) => {
        const n = 7 + Math.floor(R() * 3), P = []; for (let k = 0; k < n; k++) { const a = (k + 0.5 + (R() - 0.5) * 0.5) / n * TAU, e = Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), r = Math.pow(e, -0.25) * (0.86 + R() * 0.16); P.push([cx + Math.cos(a) * r * w / 2, cy + Math.sin(a) * r * h / 2]); }
        x.fillStyle = tone(0.13, 0.75); poly(P.map(p => [p[0] + 1.5, p[1] + 3])); x.fillStyle = tone(v, 1, t); poly(P);
        x.fillStyle = tone(Math.min(1, v * 1.22), 0.5, t); poly(P.map(p => [cx + (p[0] - cx) * 0.78, cy + (p[1] - cy) * 0.62 - h * 0.12]));
        x.fillStyle = tone(v * 0.55, 0.45, t); poly(P.map(p => [cx + (p[0] - cx) * 0.86, Math.max(p[1], cy + h * 0.3)]));
        for (let k = 0; k < 5; k++) { x.fillStyle = tone(R() < 0.6 ? v * 0.6 : Math.min(1, v * 1.35), 0.5, t); x.fillRect(cx + (R() - 0.5) * w * 0.7, cy + (R() - 0.5) * h * 0.6, 1 + R() * 2.5, 1 + R() * 2); }
      };
      return { tone, poly, line, band, block };
  }
  function kitTex(out) {
    if (!KT) {
      const W = 512, H = 1024, c = document.createElement('canvas'), R = rng(5399); c.width = W; c.height = H;
      const x = c.getContext('2d'), { tone, poly, line, band, block } = brush(x, W, R);
      band(0, 256, tone(0.16), () => {   // (no mortar: dark joints; uneven courses, some big stones across two of them)
        for (let y = 4; y < 262;) { const h = 24 + R() * 20; let u = -R() * 50; const end = u + W; while (u < end - 14) { let w = 24 + R() * R() * 70; if (end - u - w < 22) w = end - u; block(u + w / 2, y + h / 2, w - 2, h - 1, 0.36 + R() * 0.56, (R() - 0.4) * 0.24); u += w; } y += h; }
        for (let k = 0; k < 20; k++) block(R() * W, 16 + R() * 224, 46 + R() * 44, 38 + R() * 24, 0.38 + R() * 0.52, (R() - 0.4) * 0.24);
      });
      const wave = (y, A, f) => { const P = []; for (let k = 0; k <= 32; k++) P.push([k / 32 * W, y + A * Math.sin(TAU * k / 32 + f) + A * 0.5 * Math.sin(TAU * 3 * k / 32 + f * 2.7) + A * 0.3 * Math.sin(TAU * 7 * k / 32 + f * 5)]); P[32][1] = P[0][1]; return P; };
      band(256, 512, tone(0.62), () => {   // (a flow of dense basalt broken by its joints, its rubbly foot, the seam of tuff, the next flow)
        const cut = (P, px, py, a) => { const nx = -Math.sin(a), ny = Math.cos(a), A = [], B = [], d = P.map(p => (p[0] - px) * nx + (p[1] - py) * ny); P.forEach((p, i) => { const j = (i + 1) % P.length, q = P[j]; (d[i] >= 0 ? A : B).push(p); if (d[i] * d[j] < 0) { const k = d[i] / (d[i] - d[j]), m = [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; A.push(m); B.push(m); } }); return [A, B]; };
        const split = (P, n) => {   // (a piece is cut across its longer side until it is small enough; some stay big)
          if (P.length < 3) return []; const us = P.map(p => p[0]), ys = P.map(p => p[1]), w = Math.max(...us) - Math.min(...us), h = Math.max(...ys) - Math.min(...ys);
          if (n > 7 || w * h < 700 + R() * R() * 7000) return [P]; const [A, B] = cut(P, Math.min(...us) + w * (0.3 + R() * 0.4), Math.min(...ys) + h * (0.3 + R() * 0.4), (h > w * 0.8 ? 0 : Math.PI / 2) + (R() - 0.5) * 1.1); return [...split(A, n + 1), ...split(B, n + 1)]; };
        const flow = (y0, y1, v) => { const e = [0, 1, 2].map(k => [k / 3 * W + (R() - 0.5) * 70, k / 3 * W + (R() - 0.5) * 70]); e.push([e[0][0] + W, e[0][1] + W]);
          for (let k = 0; k < 3; k++) for (const P of split([[e[k][0], y0], [e[k + 1][0], y0], [e[k + 1][1], y1], [e[k][1], y1]], 0)) {
            if (P.length < 3) continue; const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, q = v * (0.7 + R() * 0.46), t = (R() - 0.4) * 0.07, at = (f, dy) => P.map(p => [cx + (p[0] - cx) * f, cy + (p[1] - cy) * f + dy]);
            x.fillStyle = tone(q, 1, t); poly(at(0.97, 0)); x.fillStyle = tone(Math.min(1, q * 1.2), 0.45, t); poly(at(0.74, -2)); x.strokeStyle = tone(0.17, 0.55 + R() * 0.35); line([...P, P[0]], 0.8 + R() * 2.2);
          } };
        flow(256, 384, 0.74); flow(428, 520, 0.8);
        const a = wave(372, 7, 1.1), b = wave(394, 6, 2.6), d = wave(424, 7, 4.2);
        x.fillStyle = tone(0.4); poly(b.concat(d.slice().reverse())); for (let k = 0; k < 120; k++) block(R() * W, 396 + R() * 28, 9 + R() * 15, 7 + R() * 10, 0.42 + R() * 0.4, 0.08);
        x.fillStyle = tone(0.66, 1, 0.14); poly(a.concat(b.slice().reverse())); for (let k = 0; k < 260; k++) { x.fillStyle = tone(0.46 + R() * 0.46, 0.45, 0.12); x.fillRect(R() * W, 368 + R() * 24, 2 + R() * 9, 1 + R() * 2); }
        x.strokeStyle = tone(0.12, 0.75); line(a, 4); x.strokeStyle = tone(0.95, 0.5, 0.05); line(d.map(p => [p[0], p[1] + 3]), 3);
        for (let k = 0; k < 700; k++) { x.fillStyle = tone(R() < 0.5 ? 0.25 : 0.95, 0.22); x.fillRect(R() * W, 256 + R() * 256, 1 + R() * 3, 1 + R() * 3); }
      });
      band(512, 640, tone(0.26), () => { for (let k = 0; k < 1300; k++) { const u = R() * W, y = 510 + R() * 132, r = 4 + R() * 6, a = R() * TAU, v = 0.36 + (k / 1300) * 0.5 + R() * 0.16; x.fillStyle = tone(Math.min(1, v), 1, (R() - 0.5) * 0.12); poly([0, 1, 2, 3, 4].map(q => [u + Math.cos(a + q / 5 * TAU) * r, y + Math.sin(a + q / 5 * TAU) * r * 0.8])); } });
      band(640, 768, tone(0.24), () => { for (let k = 0; k < 900; k++) { const u = R() * W, y = 640 + R() * 60, l = 40 + R() * 90; x.strokeStyle = tone(0.35 + R() * 0.62, 0.9, (R() - 0.3) * 0.1); line([[u, y], [u + (R() - 0.5) * 16, y + l]], 1 + R() * 1.6); } x.strokeStyle = tone(0.9, 0.6); line(wave(676, 1.5, 0.4), 2); line(wave(732, 1.5, 2), 2); });
      band(768, 1024, tone(0.6), () => {   // (rows of rounded tiles running down the slope, each row's edge over the next one)
        const nU = 18, w = W / nU; for (let r = 0; r < 8; r++) for (let k = 0; k < nU; k++) { const q = 0.84 + R() * 0.16, t = (R() - 0.5) * 0.08, y = 768 + r * 32; for (let p = 0; p < 7; p++) { x.fillStyle = tone(q * (0.5 + 0.5 * Math.pow(Math.sin((p + 0.5) / 7 * Math.PI), 0.7)), 1, t); x.fillRect(k * w + p * w / 7, y, w / 7 + 1, 33); } x.fillStyle = tone(0.12, 0.5); x.fillRect(k * w + w * 0.12, y + 29, w * 0.76, 3); x.fillStyle = tone(1, 0.25); x.fillRect(k * w + w * 0.2, y, w * 0.6, 3); }
      });
      KT = new THREE.CanvasTexture(c); KT.wrapS = THREE.RepeatWrapping; aniso(KT);
    }
    out.ownTex.push(KT); return KT;
  }

  // the retaining walls by the road: the same basalt as the terraces, rough stones in uneven courses, in place of the passes' regular schist
  // masonry (the shared picture's scale, 3.5 m both ways; its walls' vertex colours are over 1, so the stones are drawn darker)
  let WT = null;
  function wallTex(out) {   // (7 m a tile, two of the shared masonry's: rough basalt, every stone its own grey, brown or rust, dark joints with moss in them, lichen, the water's stains)
    if (!WT) {
      const S = 1024, c = document.createElement('canvas'), R = rng(5413), ST = []; c.width = c.height = S; const x = c.getContext('2d'), rgb = (q, m, a) => 'rgba(' + q.map(v => Math.round(clamp(v * m, 0, 255))).join(',') + ',' + (a == null ? 1 : a) + ')';
      const tile = (u, y, r, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (u + dx > -r && u + dx < S + r && y + dy > -r && y + dy < S + r) { x.save(); x.translate(u + dx, y + dy); f(); x.restore(); } };
      const HUE = [[0.95, 1, 1.05], [0.97, 1, 1.03], [0.98, 1, 1.01], [1, 1, 0.99], [1.02, 1, 0.97], [1.05, 1, 0.94], [1.09, 1, 0.9], [1.17, 1, 0.84]], poly = (P, f, dy) => { x.beginPath(); P.forEach((p, k) => (k ? x.lineTo(p[0] * f, p[1] * f + dy) : x.moveTo(p[0] * f, p[1] * f + dy))); x.closePath(); x.fill(); };
      const stone = (u, y, w, h, v) => {
        const n = 14, P = [], C = HUE[Math.floor(R() * (R() < 0.45 ? 5 : 8))].map(q => q * 255 * v), sk = (R() - 0.5) * 0.24, ro = (R() - 0.5) * 0.12, k0 = Math.floor(R() * n), br = R() < 0.5 ? 0.78 : 1.2, D = Array.from({ length: 16 }, () => [(R() - 0.5) * w * 0.8, (R() - 0.5) * h * 0.7, 1.5 + R() * 4, 1 + R() * 3, R() < 0.62 ? 0.58 : 1.4]), li = R() < 0.28 ? Array.from({ length: 2 + Math.floor(R() * 4) }, () => [(R() - 0.5) * w * 0.7, (R() - 0.5) * h * 0.6, 3 + R() * R() * 15, 0.2 + R() * 0.26]) : [];
        for (let k = 0; k < n; k++) { const a = (k + (R() - 0.5) * 0.6) / n * TAU, r = Math.pow(Math.pow(Math.abs(Math.cos(a)), 4.5) + Math.pow(Math.abs(Math.sin(a)), 4.5), -1 / 4.5) * (0.86 + R() * 0.16), py = Math.sin(a) * r * h / 2; P.push([Math.cos(a) * r * w / 2 + py * sk, py]); }
        ST.push([u, y, P]);
        tile(u, y, w, () => {
          x.rotate(ro); x.fillStyle = 'rgba(18,18,18,0.75)'; x.save(); x.translate(2, 4); poly(P, 1, 0); x.restore(); x.fillStyle = rgb(C, 1); poly(P, 1, 0);
          x.fillStyle = rgb(C, br, 0.42); poly([0, 1, 2, 3, 4, 5, 6].map(k => P[(k0 + k) % n]), 0.95, 0);   // (a broken face)
          x.fillStyle = rgb(C, 1.2, 0.5); poly(P, 0.8, -h * 0.07);
          const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(255,252,240,0.24)'); g.addColorStop(0.3, 'rgba(255,252,240,0)'); g.addColorStop(0.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.42)'); x.fillStyle = g; poly(P, 1, 0);
          for (const [a, b, q, r, t] of D) { x.fillStyle = rgb(C, t, 0.5); x.fillRect(a, b, q, r); }
          for (const [a, b, r, t] of li) { x.fillStyle = 'rgba(196,198,172,' + t + ')'; x.beginPath(); x.ellipse(a, b, r, r * 0.8, 0, 0, TAU); x.fill(); }
        });
      };
      x.fillStyle = 'rgb(40,39,36)'; x.fillRect(0, 0, S, S);
      const hs = []; let tot = 0, y = 0; while (tot < S - 40) { const h = 34 + R() * 58; hs.push(h); tot += h; }
      for (const h0 of hs) { const h = h0 / tot * S, u0 = R() * S; let u = 0; while (u < S - 14) { let w = h * (0.8 + R() * R() * 1.9); if (S - u - w < h * 0.7) w = S - u; stone(u0 + u + w / 2, y + h / 2 + (R() - 0.5) * 7, w - 3, h * (0.93 + R() * 0.14) - 2, 0.33 + R() * R() * 0.27); u += w; } y += h; }
      for (let k = 0; k < 44; k++) stone(R() * S, R() * S, 88 + R() * 90, 66 + R() * 66, 0.33 + R() * R() * 0.27);
      for (let k = 0; k < 90; k++) { const [u, v, P] = ST[Math.floor(R() * ST.length)], q = P[Math.floor(R() * 14)]; stone(u + q[0], v + q[1], 13 + R() * 17, 10 + R() * 12, 0.3 + R() * 0.2); }
      for (let k = 0; k < 1500; k++) { const [u, v, P] = ST[Math.floor(R() * ST.length)], q = P[Math.floor(R() * 14)], a = u + q[0], b = v + q[1], r = 2.5 + R() * R() * 11, t = 0.35 + R() * 0.5, C = [58 + R() * 34, 76 + R() * 30, 34 + R() * 16]; if (Math.sin(a / S * TAU * 2 + 1) + Math.sin(b / S * TAU + 2.2) + R() * 1.5 < 0.75) continue; tile(a, b, r * 2, () => { x.fillStyle = rgb(C, 1, t); x.beginPath(); x.ellipse(0, 0, r * 1.5, r, 0, 0, TAU); x.fill(); }); }
      for (let k = 0; k < 30; k++) { const u = R() * S, v = R() * S, w = 10 + R() * 40, L = 160 + R() * 460, q = R() < 0.24 ? [204, 198, 182] : [18, 20, 17], a = 0.05 + R() * 0.05, j = Array.from({ length: 6 }, R); tile(u, v, L, () => { x.fillStyle = rgb(q, 1, a); j.forEach((e, m) => x.fillRect(-w * (1 - m * 0.15) / 2 + (e - 0.5) * 8, 0, w * (1 - m * 0.15), L * (1 - m * 0.13 * (0.6 + e)))); }); }
      WT = new THREE.CanvasTexture(c); WT.wrapS = WT.wrapT = THREE.RepeatWrapping; WT.repeat.set(0.5, 0.5); aniso(WT);
    }
    out.ownTex.push(WT); return WT;
  }
  // the walls' light is the banks' (the lit ground and the sky before them), longer runs of theirs are paler or darker, plants hang over some of them
  // (the wall's own colours tell how far below its top a point lies)
  // the sun's colour for the light thrown back from the ground (pmLc), paler than the sun's own: an evening sun turned the walls to brick; pmLs: how strong it is
  const SUNC = 'pmLs = dot( directionalLights[ 0 ].color, vec3( 0.3, 0.5, 0.2 ) ); pmLc = mix( vec3( pmLs ), directionalLights[ 0 ].color, 0.35 );';
  function walls(m, out) {   // (its own stones in winter too: the shared builder's pale masonry was one white band under the snow. The moss brown, snow on the ledges, the sun weaker)
    m.map = wallTex(out);
    m.onBeforeCompile = (sh) => {
      const W = WIN(out);
      sh.uniforms.pmRk = { value: RT };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPmN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPmN = objectNormal;');
      const F = sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pmRk;\nvarying vec3 vPmN;').replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'float pmSu = 0.0, pmA = vUv.x * 7.0, pmH = clamp( ( vColor.r - 1.0 ) * 2.7, 0.0, 1.0 ); vec3 pmAm = vec3( ' + (W ? '1.0, 1.0, 1.02' : '1.4, 1.3, 1.24') + ' ), pmBo = vec3( 0.0 );',
        'diffuseColor.rgb *= ( 0.62 + 0.9 * 0.42 ) * mix( vec3( 0.84, 0.84, 0.85 ), vec3( 1.16, 1.12, 1.05 ), 0.5 + 0.28 * sin( pmA * 0.21 + 1.3 ) + 0.22 * sin( pmA * 0.57 + vUv.y * 3.0 ) );',
        'vec3 pmF = texture2D( pmRk, vUv * 0.4375 + vec2( 0.0, 0.31 ) ).rgb; float pmC = smoothstep( 0.34, 0.6, pmF.b * smoothstep( -0.35, 0.75, sin( pmA * 0.173 ) + 0.7 * sin( pmA * 0.41 + 2.0 ) ) * ( 0.25 + 1.2 * pmH ) );',
        'diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.225, 0.29, 0.155 ), vec3( 0.315, 0.355, 0.205 ), pmF.g ) * ( 0.42 + 1.45 * pmF.r ), pmC' + (W ? ' * 0.3' : '') + ' );', W ? 'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.72, 0.765, 0.83 ), 0.8 * smoothstep( 0.66, 0.84, pmF.r + 0.2 * pmH ) );' : '',
        '#if NUM_DIR_LIGHTS > 0', '  vec3 pmLc; float pmLs; ' + SUNC, '  pmBo = pmLc * vec3( ' + (W ? '0.6, 0.62, 0.7' : '1.5, 1.52, 1.66') + ' ); pmSu = clamp( dot( normalize( vPmN ), ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz ) * 1.6, 0.0, 1.0 );', '#endif'].join('\n')).replace(...BLIT).replace(/\* getShadowMask\(\)/g, '* pmSh');
      if (!/pmAm \+ pmBo/.test(F) || !/\* pmSh/.test(F) || !/pmRk, vUv/.test(F)) throw new Error('portomoniz: wall shader');
    };
    m.customProgramCacheKey = () => 'pmWall4-0' + (WIN(out) ? '-w' : ''); winter(m, out); m.needsUpdate = true;
  }

  /* ---- roofs. Most houses of the island have a roof with four slopes (vortexmag.net/?p=87085, the Santana ebook on issuu.com/ebookadrama), the
     map gives no roof shapes: four slopes for the houses, two for the small outbuildings. L is the ridge's side; ends true = four slopes ---- */
  function roof(g, cx, y, cz, L, D, h, rot, col, wall, ends, tiled) {
    if (ends && D > L) { const q = L; L = D; D = q; rot += Math.PI / 2; }
    const c = Math.cos(rot), s = Math.sin(rot), P = (u, k, v) => [cx + u * c - v * s, y + k, cz + u * s + v * c], r = ends ? Math.max(0, (L - D) / 2) : L / 2, inn = [cx, y + h * 0.25, cz], K = KIT.tile;
    // one slope: its eaves a..b, its ridge p..q (one point where the ends meet), in strips of whole rows of tiles
    const slope = (a, b, p, q, col) => {
      const mid = [(a[0] + b[0] - p[0] - q[0]) / 2, a[1] - p[1], (a[2] + b[2] - p[2] - q[2]) / 2], W = Math.hypot(b[0] - a[0], b[2] - a[2]), len = Math.hypot(mid[0], mid[1], mid[2]), n = tiled ? Math.max(1, Math.round(len / 3.2)) : 1, at = (m, o, t) => [m[0] + (o[0] - m[0]) * t, m[1] + (o[1] - m[1]) * t, m[2] + (o[2] - m[2]) * t], U = (m) => ((m[0] - a[0]) * (b[0] - a[0]) + (m[2] - a[2]) * (b[2] - a[2])) / W * KU, V = K[0] + (K[1] - K[0]) * Math.min(1, len / n / K[2]);
      for (let k = 0; k < n; k++) {
        const A = at(a, p, k / n), B = at(b, q, k / n), C = at(b, q, (k + 1) / n), E = at(a, p, (k + 1) / n), one = k === n - 1 && Math.hypot(C[0] - E[0], C[2] - E[2]) < 0.05;
        if (one) g.triO(A, B, C, col, inn, null, null, tiled && [U(A), K[0]], tiled && [U(B), K[0]], tiled && [U(C), V]);
        else g.quadO(A, B, C, E, col, inn, tiled && [[U(A), K[0]], [U(B), K[0]], [U(C), V], [U(E), V]]);
      }
    };
    const a = P(-L / 2, 0, -D / 2), b = P(L / 2, 0, -D / 2), e = P(L / 2, 0, D / 2), d = P(-L / 2, 0, D / 2), r0 = P(-r, h, 0), r1 = P(r, h, 0);
    slope(a, b, r0, r1, col); slope(e, d, r1, r0, col);
    if (ends) { slope(b, e, r1, r1, col); slope(d, a, r0, r0, col); }
    else if (wall) { g.triO(b, e, r1, wall, inn); g.triO(d, a, r0, wall, inn); }
  }

  /* ---- the ground seen from above: tussocks of grass with bare earth, flat weeds and small stones between them, 10 m a tile, in place of the
     passes' shared grit (this build's own ground material only). r = tone, g = height (the relief towards the sun), b = share of bare earth ---- */
  let GT = null;
  const GMEAN = 0.643, GRIT = 0.909, EARTH = [0.44, 0.39, 0.315], vec = (a) => 'vec3( ' + a.map(v => v.toFixed(3)).join(', ') + ' )';   // (the mean tones of this picture and of the shared grit, both measured; the bare earth: weathered basalt and tuff)
  const PATCHY = ' * smoothstep( 0.1, 0.24, texture2D( map, vUv * 0.047 + vec2( 0.13, 0.71 ), 5.5 ).b )';   // (the bare patches come in groups: a blurred, twenty times larger copy of the picture says where)
  function groundTex(out) {
    if (!GT) {
      const S = 1024, c = document.createElement('canvas'), R = rng(5401); c.width = c.height = S;
      const x = c.getContext('2d'), q = (v) => Math.round(clamp(v, 0, 1) * 255), tone = (v, h, e, a) => 'rgba(' + q(v) + ',' + q(h) + ',' + q(e) + ',' + (a == null ? 1 : a) + ')';
      const wrap = (px, py, r, f) => { for (const dx of px < r ? [0, S] : px > S - r ? [0, -S] : [0]) for (const dy of py < r ? [0, S] : py > S - r ? [0, -S] : [0]) f(px + dx, py + dy); };
      const blob = (r, n, j) => { const P = []; for (let k = 0; k < n; k++) { const a = k / n * TAU, d = r * (1 - j + R() * 2 * j); P.push([Math.cos(a) * d, Math.sin(a) * d]); } return P; };
      const fill = (P, X, Y, k, dx, dy) => { x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(X + p[0] * k + dx, Y + p[1] * k + dy) : x.moveTo(X + p[0] * k + dx, Y + p[1] * k + dy))); x.closePath(); x.fill(); };
      x.fillStyle = tone(0.56, 0.38, 0.12); x.fillRect(0, 0, S, S);
      const earth = []; for (let k = 0; k < 44; k++) earth.push([R() * S, R() * S, 16 + R() * R() * R() * 150]);
      for (const [px, py, r] of earth) { const P = blob(r, 18, 0.34), v = 0.6 + R() * 0.16; wrap(px, py, 240, (X, Y) => { for (const [f, e] of [[1.2, 0.3], [1.05, 0.5], [0.9, 0.7], [0.7, 0.9]]) { x.fillStyle = tone(v, 0.36, e, 0.5); fill(P, X, Y, f, 0, 0); } }); }   // (the earth, soft at its edge)
      for (let k = 0; k < 2600; k++) { const px = R() * S, py = R() * S, r = 1.2 + R() * R() * 6, v = 0.62 + R() * 0.38, P = blob(r, 7, 0.22); wrap(px, py, 9, (X, Y) => { x.fillStyle = tone(0.4, 0.32, 0.5, 0.6); fill(P, X, Y, 1.1, 0.8, 1.2); x.fillStyle = tone(v, 0.46, 0.7); fill(P, X, Y, 1, 0, 0); }); }   // (stones)
      // a tussock: its shade, then blades from its middle outwards, dark ones first, the light tips last; the earth stays bare, with a ragged edge
      const isBare = (px, py) => { for (const [a, b, r] of earth) { let dx = Math.abs(px - a), dy = Math.abs(py - b); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; if (dx * dx + dy * dy < r * r * (0.35 + 0.9 * R())) return true; } return false; };
      for (let k = 0; k < 3400; k++) {
        const px = R() * S, py = R() * S; if (isBare(px, py)) continue;
        const r = 9 + R() * R() * 25, v = 0.56 + R() * 0.24, dry = R() < 0.16 ? 0.3 : 0, n = 9 + Math.floor(r * 0.55), B = [[], [], []], lean = R() * TAU;
        for (let t = 0; t < 3; t++) for (let i = 0; i < n; i++) { const a = R() * TAU, l = r * (0.55 + R() * 0.55) * (1 - t * 0.16), s = r * 0.12 * t, bx = Math.cos(a), by = Math.sin(a), w = (R() - 0.5) * 0.7; B[t].push([bx * s, by * s, bx * l * 0.6 - by * l * w * 0.3 + Math.cos(lean) * r * 0.08, by * l * 0.6 + bx * l * w * 0.3 + Math.sin(lean) * r * 0.08, bx * l - by * l * w + Math.cos(lean) * r * 0.22, by * l + bx * l * w + Math.sin(lean) * r * 0.22]); }
        wrap(px, py, r * 1.5, (X, Y) => {
          x.fillStyle = tone(0.4, 0.33, 0.06, 0.2); x.beginPath(); x.arc(X + 1.5, Y + 2, r * 0.8, 0, TAU); x.fill();
          for (let t = 0; t < 3; t++) { x.strokeStyle = tone(v * [0.8, 1, 1.2][t], [0.38, 0.44, 0.52][t], dry); x.lineWidth = [2.6, 2.1, 1.5][t]; x.beginPath(); for (const b of B[t]) { x.moveTo(X + b[0], Y + b[1]); x.quadraticCurveTo(X + b[2], Y + b[3], X + b[4], Y + b[5]); } x.stroke(); }
        });
      }
      for (let t = 0; t < 4; t++) for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {   // (long blades over the gaps between the tussocks, all leaning much the same way; the lean turns slowly over the tile)
        const a0 = 1.1 * Math.sin(i / 8 * TAU) + 0.9 * Math.cos(j / 8 * TAU) + t * 0.35, L1 = []; for (let k = 0; k < 26; k++) { const px = (i + R()) * S / 8, py = (j + R()) * S / 8, a = a0 + (R() - 0.5) * 1.1, l = 16 + R() * 30, w = (R() - 0.5) * 0.5; if (!isBare(px, py)) L1.push([px, py, Math.cos(a) * l * 0.5 - Math.sin(a) * l * w * 0.3, Math.sin(a) * l * 0.5 + Math.cos(a) * l * w * 0.3, Math.cos(a) * l, Math.sin(a) * l]); }
        x.strokeStyle = tone(0.5 + t * 0.09, 0.43 + t * 0.02, t === 3 ? 0.16 : 0); x.lineWidth = 2.2 - t * 0.2; x.beginPath(); for (const b of L1) wrap(b[0], b[1], 48, (X, Y) => { x.moveTo(X, Y); x.quadraticCurveTo(X + b[2], Y + b[3], X + b[4], Y + b[5]); }); x.stroke();
      }
      for (let k = 0; k < 260; k++) {   // (flat weeds: a rosette of broad leaves)
        const px = R() * S, py = R() * S, r = 5 + R() * 9, n = 5 + Math.floor(R() * 4), a0 = R() * TAU, v = 0.55 + R() * 0.4, W = []; for (let i = 0; i < n; i++) W.push([a0 + i / n * TAU + (R() - 0.5) * 0.4, r * (0.75 + R() * 0.4), v * (0.8 + R() * 0.4)]);
        wrap(px, py, 20, (X, Y) => { x.fillStyle = tone(0.4, 0.34, 0.06, 0.3); x.beginPath(); x.arc(X + 1, Y + 2, r * 0.9, 0, TAU); x.fill(); for (const [a, l, w] of W) { x.fillStyle = tone(w, 0.47, 0); x.beginPath(); x.ellipse(X + Math.cos(a) * l * 0.55, Y + Math.sin(a) * l * 0.55, l * 0.5, l * 0.24, a, 0, TAU); x.fill(); } });
      }
      GT = new THREE.CanvasTexture(c); GT.wrapS = GT.wrapT = THREE.RepeatWrapping; }
    aniso(GT);
    out.ownTex.push(GT); return GT;
  }
  /* ---- a cut face of basalt, 16 m a tile: flows of dark blocky rock 2 to 3 m thick lying on one another, thin reddish tuff and clinker between
     them (geodiversidade.madeira.gov.pt, the geosites of Porto Moniz), and what grows on the ledges and in the cracks: grass, ferns, hanging plants and
     the rosettes of aeonium (which plants grow where along the road is assumed). r = tone, g = hue (rock: 0 blue-grey basalt .. 1 rusty tuff;
     plants: 0 dark .. 1 yellow green), b = plant ---- */
  let RT = null;
  function rockTex(out) {
    if (!RT) {
      const S = 1024, R = rng(5417), c = document.createElement('canvas'), x = c.getContext('2d'), rr = (a, b) => a + (b - a) * R(); c.width = c.height = S;
      const q = (v) => Math.round(clamp(v, 0, 1) * 255), ink = (v, h, p, a) => 'rgba(' + q(v) + ',' + q(h) + ',' + q(p) + ',' + (a == null ? 1 : a) + ')';
      const wrap = (x0, y0, x1, y1, f) => { for (const dx of x0 < 0 ? [0, S] : x1 > S ? [0, -S] : [0]) for (const dy of y0 < 0 ? [0, S] : y1 > S ? [0, -S] : [0]) f(dx, dy); };
      const path = (P, dx, dy, open) => { x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0] + dx, p[1] + dy) : x.moveTo(p[0] + dx, p[1] + dy))); if (!open) x.closePath(); };
      const fill = (P, st) => { let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[0]); e = Math.max(e, p[1]); } wrap(a, b, d, e, (dx, dy) => { x.fillStyle = st; path(P, dx, dy); x.fill(); }); };
      const line = (P, st, w) => { let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (const p of P) { a = Math.min(a, p[0] - w); b = Math.min(b, p[1] - w); d = Math.max(d, p[0] + w); e = Math.max(e, p[1] + w); } wrap(a, b, d, e, (dx, dy) => { x.strokeStyle = st; x.lineWidth = w; path(P, dx, dy, true); x.stroke(); }); };
      const B = [0.02, 0.2, 0.34, 0.53, 0.7, 0.87].map(v => v * S), edge = (j, px) => { const k = j % 6; return B[k] + (j >= 6 ? S : 0) + Math.sin(px / S * TAU * (1 + k % 2) + k * 1.7) * 15 + Math.sin(px / S * TAU * (4 + k % 3) + k) * 7; };
      x.lineCap = 'round'; x.fillStyle = ink(0.17, 0.12, 0); x.fillRect(0, 0, S, S);
      for (let j = 0; j < 6; j++) {   // (the flows: columns broken into blocks, each with a lit top and a dark foot)
        const hf = rr(0.03, 0.32), vf = rr(0.43, 0.56), W = []; let sum = 0; while (sum < S) { const w = rr(20, 66); W.push(w); sum += w; } const X = [0]; for (const w of W) X.push(X[X.length - 1] + w * S / sum);
        const bx = (k, f) => X[k] + (k === W.length || k === 0 ? 0 : Math.sin(f * 3.1 + k * 2.3) * 6 + (f - 0.5) * 9 * Math.sin(k * 1.3)), Y = (px, f) => lerp(edge(j, px), edge(j + 1, px), f);
        for (let k = 0; k < W.length; k++) for (let f = 0; f < 0.995;) {
          let f1 = f + rr(0.15, 0.5); if (f1 > 0.88) f1 = 1; const g = rr(0.8, 2.4), jt = () => rr(-2.6, 2.6), a = bx(k, f) + g, b = bx(k + 1, f) - g, a1 = bx(k, f1) + g, b1 = bx(k + 1, f1) - g, m = (a + b) / 2, v = vf * rr(0.72, 1.3), h = hf + rr(-0.05, 0.12);
          const P = [[a, Y(a, f) + g + jt()], [m + jt(), Y(m, f) + g + jt() - 1], [b, Y(b, f) + g + jt()], [(b + b1) / 2 + jt(), Y(b, (f + f1) / 2)], [b1, Y(b1, f1) - g + jt()], [(a1 + b1) / 2 + jt(), Y(m, f1) - g + jt()], [a1, Y(a1, f1) - g + jt()], [(a + a1) / 2 + jt(), Y(a, (f + f1) / 2)]], C = [(a + b + a1 + b1) / 4 + rr(-6, 6), Y(m, (f + f1) / 2) + rr(-8, 8)];
          fill(P, ink(v, h, 0)); fill([P[0], P[1], P[2], C], ink(v * 1.32, h, 0, 0.75)); fill([P[7], P[0], C], ink(v * 1.12, h, 0, 0.7)); fill([P[4], P[5], P[6], C], ink(v * 0.62, h, 0, 0.75)); fill([P[2], P[3], P[4], C], ink(v * 0.8, h, 0, 0.6));
          line([P[0], P[1], P[2]], ink(v * 1.6, h, 0, 0.7), 1.6); if (R() < 0.45) line([P[1 + Math.floor(R() * 2)], [C[0] + jt() * 2, C[1]], P[5]], ink(0.16, h, 0, 0.7), 1.3);
          f = f1;
        }
      }
      for (let k = 0; k < 2600; k++) { const px = R() * S, py = R() * S, r = rr(0.8, 2.6), v = R() < 0.5 ? 0.2 : 0.8; wrap(px - r, py - r, px + r, py + r, (dx, dy) => { x.fillStyle = ink(v, 0.2, 0, 0.4); x.beginPath(); x.arc(px + dx, py + dy, r, 0, TAU); x.fill(); }); }   // (pits and grains)
      for (let j = 0; j < 6; j++) {   // (the tuff and clinker between two flows)
        const th = rr(12, 32), U = [], D = []; for (let i = 0; i <= 32; i++) { const px = i / 32 * S; U.push([px, edge(j, px) - th * (0.62 + 0.3 * Math.sin(px / S * TAU * 3 + j)) ]); D.unshift([px, edge(j, px) + th * 0.25]); }
        fill(U.concat(D), ink(0.5, 0.86, 0)); for (let k = 0; k < 420; k++) { const px = R() * S, r = rr(1.6, 6.5), py = edge(j, px) - th * rr(-0.3, 0.95), v = rr(0.36, 0.82), h = rr(0.5, 1); wrap(px - r, py - r, px + r, py + r, (dx, dy) => { x.fillStyle = ink(v * 0.5, h, 0, 0.7); x.beginPath(); x.arc(px + dx + 1, py + dy + 1.4, r, 0, TAU); x.fill(); x.fillStyle = ink(v, h, 0); x.beginPath(); x.ellipse(px + dx, py + dy, r, r * 0.75, k, 0, TAU); x.fill(); }); }
        for (let k = 0; k < 7; k++) { const px = R() * S, w = rr(5, 24), l = rr(60, 190), y0 = edge(j, px); fill([[px - w, y0], [px + w, y0], [px + w * 0.5, y0 + l * 0.7], [px, y0 + l], [px - w * 0.5, y0 + l * 0.6]], ink(0.16, 0.25, 0, 0.26)); }   // (water stains)
      }
      for (let k = 0; k < 300; k++) { const px = R() * S, py = R() * S, r = rr(1.5, 7), n = 6, P = []; for (let i = 0; i < n; i++) P.push([px + Math.cos(i / n * TAU) * r * rr(0.6, 1.2), py + Math.sin(i / n * TAU) * r * rr(0.6, 1.2)]); fill(P, ink(0.86, 0.3, 0, 0.34)); }   // (lichen)
      // the plants: from the back to the front, dark to light
      const leaf = (px, py, a, l, w, v, h) => { const ca = Math.cos(a), sa = Math.sin(a); fill([[px, py], [px + ca * l * 0.45 - sa * w, py + sa * l * 0.45 + ca * w], [px + ca * l, py + sa * l], [px + ca * l * 0.45 + sa * w, py + sa * l * 0.45 - ca * w]], ink(v, h, 1)); };
      const strand = (px, py, l, v) => { let a = Math.PI / 2 + rr(-0.5, 0.5); for (let d = 0; d < l; d += 5.5) { a = lerp(a, Math.PI / 2, 0.25) + rr(-0.16, 0.16); px += Math.cos(a) * 5.5; py += Math.sin(a) * 5.5; const h = rr(0.15, 0.6); leaf(px, py, a + rr(0.6, 1.2), rr(6, 10), 2.4, v * rr(0.75, 1.25), h); leaf(px, py, a - rr(0.6, 1.2), rr(6, 10), 2.4, v * rr(0.75, 1.25), h); } };
      const tuft = (px, py, l, n, v) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rr(-1.15, 1.15), d = l * rr(0.6, 1.1), ex = px + Math.cos(a) * d, ey = py + Math.sin(a) * d + d * d * 0.012 * Math.abs(Math.cos(a)); line([[px + rr(-4, 4), py], [(px + ex) / 2, (py + ey) / 2 - d * 0.12], [ex, ey]], ink(v * rr(0.7, 1.3), rr(0.4, 1), 1), rr(1.4, 2.4)); } };
      for (let t = 0; t < 3; t++) for (let j = 0; j < 6; j++) { const v = [0.32, 0.56, 0.84][t]; let px = rr(0, 60);
        while (px < S) { const w = rr(26, 150), long = 0.35 + R(), n = Math.round(w / 9); for (let k = 0; k < n; k++) { const u = R(), qx = px + u * w; strand(qx, edge(j, qx) + rr(-14, 4), rr(16, 100) * long * Math.sin(u * Math.PI), v); } for (let k = 0; k < w / 20; k++) { const qx = px + R() * w; tuft(qx, edge(j, qx) - rr(0, 10), rr(12, 30), 8, v); } px += w + rr(10, 120); } }
      for (let k = 0; k < 74; k++) { const px = R() * S, py = R() * S, r = rr(11, 27), n = 5 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 3, v = rr(0.45, 0.9), h = rr(0.2, 0.7); for (let d = 0.15; d < 1; d += 0.14) { const fx = px + Math.cos(a) * r * d, fy = py + Math.sin(a) * r * d + r * d * d * 0.55; leaf(fx, fy, a + 1.25, r * 0.36 * (1.1 - d), 1.7, v, h); leaf(fx, fy, a - 1.25, r * 0.36 * (1.1 - d), 1.7, v * 0.8, h); } } }   // (ferns)
      for (let k = 0; k < 64; k++) { const px = R() * S, py = R() * S, r = rr(5, 12); for (let t = 0; t < 3; t++) for (let i = 0; i < 11; i++) leaf(px, py, i / 11 * TAU + t * 0.3, r * (1 - t * 0.28), r * 0.2, [0.5, 0.74, 0.98][t] * rr(0.88, 1.1), 0.55 + t * 0.18); }   // (aeonium)
      RT = new THREE.CanvasTexture(c); RT.wrapS = RT.wrapT = THREE.RepeatWrapping; aniso(RT);
    }
    if (!out.ownTex.includes(RT)) out.ownTex.push(RT); return RT;
  }
  // the banks, for the ground's shader and the one of the strips by the road alike (n: the world normal, y: the height, t: the picture's sample, w: how much is
  // free of snow): past about 40 degrees the earth shows, then the basalt of the cut face, in patches some metres across with a ragged edge; seen from the
  // side, the flows level across the whole slope. pmBo: what the sunny ground before a steep face throws back on it, most where the face is turned from the
  // sun; it comes and goes with the sun's own colour, so in the rain there is none
  // few pictures are read here, on every tier: the clumps, the patches and the edge of the rock all come from one look-up (pmM), the rock from the side
  // the face looks to most, no relief (the ground is half of the screen: with every look-up a frame there took twice as long, above NIZKA three times)
  const SIDE = 'abs( pmNw.x ) / ( abs( pmNw.x ) + abs( pmNw.z ) + 1e-4 )';
  // what changes slowly over the ground or not at all (the slope, the light thrown back, the sun's side) is worked out at the corners, not at every pixel
  // vPmW: the slope, the sun on it, the rock's side, the relief's strength; vPmA, vPmB: pmAm, pmBo below
  const VPAR = 'varying vec4 vPmW;\nvarying vec3 vPmA;\nvarying vec3 vPmB;', VLOW = (on) => ['#include <begin_vertex>', 'vPmW = vec4( 0.0 ); vPmA = vec3( 1.0 ); vPmB = vec3( 0.0 );', 'if ( ' + on + ' ) {',
    '  vec3 pmNw = normalize( objectNormal ), pmLc = vec3( 0.0 ); float pmLs = 0.0; vPmW.x = 1.0 - pmNw.y; vPmW.z = ' + SIDE + ';',
    '  #if NUM_DIR_LIGHTS > 0', '  ' + SUNC, '  vec3 pmL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vPmW.y = clamp( dot( pmNw, pmL ) * 1.6, 0.0, 1.0 ); vPmW.w = 1.12 * min( length( pmL.xz ) / max( pmL.y, 0.2 ), 2.5 );',
    '  vPmB = pmLc * mix( vec3( 0.46, 0.38, 0.12 ), vec3( 2.75, 2.62, 2.2 ), smoothstep( 0.03, 0.36, vPmW.x ) );', '  #endif',
    '  vPmA = mix( mix( vec3( 1.08, 1.07, 1.02 ), vec3( 1.2, 1.1, 0.8 ), smoothstep( 0.2, 0.9, pmLs ) ), vec3( 1.85, 1.75, 1.6 ), smoothstep( 0.08, 0.4, vPmW.x ) ); }'].join('\n');
  // BANK's place in the rock's picture and how fast it changes from one pixel to the next, both taken before any condition: at a condition's edge the neighbouring pixels
  // have neither, and the picture's level would be undefined there (the level is worked out here: textureGrad gives the same one for
  // more. WebGL 1 has no such look-up: the plain one)
  const GRAD = '#if __VERSION__ >= 300\nfloat pmLv( vec2 s, vec2 x, vec2 y ) { x *= s; y *= s; return 0.5 * log2( max( max( dot( x, x ), dot( y, y ) ), 1e-12 ) ); }\n#define pmTg( s, p, x, y ) textureLod( s, p, pmLv( vec2( textureSize( s, 0 ) ), x, y ) )\n#define pmDx( v ) dFdx( v )\n#define pmDy( v ) dFdy( v )\n#else\n#define pmTg( s, p, x, y ) texture2D( s, p )\n#define pmDx( v ) ( v )\n#define pmDy( v ) ( v )\n#endif';
  const BANKP = (y) => '  vec3 pmP = vec3( vUv, ' + y + ' * 0.0625 + pmQ * 0.3 ), pmPx = pmDx( pmP ), pmPy = pmDy( pmP );';
  const BANK = (n, t, w) => ['    float pmSl = vPmW.x, pmK = ( pmSl - 0.3 ) * 4.0 + ( pmM.b * 0.8 - 0.24 ) * 1.6 + ( 0.42 - ' + t + '.g ) * 0.9; pmSu = vPmW.y; pmAm = vPmA; pmBo = vPmB;',
    '    float pmG = smoothstep( 0.14, 0.32, pmSl );', '    if ( pmG > 0.0 ) {',
    '      vec3 pmV = ' + t + '.rgb;',
    '      diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.29, 0.365, 0.185 ), vec3( 0.375, 0.4, 0.235 ), smoothstep( 0.12, 0.42, pmQ + ( pmV.g - 0.5 ) * 0.2 ) ) * ( 0.3 + 1.2 * pmV.r ), pmG * ' + w + ' );', '    }',
    '    if ( pmK > -0.4 ) {',
    '      float pmO = step( 0.5, vPmW.z ); vec3 pmF = pmTg( pmRk, vec2( mix( pmP.x * 0.625, pmP.y * 0.625 + 0.37, pmO ), pmP.z ), vec2( mix( pmPx.x, pmPx.y, pmO ) * 0.625, pmPx.z ), vec2( mix( pmPy.x, pmPy.y, pmO ) * 0.625, pmPy.z ) ).rgb;',
    '      vec3 pmC = mix( mix( vec3( 0.36, 0.365, 0.37 ), vec3( 0.42, 0.4, 0.365 ), smoothstep( 0.05, 0.45, pmF.g ) ), vec3( 0.475, 0.41, 0.32 ), smoothstep( 0.5, 0.95, pmF.g ) ) * ( 0.46 + 1.75 * pmF.r );',
    '      pmC = mix( pmC, mix( vec3( 0.225, 0.29, 0.155 ), vec3( 0.315, 0.355, 0.205 ), pmF.g ) * ( 0.42 + 1.45 * pmF.r ), smoothstep( 0.35, 0.65, pmF.b ) );',
    '      diffuseColor.rgb = mix( diffuseColor.rgb, ' + vec(EARTH) + ' * ( 0.3 + ' + t + '.r ), 0.75 * smoothstep( -0.4, 0.0, pmK ) * ' + w + ' );',
    '      diffuseColor.rgb = mix( diffuseColor.rgb, pmC, smoothstep( 0.0, 0.22, pmK + ( pmF.r - 0.5 ) * 0.5 ) * ' + w + ' );',
    '    }'].join('\n');
  const BLIT = ['reflectedLight.indirectDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb );', 'float pmSh = getShadowMask();\n\treflectedLight.indirectDiffuse = ( reflectedLight.indirectDiffuse * pmAm + pmBo * ( 1.0 - 0.95 * pmSu * pmSh ) ) * BRDF_Diffuse_Lambert( diffuseColor.rgb );'];
  // the grass is not one height: clumps 0.3-1 m across, light on the sun's side and dark behind, and patches some metres wide, dry and pale or lush and dark (w: how much
  // of it, 0 on bare rock). one look-up for all of it: no light side
  const CLUMP = (w) => [
    '  { float pmH = pmM.r, pmP = pmM.b;',
    '    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 1.03, 1.0, 0.97 ), vec3( 0.78, 0.86, 0.72 ), smoothstep( 0.02, 0.34, pmP ) ) * clamp( 1.0 + ( pmH - ' + GMEAN.toFixed(3) + ' ) * 0.9, 0.5, 1.5 ), ' + w + ' ); }'].join('\n');
  const PMM = ' vec4 pmM = texture2D( map, vUv * 0.113 + vec2( 0.31, 0.57 ), 3.2 );';
  function vlow(sh, on) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VPAR).replace('#include <begin_vertex>', VLOW(on)); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + VPAR); }
  function ground(m, out) {   // (m: this build's own ground material, js/world-pikes.js pkGroundMat; the shared shader first, then the picture's own mean and the colour of the earth)
    const M = API.pkGMean, k = M / (GMEAN * (0.45 + 0.55 * GMEAN / M)), ks = M / (0.75 * GMEAN + 0.25 * M), first = m.onBeforeCompile, at = '  #if NUM_DIR_LIGHTS > 0\n    vec3 pkL';
    asBuilt(m); m.map = groundTex(out); rockTex(out);
    const low = (f) => {   // (the shared shader's own look-ups too)
      for (const [a, b] of [['vec4 pkT = texture2D( map, vUv );', 'vec4 pkT = texture2D( map, vUv );' + PMM], ['texture2D( map, vUv * 0.173 + vec2( 0.31, 0.57 ) ).r', 'pmM.r'],
        ['mix( texture2D( map, vec2( vUv.x * 0.45, vPkY * 0.16 ) ).r, texture2D( map, vec2( vUv.y * 0.45 + 0.5, vPkY * 0.16 ) ).r, pkWx )', 'pkT.r'], ['( pkT.g - texture2D( map, vUv + pkO / max( pkOl, 1e-3 ) * 0.008 ).g ) * 1.6 * min( pkOl / max( pkL.y, 0.2 ), 2.5 )', '( pkT.g - 0.43 ) * vPmW.w']]) {
        if (!f.includes(a)) throw new Error('portomoniz: ground shader, low'); f = f.replace(a, b);
      }
      return f;
    };
    m.onBeforeCompile = (sh, r) => {
      first(sh, r); sh.fragmentShader = low(sh.fragmentShader); vlow(sh, 'steep < 1.5'); sh5(sh); sh.uniforms.pmRk = { value: RT };
      const F = sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pmRk;\n' + GRAD).replace('float pkE = 0.0,', 'vec3 pmBo = vec3( 0.0 ); float pmSu = 0.0, pkE = 0.0, ').replace(at, [
        '  float pmQ = pmM.b, pmB = pkT.b * ( 1.0 - pkSt ) * ( 1.0 - pkSc ) * smoothstep( 0.1, 0.24, pmQ ); vec3 pmAm = vec3( 1.0 );',   // (the bare patches come in groups: as PATCHY)
        '  diffuseColor.rgb *= mix( mix( ' + k.toFixed(3) + ', ' + ks.toFixed(3) + ', pkSt ), 1.0, pkSc );',
        CLUMP('( 1.0 - pkSt ) * ( 1.0 - pkSc )'), '  diffuseColor.rgb = mix( diffuseColor.rgb, ' + vec(EARTH) + ' * ( 0.35 + pkT.r ), pmB );',
        BANKP('vPkY'), '  if ( pkSc < 0.5 ) {', BANK('normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz )', 'pkT', '( 1.0 - pkW )'),
        '  }'].join('\n') + '\n' + at).replace(...BLIT).replace(/\* getShadowMask\(\)/g, '* pmSh');
      if (!/pmAm \+ pmBo/.test(F) || !/\* pmSh/.test(F)) throw new Error('portomoniz: ground shader');
    };
    m.customProgramCacheKey = () => 'pkGround3-pm14-0'; snowy(m, out, ['vPkY', 'steep < 1.5']); m.needsUpdate = true;
  }
  // the strip between the asphalt and the barrier and the banks beside it (this build's own material, js/world-prelaz.js gMat): the same picture at the
  // same scale and place, so the grass runs on from the slope to the road; the relief towards the sun as on the slopes, a little less bare earth
  function verge(m, out) {
    const g = GMEAN.toFixed(3);
    asBuilt(m); m.map = GT;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.pmRk = { value: RT };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPmN;\nvarying float vPmY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPmN = objectNormal; vPmY = position.y;');
      vlow(sh, 'true'); sh5(sh);
      const F = sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pmRk;\nvarying vec3 vPmN;\nvarying float vPmY;\n' + GRAD).replace('#include <map_fragment>', [
        'vec4 pmT = texture2D( map, vUv );' + PMM + ' float pmE = 0.0, pmSu = 0.0, pmQ = pmM.b; vec3 pmAm = vec3( 1.0 ); vec3 pmBo = vec3( 0.0 );',
        'diffuseColor.rgb *= pmT.r * mix( 1.0, pmM.r / ' + g + ', 0.55 ) * ' + (GRIT / GMEAN).toFixed(3) + ';',
        'float pmS = smoothstep( 0.008, 0.03, vColor.r - vColor.g ) * smoothstep( 0.3, 0.45, vColor.r );', CLUMP('1.0 - 0.7 * pmS'), 'diffuseColor.rgb = mix( diffuseColor.rgb, ' + vec(EARTH) + ' * ( 0.35 + pmT.r ), pmT.b * 0.9' + PATCHY + ' );',
        '{', BANKP('vPmY'), BANK('normalize( vPmN )', 'pmT', '1.0'), '}',
        'pmE = ( pmT.g - 0.43 ) * vPmW.w;'].join('\n'))
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + pmE, 0.4, 1.7 );')
        .replace('#include <color_fragment>', [   // (the strip on top of a retaining wall is stone-coloured in the shared builder: grass has come up through most of its gravel)
          '#include <color_fragment>', 'if ( pmS > 0.0 ) {',
          '  float pmC = 1.0 - smoothstep( 0.1, 0.42, pmM.b + ( 0.45 - pmT.g ) * 1.1 );',
          '  diffuseColor.rgb *= mix( vec3( 1.0 ), ' + vec(LOOK.grass) + ' * 1.1 / max( vColor.rgb, vec3( 0.05 ) ), pmS * pmC ); }'].join('\n')).replace(...BLIT).replace(/\* getShadowMask\(\)/g, '* pmSh');
      if (!/pmAm \+ pmBo/.test(F) || !/\* pmSh/.test(F)) throw new Error('portomoniz: verge shader');
    };
    m.customProgramCacheKey = () => 'vrGrit-pm14-0'; snowy(m, out, ['vPmY', 'true']); m.needsUpdate = true;
  }

  // the grass is not one green: lush patches and dry ones, 13 to 34 m across, on the slopes and along the road alike (rock and earth keep their
  // colour); on banks steeper than about 45 degrees basalt and earth show through it
  LOOK.gcol = (x, z, A, C) => {
    if (C[1] <= C[0] || C[1] <= C[2]) return;
    const a = patchAt(x, z, 34, 3), b = patchAt(x, z, 13, 47), u = 0.34 * sstep(0.46, 0.84, a * 0.65 + b * 0.35), d = 0.34 * sstep(0.5, 0.88, b * 0.7 + (1 - a) * 0.3), l = (C[0] + C[1] + C[2]) / 1.17;
    C[0] = lerp(lerp(C[0], 0.3 * l, u), 0.47 * l, d); C[1] = lerp(lerp(C[1], 0.45 * l, u), 0.44 * l, d); C[2] = lerp(lerp(C[2], 0.17 * l, u), 0.25 * l, d);
    if (inWood(x, z)) { const n = vrNear(x, z), r = 0.6 * (n.i < 0 ? 1 : sstep(0.6, 3.5, n.dd)); C[0] = lerp(C[0], 0.2, r); C[1] = lerp(C[1], 0.225, r); C[2] = lerp(C[2], 0.12, r); }   // (the litter and the shade under the low forest)
    const sl = caSlope(x, z); if (sl > 0.9) { const r = sstep(0.9, 1.4, sl) * 0.35; C[0] = lerp(C[0], 0.42, r); C[1] = lerp(C[1], 0.385, r); C[2] = lerp(C[2], 0.335, r); }
  };
  // beside the asphalt the grass comes up to its edge in most places, with bare gritty stretches between (the shared builder draws one brown strip, the
  // same for the whole length); in the village, from the first houses by the shore on, the edge is bare more often
  LOOK.shoulderAt = (i, side) => {
    const s = i * T.ds, f = Math.sin(s * 0.071 + side * 1.3) + 0.6 * Math.sin(s * 0.193 + side * 2.1) + 0.4 * Math.sin(s * 0.047 + 0.7), t = clamp((f - (s > 3500 ? 0.1 : 0.75)) / 0.35, 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* ---- the contours round the road as chains of points { x, z, k }, level k * lvl above the sea: marching squares on a 4 m grid, only in the
     belt o0..o1 metres beyond the barriers ---- */
  function contours(seaY, lvl, o0, o1, s0, s1) {
    const C4 = 4, hc = new Map(), cells = new Set(), pts = new Map(), runs = [];
    const H = (i, j) => { const k = i + ',' + j; let h = hc.get(k); if (h === undefined) { h = caGround(i * C4, j * C4) - seaY; hc.set(k, h); } return h; };
    for (let s = s0; s < s1; s += 2.5) {
      const i = T.idx(s);
      for (const sd of [-1, 1]) { const b = sd > 0 ? T.br[i] : T.bl[i]; for (let o = b + o0; o < b + o1; o += 3) cells.add(Math.floor((T.px[i] + T.nx[i] * sd * o) / C4) + ',' + Math.floor((T.pz[i] + T.nz[i] * sd * o) / C4)); }
    }
    const pt = (k, i, j, v) => {   // (the level's crossing of a cell's edge, shared by the two cells: v = the edge runs along z)
      const key = k + (v ? 'v' : 'h') + i + ',' + j; let p = pts.get(key);
      if (!p) { const a = H(i, j), b = v ? H(i, j + 1) : H(i + 1, j), t = clamp((k * lvl - a) / (b - a || 1), 0, 1); p = { x: (i + (v ? 0 : t)) * C4, z: (j + (v ? t : 0)) * C4, k, to: [] }; pts.set(key, p); }
      return p;
    };
    for (const ck of cells) {
      const [i, j] = ck.split(',').map(Number), a = H(i, j), b = H(i + 1, j), c = H(i + 1, j + 1), d = H(i, j + 1), lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      for (let k = Math.ceil(lo / lvl); k * lvl < hi; k++) {
        const y = k * lvl, e = [];
        if ((a < y) !== (b < y)) e.push(pt(k, i, j, 0)); if ((b < y) !== (c < y)) e.push(pt(k, i + 1, j, 1));
        if ((d < y) !== (c < y)) e.push(pt(k, i, j + 1, 0)); if ((a < y) !== (d < y)) e.push(pt(k, i, j, 1));
        for (let q = 0; q + 1 < e.length; q += 2) { e[q].to.push(e[q + 1]); e[q + 1].to.push(e[q]); }
      }
    }
    const walk = (p) => { const r = []; while (p) { p.was = 1; r.push(p); p = p.to.find(q => !q.was); } if (r.length > 2) runs.push(r); };
    for (const p of pts.values()) if (!p.was && p.to.length === 1) walk(p);
    for (const p of pts.values()) if (!p.was) walk(p);
    return runs;
  }
  // a chain with fewer points: no corner cut by more than `tol`, no piece longer than `max`
  function thinned(r, tol, max) {
    const keep = [0], cut = (a, b) => {
      const A = r[a], B = r[b], L = Math.hypot(B.x - A.x, B.z - A.z) || 1; let w = -1, m = tol;
      for (let k = a + 1; k < b; k++) { const e = Math.abs((r[k].x - A.x) * (B.z - A.z) - (r[k].z - A.z) * (B.x - A.x)) / L; if (e > m) { m = e; w = k; } }
      if (w < 0 && L > max && b - a > 1) w = (a + b) >> 1;
      if (w > 0) { cut(a, w); cut(w, b); } else keep.push(b);
    };
    cut(0, r.length - 1); return keep.map(k => r[k]);
  }
  // a smooth chance 0..1 over the land (fields and rocks come in groups, not one by one)
  function patchAt(x, z, cell, k) { const i = Math.floor(x / cell), j = Math.floor(z / cell), u = sstep(0, 1, x / cell - i), v = sstep(0, 1, z / cell - j); return lerp(lerp(rpHash(i + k, j - k), rpHash(i + 1 + k, j - k), u), lerp(rpHash(i + k, j + 1 - k), rpHash(i + 1 + k, j + 1 - k), u), v); }

  /* ---- the terraces: the slopes by the road stepped into narrow fields held by dry-stone walls of basalt (visitmadeira.com, The Madeira Wine
     Route: terraces supported by stone walls), the lower ones under vines on low arbors behind hedges of heather brush (vinhomadeira.web.uma.pt).
     The wall stands down the slope of its contour, the ground between them filled level ---- */
  function terraces({ P, kit, tread, seaY, sFin, lcAt, excluded, st }) {
    const lvl = 2.3, RW = rng(LOOK.seed + 31), G = caGround, K = KIT, S0 = 0.35;
    for (const r0 of contours(seaY, lvl, 2, 37, T.startS - 120, Math.min(T.len - 4, sFin + 180))) {
      const r = thinned(r0, S0, 8), Q = r.map((p) => {
        const gx = (G(p.x + 2, p.z) - G(p.x - 2, p.z)) / 4, gz = (G(p.x, p.z + 2) - G(p.x, p.z - 2)) / 4, s = Math.hypot(gx, gz);
        if (s < 0.25 || s > 1.2) return null;
        const ux = gx / s, uz = gz / s, d = clamp(1.35 / s, 1.3, 4.2), x = p.x - ux * d, z = p.z - uz * d, yT = seaY + p.k * lvl, c = lcAt(x, z), wood = inWood(x, z);
        if (yT < seaY + 15 || !(c === 0 || c === 2 || c === 3) || patchAt(x, z, 42, 3) < (wood ? 0.68 : c === 2 ? 0.44 : c === 3 ? 0.18 : 0.28)) return null;
        const n = vrNear(x, z), m = vrNear(p.x, p.z); if (n.i < 0 || n.dd < 3 || m.i < 0 || m.dd < 3 || excluded(x, z) || excluded(p.x, p.z)) return null;
        return { px: p.x, pz: p.z, ux, uz, x, z, yT, y0: G(x, z) - 0.3, d, s, wood, k: p.k };
      });
      for (let a = 0; a < Q.length; a++) {
        if (!Q[a]) continue; let b = a, L = 0;
        while (b + 1 < Q.length && Q[b + 1]) { const A = Q[b], B = Q[b + 1], mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2; if (A.ux * B.ux + A.uz * B.uz < 0.3 || excluded(mx, mz) || excluded((A.px + B.px) / 2, (A.pz + B.pz) / 2)) break; L += Math.hypot(B.x - A.x, B.z - A.z); A.dip = Math.min(0, G(mx, mz) - 0.3 - (A.y0 + B.y0) / 2); b++; }
        if (L >= 9) terrace(evened(Q.slice(a, b + 1), G), kit, tread, RW, st, P, seaY, sFin);
        a = b;
      }
    }
  }
  // a terrace's wall without folds: set down the slope of its contour, the wall ran back on itself where the slope turns quickly (a zigzag on edge); such
  // points are drawn between their neighbours, and the ends run back into the slope (a long flat spike closed them). The pieces stay as many (RW).
  // The walls within a car's reach move too: def.rock is written anew after it (tools/portomoniz-ovire.mjs)
  function evened(q, G) {
    const n = q.length;
    for (const [e, o] of [[q[0], q[1]], [q[n - 1], q[n - 2]]]) { if (e.d <= 1.6 || !o) continue; e.d = 1.6; e.x = e.px - e.ux * 1.6; e.z = e.pz - e.uz * 1.6; }
    for (let it = 0; it < 12; it++) { let k = 0;
      for (let i = 1; i < n - 1; i++) { const A = q[i - 1], B = q[i], C = q[i + 1], ax = B.x - A.x, az = B.z - A.z, bx = C.x - B.x, bz = C.z - B.z;
        if (ax * bx + az * bz >= 0.7 * Math.hypot(ax, az) * Math.hypot(bx, bz)) continue;
        B.x = (A.x + 2 * B.x + C.x) / 4; B.z = (A.z + 2 * B.z + C.z) / 4; k++; }
      if (!k) break; }
    for (const p of q) p.y0 = G(p.x, p.z) - 0.3;
    for (let i = 0; i + 1 < n; i++) { const A = q[i], B = q[i + 1]; A.dip = Math.min(0, G((A.x + B.x) / 2, (A.z + B.z) / 2) - 0.3 - (A.y0 + B.y0) / 2); }
    return q;
  }
  function terrace(q, kit, tread, RW, st, P, seaY, sFin) {
    const K = KIT, m = q[q.length >> 1], v = 0.94 + RW() * 0.14, stoneC = [0.78 * v, 0.73 * v, 0.67 * v], topC = [0.74 * v, 0.73 * v, 0.61 * v], foot = [0.46 * v, 0.46 * v, 0.38 * v];
    const near = vrNear(m.x, m.z), vines = !m.wood && m.s <= 0.62 && m.yT < seaY + 240 && near.i >= 0 && near.i * T.ds > T.startS + 1900 && near.i * T.ds < sFin - 150 && patchAt(m.x, m.z, 60, 17) > 0.5;
    const leaf = [0.52, 0.6, 0.29], heath = vary([0.56, 0.43, 0.28], RW, 0.06); let u = RW() * 7;
    const vAt = (B, h) => Math.max(B[0], B[1] - h / B[2] * (B[1] - B[0]));
    const end = (A, B) => {   // (the terrace's closed end: from the wall back into the slope)
      const inn = [B.x, B.yT - 0.4, B.z]; kit.get(A.x, A.z).triO([A.x, A.y0, A.z], [A.x + A.ux * 0.12, A.yT + 0.12, A.z + A.uz * 0.12], [A.px, A.yT, A.pz], foot, inn, stoneC, stoneC, [0, vAt(K.stone, A.yT - A.y0)], [0, K.stone[1]], [A.d * KU, K.stone[1]]);
      if (vines) hedge(kit, [A.x + A.ux * 0.3, A.yT, A.z + A.uz * 0.3], [A.px, A.yT, A.pz], heath, u);
    };
    end(q[0], q[1]); end(q[q.length - 1], q[q.length - 2]);
    for (let n = 0; n + 1 < q.length; n++) {
      const A = q[n], B = q[n + 1], L = Math.hypot(B.x - A.x, B.z - A.z), g = kit.get(A.x, A.z), t = tread.get(A.x, A.z), ya = A.y0 + A.dip, yb = B.y0 + A.dip, u1 = u + L * KU, w = 0.95 + RW() * 0.1, cc = [stoneC[0] * w, stoneC[1] * w, stoneC[2] * w];
      const at = (E, o, y) => [E.x + E.ux * o, y, E.z + E.uz * o], inn = [(A.x + B.x) / 2 + A.ux, (ya + A.yT) / 2, (A.z + B.z) / 2 + A.uz];
      g.quadO([A.x, ya, A.z], [B.x, yb, B.z], at(B, 0.12, B.yT + 0.12), at(A, 0.12, A.yT + 0.12), null, inn, [[u, vAt(K.stone, A.yT - ya)], [u1, vAt(K.stone, B.yT - yb)], [u1, K.stone[1]], [u, K.stone[1]]], [foot, foot, cc, cc]);
      g.quadUp(at(A, 0.12, A.yT + 0.12), at(B, 0.12, B.yT + 0.12), at(B, 0.52, B.yT + 0.08), at(A, 0.52, A.yT + 0.08), [topC, topC, topC, topC], [[u, 0.9], [u1, 0.9], [u1, 0.955], [u, 0.955]]);
      const gc = (x, z) => { const c = API.plGCol(x, z); return vines ? [c[0] * 0.55 + 0.17, c[1] * 0.55 + 0.13, c[2] * 0.55 + 0.09] : [c[0] * 1.02, c[1] * 1.02, c[2] * 1.02]; }, tp = [at(A, 0.52, A.yT + 0.06), at(B, 0.52, B.yT + 0.06), [B.px + B.ux * 0.5, B.yT + 0.03, B.pz + B.uz * 0.5], [A.px + A.ux * 0.5, A.yT + 0.03, A.pz + A.uz * 0.5]];
      t.quadUp(...tp, tp.map(p => gc(p[0], p[2])), tp.map(p => [p[0] / 10, -p[2] / 10]));
      if (vines) {   // (the low arbor: its leaves a metre up, hanging a little over the front; on every third terrace the heather hedge along the wall)
        const lf = vary(leaf, RW, 0.07), dk = [lf[0] * 0.6, lf[1] * 0.6, lf[2] * 0.6], ya1 = A.yT + 0.95 + RW() * 0.15, yb1 = ya1 + B.yT - A.yT, V = K.vine, vd = V[0] + Math.min(1, (A.d - 0.6) / V[2]) * (V[1] - V[0]);
        g.quadUp(at(A, 0.75, ya1), at(B, 0.75, yb1), at(B, B.d + 0.15, yb1 + 0.1), at(A, A.d + 0.15, ya1 + 0.1), [lf, lf, lf, lf], [[u, V[0]], [u1, V[0]], [u1, vd], [u, vd]]);
        g.quadO(at(A, 0.68, ya1 - 0.42), at(B, 0.68, yb1 - 0.42), at(B, 0.75, yb1), at(A, 0.75, ya1), null, inn, [[u, V[0]], [u1, V[0]], [u1, V[0] + 0.024], [u, V[0] + 0.024]], [dk, dk, lf, lf]);
        if (A.k % 3 === 0) hedge(kit, at(A, 0.3, A.yT + 0.06), at(B, 0.3, B.yT + 0.06), heath, u);
      }
      u = u1; st.walls++;
    }
    if (vines) st.corrals++;
  }
  /* ---- the rock of the steep slopes: ledges of basalt along the contours, the flows lying one on another with thin tuff between them
     (geodiversidade.madeira.gov.pt, the geosites of Porto Moniz): broken faces that step out of the slope and run back into it, the ground's
     own colour on their tops ---- */
  const EDGE = [];   // (the build under way: the ledges' upper edges, where plants hang over: [x, y, z, turn, height of the face, a number])
  function ledges({ tread, seaY, sFin, lcAt, excluded, st }) {
    const lvl = 3.7, RK = rng(LOOK.seed + 33), G = caGround;
    for (const r0 of contours(seaY + 1.3, lvl, 1.2, 25, T.startS - 120, Math.min(T.len - 4, sFin + 180))) {
      const Q = thinned(r0, 0.25, 3).map((p) => {
        const gx = (G(p.x + 2, p.z) - G(p.x - 2, p.z)) / 4, gz = (G(p.x, p.z + 2) - G(p.x, p.z - 2)) / 4, s = Math.hypot(gx, gz), c = lcAt(p.x, p.z), bare = c === 4 || c === 7;
        if (s < (bare ? 0.6 : 0.95)) return null;
        const n = vrNear(p.x, p.z); if (n.i < 0 || n.dd < 1.6 || excluded(p.x, p.z)) return null;
        if (patchAt(p.x, p.z, 19, 29) * 0.7 + patchAt(p.x, p.z, 7, 57) * 0.3 < (bare ? 0.2 : n.dd < 7 ? 0.42 : inWood(p.x, p.z) || c === 1 ? (LOD.tier === 0 ? 0.65 : 0.6) : 0.5)) return null;
        return { x: p.x, z: p.z, ux: gx / s, uz: gz / s, s, dd: n.dd, yT: seaY + 1.3 + p.k * lvl };
      });
      for (let a = 0; a < Q.length; a++) {
        if (!Q[a]) continue; let b = a; while (b + 1 < Q.length && Q[b + 1] && Q[b].ux * Q[b + 1].ux + Q[b].uz * Q[b + 1].uz > 0.2) b++;
        if (b - a >= 4) {
          // the chain again with a point every metre or so, each standing out of the slope and up by its own measure: a band broken into blocks, its
          // two ends run into the slope. The face has the basalt of the ground's own shader, so the flows run on from the slope; the top is grown over
          const q = Q.slice(a, b + 1), at = [0], V = []; for (let n = 1; n < q.length; n++) at.push(at[n - 1] + Math.hypot(q[n].x - q[n - 1].x, q[n].z - q[n - 1].z));
          const L = at[at.length - 1], m = Math.max(5, Math.round(L / 1.15)), uv = (p) => [p[0] / 10, -p[2] / 10];
          for (let k = 0, n = 0; k <= m; k++) {
            const s = L * k / m; while (n < q.length - 2 && at[n + 1] < s) n++;
            const A = q[n], B = q[n + 1], f = clamp((s - at[n]) / (at[n + 1] - at[n] || 1), 0, 1), M = (g) => lerp(A[g], B[g], f), x = M('x'), z = M('z'), l = Math.hypot(M('ux'), M('uz')) || 1, ux = M('ux') / l, uz = M('uz') / l, e = sstep(0, 2.5, Math.min(k, m - k));
            const d = 0.06 + e * Math.max(0, Math.min(M('dd') - 1.2, 0.25 + patchAt(x, z, 5, 71) * 1.05 + RK() * 0.45)), dm = d + e * (RK() - 0.35) * 0.35, dt = d - 0.1 - e * RK() * 0.2, h = e * (RK() - 0.45) * 0.32, bk = 0.5 + Math.max(0, h) / M('s') + RK() * 0.4;
            const p = (o, y) => [x - ux * o, y, z - uz * o], y0 = G(x - ux * d, z - uz * d) - 0.4, y1 = Math.max(y0 + 0.45, A.yT + h), c = API.plGCol(x, z), w = 0.8 + RK() * 0.35;
            V.push({ p0: p(d + 0.08, y0), p1: p(dm, lerp(y0 + 0.4, y1, 0.4 + RK() * 0.3)), p2: p(dt, y1), p3: p(-bk, G(x + ux * bk, z + uz * bk) - 0.06), inn: p(-3, y1 - 1), c0: [0.36 * w, 0.4 * w, 0.24 * w], c1: [lerp(c[0], 0.22, 0.55), lerp(c[1], 0.34, 0.55), lerp(c[2], 0.13, 0.55)], c2: c });
            if (e > 0.5 && RK() < 0.62) EDGE.push([x - ux * dt, y1 + 0.03, z - uz * dt, Math.atan2(-ux, -uz), y1 - y0 - 0.4, RK()]);
          }
          for (let k = 0; k < m; k++) {
            const A = V[k], B = V[k + 1], g = tread.get(A.p2[0], A.p2[2]), F = (u, v, i) => { const c = [A[u], B[u], B[v], A[v]]; g.quadO(...c, null, i, c.map(uv), [A.c0, B.c0, B.c0, A.c0]); };
            F('p0', 'p1', A.inn); F('p1', 'p2', A.inn); const t = [A.p2, B.p2, B.p3, A.p3]; g.quadUp(...t, [A.c1, B.c1, B.c2, A.c2], t.map(uv));
          }
          st.ledges = (st.ledges || 0) + m;
        }
        a = b;
      }
    }
  }
  // a hedge of dry heather brush standing on the line a..b, seen from both sides
  function hedge(kit, a, b, col, u) {
    const h = 1.35, L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (L < 0.5) return;
    const nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L, u1 = u + L * KU, g = kit.get(a[0], a[2]), V = KIT.heath, dk = [col[0] * 0.7, col[1] * 0.7, col[2] * 0.7], ta = [a[0], a[1] + h, a[2]], tb = [b[0], b[1] + h, b[2]];
    for (const s of [-1, 1]) { const f = (p, w) => [p[0] + nx * s * w, p[1], p[2] + nz * s * w]; g.quadO(f(a, 0.14), f(b, 0.14), f(tb, 0.05), f(ta, 0.05), null, [(a[0] + b[0]) / 2, a[1] + h / 2, (a[2] + b[2]) / 2], [[u, V[0]], [u1, V[0]], [u1, V[1]], [u, V[1]]], [dk, dk, col, col]); }
  }

  /* ---- the landmarks, the houses, the terraces, the plants and the sea, after the rest of the road is built ---- */
  // the shared group files (js/world-chase-bt7.js, -bt44.js, -bt73.js) lay flat many-sided patches on the verge and the banks after this look: the
  // track's own ground (above) and its ledges stand in their place, the patches are taken out before the first picture (their materials are shared)
  let ROOT = null, OUT = null, MAS = null, COVER = null, CARD = null, SHM = null;
  LOOK.farPost = () => {
    const root = ROOT, out = OUT, grit = API.vrGritTex(), done = new Set(), mas = MAS; ROOT = OUT = MAS = null; if (COVER) { COVER[0].set(COVER[1]); COVER = null; } if (!root) return;
    root.traverse((o) => { const m = o.isMesh && !Array.isArray(o.material) ? o.material : null; if (!m || !m.isMeshLambertMaterial || done.has(m)) return;
      if (o.name === 'pmPark') return; if (m.map === grit) { done.add(m); verge(m, out); } else if (mas && m.map === mas) { done.add(m); walls(m, out); } else if (o.isInstancedMesh && m !== out.matV && m.customProgramCacheKey() === 'ouCut') { done.add(m); leafy(m, out); }  });
    // (the ground after the road, the walls and the plants, so its pixels behind them are not worked out)
    root.traverse((o) => { const m = o.isMesh && !Array.isArray(o.material) ? o.material : null, k = m && m.customProgramCacheKey ? m.customProgramCacheKey() : ''; if (o.renderOrder === 0 && (k.startsWith('pkGround3-pm') || k.startsWith('vrGrit-pm'))) o.renderOrder = 0.5; });
    if (EM && out.dyn && out.dyn.wet && out.dyn.wet.ground) EM.color = out.dyn.wet.ground.color;   // (one colour for both: in the rain the strip darkens with the ground)
    if (CARD) {   // (NIZKA's levels of detail set their own shapes every frame: there the shared bushes keep their shape, only size and hue change)
      const B = {}, seen = new Set(), HUE = [[0.86, 0.9, 0.96], [0.98, 0.95, 0.88], [1.02, 1.01, 0.9], [0.88, 1.02, 0.94], [0.95, 0.93, 0.88]]; let nm = 0;
      root.traverse((o) => { const g = o.geometry, m = o.material; if (!o.isInstancedMesh || !m || m === CARD || !m.customProgramCacheKey || !/^ouCut-pm(-1)?$/.test(m.customProgramCacheKey())) return;
        const C = g.attributes.color, k = g.index ? g.index.count : g.attributes.position.count, green = C && C.getY(0) > C.getX(0) * 1.12;
        if (!green && C && (k === 297 || k === 99) && !seen.has(C)) { const q = k === 99 ? [0.7, 0.765, 0.84] : [0.82, 0.9, 0.95]; seen.add(C); for (let i = 0; i < C.count; i++) C.setXYZ(i, C.getX(i) * q[0], C.getY(i) * q[1], C.getZ(i) * q[2]); C.needsUpdate = true; }   // (the small stones and the flat slabs: basalt, not mauve; never greener than red, or leafy() would cut leaves into them)
        if (!green || !g.index || (k !== 360 && k !== 240)) return;
        const F = [1, 1, 1];
        if (LOD.tier > 0) { const e = k === 240 ? 2 : nm++ % 2, G = B[e] = B[e] || (e === 2 ? matGeo() : bushGeo(e)), n = new THREE.BufferGeometry(); for (const q in G.attributes) n.setAttribute(q, G.attributes[q]); n.setIndex(G.index); n.boundingSphere = g.boundingSphere; o.geometry = n; o.material = CARD; g.dispose(); }
        else { const a = [0, 0, 0]; for (let i = 0; i < C.count; i++) { a[0] += C.getX(i); a[1] += C.getY(i); a[2] += C.getZ(i); } for (let q = 0; q < 3; q++) F[q] = [0.175, 0.232, 0.128][q] * C.count / a[q]; }   // (the shared dark green to the green of the bushes above)
        if (seen.has(o.instanceMatrix)) return; seen.add(o.instanceMatrix); const M = o.instanceMatrix.array, K = o.instanceColor && o.instanceColor.array;
        for (let i = 0; i < o.count; i++) {   // each of its own size (never wider than the shared builder's place for it) and hue: dark, olive, dry, fresh
          const p = i * 16, h = (v) => { const t = Math.sin(M[p + 12] * 12.9898 + M[p + 14] * 78.233 + v * 37.719) * 43758.5453; return t - Math.floor(t); }, w = 0.62 + 0.38 * h(1), y = (0.72 + 0.34 * h(2)) * (0.6 + 0.4 * w), H = HUE[Math.floor(h(3) * 4.999)], l = 0.78 + 0.27 * h(4);
          if (K) { const r = K[i * 3], g = K[i * 3 + 1], u = Math.min(1, 1.04 / Math.max(r, g)); K[i * 3] = Math.min(r, g * 1.02) * u; K[i * 3 + 1] = g * u; K[i * 3 + 2] *= u; }   // (no pale yellow balls on a dark face)
          for (let q = 0; q < 3; q++) { M[p + q] *= w; M[p + 4 + q] *= y; M[p + 8 + q] *= w; if (K) K[i * 3 + q] *= H[q] * l * F[q]; }
        }
        o.instanceMatrix.needsUpdate = true; if (K) o.instanceColor.needsUpdate = true; }); }
    {   // no pale yellow balls on a dark face: a leaf's tint times the plant's own green is never redder than an olive (the flowers have their own colour)
      const seen = new Set(), mean = new Map();
      root.traverse((o) => { const m = o.material, K = o.isInstancedMesh && o.instanceColor, C = K && o.geometry.attributes.color; if (!C || seen.has(K) || !m.customProgramCacheKey || !/^ouCut-pm/.test(m.customProgramCacheKey())) return;
        let a = mean.get(C); if (!a) { a = [0, 0]; for (let i = 0; i < C.count; i++) { a[0] += C.getX(i); a[1] += C.getY(i); } mean.set(C, a); } if (a[1] < a[0] * 1.12) return;
        seen.add(K); const k = K.array, q = 0.84 * a[1] / a[0]; for (let i = 0; i < o.count; i++) k[i * 3] = Math.min(k[i * 3], k[i * 3 + 1] * q); K.needsUpdate = true; });
    }
    if (CARD) {   // the cards' shadow: full kites (kiteGeo) in place of the shared copy of a tree (a diamond); a bush has its leaves cut out
      const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: AT, alphaTest: 0.4, side: THREE.DoubleSide }), dk = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), cards = new Map(), card = CARD, own = new Map(), shaded = new Set(); CARD = null;
      root.traverse((o) => { if (o.isInstancedMesh && o.material === card) { fit(o, own); o.customDepthMaterial = dm; cards.set(o.instanceMatrix, o.geometry); } });
      root.traverse((o) => { if (!o.isInstancedMesh || o.material === card || !cards.has(o.instanceMatrix)) return;
        const g = cards.get(o.instanceMatrix), q = LV.get(g.index), kite = q && q.f, h = kite ? kiteGeo(g, q) : shadeGeo(g), n = new THREE.BufferGeometry();
        n.setAttribute('position', h.attributes.position); if (!kite) n.setAttribute('uv', h.attributes.uv); n.setIndex(h.index); n.boundingSphere = g.boundingSphere;   // (the chunk's own bounds: one crown's would lose the shadows of the trees at its edge)
        o.geometry = n; shaded.add(o.instanceMatrix); if (!kite) o.customDepthMaterial = dm; else if (LOD.tier > 0) o.customDepthMaterial = dk; });   // (dk: whole kites, no more holes from js/render-senca.js: they are ragged as they are)
      // the bushes, and the low laurel (js/render-senca.js crowns has it cast by the road), throw their shadow by such a copy too: only the shadow pass draws it, only
      // where a plant stands in the sun's box. World.finish hands out the list of the copies (shadowLo) after this: these go in as it does
      const low = [], shapes = new Map(); if (LOD.tier > 0) root.traverse((o) => { if (o.isInstancedMesh && o.material === card && o.userData.vb && !shaded.has(o.instanceMatrix) && o.geometry.index.count > 80) low.push(o); });
      const more = low.map((o) => API.ownRnd(() => {
        const g = o.geometry, q = LV.get(g.index), c = shapes.get(g.index) || kiteGeo(g, { n: 0, f: q ? q.n : g.index.count, d: 0 }, 0.5), n = new THREE.BufferGeometry(); shapes.set(g.index, c); n.setAttribute('position', c.attributes.position); n.setIndex(c.index); n.boundingSphere = g.boundingSphere;
        const m = new THREE.InstancedMesh(n, SHM || (SHM = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), o.count); m.instanceMatrix = o.instanceMatrix; m.customDepthMaterial = dk;
        m.position.copy(o.position); m.updateMatrix(); m.matrixAutoUpdate = false; m.castShadow = true; m.visible = o.castShadow = false; o.parent.add(m); return [m, o]; }));
      if (more.length) { PM_LO.set(out, more); Object.defineProperty(out, 'shadowLo', PM_SENCE); }
    }
    levels(root, out);
    for (const g of root.children.slice()) if (g.isGroup && g.children.length && g.children.every(m => m.name === 'rob' && m.userData.rob && m.userData.lj)) { root.remove(g); for (const m of g.children) m.geometry.dispose(); }
  };
  /* ---- the asphalt's edge. The passes end the road on a ruled line; an old mountain road has none: the edge crumbles, sand and small stones gather by it, the
     grass comes over it (no open source shows this road's own edge: assumed). One strip on either side, from 0.6 m on the asphalt to 1.4 m beyond, painted with its own
     colours and cover (alpha), 8 m a tile: the upper half grass up to the asphalt, the lower half sand and gravel. It lies just over the
     painted edge line, so dust and grass hide the line here and there ---- */
  const EW = 0.62, EO = 1.4;
  let ET = null, EM = null;
  function edgeTex(out) {
    if (!ET) {
      const W = 1024, H = 512, h = H / 2, k = h / (EW + EO), R = rng(5443), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); }, C = mk(), A = mk(), Q = (a) => a[R() * a.length | 0];
      A.fillStyle = '#000'; A.fillRect(0, 0, W, H);
      // the same shape on both pictures (its colour, its cover), again past the tile's end
      const both = (u, ext, col, a, f) => { for (const o of [0, W, -W]) { if (u + o + ext < 0 || u + o - ext > W) continue; for (const [x, st] of [[C, col], [A, `rgba(255,255,255,${a})`]]) { if (!st) continue; x.save(); x.translate(u + o, 0); x.fillStyle = x.strokeStyle = st; f(x); x.restore(); } } };
      const rgb = (c, m) => `rgb(${c.map(v => Math.max(0, Math.min(255, v * m)) | 0).join()})`, blob = (x, y, rx, ry, n, p) => { x.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, q = p[i % p.length]; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } x.closePath(); x.fill(); };
      const soft = (u, y, rx, ry, a) => both(u, rx, null, 1, (x) => { x.scale(rx, ry); const g = x.createRadialGradient(0, y / ry, 0, 0, y / ry, 1); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-1, y / ry - 1, 2, 2); });
      const SAND = [139, 131, 106], SOIL = [97, 91, 69], GR = [[78, 104, 48], [92, 116, 56], [66, 90, 42], [108, 118, 66], [126, 123, 80]], ST = [[146, 142, 129], [119, 118, 112], [94, 94, 93], [131, 119, 94], [166, 160, 139]];
      for (const v of [0, 1]) {
        const y0 = v * h, Y = (m) => y0 + (EW + m) * k, n = v ? 1 : 0; for (const x of [C, A]) { x.save(); x.beginPath(); x.rect(0, y0, W, h); x.clip(); }
        // where along the tile the edge is worn bare (1) and where the grass grows up to it and over it (0), in stretches of half a metre to three metres
        const f = [R() * TAU, R() * TAU, R() * TAU], bare = (u) => clamp(0.5 + 0.5 * Math.sin(u / W * TAU + f[0]) + 0.36 * Math.sin(u / W * TAU * 3 + f[1]) + 0.24 * Math.sin(u / W * TAU * 7 + f[2]), 0, 1), at = (b) => { let u = 0; for (let t = 0; t < 9; t++) { u = R() * W; if (R() < (b ? bare(u) : 1 - bare(u)) + 0.05) break; } return u; };
        C.fillStyle = rgb(SAND, 1); C.fillRect(0, y0, W, (EW + 0.04) * k); C.fillStyle = rgb(SOIL, n ? 1.2 : 0.95); C.fillRect(0, Y(0.04), W, h);
        for (let i = 0; i < 1500; i++) { const y = y0 + R() * h, u = R() * W, m = 0.8 + R() * 0.42; C.globalAlpha = 0.3; both(u, 14, rgb(y < Y(0) ? SAND : n ? [129, 122, 97] : SOIL, m), 0, (x) => { if (x === C) blob(x, y, 3 + R() * 11, 1.5 + R() * 4, 6, [1]); }); C.globalAlpha = 1; }
        // cover: the dust thins out over the asphalt in drifts, the soil and the gravel end in the grass in patches
        for (let i = 0; i < (n ? 150 : 110); i++) soft(at(1), Y(-0.02 - 0.46 * R() * R()), 34 + R() * 90, 8 + R() * 22, 0.2 + R() * 0.28);
        for (let i = 0; i < (n ? 190 : 140); i++) { const u = at(1); soft(u, Y(0.03 + (n ? 0.85 : 0.62) * (0.2 + 0.8 * bare(u)) * Math.pow(R(), 1.2)), 22 + R() * 42, 12 + R() * (n ? 26 : 18), 0.66); }
        // the broken edge: bites out of the asphalt, their chips beside them, cracks along it
        for (let i = 0; i < 44; i++) { const u = at(1), rx = 8 + R() * R() * 46, ry = 4 + R() * 13, p = Array.from({ length: 9 }, () => 0.6 + R() * 0.6), y = Y(0.02 - R() * 0.06); both(u, rx * 1.4, rgb(n ? SAND : SOIL, 0.82 + R() * 0.3), 0.96, (x) => blob(x, y, rx, ry, 9, p)); }
        for (let i = 0; i < 17; i++) { const u = at(1), rx = 26 + R() * 84, ry = 12 + R() * 24, p = Array.from({ length: 13 }, () => 0.55 + R() * 0.6), y = Y(0.04); both(u, rx * 1.4, rgb(n ? SAND : SOIL, 0.7 + R() * 0.32), 0.97, (x) => blob(x, y, rx, ry, 13, p)); }   // (the edge broken away)
        for (let i = 0; i < 30; i++) { const u = R() * W, y = Y(-0.08 - R() * 0.36), P = [[0, 0]]; for (let k = 0; k < 7; k++) { const q = P[k]; P.push([q[0] + 9 + R() * 26, q[1] + (R() - 0.5) * 13]); } both(u, 260, [44, 44, 48], 0.5 + R() * 0.3, (x) => { x.lineWidth = 1.4 + R() * 1.2; x.beginPath(); P.forEach((q, k) => (k ? x.lineTo(q[0], y + q[1]) : x.moveTo(q[0], y + q[1]))); x.stroke(); }); }   // (its cracks)
        for (let i = 0; i < 9; i++) { let y = Y(-0.1 - R() * 0.24), L = 50 + R() * 130, P = [[0, y]]; for (let q = 1; q < 9; q++) P.push([L * q / 8, y += (R() - 0.5) * 7]); both(R() * W, L, 'rgb(34,34,38)', 0.5, (x) => { x.lineWidth = 1.5; x.beginPath(); P.forEach(([a, b], q) => x[q ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); }); }
        for (let i = 0; i < (n ? 1250 : 700); i++) { const u = at(1), chip = R() < 0.16, y = Y(chip ? (R() - 0.5) * 0.4 : R() < 0.24 ? -0.42 * R() * R() : (n ? 1.05 : 0.85) * (0.25 + 0.75 * bare(u)) * Math.pow(R(), 1.2)), q = (chip ? 2.4 : 1.2) + R() * R() * (n ? 5 : 4), p = Array.from({ length: 6 }, () => 0.7 + R() * 0.5), c = chip ? [66, 66, 72] : Q(ST), l = 0.78 + R() * 0.4;
          both(u, 9, rgb(c, l * 0.5), 0.75, (x) => blob(x, y + q * 0.45, q * 1.15, q * 0.85, 6, p)); both(u, 9, rgb(c, l), 1, (x) => blob(x, y, q * 1.15, q * 0.8, 6, p)); }
        // the grass: tufts up to the edge and over it (where the earth is bare only further out), blades every way, darker at the foot
        const tuft = (u, y, z, l, s) => { const c = Q(GR), a0 = R() * TAU; soft(u, y + 1, 13 * z, 9 * z, 0.72); both(u, 14, rgb(c, 0.5), 0.8, (x) => blob(x, y, 9 * z, 6 * z, 7, [1, 0.7, 1.1, 0.8]));
          for (let b = 0; b < 15; b++) { const a = a0 + b * 2.39996, L = (s + R() * l) * z, q = 0.72 + R() * 0.62, bx = Math.cos(a) * L, by = y + Math.sin(a) * L * 0.8 - L * 0.12; both(u, 26, rgb(c, q), 1, (x) => { x.lineWidth = 1.5 + 0.5 * z; x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(bx * 0.5, (y + by) / 2 - 2, bx, by); x.stroke(); }); } };
        for (let i = 0; i < (n ? 170 : 600); i++) { const u = at(0), g = 1 - bare(u), m0 = n ? 0.6 - 0.5 * g : 0.42 - 0.6 * g, m = m0 + (1.32 - m0) * Math.pow(R(), 1.15); tuft(u, Y(m), (0.75 + R() * 0.7) * (m < 0.1 ? 0.8 : 1), 15, 7); }
        for (let g = 0; g < (n ? 6 : 13); g++) { const u0 = at(0), l = 36 + R() * 100, d = 0.16 + R() * 0.34; for (let i = 0; i < l / 3.6; i++) { const e = R() + R() - 1; tuft(u0 + e * l, Y(0.1 - (0.1 + d) * (1 - e * e) * Math.sqrt(R())), 0.62 + R() * 0.45, 11, 6); } }   // (tongues of it creeping over the asphalt)
        for (let i = 0; i < 260; i++) { const y = Y(-0.34 + 1.15 * Math.pow(R(), 1.3)), a = R() * TAU, L = 3 + R() * 9; const u = R() * W; both(u, 14, 'rgb(52,48,38)', 0.5, (x) => { x.lineWidth = 2.6; x.beginPath(); x.moveTo(1.4, y + 1.8); x.lineTo(1.4 + Math.cos(a) * L, y + 1.8 + Math.sin(a) * L); x.stroke(); }); both(u, 12, rgb(Q([[142, 104, 62], [168, 134, 80], [104, 74, 50]]), 0.9 + R() * 0.3), 0.95, (x) => { x.lineWidth = 2; x.beginPath(); x.moveTo(0, y); x.lineTo(Math.cos(a) * L, y + Math.sin(a) * L); x.stroke(); }); }   // (leaves blown from the gums)
        for (const x of [C, A]) x.restore();
      }
      const c = C.getImageData(0, 0, W, H).data, a = A.getImageData(0, 0, W, H).data, D = new Uint8Array(W * H * 4);   // (as plain numbers: a canvas would lose the colour where the cover is nil, and the edges would turn dark)
      for (let y = 0, q = 0; y < H; y++) { const m = (y % h + 0.5) / h, f = Math.min(1, m / 0.05, (1 - m) / 0.12); for (let u = 0; u < W; u++, q += 4) { const l = c[q] * 0.3 + c[q + 1] * 0.59 + c[q + 2] * 0.11; for (let j = 0; j < 3; j++) D[q + j] = clamp(l + (c[q + j] - l) * 0.8, 0, 255); D[q + 3] = a[q] * f; } }
      ET = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); ET.wrapS = THREE.RepeatWrapping; ET.magFilter = THREE.LinearFilter; ET.minFilter = THREE.LinearMipmapLinearFilter; ET.generateMipmaps = true; aniso(ET); ET.needsUpdate = true;
    }
    out.ownTex.push(ET); return ET;
  }
  function edges(root, out, st) {
    const m = EM = new THREE.MeshLambertMaterial({ map: edgeTex(out), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), N = T.N - 1, RC = Math.max(8, Math.round(300 / T.ds)), w = T.w, off = [-EW, 0, 0.45, EO], ref = LOOK.grass, FL = T.tz[0] * T.nx[0] - T.tx[0] * T.nz[0] > 0; m.name = 'pmEdge';
    m.onBeforeCompile = (sh) => { if (WIN(out)) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = diffuse * mix( vec3( 0.74, 0.78, 0.83 ), vec3( dot( texelColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), 0.3 ); diffuseColor.a *= vColor.a;'); };   // (snow along the asphalt, not dry grass and earth)
    m.customProgramCacheKey = () => WIN(out) ? 'pmEdge-w' : 'pmEdge'; winter(m, out);
    const mouth = (i, side) => (T.stubs || []).some(S => (S.side > 0) === (side > 0) && Math.abs(i - S.i0) * T.ds < S.hw + 2.6);   // (a side road runs into the road there)
    const SWK = LOOK.walks ? LOOK.walks() : null, walk = (i, side) => !!SWK && !!(SWK[side > 0 ? 1 : 0][i] && SWK[side > 0 ? 1 : 0][i + 1]);   // (a sidewalk has a kerb there: js/world-portomoniz-obcestje.js)
    const even = (i) => Math.hypot(T.px[i + 1] - (T.px[i] + T.px[i + 2]) / 2, T.pz[i + 1] - (T.pz[i] + T.pz[i + 2]) / 2) < 0.06 && Math.abs(T.hy[i + 1] - (T.hy[i] + T.hy[i + 2]) / 2) < 0.012;   // (the middle sample can be left out)
    const run = (s, side, v) => clamp(0.82 + 0.28 * Math.sin(s * 0.113 + side * 2.3) + 0.22 * Math.sin(s * 0.293 + side * 1.1 + v) + 0.18 * Math.sin(s * 0.83 + side * 0.7 + v * 2), 0.3, 1), col = (i, side, sh, k, v) => { const a = (v ? sh : 1 - 0.85 * sh) * run(i * T.ds, side, v); if (k < 2) return [1, 1, 1, a]; const g = API.plGCol(T.px[i] + T.nx[i] * side * (w + off[k]), T.pz[i] + T.nz[i] * side * (w + off[k])), t = v ? 0.35 : 0.8; return [0, 1, 2].map(q => 1 + (clamp(g[q] / ref[q], 0.7, 1.3) - 1) * t).concat(a); };
    const pt = (i, side, k) => { const o = side * (w + off[k]), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return [x, k < 2 ? T.hy[i] + 0.041 : k === 2 ? T.hy[i] - 0.004 : Math.max(API.vergeTop(x, z), T.hy[i] - 0.4) + 0.02, z]; };
    for (let c0 = 0; c0 < N; c0 += RC) {
      const p = [], u = [], c = [], q = [], nr = [];
      for (const side of [-1, 1]) for (const v of [0, 1]) for (let i = c0, j = i, e1 = Math.min(c0 + RC, N); i < e1; i = j) {
        j = i + 1; if (mouth(i, side) || walk(i, side)) continue; if (LOD.tier === 0 && i + 2 <= e1 && even(i) && !mouth(j, side) && !walk(j, side)) j = i + 2;
        const si = LOOK.shoulderAt(i, side), sj = LOOK.shoulderAt(j, side); if (v && si + sj < 0.03) continue;
        for (let k = 0; k < 3; k++) {
          const a = pt(i, side, k), b = pt(i, side, k + 1), d = pt(j, side, k), e = pt(j, side, k + 1); if ((e[0] - b[0]) * T.tx[i] + (e[2] - b[2]) * T.tz[i] < 0.25 * T.ds * (j - i)) break;   // (a hairpin's inner side: the sections would cross)
          const o = p.length / 3, V = (n) => (v + (EW + off[n]) / (EW + EO)) / 2, ph = side > 0 ? 0 : 0.37, U = (n) => { const s = n * T.ds; return (s + 1.5 * Math.sin(s * 0.137 + side) + 0.8 * Math.sin(s * 0.31 + 2 * side + v)) / 8 + ph; };   // (stretched unevenly along the road: no rhythm of tiles)
         
          p.push(...a, ...b, ...d, ...e); u.push(U(i), V(k), U(i), V(k + 1), U(j), V(k), U(j), V(k + 1)); c.push(...col(i, side, si, k, v), ...col(i, side, si, k + 1, v), ...col(j, side, sj, k, v), ...col(j, side, sj, k + 1, v)); nr.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
          if ((side > 0) === FL) q.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); else q.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
        }
      }
      if (!q.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(q);
      const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.renderOrder = -1; o.name = 'pmEdge'; o.matrixAutoUpdate = false; root.add(o); st.edge = (st.edge || 0) + q.length;
    }
    return (i, side) => mouth(i, side) || walk(i, side);
  }

  LOOK.extra = function ({ scen, root, out, P, excluded, matV, tMat }) {
    out.fogAt = () => 1;   // (a clear summer afternoon: the haze starts further out; the world's own distance, the longer view cost too much)
    ROOT = root; OUT = out; MAS = out.ownTex[0]; ground(tMat, out);   // (the first own picture of the shared builder: its retaining walls')
    const matT = CARD = cardMat(out);
    const RL = rng(LOOK.seed + 71), G = (x, z) => caGround(x, z), seaY = -P.D.base, dens = Math.min(1, LOD.dens != null ? LOD.dens : 1), pd = dens * [0.8, 0.7, 0.58][LOD.tier], sFin = T.finishS;
    const st = { houses: 0, windows: 0, detailed: 0, frames: 0, doors: 0, balconies: 0, chimneys: 0, walls: 0, corrals: 0, eucalyptus: 0, laurels: 0, palms: 0, agapanthus: 0, views: 0, shrines: 0, rounds: 0, lights: 0, sea: 0, surf: 0, farSea: 0 };
    const white = [0.93, 0.92, 0.88], basalt = [0.3, 0.29, 0.28], stoneP = [0.62, 0.6, 0.56];
    // (a side road of the map's, drawn for the look (Realizem E, excluded(x, z) true but excluded(x, z, 1) not): a wall, plot or clump on it is
    // left out after its random numbers are drawn, a wall or plot drawn into a builder thrown away, so the sequence after it stays as it was)
    const off = new GB();
    const lcAt = (x, z) => { const L = P.L, i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? 0 : LC0[j * L.nx + i]; };
    const tp = new IChunks(palmGeo(), matV, 160);
    for (const [what, x, z, hd, sd, i] of marks) {
      const g = scen.get(x, z), y = G(x, z), c = Math.cos(hd), s = Math.sin(hd), nx = -s * sd, nz = c * sd;   // (nx, nz: the way from the road out to it)
      if (what === 'view') {   // a viewpoint: a paved terrace beside the road, a low whitewashed parapet with a basalt coping on its outer edge, two benches
        const yy = T.hy[i] - 0.25, yt = yy + 0.08;   // (yt: the top of the paving)
        // the paving (the user's decision of 21. 12. 2026: paved, as described, not grass): stone slabs from just past the road's barrier to the
        // parapet, down into the ground where it falls away; for the look only, out of the cars' reach
        for (let k = -3; k <= 3; k++) for (let q = 0; q < 2; q++) { const u = k * 1.6, v = q ? 2.4 : -1.6, px = x + c * u + nx * v, pz = z + s * u + nz * v, t = 0.97 + ((k + q) & 1) * 0.06;
          const lo = Math.min(yy, G(px + nx * 2, pz + nz * 2), G(px - nx * 2, pz - nz * 2), G(px, pz)) - 0.35;
          box(g, px, lo, pz, 1.6, yt - lo, 4, hd, stoneP, [0.5 * t, 0.485 * t, 0.455 * t]); }
        for (let k = -3; k <= 3; k++) { const u = k * 1.6, px = x + c * u + nx * 4.4, pz = z + s * u + nz * 4.4;
          box(g, px, Math.min(yy, G(px, pz)) - 0.6, pz, 1.7, yy - Math.min(yy, G(px, pz)) + 1.5, 0.4, hd, white, basalt); }
        for (const u of [-2.6, 2.6]) { const bx = x + c * u + nx * 2.6, bz = z + s * u + nz * 2.6;
          box(g, bx, yt, bz, 1.7, 0.45, 0.45, hd, [0.5, 0.36, 0.22]); box(g, bx + nx * 0.22, yt + 0.45, bz + nz * 0.22, 1.7, 0.45, 0.07, hd, [0.5, 0.36, 0.22]); }
        st.views++;
      } else if (what === 'shrine') {   // a wayside shrine: a small whitewashed pillar with a niche under a little tiled roof
        box(g, x, y - 0.3, z, 0.8, 1.9, 0.6, hd, white);
        box(g, x - nx * 0.28, y + 0.95, z - nz * 0.28, 0.42, 0.5, 0.06, hd, [0.14, 0.16, 0.22]);
        gable(g, x, y + 1.6, z, 1.0, 0.8, 0.3, hd, LOOK.roofs[0], white);
        st.shrines++;
      } else if (what === 'round') {   // the roundabout at the line: a round island with a basalt kerb, a fountain's basin and on a plinth a bronze figure (a shape only)
        cyl(g, x, y - 0.3, z, 4.4, 0.55, 20, [0.86, 0.86, 0.84], [0.32, 0.46, 0.2]);
        cyl(g, x, y + 0.2, z, 2.7, 0.55, 16, stoneP, [0.2, 0.42, 0.5], 2.7);
        cyl(g, x, y + 0.2, z, 0.6, 1.5, 8, stoneP, stoneP);
        cyl(g, x, y + 1.7, z, 0.26, 1.1, 7, [0.33, 0.27, 0.18], [0.33, 0.27, 0.18], 0.2);
        ico(g, x, y + 2.95, z, 0.2, 1.1, [0.33, 0.27, 0.18], RL, 0.05);
        st.rounds++;
      } else if (what === 'light') {   // the lighthouse on the islet: a white tower, a gallery, the lantern under a red cap
        const yb = Math.max(y, seaY + 4);
        cyl(g, x, yb - 1, z, 2.0, 10.5, 10, [0.94, 0.94, 0.92], null, 1.6);
        cyl(g, x, yb + 9.5, z, 2.0, 0.35, 10, [0.3, 0.3, 0.32], [0.3, 0.3, 0.32]);
        cyl(g, x, yb + 9.85, z, 1.1, 1.4, 10, [0.62, 0.7, 0.66], null, 1.1);
        cyl(g, x, yb + 11.25, z, 1.3, 0.9, 10, [0.72, 0.12, 0.1], [0.72, 0.12, 0.1], 0.15);
        st.lights++;
      } else if (what === 'palm') { const r = RL(); tp.add(x, y - 0.1, z, r * TAU, 7 + r * 3, 9 + r * 5, [0.92 + r * 0.16, 0.95, 0.9]); st.palms++; continue; }
      out.marks[what] = (out.marks[what] || 0) + 1;
    }
    out.marks.palm = st.palms;
    tp.addTo(root, true);

    const kit = new Chunks(160, true), tread = new Chunks(160, true), kMat = API.ouCutMat(new THREE.MeshLambertMaterial({ map: kitTex(out), vertexColors: true }), out.dyn.ouCut);
    // the houses (OpenStreetMap's footprints): white walls down to the ground (on a slope the downhill wall is taller), tiled roofs with four slopes (the big blocks of
    // the town: a flat roof), the shutters on the long sides of those near the road
    {
      const RB = rng(LOOK.seed + 21), WALL = [[0.94, 0.93, 0.89], [0.96, 0.94, 0.87], [0.91, 0.91, 0.89], [0.95, 0.91, 0.82], [0.93, 0.86, 0.72], [0.9, 0.92, 0.9]];
      const shut = [[0.14, 0.3, 0.2], [0.16, 0.22, 0.3], [0.42, 0.24, 0.14], [0.13, 0.15, 0.17]];
      // the houses nearest the road (~70 m) in detail, on their own random numbers. The map gives only the footprint (few have a height): the stone frames,
      // the glass between the opened shutters, the door on the road's side, the balcony, the cornice and the chimney are the island's usual ones
      const RD = rng(LOOK.seed + 101), frame = [0.62, 0.6, 0.56], glass = [0.2, 0.25, 0.29], rail = [0.84, 0.84, 0.81];
      function detail(b, g, c, s, hi, H, fl, flat, rh) {
        const P = (u, v, y) => [b.x + c * u - s * v, y, b.z + s * u + c * v], IN = [b.x, hi + H / 2, b.z], y0 = hi + 0.45, n = Math.max(1, Math.min(3, Math.floor(b.L / 3.4)));
        // a sheet on a wall: ax 0 the long sides, 1 the gables; sd its side; t along it, off out of it
        const pt = (ax, sd, t, y, off) => ax ? P(sd * (b.L / 2 + off), t, y) : P(t, sd * (b.W / 2 + off), y), sheet = (ax, sd, t, y, w, h, off, col) => g.quadO(pt(ax, sd, t - w / 2, y, off), pt(ax, sd, t + w / 2, y, off), pt(ax, sd, t + w / 2, y + h, off), pt(ax, sd, t - w / 2, y + h, off), col, IN);
        const nd = vrNear(b.x, b.z), rx = nd.i < 0 ? 1 : T.px[nd.i] - b.x, rz = nd.i < 0 ? 0 : T.pz[nd.i] - b.z, ru = c * rx + s * rz, rv = -s * rx + c * rz, front = rv >= 0 ? 1 : -1;
        const sc = shut[Math.floor(RD() * shut.length)], bal = fl >= 2 && b.L > 5 && RD() < 0.5, dc = [[0.32, 0.2, 0.12], [0.16, 0.28, 0.2], [0.45, 0.42, 0.38]][Math.floor(RD() * 3)];
        // the door: on the long side by the road if the ground there is no more than 1.2 m under the floor, else on the other one, else on a gable
        const dt = n === 1 ? b.L * 0.32 : n === 2 ? 0 : b.L / 6; let door = null;
        for (const [ax, sd, t] of [[0, front, dt], [1, ru >= 0 ? 1 : -1, 0], [0, -front, dt], [1, ru >= 0 ? -1 : 1, 0]]) { const q = pt(ax, sd, t, 0, 0.8), drop = y0 - G(q[0], q[2]); if (drop < 1.3) { door = [ax, sd, t, drop]; break; } }
        for (let f = 0; f < Math.min(fl, 4); f++) { const y = hi + 1.0 + f * 3.0;
          for (const sd of [-1, 1]) {
            // (the long sides: the dark opening stands already: over it the glass, round it the frame, beside it the shutters)
            for (let q = 0; q < n; q++) { const t = (q - (n - 1) / 2) * b.L / n;
              if (f > 2) continue;
              sheet(0, sd, t, y - 0.12, 1.2, 1.5, 0.05, frame); sheet(0, sd, t, y + 0.05, 0.86, 1.15, 0.085, glass); sheet(0, sd, t, y + 0.6, 0.86, 0.05, 0.1, rail); st.frames++;
              for (const e of [-1, 1]) sheet(0, sd, t + e * 0.82, y - 0.02, 0.42, 1.3, 0.07, sc); }
            // (the gables)
            const m = b.W > 7.5 ? 2 : 1; for (let q = 0; q < m; q++) { const t = (q - (m - 1) / 2) * b.W / m; if (door && door[0] === 1 && door[1] === sd && f === 0 && m === 1) continue;
              sheet(1, sd, t, y - 0.12, 1.1, 1.5, 0.03, frame); sheet(1, sd, t, y, 0.86, 1.25, 0.05, glass); st.frames++; } } }
        if (door) { const [ax, sd, t, drop] = door; sheet(ax, sd, t, y0, 1.2, 2.3, 0.06, frame); sheet(ax, sd, t, y0, 0.95, 2.12, 0.09, dc);
          const q = pt(ax, sd, t, 0, 0.55); box(g, q[0], y0 - Math.max(0.3, drop) - 0.3, q[2], ax ? 1.1 : 1.5, Math.max(0.3, drop) + 0.28, ax ? 1.5 : 1.1, b.ang, [0.5, 0.49, 0.47], [0.6, 0.59, 0.56]); st.doors++; }
        // the balcony on the first floor towards the road: a slab, a rail of thin bars, a tall window behind it. None over the road's own room
        if (bal) { const w = Math.min(b.L * 0.55, 4.4), q = pt(0, front, 0, 0, 0.55), y = hi + 3.35; if (vrDist(q[0], q[2]) > 9.5) {
          box(g, q[0], y, q[2], w, 0.16, 1.1, b.ang, [0.88, 0.87, 0.84], [0.7, 0.69, 0.66]);
          const e = pt(0, front, 0, 0, 1.06); box(g, e[0], y + 0.98, e[2], w, 0.06, 0.06, b.ang, sc);
          for (const z of [-1, 1]) { const r = pt(0, front, z * (w / 2 - 0.03), 0, 0.55); box(g, r[0], y + 0.98, r[2], 0.06, 0.06, 1.05, b.ang, sc); }
          for (let t = -w / 2 + 0.05; t <= w / 2; t += (w - 0.1) / 8) sheet(0, front, t, y + 0.16, 0.05, 0.84, 1.06, sc);
          st.balconies++; } }
        if (!flat) { box(g, b.x, hi + H - 0.2, b.z, b.L + 0.36, 0.2, b.W + 0.36, b.ang, rail, null);   // (the cornice under the eaves)
          if (RD() < 0.55) { const u = b.L * (RD() < 0.5 ? -0.28 : 0.28), q = P(u, 0, 0); box(g, q[0], hi + H + rh * 0.3, q[2], 0.6, rh * 0.7 + 0.6, 0.6, b.ang, [0.9, 0.89, 0.85], [0.45, 0.3, 0.24]); st.chimneys++; } }
        st.detailed++;
      }
      for (const b of HOUSES) {
        const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), d = vrDist(b.x, b.z); let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const yq = G(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, yq); hi = Math.max(hi, yq); }
        if (lo < seaY + 0.6) continue;   // (none in the water)
        const area = b.L * b.W, fl = b.h > 0 ? clamp(Math.round(b.h / 3), 1, 5) : area > 160 ? 2 + (RB() < 0.4 ? 1 : 0) : area > 55 && RB() < 0.45 ? 2 : 1, H = fl * 3.0;
        const wc = vary(WALL[Math.floor(RB() * WALL.length)], RB, 0.03), flat = b.L > 22 || area > 320, rh = Math.min(b.L, b.W, 11) * (area > 34 ? 0.27 : 0.3);
        const F0 = Math.max(lo, hi - 0.6);   // (the floor: the house is cut into the slope by up to 0.6 m, its windows stay 0.4 m clear of the ground on the uphill side)
        box(g, b.x, lo - 0.6, b.z, b.L, F0 - lo + 0.6 + H, b.W, b.ang, wc, null, true);   // (the wall down to the ground on the downhill side too: no dark plinth under the house, the user's decision of 24. 11.)
        if (flat) box(g, b.x, F0 + H, b.z, b.L + 0.3, 0.35, b.W + 0.3, b.ang, [0.82, 0.81, 0.78], [0.62, 0.6, 0.57], true);
        else {   // (near the road the tiles from the track's sheet; the plain roof just under them only throws the shadow)
          const rc = vary(LOOK.roofs[Math.floor(RB() * LOOK.roofs.length)], RB, 0.06), ends = area > 34, near = d < 100;
          if (near) roof(kit.get(b.x, b.z), b.x, F0 + H, b.z, b.L + 0.8, b.W + 0.8, rh, b.ang, rc, null, ends, true);
          roof(g, b.x, F0 + H - (near ? 0.08 : 0), b.z, b.L + 0.7, b.W + 0.7, rh, b.ang, [rc[0] * 0.74, rc[1] * 0.74, rc[2] * 0.74], wc, ends, false);
        }
        if (d < 110) { const n = Math.max(1, Math.min(3, Math.floor(b.L / 3.4))), sc = shut[Math.floor(RB() * shut.length)];
          for (let f = 0; f < Math.min(fl, 3); f++) for (const sd of [-1, 1]) for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * b.L / n, v = sd * (b.W / 2 + 0.03), wx = b.x + c * u - s * v, wz = b.z + s * u + c * v;
            if (!f && F0 + 1.0 < G(wx, wz) + 0.3) continue;   // (none with its sill in the ground: where the hillside rises over the footprint's corners)
            box(g, wx, F0 + 1.0 + f * 3.0, wz, 0.95, 1.25, 0.07, b.ang, sc, null, true); st.windows++; }
          st.windows += API.plLower(g, b, F0, lo, { SH: 3.0, sill: 1.0, w: 0.95, h: 1.25, col: sc, us: (len) => { const m = Math.max(1, Math.min(3, Math.floor(len / 3.4))), r = []; for (let q = 0; q < m; q++) r.push((q - (m - 1) / 2) * len / m); return r; } }); }   // (the storeys under the floor on the downhill side, js/world-prelaz.js plLower: their shutters, on all four sides wherever clear of the ground; the user's decision of 4. 12.)
        if (d < 70) detail(b, g, c, s, F0, H, fl, flat, rh);
        st.houses++;
      }
    }

    // the slopes' terraces with their walls and vines (terraces above), in the track's own picture sheet; the treads in the ground's own material
    terraces({ P, kit, tread, seaY, sFin, lcAt, excluded, st });
    EDGE.length = 0; ledges({ tread, seaY, sFin, lcAt, excluded, st });

    // (small chunks where there are draw calls to spare: fewer plants beside and behind the picture are worked out, and the near shapes, LV, end where they should)
    const CH = 80;
    // the trees (instanced per chunk): eucalyptus and laurel where the data has the woods, a few laurels and fruit trees among the fields
    // and the houses; none on the rock, the steepest slopes, by the road or in the landmarks' room
    {
      const te = new IChunks(eucGeo(), matT, CH), tl = new IChunks(laurelGeo(), matT, CH), RT = rng(LOOK.seed + 61), SP = 6.5 / Math.sqrt(LOD.tier > 1 ? 0.86 : dens), G0 = P.G, Lt = API.VRC * API.VRT, maxT = Math.round(9000 * dens);
      grid: for (let tj = 0; tj < G0.ntz; tj++) for (let ti = 0; ti < G0.ntx; ti++) {
        if (!G0.on[tj * G0.ntx + ti]) continue;
        const xa = G0.x0 + ti * Lt, za = G0.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(230)) continue;
          const c = lcAt(x, z), p = c === 1 ? 0.6 : c === 3 ? 0.07 : c === 0 || c === 2 ? 0.035 : 0;
          if (r1 > p) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 3.2) continue;
          if (excluded(x, z) || caSlope(x, z) > 1.0) continue;
          const y = G(x, z); if (y < seaY + 2) continue;
          if (c === 1 && r2 < 0.55) { const h = 16 + r3 * 12; te.add(x, y - 0.2, z, r1 * 40, h * (0.42 + r2 * 0.2), h, [0.9 + r3 * 0.2, 0.94 + r2 * 0.12, 0.92 + r1 * 0.1]); st.eucalyptus++; }
          else { const h = c === 1 ? 9 + r3 * 7 : 5 + r3 * 4; tl.add(x, y - 0.2, z, r1 * 40, h * (0.8 + r2 * 0.25), h, [0.88 + r3 * 0.24, 0.92 + r2 * 0.16, 0.88 + r1 * 0.14]); st.laurels++; }
          if (st.eucalyptus + st.laurels >= maxT) break grid;
        }
      }
      const RM = rng(LOOK.seed + 67);   // (the mapped trees, on their own numbers: the woods stay as they were)
      for (const [x, z] of mapped) { const r1 = RM(), r2 = RM(), h = 5.5 + RM() * 2.5, y = G(x, z); if (y < seaY + 1) continue;
        tl.add(x, y - 0.2, z, r1 * 40, h * (0.85 + r2 * 0.2), h, [0.9 + r1 * 0.2, 0.94 + r2 * 0.12, 0.9 + r1 * 0.1]); st.mapTrees = (st.mapTrees || 0) + 1; }
      te.addTo(root, true, true); tl.addTo(root, true, true);   // (their shadows from the far set, LV)
    }

    // the low forest (WOODS) where the land cover has scrub or grass under the map's wood: laurels and tree heaths of 3-5 m, crown to crown by the
    // road, sparser and broader farther out; on their own numbers. The viewpoint in it keeps its view
    {
      const tw = new IChunks(lowGeo(0), matT, CH), th = new IChunks(lowGeo(1), matT, CH), tf = new IChunks(lowGeo(2), matT, CH), RN = LOD.radius(42), RW = rng(LOOK.seed + 91), SP = 2.75 / Math.sqrt(pd * (LOD.tier > 0 ? 0.74 : 1)), R0 = LOD.radius(60), R1 = LOD.radius(LOD.tier > 0 ? 112 : 170);
      const views = marks.filter(m => m[0] === 'view'), put = (x, z, hd, r3, rot, w, h, col) => (hd > RN ? tf : r3 < 0.3 ? th : tw).add(x, G(x, z) - 0.25, z, rot, w, h, col);   // (near the road the faya and the laurel or the heath, farther out plain ones)
      for (const W of WOODS) for (let zz = W.b[1][0]; zz < W.b[1][1]; zz += SP) for (let xx = W.b[0][0]; xx < W.b[0][1]; xx += SP) {
        const x = xx + (RW() - 0.5) * SP * 0.8, z = zz + (RW() - 0.5) * SP * 0.8, r1 = RW(), r2 = RW(), r3 = RW(), hd = vrDist(x, z);
        if (hd > R1 || r1 > 0.92) continue;
        const far = hd > R0; if (far && r1 > 0.42) continue;
        const c = lcAt(x, z), sl = caSlope(x, z); if (!(c === 0 || c === 2 || (c === 1 && sl > 1)) || !inside(W, x, z)) continue;   // (the steep banks in the forest too, where the big trees do not stand)
        const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.4) continue;
        if (excluded(x, z) || sl > 2.4 || views.some(m => Math.hypot(m[1] - x, m[2] - z) < 13)) continue;
        const low = sl > 1.3 ? 0.62 : 1, h = (3 + r3 * 2) * low, w = (far ? 5.2 : 4.3) * (0.85 + r2 * 0.35) * low, k = 0.86 + r2 * 0.26, heath = r3 < 0.3 ? 1.06 : 1;   // (the heath: a little browner)
        put(x, z, hd, r3, r1 * 40, w, h, [k * heath, k * 1.02, k * (0.9 + r3 * 0.2)]); st.lowTrees = (st.lowTrees || 0) + 1;
      }
      // the steep banks of the land cover's other forest by the road: the big trees leave slopes over 45 degrees free, so low trees and bushes
      // hold them, on their own numbers
      const RB = rng(LOOK.seed + 97), SB = 3.7 / Math.sqrt(pd), RF = LOD.radius(75), B = [1e9, -1e9, 1e9, -1e9];
      for (let i = 0; i < T.px.length; i += 8) { B[0] = Math.min(B[0], T.px[i]); B[1] = Math.max(B[1], T.px[i]); B[2] = Math.min(B[2], T.pz[i]); B[3] = Math.max(B[3], T.pz[i]); }
      for (let zz = B[2] - RF; zz < B[3] + RF; zz += SB) for (let xx = B[0] - RF; xx < B[1] + RF; xx += SB) {
        const x = xx + (RB() - 0.5) * SB * 0.8, z = zz + (RB() - 0.5) * SB * 0.8, r1 = RB(), r2 = RB(), r3 = RB();
        if (r1 > 0.8 || lcAt(x, z) !== 1 || inWood(x, z)) continue;
        const sl = caSlope(x, z), hd = sl > 1 && sl < 2.4 ? vrDist(x, z) : 1e9; if (hd > RF || (hd > RF * 0.5 && r1 > 0.45)) continue;
        const nn = vrNear(x, z); if ((nn.i >= 0 && nn.dd < 2.4) || excluded(x, z) || views.some(m => Math.hypot(m[1] - x, m[2] - z) < 13)) continue;
        const low = sl > 1.3 ? 0.62 : 1, k = 0.86 + r2 * 0.26;
        put(x, z, hd, r3, r1 * 40, 4.1 * (0.85 + r2 * 0.35) * low, (3 + r3 * 2) * low, [k * (r3 < 0.3 ? 1.06 : 1), k * 1.02, k * (0.9 + r3 * 0.2)]); st.bankTrees = (st.bankTrees || 0) + 1;
      }
      tw.addTo(root, true, true); th.addTo(root, LOD.tier > 0, true); tf.addTo(root, false);
    }

    // the small plants: on the verge clumps of low grass (nothing over 35 cm inside the barriers), beyond the barrier grass, ferns and bushes in
    // patches, denser by the road, ferns on the steep faces, on the rock ledges what hangs over the edge. On their own numbers
    {
      const shut = edges(root, out, st);   // (a side road's mouth, a sidewalk)
      const K = [0, 1, 2, 3].map(k => new IChunks(tuftGeo(k), matT, 80)), RG = rng(LOOK.seed + 113), RF = rng(LOOK.seed + 127), RV = rng(LOOK.seed + 131), views = marks.filter(m => m[0] === 'view'), DS = 0.26 / pd, tone = (r) => { const k = 0.84 + r * 0.32; return [k * (0.94 + r * 0.16), k, k * 0.96]; };
      const hue = (x, z, r) => { const g = API.plGCol(x, z), k = 0.82 + r * 0.36; return [1.1, 0.98, 0.9].map((v, q) => k * v * (1 + (clamp(g[q] / LOOK.grass[q], 0.7, 1.35) - 1) * 0.6)); };   // (the grass takes the ground's own shade)
      const verge = (i, side, s) => {   // a clump of low tufts between the asphalt and the barrier, denser by the asphalt and where the grass is lush, thin on bare ground
        const a = RV(), b = RV(), c = RV(), n = 1 + Math.floor(RV() * 3), o0 = lerp(T.w + 0.5, (side > 0 ? T.br[i] : T.bl[i]) - 0.3, a * Math.sqrt(a)), bare = LOOK.shoulderAt(i, side);
        for (let q = 0; q < n; q++) {
          const u = RV(), v = RV(), w = RV(), o = o0 + (q ? (u - 0.5) * 0.9 : 0), t = (b - 0.5) * 2 + (q ? (v - 0.5) * 1.1 : 0), x = T.px[i] + T.nx[i] * side * o + T.tx[i] * t, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * t, m = vrNear(x, z), lat = Math.abs(m.lat);
          if (m.i < 0 || Math.abs(m.i - i) * T.ds > 14 || lat < T.w + 0.45 || lat > (m.lat > 0 ? T.br[m.i] : T.bl[m.i]) - 0.2 || shut(i, side) || shut(m.i, side) || excluded(x, z)) continue;
          if (patchAt(x, z, 7, 91) * 0.6 + patchAt(x, z, 2.6, 17) * 0.4 < 0.35 + 0.22 * bare + (s > 3500 ? 0.12 : 0)) continue;
          K[0].add(x, API.vergeTop(x, z), z, w * TAU, 0.95 + u * 0.5, 0.36 + 0.13 * v * c, hue(x, z, w), true); st.low = (st.low || 0) + 1;
        }
      };
      for (let s = Math.max(4, T.startS - 110); s < Math.min(T.len - 5, sFin + 190); s += DS) {
        const i = T.idx(s);
        for (const side of [-1, 1]) {
          if (LOD.tier > 0 && RF() < 0.4) {   // further up the open slopes ferns and low scrub in clear patches (a pasture let go; which plants grow there is assumed)
            const f1 = RF(), f2 = RF(), f3 = RF(), f4 = RF(), o = (side > 0 ? T.br[i] : T.bl[i]) + 13 + 30 * f1, t = (f2 - 0.5) * 3, x = T.px[i] + T.nx[i] * side * o + T.tx[i] * t, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * t, n = vrNear(x, z);
            if (!(n.i >= 0 && n.dd < 9) && patchAt(x, z, 17, 53) * 0.62 + patchAt(x, z, 4.5, 29) * 0.38 > 0.6 && !excluded(x, z) && !inWood(x, z) && !views.some(m => Math.hypot(m[1] - x, m[2] - z) < 16)) {
              const sl = caSlope(x, z); if (sl < 1.6) { const k = f4 < 0.42 ? 1 : f4 < 0.8 ? 3 : 0, b = 1.05 + f3 * 0.8; K[k].add(x, G(x, z) - 0.06 - Math.min(0.2, sl * 0.12), z, f2 * TAU, b, b * (0.8 + f3 * 0.3), k ? tone(f4) : hue(x, z, f3), true); st.far = (st.far || 0) + 1; }
            }
          }
          const r0 = RG(), r1 = RG(), r2 = RG(), r3 = RG(), r4 = RG(), o = (side > 0 ? T.br[i] : T.bl[i]) + 0.4 + 15 * Math.pow(r1, 1.6), t = (r2 - 0.5) * 2;
          if (r0 < 0.3) { if (LOD.tier > 0) verge(i, side, s); continue; }   // (the low details have no vertices left for the verge's clumps)
          const x = T.px[i] + T.nx[i] * side * o + T.tx[i] * t, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * t, n = vrNear(x, z);
          if (n.i < 0 || Math.abs(n.i - i) * T.ds > 14 || n.dd < 0.35) continue;
          const p = patchAt(x, z, 7, 91) * 0.6 + patchAt(x, z, 2.6, 17) * 0.4, y = API.vergeTop && n.dd < 8 ? API.vergeTop(x, z) : G(x, z), rot = r3 * TAU;
          if (excluded(x, z) || views.some(m => Math.hypot(m[1] - x, m[2] - z) < 9)) continue;
          const sl = caSlope(x, z), wood = inWood(x, z) || lcAt(x, z) === 1; if (sl > 2.6 || p < (wood || sl > 0.8 ? 0.3 : 0.5)) continue;
          const kind = sl > 0.9 ? (r4 < 0.62 ? 3 : r4 < 0.8 ? 1 : 0) : wood ? (r4 < 0.3 ? 1 : r4 < 0.62 ? 3 : 0) : r4 < 0.16 ? 1 : r4 < 0.28 ? 3 : 0, big = kind === 1 ? 0.7 + r2 * 0.7 : 0.85 + r2 * 0.6;
          K[kind].add(x, y - (kind === 1 ? 0.1 : 0) - Math.min(0.15, sl * 0.08), z, rot, big, big * (0.85 + r3 * 0.3), kind ? tone(r4) : hue(x, z, r3), true); st.tufts = (st.tufts || 0) + 1;
        }
      }
      for (const [x, y, z, rot, h, r] of EDGE) { if (excluded(x, z)) continue; const k = clamp(h * 0.75, 0.55, 1.25) * (0.85 + r * 0.3); K[2].add(x, y, z, rot, 0.85 + r * 0.4, k, tone(r), true); st.tufts = (st.tufts || 0) + 1; }
      for (const t of K) { LV.set(t.base.index, { n: t.base.index.count, f: 0, d: 50 }); t.addTo(root, false); }   // (none beyond 50 m of a chunk: a few pixels there)
    }

    // the agapanthus along the verges (Madeira's roadside flower): clumps on both sides beyond the barrier, now and then a run of them
    {
      const ta = new IChunks(agaGeo(), matV, 80), RA = rng(LOOK.seed + 81), sp = 3.4 / Math.sqrt(dens);
      for (let s = Math.max(6, T.startS - 100); s < Math.min(T.len - 6, sFin + 180); s += sp) {
        const i = T.idx(s);
        for (const side of [-1, 1]) {
          if (RA() > 0.5 + 0.4 * Math.sin(s * 0.013 + side)) continue;
          const o = (side > 0 ? T.br[i] : T.bl[i]) + 0.9 + RA() * 2.2, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          const n = vrNear(x, z); if (n.i >= 0 && Math.abs(n.i - i) * T.ds > 12) continue;
          if (excluded(x, z, 1) || caSlope(x, z) > 1.1) continue;
          const r = RA(), w = r < 0.18 ? [1.5, 1.5, 1.3] : [0.92 + r * 0.16, 0.95, 0.95 + r * 0.1];   // (one in six white)
          if (excluded(x, z)) continue;
          ta.add(x, G(x, z) - 0.05, z, r * TAU, 0.9 + r * 0.5, 0.8 + r * 0.4, w); st.agapanthus++;
        }
      }
      ta.addTo(root, false);
    }

    // the sea: one sheet of water at the sea's level (0 m) wherever the ground is under it, out to ~1.1 km from the road (8 m cells along the
    // shore near the road, 24 m farther out, 72 m out to sea): the turquoise over the lava near the shore, the Atlantic's deep blue farther out;
    // the surf: a white band along the water line within ~450 m of the road (as Chapman's Peak's), in the water's own moving picture
    {
      const D = P.D, F = T.def.farDem, fb = atob(F.b64), fH = new Float32Array(F.nx * F.nz);
      for (let k = 0; k < fH.length; k++) fH[k] = F.lo + (fb.charCodeAt(2 * k) * 256 + fb.charCodeAt(2 * k + 1)) / 2;
      const bil = (a, nx, nz, x0, z0, cs, x, z) => { const gx = clamp((x - x0) / cs, 0, nx - 1.001), gz = clamp((z - z0) / cs, 0, nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
        return (a[j * nx + i] * (1 - u) + a[j * nx + i + 1] * u) * (1 - v) + (a[(j + 1) * nx + i] * (1 - u) + a[(j + 1) * nx + i + 1] * u) * v; };
      const inD = (x, z) => x > D.x0 && z > D.z0 && x < D.x0 + (D.nx - 1) * D.cell && z < D.z0 + (D.nz - 1) * D.cell;
      const ground = (x, z) => vrDist(x, z) < 500 ? G(x, z) : inD(x, z) ? bil(P.dem, D.nx, D.nz, D.x0, D.z0, D.cell, x, z) : bil(fH, F.nx, F.nz, F.x0, F.z0, F.cell, x, z) - D.base - 3;
      const wet = (x, z) => ground(x, z) < seaY + 0.25;
      const deep = [0.05, 0.2, 0.34], shal = [0.13, 0.36, 0.42], sky = [0.46, 0.6, 0.72], cc = new Map();
      const wc = (x, z) => { const key = Math.round(x) + ',' + Math.round(z); let c = cc.get(key); if (c) return c;
        const dp = seaY - ground(x, z), ks = 0.25 * sstep(0.55, 0.85, P.n2(x * 0.6, z * 0.6)); c = [0, 1, 2].map(k => lerp(lerp(shal[k], deep[k], sstep(1.5, 8.5, dp)), sky[k], ks)); cc.set(key, c); return c; };
      const uv = (x, z) => [x / 14, -z / 14];
      const sea = new Chunks(900, true), wMat = new THREE.MeshPhongMaterial({ map: tex0(out), vertexColors: true, shininess: 70, specular: 0x2a3a44 });
      const quad = (x0, z0, cs) => { const A = [x0, seaY, z0], B = [x0 + cs, seaY, z0], C = [x0 + cs, seaY, z0 + cs], E = [x0, seaY, z0 + cs];
        sea.get(x0, z0).quadUp(A, B, C, E, [wc(A[0], A[2]), wc(B[0], B[2]), wc(C[0], C[2]), wc(E[0], E[2])], [uv(x0, z0), uv(x0 + cs, z0), uv(x0 + cs, z0 + cs), uv(x0, z0 + cs)]); st.sea++; };
      const X0 = Math.floor((P.bx0 - 1100) / 72) * 72, X1 = P.bx1 + 1100, Z0 = Math.floor((P.bz0 - 1100) / 72) * 72, Z1 = P.bz1 + 400;
      for (let z0 = Z0; z0 < Z1; z0 += 72) for (let x0 = X0; x0 < X1; x0 += 72) {
        const d = vrDist(x0 + 36, z0 + 36); if (d > 1150) continue;
        let n = 0; for (const [a, b] of [[0, 0], [72, 0], [0, 72], [72, 72], [36, 36]]) if (wet(x0 + a, z0 + b)) n++;
        if (n === 5 && d > 560) { quad(x0, z0, 72); continue; }
        for (let zb = z0; zb < z0 + 72; zb += 24) for (let xb = x0; xb < x0 + 72; xb += 24) {
          let m = 0; for (const [a, b] of [[0, 0], [24, 0], [0, 24], [24, 24], [12, 12]]) if (wet(xb + a, zb + b)) m++;
          if (!m) continue;
          if (m === 5 || vrDist(xb + 12, zb + 12) > 450) { quad(xb, zb, 24); continue; }
          for (let zc = zb; zc < zb + 24; zc += 8) for (let xc = xb; xc < xb + 24; xc += 8) if (wet(xc, zc) || wet(xc + 8, zc) || wet(xc, zc + 8) || wet(xc + 8, zc + 8) || wet(xc + 4, zc + 4)) quad(xc, zc, 8);
        }
      }
      sea.addTo(root, wMat, false, true); out.sea = seaY;
      const fc = new Chunks(900, true), fm = new THREE.MeshBasicMaterial({ map: tex0(out), vertexColors: true, transparent: true, depthWrite: false }), cs = 4, Fw = (al) => [0.97, 0.99, 1, al];
      const wet2 = (a, b) => G(a, b) < seaY + 0.15;
      for (let z0 = Math.floor((P.bz0 - 460) / cs) * cs; z0 < P.bz1 + 200; z0 += cs) for (let x0 = Math.floor((P.bx0 - 460) / cs) * cs; x0 < P.bx1 + 460; x0 += cs) {
        if (vrDist(x0, z0) > 450) { x0 += 28; continue; }
        const n = (wet2(x0, z0) ? 1 : 0) + (wet2(x0 + cs, z0) ? 1 : 0) + (wet2(x0, z0 + cs) ? 1 : 0) + (wet2(x0 + cs, z0 + cs) ? 1 : 0);
        let al = n > 0 && n < 4 ? 0.85 : 0;
        if (!al && n === 4) { const m = (wet2(x0 - cs, z0) ? 1 : 0) + (wet2(x0 + 2 * cs, z0) ? 1 : 0) + (wet2(x0, z0 - cs) ? 1 : 0) + (wet2(x0, z0 + 2 * cs) ? 1 : 0); if (m < 4) al = 0.4; }
        if (!al) continue;
        const y = seaY + 0.06, q = 0.6 * rpHash(Math.round(x0), Math.round(z0)), A = [x0, y, z0], B = [x0 + cs, y, z0], C = [x0 + cs, y, z0 + cs], E = [x0, y, z0 + cs], c = Fw(al * (0.7 + q));
        const gq = fc.get(x0, z0); gq.A = true; gq.quadUp(A, B, C, E, [c, c, c, c], [uv(x0 * 3, z0 * 3), uv((x0 + cs) * 3, z0 * 3), uv((x0 + cs) * 3, (z0 + cs) * 3), uv(x0 * 3, (z0 + cs) * 3)]); st.surf++;
      }
      fc.addTo(root, fm, false, false);
    }

    // the far view's water (the Atlantic from the shore out to the edge of its grid, irFar) in the ocean's own blue instead of the grey-green of
    // the cirques' tarns the shared far view paints every wet node, once, at the first update (irFar is built after this)
    {
      const WET = new Float32Array([0.18, 0.27, 0.3]), to = LOOK.far.wet, prev = out.dyn.ext;
      let done = false;
      out.dyn.ext = (t, car, cam) => {
        if (prev) prev(t, car, cam);
        if (done || !out.dyn.irFar) return; done = true;
        const a = out.dyn.irFar.mesh.geometry.attributes.color, c = a.array; let n = 0;
        for (let k = 0; k < c.length; k += 3) if (c[k] === WET[0] && c[k + 1] === WET[1] && c[k + 2] === WET[2]) { c[k] = to[0]; c[k + 1] = to[1]; c[k + 2] = to[2]; n++; }
        if (n) a.needsUpdate = true; st.farSea = n;
      };
    }
    kit.addTo(root, kMat, false, true); { const n0 = root.children.length; tread.addTo(root, tMat, false, true); for (const m of root.children.slice(n0)) m.geometry.setAttribute('steep', new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count), 1)); }
    out.portomoniz = st;   // (what was built: the tests)
    // the roadside groups of the shared files (world-chase-bt*) run after this one and lay ribs of rock and flat bare slabs on the slopes: here the
    // ground's own picture and the ledges carry them, so the cover those groups read is empty (5) until farPost gives it back (last of all: the
    // terraces above take their colour from plGCol, which reads the cover too)
    if (API.irFar && P.lc) { COVER = [P.lc, Uint8Array.from(P.lc)]; P.lc.fill(5); }
  };
  // (the water's moving picture: the shared builder's, World.update scrolls it: out.dyn.water)
  function tex0(out) { return out.dyn.water || (out.dyn.water = API.TEX && API.TEX.water); }

  World.ext.portomoniz = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
