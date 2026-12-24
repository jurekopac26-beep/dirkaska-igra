/* =========================================================================
   WORLD — Viñales, Kuba (theme 'vinales'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style; its own
   things in S.extra. Made by tools/nova-proga.mjs (the style from tools/predogled/proge.json).
   The landmark is the mogotes, the steep limestone towers of the valley: all of it in mogotes() below, one replaceable function (a model from
   assets/landmarks/ can take its place: S.extra and S.clear are all the builder knows of it). No mural, no inscriptions, no names.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore || !World.api) return;
  const API = World.api;

  /* ---------------- the mogotes ----------------
     [x, z, r, top]: the towers' centres and radii (metres, the track's flat world: x east, z south from the start) and their tops (metres above the
     sea), measured from Copernicus GLO-30 along the race: the massif on the east side from ~47 % to ~88 % of the race (its foot 28-45 m from
     the road's centre; three towers by the road itself, their foot past the barrier at ~51 (~21 m from the centre: the barrier is 16.5 m out there), ~61 and ~68 % (~14 m), as the chase camera sees
     ~25 m to the side), the lower one on the west side from ~58 % to ~80 %; the first 600 m (the main road and the valley floor) have none. A tower: near-vertical walls of grey limestone streaked dark, with
     green on the ledges and a rounded top under forest. */
  const MOGOTES = [[21, -472, 13, 193], [141, -462, 34, 226], [61, -482, 34, 228], [21, -492, 10, 193], [111, -512, 34, 252], [21, -512, 12, 232],
    [51, -542, 34, 252], [141, -562, 34, 285], [10, -552, 15, 248], [91, -592, 34, 272], [1, -582, 12, 243], [31, -612, 34, 254], [-9, -602, 11, 243],
    [61, -662, 34, 268], [-19, -632, 14, 230], [-219, -562, 34, 186], [-29, -652, 12, 228], [1, -682, 34, 259], [-48, -668, 15, 239], [-219, -622, 34, 183],
    [31, -732, 34, 270], [-49, -702, 13, 223], [-29, -742, 34, 256], [41, -792, 34, 270], [-69, -732, 10, 222], [-19, -802, 34, 253], [-98, -754, 13, 190],
    [-219, -682, 34, 193], [-79, -802, 34, 212], [-19, -862, 34, 243], [-279, -682, 34, 215], [-219, -742, 34, 201], [-79, -862, 34, 217], [-279, -742, 34, 212],
    [-219, -792, 21, 172], [-269, -802, 34, 183], [-99, -922, 34, 182], [-329, -802, 34, 174], [-119, -982, 34, 176], [-129, -1042, 34, 177]];
  const TS_F = [0, 0.14, 0.3, 0.46, 0.6, 0.71, 0.8, 0.88, 0.94, 0.98], NEAR = 25;   // (a tower whose wall is more than NEAR metres from the road's edge: fewer rings, half the sides, no skirt)
  const TS_N = [0, 0.05, 0.1, 0.16, 0.22, 0.29, 0.36, 0.44, 0.52, 0.6, 0.66, 0.72, 0.8, 0.88, 0.94, 0.98];   // the rings' heights (share of the tower's height)
  const NS_N = 28;   // sides (every other one a corner of the tower's outline, those between them fluted a little inwards)
  const ROCK = [0.8, 0.79, 0.73], STREAK = [0.5, 0.49, 0.45], GREEN = [0.24, 0.33, 0.17], GREEN2 = [0.33, 0.4, 0.22], FOOT = [0.36, 0.38, 0.24];
  const prof = (t) => (t < 0.6 ? 1 + 0.05 * Math.sin(Math.PI * t / 0.6) : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.6) / 0.4, 2))) * 0.97 + 0.03);

  // the foot of a tower: fallen rock under scrub, a band that climbs the wall to an uneven height and runs out into the ground's own colour, so
  // the wall never meets the ground in a straight edge; it stays TAL_ROB metres off the road's edge
  const TILE = 14, TN = 40, TAL_ROB = 5;
  function talus(ctx, g, m, cx, cz, r, ang, y0, h) {
    const { gColAt } = ctx, { vrGround, lerp, TAU, rpHash } = API, UM = Math.max(1, Math.round(r * TAU / TILE)), inn = [cx, y0 - 40, cz];
    const val = (s, i) => { const u = i / 4, a = Math.floor(u), f = u - a, w = TN / 4; return lerp(rpHash(m * 53 + s, a % w), rpHash(m * 53 + s, (a + 1) % w), f * f * (3 - 2 * f)); };   // (smooth noise round the tower)
    const R = [];
    for (let i = 0; i < TN; i++) {
      const a = i / TN * TAU, ca = Math.cos(a), sa = Math.sin(a), at = (d) => [cx + ca * d, cz + sa * d];
      const gw = vrGround(...at(r * ang(a))), wall = r * ang(a) * prof(Math.max(0, Math.min(0.5, (gw - y0) / h)));
      let out = 3 + 5 * val(1, i) + 1.2 * rpHash(m * 61, i);
      for (; out > 0.4; out -= 0.4) { const [x, z] = at(wall + out), q = API.vrNear(x, z); if (q.dd > TAL_ROB) break; }
      const fl = 1 - API.sstep(0.35, 0.75, (gw - vrGround(...at(wall + 8))) / 8), sink = 2 * (1 - fl);   // (where the model's ground is itself the steep flank, the skirt goes under it)
      const up = (2.5 + 6.5 * val(2, i) + 2 * rpHash(m * 67, i)) * Math.min(1, 0.4 + out / 6) * fl, P3 = (d, y, k) => { const [x, z] = at(d), n = rpHash(m * 71 + k, i); return { x, z, y: vrGround(x, z) + y - sink, n }; };
      const V = [P3(wall * 0.95 - 0.3, up, 0), P3(wall + out * 0.3, up * (0.34 + 0.2 * rpHash(m * 73, i)), 1), P3(wall + out * 0.65, up * 0.16 * (0.5 + rpHash(m * 79, i)), 2), P3(wall + out, -0.15, 3)];
      R.push(Object.assign(V.map((v, k) => {
        const gc = gColAt(v.x, v.z), c = v.n < 0.2 && k < 3 ? [0.6, 0.59, 0.53] : v.n < 0.6 ? GREEN : GREEN2, f = k === 3 ? 1 : k === 2 ? 0.45 : 0;
        return { p: [v.x, v.y, v.z], c: [0, 1, 2].map(j => lerp(c[j] * (0.85 + 0.3 * v.n), gc[j], f)), n: k === 3 ? [0, 1, 0] : (() => { const s = k === 0 ? 0.8 : 0.6, w = (rpHash(m * 83 + k, i) - 0.5) * 0.7, nx = ca * s - sa * w, nz = sa * s + ca * w, l = Math.hypot(nx, 0.75, nz); return [nx / l, 0.75 / l, nz / l]; })() };
      }), { fl, dd: API.vrNear(...at(wall)).dd }));
    }
    for (let i = 0; i < TN; i++) for (let k = 0; k < 3; k++) {
      if (R[i].fl === 0 && R[(i + 1) % TN].fl === 0 || R[i].dd > NEAR + 15) continue;   // (under the ground, or on the far side)
      const A = R[i][k], B = R[(i + 1) % TN][k], C = R[(i + 1) % TN][k + 1], D = R[i][k + 1], u0 = i / TN * UM, u1 = (i + 1) / TN * UM, v0 = -k * 0.22, v1 = v0 - 0.22;
      g.triON(A.p, B.p, C.p, A.n, B.n, C.n, inn, A.c, B.c, C.c, [u0, v0], [u1, v0], [u1, v1]); g.triON(A.p, C.p, D.p, A.n, C.n, D.n, inn, A.c, C.c, D.c, [u0, v0], [u1, v1], [u0, v1]);
    }
    const rnd = API.rng(9000 + m), sg = ctx.scen.get(cx, cz);   // (the scrub and the fallen blocks along the foot)
    for (let i = 0; i < TN; i++) {
      const q = rpHash(m * 89, i); if (q > 0.42 || R[i].fl < 0.9 || R[i].dd > NEAR + 15) continue;
      const A = R[i][1].p, W = R[i][0].p, f = rpHash(m * 97, i) * 0.35, x = lerp(A[0], W[0], f), y = lerp(A[1], W[1], f), z = lerp(A[2], W[2], f), rr = 0.8 + 1.3 * rpHash(m * 101, i);
      if (API.vrNear(x, z).dd < TAL_ROB + rr) continue;
      if (q < 0.1) API.rock(sg, x, y + rr * 0.1, z, rr * 0.9, rr * 0.75, rr * 0.8, q * 60, STREAK, rnd, 0.35); else API.puff(sg, x, y + rr * 0.15, z, rr, 0.8, q < 0.26 ? GREEN : GREEN2, rnd, 0.45, 0.8, 1.35);
    }
  }

  function mogotes(ctx) {
    const { root, P } = ctx, ch = new API.Chunks(130, true), { vrGround, sstep, lerp, TAU, rpHash } = API, base = P.D.base;
    let n = 0;
    MOGOTES.forEach(([cx, cz, r, top], m) => {
      const near = API.vrNear(cx, cz).dd - r < NEAR, TS = near ? TS_N : TS_F, NS = near ? NS_N : NS_N / 2;
      const ph = [rpHash(m, 1) * TAU, rpHash(m, 2) * TAU, rpHash(m, 3) * TAU], ang = (a) => 1 + 0.12 * Math.sin(a * 2 + ph[0]) + 0.08 * Math.sin(a * 3 + ph[1]) + 0.05 * Math.sin(a * 5 + ph[2]);
      let y0 = 1e9; for (let i = 0; i < NS; i++) { const a = i / NS * TAU; y0 = Math.min(y0, vrGround(cx + Math.cos(a) * r, cz + Math.sin(a) * r)); }
      y0 -= 4; const h = Math.max(20, top - base - y0);
      // the grid of points (ring k, side i) and the apex
      const V = TS.map((t, k) => { const y = y0 + h * t, f = prof(t); return Array.from({ length: NS }, (_, i) => { const a = i / NS * TAU, rr = r * f * ang(a) * (1 + (k > 0 && !(i & 1) ? (rpHash(m * 31 + (k >> 1), i >> 1) - 0.5) * 0.1 : 0)) * (1 - (k > 0 ? 0.045 * rpHash(m * 47 + k, i) : 0)) * (i & 1 ? 0.985 - 0.05 * rpHash(m * 41 + (k >> 2), i) : 1);
        return [cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr]; }); });
      const apex = [cx, y0 + h, cz], K = TS.length;
      const pt = (k, i) => (k >= K ? apex : V[k][((i % NS) + NS) % NS]);
      const nrm = (k, i) => {   // smooth normal: across the ring and up the wall
        const a = pt(k, i - 1), b = pt(k, i + 1), u = pt(Math.min(k + 1, K), i), d = pt(Math.max(k - 1, 0), i);
        const tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], vx = u[0] - d[0], vy = u[1] - d[1], vz = u[2] - d[2];
        let nx = ty * vz - tz * vy, ny = tz * vx - tx * vz, nz = tx * vy - ty * vx; const p = pt(k, i);
        if (nx * (p[0] - cx) + nz * (p[2] - cz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; };
      const col = (k, i, ny) => {   // limestone with dark streaks down the wall, green on the ledges, the forest on the top, the foot in scrub
        const t = k >= K ? 1 : TS[k], s = rpHash(m * 17 + (i >> 1), 5), dark = sstep(0.55, 0.85, s) * 0.6;
        let c = [lerp(ROCK[0], STREAK[0], dark), lerp(ROCK[1], STREAK[1], dark), lerp(ROCK[2], STREAK[2], dark)];
        const g = Math.max(sstep(0.3, 0.6, ny), sstep(0.6, 0.72, t), rpHash(m * 13 + (k >> 1), i) < 0.24 ? 0.6 : 0), gc = rpHash(m, i + k) < 0.5 ? GREEN : GREEN2;
        c = [lerp(c[0], gc[0], g), lerp(c[1], gc[1], g), lerp(c[2], gc[2], g)];
        if (k === 0) c = [lerp(c[0], FOOT[0], 0.7), lerp(c[1], FOOT[1], 0.7), lerp(c[2], FOOT[2], 0.7)];
        const v = 0.92 + rpHash(m * 7 + k, i * 3) * 0.14; return [c[0] * v, c[1] * v, c[2] * v]; };
      const N = [], C = [];
      for (let k = 0; k <= K; k++) { N[k] = []; C[k] = []; for (let i = 0; i < NS; i++) { N[k][i] = k >= K ? [0, 1, 0] : nrm(k, i); C[k][i] = col(k, i, N[k][i][1]); } }
      const g = ch.get(cx, cz), inn = [cx, y0 + h * 0.4, cz], UM = Math.max(1, Math.round(r * TAU / TILE)), uv = (k, i) => [i / NS * UM, (k >= K ? h : h * TS[k]) / TILE];   // (the ground's own grain on the rock, so the wall is not one smooth face)
      for (let k = 0; k < K; k++) for (let i = 0; i < NS; i++) {
        const j = (i + 1) % NS;
        if (k + 1 < K) { g.triON(pt(k, i), pt(k + 1, i), pt(k + 1, j), N[k][i], N[k + 1][i], N[k + 1][j], inn, C[k][i], C[k + 1][i], C[k + 1][j], uv(k, i), uv(k + 1, i), uv(k + 1, i + 1));
          g.triON(pt(k, i), pt(k + 1, j), pt(k, j), N[k][i], N[k + 1][j], N[k][j], inn, C[k][i], C[k + 1][j], C[k][j], uv(k, i), uv(k + 1, i + 1), uv(k, i + 1)); }
        else g.triON(pt(k, i), apex, pt(k, j), N[k][i], [0, 1, 0], N[k][j], inn, C[k][i], C[K][0], C[k][j], uv(k, i), uv(K, i), uv(k, i + 1));
      }
      if (near) talus(ctx, g, m, cx, cz, r, ang, y0, h);
      n++;
    });
    ch.addTo(root, new THREE.MeshLambertMaterial({ map: API.vrGritTex ? API.vrGritTex() : null, vertexColors: true }), true, true);
    ctx.out.mogotes = n;   // (out.stats is made after S.extra)
  }

  World.ext.vinales = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 1717, snow: 'none',
    road: { line: 'white' },
    trees: { kinds: ['broad', 'palm'], forest: 0.2 },
    skiers: 0, nets: false, snowbanks: false, lifts: false,
    animals: [], poles: null,   // (no snow poles: it never snows in Cuba)
    clear: MOGOTES.map(([x, z, r]) => [x, z, r * 0.95]),
    extra: mogotes,
  });
})();
