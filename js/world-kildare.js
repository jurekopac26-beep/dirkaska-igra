/* =========================================================================
   WORLD — Kildare, Irska (theme 'kildare'): the rallycross lap of the circuit in County Kildare north-west of Naas, among the pastures and
   the hedgerows of the plain, its own parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html).
   Its look (RB_LOOK.kildare) goes on API.rbLook; World.ext.kildare builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A5), the
   track: docs/proge/kildare.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl): the low broadleaves by the canopy map (KD_CROWNS), farther out woods and Sitka
   spruce planted in blocks (js/world-harju.js's spruce); the road's gravel (def.surf: the builder draws it); the circuit's other raceways round the lap,
   the layouts this lap leaves out (def.sk.race: OpenStreetMap), out past the barriers: the pit lane behind the pit wall along the finish
   straight, the old tarmac corners beside the gravel, the gravel crossing the south straight; the area of
   bare stones in the west (def.sk.prod); the footbridge over the lap after the start
   (def.sk.foot), the pit garages along the finish straight, the race-control tower by the line, the paddock's buildings and halls
   (def.sk.bld), the power lines on wooden poles and steel towers (def.sk.power: Sosnová's soPower, js/world-sosnova.js), the plain on the
   horizon (def.far: Riverside's rsFar); the Irish tricolour among the fans' flags (World.flagMesh's upright bands); no air show (LK.air false: a club
   circuit). Only place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { Chunks, GB, box, lerp, clamp, nrGround, nrGCol, nrLCf, nrNear, nrDist, rng, sstep } = API;
  // the text boards: place names (the county in English and in Irish, the country in both, the town and the village by the circuit, the
  // province), the start line's name (the grandstand, kdStand, has no board: the sources have none)
  const KD_BAN = [['KILDARE', '#169b62', '#fff', '#ff883e'], ['CILL DARA', '#ff883e', '#fff', '#fff'], ['START · FINISH', '#16181c', '#fff', '#169b62'], ['ÉIRE', '#169b62', '#fff', '#fff'],
    ['IRELAND', '#1d3f6e', '#fff', '#169b62'], ['NAAS', '#245a3a', '#fff', '#ff883e'], ['CARAGH', '#1d3f6e', '#fff', '#fff'], ['LEINSTER', '#245a3a', '#fff', '#169b62']];
  const KD_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const KD_SHIRTS = [[0.09, 0.61, 0.38], [0.95, 0.95, 0.93], [1.0, 0.53, 0.24], [0.12, 0.14, 0.2], [0.4, 0.42, 0.46], [0.14, 0.14, 0.16], [0.09, 0.5, 0.32], [0.2, 0.3, 0.5],
    [0.86, 0.14, 0.16], [0.9, 0.9, 0.88], [0.5, 0.42, 0.32], [0.3, 0.5, 0.75]];   // the fans' shirts: the national green, white and orange, navy, grey and black, a few others
  const IE = { up: [[0.09, 0.61, 0.38], [0.96, 0.96, 0.95], [1.0, 0.53, 0.24]] };   // the Irish flag: green, white and orange, the green at the pole (World.flagMesh's upright bands)
  const KD_POLE = [0.34, 0.26, 0.19];   // the wooden poles of the country's lines (soPower: a pole's colour)

  // the trees (LK.woods). Within 150 m of the lap only where the canopy map has them, as tall as it says: KD_CROWNS, [x, z, height, ...], the
  // 10 m cells of tools/kildare/chm.png (the mean of the 1 m canopy height map of Meta and the World Resources Institute) of 3 m and more,
  // without those on a building, a raceway, a road or a hedge under 5 m (js/world-kildare-meje.js draws the hedges); by a road (OpenStreetMap)
  // moved off it. Nearest: the belt of low trees left of the finish straight, 15-45 m behind its barrier, 3-10 m tall.
  // Farther out by the builder's land cover (0 open, 1 the woods, 2 the fields, 3 built-up): p, the chance of a tree on a spot of each; none on
  // the open ground: the sources have no single trees there
  const KD_CROWNS = [
    7, -66, 8, 17, -46, 5, 27, -27, 4, 5, -75, 9, 15, -55, 4, 25, -35, 5, 35, -15, 5, 15, -65, 7, 35, -25, 4, 15, -75, 10, 45, -5, 4, 45, -15, 4,
    25, -65, 3, 25, -75, 8, 25, -85, 3, 35, -75, 4, -55, 165, 8, 35, -85, 5, -65, 165, 6, 45, -85, 4, 95, 35, 5, 45, -95, 3, 95, 25, 7, 55, -75, 4,
    95, 15, 3, 45, -105, 3, 5, -205, 6, 55, -85, 3, 105, 55, 6, 105, 45, 8, 105, 65, 6, 105, 35, 7, -45, -325, 6, 105, 25, 6, 105, 15, 4, 115, 55, 8,
    115, 45, 8, 115, 65, 8, 115, 35, 4, 113, 74, 5, -82, -355, 3, 115, 15, 4, -75, -355, 5, 115, 5, 4, 15, -265, 5, 125, 55, 7, -65, -355, 4,
    125, 45, 7, 125, 65, 5, 125, 35, 4, 125, 75, 5, 125, 25, 3, -125, 175, 3, 125, 85, 3, -75, -365, 4, -65, -365, 3, 135, 55, 7, 135, 45, 9,
    135, 65, 3, 135, 35, 3, -165, 145, 4, 145, 75, 4, 145, 125, 6, 155, 105, 5, 155, 115, 3];
  // unit trees, height 1 (question 689, the trees in more detail). 0 the ash of Kildare's hedgerows (half of the trees in the county's hedges,
  // docs/proge/kildare-raziskava.md): a slim trunk, rising boughs and a light, domed crown with gaps in it; 1 the hawthorn, a bush with its crown
  // from the ground up; 2 the ash far from the road. A crown is a clump of twigs on the end of each bough: a dark heart of leaves and cards of
  // leafy twigs standing out of it, cut out along their leaves (the atlas, kdAtlasPix), lit as one round crown, dark at the bottom and inside.
  // The sources give the trees' places and heights; the kind of each tree and the crowns' shape are assumed
  const KD_LU = (q, u, v) => [(q * 256 + 4 + u * 248) / KD_A, (132 + v * 248) / KD_A];   // (the atlas: a place in the cell q of the leaves)
  const KD_PL = [1008 / 1024, 1008 / 1024];   // (its plain patch: faces with a colour of their own only)
  const kdLow = (n) => { if (n[1] <= 0.78) return n; const k = 0.6258 / (Math.hypot(n[0], n[2]) || 1); return [n[0] * k, 0.78, n[2] * k]; };   // (the seasons paint a face that looks straight up as ground)
  const kdUnit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, kdCrs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // a card of leaves: its middle, its plane's direction, half its size, the atlas cell, how it is turned (R), the colour at a corner (col), the normal at a corner (nor)
  function kdCard(g, c, n, s, q, R, col, nor) {
    const u = kdUnit(kdCrs(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = kdCrs(n, u), t = R() * 6.283, ca = Math.cos(t) * s, sa = Math.sin(t) * s, m = R() < 0.5;
    const V = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = a * ca - b * sa, r = a * sa + b * ca; return [c[0] + u[0] * p + v[0] * r, c[1] + u[1] * p + v[1] * r, c[2] + u[2] * p + v[2] * r]; });
    const U = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => KD_LU(q, m ? 1 - a : a, b)), N = V.map(nor), C = V.map(col);
    g.triN(V[0], V[1], V[2], N[0], N[1], N[2], C[0], C[1], C[2], U[0], U[1], U[2]); g.triN(V[0], V[2], V[3], N[0], N[2], N[3], C[0], C[2], C[3], U[0], U[2], U[3]);
  }
  const KD_HEART = [];   // (how many corners of each tree are its trunk, boughs and hearts)
  // a mesh whose shadow is drawn from the first n corners of its shape only (the shadow pass comes before the picture and asks nothing: the range
  // is set back after each drawing)
  // kol(d): how many corners the picture takes with the camera d metres from the mesh's ball
  function kdPrvi(m, n, kol) {
    const g = m.geometry, all = g.index ? g.index.count : g.attributes.position.count; if (!g.boundingSphere) g.computeBoundingSphere();
    const s = g.boundingSphere, x = m.position.x + s.center.x, z = m.position.z + s.center.z; g.setDrawRange(0, Math.min(n, all));
    m.onBeforeRender = (R, sc, cam) => { const e = cam.matrixWorld.elements; g.setDrawRange(0, Math.min(all, kol(Math.max(0, Math.hypot(e[12] - x, e[14] - z) - s.radius), all))); };
    m.onAfterRender = () => g.setDrawRange(0, n);
  }
  // a shape's triangles put in order, the largest first; how many corners those of at least a m2 have
  function kdPoVelikosti(g, a) {
    const p = g.attributes.position.array, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.length / 3, L = [];
    for (let k = 0; k < n; k += 3) { const [A, B, C] = [0, 1, 2].map(e => (ix ? ix[k + e] : k + e) * 3), c = kdCrs([p[B] - p[A], p[B + 1] - p[A + 1], p[B + 2] - p[A + 2]], [p[C] - p[A], p[C + 1] - p[A + 1], p[C + 2] - p[A + 2]]); L.push([Math.hypot(...c) / 2, A / 3, B / 3, C / 3]); }
    L.sort((x, y) => y[0] - x[0]); g.setIndex([].concat(...L.map(t => t.slice(1)))); return L.filter(t => t[0] >= a).length * 3;
  }
  function kdTreeGeo(kind) {
    const g = new GB(true), R = rng(640 + kind), tier = API.LOD.tier, BARK = [0.42, 0.39, 0.33], LEAF = kind === 1 ? [0.33, 0.52, 0.19] : [0.4, 0.6, 0.25];
    const at = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const limb = (a, b, r0, r1, n) => {
      const d = kdUnit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = kdUnit(kdCrs(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = kdCrs(d, u), dir = (t) => [0, 1, 2].map(e => u[e] * Math.cos(t) + v[e] * Math.sin(t)), c1 = BARK.map(q => q * 0.7);
      for (let k = 0; k < n; k++) {
        const p = dir(k / n * 6.2832), q = dir((k + 1) / n * 6.2832), A = at(a, p, r0), B = at(a, q, r0), C = at(b, q, r1), E = at(b, p, r1), np = kdLow(p), nq = kdLow(q);
        g.triON(A, B, C, np, nq, nq, at(a, d, 0.01), BARK, BARK, c1, KD_PL, KD_PL, KD_PL); g.triON(A, C, E, np, nq, np, at(a, d, 0.01), BARK, c1, c1, KD_PL, KD_PL, KD_PL);
      }
    };
    // the clumps: x, y, z, their radius
    const L = [[[0, 0.79, 0.02, 0.2], [0.2, 0.66, 0.1, 0.19], [-0.19, 0.68, -0.07, 0.19], [0.05, 0.62, -0.24, 0.18], [-0.07, 0.6, 0.24, 0.18], [0.29, 0.46, -0.09, 0.14], [-0.28, 0.46, 0.12, 0.15], [0.02, 0.5, 0, 0.17]],
      [[-0.12, 0.6, 0.02, 0.28], [0.2, 0.48, 0.13, 0.25], [0.07, 0.42, -0.25, 0.23], [-0.24, 0.32, 0.17, 0.21], [0.28, 0.24, -0.08, 0.18]],
      [[0, 0.74, 0, 0.25], [0.19, 0.53, 0.11, 0.23], [-0.18, 0.55, -0.12, 0.23]]][kind];
    const f = [0.01, kind === 1 ? 0.1 : 0.32, -0.01], top = [0, kind === 1 ? 0.4 : 0.5, 0], round = (p) => kdLow(kdUnit([p[0], (p[1] - top[1]) * 0.9 + 0.12, p[2]]));
    limb([0, -0.03, 0], f, 0.026, 0.02, kind === 2 || tier < 1 ? 3 : 5);
    for (const [x, y, z, r] of L) limb(f, [x * 0.8, y - r * 0.25, z * 0.8], 0.013, 0.005, 3);
    // how light a place in the crown is: more towards the top and the outside of its clump
    const lit = (p, c) => { const o = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) / c[3], h = clamp((p[1] - 0.2) / 0.75, 0, 1); return (0.5 + 0.34 * h + 0.2 * clamp(o - 0.35, 0, 1)) * (0.84 + 0.3 * clamp((p[1] - c[1]) / c[3] * 0.5 + 0.5, 0, 1)); };
    const P = kdIco(), nc = [[6, 8, 9], [8, 11, 12], [4, 6, 7]][kind][tier];
    // (the hearts of all the clumps before the twigs: the shadow is drawn from the first part only, kdPrvi)
    const hues = L.map(() => 0.94 + R() * 0.12), tints = hues.map(hue => (k) => [LEAF[0] * k * hue, LEAF[1] * k, LEAF[2] * k * (2 - hue)]);
    L.forEach((c, j) => {
      const [x, y, z, r] = c, tint = tints[j];
      // the heart: leaves with no gaps, dark
      for (const T of P.f) {
        const V = T.map(i => { const p = P.p[i]; return [x + p[0] * r * 0.74, y + p[1] * r * 0.66, z + p[2] * r * 0.74]; }), N = V.map(round), C = V.map(p => tint(0.3 + 0.42 * clamp((p[1] - y) / r * 0.5 + 0.5, 0, 1) * lit(p, c) / 0.8));
        g.triON(V[0], V[1], V[2], N[0], N[1], N[2], [x, y, z], C[0], C[1], C[2], KD_LU(3, 0.1, 0.15), KD_LU(3, 0.62, 0.2), KD_LU(3, 0.35, 0.72));
      }
    });
    KD_HEART[kind] = g.P.length / 3;
    // the twigs: round the clump, most of them on its upper side; every clump's odd ones first, so that a tree far off can be drawn without the rest
    for (const i of Array.from({ length: nc }, (_, k) => k).sort((a, b) => (a & 1) - (b & 1) || a - b)) {
      L.forEach((c, j) => {
        const [x, y, z, r] = c, tint = tints[j];
        const v = 1 - 1.62 * (i + 0.5) / nc, t = i * 2.39996 + R() * 0.5 + x * 9, w = Math.sqrt(Math.max(0, 1 - v * v)), o = [Math.cos(t) * w, v, Math.sin(t) * w], d = r * (0.66 + R() * 0.24);
        const p = [x + o[0] * d, y + o[1] * d * 0.92, z + o[2] * d], n = kdUnit([o[0] * 0.8 + (R() - 0.5) * 1.2, o[1] * 0.7 + 0.35 + (R() - 0.5) * 0.8, o[2] * 0.8 + (R() - 0.5) * 1.2]), k = 0.94 + R() * 0.2;
        kdCard(g, p, n, r * (0.56 + R() * 0.16), kind === 1 ? 2 : i & 1, R, (e) => tint(k * lit(e, c)), round);
      });
    }
    const geo = g.geometry(), A = geo.attributes.position; let h = 0; for (let i = 0; i < A.count; i++) h = Math.max(h, A.getY(i));
    for (let i = 0; i < A.count; i++) if (A.getY(i) > 0) A.setY(i, A.getY(i) / h);   // (its top is at the height the source gives)
    geo.computeBoundingSphere(); geo.computeBoundingBox(); geo.userData.treeH = KD_TH[kind];
    return geo;
  }
  const KD_TH = [0.978, 0.794, 0.803];   // (the heights the shared thinning reckons with, those of the shapes before: the same trees stand)
  let kdIcoC = null;
  function kdIco() {   // a ball of 20 faces
    if (kdIcoC) return kdIcoC; const t = 1.618034, p = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(kdUnit);
    return (kdIcoC = { p, f: [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]] });
  }
  // the leaves' material: cut out along them, lit alike on both sides of a card, a slight sway at the top in the wind
  function kdLeafMat(map, W, key) {
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = W; sh.uniforms.uKdZ = kdZima;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.21 + instanceMatrix[3].z * 0.17, wK = position.y * position.y * 0.011;\ntransformed.x += wK * sin(uWind * 1.1 + wPh + position.z * 5.0);\ntransformed.z += wK * 0.8 * sin(uWind * 0.87 + wPh * 1.3 + position.x * 5.0);\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront')
        .replace('#include <common>', '#include <common>\nuniform float uKdZ;')   // (winter: snow on the leaves, not on the bark)
        .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 q = diffuseColor.rgb; diffuseColor.rgb = mix(q, vec3(0.80, 0.85, 0.90) * clamp(0.42 + dot(q, vec3(0.5, 1.3, 0.3)), 0.0, 1.0), uKdZ * 0.8 * clamp((q.g - max(q.r, q.b)) * 14.0, 0.0, 1.0)); }');
    };
    mat.customProgramCacheKey = () => key || 'kdLeaf';
    return mat;
  }
  const KD_WOODS = {
    n: 2, geo: (k) => (k < 3 ? kdStub() : API.hjTreeGeo(0, true)), cr: [0.4, 0.36], p: [0, 0.9, 0.006, 0.02],
    near: 150, at(R) {
      const out = [];
      for (let k = 0; k < KD_CROWNS.length; k += 3) {
        const x = KD_CROWNS[k], z = KD_CROWNS[k + 1], h = KD_CROWNS[k + 2], low = h < 5;   // (low growth: two bushes to a cell)
        for (let q = low ? 2 : 1; q > 0; q--) {
          const t = h * (1.02 + R() * 0.2), off = low ? (q === 2 ? 2.2 : -2.2) : 0, bush = low && nrDist(x, z) <= 65;   // (a crown's top stands over its mean)
          out.push([x + off + (R() - 0.5) * 2.4, z - off * 0.6 + (R() - 0.5) * 2.4, bush ? 1 : 0, t, low ? 4.6 + R() * 1.6 : t * (0.95 + R() * 0.25)]);
        }
      }
      if (KD_DR) for (const t of out) KD_DR.key.set(t[0] + '|' + t[1], t);
      return out;
    },
    skip(x, z) {   // (true: the builder leaves this one out, it is planted below)
      const D = KD_DR; if (!D) return false; const k = D.key.get(x + '|' + z), t = k ? [k[2], k[3], k[4]] : D.t; if (!t || (!k && t[0] === 1)) return false;
      D.L.push([x, z, t[0], t[1], t[2]]); return true;
    },
    // the trees, then the ground's colours once more (whatever asked for one before had it without the crowns' shade), then the grass in those colours
    done() { const D = KD_DR; KD_DR = null; if (D) API.ownRnd(() => { kdDrevesa(D); API.NR.G.col.fill(NaN); kdTrava(D.o, D.map); }); if (D) kdKoren = D.o.root; },
    pick(cl, R, far, x, z) {   // (beyond 150 m: the woods broadleaf, the Sitka spruce planted in blocks of their own, the noise)
      const P = API.NR, r = R(), r2 = R(); let sp, h;
      if (cl === 1) { const blk = P.n1(x * 0.6 + 260, z * 0.6 - 410); sp = blk < 0.3 && r > 0.1 ? 1 : 0; h = sp === 0 ? 13 + r2 * 8 : 15 + r2 * 7; }
      else if (cl === 3) { sp = 0; h = 8 + r2 * 6; }
      else { sp = r < 0.92 ? 0 : 1; h = sp === 0 ? 9 + r2 * 7 : 11 + r2 * 6; }
      if (far) h *= 1.08;
      const t = [sp, h, h * (sp === 0 ? 0.9 + r2 * 0.25 : 0.46 + r2 * 0.12)]; if (KD_DR) KD_DR.t = t;
      return t;
    },
  };
  // The trees stand where the shared builder would put them, by its draws (KD_WOODS.at and pick); it asks before each whether to leave the place
  // out (skip) and here they are taken over, to be planted at its end (done) with leaves of their own. The Sitka spruce far out stay the builder's
  let KD_DR = null;
  function kdDrevesa(D) {
    const { o, map, L } = D, tier = API.LOD.tier, W = o.out.dyn.wind || (o.out.dyn.wind = { value: 0 }), R = rng(9041), mat = kdLeafMat(map, W), grp = new THREE.Group(); grp.name = 'kdDrevesa'; o.root.add(grp);
    const near = [0, 1].map(k => new API.IChunks(kdTreeGeo(k), mat, 64)), far = new API.IChunks(kdTreeGeo(2), mat, 192);
    for (const [x, z, sp, h, w] of L) {
      const t = 0.88 + R() * 0.24, c = [t * (0.95 + R() * 0.1), t, t * (0.92 + R() * 0.12)], a = R() * 6.283, d = nrDist(x, z);
      (sp === 1 ? near[1] : d <= 70 ? near[0] : far).add(x, nrGround(x, z) - 0.1, z, a, w, h, c); API.nrShade(x, z, w * KD_WOODS.cr[sp], 1);   // (none where add has just left the tree out)
    }
    near.forEach((t, k) => { const n = grp.children.length; t.addTo(grp, tier > 0); if (tier > 0) for (const m of grp.children.slice(n)) kdPrvi(m, KD_HEART[k], (d, all) => (d < 45 ? all : KD_HEART[k] + Math.round((all - KD_HEART[k]) / 12) * 6)); });   // (the shadow: the trunk and the crown's hearts)
    far.addTo(grp, false);
    return L.length;
  }
  const kdStub = () => { const g = new GB(); g.tri([0, 0, 0], [0.01, 0, 0], [0, 0.01, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]); const q = g.geometry(); q.userData.treeH = 0; return q; };   // (the builder's own shapes for them, never planted)

  // a box of five faces (no bottom) from its corners V(i, j, k): i along, j up, k across, each 0 or 1; pic on its four sides
  function kdBox(g, V, col, pic) {
    const a = V(0, 0, 0), b = V(1, 1, 1), J = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q = (c, d, e, f, m) => g.quadO(c, d, e, f, col, J, m || KD_H.plain);
    for (const k of [0, 1]) { q(V(0, 0, k), V(1, 0, k), V(1, 1, k), V(0, 1, k), pic); q(V(k, 0, 0), V(k, 0, 1), V(k, 1, 1), V(k, 1, 0), pic); }
    q(V(0, 1, 0), V(1, 1, 0), V(1, 1, 1), V(0, 1, 1));
  }
  let kdLit = 0;   // (every window in a cell of the texture of its own, so that Render's litWindows lights some of them in the evening, not all or none)
  const kdPane = (pic) => { kdLit = (kdLit + 1) % 97; return pic.map(([u, v]) => [u + kdLit, v]); };

  // a building on its outline (L by W, the ridge along L, h up to the ridge) in the atlas' pictures (g: the buildings' own mesh; question 689). The
  // houses as the National Inventory of Architectural Heritage records the county's single-storey ones (docs/proge/kildare.md): a gable-ended
  // slate roof, rendered walls, stone sills, a stack of yellow brick or render on the gable; with white frames, a coloured door, gutters,
  // downpipes and a concrete path. A shed (under 30 m2): rendered, its roof in sheets, a roller door. A hall (hall): ribbed sheets, roller doors,
  // a strip of glass under the eaves. OpenStreetMap has the outlines only (no roof, no door, no colour but for the tower and the hall by the
  // finish straight), so all this is assumed by the building's size and use. no: its number, for what differs from house to house
  function kdHouse(g, x, y, z, L, W, rot, h, wc, rc, hall, no) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (a, u, b) => [x + a * c - b * s, y + u, z + a * s + b * c], A = L / 2, B = W / 2, I = P(0, 1, 0), mul = (v, k) => v.map(q => q * k);
    const shed = !hall && L * W < 30, rise = hall ? Math.min(0.9, W * 0.22) : shed ? Math.min(h * 0.3, W * 0.22) : Math.min(h - 2.5, W * 0.4), ev = h - rise;
    const ov = hall ? 0.25 : 0.14, og = hall ? 0.25 : 0.1, dw = 0.06, yo = ev - ov * rise / B, WHITE = [0.97, 0.97, 0.95], STN = [0.64, 0.64, 0.62], PIPE = [0.14, 0.14, 0.15];
    const T = API.T, i = T.nearestIdx(x, z), f = (T.px[i] - x) * -s + (T.pz[i] - z) * c > 0 ? 1 : 0, sg = (k) => k % 2 ? 1 : -1;   // (the doors on the long side that faces the lap)
    const q4 = (a, b, e, d, col, pic, J) => g.quadO(a, b, e, d, col, J || I, pic || KD_H.plain), bx = (a0, a1, u0, u1, b0, b1, col, pic) => kdBox(g, (i, j, k) => P(i ? a1 : a0, j ? u1 : u0, k ? b1 : b0), col, pic);
    // on the wall k (0 / 1 the long sides, 2 / 3 the gable ends): a piece of it, out m before it; a box standing d m out of it
    const wall = (k, a0, a1, u0, u1, col, out, pic) => { const q = k < 2 ? (a, u) => P(a, u, sg(k) * (B + out)) : (b, u) => P(sg(k) * (A + out), u, b); q4(q(a0, u0), q(a1, u0), q(a1, u1), q(a0, u1), col, pic); };
    const proud = (k, m, w, u0, u1, d, col) => { if (k < 2) bx(m - w / 2, m + w / 2, u0, u1, sg(k) * B, sg(k) * (B + d), col); else bx(sg(k) * A, sg(k) * (A + d), u0, u1, m - w / 2, m + w / 2, col); };
    for (let k = 0; k < 4; k++) {
      const H = k < 2 ? A : B, n = Math.max(1, Math.round(2 * H / 2.4)), r0 = no * 3.7 + k * 5.3; wall(k, -H, H, -0.4, hall ? 0.4 : 0.2, [0.42, 0.42, 0.41], 0.03);
      if (hall) for (let j = 0; j < n; j++) wall(k, lerp(-H, H, j / n), lerp(-H, H, (j + 1) / n), 0.4, ev - dw, mul(wc, 1.15), 0, KD_H.rib);
      else wall(k, -H, H, 0.2, ev - dw, wc, 0, kdRend(r0, r0 + 2 * H, 0, k < 2 ? 1 : 0.84));
    }
    for (const e of [-1, 1]) {
      const r0 = no * 3.7 + (e > 0 ? 3 : 2) * 5.3, uv = (b, v) => [(r0 + b) * 64 / KD_A, (830 - 188 * v) / KD_A];
      if (hall) g.triO(P(e * A, ev - dw, -B), P(e * A, ev - dw, B), P(e * A, h - dw, 0), wc, I, wc, wc, ...KD_H.plain);   // the gable (dw under the slope, else its edge shows through it)
      else g.triO(P(e * A, ev - dw, -B), P(e * A, ev - dw, B), P(e * A, h - dw, 0), wc, I, wc, wc, uv(0, 0.3), uv(W, 0.3), uv(B, 0.8));
      const dn = (p, k) => [p[0], p[1] - k, p[2]], a0 = -A - og, a1 = A + og, S = (a, t) => P(a, lerp(h, yo, t), e * (B + ov) * t), len = Math.hypot(B + ov, h - yo), sheet = hall || shed, n = sheet ? Math.max(2, Math.round((a1 - a0) / 2.4)) : 1, r1 = no * 2.3 + (e > 0 ? 4 : 0);
      for (let j = 0; j < n; j++) { const p = lerp(a0, a1, j / n), q = lerp(a0, a1, (j + 1) / n); q4(S(p, 1), S(q, 1), S(q, 0), S(p, 0), mul(rc, sheet ? 1.15 : 1.3), sheet ? KD_H.rib : kdSlate(r1, r1 + q - p, len)); }
      const TR = hall ? mul(rc, 0.7) : WHITE, fd = hall ? 0.22 : 0.17; q4(S(a0, 1), S(a1, 1), dn(S(a1, 1), fd), dn(S(a0, 1), fd), TR);   // its fascia, its boards up the gables, the gutter
      for (const a of [a0, a1]) q4(S(a, 0), S(a, 1), dn(S(a, 1), fd), dn(S(a, 0), fd), TR);
      bx(a0, a1, yo - 0.11, yo, e * (B + ov), e * (B + ov + 0.11), PIPE);
    }
    bx(-A - og, A + og, h - 0.06, h + 0.07, -0.12, 0.12, mul(rc, 0.95));   // the ridge
    if (hall) {
      const n = Math.max(2, Math.floor(L / 10)), dh = Math.min(4.2, ev - 0.5), m = Math.max(1, Math.round((L - 2) / 2.4));
      for (let j = 0; j < n; j++) { const a = lerp(-A, A, (j + 0.5) / n); wall(f, a - 2.15, a + 2.15, -0.1, dh + 0.15, [0.34, 0.36, 0.37], 0.03); wall(f, a - 2, a + 2, 0, dh, [0.62, 0.67, 0.7], 0.06, KD_H.roll); }
      if (ev > 5.5) for (const k of [0, 1]) for (let j = 0; j < m; j++) wall(k, lerp(1 - A, A - 1, j / m), lerp(1 - A, A - 1, (j + 1) / m), ev - 1.25, ev - 0.35, WHITE, 0.05, kdPane(KD_H.glass));
      wall(3, -0.62, 0.62, 0, 2.2, WHITE, 0.03); wall(3, -0.5, 0.5, 0, 2.08, [0.42, 0.48, 0.5], 0.06, KD_H.door); return;
    }
    const top = Math.min(2.1, ev - 0.25), DOOR = [[0.12, 0.36, 0.26], [0.52, 0.13, 0.11], [0.15, 0.26, 0.44]][no % 3], pic = no % 2 ? KD_H.sash : KD_H.win;
    if (shed) { const w = Math.min(2.4, L * 0.5); wall(f, -w / 2 - 0.1, w / 2 + 0.1, -0.1, top + 0.1, WHITE, 0.02); wall(f, -w / 2, w / 2, 0, top, [0.36, 0.5, 0.44], 0.045, KD_H.roll); return; }
    const win = (k, m, w, u0) => { wall(k, m - w / 2 - 0.1, m + w / 2 + 0.1, u0 - 0.04, top + 0.1, mul(wc, 1.1), 0.02); wall(k, m - w / 2, m + w / 2, u0, top, WHITE, 0.045, kdPane(pic)); proud(k, m, w + 0.26, u0 - 0.12, u0 - 0.02, 0.15, STN); };
    const n = Math.max(1, Math.floor(L / 2.9)), dj = Math.floor(n / 2);
    for (let j = 0; j < n; j++) {
      const m = lerp(-A, A, (j + 0.5) / n); win(1 - f, m, 1.05, 1.02);
      if (j !== dj) win(f, m, 1.25, 0.92); else { wall(f, m - 0.66, m + 0.66, -0.1, top + 0.14, WHITE, 0.02); wall(f, m - 0.5, m + 0.5, 0.1, top, DOOR, 0.045, KD_H.door); proud(f, m, 1.5, -0.3, 0.1, 0.55, STN); }
    }
    for (const k of [2, 3]) win(k, B * 0.4, 0.95, 1.02);
    for (const e of L > 11 ? [-1, 1] : [1]) {   // the stacks inside the gables, their caps and clay pots
      const a = e * (A - 0.4), br = no % 2; bx(a - 0.28, a + 0.28, h - 0.9, h + 0.7, -0.45, 0.45, br ? [0.9, 0.76, 0.52] : wc, br ? KD_H.brick : kdRend(no, no + 1, 0.3, 0.8));
      bx(a - 0.36, a + 0.36, h + 0.7, h + 0.82, -0.53, 0.53, STN); for (const b of [-0.2, 0.2]) bx(a - 0.1, a + 0.1, h + 0.82, h + 1.15, b - 0.1, b + 0.1, [0.62, 0.36, 0.26]);
    }
    for (const e of [-1, 1]) { const a = e * (A - 0.14), b = sg(f) * B; bx(a - 0.045, a + 0.045, -0.2, yo - 0.08, b, b + sg(f) * 0.1, PIPE); }   // the downpipes
    const G = (a, b) => { const p = P(a, 0, b); return [p[0], nrGround(p[0], p[2]) + 0.05, p[2]]; }, J = P(0, -60, 0), o = 0.85, CON = [0.6, 0.6, 0.57], m = Math.ceil(L / 3), at = (j) => lerp(-A - o, A + o, j / m);
    for (const e of [-1, 1]) { for (let j = 0; j < m; j++) q4(G(at(j), e * B), G(at(j + 1), e * B), G(at(j + 1), e * (B + o)), G(at(j), e * (B + o)), CON, null, J); q4(G(e * A, -B), G(e * A, B), G(e * (A + o), B), G(e * (A + o), -B), CON, null, J); }   // the path round it
    { const DK = [0.27, 0.27, 0.26], up = (p) => [p[0], p[1] + 0.02, p[2]];   // (third round: damp and shade where it meets the wall)
      for (const e of [-1, 1]) { for (let j = 0; j < m; j++) { const a0 = clamp(at(j), -A, A), a1 = clamp(at(j + 1), -A, A); q4(up(G(a0, e * B)), up(G(a1, e * B)), up(G(a1, e * (B + 0.22))), up(G(a0, e * (B + 0.22))), DK, null, J); } q4(up(G(e * A, -B)), up(G(e * A, B)), up(G(e * (A + 0.22), B)), up(G(e * (A + 0.22), -B)), DK, null, J); } }
  }

  // the race-control tower on its own outline (OpenStreetMap way 88611275: 13 m by 6.4 m, its north end rounded, a step in by the line; four
  // floors, a flat roof): white render on a plinth, a row of windows on every floor, the top one glazed all round (its look, windows and
  // colours are estimates), the green lip round the roof
  const KD_TOWER = [-27, 0.8, -30.3, -8.3, -30.3, -10.4, -29, -12.3, -27.3, -12.7, -24.9, -11.7, -23.4, -8, -21.9, -3.8, -23.8, -3.2, -22.9, -0.8];
  function kdTower(g, y, h, GREEN) {
    const n = KD_TOWER.length / 2; let cx = 0, cz = 0; for (let k = 0; k < n; k++) { cx += KD_TOWER[2 * k] / n; cz += KD_TOWER[2 * k + 1] / n; }
    const V = (k, out, u) => { const x = KD_TOWER[2 * (k % n)], z = KD_TOWER[2 * (k % n) + 1], q = 1 + out / Math.hypot(x - cx, z - cz); return [cx + (x - cx) * q, y + u, cz + (z - cz) * q]; };
    const WALL = [0.98, 0.98, 0.96], RF = [0.4, 0.41, 0.43], SH = [0.62, 0.63, 0.62], WH = [1, 1, 1], fl = h / 4, I = [cx, y + h / 2, cz], LOW = [cx, y - 60, cz];
    for (let k = 0; k < n; k++) {
      const side = (out, u0, u1, col, pic) => g.quadO(V(k, out, u0), V(k + 1, out, u0), V(k + 1, out, u1), V(k, out, u1), col, I, pic || KD_H.plain);
      const flat = (o0, o1, u, col) => g.quadO(V(k, o0, u), V(k + 1, o0, u), V(k + 1, o1, u), V(k, o1, u), col, LOW, KD_H.plain);
      const a = V(k, 0, 0), b = V(k + 1, 0, 0), l = Math.hypot(b[0] - a[0], b[2] - a[2]), m = Math.max(1, Math.round(l / 1.6)), r0 = k * 6.1;
      side(0.04, -0.4, 0.35, [0.42, 0.42, 0.41]);
      for (let f = 0; f < 4; f++) {
        const e = f === 3 ? 0.03 : 0.14, u0 = f * fl + (f === 3 ? 0.7 : 1), u1 = f * fl + (f === 3 ? 2.95 : 2.45); side(0, f ? f * fl : -0.4, (f + 1) * fl, WALL, kdRend(r0 + f * 2.3, r0 + f * 2.3 + l, f ? 0.24 : 0, 0.84));
        const q = (t, u, o) => { const p = V(k, o, u), r = V(k + 1, o, u); return [lerp(p[0], r[0], t), p[1], lerp(p[2], r[2], t)]; };
        for (let j = 0; j < m; j++) { g.quadO(q((j + e) / m, u0, 0.05), q((j + 1 - e) / m, u0, 0.05), q((j + 1 - e) / m, u1, 0.05), q((j + e) / m, u1, 0.05), WH, I, kdPane(KD_H.glass));
          if (f < 3) kdBox(g, (i, h1, d) => q((j + (i ? 1.05 - e : e - 0.05)) / m, h1 ? u0 : u0 - 0.1, d ? 0.16 : 0), SH); }
        if (f) { side(0.09, f * fl - 0.1, f * fl + 0.1, SH); flat(0.09, 0, f * fl + 0.1, SH); }   // (the edge of each floor, the sills)
      }
      side(0.3, h - 0.02, h + 0.34, GREEN); flat(0.3, -0.1, h + 0.34, GREEN);
      g.quadO(V(k, -0.1, h + 0.34), V(k + 1, -0.1, h + 0.34), V(k + 1, -0.1, h), V(k, -0.1, h), GREEN.map(v => v * 0.8), V(k, 3, h + 0.1), KD_H.plain);
      g.triO([cx, y + h, cz], V(k, -0.1, h), V(k + 1, -0.1, h), RF, LOW, RF, RF, ...KD_H.plain);
    }
  }

  // the doors and windows of the hall by the finish straight, a lip round its flat roof (one floor: OpenStreetMap way 88611304; its walls and
  // roof on the outline: js/world-realizem15.js, the same corners): a window every 3.2 m, the door in the middle of its longest side
  const KD_HALL = [-61.8, -73.5, -50.3, -47.5, -62.6, -42.1, -68.4, -55.2, -64.6, -56.8, -67.5, -63.4, -81, -57.5, -83.8, -63.8];
  function kdHall(g, gG) {
    const n = KD_HALL.length / 2, X = (k) => KD_HALL[2 * (k % n)], Z = (k) => KD_HALL[2 * (k % n) + 1]; let hi = -1e9, lo = 1e9, ar = 0, lk = 0, lm = 0;
    for (let k = 0; k < n; k++) { const u = nrGround(X(k), Z(k)), l = Math.hypot(X(k + 1) - X(k), Z(k + 1) - Z(k)); hi = Math.max(hi, u); lo = Math.min(lo, u); ar += X(k) * Z(k + 1) - X(k + 1) * Z(k); if (l > lm) { lm = l; lk = k; } }
    const WALL = [0.94, 0.92, 0.86], WHITE = [0.97, 0.97, 0.95], TRIM = [0.8, 0.79, 0.74], STN = [0.64, 0.64, 0.62], LIP = [0.3, 0.33, 0.32], top = hi + 4.5, sd = ar > 0 ? 1 : -1, LOW = [X(0), lo - 60, Z(0)];
    for (let k = 0; k < n; k++) {
      const l = Math.hypot(X(k + 1) - X(k), Z(k + 1) - Z(k)), ux = (X(k + 1) - X(k)) / l, uz = (Z(k + 1) - Z(k)) / l, nx = uz * sd, nz = -ux * sd, m = Math.max(1, Math.floor(l / 3.2));
      const q = (a, u, o) => [X(k) + ux * a + nx * o, u, Z(k) + uz * a + nz * o], J = q(l / 2, hi + 2, -1);
      const face = (a0, a1, u0, u1, o, col, pic) => g.quadO(q(a0, u0, o), q(a1, u0, o), q(a1, u1, o), q(a0, u1, o), col, J, pic || KD_H.plain);
      face(0, l, lo - 0.2, top, 0.03, WALL, kdRend(k * 5.3, k * 5.3 + l, 0, 1)); face(0, l, lo - 0.2, hi + 0.25, 0.06, [0.42, 0.42, 0.41]);
      for (let j = 0; j < m; j++) {
        const a = (j + 0.5) * l / m, d = k === lk && j === m >> 1, w = d ? 0.95 : 0.75, u0 = hi + (d ? 0.02 : 1), u1 = hi + 2.3; face(a - w - 0.12, a + w + 0.12, u0, u1 + 0.12, 0.06, TRIM);   // (a double door in the longest wall)
        if (d) for (const e of [-1, 0]) face(a + e * w, a + (e + 1) * w, u0, u1, 0.09, [0.3, 0.42, 0.37], KD_H.door);
        else { face(a - w, a + w, u0, u1, 0.09, WHITE, kdPane(j % 2 ? KD_H.sash : KD_H.win)); kdBox(g, (i, h, o) => q(a + (i ? 1 : -1) * (w + 0.14), h ? u0 : u0 - 0.1, o ? 0.2 : 0), STN); }
      }
      { const DK = [0.2, 0.2, 0.18], MD = [0.52, 0.51, 0.47], G = (a, o) => { const p = q(a, 0, o); return [p[0], nrGround(p[0], p[2]) + 0.05, p[2]]; }, mm = Math.max(1, Math.ceil(l / 3));   // (third round: gravel at its foot, dark by the wall; downpipes)
        for (let j = 0; j < mm; j++) { const a0 = l * j / mm, a1 = l * (j + 1) / mm; gG.quadUp(G(a0, 0), G(a1, 0), G(a1, 0.8), G(a0, 0.8), [DK, DK, MD, MD]); }
        for (const a of l > 12 ? [0.3, l / 2 + 1.6, l - 0.3] : [0.3]) kdBox(g, (i, h, o) => q(a + (i ? 0.055 : -0.055), h ? top - 0.28 : lo - 0.1, o ? 0.17 : 0.04), LIP); }
      kdBox(g, (i, h, o) => q(i ? l + 0.12 : -0.12, h ? top + 0.12 : top - 0.28, o ? 0.12 : -0.2), LIP);   // the roof's edge
    }
  }

  // the buildings (def.sk.bld: OpenStreetMap outlines as boxes [x, z, length, width, angle, height, kind]): the pit garages in a long row,
  // their roller doors and a concrete apron to the pit lane, a green fascia under the roof's lip, the roof in sheets; the race-control tower by
  // the line (kdTower); the halls and big sheds in grey-green cladding, the paddock's other buildings white or cream render under a dark roof
  // (kdHouse; over 260 m2 a shed, not a house: OpenStreetMap)
  // the garages' ends and roof (third round, seen from the camera behind the car at 850 to 1000 m): ribbed sheets on both ends and the back, in
  // each end a door under a lamp and a window; downpipes at the corners and along the back; every fourth sheet of the roof a translucent one, a
  // turning vent between them, rust and dirt washed down from the ridge side; a strip of gravel at the walls' foot, dark right by the wall.
  // All of it assumed (OpenStreetMap has the outline only). Nothing on the doors' side: the game's boards hang there (kdPitGar)
  function kdGarEnds(gs, g, { x, y, z, L, W, h, c, s, sd }) {
    const P = (u, yy, v) => [x + c * u - s * sd * v, yy, z + s * u + c * sd * v], A = L / 2, B = W / 2, I = P(0, y + 1, 0), LOW = P(0, y - 60, 0), PIPE = [0.2, 0.22, 0.22], SHEET = [0.92, 0.95, 0.93];
    for (const e of [-1, 1]) {
      const on = (v0, v1, y0, y1, o, col, pic) => gs.quadO(P(e * (A + o), y0, v0), P(e * (A + o), y0, v1), P(e * (A + o), y1, v1), P(e * (A + o), y1, v0), col, I, pic || KD_H.plain), n = Math.max(1, Math.round(W / 2.4));
      const gy = (v) => { const p = P(e * (A + 0.2), 0, v); return nrGround(p[0], p[2]); }, yd = clamp(gy(0) + 0.06, y, y + h - 2.75), yw = clamp(gy(-B + 1.3), y, y + h - 2.3);   // (the ground by this end: y is the lowest under the whole building)
      for (let j = 0; j < n; j++) on(lerp(-B, B, j / n), lerp(-B, B, (j + 1) / n), y + 0.35, y + h, 0.02, SHEET, KD_H.rib);
      for (let j = 0; j < n; j++) { const v0 = lerp(-B, B, j / n), v1 = lerp(-B, B, (j + 1) / n), g0 = Math.max(gy(v0), gy(v1)); on(v0, v1, y - 0.3, g0 + 0.32, 0.05, [0.42, 0.42, 0.41]); }
      on(-0.62, 0.62, yd - 0.1, yd + 2.24, 0.05, [0.2, 0.22, 0.22]); on(-0.5, 0.5, yd + 0.03, yd + 2.12, 0.08, [0.12, 0.36, 0.26], KD_H.door);
      if (B > 2.2) { on(-B + 0.7, -B + 1.9, yw + 1.0, yw + 2.1, 0.05, [0.2, 0.22, 0.22]); on(-B + 0.78, -B + 1.82, yw + 1.08, yw + 2.02, 0.08, [0.97, 0.97, 0.95], kdPane(KD_H.win)); }
      kdBox(gs, (i, j, k) => P(e * (A + (i ? 0.26 : 0)), yd + (j ? 2.62 : 2.44), k ? 0.2 : -0.2), [0.9, 0.9, 0.84]);
    }
    const back = (u0, u1, y0, y1, o, col, pic) => gs.quadO(P(u0, y0, -B - o), P(u1, y0, -B - o), P(u1, y1, -B - o), P(u0, y1, -B - o), col, I, pic || KD_H.plain), nb = Math.round(L / 2.4);
    for (let j = 0; j < nb; j++) back(lerp(-A, A, j / nb), lerp(-A, A, (j + 1) / nb), y + 0.35, y + h, 0.02, SHEET, KD_H.rib);
    for (let j = 0; j < nb; j++) { const u0 = lerp(-A, A, j / nb), u1 = lerp(-A, A, (j + 1) / nb), gz = (u) => { const p = P(u, 0, -B - 0.2); return nrGround(p[0], p[2]); }; back(u0, u1, y - 0.3, Math.max(gz(u0), gz(u1)) + 0.32, 0.05, [0.42, 0.42, 0.41]); }
    const np = Math.max(2, Math.round(L / 16)); for (let j = 0; j <= np; j++) { const u = lerp(0.12 - A, A - 0.12, j / np); kdBox(gs, (i, k, l) => P(u + (i ? 0.06 : -0.06), y + (k ? h : -0.2), -B - (l ? 0.18 : 0.04)), PIPE); }
    // the roof: the shared sheets lie 0.35 m over the walls, these pieces 2 cm above them
    const nd = 2 * Math.max(1, Math.floor(L / 4)), wR = B + 0.2, top = y + h + 0.37, Q = (u, v, o) => P(u, top + (o || 0), v), up = (u0, u1, v0, v1, c0, c1) => g.quadUp(Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1), [c0, c0, c1, c1]);
    for (let j = 0; j < nd; j++) {
      const u0 = (j / nd - 0.5) * L, u1 = ((j + 1) / nd - 0.5) * L, m = (u0 + u1) / 2;
      if (j % 4 === 1) up(u0 + 0.45, u1 - 0.45, wR - 1.1, 1.3 - wR, [0.62, 0.68, 0.7], [0.5, 0.56, 0.56]);
      else if (j % 4 === 3) { for (const [r, a, b, k] of [[0.3, 0, 0.22, 0.5], [0.42, 0.22, 0.5, 0.78]]) kdBox(gs, (i, q, l) => Q(m + (i ? r : -r), l ? r : -r, q ? b : a), [k, k * 1.01, k * 1.02]); }
      const c0 = [0.34, 0.35, 0.36], c1 = j % 3 ? [0.25, 0.25, 0.25] : [0.36, 0.28, 0.22]; up(u0 + 0.06, u0 + 0.3, 0.4, 0.32 - wR, c0, c1);
    }
    kdFoot(g, P, A, B, [[-1, 0], [1, 0], [0, -1]]);
  }
  // the ground at a building's foot: 0.8 m of gravel, dark by the wall where no light reaches; laid on the ground in pieces of 3 m
  function kdFoot(g, P, A, B, sides) {
    const o = 0.8, DK = [0.2, 0.2, 0.18], MD = [0.46, 0.45, 0.41], ED = [0.4, 0.42, 0.33], G = (a, b) => { const p = P(a, 0, b); return [p[0], nrGround(p[0], p[2]) + 0.05, p[2]]; };
    for (const [ea, eb] of sides) {
      const H = ea ? B : A + o, m = Math.max(1, Math.ceil(2 * H / 3)), F = (t, d) => ea ? G(ea * (A + d), t) : G(t, eb * (B + d));
      for (let j = 0; j < m; j++) { const t0 = lerp(-H, H, j / m), t1 = lerp(-H, H, (j + 1) / m);
        g.quadUp(F(t0, 0), F(t1, 0), F(t1, 0.35), F(t0, 0.35), [DK, DK, MD, MD]); g.quadUp(F(t0, 0.35), F(t1, 0.35), F(t1, o), F(t0, o), [MD, MD, ED, ED]); }
    }
  }
  function kdBuildings({ scen, exclPush, CR }, st, GS) {
    const T = API.T, b7 = (T.def.sk || {}).bld || [], R = rng(6217), GREEN = [0.1, 0.36, 0.24];
    const WALL = [[0.94, 0.93, 0.9], [0.9, 0.87, 0.78], [0.82, 0.82, 0.8]], ROOF = [[0.26, 0.27, 0.3], [0.34, 0.35, 0.37]];
    for (let k = 0; k < b7.length; k += 7) {
      const [x, z, L, W, deg, h, kind] = b7.slice(k, k + 7), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z), gs = GS(x, z);
      const gr = (a, b, l, w) => nrGround(x + (a * l * c - b * w * s) / 2, z + (a * l * s + b * w * c) / 2);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, gr(a, b, L, W));
      if (kind === 4) {   // the pit garages: a roller door every 4 m on the side to the road (blue-grey, one in five lighter), the apron in front
        box(g, x, y - 0.4, z, L, h + 0.4, W, rot, [0.86, 0.87, 0.86], [0.4, 0.41, 0.42], true);
        box(g, x, y + h, z, L + 0.3, 0.32, W + 0.6, rot, GREEN, [0.36, 0.37, 0.38]);
        const q = nrNear(x, z), sd = q.i >= 0 && ((T.px[q.i] - x) * -s + (T.pz[q.i] - z) * c) > 0 ? 1 : -1, nd = Math.max(1, Math.floor(L / 4));
        const F3 = (u, yy, v) => [x + c * u - s * sd * v, yy, z + s * u + c * sd * v], J = F3(0, y + 1, 0), dh = Math.min(3.0, h - 0.6), bw = L / nd;
        const on = (u0, u1, y0, y1, o, col, pic) => gs.quadO(F3(u0, y0, W / 2 + o), F3(u1, y0, W / 2 + o), F3(u1, y1, W / 2 + o), F3(u0, y1, W / 2 + o), col, J, pic || KD_H.plain);
        for (let d = 0; d < nd; d++) {   // a bay: a pier's half, render, a pier's half, side by side in one plane; the dark frame of the door; the roller door (one in five in another grey)
          const u = (d + 0.5 - nd / 2) * bw, p = bw / 2 - 0.17, pier = [0.83, 0.84, 0.82];   // (none of these stands more than 5 cm before the wall: the game's boards hang there, kdPitGar)
          on(u - p, u + p, y - 0.1, y + h, 0.008, [0.95, 0.95, 0.93], kdRend(d * 4.1, d * 4.1 + bw, 0, 1)); on(u - bw / 2, u - p, y - 0.1, y + h, 0.008, pier); on(u + p, u + bw / 2, y - 0.1, y + h, 0.008, pier);
          on(u - 1.74, u + 1.74, y, y + dh + 0.14, 0.03, [0.22, 0.23, 0.24]); on(u - 1.6, u + 1.6, y + 0.02, y + dh, 0.05, d % 5 === 2 ? [0.8, 0.84, 0.87] : [0.54, 0.6, 0.67], KD_H.roll);
        }
        { const D = 3.6, n = 2 * nd, F = (u, v) => { const px = x + c * u - s * sd * v, pz = z + s * u + c * sd * v; return [px, nrGround(px, pz) + 0.05, pz]; }, CON = [0.7, 0.7, 0.68], cc = [CON, CON, CON, CON];   // (the apron: 5 cm over the ground, in 2 m pieces along its slope, so it does not stand over the pit lane where the ground falls away)
          for (let j = 0; j < n; j++) { const u0 = (j / n - 0.5) * L, u1 = ((j + 1) / n - 0.5) * L; g.quadUp(F(u0, W / 2), F(u1, W / 2), F(u1, W / 2 + D), F(u0, W / 2 + D), cc); } }
        { const Q = (u, v) => [x + c * u - s * sd * v, y + h + 0.35, z + s * u + c * sd * v], n = 2 * nd, w = W / 2 + 0.2;   // (the roof: a sheet every 2 m from front to back, the gutter along the back)
          for (let j = 0; j < n; j++) { const cl = [0.36, 0.37, 0.38].map(q => q * (j % 2 ? 0.96 : 1.03)); g.quadUp(Q((j / n - 0.5) * L, w), Q(((j + 1) / n - 0.5) * L, w), Q(((j + 1) / n - 0.5) * L, 0.3 - w), Q((j / n - 0.5) * L, 0.3 - w), [cl, cl, cl, cl]); }
          const cg = [0.17, 0.18, 0.19]; g.quadUp(Q(-L / 2, 0.3 - w), Q(L / 2, 0.3 - w), Q(L / 2, -w), Q(-L / 2, -w), [cg, cg, cg, cg]); }
        kdGarEnds(gs, scen.get(x, z), { x, y, z, L, W, h, c, s, sd }); st.garages++;
      } else if (kind === 6) { kdTower(gs, y, h, GREEN); st.tower++; }
      else {
        const hall = kind === 5 || L * W > 260, wc = kind === 5 ? [0.55, 0.6, 0.57] : WALL[Math.floor(R() * 3)], rc = kind === 5 ? [0.4, 0.43, 0.42] : ROOF[Math.floor(R() * 2)];
        const i = T.nearestIdx(x, z), tu = !hall && L < W * 1.15 && Math.abs(T.tx[i] * c + T.tz[i] * s) < 0.7;   // (a nearly square one: its ridge along the lap, as its neighbours'; skip: the carport and the flat hall, js/world-realizem15.js)
        if (!g.skip) kdHouse(gs, x, y, z, tu ? W : L, tu ? L : W, rot + (tu ? Math.PI / 2 : 0), h, hall ? [0.55, 0.6, 0.57] : wc, hall ? [0.4, 0.43, 0.42] : rc, hall, k / 7);
      }
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
  }

  // the verge's turf (LK.verge: the colours of one station's points from the road's edge out, times the grass texture). Not one flat green: the
  // pasture's own patches, 8 to 25 m across, run on over it. Beside the gravel (def.surf, T.sf 5) the cars throw stones and dust out: the first
  // 2 to 5 m go to the gravel's grey-brown, uneven, and fade out over 8 m at each end, so the lawn does not start on a line
  // Third round: by the kerbs, where wheels run wide, the turf is worn to dark earth over the first metre or so, in patches; at the barrier's
  // foot the ground lies in its shade (both sides of it), softly over the last band
  // (seventh round: both darker and browner, the earth of the road beside them; before a pale yellow band ran along the gravel, and an ochre strip by the pit wall)
  const KD_DUST = [1.42, 0.9, 1.5], KD_WEAR = [1.3, 0.84, 1.28], KD_FOOT = 0.3;
  function kdVerge(cols, pr, nb, i, side) {
    const T = API.T, P = API.NR, N = T.N; let q = 0; for (let d = -4; d <= 4; d++) if (T.sf[(i + d + N) % N] === 5) q += 1 / 9;
    let e = 0; if (T.curb) for (let d = -5; d <= 5; d++) if (T.curb[(i + d + N) % N]) e += 1 / 9; e = Math.min(1, e);
    const oB = pr[nb][0]; let oP = pr[1][0]; for (let k = 2; k < nb; k++) if (pr[k][0] < oB - 0.01) oP = pr[k][0]; const ft = 1 - KD_FOOT * Math.min(1, 3 / Math.max(0.5, oB - oP));
    for (let k = 0; k <= nb + 1; k++) {
      const o = pr[k][0], x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, v = 1 + (P.n5(x * 0.55 + 310, z * 0.55 - 170) - 0.5) * 0.3 + (P.n3(x * 1.6 - 60, z * 1.6 + 40) - 0.5) * 0.16;
      const w = q && q * clamp(1.15 - (o - T.w) / (2 + 3 * P.n3(x * 0.5 + 40, z * 0.5)), 0, 1), c = cols[k];
      cols[k] = [0, 1, 2].map(j => lerp(c[j] * (j === 0 ? 1 + (v - 1) * 1.25 : v), KD_DUST[j], w));
      if (e && k < 3 && o < T.w + 2) { const u = e * sstep(0.12, 0.5, P.n3(x * 0.9 + 15, z * 0.9 - 35)) * 0.9; cols[k] = cols[k].map((a, j) => lerp(a, KD_WEAR[j] * (0.92 + 0.16 * P.n4(x * 2, z * 2)), u)); }
      if (o >= oB - 0.01) cols[k] = cols[k].map(a => a * ft);
    }
  }

  // a sloping plate from a to b (the middle of its top), w wide, th thick under it: the flights of steps
  // The pit boxes' panels on the garages' true front (LK.pitGar, called by the shared builder for each box): the straight OSM building
  // stands a little askew to the axis (68°, the road beside it 66.5–70.5°), so from the pit wall's offset the bands hung 0.06–0.86 m
  // before its wall (tests/browser/garages.test.mjs). w: from the centre line out along the box's normal (Render's crRoadAt: interpolated)
  // to the wall over the doors (the band), to the roller doors' fronts 0.05 m before it (the player's door) and between the two (the
  // pillars: on a door or on the wall between two doors, in the test's 0.05 m either way); dir: the building's direction, the panels lie
  // along it. Boxes with no garage behind them (gap) and a box off the building's ends keep the builder's measures.
  function kdPitGar(bx) {
    const T = API.T, b7 = (T.def.sk || {}).bld || [], G = bx.gar; if (bx.gap || !G || !G.wall) return;
    const f = (((bx.s % T.len) + T.len) % T.len) / T.ds, i = Math.floor(f) % T.N, j = (i + 1) % T.N, u = f - Math.floor(f), k0 = T.idx(bx.s);
    const px = T.px[i] + (T.px[j] - T.px[i]) * u, pz = T.pz[i] + (T.pz[j] - T.pz[i]) * u, sg = bx.nx * T.nx[k0] + bx.nz * T.nz[k0] < 0 ? -1 : 1;
    const nx = sg * (T.nx[i] + (T.nx[j] - T.nx[i]) * u), nz = sg * (T.nz[i] + (T.nz[j] - T.nz[i]) * u);
    for (let k = 0; k < b7.length; k += 7) { if (b7[k + 6] !== 4) continue;
      const [x, z, L, W, deg] = b7.slice(k, k + 5), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      const h0 = (px - x) * -s + (pz - z) * c, sd = h0 < 0 ? -1 : 1, den = sd * (nx * -s + nz * c); if (den > -0.9) continue;   // (the front faces the road)
      const d = (W / 2 - sd * h0) / den, al = (px + nx * d - x) * c + (pz + nz * d - z) * s; if (d < 0 || Math.abs(al) > L / 2 - G.wall[3]) continue;
      bx.gar = { band: [d, G.band[1], G.band[2], G.band[3]], wall: [d - 0.05, G.wall[1], G.wall[2], G.wall[3]], jamb: [d - 0.045, G.jamb[1], G.jamb[2], G.jamb[3]], dir: c * bx.tx + s * bx.tz < 0 ? rot + Math.PI : rot };
      return; }
  }
  function kdSlab(g, a, b, w, th, col, top) {
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, ox = -dz / l * w / 2, oz = dx / l * w / 2;
    const A = [a[0] - ox, a[1], a[2] - oz], B = [b[0] - ox, b[1], b[2] - oz], C = [b[0] + ox, b[1], b[2] + oz], D = [a[0] + ox, a[1], a[2] + oz];
    const dn = (p) => [p[0], p[1] - th, p[2]], A2 = dn(A), B2 = dn(B), C2 = dn(C), D2 = dn(D), inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - th / 2, (a[2] + b[2]) / 2];
    g.quadO(A, B, C, D, top || col, inn); g.quadO(A2, B2, C2, D2, col, inn);
    g.quadO(A, B, B2, A2, col, inn); g.quadO(D, C, C2, D2, col, inn); g.quadO(A, D, D2, A2, col, inn); g.quadO(B, C, C2, B2, col, inn);
  }

  // the footbridge over the lap after the start (def.sk.foot: OpenStreetMap, its steps down at each end along it): a steel deck 5.4 m over the
  // road between two pairs of columns just past the barriers (at least as long as OpenStreetMap's), its sides plated in the circuit's green, a
  // handrail along their top; a straight flight of steps down at each end, away from the road (36°), its stringers and handrails
  function kdBridge({ scen, exclPush, CR }, st) {
    const T = API.T, rod = API.ouRod, PLATE = [0.12, 0.34, 0.24], STL = [0.36, 0.38, 0.4], DECK = [0.52, 0.52, 0.5];
    for (const f of (T.def.sk || {}).foot || []) {
      const ax = f[0], az = f[1], bx = f[f.length - 2], bz = f[f.length - 1], L = Math.hypot(bx - ax, bz - az); if (L < 6) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, px = -uz, pz = ux, rot = Math.atan2(uz, ux), at = (t, o, y) => [ax + ux * t + px * o, y, az + uz * t + pz * o], gAt = (t) => nrGround(ax + ux * t, az + uz * t);
      let tc = -1, bd = 1e9; for (let t = 0; t <= L; t += 0.25) { const q = nrNear(ax + ux * t, az + uz * t); if (q.i >= 0 && q.d < bd) { bd = q.d; tc = t; } }
      if (tc < 0 || bd > 3) continue;
      const yd = T.hy[nrNear(ax + ux * tc, az + uz * tc).i] + 5.4, yt = yd + 0.45;   // (the deck's underside over the road, its walkway)
      const out = (sg) => { let t = tc; while (Math.abs(t - tc) < 40) { t += sg * 0.25; const q = nrNear(ax + ux * t, az + uz * t); if (q.i < 0 || q.dd > 1.4) break; } return t; };
      const t0 = Math.min(0, out(-1) - 0.6), t1 = Math.max(L, out(1) + 0.6), [cx, , cz] = at((t0 + t1) / 2, 0, 0), g = scen.get(cx, cz);
      box(g, cx, yd, cz, t1 - t0, 0.45, 2.6, rot, STL, DECK);   // the deck
      for (const sd of [-1, 1]) {   // its sides: plated, a handrail on top
        const [sx, , sz] = at((t0 + t1) / 2, sd * 1.36, 0);
        box(g, sx, yd + 0.05, sz, t1 - t0, 1.5, 0.12, rot, PLATE, PLATE);
        rod(g, at(t0, sd * 1.36, yt + 1.18), at(t1, sd * 1.36, yt + 1.18), 0.045, STL, 4);
      }
      for (const [te, sg] of [[t0, -1], [t1, 1]]) {
        for (const sd of [-1, 1]) {   // the columns under the deck's end
          const [x, , z] = at(te - sg * 0.7, sd * 1.0, 0), y = nrGround(x, z);
          box(scen.get(x, z), x, y - 0.3, z, 0.36, yd - y + 0.3, 0.36, rot, STL);
          exclPush(x, z, 1.5); CR.avoid(x, z, 1);
        }
        const run = Math.max(3, (yt - gAt(te + sg * 7.5)) / 0.72);   // the steps: 36°, 1.6 m wide
        const a = at(te, 0, yt), b = at(te + sg * run, 0, gAt(te + sg * run) + 0.02), gs = scen.get(a[0], a[2]);
        kdSlab(gs, a, b, 1.6, 0.35, STL, DECK);
        for (const sd of [-1, 1]) {   // the stringers and the handrails
          const sa = at(te, sd * 0.86, yt + 0.12), sb = at(te + sg * run, sd * 0.86, b[1] + 0.12);
          kdSlab(gs, sa, sb, 0.1, 0.5, PLATE);
          rod(gs, [sa[0], sa[1] + 0.95, sa[2]], [sb[0], sb[1] + 0.95, sb[2]], 0.04, STL, 4);
        }
        for (let t = 0; t <= run; t += 2) { const [x, , z] = at(te + sg * t, 0, 0); exclPush(x, z, 1.8); CR.avoid(x, z, 1.2); }
      }
      st.bridge++;
    }
  }

  // the circuit's other raceways (def.sk.race: [surface (0 asphalt, 5 gravel), [x, z, ...]]: OpenStreetMap; the layouts this lap leaves out,
  // the pit lane), within 200 m of the road: ribbons on the ground as wide as the lap's own road (def.halfWidth; OSM has no width or lanes on
  // any raceway, so their class gives it, as the lap's, the user's b of 23. 11.: KD_RACE_HW, which js/world-kildare-obcestje.js reads too; asphalt with white lines at
  // its edges, or gravel), every 1.5 m near the road and 3 m farther out, five points across; only past the barriers (cut
  // off along straight lines half a metre behind them, kdCut: the junctions closed by the lap's barriers); the trees and the
  // crowds keep off them. In 512 m chunks (a few draws: the asphalt, the gravel)
  const KD_RACE_HW = () => API.T.def.halfWidth || 5.5;
  // the spans the ribbons are drawn in (#1433: fewer vertices, the same image): the sections next to each other joined into one span while
  // they have the same points outside the barriers and the same edge lines, and every point of the sections between lies within 1.5 cm of
  // the line between the span's ends (positions, planar UVs and constant colours, so the span is the same surface); at most 48 sections
  const KD_TOL2 = 0.015 * 0.015;
  const kdSig = (S) => S.row.map(p => p.ok ? 1 : 0).join('') + (S.ln ? S.ln.map(l => l ? 1 : 0).join('') : '');
  const kdPts = (S) => { const r = S.row.map(p => [p.x, p.y, p.z]); if (S.ln) for (const l of S.ln) if (l) r.push(l[0], l[1]); if (S.f != null) r.push([S.f * 0.1, S.t, 0]); return r; };   // (f: the rubber's share, a span of its own where it changes)
  const kdOff2 = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    const t = dd > 0 ? Math.max(0, Math.min(1, (w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / dd)) : 0; return (w[0] - t * d[0]) ** 2 + (w[1] - t * d[1]) ** 2 + (w[2] - t * d[2]) ** 2; };
  function kdSpans(secs) {
    const out = [];
    for (let s = 0; s + 1 < secs.length; s++) {
      if (!secs[s] || !secs[s + 1]) continue;
      const sg = kdSig(secs[s]), PS = kdPts(secs[s]); let e = s + 1;
      if (kdSig(secs[e]) === sg) while (e + 1 < secs.length && e + 1 - s <= 48 && secs[e + 1] && kdSig(secs[e + 1]) === sg) {
        const PE = kdPts(secs[e + 1]); let fit = true;
        for (let m = s + 1; m <= e && fit; m++) { const PM = kdPts(secs[m]); for (let q = 0; q < PM.length; q++) if (kdOff2(PM[q], PS[q], PE[q]) > KD_TOL2) { fit = false; break; } }
        if (!fit) break; e++;
      }
      out.push([s, e]); s = e - 1;
    }
    return out;
  }
  API.kdRaceHW = KD_RACE_HW;
  // (popis #1627, tretja faza) where the raceways end at the lap's barriers: straight lines KD_GAP behind them instead of the barrier's own
  // waves. The two rings (each barrier KD_GAP farther out), straightened wherever a raceway reaches them: a run as one straight line, bent
  // only where that line would come within 0.3 m of the barrier or leave more than 1.5 m to it. cut(poly): the parts of a convex piece ([x, z]
  // corners) outside the barriers
  const KD_GAP = 0.5;
  // a convex piece split along the line through (ax, az) in the direction (dx, dz): its two sides (null: nothing there)
  function kdSplit(q, ax, az, dx, dz) {
    const D = q.map(p => (p[0] - ax) * dz - (p[1] - az) * dx), out = [];
    for (const g of [1, -1]) {
      if (!D.some(d => d * g > 1e-4)) { out.push(null); continue; }
      const r = [];
      for (let k = 0; k < q.length; k++) { const m = (k + 1) % q.length, a = D[k] * g, b = D[m] * g;
        if (a >= -1e-4) r.push(q[k]);
        if ((a > 1e-4 && b < -1e-4) || (a < -1e-4 && b > 1e-4)) { const f = a / (a - b); r.push([lerp(q[k][0], q[m][0], f), lerp(q[k][1], q[m][1], f)]); } }
      out.push(r.length > 2 ? r : null);
    }
    return out;
  }
  // the pits' own paving (js/world-rbring.js, LK.pitBox): how far out from the centre line it reaches at the sample i on their side (the apron to
  // the garages' front, the lane past its ends), 0 where none joins the barrier. The raceways end there: laid 3 cm over it, the two layers
  // showed through each other in dark patches, and the lane's lines broke off
  const KD_PITQ = [-185, -10, 1], KD_PITF = 12.15;
  function kdPitOut(i) {
    const T = API.T, s = i * T.ds, p = T.pitAt(s); let d = ((s - T.startS) % T.len + T.len) % T.len; if (d > T.len / 2) d -= T.len;
    let o = p && p.lin < T.br[i] + KD_GAP + 0.3 ? p.lout : 0;
    if (d >= KD_PITQ[0] - 20 + T.ds && d <= KD_PITQ[1] + 20 - T.ds) o = Math.max(o, T.br[i] + KD_PITF);   // (a sample in from its square ends: the cut's slant from one sample to the next lies on it, no grass between)
    return o && o - 0.05;
  }
  function kdCut(R0, pits) {   // (pits: the pits' paving cut out too)
    const T = API.T, N = T.N, rings = [];
    const near = (x, z) => { for (const [sf, p] of R0) { const r = KD_RACE_HW(sf) + 1.5;
      for (let k = 0; k + 3 < p.length; k += 2) { const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], dd = dx * dx + dz * dz || 1e-6, t = Math.max(0, Math.min(1, ((x - p[k]) * dx + (z - p[k + 1]) * dz) / dd));
        if ((x - p[k] - dx * t) ** 2 + (z - p[k + 1] - dz * t) ** 2 < r * r) return true; } } return false; };
    for (const [sd, B] of [[-1, T.bl], [1, T.br]]) {
      const Q = [], on = [], pit = []; for (let i = 0; i < N; i++) { const po = pits && sd > 0 ? kdPitOut(i) : 0, o = sd * Math.max(B[i] + KD_GAP, po); pit.push(po > 0); Q.push([T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]); on.push(near(Q[i][0], Q[i][1])); }
      const keep = on.map(v => !v), fit = (a, b) => {   // (a..b, b past N across the start line: the points between them on one line, or bent at the worst one)
        if (b - a < 2) return; const A = Q[a % N], E = Q[b % N], L = Math.hypot(E[0] - A[0], E[1] - A[1]); let w = 0, wk = -1;
        for (let k = a + 1; k < b; k++) { const p = Q[k % N], e = L < 0.1 ? 9 : ((p[0] - A[0]) * -(E[1] - A[1]) + (p[1] - A[1]) * (E[0] - A[0])) / L * sd, v = pit[k % N] ? Math.abs(e) / 0.08 : e > 0 ? e / 0.2 : -e;   // (e > 0: the line passes nearer the barrier than the point; along the pits' paving close on it)
          if (v > w) { w = v; wk = k; } }
        if (w > 1) { keep[wk % N] = true; fit(a, wk); fit(wk, b); }
      };
      const s0 = keep.indexOf(true);
      for (let q = 0; s0 >= 0 && q < N; q++) { const i = (s0 + q) % N; if (!on[i] || (q && on[(i + N - 1) % N])) continue;
        let m = 0; while (m < N && on[(i + m) % N]) m++; keep[i] = keep[(i + m - 1) % N] = true; fit(i, i + m - 1); }
      rings.push(Q.filter((p, i) => keep[i]));
    }
    const E = []; for (const R of rings) for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; if (a[0] !== b[0] || a[1] !== b[1]) E.push([a[0], a[1], b[0] - a[0], b[1] - a[1]]); }
    // the edges by 16 m cells: only those by a piece are looked at
    const H = new Map(), hk = (a, b) => a * 4096 + b;
    for (const e of E) for (let a = Math.floor(Math.min(e[0], e[0] + e[2]) / 16); a <= Math.floor(Math.max(e[0], e[0] + e[2]) / 16); a++) for (let b = Math.floor(Math.min(e[1], e[1] + e[3]) / 16); b <= Math.floor(Math.max(e[1], e[1] + e[3]) / 16); b++) {
      const k = hk(a, b); if (!H.has(k)) H.set(k, []); H.get(k).push(e); }
    const inside = (x, z) => { let c = false; for (const e of E) if ((e[1] > z) !== (e[1] + e[3] > z) && x < e[0] + e[2] * (z - e[1]) / e[3]) c = !c; return c; };   // (between the two rings)
    const cut = (q) => {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
      const S = new Set(); for (let a = Math.floor(x0 / 16); a <= Math.floor(x1 / 16); a++) for (let b = Math.floor(z0 / 16); b <= Math.floor(z1 / 16); b++) for (const e of H.get(hk(a, b)) || []) S.add(e);
      let P = [q], hit = false;
      for (const e of S) { const nx = []; for (const p of P) {
        // the edge's own stretch within the piece? (else its line leaves it whole)
        let t0 = 0, t1 = 1; const g = p.reduce((s, c, k) => { const d = p[(k + 1) % p.length]; return s + c[0] * d[1] - d[0] * c[1]; }, 0) > 0 ? 1 : -1;
        for (let k = 0; k < p.length && t0 < t1; k++) { const c = p[k], d = p[(k + 1) % p.length], ux = (d[0] - c[0]) * g, uz = (d[1] - c[1]) * g, f0 = ux * (e[1] - c[1]) - uz * (e[0] - c[0]), df = ux * e[3] - uz * e[2];
          if (Math.abs(df) < 1e-9) { if (f0 <= 0) t1 = -1; } else if (df > 0) t0 = Math.max(t0, -f0 / df); else t1 = Math.min(t1, -f0 / df); }
        if (t1 - t0 < 1e-6) { nx.push(p); continue; }
        hit = true; for (const r of kdSplit(p, e[0], e[1], e[2], e[3])) if (r) nx.push(r); } P = nx; }
      return { hit, parts: P.filter(p => { let x = 0, z = 0; for (const c of p) { x += c[0]; z += c[1]; } return !inside(x / p.length, z / p.length); }) };
    };
    return { cut, inside };
  }
  // the height the raceways lie on: the ground, or the builder's grass verge where that is drawn above it (to 3.2 m past the barrier: rbVerge;
  // it covered their ends in a wavy edge), its rows between the two road samples round the point
  function kdFloor(x, z) {
    const T = API.T, g = nrGround(x, z) + 0.06, q = nrNear(x, z); if (q.i < 0 || q.dd > 3.4 || !API.rbVerge) return g;
    const i = q.i, sd = q.lat > 0 ? 1 : -1, o = Math.abs(q.lat), f = ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / T.ds, j = (i + (f < 0 ? -1 : 1) + T.N) % T.N;
    const at = (k) => { const r = API.rbVerge(k, sd); if (o > r[4][0]) return null; let m = 1; while (m < 4 && o > r[m][0]) m++;
      return T.hy[k] + lerp(r[m - 1][1], r[m][1], Math.max(0, Math.min(1, (o - r[m - 1][0]) / (r[m][0] - r[m - 1][0] || 1)))); };
    const a = at(i), b = at(j); if (a === null && b === null) return g;
    return Math.max(g, (a === null ? b : b === null ? a : lerp(a, b, Math.min(1, Math.abs(f)))) + 0.08);
  }
  function kdRace({ root, tex, exclPush, CR }, st) {
    const R0 = (API.T.def.sk || {}).race || []; if (!R0.length) return;
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const gMat = new THREE.MeshLambertMaterial({ map: tex.makadam || tex.sand, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const CA = new Chunks(512, true), CG = new Chunks(512, true), ASP = [0.95, 0.95, 0.97], GRV = [0.92, 0.88, 0.8], LINE = [2.6, 2.6, 2.6], NA = 5, RUB = 0.3;   // (RUB: how much darker the middle of the tarmac is, rubbered in and oiled by the cars; at the edges none, so two raceways meet in one tone)
    const { cut, inside } = kdCut(R0, true), onLap = kdCut(R0).inside;   // (onLap: without the pits, for the places kept clear of trees and objects)
    const uv = (p, k) => [p[0] / k, -p[2] / k];
    // (popis #1627, 1) no edge line where it would lie on another raceway's asphalt (two layouts side by side or one leaving another are
    // one sheet of tarmac: the line ran across it): a line's point within another raceway's ribbon, 0.6 m in from its edge; not past
    // that raceway's ends (where OSM's next way carries on, the line carries on too)
    const SEG = R0.map(([sf, pts]) => ({ r: KD_RACE_HW(sf) - 0.6, pts }));
    const onOther = (x, z, self) => {
      for (let j = 0; j < SEG.length; j++) { if (j === self) continue; const { r, pts } = SEG[j], n = pts.length;
        for (let k = 0; k + 3 < n; k += 2) { const ax = pts[k], az = pts[k + 1], dx = pts[k + 2] - ax, dz = pts[k + 3] - az, dd = dx * dx + dz * dz; if (dd < 1e-6) continue;
          let t = ((x - ax) * dx + (z - az) * dz) / dd; if ((t < 0 && k === 0) || (t > 1 && k + 4 >= n)) continue; t = Math.max(0, Math.min(1, t));
          if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < r * r) return true; } }
      return false;
    };
    for (let ri = 0; ri < R0.length; ri++) { const [sf, pts] = R0[ri];
      const gv = sf === 5, hw = KD_RACE_HW(sf), C = gv ? CG : CA, col = gv ? GRV : ASP, UVK = gv ? 6 : 8;
      const P = []; for (let k = 0; k + 1 < pts.length; k += 2) P.push([pts[k], pts[k + 1]]);
      const cum = [0]; for (let k = 1; k < P.length; k++) cum.push(cum[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
      const Lr = cum[cum.length - 1]; if (Lr < 3) continue;
      const pos = (t) => { let k = 1; while (k < cum.length - 1 && cum[k] < t) k++; const f = (t - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]);
        return [lerp(P[k - 1][0], P[k][0], f), lerp(P[k - 1][1], P[k][1], f)]; };
      // the rubbered-in middle: none where another raceway's tarmac lies over this one (their middles would cut each other's edges), 8 m to come
      // back, evened over 24 m; a raceway that only goes on from this one's end does not count
      const RF = []; if (!gv) { const n = Math.ceil(Lr / 3) + 1, f0 = [];
        for (let q = 0; q < n; q++) { const [cx, cz] = pos(Math.min(Lr, q * 3)); let f = 1;
          for (let j = 0; j < R0.length; j++) { if (j === ri) continue; const e = R0[j][1], reach = hw + KD_RACE_HW(R0[j][0]) - 1, m = e.length;
            for (let k = 0; k + 3 < m; k += 2) { const dx = e[k + 2] - e[k], dz = e[k + 3] - e[k + 1], t = ((cx - e[k]) * dx + (cz - e[k + 1]) * dz) / (dx * dx + dz * dz || 1e-6); if ((t < 0 && k === 0) || (t > 1 && k + 4 >= m)) continue;
              const u = clamp(t, 0, 1); f = Math.min(f, clamp((Math.hypot(cx - e[k] - dx * u, cz - e[k + 1] - dz * u) - reach) / 8, 0, 1)); } }
          f0.push(f); }
        for (let q = 0; q < n; q++) { let v = 0; for (let d = -4; d <= 4; d++) v += f0[clamp(q + d, 0, n - 1)] / 9; RF.push(v); } }
      const rfAt = (t) => { const u = clamp(t / 3, 0, RF.length - 1), k = Math.floor(u); return lerp(RF[k], RF[Math.min(RF.length - 1, k + 1)], u - k); };
      const tone = gv ? () => col : (x, z) => {   // (linear across the half-width, as the sections' points are: the pieces cut near the lap match the spans)
        let d2 = 1e9, at = 0; for (let k = 1; k < P.length; k++) { const ax = P[k - 1][0], az = P[k - 1][1], dx = P[k][0] - ax, dz = P[k][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1), e = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; if (e < d2) { d2 = e; at = lerp(cum[k - 1], cum[k], t); } }
        const v = 1 - RUB * rfAt(at) * (1 - Math.min(1, Math.sqrt(d2) / hw)); return [col[0] * v, col[1] * v, col[2] * v]; };
      const secs = [];   // the cross-sections: NA points (x, y, z, ok), the edge lines' points
      const mk = (t, base) => {
        const [cx, cz] = pos(t), [ex, ez] = pos(Math.min(Lr, t + 0.5)), [bx2, bz2] = pos(Math.max(0, t - 0.5)), dl = Math.hypot(ex - bx2, ez - bz2) || 1, nx = -(ez - bz2) / dl, nz = (ex - bx2) / dl;
        const rd = nrDist(cx, cz);
        if (rd < 200) {
          const row = [];
          for (let a = 0; a < NA; a++) { const o = -hw + 2 * hw * a / (NA - 1), x = cx + nx * o, z = cz + nz * o; row.push({ o, x, z, ok: !inside(x, z), free: !onLap(x, z) }); }
          for (const p of row) p.y = nrGround(p.x, p.z) + 0.06;
          const ln = gv ? null : [-1, 1].map(sd => { const o0 = sd * (hw - 0.45), o1 = sd * (hw - 0.3), x0 = cx + nx * o0, z0 = cz + nz * o0, x1 = cx + nx * o1, z1 = cz + nz * o1;
            if (onOther(x0, z0, ri) || onOther(x1, z1, ri)) return null;
            const l = [[x0, nrGround(x0, z0) + 0.09, z0], [x1, nrGround(x1, z1) + 0.09, z1]]; l.inn = inside(x0, z0) || inside(x1, z1); return l; });
          if (base && row.some(p => p.free)) { exclPush(cx, cz, hw + 1.5); if (rd < 60) CR.avoid(cx, cz, hw + 1); }
          return { row, ln, t, rd, f: gv ? null : rfAt(t) };
        }
        return { t, rd, none: true };
      };
      for (let t = 0; ;) {
        const S = mk(t, true); secs.push(S.none ? null : S);
        if (t >= Lr) break;
        t = Math.min(Lr, t + (S.rd < 40 ? 1.5 : 3));
      }
      // (popis #2125) no stump of an edge line: a run shorter than 4 m with no line before it and none after it (the gap between two
      // other raceways' tarmac, a metre and a half of white on its own) is left out
      if (!gv) for (let m = 0; m < 2; m++) for (let a = 0; a < secs.length; a++) {
        const on = (S) => S && S.ln[m] && !S.ln[m].inn; if (!on(secs[a])) continue; let b = a; while (b + 1 < secs.length && on(secs[b + 1])) b++;
        if (a > 0 && secs[a - 1] && b + 1 < secs.length && secs[b + 1] && secs[b].t - secs[a].t < 4) for (let k = a; k <= b; k++) secs[k].ln[m] = null;
        a = b;
      }
      // the quads the straight ends run through, cut along them, and those on the verge (in eighths, on its rows); the rest in spans, as they are
      const part = (G, q, dy, c, k) => { for (const f of cut(q.map(v => [v[0], v[2]])).parts) { const v = f.map(e => [e[0], kdFloor(e[0], e[1]) + dy, e[1]]);
        for (let e = 2; e < v.length; e++) { const w = [v[0], v[e - 1], v[e]]; if (Math.abs((w[1][0] - w[0][0]) * (w[2][2] - w[0][2]) - (w[1][2] - w[0][2]) * (w[2][0] - w[0][0])) < 0.002) continue;
          G.get(q[0][0], q[0][2]).triUp(w[0], w[1], w[2], c ? [c, c, c] : w.map(u => tone(u[0], u[2])), w.map(u => uv(u, k))); } } };
      const quads = (A, B) => { const q = []; for (let a = 0; a + 1 < NA; a++) q.push([A.row[a], B.row[a], B.row[a + 1], A.row[a + 1]].map(e => [e.x, e.y, e.z])); return q; };
      const lines = (A, B) => A.ln ? [0, 1].filter(m => A.ln[m] && B.ln[m]).map(m => [A.ln[m][0], B.ln[m][0], B.ln[m][1], A.ln[m][1]]) : [];
      const mid = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)], on = (q, u, v) => mid(mid(q[0], q[3], v), mid(q[1], q[2], v), u);
      const sub = (q, nu, nv) => { const r = []; for (let u = 0; u < nu; u++) for (let v = 0; v < nv; v++) r.push([on(q, u / nu, v / nv), on(q, (u + 1) / nu, v / nv), on(q, (u + 1) / nu, (v + 1) / nv), on(q, u / nu, (v + 1) / nv)]); return r; };
      const high = (q) => sub(q, 2, 4).some(e => { const x = (e[0][0] + e[2][0]) / 2, z = (e[0][2] + e[2][2]) / 2; return !inside(x, z) && kdFloor(x, z) > nrGround(x, z) + 0.065; });
      const runs = [[]];
      for (let s = 0; s < secs.length; s++) { const A = secs[s], B = secs[s + 1]; runs[runs.length - 1].push(A);
        if (!A || !B || A.rd > 60) continue; const Q = quads(A, B), H = Q.map(high); if (!H.some(h => h) && !Q.some(q => cut(q.map(v => [v[0], v[2]])).hit)) continue;
        Q.forEach((q, a) => { for (const e of H[a] ? sub(q, 2, 4) : [q]) part(C, e, 0, null, UVK); st.race++; });
        for (const q of lines(A, B)) for (const e of H.some(h => h) ? sub(q, 2, 1) : [q]) part(CA, e, 0.03, LINE, 8);
        runs.push([]); }
      for (const run of runs) for (const [ja, jb] of kdSpans(run)) {
        const A = run[ja], B = run[jb]; if (!A.row[0].ok) continue;
        for (const v of quads(A, B)) { C.get(v[0][0], v[0][2]).quadUp(v[0], v[1], v[2], v[3], v.map(q => tone(q[0], q[2])), v.map(q => uv(q, UVK))); st.race++; }
        for (const v of lines(A, B)) CA.get(v[0][0], v[0][2]).quadUp(v[0], v[1], v[2], v[3], [LINE, LINE, LINE, LINE], v.map(q => uv(q, 8)));
      }
    }
    aMat.userData.kdRace = 1; gMat.userData.kdRace = 2;   // (kdPoti)
    CA.addTo(root, aMat, false, true); CG.addTo(root, gMat, false, true);
  }

  // (popis #1627, tretja faza) the area of bare stones behind the barriers in the west (def.sk.prod: its OpenStreetMap outline, tagged
  // natural=shingle): a flat patch on the ground, in the gravel's colour (an estimate: the map gives no colour). Its triangles cut along the
  // terrain's own cells, so it lies on the ground all over; under the service roads that cross it (js/world-kildare-obcestje.js); no trees on it
  function kdShingle({ root, tex, exclPush, CR }, st) {
    const PR = (API.T.def.sk || {}).prod || [], G = API.NR.G, K = 8, g = new GB(true), COL = [0.92, 0.88, 0.8];
    for (const o of PR) {
      const V = []; for (let k = 0; k + 1 < o.length; k += 2) V.push(new THREE.Vector2(o[k], o[k + 1]));
      for (const f of THREE.ShapeUtils.triangulateShape(V, [])) {
        let P = [f.map(i => [V[i].x, V[i].y])];
        const by = (ax, az, dx, dz) => { const n = []; for (const p of P) for (const r of kdSplit(p, ax, az, dx, dz)) if (r) n.push(r); P = n; };
        const xs = P[0].map(p => p[0] - G.x0), zs = P[0].map(p => p[1] - G.z0), ds = xs.map((x, k) => x + zs[k]);
        const each = (a, fn) => { for (let k = Math.ceil(Math.min(...a) / K); k <= Math.floor(Math.max(...a) / K); k++) fn(k * K); };
        each(xs, v => by(G.x0 + v, 0, 0, 1)); each(zs, v => by(0, G.z0 + v, 1, 0)); each(ds, v => by(G.x0 + v, G.z0, -1, 1));
        for (const p of P) { const v = p.map(e => [e[0], nrGround(e[0], e[1]) + 0.03, e[1]]);
          for (let e = 2; e < v.length; e++) { const w = [v[0], v[e - 1], v[e]]; g.triUp(w[0], w[1], w[2], [COL, COL, COL], w.map(u => [u[0] / 6, -u[2] / 6])); st.prod++; } }
      }
      const x0 = Math.min(...V.map(v => v.x)), x1 = Math.max(...V.map(v => v.x)), z0 = Math.min(...V.map(v => v.y)), z1 = Math.max(...V.map(v => v.y));
      for (let x = x0; x <= x1; x += 5) for (let z = z0; z <= z1; z += 5) { let c = false;
        for (let i = 0, j = V.length - 1; i < V.length; j = i++) if ((V[i].y > z) !== (V[j].y > z) && x < V[i].x + (V[j].x - V[i].x) * (z - V[i].y) / (V[j].y - V[i].y)) c = !c;
        if (c) { exclPush(x, z, 5); CR.avoid(x, z, 5); } }
    }
    if (g.empty) return;
    const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ map: tex.makadam || tex.sand, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1 }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'kildare shingle'; root.add(m);
  }

  // the horizon (def.far, Riverside's rsFar): the plain's pasture, the darker woods and the hills' moorland, in the haze
  const kdFarCol = (h, d) => {
    const c = h < 110 ? [0.3, 0.43, 0.24] : h < 170 ? [0.29, 0.39, 0.23] : [0.37, 0.37, 0.27], f = (1 - Math.exp(-d / 22000)) * 0.85;
    return c.map((v, k) => lerp(v, [0.72, 0.77, 0.83][k], f));
  };

  // the patches the later packs lay on the ground (js/world-chase-bt56.js, js/world-chase-bt68.js, js/world-realizem-bt.js: flat polygons of
  // earth, clover and pale grass, small cones for tufts), which ask the extra's `excluded` for every one of them. On the lawn and the
  // pasture none (the user's answer 689 of 25. 12. 2026, the grass in more detail): seen from behind the car they were hard-edged shapes on
  // the lawn, and this circuit's own ground (kdGround) and its own tufts (kdTrava) are there now. Along the gravel half of them, as the
  // user chose on 23. 12. 2026 (card »lise«, option 2): the stones and the mud thrown onto the verge, assumed, not from a source
  // (docs/proge/kildare.md), every other one left out by the place alone (its half-metre cell, so the same ones in every build): only on
  // the lap's gravel sections (T.sf 5), between the road's edge and the barrier. The shared packs themselves stay untouched.
  // (The builder keeps its own `excluded` for the crowds and the trees: only the packs chained on LK.extra after this one see this.)
  /* Seventh round: the ways, the yards and the other raceways (#854's osmWays, kdObcestje, the builder's side roads at the barrier, kdRace) were flat plates with a cut edge, and
     bare beside a lawn under snow. One small picture of the land (a texel KD_PM metres) holds how far inside them a place lies (0..KD_PD
     metres), drawn once from their own triangles; by it the grass creeps over the edge of a gravel way, two wheel tracks run along it, and
     in winter snow lies on all of them, thin in the tracks. No vertex and no draw call more; how much of each is assumed, not from a source. */
  const KD_PM = 0.5, KD_PD = 3;
  function kdPoti(o) {
    const M = []; o.root.traverse(m => { if (!m.isMesh || !m.geometry || !m.material) return;
      if (m.name === 'osmWays' || m.name === 'kdObcestje' || m.userData.stranska || m.material.userData.kdRace) { M.push(m); return; } });
    if (!M.length) return 0;
    const T = API.T; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < T.px.length; i += 8) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    x0 -= 90; z0 -= 90; x1 += 90; z1 += 90;
    const W = Math.min(2048, Math.ceil((x1 - x0) / KD_PM)), H = Math.min(2048, Math.ceil((z1 - z0) / KD_PM)), D = new Float32Array(W * H), F = KD_PD / KD_PM;
    for (const m of M) { const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count, E = m.position;
      for (let k = 0; k < n; k += 3) { const q = [0, 1, 2].map(e => { const v = I ? I.getX(k + e) : k + e; return [(P.getX(v) + E.x - x0) / KD_PM - 0.5, (P.getZ(v) + E.z - z0) / KD_PM - 0.5]; }), [a, b, c] = q;
        const A = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(A) < 1e-6) continue;
        const i0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))), i1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]))), j0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))), j1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1])));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = ((b[0] - i) * (c[1] - j) - (b[1] - j) * (c[0] - i)) / A, v = ((c[0] - i) * (a[1] - j) - (c[1] - j) * (a[0] - i)) / A; if (u >= -1e-3 && v >= -1e-3 && u + v <= 1.001) D[j * W + i] = F; } } }
    const R2 = Math.SQRT2, at = (k, d, s) => { if (D[k + d] + s < D[k]) D[k] = D[k + d] + s; };   // (the distance to the nearest place outside, in texels: two sweeps)
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (D[k]) { at(k, -1, 1); at(k, -W, 1); at(k, -W - 1, R2); at(k, -W + 1, R2); } }
    for (let j = H - 2; j > 0; j--) for (let i = W - 2; i > 0; i--) { const k = j * W + i; if (D[k]) { at(k, 1, 1); at(k, W, 1); at(k, W + 1, R2); at(k, W - 1, R2); } }
    const B = new Uint8Array(W * H); for (let k = 0; k < B.length; k++) B[k] = Math.max(0, D[k] - 0.5) / F * 255;
    const t = new THREE.DataTexture(B, W, H, THREE.LuminanceFormat); t.unpackAlignment = 1; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    const tn = kdNoiseTex(), g = o.tex.grass, avg = (g && g.avgCol) || [0.345, 0.486, 0.22], U = { uKpT: { value: t }, uKpN: { value: tn }, uKpO: { value: new THREE.Vector4(x0, z0, 1 / (W * KD_PM), 1 / (H * KD_PM)) }, uKpG: { value: new THREE.Vector3(avg[0] * 0.8, avg[1] * 0.76, avg[2] * 0.74) }, uKdZ: kdZima, uKdR: kdDez };
    if (o.out.ownTex) o.out.ownTex.push(t, tn);
    for (const mt of new Set(M.map(m => m.material))) {
      const race = mt.userData.kdRace === 1, gr = mt.userData.kdRace === 2, prev = mt.onBeforeCompile;
      mt.onBeforeCompile = function (sh, R) { prev.call(this, sh, R); Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKpW;').replace('#include <project_vertex>', '#include <project_vertex>\nvKpW = (modelMatrix * vec4(transformed, 1.0)).xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vKpW; uniform sampler2D uKpT, uKpN; uniform vec4 uKpO; uniform vec3 uKpG; uniform float uKdZ, uKdR;')
          .replace('#include <color_fragment>', `#include <color_fragment>
          { vec2 kq = (vKpW - uKpO.xy) * uKpO.zw; float ke = min(kq.x, min(kq.y, min(1.0 - kq.x, 1.0 - kq.y))) < 0.0 ? 1.0 : texture2D(uKpT, kq).r, kd = ke * ${KD_PD.toFixed(1)};
            vec4 ka = texture2D(uKpN, vKpW * 0.0137), kb = texture2D(uKpN, vKpW.yx * 0.0041 + 0.37);
            float kn = ka.b * 0.6 + kb.b * 0.4, kt = 1.0 - smoothstep(0.12, 0.42, abs(kd - 0.95 - (kb.r - 0.5) * 0.3));
            ${race ? '' : `float ks = ${gr ? '1.0' : 'smoothstep(0.05, 0.12, max(vColor.r, vColor.g) - vColor.b)'} * (1.0 - uKdZ);   // (gravel and earth, not the asphalt)
            diffuseColor.rgb *= 1.0 + ks * (0.24 * (kn - 0.5) - 0.13 * kt);
            diffuseColor.rgb = mix(diffuseColor.rgb, uKpG * (0.75 + 0.5 * ka.b) * mix(1.0, 0.72, uKdR), ks * (1.0 - smoothstep(0.0, 0.22, kd - 0.75 * (kn - 0.18))));`}
            if (uKdZ > 0.0) { float sn = clamp(0.93 - kt * (0.35 + 0.35 * kb.b) - 0.5 * smoothstep(0.62, 0.85, kn), 0.0, 1.0);
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.83, 0.87) * (0.94 + 0.1 * kn), sn * uKdZ); }
          }`); };
      const key = mt.customProgramCacheKey; mt.customProgramCacheKey = function () { return 'kdPoti' + (race ? 1 : gr ? 2 : 0) + (key === THREE.Material.prototype.customProgramCacheKey ? '' : key.call(this)); }; mt.needsUpdate = true;
    }
    return M.length;
  }
  // The shared verge's stones and patches of mud (js/world-chase-bt56.js, the meshes 'rob') were flat pale ovals: here each is broken up
  // into scattered bits by a fine noise, dark in the rain as the earth beside it, and grey-white under the snow.
  function kdRobi(o) {
    const C = new Map(), tn = kdNoiseTex(); if (o.out.ownTex) o.out.ownTex.push(tn);
    o.root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.name !== 'rob' || !m.userData.rob || !m.material || m.material.map) return;
      let c = C.get(m.material); if (!c) { c = m.material.clone(); const prev = m.material.onBeforeCompile, key = m.material.customProgramCacheKey; C.set(m.material, c);
        c.onBeforeCompile = function (sh, R) { prev.call(this, sh, R); sh.uniforms.uKdZ = kdZima; sh.uniforms.uKdR = kdDez; sh.uniforms.uKpN = { value: tn };
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKpW;').replace('#include <project_vertex>', '#include <project_vertex>\nvKpW = (modelMatrix * vec4(transformed, 1.0)).xz;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vKpW; uniform sampler2D uKpN; uniform float uKdZ, uKdR;')
            .replace('#include <color_fragment>', `#include <color_fragment>
            { float kn = texture2D(uKpN, vKpW * 0.11).b * 0.55 + texture2D(uKpN, vKpW.yx * 0.29 + 0.3).r * 0.45, kb = max(smoothstep(-0.08, 0.05, vColor.r - vColor.g), 0.85);
              if (kn < 0.52 * kb) discard;
              diffuseColor.rgb *= mix(1.0, 0.82 + 0.3 * kn, kb) * mix(1.0, mix(0.7, 0.55, smoothstep(-0.08, 0.05, vColor.r - vColor.g)), uKdR);
              diffuseColor.rgb = mix(diffuseColor.rgb, min(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 0.9) * vec3(0.98, 1.0, 1.03), uKdZ); }`); };
        c.customProgramCacheKey = function () { return 'kdRobi' + (key === THREE.Material.prototype.customProgramCacheKey ? '' : key.call(this)); }; }
      m.material = c; });
    return C.size;
  }
  // Called from the circuit's outermost own wrap of the extra (js/world-kildare-meje.js) with the builder's own object: a wrap between
  // (js/world-realizem15.js) hands kdExtra a copy, which the later packs never see.
  World.ext.kildareList = { kdCard, kdLeafMat, kdUnit, kdLow, KD_LU };   // (the hedges' leaves: js/world-kildare-meje.js)
  // (kildareLise is called last, by js/world-kildare-meje.js: the ways and yards are kept clear by then. Where our own tufts grow, the
  // shared clumps along the verge (js/world.js verge, built later) stay out; the phone sows no tufts of ours and keeps the shared ones)
  World.ext.kildareLise = (o) => { API.T.def.noTufts = !!o.out.kdAtlas && API.LOD.tier > 0; return kdLise(o); };
  // (seventh round: only where the stones land, KD_LISE_W from the edge; farther out they were pale oval discs on the lawn)
  const KD_LISE_W = 3.5;
  function kdLise(o) {
    const T = API.T, ex0 = o.excluded; if (!ex0 || !T || !T.sf || !T.br || !T.bl) return 0;
    o.excluded = (x, z, ...r) => {
      if (ex0(x, z, ...r)) return true;
      const q = nrNear(x, z); if (!q || q.i < 0 || T.sf[q.i] !== 5) return true;
      const a = Math.abs(q.lat); if (!(a >= T.w) || a > T.w + KD_LISE_W || a > (q.lat > 0 ? T.br[q.i] : T.bl[q.i])) return true;
      const h = Math.sin(Math.floor(x * 2) * 127.1 + Math.floor(z * 2) * 311.7) * 43758.5453;
      return h - Math.floor(h) < 0.5;
    };
    return 0.5;
  }

  // the grandstand (def.sk.stand: its OpenStreetMap outline as a box [x, z, length, width, angle]): one straight building where the map
  // has it, askew to the bend behind the gravel (19-48 m from the centre line), its tiers facing the lap over the whole outline. The map
  // has no height: 7 m to the top of the back wall, the data's height for a building of this size without one (tools/kildare/build.py).
  // Concrete tiers and a seated crowd on each (World.people's seats take the crowd's strips, as on the builder's own stands)
  function kdStand({ scen, exclPush, CR, root }, st) {
    const S = (API.T.def.sk || {}).stand; if (!S || S.length < 5) return null;
    const [cx, cz, L, W, deg] = S, a = deg * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), H = 7, F0 = 0.3, BK = 0.35;
    const ROWS = Math.max(2, Math.round((W - F0 - BK) / 0.95)), DEP = (W - F0 - BK) / ROWS, RISE = (H - 1.75) / (ROWS - 1), M = Math.max(2, Math.round(L / 5));
    let nx = -uz, nz = ux; if (nrNear(cx + nx * W, cz + nz * W).dd > nrNear(cx - nx * W, cz - nz * W).dd) { nx = -nx; nz = -nz; }   // (the front: the long side nearer the lap)
    const at = (t, o) => [cx + ux * t + nx * (W / 2 - o), cz + uz * t + nz * (W / 2 - o)], CONC = [[0.7, 0.71, 0.74], [0.58, 0.59, 0.62], [0.62, 0.63, 0.66]], W1 = [1, 1, 1];
    let gy = -1e9, lo = 1e9; for (let m = 0; m <= M; m++) for (const o of [0, W / 2, W]) { const h = nrGround(...at(-L / 2 + L * m / M, o)); gy = Math.max(gy, h); lo = Math.min(lo, h); }
    gy += 0.1; lo -= 0.5;   // (one level floor on the highest ground under it, the walls down into the lowest)
    // the game's barrier (the line of the crash, which stays) runs up to 5 m inside the outline's south corner: no tier within 1.5 m of
    // it, so each bay of the stand begins with the first tier clear of it at both its ends (the rest of the outline as the map has it)
    const T = API.T, clear = (x, z) => { let bi = 0, bd = 1e9; for (let i = 0; i < T.N; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } return Math.sqrt(bd) >= Math.max(T.bl[bi], T.br[bi]) + 1.5; };
    const ts = [], k0 = []; for (let m = 0; m <= M; m++) { const t = -L / 2 + L * m / M; let k = 0; while (k < ROWS - 2 && !clear(...at(t, k * DEP))) k++; ts.push(t); k0.push(k); }
    const profOf = (kf) => { const pr = [[kf * DEP, lo]]; let y = gy; for (let k = kf; k < ROWS; k++) { y = gy + 0.55 + k * RISE; pr.push([F0 + k * DEP, y], [F0 + (k + 1) * DEP, y]); } pr.push([W - BK, y + 1.2], [W, y + 1.2], [W, lo]); return pr; };
    const ptsOf = (pr, t) => pr.map(([o, yy]) => { const [x, z] = at(t, o); return [x, yy, z]; }), cg = new GB(true), kS = [];
    const endWall = (pr, t, ti) => {   // an end wall: strips from the profile down into the ground (ti: a place along the stand inside it)
      const P = ptsOf(pr, t), g = scen.get(P[1][0], P[1][2]), n = pr.length, [ix, iz] = at(ti, W / 2), ins = [ix, gy + 1, iz];
      for (let e = 0; e + 2 < n; e++) { const p = P[e], q = P[e + 1]; if (Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.01) continue;   // (the risers: no strip)
        g.quadO(p, q, [q[0], lo, q[2]], [p[0], lo, p[2]], CONC[1], ins); }
    };
    for (let m = 0; m < M; m++) {   // the concrete: the front, riser and tread per tier, the back wall; each face looks out of the stand
      const kf = Math.max(k0[m], k0[m + 1]), pr = profOf(kf), A = ptsOf(pr, ts[m]), B = ptsOf(pr, ts[m + 1]), g = scen.get(A[1][0], A[1][2]), n = pr.length; kS.push(kf);
      for (let e = 0; e + 1 < n; e++) {
        const a0 = A[e], a1 = A[e + 1], b0 = B[e], b1 = B[e + 1], up = Math.abs(a1[1] - a0[1]) < 0.05, om = (pr[e][0] + pr[e + 1][0]) / 2, ym = (a0[1] + a1[1]) / 2;
        const [ix, iz] = at(ts[m], up ? om : e >= n - 3 ? om - 1 : om + 1);   // (treads: below; risers: behind; the back wall: in front)
        g.quadO(a0, a1, b1, b0, up ? CONC[0] : e >= n - 3 ? CONC[1] : CONC[2], [ix, up ? ym - 1 : ym, iz]);
      }
      for (let k = kf; k < ROWS; k++) {   // the crowd on the treads (a strip on each tier)
        const j = (k - kf) * 2, a0 = A[1 + j], a1 = A[2 + j], b0 = B[1 + j], b1 = B[2 + j], v = (k * 0.11) % 1, len = L / M, u0 = m * len / 12;
        cg.quadUp([a0[0], a0[1] + 0.02, a0[2]], [a1[0], a1[1] + 0.02, a1[2]], [b1[0], b1[1] + 0.02, b1[2]], [b0[0], b0[1] + 0.02, b0[2]], [W1, W1, W1, W1], [[u0, v], [u0, v + 0.1], [u0 + len / 12, v + 0.1], [u0 + len / 12, v]]);
      }
    }
    endWall(profOf(kS[0]), ts[0], ts[1]); endWall(profOf(kS[M - 1]), ts[M], ts[M - 1]);
    for (let m = 1; m < M; m++) if (kS[m] !== kS[m - 1]) { const lowM = kS[m] < kS[m - 1] ? m : m - 1; endWall(profOf(kS[lowM]), ts[m], (ts[lowM] + ts[lowM + 1]) / 2); }   // (a step between two bays: the longer one's side)
    const rows = ts.map(t => ({ t }));
    for (const r of rows) { const [x, z] = at(r.t, W / 2); exclPush(x, z, W / 2 + 6); CR.exclAdd(x, z, W / 2 + 3); }
    const tx = API.rbCrowdTex(false), cm = new THREE.Mesh(cg.geometry(), API.crowdUV(new THREE.MeshLambertMaterial({ map: tx, vertexColors: true }), 1, 0.11, 0.1));
    cm.matrixAutoUpdate = false; cm.updateMatrix(); cm.name = 'kildare grandstand crowd'; root.add(cm);
    st.stand = ROWS; return tx;
  }

  // --- the lawn (the user's answer to question 689, 25. 12. 2026: »Naredi še bolj podrobno (trava, drevesa, hiše)«) ---
  // The shared grass picture is 5.5 cm a pixel: from the camera behind the car its blades read as dots. This is the track's own:
  // 512 px = 7.7 m seen from above, tufts of bent blades 4 to 6 cm wide and 15 to 45 cm long (as wide as the camera can show them),
  // r the blades' tone, g and b the relief's slope along the world's x and z, a the heads of the flowers.
  // The colours stay the vertex colours' over the shared picture's average (World.rastje measures them), so only the detail changes.
  const KD_GS = 512, KD_GM = 0.13; let kdGPix = null, kdGMean = 0.5;   // (KD_GM: tiles a metre)
  function kdGrassPix() {
    if (kdGPix) return kdGPix;
    const S = KD_GS, M = S - 1, R = rng(8801), H = new Float32Array(S * S), C = new Float32Array(S * S), F = new Uint8Array(S * S);
    const nz = API.nrPN(16, 8802), n2 = API.nrPN(64, 8803);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) C[j * S + i] = 0.2 + n2(i / S, j / S) * 0.14;   // the thatch between the tufts, in their shade
    const blade = (x, y, a, L, w, t, h) => {   // a bent blade: widest a third of the way out, its foot in the dark, its tip the highest and the lightest
      const b = (R() - 0.5) * 0.09;
      for (let s = 0; s < L; s++) {
        const u = s / L, hw = w * (u < 0.3 ? 0.6 + u * 1.33 : 1 - (u - 0.3) * 1.2), z = h * (0.25 + 0.75 * Math.sin(Math.min(1, u * 1.25) * 1.57)), c = Math.cos(a), d = Math.sin(a);
        for (let q = -Math.ceil(hw); q <= hw; q += 0.7) {
          const k = ((Math.round(y + c * q) & M) * S) + (Math.round(x - d * q) & M);
          if (z >= H[k]) { H[k] = z; C[k] = t * (0.52 + 0.55 * Math.min(1, u * 1.5)) * (1 - 0.13 * q / (hw + 0.5)); F[k] = 0; }
        }
        x += c; y += d; a += b;
      }
    };
    const G = 15, N = Math.round(S / G);
    for (let e = 0; e < 2; e++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {   // tufts on a shaken grid, twice over: low and wide, then higher ones between them
      const x = (i + R() + e * 0.5) * S / N, y = (j + R() + e * 0.5) * S / N, v = nz((x / S) % 1, (y / S) % 1), big = 0.75 + v * 0.7, a0 = R() * 6.283, n = 8 + Math.floor(R() * 7), t0 = 0.62 + v * 0.3 + (R() - 0.5) * 0.24;
      for (let k = 0; k < n; k++) blade(x + (R() - 0.5) * 5, y + (R() - 0.5) * 5, a0 + (k + R() * 0.8) / n * 6.283, (10 + R() * 18) * big, 1.1 + R() * 0.95, clamp(t0 + (R() - 0.5) * 0.42, 0.25, 1.15), (0.5 + R() * 0.5) * big);
    }
    for (let k = 0; k < 420; k++) {   // the heads of daisies, clover and buttercups (which of them grows where: the shader)
      const x = R() * S, y = R() * S, r = 1.5 + R() * 1.4;
      for (let q = -3; q <= 3; q++) for (let p = -3; p <= 3; p++) { const d = Math.hypot(p, q); if (d <= r) { const m = ((Math.round(y + q) & M) * S) + (Math.round(x + p) & M); F[m] = Math.max(F[m], d < 0.9 ? 255 : 205); } }
    }
    const d = new Uint8Array(S * S * 4); let sum = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const k = j * S + i, o = k * 4, sx = H[j * S + ((i + 1) & M)] - H[j * S + ((i - 1) & M)], sy = H[((j + 1) & M) * S + i] - H[((j - 1) & M) * S + i], c = clamp(C[k] * 0.86, 0, 1);
      d[o] = c * 255; d[o + 1] = clamp(0.5 + sx * 0.45, 0, 1) * 255; d[o + 2] = clamp(0.5 + sy * 0.45, 0, 1) * 255; d[o + 3] = F[k]; sum += c;
    }
    kdGMean = sum / (S * S); return kdGPix = d;
  }
  function kdGrassTex() {   // (the pixels are drawn once and kept; the texture is fresh in every build and freed with it)
    const t = new THREE.DataTexture(kdGrassPix(), KD_GS, KD_GS, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = API.LOD.tier < 1 ? 1 : 2; t.needsUpdate = true;
    return t;
  }
  // the noise and the lawn's tone from place to place, the same for the ground (kdGround) and for the tufts that stand on it (kdTuftMat)
  const KD_NOISE = `float kdH(vec2 p){ p = fract(p*vec2(0.1031,0.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
float kdN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(kdH(i),kdH(i+vec2(1.0,0.0)),f.x),mix(kdH(i+vec2(0.0,1.0)),kdH(i+vec2(1.0,1.0)),f.x),f.y); }
vec3 kdTone(vec3 c, vec2 w, float pat, float nat){
  float n1 = kdN(w*0.025)*0.65 + kdN(w*0.07+13.1)*0.35, n2 = kdN(w*0.045+57.3);
  c *= mix(1.0, 0.84 + 0.3*n1, pat); c = mix(c, c*vec3(1.12,1.04,0.7), smoothstep(0.62,0.95,n2)*0.6*pat);
  if (nat > 0.0) { float g = clamp((c.g - max(c.r, c.b)) * 8.0, 0.0, 1.0), L = dot(c, vec3(0.3,0.59,0.11)); c = mix(c, mix(vec3(L),c,0.72)*vec3(1.04,0.96,0.86), nat*g); }
  return c; }`;
  const kdPat = { value: 1 };   // (kdPat: the patches' strength, one for both)
  // Winter: the season switch (js/render.js, shared) lays its picture of snow on the grass material; that is how this file's own
  // shaders know that there is snow (read at every draw, so it follows the season chosen in the menu)
  let kdTla = null, kdKoren = null;   // (kdKoren: the world's root, once its trees stand)
  const kdZima = { get value() { const U = kdTla && kdTla.userData; return U && U.snowMap && kdTla.map === U.snowMap ? 1 : 0; } };
  // (the rain, 0..1: the shared cloud shadows fade as it comes, js/render.js; read from them)
  const kdDez = { get value() { const c = kdOut && kdOut.dyn && kdOut.dyn.clouds; return c && c.k0 ? 1 - c.K.value / c.k0 : 0; } };
  let kdOut = null;
  API.sync.push((other) => { kdTla = null; kdKoren = null; kdOut = null; if (other) kdGPix = kdNPix = kdDolC = null; });   // (they hold the whole world they are from: not through the other tracks; nor the pixels of the lawn and of its noises, 2 MB)
  function kdSneg(m) {   // snow on what faces up: the roofs, the sills, the chimneys' tops (summer and autumn: as built)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uKdZ = kdZima;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vKdU;')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvKdU = normalize(mat3(modelMatrix) * objectNormal).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uKdZ; varying float vKdU;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.83, 0.87, 0.92) + diffuseColor.rgb * 0.12, uKdZ * smoothstep(0.3, 0.55, vKdU));');
    };
    m.customProgramCacheKey = () => 'kdSneg';
    return m;
  }
  // The ground fills most of the picture, and its six noises a pixel made a frame 40-48 % dearer (measured on LOW) than the shared
  // grass. The same noises, drawn once into one small picture of the land (2 m a texel, mirrored past its edges): r and g the two tones of
  // kdTone (g above the middle; below it the wet hollows, kdMokro), b the clumps, a the drifts of flowers (above the middle the daisies, below it the buttercups). One look-up instead of the six
  // The wet hollows (docs/proge/kildare-raziskava.md: heavy till that drains badly, water standing in the hollows of the pasture): the
  // heights' own grid (def.dem) against its mean within 48 m, wet from half a metre lower on, and the look's own damp patches (colMod,
  // the rushes of js/world-realizem-bt.js stand in them). Behind the barriers only, from 1.5 m on: the lap's own lawn is drained.
  // Where the ground is low is measured, how wet it is and the pools' outlines are assumed
  let kdDolC = null;
  function kdDol(x, z) {
    const D = API.T.def.dem; if (!D || !D.b64) return 0;
    if (!kdDolC || kdDolC.D !== D) {
      const b = atob(D.b64), n = D.nx, m = D.nz, C = new Float32Array(n * m);
      for (let j = 3; j < m - 3; j++) for (let i = 3; i < n - 3; i++) { let q = 0; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) q += b.charCodeAt((j + v) * n + i + u); C[j * n + i] = (q / 49 - b.charCodeAt(j * n + i)) * D.step; }
      kdDolC = { D, C };
    }
    const u = (x - D.x0) / D.cell, v = (z - D.z0) / D.cell, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i > D.nx - 2 || j > D.nz - 2) return 0;
    const C = kdDolC.C, k = j * D.nx + i, a = u - i, c = v - j; return lerp(lerp(C[k], C[k + 1], a), lerp(C[k + D.nx], C[k + D.nx + 1], a), c);
  }
  function kdMokro(x, z) {
    const w = Math.max(sstep(0.35, 0.95, kdDol(x, z)), 0.8 * sstep(0.62, 0.84, API.NR.n1(x * 1.1 + 140, z * 1.1 - 260))); if (w < 0.02) return 0;
    const T = API.T, r = nrNear(x, z); if (!r || r.i < 0 || !T.br || !T.bl) return w;
    return w * sstep(1.5, 5, Math.abs(r.lat) - (r.lat > 0 ? T.br : T.bl)[r.i]);
  }
  const KD_NS = 512, KD_NM = 2;
  let kdNPix = null;
  function kdNoisePix() {
    if (kdNPix) return kdNPix;
    const fr = (v) => v - Math.floor(v), H = (x, y) => { let a = fr(x * 0.1031), b = fr(y * 0.103); const t = a * (b + 33.33) + b * (a + 33.33); a += t; b += t; return fr((a + b) * a); };
    const grid = (f, o) => {   // one noise over the whole picture: its lattice first, then the pixels between
      const w0 = -KD_NS * KD_NM / 2, i0 = Math.floor(w0 * f + o), n = Math.ceil(KD_NS * KD_NM * f) + 3, G = new Float32Array(n * n), I = new Int32Array(KD_NS), F = new Float32Array(KD_NS), out = new Float32Array(KD_NS * KD_NS);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) G[j * n + i] = H(i0 + i, i0 + j);
      for (let i = 0; i < KD_NS; i++) { const v = (w0 + (i + 0.5) * KD_NM) * f + o, e = Math.floor(v), q = v - e; I[i] = e - i0; F[i] = q * q * (3 - 2 * q); }
      for (let j = 0; j < KD_NS; j++) for (let i = 0; i < KD_NS; i++) { const k = I[j] * n + I[i], u = F[i], a = G[k] + (G[k + 1] - G[k]) * u, b = G[k + n] + (G[k + n + 1] - G[k + n]) * u; out[j * KD_NS + i] = a + (b - a) * F[j]; }
      return out;
    };
    const a = grid(0.025, 0), b = grid(0.07, 13.1), c = grid(0.045, 57.3), e = grid(0.31, 3.7), f = grid(0.16, 21.7), h = grid(0.06, 81.3), d = new Uint8Array(KD_NS * KD_NS * 4);
    for (let k = 0; k < KD_NS * KD_NS; k++) {
      const t = clamp((f[k] - 0.5) / 0.22, 0, 1), dr = t * t * (3 - 2 * t);
      d[k * 4] = (a[k] * 0.65 + b[k] * 0.35) * 255; const wt = kdMokro((k % KD_NS + 0.5 - KD_NS / 2) * KD_NM, (Math.floor(k / KD_NS) + 0.5 - KD_NS / 2) * KD_NM);
      d[k * 4 + 1] = 127.5 + (wt > 0 ? -127 * wt : 127 * sstep(0.62, 0.95, c[k])); d[k * 4 + 2] = e[k] * 255; d[k * 4 + 3] = 127.5 + (h[k] < 0.56 ? 127 : -127) * dr;
    }
    return kdNPix = d;
  }
  function kdNoiseTex() {
    const t = new THREE.DataTexture(kdNoisePix(), KD_NS, KD_NS, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return t;
  }
  const KD_GLSL0 = `varying vec2 vKdW; varying float vKdD; uniform vec3 uKdAvg; uniform sampler2D uKdT, uKdN; uniform float uKdNat, uPat, uKdZ, uKdR;`;
  // (the material's own picture is looked up only where the ground is not all grass: the grass below has its own colour)
  const KD_MAPA = `if (gg < 1.0) {
            #ifdef USE_MAP
              diffuseColor *= mapTexelToLinear(texture2D(map, vUv));
            #endif
          }`;
  const kdColor0 = (M) => `#include <color_fragment>
        float kdE = 0.0;
        { vec3 gc = diffuse * vColor * uKdAvg;
          float gg = clamp((gc.g - max(gc.r, gc.b)) * 12.0, 0.0, 1.0) * (1.0 - uKdZ);
          ${KD_MAPA}
          if (gg < 1.0 && uKdR > 0.0) diffuseColor.rgb *= mix(vec3(1.0), vec3(0.56, 0.54, 0.52), uKdR);   // (bare earth in the rain: dark, as the road beside it)
          if (uKdZ > 0.0) {   // (snow over the bare earth: the earth's own hue times the snow was violet; now grey-white, a little soiled where the earth is)
            float l0 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), so = clamp((vColor.r - vColor.g) * 5.0, 0.0, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, min(l0, 0.93) * mix(vec3(0.98, 1.0, 1.03), vec3(0.94, 0.92, 0.89), so * 0.6), uKdZ);
          }
          if (gg > 0.0) {
            vec4 nz = texture2D(uKdN, vKdW*${(1 / (KD_NS * KD_NM)).toFixed(8)}+0.5), tN = texture2D(uKdT, vKdW*${KD_GM.toFixed(3)});
            gc *= mix(1.0, 0.84 + 0.3*nz.r, uPat); gc = mix(gc, gc*vec3(1.12,1.04,0.7), max(0.0, nz.g*2.0-1.0)*0.6*uPat);
            gc = mix(gc, mix(vec3(dot(gc, vec3(0.3,0.59,0.11))),gc,0.72)*vec3(1.04,0.96,0.86), uKdNat*gg);
            float bl = tN.r - ${M}, far = smoothstep(60.0, 170.0, vKdD), dr = nz.a*2.0 - 1.0;
            gc *= (1.0 + bl*1.3 + (nz.b-0.5)*0.3) * mix(vec3(0.93,0.99,1.1), vec3(1.07,1.02,0.84), clamp(0.5 + bl*1.8, 0.0, 1.0));
            gc = mix(gc, dr > 0.0 ? vec3(0.86,0.87,0.8) : vec3(0.88,0.74,0.16), tN.a * abs(dr) * (1.0-far) * 0.85);
            float mo = clamp(1.0 - nz.g*2.0, 0.0, 1.0);   // (wet ground: dark and olive in the hollows; the mud and the pools only in the rain, a few on the lawn too: on a dry day they looked like grey patches, and nothing of them is worked out then)
            gc *= mix(vec3(1.0), vec3(0.60,0.60,0.54), max(mo, uKdR*0.2));
            if (uKdR > 0.0) {
              float wp = nz.b + bl*0.28 - mix(1.02 - 0.32*mo, 0.86 - 0.30*mo + 0.08*nz.r, uKdR);
              gc = mix(gc, vec3(0.19,0.165,0.10), smoothstep(-0.14, 0.0, wp)*max(mo, uKdR*0.6)*0.6*min(uKdR*4.0, 1.0));
              #ifdef USE_FOG
                gc = mix(gc, fogColor*mix(0.5, 0.72, uKdR)*(0.88 + 0.24*nz.a), smoothstep(0.0, 0.26, wp + (tN.r - 0.5)*0.16)*0.72*min(uKdR*4.0, 1.0));   // (shallow at its rim: the blades stand out of it)
              #endif
            }
            diffuseColor.rgb = mix(diffuseColor.rgb, gc, gg);
            #if NUM_DIR_LIGHTS > 0
              vec3 kdL = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz;
              kdE = -dot(tN.gb - 0.502, kdL.xz) * 1.8 / max(kdL.y, 0.45) * gg;
            #endif
          }
        }`;
  function kdGround(m, ownTex) {   // (LK.ground: the shared builder's one ground material, the terrain, the verges and the mown bands; no draw call and no vertex more)
    m.userData.uPat = kdPat; kdPat.value = 1; kdTla = m;
    const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22], t = ownTex(kdGrassTex()), M = kdGMean.toFixed(4), nat = (API.T && API.T.def && API.T.def.grassNat) || 0, tn = ownTex(kdNoiseTex());
    m.userData.grassLook = true;   // (the shared look leaves the material alone: its tones are repeated here)
    m.onBeforeCompile = (sh) => {
      if (kdKoren) kdKoren.traverse(o => { if (o.material === m) o.renderOrder = 1; });   // (the ground after everything else solid: a pixel of it under the road, a house or a crown is never worked out; the picture is the same)
      sh.uniforms.uKdAvg = { value: new THREE.Vector3(avg[0], avg[1], avg[2]) }; sh.uniforms.uKdT = { value: t }; sh.uniforms.uKdNat = { value: nat }; sh.uniforms.uPat = kdPat; sh.uniforms.uKdZ = kdZima; sh.uniforms.uKdR = kdDez; sh.uniforms.uKdN = { value: tn };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKdW; varying float vKdD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvKdW = (modelMatrix * vec4(transformed, 1.0)).xz; vKdD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + KD_GLSL0).replace('#include <map_fragment>', '').replace('#include <color_fragment>', kdColor0(M))
        .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (uKdZ > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * vec3(0.985, 1.0, 1.025), 0.85 * uKdZ);   // (after the shared band at the road edge: its earth was pink under the snow)')
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + kdE, 0.5, 1.5 );');
    };
    m.customProgramCacheKey = () => 'kdGround';
    m.needsUpdate = true;
  }

  // --- the circuit's one picture for what stands up from the ground: the grass, the leaves, the houses' surfaces ---
  // Drawn here (no photo, no file), 1024 x 1024 (512 on the phone's tier), v down the picture as the pixels lie. Rows:
  //   0-128     four tufts of grass, 256 px each: blades, blades with seed heads, clover and daisies, buttercups
  //   128-384   four sprays of leaves, 256 px each: ash twice, hawthorn, leaves with no gap (the inside of a crown, a hedge)
  // The cut-outs' clear pixels carry their row's mean colour (no dark rims), and each smaller level of the picture keeps the row's share
  // of solid pixels at the material's cut (alphaTest 0.5), so the grass and the leaves do not thin out with the distance.
  const KD_A = 1024, KD_AR = [[0, 128, 1, 0, 1024], [128, 384, 1, 0, 768], [128, 384, 0, 768, 1024], [384, 1024, 0, 0, 1024]];
  // the buildings' pictures in the atlas (question 689): their corners lower left, lower right, upper right, upper left. rib: 2.4 m of ribbed sheet
  const kdPic = (x0, y0, x1, y1) => [[x0, y1], [x1, y1], [x1, y0], [x0, y0]].map(p => [p[0] / KD_A, p[1] / KD_A]);
  const KD_H = { win: kdPic(1, 833, 159, 991), sash: kdPic(161, 833, 319, 991), door: kdPic(321, 833, 415, 1023), roll: kdPic(417, 833, 607, 1023), rib: kdPic(609, 833, 735, 1023), brick: kdPic(737, 833, 863, 1023), glass: kdPic(865, 833, 991, 991), plain: kdPic(1002, 1002, 1014, 1014) };
  const kdSlate = (a, b, len) => kdPic(a * 128, 386, b * 128, 386 + Math.min(252, len * 64));   // slates from a to b m along the ridge, len m down the slope
  const kdRend = (a, b, v0, v1) => kdPic(a * 64, 830 - 188 * v1, b * 64, 830 - 188 * v0);   // render from a to b m along the wall, from v0 to v1 of its height (0 the foot, 1 under the eaves)
  function kdAtlasPix(S) {
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }), R = rng(8811);
    g.scale(S / KD_A, S / KD_A);
    const css = (t, h) => 'rgb(' + h.map(v => Math.round(clamp(v * t, 0, 1) * 255)).join(',') + ')';
    // a blade from its foot to its tip, rising first, then bent outwards; dark at the foot, light at the tip
    const blade = (x, y, tx, ty, w, t, h) => {
      const mx = x + (tx - x) * 0.22, my = y + (ty - y) * 0.66, f = g.createLinearGradient(x, y, tx, ty);
      f.addColorStop(0, css(t * 0.4, h)); f.addColorStop(0.45, css(t * 0.8, h)); f.addColorStop(1, css(t * 1.08, h));
      g.fillStyle = f; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(mx - w * 0.55, my, tx, ty); g.quadraticCurveTo(mx + w * 0.55, my, x + w / 2, y); g.closePath(); g.fill();
    };
    const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); };
    for (let q = 0; q < 4; q++) {
      const x0 = q * 256, yb = 126; g.save(); g.beginPath(); g.rect(x0 + 2, 1, 252, 126); g.clip();
      const n = 34;
      for (let k = 0; k < n; k++) {   // the far blades first, long and dark, the near ones last, shorter and lighter
        const u = k / (n - 1), a = (R() - 0.5) * 2, x = x0 + 128 + a * 58 + (R() - 0.5) * 16, L = (1 - u * 0.5) * (74 + R() * 48), tx = x + a * 44 + (R() - 0.5) * 34, t = 0.56 + u * 0.3 + (R() - 0.5) * 0.2, y = R();
        blade(x, yb + 2, clamp(tx, x0 + 6, x0 + 250), Math.max(4, yb - L), 9 + R() * 7, t, y < 0.1 ? [0.98, 0.98, 0.62] : [0.86 + R() * 0.05, 1, 0.66 + R() * 0.2]);
      }
      if (q === 1) for (let k = 0; k < 9; k++) {   // the seed heads, straw
        const x = x0 + 60 + R() * 136, tx = clamp(x + (x - x0 - 128) * 0.4 + (R() - 0.5) * 18, x0 + 10, x0 + 246), ty = 6 + R() * 26;
        g.strokeStyle = css(0.78, [0.95, 0.9, 0.58]); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, yb); g.quadraticCurveTo(x, 70, tx, ty + 16); g.stroke();
        for (let e = 0; e < 6; e++) dot(tx + (R() - 0.5) * 4, ty + e * 5, 3.4 - Math.abs(e - 2.5) * 0.5, css(0.8 + R() * 0.16, [1, 0.88, 0.58]));
      }
      if (q >= 2) for (let k = 0; k < (q === 2 ? 13 : 9); k++) {   // the flowers on their stalks: daisies and white clover; buttercups
        const x = x0 + 30 + R() * 196, y = 22 + R() * 52, white = q === 2;
        g.strokeStyle = css(0.6, [0.86, 1, 0.7]); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0 + 128 + (x - x0 - 128) * 0.6, yb); g.lineTo(x, y); g.stroke();
        if (white) { dot(x, y, 6.5 + R() * 2, css(0.95, [1, 0.99, 0.95])); dot(x, y, 2.4, css(0.95, [1, 0.8, 0.2])); } else { dot(x, y, 6 + R() * 2, css(0.98, [1, 0.84, 0.12])); dot(x, y, 2, css(0.8, [1, 0.7, 0.1])); }
      }
      g.restore();
    }
    // the leaves, y 128..384, four cells of 256: two sprays of ash (a leaf is four or five pairs of leaflets and one at its end), a twig of
    // hawthorn, and leaves with no gap between them, the same at its left and right edge (the inside of a crown, the body of a hedge)
    const leaf = (x, y, a, l, w, t, h) => {   // (a lens of two curves)
      const ca = Math.cos(a), sa = Math.sin(a), p = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v], e = p(l, 0), q = p(l * 0.42, w), r = p(l * 0.42, -w);
      g.fillStyle = css(t, h); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(q[0], q[1], e[0], e[1]); g.quadraticCurveTo(r[0], r[1], x, y); g.closePath(); g.fill();
    };
    const hue = () => [0.84 + R() * 0.12, 1, 0.66 + R() * 0.16], cell = (q, fn) => { g.save(); g.beginPath(); g.rect(q * 256 + 3, 131, 250, 250); g.clip(); fn(q * 256 + 128, 256); g.restore(); };
    for (const q of [0, 1]) cell(q, (cx, cy) => {
      for (const [t, n] of [[0.46, 15], [0.68, 15], [0.9, 12]]) for (let k = 0; k < n; k++) {
        const a0 = R() * 6.283, d = Math.sqrt(R()) * 76, x = cx + Math.cos(a0) * d, y = cy + Math.sin(a0) * d, a = a0 + (R() - 0.5) * 1.7, l = 50 + R() * 26, m = R() < 0.5 ? 5 : 4, h = hue(), b = t * (0.9 + R() * 0.22), ca = Math.cos(a), sa = Math.sin(a);
        g.strokeStyle = css(b * 0.8, [0.9, 1, 0.6]); g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ca * l * 0.9, y + sa * l * 0.9); g.stroke();
        for (let i = 0; i < m; i++) { const u = (0.18 + 0.64 * i / (m - 1)) * l; for (const s of [-1, 1]) leaf(x + ca * u, y + sa * u, a + s * (1.05 - i * 0.1), 19 + R() * 4, 6.6, b * (s > 0 ? 1.06 : 0.9), h); }
        leaf(x + ca * l * 0.84, y + sa * l * 0.84, a, 21, 6.8, b * 1.05, h);
      }
    });
    cell(2, (cx, cy) => {
      for (let k = 0; k < 9; k++) { const a = k * 0.698 + R() * 0.4; g.strokeStyle = 'rgb(92,80,62)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92); g.stroke(); }
      for (const [t, n] of [[0.42, 130], [0.64, 140], [0.88, 95]]) for (let k = 0; k < n; k++) {
        const a0 = R() * 6.283, d = Math.sqrt(R()) * (92 + 16 * Math.sin(a0 * 5 + 1)), h = hue();
        const x = cx + Math.cos(a0) * d, y = cy + Math.sin(a0) * d, a = R() * 6.283, l = 12 + R() * 6, b = t * (0.88 + R() * 0.26);
        leaf(x, y, a, l, 5.4, b, h); leaf(x, y, a + 0.75, l * 0.72, 3.6, b * 0.96, h); leaf(x, y, a - 0.75, l * 0.72, 3.6, b * 1.04, h);   // (a lobed leaf)
      }
    });
    g.save(); g.beginPath(); g.rect(768, 128, 256, 256); g.clip(); g.fillStyle = css(0.26, [0.8, 1, 0.66]); g.fillRect(768, 128, 256, 256);
    for (let k = 0; k < 640; k++) {
      const x = 768 + R() * 256, y = 124 + R() * 260, a = R() * 6.283, l = 15 + R() * 13, w = 4.6 + R() * 2.4, b = (0.34 + 0.6 * k / 640) * (0.86 + R() * 0.28), h = hue();
      for (const e of [-256, 0, 256]) if (x + e > 736 && x + e < 1056) leaf(x + e, y, a, l, w, b, h);
    }
    g.restore();
    // the buildings' pictures, light and grey: the faces' own colours tint them (only the panes are bluish: Render's litWindows lights those)
    g.fillStyle = '#c6c5c0'; g.fillRect(0, 384, 1024, 640);
    const blot = (x, y, r, col, a) => { for (const e of [-1024, 0, 1024]) { if (x + e + r < 0 || x + e - r > 1024) continue; const f = g.createRadialGradient(x + e, y, 0, x + e, y, r); f.addColorStop(0, `rgba(${col},${a})`); f.addColorStop(1, `rgba(${col},0)`); g.fillStyle = f; g.fillRect(x + e - r, y - r, 2 * r, 2 * r); } };
    const fade = (x, y0, w, y1, col, a0, a1) => { const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, `rgba(${col},${a0})`); f.addColorStop(1, `rgba(${col},${a1})`); g.fillStyle = f; g.fillRect(x, y0, w, y1 - y0); };
    // the slates, 8 m by 4 m: courses 20 cm apart, a slate 25 cm wide, each in a grey of its own, the joints half a slate on from course to course; lichen and damp
    g.save(); g.beginPath(); g.rect(0, 384, 1024, 256); g.clip();
    for (let j = 0; j < 20; j++) {
      const y = 384 + j * 12.8, tn = []; for (let i = 0; i < 32; i++) tn.push(R());
      for (let i = 0; i <= 32; i++) { const x = (i - (j % 2 ? 0.5 : 0)) * 32, v = tn[i % 32]; g.fillStyle = css(0.66 + 0.3 * v, [1, 1.01, 1.035 - 0.05 * v]); g.fillRect(x, y, 32, 12.9); g.fillStyle = 'rgba(0,0,0,0.34)'; g.fillRect(x, y, 1.3, 12.8); }
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(0, y + 8.4, 1024, 1.8); g.fillStyle = 'rgba(0,0,0,0.46)'; g.fillRect(0, y + 10.4, 1024, 2.4);
    }
    for (let k = 0; k < 54; k++) { const w = R(); blot(R() * 1024, 384 + R() * 256, 12 + R() * 46, w < 0.4 ? '198,190,150' : w < 0.6 ? '128,140,96' : '34,36,42', 0.16 + R() * 0.16); }
    g.restore();
    // the render, 16 m by the wall's height: rough, weathered in patches and streaks, splashed at the foot, in the shade under the eaves
    g.save(); g.beginPath(); g.rect(0, 640, 1024, 192); g.clip();
    g.fillStyle = css(0.95, [1, 0.995, 0.98]); g.fillRect(0, 640, 1024, 192);
    for (let k = 0; k < 40; k++) blot(R() * 1024, 640 + R() * 192, 24 + R() * 60, R() < 0.5 ? '70,72,62' : '255,255,250', 0.05 + R() * 0.07);
    for (let k = 0; k < 6000; k++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,0.055)' : 'rgba(255,255,255,0.09)'; g.fillRect(R() * 1024, 640 + R() * 192, 1 + R() * 2, 1 + R() * 2); }
    for (let k = 0; k < 46; k++) fade(R() * 1020, 640, 1.5 + R() * 3.5, 680 + R() * 120, '72,76,62', 0.12 + R() * 0.1, 0);
    fade(0, 786, 1024, 832, '96,90,62', 0, 0.42); fade(0, 640, 1024, 670, '28,30,36', 0.46, 0);
    g.restore();
    // a pane: the sky in its top, the dark room in its bottom, a slanting reflection, the shade of the lintel; curtains drawn to its sides
    const pane = (x, y, w, h, cur) => {
      const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, 'rgb(150,166,177)'); f.addColorStop(0.45, 'rgb(74,90,101)'); f.addColorStop(1, 'rgb(28,41,54)'); g.fillStyle = f; g.fillRect(x, y, w, h);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      if (cur) { g.fillStyle = 'rgba(232,224,206,0.85)'; const s = cur > 0 ? x : x + w; g.beginPath(); g.moveTo(s, y); g.lineTo(s + cur * w * 0.46, y); g.quadraticCurveTo(s + cur * w * 0.3, y + h * 0.6, s + cur * w * 0.2, y + h); g.lineTo(s, y + h); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.13)'; g.beginPath(); g.moveTo(x + w * 0.5, y); g.lineTo(x + w * 0.86, y); g.lineTo(x + w * 0.36, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();
      g.restore(); fade(x, y, w, y + Math.min(12, h * 0.3), '0,0,0', 0.5, 0);
      g.strokeStyle = 'rgba(40,42,46,0.55)'; g.lineWidth = 1.6; g.strokeRect(x, y, w, h);
    };
    const FRW = '#f4f4ef';
    g.fillStyle = FRW; g.fillRect(0, 832, 320, 160); pane(12, 844, 64, 136, 1); pane(86, 844, 62, 36, 0); pane(86, 890, 62, 90, -1);   // a casement window with its vent
    pane(172, 844, 64, 60, 1); pane(246, 844, 62, 60, -1); pane(172, 914, 64, 66, 1); pane(246, 914, 62, 66, -1);   // a sash window, two panes over two
    g.fillStyle = 'rgba(60,62,66,0.5)'; g.fillRect(160, 906, 160, 3);
    // the door: two panes over four panels, its handle
    g.fillStyle = '#ecebe6'; g.fillRect(320, 832, 96, 192); pane(332, 846, 32, 48, 0); pane(372, 846, 32, 48, 0);
    for (const [x, y, h] of [[332, 906, 50], [372, 906, 50], [332, 968, 42], [372, 968, 42]]) { g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(x, y, 32, h); g.fillStyle = '#dddcd6'; g.fillRect(x + 3, y + 3, 29, h - 3); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x + 28, y + 3, 3, h - 3); }
    dot(326, 934, 3.6, '#ffe9a0'); fade(320, 832, 96, 844, '0,0,0', 0.45, 0);
    // a roller door of 24 slats between its guides, its bottom rail; ribbed sheets, 8 ribs; bricks
    for (let k = 0; k < 24; k++) { fade(416, 832 + k * 8, 192, 838 + k * 8, '236,236,232', 1, 1); fade(416, 836 + k * 8, 192, 840 + k * 8, '70,72,74', 0.1, 0.75); }
    g.fillStyle = 'rgba(40,42,44,0.75)'; g.fillRect(416, 1012, 192, 12); g.fillRect(416, 832, 5, 192); g.fillRect(603, 832, 5, 192); fade(416, 832, 192, 858, '0,0,0', 0.5, 0); fade(416, 960, 192, 1012, '80,72,52', 0, 0.26);
    for (let k = 0; k < 8; k++) { const x = 608 + k * 16, f = g.createLinearGradient(x, 0, x + 16, 0); f.addColorStop(0, '#8f918f'); f.addColorStop(0.2, '#f2f2ee'); f.addColorStop(0.45, '#e2e2de'); f.addColorStop(0.6, '#c2c3c0'); f.addColorStop(1, '#bcbdba'); g.fillStyle = f; g.fillRect(x, 832, 16, 192); }
    for (let k = 0; k < 14; k++) fade(608 + R() * 122, 832, 2 + R() * 4, 900 + R() * 120, '96,84,60', 0.18, 0);
    fade(608, 976, 128, 1024, '84,80,58', 0, 0.3);
    g.fillStyle = '#cfcabd'; g.fillRect(736, 832, 128, 192); for (let j = 0; j < 22; j++) for (let i = -1; i < 6; i++) { const x = 736 + (i + (j % 2) / 2) * 25.6; g.fillStyle = css(0.7 + 0.28 * R(), [1, 0.97, 0.93]); const l = Math.max(736, x + 1.2), r = Math.min(864, x + 24.4); if (r > l) g.fillRect(l, 832 + j * 8.73 + 1.1, r - l, 7); }
    // office glass: two tall panes in grey aluminium, the blinds half down
    g.fillStyle = '#d3d6d6'; g.fillRect(864, 832, 128, 160); for (const x of [870, 931]) { pane(x, 839, 55, 146, 0); g.fillStyle = 'rgba(226,226,220,0.9)'; g.fillRect(x + 1, 840, 53, 46); for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(90,94,98,0.5)'; g.fillRect(x + 1, 844 + k * 5, 53, 1.4); } }
    g.fillStyle = '#d8d8d4'; g.fillRect(992, 832, 32, 160);
    g.fillStyle = '#fff'; g.fillRect(992, 992, 32, 32);   // a plain patch: faces with a colour of their own only
    const d0 = g.getImageData(0, 0, S, S).data, L = [{ data: new Uint8Array(d0.buffer.slice(0)), width: S, height: S }];
    const rc = ([a, b, , l, r], w) => [a, b, l, r].map(v => Math.round(v * w / KD_A));
    const cover = (d, w, [y0, y1, x0, x1], s) => { let n = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) if (d[(j * w + i) * 4 + 3] * s >= 127.5) n++; return n / Math.max(1, (y1 - y0) * (x1 - x0)); };
    const each = (w, [y0, y1, x0, x1], fn) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) fn((j * w + i) * 4); };
    const base = KD_AR.map((e) => {   // the mean colour of a cut-out part's solid pixels under its clear ones
      const d = L[0].data, q = rc(e, S), m = [0, 0, 0]; let n = 0; if (!e[2]) return null;
      each(S, q, k => { if (d[k + 3] > 200) { m[0] += d[k]; m[1] += d[k + 1]; m[2] += d[k + 2]; n++; } });
      each(S, q, k => { if (d[k + 3] < 8) { d[k] = m[0] / (n || 1); d[k + 1] = m[1] / (n || 1); d[k + 2] = m[2] / (n || 1); } });
      return cover(d, S, q, 1);
    });
    for (let w = S >> 1; w >= 1; w >>= 1) {
      const p = L[L.length - 1], s = p.data, W = p.width, d = new Uint8Array(w * w * 4);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        let r = 0, gg = 0, b = 0, a = 0, r1 = 0, g1 = 0, b1 = 0;
        for (let e = 0; e < 4; e++) { const k = ((j * 2 + (e >> 1)) * W + i * 2 + (e & 1)) * 4, A = s[k + 3]; r += s[k] * A; gg += s[k + 1] * A; b += s[k + 2] * A; a += A; r1 += s[k]; g1 += s[k + 1]; b1 += s[k + 2]; }
        const o = (j * w + i) * 4; if (a > 0) { d[o] = r / a; d[o + 1] = gg / a; d[o + 2] = b / a; } else { d[o] = r1 / 4; d[o + 1] = g1 / 4; d[o + 2] = b1 / 4; } d[o + 3] = a / 4;
      }
      L.push({ data: d, width: w, height: w });
    }
    for (let e = 1; e < L.length; e++) KD_AR.forEach((r, i) => {   // each level's alpha raised until as much of the part is solid as in the first
      const w = L[e].width, q = rc(r, w), d = L[e].data; if (!r[2] || q[1] <= q[0] || q[3] <= q[2]) return;
      let lo = 0.5, hi = 6; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (cover(d, w, q, m) < base[i]) lo = m; else hi = m; }
      each(w, q, k => { d[k + 3] = Math.min(255, d[k + 3] * hi); });
    });
    return L;
  }
  function kdAtlasTex(o) {
    const S = API.LOD.tier > 0 ? KD_A : KD_A / 2, L = kdAtlasPix(S), t = new THREE.DataTexture(L[0].data, S, S, THREE.RGBAFormat);
    t.mipmaps = L; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = false; t.anisotropy = API.LOD.tier < 1 ? 1 : 2; t.needsUpdate = true;
    if (o.out.ownTex) o.out.ownTex.push(t);
    return t;
  }

  // --- the grass that stands up from the lawn (question 689) ---
  // Tufts of bent blades over the lawn past the mown band by the road, taller and thicker along the barrier's foot (the mower does not
  // reach there) and in the pasture behind it. Ireland's roadside and pasture grasses with white clover, daisies and buttercups; which of
  // them grows where is assumed. A tuft is two cards leaning out from its middle, so that the camera, high behind the car, sees the
  // blades and not their edges; the wind bends them as it does the shared tufts (js/world.js tuftWindMat), each keeps to one of the four
  // pictures by its place, and its colour is the ground's under it.
  const KD_BLADE = 'vec3(0.51, 0.57, 0.43)';   // the picture's blades, their mean tone
  function kdTuftGeo() {
    const P = [], N = [], U = [], C = [], H = [0, 0, 0];
    for (let k = 0; k < 2; k++) {
      const a = k * 3.1416 + 0.4, c = Math.cos(a), s = Math.sin(a), w = 0.66, l = 0.26, b = 0.07;   // (the card's direction outwards, half its width, how far its top leans out, its foot from the middle)
      const V = [[-w, 0, b], [w, 0, b], [w, 1, b + l], [-w, 1, b + l]].map(([u, y, r]) => [c * r - s * u, y, s * r + c * u]), uv = [[0, 126 / KD_A], [0.25, 126 / KD_A], [0.25, 1 / KD_A], [0, 1 / KD_A]];
      for (const q of [0, 1, 2, 0, 2, 3]) { P.push(...V[q]); N.push(0, 1, 0); U.push(...uv[q]); C.push(1, 1, 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.userData.treeH = 0;   // (no tree: IChunks neither welds nor thins it out)
    return g;
  }
  function kdTuftMat(W, map) {
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), nat = (API.T.def || {}).grassNat || 0;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = W; sh.uniforms.uPat = kdPat; sh.uniforms.uKdNat = { value: nat }; sh.uniforms.uKdZ = kdZima;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind, uPat, uKdNat; varying float vKdY;\n' + KD_NOISE)
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvKdY = position.y;\n#ifdef USE_INSTANCING\nfloat kdK = floor(4.0 * fract(sin(dot(floor(instanceMatrix[3].xz * 8.0), vec2(12.9898, 78.233))) * 437.585));\nvUv.x += 0.25 * (length(instanceMatrix[1].xyz) > 0.34 ? mod(kdK, 2.0) : kdK);\n#endif')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23;\nvColor = kdTone(vColor, (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xz, uPat, uKdNat);\n#else\nfloat wPh = 0.0;\n#endif\n' +
          'float wK = position.y * position.y * 0.09;\ntransformed.x += wK * sin(uWind * 2.1 + wPh);\ntransformed.z += wK * 0.7 * sin(uWind * 1.63 + wPh * 1.3);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKdY; uniform float uKdZ;')
        .replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront')
        .replace('#include <color_fragment>', `{ float kdF = smoothstep(0.02, 0.06, diffuseColor.r - diffuseColor.g * 0.93);   // (the flowers and the seed heads keep their own colours, the blades take the ground's)
          const vec3 kdL = vec3(0.3, 0.59, 0.11); vec3 kdB = vColor * clamp(dot(diffuseColor.rgb, kdL) / dot(${KD_BLADE}, kdL), 0.74, 1.14) * mix(0.6, 1.03, smoothstep(0.0, 0.8, vKdY));   // the ground's own hue: dark down between the blades, as light as the lawn at their tips
          diffuseColor.rgb = mix(kdB, mix(diffuseColor.rgb * 0.92, vec3(0.66, 0.63, 0.57), uKdZ * 0.85), kdF); }`);
    };
    mat.customProgramCacheKey = () => 'kdTuft';
    return mat;
  }
  // Where they stand: over the lawn inside the barriers, thick and tall at the barrier's foot where no mower gets, and over the pasture
  // behind it, thinner with the distance. A chunk draws all of its tufts close by and fewer with the distance (they lie in it in no order),
  // none beyond KD_TR: past that a tuft is a pixel or two (in the rain a quarter nearer: the haze takes them sooner). None on the phone's tier.
  const KD_TC = 0.78, KD_TB = 30, KD_TR = 62, KD_TN = 16, KD_TP = 4.4;   // the grid (m), how far behind the barrier, the farthest drawn, all of them drawn up to there, how far off the pit lane
  function kdOnRace(x, z, r) {   // (within r of one of the other raceways' edges)
    const RW = (API.T.def.sk || {}).race || [], d2 = (KD_RACE_HW() + r) ** 2;
    for (const [, pts] of RW) for (let k = 0; k + 3 < pts.length; k += 2) { const ax = pts[k], az = pts[k + 1], dx = pts[k + 2] - ax, dz = pts[k + 3] - az, dd = dx * dx + dz * dz || 1e-6;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / dd)); if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < d2) return true; }
    return false;
  }
  function kdTrava(o, map) {
    const T = API.T, LOD = API.LOD, NR = API.NR, q = {}; if (!T.br || !T.bl || LOD.tier < 1) return 0;
    const W = o.out.dyn.wind || (o.out.dyn.wind = { value: 0 }), tu = new API.IChunks(kdTuftGeo(), kdTuftMat(W, map), 48), ex = o.excluded || (() => false), road = o.naCesti || (() => false), crH = API.crH;
    const avg = (o.tex && o.tex.grass && o.tex.grass.avgCol) || [0.345, 0.486, 0.22], VG = [0.9, 0.99, 0.86], P = KD_TB + 14;   // (VG: the builder's verge, world-rbring.js vg)
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < T.px.length; i += 8) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const L = [];
    for (let j = Math.floor((z0 - P) / KD_TC); j * KD_TC < z1 + P; j++) for (let i = Math.floor((x0 - P) / KD_TC); i * KD_TC < x1 + P; i++) {
      const x = (i + crH(i, j, 71)) * KD_TC, z = (j + crH(i, j, 72)) * KD_TC, r = nrNear(x, z); if (!r || r.i < 0) continue;
      const ri = r.i, sd = r.lat > 0 ? 1 : -1, a = Math.abs(r.lat), b = a - (sd > 0 ? T.br : T.bl)[ri]; if (b > KD_TB || a - T.w < 2.4) continue;
      const v = NR.n7(x, z) * 0.6 + NR.n4(x, z) * 0.4, foot = Math.max(0, 1 - Math.abs(b + 0.15) / 1.3), p = b < 1.5 ? 0.62 + v * 0.3 + foot * 0.4 : Math.max(0.12, 0.85 - b * 0.026) * (0.6 + v * 0.6);
      if (crH(i, j, 73) > p * LOD.dens) continue;
      if (road(x, z, 0.7)) continue; const pit = T.pitAt(ri * T.ds); if (pit && pit.sd === sd && a < pit.lout + KD_TP) continue;
      let y, c;
      if (b < 0) { if (T.surface(T.query(x, z, ri, q), 'look') !== 2) continue; const u = o.vergeAt ? o.vergeAt(ri, sd, a) : -9; if (u < -8) { y = nrGround(x, z); c = nrGCol(x, z); } else { y = T.hy[ri] + u; c = VG; } }
      else { if (kdOnRace(x, z, 0.8) || nrLCf(x, z, 3) > 0.25 || ex(x, z)) continue; y = nrGround(x, z); c = nrGCol(x, z); }
      const mo = b > 1.5 ? kdMokro(x, z) : 0, lo = mo > 0.3 && crH(i, j, 79) < 0.75 ? 1 : 0;   // (rushes in the wet hollows: darker, taller, narrower)
      if (lo) c = [c[0] * 0.78, c[1] * 0.72, c[2] * 0.66];
      const h = (1 + lo * 0.9) * (b < 1.5 ? 0.15 + v * 0.1 + foot * 0.3 : 0.24 + v * 0.24) * (0.8 + crH(i, j, 74) * 0.5), t = 0.92 + crH(i, j, 75) * 0.2 - foot * 0.14;
      L.push([crH(i, j, 78), x, y - 0.03, z, crH(i, j, 76) * 6.283, (0.36 + h * (lo ? 0.35 : 0.8 - foot * 0.55)) * (0.85 + crH(i, j, 77) * 0.4), h, [c[0] * avg[0] * t, c[1] * avg[1] * t, c[2] * avg[2] * t]]);
    }
    L.sort((a, b) => a[0] - b[0]); for (const [, x, y, z, r, s, h, c] of L) tu.add(x, y, z, r, s, h, c);
    const grp = new THREE.Group(); grp.name = 'kdTrava'; o.root.add(grp); tu.addTo(grp, false);
    grp.traverse(m => { if (!m.isInstancedMesh) return; if (m.instanceColor) m.instanceColor.ground = true;   // (the seasons paint it as grass)
      const n = m.count, x = m.position.x, z = m.position.z;
      m.onBeforeRender = (R, sc, cam) => { const e = cam.matrixWorld.elements, d = Math.hypot(e[12] - x, e[14] - z), w = 1 - 0.25 * kdDez.value, k = clamp((KD_TR * w - d) / ((KD_TR - KD_TN) * w), 0, 1); m.count = Math.round(n * k * k * (kdZima.value ? 0.4 : 1));   // (under the snow only the tallest show)
        };
    });
    return L.length;
  }

  // LK.extra: the buildings, the grandstand, the footbridge, the other raceways, the power lines, the horizon; before the crowds and the trees, which keep
  // clear of them
  // the marshals' two huts, as js/world-rbring.js builds them (LK.noPosts): the second stands at 636 m instead of 560 m, past the corner: the
  // fence now runs in front of the paddock's houses and the hut 2.4 m behind it would stand inside one (their places are an assumption)
  const KD_POSTS = [200, 636];
  function kdPosts({ scen, exclPush, CR }) {
    const T = API.T;
    for (const m of KD_POSTS) {
      const i = T.idx(T.startS + m), w = T.br[i] + 2.4, x = T.px[i] + T.nx[i] * w, z = T.pz[i] + T.nz[i] * w, y = nrGround(x, z), g = scen.get(x, z), hd = T.hd[i];
      const at = (a, b) => [x + T.tx[i] * a - T.nx[i] * b, z + T.tz[i] * a - T.nz[i] * b];   // (a metres along the road, b towards it)
      const [wx, wz] = at(0, 0.4), [fx, fz] = at(1.8, 0), [lx, lz] = at(-1.9, 0), [px, pz] = at(-1.9, 0.1), [gx, gz] = at(-1.9, 0.2);
      box(g, x, y - 0.2, z, 2.4, 2.5, 2.2, hd, [0.94, 0.94, 0.92], [0.95, 0.45, 0.1], true);
      box(g, wx, y + 1.1, wz, 1.6, 0.6, 2.25, hd, [0.2, 0.28, 0.36], null, true);
      // (third round) a floor on skids with a step, the roof's overhang, the door and the side windows, an extinguisher, brooms and a bin at the wall
      { const B = (a, b, u, l, t, w, col) => { const [bx, bz] = at(a, b); box(g, bx, y + u, bz, l, t, w, hd, col, null, true); };
        B(0, 0, 0.02, 2.9, 0.14, 2.8, [0.34, 0.31, 0.27]); B(0, 1.65, -0.08, 1.1, 0.14, 0.5, [0.42, 0.39, 0.33]); B(0, 0.15, 2.3, 2.8, 0.09, 2.9, [0.86, 0.4, 0.1]);
        B(0, 0.4, 1.02, 1.9, 0.1, 2.0, [0.9, 0.45, 0.1]); B(0, -1.12, 0.15, 0.85, 1.95, 0.04, [0.3, 0.33, 0.34]); B(1.21, 0, 1.15, 0.04, 0.55, 1.2, [0.2, 0.28, 0.36]);
        B(1.42, 0.75, 0.16, 0.24, 0.62, 0.24, [0.82, 0.1, 0.08]); B(1.42, 0.35, 0.16, 0.24, 0.62, 0.24, [0.82, 0.1, 0.08]); B(-1.4, -0.6, 0, 0.5, 0.85, 0.5, [0.16, 0.3, 0.2]); }
      API.cyl(g, fx, y, fz, 0.05, 4.2, 5, [0.85, 0.85, 0.87]); API.flags.add(fx, y + 4, fz, hd, [[0.98, 0.84, 0.1]], 0.9, 0.6);   // (the cloth waves: js/world-zastave.js)
      box(g, lx, y, lz, 0.14, 3.1, 0.14, hd, [0.5, 0.51, 0.54], null, true); box(g, px, y + 2.6, pz, 1.0, 0.75, 0.16, hd, [0.1, 0.1, 0.11]);   // the flag panel on its post, a green light towards the road
      box(g, gx, y + 2.72, gz, 0.62, 0.5, 0.04, hd, [0.35, 1.0, 0.4], null, true);
      exclPush(x, z, 5); CR.avoid(x, z, 2.5);
    }
  }
  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  function kdExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    kdOut = o.out;
    const T = API.T, st = { buildings: 0, garages: 0, tower: 0, bridge: 0, race: 0, prod: 0, pylons: 0, spans: 0, far: 0 };
    const gs = [new GB(true), new GB(true), new GB(true)], GS = (x, z) => gs[x < -180 ? 0 : x > 40 && z > -80 ? 2 : 1];   // (the houses in three meshes by place, the paddock, the pits, the car park: only the near one is drawn and throws a shadow)
    kdBuildings(o, st, GS); kdHall(GS(-67, -56), o.scen.get(-67, -56)); kdBridge(o, st); kdRace(o, st); kdShingle(o, st); kdPosts(o);
    // (popis #2125) the animals of js/world-zivali.js keep off the other raceways (tarmac flat on the ground: its cells do not show it;
    // two sheep stood on one): a place's own room and 6 m more from a raceway's edge, a walk's or a hop's length
    const RW = (T.def.sk || {}).race || [], RH = KD_RACE_HW();
    if (RW.length) o.out.lifeAvoid = (x, z, r) => { const d2 = (RH + r + 6) ** 2;
      for (const [, pts] of RW) for (let k = 0; k + 3 < pts.length; k += 2) { const ax = pts[k], az = pts[k + 1], dx = pts[k + 2] - ax, dz = pts[k + 3] - az, dd = dx * dx + dz * dz || 1e-6;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / dd)); if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < d2) return true; }
      return false; };
    o.out.floodLook = { band: [170, 19.8], k: 1.6, off: 0.12 };   // (the night's light on the lap: no bright blots, one even band along the road, the user's choice of 25. 12. 2026; since the merge of 28. 12. by the shared floodLook.band, js/render.js floodlights: the light times the asphalt's own colour)
    const ct = kdStand(o, st); if (ct && o.out.ownTex) o.out.ownTex.push(ct);
    if (API.soPower) API.soPower(o, st, KD_POLE, 4);   // (4: a far span's wires in 4 segments, not 8)
    if (T.def.far && API.rsFar) { o.out.dyn.far = API.rsFar(o.root, T.def.far, 'summer', 6, kdFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    if (World.ext.kildareDan) st.dan = World.ext.kildareDan(o);   // the race day (js/world-kildare-dan.js)
    API.ownRnd(() => {   // (grass, leaves, houses; the grass itself is sown when the trees stand: KD_WOODS.done)
      o.out.kdAtlas = kdAtlasTex(o); o.out.winMaps = (o.out.winMaps || []).concat(o.out.kdAtlas);   // (the houses' windows are lit in the evening: Render's litWindows)
      const mt = kdSneg(new THREE.MeshLambertMaterial({ map: o.out.kdAtlas, vertexColors: true }));
      for (const q of gs) { const e = q.geometry(), big = kdPoVelikosti(e, 0.5), m = new THREE.Mesh(e, mt), sr = kdPoVelikosti(e, 0.12); kdPrvi(m, big, (d) => (d < 25 ? Infinity : d < 90 ? sr : big)); m.name = 'kdHise'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); o.root.add(m); }
    });
    KD_DR = { o, map: o.out.kdAtlas, L: [], key: new Map(), t: null };
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    kildare: { ban: KD_BAN, at: KD_AT, nums: 0, shirts: KD_SHIRTS, smoke: false, camps: 0, seC: [1.02, 1.01, 0.92], gravel: true, noVid: true, mow: 0.35, verge: kdVerge, tableEnkrat: true,
      ground: kdGround, woods: KD_WOODS, extra: kdExtra, fl: { ie: IE }, ck: 1, vStep: 2, air: false,   // (vStep: every other verge section, a flat plain; ck 2: chunks twice as big, from most places much of the short circuit is in view: ck 1 drew 288 calls at most, ck 2 265, #1433)
      flags: { stand: [{ ie: 0.7, tm: 0.2, rb: 0.1 }, { ie: 0.6, tm: 0.25, rb: 0.15 }], ga: { ie: 0.65, tm: 0.25, rb: 0.1 }, camp: { ie: 0.8, tm: 0.2 }, pole: 'ie', podium: 'ie' },
      vid: [], poles: [-100, 30, -1], runoff: ['KILDARE', 'CILL DARA', 'ÉIRE'], straight: [-120, 25, -1],   // (the pit lane on the right of the finish straight)
      pitBox: KD_PITQ, lane: true, pitF: KD_PITF, pitOwn: true, pitGar: kdPitGar, gantryPit: true, pitGaps: [[-102, -55]],   // (def.pit: the apron from the pit wall to the OSM garages' front, 12.15 m past it; the garages and the tower: kdBuildings; the start gantry's leg on the pit wall, not at the lane's edge; pitGaps: the OSM garages end 102 m before the line, the last five boxes have none behind them: no team band, the boxes' lines end at the apron's edge)
      farm: { wall: [0.93, 0.92, 0.88], roof: [0.26, 0.27, 0.3], end: [0.92, 0.91, 0.87], barn: [0.5, 0.52, 0.5], barnRoof: [0.3, 0.33, 0.31], barnEnd: [0.5, 0.52, 0.5] },   // a white farmhouse under slate, a grey barn under dark sheeting
      noPosts: true,   // (the marshals' huts: kdPosts)
      barKind: (u, side) => (side > 0 && u * 1140.9 > 531.5 && u * 1140.9 < 590 ? 0 : undefined),   // (steel from 532 m on, as it was and as js/data/ograje.js has it: the def.walls entry that brings the fence in front of the houses would make it concrete)
      tvSkip: [1, 2, 4, 5, 6], recov: [3], photo: [0, 3, 7], jets: [[0.09, 0.61, 0.38], [0.95, 0.95, 0.95], [1.0, 0.53, 0.24]],   // (TV towers at the gravel right after the start and at the two hairpins)
      colMod: (P) => (x, z, c) => {   // the plain in summer: the pasture lush and deep green, in lighter and darker patches, rushes in the wet hollows; the fields grazed, cut for silage, barley; the paddock grey through the grass
        const n = P.n5(x * 0.55 + 310, z * 0.55 - 170), m = P.n3(x * 1.6 - 60, z * 1.6 + 40), k = 0.93 + (n - 0.5) * 0.2 + (m - 0.5) * 0.1;
        c[0] *= k * 0.93; c[1] *= k * 1.05; c[2] *= k * 0.93;
        { const fm = nrLCf(x, z, 0), wet = sstep(0.62, 0.84, P.n1(x * 1.1 + 140, z * 1.1 - 260)) * 0.4 * fm;
          c[0] = lerp(c[0], c[0] * 0.8, wet); c[1] = lerp(c[1], c[1] * 0.92, wet); c[2] = lerp(c[2], c[2] * 0.78, wet); }
        const f = nrLCf(x, z, 2);
        if (f > 0) { const t = P.n1(x * 0.3 - 700, z * 0.3 + 120), col = t < 0.5 ? [0.9, 1.06, 0.8] : t < 0.75 ? [1.12, 1.1, 0.72] : [1.3, 1.12, 0.6];
          c[0] = lerp(c[0], c[0] * col[0], f * 0.8); c[1] = lerp(c[1], c[1] * col[1], f * 0.8); c[2] = lerp(c[2], c[2] * col[2], f * 0.8); }
        const a = nrLCf(x, z, 3);
        if (a > 0) { const g = 0.52 + (m - 0.5) * 0.1; c[0] = lerp(c[0], g, a * 0.55); c[1] = lerp(c[1], g, a * 0.55); c[2] = lerp(c[2], g * 0.98, a * 0.55); }
      } },
  });
  /* Fewer draw calls at the start with a full field (22 cars: up to 320 at once): the finished world's small pieces of one and the same kind
     (the same material, name, shadows and order of drawing, the same attributes) are put together into larger ones, always the two that
     gain the most in the chase camera's views along the lap (kdPogledi: every 10 m, the start straight three times as heavy): a call
     saved where both are in the picture (or the shadows' box) is worth KD_KLIC corners, a piece now drawn with its neighbour, though it
     alone would be out of the view, costs its corners. Every triangle stays where it is, in the same order and colour; only the number
     of pieces changes. Left alone: the instanced ones, those with their own hook or drawn range (houses, trees, grass) and those another
     part of the world holds by reference (out). */
  const KD_KLIC = 4500;
  function kdPogledi(T) {
    const V = [], M = new THREE.Matrix4(), cam = new THREE.PerspectiveCamera(46, 2.17, 4, 250), sun = new THREE.OrthographicCamera(-60, 104, 46, -70, 10, 320);
    const fr = (c) => { c.updateMatrixWorld(true); c.updateProjectionMatrix(); return new THREE.Frustum().setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); };
    for (let d = 0; d < T.len; d += 10) { const i = T.idx((T.startS + d) % T.len), x = T.px[i], z = T.pz[i], y = T.hy ? T.hy[i] : 0, fx = T.nz[i], fz = -T.nx[i], w = d < 150 || d > T.len - 100 ? 3 : 1;
      cam.position.set(x - fx * 30, y + 28, z - fz * 30); cam.lookAt(x + fx * 8.6, y, z + fz * 8.6); sun.position.set(x - 62, y + 60, z + 84); sun.lookAt(x, y, z + 8);
      V.push({ w, f: fr(cam), s: fr(sun) }); }
    return V;
  }
  function kdZdruzi(out, T) {
    const held = new Set(), seen = new Set(), look = (v, d) => {
      if (!v || typeof v !== 'object' || seen.has(v) || ArrayBuffer.isView(v)) return; seen.add(v);
      if (v.isObject3D) { if (v !== out.root) held.add(v); return; } if (v.isTexture || v.isMaterial || v.isBufferGeometry || d > 4) return;
      for (const q of v instanceof Map || v instanceof Set ? v.values() : Array.isArray(v) ? v : Object.values(v)) look(q, d + 1); };
    for (const [k, v] of Object.entries(out)) if (k !== 'root') look(v, 0);
    const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), kinds = new Map(), st = { prej: 0, potem: 0 }, uses = new Map();
    out.root.updateMatrixWorld(true);
    out.root.traverse((m) => { if (m.geometry) uses.set(m.geometry, (uses.get(m.geometry) || 0) + 1); });
    const plain = (m) => { if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || !m.visible || m.children.length || Array.isArray(m.material) || own(m, 'onBeforeRender') || own(m, 'onAfterRender') || own(m, 'onBeforeShadow') || m.customDepthMaterial) return false;
      for (let q = m; q && q !== out.root.parent; q = q.parent) if (held.has(q) || !q.visible) return false;
      const g = m.geometry, e = m.matrixWorld.elements; if (uses.get(g) > 1 || g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) return false;
      for (let i = 0; i < 16; i++) if (e[i] !== (i % 5 ? 0 : 1)) return false;
      return Object.values(g.attributes).every((a) => !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute); };
    out.root.traverse((m) => { if (!plain(m)) return; const g = m.geometry, A = g.attributes;
      const k = [m.material.uuid, m.name, m.castShadow, m.receiveShadow, m.renderOrder, m.layers.mask, m.frustumCulled, JSON.stringify(m.userData), !!g.index, Object.keys(A).sort().map((n) => n + A[n].itemSize + A[n].normalized + A[n].array.constructor.name + (A[n].noSeason || '')).join()].join('|');
      if (!g.boundingSphere) g.computeBoundingSphere(); const L = kinds.get(k) || []; L.push({ L: [m], n: g.index ? g.index.count : A.position.count, s: g.boundingSphere }); kinds.set(k, L); });
    const V = kdPogledi(T);
    for (const L of kinds.values()) {
      st.prej += L.length; const F = []; for (const v of V) { F.push([v.w, v.f]); if (L[0].L[0].castShadow) F.push([v.w, v.s]); }
      const see = (s) => F.map(([, f]) => f.intersectsSphere(s) ? 1 : 0), gain = (p, q) => { const s = p.s.clone().union(q.s), e = see(s); let g = 0;
        for (let i = 0; i < e.length; i++) g += F[i][0] * ((p.n + KD_KLIC) * p.e[i] + (q.n + KD_KLIC) * q.e[i] - (p.n + q.n + KD_KLIC) * e[i]); return { p, q, s, e, g }; };
      for (const p of L) p.e = see(p.s);
      let R = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) R.push(gain(L[i], L[j]));
      for (;;) { const b = R.reduce((a, r) => r.g > 0 && (!a || r.g > a.g) ? r : a, null); if (!b) break;
        const m = { L: b.p.L.concat(b.q.L), n: b.p.n + b.q.n, s: b.s, e: b.e }; L.splice(L.indexOf(b.p), 1, m); L.splice(L.indexOf(b.q), 1);
        R = R.filter((r) => r.p !== b.p && r.q !== b.p && r.p !== b.q && r.q !== b.q); for (const q of L) if (q !== m) R.push(gain(m, q)); }
      st.potem += L.length;
      for (const { L: P, s } of L) if (P.length > 1) { P.sort((a, b) => a.id - b.id);   // (the first one stays, with all in it: the order of drawing as it was)
        const G = P.map((m) => m.geometry), g = new THREE.BufferGeometry(), nv = G.reduce((a, q) => a + q.attributes.position.count, 0);
        for (const n of Object.keys(G[0].attributes)) { const a0 = G[0].attributes[n], arr = new a0.array.constructor(nv * a0.itemSize); let at = 0;
          for (const q of G) { const a = q.attributes[n]; arr.set(a.array.subarray(0, a.count * a.itemSize), at); at += a.count * a.itemSize; }
          const a = new THREE.BufferAttribute(arr, a0.itemSize, a0.normalized); if (a0.noSeason) a.noSeason = true; g.setAttribute(n, a); }
        if (G[0].index) { const ix = new (nv > 65535 ? Uint32Array : Uint16Array)(G.reduce((a, q) => a + q.index.count, 0)); let at = 0, v = 0;
          for (const q of G) { const I = q.index; for (let i = 0; i < I.count; i++) ix[at++] = I.array[i] + v; v += q.attributes.position.count; } g.setIndex(new THREE.BufferAttribute(ix, 1)); }
        g.computeBoundingSphere(); if (s.radius < g.boundingSphere.radius) g.boundingSphere.copy(s); P[0].geometry = g; for (const q of G) q.dispose(); for (const m of P.slice(1)) m.parent.remove(m); }
    }
    return st;
  }
  // The two that need everything standing (the side roads' mouths and the verge's stones come after this circuit's last own hook)
  const build0 = World.build;
  World.build = function (scene, track, tex) { const w = build0.apply(this, arguments);
    if (w && w.root && track && track.def && track.def.id === 'kildare') { const o = { root: w.root, tex, out: w }; w.kdPoti = kdPoti(o); w.kdRobi = kdRobi(o); w.kdZdruzi = kdZdruzi(w, track); }
    return w; };
  World.keep('NR', 'kildare');   // (its grids kept between its builds; World.build frees the others')
  World.ext.kildare = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
})();
