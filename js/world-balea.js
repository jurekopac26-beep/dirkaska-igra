/* =========================================================================
   WORLD — Bâlea, Romania (docs/proge/balea.md, docs/proge/balea-raziskava.md): the top of the Transfăgărășan from the hairpins of the Bâlea
   valley up the cirque to Bâlea Lake, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its
   own (PL_LOOK.balea) and its own roadside: the last stunted spruces low in the valley and above them the dwarf pine's mats, the juniper and
   the alpine rose on the pasture; the buildings at the lake (OpenStreetMap's footprints, their parts, kind and levels) each as what it is:
   the cable car's top station (the hall on its schist storey, the concrete upper storey with the glass band to the lake, the rope bay's
   tower with the cable's mouth and a cabin waiting in it; the shared builder's plain station box left out), the three chalets by the lake
   (the motel of the 1970s, the hut on the peninsula, the house on the north shore: a schist ground storey, white plaster over it, timber
   balconies to the lake, steep tin roofs, each of its footprint's parts on its own), the ice hotel's ground left bare (it stands in winter
   only), the round kiosk at the viewpoint over the hairpins with its schist parapet, the mountain rescue's house, the weather station (WMO
   15279, 2070 m: its hut, the fenced instrument plot with the louvred screen, the mast and the rain gauge), the huts (a schist ground floor,
   timber over it, steep tin roofs), the stalls (timber frames under tarps), the concrete canopy over the tunnel's mouth at the pass; the
   footbridge over the lake's outflow, the schist boulders along the lake's shore; the snow fences on the slope over the valley
   (OpenStreetMap's barrier=fence, fence_type=snow), the two masts above the lake, the metal cross by the lake, the barrier of the side road,
   the picnic tables. Positions from OpenStreetMap (ODbL, 5. 12. 2026); the styles general knowledge of the place (the assumptions:
   docs/proge/balea-raziskava.md); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { box, gable, cyl, rock, caGround, rng, vary, vrDist, vrNear } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ---- the look (as it was in js/world-prelaz.js's PL_LOOK until this file) ---- */
  // Bâlea (the Făgăraș Mountains, Romania): the glacial valley of the Bâlea under the cirque, green alpine pasture on the slopes with mats of
  // dwarf pine and juniper, grey-brown crystalline schist in crags, slabs and scree under the walls, snow lying on into the summer in the shady
  // gullies high up; the lake in the cirque with the huts and the stalls by it, the cable car up the valley, the tunnel's portal at the end
  const LOOK = API.PL_LOOK.balea = {
    seed: 4100, board: 'LACUL BÂLEA', sub: 'FĂGĂRAȘ', banner: ['TRANSFĂGĂRĂȘAN', '6 SERPENTINE · LACUL BÂLEA'],
    grass: [0.4, 0.5, 0.24], grassDry: [0.55, 0.55, 0.32], grassLush: [0.33, 0.48, 0.2], shrub: [0.17, 0.27, 0.14],
    rock: [0.5, 0.48, 0.45], rockWarm: [0.56, 0.5, 0.44], lichen: [0.34, 0.34, 0.3], scree: [0.62, 0.6, 0.56],
    sat: 0.5, satV: 1.35, snowLine: 2120, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.47, 0.47, 0.46], [0.53, 0.52, 0.5], [0.41, 0.41, 0.41], [0.57, 0.56, 0.54], [0.46, 0.44, 0.42], [0.44, 0.45, 0.42]],   // (the schist: grey, a little brown, lichened)
    centre: [0.95, 0.95, 0.92], dash: [3, 6], solidNear: 70,   // (white centre line: dashed 3 m / 6 m, solid through the hairpins)
    // edgeL: the left edge line's colour when it is not white (a divided road's median edge: yellow in the Emirates; Jebel Hafeet)
    chev: ['#d8261c', '#ffffff'], warn: 'tri', rail: 'steel', shoulder: [0.5, 0.51, 0.49],
    fans: [[0.84, 0.14, 0.14], [0.95, 0.95, 0.95], [0.12, 0.24, 0.62], [0.98, 0.82, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
    cars: [[0.85, 0.85, 0.83], [0.62, 0.12, 0.1], [0.14, 0.26, 0.5], [0.16, 0.16, 0.18], [0.5, 0.52, 0.55], [0.72, 0.7, 0.66]],
    roofs: [[0.32, 0.18, 0.12], [0.26, 0.27, 0.28], [0.44, 0.2, 0.14], [0.2, 0.24, 0.22]],
    sheep: 1, portal: 1, far: { lo: [0.36, 0.44, 0.26], hi: [0.5, 0.49, 0.45], dw: [0.18, 0.26, 0.16], snow: 2250 },
  };

  /* ---- the roadside from OpenStreetMap (game metres: x east, z south from the start line) ---- */
  // the origin: the old start line. If the track's origin moves (a longer road), O is its shift in metres and every position below moves with it
  const O = [0, 0];
  // the buildings that are something of their own (their footprint's centre; the rest huts, stalls and the annexes by kind)
  const SPEC = [[153.7, 656.1, 'station'], [15.1, 791.8, 'chalet'], [281.2, 642.0, 'chalet'], [300.5, 737.7, 'chalet'], [220.5, 617.5, 'ice'],
    [-37.8, 664.0, 'rescue'], [2.1, 748.0, 'meteo'], [-27.5, 937.9, 'shelter'], [196.4, 601.4, 'kiosk']];
  // the chalets' footprints in parts (OpenStreetMap's outlines in rectangles): the frame's centre and angle, then [u, v, length, width, upper storeys]
  const CHALETS = {
    '15.1,791.8': { c: [16.3, 788.6], ang: -1.278, up: 2, parts: [[-11.55, 2.9, 18.7, 18.0], [4.65, 1.3, 13.7, 14.8], [5.8, -9.8, 15.6, 7.4, 1]] },   // (the motel of 1972)
    '300.5,737.7': { c: [300.7, 738.9], ang: 0.303, up: 1, parts: [[-7.3, -3.55, 16.6, 17.9], [10.2, -1.7, 18.4, 11.85], [-2.4, 7.95, 15.8, 5.1, 0]] },   // (the hut on the peninsula)
    '281.2,642': { up: 2 },   // (the house on the north shore: its own rectangle)
  };
  // the top station: its frame, the hall and the rope bay ([u, v, length, width]), the cable's end on the bay's north wall
  const STN = { c: [151.7, 650.9], ang: -0.193, hall: [1.4, 6.65, 34, 17.3], bay: [-0.95, -4.7, 12.1, 5.4], end: [148.3, 644.1] };
  const KIOSK = [196.9, 601.3], BRIDGE = [[294.1, 660.3], [306.4, 663.1]];
  // the snow fences on the slope over the valley (barrier=fence, fence_type=snow)
  const SNOW = [[[-616.2, 181.2], [-617.1, 194.0]], [[-595.1, 180.0], [-597.6, 196.2]], [[-575.8, 178.5], [-578.2, 199.6]], [[-549.3, 231.9], [-536.5, 245.0], [-527.5, 270.7]],
    [[-562.7, 179.6], [-558.9, 203.3]], [[-543.6, 178.1], [-539.9, 188.7], [-542.4, 205.2], [-538.0, 221.3], [-528.8, 231.9], [-520.8, 246.1]],
    [[-527.7, 158.9], [-523.1, 209.2], [-510.6, 231.5]], [[-495.3, 229.8], [-498.6, 215.2], [-513.3, 181.7], [-515.4, 159.7]], [[-375.2, 117.2], [-353.0, 158.5]],
    [[-386.6, 119.5], [-368.1, 160.0]], [[-405.1, 115.7], [-404.7, 131.2], [-397.0, 161.2], [-382.3, 187.1]], [[-388.0, 217.3], [-400.1, 207.9], [-425.2, 156.0], [-427.7, 136.2], [-425.0, 115.1]],
    [[-436.3, 169.5], [-428.8, 207.5], [-421.9, 219.8], [-405.3, 228.8]], [[-437.3, 124.5], [-440.9, 138.9], [-438.6, 153.3]], [[-453.2, 205.8], [-462.9, 179.6], [-470.4, 148.1]],
    [[-439.2, 248.4], [-449.3, 236.5], [-453.5, 222.5]], [[-454.5, 256.5], [-467.5, 241.5], [-489.0, 190.2], [-493.8, 155.2]]];
  const METEO = [3.7, 707.6], MASTS = [[77.6, 713.2], [87.9, 712.8]], CROSS = [-64.2, 723.2], GATE = [-38.3, 827.9], TABLES = [[372.5, 679.6], [-126.6, 906.3], [-152.3, 919.3]];
  if (O[0] || O[1]) {   // (all the positions with the origin)
    const sh = (p) => { p[0] += O[0]; p[1] += O[1]; };
    for (const q of SPEC) sh(q); for (const w of SNOW) w.forEach(sh); [METEO, CROSS, GATE, KIOSK, STN.c, STN.end, ...MASTS, ...TABLES, ...BRIDGE].forEach(sh);
    for (const k of Object.keys(CHALETS)) if (CHALETS[k].c) sh(CHALETS[k].c);
  }
  const chaletOf = (q) => CHALETS[[q[0] - O[0], q[1] - O[1]].map(v => +v.toFixed(1)).join(',')];

  let PP = null, st = null, own = [];

  /* ---- before the terrain: out of the shared builder's buildings the ones drawn here (all of them); the room of the small things ---- */
  LOOK.pre = ({ P, exclPush, blds }) => {
    PP = P; own = blds.splice(0, blds.length);
    exclPush(METEO[0], METEO[1], 7); exclPush(CROSS[0], CROSS[1], 2); exclPush(GATE[0], GATE[1], 3);
    for (const [x, z] of MASTS) exclPush(x, z, 4);
    for (const [x, z] of TABLES) exclPush(x, z, 3);
    exclPush(KIOSK[0], KIOSK[1], 11); exclPush((BRIDGE[0][0] + BRIDGE[1][0]) / 2, (BRIDGE[0][1] + BRIDGE[1][1]) / 2, 8);
    st = { spruce: 0, mugo: 0, juniper: 0, rose: 0, huts: 0, stalls: 0, big: 0, station: 0, chalets: 0, balconies: 0, kiosk: 0, parapet: 0, bridge: 0, boulders: 0,
      meteo: 0, fencePosts: 0, masts: 0, tables: 0, brook: 0, cascade: 0 };
  };
  // the cable's top station is drawn here: the shared builder leaves out its plain box there (js/world-prelaz.js, the cable car's ends)
  LOOK.ownSt = (x, z) => Math.hypot(x - STN.end[0], z - STN.end[1]) < 15;

  /* ---- the trees: the shared kinds only (no draw calls of their own). Low in the valley, below ~1780-1820 m, the last spruces, stunted
     (the forest's edge is below the track's start); above them the dwarf pine (Pinus mugo) in wide low mats; the shrubs juniper and, a
     few, the alpine rose (Rhododendron myrtifolium) in a redder green. No random draws of its own: the shared draws (r2-r4) ---- */
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4) => {
    const alt = caGround(x, z) + PP.D.base;
    if (sp === 0) {
      if (alt < 1780 + 40 * r2) { st.spruce++; const k = 0.5 + r4 * 0.25; return [0, hgt * k, wid * k, col]; }
      st.mugo++; return [1, 1.1 + r4 * 1.3, 3.4 + r2 * 3.6, [0.84 + r3 * 0.12, 0.92 + r4 * 0.1, 0.82 + r2 * 0.08]];
    }
    if (sp === 1) { st.mugo++; return [1, hgt * (alt > 2000 ? 0.7 : 1), wid * 1.15, col]; }
    if (sp === 2) {
      if (r4 < 0.18) { st.rose++; return [2, hgt * 0.8, wid, [1.04, 0.88 + r2 * 0.06, 0.86]]; }
      st.juniper++; return [2, hgt, wid, [0.86 + r3 * 0.1, 0.94, 0.9 + r2 * 0.1]];
    }
    return [sp, hgt, wid, col];
  };

  /* ---- the buildings' materials: schist, plaster, timber, galvanised and painted tin; no very dark colours ---- */
  const SCHIST = [0.52, 0.5, 0.47], CONC = [0.66, 0.65, 0.62], GLASS = [0.3, 0.37, 0.44], FRAME = [0.6, 0.62, 0.64], WIN = [0.28, 0.33, 0.38];
  const PLASTER = [[0.9, 0.87, 0.8], [0.86, 0.84, 0.78], [0.92, 0.9, 0.86], [0.84, 0.8, 0.7]];
  const TIMBER = [[0.5, 0.36, 0.24], [0.56, 0.42, 0.28], [0.44, 0.33, 0.24], [0.6, 0.5, 0.38]];
  const TIN = [[0.6, 0.62, 0.64], [0.55, 0.25, 0.17], [0.32, 0.45, 0.34], [0.48, 0.49, 0.5], [0.5, 0.3, 0.22]];
  const TARP = [[0.8, 0.2, 0.16], [0.2, 0.4, 0.7], [0.9, 0.9, 0.88], [0.26, 0.52, 0.34], [0.92, 0.7, 0.2]];
  const WOODG = [0.58, 0.54, 0.48];   // (weathered timber: the snow fences, the tables)

  // a row of windows along a wall (u from -L/2 to L/2 at v, the face out at side sd), at y
  function windows(g, at, ang, L, v, y, h, w, step, col) {
    const n = Math.max(1, Math.floor(L / step));
    for (let k = 0; k < n; k++) { const [x, z] = at((k + 0.5) / n * L - L / 2, v); box(g, x, y, z, w, h, 0.08, ang, col, null, true); }
  }

  const lakeOf = () => { let best = null; for (const l of T.def.lakes || []) if (!best || l[0] > best[0]) best = l; return best; };

  // a chalet by the lake: each part of its footprint a plinth of schist down to its own lowest corner, the schist ground storey, white plaster
  // over it, the timber eaves, a steep tin roof (the ridge along the part's longer side, timber in the gables), windows on every face, and on
  // the eave side to the lake a timber balcony on each upper storey. One floor level for all the parts (the highest corner's)
  function chalet(g, cx, cz, ang, parts, up, RL, det, lake) {
    const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [cx + c * u - s * v, cz + s * u + c * v];
    let top = -1e9;
    const P = parts.map(([u, v, L, W, n]) => { let lo = 1e9;
      for (const [du, dv] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) { const [x, z] = at(u + du, v + dv), y = caGround(x, z); lo = Math.min(lo, y); top = Math.max(top, y); }
      return { u, v, L, W, n: n == null ? up : n, lo }; });
    const y0 = top + 0.2, wall = vary(PLASTER[2], RL, 0.02), tim = vary(TIMBER[0], RL, 0.04), tin = vary(TIN[[1, 4, 0][Math.floor(RL() * 3)]], RL, 0.04), stone = vary(SCHIST, RL, 0.04);
    const dx = lake[0] - cx, dz = lake[1] - cz, lu = c * dx + s * dz, lv = -s * dx + c * dz;   // (the lake's side, in the frame)
    for (const p of P) {
      const [x, z] = at(p.u, p.v), H = 3.0 + p.n * 2.8, along = p.L >= p.W;
      box(g, x, p.lo - 0.5, z, p.L, y0 - p.lo + 3.5, p.W, ang, stone, null, true);
      if (p.n) box(g, x, y0 + 3.0, z, p.L, p.n * 2.8, p.W, ang, wall, null, true);
      box(g, x, y0 + H - 0.3, z, p.L + 0.12, 0.3, p.W + 0.12, ang, tim, null, true);
      const rl = along ? p.L : p.W, rw = along ? p.W : p.L;
      gable(g, x, y0 + H, z, rl + 1.2, rw + 1.6, Math.min(6, 0.42 * rw), along ? ang : ang + Math.PI / 2, tin, tim);
      if (!det) continue;
      const atU = (a, b) => at(p.u + a, p.v + b), atV = (a, b) => at(p.u + b, p.v + a);
      for (let k = 0; k <= p.n; k++) { const yy = y0 + (k ? 3.0 + (k - 1) * 2.8 + 0.8 : 1.0), wh = k ? 1.3 : 1.0;
        for (const sd of [-1, 1]) { windows(g, atU, ang, p.L - 1.5, sd * (p.W / 2 + 0.04), yy, wh, 1.1, 2.6, WIN); windows(g, atV, ang + Math.PI / 2, p.W - 1.5, sd * (p.L / 2 + 0.04), yy, wh, 1.1, 2.6, WIN); } }
      if (!p.n || rl < 8) continue;
      const sd = along ? Math.sign(lv - p.v) || 1 : Math.sign(lu - p.u) || 1;   // (the balconies: on the eave side to the lake)
      for (let k = 1; k <= p.n; k++) { const yf = y0 + 3.0 + (k - 1) * 2.8;
        if (along) { const [bx, bz] = atU(0, sd * (p.W / 2 + 0.6)), [rx, rz] = atU(0, sd * (p.W / 2 + 1.17));
          box(g, bx, yf, bz, p.L - 1, 0.16, 1.2, ang, tim); box(g, rx, yf + 0.16, rz, p.L - 1, 0.95, 0.06, ang, tim, null, true); }
        else { const [bx, bz] = atU(sd * (p.L / 2 + 0.6), 0), [rx, rz] = atU(sd * (p.L / 2 + 1.17), 0);
          box(g, bx, yf, bz, 1.2, 0.16, p.W - 1, ang, tim); box(g, rx, yf + 0.16, rz, 0.06, 0.95, p.W - 1, ang, tim, null, true); }
        st.balconies++; }
    }
    st.chalets++;
  }

  // the cable car's top station: the hall (a plinth of concrete, the lower storey of schist, the concrete upper storey with the glass band to the
  // lake on the south and windows on the north, a low tin roof) and on its north side the rope bay, a concrete tower whose north wall has the
  // cable's mouth at the ropes' height (9 m over the ground: the shared builder's) with a red cabin waiting half out of it
  function station(g, RL, det) {
    const ang = STN.ang, c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [STN.c[0] + c * u - s * v, STN.c[1] + s * u + c * v];
    const lowOf = ([u, v, L, W]) => { let lo = 1e9, hi = -1e9; for (const [du, dv] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) { const [x, z] = at(u + du, v + dv), y = caGround(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
    const [hu, hv, hL, hW] = STN.hall, [bu, bv, bL, bW] = STN.bay, [hlo, hhi] = lowOf(STN.hall), [blo, bhi] = lowOf(STN.bay), y0 = Math.max(hhi, bhi) + 0.2;
    const [x, z] = at(hu, hv), stone = vary(SCHIST, RL, 0.03), tin = vary(TIN[3], RL, 0.03);
    box(g, x, hlo - 0.5, z, hL, y0 - hlo + 0.5, hW, ang, CONC, null, true);
    box(g, x, y0, z, hL, 3.4, hW, ang, stone, null, true);
    box(g, x, y0 + 3.4, z, hL, 4.2, hW, ang, CONC, null, true);
    box(g, x, y0 + 7.6, z, hL + 0.8, 0.35, hW + 0.8, ang, FRAME, null, true);
    gable(g, x, y0 + 7.95, z, hL + 0.8, hW + 0.8, hW * 0.12, ang, tin, CONC);
    { const [gx, gz] = at(hu, hv + hW / 2 + 0.05); box(g, gx, y0 + 4.0, gz, hL - 3, 2.8, 0.1, ang, GLASS, null, true); }   // (the glass band to the lake)
    if (det) { const atU = (a, b) => at(hu + a, hv + b), n = Math.round((hL - 3) / 3);
      for (let q = 0; q <= n; q++) { const [fx, fz] = atU(-(hL - 3) / 2 + q * (hL - 3) / n, hW / 2 + 0.1); box(g, fx, y0 + 4.0, fz, 0.16, 2.8, 0.08, ang, FRAME, null, true); }
      windows(g, atU, ang, hL - 2, -(hW / 2 + 0.04), y0 + 4.6, 1.4, 1.6, 3.4, WIN);
      for (const sd of [-1, 1]) windows(g, atU, ang, hL - 2, sd * (hW / 2 + 0.04), y0 + 1.0, 1.0, 1.0, 4.2, WIN); }
    // the rope bay: the cable's end on its north wall, the ropes 9 m over the ground there
    const yR = caGround(STN.end[0], STN.end[1]) + 9, yT = Math.max(yR + 2.6, y0 + 9), [qx, qz] = at(bu, bv), eu = (STN.end[0] - STN.c[0]) * c + (STN.end[1] - STN.c[1]) * s;
    box(g, qx, blo - 0.5, qz, bL, yT - blo + 0.5, bW, ang, CONC, [0.56, 0.56, 0.55], true);
    { const [mx, mz] = at(eu, bv - bW / 2 - 0.05); box(g, mx, yR - 4.6, mz, 8, 5.4, 0.1, ang, [0.24, 0.26, 0.29], null, true); }   // (the mouth: the bay's dark inside)
    { const [kx, kz] = at(eu, bv - bW / 2 - 1.0), RED = [0.8, 0.14, 0.12];   // (the cabin waiting: red, its window band, the hanger and the carriage on the ropes)
      box(g, kx, yR - 4.0, kz, 2.2, 2.5, 3.2, ang, RED, [0.86, 0.86, 0.86]); box(g, kx, yR - 2.9, kz, 2.26, 0.9, 3.26, ang, GLASS, null, true);
      box(g, kx, yR - 1.5, kz, 0.16, 1.4, 0.16, ang, FRAME, null, true); box(g, kx, yR - 0.35, kz, 0.6, 0.4, 1.6, ang, FRAME); }
    st.station++;
  }

  LOOK.extra = ({ scen, root, out }) => {
    const RL = rng(LOOK.seed + 71), G = (x, z) => caGround(x, z), lake = lakeOf();
    let lc = [STN.c[0], STN.c[1] + 150];   // (the lake's middle: the balconies' side)
    if (lake) { let sx = 0, sz = 0, n = 0; for (let k = 1; k + 1 < lake.length; k += 2) { sx += lake[k]; sz += lake[k + 1]; n++; } lc = [sx / n, sz / n]; }
    for (const b of own) {
      const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v];
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const [x, z] = at(u, v), y = G(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const det = vrDist(b.x, b.z) < 260, sp = SPEC.find(q => Math.hypot(q[0] - b.x, q[1] - b.z) < 6), what = sp ? sp[2] : b.kind === 1 ? 'stall' : b.kind === 2 && b.L * b.W > 120 ? 'annex' : 'hut';
      const y0 = hi + 0.2, tin = vary(TIN[Math.floor(RL() * TIN.length)], RL, 0.05), L = b.L, W = b.W, wl = Math.min(L, W);
      if (what === 'ice') continue;   // (the ice hotel: built of the lake's ice each winter and gone by the summer; its ground left bare)
      if (what === 'station') { station(g, RL, det); continue; }
      if (what === 'chalet') { const ch = chaletOf(sp);
        if (ch && ch.parts) chalet(g, ch.c[0], ch.c[1], ch.ang, ch.parts, ch.up, RL, det, lc);
        else chalet(g, b.x, b.z, b.ang, [[0, 0, L, W]], ch ? ch.up : 2, RL, det, lc);
        continue; }
      if (what === 'kiosk') {   // the viewpoint's round kiosk: a schist base, white plaster, the glass band, a conical tin roof
        const [kx, kz] = KIOSK, yk = G(kx, kz) + 0.15, R = 4.0;
        cyl(g, kx, lo - 0.4, kz, R + 0.15, yk - lo + 0.9, 10, vary(SCHIST, RL, 0.03));
        cyl(g, kx, yk + 0.5, kz, R, 2.9, 10, PLASTER[2]); cyl(g, kx, yk + 1.4, kz, R + 0.04, 1.3, 10, GLASS);
        cyl(g, kx, yk + 3.4, kz, R + 0.8, 1.9, 10, tin, tin, 0.3);
        st.kiosk++; continue; }
      if (what === 'stall') {   // a stall: four timber posts, the counter, a tarp over a ridge pole (open at the front)
        const tim = vary(TIMBER[Math.floor(RL() * TIMBER.length)], RL, 0.05), tarp = vary(TARP[Math.floor(RL() * TARP.length)], RL, 0.05), H = 2.2;
        for (const u of [-L / 2 + 0.1, L / 2 - 0.1]) for (const v of [-W / 2 + 0.1, W / 2 - 0.1]) { const [x, z] = at(u, v), yg = G(x, z); box(g, x, yg - 0.2, z, 0.12, y0 + H - yg + 0.2, 0.12, b.ang, tim, null, true); }
        box(g, b.x, lo - 0.2, b.z, L, y0 - lo + 1.0, W, b.ang, tim, [0.66, 0.56, 0.42], true);   // (the counter and the goods' table)
        gable(g, b.x, y0 + H, b.z, L + 0.4, W + 0.6, Math.max(0.6, W * 0.3), b.ang, tarp, tarp);
        st.stalls++; continue;
      }
      if (what === 'shelter') {   // the concrete canopy over the tunnel's mouth at the pass: square pillars, the slab with its edge beams
        const n = Math.max(2, Math.round(L / 5) + 1), yS = y0 + 4.6;
        for (let k = 0; k < n; k++) for (const v of [-W / 2 + 0.35, W / 2 - 0.35]) { const [x, z] = at(-L / 2 + 0.35 + k * (L - 0.7) / (n - 1), v), yg = G(x, z); box(g, x, yg - 0.3, z, 0.6, yS - yg + 0.3, 0.6, b.ang, CONC, null, true); }
        box(g, b.x, yS, b.z, L + 0.4, 0.55, W + 0.6, b.ang, CONC, [0.6, 0.6, 0.58]);
        for (const v of [-W / 2 - 0.1, W / 2 + 0.1]) { const [x, z] = at(0, v); box(g, x, yS - 0.5, z, L + 0.4, 0.5, 0.3, b.ang, [0.62, 0.61, 0.58], null, true); }
        st.huts++; continue;
      }
      // the plinth: schist, down to the lowest corner
      box(g, b.x, lo - 0.5, b.z, L, y0 - lo + 1.1, W, b.ang, SCHIST, null, true);
      const yT = y0 + 0.6;
      if (what === 'annex' || what === 'rescue') {   // two storeys of plaster, window bands, a low tin roof
        const nS = 2, H = 2.9 * nS, wall = vary(PLASTER[Math.floor(RL() * PLASTER.length)], RL, 0.03);
        box(g, b.x, yT, b.z, L, H, W, b.ang, wall, null, true);
        if (det) for (let k = 0; k < nS; k++) { const yy = yT + 0.9 + k * 2.9;
          for (const v of [-W / 2 - 0.04, W / 2 + 0.04]) windows(g, at, b.ang, L - 1, v, yy, 1.3, 1.2, 2.6, WIN);
          if (what === 'rescue' && k === 0) { const [x, z] = at(0, W / 2 + 0.05); box(g, x, yT, z, 3.0, 2.8, 0.1, b.ang, [0.62, 0.6, 0.58], null, true); } }   // (the rescue's garage door)
        box(g, b.x, yT + H - 0.35, b.z, L + 0.1, 0.35, W + 0.1, b.ang, vary(TIMBER[0], RL, 0.04), null, true);   // (the eaves' timber band)
        gable(g, b.x, yT + H, b.z, L + 1.0, W + 1.2, Math.min(wl, 14) * 0.22, b.ang, tin, wall);
        st.big++; continue;
      }
      if (what === 'meteo') {   // the weather station's house: white, one storey, a flat roof
        box(g, b.x, yT, b.z, L, 2.8, W, b.ang, [0.92, 0.92, 0.9], [0.62, 0.62, 0.62], true);
        if (det) for (const v of [-W / 2 - 0.04, W / 2 + 0.04]) windows(g, at, b.ang, L - 1, v, yT + 0.9, 1.2, 1.1, 2.6, WIN);
        st.meteo++; continue;
      }
      // a hut: a schist ground floor, timber over it, a steep tin roof (the snow), windows on the long sides
      const tim = vary(TIMBER[Math.floor(RL() * TIMBER.length)], RL, 0.05), two = wl > 6 && RL() < 0.6;
      if (two) { box(g, b.x, yT, b.z, L, 2.5, W, b.ang, vary(SCHIST, RL, 0.04), null, true); }
      const yU = yT + (two ? 2.5 : 0); box(g, b.x, yU, b.z, L, 2.5, W, b.ang, tim, null, true);
      if (det) for (const v of [-W / 2 - 0.04, W / 2 + 0.04]) windows(g, at, b.ang, L - 0.6, v, yU + 0.8, 1.0, 0.9, 2.8, WIN);
      gable(g, b.x, yU + 2.5, b.z, L + 0.8, W + 0.9, Math.min(wl, 10) * 0.45, b.ang, tin, tim);
      st.huts++;
    }

    // the weather station's instrument plot (WMO 15279): a low fence round a square, the louvred screen on its legs, the rain gauge, the mast
    { const [mx, mz] = METEO, g = scen.get(mx, mz), y = G(mx, mz), a = 0.6, ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [mx + ca * u - sa * v, mz + sa * u + ca * v], R = 5, WH = [0.94, 0.94, 0.92];
      for (let k = 0; k < 4; k++) { const u0 = [-R, R, R, -R][k], v0 = [-R, -R, R, R][k], u1 = [R, R, -R, -R][k], v1 = [-R, R, R, -R][k];
        for (let q = 0; q < 4; q++) { const [x, z] = at(u0 + (u1 - u0) * q / 4, v0 + (v1 - v0) * q / 4); box(g, x, G(x, z) - 0.1, z, 0.1, 1.4, 0.1, a, WH, null, true); }
        const [x, z] = at((u0 + u1) / 2, (v0 + v1) / 2); box(g, x, y + 1.1, z, k % 2 ? 0.05 : 2 * R, 0.08, k % 2 ? 2 * R : 0.05, a, WH, null, true); }
      { const [x, z] = at(-1.5, 0); for (const [du, dv] of [[-0.4, -0.3], [0.4, -0.3], [0.4, 0.3], [-0.4, 0.3]]) { const [px, pz] = at(-1.5 + du, dv); box(g, px, y, pz, 0.08, 1.2, 0.08, a, WH, null, true); }
        box(g, x, y + 1.2, z, 1.0, 0.8, 0.8, a, WH); gable(g, x, y + 2.0, z, 1.2, 1.0, 0.2, a, WH, WH); }
      { const [x, z] = at(2, -2); cyl(g, x, y, z, 0.12, 1.1, 6, [0.7, 0.72, 0.74], [0.4, 0.42, 0.44]); }
      { const [x, z] = at(2, 2.5); cyl(g, x, y, z, 0.07, 10, 5, [0.74, 0.74, 0.72]); box(g, x, y + 9.6, z, 1.4, 0.06, 0.06, a, [0.74, 0.74, 0.72]); cyl(g, x, y + 9.7, z, 0.1, 0.25, 6, [0.8, 0.8, 0.8]); }
      st.meteo++; }

    // the two masts above the lake: steel lattice (in the far view a tapered three-sided shaft), a platform, two dishes (their height ~18 m: an assumption)
    for (const [x, z] of MASTS) { const g = scen.get(x, z), y = G(x, z), ST = [0.72, 0.72, 0.7];
      cyl(g, x, y - 0.3, z, 0.9, 18.3, 3, ST, ST, 0.25); box(g, x, y + 14, z, 1.6, 0.12, 1.6, 0, ST);
      for (const [dx, dz, r] of [[0.5, 0, 0], [0, 0.5, 1.6]]) { const yy = y + 15.2; box(g, x + dx, yy, z + dz, 0.12, 0.9, 0.9, r, [0.88, 0.88, 0.86]); }
      st.masts++; }

    // the metal cross by the lake (generic; no name), the side road's barrier (red and white), the picnic tables (benches on both sides)
    { const [x, z] = CROSS, g = scen.get(x, z), y = G(x, z), M = [0.62, 0.62, 0.64]; box(g, x, y - 0.2, z, 0.14, 3.2, 0.14, 0.3, M); box(g, x, y + 2.2, z, 1.4, 0.14, 0.14, 0.3, M); }
    { const [x, z] = GATE, g = scen.get(x, z), y = G(x, z), n = vrNear(x, z), ang = n.i >= 0 ? T.hd[n.i] : 0, c = Math.cos(ang), s = Math.sin(ang);
      box(g, x, y - 0.1, z, 0.25, 1.2, 0.25, ang, [0.66, 0.66, 0.66]);
      for (let k = 0; k < 6; k++) { const u = 0.4 + k * 0.6; box(g, x + c * u, y + 0.95, z + s * u, 0.6, 0.12, 0.12, ang, k % 2 ? [0.95, 0.95, 0.93] : [0.82, 0.16, 0.14], null, true); } }
    for (const [x, z] of TABLES) { const g = scen.get(x, z), y = G(x, z), a = (x * 0.13 + z * 0.07) % 3;
      box(g, x, y + 0.72, z, 1.8, 0.06, 0.8, a, WOODG); box(g, x, y - 0.1, z, 0.12, 0.82, 0.6, a, [0.5, 0.46, 0.4], null, true);
      for (const v of [-0.7, 0.7]) box(g, x - Math.sin(a) * v, y + 0.42, z + Math.cos(a) * v, 1.8, 0.05, 0.28, a, WOODG);
      st.tables++; }

    // the snow fences: timber posts every ~2.5 m, three boards between them (both faces), on the ground; far off (beyond ~650 m) left out
    for (const way of SNOW) {
      if (Math.min(...way.map(([x, z]) => vrDist(x, z))) > 650) continue;
      for (let k = 0; k + 1 < way.length; k++) { const [ax, az] = way[k], [bx, bz] = way[k + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.5)), ang = Math.atan2(bz - az, bx - ax);
        const nx = -Math.sin(ang) * 0.6, nz = Math.cos(ang) * 0.6;
        for (let q = 0; q <= n; q++) { const t = q / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = G(x, z), g = scen.get(x, z);
          if (q < n || k + 2 === way.length) { box(g, x, y - 0.3, z, 0.14, 2.6, 0.14, ang, [0.5, 0.46, 0.4], null, true); st.fencePosts++; }
          if (q === n) continue;
          const x1 = ax + (bx - ax) * (q + 1) / n, z1 = az + (bz - az) * (q + 1) / n, y1 = G(x1, z1);
          for (const h of [0.7, 1.3, 1.9]) { const A = [x, y + h, z], B = [x1, y1 + h, z1], C = [x1, y1 + h + 0.32, z1], D = [x, y + h + 0.32, z];
            const m = [(x + x1) / 2, (y + y1) / 2 + h, (z + z1) / 2]; g.quadO(A, B, C, D, WOODG, [m[0] + nx, m[1], m[2] + nz]); g.quadO(A, B, C, D, [0.52, 0.48, 0.43], [m[0] - nx, m[1], m[2] - nz]); } } } }
    // the viewpoint's parapet: a low schist wall in an arc on the kiosk's north side, over the valley and its hairpins (left open where the road is)
    { const [kx, kz] = KIOSK, R = 9, n = 11, PAR = vary(SCHIST, RL, 0.03);
      for (let k = 0; k < n; k++) { const a = -Math.PI * (0.1 + 0.8 * (k + 0.5) / n), x = kx + Math.cos(a) * R, z = kz + Math.sin(a) * R;
        if (vrDist(x, z) < 5) continue;
        box(scen.get(x, z), x, G(x, z) - 0.3, z, Math.PI * 0.8 * R / n + 0.1, 1.2, 0.45, a + Math.PI / 2, PAR, [0.6, 0.58, 0.55], true); st.parapet++; } }

    // the footbridge over the lake's outflow (a service road, 3 m): the deck from bank to bank, its edge beams, steel railings on posts
    { const [[ax, az], [bx, bz]] = BRIDGE, ang = Math.atan2(bz - az, bx - ax), len = Math.hypot(bx - ax, bz - az), nx = -Math.sin(ang), nz = Math.cos(ang), g = scen.get(ax, az);
      const ya = G(ax, az) + 0.45, yb = G(bx, bz) + 0.45, D = [0.56, 0.55, 0.53], RAIL = FRAME;
      const Pt = (t, o, h) => [ax + (bx - ax) * t + nx * o, (ya + (yb - ya) * t) + h, az + (bz - az) * t + nz * o];
      g.quadO(Pt(0, -1.5, 0), Pt(1, -1.5, 0), Pt(1, 1.5, 0), Pt(0, 1.5, 0), D, Pt(0.5, 0, -2));
      for (const o of [-1.5, 1.5]) { g.quadO(Pt(0, o, 0), Pt(1, o, 0), Pt(1, o, -0.6), Pt(0, o, -0.6), [0.6, 0.6, 0.58], Pt(0.5, -o, -0.3));
        const n = Math.max(2, Math.round(len / 2));
        for (let q = 0; q <= n; q++) { const [x, y, z] = Pt(q / n, o * 0.95, 0); box(g, x, y, z, 0.07, 1.05, 0.07, ang, RAIL, null, true); }
        g.quadO(Pt(0, o * 0.95, 1.0), Pt(1, o * 0.95, 1.0), Pt(1, o * 0.95, 1.08), Pt(0, o * 0.95, 1.08), RAIL, Pt(0.5, o * 0.95 - Math.sign(o), 1.04));
        g.quadO(Pt(0, o * 0.95, 1.0), Pt(1, o * 0.95, 1.0), Pt(1, o * 0.95, 1.08), Pt(0, o * 0.95, 1.08), RAIL, Pt(0.5, o * 0.95 + Math.sign(o), 1.04)); }
      for (const t of [0, 1]) { const [x, , z] = Pt(t, 0, 0); box(g, x, G(x, z) - 0.6, z, 1.0, (t ? yb : ya) - G(x, z) + 0.6, 3.4, ang, CONC, null, true); }   // (the abutments)
      st.bridge++; }

    // the lake's shore: the schist boulders the glacier left and the ice of the winters pushed up, about one each 11 m along the water's edge,
    // half in the water (not where the road, the buildings or the footbridge are)
    if (lake) { const RB = rng(LOOK.seed + 83), pts = []; for (let k = 1; k + 1 < lake.length; k += 2) pts.push([lake[k], lake[k + 1]]);
      const near = (x, z) => own.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.L, b.W) / 2 + 5) || Math.hypot(x - (BRIDGE[0][0] + BRIDGE[1][0]) / 2, z - (BRIDGE[0][1] + BRIDGE[1][1]) / 2) < 12;
      let carry = 0;
      for (let k = 0; k < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[(k + 1) % pts.length], len = Math.hypot(bx - ax, bz - az);
        for (let t = carry; t < len; t += 11) { const f = t / len, sx = ax + (bx - ax) * f, sz = az + (bz - az) * f, ox = sx - lc[0], oz = sz - lc[1], ol = Math.hypot(ox, oz) || 1;
          const j = (RB() - 0.3) * 1.6, x = sx + ox / ol * j, z = sz + oz / ol * j, rx = 0.7 + RB() * 1.0, ry = 0.5 + RB() * 0.6, rz = rx * (0.7 + RB() * 0.4), rot = RB() * 6.28, col = LOOK.rockCols[Math.floor(RB() * LOOK.rockCols.length)];
          if (vrDist(x, z) < 9 || near(x, z)) continue;
          rock(scen.get(x, z), x, G(x, z) + ry * 0.15, z, rx, ry, rz, rot, vary(col, RB, 0.04), RB, 0.25); st.boulders++; }
        carry = (carry - len) % 11; if (carry < 0) carry += 11; } }
    brook(root, out);
    out.balea = st;   // (what was planted and built: the tests)
  };

  /* ---- the brook: the Pârâul Bâlea out of the lake down the valley and the rills into it (OpenStreetMap's waterway=stream, def.streams):
     a ribbon of water ~2.2 m wide on the ground (a stream in OpenStreetMap is one a man can jump over: its width an assumption within that),
     each edge on its own ground, in the water's texture; one mesh named 'brook': the sounds by the road hear a brook all along it
     (js/sfx-okolje.js), whatever its tilt across a slope (the line crosses the elevation model's slopes, its gully finer than the grid:
     its shape alone would tell a waterfall there; OpenStreetMap maps no waterfall by the road). Not on the road (its culverts), not in the
     lake, only within 600 m of the road (the near terrain); clear grey-green over the schist, whiter where it falls steeply ---- */
  function brook(root, out) {
    if (!TEX || !TEX.water || !(T.def.streams || []).length) return;
    const lakes = (T.def.lakes || []).map(l => { const p = []; for (let k = 1; k + 1 < l.length; k += 2) p.push([l[k], l[k + 1]]); return p; });
    const inLake = (x, z) => lakes.some(p => { let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
      return c; });
    const HW = 1.1, STEP = 3, CLEAR = [0.3, 0.42, 0.42], FOAM = [0.6, 0.68, 0.7];
    const pos = [], col = [], uv = [], idx = [];
    for (const s of T.def.streams) {
      const q = s.p, pts = [];
      for (let k = 0; k + 3 < q.length; k += 2) { const ax = q[k], az = q[k + 1], bx = q[k + 2], bz = q[k + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / STEP));
        for (let i = k ? 1 : 0; i <= n; i++) pts.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n]); }
      const y = pts.map(([x, z]) => caGround(x, z));
      let prev = -1;
      for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i], d = vrDist(x, z);
        if (d < 7 || d > 600 || inLake(x, z)) { prev = -1; continue; }
        const a = Math.max(0, i - 3), b = Math.min(pts.length - 1, i + 3), dl = Math.hypot(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]) || 1;   // (the fall over ~18 m)
        const e = pts[Math.min(pts.length - 1, i + 1)], w = pts[Math.max(0, i - 1)], el = Math.hypot(e[0] - w[0], e[1] - w[1]) || 1, nx = -(e[1] - w[1]) / el, nz = (e[0] - w[0]) / el;
        const f = Math.min(1, Math.max(0, (Math.abs(y[b] - y[a]) / dl - 0.25) / 0.3)), c = [0, 1, 2].map(k => CLEAR[k] + (FOAM[k] - CLEAR[k]) * f);
        const v0 = pos.length / 3;
        for (const sd of [1, -1]) { const ex = x + nx * HW * sd, ez = z + nz * HW * sd; pos.push(ex, caGround(ex, ez) + 0.1, ez); col.push(...c); uv.push(ex / 14, -ez / 14); }
        if (prev >= 0) { idx.push(prev, prev + 1, v0 + 1, prev, v0 + 1, v0); st.brook += STEP; if (f > 0.5) st.cascade += STEP; }
        prev = v0;
      }
    }
    if (!idx.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const mat = new THREE.MeshPhongMaterial({ map: TEX.water, vertexColors: true, shininess: 70, specular: 0x2a3a44, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
    const m = new THREE.Mesh(geo, mat); m.name = 'brook'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m);
    out.dyn.water = TEX.water;
  }

  let TEX = null;   // (the build's textures: the brook's water)
  World.ext.balea = (scene, tex, opts) => { TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();

/* Bâlea, Romania: the race day beside the closed road (docs/proge/balea-dan-dirke.md). Its own builder (in this file, which the page already
   loads), wrapped round the pass's own landmarks (PL_LOOK.balea.extra, above), called by the shared world of the passes (js/world-prelaz.js) before its crowd is finished.
   As a closure of the Transfăgărășan is done there: the road shut below the start by a patrol car, red-and-white plastic barriers and cones;
   marshals in hi-vis at the hairpins, the start and the finish, each post with its extinguisher; the mountain rescue's 4x4 and an ambulance;
   red-and-white tape along the verges where people stand; straw bales on the outside of the hairpins; a few one-colour canopies and portable
   toilets on the car park at the lake. Three sizes (docs/vprasanja.md, card dd-balea): A modest, B medium (recommended), C full. No lettering, no
   emblems, no names; no more spectators than the pass's own. Everything is static scenery in the builder's chunks (no new material) and stands at
   or beyond the barrier line: nothing here collides, the driving is unchanged. The people go into the builder's instanced crowd as staff.
   On after »ok« (ON below), size C; ?dd=A, ?dd=B, ?dd=C or ?dd=0 (none) in the address still choose. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.balea) return;
  const API = World.api, { TAU, box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const ON = true;           // »ok« on the card dd-balea (9. 12.): on, the chosen size shows without the address (?dd=0: none)
  const RECOMMENDED = 'C';   // the chosen size (decision 9. 12.: C)
  const size = () => {
    let q = null; try { const m = /[?&]dd=([^&#]*)/.exec(location.search || ''); if (m) q = decodeURIComponent(m[1]).toUpperCase(); } catch (e) { q = null; }
    if (q === 'A' || q === 'B' || q === 'C') return q;
    if (q === '0') return null;
    return q != null || ON ? RECOMMENDED : null;
  };

  const L = API.PL_LOOK.balea, prev = L.extra;
  L.extra = (a) => { if (prev) prev(a); const z = size(); if (z && a.CR) dan(a, z); };

  function dan(K, Z) {
    const R = rng(15550), B = Z !== 'A', C = Z === 'C', PI = Math.PI, { scen, CR, sStart, sFin } = K;
    const sMax = (T.N - 3) * T.ds;
    const RED = [0.84, 0.12, 0.1], WHITE = [0.94, 0.94, 0.92], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.52, 0.54], STEEL = [0.66, 0.68, 0.7];
    const STRAW = [0.84, 0.72, 0.42], TYRE = [0.13, 0.13, 0.14], BLUE = [0.12, 0.3, 0.7], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.36, 0.64], [0.76, 0.2, 0.16], [0.86, 0.72, 0.22]];   // canopies: one colour each, no print
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.56, 0.46]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.72], [0.62, 0.72, 0.84]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = caGround, near = (x, z) => vrNear(x, z).dd, G = (x, z) => scen.get(x, z);

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return K.inLake(x, z); };   // a landmark (or the lake) is here
    const crK = new Set((CR.circ || []).map(e => e.x + ',' + e.z + ',' + e.r));   // the spectators' circles: the barrier line's things (tape, bales, cones) stand in front of them
    const line = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e) || crK.has(e.x + ',' + e.z + ',' + e.r)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return K.inLake(x, z); };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, maxRough) => near(p.x, p.z) >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.8 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    // the first free place for a thing of radius r between sa and sb on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { const st = sb >= sa ? 3 : -3; for (let s = sa; st > 0 ? s <= sb : s >= sb; s += st) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    // a free place round (cx, cz) within rad (the car park by the lake)
    const round = (cx, cz, rad, r, rot) => { for (let k = 0; k < 40; k++) { const a = R() * TAU, d = rad * Math.sqrt(R()), p = { x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d };
      p.y = gy(p.x, p.z); p.rot = rot; p.ox = Math.cos(rot + PI / 2); p.oz = Math.sin(rot + PI / 2); if (free(p, r, r + 4.5, 0.6)) return claim(p, r); } return null; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); };
    const extinguisher = (x, z) => { const g = G(x, z), y = gy(x, z); cyl(g, x, y - 0.02, z, 0.09, 0.6, 6, RED, lite(RED, 1.1)); };
    const marshal = (p, k) => { if (!man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0)) return; extinguisher(p.x + p.tx * 0.7, p.z + p.tz * 0.7); };   // a post: the marshal facing the road, the extinguisher by them
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const rw = (p, k, rot) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED, y = lowY(p, 0.7) - 0.03;   // a red-and-white plastic road barrier (water-filled), 1.2 m
      box(g, p.x, y, p.z, 1.2, 0.5 + p.y - y, 0.42, rot == null ? p.rot : rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.2, 0.32, 0.24, rot == null ? p.rot : rot, c, lite(c, 1.05), true); };
    const tape = (sa, sb, side, ex) => {   // red-and-white tape on thin posts at 0.9 m (its bands drawn span by span)
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (near(p.x, p.z) < 0.4 || line(p.x, p.z)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.05, 0.04, p.rot, POLE, null, true); K.hold(p.x, p.z, 0.1);
        if (a) for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, P = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h, a.z + (p.z - a.z) * t];
          dq(g, P(t0, 0.86), P(t1, 0.86), P(t1, 0.94), P(t0, 0.94), (k + j) % 2 ? WHITE : RED, [p.ox, p.oz]); }
        a = p; k++; }
    };
    const bale = (p, two) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.04, r = p.rot + (R() - 0.5) * 0.12;   // a straw bale, 1.2 x 0.5 x 0.45, one or two high
      box(g, p.x, y, p.z, 1.2, 0.45 + p.y - y, 0.5, r, STRAW, lite(STRAW, 1.08), true); if (two) box(g, p.x, p.y + 0.45, p.z, 1.2, 0.45, 0.5, r + (R() - 0.5) * 0.1, lite(STRAW, 0.96), lite(STRAW, 1.06), true); };
    const tyres = (p) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.02; for (let k = 0; k < 4; k++) cyl(g, p.x, y + k * 0.21, p.z, 0.32, 0.21, 7, TYRE, [0.2, 0.2, 0.21]); };   // a stack of old tyres
    const car = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const lightbar = (p, rot, y, col) => box(G(p.x, p.z), p.x, y, p.z, 0.22, 0.12, 1.2, rot, [0.88, 0.88, 0.9], col, true);
    const patrol = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.9, 0.9, 0.9], 0);   // a patrol car: white, a blue band, the blue lights; no lettering
      box(g, p.x, y + 0.5, p.z, 4.42, 0.14, 1.83, rot, BLUE, null, true); lightbar(p, rot, y + 1.32, [0.2, 0.36, 0.95]); };
    const rescue = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.82, 0.12, 0.1], 3);   // the mountain rescue's 4x4: red, a white band
      box(g, p.x, y + 0.66, p.z, 4.42, 0.14, 1.93, rot, WHITE, null, true); lightbar(p, rot, y + 1.5, [0.2, 0.36, 0.95]); };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.9], 4);   // an ambulance: white, a red band
      box(g, p.x, y + 0.78, p.z, 4.62, 0.16, 1.95, rot, RED, null, true); lightbar(p, rot, y + 1.84, [0.2, 0.36, 0.95]); };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
      box(g, p.x, p.y, p.z + 0.0, 1.8, 0.74, 0.7, p.rot, [0.9, 0.9, 0.9], null, true);   // a folding table under it
    };
    const toilet = (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // a portable toilet, door towards the road
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); };
    const steelFence = (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3; box(g, p.x + c * d, y + 0.2, p.z + s * d, 0.03, 0.86, 0.03, p.rot, STEEL, null, true); }
    };
    const scaffold = (p) => {   // a camera's scaffold, 2 x 2 x 3 m, a platform with a rail, the cameraman on it
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, top = p.y + 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, top - y + 1, 0.06, p.rot, STEEL, null, true);
      for (const h of [1, 2]) { box(g, p.x - s * 1, p.y + h, p.z + c * 1, 2, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x + s * 1, p.y + h, p.z - c * 1, 2, 0.05, 0.05, p.rot, STEEL, null, true); }
      box(g, p.x, top, p.z, 2.1, 0.08, 2.1, p.rot, [0.6, 0.5, 0.36], null, true); box(g, p.x, top + 0.95, p.z, 2.1, 0.05, 2.1, p.rot, STEEL, null, true);
      crowdPut(CR, p.x, top + 0.08, p.z, -p.ox, -p.oz, { col: [0.2, 0.24, 0.3], staff: true, pose: 5 }, 1);
    };

    /* ---- where: the start, the finish and the hairpins in the race (def.curves past the start) ---- */
    const hp = [];
    for (const [d] of T.def.curves || []) { const s = sStart + d; if (d < 40 || s > sFin - 30) continue; const i = T.idx(s), a = Math.max(0, i - 6), b = Math.min(T.N - 1, i + 6);
      const turn = Math.sign(T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b]) || 1; hp.push({ s, out: -turn }); }

    /* ---- the closure below the start: the patrol car, red-and-white barriers and cones across the end of the road ---- */
    {
      const s0 = 4, q = crAt(s0), rotX = Math.atan2(q.nz, q.nx);
      for (let o = -q.bl + 0.7, k = 0; o < q.br - 0.5; o += 1.25, k++) { const x = q.px + q.nx * o + q.tx * 1.4, z = q.pz + q.nz * o + q.tz * 1.4; rw({ x, z, y: gy(x, z), rot: rotX }, k, rotX); }
      const pc = spot(6, 40, 1, [2.6, 4], 2.6, 2.4, 1.1) || spot(6, 40, -1, [2.6, 4], 2.6, 2.4, 1.1);
      if (pc) { patrol(pc, pc.rot + 0.3); man(pc.x - pc.ox * 1.6 + pc.tx * 2.6, pc.z - pc.oz * 1.6 + pc.tz * 2.6, -pc.ox, -pc.oz, [0.16, 0.2, 0.32], 0); }
      for (let k = 0; k < 4; k++) { const x = q.px + q.nx * (k - 1.5) * 2.2 + q.tx * 4.5, z = q.pz + q.nz * (k - 1.5) * 2.2 + q.tz * 4.5; trafficCone({ x, z, y: gy(x, z), rot: 0 }); }
    }

    /* ---- marshals: the start, the finish, both sides of every hairpin (B: a post every ~350 m between) ---- */
    let nM = 0;
    const post = (sa, sb, side) => { const p = spot(sa, sb, side, [1.4, 2.2, 3.2], 0.8, 1.6, 1.4); if (p) marshal(p, nM++); };
    post(sStart - 14, sStart - 30, -1); post(sStart + 10, sStart + 26, 1);
    post(sFin - 10, sFin - 30, 1); post(sFin + 6, sFin + 20, -1);
    for (const h of hp) { post(h.s - 34, h.s - 50, h.out); post(h.s + 30, h.s + 46, -h.out); post(h.s - 2, h.s + 10, h.out); }
    if (B) for (let s = sStart + 180; s < sFin - 120; s += 350) { if (hp.some(h => Math.abs(h.s - s) < 90)) continue; post(s, s + 30, R() < 0.5 ? -1 : 1); }

    /* ---- the hairpins: cones on the apex's outside; B: straw bales along the outside, tape where people stand; C: tyre stacks at the exits ---- */
    for (const h of hp) {
      for (let k = -2; k <= 2; k++) { const p = pt(h.s + k * 4, h.out, 0.35); if (near(p.x, p.z) > 0.3 && !line(p.x, p.z)) trafficCone(p); }
      if (B) {
        for (let d = -18; d <= 18; d += 1.25) { const p = pt(h.s + d, h.out, 0.9); if (near(p.x, p.z) < 0.6 || line(p.x, p.z) || taken(p.x, p.z, 0.5)) continue; bale(p, Math.abs(d) < 8); K.hold(p.x, p.z, 0.6); }
        for (const sd of [-1, 1]) tape(h.s - 24, h.s + 24, sd, sd === h.out ? 1.8 : 1.2);
      }
      if (C) for (const d of [22, 25, 28]) { const p = pt(h.s + d, h.out, 0.9); if (near(p.x, p.z) > 0.6 && !line(p.x, p.z) && !taken(p.x, p.z, 0.4)) { tyres(p); K.hold(p.x, p.z, 0.4); } }
    }

    /* ---- the start: the ambulance and the rescue's 4x4 by the road behind the grid; B: tape along the verges; C: canopies and the service vans ---- */
    { const p = spot(sStart - 40, sStart - 120, -1, [3, 5, 8], 2.8, 2.6, 1.2) || spot(sStart - 40, sStart - 120, 1, [3, 5, 8], 2.8, 2.6, 1.2); if (p) ambulance(p, p.rot); }
    if (B) for (const sd of [-1, 1]) tape(sStart - 60, sStart + 60, sd, 1.1);
    if (C) {
      for (let k = 0; k < 3; k++) { const p = spot(sStart - 60 - k * 18, sStart - 150, k % 2 ? 1 : -1, [4.5, 7, 10], 2.2, 4, 0.9); if (p) canopy(p, pick(TENTS)); }
      for (let k = 0; k < 3; k++) { const p = spot(sStart - 70 - k * 20, sStart - 200, k % 2 ? -1 : 1, [3, 5, 8], 2.8, 2.6, 1.2); if (p) car(p, p.rot + (R() - 0.5) * 0.3, pick(CARS), R() < 0.6 ? 4 : 5); }
      for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const p = pt(sStart - 20 + k * 2.56, sd, 1.9); if (near(p.x, p.z) >= 0.3 && !line(p.x, p.z)) steelFence(p); }
      const h = hp[hp.length - 2]; if (h) { const p = spot(h.s - 6, h.s - 40, h.out, [6, 9, 12], 1.6, 5, 1.6); if (p) scaffold(p); }
    }

    /* ---- the finish and the car park at the lake: the rescue's 4x4 (A on); B: canopies and toilets; C: more of them, the steel fences at the line ---- */
    {
      const pf = K.padF, rot = pf ? Math.atan2(T.tz[pf.i], T.tx[pf.i]) : 0;
      const p = (pf && round(pf.x, pf.z, pf.r * 0.8, 2.8, rot)) || spot(sFin + 20, sFin + 80, 1, [3, 5, 8], 2.8, 2.6, 1.2) || spot(sFin + 20, sFin + 80, -1, [3, 5, 8], 2.8, 2.6, 1.2);
      if (p) { rescue(p, p.rot + 0.2); man(p.x + Math.cos(p.rot) * 3, p.z + Math.sin(p.rot) * 3, -p.ox, -p.oz, [0.82, 0.12, 0.1], 0); }
      if (B && pf) {
        for (let k = 0; k < (C ? 5 : 3); k++) { const c = round(pf.x, pf.z, pf.r, 2.2, rot + (k % 2) * PI / 2); if (c) canopy(c, k === 0 ? TENTS[0] : pick(TENTS)); }
        for (let k = 0; k < (C ? 4 : 2); k++) { const t = round(pf.x, pf.z, pf.r * 1.1, 0.8, rot); if (t) toilet(t, WC[k % 2]); }
      }
      if (B) for (const sd of [-1, 1]) tape(sFin - 50, sFin + 10, sd, 1.1);
      if (C) for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const q = pt(sFin - 30 + k * 2.56, sd, 1.9); if (near(q.x, q.z) >= 0.3 && !line(q.x, q.z)) steelFence(q); }
    }
  }
})();
