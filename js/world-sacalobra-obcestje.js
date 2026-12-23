/* WORLD — Sa Calobra: the roadside (docs/proge/sacalobra.md, »Obcestje po OSM«), on top of the shared world of the passes
   (js/world-prelaz.js, PL_LOOK.sacalobra; its hooks pre and extra wrapped): what OpenStreetMap maps within ~60 m of the road and the game did
   not draw. The signs where the mapped limits change (30 on the bridge and in the loop of the knot, the advised 50 on either side of it),
   the footpath by the car park to the viewpoint, the camí de sa Barra from the hairpin at ~3480 m, and the cairns of the mountain path from the
   loop (trail_visibility=horrible: no trodden line, only its cairns; how far apart they stand is a guess). Places and tags from OpenStreetMap
   (ODbL 1.0, read through its API 21. 12. 2026). OpenStreetMap maps no sign as a node here: each stands where the way's tag changes (at the
   bridge up to 34 m before it: beyond, the ground outside the wall drops 7 m). Graphics only, into the scenery's chunks (vertex colours: no texture, no new draw calls); the driving, the physics and def.hills untouched. The game's
   road is wider than the real one: what falls inside its walls is left out or moved out past them (Približki). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.sacalobra) return;
  const API = World.api, LK = API.PL_LOOK.sacalobra;
  const { box, caGround, vrNear } = API;
  let T, placed = null, WAYS = null; API.sync.push(() => { ({ T } = API); placed = WAYS = null; });

  // [metres after the start, side (1 right, -1 left, of the way down), its faces from the top]; a sign faces the traffic on its side of the road
  const SIGNS = [
    [16, 1, ['v30']],          // w25073139 (the bridge) and w453466724 (the loop) maxspeed=30 (the 18 t limit holds on the whole road: no sign here)
    [222, 1, ['a50']],         // w25073138 maxspeed:advisory=50, the loop behind
    [222, -1, ['v30']],        // the way up into the loop
    [34, -1, ['a50']],         // w1306219884 maxspeed:advisory=50, the way up behind the bridge
  ];
  // [OSM way, kind (0 a trodden path, 1 cairns only), x, z, ...]: the game's metres (x east, z south)
  const PATHS = [
    [426997835, 0, -10.7, -43.3, -6.9, -47.5, -4.7, -52.3],
    [641474168, 0, -1145.9, 263.4, -1160.3, 259.1, -1176.1, 257.9, -1191.3, 262.2, -1208.7, 259.4],
    [683649054, 1, -46, -90.6, -65.8, -116.2, -74.3, -148.5],
  ];
  const HALF = 0.45, STEP = 1.5, CAIRN = 11, CLEAR = 0.9, LIFT = 0.07;   // half a path's width, along it, from cairn to cairn, past the wall (m)
  const STEEL = [0.6, 0.61, 0.63], BACK = [0.5, 0.51, 0.53], WHITE = [0.93, 0.93, 0.91], RED = [0.76, 0.09, 0.08], INK = [0.07, 0.07, 0.08],
    BLUE = [0.04, 0.29, 0.58], DIRT = [0.62, 0.54, 0.42], DIRT_E = [0.55, 0.49, 0.38], STONE = [0.7, 0.69, 0.65];

  const barAt = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const past = (x, z, m) => { const n = vrNear(x, z); return n.i < 0 || Math.abs(n.lat) >= barAt(n.i, n.lat >= 0 ? 1 : -1) + m; };
  const inB = (blds, x, z, r) => (blds || []).some((b) => { const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * c + dz * s) < (b.L || 0) / 2 + r && Math.abs(-dx * s + dz * c) < (b.W || 0) / 2 + r; });

  function signs() {
    return SIGNS.map(([s, sd, f]) => { const i = T.idx(T.startS + s), o = sd * (barAt(i, sd) + CLEAR); return { i, sd, f, x: T.px[i] + T.nx[i] * o, z: T.pz[i] + T.nz[i] * o }; });
  }
  // a way's points every `step` metres, only where they are past the walls and out of the houses: [[x, z, ux, uz], ...] in runs
  function runs(w, step, m, blds) {
    const out = []; let cur = null, left = 0;
    for (let k = 2; k + 3 < w.length; k += 2) {
      const ax = w[k], az = w[k + 1], dx = w[k + 2] - ax, dz = w[k + 3] - az, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
      let d = left; for (; d < L; d += step) { const x = ax + ux * d, z = az + uz * d;
        if (past(x, z, m) && !inB(blds, x, z, 0.6)) { if (!cur) out.push(cur = []); cur.push([x, z, ux, uz]); } else cur = null; }
      left = d - L;
    }
    return out;
  }

  const basePre = LK.pre, base = LK.extra;
  LK.pre = function (o) {
    const r = basePre ? basePre.call(this, o) : undefined; if (!T) T = API.T; if (!T) return r;
    placed = signs(); WAYS = PATHS.map((w) => ({ id: w[0], kind: w[1], R: runs(w, w[1] ? CAIRN : STEP, HALF + CLEAR, o.blds) }));
    for (const p of placed) o.exclPush(p.x, p.z, 1);
    for (const w of WAYS) for (const R of w.R) for (const q of R) o.exclPush(q[0], q[1], w.kind ? 0.8 : HALF + 0.4);
    return r;
  };
  LK.extra = function (o) { const r = base ? base.call(this, o) : undefined; if (T && placed && o.out) o.out.sacalobraRoadside = lay(o); return r; };

  // a flat convex shape on a sign: its points (u, v), u to the right of someone facing it; its front toward (fx, fz), off metres out
  function F(g, x, y, z, fx, fz, off, pts, col) {
    const P = (q) => [x + fz * q[0] + fx * off, y + q[1], z - fx * q[0] + fz * off], inn = [x - fx, y, z - fz];
    for (let j = 1; j + 1 < pts.length; j++) g.triO(P(pts[0]), P(pts[j]), P(pts[j + 1]), col, inn);
  }
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const circ = (r, n) => Array.from({ length: n }, (_, j) => [Math.cos(j / n * 2 * Math.PI) * r, Math.sin(j / n * 2 * Math.PI) * r]);
  // the figures as strokes in a box 1 wide and 2 high about the middle; h: half a figure's height
  const Q = 0.3, GL = {
    0: [[-0.5, -1, -0.5 + Q, 1], [0.5 - Q, -1, 0.5, 1], [-0.5, 1 - Q, 0.5, 1], [-0.5, -1, 0.5, -1 + Q]],
    3: [[0.5 - Q, -1, 0.5, 1], [-0.5, 1 - Q, 0.5, 1], [-0.35, -Q / 2, 0.5, Q / 2], [-0.5, -1, 0.5, -1 + Q]],
    5: [[-0.5, 0, -0.5 + Q, 1], [-0.5, 1 - Q, 0.5, 1], [-0.5, -Q / 2, 0.5, Q / 2], [0.5 - Q, -1, 0.5, 0], [-0.5, -1, 0.5, -1 + Q]],
  };
  function figures(g, x, y, z, fx, fz, txt, h, col) {
    const st = h * 1.35; let u = -(txt.length - 1) / 2 * st;
    for (const c of txt) { for (const [a, b, d, e] of GL[c]) F(g, x, y, z, fx, fz, 0.02, rect(u + a * h, b * h, u + d * h, e * h), col); u += st; }
  }
  function face(g, k, x, y, z, fx, fz) {
    if (k === 'a50') {   // the advised speed: a blue square, white figures
      F(g, x, y, z, -fx, -fz, 0, rect(-0.3, -0.3, 0.3, 0.3), BACK); F(g, x, y, z, fx, fz, 0.006, rect(-0.3, -0.3, 0.3, 0.3), WHITE);
      F(g, x, y, z, fx, fz, 0.012, rect(-0.27, -0.27, 0.27, 0.27), BLUE); figures(g, x, y, z, fx, fz, '50', 0.15, WHITE); return; }
    F(g, x, y, z, -fx, -fz, 0, circ(0.3, 14), BACK); F(g, x, y, z, fx, fz, 0.006, circ(0.3, 14), RED); F(g, x, y, z, fx, fz, 0.012, circ(0.235, 14), WHITE);
    figures(g, x, y, z, fx, fz, '30', 0.13, INK);
  }

  function lay({ scen }) {
    const st = { signs: [], pathM: 0, cairns: 0, at: [] };
    for (const p of placed) {
      const { x, z, i, sd, f } = p, g = scen.get(x, z), y = caGround(x, z), fx = -T.tx[i] * sd, fz = -T.tz[i] * sd;
      // (the foot may be well below the road, beyond the wall: the faces stand at their height over the road)
      const top = Math.max(y, T.hy[i]) + 2.35;
      box(g, x - fx * 0.05, y - 0.2, z - fz * 0.05, 0.07, top + 0.32 - y + 0.2, 0.07, Math.atan2(fz, fx), STEEL);
      f.forEach((k, j) => face(g, k, x, top - j * 0.64, z, fx, fz));
      st.signs.push([Math.round(i * T.ds - T.startS), sd, f.join('+')]); st.at.push([x, z]);
    }
    for (const w of WAYS) for (const R of w.R) {
      if (w.kind) { for (const [x, z] of R) {   // a cairn: four flat stones, each smaller and turned
          let y = caGround(x, z) - 0.08; const g = scen.get(x, z);
          for (let j = 0; j < 4; j++) { const a = 0.52 - j * 0.11, c = 0.86 + 0.05 * ((j * 3 + st.cairns) % 4), h = 0.17 - j * 0.015; box(g, x, y, z, a, h, a * 0.8, j * 1.1 + st.cairns, STONE.map((v) => v * c)); y += h; }
          st.cairns++; st.at.push([x, z]); } continue; }
      const E = R.map(([x, z, ux, uz]) => [-1, 0, 1].map((s) => { const px = x - uz * HALF * s, pz = z + ux * HALF * s; return [px, caGround(px, pz) + LIFT, pz]; }));
      for (let j = 0; j + 1 < R.length; j++) { const g = scen.get(R[j][0], R[j][1]);
        for (let s = 0; s < 2; s++) { const a = s ? DIRT : DIRT_E, b = s ? DIRT_E : DIRT; g.quadUp(E[j][s], E[j][s + 1], E[j + 1][s + 1], E[j + 1][s], [a, b, b, a]); }
        st.pathM += STEP; }
      for (const q of R) st.at.push([q[0], q[1]]);
    }
    return st;
  }
})();
