/* ===================================================================================================================================
   WORLD — Isuna, Bhutan: the third phase of the realism pass (the user's answers of 23. 12. 2026 to the four questions of the second
   phase, docs/proge/isuna.md), laid over the gore world js/world-isuna.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   How: World.ext.isuna is wrapped as in js/world-isuna-potok.js: while it runs, World.gore.build gets this file's keepOut (the land
   cover, the car park's height and the ground under the bridge, all before the terrain's tiles are built) and extra (the bridge's
   meshes, in the scenery's chunks: no draw calls of their own).
   1. The road bridge over the Paro Chhu in the run-off past the finish (OSM w76821979, bridge=yes, layer=1, 70.8 m; no width, material
      nor parapet tagged): the ground under it is the valley's own (the public elevation model with the river's bed, vrFar) instead of
      the embankment, so the river runs under the road. The roadway, its heights and the collision edge are not touched: the deck is as
      wide as the run-off between the barrier lines there (an estimate: OSM has no width). Drawn, all estimated: the deck's edge
      beam, a kerb and a steel railing just outside the collision edge (no collision of their own), two wall piers on the banks.
   2. The forest as in OpenStreetMap (natural=wood, w1110361445, w1110361446 and w1110632902, clipped to the track's land cover grid and simplified
      to 2 m) instead of the land cover raster's: a 16 m cell is forest where at least two of five points in it (its middle and its
      quarters) lie in a polygon, and no longer forest outside them; built-up land, rock and water stay. Trees stand from 12 m from
      the road's middle (4 m behind the barrier line where it is 8 m out; S.trees.near, before 2.4 m).
   3. The car park by the chain bridge (OSM w1476784171; def.pulls): its plot was level with the main road (0.25 m under it), while
      the access road (def.sideRoads, heights from the public elevation model, grades within 15 percent) comes down to some 5.5 m
      lower. The plot is laid at the access road's end, so the road arrives on it. (GLO-30 itself has the plot lower still, at about
      7 m in the game's heights: a 30 m model on a steep bank, an estimate; the drivable part of the access road is not changed.)
   4. The wall by the car park: as it is (no change).
   Scenery only: no def.riverBeds, def.bridges nor def.sideRoads touched, so the driving, the physics and the barriers are unchanged.
   Data: © OpenStreetMap contributors, ODbL 1.0; Copernicus GLO-30 (README.md, »Zasluge«), 23. 12. 2026
   =================================================================================================================================== */
