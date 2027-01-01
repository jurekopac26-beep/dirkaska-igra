/* =========================================================================
   WORLD — Hakone (theme 'hakone'), the finishing pass (dodelava, O-28-36): what the track still lacked beside the road next to Pikes Peak,
   added to js/world-hakone.js's own scenery chunks (no draw call of its own). js/world-hakone.js calls it once (API.hkDodelava) after the old
   road's stone paving, with its corridor (T, scen, the excluded places).
   - Curve mirrors (the round convex mirrors on orange posts that stand at the outside of nearly every blind bend of a Japanese mountain road):
     one double mirror at the outside of each tight bend (radius under 28 m, the hairpins among them) and of the long blind ones, facing both
     ways along the road; not on a bridge, not in a village's buildings, at most one every 60 m.
   - Lake Shōjin (OpenStreetMap, © OpenStreetMap contributors, ODbL 1.0): the Rokudō Jizō (the big Jizō carved in the rock by national road 1,
     under its timber hall) and, a few metres on, a group of the old stone pagodas (gorintō and a hōkyōintō) by the road; the stone stele of
     the pond (»精進ヶ池 石碑«). The pagodas' place is an assumption (OpenStreetMap has the hall's two points only): beside the second point.
   - The summit of road 1 (874 m): the stone marker of the road's highest point beside the road, on the flatter side (OpenStreetMap does not
     have it: its form and side are an assumption); the little wayside shrine just before it (OpenStreetMap: historic=wayside_shrine).
   Only the places' names, no firms and no names of people (the pagodas' graves are not named).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { box, cyl, cone, ico, gable, rng, vrGround, vrNear } = API;

  // OpenStreetMap's points by the road (x east, z south, metres from the start line: js/tracks/hakone.js's origin 35.2336134° N, 139.1046511° E)
  const JIZO = [[-6247.3, 2272.5], [-6223.7, 2240.4]], STELE = [-6233.7, 2144.9], SHRINE = [-6036.2, 1854.3];
  const ORANGE = [0.93, 0.42, 0.1], ORANGE_D = [0.74, 0.34, 0.1], GLASS = [0.66, 0.73, 0.8], STONE = [0.6, 0.59, 0.55], STONE_D = [0.44, 0.43, 0.4], MOSS = [0.38, 0.42, 0.3];
  const TIMBER = [0.3, 0.22, 0.16], ROOF = [0.26, 0.27, 0.29];

  API.hkDodelava = function (C) {
    const { T, scen, excluded, exclPush, inRect, onBr, out, def, at } = C, N = T.N, ds = T.ds, W = (i) => (i % N + N) % N, R = rng(8743);
    const mir = []; out.marks.mirrors = mir;
    const st = { mirrors: 0, jizo: 0, pagodas: 0, steles: 0, shrines: 0, marker: 0 };

    // a vertical disc of radius r at c facing along (ux, uz): the glass in front, an orange rim round it, the orange back
    const disc = (g, c, ux, uz, r) => {
      const vx = -uz, vz = ux, n = 10, F = [c[0] + ux * 3, c[1], c[2] + uz * 3], B = [c[0] - ux * 3, c[1], c[2] - uz * 3];
      const P = (k, rr, off) => { const a = k / n * Math.PI * 2, ca = Math.cos(a) * rr, sa = Math.sin(a) * rr; return [c[0] + vx * ca + ux * off, c[1] + sa, c[2] + vz * ca + uz * off]; };
      const cF = [c[0] + ux * 0.02, c[1], c[2] + uz * 0.02], cB = [c[0] - ux * 0.04, c[1], c[2] - uz * 0.04];
      for (let k = 0; k < n; k++) {
        g.triO(cF, P(k, r * 0.86, 0.02), P(k + 1, r * 0.86, 0.02), GLASS, B);   // the glass (the sky in it)
        g.quadO(P(k, r * 0.86, 0.02), P(k + 1, r * 0.86, 0.02), P(k + 1, r, 0.0), P(k, r, 0.0), ORANGE, B);   // the rim
        g.triO(cB, P(k + 1, r, -0.04), P(k, r, -0.04), ORANGE_D, F);   // the back
      }
    };

    /* ---- curve mirrors ---- */
    {
      const cand = [];
      for (const c of T.corners) {
        const span = (c.i1 - c.i0 + N) % N;
        if (!(c.minR < 28 || (c.minR < 55 && c.angle > 1.2))) continue;
        cand.push({ c, ia: W(c.i0 + Math.floor(span / 2)), span });
      }
      let lastS = -1e9;
      cand.sort((a, b) => a.ia - b.ia);
      for (const { c, ia, span } of cand) {
        const s = ia * ds; if (s - lastS < 60) continue;
        if (onBr[ia] || onBr[W(ia - 3)] || onBr[W(ia + 3)]) continue;
        const sd = -c.dir || 1, bar = sd > 0 ? T.br[ia] : T.bl[ia], o = sd * (bar + 1.0);
        const x = T.px[ia] + T.nx[ia] * o, z = T.pz[ia] + T.nz[ia] * o, nq = vrNear(x, z);
        if (nq.i >= 0 && nq.dd < 0.5) continue;   // (another leg's road there: the hairpins' legs close together)
        if (inRect(x, z)) continue;   // (a building)
        const hy = T.hy[ia], y0 = vrGround(x, z);
        if (y0 < hy - 2.5 || y0 > hy + 2.0) continue;   // (over a drop or on a high bank: none)
        const g = scen.get(x, z), base = Math.min(y0, hy) - 0.2, top = hy + 3.3;
        cyl(g, x, base, z, 0.045, top - base, 6, ORANGE);
        // the two mirrors on a short cross bar, one facing the road before the bend, one the road after it
        const ie = W(c.i0 - 14), ix = W(c.i1 + 14), cy = hy + 2.75, tw = [T.tx[ia], T.tz[ia]];
        box(g, x, cy - 0.04, z, 0.95, 0.08, 0.08, Math.atan2(tw[1], tw[0]), ORANGE_D);
        for (const [j, sg] of [[ie, -1], [ix, 1]]) {
          const mx = x + tw[0] * sg * 0.42, mz = z + tw[1] * sg * 0.42;
          let ux = T.px[j] - mx, uz = T.pz[j] - mz; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
          disc(g, [mx + ux * 0.06, cy, mz + uz * 0.06], ux, uz, 0.4);
        }
        exclPush(x, z, 1.4); lastS = s; st.mirrors++; mir.push([Math.round(x), Math.round(z)]);
        if (span > 0 && st.mirrors > 70) break;
      }
    }

    // a point's ground and whether it is clear of the road (dd: metres past the road's edge)
    const clear = (x, z, m) => { const nq = vrNear(x, z); return !(nq.i >= 0 && nq.dd < m); };
    // an OpenStreetMap point that falls inside the game's barrier line (its line is up to ~5 m off OpenStreetMap's; by Lake Shōjin and at the
    // summit the barrier stands 15-16 m out, past the wide verge): moved straight away from the road until it stands m metres past that line
    // (at most 13 m: nothing stands where a car can drive)
    const offRoad = (p, m) => { let [x, z] = p; const nq = vrNear(x, z); if (nq.i < 0) return p; const i = nq.i;
      let ux = x - T.px[i], uz = z - T.pz[i]; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      for (let k = 0; k < 52 && !clear(x, z, m); k++) { x += ux * 0.25; z += uz * 0.25; }
      return clear(x, z, m) && Math.hypot(x - p[0], z - p[1]) <= 13 ? [x, z] : p; };
    const faceRoad = (x, z) => { const nq = vrNear(x, z), i = nq.i >= 0 ? nq.i : 0; return Math.atan2(T.pz[i] - z, T.px[i] - x); };

    /* ---- Lake Shōjin: the Rokudō Jizō's hall, the stone pagodas, the stele ---- */
    {
      const [x, z] = offRoad(JIZO[0], 4.2);
      if (clear(x, z, 4)) {
        const g = scen.get(x, z), y = vrGround(x, z), a = faceRoad(x, z), c = Math.cos(a), s = Math.sin(a);
        const L = (u, v) => [x + c * u - s * v, z + s * u + c * v];   // u towards the road, v along it
        // the rock with the Jizō carved in it, at the back of the hall
        { const [rx, rz] = L(-1.4, 0); ico(g, rx, y + 1.5, rz, 2.0, 1.0, [0.5, 0.48, 0.44], R, 0.25); }
        { const [fx, fz] = L(-0.2, 0); cyl(g, fx, y, fz, 0.55, 1.5, 8, [0.56, 0.55, 0.51], null, 0.42); ico(g, fx, y + 1.85, fz, 0.38, 1.05, [0.58, 0.57, 0.53], R, 0.05); }   // the figure's body and head
        // the hall: six timber posts, a low back wall, a hipped roof of grey tiles
        for (const u of [-2.6, 1.3]) for (const v of [-2.4, 0, 2.4]) { const [px, pz] = L(u, v); box(g, px, y - 0.2, pz, 0.22, 4.3, 0.22, a, TIMBER); }
        { const [bx, bz] = L(-2.6, 0); box(g, bx, y - 0.2, bz, 0.18, 1.4, 4.9, a, [0.36, 0.27, 0.2]); }
        { const [hx, hz] = L(-0.65, 0); box(g, hx, y + 4.05, hz, 4.4, 0.25, 5.4, a, TIMBER); gable(g, hx, y + 4.3, hz, 5.6, 6.2, 1.7, a + Math.PI / 2, ROOF, [0.3, 0.3, 0.32]); }
        { const [ox, oz] = L(1.9, 0); box(g, ox, y - 0.1, oz, 0.6, 0.55, 1.2, a, [0.4, 0.3, 0.22]); }   // the offering box
        exclPush(x, z, 4.5); out.marks.jizo = [x, z]; st.jizo = 1; st.jizoMoved = +Math.hypot(x - JIZO[0][0], z - JIZO[0][1]).toFixed(1);
      }
      // the stone pagodas: three gorintō (a cube, a sphere, a pyramid roof, a half moon and a jewel) and one hōkyōintō (a tall square stack
      // with its spire), on a low stone platform, moss on the stones
      const [qx, qz] = offRoad(JIZO[1], 4.4), a = faceRoad(qx, qz), c = Math.cos(a), s = Math.sin(a), L = (u, v) => [qx + c * u - s * v, qz + s * u + c * v];
      if (clear(qx, qz, 4)) {
        const g = scen.get(qx, qz), y = vrGround(qx, qz);
        { const [px, pz] = L(-1, 0); box(g, px, y - 0.3, pz, 3.2, 0.55, 6.4, a, STONE_D); }
        for (const v of [-2.0, 0, 2.0]) { const [px, pz] = L(-1, v), b = y + 0.25, sc = v === 0 ? 1.15 : 1;
          box(g, px, b, pz, 0.8 * sc, 0.75 * sc, 0.8 * sc, a, STONE); ico(g, px, b + 0.75 * sc + 0.32 * sc, pz, 0.38 * sc, 0.95, STONE, R, 0.04);
          gable(g, px, b + 1.36 * sc, pz, 0.9 * sc, 0.9 * sc, 0.38 * sc, a, STONE_D, STONE_D);
          cyl(g, px, b + 1.72 * sc, pz, 0.22 * sc, 0.2 * sc, 6, MOSS); cone(g, px, b + 1.9 * sc, pz, 0.18 * sc, 0.32 * sc, 6, STONE, STONE, 0);
          st.pagodas++; }
        { const [px, pz] = L(-1, -3.6), b = y + 0.25;   // the hōkyōintō
          box(g, px, b, pz, 1.0, 0.45, 1.0, a, STONE_D); box(g, px, b + 0.45, pz, 0.62, 0.9, 0.62, a, STONE); box(g, px, b + 1.35, pz, 0.95, 0.3, 0.95, a, STONE_D);
          box(g, px, b + 1.65, pz, 0.6, 0.25, 0.6, a, STONE); cyl(g, px, b + 1.9, pz, 0.1, 1.2, 6, STONE_D); st.pagodas++; }
        exclPush(qx, qz, 4.5);
      }
      const [sx, sz] = offRoad(STELE, 1.4);
      if (clear(sx, sz, 1.2)) {
        const g = scen.get(sx, sz), y = vrGround(sx, sz), a2 = faceRoad(sx, sz) + Math.PI / 2;
        box(g, sx, y - 0.2, sz, 1.4, 0.5, 0.9, a2, STONE_D); box(g, sx, y + 0.3, sz, 0.9, 1.7, 0.28, a2, [0.52, 0.52, 0.5]);
        exclPush(sx, sz, 1.8); st.steles++;
      }
    }

    /* ---- the summit: the wayside shrine (a little hokora on its stone) and the stone marker of the road's highest point ---- */
    {
      const [x, z] = offRoad(SHRINE, 1.4);
      if (clear(x, z, 1.2)) {
        const g = scen.get(x, z), y = vrGround(x, z), a = faceRoad(x, z) + Math.PI / 2;
        box(g, x, y - 0.2, z, 1.1, 0.8, 0.9, a, STONE_D); box(g, x, y + 0.6, z, 0.7, 0.7, 0.6, a, TIMBER); gable(g, x, y + 1.3, z, 1.0, 0.9, 0.4, a, ROOF, TIMBER);
        exclPush(x, z, 1.6); st.shrines++;
      }
      const q = (T.names || []).find(o => /874/.test(o.n)), s0 = q ? at(q.d) : -1;
      if (s0 >= 0) {
        const i = T.idx(s0);
        let best = null;
        for (const sd of [-1, 1]) {
          const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 2.6), x2 = T.px[i] + T.nx[i] * o, z2 = T.pz[i] + T.nz[i] * o, dy = Math.abs(vrGround(x2, z2) - T.hy[i]);
          if (!inRect(x2, z2) && clear(x2, z2, 1.2) && (!best || dy < best.dy)) best = { x: x2, z: z2, dy };
        }
        if (best && best.dy < 2.2) {
          const g = scen.get(best.x, best.z), y = vrGround(best.x, best.z), a = T.hd[i];
          box(g, best.x, y - 0.3, best.z, 2.2, 0.6, 1.4, a, STONE_D);   // the plinth
          box(g, best.x, y + 0.3, best.z, 0.75, 2.1, 0.75, a, [0.7, 0.69, 0.66]);   // the square pillar
          box(g, best.x, y + 2.4, best.z, 0.85, 0.12, 0.85, a, STONE);
          exclPush(best.x, best.z, 2.2); out.marks.summit874 = [best.x, best.z]; st.marker = 1;
        }
      }
    }
    {   /* ---- the Hayakawa's two arch bridges and the rock-fall gallery across it ---- */
      const mx = (a, b, f) => a + (b - a) * f, hs = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, sc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
      const CON = [0.62, 0.63, 0.625], CON_T = [0.72, 0.73, 0.725], CON_D = [0.43, 0.44, 0.445];   // weathered concrete: its sides, what faces the sky, what lies in the shade
      const beam = (g, a, b, nx, nz, w, h) => {   // from a to b (its axis), w wide along (nx, nz), h high
        const q = (p, u, v) => [p[0] + nx * u * w / 2, p[1] + v * h / 2, p[2] + nz * u * w / 2], mid = [mx(a[0], b[0], 0.5), mx(a[1], b[1], 0.5), mx(a[2], b[2], 0.5)];
        for (const s of [-1, 1]) g.quadO(q(a, s, -1), q(b, s, -1), q(b, s, 1), q(a, s, 1), CON, mid);
        g.quadO(q(a, -1, 1), q(b, -1, 1), q(b, 1, 1), q(a, 1, 1), CON_T, mid); g.quadO(q(a, -1, -1), q(b, -1, -1), q(b, 1, -1), q(a, 1, -1), CON_D, mid);
      };
      /* Asahi-bashi (1933) and Chitose-bashi (1930): through tied arches of reinforced concrete, 38.5 and 25.5 m long (register of cultural property). Their rise is
         not given there: assumed a sixth of the span. The ribs stand just outside the game's barriers, farther apart than the real 12.0 and 11.4 m */
      st.loki = 0;
      for (const [m0, m1, rise] of [[519.1, 558.1, 6.4], [999.2, 1026.2, 4.2]]) for (const sd of [-1, 1]) {
        const i0 = Math.round(at(m0) / ds), n = Math.round((m1 - m0) / ds), K = [];
        const rob = (k, e) => { const i = W(i0 + k), o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + e); return [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o]; };
        for (let k = 0; k <= n; k++) K.push(rob(k, 1.15));
        const A = K[0], B = K[n], L = Math.hypot(B[0] - A[0], B[2] - A[2]), ux = (B[0] - A[0]) / L, uz = (B[2] - A[2]) / L, im = W(i0 + (n >> 1)), s1 = (T.nz[im] * ux - T.nx[im] * uz) * sd > 0 ? 1 : -1, nx = -uz * s1, nz = ux * s1;   // (n: level, away from the road)
        let sh = 0; for (const p of K) sh = Math.max(sh, (p[0] - A[0]) * nx + (p[2] - A[2]) * nz);   // (a straight rib, clear of the whole barrier)
        const deck = (f) => { const k = Math.min(n - 1, Math.floor(f * n)); return mx(K[k][1], K[k + 1][1], f * n - k); }, os = (f) => mx(A[1], B[1], f) + 0.35 + rise * 4 * f * (1 - f);
        const P = (f, y, o) => [A[0] + ux * L * f + nx * (sh + (o || 0)), y, A[2] + uz * L * f + nz * (sh + (o || 0))], g = scen.get(mx(A[0], B[0], 0.5), mx(A[2], B[2], 0.5)), NR = 16, nh = Math.round(L / 3.1);
        for (let k = 0; k < NR; k++) {
          const f0 = k / NR, f1 = (k + 1) / NR, a = P(f0, os(f0)), b = P(f1, os(f1)); beam(g, a, b, nx, nz, 0.8, Math.hypot(L / NR, b[1] - a[1]) / (L / NR));   // the rib, 1 m deep
          beam(g, P(f0, deck(f0) - 0.45), P(f1, deck(f1) - 0.45), nx, nz, 0.9, 1.1);   // the tie, at the deck
        }
        for (let k = 0; k < n; k++) { const a = rob(k, 0.56), b = rob(k + 1, 0.56), c = P((k + 1) / n, K[k + 1][1] - 0.02, -0.3), d = P(k / n, K[k][1] - 0.02, -0.3); a[1] -= 0.02; b[1] -= 0.02; g.quadUp(a, b, c, d, [CON, CON, CON, CON]); }   // the deck on to the rib
        for (let k = 1; k < nh; k++) { const f = k / nh, y = deck(f) - 0.1, h = os(f) - 0.4 - y; if (h > 0.9) { const p = P(f, y); box(g, p[0], y, p[2], 0.3, h, 0.3, T.hd[im], CON, null, true); } }   // the hangers
        for (const f of [0, 1]) { const p = P(f, deck(f) - 1.2); box(g, p[0], p[1], p[2], 1.1, 2.6, 1.1, T.hd[im], CON, CON_T); }   // the posts at its feet
        for (let k = 0; k <= n; k += 2) { const p = P(k / n, 0); exclPush(p[0], p[2], 2.6); }
        st.loki++;
      }
      /* Kanreidomon, the old road's rock-fall gallery under the cliff across the river (~790-900 m, left): reinforced concrete, 1931, 100.9 m long, 6.3 m wide inside,
         18 openings to the river, curved haunches between columns and beams, stone masonry at both ends (register of cultural property, civil engineers' list); its place is
         OSM's outline, the old road's and the bank's heights GSI's 1 m terrain model's. Assumed: openings 4.9 m high, the roof's edge 6.3 m over the road, what covers the
         roof, the wall under the front. Its first ~8 m lie inside the game's barriers and are left out */
      /* the banks down to the Hayakawa: right ~564-774 m after the start and left behind the car park at ~820-880 m the ground drops 2.1-3.8 m within 2 m and 5.5-8.6 m in all in the public 1 m
         terrain model, steeper than earth stands: battered retaining walls from the road or the terrace to the water (a conclusion from the heights; their plain stone rows are assumed) */
      const asf = new API.GB(true), ASF = [0.66, 0.66, 0.67];
      for (const w of (out.riverWalls ? out.riverWalls.list : [])) {
        const V = [], RC = [0.47, 0.47, 0.45], NR = 10, sd = w[2]; let bay = 1;
        for (let i = Math.round(at(w[0] + 2) / ds); i <= Math.round(at(w[1] - 2) / ds); i++) {
          const j = W(i), e = out.riverWalls.edge(w, j), P = (o, y) => [T.px[j] + sd * T.nx[j] * (e + o), y, T.pz[j] + sd * T.nz[j] * (e + o)]; let f = 0, y = 0;
          for (let o = 3.5; o < 14.5; o += 0.5) { const p = P(o, 0), v = out.riverBed(p[0], p[2]); if (v && v.e < 0.2) { f = Math.max(6.7, o + 0.8); y = v.y; break; } }
          V.push(f ? { m: P(out.riverWalls.verge(sd, j)[0] - e, T.hy[j] + out.riverWalls.verge(sd, j)[1]), n: P(w[3] ? Math.min(-0.2, (sd > 0 ? T.br : T.bl)[j] + 0.3 - e) : -0.35, T.hy[j] + 0.01), k: P(1.02, T.hy[j] + 0.02), a: P(1.5, T.hy[j] + 0.22), b: P(f, y - 0.8), i } : null);
          if (f && i % 2 === 0) { const p = P(3.5, 0); exclPush(p[0], p[2], 3.6); }
        }
        const q = (p, u) => [mx(p.a[0], p.b[0], u), mx(p.a[1], p.b[1], u), mx(p.a[2], p.b[2], u)];
        for (let k = 0; k + 1 < V.length; k++) {
          const a = V[k], b = V[k + 1]; if (!a || !b) continue; const g = scen.get(a.a[0], a.a[2]), ins = [a.a[0] * 2 - a.b[0], a.b[1] - 4, a.a[2] * 2 - a.b[2]];
          const up = (p) => [p[0], p[1] + 0.2, p[2]], gc = (i, u) => sc(w[3] ? [0.33, 0.335, 0.345] : [0.255, 0.29, 0.145], u * (w[3] ? 0.97 + 0.05 * Math.sin(i * 0.31) : 0.88 + 0.24 * hs(i, 19)));   // (behind the coping the car park's asphalt or grass)
          g.quadUp(a.m, b.m, b.n, a.n, [a, b, b, a].map(p => sc([0.255, 0.29, 0.145], 0.88 + 0.24 * hs(p.i, 23))));   // (the grass under the barrier, from the verge's edge: the ground below is cut away)
          if (w[3] && out.plocnikMat) asf.quadUp(a.n, b.n, b.k, a.k, [ASF, ASF, ASF, ASF], [a.n, b.n, b.k, a.k].map(p => [p[0] / 7, -p[2] / 7]));   // (the car park: the pavements' asphalt with its grain)
          else g.quadUp(a.n, b.n, b.k, a.k, [gc(a.i, 1), gc(b.i, 1), gc(b.i, 0.8), gc(a.i, 0.8)]);
          g.quadO(a.k, b.k, up(b.k), up(a.k), CON_D, a.a); g.quadUp(up(a.k), up(b.k), b.a, a.a, [CON, CON, CON, CON]);   // the coping, 0.5 m wide
          if (w[3]) {   // the bays along the car park's river side: 2.5 x 4.7 m (as in js/world-hakone-okolica.js), where the terrace is wide enough for them and a lane
            const l = Math.hypot(b.k[0] - a.k[0], b.k[2] - a.k[2]);
            for (; bay < l; bay += 2.5) { const u = bay / l, K = [mx(a.k[0], b.k[0], u), mx(a.k[1], b.k[1], u), mx(a.k[2], b.k[2], u)], M = [mx(a.n[0], b.n[0], u), mx(a.n[1], b.n[1], u), mx(a.n[2], b.n[2], u)], d = Math.hypot(M[0] - K[0], M[2] - K[2]);
              if (d < 7.5) continue; const e = 4.7 / d, tx = (b.k[0] - a.k[0]) / l * 0.06, tz = (b.k[2] - a.k[2]) / l * 0.06, E = [mx(K[0], M[0], e), mx(K[1], M[1], e), mx(K[2], M[2], e)], Y = 0.03, L = [0.72, 0.72, 0.69];
              g.quadUp([K[0] - tx, K[1] + Y, K[2] - tz], [K[0] + tx, K[1] + Y, K[2] + tz], [E[0] + tx, E[1] + Y, E[2] + tz], [E[0] - tx, E[1] + Y, E[2] - tz], [L, L, L, L]); st.bays = (st.bays || 0) + 1; }
            bay -= l;
          }
          for (let r = 0; r < NR; r++) g.quadO(q(a, r / NR), q(b, r / NR), q(b, (r + 1) / NR), q(a, (r + 1) / NR), sc(RC, 0.88 + 0.17 * hs(a.i + r * 57, r)), ins);
        }
      }
      if (!asf.empty) { const m = new THREE.Mesh(asf.geometry(), out.plocnikMat); m.receiveShadow = true; m.matrixAutoUpdate = false; out.root.add(m); }
      if (C.gal) {
        const F = C.gal, NB = 18, J = [], H = 4.9, RR = 1.1, cum = [0]; for (let k = 1; k < F.length; k++) cum.push(cum[k - 1] + Math.hypot(F[k][0] - F[k - 1][0], F[k][1] - F[k - 1][1]));
        const S = cum[F.length - 1], na = (s) => { let k = 0; while (k < F.length - 2 && s > cum[k + 1]) k++; const f = (s - cum[k]) / (cum[k + 1] - cum[k]); return [mx(F[k][0], F[k + 1][0], f), mx(F[k][1], F[k + 1][1], f)]; };
        for (let j = 0; j <= NB; j++) {   // the frames, a column each: t along the front, n into the hill, y the old road (its first bays down to the game's road)
          const s = S * j / NB, p = na(s), a = na(Math.max(0, s - 4)), b = na(Math.min(S, s + 4)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
          J.push({ x: p[0], z: p[1], tx, tz, nx: tz, nz: -tx, y: mx(22.05, 24.2, j / NB) - 0.7 * Math.pow(Math.max(0, 1 - j / 4), 2) });
        }
        const Q = (j, f, t, y) => { const a = J[j], b = J[j + 1]; return [mx(a.x + a.nx * t, b.x + b.nx * t, f), mx(a.y, b.y, f) + y, mx(a.z + a.nz * t, b.z + b.nz * t, f)]; };   // f between two frames, t metres in from the front, y over the old road
        const uc = 0.42 * NB / S, ur = RR * NB / S, SHADE = [0.33, 0.335, 0.34], OLD = [0.36, 0.365, 0.375], ROOF_C = [0.46, 0.465, 0.44], EARTH = [0.27, 0.26, 0.18], ST = [0.5, 0.5, 0.48];
        const zid = (a, b, ya, yb, yd, ins) => {   // stone masonry from a to b ([x, z]), its top from ya to yb, its foot at yd, looking away from ins
          const nu = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.15)), nr = Math.ceil((Math.max(ya, yb) - yd) / 0.62), g = scen.get(a[0], a[1]), q = (u, y) => [mx(a[0], b[0], u), y, mx(a[1], b[1], u)];
          for (let r = 0; r < nr; r++) for (let k = r % 2 ? -1 : 0; k < nu; k++) {
            const o = r % 2 ? 0.5 : 0, u0 = Math.max(0, (k + o) / nu), u1 = Math.min(1, (k + 1 + o) / nu), y = yd + r * 0.62, t0 = Math.min(y + 0.62, mx(ya, yb, u0)), t1 = Math.min(y + 0.62, mx(ya, yb, u1)); if (Math.max(t0, t1) < y + 0.04) continue;
            const m = vrNear(mx(a[0], b[0], (u0 + u1) / 2), mx(a[1], b[1], (u0 + u1) / 2)); if (m.i >= 0 && m.dd < 0.6) continue;   // (never inside the barriers)
            g.quadO(q(u0, y), q(u1, y), q(u1, Math.max(y + 0.02, t1)), q(u0, Math.max(y + 0.02, t0)), sc(ST, 0.84 + 0.28 * hs(r * 31 + k, nu)), ins);
          }
        };
        for (let j = 0; j < NB; j++) {
          const m = Q(j, 0.5, 0, 0), g = scen.get(m[0], m[2]), far = Q(j, 0.5, 30, 2), c = sc(CON, 0.93 + 0.12 * hs(j, 3));
          g.quadO(Q(j, 0, 0, -0.1), Q(j, uc, 0, -0.1), Q(j, uc, 0, H), Q(j, 0, 0, H), c, far); g.quadO(Q(j, 1 - uc, 0, -0.1), Q(j, 1, 0, -0.1), Q(j, 1, 0, H), Q(j, 1 - uc, 0, H), c, far);   // the columns
          g.quadO(Q(j, 0, 0, H), Q(j, 1, 0, H), Q(j, 1, 0, 5.8), Q(j, 0, 0, 5.8), c, far);   // the beam
          for (const s of [0, 1]) {   // the curved haunches and the columns' sides
            const w = (u) => s ? 1 - u : u, arc = (k) => { const a = k * Math.PI / 6; return Q(j, w(uc + ur * (1 - Math.cos(a))), 0, H - RR + RR * Math.sin(a)); };
            for (let k = 0; k < 3; k++) g.triO(Q(j, w(uc), 0, H), arc(k), arc(k + 1), c, far);
            g.quadO(Q(j, w(uc), 0, -0.1), Q(j, w(uc), 0.9, -0.1), Q(j, w(uc), 0.9, H), Q(j, w(uc), 0, H), CON_D, Q(j, w(0), 0.45, 2));
          }
          g.quadUp(Q(j, 0, -0.5, 0), Q(j, 1, -0.5, 0), Q(j, 1, 7.2, 0), Q(j, 0, 7.2, 0), [OLD, OLD, OLD, OLD]);   // the old road
          g.quadO(Q(j, 0, 7.2, -0.1), Q(j, 1, 7.2, -0.1), Q(j, 1, 7.2, 6.4), Q(j, 0, 7.2, 6.4), SHADE, far);   // the wall on the cliff's side
          g.quadO(Q(j, 0, 0, 5.3), Q(j, 1, 0, 5.3), Q(j, 1, 7.2, 5.6), Q(j, 0, 7.2, 5.6), SHADE, Q(j, 0.5, 4, 30));   // the ceiling (keeps the sun out)
          g.quadO(Q(j, 0, -0.3, 5.75), Q(j, 1, -0.3, 5.75), Q(j, 1, -0.3, 6.3), Q(j, 0, -0.3, 6.3), CON_T, far);   // the cornice, the roof rising to the slope (the ground comes through its back)
          g.quadUp(Q(j, 0, -0.3, 6.3), Q(j, 1, -0.3, 6.3), Q(j, 1, 1.6, 6.35), Q(j, 0, 1.6, 6.35), [CON_T, CON_T, CON, CON]);
          g.quadUp(Q(j, 0, 1.6, 6.35), Q(j, 1, 1.6, 6.35), Q(j, 1, 13, 9.6), Q(j, 0, 13, 9.6), [ROOF_C, ROOF_C, EARTH, EARTH]);
          for (let r = 0; r < 6; r++) for (let q = 0; q < 2; q++) {   // the wall under the front, down into the river's bank
            const y1 = -1.5 * r, y0 = y1 - 1.5, t = (y) => -0.5 + y * 0.1;
            g.quadO(Q(j, q / 2, t(y0), y0), Q(j, (q + 1) / 2, t(y0), y0), Q(j, (q + 1) / 2, t(y1), y1), Q(j, q / 2, t(y1), y1), sc(ST, 0.92 + 0.16 * hs(j * 2 + q, r)), far);
          }
        }
        for (const e of [0, NB]) {   // the portals, a frame on columns before the first and the last bay, and the masonry beside them
          const a = J[e], dir = e ? 1 : -1, V = (v, o, y) => [a.x + a.nx * v + a.tx * dir * o, a.y + y, a.z + a.nz * v + a.tz * dir * o], D2 = (v, o) => { const p = V(v, o, 0); return [p[0], p[2]]; }, g = scen.get(a.x, a.z), ins = V(3.9, -20, 2), v0 = 0.75, v1 = 7.05, RB = 1.7;
          for (const [p, q] of [[-0.25, v0], [v1, 8.1]]) g.quadO(V(p, 0.6, -0.3), V(q, 0.6, -0.3), V(q, 0.6, H), V(p, 0.6, H), CON, ins);
          g.quadO(V(-0.25, 0.6, H), V(8.1, 0.6, H), V(8.1, 0.6, 6.5), V(-0.25, 0.6, 6.5), CON, ins);
          for (const s of [0, 1]) {
            const vs = s ? v1 : v0, arc = (k) => { const b = k * Math.PI / 8, d = RB * (1 - Math.cos(b)); return V(s ? v1 - d : v0 + d, 0.6, H - RB + RB * Math.sin(b)); };
            for (let k = 0; k < 4; k++) g.triO(V(vs, 0.6, H), arc(k), arc(k + 1), CON, ins);
            g.quadO(V(vs, 0.6, -0.3), V(vs, -0.6, -0.3), V(vs, -0.6, H), V(vs, 0.6, H), CON_D, V(s ? 9 : -2, 0, 2));
          }
          g.quadO(V(-0.25, 0.6, -0.3), V(-0.25, -0.6, -0.3), V(-0.25, -0.6, 6.5), V(-0.25, 0.6, 6.5), CON, V(4, 0, 3));
          g.quadO(V(-0.55, 0.95, 6.5), V(8.4, 0.95, 6.5), V(8.4, 0.95, 6.95), V(-0.55, 0.95, 6.95), CON_T, ins); g.quadO(V(-0.55, 0.95, 6.5), V(-0.55, -0.6, 6.5), V(-0.55, -0.6, 6.95), V(-0.55, 0.95, 6.95), CON, V(4, 0, 6.7));
          g.quadUp(V(-0.55, 0.95, 6.95), V(8.4, 0.95, 6.95), V(8.4, -0.6, 6.95), V(-0.55, -0.6, 6.95), [CON_T, CON_T, CON_T, CON_T]);
          zid(D2(8.1, 0.3), D2(13.2, 0.3), a.y + 8.3, a.y + 9.75, a.y - 1.5, ins);   // under the roof's end, to the slope
          const w = e ? [D2(8.1, 0.6), D2(8.8, 9)] : [D2(8.1, 0.6), [-681.5, 117.9], [-672, 120.2]], yt = [a.y + 5.2, a.y + 4, a.y + 2.4], back = V(40, 4, 0);
          for (let k = 0; k + 1 < w.length; k++) {
            zid(w[k], w[k + 1], yt[k], yt[k + 1], a.y - 2, back);
            g.quadUp([w[k][0], yt[k], w[k][1]], [w[k + 1][0], yt[k + 1], w[k + 1][1]], [w[k + 1][0] + a.nx * 7, yt[k + 1] + 2.5, w[k + 1][1] + a.nz * 7], [w[k][0] + a.nx * 7, yt[k] + 3, w[k][1] + a.nz * 7], [sc(EARTH, 1.2), sc(EARTH, 1.2), EARTH, EARTH]);   // the slope it holds
          }
        }
        {   // the old road from ours to the east portal, flush with the game's flat verge
          const X = [[-652, 105.6], [-668, 108.2], [-682, 110.9], [-693.2, 113]], E = [];
          for (let k = 0; k + 1 < X.length; k++) { const a = X[k], b = X[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(l / 2), ex = -(b[1] - a[1]) / l * 3.15, ez = (b[0] - a[0]) / l * 3.15;
            for (let s = k ? 1 : 0; s <= m; s++) E.push([-1, 1].map(w => { const px = mx(a[0], b[0], s / m) + ex * w, pz = mx(a[1], b[1], s / m) + ez * w, q = vrNear(px, pz); return { p: [px, q.hn + 0.012, pz], o: Math.abs(q.lat) }; })); }
          for (let k = 0; k + 1 < E.length; k++) { const [a, b] = E[k], [c, d] = E[k + 1]; if (Math.max(a.o, b.o, c.o, d.o) < 6.2) continue; scen.get(a.p[0], a.p[2]).quadUp(a.p, c.p, d.p, b.p, [OLD, OLD, OLD, OLD]); }
        }
        J.forEach((a, j) => { exclPush(a.x + a.nx * 4, a.z + a.nz * 4, 7); if (j % 2 === 0) exclPush(a.x - a.nx * 6, a.z - a.nz * 6, 5); });
        st.galerija = 1;
      }
    }
    API.hkVrtovi(C, st); API.hkPara(C, st);
    out.marks.dodelava = st;   // (js/world-hakone.js sets out.stats at its end: the counts here go with the marks)
    return st;
  };

  /* ---- steam over the hot spring towns (round 4 of the looks): the towns with springs are the real ones, on the lap's own list of places; which of
     their big inns lets steam off, and how high it goes, is assumed (docs/proge/hakone.md). Soft still points that thin out upwards, one draw call to a town ---- */
  API.hkPara = function (C, st) {
    const { T, out, at } = C, tier = API.LOD ? API.LOD.tier : 2, B = out.bldBoxes, K = out.bldKind || [], r = rng(8260); st.para = 0; st.paraAt = [];
    let mat = null;
    for (const [re, a, b] of [[/^Yumoto$/, -120, 900], [/^Tōnosawa/, -150, 450], [/^Miyanoshita/, -250, 650], [/^Kowakidani/, -250, 450], [/^Ashinoyu/, -300, 350]]) {
      const q = (T.names || []).find(o => re.test(o.n)); if (!q) continue;
      const pos = [], col = [], used = [], S0 = q.d + a, S1 = q.d + b;
      const L = B.map((e, n) => { if (K[n] === 4 || K[n] === 5 || e[2] * e[3] < 170) return null; const p = vrNear(e[0], e[1]); if (p.i < 0 || p.dd > 55) return null; const d = ((p.i * T.ds - T.startS) % T.len + T.len) % T.len, d2 = d > T.len / 2 && S0 < 0 ? d - T.len : d; return d2 > S0 && d2 < S1 ? { e, d: d2 } : null; }).filter(Boolean).sort((u, v) => u.d - v.d);
      for (const { e, d } of L) {
        if (used.some(u => Math.hypot(u[0] - e[0], u[1] - e[1]) < 55) || used.length >= (tier ? 6 : 4)) continue; used.push(e);
        const c = Math.cos(e[4]), s = Math.sin(e[4]), ed = (g) => { const p = vrNear(e[0] + g * e[2] / 2 * c, e[1] + g * e[2] / 2 * s); return p.i < 0 ? 99 : p.dd; }, sg = ed(1) < ed(-1) ? 1 : -1, u = sg * (e[2] / 2 + (ed(sg) > 3 ? 0.8 : -1.5)), v = (r() - 0.5) * e[3] * 0.6, x = e[0] + u * c - v * s, z = e[1] + u * s + v * c, y = vrGround(x, z), n = tier ? 26 : 14, H = 15 + r() * 6;
        for (let k = 0; k < n; k++) { const f = (k + r()) / n, w = 0.4 + 3.2 * f; pos.push(x + f * f * 6 + (r() - 0.5) * w, y + 1 + f * H, z + f * f * 3 + (r() - 0.5) * w); col.push(1, 1, 1, 0.8 * Math.min(1, f * 6) * Math.pow(1 - f, 1.1)); }
        st.para++; st.paraAt.push(Math.round(d));
      }
      if (!pos.length) continue;
      if (!mat) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x2 = cv.getContext('2d'), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
        const tx = new THREE.CanvasTexture(cv); out.ownTex.push(tx);
        mat = new THREE.PointsMaterial({ size: 6.5, map: tx, vertexColors: true, color: 0xeef2f4, transparent: true, depthWrite: false, sizeAttenuation: true });
      }
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); pg.computeBoundingSphere();
      const pm = new THREE.Points(pg, mat); pm.matrixAutoUpdate = false; pm.renderOrder = 2; out.root.add(pm);
    }
  };

  /* ---- the plots of the villages' houses (round 4 of the looks): the way a Japanese spa village meets its road. Where the houses stand is
     OpenStreetMap's, which of them are shops and inns too; what stands on each plot is assumed (docs/proge/hakone.md): a paved forecourt up to the
     barrier line, or a front garden behind a clipped hedge, a low stone wall with a hedge on it, a bamboo fence or a wall of concrete blocks, in it
     clipped azaleas, a cloud-pruned pine, a stone lantern; blank banners and paper lanterns by the shops. All of it past the barrier line, in the
     scenery's chunks (no draw calls, no colliders), chosen by a seed of the house's own ---- */
  API.hkVrtovi = function (C, st) {
    const { T, scen, excluded, exclPush, inRect, onBr, out, rail, water } = C, tier = API.LOD ? API.LOD.tier : 2, B = out.bldBoxes, K = out.bldKind || [];
    const GREEN = [[0.17, 0.27, 0.1], [0.21, 0.31, 0.11], [0.15, 0.24, 0.12]], WALL = [0.5, 0.49, 0.45], BLOCK = [0.63, 0.625, 0.6], BAMB = [0.46, 0.41, 0.27], BAMB_D = [0.24, 0.17, 0.11], BARK = [0.3, 0.22, 0.16];
    const PAVE = [[0.47, 0.465, 0.45], [0.42, 0.42, 0.42], [0.54, 0.51, 0.45]], CLOTH = [[0.2, 0.25, 0.42], [0.66, 0.2, 0.17], [0.86, 0.84, 0.78], [0.3, 0.42, 0.28]], AZ = [[0.2, 0.32, 0.11], [0.24, 0.36, 0.13], [0.62, 0.27, 0.4]];
    const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], R9 = () => 0.5, rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;   // (soft shading of the clipped plants)
    st.vrtovi = 0; st.dvorisca = 0; st.bori = 0; st.svetilke = 0; st.prapori = 0; st.ograjeM = 0; st.vrtAt = [];
    const ok = (x, z, m, own) => { const q = vrNear(x, z); return !(q.i >= 0 && (q.dd < m || onBr[q.i])) && !excluded(x, z) && (own || !inRect(x, z)) && rail(x, z) > 3.2 && !(water(x, z).e > -1.2) && !(out.r15x && out.r15x(x, z)); };
    // a bar from p to q (x, y of the ground, z), w wide, from y0 to y1 above the ground: its two long sides, its top, its ends
    const bar = (g, p, q, w, y0, y1, side, top, ends) => {
      const dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, V = (a, s, y) => [a[0] + nx * s, a[1] + y, a[2] + nz * s], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (y0 + y1) / 2, (p[2] + q[2]) / 2];
      for (const s of [-1, 1]) g.quadO(V(p, s, y0), V(q, s, y0), V(q, s, y1), V(p, s, y1), side, mid);
      g.quadO(V(p, -1, y1), V(q, -1, y1), V(q, 1, y1), V(p, 1, y1), top, mid);
      if (ends) for (const a of [p, q]) g.quadO(V(a, -1, y0), V(a, 1, y0), V(a, 1, y1), V(a, -1, y1), side, mid);
    };
    const pine = (g, x, y, z, r, h, fine) => {   // a garden pine: a leaning trunk, flat clouds of needles
      const a = r() * 6.283, lx = Math.cos(a) * 0.5, lz = Math.sin(a) * 0.5;
      cyl(g, x, y - 0.1, z, 0.13, h * 0.55, 5, BARK, null, 0.1); cyl(g, x + lx * 0.35, y + h * 0.5, z + lz * 0.35, 0.09, h * 0.42, 5, BARK, null, 0.05);
      for (const [t, d, s] of fine ? [[0.45, 0.95, 0.75], [0.62, -0.85, 0.7], [0.78, 0.6, 0.62], [1, 0.25, 0.68]] : [[0.5, 0.8, 0.8], [0.72, -0.7, 0.75], [1, 0.2, 0.75]]) { const b = a + t * 5; ico(g, x + Math.cos(b) * Math.abs(d) , y + h * t, z + Math.sin(b) * Math.abs(d), s, 0.42, mul([0.13, 0.24, 0.12], 0.85 + 0.4 * t), r, 0.22); }
      st.bori++;
    };
    const lantern = (g, x, y, z, a) => {   // a stone lantern: foot, post, light box, wide roof, jewel
      box(g, x, y - 0.15, z, 0.62, 0.35, 0.62, a, STONE_D); cyl(g, x, y + 0.2, z, 0.13, 0.75, 6, STONE); box(g, x, y + 0.95, z, 0.5, 0.12, 0.5, a, STONE_D); box(g, x, y + 1.07, z, 0.34, 0.34, 0.34, a, [0.68, 0.64, 0.5]);
      cone(g, x, y + 1.41, z, 0.5, 0.34, 6, STONE_D, STONE, 0); ico(g, x, y + 1.8, z, 0.09, 1.2, STONE, R9, 0); st.svetilke++;
    };
    for (let n = 0; n < B.length; n++) {
      const [x, z, L, W, a] = B[n], kind = K[n]; if (kind === 4 || L * W < 22) continue;
      const nq = vrNear(x, z); if (nq.i < 0 || nq.dd > 34) continue; const fine = !!tier && nq.dd < 16;   // (fine: the houses by the road; behind them simpler plots, for the frame time)
      const r = rng(Math.round(x * 13) * 31 + Math.round(z * 7)), c = Math.cos(a), s = Math.sin(a), rx = T.px[nq.i] - x, rz = T.pz[nq.i] - z, fu = (rx * c + rz * s) / L, fv = (-rx * s + rz * c) / W, onU = Math.abs(fu) > Math.abs(fv);
      const sg = (onU ? fu : fv) > 0 ? 1 : -1, ox = (onU ? c : -s) * sg, oz = (onU ? s : c) * sg, vx = -oz, vz = ox, hd = (onU ? L : W) / 2, hw = (onU ? W : L) / 2, ang = Math.atan2(vz, vx);
      const P = (u, v) => { const px = x + ox * (hd + u) + vx * v, pz = z + oz * (hd + u) + vz * v; return [px, vrGround(px, pz), pz]; }, g = scen.get(x + ox * hd, z + oz * hd);
      const y0 = P(0.3, 0)[1], flat = (p) => Math.abs(p[1] - y0) < 1.5;
      let D = 0; for (let u = 1.6; u <= 7.6; u += 0.4) { const p = P(u, 0), own = u < 3.1; if (!ok(p[0], p[2], 0.7, own) || !flat(p)) break; if (own && inRect(p[0], p[2])) continue; D = u; }   // (the first 3 m: the house's own margin, its porch or awning)
      const shop = kind === 0 && API.hkLokal(x, z, L, W, a), big = L * W > 260, paved = shop || big || kind === 5 || D < 2.6 || r() < 0.22, push = [];
      const pave = (u0, u1, v0, v1, col) => { let m = 0; const nu = Math.max(1, Math.ceil((u1 - u0) / (fine ? 1.5 : 2.5))), nv = Math.max(1, Math.ceil((v1 - v0) / (fine ? 1.5 : 2.5)));   // on the ground, cell by cell, up to the barrier line
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const ua = u0 + (u1 - u0) * i / nu, ub = u0 + (u1 - u0) * (i + 1) / nu, va = v0 + (v1 - v0) * j / nv, vb = v0 + (v1 - v0) * (j + 1) / nv, q = [P(ua, va), P(ua, vb), P(ub, vb), P(ub, va)];
          if (!q.every((p) => ok(p[0], p[2], 0.25, ua < 1.4) && flat(p))) continue; const k = mul(col, 0.93 + 0.14 * r()); for (const p of q) p[1] += 0.06; g.quadUp(q[0], q[1], q[2], q[3], [k, k, k, k]); m++; }
        return m; };
      if (paved) {
        if (pave(0, Math.max(D + 0.5, 1.5), -hw, hw, PAVE[shop ? 2 : Math.floor(r() * 2)])) st.dvorisca++;
        if (big && D > 3) for (const e of [-1, 1]) { const p = P(Math.min(D - 0.9, 3), e * (hw - 1.6)); if (!ok(p[0], p[2], 1.2)) continue;   // a planted bed at each end of an inn's front
          box(g, p[0], p[1] - 0.2, p[2], 2.8, 0.5, 1.7, ang, WALL); if (r() < 0.6) pine(g, p[0], p[1] + 0.3, p[2], r, 2.6 + r() * 0.8, fine); for (const q of [-0.9, 0.9]) ico(g, p[0] + vx * q, p[1] + 0.5, p[2] + vz * q, 0.5, 0.7, AZ[Math.floor(r() * 2)], r, 0.12); push.push([p[0], p[2], 2]); }
      } else {
        // the front garden: its edge along the road and back down both sides, a gap for the gate
        const type = Math.floor(r() * 4), F = Math.min(D - 0.4, 2.6 + r() * 3), gv = (r() - 0.5) * hw, side = 1.6 + r() * 1.2, h = type === 0 ? 1.05 + r() * 0.5 : 0, G = GREEN[Math.floor(r() * 3)], line = [];
        const run = (u0, v0, u1, v1) => { const m = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 2)); for (let k = 0; k < m; k++) line.push([u0 + (u1 - u0) * k / m, v0 + (v1 - v0) * k / m, u0 + (u1 - u0) * (k + 1) / m, v0 + (v1 - v0) * (k + 1) / m]); };
        run(F, -hw - side, F, gv - 1.1); run(F, gv + 1.1, F, hw + side); run(F, -hw - side, -hd, -hw - side); run(F, hw + side, -hd, hw + side);
        let len = 0;
        for (const e of line) {
          const p = P(e[0], e[1]), q = P(e[2], e[3]); if (Math.hypot(e[2] - e[0], e[3] - e[1]) < 0.5 || (e[1] < gv && e[3] > gv && e[0] === F)) continue;
          if (!ok(p[0], p[2], 0.7) || !ok(q[0], q[2], 0.7) || !flat(p) || !flat(q) || Math.abs(p[1] - q[1]) > 0.9) continue;
          const k = 0.88 + 0.24 * r(); len += 2;
          if (type === 0) bar(g, p, q, 0.75, -0.2, h * (0.96 + 0.08 * r()), mul(G, k * 0.8), mul(G, k * 1.35), true);
          else if (type === 1) { bar(g, p, q, 0.6, -0.3, 0.55, mul(WALL, k), mul(WALL, 1.15), true); bar(g, p, q, 0.5, 0.55, 1.2, mul(G, k * 0.8), mul(G, k * 1.35), true); }
          else if (type === 2) { bar(g, p, q, 0.07, 0, 1.35, mul(BAMB, k), BAMB_D, false); if (fine) for (const y of [0.3, 0.75, 1.2]) bar(g, p, q, 0.13, y, y + 0.06, BAMB_D, BAMB_D, false); box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.7, 0.13, ang, BAMB_D); }
          else { bar(g, p, q, 0.16, -0.3, 1.15, mul(BLOCK, k), mul(BLOCK, 1.1), true); bar(g, p, q, 0.26, 1.15, 1.22, mul(BLOCK, 0.85), mul(BLOCK, 1.12), true); }
        }
        if (len) { st.vrtovi++; st.ograjeM += len; if (st.vrtAt.length < 40) st.vrtAt.push([nq.i, type]);
          if (type > 1) for (const e of [-1.15, 1.15]) { const p = P(F, gv + e); if (ok(p[0], p[2], 0.6)) box(g, p[0], p[1] - 0.2, p[2], 0.28, 1.75, 0.28, ang, type === 2 ? BARK : mul(BLOCK, 0.9)); } }
        pave(0, F + 0.8, gv - 0.8, gv + 0.8, PAVE[0]);   // the path from the gate to the door
        const spot = (u, v, m) => { const p = P(u, v); return Math.abs(v - gv) > 1.3 && ok(p[0], p[2], m) && flat(p) ? p : null; }, u = (1.5 + F - 0.6) / 2;
        const pv = gv > 0 ? -hw * 0.75 : hw * 0.75, pp = F > 2.4 && r() < 0.62 && spot(u, pv, 1.4); if (pp) { pine(g, pp[0], pp[1], pp[2], r, 2.4 + r() * 1.5, fine); push.push([pp[0], pp[2], 2.2]); }
        const lp = r() < 0.4 && spot(u, gv + (gv > 0 ? -1.9 : 1.9), 1); if (lp && fine) lantern(g, lp[0], lp[1], lp[2], ang);
        for (let k = 0, m = fine ? 3 + Math.floor(r() * 4) : 2; k < m; k++) { const p = spot(1.6 + r() * Math.max(0.1, F - 2.2), (r() * 2 - 1) * (hw + side - 0.9), 1); if (p) ico(g, p[0], p[1] + 0.2, p[2], 0.42 + r() * 0.35, 0.72, mul(AZ[r() < 0.14 ? 2 : Math.floor(r() * 2)], 0.9 + 0.2 * r()), r, 0.1); }
        for (let v = -hw; v <= hw; v += 3) { const p = P(F / 2, v); push.push([p[0], p[2], 1.8]); }
      }
      if (shop) {   // blank banners on poles by the front, paper lanterns along the eaves
        for (const v of [-hw * 0.8, -hw * 0.8 + 1.1, hw * 0.8]) { const p = P(Math.min(1.7, D || 1.5), v); if (!ok(p[0], p[2], 0.9)) continue; const cl = CLOTH[Math.floor(r() * 4)];
          cyl(g, p[0], p[1], p[2], 0.025, 2.9, 4, [0.85, 0.85, 0.85]); box(g, p[0] + vx * 0.3, p[1] + 0.85, p[2] + vz * 0.3, 0.56, 1.9, 0.02, ang, cl); st.prapori++; }
        if (fine) for (let v = -hw + 0.8; v < hw - 0.4; v += 1.7) { const p = P(0.55, v); ico(g, p[0], y0 + 2.45, p[2], 0.17, 1.35, r() < 0.5 ? [0.8, 0.2, 0.14] : [0.92, 0.87, 0.74], R9, 0); }
      }
      for (const e of push) exclPush(e[0], e[1], e[2]);
    }
    st.ograjeM = Math.round(st.ograjeM); API.ROCK_SMOOTH = rs;
  };

  /* ================= the buildings' walls and roofs (25. 12. 2026): one sheet of its own (a canvas, 7.28 m = four bays of 1.82 m across), so the
     whole street is one material: from the top a house's ground floor (G: the sliding door, the window down to the floor), its upper floor (U),
     its side (S), dark timber (T), a hotel's floor with balconies (H) or with single windows (W), a shop's glass front (P), a tiled roof (R),
     metal sheet (M), concrete (C), plain white (X: the parts without a pattern). The pattern of the windows is a general one, no picture of a
     certain building; no signs, no names. Only the glass is bluish: the game lights those pixels at dusk (js/render.js litWindows) ================= */
  let FAS = null;
  API.hkFasade = function () {
    if (FAS) return FAS;
    const cv = document.createElement('canvas'), PW = 1024, PH = 2048, S = 232, BAY = 256; cv.width = PW; cv.height = PH;
    const x = cv.getContext('2d'), R = rng(2512);
    const f = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
    const g = (t) => 'rgb(' + Math.round(t) + ',' + Math.round(t) + ',' + Math.round(t) + ')';
    const speck = (b, h, n, d) => { for (let k = 0; k < n; k++) { const v = R() < 0.55 ? 0 : 255; x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (d * (0.35 + R())).toFixed(3) + ')'; x.fillRect(R() * PW, b + R() * h, 1 + R() * 4, 1 + R() * 3); } };
    const fade = (a, b, w, h, c0, c1) => { const q = x.createLinearGradient(0, b, 0, b + h); q.addColorStop(0, c0); q.addColorStop(1, c1); x.fillStyle = q; x.fillRect(a, b, w, h); };
    const glass = (a, b, w, h) => { const q = x.createLinearGradient(a, b, a + w * 0.25, b + h); q.addColorStop(0, '#7f94ae'); q.addColorStop(0.4, '#53667f'); q.addColorStop(1, '#37475d'); x.fillStyle = q; x.fillRect(a, b, w, h); };
    const stain = (b, h, n) => { for (let k = 0; k < n; k++) { const a = R() * PW, w = 3 + R() * 14, l = h * (0.25 + 0.6 * R()); fade(a, b, w, l, 'rgba(60,54,44,' + (0.05 + 0.08 * R()).toFixed(3) + ')', 'rgba(60,54,44,0)'); } };   // (rain marks)
    // a sliding window of `n` leaves in an aluminium frame: the shade under its head, a net curtain behind some of the leaves, the sill
    const win = (a, b, w, h, n, fr, cur) => {
      f('rgba(0,0,0,0.26)', a - 6, b - 8, w + 12, 6); f(fr, a - 5, b - 4, w + 10, h + 9);
      const lw = w / n;
      for (let i = 0; i < n; i++) {
        glass(a + i * lw + 2, b + 2, lw - 5, h - 4);
        if (cur && R() < 0.6) { const cw = (lw - 5) * (0.35 + 0.65 * R()), ca = R() < 0.5 ? a + i * lw + 2 : a + (i + 1) * lw - 3 - cw; f('rgba(178,194,217,0.82)', ca, b + 2, cw, h - 4); for (let q = ca + 5; q < ca + cw - 2; q += 9) f('rgba(120,138,164,0.45)', q, b + 2, 2, h - 4); }
        if (i) f(fr, a + i * lw - 3, b, 5, h);
      }
      fade(a, b, w, Math.min(18, h * 0.25), 'rgba(12,16,24,0.5)', 'rgba(12,16,24,0)');
      f('rgba(255,255,255,0.5)', a - 8, b + h + 5, w + 16, 3); f('rgba(0,0,0,0.2)', a - 8, b + h + 8, w + 16, 3);
    };
    const boards = (b, base, step) => { f(base, 0, b, PW, S); for (let y = b + step; y < b + S - 3; y += step) { f('rgba(0,0,0,0.13)', 0, y, PW, 2); f('rgba(255,255,255,0.22)', 0, y + 2, PW, 1); } speck(b, S, 700, 0.05); };
    const foot = (b) => { f('#a8a59e', 0, b + S - 20, PW, 20); f('rgba(0,0,0,0.25)', 0, b + S - 21, PW, 2); for (let k = 0; k < 4; k++) f('#55534f', 108 + k * BAY, b + S - 13, 38, 7); };
    const shutter = (a, b, w, h) => { f('#c9c6be', a, b, w, h); for (let y = b + 8; y < b + h - 3; y += 9) f('rgba(0,0,0,0.12)', a + 2, y, w - 4, 2); f('rgba(0,0,0,0.22)', a + w, b + 3, 3, h); };
    const AL = '#b7b5b0', BR = '#4d463f';
    const v = {}; let b = 0;
    const band = (k, h, inset) => { v[k] = [1 - (b + h - (inset == null ? 2 : inset)) / PH, 1 - (b + (inset == null ? 2 : inset)) / PH]; };

    /* G: a house's ground floor (2.85 m) */
    band('G', S); boards(b, '#e8e6e1', 37); stain(b + 30, S - 60, 14);
    f('#40372f', 14, b + 34, 232, S - 54); f('#cbc8c0', 14, b + 28, 232, 7);   // the porch: a recess with the sliding door
    for (const a of [26, 134]) { f('#6d5c4b', a, b + 46, 102, S - 68); glass(a + 8, b + 54, 86, S - 92); for (let q = a + 18; q < a + 92; q += 13) f('#6d5c4b', q, b + 50, 4, S - 80); }
    f('#b9b6af', 8, b + S - 22, 244, 22); fade(14, b + 35, 232, 40, 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0)');
    win(BAY + 84, b + 70, 104, 72, 2, AL, false); for (let q = BAY + 92; q < BAY + 186; q += 12) f('rgba(183,181,176,0.9)', q, b + 70, 3, 72);
    win(2 * BAY + 52, b + 54, 392, 154, 4, AL, true); shutter(2 * BAY + 454, b + 50, 48, 162);
    foot(b); f('#b9b6af', 8, b + S - 20, 244, 20);
    f('#d9d7d0', BAY + 70, b + S - 62, 116, 46); f('#8d8b86', BAY + 78, b + S - 56, 66, 34); f('rgba(0,0,0,0.35)', BAY + 70, b + S - 16, 116, 4); for (let q = 0; q < 5; q++) f('#c9c7c0', BAY + 78, b + S - 52 + q * 7, 66, 2);   // the air conditioner's unit

    /* U: its upper floor */
    b += S; band('U', S); boards(b, '#e8e6e1', 37); stain(b + 20, S - 40, 14);
    win(20, b + 68, 216, 90, 2, AL, true); win(BAY + 22, b + 68, 152, 90, 2, AL, true); shutter(BAY + 184, b + 62, 52, 102);
    win(2 * BAY + 82, b + 74, 96, 60, 2, AL, false); win(3 * BAY + 20, b + 68, 216, 90, 2, AL, true);
    for (let q = 0; q < 5; q++) f('#8f8d88', 3 * BAY + 12, b + 126 + q * 9, 232, 2);   // a low rail before the window
    fade(0, b, PW, 40, 'rgba(0,0,0,0.36)', 'rgba(0,0,0,0)'); f('rgba(0,0,0,0.17)', 0, b + S - 6, PW, 3);

    /* S: its side */
    b += S; band('S', S); boards(b, '#e6e4df', 37); stain(b + 10, S - 30, 18);
    win(BAY + 74, b + 72, 108, 84, 2, AL, true); win(3 * BAY + 54, b + 58, 118, 36, 2, AL, false);
    f('#b5b2aa', 1002, b, 10, S); f('rgba(0,0,0,0.25)', 1012, b, 3, S); f('#c2bfb7', 2 * BAY + 40, b + 40, 9, S - 40);
    fade(0, b, PW, 26, 'rgba(0,0,0,0.22)', 'rgba(0,0,0,0)');

    /* T: dark timber: upright boards, a strip of plaster under the beam, latticed windows, a stone foot */
    b += S; band('T', S); f('#5e4a3a', 0, b, PW, S);
    for (let a = 0; a < PW; a += 21.33) { const t = R(); f('rgba(' + (t < 0.5 ? '0,0,0' : '255,225,190') + ',' + (0.02 + 0.09 * R()).toFixed(3) + ')', a, b, 21, S); f('rgba(20,12,6,0.55)', a, b, 2, S); }
    speck(b, S, 900, 0.07); f('#dcd7ca', 0, b + 8, PW, 34); f('#3c2d21', 0, b, PW, 9); f('#3c2d21', 0, b + 42, PW, 9);
    for (let k = 0; k < 4; k++) { const a = k * BAY, d = k === 0; f('#3c2d21', a - 6, b, 13, S); f('#33261c', a + 24, b + 58, 208, d ? S - 76 : 104); for (const e of [a + 30, a + 131]) { glass(e, b + 64, 95, d ? S - 90 : 92); f('rgba(186,199,219,0.55)', e, b + 64, 95, d ? 70 : 92); for (let q = e + 7; q < e + 92; q += 12) f('#3a2b20', q, b + 64, 4, d ? S - 90 : 92); for (let q = b + 92; q < b + (d ? S - 30 : 150); q += 30) f('#3a2b20', e, q, 95, 3); } }
    f('#8d8980', 0, b + S - 20, PW, 20); for (let a = 0; a < PW; a += 64 + 30 * R()) f('rgba(0,0,0,0.3)', a, b + S - 20, 2, 20);

    /* H: a hotel's floor with balconies: the slab's shade, the glass behind, the solid parapet, a fin between every two rooms */
    b += S; band('H', S); f('#cfccc4', 0, b, PW, S);
    for (let k = 0; k < 2; k++) { const a = k * 512; f('#a7a49d', a, b + 8, 512, 146); f(BR, a + 34, b + 22, 444, 134); for (let i = 0; i < 4; i++) { glass(a + 40 + i * 109, b + 28, 103, 128); if (R() < 0.7) f('rgba(178,194,217,0.75)', a + 40 + i * 109, b + 28, 40 + 60 * R(), 128); } }
    fade(0, b, PW, 84, 'rgba(10,10,14,0.62)', 'rgba(10,10,14,0)');
    f('#e9e6df', 0, b + 152, PW, 80); f('#f4f2ec', 0, b + 150, PW, 6); f('rgba(0,0,0,0.2)', 0, b + 156, PW, 2); f('rgba(0,0,0,0.28)', 0, b + 222, PW, 3); for (let k = 0; k < 4; k++) f('rgba(0,0,0,0.12)', k * BAY + 127, b + 158, 2, 64);
    for (const a of [-7, 505, 1017]) { f('#dedbd3', a, b, 14, S); f('rgba(0,0,0,0.25)', a + 14, b, 4, 150); }
    stain(b + 156, 70, 26); speck(b + 150, 82, 260, 0.05);

    /* W: a hotel's floor with a window in every bay */
    b += S; band('W', S); f('#e6e3dc', 0, b, PW, S); speck(b, S, 800, 0.05);
    for (let k = 0; k < 4; k++) win(k * BAY + 36, b + 58, 184, 108, 2, k % 2 ? AL : '#a5a39e', true);
    f('rgba(0,0,0,0.16)', 0, b + 2, PW, 3); f('rgba(255,255,255,0.35)', 0, b + 5, PW, 2); stain(b + 176, 50, 20);

    /* P: a shop's front or a lobby: a plain fascia, glass between slim posts, a sliding door */
    b += S; band('P', S); f('#dcd8ce', 0, b, PW, S); speck(b, 50, 200, 0.05); f('rgba(0,0,0,0.3)', 0, b + 44, PW, 6);
    f('#77746f', 6, b + 50, PW - 12, 162);
    for (let k = 0; k < 8; k++) { const a = k * 128 + 10; glass(a, b + 56, 112, 152); if (k < 6) { f('rgba(150,168,194,0.55)', a, b + 56 + 20 * R(), 112, 26); for (let q = 0; q < 3; q++) f('rgba(28,40,58,0.55)', a + 6, b + 128 + q * 24, 100, 9); } }
    fade(6, b + 50, PW - 12, 34, 'rgba(10,12,18,0.55)', 'rgba(10,12,18,0)');
    f('#8e8a82', 0, b + S - 22, 760, 22); f('#6f6c66', 760, b + S - 6, 264, 6);

    /* R: a tiled roof: 16 rows of 28 tiles, each a wave, the lower edge of a row in the shade of its lip (4.8 m up the slope) */
    b += S; band('R', S); const rh = S / 16, tw = PW / 28, wave = [0.80, 0.93, 1.05, 1.1, 1.06, 0.97, 0.87];
    for (let r = 0; r < 16; r++) for (let c = 0; c < 28; c++) { const t = 203 + 18 * (R() - 0.5) + (R() < 0.05 ? -22 : 0); for (let q = 0; q < 7; q++) f(g(Math.min(250, t * wave[q])), c * tw + q * tw / 7, b + r * rh, tw / 7 + 0.6, rh + 0.6); }
    for (let r = 0; r < 16; r++) { f('rgba(0,0,0,0.42)', 0, b + (r + 1) * rh - 3.2, PW, 3.2); f('rgba(255,255,255,0.2)', 0, b + r * rh, PW, 2); }

    /* M: metal sheet with standing seams; C: concrete with its joints; X: plain */
    b += S; band('M', 64); f('#cbcbcb', 0, b, PW, 64); for (let a = 0; a < PW; a += 64) { f('#e4e4e4', a, b, 4, 64); f('#8b8b8b', a + 4, b, 4, 64); f(g(196 + 14 * R()), a + 8, b, 56, 64); }
    b += 64; band('C', 96); f('#cdcbc5', 0, b, PW, 96); speck(b, 96, 900, 0.08); for (let a = 0; a < PW; a += BAY) { f('rgba(0,0,0,0.32)', a, b, 3, 96); for (const [q, s] of [[52, 20], [200, 20], [52, 72], [200, 72]]) f('rgba(0,0,0,0.3)', a + q, b + s, 5, 4); } f('rgba(0,0,0,0.3)', 0, b + 93, PW, 3); stain(b, 90, 40);
    b += 96; f('#ffffff', 0, b, PW, PH - b);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    return (FAS = { tex: t, v, white: [0.5, 1 - (b + 16) / PH] });
  };

  /* a bank as cut by a road through a volcano's slope: brown earth in layers, runnels down it, angular andesite blocks (5-60 cm) in clusters where the rock comes out, their tops
     in the light and the earth under them in the shade; moss over half of it, ferns and grass hanging down the face, as on any bank in so wet a wood. 6 x 6 m, repeats both ways;
     the ground's material takes it on the steep faces (js/world-hakone.js) */
  let SKA = null;
  API.hkSkala = function () {
    if (SKA) return SKA;
    const { TAU, clamp, lerp, sstep } = API, S = 512, R = rng(4177), cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d'), img = cx.createImageData(S, S), d = img.data;
    const net = (P, Q) => {   // (value noise over a lattice of P x Q cells that wraps round)
      const L = Float32Array.from({ length: P * Q }, () => R()), kx = P / S, ky = Q / S;
      return (x, y) => { const u = x * kx, v = y * ky, i = u | 0, j = v | 0, fu = u - i, fv = v - j, a = fu * fu * (3 - 2 * fu), b = fv * fv * (3 - 2 * fv), i0 = i % P, i1 = (i + 1) % P, j0 = (j % Q) * P, j1 = ((j + 1) % Q) * P;
        return (L[i0 + j0] * (1 - a) + L[i1 + j0] * a) * (1 - b) + (L[i0 + j1] * (1 - a) + L[i1 + j1] * a) * b; }; };
    const H = new Float32Array(S * S), E = new Uint8Array(S * S), N1 = new Float32Array(S * S), TN = new Float32Array(S * S), AO = new Float32Array(S * S).fill(1);   // (height in px, 1 on a stone, the earth's tone, the stone's tone, shade)
    const big = net(5, 4), mid = net(17, 13), lay = net(4, 24), run = net(44, 4), fin = net(90, 90), gr = net(230, 230), belt = net(5, 7), ma = net(7, 9), mb = net(40, 40);
    for (let y = 0, o = 0; y < S; y++) for (let x = 0; x < S; x++, o++) {
      const m = mid(x, y), l = lay(x, y), f = fin(x, y), g = gr(x, y), rn = Math.max(0, run(x, y) - 0.58); H[o] = big(x, y) * 26 + m * 13 + l * 7 - rn * 34 + f * 4.5 + g * 2; N1[o] = 0.4 * l + 0.3 * m + 0.2 * f + 0.14 * g - rn * 0.5; }
    for (let k = 0; k < 400; k++) {   // the blocks, angular: some big, most small, in clusters
      const r = 2.5 + 31 * Math.pow(R(), 3.2), X = Math.floor(R() * S), Y = Math.floor(R() * S); if (belt(X, Y) < 0.54 + 0.12 * R()) continue;
      const n = 5 + Math.floor(R() * 3), a0 = R() * TAU, q = 0.6 + 0.35 * R(), tone = 0.66 + 0.34 * R(), gx = (R() - 0.5) * 0.7, gy = (R() - 0.35) * 0.7, m = Math.ceil(r * 1.6), sd = [];
      for (let e = 0; e < n; e++) { const a = a0 + (e + (R() - 0.5) * 0.7) * TAU / n, w = r * (0.72 + 0.34 * R()); sd.push([Math.cos(a) / w, Math.sin(a) / (w * q)]); }
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { let dd = 0; for (const e of sd) dd = Math.max(dd, i * e[0] + j * e[1]); if (dd > 1.3) continue;
        const o = ((X + i + S) % S) + ((Y + j + S) % S) * S, wob = (fin(X + i + S, Y + j + S) - 0.5) * 0.22; dd += wob;
        if (dd < 1) { E[o] = 1; TN[o] = tone; H[o] = H[o] * 0.4 + 9 + r * 0.42 * Math.min(1, (1 - dd) * 2.6) + (i * gx + j * gy) * 0.5; AO[o] = 1 - 0.3 * sstep(0.82, 1, dd); }
        else if (!E[o]) AO[o] = Math.min(AO[o], 1 - (j > 0 ? 0.5 : 0.18) * sstep(1.3, 1, dd)); }
    }
    let m0 = 0;
    for (let y = 0, o = 0; y < S; y++) for (let x = 0; x < S; x++, o++) {
      const up = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x], si = H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], sh = (E[o] ? clamp(1 + up * 0.05 + si * 0.02, 0.6, 1.14) : clamp(1 + up * 0.085 + si * 0.03, 0.45, 1.5)) * AO[o], t = N1[o];
      let c = E[o] ? [0.49 * TN[o], 0.468 * TN[o], 0.432 * TN[o]] : [lerp(0.235, 0.46, t), lerp(0.205, 0.405, t), lerp(0.168, 0.33, t)];
      const f = fin(x, y), mo = sstep(0.43, 0.58, ma(x, y) * 0.68 + mb(x, y) * 0.32 + (E[o] ? up * 0.006 - 0.05 : 0)) * 0.86; c = [lerp(c[0], 0.24 + 0.1 * f, mo), lerp(c[1], 0.285 + 0.12 * f, mo), lerp(c[2], 0.14 + 0.06 * f, mo)];
      for (let k = 0; k < 3; k++) { const v = clamp(c[k] * sh, 0, 1) * 255; d[o * 4 + k] = v; m0 += v; } d[o * 4 + 3] = 255; }
    cx.putImageData(img, 0, 0);
    /* what hangs down the face: ferns (fronds out of one point, arching out and down, leaflets on both sides) and tufts of grass, each over its own shade; drawn again over the edges */
    const wrap = (X, Y, m, fn) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { const x = X + a, y = Y + b; if (x > -m && x < S + m && y > -m && y < S + m) fn(x, y); } };
    const ink = (c, k) => `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`, line = (a, b, c, e) => { cx.beginPath(); cx.moveTo(a, b); cx.lineTo(c, e); cx.stroke(); };
    const shade = (x, y, r) => { const gd = cx.createRadialGradient(x, y, 1, x, y, r); gd.addColorStop(0, 'rgba(22,24,14,0.62)'); gd.addColorStop(1, 'rgba(22,24,14,0)'); cx.fillStyle = gd; cx.fillRect(x - r, y - r, r * 2, r * 2); };
    for (let k = 0, n = 0; k < 400 && n < 84; k++) {
      const X = R() * S, Y = R() * S, grass = n % 5 > 2; if (ma(X, Y) < 0.4 + 0.25 * R()) continue; n++;
      const L = grass ? 16 + 20 * R() : 22 + 34 * R(), m = grass ? 11 + Math.floor(R() * 7) : 7 + Math.floor(R() * 4), fr = Array.from({ length: m }, (_, i) => [((i + 0.5 + (R() - 0.5) * 0.8) / m - 0.5) * 2.5, L * (0.62 + 0.38 * R()), 0.72 + 0.42 * R(), R()]);
      wrap(X, Y, 70, (x, y) => {
        shade(x, y + L * 0.45, L * 0.95); cx.lineCap = 'round';
        for (const [a, l, br, v] of fr) {
          const at = q => [x + Math.sin(a) * l * q * (1 - 0.22 * q), y - Math.cos(a) * l * 0.12 * q + l * (0.3 * q + 0.62 * q * q)];
          if (grass) { cx.strokeStyle = ink(v < 0.2 ? [128, 118, 74] : [98, 112, 52], br); cx.lineWidth = 1.5; const p = at(0.5), e = at(1); cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(p[0], p[1] - 2, e[0], e[1]); cx.stroke(); continue; }
          const nl = Math.round(l / 2.9); cx.lineWidth = 1.7;
          for (let i = 1; i <= nl; i++) { const q = i / nl, p = at(q), o = at(q - 0.04), dx = p[0] - o[0], dy = p[1] - o[1], dl = Math.hypot(dx, dy) || 1, w = l * 0.17 * Math.pow(Math.sin(Math.PI * (0.16 + 0.82 * q)), 0.8), ux = dx / dl, uy = dy / dl;
            for (const sd of [-1, 1]) { cx.strokeStyle = ink([97, 114, 56], br * (sd * (a < 0 ? -1 : 1) > 0 ? 0.84 : 1.06)); line(p[0], p[1], p[0] - uy * sd * w + ux * w * 0.45, p[1] + ux * sd * w + uy * w * 0.45); } }
        } });
    }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    return (SKA = { tex: t, mean: m0 / (S * S * 3 * 255), cv });
  };

  /* one slope of a roof: A, B the eave, C, D the upper edge over B and A; e = their places along the eave (m), sl = its length up the slope */
  const lerp3 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  function slope(F, FT, A, B, C, D, e, sl, bnd, col, ins) {
    const V = FT.v[bnd], tiled = bnd === 'R', n = tiled ? Math.max(1, Math.ceil(sl / 4.8 - 0.12)) : 1, vt = V[0] + (V[1] - V[0]) * (tiled ? Math.min(1, sl / n / 4.8) : 1), mu = (p, q, t) => (p + (q - p) * t) / 7.28;
    for (let s = 0; s < n; s++) {
      const t0 = s / n, t1 = (s + 1) / n, a = lerp3(A, D, t0), b = lerp3(B, C, t0), c = lerp3(B, C, t1), d = lerp3(A, D, t1), ua = [mu(e[0], e[3], t0), V[0]], ub = [mu(e[1], e[2], t0), V[0]], uc = [mu(e[1], e[2], t1), vt], ud = [mu(e[0], e[3], t1), vt];
      if (s === n - 1 && Math.abs(e[2] - e[3]) < 0.02) F.triO(a, b, c, col, ins, col, col, ua, ub, uc); else F.quadO(a, b, c, d, col, ins, [ua, ub, uc, ud]);
    }
  }
  /* a whole roof on walls that end at y: L × W, h high over them; kind 0 gabled, 1 hipped, 2 hipped below and gabled above (the old inns' and
     shrines'); its eaves reach og past the gables and oe past the long walls, 0.16 m thick, with their undersides; a ridge of tiles */
  function roofOn(F, FT, P, y, L, W, h, kind, bnd, col, wall, og, oe, a) {
    const hl = L / 2, hw = W / 2, p = h / hw, t = 0.16, V = hw + oe, U = hl + (kind ? oe : og), ye = y - p * oe + t, yr = y + h + t, k = Math.hypot(1, p), edge = [col[0] * 0.62, col[1] * 0.62, col[2] * 0.62], under = [0.42, 0.38, 0.33], dn = P(0, 0, y - 3), hi = P(0, 0, y + 90), ins = P(0, 0, y);
    const eave = (A, B) => F.quadO(A, B, [B[0], B[1] - t, B[2]], [A[0], A[1] - t, A[2]], edge, ins);
    let r;
    if (!kind) {
      r = U;
      for (const s of [1, -1]) {
        const A = P(-U, s * V, ye), B = P(U, s * V, ye), C = P(U, 0, yr), D = P(-U, 0, yr), lo = (q) => [q[0], q[1] - t, q[2]];
        slope(F, FT, A, B, C, D, [-U, U, U, -U], V * k, bnd, col, dn); F.quadO(lo(A), lo(B), lo(C), lo(D), under, hi); eave(A, B); eave(B, C); eave(A, D);
      }
      for (const s of [1, -1]) F.triO(P(s * hl, hw, y), P(s * hl, -hw, y), P(s * hl, 0, y + h), wall, ins);
    } else {
      const m = kind === 1 ? 1 : 0.52, um = Math.max(0, U - V * m), vm = V * (1 - m), ym = ye + (yr - ye) * m;
      r = kind === 1 ? um : um + 0.3;
      for (const s of [1, -1]) {
        slope(F, FT, P(-U, s * V, ye), P(U, s * V, ye), P(um, s * vm, ym), P(-um, s * vm, ym), [-U, U, um, -um], V * m * k, bnd, col, dn);
        slope(F, FT, P(s * U, V, ye), P(s * U, -V, ye), P(s * um, -vm, ym), P(s * um, vm, ym), [V, -V, -vm, vm], V * m * k, bnd, col, dn);
        eave(P(-U, s * V, ye), P(U, s * V, ye)); eave(P(s * U, V, ye), P(s * U, -V, ye));
        if (kind === 2) {
          slope(F, FT, P(-r, s * vm, ym), P(r, s * vm, ym), P(r, 0, yr), P(-r, 0, yr), [-r, r, r, -r], vm * k, bnd, col, dn);
          for (const e of [1, -1]) eave(P(e * r, s * vm, ym), P(e * r, 0, yr));
          F.triO(P(s * (um - 0.12), vm, ym - 0.1), P(s * (um - 0.12), -vm, ym - 0.1), P(s * (um - 0.12), 0, yr - t), wall, ins);
        }
      }
      F.quadO(P(-U, V, ye - t), P(U, V, ye - t), P(U, -V, ye - t), P(-U, -V, ye - t), under, hi);
    }
    if (bnd === 'R' && r > 0.4) { const c = P(0, 0, yr - 0.05); box(F, c[0], c[1], c[2], 2 * r + 0.1, 0.27, 0.34, a, [col[0] * 0.7, col[1] * 0.7, col[2] * 0.7], [col[0] * 0.92, col[1] * 0.92, col[2] * 0.92], true); }
  }

  /* a flat roof over walls that end at y: a parapet h high and 0.25 m thick with a light edge, inside it, a little lower, grey concrete in strips
     with their joints */
  function flatTop(F, FT, P, y, L, W, h, col) {
    const hl = L / 2 + 0.06, hw = W / 2 + 0.06, il = hl - 0.25, iw = hw - 0.25, yt = y + h, ys = yt - Math.min(0.4, h - 0.08), mid = P(0, 0, y + h / 2), dn = P(0, 0, y - 9), n = Math.max(1, Math.round(iw / 1.6)), V = FT.v.C, dv = V[1] - V[0];
    const out = [col[0] * 0.86, col[1] * 0.86, col[2] * 0.86], cap = [Math.min(1, col[0] * 1.06), Math.min(1, col[1] * 1.06), Math.min(1, col[2] * 1.06)], inn = [col[0] * 0.66, col[1] * 0.66, col[2] * 0.66];
    for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, -1, -1, -1], [1, 1, 1, -1], [-1, -1, -1, 1]]) {
      const A = P(a * hl, b * hw, yt), B = P(c * hl, d * hw, yt), C = P(c * il, d * iw, yt), E = P(a * il, b * iw, yt), at = (q, yy) => [q[0], yy, q[2]];
      F.quadO(at(A, y), at(B, y), B, A, out, mid); F.quadO(A, B, C, E, cap, dn); F.quadO(at(E, ys), at(C, ys), C, E, inn, at(P((a + c) * hl, (b + d) * hw, 0), mid[1]));
    }
    for (let k = 0; k < n; k++) {
      const v0 = -iw + 2 * iw * k / n, v1 = -iw + 2 * iw * (k + 1) / n, q = 0.62 + 0.05 * ((k * 5) % 3), u = il / 6.4;
      F.quadO(P(-il, v0, ys), P(il, v0, ys), P(il, v1, ys), P(-il, v1, ys), [q * 0.88, q * 0.93, q], dn, [[0, V[0] + dv * 0.3], [u, V[0] + dv * 0.3], [u, V[0] + dv * 0.7], [0, V[0] + dv * 0.7]]);
    }
  }

  /* one building (HK_DATA.bld, js/world-hakone.js): o = { x, z, L, W, a, hb (OpenStreetMap's height or 0), kind, y0, y1 (the lowest and the highest
     ground under it), hr (its own random stream), front (the side towards the road: 0 +w, 1 -w, 2 +l, 3 -l), room (m from that side to the barrier
     line), yf (the ground before it), shop }. OpenStreetMap's height goes to the top of the roof, measured from the lowest ground; the number of
     floors follows it as in the 1298 buildings here that carry both (the middle ones: one floor 7.2 m, two 9.4, three 12.2, four 16.2). Returns
     { yb, blk }: the floor's height and whether it is a big block */
  const PLASTER = [[0.93, 0.95, 0.98], [0.92, 0.88, 0.79], [0.96, 0.98, 1.02], [0.7, 0.73, 0.77], [0.7, 0.6, 0.5], [0.83, 0.78, 0.69], [0.62, 0.67, 0.72]];
  const TILES = [[0.29, 0.31, 0.35], [0.31, 0.33, 0.36], [0.36, 0.37, 0.4], [0.5, 0.52, 0.55], [0.47, 0.37, 0.3]], SHEET = [[0.36, 0.4, 0.45], [0.47, 0.34, 0.29], [0.35, 0.42, 0.37], [0.52, 0.53, 0.55], [0.4, 0.33, 0.28]];
  const BLOCK = [[0.9, 0.92, 0.96], [0.88, 0.85, 0.78], [0.95, 0.98, 1.02], [0.76, 0.78, 0.82], [0.92, 0.86, 0.76]];
  // the shops, restaurants, cafes, banks and post offices within 70 m of the road (OpenStreetMap, ODbL; only the places, x, z in metres): the
  // house such a point stands in has a glazed front on the ground floor and an awning, every other one is a dwelling
  const LOKALI = [
    -45, -5, -62, 5, -42, 45, -82, 21, -53, 57, -98, 89, -71, 63, -93, 47, -114, 46, -103, 51, -78, 71, -92, 80, -85, 76, -84, 87, -123, 56, -93, 90, -100, 89, -111,
    104, -106, 99, -115, 110, -121, 117, -141, 131, -137, 130, -163, 118, -146, 154, -164, 147, -162, 147, -156, 156, -181, 135, -194, 141, -180, 161, -175, 157, -187,
    165, -158, 199, -218, 144, -209, 158, -204, 152, -196, 175, -192, 190, -236, 150, -231, 162, -221, 162, -231, 178, -225, 239, -240, 202, -264, 162, -258, 188,
    -257, 208, -254, 230, -270, 220, -263, 209, -262, 236, -293, 198, -282, 214, -301, 195, -314, 170, -309, 174, -300, 222, -324, 186, -335, 187, -327, 226, -322,
    226, -330, 206, -345, 203, -359, 209, -357, 229, -370, 209, -368, 209, -404, 275, -380, 208, -417, 264, -862, 86, -2848, -488, -2862, -483, -2872, -465, -3786,
    -951, -3796, -963, -3832, -1002, -3904, -1100, -4011, -1118, -4034, -1146, -4065, -1167, -4070, -1185, -4112, -1222, -4110, -1230, -4120, -1259, -4131, -1245,
    -4166, -1315, -4162, -1185, -4201, -1226, -4214, -1222, -4222, -1220, -4246, -1211, -4401, -994, -4598, -744, -4802, -755, -4971, -761, -5207, -646, -5086, 3481,
    -4330, 2793, -3805, 2294, -3835, 2459, -3788, 2374, -3784, 2287, -2247, 1258, -1419, 955, -1070, 733, -1018, 696, -975, 657, -560, 617, -524, 613, -228, 518, -222,
    517, 122, 416, 186, 356, 292, 189, 315, 210, 428, 142, 305, 42];
  API.hkLokal = function (x, z, L, W, a) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let k = 0; k < LOKALI.length; k += 2) { const dx = LOKALI[k] - x, dz = LOKALI[k + 1] - z; if (Math.abs(dx * c + dz * s) < L / 2 + 3 && Math.abs(-dx * s + dz * c) < W / 2 + 3) return true; }
    return false;
  };
  API.hkHisa = function (F, FT, o) {
    const { x, z, L, W, a, hb, kind, y0, y1, hr, front, room, yf, shop } = o, ca = Math.cos(a), sa = Math.sin(a), up = y1 - y0, hl = L / 2, hw = W / 2;
    const P = (u, v, y) => [x + ca * u - sa * v, y, z + sa * u + ca * v], pick = (A) => A[Math.floor(hr() * A.length)], tone = (c, d) => { const q = 1 + (hr() - 0.5) * 2 * d; return [c[0] * q, c[1] * q, c[2] * q]; };
    const uo = Math.floor(hr() * 40), k0 = Math.floor(hr() * 4), mid = P(0, 0, (y0 + y1) / 2);
    F.dUV = FT.white;
    // one wall of one floor: side s, from ya up to yc, whole bays of the band `bnd`, `st` = its floor (a whole step of the sheet: other windows lit)
    const wall = (s, ya, yc, bnd, col, st, shift) => {
      const V = FT.v[bnd], len = s < 2 ? L : W, u0 = uo + s * 3 + ((k0 + (shift || 0)) % 4) / 4, u1 = u0 + Math.max(1, Math.round(len / 1.82)) / 4;
      const A = s === 0 ? [-hl, hw] : s === 1 ? [hl, -hw] : s === 2 ? [hl, hw] : [-hl, -hw], E = s === 0 ? [hl, hw] : s === 1 ? [-hl, -hw] : s === 2 ? [hl, -hw] : [-hl, hw];
      F.quadO(P(A[0], A[1], ya), P(E[0], E[1], ya), P(E[0], E[1], yc), P(A[0], A[1], yc), col, mid, [[u0, V[0] + st], [u1, V[0] + st], [u1, V[1] + st], [u0, V[1] + st]]);
    };
    // the concrete under it, from the lowest ground up to the floor, in lifts of about two metres
    const base = (ya, yc) => { const n = Math.max(1, Math.ceil((yc - ya) / 2.3)); for (let s = 0; s < 4; s++) for (let k = 0; k < n; k++) wall(s, ya + (yc - ya) * k / n, ya + (yc - ya) * (k + 1) / n, 'C', [0.72, 0.71, 0.69], 0); };
    // a small roof along the front over the ground floor (yt = its upper edge), d deep
    const lean = (yt, d, bnd, col, inset) => {
      const s = front, E = (s < 2 ? hl : hw) - (inset || 0), Q = (e, q, y) => s === 0 ? P(e, hw + q, y) : s === 1 ? P(e, -hw - q, y) : s === 2 ? P(hl + q, e, y) : P(-hl - q, e, y), yo = yt - 0.36 * d, c2 = [col[0] * 0.62, col[1] * 0.62, col[2] * 0.62];
      const A = Q(-E, d, yo), B = Q(E, d, yo), C = Q(E, 0, yt), D = Q(-E, 0, yt), lo = (q) => [q[0], q[1] - 0.12, q[2]];
      slope(F, FT, A, B, C, D, [-E, E, E, -E], d * 1.06, bnd, col, Q(0, 0, yt - 3)); F.quadO(lo(A), lo(B), lo(C), lo(D), [0.4, 0.36, 0.32], Q(0, 0, yt + 60)); F.quadO(A, B, lo(B), lo(A), c2, Q(0, -1, yo));
      F.quadO(A, D, lo(D), lo(A), c2, Q(0, 0, yo)); F.quadO(B, C, lo(C), lo(B), c2, Q(0, 0, yo));
    };
    const deep = Math.min(0.95, room - 0.85);   // (how far a small roof may reach towards the road)
    const he = hb > 2 ? hb - up * 0.4 : 0, pitched = (q) => Math.min(3.1, W * 0.5 * q);
    // the house's own measures
    const flat = kind === 0 && (L * W > 240 || hr() < 0.07), nf = kind !== 0 ? 0 : he ? (he < 6.75 ? 1 : he < 13.5 ? 2 : 3) : hr() < 0.7 ? 2 : 1, rf = flat ? 0.5 : pitched(0.4 + 0.12 * hr()), fh = he ? Math.max(2.65, Math.min(3.2, (he - 0.3 - rf) / Math.max(1, nf))) : 2.8;
    const hu = kind === 1 ? (hb > 2 ? hb : 9 + hr() * 9) : nf * fh + 0.25 + rf;
    const top = Math.max(y0 + (hb > 2 ? hb : hu), y1 + 2.9), blk = kind === 1 || (kind === 0 && L * W > 160 && top - y0 > 11);
    let yb = y1 - Math.min(up, 0.6) * 0.5;
    if (up > 1.2) { if (blk) yb = y0 + 0.2; else if (kind === 0) yb = Math.max(y0 + 0.2, Math.min(yb, top - hu)); }
    const fy = y0 - 0.5;
    if (yb - fy > 0.2 && kind !== 4) base(fy, yb + 0.02);
    if (blk) {   // a hotel or a big building: its floors counted from the ground before its front, up and down
      const hh = up > 1.2 || kind === 0 ? top - yb : hu, yt = yb + hh, inn = hh < 13 && L < 46 && hr() < 0.45, rh = inn ? Math.min(4.2, W * 0.26) : 0.6, ye = yt - rh;
      const yg = Math.max(yb, Math.min(yf, ye - 2.9)), nu = Math.max(1, Math.round((ye - yg) / 3.5)), sh = (ye - yg) / nu, nd = Math.floor((yg - yb) / sh + 0.15);
      const dark = inn && hr() < 0.5, col = dark ? tone([1, 0.97, 0.93], 0.06) : tone(pick(BLOCK), 0.04), room2 = inn ? (dark ? 'T' : 'U') : hr() < 0.55 ? 'H' : 'W', side = inn ? room2 : hr() < 0.35 ? room2 : 'W', y00 = yg - nd * sh;
      if (y00 - yb > 0.15) base(yb, y00);
      for (let n = -nd; n < nu; n++) for (let s = 0; s < 4; s++) { const lng = s < 2 === front < 2; wall(s, yg + n * sh, yg + (n + 1) * sh, n === 0 && s === front ? (dark ? 'T' : 'P') : lng ? room2 : side, col, n + nd + 1, n && s === front ? 0 : s); }
      if (inn) { roofOn(F, FT, P, ye, L, W, rh, 2, 'R', tone(TILES[0], 0.08), dark ? [0.86, 0.83, 0.76] : [0.9, 0.87, 0.8], 0.8, 0.8, a); if (deep > 0.35) lean(yg + Math.min(3.1, sh - 0.05), deep, 'R', TILES[0], L * 0.12); }
      else {
        flatTop(F, FT, P, ye, L, W, rh, col);
        if (L * W > 250) { const c = P(L * 0.2, 0, 0); box(F, c[0], yt, c[2], Math.min(8, L * 0.25), 2.6, Math.min(6, W * 0.4), a, [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8], [0.52, 0.52, 0.51], true); }   // the lift's housing
        if (deep > 0.5) lean(yg + Math.min(3.2, sh - 0.05), Math.min(deep, 1.4), 'M', [0.55, 0.55, 0.54], L * 0.3);
      }
    } else if (kind === 2) {   // a shrine's or a temple's hall: dark timber under a heavy roof of tiles
      const hh = Math.max(3.2, Math.min(hb > 2 ? hb * 0.5 : 4, 5.4)); for (let s = 0; s < 4; s++) wall(s, yb, yb + hh, 'T', [0.92, 0.84, 0.8], 0);
      roofOn(F, FT, P, yb + hh, L, W, Math.min(5.4, W * 0.36), 2, 'R', TILES[0], [0.42, 0.32, 0.25], 1, 1.0, a);
    } else if (kind === 3) {   // a station: a long low hall
      const hh = Math.max(3.2, Math.min(hb > 2 ? hb * 0.7 : 3.8, 4.6)); for (let s = 0; s < 4; s++) wall(s, yb, yb + hh, s === front ? 'P' : 'S', [0.95, 0.91, 0.82], 0);
      roofOn(F, FT, P, yb + hh, L, W, Math.min(2.2, W * 0.2), 0, 'M', [0.4, 0.43, 0.46], [0.86, 0.82, 0.74], 0.6, 0.7, a);
    } else if (kind === 4) {   // a roof on four posts
      const hh = Math.max(2.6, Math.min(hb > 2 ? hb * 0.75 : 3, 4.4)), sheet = hr() < 0.6;
      for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = P(u * (hl - 0.3), v * (hw - 0.3), 0), gy = vrGround(q[0], q[2]); box(F, q[0], gy - 0.2, q[2], 0.2, yb + hh - gy + 0.25, 0.2, a, [0.44, 0.36, 0.29], null, true); }
      roofOn(F, FT, P, yb + hh, L, W, Math.min(1.6, W * 0.24), 0, sheet ? 'M' : 'R', tone(pick(sheet ? SHEET : TILES), 0.08), [0.44, 0.36, 0.29], 0.3, 0.35, a);
    } else if (kind === 5) {   // a shed or a garage of metal sheet
      const hh = Math.max(2.3, Math.min(hb > 2 ? hb * 0.8 : 2.6, 3.8)), col = tone(hr() < 0.5 ? [0.78, 0.8, 0.82] : [0.62, 0.53, 0.44], 0.06); for (let s = 0; s < 4; s++) wall(s, yb, yb + hh, 'M', col, 0);
      roofOn(F, FT, P, yb + hh, L, W, Math.min(1.1, W * 0.14), 0, 'M', tone(pick(SHEET), 0.08), col, 0.25, 0.3, a);
    } else {   // a house
      const timber = !flat && hr() < 0.17, col = timber ? tone([1, 0.96, 0.9], 0.1) : tone(pick(PLASTER), 0.05), ye = yb + nf * fh + 0.25, sheet = hr() < 0.4, rc = tone(pick(sheet ? SHEET : TILES), 0.09);
      for (let n = 0; n < nf; n++) for (let s = 0; s < 4; s++) {
        const ya = yb + n * fh, yc = n === nf - 1 ? ye : ya + fh, f0 = s === front, opp = (s ^ 1) === front;
        wall(s, ya, yc, timber && !(shop && f0 && !n) ? 'T' : f0 && !n ? (shop ? 'P' : 'G') : flat ? 'W' : f0 || opp ? 'U' : 'S', col, n + 1, n ? 1 : 0);
      }
      if (flat) flatTop(F, FT, P, ye, L, W, 0.5, col);
      else { const hip = hr(); roofOn(F, FT, P, ye, L, W, rf, hip < 0.5 ? 0 : hip < 0.86 ? 1 : 2, sheet ? 'M' : 'R', rc, timber ? [0.36, 0.28, 0.22] : [col[0] * 0.9, col[1] * 0.9, col[2] * 0.88], 0.42, 0.55, a); }
      if (deep > 0.3 && (shop || (nf > 1 && !flat && hr() < 0.6))) lean(yb + Math.min(2.95, fh + 0.05), shop ? deep : Math.min(deep, 0.75), shop && hr() < 0.6 ? 'M' : sheet ? 'M' : 'R', shop ? tone(pick(AWN), 0.08) : rc, 0.1);
    }
    return { yb, blk };
  };
  const AWN = [[0.78, 0.74, 0.66], [0.38, 0.44, 0.4], [0.52, 0.36, 0.3], [0.42, 0.44, 0.47]];
})();
