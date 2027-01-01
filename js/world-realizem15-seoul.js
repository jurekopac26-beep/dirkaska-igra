// WORLD — realizem 15: Seul, Južna Koreja (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps within 60 m of the road and the track's own world (js/world-seoul.js) does not draw yet.
// Loaded right after the track's own world builder, which calls World.api.seRealizem15 once per build (before the lamps and the trees, so
// that they keep clear of the new things).
// Drawn (into the world's existing scenery chunks: no collision bodies, the driving is untouched):
//  - the fitness station (way 369969740, fitness_station=box): its two flower beds (ways 1572430695, 1572430694), two of its three
//    benches (nodes 14325223294, 14325212362) and one set of three jump boxes;
//  - four benches by the road (nodes 14138452844, 14143393984, 14138496087, 14138496086);
//  - the bicycle docking station (node 11155393006, capacity=12): twelve plain docks in a row, no bicycles, no words, no colours of anyone;
//  - past the finish: a shelter (node 13948974301) and two benches (nodes 14138585850, 14138585849).
//  - the paths for walkers within 60 m of the road (highway=footway, path, steps in SE_DATA.roads, so they follow the data when the tool
//    writes it again): paved paths, level across their width and cut into the slope; the wooden boardwalks (OSM's bridge=boardwalk) as
//    planks on posts with a railing on the side of the valley; the steps as steps. Where OSM has a path along the road inside the race's
//    barriers (the walkers' way at the edge of the park road, 2.4 km), it runs right behind them, like the world's own points; it stops at
//    the other streets, at the buildings and where it crosses the road.
// Not drawn again (the world has them): the tower and the building at its foot, the pavilion, the bus park, the old city wall and the other
//   walls, the bus stops, the crossings and the signals, the buildings, the other streets, and the world's own six points (three lookouts,
//   a stone, a statue, a shelter).
//  - by the tower: the wooden deck, the two paved squares and the car park (ways 1214950314, 1214950315, 1214950320, 1214950313) as level
//    platforms in OSM's outlines, each at the mean height of the ground under it: grey walls on the valley's side, on the other the hillside
//    runs over it (the user's choice). The elevation model has a steep slope there (~19 m over the deck's 85 m), so the walls are high; no height is mapped, the
//    level is an estimate.
// Not drawn at all (said in the PR): what OSM has inside the outline of the building at the road (way 1554012455, ~1350-1430 m right: five benches, drinking water, a
//   waste basket, two bollards, a lookout); the fitness station's third bench (node 14325223293: it falls against the wall of a building
//   the world draws); boards, guideposts and maps (words); cafes, restaurants and offices (venues);
//   statues, artwork and memorials (the legal filter); a bollard in the woods, a gate in the road, a water tap and four benches before the
//   start.
// Assumed (said in the PR): the benches are plain seats without backs, lengthwise to the road (no direction is mapped); the two benches
//   14138496087 and 14138496086 lie inside the race's barriers and are moved out behind them, like the world's own points; the docks stand
//   lengthwise to the road; the jump boxes (their number, size and place: OSM maps only the station's outline and kind); the colours of the
//   flowers; the paths' widths (2 m a footway, 1.6 m a path, 1.8 m the steps, 2 m a boardwalk; OSM has a width for a few only), their pale paving,
//   the steps' run (0.6 m) and the boardwalks' railing.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || !World.ext.seoul) return;
  const API = World.api, { TAU, box, gable, inPoly, nrDist, nrGround, nrNear, rng, vary } = API;

  // Metres from the tool's first point (the world's own frame), x east, z south: as that point lay when these were read off OSM (the start
  // of the 2.5 km track, lat 37.5451544, lon 126.9977111). The tool's first point is the track's first point, so when the track is made longer
  // at its start the whole frame moves and the data (SE_DATA) moves with it, but these numbers do not. FRAME: the world's own six points of
  // OSM (SE_DATA.pts) in that same old frame; where the data has them now says by how much the frame has moved (nothing while it has not), and
  // the fixed things below move by as much. Should the data's points no longer be these six, the fixed things are left out (out.r15.frame is
  // null) and not drawn in a wrong place.
  const FRAME = [[-380.6, -176.6], [-637.3, -657.9], [-1397.3, -800.7], [-1282.2, -814.6], [-1412.3, -776], [-1430.3, -792.5]];
  const frame = () => {
    const P = SE_DATA.pts || []; if (P.length !== FRAME.length) return null;
    let ox = 0, oz = 0; FRAME.forEach((f, k) => { ox += P[k][1] - f[0]; oz += P[k][2] - f[1]; }); ox /= FRAME.length; oz /= FRAME.length;
    return FRAME.every((f, k) => Math.abs(P[k][1] - f[0] - ox) < 0.5 && Math.abs(P[k][2] - f[1] - oz) < 0.5) ? [ox, oz] : null;
  };
  const BEDS = [   // [OSM way, outline]
    [1572430695, [[-396.1, -497.7], [-398.0, -495.6], [-386.7, -487.7], [-384.9, -490.2]]],
    [1572430694, [[-409.0, -503.3], [-398.4, -495.8], [-396.5, -497.9], [-407.3, -505.1]]],
  ];
  const PLATFORMS = [   // [OSM way, kind (0 wood, 1 paving, 2 asphalt), outline]
    [1214950314, 0, [[-844.8, -644.9], [-807.1, -656.0], [-807.9, -660.5], [-802.8, -661.7], [-781.8, -666.8], [-782.1, -667.6], [-760.9, -673.7], [-759.4, -666.4], [-783.2, -659.2], [-783.8, -656.1], [-823.3, -645.4], [-821.7, -639.4], [-835.1, -635.8], [-835.7, -641.4], [-840.8, -640.0], [-843.8, -639.0]]],
    [1214950315, 1, [[-806.8, -684.6], [-806.3, -681.9], [-802.8, -661.7], [-781.8, -666.8], [-782.1, -667.6], [-785.4, -681.4], [-787.3, -689.2]]],
    [1214950320, 1, [[-785.4, -681.4], [-763.9, -687.2], [-761.8, -678.2], [-760.9, -673.7], [-782.1, -667.6]]],
    [1214950313, 2, [[-868.3, -639.2], [-867.0, -623.1], [-840.2, -629.5], [-840.8, -640.0], [-843.8, -639.0], [-844.8, -644.9], [-865.6, -639.9]]],
  ];
  const BENCHES = [   // [OSM node, x, z]
    [14138452844, -367.4, -261.5], [14143393984, -367.3, -265.8], [14325223294, -395.4, -505.5], [14325212362, -397.6, -506.3], [14325223293, -404.6, -508.3],
    [14138496087, -478.6, -561.8], [14138496086, -482.6, -563.9], [14138585850, -1585.2, -1057.2], [14138585849, -1581.5, -1059.5],
  ];
  const DOCKS = [11155393006, -1386.9, -804.9, 12];   // OSM node, x, z, capacity
  const SHELTER = [13948974301, -1635.6, -1000.8];    // OSM node, x, z
  const BOXES = [369969740, -392.0, -501.0];          // OSM way, the free middle of its outline

  const WOOD = [0.5, 0.445, 0.37], WOODD = [0.42, 0.355, 0.28], METAL = [0.46, 0.47, 0.49], DOCK = [0.72, 0.73, 0.75], DOCKT = [0.82, 0.83, 0.85], PAD = [0.66, 0.65, 0.62];
  const PLY = [0.66, 0.54, 0.38], PLYT = [0.74, 0.62, 0.44], POST = [0.62, 0.16, 0.12], TILE = [0.27, 0.28, 0.3], SOIL = [0.4, 0.31, 0.22], LEAF = [0.27, 0.42, 0.2];
  const FLOWERS = [[0.86, 0.5, 0.6], [0.92, 0.88, 0.82], [0.9, 0.78, 0.3], [0.78, 0.36, 0.42]];

  const PAVE = [0.5, 0.485, 0.45], KERB = [0.42, 0.41, 0.38], EARTH = [0.47, 0.41, 0.32], PLANK = [0.435, 0.395, 0.335], BEAM = [0.36, 0.305, 0.245], STEP = [0.56, 0.545, 0.51], RISER = [0.38, 0.37, 0.35];
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // A triangle cut at the middle of its longest side until no side is longer than `max`: a side is always halved, so neighbours (and the rim)
  // meet in the same points.
  function split(a, b, c, max, emit) {
    const ab = len(a, b), bc = len(b, c), ca = len(c, a), m = Math.max(ab, bc, ca);
    if (m <= max) { emit(a, b, c); return; }
    if (m === ab) { const p = mid(a, b); split(a, p, c, max, emit); split(p, b, c, max, emit); }
    else if (m === bc) { const p = mid(b, c); split(a, b, p, max, emit); split(a, p, c, max, emit); }
    else { const p = mid(c, a); split(a, b, p, max, emit); split(p, b, c, max, emit); }
  }
  function cut(a, b, max, to) { if (len(a, b) <= max) { to.push(a); return; } const p = mid(a, b); cut(a, p, max, to); cut(p, b, max, to); }

  // the paths' surface, a multiplier over their colours: the first quarter small concrete blocks in running bond between two edge stones, the
  // second one trodden earth with pebbles, the right half (from DESKE on) the boardwalk's boards; u across the path, v along it (POT_M metres). (The blocks' pattern is assumed: OSM maps no more
  // than "paved" here.)
  const POT_M = 4, DESKE = 0.5;
  function potTex() {
    const S = 512, h = S / 2, c = document.createElement('canvas'); c.width = 2 * S; c.height = S; const x = c.getContext('2d'), r = rng(15883), g = (v, w = 0) => 'rgb(' + [v + w, v, v - w * 1.5].map(n => Math.max(0, Math.min(255, Math.round(n)))).join(',') + ')';
    x.fillStyle = g(118, 3); x.fillRect(0, 0, h, S);
    const E = 14, n = 9, bw = (h - 2 * E) / n, bh = S / 40, blok = (x0, y, w, v) => { x.fillStyle = v; x.fillRect(x0 + 0.7, y + 0.7, w - 1.4, bh - 1.4); };
    for (let j = 0; j < 40; j++) for (let k = j & 1 ? -0.5 : 0; k < n; k++) { const a = Math.max(0, k), b = Math.min(n, k + 1), band = j % 20 < 2, t = r(); blok(E + a * bw, j * bh, (b - a) * bw, g((band ? 172 : 214) + (t - 0.5) * 34 + (r() < 0.04 ? 26 : 0), 2 + r() * 5)); }
    for (let j = 0; j < 8; j++) for (const x0 of [0, h - E]) { x.fillStyle = g(222 + r() * 22, 1); x.fillRect(x0 + 0.5, j * 64 + 1, E - 1, 62); }
    x.fillStyle = g(208, 4); x.fillRect(h, 0, h, S);
    for (let k = 0; k < 5200; k++) { const t = r(); x.fillStyle = 'rgba(' + (t < 0.55 ? '96,84,68' : '250,246,236') + ',' + (0.12 + r() * 0.22) + ')'; x.fillRect(h + r() * (h - 3), r() * S, 1 + r() * 3, 1 + r() * 3); }
    for (let k = 0; k < 260; k++) { const px = h + 6 + r() * (h - 12), py = 4 + r() * (S - 8), q = 1 + r() * 2.4; x.fillStyle = g(120, 4); x.fillRect(px + 0.8, py + 1, q * 1.6, q * 1.2); x.fillStyle = g(214 + r() * 34, 3); x.fillRect(px, py, q * 1.6, q * 1.2); }
    for (const [x0, w, a] of [[E, 26, 0.34], [h, 44, 0.42]]) for (const m of [0, 1]) { const e0 = m ? (x0 < h ? h - E : S) : x0, e1 = m ? e0 - w : e0 + w, f = x.createLinearGradient(e0, 0, e1, 0); f.addColorStop(0, 'rgba(70,74,44,' + a + ')'); f.addColorStop(1, 'rgba(70,74,44,0)'); x.fillStyle = f; x.fillRect(Math.min(e0, e1), 0, w, S); }   // damp and moss along the edges
    for (let k = 0; k < 230; k++) { const m = r() < 0.5, o = r() * r() * h * 0.45, px = (r() < 0.6 ? 0 : h) + (m ? 6 + o : h - 6 - o), py = 6 + r() * (S - 12); x.save(); x.translate(px, py); x.rotate(r() * TAU); x.fillStyle = r() < 0.6 ? 'rgba(122,92,54,0.8)' : 'rgba(206,164,92,0.85)'; x.beginPath(); x.ellipse(0, 0, 3 + r() * 2, 1.8 + r(), 0, 0, TAU); x.fill(); x.restore(); }   // fallen leaves, thicker at the edges
    // the boardwalk: boards across the path, each a little lighter or darker, with a dark gap, the grain along it and two screws at each end (28 boards on 4 m: 14 cm, assumed)
    for (let j = 0; j < 28; j++) { const y0 = Math.round(j * S / 28), y1 = Math.round((j + 1) * S / 28), b = 206 + (r() - 0.5) * 52 - (r() < 0.08 ? 34 : 0), w = 1 + r() * 5;
      x.fillStyle = g(58, 3); x.fillRect(S, y0, S, y1 - y0); x.fillStyle = g(b, w); x.fillRect(S, y0 + 1, S, y1 - y0 - 3); x.fillStyle = g(b + 22, w); x.fillRect(S, y0 + 1, S, 1);
      for (let k = 0; k < 16; k++) { const l = 60 + r() * 260; x.fillStyle = 'rgba(' + (r() < 0.6 ? '84,72,56' : '252,248,238') + ',' + (0.1 + r() * 0.2) + ')'; x.fillRect(S + r() * (S - l), y0 + 2 + Math.floor(r() * (y1 - y0 - 5)), l, 1); }
      x.fillStyle = g(74, 2); for (const e of [22, 30, S - 32, S - 24]) x.fillRect(S + e, y0 + 8, 3, 3); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }

  API.seRealizem15 = function (W) {
    const { T, scen, out, exclPush, inBld, bar, vergeRow, addM, ownTex, mokro } = W, R = rng(15882), st = { beds: 0, tris: 0, benches: 0, docks: 0, shelters: 0, boxes: 0, skipped: [] };   // (skipped: the OSM ids left out, since they fall inside a building the world draws)
    const inRace = (x, z) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < 0.8; };
    // the ground one sees: the terrain, or the road's verge where the point lies on it (the world lays it from the asphalt to 3 m behind the
    // barrier, over the terrain)
    const vergeY = (i, sd, o) => { const vr = vergeRow(i, sd);
      for (let k = 0; k + 1 < vr.length; k++) if (o >= vr[k][0] && o <= vr[k + 1][0]) return T.hy[i] + vr[k][1] + (vr[k + 1][1] - vr[k][1]) * (o - vr[k][0]) / Math.max(1e-6, vr[k + 1][0] - vr[k][0]);
      return null; };
    const floor = (x, z) => {
      const g = nrGround(x, z), n = nrNear(x, z), i = n.i; if (i < 0 || !vergeRow) return g;
      const sd = n.lat >= 0 ? 1 : -1, o = Math.abs(n.lat), f = i + ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / T.ds, i0 = Math.max(0, Math.min(T.N - 2, Math.floor(f))), t = Math.max(0, Math.min(1, f - i0));
      const a = vergeY(i0, sd, o), b = vergeY(i0 + 1, sd, o);
      return a == null || b == null ? g : Math.max(g, a + (b - a) * t);
    };

    // a flat thing in an outline of OSM, laid on the ground: its top `lift` over it, a rim down into it; nothing may be planted on it
    const surface = (pts, lift, max, rim, colour) => {
      const vs = new Map();
      const V = (p) => { const k = Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100); let v = vs.get(k);
        if (!v) { const y = nrGround(p[0], p[1]); vs.set(k, v = { p: [p[0], y + lift, p[1]], f: [p[0], y - 0.08, p[1]], c: colour() }); } return v; };
      const emit = (a, b, c) => { const mx = (a[0] + b[0] + c[0]) / 3, mz = (a[1] + b[1] + c[1]) / 3; if (inRace(mx, mz)) return;
        const A = V(a), B = V(b), C = V(c); scen.get(mx, mz).triUp(A.p, B.p, C.p, [A.c, B.c, C.c]); st.tris++; };
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), [])) split(pts[a], pts[b], pts[c], max, emit);
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length], l = len(a, b); if (l < 0.05) continue;
        const nx = -(b[1] - a[1]) / l * 0.05, nz = (b[0] - a[0]) / l * 0.05, m = mid(a, b), sg = inPoly(pts, m[0] + nx, m[1] + nz) ? 1 : -1, row = [];
        cut(a, b, max, row); row.push(b);
        for (let q = 0; q + 1 < row.length; q++) { const u = V(row[q]), v = V(row[q + 1]), mx = (u.p[0] + v.p[0]) / 2, mz = (u.p[2] + v.p[2]) / 2; if (inRace(mx, mz)) continue;
          scen.get(mx, mz).quadO(u.p, v.p, v.f, u.f, rim, [mx + nx * sg * 20, (u.p[1] + v.p[1]) / 2, mz + nz * sg * 20]); }
      }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) if (inPoly(pts, x, z)) exclPush(x, z, 0.55);   // (just the outline itself: a tree beside it stays)
    };

    // a point of OSM by the road: where it falls inside the race's barriers, moved out behind them along its own station (as the world does)
    const place = (x, z, behind) => {
      const n = nrNear(x, z); if (n.i < 0) return null;
      const i = n.i; if (n.dd >= behind) return { x, z, i, sd: n.lat >= 0 ? 1 : -1 };
      const sd = n.lat >= 0 ? 1 : -1, al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], o = sd * (bar(i, sd) + behind);
      return { x: T.px[i] + T.tx[i] * al + T.nx[i] * o, z: T.pz[i] + T.tz[i] * al + T.nz[i] * o, i, sd };
    };
    const fr = frame(), fixed = (x, z, behind) => fr ? place(x + fr[0], z + fr[1], behind) : null; st.frame = fr && fr.map(v => Math.round(v * 10) / 10);   // (the fixed things: in the frame the data has now)
    const seat = (g, x, y, z, i, L) => {
      box(g, x, y + 0.4, z, L, 0.06, 0.42, T.hd[i], WOODD, WOOD);
      for (const a of [-L / 2 + 0.18, L / 2 - 0.18]) box(g, x + T.tx[i] * a, y - 0.1, z + T.tz[i] * a, 0.07, 0.5, 0.34, T.hd[i], METAL);
    };

    /* ---- the paths for walkers: paved paths, wooden boardwalks and steps, along OSM's lines ---- */
    {
      const NEAR = 60, RAIL = 32, DS = 2.5, GAP = 1.4;   // (m from the road: the last path drawn, the last railing; the pieces' length; the paths moved out start this far behind the barrier, past the lamps)
      const p2 = (f) => { const r = []; for (let k = 0; k + 1 < f.length; k += 2) r.push([f[k], f[k + 1]]); return r; };
      const isPath = (h) => /^(footway|path|steps)$/.test(h), streets = [];
      for (const [hw, , wd, br, fl] of SE_DATA.roads) if (!isPath(hw) && br !== 2 && br !== '2' && !/pedestrian|cycleway|track|corridor/.test(hw)) {   // (the other streets: as wide as the world draws them)
        const w = (parseFloat(wd) || (hw === 'service' ? 4 : hw === 'residential' ? 5.5 : hw === 'unclassified' ? 6 : 9)) / 2 + 0.4, q = p2(fl); for (let k = 0; k + 1 < q.length; k++) streets.push([q[k], q[k + 1], w]); }
      const onStreet = (x, z) => streets.some(([a, b, w]) => { const vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1))); return (x - a[0] - vx * t) ** 2 + (z - a[1] - vz * t) ** 2 < w * w; });
      const sled = (c) => (p) => { const n = API.NR.n4(p[0] * 1.9 + 7, p[2] * 1.9), k = 0.7 + 0.32 * API.NR.n3(p[0], p[2]) + 0.24 * n, z = Math.max(0, n - 0.5) * 0.14; return [c[0] * k * (1 - z), c[1] * k, c[2] * k * (1 - z)]; };   // (worn, damp and a little mossy in places, by the ground's own noise: not one even band along the road)
      const steze = out.seSteze = [];   // (each drawn piece: its two ends and half its width; js/world-seoul.js keeps the trunks off them)
      const taken = new Map(); let way = 0; st.paths = 0; st.decks = 0; st.steps = 0; st.moved = 0; const pot = new API.Chunks(640, true);   // (taken: the places right behind the barrier that have a path already, and whose)
      for (const [hw, , wd, br, fl] of SE_DATA.roads) {
        way++; if (!isPath(hw) || br === 2 || br === '2') continue;
        const deck = (br === 1 || br === '1') && hw !== 'steps', wood = br === 1 || br === '1', W2 = (parseFloat(wd) || (hw === 'footway' || deck ? 2 : hw === 'steps' ? 1.8 : 1.6)) / 2, src = p2(fl), P = [];
        for (let k = 0; k + 1 < src.length; k++) { const a = src[k], b = src[k + 1], n = Math.max(1, Math.round(len(a, b) / DS)); for (let q = 0; q < n || (q === n && k === src.length - 2); q++) P.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); }
        // each point: where it stands (moved out behind the barrier where the race has its place), or null
        const Q = P.map(([x, z], k) => {
          const n = nrNear(x, z), i = n.i, dd = n.dd, lat = n.lat; if (i < 0) return nrDist(x, z) > NEAR ? null : { x, z, d: 99 };
          if (dd > NEAR) return null; if (dd >= W2 + 0.5) return { x, z, d: dd };
          const u = P[Math.max(0, k - 1)], v = P[Math.min(P.length - 1, k + 1)], l = len(u, v) || 1;
          if (Math.abs((v[0] - u[0]) * T.tx[i] + (v[1] - u[1]) * T.tz[i]) / l < 0.75) return null;   // (it crosses the road)
          const p = place(x, z, GAP + W2); return { x: p.x, z: p.z, d: GAP, i, sd: p.sd, m: 1 };
        });
        // across: the line's normal; the height: level across, on the higher edge, so that the hill does not come through
        for (let k = 0; k < Q.length; k++) { const q = Q[k]; if (!q) continue; const u = Q[k - 1] && len([Q[k - 1].x, Q[k - 1].z], [q.x, q.z]) < 6 ? Q[k - 1] : q, v = Q[k + 1] && len([Q[k + 1].x, Q[k + 1].z], [q.x, q.z]) < 6 ? Q[k + 1] : q, l = Math.hypot(v.x - u.x, v.z - u.z) || 1;
          q.nx = -(v.z - u.z) / l * W2; q.nz = (v.x - u.x) / l * W2; q.ga = floor(q.x + q.nx, q.z + q.nz); q.gb = floor(q.x - q.nx, q.z - q.nz); q.g = floor(q.x, q.z);
          q.y = Math.max(q.ga, q.gb, q.g) + (deck ? 0.3 : 0.05); }
        for (let k = 0, dol = 0; k + 1 < Q.length; k++) {   // (dol: metres along the path, for its texture)
          const a = Q[k], b = Q[k + 1]; if (!a || !b) continue;
          const l = Math.hypot(b.x - a.x, b.z - a.z), v0 = dol / POT_M, v1 = (dol += l) / POT_M, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; if (l < 0.2 || l > 5) continue;   // (over 5 m: it jumps from one side of the road to the other)
          if (inBld(mx, mz) || inBld(a.x, a.z) || inBld(b.x, b.z) || onStreet(mx, mz) || inRace(mx, mz) || Math.abs(a.y - b.y) > l * 1.2 && !wood && hw !== 'steps') continue;
          if (a.m && b.m) { const key = a.sd + ':' + Math.round(((a.i + b.i) / 2) * T.ds / DS); if ((taken.get(key) || way) !== way) continue; taken.set(key, way); st.moved += l; }
          const g = scen.get(mx, mz), A = [a.x + a.nx, a.y, a.z + a.nz], B = [a.x - a.nx, a.y, a.z - a.nz], C = [b.x - b.nx, b.y, b.z - b.nz], D = [b.x + b.nx, b.y, b.z + b.nz], mid3 = [mx, Math.min(a.y, b.y) - 1, mz];
          const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], low = (p, y) => [p[0], y, p[2]];
          if (hw === 'steps') {
            const n = Math.max(1, Math.round(l / 0.6)), up = b.y >= a.y, c = wood ? PLANK : STEP, r = wood ? BEAM : RISER;
            for (let q = 0; q < n; q++) { const h = a.y + (b.y - a.y) * (up ? q + 1 : q) / n, h0 = a.y + (b.y - a.y) * (up ? q : q + 1) / n, e0 = low(at(A, D, q / n), h), e1 = low(at(B, C, q / n), h), e2 = low(at(B, C, (q + 1) / n), h), e3 = low(at(A, D, (q + 1) / n), h), cc = vary(c, R, 0.06);
              g.quadUp(e0, e1, e2, e3, [cc, cc, cc, cc]); if (h - h0 > 0.02) { const [p, s] = up ? [e0, e1] : [e3, e2]; g.quadO(p, s, low(s, h0 - 0.05), low(p, h0 - 0.05), r, [mx, h - 0.5, mz]); } }
            st.steps += l;
          } else if (deck) {
            const n = Math.max(1, Math.round(l / 1.25)); let cc = null; for (let q = 0; q < n; q++) { const c = vary(PLANK, R, 0.16); cc = cc ? cc.map((v, j) => v + c[j] / n) : c.map(v => v / n); }   // (the boards are in the texture; as many numbers drawn as before, so that what follows stays)
            pot.get(mx, mz).quadUp(A, B, C, D, [A, B, C, D].map(sled(cc.map(v => v * 1.3))), [[DESKE + 0.002, v0], [0.998, v0], [0.998, v1], [DESKE + 0.002, v1]]);
            st.decks += l;
          } else { const tl = hw === 'footway' || a.m, cc = vary(tl ? PAVE : EARTH, R, 0.07).map(v => v * 1.12), u0 = tl ? 0.001 : 0.252, u1 = u0 + 0.247; pot.get(mx, mz).quadUp(A, B, C, D, [A, B, C, D].map(sled(cc)), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); st.paths += l; }
          // the sides: down to the ground on the side that hangs over it; the boardwalk's beam, its posts and its railing on the valley's side
          const edge = deck || wood ? BEAM : KERB, va = a.ga + b.ga <= a.gb + b.gb;
          for (const [p, q, gp, gq, valley] of [[A, D, a.ga, b.ga, va], [B, C, a.gb, b.gb, !va]]) {
            const dp = deck ? 0.28 : p[1] - gp + 0.06, dq = deck ? 0.28 : q[1] - gq + 0.06; if (Math.max(dp, dq) > 0.16) g.quadO(p, q, low(q, q[1] - dq), low(p, p[1] - dp), edge, mid3);
            if (!deck || !valley || Math.min(a.d, b.d) > RAIL) continue;
            const gy = Math.min(gp, p[1] - 0.2) - 0.2; box(g, p[0], gy, p[2], 0.11, p[1] - gy + 1.05, 0.11, Math.atan2(q[2] - p[2], q[0] - p[0]), BEAM, null, true);
            for (const [h, t] of [[1.05, 0.09], [0.55, 0.06]]) for (const o of [0, 1]) { const y0 = h - (o ? t : 0), e = [q[0], q[1] + y0, q[2]], f = [p[0], p[1] + y0, p[2]];
              if (o) g.quadO(f, e, [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]], WOODD, mid3); else { const w = 0.05 / W2, ix = (p[0] - (p === A ? B : A)[0]) / 2 * w, iz = (p[2] - (p === A ? B : A)[2]) / 2 * w; g.quadUp([f[0] - ix, f[1], f[2] - iz], [f[0] + ix, f[1], f[2] + iz], [e[0] + ix, e[1], e[2] + iz], [e[0] - ix, e[1], e[2] - iz], [WOOD, WOOD, WOOD, WOOD]); } }
          }
          exclPush(mx, mz, W2 + 0.35);
          steze.push([a.x, a.z, b.x, b.z, W2]);
        }
      }
      const pMat = new THREE.MeshLambertMaterial({ map: ownTex(potTex()), vertexColors: true }); mokro.push(pMat); for (const g of pot.map.values()) addM(g, pMat);
      for (const k of ['paths', 'decks', 'steps', 'moved']) st[k] = Math.round(st[k]);
    }

    /* ---- the benches: a plain seat on two legs ---- */
    for (const [id, x0, z0] of BENCHES) {
      const p = fixed(x0, z0, 1.2); if (!p) { st.skipped.push(id); continue; }
      const { x, z, i } = p; if ([-0.8, 0, 0.8].some(a => inBld(x + T.tx[i] * a, z + T.tz[i] * a))) { st.skipped.push(id); continue; }
      seat(scen.get(x, z), x, floor(x, z), z, i, 1.6); for (const a of [-0.55, 0, 0.55]) exclPush(x + T.tx[i] * a, z + T.tz[i] * a, 0.6); st.benches++;
    }

    /* ---- the bicycle docking station: as many docks as its capacity, each on its own small pad ---- */
    {
      const [id, x0, z0, n] = DOCKS, p = fixed(x0, z0, 1.5);
      if (p) for (let k = 0; k < n; k++) {
        const a = (k - (n - 1) / 2) * 0.7, x = p.x + T.tx[p.i] * a, z = p.z + T.tz[p.i] * a, y = floor(x, z), g = scen.get(x, z); if (inBld(x, z)) { st.skipped.push(id); continue; }
        box(g, x, y - 0.06, z, 0.72, 0.12, 1.5, T.hd[p.i], PAD); box(g, x, y + 0.06, z, 0.14, 0.78, 0.36, T.hd[p.i], DOCK, DOCKT);
        exclPush(x, z, 1.0); st.docks++;
      }
    }

    /* ---- the fitness station's jump boxes: three of rising height in a row ---- */
    {
      const [id, x0, z0] = BOXES, p = fixed(x0, z0, 1.5);
      if (p) [0.3, 0.45, 0.6].forEach((h, k) => {
        const a = (k - 1) * 1.3, x = p.x + T.tx[p.i] * a, z = p.z + T.tz[p.i] * a; if (inBld(x, z)) { st.skipped.push(id); return; }
        box(scen.get(x, z), x, floor(x, z) - 0.05, z, 0.76, h + 0.05, 0.6, T.hd[p.i], PLY, PLYT); exclPush(x, z, 0.9); st.boxes++;
      });
    }

    /* ---- the shelter past the finish: four posts, a gabled roof of dark tiles, a bench (the shape of the world's own shelter) ---- */
    {
      const [id, x0, z0] = SHELTER, p = fixed(x0, z0, 2.5);
      if (!p || inBld(p.x, p.z)) st.skipped.push(id);
      else {
        const { x, z, i, sd } = p, y = nrGround(x, z), g = scen.get(x, z), ang = T.hd[i], ox = T.nx[i] * sd, oz = T.nz[i] * sd;   // (ox, oz: away from the road)
        for (const [u, v] of [[-1.6, -1.0], [1.6, -1.0], [-1.6, 1.0], [1.6, 1.0]]) box(g, x + T.tx[i] * u + ox * v, y - 0.2, z + T.tz[i] * u + oz * v, 0.16, 2.6, 0.16, ang, POST);
        gable(g, x, y + 2.4, z, 4.0, 2.9, 1.0, ang, TILE, [0.5, 0.36, 0.26]);
        box(g, x + ox * 0.7, y + 0.42, z + oz * 0.7, 2.6, 0.08, 0.45, ang, WOOD);
        exclPush(x, z, 2.6); st.shelters++;
      }
    }

    /* ---- the platforms by the tower: level, at the mean height of the ground under each: they stand out of the slope below and run into it above ---- */
    st.platforms = 0; st.platformWall = 0;   // (platformWall: the highest wall, m)
    for (const [id, kind, pts0] of fr ? PLATFORMS : []) {
      const pts = pts0.map(([x, z]) => [x + fr[0], z + fr[1]]), xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), top = [[0.45, 0.375, 0.29], [0.5, 0.49, 0.465], [0.36, 0.36, 0.37]][kind], wall = [0.52, 0.52, 0.51];
      if (pts.some(([x, z]) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < 4; })) { st.skipped.push(id); continue; }
      let sum = 0, cnt = 0;
      for (let x = Math.min(...xs); x <= Math.max(...xs); x++) for (let z = Math.min(...zs); z <= Math.max(...zs); z++) if (inPoly(pts, x, z)) { sum += nrGround(x, z); cnt++; exclPush(x, z, 0.9); }
      const y = sum / cnt;
      const mx = xs.reduce((a, b) => a + b) / xs.length, mz = zs.reduce((a, b) => a + b) / zs.length, g = scen.get(mx, mz);
      for (const t of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), [])) split(...t.map(k => pts[k]), 7, (...q) => g.triUp(...q.map(p => [p[0], y, p[1]]), q.map(p => { const v = 0.84 + 0.3 * API.NR.n3(p[0], p[1]); return top.map(c => c * v); })));   // (worn, not one flat sheet)
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length], l = len(a, b), n = Math.max(1, Math.ceil(l / 4)); if (l < 0.05) continue;
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, m = mid(a, b), sg = inPoly(pts, m[0] + nx * 0.05, m[1] + nz * 0.05) ? 20 : -20;   // (sg: towards the inside, which the wall faces away from)
        for (let q = 0; q < n; q++) {
          const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u = at(q / n), v = at((q + 1) / n), gu = nrGround(u[0], u[1]) - 0.4, gv = nrGround(v[0], v[1]) - 0.4;
          g.quadO([u[0], y, u[1]], [v[0], y, v[1]], [v[0], gv, v[1]], [u[0], gu, u[1]], wall, [m[0] + nx * sg, y, m[1] + nz * sg]); st.platformWall = Math.max(st.platformWall, y - Math.min(gu, gv));
        }
      }
      st.platforms++;
    }
    st.platformWall = Math.round(st.platformWall * 10) / 10;

    /* ---- the flower beds: low heaps of soil, planted ---- */
    for (const [, pts0] of fr ? BEDS : []) { const pts = pts0.map(([x, z]) => [x + fr[0], z + fr[1]]); surface(pts, 0.22, 0.7, SOIL, () => R() < 0.36 ? vary(FLOWERS[Math.floor(R() * FLOWERS.length) % FLOWERS.length], R, 0.12) : vary(LEAF, R, 0.3)); st.beds++; }

    out.r15 = st;
  };
})();