(function () {
  'use strict';
  const KIT = typeof World !== 'undefined' && World.isunaObcestje && World.isunaObcestje.kit;
  if (!KIT || !World.api || !World.gore || !World.ext || typeof World.ext.isuna !== 'function') return;
  const API = World.api, { clamp, vrNear, vrFar, vrWater } = API, { hash, vergeY } = KIT;
  const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---- the data: x east, z south, metres from the track's origin ----
  const WOOD = [   // natural=wood, OpenStreetMap, clipped to the land cover grid, simplified to 2 m
    [-3138, 1120, -3155.3, 1034.4, -3050.1, 803.1, -2998.1, 764, -2950.3, 654.1, -2867.2, 515.9, -2793.2, 570.7, -2774.1, 610.8, -2734.8, 633, -2678.5, 639.3, -2648.8, 636.2, -2605.3, 620.1, -2433.9, 568, -2343, 533.7, -2242.1, 531.6, -2219.8, 514.7, -2177.4, 364.7, -1852.5, 227.4, -1795.7, 257.5, -1724.5, 378.5, -1691.1, 411.2, -1621, 452.4, -1566.3, 455.6, -1534.5, 432.3, -1554.7, 402.2, -1664.6, 306.1, -1695.3, 285, -1711.8, 260.2, -1687.4, 246.4, -1633.2, 234.8, -1483.5, 269.7, -1432.6, 287.1, -1346.6, 324.1, -1240.4, 282.9, -1229.5, 250.7, -1122.4, 80.2, -805.8, -61.8, -339.3, -95, -108.4, -87.9, 141.5, 23.4, 460.5, 132.3, 572.4, 276.8, 34.4, 276.8, -163.1, 617.7, 13, 759.8, 129.6, 975.3, 445.1, 1120],   // w1110361445
    [-4192, 1120, -4192, 1056, -4187.3, 1054.4, -4153.3, 1016.4, -4105.5, 920.3, -4077.9, 855.9, -4011, 800.9, -3957.9, 762.9, -3912.3, 745, -3876.2, 762.9, -3768.9, 672.1, -3716.9, 622.4, -3654.3, 584.4, -3563, 542.2, -3471.6, 518.9, -3368.7, 498.9, -3299.6, 498.9, -3280.5, 539, -3268.8, 577, -3269.9, 604.5, -3306, 601.3, -3351.7, 591.8, -3417.5, 596, -3399.4, 637.2, -3309.2, 692.1, -3290.1, 729.1, -3299.6, 788.3, -3311.3, 816.8, -3348.5, 862.2, -3407.9, 875.9, -3473.8, 911.8, -3479.1, 941.4, -3429.2, 987.9, -3277.4, 907.6, -3170.1, 867.5, -3050.1, 803.1, -3155.3, 1034.4, -3138, 1120],   // w1110361446
    [-4192, 247.5, -4093.8, 330.9, -4115.1, 394.3, -4192, 420.5],   // w1110632902 (its eastern tip: the rest lies west of the grid; some 560 m from the bridge)
  ];
  const NEAR = 4;                           // trees from this far behind the barrier line (12 m from the road's middle where the line is 8 m out)
  const PARK = [-1419.9, 257.1];            // the car park by the chain bridge (def.pulls)
  const M0 = 4098, M1 = 4169;               // the bridge w76821979, metres of the race (its ends in OSM laid on the road's middle)
  const RAMP = 6, WIDE = 55;                // the ground under it: back to the embankment over 6 m at its ends; out to 55-75 m either side
  const PIERS = [4126, 4152];               // two wall piers, on the banks either side of the water (estimated)
  const CONC = [0.6, 0.59, 0.56], CONC2 = [0.47, 0.46, 0.44], STEEL = [0.42, 0.44, 0.46];
  const CO = World.isunaFaza3 = { stats: null };

  const inPoly = (P, x, z) => { let r = false; for (let k = 0, n = P.length, j = n - 2; k < n; j = k, k += 2) { const az = P[j + 1], bz = P[k + 1];
    if ((az > z) !== (bz > z) && x < P[j] + (P[k] - P[j]) * (z - az) / (bz - az)) r = !r; } return r; };
  const inWood = (x, z) => WOOD.some(P => inPoly(P, x, z));

  // 2. the forest: the land cover's class 1 by OSM's polygons
  function wood(P, st) {
    const L = P.L, lc = P.lc, q = L.cell / 4;
    for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) {
      const k = j * L.nx + i, c = lc[k]; if (c !== 0 && c !== 1 && c !== 2) continue;
      const x = L.x0 + (i + 0.5) * L.cell, z = L.z0 + (j + 0.5) * L.cell;
      const n = (inWood(x, z) ? 1 : 0) + (inWood(x - q, z - q) ? 1 : 0) + (inWood(x + q, z - q) ? 1 : 0) + (inWood(x - q, z + q) ? 1 : 0) + (inWood(x + q, z + q) ? 1 : 0);
      if (n >= 2) { if (c !== 1) { lc[k] = 1; st.woodOn++; } } else if (c === 1) { lc[k] = 0; st.woodOff++; }
    }
  }

  // the terrain grid is filled lazily and the shared builder has read some of it already: those cells are read again (as js/world-balea.js)
  function again(P, x0, z0, x1, z1) {
    const G = P.G, C = API.VRC; if (!G || !G.h) return;
    for (let j = Math.max(0, Math.floor((z0 - G.z0) / C)); j <= Math.min(G.nz - 1, Math.ceil((z1 - G.z0) / C)); j++)
      for (let i = Math.max(0, Math.floor((x0 - G.x0) / C)); i <= Math.min(G.nx - 1, Math.ceil((x1 - G.x0) / C)); i++) G.h[j * G.nx + i] = NaN;
  }

  // 3. the car park: its plot at the end of the access road
  function park(P, st) {
    const T = API.T, pad = (P.pads || []).find(p => Math.hypot(p.x - PARK[0], p.z - PARK[1]) < 2); if (!pad) return;
    let S = null, bd = 30;
    for (const s of T.stubs || []) { if (!s.x || !s.Y || s.n < 2) continue; const d = Math.hypot(s.x[s.n - 1] - pad.x, s.z[s.n - 1] - pad.z); if (d < bd) { bd = d; S = s; } }
    if (!S) return;
    const h = S.Y[S.n - 1] - 0.15, nn = vrNear(pad.x, pad.z);   // (the ground under a side road: 0.15 m under its surface, vrStubH)
    st.parkWas = +pad.h.toFixed(2); st.parkH = +h.toFixed(2);
    pad.h = h; if (nn.i >= 0) pad.b = clamp(nn.dd - pad.r - 4, 4, 12);   // (its bank ends 4 m outside the main road's barrier line: nothing changes inside it)
    again(P, pad.x - 30, pad.z - 30, pad.x + 30, pad.z + 30);
  }

  // 1. the bridge: the ground under it
  let BR = null;
  function bridgeFix(x, z, h) {
    const B = BR; if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return h;
    const T = API.T; let bi = -1, bd = 1e18;
    for (let i = B.i0 - 4; i <= B.i1 + 4; i++) { const dx = x - T.px[i], dz = z - T.pz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } }
    const dx = x - T.px[bi], dz = z - T.pz[bi], t = (bi - B.i0) * T.ds + dx * T.tx[bi] + dz * T.tz[bi], lat = Math.abs(dx * T.nx[bi] + dz * T.nz[bi]);
    const f = sst(0, RAMP, t) * sst(B.len, B.len - RAMP, t) * sst(WIDE + 20, WIDE, lat); if (f <= 0) return h;
    return h - Math.max(0, h - vrFar(x, z)) * f;
  }
  function bridgePrep(P, push, st) {
    const T = API.T, i0 = Math.round((T.startS + M0) / T.ds), i1 = Math.round((T.startS + M1) / T.ds); if (!(i1 < T.N - 6) || i0 < 6) return;
    BR = { i0, i1, len: (i1 - i0) * T.ds, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
    for (let i = i0; i <= i1; i++) { BR.x0 = Math.min(BR.x0, T.px[i]); BR.x1 = Math.max(BR.x1, T.px[i]); BR.z0 = Math.min(BR.z0, T.pz[i]); BR.z1 = Math.max(BR.z1, T.pz[i]);
      if ((i - i0) % 2 === 0) push(T.px[i], T.pz[i], Math.max(T.bl[i], T.br[i]) + 5); }   // (no trees through the deck)
    BR.x0 -= WIDE + 22; BR.x1 += WIDE + 22; BR.z0 -= WIDE + 22; BR.z1 += WIDE + 22;
    const was = P.hfix; P.hfix = was ? (x, z, h, dd) => bridgeFix(x, z, was(x, z, h, dd)) : bridgeFix;
    again(P, BR.x0 - 6, BR.z0 - 6, BR.x1 + 6, BR.z1 + 6); st.bridgeM = +BR.len.toFixed(1);
  }
  // a beam between two points: four faces, w wide (across, along (nx, nz)) and h high, its top at the points
  function beam(g, a, b, nx, nz, w, h, top, side) {
    const p = (q, o, y) => [q[0] + nx * o, q[1] + y, q[2] + nz * o], ins = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2, (a[2] + b[2]) / 2];
    g.quadO(p(a, -w / 2, 0), p(b, -w / 2, 0), p(b, w / 2, 0), p(a, w / 2, 0), top, ins);
    g.quadO(p(a, -w / 2, -h), p(b, -w / 2, -h), p(b, -w / 2, 0), p(a, -w / 2, 0), side, ins);
    g.quadO(p(a, w / 2, -h), p(b, w / 2, -h), p(b, w / 2, 0), p(a, w / 2, 0), side, ins);
    g.quadO(p(a, -w / 2, -h), p(b, -w / 2, -h), p(b, w / 2, -h), p(a, w / 2, -h), side, ins);
  }
  function bridge(ctx, st) {
    if (!BR) return; const T = API.T, { i0, i1 } = BR;
    for (const side of [1, -1]) {
      for (let i = i0 - 2; i < i1 + 2; i++) {
        const j = i + 1, bi = side > 0 ? T.br[i] : T.bl[i], bj = side > 0 ? T.br[j] : T.bl[j];
        const at = (k, o, y) => [T.px[k] + T.nx[k] * side * o, y, T.pz[k] + T.nz[k] * side * o];
        const yi = vergeY(T, i, side, bi - 0.75) + 0.02, yj = vergeY(T, j, side, bj - 0.75) + 0.02, nx = (T.nx[i] + T.nx[j]) / 2 * side, nz = (T.nz[i] + T.nz[j]) / 2 * side;
        const g = ctx.scen.get(T.px[i], T.pz[i]), c = 0.94 + 0.1 * hash(i, side + 11), A = CONC.map(v => v * c), B = CONC2.map(v => v * c);
        // the deck's edge: from just inside the collision edge out to the edge beam, where the builder's verge falls to the ground under the bridge
        const a0 = at(i, bi - 0.8, yi), b0 = at(j, bj - 0.8, yj), a1 = at(i, bi + 0.6, yi), b1 = at(j, bj + 0.6, yj), a2 = at(i, bi + 0.6, yi - 1.3), b2 = at(j, bj + 0.6, yj - 1.3);
        const ins = [(a0[0] + b0[0]) / 2, yi - 2, (a0[2] + b0[2]) / 2];
        g.quadO(a0, b0, b1, a1, A, ins); g.quadO(a1, b1, b2, a2, B, ins);
        if (i === i0 - 2) g.quadO(a0, a1, a2, at(i, bi - 0.8, yi - 1.3), B, [b0[0], yi - 0.6, b0[2]]);
        if (j === i1 + 2) g.quadO(b0, b1, b2, at(j, bj - 0.8, yj - 1.3), B, [a0[0], yj - 0.6, a0[2]]);
        // the kerb and the railing, outside the collision edge (posts every 2 m, two rails; 1.1 m: estimated)
        beam(g, at(i, bi + 0.4, yi + 0.22), at(j, bj + 0.4, yj + 0.22), nx, nz, 0.4, 0.22, A, B);
        beam(g, at(i, bi + 0.4, yi + 1.1), at(j, bj + 0.4, yj + 1.1), nx, nz, 0.07, 0.07, STEEL, STEEL);
        beam(g, at(i, bi + 0.4, yi + 0.68), at(j, bj + 0.4, yj + 0.68), nx, nz, 0.05, 0.05, STEEL, STEEL);
        const q = at(i, bi + 0.4, yi + 0.2); beam(g, [q[0] - T.tx[i] * 0.035, yi + 1.06, q[2] - T.tz[i] * 0.035], [q[0] + T.tx[i] * 0.035, yi + 1.06, q[2] + T.tz[i] * 0.035], nx, nz, 0.07, 0.86, STEEL, STEEL);
        st.railM += T.ds;
      }
    }
    for (const m of PIERS) {   // a wall pier under the deck, from the ground to the deck's underside; left out if it would stand in the water
      const i = Math.round((T.startS + m) / T.ds), L = T.bl[i] - 0.6, R = T.br[i] - 0.6, at = (o, y) => [T.px[i] + T.nx[i] * o, y, T.pz[i] + T.nz[i] * o];
      const a = at(-L, 0), b = at(R, 0), top = T.hy[i] - 1.4, low = Math.min(API.vrGround(a[0], a[2]), API.vrGround(b[0], b[2]), API.vrGround(T.px[i], T.pz[i])) - 1;
      const wet = (q) => { const w = vrWater(q[0], q[2]); return !!w && w.e > -1; };
      if (wet(a) || wet(b) || wet([T.px[i], 0, T.pz[i]]) || top - low < 1) continue;
      const g = ctx.scen.get(T.px[i], T.pz[i]), w = 0.6, ins = [T.px[i], (top + low) / 2, T.pz[i]], p = (q, u, y) => [q[0] + T.tx[i] * u, y, q[2] + T.tz[i] * u];
      g.quadO(p(a, -w, low), p(b, -w, low), p(b, -w, top), p(a, -w, top), CONC2, ins); g.quadO(p(a, w, low), p(b, w, low), p(b, w, top), p(a, w, top), CONC2, ins);
      g.quadO(p(a, -w, low), p(a, w, low), p(a, w, top), p(a, -w, top), CONC, ins); g.quadO(p(b, -w, low), p(b, w, low), p(b, w, top), p(b, -w, top), CONC, ins);
      st.piers++;
    }
  }

  function keepOut(push) {
    const P = API.VR, st = CO.stats = { woodOn: 0, woodOff: 0, parkWas: null, parkH: null, bridgeM: 0, railM: 0, piers: 0 }; BR = null;
    if (!P || !P.lc || !API.T) return;
    wood(P, st); park(P, st); bridgePrep(P, push, st);
  }
  function extra(ctx) { if (!ctx || !ctx.scen || !CO.stats) return; bridge(ctx, CO.stats); }

  // ---- the hook (as js/world-isuna-potok.js) ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const S2 = Object.assign({}, S, {
        trees: Object.assign({}, S.trees, { near: NEAR }),
        keepOut: (push) => { if (typeof S.keepOut === 'function') S.keepOut(push); keepOut(push); },
        extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx); return r; },
      });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
