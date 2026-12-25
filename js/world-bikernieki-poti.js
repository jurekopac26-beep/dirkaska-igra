/* =====================================================================================================================================
   WORLD — Biķernieki, Latvija: the forest park's paths by the circuit (grafika ob progi), from OpenStreetMap, on js/world-bikernieki.js
   (the builder's hook LK.extra wrapped once more: what is here is laid out first, so the woods' trees and the crowds keep clear of it;
   then js/world-bikernieki-obcestje.js's roads and js/world-bikernieki.js's own parts).
   The circuit runs through Biķernieki's forest park (pine wood on sand): its paths cross the woods round it, and OSM has them closely.
   Drawn, within ~62 m of the circuit (OSM highway=path/footway/track/steps/cycleway; no tunnel or bridge):
     the paths on the ground (surface=ground or none) 0.8 m wide, the faint ones (trail_visibility=bad and worse) 0.6 m and paler, the forest
     tracks (highway=track) 2.5 m, the asphalt footways and cycle path 2.0 m, the compacted forest track the cross-country ski trail runs on
     in winter (surface=compacted, piste:type=nordic) 3.0 m, the trodden ground under the steps 1.2 m: the widths assumed
     (OSM has no width tag on any of them); the colours of bare sandy forest ground, of grey asphalt and of compacted gravel;
     benches with a backrest (amenity=bench, backrest=yes; wooden seat and back on two grey legs, facing the nearest path), waste baskets
     (amenity=waste_basket), the steps (highway=steps: step by step, a handrail where OSM has one), logs laid across a path (barrier=log) and the fitness station's horizontal bar (fitness_station=horizontal_bar),
     the fallen concrete utility pole across a path (barrier=yes, note) and the block on a footway (barrier=block).
   Since Realizem 15 (js/world-realizem15-bikernieki.js) draws the paths, tracks and footways from the same OSM ways, only the faint paths,
     the steps and the furniture are drawn here (the rest stays in the data, for the benches and logs to face the paths).
   Not drawn: a path inside the barriers (cut there and faded out over 20 m, as the roads), steps that reach into them; the gates (those in the fences: js/world-bikernieki-ograje.js),
     the towers (no shape in OSM); the bird feeder and the picnic site are in js/world-bikernieki-obcestje.js; no names.
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-12-08 (tools/bikernieki/poti.py); metres, origin = the start
   line, x east, z south (tools/bikernieki/bikernieki.json's lat0/lon0); the lines simplified to 0.3 m.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.bikernieki;
  if (!LK || typeof LK.extra !== 'function') return;

  // the ways: [class, x0, z0, x1, z1, ...] (class as tools/bikernieki/poti.py: 0 path, 1 faint path, 2 forest track, 3 asphalt footway,
  // 4 the ski trail's compacted track, 5 the ground under steps); the steps: [step_count or 0, handrail,
  // concrete, x0, z0, ...]; the furniture, the fallen pole and the block: x, z each
  // ---- DATA (tools/bikernieki/poti.py)
  const WAYS = [
    [0,-800.9,-500.3,-795.2,-499.2,-783.4,-494.2,-769.9,-475.8,-709.6,-447.3],
    [0,-796.6,-480.7,-785.4,-476.7,-769.9,-475.8],
    [0,-769.9,-475.8,-779.9,-450.2],
    [0,-769.9,-475.8,-737.2,-439.6,-708.3,-404.0],
    [0,-737.2,-439.6,-757.5,-436.3,-767.1,-437.5],
    [0,-727.4,-609.1,-742.7,-610.3,-754.9,-616.3,-764.4,-625.4,-767.9,-627.0],
    [0,-672.9,-561.0,-671.8,-534.6],
    [0,-672.5,-523.7,-673.7,-518.6,-673.9,-509.1,-670.5,-496.0,-655.9,-483.1,-650.4,-476.4,-639.2,-457.5],
    [0,-648.2,-586.2,-697.8,-536.0],
    [0,-636.1,-615.1,-674.0,-639.8],
    [0,-591.4,-703.8,-624.9,-737.9],
    [0,-501.0,-896.6,-472.4,-891.0,-448.9,-879.1,-446.6,-869.9,-438.0,-865.4],
    [0,-487.4,-319.8,-492.6,-307.6,-496.4,-294.2,-497.4,-292.5],
    [0,-468.7,-325.8,-474.5,-310.8,-478.6,-302.1,-483.1,-290.9,-485.6,-280.0],
    [0,-444.8,-350.8,-450.4,-344.1,-456.4,-339.6],
    [0,-438.7,-884.0,-438.0,-865.4],
    [0,-438.0,-865.4,-431.2,-864.8,-412.2,-865.7],
    [0,-438.0,-865.4,-440.8,-855.6,-445.0,-845.0],
    [0,-431.2,-292.6,-462.0,-322.6,-468.7,-325.8,-473.3,-329.4,-488.5,-339.4,-508.9,-346.9,-573.1,-384.3,-592.4,-392.0,-661.7,-422.8,-709.6,-447.3,-744.3,-447.7],
    [0,-430.0,-890.5,-421.9,-881.9,-412.2,-865.7,-388.0,-851.0,-348.9,-806.9,-315.8,-774.1,-307.0,-760.2,-299.3,-750.9,-285.0,-736.7,-277.9,-722.0,-277.3,-643.5,-269.1,-622.4,-264.4,-619.0,-248.4,-609.0,-237.4,-597.2,-227.2,-588.7,-223.5,-579.8],
    [0,-422.6,-919.0,-421.3,-922.0,-421.7,-927.1,-423.3,-934.5,-434.6,-978.7,-436.7,-984.0],
    [0,-422.2,-284.8,-431.2,-292.6],
    [0,-404.5,-312.0,-392.6,-311.3,-369.7,-300.1,-346.7,-294.8],
    [0,-393.8,-304.1,-404.5,-312.0,-456.7,-362.2,-478.6,-377.2,-562.4,-418.6,-580.6,-425.8,-605.9,-438.2,-639.2,-457.5,-660.2,-472.3,-677.5,-498.6,-697.9,-532.0,-697.8,-536.0],
    [0,-387.7,-253.5,-387.9,-260.6,-415.5,-286.9,-417.0,-289.2,-420.2,-292.5,-431.5,-300.5,-439.6,-300.5],
    [0,-337.8,-298.8,-314.5,-293.0],
    [0,-330.6,-33.3,-319.3,-48.0,-312.2,-58.7],
    [0,-327.2,-303.8,-368.6,-284.8],
    [0,-326.8,-166.7,-347.1,-201.0,-387.7,-253.5],
    [0,-326.8,-166.7,-320.3,-176.0,-312.8,-185.6],
    [0,-323.7,-101.5,-330.8,-104.0],
    [0,-323.7,-95.8,-323.6,-107.3],
    [0,-323.6,-107.3,-323.3,-124.0],
    [0,-323.3,-124.0,-321.9,-127.4,-319.7,-139.9,-324.5,-159.7,-326.8,-166.7],
    [0,-310.3,-624.3,-304.2,-619.1,-281.0,-595.9,-271.1,-587.2,-268.5,-579.9],
    [0,-271.3,-628.1,-261.8,-631.5],
    [0,-252.3,-233.1,-255.0,-219.6,-266.9,-186.4],
    [0,-250.7,-579.5,-235.6,-573.5,-221.5,-560.2,-205.6,-556.3],
    [0,-233.8,-214.0,-292.5,-229.6,-317.9,-246.1,-393.8,-304.1],
    [0,-223.5,-579.8,-221.5,-560.2,-223.2,-540.8,-225.2,-533.1],
    [0,-205.6,-556.3,-175.4,-542.3,-170.1,-536.6,-162.3,-524.9,-155.4,-510.1,-145.6,-482.0],
    [0,-205.6,-556.3,-216.4,-574.4,-218.0,-580.0],
    [0,-89.8,343.7,-92.4,353.7,-96.0,401.4],
    [0,-71.6,-337.9,-70.5,-334.3,-61.2,-325.1,-54.6,-312.6,-52.4,-303.4,-63.4,-286.9,-78.8,-273.7,-89.0,-263.3,-102.4,-246.6,-112.6,-237.8,-154.9,-215.0],
    [0,-70.6,-359.0,-51.0,-368.5,-24.5,-379.1],
    [0,-52.4,-303.4,-42.6,-319.2,-41.1,-334.0,-51.0,-358.7,-51.0,-368.5],
    [0,-48.8,-219.3,-40.0,-219.8],
    [0,-42.6,-319.2,-27.5,-347.7,-29.9,-361.8,-32.9,-370.2,-32.9,-375.7],
    [0,6.0,550.6,9.1,543.6,-3.5,524.9,-7.6,511.1,-9.1,490.6,-5.3,465.7,-18.6,428.1,-47.8,384.6,-95.3,338.0,-107.2,331.9,-148.0,299.0,-162.3,292.4,-173.6,281.4,-194.3,269.3,-210.7,252.2,-220.8,239.5,-232.3,233.8,-248.1,230.8,-259.7,225.6,-266.6,219.8,-269.2,208.9,-271.1,195.7,-271.7,186.3,-273.8,177.5,-293.6,161.1],
    [0,7.8,-392.5,27.0,-401.9],
    [0,8.7,-42.5,3.0,-49.7,-1.7,-50.2,-24.7,-97.5,-17.3,-115.9,-55.0,-191.8,-52.8,-214.2,-33.0,-239.7],
    [1,-727.4,-609.1,-738.3,-597.8,-755.9,-572.6,-780.4,-560.2,-791.8,-545.9,-802.9,-522.8],
    [1,-588.2,-811.3,-546.1,-793.3],
    [1,-544.4,-459.4,-534.9,-404.9],
    [1,-539.3,-990.7,-557.0,-955.9,-565.9,-934.0,-568.6,-918.9,-587.9,-881.4,-600.8,-861.7,-609.7,-839.9,-626.0,-809.4,-633.5,-785.8,-642.9,-766.2,-657.7,-740.6,-667.6,-718.0,-679.9,-693.0,-689.5,-669.0,-699.4,-651.6,-716.6,-623.4,-727.4,-609.1],
    [1,-512.9,-442.4,-522.3,-398.8],
    [1,-444.7,-897.2,-449.8,-899.5,-464.2,-900.8,-490.3,-899.8,-511.9,-893.3,-535.3,-885.2,-553.9,-870.9,-586.3,-815.2,-692.0,-603.9,-700.8,-558.9,-697.8,-536.0],
    [1,-411.6,-318.8,-401.2,-316.2,-358.5,-330.0,-354.6,-330.6],
    [1,-387.7,-253.5,-422.2,-284.8],
    [1,-322.8,-63.2,-312.2,-58.7,-291.6,-45.4,-279.7,-24.1,-261.0,49.6,-250.7,127.6,-243.9,160.2],
    [1,-303.8,92.9,-272.2,59.9,-261.0,49.6],
    [1,-293.1,-271.7,-293.5,-269.8,-294.5,-254.2,-292.5,-229.6],
    [1,-287.8,165.9,-275.3,138.3,-270.4,96.2,-272.2,59.9,-275.9,33.1,-289.3,7.0,-303.3,-17.1,-319.6,-29.5,-331.7,-31.8],
    [1,-259.7,225.6,-266.8,228.9],
    [1,-170.1,-536.6,-179.3,-510.4],
    [2,-670.4,-540.9,-697.8,-536.0,-739.8,-533.6],
    [2,-331.4,-35.3,-330.6,-43.9,-332.4,-66.1],
    [2,-296.4,-215.6,-292.5,-229.6,-284.1,-245.8,-272.7,-255.1],
    [2,-268.5,-579.9,-288.1,-581.1],
    [2,-218.0,-580.0,-250.7,-579.5,-268.5,-579.9],
    [2,-212.7,-581.2,-218.0,-580.0],
    [2,51.7,-369.5,45.6,-374.6,29.3,-395.8,26.9,-397.9],
    [3,-327.5,-120.3,-323.3,-124.0],
    [3,-53.7,-268.6,-42.4,-258.0,-16.5,-239.8],
    [3,112.2,94.8,108.0,92.1],
    [3,122.6,479.2,57.6,558.6,53.0,565.0],
    [3,162.1,445.5,154.7,439.7],
    [3,185.8,401.0,122.6,479.2],
    [4,-464.9,-335.1,-487.4,-319.8,-513.3,-303.3],
    [5,-437.5,-894.0,-444.7,-897.2],
    [5,-437.5,-894.0,-430.0,-890.5],
    [5,-332.2,-64.0,-322.8,-63.2],
    [5,-320.2,-107.3,-314.6,-106.3],
    [5,3.3,-390.5,7.8,-392.5],
    [5,13.8,-383.2,5.0,-380.2]
  ];
  const STEPS = [
    [0,1,0,-437.5,-894.0,-444.7,-897.2],
    [0,1,0,-437.5,-894.0,-430.0,-890.5],
    [0,0,0,-332.2,-64.0,-343.1,-64.8],
    [0,0,0,-332.2,-64.0,-322.8,-63.2],
    [8,1,1,-320.2,-107.3,-314.6,-106.3],
    [9,1,0,3.3,-390.5,7.8,-392.5],
    [25,0,0,13.8,-383.2,5.0,-380.2]
  ];
  const BENCH = [-375.1,-245.6,-366.4,-237.3,-321.3,-160.8,-317.1,-157.8,-316.7,-137.5,-314.2,-147.4,51.8,562.3,114.3,486.0,138.0,466.8,170.3,417.2];
  const BINS = [-320.8,-98.3,-318.5,-160.8,-316.9,-134.5,50.6,564.0,136.7,470.4,169.1,418.8];
  const LOGS = [-703.6,-444.3,-655.9,-483.1,-431.2,-864.8,-264.4,-619.0];
  const BARS = [-466.1,-318.0];
  const POLES = [-299.3,-750.9];
  const BLOCKS = [-29.5,-248.9];
  // ---- END DATA

  // per class: width (m), colour (× the texture), the material (0 ground: the sand texture, 1 asphalt)
  const CL = [
    [0.8, [0.66, 0.6, 0.5], 0],
    [0.6, [0.7, 0.67, 0.56], 0],
    [2.5, [0.7, 0.64, 0.54], 0],
    [2.0, [0.98, 0.98, 1.0], 1],
    [3.0, [0.82, 0.8, 0.74], 0],
    [1.2, [0.86, 0.82, 0.74], 0]
  ];
  // drawn here: the faint paths and the steps only; the paths, forest tracks, asphalt footways and the ski trail's track (and the one faint
  // path with no trail_visibility=bad, from (-387.7, -253.5)) are drawn by js/world-realizem15-bikernieki.js from the same OSM ways (no
  // double drawing); all the ways stay in the data, for the benches to face and the logs to lie across
  const DRAWN = [false, true, false, false, false, true], ELSEWHERE = ['-387.7,-253.5'];
  const LEG = [0.4, 0.42, 0.44], SEAT = [0.6, 0.46, 0.32], BIN = [0.36, 0.4, 0.36], LOG = [0.5, 0.38, 0.27], BAR = [0.55, 0.57, 0.6];
  // the steps: 1.2 m wide, one every 0.35 m where OSM has no step_count (assumed), treads ~0.1 m over the ground; the handrail 0.9 m high on one
  // side (OSM: handrail=yes, no side); the pole 8 m long, the block 0.8 m (assumed: OSM has no sizes)
  const STEP = { w: 1.2, run: 0.35, rise: 0.1, rail: 0.9 }, POLE = 8, BLOCK = 0.8;
  const CONC = [0.6, 0.59, 0.56], CONCT = [0.74, 0.73, 0.7], WOOD = [0.36, 0.28, 0.2], EARTH = [0.62, 0.54, 0.42];
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patch = (x, z) => {
    const u = x / 7, v = z / 7, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  };
  const tone = (c, x, z) => { const f = 0.92 + 0.12 * patch(x + 300, z - 200); return [c[0] * f, c[1] * f, c[2] * f]; };
  // the nearest way's direction at a point (for a bench to face, a log to lie across): [distance, angle along, nearest x, nearest z]
  const nearestWay = (x, z) => {
    let best = 1e9, ang = 0, rx = x, rz = z;
    for (const W of WAYS) for (let q = 1; q + 3 < W.length; q += 2) {
      const ax = W[q], az = W[q + 1], dx = W[q + 2] - ax, dz = W[q + 3] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
      const d = Math.hypot(ax + dx * t - x, az + dz * t - z); if (d < best) { best = d; ang = Math.atan2(dz, dx); rx = ax + dx * t; rz = az + dz * t; }
    }
    return [best, ang, rx, rz];
  };

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.poti = mine; return st; };
  LK.potiData = { WAYS, STEPS, BENCH, BINS, LOGS, BARS, POLES, BLOCKS };

  function lay(o) {
    const { root, scen, exclPush, CR, tex } = o, { RB, nrGround, nrNear, box } = A, { cyl, ouRod } = A;
    const st = { steps: 0, treads: 0, rails: 0, poles: 0, blocks: 0, at: [], ways: 0, wayM: 0, benches: 0, bins: 0, logs: 0, bars: 0, meshes: 0 };
    const past = (x, z, m) => { const n = nrNear(x, z); return n.i < 0 || n.dd >= m; };
    const near = (x, z, m) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < m; };
    // a mesh per 480 m square and material (opaque and see-through): few draw calls, three.js still leaves the far squares out of the frame
    const TILE = 480, tiles = [new Map(), new Map(), new Map(), new Map()];   // ground, asphalt; ground fading, asphalt fading
    const rbAt = (m, f, x, z) => { const T = tiles[m + 2 * f], key = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let t = T.get(key); if (!t) T.set(key, t = new RB(true, !!f)); return t; };
    const FADE = 20, U = 2.5;

    // the ways: rows of two across, every 2 m along, on the ground; cut where they run inside the barriers; within FADE m of a cut or of the
    // data's edge (REACH m from the circuit) they fade out, so no path stops with a hard edge in the forest floor
    for (const W of WAYS) {
      if (!DRAWN[W[0]] || ELSEWHERE.includes(W[1] + ',' + W[2])) continue;
      const [w, col, m] = CL[W[0]], h = w / 2, pts = [], s = [];
      for (let q = 1; q + 3 < W.length; q += 2) {
        const ax = W[q], az = W[q + 1], bx = W[q + 2], bz = W[q + 3], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 2));
        for (let t = q > 1 ? 1 : 0; t <= n; t++) pts.push(ax + (bx - ax) * t / n, az + (bz - az) * t / n);
      }
      const n = pts.length / 2, ok = [], cut = new Float64Array(n);
      for (let k = 0; k < n; k++) { s.push(k ? s[k - 1] + Math.hypot(pts[2 * k] - pts[2 * k - 2], pts[2 * k + 1] - pts[2 * k - 1]) : 0); ok.push(past(pts[2 * k], pts[2 * k + 1], h + 1.5)); }
      const free = (x, z) => { const n = nrNear(x, z); return n.i >= 0 && n.dd > 55; };   // an end at the data's edge, not at another way
      let c0 = free(W[1], W[2]) ? 0 : -1e9;
      for (let k = 0; k < n; k++) { if (!ok[k]) c0 = s[k]; cut[k] = s[k] - c0; }
      c0 = free(W[W.length - 2], W[W.length - 1]) ? s[n - 1] : 1e9;
      for (let k = n - 1; k >= 0; k--) { if (!ok[k]) c0 = s[k]; cut[k] = Math.min(cut[k], c0 - s[k]); }
      let prev = null;
      for (let k = 0; k < n; k++) {
        if (!ok[k]) { prev = null; continue; }
        const x = pts[2 * k], z = pts[2 * k + 1], k0 = Math.max(0, k - 1), k1 = Math.min(n - 1, k + 1);
        const dx = pts[2 * k1] - pts[2 * k0], dz = pts[2 * k1 + 1] - pts[2 * k0 + 1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
        const row = [-h, h].map(f => [x + nx * f, nrGround(x + nx * f, z + nz * f) + 0.07, z + nz * f]);
        const t = Math.min(1, cut[k] / FADE), a = t * t * (3 - 2 * t), c = tone(col, x, z), c4 = [c[0], c[1], c[2], a];
        const cur = { row, cols: [c4, c4], uvs: [[-h / U, s[k] / U], [h / U, s[k] / U]], a, s: s[k], rb: null, i: -1 };
        if (prev) {
          const rb = rbAt(m, prev.a < 1 || a < 1 ? 1 : 0, x, z), pi = prev.rb === rb ? prev.i : rb.row(prev.row, prev.cols, prev.uvs);
          cur.rb = rb; cur.i = rb.row(row, cur.cols, cur.uvs); rb.link(pi, cur.i, 0, 1); st.wayM += cur.s - prev.s;
        } else st.ways++;
        prev = W[0] === 5 && LK.onWay && LK.onWay(x, z) ? null : cur; exclPush(x, z, h + 0.8);   // (the steps' ground: not over the road they lead to)
        if (k % 3 === 0 && near(x, z, 45)) CR.avoid(x, z, h + 0.3);
      }
    }

    // the furniture (none inside the barriers)
    // (the bench and the bin by the bus stop, ~47 m from the circuit: js/world-bikernieki-obcestje.js draws them with its stop)
    const STOP = [138.3, 468.9], atStop = (x, z) => Math.hypot(x - STOP[0], z - STOP[1]) < 4;
    const each = (P, f) => { for (let i = 0; i + 1 < P.length; i += 2) if (past(P[i], P[i + 1], 2.5) && !atStop(P[i], P[i + 1])) f(P[i], P[i + 1]); };
    each(BENCH, (x, z) => {   // a wooden seat and back on two legs, its back to the nearest path's far side: facing the path
      const [, ang, rx, rz] = nearestWay(x, z), ux = Math.cos(ang), uz = Math.sin(ang), dl = Math.hypot(x - rx, z - rz) || 1, bx = (x - rx) / dl, bz = (z - rz) / dl;
      const g = scen.get(x, z), y = nrGround(x, z);
      for (const f of [-0.7, 0.7]) box(g, x + ux * f, y - 0.1, z + uz * f, 0.06, 0.52, 0.42, ang, LEG, LEG);
      box(g, x, y + 0.42, z, 1.7, 0.05, 0.44, ang, SEAT, SEAT);
      box(g, x + bx * 0.22, y + 0.5, z + bz * 0.22, 1.7, 0.4, 0.04, ang, SEAT, SEAT);
      exclPush(x, z, 1.4); CR.avoid(x, z, 1.2); st.benches++;
    });
    if (cyl) each(BINS, (x, z) => { cyl(scen.get(x, z), x, nrGround(x, z) - 0.05, z, 0.22, 0.8, 8, BIN, BIN); exclPush(x, z, 0.8); CR.avoid(x, z, 0.6); st.bins++; });
    each(LOGS, (x, z) => {   // a log laid across the path, ~3 m (barrier=log: no length in OSM, assumed), on the ground
      const [, ang] = nearestWay(x, z), y = nrGround(x, z);
      box(scen.get(x, z), x, y + 0.04, z, 3, 0.26, 0.26, ang + Math.PI / 2, LOG, LOG);
      exclPush(x, z, 1.8); CR.avoid(x, z, 1.6); st.logs++;
    });
    if (cyl) each(BARS, (x, z) => {   // the horizontal bar: two grey posts 1.6 m apart, the bar at 2.2 m (assumed: OSM has no height)
      const [, ang] = nearestWay(x, z), ux = Math.cos(ang), uz = Math.sin(ang), g = scen.get(x, z), y = nrGround(x, z) - 0.1;
      for (const f of [-0.8, 0.8]) cyl(g, x + ux * f, y, z + uz * f, 0.04, 2.35, 6, BAR, BAR);
      box(g, x, y + 2.3, z, 1.6, 0.035, 0.035, ang, BAR, BAR);
      exclPush(x, z, 1.6); CR.avoid(x, z, 1.4); st.bars++;
    });

    // the steps, the fallen pole, the block (no exclPush and no CR.avoid for them: they would move the forest's trees; the steps' ground has its own)
    // the terrain has no height step there, so each tread follows the ground under it: as high as the ground at its higher end, its front edge down to
    // the lower one. Whole flights only: none that reaches in front of the barrier (the ones into the tunnel and the wooden ones at 3,228 m left)
    for (const W of STEPS) {
      const P = W.slice(3), seg = []; let L = 0;
      for (let q = 0; q + 3 < P.length; q += 2) { const l = Math.hypot(P[q + 2] - P[q], P[q + 3] - P[q + 1]); seg.push([L, l, P[q], P[q + 1], (P[q + 2] - P[q]) / l, (P[q + 3] - P[q + 1]) / l]); L += l; }
      const at = (s) => { let c = seg[0]; for (const e of seg) if (s >= e[0]) c = e; const t = Math.min(s - c[0], c[1]); return [c[2] + c[4] * t, c[3] + c[5] * t, c[4], c[5]]; };
      const n = W[0] || Math.max(2, Math.round(L / STEP.run)), d = L / n; let ok = true;
      for (let k = 0; k <= n; k++) { const p = at(k * d); if (!past(p[0], p[1], STEP.w / 2 + 1.5)) ok = false; }
      if (!ok) continue;
      const side = W[2] ? CONC : WOOD, top = W[2] ? CONCT : EARTH;
      for (let k = 0; k < n; k++) {
        const [x, z, ux, uz] = at((k + 0.5) * d); let lo = 1e9, hi = -1e9;
        if (LK.onWay && LK.onWay(x, z)) continue;   // (OSM starts them on the middle line of the road they lead to: none on it)
        for (const a of [-d / 2, d / 2]) for (const b of [-STEP.w / 2, STEP.w / 2]) { const y = nrGround(x + ux * a - uz * b, z + uz * a + ux * b); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        const y1 = hi + STEP.rise + (k % 2 ? 0.03 : 0), g = scen.get(x, z), rot = Math.atan2(uz, ux);
        box(g, x, lo - 0.05, z, d - 0.05, y1 - lo + 0.05, STEP.w, rot, side, top);
        st.treads++; for (const b of [-STEP.w / 2, STEP.w / 2]) st.at.push(x - uz * b, z + ux * b);
      }
      if (W[1] && ouRod) {   // the handrail: posts about 2 m apart, a rail along their tops
        const m = Math.max(1, Math.round(L / 2)); let last = null;
        for (let k = 0; k <= m; k++) {
          const [x, z, ux, uz] = at(Math.min(L - 0.05, k * L / m + (k ? 0 : 0.05))), rx = x - uz * (STEP.w / 2 + 0.06), rz = z + ux * (STEP.w / 2 + 0.06), y = nrGround(rx, rz), tp = [rx, y + STEP.rise + STEP.rail, rz], g = scen.get(rx, rz);
          if (LK.onWay && LK.onWay(rx, rz)) { last = null; continue; }
          ouRod(g, [rx, y - 0.1, rz], tp, 0.025, BAR, 4); if (last) ouRod(g, last, tp, 0.025, BAR, 4); last = tp;
        }
        st.rails++;
      }
      st.steps++;
    }
    if (ouRod) each(POLES, (x, z) => {   // lying across the path, on the ground at both ends and over the path
      const a = nearestWay(x, z)[1] + Math.PI / 2, r = 0.13, ux = Math.cos(a) * POLE / 2, uz = Math.sin(a) * POLE / 2, y0 = nrGround(x - ux, z - uz), y1 = nrGround(x + ux, z + uz);
      const up = Math.max(0, nrGround(x, z) - (y0 + y1) / 2) + r * 0.8;
      ouRod(scen.get(x, z), [x - ux, y0 + up, z - uz], [x + ux, y1 + up, z + uz], r, CONCT, 7); st.poles++; st.at.push(x - ux, z - uz, x, z, x + ux, z + uz);
    });
    each(BLOCKS, (x, z) => { box(scen.get(x, z), x, nrGround(x, z) - 0.1, z, BLOCK, BLOCK + 0.1, BLOCK, nearestWay(x, z)[1], CONC, CONCT); st.blocks++; st.at.push(x, z); });

    const mats = [tex.sand, tex.asphalt].map(map => {
      const opt = { map, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 };   // (under the roads' -3/-6 where they meet)
      return [new THREE.MeshLambertMaterial(opt), new THREE.MeshLambertMaterial(Object.assign({ transparent: true, depthWrite: false }, opt))];
    });
    tiles.forEach((T, i) => { for (const rb of T.values()) {
      if (rb.empty) continue;
      const msh = new THREE.Mesh(rb.geometry(), mats[i % 2][i >> 1]); msh.receiveShadow = true; msh.matrixAutoUpdate = false; msh.updateMatrix(); msh.name = 'poti'; root.add(msh); st.meshes++;
    } });
    st.wayM = Math.round(st.wayM);
    return st;
  }
})();
