/* =========================================================================
   WORLD — Chamarel, Mauritius (docs/proge/chamarel.md): the climb from the coast above Case Noyale up the green wall of the south-western
   highlands to the plateau of Chamarel, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its
   own (PL_LOOK.chamarel) and its own landmarks (L.pre, L.extra): the viewpoint at the top of the climb (a paved lay-by, a low parapet of dark
   basalt on the side the ground falls away to the coast), the sugar cane on the open ground round the village of Chamarel. The houses are the
   shared builder's (OpenStreetMap's footprints) under the corrugated iron of the look's roofs. The road: two narrow lanes, left-hand traffic
   (def.leftHand), the white centre line; the steel guardrails are the shared builder's; the car cannot fall (no def.drops). Places from
   OpenStreetMap (ODbL 1.0); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const CH_LO = new WeakMap(), CH_SENCE = { configurable: true, enumerable: true, get() { return undefined; }, set(v) { if (v) v.push(...CH_LO.get(this)); Object.defineProperty(this, 'shadowLo', { value: v, writable: true, configurable: true, enumerable: true }); } };   // (an accessor that holds nothing of the world: V8 keeps it in the shape of `out`, shared by all the tracks, docs/nestabilni-testi.md, 51)
  const { GB, IChunks, TAU, box, gable, caGround, caSlope, clamp, cone, crAt, crowdPut, cyl, ico, parkedCar, rng, vary, vrNear } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push((other) => { ({ LOD, T } = API); PP = shapes = shapesOf = null;   // (free the last build's tables at the next build, whichever world it is: O-1-31, 5)
    if (!other) return;   // (the pictures below, 9 MB, stay for the next race here and go when another track is built)
    for (const t of [leafT, turfT, fringeT, paveT, rockT, gabionT, colT, matT, concT]) if (t) t.dispose();
    leafT = turfT = fringeT = paveT = rockT = gabionT = colT = matT = concT = null; });

  /* ---- the look: the south-west of Mauritius in the dry season's end (Sentinel-2, 4 September 2025): the dense, dark-green forest of the
     slopes, the brighter green of the cane and the grass round the village, the red-brown volcanic earth in the banks and the cuttings, dark
     basalt; the trade-wind clouds over the plateau, the sea's haze below ---- */
  const LOOK = API.PL_LOOK.chamarel = {
    seed: 7810, bkSmooth: 1, board: 'CHAMAREL', sub: 'MAURITIUS', banner: ['CASE NOYALE · CHAMAREL', '34 M → 373 M · 5.0 KM'], trop: 1,
    grass: [0.3, 0.5, 0.18], grassDry: [0.46, 0.5, 0.26], grassLush: [0.2, 0.45, 0.14], shrub: [0.12, 0.28, 0.1],
    rock: [0.3, 0.29, 0.28], rockWarm: [0.33, 0.275, 0.24], lichen: [0.32, 0.34, 0.27], scree: [0.38, 0.3, 0.24],
    sat: 0.55, satV: 1.28, snowLine: 9000, snowC: [1.0, 1.02, 1.06], bank: [0.4, 0.29, 0.2],   // (the banks: the red-brown earth of the weathered basalt)
    rockCols: [[0.27, 0.27, 0.255], [0.325, 0.32, 0.3], [0.235, 0.235, 0.225], [0.285, 0.255, 0.225], [0.31, 0.305, 0.28], [0.265, 0.24, 0.21]],   // (basalt, reddened by the soil)
    flowers: 0,   // (no cushions of blue and white mountain flowers: no source has them here)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, World.cesta's default: the country's markings not in its table (no source))
    shoulder: [0.42, 0.36, 0.275],
    fans: [[0.84, 0.14, 0.14], [0.12, 0.3, 0.62], [0.98, 0.84, 0.12], [0.2, 0.5, 0.32], [0.95, 0.95, 0.95], [0.95, 0.5, 0.14], [0.4, 0.66, 0.82], [0.55, 0.62, 0.7]],
    cars: [[0.9, 0.9, 0.88], [0.62, 0.64, 0.66], [0.2, 0.36, 0.62], [0.66, 0.14, 0.12], [0.78, 0.74, 0.64], [0.36, 0.56, 0.74]],   // (no black or very dark cars)
    roofs: [[0.54, 0.56, 0.58], [0.62, 0.24, 0.18], [0.24, 0.38, 0.52], [0.32, 0.46, 0.32], [0.74, 0.74, 0.72]],   // (corrugated iron: bare, red, blue, green; the flat concrete)
    wallRound: [0.6, 40],   // (one wall at a hairpin's exit, the user's choice, 23. 12. 2026: the wall between the legs runs on round the inside of the bend
    // while the ground behind the rail lies more than 0.6 m below the road, 40 m at most; before, a second, dark face of earth stood there at a sharp corner to it)
    fansK: 0.45,   // (few spectators at the hairpins and along the road)
    sheep: 0, portal: 0, far: { lo: [0.14, 0.3, 0.12], hi: [0.26, 0.38, 0.22], dw: [0.1, 0.24, 0.1], snow: 9000 },
  };

  // the shoulder by the asphalt (the user's choice, 23. 12. 2026): the red-brown earth bare in places only (patches of ~5 to 40 m, about a
  // quarter of the length; where exactly is not in a source), the verge's grass in between. How bare the earth is at the road's point i on this side, 0 to 1
  const bareAt = (s, side) => {
    const f = Math.sin(s * 0.071 + side * 1.3) + 0.6 * Math.sin(s * 0.193 + side * 2.1) + 0.4 * Math.sin(s * 0.047 + 0.7), t = clamp((f - 0.45) / 0.7, 0, 1);
    return t * t * (3 - 2 * t);
  };
  LOOK.shoulderAt = () => 0;   // (the shared builder's strip has one width and square ends: the patches are drawn by shoulder() below, ragged and thinning out)

  /* ---- the race day (def.danDirke: 0 off, 1 the closures and the marshals only (A), 2 also the controls, the hairpins and the viewpoint (B,
     the default), 3 also a few spectators by the cane (C); ?dan=0-3 in the address overrides it, for the pictures of the options) ---- */
  function danLevel() {
    const q = typeof location !== 'undefined' && location.search ? /[?&]dan=(\d)/.exec(location.search) : null;
    if (q) return clamp(+q[1], 0, 3);
    const v = T && T.def && T.def.danDirke; return v == null ? 3 : clamp(v | 0, 0, 3);
  }
  const DAN_SITES = () => [-10, T.finishS - T.startS + 4, Math.min(T.finishS - T.startS + 90, (T.N - 4) * T.ds - T.startS - 6)];   // (from the start line: the start control, the flying finish, the stop control)
  const marks = [];   // (the build under way: [what, x, z, the road's heading, the side, the road's index])
  const VIEW_S = 2913, CHURCH_S = 3667, FANS_S = [3050, 4000];   // (metres from the start line: the viewpoint; the spectators by the village)
  // the fields by the road (ESA WorldCover 2021, CC BY 4.0: the 10 m cells of cropland within 170 m of the road by the village, nowhere else beside
  // the climb): [the cell's middle x, z, ...]; the crop itself is not in the source, drawn as the district's sugar cane
  const FIELD = [1941, 845, 1933, 854, 1941, 854, 1933, 863, 1941, 863, 1933, 872, 1941, 872, 1950, 872, 1959, 974, 1968, 974, 1976, 974, 1959, 983, 1968, 983, 1976, 983, 1959, 992, 1968, 992, 1976, 992, 1950, 1002, 1959, 1002, 1968, 1002, 1976, 1002, 1941, 1011, 1950, 1011, 1959, 1011, 1968, 1011, 1976, 1011, 1924, 1020, 1933, 1020, 1941, 1020, 1950, 1020, 1959, 1020, 1968, 1020, 1976, 1020, 1924, 1029, 1933, 1029, 1941, 1029, 1950, 1029, 1959, 1029, 1968, 1029, 1976, 1029, 1915, 1039, 1924, 1039, 1933, 1039, 1941, 1039, 1950, 1039, 1959, 1039, 1968, 1039, 1907, 1048, 1915, 1048, 1924, 1048, 1933, 1048, 1941, 1048, 1950, 1048, 1959, 1048, 1898, 1057, 1907, 1057, 1915, 1057, 1924, 1057, 1933, 1057, 1941, 1057, 1950, 1057, 1898, 1066, 1907, 1066, 1915, 1066, 1924, 1066, 1933, 1066, 1941, 1066, 1889, 1075, 1898, 1075, 1907, 1075, 1915, 1075, 1924, 1075, 1933, 1075, 1941, 1075, 1898, 1085, 1907, 1085, 1915, 1085, 1924, 1085, 1933, 1085, 1941, 1085, 1907, 1094, 1915, 1094, 1924, 1094, 1933, 1094, 1941, 1094, 1950, 1094, 1915, 1103, 1924, 1103, 1933, 1103, 1941, 1103, 1950, 1103, 1933, 1112, 1941, 1112, 1950, 1112], FIELD_R = 5;
  // the big building by the road at s ~4286 (OpenStreetMap: one outline round courtyards, 2195 m2): the wings of its outline, [the middle u, v, length,
  // width, the angle off its own axis] in its own frame round (2300, 1075), in place of the one block the shared builder would draw in the middle of the yard
  const WINGS = { x: 2300, z: 1075, a: -0.61, parts: [[26.5, -5.5, 25, 15, 0], [27.25, 9.9, 26.5, 15.6, 0], [31, -16.5, 12, 7, 0], [9, 8, 10, 19.4, 0], [17.4, 20.1, 19.6, 4.6, 0], [-0.3, 13, 8.7, 9, 0],
    [-19.2, 7.9, 29.2, 19.7, 0], [-25.6, -15.5, 10.1, 27, 0], [-10.2, -21.5, 17.6, 3.7, 0.72]] };
  let houses = [];   // (the build under way: the shared builder's houses, for the cane)
  const REST = [];   // the map's other houses (OpenStreetMap), drawn like the village's: in HOMES' form, filled by LOOK.pre

  // a place beside the road at s metres from the start line, o metres beyond the barrier on the side sd (+1 the right): [x, z, heading, sd, i]
  function atS(s, sd, o) {
    const i = T.idx(T.startS + s), bar = sd > 0 ? T.br[i] : T.bl[i], d = sd * (bar + o);
    return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i], sd, i];
  }

  /* ---- before the terrain: the viewpoint's level plot on the side the ground falls away ---- */
  // the mountain's side of the road, where the height model's ground rises beside it: [side (+1 the right), from, to], m after the start line (faces below)
  const CUTS = [[1, 730, 1130], [1, 1165, 1345], [1, 1390, 1665], [-1, 1790, 1870], [-1, 1940, 2005], [1, 2215, 2392], [-1, 2516, 2752], [-1, 2816, 2965]];
  const MAT = [1, 938, 985];   // [side, from, to] where the cut is an even slope under an erosion mat (photo B104.jpg, see columnTex(): from about 938 m to the camera at ~962 m; how far on it goes is assumed)
  const TALL = [1, 838, 1002];   // [side, from, to] where that photo shows a wall far higher than the ground rises within 14 m of its foot (the public terrain model rounds it off): there the hill's height is taken 22 m from the foot
  const above = [];   // the slope above the cuts, a place every 2 m of the road (shrubs and trees: topGrowth): [the road's point i, the side, along the cut, its two ends across (p, p), metres from the road's middle of the second]
  const crags = [], green = [];   // the shared crags' places [x, z, r]; the plants' on the cuts [[x, y, z], heading, 0 on the edge, 1 on a ledge, 2 above]
  LOOK.pre = function ({ P, exclPush, blds }) {
    PP = P;
    marks.length = 0; crags.length = 0; green.length = 0; above.length = 0;
    for (const [sd, s0, s1] of CUTS) for (let s = s0 + 4; s < s1 - 2; s += 6) { const p = atS(s, sd, 4.6); exclPush(p[0], p[1], 4.1); }   // (no tree in the rock)
    {   // the village church (OpenStreetMap: the footprint ~25 m off the road by the junction for Plaine Champagne, s ~3667): out of the shared
      // houses, drawn here as a church (generic: white walls, a red iron roof, a small bell tower at the end; no name, no sign)
      const i = T.idx(T.startS + CHURCH_S); let k = -1, best = 45;
      blds.forEach((b, j) => { const d = Math.hypot(b.x - T.px[i], b.z - T.pz[i]); if (d < best) { best = d; k = j; } });
      if (k >= 0) { const b = blds.splice(k, 1)[0]; exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5); marks.push(['church', b.x, b.z, b.ang, 0, i, b.L, b.W]); }
    }
    {   // the big building's wings in its place (the same height and kind)
      let k = -1, best = 12; blds.forEach((b, j) => { const d = Math.hypot(b.x - WINGS.x, b.z - WINGS.z); if (d < best) { best = d; k = j; } });
      if (k >= 0) { const b = blds[k], c = Math.cos(WINGS.a), s = Math.sin(WINGS.a);
        WINGS.parts.forEach(([u, v, L, W, a], j) => { const q = { x: WINGS.x + c * u - s * v, z: WINGS.z + s * u + c * v, L, W, ang: WINGS.a + a, h: b.h, kind: b.kind, wing: 1 };
          if (j) blds.push(q); else blds[k] = q; exclPush(q.x, q.z, Math.hypot(L, W) / 2 + 1.5); }); }
    }
    for (const H of HOMES) for (let k = 3; k < H.length; k += 5) exclPush(H[k], H[k + 1], Math.hypot(H[k + 2], H[k + 3]) / 2 + 1.4);   // (no tree in the village's houses)
    houses = blds.slice(); REST.length = 0;
    {   // their storeys, roofs and colours are in no source: the big ones two storeys, a third of the small ones under sheet iron (assumed)
      const R = rng(8119); let w = null;
      for (const b of blds.splice(0)) { const q = R(), t = Math.floor(R() * TONES.length), big = b.kind === 2 || b.L * b.W > 330;
        if (b.wing) { if (!w) REST.push(w = [2, 0, 1]); w.push(b.x, b.z, b.L, b.W, b.ang); } else REST.push([big ? 2 : 1, !big && q < 0.35 ? 1 : 0, t, b.x, b.z, b.L, b.W, b.ang || 0]); }
    }
    for (let k = 0; k < FIELD.length; k += 2) exclPush(FIELD[k], FIELD[k + 1], 6.2);   // (no tree in the cane)
    { const [a, , m] = PARK_Q; for (const [u, v] of [a, m]) exclPush(u + (2392.8 - u) * 0.25, v + (955.1 - v) * 0.25, 9);
      for (let k = 0; k <= 10; k++) for (const w of [0.12, 0.88]) { const t = k / 10, [A, B, C, E] = PARK_Q, e = (f, g, q) => f[q] + (g[q] - f[q]) * t; exclPush(e(A, B, 0) * (1 - w) + e(E, C, 0) * w, e(A, B, 1) * (1 - w) + e(E, C, 1) * w, 5); } }   // (the bigger car park: its two ends, and no bush on its surface)
    const D = P.D, dem = (x, z) => { const i = clamp(Math.round((x - D.x0) / D.cell), 0, D.nx - 1), j = clamp(Math.round((z - D.z0) / D.cell), 0, D.nz - 1); return P.dem[j * D.nx + i]; };
    const low = [-1, 1].map(sd => { const [x, z] = atS(VIEW_S, sd, 30); return dem(x, z); }), sd = low[0] < low[1] ? -1 : 1;
    const [x, z, hd, , i] = atS(VIEW_S, sd, 4.5);
    P.pads.push({ x, z, r: 6, b: 8, h: T.hy[i] - 0.25 }); exclPush(x, z, 8); marks.push(['view', x, z, hd, sd, i]);
    if (danLevel() >= 2) for (const s of DAN_SITES()) for (const d of [-1, 1]) { const [cx, cz] = atS(s, d, 6); exclPush(cx, cz, 6); }   // (the race day's controls: no tree on their ground)
  };

  // a leaf seen from both sides, lit from above on both (one face alone turns black from behind)
  const leaf = (g, a, b, c, foot, tip) => { for (const d of [-60, 60]) g.triO(a, b, c, foot, [a[0] + (b[2] - a[2]) * d, a[1], a[2] - (b[0] - a[0]) * d], foot, tip); };
  const litUp = (geo, from) => { const n = geo.attributes.normal; for (let k = from || 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0); geo.computeBoundingSphere(); return geo; };
  function caneGeo(lo) {   // a length of a row of sugar cane, in metres (3.6 long, ~2.6 high): the dense dark body of the stalks, the long leaves arching out over it, paler at the tips
    const g = new GB(), R = rng(7817), a = [0.16, 0.27, 0.09], b = [0.3, 0.45, 0.15], tip = [0.56, 0.66, 0.3], hx = 1.85, y1 = 1.75, up = [0, -9, 0];
    for (const sd of [-1, 1]) g.quadO([-hx, 0, sd * 0.45], [hx, 0, sd * 0.45], [hx, y1, sd * 0.72], [-hx, y1, sd * 0.72], null, [0, 1, 0], null, [a, a, b, b]);
    for (const sd of [-1, 1]) g.quadO([-hx, y1, sd * 0.72], [hx, y1, sd * 0.72], [hx, y1 + 0.4, 0], [-hx, y1 + 0.4, 0], null, up, null, [a, a, b, b]);
    for (const sd of [-1, 1]) g.quadO([sd * hx, 0, -0.45], [sd * hx, 0, 0.45], [sd * hx, y1, 0.72], [sd * hx, y1, -0.72], null, [0, 1, 0], null, [a, a, b, b]);
    for (let k = 0, n = lo ? 16 : 34; k < n; k++) {
      const x = -hx + (k + R()) / n * hx * 2, z = (R() - 0.5) * 1.1, an = R() * TAU, r = 0.5 + R() * 0.6, h = y1 + 0.45 + R() * 0.6, ox = -Math.sin(an) * 0.13, oz = Math.cos(an) * 0.13;
      leaf(g, [x - ox, y1 - 0.1, z - oz], [x + ox, y1 - 0.1, z + oz], [x + Math.cos(an) * r, h, z + Math.sin(an) * r], b, tip);
    }
    return litUp(g.geometry(), 36);   // (the leaves: after the body's six faces)
  }
  function grassGeo(lo) {   // a clump of the verge's tall grass, ~1.3 m across (height 1; the instances scale and tint it): from above its leaves spread out of the tuft's heart to all sides, others arch out at its sides, thin stems with panicles stand over it; darker at the foot
    const g = new GB(true), R = rng(7823), foot = [0.3, 0.41, 0.18], mid = [0.5, 0.65, 0.31], tip = [0.61, 0.76, 0.38];
    const lit = (n, x, z) => { for (let k = g.N.length - n * 9; k < g.N.length; k += 3) { g.N[k] = x; g.N[k + 1] = 0.94; g.N[k + 2] = z; } };   // (leaves are lit from above, a side a little more or less than the other)
    const fan = (r, a, lean, L, hw, c) => {
      const x = Math.cos(a), z = Math.sin(a), o = Math.sin(lean) * L, h = Math.cos(lean) * L, P = (k, t) => [x * (r + t * o) + z * hw * k, t * h, z * (r + t * o) - x * hw * k];
      g.tri(P(-1, 0), P(1, 0), P(1, 1), foot, foot, tip, [c[0], c[1]], [c[2], c[1]], [c[2], c[3]]); g.tri(P(-1, 0), P(1, 1), P(-1, 1), foot, tip, tip, [c[0], c[1]], [c[2], c[3]], [c[0], c[3]]); lit(2, x * 0.34, z * 0.34);
    };
    const star = (c, r, y0, y1, a, m, e) => {   // the leaves from above: four faces from the heart down to the tips
      const q = [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]], h = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2], p = (k) => [Math.cos(a + k * TAU / 4) * r * 1.414, y0, Math.sin(a + k * TAU / 4) * r * 1.414];
      for (let k = 0; k < 4; k++) { const b = a + (k + 0.5) * TAU / 4; g.tri(p(k), p(k + 1), [0, y1, 0], e, e, m, q[k], q[(k + 1) % 4], h); lit(1, Math.cos(b) * 0.3, Math.sin(b) * 0.3); }
    };
    star(FR.star, 0.66, 0.2, 0.52, 0.3, mid, tip);
    for (let k = 0, n = lo ? 2 : 3; k < n; k++) fan(0.06 + R() * 0.12, 0.5 + (k + (R() - 0.5) * 0.5) * TAU / n, 0.55 + (k & 1) * 0.3 + R() * 0.12, 0.8 + R() * 0.16, 0.46, FR.fan);
    if (!lo) fan(-0.1, 2.1, 0.2, 1, 0.3, FR.sheaf);
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function bushGeo() {   // a low bush of the forest's edge (height ~1, ~1.5 m across): leaves on small twigs down to the ground
    const g = new GB(true), R = rng(7829); g.dUV = WHITE; crown(g, R, [[0.06, 0.44, 0, 0.56, 0.9], [-0.42, 0.28, -0.2, 0.4, 0.9]], [0.4, 0.57, 0.24], LOD.tier === 0 ? 20 : 30, LOD.tier === 0 ? 0.36 : 0.32, 'B', 100); return done(g);
  }

  /* ---- the forest (js/world-prelaz.js L.treeGeo, L.tree): the country's own shapes in place of the shared broadleaf and the dwarf shrubs. The height
     of every tree from the canopy height map (High Resolution Canopy Height Maps, Meta and World Resources Institute, 2024, CC BY 4.0: the mean of its
     cells of 2 m and more on a 40 m grid, one letter a metre, A none; tools/chamarel/chm.png): the slope's dry forest and thicket 3 to 11 m,
     the highest 16 to 22 m, half of the shared builder's. What grows there (Wikipedia, "Mascarene forests", "Wildlife of Mauritius", "Psidium
     cattleianum", CC BY-SA 4.0): the lowland's dry forest much overgrown by brought-in species, low trees with several thin stems, the dense thickets
     of the guava (2 to 4 m), lantana, here and there a palm, a screw pine or a traveller's tree ---- */
  const CHM = { x0: -170, z0: -380, nx: 80, nz: 40, cell: 40, v: null, s: 'A29,MMJA5,SSA66,GIIJONJLOAWPPSWVA62,FFFHGGJKLPNNUSOSTQQA54,FFIEA3,CFDHEDDGIIHHKHMNLLNA50,DFEFGFKGFHFADGGGEFEGFJKNLJIKLNA49,FGEFFGJHFGFCDHHFFEGGGEJHKJIIKKLA40,GEHGGA3,FFGFEIFFDEDDDFFEEEGJGIIIJIKIJLLNA40,EEGFHIHEIFEFEEEFEGHIDGHFEFFKGGHJKMOLLMLMA39,DFEEEHHHFHGFFFEEEACEJJILGFEJJGEELLKKIIMJIMA38,DAFEFFEEFEGFGFDFEADEILLMIJGMAMEDHHIHHJKLJLLA39,IGJHEDCGGDA6,FFEHIJIIKAJJEEHKGGGJIHIIKKA36,FHEFEFFDEEGFIFEEHHFFEJLKKIAALMJGHIEGHIIIIIIJA36,HFGHEDFDDGIFLMJGAOLHFEIMKA3,QOOJEFDEFHGIIJHA38,CGKJIJKKIIGHA5,IJIHJLA4,ONOJHIEEGHJHGIJA39,HKKJKKIFGIA8,JIA7,QPKGFGEFHIGGGA67,SNGFHFGIIGGHGA69,JFFFGHIGHHA70,MIFFGGIHA72,MMIEGIJMA71,QLONGIKKLMLGA68,SKKHFLNONLIDA69,NKEEMMIHLJGA69,POKJIHDCEHFEA68,ONOLECDEGGDFA3,FA21,IKDAFJHGA36,MKJHFHIKGFFCACIA18,IFAJJAHIIGKKA36,HDEDHHJKICDCGICFLA14,FGAAJMHHJIKMKMA38,DEHIIKEEAJGDFKIHA12,HHGADJKGIOONNMA38,EGFJKFDHAGAFIIGGMA10,HMOGCFCJIOKJLMHA43,CDHDGEIIEEHKA9,EIPLDDGFCGHKKHHIA43,DDDHGEIGCDEA9,KLIJGFGIDAPPMJGLA45,GEIDEEMHDA3,CA5,DEEJHDAJIFHKLIKIJA47,CHGEJDFAACCA8,EFCGLJEEHAAJA50,FFKHEECADA7,CADDAGIGA58,OFEEADDA4,CCADACAHJA66,EGEDACACAADAIKJA65,FIEHFACACDMCKIA66,EHFIGFAACGNGA68,FJIFEACADJMA175,' };
  function canopy(x, z) {   // the canopy's height at a point, metres (bilinear; 0 where the map has none)
    if (!CHM.v) { CHM.v = []; CHM.s.replace(/A(\d+),|([A-Z])/g, (m, n, c) => { if (n) for (let k = 0; k < +n; k++) CHM.v.push(0); else CHM.v.push(c.charCodeAt(0) - 65); return ''; }); }
    const u = (x - CHM.x0) / CHM.cell - 0.5, v = (z - CHM.z0) / CHM.cell - 0.5, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j; let a = 0, b = 0;
    for (const [di, dj, w] of [[0, 0, (1 - fu) * (1 - fv)], [1, 0, fu * (1 - fv)], [0, 1, (1 - fu) * fv], [1, 1, fu * fv]]) {
      const p = i + di, q = j + dj; if (p < 0 || q < 0 || p >= CHM.nx || q >= CHM.nz) continue; const h = CHM.v[q * CHM.nx + p]; if (h) { a += h * w; b += w; } }
    return b > 0.01 ? a / b : 0;
  }
  /* ---- the leaves: one small picture for all the foliage, drawn here (no file). Its leaves are near white: the greens stay in the shapes and the instances;
     alpha = a leaf's edge, with its own mip levels in which every cell keeps its cover (averaged alpha thins a far crown out). Cells [u0, v0, u1, v1]:
     C leaves close together, opaque (the dark heart of a crown), F a palm's frond, V a blade of the traveller's tree on its stalk, G a tuft of grass,
     A a spray of leaves of three to five leaflets (tecoma, Tabebuia pallida), B twigs of small leaves (guava, privet) ---- */
  const cellOf = (x, y, X, Y) => [x / 512, y / 256, X / 512, Y / 256], CUT = 0.45;
  const CELL = { A: cellOf(2, 2, 126, 126), B: cellOf(130, 2, 254, 126), C: cellOf(0, 128, 128, 256), G: cellOf(130, 128, 254, 254), F: cellOf(256, 2, 320, 126), V: cellOf(320, 2, 384, 126), E: cellOf(386, 2, 510, 126), S: cellOf(386, 128, 510, 254), H: cellOf(258, 130, 382, 254) };
  /* the pen of the pictures of leaves and grass: into the picture D (W texels wide, q texels to a unit) one leaf at a time, from its foot (x, y) along a, l long, at most w to
     each side, its tip bend aside; c its light, y its yellow; kept in the cell b; foot, up: the light at its foot and how much more at its tip */
  const LT = []; for (let i = 0; i <= 64; i++) LT.push(Math.sin(Math.PI * Math.pow(i / 64, 0.8)));
  const LANCE = (t) => LT[t * 64 | 0];
  const pen = (D, W, q, foot = 0.82, up = 0.2) => { const { abs, ceil, cos, floor, max, min, round, sin } = Math;
    return (b, x, y, a, l, w, c, ye, bend, form) => {
      const ca = cos(a), sa = sin(a), m = w + abs(bend || 0) + 1, X = x + ca * l, Y = y + sa * l, f = form || LANCE;
      const i0 = max(b[0] * q, floor((min(x, X) - m) * q)), i1 = min(b[2] * q - 1, ceil((max(x, X) + m) * q)), j0 = max(b[1] * q, floor((min(y, Y) - m) * q)), j1 = min(b[3] * q - 1, ceil((max(y, Y) + m) * q));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = (i + 0.5) / q - x, dy = (j + 0.5) / q - y, t = (dx * ca + dy * sa) / l; if (t < 0 || t > 1) continue;
        const s = dy * ca - dx * sa - (bend || 0) * t * t, e0 = (w * f(t, s) - abs(s)) * q + 0.5; if (e0 <= 0) continue;
        const e = e0 > 1 ? 1 : e0, v = 255 * c * (w > 1.8 && abs(s) * q < 0.7 ? 1.14 : s > 0 ? 1 : 0.84) * (foot + up * t), k = (j * W + i) * 4, A = D[k + 3] / 255, o = e + A * (1 - e), p = e / o;
        D[k] = min(255, D[k] + (v * (1 + ye) - D[k]) * p); D[k + 1] = min(255, D[k + 1] + (v - D[k + 1]) * p); D[k + 2] = min(255, D[k + 2] + (v * (1 - ye * 1.1) - D[k + 2]) * p); D[k + 3] = round(o * 255);
      }
    };
  };
  /* a picture with cut edges made into a texture: the empty texels take the leaves' mean colour, a little darker (no pale hem), and every cell (C: parts of the picture
     [u0, v0, u1, v1]) stays as full in each smaller copy as in the full one (averaged alpha would thin it out with the distance) */
  function cutTex(D, W, H, C, wrap) {
    const { ceil, max, min } = Math, M = [{ data: D, width: W, height: H }];
    const part = (c) => { const nx = c[4] || 1, ny = c[5] || 1; return nx * ny < 2 ? [c] : Array.from({ length: nx * ny }, (_, k) => { const i = k % nx, j = (k - i) / nx, w = (c[2] - c[0]) / nx, h = (c[3] - c[1]) / ny; return [c[0] + i * w, c[1] + j * h, c[0] + (i + 1) * w, c[1] + (j + 1) * h]; }); };
    const lim = ceil(CUT * 255), hist = new Uint32Array(256), F = C.map(part), cover = C.map((c) => {
      const x0 = c[0] * W, x1 = c[2] * W, y0 = c[1] * H, y1 = c[3] * H; let n = 0, a = 0, r = 0, g = 0, l = 0;
      for (let j = y0; j < y1; j++) for (let i = x0, k = (j * W + x0) * 4; i < x1; i++, k += 4) { n++; if (D[k + 3] >= lim) { a++; r += D[k]; g += D[k + 1]; l += D[k + 2]; } }
      r *= 0.8 / a; g *= 0.8 / a; l *= 0.8 / a; for (let j = y0; j < y1; j++) for (let i = x0, k = (j * W + x0) * 4; i < x1; i++, k += 4) if (!D[k + 3]) { D[k] = r; D[k + 1] = g; D[k + 2] = l; }
      return a / n; });
    const covF = F.map(f => f.map((c) => { let n = 0, a = 0; for (let j = c[1] * H; j < c[3] * H; j++) for (let i = c[0] * W; i < c[2] * W; i++) { n++; if (D[(j * W + i) * 4 + 3] >= lim) a++; } return a / n; }));
    for (let w = W / 2, h = H / 2; w >= 1; w >>= 1, h >>= 1) {
      const P = M[M.length - 1], S = P.data, sw = P.width, hh = max(1, h), E = new Uint8Array(w * hh * 4), dn = P.height > 1 ? sw * 4 : 0;
      for (let j = 0, o = 0; j < hh; j++) for (let i = 0; i < w; i++, o += 4) { const k = (j * 2 * sw + i * 2) * 4, p = [k, k + 4, k + dn, k + dn + 4]; let r = 0, g = 0, l = 0, a = 0, n = 0; for (let z = 0; z < 4; z++) { const e = p[z], A = S[e + 3] + 1; r += S[e] * A; g += S[e + 1] * A; l += S[e + 2] * A; a += S[e + 3]; n += A; } E[o] = r / n; E[o + 1] = g / n; E[o + 2] = l / n; E[o + 3] = a / 4; }
      if (h >= 8) C.forEach((c0, m0) => { const f0 = F[m0], fit = f0.length > 1 && (f0[0][2] - f0[0][0]) * w >= 2 && (f0[0][3] - f0[0][1]) * h >= 2; (fit ? f0 : [c0]).forEach((c, m) => { const cov = fit ? covF[m0][m] : cover[m0]; if (cov > 0.99) return; const x0 = c[0] * w, x1 = c[2] * w, y0 = c[1] * h, y1 = c[3] * h; hist.fill(0); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) hist[E[(j * w + i) * 4 + 3]]++;
        let left = cov * (x1 - x0) * (y1 - y0), v = 255; while (v > 1 && (left -= hist[v]) > 0) v--; const f = min(4, lim / v); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const k = (j * w + i) * 4 + 3; E[k] = min(255, E[k] * f); } }); });
      M.push({ data: E, width: w, height: hh });
    }
    return API.ownRnd(() => { const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.mipmaps = M; t.generateMipmaps = false; t.magFilter = THREE.LinearFilter; t.minFilter = LOD.tier ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; if (wrap) t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t; });
  }
  let leafT = null;
  function leafTex() {
    const q = LOD.tier === 0 ? 1 : 2, W = 512 * q, H = 256 * q; if (leafT && leafT.image.width === W) return leafT;
    const { PI, abs, ceil, cos, exp, floor, hypot, max, min, pow, round, sin, sqrt } = Math, D = new Uint8Array(W * H * 4), R = rng(7877);
    const put = pen(D, W, q);   // (units: 1/512 of the picture's width)
    // the shade a cluster of leaves throws on the leaves below it
    const dim = (b, x, y, r, k) => {
      for (let j = max(b[1] * q, floor((y - r) * q)), J = min(b[3] * q - 1, ceil((y + r) * q)); j <= J; j++) for (let i = max(b[0] * q, floor((x - r) * q)), I = min(b[2] * q - 1, ceil((x + r) * q)); i <= I; i++) {
        const d = (((i + 0.5) / q - x) ** 2 + ((j + 0.5) / q - y) ** 2) / (r * r); if (d >= 1) continue; const f = 1 - k * (1 - d), p = (j * W + i) * 4; D[p] *= f; D[p + 1] *= f; D[p + 2] *= f; }
    };
    // a cluster: its leaves from the shaded lower to the lit upper ones, all pointing out from its middle; kind 0 leaves of three to five leaflets, 1 small leaves in pairs on a twig
    const tuft = (b, x, y, r, c, kind, n, k) => {
      dim(b, x + r * 0.12, y - r * 0.16, r * 1.3, 0.62);
      for (let i = 0; i < n; i++) {
        const u = i / n, an = R() * TAU, d = r * sqrt(R()) * (1 - 0.6 * u) - 2, X = x + cos(an) * d, Y = y + sin(an) * d, a = an + (R() - 0.5) * 2, lt = c * (0.56 + 0.44 * u) * (0.9 + R() * 0.2), ye = (R() - 0.35) * 0.15 + (R() < 0.05 ? 0.14 : 0);
        if (kind === 0) { const m = R() < 0.6 ? 5 : 3, l = (8 + R() * 3) * k; for (let j = 0; j < m; j++) { const o = (j - (m - 1) / 2) * 0.66; put(b, X + cos(a + o), Y + sin(a + o), a + o, l * (1 - 0.13 * abs(o)), 1.75 * k, lt * (0.92 + R() * 0.16), ye); } }
        else { const m = 3 + floor(R() * 3); for (let j = 0; j < m; j++) for (const sd of [-1, 1]) put(b, X + cos(a) * j * 2.9 * k, Y + sin(a) * j * 2.9 * k, a + sd * (0.8 + R() * 0.4), (5.2 + R() * 1.8) * k, 1.45 * k, lt * (0.9 + R() * 0.2), ye); }
      }
    };
    const box = (x, y, X, Y) => [x, y, X, Y];
    // A, B, E: branches' ends: the clusters round an uneven patch, gaps between them, the outer ones lower
    const branch = (b, kind, K, rad, r, n, k) => { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, a0 = R() * TAU;
      for (let i = 0; i < K; i++) { const u = i / (K - 1), an = a0 + i * 2.4, d = rad * sqrt(1 - u) * (0.86 + R() * 0.28), rr = r * (0.8 + R() * 0.4); tuft(b, cx + cos(an) * min(d, 61 - rr), cy + sin(an) * min(d, 61 - rr), rr, 0.74 + 0.26 * u, kind, n, k); } };
    branch(box(0, 0, 128, 128), 0, 13, 48, 13, 15, 1); branch(box(128, 0, 256, 128), 1, 14, 49, 12.5, 15, 1); branch(box(384, 0, 512, 128), 0, 8, 47, 11, 12, 1.05);
    // C: a close carpet over a dark ground; its first corner stays white and solid (the stems, whatever has no place in the picture)
    let b = box(0, 128, 128, 256); for (let j = b[1] * q; j < b[3] * q; j++) for (let i = 0; i < b[2] * q; i++) { const k = (j * W + i) * 4; D[k] = D[k + 1] = D[k + 2] = 64; D[k + 3] = 255; }
    { const G = []; for (let i = 0; i < 49; i++) G.push([(i % 7 + 0.5 + (R() - 0.5) * 0.9) * 18.3, 128 + (floor(i / 7) + 0.5 + (R() - 0.5) * 0.9) * 18.3, R()]); G.sort((x, y) => x[2] - y[2]); G.forEach(([x, y], i) => tuft(b, x, y, 11 + R() * 4, 0.66 + 0.34 * i / 48, i % 3 ? 0 : 1, 13, 1)); }
    for (let j = 0; j < 5 * q; j++) for (let i = 0; i < 5 * q; i++) { const k = ((128 * q + j) * W + i) * 4; D[k] = D[k + 1] = D[k + 2] = 235; }
    // F: the frond along v: the rib, the leaflets to both sides, longest in the middle, laid back toward the tip
    b = box(256, 0, 320, 128); for (let k = 0; k < 74; k++) { const t = 0.1 + 0.9 * (k >> 1) / 37, sd = k & 1 ? 1 : -1, a = PI / 2 - sd * (1.02 - 0.62 * t + (R() - 0.5) * 0.16); put(b, 288, 3 + t * 112, a, (31 - 12 * t) * (0.55 + 0.45 * sin(PI * min(1, t * 1.25))) * (0.88 + R() * 0.2), 1.75, 0.66 + R() * 0.32, (R() - 0.35) * 0.16, sd * -2.4); }
    put(b, 288, 1, PI / 2, 122, 1.5, 0.95, 0.12, 0, (t) => 1 - 0.6 * t);
    // V: the stalk, the long paddle torn along its side veins
    b = box(320, 0, 384, 128); const tear = []; for (let k = 0; k < 22; k++) tear.push([R(), 0.45 + R() * 0.55, R() < 0.5 ? 1 : -1, 0.006 + R() * 0.012]);
    put(b, 352, 50, PI / 2, 76, 17.5, 0.9, 0.03, 0, (t, s) => { let w = min(1, pow(sin(PI * pow(clamp(t, 0, 1), 0.86)), 0.55)); const u = t - abs(s) * 0.004; for (const [p, d, sd, z] of tear) if (s * sd > 0 && abs(u - p) < z) w = min(w, 1 - d * (1 - abs(u - p) / z)); return w; });
    put(b, 352, 0, PI / 2, 122, 1.9, 0.98, 0.1, 0, (t) => 1 - 0.55 * t);
    // G: a strip of tall grass: narrow blades side by side from their own feet, arching over to either side, uneven at the top; here and there a dry one; darker at the foot
    b = box(128, 128, 256, 256); for (let k = 0; k < 96; k++) { const u = R() * 2 - 1, sd = abs(u) > 0.75 ? -Math.sign(u) : R() < 0.5 ? 1 : -1, f = k / 96, l = (1 - 0.25 * u * u) * (k < 40 ? 40 + R() * 30 : 62 + R() * 60); put(b, 192 + u * 57, 127 + 15 * u * u + R() * 8, PI / 2 - sd * R() * 0.34, l, 1.2 + R() * 0.5, 0.34 + 0.42 * f + R() * 0.34 * (0.4 + f), R() < 0.24 ? 0.2 : (R() - 0.5) * 0.08, -sd * (4 + R() * 26), (t) => min(1, 1.15 * (1 - t) + 0.12)); }
    for (let j = 128 * q; j < 170 * q; j++) { const f = 0.45 + 0.55 * (j / q - 128) / 42; for (let i = 128 * q; i < 256 * q; i++) { const k = (j * W + i) * 4; D[k] *= f; D[k + 1] *= f; D[k + 2] *= f; } }
    // S: sugar cane: stalks close together, the long blades arch over from them, a pale rib along each
    b = box(384, 128, 512, 256); for (let k = 0; k < 9; k++) put(b, 392 + k * 14 + R() * 5, 128, PI / 2 + (R() - 0.5) * 0.08, 92, 1.7, 0.62, 0.2, 0, () => 1);
    for (let k = 0; k < 64; k++) { const sd = R() < 0.5 ? 1 : -1, x = 390 + R() * 116, y = 140 + 74 * k / 64 + R() * 14; put(b, x, y, PI / 2 - sd * (0.25 + R() * 0.5), 34 + R() * 22, 2.1, 0.52 + 0.42 * k / 64 + (R() - 0.5) * 0.14, (R() - 0.3) * 0.16, -sd * (8 + R() * 14)); }
    // H: a curtain of lianas: strands that hang (v up), small leaves along them, their ends uneven
    b = box(256, 128, 384, 256); for (let i = 0; i < 26; i++) { const x = 262 + 116 * ((i * 7) % 26 + 0.5) / 26 + (R() - 0.5) * 4, l = 70 + R() * 50, c = 0.6 + 0.4 * i / 26; for (let t = 0; t < l; t += 3.4) for (const sd of [-1, 1]) put(b, x + sin(t * 0.09 + i) * 2.4, 254 - t, -PI / 2 + sd * (0.7 + R() * 0.5), 6 + R() * 3, 1.9, c * (0.86 + R() * 0.24), (R() - 0.4) * 0.16); }
    // the share of each cell that is drawn, kept in every smaller copy; the empty texels take the leaves' mean colour, a little darker (no pale hem)
    const C = []; for (const [x, y, w] of [[0, 0, 2], [2, 0, 2], [0, 2, 2], [2, 2, 2], [4, 0, 1], [5, 0, 1], [6, 0, 2], [4, 2, 2], [6, 2, 2]]) C.push([x / 8, y / 4, (x + w) / 8, (y + 2) / 4]);
    return leafT = cutTex(D, W, H, C);
  }

  // a card with a cell of the picture: its middle p, facing n (unit), turned by t, hw and hh half its width and height; the light of its corners by shade(x, y, z)
  function card(g, p, n, t, hw, hh, c, shade) {
    let ux = n[2], uz = -n[0], l = Math.hypot(ux, uz); if (l < 1e-3) { ux = 1; uz = 0; l = 1; } ux /= l; uz /= l;
    const vx = n[1] * uz, vy = n[2] * ux - n[0] * uz, vz = -n[1] * ux, ct = Math.cos(t), st = Math.sin(t);   // (v = n x u)
    const at = (a, b) => { const s = (a * ct - b * st) * hw, k = (a * st + b * ct) * hh; return [p[0] + ux * s + vx * k, p[1] + vy * k, p[2] + uz * s + vz * k]; };
    const A = at(-1, -1), B = at(1, -1), C = at(1, 1), E = at(-1, 1), a = shade(A), b = shade(B), d = shade(C), e = shade(E), uv = [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]];
    g.tri(A, B, C, a, b, d, uv[0], uv[1], uv[2]); g.tri(A, C, E, a, d, e, uv[0], uv[2], uv[3]);
  }
  // the close carpet of leaves (the picture's cell C) laid on the faces from the k-th value of g.P on: flat, turned by chance, at most per units of it to one of the shape's
  function carpet(g, from, R, per) {
    const P = g.P, c = CELL.C, d3 = (a, b) => Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]);
    for (let k = from; k < P.length; k += 9) {
      const ab = d3(k, k + 3), ac = d3(k, k + 6), bc = d3(k + 3, k + 6), cu = (ab * ab + ac * ac - bc * bc) / (2 * ab), cv = Math.sqrt(Math.max(0, ac * ac - cu * cu)), q = Math.min(per, 112 / Math.max(ab, ac, bc)), t = R() * TAU, co = Math.cos(t) * q, si = Math.sin(t) * q;
      const u = [0, ab * co, cu * co - cv * si], v = [0, ab * si, cu * si + cv * co], u0 = Math.min(...u), v0 = Math.min(...v), a = 6 + R() * (118 - Math.max(...u) + u0), b = 6 + R() * (118 - Math.max(...v) + v0);
      for (let j = 0; j < 3; j++) { g.U[(k / 9 * 3 + j) * 2] = c[0] + (a + u[j] - u0) / 512; g.U[(k / 9 * 3 + j) * 2 + 1] = c[1] + (b + v[j] - v0) / 256; }
    }
  }
  // a crown: soft lumps [x, y, z, radius, flattening] under a close carpet of leaves, and over them n sprays of leaves on cards; the light rounds the whole
  // crown (normals from its middle), its underside and its inside darker
  function crown(g, R, L, tip, n, hw, cell, per) {
    const v0 = g.P.length, rs = API.ROCK_SMOOTH; let lo = 9, hi = -9, wide = 0;
    API.ROCK_SMOOTH = true; for (const [x, y, z, r, sy] of L) { oct(g, x, y, z, r * 0.9, sy, tip, R, 0.34); lo = Math.min(lo, y - r * sy); hi = Math.max(hi, y + r * sy); wide = Math.max(wide, Math.hypot(x, z) + r); } API.ROCK_SMOOTH = rs;
    const my = lo + (hi - lo) * 0.42, sum = L.reduce((a, l) => a + l[3] * l[3], 0), v1 = g.P.length;
    const light = (x, y, z) => { const k = clamp((y - lo) / (hi - lo), 0, 1), o = clamp(Math.hypot(x, z) / wide, 0, 1); return 0.62 + 0.3 * k + 0.12 * o * k; };
    carpet(g, v0, R, per); for (let k = v0; k < v1; k += 3) { const s = light(g.P[k], g.P[k + 1], g.P[k + 2]) * 0.9; for (let j = 0; j < 3; j++) g.C[k + j] = tip[j] * s; }
    let q = 0, run = 0;
    for (let k = 0; k < n; k++) {
      while (q < L.length - 1 && (k + 0.5) / n > (run + L[q][3] * L[q][3]) / sum) { run += L[q][3] * L[q][3]; q++; }
      const [x, y, z, r, sy] = L[q], h = -0.35 + 1.35 * R(), an = R() * TAU, s = Math.sqrt(Math.max(0, 1 - h * h)), d = [Math.cos(an) * s, h, Math.sin(an) * s], o = r * (0.84 + R() * 0.24), b = 0.9 + R() * 0.2;
      const m = [d[0] + (R() - 0.5) * 0.95, d[1] + (R() - 0.5) * 0.95 + 0.1, d[2] + (R() - 0.5) * 0.95], l = Math.hypot(m[0], m[1], m[2]) || 1, w = hw * (0.8 + R() * 0.45);
      card(g, [x + d[0] * o, y + d[1] * o * sy, z + d[2] * o], [m[0] / l, m[1] / l, m[2] / l], R() * TAU, w, w, CELL[cell], ([X, Y, Z]) => { const f = light(X, Y, Z) * b; return [tip[0] * f, tip[1] * f, tip[2] * f]; });
    }
    for (let k = v0; k < g.P.length; k += 3) { const x = g.P[k], y = (g.P[k + 1] - my) * 1.5 + 0.12, z = g.P[k + 2], l = Math.hypot(x, y, z) || 1; g.N[k] = x / l; g.N[k + 1] = y / l; g.N[k + 2] = z / l; }
  }
  const done = (g) => { const geo = g.geometry(); geo.computeBoundingSphere(); return geo; };
  // thin leaning stems [x, z, X, Y, Z, half width], one face each, in the picture's white corner
  const stems = (g, A, col) => { for (const [x, z, X, Y, Z, w] of A) { const d = Math.hypot(X - x, Z - z) || 1, ox = -(Z - z) / d * w, oz = (X - x) / d * w; g.tri([x - ox, 0, z - oz], [x + ox, 0, z + oz], [X, Y, Z], col); const n = g.N.length; for (let k = n - 9; k < n; k += 3) { g.N[k] = oz / w * 0.8; g.N[k + 1] = 0.6; g.N[k + 2] = -ox / w * 0.8; } } };
  const WHITE = [2.5 / 512, 130.5 / 256];
  function woodGeo(lo, few = LOD.tier < 2) {   // a tree of the dry forest and of the tecoma's stands (height 1, crown 1 wide): several thin pale stems, a rounded, broken crown
    const g = new GB(true), R = rng(7841); g.dUV = WHITE;
    const L = few || lo ? [[0.02, 0.72, 0, 0.27, 0.86], [0.25, 0.57, 0.1, 0.22, 0.78], [-0.21, 0.54, 0.17, 0.23, 0.8], [-0.06, 0.55, -0.25, 0.22, 0.78]]
      : [[0.02, 0.75, 0.02, 0.23, 0.84], [0.25, 0.6, 0.08, 0.19, 0.8], [-0.2, 0.63, 0.15, 0.2, 0.8], [-0.05, 0.6, -0.24, 0.2, 0.78], [0.13, 0.52, 0.27, 0.18, 0.76], [-0.29, 0.5, -0.06, 0.17, 0.76], [0.21, 0.5, -0.2, 0.18, 0.74]];
    crown(g, R, lo ? L.slice(0, 3) : L, [0.4, 0.56, 0.24], lo ? 15 : few ? 46 : 104, lo ? 0.23 : few ? 0.165 : 0.13, 'A', 355);
    stems(g, [[0.02, 0, 0.16, 0.6, 0.06, 0.02], [-0.03, 0.02, -0.18, 0.55, 0.1, 0.018], [0, -0.03, -0.04, 0.6, -0.18, 0.018]], [0.46, 0.43, 0.37]); return done(g);
  }
  function thicketGeo(lo, few = LOD.tier < 2) {   // the undergrowth and the open slope's scrub, guava, privet and lantana: leaves down to the ground
    const g = new GB(true), R = rng(7853); g.dUV = WHITE;
    const L = few || lo ? [[0.08, 0.46, 0.03, 0.32, 1.15], [-0.24, 0.33, 0.14, 0.27, 1.05], [0.05, 0.28, -0.27, 0.26, 1]]
      : [[0.08, 0.52, 0.03, 0.26, 1.15], [-0.24, 0.38, 0.14, 0.23, 1.1], [0.05, 0.32, -0.27, 0.22, 1.05], [0.28, 0.27, 0.16, 0.19, 1], [-0.2, 0.25, -0.2, 0.18, 1]];
    crown(g, R, lo ? L.slice(0, 2) : L, [0.42, 0.58, 0.25], lo ? 12 : few ? 33 : 74, lo ? 0.27 : few ? 0.19 : 0.15, 'B', 260); return done(g);
  }
  function palmGeo(lo) {   // a palm: a thin stem, a crown of feathered fronds that rise, spread and hang
    const g = new GB(true), R = rng(7867), foot = [0.24, 0.36, 0.14], tip = [0.42, 0.56, 0.22], n = lo ? 9 : 15, c = CELL.F; g.dUV = WHITE;
    cyl(g, 0, 0, 0, 0.022, 0.74, 5, [0.44, 0.41, 0.36]);
    for (let k = 0; k < n; k++) {
      const a = (k + R() * 0.6) / n * TAU * 2, up = k % 3 === 0 ? 0.24 : k % 3 === 1 ? 0.13 : 0.02, r = 0.26 + R() * 0.06, w = 0.085, ox = -Math.sin(a) * w, oz = Math.cos(a) * w, my = 0.74 + up, tr = r + 0.2, ty = my - 0.14 - R() * 0.08;
      const at = (d, y, s, k2) => [Math.cos(a) * d + ox * s * k2, y - 0.03 * k2, Math.sin(a) * d + oz * s * k2], m = c[1] + (c[3] - c[1]) * 0.56;   // (folded along its rib)
      const A = at(0, 0.74, -1, 0.6), B = at(0, 0.74, 1, 0.6), C = at(r, my, 1, 1), D = at(r, my, -1, 1), E = at(tr, ty, 1, 0.9), F = at(tr, ty, -1, 0.9), uA = [c[0], c[1]], uB = [c[2], c[1]], uC = [c[2], m], uD = [c[0], m], uE = [c[2], c[3]], uF = [c[0], c[3]];
      const v0 = g.N.length; g.tri(A, B, C, foot, foot, tip, uA, uB, uC); g.tri(A, C, D, foot, tip, tip, uA, uC, uD); g.tri(D, C, E, tip, tip, tip, uD, uC, uE); g.tri(D, E, F, tip, tip, tip, uD, uE, uF);
      for (let j = v0; j < g.N.length; j += 3) { g.N[j] = Math.cos(a) * 0.45; g.N[j + 1] = 0.89; g.N[j + 2] = Math.sin(a) * 0.45; }
    }
    return done(g);
  }
  function fanGeo(lo) {   // a traveller's tree (Ravenala madagascariensis): a short stem and, all in one plane, a fan of long-stalked torn paddles
    const g = new GB(true), R = rng(7883), n = lo ? 7 : 13, c = CELL.V, foot = [0.3, 0.38, 0.17], tip = [0.4, 0.54, 0.22], m = c[1] + (c[3] - c[1]) * 0.62; g.dUV = WHITE;
    cyl(g, 0, 0, 0, 0.03, 0.34, 5, [0.42, 0.38, 0.32]);
    for (let k = 0; k < n; k++) {
      const a = (k / (n - 1) - 0.5) * 2.5 + (R() - 0.5) * 0.1, l = 0.7 * (0.86 + R() * 0.16) * (1 - 0.16 * Math.abs(a)), w = lo ? 0.15 : 0.105, sx = Math.sin(a), cy = Math.cos(a), z = (R() - 0.5) * 0.1, b = (R() - 0.5) * 0.14, y0 = 0.3;
      const at = (t, s, dz) => [sx * l * t + cy * w * s, y0 + cy * l * t - sx * w * s - 0.05 * t * t * Math.abs(a), z * t + dz];
      const A = at(0, -1, 0), B = at(0, 1, 0), C = at(0.62, 1, b * 0.4), D = at(0.62, -1, b * 0.4), E = at(1, 1, b + 0.05), F = at(1, -1, b - 0.05), v0 = g.N.length;
      g.tri(A, B, C, foot, foot, tip, [c[0], c[1]], [c[2], c[1]], [c[2], m]); g.tri(A, C, D, foot, tip, tip, [c[0], c[1]], [c[2], m], [c[0], m]);
      g.tri(D, C, E, tip, tip, tip, [c[0], m], [c[2], m], [c[2], c[3]]); g.tri(D, E, F, tip, tip, tip, [c[0], m], [c[2], c[3]], [c[0], c[3]]);
      for (let j = v0; j < g.N.length; j += 3) { g.N[j] = sx * 0.6; g.N[j + 1] = 0.75; g.N[j + 2] = 0.28; }
    }
    return done(g);
  }
  LOOK.treeGeo = () => [woodGeo(), thicketGeo(), palmGeo(), API.ownRnd(() => fanGeo())];   // (the kinds own, own + 1, own + 2, own + 3 of LOOK.tree)

  // the leaves' material on every tree of the track's own (the shared builder draws them in plain colour): the picture cut out at its edge, both faces lit
  // as the crown's round, the shared builder's fade before the car kept; above the phone's detail the shadows cut out as well
  function foliage(root, out, st) {
    const tex = leafTex(), had = (m) => m.isInstancedMesh && m.instanceColor && m.geometry.attributes.uv && m.material.isMeshLambertMaterial && !m.material.map && m.material.vertexColors; out.ownTex.push(tex); st.leaves = 0;
    API.ownRnd(() => {
      const mat = API.ouCutMat(new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: CUT, side: THREE.DoubleSide }), out.dyn.ouCut), cut = mat.onBeforeCompile;
      mat.onBeforeCompile = (sh, r) => { cut.call(mat, sh, r); sh.fragmentShader = bothLit(sh.fragmentShader).replace('#include <map_fragment>', crisp); oneTap(sh); cutByVertex(sh); }; mat.customProgramCacheKey = () => LOD.tier ? 'ouCutLeaf' : 'ouCutLeafLo';
      const dep = LOD.tier ? new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: CUT }) : null;
      // NIZKA: a crown's leaves only from their outer side (the inner ones lie behind them); a palm's fronds and the traveller's tree's blades stay seen from both
      const out1 = Object.assign(API.ouCutMat(new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: CUT, side: THREE.FrontSide, shadowSide: THREE.DoubleSide }), out.dyn.ouCut), { onBeforeCompile: mat.onBeforeCompile, customProgramCacheKey: () => LOD.tier ? 'ouCutLeafOut' : 'ouCutLeafOutLo' });
      const blade = (g) => { const u = g.attributes.uv; for (let k = 0; k < u.count; k++) if (u.getY(k) < CELL.F[3] && u.getX(k) > CELL.F[0] && u.getX(k) < CELL.V[2]) return true; return false; };
      const own = []; root.traverse((m) => { if (had(m)) { m.material = blade(m.geometry) ? mat : out1; if (dep) { if (blade(m.geometry)) m.customDepthMaterial = dep; else if (m.castShadow) own.push(m); } st.leaves += m.count; } });
      // … the crowns' shadows from a plain shape (shadeGeo): the shadow pass alone draws it, and reads no picture (the cut-out there cost more than all the rest of the picture)
      if (own.length) { const plain = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), see = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), shapes = new Map(), lo = [];
        for (const m of own) { const b = m.userData.tb || m.geometry, k = b.index || b.attributes.position; let q = shapes.get(k); if (!q) shapes.set(k, q = shadeGeo(b));
          const g = new THREE.BufferGeometry(); g.setAttribute('position', q.attributes.position); g.setIndex(q.index); g.boundingSphere = m.geometry.boundingSphere;
          const c = new THREE.InstancedMesh(g, see, m.count); c.instanceMatrix = m.instanceMatrix; c.customDepthMaterial = plain; c.position.copy(m.position); c.updateMatrix(); c.matrixAutoUpdate = false; c.frustumCulled = c.castShadow = true; c.visible = false; m.castShadow = false; m.parent.add(c); lo.push([c, m]); }
        // (World.finish hands out the list of the copies, shadowLo, after this: these go in as it does)
        CH_LO.set(out, lo); Object.defineProperty(out, 'shadowLo', CH_SENCE); }
    });
  }
  // a crown for the shadow pass: its lumps as they are, of every other card of leaves one triangle, a little longer than the card: ragged at the edge like the leaves
  function shadeGeo(g) {
    const P = g.attributes.position, U = g.attributes.uv, X = g.index, n = X ? X.count : P.count, at = (k) => X ? X.getX(k) : k, Q = [], I = [], c = CELL.C, seen = new Map(); let odd = false;
    const put = (i) => { if (!seen.has(i)) { seen.set(i, Q.length / 3); Q.push(P.getX(i), P.getY(i), P.getZ(i)); } return seen.get(i); };
    for (let k = 0; k < n; k += 3) {
      const a = at(k); if (U.getY(a) >= c[1]) { I.push(put(a), put(at(k + 1)), put(at(k + 2))); continue; }
      const b = at(k + 1), d = at(k + 2), e = at(k + 5), j = Q.length / 3; k += 3; if ((odd = !odd)) continue;
      for (const f of ['getX', 'getY', 'getZ']) Q.push(0.65 * (P[f](d) + P[f](e)) - 0.15 * (P[f](a) + P[f](b))); I.push(put(a), put(b), j);
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); o.setIndex(I); return o;
  }
  const crisp = 'vec4 texelColor = texture2D( map, vUv, -0.7 );\ndiffuseColor *= texelColor;';   // (the leaves read from a finer copy of the picture than the distance asks for: single leaves instead of a blur)
  // NIZKA, on leaves and tufts (many small pieces drawn over each other): the shadow read once instead of over its soft edge, which a leaf is too small to show …
  const oneTap = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmask_pars_fragment>', '#ifdef USE_SHADOWMAP\nfloat caTap( sampler2D m, vec2 s, float b, float r, vec4 c ) { c.xyz /= c.w; if ( c.z + b > 1.0 || any( greaterThan( abs( c.xy - 0.5 ), vec2( 0.5 ) ) ) ) return 1.0; float v = step( c.z + b, unpackRGBAToDepth( texture2D( m, c.xy ) ) );' + (LOD.tier ? '\nif ( v < 0.5 && uShEdge.x > 0.0 ) { vec2 e = min( c.xy, 1.0 - c.xy ) / uShEdge; v = 1.0 - smoothstep( 0.0, 1.0, min( e.x, e.y ) ); }' : '') + ' return v; }\n#define getShadow caTap\n#endif\n#include <shadowmask_pars_fragment>'); };
  // … and how far a leaf before the car fades (ouCutMat's cone) worked out at its corners, not in every pixel
  const cutByVertex = (sh) => {
    const a = sh.fragmentShader.indexOf('  vec3 ouD = '), b = sh.fragmentShader.indexOf('  vec2 ouQ = '), v = '#include <common>\nvarying vec3 vOuW;', end = 'vOuW = ( modelMatrix * ouW ).xyz;';
    if (a < 0 || b < a || !sh.vertexShader.includes(v) || !sh.vertexShader.includes(end)) return;   // (the shared material changed: as it is there)
    const fade = sh.fragmentShader.slice(a, b);
    sh.fragmentShader = (sh.fragmentShader.slice(0, a) + sh.fragmentShader.slice(b)).replace('varying vec3 vOuW;', 'varying float vCaF;').replace('if ( ouF * 0.9 >', 'if ( vCaF * 0.9 >');
    sh.vertexShader = sh.vertexShader.replace(v, '#include <common>\nuniform vec3 ouCam;\nuniform vec3 ouCar;\nvarying float vCaF;').replace(end, 'vec3 vOuW = ( modelMatrix * ouW ).xyz;\n' + fade + '  vCaF = ouF;');
  };
  // SREDNJA and VISOKA, on the ground and the verge: the soft filter (js/render-senca.js) only on a shadow's edge. Six of its look-ups say first whether the place
  // lies wholly in the sun or wholly in the shade, as most of the ground does
  const sixTaps = (sh) => {
    const I = '#include <shadowmap_pars_fragment>', A = '#if defined( SHADOWMAP_TYPE_PCF )', B = '  return ( texture2DCompare( shadowMap, uv + vec2( 0.0, 0.0 ) * d, z )', c = THREE.ShaderChunk.shadowmap_pars_fragment;
    if (!sh.fragmentShader.includes(I) || !c.includes(A) || c.split(B).length !== 2) return;   // (the shared filter changed: as it is there)
    const six = '  float caQ6 = ' + [[0, 0], [1, 1], [-1, -1], [2, -1], [-1, 2], [2, 2]].map(([x, y]) => 'texture2DCompare( shadowMap, uv + vec2( ' + x.toFixed(1) + ', ' + y.toFixed(1) + ' ) * d, z )').join(' + ') + ';\n  if ( caQ6 < 0.5 ) return 0.0; if ( caQ6 > 5.5 ) return 1.0;\n';
    sh.fragmentShader = sh.fragmentShader.replace(I, () => c.replace(A, '#if 0').replace(B, six + B));
  };
  const bothLit = (s) => s.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront');
  let PP = null;   // (the build under way: the shared builder's P, its noise)
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    const h0 = canopy(x, z), sh = PP.n2(x * 0.045 - 7, z * 0.045 + 11), dry = PP.n2(x * 0.013 + 23, z * 0.013 - 5), n = vrNear(x, z), dd = n.i < 0 ? 99 : n.dd, deep = covered(x, z, n); if (deep > (sp === 0 ? 2.5 : 0.6)) return null;   // (sh: the patches of the canopy, dry: the wider drier stretches)
    const tint = (k) => { const v = k * (0.8 + sh * 0.36 + (r3 - 0.5) * 0.34), d = clamp((dry - 0.4) * 1.6, 0, 1) * (0.5 + r2 * 0.5), g = (r2 * 7.31 + r3 * 3.7) % 1 - 0.5; return [v * (1 + 0.34 * d + 0.24 * g), v * (1 + 0.06 * d), v * (0.94 - 0.08 * d - 0.26 * g)]; };
    if (sp === 0) {
      const m = h0 || 5, alt = caGround(x, z) + T.def.dem.base, home = houses.length && houses.some(b => Math.abs(b.x - x) < 38 && Math.abs(b.z - z) < 38);
      if (r3 < (home ? 0.14 : alt < 200 ? 0.035 : 0.014)) return [own + 2, clamp(m * (0.9 + r4 * 0.5), 5, 12), 4.6 + r2 * 1.6, tint(1.05)];
      if (alt > 180 && r3 < 0.036) return [own + 3, clamp(m * (0.8 + r4 * 0.4), 5, 9.5), 6.5 + r2 * 2, tint(1.05)];   // (a traveller's tree among the brought-in species of the plateau; a tall tree's r3 lies between 0 and 0.7, so one in thirty)
      const h = clamp(m * (r4 > 0.93 ? 1.55 : 0.72 + r4 * 0.6), 3.2, 20), w = Math.min(clamp(h * (1.1 + r2 * 0.4), 6, 15), Math.max(3.6, 2 * dd + 0.6));   // (no crown over the road)
      return [own, Math.min(h, w * 1.5) + deep, w, tint(1)];   // (nor a tall thin one where the road leaves it no room; deep: its stem starts under a cut's earth)
    }
    // the undergrowth and the scrub: under the trees and at the forest's edge 1.4 to 3.4 m, in the open lower and wider apart in height
    const h = c === 1 ? 1.5 + r4 * 1.9 : 0.9 + r4 * r4 * 2.6, w = Math.min(h * (1.35 + r2 * 0.7) + 0.7, Math.max(2, 2 * dd));
    return [own + 1, h, w, tint(1.04)];
  };
  // the ground: under the trees not the pasture's green but the forest's floor, dry leaves and earth with low green in patches; the open grass
  // at the dry season's end uneven, straw-coloured in places
  LOOK.gcol = (x, z, A, C, dd) => {
    const f = API.vrLCf(x, z, 1) + 0.6 * API.vrLCf(x, z, 2), e = clamp((dd - 0.6) / 2.6, 0, 1), a = PP.n2(x * 0.16 + 5, z * 0.16 - 9), b = PP.n2(x * 0.035 - 3, z * 0.035 + 14), k = clamp(f * 1.15, 0, 1) * e;
    if (k > 0) { const g = clamp(a * 1.3 - 0.2, 0, 1), F = [0.25 - 0.08 * g, 0.21 + 0.03 * g, 0.13 - 0.03 * g], q = 0.82 * k; for (let j = 0; j < 3; j++) C[j] += (F[j] * (0.86 + b * 0.3) - C[j]) * q; }
    const o = (1 - k) * clamp(a * 0.7 + b * 0.8 - 0.4, 0, 1) * 0.75; if (o > 0) { const l = (C[0] + C[1]) * 0.5; C[0] += (l * 1.12 - C[0]) * o; C[1] += (l * 1.02 - C[1]) * o; C[2] += (l * 0.6 - C[2]) * o * 0.5; }
    const t = dd < 80 ? clamp((caSlope(x, z) - 0.62) / 0.5, 0, 1) * e * 0.85 : 0; if (t > 0) { const m = ramp(0.56, 0.76, PP.n2(x * 0.11 + 31, z * 0.11 - 17)), G = [0.195 + 0.08 * m, 0.225 + 0.015 * m, 0.115 + 0.05 * m]; for (let j = 0; j < 3; j++) C[j] += (G[j] * (0.88 + b * 0.24) - C[j]) * t; }
  };

  /* ---- the verges (def's barrier stands wide of the road): mown by the asphalt over three quarters of the way to the barrier (the user's choice, 23. 12. 2026: a wider strip; half before), tall grass over the outer quarter up to the barrier and past it,
     low bushes behind it at the forest's edge (the bank of grass and shrubs of a tropical roadside; the width of the mown strip is not in a source). Soft
     grass alone before the barrier (nothing there collides); none on the side roads, the car parks, the controls' ground; own random stream ---- */
  /* ---- the turf: close grass as the camera behind the car sees it, from above: tufts of blades over tufts, dark between them. One seamless picture, TURF metres a side,
     its colour near grey: the greens stay in the ground's own colours, and on the whole it does not change them (it is laid on divided by its mean); in its alpha wide soft
     patches. No file: drawn here ---- */
  const TURF = 4;
  // the channels ch of the picture D (S x S points) divided by their mean round each point (E x E cells, smooth between them): what is lighter or darker over more than a cell
  // would show again and again, TURF metres apart, as bands across the verge
  const even = (D, S, E, ch) => {
    const q = S / E, W = new Float64Array(E * E); let all = 0;
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k += 4) { let v = 0; for (const c of ch) v += D[k + c]; W[(j / q | 0) * E + (i / q | 0)] += v; all += v / E / E; }
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k += 4) {
      const x = (i + 0.5) / q - 0.5 + E, y = (j + 0.5) / q - 0.5 + E, a = x % 1, b = y % 1, i0 = (x | 0) % E, i1 = (i0 + 1) % E, j0 = (y | 0) % E * E, j1 = (j0 + E) % (E * E);
      const m = all / ((W[j0 + i0] * (1 - a) + W[j0 + i1] * a) * (1 - b) + (W[j1 + i0] * (1 - a) + W[j1 + i1] * a) * b); for (const c of ch) D[k + c] = Math.min(255, D[k + c] * m + 0.5);
    }
  };
  let turfT = null, turfM = null;
  function turfTex() {
    const S = LOD.tier === 0 ? 256 : 512; if (turfT && turfT.image.width === S) return turfT;
    const D = new Uint8Array(S * S * 4), R = rng(8301), put = pen(D, S, S / 512, 0.42, 0.72), B = [0, 0, 512, 512], wide = lattice(8302, 7, 6), fine = lattice(8303, 13, 11), hg = lattice(8304, 9, 9), n = 1600, sum = [0, 0, 0];
    for (let k = 0; k < D.length; k += 4) { D[k] = 80; D[k + 1] = 79; D[k + 2] = 56; D[k + 3] = 255; }
    for (let i = 0; i < n; i++) {   // (a later tuft stands over the earlier ones and is lighter; m blades round its middle)
      const x = (i * 0.7548776662 + R() * 0.03) % 1 * 512, y = (i * 0.5698402910 + R() * 0.03) % 1 * 512, r = (13 + 15 * R()) * (0.82 + 0.4 * hg(x / 512, y / 512)), dry = R() < 0.12 ? 0.07 + R() * 0.12 : R() * 0.05, c = (0.46 + 0.48 * i / n) * (0.78 + R() * 0.44), m = 7 + Math.floor(R() * 6), a0 = R() * TAU;
      for (let j = 0; j < m; j++) {
        const a = a0 + TAU * (j + R() * 0.8) / m, l = r * (0.65 + R() * 0.55), wd = 1.15 + R() * 0.75, be = (R() - 0.5) * r * 0.5, lt = c * (0.86 + R() * 0.28), ye = dry + (R() < 0.06 ? 0.08 : 0);
        for (const X of x < 40 ? [x, x + 512] : x > 472 ? [x, x - 512] : [x]) for (const Y of y < 40 ? [y, y + 512] : y > 472 ? [y, y - 512] : [y]) put(B, X, Y, a, l, wd, lt, ye, be);
      }
    }
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k += 4) D[k + 3] = 255 * (0.55 * wide(i / S, j / S) + 0.45 * fine(i / S, j / S));
    for (const E of [8, 8]) even(D, S, E, [0, 1, 2]); even(D, S, 4, [3]); for (let k = 0; k < D.length; k += 4) for (let c = 0; c < 3; c++) sum[c] += D[k + c];
    turfM = sum.map(v => v / (S * S * 255));
    return API.ownRnd(() => { const t = turfT = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = LOD.tier ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.anisotropy = LOD.tier ? 4 : 1; t.needsUpdate = true; return t; });
  }
  /* the ground off the road, where nobody mows: clumps of low growth with dark gaps between them, closest under the trees. One picture 3 x TURF metres a side: the turf three times each way (in step with
     the verge's, so no seam) under the same turf three times as large and turned by a quarter. As one picture it costs no more look-ups than the turf alone, so the lowest quality has it too */
  let wildT = null, wildM = null;
  function wildTex() {
    const A = turfTex().image.data, Q = turfT.image.width, S = Q * 2; if (wildT && wildT.image.width === S) return wildT;
    const D = new Uint8Array(S * S * 4), K = LOD.tier ? 0.62 : 0.42, sum = [0, 0, 0], F = new Int32Array(S * 2), B = new Int32Array(S * 2), a = new Float32Array(S), b = new Float32Array(S), at = (I, w, i, x) => { x = (x + Q) % Q; const q = Math.floor(x); I[i * 2] = q; I[i * 2 + 1] = (q + 1) % Q; w[i] = x - q; };
    for (let i = 0; i < S; i++) { at(F, a, i, (i + 0.5) * 1.5 - 0.5); at(B, b, i, i / 2 + 0.37 * Q); }   // (F, a: the fine turf's two points round each of this picture's and the share of the second; B, b: the large one's)
    for (let j = 0, k = 0; j < S; j++) {
      const r0 = F[j * 2] * Q, r1 = F[j * 2 + 1] * Q, v = a[j], e = S - 1 - j, c0 = B[e * 2], c1 = B[e * 2 + 1], w = b[e];
      for (let i = 0; i < S; i++, k += 4) {
        const x0 = F[i * 2], x1 = F[i * 2 + 1], u = a[i], y0 = B[i * 2] * Q, y1 = B[i * 2 + 1] * Q, t = b[i], l = ((A[(y0 + c0) * 4 + 1] * (1 - w) + A[(y0 + c1) * 4 + 1] * w) * (1 - t) + (A[(y1 + c0) * 4 + 1] * (1 - w) + A[(y1 + c1) * 4 + 1] * w) * t) / (turfM[1] * 255), h = ramp(0.7, 1.35, l);
        for (let c = 0; c < 4; c++) {
          const f = (A[(r0 + x0) * 4 + c] * (1 - u) + A[(r0 + x1) * 4 + c] * u) * (1 - v) + (A[(r1 + x0) * 4 + c] * (1 - u) + A[(r1 + x1) * 4 + c] * u) * v;
          D[k + c] = c > 2 ? f : Math.min(255, f * 0.85 * (1 - K + K * l * (c ? c > 1 ? 0.92 - 0.08 * h : 0.9 + 0.17 * h : 0.97 + 0.05 * h))); if (c < 3) sum[c] += D[k + c];
        }
      }
    }
    wildM = sum.map(v => v / (S * S * 255));
    return API.ownRnd(() => { const t = wildT = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = LOD.tier ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.anisotropy = LOD.tier ? 4 : 1; t.needsUpdate = true; return t; });
  }

  /* the turf laid on the verge and on the ground, by the place on the map (vUv: x / 10, -z / 10; the same on both, no seam between them). Grass is what the ground's own
     colours make green; bare earth, gravel and rock keep the grit's picture. Two sizes of it, turned to each other, change over in patches a few metres wide */
  const LITE = ['#include <project_vertex>', '{ vec2 caP = uv * 10.0; float caA = caP.x * 0.31 + 1.7 * sin( caP.y * 0.17 ), caB = caP.y * 0.37 + 1.3 * sin( caP.x * 0.21 ); vCaT = vec2( 0.5 + 0.21 * ( sin( caA ) + sin( caB ) ), 0.6 * smoothstep( 70.0, 210.0, - mvPosition.z ) ); }'].join('\n');
  function turf(root, out, tMat, st) {
    const tex = turfTex(), wild = wildTex(), grit = API.vrGritTex(), U = { value: tex }, d = grit.image.getContext('2d').getImageData(0, 0, grit.image.width, grit.image.height).data, k = 10 / TURF, f = (v) => v.toFixed(4); let g = 0; for (let i = 0; i < d.length; i += 4) g += d[i]; g /= d.length / 4 * 255; out.ownTex.push(tex, wild);
    const part = (uv, lo = -0.03, hi = 0.05, M = turfM, z = k) => [(LOD.tier > 1 ? 'vec2 caQ = vec2( 0.83 * vUv.x - 0.56 * vUv.y, 0.56 * vUv.x + 0.83 * vUv.y ); ' : '') + 'vec4 caG4 = texture2D( caTurf, ' + uv + ' * ' + f(z) + ', -0.3 ); float caM = vCaT.x, caF = 0.45 * caG4.a + 0.55 * caM, caW = smoothstep( ' + f(lo) + ', ' + f(hi) + ', vColor.g - vColor.r );',   // (one read for four; the wide patches and how far off it is, where its repeat fades, by the vertices: LITE)
      'vec3 caG = mix( caG4.rgb * vec3( ' + M.map(v => f(g / v)).join(', ') + ' ), vec3( ' + f(g) + ' ), vCaT.y );'].concat('caG *= ( 0.8 + 0.4 * caF ) * mix( vec3( 1.04, 1.0, 0.86 ), vec3( 0.93, 1.0, 0.99 ), caM );').join('\n');
    const side = 'vec2 caTv = vUv;\n#if __VERSION__ >= 300\nvec3 caTp = vec3( vUv.x, vPkY * 0.1, vUv.y ), caTn = abs( cross( dFdx( caTp ), dFdy( caTp ) ) );\ncaTv = mix( vUv, vec2( mix( vUv.x, vUv.y, step( caTn.z, caTn.x ) ), caTp.y ), step( 1.4 * caTn.y, max( caTn.x, caTn.z ) ) * step( vCaL.y, 0.05 ) * ( 1.0 - pkSc ) );\n#endif\n';   // (a slope steeper than about 54 degrees: from the side its triangle looks to; from above the grass would be drawn out into streaks down it)
    const lay = (m, name, fn, W = U) => { const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.uniforms.caTurf = W; if (LOD.tier) sixTaps(sh); sh.fragmentShader = fn(sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D caTurf;\nvarying vec2 vCaT;')); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCaT;').replace('#include <project_vertex>', LITE); }; const mid = 'T' + LOD.tier + '|'; m.customProgramCacheKey = () => mid + name + key; m.needsUpdate = true; };
    const seen = new Set(); root.traverse((o) => { const m = o.material; if (o.isMesh && m && m.isMeshLambertMaterial && m.map === grit) seen.add(m); }); st.turf = seen.size;
    const cliff = new Map();   // where the verge breaks off steeply it is the cut's own rock, not grass: those triangles are drawn with the ground's material, a mesh for every 150 m
    root.traverse((o) => {
      const g = o.geometry; if (!o.isMesh || !o.material || o.material.map !== grit || !g.attributes.color) return; const P = g.attributes.position, C = g.attributes.color, ix = g.index, n = ix ? ix.count : P.count; let hit = 0, off = 0;
      for (let t = 0; t < n; t += 3) {
        const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2, x = P.getX(a), y = P.getY(a), z = P.getZ(a), x1 = P.getX(b) - x, y1 = P.getY(b) - y, z1 = P.getZ(b) - z, x2 = P.getX(c) - x, y2 = P.getY(c) - y, z2 = P.getZ(c) - z, nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2;
        const l = Math.hypot(nx, ny, nz); if (!l || Math.abs(ny) > 0.55 * l) continue; const top = y + Math.max(0, y1, y2) - 0.4; for (const q of [a, b, c]) if (P.getY(q) < top) { C.setXYZ(q, 0.3, 0.2, 0.13); hit++; }
        if (Math.max(0, y1, y2) - Math.min(0, y1, y2) < 0.9) continue; const k = Math.floor(Math.max(0, vrNear(x, z).i) * T.ds / 150); if (!cliff.has(k)) cliff.set(k, []);
        for (const [e, w] of [[[a, b, c], 1], [[a, c, b], -1]]) for (const q of e) cliff.get(k).push([P.getX(q), P.getY(q), P.getZ(q), nx * w / l, ny * w / l, nz * w / l]); if (ix) { ix.setX(t + 1, a); ix.setX(t + 2, a); } else { P.setXYZ(b, x, y, z); P.setXYZ(c, x, y, z); } off++;
      }
      if (hit) C.needsUpdate = true; if (off) (ix || P).needsUpdate = true;
    });
    for (const L of cliff.values()) API.ownRnd(() => {
      const b = new THREE.BufferGeometry(), put = (k, n, f) => b.setAttribute(k, new THREE.Float32BufferAttribute(L.flatMap(f), n)); put('position', 3, v => v.slice(0, 3)); put('normal', 3, v => v.slice(3)); put('color', 3, v => { const e = ramp(0.54, 0.74, PP.n2(v[0] * 0.21 + 3, v[2] * 0.21 - 8)); return [0.195 + 0.08 * e, 0.225 + 0.015 * e, 0.115 + 0.05 * e]; }); put('uv', 2, v => [v[0] / 10, -v[2] / 10]); put('steep', 1, () => 0.99);
      const o = new THREE.Mesh(b, tMat); o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o); st.cliff = (st.cliff || 0) + L.length;
    });
    seen.forEach((m) => lay(m, 'caTurf|', (s) => s.replace('#include <color_fragment>', part('vUv', -0.05, 0.02) + '\ndiffuseColor.rgb = mix( diffuseColor.rgb, diffuse * caG, caW );' + (s.includes('float slE') ? '\nslE *= 1.0 - caW;' : '') + '\n#include <color_fragment>')));   // (after the grit, whoever lays it: js/world-sled.js draws it itself, magnified six times, in place of map_fragment, and its grains' relief is not for grass)
    lay(tMat, 'caTurfGround|', (s) => s.replace('#include <color_fragment>', '#include <color_fragment>\n' + side + part('caTv', -0.03, 0.05, wildM, k / 3) + '\ncaW = max( caW, smoothstep( 0.33, 0.45, vColor.g ) ) * ( 1.0 - pkSc ) * ( 1.0 - smoothstep( 0.08, 0.45, pkSt ) );\ncaG *= mix( 1.0, caG.g * ' + f(1 / g) + ', 0.5 * ( 1.0 - caW ) * ( 1.0 - pkSc ) );\nfloat caLe = smoothstep( 0.34, 0.66, caG4.a + ( caM - 0.5 ) * 0.9 + ( caG4.g * ' + f(1 / wildM[1]) + ' - 1.0 ) * 0.5 );\ndiffuseColor.rgb *= mix( mix( vec3( ' + f(g) + ' ), caG, 0.45 + 0.55 * caW ), caG * mix( vec3( 0.96, 0.94, 0.73 ), vec3( 0.9, 1.07, 0.76 ), caLe ), 0.85 * ( 1.0 - caW ) * ( 1.0 - pkSc ) );'), { value: wild });
    root.traverse((o) => { if (o.isMesh && (o.material === tMat || seen.has(o.material)) && !o.renderOrder) o.renderOrder = 1; });   // (the ground after the trees, the houses and the cars on it: what they hide is not coloured first)
  }

  /* ---- the verge's grass, drawn blade by blade: two seamless rows of short grass from the side, a tuft from above, a spray of tall leaves from the side
     and a standing sheaf with panicles (like guinea grass, "fataque": assumed, no source says which tall grass grows here); 512 x 512 units ---- */
  const FR = { row: (k) => k * 0.125, star: [0, 0.25, 0.25, 0.5, 4, 4], fan: [0, 0.5, 0.5, 1, 4, 8], sheaf: [0.5, 0.5, 1, 1, 4, 8] };
  let fringeT = null;
  function fringeTex() {
    const q = LOD.tier === 0 ? 0.5 : 1, W = 512 * q; if (fringeT && fringeT.image.width === W) return fringeT;
    const D = new Uint8Array(W * W * 4), R = rng(8311), put = pen(D, W, q, 0.8, 0.26), tall = pen(D, W, q, 0.34, 0.74), PI = Math.PI, blade = (t) => Math.min(1, 0.4 + t * 4) * Math.sqrt(1 - t), dry = (p, a, b) => R() < p ? a + R() * b : R() * 0.05;
    for (const [y0, n, seed] of [[0, 640, 8312], [64, 560, 8313]]) {
      const hg = lattice(seed, 9, 1), b = [0, y0, 512, y0 + 64];
      for (let k = 0; k < n; k++) {
        const x = 512 * (k * 0.618034 % 1), l = (24 + 44 * R()) * (0.42 + 0.58 * hg(x / 512, 0)), a = PI / 2 + (R() - 0.5) * 1.5, c = (0.44 + 0.58 * k / n) * (0.84 + R() * 0.32);
        for (const X of x < 48 ? [x, x + 512] : x > 464 ? [x, x - 512] : [x]) put(b, X, y0 - 6, a, l, 1.05 + (k % 7) * 0.12, c, k % 8 ? 0.02 : 0.2, (k % 5 - 2) * 6);
      }
    }
    for (let k = 0; k < 150; k++) {   // the tuft from above: thin leaves from its heart to all sides, the upper ones shorter and lighter
      const t = k / 150, a = R() * TAU, r = R() * 12, l = (60 - r) * (1 - 0.5 * t) * (0.62 + R() * 0.38); tall([0, 128, 128, 256], 64 + Math.cos(a) * r, 192 + Math.sin(a) * r, a + (R() - 0.5) * 0.7, l, 1 + R() * 0.75, (0.46 + 0.52 * t) * (0.86 + R() * 0.28), dry(0.14, 0.06, 0.1), (R() - 0.5) * 20, blade);
    }
    for (let k = 0; k < 62; k++) {   // the spray from the side: thin leaves of all lengths, bowed outwards, apart from each other above the foot
      const o = ((k * 0.618034 % 1) - 0.5) * 1.7, l = (110 + R() * 128) * (1 - 0.32 * Math.abs(o)); tall([0, 256, 256, 512], 128 + o * 22 + (R() - 0.5) * 26, 254, PI / 2 - o * 0.8, l, 1.9 + R() * 1.5, (0.5 + 0.48 * k / 62) * (0.86 + R() * 0.28), dry(0.14, 0.06, 0.1), -Math.sign(o) * (6 + R() * 40), blade);
    }
    for (let k = 0; k < 22; k++) { const o = (R() - 0.5) * 0.9; tall([256, 256, 512, 512], 384 + o * 40 + (R() - 0.5) * 30, 254, PI / 2 - o, 90 + R() * 90, 1.8 + R() * 1.4, (0.5 + 0.42 * k / 22) * (0.9 + R() * 0.2), dry(0.15, 0.06, 0.1), -Math.sign(o) * R() * 30, blade); }
    for (let k = 0; k < 9; k++) {   // stems with open panicles
      const o = (k / 8 - 0.5) * 0.7 + (R() - 0.5) * 0.12, a = PI / 2 - o, l = 170 + R() * 56, x = 384 + o * 50, b = [256, 256, 512, 512]; tall(b, x, 254, a, l, 1.3, 0.86, 0.1, 0);
      for (let j = 0; j < 13; j++) { const t = 0.66 + j * 0.027, sd = j & 1 ? 1 : -1; put(b, x + Math.cos(a) * l * t, 254 + Math.sin(a) * l * t, a + sd * (0.72 - j * 0.03), 22 - j * 1.1, 1.2, 0.98, 0.13, sd * 4); }
    }
    return fringeT = cutTex(D, W, W, [[0, 0, 1, 0.125], [0, 0.125, 1, 0.25], FR.star, FR.fan, FR.sheaf], true);
  }
  function edgeGeo(lo) {   // 1.3 m of the edge along z, the road on the +x side: the turf's own blades lie out over it, their feet in the turf
    const g = new GB(true), L = 0.66, c = [0.5, 0.605, 0.4], e = [0.53, 0.64, 0.42];
    const row = (x0, y0, x1, y1, v, u) => {
      const A = [x0, y0, -L], B = [x0, y0, L], C = [x1, y1, L], E = [x1, y1, -L], u1 = u + 0.52, v0 = FR.row(v) + 0.002, v1 = v0 + 0.121;
      g.tri(A, B, C, c, c, e, [u, v0], [u1, v0], [u1, v1]); g.tri(A, C, E, c, e, e, [u, v0], [u1, v1], [u, v1]);
    };
    row(-0.16, -0.02, 0.42, 0.05, 0, 0.1); row(-0.34, -0.02, 0.16, 0.13, 1, 0.45);
    if (!lo) row(-0.52, -0.02, -0.08, 0.12, 0, 0.7);
    return litUp(g.geometry());
  }
  function verges(root, out, matV, excluded, vergeAt, st) {
    const dens = Math.min(1, LOD.dens != null ? LOD.dens : 1), lo = LOD.tier === 0, R = rng(LOOK.seed + 1301), G = caGround, w = T.w;
    const mat = API.tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), wind = mat.onBeforeCompile; mat.map = fringeTex(); mat.alphaTest = CUT; out.ownTex.push(mat.map);   // (the tufts cut out of the leaves' picture)
    mat.onBeforeCompile = (sh) => { wind(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', crisp); oneTap(sh); }; mat.customProgramCacheKey = () => lo ? 'tuftWindLeafLo' : 'tuftWindLeaf';
    const tg = new IChunks(grassGeo(LOD.tier < 2), mat, 160), tb = new IChunks(bushGeo(), matV, 160), mouths = out.cestaRob || [], step = 0.72 / Math.sqrt(dens);
    const tint = () => { const a = R(), b = R(), k = 0.86 + b * 0.18, d = a * a * a; return [k * (1 + 0.17 * d), k * 1.02, k * (0.97 - 0.2 * d)]; };   // (from green to straw)
    for (let s = 14; s < T.len - 14; s += step) {
      const i = T.idx(s), hd = Math.atan2(T.nz[i], -T.nx[i]), on = (k) => s - i * T.ds + (k * 97.3 % 1 - 0.5) * step * 1.6;   // (hd: the road's direction, the clumps' strips stand across it; on: m from the road's sample, 2 m apart: a tuft stands between them)
      for (const sd of [-1, 1]) {
        const r = [R(), R(), R(), R(), R(), R(), R(), R()], bar = sd > 0 ? T.br[i] : T.bl[i], gr = (T.hy[Math.min(T.N - 1, i + 1)] - T.hy[i - 1]) / (2 * T.ds), cut = CUTS.some(c => c[0] === sd && s - T.startS > c[1] && s - T.startS < c[2]), clump = 0.5 + 0.5 * Math.sin(s * 0.11 + sd * 1.7) * Math.sin(s * 0.043 + sd);
        const pos = (o, f = 0) => [T.px[i] + T.nx[i] * sd * o + T.tx[i] * f, T.pz[i] + T.nz[i] * sd * o + T.tz[i] * f];
        if (mouths.some(u => u[2] === sd && s > u[0] - 5 && s < u[1] + 5)) continue;
        const o0 = Math.max(w + 1.9, w + 0.75 * (bar - w) + 0.3), o1 = bar - 0.45, yv = Math.max(-0.12, G(...pos(bar - 0.7)) + 0.05 - T.hy[i]);
        for (let q = 0, m = clamp(Math.round((o1 - o0) / 1.5), 1, 4); q < m; q++) {   // before the barrier (at the verge's drawn height: World's vProf), thicker towards it
          const o = o1 - Math.pow(r[q], 1.4) * (o1 - o0); if (o1 - o0 < 0.5 || r[4 + q] > 0.8 + 0.2 * clump) continue;
          if (sd > 0 && s > T.startS + PAVE.s0 - 1 && s < T.startS + PAVE.s1 + 1 && o < PAVE.max + PAVE.w / 2 + 0.25) continue;   // (the paved footway)
          const f = on(r[q]), [x, z] = pos(o, f), n = vrNear(x, z); if (excluded(x, z) || n.dd > 0 || (n.i >= 0 && Math.abs(n.i - i) * T.ds > 30)) continue;
          const y = T.hy[i] + gr * f - 0.02 + (yv + 0.02) * clamp((o - w - 0.4) / Math.max(0.6, bar - 1.1 - w), 0, 1);
          const k = 0.45 + 0.55 * (o - o0) / (o1 - o0); tg.add(x, y - 0.05, z, r[q] * 40 % 1 * TAU, 0.9 + r[7 - q] * 0.75, (0.5 + r[7 - q] * 0.55) * k + 0.1, tint()); st.grass++;
        }
        const dr = drained.get(sd * i), wet = (o) => dr != null && o > dr - 0.12 && o < dr + DRAIN.w + 0.1;   // (nothing grows in the ditch)
        if (r[3] < 0.8 && !wet(bar + 0.5 + r[0] * r[0] * (cut ? 1.5 : 3))) {   // past it, over the ditch and the foot of the slope
          const [x, z] = pos(bar + 0.5 + r[0] * r[0] * (cut ? 1.5 : 3), on(r[1])), n = vrNear(x, z), y = G(x, z);
          if (n.dd > 0.3 && (cut || !excluded(x, z)) && caSlope(x, z) < 0.9 && y > T.hy[i] - 1.4) { tg.add(x, y - 0.08, z, r[1] * 53 % 1 * TAU, 0.75 + r[5] * 0.85, 0.4 + r[2] * 0.5, tint()); st.grass++; }
        }
        if (r[4] < 0.13 && !wet(bar + 1.1 + r[1] * 0.7)) {   // the bushes
          const [x, z] = pos(bar + (cut ? 1.1 + r[1] * 0.7 : 1.5 + r[1] * 3), on(r[2])), n = vrNear(x, z), y = G(x, z);
          if (n.dd > 1 && (cut || !excluded(x, z)) && caSlope(x, z) < 0.8 && y > T.hy[i] - 1.6) { const k = 0.8 + r[5] * 0.45; tb.add(x, y - 0.1, z, r[0] * TAU, 0.8 + r[2] * 0.7, 0.6 + r[5] * 0.5, [k, k, k * 0.95]); st.bushes++; }
        }
      }
    }
    const Q = rng(LOOK.seed + 1303);   // what grows on the cuts' edges and ledges (faces below)
    for (const [p, h, ledge] of green) {
      const a = Q(), b = Q(), c = Q(), d = Q(); if (a > [0.8, 0.26, 0.42][ledge] * Math.sqrt(dens)) continue;
      if (b < [0.05, 0.2, 0.03][ledge]) { const k = 0.8 + d * 0.4, g = ledge > 1 ? 1.6 : 1; tb.add(p[0], p[1] - 0.18, p[2], c * TAU, (0.6 + d * 0.9) * g, (0.5 + c * 0.6) * g, [k, k, k * 0.95]); st.bushes++; }
      else { tg.add(p[0], p[1] - 0.1, p[2], h + (c - 0.5) * 1.6, 0.9 + d * 0.7, 0.5 + c * 0.5, tint()); st.grass++; }
    }
    /* the soft edge: grass hangs over the asphalt's edge, where the soil is bare over the soil's; none at the junctions and along the footway */
    const E = rng(LOOK.seed + 1307), te = new IChunks(edgeGeo(lo), mat, 160), es = lo ? 1.6 : 1.12, wave = lattice(8321, Math.round(T.len / 7), 2), fine = lattice(8322, Math.round(T.len / 2.4), 2); st.edge = 0; st.tufts = 0;
    for (let s = 14; s < T.len - 14; s += es) {
      const i = T.idx(s), hd = Math.atan2(T.nz[i], -T.nx[i]), gr = (T.hy[Math.min(T.N - 1, i + 1)] - T.hy[i - 1]) / (2 * T.ds), a = s - T.startS;
      for (const sd of [-1, 1]) {
        const r = [E(), E(), E(), E(), E(), E(), E()], bar = sd > 0 ? T.br[i] : T.bl[i], f = s - i * T.ds + (r[0] - 0.5) * 0.3, at = (o) => [T.px[i] + T.nx[i] * sd * o + T.tx[i] * f, T.pz[i] + T.nz[i] * sd * o + T.tz[i] * f];
        const shut = mouths.some(u => u[2] === sd && s > u[0] - 1.2 && s < u[1] + 1.2) || (sd > 0 && a > PAVE.s0 - 2 && a < PAVE.s1 + 2), k = 0.84 + r[6] * 0.24;
        if (!shut && !excluded(...at(w + 0.5))) {
          const v = 0.65 * wave(s / T.len, sd * 0.25 + 0.25) + 0.35 * fine(s / T.len, sd * 0.25 + 0.25), [x, z] = at(r[2] > 0.05 + 1.05 * bareAt(s, sd) ? w + 0.24 - 0.42 * v : w + 0.72 - 0.3 * v);   // (over the soil where it is bare)
          te.add(x, T.hy[i] + gr * f - 0.01, z, hd + (sd > 0 ? 0 : Math.PI) + (r[3] - 0.5) * 0.44, 0.8 + r[4] * 0.5, 0.7 + r[5] * 0.7, [k, k * 0.94 + 0.05, k]); st.edge++;
        }
        for (let q = 0; q < (lo ? 0 : 4); q++) {   // tufts: few and low in the mown grass, more towards the fence, taller where the grass is left to grow and on the slope past it
          const c = [E(), E(), E(), E()], o = w + 0.7 + (bar + 2.4 - w - 0.7) * Math.pow(c[0], 0.6), [x, z] = at(o), dr = drained.get(sd * i); if (q >= LOD.tier || shut && o < bar || excluded(x, z) || dr != null && o > dr - 0.12 && o < dr + DRAIN.w + 0.1) continue;
          const n = vrNear(x, z), h = vergeAt(i, sd, o), y = h > -8 ? T.hy[i] + gr * f + h : G(x, z), t = clamp((o - w) / (bar - w), 0.2, 1.3); if (n.i >= 0 && Math.abs(n.i - i) * T.ds > 30 || y < T.hy[i] - 1.6) continue;
          if (c[2] > (q < 2 ? 0.45 : 0) + 0.6 * t) continue; const j = 0.86 + c[3] * 0.2, up = o > bar + 0.2 || bar - w > 5 && t > 0.8; tg.add(x, y - 0.03, z, c[1] * TAU, 0.45 + c[3] * 0.35 + t * 0.2 + (up ? 0.25 : 0), up ? 0.26 + c[3] * 0.36 : (0.1 + c[3] * 0.1) * (0.6 + t), c[1] < 0.12 ? [j * 1.12, j * 1.04, j * 0.86] : [j * 1.03, j * 1.05, j * 0.97]); st.tufts++;
        }
      }
    }
    /* low growth at the edge of the forest, the first ten metres behind the verge: the shared undergrowth leaves about one shrub to 80 m2 there, while in the open photos from Chamarel (Wikimedia Commons, 2020) the green before and
       under the trees is close and about knee-high (how many plants there are is not in a source); farther in and where it is steep the ground's picture has it (turf). Own random stream; in the pieces of the verge's grass and bushes: no draw call of its own */
    const F = rng(LOOK.seed + 1311); st.floor = 0;
    for (let s = 14; s < T.len - 14; s += 1.9 / dens) {
      const i = T.idx(s), a = s - T.startS;
      for (const sd of [-1, 1]) for (let q = 0; q <= LOD.tier; q++) {
        const c = [F(), F(), F(), F(), F()], o = (sd > 0 ? T.br[i] : T.bl[i]) + 1.8 + 10 * Math.pow(c[0], 1.4), f = (c[1] - 0.5) * 3, x = T.px[i] + T.nx[i] * sd * o + T.tx[i] * f, z = T.pz[i] + T.nz[i] * sd * o + T.tz[i] * f, n = vrNear(x, z);
        if (n.i < 0 || Math.abs(n.i - i) * T.ds > 30 || n.dd < 1.6 || c[2] > API.vrLCf(x, z, 1) + 0.7 * API.vrLCf(x, z, 2) || excluded(x, z) || covered(x, z, n) > 0 || CUTS.some(u => u[0] === sd && a > u[1] - 4 && a < u[2] + 4) || mouths.some(u => u[2] === sd && s > u[0] - 5 && s < u[1] + 5)) continue;
        const e = caSlope(x, z), k = 0.7 + c[4] * 0.26; if (e > 0.85) continue;
        if (c[3] < 0.13) { tb.add(x, G(x, z) - 0.15, z, c[1] * TAU, 0.65 + c[4] * 0.6, 0.5 + c[2] * 0.5, [k, k * 1.04, k * 0.95]); st.bushes++; }
        else tg.add(x, G(x, z) - 0.08, z, c[1] * TAU, 0.95 + c[3] * 0.75, 0.42 + c[4] * 0.45, [k * 0.84, k, k * 0.82]);
        st.floor++;
      }
    }
    te.addTo(root, false);
    tg.addTo(root, false); tb.addTo(root, false);
  }

  /* ---- the two car parks (def.pulls; OpenStreetMap: a surface car park of ~58 x 16 m along the road at s ~4414, a small one at the end of
     the short access road at s ~3030): the road's own asphalt texture, worn thin along its edges, white lines of bays (BAY below), laid on the builder's level plots, a way in (from the
     access roads, def.stranske: the small one's from the end of its own, the bigger one's by the map's short link from the one at s ~4368), a few cars in light paint, parked square to the road. [half the length, half the width, the
     cars' places along it, the way in: from, to along it, from, to across it, or the link's points x, z]. The surface's material is not in the source
     (OpenStreetMap, 23. 12. 2026: neither the car parks nor their access roads have a surface tag; the main road is asphalt) ---- */
  const PARKS = [[20, 7, [-13, -7.5, 4.5, 10], [2358.3, 991.2, 2371.2, 979.5, 2380.6, 965.6]], [6, 5.5, [-2.6, 2.4], [1238.9, 454.3, 1238, 455.9, 1236.4, 461.5]]],
    PARK_T = [0.78, 0.78, 0.795], PARK_RIM = 0.8, PARK_UV = 8;   // (the side roads' asphalt tone, the worn edge's width, metres of a texture tile: World.cesta's)
  const PARK_Q = [[2365.3, 967.8], [2409.2, 929.7], [2420.1, 942], [2376.1, 980.2]];   // (the bigger one's outline, OpenStreetMap)
  const PARK_CARS = [[0.92, 0.92, 0.9], [0.62, 0.74, 0.86], [0.82, 0.8, 0.7], [0.74, 0.76, 0.78]];   // (light paint only)
  // the bays (the user's choice, 23. 12. 2026: asphalt with white lines of parking bays). Their size and layout are not in the source: an
  // estimate, bays of 2.5 x 4.8 m square to the plot's long side, lines 0.1 m wide, a row along either long side of the bigger one (a lane of
  // ~5 m between them), one row of the small one along its far side; no line where the way in crosses a row
  const BAY = { w: 2.5, l: 4.8, line: 0.1, rim: 0.9, col: [0.93, 0.93, 0.9], a: 0.92 };
  function carParks(scen, root, out, pulls, st) {
    const R = rng(LOOK.seed + 1201), G = caGround, strips = root.children.filter(o => o.userData.stranska);
    // (a clone of the asphalt's material: the road's wear and its lines stay on the road's own; the edges fade by the vertices' alpha)
    const mat = out.asphaltMat.clone(); mat.transparent = true; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -4;
    const lineMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
    pulls.forEach((p, q) => {
      const [hl, hw, cars, way] = PARKS[q] || PARKS[1], hd = T.hd[p.i], c = Math.cos(hd), s = Math.sin(hd), i = p.i;
      const sd = (p.x - T.px[i]) * T.nx[i] + (p.z - T.pz[i]) * T.nz[i] > 0 ? 1 : -1, nx = -s * sd, nz = c * sd;   // (nx, nz: away from the road)
      const at = (u, v) => [p.x + c * u + nx * v, p.z + s * u + nz * v];
      const pos = [], nor = [], col = [], uv = [];
      // one convex piece of the surface (its corners x, z, alpha, red, green, blue), cut along the drawn ground's own triangles (World's 5 m
      // grid, as caGround) and laid at the height yOf gives: flat pieces across the grid's folds let the ground show through where the plot
      // meets the slope; one normal, up: no fold of the grid shows
      const { x0: gx, z0: gz } = API.VR.G, W = API.VRC, mix = (A, B, t) => A.map((v, n) => v + (B[n] - v) * t);
      const cut = (F, f) => { const O = []; F.forEach((A, n) => { const B = F[(n + 1) % F.length], a = f(A), b = f(B); if (a >= 0) O.push(A); if (a * b < 0) O.push(mix(A, B, a / (a - b))); }); return O; };
      const lay = (Q, yOf) => {
        const X = Q.map(v => (v[0] - gx) / W), Z = Q.map(v => (v[1] - gz) / W), i1 = Math.floor(Math.max(...X)), j1 = Math.floor(Math.max(...Z));
        for (let a = Math.floor(Math.min(...X)); a <= i1; a++) for (let b = Math.floor(Math.min(...Z)); b <= j1; b++) for (const k of [1, -1]) {   // (k 1: the cell's near triangle, -1: its far one)
          const fx = (v) => (v[0] - gx) / W - a, fz = (v) => (v[1] - gz) / W - b; let F = Q;
          for (const f of [k > 0 ? fx : (v => 1 - fx(v)), k > 0 ? fz : (v => 1 - fz(v)), v => k * (1 - fx(v) - fz(v))]) F = cut(F, f);
          for (let n = 2; n < F.length; n++) {
            const ar = (F[n - 1][0] - F[0][0]) * (F[n][1] - F[0][1]) - (F[n - 1][1] - F[0][1]) * (F[n][0] - F[0][0]); if (Math.abs(ar) < 1e-4) continue;
            for (const v of ar < 0 ? [F[0], F[n - 1], F[n]] : [F[0], F[n], F[n - 1]]) { pos.push(v[0], yOf(v[0], v[1]), v[1]); nor.push(0, 1, 0); col.push(v[3], v[4], v[5], v[2]); uv.push(v[0] / PARK_UV, v[1] / PARK_UV); }
          }
        }
        st.parkCells++;
      };
      // the straight edge by the road: a piece is cut along the line 0.6 m beyond the barrier (between two points of it, either end of the plot)
      const E0 = T.idx(i * T.ds - 24), E1 = T.idx(i * T.ds + 24), bar = Math.max(...Array.from({ length: E1 - E0 + 1 }, (_, k) => sd > 0 ? T.br[E0 + k] : T.bl[E0 + k])) + 0.6;
      const kx = T.px[i] + T.nx[i] * sd * bar, kz = T.pz[i] + T.nz[i] * sd * bar, side = (v) => (v[0] - kx) * nx + (v[1] - kz) * nz;
      const flat = (x, z) => G(x, z) + 0.07;
      // the plot: its corners moved in by the worn edge's width, the middle whole, a band fading out to the outline round it
      const O = cut(q ? [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([a, b]) => at(a, b)) : PARK_Q, side), n = O.length;
      const mx = O.reduce((a, v) => a + v[0] / n, 0), mz = O.reduce((a, v) => a + v[1] / n, 0);
      const E = O.map((A, k) => { const B = O[(k + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]), ex = -(B[1] - A[1]) / l, ez = (B[0] - A[0]) / l, g = (mx - A[0]) * ex + (mz - A[1]) * ez > 0 ? 1 : -1; return [ex * g, ez * g, (A[0] * ex + A[1] * ez) * g + PARK_RIM]; });   // (each edge's line, moved in)
      const I = O.map((_, k) => { const a = E[(k + n - 1) % n], b = E[k], d = a[0] * b[1] - a[1] * b[0]; return [(a[2] * b[1] - a[1] * b[2]) / d, (a[0] * b[2] - a[2] * b[0]) / d]; });
      lay(I.map(v => [...v, 1, ...PARK_T]), flat);
      for (let k = 0; k < n; k++) { const m = (k + 1) % n; lay([[...O[k], 0, ...PARK_T], [...O[m], 0, ...PARK_T], [...I[m], 1, ...PARK_T], [...I[k], 1, ...PARK_T]], flat); }
      // the way in, over the plot's edge: from the side road's strip (its height and colour) to the plot's, 4 m wide, wider at its mouth
      const [wx, wz] = way; let near = 1e9, h0 = -1e9, tone = PARK_T;
      for (const o of strips) {
        const P = o.geometry.attributes.position, C = o.geometry.attributes.color, rows = P.count / 5, mid = (r) => Math.hypot(P.getX(r * 5 + 2) - wx, P.getZ(r * 5 + 2) - wz);
        let e = -1, d = 8; for (let r = 0; r < rows; r++) if (mid(r) < d) { d = mid(r); e = r; }
        if (e < 0 || d >= near) continue;
        near = d; h0 = P.getY(e * 5 + 2); let r = e;
        if (q) { while (r > 0 && mid(r) < 7.5) r--; for (let k = (r + 1) * 5; k < (e + 1) * 5; k++) C.setXYZ(k, C.getX(r * 5 + k % 5), C.getY(r * 5 + k % 5), C.getZ(r * 5 + k % 5)); C.needsUpdate = true; }   // (the small one's road ends at the plot: its end no longer fades into the grass)
        tone = [C.getX(r * 5 + 2), C.getY(r * 5 + 2), C.getZ(r * 5 + 2)];
      }
      const pts = [], rows = []; let len = 0;
      for (let a = 0; a + 3 < way.length; a += 2) { const l = Math.hypot(way[a + 2] - way[a], way[a + 3] - way[a + 1]), m = Math.ceil(l); for (let k = a ? 1 : 0; k <= m; k++) pts.push([way[a] + (way[a + 2] - way[a]) * k / m, way[a + 1] + (way[a + 3] - way[a + 1]) * k / m, len + l * k / m]); len += l; }
      const inPlot = (v) => Math.min(...E.map(e => v[0] * e[0] + v[1] * e[1] - e[2])), dIn = (pts.find(v => inPlot(v) > 0) || pts[pts.length - 1])[2];   // (where it comes onto the plot)
      const ramp = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
      pts.forEach((v, k) => {
        const a = pts[Math.max(0, k - 2)], b = pts[Math.min(pts.length - 1, k + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ox = -(b[1] - a[1]) / l, oz = (b[0] - a[0]) / l, d = v[2];
        const w = 2 + 1.8 * ramp(dIn - 4, dIn + 0.5, d), al = ramp(0, 1.2, d) * (1 - ramp(len - 1.5, len, d)), c3 = mix(tone, PARK_T, ramp(0.5, Math.max(3, dIn), d));
        rows.push([-w, 0.7 - w, w - 0.7, w].map((o, j) => [v[0] + ox * o, v[1] + oz * o, j % 3 ? al : 0, ...c3]));
      });
      const wayY = (x, z) => { const g = flat(x, z), d = Math.hypot(x - wx, z - wz); return near < 8 ? Math.max(g, h0 + 0.02 + (g - h0 - 0.02) * ramp(2, 6.5, d)) : g; };
      for (let k = 1; k < rows.length; k++) for (let j = 0; j < 3; j++) { const Q = cut([rows[k - 1][j], rows[k - 1][j + 1], rows[k][j + 1], rows[k][j]], side); if (Q.length > 2) lay(Q, wayY); }
      const geo = new THREE.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['color', col, 4], ['uv', uv, 2]].forEach(([k, a, m]) => geo.setAttribute(k, new THREE.Float32BufferAttribute(a.slice(), m)));
      geo.computeBoundingSphere(); const me = new THREE.Mesh(geo, mat); me.receiveShadow = true; me.matrixAutoUpdate = false; root.add(me);
      // the bays' lines, in the plot's own frame (o: a corner, u: along its long side, v: across), laid as the surface is; the cars stand in bays
      const fo = q ? at(-hl, -hw) : PARK_Q[0], fu = q ? at(hl, -hw) : PARK_Q[1], fv = q ? at(-hl, hw) : PARK_Q[3], FL = Math.hypot(fu[0] - fo[0], fu[1] - fo[1]), FW = Math.hypot(fv[0] - fo[0], fv[1] - fo[1]);
      const U = [(fu[0] - fo[0]) / FL, (fu[1] - fo[1]) / FL], V = [(fv[0] - fo[0]) / FW, (fv[1] - fo[1]) / FW], fr = (a, b) => [fo[0] + U[0] * a + V[0] * b, fo[1] + U[1] * a + V[1] * b];
      const n0 = pos.length / 3, cells = st.parkCells, bays = [], nb = Math.floor((FL - 2 * BAY.rim) / BAY.w), u0 = (FL - nb * BAY.w) / 2;
      const clear = (a, b) => pts.every(v => Math.hypot(v[0] - fr(a, b)[0], v[1] - fr(a, b)[1]) > 3.2);   // (off the way in)
      for (const v0 of q ? [FW - BAY.rim - BAY.l] : [BAY.rim, FW - BAY.rim - BAY.l]) {
        const ok = [];
        for (let k = 0; k <= nb; k++) {
          const a = u0 + k * BAY.w, Q = [[a - BAY.line / 2, v0], [a + BAY.line / 2, v0], [a + BAY.line / 2, v0 + BAY.l], [a - BAY.line / 2, v0 + BAY.l]].map(([e, f]) => fr(e, f));
          ok.push(Q.every(v => inPlot(v) > -0.05) && clear(a, v0 + BAY.l / 2));
          if (ok[k]) { lay(Q.map(v => [...v, BAY.a, ...BAY.col]), (x, z) => flat(x, z) + 0.012); st.parkLines++; }
          if (k && ok[k] && ok[k - 1]) bays.push([...fr(a - BAY.w / 2, v0 + BAY.l / 2), Math.atan2(V[1], V[0])]);
        }
      }
      st.parkCells = cells; st.parkBays += bays.length;
      if (pos.length / 3 > n0) {
        const lg = new THREE.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['color', col, 4]].forEach(([k, a, m]) => lg.setAttribute(k, new THREE.Float32BufferAttribute(a.slice(n0 * m), m)));
        lg.computeBoundingSphere(); const lm = new THREE.Mesh(lg, lineMat); lm.receiveShadow = true; lm.matrixAutoUpdate = false; lm.renderOrder = 1; root.add(lm);
      }
      cars.forEach((_, k) => { if (!bays.length) return; const [x, z, a] = bays.splice(Math.min(bays.length - 1, Math.floor(bays.length * (0.08 + 0.84 * R()))), 1)[0];
        parkedCar(scen.get(x, z), x, G(x, z) + 0.08, z, a + (R() < 0.5 ? Math.PI : 0), PARK_CARS[(k + q * 2) % PARK_CARS.length], [1, 3, 0, 5][(k + q) % 4]); st.parkCars++; });
      st.parks++;
    });
  }

  /* ---- the bare earth by the asphalt (bareAt): one mesh over the verge's grass, up to ~1 m wide, its outer edge ragged and thinning out to nothing,
     the ends of a patch too; none at the side roads' mouths, the car parks and the paved footway ---- */
  function shoulder(root, out, vergeAt, excluded, st) {
    const pos = [], nor = [], col = [], idx = [], w = T.w, E = LOOK.shoulder, dI = LOD.tier === 0 ? 2 : 1, mouths = out.cestaRob || [], n1 = (x, k) => Math.sin(x * 1.9 + k) * 0.5 + Math.sin(x * 0.83 + k * 2.3) * 0.5;
    for (const sd of [-1, 1]) {
      let last = -2;
      for (let i = Math.ceil(14 / T.ds); i < T.N - 14 / T.ds; i += dI) {
        const s = i * T.ds, a = s - T.startS, bar = sd > 0 ? T.br[i] : T.bl[i], mid = w + 0.5;
        const off = mouths.some(u => u[2] === sd && s > u[0] - 1 && s < u[1] + 1) || (sd > 0 && a > PAVE.s0 - 2 && a < PAVE.s1 + 2) || excluded(T.px[i] + T.nx[i] * sd * mid, T.pz[i] + T.nz[i] * sd * mid);
        const t = off ? 0 : bareAt(s, sd); if (t < 0.02) continue;
        const wd = Math.min(bar - w - 0.3, (0.3 + 0.75 * t) * (1 + 0.4 * n1(s, sd * 2 + 3))), v = 0.92 + 0.12 * n1(s * 0.7, sd + 9), al = Math.min(1, t * 1.6);
        [[-0.05, 0], [0.04, 0.95], [wd * 0.45, 0.8], [wd, 0]].forEach(([d, A]) => { const o = w + d, y = Math.max(d < 0.45 ? 0.012 - 0.07 * Math.max(0, d) : -9, d > 0 ? vergeAt(i, sd, o) : -9);
          pos.push(T.px[i] + T.nx[i] * sd * o, T.hy[i] + y + 0.022, T.pz[i] + T.nz[i] * sd * o); nor.push(0, 1, 0); col.push(E[0] * v, E[1] * v, E[2] * v, A * al); });
        if (last === i - dI) { const b = pos.length / 3 - 8; for (let e = 0; e < 3; e++) sd > 0 ? idx.push(b + e, b + 1 + e, b + 4 + e, b + 1 + e, b + 5 + e, b + 4 + e) : idx.push(b + e, b + 4 + e, b + 1 + e, b + 1 + e, b + 4 + e, b + 5 + e); st.shoulder = (st.shoulder || 0) + T.ds * dI; }
        last = i;
      }
    }
    const geo = new THREE.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['color', col, 4]].forEach(([k, a, m]) => geo.setAttribute(k, new THREE.Float32BufferAttribute(a, m)));
    geo.setIndex(idx); geo.computeBoundingSphere();
    const me = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
    me.receiveShadow = true; me.matrixAutoUpdate = false; me.renderOrder = 1; root.add(me);
  }

  /* ---- the paved footway by the village (the user's choice, 23. 12. 2026: a narrow paved footway beside the road, level with the ground, no
     collision). OpenStreetMap has a 47 m way of paving stones on the right at s ~4389 to 4435, 5 to 6 m from the centre line, with no width:
     drawn 1.2 m wide (an estimate) along the map's line, kept between the shoulder and the barrier, on the verge's own drawn height (vergeAt);
     the stones' size and grey are an estimate too. The look only: the barrier's line, the road and its gradient are as they were ---- */
  const PAVE = { s0: 4389, s1: 4435, w: 1.2, min: 4.75, max: 5.7, tile: 0.8, way: [2401.4, 927.7, 2387.7, 941.4, 2372.4, 952.6, 2363.5, 953.6] };
  let paveT = null;
  function paveTex() {   // 0.8 m of the footway (128 px, seamless): 0.2 x 0.1 m blocks in a running bond, each its own grey, dark joints
    if (paveT) return paveT;
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(LOOK.seed + 1401);
    x.fillStyle = '#6f6c66'; x.fillRect(0, 0, S, S);
    for (let b = 0; b < 8; b++) for (let a = -1; a < 4; a++) { const g = 150 + Math.floor(r() * 44), px = ((a * 32 + (b % 2) * 16) % S + S) % S;
      x.fillStyle = `rgb(${g + 4},${g},${g - 6})`; for (const o of [0, -S]) x.fillRect(px + o + 1, b * 16 + 1, 30, 14); }
    const t = paveT = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = LOD.tier ? 4 : 1; return t;
  }
  function footway(root, out, vergeAt, st) {
    const W = PAVE.way, pts = [], i0 = T.idx(T.startS + PAVE.s0), i1 = T.idx(T.startS + PAVE.s1), pos = [], nor = [], uv = [], idx = [];
    for (let a = 0; a + 3 < W.length; a += 2) for (let k = 0; k <= 20; k++) pts.push([W[a] + (W[a + 2] - W[a]) * k / 20, W[a + 1] + (W[a + 3] - W[a + 1]) * k / 20]);
    const D = [];
    for (let i = i0; i <= i1; i++) {
      let best = 1e9, d = PAVE.max;   // (the map's line across from this point of the road)
      for (const v of pts) { const ax = v[0] - T.px[i], az = v[1] - T.pz[i], al = Math.abs(ax * Math.cos(T.hd[i]) + az * Math.sin(T.hd[i])); if (al < best) { best = al; d = ax * T.nx[i] + az * T.nz[i]; } }
      D.push(clamp(d, PAVE.min, Math.min(PAVE.max, T.br[i] - 0.1 - PAVE.w / 2)));
    }
    for (let i = i0; i <= i1; i++) {
      let d = 0, m = 0; for (let k = -4; k <= 4; k++) if (D[i - i0 + k] != null) { d += D[i - i0 + k]; m++; } d /= m;   // (no kink where the line is held in)
      for (const e of [-0.5, 0, 0.5]) { const o = d + e * PAVE.w; pos.push(T.px[i] + T.nx[i] * o, T.hy[i] + vergeAt(i, 1, o) + 0.03, T.pz[i] + T.nz[i] * o); nor.push(0, 1, 0); uv.push((e + 0.5) * PAVE.w / PAVE.tile, i * T.ds / PAVE.tile); }
      if (i > i0) { const b = (i - i0) * 3; for (const e of [0, 1]) idx.push(b - 3 + e, b - 2 + e, b + e, b - 2 + e, b + 1 + e, b + e); }
    }
    const geo = new THREE.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]].forEach(([k, a, m]) => geo.setAttribute(k, new THREE.Float32BufferAttribute(a, m)));
    geo.setIndex(idx); geo.computeBoundingSphere();
    const mat = new THREE.MeshLambertMaterial({ map: paveTex(), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }); out.ownTex.push(mat.map);
    const me = new THREE.Mesh(geo, mat); me.receiveShadow = true; me.matrixAutoUpdate = false; root.add(me);
    st.footway = +((i1 - i0) * T.ds).toFixed(1);
  }

  /* ---- the crowd fence at CP4 (the user's decision of 1. 1. 2027): the spectators stand where the builder puts them (js/world-prelaz.js, 2.4 m and more
     beyond the barrier's line), now behind a row of crowd barriers, galvanised steel, 2.5 x 1.1 m on two flat feet, its ends turned away from the road so that
     nobody drives in behind it. Drawn at every graphics level and on every race day's level; a car stops at it (def.rock: tools/chamarel-ovire.mjs takes the
     panels from st.cpFence). [the side, metres after the start line where the straight row begins, its panels, the panels of each turned end] ---- */
  const CPF = { rows: [[-1, 3989.2, 13, 2], [1, 3986.5, 10, 1]], ex: 1.8, step: 2.56 };   // (ex: metres beyond the barrier's line: behind the portal's poles; clear of the side roads at 3983 and 4016 m)
  function cpFence(scen, st) {
    const STEEL = [0.66, 0.68, 0.7], G = caGround; st.cpFence = [];
    const panel = (a, b) => {   // from a to b, [x, z]; level as in reality, on its own feet
      const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, rot = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(rot), s = Math.sin(rot), y = (G(a[0], a[1]) + G(b[0], b[1])) / 2 - 0.02, g = scen.get(x, z);
      for (const h of [0.16, 1.05]) box(g, x, y + h, z, 2.5, 0.045, 0.045, rot, STEEL, null, true);
      for (const d of [-1.23, 1.23]) { box(g, x + c * d, y, z + s * d, 0.045, 1.09, 0.045, rot, STEEL, null, true); box(g, x + c * d * 0.82, y, z + s * d * 0.82, 0.06, 0.05, 0.56, rot, STEEL, null, true); }
      for (let k = -4; k <= 4; k++) box(g, x + c * k * 0.246, y + 0.18, z + s * k * 0.246, 0.025, 0.88, 0.025, rot, STEEL, null, true);
      st.cpFence.push([a[0], a[1], b[0], b[1]]);
    };
    for (const [sd, m0, k, w] of CPF.rows) {
      const at = (m) => { const q = crAt(T.startS + m), o = sd * ((sd > 0 ? q.br : q.bl) + CPF.ex); return [q.px + q.nx * o, q.pz + q.nz * o, q.nx * sd, q.nz * sd]; }, N = [at(m0)];
      for (let m = m0; N.length <= k; m += 0.02) { const p = at(m), e = N[N.length - 1]; if (Math.hypot(p[0] - e[0], p[1] - e[1]) >= CPF.step) N.push(p); }
      for (let j = 0; j < k; j++) panel(N[j], N[j + 1]);
      for (const [e, f] of [[N[0], N[1]], [N[k], N[k - 1]]]) {   // the ends, 45 degrees outwards
        const l = Math.hypot(e[0] - f[0], e[1] - f[1]), ux = (e[0] - f[0]) / l + e[2], uz = (e[1] - f[1]) / l + e[3], u = CPF.step / Math.hypot(ux, uz);
        for (let j = 0; j < w; j++) panel([e[0] + ux * u * j, e[1] + uz * u * j], [e[0] + ux * u * (j + 1), e[1] + uz * u * (j + 1)]);
      }
    }
  }

  /* ---- the viewpoint and the cane, after the rest of the road is built ---- */
  /* ---- the rock and the walls. The island is old basalt that weathers to red-brown clay and ferralitic soil: the cuts and the steep slopes show broken
     dark rock with that earth in its joints and in whole lenses. The road authority's repair of this climb (2020-2022) held the slopes with baskets of
     broken stone (gabions), nets and anchors; where exactly is in no source, so the hairpins' wall wears them. Both pictures are the track's own, seamless,
     red never under green (the seasons' code recolours what is green) ---- */
  const lattice = (seed, nx, ny) => {   // smooth noise 0..1 over a seamless picture, nx x ny waves
    const r = rng(seed), L = []; for (let k = 0; k < nx * ny; k++) L.push(r());
    return (u, v) => { const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), i0 = i % nx, i1 = (i + 1) % nx, j0 = j % ny * nx, j1 = (j + 1) % ny * nx;
      return (L[j0 + i0] * (1 - a) + L[j0 + i1] * a) * (1 - b) + (L[j1 + i0] * (1 - a) + L[j1 + i1] * a) * b; };
  };
  const stones = (seed, nx, ny, jit) => {   // nx x ny stones over a seamless picture: at (u, v) o = [the stone, the way to its middle (2), how far off its joint]
    const r = rng(seed), X = [], Y = []; for (let k = 0; k < nx * ny; k++) { X.push(0.5 + (r() - 0.5) * jit); Y.push(0.5 + (r() - 0.5) * jit); }
    return (u, v, o) => { const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9;
      for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) { const c = (j + m + ny) % ny * nx + (i + n + nx) % nx, p = i + n + X[c] - x, q = j + m + Y[c] - y, d = p * p + q * q; if (d < a) { b = a; a = d; o[0] = c; o[1] = p; o[2] = q; } else if (d < b) b = d; }
      o[3] = Math.sqrt(b) - Math.sqrt(a); };
  };
  const picture = (W, H, f) => {
    const D = new Uint8Array(W * H * 4), c = [0, 0, 0, 1]; for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) { f((i + 0.5) / W, (j + 0.5) / H, c); D[k] = clamp(c[0], 0, 1) * 255; D[k + 1] = clamp(Math.min(c[0], c[1]), 0, 1) * 255; D[k + 2] = clamp(c[2], 0, 1) * 255; D[k + 3] = clamp(c[3], 0, 1) * 255; }
    return API.ownRnd(() => { const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = LOD.tier ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; t.anisotropy = LOD.tier ? 4 : 1; t.needsUpdate = true; return t; });
  };
  const ramp = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, share = (seed, n) => { const r = rng(seed), L = []; for (let k = 0; k < n; k++) L.push(r()); return L; };
  // a height over a seamless picture of S x S points lit once and for all from above and a little from the left: L = the light on each point (1 = a plane face), O = how deep it
  // lies between its neighbours (0..1); deep: how many points one unit of the height is
  function relief(h, S, deep, W = S, side = 0.27) {   // (W: the points across where the picture is wider than high; side: how much of the light comes from the left)
    const L = new Float32Array(W * S), O = new Float32Array(W * S), M = S - 1, E = W - 1, soft = (src, r) => {   // the mean over 2r + 1 points each way
      const t = new Float32Array(W * S), d = new Float32Array(W * S), n = 2 * r + 1;
      for (let j = 0; j < S; j++) { let a = 0; for (let i = -r; i <= r; i++) a += src[j * W + (i & E)]; for (let i = 0; i < W; i++) { t[j * W + i] = a / n; a += src[j * W + ((i + r + 1) & E)] - src[j * W + ((i - r) & E)]; } }
      for (let i = 0; i < W; i++) { let a = 0; for (let j = -r; j <= r; j++) a += t[(j & M) * W + i]; for (let j = 0; j < S; j++) { d[j * W + i] = a / n; a += t[((j + r + 1) & M) * W + i] - t[((j - r) & M) * W + i]; } }
      return d;
    };
    const near = soft(h, Math.max(2, S >> 7)), far = soft(h, S >> 5);
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < W; i++, k++) {
      const x = (h[j * W + ((i + 1) & E)] - h[j * W + ((i - 1) & E)]) * deep / 2, y = (h[((j + 1) & M) * W + i] - h[((j - 1) & M) * W + i]) * deep / 2;
      L[k] = Math.max(0, 0.62 + side * x - 0.74 * y) / Math.sqrt(1 + x * x + y * y) / 0.62; O[k] = clamp((near[k] - h[k]) * 1.5 + (far[k] - h[k]) * 0.7, 0, 1);
    }
    return { L, O };
  }
  let rockT = null, gabionT = null, colT = null, matT = null;
  function rockTex() {   // ROCK metres of a cut each way: basalt as it breaks. Blocks of 0.6 to 1.1 m with plane faces, each leaning its own way, split again by finer cracks; in the deep
    // joints dark and the earth washed into them; lenses of red-brown earth with the round cores of weathered blocks left in it. The fourth channel is the height (for the relief towards the sun)
    const S = LOD.tier === 0 ? 256 : 512; if (rockT && rockT.image.width === S) return rockT;
    const big = stones(7901, 8, 9, 0.95), chip = stones(7902, 19, 27, 0.95), wide = lattice(7903, 3, 4), mid = lattice(7904, 13, 13), fine = lattice(7905, 101, 101), grit = lattice(7909, 43, 43), A = share(7906, 288), B = share(7907, 19 * 27 * 4), o = [0, 0, 0, 0], p = [0, 0, 0, 0];
    const h = new Float32Array(S * S), kind = new Float32Array(S * S * 4);
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < S; i++, n++) {
      const u = (i + 0.5) / S, v = (j + 0.5) / S, m = mid(u, v), f = fine(u, v), g = grit(u, v), w = (m - 0.5) * 0.035; big(u + w, v + w * 0.7, o); chip(u - w * 0.5, v + w * 0.8, p);
      const a = o[0] * 4, b = p[0] * 4, open = 0.1 + 0.9 * ramp(0.47, 0.66, grit(v, u) * 0.35 + mid(v, u) * 0.65);   // (a joint gapes here and is closed there)
      const deep = (1 - ramp(0.005, 0.07, o[3] + (g - 0.5) * 0.03)) * open, crack = (1 - ramp(0, 0.1, p[3])) * (B[b] < 0.6 ? 1 : 0.25) * open;
      const rock = 0.55 + (A[a] - 0.5) * 0.4 - o[1] * (A[a + 1] - 0.5) * 1.3 - o[2] * (A[a + 2] - 0.62) * 1.1 + ((B[b + 1] - 0.5) * 0.3 - p[1] * (B[b + 2] - 0.5) * 0.6 - p[2] * (B[b + 3] - 0.6) * 0.6) * 0.42 + (f - 0.5) * 0.05 + (g - 0.5) * 0.07 - deep * 0.42 - crack * 0.13;
      const earth = ramp(0.57, 0.7, wide(u, v) + (m - 0.5) * 0.42 + (g - 0.5) * 0.18 + (A[a + 3] - 0.5) * 0.04), core = B[b] < 0.22 ? ramp(0.05, 0.42, p[3]) : 0, soil = 0.36 + (m - 0.5) * 0.25 + (g - 0.5) * 0.13 + (f - 0.5) * 0.1 + core * 0.3;
      h[n] = rock + (soil - rock) * earth; kind[n * 4] = earth * (1 - ramp(0.1, 0.35, core)); kind[n * 4 + 1] = deep; kind[n * 4 + 2] = A[a + 3]; kind[n * 4 + 3] = earth > 0.5 ? 0.5 : crack;
    }
    const { L, O } = relief(h, S, S / 26); let n = 0;
    return (rockT = picture(S, S, (u, v, c) => {
      const e = kind[n * 4], d = kind[n * 4 + 1], a = kind[n * 4 + 2], m = mid(v, u), f = fine(v, u), pale = 0.5 * ramp(0.6, 0.7, grit(u, v) * 0.55 + m * 0.45) * (1 - e);   // pale: lichen and the weathered skin
      const l = (0.3 + 0.72 * Math.min(1.45, L[n])) * (1 - 0.6 * O[n]) * (0.88 + f * 0.24), rust = clamp(d * 0.9 + kind[n * 4 + 3] * 0.35 + Math.max(0, a - 0.62) * 1.1 + (m - 0.5) * 0.5, 0, 1) * (1 - e);
      const r = 0.44 + a * 0.1 + pale * 0.15, q = [r + rust * 0.02, r * 0.95 - rust * 0.02, r * 0.86 - rust * 0.06];
      for (let k = 0; k < 3; k++) c[k] = l * (q[k] + ([0.48, 0.405, 0.3][k] - q[k]) * e);
      c[3] = h[n]; n++;
    }));
  }
  // the cuts' own rock: basalt in upright columns. The one source for it is a photo of this road from 30 September 2022 (Wikimedia Commons, B104.jpg, CC BY-SA 4.0; only looked at, nothing of
  // it is in the game), taken at ~960 m: ragged ribs of 0.2 to 0.6 m, several metres tall, warm grey, some of the gaps between them deep and dark, and duller tan rock between the groups. COLS metres along the cut, ROCK up; the fourth channel is the height
  const COLS = 14, MESH = 5;   // m
  function columnTex() {
    const H = LOD.tier === 0 ? 256 : 512, W = 2 * H, N = 34; if (colT && colT.image.width === W) return colT;
    const Q = share(7971, N * 9), P = share(7972, N * 6 * 5), sway = lattice(7973, N, 5), gape = lattice(7974, N, 11), rag = lattice(7975, 61, 15), chip = lattice(7979, 43, 9), fine = lattice(7976, 191, 97), run = lattice(7977, 89, 5), wide = lattice(7978, 7, 3);
    const X = [0], h = new Float32Array(W * H), kind = new Float32Array(W * H * 3), B = new Float64Array(N + 3); for (let i = 0; i < N; i++) X.push(X[i] + 0.45 + Q[i * 9] * 1.25);
    for (let j = 0, n = 0; j < H; j++) {
      const v = (j + 0.5) / H; for (let i = 0; i <= N; i++) B[i + 1] = X[i] / X[N] + (sway((i % N + 0.5) / N, v) - 0.5) * 0.5 / N; B[0] = B[N] - 1; B[N + 2] = B[2] + 1;   // (the joints between the columns in this row)
      for (let i = 0, c = 1; i < W; i++, n++) {
        const u = (i + 0.5) / W, g0 = rag(u, v) - 0.5, k = chip(u, v), f = fine(u, v) - 0.5, z = u + (g0 * 0.2 + f * 0.07) / COLS; while (c < N + 1 && z >= B[c + 1]) c++; while (c > 0 && z < B[c]) c--;
        const w = (B[c + 1] - B[c]) * COLS, t = (z - B[c]) / (B[c + 1] - B[c]), id = (c - 1 + N) % N, a = id * 9, mass = ramp(0.5, 0.7, wide(u, v) * 0.8 + Q[a + 8] * 0.2);
        const cuts = 2 + Math.floor(Q[a + 1] * 2.6), q = v * cuts + Q[a + 2] + 0.15 * Math.sin(TAU * (v + Q[a + 3])) + (t - 0.5) * (Q[a + 4] - 0.5) * 0.5 + g0 * 0.25, b = (id * 6 + (Math.floor(q) + cuts) % cuts) * 5, r = q - Math.floor(q), across = Math.min(r, 1 - r) * ROCK / cuts, flute = run(u, v) - 0.5;   // (the piece of the column; how far off its ends, m)
        const gp = gape(((t < 0.5 ? id : (id + 1) % N) + 0.5) / N, v), g = ramp(0.5, 0.8, gp) * (1 - 0.7 * mass), d = Math.min(t, 1 - t) * w, lost = P[b + 4] < 0.24 ? P[b + 4] * 4 : 0;
        const deep = (1 - ramp(0.005, 0.025 + 0.1 * g, d)) * (0.15 + 0.85 * ramp(0.25, 0.5, gp)) * (1 - 0.6 * mass), crack = (1 - ramp(0.005, 0.04, across)) * P[b + 3] * P[b + 3];
        h[n] = 0.62 + ((P[b] - 0.5) * 0.3 + (Q[a + 7] - 0.5) * 0.3 + (t - 0.5) * w * (P[b + 1] - 0.5) * 1.5 - Math.max(0, 0.07 - d) * 0.8) * (1 - 0.65 * mass) - deep * (0.05 + 0.5 * g) - crack * 0.1 - lost * 0.2 - ramp(0.6, 0.85, k) * 0.16 + g0 * 0.2 + flute * (0.2 + 0.3 * mass) + f * 0.09;
        kind[n * 3] = Math.max(deep * (0.3 + 0.7 * g), crack * 0.5); kind[n * 3 + 1] = clamp(mass * 0.8 + ramp(0.1, 0.35, flute) * 0.45 + lost * 0.45, 0, 1); kind[n * 3 + 2] = P[b] * 0.5 + Q[a + 7] * 0.5 + g0 * 0.5;
      }
    }
    const { L, O } = relief(h, H, H / ROCK * 0.8, W, 0.2); let n = 0;
    return (colT = picture(W, H, (u, v, c) => {
      const d = kind[n * 3], e = kind[n * 3 + 1], r = 0.635 + kind[n * 3 + 2] * 0.18 + e * 0.03, l = (0.34 + 0.7 * Math.min(1.5, L[n])) * (1 - 0.65 * O[n]) * (1 - 0.72 * d) * (0.8 + run(v * 0.999, u) * 0.12 + fine(v, u) * 0.24);
      c[0] = l * r * (1 + 0.05 * e); c[1] = l * r * (0.965 - 0.02 * e); c[2] = l * r * (0.92 - 0.1 * e); c[3] = h[n]; n++;
    }));
  }
  // MESH metres each way of the mat on the slope at ~960 m (the same photo): tan fibre with a wire net over it, held by steel plates in a lattice, pulled in round each and bulging between
  function matTex() {
    const S = LOD.tier === 0 ? 256 : 512; if (matT && matT.image.width === S) return matT;
    const a = lattice(7981, 171, 31), b = lattice(7982, 31, 171), mid = lattice(7983, 19, 23), fold = lattice(7985, 13, 3), wide = lattice(7984, 4, 5), h = new Float32Array(S * S), way = (u, v) => { const y = v * MESH, x = u * MESH + (y < MESH / 2 ? 0 : MESH / 4); return [x % (MESH / 2) - MESH / 4, y % (MESH / 2) - MESH / 4]; };
    const wire = (u, v) => { const p = u * 34 + v * 20, q = u * 34 - v * 20; return Math.max(1 - ramp(0, 0.13, Math.abs(p - Math.round(p))), 1 - ramp(0, 0.13, Math.abs(q - Math.round(q)))); };
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < S; i++, n++) { const u = (i + 0.5) / S, v = (j + 0.5) / S, [x, y] = way(u, v); h[n] = 0.5 - 0.16 * Math.exp(-(x * x + y * y) / 0.16) + (fold(u, v) - 0.5) * 0.3 + (mid(u, v) - 0.5) * 0.05 + (a(u, v) - 0.5) * 0.03; }
    const { L, O } = relief(h, S, S / MESH * 0.7); let n = 0;
    return (matT = picture(S, S, (u, v, c) => {
      const [x, y] = way(u, v), on = (x, y) => 1 - ramp(0.86, 1.06, Math.abs(x) / 0.3 + Math.abs(y) / 0.2), plate = on(x, y), dark = Math.max(on(x - 0.03, y + 0.07), 1 - ramp(0.1, 0.4, Math.hypot(x, y * 1.3))) * 0.45, nut = 1 - ramp(0.03, 0.05, Math.hypot(x, y));
      const w = wide(u, v), l = (0.42 + 0.58 * Math.min(1.5, L[n])) * (1 - 0.6 * O[n]) * (0.76 + 0.32 * a(u, v) + 0.16 * b(u, v)) * (0.88 + 0.24 * w) * (1 - dark) + 0.05 * wire(u, v), s = 1 - 0.65 * nut + (y - x) * 0.4; n++;
      const q = [0.51 + (w - 0.5) * 0.06, 0.435 + (w - 0.5) * 0.03, 0.315 - (w - 0.5) * 0.03]; for (let k = 0; k < 3; k++) c[k] = l * q[k] + (s * [1, 0.99, 0.96][k] - l * q[k]) * plate;
    }));
  }
  function gabionTex() {   // 4 x 2 m of baskets, each 2 x 1 m, set like bricks: broken basalt of 12 to 25 cm behind the wire, dark between the stones
    const W = LOD.tier === 0 ? 256 : 512, H = W / 2; if (gabionT && gabionT.image.width === W) return gabionT;
    const st = stones(7911, 18, 9, 0.92), wide = lattice(7912, 4, 2), fine = lattice(7913, 90, 45), A = share(7914, 162), B = share(7915, 162), o = [0, 0, 0, 0], seam = (t, n, w) => { const d = Math.abs(t * n - Math.round(t * n)) / n; return ramp(0, w, d); };
    gabionT = picture(W, H, (u, v, c) => {
      st(u, v, o); const a = A[o[0]], b = B[o[0]], row = v < 0.5 ? 0 : 0.25, s = Math.min(seam(v, 2, 0.03), seam((u + row) % 1, 2, 0.015));
      const l = (0.66 + a * 0.5) * (1 - o[2] * 0.75 - o[1] * (b - 0.5) * 0.9) * (0.2 + 0.8 * ramp(0.02, 0.24, o[3])) * (0.86 + fine(u, v) * 0.28) * (0.9 + wide(u, v) * 0.2) * (0.35 + 0.65 * s), r = b > 0.82 ? 1 : 0;
      c[0] = l * (0.6 + r * 0.07); c[1] = l * (0.575 - r * 0.02); c[2] = l * (0.54 - r * 0.1);
    });
    gabionT.repeat.set(3.5 / 4, 3.5 / 2); return gabionT;   // (the wall's own scale: one turn in 3.5 m)
  }
  const ROCK = 7;   // m
  // the grit under them: the shared ground reads its small picture four to six times (a second size of it, from two sides on the steep, the sun on the pebbles); the turf and
  // the rock lie over nearly all of that here, so one read. Where the shared shader is no longer as it was, it stays whole
  const gritLite = (s) => s.replace(/float pkG = pkT\.r \*[^;]*;\s*if \( pkSt > 0\.01 \) \{[\s\S]*?\n  \}\n/, '').replace(/\n\s*pkE = \( pkT\.g[^;]*;/, '')
    .replace(/vec4 pkT = texture2D\( map, vUv \);/, '').replace(/pkW = smoothstep\([^;]*;/, 'pkW = 0.0;').replace(/\n\s*diffuseColor\.rgb \*= mix\( mix\( pkG[^;]*;/, '').replace(/\n\s*if \( pkW > 0\.0 \) \{[\s\S]*?\n  \}/, '');   // (no snow here; the grain of bare earth from the turf's picture: turf())
  // NIZKA's rock: the same pictures laid on in the same places, but a single read, from the side (or from above) the face looks to most, and no second read for
  // the sun on its relief (the picture has its own light); a cut's columns, the mat and the ledges' earth as in the full one
  // (the look-ups are 0.6 of a level sharper: 2^-0.6 = 0.65975. NIZKA's pictures have no anisotropy, so the level is worked out here: textureGrad gives the same one for more.
  // SREDNJA's have it (`aniso`), and there textureGrad alone would keep the look, for up to 15 % more of the frame's time: its look-ups stay plain)
  const GRAD = '\n#if __VERSION__ >= 300\nfloat caLv( vec2 s, vec2 x, vec2 y ) { x *= s; y *= s; return 0.5 * log2( max( max( dot( x, x ), dot( y, y ) ), 1e-12 ) ); }\n#define caTg( s, p, x, y ) textureLod( s, p, caLv( vec2( textureSize( s, 0 ) ), x, y ) - 0.6 )\n#define caDx( v ) dFdx( v )\n#define caDy( v ) dFdy( v )\n#else\n#define caTg( s, p, x, y ) texture2D( s, p, -0.6 )\n#define caDx( v ) ( v )\n#define caDy( v ) ( v )\n#endif';
  const rockLite = (k, y, aniso) => ['#include <color_fragment>',
    'float caSt = ( 1.0 - pkSc ) * smoothstep( 0.02, 0.5, pkSt ), caK = vCaL.y < 0.05 ? caSt * smoothstep( 0.78, 1.0, pkSt + ( 0.5 - caF ) * 0.6 ) : caSt;',
    // (how fast the places in the pictures change from one pixel to the next: taken before the conditions, as at their edges the neighbouring pixels have none, and the picture's level would be undefined there)
    ...(aniso ? [] : ['vec4 caP = vec4( vUv, vPkY, vCaL.x ), caPx = caDx( caP ), caPy = caDy( caP );']),
    'if ( caK > 0.0 ) {',
    '  vec3 caN = ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz;',
    '  #if __VERSION__ >= 300',
    aniso ? '  vec3 caP = vec3( vUv.x * 10.0, vPkY, vUv.y * -10.0 ); caN = normalize( caN + 3.0 * normalize( cross( dFdx( caP ), dFdy( caP ) ) ) );'
      : '  caN = normalize( caN + 3.0 * normalize( cross( caPx.xzy * vec3( 10.0, 1.0, -10.0 ), caPy.xzy * vec3( 10.0, 1.0, -10.0 ) ) ) );',
    '  #endif',
    '  float caT = step( 0.4, vCaL.y ) * step( 1.01, vSteep ) * step( vSteep, 1.11 ), caV = 0.6 * caF + 0.4 * caM; vec3 caC;',
    aniso ? '  vec2 caA = mix( mix( vec2( vUv.x * ' + k + ', vPkY * ' + y + ' ), vec2( vUv.y * ' + k + ' + 0.37, vPkY * ' + y + ' ), step( abs( caN.z ), abs( caN.x ) ) ), vUv * ' + k + ' + 0.61, step( 0.58, caN.y ) );'   // (the side it is laid on from: mixed, not chosen, or the points along the conditions' edges take their mip from a neighbour that never chose)
      : '  float caS = step( abs( caN.z ), abs( caN.x ) ), caU = step( 0.58, caN.y ); vec4 caQ = vec4( ' + k + ', ' + k + ', ' + y + ', 1.0 ), caQx = caPx * caQ, caQy = caPy * caQ; caQ *= caP;' + '\n' +   // (the side it is laid on from, or from above)
      '  #define caSide( q, o ) mix( vec2( mix( q.x, q.y + 0.37 * o, caS ), q.z ), q.xy + 0.61 * o, caU )',
    aniso ? '  if ( vCaL.y > 0.75 ) { caC = texture2D( caMat, vec2( vCaL.x, vPkY * 1.15 ) / ' + MESH.toFixed(1) + ', -0.6 ).rgb * 1.7; caK = smoothstep( 0.2, 0.75, caK ); }'
      : '  if ( vCaL.y > 0.75 ) { vec2 caE = vec2( 1.0, 1.15 ) / ' + MESH.toFixed(1) + '; caC = caTg( caMat, caP.wz * caE, caPx.wz * caE, caPy.wz * caE ).rgb * 1.7; caK = smoothstep( 0.2, 0.75, caK ); }',
    '  else {',
    aniso ? '    if ( caT > 0.0 ) { caC = texture2D( caCols, vec2( vCaL.x / ' + COLS.toFixed(1) + ', vPkY * ' + y + ' ), -0.6 ).rgb * 0.97; caK = smoothstep( 0.2, 0.75, caK ); }'
      : '    if ( caT > 0.0 ) { vec2 caE = vec2( 1.0 / ' + COLS.toFixed(1) + ', 1.0 ); caC = caTg( caCols, caQ.wz * caE, caQx.wz * caE, caQy.wz * caE ).rgb * 0.97; caK = smoothstep( 0.2, 0.75, caK ); }',
    aniso ? '    else { caC = texture2D( caRock, caA, -0.6 ).rgb; caK = smoothstep( 0.2, 0.75, caK + ( caC.r - 0.42 ) * 0.7 * ( 1.0 - caK ) ); caC *= 0.76 + 0.46 * caM; }'
      : '    else { caC = caTg( caRock, caSide( caQ, 1.0 ), caSide( caQx, 0.0 ), caSide( caQy, 0.0 ) ).rgb; caK = smoothstep( 0.2, 0.75, caK + ( caC.r - 0.42 ) * 0.7 * ( 1.0 - caK ) ); caC *= 0.76 + 0.46 * caM; }',
    '    float caZ = clamp( vSteep * 2.2 - 2.2, 0.0, 1.0 ), caWe = step( 0.2, vCaL.y ) * step( vCaL.y, 0.4 ), caOv = vCaL.y < 0.2 ? 0.25 : 0.14 * caWe, caLu = step( 0.05, vCaL.y ) * step( vCaL.y, 0.2 );',   // (caWe: the weathered layer over a cut's columns; caOv: more grass there and on the lumps)
    '    caC = mix( caC, vec3( 0.43, 0.35, 0.245 ) * ( 0.35 + 1.15 * caV ), 0.85 * smoothstep( 0.42, 0.7, caZ + ( caV - 0.5 ) * 0.9 ) * smoothstep( 0.4, 0.55, caM ) );',
    '    vec3 caO = mix( vec3( 0.4, 0.32, 0.22 ) * ( 0.3 + 1.3 * caV ), vec3( 0.29, 0.325, 0.165 ) * 1.08 * caG, smoothstep( 0.58, 0.74, 0.45 * caM + 0.55 * caF + caOv ) );',
    '    caC = mix( mix( caC, caC.g * vec3( 1.05, 1.0, 0.91 ), 0.75 * caLu ), caO, 0.9 * max( step( 1.0, vSteep ), caWe ) * smoothstep( 0.5, 0.74, caN.y + ( caV - 0.5 ) * 0.7 + 0.2 * caWe - 0.3 * caLu ) );',
    '  }',
    '  diffuseColor.rgb = mix( diffuseColor.rgb, caC * 0.82, caK );',
    '}'];
  function rocks(root, out, tMat) {
    const was = out.ownTex[0], gab = gabionTex(), U = { value: rockTex() }, cols = { value: columnTex() }, mat = { value: matTex() }, base = tMat.onBeforeCompile, k = (10 / ROCK).toFixed(4), y = (1 / ROCK).toFixed(4), lite = LOD.tier < 2; let n = 0; out.ownTex.push(gab, U.value, cols.value, mat.value);
    root.traverse((m) => { if (m.isMesh && m.material.map && m.material.map === was) { m.material.map = gab; n++; } });
    // the steep ground: the rock laid on from the side (from above where it lies flat; the shared material's own steepness), its edge ragged against the grass
    tMat.onBeforeCompile = (sh, r) => {
      base.call(tMat, sh, r); sh.fragmentShader = gritLite(sh.fragmentShader); sh.uniforms.caRock = U; sh.uniforms.caCols = cols; sh.uniforms.caMat = mat;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 caL;\nvarying vec2 vCaL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCaL = caL;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D caRock, caCols, caMat;\nvarying vec2 vCaL;' + (lite && !LOD.tier ? GRAD : '')).replace('#include <color_fragment>', (lite ? rockLite(k, y, LOD.tier > 0) : ['#include <color_fragment>',
        'float caSt = ( 1.0 - pkSc ) * smoothstep( 0.02, 0.5, pkSt ), caK = vCaL.y < 0.05 ? caSt * smoothstep( 0.78, 1.0, pkSt + ( 0.5 - caF ) * 0.6 ) : caSt;',
        'if ( caK > 0.0 ) {',
        '  vec3 caN = ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz;',
        '  #if __VERSION__ >= 300',   // (the side it is laid on from is the triangle's own, not the smoothed light's: no streaks where a steep triangle has a flat neighbour)
        '  vec3 caP = vec3( vUv.x * 10.0, vPkY, vUv.y * -10.0 ); caN = normalize( caN + 3.0 * normalize( cross( dFdx( caP ), dFdy( caP ) ) ) );',
        '  #endif',
        '  float caX = step( abs( caN.z ), abs( caN.x ) ), caUp = step( 0.58, caN.y );',   // (one read from the side the ground faces most, not a blend of three: a condition round a read does not spare it on every computer)
        '  vec2 caA = mix( vec2( mix( vUv.x * ' + k + ', vUv.y * ' + k + ' + 0.37, caX ), vPkY * ' + y + ' ), vUv * ' + k + ' + 0.61, caUp ); float caLu = step( 0.05, vCaL.y ) * step( vCaL.y, 0.2 ); caA *= 1.0 - 0.4 * caLu;',   // caLu: a crag or a fallen stone, whole blocks of it
        '  float caT = step( 0.4, vCaL.y ) * smoothstep( 1.005, 1.015, vSteep ) * ( 1.0 - smoothstep( 1.06, 1.16, vSteep ) );',   // (the columns of a cut, below)
        '  float caD = 1.0 - smoothstep( 45.0, 70.0, 1.0 / gl_FragCoord.w ), caV = texture2D( caRock, caQ * 2.7 + 0.2 ).a, caZ = clamp( vSteep * 2.2 - 2.2, 0.0, 1.0 ); vec3 caC = vec3( 0.0 );',   // caD: how near (the relief further off is smaller than a pixel); caZ: 1 at the foot of a flow, on the ledge of the one below (faces())
        '  float caWe = step( 0.2, vCaL.y ) * step( vCaL.y, 0.4 ), caOv = vCaL.y < 0.2 ? 0.25 : 0.06 * caWe;',   // caWe: the weathered layer over a cut's columns; caOv: more grass there and on the lumps
        '  if ( caT >= 1.0 || vCaL.y > 0.75 ) caK = smoothstep( 0.2, 0.75, caK ); else {',   // (the plain rock not where the columns or the mat hide it)
        '  vec4 caC4 = texture2D( caRock, caA, -0.6 ); caC = mix( caC4.rgb, caC4.g * vec3( 1.05, 1.0, 0.91 ), 0.75 * caLu );',
        '  caK = smoothstep( 0.2, 0.75, caK + ( caC.r - 0.42 ) * 0.7 * ( 1.0 - caK ) );',
        '  caC *= 0.76 + 0.46 * caM;',
        '  #if NUM_DIR_LIGHTS > 0',
        '  vec3 caS = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz * 0.009;',
        '  if ( caUp < 1.0 && caD > 0.0 ) caC *= clamp( 1.0 + 2.6 * caD * ( caC4.a - texture2D( caRock, caA + vec2( mix( caS.x, -caS.z, caX ), caS.y ), -0.6 ).a ), 0.62, 1.7 );',
        '  #endif',
        '  }',
        // the columns of a cut (faces()): vCaL.x the metres along it, .y 0.5 on its rock, 1 under the mat; each lit from the side the sun stands on
        '  if ( caT > 0.0 && vCaL.y <= 0.75 ) {',
        '    vec2 caU = vec2( vCaL.x / ' + COLS.toFixed(1) + ', vPkY * ' + y + ' ); vec4 caJ = texture2D( caCols, caU, -0.6 ); float caH = 1.0;',
        '    #if NUM_DIR_LIGHTS > 0',
        '    vec3 caW = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 caR = normalize( caN.xz + 1e-4 );',
        '    if ( caD > 0.0 ) caH = clamp( 1.0 + 2.2 * caD * ( caJ.a - texture2D( caCols, caU + vec2( ( caW.x * caR.y - caW.z * caR.x ) * 0.008, caW.y * 0.012 ), -0.6 ).a ), 0.55, 1.6 );',
        '    #endif',
        '    caC = mix( caC, caJ.rgb * caH * ( 0.72 + 0.5 * caV ), caT );',
        '  }',
        '  caC = mix( caC, vec3( 0.43, 0.35, 0.245 ) * ( 0.35 + 1.15 * caV ), 0.85 * smoothstep( 0.42, 0.7, caZ + ( caV - 0.5 ) * 0.9 ) * smoothstep( 0.4, 0.55, caM ) );',
        '  vec3 caO = mix( vec3( 0.4, 0.32, 0.22 ) * ( 0.3 + 1.3 * caV ), vec3( 0.29, 0.325, 0.165 ) * 1.08 * caG, smoothstep( 0.42, 0.54, 0.45 * caM + 0.55 * caF + ( caV - 0.5 ) * 0.35 + caOv ) );',   // (what lies on a ledge: washed-down earth, and grass where it has taken hold)
        '  caC = mix( caC, caO, 0.9 * max( step( 1.0, vSteep ), caWe ) * smoothstep( 0.5, 0.74, caN.y + ( caV - 0.5 ) * 0.7 + 0.2 * caWe - 0.3 * caLu ) );',
        '  if ( vCaL.y > 0.75 ) caC = texture2D( caMat, vec2( vCaL.x, vPkY * 1.15 ) / ' + MESH.toFixed(1) + ', -0.6 ).rgb * 1.7;',
        '  diffuseColor.rgb = mix( diffuseColor.rgb, caC * 0.82, caK );',
        '}']).join('\n')).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + 'float caBo = vCaL.y < 0.05 ? caSt : caK;\nif ( caBo > 0.0 ) {\nfloat caS = smoothstep( 0.0, 1.0, reflectedLight.directDiffuse.g / max( reflectedLight.indirectDiffuse.g, 0.001 ) ); reflectedLight.indirectDiffuse += directionalLights[ 0 ].color * max( 0.0, ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).y ) * vec3( 0.47, 0.43, 0.41 ) * ( 1.0 - 0.5 * caS ) * caBo * diffuseColor.rgb;\n}');   // (a face in the shade still has the sunlit ground before it, which throws light back; less of it under rain clouds, hardly any from the low evening sun)
    };
    tMat.customProgramCacheKey = () => lite ? 'pkGroundRockLo' + LOD.tier : 'pkGroundRock'; return n;
  }

  // a rock as it breaks: how far its surface lies from the middle in the direction (x, y, z) when n planes have cut it
  const hewn = (seed, n, low = 0.72) => {
    const R = rng(seed), P = []; for (let k = 0; k < n; k++) { const y = 1 - 2 * (k + 0.5) / n, a = k * 2.39996 + R() * 0.9, q = Math.sqrt(1 - y * y); P.push([Math.cos(a) * q, y + (R() - 0.5) * 0.3, Math.sin(a) * q, low + R() * (1.02 - low)]); }
    return (x, y, z) => { let r = 1.14; for (const [a, b, c, d] of P) { const q = x * a + y * b + z * c; if (q > 0.01 && d < r * q) r = d / q; } return r; };
  };
  function basaltPic(out) {   // basalt weathered in the open: plane faces with worn edges, a few cracks with earth and moss in them, pits, pale lichen in patches
    const S = LOD.tier === 0 ? 128 : 256, face = stones(8204, 5, 5, 1), split = stones(8205, 3, 4, 0.9), mid = lattice(8202, 9, 9), pit = lattice(8203, 41, 41), fine = lattice(8206, 97, 97), A = share(8207, 100), o = [0, 0, 0, 0], p = [0, 0, 0, 0], h = new Float32Array(S * S), crack = new Float32Array(S * S);
    for (let j = 0, n = 0; j < S; j++) for (let i = 0; i < S; i++, n++) {
      const u = (i + 0.5) / S, v = (j + 0.5) / S, m = mid(u, v), w = (m - 0.5) * 0.06, f = fine(u, v); face(u + w, v - w, o); split(u - w, v + w, p); const a = o[0] * 4;
      crack[n] = (1 - ramp(0, 0.05, p[3])) * ramp(0.3, 0.6, mid(v, u));
      h[n] = 0.5 + (A[a] - 0.5) * 0.3 - o[1] * (A[a + 1] - 0.5) * 0.9 - o[2] * (A[a + 2] - 0.5) * 0.9 + (m - 0.5) * 0.15 + (f - 0.5) * 0.07 - 0.12 * ramp(0.4, 0.25, pit(u, v)) - crack[n] * 0.35;
    }
    const { L, O } = relief(h, S, S / 30); let n = 0;
    const pic = API.ownRnd(() => picture(S, S, (u, v, c) => {
      const f = fine(v, u), q = mid(v, u), li = ramp(0.6, 0.65, q * 0.55 + pit(v, u) * 0.45), e = crack[n] * 0.8, l = (0.3 + 0.72 * Math.min(1.45, L[n])) * (1 - 0.65 * O[n]) * (0.86 + f * 0.28), r = 0.57 + (mid(u, v) - 0.5) * 0.22 + li * 0.17;
      c[0] = l * (r + (0.44 - r) * e); c[1] = l * (r * 0.965 + (0.4 - r) * e); c[2] = l * (r * (0.89 - li * 0.05) + (0.24 - r) * e); n++;
    }));
    out.ownTex.push(pic); return pic;
  }

  /* ---- the loose boulders in the grass (the shared pass's, at their places): basalt weathered round, pitted, with pale lichen on it, a fifth smaller and sunk into the ground ---- */
  function boulders(root, pic, st) {
    const lo = LOD.tier === 0, ref = API.ownRnd(() => API.btPlantGeo(2)), was = root.children.filter(m => m.isInstancedMesh && m.count && same(m.geometry, ref)); st.boulders = 0;
    if (!was.length) return;
    const mat = API.ownRnd(() => new THREE.MeshLambertMaterial({ map: pic }));
    // a ball of 20 (d + 1)^2 triangles, its corners shared, cut by planes and worn; the picture laid on from above, slanting down the sides
    const ball = API.ownRnd(() => new THREE.IcosahedronGeometry(1, lo ? 1 : 3)).attributes.position, cut = hewn(7961, 15), key = new Map(), pos = [], uv = [], index = [];
    for (let k = 0; k < ball.count; k++) {
      const x = ball.getX(k), y = ball.getY(k), z = ball.getZ(k), id = [x, y, z].map(q => Math.round(q * 1e3)).join();
      if (!key.has(id)) { const d = 1.16 * cut(x, y, z) + 0.05 * Math.sin(x * 3.1 + z * 1.7 + 0.6) + 0.03 * Math.sin(z * 6.1 + y * 3.7) + 0.02 * Math.sin(x * 9.3 - z * 7.1);
        key.set(id, pos.length / 3); pos.push(x * d * 0.58, 0.14 + y * d * 0.42, z * d * 0.47); uv.push(x * 0.45 + y * 0.21, z * 0.45 - y * 0.17); }
      index.push(key.get(id));
    }
    const unit = API.ownRnd(() => new THREE.BufferGeometry()); unit.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); unit.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); unit.setIndex(index); unit.computeVertexNormals();
    for (const m of was) {
      const g = API.ownRnd(() => new THREE.BufferGeometry()), a = m.instanceMatrix.array; for (const k in unit.attributes) g.setAttribute(k, unit.attributes[k]);
      g.setIndex(unit.index); g.boundingSphere = m.geometry.boundingSphere.clone(); m.geometry = g; m.material = mat;
      for (let k = 0; k < m.count; k++) for (const q of [0, 1, 2, 4, 5, 6, 8, 9, 10]) a[k * 16 + q] *= 0.8;
      m.instanceMatrix.needsUpdate = true; st.boulders += m.count;
    }
  }

  /* ---- the village. The houses' outlines are the open building data along the road (Overture Maps Foundation, buildings 2026-12-16.0, ODbL: OpenStreetMap and
     Microsoft's footprints read from aerial pictures), split into right-angled parts; the game's road is wider than the real one, so those that would stand on it
     are moved straight out, past the barrier. The data holds no heights, roofs or colours: the storeys, the flat concrete slabs, the few sheet-iron roofs and
     the plaster's tones are an estimate (the island has built in concrete since the 1960 cyclones); no name, no sign ---- */
  // [storeys, roof (0 a slab, 1 sheet iron), tone, then x, z, length, width, heading of every part]
  const HOMES = [
    [1, 0, 0, 1212.5, 429.2, 9.7, 8.4, 0.74], [1, 0, 1, 1226, 444.2, 24.4, 11, 2.3, 1224.8, 428, 9.3, 5.4, 2.3, 1226.9, 432.4, 5.6, 3.5, 2.3],
    [2, 0, 2, 1208.1, 461, 13.9, 7.6, -0.82], [1, 1, 0, 1197.3, 475.1, 4.6, 3.7, 1.33], [1, 1, 3, 1343.6, 482.9, 11.2, 6.2, -1.31],
    [1, 1, 1, 1399.4, 523, 6.3, 4.8, -0.18], [1, 0, 0, 1547.8, 499.2, 14, 4.8, -1.92, 1553.3, 501.4, 6.1, 4, -1.92, 1543.2, 497.7, 7.9, 3, -1.92],
    [1, 0, 4, 1561.6, 496.7, 9.4, 7.6, 1.14], [1, 1, 2, 1556.2, 507.9, 7.1, 3.8, -1.85], [1, 0, 0, 1564.9, 507.5, 8.4, 7.7, 1.15],
    [1, 1, 1, 1456.9, 640.6, 5.1, 4.4, -1.7], [1, 0, 2, 1582.2, 733.3, 7.9, 4.2, -1.35], [1, 0, 0, 1746.8, 658, 7.5, 4.9, 1.78],
    [1, 0, 3, 1703.3, 753.2, 6.3, 7.2, 0.51, 1698.8, 748.6, 6, 3.6, 0.51], [1, 0, 1, 1758.8, 670.7, 21.1, 8.5, -2.65],
    [1, 0, 0, 1712.2, 768.9, 18.6, 16.8, -2.45, 1701.4, 777, 8.7, 9.3, -2.45, 1695.5, 768, 8.4, 5.4, -2.45], [1, 1, 4, 1759.4, 699.3, 8, 6.3, -0.99],
    [2, 0, 2, 1768.7, 683.6, 22.8, 8.6, -1.08], [1, 0, 0, 1715.5, 788.7, 9.4, 9.2, -2.42], [1, 0, 1, 1722.9, 780.5, 12.1, 10.6, 2.24],
    [2, 0, 2, 1707.2, 801.3, 11.8, 9.3, 0.53], [1, 0, 0, 1714.4, 833.2, 9, 8.7, 2.31], [1, 1, 3, 1723.4, 832.3, 5.1, 4.4, 0.25],
    [1, 0, 1, 1737, 819.1, 10.2, 4.1, 2.26], [1, 0, 0, 1786.6, 850.5, 11, 12.9, 2.15, 1784.4, 859, 5.6, 7.3, 2.15], [1, 1, 4, 1852.6, 782, 5.9, 4.9, 2.22],
    [2, 0, 2, 1864.3, 792, 20.7, 9.6, 2.03, 1867.6, 800.2, 9, 3.5, 2.03, 1873.6, 789.5, 4.5, 5, 2.03], [1, 1, 0, 1840.6, 847.8, 4.9, 4.7, 1.69],
    [1, 1, 1, 1916.7, 824.2, 4.5, 4.3, 1.86], [1, 0, 2, 1901.6, 841.4, 11.9, 5.6, -2.83, 1903.1, 846.7, 5.9, 3.7, -2.83], [1, 0, 0, 1866.1, 859.6, 9.6, 5, 1.58],
    [1, 0, 3, 1840.7, 871.5, 7.3, 5.3, 0.03], [1, 0, 1, 1855.1, 864.5, 11.6, 7.6, -1.59], [1, 1, 0, 1856.3, 872.8, 6.4, 4.1, -3.12],
    [1, 1, 4, 1867.2, 870.9, 10.6, 6.2, 1.6, 1872.2, 873.5, 5.6, 3.9, 1.6], [1, 0, 2, 1856.5, 883.8, 8.1, 7, -0.04], [1, 1, 0, 1845.5, 891.1, 7.2, 3.6, -1.55],
    [1, 0, 1, 1870.3, 884.6, 11.9, 4.8, -1.68], [1, 0, 2, 1856.6, 891.4, 7.8, 7, -3.09], [1, 1, 0, 1873.5, 892.4, 4.8, 3.5, 2.84],
    [1, 1, 3, 1855, 908.7, 11.2, 8.6, -0.03], [2, 0, 1, 1846.2, 962.3, 17.6, 10.4, -2.59], [1, 0, 0, 2072.3, 1054.7, 15.9, 9.8, 1.75],
    [1, 0, 4, 2321.2, 1007, 9, 5.7, -2.04], [2, 0, 2, 2434.4, 869.8, 12.3, 8.6, -1.02]
  ];
  const TONES = [[1.38, 1.16, 1.05], [1.38, 1.1, 0.84], [0.94, 0.84, 0.79], [1.28, 0.94, 0.62], [1.25, 0.86, 0.72]], SLAB = [0.6, 0.57, 0.54], IRON = [[0.7, 0.66, 0.65], [0.52, 0.28, 0.22], [0.36, 0.44, 0.37], [0.44, 0.5, 0.56]], PANE = [0.2, 0.2, 0.21], FRAME = [1.1, 0.98, 0.9], WOOD = [0.36, 0.24, 0.16];
  // the walls' and the roofs' own picture (metres in uv; hk: what it is, the metres down from the top): plaster with the rain's streaks and red earth at its foot,
  // a slab dark with weather, ribbed iron with rust, a wall of basalt stones
  const homeMat = (out) => {
    const A = [lattice(8101, 5, 5), lattice(8102, 11, 11), lattice(8103, 23, 23), lattice(8104, 51, 51)], B = stones(8105, 8, 12, 0.92), K = stones(8107, 5, 5, 0.9), tone = share(8106, 96), o = [0, 0, 0, 0];
    const pic = picture(256, 256, (u, v, c) => {   // the weather's clouds, the stones' tone and joints (blue), a slab's cracks (alpha)
      B(u, v, o); c[0] = c[1] = A[0](u, v) * 0.36 + A[1](u, v) * 0.3 + A[2](u, v) * 0.2 + A[3](u, v) * 0.14; c[2] = (0.5 + 0.5 * tone[o[0]]) * (0.25 + 0.75 * ramp(0.02, 0.2, o[3])); K(u, v, o); c[3] = ramp(0.004, 0.03, o[3]);
    });
    const mat = new THREE.MeshLambertMaterial({ map: pic, vertexColors: true }); out.ownTex.push(pic);
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 hk;\nvarying vec2 vHk;\nvarying vec3 vCaP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHk = hk;').replace('#include <project_vertex>', '#include <project_vertex>\nvCaP = mvPosition.xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHk;\nvarying vec3 vCaP;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', ['#include <color_fragment>',
        'float caL = 1.0, caU = 0.03; vec2 caD = vec2( 0.0 );',   // the sun on the relief; a picture point's width in metres; the relief's slope along u and v
        '#if __VERSION__ >= 300',
        'caU = max( fwidth( vUv.x ), fwidth( vUv.y ) );',
        '#endif',
        'if ( vHk.x > 0.5 ) {',
        '  float caA = texture2D( map, vUv * 0.13 ).r, caB = texture2D( map, vUv * 0.61 + 0.3 ).r;',
        '  if ( vHk.x < 1.5 ) {',   // plaster
        '    if ( vHk.x > 1.2 ) {',   // 1.4: left unplastered, hollow blocks 40 x 20 cm, half over half
        '      vec2 caM = vUv / vec2( 0.4, 0.2 ); caM.x += 0.5 * mod( floor( caM.y ), 2.0 ); vec2 caG = min( fract( caM ), 1.0 - fract( caM ) ) * vec2( 0.4, 0.2 );',
        '      diffuseColor.rgb *= ( 0.84 + 0.3 * fract( sin( dot( floor( caM ), vec2( 12.99, 78.23 ) ) ) * 437.58 ) ) * ( 1.0 - 0.34 * ( 1.0 - smoothstep( 0.004, 0.012 + caU * 0.6, min( caG.x, caG.y ) ) ) * clamp( 1.5 - caU * 9.0, 0.0, 1.0 ) );',
        '    }',
        '    float caS = smoothstep( 1.7, 0.0, vHk.y ) * smoothstep( 0.42, 0.62, texture2D( map, vec2( vUv.x * 0.4, vUv.y * 0.03 + 0.7 ) ).r );',
        '    diffuseColor.rgb *= ( 0.88 + 0.17 * caA + 0.1 * caB ) * ( 1.0 - 0.27 * caS );',
        '    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.52, 0.35, 0.25 ), 0.42 * smoothstep( 0.8, 0.0, vUv.y + ( caB - 0.5 ) * 0.9 ) );',
        '  } else if ( vHk.x < 2.8 ) {',   // a flat roof: raw concrete 2.0, strips of roofing felt 2.2, painted 2.4, a small slab 2.7; dirt along the upstand, dried puddles, cracks
        '    float caK = vHk.x - 2.0, caE = 1.0 - smoothstep( 0.0, 0.7, vHk.y + ( caB - 0.5 ) * 0.9 );',
        '    diffuseColor.rgb *= ( 0.88 + 0.24 * caB ) * mix( 1.0, 0.72, smoothstep( 0.4, 0.74, caA * 0.66 + caB * 0.34 ) ) * ( 0.93 + 0.07 * smoothstep( 0.0, 0.035, abs( caA - 0.5 ) ) );',
        '    if ( caK > 0.1 && caK < 0.3 ) diffuseColor.rgb *= ( 0.92 + 0.16 * fract( floor( vUv.y ) * 0.618 + 0.3 ) ) * ( 1.0 - 0.34 * ( 1.0 - smoothstep( 0.035, 0.035 + caU, fract( vUv.y ) ) ) * clamp( 1.3 - caU * 8.0, 0.0, 1.0 ) );',
        '    else diffuseColor.rgb *= 1.0 - ( caK > 0.6 ? 0.0 : caK > 0.3 ? 0.14 : 0.3 ) * ( 1.0 - texture2D( map, vUv * 0.06 + 0.17 ).a ) * smoothstep( 0.46, 0.6, texture2D( map, vUv * 0.045 + 0.4 ).r );',
        '    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.23, 0.215, 0.17 ), 0.6 * caE );',
        '  } else if ( vHk.x < 3.8 ) {',   // sheet iron: a rib every 26 cm, sheets 78 cm wide, their laps, rust where they meet (3.0 sound to 3.6 old)
        '    float caT = fract( vUv.x / 0.26 ), caF = clamp( 1.4 - caU * 9.0, 0.0, 1.0 ), caJ0 = floor( vHk.y / 2.6 ), caY = vHk.y - 2.6 * caJ0, caX0 = floor( vUv.x / 0.78 );',
        '    float caH = fract( sin( caX0 * 12.99 + caJ0 * 78.23 ) * 437.58 ), caJ = step( 0.5, caJ0 ) * ( 1.0 - smoothstep( 0.03, 0.06 + caU, caY ) ), caX = 1.0 - smoothstep( 0.02, 0.05 + caU, vUv.x - 0.78 * caX0 );',
        '    float caW = clamp( caU * 3.0, 0.06, 0.16 ), caI = 0.1 + 2.0 * caW; caD.x = caF * pow( 0.06 / caW, 0.6 ) * ( smoothstep( 0.0, caW, caT ) - smoothstep( caW, 2.0 * caW, caT ) - smoothstep( caI, caI + caW, caT ) + smoothstep( caI + caW, caI + 2.0 * caW, caT ) );',
        '    diffuseColor.rgb *= ( 0.86 + 0.24 * caB ) * ( 0.9 + 0.2 * caH ) * ( 1.0 - 0.38 * caJ ) * ( 1.0 - 0.25 * caX * caF );',
        '    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.42, 0.25, 0.17 ) * ( 0.8 + 0.4 * caB ), 0.7 * smoothstep( 0.5, 0.74, caA * 0.6 + caB * 0.32 + 0.13 * step( 0.5, caJ0 ) * ( 1.0 - smoothstep( 0.0, 0.5, caY ) ) + ( vHk.x - 3.3 ) * 0.45 ) );',
        '  } else if ( vHk.x < 4.5 ) {',   // basalt stones
        '    vec2 caV = vUv * vec2( 0.3, 0.29 ) + 0.17 * ( vec2( texture2D( map, vUv * 0.19 ).r, texture2D( map, vUv * 0.19 + 0.47 ).r ) - 0.5 ), caE = vec2( 0.005, 0.0 );',
        '    caD = 0.9 * vec2( texture2D( map, caV + caE.xy ).b - texture2D( map, caV - caE.xy ).b, texture2D( map, caV + caE.yx ).b - texture2D( map, caV - caE.yx ).b );',
        '    diffuseColor.rgb *= 0.3 + 1.15 * texture2D( map, caV ).b;',
        '  } else if ( vHk.x < 4.9 ) {',   // 4.7: upright boards
        '    float caT = vUv.x / 0.17, caG = min( fract( caT ), 1.0 - fract( caT ) ) * 0.17;',
        '    diffuseColor.rgb *= ( 0.8 + 0.36 * fract( sin( floor( caT ) * 12.99 ) * 437.58 ) ) * ( 0.76 + 0.48 * texture2D( map, vec2( vUv.x * 1.7, vUv.y * 0.09 ) ).g ) * ( 1.0 - 0.42 * ( 1.0 - smoothstep( 0.003, 0.01 + caU * 0.6, caG ) ) );',
        '  } else if ( vHk.x < 5.5 ) {',   // a tank with its rings 5.0, trim and gutters 5.3
        '    diffuseColor.rgb *= ( 0.9 + 0.2 * caB ) * ( vHk.x < 5.2 ? 1.0 - 0.2 * smoothstep( 0.55, 0.95, sin( vHk.y * 25.0 ) ) : 1.0 );',
        '  } else if ( vHk.x < 6.2 ) {',   // louvred panes, dark under the lintel
        '    diffuseColor.rgb *= ( 1.0 + clamp( 1.5 - caU * 14.0, 0.0, 1.0 ) * ( 0.9 * smoothstep( 0.1, 0.95, fract( vHk.y / 0.14 ) ) - 0.4 ) ) * mix( 0.42, 1.0, smoothstep( 0.0, 0.34, vHk.y ) );',
        '  } else diffuseColor.rgb += vec3( 0.04, 0.06, 0.09 ) * ( 0.4 + caA ) * ( 1.0 - 0.6 * smoothstep( 0.8, 0.95, fract( vUv.x / 0.16 ) ) );',   // a collector's glass
        '}',
        '#if __VERSION__ >= 300 && NUM_DIR_LIGHTS > 0',
        'vec3 caP0 = dFdx( vCaP ), caP1 = dFdy( vCaP ), caN = normalize( cross( caP0, caP1 ) ), caSun = directionalLights[ 0 ].direction; vec2 caU0 = dFdx( vUv ), caU1 = dFdy( vUv );',
        'float caQ = sign( caU0.x * caU1.y - caU1.x * caU0.y ); vec3 caSu = ( caP0 * caU1.y - caP1 * caU0.y ) * caQ, caSv = ( caP1 * caU0.x - caP0 * caU1.x ) * caQ;',
        'caL = clamp( 1.0 - ( caD.x * dot( caSu, caSun ) / max( length( caSu ), 1e-7 ) + caD.y * dot( caSv, caSun ) / max( length( caSv ), 1e-7 ) ) / max( dot( caN, caSun ), 0.3 ), 0.35, 1.7 );',
        '#endif'].join('\n')).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse *= caL; reflectedLight.indirectDiffuse *= mix( 1.0, caL, 0.25 );');
    };
    mat.customProgramCacheKey = () => 'caHome3'; return mat;
  };
  function village(root, out, st, scen, church) {
    const lo = LOD.tier === 0, G = (x, z) => caGround(x, z), bins = new Map(), up = [0, 1, 0]; let b = null, sh = 0;
    const bin = (k) => { if (!bins.has(k)) bins.set(k, { position: [], normal: [], color: [], uv: [], hk: [], index: [] }); b = bins.get(k); };
    const put = (P, N, col, U, kind) => {   // four corners, counter-clockwise from outside
      const n = b.position.length / 3; for (let q = 0; q < 4; q++) { b.position.push(P[q][0], P[q][1], P[q][2]); b.normal.push(N[0], N[1], N[2]); b.color.push(col[0], col[1], col[2]); b.uv.push(U[q][0] + sh, U[q][1]); b.hk.push(kind, U[q][2]); }
      b.index.push(n, n + 1, n + 2, n, n + 2, n + 3);
    };
    const at = (F, u, v, y) => [F.x + u * F.c - v * F.s, y, F.z + u * F.s + v * F.c], frame = (x, z, a) => ({ x, z, c: Math.cos(a), s: Math.sin(a) });
    const edge = (F, u0, v0, u1, v1, y0, y1, col, kind, foot, dry) => {   // an upright face over (u0, v0)-(u1, v1), its outside on the right of the way (dry: under no edge that drips)
      const d = Math.hypot(u1 - u0, v1 - v0), nu = (v1 - v0) / d, nv = -(u1 - u0) / d, h = y1 - y0, f = foot || 0, t = dry || 0;
      put([at(F, u1, v1, y0), at(F, u0, v0, y0), at(F, u0, v0, y1), at(F, u1, v1, y1)], [nu * F.c - nv * F.s, 0, nu * F.s + nv * F.c], col, [[d, f, h + t], [0, f, h + t], [0, f + h, t], [d, f + h, t]], kind);
    };
    const round = (F, L, W, y0, y1, col, kind, foot) => { const a = L / 2, w = W / 2; edge(F, -a, -w, a, -w, y0, y1, col, kind, foot); edge(F, a, -w, a, w, y0, y1, col, kind, foot); edge(F, a, w, -a, w, y0, y1, col, kind, foot); edge(F, -a, w, -a, -w, y0, y1, col, kind, foot); };
    const under = (F, L, W, y0, y1, col, kd = 1) => { const a = L / 2, w = W / 2; edge(F, -a, -w, a, -w, y0, y1, col, kd); edge(F, a, w, -a, w, y0, y1, col, kd); edge(F, a, -w, a, w, y0, y1, col, kd, 0, 9); edge(F, -a, w, -a, -w, y0, y1, col, kd, 0, 9); };   // (the walls under a gable roof)
    const flat = (F, L, W, y, col, kind) => { const a = L / 2, w = W / 2; put([at(F, -a, -w, y), at(F, -a, w, y), at(F, a, w, y), at(F, a, -w, y)], up, col, [[0, 0, 9], [0, W, 9], [L, W, 9], [L, 0, 9]], kind); };
    const block = (F, L, W, y0, y1, col, top, kind, kindT) => { round(F, L, W, y0, y1, col, kind, 1); flat(F, L, W, y1, top || col, kindT != null ? kindT : kind); };
    // a flat roof: the slab's painted edge, an upstand k high round it, the dirt along its foot (hk: metres off it)
    const slab = (F, L, W, y, kerb, trim, col, kind) => {
      const k = lo ? 0 : kerb, a = L / 2, w = W / 2, y1 = y + 0.2, t = k > 0.06 ? 0.16 : 0.08, A = a - t, B = w - t, r = Math.min(0.75, A * 0.6, B * 0.6), cap = trim.map(c => c * 0.92);
      const lie = (q, yy, c, kd, H) => put(q.map(([u, v]) => at(F, u, v, yy)), up, c, q.map(([u, v], j) => [u + a, v + w, H[j]]), kd);
      const ring = (a0, b0, a1, b1, yy, c, kd, h0, h1) => {
        lie([[-a0, -b0], [-a1, -b1], [a1, -b1], [a0, -b0]], yy, c, kd, [h0, h1, h1, h0]); lie([[-a1, b1], [-a0, b0], [a0, b0], [a1, b1]], yy, c, kd, [h1, h0, h0, h1]);
        lie([[-a0, -b0], [-a0, b0], [-a1, b1], [-a1, -b1]], yy, c, kd, [h0, h0, h1, h1]); lie([[a1, -b1], [a1, b1], [a0, b0], [a0, -b0]], yy, c, kd, [h1, h1, h0, h0]);
      };
      round(F, L, W, y, y1 + k, trim, 1, 1); ring(a, w, A, B, y1 + k, cap, 5.3, 0.2, 0.2);
      if (k) { edge(F, A, -B, -A, -B, y1, y1 + k, cap, 5.3); edge(F, -A, -B, -A, B, y1, y1 + k, cap, 5.3); edge(F, -A, B, A, B, y1, y1 + k, cap, 5.3); edge(F, A, B, A, -B, y1, y1 + k, cap, 5.3); }
      ring(A, B, A - r, B - r, y1, col, kind, 0, r); const c = A - r, d = B - r; lie([[-c, -d], [-c, d], [c, d], [c, -d]], y1, col, kind, [r, r, r, r]);
    };
    // a roof of sheet iron, its ridge along the length, the walls' ends up to it; the ridge cap, the gables' flashing, the gutters (R: their colour, the rust 0..0.6)
    const gab = (F, L, W, y, h, ov, col, wall, R, kw = 1) => {
      const a = L / 2 + ov, w = W / 2 + ov, d = h * ov / (W / 2), l = Math.hypot(w, h + d), sl = (h + d) / w, [trim, rust, H0 = 3] = R || [col.map(c => c * 1.15), 0.25], Y = (t, o) => y + h - sl * t + o;
      for (const q of [1, -1]) {
        const nv = q * (h + d) / l, N = [-nv * F.s, w / l, nv * F.c], lay = (U, t1, ya, t0, yb, n, c, kd) => put([at(F, -q * U, q * t1, ya), at(F, q * U, q * t1, ya), at(F, q * U, q * t0, yb), at(F, -q * U, q * t0, yb)], n, c, [[0, 0, 0.2], [2 * U, 0, 0.2], [2 * U, t1 - t0, 0.2], [0, t1 - t0, 0.2]], kd);
        put([at(F, -q * a, q * w, y - d), at(F, q * a, q * w, y - d), at(F, q * a, 0, y + h), at(F, -q * a, 0, y + h)], N, col, [[0, 0, l], [2 * a, 0, l], [2 * a, l, 0], [0, l, 0]], 3 + rust);
        const E = at(F, q * L / 2, 0, y + h); put([at(F, q * L / 2, q * W / 2, y), at(F, q * L / 2, -q * W / 2, y), E, E], [q * F.c, 0, q * F.s], wall, [[W, H0, 9], [0, H0, 9], [W / 2, H0 + h, 9], [W / 2, H0 + h, 9]], kw);
        lay(a + 0.02, 0.26, Y(0.26, 0.04), 0, y + h + 0.06, N, trim, 5.3); if (lo) continue;
        for (const e of [1, -1]) {
          const u0 = e * (a - 0.13), u1 = e * (a + 0.03), A0 = at(F, u0, q * w, Y(w, 0.045)), A1 = at(F, u1, q * w, Y(w, 0.045)), B0 = at(F, u0, 0, Y(0, 0.045)), B1 = at(F, u1, 0, Y(0, 0.045)), C0 = at(F, u1, 0, Y(0, -0.14)), C1 = at(F, u1, q * w, Y(w, -0.14)), U = [[0, 0, 0.2], [0.16, 0, 0.2], [0.16, l, 0.2], [0, l, 0.2]];
          put(e * q > 0 ? [A0, A1, B1, B0] : [A1, A0, B0, B1], N, trim, U, 5.3); put(e * q > 0 ? [C1, C0, B1, A1] : [C0, C1, A1, B1], [e * F.c, 0, e * F.s], trim, U, 5.3);
        }
        lay(a, w + 0.11, Y(w, -0.09), w - 0.02, Y(w, -0.09), up, [0.13, 0.12, 0.11], 0); lay(a, w + 0.15, Y(w, -0.01), w + 0.11, Y(w, -0.01), up, trim, 5.3);
        edge(F, q * a, q * (w + 0.15), -q * a, q * (w + 0.15), Y(w, -0.13), Y(w, -0.01), trim, 5.3);
      }
    };
    const pipe = (F, u, v, nu, nv, y0, y1, col) => {   // a downpipe on a wall whose outside is (nu, nv)
      const p = (o, m) => [u + nu * o - nv * m, v + nv * o + nu * m], q = [p(0, -0.05), p(0.1, -0.05), p(0.1, 0.05), p(0, 0.05)]; for (let k = 0; k < 3; k++) edge(F, q[k][0], q[k][1], q[k + 1][0], q[k + 1][1], y0, y1, col, 5.3);
    };
    const shelf = (F, u, v, nu, nv, w, y, o, h, col) => {   // a small slab out of a wall: a window's sill, the concrete hood over it
      const p = (d, m) => [u + nu * d - nv * m, v + nv * d + nu * m], q = [p(0, -w / 2), p(0, w / 2), p(o, w / 2), p(o, -w / 2)];
      put(q.map(e => at(F, e[0], e[1], y)), up, col.map(c => c * 0.68), [[0, 1, 0.1], [w, 1, 0.1], [w, 1 + o, 0.6], [0, 1 + o, 0.6]], 2.7); edge(F, q[3][0], q[3][1], q[2][0], q[2][1], y - h, y, col.map(c => c * 0.9), 5.3);
    };
    const hole = (F, u, v, nu, nv, w, y0, y1, col, frm, hood) => {   // a window or a door on a wall: the frame, the dark pane before it; a window's sill, over some a hood
      const tu = -nv * w / 2, tv = nu * w / 2, p = (o, m) => [u + nu * o - tu * m, v + nv * o - tv * m, u + nu * o + tu * m, v + nv * o + tv * m], pane = col === PANE;
      if (frm && !lo) { const [a, c, d, e] = p(0.04, 1.16); edge(F, a, c, d, e, y0 - 0.09, y1 + 0.09, frm, 0); }
      const [a, c, d, e] = p(0.07, 1); edge(F, a, c, d, e, y0, y1, col, pane ? 6 : 0);
      if (frm && !lo) { const [f, g, h, k] = p(0.09, 0.07); edge(F, f, g, h, k, y0, y1, frm, 0); if (pane) shelf(F, u, v, nu, nv, w + 0.3, y0 - 0.06, 0.17, 0.08, frm); if (pane && hood) shelf(F, u, v, nu, nv, w + 0.5, y1 + 0.24, 0.45, 0.09, frm); }
    };
    const tub = (F, u, v, y, r, h, col) => {   // a water tank of ribbed plastic
      const n = lo ? 6 : 10, p = (k) => [u + r * Math.cos(k / n * TAU), v + r * Math.sin(k / n * TAU)], c = at(F, u, v, y + h + r * 0.3);
      for (let k = 0; k < n; k++) { const q = p(k), e = p(k + 1); edge(F, q[0], q[1], e[0], e[1], y, y + h, col, 5); }
      for (let k = 0; k < n; k += 2) put([c, ...[k + 2, k + 1, k].map(j => { const q = p(j); return at(F, q[0], q[1], y + h); })], up, col.map(q => q * 1.15), [[0, 0, 0.2], [r, 0, 0.2], [r, r, 0.2], [0, r, 0.2]], 5.3);
    };
    const sun = (x, z, y) => {   // a solar water heater: the glass towards the noon sun in the north (-z), the tank along its upper edge
      const Q = frame(x, z, 0), s = 0.38, c = 0.925, l = 1.9, y0 = y + 0.14, N = [s * Q.s, c, -s * Q.c], r = 0.27, v0 = l / 2 * c + 0.1, yc = y0 + l * s + 0.16, q = (k) => [v0 + r * Math.cos(k * TAU / 8), yc + r * Math.sin(k * TAU / 8)], one = [[0, 1, 0.2], [0, 1, 0.2], [0, 1, 0.2], [0, 1, 0.2]];
      const lid = (m, o, col, kd) => { const a = 0.95 - m, b = l / 2 - m, P = [[-a, -b], [-a, b], [a, b], [a, -b]]; put(P.map(([u, e]) => at(Q, u, e * c, y0 + (e + l / 2) * s + o)), N, col, P.map(([u, e]) => [u + 1, e + 1, 0.2]), kd); };
      lid(0, 0, [0.72, 0.7, 0.68], 5.3); lid(0.07, 0.02, [0.07, 0.09, 0.14], 6.4); edge(Q, 0.95, l / 2 * c, -0.95, l / 2 * c, y, y0 + l * s, [0.4, 0.39, 0.38], 5.3);
      for (let k = 0; k < 8; k++) { if (k === 5 || k === 6) continue; const [va, ya] = q(k), [vb, yb] = q(k + 1), m = (k + 0.5) * TAU / 8; put([at(Q, -0.85, vb, yb), at(Q, -0.85, va, ya), at(Q, 0.85, va, ya), at(Q, 0.85, vb, yb)], [-Math.cos(m) * Q.s, Math.sin(m), Math.cos(m) * Q.c], [0.86, 0.84, 0.82], one, 5.3); }
      for (const e of [1, -1]) for (const I of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) put((e > 0 ? I.slice().reverse() : I).map(k => { const [v, yy] = q(k); return at(Q, e * 0.85, v, yy); }), [e * Q.c, 0, e * Q.s], [0.7, 0.69, 0.67], one, 5.3);
    };
    let n = 0;
    HOMES.concat(REST).forEach((H, hi) => {
      const parts = []; for (let k = 3; k < H.length; k += 5) parts.push({ F: frame(H[k], H[k + 1], H[k + 4]), L: H[k + 2], W: H[k + 3] });
      const m = parts[0], wall = TONES[H[2]], S = 2.95; let y0 = -1e9, y9 = 1e9, ri = 0, rd = 1e18;
      for (let i = 0; i < T.px.length; i++) { const e = (T.px[i] - m.F.x) ** 2 + (T.pz[i] - m.F.z) ** 2; if (e < rd) { rd = e; ri = i; } }   // the road's nearest point (vrNear reaches some 55 m; the farther houses stand too)
      for (const p of parts) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const q = at(p.F, u * p.L / 2, v * p.W / 2, 0), r = vrNear(q[0], q[2]); if (r.i >= 0 && r.dd < 1) p.off = true; const y = G(q[0], q[2]); y0 = Math.max(y0, y); y9 = Math.min(y9, y); }
      if (m.off) return;
      y0 = Math.min(y0 + 0.25, y9 + 3); sh = hi * 3.7; bin(Math.floor(ri * T.ds / 260)); n++;
      const rh = rng(8120 + hi), [q1, q2, q3, q4, q5] = [rh(), rh(), rh(), rh(), rh()], kd = q1 < 0.4 ? 2 : q1 < 0.72 ? 2.2 : 2.4, trim = q4 < 0.5 ? FRAME : wall.map(c => c * 0.95);
      const top = (kd < 2.1 ? [0.57, 0.545, 0.52] : kd < 2.3 ? [0.6, 0.6, 0.595] : q2 < 0.5 ? [0.66, 0.4, 0.31] : [0.5, 0.58, 0.5]).map(c => c * (0.9 + 0.2 * q3));   // raw concrete, roofing felt, paint (assumed)
      const rx = T.px[ri] - m.F.x, rz = T.pz[ri] - m.F.z, inside = (q) => parts.some(p => { if (p.off) return false; const x = q[0] - p.F.x, z = q[2] - p.F.z; return Math.abs(x * p.F.c + z * p.F.s) < p.L / 2 && Math.abs(z * p.F.c - x * p.F.s) < p.W / 2; });
      parts.forEach((p, k) => {
        if (p.off) return; const { F, L, W } = p, N = k && L * W < 26 ? 1 : H[0], y1 = y0 + S * N - (k ? 0.25 : 0), iron = H[1] && Math.min(L, W) > 2.6;
        round(F, L + 0.16, W + 0.16, y9 - 0.4, y0, y0 - y9 > 0.9 ? [0.4, 0.37, 0.35] : wall, y0 - y9 > 0.9 ? 4 : 1);
        const F2 = L >= W ? F : { x: F.x, z: F.z, c: -F.s, s: F.c }, a2 = Math.max(L, W), w2 = Math.min(L, W);
        const skin = k && L * W < 26 && q3 < 0.6 ? 1.4 : iron && L * W < 30 && q1 < 0.55 ? 3.15 : 1, face1 = skin < 1.1 ? wall : skin > 2 ? IRON[(hi + 1) % IRON.length] : [0.62, 0.595, 0.57].map(c => c * (0.92 + 0.16 * q5));   // (not every wall is plastered: small wings of bare hollow blocks, some of the smallest houses clad in sheet iron; assumed)
        if (iron) under(F2, a2, w2, y0, y1, face1, skin); else round(F, L, W, y0, y1, face1, skin);
        if (iron) gab(F2, a2, w2, y1, w2 * 0.19, 0.4, IRON[hi % IRON.length], face1, [trim, q5 * 0.6, y1 - y0], skin);
        else { slab(F, L + 0.7, W + 0.7, y1, [0.05, 0.14, 0.22][Math.floor(q2 * 3)], trim, top, kd); if (N > 1) round(F, L + 0.24, W + 0.24, y0 + S - 0.1, y0 + S + 0.12, FRAME, 1, 1); }
        for (const e of lo ? [] : [1, -1]) { const u = e * (a2 / 2 - 0.25), v = e * w2 / 2; if (!inside(at(F2, u, v + e * 0.3, 0))) pipe(F2, u, v, 0, e, y0 - 0.1, y1 + 0.02, trim); }
        if (!k && !iron && L > 5 && W > 4.5) {   // what stands on a flat roof (assumed): a water tank, a solar water heater, the stubs of the columns for a storey to come
          const y2 = y1 + 0.2, sd = q4 < 0.5 ? 1 : -1;
          if (q3 < 0.6) tub(F, sd * (L / 2 - 1.2), W / 2 - 1.3, y2, 0.56, 1.25, q1 < 0.35 ? [0.2, 0.2, 0.21] : q1 < 0.7 ? [0.3, 0.42, 0.54] : [0.82, 0.77, 0.7]);
          if (q5 > 0.62) { const p0 = at(F, -sd * (L / 2 - 2), 0, 0); sun(p0[0], p0[2], y2); }
          if (q5 < 0.25 && !lo) for (const [e, f] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p0 = at(F, e * (L / 2 - 0.1), f * (W / 2 - 0.1), 0); block({ x: p0[0], z: p0[2], c: F.c, s: F.s }, 0.25, 0.25, y2, y2 + 0.5, SLAB, SLAB, 1, 2.7); }
        }
        // the windows of every wall that no other part covers; the door in the main part's wall towards the road
        const sides = [[0, -W / 2, 0, -1, L], [L / 2, 0, 1, 0, W], [0, W / 2, 0, 1, L], [-L / 2, 0, -1, 0, W]], face = sides.map(([, , nu, nv]) => (nu * F.c - nv * F.s) * rx + (nu * F.s + nv * F.c) * rz), front = face.indexOf(Math.max(...face));
        sides.forEach(([u, v, nu, nv, len], q) => { const c = Math.floor((len - 0.6) / 2.7); for (let f = 0; f < N; f++) for (let j = 0; j < c; j++) {
          const t = (j - (c - 1) / 2) * (len / c), au = u - nv * t, av = v + nu * t, yb = y0 + f * S; if (inside(at(F, au + nu * 0.4, av + nv * 0.4, 0))) continue;
          if (!k && !f && q === front && j === c >> 1) { hole(F, au, av, nu, nv, 1, yb, yb + 2.1, WOOD, FRAME);
            const D = { x: at(F, au + nu * 0.6, 0, 0)[0], z: 0 }, w = at(F, au + nu * 0.6, av + nv * 0.6, 0); D.x = w[0]; D.z = w[2]; D.c = nu ? -F.s : F.c; D.s = nu ? F.c : F.s; block(D, 1.9, 1, yb + 2.35, yb + 2.45, wall, SLAB, 0, 2.7); block(D, 1.5, 1.1, y9 - 0.3, yb - 0.02, SLAB, SLAB, 2.7, 2.7); }   // (the door, the slab over it, the step)
          else hole(F, au, av, nu, nv, 1.25, yb + 0.95, yb + 2.1, PANE, FRAME, hi % 3 > 0); } });
      });
    });
    st.homes = n;
    if (church) {   // the church by its outline (OpenStreetMap: a cross, the nave 21.3 x 7.5 m, two arms 5.7 m wide); white walls, a red iron roof and the small bell tower over the front as before, for want of a source
      const [x, z, hd] = church, F = frame(x, z, hd), wall = [1.36, 1.13, 1.02], roof = [0.5, 0.26, 0.2], arms = [[4.5, -5.1, 6.8, 5.7], [4.5, 5.3, 6.6, 5.7]]; let lo_ = 1e9, hi_ = -1e9;
      const base = [[F, 21.3, 7.5], ...arms.map(([u, v, L, W]) => { const p = at(F, u, v, 0); return [{ x: p[0], z: p[2], c: -F.s, s: F.c }, L, W]; })];
      for (const [f, L, W] of base) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = at(f, u * L / 2, v * W / 2, 0), y = G(p[0], p[2]); lo_ = Math.min(lo_, y); hi_ = Math.max(hi_, y); }
      const y0 = hi_ + 0.3, y1 = y0 + 5.2, D = frame(...((p) => [p[0], p[2]])(at(F, -10.65 + 1.7, 0, 0)), hd); bin('church'); sh = 0;
      base.forEach(([f, L, W], k) => { round(f, L + 0.3, W + 0.3, lo_ - 0.4, y0, [0.4, 0.37, 0.35], 4); under(f, L, W, y0, y1, wall); gab(f, L, W, y1, W * 0.42, 0.35, roof, wall, [FRAME, 0.12, 5.2]);
        if (k) { const q = k > 1 ? 1 : -1; hole(f, q * L / 2, 0, q, 0, 0.95, y0 + 1.7, y0 + 4.2, PANE, FRAME); } });
      for (const u of [-6.2, -3.2, -0.2, 9]) for (const q of [1, -1]) hole(F, u, q * 3.75, 0, q, 0.95, y0 + 1.7, y0 + 4.2, PANE, FRAME);
      under(D, 3.2, 3.2, y1, y1 + 5.4, wall); gab(D, 3.2, 3.2, y1 + 5.4, 1.5, 0.3, roof, wall, [FRAME, 0.12, 5.4]);
      for (const [nu, nv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) hole(D, nu * 1.6, nv * 1.6, nu, nv, 0.9, y1 + 3.2, y1 + 4.8, PANE, FRAME);
      hole(F, -10.65, 0, -1, 0, 1.7, y0, y0 + 2.9, WOOD, FRAME); { const p = at(F, -11.4, 0, 0); block(frame(p[0], p[2], hd), 1.5, 3, lo_ - 0.4, y0 - 0.02, SLAB, SLAB, 2.7, 2.7); }
    }
    for (const [what, x, z, hd, sd, i] of marks) if (what === 'view') {   // the viewpoint's parapet: laid of basalt stones, a coping on it
      const yy = T.hy[i] + 0.45, F = frame(x - Math.sin(hd) * sd * 4.4, z + Math.cos(hd) * sd * 4.4, hd); let y = yy; for (let u = -6; u <= 6; u += 2) for (const v of [-0.4, 0.4]) { const p = at(F, u, v, 0); y = Math.min(y, G(p[0], p[2])); }
      bin('view'); sh = 0; round(F, 11.4, 0.5, y - 0.6, yy, [0.44, 0.41, 0.39], 4); block(F, 11.6, 0.66, yy, yy + 0.12, [0.5, 0.47, 0.44], [0.62, 0.58, 0.54], 2.7, 2.7);
    }
    // the map's small things by the road (OpenStreetMap), just past the barrier: the basket at the viewpoint, the container for plastic bottles, the snack stand and the
    // juice stand that is no longer open; how they look is in no source: plain ones, no name
    const spot = (s, sd, o) => { const p = atS(s, sd, o), F = frame(p[0], p[1], p[2]), r = vrNear(p[0], p[1]); F.y = G(p[0], p[1]); F.sd = sd; bin(Math.floor(r.i * T.ds / 260)); sh = s; return r.i >= 0 && r.dd < 0.3 ? null : F; };
    { const F = spot(2898, 1, 1), g = F && scen.get(F.x, F.z); if (F) { cyl(g, F.x, F.y + 0.12, F.z, 0.27, 0.72, 8, [0.42, 0.4, 0.39], [0.12, 0.11, 0.11], 0.31); cyl(g, F.x, F.y - 0.2, F.z, 0.05, 0.4, 5, [0.3, 0.29, 0.28]); } }
    { const F = spot(3600, -1, 1.4); if (F) { block(F, 1.6, 1.2, F.y - 0.2, F.y + 1.45, [0.66, 0.62, 0.6], [0.55, 0.52, 0.5], 1, 2); hole(F, 0, 0.6, 0, 1, 1.1, F.y + 0.95, F.y + 1.25, PANE); } }
    for (const [s, open] of [[3654, 1], [3662, 0]]) { const F = spot(s, 1, 1.9); if (!F) continue; const col = open ? TONES[1] : [0.74, 0.62, 0.53], q = -F.sd;
      under(F, 2.8, 2.2, F.y - 0.3, F.y + 2.3, col, 4.7); gab(F, 3, 2.4, F.y + 2.3, 0.35, 0.3, IRON[open ? 1 : 0], col, null, 4.7); hole(F, 0, q * 1.1, 0, q, 2.1, F.y + 1.02, F.y + 2, open ? PANE : WOOD, FRAME);
      const c = at(F, 0, q * 1.32, 0); if (open) block(frame(c[0], c[2], Math.atan2(F.s, F.c)), 2.4, 0.42, F.y + 0.94, F.y + 1, WOOD, [0.5, 0.36, 0.25], 0, 0); }
    if (!bins.size) return;
    const mat = homeMat(out);
    for (const q of bins.values()) if (q.index.length) {
      const g = API.ownRnd(() => new THREE.BufferGeometry()); for (const [k, w] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2], ['hk', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(q[k], w));
      g.setIndex(q.index); g.computeBoundingSphere(); const o = new THREE.Mesh(g, mat); o.castShadow = !lo; o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o); st.home = (st.home || 0) + q.position.length / 3;
    }
  }

  /* ---- the rock cuts: the road is blasted into the mountainside (the slope works' descriptions: steep rock on one side, the ravine on the other), the
     open height model has only smooth banks there. A face of its own from 2.2 m past the barrier, 78 % of the rise high and at most 8.5 m (the camera
     behind the car sees over it in the tightest bend; up to 10.5 m in the wide bend of TALL), above it the slope back to the ground; the course, the width and the barriers stay as they are ---- */
  LOOK.noCrag = (x, z, r) => { crags.push([x, z, r / 1.35]); return true; };   // (the shared crags' places: drawn here, of the same rock as the cuts)
  LOOK.blockFar = 1e-6;   // (the shared angular blocks: the fallen stones below instead)
  function shape(sd, s0, s1) {   // where a cut stands, one value per sample of the road: its foot and its end (metres from the road's middle) and its height above the road
    const slide = (L, w, f) => L.map((_, c) => { const W = L.slice(Math.max(0, c - w), c + w + 1); return f ? f(...W) : W.reduce((a, b) => a + b, 0) / W.length; });
    const i0 = T.idx(T.startS + s0), n = T.idx(T.startS + s1) - i0 + 1, bar = sd > 0 ? T.br : T.bl, I = Array.from({ length: n }, (_, c) => i0 + c), ds = T.ds;
    const foot = slide(slide(I.map(i => Math.max(bar[i] + 2.2, 9.7)), 5, Math.max), 4);
    const bend = I.map(i => ((T.nx[i + 4] - T.nx[i - 4]) * T.tx[i] + (T.nz[i + 4] - T.nz[i - 4]) * T.tz[i]) / (8 * ds) * sd);   // (below 0 the inner side of a bend, where the lines across the road meet at -1 / bend)
    const tall = I.map((i, c) => sd === TALL[0] ? ramp(TALL[1], TALL[1] + 18, s0 + c * ds) * (1 - ramp(TALL[2] - 18, TALL[2], s0 + c * ds)) : 0), end = slide(slide(I.map((i, c) => Math.min(foot[c] + 14 + 8 * tall[c], bend[c] < -0.001 ? -(0.75 + 0.15 * tall[c]) / bend[c] : 1e9)), 4, Math.min), 3), look = end.map((o, c) => Math.max(o, tall[c] && foot[c] + 14 + 8 * tall[c]));
    const high = slide(I.map((i, c) => { const room = end[c] - foot[c]; return room < 1.5 ? 0 : Math.min(clamp(0.35 + 0.78 * (caGround(T.px[i] + T.nx[i] * sd * look[c], T.pz[i] + T.nz[i] * sd * look[c]) - T.hy[i]), 0, 8.5 + 2 * tall[c]), (room - 1) / 0.42); }), 5);
    return { i0, n, foot, end, high };
  }
  // how many metres of a cut's rock and earth lie on the open ground at (x, z), n = vrNear there: 0 outside a cut, 99 on its wall and under its mat
  let shapes = [], shapesOf = null;
  const covered = (x, z, n) => {
    if (n.i < 0 || n.dd > 40) return 0;
    if (shapesOf !== PP) { shapes = CUTS.map((c) => shape(...c)); shapesOf = PP; }
    const i = n.i, s = i * T.ds - T.startS, o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], d = Math.abs(o), k = CUTS.findIndex(([sd, s0, s1]) => sd * o > 0 && s >= s0 && s <= s1); if (k < 0) return 0;
    const { i0, foot, end, high } = shapes[k], c = clamp(i - i0, 0, foot.length - 1), H = high[c], mat = CUTS[k][0] === MAT[0] && s > MAT[1] && s < MAT[2], top = foot[c] + (mat ? 0.55 : 0.33) * H; if (H < 0.9 || d < foot[c] - 1 || d > end[c]) return 0;
    if (d < top) return 99;
    const sd = Math.sign(o), gE = caGround(T.px[i] + T.nx[i] * sd * end[c], T.pz[i] + T.nz[i] * sd * end[c]) - T.hy[i]; return Math.max(0, T.hy[i] + H + (gE - H) * (d - top) / Math.max(0.5, end[c] - top) - caGround(x, z));
  };
  function faces(root, tMat, st) {
    const lo = LOD.tier === 0, ds = T.ds, bins = new Map(), A = lattice(7921, 29, 5), B = lattice(7922, 97, 11), R = rng(7923), EARTH = [0.36, 0.28, 0.2], BOULD = [0.55, 0.525, 0.475], MOSS = [0.47, 0.465, 0.32], SOD = [0.25, 0.275, 0.145];
    const bin = (k) => { if (!bins.has(k)) bins.set(k, { position: [], normal: [], color: [], uv: [], steep: [], along: [] }); return bins.get(k); };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, half = [0, 1, 2].map(q => (EARTH[q] + SOD[q]) / 2);
    // a net of points M[column][row] = { p, c: colour, k: steep }, turned to the side to(c, p); its light half smooth, half each triangle's own
    const net = (M, to, key, own) => {
      const nc = M.length, nr = M[0].length, N = M.map((C, c) => C.map((v, r) => { const n = unit(cross(sub(M[Math.min(nc - 1, c + 1)][r].p, M[Math.max(0, c - 1)][r].p), sub(C[Math.min(nr - 1, r + 1)].p, C[Math.max(0, r - 1)].p))); return dot(n, to(c, v.p)) < 0 ? n.map(q => -q) : n; }));
      for (let c = 0; c + 1 < nc; c++) for (let r = 0, g = bin(key(c)); r + 1 < nr; r++) for (let q of [[[c, r], [c + 1, r], [c + 1, r + 1]], [[c, r], [c + 1, r + 1], [c, r + 1]]]) {
        const [a, b, d] = q.map(([i, j]) => M[i][j].p); let n = unit(cross(sub(b, a), sub(d, a))); if (dot(n, to(c, a)) < 0) { q = [q[0], q[2], q[1]]; n = n.map(w => -w); }
        for (const [i, j] of q) { const v = M[i][j], m = N[i][j]; g.position.push(v.p[0], v.p[1], v.p[2]); g.normal.push(...unit(m.map((e, q) => e + n[q] * (own ? 0.9 : 1.1)))); g.color.push(v.c[0], v.c[1], v.c[2]); g.steep.push(v.k);
          g.uv.push(v.p[0] / 10, -v.p[2] / 10); g.along.push(v.a || 0, v.w || 0); }
      }
    };
    const V = lo ? 5 : 9, m = lo ? 1 : 2, fallen = [], RL = rng(7933), J = share(7924, 1024), out = (b, s) => J[(Math.floor(s / (1.5 + b * 1.1) + J[b] * 9) + b * 311) & 1023];   // V: rows of points up a face; out(): how far a group of columns (b = 0) or a block above them (1) stands back, 0..1
    for (const [sd, s0, s1] of CUTS) {
      const { i0, n, foot, end, high } = shape(sd, s0, s1), M = [], D = [], total = (n - 1) * m;
      let al = s0, last = null;   // (the metres along the face, growing to the right as one looks at it)
      for (let c = 0; c <= total; c++) {
        const a = Math.floor(c / m), t = c / m - a, a1 = Math.min(n - 1, a + 1), on = (L) => L[a] + (L[a1] - L[a]) * t, of = (L) => L[i0 + a] + (L[i0 + a1] - L[i0 + a]) * t;
        const px = of(T.px), pz = of(T.pz), nx = of(T.nx) * sd, nz = of(T.nz) * sd, hy = of(T.hy), f = on(foot), e = on(end), u = (s0 + c / m * ds) / 200, col = [], g = (o) => caGround(px + nx * o, pz + nz * o) - hy;
        const H = on(high) * (0.84 + 0.32 * A(u, 0.1)), lift = ramp(0, 14, Math.min(c, total - c) / m * ds), y0 = g(f) - 0.5, up = Math.max(0.3, H - y0), gE = g(e), s = s0 + c / m * ds, under = sd === MAT[0] && s > MAT[1] && s < MAT[2] ? 1 : 0.5, X = px + nx * f, Z = pz + nz * f; let top = f - 0.9, over = 0;
        if (last) al -= sd * Math.hypot(X - last[0], Z - last[1]); last = [X, Z];
        const put = (o, y, k, cl) => { const q = g(o) - 0.4; col.push({ p: [px + nx * o, hy + q + (y - q) * lift, pz + nz * o], c: cl, k, a: al, w: over && under < 1 ? 0.3 : under }); };   // (at a cut's ends it sinks under the ground)
        // a wall of columns, a ledge on it and the weathered rock above leaning back, earth washed down to the foot: as in the photo of ~850 to 930 m (see columnTex(); that the other cuts of this road look the same is assumed)
        const big = Math.min(1, H / 3), l = clamp(0.4 + 0.5 * ramp(0.2, 0.8, A(u, 0.31)) + (J[(Math.floor(s / 2.3) + 517) & 1023] - 0.5) * 0.34, 0.28, 0.95), d1 = (0.12 + 1.3 * Math.max(0, A(u * 3 % 1, 0.13) - 0.3)) * big, d2 = up * (1 - l) * (0.5 + 0.4 * A(u, 0.77)), flat = sd === MAT[0] ? ramp(MAT[1] - 3, MAT[1], s) * (1 - ramp(MAT[2], MAT[2] + 3, s)) : 0;
        const pile = 0.3 + (0.25 + 0.85 * A(u * 2 % 1, 0.9)) * big, foot0 = (out(0, s) * 0.75 + (B(u, 0.3) - 0.5) * 0.5) * big, at = (v, back, b) => {   // [how far back the face lies the share v of its height up, how high that is]
          const y = y0 + up * v, w = (y + 4) / 20, o = b ? back + (out(1, s) * 0.8 + (A(u, w) - 0.5) * 0.9 + (B(u, w) - 0.5) * 0.6) * big : foot0 + 0.05 * (y - y0) + (A(u, w) - 0.5) * 0.25 * big;
          return [f + 0.1 + o + ((y - y0) * 0.55 + 0.1 - o) * flat, y];   // (flat: 1 where the mat lies, on one even slope)
        }, row = ([o, y], k, cl = EARTH) => { top = Math.min(Math.max(o, f - 0.9, top - 0.12), e - 0.6); put(top, y, k, cl); };
        const v0 = Math.min(0.3, (0.5 + pile) / up), base = at(v0, 0, 0), spread = f - 0.2 - 0.7 * A(u * 2 % 1, 0.9) * (1 - flat * 0.6), ledge = 0.05 + d1 + foot0 * 0.5;
        put(top = Math.max(f - 0.9, spread), g(top) - 0.15, 1.3, EARTH); if (!lo) row(base, 1.3); row(base, 1.02);
        if (!lo) for (const q of [1, 2]) row(at(v0 + (l - 0.01 - v0) * q / 3, 0, 0), 1.02);
        row(at(l - 0.01, 0, 0), 1.02); over = 1; row(at(l + 0.015, ledge, 1), 1.47); if (!lo) row(at((1 + l) / 2, ledge + d2 / 2, 1), 1.25); row(at(1, ledge + d2, 1), 0.75, half);
        for (const q of [0.1, 0.34, 0.66, 1]) { const o = top + (e - top) * q; put(o, q === 1 ? gE - 0.4 : Math.max(g(o) + 0.12, H + (gE - 0.35 - H) * q + (A(u, 0.5 + q * 0.3) - 0.5) * 0.7 * (1 - q)), q < 0.2 ? 0.2 : 0, SOD); }
        M.push(col); D.push([-nx, 1, -nz]);
        if (lift > 0.4 && H > 0.9 && c % m === 0) above.push([i0 + a, sd, s, col[V].p, col[V + 3].p, e]);
        if (lift > 0.4 && H > 0.9) { const h = Math.atan2(nz * sd, -nx * sd), k = V; if (flat < 0.5) { green.push([col[lo ? 3 : a % 2 ? 6 : 7].p, h, 1]); if (!lo && l < 0.8) green.push([col[7].p, h, 0]); } green.push([col[k - 1].p, h, 0], [col[k].p, h, 0], [col[k + 1].p, h, 2], [col[k + 2].p, h, 2]); if (R() < 0.16) fallen.push([px + nx * (f - 0.2 - R() * 0.9), pz + nz * (f - 0.2 - R() * 0.9), 0.16 + R() * R() * 0.5]);
          if (!lo && RL() < (flat > 0.1 ? 0 : d1 > 0.35 ? 0.3 : 0.06)) { const p = col[6].p; fallen.push([p[0] - nx * RL() * 0.3, p[2] - nz * RL() * 0.3, 0.12 + RL() * RL() * 0.34, p[1] - 0.04]); } }
      }
      net(M, (c) => D[c], (c) => 'c' + Math.floor((s0 + c / m * ds) / 80)); st.cuts++;
    }
    // the crags on the steep slopes and the stones fallen from the cuts: rough lumps of the same rock, sat down to the ground all round
    const inCut = (x, z) => { const n = vrNear(x, z); if (covered(x, z, n) > 0) return true; if (n.i < 0 || n.dd > 19) return false; const s = n.i * ds - T.startS, sd = (x - T.px[n.i]) * T.nx[n.i] + (z - T.pz[n.i]) * T.nz[n.i] > 0 ? 1 : -1; return CUTS.some(c => c[0] === sd && s > c[1] - 4 && s < c[2] + 4); };
    const lump = (x, z, r, nc, up, sits) => {   // sits: how high it lies on a ledge (else on the ground); a crag (not a stone) leans to one side, its top is closed in one point
      const y = sits || caGround(x, z), cut = r > 1.4 ? hewn(7940 + st.crags % 24, 40, 0.86) : hewn(7940 + st.crags % 24, 11), near = vrNear(x, z).i, deep = (r) => { let d = 0; for (let q = 0; q < 8; q++) d = Math.max(d, y - caGround(x + Math.cos(q * TAU / 8) * r * 1.2, z + Math.sin(q * TAU / 8) * r * 1.2)); return d > r * 1.15; };
      if (!sits && deep(r)) { r *= 0.55; if (deep(r)) return; }   // (no pillar where the slope drops away)
      const turn = R() * TAU, wide = 1 + R() * 0.5, h = r * (0.45 + R() * 0.4), M = [], own = r > 1 && !sits, lean = own ? 0.34 : 0, sod = own && st.crags % 3;
      for (let c = 0; c <= nc; c++) M.push(c === nc ? M[0] : up.map((a, q) => {
        const b = turn + c / nc * TAU, k = (q ? 1 : 1.12) * cut(Math.cos(b) * Math.cos(a), Math.sin(a), Math.sin(b) * Math.cos(a)) * (1 + R() * (q > up.length - 2 ? 0 : 0.12)), u = Math.cos(b) * Math.cos(a) * r * wide * k, v = Math.sin(b) * Math.cos(a) * r * k, cs = Math.cos(turn), sn = Math.sin(turn), X = x + u * cs - v * sn, Z = z + u * sn + v * cs, Y = y + h * (Math.sin(a) * (0.35 + k * 0.72) + lean * Math.cos(b + st.crags * 2.4) * Math.cos(a));
        return { p: [X, q ? Y : sits ? y - 0.3 : Math.min(Y, caGround(X, Z) - 0.4), Z], c: q > up.length - 3 && r > 1 ? MOSS : BOULD, k: sod ? 1.001 : 0.99, w: 0.1 };   // (over 1: earth and grass on what lies flat)
      }));
      net(M, (c, p) => [p[0] - x, p[1] - y + r, p[2] - z], () => 'c' + (near < 0 ? Math.floor(x / 120) + ',' + Math.floor(z / 120) : Math.floor((near * ds - T.startS) / 80)), true); st.crags++;
    };
    const view = atS(VIEW_S, 1, 4.4), clear = [[view[0], view[1], 8]]; for (const H of HOMES) for (let k = 3; k < H.length; k += 5) clear.push([H[k], H[k + 1], Math.hypot(H[k + 2], H[k + 3]) / 2]);
    for (let [x, z, r] of crags) if (r = Math.min(r, 1.6 + r * 0.45), !inCut(x, z) && !clear.some(([X, Z, d]) => Math.hypot(x - X, z - Z) < d + r * 1.3) && (!lo || vrNear(x, z).dd < 60)) lump(x, z, r, lo ? 7 : 13, lo ? [-0.45, 0.2, 0.75, TAU / 4] : [-0.45, 0.05, 0.42, 0.8, 1.15, TAU / 4]);
    for (const [x, z, r, y] of fallen) lump(x, z, r, 6, [-0.45, 0.35, 0.9, TAU / 4], y);
    for (const [key, g] of bins) API.ownRnd(() => {
      const b = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) b.setAttribute(k, new THREE.Float32BufferAttribute(g[k], 3));
      b.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); b.setAttribute('steep', new THREE.Float32BufferAttribute(g.steep, 1)); b.setAttribute('caL', new THREE.Float32BufferAttribute(g.along, 2)); b.computeBoundingSphere();
      const o = new THREE.Mesh(b, tMat); o.receiveShadow = true; o.castShadow = !lo; o.matrixAutoUpdate = false; root.add(o); st.rock += g.steep.length;
    });
  }

  /* ---- the concrete ditch along the foot of the cuts and the low wall across the road from the highest one, both from the photo of ~850 to 962 m (B104.jpg, see columnTex()).
     Assumed: their sizes (the ditch 0.9 m wide with its lips, the wall 0.88 m high, as high as the rail it takes the place of), the wall's basalt, and that the other
     cuts have the same ditch. Looks only: the barrier's line, its height and what the cars hit stay; the wall is built round the steel rail, which is no longer seen ---- */
  const DRAIN = { w: 0.9, lip: 0.14, deep: 0.27, off: 0.85 }, LOW = { sd: -1, s0: 846, s1: 966, h: 0.88 };
  const drained = new Map();   // side * the road's point i -> how far from the road's middle the ditch begins
  function strips(root, out, map, name, runs, st) {   // runs of cross-sections [[x, y, z, r, g, b], ...] every 2 m: one flat strip between each two of their points
    const pos = [], nor = [], col = [], uv = [], idx = [];
    for (const { K, uvs } of runs) for (let q = 0; q + 1 < K[0].length; q++) {
      const v0 = pos.length / 3;
      for (let c = 0; c < K.length; c++) {
        const A = K[Math.max(0, c - 1)][q], B = K[Math.min(K.length - 1, c + 1)][q], P = K[c][q], Q = K[c][q + 1], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]];
        const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = (Math.hypot(...n) || 1) * (uvs.sd > 0 ? -1 : 1);
        for (const [p, t] of [[P, uvs.v[q]], [Q, uvs.v[q + 1]]]) { pos.push(p[0], p[1], p[2]); col.push(p[3], p[4], p[5]); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(uvs.u0 + c * T.ds / uvs.tile, t / uvs.tile); }
        if (c) { const b = v0 + c * 2; if (uvs.sd > 0) idx.push(b - 2, b - 1, b, b, b - 1, b + 1); else idx.push(b - 2, b, b - 1, b, b + 1, b - 1); }
      }
    }
    if (!idx.length) return;
    API.ownRnd(() => {
      const g = new THREE.BufferGeometry(); for (const [k, a, w] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, w)); g.setIndex(idx); g.computeBoundingSphere();
      const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, vertexColors: true })); o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o);
    });
    st[name] = idx.length / 3;
  }
  let concT = null;
  function concreteTex() {   // 3 m of cast concrete along by 3 m across (seamless): blotches, fine grain, a joint at every 3 m
    if (concT) return concT;
    const S = 128, mid = lattice(7954, 9, 9), fine = lattice(7955, 59, 59);
    return concT = API.ownRnd(() => picture(S, S, (u, v, c) => { const l = (0.5 + (mid(u, v) - 0.5) * 0.24 + (fine(u, v) - 0.5) * 0.2) * (u < 0.012 ? 0.5 : 1); c[0] = l; c[1] = l * 0.985; c[2] = l * 0.95; }));
  }
  function drains(root, out, pic, vergeAt, st) {
    drained.clear(); const mouths = out.cestaRob || [], N1 = lattice(7951, 61, 7), N2 = lattice(7952, 223, 13), D = DRAIN, runs = [];
    for (const [sd, s0, s1] of CUTS) {
      const { i0, n, foot, high } = shape(sd, s0, s1), bar = sd > 0 ? T.br : T.bl, O = [], Y = []; let run = null;
      for (let c = 0; c < n; c++) {   // (its bed level across, on the highest of the drawn ground under it)
        const i = i0 + c, o = Math.max(bar[i] + 0.42, foot[c] - D.off - D.w), h = (q) => Math.max(vergeAt(i, sd, q), caGround(T.px[i] + T.nx[i] * sd * q, T.pz[i] + T.nz[i] * sd * q) - T.hy[i]);
        O.push(o); Y.push(Math.max(h(o), h(o + D.w / 2), h(o + D.w - D.lip)) + 0.02);
      }
      for (let c = 0; c < n; c++) {
        const i = i0 + c, s = i * T.ds, end = Math.min(c, n - 1 - c), shut = high[c] < 1.1 || mouths.some(u => u[2] === sd && s > u[0] - 3 && s < u[1] + 3); if (shut) { run = null; continue; }
        if (!run) runs.push(run = { K: [], uvs: { sd, u0: s / 3, tile: 3, v: [0, 0.4, 0.4 + D.lip, 0.7, 1.15, 1.4, 1.4 + D.lip, 2] } });
        let y = 0, m = 0; for (let k = Math.max(0, c - 2); k <= Math.min(n - 1, c + 2); k++) { y += Y[k]; m++; } y = Math.max(y / m, Y[c]) - 0.45 * (1 - ramp(0, 3, end));   // (at its ends it runs out into the grass)
        const a = N1(s / 610, sd * 0.25 + 0.3), b = N2(s / 610, sd * 0.25 + 0.3), k = 0.8 + 0.34 * b, g = 0.55 * ramp(0.5, 0.75, a);   // (weathered concrete, moss on it in places; the bed under washed-down earth and leaves)
        const lip = [k * (1.02 - 0.2 * g), k * (1 - 0.1 * g), k * (0.93 - 0.3 * g)], wall = lip.map(q => q * 0.62), bed = [0.56, 0.5, 0.41].map(q => q * (0.75 + 0.5 * b));
        const at = (o, h, cl) => [T.px[i] + T.nx[i] * sd * (O[c] + o), T.hy[i] + y + h, T.pz[i] + T.nz[i] * sd * (O[c] + o), ...cl], t = D.deep;
        run.K.push([at(-0.03, -0.45, wall), at(0, t, lip), at(D.lip, t, lip), at(D.lip + 0.03, 0.01, bed), at(D.w - D.lip - 0.03, 0.01, bed), at(D.w - D.lip, t, lip), at(D.w, t, lip), at(D.w + 0.03, -0.3, wall)]);
        if (end > 2) drained.set(sd * i, O[c]);
      }
    }
    strips(root, out, pic, 'drain', runs.filter(r => r.K.length > 3), st);
  }
  function lowWall(root, out, pic, st) {
    const { sd, s0, s1, h } = LOW, bar = sd > 0 ? T.br : T.bl, N1 = lattice(7953, 97, 5), runs = []; let run = null; if (!out.barKind) return;
    for (let i = T.idx(T.startS + s0); i <= T.idx(T.startS + s1); i++) {
      if (out.barKind(i, sd) !== 0) { run = null; continue; }   // (only where the builder's rail stands)
      if (!run) runs.push(run = { K: [], uvs: { sd, u0: i * T.ds / 1.6, tile: 1.6, v: [0, 1.3, 1.33, 1.77, 1.8, 3] } });
      const b = N1(i * T.ds / 400, 0.4), k = 0.86 + 0.3 * b, body = [k, k * 0.98, k * 0.94], foot = [k * 0.62, k * 0.62, k * 0.52], cap = [k * 1.34, k * 1.31, k * 1.24], a = bar[i] + 0.12, at = (o, y, cl) => [T.px[i] + T.nx[i] * sd * (a + o), T.hy[i] + y, T.pz[i] + T.nz[i] * sd * (a + o), ...cl];
      run.K.push([at(-0.18, -0.42, foot), at(-0.16, h - 0.03, body), at(-0.13, h, cap), at(0.29, h, cap), at(0.32, h - 0.03, body), at(0.36, -0.75, foot)]);
    }
    for (const r of runs) for (const c of [0, r.K.length - 1]) r.K.splice(c ? r.K.length : 0, 0, r.K[c].map((p) => { const m = r.K[c], z = [0, 2].map(q => (m[0][q] + m[5][q]) / 2); return [z[0], p[1], z[1], ...p.slice(3)]; }));   // (its ends closed)
    strips(root, out, pic, 'lowWall', runs.filter(r => r.K.length > 5), st);
  }

  /* ---- what grows above the cuts (the same photo: dense shrubs on the edge, over them trees taller and with thinner crowns than the forest's): thickets in clumps with
     gaps between, and single high trees behind them; where exactly each stands is assumed ---- */
  function highGeo() {   // a tall tree of the edge (height 1): a long bare stem that forks high up, a flat broken crown one sees the sky through
    const g = new GB(true), R = rng(7961), lo = LOD.tier === 0, bark = [0.5, 0.47, 0.41]; g.dUV = WHITE;
    crown(g, R, [[0.03, 0.9, 0.02, 0.105, 0.62], [0.21, 0.81, 0.06, 0.1, 0.6], [-0.17, 0.84, 0.1, 0.1, 0.62], [-0.05, 0.77, -0.2, 0.095, 0.6], [0.13, 0.71, -0.13, 0.08, 0.6]].slice(0, lo ? 4 : 5), [0.43, 0.56, 0.26], lo ? 14 : LOD.tier < 2 ? 30 : 48, lo ? 0.15 : 0.115, 'A', 300);
    stems(g, [[0, 0, 0.02, 0.9, 0.01, 0.017], [0.01, 0, 0.2, 0.8, 0.05, 0.011], [0, 0.01, -0.16, 0.83, 0.09, 0.011], [0, 0, -0.05, 0.76, -0.19, 0.01]], bark); return done(g);
  }
  function topGrowth(root, out, matV, excluded, st) {
    st.shrubs = 0; st.high = 0; const dens = Math.min(1, LOD.dens != null ? LOD.dens : 1), R = rng(7971), W = lattice(7972, 83, 7), W2 = lattice(7973, 29, 5);
    API.ownRnd(() => {
      const ts = new IChunks(thicketGeo(false, true), matV, 160), th = new IChunks(highGeo(), matV, 160); let last = -99;
      for (const [i, sd, s, a, b, e] of above) for (let q = 0; q < 2; q++) {
        const r = [R(), R(), R(), R(), R(), R()], beyond = q && r[0] > 0.45, thick = 0.6 * W(s / 620, 0.2 + sd * 0.1) + 0.4 * W2(s / 620, 0.6 + sd * 0.1);
        let t = q ? 0.35 + r[1] * 0.65 : r[1] * 0.3, x = a[0] + (b[0] - a[0]) * t + T.tx[i] * (r[2] - 0.5) * 2, z = a[2] + (b[2] - a[2]) * t + T.tz[i] * (r[2] - 0.5) * 2, y = a[1] + (b[1] + 0.4 - a[1]) * t;
        if (beyond) { const o = e + r[1] * 5; x = T.px[i] + T.nx[i] * sd * o; z = T.pz[i] + T.nz[i] * sd * o; y = caGround(x, z); }
        const n = vrNear(x, z), free = n.dd > 3.5 && Math.abs(n.i - i) * T.ds < 25 && (!beyond || !excluded(x, z) && caSlope(x, z) < 1.3); if (!free) continue;
        if (r[3] < (q ? 0.7 : 0.95) * ramp(0.22, 0.46, thick) * Math.sqrt(dens)) { const k = 0.8 + r[4] * 0.36, w = 1.5 + r[5] * r[5] * 2.3 + (q ? 0.5 : 0); ts.add(x, y - 0.22, z, r[0] * 40 % 1 * TAU, w, 1.3 + r[1] * r[2] * 3.6 + (q ? 0.4 : 0), r[5] < 0.2 ? [k * 1.16, k * 1.04, k * 0.8] : [k, k, k * 0.94], true); st.shrubs++; }
        else if (q && n.dd > 5 && Math.abs(s - last) > 7 && r[3] > 0.8) { last = s; const h = 9 + r[4] * 4.5, k = 0.86 + r[5] * 0.24; th.add(x, y - 0.25, z, r[2] * TAU, h * 0.92, h, [k, k, k * 0.95], true); st.high++; }
      }
      ts.addTo(root, false); th.addTo(root, true);
    });
  }

  /* ---- the verge at the walls: the shared pass shades it from the grass by the asphalt to the coping's pale stone at the wall, and the wall stands ~8 m out
     here: a light strip metres wide that ends as if cut off. Those points (the coping's colour, 0.62 : 0.6 : 0.56) take the grass's ---- */
  function grassToWall(root, st) {
    st.toWall = 0; st.ditch = 0; const DIM = [0.86, 0.9, 0.84];
    for (const m of root.children) {
      const c = m.isMesh && !m.isInstancedMesh && m.material.map && m.geometry.attributes.color; if (!c) continue;
      const s = c.normalized ? 255 : 1, a = c.array;
      for (let k = 0; k < a.length; k += c.itemSize) { const r = a[k], q = r / s / 0.62; if (q > 0.88 && q < 1.06 && Math.abs(r / a[k + 1] - 0.62 / 0.6) < 0.008 && Math.abs(r / a[k + 2] - 0.62 / 0.56) < 0.012) { a[k] = 0.41 * q * s; a[k + 1] = 0.462 * q * s; a[k + 2] = 0.325 * q * s; st.toWall++; } }
      if (m.material.map === API.vrGritTex()) {   // the ditch's bare earth grows over, and towards the fence the mown grass takes the darker tone of the ground, so that no straight seam shows where the two meet
        const p = m.geometry.attributes.position.array;
        for (let v = 0, k = 0; k < a.length; v += 3, k += c.itemSize) {
          const r = a[k], q = r / s / 0.47, i = vrNear(p[v], p[v + 2]).i; if (i < 0) continue;
          if (q > 0.85 && q < 1.1 && Math.abs(r / a[k + 1] - 0.47 / 0.45) < 0.008 && Math.abs(r / a[k + 2] - 0.47 / 0.42) < 0.012) { a[k] = 0.4 * q * s; a[k + 1] = 0.45 * q * s; a[k + 2] = 0.317 * q * s; st.ditch++; }
          const l = (p[v] - T.px[i]) * T.nx[i] + (p[v + 2] - T.pz[i]) * T.nz[i], t = clamp((Math.abs(l) - (l > 0 ? T.br[i] : T.bl[i]) + 1.3) / 1.6, 0, 1), g = a[k + 1] / Math.max(1, a[k]) > 1.02 || s === 1 && a[k + 1] > a[k] * 1.02;
          if (g && t > 0) for (let j = 0; j < 3; j++) a[k + j] *= 1 + (DIM[j] - 1) * t;
        }
      }
      c.needsUpdate = true;
    }
  }

  LOOK.extra = function ({ scen, root, out, P, excluded, matV, CR, pulls, vergeAt, tMat }) {
    const G = (x, z) => caGround(x, z), dens = Math.min(1, LOD.dens != null ? LOD.dens : 1);
    const st = { views: 0, cane: 0, churches: 0, parks: 0, parkCars: 0, parkCells: 0, parkLines: 0, parkBays: 0, footway: 0, grass: 0, bushes: 0, cuts: 0, crags: 0, rock: 0 }, basalt = [0.3, 0.29, 0.28], basaltT = [0.38, 0.36, 0.34];
    let church = null;
    for (const [what, x, z, hd] of marks) {
      if (what === 'view') {   // (the viewpoint: its parapet in village())
        st.views++;
      } else if (what === 'church') {
        church = [x, z, hd];   // (drawn in village())
        st.churches++;
      }
      out.marks[what] = (out.marks[what] || 0) + 1;
    }

    // the sugar cane: dense rows ~1.7 m apart on the map's fields alone (FIELD), along the road's direction there; clear of the roads, the houses and the steep
    // slopes; instanced per 160 m chunk
    {
      const tc = new IChunks(caneGeo(LOD.tier === 0), matV, 160), RT = rng(LOOK.seed + 61), F = FIELD, hd = T.hd[T.idx(T.startS + 3975)], c = Math.cos(hd), s = Math.sin(hd), x0 = F[0], z0 = F[1], ks = new Set();
      const inF = (x, z) => { for (let k = 0; k < F.length; k += 2) if (Math.abs(x - F[k]) <= FIELD_R && Math.abs(z - F[k + 1]) <= FIELD_R) return true; return false; };
      for (let k = 0; k < F.length; k += 2) { const dx = F[k] - x0, dz = F[k + 1] - z0, u = Math.round((dx * c + dz * s) / 3.5), v = Math.round((-dx * s + dz * c) / 1.7); for (let a = -2; a <= 2; a++) for (let b = -4; b <= 4; b++) ks.add((u + a) + ',' + (v + b)); }
      for (const key of ks) {
        const [u, v] = key.split(',').map(Number), r = RT(), r2 = RT(), x = x0 + c * u * 3.5 - s * v * 1.7, z = z0 + s * u * 3.5 + c * v * 1.7;
        if (!inF(x, z) || caSlope(x, z) > 0.4 || excluded(x, z, 2) || vrNear(x, z).dd < 4) continue;
        if ([[-1.8, 0], [1.8, 0]].some(([a]) => excluded(x + c * a, z + s * a, 2)) || houses.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 2.5)) continue;
        const k = 0.9 + r * 0.22; tc.add(x, G(x, z) - 0.15, z, -hd + (r > 0.5 ? Math.PI : 0), 0.98 + r2 * 0.06, 0.88 + r2 * 0.26, [k, k, k * 0.95]); st.cane++;
      }
      tc.addTo(root, true);
    }
    village(root, out, st, scen, church);
    const bare = basaltPic(out); faces(root, tMat, st); drains(root, out, concreteTex(), vergeAt, st); lowWall(root, out, bare, st); topGrowth(root, out, matV, excluded, st); verges(root, out, matV, excluded, vergeAt, st); boulders(root, bare, st); grassToWall(root, st);
    shoulder(root, out, vergeAt, excluded, st);
    carParks(scen, root, out, pulls, st);
    footway(root, out, vergeAt, st);
    cpFence(scen, st);
    st.dan = danLevel(); if (st.dan) raceDay(scen, out, CR, excluded, st.dan, st);
    foliage(root, out, st); st.walls = rocks(root, out, tMat); turf(root, out, tMat, st); farLod(root, out, st); inView(root, out, st);
    for (const t of [turfT, wildT, paveT, rockT, gabionT, colT, matT]) if (t && t.anisotropy !== (LOD.tier ? 4 : 1)) { t.anisotropy = LOD.tier ? 4 : 1; t.minFilter = LOD.tier ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; t.needsUpdate = true; }   // (the pictures are kept for the next race here: as the graphics are now, not as when drawn)
    out.chamarel = st;   // (what was built: the tests)
  };

  /* ---- the race day on a stage of a Mauritian rally (the island's rallies run on the closed roads of the south-west, Plaine Champagne,
     Chamarel, Les Mares, by the authorities' notice; the stage's furniture as the FIA's regional rally regulations set it out: a start control
     with its timing table under a canopy, a flying finish and a stop control further on, marshals in orange tabards at the junctions and the
     radio points, the side roads shut with tape, cones and plastic barriers, a rescue vehicle and an ambulance at the start, spectators only
     behind tape where they are allowed). No lettering, no emblems: the signs are plain shapes. All static scenery in the builder's chunks,
     at or beyond the barrier line, nothing collides; the people go into the builder's crowd (marshals and police as staff, CR). Own random
     stream (the builder's is not drawn from) ---- */
  function raceDay(scen, out, CR, excluded, lvl, st) {
    const R = rng(LOOK.seed + 991), PI = Math.PI, sS = T.startS, sMax = (T.N - 4) * T.ds, G = caGround;
    const WHITE = [0.93, 0.93, 0.9], RED = [0.86, 0.12, 0.1], ORANGE = [0.96, 0.44, 0.08], POLE = [0.55, 0.55, 0.56], DARK = [0.22, 0.23, 0.25];
    const HIO = [1, 0.5, 0.08], HIY = [0.95, 0.85, 0.1], POLICE = [0.55, 0.7, 0.88], STRAW = [0.84, 0.74, 0.46], BLUE = [0.16, 0.36, 0.78];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86]];   // (light paint only)
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const n = { closures: 0, marshals: 0, pieces: 0, fans: 0 };
    // a point 'ex' beyond the barrier on 'side' at s (metres along the road): position, ground, the road's direction (rot), the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 4, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: G(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s }; };
    const off = (p, own) => vrNear(p.x, p.z).dd >= 0.3 && (own || !excluded(p.x, p.z, 1));   // beyond every leg's barrier, on no landmark (own: on the race day's own ground, the controls' and the viewpoint's)
    const lowY = (p, r) => Math.min(p.y, G(p.x + r, p.z), G(p.x - r, p.z), G(p.x, p.z + r), G(p.x, p.z - r));
    const dq = (g, a, b, c, d, col, nn) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - nn[0], m[1], m[2] - nn[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + nn[0], m[1], m[2] + nn[1]]); n.pieces++; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) for (const d of [-1, 1]) { const p = pt(s, d, ex), r = Math.abs(G(p.x + 2, p.z) - G(p.x - 2, p.z)) + Math.abs(G(p.x, p.z + 2) - G(p.x, p.z - 2)) + (off(p) ? 0 : 5); if (d > 0) a += r; else b += r; } return a <= b ? 1 : -1; };

    /* the pieces */
    const man = (p, col, pose, face) => { const f = face || [-p.ox, -p.oz]; if (vrNear(p.x, p.z).dd < 0.4) return false;
      const ok = crowdPut(CR, p.x, p.y, p.z, f[0], f[1], { col, staff: true, pose: pose || 0 }, 1); if (ok) n.marshals++; return ok; };
    const fan = (p, own) => { if (vrNear(p.x, p.z).dd < 1 || (!own && excluded(p.x, p.z, 1))) return; if (crowdPut(CR, p.x, p.y, p.z, -p.ox, -p.oz, { col: LOOK.fans[Math.floor(R() * LOOK.fans.length)], pose: R() < 0.25 ? 6 : R() < 0.5 ? 4 : 0 }, 1)) n.fans++; };
    const tcone = (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y, p.z, 0.34, 0.04, 0.34, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.14, 0.62, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.28, p.z, 0.09, 0.12, 6, WHITE, WHITE, 0.07); n.pieces++; };
    const plastic = (p, k, rot) => { const g = scen.get(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.9, 0.55, 0.48, rot == null ? p.rot : rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.9, 0.28, 0.28, rot == null ? p.rot : rot, c, lite(c, 1.05), true); n.pieces++; };   // a water-filled barrier, red and white in turn
    const bale = (p) => { box(scen.get(p.x, p.z), p.x, lowY(p, 0.6) - 0.04, p.z, 1.15, 0.5, 0.48, p.rot + (R() - 0.5) * 0.3, STRAW, lite(STRAW, 1.08), true); n.pieces++; };
    // red-and-white tape on thin stakes, ~1 m up, between sa and sb on 'side' at 'ex'; broken where the ground is not free
    const tape = (sa, sb, side, ex, own, at) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = (at || pt)(s, side, ex); if (!off(p, own)) { a = null; continue; }
        const g = scen.get(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.15, 0.04, p.rot, POLE, null, true);
        if (a) { const L = Math.hypot(p.x - a.x, p.z - a.z), k = Math.max(1, Math.round(L / 0.7));
          for (let j = 0; j < k; j++) { const t0 = j / k, t1 = (j + 1) / k, A = (t) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t, a.z + (p.z - a.z) * t], u = A(t0), v = A(t1);
            dq(g, [u[0], u[1] + 0.92, u[2]], [v[0], v[1] + 0.92, v[2]], [v[0], v[1] + 1.0, v[2]], [u[0], u[1] + 1.0, u[2]], j % 2 ? WHITE : RED, [p.ox, p.oz]); } }
        a = p; } };
    const board = (p, h, w, col, rim) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2; box(g, p.x, p.y - 0.1, p.z, 0.06, h + 0.1, 0.06, p.rot, POLE, null, true); box(g, p.x - p.ox * 0.05, p.y + h - 0.02, p.z - p.oz * 0.05, w, w, 0.04, r, rim || col, null, true); box(g, p.x - p.ox * 0.08, p.y + h + w * 0.1, p.z - p.oz * 0.08, w * 0.8, w * 0.8, 0.02, r, col, null, true); n.pieces++; };
    const noEntry = (p) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2; board(p, 1.5, 0.62, RED); box(g, p.x - p.ox * 0.11, p.y + 1.66, p.z - p.oz * 0.11, 0.4, 0.1, 0.02, r, WHITE, null, true); };   // the plain »no entry« disc (a square board here: no lettering)
    const radioSign = (p) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2; board(p, 1.6, 0.6, BLUE, WHITE); box(g, p.x - p.ox * 0.11, p.y + 1.7, p.z - p.oz * 0.11, 0.08, 0.36, 0.02, r + 0.35, WHITE, null, true); };   // a radio point: a plain blue board, a white flash
    const chequer = (p) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2, c = Math.cos(r), sn = Math.sin(r); board(p, 1.6, 0.7, HIY);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2 === 0) box(g, p.x - p.ox * 0.11 + c * (a - 1) * 0.16, p.y + 1.73 + (b - 1) * 0.16, p.z - p.oz * 0.11 + sn * (a - 1) * 0.16, 0.16, 0.16, 0.02, r, DARK, null, true); };   // the flying finish's board: a yellow ground, a chequered square
    const canopy = (p, col) => { const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.8, 4, col, lite(col, 1.1), p.rot + PI / 4); n.pieces++; };
    const table = (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y + 0.72, p.z, 1.6, 0.05, 0.7, p.rot, WHITE, null, true); for (const d of [-0.7, 0.7]) box(g, p.x + p.tx * d, p.y, p.z + p.tz * d, 0.05, 0.72, 0.6, p.rot, POLE, null, true); };
    const control = (s, side, col) => {   // a control: the canopy with its table and two marshals, a board on the road's edge
      const p = pt(s, side, 4.2); if (!off(p, 1)) return; canopy(p, col); table(pt(s, side, 3.4)); man(pt(s - 0.7, side, 3.9), HIO); man(pt(s + 0.8, side, 4.1), HIY, 0); man(pt(s + 3, side, 1.4), HIO, 5);
    };
    const vehicle = (s, side, ex, col, kind, stay) => { const p = pt(s, side, ex); if (!off(p) || vrNear(p.x, p.z).dd < 2.2) return false; parkedCar(scen.get(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, p.rot, col, kind, undefined, stay); n.pieces++; return p; };
    const ambulance = (s, side, ex) => { const p = vehicle(s, side, ex, WHITE, 4, true); if (!p) return; const g = scen.get(p.x, p.z), y = lowY(p, 1.2) + 0.02;
      box(g, p.x, y + 0.8, p.z, 4.62, 0.18, 1.94, p.rot, RED, null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.12, 1.2, p.rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); };
    const rescue = (s, side, ex) => { const p = vehicle(s, side, ex, RED, 5, true); if (!p) return; box(scen.get(p.x, p.z), p.x, lowY(p, 1.2) + 1.6, p.z, 0.22, 0.12, 1.2, p.rot, [0.9, 0.9, 0.92], [0.95, 0.6, 0.1], true); };

    /* A: the side roads shut (tape across the mouth, red-and-white barriers, cones, the »no entry« board, a marshal; a police officer at the
       bigger ones), the radio points about every kilometre, the rescue vehicle and the ambulance behind the start */
    // (the fork at 3091 m: its mouth is ~27 m long, the wall's opening further on, so it is shut straight across the road itself, 68 m along it
    // and past the posts: 'fork' lays the same pieces with s across that road and ex along it)
    const fork = (sm, side) => { const c = (T.def.stranske || []).find(c => c[1] === side && Math.abs(sS + c[0] - sm) < 30 && c[6].length > 6); if (!c) return null;
      const q = c[6]; let k = 0, l = 68, d = 0; for (; k + 3 < q.length; k += 2) { d = Math.hypot(q[k + 2] - q[k], q[k + 3] - q[k + 1]); if (l <= d) break; l -= d; }
      if (k + 3 >= q.length) return null;
      const ax = (q[k + 2] - q[k]) / d, az = (q[k + 3] - q[k + 1]) / d;
      return (s, sd, ex) => { const o = s - sm, x = q[k] + ax * (l + ex) - az * o, z = q[k + 1] + az * (l + ex) + ax * o; return { x, z, y: G(x, z), rot: Math.atan2(ax, -az), tx: -az, tz: ax, ox: ax, oz: az, s }; }; };
    for (const u of out.cestaRob || []) {
      const [s0, s1, side] = u, sm = (s0 + s1) / 2, F = s1 - s0 > 20 ? fork(sm, side) : null, at = F || pt, w = F ? 9.5 : Math.max(4, s1 - s0); if (sm < sS - 40 || sm > sMax - 10) continue;
      for (let k = 0, m = Math.max(2, Math.round(w / 2)); k < m; k++) plastic(at(sm - (m - 1) + k * 2, side, 4.2), k);
      for (let k = -1; k <= 1; k++) tcone(at(sm + k * 1.8, side, 1.6));
      tape(sm - w / 2 - 3, sm + w / 2 + 3, side, 5.6, 0, at); noEntry(at(sm + w / 2 + 1.5, side, 3.8)); man(at(sm - w / 2 - 1.2, side, 2.4), HIO);
      if (w > 9) man(at(sm + w / 2 + 2.6, side, 2.6), POLICE);
      n.closures++;
    }
    for (let s = sS + 900; s < T.finishS - 300; s += 1000) { const sd = calmer(s - 10, s + 10, 2); radioSign(pt(s, sd, 1.1)); man(pt(s + 2, sd, 1.8), HIO); man(pt(s + 3.2, sd, 2.4), HIY); }
    { const sd = calmer(sS - 40, sS - 14, 5); ambulance(sS - 32, sd, 4.5); rescue(sS - 24, sd, 4.5); }

    /* B: the start and the stop controls, the flying finish's timing point and boards, bales round the outside of the hairpins with tape behind,
       a small taped corner for people at the viewpoint, a few officials' cars */
    if (lvl >= 2) {
      const [c0, cF, cS] = DAN_SITES().map(d => sS + d);
      { const sd = calmer(c0 - 6, c0 + 6, 4); control(c0, sd, WHITE); tape(c0 - 20, c0 + 12, -sd, 1.4, 1); for (let k = 0; k < 4; k++) tcone(pt(c0 - 12 + k * 3, sd, 0.4));
        vehicle(c0 - 16, sd, 5.5, CARS[0], 5); vehicle(c0 - 22.5, sd, 5.5, CARS[1], 3); }
      { const sd = calmer(cF - 6, cF + 6, 4); control(cF, sd, WHITE); for (const d of [-1, 1]) { chequer(pt(cF - 100, d, 0.9)); chequer(pt(cF, d, 0.9)); } }
      if (cS > cF + 40) { const sd = calmer(cS - 6, cS + 6, 4); control(cS, sd, [0.86, 0.2, 0.16]); board(pt(cS - 25, sd, 0.9), 1.6, 0.7, RED); for (const d of [-1, 1]) for (let k = 0; k < 3; k++) tcone(pt(cS + 6 + k * 2.5, d, 0.3)); vehicle(cS + 12, sd, 5.5, CARS[2], 5); }
      (T.def.curves || []).forEach(([d, , turn]) => {
        const sm = sS + d, c = T.corners.find(q => sm >= q.i0 * T.ds - 6 && sm <= q.i1 * T.ds + 6), out2 = c ? (c.dir > 0 ? -1 : 1) : -turn;
        const sa = c ? c.i0 * T.ds : sm - 12, sb = c ? c.i1 * T.ds : sm + 12;
        for (let s = sa - 4; s <= sb + 4; s += 1.25) { const p = pt(s, out2, 0.7); if (off(p)) bale(p); }
        tape(sa - 10, sb + 10, out2, 3); man(pt(sb + 8, out2, 2.2), HIO);
      });
      for (const [what, , , , sd, i] of marks) if (what === 'view') {
        const sv = i * T.ds; tape(sv - 16, sv + 16, sd, 1.2, 1); tape(sv - 16, sv + 16, -sd, 1.4); man(pt(sv - 15, sd, 2), HIO);
        for (let k = 0; k < 9; k++) fan(pt(sv - 9 + R() * 18, sd, 2.2 + R() * 3.5), 1);
      }
    }

    /* C: a few people by the cane round the village, behind tape, and a marshal with each group */
    if (lvl >= 3) for (const a of FANS_S) for (const s of [sS + a + 80, sS + a + 380]) { const sd = calmer(s, s + 24, 3); tape(s - 4, s + 28, sd, 1.5); for (let k = 0; k < 10; k++) fan(pt(s + R() * 24, sd, 2.4 + R() * 3)); man(pt(s + 27, sd, 2.2), HIO); }

    st.danN = n;
  }

  /* ---- far from the camera (NIZKA, the phones: O-3-14), the shared builder's forest lighter: the tropical broadleaf (plTreeGeo 0 with the
     look's trop) and the two shrubs (1, 2) with each soft lump an octahedron (8 faces, 6 vertices) for the icosahedron (20, 12) at the same
     spot, shade and random numbers, a little larger (the same area seen from any side); the cushions of flowers and the stones (btPlantGeo 1,
     3) with their own NIZKA shapes. A chunk is swapped only while none of its plants is nearer the camera than FAR (dyn.afterCam, every frame):
     its geometry, in place (the mesh, its instances and its shadow copy as they were). The chunks are known by their buffers: the builder's
     plants made again here (plant(kind, false)) and compared ---- */
  const OCT_V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], OCT_F = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
  const OCT_K = 1.17, FAR = { crown: 8, last: 80, tree: 90, shrub: 60, low: 50 };   // (OCT_K: the octahedron's mean outline as the icosahedron's, sqrt(2.39 / 1.73); FAR: metres)
  function oct(g, cx, cy, cz, r, sy, col, R, jit) {   // ico()'s smooth lump (ROCK_SMOOTH) as an octahedron: its 12 draws of R, its shading
    const ks = []; for (let q = 0; q < 12; q++) ks.push(1 + (R() - 0.5) * jit);
    r *= OCT_K; const inn = [cx, cy, cz], vs = OCT_V.map((v, q) => [cx + v[0] * r * ks[q * 2], cy + v[1] * r * sy * ks[q * 2], cz + v[2] * r * ks[q * 2]]);
    const sc = (p) => { const k = 0.82 + 0.3 * ((p[1] - cy) / (r * sy) * 0.5 + 0.5); return [col[0] * k, col[1] * k, col[2] * k]; };
    const nn = (p) => { const x = (p[0] - cx) / r, y = (p[1] - cy) / (r * sy * sy), z = (p[2] - cz) / r, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    for (const f of OCT_F) { const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]]; g.triON(a, b, c, nn(a), nn(b), nn(c), inn, sc(a), sc(b), sc(c)); }
  }
  function plant(kind, lo) {   // plTreeGeo(kind) of js/world-prelaz.js with the look's trop (0 the broadleaf, 1 and 2 the shrubs), its numbers; lo: the octahedra
    const g = new GB(), R = rng(4140 + kind), rs = API.ROCK_SMOOTH, lump = lo ? oct : API.ico;
    if (kind === 0) {
      API.cyl(g, 0, 0, 0, 0.035, 0.5, 5, [0.42, 0.38, 0.32]);
      API.ROCK_SMOOTH = true; const col = [0.13, 0.27, 0.1];
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R() * 0.6, d = k ? 0.2 + R() * 0.08 : 0; lump(g, Math.cos(a) * d, 0.62 + (k ? R() * 0.14 : 0.12), Math.sin(a) * d, 0.24, 0.62, vary(col, R, 0.22), R, 0.3); }
    } else {
      API.ROCK_SMOOTH = true; const col = kind === 1 ? [0.1, 0.2, 0.11] : [0.2, 0.28, 0.2], n = kind === 1 ? 6 : 4;
      for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * 0.5, d = k ? 0.32 : 0; lump(g, Math.cos(a) * d, 0.4 - d * 0.45, Math.sin(a) * d, 0.32, 0.7, vary(col, R, 0.18), R, 0.35); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  const flat = (g) => g.index ? g.index.count : g.attributes.position.count;   // (the builder's tree shapes welded in IChunks: indexed; the plants and those made here: not)
  const same = (g, r) => { const a = g.attributes.position.array, b = r.attributes.position.array, I = g.index && g.index.array, n = flat(g); if (n !== flat(r) || r.index) return false;
    for (let k = 0; k < n; k++) { const q = (I ? I[k] : k) * 3; for (let j = 0; j < 3; j++) if (Math.abs(a[q + j] - b[k * 3 + j]) > 1e-6) return false; } return true; };
  /* ---- the plants of a chunk that are in the picture, and only those (the leaves, the tufts, the shrubs: a chunk is 160 m wide and lies mostly beside or behind the camera, yet
     every vertex of it was worked out): each mesh gets a table of its own, filled with its plants in the view, the near ones first (what they hide is not coloured), and draws that
     many. The same for the copies the shadow map draws (out.shadowLo): the plants in the sun's box whose shadow can fall into the view (a side of the view the light leads away from:
     beyond it nothing does). The same picture to the bit. The tables are filled anew when the camera has moved VIEW.move metres or turned VIEW.turn: every edge is wider by that much.
     A mesh that casts its shadow itself stays whole (with st.own: the plants of either set). The season paints the whole tables (Render's seasonWorld sets out.seasonKey first): they are put back for it ---- */
  const VIEW = { move: 1.6, turn: 0.03, least: 3000, rings: [12, 22, 35, 50, 70, 100, 150], run: 16 };   // (turn: radians; least: vertices of a mesh, fewer are not worth it; run: triangles of a ground's piece chosen together)
  const CH_S = new WeakMap(), CH_LETNI = { configurable: true, enumerable: true, get() { return CH_S.get(this).get(); }, set(v) { CH_S.get(this).set(v); } };   // (see CH_LO)
  function inView(root, out, st) {
    st.inView = null; if (!root || (typeof location !== 'undefined' && /[?&]caWhole\b/.test(location.search))) return;   // (?caWhole: every chunk whole, for a comparison)
    let L = null, sun = null, whole = false; const own4 = new THREE.Matrix4(), prev = out.dyn.afterCam, was = new Float64Array(24), key = new Float64Array(24), R = new Map(), H = new Int32Array(10);
    const V = { p: new Float64Array(20), n: 5 }, S = { p: new Float64Array(36), n: 0 }, X = [0, 0, 0], Y = [0, 0, 0], Z = [0, 0, 0], eye = [0, 0, 0];   // (the planes, normals inwards: V the view's, S the shadows')
    const reach = (g) => { const p = g.attributes.position; if (!R.has(p)) { let r = 0; for (let k = 0; k < p.count; k++) r = Math.max(r, Math.hypot(p.getX(k), p.getY(k), p.getZ(k))); R.set(p, r); } return R.get(p); };
    const own = (v, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(v), s); b.setUsage(THREE.DynamicDrawUsage); return b; };
    const add = (m, sh, both) => {
      const n = m.count, A = m.geometry.attributes; if (n < 4 || flat(m.geometry) * n < (sh ? VIEW.least / 3 : VIEW.least)) return; for (const k in A) if (A[k].isInstancedBufferAttribute) return;
      const M0 = m.instanceMatrix, C0 = m.instanceColor, a = M0.array, e = m.matrixWorld.elements, P = new Float32Array(n * 4), r0 = 1.25 * reach(m.geometry); let cx = 0, cy = 0, cz = 0, rr = 0;
      for (let k = 0, j = 0; k < n; k++, j += 16) { const x = a[j + 12], y = a[j + 13], z = a[j + 14];   // (0.5 m and a quarter more: the wind, the coarser far shape)
        P[k * 4] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[k * 4 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[k * 4 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        P[k * 4 + 3] = 0.5 + r0 * Math.max(Math.hypot(a[j], a[j + 1], a[j + 2]), Math.hypot(a[j + 4], a[j + 5], a[j + 6]), Math.hypot(a[j + 8], a[j + 9], a[j + 10])); cx += P[k * 4] / n; cy += P[k * 4 + 1] / n; cz += P[k * 4 + 2] / n; }
      for (let k = 0; k < n; k++) rr = Math.max(rr, Math.hypot(P[k * 4] - cx, P[k * 4 + 1] - cy, P[k * 4 + 2] - cz) + P[k * 4 + 3]);
      const c = { m, n, sh, both, M0, C0, M: own(a, 16), C: C0 && own(C0.array, 3), P, cx, cy, cz, rr, at: new Int32Array(n).fill(-1), now: new Int32Array(n), ring: new Uint8Array(n), k: n }; m.instanceMatrix = c.M; if (C0) m.instanceColor = c.C; L.push(c);
    };
    const make = () => {   // (at the first picture: every shadow copy is made by then)
      L = []; root.updateMatrixWorld(true); const copies = new Map((out.shadowLo || []).filter(([m]) => m.isInstancedMesh)); if (root.parent) root.parent.traverse((o) => { if (o.isDirectionalLight && o.castShadow) sun = o; });
      // (st.still: the builder's own groups, its ground and its scenery, which nothing moves though three.js works their place out at every picture)
      if (st.still) for (const o of root.children) if (o.isGroup && !o.name && o.children.length > 7 && o.matrix.equals(own4.identity()) && o.children.every((m) => m.isMesh && !m.matrixAutoUpdate)) o.matrixAutoUpdate = false;
      root.traverse((m) => { if (!(m.layers.mask & 1)) return;   // (kept off the camera: Koror's forest, drawn from its own pools)
        if (m.isInstancedMesh && m.instanceMatrix.usage === THREE.StaticDrawUsage) { if (copies.has(m)) { if (sun) add(m, true); } else if (m.userData.vb && !m.castShadow) add(m, false); else if (st.own && m.castShadow && sun) add(m, false, true); } else if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh) ground(m); });
      st.inView = L; st.inViewG = G;
    };
    // the ground, the verges, the road, the far land: the same geometry with an index of only the runs of triangles in the view (or whose shadow is), in their old order
    const G = [], stills = (m) => { for (let o = m; o && o !== root; o = o.parent) if (o.matrixAutoUpdate) return false; return true; };
    const runs = (c) => { const g = c.g0, p = g.attributes.position, I = g.index && g.index.array, e = c.m.matrixWorld.elements, W = VIEW.run * 3, B = c.B, v = new Float64Array(W * 3); c.pv = p.version;
      for (let s = 0, r = 0; s < c.n; s += W, r += 4) { const z = Math.min(W, c.n - s); let a0 = 1e9, a1 = 1e9, a2 = 1e9, b0 = -1e9, b1 = -1e9, b2 = -1e9, d = 0;
        for (let k = 0; k < z; k++) { const i = I ? I[s + k] : s + k, x = p.getX(i), y = p.getY(i), w = p.getZ(i), X1 = e[0] * x + e[4] * y + e[8] * w + e[12], Y1 = e[1] * x + e[5] * y + e[9] * w + e[13], Z1 = e[2] * x + e[6] * y + e[10] * w + e[14];
          v[k * 3] = X1; v[k * 3 + 1] = Y1; v[k * 3 + 2] = Z1; a0 = Math.min(a0, X1); b0 = Math.max(b0, X1); a1 = Math.min(a1, Y1); b1 = Math.max(b1, Y1); a2 = Math.min(a2, Z1); b2 = Math.max(b2, Z1); }
        const x = (a0 + b0) / 2, y = (a1 + b1) / 2, w = (a2 + b2) / 2; for (let k = 0; k < z; k++) d = Math.max(d, Math.hypot(v[k * 3] - x, v[k * 3 + 1] - y, v[k * 3 + 2] - w)); B[r] = x; B[r + 1] = y; B[r + 2] = w; B[r + 3] = d + 0.6; }
      const s = c.s, N = B.length / 4; s.fill(0); for (let q = 0; q < B.length; q++) if (q % 4 < 3) s[q % 4] += B[q] / N; for (let q = 0; q < B.length; q += 4) s[3] = Math.max(s[3], Math.hypot(B[q] - s[0], B[q + 1] - s[1], B[q + 2] - s[2]) + B[q + 3]); };   // (s: the sphere about all the runs)
    const ground = (m) => {
      const g0 = m.geometry, p = g0.attributes.position; if (!p || p.isInterleavedBufferAttribute || p.usage !== THREE.StaticDrawUsage || g0.groups.length || g0.drawRange.start || g0.drawRange.count !== Infinity || Array.isArray(m.material) || !stills(m)) return;
      const n = g0.index ? g0.index.count : p.count; if (n < VIEW.least / 3 || n % 3 || /zvHerd/.test(m.material.customProgramCacheKey())) return;   // (not the animals: they walk)
      const g = new THREE.BufferGeometry(), N = Math.ceil(n / VIEW.run / 3), I = new THREE.BufferAttribute(new (p.count > 65535 ? Uint32Array : Uint16Array)(n), 1); I.setUsage(THREE.DynamicDrawUsage);
      g.attributes = g0.attributes; g.userData = g0.userData; g.boundingSphere = g0.boundingSphere; g.boundingBox = g0.boundingBox; g.index = I; g.whole = g0; g.addEventListener('dispose', () => g0.dispose());
      const c = { m, g0, g, n, B: new Float32Array(N * 4), now: new Uint8Array(N), N, pv: 0, s: [0, 0, 0, 0] }; runs(c); c.k = 0; g.setDrawRange(0, 0); m.geometry = g; G.push(c);
    };
    const pick = (c) => { const { B, N, now, g } = c, W = VIEW.run * 3; if (c.g0.attributes.position.version !== c.pv) runs(c); let dif = false;
      { const s = c.s, r = s[3] + VIEW.move + Math.hypot(s[0] - eye[0], s[1] - eye[1], s[2] - eye[2]) * VIEW.turn * 1.5 + s[3] * VIEW.turn * 1.5; if (past(V, s[0], s[1], s[2], r) && !(c.m.castShadow && sun && !past(S, s[0], s[1], s[2], r))) { if (c.k) { c.k = 0; now.fill(0); g.setDrawRange(0, 0); } return; } }   // (none of it: no run is looked at)
      for (let q = 0, j = 0; q < N; q++, j += 4) { const x = B[j], y = B[j + 1], z = B[j + 2], r = B[j + 3] + VIEW.move + Math.hypot(x - eye[0], y - eye[1], z - eye[2]) * VIEW.turn * 1.5, on = !past(V, x, y, z, r) || (c.m.castShadow && sun && !past(S, x, y, z, r)) ? 1 : 0; if (on !== now[q]) { now[q] = on; dif = true; } }
      if (!dif) return; const T = g.index.array, I = c.g0.index && c.g0.index.array; let k = 0;
      for (let q = 0; q < N; q++) if (now[q]) for (let s = q * W, e = Math.min(c.n, s + W); s < e; s++) T[k++] = I ? I[s] : s;
      c.k = k; g.setDrawRange(0, k); g.index.updateRange.count = Math.max(k, 1); g.index.needsUpdate = true; };
    const past = (Q, x, y, z, r) => { const p = Q.p; for (let q = 0, e = Q.n * 4; q < e; q += 4) if (p[q] * x + p[q + 1] * y + p[q + 2] * z + p[q + 3] < -r) return true; return false; };
    const fill = (c, Q) => {   // (the plants whose sphere touches the inside of the planes, ring by ring)
      const { P, n, now, ring, at } = c, far = VIEW.rings; let k = 0; H.fill(0);
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        const x = P[j], y = P[j + 1], z = P[j + 2], d = Math.hypot(x - eye[0], y - eye[1], z - eye[2]); const r = P[j + 3] + VIEW.move + d * VIEW.turn * 1.5; if (past(Q, x, y, z, r) && (!c.both || past(S, x, y, z, r))) { ring[i] = 255; continue; }
        let b = 0; if (!c.sh) while (b < far.length && d > far[b]) b++; ring[i] = b; H[b + 1]++; k++;
      }
      for (let b = 1; b < 9; b++) H[b] += H[b - 1];
      let lo = -1, hi = 0; for (let i = 0; i < n; i++) if (ring[i] < 255) { const t = H[ring[i]]++; now[t] = i; }
      c.k = c.m.count = k; const a = c.M0.array, M = c.M.array, C = c.C && c.C.array, a3 = C && c.C0.array;
      for (let t = 0; t < k; t++) { const i = now[t]; if (at[t] === i) continue; at[t] = i; if (lo < 0) lo = t; hi = t + 1; for (let q = 0; q < 16; q++) M[t * 16 + q] = a[i * 16 + q]; if (C) for (let q = 0; q < 3; q++) C[t * 3 + q] = a3[i * 3 + q]; }
      if (lo >= 0) for (const [A, w] of [[c.M, 16], [c.C, 3]]) { if (!A) continue; const u = A.updateRange, o = u.count > 0 ? Math.min(u.offset, lo * w) : lo * w, e = u.count > 0 ? Math.max(u.offset + u.count, hi * w) : hi * w; u.offset = o; u.count = e - o; A.needsUpdate = true; }   // (a table not sent yet, its mesh out of the view: both pieces)
    };
    { let sk = out.seasonKey; const old = Object.getOwnPropertyDescriptor(out, 'seasonKey'); CH_S.set(out, { get: () => sk,   // (old: another accessor before this one, Tianmen's tmZima)
      set: (v) => { if (old && old.set) old.set.call(out, v); if (v !== sk && L && !whole) { whole = true; for (const c of L) { c.m.instanceMatrix = c.M0; if (c.C0) c.m.instanceColor = c.C0; c.m.count = c.n; } for (const c of G) if (c.m.geometry === c.g) c.m.geometry = c.g0; } sk = v; } }); Object.defineProperty(out, 'seasonKey', CH_LETNI); }
    out.dyn.afterCam = (cam, car) => {
      if (prev) prev(cam, car); if (!L) make();
      if (whole) { whole = false; was.fill(NaN); for (const c of L) { c.m.instanceMatrix = c.M; if (c.C) c.m.instanceColor = c.C; c.at.fill(-1); } for (const c of G) if (c.m.geometry === c.g0) c.m.geometry = c.g; }
      const e = own4.compose(cam.position, cam.quaternion, cam.scale).elements, p = cam.projectionMatrix.elements, sc = sun && sun.shadow.camera, A = sun && sun.position, T = sun && sun.target.position;
      key.set([e[12], e[13], e[14], A ? A.x : 0, A ? A.y : 0, A ? A.z : 0, T ? T.x : 0, T ? T.y : 0, T ? T.z : 0, e[0], e[1], e[2], e[8], e[9], e[10], p[0], p[5], p[8], p[9], sc ? sc.left : 0, sc ? sc.right : 0, sc ? sc.bottom : 0, sc ? sc.top : 0, 0]);
      let same = true; for (let k = 0; k < 9 && same; k += 3) same = Math.hypot(key[k] - was[k], key[k + 1] - was[k + 1], key[k + 2] - was[k + 2]) < VIEW.move; for (let k = 9; k < 15 && same; k += 3) same = Math.hypot(key[k] - was[k], key[k + 1] - was[k + 1], key[k + 2] - was[k + 2]) < VIEW.turn;
      if (same) same = Math.abs(p[0] - was[15]) < 0.01 * p[0] && Math.abs(p[5] - was[16]) < 0.01 * p[5] && p[8] === was[17] && p[9] === was[18]; for (let k = 19; k < 23 && same; k++) same = Math.abs(key[k] - was[k]) < 0.2; if (same) return; was.set(key);
      for (let j = 0; j < 3; j++) eye[j] = e[12 + j];
      const put = (Q, q, x, y, z, w) => { Q.p[q * 4] = x; Q.p[q * 4 + 1] = y; Q.p[q * 4 + 2] = z; Q.p[q * 4 + 3] = w; };
      // the view's four sides and the plane of the eye (no far end: the chunks have it)
      [[p[0], 0, p[8] - 1], [-p[0], 0, -p[8] - 1], [0, p[5], p[9] - 1], [0, -p[5], -p[9] - 1], [0, 0, -1]].forEach(([x, y, z], q) => { const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const a = e[0] * x + e[4] * y + e[8] * z, b = e[1] * x + e[5] * y + e[9] * z, c = e[2] * x + e[6] * y + e[10] * z; put(V, q, a, b, c, -(a * eye[0] + b * eye[1] + c * eye[2])); });
      if (sun) {   // the sun's box (its axes as the shadow camera's lookAt makes them) and the sides of the view the light goes out by
        Z[0] = A.x - T.x; Z[1] = A.y - T.y; Z[2] = A.z - T.z; let l = Math.hypot(...Z); for (let j = 0; j < 3; j++) Z[j] /= l; l = Math.hypot(Z[2], Z[0]) || 1; X[0] = Z[2] / l; X[1] = 0; X[2] = -Z[0] / l; Y[0] = Z[1] * X[2] - Z[2] * X[1]; Y[1] = Z[2] * X[0] - Z[0] * X[2]; Y[2] = Z[0] * X[1] - Z[1] * X[0];
        const ox = X[0] * A.x + X[1] * A.y + X[2] * A.z, oy = Y[0] * A.x + Y[1] * A.y + Y[2] * A.z; put(S, 0, X[0], X[1], X[2], -ox - sc.left); put(S, 1, -X[0], -X[1], -X[2], ox + sc.right); put(S, 2, Y[0], Y[1], Y[2], -oy - sc.bottom); put(S, 3, -Y[0], -Y[1], -Y[2], oy + sc.top); S.n = 4;
        for (let q = 0; q < 5; q++) { const v = V.p, j = q * 4; if (v[j] * Z[0] + v[j + 1] * Z[1] + v[j + 2] * Z[2] > VIEW.turn * 2) put(S, S.n++, v[j], v[j + 1], v[j + 2], v[j + 3] + 1); }   // (the light goes along -Z; 1 m: a shadow's soft edge)
      }
      for (const c of L) { const Q = c.sh ? S : V, r = c.rr + VIEW.move + Math.hypot(c.cx - eye[0], c.cy - eye[1], c.cz - eye[2]) * VIEW.turn * 1.5; if (past(Q, c.cx, c.cy, c.cz, r) && (!c.both || past(S, c.cx, c.cy, c.cz, r))) c.k = c.m.count = 0; else fill(c, Q); }
      for (const c of G) if (c.m.geometry === c.g) pick(c);
    };
  }
  function farLod(root, out, st) {
    st.farLod = 0;
    if (!root) return; const hi = LOD.tier > 0;
    const ref = new Map(), mk = (key, fn) => { if (!ref.has(key)) ref.set(key, API.ownRnd(fn)); return ref.get(key); };   // (World's own numbers: the seeded race as it was)
    // ('edge': the thickets above the cuts, topGrowth, the lighter shape from near by already)
    // (SREDNJA and VISOKA: only the track's own crowns, beyond FAR.crown in the shape NIZKA has near by: fewer, larger sprays of leaves, the same outline; beyond FAR.last in its far one)
    const KINDS = hi ? [['own0', () => woodGeo(), () => woodGeo(false, true), FAR.crown, () => woodGeo(true)], ['own1', () => thicketGeo(), () => thicketGeo(false, true), FAR.crown, () => thicketGeo(true)], ['edge', () => thicketGeo(false, true), () => thicketGeo(true), FAR.crown], ['own2', () => palmGeo(), () => palmGeo(true), FAR.tree], ['own3', () => fanGeo(), () => fanGeo(true), FAR.tree]]
      : [['t0', () => plant(0, false), () => plant(0, true), FAR.tree], ['t1', () => plant(1, false), () => plant(1, true), FAR.shrub],
        ['t2', () => plant(2, false), () => plant(2, true), FAR.shrub], ['p1', () => API.btPlantGeo(1), () => API.btPlantGeo(1, true), FAR.low], ['p3', () => API.btPlantGeo(3), () => API.btPlantGeo(3, true), FAR.low],
        ['own0', () => woodGeo(), () => woodGeo(true), FAR.tree], ['own1', () => thicketGeo(), () => thicketGeo(true), FAR.shrub], ['own2', () => palmGeo(), () => palmGeo(true), FAR.tree], ['own3', () => fanGeo(), () => fanGeo(true), FAR.tree]];
    const L = [];
    for (const m of root.children) {
      if (!m.isInstancedMesh || !m.instanceColor || !m.count) continue;
      const g = m.geometry, K = KINDS.find(([key, full]) => same(g, mk(key, full)));
      if (!K) continue;
      const light = (key, fn) => {
        const lg = g.index ? mk(K[0] + key + 'w', () => new IChunks(fn(), null, 96).base) : mk(K[0] + key + 'o', fn);   // (welded as the full one was: IChunks' own weldGeo)
        if (Object.keys(lg.attributes).sort().join() !== Object.keys(g.attributes).sort().join()) return null;
        const lo = API.ownRnd(() => new THREE.BufferGeometry());   // (the light buffers shared, the bounds the chunk's own)
        for (const k in lg.attributes) lo.setAttribute(k, lg.attributes[k]);
        lo.setIndex(lg.index); lo.boundingSphere = g.boundingSphere.clone(); if (g.boundingBox) lo.boundingBox = g.boundingBox.clone(); return lo;
      };
      const lo = light('l', K[2]), last = lo && K[4] ? light('f', K[4]) : lo; if (!lo) continue;
      const e = m.matrix.elements, a = m.instanceMatrix.array, xz = new Float32Array(m.count * 2); let cx = 0, cz = 0, rr = 0;
      for (let k = 0; k < m.count; k++) { const x = a[k * 16 + 12], y = a[k * 16 + 13], z = a[k * 16 + 14]; xz[k * 2] = e[0] * x + e[4] * y + e[8] * z + e[12]; xz[k * 2 + 1] = e[2] * x + e[6] * y + e[10] * z + e[14]; cx += xz[k * 2]; cz += xz[k * 2 + 1]; }
      cx /= m.count; cz /= m.count; for (let k = 0; k < m.count; k++) rr = Math.max(rr, Math.hypot(xz[k * 2] - cx, xz[k * 2 + 1] - cz));
      L.push({ m, full: g, lo, last, xz, cx, cz, rr, d: K[3] });
    }
    st.farLod = L.length;
    if (!L.length) return;
    for (const c of L) {   // (when the track changes, Render frees only the shape in use: its pair goes with it)
      let busy = false; const all = new Set([c.full, c.lo, c.last]), free = () => { if (!busy) { busy = true; for (const o of all) o.dispose(); busy = false; } };
      for (const o of all) o.addEventListener('dispose', free);
    }
    const prev = out.dyn.afterCam;
    out.dyn.afterCam = (cam, car) => {
      if (prev) prev(cam, car);
      const px = cam.position.x, pz = cam.position.z;
      for (const c of L) {
        const dc = Math.hypot(c.cx - px, c.cz - pz); let near = dc < c.d - c.rr;   // (the whole chunk inside, or wholly beyond: no plant to look at)
        if (!near && dc < c.d + c.rr) { const P = c.xz, d2 = c.d * c.d; for (let k = 0; k < P.length && !near; k += 2) { const dx = P[k] - px, dz = P[k + 1] - pz; near = dx * dx + dz * dz < d2; } }
        const g = near ? c.full : dc < FAR.last + c.rr ? c.lo : c.last; if (c.m.geometry !== g) c.m.geometry = g;
      }
    };
  }

  World.ext.vPogledu = inView;   // (Tianmen and Koror too: js/world-tianmen.js, js/world-koror-obala.js)
  World.ext.chamarel = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
