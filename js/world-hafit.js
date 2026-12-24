/* =========================================================================
   WORLD — Jebel Hafeet, United Arab Emirates (docs/proge/hafit.md): the climb up the bare limestone ridge above the desert plain, built by the
   shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.hafit) and its own landmarks (L.pre,
   L.extra): the tall street lamps along the whole climb on the median's side, the flat-roofed houses (OpenStreetMap's footprints, in place of
   the shared builder's huts), a few acacias low down on the gravel. The road: the uphill carriageway of the divided road, two lanes; the
   Emirates' markings (the left edge by the median yellow, the right edge white, the lane line white and dashed); beside it on the left, behind
   a flush paved median, the downhill carriageway, one lane as OpenStreetMap has it (lanes=1, oneway=yes), drawn inside the left barrier.
   The steel guardrails are the shared builder's; the car cannot fall (no def.drops). Places from OpenStreetMap (ODbL 1.0); all generic: no
   names, letters or signs. The two car parks beside the road (OpenStreetMap's amenity=parking: low on the climb and beyond the finish) are
   asphalt plots at the road's height, with the map's fence, bench and information boards (PARKS)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { GB, IChunks, TAU, box, caGround, caSlope, clamp, cyl, inPoly, lerp, parkedCar, rng, vary, vrDist, vrNear } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ---- the look: Jebel Hafeet in late autumn: the pale limestone of the ridge, beige, cream and grey, the brown scree and the gravel below, no
     forest, a few dry shrubs; the desert's haze in the distance ---- */
  const LOOK = API.PL_LOOK.hafit = {
    seed: 7210, board: 'JEBEL HAFEET', sub: 'UAE', banner: ['FOOT · SUMMIT', '376 M → 769 M · 4.8 KM'],
    grass: [0.6, 0.53, 0.41], grassDry: [0.66, 0.58, 0.45], grassLush: [0.5, 0.47, 0.33], shrub: [0.4, 0.38, 0.26],
    rock: [0.66, 0.6, 0.51], rockWarm: [0.72, 0.62, 0.48], lichen: [0.6, 0.56, 0.49], scree: [0.64, 0.56, 0.45],
    sat: 0.55, satV: 1.12, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.7, 0.64, 0.54], [0.76, 0.68, 0.56], [0.62, 0.58, 0.52], [0.78, 0.66, 0.5], [0.64, 0.55, 0.45], [0.72, 0.68, 0.61]],   // (the limestone: cream, beige, grey, the rust of the weathered faces)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 40, edgeL: [0.95, 0.76, 0.12],   // (the lane line white, dashed 3 m / 9 m; the left edge by the median yellow)
    chev: ['#16161a', '#f2c418'], warn: 'tri', rail: 'steel', shoulder: [0.66, 0.6, 0.5],
    fans: [[0.95, 0.95, 0.94], [0.92, 0.9, 0.84], [0.3, 0.32, 0.36], [0.62, 0.12, 0.12], [0.18, 0.4, 0.3], [0.78, 0.7, 0.55], [0.2, 0.26, 0.5], [0.55, 0.5, 0.42]],
    cars: [[0.94, 0.94, 0.93], [0.78, 0.79, 0.8], [0.9, 0.9, 0.88], [0.44, 0.46, 0.5], [0.72, 0.66, 0.55], [0.5, 0.52, 0.55]],   // (no black or very dark paint: the rule for the cars' colours)
    roofs: [[0.84, 0.8, 0.72], [0.78, 0.74, 0.67], [0.88, 0.85, 0.79]],   // (the flat roofs' concrete: the shared builder's huts are taken over)
    sheep: 0, portal: 0,
    // (the far view: the pale ridge, the gravel plains and the dunes' sand round it, no forest, no snow, no water)
    far: { lo: [0.7, 0.6, 0.46], hi: [0.7, 0.64, 0.55], dw: [0.66, 0.58, 0.44], snow: 9000, tree: [9500, 9400], fc: [0.56, 0.5, 0.38], dwb: [9000, 9100, 9800, 9700], rk: [120, 600] },
  };

  let HOUSES = [], LC0 = null;   // (OpenStreetMap's buildings, taken from the shared builder; the land cover as the data has it)
  const LAMP_GAP = 42;   // (metres: the street lamps' spacing)
  // the downhill carriageway, metres left of the road's edge: the median's and the lane's far edges (the map has no widths: estimates; def.wide
  // of js/tracks/hafit.js keeps the left barrier beyond it)
  const MED_W = 1.25, LANE_O = 4.85;

  /* ---- OpenStreetMap's car parks beside the road, in the game's metres (x east, z south of the start line): o the outline of amenity=parking
     (way 199588095 low on the climb, right of the road at ~780 to 920 m; way 199594497 beyond the finish, its outline without the small loop
     at its west end), board the information boards (tourism=information, information=board), bench (amenity=bench, backrest=no), fence
     (barrier=fence, way 199631411). The map has no heights, bays or materials but surface=asphalt: the plots follow the road's height beside
     them, the fence's height (1.1 m) and its look, the boards' size and the few parked cars are estimates. The game's road is wider than the
     real carriageway and keeps its barrier: the plots begin beyond it ---- */
  const PARKS = [
    { o: [[-6.3, 595.7], [-16.8, 584.4], [-12.6, 574.7], [-17.7, 569.9], [27.5, 506.1], [31.4, 497.3], [35.5, 488.6], [41.8, 484.3], [49.7, 482.1], [60.3, 482.1], [63.6, 490.0], [65.3, 497.0], [65.3, 507.1], [63.1, 518.7], [56.0, 530.7]],
      board: [[-17.2, 576.9]], cars: 6 },
    { o: [[522.4, 2010.2], [528.1, 2007.7], [530.9, 2000.8], [534.6, 1994.7], [538.2, 1992.9], [545.4, 1992.9], [555.0, 1994.4], [554.7, 1987.8], [569.7, 1990.2], [587.8, 1989.7], [603.1, 1987.5], [614.5, 1983.3], [624.4, 2002.2], [609.7, 2007.5], [593.2, 2009.9], [575.2, 2011.0], [560.3, 2009.6], [545.6, 2008.0], [537.1, 2008.9]],
      board: [[527.0, 1987.3]], bench: [[580.9, 1991.9]], cars: 5,
      fence: [[450.0, 2019.7], [463.0, 2009.8], [476.0, 2003.4], [498.4, 2000.6], [498.9, 1995.1], [508.8, 1988.6], [516.1, 1984.2], [527.5, 1984.2], [536.2, 1988.1], [539.8, 1986.6], [561.4, 1983.7], [611.0, 1978.2], [616.5, 1978.5], [626.2, 1995.1], [625.0, 2002.2], [628.8, 2011.6]] },
  ];
  const ROOFS = [[527.5, 2129.8], [511.0, 2141.8]];   // (OpenStreetMap's building=roof: open canopies, not houses)
  const PARK_GAP = 8, PARK_OFF = 1.9;   // (m: the level plots' grid; how far beyond the barrier the asphalt begins: at the outer edge of the road's own verge strip)
  // how far a point lies beyond the line PARK_OFF outside the barrier of the road it is nearest to (negative: on the verge or the road, where no asphalt of a car park is laid)
  function beyondBar(x, z) {
    const n = vrNear(x, z); if (n.i < 0) return 50;
    return Math.abs(n.lat) - (n.lat >= 0 ? T.br[n.i] : T.bl[n.i]) - PARK_OFF;
  }

  // a place beside the road at s metres from the start line, o metres beyond the barrier on the side sd (+1 the right): [x, z, heading, sd, i]
  function atS(s, sd, o) {
    const i = T.idx(T.startS + s), bar = sd > 0 ? T.br[i] : T.bl[i], d = sd * (bar + o);
    return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i], sd, i];
  }

  /* ---- before the terrain: the forest and the snow of the land cover (there is none: noise in the data) left to the shrubs and the rock, the
     shared builder's huts taken over (the flat-roofed houses: L.extra). No viewpoint of the game's own (till 24. 12. 2026 a parapet and a shade
     stood at 3750 m, where the map has none: OpenStreetMap's tourism=viewpoint is by the lower car park, ~895 m, and beyond the finish) ---- */
  LOOK.pre = function ({ P, exclPush, blds }) {
    HOUSES = blds.splice(0, blds.length);
    const lc = P.lc; LC0 = Uint8Array.from(lc);
    for (let k = 0; k < lc.length; k++) { if (lc[k] === 1) lc[k] = 2; else if (lc[k] === 6) lc[k] = 4; }
    // the car parks: level plots on a grid inside the map's outline, each at the height of the road across from it (the plot climbs with the road)
    for (const K of PARKS) {
      const xs = K.o.map(v => v[0]), zs = K.o.map(v => v[1]);
      for (let px = Math.min(...xs) + PARK_GAP / 2; px < Math.max(...xs); px += PARK_GAP) for (let pz = Math.min(...zs) + PARK_GAP / 2; pz < Math.max(...zs); pz += PARK_GAP) {
        if (!inPoly(K.o, px, pz)) continue;
        const n = vrNear(px, pz); if (n.i < 0 || n.dd < 7) continue;
        P.pads.push({ x: px, z: pz, r: 6, b: 8, h: n.hn - 0.25 }); exclPush(px, pz, PARK_GAP);
      }
    }
    // a house the shared builder leaves out for standing too near the game's wider road: moved back from it, up to 5 m (the map's building in the lower car park: 5 m)
    for (const [bx, bz, Lb, Wb, ang, hb, kind] of (T.def && T.def.bld) || []) {
      if (Lb < 2 || Wb < 2 || HOUSES.some(b => Math.abs(b.ang - ang) < 1e-9 && Math.hypot(b.x - bx, b.z - bz) < 0.5)) continue;
      const c = Math.cos(ang), s = Math.sin(ang), n0 = vrNear(bx, bz); if (n0.i < 0 || vrDist(bx, bz) >= 430) continue;
      const i0 = n0.i, sd0 = n0.lat >= 0 ? 1 : -1;
      for (let m = 0.5; m <= 5; m += 0.5) {
        const hx = bx + T.nx[i0] * sd0 * m, hz = bz + T.nz[i0] * sd0 * m;
        if ([[0, 0], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2], [Lb / 2, Wb / 2], [-Lb / 2, Wb / 2]].some(([u, v]) => { const n = vrNear(hx + c * u - s * v, hz + s * u + c * v); return n.i >= 0 && n.dd < 1.2; })) continue;
        HOUSES.push({ x: hx, z: hz, L: Lb, W: Wb, ang, h: hb, kind, moved: m }); exclPush(hx, hz, Math.hypot(Lb, Wb) / 2 + 1); break;
      }
    }
  };

  function lampGeo() {   // a street lamp of the climb, in metres, its arm along +x: a tapered grey pole ~10 m, a short arm, a flat head
    const g = new GB(), grey = [0.62, 0.63, 0.64], dark = [0.3, 0.31, 0.33];
    box(g, 0, -0.3, 0, 0.5, 0.5, 0.5, 0, [0.7, 0.68, 0.64]);
    cyl(g, 0, 0.2, 0, 0.11, 9.8, 6, grey, grey, 0.07);
    box(g, 0.9, 9.75, 0, 1.9, 0.1, 0.1, 0, grey);
    box(g, 1.9, 9.6, 0, 0.7, 0.16, 0.3, 0, dark, [0.92, 0.9, 0.82]);
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function acaciaGeo() {   // an acacia of the gravel: a short forked trunk under a wide flat crown of grey-green (~80 faces)
    const b = new API.AB(), R = rng(7217), col = [0.38, 0.41, 0.25];
    API.aTrunk(b, 0, -0.02, 0, 0.04, 0.5, 5, [0.44, 0.38, 0.31]);
    for (const [x, y, z, r, sy] of [[0, 0.74, 0, 0.42, 0.32], [0.3, 0.68, 0.12, 0.3, 0.34], [-0.28, 0.7, -0.14, 0.32, 0.34], [0.06, 0.66, -0.3, 0.28, 0.36]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.3, 0.5, 1.1);
    return b.geometry();
  }

  /* ---- the landmarks, the houses, the lamps and the plants, after the rest of the road is built ---- */
  LOOK.extra = function ({ scen, root, out, P, excluded, matV }) {
    const G = (x, z) => caGround(x, z), dens = Math.min(1, LOD.dens != null ? LOD.dens : 1), sFin = T.finishS, y0 = T.hy[T.idx(T.startS)];
    const st = { houses: 0, windows: 0, tanks: 0, lamps: 0, acacias: 0, laneTris: 0, laneUp: 0, parks: 0, parkTris: 0, parkCars: 0, boards: 0, benches: 0, fencePosts: 0, canopies: 0, moved: 0 };
    const lime = [0.88, 0.84, 0.76];
    const lcAt = (x, z) => { const L = P.L, i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? 0 : LC0[j * L.nx + i]; };
    // the downhill carriageway (OpenStreetMap: way 260571371, highway=tertiary, lanes=1, oneway=yes, on the left of the uphill one all the way):
    // a flush paved median beside the yellow edge line (over the shoulder), one lane of asphalt, a yellow line by the median and a white one on
    // its far edge. Laid in the road's own frame just over the shared builder's verge (its first strip, from the shoulder to the barrier's foot
    // or up onto higher ground there: the higher of the two lines it may take), in the scenery's chunks: no draw call of its own
    {
      const N = T.N, w = T.def.halfWidth, sw = 0.45, UP = [0, 1, 0], MED = [0.8, 0.76, 0.67], ASPH = [0.345, 0.345, 0.36], WHT = [0.93, 0.93, 0.9];
      const o1 = new Float32Array(N), yB = new Float32Array(N);
      for (let i = 0; i < N; i++) { o1[i] = Math.max(w + sw + 0.6, T.bl[i] - 0.7); yB[i] = Math.max(-0.12, G(T.px[i] - T.nx[i] * o1[i], T.pz[i] - T.nz[i] * o1[i]) - T.hy[i] + 0.05); if (yB[i] > 0.3) st.laneUp++; }
      const hAt = (i, o) => o <= w + sw ? lerp(0.012, -0.02, clamp((o - w) / sw, 0, 1)) : Math.max(lerp(-0.02, -0.04, (o - w - sw) / (T.bl[i] + 0.3 - w - sw)), lerp(-0.02, yB[i], Math.min(1, (o - w - sw) / (o1[i] - w - sw))));
      const pt = (i, o, up) => [T.px[i] - T.nx[i] * o, T.hy[i] + hAt(i, o) + up, T.pz[i] - T.nz[i] * o];
      const tri = (g, A, B, C, tone) => { const ar = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]); g.triN(A, ar > 0 ? C : B, ar > 0 ? B : C, UP, UP, UP, tone); st.laneTris++; };
      // [from, to (metres left of the road's edge), tone, metres over the verge]; the median in two strips (the shoulder's fall, then the verge's)
      const STR = [[0.02, sw, MED, 0.035], [sw, MED_W, MED, 0.035], [MED_W, LANE_O, ASPH, 0.035], [MED_W + 0.15, MED_W + 0.3, LOOK.edgeL, 0.052], [LANE_O - 0.35, LANE_O - 0.2, WHT, 0.052]];
      for (let i = 0; i + 1 < N; i++) {
        if (Math.min(T.bl[i], T.bl[i + 1]) < w + LANE_O + 0.8) continue;   // (the lane inside the barrier: everywhere, by def.wide)
        const g = scen.get(T.px[i] - T.nx[i] * (w + 2.5), T.pz[i] - T.nz[i] * (w + 2.5));
        for (const [a, b, tone, up] of STR) { const A = pt(i, w + a, up), B = pt(i, w + b, up), C = pt(i + 1, w + b, up), D = pt(i + 1, w + a, up); tri(g, A, B, C, tone); tri(g, A, C, D, tone); }
      }
    }

    // the houses: OpenStreetMap's footprints, flat-roofed blocks of rendered concrete in sand and white on a plinth down the slope, a parapet
    // round the roof, a water tank on some, the small dark windows of those near the road
    {
      const RB = rng(LOOK.seed + 21), WALL = [[0.9, 0.86, 0.77], [0.94, 0.92, 0.87], [0.86, 0.78, 0.64], [0.88, 0.8, 0.66], [0.92, 0.9, 0.84]];
      for (const b of HOUSES) {
        const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), d = vrDist(b.x, b.z); let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const yq = G(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, yq); hi = Math.max(hi, yq); }
        if (b.moved) st.moved++;
        if (ROOFS.some(([x, z]) => Math.hypot(b.x - x, b.z - z) < 1)) {   // (an open canopy: four posts under a flat roof)
          for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = b.x + c * u * (b.L / 2 - 0.2) - s * v * (b.W / 2 - 0.2), pz = b.z + s * u * (b.L / 2 - 0.2) + c * v * (b.W / 2 - 0.2); box(g, px, G(px, pz) - 0.3, pz, 0.16, hi + 3.3 - G(px, pz), 0.16, b.ang, [0.56, 0.56, 0.58]); }
          box(g, b.x, hi + 3.0, b.z, b.L + 0.3, 0.16, b.W + 0.3, b.ang, [0.84, 0.82, 0.76], [0.74, 0.72, 0.67]); st.canopies++; continue;
        }
        const area = b.L * b.W, fl = b.h > 0 ? clamp(Math.round(b.h / 3.2), 1, 3) : area > 200 && RB() < 0.5 ? 2 : 1, H = fl * 3.2;
        const wc = vary(WALL[Math.floor(RB() * WALL.length)], RB, 0.03), rc = vary(LOOK.roofs[Math.floor(RB() * LOOK.roofs.length)], RB, 0.04);
        box(g, b.x, lo - 0.6, b.z, b.L + 0.2, hi - lo + 1.0, b.W + 0.2, b.ang, [0.66, 0.6, 0.5], null, true);
        box(g, b.x, hi + 0.4, b.z, b.L, H - 0.4, b.W, b.ang, wc, rc, true);
        for (const [u, v, l, w] of [[0, -b.W / 2, b.L, 0.22], [0, b.W / 2, b.L, 0.22], [-b.L / 2, 0, 0.22, b.W], [b.L / 2, 0, 0.22, b.W]])   // (the parapet)
          box(g, b.x + c * u - s * v, hi + H, b.z + s * u + c * v, l + 0.1, 0.6, w + 0.1, b.ang, wc, wc, true);
        if (RB() < 0.45) { const u = (RB() - 0.5) * b.L * 0.5, v = (RB() - 0.5) * b.W * 0.5; cyl(g, b.x + c * u - s * v, hi + H, b.z + s * u + c * v, 0.7, 1.3, 8, [0.92, 0.92, 0.9], [0.86, 0.86, 0.84]); st.tanks++; }
        if (d < 110) { const n = Math.max(1, Math.min(3, Math.floor(b.L / 3.6)));
          for (let f = 0; f < fl; f++) for (const sd of [-1, 1]) for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * b.L / n, v = sd * (b.W / 2 + 0.03);
            box(g, b.x + c * u - s * v, hi + 1.2 + f * 3.2, b.z + s * u + c * v, 0.8, 1.0, 0.07, b.ang, [0.16, 0.15, 0.14], null, true); st.windows++; } }
        st.houses++;
      }
    }

    // the car parks: the asphalt laid on the level plots inside the map's outline (in the scenery's own chunks: no draw call of their own), the information boards, the bench, the fence and a few parked cars
    {
      const RP = rng(LOOK.seed + 83), ASPH = [0.37, 0.37, 0.385], steel = [0.6, 0.61, 0.62], Y = (x, z) => G(x, z) + 0.08, VG = API.VR.G, VC = API.VRC, UP = [0, 1, 0];
      const cut = (pts, f) => { const o = []; for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length], fp = f(p), fq = f(q); if (fp >= 0) o.push(p);
        if ((fp > 0 && fq < 0) || (fp < 0 && fq > 0)) { const t = fp / (fp - fq); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
      const put = (A, B, C, tone) => {
        const V = [A, B, C].map(v => [VG.x0 + v[0] * VC, VG.z0 + v[1] * VC]), ar = (V[1][0] - V[0][0]) * (V[2][1] - V[0][1]) - (V[1][1] - V[0][1]) * (V[2][0] - V[0][0]);
        if (Math.abs(ar) < 0.02) return;
        const W = V.map(v => [v[0], Y(v[0], v[1]), v[1]]);
        scen.get((V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3).triN(W[0], ar > 0 ? W[2] : W[1], ar > 0 ? W[1] : W[2], UP, UP, UP, tone); st.parkTris++;   // (one normal for the whole plot: an even grey, no facets)
      };
      // a triangle of the outline cut by the terrain's own triangles (two per 5 m cell), so the asphalt lies flat on each and the ground never shows through
      const lay = (A, B, C) => {
        const Q = [A, B, C].map(v => [(v[0] - VG.x0) / VC, (v[1] - VG.z0) / VC]), us = Q.map(v => v[0]), vs = Q.map(v => v[1]);
        for (let i = Math.floor(Math.min(...us)); i <= Math.floor(Math.max(...us)); i++) for (let j = Math.floor(Math.min(...vs)); j <= Math.floor(Math.max(...vs)); j++) for (const up of [0, 1]) {
          let R = cut(cut(Q, p => up ? i + 1 - p[0] : p[0] - i), p => up ? j + 1 - p[1] : p[1] - j); if (R.length < 3) continue;
          R = cut(R, p => (up ? 1 : -1) * (p[0] - i + p[1] - j - 1)); if (R.length < 3) continue;
          R = cut(R, p => beyondBar(VG.x0 + p[0] * VC, VG.z0 + p[1] * VC)); for (let k = 1; k + 1 < R.length; k++) put(R[0], R[k], R[k + 1], ASPH);   // (and by the barrier's line)
        }
      };
      for (const K of PARKS) {
        for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(K.o.map(v => new THREE.Vector2(v[0], v[1])), [])) lay(K.o[a], K.o[b], K.o[d]);
        const free = (x, z, m) => { const n = vrNear(x, z); return inPoly(K.o, x, z) && API.polyDist(K.o, x, z) > m && !(n.i >= 0 && n.dd < m) && !HOUSES.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 2.5); };
        for (const [x, z] of K.board || []) {   // (a plain board on two posts, facing the plot's middle; no letters)
          const mx = K.o.reduce((a, v) => a + v[0], 0) / K.o.length, mz = K.o.reduce((a, v) => a + v[1], 0) / K.o.length, a = Math.atan2(mz - z, mx - x) + Math.PI / 2, g = scen.get(x, z), y = G(x, z), c = Math.cos(a), s = Math.sin(a);
          for (const u of [-0.7, 0.7]) box(g, x + c * u, y - 0.2, z + s * u, 0.09, 2.0, 0.09, a, [0.42, 0.36, 0.3]);
          box(g, x, y + 0.75, z, 1.7, 1.0, 0.07, a, [0.86, 0.82, 0.72]); st.boards++;
        }
        for (const [x, z] of K.bench || []) {   // (a stone bench without a back)
          const n = vrNear(x, z), a = n.i >= 0 ? T.hd[n.i] : 0, g = scen.get(x, z), y = G(x, z), c = Math.cos(a), s = Math.sin(a);
          for (const u of [-0.7, 0.7]) box(g, x + c * u, y - 0.1, z + s * u, 0.14, 0.52, 0.4, a, [0.6, 0.57, 0.52]);
          box(g, x, y + 0.42, z, 1.9, 0.09, 0.46, a, lime); st.benches++;
        }
        if (K.fence) for (let k = 1; k < K.fence.length; k++) {   // (posts every ~3 m, two rails)
          const [ax, az] = K.fence[k - 1], [bx, bz] = K.fence[k], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 3)), a = Math.atan2(bz - az, bx - ax);
          for (let q = k > 1 ? 1 : 0; q <= m; q++) {
            const x = ax + (bx - ax) * q / m, z = az + (bz - az) * q / m, nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 0.4) continue;
            const y = G(x, z); box(scen.get(x, z), x, y - 0.2, z, 0.07, 1.3, 0.07, a, steel); st.fencePosts++;
            if (!q) continue;
            const x0 = ax + (bx - ax) * (q - 0.5) / m, z0 = az + (bz - az) * (q - 0.5) / m, y0r = (y + G(ax + (bx - ax) * (q - 1) / m, az + (bz - az) * (q - 1) / m)) / 2;
            for (const h of [0.55, 1.02]) box(scen.get(x0, z0), x0, y0r + h, z0, l / m, 0.05, 0.05, a, steel);
          }
        }
        // a few parked cars, light colours, along the plot's long sides (the map has no bays); a spot whose car would get the frozen tracks' black roof is passed over
        const COLS = [[0.94, 0.94, 0.93], [0.78, 0.79, 0.8], [0.72, 0.66, 0.55], [0.86, 0.3, 0.24], [0.3, 0.46, 0.7], [0.9, 0.9, 0.88]];
        for (let k = 0, tries = 0; k < Math.round((K.cars || 0) * (dens < 0.6 ? 0.5 : 1)) && tries < 400; tries++) {
          const e = Math.floor(RP() * K.o.length), A = K.o[e], B = K.o[(e + 1) % K.o.length], t = RP(), l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 8) continue;
          const ex = (B[0] - A[0]) / l, ez = (B[1] - A[1]) / l, x0 = A[0] + (B[0] - A[0]) * t, z0 = A[1] + (B[1] - A[1]) * t, sd = inPoly(K.o, x0 - ez * 4, z0 + ex * 4) ? 1 : -1, x = x0 - ez * sd * 4, z = z0 + ex * sd * 4;
          if (!free(x, z, 3.2) || API.crH(x, z, 78) < 0.22 || (K.spots || (K.spots = [])).some(v => Math.hypot(v[0] - x, v[1] - z) < 3.4)) continue;
          K.spots.push([x, z]); parkedCar(scen.get(x, z), x, Y(x, z), z, Math.atan2(-ex * sd, ez * sd) + (RP() < 0.5 ? Math.PI : 0), COLS[(k + st.parks * 3) % COLS.length], [1, 3, 0, 5][k % 4]); st.parkCars++; k++;
        }
        K.spots = null; st.parks++;
      }
    }

    // the street lamps: the whole climb is lit, a tall lamp every ~42 m just beyond the left barrier (the median's side), its arm over the road;
    // the acacias: sparse, low down on the gravel and the shrubs' cells, off the steep faces; instanced per 160 m chunk
    {
      const tl = new IChunks(lampGeo(), matV, 160), ta = new IChunks(acaciaGeo(), matV, 160), RT = rng(LOOK.seed + 61);
      for (let s = -60; s < sFin - T.startS + 120; s += LAMP_GAP) {
        const [x, z, , sd, i] = atS(s, -1, 0.9), n = vrNear(x, z);
        if (n.i >= 0 && n.dd < 1.2) continue;
        tl.add(x, G(x, z), z, Math.atan2(sd * T.nz[i], -sd * T.nx[i]), 1, 1, [1, 1, 1]); st.lamps++;   // (rotation.y a: +x to (cos a, -sin a), the arm toward the road)
      }
      const maxA = Math.round(300 * dens);
      for (let s = Math.max(6, T.startS - 150); s < Math.min(T.len - 6, sFin + 150) && st.acacias < maxA; s += 6) {
        const i = T.idx(s);
        for (const sd of [-1, 1]) {
          if (RT() > 0.1) continue;
          const o = (sd > 0 ? T.br[i] : T.bl[i]) + 4 + RT() * 60, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o, y = G(x, z), c = lcAt(x, z);
          if (!(c === 0 || c === 2 || (c === 7 && RT() < 0.4)) || y > y0 + 140 || caSlope(x, z) > 0.45 || excluded(x, z)) continue;
          const n = vrNear(x, z); if (n.i >= 0 && n.dd < 3.5) continue;
          const r = RT(), h = 2.6 + r * 2.4; ta.add(x, y - 0.15, z, r * TAU, h * (1.3 + RT() * 0.3), h, [0.92 + r * 0.16, 0.95 + RT() * 0.08, 0.9]); st.acacias++;
        }
      }
      tl.addTo(root, true); ta.addTo(root, true);
    }
    out.hafit = st;   // (what was built: the tests)
  };

  World.ext.hafit = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
