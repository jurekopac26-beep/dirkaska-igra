// WORLD — realizem 15: Portobelo, Panama (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps within 60 m of the road and the track's own world (js/world-portobelo.js) does not draw yet.
// Hooked by wrapping the track's own builder (World.ext.portobelo): loaded right after it.
// Drawn:
//   - the concrete football pitch right of the road in the town (way 668708896: leisure=pitch, sport=soccer, surface=concrete), a slab laid on
//     the ground, with a goal frame at each end;
//   - the two squares (ways 668708897 and 668708898: place=square), paved slabs: the one beside the pitch and the one toward the bay, left of
//     the road;
//   - the six streams that cross the road (waterway=stream; ways 1348398295 and 1348398312 · 1348398305 · 604025447 · 604027997 · (23. 12.)
//     1348398308 and 1348398316 at 2605 m of the race · 1554289311 and 1554289312 some 80 m past the finish), their open
//     stretches from 0.8 m behind the barriers to 60 m from the road: a narrow ribbon of water between two low banks, on the ground as it is;
//   - (21. 12.) the car park on the bay's side of the first bend (way 668843829: amenity=parking, parking=surface), of dirt as the service road
//     through it (way 668843826: surface=dirt); the concrete steps to the view point as far as the fort's wall (way 113896860:
//     surface=concrete, no handrail), from the asphalt's edge: flat over the verge, treads from where it ends (24. 12.); the bus stop (node 5373764526, a pole with a blank plate: shelter, bench and bin
//     are mapped as absent) and the net of the volleyball pitch.
//   - (25. 12.) the old town's cobbled streets (surface=unhewn_cobblestone; ways of the streets that meet the road at 1803, 1908 and 1947 m of the
//     race): the strips drawn there get the stones' texture of the other cobbled roads (World.api.saCobble) instead of the asphalt's.
// Kept open (a hook in js/world-portobelo.js, World.api.pbFree): the track's world plants trees by the land cover; none stands on the pitch, on
//   the squares, on the volleyball pitch (way 668708899) or in a stream's bed. The buildings that OpenStreetMap maps are not touched.
// Not drawn again (the world has them): the buildings, the fort, the coast and the sea, the trees by the land cover, the road's two bridges, the pier.
// Not drawn at all, said in the pull request: the culverts (also ways 1348398317, 1554289313) and the two short stretches of stream beside them (ways 1348398314, 1348398320:
//   inside the barrier line or within 4 m of it), the old stone bridge and its cobbled approaches, the park's two benches and the
//   information board (all inside the barrier line or at it), the cobbled bridge of the street by the bay (way 670927184: behind a house, at the
//   game's shore), the fitness station (no equipment mapped), the volleyball pitch's surface (none
//   mapped), the lawns (the ground is green there already), the grass pitch (beyond 60 m), the side roads and paths (#779), the names.
// Assumed and said so in the pull request: the streams' width (1.6 m of water, less between houses that stand closer; no width is mapped), the
//   first stream's last 4 m (OpenStreetMap's stream ends at its coastline, the game's shore lies 2 m farther), the goals (3 m by 2 m, from sport=soccer
//   on a pitch of 32 m by 15 m; no goal is mapped), the squares' paving (no surface is mapped); the slabs follow the game's ground;
//   the width of the steps (1.6 m), the pavements' width (1.2 m; only their sides are mapped), the joints of the slabs, the size and the tone of the streets' stones, the size and the colour of the stop's plate, the height of the net.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || !World.ext.portobelo) return;
  const A = World.api, { Chunks, box, inPoly, nrDist, nrGround, nrNear, rng, vary } = A;

  // game metres from the first point of the road (x east, z south); the areas' corners in ring order, the streams' nodes downstream, cut 66 m
  // from the road's centre line
  const PITCH = [[1739.27, -681.07], [1771.57, -682.61], [1772.30, -667.52], [1740.00, -665.98]];    // way 668708896 (32.3 m by 15.1 m)
  const SQ1 = [[1771.57, -682.61], [1798.54, -683.99], [1799.34, -668.88], [1772.30, -667.52]];      // way 668708897 (27 m by 15.1 m, the pitch's east side is its west side)
  const SQ2 = [[1877.02, -735.81], [1902.23, -737.08], [1903.52, -711.95], [1878.30, -710.67]];      // way 668708898 (25 m by 25 m)
  const VOLLEY = [[2037.21, -676.55], [2055.55, -676.19], [2055.33, -664.93], [2036.99, -665.29]];   // way 668708899
  const STREAMS = [
    [[242.87, -117.19], [226.92, -144.32], [201.63, -160.60]],     // way 1348398295 (the first stream, above the road)
    [[176.54, -176.75], [154.10, -191.19], [150.74, -193.35]],     // way 1348398312 (the same, below the road; the last 4 m on along its line, to the game's shore)
    [[1035.30, -542.54], [1050.64, -603.64]],                      // way 1348398305 (the second, above the road)
    [[1874.02, -608.75], [1871.84, -623.06], [1869.43, -631.11], [1865.92, -637.98], [1861.30, -649.44], [1854.40, -657.45], [1852.29, -665.54], [1851.07, -671.54], [1844.63, -683.18],
      [1840.23, -723.75], [1835.54, -747.29], [1832.61, -764.50]],                                    // way 604025447 (the third, under the road's first bridge)
    [[2099.81, -565.55], [2098.74, -570.89], [2095.16, -579.29], [2090.28, -586.94], [2087.46, -591.77], [2084.64, -597.89], [2084.39, -602.97], [2086.44, -608.58], [2084.43, -615.56],
      [2085.74, -619.66], [2083.01, -626.94], [2087.45, -650.63], [2087.09, -670.82], [2090.05, -679.99], [2089.24, -698.72]],  // way 604027997 (the fourth, under the second bridge)
    [[2438.15, -625.36], [2435.99, -687.15]],                      // way 1348398308 (the fifth, above the road; under it the culvert, way 1348398317)
    [[2435.71, -695.13], [2434.70, -723.99], [2450.39, -741.79], [2453.45, -757.03]],                 // way 1348398316 (the same, below the road)
    [[3599.68, -461.26], [3601.36, -462.34], [3629.42, -492.30], [3636.54, -511.06]],                 // way 1554289311 (the sixth, past the finish, above the road; culvert: way 1554289313)
    [[3639.44, -518.68], [3644.78, -532.74], [3663.10, -542.65], [3664.31, -557.35], [3646.15, -564.90], [3638.38, -572.28], [3637.70, -586.35], [3631.63, -594.77],
      [3632.00, -599.02]]                                           // way 1554289312 (the same, below the road)
  ];
  const CARPARK = [[148.8, -182.2], [160.2, -192.9], [173.6, -201.5], [187.1, -207.7], [200.8, -212.1], [211.3, -210.6], [218.0, -204.9], [220.4, -198.8], [217.5, -193.6], [198.8, -178.6],
    [187.0, -167.3], [178.4, -161.1], [172.4, -158.2], [166.2, -158.0], [159.9, -161.3], [153.7, -164.1], [149.7, -169.1], [148.1, -175.4]];   // way 668843829
  const STEPS = [[1382.2, -645.2], [1419.2, -646.8], [1470.2, -648.8], [1483.4, -653.7], [1487.2, -645.3], [1495.7, -651.8]];   // way 113896860
  const STOP = [1893.0, -697.4];   // node 5373764526
  const HW = 0.8, CREST = 0.95, FOOT = 1.7;   // a stream across: half the water, the banks' crests and their feet in the ground (m from its line)

  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0; return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
  const areaD = (P, x, z) => { if (inPoly(P, x, z)) return 0; let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) d = Math.min(d, segD(x, z, P[j], P[i])); return d; };
  const bil = (P, u, v) => [0, 1].map((q) => P[0][q] * (1 - u) * (1 - v) + P[1][q] * u * (1 - v) + P[2][q] * u * v + P[3][q] * (1 - u) * v);
  // a stream's line: its corners cut round (up to 3 m each side of a node), then a point every `step` metres
  const soften = (L) => {
    const o = [L[0]];
    for (let k = 1; k + 1 < L.length; k++) {
      const p = L[k], a = L[k - 1], b = L[k + 1], ca = Math.min(3, 0.45 * len(a, p)) / len(a, p), cb = Math.min(3, 0.45 * len(b, p)) / len(b, p);
      const a0 = [p[0] + (a[0] - p[0]) * ca, p[1] + (a[1] - p[1]) * ca], b0 = [p[0] + (b[0] - p[0]) * cb, p[1] + (b[1] - p[1]) * cb];
      for (let q = 0; q <= 4; q++) { const t = q / 4, u = 1 - t; o.push([u * u * a0[0] + 2 * u * t * p[0] + t * t * b0[0], u * u * a0[1] + 2 * u * t * p[1] + t * t * b0[1]]); }
    }
    o.push(L[L.length - 1]); return o;
  };
  const every = (L, step) => {
    const o = [L[0]]; let t = step;
    for (let k = 0; k + 1 < L.length; k++) { const a = L[k], b = L[k + 1], l = len(a, b); for (; t <= l; t += step) o.push([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l]); t -= l; }
    return o;
  };
  const LINES = STREAMS.map((L) => every(soften(L), 1.25));

  // the side streets with a pavement mapped, by their metre in def.stranske: the sides seen from the main road (-1 left, 1 right): ways 338713122
  // (sidewalk=left, drawn toward the main road: its right seen from here), 624771829 (both), 557131801 (left, drawn from the main road); 624771832 at 1803 m
  // has one mapped too (left), but the mapped houses stand at the drawn street's very edge there: no room
  const WALKS = { 1908: [1], 1947: [-1, 1], 2041: [-1] };

  // the side streets paved with unhewn cobbles (surface=unhewn_cobblestone), by their metre in def.stranske; the stones' tone over the texture (an
  // estimate: grey, a little warm; the map gives only the kind of the surface)
  const COBBLED = [1803, 1908, 1947], STONE = [1.4, 1.35, 1.25];

  // the two hooks of the track's world: the circles nothing of its own is planted or built in (the areas a little past their edges, the
  // streams 2.6 m each side of their lines), and where no house of its own goes (its centre 8 m from an area: its far corner off it; 6.5 m
  // from a stream)
  const FREE = [];
  for (const P of [PITCH, SQ1, SQ2, VOLLEY]) {
    const lu = len(P[0], P[1]), lv = len(P[0], P[3]), nu = Math.ceil((lu - 4.4) / 3), nv = Math.ceil((lv - 4.4) / 3);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, z] = bil(P, (2.2 + (lu - 4.4) * i / nu) / lu, (2.2 + (lv - 4.4) * j / nv) / lv); FREE.push([x, z, 4]); }
  }
  for (const L of LINES) for (let k = 0; k < L.length; k += 2) FREE.push([L[k][0], L[k][1], 2.6]);
  for (let x = 150; x <= 220; x += 5) for (let z = -211; z <= -158; z += 5) if (inPoly(CARPARK, x, z)) FREE.push([x, z, 3.4]);
  for (const p of every(STEPS, 2.5)) FREE.push([p[0], p[1], 2]);
  FREE.push([STOP[0], STOP[1], 1.6]);
  A.pbFree = () => FREE;

  const CONCRETE = [0.66, 0.65, 0.62], CONCRETE_EDGE = [0.5, 0.49, 0.47], PAVING = [0.63, 0.59, 0.53], PAVING_EDGE = [0.48, 0.45, 0.4], GOAL = [0.92, 0.92, 0.88];
  // the pitch's concrete, years in the tropical rain (25. 12.: nearly white before, brighter than any concrete under this sun), its joints
  const PITCH_C = [0.44, 0.43, 0.39], PAVE_C = [0.45, 0.39, 0.32], JOINT = 0.62, WALK = [0.47, 0.46, 0.42], WALK_EDGE = [0.36, 0.35, 0.32];
  const DIRT = [0.52, 0.44, 0.33], STEEL = [0.62, 0.63, 0.63], PLATE = [0.82, 0.82, 0.78];
  const WATER = [0.27, 0.32, 0.26], WET = [0.25, 0.23, 0.17], BANK = [0.4, 0.36, 0.25], TRAVA = [0.36, 0.45, 0.2], MOUTH = [0.07, 0.07, 0.07];

  function add(out) {
    if (!out || !out.root || !out.matV) return;
    const T = A.T, ch = new Chunks(512), R = rng(15507), lerp = (a, b, t) => a + (b - a) * t, bld = typeof PB_DATA !== 'undefined' && PB_DATA.bld || [];
    const plocniki = [];
    const clear = (x, z) => { const n = nrNear(x, z); return n.i < 0 || n.dd >= 0.8; };   // (nothing on the road: at least 0.8 m behind the barrier)
    const B = bld.map(([bx, bz, Lb, Wb, ang]) => [bx, bz, Lb / 2, Wb / 2, Math.cos(ang), Math.sin(ang)]);
    const bldD = (x, z) => { let d = 1e9; for (const [bx, bz, hl, hw, ca, sa] of B) { const dx = x - bx, dz = z - bz; d = Math.min(d, Math.hypot(Math.max(Math.abs(dx * ca + dz * sa) - hl, 0), Math.max(Math.abs(dz * ca - dx * sa) - hw, 0))); } return d; };   // (metres to the nearest mapped building)

    // a slab on the ground: cells of at most 1.5 m, 12 cm over the terrain, a kerb's height of side round what is drawn of it
    // (fuga: a joint's dark line on every such cell line, cells of the slab, along it and across)
    const RF = rng(15509), slab = (P, col, edge, fuga, raz = 0.07) => {
      const nu = Math.ceil(len(P[0], P[1]) / 1.5), nv = Math.ceil(len(P[0], P[3]) / 1.5), V = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, z] = bil(P, i / nu, j / nv), y = nrGround(x, z); V.push({ p: [x, y + 0.12, z], f: [x, y - 0.15, z], c: vary(col, R, raz), ok: clear(x, z) }); }
      const at = (i, j) => V[j * (nu + 1) + i];
      const cell = (i, j) => i >= 0 && j >= 0 && i < nu && j < nv && at(i, j).ok && at(i + 1, j).ok && at(i + 1, j + 1).ok && at(i, j + 1).ok;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        if (!cell(i, j)) continue;
        const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), g = ch.get(a.p[0], a.p[2]), mid = [(a.p[0] + c.p[0]) / 2, a.p[1] - 1, (a.p[2] + c.p[2]) / 2];
        g.quadUp(a.p, b.p, c.p, d.p, [a.c, b.c, c.c, d.c]);
        const side = (u, v) => g.quadO(u.p, v.p, v.f, u.f, edge, mid);
        if (!cell(i, j - 1)) side(a, b);
        if (!cell(i + 1, j)) side(b, c);
        if (!cell(i, j + 1)) side(c, d);
        if (!cell(i - 1, j)) side(d, a);
        const f = (u, v, w, t) => { const h = 0.035, q = (m, n, k) => [lerp(m.p[0], n.p[0], k), lerp(m.p[1], n.p[1], k) + 0.012, lerp(m.p[2], n.p[2], k)], c0 = col.map((k) => k * (JOINT + RF() * 0.12)); g.quadUp(q(u, w, 0), q(v, t, 0), q(v, t, h), q(u, w, h), [c0, c0, c0, c0]); };
        if (i && i % fuga === 0) f(a, d, b, c);
        if (j && j % fuga === 0) f(a, b, d, c);
      }
    };
    slab(PITCH, PITCH_C, CONCRETE_EDGE, 3);
    const PAVE_V = 0.13; slab(SQ1, PAVE_C, PAVING_EDGE, 1, PAVE_V);
    slab(SQ2, PAVE_C, PAVING_EDGE, 1, PAVE_V);

    // the pavements of the town's side streets, where OpenStreetMap maps them (WALKS: the street by its metre in def.stranske, the sides of
    // it seen from the main road); the main road itself has none mapped (way 745697233: sidewalk:both=no). A strip of concrete 1.2 m wide
    // beside the street, a kerb's height over it, from behind the barrier to the street's end; none within 0.3 m of a mapped building
    for (const c of T.def.stranske || []) {
      const w = WALKS[c[0]]; if (!w) continue;
      const xy = c[6], L = every(xy.reduce((o, v, k) => (k % 2 ? o : [...o, [v, xy[k + 1]]]), []), 1.5), hw = c[3] / 2;
      const nm = L.map((p, k) => { const a = L[Math.max(0, k - 2)], b = L[Math.min(L.length - 1, k + 2)], l = len(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });   // (the right-hand side: x east, z south)
      for (const sg of w) {
        const cel = (k) => { const q = (o) => [L[k][0] + nm[k][0] * sg * o, L[k][1] + nm[k][1] * sg * o], a = q(hw + 0.15), b = q(hw + 1.35), m = q(hw + 0.75); return clear(a[0], a[1]) && clear(b[0], b[1]) && bldD(m[0], m[1]) >= 0.9; };
        const dolg = L.map(() => 0); for (let k = 0; k < L.length - 1; k++) { let e = k; while (e < L.length - 1 && cel(e)) e++; for (let q = k; q < e; q++) dolg[q] = e - k; k = e; }   // (27. 12.: only pieces at least 6 m long, no stubs)
        let pr = null;
        for (let k = 0; k < L.length - 1; k++) {
          if (dolg[k] < 5) { pr = null; continue; }
          const at = (o) => [L[k][0] + nm[k][0] * sg * o, L[k][1] + nm[k][1] * sg * o], a = at(hw + 0.15), b = at(hw + 1.35), m = at(hw + 0.75);
          if (!clear(a[0], a[1]) || !clear(b[0], b[1]) || bldD(m[0], m[1]) < 0.9) { pr = null; continue; }
          const y = Math.max(...[-hw, 0, hw, hw + 1.35].map((o) => { const q = at(o); return nrGround(q[0], q[1]); })) + 0.2, col = vary(WALK, RF, 0.09), r = [[a[0], y, a[1]], [b[0], y, b[1]]];
          if (pr) { const g = ch.get(m[0], m[1]), dn = (p) => [p[0], p[1] - 0.45, p[2]], mid = [(pr[0][0] + r[1][0]) / 2, y - 0.2, (pr[0][2] + r[1][2]) / 2];
            g.quadUp(pr[0], pr[1], r[1], r[0], [col, col, col, col]);
            for (const e of [0, 1]) g.quadO(pr[e], r[e], dn(r[e]), dn(pr[e]), WALK_EDGE, mid);
            if (pr.zac) g.quadO(pr[0], pr[1], dn(pr[1]), dn(pr[0]), WALK_EDGE, mid);
            plocniki.push([c[0], m[0], m[1]]); } else r.zac = true;
          pr = r;
        }
      }
    }
    out.plocniki = plocniki;   // (their pieces, [street, x, z]: read by the test)

    // the goals: two posts and a crossbar in the middle of each short side of the pitch, 3 m wide and 2 m high
    for (const [p, q, r] of [[PITCH[0], PITCH[3], PITCH[1]], [PITCH[1], PITCH[2], PITCH[0]]]) {
      const l = len(p, q), ex = (q[0] - p[0]) / l, ez = (q[1] - p[1]) / l, li = len(p, r), cx = (p[0] + q[0]) / 2 + (r[0] - p[0]) / li * 0.4, cz = (p[1] + q[1]) / 2 + (r[1] - p[1]) / li * 0.4;
      if (!clear(cx, cz)) continue;
      const top = nrGround(cx, cz) + 2.12, rot = Math.atan2(ez, ex), g = ch.get(cx, cz);
      for (const s of [-1.5, 1.5]) { const x = cx + ex * s, z = cz + ez * s, y = nrGround(x, z) - 0.1; box(g, x, y, z, 0.12, top - y, 0.12, rot, GOAL, GOAL, true); }
      box(g, cx, top - 0.12, cz, 3.12, 0.12, 0.12, rot, GOAL);
    }

    // the streams: six points across each 1.25 m (the banks' feet in the ground, their crests 20 cm over it, the water level between them),
    // drawn where the stream is on land and within 60 m of the road and all six are behind the barriers, in stretches of at least 7.5 m;
    // narrower where a mapped building stands closer than a bank's foot (to 0.3 of the width; closer than that the stream is not drawn)
    // (27. 12.) the water's edge and the crests wander a little, the feet are grass, the crests bare earth in patches; stones and tufts of grass on
    // the banks (RP: draws of their own)
    const RP = rng(15510), HEADS = [], CEP = [];
    const tuft = (g, x, y, z, h, col) => { const a0 = RP() * 6.28, tip = col.map((v) => v * 1.25), inn = [x, y - 1, z]; for (let q = 0; q < 3; q++) { const a = a0 + q * 2.09, c = Math.cos(a), s = Math.sin(a), w = h * 0.42; g.triO([x + c * w - s * w * 0.55, y, z + s * w + c * w * 0.55], [x + c * w + s * w * 0.55, y, z + s * w - c * w * 0.55], [x + c * w * 1.1, y + h * (0.7 + RP() * 0.5), z + s * w * 1.1], col, [x, y, z], col, tip); g.triO([x + c * w - s * w * 0.55, y, z + s * w + c * w * 0.55], [x + c * w + s * w * 0.55, y, z + s * w - c * w * 0.55], [x + c * w * 1.1, y + h, z + s * w * 1.1], col, [x + c * w * 3, y, z + s * w * 3], col, tip); } };
    const kamen = (g, x, y, z, r) => { const a0 = RP() * 6.28, c = vary([0.42, 0.41, 0.37], RP, 0.12), top = [x, y + r * 0.6, z], inn = [x, y - r, z]; for (let q = 0; q < 5; q++) { const p = (k) => { const a = a0 + k * 1.2566, e = r * (0.8 + 0.25 * Math.sin(k % 5 * 2.3 + a0)); return [x + Math.cos(a) * e, y - 0.06, z + Math.sin(a) * e]; }; g.triO(p(q), p(q + 1), top, c.map((v) => v * 0.8), inn, c.map((v) => v * 0.8), c); } };
    for (const L of LINES) {
      const n = L.length, rows = [], cut = []; const val = L.map((q, k) => [0, 1].map((j) => 0.13 * Math.sin(k * 1.31 + j * 2.1) + 0.1 * Math.sin(k * 2.9 + j * 4.4)));      // cut[k]: point k is left out only because the road is there
      for (let k = 0; k < n; k++) {
        const [x, z] = L[k], a = L[Math.max(0, k - 1)], b = L[Math.min(n - 1, k + 1)], dl = len(a, b) || 1, nx = -(b[1] - a[1]) / dl, nz = (b[0] - a[0]) / dl, y0 = nrGround(x, z);
        const f = Math.min(1, (bldD(x, z) - 0.1) / FOOT);
        let ok = f >= 0.3 && nrDist(x, z) <= 60 && y0 > 0.05;
        const land = ok;
        const row = [-FOOT, -CREST + val[k][0], -HW + val[k][0] * 1.2, HW + val[k][1] * 1.2, CREST + val[k][1], FOOT].map((o) => { const px = x + nx * o * f, pz = z + nz * o * f; if (!clear(px, pz)) ok = false; return [px, nrGround(px, pz), pz]; });
        cut.push(land && !ok);
        if (!ok) { rows.push(null); continue; }
        const w = Math.max(row[2][1], y0, row[3][1]) + 0.06;
        row[0][1] -= 0.12; row[5][1] -= 0.12; row[1][1] = Math.max(row[1][1] + 0.13, w + 0.07 + Math.abs(val[k][0]) * 0.3); row[4][1] = Math.max(row[4][1] + 0.13, w + 0.07 + Math.abs(val[k][1]) * 0.3); row[2][1] = row[3][1] = w;
        rows.push(row);
      }
      for (let k = 0; k < n; k++) {
        if (!rows[k]) continue;
        let e = k; while (e + 1 < n && rows[e + 1]) e++;
        if (e - k >= 6) {
          // a stretch begins and ends in the ground; where only the road stops it, its water runs to a culvert's headwall instead
          for (const [q, o, i] of [[k, k - 1, k + 1], [e, e + 1, e - 1]]) {
            if (!cut[o] && !(L === LINES[1] && o < 0)) { for (const p of rows[q]) p[1] = nrGround(p[0], p[2]) - 0.12; continue; }
            for (const [j, up] of [[q, 0.14], [i, 0.14], [2 * i - q, 0.07]]) for (let m = 1; m < 5; m++) rows[j][m][1] += up;   // (over the verge's slope, which rises between the last rows)
            HEADS.push([rows[q], rows[i]]);
          }
          const mix = (a, b, t) => a.map((v, j) => v * (1 - t) + b[j] * t), cb = [], ft = []; for (let q = k; q <= e; q++) { cb.push([vary(BANK, R, 0.12), vary(BANK, R, 0.12)].map((c) => mix(c, TRAVA, RP() * 0.8))); ft.push([0, 5].map((m) => (inPoly(CARPARK, rows[q][m][0], rows[q][m][2]) ? DIRT : vary(TRAVA, RP, 0.1)))); }
          for (let q = k + 1; q < e; q++) for (const [m, o] of [[1, 0], [4, 5]]) {
            const u = RP(), t = RP() * 0.7, P0 = rows[q][m], P1 = rows[q][o], x = lerp(P0[0], P1[0], t), y = lerp(P0[1], P1[1] + 0.12, t), z = lerp(P0[2], P1[2], t);
            if (u < 0.3) CEP.push([0, x, y - 0.03, z, 0.35 + RP() * 0.45]); else if (u < 0.44) CEP.push([1, x, y, z, 0.16 + RP() * 0.2]); }
          for (let q = k; q < e; q++) {
            const r0 = rows[q], r1 = rows[q + 1], g = ch.get(r0[2][0], r0[2][2]), c0 = cb[q - k], c1 = cb[q + 1 - k];
            g.quadUp(r0[0], r0[1], r1[1], r1[0], [ft[q - k][0], c0[0], c1[0], ft[q + 1 - k][0]]);
            g.quadUp(r0[1], r0[2], r1[2], r1[1], [WET, WET, WET, WET]);
            g.quadUp(r0[2], r0[3], r1[3], r1[2], [WATER, WATER, WATER, WATER]);
            g.quadUp(r0[3], r0[4], r1[4], r1[3], [WET, WET, WET, WET]);
            g.quadUp(r0[4], r0[5], r1[5], r1[4], [c0[1], ft[q - k][1], ft[q + 1 - k][1], c1[1]]);
          }
        }
        k = e;
      }
    }
    for (const [k, x, y, z, h] of CEP) { const g = ch.get(x, z); if (k) kamen(g, x, y, z, h); else tuft(g, x, y, z, h, vary([0.3, 0.42, 0.15], RP, 0.15)); }
    // the headwalls (OSM: culverts, ways 1348398317, 1348398321 and 1554289313, and the road's two bridges): a low concrete wall across the
    // stream's last row, 30 cm thick and 12 cm over its crests (27. 12.: lower, narrower and stained by the damp), wholly on the stream's side of that row (so no nearer the road than the
    // stream), the pipe's dark mouth on the water. The size is an estimate: the map gives only the place.
    for (const [r0, r1] of HEADS) {
      const wx = r0[5][0] - r0[0][0], wz = r0[5][2] - r0[0][2], w = Math.hypot(wx, wz), rot = Math.atan2(wz, wx), wd = Math.min(w, 2.3), MAH = [0.36, 0.37, 0.3], mx = (r0[0][0] + r0[5][0]) / 2, mz = (r0[0][2] + r0[5][2]) / 2;
      let ax = -wz / w, az = wx / w; if (ax * (r1[2][0] - r0[2][0]) + az * (r1[2][2] - r0[2][2]) < 0) { ax = -ax; az = -az; }
      const y0 = Math.min(...r0.map((p) => p[1])) - 0.4, top = Math.max(r0[1][1], r0[4][1]) + 0.12, water = r0[2][1], g = ch.get(mx, mz);
      box(g, mx + ax * 0.15, y0, mz + az * 0.15, wd, top - y0, 0.3, rot, MAH, vary([0.46, 0.46, 0.4], RP, 0.08), true);
      box(g, mx + ax * 0.31, water - 0.05, mz + az * 0.31, Math.min(0.9, w * 0.4), top - water - 0.08, 0.04, rot, MOUTH, MOUTH, true);
    }
    const R2 = rng(15508);   // (its own draws: the slabs and the streams above keep theirs)

    // the car park: cells of 2 m on the ground, the corners outside its outline drawn in to the nearest point of it, worn paler in the middle
    {
      const near = (x, z) => { let d = 1e9, q = null; for (let i = 0, j = CARPARK.length - 1; i < CARPARK.length; j = i++) { const a = CARPARK[j], b = CARPARK[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), p = [a[0] + dx * t, a[1] + dz * t], e = Math.hypot(x - p[0], z - p[1]); if (e < d) { d = e; q = p; } } return [q, d]; };
      const V = new Map(), at = (i, j) => { const key = i * 1000 + j; let v = V.get(key); if (!v) { const x0 = 146 + i * 2, z0 = -214 + j * 2, ins = inPoly(CARPARK, x0, z0), [q, d] = near(x0, z0), x = ins ? x0 : q[0], z = ins ? z0 : q[1], y = nrGround(x, z); v = { ins, ok: clear(x, z) && y > 0.1, p: [x, y + (ins && d > 0.6 ? 0.07 : 0.02), z], c: vary(DIRT, R2, 0.08).map(w => w * (ins && d > 4 ? 1.08 : 0.94)) }; V.set(key, v); } return v; };
      for (let i = 0; i < 38; i++) for (let j = 0; j < 29; j++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; if (!q.some(v => v.ins) || !q.every(v => v.ok)) continue; ch.get(q[0].p[0], q[0].p[2]).quadUp(q[0].p, q[1].p, q[2].p, q[3].p, q.map(v => v.c)); }
      // (27. 12.) what the cars leave on it: two worn pairs of wheel tracks from the driveway's mouth, hollows with rain water, tufts round its edge
      const lies = (x, z, m) => inPoly(CARPARK, x, z) && near(x, z)[1] > m && clear(x, z) && LINES[1].every((q) => Math.hypot(q[0] - x, q[1] - z) > 2.4), yy = (x, z) => nrGround(x, z) + 0.1;
      const KOL = [[[216.5, -201.8], [207, -198.5], [198, -191.5], [190, -182], [181, -168.5]], [[216.5, -202.2], [206, -203.5], [195, -203.8], [184, -200], [173, -193.5]]], SLED = [0.4, 0.335, 0.25];
      for (const K of KOL) { const L = every(soften(K), 1.2); for (const s of [-0.8, 0.8]) for (let k = 1, pr = null; k + 1 < L.length; k++) {
        const a = L[k - 1], b = L[k + 1], l = len(a, b), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, e = [s - 0.2, s + 0.2].map((o) => [L[k][0] + nx * o, L[k][1] + nz * o]);
        if (!e.every((q) => lies(q[0], q[1], 0.6))) { pr = null; continue; }
        const f = Math.min(1, (L.length - 1 - k) / 6), c = vary(SLED, RP, 0.1).map((v, j) => v * f + DIRT[j] * (1 - f)), r = e.map((q) => [q[0], yy(q[0], q[1]), q[1]]).concat([c]);
        if (pr) ch.get(r[0][0], r[0][2]).quadUp(pr[0], pr[1], r[1], r[0], [pr[2], pr[2], c, c]); pr = r; } }
      for (const [x, z, a, b] of [[204, -198, 2.3, 1.2], [188, -196, 1.8, 1], [193.5, -181, 2, 1.1], [183, -171.5, 1.5, 0.9], [168, -165, 1.9, 1.2]]) {
        const rt = RP() * 3, P = []; let ok = true, y = -9; for (let q = 0; q < 9; q++) { const e = q / 9 * Math.PI * 2, k = 0.8 + RP() * 0.35, u = Math.cos(e) * a * k, v = Math.sin(e) * b * k, p = [x + u * Math.cos(rt) - v * Math.sin(rt), 0, z + u * Math.sin(rt) + v * Math.cos(rt)]; if (!lies(p[0], p[2], 0.3)) ok = false; P.push(p); }
        if (!ok) continue; for (const p of P) y = Math.max(y, yy(p[0], p[2])); const g = ch.get(x, z), M = [x, y + 0.02, z];   // (level, as water is)
        for (let q = 0; q < 9; q++) { const p = P[q], n = P[(q + 1) % 9], h = (w, k) => [x + (w[0] - x) * k, k > 1 ? yy(w[0], w[2]) : y + 0.02, z + (w[2] - z) * k], d = [0.34, 0.29, 0.21], t = [0.4, 0.43, 0.4];
          g.triO(M, h(p, 1), h(n, 1), t, [x, y - 1, z], t, t); g.quadUp(h(p, 1), h(n, 1), h(n, 1.3), h(p, 1.3), [d, d, DIRT, DIRT]); } }
      for (const p of every(CARPARK.concat([CARPARK[0]]), 1.1)) { const x = p[0] + (RP() - 0.5) * 1.6, z = p[1] + (RP() - 0.5) * 1.6, h = 0.3 + RP() * 0.4; if (RP() < 0.6 && clear(x, z) && nrGround(x, z) > 0.2 && Math.hypot(x - 217.5, z + 202) > 4) tuft(ch.get(x, z), x, nrGround(x, z) - 0.02, z, h, vary([0.3, 0.42, 0.15], RP, 0.15)); }
    }

    // the steps: a tread of concrete every 0.9 m along the line, each level across, its front down to the one below
    {
      const P = every(STEPS, 0.9), mk = typeof PB_DATA !== 'undefined' && (PB_DATA.marks || []).find(m => m[1] === 'castle' && m[4].length > 7), fort = mk ? mk[4].reduce((o, v, k, f) => (k % 2 || k + 1 >= f.length ? o : [...o, [v, f[k + 1]]]), []) : null;   // (the fort's outline: the steps end at its wall)
      // the same line's first metres, from the asphalt's edge over the verge (OSM's steps begin at the road): flat concrete 8 cm over it, only
      // drawn (the barrier's line stays as it is); where the verge ends above the ground, the first treads go down from it, 20 cm each
      const verge = (x, z) => {   // the verge's height at a point right of the road, between the road's samples; null: none there, or the asphalt
        let i = 0, d = 1e9; for (let k = 0; k < T.N; k++) { const e = (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; if (e < d) { d = e; i = k; } }
        const dx = x - T.px[i], dz = z - T.pz[i], tx = T.px[i + 1] - T.px[i], tz = T.pz[i + 1] - T.pz[i], dl = Math.hypot(tx, tz), al = (dx * tx + dz * tz) / dl, la = dx * T.nx[i] + dz * T.nz[i];
        const y0 = out.robY(i, 1, la), y1 = out.robY(i + (al > 0 ? 1 : -1), 1, la), w = Math.min(1, Math.abs(al) / dl);
        return la < T.wAt(i) + 0.05 || y0 < T.hy[i] - 5 || y1 < T.hy[i] - 5 ? null : y0 * (1 - w) + y1 * w; };
      const top = CONCRETE.map((v) => v * 0.97); let pr = null, yv = null, kv = -1;   // (yv: the height the path ends at; kv: the line's point there)
      for (let k = 0; out.robY && k + 1 < P.length && len(P[0], P[k]) < 25; k++) {
        const a = P[k], b = P[k + 1], l = len(a, b), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
        for (const t of [0, 0.5]) {
          const r = [-0.8, 0, 0.8].map((o) => { const x = a[0] + (b[0] - a[0]) * t - uz * o, z = a[1] + (b[1] - a[1]) * t + ux * o, v = verge(x, z); return v === null ? null : [x, v + 0.08, z]; });
          if (t === 0 && r.every((p) => p) && (kv < 0 || kv === k - 1) && r[1][1] > nrGround(a[0], a[1])) { kv = k; yv = r[1][1]; }
          if (r.some((p) => !p) || (kv >= 0 && (kv < k || (t > 0 && !verge(b[0] - uz * 0.8, b[1] + ux * 0.8)) || (t > 0 && !verge(b[0] + uz * 0.8, b[1] - ux * 0.8))))) continue;
          if (pr) { const g = ch.get(a[0], a[1]);
            for (const j of [0, 1]) g.quadUp(pr[j], pr[j + 1], r[j + 1], r[j], [top, top, top, top]);
            for (const j of [0, 2]) g.quadO(pr[j], r[j], [r[j][0], r[j][1] - 0.3, r[j][2]], [pr[j][0], pr[j][1] - 0.3, pr[j][2]], CONCRETE_EDGE, [pr[1][0], pr[1][1] - 0.15, pr[1][2]]); }
          pr = r;
        }
      }
      for (let k = 0; k + 1 < P.length; k++) {
        const a = P[k], b = P[k + 1], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; if (!clear(x, z) || nrDist(x, z) > 60 || bldD(x, z) < 1 || (fort && (inPoly(fort, x, z) || areaD(fort, x, z) < 1))) continue;
        const col = vary(CONCRETE, R2, 0.06), y = Math.max(nrGround(a[0], a[1]), nrGround(b[0], b[1]), nrGround(x, z)); if (k < kv) continue;   // (under the path on the verge)
        const yt = kv < 0 ? y + 0.07 : Math.max(y + 0.07, yv - 0.2 * (k - kv)); box(ch.get(x, z), x, y - 0.35, z, 0.92, yt - y + 0.35, 1.6, Math.atan2(b[1] - a[1], b[0] - a[0]), CONCRETE_EDGE, col, true);
      }
    }

    // the bus stop: a pole with a blank plate, its face along the road
    {
      const [x, z] = STOP, y = nrGround(x, z), rot = Math.atan2(nrDist(x, z + 0.5) - nrDist(x, z - 0.5), nrDist(x + 0.5, z) - nrDist(x - 0.5, z)), g = ch.get(x, z);
      if (clear(x, z)) { box(g, x, y - 0.1, z, 0.08, 2.6, 0.08, rot, STEEL, null, true); box(g, x, y + 2.0, z, 0.5, 0.5, 0.05, rot, [0.24, 0.42, 0.66]); }
    }
    {   // the volleyball net across the middle of its pitch
      const p = bil(VOLLEY, 0.5, 0.08), q = bil(VOLLEY, 0.5, 0.92), y = Math.max(nrGround(p[0], p[1]), nrGround(q[0], q[1])), rot = Math.atan2(q[1] - p[1], q[0] - p[0]), g = ch.get(p[0], p[1]);
      if (clear(p[0], p[1]) && clear(q[0], q[1])) { for (const e of [p, q]) box(g, e[0], nrGround(e[0], e[1]) - 0.1, e[1], 0.1, y - nrGround(e[0], e[1]) + 2.55, 0.1, rot, STEEL, null, true);
        for (const h of [1.5, 1.83, 2.16, 2.4]) box(g, (p[0] + q[0]) / 2, y + h, (p[1] + q[1]) / 2, len(p, q), h > 2.3 ? 0.07 : 0.025, 0.03, rot, PLATE); }
    }
    ch.addTo(out.root, out.matV, false, true);
    tlak(out, T);
  }

  // the old town's three cobbled streets (COBBLED, by their metre in def.stranske): the same strip as drawn (its points, heights and tones), but
  // its triangles taken out of the asphalt's mesh into one of their own with the stones' texture, its tile 2.4 m across and along the street
  function tlak(out, T) {
    if (!A.saCobble || typeof THREE === 'undefined') return;
    const L = (T.def.stranske || []).filter((c) => COBBLED.includes(c[0])).map((c) => c[6].reduce((o, v, k) => (k % 2 ? o : [...o, [v, c[6][k + 1]]]), []));
    const on = (x, z) => L.some((p) => p.some((q, k) => k && segD(x, z, p[k - 1], q) < 0.8));
    const ms = []; out.root.traverse((m) => { if (m.userData.stranska && m.geometry.index) ms.push(m); });
    const P = [], N = [], C = [], U = [], I = []; let like = null;
    for (const m of ms) {
      const g = m.geometry, p = g.attributes.position, ix = g.index.array, n = p.count, keep = [], to = new Map(), is = [];
      for (let v = 0; v < n; v++) { const q = v - v % 5 + 2; is.push(on(p.getX(q), p.getZ(q))); }   // (a strip's row is five points: the whole row goes with its middle one, so the stones begin straight across the mouth)
      for (let k = 0; k < ix.length; k += 3) {
        const t = [ix[k], ix[k + 1], ix[k + 2]]; if (!t.every((v) => is[v])) { keep.push(...t); continue; }
        for (const v of t) {
          if (!to.has(v)) { to.set(v, P.length / 3); const a = g.attributes;
            P.push(p.getX(v), p.getY(v), p.getZ(v)); N.push(a.normal.getX(v), a.normal.getY(v), a.normal.getZ(v)); U.push(a.uv.getX(v) * 8 / 2.4, a.uv.getY(v) * 8 / 2.4);   // (the strip's own tile is 8 m)
            for (const [q, w] of [a.color.getX(v), a.color.getY(v), a.color.getZ(v)].entries()) C.push(w * STONE[q]); }
          I.push(to.get(v));
        }
      }
      if (keep.length === ix.length) continue;
      like = m; if (keep.length) g.setIndex(keep); else m.visible = false;
    }
    if (!like) return;
    const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k);
    g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('color', f(C, 3)); g.setAttribute('uv', f(U, 2)); g.setIndex(I);
    const mat = like.material.clone(); mat.map = A.saCobble(); mat.userData.wet = true;   // (wet: darker in the rain, as the asphalt)
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.stranska = 1; m.userData.tlak = 1; out.root.add(m); out.tlak = m;
  }

  const base = World.ext.portobelo;
  World.ext.portobelo = (...a) => { const out = base(...a); add(out); return out; };
})();
