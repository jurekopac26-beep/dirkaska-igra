/* =====================================================================================================================================
   WORLD — Sosnová, Češka: the buildings of the paddock and by the circuit in their real shape (paket S), on js/world-sosnova.js.
   Two hooks: LK.bld(g, x, z), asked by js/world-sosnova.js for each of its buildings (sk.bld: OSM outlines as boxes), draws the real one
     instead of the box and returns true; LK.extra (wrapped, as in js/world-sosnova-obcestje.js) adds the two halls behind the paddock that
     sk.bld leaves out (64-66 m from the road: their roofs stand above the paddock's).
   Outlines: OpenStreetMap (© OpenStreetMap contributors, ODbL; the main API, 2026-12-21; ways 331334867, 331334942, 331334977, 199956511,
     199956595, 331334800, 331334875, 331334921, 331335004, 684397854, 331334805, 331334985), so the L-shaped, the angled and the three-cornered
     one are no longer boxes. Metres, origin = the junction where the route starts, x east, z south (tools/sosnova/sosnova.json).
   Heights: measured, not guessed: the Czech surface model DMP 1G less the terrain model DMR 5G (© ČÚZK, CC BY 4.0; laser scanning from the air,
     2009-2013; ±0.4 m on buildings). A hall's roof is its median height across the building, every metre, so the ridges, the valley of the
     double-span halls and the low aisle of the hall by the last bends are the measured ones; the rest were level: flat roofs (as OSM has them).
   Colours: the white roofs of the three long halls by the finish straight, the tyre walls' and the coloured fences' places and colours as on the
     state orthophoto (ČÚZK, CC BY 4.0; seen 2026-12-23).
   Assumed (no open source): the other colours, the fences' heights, the windows (a row a storey, ~3.6 m each), the garages' doors, the halls' gates,
     the parapets of the flat roofs (30 cm high, 25 cm wide), the wear and dirt on the roofs, the darker plaster and the bare soil at the walls' foot.
   Only what is seen: nothing here collides, all in the builder's chunks (no new material, no new draw call). No lettering, no names.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.sosnova;
  if (!LK || typeof LK.extra !== 'function') return;
  const { nrGround, nrNear } = A;

  const GREY = [0.8, 0.8, 0.78], CREAM = [0.9, 0.86, 0.76], RENDER = [0.78, 0.78, 0.75], WHITE = [0.93, 0.93, 0.9], SHEET = [0.72, 0.75, 0.76];
  const DARK = [0.34, 0.35, 0.37], FLAT = [0.42, 0.42, 0.43], ROOF = [1.12, 1.12, 1.1], RUST = [0.5, 0.31, 0.25], GLASS = [0.26, 0.34, 0.42], DOOR = [0.48, 0.5, 0.52], BLUE = [0.2, 0.36, 0.6];
  /* at: the centre in sk.bld (matched to the nearest one, moved along with it); w, r: the walls, the roof; then either
     f: a flat roof's height over the outline p (x, z, ...), st: its storeys, d: garage doors to the circuit; or
     s: halls, each [ax, az, bx, bz, W, side, roof]: from the base edge a-b across W to its right (side 1) or left (-1), roof = [v, height, ...]
     from that edge; o: the ends with a gate (1 at a, 2 at b, 3 both) */
  const B = [
    { at: [-92, 72.2], w: GREY, r: DARK, s: [
      [-103.6, 83.8, -101.5, 67.5, 20.1, 1, [0, 8.8, 3, 9.6, 6.5, 10.3, 8, 10.3, 20.1, 6.4], 1],
      [-101.5, 67.5, -100.3, 57.9, 7.5, 1, [0, 8.9, 3, 9.7, 6.5, 10.4, 7.5, 10.4], 2]] },
    { at: [-41.9, 85.4], w: CREAM, r: DARK, s: [[-55.6, 92.6, -52.3, 73.9, 24.4, 1, [0, 5.8, 6.5, 6.9, 13.5, 6.2, 20, 7, 24.4, 6.2], 2]] },
    { at: [-43.6, 107.6], own: true, w: CREAM, r: DARK, s: [[-58.5, 123.7, -54.35, 93.1, 25.1, 1, [0, 5.9, 6.5, 7, 12.5, 6.2, 18.5, 7, 25.1, 5.9], 1]] },
    { at: [-130.6, 101.1], own: true, w: SHEET, r: RUST, s: [[-154.4, 111.5, -105, 106.1, 15.5, -1, [0, 4.9, 7.7, 6.1, 15.5, 4.8], 3]] },
    { at: [157.8, -85.7], w: SHEET, r: DARK, s: [[134.9, -98.2, 166.2, -61.2, 18.7, -1, [0, 2.8, 4.2, 3.7, 7.6, 5.7, 12.5, 6.4, 18.7, 5.5], 3]] },
    { at: [27.9, 21.1], w: WHITE, r: FLAT, f: 9.3, st: 3, p: [23.9, 19.3, 30.5, 20, 26.6, 25.3] },
    { at: [182.3, -59.3], w: CREAM, r: FLAT, f: 7.1, st: 2, p: [175.4, -58.2, 184.7, -65.9, 189.2, -60.3, 179.9, -52.7] },
    { at: [120.3, 32.1], w: RENDER, r: ROOF, f: 8.1, st: 2, d: true, p: [105.6, 27.4, 135.6, 31.2, 134.9, 36.7, 104.9, 32.9] },
    { at: [89.4, 27.9], w: RENDER, r: ROOF, f: 8.3, st: 2, d: true, p: [74.9, 23.3, 104.7, 27.1, 104, 32.7, 74.1, 28.8] },
    { at: [38.2, 24.9], w: WHITE, r: FLAT, f: 3.3, st: 1, p: [34.4, 18.4, 43.6, 19.6, 42, 31.4, 32.7, 30.1] },
    { at: [147.5, 33.6], w: RENDER, r: ROOF, f: 7.9, st: 2, p: [136.8, 31.4, 147.4, 32.8, 156.9, 27.4, 159, 31, 146.3, 38.3, 136.1, 36.8] },
    { at: [62.8, 31], w: GREY, r: FLAT, f: 3.2, st: 1, p: [53.5, 20.7, 68.4, 22.6, 66.9, 34.6, 72.9, 35.3, 72.1, 41.3, 51.3, 38.8] },
  ];

  // a wall from a to b, n its outward normal; windows (a row a storey) or the garages' doors on it, 6 cm before it
  function wall(g, a, b, n, y0, ya, yb, col, foot) {   // (foot: how much darker the plaster is down there)
    const m = [(a[0] + b[0]) / 2 - n[0], (y0 + ya) / 2, (a[1] + b[1]) / 2 - n[1]];
    g.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], col, m, undefined, foot && [0, 0, 1, 1].map(k => (k ? col : col.map(v => v * foot))));
  }
  function panel(g, a, b, n, u0, u1, y0, y1, col) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, P = (u) => [a[0] + ux * u + n[0] * 0.06, a[1] + uz * u + n[1] * 0.06];
    wall(g, P(u0), P(u1), n, y0, y1, y1, col);
  }
  const lenOf = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

  // a roof's worn surface: lighter and darker by patches, dirt by its edge `e` m away (assumed; its colour itself as in the list above)
  const FOOT = 0.8, worn = (c, x, z, e) => { const n = A.NR.n3, f = (0.88 + 0.2 * n(x * 0.28 + 15, z * 0.28) + 0.1 * n(x * 1.2, z * 1.2 + 90)) * (0.84 + 0.16 * Math.min(1, e / 1.3)); return [c[0] * f, c[1] * f, c[2] * f * 0.985]; };
  function flat(g, b, dx, dz, gy) {
    const n = b.p.length / 2, P = Array.from({ length: n }, (_, k) => [b.p[2 * k] + dx, b.p[2 * k + 1] + dz]), y = gy(P), y1 = y.m + b.f, lip = [0.6, 0.6, 0.6];
    let ar = 0, cx = 0, cz = 0; for (let k = 0; k < n; k++) { const q = P[(k + 1) % n]; ar += P[k][0] * q[1] - q[0] * P[k][1]; cx += P[k][0] / n; cz += P[k][1] / n; }
    const sg = ar > 0 ? 1 : -1, yt = y1 + 0.3; let door = -1;
    // the parapet (assumed: 30 cm high, 25 cm wide): Q its inner line
    const nor = (k) => { const a = P[(k + n) % n], c = P[(k + 1) % n], L = lenOf(a, c); return [(c[1] - a[1]) / L * sg, -(c[0] - a[0]) / L * sg]; };
    const Q = P.map((p, k) => { const u = nor(k - 1), v = nor(k), f = 0.25 / Math.max(0.3, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] - (u[0] + v[0]) * f, p[1] - (u[1] + v[1]) * f]; }), PL = P.flat();
    if (b.d) { const q = nrNear(cx, cz); let best = 1e9;   // (the doors: on the long wall nearest to the road)
      if (q.i >= 0) for (let k = 0; k < n; k++) { const c = P[(k + 1) % n], e = Math.hypot((P[k][0] + c[0]) / 2 - A.T.px[q.i], (P[k][1] + c[1]) / 2 - A.T.pz[q.i]); if (lenOf(P[k], c) > 15 && e < best) { best = e; door = k; } } }
    for (let k = 0; k < n; k++) {
      const a = P[k], c = P[(k + 1) % n], L = lenOf(a, c), nn = [(c[1] - a[1]) / L * sg, -(c[0] - a[0]) / L * sg], H = b.f / b.st;
      wall(g, a, c, nn, y.lo, y1, y1, b.w, FOOT); panel(g, a, c, nn, 0, L, y1 - 0.12, yt, lip);
      { const q = Q[k], r = Q[(k + 1) % n]; g.quadO([a[0], yt, a[1]], [c[0], yt, c[1]], [r[0], yt, r[1]], [q[0], yt, q[1]], lip, [(a[0] + r[0]) / 2, yt - 5, (a[1] + r[1]) / 2]); wall(g, q, r, [-nn[0], -nn[1]], y1, yt, yt, [0.5, 0.5, 0.5]); }
      const m = Math.max(1, Math.round(L / 3.6)), w = L / m;
      for (let s = 0; s < b.st; s++) for (let j = 0; j < m; j++) {
        if (k === door && s === 0) panel(g, a, c, nn, j * w + 0.4, (j + 1) * w - 0.4, y.m, y.m + 2.7, j % 4 === 1 ? BLUE : DOOR);
        else if (w > 1.8) panel(g, a, c, nn, j * w + w * 0.27, j * w + w * 0.73, y.m + s * H + H * 0.36, y.m + s * H + H * 0.36 + 1.15, GLASS);
      }
    }
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(P.map(q => new THREE.Vector2(q[0], q[1])), []))
      split(P[i], P[j], P[k]);
    function split(a, c, e) {   // (into pieces up to 2.4 m, for the patches)
      const l = [lenOf(a, c), lenOf(c, e), lenOf(e, a)], m = Math.max(...l), h = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (m > 2.4) { const [p, q, r] = m === l[0] ? [a, c, e] : m === l[1] ? [c, e, a] : [e, a, c], s = h(p, q); split(p, s, r); split(s, q, r); return; }
      const [ca, cc, ce] = [a, c, e].map(p => worn(b.r, p[0], p[1], toEdge(PL, p[0], p[1]))); g.triO([a[0], y1, a[1]], [c[0], y1, c[1]], [e[0], y1, e[1]], ca, [a[0], y1 - 5, a[1]], cc, ce);
    }
    if (A.soObris) A.soObris(P);
  }

  function hall(g, b, S, dx, dz, gy) {
    const [ax, az, bx, bz, W, side, R, gate] = S, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, vx = -uz * side, vz = ux * side;
    const at = (u, v) => [ax + dx + ux * u + vx * v, az + dz + uz * u + vz * v], y = gy([at(0, 0), at(L, 0), at(L, W), at(0, W)]), n = R.length / 2;
    const eave = (v, h, out) => { const a = at(0, v), c = at(L, v), m = Math.max(1, Math.round(L / 6)), w = L / m; wall(g, a, c, out, y.lo, y.m + h, y.m + h, b.w, FOOT);
      if (h > 4) for (let j = 0; j < m; j++) panel(g, a, c, out, j * w + 0.8, (j + 1) * w - 0.8, y.m + h - 1.7, y.m + h - 0.8, GLASS); };   // (a strip of windows under the eaves)
    eave(0, R[1], [-vx, -vz]); eave(W, R[2 * n - 1], [vx, vz]);
    for (let k = 0; k + 1 < n; k++) {
      const v0 = R[2 * k], h0 = y.m + R[2 * k + 1], v1 = R[2 * k + 2], h1 = y.m + R[2 * k + 3], o = 0.3;
      const p = at(-o, k ? v0 : -o), q = at(L + o, k ? v0 : -o), r = at(L + o, k + 2 < n ? v1 : W + o), t = at(-o, k + 2 < n ? v1 : W + o);
      for (let m = Math.max(1, Math.round(L / 3.5)), j = 0; j < m; j++) {   // (in lengths of ~3.5 m, for the patches)
        const X = (e, f, u) => [e[0] + (f[0] - e[0]) * u, e[1] + (f[1] - e[1]) * u], C = [X(p, q, j / m), X(p, q, (j + 1) / m), X(t, r, (j + 1) / m), X(t, r, j / m)], c = C.map(w => worn(b.r, w[0], w[1], 9));
        g.quadO([C[0][0], h0 + 0.05, C[0][1]], [C[1][0], h0 + 0.05, C[1][1]], [C[2][0], h1 + 0.05, C[2][1]], [C[3][0], h1 + 0.05, C[3][1]], c[0], [(p[0] + r[0]) / 2, (h0 + h1) / 2 - 5, (p[1] + r[1]) / 2], undefined, c);
      }
      wall(g, at(0, v0), at(0, v1), [-ux, -uz], y.lo, h0, h1, b.w, FOOT); wall(g, at(L, v0), at(L, v1), [ux, uz], y.lo, h0, h1, b.w, FOOT);
    }
    for (const [bit, u, s] of [[1, 0, -1], [2, L, 1]]) if (gate & bit) { const m = W / 2; panel(g, at(u, 0), at(u, W), [ux * s, uz * s], m - 2, m + 2, y.m, y.m + 3.2, DOOR); }   // (a sheet gate, 4 × 3.2 m)
    if (A.soObris) A.soObris([at(0, 0), at(L, 0), at(L, W), at(0, W)]);
  }

  function draw(g, b, dx, dz) {
    const gy = (P) => { let lo = 1e9, m = 0; for (const q of P) { const h = nrGround(q[0], q[1]); lo = Math.min(lo, h); m += h / P.length; } return { lo: lo - 0.4, m }; };
    if (b.s) for (const S of b.s) hall(g, b, S, dx, dz, gy); else flat(g, b, dx, dz, gy);
  }

  LK.bld = function (g, x, z) {
    let best = null, d = 8; for (const b of B) { if (b.own) continue; const e = Math.hypot(b.at[0] - x, b.at[1] - z); if (e < d) { d = e; best = b; } }
    if (best) draw(g, best, x - best.at[0], z - best.at[1]);
    return !!best;
  };

  LK.tvSkip = (LK.tvSkip || []).concat(13);   // (no TV tower at the last hairpin: its place, 7 m beyond the barrier, is inside the garages)

  // the car parks' camp cells (laid before this scenery) keep off the buildings too, as off the roads: none whose 16 m square (11 m to its corners)
  // would reach a wall
  const segD = (x, z, ax, az, bx, bz) => { const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - ax - ex * t, z - az - ez * t); };
  const toEdge = (P, x, z) => { let d = 1e9; for (let k = 0, n = P.length; k < n; k += 2) d = Math.min(d, segD(x, z, P[k], P[k + 1], P[(k + 2) % n], P[(k + 3) % n])); return d; };
  const PLANS = []; for (const b of B) { if (b.p) PLANS.push(b.p); else for (const [ax, az, bx, bz, W, side] of b.s) { const L = Math.hypot(bx - ax, bz - az), vx = -(bz - az) / L * side * W, vz = (bx - ax) / L * side * W; PLANS.push([ax, az, bx, bz, bx + vx, bz + vz, ax + vx, az + vz]); } }
  const toWall = (P, x, z) => { let d = 1e9, inside = false; for (let k = 0, n = P.length; k < n; k += 2) { const ax = P[k], az = P[k + 1], bx = P[(k + 2) % n], bz = P[(k + 3) % n]; d = Math.min(d, segD(x, z, ax, az, bx, bz)); if ((az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax)) inside = !inside; } return inside ? 0 : d; };
  const lotOk = LK.lotOk;
  LK.lotOk = (x, z) => (!lotOk || lotOk(x, z)) && PLANS.every(P => toWall(P, x, z) >= 11.5);

  // the barriers' looks, m after the start line (their places are Core's, nothing moves): the tyre walls (the circuit's own list for the shared
  // builder: the outsides of the slow corners as before; whole at 1,060-1,210 and 1,500-1,600 m and behind the yellow blocks, as on the orthophoto)
  LK.tyres = [[496, 596, -1], [94, 178, -1], [612, 757, -1, 0.62], [1060, 1210, -1], [1236, 1274, -1], [1500, 1600, -1],
    [60, 84, 1], [98, 124, 1], [182, 186, 1], [200, 212, 1], [278, 438, 1], [1052, 1108, 1], [1252, 1374, 1]];
  LK.fence = { sides: [], col: [1, 1, 1], top: 4.2 };   // (the debris fence is this track's own, soOgraje below: a fine mesh)
  const YEL = [1.0, 0.8, 0.12], PALE = [0.98, 0.9, 0.42], CYAN = [0.2, 0.55, 0.78];
  // on the left: a row of yellow blocks before the tyres (612-757 m), then plastic barriers, pale yellow and blue in turn (762-812 m)
  const VRSTE = [{ a: 612, b: 757, len: 1.3, cols: [YEL], blok: true }, { a: 762, b: 812, len: 2, cols: [PALE, CYAN] }];
  const fences = () => VRSTE.reduce((n, R) => n + Math.round((R.b - R.a) / R.len), 0);

  const base = LK.extra;
  LK.extra = function (o) {
    const st = base(o) || {}; st.halls = 0; st.blocks = fences();
    for (const b of B) if (b.own) {
      const [x, z] = b.at; draw(o.scen.get(x, z), b, 0, 0); st.halls++;
      for (const [ax, az, bx, bz, W, side] of b.s) { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;   // (circles along the hall: the trees and the crowds keep clear)
        for (let u = W / 2; u < L; u += W / 2) { const px = ax + ux * u - uz * side * W / 2, pz = az + uz * u + ux * side * W / 2; o.exclPush(px, pz, W * 0.72 + 1); o.CR.avoid(px, pz, W * 0.72 + 3); } }
    }
    return st;
  };

  /* ---- the barriers from near by (second round, look only: the crash lines are Core's, nothing stands nearer to the road than before): the
     shared builder's plain strips are taken out and drawn again on the same lines and of the same kinds: two W-beams on posts with bolted joints
     every 4 m, precast concrete elements with joints and streaks, tyres in stacks, the rows of blocks moulded, a fine chain-link mesh on tubes.
     One picture sheet (soOgrTex: 8 m along), one mesh a 48 m stretch: [near | both | far] in its index, the range picked by the camera's
     distance. Kinds of mesh, heights and paint are an assumption (docs/proge/sosnova.md). ---- */
  const THREE = window.THREE, { clamp, lerp, rng } = A, AH = 1024, SKL = 0.63;   // (SKL: a tyre stack's step)
  const PAS = { kup: [6, 96], kupv: [110, 80], guma: [198, 56], krog: [262, 112], kov: [382, 24], jek: [414, 64], bet: [486, 128], vrh: [622, 36], blok: [666, 88], pla: [762, 100], pas: [870, 56], bela: [934, 40] };
  const vP = (b, t) => 1 - (PAS[b][0] + 1 + (PAS[b][1] - 2) * (1 - t)) / AH;
  const VZ = [0, 0, 1, 1, 2, 0, 0, 0, 0, 0, 2, 1, 0];   // (13 stacks along the sheet: 0 bare rubber, 1 painted white, 2 red)
  const hs = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function soOgrTex() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = AH; const c = cv.getContext('2d'), r = rng(4711);
    const F = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const band = (b, col, fn) => { const [y, h] = PAS[b]; F(col, 0, y - 4, 1024, h + 8); c.save(); c.beginPath(); c.rect(0, y - 4, 1024, h + 8); c.clip(); c.translate(0, y); fn(h); c.restore(); };
    const pege = (n, h, R, cols, al, y0, y1) => { for (let k = 0; k < n; k++) { const x = r() * 1024, y = lerp(y0 || 0, y1 == null ? h : y1, r()), q = R * (0.3 + r()); c.globalAlpha = al * (0.4 + r()); c.fillStyle = cols[k % cols.length]; for (const e of [-1024, 0, 1024]) { c.beginPath(); c.ellipse(x + e, y, q * (1 + r()), q, 0, 0, 7); c.fill(); } } c.globalAlpha = 1; };
    const zrno = (n, h, d) => { for (let k = 0; k < n; k++) { const v = r() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${d * r()})`; c.fillRect(r() * 1024 | 0, r() * h | 0, 1 + r() * 2, 1 + r() * 1.4); } };
    const curek = (x, y, w, l, col, al) => { const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x, y, w, l); };
    const sled = (n, y0, y1, l0, l1, al) => { for (let k = 0; k < n; k++) { const x = r() * 1024, y = lerp(y0, y1, r()), l = lerp(l0, l1, r()); c.strokeStyle = `rgba(28,26,25,${al * (0.4 + r() * 0.8)})`; c.lineWidth = 1 + r() * 3.5; for (const e of [-1024, 0]) { c.beginPath(); c.moveTo(x + e, y); c.quadraticCurveTo(x + e + l / 2, y + (r() - 0.5) * 6, x + e + l, y + (r() - 0.5) * 9); c.stroke(); } } };
    const dno = (h, q, al, col) => { const g = c.createLinearGradient(0, h - q, 0, h); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${al})`); c.fillStyle = g; c.fillRect(0, h - q, 1024, q + 6); };
    // the tyre stacks from afar: their front (kup) and their tops (kupv)
    const W = 1024 / 13, BA = ['#3b3a39', '#d9d4ca', '#a5281f'];
    band('kup', '#171615', (h) => { for (let k = 0; k < 13; k++) for (let q = 0; q < 5; q++) { const y = h - (q + 1) * h / 5, b = VZ[k], g = c.createLinearGradient(k * W, 0, (k + 1) * W, 0), col = b && (q > 1 || k % 2) ? BA[b] : BA[0]; g.addColorStop(0, '#121110'); g.addColorStop(0.28, col); g.addColorStop(0.62, col); g.addColorStop(1, '#121110'); c.fillStyle = g; c.fillRect(k * W + 1, y + 3, W - 2, h / 5 - 5); } pege(90, h, 9, ['#8d7f68', '#5d5549'], 0.16); dno(h, 30, 0.5, '106,92,70'); });
    band('kupv', '#1b1a19', (h) => { for (let q = 0; q < 2; q++) for (let k = 0; k < 14; k++) { const x = (k + (q ? 0 : 0.5)) * W, y = q ? h * 0.24 : h * 0.72, b = q ? 0 : VZ[k % 13]; c.fillStyle = b ? BA[b] : r() < 0.5 ? '#4a4845' : '#403f3d'; c.beginPath(); c.ellipse(x, y, W * 0.49, h * 0.27, 0, 0, 7); c.fill(); c.fillStyle = r() < 0.4 ? '#4b4032' : '#0f0e0d'; c.beginPath(); c.ellipse(x, y, W * 0.26, h * 0.14, 0, 0, 7); c.fill(); } pege(60, h, 8, ['#8d7f68'], 0.14); });
    // a tyre's tread (guma: rubber; pas: painted), its groove's shadow above and below
    const profil = (h, al) => { for (let x = 0; x < 1024; x += 5) { const o = (x / 5 % 2) * 3; c.fillStyle = `rgba(10,10,10,${al})`; c.fillRect(x, h * 0.16 + o, 2, h * 0.3); c.fillRect(x + 2, h * 0.54 - o, 2, h * 0.3); } c.fillStyle = `rgba(10,10,10,${al})`; c.fillRect(0, h * 0.48, 1024, 2); };
    const senca = (h, al) => { for (const [y0, y1] of [[-4, h * 0.2], [h + 4, h * 0.82]]) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(6,6,6,${al})`); g.addColorStop(1, 'rgba(6,6,6,0)'); c.fillStyle = g; c.fillRect(0, Math.min(y0, y1), 1024, Math.abs(y1 - y0)); } };
    band('guma', '#4a4846', (h) => { profil(h, 0.55); pege(160, h, 9, ['#9a8b72', '#7c705d', '#2b2a29'], 0.2); zrno(1400, h, 0.16); senca(h, 0.85); });
    band('pas', '#e4dfd5', (h) => { profil(h, 0.2); pege(120, h, 7, ['#3a3836', '#a79d8a'], 0.3); for (let k = 0; k < 46; k++) { c.fillStyle = `rgba(48,46,44,${0.35 + r() * 0.5})`; c.fillRect(r() * 1024, r() * h, 3 + r() * 16, 2 + r() * 6); } senca(h, 0.8); });
    // a stack's top tyre from above: 8 of them, the last two painted
    band('krog', '#2c2b2a', (h) => { for (let k = 0; k < 9; k++) { const x = k * h + h / 2, y = h / 2, R = h / 2, b = k >= 6, ring = (q, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, q * R, 0, 7); c.fill(); };
        ring(1, b ? '#c9c4ba' : '#383735'); ring(0.9, b ? '#dedace' : ['#55524e', '#4c4a47', '#5e584f'][k % 3]); ring(0.74, b ? '#c4beb1' : '#474542'); ring(0.62, b ? '#a8a196' : '#5a5650'); ring(0.55, '#121110');
        if (k % 3 === 0) { ring(0.52, '#4e4231'); for (let q = 0; q < 26; q++) { const a = r() * 7, d = r() * 0.46 * R; c.fillStyle = ['#7a6a44', '#5c6b34', '#8a7a55'][q % 3]; c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + r() * 4, 1.5); } }
        c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; for (const q of [0.83, 0.68]) { c.beginPath(); c.arc(x, y, q * R, 0, 7); c.stroke(); } } pege(70, h, 8, ['#9a8b72'], 0.22); zrno(1500, h, 0.14); });
    band('kov', '#9da1a3', (h) => { zrno(900, h, 0.2); pege(24, h, 6, ['#8a6b4a', '#6d7072'], 0.25); });
    // a W-beam sheet: 4 m long, overlapped and bolted, a post's bolt in the middle
    band('jek', '#b9bdbf', (h) => { zrno(5200, h, 0.13); for (let k = 0; k < 60; k++) { const v = r() < 0.6 ? 255 : 60; c.fillStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.09})`; c.fillRect(r() * 1024 - 100, r() * h, 120 + r() * 500, 1 + r() * 2); } pege(46, h, 9, ['#7d7a72', '#8d8f8f'], 0.2); sled(20, 6, h - 6, 20, 190, 0.32);
      const vijak = (x, y, q) => { curek(x - 2, y, 4, 22, '128,74,34', 0.55); c.fillStyle = '#5c5a57'; c.beginPath(); c.arc(x, y, q + 1.2, 0, 7); c.fill(); c.fillStyle = '#d3d5d6'; c.beginPath(); c.arc(x - 0.5, y - 0.6, q * 0.62, 0, 7); c.fill(); };
      for (const x0 of [40, 552]) { F('rgba(35,35,36,0.75)', x0 - 20, 0, 2, h); F('rgba(255,255,255,0.3)', x0 - 18, 0, 1.5, h); F('rgba(60,60,60,0.12)', x0 - 60, 0, 40, h); for (const x of [-34, -8]) for (const y of [0.16, 0.3, 0.7, 0.84]) vijak(x0 + x, y * h, 2.1); vijak(x0 + 256, h / 2, 2.8); vijak(x0 + 128, h / 2, 2.6); vijak(x0 + 384, h / 2, 2.6); }
      dno(h, 22, 0.42, '104,88,66'); });
    // a precast concrete element, 4 m long: form marks, streaks from the top, tyre marks, soil and algae at the foot, two lifting eyes
    band('bet', '#aeaba3', (h) => { pege(360, h, 16, ['#8f8c84', '#c9c6bd', '#9c9a92'], 0.1); zrno(6000, h, 0.12); for (let y = 24; y < h; y += 26) F('rgba(60,58,54,0.09)', 0, y, 1024, 1); for (let k = 0; k < 150; k++) curek(r() * 1024, 0, 1 + r() * 6, h * (0.2 + r() * 0.75), r() < 0.7 ? '58,54,48' : '224,222,214', 0.08 + r() * 0.24); sled(16, h * 0.4, h * 0.74, 40, 330, 0.34);
      for (const x0 of [0, 512]) { for (const x of [110, 402]) { curek(x0 + x - 3, h * 0.27, 7, 46, '120,72,38', 0.36); c.fillStyle = '#3d3a37'; c.beginPath(); c.arc(x0 + x, h * 0.26, 4, 0, 7); c.fill(); } for (const e of [0, 1024]) { F('rgba(206,203,194,0.55)', x0 + e - 7, 0, 14, h); F('#262422', x0 + e - 2.5, 0, 5, h); curek(x0 + e - 9, 0, 18, h * 0.7, '44,40,36', 0.28); } }
      for (let k = 0; k < 9; k++) { let x = r() * 1024, y = 0; c.strokeStyle = 'rgba(48,44,40,0.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 7; q++) { x += (r() - 0.5) * 16; y += h * 0.13; c.lineTo(x, y); } c.stroke(); }
      for (let k = 0; k < 26; k++) { c.fillStyle = 'rgba(88,84,77,0.6)'; c.beginPath(); c.ellipse(r() * 1024, r() * 3, 3 + r() * 9, 2 + r() * 4, 0, 0, 7); c.fill(); }
      pege(80, h, 9, ['#66704a', '#76693f'], 0.3, h * 0.78, h); dno(h, 40, 0.72, '98,84,62'); });
    band('vrh', '#bdbab0', (h) => { pege(200, h, 8, ['#97948a', '#d2cfc4', '#7f7d6c'], 0.2); pege(120, h, 3, ['#c2b36a', '#5f6150', '#6b6a62'], 0.45); zrno(2400, h, 0.16); for (const x of [0, 512, 1024]) F('#2b2926', x - 2.5, -4, 5, h + 8); });
    // the yellow blocks (6 of them, 1.24 m) and the plastic barriers (4, 1.94 m): light, their colour comes from the vertices
    const obrus = (h, al) => { pege(110, h, 8, ['#a89c86', '#ffffff', '#8b8272'], al); zrno(2600, h, 0.1); sled(26, h * 0.2, h * 0.8, 16, 120, 0.5); dno(h, h * 0.34, 0.62, '104,86,58'); };
    band('blok', '#e9e7e2', (h) => { obrus(h, 0.17); for (let k = 0; k < 7; k++) { const x = k * 166; F('rgba(30,26,20,0.5)', x - 2, -4, 5, h + 8); F('rgba(255,255,255,0.35)', x + 4, 0, 3, h); F('rgba(25,20,12,0.42)', x + 5, h * 0.47, 154, 3); F('rgba(255,255,255,0.4)', x + 5, h * 0.47 + 3, 154, 2); for (const q of [34, 104]) { F('rgba(20,16,10,0.75)', x + q, h * 0.8, 26, 11); F('rgba(20,16,10,0.3)', x + q - 1, h * 0.12, 28, 12); F('rgba(255,255,255,0.35)', x + q - 1, h * 0.12 + 12, 28, 2); } for (let q = 0; q < 9; q++) { c.fillStyle = `rgba(92,88,80,${0.4 + r() * 0.4})`; c.beginPath(); c.ellipse(x + 6 + r() * 150, r() < 0.6 ? r() * 5 : r() * h, 2 + r() * 6, 1 + r() * 3, r() * 3, 0, 7); c.fill(); } } });
    band('pla', '#eeedea', (h) => { obrus(h, 0.13); for (let k = 0; k < 5; k++) { const x = k * 256; F('rgba(24,22,18,0.6)', x - 3, -4, 6, h + 8); F('rgba(255,255,255,0.4)', x + 4, 0, 3, h); for (let q = 0; q < 4; q++) { const a = x + 20 + q * 58; F('rgba(20,20,20,0.16)', a, h * 0.16, 42, h * 0.44); F('rgba(0,0,0,0.3)', a, h * 0.16, 42, 3); F('rgba(0,0,0,0.22)', a, h * 0.16, 3, h * 0.44); F('rgba(255,255,255,0.5)', a, h * 0.6 - 2, 42, 2); } for (const q of [56, 160]) F('rgba(16,14,10,0.78)', x + q, h * 0.84, 36, 13); } });
    band('bela', '#e6e4df', (h) => { zrno(1200, h, 0.12); pege(60, h, 6, ['#a89c86', '#c7c1b4'], 0.3); });
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  // chain link, 5 cm diamonds of 3 mm wire: a 10 cm tile with an even colour, so that its mipmaps fade into a thin veil (blended, not cut)
  function soMrezaTex() {
    const n = 128, D = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / 64, v = y / 64, a = Math.abs(((u + v) % 1) - 0.5), b = Math.abs(((u - v + 4) % 1) - 0.5), up = a > b, d = Math.min(0.5 - a, 0.5 - b) * 64 * 0.707, k = (y * n + x) * 4, L = up ? 190 : 150; D[k] = L; D[k + 1] = L + 3; D[k + 2] = L + 5; D[k + 3] = clamp(1.9 - d, 0, 1) * 255; }
    const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
  }

  class Og {   // (indexed, small attributes; q: a quad turned to its first corner's normal)
    constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.L = [[], [], []]; }
    v(p, n, c, u, v) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0] * 127, n[1] * 127, n[2] * 127); this.C.push(c[0] * 180, c[1] * 180, c[2] * 180); this.U.push(u, v); return this.P.length / 3 - 1; }
    t(l, a, b, c) { const P = this.P, N = this.N, x = (i, k) => P[i * 3 + k], ux = x(b, 0) - x(a, 0), uy = x(b, 1) - x(a, 1), uz = x(b, 2) - x(a, 2), vx = x(c, 0) - x(a, 0), vy = x(c, 1) - x(a, 1), vz = x(c, 2) - x(a, 2);
      const s = (uy * vz - uz * vy) * N[a * 3] + (uz * vx - ux * vz) * N[a * 3 + 1] + (ux * vy - uy * vx) * N[a * 3 + 2]; if (s < 0) this.L[l].push(a, c, b); else this.L[l].push(a, b, c); }
    q(l, a, b, c, d) { this.t(l, a, b, c); this.t(l, a, c, d); }
    mesh(mat, R) {
      if (!this.P.length) return null;
      const g = new THREE.BufferGeometry(), [J, B, F] = this.L, n = this.P.length / 3, I = J.concat(B, F);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.N), 3, true));
      g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(this.C, (v) => clamp(v, 0, 255)), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.U), 2));
      g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat), C = g.boundingSphere, set = (near) => g.setDrawRange(near ? 0 : J.length, near ? J.length + B.length : B.length + F.length);
      set(false); m.onBeforeRender = (_r, _s, cam) => { const e = cam.matrixWorld.elements; set(Math.hypot(e[12] - C.center.x, e[14] - C.center.z) < C.radius + R); };
      m.onAfterRender = () => set(false);   // (the shadow pass before the next frame draws the simple shapes)
      m.name = 'so-ograja'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
    }
  }

  A.soOgraje = ({ root, out, vergeAt }) => {
    const T = A.T, N = T.N, ds = T.ds, kind = out.barKind, mod = (i) => ((i % N) + N) % N, tier = A.LOD ? A.LOD.tier : 2;
    const Tof = [new Float32Array(N), new Float32Array(N)]; for (const [a, b, sd, off] of LK.tyres) for (let d = a; d <= b; d += ds / 2) Tof[sd > 0 ? 1 : 0][T.idx(T.startS + d)] = off || 0;
    // the shared builder's strips on the barrier line go out: rails and walls (no picture, both sides drawn), tyre walls (their back edge), the rails' posts
    const tocke = (f) => { const Q = []; for (const side of [-1, 1]) for (let i = 0; i < N; i++) for (const e of f(i, side)) { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + e); Q.push(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o); } return Q; };
    const OGR = tocke(() => [0.12, 0.42, 0.45]), GUM = tocke((i, side) => (kind(i, side) === 2 || kind(mod(i - 1), side) === 2 ? [0.9 + Tof[side > 0 ? 1 : 0][i], 0.9, 1.52] : []));
    const naCrti = (m, Q) => { const P = m.geometry.attributes.position; let n = 0, q = 0; for (let k = 0, e = Math.max(1, Math.floor(P.count / 14)); k < P.count; k += e, n++) { const x = P.getX(k), y = P.getZ(k); for (let j = 0; j < Q.length; j += 2) if (Math.abs(Q[j] - x) < 0.02 && Math.abs(Q[j + 1] - y) < 0.02) { q++; break; } } return q / n; };
    let ven = 0;
    for (const m of root.children.slice()) { if (!m.isMesh || !m.geometry.attributes.color || !m.geometry.attributes.position) continue; const M = m.material, bb = m.isInstancedMesh && (m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox));
      const steb = bb && !M.map && Math.abs(bb.max.x - bb.min.x - 0.13) < 0.02 && Math.abs(bb.max.z - bb.min.z - 0.13) < 0.02 && Math.abs(bb.max.y - bb.min.y - 1) < 0.05 && m.geometry.attributes.position.count <= 36;
      if (steb || (!m.isInstancedMesh && m.castShadow && (M.map ? naCrti(m, GUM) > 0.15 : M.side === THREE.DoubleSide && naCrti(m, OGR) > 0.8))) { root.remove(m); m.geometry.dispose(); ven++; } }

    const dv = (i, side) => { if (T.robDno == null) return 0; const v = vergeAt(i, side, (side > 0 ? T.br[i] : T.bl[i]) + 0.12) + 0.126; return v > 0.03 ? v : 0; };
    const DV = [new Float32Array(N), new Float32Array(N)]; for (let i = 0; i < N; i++) { DV[0][i] = dv(i, -1); DV[1][i] = dv(i, 1); }
    // a station on a barrier line: depth (away from the road) and height give a point; n: away from the road
    const st = (f, side) => { const a = Math.floor(f), t = f - a, i = mod(a), j = mod(a + 1), b = side > 0 ? T.br : T.bl, D = DV[side > 0 ? 1 : 0], L = (A1, A2) => A1 + (A2 - A1) * t, nx = L(T.nx[i], T.nx[j]) * side, nz = L(T.nz[i], T.nz[j]) * side, B = L(b[i], b[j]), x = L(T.px[i], T.px[j]) + nx * B, z = L(T.pz[i], T.pz[j]) + nz * B, y = L(T.hy[i] + D[i], T.hy[j] + D[j]); return { x, y, z, nx, nz, tx: -nz * side, tz: nx * side, p: (d, h) => [x + nx * d, y + h, z + nz * d], n: (d, h) => [nx * d, h, nz * d] }; };
    // a profile [depth, height, v] drawn between two stations; smooth: one normal a point, else a face's own
    const pas = (g, l, S0, S1, pr, u0, u1, band, c0, c1, smooth, w0, w1) => {
      const n = pr.length, F = []; for (let k = 0; k + 1 < n; k++) { const a = pr[k + 1][0] - pr[k][0], b = pr[k + 1][1] - pr[k][1], q = Math.hypot(a, b) || 1; F.push([-b / q, a / q]); }
      const nn = (k, f) => { if (!smooth) return F[f]; const a = F[Math.max(0, k - 1)], b = F[Math.min(n - 2, k)], x = a[0] + b[0], y = a[1] + b[1], q = Math.hypot(x, y) || 1; return [x / q, y / q]; };
      const vt = (S, k, f, u, c, w) => { const m = nn(k, f), e = pr[k][3] || c; return g.v(S.p(pr[k][0] + (w ? w[0] : 0), pr[k][1] + (w ? w[1] : 0)), S.n(m[0], m[1]), e, u, vP(pr[k][4] || band, pr[k][2])); };
      let a0 = -1, b0 = -1; for (let k = 0; k + 1 < n; k++) { const a = smooth && a0 >= 0 ? a0 : vt(S0, k, k, u0, c0, w0), b = smooth && b0 >= 0 ? b0 : vt(S1, k, k, u1, c1, w1), a1 = vt(S0, k + 1, k, u0, c0, w0), b1 = vt(S1, k + 1, k, u1, c1, w1); g.q(l, a, b, b1, a1); a0 = a1; b0 = b1; } };
    // a box between two depths and heights, half a length h along (posts, spacers, lids): the faces named in w (r road, z back, s sides, t top)
    const skat = (g, l, S, d0, d1, y0, y1, h, band, c, w) => { const P = (e, d, y) => { const p = S.p(d, y); p[0] += S.tx * e * h; p[2] += S.tz * e * h; return p; }, f = (n, a, b, q, e) => { const k = [a, b, q, e].map((p, i) => g.v(p, n, c, i === 1 || i === 2 ? 0.03 : 0, vP(band, i > 1 ? 0.9 : 0.1))); g.q(l, ...k); };
      if (w.includes('r')) f(S.n(-1, 0), P(-1, d0, y0), P(1, d0, y0), P(1, d0, y1), P(-1, d0, y1)); if (w.includes('z')) f(S.n(1, 0), P(-1, d1, y0), P(1, d1, y0), P(1, d1, y1), P(-1, d1, y1));
      if (w.includes('s')) for (const e of [-1, 1]) f([S.tx * e, 0, S.tz * e], P(e, d0, y0), P(e, d1, y0), P(e, d1, y1), P(e, d0, y1)); if (w.includes('t')) f([0, 1, 0], P(-1, d0, y1), P(1, d0, y1), P(1, d1, y1), P(-1, d1, y1)); };

    const wb = (y) => [[0.19, 0, 0.02], [0.13, 0.03, 0.12], [0.12, 0.06, 0.2], [0.13, 0.1, 0.32], [0.2, 0.135, 0.45], [0.2, 0.175, 0.55], [0.13, 0.21, 0.68], [0.12, 0.25, 0.8], [0.13, 0.28, 0.88], [0.19, 0.31, 0.98]].map(([d, h, t]) => [d, h + y, t]);
    const W1 = wb(0.32), W2 = wb(0.64), fr = (y) => [[0.13, y, 0.02], [0.13, y + 0.31, 0.98]], F1 = fr(0.32), F2 = fr(0.64), G1 = 1 / 8;
    const BET = [[0.12, -0.4, 0], [0.12, 0.04, 0.02], [0.12, 1.05, 0.96], [0.155, 1.1, 1]], BVR = [[0.155, 1.1, 0.98], [0.42, 1.1, 0.02]], BZA = [[0.42, 1.1, 1], [0.45, 1.05, 0.96], [0.45, -0.3, 0]], BD = [[0.12, -0.4, 0], [0.12, 1.1, 1]], BDZ = [[0.45, 1.1, 1], [0.45, -0.3, 0]];
    const bruto = (c, k) => [c[0] * k, c[1] * k, c[2] * k], SIV = [1, 1, 1];
    // a stack of five tyres (their road half) with its top one from above; the row behind shows its top tyre alone
    const KOT = tier ? 6 : 4, sklad = (g, S, dd, k, b, zad) => {
      const R = 0.305 + hs(k, 1) * 0.02, n = 5; let y = zad ? 0.76 : -0.02; const nag = (hs(k, 2) - 0.5) * 0.05;
      for (let q = zad ? 4 : 0; q < n; q++) { const h = 0.185 + hs(k * 5 + q, 3) * 0.012, off = (hs(k * 5 + q, 4) - 0.5) * 0.035 + nag * q / 4, od = Math.max(0, (hs(k * 5 + q, 5) - 0.4) * 0.03), u0 = hs(k * 5 + q, 6), bar = b && (q > 1 || k % 2), pr = 1.02 - q * 0.02 + (hs(k * 5 + q, 7) - 0.5) * 0.24, c = bar ? (b === 2 ? [0.72 * pr, 0.15 * pr, 0.12 * pr] : [0.95 * pr, 0.93 * pr, 0.9 * pr]) : bruto([1.05, 1.0, 0.92], pr), bn = bar ? 'pas' : 'guma', V = [];
        for (let a = 0; a <= KOT; a++) { const f = (a / KOT - 0.5) * 3.5, ca = -Math.cos(f), sa = Math.sin(f), e = (r, yy, ny, t) => { const p = S.p(dd + od + ca * r, yy); p[0] += S.tx * (sa * r + off); p[2] += S.tz * (sa * r + off); return g.v(p, [S.nx * ca * (1 - ny * ny) + S.tx * sa, ny, S.nz * ca * (1 - ny * ny) + S.tz * sa], c, u0 + f * R / 8, vP(bn, t)); }; V.push([e(R - 0.03, y, -0.5, 0.02), e(R, y + h * 0.5, 0.1, 0.5), e(R - 0.03, y + h, 0.6, 0.98)]); }
        for (let a = 0; a < KOT; a++) for (let e = 0; e < 2; e++) g.q(0, V[a][e], V[a + 1][e], V[a + 1][e + 1], V[a][e + 1]);
        y += h;
        if (q === n - 1) { const d = bar ? 6 + (k & 1) : Math.floor(hs(k, 8) * 6), H = PAS.krog[1], ce = g.v((() => { const p = S.p(dd + od, y - 0.015); p[0] += S.tx * off; p[2] += S.tz * off; return p; })(), [0, 1, 0], c, (d + 0.5) * H / 1024, vP('krog', 0.5)), K = []; for (let a = 0; a <= 9; a++) { const f = a / 9 * 6.2832, p = S.p(dd + od - Math.cos(f) * (R - 0.02), y); p[0] += S.tx * (Math.sin(f) * (R - 0.02) + off); p[2] += S.tz * (Math.sin(f) * (R - 0.02) + off); K.push(g.v(p, [0, 1, 0], c, (d + 0.5 + Math.sin(f) * 0.48) * H / 1024, vP('krog', 0.5 + Math.cos(f) * 0.48))); } for (let a = 0; a < 9; a++) g.t(0, ce, K[a], K[a + 1]); }
      } };

    const tM = soOgrTex(), tF = soMrezaTex(); out.ownTex.push(tM, tF);
    const mat = new THREE.MeshLambertMaterial({ map: tM, vertexColors: true, side: THREE.DoubleSide }); mat.color.setScalar(255 / 180);
    const fence = new A.GB(true), CH = Math.max(8, Math.round(48 / ds)), R = tier === 2 ? 34 : tier ? 26 : 14; let stak = 0;
    for (let c0 = 0; c0 < N; c0 += CH) {
      const g = new Og(), c1 = Math.min(c0 + CH, N);
      for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0;
        for (let i = c0; i < c1; i++) { const k = kind(i, side), kj = kind(mod(i + 1), side); if (k < 0 || k > 2) continue;
          const S0 = st(i, side), S1 = st(i + 1, side), pl = Math.floor(i / 2) + si * 977, u0 = (i % 2) / 4 + hs(pl, 21) * 0, u1 = u0 + 0.25, uu = (pl % 2) * 0.5, to = 0.9 + hs(pl, 22) * 0.16;
          if (k === 0) {   // the rail: a dent pushes it back, never towards the road
            const de = (q) => (hs(mod(q) + si * 5000, 23) < 0.09 ? [0.03 + hs(mod(q), 24) * 0.07, -0.02] : [0, 0]), w0 = de(i), w1 = de(i + 1), cz = [to * 0.99, to, to * 1.01], cs = [to * 0.93, to * 0.9, to * 0.85];
            pas(g, 0, S0, S1, W1, uu + u0, uu + u1, 'jek', cs, cs, true, w0, w1); pas(g, 0, S0, S1, W2, uu + u0, uu + u1, 'jek', cz, cz, true, w0, w1);
            pas(g, 2, S0, S1, F1, uu + u0, uu + u1, 'jek', bruto(cs, 0.9), bruto(cs, 0.9), true); pas(g, 2, S0, S1, F2, uu + u0, uu + u1, 'jek', bruto(cz, 0.93), bruto(cz, 0.93), true);
            const pc = bruto([0.92, 0.92, 0.9], 0.8 + hs(i, 25) * 0.25); skat(g, 0, S0, 0.2 + w0[0], 0.31 + w0[0], 0.38, 0.9, 0.045, 'kov', pc, 'st'); skat(g, 0, S0, 0.31 + w0[0], 0.41 + w0[0], -0.3, 0.99, 0.055, 'kov', bruto(pc, 0.86), 'rzst'); skat(g, 2, S0, 0.3, 0.4, -0.3, 0.97, 0.055, 'kov', bruto(pc, 0.8), 'rt');
          } else if (k === 1) {   // the wall: elements of 4 m, each a little higher, lower, lighter
            const w = [hs(pl, 31) * 0.022, (hs(pl, 32) - 0.5) * 0.03], c = [to, to * 0.995, to * 0.98], ct = bruto(c, 1.02);
            pas(g, 0, S0, S1, BET, uu + u0, uu + u1, 'bet', c, c, false, w, w); pas(g, 1, S0, S1, BVR, uu + u0, uu + u1, 'vrh', ct, ct, false, w, w); pas(g, 0, S0, S1, BZA, uu + u0, uu + u1, 'bet', c, c, false, w, w); pas(g, 2, S0, S1, BD, uu + u0, uu + u1, 'bet', c, c); pas(g, 2, S0, S1, BDZ, uu + u0, uu + u1, 'bet', c, c);
          } else { const o = Tof[si][i] || 0;   // the tyres from afar: the stacks' picture
            const L = i * ds / SKL / 13, e = ds / SKL / 13, kc = [0.95, 0.95, 0.93]; pas(g, 2, S0, S1, [[0.13 + o, -0.1, 0], [0.13 + o, 0.93, 1]], L, L + e, 'kup', kc, kc); pas(g, 2, S0, S1, [[0.13 + o, 0.93, 0.02], [1.05 + o, 0.93, 0.98]], L, L + e, 'kupv', kc, kc); pas(g, 1, S0, S1, [[1.05 + o, 0.93, 1], [1.05 + o, -0.1, 0]], L, L + e, 'kup', bruto(kc, 0.8), bruto(kc, 0.8)); }
          // the debris fence behind the walls and the tyres: tubes every 4 m, a tube along the top, two tension wires
          if (k > 0 && kj > 0) { const e = (k === 2 ? 1.25 : 0.55) + (k === 2 ? Tof[si][i] : 0), ej = (kj === 2 ? 1.25 : 0.55) + (kj === 2 ? Tof[si][mod(i + 1)] : 0), a = S0.p(e, 0.96), b = S1.p(ej, 0.96), cc = S1.p(ej, 4.2), d = S0.p(e, 4.2), x0 = i * ds * 10, x1 = (i + 1) * ds * 10;
            fence.quadO(a, b, cc, d, SIV, S0.p(-4, 2), [[x0, 0], [x1, 0], [x1, 32.4], [x0, 32.4]]);
            if (i % 2 === 0) { skat(g, 0, S0, e - 0.03, e + 0.03, -0.1, 4.26, 0.03, 'kov', [0.95, 0.96, 0.96], 'rzst'); skat(g, 2, S0, e - 0.03, e + 0.03, 0.8, 4.24, 0.035, 'kov', [0.9, 0.91, 0.92], 'rs'); }
            for (const [y, r, l] of [[4.18, 0.022, 1], [3.1, 0.006, 0], [2.05, 0.006, 0]]) { const w0 = [e, 0], w1 = [ej, 0], pr = [[-r, y - r, 0.2], [-r, y + r, 0.8], [r, y + r, 0.2]]; pas(g, l, S0, S1, pr, 0, 0.25, 'kov', SIV, SIV, false, w0, w1); } }
        }
        // the stacks, one every 63 cm along the whole track's line, so that they stand on where a stretch ends
        for (let k = Math.ceil(c0 * ds / SKL), n = Math.ceil(c1 * ds / SKL); k < n; k++) { const f = k * SKL / ds + 0.12, i = Math.floor(f); if (i >= c1 || kind(mod(i), side) !== 2) continue; const S = st(f, side), o = (Tof[si][mod(i)] || 0) + 0.42, kk = k + si * 9000; sklad(g, S, o, kk, VZ[k % 13], false); if (tier) sklad(g, st(f + 0.158, side), o + 0.5, kk + 20000, 0, true); stak++; }
      }
      // the yellow blocks and the plastic barriers on the left
      for (const Q of VRSTE) { const m = Math.round((Q.b - Q.a) / Q.len), s = (Q.b - Q.a) / m;
        for (let k = 0; k < m; k++) { const fa = (T.startS + Q.a + k * s + 0.03) / ds, fb = (T.startS + Q.a + (k + 1) * s - 0.03) / ds, im = mod(Math.floor((fa + fb) / 2)); if (im < c0 || im >= c1) continue;
          const v = 0.9 + hs(k, 41) * 0.14, c = bruto(Q.cols[k % Q.cols.length], v), w = [hs(k, 42) * 0.03, (hs(k, 43) - 0.5) * 0.015], w2 = [hs(k, 44) * 0.03, w[1]], S0 = st(fa, -1), S1 = st(fb, -1), dk = bruto(c, 0.78);
          const u0 = Q.blok ? (k * 5 % 6) * 166 / 1024 + 0.004 : (k % 4) / 4 + 0.004, u1 = u0 + (Q.blok ? 158 : 248) / 1024, b = Q.blok ? 'blok' : 'pla';
          const PR = Q.blok ? [[0.02, -0.12, 0], [0.02, 0.36, 0.5], [0.05, 0.39, 0.52], [0.05, 0.43, 0.55], [0.025, 0.46, 0.58], [0.04, 0.73, 0.94], [0.1, 0.8, 1]] : [[0, -0.12, 0], [0, 0.17, 0.2], [0.08, 0.32, 0.34], [0.11, 0.95, 0.96], [0.14, 1, 1]], TP = Q.blok ? [[0.1, 0.8, 0.1], [0.6, 0.8, 0.9]] : [[0.14, 1, 0.1], [0.22, 1, 0.9]], BK = Q.blok ? [[0.6, 0.8, 1], [0.67, 0.72, 0.9], [0.68, -0.12, 0]] : [[0.22, 1, 1], [0.25, 0.95, 0.96], [0.28, 0.32, 0.34], [0.36, 0.17, 0.2], [0.36, -0.12, 0]];
          pas(g, 1, S0, S1, PR, u0, u1, b, c, c, false, w, w2); pas(g, 1, S0, S1, TP, u0, u1, 'bela', c, c, false, w, w2); pas(g, 1, S0, S1, BK, u0, u1, b, dk, dk, false, w, w2);
          for (const [S, e, ww] of [[S0, -1, w], [S1, 1, w2]]) { const P = PR.concat(BK), ce = g.v(S.p(0.3 + ww[0], 0.3 + ww[1]), [S.tx * e, 0, S.tz * e], dk, u0 + 0.01, vP('bela', 0.5)), K = P.map(q => g.v(S.p(q[0] + ww[0], q[1] + ww[1]), [S.tx * e, 0, S.tz * e], dk, u0 + 0.02, vP('bela', 0.5))); for (let q = 0; q + 1 < K.length; q++) g.t(0, ce, K[q], K[q + 1]); }
          for (const q of Q.blok ? [0.26, 0.74] : [0.5]) skat(g, 0, st(lerp(fa, fb, q), -1), (Q.blok ? 0.29 : 0.145) + w[0], (Q.blok ? 0.41 : 0.215) + w[0], (Q.blok ? 0.78 : 0.98) + w[1], (Q.blok ? 0.83 : 1.03) + w[1], Q.blok ? 0.06 : 0.05, 'bela', bruto(c, 0.62), 'rzst');
        } }
      const m = g.mesh(mat, R); if (m) root.add(m);
    }
    const mF = new THREE.MeshLambertMaterial({ map: tF, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    root.traverse((q) => {   // the fences out of the map (js/world-realizem13.js, a 2.5 m lattice): the same chain link, 5 cm meshes
      if (!q.isMesh || q.name !== 'osmFences' || q.userData.so) return; const a = q.geometry.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 25, a.getY(i) * 25);
      a.needsUpdate = true; q.material = mF; q.renderOrder = 1; q.userData.so = true;
    });
    if (!fence.empty) { const m = new THREE.Mesh(fence.geometry(), mF); m.name = 'so-mreza'; m.renderOrder = 1; m.matrixAutoUpdate = false; root.add(m); }
    out.soOgr = { ven, stak };
  };
})();
