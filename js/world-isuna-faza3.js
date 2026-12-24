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
