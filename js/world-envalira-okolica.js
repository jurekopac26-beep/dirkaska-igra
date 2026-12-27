/* Envalira, Andora: closer to the place (World.ext.envaliraOkolica, called by evExtra in js/world-envalira.js before it returns).
   The ring's banks as ploughed snow. The shared builder (js/world-rbring.js, LK.allWall) stands a thin upright white wall 1.0 m high on
   the barrier line; an ice circuit's bank is snow the plough threw off the ice: a steep cut face towards the ice, an uneven crest, a soft
   slope behind. A mound is laid over the wall on both sides all round: its face from 0.35 m before the barrier line, its crest 1.1 to
   1.7 m high just behind the wall, its back down to the ground 1.5 to 2.0 m behind the line (less where the ring's other limb or a
   building is close). Smooth normals, the snow's own whites. The wall under it and where a car stops are untouched: scenery only, nothing
   here collides, the driving is the same. Into evExtra's scenery chunks (no new material, no new draw call). Own random stream: evExtra's
   is not drawn from.
   Looked at and left out: the ski area's chair lifts east and south of the ring (OpenStreetMap ways 52174963, 52174944, 52174946, read
   21. 12. 2026) stand 415 m and more from the ice, past where the fog closes (400 m, js/render.js): the camera behind the car never
   shows them (docs/proge/envalira.md). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { rng } = API;

  // a mound's cross-section: the colour at each of its six points, from the toe on the ice side over the crest to the toe behind
  const MCOL = [[0.8, 0.85, 0.94], [0.88, 0.91, 0.97], [0.97, 0.98, 1], [1, 1, 1], [0.92, 0.94, 0.985], [0.72, 0.757, 0.88]];   // (the last, the toe behind: the colour of the snow it runs out on, C.side of js/world-envalira.js)

  // a lump's shade at a point of the section: ploughed snow lies in clods and layers, bluer in their hollows (the colours only: no new points)
  const LUMP = [0.05, 0.24, 0.26, 0.22, 0.2, 0.05];

  const FOOT = [[0.77, 0.82, 0.95], [0.76, 0.812, 0.948], [0.755, 0.806, 0.946], [0.76, 0.81, 0.945], [0.78, 0.83, 0.94]];   // (the apron before it: from the verge's shade to the toe's)

  World.ext.envaliraOkolica = function (K) {
    const { scen, excluded, gy, ringD, T } = K, R = rng(9173), Q = rng(9174), N = T.N, TAU = Math.PI * 2, st = { mound: 0 };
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
      // the cross-section at sample i: six points (position, normal) from the toe on the ice side to the toe behind
      // (where the ground by the barrier line stands above the road, 182 to 206 m on the right, the whole section rides up on it and its toe
      // reaches 0.5 m before the line, on the ground: the face stays over the ground and over the wall's contact shadow there, which showed
      // as a grey slab under the mound. Elsewhere the section is as it was)
      const gAt = (i, o) => gy(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o);
      const sect = (i) => { const b = bar[i], h = hi[i], up = Math.max(0, Math.max(gAt(i, b - 0.35), gAt(i, b)) - T.hy[i] + 0.04), y0 = T.hy[i] + up, bo = b + back[i], top = y0 + 1.1 + h;
        const to = 0.35 + 0.15 * Math.min(1, up / 0.03), ty = (up > 0 ? Math.max(T.hy[i], gAt(i, b - to) + 0.04) : T.hy[i]) + 0.03;
        const bx = T.px[i] + T.nx[i] * side * bo, bz = T.pz[i] + T.nz[i] * side * bo, by = Math.min(gy(bx, bz), top - 0.6) - 0.06, mo = b + 0.62 + (back[i] - 0.62) * 0.5;
        const q = [[b - to, ty], [b - 0.1, y0 + 0.62], [b + 0.1, y0 + 1.04 + h * 0.5], [b + 0.62, top], [mo, (top + by) / 2 + 0.14], [bo, by]];
        return q.map(([o, y], k) => { const a = q[Math.max(0, k - 1)], c = q[Math.min(5, k + 1)]; let no = -(c[1] - a[1]), ny = c[0] - a[0]; const l = Math.hypot(no, ny) || 1; no /= l; ny /= l;
          return { p: [T.px[i] + T.nx[i] * side * o, y, T.pz[i] + T.nz[i] * side * o], n: [T.nx[i] * side * no, ny, T.nz[i] * side * no] }; }); };
      const SH = Array.from({ length: N }, (_, i) => MCOL.map((c, k) => { const u = i / N * TAU, m = 0.45 * Q() + 0.3 * (0.5 + 0.5 * Math.sin(u * 151 + k * 1.9 + f1)) + 0.25 * (0.5 + 0.5 * Math.sin(u * 59 - k * 1.3 + f2)), q = LUMP[k] * m; return [c[0] - q * 1.25, c[1] - q, c[2] - q * 0.55]; }));
      // the foot of the mound where the ground stands above the verge (182 to 206 m on the right): the ground came through the verge there as a
      // pale slab with a sharp edge. A soft apron of snow lies over it, from the verge 2.6 m before the line up to the mound's toe, its height the
      // ground's, evened out along the ice, its normals smooth; nothing where the ground lies under the verge
      const AP = [2.7, 2.1, 1.5, 0.95, 0.4], hs = AP.map((a) => { const v = Float32Array.from({ length: N }, (_, i) => Math.max(0, gAt(i, bar[i] - a) - T.hy[i])), w = new Float32Array(N), m = 5; for (let i = 0; i < N; i++) { let q = 0, t = 0; for (let d = -m; d <= m; d++) { const k = m + 1 - Math.abs(d); q += k * v[(i + d + N) % N]; t += k; } w[i] = Math.max(v[i], q / t); } return w; });
      const apr = (i) => AP.map((a, k) => { const o = bar[i] - a, y = hs[k][i] + (hs[4][i] > 0.02 ? k ? 0.09 : 0.03 : -0.08), s0 = Math.max(0, k - 1), s1 = Math.min(4, k + 1), sl = (hs[s1][i] - hs[s0][i]) / (AP[s0] - AP[s1]), l = Math.hypot(1, sl);
        return { p: [T.px[i] + T.nx[i] * side * o, T.hy[i] + y, T.pz[i] + T.nz[i] * side * o], n: [-T.nx[i] * side * sl / l, 1 / l, -T.nz[i] * side * sl / l] }; });
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (Math.max(hs[4][i], hs[4][j]) <= 0.02) continue; const A = apr(i), B = apr(j), o = side * (bar[i] - 1.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, g = scen.get(x, z);
        for (let k = 0; k < 4; k++) g.quadON(A[k].p, B[k].p, B[k + 1].p, A[k + 1].p, A[k].n, B[k].n, B[k + 1].n, A[k + 1].n, [x, T.hy[i] - 5, z], FOOT[k], FOOT[k], FOOT[k + 1], FOOT[k + 1]); st.apron = (st.apron || 0) + 1; }
      let A = sect(0);
      for (let i = 0; i < N; i++) { const j = (i + 1) % N, B = sect(j), o = side * (bar[i] + 0.5), ins = [T.px[i] + T.nx[i] * o, T.hy[i] - 3, T.pz[i] + T.nz[i] * o], g = scen.get(ins[0], ins[2]);
        for (let k = 0; k < 5; k++) g.quadON(A[k].p, B[k].p, B[k + 1].p, A[k + 1].p, A[k].n, B[k].n, B[k + 1].n, A[k + 1].n, ins, SH[i][k], SH[j][k], SH[j][k + 1], SH[i][k + 1]);
        A = B; st.mound++; }
    }
    return st;
  };
})();
