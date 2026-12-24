/* =========================================================================
   WORLD — Šipka, Bulgaria (docs/proge/sipka.md): the north side of the road over the Shipka Pass and the old road up to the summit of Šipka,
   built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.sipka), trees of their
   own (L.treeGeo, L.tree) in place of the shared builder's spruce and one landmark (L.pre, L.extra): the beech forest of the Balkan range's
   northern slopes (Fagus sylvatica, the tall smooth grey trunks under the oval crowns), a few conifers of the plantings between them, and on
   the summit above the finish the stone tower of the monument on its stepped plinth, after OpenStreetMap's footprint (~16 m square; its
   height from the sources, ~31 m) — a shape only: no inscription, no figure, no name; its door on the north face, where OpenStreetMap's
   steps come up to it, the steps, the two cannons of the summit and the flagpole (each an OpenStreetMap node); below, by the second
   hairpin, the battery of four cannons and two memorial stones (OpenStreetMap's historic=cannon, historic=memorial), and in the beech forest
   the spring by the road (natural=spring). No wayside shrine: OpenStreetMap has none on the road. Places from OpenStreetMap (ODbL 1.0); the trees' places
   the land cover's (the shared builder's), not the real ones; the species from the sources (README »Zasluge«), their shares estimated
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { box, caGround, cyl, rng, vary } = API;

  /* ---- the look: the Balkan range in summer: the deep green beech forest on the north slopes, the meadows of the ridge going pale in the
     dry weeks, grey sandstone and schist in the cuttings; Bulgaria's road markings (white, the centre line dashed 3 m / 6 m on the main road)
     and its signs (the warning triangles, the red and white chevrons), a steel barrier on the drop ---- */
  const LOOK = API.PL_LOOK.sipka = {
    seed: 6600, eaves: 1, board: 'SHIPKA', sub: 'STARA PLANINA', banner: ['SHIPKA PASS', '4 HAIRPINS · SHIPKA PEAK'],
    grass: [0.4, 0.5, 0.25], grassDry: [0.56, 0.55, 0.34], grassLush: [0.32, 0.47, 0.2], shrub: [0.17, 0.27, 0.13],
    rock: [0.52, 0.5, 0.46], rockWarm: [0.58, 0.53, 0.46], lichen: [0.38, 0.39, 0.33], scree: [0.6, 0.58, 0.54],
    sat: 0.55, satV: 1.25, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.5, 0.49, 0.46], [0.56, 0.54, 0.5], [0.44, 0.43, 0.41], [0.6, 0.57, 0.52], [0.48, 0.46, 0.42], [0.46, 0.46, 0.43]],   // (the sandstone and the schist of the cuttings: grey, a little warm)
    centre: [0.95, 0.95, 0.92], dash: [3, 6], solidNear: 70,
    setts: [[3508.5, 3596.2]],   // (OSM: the old road just past the saddle, surface=sett; the look only)
    noCentre: [[3508.5, 3596.2], [3638.1, 1e9]],   // (no centre line on the setts, nor on the old road past OSM's two-lane tertiary stretch: a service road without lanes)
    chev: ['#d8261c', '#ffffff'], warn: 'tri', rail: 'steel', shoulder: [0.52, 0.51, 0.48],
    fans: [[0.95, 0.95, 0.95], [0.16, 0.5, 0.3], [0.84, 0.14, 0.14], [0.98, 0.82, 0.14], [0.14, 0.3, 0.62], [0.95, 0.5, 0.14], [0.55, 0.62, 0.7], [0.5, 0.36, 0.22]],
    cars: [[0.9, 0.9, 0.88], [0.72, 0.73, 0.74], [0.18, 0.32, 0.6], [0.66, 0.16, 0.14], [0.55, 0.56, 0.58], [0.7, 0.66, 0.56]],   // (no black or very dark car: CLAUDE.md)
    roofs: [[0.55, 0.26, 0.17], [0.36, 0.36, 0.37], [0.48, 0.22, 0.15], [0.3, 0.3, 0.32]],
    sheep: 0, portal: 0, bankS: [4100, 5200], vergeN: 1, mouthLine: 1, cragK: 0.45, cragSeat: 1, scRoom: true, aoCell: 380,
    flatV: [[3296, 3474, 1], [3460, 3512, -1], [3558, 3604, 1]],   // (no ditch between the road and the three car parks by the saddle; the two farther up lie in bankS's stretch)
    // (the far slopes: the beech forest to ~1,400 m on the north side, the meadows of the ridge above it, the plain of Gabrovo hazy below)
    far: { lo: [0.34, 0.44, 0.24], hi: [0.46, 0.5, 0.32], dw: [0.18, 0.28, 0.14], snow: 9000, tree: [1500, 1400], fc: [0.15, 0.25, 0.12] },
  };

  /* ---- the monument's footprint on the summit (OpenStreetMap, game metres: x east, z south from the start line; ~47 m west of the line) ---- */
  const TOWER = [888.6, 2463.0], TW = 15.6, TH = 31;
  // (the rest from OpenStreetMap's nodes and ways, game metres: the steps up to the door (two ways of highway=steps), the summit's two
  // cannons and its flagpole, the battery by the second hairpin (four cannons in a row north-south, 35-46 m from the road), two memorial
  // stones there (19 m and 44 m from the road), the spring in the forest (2.2 m from the line: its basin set out to 6.5 m, the same way))
  const STEPS = [[893.4, 2444.5], [890.8, 2455.2]], FLAG = [896.1, 2445.4];
  const CANNONS = [[913.6, 2453.9, 'out'], [878.7, 2447.2, 'out'], [1273.0, 2287.0, 'W'], [1274.9, 2265.5, 'W'], [1276.9, 2275.3, 'W'], [1275.7, 2281.9, 'W']];
  const MEMORIALS = [[1228.8, 2327.4], [1280.6, 2280.4]], SPRING = [997.8, 1026.5], SPRING_ROAD = [1004.3, 1025.9];

  /* ---- the trees in the soft look of the game's trees (Drevesa A, docs/drevesa-a.md: AB, aPuff, aTrunk); unit height 1, the instances
     scale and tint them ---- */
  function beechGeo() {   // the beech of the high forest: a tall smooth grey trunk, bare to about half its height, under a tall oval crown of green clumps (74 vertices)
    const b = new API.AB(), R = rng(6611), col = [0.2, 0.34, 0.13];
    API.aTrunk(b, 0, -0.02, 0, 0.028, 0.62, 5, [0.62, 0.62, 0.58], 0.02);
    for (const [x, y, z, r, sy] of [[0, 0.82, 0, 0.24, 0.85], [0.16, 0.7, 0.06, 0.2, 0.8], [-0.15, 0.71, -0.07, 0.2, 0.8], [0.04, 0.6, -0.17, 0.18, 0.8], [-0.05, 0.6, 0.17, 0.18, 0.8], [0, 0.95, 0, 0.14, 0.8]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.3, 0.55, 1.12);
    return b.geometry();
  }
  function edgeGeo() {   // a beech on the forest's edge or on its own in the meadow: a short trunk under a wide low dome (66 vertices)
    const b = new API.AB(), R = rng(6613), col = [0.22, 0.36, 0.14];
    API.aTrunk(b, 0, -0.02, 0, 0.04, 0.38, 5, [0.6, 0.6, 0.56], 0.028);
    for (const [x, y, z, r, sy] of [[0, 0.66, 0, 0.32, 0.6], [0.26, 0.54, 0.06, 0.24, 0.62], [-0.25, 0.55, -0.08, 0.24, 0.62], [0.05, 0.5, -0.26, 0.22, 0.65], [-0.07, 0.5, 0.25, 0.22, 0.65]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.09), R, 0.3, 0.55, 1.12);
    return b.geometry();
  }

  let PP = null, st = null;   // (the build's terrain (its noise) and what it planted and built: the tests)
  LOOK.pre = ({ P, exclPush }) => {
    PP = P; st = { beech: 0, edge: 0, conifer: 0, towers: 0, parks: 0, walls: [] };
    st.cannons = 0; st.flag = 0; st.steps = 0; st.memorials = 0; st.spring = 0;
    // (nothing grows or stands on the car parks: their outlines covered with circles on a 5 m grid, kept apart as the side roads' are (sc), so
    //  that what the roadside's random sequences would put there is still drawn, unseen, and nothing after it moves)
    for (const pk of PARKS) { const xs = pk.p.map(q => q[0]), zs = pk.p.map(q => q[1]), ins = (x, z) => { let c = false; for (let a = 0, b = pk.p.length - 1; a < pk.p.length; b = a++) { const [xa, za] = pk.p[a], [xb, zb] = pk.p[b]; if ((za > z) !== (zb > z) && x < xa + (z - za) / (zb - za) * (xb - xa)) c = !c; } return c; };
      for (let x = Math.floor(Math.min(...xs) / 5) * 5 + 2.5; x < Math.max(...xs); x += 5) for (let z = Math.floor(Math.min(...zs) / 5) * 5 + 2.5; z < Math.max(...zs); z += 5) if (ins(x, z)) exclPush(x, z, 3.6).sc = 1; }
    exclPush(TOWER[0], TOWER[1], TW * 0.75 + 3);   // (the summit clear of trees round the tower)
    for (const [cx, cz] of CANNONS) exclPush(cx, cz, 4);
    for (const [mx, mz] of MEMORIALS) exclPush(mx, mz, 3);
    exclPush(FLAG[0], FLAG[1], 3); exclPush(SPRING[0], SPRING[1], 3.5);
    exclPush((STEPS[0][0] + STEPS[1][0]) / 2, (STEPS[0][1] + STEPS[1][1]) / 2, 7);
  };
  LOOK.treeGeo = () => [beechGeo(), edgeGeo()];   // (the kinds own, own + 1 of LOOK.tree)

  /* ---- each tree the shared builder plants (its place by the land cover, its random numbers r2..r4): the forest's tall trees (lc 1) are
     beech, about one in seven of them left the shared conifers (the plantings of spruce and pine in patches, a slow noise); on the meadows
     (lc 0) a few lone beeches; the shrubs as the shared builder's ---- */
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (c === 1 && sp === 0) {
      const u = r3 / 0.7;   // (sp 0 in the forest: r3 < 0.7)
      if (PP && PP.n2(x * 0.4 + 210, z * 0.4 - 90) + (r4 - 0.5) * 0.25 > 0.68) { st.conifer++; return [sp, hgt, wid, col]; }
      st.beech++; const h = 18 + r4 * 12; return [own, h, h * (0.42 + r2 * 0.12), [0.88 + r2 * 0.16, 0.92 + r4 * 0.12, 0.86 + u * 0.12]];
    }
    if (c === 0 && r2 < 0.05) { const v = r2 / 0.05; st.edge++; const h = 10 + r4 * 8; return [own + 1, h, h * (0.75 + v * 0.2), [0.9 + v * 0.14, 0.93 + r4 * 0.1, 0.86]]; }
    return [sp, hgt, wid, col];
  };

  /* ---- a field gun of the old kind on its two spoked wheels (no maker's mark, no inscription): the wheels octagons, the barrel an
     eight-sided cone on the carriage, its trail to the ground; local +z the muzzle (~200 vertices). It stands on the slope as it lies: the
     ground read under both wheels and under the trail's end, the whole gun leant to that plane ---- */
  function cannon(g, x, z, h, RL) {
    const c = Math.cos(h), s = Math.sin(h), at = (lx, lz) => caGround(x + lx * c - lz * s, z + lx * s + lz * c);
    const yl = at(-0.78, 0), yr = at(0.78, 0), y = (yl + yr) / 2, pr = (yr - yl) / 1.56, pf = (y - at(0, -2.1)) / 2.1;   // (the slope across and along the gun)
    const fl = Math.hypot(1, pf), F3 = [-s / fl, pf / fl, c / fl], k0 = pr * F3[1], q = [c - k0 * F3[0], pr - k0 * F3[1], s - k0 * F3[2]], ql = Math.hypot(...q), R3 = q.map(v => v / ql);
    const U3 = [F3[1] * R3[2] - F3[2] * R3[1], F3[2] * R3[0] - F3[0] * R3[2], F3[0] * R3[1] - F3[1] * R3[0]];
    const W = (lx, ly, lz) => [x + lx * R3[0] + ly * U3[0] + lz * F3[0], y + lx * R3[1] + ly * U3[1] + lz * F3[1], z + lx * R3[2] + ly * U3[2] + lz * F3[2]];
    const bx = (cy, cz, sx, sy, sz, col) => {   // (a box in the gun's own frame: box() keeps to the level)
      const v = []; for (const lz of [cz - sz / 2, cz + sz / 2]) for (const [lx, ly] of [[-sx / 2, cy], [sx / 2, cy], [sx / 2, cy + sy], [-sx / 2, cy + sy]]) v.push(W(lx, ly, lz));
      const inn = W(0, cy + sy / 2, cz);
      for (const [a, b, d, e] of [[1, 2, 6, 5], [0, 4, 7, 3], [3, 7, 6, 2], [0, 1, 5, 4], [4, 5, 6, 7], [1, 0, 3, 2]]) g.quadO(v[a], v[b], v[d], v[e], col, inn);
    };
    const iron = vary([0.27, 0.28, 0.25], RL, 0.03), wood = vary([0.36, 0.29, 0.21], RL, 0.04), dark = [0.1, 0.1, 0.09];
    for (const sx of [-1, 1]) {   // (the wheels: 0.62 m in radius, their faces both ways)
      const lx = sx * 0.78, rim = [];
      for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; rim.push(W(lx, 0.62 + Math.sin(a) * 0.62, Math.cos(a) * 0.62)); }
      const hub = W(lx, 0.62, 0);
      for (let k = 0; k < 8; k++) { const r0 = rim[k], r1 = rim[(k + 1) % 8]; g.triO(hub, r0, r1, wood, W(lx - sx, 0.62, 0)); g.triO(hub, r1, r0, wood, W(lx + sx, 0.62, 0)); }
    }
    bx(0.5, 0, 1.62, 0.12, 0.12, wood);   // (the axle)
    bx(0.02, -1.15, 0.34, 0.5, 1.9, wood);   // (the trail, down to the ground behind)
    bx(0.6, -0.1, 0.56, 0.3, 1.2, wood);   // (the cheeks under the barrel)
    const ring = (lz, r, ly) => { const o = []; for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; o.push(W(Math.cos(a) * r, ly + Math.sin(a) * r, lz)); } return o; };
    const B = ring(-0.75, 0.22, 0.92), F = ring(1.55, 0.13, 1.06), ax = W(0, 0.99, 0.4);
    for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; g.quadO(B[k], B[j], F[j], F[k], iron, ax); }
    const bc = W(0, 0.92, -0.75), fc = W(0, 1.06, 1.55);
    for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; g.triO(bc, B[j], B[k], iron, ax); g.triO(fc, F[k], F[j], dark, ax); }   // (the breech, the bore)
    st.cannons++;
  }

  /* ---- the tower of the monument: a square tower of grey stone, a little narrower towards the top, on a three-stepped plinth, a plain
     cornice and a low parapet round the viewing platform on top; its door on the north face under a plain stone frame, narrow slits of
     windows up the four faces; no inscription, no figure, no name ---- */
  /* ---- the car parks by the road and the two walls, from OpenStreetMap (the ways' numbers below; ODbL 1.0), in the game's metres (east, south of the
     start line). A car park is a surface only: its outline the way's, cut off at the asphalt's edge, laid 5 cm over the ground's own triangles (the terrain's
     5 m cells and the verge's strips, each piece in one triangle's plane: no gap under it, nothing through it); nothing stands on it and no car is parked.
     The surface: w82651381 is surface=sett in OpenStreetMap; the other four have no surface tag: asphalt is a GUESS (they lie against the road).
     A wall is barrier=wall with no height and no material in OpenStreetMap: 1.0 m of grey stone 0.45 m thick is a GUESS. w228197124's
     near end is moved out to stand just past the model's own limit there (by at most ~1.3 m). w228197120 is built whole (`full`; the user, 24. 12. 2026: »Zgradi, z oviro«):
     its last 13.7 m stand inside the barrier's line, from 1.6 m off the asphalt, and are solid for the cars (def.solids in js/tracks/sipka.js, the same way's points) ---- */
  const PARKS = [
    { way: 82651381, sett: 1, s: [3290, 3480], p: [[719.55, 1891.97], [712.33, 1857.44], [691.03, 1807.04], [681.15, 1776.93], [672.37, 1751.96], [661.57, 1757.58], [649.39, 1764.06], [669.72, 1811.35], [681.44, 1840.75], [676.62, 1842.69], [684.53, 1858.71], [688.35, 1857.33], [693.81, 1872.0], [702.54, 1893.57], [706.05, 1898.01]] },
    { way: 301965552, s: [3452, 3520], p: [[734.45, 1893.68], [743.56, 1913.15], [748.28, 1923.33], [746.27, 1924.04], [742.69, 1923.7], [729.44, 1908.29], [725.61, 1890.81], [731.82, 1888.32]] },
    { way: 75911253, s: [3550, 3612], p: [[785.29, 1960.89], [819.88, 1956.25], [820.5, 1964.83], [789.08, 1969.72]] },
    { way: 236076420, s: [4474, 4558], p: [[955.19, 2287.82], [948.47, 2291.26], [946.58, 2299.28], [987.96, 2314.22], [994.95, 2313.29], [993.78, 2302.04], [991.54, 2297.05], [987.99, 2293.47], [982.48, 2290.26], [974.77, 2287.26], [967.54, 2286.4], [961.69, 2286.51]] },
    { way: 82651300, s: [4582, 4658], p: [[943.32, 2331.68], [939.14, 2332.18], [937.87, 2339.55], [943.03, 2342.7], [949.17, 2345.34], [979.16, 2358.47], [981.8, 2352.89], [979.71, 2331.35], [976.24, 2325.52], [963.03, 2322.4], [956.74, 2324.53], [953.54, 2329.13]], maxX: 969.5 },
  ];
  // (way 82651300: east of x = 969.5 the model's ground falls ~8 m down the bank to the road's lower leg (a 5 m grid, not levelled), where the
  //  real car park is level: the paving ends in a straight edge at the top of the bank, the rest of the outline is left as ground)
  for (const pk of PARKS) if (pk.maxX !== undefined) { const X = pk.maxX, q = []; for (let k = 0; k < pk.p.length; k++) { const a = pk.p[k], b = pk.p[(k + 1) % pk.p.length], ia = a[0] <= X, ib = b[0] <= X;
    if (ia) q.push(a); if (ia !== ib) { const t = (X - a[0]) / (b[0] - a[0]); q.push([X, +(a[1] + t * (b[1] - a[1])).toFixed(2)]); } } pk.p = q; }
  const WALLS = [
    { way: 228197124, s: [3536, 3612], p: [[774.08, 1947.85], [776.85, 1948.72], [780.7, 1947.98], [785.53, 1944.13], [799.28, 1930.54], [803.08, 1927.27], [809.3, 1922.57], [813.84, 1920.79], [816.2, 1920.5]] },
    { way: 228197120, full: 1, s: [4590, 4624], p: [[921.24, 2365.25], [922.11, 2362.29], [925.93, 2363.72], [935.06, 2347.42], [938.06, 2349.42]] },
  ];
  const WALL_H = 1.0, WALL_T = 0.45;   // (a guess: OpenStreetMap gives no height)
  function parks({ scen, root, out, T, vp, addM, settTex, sStart }) {
    const VR = API.VR, G = VR.G, C = API.VRC, w = T.w, EDGE = w + 0.45, UP = 0.05, N = T.N;
    const ears = (p) => {   // (a simple polygon's triangles: ear clipping)
      let area = 0; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
      const v = area < 0 ? p.slice().reverse() : p.slice(), tri = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      for (let guard = 0; v.length > 3 && guard < 500; guard++) { let cut = false;
        for (let k = 0; k < v.length; k++) { const a = v[(k + v.length - 1) % v.length], b = v[k], c = v[(k + 1) % v.length]; if (cr(a, b, c) <= 1e-9) continue;
          if (v.some(q => q !== a && q !== b && q !== c && cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0)) continue;
          tri.push([a, b, c]); v.splice(k, 1); cut = true; break; }
        if (!cut) break; }
      if (v.length === 3) tri.push(v); return tri; };
    const clip = (poly, t) => {   // (a convex polygon cut to a triangle, both [x, z])
      const sg = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) >= 0 ? 1 : -1; let o = poly;
      for (let k = 0; k < 3 && o.length; k++) { const p = t[k], q = t[(k + 1) % 3], f = (v) => sg * ((q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0])), inp = o; o = [];
        for (let n = 0; n < inp.length; n++) { const u = inp[n], v = inp[(n + 1) % inp.length], fu = f(u), fv = f(v); if (fu >= 0) o.push(u);
          if ((fu > 0 && fv < 0) || (fu < 0 && fv > 0)) { const tt = fu / (fu - fv); o.push([u[0] + (v[0] - u[0]) * tt, u[1] + (v[1] - u[1]) * tt]); } } }
      return o; };
    const near = (x, z, i0, i1) => { let bd = 1e9, bi = i0, bl = 0;   // (the nearest of the road's samples i0..i1: its index, the metres across, right +)
      for (let i = i0; i < i1; i++) { const ax = T.px[i], az = T.pz[i], dx = T.px[i + 1] - ax, dz = T.pz[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = x - ax - dx * t, ez = z - az - dz * t, d = Math.hypot(ex, ez);
        if (d < bd) { bd = d; bi = i; bl = ex * T.nx[i] + ez * T.nz[i] >= 0 ? d : -d; } }
      return { i: bi, d: bd, lat: bl }; };
    const idx = (m) => Math.max(0, Math.min(N - 2, Math.round((sStart + m) / T.ds)));
    const gSett = new World.GB(true), gAsf = new World.GB(true); let nTri = 0;
    const put = (g, pc, A, B, Cc, tone) => {   // (a piece in the plane of the ground's triangle A, B, Cc ([x, y, z]), a little above it)
      if (pc.length < 3) return; const d = (B[0] - A[0]) * (Cc[2] - A[2]) - (Cc[0] - A[0]) * (B[2] - A[2]); if (Math.abs(d) < 1e-6) return;
      const P3 = pc.map(([x, z]) => { const u = ((x - A[0]) * (Cc[2] - A[2]) - (Cc[0] - A[0]) * (z - A[2])) / d, v = ((B[0] - A[0]) * (z - A[2]) - (x - A[0]) * (B[2] - A[2])) / d; return [x, A[1] + u * (B[1] - A[1]) + v * (Cc[1] - A[1]) + UP, z]; });
      const uv = (q) => [q[0] / 2, -q[2] / 2], ins = [P3[0][0], P3[0][1] - 5, P3[0][2]];
      for (let k = 1; k + 1 < P3.length; k++) { const a = P3[0], b = P3[k], c = P3[k + 1]; if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) < 1e-4) continue;
        g.triO(a, b, c, tone, ins, tone, tone, uv(a), uv(b), uv(c)); nTri++; } };
    for (const pk of PARKS) {
      const i0 = idx(pk.s[0]), i1 = idx(pk.s[1]), g = pk.sett ? gSett : gAsf, base = pk.sett ? 1 : 0.44;
      const tris = ears(pk.p), xs = pk.p.map(q => q[0]), zs = pk.p.map(q => q[1]);
      const tone = () => [base, base, base * 0.98];   // (one tone: the ground's own triangles under it are not to show as a patchwork)
      // the terrain's cells under it (each cell's two triangles as caGround's; near the road in sixteenths, so that what is dropped over the asphalt is small)
      for (let cj = Math.floor((Math.min(...zs) - G.z0) / C); cj <= Math.floor((Math.max(...zs) - G.z0) / C); cj++) for (let ci = Math.floor((Math.min(...xs) - G.x0) / C); ci <= Math.floor((Math.max(...xs) - G.x0) / C); ci++) {
        const x0 = G.x0 + ci * C, z0 = G.z0 + cj * C, m = near(x0 + C / 2, z0 + C / 2, i0, i1).d < EDGE + 9 ? 4 : 1, c = C / m;
        for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const xa = x0 + a * c, za = z0 + b * c, xb = xa + c, zb = za + c;
          for (const t of [[[xa, za], [xb, za], [xa, zb]], [[xb, zb], [xa, zb], [xb, za]]]) {
            const mx = (t[0][0] + t[1][0] + t[2][0]) / 3, mz = (t[0][1] + t[1][1] + t[2][1]) / 3; if (m > 1 && near(mx, mz, i0, i1).d < EDGE + 0.25) continue;   // (not over the asphalt and its shoulder)
            const V = t.map(([x, z]) => [x, caGround(x, z), z]);
            for (const pt of tris) put(g, clip(pt, t), V[0], V[1], V[2], tone(mx, mz)); } } }
      // the verge's strips under it (the same two triangles per strip as the verge's own mesh)
      for (const si of [0, 1]) { const side = si ? 1 : -1, q = vp[si];
        for (let i = i0; i < i1; i++) { const j = i + 1;
          for (let k = 0; k < 4; k++) { const at = (n, e) => [T.px[n] + T.nx[n] * side * q[n][e][0], T.hy[n] + q[n][e][1], T.pz[n] + T.nz[n] * side * q[n][e][0]];
            const A = at(i, k), B = at(i, k + 1), Cc = at(j, k + 1), D = at(j, k);
            for (const [a, b, c] of [[A, B, Cc], [A, Cc, D]]) { const t = [[a[0], a[2]], [b[0], b[2]], [c[0], c[2]]];
              for (const pt of tris) put(g, clip(pt, t), a, b, c, tone((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3)); } } } }
      st.parks++;
    }
    // (lit as level ground, every normal straight up: the paving does not show the facets of the terrain's cells)
    const level = (m) => { if (!m) return; const n = m.geometry.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0); n.needsUpdate = true; };
    if (!gSett.empty) { const mat = new THREE.MeshLambertMaterial({ map: settTex(), vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); out.ownTex.push(mat.map); level(addM(gSett, mat, false)); }
    if (!gAsf.empty) level(addM(gAsf, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), false));
    st.parkTris = nTri;
    // the walls: short lengths of stone on the ground, each from a little under its lower end
    const RW = rng(LOOK.seed + 73), stone = [0.6, 0.58, 0.53], stoneD = [0.5, 0.49, 0.45];
    for (const wl of WALLS) { const i0 = idx(wl.s[0]), i1 = idx(wl.s[1]); let len = 0;
      const lim = (n) => (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) + WALL_T / 2 + 0.15, pts = [];
      for (let k = 0; k + 1 < wl.p.length; k++) { const [ax, az] = wl.p[k], [bx, bz] = wl.p[k + 1], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 1.5));
        for (let e = k ? 1 : 0; e <= m; e++) pts.push([ax + (bx - ax) * e / m, az + (bz - az) * e / m]); }
      const ok = pts.map(([x, z]) => { if (wl.full) return [x, z]; const n = near(x, z, i0, i1); return wl.way === 228197124 ? (() => { const o = lim(n); if (Math.abs(n.lat) >= o) return [x, z]; const sg = n.lat < 0 ? -1 : 1, i = n.i; return o - Math.abs(n.lat) < 1.6 ? [x + T.nx[i] * sg * (o - Math.abs(n.lat)), z + T.nz[i] * sg * (o - Math.abs(n.lat))] : null; })() : Math.abs(n.lat) >= lim(n) ? [x, z] : null; });
      // (the ground under a wall: the terrain's; under a whole one (`full`), which comes in over the verge, the verge's own strips where it lies on them)
      const gr = !wl.full ? caGround : (x, z) => { const n = near(x, z, i0, i1), i = n.i, si = n.lat > 0 ? 1 : 0, q = vp[si], d = Math.abs(n.lat);
        const dx = T.px[i + 1] - T.px[i], dz = T.pz[i + 1] - T.pz[i], t = Math.max(0, Math.min(1, ((x - T.px[i]) * dx + (z - T.pz[i]) * dz) / (dx * dx + dz * dz || 1)));
        const at = (m) => { const e = q[m]; if (d < e[0][0] || d > e[4][0]) return null; let k = 0; while (k < 3 && d > e[k + 1][0]) k++; const f = (d - e[k][0]) / (e[k + 1][0] - e[k][0] || 1); return T.hy[m] + e[k][1] + (e[k + 1][1] - e[k][1]) * f; };
        const y0 = at(i), y1 = at(i + 1); return y0 === null || y1 === null ? caGround(x, z) : y0 + (y1 - y0) * t; };
      for (let k = 0; k + 1 < ok.length; k++) { const a = ok[k], b = ok[k + 1]; if (!a || !b) continue;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const ya = gr(a[0], a[1]), yb = gr(b[0], b[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, lo = Math.min(ya, yb, gr(mx, mz)) - 0.35;
        box(scen.get(mx, mz), mx, lo, mz, WALL_T, (ya + yb) / 2 + WALL_H - lo, L + 0.06, Math.atan2(-(b[0] - a[0]), b[1] - a[1]), vary(stoneD, RW, 0.03), vary(stone, RW, 0.03)); len += L; }
      st.walls.push(+len.toFixed(1));
    }
  }

  LOOK.extra = (X) => { const { scen, out } = X;
    const RL = rng(LOOK.seed + 71), [x, z] = TOWER, g = scen.get(x, z);
    let y = Infinity; for (const [u, v] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, caGround(x + u * TW / 2, z + v * TW / 2));
    const stone = [0.62, 0.6, 0.55], stoneD = [0.5, 0.49, 0.45], slit = [0.16, 0.16, 0.15], hd = 0.26;   // (the footprint's turn from OpenStreetMap: its sides 0.26 rad off north)
    const c = Math.cos(hd), s = Math.sin(hd), L = (lx, lz) => [x + lx * c - lz * s, z + lx * s + lz * c];   // (the tower's frame: local -z the north face)
    for (let k = 0; k < 3; k++) box(g, x, y - 1.2 + k * 0.9, z, TW - k * 1.6, 1.6, TW - k * 1.6, hd, vary(stoneD, RL, 0.03), vary(stone, RL, 0.03));
    const y0 = y + 1.6, w0 = TW - 6.2, w1 = w0 * 0.84, n = 5, hh = (TH - 4.5) / n;
    for (let k = 0; k < n; k++) {
      const w = w0 + (w1 - w0) * k / (n - 1);
      box(g, x, y0 + k * hh, z, w, hh + 0.02, w, hd, vary(stone, RL, 0.025));
      if (k === 0) continue;   // (the slits: one up each face of the four upper courses)
      const yw = y0 + k * hh + hh * 0.25, f = w / 2 + 0.03;
      for (const [fx, fz, sx, sz] of [[0, -f, 0.5, 0.1], [0, f, 0.5, 0.1], [-f, 0, 0.1, 0.5], [f, 0, 0.1, 0.5]]) { const [px, pz] = L(fx, fz); box(g, px, yw, pz, sx, hh * 0.5, sz, hd, slit); }
    }
    { const [px, pz] = L(0, -w0 / 2 - 0.2); box(g, px, y0, pz, 3.4, 4.8, 0.5, hd, vary(stoneD, RL, 0.02), stone);   // (the door's frame)
      const [qx, qz] = L(0, -w0 / 2 - 0.5); box(g, qx, y0, qz, 2.2, 3.7, 0.12, hd, [0.3, 0.26, 0.2]); }   // (the door)
    const yt = y0 + n * hh;
    box(g, x, yt, z, w1 + 1.0, 0.7, w1 + 1.0, hd, stoneD, stone);   // (the cornice)
    for (const [fx, fz, sx, sz] of [[0, -1, 1, 0], [0, 1, 1, 0], [-1, 0, 0, 1], [1, 0, 0, 1]]) {   // (the parapet round the viewing platform)
      const e = (w1 + 0.6) / 2 - 0.25, [px, pz] = L(fx * e, fz * e);
      box(g, px, yt + 0.7, pz, sx ? w1 + 0.6 : 0.5, 1.1, sz ? w1 + 0.6 : 0.5, hd, vary(stone, RL, 0.03), [0.46, 0.45, 0.42]);
    }
    box(g, x, yt + 0.7, z, w1 + 0.1, 0.15, w1 + 0.1, hd, stoneD, [0.5, 0.49, 0.46]);   // (the platform's floor)
    cyl(g, x, yt + 1.8, z, 0.08, 1.2, 4, [0.55, 0.57, 0.6]);   // (the lightning rod)
    st.towers++;

    { // the steps up to the door, along OpenStreetMap's way: slabs of stone, each a little above the ground under it
      const [[ax, az], [bx, bz]] = STEPS, len = Math.hypot(bx - ax, bz - az), r = Math.atan2(-(bx - ax), bz - az), m = 9, gs = scen.get(ax, az);
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m, sx = ax + (bx - ax) * t, sz = az + (bz - az) * t, gy = caGround(sx, sz);
        box(gs, sx, gy - 0.5, sz, 3.2, 0.72, len / m + 0.05, r, vary(stoneD, RL, 0.03), vary(stone, RL, 0.03));
      }
      st.steps = m;
    }
    { // the flagpole: a white steel mast ~10 m with the national flag (white, green, red: the flag of the country, OpenStreetMap's flag:type=national)
      const [fx, fz] = FLAG, fy = caGround(fx, fz), gf = scen.get(fx, fz);
      box(gf, fx, fy - 0.3, fz, 1.1, 0.6, 1.1, 0, stoneD, stone);
      cyl(gf, fx, fy + 0.3, fz, 0.07, 9.8, 6, [0.86, 0.87, 0.86]);
      const cols = [[0.95, 0.95, 0.94], [0.0, 0.59, 0.43], [0.84, 0.15, 0.0]];
      for (let k = 0; k < 3; k++) box(gf, fx + 1.0, fy + 9.4 - k * 0.42, fz, 1.9, 0.42, 0.04, 0, cols[k]);
      st.flag++;
    }
    // the cannons: the summit's two turned out from the tower; the battery's four abreast in their row (north-south), their muzzles west
    // towards the road (the way they point not in OpenStreetMap: a guess)
    for (const [cx, cz, dir] of CANNONS) cannon(scen.get(cx, cz), cx, cz, dir === 'out' ? Math.atan2(-(cx - x), cz - z) : Math.PI / 2, RL);
    for (const [mx, mz] of MEMORIALS) {   // (the memorial stones: a plain block of grey stone on a low base; no inscription, no name)
      const my = caGround(mx, mz), gm = scen.get(mx, mz), r = RL() * Math.PI;
      box(gm, mx, my - 0.4, mz, 2.2, 0.7, 1.6, r, stoneD, vary(stone, RL, 0.03));
      box(gm, mx, my + 0.3, mz, 1.1, 1.7, 0.5, r, vary(stone, RL, 0.03), [0.56, 0.55, 0.51]);
      st.memorials++;
    }
    { // the spring by the road in the beech forest: a low wall of stone with a pipe, the water into a trough below it, its back to the forest
      const [sx, sz] = SPRING, sy = caGround(sx, sz), gw = scen.get(sx, sz), r = Math.atan2(-(SPRING_ROAD[0] - sx), SPRING_ROAD[1] - sz);   // (its face to the road)
      const c2 = Math.cos(r), s2 = Math.sin(r), W = (lx, lz) => [sx + lx * c2 - lz * s2, sz + lx * s2 + lz * c2];
      box(gw, sx, sy - 0.4, sz, 1.8, 1.9, 0.5, r, vary(stoneD, RL, 0.03), stone);   // (the wall)
      let [px, pz] = W(0, 0.55); box(gw, px, sy - 0.2, pz, 1.2, 0.6, 0.6, r, stoneD, [0.3, 0.38, 0.42]);   // (the trough, the water in it)
      [px, pz] = W(0, 0.38); box(gw, px, sy + 0.85, pz, 0.06, 0.06, 0.3, r, [0.5, 0.48, 0.4]);   // (the pipe)
      st.spring++;
    }
    parks(X);
    out.sipka = st;   // (what was planted and built: the tests)
  };

  World.ext.sipka = (scene, tex, opts) => API.buildPrelaz(scene, tex, opts, LOOK);
})();
