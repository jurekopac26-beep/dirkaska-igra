/* =========================================================================
   WORLD — Lahıc, Azerbaijan (docs/proge/lahic.md): the narrow road up the gorge of the Girdimançay from Qəndov to the old village of the
   coppersmiths in the southern Greater Caucasus, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a
   look of its own (PL_LOOK.lahic) and its own landmarks and trees (L.pre, L.extra, L.treeGeo, L.tree): the broadleaf forest of the gorge's
   slopes (oak, hornbeam and, on the shady sides, oriental beech; hazel in the undergrowth), the walnuts in the meadows, the small mosque of
   Namazgah with its short minaret, the two viewpoints and the observation deck over the drop to the river (a steel guardrail on that side
   all the way: the user's choice, no falling over the edge), the stone fountain at the village's edge, the haystacks on their poles, and in
   Lahıc its houses of river stone and timber under tin roofs, a coppersmith's pots on a bench. Places from OpenStreetMap (ODbL 1.0); all
   generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { TAU, box, caGround, cone, cyl, gable, ouRod, rng, vary, vrFar, vrLC, vrNear } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ---- the look: the gorge in late August: the broadleaf forest dense and dark on both slopes, the meadows round the hamlets going dry and
     gold, the grey-brown shale in the cuts and the screes, the river's wide grey bed of gravel far below; Azerbaijan's road markings (white,
     the centre line dashed 3 m / 9 m) and signs (the red chevrons, the red-bordered triangles), the guardrail on the side of the drop ---- */
  const LOOK = API.PL_LOOK.lahic = {
    seed: 6272, board: 'LAHIC', sub: 'İSMAYILLI', banner: ['LAHIC', '1.199 M'],
    grass: [0.43, 0.47, 0.26], grassDry: [0.57, 0.53, 0.35], grassLush: [0.3, 0.44, 0.2], shrub: [0.16, 0.25, 0.12],
    rock: [0.5, 0.47, 0.43], rockWarm: [0.56, 0.51, 0.44], lichen: [0.44, 0.44, 0.38], scree: [0.55, 0.53, 0.49],
    sat: 0.5, satV: 1.0, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.5, 0.47, 0.43], [0.44, 0.42, 0.39], [0.56, 0.52, 0.46], [0.4, 0.38, 0.36], [0.52, 0.5, 0.47], [0.47, 0.43, 0.38]],   // (the shale and the sandstone of the gorge: grey-brown, darker than limestone, flaking)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 60,
    chev: ['#d8261c', '#ffffff'], warn: 'tri', rail: 'steel', shoulder: [0.5, 0.48, 0.44],
    crowd: 0.5,   // (few people by this road: half the shared builder's crowds)
    fans: [[0.86, 0.14, 0.12], [0.2, 0.3, 0.6], [0.95, 0.95, 0.95], [0.3, 0.5, 0.3], [0.72, 0.62, 0.42], [0.55, 0.6, 0.68], [0.8, 0.45, 0.2], [0.48, 0.4, 0.5]],
    cars: [[0.9, 0.9, 0.88], [0.72, 0.73, 0.74], [0.62, 0.6, 0.55], [0.6, 0.14, 0.12], [0.45, 0.46, 0.48], [0.3, 0.42, 0.6]],
    roofs: [[0.55, 0.57, 0.58], [0.58, 0.28, 0.18], [0.32, 0.43, 0.33], [0.46, 0.47, 0.48], [0.5, 0.3, 0.22]],   // (the tin roofs: plain zinc, painted rust-red and dull green, some rusted)
    sheep: 1, portal: 0,
    // (the far slopes: the meadows low down, the forest to ~1,900-2,000 m, the subalpine grass above it, bare rock on the main ridge from
    // ~2,700 m; no snow on it in late August)
    far: { lo: [0.45, 0.48, 0.29], hi: [0.56, 0.54, 0.5], dw: [0.4, 0.47, 0.27], snow: 9000, tree: [2000, 1800], fc: [0.13, 0.22, 0.11], dwb: [1850, 2050, 2700, 2500], rk: [2700, 3100] },
  };

  /* ---- the places of the landmarks (OpenStreetMap, game metres: x east, z south from the start line; the river and the drop on the left
     from the bridge on) ---- */
  const MOSQUE = [865.9, -1904.8];   // (Namazgah's small mosque, on the right above the road)
  const VIEWS = [[1281.6, -2287.0], [3598.1, -2585.3]];   // (the two viewpoints on the left, over the gorge)
  const DECK = [2953.6, -2593.4];   // (the observation deck on the left, out over the drop)
  const FOUNTAIN = [4710.1, -2890.1];   // (the stone fountain at the edge of Lahıc)
  const VILLAGE = [7040, 7490];   // (Lahıc's houses along the road: metres after the start line, past the line to the end of the road's run)
  const marks = [];   // (the build under way: [what, x, z, heading, side, road index] where each landmark stands)

  // a place by the road beyond its barrier: the map's point, moved out along the road's normal when it lies within the road's room (o: metres
  // beyond the barrier); [x, z, the road's heading there, the side, the road's index]
  function besideRoad(x0, z0, o) {
    const n = vrNear(x0, z0); let x = x0, z = z0; if (n.i < 0) return [x, z, 0, 1, 0];
    const i = n.i, sd = n.lat >= 0 ? 1 : -1, bar = sd > 0 ? T.br[i] : T.bl[i];
    if (Math.abs(n.lat) < bar + o) { const to = sd * (bar + o); x += T.nx[i] * (to - n.lat); z += T.nz[i] * (to - n.lat); }
    return [x, z, T.hd[i], sd, i];
  }
  // the far model's slope at a place (rise over run across 8 m): the houses and haystacks only where the ground is not too steep
  const slopeAt = (x, z) => Math.max(Math.abs(vrFar(x + 4, z) - vrFar(x - 4, z)), Math.abs(vrFar(x, z + 4) - vrFar(x, z - 4))) / 8;

  let PP = null, st = null;   // (the build's terrain (its noise) and what was built and planted: the tests)

  /* ---- before the terrain: the landmarks' level plots (P.pads) and room (no trees, rocks or people there), Lahıc's houses (blds: the shared
     builder draws them, stone below and timber above under a tin roof, as the village's are) ---- */
  LOOK.pre = function ({ P, exclPush, blds }) {
    PP = P; marks.length = 0;
    st = { oak: 0, hornbeam: 0, beech: 0, hazel: 0, walnut: 0, houses: 0, mosques: 0, views: 0, decks: 0, fountains: 0, copper: 0, hay: 0 };
    const pad = (x, z, r, h) => P.pads.push({ x, z, r, b: 9, h });
    { const [x, z, hd, sd, i] = besideRoad(MOSQUE[0], MOSQUE[1], 5.5); marks.push(['mosque', x, z, hd, sd, i]); pad(x, z, 7, Math.min(vrFar(x, z), T.hy[i] + 1.5)); exclPush(x, z, 9); }
    for (const [x0, z0] of VIEWS) { const [x, z, hd, sd, i] = besideRoad(x0, z0, 2.6); marks.push(['view', x, z, hd, sd, i]); pad(x, z, 3.2, T.hy[i] - 0.3); exclPush(x, z, 4.5); }
    { const [x, z, hd, sd, i] = besideRoad(DECK[0], DECK[1], 3.2); marks.push(['deck', x, z, hd, sd, i]); exclPush(x, z, 5.5); }
    { const [x, z, hd, sd, i] = besideRoad(FOUNTAIN[0], FOUNTAIN[1], 1.4); marks.push(['fountain', x, z, hd, sd, i]); exclPush(x, z, 2.4); }
    // the houses of Lahıc: both sides of the road at the village's edge, a few metres back from it, their long sides along it; none on the
    // steep slopes, on the road's other legs or on OpenStreetMap's houses
    const RH = rng(LOOK.seed + 31), osm = blds.slice();
    for (let d = VILLAGE[0]; d < VILLAGE[1]; d += 20 + RH() * 12) for (const side of [-1, 1]) {
      const skip = RH() < 0.25, Lh = 8 + RH() * 5, Wh = 6 + RH() * 2.5, back = 3.5 + RH() * 5;
      const s = T.startS + d; if (skip || s > T.len - 6) continue;
      const i = T.idx(s), o = (side > 0 ? T.br[i] : T.bl[i]) + back + Wh / 2, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
      const n = vrNear(x, z); if (n.i >= 0 && Math.abs(n.lat) < (n.lat >= 0 ? T.br[n.i] : T.bl[n.i]) + Wh / 2 + 1.5) continue;
      if (slopeAt(x, z) > 0.55 || osm.some(b => Math.hypot(b.x - x, b.z - z) < 14) || blds.some(b => b !== null && Math.hypot(b.x - x, b.z - z) < (Lh + b.L) / 2 + 1)) continue;
      blds.push({ x, z, L: Lh, W: Wh, ang: T.hd[i], h: 0, kind: 0 }); exclPush(x, z, Math.hypot(Lh, Wh) / 2 + 2.5); st.houses++;
    }
    { const [x, z, hd, sd, i] = besideRoad(...(() => { const i = T.idx(T.startS + 7228); return [T.px[i] + T.nx[i] * 20, T.pz[i] + T.nz[i] * 20]; })(), 1.1); marks.push(['copper', x, z, hd, sd, i]); exclPush(x, z, 1.8); }
    // the haystacks on their poles in the meadows round Namazgah and below Lahıc (the grass, gentle ground, 12-45 m from the road)
    const RS = rng(LOOK.seed + 37);
    for (const [d0, d1] of [[2300, 2950], [6600, 7300]]) for (let d = d0; d < d1; d += 25 + RS() * 30) {
      const side = RS() < 0.5 ? -1 : 1, off = 12 + RS() * 33, s = T.startS + d, i = T.idx(s);
      const o = (side > 0 ? T.br[i] : T.bl[i]) + off, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
      if (vrLC(x, z) !== 0 || slopeAt(x, z) > 0.45) continue;
      const n = vrNear(x, z); if (n.i >= 0 && Math.abs(n.lat) < (n.lat >= 0 ? T.br[n.i] : T.bl[n.i]) + 4) continue;
      if (blds.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 4)) continue;
      marks.push(['hay', x, z, T.hd[i], side, i]); exclPush(x, z, 2.4);
    }
  };

  /* ---- the trees in the soft look of the game's trees (Drevesa A, docs/drevesa-a.md: AB, aPuff, aTrunk); unit height 1, the instances
     scale and tint them ---- */
  // a slim tube from a to b (n sides: 2n faces, 2n vertices), radius ra at a and rb at b, darker at a: a limb, a bamboo's culm
  function tube(b, a, e, ra, rb, n, col) {
    const dx = e[0] - a[0], dy = e[1] - a[1], dz = e[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, ux = dx / l, uy = dy / l, uz = dz / l;
    let px = -uz, py = 0, pz = ux, pl = Math.hypot(px, pz); if (pl < 1e-6) { px = 1; pz = 0; pl = 1; } px /= pl; pz /= pl;
    const qx = uy * pz - uz * py, qy = uz * px - ux * pz, qz = ux * py - uy * px, lo = [col[0] * 0.78, col[1] * 0.78, col[2] * 0.78], bot = [], top = [];
    for (let k = 0; k < n; k++) {
      const an = k / n * TAU + 0.3, c = Math.cos(an), s = Math.sin(an), nx = px * c + qx * s, ny = py * c + qy * s, nz = pz * c + qz * s;
      bot.push(b.v(a[0] + nx * ra, a[1] + ny * ra, a[2] + nz * ra, nx, ny, nz, lo)); top.push(b.v(e[0] + nx * rb, e[1] + ny * rb, e[2] + nz * rb, nx, ny, nz, col));
    }
    const i1 = [a[0] + dx / 3, a[1] + dy / 3, a[2] + dz / 3], i2 = [a[0] + dx * 2 / 3, a[1] + dy * 2 / 3, a[2] + dz * 2 / 3];   // (each face turned away from the axis by it)
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.t(bot[k], bot[j], top[j], i1); b.t(bot[k], top[j], top[k], i2); }
  }
  function oakGeo() {   // the oak (Georgian and Caucasian oak): a short stout trunk forking into three limbs under a broad, uneven crown of dark clumps, wider than tall
    const b = new API.AB(), R = rng(6281), col = [0.16, 0.26, 0.11], bark = [0.34, 0.3, 0.26];
    API.aTrunk(b, 0, -0.02, 0, 0.045, 0.42, 5, bark, 0.032);
    tube(b, [0, 0.34, 0], [0.22, 0.58, 0.06], 0.026, 0.013, 3, bark); tube(b, [0, 0.36, 0], [-0.2, 0.56, -0.1], 0.024, 0.012, 3, bark); tube(b, [0, 0.38, 0], [0.02, 0.62, 0.22], 0.022, 0.012, 3, bark);
    for (const [x, y, z, r, sy] of [[0, 0.76, 0, 0.3, 0.6], [0.28, 0.64, 0.1, 0.25, 0.6], [-0.27, 0.66, -0.12, 0.25, 0.58], [0.08, 0.62, -0.28, 0.23, 0.62], [-0.1, 0.63, 0.27, 0.23, 0.6], [0.14, 0.86, 0.12, 0.18, 0.65]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.1), R, 0.32, 0.55, 1.15);
    return b.geometry();
  }
  function hornbeamGeo() {   // the hornbeam: a grey, fluted trunk under a dense egg-shaped crown, taller than wide, a fresher green than the oak's
    const b = new API.AB(), R = rng(6283), col = [0.2, 0.31, 0.13];
    API.aTrunk(b, 0, -0.02, 0, 0.03, 0.5, 5, [0.5, 0.5, 0.47]);
    for (const [x, y, z, r, sy] of [[0, 0.78, 0, 0.24, 0.95], [0.15, 0.6, 0.05, 0.2, 0.9], [-0.14, 0.62, -0.06, 0.2, 0.9], [0.03, 0.56, -0.16, 0.18, 0.9], [-0.04, 0.55, 0.16, 0.18, 0.9]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.28, 0.55, 1.12);
    return b.geometry();
  }
  function beechGeo() {   // the oriental beech of the shady slopes: a tall smooth silver-grey trunk bare to half its height under a high domed crown in layers
    const b = new API.AB(), R = rng(6287), col = [0.18, 0.3, 0.12], bark = [0.6, 0.6, 0.57];
    API.aTrunk(b, 0, -0.02, 0, 0.026, 0.62, 5, bark, 0.02);
    tube(b, [0, 0.5, 0], [0.15, 0.7, 0.04], 0.016, 0.009, 3, bark); tube(b, [0, 0.52, 0], [-0.13, 0.72, -0.06], 0.015, 0.009, 3, bark);
    for (const [x, y, z, r, sy] of [[0, 0.86, 0, 0.25, 0.5], [0.2, 0.74, 0.06, 0.22, 0.5], [-0.2, 0.75, -0.06, 0.22, 0.5], [0.05, 0.7, -0.2, 0.2, 0.52], [-0.05, 0.7, 0.2, 0.2, 0.52], [0, 0.6, 0, 0.26, 0.35]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.07), R, 0.25, 0.55, 1.12);
    return b.geometry();
  }
  function hazelGeo() {   // the hazel of the undergrowth and the forest's edges (with the hawthorn and dogwood of the shiblyak): many thin stems from one foot under loose round clumps
    const b = new API.AB(), R = rng(6289), col = [0.2, 0.3, 0.13], stem = [0.42, 0.36, 0.3];
    for (let k = 0; k < 5; k++) { const an = (k + R() * 0.5) / 5 * TAU, c = Math.cos(an), s = Math.sin(an); tube(b, [c * 0.03, -0.02, s * 0.03], [c * 0.28, 0.62, s * 0.28], 0.018, 0.01, 3, stem); }
    for (const [x, y, z, r, sy] of [[0, 0.66, 0, 0.32, 0.6], [0.3, 0.52, 0.08, 0.26, 0.62], [-0.28, 0.54, -0.1, 0.27, 0.6], [0.06, 0.48, -0.3, 0.24, 0.62], [-0.06, 0.48, 0.3, 0.24, 0.62]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.1), R, 0.35, 0.55, 1.12, -0.5);
    return b.geometry();
  }
  LOOK.treeGeo = () => [oakGeo(), hornbeamGeo(), beechGeo(), hazelGeo()];   // (the kinds own, own + 1, own + 2, own + 3 of LOOK.tree)

  /* ---- each tree the shared builder plants (its place by the land cover, its random numbers r2..r4: none of our own): the forest's tall
     trees (lc 1) are oriental beech in its stands on the shady slopes (a slow noise, about a quarter of the forest), else oak and hornbeam
     about half and half; its shrubs (the dwarf pine of the Alps) the hazel bushes, taller; a few of the meadows' shrubs (lc 0) lone walnuts,
     more near the hamlets; the juniper as the shared builder's ---- */
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (c === 1 && sp === 0) {
      const u = r3 / 0.7;   // (sp 0 in the forest: r3 < 0.7)
      if (PP && PP.n2(x * 0.45 + 210, z * 0.45 - 90) + (r4 - 0.5) * 0.2 > 0.66) { st.beech++; const h = 18 + r4 * 10; return [own + 2, h, h * (0.5 + r2 * 0.14), [0.9 + r2 * 0.16, 0.93 + r4 * 0.12, 0.9 + u * 0.12]]; }
      if (u < 0.52) { st.oak++; const h = 12 + r4 * 9; return [own, h, h * (0.72 + r2 * 0.2), [0.88 + r2 * 0.18, 0.9 + r4 * 0.14, 0.88 + u * 0.14]]; }
      st.hornbeam++; const h = 10 + r4 * 8; return [own + 1, h, h * (0.5 + r2 * 0.12), [0.9 + r2 * 0.16, 0.94 + r4 * 0.12, 0.9 + u * 0.1]];
    }
    if (c === 0 && sp !== 0 && r2 < 0.1) { st.walnut++; const v = r2 / 0.1, h = 9 + r4 * 7; return [own, h, h * (0.85 + v * 0.2), [1.05 + v * 0.12, 1.08 + r4 * 0.1, 0.95]]; }   // (a lone walnut in the meadow: the oak's broad crown, lighter)
    if (sp === 1) { st.hazel++; const h = 1.8 + r4 * 2.6; return [own + 3, h, h * (1.0 + r2 * 0.5), [0.9 + r3 * 0.18, 0.94 + r4 * 0.12, 0.9]]; }
    return [sp, hgt, wid, col];
  };

  /* ---- the landmarks, after the rest of the gorge is built ---- */
  LOOK.extra = function ({ scen, out }) {
    const RL = rng(LOOK.seed + 71), G = (x, z) => caGround(x, z);
    const stone = [0.52, 0.49, 0.44], cobble = [0.46, 0.43, 0.39], lime = [0.88, 0.86, 0.8], zinc = [0.55, 0.57, 0.58], wood = [0.46, 0.34, 0.22], steel = [0.62, 0.64, 0.66], dark = [0.12, 0.13, 0.15];
    const lowest = (x, z, c, s, Lb, Wb) => { let lo = 1e9; for (const [u, v] of [[-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2], [Lb / 2, Wb / 2], [-Lb / 2, Wb / 2], [0, 0]]) lo = Math.min(lo, G(x + c * u - s * v, z + s * u + c * v)); return lo; };
    for (const [what, x, z, hd, sd, i] of marks) {
      const g = scen.get(x, z), y = G(x, z), c = Math.cos(hd), s = Math.sin(hd), nx = -s * sd, nz = c * sd;   // (nx, nz: the way from the road out to it)
      if (what === 'mosque') {   // Namazgah's mosque: a small hall of whitewashed stone on a stone plinth, a low hipped tin roof, three tall windows and the door to the road, the short minaret at its corner
        const Lm = 10, Wm = 7.5, cx = x + nx * (Wm / 2 - 1.5), cz = z + nz * (Wm / 2 - 1.5), lo = lowest(cx, cz, c, s, Lm, Wm), H = 4.4;
        box(g, cx, lo - 0.8, cz, Lm + 0.4, 1.4, Wm + 0.4, hd, stone, stone, true);
        box(g, cx, lo + 0.6, cz, Lm, H, Wm, hd, vary(lime, RL, 0.02), null, true);
        gable(g, cx, lo + 0.6 + H, cz, Lm + 0.6, Wm + 0.6, 1.5, hd, zinc, lime);
        const fx = cx - nx * (Wm / 2 + 0.03), fz = cz - nz * (Wm / 2 + 0.03);   // (the front, to the road)
        for (const u of [-3.2, 3.2, -1.1, 1.1]) box(g, fx + c * u, lo + 1.6, fz + s * u, 0.9, 1.9, 0.06, hd, [0.18, 0.24, 0.26]);
        box(g, fx, lo + 0.6, fz, 1.2, 2.3, 0.08, hd, [0.36, 0.26, 0.18]);
        const mx = cx + c * (Lm / 2 + 1.2) - nx * (Wm / 2 - 1.2), mz = cz + s * (Lm / 2 + 1.2) - nz * (Wm / 2 - 1.2), my = G(mx, mz);
        cyl(g, mx, my - 0.5, mz, 1.0, 1.3, 8, stone, stone, 1.0);
        cyl(g, mx, my + 0.8, mz, 0.8, 8.2, 8, lime, lime, 0.72);
        cyl(g, mx, my + 9.0, mz, 1.15, 0.3, 8, lime, lime, 1.15);   // (the balcony)
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; cyl(g, mx + Math.cos(a) * 1.05, my + 9.3, mz + Math.sin(a) * 1.05, 0.03, 0.8, 4, steel); }
        cyl(g, mx, my + 9.3, mz, 0.62, 2.0, 8, lime, lime, 0.6);
        cone(g, mx, my + 11.3, mz, 0.85, 2.4, 8, zinc, zinc, 0);
        cyl(g, mx, my + 13.6, mz, 0.03, 0.9, 4, steel, steel);
        st.mosques++;
      } else if (what === 'view' || what === 'deck') {   // a viewpoint: a terrace of stone built out over the slope at the road's level, a low parapet of stone (the deck: its steel railing) on its far side, a bench facing the gorge
        const deck = what === 'deck', Lv = deck ? 7 : 5, Wv = deck ? 4.2 : 3.4, yt = T.hy[i] - 0.25, cx = x + nx * (deck ? 0.8 : 0), cz = z + nz * (deck ? 0.8 : 0);
        const lo = Math.min(lowest(cx, cz, c, s, Lv, Wv), yt - 0.6) - 0.6, top = deck ? [0.64, 0.63, 0.6] : [0.6, 0.58, 0.53];
        box(g, cx, lo, cz, Lv, yt - lo, Wv, hd, vary(cobble, RL, 0.04), top);
        const ex = cx + nx * (Wv / 2 - 0.2), ez = cz + nz * (Wv / 2 - 0.2);
        if (deck) {   // (the railing: posts every metre and a top and middle rail, round its three outer sides)
          const P = (u, v) => [cx + c * u + nx * v, cz + s * u + nz * v];
          const ring = [[-Lv / 2 + 0.1, -Wv / 2 + 0.6], [-Lv / 2 + 0.1, Wv / 2 - 0.1], [Lv / 2 - 0.1, Wv / 2 - 0.1], [Lv / 2 - 0.1, -Wv / 2 + 0.6]];
          for (let k = 0; k < 3; k++) {
            const [a0, b0] = ring[k], [a1, b1] = ring[k + 1], n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0)));
            for (let q = 0; q <= n; q++) { const [px, pz] = P(a0 + (a1 - a0) * q / n, b0 + (b1 - b0) * q / n); cyl(g, px, yt, pz, 0.03, 1.05, 4, steel); }
            for (const h of [1.05, 0.55]) { const [ax, az] = P(a0, b0), [bx, bz] = P(a1, b1); ouRod(g, [ax, yt + h, az], [bx, yt + h, bz], 0.03, steel, 4); }
          }
          st.decks++;
        } else {
          box(g, ex, yt - 0.1, ez, Lv, 0.75, 0.45, hd, vary(stone, RL, 0.05), [0.62, 0.6, 0.55]);
          st.views++;
        }
        const bx = cx + nx * 0.2, bz = cz + nz * 0.2;   // (the bench: timber slats on two stone blocks, facing the gorge)
        for (const u of [-0.7, 0.7]) box(g, bx + c * u, yt, bz + s * u, 0.25, 0.42, 0.4, hd, [0.58, 0.56, 0.52]);
        box(g, bx, yt + 0.42, bz, 1.8, 0.07, 0.42, hd, wood);
      } else if (what === 'fountain') {   // the stone fountain (bulaq): a wall of river cobbles with a dark arched niche, a steel spout, a long stone trough at its foot
        const ox = x + nx * 0.45, oz = z + nz * 0.45;
        box(g, ox, y - 0.5, oz, 2.6, 2.4, 0.6, hd, vary(cobble, RL, 0.04), [0.56, 0.53, 0.48]);
        box(g, x + nx * 0.14, y + 0.5, z + nz * 0.14, 1.1, 1.1, 0.04, hd, dark);
        cyl(g, x + nx * 0.14, y + 1.6, z + nz * 0.14, 0.55, 0.05, 8, dark, dark, 0.55);
        ouRod(g, [x + nx * 0.12, y + 0.95, z + nz * 0.12], [x - nx * 0.25, y + 0.9, z - nz * 0.25], 0.03, steel, 4);
        box(g, x - nx * 0.3, y - 0.3, z - nz * 0.3, 2.2, 0.7, 0.65, hd, [0.58, 0.56, 0.52], [0.16, 0.24, 0.26]);
        st.fountains++;
      } else if (what === 'copper') {   // by a house's wall: a coppersmith's pots and jugs on a timber bench (no sign, no name)
        box(g, x, y - 0.1, z, 2.0, 0.55, 0.5, hd, wood, [0.5, 0.38, 0.25]);
        const CU = [[0.74, 0.44, 0.24], [0.68, 0.4, 0.22], [0.78, 0.5, 0.3]];
        for (let k = 0; k < 5; k++) { const u = -0.8 + k * 0.4, r = 0.13 + RL() * 0.08, h = 0.25 + RL() * 0.25, col = CU[k % 3];
          cyl(g, x + c * u, y + 0.45, z + s * u, r, h, 8, col, col, r * (k % 2 ? 0.55 : 0.9)); }
        st.copper++;
      } else if (what === 'hay') {   // a haystack on its pole: the hay stacked round a tall pole, its top coming to a point, the pole's tip above it
        const r = 1.3 + RL() * 0.5, h = 2.4 + RL() * 0.8, col = vary([0.62, 0.56, 0.36], RL, 0.06);
        cyl(g, x, y - 0.3, z, r, 1.0, 9, col, col, r * 1.02);
        cone(g, x, y + 0.7, z, r * 1.02, h, 9, col, col, 0);
        cyl(g, x, y + 0.7 + h - 0.3, z, 0.05, 1.0, 4, [0.4, 0.33, 0.25], [0.4, 0.33, 0.25]);
        st.hay++;
      }
      out.marks[what] = (out.marks[what] || 0) + 1;
    }
    out.lahic = st;   // (what was built and planted: the tests)
  };

  World.ext.lahic = (scene, tex, opts) => API.buildPrelaz(scene, tex, opts, LOOK);
})();
