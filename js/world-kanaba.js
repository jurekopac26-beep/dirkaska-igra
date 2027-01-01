/* =========================================================================
   WORLD — Kanaba, Uganda (docs/proge/kanaba.md): the trees along the road from Kabale over the Kanaba gap, in the shared world of the mountain
   passes (js/world-prelaz.js, buildPrelaz, PL_LOOK.kanaba) with trees of their own (L.treeGeo, L.tree) in place of the shared builder's
   spruce: in the Echuya forest reserve (its bounds from OpenStreetMap, way 711261246; the first half of the track) the montane forest's
   broad-crowned hardwoods (Hagenia, Rapanea) and the thickets of the mountain bamboo (Arundinaria alpina); outside it, on the farmland of the
   western slope, the woodlots of eucalyptus and the black wattle, and a few of them on their own between the fields. The species from the
   sources (README »Zasluge«), their shares estimated; the trees' places the land cover's (the shared builder's), not the real ones; all generic
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kanaba) return;
  const API = World.api;
  const { TAU, box, caGround, rng, vary, vrNear } = API;
  const LOOK = API.PL_LOOK.kanaba;
  let T;   // (World's track, for the build under way)
  API.sync.push(() => { ({ T } = API); PP = null; ZW = null; scenK = null; });   // (free the last build's grids, and the world ZW holds, at the next build, whichever world it is: O-1-31, 5)

  /* ---- the Echuya reserve near the road (OpenStreetMap way 711261246, boundary=protected_area, simplified; game metres: x east, z south from
     the start line; to the east, beyond the world's edge, closed by a box): the track's points 0..523 lie in it ---- */
  const ECHUYA = [[542.7, -1774.1], [542.7, 453.8], [-1018.1, 453.8], [-1089.9, 306.9], [-1265.0, 115.5], [-1303.9, 35.6], [-1316.6, -32.9], [-1327.3, -151.9],
    [-1343.5, -209.3], [-1379.3, -291.0], [-1386.5, -460.6], [-1406.6, -545.8], [-1392.9, -600.5], [-1407.8, -634.0], [-1433.1, -654.9], [-1434.0, -684.3],
    [-1421.4, -745.4], [-1440.2, -775.1], [-1465.5, -796.0], [-1524.3, -822.5], [-1565.7, -881.9], [-1596.5, -968.0], [-1590.3, -1029.3], [-1542.2, -1137.1],
    [-1558.7, -1229.4], [-1614.3, -1367.0], [-1625.0, -1422.2], [-1620.6, -1451.5], [-1624.3, -1539.7], [-1608.0, -1597.0], [-1576.3, -1645.0], [-1486.2, -1718.1],
    [-1472.8, -1774.1]];
  let ex0 = Infinity, ex1 = -Infinity, ez0 = Infinity, ez1 = -Infinity;
  for (const [x, z] of ECHUYA) { ex0 = Math.min(ex0, x); ex1 = Math.max(ex1, x); ez0 = Math.min(ez0, z); ez1 = Math.max(ez1, z); }
  function inEchuya(x, z) {   // (the even-odd rule)
    if (x < ex0 || x > ex1 || z < ez0 || z > ez1) return false;
    let inside = false;
    for (let i = 0, j = ECHUYA.length - 1; i < ECHUYA.length; j = i++) {
      const xi = ECHUYA[i][0], zi = ECHUYA[i][1], xj = ECHUYA[j][0], zj = ECHUYA[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }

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
  /* the leaf texture (own, drawn here): four sprays, each from the corner (0, 0) of its cell to the opposite one: 0 broad leaves, 1 the long hanging ones of the eucalyptus, 2 the narrow ones of the
     bamboo, 3 feathered ones (black wattle, Hagenia, ferns). Greys: the colour is the vertices'. The corner itself is solid, for trunks and cores */
  const LN = 256, leafUV = (k, a, q) => [((k & 1) + 0.012 + a * 0.976) / 2, ((k >> 1) + 0.012 + q * 0.976) / 2];
  let LBc = null, KB = [], leafSwap = null;
  const LB = () => { if (!LBc) LBc = class extends API.AB { constructor() { super(); this.U = []; }
    v(x, y, z, nx, ny, nz, c, s, t) { if (s === undefined) [s, t] = leafUV(0, 0, 0); this.U.push(s, t); return super.v(x, y, z, nx, ny, nz, c); }
    geometry() { const g = super.geometry(); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); return g; } }; return new LBc(); };
  function leafTex() {
    const W = LN * 2, D = new Uint8Array(W * W * 4).fill(190), R = rng(5457); for (let i = 3; i < D.length; i += 4) D[i] = 0;
    const leaf = (k, x, y, an, len, wid, g) => { const c = Math.cos(an), s = Math.sin(an), X = x * LN, Y = y * LN, L = len * LN, B = wid * LN / 2, lim = (v) => Math.max(1, Math.min(LN - 2, v));
      const i0 = lim(Math.floor(Math.min(X, X + c * L) - B)), i1 = lim(Math.ceil(Math.max(X, X + c * L) + B)), j0 = lim(Math.floor(Math.min(Y, Y + s * L) - B)), j1 = lim(Math.ceil(Math.max(Y, Y + s * L) + B));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = i + 0.5 - X, dy = j + 0.5 - Y, t = (dx * c + dy * s) / L; if (t <= 0 || t >= 1) continue; const q = dy * c - dx * s, e = B * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8) - Math.abs(q) + 0.5; if (e <= 0) continue;
        const a = Math.min(1, e), m = (((k >> 1) * LN + j) * W + (k & 1) * LN + i) * 4, A = D[m + 3] / 255 * (1 - a), n = a + A, v = Math.min(255, 255 * g * (0.76 + 0.24 * t) * (Math.abs(q) < B * 0.14 ? 1.14 : q > 0 ? 1 : 0.85)); for (let z = 0; z < 3; z++) D[m + z] = (v * a + D[m + z] * A) / n; D[m + 3] = n * 255; } };
    const spray = (k, tw, st, la, len, wid) => { for (const [t, an, l] of tw) { const x = 0.02 + t * 0.9, A = Math.PI / 4 + an, c = Math.cos(A), s = Math.sin(A); leaf(k, x, x, A, l, 0.024, 0.45);
      for (let d = 0.03, z = 1; d < l; d += st * (0.8 + R() * 0.4), z = -z) leaf(k, x + c * d, x + s * d, A + z * (la + (R() - 0.5) * 0.4), len * (0.8 + R() * 0.4), wid * (0.85 + R() * 0.3), 0.6 + R() * 0.4);
      leaf(k, x + c * l * 0.9, x + s * l * 0.9, A, len, wid, 1); } };
    const tw = [[0.08, 1, 0.5], [0.12, -1, 0.5], [0.28, 0.85, 0.5], [0.34, -0.85, 0.5], [0.54, 0.7, 0.36], [0.58, -0.7, 0.34], [0, 0, 1.05]];
    spray(0, tw, 0.075, 0.85, 0.21, 0.125); spray(1, tw, 0.075, 0.4, 0.34, 0.046); spray(2, tw, 0.08, 0.55, 0.27, 0.05);
    spray(3, [[0.04, 1.05, 0.5], [0.04, -1.05, 0.5], [0.15, 0.78, 0.62], [0.19, -0.78, 0.62], [0.38, 0.6, 0.5], [0.42, -0.6, 0.5], [0, 0.26, 0.95], [0, -0.26, 0.95], [0, 0, 1.15]], 0.028, 1.1, 0.1, 0.036);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const m = (((k >> 1) * LN + j) * W + (k & 1) * LN + i) * 4; D[m] = D[m + 1] = D[m + 2] = D[m + 3] = 255; }
    const t = new THREE.DataTexture(D, W, W, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = API.LOD.tier === 0 ? 1 : 2; t.needsUpdate = true; return t;
  }
  /* the winter's share, 0 or 1 (the season key is set by js/render.js when it paints the world): the plants under snow lose the tints of the single plant, else white snow over them turns pink, blue and lilac */
  let ZW = null; const ZIMA = { get value() { return ZW && ZW.seasonKey === 'winter' ? 1 : 0; } };
  const zimaMat = (m) => { const f = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = function (s, r) { f.call(this, s, r); s.uniforms.kbZ = ZIMA; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float kbZ;').replace('#include <color_fragment>', '#include <color_fragment>\nif ( kbZ > 0.5 ) { float zl = dot( diffuseColor.rgb, vec3( 0.3, 0.55, 0.15 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, zl * vec3( 0.95, 1.0, 0.97 ), 0.72 ); }'); };
    m.customProgramCacheKey = () => 'kbZ' + key.call(m); return m; };
  const leafMat = (m, lt) => { const f = m.onBeforeCompile, key = m.customProgramCacheKey; m.map = lt; m.alphaTest = 0.4;
    m.onBeforeCompile = function (s, r) { f.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a *= 1.0 + 0.022 / gl_FragCoord.w;\n#include <alphatest_fragment>'); };   // (the texture's smaller copies thin out with the distance)
    m.customProgramCacheKey = () => 'kbLeaf' + key.call(m); return m; };
  /* foliage as sprays of leaves (docs/proge/kanaba.md, »Videz«): a small dark core with leaves sprung from its corners, each a folded kite
     that starts at the corner itself. The clump is so one connected piece, and the low tier's far copy (world-prelaz.js, treeLite) makes one
     plain body of it. o: n the leaves from the top corner and from each side corner, len their length and w their width (of r), sag their droop */
  const OC_V = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, -1, 0]], OC_F = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1]];
  let FAR = 0, FAR2 = false, PLAIN = false;   // (FAR2: the simplest shape, past ~95 m: a core with three sprays from its top; PLAIN: the bushes' and the undergrowth's, a few pixels high there: the core alone)
  // (> 0: the shapes are made for the distance, VISOKA's far copy (farLeaves): each clump a larger core with a few narrower leaves; the full clump's random draws are made all the same, so the limbs and culms stand where they do near by)
  function clump(b, cx, cy, cz, r, sy, col, R, o) {
    if (!FAR) return clumpAt(b, cx, cy, cz, r, sy, col, R, o);
    clumpAt(LB(), cx, cy, cz, r, sy, col, R, o); clumpAt(b, cx, cy, cz, r, sy, col.map((v, k) => v * (FAR2 ? (PLAIN ? [1.35, 1.32, 1.24] : [1.12, 1.1, 1.05])[k] : 0.86)), rng(5500 + FAR++), Object.assign({}, o, FAR2 && PLAIN ? { core: (o.core || 0.6) * (o.far2 || 1.6), n: [0, 0], skew: 0.25 } : FAR2 ? { core: (o.core || 0.6) * (o.far2 || 1.6) * 0.78, n: [3, 0], len: (o.len || 1.15) * 1.05, w: (o.w || 0.95) * 1.3, skew: 0.25 } : o.n ? { core: (o.core || 0.6) * 0.85, n: [4, 1], len: o.len * 1.05, w: o.w * 1.45 } : { core: (o.core || 0.6) * 1.1, n: [4, 1], len: (o.len || 1.15), w: (o.w || 0.95) * 1.05 }));
  }
  function clumpAt(b, cx, cy, cz, r, sy, col, R, o) {
    const core = o.core || 0.6, [n0, n1] = o.n || [4, 2], kd = o.leaf || 0, U = [leafUV(kd, 0, 0), leafUV(kd, 0.04, 0.96), leafUV(kd, 0.96, 0.04), leafUV(kd, 1, 1)], ph = R() * TAU, inn = [cx, cy, cz], low = [cx, cy - r * sy, cz], id = [], A = [];
    const nrm = (x, y, z) => { const a = (x - cx) / r, q = (y - cy) / (r * sy) + 0.45, c = (z - cz) / r, l = Math.hypot(a, q, c) || 1; return [a / l, q / l, c / l]; };
    const tone = (k, dry) => [col[0] * k * (1 + dry * 0.35), col[1] * k * (1 + dry * 0.12), col[2] * k];
    const V = (x, y, z, c, u) => { const n = nrm(x, y, z); return b.v(x, y, z, n[0], n[1], n[2], c, U[u][0], U[u][1]); };
    for (const v of OC_V) {
      const a = Math.atan2(v[2], v[0]) + ph, q = Math.hypot(v[0], v[2]), k = core * (0.88 + R() * 0.24), w = o.skew ? o.skew * r * k : 0, x = cx + Math.cos(a) * q * r * k + (w && (R() - 0.5) * 2 * w), y = cy + v[1] * r * sy * k + (w && (R() - 0.5) * 2 * w), z = cz + Math.sin(a) * q * r * k + (w && (R() - 0.5) * 2 * w), lt = w ? 0.82 + R() * 0.36 : 1;   // (skew, the far cores': no even lozenges against the sky)
      A.push([x, y, z, a]); id.push(V(x, y, z, tone((v[1] > 0 ? 0.78 : v[1] < 0 ? 0.44 : 0.62) * lt, 0), 0));
    }
    for (const f of OC_F) b.t(id[f[0]], id[f[1]], id[f[2]], inn);
    const leaf = (k, a, e) => {
      const [x, y, z] = A[k], L = r * (o.len || 1.15) * (0.82 + R() * 0.36), W = L * (o.w || 0.95) * 0.5, c = Math.cos(a), s = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), dry = R() * R(), lit = (k ? 1.12 : 1.36) * (0.88 + R() * 0.24);
      const mx = x + c * ce * L * 0.52, my = y + (se * 0.52 + 0.1) * L, mz = z + s * ce * L * 0.52, tx = x + c * ce * L, ty = y + (se - (o.sag || 0.2)) * L, tz = z + s * ce * L;
      const l = V(mx - s * W, my, mz + c * W, tone(lit, dry), 1), q = V(mx + s * W, my, mz - c * W, tone(lit * 0.9, dry), 2), t = V(tx, ty, tz, tone(lit * 1.2, dry), 3);
      b.t(id[k], l, q, low); b.t(l, t, q, low);
    };
    for (let k = 0; k < n0; k++) leaf(0, ph + (k + 0.5 + (R() - 0.5) * 0.5) / n0 * TAU, 0.12 + R() * 0.5);
    for (let v = 1; v < 5; v++) for (let k = 0; k < n1; k++) leaf(v, A[v][3] + ((k + 0.5) / n1 - 0.5) * 1.5 + (R() - 0.5) * 0.4, (o.up == null ? 0.1 : o.up) + R() * 0.55);
  }
  function eucGeo() {   // the eucalyptus of the woodlots: a tall pale trunk, bare to more than half its height, under a narrow loose crown of long hanging leaves
    const b = LB(), R = rng(5407), col = [0.31, 0.41, 0.23];
    API.aTrunk(b, 0, -0.02, 0, 0.021, 0.86, 5, [0.74, 0.69, 0.6]);
    for (const [x, y, z, r, sy] of [[0.01, 0.9, 0, 0.14, 0.85], [0.1, 0.77, 0.05, 0.13, 0.85], [-0.09, 0.71, -0.06, 0.13, 0.85], [0.02, 0.61, 0.09, 0.11, 0.85]])
      clump(b, x, y, z, r, sy, vary(col, R, 0.1), R, { leaf: 1, n: [4, 2], len: 1.25, w: 0.74, sag: 0.6, far2: 2 });
    return b.geometry();
  }
  function broadGeo() {   // the broad-crowned hardwood (Macaranga, Hagenia; the black wattle): a short stout trunk forking into two limbs under a wide crown of leaf rosettes at the branch ends
    const b = LB(), R = rng(5411), col = [0.26, 0.38, 0.15], bark = [0.4, 0.32, 0.25];
    API.aTrunk(b, 0, -0.02, 0, 0.045, 0.45, 4, bark, 0.032);
    tube(b, [0, 0.36, 0], [0.2, 0.56, 0.05], 0.024, 0.013, 3, bark); tube(b, [0, 0.38, 0], [-0.18, 0.55, -0.08], 0.022, 0.012, 3, bark);
    for (const [x, y, z, r, sy] of [[0.02, 0.78, 0.01, 0.27, 0.62], [0.29, 0.64, 0.09, 0.23, 0.6], [-0.27, 0.65, -0.12, 0.24, 0.6], [0.07, 0.61, -0.29, 0.21, 0.6], [-0.1, 0.62, 0.28, 0.22, 0.6]])
      clump(b, x, y, z, r, sy, vary(col, R, 0.16), R, { leaf: y > 0.63 ? 3 : 0, len: 1.15, w: 0.95, sag: 0.3 });
    return b.geometry();
  }
  function bambooGeo() {   // a clump of the mountain bamboo: slim culms leaning out from one foot, bare below, each under a feathery plume of narrow leaves that nods over at the tip
    const b = LB(), R = rng(5413), culm = [0.52, 0.56, 0.27], leaf = [0.32, 0.46, 0.15];
    for (let k = 0; k < 7; k++) {
      if (FAR2 && k > 3) break;   // (four plumes, larger)
      const an = (k + R() * 0.6) / (FAR2 ? 4 : 7) * TAU, rt = k ? 0.17 + R() * 0.17 : 0.03, yt = k ? 0.78 + R() * 0.16 : 0.98, c = Math.cos(an), s = Math.sin(an), t = 0.8;
      if (!FAR2 || k % 3 === 0) tube(b, [c * 0.05, -0.02, s * 0.05], [c * rt, yt, s * rt], 0.011, 0.006, 3, k % 3 === 2 ? [0.62, 0.56, 0.3] : culm);
      clump(b, c * (0.05 + (rt - 0.05) * t) * 1.06, yt * t, s * (0.05 + (rt - 0.05) * t) * 1.06, 0.115 * (0.9 + R() * 0.25) * (FAR2 ? 1.5 : 1), FAR2 ? 1.3 : 1.75, vary(leaf, R, 0.14), R, { leaf: 2, core: 0.4, n: [3, 2], len: 1.55, w: 0.7, sag: 0.5, up: 0.25 });
    }
    return b.geometry();
  }
  function bushGeo() {   // the leafy bush of the banks and the forest's edge (unit height): three leaning clumps
    const b = LB(), R = rng(5419), col = [0.27, 0.39, 0.15];
    for (const [x, y, z, r, sy] of [[0.02, 0.52, 0, 0.37, 0.95], [0.33, 0.33, 0.12, 0.29, 0.9], [-0.25, 0.31, -0.22, 0.29, 0.9]])
      clump(b, x, y, z, r, sy, vary(col, R, 0.2), R, { leaf: 0, len: 1.15, w: 0.95, sag: 0.22, up: 0.2 });
    return b.geometry();
  }
  function reedGeo(far) {   // a stool of elephant grass (Pennisetum purpureum, planted along the terrace banks): stiff shoots in the middle, long blades bending over round them (unit height)
    const b = new API.AB(), R = rng(5431), n = far ? 9 : 24;
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + R() * 0.8, q = (k + 0.5) / n, out = 0.13 + q * 0.5 + R() * 0.12, h = 1 - q * 0.3 + (R() - 0.5) * 0.2, w = (0.028 + R() * 0.014) * (far ? 1.9 : 1), c = Math.cos(a), s = Math.sin(a), dry = q > 0.5 && R() < 0.3 ? 1 : 0, f = R() * 0.12, p = R() * TAU;
      const m = [0.19 + dry * 0.25, 0.31 + dry * 0.08, 0.095 + dry * 0.1], tp = [0.33 + dry * 0.22, 0.46 + dry * 0.02, 0.17 + dry * 0.12], nx = c * 0.4, nz = s * 0.4, ny = 0.9, mr = out * 0.52, inn = [c * (mr + 0.4), 0, s * (mr + 0.4)], fx = Math.cos(p) * f, fz = Math.sin(p) * f;
      const o = b.v(fx, -0.04, fz, nx, ny, nz, [0.12, 0.17, 0.06]), l = b.v(fx + c * mr - s * w, h, fz + s * mr + c * w, nx, ny, nz, m), r = b.v(fx + c * mr + s * w, h, fz + s * mr - c * w, nx, ny, nz, [m[0] * 0.82, m[1] * 0.82, m[2] * 0.82]), t = b.v(fx + c * out, h * (1.08 - q * 0.62), fz + s * out, nx, ny, nz, tp);
      b.t(o, l, r, inn); b.t(l, t, r, [c * mr * 0.4, -4, s * mr * 0.4]); if (!far) b.t(o, l, r, [0, h, 0]);   // (its upper face; below, where it stands steep, the outer one too)
    }
    const g = b.geometry(); g.userData.drevo = 0; return g;   // (a grass, not a tree: world.js ZALET)
  }
  function grmGeo(lo) {   // a roadside bush (unit height): three clumps of leafy sprays
    const b = LB(), R = rng(5443), col = [0.23, 0.345, 0.125];
    for (const [x, y, z, r, sy, k] of [[0, 0.5, 0, 0.4, 1.05, 0], [0.36, 0.33, 0.1, 0.3, 0.95, 0], [-0.27, 0.3, -0.24, 0.3, 0.9, 3]]) clump(b, x, y, z, r, sy, vary(col, R, 0.25), R, { leaf: k, n: lo ? [4, 1] : [5, 3], core: lo ? 0.68 : 0.6, len: 1.15, w: 0.95, sag: 0.25, up: 0.15 });
    return b.geometry();
  }

  /* ---- krog 3 (28 Dec 2026, docs/proge/kanaba.md, »Krog 3«): the character of the place ---- */
  function wallGeo(lo, far) {   // a piece of the bamboo belt below the gap (V6: so dense there that the road runs as in a tunnel), unit height: upright culms side by side, narrow leaves from half their height up, the tips nodding over. No cores: the culms stand close enough
    const b = LB(), R = rng(5471), n = lo ? 6 : 9, culm = [[0.6, 0.64, 0.27], [0.5, 0.6, 0.23], [0.74, 0.66, 0.33]], u = [leafUV(2, 0, 0), leafUV(2, 0.04, 0.96), leafUV(2, 0.96, 0.04), leafUV(2, 1, 1)];
    for (let k = 0; k < n; k++) {
      const p = k * 2.4 + R() * 0.7, q = Math.sqrt((k + 0.5) / n) * 0.2, x = Math.cos(p) * q, z = Math.sin(p) * q, a = R() * TAU, l = 0.03 + R() * 0.07, h = 0.74 + R() * 0.26, X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l;
      tube(b, [x, -0.03, z], [X, h, Z], lo ? 0.0095 : 0.0075, 0.004, 3, culm[k % 3]);
      for (let j = 0, m = lo ? 4 : 5; j < m; j++) {
        const t = 0.46 + 0.56 * (j + 0.5 + R() * 0.4) / m, e = p + j * 2.4 + R(), c = Math.cos(e), s = Math.sin(e), L = (0.2 + R() * 0.1) * (1.25 - t * 0.45), W = L * 0.3, y = h * t, x0 = x + (X - x) * t, z0 = z + (Z - z) * t, g = (0.62 + 0.62 * t) * (0.85 + R() * 0.3), C = [0.325 * g, 0.44 * g, 0.13 * g];
        const V = (d, f, y1, i, m2) => b.v(x0 + c * d - s * f, y1, z0 + s * d + c * f, c * 0.45, 0.85, s * 0.45, C.map((v) => v * m2), u[i][0], u[i][1]);
        const A = V(0, 0, y, 0, 0.75), B = V(L * 0.5, W, y + L * 0.2, 1, 1), D = V(L * 0.5, -W, y + L * 0.16, 2, 0.9), E = V(L, 0, y - L * 0.35, 3, 1.2), dn = [x0, y - 9, z0]; b.t(A, B, D, dn); b.t(B, E, D, dn);
      }
    }
    return b.geometry();
  }
  // what grows on the terraces (V7), a patch of 3.2 m along the strip and 2.7 m across, unit height: tall (maize, sorghum: a stalk with long leaves arching from it, a pale tassel) or low (potatoes, beans: leafy tufts in rows)
  function posevekGeo(tall, lo) {
    const b = new API.AB(), R = rng(tall ? 5477 : 5479), nx = lo ? 4 : 5, nz = lo ? 2 : 3;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = ((i + 0.5) / nx - 0.5) * 3.2 + (R() - 0.5) * 0.22, z = ((j + 0.5) / nz - 0.5) * 2.7 + (R() - 0.5) * 0.2, h = 0.82 + R() * 0.3, p = R() * TAU, n = tall ? (lo ? 4 : 5) : (lo ? 3 : 5), w = lo ? 1.3 : 1;
      for (let k = 0; k < n; k++) { const g = 0.8 + R() * 0.4;
        if (tall) { const y0 = h * (0.12 + 0.55 * k / n), a = p + k * 2.6 + R() * 0.5; leafBlade(b, x, y0, z, a, 0.42 + R() * 0.16, h * (0.42 + 0.5 * k / n), h * (0.3 + 0.52 * k / n), 0.05 * w, [0.14 * g, 0.22 * g, 0.07 * g], [0.36 * g, 0.5 * g, 0.17 * g]); }
        else leafBlade(b, x, 0, z, p + (k + R() * 0.5) / n * TAU, 0.3 + R() * 0.12, h * 0.95, h * (0.5 + R() * 0.3), 0.13 * w, [0.12 * g, 0.18 * g, 0.06 * g], [0.33 * g, 0.47 * g, 0.18 * g]); }
      if (tall) leafBlade(b, x, h * 0.55, z, p, 0.07, h * 0.95, h * 1.22, 0.028 * w, [0.3, 0.36, 0.14], [0.66, 0.5, 0.28]);
    }
    return b.geometry();
  }
  function leafBlade(b, x, y0, z, a, L, hm, ht, w, c0, c1) {   // (blade() below, from any height)
    const c = Math.cos(a), s = Math.sin(a), mx = x + c * L * 0.5, mz = z + s * L * 0.5, dn = [mx, -9, mz], n = [c * 0.35, 0.93, s * 0.35], m = c0.map((v, k) => (v + c1[k]) / 2);
    const f = b.v(x, y0 - 0.03, z, ...n, c0), l = b.v(mx - s * w, hm, mz + c * w, ...n, m), r = b.v(mx + s * w, hm, mz - c * w, ...n, m), t = b.v(x + c * L, ht, z + s * L, ...n, c1); b.t(f, l, r, dn); b.t(l, t, r, dn);
  }

  /* VISOKA's trees and bushes farther off: a lighter shape without the leaf texture (pairs: the full shape, the light one, the distance it
     takes over at, its material, the distance past which the plant is left out), swapped in place each frame as the low tier's treeLod does (js/world-prelaz.js), so no new draw calls. The far
     shape's vertices stand behind the full one's in the same attributes and only the index differs: the season paints both. The small
     plants of the ground are left out where they are a few pixels high. The plants are drawn before the ground and the nearest first, so what they hide is not shaded (the picture is the same),
     but after the sky's dome (renderOrder -100, js/render.js): it tests no depth and would cover them, white plants in the car view, the photo and the replay */
  function farLeaves({ root, out }, list) {   // list: [the full shape, [[a farther shape, from this distance (m) on], ...], their material, the distance past which the plant is left out (0: never), the share of the plants kept in the farthest shape, the share a chunk of ground plants loses by and by from 6 to 32 m]
    const by = new Map(), L = [], mixed = new Set(), R = rng(5501);
    for (const [g, fs, mat, end, keep, thin] of list) {
      if (!fs) { by.set(g.attributes.position, { end, thin }); continue; }
      const G = [g, ...fs.map((f) => f[0])], own = (q) => q.index ? Array.from(q.index.array) : Array.from({ length: q.attributes.position.count }, (_, k) => k), at = {}; let n = 0;
      for (const k in g.attributes) { const q = new Float32Array(G.reduce((a, h) => a + h.attributes[k].array.length, 0)); let p = 0; for (const h of G) { q.set(h.attributes[k].array, p); p += h.attributes[k].array.length; } at[k] = new THREE.BufferAttribute(q, g.attributes[k].itemSize); }
      const ix = G.map((h) => { const a = new THREE.BufferAttribute(new Uint16Array(own(h).map((k) => k + n)), 1); n += h.attributes.position.count; return a; });
      by.set(g.attributes.position, { d: fs.map((f) => f[1]), mat, end, keep: keep || 1, at, ix });
    }
    root.traverse((m) => { const e = m.isInstancedMesh && by.get(m.geometry.attributes.position); if (!e) return;
      if ((e.keep < 1 || e.thin) && !mixed.has(m.instanceMatrix)) { mixed.add(m.instanceMatrix);   // (its plants in a mixed order: the first part of them is then an even thinning)
        const w = (q, n, i, j) => { for (let k = 0; k < n; k++) { const t = q[i * n + k]; q[i * n + k] = q[j * n + k]; q[j * n + k] = t; } };
        for (let i = m.count - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); w(m.instanceMatrix.array, 16, i, j); if (m.instanceColor) w(m.instanceColor.array, 3, i, j); } }
      const s = m.geometry.boundingSphere, a = m.instanceMatrix.array, o = { m, e, n: m.count, x: m.position.x + s.center.x, z: m.position.z + s.center.z, r: s.radius, off: false, xz: new Float32Array(m.count * 2) };
      for (let k = 0; k < m.count; k++) { o.xz[k * 2] = m.position.x + a[k * 16 + 12]; o.xz[k * 2 + 1] = m.position.z + a[k * 16 + 14]; }
      if (e.at) { o.mat = m.material; o.g = e.ix.map((ix) => { const g = new THREE.BufferGeometry(); for (const k in e.at) g.setAttribute(k, e.at[k]); g.setIndex(ix); g.boundingSphere = s; return g; }); m.geometry = o.g[0];
        let gone = false; const free = () => { if (gone) return; gone = true; for (const g of o.g) if (g !== m.geometry) g.dispose(); for (const q of [o.mat].concat(e.mat || [])) if (q) q.dispose(); gone = false; };   // (Render frees what hangs in the scenery: the other shapes go with it)
        for (const g of o.g) g.addEventListener('dispose', free); }
      L.push(o); });
    const near = (o, x, z) => {   // how far the chunk's nearest plant is (beyond 170 m: the chunk's edge, near enough)
      const e = Math.hypot(o.x - x, o.z - z) - o.r; if (e > 170) return e;
      let b = Infinity; for (let k = 0; k < o.xz.length; k += 2) { const p = o.xz[k] - x, q = o.xz[k + 1] - z, d = p * p + q * q; if (d < b) b = d; } return Math.sqrt(b); };
    const prev = out.dyn.afterCam; out.farLeaves = L.length;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); const x = cam.position.x, z = cam.position.z;
      for (const o of L) { const d = near(o, x, z), e = o.e; o.m.renderOrder = Math.min(-1, d / 60 - 97); let f = 0; if (o.g) { while (f < e.d.length && d > e.d[f]) f++; if (o.m.geometry !== o.g[f]) { o.m.geometry = o.g[f]; o.m.material = f ? (Array.isArray(e.mat) ? e.mat[f - 1] : e.mat) || o.mat : o.mat; } }
        const off = e.end > 0 && d > e.end; o.m.count = off ? 0 : f > 1 ? Math.ceil(o.n * e.keep) : e.thin ? Math.ceil(o.n * (1 - e.thin * Math.min(1, Math.max(0, (d - 6) / 26)))) : o.n; if (off !== o.off) { o.off = off; if (off) { o.ly = o.m.layers.mask; o.m.layers.mask = 0; } else o.m.layers.mask = o.ly; } } };   // (a chunk left out: off every layer, else the renderer still sets it up for a draw of nothing)
    // no camera (World.update(W, 0, null), the world test's pose): as built, every chunk whole and in its full shape, whichever way the camera went before; the next picture's afterCam sets them all again
    const pose = out.dyn.ext;
    out.dyn.ext = (t, car, cam, race) => { if (pose) pose(t, car, cam, race); if (cam) return; for (const o of L) { o.m.count = o.n; if (o.off) { o.off = false; o.m.layers.mask = o.ly; } if (o.g) { o.m.geometry = o.g[0]; o.m.material = o.mat; } } };
  }

  let PP = null, st = null;   // (the build's terrain (its noise) and what it planted: the tests)
  /* ---- the kiosks of Kanaba village at the gap: OpenStreetMap's roadside shops there (amenity convenience, mobile money: nodes 8273273215,
     -216, -217, -219; ~1-21 m off the road, d ~2400-2450), each a small painted kiosk of planks and iron sheet, its open front to the road, a
     lean-to roof over it, a counter with goods in heaps; no names, letters or signs, none of the lodge or the camp site (no names of the
     lodges, the shops) ---- */
  const KIOSKS = [[-1507, -867], [-1526, -854], [-1527, -849], [-1567, -869]];
  const kiosks = [];
  const segD = (x, z, L) => { let b = Infinity; for (let k = 2; k < L.length; k += 2) { const ax = L[k - 2], az = L[k - 1], dx = L[k] - ax, dz = L[k + 1] - az,
    t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b; };
  function kioskPlan(exclPush) {
    kiosks.length = 0;
    const N = T.px.length, at = (i, sd) => { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 3.4); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; };
    /* (never on a side road of OpenStreetMap (def.stranske, js/world-cesta.js): the kiosk's plan, its lean-to and its poles clear of the strip
       and its verge; a kiosk whose node lies on one stands at the junction's corner, the nearest free place to its node) */
    const free = (i, sd) => { const [x, z] = at(i, sd), ox = T.nx[i] * sd, oz = T.nz[i] * sd;
      for (const r of T.def.stranske || []) { const p = r[6], lim = r[3] / 2 + 1.2;
        for (const u of [-1.7, 0, 1.7]) for (const v of [-1.8, 0.4, 2.5]) { const qx = x + T.tx[i] * u + ox * v, qz = z + T.tz[i] * u + oz * v;
          for (let j = 0; j + 3 < p.length; j += 2) { const ax = p[j], az = p[j + 1], dx = p[j + 2] - ax, dz = p[j + 3] - az, t = Math.max(0, Math.min(1, ((qx - ax) * dx + (qz - az) * dz) / (dx * dx + dz * dz || 1)));
            if (Math.hypot(qx - ax - dx * t, qz - az - dz * t) < lim) return false; } } }
      return true; };
    for (const [x0, z0] of KIOSKS) {
      const n = vrNear(x0, z0); if (!n || n.i < 0) continue;
      let i = n.i; const sd = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] > 0 ? 1 : -1;
      if (!free(i, sd)) { let best = -1, bd = 1e9;
        for (const dir of [-1, 1]) for (let q = 1; q <= 60; q++) { const j = ((i + dir * q) % N + N) % N; if (!free(j, sd)) continue; const [x, z] = at(j, sd), d = Math.hypot(x - x0, z - z0); if (d < bd) { bd = d; best = j; } break; }
        if (best >= 0) i = best; }
      const bar = sd > 0 ? T.br[i] : T.bl[i];
      const o = sd * (bar + 3.4), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;   // (at the road's edge, beyond the barrier: its front to the road)
      if (kiosks.some(k => Math.hypot(k.x - x, k.z - z) < 4.2)) { let s2 = (i + 5) % N; for (let q = 0; q < 60 && !free(s2, sd); q++) s2 = (s2 + 1) % N; const [x2, z2] = at(s2, sd); kiosks.push({ x: x2, z: z2, i: s2, sd }); }
      else kiosks.push({ x, z, i, sd });
      const k = kiosks[kiosks.length - 1]; exclPush(k.x, k.z, 3.6);
    }
  }
  function kioskBuild(scen) {
    const R = rng(LOOK.seed + 97), walls = [[0.86, 0.72, 0.5], [0.72, 0.8, 0.86], [0.9, 0.86, 0.74], [0.78, 0.52, 0.38], [0.74, 0.84, 0.68]];
    const iron = [[0.56, 0.57, 0.58], [0.6, 0.42, 0.3], [0.5, 0.52, 0.54]], goods = [[0.94, 0.78, 0.16], [0.36, 0.56, 0.16], [0.8, 0.22, 0.14], [0.96, 0.92, 0.84], [0.88, 0.56, 0.2]];
    for (const k of kiosks) {
      const { x, z, i, sd } = k, g = scen.get(x, z), hd = T.hd[i], ox = T.nx[i] * sd, oz = T.nz[i] * sd, y = caGround(x, z);
      const col = vary(walls[Math.floor(R() * walls.length)], R, 0.05), rf = vary(iron[Math.floor(R() * iron.length)], R, 0.06);
      box(g, x + ox * 1.0, y - 0.4, z + oz * 1.0, 3.0, 3.0, 2.2, hd, col, rf);   // the kiosk: planks painted, its iron roof
      box(g, x - ox * 0.12, y + 0.6, z - oz * 0.12, 2.2, 1.4, 0.06, hd, [0.16, 0.13, 0.11], null, true);   // (its open front, dark)
      box(g, x - ox * 0.9, y + 2.5, z - oz * 0.9, 3.4, 0.08, 1.8, hd, rf, rf);   // the lean-to roof over the front, on two poles
      for (const u of [-1.5, 1.5]) box(g, x + T.tx[i] * u - ox * 1.7, y - 0.2, z + T.tz[i] * u - oz * 1.7, 0.1, 2.7, 0.1, hd, [0.42, 0.32, 0.22]);
      box(g, x - ox * 0.7, y, z - oz * 0.7, 2.2, 0.85, 0.7, hd, [0.44, 0.31, 0.2], [0.5, 0.36, 0.24]);   // the counter, the goods on it in heaps
      for (let q = 0; q < 5; q++) { const u = -0.8 + q * 0.4; box(g, x - ox * 0.7 + T.tx[i] * u, y + 0.85, z - oz * 0.7 + T.tz[i] * u, 0.32, 0.14 + R() * 0.12, 0.5, hd, vary(goods[(q + kiosks.indexOf(k)) % goods.length], R, 0.08)); }
      st.kiosks++;
    }
  }
  /* ---- the terraced fields below the gap: the cropland of ESA WorldCover 2021 (class 40; 20 m cells within 190 m of the road, a cell where two
     of its four 10 m samples are cropland: rows [row, first cell, cells, ...], game metres) drawn as terraces along the contours of the height
     model (Copernicus DEM): every DV metres of height a grassy bank and a level strip above it (~60 % of the step to the next contour), each plot in a colour of its own; none in the
     reserve, by the houses, the kiosks and the viewpoint, on a side road of OpenStreetMap or within the barriers (the pasture between the fields, WorldCover's grassland, stays
     as it was) ---- */
  const CROPS = { x0: -2960, z0: -1560, cell: 20, nx: 165, rows: [[8,22,2,40,1],[9,23,1],[11,43,2],[12,46,1],[13,46,2],[14,25,1,48,2],[18,4,1],[19,3,2],[20,2,3,63,6],[21,1,3,31,1,65,5],[22,1,1,20,2,30,1,64,6],[23,1,4,62,7],[24,1,4,62,6],[25,1,4,62,7],[26,2,1,34,1,63,6],[27,2,2,31,2,34,1,64,5],[28,2,2,25,3,32,2,66,3],[29,3,1,25,10,67,2],[30,3,1,24,12,68,1],[31,3,1,25,10,64,3],[32,24,1,26,2,29,5,63,5],[33,24,2,30,3,62,5],[34,23,3,62,5],[35,12,1,24,2,30,3,42,1,63,1,67,3],[36,12,2,19,2,24,2,29,4,38,1,64,1,68,2],[37,12,2,19,2,24,2,31,2,69,1],[38,18,3,23,3,69,2],[39,16,1,18,3,23,1,39,3,43,2,69,3],[40,39,4,70,1],[44,71,2],[45,71,2],[46,71,2]] };
  const cropSet = new Set();
  for (const [j, ...r] of CROPS.rows) for (let q = 0; q < r.length; q += 2) for (let i = r[q]; i < r[q] + r[q + 1]; i++) cropSet.add(j * CROPS.nx + i);
  const FIELDS = [[0.5, 0.34, 0.23], [0.46, 0.56, 0.24], [0.3, 0.44, 0.2], [0.6, 0.6, 0.3], [0.58, 0.47, 0.29], [0.38, 0.52, 0.22]];   // (tilled earth, young and full green, ripe, stubble)
  let njive = [];   // (the strips drawn, each a piece [A, B, kind of FIELDS, 0..1, height]: what is planted on them, posevki())
  function terraceBuild(scen, excluded) {
    njive = [];
    const S = 10, DV = 2.4, hs = new Map(), ps = new Map(), segs = [], bank = [0.27, 0.34, 0.15];   // (the bank: the grass on the riser, darker than the strips)
    const gh = (a, b) => { const k = a * 4096 + b; let v = hs.get(k); if (v === undefined) hs.set(k, v = caGround(CROPS.x0 + a * S, CROPS.z0 + b * S)); return v; };
    const inRoad = (x, z) => { let best = Infinity, bi = 0; for (let i = 0; i < T.px.length; i += 3) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < best) { best = d; bi = i; } } return Math.sqrt(best) < Math.max(T.bl[bi] || 0, T.br[bi] || 0, 8) + 5; };
    const pt = (key, x, z, top, h) => {   // (a point of a contour, once: both squares at an edge share it, so the strips join)
      let p = ps.get(key); if (p !== undefined) return p;
      const e = 2, gx = (caGround(x + e, z) - caGround(x - e, z)) / (2 * e), gz = (caGround(x, z + e) - caGround(x, z - e)) / (2 * e), g = Math.hypot(gx, gz);
      if (g < 0.16 || g > 0.8 || excluded(x, z) || inEchuya(x, z) || inRoad(x, z)) p = null;
      else { const ux = gx / g, uz = gz / g, len = Math.min(h / g, 14), bx = x - ux * 0.45, bz = z - uz * 0.45, fx = x + ux * len, fz = z + uz * len;
        p = { x, z, ux, uz, b: [bx, caGround(bx, bz) - 0.25, bz], t: [x, top, z], u: [fx, Math.min(top, caGround(fx, fz) + 0.04), fz] }; }
      ps.set(key, p); return p;
    };
    // (a strip and its bank over a side road's circles, World.cesta.stranske's krogi: a 5 x 5 grid over the quad from its bank's foot to its
    // upper edge, at most ~3.5 m apart, finer than the narrowest circle, 2 x (2.6 + 1.8) m)
    const onSide = (A, B) => { for (let s = 0; s <= 4; s++) for (let t = 0; t <= 4; t++) { const a = s / 4, c = t / 4,
      x = (A.b[0] * (1 - a) + B.b[0] * a) * (1 - c) + (A.u[0] * (1 - a) + B.u[0] * a) * c, z = (A.b[2] * (1 - a) + B.b[2] * a) * (1 - c) + (A.u[2] * (1 - a) + B.u[2] * a) * c;
      if (excluded(x, z, 2)) return true; } return false; };
    for (const c of cropSet) {
      const ci = c % CROPS.nx, cj = (c - ci) / CROPS.nx;
      for (let a = ci * 2; a < ci * 2 + 2; a++) for (let b = cj * 2; b < cj * 2 + 2; b++) {
        const h0 = gh(a, b), h1 = gh(a + 1, b), h2 = gh(a + 1, b + 1), h3 = gh(a, b + 1), x = CROPS.x0 + a * S, z = CROPS.z0 + b * S;
        for (let k = Math.ceil(Math.min(h0, h1, h2, h3) / DV + 1e-4); k <= Math.floor(Math.max(h0, h1, h2, h3) / DV - 1e-4); k++) {
          const Lv = k * DV, h = DV * (0.56 + (k * 7 % 5) * 0.02), top = Lv + h, q = [];   // (the strip as deep as ~60 % of the step between two contours: the rest, the slope up to the next one, is its riser)
          if ((h0 - Lv) * (h1 - Lv) < 0) q.push(pt('h' + a + ',' + b + ',' + k, x + S * (Lv - h0) / (h1 - h0), z, top, h));
          if ((h1 - Lv) * (h2 - Lv) < 0) q.push(pt('v' + (a + 1) + ',' + b + ',' + k, x + S, z + S * (Lv - h1) / (h2 - h1), top, h));
          if ((h3 - Lv) * (h2 - Lv) < 0) q.push(pt('h' + a + ',' + (b + 1) + ',' + k, x + S * (Lv - h3) / (h2 - h3), z + S, top, h));
          if ((h0 - Lv) * (h3 - Lv) < 0) q.push(pt('v' + a + ',' + b + ',' + k, x, z + S * (Lv - h0) / (h3 - h0), top, h));
          for (let n = 0; n + 1 < q.length; n += 2) {
            const A = q[n], B = q[n + 1]; if (!A || !B || A.ux * B.ux + A.uz * B.uz < 0.5) continue;   // (not round a sharp corner: the strip folds over itself there)
            if (onSide(A, B)) continue;   // (none on a side road of OpenStreetMap, def.stranske: the field stops at the track)
            A.n = (A.n || 0) + 1; B.n = (B.n || 0) + 1; (A.q || (A.q = [])).push(B); (B.q || (B.q = [])).push(A); segs.push([A, B, k]);
          }
        }
      }
    }
    // how far each point is from its terrace's end (in pieces, 0 the end): the end runs out into the slope, no cut face; a short terrace, under eight pieces, is left out (a lone plate on the slope)
    const seen = new Set();
    for (const [P0] of segs) { if (seen.has(P0)) continue; const run = [P0]; seen.add(P0); for (let h = 0; h < run.length; h++) for (const Q of run[h].q) if (!seen.has(Q)) { seen.add(Q); run.push(Q); }
      const ends = run.filter(p => p.n < 2); if (run.length < 9) { for (const p of run) p.off = true; continue; }
      for (const p of ends) { p.b = [p.x, p.b[1] - 0.1, p.z]; const y = caGround(p.x, p.z) - 0.12; p.t = [p.x, y, p.z]; p.u = [p.x + p.ux * 0.3, y, p.z + p.uz * 0.3]; } }
    for (const [A, B, k] of segs) { if (A.off) continue;
            const top = Math.max(A.t[1], B.t[1]), mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, g = scen.get(mx, mz);
            const r = Math.abs(Math.sin(k * 12.9898 + Math.floor(mx / 26) * 78.233 + Math.floor(mz / 26) * 37.719) * 43758.5453) % 1;
            const f = FIELDS[Math.floor(r * FIELDS.length)], w = 0.92 + (r * 7 % 1) * 0.16, l = (f[0] + f[1] + f[2]) / 3 * 0.3, col = [(f[0] * 0.66 + l) * w, (f[1] * 0.66 + l) * w, (f[2] * 0.66 + l) * w];   // (in the full sun the pure colours glared)
            g.quadUp(A.t, B.t, B.u, A.u, [col, col, col, col]);   // the level strip
            g.quadO(A.b, B.b, B.t, A.t, bank, [mx + A.ux * 4, top - 3, mz + A.uz * 4]);   // its bank, to the valley
            st.terraces++; njive.push([A, B, Math.floor(r * FIELDS.length), r * 7 % 1, top]);
    }
  }

  /* ---- the houses' plots: on a slope each house stands on a levelled plot, an earth bank (1 : 1.5, grassed) from its foot down to the ground, in
     place of a tall bare plinth on the valley side; never within the road's barriers or on a side road, nor over a kiosk (its counter and the way to
     it from the road), the viewpoint's plot or another house: there the bank ends short, steep. In the ground's own material (its grit; on the steep
     parts projected sideways: the attribute 'steep'), not the scenery's plain colours ---- */
  let plots = [];
  function plotTaken(b) {   // (is a point on something the bank of the house b must leave free)
    const Q = [];   // [x, z, ux, uz (its long axis), u0, u1, v0, v1 (across it: vx = -uz, vz = ux)]
    const by = (o, u, v0, v1) => { const i = o.i, tx = T.tx[i], tz = T.tz[i], f = (T.nx[i] * -tz + T.nz[i] * tx) * o.sd > 0 ? 1 : -1; Q.push([o.x, o.z, tx, tz, -u, u, f > 0 ? v0 : -v1, f > 0 ? v1 : -v0]); };   // (v: away from the road)
    for (const k of kiosks) by(k, 2.2, -3.4, 2.6);
    if (view) by(view, 4.4, -2.6, 2.6);
    for (const h of plots) if (h !== b) { const c = Math.cos(h.ang), s = Math.sin(h.ang); Q.push([h.x, h.z, c, s, -h.L / 2 - 0.2, h.L / 2 + 0.2, -h.W / 2 - 0.2, h.W / 2 + 0.2]); }
    const N = Q.filter(q => Math.hypot(q[0] - b.x, q[1] - b.z) < 60);
    return (x, z) => N.some(q => { const dx = x - q[0], dz = z - q[1], u = dx * q[2] + dz * q[3], v = dz * q[2] - dx * q[3]; return u > q[4] && u < q[5] && v > q[6] && v < q[7]; });
  }
  function plotBuild(out) {
    const ch = new API.Chunks(512, true), uv = (p) => [p[0] / 10, -p[2] / 10];
    const RISE = 0.66, MAX = 9, turf = [0.36, 0.4, 0.22];
    for (const b of plots) {
      const c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v], hl = b.L / 2, hw = b.W / 2; let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw], [0, 0]]) { const p = at(u, v), y = caGround(p[0], p[1]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      b.raven = hi - lo < 1.7 ? null : hi - 1.56;   // (its levelled plot's height, for what stands beside it: vasBuild)
      if (b.raven === null) continue;
      const taken = plotTaken(b), ring = [], side = (u0, v0, u1, v1, nu, nv) => { const n = Math.max(2, Math.round(Math.hypot(u1 - u0, v1 - v0))); for (let k = 0; k <= n; k++) ring.push([u0 + (u1 - u0) * k / n, v0 + (v1 - v0) * k / n, nu, nv]); };
      side(-hl, -hw, hl, -hw, 0, -1); side(hl, -hw, hl, hw, 1, 0); side(hl, hw, -hl, hw, 0, 1); side(-hl, hw, -hl, -hw, -1, 0);
      const y = hi - 1.56, R = ring.map(([u, v, nu, nv]) => {
        const w = at(u - nu * 0.1, v - nv * 0.1); let e = w, f = w, d = 0;
        for (; d <= 0.7; d += 0.1) { const q = at(u + nu * d, v + nv * d); if (taken(q[0], q[1])) break; e = f = q; }   // (the level edge round the house)
        if (d > 0.7) for (d = 0; d < MAX; d += 0.5) { const q = at(u + nu * (0.7 + d), v + nv * (0.7 + d)), n = vrNear(q[0], q[1]); if ((n.i >= 0 && n.dd < 1.5) || (API.vrStubAt && API.vrStubAt(q[0], q[1], 0.4)) || taken(q[0], q[1])) break; f = q; if (caGround(q[0], q[1]) >= y - RISE * d) break; }
        return { w: [w[0], y, w[1]], e: [e[0], y, e[1]], f: [f[0], Math.min(y, caGround(f[0], f[1]) - 0.12), f[1]] }; });
      const g = ch.get(b.x, b.z), inn = [b.x, lo - 6, b.z];
      for (let k = 0; k < R.length; k++) { const A = R[k], B = R[(k + 1) % R.length], m = 0.94 + 0.1 * ((k * 7 % 5) / 4), C = [turf[0] * m, turf[1] * m, turf[2] * m], D = [C[0] * 0.98, C[1] * 0.98, C[2] * 0.98];
        g.quadUp(A.w, B.w, B.e, A.e, [C, C, C, C], [uv(A.w), uv(B.w), uv(B.e), uv(A.e)]); if (y - Math.min(A.f[1], B.f[1]) > 0.15) g.quadO(A.e, B.e, B.f, A.f, D, inn, [uv(A.e), uv(B.e), uv(B.f), uv(A.f)]); }
      st.plots = (st.plots || 0) + 1;
    }
    const mat = out.ground && out.ground.children[0] && out.ground.children[0].material; if (!mat) return;
    for (const g of ch.map.values()) { if (g.empty) continue;
      const geo = g.geometry(), n = geo.attributes.normal, p = geo.attributes.position, C = geo.attributes.color;
      for (let k = 0; k < n.count; k++) { const x = p.getX(k), z = p.getZ(k), e = 4, up = Math.max(0, Math.min(1, (n.getY(k) - 0.6) / 0.35)), w = 0.8 * (1 - up), q = API.plGCol(x, z), gx = (caGround(x - e, z) - caGround(x + e, z)) / (2 * e), gz = (caGround(x, z - e) - caGround(x, z + e)) / (2 * e), l = Math.hypot(gx, 1, gz);
        const a = n.getX(k) * (1 - w) + gx / l * w, b = n.getY(k) * (1 - w) + w / l, c = n.getZ(k) * (1 - w) + gz / l * w, L = Math.hypot(a, b, c) || 1; n.setXYZ(k, a / L, b / L, c / L);   // (the bank round the house lit and coloured as the slope it lies on: no dark box)
        const f = 0.45 + 0.4 * w; C.setXYZ(k, C.getX(k) + (q[0] - C.getX(k)) * f, C.getY(k) + (q[1] - C.getY(k)) * f, C.getZ(k) + (q[2] - C.getZ(k)) * f); }
      const a = new Float32Array(n.count); for (let k = 0; k < n.count; k++) a[k] = Math.max(0, Math.min(1, (0.8 - n.getY(k)) / 0.3));
      geo.setAttribute('steep', new THREE.BufferAttribute(a, 1));
      const m = new THREE.Mesh(geo, mat); m.name = 'kanabaPlots'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; out.root.add(m); }
  }

  /* ---- the viewpoint at the gap (OpenStreetMap node 8537010017, tourism=viewpoint, 11 m from the road's line in the village; game metres): a
     levelled gravel plot beyond the barrier on its side of the road, a timber rail on its far edge and a bench (no telescope, no board: neither
     is in the source); a plot a house would stand on is moved along the road ---- */
  const VIEW = [-1544.5, -850.8];
  let view = null;
  function viewPlan(exclPush, blds) {
    view = null;
    const n = vrNear(VIEW[0], VIEW[1]); if (!n || n.i < 0) return;
    const sd = (VIEW[0] - T.px[n.i]) * T.nx[n.i] + (VIEW[1] - T.pz[n.i]) * T.nz[n.i] > 0 ? 1 : -1, N = T.px.length;
    for (const di of [0, 6, -6, 12, -12, 18, -18]) {
      const i = ((n.i + di) % N + N) % N, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 4.6), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      if ((blds || []).some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 5.5) || kiosks.some(k => Math.hypot(k.x - x, k.z - z) < 8)) continue;
      view = { x, z, i, sd }; exclPush(x, z, 6); return;
    }
  }
  function viewBuild(scen) {
    if (!view) return;
    const { x, z, i, sd } = view, g = scen.get(x, z), hd = T.hd[i], ox = T.nx[i] * sd, oz = T.nz[i] * sd, tx = T.tx[i], tz = T.tz[i];
    const y = Math.max(caGround(x, z), caGround(x - ox * 2.2, z - oz * 2.2)) + 0.06, wood = [0.46, 0.35, 0.24];
    box(g, x, y - 3, z, 8, 3, 4.4, hd, [0.45, 0.39, 0.32], [0.47, 0.36, 0.27]);   // the plot: levelled, murram on it as on the ways beside it, its stone bank to the valley
    for (const u of [-3.8, -1.27, 1.27, 3.8]) box(g, x + tx * u + ox * 2.05, y, z + tz * u + oz * 2.05, 0.12, 1.02, 0.12, hd, wood);   // the rail's posts
    for (const v of [0.52, 0.94]) box(g, x + ox * 2.05, y + v, z + oz * 2.05, 7.7, 0.08, 0.06, hd, wood);   // (its two rails)
    box(g, x - tx * 1.6 + ox * 0.9, y + 0.42, z - tz * 1.6 + oz * 0.9, 1.8, 0.07, 0.42, hd, wood);   // the bench, facing the valley
    for (const u of [-0.75, 0.75]) box(g, x + tx * (u - 1.6) + ox * 0.9, y, z + tz * (u - 1.6) + oz * 0.9, 0.08, 0.42, 0.36, hd, wood);
    box(g, x - tx * 1.6 + ox * 0.68, y + 0.5, z - tz * 1.6 + oz * 0.68, 1.8, 0.38, 0.05, hd, wood);
    st.viewpoint = 1;
  }
  LOOK.pre = ({ P, exclPush, blds }) => { PP = P; plots = (blds || []).slice(); st = { eucalyptus: 0, wattle: 0, hagenia: 0, rapanea: 0, bamboo: 0, bushes: 0, reeds: 0, kiosks: 0, terraces: 0, viewpoint: 0 }; if (T && exclPush) { kioskPlan(exclPush); viewPlan(exclPush, blds); } };
  LOOK.trop = true;   // (plastered walls down to the ground under iron sheet, as in Kigezi: docs/proge/kanaba.md, »Videz«; no timber and stone houses of the Alps)
  LOOK.flowers = 0; LOOK.noRockLC = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];   // (the shared builder's alpine flower cushions, boulders and crag blocks: not on these deep-soiled hills, docs/proge/kanaba.md, »Videz«)
  LOOK.treeGeo = () => (KB = [eucGeo(), broadGeo(), bambooGeo(), bushGeo(), reedGeo()]);   // (the kinds own to own + 4 of LOOK.tree)

  /* ---- each tree the shared builder plants (its place by the land cover, its random numbers r2..r4: none of our own): in the reserve the
     forest's tall trees (lc 1) are bamboo in its thickets (a slow noise, about a third of the forest), else Hagenia (two in three) and Rapanea;
     outside it the woodlots' trees are eucalyptus (four in five) and black wattle, a tenth of them left out, and a few of the shrubs on the
     farmland (lc 0) lone trees of the two; the shrubs elsewhere as the shared builder's ---- */
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    const res = inEchuya(x, z);
    if (c === 1 && sp === 0) {
      const u = r3 / 0.7;   // (sp 0 in the forest: r3 < 0.7)
      if (res) {
        if (PP && PP.n2(x * 0.5 - 130, z * 0.5 + 60) + (r4 - 0.5) * 0.2 > 0.58) { st.bamboo++; const h = 6 + r4 * 5; return [own + 2, h, h * (0.55 + r2 * 0.2), [0.92 + r2 * 0.16, 0.95 + r4 * 0.1, 0.9 + u * 0.12]]; }
        if (u < 0.65) { st.hagenia++; const h = 9 + r4 * 9; return [own + 1, h, h * (0.55 + r2 * 0.15), [0.9 + r2 * 0.18, 0.92 + r4 * 0.14, 0.88 + u * 0.12]]; }
        st.rapanea++; const h = 7 + r4 * 6; return [own + 1, h, h * (0.42 + r2 * 0.08), [0.78 + r2 * 0.12, 0.84 + r4 * 0.1, 0.8 + u * 0.1]];
      }
      if (r2 > 0.9) return null;   // (the woodlots a tenth thinner: more trees fewer than the lone ones between the fields add, no more trees than the spruce were: the user's rule of fewer trees along the roads)
      if (u < 0.8) { st.eucalyptus++; const h = 14 + r4 * 12; return [own, h, h * (0.38 + r2 * 0.12), [0.92 + r2 * 0.16, 0.95 + r4 * 0.1, 0.92 + u * 0.1]]; }
      st.wattle++; const h = 6 + r4 * 8; return [own + 1, h, h * (0.55 + r2 * 0.15), [0.8 + r2 * 0.12, 0.86 + r4 * 0.1, 0.8 + u * 0.1]];
    }
    if (!res && c === 0 && r2 < 0.15) {   // (a lone tree between the fields)
      const v = r2 / 0.15;
      if (r3 < 0.7) { st.eucalyptus++; const h = 12 + r4 * 10; return [own, h, h * (0.4 + v * 0.12), [0.92 + v * 0.16, 0.95 + r4 * 0.1, 0.92]]; }
      st.wattle++; const h = 5 + r4 * 6; return [own + 1, h, h * (0.6 + v * 0.15), [0.8 + v * 0.12, 0.86 + r4 * 0.1, 0.8]];
    }
    if (sp === 1 || sp === 2) {   // (the shared builder's shrubs are dwarf pine and juniper: here leafy bushes, and between the fields elephant grass, a third fewer on the open land)
      if (!res && r4 > 0.68) return null;
      const reed = !res && r3 > (c === 0 ? 0.35 : 0.6), h = reed ? 1.3 + r4 * 1.5 : sp === 1 ? 1.1 + r4 * 1.3 : 0.7 + r4 * 0.7;
      if (reed) st.reeds++; else st.bushes++;
      return [reed ? own + 4 : own + 3, h, h * (reed ? 0.95 + r2 * 0.3 : 1.05 + r2 * 0.4), [0.88 + r2 * 0.24, 0.9 + r3 * 0.2, 0.86 + r2 * 0.2]];
    }
    return [sp, hgt, wid, col];
  };
  LOOK.extra = ({ scen, out, excluded }) => { scenK = scen; if (T) { kioskBuild(scen); viewBuild(scen); plotBuild(out); terraceBuild(scen, excluded); } out.kanaba = st; };   // (what was planted: the tests)

  // --- what grows beside the road (25 Dec 2026, docs/proge/kanaba.md, "Videz"): rough grass, undergrowth, bushes and elephant grass of Kanaba's own, in place of the shared roadside passes
  // (bt7, bt40, bt78: cones of grass, soft round patches, loose stones), the shared yellow-green tufts and the groups of three stones. The land cover beside the road (ESA WorldCover, tools/kanaba/lc.png)
  // is forest and shrubs on both sides up to the gap and grass with fields after it, with no bare rock; elephant grass is the usual plant of the terrace banks (Miiro et al., ISCO 1999)
  // one blade or frond: from its foot outwards in the direction a (reach L), its middle at the height hm, its tip at ht; a folded kite of two faces
  function blade(b, x, z, a, L, hm, ht, w, c0, c1) {
    const c = Math.cos(a), s = Math.sin(a), mx = x + c * L * 0.45, mz = z + s * L * 0.45, dn = [mx, -9, mz], n = [c * 0.3, 0.95, s * 0.3], m = c0.map((v, k) => (v + c1[k]) / 2);
    const f = b.v(x, -0.04, z, ...n, c0), l = b.v(mx - s * w, hm, mz + c * w, ...n, m), r = b.v(mx + s * w, hm, mz - c * w, ...n, m), t = b.v(x + c * L, ht, z + s * L, ...n, c1);
    b.t(f, l, r, dn); b.t(l, t, r, dn);
  }
  function grassGeo(lo) {   // a loose patch of rough grass (unit height): long blades from many feet over a disc, bending over, a fifth of them dry, so it never stands as a tussock
    const b = new API.AB(), R = rng(5437), n = lo ? 11 : 13;
    for (let k = 0; k < n; k++) { const q = Math.sqrt((k + 0.5) / n) * 0.6, p = k * 2.4 + R() * 0.5, dry = R() < 0.22, h = 0.55 + R() * 0.5, g = 0.75 + R() * 0.55;
      blade(b, Math.cos(p) * q, Math.sin(p) * q, p + (R() - 0.5) * 3.4, 0.3 + R() * 0.34, h, h * (0.62 + R() * 0.35), (0.042 + R() * 0.03) * (lo ? 1.3 : 1.22), dry ? [0.26, 0.25, 0.12] : [0.09, 0.15, 0.05], dry ? [0.64, 0.56, 0.34] : [0.33 * g, 0.45 * g, 0.165 * g]); }
    return b.geometry();
  }
  function podrastGeo() {   // the low undergrowth (unit height): fronds and leafy shoots from a few roots
    const b = LB(), R = rng(5441), n = 4;
    for (let k = 0; k < 2; k++) { const p = k * 2.4 + R(), q = k ? 0.4 + R() * 0.25 : 0, kd = k % 2 ? 0 : 3, g = 0.85 + R() * 0.45, X = Math.cos(p) * q, Z = Math.sin(p) * q, h = 0.7 + R() * 0.35, U = [leafUV(kd, 0, 0), leafUV(kd, 0.04, 0.96), leafUV(kd, 0.96, 0.04), leafUV(kd, 1, 1)], dn = [X, -9, Z];
      for (let j = 0; j < n; j++) { const a = p + (j + R() * 0.5) / n * TAU, L = 0.55 + R() * 0.25, W = L * (kd ? 0.36 : 0.44), c = Math.cos(a), s = Math.sin(a), e = h * (0.6 + R() * 0.75), P = (x, y, z, m, u) => b.v(x, y, z, c * 0.35, 1, s * 0.35, [0.22 * g * m, 0.33 * g * m, 0.12 * g * m], U[u][0], U[u][1]);
        const f = P(X, 0, Z, 0.4, 0), l = P(X + c * L * 0.5 - s * W, e, Z + s * L * 0.5 + c * W, 1.15, 1), r = P(X + c * L * 0.5 + s * W, e, Z + s * L * 0.5 - c * W, 1.05, 2), t = P(X + c * L, e * 0.62, Z + s * L, 1.35, 3); b.t(f, l, r, dn); b.t(l, t, r, dn); } }
    return b.geometry();
  }
  const crop = (x, z) => cropSet.has(Math.floor((z - CROPS.z0) / CROPS.cell) * CROPS.nx + Math.floor((x - CROPS.x0) / CROPS.cell));
  /* life by the houses along the road (no people, no letters): beside a house its firewood, a water drum with yellow jerrycans or the washing on a line,
     and a kitchen garden behind it or at its side. Their places are an assumption; the houses are untouched */
  let scenK = null;
  function vasBuild({ excluded, cr, R }) {
    const wood = [0.42, 0.3, 0.2], CL = [[0.84, 0.34, 0.26], [0.93, 0.9, 0.82], [0.28, 0.47, 0.72], [0.94, 0.74, 0.24], [0.4, 0.6, 0.42]]; let nv = 0, ng = 0;
    for (const b of plots) {
      const q0 = vrNear(b.x, b.z); if (!q0 || q0.i < 0 || q0.dd > 42 || !scenK) continue;
      const c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v], tk = plotTaken(b), hl = b.L / 2, hw = b.W / 2;
      const gy = (u, v) => { const y = caGround(...at(u, v)), o = Math.max(Math.abs(u) - hl, Math.abs(v) - hw); return b.raven === null || b.raven === undefined ? y : Math.max(y, b.raven - 0.66 * Math.max(0, o - 0.7)); };   // (the ground there, or the house's plot and its bank: plotBuild)
      const ok = (u, v, r, far) => { for (const [i, j] of [[0, 0], [-r, 0], [r, 0], [0, -r], [0, r]]) { const [x, z] = at(u + i, v + j), n = vrNear(x, z); if (n.i < 0 || n.dd < 3.2 || tk(x, z) || (far && excluded(x, z)) || (LOOK.onFace && LOOK.onFace(x, z)) || API.vrStubAt(x, z, 1.2)) return false; } return true; };   // (beside the wall excluded() is no help: it shuts the whole circle round a house)
      const da = vrNear(...at(0, hw + 2)).dd, db = vrNear(...at(0, -hw - 2)).dd, f = da < db ? 1 : -1, g = scenK.get(b.x, b.z), hd = -b.ang, k = Math.floor(R() * 3);
      const put = (u, v, y, w, h, d, col, topc) => { const [x, z] = at(u, v); boxA(g, x, y, z, w, h, d, c, s, col, topc); };
      for (let t = 0, kind = k; t < 2; t++, kind = (kind + 1) % 3) {
        const e = t ? -1 : 1, u = e * hl * (0.35 + R() * 0.45), v = f * (hw + (kind === 2 ? 2.4 : 0.75));
        if (!ok(u, v, kind === 2 ? 2 : 0.8)) continue; const y = gy(u, v); if (Math.max(Math.abs(gy(u + 0.7, v) - y), Math.abs(gy(u - 0.7, v) - y)) > 0.4) continue;
        if (kind === 0) for (let r = 0; r < 3; r++) for (let j = 0; j < 5 - r; j++) put(u + (R() - 0.5) * 0.12, v + (j - (4 - r) / 2) * 0.17, y - 0.03 + r * 0.16, 1.3 + R() * 0.2, 0.15, 0.15, vary(wood, R, 0.12), vary([0.55, 0.42, 0.28], R, 0.1));
        else if (kind === 1) { put(u, v, y - 0.05, 0.6, 0.92, 0.6, [0.3, 0.46, 0.62], [0.2, 0.3, 0.4]); for (let j = 0; j < 3; j++) { put(u + 0.62 + j * 0.34, v + (R() - 0.5) * 0.3, y - 0.03, 0.24, 0.38, 0.17, [0.9, 0.74, 0.16]); } }
        else { const L = 1.9; for (const m of [-L, L]) put(u + m, v, gy(u + m, v) - 0.2, 0.08, 2, 0.08, wood); put(u, v, y + 1.72, 2 * L, 0.02, 0.02, [0.85, 0.85, 0.82]); for (let j = 0; j < 4; j++) { const h = 0.55 + R() * 0.45; put(u - 1.35 + j * 0.9, v, y + 1.72 - h, 0.62, h, 0.03, vary(CL[Math.floor(R() * CL.length)], R, 0.06)); } }
        nv++;
      }
      // the garden: patches of maize and low vegetables side by side, on the side away from the road or at an end of the house
      for (const [u, v] of [[0, -f * (hw + 4)], [hl + 5, 0], [-hl - 5, 0]]) {
        let n = 0; for (let i = -1; i <= 1; i++) for (const j of [-1.45, 1.45]) { const U = u + i * 3.3, W = v + j; if (!ok(U, W, 1.5, true) || Math.abs(gy(U + 1.4, W) - gy(U - 1.4, W)) > 1.5 || Math.abs(gy(U, W + 1.3) - gy(U, W - 1.3)) > 1.2) continue;
          const [x, z] = at(U, W), tall = i === (nv % 3) - 1, a = R(); cr[tall ? 0 : 1].add(x, Math.min(gy(U + 1.4, W), gy(U - 1.4, W), gy(U, W)) + 0.02, z, hd, 0.98, tall ? 1.5 + a * 0.4 : 0.4 + a * 0.12, [0.95 + a * 0.2, 1 + a * 0.12, 0.88], true); n++; }
        if (n > 1) { ng++; break; }
      }
    }
    Object.assign(st, { yards: nv, gardens: ng });
  }
  function boxA(g, x, y, z, w, h, d, c, s, col, topc) {   // a box turned with the house: its long side along the house's
    const P = (i, j, k) => [x + c * i * w / 2 - s * k * d / 2, y + j * h, z + s * i * w / 2 + c * k * d / 2], inn = [x, y + h / 2, z];
    g.quadO(P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1), topc || col, inn);
    for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) g.quadO(P(a[0], 0, a[1]), P(b[0], 0, b[1]), P(b[0], 1, b[1]), P(a[0], 1, a[1]), col, inn);
  }
  /* NIZKA: the shadow of a tree is an eight-faced diamond (js/world.js, treeShadow): on the road a sharp square. Here the same stand-in, its waist a ring of ten uneven lobes and its
     top blunt: the outline of a crown. The draw calls stay, 30 faces for 8 */
  function senceKros(root) {
    const by = new Map(), P = KB.slice(0, 3).map((g) => g.attributes.position); let n = 0;
    root.traverse((m) => { if (m.isInstancedMesh && P.includes(m.geometry.attributes.position)) by.set(m.instanceMatrix, m); });
    const done = new Set();
    root.traverse((m) => { const g = m.isInstancedMesh && m.geometry, p = g && g.attributes.position; if (!p || p.count !== 6 || !g.index || g.index.count !== 24 || done.has(g) || !by.has(m.instanceMatrix)) return; done.add(g);
      const cx = p.getX(0), cz = p.getZ(0), y1 = p.getY(0), y0 = p.getY(1), yw = p.getY(2), rx = p.getX(2) - cx, rz = p.getZ(3) - cz, N = 10, A = [cx, y0, cz], ix = [];
      for (let k = 0; k < N; k++) { const a = k / N * TAU, q = [1.02, 0.7, 0.94, 0.78, 1.04, 0.66, 0.9, 0.74, 1, 0.8][k]; A.push(cx + Math.cos(a) * rx * q, yw + (y1 - y0) * 0.05 * (k % 3 - 1), cz + Math.sin(a) * rz * q); }
      for (let k = 0; k < 5; k++) { const a = (k + 0.4) / 5 * TAU; A.push(cx + Math.cos(a) * rx * 0.5, y1 - (y1 - yw) * (0.16 + 0.1 * (k % 2)), cz + Math.sin(a) * rz * 0.5); }
      for (let k = 0; k < N; k++) { const a = 1 + k, b = 1 + (k + 1) % N, c = 11 + (k >> 1), d = 11 + ((k >> 1) + 1) % 5; ix.push(0, a, b, a, c, b); if (k % 2) ix.push(b, c, d); }
      ix.push(11, 13, 12, 11, 14, 13, 11, 15, 14);
      g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(ix); n++; });
    return n;
  }
  function robBuild({ root, out, excluded, inLake }) {
    ZW = out;
    const top = LOOK.topAt || API.vergeTop || caGround, lo = API.LOD.tier === 0, R = rng(5449), wind = API.tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), gr = grassGeo(lo);
    const cut = out.dyn.ouCut ? API.ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), out.dyn.ouCut) : new THREE.MeshLambertMaterial({ vertexColors: true });
    const pg = podrastGeo(), rg = reedGeo(), bg = grmGeo(lo), wg = wallGeo(lo), lt = leafTex(); (out.ownTex || (out.ownTex = [])).push(lt);
    zimaMat(wind); zimaMat(cut);
    leafSwap = () => {   // the leaf texture on the crowns, bushes and undergrowth: put on after IChunks has made its shadow stand-ins (it makes none for a material with alphaTest)
      const plain = () => new THREE.MeshLambertMaterial({ vertexColors: true }), leafCut = leafMat(zimaMat(out.dyn.ouCut ? API.ouCutMat(plain(), out.dyn.ouCut) : plain()), lt), leafWind = wind.clone(); leafWind.onBeforeCompile = wind.onBeforeCompile; leafWind.customProgramCacheKey = wind.customProgramCacheKey; leafMat(leafWind, lt);
      const to = new Map([...KB.slice(0, 4), bg, wg].map((g) => [g.attributes.position, leafCut])); to.set(pg.attributes.position, leafWind); let n = 0;
      if (lo) st.shade = senceKros(root);
      root.traverse((m) => { const p = m.isMesh && m.geometry.attributes.position, t = p && to.get(p); if (t) { m.material = t; n++; } }); st.leaves = n;
      if (!lo) { const make = () => { FAR = 1; const g = [eucGeo(), broadGeo(), bambooGeo()]; PLAIN = true; g.push(bushGeo(), grmGeo(false)); PLAIN = false; FAR = 0; return g; }, far = make(); FAR2 = true; const far2 = make(); FAR2 = false;
        const M = API.LOD.tier === 1, q = M ? 0.68 : 0.76;   // (the distances: SREDNJA's shorter still, and fewer of the farthest plants)
        farLeaves({ root, out }, [...KB.slice(0, 4).map((g, k) => [g, [[far[k], (k < 3 ? 44 : 34) * q], [far2[k], (k ? 95 : 150) * q]], k < 3 ? leafCut : [leafCut, cut], k < 3 ? 430 : 260, (M ? [0.75, 0.62, 0.48, 0.4] : [0.75, 0.68, 0.55, 0.45])[k]]), [bg, [[far[4], 26 * q], [far2[4], 75 * q]], [leafCut, cut], 230, 0.7], [wg, [[wallGeo(true), 16 * q]], null, 330], [rg, [[reedGeo(true), 18 * q]], cut, 200], [pg, null, null, 40 * q, 1, 0.4], [gr, null, null, 48 * q, 1, 0.4]]); }
      else farLeaves({ root, out }, [[pg, null, null, 34], [gr, null, null, 40]]); };   // (NIZKA: only the small plants of the ground, not drawn where they are a few pixels high)
    // the shared tufts take the own shape; the groups of three stones go, with their shadows' copies (the same matrices)
    const drop = new Set(), sh = new Set();
    root.traverse((m) => { if (!m.isInstancedMesh || m.geometry.index) return; const g = m.geometry, n = g.attributes.position.count;
      if (n === 54) { const q = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) q.setAttribute(k, gr.attributes[k]); q.setIndex(gr.index); q.boundingSphere = g.boundingSphere; m.geometry = q; m.material = wind; }
      else if (n === 297 || n === 207) { drop.add(m); sh.add(m.instanceMatrix); } });
    root.traverse((m) => { if (m.isInstancedMesh && sh.has(m.instanceMatrix)) drop.add(m); });
    for (const m of drop) if (m.parent) m.parent.remove(m);
    const K = [[gr, wind], [pg, wind], [bg, cut], [rg, cut]].map(([g, m], k) => new API.IChunks(g, m, lo ? 48 : k < 2 ? 72 : 96)), cnt = [0, 0, 0, 0];
    const n2 = (x, z) => (PP ? PP.n2(x, z) : 0.5), put = (k, x, z, wid, h, y) => { const a = R(); K[k].add(x, (y === undefined ? top(x, z) : y) - 0.03, z, R() * TAU, wid, h, [0.84 + a * 0.3, 0.86 + a * 0.2 + R() * 0.06, 0.8 + R() * 0.26], true); cnt[k]++; };
    for (let i = 4; i < T.N - 4; i++) for (const sd of [-1, 1]) {
      const bar = sd > 0 ? T.br[i] : T.bl[i], w = T.wAt ? T.wAt(i) : T.w, at = (o, a) => [T.px[i] + T.nx[i] * o * sd + T.tx[i] * a, T.pz[i] + T.nz[i] * o * sd + T.tz[i] * a];
      // from the worn edge of the asphalt over the drain to the ground beyond the barrier line: one low cover, higher and denser outwards, in patches (so no line shows where a barrier would stand)
      const o0 = w + 1.1, o1 = bar + 1.95, nv = Math.max(0, o1 - o0) * 2 * (lo ? 0.3 : 0.62);
      for (let k = 0; k < nv; k++) { if (nv - k < 1 && R() > nv - k) break;
        const u = Math.pow(R(), 0.7), [x, z] = at(o0 + u * (o1 - o0), (R() - 0.5) * 2), kind = R(), p = n2(x * 1.7 + 11, z * 1.7 - 37); if (R() > 0.2 + 0.45 * u + p * 0.6 || excluded(x, z)) continue;
        const y = top(x, z), c = (LOOK.lcAt || API.vrLC)(x, z), m = 0.7 + p * 0.65; if (Math.abs(y - T.hy[i]) > 1.7 || (c === 3 && kind > 0.4)) continue;
        if ((c === 1 || c === 2) && kind < 0.12 + 0.45 * u) put(1, x, z, 0.65 + R() * 0.5, (0.2 + 0.2 * u) * m, y); else put(0, x, z, 0.75 + R() * 0.6, (0.13 + 0.24 * u) * m, y); }
      const fe = LOOK.faceEdge && LOOK.faceEdge(i, sd);   // (the edge of a cut: tufts hang over it)
      if (fe && fe[1] > 0.35) for (let k = 0; k < (lo ? 3 : 6); k++) { const [x, z] = at(bar + fe[0] - 0.2 + R() * R() * 1.4, (R() - 0.5) * 2), h = 0.26 + R() * 0.4; if (R() < 0.72 && !excluded(x, z)) put(R() < 0.3 ? 1 : 0, x, z, 0.7 + R() * 0.6, h); }
      for (let k = 0; k < (lo ? 3 : 8); k++) {   // past the barrier line: by the land cover
        const d = 1.8 + Math.pow(R(), 1.4) * 18, [x, z] = at(bar + d, (R() - 0.5) * 2), kind = R(), q = vrNear(x, z);
        if (q.i < 0 || q.dd < 1.7 || Math.abs(q.i - i) > 12 || crop(x, z) || excluded(x, z) || (inLake && inLake(x, z)) || (LOOK.onFace && LOOK.onFace(x, z))) continue;
        const c = (LOOK.lcAt || API.vrLC)(x, z);
        if (c === 1 || c === 2) { if (kind < 0.15 && d > 2.6) { const h = 1.1 + R() * 1.7; put(2, x, z, h * (1 + R() * 0.4), h); } else if (kind < 0.72) put(1, x, z, 1 + R() * 0.7, 0.45 + R() * 0.5); else put(0, x, z, 0.8 + R() * 0.5, 0.35 + R() * 0.35); }
        else if (c === 3) { if (kind < 0.35) put(0, x, z, 0.55 + R() * 0.4, 0.14 + R() * 0.14); }
        else if (c === 0 || c === 7) { const n = n2(x * 0.8 + 40, z * 0.8 - 90);
          if (d > 2.8 && q.dd > 3 && n > 0.6 && kind < 0.1) { const m = 4 + Math.floor(R() * 4), h0 = 1.8 + R() * 1.1;   // (elephant grass: a short row of stools along the contour)
            for (let j = 0; j < m; j++) { const [gx, gz] = at(bar + d + (R() - 0.5) * 0.9, (j - (m - 1) / 2) * 0.8 + (R() - 0.5) * 0.4), h = h0 * (0.72 + R() * 0.45); if (!excluded(gx, gz) && !crop(gx, gz)) put(3, gx, gz, h * (0.85 + R() * 0.3), h); } } else if (d > 2.6 && kind > 0.95) { const h = 0.9 + R() * 1.2; put(2, x, z, h * (1.05 + R() * 0.4), h); }
          else if (kind < 0.8) put(0, x, z, 0.75 + R() * 0.6, 0.28 + R() * 0.36); } }
    }
    // the bamboo belt before the gap: rows on both sides beyond the barrier line where the land cover is forest or shrubs, broken by gaps; on the inside of a bend lower and farther back (the bend stays in sight)
    const bam = new API.IChunks(wg, cut, lo ? 40 : 64), cr = [new API.IChunks(posevekGeo(true, lo), wind, lo ? 64 : 104), new API.IChunks(posevekGeo(false, lo), wind, lo ? 64 : 104)]; let nb = 0, nc = 0, nl = 0;
    const clear = (x, z, i, dd) => { const q = vrNear(x, z); return q.i >= 0 && q.dd > dd && Math.abs(q.i - i) < 14 && !crop(x, z) && !excluded(x, z) && !(inLake && inLake(x, z)) && !(LOOK.onFace && LOOK.onFace(x, z)); };
    for (let m = 1480; m < 2330; m += 2.1) for (const sd of [-1, 1]) {
      const i = T.idx(T.startS + m), bar = sd > 0 ? T.br[i] : T.bl[i], i2 = T.idx(T.startS + m + 14), i0 = T.idx(T.startS + m - 14), turn = Math.atan2(T.tx[i0] * T.tz[i2] - T.tz[i0] * T.tx[i2], T.tx[i0] * T.tx[i2] + T.tz[i0] * T.tz[i2]), inner = (T.tx[i] * T.nz[i] - T.tz[i] * T.nx[i]) * sd * turn > 0.12;
      const e = R(), f = R(), g = R(), edge = Math.min(1, (m - 1480) / 90, (2330 - m) / 40); if (n2(T.px[i] * 0.9 + sd * 70, T.pz[i] * 0.9 + 15) < 0.4 - 0.1 * edge || f > 0.35 + 0.65 * edge) continue;
      const row = (inner ? 2 : 0) + e * (g < 0.5 ? 1.2 : 4.5), at = (o) => [T.px[i] + T.nx[i] * o * sd, T.pz[i] + T.nz[i] * o * sd], ok = (x, z) => { const c = (LOOK.lcAt || API.vrLC)(x, z); return (c === 1 || c === 2) && clear(x, z, i, 2.2); };
      let [x, z] = at(bar + 2.5 + row), od = true; if (!ok(x, z)) continue;
      if (API.IChunks.zalet(x, z) === 1) { const q = at(T.wAt(i) + API.IChunks.zaletM + 0.3 + row); if (ok(q[0], q[1]) && API.IChunks.zalet(q[0], q[1]) !== 1) { od = [x, z]; [x, z] = q; } }   // (1. 1. 2027, N1: the row set back behind the belt a car flies into; where it has no room there IChunks.add leaves it out)
      const h = (inner ? 3.4 : 5) + f * 2.6, a = R(); bam.add(x, top(x, z) - 0.05, z, R() * TAU, h * (0.95 + g * 0.3), h, [0.86 + a * 0.3, 0.88 + a * 0.2, 0.8 + R() * 0.25], od); nb++;
    }
    // the crops on the terraces within sight of the road, by the kind of the strip (FIELDS: tilled with young potatoes, beans, maize, ripe sorghum, stubble, vegetables), elephant grass along the banks' edge (V8)
    const TINT = [[1, 0.98, 0.9], [1.12, 1.12, 0.85], [0.95, 1.08, 0.85], [1.75, 1.25, 0.8], [1.9, 1.35, 0.95], [0.9, 1.02, 0.95]], HT = [0.32, 0.45, 1.75, 1.5, 0.28, 0.5];
    for (const [A, B, k, r] of njive) {
      const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2; let d = 1e9; for (let i = 0; i < T.N; i += 4) d = Math.min(d, (T.px[i] - mx) ** 2 + (T.pz[i] - mz) ** 2); d = Math.sqrt(d); if (d > 85 || (lo && d > 65)) continue;
      const len = Math.hypot(B.t[0] - A.t[0], B.t[2] - A.t[2]), wid = Math.min(Math.hypot(A.u[0] - A.t[0], A.u[2] - A.t[2]), Math.hypot(B.u[0] - B.t[0], B.u[2] - B.t[2])), an = -Math.atan2(B.t[2] - A.t[2], B.t[0] - A.t[0]), n = Math.max(1, Math.round(len / 3.1));
      const at = (s, t) => [0, 1, 2].map((q) => (A.t[q] * (1 - s) + B.t[q] * s) * (1 - t) + (A.u[q] * (1 - s) + B.u[q] * s) * t);
      if (wid > 1.5) for (let q = 0; q < n; q++) for (let w = 0, nw = wid > 4.4 ? 2 : 1; w < nw; w++) { const p = at((q + 0.5) / n, nw > 1 ? 0.28 + w * 0.44 : 0.52), a = R(), sc = Math.min(1.1, wid / nw / 2.9, len / n / 2.9); if (sc < 0.45 || R() < 0.06) continue;
        cr[k === 2 || k === 3 ? 0 : 1].add(p[0], p[1] + 0.02, p[2], an + (a < 0.5 ? 0 : Math.PI), sc, HT[k] * (0.85 + a * 0.3) * (0.9 + r * 0.2), TINT[k].map((v) => v * (0.9 + R() * 0.2)), true); nc++; }
      if (r < 0.62) for (let q = 0, m = Math.max(1, Math.round(len / (lo ? 1.6 : 1.05))); q < m; q++) { const p = at((q + 0.3 + R() * 0.4) / m, 0.03); if (R() < 0.8) { const h = 0.8 + R() * 0.8; K[3].add(p[0], p[1] - 0.12, p[2], R() * TAU, h * 1.1, h, [0.9 + R() * 0.25, 0.9 + R() * 0.2, 0.85], true); } }
    }
    // rows of elephant grass along the contours of the pasture below the gap (V8, their places an assumption): from a point beside the road along the slope, never up or down it
    for (let m = 2640; m < 4950; m += 17) for (const sd of [-1, 1]) {
      const r0 = R(), r1 = R(), r2 = R(), i = T.idx(T.startS + m + r0 * 14), bar = sd > 0 ? T.br[i] : T.bl[i], o = (bar + 5 + r1 * r1 * 26) * sd, h0 = 1.3 + R() * 0.9, dir = r0 < 0.5 ? 1 : -1; let x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y0 = null, n = 0; if (r2 > 0.62) continue;
      for (let k = 0, L = 10 + Math.floor(R() * 18); k < L; k++) {
        const c = (LOOK.lcAt || API.vrLC)(x, z), q = vrNear(x, z); if ((c !== 0 && c !== 7) || q.i < 0 || q.dd < 3.4 || crop(x, z) || excluded(x, z) || (LOOK.onFace && LOOK.onFace(x, z))) break;
        const e = 1.5, gx = caGround(x + e, z) - caGround(x - e, z), gz = caGround(x, z + e) - caGround(x, z - e), g = Math.hypot(gx, gz) / (2 * e); if (g < 0.12 || g > 1.1) break;
        const y = caGround(x, z); if (y0 === null) y0 = y; const w = R(), h = h0 * (0.75 + w * 0.45), l = g * 2 * e, back = Math.max(-0.4, Math.min(0.4, (y0 - y) / g));
        if (w > 0.08) { K[3].add(x + (R() - 0.5) * 0.3, y - 0.06, z + (R() - 0.5) * 0.3, R() * TAU, h * 0.95, h, [0.86 + w * 0.3, 0.88 + w * 0.2, 0.85], true); n++; }
        x += (-gz / l * dir) * 0.95 + gx / l * back; z += (gx / l * dir) * 0.95 + gz / l * back;
      }
      if (n) nl++;
    }
    vasBuild({ out, excluded, cr, R });
    const G = new THREE.Group(); G.name = 'kanabaRob'; bam.addTo(G, true); cr.forEach((k, j) => k.addTo(G, !j && !lo)); Object.assign(st, { bambooWall: nb, crops: nc, rows: nl }); K.forEach((k, j) => k.addTo(G, j > 1)); root.add(G);
    Object.assign(st, { grass: cnt[0], undergrowth: cnt[1], roadBushes: cnt[2], roadReeds: cnt[3], stonesOut: drop.size });
  }
  // the last step of the finished chain (every js/world-*.js is loaded by the first build): what the shared passes added is taken out again, the own plants go in
  API.sync.push(() => { if (LOOK.zadnji) return; LOOK.zadnji = true; const all = LOOK.extra;
    LOOK.extra = function (o) { const n0 = o.root.children.length, r = all.call(this, o);
      if (o.prosto) { const ex = o.prosto, on = o.naCesti; o.excluded = typeof on === 'function' ? (x, z) => !!ex(x, z) || on(x, z, 0) : ex; }   // (shut for the shared passes: the end of js/world-kanaba-dan.js)
      for (let k = o.root.children.length - 1; k >= n0; k--) { const g = o.root.children[k]; let rob = false; g.traverse((m) => { if (m.isMesh && m.userData.rob) rob = true; });
        if (rob) { g.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); o.root.remove(g); } }
      if (T) API.ownRnd(() => { robBuild(o); if (leafSwap) { leafSwap(); leafSwap = null; } if (LOOK.hise) LOOK.hise(o); }); return r; }; });
})();
