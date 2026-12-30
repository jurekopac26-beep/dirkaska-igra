/* =========================================================================
   WORLD — Koli, Finska (theme 'koli'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's own style and
   its own things in S.extra (decision O-28-11, docs/proge/koli-dodelava.md). Sources: OpenStreetMap (the road, the buildings, the lifts, the
   runs), Copernicus DEM GLO-30 (the ridge), ESA WorldCover 2021 (the forest), nationalparks.fi/koli (the rock, the tykky, the trees).
   The upper Ylä-Kolintie climbs out of the taiga to Ylä-Koli under the bare summit of Ukko-Koli (347 m, 253 m over the lake Pielinen). Its own
   things, all merged into the scenery's chunks (no draw calls of their own):
   - the quartzite: the white quartzite of Ukko-Koli and Akka-Koli in tilted slabs, stepping down the dip in clusters, a thin snow cap on the flatter
     ones; thick on the ridge east of the finish (x 1050-1350, z 2135-2685 in the game: crest over ~310 m) and beside the upper road where it is
     steep or high (the upper road from ~3.1 km on, 4-60 m off the asphalt);
   - the tykky: tall spruces under thick crown snow and rime, bent into white columns with a little green showing, above ~270 m (the village, the
     ridge, the summit), 5-150 m off the road; lower down the shared builder's snowy spruces;
   - the birches of the lower slopes: bare white trunks with dark marks and a black foot, thin dark twigs, in groups of one to three at the forest's
     edge beside the lower road up to ~3.1 km (6-40 m out);
   - the taiga itself (S.trees): denser, spruce before pine 2 : 1, taller (9-19 m); the summit's bare rock kept clear of trees;
   - Ylä-Koli's buildings (S.bld): walls in the Finnish red and yellow ochre, white and grey timber; dark and grey sheet roofs.
   - the places by the road from OpenStreetMap (O-28-49, the second round): the 60 m lattice mast by the finish, the funicular over the hairpin
     on its low deck, the concrete stairs with handrails (117, 70, 58 and 10 steps), the zebra crossing and the bicycle stands at the upper car
     park, the hotel's retaining wall, the ski tracks' map at the start, the groomed ski tracks (a skating lane and a classic track), and the bare
     quartzite and cliffs the map has beside the upper road (OSM); the third round (O-28-6): the bus stops' signs (seven since the lower road, 9. 12. 2026) (a pole, the blue square
     with a white bus) and the drinking-water tap past the finish; the fourth (5. 12. 2026): the open snowy fields beside the lower road kept clear
     of trees (landuse=farmland, meadow)
   - the user's answers of 23. 12. 2026 (gozd 2, krpe 3, pas 2; the survey per 200 m, docs/proge/koli.md): a belt of snowy spruces right behind
     the barrier, as dense and as tall per 200 m as the sources have the crowns beside the road (SEC); the ploughed bank clean and white (the
     roadside look under an id of its own, so the grey and blue patches of js/world-chase-bt52.js stay away); on the outer part of the snowy strip
     between the asphalt and the barrier young spruces, bushes and stones under the snow, none of them an obstacle
   No signs, inscriptions or names. The roadside ground of the chase camera stays js/world-chase-bt*.js's (goreRob).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore) return;
  const QZ = [[0.45, 0.46, 0.46], [0.4, 0.41, 0.42], [0.5, 0.5, 0.49], [0.36, 0.37, 0.38]], CLIFFC = [[0.34, 0.35, 0.36], [0.42, 0.43, 0.43], [0.37, 0.38, 0.39], [0.45, 0.45, 0.45]];   // quartzite: pale to mid grey (against the snow)
  const SNOWC = [0.93, 0.95, 0.99], RIME = [0.88, 0.91, 0.96], NEEDLE = [0.16, 0.26, 0.17], NEEDLE2 = [0.2, 0.31, 0.2];
  const BIRCH = [0.9, 0.89, 0.85], BIRCH2 = [0.84, 0.83, 0.79], FOOT = [0.3, 0.27, 0.25], MARK = [0.2, 0.19, 0.18], TWIG = [0.34, 0.25, 0.24];   // (the winter crown of the birch: a red-brown haze)
  const SUMMIT = [1209.7, 2455.2];   // Ukko-Koli's top in the game's DEM (x east, z south)
  let PLAN = null;   // (the positions keepOut chose, drawn by extra)
  World.api.sync.push(() => { PLAN = null; if (World.ext.koli) World.ext.koli.plan = World.ext.koli.face = null; });   // (the plan's wireOff and offSide and the face's yAt hold the whole world they are from: not through the other tracks)

  /* ---- the survey per 200 m from the start (docs/proge/koli.md, 23. 12. 2026): the crowns' share in % within 60 m of the road by the sources
     [left, right], and within 5-15 m by the sources and in the game before this [left: sources, game; right: sources, game]. Sources: ESA
     WorldCover 2021 and the canopy height of Meta and WRI (both CC BY 4.0). The belt of spruces fills what the game lacks beside the road;
     its height follows the 60 m share between the survey's two anchors (7 m by the village and the fields, 17 m in the forest at 2.6-2.8 km):
     an estimate between them ---- */
  const SEC = [[96, 79, 84, 8, 54, 10], [85, 55, 79, 15, 52, 20], [38, 20, 29, 6, 7, 1], [59, 60, 7, 10, 25, 12], [12, 58, 4, 4, 13, 20],
    [56, 10, 27, 8, 11, 17], [37, 24, 15, 12, 32, 6], [27, 62, 10, 10, 64, 11], [63, 65, 44, 14, 32, 7], [38, 53, 21, 15, 40, 8],
    [66, 17, 0, 14, 22, 4], [60, 57, 29, 4, 68, 2], [94, 47, 73, 8, 72, 8], [90, 97, 43, 1, 88, 17], [85, 88, 41, 12, 82, 26],
    [83, 41, 35, 8, 54, 7], [79, 83, 30, 15, 61, 8], [79, 35, 58, 8, 18, 5], [79, 80, 53, 3, 75, 2], [67, 85, 46, 7, 73, 3]];
  const BELT = 0.7;   // (the belt's share of the missing crowns: the phone budget of 900 thousand vertices keeps it under 1)
  const secAt = (m) => SEC[Math.max(0, Math.min(SEC.length - 1, Math.floor(m / 200)))];
  const secH = (m) => {   // (the trees' height at m metres from the start, between the sections' middles)
    const hk = (j) => { const e = SEC[Math.max(0, Math.min(SEC.length - 1, j))]; return 7 + 10 * Math.max(0, Math.min(1, ((e[0] + e[1]) / 2 - 30) / 63.5)); };
    const f = m / 200 - 0.5, k = Math.floor(f); return hk(k) + (hk(k + 1) - hk(k)) * (f - k);
  };
  const TRUNK = [0.3, 0.25, 0.21], TWIGS = [0.3, 0.23, 0.2], STONE = [[0.46, 0.46, 0.47], [0.56, 0.55, 0.54]];
  // a spruce of the belt: a trunk and three or four tiers of drooping branches, unequal in their steps up the trunk, their width, their turn
  // and their lean. A tier is one skirt from the branch tips over a shoulder to a point inside the tier above, and the snow is
  // poured into the needles with the vertex colours: dark needles at the hanging tips, white from the shoulder up, a tip here and there laden
  // white. No white cone over a green one any more: from close by they read as hard white and green rings beside the shared builder's soft
  // trees (the review of 23. 12. 2026). Second round (review 7979019158): seven or eight sides and an evener rim instead of five or six, the
  // shoulder green under a light rime and fewer laden tips, so a tier no longer reads as a white angular slab from above.
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  function beltSpruce(g, x, y, z, h, R, A) {
    const n = h < 9 ? 3 : 4, S = h < 14 ? 7 : 8, TAU = A.TAU, t0 = h * (0.1 + R() * 0.08), w = h * (0.17 + R() * 0.05);
    const st = [0]; for (let k = 0; k < n; k++) st.push(st[k] + (1 - k * 0.1) * (0.72 + R() * 0.56));   // (the tiers' feet: unequal steps)
    const Y = st.map(v => y + t0 + (h - t0) * v / st[n]), rad = []; for (let k = 0; k < n; k++) rad.push(w * (1 - st[k] / st[n] * 0.72) * (0.86 + R() * 0.28));
    A.cyl(g, x, y - 0.7, z, Math.max(0.1, h * 0.017), Y[1] - y + 0.7, 3, TRUNK, TRUNK);
    let rot = R() * TAU;
    for (let k = 0; k < n; k++) {
      const top = k === n - 1, r = rad[k], dy = (top ? y + h : Y[k + 1]) - Y[k], Yt = top ? y + h : Y[k + 1] + (Y[k + 2] - Y[k + 1]) * 0.6, ap = [x, Yt, z];
      const cx = x + (R() - 0.5) * r * 0.14, cz = z + (R() - 0.5) * r * 0.14, u = 0.03 + R() * 0.04, dark = [NEEDLE[0] - u, NEEDLE[1] - u, NEEDLE[2] - u], inn = [cx, Y[k] + dy * 0.2, cz];
      const P0 = [], P1 = [], C0 = [], C1 = [], N0 = [], N1 = []; rot += 0.4 + R() * 1.3;
      // (the normals follow the profile, tips to shoulder to top: the shadow's normal offset needs them near the faces')
      const dr = r * 0.18, d0 = dy * 0.34 + dr, e0 = r * 0.42, l0 = Math.hypot(d0, e0), d1 = Yt - Y[k] - dy * 0.34, e1 = r * 0.58, l1 = Math.hypot(d1, e1);
      const na = [d0 / l0, e0 / l0], nc = [d1 / l1, e1 / l1], lb = Math.hypot(na[0] + nc[0], na[1] + nc[1]), nb = [(na[0] + nc[0]) / lb, (na[1] + nc[1]) / lb];
      for (let i = 0; i < S; i++) {
        const a = rot + i / S * TAU, c = Math.cos(a), s = Math.sin(a), rr = r * (0.92 + R() * 0.16), laden = R() < 0.12 ? 0.15 + R() * 0.2 : R() * 0.06, sh = 0.54 + R() * 0.08;
        P0.push([cx + c * rr, Y[k] - r * (0.1 + R() * 0.16), cz + s * rr]); C0.push(mix(dark, RIME, laden)); N0.push([c * na[0], na[1], s * na[0]]);
        P1.push([cx + c * rr * sh, Y[k] + dy * (0.28 + R() * 0.12), cz + s * rr * sh]); C1.push(mix(NEEDLE2, RIME, 0.55 + R() * 0.3)); N1.push([c * nb[0], nb[1], s * nb[0]]);
      }
      for (let i = 0; i < S; i++) {
        const j = (i + 1) % S, am = rot + (i + 0.5) / S * TAU;
        g.triON(P0[i], P1[i], P1[j], N0[i], N1[i], N1[j], inn, C0[i], C1[i], C1[j]); g.triON(P0[i], P1[j], P0[j], N0[i], N1[j], N0[j], inn, C0[i], C1[j], C0[j]);
        g.triON(P1[i], ap, P1[j], N1[i], [Math.cos(am) * nc[0], nc[1], Math.sin(am) * nc[0]], N1[j], inn, C1[i], SNOWC, C1[j]);
      }
    }
  }
  // The small plants' feet go DEEP under the snow (the visible part keeps its size): the shared foot shadows (js/world.js, aoWorld) lay a
  // strip at the foot of every upright face that stands on the ground, and on white snow the ring of strips round a six-sided cone read as a
  // grey star (the review of 23. 12. 2026, at 1400 and 2730 m). A foot more than 0.45 m under the ground gets none.
  const DEEP = 0.9;
  const sunk = (A, g, x, y, z, w, h, n, c0, c1, rot) => A.cone(g, x, y - DEEP, z, w * (h + DEEP) / h, h + DEEP, n, c0, c1, rot);
  // the roadside look 'koliCist': LOOK.koli's bands, seed, colours and counts (js/world-chase-bt19.js), drawn with sunk feet
  function cleanLook(L, A) {
    const TAU = A.TAU, vary = A.vary, mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const tuft = (g, x, y, z, w, h, col, R, n) => sunk(A, g, x, y - 0.08, z, w, h, n, [col[0] * 0.62, col[1] * 0.66, col[2] * 0.6], col, R() * TAU);
    const blade = (S, x, y, z, h, R, h0, hk) => { tuft(S.g(x, z), x, y - 0.05, z, 0.14 + h * 0.12, h0 + h * hk, vary(mix3(S.c.straw, S.c.stalk, R()), R, 0.03), R, 4); S.st.bilke++; };
    const spruce = (S, g, x, y, z, ht, wd, R) => { tuft(g, x, y - 0.05, z, wd, ht, vary(S.c.spruce, R, 0.025), R, 6);
      A.cone(g, x, y + ht * 0.56, z, wd * 0.6, ht * 0.5, 6, vary(S.c.blue, R, 0.012), S.c.snow, R() * TAU); S.st.smrecice++; };
    return Object.assign({}, L, {
      edge: Object.assign({}, L.edge, { put: (S, x, y, z, h, R) => blade(S, x, y, z, h, R, 0.34, 0.34) }),
      mid: Object.assign({}, L.mid, { put: (S, x, y, z, h, R, w) => {
        if ((w > 0.3 || R() < 0.25) && R() < 0.55) spruce(S, S.g(x, z), x, y, z, 0.9 + h * 1.4, 0.35 + h * 0.3, R); else blade(S, x, y, z, h, R, 0.4, 0.36); } }),
      far: Object.assign({}, L.far, { put: (S, x, y, z, h, R, w) => { const g = S.g(x, z);
        if (w > 0.3 && R() < 0.6) spruce(S, g, x, y, z, 1.4 + h * 1.6, 0.45 + h * 0.35, R);
        else if (R() < 0.5) spruce(S, g, x, y, z, 0.7 + h * 0.8, 0.3 + h * 0.2, R); } }) });
  }
  // pas 2: the outer part of the snowy strip between the asphalt and the barrier (from 2.6 m off the asphalt to the barrier's foot): young
  // spruces, bushes and stones under the snow, drawn only (no obstacle, nothing on the asphalt or by the buildings, the runs and the side roads)
  const NONE = new Proxy({}, { get: () => () => {} });   // (what is left out goes into no geometry, but takes its random numbers)
  function strip(ctx, A, offSide) {
    const T = A.T, S0 = T.startS || 0, gH = A.vrGround, R = A.rng(23123), scen = ctx.scen, ex = ctx.excluded || (() => false), st = { smreke: 0, grmi: 0, skale: 0 };
    for (let m = 0; m < T.len; m += 3.5) for (const sd of [-1, 1]) {
      if (R() > 0.62) continue;
      const i = T.idx(S0 + m + R() * 3.5), bar = sd > 0 ? T.br[i] : T.bl[i], e0 = (T.wAt ? T.wAt(i) : T.w) + 2.6, e1 = bar - 0.5;
      if (!(e1 - e0 > 0.3)) continue;
      const o = e1 - Math.pow(R(), 1.5) * (e1 - e0), x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
      const q = A.vrNear(x, z); if (q.i < 0 || q.dd > 0 || Math.abs(q.lat) < e0 - 0.2 || Math.abs(q.i - i) * T.ds > o + 10) continue;
      const lc = A.vrLC(x, z); if (lc === 3 || lc === 5 || lc === 6 || ex(x, z) || !offSide(x, z, 6)) continue;
      const g = walkD(x, z) < 0.9 ? NONE : scen.get(x, z), y = Math.max(gH(x, z) + 0.05, T.hy[i] + 0.03) - 0.06, u = R(), h = R(), rot = R() * A.TAU;
      if (u < 0.4) {   // a young spruce, its upper half under the crown snow
        const ht = 0.9 + h * 1.7, wd = 0.36 + h * 0.3;
        sunk(A, g, x, y, z, wd, ht, 6, [NEEDLE[0] * 0.8, NEEDLE[1] * 0.8, NEEDLE[2] * 0.8], NEEDLE2, rot);
        A.cone(g, x, y + ht * 0.5, z, wd * 0.62, ht * 0.54, 6, RIME, SNOWC, rot + 0.5); st.smreke++;
      } else if (u < 0.75) {   // a bush under the snow: a low white mound, a few bare twigs out of it
        const wd = 0.55 + h * 0.5, ht = 0.3 + h * 0.3;
        A.cone(g, x, y, z, wd, ht, 6, RIME, SNOWC, rot);
        for (let k = 0; k < 3; k++) { const a = rot + k * 2.1 + R(), d = wd * (0.15 + R() * 0.3); A.cone(g, x + Math.cos(a) * d, y + ht * 0.3, z + Math.sin(a) * d, 0.035, 0.45 + R() * 0.5, 3, TWIGS, TWIGS, a); }
        st.grmi++;
      } else {   // a stone under its snow cap
        const wd = 0.45 + h * 0.5, ht = 0.4 + h * 0.35, c = STONE[R() < 0.5 ? 0 : 1];
        A.cone(g, x, y - 0.08, z, wd, ht * 0.7, 6, c, c, rot); A.cone(g, x, y + ht * 0.4, z, wd * 0.6, ht * 0.42, 6, SNOWC, SNOWC, rot + 0.4); st.skale++;
      }
    }
    return st;
  }

  /* ---- the places by the road from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0; the map of 28. 11. 2026, api.openstreetmap.org),
     in the game's metres (the import's origin, tools/proga-uvoz.mjs geo()); only those within ~60 m of the road ---- */
  const OSM = {
    // the funicular from the lower car park over the hairpin up to the hotel (railway=funicular, layer 1), and its stairs (117 steps, handrail)
    // its lower station (building=yes, no height in the map): the outline of the map's area
    funiHut: [[922.1, 2288.2], [923.3, 2286.7], [925.5, 2285.8], [925.1, 2283.0], [919.2, 2283.4]],
    funi: [[923.3, 2286.7], [925.1, 2283], [966.2, 2252.4], [1008.5, 2219.6]],
    // the concrete stairs with handrails: beside the funicular; up from the finish to the summit's path (70 and 58 steps); at the hotel's wall
    // the foot and cycle ways beside the road (highway=cycleway: ways 335423500, 628041079, 185010018, 185009325; way 185010016 is no cycleway but the
    // gravel aisle of a car park, highway=residential, service=parking_aisle, open to feet and bicycles), drawn 2 m wide: the map has width=2 on
    // 628041079 only, elsewhere it is an estimate; the winter's state of the surface is not in the map: drawn as trodden snow
    paths: [[[-279.4, 1089.1], [-274.2, 1072], [-269.6, 1057.7], [-266.6, 1030.8], [-262.9, 1000.3], [-256.6, 970.8], [-255.7, 947.3], [-261.2, 929.3], [-262.8, 920.9], [-266.8, 899.3], [-270.8, 885.7], [-274.2, 874.9], [-284.1, 856], [-288.6, 846.9], [-289.6, 840.5], [-288.4, 829.2], [-286.6, 817.3], [-288.1, 804.9], [-291.4, 793], [-294.2, 781.5], [-297.2, 774], [-303.1, 766.6], [-305.4, 760.5], [-305.8, 752.1], [-305.6, 740.1], [-305.5, 731.6], [-306.4, 722.9], [-308.6, 713], [-313.4, 690]],
      [[-374.7, 274.5], [-371, 269.6], [-346.7, 240.7], [-338.1, 230.4], [-315.5, 213.7], [-303.6, 205.3], [-290.6, 197.9], [-270.2, 187.8], [-255.4, 176], [-246.1, 169.9], [-212.9, 152.9], [-183.3, 135.1], [-169, 124.9], [-149.1, 109.8], [-97.7, 69.7], [-43.4, 23.8], [-24.5, 7.5], [-10.7, -4.5], [12.1, -24.1], [29.7, -38.6], [51, -57.3], [73.4, -75.9], [96.6, -98.4], [104.8, -108.2], [125.5, -139.8], [143.5, -168.6], [170.5, -209.9]],
      [[-170.6, 1272.6], [-177, 1249.2], [-187.9, 1219.8], [-213.9, 1168.9], [-228.5, 1140.7], [-231.4, 1129.9], [-233, 1121.1], [-232.7, 1113.8], [-236.8, 1108.7]],
      [[-170.6, 1272.6], [-163.2, 1295.9]],
      [[197.6, 1968.6], [197.2, 1955.2], [193.5, 1946.4], [188.7, 1936.3], [180.2, 1925.5], [166, 1901.6], [162.1, 1879.5], [151.2, 1847.1], [140.2, 1823.8], [127.9, 1801], [98.9, 1759.2], [79.9, 1737.2], [64.7, 1722.6], [42.8, 1703.3], [24.1, 1687.9], [13, 1676.6], [4.2, 1662.6], [-2.6, 1645.9], [-10.3, 1628.3], [-45.8, 1549.5], [-95.5, 1480], [-110.1, 1454.3], [-118.7, 1434.1], [-124.8, 1399.4], [-132.7, 1373.2], [-139.4, 1351.1], [-149.9, 1330], [-155.9, 1317.4], [-163.2, 1295.9]]],
    // a groomed cross-country trail that crosses the road at 1325 m (way 335423501, piste:type=nordic, classic and skating)
    nordic: [[[-236.8, 1108.7], [-247.5, 1109.4], [-259.5, 1111.7], [-269.4, 1110], [-279.4, 1089.1]]],
    // the stretches the map has as lit (lit=yes on the road's ways 65744150, 1166099226, 125668507, 185268712, 28060023, 441911361); 2384-3355 m is lit=no
    lit: [[494, 2303], [3355, 3980]],
    // the small things of the village: the memorial (historic=memorial, memorial=stele, material=stone), the guide post (information=guidepost),
    // the playground's fence (barrier=fence on leisure=playground)
    stele: [-321.6, 363.3], guide: [-356.7, 328.8],
    fence: [[-373.4, 250.5], [-376, 253.4], [-378.6, 256.4], [-370.9, 263.1], [-365.8, 257.2], [-373.4, 250.5]],
    steps: [[[921.4, 2293.5], [966.2, 2252.4], 117], [[1088.9, 2271.2], [1107.9, 2290.7], 70], [[1116.1, 2298.4], [1137.2, 2310.9], 58], [[1011.9, 2208.3], [1010.1, 2202], 10], [[914.3, 2415.6], [920.7, 2410.9], 12, 1]],   // (the last: surface=concrete, handrail=no)
    mast: [1056.7, 2354, 60],   // (man_made=mast, a lattice tower, 60 m)
    // the zebra crossings (highway=crossing with markings): from the bus stop to the upper car park; in Koli's village on the road from Merilänranta
    // (nodes 1955854125, 1955854109: on raised tables, traffic_calming=table, drawn flat)
    zebra: [[913.2, 2272.3], [-370.8, 277.3], [-365.2, 331.3]],
    // the crossings over the side roads there (the map of 25. 12. 2026): node 3805529367 on Martikkalantie (way 399346576, a side road of the game),
    // node 1955854118 on Kolintie (way 110398009; crossing:markings=zebra, traffic_calming=table, drawn flat)
    zebraSide: [[-338.1, 230.4], [-405.4, 318.3]],
    // Kolintie from the junction at 492 m to its bridge (ways 110398009, 628041099: highway=secondary, lanes=2, surface=asphalt; no width in the
    // map, 6.5 m is an estimate): drawn from behind the barrier on
    kolintie: [[-388.9, 301.7], [-405.4, 318.3], [-408.7, 321.7], [-423.5, 336.7], [-435.1, 348]],
    // the foot and cycle ways of the village and by the lower car park, [half the width, points] (the map of 25. 12. 2026): ways 628041080,
    // 185011625 and 628041111 (cycleway, asphalt; width=1 on the last two), 185011624, 185011623 (width=2) and 628041119 (footway); the sidewalk
    // 1062924635 (footway=sidewalk, asphalt) and the ways to it 38329744, 965431979, 965431978; the paths 1594876428 (between the two flights of
    // steps), 835590512, 835590526, 1436252779 and 880348525 (width=1). Where the map has no width: 2 m, a path 1 m (an estimate)
    walks: [[1, [[-366, 281], [-372.2, 289.8], [-375.2, 296.2], [-376.4, 303.2], [-366.5, 322.5], [-362.3, 326.2], [-361.2, 329.2]]],
      [0.5, [[-370.4, 335], [-381.3, 324.9], [-392.6, 321.3], [-399.1, 323.1], [-408.8, 329.3], [-420, 340.3]]],
      [0.5, [[-374.7, 274.5], [-408.7, 315.1], [-411.7, 318.5], [-427.3, 333.7]]],
      [1, [[-399.1, 323.1], [-405.4, 318.3], [-408.7, 315.1]]], [1, [[-374.7, 274.5], [-370.8, 277.3], [-366, 281]]], [1, [[-361.2, 329.2], [-365.2, 331.3], [-370.4, 335]]],
      [1, [[947, 2393], [945.4, 2388.4], [944.4, 2385.7], [946.2, 2374], [940.8, 2350.7], [931.7, 2326.3], [924.4, 2303.2]]],
      [1, [[947, 2393], [950.5, 2404.7], [957.9, 2426.4]]], [1, [[920.7, 2410.9], [928.4, 2407.6], [936.3, 2402.1], [939.7, 2398.1], [943, 2393.6], [945.4, 2388.4]]],
      [1, [[895.2, 2435], [900.1, 2429.7], [904.9, 2425.2], [914.3, 2415.6]]],
      [0.5, [[945.4, 2234.6], [952.9, 2220.2]]], [0.5, [[957.6, 2178], [964.8, 2186.6], [974.1, 2189.8], [983.7, 2193.2]]],
      [0.5, [[1069.8, 2261.1], [1079.5, 2254.5], [1084.1, 2254], [1088.3, 2253.5], [1088.8, 2271.2]]], [0.5, [[1107.8, 2250.4], [1088.3, 2253.5]]],
      [0.5, [[-289.6, 740.3], [-301.3, 732.6], [-305.5, 731.6], [-334.4, 725.6]]]],
    // the forest steps from the bus stop up over the hairpin (highway=steps, ways 1594876427, 1594876429 of 16. 12. 2026; no step_count, no handrail)
    flights: [[[923.5, 2300.4], [926.6, 2293.3], [934.1, 2284.9], [938.5, 2278.1], [939.7, 2268.4], [941, 2257.5], [944.8, 2248.8], [945.3, 2242], [945.4, 2234.6]],
      [[952.9, 2220.2], [967.3, 2200.5], [973.6, 2191.8], [974.1, 2189.8]]],
    // the lit ski trails beside the lower road (lit=yes, piste:type=nordic, classic+skating: ways 761831888 and 50436999)
    skiLit: [[[-191.3, 958.9], [-209.2, 969.5], [-213.8, 986.5], [-219.4, 1032.5], [-228.9, 1078.4], [-230.8, 1107], [-236.8, 1108.7]],
      [[-36.8, 1746], [-36.7, 1741.4], [-35.2, 1736.4], [-27.5, 1714.4], [-31.9, 1708.4], [-34.7, 1698], [-48.7, 1679.7], [-73.8, 1647.8], [-101.1, 1613.2], [-143, 1527.6], [-166.3, 1466.6], [-184.8, 1436.2]]],
    // the shop's bicycle stands (bicycle_parking=safe_loops, node 13139819359), the public bookcase (node 13139809706), the recycling container
    // (recycling_type=container, node 5928944644); the map has no size and no number of them
    loops: [-378.9, 254.7], bookcase: [-359.6, 293.7], recycle: [-421.4, 248.9],
    bikes: [917.6, 2272.1, 12],   // (bicycle_parking=stands, 12 places)
    // (tourism=information, information=map: the ski tracks' map by the lower road; the village's map at the junction, node 5928944666; no text drawn)
    board: [[-68, 1652.7], [-362.5, 292.7]],
    // the bus stops (highway=bus_stop; shelter=no, bench=no, bin=no: a sign on a pole only): the two at the Jerontie turning, the one under Ukko-Koli;
    // on the lower road (9. 12. 2026) the two of Ylä-Kolintie and the two at Suopelto (nodes 801071958, 801072443, 801072710, 9764370745)
    // (nodes 6270986172, 801072184, 6270986173)
    stops: [[157.4, 1892.9], [214, 1975.6], [924.5, 2303.3], [-293.3, 750.3], [-262.3, 822.4], [-171.2, 1341.3], [-152.7, 1383.3]],
    tap: [1035.3, 2249.9],   // (man_made=water_tap, amenity=drinking_water, node 14077985736: past the finish, 11 m from the road)
    // the poles of the overhead lines by the road (power=pole, material=wood where tagged; the map of 23. 12. 2026): by the lower road, at
    // the Jerontie turning and below the upper car park (the ways 397382511, 397349120 and 397349119); the map gives no height and no number
    // of wires: 9 m and one cable
    poles: [[-256.3, 195.2], [-153.7, 146.2], [122.6, -90.6], [-179.2, 1445.3], [-128.8, 1432.9], [-106.4, 1602], [167.3, 1982.5], [165.5, 1999.6]],
    // the line (power=minor_line) only where both ends are mapped poles near the road (ways 397382511, 397349120, 397349119); the second span
    // crosses the road
    wires: [[0, 1], [3, 4], [6, 7]],
    // the long spans of the same line, 173-478 m between two mapped poles: the poles between them the map does not have, so they stand evenly
    // ~50 m apart on the line (their places are an estimate; the answer of 23. 12. 2026). 'trafo': the span ends at the transformer
    spans: [[2, 1], [3, 5], [5, 6], [7, 'trafo']],
    // power=transformer beside the road, 15 m from its middle on the right (the map says nothing of its form)
    trafo: [642.6, 1966.5],
    wall: [[998.9, 2192.6], [1004.3, 2204.7], [1010.1, 2202], [1011.2, 2201.5], [1017.1, 2214.1]],   // (barrier=retaining_wall)
    // the groomed ski tracks (piste:type=nordic, classic and skating), the parts near the road; the two that leave the village beside the road
    // from Merilänranta (9. 12. 2026, ways 331144740, 330700998: their first metres)
    ski: [[[-273.9, 143.2], [-219, 100.4], [-165.1, 44.6], [-118.4, -2.7], [-115.1, -68.3]],
      [[-273.9, 143.2], [-279.5, 150.4], [-283.3, 152.5], [-286.7, 152.3], [-295, 144.8], [-310.7, 131.7], [-333.1, 115.2], [-355.8, 96.5], [-373.3, 82.6], [-400.2, 60.5]],
      [[1067.4, 2302.1], [1063.3, 2318.7], [1067.5, 2349.2], [1068.3, 2357.1], [1075.4, 2367.5], [1080.2, 2373.1], [1083.6, 2379.2], [1092.5, 2385.1], [1097.1, 2391.3], [1103.3, 2402.5]],
      [[906.8, 1994.1], [892.1, 1986], [882.7, 1981.1], [877.7, 1976.5], [872.4, 1972.9], [866.3, 1967.6], [857.7, 1960.2], [848.1, 1955.4], [834.4, 1949.9], [795.6, 1953.2], [790.8, 1966.4], [788.5, 1976.8], [786.5, 2003.5], [783.8, 2030.4], [783.2, 2036.7], [781.3, 2050.4], [779.1, 2061.3], [777.4, 2074.4], [774.8, 2088.3], [771.1, 2099.4], [769.8, 2105.7], [772.1, 2115.8], [766.9, 2125.4], [767.7, 2138.9], [764, 2145.8], [758.4, 2158], [754.8, 2169.5], [743.7, 2182.9], [720.6, 2201.5], [709.9, 2210.3]],
      [[959.3, 2133], [954.6, 2142.8], [952.4, 2148.8], [952, 2158.6], [952.8, 2165.9], [957.6, 2177.9]]],
    // the bare quartzite (natural=bare_rock) and its cliffs (natural=cliff) near the upper road
    rock: [[[963.4, 2313.6], [967.4, 2330.4], [974.7, 2343.1], [984.8, 2354.7], [989.1, 2363.7], [997.8, 2379.9], [1001.3, 2398.6], [1001, 2412.1], [994.2, 2423.2], [986.4, 2426.4], [970.9, 2424], [964.2, 2420.2], [954.7, 2398.8], [952.5, 2381], [951.2, 2371.8], [948.5, 2359.3], [944.7, 2344.5], [937.6, 2331.5], [933.8, 2314.4], [931.9, 2300.6], [929.2, 2293], [922.2, 2274.4], [916.8, 2258.1], [914.3, 2247.9], [914.3, 2242.7], [913.4, 2232.2], [911.2, 2220.8], [912, 2219.7], [914.1, 2223.3], [920.2, 2242.2], [929.2, 2254.9], [934.6, 2261.4], [939.5, 2264.4], [952, 2278.2], [958.7, 2292], [962.5, 2302]],
      [[1109.4, 2278.2], [1118.3, 2283.6], [1120.7, 2292.2], [1122.4, 2309.6], [1122.1, 2317.1], [1119.9, 2327.4], [1117.2, 2339], [1112.9, 2346.6], [1106.4, 2348.8], [1098.8, 2346.1], [1093.9, 2337.4], [1088.2, 2326.6], [1086.5, 2317.5], [1086.5, 2291.6], [1093.2, 2282], [1102.3, 2275.2]],
      [[937.6, 2165.4], [939.7, 2174.2], [942.6, 2183.9], [942.2, 2193.6], [941.3, 2202], [939.5, 2209], [936.8, 2208.9], [934.6, 2205], [932.6, 2200.2], [931.9, 2185.3], [931.8, 2173], [931.3, 2163.6], [928, 2158.9], [920, 2149.1], [915.4, 2143.6], [917.2, 2141.6], [920.1, 2140.2], [927.1, 2145.1], [931.1, 2150.9], [936.7, 2158.9]],
      [[1130.2, 2294.4], [1132.4, 2304.7], [1133.7, 2318.7], [1133.5, 2325.8], [1134.3, 2337.1], [1137, 2345.3], [1139.2, 2354.7], [1139.4, 2362.9], [1137.3, 2369.1], [1132.1, 2365], [1130, 2355.3], [1126.7, 2346.6], [1125.9, 2337.4], [1124.3, 2324.7], [1125.9, 2313.3], [1125.9, 2309], [1126.7, 2299.5], [1126.7, 2293.3]],
      [[981.9, 2132.5], [978, 2139], [973.5, 2145.4], [968.9, 2153.2], [970.5, 2160.9], [972, 2164.7], [976.4, 2172.3], [977.8, 2178.5], [976.6, 2183.9], [973.4, 2187.4], [967.6, 2184.3], [963.9, 2180.8], [959.2, 2166.2], [958.7, 2158.6], [960.2, 2147.8], [962.1, 2141.3], [968.1, 2132.1], [969.9, 2126], [972.5, 2122.7], [985.9, 2123], [997.9, 2124.9], [1012.8, 2132.6], [1018.9, 2134], [1026.9, 2136.6], [1032.8, 2142.5], [1034.1, 2154.3], [1033.8, 2161.7], [1028.9, 2159.6], [1021.6, 2154.4], [1015.2, 2145.9], [1009.8, 2136.4], [1000.7, 2131.3], [992.5, 2129.9], [986.6, 2129.7]]],
    cliff: [[[957, 2344.1], [982.2, 2404.7]], [[934.1, 2157], [934.1, 2197.8]], [[911.9, 2220.7], [925.9, 2266.5]], [[1093.2, 2282], [1086.5, 2291.6], [1086.5, 2317.5]]],

    // the open fields beside the lower road (landuse=farmland w665923079, 9 m from the road at d 1280-1495; landuse=meadow w665922939 at d ~1280, 49 m out;
    // the map of 5. 12. 2026; on the lower road, 9. 12. 2026: landuse=farmland w665923083 7 m out at d ~155, landuse=meadow w665922940 44 m out at
    // d ~525): under the snow in winter, no trees on them
    // the mires beside the road (natural=wetland, wetland=swamp: ways 665921375, 665922790, 665922788, 665921365) and the scrub (natural=scrub:
    // 1193782378, 965431977), their outlines simplified to 2.5 m
    bog: [
      [[44.3, 199], [37.2, 202.3], [37.7, 208.3], [25.2, 235.1], [1.4, 276.7], [-30.6, 296.9], [-88.1, 314.5], [-99.8, 329.4], [-98.3, 346.7], [-92.5, 350.3], [-79.9, 342.4], [-72.3, 344.8], [-66.9, 353.2], [-59.7, 386.3], [-66.2, 398], [-82.5, 410.5], [-85.7, 418.8], [-87.1, 439.6], [-80.5, 459.5], [-82, 477], [-90.5, 491.9], [-97.2, 493.3], [-110.7, 476.5], [-131, 460.3], [-157.2, 420.2], [-148.6, 364], [-138, 338.5], [-138.9, 295.8], [-132.8, 270.7], [-144.8, 219.6], [-142.9, 200], [-132.6, 172.6], [-125.3, 121.7], [-121.7, 114.1], [-85, 95.6], [-74.6, 95.5], [-53.3, 107.6], [-35.2, 107.3], [-14.9, 116.1], [22.6, 121.8], [47.9, 113.8], [67.2, 113.7], [98.4, 133.6], [104.7, 141.2], [110.1, 164.9], [132.1, 177.8], [152.2, 183.5], [154, 187.2], [148.6, 193.5], [124.8, 191.7], [120.1, 207.6], [115.2, 210.8], [117.2, 232.6], [129.5, 237.4], [139, 250.8], [142.5, 268.5], [135.6, 285.4], [129.3, 287.2], [110.8, 253.5], [107.9, 227.5], [95.5, 216.7], [86.6, 229.1], [79.4, 232.2], [64.4, 213.2]],
      [[-314.9, 492.1], [-312.9, 497.7], [-325.2, 569.7], [-340.6, 568.3], [-361.1, 552.6], [-382.6, 520.9], [-447.2, 473.4], [-459.4, 460.1], [-455.9, 444.5], [-430.1, 429.6], [-425.9, 411], [-440.4, 379.2], [-421.1, 349.6], [-399.7, 388.8], [-347.6, 433.5], [-350.3, 465.5], [-347.7, 475], [-341.7, 482.7]],
      [[77, 1130.3], [65.9, 1157.5], [65.5, 1168.3], [71, 1227.3], [79.5, 1258.4], [75.9, 1273], [66.5, 1275.9], [58.7, 1272], [53.8, 1262.8], [26.3, 1167.7], [-50.3, 1085.1], [-60.1, 1080.2], [-72.2, 1089.4], [-76.6, 1100], [-80, 1136.4], [-74, 1184.3], [-64.1, 1208.7], [-71.8, 1228.3], [-76.5, 1231.9], [-86.5, 1230.5], [-88.8, 1225.8], [-85.2, 1199.5], [-95, 1151.4], [-95.7, 1111.6], [-85.1, 1067.6], [-89.1, 1048.4], [-112.6, 1018.3], [-140.6, 991.7], [-174.3, 945.4], [-179.8, 942.8], [-191.5, 946.2], [-202.6, 958.2], [-212.3, 959.6], [-217.1, 956.4], [-218.5, 949.4], [-210.8, 929.8], [-189.6, 892.9], [-176.8, 885.2], [-152.1, 880], [-121.1, 860.8], [-105.9, 860.3], [-96.3, 866.6], [-25.9, 950.3], [4.8, 1013.6], [32.3, 1041.2], [41.5, 1057.9], [28.2, 1067.1], [27.6, 1074.2], [-1.5, 1042], [-97.8, 910.9], [-111, 902.9], [-135.7, 903.5], [-141.4, 908.4], [-146.8, 931], [-138.2, 953.6], [-88.4, 1000.4], [-64.1, 1034.3], [18, 1119.5], [37.9, 1126.7], [55.6, 1118.2], [69.2, 1129.5]],
      [[14.8, 1440], [15.3, 1472.5], [-33.2, 1485.4], [-38.4, 1490.5], [-58.5, 1462.8], [-94.1, 1442.4], [-121.8, 1433.3], [-133.5, 1418.7], [-132.7, 1373.2], [-123.9, 1363.8], [-104.9, 1361.5], [-58.3, 1368.7], [-50.8, 1365.9], [-31.8, 1336.8], [-19.9, 1331.8], [-4, 1356.6], [25.2, 1384], [22.4, 1440.4]],
    ],
    scrub: [
      [[-241.5, 218.2], [-179.1, 186.2], [-132.3, 152.7], [-121.7, 114.1], [-85, 95.6], [-74.6, 95.5], [-69.6, 99.3], [8.7, 14.8], [1.5, 8.7], [-7.7, 11.8], [-133.8, 119.6], [-189.5, 157], [-262.6, 193.9]],
      [[931.5, 2450.3], [935.5, 2448.2], [922.2, 2414.1], [918.4, 2420.6]],
    ],
    field: [[[-2.1, 1694.1], [30, 1718.7], [52.4, 1738.8], [77.5, 1765.6], [115.7, 1820.5], [102.2, 1827.3], [74.6, 1842.9], [56.4, 1850.4], [46.4, 1842.7], [25.9, 1820.4], [15, 1811.9], [-0.7, 1793.4], [-11.1, 1766.9], [-12.4, 1765.5], [-15.9, 1757.1], [-26.8, 1735.2], [-26.2, 1716.2], [-16, 1711.7], [-9, 1706.5], [-2.1, 1694.1]],
      [[-128, 1830.1], [-135.8, 1813.9], [-130.5, 1801.3], [-107.1, 1785.9], [-122.7, 1752.4], [-136.2, 1757], [-146.4, 1746.8], [-166, 1753.4], [-218.2, 1725], [-216.4, 1606.3], [-187.9, 1616.8], [-181.5, 1633.8], [-131.6, 1667.5], [-105.6, 1681.9], [-77.6, 1708.7], [-69.9, 1708.1], [-57.2, 1702.4], [-41.4, 1718.3], [-44.2, 1738], [-44.6, 1770.5], [-49, 1795.9], [-80.1, 1809.8], [-94.7, 1814.2], [-106.7, 1821.2], [-128, 1830.1]],
      [[-205.8, 606], [-199, 617.4], [-202.5, 629], [-194.4, 638.2], [-184.5, 647.6], [-177.1, 680.8], [-214.9, 698], [-213.4, 704.7], [-169.1, 694.1], [-167.5, 707.3], [-204.8, 716.2], [-217.9, 713.6], [-260, 732.6], [-264.2, 741.7], [-276.8, 743.5], [-280.1, 733.6], [-285.5, 723.8], [-282.5, 713.1], [-286.2, 694.3], [-290.1, 674.9], [-297.4, 647.6], [-303.1, 649], [-303.8, 624.7], [-226.7, 586.9], [-218.3, 589.3], [-210.6, 598.4], [-266.1, 633.6], [-263.3, 642.5], [-205.8, 606]],
      [[-329.9, 1032.3], [-368.1, 987], [-337.2, 961.3], [-319.7, 979.4], [-323.5, 1004.2], [-318.6, 1005.8], [-303.9, 1003.3], [-299.7, 1008.3], [-312.1, 1015.3], [-326.3, 1024.9], [-329.9, 1032.3]]],
  };
  const inPoly = (x, z, pl) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const a = pl[i], b = pl[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // (along a polyline every step metres: [x, z, heading, the metres so far])
  function along(pl, step) {
    const out = []; let acc = 0;
    for (let k = 0; k + 1 < pl.length; k++) {
      const a = pl[k], b = pl[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let t = k ? (step - (acc % step)) % step : 0; t < L; t += step) out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L, h, acc + t]);
      acc += L;
    }
    const e = pl[pl.length - 1], q = pl[pl.length - 2]; out.push([e[0], e[1], Math.atan2(e[1] - q[1], e[0] - q[0]), acc]);
    return out;
  }

  const STEEL = [0.6, 0.62, 0.65], STEEL2 = [0.48, 0.5, 0.53], CONC = [0.62, 0.62, 0.6], CONC2 = [0.52, 0.52, 0.5], GROOVE = [0.76, 0.81, 0.9], LANE = [0.86, 0.9, 0.96];
  const WOOD = [0.42, 0.3, 0.2], BOARD = [0.86, 0.87, 0.83], SIGN = [0.08, 0.32, 0.66], WHITE = [0.95, 0.95, 0.93], TAP = [0.3, 0.38, 0.34], POLE = [0.36, 0.29, 0.22], WIRE = [0.2, 0.2, 0.22];

  // the lattice mast: three legs closing from a 4.5 m triangle at its foot to 1 m at its top, a horizontal and an X of bracing on each face every
  // 5 m, a small platform near the top with a few panel antennas
  function mast(g, x, z, H, A) {
    const y0 = A.vrGround(x, z) - 0.3, rod = A.ouRod, leg = (k, t) => { const r = 2.6 - 2.0 * t, a = k * A.TAU / 3 + 0.3; return [x + Math.cos(a) * r, y0 + H * t, z + Math.sin(a) * r]; };
    const n = Math.round(H / 5);
    let rods = 0;
    for (let j = 0; j < n; j++) {
      const t0 = j / n, t1 = (j + 1) / n;
      for (let k = 0; k < 3; k++) {
        const a0 = leg(k, t0), a1 = leg(k, t1), b0 = leg((k + 1) % 3, t0), b1 = leg((k + 1) % 3, t1);
        rod(g, a0, a1, 0.13 - 0.06 * t0, STEEL, 4); rod(g, a1, b1, 0.05, STEEL2, 3); rod(g, a0, b1, 0.04, STEEL2, 3); rod(g, b0, a1, 0.04, STEEL2, 3); rods += 4;
      }
    }
    const tp = y0 + H * 0.9;
    A.cyl(g, x, tp, z, 1.6, 0.12, 6, STEEL2, STEEL);
    for (let k = 0; k < 3; k++) { const a = k * A.TAU / 3 + 0.3 + Math.PI / 3; A.box(g, x + Math.cos(a) * 1.2, tp + 0.4, z + Math.sin(a) * 1.2, 0.3, 1.8, 0.12, a + Math.PI / 2, [0.84, 0.85, 0.86]); }
    rod(g, [x, y0 + H, z], [x, y0 + H + 3, z], 0.05, STEEL, 3);
    return rods;
  }

  // the funicular: two rails on a narrow steel deck on piers ~1 m over the ground (its OSM line, layer 1), left out within 7 m of the road (how
  // it meets the road the map does not say); at its lower end it runs on to the station's wall
  const HUT = 6;   // (m up the track's line: the game's barrier stands wider than the road's edge, and on the map's own place the hut would reach 4 m over it)
  const funiDir = () => { const a = OSM.funi[1], b = OSM.funi[2], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  function funicular(scen, A, roadOff) {
    const pts = along(OSM.funi, 3), gH = A.vrGround, ys = pts.map(p => gH(p[0], p[1]) + 1.1), [ux, uz] = funiDir(), c0 = OSM.funi[1];
    for (let it = 0; it < 3; it++) for (let k = 1; k + 1 < ys.length; k++) ys[k] = Math.max(gH(pts[k][0], pts[k][1]) + 0.6, (ys[k - 1] + ys[k] * 2 + ys[k + 1]) / 4);
    let n = 0;
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], up = (p) => (p[0] - c0[0]) * ux + (p[1] - c0[1]) * uz;   // (m up the track from the hut's corner on the map)
      if (up(b) < HUT + 1 || (up(a) > 20 && (roadOff(a[0], a[1]) < 7 || roadOff(b[0], b[1]) < 7))) continue;
      const g = scen.get(a[0], a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(h), nz = Math.cos(h);
      for (const sd of [-0.55, 0.55]) A.ouRod(g, [a[0] + nx * sd, ys[k] + 0.12, a[1] + nz * sd], [b[0] + nx * sd, ys[k + 1] + 0.12, b[1] + nz * sd], 0.05, STEEL, 3);
      const p = [a[0] + nx * 0.62, ys[k] - 0.1, a[1] + nz * 0.62], q = [a[0] - nx * 0.62, ys[k] - 0.1, a[1] - nz * 0.62], p2 = [b[0] + nx * 0.62, ys[k + 1] - 0.1, b[1] + nz * 0.62], q2 = [b[0] - nx * 0.62, ys[k + 1] - 0.1, b[1] - nz * 0.62];
      g.quadUp(p, q, q2, p2, [SNOWC, SNOWC, SNOWC, SNOWC]);
      if (k % 2 === 0) A.box(g, a[0], gH(a[0], a[1]) - 0.3, a[1], 0.3, ys[k] - gH(a[0], a[1]) + 0.2, 1.3, h, STEEL2);
      n++;
    }
    return n;
  }

  // the funicular's lower station: a small wooden hut on the map's outline (~19 m2) and turned as it is, HUT metres up the track's line from its
  // place on the map. The walls 3 m, the flat roof under snow, the dark opening at the corner where the track comes in and the window on the
  // road's side are an estimate (the map has only the outline). Looks only: nothing to hit, the nearest corner is behind the barrier
  function hut(scen, A) {
    const [ux, uz] = funiDir(), pl = OSM.funiHut.map(p => [p[0] + ux * HUT, p[1] + uz * HUT]), gs = pl.map(p => A.vrGround(p[0], p[1])), n = pl.length;
    const cx = pl.reduce((a, p) => a + p[0], 0) / n, cz = pl.reduce((a, p) => a + p[1], 0) / n, g = scen.get(cx, cz), lo = Math.min(...gs) - 0.4, fl = Math.max(...gs) + 0.1, y1 = fl + 3, DARK = [0.1, 0.09, 0.09];
    const wall = (q, y) => [q[0], y, q[1]], grow = (e) => pl.map(p => { const dx = p[0] - cx, dz = p[1] - cz, L = Math.hypot(dx, dz) || 1; return [p[0] + dx / L * e, p[1] + dz / L * e]; });
    const ring = (P, a, b, col) => { for (let k = 0; k < n; k++) { const p = P[k], q = P[(k + 1) % n]; g.quadO(wall(p, a), wall(q, a), wall(q, b), wall(p, b), col, [cx, (a + b) / 2, cz]); } };
    const top = (P, y, col) => { for (let k = 0; k < n; k++) g.quadUp([cx, y, cz], wall(P[k], y), [(P[k][0] + P[(k + 1) % n][0]) / 2, y, (P[k][1] + P[(k + 1) % n][1]) / 2], wall(P[(k + 1) % n], y), [col, col, col, col]); };
    ring(pl, lo, fl, CONC2); ring(pl, fl, y1, WOOD);
    const eave = grow(0.35); ring(eave, y1, y1 + 0.16, STEEL2); ring(eave, y1 + 0.16, y1 + 0.5, SNOWC); top(eave, y1 + 0.5, SNOWC);
    // a panel on the wall from corner a to corner b: from u0 to u1 metres along it, v0 to v1 over the floor, e in front of it
    const panel = (a, b, u0, u1, v0, v1, e, col) => { const p = pl[a], q = pl[b], L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L; let nx = -dz, nz = dx; if ((p[0] - cx) * nx + (p[1] - cz) * nz < 0) { nx = -nx; nz = -nz; }
      const P = (u, v) => [p[0] + dx * u + nx * e, fl + v, p[1] + dz * u + nz * e]; g.quadO(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), col, [cx, fl + 1.5, cz]); };
    panel(2, 3, 0.35, 2.6, 0, 2.4, 0.03, DARK); panel(3, 4, 0.2, 2.6, 0, 2.4, 0.03, DARK);
    panel(4, 0, 1.5, 3.1, 1.05, 2.15, 0.03, WHITE); panel(4, 0, 1.6, 3.0, 1.15, 2.05, 0.05, [0.16, 0.19, 0.23]);
    return 1;
  }

  // concrete stairs under snow: a step each ~0.5 m along the OSM line (the map's count of steps), the steps' tops on the ground and never
  // going down, the treads snow; a steel handrail on posts each side
  // (what the ploughed road and its snow bank cover, up to 3.7 m behind the barrier, is not drawn: no step, no post, no rail on the road; the rail stops at the gap)
  function stairs(scen, A, st, roadOff) {
    const [a, b, nSteps, bare] = st, gH = A.vrGround, L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const up = gH(b[0], b[1]) >= gH(a[0], a[1]), [p0, p1] = up ? [a, b] : [b, a], hh = up ? h : h + Math.PI, nx = -Math.sin(hh), nz = Math.cos(hh);
    const n = Math.max(2, Math.min(nSteps, Math.round(L / 0.45))), step = L / n, runs = [], free = (x, z) => roadOff(x, z) >= 3.7;
    let y = gH(p0[0], p0[1]), rail = null, drawn = 0;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = p0[0] + (p1[0] - p0[0]) * t, z = p0[1] + (p1[1] - p0[1]) * t, gy = gH(x, z);
      y = Math.max(y, gy + 0.05); if (!free(x, z)) { rail = null; continue; }
      const g = scen.get(x, z); drawn++;
      A.box(g, x, Math.min(gy, y) - 0.4, z, step + 0.02, y - Math.min(gy, y) + 0.4, 1.6, hh, CONC2, SNOWC, true);
      const last = k === n - 1 || !free(x + (p1[0] - p0[0]) / n, z + (p1[1] - p0[1]) / n), first = !rail;
      if (first) runs.push(rail = [[], []]);
      if (!bare && (k % 6 === 0 || first || last)) for (const sd of [0, 1]) { const o = sd ? 0.75 : -0.75; rail[sd].push([x + nx * o, y + 0.95, z + nz * o]); A.ouRod(g, [x + nx * o, y, z + nz * o], [x + nx * o, y + 0.95, z + nz * o], 0.025, STEEL, 3); }
    }
    for (const run of runs) for (const r of run) for (let k = 0; k + 1 < r.length; k++) A.ouRod(scen.get(r[k][0], r[k][2]), r[k], r[k + 1], 0.025, STEEL, 3);
    return drawn;
  }

  // the zebra: stripes 0.5 m wide, 0.5 m apart across the road, each 3 m along it (on the asphalt, 0.036 m up as at Bangsaen)
  function zebra(scen, A) {
    const T = A.T, wc = [0.95, 0.95, 0.93]; let n = 0;
    for (const [x, z] of OSM.zebra) {
      const nr = A.vrNear(x, z), i = nr.i; if (i < 0 || nr.dd > 12) continue;
      const h = T.hd[i], fx = Math.cos(h), fz = Math.sin(h), nx = T.nx[i], nz = T.nz[i], y = T.hy[i] + 0.036, w = T.w, cx = T.px[i], cz = T.pz[i], g = scen.get(cx, cz);
      for (let o = -w + 0.4; o + 0.5 < w - 0.3; o += 1.0, n++) {
        const P = (u, v) => [cx + fx * u + nx * v, y, cz + fz * u + nz * v];
        g.quadUp(P(-1.5, o), P(-1.5, o + 0.5), P(1.5, o + 0.5), P(1.5, o), [wc, wc, wc, wc]);
      }
    }
    // over a side road of the game: the same stripes across it, 3 m long, clear of the main road's edge, on the side road's own surface (drawn 0.05 m over
    // the road's plane)
    const Q = {}, F = {};
    for (const [x, z] of OSM.zebraSide) {
      const st = A.vrStubAt(x, z, 0); if (!st) continue;
      const k = st.S.k, t = Math.max(st.t, T.w + 2.3), p = T.stubPt(k, t, F), cx = p.x, cz = p.z, fx = p.tx, fz = p.tz, w = st.S.hw, g = scen.get(cx, cz);
      const V = (u, o) => { const X = cx + fx * u - fz * o, Z = cz + fz * u + fx * o; return [X, T.yAt(T.queryLook(X, Z, T.stubHint(k, t + u), Q)) + 0.085, Z]; };
      for (let o = -w + 0.25; o + 0.5 < w; o += 1.0, n++) g.quadUp(V(-1.5, o), V(-1.5, o + 0.5), V(1.5, o + 0.5), V(1.5, o), [wc, wc, wc, wc]);
    }
    return n;
  }

  // Kolintie past the barrier: ploughed asphalt with a snow edge on each side, on the ground, up to its bridge; the zebra over it
  function kolintie(scen, A) {
    const HW = 3.25, ASF = [0.33, 0.33, 0.345], wc = [0.95, 0.95, 0.93], pts = along(OSM.kolintie, 2), O = [-HW - 0.9, -HW - 0.45, -HW, 0, HW, HW + 0.45, HW + 0.9], D = [-0.3, 0.2, 0, 0.02, 0, 0.2, -0.3];
    const R = pts.map(([x, z], k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], h = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(h), nz = Math.cos(h);
      const q = A.vrNear(x, z); if (q.i < 0 || [-HW, HW].some(o => A.vrNear(x + nx * o, z + nz * o).dd < 0.5)) return null;
      return { x, z, nx, nz, y: Math.max(...[-HW, -HW / 2, 0, HW / 2, HW].map(o => A.vrGround(x + nx * o, z + nz * o))) + 0.06 }; });
    for (let j = 0; j < 3; j++) { const y = R.map(r => r && r.y); R.forEach((r, k) => { if (r && R[k - 1] && R[k + 1]) r.y = Math.max(y[k], (y[k - 1] + y[k + 1]) / 2); }); }   // (no dips between two samples)
    let len = 0; const P = (r, m) => [r.x + r.nx * O[m], r.y + D[m], r.z + r.nz * O[m]];
    for (let k = 0; k + 1 < R.length; k++) { const a = R[k], b = R[k + 1]; if (!a || !b) continue; const g = scen.get(a.x, a.z); len += Math.hypot(b.x - a.x, b.z - a.z);
      for (let m = 0; m < 6; m++) { const c = m === 2 || m === 3 ? ASF : m === 1 || m === 4 ? RIME : SNOWC; g.quadUp(P(a, m), P(a, m + 1), P(b, m + 1), P(b, m), [c, c, c, c]); } }
    const [zx, zz] = OSM.zebraSide[1]; let best = null; for (const r of R) if (r && (!best || Math.hypot(r.x - zx, r.z - zz) < Math.hypot(best.x - zx, best.z - zz))) best = r;
    if (best) { const k = R.indexOf(best), a = R[k - 1] || best, b = R[k + 1] || best, L = Math.hypot(b.x - a.x, b.z - a.z), fx = (b.x - a.x) / L, fz = (b.z - a.z) / L, g = scen.get(best.x, best.z);
      const yU = (u) => (u < 0 ? best.y + (a.y - best.y) * Math.min(1, -u / 2) : best.y + (b.y - best.y) * Math.min(1, u / 2)) + 0.06, V = (u, o) => [best.x + fx * u + best.nx * o, yU(u), best.z + fz * u + best.nz * o];
      for (let o = -HW + 0.4; o + 0.5 < HW; o += 1) for (const [u, v] of [[-1.5, 0], [0, 1.5]]) g.quadUp(V(u, o), V(u, o + 0.5), V(v, o + 0.5), V(v, o), [wc, wc, wc, wc]); }
    return Math.round(len);
  }

  // the bicycle stands: hoops of steel tube in a row, two places to each, beside the road (snow on the ground round them)
  function bikes(scen, A) {
    const T = A.T, [x0, z0, places] = OSM.bikes, nr = A.vrNear(x0, z0); if (nr.i < 0) return 0;
    const i = nr.i, h = T.hd[i], fx = Math.cos(h), fz = Math.sin(h), side = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1;
    const o = Math.max(T.w + 2.2, Math.abs(nr.dd)), cx = T.px[i] + T.nx[i] * side * o, cz = T.pz[i] + T.nz[i] * side * o, y = A.vrGround(cx, cz), g = scen.get(cx, cz), n = Math.ceil(places / 2);
    for (let k = 0; k < n; k++) {
      const u = (k - (n - 1) / 2) * 0.9, bx = cx + fx * u, bz = cz + fz * u, ex = T.nx[i] * 0.35, ez = T.nz[i] * 0.35;
      A.ouRod(g, [bx - ex, y - 0.1, bz - ez], [bx - ex, y + 0.75, bz - ez], 0.03, STEEL, 3); A.ouRod(g, [bx + ex, y - 0.1, bz + ez], [bx + ex, y + 0.75, bz + ez], 0.03, STEEL, 3);
      A.ouRod(g, [bx - ex, y + 0.75, bz - ez], [bx + ex, y + 0.75, bz + ez], 0.03, STEEL, 3);
    }
    return n;
  }

  // one unbroken wall along the stations st = [[x, z, ux, uz, foot, top, back, ybk], ...] (the seventh round): the face from foot to top in beds (their
  // heights f and colours cols, the last bed first), a rounded lip of snow over it and the snow back to the slope behind, back metres in, where its edge
  // goes under the ground. The stations share their points, so there is no step and no gap between them; the normals run smoothly along it
  function wallMesh(scen, A, st, cols, f, amp) {
    const n = st.length, F = f.length, rows = st.map(([x, z, ux, uz, y0, y1, bk, yb], k) => {
      const P = (o, y) => [x - uz * o, y, z + ux * o], H = y1 - y0, r = f.map((t, m) => P(-0.32 * t * Math.min(1, H / 3) + amp * Math.sin(k * 0.55 + m * 2.1) * (1 - t * 0.5), y0 + H * t));
      const a = P(-0.32 * Math.min(1, H / 3) + 0.14, y1 - 0.02), b = P(-0.32 * Math.min(1, H / 3) + 0.1, y1 + 0.2), c = P(-0.6, y1 + 0.3); return [...r, a, b, c, P(-bk, yb)]; });
    const M = rows[0].length, uni = (v) => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
    const N = rows.map((_, k) => { const e = st[k], w = [-e[3], 0, e[2]]; return (m) => (m < F ? uni([w[0], 0.12, w[2]]) : m === F ? uni([w[0], 0.1, w[2]]) : m === F + 1 ? uni([w[0], 1.2, w[2]]) : uni([w[0] * 0.25, 1, w[2] * 0.25])); });
    let q = 0;
    for (let k = 0; k + 1 < n; k++) { if (st[k][5] - st[k][4] < 0.02 && st[k + 1][5] - st[k + 1][4] < 0.02) continue;
      const g = scen.get(st[k][0], st[k][1]), e = st[k], dn = [-e[3], e[2]];
      for (let m = 0; m + 1 < M; m++) { const a = rows[k][m], b = rows[k + 1][m], c = rows[k + 1][m + 1], d = rows[k][m + 1]; if (m === F - 1) continue;   // (the lip's underside is not seen)
        const col = m < F ? cols[m % cols.length] : SNOWC, v = m < F ? 0.96 + 0.05 * Math.sin(k * 1.7 + m) : 1, C = col.map(t => t * v), inn = [(a[0] + c[0]) / 2 - dn[0] * 2, (a[1] + c[1]) / 2 - (m > F ? 6 : 0), (a[2] + c[2]) / 2 - dn[1] * 2];
        g.triON(a, b, c, N[k](m), N[k + 1](m), N[k + 1](m + 1), inn, C, C, C); g.triON(a, c, d, N[k](m), N[k + 1](m + 1), N[k](m + 1), inn, C, C, C); q++; } }
    return q;
  }
  // the stations of a wall along the points pl [x, z]: front the side it faces (+1 the right hand of the line), its top at least h over the foot and
  // over the ground behind it, evened out along the line, so it follows the slope; both ends go down into the ground over tp stations
  function wallLine(A, pl, front, h, back, tp) {
    const gH = A.vrGround, n = pl.length, PL = pl, soft = (v, r) => v.map((_, k) => { let t = 0, w = 0; for (let q = -r; q <= r; q++) { const c = r + 1 - Math.abs(q); t += v[Math.max(0, Math.min(n - 1, k + q))] * c; w += c; } return t / w; });
    const D = pl.map((_, k) => { const a = pl[Math.max(0, k - 1)], b = pl[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l * front, (b[1] - a[1]) / l * front]; });
    // (on a steep slope the face stands out of it, up to 1.7 m down from the line, so the slope's snow does not bury it)
    const g0 = (k, o) => gH(PL[k][0] - D[k][1] * o, PL[k][1] + D[k][0] * o), out = soft(pl.map((_, k) => Math.max(0, Math.min(1.7, (g0(k, -1.5) - g0(k, 1.5)) * 0.5))), 5); pl = pl.map((p, k) => [p[0] - D[k][1] * out[k], p[1] + D[k][0] * out[k]]);
    const at = (k, o) => gH(pl[k][0] - D[k][1] * o, pl[k][1] + D[k][0] * o), foot = pl.map((_, k) => Math.min(at(k, 0.2), at(k, 0.7)) - 0.35), bh = pl.map((_, k) => at(k, -back));
    const top = soft(pl.map((_, k) => Math.max(foot[k] + 0.35 + h + 0.5 * out[k], at(k, -1.2) + 0.3)), 4);
    return pl.map((p, k) => { const w = Math.min(1, k / tp, (n - 1 - k) / tp), s = w * w * (3 - 2 * w), y = foot[k] + 0.1 + Math.max(0, top[k] - foot[k] - 0.1) * s; return [p[0], p[1], D[k][0], D[k][1], foot[k], y, back, Math.min(bh[k], y + 0.3) - 0.12]; });
  }

  // the retaining wall at the hotel: concrete along its OSM line (way 290139303), one piece with its corners closed and one even top; its height, 1.6 m,
  // is an estimate
  function wall(scen, A) {
    const gH = A.vrGround, W = OSM.wall, n = W.length, w = 0.2, y1 = Math.max(...W.map(p => gH(p[0], p[1]))) + 1.6;
    const dir = (k) => { const a = W[k], b = W[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const off = (k, s) => { const a = dir(Math.max(0, k - 1)), b = dir(Math.min(n - 2, k)), nx = -a[1] - b[1], nz = a[0] + b[0], m = 2 * w * s / Math.max(0.5, nx * nx + nz * nz); return [W[k][0] + nx * m, W[k][1] + nz * m]; };
    const L = W.map((_, k) => off(k, -1)), R = W.map((_, k) => off(k, 1)), v = (p, y) => [p[0], y, p[1]], lo = W.map(p => gH(p[0], p[1]) - 0.4), S4 = [SNOWC, SNOWC, SNOWC, SNOWC], yt = y1 + 0.22;
    for (let k = 0; k + 1 < n; k++) { const g = scen.get(W[k][0], W[k][1]), inn = [(W[k][0] + W[k + 1][0]) / 2, y1 - 0.5, (W[k][1] + W[k + 1][1]) / 2];
      for (const E of [L, R]) { g.quadO(v(E[k], lo[k]), v(E[k + 1], lo[k + 1]), v(E[k + 1], y1), v(E[k], y1), CONC, inn); g.quadO(v(E[k], y1), v(E[k + 1], y1), v(E[k + 1], yt), v(E[k], yt), SNOWC, inn); }
      g.quadUp(v(L[k], yt), v(L[k + 1], yt), v(R[k + 1], yt), v(R[k], yt), S4); }
    for (const [k, o] of [[0, 1], [n - 1, n - 2]]) { const g = scen.get(W[k][0], W[k][1]), inn = v(W[o], y1); g.quadO(v(L[k], lo[k]), v(R[k], lo[k]), v(R[k], y1), v(L[k], y1), CONC, inn); g.quadO(v(L[k], y1), v(R[k], y1), v(R[k], yt), v(L[k], yt), SNOWC, inn); }
    return n - 1;
  }

  // the maps (the ski tracks', the village's): a pale board on two wooden posts under a little roof, facing the road; on it only coloured lines,
  // no text
  function boards(scen, A) { return OSM.board.reduce((a, b) => a + board(scen, A, b), 0); }
  function board(scen, A, [x, z]) {
    const T = A.T, nr = A.vrNear(x, z); if (nr.i < 0) return 0;
    const i = nr.i, face = Math.atan2(T.pz[i] - z, T.px[i] - x), rot = face + Math.PI / 2, y = A.vrGround(x, z), g = scen.get(x, z), c = Math.cos(rot), s = Math.sin(rot);
    for (const u of [-0.8, 0.8]) A.box(g, x + c * u, y - 0.2, z + s * u, 0.12, 2.3, 0.12, rot, WOOD);
    A.box(g, x, y + 1.0, z, 1.6, 1.0, 0.06, rot, BOARD);
    A.box(g, x, y + 2.1, z, 1.9, 0.08, 0.6, rot, WOOD, SNOWC);
    const fx = Math.cos(face), fz = Math.sin(face), P = (u, v) => [x + c * u + fx * 0.04, y + v, z + s * u + fz * 0.04];
    const lines = [[[-0.65, 1.2], [-0.2, 1.55], [0.3, 1.4], [0.6, 1.8]], [[-0.6, 1.8], [-0.1, 1.3], [0.55, 1.15]], [[-0.5, 1.1], [0, 1.85]]], cols = [[0.2, 0.36, 0.7], [0.72, 0.18, 0.15], [0.2, 0.5, 0.25]];
    lines.forEach((ln, j) => { for (let k = 0; k + 1 < ln.length; k++) A.ouRod(g, P(ln[k][0], ln[k][1]), P(ln[k + 1][0], ln[k + 1][1]), 0.02, cols[j], 3); });
    return 1;
  }

  // the poles between the mapped ones on the long spans (OSM.spans), evenly ~50 m apart: [[x, z, the span's direction], ...] per span
  const midPoles = () => OSM.spans.map(([i, j]) => { const a = OSM.poles[i], b = j === 'trafo' ? OSM.trafo : OSM.poles[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 50), h = Math.atan2(b[1] - a[1], b[0] - a[0]), o = [];
    for (let k = 1; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, h]); return o; });
  const LINE_H = 9;

  // the poles of the overhead line: a round wooden pole (9 m, the map has no height), a short steel bracket at the top and the snow on it; the
  // cable between two poles hangs in a shallow bow (four pieces). Looks only: nothing to hit, all behind the barrier
  function poles(scen, A) {
    const top = [], H = LINE_H; let n = 0;
    const pole = (x, z, rot) => {
      const y = A.vrGround(x, z), g = scen.get(x, z);
      A.cyl(g, x, y - 0.5, z, 0.13, H + 0.5, 6, POLE, POLE, 0.09);
      A.box(g, x, y + H - 0.35, z, 0.5, 0.06, 0.06, rot, STEEL2, SNOWC);
      A.cone(g, x, y + H, z, 0.11, 0.12, 6, SNOWC, SNOWC, 0);
      n++; return [x, y + H - 0.3, z];
    };
    const cable = (a, b) => {
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]), sag = Math.min(2.2, L * L / 5500), N = 4;
      let p = a;
      for (let k = 1; k <= N; k++) { const t = k / N, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; A.ouRod(scen.get(p[0], p[2]), p, q, 0.03, WIRE, 3); p = q; }
    };
    for (const [x, z] of OSM.poles) { const nr = A.vrNear(x, z); top.push(nr.i < 0 || nr.dd > 60 ? null : pole(x, z, A.T.hd[nr.i] + Math.PI / 2)); }
    for (const [i, j] of OSM.wires) if (top[i] && top[j]) cable(top[i], top[j]);
    const tr = trafo(scen, A);
    midPoles().forEach((mid, k) => { const [i, j] = OSM.spans[k]; let p = top[i]; if (!p) return; for (const [x, z, h] of mid) { const q = pole(x, z, h + Math.PI / 2); cable(p, q); p = q; } const e = j === 'trafo' ? tr : top[j]; if (e) cable(p, e); });
    return n;
  }

  // the transformer: a grey tank on a platform between two wooden poles, a beam over them with three insulators, square to the line that ends
  // there (the usual form in the country, an estimate: the map has only the place); no plate, no text. Returns where the cable ends
  function trafo(scen, A) {
    const [x, z] = OSM.trafo, a = OSM.poles[7], h = Math.atan2(z - a[1], x - a[0]) + Math.PI / 2, c = Math.cos(h), s = Math.sin(h), g = scen.get(x, z), H = LINE_H, W = 0.85, GREY = [0.55, 0.58, 0.58];
    const at = (u) => [x + c * u, z + s * u], y = A.vrGround(x, z);
    for (const u of [-W, W]) { const [px, pz] = at(u), y0 = A.vrGround(px, pz) - 0.5; A.cyl(g, px, y0, pz, 0.14, y + H - y0, 6, POLE, POLE, 0.1); A.cone(g, px, y + H, pz, 0.12, 0.12, 6, SNOWC, SNOWC, 0); }
    A.box(g, x, y + H - 0.55, z, 2.3, 0.14, 0.14, h, POLE, SNOWC);
    for (const u of [-0.55, 0, 0.55]) { const [px, pz] = at(u); A.cyl(g, px, y + H - 0.41, pz, 0.05, 0.2, 5, WHITE, WHITE, 0.04); }
    A.box(g, x, y + 4.3, z, 1.9, 0.12, 0.95, h, POLE, SNOWC);
    A.box(g, x, y + 4.42, z, 1.0, 1.05, 0.62, h, GREY, SNOWC);
    for (const u of [-0.3, -0.1, 0.1, 0.3]) { const [px, pz] = at(u); A.box(g, px, y + 4.55, pz, 0.05, 0.75, 0.8, h, STEEL2); }   // (the cooling ribs)
    for (const u of [-0.28, 0, 0.28]) { const [px, pz] = at(u), [qx, qz] = at(u * 1.96); A.cyl(g, px, y + 5.47, pz, 0.04, 0.22, 5, WHITE, WHITE, 0.03); A.ouRod(g, [px, y + 5.69, pz], [qx, y + H - 0.41, qz], 0.018, WIRE, 3); }
    return [x, y + H - 0.25, z];
  }

  // the bus stops: a grey steel pole by the roadside with the square blue sign at the top, a white bus pictogram on both faces (no text, no
  // number), facing along the road; snow on the sign's top edge
  function stops(scen, A) {
    const T = A.T; let n = 0;
    for (const [x0, z0] of OSM.stops) {
      const nr = A.vrNear(x0, z0); if (nr.i < 0 || nr.dd > 60) continue;
      const i = nr.i, h = T.hd[i], side = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, o = Math.max(T.w + 0.9, Math.min(nr.dd, T.w + 3));
      const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, y = A.vrGround(x, z), g = scen.get(x, z), rot = h + Math.PI / 2, fx = Math.cos(h), fz = Math.sin(h);
      A.ouRod(g, [x, y - 0.2, z], [x, y + 2.85, z], 0.035, STEEL, 4);
      A.box(g, x, y + 2.25, z, 0.6, 0.6, 0.03, rot, SIGN, SNOWC);
      for (const f of [-1, 1]) {   // (the pictogram: the body, the windows' band in the blue, the two wheels)
        const px = x + fx * f * 0.02, pz = z + fz * f * 0.02;
        A.box(g, px, y + 2.42, pz, 0.38, 0.22, 0.03, rot, WHITE);
        A.box(g, px + fx * f * 0.003, y + 2.56, pz + fz * f * 0.003, 0.3, 0.05, 0.03, rot, SIGN);
        for (const u of [-0.11, 0.11]) A.box(g, px + Math.cos(rot) * u, y + 2.37, pz + Math.sin(rot) * u, 0.07, 0.06, 0.03, rot, WHITE);
      }
      n++;
    }
    return n;
  }

  // the drinking-water tap: a short green-grey cast post with a spout and a little basin of stone at its foot, a snow cap
  function tap(scen, A) {
    const [x, z] = OSM.tap, nr = A.vrNear(x, z); if (nr.i < 0 || nr.dd > 60) return 0;
    const y = A.vrGround(x, z), g = scen.get(x, z), face = Math.atan2(A.T.pz[nr.i] - z, A.T.px[nr.i] - x), fx = Math.cos(face), fz = Math.sin(face);
    A.box(g, x + fx * 0.25, y - 0.1, z + fz * 0.25, 0.5, 0.25, 0.4, face, CONC, SNOWC);
    A.cyl(g, x, y - 0.1, z, 0.09, 1.1, 6, TAP, SNOWC);
    A.ouRod(g, [x, y + 0.85, z], [x + fx * 0.22, y + 0.8, z + fz * 0.22], 0.03, TAP, 4);
    return 1;
  }

  // the map's roads that meet this one (def.stranske), drawn as ploughed strips: how far (x, z) is from the nearest one's edge, under 0 on it;
  // sideFree: a band across the way (its normal nx, nz; from o0 to o1) that keeps clear of them. A foot way or a ski track stops at a road's
  // edge, nothing of it lies on the road
  const sideD = (T, x, z) => { let d = 1e9; for (const s of T.def.stranske || []) { const p = s[6] || []; for (let k = 0; k + 3 < p.length; k += 2) d = Math.min(d, segD(x, z, [p[k], p[k + 1], p[k + 2], p[k + 3]]) - (s[3] || 3.5) / 2); } return d; };
  const sideFree = (T, x, z, nx, nz, o0, o1) => { for (let k = 0; k <= 4; k++) { const o = o0 + (o1 - o0) * k / 4; if (sideD(T, x + nx * o, z + nz * o) < 0.3) return false; } return true; };

  // the groomed ski tracks: a skating lane of combed snow and beside it the two grooves of the classic track, on the ground along the OSM line
  // (only 4-60 m from the road, not on a side road)
  function skiTracks(scen, A, roadOff, list, near) {
    const gH = A.vrGround; let n = 0;
    for (const pl of list) {
      const pts = along(pl, 2.5);
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1], ra = roadOff(a[0], a[1]), rb = roadOff(b[0], b[1]);
        if (Math.min(ra, rb) < near || Math.max(ra, rb) > 60) continue;
        const h = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(h), nz = Math.cos(h), ya = gH(a[0], a[1]) + 0.07, yb = gH(b[0], b[1]) + 0.07, g = scen.get(a[0], a[1]);
        if (!sideFree(A.T, a[0], a[1], nx, nz, -2.2, 2.4) || !sideFree(A.T, b[0], b[1], nx, nz, -2.2, 2.4)) continue;
        const strip = (o0, o1, col) => g.quadUp([a[0] + nx * o0, ya, a[1] + nz * o0], [a[0] + nx * o1, ya, a[1] + nz * o1], [b[0] + nx * o1, yb, b[1] + nz * o1], [b[0] + nx * o0, yb, b[1] + nz * o0], [col, col, col, col]);
        strip(-2.2, 0.2, LANE);
        for (const o of [0.7, 1.25, 1.75, 2.3]) strip(o, o + 0.1, GROOVE);
        n++;
      }
    }
    return n;
  }

  /* ---- the second round (25. 12. 2026, docs/proge/koli.md »Drugi krog«) ---- */
  const inLit = (m) => OSM.lit.some(([a, b]) => m >= a && m <= b);
  const pathD = (x, z) => { let d = 1e9; for (const pl of OSM.paths) for (let k = 0; k + 1 < pl.length; k++) d = Math.min(d, segD(x, z, [pl[k][0], pl[k][1], pl[k + 1][0], pl[k + 1][1]])); return d; };

  // the foot and cycle ways where they run past the barrier: a 2 m band of trodden snow between two low edges of cleared snow; nothing where the
  // game's wider road and its bank cover the way, nor on ground too steep to be the way's own (the terrain model has the cutting's slope there);
  // at a side road the way stops at its edge, the cleared snow run down flat (way 185009325 ends at the car park's road)
  function footpaths(scen, A, vergeY) {
    const T = A.T, MID = [0.74, 0.77, 0.84]; let len = 0;
    const at = (x, z) => { const q = A.vrNear(x, z), g = A.vrGround(x, z); return q.i >= 0 && q.dd < 3.6 ? Math.max(g, vergeY(q.i, q.lat > 0 ? 1 : -1, Math.abs(q.lat))) : g; };
    for (const pl of OSM.paths) {
      const pts = along(pl, 3), D = pts.map((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], h = Math.atan2(b[1] - a[1], b[0] - a[0]); return [-Math.sin(h), Math.cos(h)]; });
      const row = (x, z, nx, nz, e) => { const y = Math.max(at(x + nx, z + nz), at(x - nx, z - nz), at(x, z)) + 0.06, P = (o, dy) => [x + nx * o, y + dy, z + nz * o]; return [P(-1.55, -0.3), P(-1.2, e), P(-1, 0), P(1, 0), P(1.2, e), P(1.55, -0.3)]; };
      const R = pts.map(([x, z], k) => { const q = A.vrNear(x, z); return q.i < 0 || q.dd < 1.9 || q.dd > 45 || A.vrSlope(x, z) > 0.35 || inHouse(x, z, 1.2) ? null : row(x, z, D[k][0], D[k][1], 0.16); });
      const whole = () => { for (let k = 0, j; k < R.length; k = j + 1) { for (j = k; j < R.length && R[j]; j++); if (j - k < 7) R.fill(null, k, j); } };   // (no scraps under 20 m)
      whole();
      // (on a side road nothing; the last row before it and the first behind it moved to the road's edge)
      const free = pts.map(([x, z], k) => sideFree(T, x, z, D[k][0], D[k][1], -1.55, 1.55)), G = R.map((r, k) => free[k] ? r : null);
      for (let k = 0; k < R.length; k++) for (const j of [k - 1, k + 1]) {
        if (free[k] || !R[k] || G[k] || !G[j] || !free[j]) continue;
        const [nx, nz] = D[j], p = (t) => [pts[j][0] + (pts[k][0] - pts[j][0]) * t, pts[j][1] + (pts[k][1] - pts[j][1]) * t]; let lo = 0, hi = 1;
        for (let m = 0; m < 6; m++) { const t = (lo + hi) / 2, c = p(t); if (sideFree(T, c[0], c[1], nx, nz, -1.55, 1.55)) lo = t; else hi = t; }
        const c = p(lo); G[k] = row(c[0], c[1], nx, nz, 0.02); G[k].konec = true;
      }
      for (let k = 0; k < G.length; k++) R[k] = G[k];
      whole();
      for (let k = 0; k + 1 < R.length; k++) { const a = R[k], b = R[k + 1]; if (!a || !b || (a.konec && b.konec)) continue; const g = scen.get(pts[k][0], pts[k][1]); len += Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
        for (let m = 0; m < 5; m++) { const c = m === 2 ? MID : m === 1 || m === 3 ? RIME : SNOWC; g.quadUp(a[m], a[m + 1], b[m + 1], b[m], [c, c, c, c]); } }
    }
    return Math.round(len);
  }

  // the ways of OSM.walks as the game has room for them: the points every 2 m; where the game's road (9 m) covers the way it is moved out to 1.6 m
  // off the asphalt. rob: inside the barrier, on the snowy strip. null: on a side road, on the barrier's own ground, too steep or in a house
  let WALK = null;
  function walkPlan(A) {
    const T = A.T;
    return OSM.walks.map(([hw, pl]) => ({ hw, pts: along(pl, 2).map(([x, z]) => {
      const q = A.vrNear(x, z); if (q.i < 0 || q.dd > 45) return null;
      const i = q.i, sd = q.lat > 0 ? 1 : -1, bar = sd > 0 ? T.br[i] : T.bl[i], e = (T.wAt ? T.wAt(i) : T.w) + 1.1 + hw; let rob = false;
      if (q.dd <= 0) { const o = Math.max(Math.abs(q.lat), e); if (o + hw + 0.6 > bar || Math.abs(q.lat) < 2) return null; if (o > Math.abs(q.lat)) { x += T.nx[i] * sd * (o - Math.abs(q.lat)); z += T.nz[i] * sd * (o - Math.abs(q.lat)); } rob = true; }
      else if (q.dd < hw + 0.9) return null;
      return A.vrStubAt(x, z, hw + 0.3) || inHouse(x, z, hw + 0.2) || A.vrSlope(x, z) > 0.6 ? null : { x, z, rob }; }) }));
  }
  const walkD = (x, z) => { let d = 1e9; for (const { hw, pts } of WALK || []) for (const p of pts) if (p) d = Math.min(d, Math.hypot(p.x - x, p.z - z) - hw); return d; };
  const lineD = (list, x, z) => { let d = 1e9; for (const pl of list) for (let k = 0; k + 1 < pl.length; k++) d = Math.min(d, segD(x, z, [pl[k][0], pl[k][1], pl[k + 1][0], pl[k + 1][1]])); return d; };
  // trodden snow as footpaths() draws it, the way's own width; on the snowy strip flat, with no edges
  function walks(scen, A, vergeY) {
    const T = A.T, MID = [0.74, 0.77, 0.84]; let len = 0; const Q = {};
    const at = (x, z) => { const q = A.vrNear(x, z), g = A.vrGround(x, z); return q.i >= 0 && q.dd < 3.6 ? Math.max(g, vergeY(q.i, q.lat > 0 ? 1 : -1, Math.abs(q.lat))) : g; };
    const plane = (x, z) => { const q = A.vrNear(x, z); return T.yAt(T.queryLook(x, z, q.i, Q)) + 0.1 + 0.006 * Math.abs(q.lat); };   // (the strip's snow lies 0.05-0.14 m over the road's plane, higher further out)
    for (const { hw, pts } of WALK || []) {
      const R = pts.map((p, k) => { if (!p) return null;
        const a = pts[k - 1] || p, b = pts[k + 1] || p; if (a === b) return null;
        const h = Math.atan2(b.z - a.z, b.x - a.x), nx = -Math.sin(h), nz = Math.cos(h), y = Math.max(at(p.x + nx * hw, p.z + nz * hw), at(p.x - nx * hw, p.z - nz * hw), at(p.x, p.z)) + 0.05, e = p.rob ? 0.02 : 0.14, f = p.rob ? -0.12 : -0.3;
        return [[-hw - 0.5, f], [-hw - 0.2, e], [-hw, 0], [hw, 0], [hw + 0.2, e], [hw + 0.5, f]].map(([o, dy]) => { const x = p.x + nx * o, z = p.z + nz * o; return [x, (p.rob ? plane(x, z) : y) + dy, z]; }); });
      for (let k = 0, j; k < R.length; k = j + 1) { for (j = k; j < R.length && R[j]; j++); if (j - k < 4) R.fill(null, k, j); }   // (no scraps under 6 m)
      for (let k = 0; k + 1 < R.length; k++) { const a = R[k], b = R[k + 1]; if (!a || !b) continue; const L = Math.hypot(pts[k + 1].x - pts[k].x, pts[k + 1].z - pts[k].z); if (L > 5) continue;
        const g = scen.get(pts[k].x, pts[k].z); len += L;
        for (let m = 0; m < 5; m++) { const c = m === 2 ? MID : m === 1 || m === 3 ? RIME : SNOWC; g.quadUp(a[m], a[m + 1], b[m + 1], b[m], [c, c, c, c]); } }
    }
    return Math.round(len);
  }

  // the street lamps the map has (OSM.lit) and the builder leaves out (it sets them in the village's land cover only): the builder's own lamp, a
  // pole behind the barrier with the arm over the road's edge, one row at 40 m, on the side of the foot way where there is one (the row, the side
  // and the distance are an estimate: the map has no lamps of its own); none within 26 m of the builder's
  function lampPlan(A, ok) {
    const T = A.T, S0 = T.startS || 0, L = [];
    for (const [a, b] of OSM.lit) for (let m = a + 10; m < b; m += 40) {
      const s0 = m < 1310 ? 1 : m < 2340 ? -1 : 1; let hit = null;
      for (const d of [0, 4, -4, 8, -8, 12, -12]) { for (const sd of [s0, -s0]) { const i = T.idx(S0 + m + d), o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 0.7), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; if (!hit && inLit(m + d) && ok(x, z, sd)) hit = [x, z, i, sd]; } if (hit) break; }
      if (hit) L.push(hit);
    }
    return L;
  }
  function lamps(ctx, A, plan) {
    const T = A.T, { scen } = ctx, OLD = [], dk = [0.24, 0.25, 0.27], lit = [0.95, 0.92, 0.78]; let n = 0;
    for (const g of scen.map.values()) for (let k = 0; k < g.C.length; k += 9) if (Math.abs(g.C[k] - lit[0]) < 1e-4 && Math.abs(g.C[k + 1] - lit[1]) < 1e-4 && Math.abs(g.C[k + 2] - lit[2]) < 1e-4) if (!OLD.some(p => Math.hypot(p[0] - g.P[k], p[1] - g.P[k + 2]) < 3)) OLD.push([g.P[k], g.P[k + 2]]);
    for (const [x, z, i, sd] of plan) {
      if (OLD.some(p => Math.hypot(p[0] - x, p[1] - z) < 26)) continue;
      const y0 = Math.min(T.hy[i], A.vrGround(x, z)) - 0.2, g = scen.get(x, z), h = T.hd[i], at = (d) => [x - T.nx[i] * sd * d, z - T.nz[i] * sd * d], a = at(1), l = at(1.9);
      A.box(g, x, y0, z, 0.16, 6.6, 0.16, h, dk, null, true); A.box(g, a[0], y0 + 6.45, a[1], 0.12, 0.12, 2.1, h, dk, SNOWC, true);
      A.box(g, l[0], y0 + 6.2, l[1], 0.5, 0.28, 0.3, h, dk, SNOWC); A.box(g, l[0], y0 + 6.17, l[1], 0.4, 0.04, 0.22, h, lit, null, true); n++;
    }
    return { nove: n, prej: OLD.length };
  }

  // the church by the village road (way 185010160, its outline in two wings). The older wing's cladding is off down to the logs and its windows are
  // covered (Yle, 74-20225570); the other wing plain. The colours, the heights and which wing is the older one are an estimate
  const CHURCH = [
    { p: [[-307.3, 371.7], [-298.2, 365.6], [-285.2, 385.1], [-294.3, 391.3]], h: 5, col: [0.47, 0.37, 0.27], log: true },
    { p: [[-285.2, 385.1], [-277.2, 397.1], [-284.6, 402.1], [-292.6, 390.1]], h: 3.6, col: [0.8, 0.78, 0.73] },
  ];
  for (const H of CHURCH) { H.q = H.p.slice(); if (H.q.reduce((s, p, i) => { const q = H.q[(i + 1) % 4]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) H.q.reverse(); }
  const isChurch = (x, z) => Math.hypot(x + 292.3, z - 384.4) < 1;

  // the village's small things: the stele (a dressed grey stone, snow on its top), the guide post (a post, two blades with no text), the fence of
  // the playground (posts and two rails, 1.1 m); their sizes are an estimate
  function small(scen, A) {
    const gH = A.vrGround, st = [0.44, 0.44, 0.46];
    { const [x, z] = OSM.stele, q = A.vrNear(x, z), h = q.i < 0 ? 0 : A.T.hd[q.i], g = scen.get(x, z), y = gH(x, z); A.box(g, x, y - 0.3, z, 1.5, 0.55, 0.9, h, [0.5, 0.5, 0.51], SNOWC, true); A.box(g, x, y + 0.2, z, 0.95, 1.6, 0.35, h, st, SNOWC, true); }
    { const [x, z] = OSM.guide, g = scen.get(x, z), y = gH(x, z); A.ouRod(g, [x, y - 0.3, z], [x, y + 2.5, z], 0.06, WOOD, 5);
      for (const [a, dy] of [[0.4, 2.25], [2.3, 1.95]]) A.box(g, x + Math.cos(a) * 0.42, y + dy, z + Math.sin(a) * 0.42, 0.85, 0.2, 0.05, a, BOARD, SNOWC); }
    let n = 0; const F = along(OSM.fence, 2).map(([x, z]) => [x, gH(x, z), z]);
    F.forEach(([x, y, z], k) => { const g = scen.get(x, z); A.box(g, x, y - 0.3, z, 0.1, 1.4, 0.1, 0, WOOD, SNOWC, true); n++; const b = F[k + 1]; if (b) for (const e of [0.55, 0.98]) A.ouRod(g, [x, y + e, z], [b[0], b[1] + e, b[2]], 0.045, WOOD, 4); });
    // the shop's stands (four loops), the bookcase (a cupboard with a glass front, no text) and the recycling container
    { const [x, z] = OSM.loops, q = A.vrNear(x, z), h = q.i < 0 ? 0 : A.T.hd[q.i], g = scen.get(x, z), fx = Math.cos(h), fz = Math.sin(h);
      for (let k = 0; k < 4; k++) { const bx = x + fx * (k - 1.5) * 0.9, bz = z + fz * (k - 1.5) * 0.9, y = gH(bx, bz), C = [[-0.35, -0.1], [-0.35, 0.6], [-0.2, 0.78], [0.2, 0.78], [0.35, 0.6], [0.35, -0.1]].map(([o, dy]) => [bx - fz * o, y + dy, bz + fx * o]);
        for (let j = 0; j + 1 < C.length; j++) A.ouRod(g, C[j], C[j + 1], 0.03, STEEL, 3); } }
    { const [x, z] = OSM.bookcase, q = A.vrNear(x, z), h = q.i < 0 ? 0 : A.T.hd[q.i], g = scen.get(x, z), y = gH(x, z), sd = q.lat > 0 ? -1 : 1; A.box(g, x, y - 0.2, z, 0.9, 2.0, 0.4, h, WOOD, SNOWC, true);
      A.box(g, x - Math.sin(h) * sd * 0.2, y + 0.55, z + Math.cos(h) * sd * 0.2, 0.7, 1.05, 0.04, h, [0.3, 0.36, 0.4], WOOD); }
    { const [x, z] = OSM.recycle, g = scen.get(x, z), y = gH(x, z); A.box(g, x, y - 0.2, z, 1.6, 1.6, 1.2, 0.6, [0.24, 0.36, 0.3], SNOWC, true); }
    return n;
  }

  // the Scots pine of the builder's forest (treeGeo 'pine': a wide flat umbrella on a brown pole) made over in place, before the light shapes of
  // NIZKA are taken from it: the same faces, the crown narrower and deeper with its side clumps lower, the trunk grey-brown at its foot and
  // orange-red up in the crown. No wider and no taller than it was, so the chunks' boxes and spheres still hold it
  const PINE = { w: 0.7, bole: 0.62, foot: [0.36, 0.3, 0.26], top: [0.7, 0.38, 0.2] };
  function pines(root, mat) {
    const done = new Set(); let n = 0;
    for (const o of root.children) {
      if (!o.isInstancedMesh || !o.geometry.index) continue; const G = o.geometry, pa = G.attributes.position, ca = G.attributes.color, na = G.attributes.normal;
      if (o.material !== mat || !ca || Math.abs(ca.getX(0) - 0.42) > 0.004 || Math.abs(ca.getY(0) - 0.3) > 0.004 || Math.abs(ca.getZ(0) - 0.22) > 0.004) continue;
      n += o.count; if (done.has(pa)) continue; done.add(pa);
      // the shape's separate lumps (trunk, clumps, their snow): vertices joined by a face or by standing at one place
      const N = pa.count, up = Array.from({ length: N }, (_, k) => k), find = (a) => { while (up[a] !== a) a = up[a]; return a; }, I = G.index.array, at = new Map(), parts = new Map();
      for (let k = 0; k < N; k++) { const key = [pa.getX(k), pa.getY(k), pa.getZ(k)].map(v => Math.round(v * 1e4)).join(); if (at.has(key)) up[find(k)] = find(at.get(key)); else at.set(key, k); }
      for (let t = 0; t < I.length; t += 3) { up[find(I[t + 1])] = find(I[t]); up[find(I[t + 2])] = find(I[t]); }
      for (let k = 0; k < N; k++) { const r = find(k); if (!parts.has(r)) parts.set(r, []); parts.get(r).push(k); }
      const trunk = find(0), yTop = Math.max(...Array.from({ length: N }, (_, k) => pa.getY(k)));
      for (const [r, vs] of parts) {
        if (r === trunk) { for (const k of vs) { const t = Math.max(0, Math.min(1, pa.getY(k) / 0.68)); pa.setX(k, pa.getX(k) * PINE.bole); pa.setZ(k, pa.getZ(k) * PINE.bole); ca.setXYZ(k, ...[0, 1, 2].map(j => PINE.foot[j] + (PINE.top[j] - PINE.foot[j]) * t)); } continue; }
        let mx = 0, mz = 0; for (const k of vs) { mx += pa.getX(k) / vs.length; mz += pa.getZ(k) / vs.length; }
        const mid = Math.hypot(mx, mz) < 0.08, sy = mid ? 1.55 : 1.5, y0 = mid ? yTop : mx > 0 ? 0.76 : 0.78, y1 = mid ? yTop : mx > 0 ? 0.69 : 0.6;   // (the middle one keeps its top, the two others go down the trunk)
        for (const k of vs) { pa.setXYZ(k, pa.getX(k) * PINE.w, y1 + (pa.getY(k) - y0) * sy, pa.getZ(k) * PINE.w);
          const a = na.getX(k) / PINE.w, b = na.getY(k) / sy, c = na.getZ(k) / PINE.w, l = Math.hypot(a, b, c) || 1; na.setXYZ(k, a / l, b / l, c / l); }
      }
      for (const a of [pa, na, ca]) a.needsUpdate = true;
    }
    return n;
  }

  // a parked car that would stand in a house: the nearest free place on the same car park (def.pulls), clear of the road, the houses and the others
  let PULL = [];
  function pullCar(x, z, rot) {
    const A = World.api, ok = (u, v) => !inHouse(u, v, 3) && A.vrNear(u, v).dd > 2.5 && !PULL.some(p => Math.hypot(u - p[0], v - p[1]) < 5.2);
    if (!ok(x, z)) { let best = null, bd = 1e9; const f = ((A.T.def || {}).pulls || []).slice().sort((a, b) => Math.hypot(x - a[0], z - a[1]) - Math.hypot(x - b[0], z - b[1]))[0];
      for (let d = 1; f && d <= 40 && !best; d++) for (let k = 0; k < 24; k++) { const u = x + Math.cos(k * Math.PI / 12) * d, v = z + Math.sin(k * Math.PI / 12) * d, e = Math.hypot(u - f[0], v - f[1]) > f[2] ? 1e6 : d; if (e < bd && e < 1e6 && ok(u, v)) { bd = e; best = [u, v]; } }
      if (best) [x, z] = best; }
    PULL.push([x, z]); return [x, z, rot];
  }

  // a ledge of quartzite: n beds one on another, each an uneven eight-sided outline of its own thickness, the upper ones stepped back up the slope,
  // so the face to the downhill side shows the layers (Koli's tops: pale quartzite in inclined beds). It stands in the ground: its foot is under
  // the lowest ground of its outline, its top rise metres over the highest (on a steep
  // slope at most 0.3 m + rise over the ground at its middle: no stacked drum), so no bed hangs in the air. Snow on every shelf, bare rock on the
  // sides. rot: the strike's heading (downhill is (-sin rot, cos rot)), L along it, W across it. The shapes are an estimate
  function ledge(g, x, z, L, W, rise, rot, n, R, A) {
    const ux = Math.cos(rot), uz = Math.sin(rot), at = (u, v) => [x + ux * u - uz * v, z + uz * u + ux * v], M = 8, E = [];
    for (let i = 0; i < M; i++) { const t = (i + 0.5 + (R() - 0.5) * 0.6) / M * A.TAU, c = Math.cos(t), s = Math.sin(t), k = Math.pow(c ** 4 + s ** 4, -0.25) * (0.84 + R() * 0.24); E.push([c * k * L / 2, s * k * W / 2]); }
    const gs = E.map(e => A.vrGround(...at(e[0], e[1]))), y0 = Math.min(...gs) - 0.3, y1 = Math.min(Math.max(...gs) + rise, A.vrGround(x, z) + rise + 0.3), tu = (R() - 0.5) * 0.14, tv = -(0.04 + R() * 0.1), cut = [0];
    for (let k = 0; k < n; k++) cut.push(cut[k] + 0.4 + R() * 1.2);
    let c0 = Math.floor(R() * QZ.length), back = 0;
    for (let k = 0; k < n; k++) {
      const lo = y0 + (y1 - y0) * cut[k] / cut[n], hi = y0 + (y1 - y0) * cut[k + 1] / cut[n], w = 1 - back, su = (R() - 0.5) * L * 0.08, lu = 1 - k * (0.05 + R() * 0.07), col = QZ[c0 % QZ.length];
      const jt = E.map(() => 0.88 + R() * 0.16), ring = (y, f) => E.map((e, i) => { f *= jt[i]; const u = e[0] * lu * f + su, v = (e[1] * f - W / 2) * w + W / 2 - back * W, p = at(u, v); return [p[0], y + (k || y > lo ? tu * u + tv * v : 0), p[1]]; });
      const a = ring(lo, 0.95), b = ring(hi, 1), mid = at(su, -back * W / 2), inn = [mid[0], (lo + hi) / 2, mid[1]];
      for (let i = 0; i < M; i++) { const j = (i + 1) % M, q = 0.8 + R() * 0.22; g.quadO(a[i], a[j], b[j], b[i], [col[0] * q, col[1] * q, col[2] * q], inn); }
      for (let i = 1; i < M - 1; i += 2) g.quadUp(b[0], b[i], b[i + 1], b[i + 2], [SNOWC, SNOWC, SNOWC, SNOWC]);
      c0 += 1 + Math.floor(R() * 2); back += (R() < 0.4 ? 0.02 : 0.08 + R() * 0.2) * (1 - back);
    }
    return n;
  }

  // an outcrop at (x, z): a ledge across the slope, now and then a lower one beside it
  function outcrop(g, x, z, size, R, A) {
    const gH = A.vrGround, gx = gH(x + 2, z) - gH(x - 2, z), gz = gH(x, z + 2) - gH(x, z - 2), sl = Math.hypot(gx, gz) / 4;
    const down = sl > 0.02 ? Math.atan2(-gz, -gx) : R() * A.TAU, rot = down - Math.PI / 2 + (R() - 0.5) * 0.4, W = size * (0.6 + R() * 0.25);
    let k = ledge(g, x, z, size * (1.35 + R() * 0.6), W, size * (0.14 + R() * 0.12), rot, size > 1.6 ? 3 : 2, R, A);
    if (size > 1.6 && R() < 0.5) { const o = (R() < 0.5 ? -1 : 1) * size * 0.6; k += ledge(g, x + Math.cos(rot) * o, z + Math.sin(rot) * o, size * 0.7, W * 0.7, size * 0.08, rot + (R() - 0.5) * 0.3, 2, R, A); }
    return k;
  }

  /* ---- the buildings by the road the builder leaves out, because their outlines on the map reach over the game's wider road: the village's
     and Ylä-Koli's. Outlines, storeys and the flat roof: OpenStreetMap (ways in docs/proge/koli.md). Each whole house is moved off the road by the
     least that clears the barrier (d: metres x, z), the two big ones past the finish stay in place with the corner by the road cut back.
     The colours, the windows and the gables are an estimate. Looks only, all behind the barrier ---- */
  const OCHRE = [0.46, 0.37, 0.23], RED = [0.36, 0.11, 0.08], PLASTER = [0.8, 0.78, 0.73], TIMBER = [0.5, 0.4, 0.31], ROOF = [0.84, 0.88, 0.95];   // (ROOF: the snow of a flat roof a shade bluer than the ground's, or the roof is lost in it)
  const HOUSES = [
    { d: [-2.8, -2.8], h: 3.6, col: OCHRE, p: [[-275.8, 187.2], [-282.6, 192.3], [-287.6, 185.7], [-292.3, 189.2], [-300.8, 177.9], [-289.3, 169.3]] },
    { d: [3.2, 2.4], h: 3, col: RED, p: [[-268.2, 198.8], [-258.1, 212.5], [-263.2, 216.2], [-273.3, 202.6]] },
    { d: [-2.9, -0.8], h: 4.2, col: PLASTER, p: [[-411.7, 299.4], [-427.9, 285.4], [-407.7, 261.9], [-405.4, 263.8], [-391.2, 276], [-395.1, 280.5], [-393.1, 282.3], [-403.9, 295], [-406.2, 293]] },
    { d: [-0.4, -0.3], h: 3.4, col: TIMBER, p: [[-355.9, 306], [-349.3, 303.4], [-337, 298.5], [-332.6, 309.5], [-332, 311], [-328, 320.8], [-338.2, 324.8], [-340.9, 317.9], [-345.1, 319.6], [-346.9, 315.2], [-351.5, 317]] },
    { d: [-2.2, 3.9], h: 3.4, col: RED, p: [[-377, 336.3], [-368, 349.7], [-376.9, 355.9], [-382.9, 347.3], [-386.5, 349.8], [-389.8, 345], [-384.3, 341.1]] },
    { d: [-5.6, 3.2], h: 3, col: OCHRE, p: [[764.6, 2227.4], [773.3, 2224.1], [777.7, 2235.5], [769, 2238.9]] },
    { d: [0, 0], h: 9.6, fl: 3, col: PLASTER, p: [[1024.6, 2191], [1022.5, 2187.8], [1018.1, 2189.8], [1014, 2185.1], [1017.1, 2182.6], [1012.6, 2172.2], [1015.2, 2171.1], [1012, 2162.5], [1015, 2161.4], [1005.7, 2141.2], [994.6, 2146.1], [996.1, 2152.1], [981.4, 2158.3], [992.1, 2181.9], [998.3, 2179.3], [1002.7, 2189.2], [1007.7, 2187.7], [1006.3, 2189.5], [1005.9, 2192], [1006.4, 2194.3], [1007.8, 2196], [1009.6, 2197.5], [1012, 2197.8], [1014.6, 2197.7], [1021, 2197.9], [1031, 2204.3], [1042, 2213.3], [1053.6, 2226.8], [1063.6, 2235.2], [1068.2, 2236.8], [1062.1, 2230.5], [1063.3, 2229], [1026, 2190]] },
    { d: [0, 0], h: 4.4, col: TIMBER, p: [[1044.8, 2266.3], [1038.5, 2269.8], [1039.7, 2295.7], [1049.1, 2297.6], [1053.4, 2294.6], [1057.2, 2292], [1061.4, 2286.7], [1063, 2281], [1061.5, 2277], [1058.5, 2274.4], [1049.4, 2268.6]] },
  ];
  for (const H of HOUSES) { H.q = H.p.map(p => [p[0] + H.d[0], p[1] + H.d[1]]); if (H.q.reduce((s, p, i) => { const q = H.q[(i + 1) % H.q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) H.q.reverse(); }
  // (way 399346589, building=ruins, 7 m from the barrier at 356 m left: the game's shoulder takes its road end, so it stands 3 m farther back)
  const RUIN = { q: [[-290.9, 213], [-284.3, 208.4], [-275.8, 220.6], [-282.4, 225.2]].map(([x, z]) => [x + 1.7, z + 2.5]) }, STAND = [...HOUSES, RUIN];
  const segD = (x, z, s) => { const vx = s[2] - s[0], vz = s[3] - s[1], l2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - s[0]) * vx + (z - s[1]) * vz) / l2)); return Math.hypot(x - s[0] - vx * t, z - s[1] - vz * t); };
  const inHouse = (x, z, r) => STAND.some(({ q }) => { let ins = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], b = q[j]; if (segD(x, z, [a[0], a[1], b[0], b[1]]) < r) return true; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins; });

  function house(scen, A, { q: pl, h, fl: storeys = 1, col, log }) {   // (log: bare log walls, the windows boarded over)
    const n = pl.length, gs = pl.map(p => A.vrGround(p[0], p[1])).sort((a, b) => a - b), lo = gs[0] - 0.4, fl = Math.max(gs[n >> 2] + 0.25, gs[n - 1] - 2.4), y1 = fl + h;
    const g = scen.get(pl.reduce((a, p) => a + p[0], 0) / n, pl.reduce((a, p) => a + p[1], 0) / n), DARK = [0.13, 0.16, 0.2], v = (p, y) => [p[0], y, p[1]];
    // (each side with its own outward normal, the outline runs one way round: an outline with inner corners has no one middle to face away from)
    const sides = (P) => P.map((p, k) => { const q = P[(k + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { p, q, L, dx: (q[0] - p[0]) / L, dz: (q[1] - p[1]) / L }; });
    const face = (e, a, b, c, d, cl) => g.quadO(a, b, c, d, cl, [(a[0] + c[0]) / 2 - e.dz, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2 + e.dx]);
    const band = (P, a, b, cl) => { for (const e of sides(P)) face(e, v(e.p, a), v(e.q, a), v(e.q, b), v(e.p, b), cl); };
    const S = sides(pl), grow = (r) => pl.map((_, k) => { const a = S[(k + n - 1) % n], b = S[k], nx = a.dz + b.dz, nz = -a.dx - b.dx, m = r * 2 / Math.max(1, nx * nx + nz * nz); return [pl[k][0] + nx * m, pl[k][1] + nz * m]; });
    // (the seventh round: the concrete foot shows 0.5 m over the ground at each corner; where the ground falls away, the wall's cladding goes down with it)
    for (const e of S) { const f = (p) => Math.min(fl, A.vrGround(p[0], p[1]) + 0.5), a = f(e.p), b = f(e.q); if (log || fl - Math.min(a, b) < 0.4) { face(e, v(e.p, lo), v(e.q, lo), v(e.q, fl), v(e.p, fl), CONC2); continue; }
      face(e, v(e.p, lo), v(e.q, lo), v(e.q, b), v(e.p, a), CONC2); face(e, v(e.p, a), v(e.q, b), v(e.q, fl), v(e.p, fl), col.map(t => t * 0.94)); }
    if (!log) band(pl, fl, y1, col); else for (let k = 0, m = Math.round(h / 0.31); k < m; k++) { const q = k % 2 ? 0.8 : 1.06; band(pl, fl + h * k / m, fl + h * (k + 1) / m, [col[0] * q, col[1] * q, col[2] * q]); }
    const pane = (e, u0, u1, a, b, o, cl) => { const P = (u, y) => [e.p[0] + e.dx * u + e.dz * o, y, e.p[1] + e.dz * u - e.dx * o]; face(e, P(u0, a), P(u1, a), P(u1, b), P(u0, b), cl); };
    let win = 0;
    for (const e of S) {
      if (storeys === 1 && !log) { pane(e, 0, 0.14, fl, y1, 0.02, WHITE); pane(e, e.L - 0.14, e.L, fl, y1, 0.02, WHITE); }
      const m = Math.floor((e.L - 0.8) / 2.9);
      for (let k = 0; k < m; k++) { const u = e.L * (k + 0.5) / m, gy = A.vrGround(e.p[0] + e.dx * u + e.dz, e.p[1] + e.dz * u - e.dx);
        for (let f = 0; f < storeys; f++) { const y = fl + f * h / storeys + 0.95; if (gy > y - 0.1) continue; if (log) { pane(e, u - 0.75, u + 0.75, y - 0.1, y + 1.75, 0.05, [0.68, 0.56, 0.4]); continue; } pane(e, u - 0.7, u + 0.7, y, y + 1.35, 0.03, WHITE); pane(e, u - 0.6, u + 0.6, y + 0.1, y + 1.25, 0.05, DARK); win++; } }
    }
    if (n === 4) {   // (a gable: the ridge along the longer side, the eaves 0.45 m out, 0.3 m of snow on it)
      const s = S[0].L >= S[1].L ? 0 : 1, a = S[s], b = S[(s + 2) % 4], w = S[(s + 1) % 4].L, r = w * 0.36, o = 0.45, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m0 = mid(a.p, b.q), m1 = mid(a.q, b.p);
      for (const [e, m] of [[S[(s + 1) % 4], m1], [S[(s + 3) % 4], m0]]) face(e, v(e.p, y1), v(mid(e.p, e.q), y1), v(e.q, y1), v(m, y1 + r), col);
      for (const e of [a, b]) { const near = e === a ? [m0, m1] : [m1, m0], k = o * r / (w / 2), P = (p, sd, out, y) => [p[0] + e.dx * sd * o + (out ? e.dz * o : 0), y, p[1] + e.dz * sd * o - (out ? e.dx * o : 0)];
        const c0 = (t) => [P(e.p, -1, 1, y1 - k + t), P(e.q, 1, 1, y1 - k + t), P(near[1], 1, 0, y1 + r + t), P(near[0], -1, 0, y1 + r + t)], u = c0(0), t = c0(0.3), up = [(u[0][0] + u[2][0]) / 2, y1 + r + 9, (u[0][2] + u[2][2]) / 2];
        g.quadUp(...t, [SNOWC, SNOWC, SNOWC, SNOWC]); g.quadO(...u, STEEL2, up); face(e, u[0], u[1], t[1], t[0], SNOWC);
        const back = { dx: -e.dz, dz: e.dx }, fwd = { dx: e.dz, dz: -e.dx };   // (the snow's edge over the two gables; the outward side is (dz, -dx))
        face(back, u[0], u[3], t[3], t[0], SNOWC); face(fwd, u[1], u[2], t[2], t[1], SNOWC); }
    } else {
      const E = grow(0.3), yt = y1 + 0.55; band(E, y1, y1 + 0.2, STEEL2); band(E, y1 + 0.2, yt, SNOWC);
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(E.map(p => new THREE.Vector2(p[0], p[1])), [])) { const p = v(E[a], yt), q = v(E[b], yt), r = v(E[c], yt); g.quadUp(p, q, [(q[0] + r[0]) / 2, yt, (q[2] + r[2]) / 2], r, [ROOF, ROOF, ROOF, ROOF]); }
    }
    return win;
  }

  // the sixth round (26. 12. 2026): the houses the builder has room for but knows no height of (def.bld, kind 0). It gave them 2-4 storeys at random;
  // the only storeys the map has on the houses along the road are 1 (ways 628041076, 185010165, 185010013) and 2 (the hotel 185010010), so they get
  // one storey under a snowy gable (an estimate, as are the colours: the map has none). A house whose outline is no rectangle is drawn wing by wing
  // (WINGS, the corners from the map; 1555420306 without its 1.7 m link)
  const WINGS = {
    '254.4,1949.5': [[[248.6, 1949.3], [255.9, 1949.4], [255.8, 1958.4], [248.4, 1958.2]], [[252.9, 1940.7], [260.4, 1940.8], [260.2, 1950.4], [252.7, 1950.3]]],   // 253763486, the house at 2384 m
    '-60.7,1585.6': [[[-68.8, 1577.8], [-61.8, 1573.2], [-49.6, 1591.4], [-56.6, 1596]], [[-60.2, 1590.7], [-63.2, 1592.6], [-66.9, 1587.1], [-63.9, 1585.1]]],   // 185009481
    '-403.9,353.9': [[[-413.4, 351.3], [-402.9, 344.1], [-398.6, 350.4], [-409.1, 357.6]], [[-400.9, 352], [-396.7, 358.2], [-402.6, 362.2], [-406.8, 356]]],   // 185010011
    '-284.5,1022.6': [[[-284.6, 1017], [-279.7, 1016.4], [-279.3, 1020.3], [-284.1, 1020.8]], [[-290.2, 1021.8], [-284.6, 1021], [-283.6, 1028.1], [-289.2, 1028.9]]],   // 1555420306
    '-326,262.9': [[[-332, 263], [-326.1, 256.9], [-321.1, 261.7], [-327, 267.8]], [[-321.1, 261.7], [-319.9, 262.8], [-322.3, 265.3], [-323.5, 264.2]]],   // 628041077
  };
  const VASCOL = [RED, OCHRE, TIMBER, [0.66, 0.65, 0.61], RED, [0.42, 0.42, 0.41]], VAS = new Map();
  const ring = (p) => (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0 ? p.slice().reverse() : p);
  // (the builder asks this of each building that stands clear of the road and the side roads; the others are HOUSES or left out)
  function ownVas(x, z) {
    const A = World.api, k = A.T.def.bld.findIndex(b => b[0] === x && b[1] === z), [, , L, W, ang, , kind] = A.T.def.bld[k]; if (kind !== 0) return false;
    const c = Math.cos(ang), s = Math.sin(ang), q = [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]].map(([u, v]) => [x + c * u - s * v, z + s * u + c * v]), id = x + ',' + z;
    VAS.set(id, { x, z, col: VASCOL[k % VASCOL.length], q: (WINGS[id] || [q]).map(ring) }); return true;
  }
  function ruin(scen, A, q) {   // (walls 0.5-1.3 m high, broken off unevenly, and the snow between them)
    const n = q.length, g = scen.get(q[0][0], q[0][1]), gy = q.map(p => A.vrGround(p[0], p[1])), W = [0.4, 0.33, 0.27];
    q.forEach((a, k) => { const b = q[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(2, Math.round(L / 2.4)), h = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let j = 0; j < m; j++) { const t = (j + 0.5) / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, H = 0.5 + 0.8 * Math.abs(Math.sin(k * 2.3 + j * 1.7)); A.box(g, x, A.vrGround(x, z) - 0.3, z, L / m, H + 0.3, 0.3, h, W, SNOWC); } });
    const P = q.map((p, k) => [p[0], gy[k] + 0.35, p[1]]); g.quadUp(P[0], P[1], P[2], P[3], [SNOWC, SNOWC, SNOWC, SNOWC]); return q;
  }
  function vas(scen, A) { const L = [...VAS.values()]; VAS.clear(); for (const H of L) { for (const q of H.q) house(scen, A, { q, h: 3, col: H.col }); } return L; }

  // a spruce under tykky: a stack of white rime-snow blobs tapering up a leaning column, a narrow green core just showing between them, a white cap
  function tykky(g, x, y, z, h, R, A) {
    const la = R() * A.TAU, lean = R() * 0.05, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean;
    A.ico(g, x + lx * h * 0.3 + (R() - 0.5) * h * 0.03, y + h * 0.36, z + lz * h * 0.3 + (R() - 0.5) * h * 0.03, h * 0.07, 3.4, R() < 0.5 ? NEEDLE : NEEDLE2, R, 0.3);
    for (let k = 0; k < 4; k++) {
      const f = 0.18 + k * 0.2, r = h * (0.2 - k * 0.035), w = 0.95 + R() * 0.05, col = k === 1 && R() < 0.4 ? RIME : SNOWC;
      A.ico(g, x + lx * h * f, y + h * f, z + lz * h * f, r, 1.25, [col[0] * w, col[1] * w, col[2] * w], R, 0.35);
    }
    A.ico(g, x + lx * h * 0.92, y + h * 0.9, z + lz * h * 0.92, h * 0.06, 1.7, SNOWC, R, 0.25);
  }

  // a birch in winter: a white trunk (its foot black, two dark marks), a lean, thin dark twigs reaching up and out from its upper half
  function birch(g, x, y, z, h, R, A) {
    const la = R() * A.TAU, lean = R() * 0.07, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean, ouRod = A.ouRod;
    const at = (f) => [x + lx * h * f, y + h * f, z + lz * h * f], col = R() < 0.5 ? BIRCH : BIRCH2;
    ouRod(g, [x, y - 0.2, z], at(0.08), 0.17, FOOT, 5);
    ouRod(g, at(0.08), at(0.55), 0.14, col, 5); ouRod(g, at(0.55), at(1), 0.08, col, 5);
    for (let k = 0; k < 3; k++) { const f = 0.15 + R() * 0.5; ouRod(g, at(f), at(f + 0.03), f < 0.55 ? 0.15 : 0.09, MARK, 5); }
    for (let k = 0; k < 8; k++) {
      const f = 0.4 + k * 0.07 + R() * 0.05, a = R() * A.TAU, L = h * (0.22 + R() * 0.12), p = at(Math.min(0.95, f));
      ouRod(g, p, [p[0] + Math.cos(a) * L * 0.7, p[1] + L * 0.75, p[2] + Math.sin(a) * L * 0.7], 0.06, TWIG, 3);
    }
  }

  // a mire's stunted pine: a thin crooked trunk, two or three small loose tufts near its top, their upper side white (about 30 triangles)
  function bogPine(g, x, y, z, h, R, A) {
    const a = R() * A.TAU, k = h * 0.1 * R(), mx = x + Math.cos(a) * k, mz = z + Math.sin(a) * k, n = h > 2.4 ? 3 : 2;
    A.ouRod(g, [x, y - DEEP, z], [mx, y + h * 0.55, mz], 0.035 + h * 0.009, TRUNK, 3); A.ouRod(g, [mx, y + h * 0.55, mz], [x, y + h * 0.95, z], 0.03 + h * 0.004, TRUNK, 3);
    for (let i = 0; i < n; i++) {
      const f = 0.5 + 0.38 * i / (n - 1) + R() * 0.06, b = R() * A.TAU, d = h * (0.1 - 0.07 * i / (n - 1)), r = h * (0.17 - 0.05 * i / (n - 1)) * (0.8 + R() * 0.4), cx = x + Math.cos(b) * d, cz = z + Math.sin(b) * d, cy = y + h * f, S = 5;
      const dk = mix(NEEDLE, RIME, R() * 0.15), md = mix(NEEDLE2, RIME, 0.3 + R() * 0.4), top = [cx, cy + r * 0.62, cz], bot = [cx, cy - r * 0.4, cz], ri = [], c = [cx, cy, cz];
      for (let q = 0; q < S; q++) { const t = b + q / S * A.TAU, rr = r * (0.75 + R() * 0.45); ri.push([cx + Math.cos(t) * rr, cy + (R() - 0.5) * r * 0.3, cz + Math.sin(t) * rr]); }
      const nr = (p) => { const X = p[0] - cx, Y = (p[1] - cy) * 1.6 + r * 0.25, Z = p[2] - cz, l = Math.hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; };
      for (let q = 0; q < S; q++) { const p = ri[q], w = ri[(q + 1) % S]; g.triON(p, top, w, nr(p), [0, 1, 0], nr(w), c, md, SNOWC, md); g.triON(p, w, bot, nr(p), nr(w), [0, -1, 0], c, md, md, dk); }
    }
  }
  // the scrub: a young birch bush, five thin shoots from one foot, rime on their tips
  function bush(g, x, y, z, h, R, A) {
    const a = R() * A.TAU;
    for (let k = 0; k < 5; k++) {
      const b = a + k * 2.4 + R(), l = h * (0.7 + R() * 0.3), e = l * (0.12 + R() * 0.22), p = [x + Math.cos(b) * e * 0.35, y + l * 0.5, z + Math.sin(b) * e * 0.35];
      A.ouRod(g, [x, y - 0.3, z], p, 0.03, TWIG, 3); A.ouRod(g, p, [x + Math.cos(b) * e, y + l, z + Math.sin(b) * e], 0.022, RIME, 3);
    }
  }

  /* The road's surface: packed snow with the wheels' worn tracks, in the asphalt's own material (no geometry, no draw call; the shape, the width
     and the grip are as they were). In Finland a road of the lower winter classes is driven on a thin layer of packed snow (the road
     administration's guide to winter maintenance, 35/2023; docs/odlocitve.md: packed snow on the northern roads). The tracks' places and depth
     are an estimate: two a lane, 1.5 m apart, the asphalt showing through in patches; about the zebra crossings the road is scraped clean, so their stripes show. The road's uv: x (m from the left edge) / 8, y (m along) / 8. */
  const SNOW_ROAD = `
  { vec2 kP = vec2( vKoliUv.x * 8.0 - KOLI_HW, vKoliUv.y * 8.0 );
    float kN = koliN( kP * vec2( 1.1, 0.16 ) ), kF = koliN( kP * vec2( 5.0, 1.6 ) + 17.0 ), kL = koliN( kP * vec2( 0.35, 0.045 ) + 5.0 );
    float kO = abs( abs( kP.x + ( kL - 0.5 ) * 0.5 ) - 2.15 ), kT = 1.0 - smoothstep( 0.16, 0.52, abs( kO - 0.76 ) + ( kF - 0.5 ) * 0.16 );
    float kB = kT * smoothstep( 0.34, 0.74, kN * 0.72 + kL * 0.4 );
    vec3 kS = mix( vec3( 0.74, 0.77, 0.82 ), vec3( 0.86, 0.88, 0.92 ), clamp( kF * 0.5 + kN * 0.6, 0.0, 1.0 ) ) * ( 1.0 - 0.13 * kT );
    float kZ = 1e6; KOLI_ZEBRA
    kB = max( kB, 1.0 - smoothstep( 5.0, 7.5, sqrt( kZ ) + ( kN - 0.5 ) * 2.5 ) );
    diffuseColor.rgb = mix( kS * diffuse, diffuseColor.rgb * 1.1, kB * 0.72 ); }`.replace('KOLI_ZEBRA', [...OSM.zebra, ...OSM.zebraSide].map(p => `{ vec2 q = vKoliP - vec2( ${p[0].toFixed(1)}, ${p[1].toFixed(1)} ); kZ = min( kZ, dot( q, q ) ); }`).join(' '));
  function snowRoad(m) {
    if (!m || m.userData.koliSnow) return false;
    m.userData.koliSnow = true;
    const prev = m.onBeforeCompile, key = 'koliSneg|' + m.customProgramCacheKey(), hw = World.api.T.w;
    m.onBeforeCompile = function (sh, r) {
      prev.call(m, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKoliUv; varying vec2 vKoliP;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvKoliUv = uv; vKoliP = position.xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#define KOLI_HW ' + hw.toFixed(3) + `
varying vec2 vKoliUv; varying vec2 vKoliP;
float koliH( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float koliN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( koliH( i ), koliH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( koliH( i + vec2( 0.0, 1.0 ) ), koliH( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }`)
        .replace('#include <color_fragment>', '#include <color_fragment>' + SNOW_ROAD);
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
    return true;
  }

  // the plan, made in keepOut (before the trees): where each thing stands, kept free of the buildings, the lifts, the runs, the water and the road
  function plan(push) {
    const A = World.api, T = A.T, def = T.def, gH = A.vrGround, R = A.rng(17171), S0 = T.startS || 0;
    const blds = (def.bld || []).map(b => [b[0], b[1], Math.max(b[2], b[3]) / 2 + 4]);
    const lines = [];
    for (const L of def.lifts || []) { const p = L[2] || []; for (let k = 0; k + 5 < p.length; k += 3) lines.push([p[k], p[k + 1], p[k + 3], p[k + 4]]); }
    const roadOff = (x, z) => { const n = A.vrNear(x, z); return n.i < 0 ? 1e9 : n.dd; };
    const clear = (x, z, r) => {
      const lc = A.vrLC(x, z); if (lc === 5 || lc === 6 || lc === 3) return false;
      if (A.vrWater && A.vrWater(x, z).e > -3) return false;
      for (const b of blds) if (Math.hypot(x - b[0], z - b[1]) < b[2] + r) return false;
      for (const s of lines) if (segD(x, z, s) < 8 + r) return false;
      for (const p of def.pulls || []) if (Math.hypot(x - p[0], z - p[1]) < Math.max(p[2], p[3]) / 2 + 4 + r) return false;
      for (const pl of OSM.field) if (inPoly(x, z, pl)) return false;
      return true;
    };
    const free = (x, z, r) => roadOff(x, z) >= 4 + r && clear(x, z, r);
    // (the map's roads that meet this one, def.stranske: nothing of the belt or the strip within r of their lines)
    const offSide = (x, z, r) => { for (const s of def.stranske || []) { const p = s[6] || []; for (let k = 0; k + 3 < p.length; k += 2) if (segD(x, z, [p[k], p[k + 1], p[k + 2], p[k + 3]]) < r + (s[3] || 3.5) / 2) return false; } return true; };
    const P = { rock: [], tyk: [], bir: [] }, taken = [];
    const clash = (x, z, r) => taken.some(t => Math.hypot(x - t[0], z - t[1]) < t[2] + r);
    const take = (x, z, r, e) => { taken.push([x, z, r]); push(x, z, e); };
    const grid = (pl, st, fn) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pl) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let gx = x0; gx <= x1; gx += st) for (let gz = z0; gz <= z1; gz += st) fn(gx, gz); };
    // the summit's bare rock: no trees on its top
    push(SUMMIT[0], SUMMIT[1], 35);
    // the quartzite of the ridge: a jittered grid over the crest (high, or steep and high), within the terrain's reach of the road
    for (let gx = 1050; gx <= 1350; gx += 13) for (let gz = 2135; gz <= 2685; gz += 13) {
      const x = gx + (R() - 0.5) * 11, z = gz + (R() - 0.5) * 11, h = gH(x, z), sl = A.vrSlope(x, z);
      if (h < 178 || !(sl > 0.25 || h > 193) || A.vrDist(x, z) > 185 || R() > 0.55) continue;
      const size = 2.2 + R() * 3.2; if (!free(x, z, size) || clash(x, z, size)) continue;
      P.rock.push([x, z, size]); take(x, z, size, size * 0.8);
    }
    // the quartzite beside the upper road: where it is steep, high or rock (9-60 m out)
    const sEnd = S0 + T.len;
    for (let s = S0 + 3090; s < sEnd; s += 8) for (const sd of [-1, 1]) {
      if (R() > 0.5) continue;
      const i = T.idx(s), o = 9 + Math.pow(R(), 1.3) * 50, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o, h = gH(x, z);
      if (!(A.vrSlope(x, z) > 0.3 || h > 168 || A.vrLC(x, z) === 4)) continue;
      const size = 1.6 + R() * (o < 18 ? 1.4 : 2.6); if (!free(x, z, size) || clash(x, z, size)) continue;
      P.rock.push([x, z, size]); take(x, z, size, size * 0.8);
    }
    // the tykky spruces: above ~270 m (h 138 over the DEM's base), forest or open, off the runs, not too steep, 5-150 m from the road
    const cand = [];
    for (let gx = 680; gx <= 1360; gx += 8) for (let gz = 2065; gz <= 2695; gz += 8) {
      const x = gx + (R() - 0.5) * 7, z = gz + (R() - 0.5) * 7, h = gH(x, z), lc = A.vrLC(x, z), dr = A.vrDist(x, z);
      if (h < 138 || (lc !== 0 && lc !== 1) || dr > 150 || A.vrSlope(x, z) > 0.9 || Math.hypot(x - SUMMIT[0], z - SUMMIT[1]) < 30) continue;
      if (lc === 0 && R() < 0.6) continue;
      cand.push([x, z, roadOff(x, z)]);
    }
    for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)), t = cand[k]; cand[k] = cand[j]; cand[j] = t; }
    // (first those 7-45 m from the road, which the camera behind the car sees, then the rest out to the ridge)
    cand.sort((a, b) => (a[2] >= 7 && a[2] <= 45 ? 0 : 1) - (b[2] >= 7 && b[2] <= 45 ? 0 : 1));
    for (const [x, z] of cand) { if (P.tyk.length >= 110) break; if (!free(x, z, 1.5) || roadOff(x, z) < 5 || clash(x, z, 2)) continue; P.tyk.push([x, z, 7 + R() * 6]); take(x, z, 2, 2.5); }
    // the birches: in groups of 1-3 at the forest's edge beside the lower road up to ~3.1 km (6-40 m out)
    // (one in five places, so the 200 last to the 3.1 km: before 23. 12. 2026 they ran out at ~1.8 km)
    for (let s = S0; s < S0 + 3090 && P.bir.length < 200; s += 6) for (const sd of [-1, 1]) {
      if (R() > 0.2) continue;
      const i = T.idx(s), o = 6 + R() * 34, x0 = T.px[i] + T.nx[i] * sd * o, z0 = T.pz[i] + T.nz[i] * sd * o, lc = A.vrLC(x0, z0);
      if (lc > 2) continue;
      const n = 1 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) { const x = x0 + (R() - 0.5) * 5, z = z0 + (R() - 0.5) * 5; if (!free(x, z, 0.5) || roadOff(x, z) < 6 || clash(x, z, 0.8)) continue; P.bir.push([x, z, 8 + R() * 6]); take(x, z, 0.8, 1.6); }
    }
    // the OSM places: the trees kept off them
    const line = (pl, r) => { for (const p of along(pl, 3)) push(p[0], p[1], r); };
    push(OSM.mast[0], OSM.mast[1], 6); for (const b of OSM.board) push(b[0], b[1], 3); push(OSM.bikes[0], OSM.bikes[1], 6);
    // the poles of the overhead line: the forest's trees kept off them, by a keep-out that ends at the barrier (the snowy strip inside it is
    // drawn in one random sequence: a keep-out there would move its every shrub further on). No keep-out under the cable: it would move the
    // builder's undergrowth all along the road; the belt's spruces under the cable are marked in P.belt below (wireOff) and not drawn
    for (const q of OSM.poles) { const o = roadOff(q[0], q[1]); if (o > 0.3) push(q[0], q[1], Math.min(2, o)); }
    const cable = OSM.wires.map(([i, j]) => [OSM.poles[i][0], OSM.poles[i][1], OSM.poles[j][0], OSM.poles[j][1]]);
    midPoles().forEach((mid, k) => { const [i, j] = OSM.spans[k], P = [OSM.poles[i], ...mid, j === 'trafo' ? OSM.trafo : OSM.poles[j]]; for (let q = 0; q + 1 < P.length; q++) cable.push([P[q][0], P[q][1], P[q + 1][0], P[q + 1][1]]); });
    const wireOff = (x, z) => cable.some(c => segD(x, z, c) < 3) || Math.hypot(x - OSM.trafo[0], z - OSM.trafo[1]) < 13;   // (and a small clearing about the transformer, an estimate)
    // (the houses' own ground, circles over the outline: no person, vehicle, sign or tent of the race day in a house)
    for (const { q } of STAND) { const xs = q.map(p => p[0]), zs = q.map(p => p[1]); for (let x = Math.min(...xs); x <= Math.max(...xs); x += 2) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 2) if (inHouse(x, z, 0.8)) push(x, z, 2.4); }
    PULL = []; WALK = walkPlan(A);
    P.lamps = lampPlan(A, (x, z, sd) => A.vrNear(x, z).dd > 0.4 && clear(x, z, 0.5) && offSide(x, z, 1.5) && !inHouse(x, z, 1.5) && !cable.some(c => segD(x, z, c) < 1.2) && ![...OSM.stops, ...OSM.board, ...OSM.zebra, ...OSM.zebraSide, ...OSM.poles].some(q => Math.hypot(q[0] - x, q[1] - z) < 4));
    P.wireOff = (x, z) => wireOff(x, z) || inHouse(x, z, 2) || pathD(x, z) < 1.9 || walkD(x, z) < 0.9 || lineD(OSM.flights, x, z) < 1.5 || lineD(OSM.skiLit, x, z) < 3 || lineD([OSM.kolintie], x, z) < 4.6 || P.lamps.some(l => Math.hypot(l[0] - x, l[1] - z) < 1.6);   // (nor a tree in or against a house drawn from the map, on a foot way or against a lamp)
    { const orig = A.treeLod; A.treeLod = (root, out, mat, ...a) => { A.treeLod = orig; P.pines = pines(root, mat); if (orig) orig(root, out, mat, ...a); }; }   // (the builder calls it once, right after its trees are planted)
    line(OSM.funi, 3); line(OSM.wall, 2); for (const st of OSM.steps) line([st[0], st[1]], 2.5);
    for (const pl of OSM.ski) for (const p of along(pl, 4)) { const o = roadOff(p[0], p[1]); if (o > 3 && o < 70) push(p[0], p[1], 3.5); }
    // the bare quartzite the map has beside the upper road (natural=bare_rock): its outcrops on a jittered grid inside each polygon, 5-60 m out;
    // its cliffs (natural=cliff) a row of tall slabs along the line
    // (the seventh round: one unbroken wall along each cliff line, a station a metre, broken only by the road, a house, a foot way or the stairs: a rock or a tree of the
    // random planting on it is not drawn; the rocks and the old slabs'
    // places are drawn from the same random numbers as before, so all the other planting stays where it was)
    P.osmRock = 0; P.cliff = []; P.band = [];
    for (const cl of OSM.cliff) { let run = []; const end = () => { if (run.length > 6) P.band.push(run); run = []; };
      for (const p of along(cl, 1)) { const o = roadOff(p[0], p[1]); if (o < 3 || o > 70 || inHouse(p[0], p[1], 1.5) || pathD(p[0], p[1]) < 1.9 || walkD(p[0], p[1]) < 0.9 || lineD(OSM.flights, p[0], p[1]) < 1.8) end(); else if (!run.length || Math.hypot(p[0] - run[run.length - 1][0], p[1] - run[run.length - 1][1]) > 0.4) run.push([p[0], p[1]]); } end(); }
    for (const pl of OSM.rock) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pl) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let gx = x0; gx <= x1; gx += 6.5) for (let gz = z0; gz <= z1; gz += 6.5) {
        const x = gx + R() * 6, z = gz + R() * 6, o = roadOff(x, z);
        if (!inPoly(x, z, pl) || o > 60 || R() > 0.75) continue;
        const size = 1.4 + R() * (o < 20 ? 1.2 : 2.2); if (o < 2 + size || !clear(x, z, size) || clash(x, z, size)) continue;   // (from ~2 m behind the barrier: the map has the rock from ~5 m off the asphalt)
        P.rock.push([x, z, size]); take(x, z, size, size * 0.8); P.osmRock++;
      }
    }
    for (const cl of OSM.cliff) for (const p of along(cl, 4.2)) {
      const x = p[0] + (R() - 0.5), z = p[1] + (R() - 0.5), o = roadOff(x, z);
      if (o < 3 || o > 70 || clash(x, z, 1.2)) continue;   // (from 3 m behind the barrier: the map's cliff starts ~6 m off the asphalt)
      P.cliff.push([x, z, p[2], (o < 25 ? 1.3 : 2.2) + R() * 1.4]); take(x, z, 1.5, 3);
    }
    // the fields: kept clear of trees (a keep-out every 7 m inside each), an open white field beside the road
    for (const pl of OSM.field) grid(pl, 7, (x, z) => { if (inPoly(x, z, pl)) push(x, z, 6); });
    // gozd 2: the belt of spruces 1.4-11 m behind the barrier, per 200 m and side as many as the sources' crowns beside the road lack in the
    // game (SEC), as tall as the section's forest; off the buildings, the lifts, the runs, the fields, the side roads and the things above
    P.belt = []; P.offSide = offSide;
    // (no belt spruce on a car park: def.pulls has the centre and the radius of the circle of the map's area, amenity=parking; the canopy
    // height model has 0 m there. At 3602-3618 m four stood on the edge of the lower car park)
    const onPark = (x, z) => (def.pulls || []).some(p => Math.hypot(x - p[0], z - p[1]) < p[2] + 4);
    const RB = A.rng(23121);
    for (let m = 0; m < T.len; m += 2) for (const sd of [-1, 1]) {
      const e = secAt(m), lack = Math.max(0, sd < 0 ? e[2] - e[3] : e[4] - e[5]) / 100, hs = secH(m);
      const want = BELT * lack * 2 * 9.6 / (Math.PI * Math.pow(0.2 * hs, 2));
      for (let n = Math.floor(want) + (RB() < want % 1 ? 1 : 0); n > 0; n--) {
        const i = T.idx(S0 + m + RB() * 2), bar = sd > 0 ? T.br[i] : T.bl[i], d = 1.4 + Math.pow(RB(), 1.3) * 9.6, o = bar + d;
        const x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o, h = Math.max(4, hs * (0.62 + RB() * 0.6) * (d < 4 ? 0.8 : 1));
        if (roadOff(x, z) < 1.3 || A.vrLC(x, z) > 2 || A.vrSlope(x, z) > 1.2 || !clear(x, z, 1) || !offSide(x, z, 5) || clash(x, z, 1.1) || onPark(x, z)) continue;
        // (between the legs of the last hairpin the canopy height model has 7-12 m of trees and none taller: no 17 m spruce over the second leg)
        P.belt.push([x, z, x > 894 && x < 913 && z > 2166 && z < 2234 ? Math.min(h, 12) : h, P.wireOff(x, z)]); take(x, z, 1.1, Math.max(1.6, h * 0.14));
      }
    }
    // the mires' stunted pines and the scrub's young birches, up to 75 m behind the barrier; planned last, from their own seed and with no keep-out,
    // so every tree the builder plants stays where it was. In clumps (a coarse noise), as thin as a mire's: an estimate, the map has only the outlines
    P.bog = []; P.scrub = [];
    const RM = A.rng(26121), clump = (x, z) => Math.sin(x * 0.071 + 1.3) * Math.sin(z * 0.063 + 0.4) + Math.sin(x * 0.031 - z * 0.043);
    const low = (pls, st, p0, list, h0, h1) => { for (const pl of pls) grid(pl, st, (gx, gz) => {
      const x = gx + (RM() - 0.5) * st, z = gz + (RM() - 0.5) * st, u = RM(), v = RM(); if (!inPoly(x, z, pl) || u > p0 + clump(x, z) * 0.3) return;
      const o = roadOff(x, z); if (o < 3 || o > 75 || !free(x, z, 0.5) || !offSide(x, z, 2.5) || clash(x, z, 0.8) || onPark(x, z) || P.wireOff(x, z) || A.vrSlope(x, z) > 0.7) return;
      list.push([x, z, h0 + v * v * (h1 - h0)]); taken.push([x, z, 0.8]); }); };
    low(OSM.bog, 5.2, 0.5, P.bog, 1.3, 5.2); low(OSM.scrub, 3.2, 0.55, P.scrub, 1.2, 3.4);
    return P;
  }

  /* The hairpin's bank between its two legs (the upper one at 3696-3800 m, the wall up to 9 m high; the user's answer of 24. 12. 2026): the upper road's ploughed snow used
     to fall from its crest straight to the ground, a ribbed grey wall. Over it a smooth snow face, drawn only: from the crest, rounded, down to
     the ground or to the lower road's bank, its foot running out. The ground, the road, the barrier's line and the cars know nothing of it. */
  function snowFace(ctx, A) {
    const T = A.T || World.api.T, gH = A.vrGround, side = 1, EDGE = [0, 0.8, 1.85, 2.3], M = 10, off = (R, m) => m < 4 ? EDGE[m] : EDGE[3] + (R - EDGE[3]) * (m - 3) / (M - 4);
    const a = T.idx(T.startS + 3696), b = T.idx(T.startS + 3800), n = b - a + 1, clampV = (v, p, q) => Math.max(p, Math.min(q, v));
    const at = (i, o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o], bar = (i) => T.br[i];
    // (the lower leg's own frame: its bank is ground for the face; the foot stops on that bank's crest, 1.4 m behind its barrier)
    const l0 = T.idx(T.startS + 3540), l1 = T.idx(T.startS + 3684);
    const low = (x, z) => { let bi = l0, bd = 1e9; for (let i = l0; i <= l1; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } return [bi, (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi]]; };
    const under = (x, z) => { const [i, o] = low(x, z), g = gH(x, z); return o > 0 && o < T.br[i] + 3.6 ? Math.max(g, ctx.vergeY(i, 1, o)) : g; };
    const O0 = 0.8, yC = [], drop = [], lim = [], run = [];
    for (let k = 0; k < n; k++) { const i = a + k, o0 = bar(i) + O0; yC[k] = ctx.vergeY(i, side, o0) + 0.05;
      const p = at(i, bar(i) + 3.7); drop[k] = yC[k] - under(p[0], p[1]);
      let f = 3, L = 11; for (let q = 1.2; q <= 11; q += 0.2) { const [x, z] = at(i, o0 + q), [j, o] = low(x, z); if (o < T.br[j] + 1.5) { L = q - 0.2; break; } }
      for (; f < L; f += 0.2) { const [x, z] = at(i, o0 + f); if (under(x, z) >= yC[k] - 1.05 * f) break; }
      lim[k] = L; run[k] = Math.min(f, L); }
    const soft = (v, r) => v.map((_, k) => { let s = 0, w = 0; for (let q = -r; q <= r; q++) { const j = clampV(k + q, 0, n - 1), c = r + 1 - Math.abs(q); s += v[j] * c; w += c; } return s / w; });
    const R1 = soft(run, 4).map((v, k) => Math.max(2.9, Math.min(v, lim[k]))), W = soft(drop.map(d => clampV((d - 0.5) / 0.7, 0, 1)), 3).map((v, k) => Math.min(v, k / 6, (n - 1 - k) / 6));   // (its two ends sink into the ground)
    const V = [], y1 = [];
    for (let k = 0; k < n; k++) { const i = a + k, o0 = bar(i) + O0, foot = at(i, o0 + R1[k]); y1[k] = under(foot[0], foot[1]); }
    for (let k = 0; k < n; k++) { const i = a + k, o0 = bar(i) + O0; V.push(Array.from({ length: M }, (_, m) => { const d = off(R1[k], m), u = d / R1[k], o = o0 + d, [x, z] = at(i, o), s = 0.35 * u + 0.65 * u * u * (3 - 2 * u), g = under(x, z);
      let y = yC[k] + (y1[k] - yC[k]) * s; if (m === M - 1) y = g - 0.12;
      else { const own = o < bar(i) + 3.6 ? ctx.vergeY(i, side, o) : -1e9; y = Math.max(y, own + 0.1, g + 0.05); y = m ? Math.max(g - 0.15 + (y - g + 0.15) * W[k], own + 0.1) : y; }
      return [x, y, z]; })); }
    // (rows at the old bank's own breaks, EDGE, so its edge does not show through) smooth normals over the whole face, up and out
    const nr = V.map((r, k) => r.map((p, m) => { const A0 = V[Math.max(0, k - 1)][m], A1 = V[Math.min(n - 1, k + 1)][m], B0 = r[Math.max(0, m - 1)], B1 = r[Math.min(M - 1, m + 1)];
      const e = [A1[0] - A0[0], A1[1] - A0[1], A1[2] - A0[2]], f = [B1[0] - B0[0], B1[1] - B0[1], B1[2] - B0[2]]; let q = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = (Math.hypot(...q) || 1) * (q[1] < 0 ? -1 : 1); return q.map(v => v / l); }));
    const nq = nr.map((r, k) => r.map((_, m) => { const s = [0, 0, 0]; for (let q = -2; q <= 2; q++) { const v = nr[clampV(k + q, 0, n - 1)][m]; for (let c = 0; c < 3; c++) s[c] += v[c]; } s[1] += 0.9; const l = Math.hypot(...s); return s.map(v => v / l); }));
    const col = (k, m) => { const t = 0.965 + 0.035 * nq[k][m][1] + 0.012 * Math.sin(k * 0.7 + m * 1.9); return SNOWC.map(v => v * t); };
    let faces = 0;
    for (let k = 0; k < n - 1; k++) { if (W[k] <= 0 && W[k + 1] <= 0) continue;
      for (let m = 0; m < M - 1; m++) { const p = V[k][m], q = V[k + 1][m], r = V[k + 1][m + 1], s = V[k][m + 1], g = ctx.scen.get(p[0], p[2]), inn = [(p[0] + r[0]) / 2 - nq[k][m][0] * 5, (p[1] + r[1]) / 2 - nq[k][m][1] * 5, (p[2] + r[2]) / 2 - nq[k][m][2] * 5];
        g.triON(p, q, r, nq[k][m], nq[k + 1][m], nq[k + 1][m + 1], inn, col(k, m), col(k + 1, m), col(k + 1, m + 1));
        g.triON(p, r, s, nq[k][m], nq[k + 1][m + 1], nq[k][m + 1], inn, col(k, m), col(k + 1, m + 1), col(k, m + 1)); faces += 2; } }
    // the face's height at (x, z), for what stands on it (NaN off it)
    const tri = (p, q, r, x, z) => { const d = (q[2] - r[2]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[2] - r[2]); if (Math.abs(d) < 1e-9) return NaN; const u = ((q[2] - r[2]) * (x - r[0]) + (r[0] - q[0]) * (z - r[2])) / d, v = ((r[2] - p[2]) * (x - r[0]) + (p[0] - r[0]) * (z - r[2])) / d, w = 1 - u - v; return u < 0 || v < 0 || w < 0 ? NaN : u * p[1] + v * q[1] + w * r[1]; };
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const r of V) for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); }
    const yAt = (x, z) => { if (x < x0 || x > x1 || z < z0 || z > z1) return NaN; let y = NaN;
      for (let k = 0; k < n - 1; k++) { if (W[k] <= 0 && W[k + 1] <= 0) continue; for (let m = 0; m < M - 1; m++) for (const v of [tri(V[k][m], V[k + 1][m], V[k + 1][m + 1], x, z), tri(V[k][m], V[k + 1][m + 1], V[k][m + 1], x, z)]) if (v === v && !(y >= v)) y = v; } return y; };
    return { faces, yAt, info: V.map((r, k) => [((a + k) * T.ds - T.startS).toFixed(0), W[k].toFixed(2), drop[k].toFixed(1), lim[k].toFixed(1), R1[k].toFixed(1), (yC[k] - y1[k]).toFixed(1)].join(' ')) };
  }

  // the lower leg's bank where the hillside rises through its back (3578-3608 m, right): without this the bank's back shows out of the slope in
  // separate teeth; a thin smooth sheet of snow from the bank's crest to the slope, sinking into the ground at its ends and its far edge
  function snowSheet(ctx, A) {
    const T = A.T || World.api.T, a = T.idx(T.startS + 3578), b = T.idx(T.startS + 3608), O = [1.2, 1.9, 2.6, 3.3, 4, 4.8], V = [];
    for (let i = a; i <= b; i++) { const w = Math.min(1, (i - a) / 3, (b - i) / 3);
      V.push(O.map((d, m) => { const o = T.br[i] + d, x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, g = A.vrGround(x, z), y = d < 3.3 ? Math.max(g, ctx.vergeY(i, 1, o)) : g;
        return [x, y + (m === O.length - 1 ? -0.15 : 0.16 * w - 0.06 * (1 - w)), z]; })); }
    const N = V.map((r, k) => r.map((_, m) => { const p = V[Math.max(0, k - 1)][m], q = V[Math.min(V.length - 1, k + 1)][m], u = r[Math.max(0, m - 1)], v = r[Math.min(O.length - 1, m + 1)];
      const e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], f = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = (Math.hypot(...c) || 1) * (c[1] < 0 ? -1 : 1);
      return c.map(t => t / l); }));
    for (let k = 0; k < V.length - 1; k++) for (let m = 0; m < O.length - 1; m++) {
      const p = V[k][m], q = V[k + 1][m], r = V[k + 1][m + 1], s = V[k][m + 1], inn = [(p[0] + r[0]) / 2, Math.min(p[1], r[1]) - 9, (p[2] + r[2]) / 2], g = ctx.scen.get(p[0], p[2]);
      g.triON(p, q, r, N[k][m], N[k + 1][m], N[k + 1][m + 1], inn, SNOWC, SNOWC, SNOWC); g.triON(p, r, s, N[k][m], N[k + 1][m + 1], N[k][m + 1], inn, SNOWC, SNOWC, SNOWC); }
    return (V.length - 1) * (O.length - 1) * 2;
  }

  function extra(ctx) {
    const { scen, out } = ctx, A = World.api, face = snowFace(ctx, A), R = A.rng(27172), RK = A.rng(25122);
    const gH = (x, z) => { const y = face.yAt(x, z), g = A.vrGround(x, z); return y > g ? y : g; };   // (the trees on the snow face stand on its snow, the rocks stay in the ground under it)
    const P = PLAN || { rock: [], tyk: [], bir: [], cliff: [] };
    let slabs = 0;
    const onBand = (x, z, r) => (P.band || []).some(b => b.some(p => Math.hypot(p[0] - x, p[1] - z) < r));   // (no rock through the wall)
    for (const [x, z, size] of P.rock) if (!onBand(x, z, size * 0.8 + 1)) slabs += outcrop(scen.get(x, z), x, z, size, RK, A);
    const rs = A.ROCK_SMOOTH; A.ROCK_SMOOTH = true;   // (the snow round and soft)
    for (const [x, z, h] of P.tyk) tykky(onBand(x, z, 2.6) ? NONE : scen.get(x, z), x, gH(x, z) - 0.3, z, h, R, A);
    A.ROCK_SMOOTH = rs;
    // (what stands under the line's cable goes into no geometry, but takes its random numbers: the others keep their shapes)
    const under = P.wireOff || (() => false); let cut = 0;
    for (const [x, z, h] of P.bir) { const o = under(x, z) || onBand(x, z, 2); birch(o ? NONE : scen.get(x, z), x, gH(x, z), z, h, R, A); if (o) cut++; }
    // (the cliff lines: one wall of rock each, its face down the slope)
    let zid = 0; P.zid = (P.band || []).map(b => wallLine(A, b, 1, 1.4, 2.6, 5)); for (const st of P.zid) zid += wallMesh(scen, A, st, CLIFFC, [0, 0.3, 0.52, 0.8, 1], 0.06);
    const roadOff = (x, z) => { const n = A.vrNear(x, z); return n.i < 0 ? 1e9 : n.dd; };
    const osm = { mast: mast(scen.get(OSM.mast[0], OSM.mast[1]), OSM.mast[0], OSM.mast[1], OSM.mast[2], A), funicular: funicular(scen, A, roadOff), hut: hut(scen, A), okna: HOUSES.reduce((a, H) => a + house(scen, A, H), 0), hise: HOUSES.length,
      steps: OSM.steps.reduce((a, st) => a + stairs(scen, A, st, roadOff), 0),
      stopnice: OSM.flights.reduce((a, pl) => a + pl.slice(1).reduce((b, p, k) => b + stairs(scen, A, [pl[k], p, 999, 1], roadOff), 0), 0), hoja: walks(scen, A, ctx.vergeY), kolintie: kolintie(scen, A), smucine: skiTracks(scen, A, roadOff, OSM.skiLit, 4), zebra: zebra(scen, A), bikes: bikes(scen, A), wall: wall(scen, A), board: boards(scen, A), stops: stops(scen, A), tap: tap(scen, A), poles: poles(scen, A),
      ski: skiTracks(scen, A, roadOff, OSM.ski, 4) + skiTracks(scen, A, roadOff, OSM.nordic, 2.5), rock: P.osmRock || 0, cliff: (P.band || []).length, cliffFaces: zid,
      pot: footpaths(scen, A, ctx.vergeY), luci: lamps(ctx, A, P.lamps || []), cerkev: CHURCH.reduce((a, H) => a + house(scen, A, H), 0), vas: vas(scen, A), rusevina: ruin(scen, A, RUIN.q), drobno: small(scen, A), bori: P.pines || 0 };
    out.koli = { outcrops: P.rock.length, slabs, tykky: P.tyk.length, birches: P.bir.length, osm, brezina: face.faces, sneznaPlast: snowSheet(ctx, A) };
    // the answers of 23. 12. 2026: the belt of spruces behind the barrier (gozd 2), the snowy strip's young spruces, bushes and stones (pas 2)
    const RT = A.rng(23122); A.ROCK_SMOOTH = true;
    let cutB = 0;
    for (const [x, z, h, off] of P.belt || []) { beltSpruce(off ? NONE : scen.get(x, z), x, gH(x, z), z, h, RT, A); if (off) cutB++; }
    out.koli.pasDreves = (P.belt || []).length - cutB; out.koli.podVodom = cut + cutB; out.koli.pas = strip(ctx, A, P.offSide || (() => true));
    const RM = A.rng(26122);
    for (const [x, z, h] of P.bog || []) bogPine(scen.get(x, z), x, gH(x, z), z, h, RM, A);
    for (const [x, z, h] of P.scrub || []) bush(scen.get(x, z), x, gH(x, z), z, h, RM, A);
    out.koli.barje = (P.bog || []).length; out.koli.grmovje = (P.scrub || []).length; out.koli.sneznaCesta = snowRoad(out.asphaltMat);
    A.ROCK_SMOOTH = rs;
    World.ext.koli.face = face; World.ext.koli.plan = P; World.ext.koli.hoja = WALK; World.ext.koli.osm = osm; World.ext.koli.houses = HOUSES.map(H => H.q); World.ext.koli.vas = osm.vas; World.ext.koli.cars = PULL.map(p => [p[0], p[1], inHouse(p[0], p[1], 2.5)]);   // (for the checks: tests/browser)
    if (World.ext.koliDan) World.ext.koliDan.build(ctx);   // (the race day: js/world-koli-dan.js)
    // (the roadside ground from the chase camera, js/world-chase-bt*.js: Koli's look under an id of its own, so the grey and blue patches on the
    // ploughed bank and the far band of js/world-chase-bt52.js, which draws them for the id 'koli' only, stay away: krpe 3, a clean white edge)
    const rob = World.ext.goreRob, LK = rob && rob.LOOK;
    if (LK && LK.koli && !LK.koliCist) LK.koliCist = cleanLook(LK.koli, A);
    if (rob) rob(ctx, LK && LK.koliCist ? 'koliCist' : 'koli');
    out.koli.merged = mergeSparse(scen, 4000); out.koli.split = splitDense(scen, 15000);
  }

  // the scenery's sparse 130 m chunks (a few slabs or a tykky on their own, under 4000 vertices) put into their fullest neighbour: the same
  // things, two draw calls fewer each (the chunk and its shadow); the phone budget's 300 at the busiest place (#1683)
  function mergeSparse(ch, lim) {
    let n = 0;
    for (const [k, g] of ch.map) {
      if (g.empty || g.P.length / 3 >= lim) continue;
      const [cx, cz] = k.split(',').map(Number); let best = null;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const o = (dx || dz) && ch.map.get((cx + dx) + ',' + (cz + dz));
        if (o && o !== g && o.P.length / 3 >= lim && (!best || o.P.length > best.P.length)) best = o;
      }
      if (!best) continue;
      for (const f of ['P', 'N', 'C', 'U']) if (g[f]) { const d = best[f]; for (let i = 0; i < g[f].length; i++) d.push(g[f][i]); g[f] = []; }
      n++;
    }
    return n;
  }

  // the fullest chunks (over lim vertices: the fell's top with its tykky and quartzite) cut into their four 65 m quarters, so what lies outside the
  // view or the shadow's box is left out quarter by quarter; the same triangles, up to six draw calls more for each
  function splitDense(ch, lim) {
    let n = 0;
    for (const [k, g] of [...ch.map]) {
      if (g.P.length / 3 <= lim) continue;
      const [cx, cz] = k.split(',').map(Number), mx = (cx + 0.5) * ch.size, mz = (cz + 0.5) * ch.size, P = g.P, F = [['P', 9], ['N', 9], ['C', 9], ['U', 6]].filter(([f]) => g[f]), Q = [0, 1, 2, 3].map(() => ({ P: [], N: [], C: [], U: [] }));
      for (let t = 0; t < P.length / 9; t++) {
        const q = Q[(P[t * 9] + P[t * 9 + 3] + P[t * 9 + 6] > 3 * mx ? 1 : 0) + (P[t * 9 + 2] + P[t * 9 + 5] + P[t * 9 + 8] > 3 * mz ? 2 : 0)];
        for (const [f, w] of F) for (let i = 0; i < w; i++) q[f].push(g[f][t * w + i]);
      }
      Q.forEach((q, i) => { let o = g; if (i) ch.map.set(k + '/' + i, o = Object.assign(Object.create(Object.getPrototypeOf(g)), g)); for (const [f] of F) o[f] = q[f]; });
      n++;
    }
    return n;
  }

  World.ext.koliOsm = true;   // (this file draws the places by the road from OSM itself, in the lengthened track's frame: js/world-realizem15-koli.js, made for the 2 km road's frame, stands down)
  World.ext.koli = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 1717, snow: 'all',
    road: { line: 'none' },
    trees: { kinds: ['fir', 'pine'], forest: 0.4, h: [9, 19], omit: (x, z) => { const o = !!(PLAN && PLAN.wireOff(x, z)); if (o) PLAN.omitted = (PLAN.omitted || 0) + 1; return o; } },
    bld: { walls: [[0.55, 0.16, 0.12], [0.8, 0.62, 0.3], [0.88, 0.87, 0.83], [0.5, 0.42, 0.34], [0.7, 0.7, 0.68], [0.6, 0.2, 0.15]],
      roofs: [[0.28, 0.29, 0.31], [0.4, 0.18, 0.14], [0.5, 0.52, 0.54]] },
    skiers: 50, nets: false, snowbanks: true, bankRound: 9,
    animals: [],
    ownHouse: (x, z) => isChurch(x, z) || ownVas(x, z),   // (the church and the plain houses keep their collision blocks; drawn in extra)
    pullCar,
    keepOut: (push) => { PLAN = plan(push); },
    extra,
  });
})();
