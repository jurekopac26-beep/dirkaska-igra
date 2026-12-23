/* =====================================================================================================================================
   WORLD — Sosnová, Češka: the buildings of the paddock and by the circuit in their real shape (paket S), on js/world-sosnova.js.
   Two hooks: LK.bld(g, x, z), asked by js/world-sosnova.js for each of its buildings (sk.bld: OSM outlines as boxes), draws the real one
     instead of the box and returns true; LK.extra (wrapped, as in js/world-sosnova-obcestje.js) adds the two halls behind the paddock that
     sk.bld leaves out (64-66 m from the road: their roofs stand above the paddock's).
   Outlines: OpenStreetMap (© OpenStreetMap contributors, ODbL; the main API, 2026-12-21; ways 331334867, 331334942, 331334977, 199956511,
     199956595, 331334800, 331334875, 331334921, 331335004, 684397854, 331334805, 331334985), so the L-shaped, the angled and the three-cornered
     one are no longer boxes. Metres, origin = the junction where the route starts, x east, z south (tools/sosnova/sosnova.json).
   Not in their true place: the six buildings along the finish straight (the garages, the offices) stand 5.6 m further from the road than in OSM,
     to make room for the pit lane (user, 23 Dec 2026; tools/sosnova/build.py PAD_SHIFT): sk.bld has them moved, LK.bld draws them there.
   Heights: measured, not guessed: the Czech surface model DMP 1G less the terrain model DMR 5G (© ČÚZK, CC BY 4.0; laser scanning from the air,
     2009-2013; ±0.4 m on buildings). A hall's roof is its median height across the building, every metre, so the ridges, the valley of the
     double-span halls and the low aisle of the hall by the last bends are the measured ones; the rest were level: flat roofs (as OSM has them).
   Colours: the white roofs of the three long halls by the finish straight, the tyre walls' and the coloured fences' places and colours as on the
     state orthophoto (ČÚZK, CC BY 4.0; seen 2026-12-23).
   Assumed (no open source): the other colours, the fences' heights, the windows (a row a storey, ~3.6 m each), the garages' doors, the halls' gates.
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
  function wall(g, a, b, n, y0, ya, yb, col) {
    const m = [(a[0] + b[0]) / 2 - n[0], (y0 + ya) / 2, (a[1] + b[1]) / 2 - n[1]];
    g.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], col, m);
  }
  function panel(g, a, b, n, u0, u1, y0, y1, col) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, P = (u) => [a[0] + ux * u + n[0] * 0.06, a[1] + uz * u + n[1] * 0.06];
    wall(g, P(u0), P(u1), n, y0, y1, y1, col);
  }
  const lenOf = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

  function flat(g, b, dx, dz, gy) {
    const n = b.p.length / 2, P = Array.from({ length: n }, (_, k) => [b.p[2 * k] + dx, b.p[2 * k + 1] + dz]), y = gy(P), y1 = y.m + b.f, lip = [0.6, 0.6, 0.6];
    let ar = 0, cx = 0, cz = 0; for (let k = 0; k < n; k++) { const q = P[(k + 1) % n]; ar += P[k][0] * q[1] - q[0] * P[k][1]; cx += P[k][0] / n; cz += P[k][1] / n; }
    const sg = ar > 0 ? 1 : -1; let door = -1;
    if (b.d) { const q = nrNear(cx, cz); let best = 1e9;   // (the doors: on the long wall nearest to the road)
      if (q.i >= 0) for (let k = 0; k < n; k++) { const c = P[(k + 1) % n], e = Math.hypot((P[k][0] + c[0]) / 2 - A.T.px[q.i], (P[k][1] + c[1]) / 2 - A.T.pz[q.i]); if (lenOf(P[k], c) > 15 && e < best) { best = e; door = k; } } }
    for (let k = 0; k < n; k++) {
      const a = P[k], c = P[(k + 1) % n], L = lenOf(a, c), nn = [(c[1] - a[1]) / L * sg, -(c[0] - a[0]) / L * sg], H = b.f / b.st;
      wall(g, a, c, nn, y.lo, y1, y1, b.w); panel(g, a, c, nn, 0, L, y1 - 0.28, y1 + 0.02, lip);
      const m = Math.max(1, Math.round(L / 3.6)), w = L / m;
      for (let s = 0; s < b.st; s++) for (let j = 0; j < m; j++) {
        if (k === door && s === 0) panel(g, a, c, nn, j * w + 0.4, (j + 1) * w - 0.4, y.m, y.m + 2.7, j % 4 === 1 ? BLUE : DOOR);
        else if (w > 1.8) panel(g, a, c, nn, j * w + w * 0.27, j * w + w * 0.73, y.m + s * H + H * 0.36, y.m + s * H + H * 0.36 + 1.15, GLASS);
      }
    }
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(P.map(q => new THREE.Vector2(q[0], q[1])), []))
      g.triO([P[i][0], y1, P[i][1]], [P[j][0], y1, P[j][1]], [P[k][0], y1, P[k][1]], b.r, [P[i][0], y1 - 5, P[i][1]], b.r, b.r);
  }

  function hall(g, b, S, dx, dz, gy) {
    const [ax, az, bx, bz, W, side, R, gate] = S, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, vx = -uz * side, vz = ux * side;
    const at = (u, v) => [ax + dx + ux * u + vx * v, az + dz + uz * u + vz * v], y = gy([at(0, 0), at(L, 0), at(L, W), at(0, W)]), n = R.length / 2;
    const eave = (v, h, out) => { const a = at(0, v), c = at(L, v), m = Math.max(1, Math.round(L / 6)), w = L / m; wall(g, a, c, out, y.lo, y.m + h, y.m + h, b.w);
      if (h > 4) for (let j = 0; j < m; j++) panel(g, a, c, out, j * w + 0.8, (j + 1) * w - 0.8, y.m + h - 1.7, y.m + h - 0.8, GLASS); };   // (a strip of windows under the eaves)
    eave(0, R[1], [-vx, -vz]); eave(W, R[2 * n - 1], [vx, vz]);
    for (let k = 0; k + 1 < n; k++) {
      const v0 = R[2 * k], h0 = y.m + R[2 * k + 1], v1 = R[2 * k + 2], h1 = y.m + R[2 * k + 3], o = 0.3;
      const p = at(-o, k ? v0 : -o), q = at(L + o, k ? v0 : -o), r = at(L + o, k + 2 < n ? v1 : W + o), t = at(-o, k + 2 < n ? v1 : W + o);
      g.quadO([p[0], h0 + 0.05, p[1]], [q[0], h0 + 0.05, q[1]], [r[0], h1 + 0.05, r[1]], [t[0], h1 + 0.05, t[1]], b.r, [(p[0] + r[0]) / 2, (h0 + h1) / 2 - 5, (p[1] + r[1]) / 2]);
      wall(g, at(0, v0), at(0, v1), [-ux, -uz], y.lo, h0, h1, b.w); wall(g, at(L, v0), at(L, v1), [ux, uz], y.lo, h0, h1, b.w);
    }
    for (const [bit, u, s] of [[1, 0, -1], [2, L, 1]]) if (gate & bit) { const m = W / 2; panel(g, at(u, 0), at(u, W), [ux * s, uz * s], m - 2, m + 2, y.m, y.m + 3.2, DOOR); }   // (a sheet gate, 4 × 3.2 m)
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
  const PLANS = [], plan = (b, P) => { P.b = B.indexOf(b); PLANS.push(P); }; for (const b of B) { if (b.p) plan(b, b.p.slice()); else for (const [ax, az, bx, bz, W, side] of b.s) { const L = Math.hypot(bx - ax, bz - az), vx = -(bz - az) / L * side * W, vz = (bx - ax) / L * side * W; plan(b, [ax, az, bx, bz, bx + vx, bz + vz, ax + vx, az + vz]); } }
  const toWall = (P, x, z) => { let d = 1e9, inside = false; for (let k = 0, n = P.length; k < n; k += 2) { const ax = P[k], az = P[k + 1], bx = P[(k + 2) % n], bz = P[(k + 3) % n]; d = Math.min(d, segD(x, z, ax, az, bx, bz)); if ((az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax)) inside = !inside; } return inside ? 0 : d; };
  const lotOk = LK.lotOk;
  let moved = false;   // (the plans moved along with sk.bld's buildings, as LK.bld draws them: the paddock's 5.6 m back for the pit lane)
  const move = () => { moved = true; const K = (A.T.def.sk && A.T.def.sk.bld) || [];
    B.forEach((b, i) => { if (b.own) return; for (let k = 0; k < K.length; k += 7) { const dx = K[k] - b.at[0], dz = K[k + 1] - b.at[1]; if (Math.hypot(dx, dz) < 8) { for (const P of PLANS) if (P.b === i) for (let q = 0; q < P.length; q += 2) { P[q] += dx; P[q + 1] += dz; } return; } } }); };
  LK.lotOk = (x, z) => { if (!moved) move(); return (!lotOk || lotOk(x, z)) && PLANS.every(P => toWall(P, x, z) >= 11.5); };

  // the barriers' looks, m after the start line (their places are Core's, nothing moves): the tyre walls (the circuit's own list for the shared
  // builder: the outsides of the slow corners as before; whole at 1,060-1,210 and 1,500-1,574 m, there to the way into the pits, and behind the yellow blocks, as on the orthophoto)
  LK.tyres = [[496, 596, -1], [94, 178, -1], [612, 757, -1, 0.62], [1060, 1210, -1], [1236, 1274, -1], [1500, 1574, -1],
    [60, 84, 1], [98, 124, 1], [182, 186, 1], [200, 212, 1], [278, 438, 1], [1052, 1108, 1], [1252, 1374, 1]];
  const YEL = [1.0, 0.8, 0.12], PALE = [0.98, 0.9, 0.42], CYAN = [0.2, 0.55, 0.78];
  function fences(g) {   // on the left: a row of yellow blocks before the tyres (612-757 m), then plastic barriers, pale yellow and blue in turn (762-812 m)
    const T = A.T, P = (d, o, y) => { const f = (T.startS + d) / T.ds, i = Math.floor(f), t = f - i, a = i % T.N, b = (a + 1) % T.N, m = (k) => [T.px[k] - T.nx[k] * (T.bl[k] + o), T.hy[k] + y, T.pz[k] - T.nz[k] * (T.bl[k] + o)], p = m(a), q = m(b); return p.map((v, k) => v + (q[k] - v) * t); };
    let n = 0;
    const row = (d0, d1, len, o0, o1, h, cols) => { const m = Math.round((d1 - d0) / len), s = (d1 - d0) / m;
      for (let k = 0; k < m; k++, n++) {
        const a = d0 + k * s + 0.03, b = d0 + (k + 1) * s - 0.03, c = cols[k % cols.length], dk = c.map(v => v * 0.82), I = P((a + b) / 2, (o0 + o1) / 2, h / 2);
        const F = [P(a, o0, -0.12), P(b, o0, -0.12), P(b, o0 + 0.04, h), P(a, o0 + 0.04, h)], R = [P(b, o1, -0.12), P(a, o1, -0.12), P(a, o1 - 0.04, h), P(b, o1 - 0.04, h)];
        g(F[0]).quadO(F[0], F[1], F[2], F[3], c, I); g(F[0]).quadO(F[3], F[2], R[3], R[2], c, I); g(F[0]).quadO(R[0], R[1], R[2], R[3], dk, I); g(F[0]).quadO(F[1], R[0], R[3], F[2], dk, I); g(F[0]).quadO(R[1], F[0], F[3], R[2], dk, I);
      } };
    row(612, 757, 1.3, 0.02, 0.68, 0.8, [YEL]);
    row(762, 812, 2, 0, 0.11, 1.0, [PALE, CYAN]);
    return n;
  }

  const base = LK.extra;
  LK.extra = function (o) {
    const st = base(o) || {}; st.halls = 0; st.blocks = fences((p) => o.scen.get(p[0], p[2]));
    for (const b of B) if (b.own) {
      const [x, z] = b.at; draw(o.scen.get(x, z), b, 0, 0); st.halls++;
      for (const [ax, az, bx, bz, W, side] of b.s) { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;   // (circles along the hall: the trees and the crowds keep clear)
        for (let u = W / 2; u < L; u += W / 2) { const px = ax + ux * u - uz * side * W / 2, pz = az + uz * u + ux * side * W / 2; o.exclPush(px, pz, W * 0.72 + 1); o.CR.avoid(px, pz, W * 0.72 + 3); } }
    }
    return st;
  };
})();
