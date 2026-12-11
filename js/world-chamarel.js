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
  const { GB, IChunks, TAU, box, gable, caGround, caSlope, clamp, rng, vary, vrNear } = API;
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

  /* ---- the viewpoint and the cane, after the rest of the road is built ---- */
  LOOK.extra = function ({ scen, root, out, P, excluded, matV }) {
    const G = (x, z) => caGround(x, z), dens = Math.min(1, LOD.dens != null ? LOD.dens : 1);
    const st = { views: 0, cane: 0, churches: 0 }, basalt = [0.3, 0.29, 0.28], basaltT = [0.38, 0.36, 0.34];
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
        st.churches = (st.churches || 0) + 1;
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
    farLod(root, out, st);
    out.chamarel = st;   // (what was built: the tests)
  };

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
