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
        extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx, op && op.tier != null ? op.tier : 2); return r; },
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
  const VI = World.isunaVidez = { ground: true, plants: true, pines: true, litter: true, dust: true, stats: null };

  // ---- the ground's detail picture: r the soil's grain and its stones, g the blades' brightness, b the height (the relief), a the grass (0 none, 1 a tuft's heart) ----
  const S = 512, TILE = 2.6;
  let pix = null;
  API.sync.push((other) => { if (other) pix = rockPix = levels = null; });   // (the pixels drawn here, kept for the same track again, not through the other tracks)
  function detail(an) {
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
    const t = new THREE.DataTexture(pix, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; return t;
  }
  // ---- the ground's real hue and brightness (28. 12. 2026): Sentinel-2's median of three clear November days, a 40 m grid along the road; the slopes over
  // the river are a reddish brown, the gullies left of the road greener and darker. r and b: red and blue over the luminance, k: brighter or darker ----
  // ---- barve tal: začetek (tools/isuna/barve.py: ne urejaj ročno)
  const HU = { x0: -3972, z0: -380, nx: 112, nz: 32, cell: 40,
    r: 'glqqppqqrqmjjlllmnnmnnnnnnnnmmmmmmmmmmmmnnnnnnooooooooooopppponlllllkkjjklnpsvwvuspoqsssrqrssrsttstsrrssrkhijklmbhnppqpppmjiklmmnnmlmnnnnnnnnmmmmmmmmnnnnnnnnnooooooooooopppponmllmmllkkllmoquvvspnoqrrqqqsssrsuvutrqrrrojiiiilnXbhnqrpnkiiklnoonmlmnnnnnnnnnnmmmnnnnnnonnnnnnooooooppooopppppomjilmnmmllmmnosvurooqpppqqrssqqrtuutrqrqokiiiijnqaZZhopomkmoppqrpnmmnnnnnoonnnnnnnnnoooooooonnnnnooooppooopqqqpolggjmnnlklnnopstspoqrpprssssqopssssrrrrokhhijilqsdcYakooopqsssssqmmnnnnnooonnnnnnnoooooooooooonnnoooopoooopqrqpomhfhkllkjkmpqrsspnnrrqrsttsrqoqssrrsssrmhhikmlorsffYXelopqrttttspmmnnmnoppponnnnnnooooooooooooonnoooooonnopqrrqpokhijllkiilpqrrqolmpqqrsrssrpoqssrrtutqkhkmnppqrrffZWagloqrstsssqoooonnopppommnnnooooppopponnnnnooonnoonnnoprrrqpmjjjlmmkjmoqqqpnllooorropqponprrnmqssoklprqqrrqpefcXYbfjmorrssssrrrqonoooomklnoooooopoppponnonnoonmmnoooopqrrrqpnkjklmmmmmopppomllnnnqpmmoonnpqjbcgjlmlpsttsrqoniifaXZacefjnpqrttttsqooopolklnooopopppopponnooooommnooooopqqqqrrokkmmmmmmmnoponmlllmmnonmoonmlgYYbcbbfknoprsrqonjigdYYabcaZehjmqsttsrqpppnklmoooopoppppoponnooooomllnnnoooqqqrssqmnpnmlmmmnnonmlljghihilmmlkmldRVcfeYWbeefjoppopihhfbYZZYVVaaadhlpqrrqponkklnoooopopppppooooooopolhgghjlnoqqpqrrqoppnmlklmnnmljijgdccaadiihhkleSWdhhaUTVYadghjnpgghheYWXWXZbaZYZcgknpponkikmnonnooopppppooooonnonhbcdbadimpqpqqoppppomlklmmmmlgfgebcbZYZfhgghifaeijfYUSUacbaZZehdehihcZabceghhdaZZchmnmljjlnnnnnooopppoonoooonnnldYfjhZWbinppqrpomlnlheglmnppnjhhdbcdaXXfhjhghhhkkhbVTSTYbZZaYWWZbfghfdddgjjigdccbZafjlmmmnnnnopoopqqponnnppppomjcZehifZZdlnoorrpkhjeZYcllnppomkkgcdgdYXciljiihhjhcYUVUTYaYYYYYWUXbegedeehjhffdcdcaWXbfjlnnnnoppooqrqpooooppqpnlibZdgjmjedjmmlmlmkhfZYZjnlnoonljigccffabdhjgeffehfZWVWWUXZZZXYbbUWbghgfffggeefdddcaZYYYZdilmnoqpooqrqqpponmlljhffcZehknnnomkljgfijieYZhoponnnjfdddcbcfdefgebZbdhkjecZYXVXZbaZbedWZfklkihfeeefffdbZYabaYWZdghiknpqppqqqpnkieccZYYadcghhjlmnmiggfegiheafmpsrpolgaYYbbbaZbfgcZWXcgkkfbhjgebcfgedfhiceklljhgfeedcffdcZXabddccddbZbflpqqppomhfcZbbYVVXcefdbbdfijgcccccfgfgkmqssrokgbYWYZYXVXcdYWVZfjjdYbjnmjhikjhhikkegkigfeefefdbeebbbbceffggggfaXYdjnppnkgcbbcefebYZeebYYYXZfjhdbbaabgggjmpqqpmjheaYZYXWVWabZXXbhjeXYekmmjghijkkkkkfghfdddfgffefgfddcbcfghhhijhcZaYYdilhdZYZdgffecdfgeaYYYYZhmkfbZXWXggfhkjkmnkihgdbbZXWWXabbaadigZWaeikjfdfhikmlkjfggfedeggghiigggfecbfhhiijjgdccaWYbecZVXbfhhgffhkjdZaaccbgnnjebYWXfffggefillhfeedcaZYYZaabccdedXXadghgecehijlmljgggggffgggiihfghghfeghiiijjhgggfbbcdedYadeghhiknpogZcffdYaimmkhdZaeeeeffegjjgdbbddcbaZZZabcddddcbbceffecehjjklkjggggggggghhhedeffhiiiihhhiiijiihfffefecfgghhfimprpjacgebYWYglmkhfdcbbceedehjifdbddcbaZZaabcddddddeefgfedehjjjjjkgggggggffghfcabcdgjkkjihgijjihiiheddaYadfhiigjnqrpkececbaVSbikigfebZXXabaafjkigefedcbaabbcdddddddefggggfghiijjkkggggggfffffdbbdegiklkjiffghgffgjicYYUUXZbffgghlnoomjgdccaVTZgiifcaZUSTTUVWcikkigffedcbccdeeedddddeffggggghhijjkkgggggffffeeedehijkllkjhffggeddegfcYYVUZabddefaXgjkljgdccZWXchigcWSTSSTUSRSXeijhggffeddeefffeeddddefffffggghiijjkggggggfffeeffgijjkmmkjhffgfdcbYVUVWZaXZaabbbcZRXfhiigdccaYZfkjfaWTSSSUWUQRTZfffgggfffffggggffeeeeeffffffgghiijjjggggggfffeeffghjjkmljigcegecdbSLJINVZXXYYbcaaYRTcefggedccbcimjeaYWUSTUWVRRTYceffgggggggggggggfffefffffffgghhhiiigggggggfffffghhijklkiieadfbbcbQMJEGOQORYaddZXVPRbddfffedccdfjidbZXVSTUVVUUXacdefggggggggggggggffffffffffgggghhhgggggggggfffgghijjjjjihcZcZYZbaVRMECLMIRbedcXVTOQadefgfedccdeefdcaXWUTTUVVWYZacdefggggggggggggggggfffffffgggggggggggggggggggghiijjjjjihecYWXZfheXNGCJMHPZdbYURRRVZbdffffeddeeeedcaYXVUUUVVWXYabdefgggggggggggggggggggggggggggggggggggggggggghhijjjjjihgfdYXYbjllfVPKJLFJTZYURONUXYacefffeddeeeedcaYXVVUUVVVWXZacefggggggggggggggggggggggggggggggg',
    b: 'kljjjihhhiigddgihgghhhhhhhhhhhiiiiiiiiiijjjjkkkkkkkjjkkkkkjjjihhghhhiikloponkihghjmmjiiijkjjigfeefghhggghiihhiiiikkjjihiiihgefhhggijihhhhhgghhhiiiiiiiiiijjjkkkkkkkkkkkkkkjjjihhggfghiknpppoljhgilnmjijkkkihhhgfefghhgfghihhijiifjlkjiiihhhhggggghjjihhhhgggghhhhiiiiiiiijjjkkkkkkkjjjjkkkjjjiihgeeefhknppppnkhhknljjjkkkihhiihgfgghhggghgghijiggijlkjiiiiihghgggijiihihggggghhhhhhhhhiiiijjkkkkkkkjijjkkjjjjjihfeeefikmnmmnmjhjmmjijjjjihhhjjhhghhgggghgffgjjhgjjijlkjjjihhhhhhiiihhiihfgggghhhhhhhhhhiiijjkkkkkkkjjjkkkjjjjjjigfefhjkmmkkkjiilomihiiihggghiihiiihgffghffghjjhgijjillkkjiihhhhhiihghihfeefghhhhhhhhhhhhiijjkkkkjkkjjkllkjkjjjihhggijkmoomkkjhhkmlihihhggfgghhhhiihffghigghhihhgfgiikmlkkkjiiiihhgghhhgffffghhhggghhhhhhhhijklkkjjklkklllkkjjiihhhijkmnppnkkkighijiiihhihffghhhhhhggghjihhhhihhhefiijlkklmkjjiiihhhhhhgffffhihgggghhhhhhhhijklkjjkllkkklllkjiihhhhiklnooonkjkhffghiiihillhfghhhhhihghijiihhhijjjghkkjjiimoljjjiiiihhhhggffgiihggggghhiihhhijjkkkkkllkjjkkkjiihhgghikmnnnnmkijhefhhiiihikkihhhigefhhijkjjjihhhjlmiikkkjjkmmkkkjkjiihhhhggghijiggggghghhihhhijkjjjjkkkjjijkjjihhggghjlmmmmnmkjjihhhhiiiihhhhhhhigaZcgjmqnlmljhgikkhijjllnonkilmlnmljiiihhiiiiihgggghhgghhhhhijkjiijjkkkjijjjihgghhhiklllkkmmkkjiiggghhhhhhjiiihigcbdghhkllllkihiihfhhhjnppmkklonpponlkjjiiiiiigfggghhgghhhhhijjiiijkmlkjikkihgfefhijkjjkkklkjjijjhgghhhgggmiijjihgghgeaXVWcfhijjiiffgghlnlllmnmkloqqokjjjiiiihgffggghgghhghiijjihijmnkighlnkgfecdgilnjijkjkjjiijjihhhiigffifjjkkjjiigbWTUVYbcfhijjeegjkopnmllmmllorqokiklkkjihgggggggggggghiiijihikmmkighkmmhfebbdhmokkmkijjjihiiiiijjjhffjikjjjjjiheaUWZbddcdddgiddgjlpsokklmnnorssnlmonmmkjiihhgfggghghhijjjkjiklnnlihjjijhfdbcgikllooljijiihhiiiijjhhgilljiiihhihebXZcefeedZXacccehimqnjknnopqstusooppqrnllkjhgfggghhijkkkllklnnnnjghijiihggfilljjlqqlihhhhhhiiiiggffgkmkgeeefijjhdbcdeeegfbZaacceffillklnnoprsuwysomnrspmnnljhggggijklmmnnlknqqolhhhhhhhgggiknmigionkhggghhhhgffdeeegkmfbZadhjigdfffggggihgfffedeeegilmmmnoqtuuxytpopponlnomkihhhijklmonmkihmrrnjiiihfffgggklkjifhkkjhfffghihfbcffeefhiaXWbhiifbcggghiiiiiijjjffddfhjmoooppquwvsnmkmpomlklnnliiiijknooomligdflnkjjjhfddfghhjlkjiqtqjigggfhiiihddggffffeaXXdhhfeefggggfghijjjkjfgfgikmoqqppnkotsmhiijmnlkkkmqokmonlnqqqomlkhedeijjkjhfddfhiijkjiiwwtlhhhhghhhiigfgggfffedbbfgfefhggfecbdfhjjkkkfghilmnopqmjjjjmpkgikkllkjkkkmommpplklonlkjkihhiiijkjiiigfgijjkjjjvwtkihhiihiijjigggggfeedeeffeeghgfeaYYacfhjkjjgghijlmnomhikkjkljgikllkijlljjkmkkkgddfgijihhijjijjkjjkjigfhijkkkjnrniiiiiiiiiijjhggfffeedeeffffgggfeZXXZbegijiighhijjlmnihjklkjjihhjkljhjmmjiijkkjhedggghggfhiihijjjijkjheghijjkjjkjihhiiiihiiiihhggfffedeefffgffffebYYabeghiiihhiijkklkiikllkjjjihijihhjmljiiiihjkjhihgfeeeghhhijjjjkkjgbeghijjjjkjihhhhhiihhiihhhggffeeeefffffffeedcccdfghhiiiiijjkkkkkklljjjjjighhhghkmmkjiihffhffggffgfeffhijjjjkkkjfbcgijkjjklljihhiijkiiiiihhhgggffffffggfffedcccddefghiijjjjkkkkkkkkjiijjjhghhgghklllkkjhgggefhhfhihhgdhjkkkkkkkjgdfijkkjhkmmkjjiiijlkiiiiihhhgggggfggggffeedccccdefghhijjjjkkkkkkkjjjijjihghhggijjklkjheeghffklijiiihdfjkkkkkkkjgfhjjjjjjlnmlkjjjiikjiiiiiihhhhhgggggggffeedccccdefgghhjjjjkkkkkkkjjjjjjihgghgghiijkkhfcZcgffknjjiiihdeiklkkkkjihhijjjklkknmlkkjjjiiiiiiiiihhhhhhgggggggffedccccdeffgghjjjjjjkkkkjjjjjiiiighhgeggghjjhgdYYefdehiiiihgcdiklkjkkjiihijjjlllknmlkkjjjjijjiiiiihhhhhhggggggggffeedddeeffgggjjjjjjjjjjjjjjiiihhhhhfeeddghjjheYXddbeikighhgcdhijjjkjjiiiiijjlllkmmlkkjjjjjjjjiiiihhhhhhggggggggffffffffffffggjjjjjjjjjjjjjjiiihhhhggfcbcfillifaXbdadhlkhgggfghiijjkjjiiiiijjkkkllllkkkjjjjjjiiiihhhhhhhgggggggggggffffffffgggjjjjjjjjjjjjjiiihhhhggggdcegjllkheabdabgllihfegghhijjkkjjiiijjjkkkllllkkkjjjjjjiiiihhhhhhhgggggggggggggggggggggg',
    k: 'fjhZQQVaaWSJEFHLRSONPPPPPPQRSTUVWWWWWWWWWWVVUUUUUVVWXYYZZaaZZXVSQNMKJHDFJORSRQRRRQQPLJLOPPOOQROLNMMORRRTWYbffdaaWegbUTXaWNHFHMQSSOLLOPPPPPPQRSTUVVWVVVUUUVVVUUUUVVWWXYZZaaaaZYWTRSSNIGDIOSUUUTTSSSSQLIKNPPQRTSPMMMMPRQQUZXaghhaWPVbecabWKEFJPUVTQMLNQQPPPPPPQQRSTUUUTSSTTUVVVVVVUUVVWXYYZaaaaYWUUaXQIEFNUWXYYWUTUUSPJJMOQRRUWVQOOOPSTSTYaVZegfTOTUTafdWOLNRTVXVSPNMPRQNOPPPPPQQRSTTSRRRSTUVVVVUSQRUUVXXYYZaaZXWUVZYQHDJQUWWXXWVUVUSPLMPRSTTWaXQRSRSUVVXaWVZXbZRTegUSdaUUXZbYWWURNMORQNLMOPQQPQQRSSSRQQRRTUVVWVTRPQTUWXYZYZaaZXWWSSRLGHLOQTVVVVVWWUTURQSTUUVYaWUXXVUVWWYXQVcUZaZcjoWNYccdddcZWVUQOPSTOLMNONPQQQQRSSSRRQQRSUVVWXUSRSUVWZaaaabaZXXYUMHHLPQRSUVWWWUTSRVYWTUUTSTVWVZbZXVWYYYTNXfZabbbeiWNZmmhedaYXWVSRTWUQPOPNNQQOQRRSTTSRQQQQTUUSVVUVXYXZddddcbbaZabWKELRTUWYZYYZWRNLLTZXVWWTPPRSVbcZWXZaaWQSYcaYWTSfhdVbsvojfZZaZWVWXXTRRRQNPRMLPQPSTTTRPPOPSUWUTUVZcbadghhfeddddedXKIPSVXabcbZaVONLKRXWVYcaRNPRVaYUVWXYWUWaaZZXWUUoopgcoxxuodXYXWZaYUTUVURSSPKNQPOQTUSOMMNORTXaZYXaddefhjjhgfffgfcTJMPRWZbdecYZUPRSQSSSTUZZUTUYfcSRWbaWSTXbcaZZaZYwtsnejx1ynbTRUYaXVWXYXVXaUNMPRPPRVWROMLMORUYcdcaabeeefhiihfggfcXNJOQSUWZdebWWUSTceZTRPPSTTUZlofTORemeZUUYaaabdcbqsqnjj09yfWWUUaZUVXXVWZdaSNNPRRSVYXURPNNQUXacccddbaYWWYdhighjfaVMMRTVUTUYZYXVTQUeeYUPLJKNQVYfjdQORaiYTQRZfcXWZbbkrojghtxmfijgaXTQRSSTXZVQOMORQRUYZZYURRRUXZbcbbefZUSQNNXgkklokdZRRVUVWUTXYYXXVOOUVRRRNKIBEWVVXVNMQUVNKKLUcbUOPTVahlheejotxxumdYWSONMQTSNMORVVRTWYZZYVSTUXYacbbbcbYWZYUQailmnmhddYZaTRRPSYZgkfaSPQNLOSSPLAAWVRPPOOQROJLNMNPNONLMOQXflu3z11urqoidfkfUKLRUVXZacZWYZYYYXWVUWYYaddbcbYabeaXXbgkllfXXcefcSQQOQdckohaSOPMKNTVRJAFYWSQOMNPOLKOQMNOMMMLLNLPVeq11wonppsqhlsoYMOUVYaXXYYacaYXXWWWXYbcaefedbYcgjeceaZciiZSYgjdTOVXTgndcfaSLJKMMNTWRAAHXUPNKJPTQORTQKKJKMLIKNMNNSZmvohkposvnppldWVVSVWSTUXabYXYXWWYabefbbbadfbbhfYYcglqkbZXhpnbOLZeisrfWSOIDEHKLKOUOAAJXSLGFQfhbRRQLGEEIKIJLLQMNTXennjjmorteaWakqjZUSSPQSWXYYZaYXacccedXTQQeqsgcSOORYinjWTWcklXLIWmttskaSLDACFGGHKONAAOVQHCKbgYNQSOKHHKNJHKMLTORUVYgooimvzofijfryttynYXVSROOTacaZcdZafbVUQNanshXQKLMPVYWPMSabdXMJUsxxxoeVNEBGIHIKNTULHQQMHKUZRJKSXUQNPSRLIJLMVUSRUagooms34nmu0wnibr86uoidXQLLTZaZbffhgZYdYOLVbYVOMRTPMQTNKQYZZYGACex31lYQLGFKMJJNSXYPOMKIJSXOHIMTXWQLOQOMKKLNVWUUbjolpuy5tjn13rgYWgy1uqnkhibPPYZXfllolceiYMJMUVSKLQUOKQTQKKQSQOAAANhquqdPHFILMIJPVZVOONKJNVQFGLPRTRLKNONNNMLMVWYbkqoekuskgfgpytgZfovtomnhdjneYcZVZbagjgeeUOOQXXNHJNTUMLSVOJNQOMAAAQcejslTHFILMJJMQROOOOOOOPLFKPRQOJIIJNQSRNLLWXZbglffjnkhbaflw3qkv2wqlnpihlnrokbUVUTXejhaTUVYffSHJPVUKGMRQORUTPJBITVbfnlTJHIKMKKKLMNOOOOOOOONORRQNHIHHNSUSOMMXYabdfghkklgXUbgn1552wqljprkkqrrtsmjdYRTbjjgXXagkgVJKSTOLLKMOPTWVPNNPNPTWdmfRLKKMLKLLMNOOOOOOOOOOPPPOLJIINRSPNNMZZbcefgggileVSVXap8_1qkhjnmdeow0yssxpaRTWbfiaVciicULJONOTRLIJMPSSNLKLKKMNPcmaPMNOMLLMNOPPOOOOOOOOOOOONMLMNONNNNNbccdfggfeegaTUekr4__xlecjpjUUfv__zhhbWWWWXXZbZZZXVRPLJLQSROLJMNNKJIHHIGGGHUpoZQRQONMNNPPPPOOONNOOOOONNMMMNNNOOONfeffgggedddcYhx3___9wkbZglbORaiv61lmibhjeaXaikRMNNOONJJOPTRPLJLJEDDDEFHEDEMgwmWUSQPOOOPQQPPPOOOOOOOONMMMMMNOOOOOhhhhhgfedddfiq29___5ulcZbbTNVbXWdggqtkpvjaWVahSIIIKNOLIKNUSRNIIGEEBAADGFDEHRicWVUTRQPPQQQQPPPOOOOOONNMMMMNNOOOOOiiiihhgeddfhlpv478-ypkcWVTOQYaQPTSTbkhhoaVXQPVOFFGJMOOKKNPRROJHHHGDAACGFEEGNUWXXWUTRQQQQQQQPPPPPPOOONMMMMNNOPPPPiiiiiihfefgkoswz145smiZSPLLPVWMRWSOQWUTXUVXNIKGCDFILNONNOONNNJIJKIDAACFFGIMQTVWXXVTSRQQQQQQPPPPPPPPOONNNNNOOPPPPiiiiiihhghjmqvy110xqlhWOJHLOQOMTWQOTVQTZVSTKEECBFKKLMMNNNNNMLKJKLIEBACFFHKMPRUWXWVTRQQQQQQQPPPPPPPPPOOOOOOOPPPPPiiiiiiiiiikosx011zvqlgaSKKKLNOPQOOPUWNOTRMLGCDFIKLLLMMNNNNNMLKJIIGFEDEEFGIKNQSUVVTSRQQQQQQPPPPPPPPPPPPPPPPPPPPPPiiiiiiiiijlptx010yupjeaVNLKJLPSTSUUTVIHKLJHECDIKKKKLLMNNONNMKJJIHGFEDEEFGHJLORTUTSRQQQQQQQPPPPPPPPPPPPPPPPPPPOOO' };
  // ---- barve tal: konec
  const HF = {}, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  for (const [n, lo, hi] of [['r', 0.9, 1.25], ['b', 0.6, 1], ['k', 0.7, 1.2]]) HF[n] = Float32Array.from(HU[n], (c) => lo + (hi - lo) * A64.indexOf(c) / 63);
  // (the last look: the game's low sun is itself warm, a grey ground shows at R/G 1.06, so the reddest slopes came out redder than measured: the red over 1.05 is taken by half)
  for (let k = 0; k < HF.r.length; k++) { const d = Math.max(0, HF.r[k] - 1.05) * 0.5; HF.r[k] -= d; HF.b[k] += 0.8 * d; }
  function hue(x, z, o) {   // [r, b, k] at (x, z), bilinear, the edge's own beyond the grid
    const fx = clamp((x - HU.x0) / HU.cell - 0.5, 0, HU.nx - 1.001), fz = clamp((z - HU.z0) / HU.cell - 0.5, 0, HU.nz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * HU.nx + i;
    const g = (F) => (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + HU.nx] * (1 - u) + F[k + HU.nx + 1] * u) * v; o[0] = g(HF.r); o[1] = g(HF.b); o[2] = g(HF.k); return o;
  }
  const f = (v) => v.toFixed(4);
  const HEAD = 'varying vec3 vIsP; varying float vIsD; uniform sampler2D isT; uniform vec4 isFd;';
  const HUE = ' varying vec4 vIsR;';   // (x: the river's gravel, yzw: hue(), the slopes' and the verge's)
  // (vColor: the land's own colour. What of it is grass: its saturation; the rock and the trodden strip by the road are grey, so mostly soil and stones)
  // (isT4: the ground's four tints. In winter the ground is painted with snow (js/render.js, seasonWorld): the satellite's hue and brightness are the bare
  // November ground's, not the snow's, and all four tints are the snow's. Uniforms, not another program: the program's key is fixed where the clouds' shadows wrap it, js/world.js)
  const TINT = [[0.985, 1, 1.04], [1.03, 1.02, 0.99], [0.98, 1.02, 0.94], [1.05, 1.02, 0.95]], SNOW = [0.995, 1, 1.01];
  // fn(winter) at the first frame and at each change of the season
  function onSeason(out, fn) { const d = out.dyn, prev = d.afterCam; let was = null; d.afterCam = (cam, car) => { if (prev) prev(cam, car); if (out.seasonKey !== was) fn((was = out.seasonKey) === 'winter'); }; }
  const LOOK = (steep, rows) => `
    float isE = 0.0;
    {
      vec3 isV = vColor.rgb;
      vec2 isU = vIsP.xz * ${f(1 / TILE)};
      vec4 isC = texture2D( isT, vIsP.xz * 0.0137 + vec2( 0.31, 0.77 ) ), isB = texture2D( isT, vIsP.zx * 0.071 + isC.ab * 0.2 ), isA = texture2D( isT, isU );
      ${steep ? `if ( pkSt > 0.02 ) {
        vec3 isN = abs( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ); float isX = isN.x / ( isN.x + isN.z + 1e-4 );
        isA = mix( isA, mix( texture2D( isT, vec2( vIsP.x, vIsP.y ) * ${f(1 / TILE)} ), texture2D( isT, vec2( vIsP.z, vIsP.y ) * ${f(1 / TILE)} ), isX ), pkSt );
      }` : ''}
      float isM = max( isV.r, max( isV.g, isV.b ) ), isL = dot( isV, vec3( 0.3, 0.59, 0.11 ) ), isS = ( isM - min( isV.r, min( isV.g, isV.b ) ) ) / max( isM, 0.01 );
      float isH = mix( 1.0, 0.2, smoothstep( 0.14, 0.46, isS ) ) + ( 0.42 - isC.b ) * 1.3;
      float isG = smoothstep( isH - 0.1, isH + 0.14, isA.a * 0.72 + isB.a * 0.42 );
${rows ? 'vec3 isO = mix( isV, isL * vec3( 1.06, 1.0, 0.89 ), 0.85 );' : `
      isL *= vIsR.w; vec3 isK3 = vec3( vIsR.y, ( 1.0 - 0.3 * vIsR.y - 0.11 * vIsR.z ) / 0.59, vIsR.z ), isO = isL * isK3 * isT4[ 0 ];`}
      isO = mix( isO, isL * ${rows ? 'vec3( 1.03, 1.02, 0.99 )' : 'isT4[ 1 ]'}, smoothstep( 0.54, 0.74, isA.r ) * 0.85 ) * ( 0.36 + 0.92 * isA.r );
      vec3 isF = ${rows ? 'mix( isL * vec3( 1.06, 1.03, 0.93 ), isV, 0.8 )' : 'isL * isK3 * isT4[ 2 ]'}; isF = mix( isF, isL * ${rows ? 'vec3( 1.13, 1.05, 0.87 )' : 'isK3 * isT4[ 3 ]'}, smoothstep( 0.2, 0.6, isB.b ) * 0.7 ) * ( 0.3 + 1.02 * isA.g ) * ( 0.86 + 0.3 * isA.a );
      vec3 isJ = mix( isO, isF, isG );${steep ? `
      isJ = mix( isJ, vec3( 0.56, 0.55, 0.51 ) * ( 0.3 + 1.0 * isA.r ), smoothstep( 0.32, 0.62, vIsR.x + ( isB.b - 0.42 ) * 0.7 + ( isC.r - 0.46 ) * 0.5 ) * step( 0.01, vIsR.x ) );` : ''}${rows ? `
      isJ = mix( isJ, isV * ( 0.4 + 0.95 * isA.g ), 0.5 ) * ( 0.62 + 0.82 * texture2D( isT, vec2( ( vIsP.x + vIsP.z ) * 0.011 + vUv.x, vUv.y * 0.125 ) ).r );
      // a harvested field from near (28. 12. 2026): the stubble in its planted lines, 0.24 m apart, bare soil and lying straw between them; a turned one has clods
      float isY = smoothstep( 0.46, 0.52, isV.r ), isZ = 1.0 - smoothstep( 9.0, 30.0, vIsD ), isI = 0.5 + 0.5 * sin( vUv.y * 26.0 + ( isB.r - 0.46 ) * 3.0 );
      float isK = smoothstep( 0.4, 0.62, isB.b * 0.6 + isC.r * 0.5 + ( isA.r - 0.46 ) * 0.5 );
      isJ = mix( isJ, vec3( 0.42, 0.385, 0.325 ) * ( 0.4 + 1.1 * isA.r ), isY * ( 0.2 + 0.62 * isK ) * ( 1.0 - 0.55 * isI * isZ ) );
      isJ *= mix( 1.0, mix( 0.78 + 0.5 * smoothstep( 0.36, 0.62, isB.r ), 0.8 + 0.36 * isI, isY ), mix( 0.35 * ( 1.0 - isY ), 1.0, isZ ) );
      isJ *= 1.0 + mix( 0.1, 0.12 * isB.g, isY ) * sin( vUv.y * 5.0 + ( isB.r - 0.46 ) * 5.0 ) * ( 1.0 - smoothstep( 60.0, 150.0, vIsD ) );   // (the rows, 1.26 m apart)
      diffuseColor.a = smoothstep( 0.36, 0.52, diffuseColor.a + ( isA.a - 0.35 ) * 0.16 + ( isB.r - 0.46 ) * 0.3 ) * step( 0.004, diffuseColor.a );` : ''}
      diffuseColor.rgb = diffuse * isJ * ( 0.84 + 0.36 * isB.b + 0.2 * ( isC.r - 0.46 ) );
      #if NUM_DIR_LIGHTS > 0
        vec3 isW = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; float isQ = length( isW.xz );
        if ( vIsD < isFd.y ) isE = ( isA.b - texture2D( isT, isU + isW.xz / max( isQ, 1e-3 ) * 0.008 ).b ) * 1.7 * min( isQ / max( isW.y, 0.25 ), 2.0 ) * ( 1.0 - smoothstep( isFd.x, isFd.y, vIsD ) )${steep ? ' * ( 1.0 - pkSt )' : ''};
      #endif
    }`;
  // NIZKA and SREDNJA (29. 12. 2026, docs/proge/isuna.md): the same ground for less. Its picture is read without anisotropy (up to four look-ups for each of the five), the two
  // reliefs of light and shade, already flat from the driver's distance, end sooner (isFd: ours from x to y, the shared ground's from z to w metres; VISOKA: as before), and
  // the land is drawn after everything that stands before it (renderOrder), so what the road, the cars and the plants cover is not shaded at all
  const FADE = [[20, 50, 35, 60], [20, 50, 35, 60], [30, 80, 1e6, 2e6]], PKE = 'pkE = ( pkT.g -';
  const SUN = 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask()';
  function ground(ctx, st, tier) {
    const isT4 = { value: TINT.map((c) => new THREE.Vector3(...c)) }, isSn = { value: 0 }, grit = API.vrGritTex ? API.vrGritTex() : null, seen = new Set(), T = { value: null }, isFd = { value: new THREE.Vector4(...FADE[tier]) };
    // the river's gravel: how much of it each corner of the land (a 5 m grid) has, all of it at the water, none 8 m past the bank line
    const bank = (o, steep) => { const g = o.geometry, X0 = steep ? 0 : o.position.x, Z0 = steep ? 0 : o.position.z, p = g.attributes.position; if (!p || g.attributes.isR) return; const a = new Float32Array(p.count * 4), q = [0, 0, 0];
      for (let k = 0; k < p.count; k++) { const x = p.getX(k) + X0, z = p.getZ(k) + Z0, e = steep ? API.vrWater(x, z).e : -9; hue(x, z, q); if (e > -8) a[k * 4] = clamp((e + 8) / 7, 0, 1); a[k * 4 + 1] = q[0]; a[k * 4 + 2] = q[1]; a[k * 4 + 3] = q[2]; } g.setAttribute('isR', new THREE.BufferAttribute(a, 4)); };
    ctx.root.traverse((o) => {
      const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || !m.isMeshLambertMaterial || !m.map) return;
      const pk = m.customProgramCacheKey ? m.customProgramCacheKey() : '', steep = pk === 'pkGround2'; if (steep || pk === 'isunaTlaS') bank(o, true); else if (pk === 'isunaTla') bank(o); if (tier < 2 && !m.transparent && (steep || seen.has(m) || /^isunaTla/.test(pk))) o.renderOrder = 1; if (seen.has(m)) return;
      const rows = !!m.userData.njive; if (!steep && !rows && (m.map !== grit || m.polygonOffset || m.transparent)) return;   // (the grit on the service roads' ribbons stays: js/world-isuna-obcestje.js)
      if (!steep && !rows) bank(o); if (tier < 2 && !m.transparent) o.renderOrder = 1; seen.add(m); if (!T.value) ctx.out.ownTex.push(T.value = detail(tier < 2 ? 1 : 4));   // (freed with the track: js/render.js)
      const prev = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
      m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r); if (!sh.fragmentShader.includes(SUN)) return;   // (the shader changed: the ground stays as it was)
        sh.uniforms.isT = T; sh.uniforms.isFd = isFd; if (!rows) { sh.uniforms.isT4 = isT4; sh.uniforms.isSn = isSn; }
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIsP; varying float vIsD;' + (rows ? '' : '\nattribute vec4 isR; uniform float isSn;' + HUE))
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + (steep ? '' : '\nobjectNormal = normalize( mix( objectNormal, vec3( 0.0, 1.0, 0.0 ), 0.6 ) );'))   // (the verge: its ditch is a shallow, worn one, no dark line)
          .replace('#include <project_vertex>', '#include <project_vertex>\nvIsP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vIsD = - mvPosition.z;' + (rows ? '' : ' vIsR = vec4( isR.x, mix( isR.yzw, vec3( 1.0 ), isSn ) );'));
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + (rows ? '' : HUE + ' uniform vec3 isT4[ 4 ];')).replace('#include <color_fragment>', '#include <color_fragment>' + LOOK(steep, rows))
          .replace(PKE, 'if ( vIsD < isFd.w ) pkE = ( 1.0 - smoothstep( isFd.z, isFd.w, vIsD ) ) * ( pkT.g -')
          .replace(SUN, SUN + ' * clamp( 1.0 + isE, 0.45, 1.6 )');
      };
      m.customProgramCacheKey = () => 'isunaTla' + (steep ? 'S' : rows ? 'N' : ''); m.needsUpdate = true; st.ground++;
    });
    onSeason(ctx.out, (w) => { isSn.value = w ? 1 : 0; isT4.value.forEach((v, k) => v.set(...(w ? SNOW : TINT[k]))); });
  }

  // ---- the plants' picture, 4 x 2 cells of 256 texels: two thorny shrubs from the side and from above; a tussock, a row of small tufts, a tussock from above, stone ----
  const AW = 1024, AH = 512, AC = 256, CUT = 0.42, TAU = Math.PI * 2, K = World.isunaObcestje.kit, { hash, patch, vergeY } = K;
  const CELL = { s0: [0, 0], s1: [1, 0], t0: [2, 0], t1: [3, 0], g0: [0, 1], g1: [1, 1], pb: [2, 1], st: [3, 1] };
  let levels = null;
  function plantLevels() {
    if (levels) return levels;
    const R = rng(1225), P = new Float32Array(AW * AH * 4), C2 = AC / 2; let X = 0, Y = 0;
    const cell = (c) => { X = c[0] * AC; Y = c[1] * AC; };
    const put = (x, y, c, k) => { x = Math.round(x); y = Math.round(y); if (x < 3 || y < 0 || x > AC - 4 || y > AC - 4) return; const q = ((Y + y) * AW + X + x) * 4; P[q] = c[0] * k; P[q + 1] = c[1] * k; P[q + 2] = c[2] * k; P[q + 3] = 1; };
    // a stem or a blade from (x, y) along a, turning by `bend` a texel, w0 to w1 wide, k0 to k1 bright; each(x, y, a, t, d): what grows on it
    const stem = (x, y, a, len, w0, w1, bend, c, k0, k1, each) => { for (let d = 0; d < len; d += 0.8) { a += bend * 0.8; x += Math.cos(a) * 0.8; y += Math.sin(a) * 0.8; const t = d / len, w = (w0 + (w1 - w0) * t) / 2, k = k0 + (k1 - k0) * t, nx = -Math.sin(a), ny = Math.cos(a);
      for (let u = -w; u <= w; u += 0.7) put(x + nx * u, y + ny * u, c, k * (u > 0 ? 1.06 : 0.92)); if (each) each(x, y, a, t, d); } };
    const leaf = (x, y, a, len, wid, c, k) => { const ca = Math.cos(a), sa = Math.sin(a); for (let t = 0; t <= len; t += 0.7) { const w = wid * Math.sin(Math.PI * Math.min(1, (t + 0.5) / (len + 0.7)));
      for (let u = -w; u <= w; u += 0.7) put(x + ca * t - sa * u, y + sa * t + ca * u, c, k * (u > 0 ? 1.1 : 0.88) * (0.84 + 0.24 * t / len)); } };
    const BARK = [0.42, 0.35, 0.28], LEAF = [[0.38, 0.41, 0.27], [0.44, 0.45, 0.29], [0.33, 0.37, 0.25], [0.52, 0.47, 0.32], [0.5, 0.36, 0.25]];
    const STRAW = [[0.63, 0.57, 0.46], [0.57, 0.505, 0.4], [0.69, 0.635, 0.53], [0.51, 0.48, 0.37], [0.47, 0.41, 0.33]];
    const leaves = (x, y, a, n, size, k, dry) => { for (let q = 0; q < n; q++) leaf(x, y, a + (R() - 0.5) * 3.4, size * (0.7 + R() * 0.6), size * 0.3, R() < dry ? LEAF[3 + (R() * 2 | 0)] : LEAF[R() * 3 | 0], k * (0.8 + R() * 0.4)); };
    const shrub = (stems, tall, gap, size, dry, twigs) => { for (let n = 0; n < stems; n++) {   // the far stems first, and darker
      const lean = (R() - 0.5) * 2, dim = 0.5 + 0.5 * n / stems; let last = 10 + R() * 14;
      stem(C2 + lean * 16, 1, Math.PI / 2 - lean * 0.95, tall * (0.6 + R() * 0.42) * (1 - 0.18 * Math.abs(lean)), 4.4, 1.2, -lean * 0.005 + (R() - 0.5) * 0.003, BARK, dim * 0.78, dim * 1.05, (x, y, a, t, d) => {
        if (d < last) return; last = d + gap * (0.6 + R() * 0.8); const k = dim * (0.56 + 0.54 * Math.min(1, y / 190)); if (t > 0.12) leaves(x, y, a, 4, size, k, dry);
        if (R() < twigs && t > 0.18 && t < 0.92) { const s = R() < 0.5 ? -1 : 1; let l2 = 5; stem(x, y, a + s * (0.6 + R() * 0.5), 18 + R() * 36, 1.9, 0.8, -s * 0.008, BARK, k, k, (x2, y2, a2, t2, d2) => { if (d2 < l2) return; l2 = d2 + gap * 0.8; leaves(x2, y2, a2, 3, size, k * 1.05, dry); }); } }); } };
    const above = (n, gap, size, dry) => { const p = R() * TAU; for (let q = 0; q < n; q++) { const a = R() * TAU, lobe = 0.78 + 0.18 * Math.sin(a * 3 + p) + 0.08 * Math.sin(a * 7 + p * 2), r0 = R() * 34, dim = 0.5 + 0.52 * q / n; let last = 2;
      stem(C2 + Math.cos(a) * r0, C2 + Math.sin(a) * r0, a + (R() - 0.5) * 0.7, (120 * lobe - r0) * (0.6 + R() * 0.4), 2.6, 1, (R() - 0.5) * 0.01, BARK, dim * 0.8, dim, (x, y, a2, t, d) => { if (d < last) return; last = d + gap * (0.6 + R() * 0.8); leaves(x, y, a2, 4, size, dim * (1.08 - 0.4 * Math.hypot(x - C2, y - C2) / 118), dry); }); } };
    const tuft = (x0, n, tall, foot, spread) => { for (let q = 0; q < n; q++) { const lean = (R() - 0.5) * 2, k = 0.6 + 0.48 * q / n; stem(x0 + lean * foot * (0.4 + R() * 0.6), 0, Math.PI / 2 - lean * spread * (0.5 + R() * 0.6), tall * (0.42 + R() * 0.58), 3.3, 0.9, -lean * 0.0045 + (R() - 0.5) * 0.004, STRAW[R() * 5 | 0], k * 0.58, k * 1.1); } };
    cell(CELL.s0); shrub(30, 215, 8, 9, 0.16, 0.5);
    cell(CELL.s1); shrub(22, 235, 12, 8, 0.4, 0.4);
    cell(CELL.t0); above(120, 9, 10, 0.16);
    cell(CELL.t1); above(84, 12, 9, 0.4);
    cell(CELL.g0); tuft(C2, 150, 225, 34, 0.85); for (let q = 0; q < 14; q++) { const l = (R() - 0.5) * 2; stem(C2 + l * 16, 0, Math.PI / 2 - l * 0.3, 190 + R() * 50, 1.6, 1.2, -l * 0.0016, STRAW[2], 0.7, 1, (x, y, a, t) => { if (t > 0.82) leaf(x, y, a + (R() - 0.5) * 0.9, 6, 1.3, STRAW[R() * 3 | 0], 1); }); }
    cell(CELL.g1); for (let q = 0; q < 9; q++) tuft(20 + q * 27 + (R() - 0.5) * 16, 34, 52 + R() * 44, 13, 0.8);
    cell(CELL.pb); { const PINE = [[0.37, 0.45, 0.35], [0.42, 0.5, 0.4], [0.32, 0.4, 0.31], [0.48, 0.55, 0.46]], TW = [0.42, 0.34, 0.27];   // a blue pine's bough from above, the trunk at the left edge, inside the kite pineGeo cuts out: twigs that end in tufts of long needles, light between them
      const wide = (d) => d < 176 ? 9 + 108 * Math.pow(d / 176, 0.85) : 117 * Math.pow(Math.max(0, (252 - d) / 76), 0.8), kin = (x, y, a, l) => { while (l > 8 && Math.abs(y - C2 + Math.sin(a) * l) > wide(x + Math.cos(a) * l) - 7) l -= 3; return l; };
      const spray = (x, y, a, n, len, k) => { for (let q = 0; q < n; q++) { const d = (q / (n - 1) - 0.5) * 4.7 + (R() - 0.5) * 0.45, b = a + d; stem(x, y, b, kin(x, y, b, len * (0.7 + R() * 0.45) * (1 - 0.12 * Math.abs(d)) + 4), 1.9, 0.8, d * 0.01, PINE[R() * 4 | 0], k * 0.56, k * (1.02 + R() * 0.26)); } };
      const at = [[238, C2]]; for (let q = 0; q < 900; q++) { const x = 34 + R() * 204, y = C2 + (R() - 0.5) * 220; if (Math.abs(y - C2) < wide(x) - 15 && at.every(p => Math.hypot(p[0] - x, p[1] - y) > 24)) at.push([x, y]); }
      stem(2, C2, 0, 232, 4.6, 1.8, 0, TW, 0.6, 0.9); at.sort((p, q) => p[0] + Math.abs(p[1] - C2) * 0.5 - q[0] - Math.abs(q[1] - C2) * 0.5);
      for (const [x, y] of at) { const x0 = Math.max(3, x - 12 - Math.abs(y - C2) * 0.62), a = Math.atan2(y - C2, x - x0); stem(x0, C2, a, Math.hypot(x - x0, y - C2), 2.3, 1.3, 0, TW, 0.5, 0.8); }
      for (const [x, y] of at) spray(x, y, Math.atan2(y - C2, 12 + Math.abs(y - C2) * 0.62), 21, 21, (0.68 + 0.32 * Math.min(1, x / 170)) * (0.84 + R() * 0.32)); }
    const nz = (x, y, c, q) => { const u = x / c, v = y / c, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv), a = hash(i + q, j), b = hash(i + q, j + 1); return a + (hash(i + 1 + q, j) - a) * su + (b + (hash(i + 1 + q, j + 1) - b) * su - a - (hash(i + 1 + q, j) - a) * su) * sv; };
    cell(CELL.st); for (let y = 0; y < AC; y++) for (let x = 0; x < AC; x++) {   // stone: bands, grain, a few pits
      const a = nz(x, y, 46, 7), b = nz(x, y, 13, 97), c = nz(x, y, 3.4, 197), v = 0.72 + (a - 0.5) * 0.22 + (b - 0.5) * 0.2 + (c - 0.5) * 0.24 + Math.sin(y * 0.22 + a * 9 + x * 0.03) * 0.035 - (c < 0.12 ? 0.14 : 0), q = ((Y + y) * AW + X + x) * 4;
      P[q] = v; P[q + 1] = v * 0.985; P[q + 2] = v * 0.95; P[q + 3] = 1; }
    // under the edges each cut-out's own mean colour, not black; and smaller copies which keep the share a cut-out covers (else the far plants thin out to nothing)
    const cells = Object.values(CELL).filter(c => c !== CELL.st), share = new Map();
    for (const c of cells) { let r = 0, g = 0, b = 0, n = 0; const all = (fn) => { for (let y = 0; y < AC; y++) for (let x = 0; x < AC; x++) fn(((c[1] * AC + y) * AW + c[0] * AC + x) * 4); };
      all(q => { if (P[q + 3]) { r += P[q]; g += P[q + 1]; b += P[q + 2]; n++; } }); all(q => { if (!P[q + 3]) { P[q] = r / n * 0.85; P[q + 1] = g / n * 0.85; P[q + 2] = b / n * 0.85; } }); share.set(c, n / AC / AC); }
    const out = []; let w = AW, h = AH, A = P; const up = new Map(cells.map(c => [c, 1]));
    for (let L = 0; ; L++) {
      const cs = AC >> L; if (L && cs >= 4) for (const c of cells) { const V = new Float32Array(cs * cs); for (let y = 0; y < cs; y++) for (let x = 0; x < cs; x++) V[y * cs + x] = A[((c[1] * cs + y) * w + c[0] * cs + x) * 4 + 3];
        V.sort(); up.set(c, clamp(CUT / Math.max(0.02, V[Math.max(0, Math.floor(cs * cs * (1 - share.get(c))))]), 1, 5)); }
      const D = new Uint8Array(w * h * 4), S1 = new Float32Array(8).fill(1); for (const c of cells) S1[c[1] * 4 + c[0]] = up.get(c);
      for (let y = 0, q = 0; y < h; y++) for (let x = 0; x < w; x++, q += 4) { D[q] = clamp(A[q], 0, 1) * 255; D[q + 1] = clamp(A[q + 1], 0, 1) * 255; D[q + 2] = clamp(A[q + 2], 0, 1) * 255; D[q + 3] = Math.min(1, A[q + 3] * S1[(y * 2 / h | 0) * 4 + (x * 4 / w | 0)]) * 255; }
      out.push({ data: D, width: w, height: h }); if (w === 1 && h === 1) break;
      const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), B = new Float32Array(W * H * 4);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, g = 0, b = 0, s = 0, al = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const q = (Math.min(h - 1, y * 2 + j) * w + Math.min(w - 1, x * 2 + i)) * 4, k = A[q + 3] + 0.02; r += A[q] * k; g += A[q + 1] * k; b += A[q + 2] * k; s += k; al += A[q + 3]; }
        const q = (y * W + x) * 4; B[q] = r / s; B[q + 1] = g / s; B[q + 2] = b / s; B[q + 3] = al / 4; }
      A = B; w = W; h = H;
    }
    return (levels = out);
  }
  // ---- the rock's own sharp picture (28. 12. 2026): r its tone, g its height; 4 mm a texel, 2 m a tile, it wraps: thin beds that run across, broken by joints into
  // blocks of their own tone, dark open cracks, a little pale lichen. Why so: the bedded quartzite and schist of the Paro Formation (USGS OFR 2010-1099); the size of
  // the blocks is an estimate ----
  const RS = 512; let rockPix = null;
  function rockTex() {
    if (!rockPix) {
      const R = rng(5281), n = RS, A = new Float32Array(n * n), H = new Float32Array(n * n), wave = (seed) => { const r = rng(seed), P = [1, 2, 3, 5, 8].map((k) => [k, r() * TAU, (r() - 0.5) * 2 / Math.sqrt(k)]); return (i) => { let v = 0; for (const [k, p, a] of P) v += a * Math.sin(i / n * TAU * k + p); return v; }; };
      const cells = (nx, ny, seed) => { const r = rng(seed), g = new Float32Array(nx * ny).map(() => r()); return (i, j) => { const x = i / n * nx, y = j / n * ny, a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), q = (c, d) => g[(d % ny) * nx + c % nx], t = q(a, b) + (q(a + 1, b) - q(a, b)) * su; return t + (q(a, b + 1) + (q(a + 1, b + 1) - q(a, b + 1)) * su - t) * sv; }; };
      const big = cells(6, 9, 1), mid = cells(26, 40, 2), fine = cells(120, 170, 3), lam = cells(7, 128, 4), lich = cells(17, 17, 5);
      const beds = []; for (let y = 0; y < n;) { const t = Math.min(n - y, 9 + R() * R() * 96); if (n - y - t < 9) { beds.push([y, n - y]); break; } beds.push([y, t]); y += t; }
      const B = beds.map(([y, t], k) => { const J = []; for (let x = R() * 40; x < n - 12; x += t * (1.2 + R() * 3.4) + 30) J.push([x, (R() - 0.5) * 2.4, R(), R(), R() * R() * 2.6]); return { y, t, w: wave(60 + k), tone: R(), J }; });
      const w0 = wave(50);
      for (let i = 0; i < n; i++) { const sh = w0(i) * 11; for (let j = 0; j < n; j++) {
        const y = (j + sh + (mid(i, j) - 0.5) * 16 + (big(i, j) - 0.5) * 22 + n * 2) % n; let k = 0; while (k + 1 < B.length && y >= B[k + 1].y) k++;
        const b = B[k], f = y - b.y, e = Math.min(f, b.t - f), x = i + b.w(j) * 2 + (mid(i, j) - 0.5) * 20 + (fine(i, j) - 0.5) * 4; let q = b.J.length - 1, near = 99, wd = 1; const op = clamp((mid(j, i) - 0.22) * 4, 0.3, 1);
        b.J.forEach((J, m) => { let d = x - (J[0] + J[1] * f); if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (Math.abs(d) < near) { near = Math.abs(d); wd = J[4]; } }); for (let m = 0; m < b.J.length; m++) if (x >= b.J[m][0] + b.J[m][1] * f) q = m;
        const J = b.J[q], c = Math.max(1 - clamp((e - 0.9) / 2.2, 0, 1), (1 - clamp((near - wd * 0.5) / 1.6, 0, 1)) * 0.9) * op, rim = clamp(1 - f / 7, 0, 1), o = j * n + i;   // (a crack; the lit upper lip of a bed)
        H[o] = 0.42 + J[2] * 0.3 + (f / b.t) * 0.12 + (mid(i, j) - 0.5) * 0.14 + (fine(i, j) - 0.5) * 0.12 + (lam(i, j) - 0.5) * 0.12 - c * 0.42;
        A[o] = (0.6 + (b.tone - 0.5) * 0.24 + (J[3] - 0.5) * 0.12 + (big(i, j) - 0.5) * 0.24 + (mid(i, j) - 0.5) * 0.13 + (lam(i, j) - 0.5) * 0.26 + (fine(i, j) - 0.5) * 0.18 + (R() - 0.5) * 0.06 + (lich(i, j) > 0.78 && fine(i, j) > 0.45 ? 0.13 : 0)) * (1 - c * 0.78) - rim * 0.03;
      } }
      rockPix = new Uint8Array(n * n * 4); for (let k = 0; k < n * n; k++) { rockPix[k * 4] = clamp(A[k], 0, 1) * 255; rockPix[k * 4 + 1] = clamp(H[k], 0, 1) * 255; rockPix[k * 4 + 3] = 255; }
    }
    const t = new THREE.DataTexture(rockPix, RS, RS, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  function plantMat(own, tier) {
    const L = plantLevels(), t = new THREE.DataTexture(L[0].data, AW, AH, THREE.RGBAFormat); t.mipmaps = L; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = tier < 2 ? 2 : 4; t.needsUpdate = true;
    const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, alphaTest: CUT, side: THREE.DoubleSide });
    const RT = { value: rockTex() }; if (own) own.push(RT.value);
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)/g, '( true )');   // (a leaf is lit as the ground under it, from whichever side it is seen)
      if (!sh.fragmentShader.includes(SUN)) return;
      // the stone's cell of the picture: on it the rock's sharp one, laid on by the world's metres and the face's own direction
      sh.uniforms.isK = RT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIsK;').replace('#include <project_vertex>', '#include <project_vertex>\nvIsK = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIsK; uniform sampler2D isK;\n#if __VERSION__ >= 300\n#define isTg( s, p, x, y ) textureGrad( s, p, x, y )\n#else\n#define isTg( s, p, x, y ) texture2D( s, p )\n#endif').replace('#include <color_fragment>', `#include <color_fragment>
    float isE = 0.0;
    {
      vec3 isX = dFdx( vIsK ) * 0.5, isY = dFdy( vIsK ) * 0.5;   // (before the condition: at the cell's edge the neighbouring pixels must have them too, or the picture's level is undefined)
      if ( vUv.x > 0.75 && vUv.y > 0.5 ) {   // (the stone's cell only: the rest, nearly all of it leaves and grass, needs no face's direction)
        vec3 isN = abs( cross( isX, isY ) ), isP = vIsK * 0.5; float isA = step( isN.x, isN.z ), isC = step( isN.y, 1.5 * max( isN.x, isN.z ) );
        #define isSide( q ) mix( q.xz, mix( q.zy, q.xy, isA ), isC )
        vec2 isU = isSide( isP ), isUx = isSide( isX ), isUy = isSide( isY );
        vec4 isR = isTg( isK, isU, isUx, isUy ); float isB = isTg( isK, isU + vec2( 0.006, 0.01 ), isUx, isUy ).g; diffuseColor.rgb = diffuse * vColor.rgb * ( 0.34 + 0.8 * isR.r ) * mix( vec3( 1.04, 1.0, 0.93 ), vec3( 0.97, 1.0, 1.02 ), isR.g ); isE = ( isR.g - isB ) * 1.5; }
    }`).replace(SUN, SUN + ' * clamp( 1.0 + isE, 0.5, 1.5 )');
    };
    m.customProgramCacheKey = () => 'isunaRastje'; return m;
  }

  // ---- stones: a ball cut by a few planes, so flat faces with worn edges, the lower part in the ground left out ----
  const BALL = [0, 1].map((n) => { const t = (1 + Math.sqrt(5)) / 2, unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
    const V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit);
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    if (n) { const mid = new Map(), m = (a, b) => { const k = a < b ? a * 100 + b : b * 100 + a; if (!mid.has(k)) { mid.set(k, V.length); V.push(unit([V[a][0] + V[b][0], V[a][1] + V[b][1], V[a][2] + V[b][2]])); } return mid.get(k); }; F = F.flatMap(([a, b, c]) => { const x = m(a, b), y = m(b, c), z = m(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); }
    return { V, F }; });
  const STONE = [[0.62, 0.59, 0.54], [0.7, 0.67, 0.61], [0.55, 0.54, 0.52], [0.66, 0.6, 0.52]];
  // (x, y, z) the ground's point, r its half width; h1, h2: two numbers of its own (0 to 1)
  function stoneAt(B, x, y, z, r, fine, h1, h2) {
    const M = BALL[fine ? 1 : 0], id = Math.floor(h1 * 1e6), H = (q) => hash(id, q), sy = 0.55 + 0.35 * h2, rot = h2 * TAU, ca = Math.cos(rot), sa = Math.sin(rot), N = [];
    for (let k = 0; k < 9; k++) { const a = H(k) * TAU, u = H(k + 20) * 1.7 - 0.7, c = Math.sqrt(1 - Math.min(1, u * u)); N.push([Math.cos(a) * c, u, Math.sin(a) * c, 0.58 + 0.34 * H(k + 40)]); }
    const ex = 0.8 + 0.4 * H(60), V = M.V.map((v) => { let k = 1; for (const n of N) { const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (d > n[3]) k = Math.min(k, n[3] / d); } const a = v[0] * k * ex, b = v[2] * k / ex; return [(a * ca - b * sa) * r, v[1] * k * sy * r, (a * sa + b * ca) * r]; });
    const fn = M.F.map(([a, b, c]) => { const p = V[a], q = V[b], s = V[c], ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; });
    const vn = V.map(() => [0, 0, 0]); M.F.forEach((f, i) => { for (const q of f) for (let k = 0; k < 3; k++) vn[q][k] += fn[i][k]; });
    const col = STONE[id % 4], lift = r * sy * (0.12 + 0.3 * H(61)), soft = fine ? 0.4 : 0.7;
    M.F.forEach((f, i) => { if ((V[f[0]][1] + V[f[1]][1] + V[f[2]][1]) / 3 < -lift - r * 0.1) return;
      const n = fn[i], ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]), q0 = B.p.length / 3, g = 0.94 + 0.12 * H(i + 70);
      for (const q of f) { const v = V[q], w = vn[q], l = Math.hypot(w[0], w[1], w[2]) || 1, k = g * (0.62 + 0.42 * clamp((v[1] + lift) / (r * sy), 0, 1)), nx = n[0] + w[0] / l * soft, ny = n[1] + w[1] / l * soft, nz2 = n[2] + w[2] / l * soft, nl = Math.hypot(nx, ny, nz2) || 1;
        const s = 0.44 / r, u = ay >= ax && ay >= az ? v[0] : ax >= az ? v[2] : v[0], t = ay >= ax && ay >= az ? v[2] : v[1];
        B.p.push(x + v[0], y + v[1] + lift, z + v[2]); B.n.push(nx / nl, ny / nl, nz2 / nl); B.c.push(col[0] * k * 1.14, col[1] * k * 1.14, col[2] * k * 1.14); B.u.push((3 + clamp(0.5 + u * s, 0.02, 0.98)) / 4, (1 + clamp(0.5 + t * s, 0.02, 0.98)) / 2); }
      B.i.push(q0, q0 + 1, q0 + 2); });
  }

  // ---- an outcrop (28. 12. 2026): one bank of the bedded rock (Paro Formation: quartzite, schist, marble; USGS OFR 2010-1099): two to four beds as steps up the slope,
  // each a broken face with a ledge on it, running out into the ground at both ends. Where the rock shows no open source tells: the steepest ground by the height
  // model, an estimate; the beds' tilt is assumed too ----
  const BEDS = [[0.7, 0.68, 0.63], [0.58, 0.575, 0.56], [0.62, 0.585, 0.525]];
  function crag(B, x, z, r, surf, h, light) {
    const col = BEDS[h() * 3 | 0].slice(), M = light ? 6 : 8, e = 0.4, gx = (surf(x + e, z) - surf(x - e, z)) / (2 * e), gz = (surf(x, z + e) - surf(x, z - e)) / (2 * e), g = Math.hypot(gx, gz) || 1, ux = gx / g, uz = gz / g;
    const cnt = (light || r < 1.1 ? 2 : 3) + (h() * 2 | 0), L = r * (1.4 + 0.25 * h()), D = r * (1.2 + 0.4 * h()), dip = (h() - 0.5) * 0.5, sk = (h() - 0.5) * 0.7, y0 = surf(x, z), W = [0];
    for (let k = 0; k < cnt; k++) W.push(W[k] + 0.55 + 0.9 * h());   // (thick and thin beds)
    { const q = hue(x, z, [0, 0, 0]), s = 0.84 * (0.55 + 0.45 * Math.min(1, q[2])), g3 = (1 - 0.3 * q[0] - 0.11 * q[1]) / 0.59; [q[0], g3, q[1]].forEach((v, i) => { col[i] *= s * (0.45 + 0.55 * v); }); }   // (weathered, the slope's own dust on it: not a pale patch on a dark slope)
    const tri = (a, b, c, k) => {   // (its face up and out of the slope)
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const l = Math.hypot(nx, ny, nz); if (l < 1e-6) return;
      if (ny * 0.6 < nx * ux + nz * uz) { nx = -nx; ny = -ny; nz = -nz; const s = b; b = c; c = s; const q = k[1]; k = [k[0], k[2], q]; }
      const q0 = B.p.length / 3, flat = Math.abs(ny) > 0.7 * l, e2 = 0.5, m = Math.hypot(nx, ny + e2 * l, nz) || 1; [a, b, c].forEach((p, i) => { B.p.push(p[0], p[1], p[2]); B.n.push(nx / m, (ny + e2 * l) / m, nz / m); B.c.push(col[0] * k[i], col[1] * k[i], col[2] * k[i]);
        const s = 0.24 / r, U = (p[0] - x) * -uz + (p[2] - z) * ux, V = flat ? (p[0] - x) * ux + (p[2] - z) * uz : p[1] - y0; B.u.push((3 + clamp(0.5 + U * s, 0.02, 0.98)) / 4, (1 + clamp(0.5 + V * s, 0.02, 0.98)) / 2); }); B.i.push(q0, q0 + 1, q0 + 2); };
    // the lines along the slope: for every bed its foot and its edge, then the line where the last ledge meets the ground
    const at = (s, d, up) => { const X = x - uz * s + ux * d, Z = z + ux * s + uz * d; return [X, surf(X, Z) + up, Z]; }, rows = [], S = [];
    for (let j = 0; j <= M; j++) S.push(((j / M) * 2 - 1 + (j && j < M ? (h() - 0.5) * 0.7 / M : 0)) * L);
    const line = (k) => { const c = (h() - 0.5) * 0.5 * L, a = 0.6 + 0.45 * h(), o = []; let v = 0; for (let j = 0; j <= M; j++) { if (h() < 0.4) v = (h() - 0.5) * 0.3; o.push([(W[k] / W[cnt] - 0.5) * D + v * D / cnt + (S[j] / L) * sk * r * 0.5, clamp(1.15 - Math.pow(Math.abs((S[j] - c) / (L * a)), 3), 0, 1)]); } return o; };
    for (let k = 0; k < cnt; k++) { const o = line(k), t = Math.max(0.16 * r, Math.min(g, 0.95) * D * (W[k + 1] - W[k]) / W[cnt] * (0.75 + 0.25 * h())), F = [], E = [];
      o.forEach(([d, f], j) => { const up = f <= 0.02 ? -0.12 * r : t * f * (0.95 + 0.1 * h()) + dip * S[j] * t / r * 0.6 * f; F.push(at(S[j], d - 0.05 * r, k && f > 0.02 ? 0.12 * r * f : -0.12 * r)); E.push(at(S[j], d + 0.07 * r, up)); }); rows.push([F, E]); }
    const end = line(cnt).map(([d], j) => at(S[j], d, -0.1 * r));
    rows.forEach(([F, E], k) => { const N = k + 1 < cnt ? rows[k + 1][0] : end, tone = 0.86 + 0.22 * h();
      for (let j = 0; j < M; j++) { const s = tone * (0.78 + 0.1 * h()), d = tone * (0.88 + 0.08 * h()), lo = s * 0.8, bk = d * 0.9;
        tri(F[j], F[j + 1], E[j + 1], [lo, lo, s]); tri(F[j], E[j + 1], E[j], [lo, s, s]); tri(E[j], E[j + 1], N[j + 1], [d, d, bk]); tri(E[j], N[j + 1], N[j], [d, bk, bk]); } });
  }

  // ---- a cut-out: its foot in the middle at P = { x, y, z, gx, gz } (gx, gz: the ground's fall there), w wide along (ax, az), h high, its top out by (lx, lz); only the lower `part` of the cell ----
  function card(B, P, ax, az, w, h, lx, lz, cell, flip, part, c, lo) {
    const q = B.p.length / 3, hx = ax * w / 2, hz = az * w / 2, d = P.gx * hx + P.gz * hz, a = (cell[0] + 0.012) / 4, b = (cell[0] + 0.988) / 4, u0 = flip ? b : a, u1 = flip ? a : b, v0 = (cell[1] + 0.004) / 2, v1 = (cell[1] + 0.984 * part) / 2, n = 1 / Math.hypot(P.gx, 1, P.gz), up = h * (0.25 + 0.75 * n); lx -= P.gx * up * 0.9; lz -= P.gz * up * 0.9; h = up;
    B.p.push(P.x - hx, P.y - d, P.z - hz, P.x + hx, P.y + d, P.z + hz, P.x + hx + lx, P.y + d + h, P.z + hz + lz, P.x - hx + lx, P.y - d + h, P.z - hz + lz);
    for (let k = 0; k < 4; k++) { const m = k < 2 ? lo : 1; B.n.push(-P.gx * n, n, -P.gz * n); B.c.push(c[0] * m, c[1] * m, c[2] * m); }
    B.u.push(u0, v0, u1, v0, u1, v1, u0, v1); B.i.push(q, q + 1, q + 2, q, q + 2, q + 3);
  }
  // the same plant from above: a disc of r at height h, its far side (along the road's tx, tz) higher by `tip` so that it faces the camera
  function disc(B, P, r, h, tx, tz, tip, cell, rot, c) {
    const q = B.p.length / 3, n = 1 / Math.hypot(P.gx, 1, P.gz), m = [(cell[0] + 0.5) / 4, (cell[1] + 0.5) / 2];
    for (let k = 0; k < 4; k++) { const a = rot + (k + 0.5) * TAU / 4, dx = Math.cos(a) * r * 1.414, dz = Math.sin(a) * r * 1.414;
      B.p.push(P.x + dx, P.y + h + (P.gx * dx + P.gz * dz) * 0.7 + (dx * tx + dz * tz) * tip, P.z + dz); B.n.push(-P.gx * n, n, -P.gz * n); B.c.push(c[0], c[1], c[2]);
      B.u.push(m[0] + (k === 0 || k === 3 ? 0.485 : -0.485) / 4, m[1] + (k < 2 ? 0.485 : -0.485) / 2); }
    B.i.push(q, q + 2, q + 1, q, q + 3, q + 2);
  }

  // ---- where they stand: rows along both sides; beyond the barrier line from a to b m, a place every `step` m, how likely grass and a shrub ----
  const ROWS = [[-1.75, 0.2, 0.36, 0.85, 0], [0.05, 1.9, 0.42, 0.85, 0], [0.4, 3, 0.5, 0.85, 0], [1.4, 4.6, 0.75, 0.75, 0.03], [2.8, 6.4, 1, 0.72, 0.09], [4.8, 9, 1.4, 0.7, 0.15], [8, 12, 2.3, 0.7, 0.2], [12, 18, 3, 0.7, 0.26], [18, 27, 4, 0.65, 0.3], [27, 40, 5.5, 0.6, 0.36]];
  function plants(ctx, st, tier, mat) {
    const T = API.T, { vrNear, vrGround, vrWater, vrLC, vrSlope } = API; if (!T || !T.br || !vrNear) return;
    const dens = tier >= 2 ? 1 : tier === 1 ? 0.75 : 0.5, QL = {}, SIZE = 128, M = new Map();
    const at = (x, z) => { const k = Math.floor(x / SIZE) * 4096 + Math.floor(z / SIZE); let B = M.get(k); if (!B) M.set(k, B = { p: [], n: [], c: [], u: [], i: [] }); return B; };
    const surf = (x, z) => {   // the visible surface: the verge's near the road, else the ground
      const nr = vrNear(x, z), g = vrGround(x, z); if (nr.i < 0) return g;
      const i = nr.i, side = nr.lat > 0 ? 1 : -1, o = Math.abs(nr.lat); if (o >= (side > 0 ? T.br[i] : T.bl[i]) + 1.9) return g;
      const G = T.gap && T.gap[side > 0 ? 1 : 0], v = vergeY(T, i, side, o) + nr.hn - T.hy[i];
      return G && (G[i - 1] || G[i] || G[i + 1]) ? Math.max(g, v, T.yAt(T.queryLook(x, z, i, QL)) - 0.03) : Math.max(g, v);
    };
    const onStub = (x, z, m) => {   // on a side road, or m metres beside it
      for (const S of T.stubs || []) { if (!S.x) continue;
        for (let j = 0; j + 1 < S.n; j++) { const dx = S.x[j + 1] - S.x[j], dz = S.z[j + 1] - S.z[j], t = clamp(((x - S.x[j]) * dx + (z - S.z[j]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - S.x[j] - dx * t, z - S.z[j] - dz * t) < (S.w || 2.4) + m) return true; } }
      return false; };
    const inHouse = (x, z, m) => { for (const b of ctx.blds || []) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > 30 || Math.abs(dz) > 30) continue; const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), u = Math.abs(dx * c + dz * s), v = Math.abs(dz * c - dx * s), l = Math.max(b.L, b.W) / 2 + m; if (u < l && v < l) return true; } return false; };
    const shut = (x, z, r) => ctx.excluded(x, z) || vrLC(x, z) >= 5 || vrWater(x, z).e > -0.6 - r || onStub(x, z, r + 0.5) || inHouse(x, z, r + 0.6);
    const spot = (i, side, o, along) => { const off = side * o, x = T.px[i] + T.nx[i] * off + T.tx[i] * along, z = T.pz[i] + T.nz[i] * off + T.tz[i] * along; return [x, z]; };
    const place = (x, z, sink) => { const y = surf(x, z), gx = clamp((surf(x + 0.35, z) - y) / 0.35, -1.2, 1.2), gz = clamp((surf(x, z + 0.35) - y) / 0.35, -1.2, 1.2); return { x, y: y - sink, z, gx, gz }; };
    const steep = (x, z) => { const P = place(x, z, 0); return Math.hypot(P.gx, P.gz) > 0.35; };
    const Q3 = [0, 0, 0], tone = (x, z) => { hue(x, z, Q3); return [0.65 + 0.35 * Q3[0], 0.65 + 0.35 * (1 - 0.3 * Q3[0] - 0.11 * Q3[1]) / 0.59, 0.65 + 0.35 * Q3[1]]; };
    const own = (i, j) => { let a = Math.imul(i + 11, 0x9E3779B1) ^ Math.imul(j + 7, 0x85EBCA77); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    const s0 = Math.max(4, T.startS - 90), s1 = Math.min(T.len - 4, T.finishS + 260), wave = (x, z) => patch(x * 0.55 + 300, z * 0.55 - 120);
    ROWS.forEach(([a, b, step, pg, ps], row) => { for (const side of [-1, 1]) for (let n = 0, s = s0; s < s1; s += step, n++) {
      const h = own(n * 2 + (side > 0 ? 1 : 0), row + 100), h1 = h(); if (h1 > Math.max(pg, ps) * dens + ps * dens) continue;
      const i = Math.min(T.N - 1, T.idx(s)), bar = side > 0 ? T.br[i] : T.bl[i], h2 = h(), h3 = h(), h4 = h(), h5 = h(), h6 = h(), [x, z] = spot(i, side, bar + a + (b - a) * h2, s - i * T.ds + (h3 - 0.5) * step * 1.6), o = bar + a + (b - a) * h2, low = a < 0;
      const near = vrNear(x, z); if (near.i >= 0 && near.dd < (low ? a : 0.05)) continue;
      const lc = vrLC(x, z), wood = lc === 1, w = wave(x, z), shrub = h1 < ps * dens * (w > 0.5 ? 1.5 : 0.35) * (lc === 2 ? 1.5 : wood ? 0.8 : 1);
      if (!shrub && h6 > clamp(1.9 * patch(x * 1.7 + 40, z * 1.7) - 0.3, 0.05, 1) * (wood ? 0.6 : 1) * (row > 1 && row < 7 ? 0.72 : 1)) continue;   // (in patches, not an even row along the verge)
      if (shut(x, z, shrub ? 1 : 0.2)) continue;
      const B = at(x, z), rot = h5 * TAU, c0 = tone(x, z), v = 0.86 + 0.28 * h();
      if (shrub) {
        const far = Math.min(1, (o - bar) / 12), H = (0.5 + 0.5 * far + (0.5 + 0.6 * far) * h4 * h4), W = H * (1.15 + 0.5 * h5); if (o - bar < W * 0.5 + 0.35) continue;
        const thin = h() < 0.42, sc = thin ? CELL.s1 : CELL.s0, tc = thin ? CELL.t1 : CELL.t0, P = place(x, z, 0.06), c = [c0[0] * v * 0.86, c0[1] * v * 0.85, c0[2] * v * 0.9];
        for (let k = 0; k < 3; k++) { const t = rot + k * TAU / 6, ax = Math.cos(t), az = Math.sin(t), l = (h() - 0.5) * 0.5 * H; card(B, P, ax, az, W, H, -az * l, ax * l, sc, k & 1, 1, c, 0.55); }
        disc(B, P, W * 0.5, H * 0.62, T.tx[i], T.tz[i], 0.35, tc, rot, [c[0] * 1.06, c[1] * 1.06, c[2] * 1.06]); disc(B, P, W * 0.42, 0.09, T.tx[i], T.tz[i], 0, tc, rot + 1, [0.3, 0.3, 0.28]); st.shrubs++;
      } else if (row < 7 || h5 < 0.5 || steep(x, z)) {   // a tussock: three leaning cut-outs, open to the top
        const H = low ? 0.11 + 0.11 * h4 : 0.24 + 0.46 * h4 * h4 * h4 + 0.16 * h5, W = low ? 0.4 + 0.45 * h2 : H * (1.3 + 0.7 * h2), P = place(x, z, 0.03), w1 = v * 0.86, c = [c0[0] * w1, c0[1] * w1, c0[2] * w1];
        for (let k = 0; k < 3; k++) { const t = rot + k * TAU / 3, ax = Math.cos(t), az = Math.sin(t); card(B, { x: P.x - az * W * 0.05, y: P.y, z: P.z + ax * W * 0.05, gx: P.gx, gz: P.gz }, ax, az, W, H, -az * W * 0.34, ax * W * 0.34, CELL.g0, k & 1, 1, c, 0.62); }
        st.tufts++;
      } else { const W = 1.1 + 0.8 * h4, H = 0.3 + 0.14 * h2, P = place(x, z, 0.03), c = [c0[0] * v, c0[1] * v, c0[2] * v];   // farther off: two rows of small tufts, crossed
        for (let k = 0; k < 2; k++) { const t = rot + k * 1.35, ax = Math.cos(t), az = Math.sin(t); card(B, P, ax, az, W, H, -az * 0.08, ax * 0.08, CELL.g1, k, 0.4, c, 0.7); } st.tufts++; }
    } });
    // loose stones: small ones at the verge, larger ones farther off, boulders only where the slope is steep or the land is rock
    for (const [a, b, step, p, r0, r1, row] of [[0.2, 2.3, 1.7, 0.5, 0.05, 0.12, 0], [2.3, 9, 3.2, 0.42, 0.08, 0.26, 1], [9, 26, 6.5, 0.4, 0.14, 0.42, 2], [1.8, 30, 8, 0.36, 0.4, 0.6, 3]])
      for (const side of [-1, 1]) for (let n = 0, s = s0; s < s1; s += step, n++) {
        const h = own(n * 2 + (side > 0 ? 1 : 0), row + 300), h1 = h(); if (h1 > p * (row === 3 ? 1 : dens)) continue;
        const i = Math.min(T.N - 1, T.idx(s)), bar = side > 0 ? T.br[i] : T.bl[i], h2 = h(), h3 = h(), h4 = h(), r = r0 + (r1) * h3 * h3, o = bar + a + r + (b - a) * h2, [x, z] = spot(i, side, o, (h4 - 0.5) * step), near = vrNear(x, z);
        if (near.i >= 0 && near.dd < r + 0.1) continue; if (row === 3 && vrLC(x, z) !== 4 && vrSlope(x, z) < 0.35) continue; if (shut(x, z, r)) continue;
        let y = surf(x, z); if (r > 0.25) for (let k = 0; k < 4; k++) y = Math.min(y, surf(x + Math.cos(k * TAU / 4) * r * 0.8, z + Math.sin(k * TAU / 4) * r * 0.8) + r * 0.1);
        stoneAt(at(x, z), x, y, z, r, r > 0.3, h4, h()); st.stones++; }
    // outcrops on the steep slopes, in groups, with a few stones fallen below them
    const done = [];
    for (const [a, b, step, p, r0, r1, row] of [[2.6, 9, 5, 0.8, 0.7, 0.8, 0], [9, 20, 5, 0.85, 1.0, 1.5, 1], [20, 38, 6, 0.85, 1.4, 2.0, 2]])
      for (const side of [-1, 1]) for (let n = 0, s = s0; s < s1; s += step, n++) {
        const h = own(n * 2 + (side > 0 ? 1 : 0), row + 500), h1 = h(), i = Math.min(T.N - 1, T.idx(s)), bar = side > 0 ? T.br[i] : T.bl[i], r = r0 + r1 * h() * h(), o = bar + a + r * 1.3 + (b - a) * h(), [x, z] = spot(i, side, o, (h() - 0.5) * step), near = vrNear(x, z), lc = vrLC(x, z), sl = vrSlope(x, z);
        if (h1 > p * (lc === 4 && sl > 0.3 ? 1.4 : clamp((sl - 0.42) / 0.2, 0, 1)) * clamp(3 * patch(x * 0.6 - 210, z * 0.6 + 70) - 0.95, 0, 1.2)) continue;
        if (near.i >= 0 && near.dd < r * 1.6 + 1) continue; if (shut(x, z, r * 1.5) || done.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + r)) continue;
        done.push([x, z, r]); crag(at(x, z), x, z, r, surf, h, tier === 0); st.crags++;
        const P = place(x, z, 0), g = Math.hypot(P.gx, P.gz) || 1;
        for (let k = 0; k < (tier === 0 ? 2 : 4); k++) { const d = r * (1.3 + 1.6 * h()), e = (h() - 0.5) * r * 2.4, q = r * (0.08 + 0.14 * h()), X = x - P.gx / g * d - P.gz / g * e, Z = z - P.gz / g * d + P.gx / g * e, m = vrNear(X, Z); if ((m.i >= 0 && m.dd < q + 0.3) || shut(X, Z, q)) { h(); h(); continue; } stoneAt(at(X, Z), X, surf(X, Z), Z, q, false, h(), h()); st.stones++; }
      }
    if (World.isunaReka && World.isunaReka.boulders) for (const b of World.isunaReka.boulders(ctx)) { if (tier < 2 && b.h > (tier ? 0.75 : 0.45)) continue; stoneAt(at(b.x, b.z), b.x, b.y, b.z, b.r, b.r > 0.55, b.h, b.h2); st.stones++; }   // (the river's own: js/world-isuna-reka.js)
    const grp = new THREE.Group();
    for (const B of M.values()) { if (!B.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setIndex(B.i);
      g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); st.quads += B.i.length; }
    ctx.root.add(grp);
  }

  // ---- the blue pine in the place of the builder's trees: boughs in many whorls, each bough a low roof of two cut-out triangles. 'fir': a young one, a broad cone
  // with boughs low down; 'pine': an old one with a bare foot and a rounder, open crown. (It departs from the "soft balls" of docs/realizem.md: the user's order of 25. 12. 2026.) ----
  const size = (g) => { const p = g.attributes.position.array; let r = 0, y = 0, lo = 1e9; for (let i = 0; i < p.length; i += 3) { r = Math.max(r, Math.hypot(p[i], p[i + 2])); y = Math.max(y, p[i + 1]); lo = Math.min(lo, p[i + 1]); } return [r, y, lo]; };
  const REACH = { fir: 0.215, pine: 0.27 }, WIDE = { fir: 0.47, pine: 0.875 };   // the crown's reach for a height of 1; the builder's mean width for it (js/world-gore.js, widOf)
  function pineGeo(kind, top, light) {   // top: the height of the tree it replaces (the instance scales it); light: far off on the lowest tier
    const old = kind === 'pine', R = rng(old ? 881 : 557), B = { p: [], n: [], c: [], u: [], i: [] }, q = WIDE[kind], wide = REACH[kind];
    const low = old ? 0.27 : 0.07, tall = top * 0.98, cnt = light ? (old ? [5, 6, 6, 5, 4] : [5, 6, 5, 5, 5, 4, 3]) : old ? [5, 6, 7, 8, 7, 7, 6, 6, 5, 4] : [5, 6, 7, 7, 6, 6, 6, 6, 5, 5, 5, 4, 4, 4], W = cnt.length, gap = tall * (1 - low) / W;
    const vert = (x, y, z, n, k, c, u, v, t) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; B.p.push(x / q, Math.min(tall, y), z / q); B.n.push(n[0] / l, n[1] / l, n[2] / l); B.c.push(t[0] * k, t[1] * k, t[2] * k); B.u.push((c[0] + 0.014 + 0.972 * u) / 4, (c[1] + 0.014 + 0.972 * v) / 2); };
    const bark = [0.56, 0.47, 0.39], r1 = 0.015, SD = light ? 3 : 5;
    for (let k = 0; k <= SD; k++) { const a = k * TAU / SD, x = Math.cos(a), z = Math.sin(a); vert(x * r1, -0.02, z * r1, [x, 0.25, z], 0.8, CELL.st, k / SD, 0, bark); vert(x * r1 * 0.14, tall * 0.94, z * r1 * 0.14, [x, 0.25, z], 0.9, CELL.st, k / SD, 1, bark); }
    for (let k = 0; k < SD; k++) { const v = k * 2; B.i.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); }
    // a bough from the trunk at height y along a: its ridge rises by e, the two sides hang by dr of its half width; darker in the crown's shade by the trunk
    const bough = (y, a, len, e, hw, dr, k0, k1) => { const q0 = B.p.length / 3, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), v = 0.86 + R() * 0.28, t = [v * (0.97 + R() * 0.09), v, v * (0.93 + R() * 0.12)], fl = R() < 0.5 ? 1 : -1;
      for (const [u, s, k] of [[0, 0, k0], [0.69, -1, 0.9 * k1], [0.69, 1, 0.9 * k1], [1, 0, k1]]) { const l = len * u, w = s * hw * (0.86 + R() * 0.28);
        vert(ca * l * ce - sa * w, y + l * se - (s ? hw * dr * (0.7 + R() * 0.6) : 0), sa * l * ce + ca * w, [ca * 0.5 - sa * s * 0.55, 0.8, sa * 0.5 + ca * s * 0.55], k, CELL.pb, u, 0.5 + fl * s * 0.5, t); }
      B.i.push(q0, q0 + 1, q0 + 3, q0, q0 + 3, q0 + 2); };
    let turn = R() * TAU; cnt.forEach((n, w) => { const f = (w + 0.15) / W, y = tall * low + gap * (w + 0.15), g = (old ? Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.max(0, f - 0.3) / 0.74, 2))) : 0.15 + 0.85 * Math.pow(1 - f, 0.66)) * (w ? 1 : 0.8); turn += 0.5 + R() * 0.6;
      for (let k = 0; k < n; k++) { const l = Math.max(0.05, wide * g * (old ? 0.62 + R() * 0.38 : 0.74 + R() * 0.26));
        bough(y + (R() - 0.5) * gap * 0.9, turn + (k + (R() - 0.5) * 0.45) * TAU / n, l, -0.16 + (old ? 0.7 : 0.95) * f * f + (R() - 0.5) * 0.22, l * Math.min(0.95, Math.tan(Math.PI / n) * 0.92), 0.36, 0.4 + 0.3 * f, 0.9 + 0.2 * f); } });
    for (let k = 0; k < 3; k++) bough(tall * 0.93, turn + k * TAU / 3, tall * 0.07, 1.15, tall * 0.024, 0, 0.7, 1.1);
    const G = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', B.p, 3], ['normal', B.n, 3], ['color', B.c, 3], ['uv', B.u, 2]]) G.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); G.setIndex(B.i); return G;   // ~500 indices (the balls: ~570)
  }
  // the plants' picture for the pines' shadow (28. 12. 2026): the same texels read without anisotropy and between no two levels. The shadow's texel is ~0.12 m, so
  // the shadow is the same; the four slanted look-ups for every bough were a tenth of the whole frame at 2400-2600 m, where the most pines stand toward the sun
  function shTex(tex) { const t = new THREE.DataTexture(tex.image.data, tex.image.width, tex.image.height, THREE.RGBAFormat); t.mipmaps = tex.mipmaps; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.anisotropy = 1; t.needsUpdate = true; return t; }
  function pines(ctx, st, tier, tex) {
    const key = (g) => size(g).map((v) => v.toFixed(3)).join(), ref = new Map(), got = new Map(), L = [], all = [], { vrNear } = API, M = new THREE.Vector3();
    for (const k of ['fir', 'pine']) { const g = World.gore.treeGeo(k, false); ref.set(key(g), [k, size(g)]); }
    ctx.root.traverse((o) => { if (!o.isInstancedMesh) return; all.push(o); if (o.geometry.attributes.color && ref.has(key(o.geometry))) L.push(o); }); if (!L.length) return;
    const was = L[0].material, k0 = was.customProgramCacheKey(), mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide }), dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: shTex(tex), alphaTest: 0.4 }); ctx.out.ownTex.push(dep.map);
    // (28. 12. 2026, the sun in the south: more of the pines stand between it and the road; their shadow is drawn from every other bough, 4 corners each after the trunk's 12: pineGeo; NIZKA has its own light shape)
    if (tier !== 0) { dep.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#if __VERSION__ >= 300\nif ( gl_VertexID >= 12 && ( gl_VertexID / 4 ) % 2 == 1 ) transformed = vec3( 0.0 );\n#endif'); }; dep.customProgramCacheKey = () => 'isunaBorS'; }
    mat.onBeforeCompile = (sh, r) => { was.onBeforeCompile(sh, r); sh.fragmentShader = sh.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)/g, '( true )'); }; mat.customProgramCacheKey = () => 'isunaBor' + k0;
    const like = (G, ball) => { const g = new THREE.BufferGeometry(); for (const n in G.attributes) g.setAttribute(n, G.attributes[n]); g.setIndex(G.index); g.boundingSphere = ball; return g; }, swap = [];
    for (const o of L) { const [k, e] = ref.get(key(o.geometry)); if (!got.has(k)) { const G = pineGeo(k, e[1], false); got.set(k, { G, lo: tier === 0 ? pineGeo(k, e[1], true) : null, r: size(G)[0], r0: e[0] }); }
      const w = got.get(k), a = o.instanceMatrix.array; let grow = 0, cx = 0, cz = 0, rr = 0;
      for (let i = 0; i < o.count; i++) { const j = i * 16, sx = Math.hypot(a[j], a[j + 2]), nr = vrNear(o.position.x + a[j + 12], o.position.z + a[j + 14]); let far = w.r * sx;   // no crown past the barrier's line: a tree beside the road is a narrower one
        if (nr.i >= 0 && nr.dd < far + 0.4) { const f = clamp((nr.dd - 0.4) / far, 0.3, 1); far *= f; for (const c of [0, 1, 2, 8, 9, 10]) a[j + c] *= f; } grow = Math.max(grow, far - w.r0 * sx); }
      o.instanceMatrix.needsUpdate = true; const bs = o.geometry.boundingSphere, ball = new THREE.Sphere(bs.center.clone(), bs.radius + grow); if (o.userData.vb) for (const b of o.userData.vb) b.expandByVector(M.set(grow, 0, grow));
      o.geometry = like(w.G, ball); o.material = mat; o.customDepthMaterial = dep; st.pines += o.count;
      if (tier !== 0) continue;
      for (let i = 0; i < o.count; i++) { cx += a[i * 16 + 12] / o.count; cz += a[i * 16 + 14] / o.count; } for (let i = 0; i < o.count; i++) rr = Math.max(rr, Math.hypot(a[i * 16 + 12] - cx, a[i * 16 + 14] - cz));
      const lo = like(w.lo, ball); swap.push([o, o.geometry, lo, o.position.x + cx, o.position.z + cz, rr]); for (const s of all) if (s !== o && s.instanceMatrix === o.instanceMatrix) { s.geometry = lo; s.customDepthMaterial = dep; } }   // (NIZKA's shadow copies: the light one)
    if (swap.length) { const d = ctx.out.dyn, prev = d.afterCam;   // (the lowest tier: the light tree past 50 m, as the shared treeLod does it for the balls, js/world-prelaz.js; ours after it)
      d.afterCam = (cam, car) => { if (prev) prev(cam, car); const x = cam.position.x, z = cam.position.z; for (const [m, hi, lo, cx, cz, rr] of swap) m.geometry = Math.hypot(cx - x, cz - z) < 50 + rr ? hi : lo; };
      // (js/render.js frees with a world the shape each mesh wears at that moment only: the other shape of each stand, and the shadow's material, go with the first mesh freed)
      swap[0][0].addEventListener('dispose', () => { for (const [, hi, lo] of swap) { hi.dispose(); lo.dispose(); } dep.dispose(); }); }
    return L;
  }

  // ---- the ground's own small marks, laid into the colours the meshes already have (no draw, no vertex, no picture more; 27. 12. 2026): dry needles under the
  // pines; the shoulder's gravel lighter and darker by patches, with grass coming into it; dust and grit blown onto the asphalt's edge, most where the shoulder is dusty ----
  const NEEDLE = [0.36, 0.265, 0.16], DUST = [1.12, 1.04, 0.9];
  function litter(ctx, st, trees) {
    const C = 6, M = new Map(), key = (i, j) => i * 65536 + j;
    for (const o of trees) { const a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const j = i * 16, x = o.position.x + a[j + 12], z = o.position.z + a[j + 14], r = clamp(Math.hypot(a[j + 4], a[j + 5], a[j + 6]) * 0.28, 2.6, 4.6), k = key(Math.floor(x / C), Math.floor(z / C)); if (!M.has(k)) M.set(k, []); M.get(k).push([x, z, r]); } }
    ctx.root.traverse((o) => { const m = o.material, g = o.geometry; if (!o.isMesh || !m || !m.customProgramCacheKey || m.customProgramCacheKey() !== 'isunaTlaS' || !g.attributes.color) return;
      const p = g.attributes.position, c = g.attributes.color; let any = false;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k) + o.position.x, z = p.getZ(k) + o.position.z, i = Math.floor(x / C), j = Math.floor(z / C); let w = 0;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = M.get(key(i + a, j + b)); if (q) for (const [tx, tz, r] of q) { const d = ((x - tx) ** 2 + (z - tz) ** 2) / (r * r); if (d < 4) w += Math.exp(-d); } }
        if (w < 0.03) continue; w = Math.min(0.78, w * 0.85); c.setXYZ(k, c.getX(k) + (NEEDLE[0] - c.getX(k)) * w, c.getY(k) + (NEEDLE[1] - c.getY(k)) * w, c.getZ(k) + (NEEDLE[2] - c.getZ(k)) * w); any = true; st.litter++; }
      if (any) c.needsUpdate = true; });
  }
  function dust(ctx, st, gravel) {
    const T = API.T, { vrNear } = API, H3 = [0, 0, 0], snow = []; if (!T || !ctx.out.asphaltMat) return; const road = ctx.out.asphaltMat;
    const how = (x, z) => clamp(patch(x * 0.9 + 70, z * 0.9 - 30) * 1.5 - 0.35, 0, 1) * 0.75 + 0.25 * patch(x * 4 + 9, z * 4 + 5);   // (0: worn clean, 1: dusty)
    ctx.root.traverse((o) => { const m = o.material, g = o.geometry; if (!o.isMesh || !m || !g || !g.attributes.color) return; const tar = m === road, gr = !tar && gravel && m.map === gravel && m.vertexColors; if (!tar && !gr) return; if (gr && !snow.includes(g.attributes.color)) snow.push(g.attributes.color);
      const p = g.attributes.position, c = g.attributes.color; let any = false;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k) + o.position.x, z = p.getZ(k) + o.position.z, n = vrNear(x, z); if (n.i < 0) continue; const d = how(x, z);
        if (tar) { const e = Math.abs(n.lat) - (T.wAt ? T.wAt(n.i) : T.def.halfWidth); if (Math.abs(e) > 0.12) continue; const w = 0.5 * d, l = c.getY(k) * 1.18; c.setXYZ(k, c.getX(k) + (l * DUST[0] - c.getX(k)) * w, c.getY(k) + (l * DUST[1] - c.getY(k)) * w, c.getZ(k) + (l * DUST[2] - c.getZ(k)) * w); }
        else {   // (its picture is brown and the shared builder mixes the land's brown into the side roads' shoulders: the hue goes back to the main shoulder's, js/world-isuna.js, road)
          const w = (0.8 + 0.34 * d) * (c.getX(k) * 0.3 + c.getY(k) * 0.59 + c.getZ(k) * 0.11) / 0.767; hue(x, z, H3); const l = w * Math.min(1.04, 0.32 + 0.68 * H3[2]), a = 1 + 0.75 * (H3[0] / 1.12 - 1), b = 1 + 0.75 * (H3[1] / 0.8 - 1);   // (and the slope's own hue and brightness, most of it: no pale ribbon beside a dark slope)
            c.setXYZ(k, 0.7 * l * a, 0.78 * l * (1.03 - 0.03 * d) * (1.51 - 0.51 * a), 0.88 * l * (0.93 + 0.07 * d) * b); }
        any = true; st.dust++; }
      if (any) c.needsUpdate = true; });
    // in winter the gravel's brown picture gives way to a white one of packed snow (js/render.js, seasonWorld), and the blue that greys the brown one would
    // turn the snow turquoise: the colours are then a grey as bright as before (once at each change; seasonWorld itself puts back the ones as built)
    if (snow.length) onSeason(ctx.out, (w) => { if (!w) return;
      for (const c of snow) { for (let k = 0; k < c.count; k++) { const l = c.getX(k) * 0.3 + c.getY(k) * 0.59 + c.getZ(k) * 0.11; c.setXYZ(k, l * 0.99, l, l * 1.03); } c.needsUpdate = true; }
      ctx.root.traverse((o) => { if (o.spoj && o.spoj.ms.some((m) => snow.includes(m.geometry.attributes.color))) o.spoj.paint(); }); });   // (NIZKA: the still meshes joined into one, js/telefon-spoj.js, took their colours over from seasonWorld before this)
  }

  // (three.js names what it makes with Math.random, which the tests seed and share with the race: what is made here is named by numbers of its own)
  const uu = { s: 251225 }, own = (fn) => { const r = Math.random; Math.random = () => (uu.s = (uu.s * 48271) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = r; } };
  function extra(ctx, tier, gravel) {
    const st = VI.stats = { ground: 0, tufts: 0, shrubs: 0, stones: 0, crags: 0, quads: 0, pines: 0, litter: 0, dust: 0, ms: 0 }; if (!ctx || !ctx.root) return; const t0 = Date.now();
    own(() => { if (VI.ground) ground(ctx, st, tier); const mat = plantMat(ctx.out.ownTex, tier); ctx.out.ownTex.push(mat.map); if (VI.plants) plants(ctx, st, tier, mat); const L = VI.pines ? pines(ctx, st, tier, mat.map) : null; if (VI.litter && L) litter(ctx, st, L); if (VI.dust) dust(ctx, st, gravel); }); st.ms = Date.now() - t0;
  }

  // ---- the hook: outermost of Isuna's own, so that this runs after everything else of its stands ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      return build.call(this, sc, tx, op, Object.assign({}, S, { extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx, op && op.tier != null ? op.tier : 2, tx && tx.makadam); return r; } }));
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
/* ===================================================================================================================================
   WORLD — Isuna, Bhutan: the forest left of the road over the first 1700 m of the race, thinned to what the sources show (task B716,
   the user's answer of 24. 12. 2026 »Razredči po virih«; docs/proge/isuna.md), laid over the third phase (above)
   -----------------------------------------------------------------------------------------------------------------------------------
   OpenStreetMap has the whole slope as natural=wood (w1110361445, w1110361446: a coarse outline, no density), and the third phase drew
   it as a closed forest from 12 m off the road. The canopy height model (High Resolution Canopy Height Maps, Meta and World Resources
   Institute, 2024, CC BY 4.0: about 1.2 m pixels) has crowns of 5 m and more on 0-4 percent of the ground within 60 m of the road and
   on 0-9 percent from 60 to 120 m, and shrubs of 2-5 m on 0-29 percent: single trees and shrubs on a grassy slope. So, left of the
   road from 0 to 1700 m:
   1. The trees stand by the model's shares in each 16 m cell of the land cover grid (CH below, tools/isuna/krosnje.py; bilinear
      between the cells' middles): a tree's crown covers about what one place of the builder's 5 m grid does, so the chance of a
      tree at a place is the cell's share of crowns of 5 m and more (doubled past 90 m, where the builder keeps every other place).
      The builder's own trees are only left out (S.trees.omit), none is added; the low shrubs are plants' (above).
   2. The ground: a cell of OSM's wood is forest only where the model has crowns on half of it, shrubland where trees and shrubs
      cover 30 percent (SCRUB), else what ESA WorldCover 2021 had before the third phase (grass; its own »trees« as shrubland).
      Built-up land, rock and water stay (the rocks by the road depend on the rock cells: they stand where they stood).
   The change is full from 100 to 1600 m of the race and to 120 m from the road's middle, and fades out to 0 and 1700 m and to 200 m
   from the road (W; the cells' classes change where a fixed hash of the cell is under the weight, so the edge is ragged, not a line).
   The builder draws the same random numbers as before (S.trees.omit is asked after them), so the trees that stay, the
   other sections, the buildings, the rocks and the people are where they were. Scenery only: no driving, physics, road nor barrier.
   Data: © Meta and World Resources Institute, CC BY 4.0; © OpenStreetMap contributors, ODbL 1.0; ESA WorldCover 2021, CC BY 4.0
   (README.md, »Zasluge«), 24. 12. 2026
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.isuna !== 'function') return;
  const API = World.api, { clamp } = API;
  const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---- krošnje: začetek (tools/isuna/krosnje.py: ne urejaj ročno)
  const CH = { x0: -1616, z0: -96, nx: 108, nz: 40, cell: 16,
    a: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANAAAAAAAAAAAAAAAAAAAAAAAIAALkRk5_v91lYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAdaBIZSmm2-dAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHABGAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFGJJFAAAAAAAAAAAAAAHCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAnFAAAAAAAAAAAAAAFFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAEPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFAAAAAAAAAAAAAAAAAAAAAAAHiZIAAAAAAAAAAAAAAAAAAAAAAAAFDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAACc-TAAAAAAACAQCHAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALAAAAAAAAAAAAAAAAAAAAAAAbCDPAAAAAAAANDAABAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAACAAAAAAAAAAAAAAALuWAAAAAGPBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOhQAAAHwoDGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcMAACl_kmBAAAAAAAAAAQCAAAAAAAAAAAAAAAAAAHDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACDAADa50WHAAAAAAAAAAABAAAAAAAAAAAAAAAAAGdAAAAAAAAAAAAbLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFpmBAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAALAAAAAAAAAAAHHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAmoRAAAAAAAAAAAAAAAAAAAAAAAAAAABxwBAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAdIAAAAAAABFOAAAAAAAAAAAAAAAAAAAAAAAAAAAhtMBAAAAAAABAAAAAAAAAMLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAAAAAAAEkJAAAAAAAAAAAAAAAAAAEAAAAAAAAEVAAAAAGmDAABAHAAAAAAAGBCBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACz0AAAAAAAAAAAAACEAAABCDAAAAAAAAAAAAAARKRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQfAAAAAAAAAAAALpuOTABAAAAAAAAAAAAAYHAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECAABAAAAAAAAAAAAAADADaSGOZbAAAAAAAAAAAALeFAAAAAAAAAAAAAAAAAAAAAAAALBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCGABAAAAADJfmFDGAAAAAAAAAAAGUUAOndzDAAAAAAAAJKBADAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAINAAAAAAAAAAAAAAAAAAAAAPgVCOABDAAGYyvhATAAAAAAAAAAAAAgdjWLQAAAAAFJAApuwKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAAAAAAAAAAAAAAAAAAAAAggDASZaUDVMngv4FcDCAAAAAAAAAAABmhcHAAAAAAVjHAJCLAAAAAAAAAAAAAAAAAAAAAAAKAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBRS9dqKIFAO8_eGOWQAAAAFGAAAATr1HFGBAAAAADIDAAAAAAAAAAAAAAAAAAAAAAAAAACgCKAGBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeXl__xQeiDAQs_1ScEBAIADBAAAAECUFCAAAAAAAAAALZKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZUVCJ2_kSV4zViruyU7_wNKADJLAELGFAAAAAAAAAAAAAIGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANBAAAMimyRgaXPcbdreysjAAFQEBAFQKJBAAAAGSAAAAMWAKCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVEQCAAAATkbaPpQAAAAAAADAAAQdMAAAQHBDAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAChADXBGB4RMBAAEAAAAAAAAACDgAAAGKMBAAHBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAJUXRBk-1JHtDKRCOlSAAAAAAAAAMWAAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQwwBAAAAAAAAAAAAAAHDAAAAABpxpMdarj2iDBDNZougCBAAAAAQJEAZyAAJBAAAAAAAAAAAAAANAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHl82MAAAAAAAAAAAAAAAAAAAAAG6__tdAMO0WZZ24IAGgAGAAAAAJVBX-iAAAEAAAAAOFMAKEPFaYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJ5_aJAAAAAAAAAAAAAAAAAAAAJ467vSFCOKkz1ooKBAAAAAAAAAAj00OHAAAAAAAAAAFMEBZJIhCAAAAAAAAAAAAABAAAAAARAAAAAAAAAAAZzmAZAAAAAAAAAAAAZDAAAAAACU03iAAHAPf0iYCTZMKRAGAAAAHFPLehAAAAAAAAAAJQMAAAIAGAAAAAAAAAAAAAVFAAAAAAAAAAAAAAAAAEBAADhAAAAAAAAAAABAAAAAAAF0_QNGEFCFIjvHABTKCAAEAAAAGACsFwsVDAAAAAAAAAAAAAAARAAAAAAAAAAAAADAAAAAADAXPAAAAAAAAGAAAiqBAAAAAAAAJABAAAAAAADRvdJOLFAFvsPDCOAAAAAAAOAAKXg_9_z1-JDIxoDAZAAARKAAAAAAAAAAAAAAAAAAAFAAABABEAAAAABAAAAAAn_ZAAAAAAAALhKGAHHAAAi0Oofh6NABq0BAD5lHAAAAARNBm________OAItrILJUKe5sIAAAAAAAAAAAAAAAAAAKAAALFASoeAAACAAAAEAY_5FAAAAAAAAEDEDMSAAAauNn9udLBAiwFhLNZrOAABAqpEv8__-4t0xgkPnMMX6____6HFAAAAAAAAAAAAAAAAAEAAAPAAdnJGUBAAAAAaIP9vxLAAAAAAAAAAAAAAAAAb2d1FMXbo8u4_0I3paBBHAAAAYc08_z3x__1_2hM6906_9SAAA',
    b: 'AAANAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaAAAAAAAAAAAAAAAAAAAAAABSGAKSMUGAQCILMGAEAAAAAAAAAAEAAGCJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFGNIAAAAAAAAAAAAAAALAAAAAAAAAAAAAAAAAAAAAAAAAAALdWdOiZXJBIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAADthIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABABXAAAAAAAACKEKEGVFGGBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAARmAAAAAAAAAAAAAAAAAAAAAAAAAAAABBALBPHGHACHKaAAABBTKAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANSAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAADKVITKHAAAEJQCCGAAALGeiEHACBAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAOFAAAAAAAAAAAAAAQXAAAAAAAAAAAAAAAAAAAAAAAAAAGDAAAACfSBAAAAAAAAAAAAPDCAEBEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPBDDAAAAAAAAAAAAEOAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFABEOAAAAAAAAAAAAAAAAAAAAAKJjLLEAAAAAAAAGeAAAAAAAAAAAAAAGEAEAAAAAAAAAAUDAAAAAAAAAAAAAAAAAAAKAAAAAAAAAAKAAAFAAAAKBAAAAAAAAAAAAADHAAAAAAKY0jBOAAAAAAAFBMFMAAAAAAAAIAAACAAPBAAAAAAAAAAAAAAAJHAAAAAAAECGQAADAASGAAAAAAdPUfFAABMfBAAAAAAACAAAAABUAAAAAAUk1hPBAAAAAAAJLAAFAAAAAAAASARADAAAAAAAAAAAAAAAAAAABAAAAAJNACFqQAAAAAAAAAAAAAAYNHABACCADACAAAAAABNAAAACAAAAAAIitDAAAAAAAAMAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAABADAAAAAAABAAANFAAAAAAAAAAAAAAJNWLBDADGaaHAAAAABCPAAAAGAAAAAAAtfAAAAAAAAAFAAAAAAAAAAAAAADMAAAAAAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAANeQAAIRLUTSAAAAAACPAAAAAAAAAAAAAAAAAAAAAAECAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAAABAAAAAAAAAAAAAAAABMTAKZVAbKKAAAAAAAAAAQJBAAAAAAAAAAAAAAAAAGDAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAEHABIYFLKIAAAAAAAAAAAEAaiCAAAAAAAAAAAAAEHAAAADPAAAAAHZIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCAJOWTDDAAAEAAAAAAABGKHBAAAAAAAAAAACHBGAAAAKcAAAAANjMAAAAAACBAAAAAAAAAADCAAEAAAAAAAAAAAAAAAAAAAAAAAAAAADKAAAAAARWMWBAAAAAAAAAAAAAAAAAAAAAAAAAAILPcAAACBqjAAAAAKLJeOAAAAAAAAAAAAAAAABBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQhuTAAAAACinpDAAAAAAAAAAAAAAAAAAAAAAAAAAMSnHAABh2qGDAAAAAAAGAPYBAAAAAAAAAAAAAAAAEAFCLAAAAAAAAAAAAAAAAAAAAAAABICHAAAADGtbmLADADAAAAAAAAAAAADNOMIAAAAALmPAAAetZlQADCMCFAAAAAETXIAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIWBAAAJpLLGABBAAAAAAAABFTAAANfLRBAAAAAHFAAAcyflUAAAAAABBAAAAAADAAAAAAAAAAABAAAAABJAAAAAAAAAAAAABAAAAAEBAADHAAIVAAAAlWYJAAAAAAAAAADSORUURhbKAAAAAAAAAASefQHPEAAAAAAAAABAABAAAAAAAADBAAEDAAAAAAAAAAAAAAAAAAAAAAAAAJTHYRFJAADULGAXIJFAAAAAAAAAAAIFHZIVpmibLAAAAADCAHDdUeZNFAAAAAAAAAAAAAAAAAAACAOEAAWKAAAAcVAAAAAAAAAAAAAAAAAMWWbcSdXhMAAACSQfZgUWABAAAAAAAAEMQNSrYZM4NAAAAENFRNODRAAABACFHAAAAAAAAAAAAAAAASAAAAAMAAAAQWAAAAAAAAAAAAAAAAAGCNUicqtTBESSeVbNNcMnvCAAAAAAABAQLPWcpyvsAAAAOdDLWRNKAAAAAAAcjDIAFAAAAAAAGAAAAAAAAAACAAAASVAAAAAAABAAAAAAAAAAAAKccWDQgkptYlVeKGXj5OAAAABLETDjOcZejsqHAAEJXakOeHKBFAAAAAATdZTXjeGMAAACQFWAABQQAAAAAAAAIiAAAAAAAAAAAAAAAAAAAGMPGLbCiVVefqsDAKWxSVAAAAWPAAOnfOGgpZXAAAUaS3yEACAAAAAAAAAZ0a6cnOOAACVIADKbZCONAAAAAAAAAHAAAAAAAAAAAAAAAAAAABEHUaAAOgUYKYpLAGhfcWFMPGiWACFcRQOLAAAAAGDCFJXRFLACCAAAAABMyy4xwcHAAAAptYJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFQldZsJAPKWFMVZLMIrEAKTJAEKPAGNEPAGLAAABDACAADQOAAAAAAAAAAWQLR2pbUOAAAAABIJFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZalJMQrbZJOMRccUigQcKNJDAEPLMAHKPWIBAAAWksHAAKJAJDAAAAAAAADBAE5TFFAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAACRWJTOIGNUgXciXOKLBDCAAPQeBCiYeAAAdSGHAABEAGAAAAAAAAAAAAAAQFAAAAAAAAAAAAAAAAAAAAAAAAb1WGCAAAAAAAAAAAAAAAAAAAADXAHLOQWag2HOUJFNQAAAAALAAAdnZDAIbguQaBNJAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAACWj-__7gAAAAAAAAAAAAAAABDHAAAfcMcZSBKogFQUNjaOJNEEAAAAAQXcCAdWFJHEOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCACKAo9__vPP-KAAAAAAAAAAAAANQNPAAAPWJMQQLLYJQMLCFRNLSNDAAADFTQPWNLBNaeNGAACdTAAAAAAAFAAAAAAAAAAAAAACCAAAAOBDAAGGMy0_4aDJz3JAAAAAAAAAAAATHBAAAAQFAANYMUSLIQHGHLJNRIIBAABGVTFeBICKVqBAAAANkRAIJLFKHAAAAAAAAAAAAAAWZAAAN_0TCAYFAq4gr2GAl2bAAAAAAABAACDDCAAAAAZHFELJLWaVLKGKUaCCgDACNRCIFMILbYAAAAAAAAAEJptwdneRKAAAAAAAAAAAAALFXEAAVu7KaeHAADRNQmMZ_m2JAAAAAAAAAAOEAAAAAAToKHOFDTfgMGJNOLPJieMFAAALSOKTgQAEAAAAABABPWXUGEkHtKAAAAAAAAAAACeUGEAAN5__0mTBABM031fN-8e1GAAAAABDWAHAAACAAAYJAbPILhdOJOJLBGUPNDAWNMAAJCPQZKIhgEBDAGAISVPDAAMZQAAAAAAAAAAACCJXQAAABf_oeAMJAACVHRBACWV-lIAAAAAHgUfHBCTGAATOMVPOqkvlNKNHGJGDAAAARwSAUeLACAMKBuzRIMFRghFFkmeAEAAAAAAAAAAAAFAFALDAA0_iaRIHCDGCMAAAZUAm7RAAAAACPYeTnelMAAUKcNcRFbLXUFXegFJVKAAAFOSOXAAAAAAAAvYlQJmIgq1hGSOAEFAAAAAAAAAAAAAAKPQABtXMPKWb0gjKAAASmnAG2MAAAAAACVaIdfiBAAVNWKBKXMTccJVevPcRkABDJOJPMDAABFLLMOQmYxtaFAAAAFlJAgGEAAAAAAAAEAACQSHaDTSAQTdrjwSNAAAVgpCPOpHAAAAAABMALFDEAAKWGaGNgjXVDMGAKTGMaZITUZAAJPJDAHGMAAKAFWmFCKEACqQDA' };
  // ---- krošnje: konec
  const M0 = 0, M1 = 1700, FADE = 100;      // the section, metres of the race; the fade inside its ends
  const NEAR = 10, FULL = 120, WIDE = 200;  // left of the road's middle: from the verge, full to 120 m, none past 200 m
  const WOODS = 0.5, SCRUB = 0.3;           // a cell's ground: forest from this share of crowns, shrubland from this share of crowns and shrubs
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const CO = World.isunaRedek = { stats: null };
  const n = CH.nx * CH.nz, A = new Float32Array(n), B = new Float32Array(n), W = new Float32Array(n);
  for (let k = 0; k < n; k++) { A[k] = A64.indexOf(CH.a[k]) / 63; B[k] = A64.indexOf(CH.b[k]) / 63; }
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
  // bilinear over the cells' middles; nothing outside the window
  function at(F, x, z) {
    const fx = (x - CH.x0) / CH.cell - 0.5, fz = (z - CH.z0) / CH.cell - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const f = (a, b) => (a < 0 || b < 0 || a >= CH.nx || b >= CH.nz ? 0 : F[b * CH.nx + a]);
    return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v;
  }
  // the weight of the thinning in each cell: by the metres of the race and the distance left of the road's middle at the nearest sample
  function weights() {
    const T = API.T, i0 = Math.max(0, Math.floor((T.startS + M0 - 40) / T.ds)), i1 = Math.min(T.N - 1, Math.ceil((T.startS + M1 + 40) / T.ds));
    for (let j = 0; j < CH.nz; j++) for (let i = 0; i < CH.nx; i++) {
      const x = CH.x0 + (i + 0.5) * CH.cell, z = CH.z0 + (j + 0.5) * CH.cell; let bd = 1e18, bi = -1;
      for (let q = i0; q <= i1; q += 2) { const dx = x - T.px[q], dz = z - T.pz[q], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = q; } }
      const m = bi * T.ds - T.startS, left = -((x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi]);   // (T.nx points to the right of the road)
      W[j * CH.nx + i] = bi <= i0 || bi >= i1 ? 0 : sst(M0, M0 + FADE, m) * sst(M1, M1 - FADE, m) * sst(0, NEAR, left) * sst(WIDE, FULL, left);
    }
  }
  // 2. the ground: lc0 is the land cover before the third phase made OSM's wood of it
  function ground(P, lc0, st) {
    const L = P.L, lc = P.lc; if (L.cell !== CH.cell) return;
    const di = Math.round((CH.x0 - L.x0) / L.cell), dj = Math.round((CH.z0 - L.z0) / L.cell);
    for (let j = 0; j < CH.nz; j++) for (let i = 0; i < CH.nx; i++) {
      const q = j * CH.nx + i, a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= L.nx || b >= L.nz) continue;
      const k = b * L.nx + a; if (lc[k] !== 1) continue;
      if (W[q] <= 0 || hash(i, j) >= W[q] || A[q] >= WOODS) continue;
      lc[k] = A[q] + B[q] >= SCRUB || lc0[k] !== 0 ? 2 : 0; st[lc[k] ? 'scrub' : 'grass']++;
    }
  }
  // 1. the trees: which of the builder's own are left out. Their chance now is the changed class's, the wanted one goes from what the third phase had (back) to the model's
  let back = null;
  const share = (c) => (c === 1 ? TR.forest : c === 2 ? TR.forest * 0.25 : c === 0 ? TR.open : c === 3 ? TR.open * 1.2 : 0); let TR = null;
  function omit(x, z) {
    const w = at(W, x, z); if (w <= 0 || !back) return false;
    const P = API.VR, L = P.L, i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); if (i < 0 || j < 0 || i >= L.nx || j >= L.nz) return false;
    const k = j * L.nx + i, p = share(P.lc[k]); if (p <= 0) return false;
    const t = share(back[k]) * (1 - w) + Math.min(1, at(A, x, z) * (API.vrDist(x, z) > 90 ? 2 : 1)) * w;
    if (hash(x * 3.1, z * 3.1) <= t / p) return false; CO.stats.out++; return true;
  }

  // ---- the hook (after the plants' own, so the ground is made of the third phase's) ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      back = null; TR = S.trees;
      const S2 = Object.assign({}, S, {
        trees: Object.assign({}, S.trees, { omit: (x, z) => (S.trees.omit ? S.trees.omit(x, z) : false) || omit(x, z) }),
        keepOut: (push) => {
          const P = API.VR, st = CO.stats = { grass: 0, scrub: 0, out: 0 }, lc0 = P && P.lc ? P.lc.slice() : null;
          if (typeof S.keepOut === 'function') S.keepOut(push);
          if (lc0 && API.T) { back = P.lc.slice(); weights(); ground(P, lc0, st); } else W.fill(0);
        },
        // (the track's own things and the roadside's small ones, drawn last, read the land cover as it was: one changed cell would move
        // every one of them after it along the whole road, as they share one random sequence: js/world-chase-bt11.js)
        extra: (ctx) => {
          const P = API.VR; let now = null;
          if (back && P && P.lc) { now = P.lc.slice(); for (let i = 0; i < back.length; i++) P.lc[i] = back[i]; }
          try { if (typeof S.extra === 'function') return S.extra(ctx); } finally { if (now) { CO.lc = now; } }
        },
      });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