/* ===================================================================================================================================
   WORLD — Isuna, Bhutan: the ground and the roadside plants as the chase camera sees them (25. 12. 2026)
   -----------------------------------------------------------------------------------------------------------------------------------
   The chase camera looks 36 degrees down at the 5 to 80 m of road and slope ahead. Until now it met smooth colour there (the shared ground's
   grain is 8 cm a texel) with flat polygons on it. Now:
     the ground   the terrain's and the verge's own materials get a second, sharp detail picture (5 mm a texel, 2.6 m a tile, read again at
                  14 and 73 m): bare stony soil, tufts of dry grass and lying stalks, how much grass by the land's own colour and by patches,
                  the relief lit from the sun's side; no extra draw, no extra vertices;
     the plants   low thorny shrubs, tussocks of dry grass and loose stones behind the barrier line, as cut-out pictures and small stones.
   Why so: the Paro valley is a dry valley, its plant cover sparse and dried up, with barberry and rose shrubs where the forest is gone
   (Würmli 1977, »Zur Ökologie der Trockentäler Bhutans«, Erdkunde 31(1), 69-71); under the OSM woods blue pine (FAO AD103E). How many plants
   stand where, no source tells: the spread here is by the land cover (ESA WorldCover) and the slope, an estimate.
   Hashes instead of the world's rng: nothing else moves.
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.isuna !== 'function' || !World.isunaObcestje || !World.isunaObcestje.kit) return;
  const API = World.api, { clamp, rng } = API;
  const VI = World.isunaVidez = { ground: true, stats: null };

  // ---- the ground's detail picture: r the soil's grain and its stones, g the blades' brightness, b the height (the relief), a the grass (0 none, 1 a tuft's heart) ----
  const S = 512, TILE = 2.6;
  let pix = null;
  function detail() {
    if (!pix) {
      const R = rng(2512), A = new Float32Array(S * S), B = new Float32Array(S * S).fill(0.5), H = new Float32Array(S * S), C = new Float32Array(S * S);
      const val = (n, seed) => {   // value noise that wraps, n cells across
        const r = rng(seed), g = new Float32Array(n * n); for (let k = 0; k < g.length; k++) g[k] = r() - 0.5;
        const I = new Int32Array(S), F = new Float32Array(S); for (let i = 0; i < S; i++) { const f = i / S * n, q = Math.floor(f), t = f - q; I[i] = q; F[i] = t * t * (3 - 2 * t); }
        return (i, j) => { const a = I[i], b = I[j] * n, a1 = (a + 1) % n, b1 = ((I[j] + 1) % n) * n, u = F[i], v = F[j], p = g[b + a], q = g[b1 + a]; const x = p + (g[b + a1] - p) * u, y = q + (g[b1 + a1] - q) * u; return x + (y - x) * v; };
      };
      const n1 = val(5, 11), n2 = val(17, 12), n3 = val(53, 13), n4 = val(150, 14);
      for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k++) {
        const a = n1(i, j), b = n2(i, j), c = n3(i, j), d = n4(i, j);
        A[k] = 0.46 + b * 0.16 + c * 0.2 + d * 0.22 + (R() - 0.5) * 0.08; H[k] = 0.3 + a * 0.22 + b * 0.16 + c * 0.1 + d * 0.06;
      }
      const M = S - 1, at = (x, y) => ((y & M) * S) + (x & M);
      const stone = (px, py, r, tone) => { const e = 0.7 + R() * 0.5, th = R() * 6.283, ca = Math.cos(th), sa = Math.sin(th);
        for (let y = Math.floor(py - r - 2); y <= py + r + 2; y++) for (let x = Math.floor(px - r - 2); x <= px + r + 2; x++) {
          const u = x - px, v = y - py, q = Math.hypot((u * ca + v * sa) / e, (v * ca - u * sa) * e) / r, k = at(x, y);
          if (q < 1) { const s = Math.sqrt(1 - q * q); A[k] = tone * (0.86 + 0.14 * s) + (R() - 0.5) * 0.04; H[k] = Math.max(H[k], 0.3 + Math.min(0.5, r * 0.045) * s); }
          else if (q < 1.35) A[k] *= 0.74 + 0.26 * (q - 1) / 0.35;   // the shade at its foot
        } };
      for (let k = 0; k < 950; k++) stone(R() * S, R() * S, 1 + R() * 1.6, 0.42 + R() * 0.42);
      for (let k = 0; k < 170; k++) stone(R() * S, R() * S, 2.6 + R() * R() * 4.5, 0.5 + R() * 0.36);
      for (let k = 0; k < 16; k++) stone(R() * S, R() * S, 7 + R() * 7, 0.56 + R() * 0.26);
      const blade = (x, y, a, len, br, c0, c1, bend) => { for (let t = 0; t < len; t += 0.8) { a += bend; x += Math.cos(a) * 0.8; y += Math.sin(a) * 0.8; const f = t / len, c = c0 + (c1 - c0) * f, k = at(Math.round(x), Math.round(y)); if (c >= C[k]) { C[k] = c; B[k] = br * (0.72 + 0.4 * f); H[k] = Math.max(H[k], 0.34 + c * 0.5); } } };
      for (let k = 0; k < 4200; k++) blade(R() * S, R() * S, R() * 6.283, 12 + R() * 26, 0.42 + R() * 0.42, 0.12 + R() * 0.3, 0.1 + R() * 0.2, (R() - 0.5) * 0.06);   // the lying stalks
      for (let k = 0; k < 210; k++) { const x = R() * S, y = R() * S, r = 10 + R() * 20, n = 26 + r * 2.2, t = 0.8 + R() * 0.3;   // the tufts
        for (let q = 0; q < n; q++) { const a = R() * 6.283, d = R() * r * 0.3; blade(x + Math.cos(a) * d, y + Math.sin(a) * d, a + (R() - 0.5) * 0.9, r * (0.5 + R() * 0.6), (0.4 + R() * 0.42) * t, 0.72 + R() * 0.28, 0.34 + R() * 0.2, (R() - 0.5) * 0.08); } }
      pix = new Uint8Array(S * S * 4); const b8 = (v) => Math.round(clamp(v, 0, 1) * 255);
      for (let k = 0; k < S * S; k++) { pix[k * 4] = b8(A[k]); pix[k * 4 + 1] = b8(B[k]); pix[k * 4 + 2] = b8(H[k]); pix[k * 4 + 3] = b8(C[k]); }
    }
    const t = new THREE.DataTexture(pix, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  const f = (v) => v.toFixed(4);
  const HEAD = 'varying vec3 vIsP; varying float vIsD; uniform sampler2D isT;';
  // (vColor: the land's own colour. What of it is grass: its saturation; the rock and the trodden strip by the road are grey, so mostly soil and stones)
  const LOOK = (steep) => `
    float isE = 0.0;
    {
      vec2 isU = vIsP.xz * ${f(1 / TILE)};
      vec4 isC = texture2D( isT, vIsP.xz * 0.0137 + vec2( 0.31, 0.77 ) ), isB = texture2D( isT, vIsP.zx * 0.071 + isC.ab * 0.2 ), isA = texture2D( isT, isU );
      ${steep ? `if ( pkSt > 0.02 ) {
        vec3 isN = abs( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ); float isX = isN.x / ( isN.x + isN.z + 1e-4 );
        isA = mix( isA, mix( texture2D( isT, vec2( vIsP.x, vIsP.y ) * ${f(1 / TILE)} ), texture2D( isT, vec2( vIsP.z, vIsP.y ) * ${f(1 / TILE)} ), isX ), pkSt );
      }` : ''}
      float isM = max( vColor.r, max( vColor.g, vColor.b ) ), isL = dot( vColor, vec3( 0.3, 0.59, 0.11 ) ), isS = ( isM - min( vColor.r, min( vColor.g, vColor.b ) ) ) / max( isM, 0.01 );
      float isH = mix( 1.0, 0.2, smoothstep( 0.14, 0.46, isS ) ) + ( 0.42 - isC.b ) * 1.3;
      float isG = smoothstep( isH - 0.1, isH + 0.14, isA.a * 0.72 + isB.a * 0.42 );
      vec3 isO = mix( vColor, isL * vec3( 1.09, 1.0, 0.87 ), 0.85 );
      isO = mix( isO, isL * vec3( 1.03, 1.02, 0.99 ), smoothstep( 0.54, 0.74, isA.r ) * 0.85 ) * ( 0.36 + 0.92 * isA.r );
      vec3 isF = mix( isL * vec3( 1.06, 1.03, 0.93 ), vColor, 0.42 ); isF = mix( isF, isL * vec3( 1.17, 1.06, 0.84 ), smoothstep( 0.2, 0.6, isB.b ) * 0.7 ) * ( 0.3 + 1.02 * isA.g ) * ( 0.86 + 0.3 * isA.a );
      diffuseColor.rgb = diffuse * mix( isO, isF, isG ) * ( 0.84 + 0.36 * isB.b + 0.2 * ( isC.r - 0.46 ) );
      #if NUM_DIR_LIGHTS > 0
        vec3 isW = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; float isQ = length( isW.xz );
        isE = ( isA.b - texture2D( isT, isU + isW.xz / max( isQ, 1e-3 ) * 0.008 ).b ) * 1.7 * min( isQ / max( isW.y, 0.25 ), 2.0 ) * ( 1.0 - smoothstep( 30.0, 80.0, vIsD ) )${steep ? ' * ( 1.0 - pkSt )' : ''};
      #endif
    }`;
  const SUN = 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask()';
  function ground(ctx, st) {
    const grit = API.vrGritTex ? API.vrGritTex() : null, seen = new Set(), T = { value: null };
    ctx.root.traverse((o) => {
      const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || seen.has(m) || !m.isMeshLambertMaterial || !m.map) return;
      const steep = m.customProgramCacheKey && m.customProgramCacheKey() === 'pkGround2';
      if (!steep && (m.map !== grit || m.polygonOffset || m.transparent)) return;   // (the grit on the service roads' ribbons stays: js/world-isuna-obcestje.js)
      seen.add(m); if (!T.value) T.value = detail();
      const prev = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
      m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r); if (!sh.fragmentShader.includes(SUN)) return;   // (the shader changed: the ground stays as it was)
        sh.uniforms.isT = T;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIsP; varying float vIsD;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvIsP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vIsD = - mvPosition.z;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <color_fragment>', '#include <color_fragment>' + LOOK(steep))
          .replace(SUN, SUN + ' * clamp( 1.0 + isE, 0.45, 1.6 )');
      };
      m.customProgramCacheKey = () => 'isunaTla' + (steep ? 'S' : ''); m.needsUpdate = true; st.ground++;
    });
  }

  function extra(ctx) { const st = VI.stats = { ground: 0 }; if (!ctx || !ctx.root) return; if (VI.ground) ground(ctx, st); }

  // ---- the hook: outermost of Isuna's own, so that this runs after everything else of its stands ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      return build.call(this, sc, tx, op, Object.assign({}, S, { extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx); return r; } }));
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
