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
    seed: 6600, board: 'SHIPKA', sub: 'STARA PLANINA', banner: ['SHIPKA PASS', '4 HAIRPINS · SHIPKA PEAK'],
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
    sheep: 0, portal: 0, bankS: [4100, 5200], vergeN: 1, mouthLine: 1, cragK: 0.45, aoCell: 380,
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
    PP = P; st = { beech: 0, edge: 0, conifer: 0, towers: 0 };
    st.cannons = 0; st.flag = 0; st.steps = 0; st.memorials = 0; st.spring = 0;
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
  LOOK.extra = ({ scen, out }) => {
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
    out.sipka = st;   // (what was planted and built: the tests)
  };

  World.ext.sipka = (scene, tex, opts) => API.buildPrelaz(scene, tex, opts, LOOK);
})();
