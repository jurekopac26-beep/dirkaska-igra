/* =========================================================================
   WORLD — Chamarel, Mauritius (docs/proge/chamarel.md): the climb from the coast above Case Noyale up the green wall of the south-western
   highlands to the plateau of Chamarel, built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its
   own (PL_LOOK.chamarel) and its own landmarks (L.pre, L.extra): the viewpoint at the top of the climb (a paved lay-by, a low parapet of dark
   basalt on the side the ground falls away to the coast), the sugar cane on the open ground round the village of Chamarel. The houses are the
   shared builder's (OpenStreetMap's footprints) under the corrugated iron of the look's roofs. The road: two narrow lanes, left-hand traffic
   (def.leftHand), the white centre line; the steel guardrails are the shared builder's; the car cannot fall (no def.drops). Places from
   OpenStreetMap (ODbL 1.0); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { GB, IChunks, TAU, box, gable, caGround, caSlope, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vary, vrNear } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ---- the look: the south-west of Mauritius in the dry season's end (Sentinel-2, 4 September 2025): the dense, dark-green forest of the
     slopes, the brighter green of the cane and the grass round the village, the red-brown volcanic earth in the banks and the cuttings, dark
     basalt; the trade-wind clouds over the plateau, the sea's haze below ---- */
  const LOOK = API.PL_LOOK.chamarel = {
    seed: 7810, board: 'CHAMAREL', sub: 'MAURITIUS', banner: ['CASE NOYALE · CHAMAREL', '34 M → 373 M · 5.0 KM'], trop: 1,
    grass: [0.3, 0.5, 0.18], grassDry: [0.46, 0.5, 0.26], grassLush: [0.2, 0.45, 0.14], shrub: [0.12, 0.28, 0.1],
    rock: [0.3, 0.29, 0.28], rockWarm: [0.5, 0.33, 0.24], lichen: [0.32, 0.34, 0.27], scree: [0.52, 0.36, 0.26],
    sat: 0.55, satV: 1.28, snowLine: 9000, snowC: [1.0, 1.02, 1.06], bank: [0.55, 0.32, 0.22],   // (the banks: the red-brown earth of the weathered basalt)
    rockCols: [[0.28, 0.28, 0.28], [0.34, 0.33, 0.32], [0.24, 0.24, 0.25], [0.5, 0.34, 0.26], [0.32, 0.31, 0.3], [0.44, 0.3, 0.24]],   // (basalt, reddened by the soil)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, World.cesta's default: the country's markings not in its table (no source))
    chev: ['#1c1c1c', '#f2d21a'], warn: 'tri', rail: 'steel', shoulder: [0.52, 0.4, 0.32],
    fans: [[0.84, 0.14, 0.14], [0.12, 0.3, 0.62], [0.98, 0.84, 0.12], [0.2, 0.5, 0.32], [0.95, 0.95, 0.95], [0.95, 0.5, 0.14], [0.4, 0.66, 0.82], [0.55, 0.62, 0.7]],
    cars: [[0.9, 0.9, 0.88], [0.62, 0.64, 0.66], [0.2, 0.36, 0.62], [0.66, 0.14, 0.12], [0.78, 0.74, 0.64], [0.36, 0.56, 0.74]],   // (no black or very dark cars)
    roofs: [[0.54, 0.56, 0.58], [0.62, 0.24, 0.18], [0.24, 0.38, 0.52], [0.32, 0.46, 0.32], [0.74, 0.74, 0.72]],   // (corrugated iron: bare, red, blue, green; the flat concrete)
    sheep: 0, portal: 0, far: { lo: [0.14, 0.3, 0.12], hi: [0.26, 0.38, 0.22], dw: [0.1, 0.24, 0.1], snow: 9000 },
  };

  /* ---- the race day (def.danDirke: 0 off, 1 the closures and the marshals only (A), 2 also the controls, the hairpins and the viewpoint (B,
     the default), 3 also a few spectators by the cane (C); ?dan=0-3 in the address overrides it, for the pictures of the options) ---- */
  function danLevel() {
    const q = typeof location !== 'undefined' && location.search ? /[?&]dan=(\d)/.exec(location.search) : null;
    if (q) return clamp(+q[1], 0, 3);
    const v = T && T.def && T.def.danDirke; return v == null ? 3 : clamp(v | 0, 0, 3);
  }
  const DAN_SITES = () => [-10, T.finishS - T.startS + 4, Math.min(T.finishS - T.startS + 90, (T.N - 4) * T.ds - T.startS - 6)];   // (from the start line: the start control, the flying finish, the stop control)
  const marks = [];   // (the build under way: [what, x, z, the road's heading, the side, the road's index])
  const VIEW_S = 2900, CHURCH_S = 3667, CANE = [[3050, 3900], [4000, 4450]];   // (metres from the start line: the viewpoint; the stretches with the cane round the village)

  // a place beside the road at s metres from the start line, o metres beyond the barrier on the side sd (+1 the right): [x, z, heading, sd, i]
  function atS(s, sd, o) {
    const i = T.idx(T.startS + s), bar = sd > 0 ? T.br[i] : T.bl[i], d = sd * (bar + o);
    return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i], sd, i];
  }

  /* ---- before the terrain: the viewpoint's level plot on the side the ground falls away ---- */
  LOOK.pre = function ({ P, exclPush, blds }) {
    marks.length = 0;
    {   // the village church (OpenStreetMap: the footprint ~25 m off the road by the junction for Plaine Champagne, s ~3667): out of the shared
      // houses, drawn here as a church (generic: white walls, a red iron roof, a small bell tower at the end; no name, no sign)
      const i = T.idx(T.startS + CHURCH_S); let k = -1, best = 45;
      blds.forEach((b, j) => { const d = Math.hypot(b.x - T.px[i], b.z - T.pz[i]); if (d < best) { best = d; k = j; } });
      if (k >= 0) { const b = blds.splice(k, 1)[0]; exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5); marks.push(['church', b.x, b.z, b.ang, 0, i, b.L, b.W]); }
    }
    const D = P.D, dem = (x, z) => { const i = clamp(Math.round((x - D.x0) / D.cell), 0, D.nx - 1), j = clamp(Math.round((z - D.z0) / D.cell), 0, D.nz - 1); return P.dem[j * D.nx + i]; };
    const low = [-1, 1].map(sd => { const [x, z] = atS(VIEW_S, sd, 30); return dem(x, z); }), sd = low[0] < low[1] ? -1 : 1;
    const [x, z, hd, , i] = atS(VIEW_S, sd, 4.5);
    P.pads.push({ x, z, r: 6, b: 8, h: T.hy[i] - 0.25 }); exclPush(x, z, 8); marks.push(['view', x, z, hd, sd, i]);
    if (danLevel() >= 2) for (const s of DAN_SITES()) for (const d of [-1, 1]) { const [cx, cz] = atS(s, d, 6); exclPush(cx, cz, 6); }   // (the race day's controls: no tree on their ground)
  };

  function caneGeo() {   // a clump of sugar cane, in metres: ~14 tall stalks, a little splayed, green below, the leaves paler at the tips (~170 faces)
    const g = new GB(), R = rng(7817);
    for (let k = 0; k < 14; k++) {
      const a = R() * TAU, r = 0.15 + R() * 0.5, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 2.4 + R() * 1.4, lean = (R() - 0.5) * 0.25;
      box(g, x, 0, z, 0.06, h, 0.06, a, vary([0.44, 0.52, 0.24], R, 0.06));
      box(g, x + lean, h - 0.2, z, 0.9 + R() * 0.5, 0.05, 0.16, a + 0.8, vary([0.36, 0.56, 0.2], R, 0.06), vary([0.58, 0.66, 0.32], R, 0.05));
    }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }

  /* ---- the two car parks (def.pulls; OpenStreetMap: a surface car park of ~58 x 16 m along the road at s ~4414, a small one at the end of
     the short access road at s ~3030): a worn, stony surface laid on the builder's level plots, a way in (from the
     access roads, def.stranske: the small one's from the end of its own, the bigger one's by the map's short link from the one at s ~4368), a few cars in light paint, parked square to the road. [half the length, half the width, the
     cars' places along it, the way in: from, to along it, from, to across it, or the link's points x, z]. The surface's material is not in the source ---- */
  const PARKS = [[20, 7, [-13, -7.5, 4.5, 10], [2358.3, 991.2, 2371.2, 979.5, 2380.6, 965.6]], [6, 5.5, [-2.6, 2.4], [-11, -6, -6.5, -2.5]]], PARK_C = [0.47, 0.44, 0.41];
  const PARK_CARS = [[0.92, 0.92, 0.9], [0.62, 0.74, 0.86], [0.82, 0.8, 0.7], [0.74, 0.76, 0.78]];   // (light paint only)
  function carParks(scen, pulls, st) {
    const R = rng(LOOK.seed + 1201), G = caGround;
    pulls.forEach((p, q) => {
      const [hl, hw, cars, way] = PARKS[q] || PARKS[1], hd = T.hd[p.i], c = Math.cos(hd), s = Math.sin(hd), i = p.i;
      const sd = (p.x - T.px[i]) * T.nx[i] + (p.z - T.pz[i]) * T.nz[i] > 0 ? 1 : -1, nx = -s * sd, nz = c * sd;   // (nx, nz: away from the road)
      const at = (u, v) => [p.x + c * u + nx * v, p.z + s * u + nz * v];
      // one convex piece of the surface (its corners x, z), cut along the drawn ground's own triangles (World's 5 m grid, as caGround) and laid
      // `up` m above it: flat pieces across the grid's folds let the ground show through where the plot meets the slope
      const { x0: gx, z0: gz } = API.VR.G, W = API.VRC, lay = (Q, up, col) => {
        const X = Q.map(v => (v[0] - gx) / W), Z = Q.map(v => (v[1] - gz) / W), i1 = Math.floor(Math.max(...X)), j1 = Math.floor(Math.max(...Z));
        for (let a = Math.floor(Math.min(...X)); a <= i1; a++) for (let b = Math.floor(Math.min(...Z)); b <= j1; b++) for (const k of [1, -1]) {   // (k 1: the cell's near triangle, -1: its far one)
          let F = X.map((x, n) => [x - a, Z[n] - b]);
          for (const f of [k > 0 ? (v => v[0]) : (v => 1 - v[0]), k > 0 ? (v => v[1]) : (v => 1 - v[1]), v => k * (1 - v[0] - v[1])]) {
            const O = []; F.forEach((A, n) => { const B = F[(n + 1) % F.length], p = f(A), r = f(B); if (p >= 0) O.push(A); if (p * r < 0) { const t = p / (p - r); O.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } }); F = O;
          }
          if (F.length < 3) continue;
          const V = F.map(v => { const x = gx + (a + v[0]) * W, z = gz + (b + v[1]) * W; return [x, G(x, z) + up, z]; }), g = scen.get(V[0][0], V[0][2]), ins = [V[0][0], V[0][1] - 5, V[0][2]];
          for (let n = 2; n < V.length; n++) if (Math.abs((V[n - 1][0] - V[0][0]) * (V[n][2] - V[0][2]) - (V[n - 1][2] - V[0][2]) * (V[n][0] - V[0][0])) > 1e-4) g.triO(V[0], V[n - 1], V[n], col, ins);
        }
        st.parkCells++;
      };
      const cell = (u, v, w) => {   // a piece w x w m of the surface, on the ground, never over the road
        const P4 = [[u, v], [u + w, v], [u + w, v + w], [u, v + w]].map(([a, b]) => at(a, b)); if (P4.some(([x, z]) => vrNear(x, z).dd < 0.3)) return;
        const k = 0.94 + R() * 0.12; lay(P4, 0.07, PARK_C.map(a => a * k));
      };
      for (let u = -hl; u < hl - 0.01; u += 2) for (let v = -hw; v < hw - 0.01; v += 2) cell(u, v, 2);
      if (way.length < 6) for (let u = way[0]; u < way[1]; u += 1) for (let v = way[2]; v < way[3]; v += 1) cell(u, v, 1);
      else for (let a = 0; a + 3 < way.length; a += 2) {   // (4 m wide, laid in pieces ~1.5 m long)
        const x0 = way[a], z0 = way[a + 1], dx = way[a + 2] - x0, dz = way[a + 3] - z0, l = Math.hypot(dx, dz), m = Math.ceil(l / 1.5), ex = -dz / l, ez = dx / l;
        const pt = (k, o) => { const x = x0 + dx * k / m + ex * o, z = z0 + dz * k / m + ez * o; return [x, z]; };
        for (let k = 0; k < m; k++) for (const o of [-2, 0]) { const A = pt(k, o), B = pt(k + 1, o), D = pt(k + 1, o + 2), E = pt(k, o + 2), h = 0.94 + R() * 0.12;
          if ([A, B, D, E].some(v => vrNear(v[0], v[1]).dd < 0.3)) continue;
          lay([A, B, D, E], 0.05, PARK_C.map(v => v * h)); }
      }
      cars.forEach((u, k) => { const [x, z] = at(u, 1.5 + R() * 0.6); if (vrNear(x, z).dd < 3) return;
        parkedCar(scen.get(x, z), x, G(x, z) + 0.08, z, hd + Math.PI / 2 * (R() < 0.5 ? 1 : -1), PARK_CARS[(k + q * 2) % PARK_CARS.length], [1, 3, 0, 5][(k + q) % 4]); st.parkCars++; });
      st.parks++;
    });
  }

  /* ---- the viewpoint and the cane, after the rest of the road is built ---- */
  LOOK.extra = function ({ scen, root, out, P, excluded, matV, CR, pulls }) {
    const G = (x, z) => caGround(x, z), dens = Math.min(1, LOD.dens != null ? LOD.dens : 1);
    const st = { views: 0, cane: 0, churches: 0, parks: 0, parkCars: 0, parkCells: 0 }, basalt = [0.3, 0.29, 0.28], basaltT = [0.38, 0.36, 0.34];
    for (const [what, x, z, hd, sd, i, bl, bw] of marks) {
      const g = scen.get(x, z), c = Math.cos(hd), s = Math.sin(hd), nx = -s * sd, nz = c * sd;   // (nx, nz: the way from the road out to it)
      if (what === 'view') {   // the viewpoint: a paved lay-by beside the road, a low parapet of dark basalt blocks on its outer edge
        const yy = T.hy[i] - 0.25;
        for (let k = -3; k <= 3; k++) { const u = k * 1.6, px = x + c * u + nx * 4.4, pz = z + s * u + nz * 4.4, gy = Math.min(yy, G(px, pz));
          box(g, px, gy - 0.6, pz, 1.7, yy - gy + 1.3, 0.5, hd, basalt, basaltT); }
        st.views++;
      } else if (what === 'church') {   // the church: a plinth to the lowest corner, white walls, a gable roof of red iron, a bell tower at one end
        const L = Math.min(bl, 24), W = Math.min(bw, 14), ca = Math.cos(hd), sa = Math.sin(hd); let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const y = G(x + ca * u - sa * v, z + sa * u + ca * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        const y0 = hi + 0.3, wall = [0.94, 0.93, 0.88], tx = x + ca * (L / 2 - 1.6), tz = z + sa * (L / 2 - 1.6);
        box(g, x, lo - 0.4, z, L + 0.4, y0 - lo + 0.4, W + 0.4, hd, basalt, basaltT, true);   // (the plinth of basalt)
        box(g, x, y0, z, L, 6, W, hd, wall, null, true);
        gable(g, x, y0 + 6, z, L + 1, W + 1, 3.6, hd, [0.62, 0.24, 0.18], wall);
        box(g, tx, y0 + 6, tz, 3.2, 6.5, 3.2, hd, wall, wall);   // (the bell tower over the front)
        gable(g, tx, y0 + 12.5, tz, 3.6, 3.6, 1.6, hd, [0.62, 0.24, 0.18], wall);
        st.churches++;
      }
      out.marks[what] = (out.marks[what] || 0) + 1;
    }

    // the sugar cane: clumps on the open ground (the land cover's grass and crops) a few metres off the road round the village, off the steep
    // slopes; instanced per 160 m chunk
    {
      const tc = new IChunks(caneGeo(), matV, 160), RT = rng(LOOK.seed + 61), L = P.L, maxC = Math.round(900 * dens);
      const lcAt = (x, z) => { const i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? -1 : P.lc[j * L.nx + i]; };
      for (const [a, b] of CANE) for (let s = a; s < b && st.cane < maxC; s += 4) {
        const i = T.idx(T.startS + s);
        for (const sd of [-1, 1]) {
          if (RT() > 0.55) continue;
          const o = (sd > 0 ? T.br[i] : T.bl[i]) + 5 + RT() * 45, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
          if (lcAt(x, z) !== 0 || caSlope(x, z) > 0.3 || excluded(x, z)) continue;
          const n = vrNear(x, z); if (n.i >= 0 && n.dd < 4) continue;
          const r = RT(); tc.add(x, G(x, z) - 0.1, z, r * TAU, 0.9 + RT() * 0.3, 0.85 + r * 0.3, [0.92 + RT() * 0.12, 0.95 + RT() * 0.08, 0.9]); st.cane++;
        }
      }
      tc.addTo(root, true);
    }
    carParks(scen, pulls, st);
    st.dan = danLevel(); if (st.dan) raceDay(scen, out, CR, excluded, st.dan, st);
    farLod(root, out, st);
    out.chamarel = st;   // (what was built: the tests)
  };

  /* ---- the race day on a stage of a Mauritian rally (the island's rallies run on the closed roads of the south-west, Plaine Champagne,
     Chamarel, Les Mares, by the authorities' notice; the stage's furniture as the FIA's regional rally regulations set it out: a start control
     with its timing table under a canopy, a flying finish and a stop control further on, marshals in orange tabards at the junctions and the
     radio points, the side roads shut with tape, cones and plastic barriers, a rescue vehicle and an ambulance at the start, spectators only
     behind tape where they are allowed). No lettering, no emblems: the signs are plain shapes. All static scenery in the builder's chunks,
     at or beyond the barrier line, nothing collides; the people go into the builder's crowd (marshals and police as staff, CR). Own random
     stream (the builder's is not drawn from) ---- */
  function raceDay(scen, out, CR, excluded, lvl, st) {
    const R = rng(LOOK.seed + 991), PI = Math.PI, sS = T.startS, sMax = (T.N - 4) * T.ds, G = caGround;
    const WHITE = [0.93, 0.93, 0.9], RED = [0.86, 0.12, 0.1], ORANGE = [0.96, 0.44, 0.08], POLE = [0.55, 0.55, 0.56], DARK = [0.22, 0.23, 0.25];
    const HIO = [1, 0.5, 0.08], HIY = [0.95, 0.85, 0.1], POLICE = [0.55, 0.7, 0.88], STRAW = [0.84, 0.74, 0.46], BLUE = [0.16, 0.36, 0.78];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86]];   // (light paint only)
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const n = { closures: 0, marshals: 0, pieces: 0, fans: 0 };
    // a point 'ex' beyond the barrier on 'side' at s (metres along the road): position, ground, the road's direction (rot), the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 4, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: G(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s }; };
    const off = (p, own) => vrNear(p.x, p.z).dd >= 0.3 && (own || !excluded(p.x, p.z, 1));   // beyond every leg's barrier, on no landmark (own: on the race day's own ground, the controls' and the viewpoint's)
    const lowY = (p, r) => Math.min(p.y, G(p.x + r, p.z), G(p.x - r, p.z), G(p.x, p.z + r), G(p.x, p.z - r));
    const dq = (g, a, b, c, d, col, nn) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - nn[0], m[1], m[2] - nn[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + nn[0], m[1], m[2] + nn[1]]); n.pieces++; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) for (const d of [-1, 1]) { const p = pt(s, d, ex), r = Math.abs(G(p.x + 2, p.z) - G(p.x - 2, p.z)) + Math.abs(G(p.x, p.z + 2) - G(p.x, p.z - 2)) + (off(p) ? 0 : 5); if (d > 0) a += r; else b += r; } return a <= b ? 1 : -1; };

    /* the pieces */
    const man = (p, col, pose, face) => { const f = face || [-p.ox, -p.oz]; if (vrNear(p.x, p.z).dd < 0.4) return false;
      const ok = crowdPut(CR, p.x, p.y, p.z, f[0], f[1], { col, staff: true, pose: pose || 0 }, 1); if (ok) n.marshals++; return ok; };
    const fan = (p, own) => { if (vrNear(p.x, p.z).dd < 1 || (!own && excluded(p.x, p.z, 1))) return; if (crowdPut(CR, p.x, p.y, p.z, -p.ox, -p.oz, { col: LOOK.fans[Math.floor(R() * LOOK.fans.length)], pose: R() < 0.25 ? 6 : R() < 0.5 ? 4 : 0 }, 1)) n.fans++; };
    const tcone = (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y, p.z, 0.34, 0.04, 0.34, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.14, 0.62, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.28, p.z, 0.09, 0.12, 6, WHITE, WHITE, 0.07); n.pieces++; };
    const plastic = (p, k, rot) => { const g = scen.get(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.9, 0.55, 0.48, rot == null ? p.rot : rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.9, 0.28, 0.28, rot == null ? p.rot : rot, c, lite(c, 1.05), true); n.pieces++; };   // a water-filled barrier, red and white in turn
    const bale = (p) => { box(scen.get(p.x, p.z), p.x, lowY(p, 0.6) - 0.04, p.z, 1.15, 0.5, 0.48, p.rot + (R() - 0.5) * 0.3, STRAW, lite(STRAW, 1.08), true); n.pieces++; };
    // red-and-white tape on thin stakes, ~1 m up, between sa and sb on 'side' at 'ex'; broken where the ground is not free
    const tape = (sa, sb, side, ex, own) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!off(p, own)) { a = null; continue; }
        const g = scen.get(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.15, 0.04, p.rot, POLE, null, true);
        if (a) { const L = Math.hypot(p.x - a.x, p.z - a.z), k = Math.max(1, Math.round(L / 0.7));
          for (let j = 0; j < k; j++) { const t0 = j / k, t1 = (j + 1) / k, A = (t) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t, a.z + (p.z - a.z) * t], u = A(t0), v = A(t1);
            dq(g, [u[0], u[1] + 0.92, u[2]], [v[0], v[1] + 0.92, v[2]], [v[0], v[1] + 1.0, v[2]], [u[0], u[1] + 1.0, u[2]], j % 2 ? WHITE : RED, [p.ox, p.oz]); } }
        a = p; } };
    const board = (p, h, w, col, rim) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2; box(g, p.x, p.y - 0.1, p.z, 0.06, h + 0.1, 0.06, p.rot, POLE, null, true); box(g, p.x - p.ox * 0.05, p.y + h - 0.02, p.z - p.oz * 0.05, w, w, 0.04, r, rim || col, null, true); box(g, p.x - p.ox * 0.08, p.y + h + w * 0.1, p.z - p.oz * 0.08, w * 0.8, w * 0.8, 0.02, r, col, null, true); n.pieces++; };
    const noEntry = (p) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2; board(p, 1.5, 0.62, RED); box(g, p.x - p.ox * 0.11, p.y + 1.66, p.z - p.oz * 0.11, 0.4, 0.1, 0.02, r, WHITE, null, true); };   // the plain »no entry« disc (a square board here: no lettering)
    const radioSign = (p) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2; board(p, 1.6, 0.6, BLUE, WHITE); box(g, p.x - p.ox * 0.11, p.y + 1.7, p.z - p.oz * 0.11, 0.08, 0.36, 0.02, r + 0.35, WHITE, null, true); };   // a radio point: a plain blue board, a white flash
    const chequer = (p) => { const g = scen.get(p.x, p.z), r = Math.atan2(-p.oz, -p.ox) + PI / 2, c = Math.cos(r), sn = Math.sin(r); board(p, 1.6, 0.7, HIY);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2 === 0) box(g, p.x - p.ox * 0.11 + c * (a - 1) * 0.16, p.y + 1.73 + (b - 1) * 0.16, p.z - p.oz * 0.11 + sn * (a - 1) * 0.16, 0.16, 0.16, 0.02, r, DARK, null, true); };   // the flying finish's board: a yellow ground, a chequered square
    const canopy = (p, col) => { const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.8, 4, col, lite(col, 1.1), p.rot + PI / 4); n.pieces++; };
    const table = (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y + 0.72, p.z, 1.6, 0.05, 0.7, p.rot, WHITE, null, true); for (const d of [-0.7, 0.7]) box(g, p.x + p.tx * d, p.y, p.z + p.tz * d, 0.05, 0.72, 0.6, p.rot, POLE, null, true); };
    const control = (s, side, col) => {   // a control: the canopy with its table and two marshals, a board on the road's edge
      const p = pt(s, side, 4.2); if (!off(p, 1)) return; canopy(p, col); table(pt(s, side, 3.4)); man(pt(s - 0.7, side, 3.9), HIO); man(pt(s + 0.8, side, 4.1), HIY, 0); man(pt(s + 3, side, 1.4), HIO, 5);
    };
    const vehicle = (s, side, ex, col, kind) => { const p = pt(s, side, ex); if (!off(p) || vrNear(p.x, p.z).dd < 2.2) return false; parkedCar(scen.get(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, p.rot, col, kind); n.pieces++; return p; };
    const ambulance = (s, side, ex) => { const p = vehicle(s, side, ex, WHITE, 4); if (!p) return; const g = scen.get(p.x, p.z), y = lowY(p, 1.2) + 0.02;
      box(g, p.x, y + 0.8, p.z, 4.62, 0.18, 1.94, p.rot, RED, null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.12, 1.2, p.rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); };
    const rescue = (s, side, ex) => { const p = vehicle(s, side, ex, RED, 5); if (!p) return; box(scen.get(p.x, p.z), p.x, lowY(p, 1.2) + 1.6, p.z, 0.22, 0.12, 1.2, p.rot, [0.9, 0.9, 0.92], [0.95, 0.6, 0.1], true); };

    /* A: the side roads shut (tape across the mouth, red-and-white barriers, cones, the »no entry« board, a marshal; a police officer at the
       bigger ones), the radio points about every kilometre, the rescue vehicle and the ambulance behind the start */
    for (const u of out.cestaRob || []) {
      const [s0, s1, side] = u, sm = (s0 + s1) / 2, w = Math.max(4, s1 - s0); if (sm < sS - 40 || sm > sMax - 10) continue;
      for (let k = 0, m = Math.max(2, Math.round(w / 2)); k < m; k++) plastic(pt(sm - (m - 1) + k * 2, side, 4.2), k);
      for (let k = -1; k <= 1; k++) tcone(pt(sm + k * 1.8, side, 1.6));
      tape(sm - w / 2 - 3, sm + w / 2 + 3, side, 5.6); noEntry(pt(sm + w / 2 + 1.5, side, 3.8)); man(pt(sm - w / 2 - 1.2, side, 2.4), HIO);
      if (w > 9) man(pt(sm + w / 2 + 2.6, side, 2.6), POLICE);
      n.closures++;
    }
    for (let s = sS + 900; s < T.finishS - 300; s += 1000) { const sd = calmer(s - 10, s + 10, 2); radioSign(pt(s, sd, 1.1)); man(pt(s + 2, sd, 1.8), HIO); man(pt(s + 3.2, sd, 2.4), HIY); }
    { const sd = calmer(sS - 40, sS - 14, 5); ambulance(sS - 32, sd, 4.5); rescue(sS - 24, sd, 4.5); }

    /* B: the start and the stop controls, the flying finish's timing point and boards, bales round the outside of the hairpins with tape behind,
       a small taped corner for people at the viewpoint, a few officials' cars */
    if (lvl >= 2) {
      const [c0, cF, cS] = DAN_SITES().map(d => sS + d);
      { const sd = calmer(c0 - 6, c0 + 6, 4); control(c0, sd, WHITE); tape(c0 - 20, c0 + 12, -sd, 1.4, 1); for (let k = 0; k < 4; k++) tcone(pt(c0 - 12 + k * 3, sd, 0.4));
        vehicle(c0 - 16, sd, 5.5, CARS[0], 5); vehicle(c0 - 22.5, sd, 5.5, CARS[1], 3); }
      { const sd = calmer(cF - 6, cF + 6, 4); control(cF, sd, WHITE); for (const d of [-1, 1]) { chequer(pt(cF - 100, d, 0.9)); chequer(pt(cF, d, 0.9)); } }
      if (cS > cF + 40) { const sd = calmer(cS - 6, cS + 6, 4); control(cS, sd, [0.86, 0.2, 0.16]); board(pt(cS - 25, sd, 0.9), 1.6, 0.7, RED); for (const d of [-1, 1]) for (let k = 0; k < 3; k++) tcone(pt(cS + 6 + k * 2.5, d, 0.3)); vehicle(cS + 12, sd, 5.5, CARS[2], 5); }
      (T.def.curves || []).forEach(([d, , turn]) => {
        const sm = sS + d, c = T.corners.find(q => sm >= q.i0 * T.ds - 6 && sm <= q.i1 * T.ds + 6), out2 = c ? (c.dir > 0 ? -1 : 1) : -turn;
        const sa = c ? c.i0 * T.ds : sm - 12, sb = c ? c.i1 * T.ds : sm + 12;
        for (let s = sa - 4; s <= sb + 4; s += 1.25) { const p = pt(s, out2, 0.7); if (off(p)) bale(p); }
        tape(sa - 10, sb + 10, out2, 3); man(pt(sb + 8, out2, 2.2), HIO);
      });
      for (const [what, , , , sd, i] of marks) if (what === 'view') {
        const sv = i * T.ds; tape(sv - 16, sv + 16, sd, 1.2, 1); tape(sv - 16, sv + 16, -sd, 1.4); man(pt(sv - 15, sd, 2), HIO);
        for (let k = 0; k < 9; k++) fan(pt(sv - 9 + R() * 18, sd, 2.2 + R() * 3.5), 1);
      }
    }

    /* C: a few people by the cane round the village, behind tape, and a marshal with each group */
    if (lvl >= 3) for (const [a] of CANE) for (const s of [sS + a + 80, sS + a + 380]) { const sd = calmer(s, s + 24, 3); tape(s - 4, s + 28, sd, 1.5); for (let k = 0; k < 10; k++) fan(pt(s + R() * 24, sd, 2.4 + R() * 3)); man(pt(s + 27, sd, 2.2), HIO); }

    st.danN = n;
  }

  /* ---- far from the camera (NIZKA, the phones: O-3-14), the shared builder's forest lighter: the tropical broadleaf (plTreeGeo 0 with the
     look's trop) and the two shrubs (1, 2) with each soft lump an octahedron (8 faces, 6 vertices) for the icosahedron (20, 12) at the same
     spot, shade and random numbers, a little larger (the same area seen from any side); the cushions of flowers and the stones (btPlantGeo 1,
     3) with their own NIZKA shapes. A chunk is swapped only while none of its plants is nearer the camera than FAR (dyn.afterCam, every frame):
     its geometry, in place (the mesh, its instances and its shadow copy as they were). The chunks are known by their buffers: the builder's
     plants made again here (plant(kind, false)) and compared ---- */
  const OCT_V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], OCT_F = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
  const OCT_K = 1.17, FAR = { tree: 90, shrub: 60, low: 50 };   // (OCT_K: the octahedron's mean outline as the icosahedron's, sqrt(2.39 / 1.73); FAR: metres)
  function oct(g, cx, cy, cz, r, sy, col, R, jit) {   // ico()'s smooth lump (ROCK_SMOOTH) as an octahedron: its 12 draws of R, its shading
    const ks = []; for (let q = 0; q < 12; q++) ks.push(1 + (R() - 0.5) * jit);
    r *= OCT_K; const inn = [cx, cy, cz], vs = OCT_V.map((v, q) => [cx + v[0] * r * ks[q * 2], cy + v[1] * r * sy * ks[q * 2], cz + v[2] * r * ks[q * 2]]);
    const sc = (p) => { const k = 0.82 + 0.3 * ((p[1] - cy) / (r * sy) * 0.5 + 0.5); return [col[0] * k, col[1] * k, col[2] * k]; };
    const nn = (p) => { const x = (p[0] - cx) / r, y = (p[1] - cy) / (r * sy * sy), z = (p[2] - cz) / r, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    for (const f of OCT_F) { const a = vs[f[0]], b = vs[f[1]], c = vs[f[2]]; g.triON(a, b, c, nn(a), nn(b), nn(c), inn, sc(a), sc(b), sc(c)); }
  }
  function plant(kind, lo) {   // plTreeGeo(kind) of js/world-prelaz.js with the look's trop (0 the broadleaf, 1 and 2 the shrubs), its numbers; lo: the octahedra
    const g = new GB(), R = rng(4140 + kind), rs = API.ROCK_SMOOTH, lump = lo ? oct : API.ico;
    if (kind === 0) {
      API.cyl(g, 0, 0, 0, 0.035, 0.5, 5, [0.42, 0.38, 0.32]);
      API.ROCK_SMOOTH = true; const col = [0.13, 0.27, 0.1];
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R() * 0.6, d = k ? 0.2 + R() * 0.08 : 0; lump(g, Math.cos(a) * d, 0.62 + (k ? R() * 0.14 : 0.12), Math.sin(a) * d, 0.24, 0.62, vary(col, R, 0.22), R, 0.3); }
    } else {
      API.ROCK_SMOOTH = true; const col = kind === 1 ? [0.1, 0.2, 0.11] : [0.2, 0.28, 0.2], n = kind === 1 ? 6 : 4;
      for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * 0.5, d = k ? 0.32 : 0; lump(g, Math.cos(a) * d, 0.4 - d * 0.45, Math.sin(a) * d, 0.32, 0.7, vary(col, R, 0.18), R, 0.35); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  const flat = (g) => g.index ? g.index.count : g.attributes.position.count;   // (the builder's tree shapes welded in IChunks: indexed; the plants and those made here: not)
  const same = (g, r) => { const a = g.attributes.position.array, b = r.attributes.position.array, I = g.index && g.index.array, n = flat(g); if (n !== flat(r) || r.index) return false;
    for (let k = 0; k < n; k++) { const q = (I ? I[k] : k) * 3; for (let j = 0; j < 3; j++) if (Math.abs(a[q + j] - b[k * 3 + j]) > 1e-6) return false; } return true; };
  function farLod(root, out, st) {
    st.farLod = 0;
    if (!root || LOD.tier !== 0) return;
    const ref = new Map(), mk = (key, fn) => { if (!ref.has(key)) ref.set(key, API.ownRnd(fn)); return ref.get(key); };   // (World's own numbers: the seeded race as it was)
    const KINDS = [['t0', () => plant(0, false), () => plant(0, true), FAR.tree], ['t1', () => plant(1, false), () => plant(1, true), FAR.shrub],
      ['t2', () => plant(2, false), () => plant(2, true), FAR.shrub], ['p1', () => API.btPlantGeo(1), () => API.btPlantGeo(1, true), FAR.low], ['p3', () => API.btPlantGeo(3), () => API.btPlantGeo(3, true), FAR.low]];
    const L = [];
    for (const m of root.children) {
      if (!m.isInstancedMesh || !m.instanceColor || !m.count) continue;
      const g = m.geometry, K = KINDS.find(([key, full]) => same(g, mk(key, full)));
      if (!K) continue;
      const lg = g.index ? mk(K[0] + 'lw', () => new IChunks(K[2](), null, 96).base) : mk(K[0] + 'lo', K[2]);   // (welded as the full one was: IChunks' own weldGeo)
      if (Object.keys(lg.attributes).sort().join() !== Object.keys(g.attributes).sort().join()) continue;
      const lo = API.ownRnd(() => new THREE.BufferGeometry());   // (the light buffers shared, the bounds the chunk's own)
      for (const k in lg.attributes) lo.setAttribute(k, lg.attributes[k]);
      lo.setIndex(lg.index); lo.boundingSphere = g.boundingSphere.clone(); if (g.boundingBox) lo.boundingBox = g.boundingBox.clone();
      const e = m.matrix.elements, a = m.instanceMatrix.array, xz = new Float32Array(m.count * 2); let cx = 0, cz = 0, rr = 0;
      for (let k = 0; k < m.count; k++) { const x = a[k * 16 + 12], y = a[k * 16 + 13], z = a[k * 16 + 14]; xz[k * 2] = e[0] * x + e[4] * y + e[8] * z + e[12]; xz[k * 2 + 1] = e[2] * x + e[6] * y + e[10] * z + e[14]; cx += xz[k * 2]; cz += xz[k * 2 + 1]; }
      cx /= m.count; cz /= m.count; for (let k = 0; k < m.count; k++) rr = Math.max(rr, Math.hypot(xz[k * 2] - cx, xz[k * 2 + 1] - cz));
      L.push({ m, full: g, lo, xz, cx, cz, rr, d: K[3] });
    }
    st.farLod = L.length;
    if (!L.length) return;
    const prev = out.dyn.afterCam;
    out.dyn.afterCam = (cam, car) => {
      if (prev) prev(cam, car);
      const px = cam.position.x, pz = cam.position.z;
      for (const c of L) {
        const dc = Math.hypot(c.cx - px, c.cz - pz); let near = dc < c.d - c.rr;   // (the whole chunk inside, or wholly beyond: no plant to look at)
        if (!near && dc < c.d + c.rr) { const P = c.xz, d2 = c.d * c.d; for (let k = 0; k < P.length && !near; k += 2) { const dx = P[k] - px, dz = P[k + 1] - pz; near = dx * dx + dz * dz < d2; } }
        const g = near ? c.full : c.lo; if (c.m.geometry !== g) c.m.geometry = g;
      }
    };
  }

  World.ext.chamarel = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
