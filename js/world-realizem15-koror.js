// WORLD — realizem 15: Koror, Palau (docs/realizem.md, »Postopek za vse proge«)
// The shore on both sides of the bridge as OpenStreetMap maps it, which the world does not draw: the elevation model has it under the sea and
// the bridge's stations (def.bridges) drop the game's ground to the sea floor beside the parapets. Hooked by wrapping PL_LOOK.koror.pre (the
// room: no palm, tree, mangrove or rock on it) and .extra (the drawing), loaded after js/world-prelaz.js.
// OSM -> the game's metres: tools/proga/geo.py's plane, then moved by (-5.66, -14.66), as the road's line was; checked on 516 buildings of
//   def.bld (median 0.05 m off) and on the road's line. (Until 21. 12. 2026 the points here lay 5.7 m and 14.7 m off, all of them in the lagoon.)
// Drawn (m after the start line; m from the road's centre line, right or left of it):
//   the ground: the park's shore (coastline 23715425, 0.55-0.68 km and on beside the causeway) and Babeldaob's southern tip by the bridge
//     (coastlines 436485187 and 100733897, 0.13-0.34 km): laid only where it stands above the game's own ground;
//   the small islet beside the causeway (coastline 758158356, place=islet, 0.5 ha, 1.04-1.08 km, left) with its service road 655299344; its scrub
//     (655299343) is in js/world-koror.js. The elevation model has 1.2-1.4 m on its near part and the canopy map (Meta / WRI) 1-10 m of growth; WorldCover (10 m) has it all as water;
//   the service roads in the park 181309697, 181309698, 655297251 and the road to the houses on the tip 181309695 (its part past the game's side road);
//   the pavilions (amenity=shelter, shelter_type=gazebo, on their footprints) 1034571505, 1034571506, 1034571507 in the park, 548645018,
//     548645019, 548645020 on the tip; the houses there 1034571511, 548645021, 548645016 (def.bld has all nine; the world leaves out what stands in the sea);
//   picnic tables (amenity=picnic_table) 6139875158, 6139893755, 6139893753 (right, 46-55 m), 6139893752, 6139893754 (right, 16-18 m), 6139898039 (left, 27 m);
//   the fitness station (leisure=fitness_station) 6139893749 (right, 30 m); the toilets (amenity=toilets) 9530541683 (0.28 km, right, 14 m);
//   the shower (amenity=shower) 9530541685 (left, 31 m);
//   the stream 548645036 (waterway=stream, the track's own data, def.streams; right, from 19 m beside the road, 152 m before the start line, down to
//     the pond 548645035); js/world-prelaz.js draws no stream. The track's other stream, 438543909, is 0.5 km from the road: not drawn.
//   the street lamps of the main road (lit=yes, 822-3961 m), on the left behind the barrier, one every 40 m (79 of them), and a low stone edge at the
//     water's line on the causeways (embankment=yes, 822-1218 and 1366-1540 m), on both sides where the lagoon lies beside the road: the user's
//     decisions of 23. 12. 2026. OSM has neither the lamps' spacing, side and form nor the edge's material: all of that is assumed.
// Not drawn again: the ponds 548387865 (2.44 km, right, 57 m) and 548645035 (js/world-prelaz.js draws both, def.lakes).
// Left out by the check in place(): the toilets 6139901317 and the showers 9530541686, 9530541684 (4-7 m from the centre line: on the game's wider
//   road or at its wall). Not drawn: the shelters' points 6139893756 and 6139893750 (the pavilions' footprints are the same shelters); the house
//   1034571513 (on the game's road); the slide 9530541664 (its form and direction not mapped); the steps 655298668; the viewpoint 6139874057; the names.
//   In js/world-koror-obala.js: the playground 1164303722, the piers 1034571508, 1034571514, 1034571515, the palms on the lawn (none mapped).
// Assumed (OSM maps outlines and points only): the shore 0.35 m above the sea and the lawn 1.4 m; the tables of wood, 1.8 m, along the road; the
//   pavilions open: a slab, posts about 3 m apart, a gable roof of corrugated iron in the island's colours (L.roofs); the houses one storey under the
//   same iron; the fitness station a frame of galvanised bars; the toilets a painted block hut (3.2 x 2.6 m); the shower a steel pole on a pad;
//   the stream's water 1.1-1.5 m wide between two low earth banks (no width mapped), on the ground as it is: no bed is cut into it.
// Drawn into the scenery chunks (scen.get): no new draw calls, only vertices. The game's terrain, the road and the driving are untouched.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.koror) return;
  const API = World.api, L = API.PL_LOOK.koror;
  const { box, caGround, caH, cyl, gable, lerp, rng, rpHash, sstep, vrNear, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); L.laidTaken = null; });   // (laidTaken: place sets it in each build; the last one holds that whole world)

  // [node, kind, x, z]: 0 picnic table, 1 fitness station, 2 toilets, 3 shower
  const ITEMS = [
    [6139875158, 0, -570.6, 191.4], [6139893755, 0, -576.7, 194.8], [6139893753, 0, -580.7, 206.6], [6139893752, 0, -552.5, 226.6], [6139893754, 0, -561.9, 228.0], [6139898039, 0, -538.0, 267.4],
    [6139893749, 1, -602.6, 233.7],
    [6139901317, 2, -587.9, 267.2], [9530541683, 2, -261.8, 99.9],
    [9530541686, 3, -592.8, 267.0], [9530541685, 3, -586.0, 292.6], [9530541684, 3, -253.7, 116.1],
  ];
  const ROOM = [1.2, 1.2, 2.2, 0.75], HALF = [0.85, 0.3, 1.5, 0.5];   // the footprint's radius; its half-depth across the road
  const CLEAR = 2.0;
  // [way, 0 pavilion / 1 house, x, z, length, width, angle]: the footprints (as def.bld's rows)
  const BLD = [
    [1034571505, 0, -566.6, 282.1, 11.0, 5.2, 3.1], [1034571506, 0, -540.7, 288.1, 11.4, 5.2, -0.35], [1034571507, 0, -543.4, 256.1, 10.5, 3.8, 1.31],
    [548645018, 0, -322.1, 91.2, 8.2, 6.0, 3.1], [548645019, 0, -319.9, 99.8, 8.2, 6.0, 3.1], [548645020, 0, -317.4, 109.2, 8.2, 6.0, -0.04],
    [1034571511, 1, -229.4, 72.7, 26.1, 7.3, -0.29], [548645021, 1, -257.7, 59.9, 21.4, 12.5, 2.92], [548645016, 1, -278.6, 138.5, 17.0, 10.3, 2.72],
  ];
  // the shores: [x, z, ...] round the land, and how many of the ring's edges are coastline (the rest closes it inland, on the game's own ground)
  const LAND = [
    { edges: 38, p: [-570.5, 172.4, -575.5, 174.0, -603.0, 199.7, -641.5, 233.6, -699.3, 277.8, -733.7, 301.1, -754.5, 314.3, -764.7, 328.7, -777.1, 343.7, -765.7, 364.4, -728.7, 337.1, -700.3, 340.0, -639.6, 317.4, -606.5, 317.4,
      -597.3, 308.1, -581.8, 292.3, -554.0, 292.7, -539.8, 303.9, -525.3, 299.1, -521.4, 312.6, -520.9, 317.5, -526.2, 322.4, -524.8, 325.9, -517.9, 320.1, -518.7, 312.2, -528.2, 280.7, -534.8, 266.2, -536.1, 258.7,
      -533.8, 245.7, -525.3, 245.6, -537.8, 219.4, -550.1, 222.0, -568.7, 224.6, -576.2, 213.8, -578.4, 202.7, -562.6, 188.9] },
    { edges: 15, p: [-112.9, 14.4, -302.6, 63.1, -340.5, 69.7, -330.4, 122.8, -334.8, 124.9, -332.6, 130.8, -317.2, 147.9, -312.1, 153.6, -303.1, 160.8, -283.7, 191.7, -277.2, 202.9, -273.5, 200.2, -300.9, 157.0, -214.1, 127.9,
      -198.7, 112.7, -165.2, 98.1] },
    { edges: 36, p: [-930.2, 466.3, -942.5, 475.9, -950.8, 483.6, -951.0, 484.3, -950.7, 485.2, -936.6, 502.9, -915.0, 525.3, -898.7, 541.4, -889.5, 549.9, -884.7, 555.5, -877.9, 563.9, -872.0, 573.1, -866.8, 581.1, -857.9, 592.7,
      -852.0, 604.6, -849.1, 608.9, -845.5, 610.5, -840.6, 610.9, -837.4, 610.4, -832.0, 608.9, -827.7, 606.2, -826.0, 602.9, -826.1, 598.0, -831.0, 588.9, -841.8, 571.4, -845.1, 565.9, -849.7, 557.1, -855.0, 546.8,
      -860.9, 538.6, -870.2, 527.0, -878.2, 518.2, -893.9, 501.7, -902.2, 493.3, -912.1, 483.3, -920.6, 474.9, -929.3, 466.5] },
  ];
  // the service roads [x, z, ...]
  const PATHS = [
    [-609.9, 217.2, -596.1, 229.7, -589.5, 241.0, -583.7, 253.5, -582.1, 260.3, -582.0, 266.3, -538.5, 274.3],
    [-729.3, 322.5, -732.5, 313.3, -732.0, 310.2, -730.4, 307.4, -683.3, 276.3, -636.0, 238.3, -620.0, 225.5, -609.9, 217.2, -582.1, 191.7, -575.4, 185.9],
    [-582.0, 266.3, -583.2, 272.4, -585.0, 277.3, -589.0, 283.2, -594.2, 289.0, -601.4, 293.7, -620.3, 301.8, -653.8, 310.3, -696.5, 321.5, -702.7, 321.4],
    [-161.3, 46.6, -255.9, 74.5, -319.9, 71.4],
    [-931.6, 480.2, -907.0, 503.9],
  ];
  const SHORE = 0.35, LAWN = 1.4, DEEP = -1.8, RISE = 5, SKIRT = 6, WAY = 2.2, FOOT = 3.2;   // (FOOT: metres over the lawn up to which a bank is mown with it)
  const GRASS = [0.31, 0.43, 0.2], DRY = [0.38, 0.46, 0.23], SAND = [0.58, 0.53, 0.4], WET = [0.36, 0.34, 0.27], ASPH = [0.36, 0.36, 0.35];
  const TOE = API.LOD.tier > 0 ? [0.17, 0.29, 0.11] : [0.22, 0.23, 0.1], DEEPG = [0.2, 0.34, 0.13], WORN = [0.55, 0.49, 0.36], CORAL = [0.54, 0.49, 0.39];
  const WOOD = [0.5, 0.36, 0.22], WOOD_TOP = [0.6, 0.45, 0.3], CONC = [0.66, 0.64, 0.6], CONC_TOP = [0.74, 0.72, 0.68], POST = [0.8, 0.78, 0.74],
    WALL = [0.86, 0.84, 0.78], STEEL = [0.66, 0.68, 0.7], DOOR = [0.34, 0.52, 0.6], GLASS = [0.14, 0.17, 0.2];
  const WATER = [0.2, 0.31, 0.32], GLINT = [0.36, 0.48, 0.48], EARTH = [0.45, 0.35, 0.27], MUD = [0.27, 0.22, 0.17];   // (the stream's water, its paler ripples, its banks, the wet earth at its edge)
  const BED = [-1.75, -1.1, -0.75, 0, 0.75, 1.1, 1.75], STEP = 0.5, BAND = 60, MIN = 6, BROOM = 2.2;   // (across the stream: the banks' feet, their crests, the water's edges, its middle; a sample every half metre; only a stream that comes this near the road; no stretch under 6 m; its room)
  const LAMP = [822, 40, 79], LAMP_O = 1;   // the street lamps: the first one (m after the start line), the step, how many; metres behind the barrier's line
  const EDGE = [[822, 1232, 1218], [1366, 1540, 1540]], ROCK = [0.36, 0.35, 0.32], ROCK_TOP = [0.44, 0.43, 0.385];   // the causeways with the stone edge [from, to on the left, to on the right]; its stones
  let SEA = 0;
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

  // metres from the shore: + on the land, - out in the water
  function shore(R, x, z) {
    const p = R.p, n = p.length / 2; let ins = false, m = 1e9;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, xi = p[2 * i], zi = p[2 * i + 1], dx = p[2 * j] - xi, dz = p[2 * j + 1] - zi;
      if ((zi > z) !== (zi + dz > z) && x < xi + dx * (z - zi) / dz) ins = !ins;
      if (i >= R.edges) continue;
      const t = Math.max(0, Math.min(1, ((x - xi) * dx + (z - zi) * dz) / (dx * dx + dz * dz)));
      m = Math.min(m, Math.hypot(x - xi - dx * t, z - zi - dz * t));
    }
    return ins ? m : -m;
  }
  // the laid ground's height; beside the road never above 0.8 m under it (the bridge's wall stands over it)
  function landY(R, x, z, sd) {
    const y = SEA + (sd >= 0 ? lerp(SHORE, LAWN, sstep(0, RISE, sd)) : lerp(SHORE, DEEP, sstep(0, SKIRT, -sd))), n = vrNear(x, z);
    return n.i >= 0 && n.dd < 12 ? Math.min(y, n.h - 0.8) : y;
  }
  // the ground a thing stands on: the laid one or the game's, the higher
  function ground(x, z, base) {
    let y = (base || caGround)(x, z);
    for (const R of LAND) { const sd = shore(R, x, z); if (sd > -SKIRT) y = Math.max(y, landY(R, x, z, sd)); }
    return y;
  }

  // metres to the nearest service road's middle line (js/world-koror-obala.js: no palm on one)
  L.laidWay = (x, z) => { let m = 1e9; for (const p of PATHS) for (let k = 0; k + 3 < p.length; k += 2) { const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], t = Math.max(0, Math.min(1, ((x - p[k]) * dx + (z - p[k + 1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - p[k] - dx * t, z - p[k + 1] - dz * t)); } return m; };
  L.laidGround = ground;   // (js/world-koror.js: the small islet's scrub stands on it)
  // 0 to 1: the foot of the banks over the two parks' lawns, mown with them as far up as a mower gets, its upper edge ragged (L.gcol in js/world-koror-obala.js: before the terrain
  // is built, so on caH). Without it the lawn ended in five-metre teeth against the dark floor of the wood
  const PARK = LAND.slice(0, 2).map(R => { const X = R.p.filter((_, i) => !(i & 1)), Z = R.p.filter((_, i) => i & 1); return { R, a: Math.min(...X), b: Math.max(...X), c: Math.min(...Z), d: Math.max(...Z) }; });
  L.laidFoot = (x, z) => {
    for (const { R, a, b, c, d } of PARK) if (x > a && x < b && z > c && z < d) { const sd = shore(R, x, z); if (sd > 0) { const f = sstep(0, 2, sd) * sstep(FOOT, 0.45 * FOOT, caH(x, z) - landY(R, x, z, sd) + 1.2 * (rpHash(Math.round(x), Math.round(z)) - 0.5)); vrNear(x, z); API.caNear(x, z); return f; } }   // (the shared answers are left as they were asked: the caller may still hold them)
    return 0;
  };

  // the laid ground as drawn: its triangles by 6 m cells, and the height of the drawn ground (the laid one or the game's, the higher)
  const TRI = new Map(), cell = (x, z) => Math.floor(x / 6) + ',' + Math.floor(z / 6);
  function keep(a, b, c) {
    for (let i = Math.floor(Math.min(a[0], b[0], c[0]) / 6); i <= Math.floor(Math.max(a[0], b[0], c[0]) / 6); i++) for (let j = Math.floor(Math.min(a[2], b[2], c[2]) / 6); j <= Math.floor(Math.max(a[2], b[2], c[2]) / 6); j++) {
      const k = i + ',' + j; if (!TRI.has(k)) TRI.set(k, []); TRI.get(k).push([a, b, c]);
    }
  }
  const UP5 = [0, 5, 0];
  function drawn(x, z, col) {   // (col: gets the laid ground's own colour there, and in col.n its light)
    let y = caGround(x, z);
    for (const [a, b, c] of TRI.get(cell(x, z)) || []) {
      const D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / D, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / D;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const w = 1 - u - v, h = u * a[1] + v * b[1] + w * c[1]; if (h <= y) continue;
      y = h; if (col) { const N = [a, b, c].map(p => p.n || UP5); for (let i = 0; i < 3; i++) col[i] = u * a.c[i] + v * b.c[i] + w * c.c[i]; col.n = UP5.map((_, i) => u * N[0][i] + v * N[1][i] + w * N[2][i]); }
    }
    return y;
  }
  // where the banks rise out of the parks' lawns, a point for every metre or so beside the road (js/world-koror-obala.js: tall grass on it)
  const RIM = []; L.laidEdge = RIM;
  function toe(x0, z0, S) {
    const y = SEA + LAWN, up = (x, z) => caGround(x, z) > y;
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) { const x = x0 + i, z = z0 + j, u = up(x, z);
      for (let k = 0; k < 2; k++) { const X = x + k, Z = z + 1 - k; if (up(X, Z) === u) continue; const px = (x + X) / 2, pz = (z + Z) / 2, n = vrNear(px, pz); if (n.i >= 0 && n.dd > 1.5 && n.dd < 45) RIM.push([px, pz]); } }
  }
  L.laidDrawn = drawn;   // (js/world-koror-obala.js: the waterline)

  // the last two triangles of g: their corners with a light of their own (v.n) get it, l long
  const tilt = (g, V, l) => { const o = g.P.length - 18; for (const v of V) if (v.n) { const m = l / Math.hypot(...v.n); for (let k = 0; k < 18; k += 3) if (v[0] === g.P[o + k] && v[2] === g.P[o + k + 2]) for (let i = 0; i < 3; i++) g.N[o + k + i] = v.n[i] * m; } };
  // the laid ground on a 5 m grid over each ring and the skirt beyond it, where it stands above the game's
  function land(scen) {
    const snov = (a, n, l) => { if (L.snov) L.snov(scen.get(a[0], a[2]), n, l); }; TRI.clear(); RIM.length = 0; let EDGE0 = 0; while (EDGE0 > -SKIRT && lerp(SHORE, DEEP, sstep(0, SKIRT, -EDGE0)) > 0) EDGE0 -= 0.05;   // (where the skirt goes under the water)
    for (const R of LAND) {
      const S = R === LAND[2] ? 2.5 : 5;   // (the islet is small and close to the road: the edge of its lawn is seen from ten metres)
      const X = R.p.filter((_, i) => !(i & 1)), Z = R.p.filter((_, i) => i & 1), x0 = Math.min(...X) - SKIRT - S, z0 = Math.min(...Z) - SKIRT - S;
      const nx = Math.ceil((Math.max(...X) + SKIRT + S - x0) / S) + 1, nz = Math.ceil((Math.max(...Z) + SKIRT + S - z0) / S) + 1, V = [];
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        let x = x0 + i * S + (rpHash(i, j) - 0.5) * 0.3 * S, z = z0 + j * S + (rpHash(j, i + 50) - 0.5) * 0.3 * S, sd = shore(R, x, z);
        // a corner of the grid near the waterline is moved onto it: the water's edge then runs along the grid's sides, not in 5 m teeth across them
        if (Math.abs(sd - EDGE0) < S * 0.62) { const gx = shore(R, x + 0.5, z) - shore(R, x - 0.5, z), gz = shore(R, x, z + 0.5) - shore(R, x, z - 0.5), g = Math.hypot(gx, gz); if (g > 0.5) { x -= gx / g * (sd - EDGE0); z -= gz / g * (sd - EDGE0); sd = shore(R, x, z); } }
        const v = [x, 0, z]; V.push(v); v.sd = sd;
        if (sd < -SKIRT - 9) continue;   // (out in the water)
        const n = vrNear(x, z); v[1] = landY(R, x, z, sd); const near = n.i >= 0 && n.dd < 60; v.over = v[1] > caGround(x, z) + 0.05 && !(n.i >= 0 && n.dd < 1);
        const k = 1 + (S < 5 && sd < 4 ? 0.05 : 0.2) * (rpHash(i + 9, j + 4) - 0.5), c = sd < 0 ? mix(SAND, WET, sstep(0, 4, -sd)) : mix(SAND, GRASS, sstep(1, 5, sd)), q = sd > 4 ? 0.7 * rpHash(Math.floor(x / 17) + 3, Math.floor(z / 17) + 7) * rpHash(i + 31, j + 17) : 0; v.c = mix(c, DRY, q).map(a => a * k);
        // the lawn is worn: greener and drier parts of 15-40 m, bare sandy earth in small spots and along the service roads (where exactly is in no source)
        if (sd > 3) { const a = Math.sin(x * 0.11 + 1.3) + Math.sin(z * 0.13 + x * 0.05) + 0.8 * Math.sin((x - z) * 0.19), w = Math.max(sstep(0.62, 0.95, rpHash(i + 71, j + 29)) * sstep(0.4, 1.4, a), 0.6 * sstep(6, 2.5, L.laidWay(x, z)) * rpHash(i + 5, j + 61)); v.c = mix(mix(v.c, a > 0 ? DRY : DEEPG, 0.6 * sstep(0.2, 1.8, Math.abs(a))), WORN, 0.75 * w * sstep(3, 6, sd)); }
        // under the banks the parks' lawns are longer and darker, and their light turns over towards the bank's: the two grounds differ little where they meet
        if (S === 5 && sd > 3 && near) { const g = []; for (let k = 0; k < 8; k++) g.push(caGround(x + 3 * Math.cos(k * Math.PI / 4), z + 3 * Math.sin(k * Math.PI / 4))); const f = sstep(-1.6, 0.4, Math.max(...g) - v[1]);
          if (f > 0) { v.c = mix(v.c, TOE, 0.85 * f); let p = 0, q = 0; g.forEach((h, k) => { p += h * Math.cos(k * Math.PI / 4) / 12; q += h * Math.sin(k * Math.PI / 4) / 12; }); const t = f * Math.min(1, 0.5 / (Math.hypot(p, q) || 1)), l = 5 / Math.hypot(p * t, 1, q * t); v.n = [-p * t * l, l, -q * t * l]; } }
      }
      for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) {
        const a = V[j * nx + i], b = V[j * nx + i + 1], c = V[(j + 1) * nx + i], d = V[(j + 1) * nx + i + 1];
        if (!(a.c && b.c && c.c && d.c) || Math.max(a.sd, b.sd, c.sd, d.sd) < -SKIRT || !(a.over || b.over || c.over || d.over)) continue;
        if (S === 5 && !(a.over && b.over && c.over && d.over) && Math.min(a.sd, b.sd, c.sd, d.sd) > RISE) toe(x0 + i * S, z0 + j * S, S);
        // (split along the waterline, not across it)
        const off = (v) => Math.min(S, Math.abs(v.sd - EDGE0));
        if (off(b) + off(c) < off(a) + off(d) - 0.5) { scen.get(a[0], a[2]).quadUp(b, d, c, a, [b.c, d.c, c.c, a.c]); snov(a, 2, 5); keep(b, d, c); keep(b, c, a); }
        else { scen.get(a[0], a[2]).quadUp(a, b, d, c, [a.c, b.c, d.c, c.c]); snov(a, 2, 5); keep(a, b, d); keep(a, d, c); }
        tilt(scen.get(a[0], a[2]), [a, b, c, d], 5);
      }
    }
  }
  // the service roads: a strip lying on the ground as drawn, in pieces of a metre and a half with a crown in the middle (longer ones let the lawn's corners through), none under the game's road or where the ground is the game's
  function paths(scen) {
    const fine = API.LOD.tier > 0, none = (x, z) => { const v = vrNear(x, z); return (v.i >= 0 && v.dd < WAY + 1.5) || caGround(x, z) > SEA + LAWN - 0.1 || !LAND.some(R => shore(R, x, z) > 2); };
    for (const p of PATHS) for (let k = 0; k + 3 < p.length; k += 2) {
      // the islet's way: two wheel tracks of crushed coral in the grass, as the mouths are drawn (dovozi in js/world-koror-obala.js), dying out in the lawn; what it is made of is in no source
      // (a way's columns: 0 its crown, 1 the asphalt's edge, 2 the lawn beside it. The edge wanders by up to 0.3 m and the grass has grown 0.4-1 m in over it, as on any way that
      // nobody trims; the asphalt is in patches of slightly different grey. Assumed: OSM draws the ways' middle lines only)
      const coral = p === PATHS[4], W = coral ? [-2, -1.2, -0.45, 0, 0.45, 1.2, 2] : fine ? [-2, -1, 0, 1, 2] : [-2, -1, 1, 2];
      const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], len = Math.hypot(dx, dz), n = Math.ceil(len / (fine || coral ? 1.5 : 5)), ux = dx / len, uz = dz / len;
      const gone = Array.from({ length: n }, (_, q) => none(p[k] + dx * (q + 0.5) / n, p[k + 1] + dz * (q + 0.5) / n));
      // (where a way is lost under a bank the grass has grown over its last metres: 0 there, else 1)
      const open = (q, w) => { let m = 9; for (let j = 0; j < n; j++) if (gone[j]) m = Math.min(m, j < q ? q - j - 1 : j - q); return m * len / n - (m ? 1.6 * rpHash(q + 3, w + 5) + (w ? 0.5 : 0) : 0) > 2.2 ? 1 : 0; };
      const worn = (e, q) => { const h = rpHash(q + 7, e + 3); return sstep(0, 5, len * (1 - q / n)) * (e === 0 || e === 6 ? 0 : e === 3 ? 0.55 * h : 0.8 + 0.2 * h); };
      const row = (q) => { const x = p[k] + dx * q / n, z = p[k + 1] + dz * q / n; return W.map((w, e) => { if (coral) { const f = w * (1 + 0.16 * (rpHash(q, e + 11) - 0.5)), a = x - uz * f, b = z + ux * f, own = GRASS.slice(), v = [a, drawn(a, b, own) + (Math.abs(w) > 1.9 ? 0.02 : 0.07), b]; v.c = mix(own, CORAL, worn(e, q)); return v; }
         const s = Math.sign(w), out = w * s > 1, r = (m) => rpHash(Math.round(x * 3) + m, Math.round(z * 3) + 7 * s), f = w ? s * (WAY - 0.1 + 0.6 * (r(0) - 0.5) + (out ? 0.4 + 0.6 * r(41) : 0)) : 0;
         const a = x - uz * f, b = z + ux * f, own = GRASS.slice(), y = drawn(a, b, own), o = out ? 0 : open(q, w), v = [a, fine ? y + (out ? 0.03 : (w ? 0.07 : 0.11) * (0.3 + 0.7 * o)) : ground(a, b) + (out ? 0.05 : 0.09), b];
         const tone = 0.93 + 0.14 * rpHash(Math.round(x / 4) + 31, Math.round(z / 4) + 13); v.c = mix(own, ASPH.map(c => c * tone), o * (w ? 1 - 0.3 * r(17) : 1)); v.n = own.n; v.o = o; v.out = out; return v; }); };
      for (let q = 0; q < n; q++) {
        if (gone[q]) continue;
        const mx = p[k] + dx * (q + 0.5) / n, mz = p[k + 1] + dz * (q + 0.5) / n, a = row(q), b = row(q + 1), g = scen.get(mx, mz); if (!coral && a.concat(b).every(v => !v.o)) continue;   // (all grass: the lawn itself is seen)
        for (let e = 0; e + 1 < a.length; e++) { g.quadUp(a[e], a[e + 1], b[e + 1], b[e], [a[e], a[e + 1], b[e + 1], b[e]].map(v => v.c)); if (L.snov) L.snov(g, 2, coral ? 5 : 4.6); if (!coral) { tilt(g, [a[e], a[e + 1], b[e + 1], b[e]], 4.6); tilt(g, [a[e], a[e + 1], b[e + 1], b[e]].filter(v => v.out), 5); } }   // (the lawn's corners are the lawn's: 5)
      }
    }
  }

  const corners = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang); return [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b.x + c * u * b.L / 2 - s * v * b.W / 2, b.z + s * u * b.L / 2 + c * v * b.W / 2]); };
  function place({ P, exclPush, blds }) {
    SEA = P.sea !== null ? P.sea : 0;
    const items = [], room = [], houses = [], own = [];
    L.laidTaken = (x, z) => own.some(e => Math.hypot(e.x - x, e.z - z) < e.r + 2);   // (a table, a pavilion, a house or a stream there; js/world-koror-obala.js)
    for (const [, kind, x, z] of ITEMS) {
      if (ground(x, z, caH) < SEA + 0.3) continue;   // (before the terrain, so on caH, which keeps nothing: caGround would fill the terrain's grid before the walls' banks are known)
      if (vrWater(x, z).e > -ROOM[kind] - 1) continue;   // (in a pond: def.lakes; vrWater knows no stream)
      const v = vrNear(x, z); if (v.i < 0 || v.dd < CLEAR + HALF[kind]) continue;
      const i = v.i; items.push({ kind, x, z, side: v.lat > 0 ? 1 : -1, rot: Math.atan2(T.tz[i], T.tx[i]) }); own.push(exclPush(x, z, ROOM[kind] + 0.8));
    }
    for (const [, kind, x, z, Lb, Wb, ang] of BLD) {
      const b = { kind, x, z, L: Lb, W: Wb, ang };
      if (blds.some(q => Math.hypot(q.x - x, q.z - z) < 1)) continue;   // (the world draws it itself)
      if (corners(b).some(([a, c]) => { const v = vrNear(a, c); return v.i >= 0 && v.dd < 0.8; })) continue;   // (clear of the road's wall)
      houses.push(b); own.push(exclPush(x, z, Math.hypot(Lb, Wb) / 2 + 1));
    }
    for (const R of LAND) { const X = R.p.filter((_, i) => !(i & 1)), Z = R.p.filter((_, i) => i & 1);   // (nothing of the lagoon's, the mangroves, on the laid ground)
      for (let x = Math.min(...X); x < Math.max(...X) + 8; x += 8) for (let z = Math.min(...Z); z < Math.max(...Z) + 8; z += 8) if (shore(R, x, z) > -3 && caH(x, z) < SEA + 0.4) room.push(exclPush(x, z, 6)); }
    const beds = [];
    for (const st of T.def.streams || []) {   // (a stream's stretches: the whole bed beyond the barrier line, on dry ground, to the water's edge)
      const all = line(st.p); let run = [];
      if (!all.some(q => { const v = vrNear(q.x, q.z); return v.i >= 0 && v.d <= BAND; })) continue;
      const end = () => { if (run.length * STEP >= MIN) { beds.push(run); for (let k = 0; k < run.length; k += 3) own.push(exclPush(run[k].x, run[k].z, BROOM)); } run = []; };
      all.forEach((q, k) => {
        const a = all[Math.max(0, k - 1)], b = all[Math.min(all.length - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
        if (BED.every(u => { const w = vrNear(q.x + nx * u, q.z + nz * u); return w.i < 0 || w.dd >= 0.4; }) && caH(q.x, q.z) >= SEA + 0.1 && vrWater(q.x, q.z).e <= 0) run.push({ x: q.x, z: q.z, nx, nz }); else end();
      });
      end();
    }
    const near = blds.filter(b => beds.some(Q => Q.some(q => Math.hypot(q.x - b.x, q.z - b.z) < 30)));   // (the buildings by a stream; js/world-koror.js takes its halls out of blds afterwards)
    return { items, houses, beds, near, own: own.concat(room) };
  }

  // a stream's line: a sample every half metre, the corners at its points rounded (a mean over 4 m)
  function line(p) {
    const raw = [];
    for (let k = 0; k + 3 < p.length; k += 2) {
      const n = Math.max(1, Math.round(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / STEP));
      for (let j = 0; j < n; j++) raw.push([lerp(p[k], p[k + 2], j / n), lerp(p[k + 1], p[k + 3], j / n)]);
    }
    raw.push([p[p.length - 2], p[p.length - 1]]);
    return raw.map((q, i) => { const w = Math.min(4, i, raw.length - 1 - i); let x = 0, z = 0;
      for (let j = i - w; j <= i + w; j++) { x += raw[j][0]; z += raw[j][1]; }
      return { x: x / (2 * w + 1), z: z / (2 * w + 1) }; });
  }
  // the streams, as js/world-realizem15-savusavu.js draws them: a row of points every metre, the water level across, 5 cm over the highest ground
  // under it, the banks' feet and both ends in the ground
  function brooks(scen, runs, R) {
    const bank = mix(EARTH, L.grass || GRASS, 0.6), sh = (c, k) => c.map(a => a * k);
    for (const Q of runs) {
      const S = [], V = [], m1 = Math.floor((Q.length - 1) / 2);
      for (let k = 0; k <= m1 / 2 + 1; k++) V.push(BED.map((u, j) => (j === 3 ? 0 : u * (0.72 + R() * 0.28))));   // (each edge wanders within its widest line: a new value every 2 m)
      for (let k = 0; k < Q.length; k += 2) {
        const h = k / 4, i = Math.floor(h), t = Math.min(1, 0.45 + 0.55 * Math.min(k / 2, m1 - k / 2) / 3), q = Q[k];   // (narrowing over its last 3 m)
        const p = BED.map((_, j) => { const u = lerp(V[i][j], V[i + 1][j], h - i) * t, x = q.x + q.nx * u, z = q.z + q.nz * u; return [x, caGround(x, z), z]; }), w = Math.max(p[2][1], p[3][1], p[4][1]) + 0.05;
        p[0][1] -= 0.1; p[6][1] -= 0.1; for (const j of [1, 5]) p[j][1] = Math.max(p[j][1] + 0.1, w + 0.1); for (const j of [2, 3, 4]) p[j][1] = w;
        const b = [0, 1].map(() => sh(bank, 0.9 + R() * 0.2)), m = mix(WATER, GLINT, R() < 0.3 ? 0.5 + R() * 0.5 : R() * 0.2);
        S.push({ p, c: [b[0], b[0], MUD, m, MUD, b[1], b[1]], e: [WATER, m, WATER] });
      }
      for (const s of [S[0], S[S.length - 1]]) for (const v of s.p) v[1] = caGround(v[0], v[2]) - 0.1;
      for (let k = 0; k + 1 < S.length; k++) {
        const a = S[k], b = S[k + 1], g = scen.get(a.p[3][0], a.p[3][2]);
        for (let j = 0; j < 6; j++) {
          const wet = j === 2 || j === 3, ca = wet ? a.e : a.c, cb = wet ? b.e : b.c, i = wet ? j - 2 : j;
          g.quadUp(a.p[j], a.p[j + 1], b.p[j + 1], b.p[j], [ca[i], ca[i + 1], cb[i + 1], cb[i]]);
        }
      }
    }
  }

  // the place's frame (u along the road, v across it, +v to the road's right) and the ground under its footprint
  function site(o, hu, hv) {
    const c = Math.cos(o.rot), s = Math.sin(o.rot), at = (u, v) => [o.x + u * c - v * s, o.z + u * s + v * c];
    const laid = ground(o.x, o.z, () => -1e9) > caGround(o.x, o.z);   // (on the laid ground: the bank of the road at a corner does not lift the floor)
    let lo = 1e9, hi = -1e9;
    for (const [u, v] of [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv], [0, 0]]) { const [x, z] = at(u, v), y = ground(x, z, laid ? () => -1e9 : caGround); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    return { at, lo, hi };
  }

  // the lamps' feet; one that would stand in a side road's mouth or a house moves along the road, 2 m at a time
  function lamps(blds) {
    const ways = (T.def.stranske || []).filter(w => w[1] < 0), out = [];
    const free = (x, z) => {
      if (vrNear(x, z).dd < 0.6) return false;   // (another stretch of the road)
      if (blds.some(b => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang), s = Math.sin(b.ang); return Math.abs(c * dx + s * dz) < b.L / 2 + 0.8 && Math.abs(c * dz - s * dx) < b.W / 2 + 0.8; })) return false;
      return !ways.some(w => { const p = w[6]; for (let k = 0; k + 3 < p.length; k += 2) { const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], t = Math.max(0, Math.min(1, ((x - p[k]) * dx + (z - p[k + 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - p[k] - dx * t, z - p[k + 1] - dz * t) < w[3] / 2 + 2.2) return true; } return false; });
    };
    for (let k = 0; k < LAMP[2]; k++) for (let q = 0; q < 17; q++) {
      const d = LAMP[0] + LAMP[1] * k + (q & 1 ? -1 : 1) * 2 * Math.ceil(q / 2), i = T.idx(T.startS + d), o = -(T.bl[i] + LAMP_O), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      if (free(x, z)) { out.push({ x, z, d, a: Math.atan2(T.nz[i], T.nx[i]) }); break; }
    }
    return out;
  }
  // one loose stone of the bank: an angular lump, four uneven corners at its foot and a short ridge on top, six faces
  function rock(g, x, z, s, y0, y1, r, col, k) {
    const c = Math.cos(r), e = Math.sin(r), h = (q) => rpHash(k * 13 + q, Math.round(x)) - 0.5, at = (u, v, y) => [x + c * u - e * v, y, z + e * u + c * v], m = at(0, 0, y0 * 0.6 + y1 * 0.4);
    const F = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], q) => at(a * s * (0.52 + 0.3 * h(q)), b * s * (0.4 + 0.26 * h(q + 4)), y0)), A = at(-s * (0.2 + 0.24 * h(8)), s * 0.34 * h(9), y1), B = at(s * (0.24 + 0.2 * h(10)), s * 0.34 * h(11), y1 - (y1 - y0) * 0.3 * (h(12) + 0.5));
    g.quadO(F[0], F[1], B, A, col, m); g.triO(F[1], F[2], B, col, m); g.quadO(F[2], F[3], A, B, col, m); g.triO(F[3], F[0], A, col, m); if (L.snov && API.LOD.tier > 0) L.snov(g, 6, 4.2);
  }
  // the stone edge: a low bank of dumped stone where the bank's ground goes under the water, its crest 0.3-0.5 m above it and its foot under it; none where the land goes on. The photographs of Koror's causeways show
  // grey-brown, angular stones of 0.2-0.5 m, close together, down to the water, no blocks in a row. Above NIZKA they are painted on the bank (js/world-koror-obala.js, the normals' length 7.6) and loose ones lie
  // on it; on NIZKA the bank has faces only, each with its own grey
  function edge(scen) {
    const hi = API.LOD.tier > 0, ROWS = hi ? [[-1.05, 0], [-0.4, 0.4], [0.45, 0.07], [1.5, -0.8]] : [[-0.9, 0], [-0.1, 0.42], [1.15, -0.55]];   // (across the bank: metres from the waterline towards the water, metres above the water; the first row lies in the ground)
    let n = 0;
    for (const [a, bl, br] of EDGE) for (const sg of [-1, 1]) {
      const row = [], b = sg < 0 ? bl : br;
      for (let d = a; d <= b; d += 1.3) {
        const f = (T.startS + d) / T.ds, i = Math.floor(f), t = f - i, at = (o) => [lerp(T.px[i] + sg * T.nx[i] * o, T.px[i + 1] + sg * T.nx[i + 1] * o, t), lerp(T.pz[i] + sg * T.nz[i] * o, T.pz[i + 1] + sg * T.nz[i + 1] * o, t)];
        const bar = lerp(sg > 0 ? T.br[i] : T.bl[i], sg > 0 ? T.br[i + 1] : T.bl[i + 1], t); let o = bar + 0.6;
        while (o < bar + 9 && drawn(...at(o)) > SEA + 0.05) o += 0.2;
        row.push(o < bar + 9 && drawn(...at(o + 3)) < SEA ? { o, at, nx: sg * T.nx[i], nz: sg * T.nz[i] } : null);
      }
      const p = row.map((q, k) => { if (!q) return null; let s = 0, m = 0; for (let j = k - 2; j <= k + 2; j++) if (row[j]) { s += row[j].o; m++; } return q.at(s / m); });   // (the terrain's facets smoothed out of its line)
      // the bank's cross rows, one every 0.65 m: [the points, their greys, the way along, the way out to the water]
      const X = []; for (let k = 0; k < p.length; k++) { const q = p[k], v = p[k + 1]; if (!q) { X.push(null); continue; } X.push([q, row[k]]); X.push(v && Math.hypot(v[0] - q[0], v[1] - q[1]) < 3 ? [[(q[0] + v[0]) / 2, (q[1] + v[1]) / 2], row[k]] : null); }
      const C = X.map((c, j) => {
        if (!c) return null; const u = (X[j - 1] || c)[0], v = (X[j + 1] || c)[0], l = Math.hypot(v[0] - u[0], v[1] - u[1]); if (l < 0.01) return null;
        const e = (v[0] - u[0]) / l, f = (v[1] - u[1]) / l, s = -f * c[1].nx + e * c[1].nz < 0 ? -1 : 1, tx = -f * s, tz = e * s, h = (q) => rpHash(j * 5 + q, 91 + sg) - 0.5;
        return { e, f, tx, tz, P: ROWS.map(([o, y], r) => { const w = o + h(r) * (r ? 0.5 : 0.8), g = h(r + 6) * 0.3, x = c[0][0] + tx * w + e * g, z = c[0][1] + tz * w + f * g, G = r < 2 ? drawn(x, z) : 0; return [x, r ? Math.max(SEA + y * (1 + 0.7 * h(r + 12)) + (r === 2 ? 0.1 * h(3) : 0), r < 2 ? G + 0.07 : -1e9) : G - 0.07, z]; }) };
      });
      const N = hi && C.map((c, j) => c && c.P.map((q, r) => { const u = (C[j - 1] || c).P[r], v = (C[j + 1] || c).P[r], a = c.P[Math.max(0, r - 1)], b = c.P[Math.min(ROWS.length - 1, r + 1)], A = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], B = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1) || 1; return n.map(w => w / l); }));
      for (let j = 0; j + 1 < C.length; j++) {
        const u = C[j], v = C[j + 1]; if (!u || !v) continue;
        const g = scen.get(u.P[1][0], u.P[1][2]), grey = (q, r) => { const w = 0.84 + 0.34 * rpHash(q * 3 + r, 77 + sg), b = rpHash(q * 3 + r, 83 + sg); return [w * (1 + 0.07 * b), w, w * (1 - 0.1 * b)].map((c, i) => c * (r && r === ROWS.length - 1 ? ROCK : ROCK_TOP)[i]); };
        for (let r = 0; r + 1 < ROWS.length; r++) {
          const A = u.P[r], B = v.P[r], D = v.P[r + 1], E = u.P[r + 1], m = [(A[0] + D[0]) / 2, Math.min(A[1], D[1]) - 4, (A[2] + D[2]) / 2];
          if (hi) { g.quadON(A, B, D, E, N[j][r], N[j + 1][r], N[j + 1][r + 1], N[j][r + 1], m, grey(j, r), grey(j + 1, r), grey(j + 1, r + 1), grey(j, r + 1)); if (L.snov) L.snov(g, 2, 7.6); }
          else { const c = (q) => grey(j, r + q).map(w => w * (0.4 + 0.42 * rpHash(j * 2 + q, 61 + r))); if (rpHash(j, r + 53) < 0.5) { g.triO(A, B, D, c(0), m); g.triO(A, D, E, c(1), m); } else { g.triO(A, B, E, c(0), m); g.triO(B, D, E, c(1), m); } }
        }
        n++; if (!hi) continue;
        const h = (q) => rpHash(j * 7 + q, 97 + sg), w = h(0) * 1.75 - 0.75, s = 0.34 + 0.4 * h(1) * h(1) + 0.1 * h(2), t = w < -0.4 ? 0 : w < 0.45 ? 1 : 2, q = (w - ROWS[t][0]) / (ROWS[t + 1][0] - ROWS[t][0]), a = u.P[t], b = u.P[t + 1], y = lerp(a[1], b[1], q), c = 0.8 + 0.42 * h(3), br = h(4) * 0.1;
        rock(g, lerp(a[0], b[0], q), lerp(a[2], b[2], q), s, y - 0.14, y + s * (0.3 + 0.24 * h(5)), h(6) * 6.3, [ROCK_TOP[0] * c * (1 + br), ROCK_TOP[1] * c, ROCK_TOP[2] * c * (1 - br)], j);
      }
    }
    return n;
  }

  function table(g, o) {
    const { at, lo, hi } = site(o, 0.9, 0.8), y = (lo + hi) / 2, r = o.rot;
    { const [x, z] = at(0, 0); box(g, x, y + 0.71, z, 1.8, 0.05, 0.74, r, WOOD, WOOD_TOP, true); }   // (the top)
    for (const v of [-0.62, 0.62]) { const [x, z] = at(0, v); box(g, x, y + 0.41, z, 1.8, 0.05, 0.28, r, WOOD, WOOD_TOP, true); }   // (the benches)
    for (const u of [-0.68, 0.68]) {
      { const [x, z] = at(u, 0); box(g, x, y + 0.35, z, 0.07, 0.06, 1.5, r, WOOD, null, true); }   // (the rail under the benches)
      for (const v of [-0.34, 0.34]) { const [x, z] = at(u, v); box(g, x, lo - 0.05, z, 0.07, y + 0.71 - lo + 0.05, 0.08, r, WOOD, null, true); }   // (the legs)
    }
  }

  const fp = (x, z, l, w, ang, y0, y1) => { if (L.stavbe5) L.stavbe5.push({ x, z, L: l, W: w, ang, y0, y1 }); };   // (its roof and walls for js/world-koror-obala.js, »the materials«)
  // a pavilion on its footprint: the slab, the posts along its long sides, the eaves, the roof
  function pavilion(g, b, R) {
    const { at, lo, hi } = site({ x: b.x, z: b.z, rot: b.ang }, b.L / 2, b.W / 2), top = hi + 0.12, r = b.ang, hu = b.L / 2 - 0.22, hv = b.W / 2 - 0.22, n = Math.max(1, Math.round(2 * hu / 3));
    box(g, b.x, lo - 0.25, b.z, b.L, top - lo + 0.25, b.W, r, CONC, CONC_TOP, true);
    for (let k = 0; k <= n; k++) for (const v of [-hv, hv]) { const [px, pz] = at(-hu + 2 * hu * k / n, v); box(g, px, top, pz, 0.16, 2.5, 0.16, r, POST, null, true); }
    box(g, b.x, top + 2.5, b.z, b.L, 0.14, b.W, r, POST);
    gable(g, b.x, top + 2.64, b.z, b.L + 0.6, b.W + 0.6, b.W * 0.27, r, L.roofs[Math.floor(R() * L.roofs.length)], POST); fp(b.x, b.z, b.L, b.W, r, top, top + 2.64);
  }
  // a house of one storey: the plinth, the walls, the windows on the long sides, the roof
  function house(g, b, R) {
    const { at, lo, hi } = site({ x: b.x, z: b.z, rot: b.ang }, b.L / 2, b.W / 2), base = hi + 0.3, r = b.ang, n = Math.max(2, Math.round(b.L / 4));
    box(g, b.x, lo - 0.25, b.z, b.L + 0.2, base - lo + 0.25, b.W + 0.2, r, CONC, null, true);
    box(g, b.x, base, b.z, b.L, 3, b.W, r, WALL, null, true);
    for (const f of [-1, 1]) for (let k = 0; k < n; k++) { const [x, z] = at(b.L * ((k + 0.5) / n - 0.5), f * (b.W / 2 + 0.03)); box(g, x, base + 1, z, 1.2, 1.1, 0.06, r, GLASS, null, true); }
    gable(g, b.x, base + 3, b.z, b.L + 0.8, b.W + 0.8, b.W * 0.25, r, L.roofs[Math.floor(R() * L.roofs.length)], WALL); fp(b.x, b.z, b.L, b.W, r, base, base + 3);
  }

  function fitness(g, o) {
    const { at, lo, hi } = site(o, 1.05, 0.1), y = (lo + hi) / 2, r = o.rot;
    for (const [u, h] of [[-1, 2.3], [0, 2.3], [1, 1.6]]) { const [x, z] = at(u, 0), gy = ground(x, z) - 0.15; cyl(g, x, gy, z, 0.055, y + h - gy, 6, STEEL, STEEL); }   // (the posts)
    { const [x, z] = at(-0.5, 0); box(g, x, y + 2.17, z, 1.0, 0.05, 0.05, r, STEEL); }   // (the high bar)
    { const [x, z] = at(0.5, 0); box(g, x, y + 1.47, z, 1.0, 0.05, 0.05, r, STEEL); }   // (the low bar)
  }

  function toilets(g, o, R) {
    const { at, lo, hi } = site(o, 1.7, 1.4), base = hi + 0.1, r = o.rot, [x, z] = at(0, 0);
    box(g, x, lo - 0.25, z, 3.4, base - lo + 0.25, 2.8, r, CONC, CONC_TOP, true);   // (the plinth)
    box(g, x, base, z, 3.2, 2.5, 2.6, r, WALL, WALL, true);   // (the walls)
    { const [dx, dz] = at(0, -o.side * 1.31); box(g, dx, base, dz, 0.9, 2.05, 0.05, r, DOOR, null, true); }   // (the door, to the road)
    gable(g, x, base + 2.5, z, 3.7, 3.1, 0.8, r, L.roofs[Math.floor(R() * L.roofs.length)], WALL); fp(x, z, 3.2, 2.6, r, base, base + 2.5);
  }

  function shower(g, o) {
    const { at, lo, hi } = site(o, 0.5, 0.5), top = hi + 0.08, r = o.rot, [x, z] = at(0, 0);
    box(g, x, lo - 0.2, z, 1, top - lo + 0.2, 1, r, CONC, CONC_TOP, true);   // (the pad)
    { const [px, pz] = at(0, o.side * 0.36); cyl(g, px, top, pz, 0.04, 2.3, 6, STEEL, STEEL); }   // (the pole, at the pad's back edge)
    { const [ax, az] = at(0, o.side * 0.17); box(g, ax, top + 2.24, az, 0.05, 0.05, 0.42, r, STEEL); }   // (the arm)
    { const [hx, hz] = at(0, -o.side * 0.02); cyl(g, hx, top + 2.14, hz, 0.1, 0.08, 6, STEEL, STEEL, 0.07); }   // (the head)
  }

  const DRAW = [table, fitness, toilets, shower];
  const pre0 = L.pre, extra0 = L.extra; let cur = null;
  L.pre = function (k) { if (pre0) pre0.call(this, k); cur = place(k); cur.lamp = lamps(k.blds); for (const p of cur.lamp) k.exclPush(p.x, p.z, 1.5); };
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    if (!cur) return;
    const { items, houses, beds, near, own, lamp } = cur, r0 = own.map(e => e.r); cur = null;
    for (const e of own) e.r = 0;
    const ok = items.filter(o => !k.excluded(o.x, o.z)), okB = houses.filter(b => !k.excluded(b.x, b.z));   // (a house, a crowd or a plot of the game's on the spot: not drawn)
    // the streams' stretches, cut where another thing holds the ground; a building there holds its walls and a metre, not its whole circle (548645036 runs 3 m past a hall)
    const wet = [], rings = k.excl.filter(e => near.some(b => b.x === e.x && b.z === e.z)), r1 = rings.map(e => e.r); for (const e of rings) e.r = 0;
    const inside = (q) => near.some(b => { const dx = q.x - b.x, dz = q.z - b.z, c = Math.cos(b.ang), s = Math.sin(b.ang), m = BED[6] + 1; return Math.abs(c * dx + s * dz) < b.L / 2 + m && Math.abs(c * dz - s * dx) < b.W / 2 + m; });
    for (const Q of beds) { let run = []; const end = () => { if (run.length * STEP >= MIN) wet.push(run); run = []; }; for (const q of Q) { if (k.excluded(q.x, q.z) || inside(q)) end(); else run.push(q); } end(); }
    rings.forEach((e, i) => { e.r = r1[i]; });
    own.forEach((e, i) => { e.r = r0[i]; });
    land(k.scen); paths(k.scen);
    const R = rng(L.seed + 1503);
    for (const b of okB) (b.kind ? house : pavilion)(k.scen.get(b.x, b.z), b, R);
    for (const o of ok) DRAW[o.kind](k.scen.get(o.x, o.z), o, R);
    brooks(k.scen, wet, rng(L.seed + 1504));
    const stones = edge(k.scen), lit = World.cesta && World.cesta.svetilka ? lamp : [];
    for (const p of lit) { World.cesta.svetilka(k.scen.get(p.x, p.z), p.x, ground(p.x, p.z), p.z, p.a); if (k.CR) k.CR.avoid(p.x, p.z, 0.7); if (L.luci) L.luci.push([p.d, 1.6 - T.bl[T.idx(T.startS + p.d)] - LAMP_O, [p.x + Math.cos(p.a) * 1.6, ground(p.x, p.z) + 8.02, p.z + Math.sin(p.a) * 1.6]]); }   // (their light in the evening: js/world-koror-obala.js, night)
    if (k.out && k.out.marks) k.out.marks.road = { lamps: lit.map(p => p.d), stones };   // (for the tests)
    if (k.out && k.out.marks) k.out.marks.park = { items: ok.length, houses: okB.length, brooks: wet.map(Q => Math.round(Q.length * STEP)) };   // (for the tests)
  };
})();
