/* Envalira, Andora: closer to the place (World.ext.envaliraOkolica, called by evExtra in js/world-envalira.js before it returns).
   The ring's banks as ploughed snow. The shared builder (js/world-rbring.js, LK.allWall) stands a thin upright white wall 1.0 m high on
   the barrier line; an ice circuit's bank is snow the plough threw off the ice: a steep cut face towards the ice, an uneven crest, a soft
   slope behind. A mound is laid over the wall on both sides all round: its face from 0.35 m before the barrier line, its crest 1.1 to
   1.7 m high just behind the wall, its back down to the ground 1.5 to 2.0 m behind the line (less where the ring's other limb or a
   building is close). Its points stand a little out of line, each its own; the normals are worked out over the whole bank, so it is lumpy and not
   a smooth roll. Clods, crumbs and the plough's layers are in the ploughed snow's picture (plugTex in js/world-envalira.js, K.snow: its batch), and
   loose blocks of hard snow lie at its toe and on its crest. The wall under it and where a car stops are untouched: scenery only, nothing
   here collides, the driving is the same. Own random streams: evExtra's is not drawn from.
   Looked at and left out: the ski area's chair lifts east and south of the ring (OpenStreetMap ways 52174963, 52174944, 52174946, read
   21. 12. 2026) stand 415 m and more from the ice, past where the fog closes (400 m, js/render.js): the camera behind the car never
   shows them (docs/proge/envalira.md). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { rng } = API;

  // a mound's cross-section: the colour at each of its six points, from the toe on the ice side over the crest to the toe behind
  const MCOL = [[0.86, 0.858, 0.856], [0.92, 0.918, 0.914], [0.965, 0.962, 0.956], [0.985, 0.982, 0.976], [0.95, 0.947, 0.942], [0.9, 0.897, 0.892]];   // (the last, the toe behind: the colour of the snow it runs out on, C.side of js/world-envalira.js)

  // a lump's shade at a point of the section: ploughed snow lies in clods and layers, bluer in their hollows (the colours only: no new points)
  const LUMP = [0.05, 0.24, 0.26, 0.22, 0.2, 0.05];

  // a loose block of hard snow at (x, y, z), r its half-width: four leaning sides and a top, each corner its own, flat faces (v: its place on the snow's picture, a plain one); snow lets light through, so the side turned away from the day's sun (from the south-east) is painted lighter: in its own shadow it would be as dark as a stone's
  function block(g, x, y, z, r, J, v) {
    const a0 = J() * 6.3, lo = [], hi = [], H = r * (0.7 + 0.6 * J()), tx = (J() - 0.5) * 0.5 * r, tz = (J() - 0.5) * 0.5 * r, m = [x, y + 0.3 * H, z], uv = [[0.4, v], [0.42, v], [0.42, v + 0.01], [0.4, v + 0.01]];
    for (let k = 0; k < 4; k++) { const a = a0 + (k + 0.35 * (J() - 0.5)) * Math.PI / 2, q = r * (0.85 + 0.35 * J()), f = 0.62 + 0.25 * J(); lo.push([x + Math.cos(a) * q, y - 0.35 * r, z + Math.sin(a) * q]); hi.push([x + tx + Math.cos(a) * q * f, y + H * (0.8 + 0.35 * J()), z + tz + Math.sin(a) * q * f]); }
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, nx = lo[k][0] + lo[n][0] - 2 * x, nz = lo[k][2] + lo[n][2] - 2 * z, l = Math.hypot(nx, nz) * 1.9 || 1, N = [nx / l, 0.85, nz / l], f = 0.95 - 0.62 * Math.min(0, N[0] * 0.6 + N[2] * 0.8), c = [f, f * 0.998, f * 0.994]; g.quadON(lo[k], lo[n], hi[n], hi[k], N, N, N, N, m, c, c, c, c, uv); }
    g.quadO(hi[0], hi[1], hi[2], hi[3], [0.985, 0.982, 0.976], m, uv);
  }

  const UP = [0, 1, 0], FOOT = [0.875, 0.873, 0.87];   // (the apron before the mound: the verge's shade, measured in sun, rain and at night)

  World.ext.envaliraOkolica = function (K) {
    const { scen, snow, excluded, gy, ringD, T } = K, S = snow || scen, R = rng(9173), Q = rng(9174), J = rng(9175), N = T.N, TAU = Math.PI * 2, st = { mound: 0, block: 0 };
    // the place along the snow's picture at each sample (12 m a tile, v grows towards the day's sun), whole turns over the lap; the section's six points and the apron's across it
    const V = [0]; for (let i = 0; i < N; i++) { const j = (i + 1) % N, dx = T.px[j] - T.px[i], dz = T.pz[j] - T.pz[i]; V.push(V[i] + (dx * 0.6 + dz * 0.8 >= 0 ? 1 : -1) * Math.hypot(dx, dz) / 12); }
    const rest = V[N] - Math.round(V[N]); for (let i = 0; i <= N; i++) V[i] -= rest * i / N;
    const SEC = [0.02, 0.7, 1.2, 1.8, 2.6, 3.6].map((s) => s / 8);
    for (const side of [1, -1]) {
      const bar = side > 0 ? T.br : T.bl, f1 = R() * TAU, f2 = R() * TAU, f3 = R() * TAU, f4 = R() * TAU;
      // the crest's height over the wall's top and how far behind the barrier line the mound ends, each sample its own
      const hi = new Float32Array(N), back = new Float32Array(N);
      for (let i = 0; i < N; i++) { const u = i / N * TAU;
        hi[i] = 0.06 + 0.16 * (0.5 + 0.5 * Math.sin(u * 23 + f1)) + 0.16 * (0.5 + 0.5 * Math.sin(u * 7 + f2)) + 0.14 * (0.5 + 0.5 * Math.sin(u * 67 + f4)) + R() * 0.12;
        let b = 1.5 + 0.5 * (0.5 + 0.5 * Math.sin(u * 11 + f3));
        for (let n = 0; n < 6; n++) { const o = side * (bar[i] + b), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
          if (ringD(x, z) >= bar[i] + b - 0.6 && !excluded(x, z)) break; b -= 0.25; }
        back[i] = Math.max(0.8, b); }
      for (let n = 0; n < 2; n++) for (let i = 0; i < N; i++) back[i] = Math.min(back[i], (back[(i + N - 1) % N] + back[i] + back[(i + 1) % N]) / 3 + 0.05);
      // (how far each point of the section stands out of line: half its own, half its neighbours' share, 0 to 1)
      const jr = Array.from({ length: N }, () => [J(), J(), J(), J(), J(), J(), J()]), jt = (i, k) => 0.5 * jr[i][k] + 0.25 * (jr[(i + 1) % N][k] + jr[(i + N - 1) % N][k]);
      for (let i = 0; i < N; i++) hi[i] = Math.max(0.02, Math.min(0.66, hi[i] + 0.2 * (jt(i, 0) - 0.5)));
      // the cross-section at sample i: six points (position, normal) from the toe on the ice side to the toe behind
      // (where the ground by the barrier line stands above the road, 182 to 206 m on the right, the whole section rides up on it and its toe
      // reaches 0.5 m before the line, on the ground: the face stays over the ground and over the wall's contact shadow there, which showed
      // as a grey slab under the mound. Elsewhere the section is as it was)
      const gAt = (i, o) => gy(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o);
      const PT = Array.from({ length: N }, (_, i) => { const b = bar[i], h = hi[i], up = Math.max(0, Math.max(gAt(i, b - 0.35), gAt(i, b)) - T.hy[i] + 0.04), y0 = T.hy[i] + up, bo = b + back[i], top = y0 + 1.1 + h;
        const to = 0.35 + 0.15 * Math.min(1, up / 0.03), ty = (up > 0 ? Math.max(T.hy[i], gAt(i, b - to) + 0.04) : T.hy[i]) + 0.03;
        const bx = T.px[i] + T.nx[i] * side * bo, bz = T.pz[i] + T.nz[i] * side * bo, by = Math.min(gy(bx, bz), top - 0.6) - 0.06, mo = b + 0.62 + (back[i] - 0.62) * 0.5;
        const q = [[b - to, ty], [b - 0.1 - 0.08 * jt(i, 1), y0 + 0.62 + 0.08 * jt(i, 2)], [b + 0.1, Math.min(top - 0.01, y0 + 1.04 + h * 0.5 + 0.1 * jt(i, 3))], [b + 0.62 + 0.14 * (jt(i, 4) - 0.5), top],
          [mo + 0.1 * (jt(i, 5) - 0.5), (top + by) / 2 + 0.14 + 0.12 * (jt(i, 6) - 0.5)], [bo, by]];   // (the face only ever towards the ice and up: the wall under it stays covered)
        return q.map(([o, y]) => ({ o, y, p: [T.px[i] + T.nx[i] * side * o, y, T.pz[i] + T.nz[i] * side * o] })); });
      // (the normals: square to the bank both across it and along it, away from its inside)
      const sect = (i) => PT[i].map((t, k) => { const a = PT[i][Math.max(0, k - 1)], c = PT[i][Math.min(5, k + 1)], e = PT[(i + N - 1) % N][k].p, f = PT[(i + 1) % N][k].p, ax = c.p[0] - a.p[0], ay = c.y - a.y, az = c.p[2] - a.p[2], bx = f[0] - e[0], by = f[1] - e[1], bz = f[2] - e[2];
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, s = (y * (c.o - a.o) - (T.nx[i] * x + T.nz[i] * z) * side * ay < 0 ? -1 : 1) / (Math.hypot(x, y, z) || 1); return { p: t.p, n: [x * s, y * s, z * s] }; });
      const SH = Array.from({ length: N }, (_, i) => MCOL.map((c, k) => { const u = i / N * TAU, m = 0.45 * Q() + 0.3 * (0.5 + 0.5 * Math.sin(u * 151 + k * 1.9 + f1)) + 0.25 * (0.5 + 0.5 * Math.sin(u * 59 - k * 1.3 + f2)), q = LUMP[k] * m * (snow ? 0.45 : 1); return [c[0] - q * 1.25, c[1] - q, c[2] - q * 0.55]; }));
      // the foot of the mound where the ground stands above the verge (182 to 206 m on the right): the ground came through the verge there as a
      // pale slab with a sharp edge. A soft apron of snow lies over it, from the verge 2.6 m before the line up to the mound's toe, its height the
      // ground's, evened out along the ice, its normals straight up like the verge's (tilted to the sun it was brighter than the verge); nothing where the ground lies under the verge
      const AP = [2.7, 2.1, 1.5, 0.95, 0.4], hs = AP.map((a) => { const v = Float32Array.from({ length: N }, (_, i) => Math.max(0, gAt(i, bar[i] - a) - T.hy[i])), w = new Float32Array(N), m = 5; for (let i = 0; i < N; i++) { let q = 0, t = 0; for (let d = -m; d <= m; d++) { const k = m + 1 - Math.abs(d); q += k * v[(i + d + N) % N]; t += k; } w[i] = Math.max(v[i], q / t); } return w; });
      const apr = (i) => AP.map((a, k) => { const o = bar[i] - a, y = hs[k][i] + (hs[4][i] > 0.02 ? k ? 0.09 : 0.03 : -0.08);
        return { p: [T.px[i] + T.nx[i] * side * o, T.hy[i] + y, T.pz[i] + T.nz[i] * side * o], n: UP }; });
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (Math.max(hs[4][i], hs[4][j]) <= 0.02) continue; const A = apr(i), B = apr(j), o = side * (bar[i] - 1.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, g = S.get(x, z), ua = (k) => (1.2 + AP[k]) / 8;
        for (let k = 0; k < 4; k++) g.quadON(A[k].p, B[k].p, B[k + 1].p, A[k + 1].p, A[k].n, B[k].n, B[k + 1].n, A[k + 1].n, [x, T.hy[i] - 5, z], FOOT, FOOT, FOOT, FOOT, [[ua(k), V[i]], [ua(k), V[i + 1]], [ua(k + 1), V[i + 1]], [ua(k + 1), V[i]]]); st.apron = (st.apron || 0) + 1; }
      let A = sect(0);
      for (let i = 0; i < N; i++) { const j = (i + 1) % N, B = sect(j), o = side * (bar[i] + 0.5), ins = [T.px[i] + T.nx[i] * o, T.hy[i] - 3, T.pz[i] + T.nz[i] * o], g = S.get(ins[0], ins[2]);
        for (let k = 0; k < 5; k++) g.quadON(A[k].p, B[k].p, B[k + 1].p, A[k + 1].p, A[k].n, B[k].n, B[k + 1].n, A[k + 1].n, ins, SH[i][k], SH[j][k], SH[j][k + 1], SH[i][k + 1], [[SEC[k], V[i]], [SEC[k], V[i + 1]], [SEC[k + 1], V[i + 1]], [SEC[k + 1], V[i]]]);
        A = B; st.mound++; }
      // the loose blocks: two in three at the toe, small, the others on the crest (where a car stops is behind them: nothing collides here)
      if (snow) for (let n = 0; n < 130; n++) { const i = Math.floor(J() * N), q = J(), top = n % 3 === 2, t = PT[i][top ? 3 : 0], r = top ? 0.08 + 0.17 * q * q : 0.05 + 0.1 * q * q, o = side * (t.o + (top ? 0.4 * (J() - 0.5) : 0.15 - 0.35 * J())), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
        block(S.get(x, z), x, t.y - (top ? 0.3 * r : 0), z, r, J, J()); st.block++; }
    }
    return st;
  };
})();
