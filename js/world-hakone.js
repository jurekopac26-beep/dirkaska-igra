/* =========================================================================
   WORLD — Hakone (theme 'hakone'): its own builder (World.ext.hakone). What it uses of World comes from World.api: the helpers bound here
   once, the state that changes as API.<name>, the track being built and its theme (LOD, T) copied in at each build. Its scenery data is
   js/data/hakone.js (HK_DATA; the script that made it is in the repository's history, docs/proga-hakone.md).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, RB, TAU, VRC, VRT, atSf, box, clamp, cone, crowdCtx, crowdFinish, crowdRun, cyl, ico, lerp, ouCutMat, pkGroundMat,
    rng, rpHash, sstep, starCone, vary, vrDem, vrDist, vrGH, vrGritTex, vrGround, vrGroundRail, vrLCf, vrNear, vrPrep, vrSlope, vrWater
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); HKR = null; HKG = null; });   // (free the last build's grids at the next build, whichever world it is: O-1-31, 5)

  /* ================= HAKONE (theme 'hakone') =================
     One lap of the public roads round Hakone (Japan, docs/proga-hakone.md): national road 1 up from Yumoto past Miyanoshita and Kowakidani to
     its top (874 m) and down to Moto-Hakone, the old Tōkaidō (road 732) through the Seven Bends and Hatajuku back to Yumoto. A closed lap on
     Vršič's corridor helpers (vrPrep and the rest: the real terrain round the road from def.dem, the land cover def.lc), as the Irohazaka's, its
     corridor narrower (the rule of 60 m: the camera behind the car sees ~60 m round the road, ~110 m ahead held upright): the terrain's tiles
     out to ~280 m, the detailed things only within ~60 m of the road (HK_DATA: OpenStreetMap's buildings, railway, stone paving and torii, the
     canopy model's trees). The old spa towns (Yumoto, Tōnosawa, Miyanoshita, Kowakidani, Moto-Hakone, Hatajuku): houses with tiled roofs,
     hotels, shrines, utility poles with their wires; the mountain railway (its bed, rails and overhead line, its bridges, the one over the road
     at Deyama, the level crossing at Kowakidani, the stations' platforms) with hydrangeas along it; the forest (cedars, broadleaves, maples,
     bamboo by the villages), the cedar avenue along the old road, the old road's stones, the torii at Hatajuku, Lake Shōjin and Otama-ga-ike by
     the road, spectators, the start in Yumoto. Beyond the corridor only the terrain: the view (hkFar: the caldera, Lake Ashi with its red gate
     in the water and its sightseeing boats, the sea to the east and Mount Fuji, def.fuji: 'real' hidden by every ridge in front of it as it
     really is, else over the far ridges, hidden only by the corridor's own terrain and trees) drawn behind everything. Only the places' names
     anywhere, no firms, brands or the railway's operator. */
  // the real road's pieces from OpenStreetMap (© OpenStreetMap contributors, ODbL), metres after the start line, for the look only (def.bridges, the
  // model's, stays): HK_BR the bridges, a few drawn on a little farther back over the gap where the ground beside the road drops; HK_WALK the
  // pavements, side 1 right, -1 left in the driving direction
  const HK_BR = [[519.1, 558.1], [775.1, 815.1], [886.1, 928.2], [999.2, 1026.2], [1119.2, 1143.2], [2685, 2712.6], [7081, 7092], [8096.4, 8103.4], [19211, 19271.4], [20899, 20924.3],
    [22124, 22164.6], [22775.7, 22795.7], [23195, 23217.7], [23491.8, 23508.8], [24034.9, 24048.9], [24110.9, 24123.9], [24134, 24170.9], [24561, 24586], [26241.3, 26288.3]];
  const HK_WALK = [[0, 30, -1], [30, 499, 1], [83, 499, -1], [519, 558, -1], [592, 751, 1], [775, 1026, 1], [945, 1026, -1], [1892, 1997, 1], [4233, 4402, 1], [4436, 4470, -1], [6334, 6469, -1],
    [7805, 8867, 1], [8251, 8392, -1], [8745, 8796, -1], [19183, 19250, 1], [19271, 19751, 1], [19853, 19927, 1], [26241, 26680, -1]];
  const HKC = [0, 0, 0];
  let HKS = true;   // (the build's season: summer, else autumn's colours; winter: the autumn look, the render's season code snows it over)
  let HKD = null;   // (HK_DATA decoded once)
  function hkData() {
    if (HKD) return HKD;
    const D = typeof HK_DATA !== 'undefined' ? HK_DATA : null; if (!D) return null;
    const b = atob(D.trees), n = D.nTrees, tx = new Float32Array(n), tz = new Float32Array(n), th = new Float32Array(n);
    for (let k = 0, p = 0; k < n; k++, p += 5) {
      tx[k] = D.tx0 + (((b.charCodeAt(p) << 8) | b.charCodeAt(p + 1)) << 16 >> 16) * 0.5; tz[k] = D.tz0 + (((b.charCodeAt(p + 2) << 8) | b.charCodeAt(p + 3)) << 16 >> 16) * 0.5;
      th[k] = b.charCodeAt(p + 4) / 4; }
    return (HKD = { D, tx, tz, th, n });
  }
  function hkLC(rle, n) {   // a run-length coded land cover (js/world-vrsic.js vrPrep's code) into one class a node
    const dg = new Int8Array(128), A = API.NR_A64; for (let k = 0; k < 64; k++) dg[A.charCodeAt(k)] = k;
    const lc = new Uint8Array(n);
    for (let p = 0, k = 0; k < n && p < rle.length;) { const s = dg[rle.charCodeAt(p++)]; let m = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = dg[rle.charCodeAt(p++)]; m += e; } while (e === 63 && p < rle.length); } lc.fill(s >> 3, k, Math.min(n, k + m)); k += m; }
    return lc;
  }

  /* ---- the ground's colours (times the grey grit map): early summer's rough grass (in patches drier or lusher), in autumn straw and pampas gold; under the forest by the road
     its floor, brown litter and olive ferns and sasa in patches, farther out the canopy seen from above (mottled deep greens; autumn's reds and golds); sasa on the scrub,
     grey yards between the villages' gardens, grey-brown andesite and soil on the steep faces and the bare rock, the lakes' beds, a mown verge ---- */
  function hkCol(x, z, h, ny, dd) {
    const P = API.VR, m = P.n3(x, z), q = P.n4(x, z), su = HKS;
    const fo = sstep(0.04, 0.6, vrLCf(x, z, 1)), sc = vrLCf(x, z, 2), se = vrLCf(x, z, 3), rk = vrLCf(x, z, 4), wa = vrLCf(x, z, 5);
    let r, g, b;
    if (su) { r = 0.285 + (m - 0.5) * 0.1 + (q - 0.5) * 0.07; g = 0.345 + (m - 0.5) * 0.08 + (q - 0.5) * 0.05; b = 0.155 + (m - 0.5) * 0.04;
      const dry = sstep(0.56, 0.82, P.n5(x * 0.55, z * 0.55)), lush = sstep(0.55, 0.8, P.n7(x * 0.7, z * 0.7));   // (patches of drier, yellower grass and of lusher, darker: the meadows not one green)
      r += dry * 0.05 - lush * 0.05; g += dry * 0.012 - lush * 0.035; b += dry * 0.012 - lush * 0.02; }
    else { r = 0.62 + (m - 0.5) * 0.12 + (q - 0.5) * 0.08; g = 0.52 + (m - 0.5) * 0.1; b = 0.27 + (m - 0.5) * 0.05; }
    if (fo > 0) {
      const cn = Math.max(sstep(7, 34, dd), sstep(20, 46, vrDist(x, z))), t = P.n6(x, z), lit = sstep(0.42, 0.66, P.n7(x * 2.3, z * 2.3));   // (the canopy grows out of the floor past the barrier line: there the trees stand close)
      let fr = su ? lerp(0.155, 0.222, lit) + m * 0.045 : 0.36 + m * 0.08, fg = su ? lerp(0.19, 0.198, lit) + m * 0.035 : 0.28 + m * 0.05, fb = su ? lerp(0.095, 0.132, lit) : 0.13;
      if (cn > 0) {
        let cr, cg, cb;
        if (su) { cr = 0.095 + 0.07 * t + 0.03 * q; cg = 0.16 + 0.085 * t + 0.04 * q; cb = 0.07 + 0.035 * t; }
        else { const red = sstep(0.56, 0.8, P.n7(x * 1.3, z * 1.3)), gold = sstep(0.5, 0.76, P.n5(x * 2, z * 2)) * 0.7;
          cr = lerp(lerp(0.2 + 0.08 * t, 0.62 + 0.1 * t, gold), 0.6 + 0.1 * t, red); cg = lerp(lerp(0.27 + 0.08 * t, 0.46 + 0.08 * t, gold), 0.2 + 0.06 * t, red); cb = 0.1; }
        fr = lerp(fr, cr, cn); fg = lerp(fg, cg, cn); fb = lerp(fb, cb, cn);
      }
      r = lerp(r, fr, fo); g = lerp(g, fg, fo); b = lerp(b, fb, fo);
    }
    r = lerp(r, 0.26 + m * 0.05, sc * 0.85); g = lerp(g, 0.4 + m * 0.05, sc * 0.85); b = lerp(b, 0.13, sc * 0.85);
    if (se > 0) { const gs = sstep(0.4, 0.7, P.n2(x * 1.5, z * 1.5)); r = lerp(r, lerp(0.335, 0.25, gs), se * 0.75); g = lerp(g, lerp(0.32, 0.315, gs), se * 0.75); b = lerp(b, lerp(0.26, 0.14, gs), se * 0.75); }   // (trodden earth and gravel between the gardens; until 1. 1. 2027 as pale as concrete under the picture of the grass)
    const st = Math.max(rk * 0.9, sstep(0.78, 0.55, ny) * 0.9), so = st > 0 ? sstep(0.4, 0.68, P.n7(x * 1.7, z * 1.7)) : 0,   // (rock, in patches soil; in summer between them moss, ferns and sasa, less where it is steepest)
      ug = su && st > 0 ? sstep(0.36, 0.58, P.n5(x * 2.3, z * 2.3)) * (0.55 + 0.35 * fo) * sstep(0.4, 0.66, ny) : 0;
    r = lerp(r, lerp(lerp(0.46, 0.318, so), 0.2, ug) + m * 0.06, st); g = lerp(g, lerp(lerp(0.44, 0.282, so), 0.285, ug) + m * 0.06, st); b = lerp(b, lerp(lerp(0.4, 0.228, so), 0.112, ug) + m * 0.04, st);
    if (HKV && dd < 60) { const v = hkBed(x, z), k = v && h > v.y - 1 ? sstep(1.6, 0.7, v.e / Math.max(v.q, 1)) * 0.62 * (1 - 0.6 * st) : 0; if (k > 0) { const s = (su ? 1 : 1.5) * (0.84 + 0.36 * q); r = lerp(r, 0.205 * s, k); g = lerp(g, 0.235 * s, k); b = lerp(b, 0.12 * s, k); } }   // (the river's banks: shrubs and damp earth, darker than the meadows)
    let wr = wa; if (wr > 0 && HKV) { const v = hkBed(x, z); if (v && h > v.y + 0.2) wr = 0; }   // (beside the dug river bed the land cover's 16 m water cells reach up its banks: those are land)
    if (wr > 0 && !(HKR && Math.abs(h - HKR.lakeY) < 1.5)) { const k = wr * 0.7; r = lerp(r, 0.215, k); g = lerp(g, 0.245, k); b = lerp(b, 0.13, k); wr = 0; }   // (away from Lake Ashi the 16 m cells are a river's: its banks, shrubs and damp earth; the water is laid in it)
    r = lerp(r, 0.2, wr); g = lerp(g, 0.29, wr); b = lerp(b, 0.33, wr);   // (the water: Lake Ashi's surface in the corridor is the ground itself, levelled, hkFix)
    if (dd < 4) { const t = sstep(4, 0.5, dd) * 0.45 * (1 - 0.9 * Math.min(1, fo + se)); r = lerp(r, su ? 0.35 : 0.5, t); g = lerp(g, su ? 0.4 : 0.47, t); b = lerp(b, su ? 0.19 : 0.3, t); }   // (mown only where the land is open)
    HKC[0] = r; HKC[1] = g; HKC[2] = b; return HKC;
  }
  function hkGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, each coloured as in hkTileGeo)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = vrGH(ii, jj);
      const nx = (vrGH(ii + 1, jj) - vrGH(ii - 1, jj)) / (2 * VRC), nz = (vrGH(ii, jj + 1) - vrGH(ii, jj - 1)) / (2 * VRC), c = hkCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / Math.hypot(nx, 1, nz), G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  /* ---- the terrain's tiles (the corridor narrower than Vršič's: the camera behind the car never sees past ~200 m, held upright ~290 m): full
     ones (5 m cells) out to 190 m from the road, coarse ones (10 m cells) to 340 m (the far view's hole: 300 m) ---- */
  const HK_FULL = 190, HK_COARSE = 340;
  function hkTileOn(ti, tj) { const G = API.VR.G, L = VRC * VRT, d = vrDist(G.x0 + (ti + 0.5) * L, G.z0 + (tj + 0.5) * L); return d < HK_FULL ? 1 : d < HK_COARSE ? 2 : 0; }
  function hkTileGeo(ti, tj, st) {   // one 100 m tile (every st-th grid vertex), as vrTileGeo with Hakone's colours
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = vrGH(i, j);
      let nx = -(vrGH(i + st, j) - vrGH(i - st, j)) / (2 * VRC * st), nz = -(vrGH(i, j + st) - vrGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = hkCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // an edge shared with a coarse tile: the fine tile's in-between vertices onto the coarse one's straight line (no cracks)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? hkTileOn(a, b) : 0);
      const fix = (k0, dk) => { for (let q = 1; q < m; q += 2) { const a = k0 + (q - 1) * dk, b = k0 + (q + 1) * dk; pos[(k0 + q * dk) * 3 + 1] = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2; } };
      if (nb(ti, tj - 1) === 2) fix(0, 1); if (nb(ti, tj + 1) === 2) fix(m * n, 1); if (nb(ti - 1, tj) === 2) fix(0, n); if (nb(ti + 1, tj) === 2) fix(m, n);
    }
    const idx = new Uint16Array(m * m * 6); k = 0;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const p = b * n + a, q = p + 1, c = p + n, d = c + 1; idx[k++] = p; idx[k++] = c; idx[k++] = q; idx[k++] = q; idx[k++] = c; idx[k++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('steep', new THREE.BufferAttribute(stp, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); return g;
  }

  /* ---- the railway's bed in the ground (VR.hfix, js/world-vrsic.js vrH): along every stretch on the ground the land levelled to the bed (a bench
     2.6 m either side of the track, back to the land 8 m farther out: the embankments and cuttings), never inside the road's own levelling ---- */
  let HKR = null;   // { cells: Map of 16 m cells -> [segment] (on the ground), all: the same of every stretch out of the tunnels, segs: [[x0, z0, y0, x1, z1, y1]], hills: the far ends' hills, lakeY: Lake Ashi's level above the start line }
  function hkFix(x, z, h, dd) {
    if (dd > 60 && API.vrLC(x, z) === 5 && Math.abs(API.vrDem(x, z) - HKR.lakeY) < 8) return HKR.lakeY - 0.15;   // (Lake Ashi in the corridor: its surface flat, the land's made-up relief off it)
    const lo = hkLeg(x, z, h); if (lo < h) return lo;
    if (dd < 1.2) return HKV ? hkDig(x, z, h, dd) : h;   // (only under a bridge's deck)
    const h0 = HKV ? hkGal(x, z, hkDig(x, z, h, dd), dd) : h; let r = hkBench(x, z, h0, dd); if (r > h0 && dd < 12) r = Math.max(h0, Math.min(r, hkLimit(x, z, 0)));
    if (HKR.mouths.length && dd < 60) { const m = hkHill(x, z, r, HKR.mouths); if (m > r) r = Math.max(r, dd < 12 ? Math.min(m, hkLimit(x, z, 0)) : m); }
    return dd > 30 && HKR.hills.length ? hkHill(x, z, r) : r;
  }
  /* ---- how high the ground may stand at (x, z) for the road beside it: a grid vertex up to 7.1 m past a barrier (a 5 m cell's diagonal) shares a
     triangle with the verge inside it, so the railway's bench or an upper leg's levelling there would spill over the verge and bury the
     guardrail. 0.3 m under the road at the barrier, 3.7 m over it 7.1 m out; the bed or the upper leg then stands on a wall. leg 0: every
     stretch but the hairpins (no railway there); leg 1: only HK_LEGS' stretches and sides, where an upper leg runs right above (the hairpins'
     whole stretch, 17.78-19.95 km, both sides: vrH holds a vertex under the nearest leg only) ---- */
  // [from, to (m past the start line), the ease along the road]: where the railway right of the road is moved out past the barrier line
  const HK_OUT = [[7470, 7556, 46], [26290, 26745, 70]];   // (the second goes on past the start line, 68 m after it)
  // the shift of a point (x, z) by the road there: a function -> [dx, dz], or null where nothing moves
  function hkRailOut(lines) {
    const N = T.N, sh = new Float32Array(N), at = (i) => ((i % N) + N) % N;
    const near = (x, z) => { const v = API.vrNear(x, z); return v.i >= 0 && v.lat > 0 && v.lat < 60 ? v : null; };
    for (const [a, b, ease] of HK_OUT) {
      const need = [], i0 = Math.round((T.startS + a) / T.ds), n = Math.round((b - a) / T.ds);
      for (let k = 0; k <= n; k++) need.push(0);
      for (const q of lines) for (const o of q) { if (o.g !== 0) continue;
        const v = near(o.x, o.z); if (!v || v.lat > 18) continue; const k = at(v.i - i0); if (k > n) continue;
        let e = 1e9; for (let j = v.i - 16; j <= v.i + 16; j++) { const i = at(j); e = Math.min(e, Math.hypot(o.x - T.px[i], o.z - T.pz[i]) - T.br[i]); }
        if (e < 1.4) for (let j = Math.max(0, k - 2); j <= Math.min(n, k + 2); j++) need[j] = Math.max(need[j], 1.4 - e); }
      const w = Math.ceil(ease / T.ds);
      for (let k = 0; k <= n; k++) if (need[k]) for (let j = -w; j <= w; j++) { const i = at(i0 + k + j); sh[i] = Math.max(sh[i], need[k] * (1 - sstep(0, ease, Math.abs(j) * T.ds))); }
    }
    return (x, z) => { const v = near(x, z); if (!v || !sh[v.i]) return null; const m = sh[v.i] * sstep(45, 24, v.lat); return m > 0 ? [T.nx[v.i] * m, T.nz[v.i] * m] : null; };
  }
  // by the same stretches the ground can stand over the shifted bed (the road's own levelling, up to 1.5 m): every line there rises to just over it,
  // eased over 45 m, not at the level crossing (its rails lie in the road)
  const HK_UP = [[7480, 7760], [26290, 26745]];
  function hkRailUp(rail, cross) {
    const L = T.N * T.ds, inUp = (o) => { const m = o.i * T.ds - T.startS; return o.g === 0 && o.i >= 0 && o.dd < 25 && HK_UP.some(q => (m >= q[0] && m <= q[1]) || m + L <= q[1]); };
    const up = []; for (const q of rail) for (const o of q) if (inUp(o)) { const e = vrGround(o.x, o.z) + 0.1 - o.y; if (e > 0.1) up.push([o.x, o.z, e]); }
    for (const q of rail) for (const o of q) { if (o.g !== 0 || !up.length) continue; let e = 0;
      for (const v of up) { const d = Math.hypot(o.x - v[0], o.z - v[1]); if (d < 45) e = Math.max(e, v[2] * (1 - sstep(3, 45, d))); }
      if (e > 0) { for (const c of cross) e *= sstep(8, 22, Math.hypot(o.x - c.x, o.z - c.z)); o.y += e; } }
  }
  const HK_LEGS = [[4040, 4190, -1], [7514, 7536, 1], [16670, 16702, -1], [17780, 19950, -1], [17780, 19950, 1]];   // [from, to (m past the start line), side]
  function hkLimit(x, z, leg) {
    const P = API.VR, H = API.VRHC, cx = Math.floor(x / H) - P.cx0, cz = Math.floor(z / H) - P.cz0; let e = 1e9;
    for (let b = Math.max(0, cz - 2); b <= Math.min(P.ncz - 1, cz + 2); b++) for (let a = Math.max(0, cx - 2); a <= Math.min(P.ncx - 1, cx + 2); a++) {
      const L = P.cells[b * P.ncx + a]; if (!L) continue;
      for (const i of L) {
        const dx = x - T.px[i], dz = z - T.pz[i], al = dx * T.tx[i] + dz * T.tz[i], lat = dx * T.nx[i] + dz * T.nz[i], j = (i + 1) % T.px.length;
        // (each sample answers for its own strip across the road, wider outside a bend, where the strips fan out)
        if (Math.abs(al) > T.ds * 1.01 + Math.abs(lat * (T.tx[i] * T.tz[j] - T.tz[i] * T.tx[j]))) continue;
        const dd = Math.abs(lat) - (lat > 0 ? T.br[i] : T.bl[i]); if (dd >= 7.1) continue;
        const m = i * T.ds - T.startS; if (leg ? !HK_LEGS.some(q => m >= q[0] && m <= q[1] && lat * q[2] > 0) : m > 17780 && m < 19950) continue;
        e = Math.min(e, T.hy[i] + T.grade[i] * al - 0.3 + (dd > 0 ? 0.08 * dd * dd : 0));
      }
    }
    return e;
  }
  let HKG = null;   // HK_LEGS' boxes (30 m round), so the rest of the grid skips the search
  function hkLeg(x, z, h) {
    if (!HKG) HKG = HK_LEGS.map(([a, b]) => { const q = [1e9, 1e9, -1e9, -1e9]; for (let m = a; m <= b; m += 2) { const i = T.idx(T.startS + m); q[0] = Math.min(q[0], T.px[i] - 30); q[1] = Math.min(q[1], T.pz[i] - 30); q[2] = Math.max(q[2], T.px[i] + 30); q[3] = Math.max(q[3], T.pz[i] + 30); } return q; });
    return HKG.some(q => x > q[0] && z > q[1] && x < q[2] && z < q[3]) ? Math.min(h, hkLimit(x, z, 1)) : h;
  }
  /* ---- the Hayakawa's bed beside the road, from Chitose-bashi down to Yumoto (~440-1084 m after the start): OSM has the river's line; its level and the
     bed's width are read off GSI's 1 m terrain model (bare ground: the lowest surface across the bed is the water's), since the game's own 32 m heights
     know nothing of a valley that narrow and the road's levelling had filled it to the barriers. Only ever lower, with a bank up to the road's edge; under a
     bridge's deck it runs on from side to side; the bed under the (opaque) water only as deep as a clean edge needs ---- */
  // the river's line downstream, every ~15 m: [x, z, the water's level above the start line, the bed to its left, to its right]; where OSM maps the river's surface (from x = -445 on) its widths stay
  const HK_STRUGA = [[-940, 135.4, 23.2, 10.5, 13], [-927.7, 126.9, 22.7, 12.5, 12.5], [-915.4, 118.3, 22.3, 14.5, 12], [-903.5, 109.2, 22, 13.5, 11], [-892.6, 98.9, 21.7, 16, 9.5], [-881.9, 88.5, 19.3, 14.5, 5],
    [-871.1, 78, 19.1, 13.5, 3], [-860.4, 67.5, 18, 13.5, 1], [-848.8, 59.1, 17, 18, 1], [-833.8, 59.3, 17, 13, 1], [-819.2, 61.7, 16.9, 8, 2.5], [-805, 66.6, 16.8, 9.5, 9.5], [-790.9, 71.6, 16.6, 8.5, 15], [-778.2, 79.6, 16.4, 8.5, 15],
    [-765.5, 87.6, 15.8, 10, 9], [-752, 93.3, 15.4, 10, 8.5], [-737.1, 95.2, 15.4, 7.5, 11.5], [-722.2, 97, 15.2, 8, 10], [-707.3, 98, 14.2, 9, 7.5], [-692.4, 97.2, 13.9, 8, 5], [-678.1, 92.8, 13.8, 13, 4], [-664, 87.7, 13.6, 12.5, 8],
    [-649.6, 83.5, 13.4, 9, 11.5], [-634.8, 83.2, 13.1, 7, 12], [-620.1, 85.6, 12.9, 7, 9.5], [-605.6, 89.5, 12.9, 4.5, 7], [-591.6, 94.7, 12.9, 4.5, 7.5], [-577.8, 100.7, 12.9, 5.5, 10], [-564.1, 106.7, 12.9, 9.5, 12], [-550.3, 112.7, 9.1, 9.5, 11.5],
    [-536.6, 118.8, 8.6, 10, 10.5], [-522.9, 124.8, 7.9, 9, 11.5], [-509.1, 130.8, 7.9, 8.5, 11], [-496.8, 139.3, 7.6, 9, 8], [-484.8, 148.3, 7, 4, 9], [-472.7, 157.2, 6.9, 1, 9.5], [-461.4, 166.9, 6.9, 1, 14.5], [-451.6, 178.2, 6.8, 4.5, 10],
    [-441.9, 189.6, 6.6, 5, 13], [-432.1, 201, 6.4, 9.5, 12.5], [-412.6, 223.8, 6.4, 12, 12.5], [-363.8, 280.8, 5.7, 11.5, 19.5]];
  let HKV = null, HKX = null;   // [{ x, z, l, r, y, q }] downstream (q: how far back the bank slopes); the box round it
  const HKB = { y: 0, e: 0, l: 0, r: 0, q: 0 };
  function hkStruga(x, z) {   // the table's [level, left, right] at a point of the river's line; null away from it
    let bd = 1e9, o = null;
    for (let k = 0; k + 1 < HK_STRUGA.length; k++) {
      const a = HK_STRUGA[k], b = HK_STRUGA[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
      if (d < bd) { bd = d; o = [lerp(a[2], b[2], t), lerp(a[3], b[3], t), lerp(a[4], b[4], t)]; }
    }
    return bd < 8 ? o : null;
  }
  function hkBeds() {
    HKV = null; const O = window.HK_OKOLICA; if (!O) return;
    for (const rv of O.river) {
      let a = -1, b = -1; const n = (rv.length - 1) / 4, at = (k, c) => rv[1 + 4 * k + c] / 10, M = [];
      for (let k = 0; k < n; k++) { M[k] = hkStruga(at(k, 0), at(k, 1)); if (!M[k]) continue; const q = vrNear(at(k, 0), at(k, 1)); if (q.i >= 0 && q.dd < 60) { if (a < 0) a = k; b = k; } }
      if (a < 0 || b - a < 20) continue;
      const S = []; for (let k = a; k <= b; k++) { const m = M[k] || (M[k] = M[k - 1]), wide = at(k, 2) > 0 && at(k, 3) > 0; S.push({ x: at(k, 0), z: at(k, 1), l: at(k, 2) || m[1], r: at(k, 3) || m[2], m: m[0], q: wide ? 14 : 9, wide }); }
      let y = 1e9;
      S.forEach((s, k) => {
        s.y = y = Math.min(y, s.m); if (s.wide) return;
        // (the game's barrier line reaches farther out than the road's real edge: where it takes the bed's near side, the bed goes as far past it on the other side)
        const p = S[Math.max(0, k - 1)], q = S[Math.min(S.length - 1, k + 1)], l = Math.hypot(q.x - p.x, q.z - p.z) || 1, nx = -(q.z - p.z) / l, nz = (q.x - p.x) / l, v = vrNear(s.x, s.z), f = 13 - v.dd;
        if (v.i >= 0 && v.dd > 0.5 && f > 0) { const far = -Math.sign(v.lat) * (T.nx[v.i] * nx + T.nz[v.i] * nz) > 0 ? 'l' : 'r'; s[far] = Math.max(s[far], f); }
      });
      HKV = S; HKX = [1e9, 1e9, -1e9, -1e9]; for (const s of S) { HKX[0] = Math.min(HKX[0], s.x - 40); HKX[1] = Math.min(HKX[1], s.z - 40); HKX[2] = Math.max(HKX[2], s.x + 40); HKX[3] = Math.max(HKX[3], s.z + 40); }
      return;
    }
  }
  function hkBed(x, z) {   // the river at (x, z): its level y, e: metres past its bank line (negative: in the bed), its widths l and r, the side of its line s, the bank's slope q; null farther than 16 m from it
    if (x < HKX[0] || z < HKX[1] || x > HKX[2] || z > HKX[3]) return null;
    let bd = 1e9, bk = 0, bt = 0;
    for (let k = 0; k + 1 < HKV.length; k++) { const a = HKV[k], b = HKV[k + 1], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t); if (d < bd) { bd = d; bk = k; bt = t; } }
    if (bd > 40) return null;
    const a = HKV[bk], b = HKV[bk + 1], sd = (b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x), o = HKB;   // (r: along (-dz, dx), as js/world-hakone-okolica.js)
    o.l = lerp(a.l, b.l, bt); o.r = lerp(a.r, b.r, bt); o.q = lerp(a.q, b.q, bt); o.y = lerp(a.y, b.y, bt); o.e = bd - (sd > 0 ? o.r : o.l); o.s = sd > 0 ? 1 : -1;
    return o.e > 16 ? null : o;
  }
  function hkPod(x, z) {   // under or beside the deck of one of the four bridges over it, 5 m in from its ends
    const q = vrNear(x, z); if (q.i < 0) return false; const m = q.i * T.ds - T.startS;
    for (let b = 0; b < 4; b++) if (m >= HK_BR[b][0] + 5 && m <= HK_BR[b][1] - 5) return true;
    return false;
  }
  // the retaining walls between the road and the river (js/world-hakone-dodelava.js draws them): [from, to, side, the terrace's outer edge from the road's centre: the car park
  // beside the road there (OSM's outline; GSI's 1 m terrain model has the drop to the river right behind it), null: along the barrier line]
  const HK_ZID = [[562, 776, 1, null], [816, 884, -1, [[820, 3.6], [842, 17.6], [862, 16.9], [872, 12.5], [880, 5.2]]]], HKZ = { p: 0, i: 0, t: false };
  function hkRob(w, i) {   // the inner edge of the wall's top at road sample i, metres from the centre (the car park's: a curve through the table, a mean over 14 m)
    if (!w[3]) return hkRob1(w, i);
    let a = 0, n = 0; for (let k = -7; k <= 7; k++) { const g = 8 - Math.abs(k), j = (i + Math.round(k / T.ds) + T.N) % T.N; a += hkRob1(w, j) * g; n += g; } return Math.max((w[2] > 0 ? T.br : T.bl)[i] + 0.5, a / n);
  }
  function hkRob1(w, i) {
    const bar = (w[2] > 0 ? T.br : T.bl)[i] + 0.5, m = i * T.ds - T.startS, E = w[3]; if (!E) return bar;
    let k = 0; while (k + 2 < E.length && m > E[k + 1][0]) k++;
    return Math.max(bar, lerp(E[k][1], E[k + 1][1], clamp((m - E[k][0]) / (E[k + 1][0] - E[k][0]), 0, 1)) - 0.5);
  }
  function hkZid(x, z) {   // p: metres past that edge, i: the road's sample, t: a terrace wider than the barrier line; null: no wall there
    const q = vrNear(x, z), m = q.i * T.ds - T.startS; if (q.i < 0) return null;
    for (const w of HK_ZID) if (m > w[0] && m < w[1] && q.lat * w[2] > 0) { const e = hkRob(w, q.i); HKZ.p = Math.abs(q.lat) - e; HKZ.i = q.i; HKZ.t = e > (w[2] > 0 ? T.br : T.bl)[q.i] + 0.6; return HKZ; }
    return null;
  }
  function hkDig(x, z, h, dd) {   // (along the barrier line the cut starts under the verge, which covers it, so the ground's cells stay behind the wall; the slopes run on 4 m under the water, straight through its edge, or the ground's 5 m cells make a saw of it)
    const v = hkBed(x, z); if (!v || h < v.y) return h;
    const w = dd < 22 ? hkZid(x, z) : null, wall = !!w && v.s === ((x - T.px[w.i]) * T.nx[w.i] + (z - T.pz[w.i]) * T.nz[w.i] > 0 ? 1 : -1);   // (the river runs against the road: s 1 is the road's left of its line)
    if (wall && w.t && w.p < 0.7) { const i = w.i, a = (i + T.N - 1) % T.N, b = (i + 1) % T.N, u = clamp(((x - T.px[i]) * T.nz[i] - (z - T.pz[i]) * T.nx[i]) / T.ds, -0.5, 0.5); return T.hy[i] + (T.hy[b] - T.hy[a]) / 2 * u - 0.1; }   // (the car park, on the road's own slope)
    if (v.e > v.q && !wall) return h;
    let f = wall ? (w.p + (w.t ? -0.7 : 3)) / 3.4 : (dd - 1.2) / 5; if (f < 1.6 && hkPod(x, z)) f = 1.6;
    const t = clamp(wall ? f : Math.min(1 - v.e / v.q, f), 0, 1.6);
    return t <= 1 ? lerp(h, v.y, t) : Math.max(v.y - 4, v.y - (t - 1) * Math.max(4, h - v.y));
  }
  /* ---- the ground under the rock-fall gallery across the river (~790-900 m, left; js/world-hakone-dodelava.js draws it): its river front from the game's barrier
     line westwards (OSM's outline), the ground in and before it cut down to the river's bank (levels: GSI's 1 m terrain model) ---- */
  const HK_GAL = [[-694, 109.2], [-705, 111], [-720, 112], [-732, 112], [-742, 110], [-761, 107], [-784, 102]];
  function hkGal(x, z, h, dd) {
    if (x < -790 || x > -684 || z < 92 || z > 130) return h;
    let bd = 1e9, bs = 0, bt = 0, bp = 0, s0 = 0;   // bs along the front, bt metres behind it, bp metres past its ends
    for (let k = 0; k + 1 < HK_GAL.length; k++) {
      const a = HK_GAL[k], b = HK_GAL[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, c = clamp((x - a[0]) * dx + (z - a[1]) * dz, k ? 0 : -5, l), d = Math.hypot(x - a[0] - dx * c, z - a[1] - dz * c);
      if (d < bd) { const v = (x - a[0]) * dz - (z - a[1]) * dx, end = (k + 2 === HK_GAL.length && c >= l) || (!k && c <= -5); bd = d; bs = s0 + c; bt = end ? v : Math.sign(v) * d; bp = end ? Math.sqrt(Math.max(0, d * d - v * v)) : 0; }
      s0 += l;
    }
    const u = clamp(bs / s0, 0, 1), foot = u < 0.5 ? 14.7 + 1.8 * u : u < 0.75 ? lerp(15.6, 17, (u - 0.5) * 4) : lerp(17, 20, (u - 0.75) * 4);
    const f = clamp(1 - (bt - 7.5) / 4.5, 0, 1) * clamp(1 + (bt + 4) / 5, 0, 1) * clamp(1 - bp / 2, 0, 1) * clamp((dd - 1.2) / 5, 0, 1);
    return f > 0 ? Math.min(h, lerp(h, foot, f)) : h;
  }
  // a line's far end (where the data of the line stops, ~95-170 m from the road): the hill it runs into, a tunnel's portal at its foot; the land
  // raised behind the portal (not in front of it) to 8 m over the rails, back to the land 20 m to either side and 26-42 m on
  function hkHill(x, z, h, L = HKR.hills) {
    for (const e of L) { const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz > 2500) continue;
      const u = dx * e.tx + dz * e.tz, v = Math.abs(dz * e.tx - dx * e.tz), f = sstep(-1.5, 5, u) * (1 - sstep(7, 20, v)) * (1 - sstep(26, 42, u));
      if (f > 0) h = Math.max(h, lerp(h, e.y + (e.up || 8), f)); }
    return h;
  }
  // the distance to the railway's nearest stretch out of the tunnels (on the ground or on a bridge), for the plants (none on the bed)
  function hkRailD(x, z) {
    const L = HKR && HKR.all.get(Math.floor(x / 16) * 65536 + Math.floor(z / 16)); let b = 1e9; if (!L) return b;
    for (const s of L) { const ex = s[3] - s[0], ez = s[4] - s[1], t = clamp(((x - s[0]) * ex + (z - s[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1); b = Math.min(b, Math.hypot(s[0] + ex * t - x, s[1] + ez * t - z)); }
    return b;
  }
  const HK_TOE = 4.5;   // how far past the track (from the road) the ground stays under a high bed: behind the wall, not seen from the road
  function hkBench(x, z, h, dd) {
    const L = HKR.cells.get(Math.floor(x / 16) * 65536 + Math.floor(z / 16)); if (!L) return h;
    let best = 1e9, y = 0, bx = x, bz = z;
    for (let k = 0; k < L.length; k++) { const s = L[k], ex = s[3] - s[0], ez = s[4] - s[1], l2 = ex * ex + ez * ez, t = clamp(((x - s[0]) * ex + (z - s[1]) * ez) / (l2 || 1), 0, 1), px = s[0] + ex * t - x, pz = s[1] + ez * t - z, d = px * px + pz * pz;
      if (d < best) { best = d; y = s[2] + (s[5] - s[2]) * t; bx = x + px; bz = z + pz; } }
    const d = Math.sqrt(best); if (d > 10.6) return h;
    // (nothing at the barrier: the bed's height there would lift the road's verge into teeth, ~490-510 m; with room up to the track the rise starts
    // farther out, so that the ground's 5 m cells do not carry it in over the barrier; the room is the track's own distance past the barrier, so that
    // the bank beyond the track stays whole)
    const q = vrNear(bx, bz), qi = q.i, qd = q.dd, e = clamp(qi >= 0 ? qd - 0.6 : 8.5, 4, 8.5);
    const r = lerp(h, y - 0.32, (1 - sstep(2.6, 10.6, d)) * sstep(Math.max(1.2, e - 3), e, dd));
    // (a bed high over the road and close to it, ~450-540, ~4900-5060 and ~5400-5700 m: past hkLimit's 7.1 m the ground jumped to the bed from one grid
    // vertex to the next, a row of teeth along the road. The bank rises evenly instead, 3 in 2, up to the bed and under it; the bed's own wall
    // (`conc`, nRailWall) stands on it)
    if (r <= h || qi < 0 || qd > 18 || dd >= 24 || (dd > qd && d > HK_TOE)) return r;
    const o = vrNear(x, z); return o.i < 0 ? r : Math.max(h, Math.min(r, T.hy[o.i] + 3.7 + 1.5 * Math.max(0, dd - 7.1)));
  }

  /* ---- the leaves of the plants (one sheet of four cells, light greys tinted by the vertex colours): 0 a spray of broad leaves (and a white patch
     in its corner for the parts without leaves), 1 fronds of the Japanese cedar (row 0: their hanging rim), 2 leaves of the Japanese maple, 3
     lance leaves of sasa and bamboo (their stems at row 0). The smaller sizes keep the leaves' share of the area, so far crowns do not thin out ---- */
  const HKAT = 0.42;   // (the leaves' alpha test)
  // the pen of the leaf pictures: one leaf from its stem x, y along a (in cells, two by two to a picture; l long, w wide), of the grey v, one half of it in shade
  const hkPen = (px, S) => { const C = S / 2; return (cell, x, y, a, l, w, v, lance) => {
      const X0 = (cell % 2) * C, Y0 = (cell >> 1) * C, ca = Math.cos(a), sa = Math.sin(a), r = l * C + 1;
      for (let j = Math.max(3, Math.floor(y * C - r)); j <= Math.min(C - 4, y * C + r); j++) for (let i = Math.max(3, Math.floor(x * C - r)); i <= Math.min(C - 4, x * C + r); i++) {
        const dx = i / C - x, dy = j / C - y, u = (dx * ca + dy * sa) / l, t = (dy * ca - dx * sa) / w * 2; if (u < 0 || u > 1) continue;
        const hw = lance ? Math.min(1, u * 7) * Math.pow(1 - u, 0.8) : Math.pow(Math.sin(Math.PI * u), 0.75); if (Math.abs(t) > hw) continue;
        const k = ((Y0 + j) * S + X0 + i) * 4, q = Math.min(255, v * (Math.abs(t) < 0.12 ? 1.1 : t > 0 ? 1 : 0.86) * (0.82 + 0.18 * u)); px[k] = q * 0.98; px[k + 1] = q; px[k + 2] = q * 0.9; px[k + 3] = 255; } }; };
  // a picture of leaves with its smaller copies, each as full of leaves as the picture itself (so that a far plant does not thin out)
  function hkMips(px, S) {
    const cov = (p, m) => { let n = 0; for (let i = 3; i < p.length; i += 4) if (p[i] * m > HKAT * 255) n++; return n * 4 / p.length; }, c0 = cov(px, 1), mips = [{ data: px, width: S, height: S }];
    for (let s = S / 2, p0 = px; s >= 1; s /= 2) {
      const q = new Uint8Array(s * s * 4), w = s * 8; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) for (let c = 0; c < 4; c++) { const i = y * 2 * w + x * 8 + c; q[(y * s + x) * 4 + c] = (p0[i] + p0[i + 4] + p0[i + w] + p0[i + w + 4]) / 4; }
      let lo = 1, hi = 4; for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (cov(q, m) < c0) lo = m; else hi = m; }
      const o = q.slice(); for (let i = 3; i < o.length; i += 4) o[i] = Math.min(255, o[i] * hi); mips.push({ data: o, width: s, height: s }); p0 = q; }
    const t = new THREE.DataTexture(px, S, S, THREE.RGBAFormat); t.mipmaps = mips; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = false; t.anisotropy = 4; t.needsUpdate = true;
    if (hkFast()) { t.anisotropy = 1; t.minFilter = THREE.LinearMipmapNearestFilter; }   // (one look-up per leaf)
    return t;
  }
  function hkLeafTex() {
    const S = 512, C = 256, px = new Uint8Array(S * S * 4), R = rng(8101);
    for (let i = 0; i < px.length; i += 4) px[i] = px[i + 1] = px[i + 2] = 104;   // (between the leaves their mean grey: no dark rims)
    const leaf = hkPen(px, S);
    /* (1. 1. 2027) leaves half the size they were, in lit clumps over dark ones: the crown's depth lies in the picture itself, as behind a gap of one card another as bright
       as itself stands; the cedar's round bunches of needles, each dark at its heart and light at its tips */
    const clump = (x, y, o) => 0.5 + 0.25 * (Math.sin(x * 23 + y * 9 + o) + Math.sin(y * 25 - x * 12 + o * 2.3)), rag = (a) => 0.365 + 0.045 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 11 + 2);   // (clump: 0-1, patches of about a seventh of the picture)
    for (let k = 0; k < 520; k++) { const a = R() * TAU, d = rag(a) * Math.sqrt(R()); leaf(0, 0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, a + (R() - 0.5) * 2.8, 0.045 + R() * 0.015, 0.028 + R() * 0.01, 34 + R() * 26, false); }
    for (let k = 0; k < 1700; k++) { const a = R() * TAU, d = rag(a) * 1.04 * Math.sqrt(R()), x = 0.5 + Math.cos(a) * d, y = 0.5 + Math.sin(a) * d, q = k / 1700, n = clump(x, y, 1), a1 = a + (R() - 0.5) * 2.8, l = 0.034 + R() * 0.018, w = 0.022 + R() * 0.009, j = R(); if (n < 0.3 + q * 0.3) continue;
      leaf(0, x, y, a1, l, w, 60 + 165 * q * (0.45 + 0.75 * n) + j * 34, false); }
    for (let k = 0; k < 420; k++) { const y = 0.97 - R() * 0.84; leaf(1, 0.02 + R() * 0.96, y, -Math.PI / 2 + (R() - 0.5) * 0.9, 0.1 + R() * 0.05, 0.03, 30 + R() * 20, true); }
    for (let r = 0; r < 8; r++) for (let b = 0; b < 7; b++) { const y = 0.9 - r * 0.106 + (R() - 0.5) * 0.06, x = 0.02 + 0.96 * (b + (r % 2) * 0.5 + 0.1 + R() * 0.5) / 7.3, s = 1 + R() * 0.5, tn = 0.7 + R() * 0.45;
      for (let k = 0; k < 26; k++) { const q = k / 26, sp = (1 - q * 0.45) * 1.2; leaf(1, x + (R() - 0.5) * 0.06 * s, y + (0.02 - q * 0.02) * s, -Math.PI / 2 + (R() - 0.5) * 2 * sp, (0.1 - q * 0.034) * s * (0.8 + R() * 0.4), 0.019 + R() * 0.008, Math.min(252, (48 + 205 * Math.pow(q, 1.2) + R() * 16) * tn), true); } }
    for (let u = 0; u < 2; u++) for (let k = 0; k < (u ? 520 : 260); k++) { const a = R() * TAU, d = (rag(a) + 0.02) * Math.sqrt(R()), x = 0.5 + Math.cos(a) * d, y = 0.5 + Math.sin(a) * d, o = R() * TAU, n = clump(x, y, 4), q = k / 520, v = u ? 66 + 160 * q * (0.5 + 0.7 * n) + R() * 30 : 36 + R() * 24; if (u && n < 0.25 + q * 0.3) continue;
      for (let i = -2; i <= 2; i++) leaf(2, x, y, o + i * 0.62, (u ? 0.036 : 0.05) - Math.abs(i) * 0.005, u ? 0.017 : 0.028, v, true); }
    for (let k = 0; k < 150; k++) leaf(3, 0.5 + (R() - 0.5) * 0.66, 0.04 + R() * 0.68, Math.PI / 2 + (R() - 0.5) * 2.7, 0.17 + R() * 0.09, 0.032 + R() * 0.014, 110 + 130 * k / 150 + R() * 12, true);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const k = (j * S + i) * 4; px[k] = px[k + 1] = px[k + 2] = px[k + 3] = 255; }
    return hkMips(px, S);
  }
  /* HK_LEPO: the choice between a fast frame and the finer light on the middle and the high setting (the user's, pictures A/B of 28. 12. 2026). false: every
     setting draws as the low one does (coarse shadows of the trees, crowns that take no shadows, single look-ups for the leaves, the bank and the facades);
     true: the shadows of the leaves themselves, at about twice the time of the frame */
  const HK_LEPO = false, hkFast = () => LOD.tier === 0 || !HK_LEPO;
  /* ---- the undergrowth (1. 1. 2027): a fern's rosette, sasa's fans of lance leaves, a tuft of grass and round-leaved weeds, each a picture of its leaves from above (the camera behind
     the car looks down on them) on a low crumpled hexagon of six faces; one mesh to 128 m. They stand in for the faceted domes of the shared roadside packages and grow on the verge too.
     Which plants grow by such a road is general knowledge; their shares and places are assumed ---- */
  function hkPodTex() {
    const S = 512, px = new Uint8Array(S * S * 4), R = rng(8202), leaf = hkPen(px, S);
    for (let i = 0; i < px.length; i += 4) px[i] = px[i + 1] = px[i + 2] = 88;
    for (const [n, L, g, o] of [[8, 0.42, 92, 0.5], [9, 0.4, 176, 0]]) for (let k = 0; k < n; k++) {   // (0, a fern: the old fronds dark under the young ones, each of some eighteen pairs of pinnae)
      const a = (k + o + (R() - 0.5) * 0.45) / n * TAU, l = L * (0.66 + R() * 0.34), v = g * (0.84 + R() * 0.32), bow = (R() - 0.5) * 0.5;
      for (let u = 0.1; u < 0.98; u += 0.05) { const b = a + bow * u, x = 0.5 + Math.cos(b) * l * u, y = 0.5 + Math.sin(b) * l * u, pl = l * 0.25 * Math.sin(Math.PI * Math.pow(u, 0.75)) + 0.012;
        for (const sd of [1, -1]) leaf(0, x, y, b + sd * 1.1, pl, 0.03, v * (0.72 + 0.45 * u) * (sd > 0 ? 1 : 0.84), true); } }
    for (const [n, g] of [[17, 76], [15, 126], [11, 192]]) for (let k = 0; k < n; k++) {   // (1, sasa: fans of five to seven leaves at the ends of the culms, in three storeys)
      const a = R() * TAU, d = 0.225 * Math.sqrt(R()), x = 0.5 + Math.cos(a) * d, y = 0.5 + Math.sin(a) * d, m = 5 + Math.floor(R() * 3), o = R() * TAU, v = g * (0.84 + R() * 0.32);
      for (let j = 0; j < m; j++) leaf(1, x, y, o + (j / m + (R() - 0.5) * 0.09) * TAU, 0.19 * (0.72 + R() * 0.28), 0.047, v * (0.82 + R() * 0.36), true); }
    for (let k = 0; k < 140; k++) leaf(2, 0.5 + (R() - 0.5) * 0.12, 0.5 + (R() - 0.5) * 0.12, R() * TAU, 0.2 + R() * 0.16, 0.017 + R() * 0.009, 72 + 128 * k / 140 + R() * 22, true);   // (2, grass: its blades outwards from the foot)
    for (let k = 0; k < 40; k++) { const a = R() * TAU, d = 0.25 * Math.sqrt(R()), r = 0.085 + R() * 0.075; leaf(3, 0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, a + (R() - 0.5) * 1.8, r * 1.02, r, 74 + 118 * k / 40 + R() * 20, false); }   // (3, butterbur, dock and the like)
    return hkMips(px, S);
  }
  function hkPods(root, mat) {
    const P = [0, 0.6, 0], N = [0, 1, 0], C = [0.76, 0.76, 0.76], U = [0.25, 0.25], I = [], map = new Map(); let n = 0;
    for (let k = 0; k < 6; k++) { const c = Math.cos(k / 6 * TAU), s = Math.sin(k / 6 * TAU); P.push(c * 1.16, k % 2 ? 0.74 : 0.14, s * 1.16); N.push(c * 0.5, 0.866, s * 0.5); C.push(1, 1, 1); U.push(0.25 + c * 0.2436, 0.25 + s * 0.2436); I.push(0, 1 + (k + 1) % 6, 1 + k); }
    const at = { position: [P, 3], normal: [N, 3], color: [C, 3], uv: [U, 2] }; for (const k in at) at[k] = new THREE.Float32BufferAttribute(at[k][0], at[k][1]); at.color.noSeason = true;
    return {
      // a plant of the kind k (0-3; + 4 on a steep bank: turned to its face, so it takes the bank's own light) with its foot at x, y, z, w its reach and h its height, turned by a, on ground that rises gx and gz to the metre
      put: (k, x, y, z, w, h, a, gx, gz, col) => { const q = Math.floor(x / 128) + ',' + Math.floor(z / 128); let L = map.get(q); if (!L) map.set(q, L = []); L.push(k, x, y, z, w, h, a, gx, gz, col[0], col[1], col[2]); n++; },
      count: () => n,
      done: () => { for (const L of map.values()) {
        const m = L.length / 12; let cx = 0, cz = 0, y0 = 1e9, y1 = -1e9, r = 0; for (let j = 0; j < L.length; j += 12) { cx += L[j + 1]; cz += L[j + 3]; y0 = Math.min(y0, L[j + 2]); y1 = Math.max(y1, L[j + 2] + L[j + 5]); } cx /= m; cz /= m;
        for (let j = 0; j < L.length; j += 12) r = Math.max(r, Math.hypot(L[j + 1] - cx, L[j + 3] - cz) + L[j + 4] * 1.2);
        const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(I);
        const kos = new Float32Array(m * 2), im = new THREE.InstancedMesh(g, mat, m), M = im.instanceMatrix.array, Q = new Float32Array(m * 3);
        for (let t = 0, j = 0; t < m; t++, j += 12) { const k = L[j] & 3, w = L[j + 4], c = Math.cos(L[j + 6]) * w, s = Math.sin(L[j + 6]) * w, gx = L[j + 7], gz = L[j + 8], o = t * 16;   // (sheared to the slope, not turned: the plants stand upright on it)
          M[o] = c; M[o + 1] = gx * c + gz * s; M[o + 2] = s; M[o + 5] = L[j + 5]; M[o + 8] = -s; M[o + 9] = -gx * s + gz * c; M[o + 10] = c; M[o + 12] = L[j + 1] - cx; M[o + 13] = L[j + 2]; M[o + 14] = L[j + 3] - cz; M[o + 15] = 1;
          if (L[j] > 3) { const l = 1 / Math.hypot(gx, 1.25, gz), ux = -gx * l, uy = 1.25 * l, uz = -gz * l, f = 1 / (1 + uy), ax = 1 - ux * ux * f, az = 1 - uz * uz * f, b = -ux * uz * f;   // (the shortest turn from upright)
            M[o] = ax * c + b * s; M[o + 1] = -ux * c - uz * s; M[o + 2] = b * c + az * s; M[o + 4] = ux * L[j + 5]; M[o + 5] = uy * L[j + 5]; M[o + 6] = uz * L[j + 5]; M[o + 8] = b * c - ax * s; M[o + 9] = ux * s - uz * c; M[o + 10] = az * c - b * s; }
          kos[t * 2] = (k & 1) * 0.5; kos[t * 2 + 1] = (k >> 1) * 0.5; Q[t * 3] = L[j + 9]; Q[t * 3 + 1] = L[j + 10]; Q[t * 3 + 2] = L[j + 11]; }
        g.setAttribute('aKos', new THREE.InstancedBufferAttribute(kos, 2)); im.instanceColor = new THREE.InstancedBufferAttribute(Q, 3);
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (y0 + y1) / 2, 0), Math.hypot(r, (y1 - y0) / 2 + 1)); im.frustumCulled = true; im.position.set(cx, 0, cz); im.updateMatrix(); im.matrixAutoUpdate = false; im.castShadow = false; im.receiveShadow = true; im.name = 'hkPodrast';
        root.add(im); if (API.cullAdd) API.cullAdd(im, cx, cz, g.boundingSphere.radius); } },
    };
  }
  /* plants of cut-out leaves: planted as if opaque, so World gives each chunk the coarser copy for its shadow (shadowLo) */
  const hkPlant = (t, root) => { const m = t.mat, at = m.alphaTest, lo = hkFast(); if (lo) m.alphaTest = 0; const n0 = root.children.length; t.addTo(root, true, lo); m.alphaTest = at; hkCrownSh(t.base, root.children.slice(n0)); };
  /* the crown's shadow (28. 12. 2026): World's coarse copy of a tree is an octahedron, and its shadow on the road was a square standing on its corner. Here two
     rings of eleven points at the crown's own reach in each direction and a point above and below them, 44 faces in one draw call as before: the shadow keeps the
     crown's lobes. The copies of one kind share the new points, and World's instances, spheres and leaf holes (js/render-senca.js) stay. The normals are those of
     an egg round the crown (1. 1. 2027): by them the holes know the crown's rim and eat it ragged, without them its shadow had straight edges */
  function hkCrownSh(base, ms) {
    ms = ms.filter(o => o.isInstancedMesh && !o.visible && o.castShadow && o.geometry.index && o.geometry.index.count === 24); if (!ms.length) return;
    const P = base.attributes.position, C = base.attributes.color, G = [], K = 11; let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < P.count; i++) if (C.getY(i) > C.getX(i) * 1.08 && C.getY(i) > C.getZ(i) * 1.08) { G.push(i); y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
    if (!G.length) return;
    const h = y1 - y0 || 1, A = new Float32Array(K * 2), out = [0, y1, 0, 0, y0, 0], nor = [0, 1, 0, 0, -1, 0], idx = [];
    for (const i of G) { const x = P.getX(i), z = P.getZ(i), k = Math.round(Math.atan2(z, x) / TAU * K + K) % K, u = (P.getY(i) - y0) / h, q = (u < 0.5 ? 0 : 1) * K + k; A[q] = Math.max(A[q], Math.hypot(x, z)); }
    for (let q = 0; q < K * 2; q++) { const k = q % K, a = k / K * TAU, up = q >= K, m = Math.max(A[q], 0.55 * (A[(q - k) + (k + 1) % K] + A[(q - k) + (k + K - 1) % K]) / 2) * (1 + ((k * 7 + (up ? 2 : 0)) % 5 - 1.6) * 0.06), v = (up ? 0.66 : 0.26) + (k % 2 ? 0.05 : -0.05);
      out.push(Math.cos(a) * m, y0 + h * v, Math.sin(a) * m); const e = m / (h * h) * 4 * (v - 0.46) * h, l = Math.hypot(1, e); nor.push(Math.cos(a) / l, e / l, Math.sin(a) / l); }
    for (let k = 0; k < K; k++) { const a = 2 + k, b = 2 + (k + 1) % K, c = a + K, d = b + K; idx.push(1, a, b, a, c, b, b, c, d, c, 0, d); }
    const pos = new THREE.Float32BufferAttribute(out, 3), nr = new THREE.Float32BufferAttribute(nor, 3), ix = new THREE.BufferAttribute(new Uint16Array(idx), 1);
    const m = API.ownRnd(() => new THREE.MeshBasicMaterial({ shadowSide: THREE.FrontSide }));   // (a closed shape: its sunny side alone casts the same shadow, at half the work of World's two-sided copies)
    for (const o of ms) { o.geometry.setAttribute('position', pos); o.geometry.setAttribute('normal', nr); o.geometry.setIndex(ix); o.material = m; }
  }
  /* the forest's floor and the road's verges from close by (1. 1. 2027), 5.5 x 5.5 m, repeats both ways: RGB the litter in its own colours (soil, moss, needles,
     fallen leaves of 3-11 cm, a few pebbles), A the low weeds over it, blade by blade, the tallest the brightest. The ground's own colour says how much of the
     litter the weeds cover (hkTlaOn), so bare ground and green cover come of one look-up. The litter is laid only where that colour is the dark one of the woods
     and the verges, the weeds on every green ground, neither on the yards and the lakes' shores */
  let HKTL = null;
  function hkTla() {
    if (HKTL) return HKTL;
    const S = 512, R = rng(6211), page = (c) => { const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.fillStyle = c; cx.fillRect(0, 0, S, S); return cx; };
    const at = (cx, x, y, r, f) => { for (const i of [-S, 0, S]) for (const j of [-S, 0, S]) if (x + i > -r && x + i < S + r && y + j > -r && y + j < S + r) { cx.save(); cx.translate(x + i, y + j); f(); cx.restore(); } };
    const col = (v, r, g, b, a) => `rgba(${Math.min(255, v * r) | 0},${Math.min(255, v * g) | 0},${Math.min(255, v * b) | 0},${a})`;
    const cx = page('rgb(92,80,66)');
    const blot = (n, r0, r1, c, al, hard) => { for (let k = 0; k < n; k++) { const r = r0 + R() * r1, q = 0.5 + R() * 0.5, a = R() * TAU;
      at(cx, R() * S, R() * S, r, () => { cx.rotate(a); cx.scale(1, q); const g = cx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(hard, `rgba(${c},${al * 0.8})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(-r, -r, 2 * r, 2 * r); }); } };
    blot(64, 14, 40, '40,33,27', 0.9, 0.5); blot(30, 14, 30, '150,130,103', 0.75, 0.4); blot(40, 12, 30, '80,104,42', 0.95, 0.7);
    const fleck = (l, w, f) => { cx.fillStyle = 'rgba(16,12,8,0.6)'; cx.beginPath(); cx.ellipse(1, 1.6, l, w, 0, 0, TAU); cx.fill(); cx.fillStyle = f; cx.beginPath(); cx.ellipse(0, 0, l, w, 0, 0, TAU); cx.fill(); };
    for (let k = 0; k < 70; k++) { const a = R() * TAU, l = 1.8 + R() * R() * 5, v = 105 + R() * 75; at(cx, R() * S, R() * S, l + 2, () => { cx.rotate(a); fleck(l, l * 0.75, col(v, 1.02, 1, 0.94, 1)); }); }
    for (let k = 0; k < 420; k++) { const a = R() * TAU, l = 7 + R() * 11, v = 70 + R() * 120, b = (R() - 0.5) * 6; at(cx, R() * S, R() * S, l + 5, () => { cx.rotate(a); cx.strokeStyle = col(v, 1.1, 0.9, 0.7, 0.85); cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(-l, 0); cx.quadraticCurveTo(0, b, l, 0); cx.stroke(); cx.lineWidth = 1; cx.beginPath(); for (let q = -l + 2; q < l; q += 2.6) { const y = b * 0.5 * (1 - q * q / l / l); cx.moveTo(q, y - 3); cx.lineTo(q - 1.6, y); cx.lineTo(q, y + 3); } cx.stroke(); }); }   // (the cedars' brown twigs)
    for (let k = 0; k < 1250; k++) { const a = R() * TAU, l = 2.6 + R() * 4.6, u = R(), v = 62 + R() * 128 + (u > 0.94 ? 40 : 0), w = R(); at(cx, R() * S, R() * S, l + 2, () => { cx.rotate(a); fleck(l, l * (0.4 + 0.22 * w), w < 0.1 ? col(v, 0.9, 0.95, 0.6, 1) : w < 0.3 ? col(v, 1, 0.94, 0.84, 1) : col(v, 1.12, 0.91, 0.7, 1)); }); }
    for (let k = 0; k < 16; k++) { const a = R() * TAU, l = 16 + R() * 30, b = (R() - 0.5) * 16, v = 90 + R() * 70; at(cx, R() * S, R() * S, l + 9, () => { cx.rotate(a); for (const [f, y, lw] of [['rgba(16,12,8,0.6)', 1.6, 3], [col(v, 1.04, 0.97, 0.86, 1), 0, 2]]) { cx.strokeStyle = f; cx.lineWidth = lw; cx.beginPath(); cx.moveTo(-l, y); cx.quadraticCurveTo(0, b + y, l, y); cx.stroke(); } }); }   // (fallen branches)
    // (the weeds: clumps of sasa, 12-35 cm lance leaves round a stem, and between them round leaves and grass)
    const cw = page('#000'), bl = [];
    for (let k = 0; k < 330; k++) { const x = R() * S, y = R() * S, o = k % 3, n = o ? 7 + R() * 6 | 0 : 12, h = 0.35 + 0.65 * R(), a0 = R() * TAU; for (let q = 0; q < n; q++) bl.push([h * (80 + 175 * R()) | 0, x + (R() - 0.5) * (o ? 6 : 22), y + (R() - 0.5) * (o ? 6 : 22), a0 + q / n * TAU + (R() - 0.5) * 0.9, o ? 11 + R() * 19 : R() < 0.5 ? 2.5 + R() * 3.5 : 7 + R() * 10, o ? 1.9 + R() * 1.5 : 0]); }
    bl.sort((p, q) => p[0] - q[0]);
    for (const [v, x, y, a, l, o] of bl) at(cw, x, y, l + 2, () => { const m = o || (l < 6 ? l * 0.7 : 1); cw.rotate(a); cw.fillStyle = `rgb(${v},${v},${v})`; cw.beginPath(); if (!o && l < 6) cw.ellipse(0, 0, l, m, 0, 0, TAU); else { cw.moveTo(0, -0.5); cw.quadraticCurveTo(l * 0.35, -2 * m, l, 0); cw.quadraticCurveTo(l * 0.35, 2 * m, 0, 0.5); } cw.fill(); if (o) { cw.strokeStyle = `rgba(0,0,0,0.3)`; cw.lineWidth = 0.9; cw.beginPath(); cw.moveTo(0, 0); cw.lineTo(l * 0.9, 0); cw.stroke(); } });
    const px = cx.getImageData(0, 0, S, S).data, pw = cw.getImageData(0, 0, S, S).data, d = new Uint8Array(S * S * 4), H = new Float64Array(257);
    for (let i = 0; i < d.length; i += 4) H[pw[i] + 1]++; for (let v = 0; v < 256; v++) H[v + 1] += H[v];   // (every height of the weeds as frequent as any other: a threshold then covers just its share of the ground, and the smaller copies of the picture keep it)
    for (let i = 0; i < d.length; i += 4) { const v = pw[i]; d[i] = px[i]; d[i + 1] = px[i + 1]; d[i + 2] = px[i + 2]; d[i + 3] = 255 * (H[v] + H[v + 1]) / 2 / (S * S); }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    hkAniso(t); return (HKTL = t);
  }
  // (litter: its own colour at the ground's brightness; weeds: the ground's colour, dark between the blades. hkO: the open green ground beyond the woods, sasa and tall grass and not a lawn)
  const hkTlaOn = (sh, steep) => { sh.uniforms.hkTl = { value: hkTla() };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D hkTl;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float hkF = smoothstep( 0.34, 0.25, vColor.g )' + (steep ? ' * ( 1.0 - 0.45 * hkM )' : '') + `, hkO = ( 1.0 - hkF ) * 0.75 * smoothstep( 0.02, 0.07, vColor.g - vColor.r ); if ( hkF + hkO > 0.01 ) {
  vec4 hkT = texture2D( hkTl, vUv * 1.8 ); float hkG = smoothstep( -0.03, 0.07, vColor.g - vColor.r ), hkW = smoothstep( 0.72 - hkG, 1.22 - hkG, hkT.a );
  vec3 hkB = mix( vec3( 0.3, 0.34, 0.36 ), vec3( 1.72, 1.66, 1.3 ), hkT.a * hkT.a * 0.6 + hkT.a * 0.4 );
  diffuseColor.rgb *= mix( mix( vec3( 1.0 ), hkB * 1.12, hkO ), mix( hkT.rgb * mix( vec3( 1.0 ), dot( vColor, vec3( 0.3333 ) ) / max( vColor, vec3( 0.02 ) ), 0.75 ) * 2.7, hkB, hkW ), hkF ); } }`); };
  /* a shared picture's anisotropy a single look-up, unless HK_LEPO */
  const hkAniso = t => { const q = hkFast() ? 1 : 4; if (t.anisotropy !== q) { t.anisotropy = q; t.needsUpdate = true; } };

  /* ---- the unit plants (height 1; the instances scale and tint them), each a dark heart under cards of leaves (hkLeafTex): 0 Japanese cedar (sugi: a
     straight trunk, a tall narrow crown of drooping fronds), 1 broadleaf (the beeches, zelkovas and hornbeams of Hakone's woods: a round crown), 2
     Japanese maple (a low, broad crown: scarlet in autumn), 3 a clump of bamboo (five culms leaning out, their leaves hanging from the upper half), 4
     hydrangea (a mound of dark leaves under pale flower heads, the instance colour tints them blue, violet or pink), 5 sasa (lance leaves) ---- */
  function hkPlantGeo(kind) {
    const g = new GB(true), R = rng(930 + kind), rs = API.ROCK_SMOOTH, su = HKS; g.dUV = [6 / 512, 6 / 512];
    const uvc = (c) => { const e = c ? 0.006 : 0.03, u = (c % 2) * 0.5 + e, v = (c >> 1) * 0.5 + e, d = 0.5 - 2 * e; return [[u, v], [u + d, v], [u + d, v + d], [u, v + d]]; };
    const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    // a crown of lobes round E (one on top, nl round it, their bottoms in the shade): each four cards of leaves lying on it like shingles, lit half as the lobe and half as the whole crown
    const crown = (E, rx, ry, nl, cell, h, c) => {
      const Q = uvc(cell), H = [E[0], E[1] - ry * 0.35, E[2]], a0 = R() * TAU;
      for (let l = 0; l <= nl; l++) {
        const la = a0 + l / nl * TAU + (R() - 0.5) * 0.5, up = l === 0 ? 0.52 : (l % 2 ? 0.12 : -0.2) + R() * 0.16, q0 = l === 0 ? 0.06 : (l % 2 ? 0.56 : 0.7) + R() * 0.16, o = [E[0] + Math.cos(la) * q0 * rx, E[1] + up * ry, E[2] + Math.sin(la) * q0 * rx], tone = l === 0 ? 1.08 : 0.74 + R() * 0.48, hl = l === 0 ? h * 1.32 : h;
        for (let k = 0; k < 4; k++) {
          const a = la + (k ? (k - 2) * 1.5 + (l === 0 ? k * 0.6 : 0) + (R() - 0.5) * 0.5 : 0), dy = k ? 0.25 + R() * 0.25 : 0.96, q = Math.sqrt(1 - dy * dy), rl = hl * (l === 0 ? (k ? 0.72 : 0.6) : 0.78 + R() * 0.3), m = [Math.cos(a) * q, dy, Math.sin(a) * q], p = [o[0] + m[0] * rl, o[1] + m[1] * rl * 0.8, o[2] + m[2] * rl];
          const t1 = nrm([m[2], 0, -m[0] + 1e-4]), t2 = [m[1] * t1[2] - m[2] * t1[1], m[2] * t1[0] - m[0] * t1[2], m[0] * t1[1] - m[1] * t1[0]], w = R() * TAU, cw = Math.cos(w), sw = Math.sin(w), tl = (R() - 0.5) * 0.9;
          const U = [0, 1, 2].map(i => (t1[i] * cw + t2[i] * sw) * hl), V = [0, 1, 2].map(i => ((t2[i] * cw - t1[i] * sw) * Math.cos(tl) + m[i] * Math.sin(tl)) * hl);
          const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [p[0] + U[0] * s + V[0] * t, p[1] + U[1] * s + V[1] * t, p[2] + U[2] * s + V[2] * t]);
          const N = K.map(v => { const x = nrm([v[0] - H[0], v[1] - H[1], v[2] - H[2]]), y = nrm([v[0] - o[0], v[1] - o[1] + h * 0.3, v[2] - o[2]]); return nrm([x[0] + y[0], x[1] + y[1], x[2] + y[2]]); });
          const L = K.map(v => mul(c, tone * lerp(0.42, 1.22, clamp((v[1] - o[1] + h * 0.9) / (2 * h), 0, 1)) * lerp(0.75, 1.1, clamp((v[1] - E[1] + ry) / (2 * ry), 0, 1))));
          g.quadON(K[0], K[1], K[2], K[3], N[0], N[1], N[2], N[3], H, L[0], L[1], L[2], L[3], Q); } } };
    API.ROCK_SMOOTH = true;
    /* the trees from close by (1. 1. 2027). Until now a cedar was five smooth skirts, a cone of plastic; a broadleaf stood on a square, pale post of up to 1.2 m, and from the
       side the dark heart of its crown showed a smooth facet with a hard edge. Now a cedar's boughs lie like shingles round a dark heart, each with its own reach, droop and
       tone; a broadleaf's trunk is round, as thin as in the woods, with three limbs, and leaves hang over the crown's lower edge. S: draws of their own, so the crowns keep theirs */
    const S = rng(9310 + kind), heart = (y, r, h0, h1, c, a) => { const lo = mul(c, 0.3), mi = mul(c, 0.36), hi = mul(c, 0.5), I = [0, y, 0], rim = [0, 1, 2, 3, 4].map(i => { const b = a + i / 5 * TAU, q = r * (0.88 + S() * 0.24); return [Math.cos(b) * q, y + (S() - 0.5) * 0.05, Math.sin(b) * q]; });
      const n = (p) => nrm([p[0] - I[0], (p[1] - I[1]) * 1.5, p[2] - I[2]]), W = [g.dUV, g.dUV, g.dUV], top = [0, y + h1, 0], bot = [0, y - h0, 0];
      for (let i = 0; i < 5; i++) { const p = rim[i], q = rim[(i + 1) % 5]; g.triON(p, q, top, n(p), n(q), [0, 1, 0], I, mi, mi, hi, W[0], W[1], W[2]); g.triON(p, q, bot, n(p), n(q), [0, -1, 0], I, mi, mi, lo, W[0], W[1], W[2]); } };
    const bole = (r, h, r2, lo, hi) => { const I = [0, h / 2, 0], W = g.dUV, moss = [lo[0] * 0.86, lo[1] * 0.98, lo[2] * 0.72];   // (moss at its foot)
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = (i + 1) / 5 * TAU, P = (w, q, y) => [Math.cos(w) * q, y, Math.sin(w) * q], na = P(a, 1, 0), nb = P(b, 1, 0);
        g.quadON(P(a, r, -0.02), P(b, r, -0.02), P(b, r2, h), P(a, r2, h), na, nb, nb, na, I, moss, moss, hi, hi, [W, W, W, W]); } };
    const limbs = (r, y0, y1, reach, col) => { for (let i = 0; i < 3; i++) { const a = (i + S() * 0.5) / 3 * TAU, ca = Math.cos(a), sa = Math.sin(a), y = y0 + i * 0.035, w = r * 0.75, e = [ca * reach, y1 + S() * 0.05, sa * reach], N = nrm([-sa, 0.3, ca]), W = g.dUV;
      g.quadON([0, y - w, 0], [0, y + w, 0], [e[0], e[1] + w * 0.35, e[2]], [e[0], e[1] - w * 0.35, e[2]], N, N, N, N, [sa, y - 0.5, -ca], col, col, col, col, [W, W, W, W]); } };
    const skirt = (y, r, h, cell, c) => { const Q = uvc(cell), a0 = S() * TAU; for (let i = 0; i < 6; i++) { const a = a0 + (i + (S() - 0.5) * 0.5) / 6 * TAU, ca = Math.cos(a), sa = Math.sin(a), q = r * (0.9 + S() * 0.25), yy = y + (S() - 0.5) * 0.06, w = h * (1.15 + S() * 0.3), tone = 0.8 + S() * 0.35, lo = mul(c, 0.5 * tone), hi = mul(c, 0.92 * tone);
      const P = (s, u) => { const qq = q + u * h * 0.34; return [ca * qq - sa * s * w, yy + u * h, sa * qq + ca * s * w]; }, N = (s, u) => nrm([ca - sa * s * 0.6, 0.15 + u * 0.35, sa + ca * s * 0.6]);
      g.quadON(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), N(-1, -1), N(1, -1), N(1, 1), N(-1, 1), [0, yy, 0], lo, lo, hi, hi, Q); } };
    if (kind === 0) {
      bole(0.034, 0.36, 0.024, [0.27, 0.235, 0.205], [0.245, 0.205, 0.175]);
      const c = [0.37, 0.44, 0.285], [[u0, v0], , [u1, v1]] = uvc(1), um = (u0 + u1) / 2; cone(g, 0, 0.25, 0, 0.16, 0.69, 5, mul(c, 0.22), mul(c, 0.3), 0.3);
      [[0.2, 0.35, 0.25, 5], [0.31, 0.36, 0.24, 5], [0.43, 0.325, 0.23, 5], [0.56, 0.27, 0.21, 4], [0.68, 0.2, 0.2, 3], [0.79, 0.13, 0.19, 2]].forEach(([y, r, h, n], k) => { const a0 = k * 0.66 + S() * 0.3;
        for (let i = 0; i < n; i++) { const a = a0 + (i + (S() - 0.5) * 0.4) / n * TAU, w = Math.PI / n * (n < 3 ? 0.8 : 1.12 + S() * 0.3), rr = r * (0.7 + S() * 0.55), yy = y + (S() - 0.5) * 0.08, tone = 0.72 + S() * 0.5, P = (b, q, yq) => [Math.cos(b) * q, yq, Math.sin(b) * q];
          const A = P(a - w, rr * 0.8, yy + h * 0.16), M = P(a, rr * 1.08, yy), B = P(a + w, rr * 0.8, yy + h * 0.16), C = P(a, rr * 0.06, yy + h * 1.08), N = (b, u) => nrm([Math.cos(b), u, Math.sin(b)]);
          const e = mul(c, 1.05 * tone), m = mul(c, 1.5 * tone), d = mul(c, 0.5 * tone), I = [0, yy - 0.3, 0];
          g.triON(A, M, C, N(a - w * 1.5, 0.35), N(a, 0.8), N(a, 0.9), I, e, m, d, [u0, v0], [um, v0], [um, v1]); g.triON(M, B, C, N(a, 0.8), N(a + w * 1.5, 0.35), N(a, 0.9), I, m, e, d, [um, v0], [u1, v0], [um, v1]); } });
    } else if (kind === 1) {
      const c = su ? [0.435, 0.52, 0.3] : [0.7, 0.46, 0.15], bark = [0.25, 0.225, 0.195];
      bole(0.0175, 0.46, 0.011, [0.29, 0.265, 0.23], bark); limbs(0.012, 0.3, 0.5, 0.24, bark); for (let i = 0; i < 12; i++) R(); heart(0.58, 0.28, 0.2, 0.2, c, 0.4); crown([0, 0.6, 0], 0.36, 0.3, 5, 0, 0.165, c); skirt(0.46, 0.27, 0.11, 0, c);
    } else if (kind === 2) {
      const c = su ? [0.5, 0.6, 0.31] : [0.86, 0.17, 0.08], bark = [0.25, 0.225, 0.2];
      bole(0.016, 0.44, 0.01, [0.28, 0.255, 0.225], bark); limbs(0.011, 0.22, 0.46, 0.3, bark); for (let i = 0; i < 12; i++) R(); heart(0.54, 0.33, 0.12, 0.13, c, 0.9); crown([0, 0.58, 0], 0.45, 0.24, 5, 2, 0.185, c); skirt(0.45, 0.36, 0.1, 2, c);
    } else if (kind === 3) {
      const culm = su ? [0.42, 0.52, 0.22] : [0.56, 0.6, 0.3], leaf = su ? [0.36, 0.5, 0.18] : [0.5, 0.56, 0.22], Q = uvc(3);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.6, d = k ? 0.05 + R() * 0.05 : 0, lean = 0.06 + R() * 0.08, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d, x1 = x0 + Math.cos(a) * lean, z1 = z0 + Math.sin(a) * lean, h = 0.82 + R() * 0.18;
        const w = 0.014, P0 = [x0 - w, 0, z0], P1 = [x0 + w, 0, z0], P2 = [x1 + w * 0.6, h, z1], P3 = [x1 - w * 0.6, h, z1], Q0 = [x0, 0, z0 - w], Q1 = [x0, 0, z0 + w], Q2 = [x1, h, z1 + w * 0.6], Q3 = [x1, h, z1 - w * 0.6];
        g.quadO(P0, P1, P2, P3, culm, [x0, 0.4, z0 + 1]); g.quadO(Q0, Q1, Q2, Q3, culm, [x0 + 1, 0.4, z0]);   // (two crossed strips: a culm from every side)
        for (let i = 0; i < 6; i++) { const f = 0.42 + 0.6 * (i + R() * 0.6) / 6, b = a + (i * 2.4 + R()), x = lerp(x0, x1, f), z = lerp(z0, z1, f), y = Math.min(h * f + 0.05, h + 0.03), l = 0.27 * (1.15 - f * 0.35), e = 0.13, cb = Math.cos(b), sb = Math.sin(b), nn = nrm([cb * 0.6, 1, sb * 0.6]), t = 0.8 + R() * 0.4;
          g.quadON([x - sb * e, y, z + cb * e], [x + sb * e, y, z - cb * e], [x + sb * e + cb * l, y - l * 0.55, z - cb * e + sb * l], [x - sb * e + cb * l, y - l * 0.55, z + cb * e + sb * l], nn, nn, nn, nn, [x, y - 1, z], mul(leaf, t * 0.8), mul(leaf, t * 0.8), mul(leaf, t * 1.15), mul(leaf, t * 1.15), Q); } }
    } else if (kind === 5) {   // (green the year round)
      const c = [0.23, 0.32, 0.13], Q = uvc(3); ico(g, 0, 0.16, 0, 0.36, 0.5, mul(c, 0.55), R, 0.3);
      for (let k = 0; k < 4; k++) { const a = k * 1.7 + R() * 0.7, ca = Math.cos(a), sa = Math.sin(a), e = 0.3 + R() * 0.06, y0 = 0.5 + R() * 0.12, l = 0.3, x = ca * 0.12, z = sa * 0.12, nn = nrm([ca * 0.4, 1, sa * 0.4]), t = 1.05 + R() * 0.3;   // (the blades bending over on top)
        g.quadON([x - ca * l - sa * e, y0 + 0.2, z - sa * l + ca * e], [x - ca * l + sa * e, y0 + 0.2, z - sa * l - ca * e], [x + ca * l + sa * e, y0 - 0.06, z + sa * l - ca * e], [x + ca * l - sa * e, y0 - 0.06, z + sa * l + ca * e], nn, nn, nn, nn, [x, y0 - 2, z], mul(c, 0.8 * t), mul(c, 0.8 * t), mul(c, 1.15 * t), mul(c, 1.15 * t), Q); }
      for (let k = 0; k < 7; k++) { const a = k * 2.39996 + R() * 0.5, d = 0.1 + R() * 0.16, o = 0.24 + R() * 0.18, e = 0.33 + R() * 0.08, hh = 0.62 + R() * 0.3, ca = Math.cos(a), sa = Math.sin(a), nn = nrm([ca * 0.7, 0.8, sa * 0.7]), t = 0.85 + R() * 0.3;
        g.quadON([ca * d - sa * e, 0, sa * d + ca * e], [ca * d + sa * e, 0, sa * d - ca * e], [ca * (d + o) + sa * e, hh, sa * (d + o) - ca * e], [ca * (d + o) - sa * e, hh, sa * (d + o) + ca * e], nn, nn, nn, nn, [ca * (d + 4), -3, sa * (d + 4)], mul(c, 0.62 * t), mul(c, 0.62 * t), mul(c, 1.25 * t), mul(c, 1.25 * t), Q); }
    } else {
      // a flower head: a dome of 13 faces, open below, where it sits in the leaves
      const head = (x, y, z, r, c) => { const a0 = R() * TAU, p = (k, q, h) => { const a = a0 + (k + (h < 0 ? 0.5 : 0)) / 5 * TAU; return [x + Math.cos(a) * q * r, y + h * r, z + Math.sin(a) * q * r]; }, n = (v) => nrm([v[0] - x, (v[1] - y) * 1.3, v[2] - z]), I = [x, y - r, z];
        const f = (A, B, C) => g.triON(A, B, C, n(A), n(B), n(C), I, ...[A, B, C].map(v => mul(c, v[1] > y ? 1 : 0.72))), up = [0, 1, 2, 3, 4].map(k => p(k, 0.66, 0.6)), lo = [0, 1, 2, 3, 4].map(k => p(k, 1.02, -0.2));
        for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; f(up[k], up[j], lo[k]); f(lo[k], lo[j], up[j]); if (k && k < 4) f(up[0], up[k], up[k + 1]); } };
      const c = [0.25, 0.4, 0.165]; ico(g, 0, 0.3, 0, 0.48, 0.6, mul(c, 0.55), R, 0.3); crown([0, 0.3, 0], 0.42, 0.28, 4, 0, 0.2, c);
      for (let k = 0; k < 5; k++) { const a = k / 4 * TAU + R() * 0.6, d = k < 4 ? 0.29 + R() * 0.1 : 0.04; head(Math.cos(a) * d, (k < 4 ? 0.6 : 0.74) + R() * 0.06, Math.sin(a) * d, 0.14 + R() * 0.035, su ? [0.9, 0.92, 0.98] : [0.42, 0.4, 0.26]); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); if (kind === 5) { geo.sop = 0.6; geo.sopV = 1; geo.sopB = [0.24, 0.4, 0.13]; } return geo;
  }

  /* ---- the view beyond the corridor (HK_DATA.far: the caldera, Odawara and the coast of Sagami Bay on a 200 m grid; HK_DATA.fuji: Mount Fuji's
     country on a 500 m grid; a strip of triangles between the two): one mesh as the Irohazaka's (irFar), its nodes kept in world coordinates (P0)
     and drawn on the camera's lines of sight between 70 m and 6 m inside its far plane, nearer ones nearer (a ridge covers what lies behind it),
     so the far land shows behind every part of the near world; hazed with its real distance, less the higher it stands (Fuji's top above the
     haze), into the fog near the corridor; not where the corridor is. Lake Ashi at its level with its red gate standing in the water and three
     sightseeing boats crossing it slowly; the sea; Fuji's scree and its snow (streaks of the last snow in early summer, the first cap in autumn).
     def.fuji 'real': Fuji in the one mesh (hidden by the caldera's ridges wherever they stand in front of it, as they do from most of the lap);
     else its massif in a mesh of its own drawn after the far land without the depth test (hidden only by the near world, drawn after it) ---- */
  function hkFar(base, fujiOver) {
    const H = hkData(); if (!H) return null;
    const D = H.D, su = HKS, P0 = [], C = [], AZ = [], IF = [], RIM = [], BLK = new Map(), blk = (k) => { let L = BLK.get(k); if (!L) BLK.set(k, L = []); return L; };   // (the triangles in blocks: each its own mesh, culled out of the view)
    const road = []; for (let i = 0; i < T.N; i += 10) road.push(T.px[i], T.pz[i]);
    const dRoad = (x, z) => { let m = 1e18; for (let k = 0; k < road.length; k += 2) { const dx = x - road[k], dz = z - road[k + 1], d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); };
    const FT = D.fujiTop || [-34338, -14105, 3776], HOLE = 300;
    const runs = (R, out) => { for (let k = 0, p = 0, v = 0; k < R.length; k++) { if (v) out.fill(1, p, p + R[k]); p += R[k]; v ^= 1; } };
    const isFuji = (x, z, A) => Math.hypot(x - FT[0], z - FT[1]) < 15500 && A > 950;
    const grid = (F, near) => {
      const nx = F.nx, nz = F.nz, n = nx * nz, b = atob(F.b64), h = new Float32Array(n), wet = new Uint8Array(n), sea = new Uint8Array(n), lc = hkLC(F.lc, n), dr = new Float32Array(n), v0 = P0.length / 3;
      for (let k = 0; k < n; k++) h[k] = F.lo + (b.charCodeAt(2 * k) * 256 + b.charCodeAt(2 * k + 1)) * F.step;
      runs(F.lake, wet); runs(F.sea, sea);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i, x = F.x0 + i * F.cell, z = F.z0 + j * F.cell, A = h[k], q = rpHash(i + (near ? 0 : 500), j) - 0.5;
        const sl = Math.hypot(h[j * nx + Math.min(nx - 1, i + 1)] - h[j * nx + Math.max(0, i - 1)], h[Math.min(nz - 1, j + 1) * nx + i] - h[Math.max(0, j - 1) * nx + i]) / (2 * F.cell);
        dr[k] = near ? dRoad(x, z) : 1e9;
        let c;
        if (wet[k]) c = [0.19, 0.29, 0.33];
        else if (sea[k]) c = [0.23, 0.33, 0.42];
        else {
          const L = lc[k];
          if (su) c = L === 1 ? [0.13 + q * 0.03, 0.24 + q * 0.04, 0.11] : L === 2 ? [0.22, 0.33, 0.14] : L === 3 ? [0.5 + q * 0.06, 0.49 + q * 0.05, 0.46] : L === 4 ? [0.42, 0.38, 0.34] : L === 6 ? [0.37 + q * 0.06, 0.46 + q * 0.05, 0.2] : [0.3 + q * 0.04, 0.42 + q * 0.04, 0.18];
          else c = L === 1 ? (q > 0.15 ? [0.6, 0.24, 0.1] : q > -0.1 ? [0.58, 0.44, 0.15] : [0.3, 0.32, 0.14]) : L === 2 ? [0.42, 0.36, 0.18] : L === 3 ? [0.5, 0.48, 0.45] : L === 4 ? [0.42, 0.38, 0.34] : L === 6 ? [0.55, 0.48, 0.26] : [0.56, 0.5, 0.3];
          if (!near) {   // Mount Fuji: the forest up to ~2400 m (darker conifers higher up), its scree above, the snow
            const cf = sstep(1500, 2100, A); c = [lerp(c[0], 0.11, cf), lerp(c[1], 0.2, cf), lerp(c[2], 0.12, cf)];
            const sc = sstep(2250, 2600, A); c = [lerp(c[0], 0.31 + q * 0.05, sc), lerp(c[1], 0.29 + q * 0.04, sc), lerp(c[2], 0.32 + q * 0.04, sc)];   // (the dark volcanic scree, blue-grey from afar)
            const sn = su ? sstep(3250, 3550, A) * (q > -0.15 ? 1 : 0.25) : sstep(2750, 3150, A) * (q > -0.35 ? 1 : 0.6);
            c = [lerp(c[0], 0.95, sn), lerp(c[1], 0.96, sn), lerp(c[2], 0.99, sn)];
          }
          const rk = sstep(0.55, 0.9, sl) * 0.6; c = [lerp(c[0], 0.42, rk), lerp(c[1], 0.38, rk), lerp(c[2], 0.34, rk)];   // the cliffs
        }
        P0.push(x, A - base, z); C.push(c[0], c[1], c[2]); AZ.push(1 - 0.55 * sstep(900, 3300, A)); RIM.push(near ? sstep(580, 300, dr[k]) : 0);   // (round the corridor's hole: into the haze, no ragged edge)
      }
      for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) {
        const a = j * nx + i, b2 = a + 1, c = a + nx, d = c + 1;
        if (near && Math.min(dr[a], dr[b2], dr[c], dr[d]) < HOLE) continue;   // (none near the road: a cell round the camera, drawn on its far sphere, would cut through the near world)
        const L = fujiOver && !near && isFuji(F.x0 + i * F.cell, F.z0 + j * F.cell, h[a]) && isFuji(F.x0 + (i + 1) * F.cell, F.z0 + (j + 1) * F.cell, h[d]) ? IF : blk((near ? 'f' : 'j') + Math.floor(i / (near ? 28 : 40)) + ',' + Math.floor(j / (near ? 28 : 45)));
        L.push(v0 + a, v0 + c, v0 + b2, v0 + b2, v0 + c, v0 + d);
      }
      return { v0, nx, nz, wet };
    };
    const gF = grid(D.far, true), gJ = grid(D.fuji, false), FF = D.far;
    const open = (x, z) => { const i0 = Math.floor((x - FF.x0) / FF.cell), j0 = Math.floor((z - FF.z0) / FF.cell);   // (open water on the far grid: its cell's four nodes all wet)
      for (let j = j0; j <= j0 + 1; j++) for (let i = i0; i <= i0 + 1; i++) if (i < 0 || j < 0 || i >= gF.nx || j >= gF.nz || !gF.wet[j * gF.nx + i]) return false; return true; };
    const toOpen = (x, z) => { let best = null, bd = 1e18; for (let j = 0; j < gF.nz; j++) for (let i = 0; i < gF.nx; i++) { const px = FF.x0 + (i + 0.5) * FF.cell, pz = FF.z0 + (j + 0.5) * FF.cell, d = (px - x) ** 2 + (pz - z) ** 2; if (d < bd && open(px, pz)) { bd = d; best = [px, pz]; } } return best; };
    {   // the strip between the two grids: Fuji's grid's east column and the far grid's west column, a zipper of triangles over the z they share
      const Fj = D.fuji, Ff = D.far, iA = gJ.nx - 1, za = (j) => Fj.z0 + j * Fj.cell, zb = (k) => Ff.z0 + k * Ff.cell;
      let j = Math.max(0, Math.floor((Ff.z0 - Fj.z0) / Fj.cell)), k = 0; const j1 = gJ.nz - 1, k1 = Math.min(gF.nz - 1, Math.floor((za(j1) - Ff.z0) / Ff.cell) + 1);
      const A = (jj) => gJ.v0 + jj * gJ.nx + iA, B = (kk) => gF.v0 + kk * gF.nx, I = blk('seam');
      while (j < j1 || k < k1) {
        if (k >= k1 || (j < j1 && za(j + 1) <= zb(k + 1))) { I.push(A(j), A(j + 1), B(k)); j++; }
        else { I.push(B(k), A(j), B(k + 1)); k++; }
      }
    }
    // a few flat-shaded boxes of its own on the far mesh (its own vertices: the lake's red gate, the boats)
    const boxF = (cx, cy, cz, sx, sy, sz, rot, col) => { const c = Math.cos(rot), s = Math.sin(rot), Pp = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c], hx = sx / 2, hz = sz / 2;
      const F6 = [[[-hx, 0, hz], [hx, 0, hz], [hx, sy, hz], [-hx, sy, hz]], [[hx, 0, -hz], [-hx, 0, -hz], [-hx, sy, -hz], [hx, sy, -hz]], [[hx, 0, hz], [hx, 0, -hz], [hx, sy, -hz], [hx, sy, hz]], [[-hx, 0, -hz], [-hx, 0, hz], [-hx, sy, hz], [-hx, sy, -hz]], [[-hx, sy, hz], [hx, sy, hz], [hx, sy, -hz], [-hx, sy, -hz]]];
      const v0 = P0.length / 3, I = blk('lake'); for (const f of F6) { const w = P0.length / 3; for (const p of f) { const q = Pp(p[0], p[1], p[2]); P0.push(q[0], q[1], q[2]); C.push(col[0], col[1], col[2]); AZ.push(1); RIM.push(0); } I.push(w, w + 1, w + 2, w, w + 2, w + 3); }
      return v0; };
    const lakeY = D.far.lakeH - base;
    for (const g of D.gates) if (g[4]) {   // the red gate in the lake (8 m wide, 9 m up; its two pillars, the black-topped beam, the tie beam), on the far grid's
      // open water nearest its real place (that, a few metres off the shore, lies under the coarse grid's shore)
      const ow = toOpen(g[0], g[1]); if (!ow) continue;
      const x = ow[0], z = ow[1], ang = g[3], red = [0.82, 0.2, 0.1], c = Math.cos(ang), s = Math.sin(ang);
      for (const sd of [-1, 1]) boxF(x + c * sd * 3.6, lakeY - 0.5, z + s * sd * 3.6, 0.8, 9, 0.8, ang, red);
      boxF(x, lakeY + 8.2, z, 11, 0.8, 1, ang, [0.12, 0.1, 0.1]); boxF(x, lakeY + 7.4, z, 10.2, 0.8, 0.9, ang, red); boxF(x, lakeY + 6, z, 8.6, 0.55, 0.6, ang, red);
    }
    const boats = [];
    {   // three sightseeing boats on routes across the lake (between points inside its shore line), each a white hull, a deck house and a coloured band
      const routes = [[[-10500, -300], [-8300, 4300]], [[-9500, 2100], [-7500, 4500]], [[-9700, 2900], [-7100, 3700]]];   // (the long reach from the north end, the two southern bays)
      const cols = [[0.85, 0.2, 0.15], [0.15, 0.35, 0.7], [0.9, 0.7, 0.2]];
      routes.forEach((r, k) => { const a = toOpen(r[0][0], r[0][1]), b = toOpen(r[1][0], r[1][1]); if (!a || !b) return; r = [a, b];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= L; t += 50) if (!open(lerp(a[0], b[0], t / L), lerp(a[1], b[1], t / L))) return;   // (none over the land)
        const ang = Math.atan2(r[1][1] - r[0][1], r[1][0] - r[0][0]), v0 = P0.length / 3;
        boxF(0, lakeY - 0.6, 0, 34, 3.4, 8.5, ang, [0.94, 0.94, 0.92]); boxF(-2, lakeY + 2.8, 0, 20, 3.2, 7, ang, [0.96, 0.96, 0.95]); boxF(-2, lakeY + 1.8, 0, 22, 1, 8.7, ang, cols[k]); boxF(-4, lakeY + 6, 0, 9, 2.6, 5.5, ang, [0.9, 0.9, 0.9]);
        const v1 = P0.length / 3, loc = P0.slice(v0 * 3, v1 * 3);
        boats.push({ v0, v1, loc, a: r[0], b: r[1], len: Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), ph: k * 0.37, sp: 4.5 });
      });
    }
    const nv = P0.length / 3, g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(P0), 3), hz = new THREE.BufferAttribute(new Float32Array(nv).fill(0.5), 1);
    for (const b of boats) hkBoatAt(b, 0, pos.array);
    const all = []; for (const L of BLK.values()) for (const v of L) all.push(v); for (const v of IF) all.push(v);
    g.setAttribute('position', pos); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('aHz', hz); g.setIndex(all); g.computeVertexNormals();
    const U = { uHz: { value: new THREE.Color(0xc8d5dc) } };
    const mk = (over) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
      if (over) { m.depthTest = false; }
      m.onBeforeCompile = (sh) => { sh.uniforms.uHz = U.uHz;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHz;\nvarying float vHz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHz = aHz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHz;\nvarying float vHz;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix( gl_FragColor.rgb, uHz, vHz );'); };
      m.customProgramCacheKey = () => 'hkFar' + (over ? 'O' : ''); return m; };
    const onBR = (r, sc) => { if (sc && sc.fog) U.uHz.value.copy(sc.fog.color); }, mat = mk(false), meshes = [];   // (the haze: the fog's colour, by the time of day and the weather)
    const part = (I, m, name, ro) => {   // a mesh of the triangles I: the attributes shared, its own index, its vertices (for its bounding sphere as drawn)
      const gq = new THREE.BufferGeometry(); for (const k in g.attributes) gq.setAttribute(k, g.attributes[k]); gq.setIndex(I);
      const vs = Uint32Array.from(new Set(I)); gq.boundingSphere = new THREE.Sphere();
      const o = new THREE.Mesh(gq, m); o.frustumCulled = true; o.renderOrder = ro; o.matrixAutoUpdate = false; o.name = name; o.onBeforeRender = onBR; o.userData.vs = vs; meshes.push(o); return o; };
    for (const L of BLK.values()) part(L, mat, 'hkFar', -50);
    const mesh2 = IF.length ? part(IF, mk(true), 'hkFuji', -49) : null;
    const F = { meshes, mesh: meshes[0], mesh2, g, P0: Float32Array.from(pos.array), rim: Float32Array.from(RIM), az: Float32Array.from(AZ), boats, cx: 1e9, cy: 0, cz: 0, cf: 0, t: -1, th: 4, rest: false };
    hkFarBounds(F); return F;
  }
  function hkBoatAt(b, t, out) {   // a boat t s into the race: to and fro along its route (it turns at the ends), its vertices into out (P0's layout)
    const L = b.len, u = ((t * b.sp / L + b.ph) % 2 + 2) % 2, f = u < 1 ? u : 2 - u, fs = f * f * (3 - 2 * f), dir = u < 1 ? 0 : Math.PI;
    const x = lerp(b.a[0], b.b[0], fs), z = lerp(b.a[1], b.b[1], fs), c = Math.cos(dir), s = Math.sin(dir);
    for (let k = 0, v = b.v0 * 3; k < b.loc.length; k += 3, v += 3) { const lx = b.loc[k], lz = b.loc[k + 2]; out[v] = x + lx * c - lz * s; out[v + 1] = b.loc[k + 1]; out[v + 2] = z + lx * s + lz * c; }
  }
  function hkFarBounds(F) {   // each block's bounding sphere round its vertices where they are drawn now (three.js culls the blocks out of the view)
    const p = F.g.attributes.position.array;
    for (const o of F.meshes) { const vs = o.userData.vs; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let k = 0; k < vs.length; k++) { const q = vs[k] * 3, x = p[q], y = p[q + 1], z = p[q + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      o.geometry.boundingSphere.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.geometry.boundingSphere.radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 1; }
  }
  function hkFarUpdate(F, cam, t) {   // (no camera: back to the nodes' own places and the boats to their start, the world test's pose)
    const g = F.g, p = g.attributes.position.array, hz = g.attributes.aHz.array, P0 = F.P0;
    if (!cam) {   // (F.rest: drawn as P0 with the boats at time 0, however the frames before left it: the world test's fingerprint never depends on them)
      if (F.rest && F.t === 0) return;
      if (F.t !== 0) { F.t = 0; for (const b of F.boats) hkBoatAt(b, 0, P0); }
      p.set(P0); hz.fill(0.5); g.attributes.position.needsUpdate = g.attributes.aHz.needsUpdate = true; F.cx = 1e9; F.rest = true; hkFarBounds(F); return;
    }
    if (F.boats.length && t != null && Math.abs(t - F.t) > 0.25) { F.t = t; for (const b of F.boats) hkBoatAt(b, t, P0); F.cx = 1e9; }
    const c = cam.position; if (Math.abs(c.x - F.cx) + Math.abs(c.y - F.cy) + Math.abs(c.z - F.cz) < F.th && cam.far === F.cf) return;   // (every 4 m: drawn 64-6 m inside the far plane, the far land stays inside it)
    F.cx = c.x; F.cy = c.y; F.cz = c.z; F.cf = cam.far; F.rest = false;
    const R0 = cam.far - 70, R1 = cam.far - 6, rim = F.rim, az = F.az;
    for (let v = 0, k = 0; k < P0.length; v++, k += 3) { const dx = P0[k] - c.x, dy = P0[k + 1] - c.y, dz = P0[k + 2] - c.z, D = Math.max(1, Math.hypot(dx, dy, dz)), r = R0 + (R1 - R0) * (1 - Math.exp(-Math.max(0, D - 400) / 3000)), f = r / D;
      p[k] = c.x + dx * f; p[k + 1] = c.y + dy * f; p[k + 2] = c.z + dz * f; hz[v] = Math.max(rim[v], (0.22 + 0.58 * (1 - Math.exp(-Math.max(0, D - 400) / 6000))) * az[v]); }
    g.attributes.position.needsUpdate = true; g.attributes.aHz.needsUpdate = true;
    hkFarBounds(F);
  }

  function* buildHakone(scene, tex, opts) {
    const N = T.N, w = T.w, dens = opts.density || 1, def = T.def, ds = T.ds, W = (i) => (i % N + N) % N, L = T.len, H = hkData(), D = H ? H.D : null;
    const root = new THREE.Group(); scene.add(root);
    API.VRS = opts.season === 'autumn' || opts.season === 'winter' ? 'autumn' : 'summer'; HKS = API.VRS === 'summer';   // (as Vršič: the autumn colours; winter snows them over)
    const su = HKS, out = { root, dyn: {}, groundH: vrGround, camFloor: vrGround, props: [], farClip: true, ownTex: [], season: API.VRS, paintFor: (s) => (s === 'autumn' || s === 'winter' ? 'autumn' : 'summer') };
    { const lk = def.lakes; def.lakes = D ? D.lakes.filter(l => l[0] < 1e6) : null; vrPrep(); def.lakes = lk; }   // (Lake Shōjin and Otama-ga-ike: their basins in the ground; Lake Ashi's surface is the levelled ground and the far view's)
    yield;
    const P = API.VR, sStart = T.startS, base = P.D.base, R = rng(4431), at = (d) => ((sStart + d) % L + L) % L;
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (ouCutMat: the trees between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // tree exclusion circles, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lq = eh.get(k); if (!Lq) eh.set(k, Lq = []); Lq.push(e); } return e; };
    const excluded = (x, z, own) => { const Lq = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lq) return false; for (let k = 0; k < Lq.length; k++) { const e = Lq[k], dx = x - e.x, dz = z - e.z; if (!(own && e.sc) && dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // (own: without the circles of the side roads, lamps and stops (e.sc), for the plants that draw from a shared random stream)
    const naCesti = (x, z, m) => { const Lq = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (Lq) for (let k = 0; k < Lq.length; k++) { const e = Lq[k]; if (!e.sc) continue; const r = e.r - 1.8 + m, dx = x - e.x, dz = z - e.z; if (r > 0 && dx * dx + dz * dz < r * r) return true; } return false; };   // (on a side road's asphalt, or m past its edge: its circles' r is the edge + 1.8 m)
    const rects = new Map();   // building footprints (oriented boxes, 2 m round them), hashed: no tree stands in a house
    const rectPush = (x, z, Lb, Wb, a) => { const e = { x, z, c: Math.cos(a), s: Math.sin(a), hl: Lb / 2 + 1.5, hw: Wb / 2 + 1.5 }, r = Math.hypot(e.hl, e.hw);
      for (let i = Math.floor((x - r) / EHC); i <= Math.floor((x + r) / EHC); i++) for (let j = Math.floor((z - r) / EHC); j <= Math.floor((z + r) / EHC); j++) { const k = i + ',' + j; let Lq = rects.get(k); if (!Lq) rects.set(k, Lq = []); Lq.push(e); } };
    const inRect = (x, z) => { const Lq = rects.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lq) return false; for (const e of Lq) { const dx = x - e.x, dz = z - e.z, u = dx * e.c + dz * e.s, v = -dx * e.s + dz * e.c; if (Math.abs(u) < e.hl && Math.abs(v) < e.hw) return true; } return false; };
    out.marks = {}; out.bldBoxes = []; out.bldKind = []; out.bldY = [];   // (where the landmarks stand, the buildings' boxes: the tests look for them)

    /* ---- the railway: its lines (HK_DATA.rail) in the game's frame, every ~3 m, the heights above the start line; where a line on the ground
       crosses the road it meets the road's own height (the level crossing at Kowakidani, eased over 45 m either side), where a bridge passes
       over the road it stands 6.5 m above it at least; the bed's stretches hashed for the ground (hkRailFix) ---- */
    const rail = [], cross = [];
    let railOff = null;
    if (D) {
      const lines = [];
      for (const r of D.rail) {
        const p = r.p, n = p.length / 3, pts = [];
        for (let k = 0; k < n; k++) pts.push({ x: p[k * 3] / 10, z: p[k * 3 + 1] / 10, y: p[k * 3 + 2] / 10 - base, g: k < n - 1 ? r.g[k] : r.g[n - 2] });
        const q = []; for (let k = 0; k < n - 1; k++) { const a = pts[k], b = pts[k + 1], l = Math.hypot(b.x - a.x, b.z - a.z), m = Math.max(1, Math.ceil(l / 3));
          for (let j = 0; j < m; j++) { const f = j / m; q.push({ x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), y: lerp(a.y, b.y, f), g: a.g }); } }
        q.push(Object.assign({}, pts[n - 1])); lines.push(q);
      }
      // (7.50-7.54 km and from 26.34 km to 60 m past the start line, right: the stations' lines run up to 6 m inside the game's barrier line, wider than the real road, and stood
      // broken there. All the lines beside each other and their platform move out by the same distance along the road's normal, 1.4 m past the
      // barrier for the nearest one, eased over HK_OUT's last number of metres along the road and gone 45 m from it: the user's choice, 23. 12. 2026)
      railOff = hkRailOut(lines);
      for (const q of lines) for (const o of q) { const v = o.g === 2 ? null : railOff(o.x, o.z); if (v) { o.x += v[0]; o.z += v[1]; } }
      for (const q of lines) {
        // (5.22-5.52 km, left: the line runs along the road's edge, up to 1.7 m inside the game's barrier line; its axis is moved out to 1.4 m past it,
        // eased over 30 m, as the buildings are: before, those pieces were left out and the line stood broken above the road)
        const need = q.map(o => { const v = vrNear(o.x, o.z), m = v.i < 0 ? -1 : v.i * T.ds - T.startS; return o.g === 0 && m > 5220 && m < 5520 && v.lat < 0 ? [Math.max(0, 1.4 - (v.d - T.bl[v.i])), -T.nx[v.i], -T.nz[v.i]] : null; });
        if (need.some(v => v && v[0] > 0)) for (let k = 0; k < q.length; k++) { let m = 0, w = null; for (let j = Math.max(0, k - 10); j <= Math.min(q.length - 1, k + 10); j++) { const v = need[j]; if (!v || !v[0]) continue; const e = v[0] * (1 - sstep(0, 30, Math.abs(j - k) * 3)); if (e > m) { m = e; w = need[k] || v; } }
          if (w) { q[k].x += w[1] * m; q[k].z += w[2] * m; } }
        for (const o of q) { const nn = vrNear(o.x, o.z); o.i = nn.i; o.d = nn.d; o.hn = nn.hn; o.dd = nn.i >= 0 ? nn.dd : 99; }
        // (the bridge at Deyama, ~2.0 km: a short piece on the ground between two bridge pieces over the road's verge is the bridge too (it was left out,
        // a hole in the deck); and where a bridge runs into a tunnel at the edge of the road, wider in the game, it goes on to 2.5 m past the barrier: the
        // tunnel's mouth hung over the verge. The hill behind it 7 m over the rails: the land there is 14-18 m over the road (GSI))
        for (let k = 1; k + 1 < q.length; k++) if (q[k].g === 0 && q[k - 1].g === 1 && q[k].dd < 0.3) { let j = k; while (j < q.length && j - k < 4 && q[j].g === 0) j++; if (j < q.length && q[j].g === 1) while (--j >= k) q[j].g = 1; }
        for (const sd of [1, -1]) for (let k = sd > 0 ? 1 : q.length - 2; k > 0 && k < q.length - 1; k += sd) {
          // (a point's kind is that of the piece after it, so against the line's own direction the bridge's last point has kind 1 and the one before it 2)
          if (sd > 0 ? q[k].g !== 2 || q[k - 1].g !== 1 || q[k].dd > 2.5 : q[k].g !== 1 || q[k - 1].g !== 2 || q[k].dd > 2.5) continue;
          let j = k; while (j > 0 && j < q.length - 1 && q[j].dd < 2.5) { if (sd > 0) q[j].g = 1; else q[j - 1].g = 1; j += sd; }
          const e = q[j], c = q[j - sd], l = Math.hypot(e.x - c.x, e.z - c.z) || 1; e.mouth = { x: e.x, y: e.y, z: e.z, tx: (e.x - c.x) / l, tz: (e.z - c.z) / l, up: 7 }; break;
        }
        for (let k = 0; k + 1 < q.length; k++) {   // where the line crosses the road's centre line (not where it only runs close beside it): a level crossing or a bridge over it
          const o = q[k], b = q[k + 1], i = o.i; if (i < 0 || o.g === 2 || b.g === 2) continue;
          const la = (o.x - T.px[i]) * T.nx[i] + (o.z - T.pz[i]) * T.nz[i], lb = (b.x - T.px[i]) * T.nx[i] + (b.z - T.pz[i]) * T.nz[i];
          if (Math.sign(la) === Math.sign(lb) || Math.abs(la) > 14 || Math.abs(lb) > 14) continue;
          if (o.g === 0) { const yc = o.hn + 0.02; cross.push({ x: o.x, z: o.z, i, k, line: rail.length });
            for (let j = 0; j < q.length; j++) { const dl = Math.abs(j - k) * 3; if (dl < 45 && q[j].g !== 2) q[j].y = lerp(yc, q[j].y, sstep(9, 45, dl)); } }
          else if (o.y < o.hn + 6.5) { const up = o.hn + 6.5 - o.y; for (let j = 0; j < q.length; j++) { const dl = Math.abs(j - k) * 3; if (dl < 60) q[j].y += up * sstep(60, 20, dl); } } }
        rail.push(q);
      }
      const cells = new Map(), segs = [];
      for (const q of rail) for (let k = 0; k + 1 < q.length; k++) { const a = q[k], b = q[k + 1]; if (a.g !== 0) continue;
        const s = [a.x, a.z, a.y, b.x, b.z, b.y]; segs.push(s);
        for (let i = Math.floor((Math.min(a.x, b.x) - 11) / 16); i <= Math.floor((Math.max(a.x, b.x) + 11) / 16); i++) for (let j = Math.floor((Math.min(a.z, b.z) - 11) / 16); j <= Math.floor((Math.max(a.z, b.z) + 11) / 16); j++) { const key = i * 65536 + j; let Lq = cells.get(key); if (!Lq) cells.set(key, Lq = []); Lq.push(s); } }
      const all = new Map();
      for (const q of rail) for (let k = 0; k + 1 < q.length; k++) { const a = q[k], b = q[k + 1]; if (a.g === 2) continue;
        const s = [a.x, a.z, a.y, b.x, b.z, b.y];
        for (let i = Math.floor((Math.min(a.x, b.x) - 6) / 16); i <= Math.floor((Math.max(a.x, b.x) + 6) / 16); i++) for (let j = Math.floor((Math.min(a.z, b.z) - 6) / 16); j <= Math.floor((Math.max(a.z, b.z) + 6) / 16); j++) { const key = i * 65536 + j; let Lq = all.get(key); if (!Lq) all.set(key, Lq = []); Lq.push(s); } }
      // the lines' free ends (not at another line, not in a tunnel): by the road (within ~95 m) a buffer stop; farther out, where the data of the
      // line stops, a tunnel's portal at the foot of a hill (hkHill), as the line goes on into the hills
      const ends = [], hills = [], mouths = rail.flatMap(q => q.filter(o => o.mouth).map(o => o.mouth));
      for (const [li, q] of rail.entries()) for (const k of [0, q.length - 1]) {
        const p = q[k], o = q[k ? k - 1 : 1]; if (!o || p.g === 2 || (k && q[k - 1].g === 2)) continue;
        let joined = false;
        for (const [lj, q2] of rail.entries()) { if (lj === li) continue;   // (within 4 m of another line: a junction, a siding's end at the main line)
          for (let j = 0; j + 1 < q2.length && !joined; j++) { const a2 = q2[j], b2 = q2[j + 1], ex = b2.x - a2.x, ez = b2.z - a2.z, t = clamp(((p.x - a2.x) * ex + (p.z - a2.z) * ez) / (ex * ex + ez * ez || 1), 0, 1);
            if (Math.hypot(a2.x + ex * t - p.x, a2.z + ez * t - p.z) < 4) joined = true; }
          if (joined) break; }
        if (joined) continue;
        const dx = p.x - o.x, dz = p.z - o.z, l = Math.hypot(dx, dz) || 1, e = { x: p.x, y: p.y, z: p.z, tx: dx / l, tz: dz / l, far: vrDist(p.x, p.z) > 95 };
        ends.push(e); if (e.far) hills.push(e);
      }
      HKR = { cells, all, segs, ends, hills, mouths, lakeY: D.far.lakeH - base }; P.hfix = hkFix; hkBeds();
      hkRailUp(rail, cross);
      out.riverWalls = HKV ? { list: HK_ZID, edge: hkRob, verge: null } : null;
      out.riverBed = HKV ? hkBed : null;   // (js/world-hakone-okolica.js lays the water in it)
    }

    /* ---- terrain tiles ---- */
    let nFar = 0, nTiles = 0;
    const RKT = API.hkSkala(); hkAniso(RKT.tex);
    const tMat = pkGroundMat(), tWas = tMat.onBeforeCompile, SL = World.api.sled(T, { ground: vrGround, gCol: hkGCol }), gMat = SL ? SL.mat() : new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true });   // (SL: the verge where no barrier stands, js/world-sled.js)
    // (steep ground takes the picture of a bare bank, 6 x 6 m, laid on the slope's own plane, instead of the grit drawn out sideways; between the two the stones come through first; snow keeps the grit)
    tMat.onBeforeCompile = (sh, rr) => { tWas(sh, rr); sh.uniforms.hkRk = { value: RKT.tex };
      sh.fragmentShader = sh.fragmentShader.replace('varying float vSteep;', 'uniform sampler2D hkRk;\nvarying float vSteep;')
        .replace('if ( pkSt > 0.01 ) {', 'vec3 hkR = vec3( 0.0 ); float hkM = 0.0;\n  if ( pkSt > 0.01 ) {')
        .replace(/pkG = mix\( pkG, mix\( pkR,[^;]*;/, m => m + '\n    hkR = mix( texture2D( hkRk, vec2( vUv.x * 1.6667, vPkY * 0.16667 ) ).rgb, texture2D( hkRk, vec2( vUv.y * 1.6667 + 0.5, vPkY * 0.16667 ) ).rgb, smoothstep( 0.3, 0.7, pkWx ) ); hkM = smoothstep( 0.25, 0.75, pkSt + ( hkR.g - 0.33 ) * 0.9 ) * ( 1.0 - pkW ) * ( 1.0 - pkSc );')
        .replace(/diffuseColor\.rgb \*= mix\( mix\( pkG,[^;]*;/, m => m + '\n  hkR = max( hkR * 1.7 - vec3( 0.2, 0.19, 0.17 ), vec3( 0.05 ) ); vec3 hkC = hkR * mix( vColor, vec3( dot( vColor, vec3( 0.3333 ) ) ), mix( 0.6, 0.3, smoothstep( 0.0, 0.05, vColor.g - vColor.r ) ) ) * 3.3;'
          + '\n  float hkZ = smoothstep( 0.3, 0.42, vColor.b ) * smoothstep( 0.7, 0.85, vColor.b / max( max( vColor.r, vColor.g ), 0.01 ) );'   // (winter: the season has drawn the bank's tone towards snow, which alone would only light the picture up)
          + '\n  if ( hkZ > 0.0 ) hkC = mix( hkC, mix( mix( vec3( dot( hkR, vec3( 0.35, 0.45, 0.2 ) ) ), hkR, 0.4 ) * vec3( 0.95, 0.88, 0.8 ), vec3( 0.8, 0.84, 0.9 ), smoothstep( 0.34, 0.62, hkR.g ) * 0.8 ), hkZ );'
          + '\n  diffuseColor.rgb = mix( diffuseColor.rgb, hkC, hkM );');
      // (one look-up from the steeper axis instead of two blended ones, for the grit and for the bank)
      if (hkFast()) sh.fragmentShader = sh.fragmentShader.replace('float pkR = mix( texture2D( map, vec2( vUv.x * 0.45, vPkY * 0.16 ) ).r, texture2D( map, vec2( vUv.y * 0.45 + 0.5, vPkY * 0.16 ) ).r, pkWx );', 'float pkR = pkT.r;')
        .replace(/hkR = mix\( texture2D\( hkRk,[^;]*;/, 'hkR = texture2D( hkRk, vec2( ( pkWx > 0.5 ? vUv.y : vUv.x ) * 1.6667, vPkY * 0.16667 ) ).rgb;')
        .replace(/pkE = \( pkT\.g - texture2D[^;]*;/, ''); };   // (nor the grit's relief towards the sun, 28. 12. 2026: at 844 x 390 it cost a tenth of the frame)
    { const lo = hkFast(), f0 = tMat.onBeforeCompile; tMat.onBeforeCompile = (sh, rr) => { f0(sh, rr); hkTlaOn(sh, 1); }; tMat.customProgramCacheKey = () => (lo ? 'hkGround2Lo' : 'hkGround2'); }
    { const f0 = gMat.onBeforeCompile, k0 = SL ? gMat.customProgramCacheKey() : ''; gMat.onBeforeCompile = (sh, rr) => { f0(sh, rr); hkTlaOn(sh, 0); }; gMat.customProgramCacheKey = () => 'hkVerge2' + k0; }
    yield;
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) { if (tj && tj % Math.ceil(G.ntz / 4) === 0) yield; for (let ti = 0; ti < G.ntx; ti++) {   // (krog 6: the tiles over a few frames)
        const on = hkTileOn(ti, tj); if (!on) continue; if (on === 1) { G.on[tj * G.ntx + ti] = 1; nTiles++; } else nFar++;
        const m = new THREE.Mesh(hkTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 0.1; grp.add(m);   // (after the other solid things: the ground hidden under the road and behind the houses is not worked out; the picture stays the same)
      } }
    }

    yield;   // (krog 6: the ground tiles above, the water below: in separate frames)
    /* ---- the water: Lake Shōjin and Otama-ga-ike by the road (4 m grids at their level wherever the ground lies below it), the near shore of
       Lake Ashi (8 m, within the corridor); dark green and still, the sky mirrored in patches ---- */
    {
      const wMat = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 50, specular: 0x24343c });
      const deep = [0.07, 0.2, 0.2], shal = [0.22, 0.36, 0.3], sky = [0.5, 0.62, 0.7];
      for (const Lk of P.lakes) {
        const big = Lk.area > 1e6, cs = big ? 8 : 4, x0 = Lk.x0 - 8, z0 = Lk.z0 - 8, nx = Math.ceil((Lk.x1 - Lk.x0 + 16) / cs) + 1, nz = Math.ceil((Lk.z1 - Lk.z0 + 16) / cs) + 1;
        const g = new GB(true), uv = (qq) => [qq[0] / 14, -qq[2] / 14], cc = new Map();
        const wc = (a, b) => { const key = b * nx + a; let c = cc.get(key); if (c) return c; const x = x0 + a * cs, z = z0 + b * cs, e = vrWater(x, z).e, ks = 0.42 * sstep(0.55, 0.8, P.n2(x * 2.2, z * 2.2));
          c = [0, 1, 2].map(k => lerp(lerp(shal[k], deep[k], sstep(2, 20, e)), sky[k], ks)); cc.set(key, c); return c; };
        for (let b = 0; b < nz - 1; b++) for (let a = 0; a < nx - 1; a++) {
          const x = x0 + a * cs, z = z0 + b * cs; if (big && vrDist(x, z) > HK_COARSE + 20) continue;
          if (!(vrGround(x, z) < Lk.h + 0.4 || vrGround(x + cs, z) < Lk.h + 0.4 || vrGround(x, z + cs) < Lk.h + 0.4 || vrGround(x + cs, z + cs) < Lk.h + 0.4)) continue;
          const A = [x, Lk.h, z], B = [x + cs, Lk.h, z], C = [x + cs, Lk.h, z + cs], Dd = [x, Lk.h, z + cs];
          g.quadUp(A, B, C, Dd, [wc(a, b), wc(a + 1, b), wc(a + 1, b + 1), wc(a, b + 1)], [uv(A), uv(B), uv(C), uv(Dd)]);
        }
        if (!g.empty) { const m = new THREE.Mesh(g.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
      }
      if (P.lakes.length) out.dyn.water = tex.water;
    }

    yield;   // (krog 6: the water above, the road below: in separate frames)
    /* ---- the road, round the whole lap: asphalt, the white dashed line between the two lanes and the solid white edge lines (Japan's markings),
       a grey edge strip, then the ground out to a ditch past the barrier line: the forest's litter and moss, the grey yards of the towns or mown grass, by
       the land cover beside the road (def.lc, ESA WorldCover); a pavement with its kerb line where OpenStreetMap has one (HK_WALK, drawn flush: the
       model is flat between the barriers); on a bridge (HK_BR) the deck's asphalt out to its parapets (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.plocnikMat = sMat;   // (the edge strips, pavements and decks: the asphalt's grain, their tones in the vertex colours)
    /* the edge strip is the road's covered gutter, as along Japan's mountain roads: concrete lids 60 cm long with two hand holes at each joint, every 17th a
       steel grating, dirt along the outer edge and moss under the trees. Told by the strip's own uv (0 to 1 across it: hkZ; metres along: v * 8), the kerb by its brightness */
    const zMat = sMat.clone(); zMat.customProgramCacheKey = () => 'hkZleb'; zMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `float hkN = diffuseColor.g;
#include <color_fragment>
{ float hkZ = vUv.x > 0.7 ? ( vUv.x - 1.375 ) / 0.075 : - vUv.x / 0.075; if ( hkZ > 0.0 && hkZ < 1.0 && vColor.r < 1.45 ) {
  float s = vUv.y * 13.3333, q = fract( s ), b = floor( s ), px = fwidth( s ), pz = fwidth( hkZ ), h = fract( sin( b * 12.9898 ) * 43758.5453 ), g = step( mod( b, 17.0 ), 0.5 ), e = 0.5 - abs( q - 0.5 );
  float jo = smoothstep( 0.03 + px, 0.0, e ) * min( 1.0, 0.06 / px ), ho = smoothstep( 0.085 + px, 0.05, e ) * smoothstep( 0.09 + pz, 0.05, abs( abs( hkZ - 0.5 ) - 0.2 ) ) * min( 1.0, 0.15 / px );
  float ri = smoothstep( 0.07 + pz, 0.03, hkZ ), di = smoothstep( 0.62, 1.05, hkZ + ( 0.5 - hkN ) * 0.9 + 0.12 * h ), fo = smoothstep( 1.13, 1.03, vColor.g );
  vec3 c = diffuseColor.rgb * ( 0.9 + 0.2 * h ) * ( 1.0 - 0.62 * max( jo, ho ) );
  float ba = 0.5 + 0.5 * cos( q * 62.83 ); c = mix( c, vec3( 0.2, 0.2, 0.21 ) * ( 0.75 + 1.1 * mix( 0.5, ba, clamp( 1.3 - px * 9.0, 0.0, 1.0 ) ) ), g * smoothstep( 0.0, 0.04 + px, e - 0.02 ) * smoothstep( 0.1, 0.16, hkZ ) * smoothstep( 0.9, 0.84, hkZ ) );
  c *= 1.0 - 0.45 * ri; diffuseColor.rgb = c * mix( vec3( 1.0 ), mix( vec3( 0.62, 0.58, 0.48 ), vec3( 0.5, 0.56, 0.34 ), fo ), di * ( 0.55 + 0.4 * fo ) ); } }`); };
    const addM = (g, mat, cast, grp) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; (grp || root).add(m); return m; };
    const onBr = new Uint8Array(N), sw = 0.6;
    for (const [a, b] of HK_BR) for (let s = sStart + a; s <= sStart + b; s += ds / 2) onBr[T.idx(s)] = 1;
    const onWalk = [new Uint8Array(N), new Uint8Array(N)];   // (per side; 2: concrete, 1: asphalt, OpenStreetMap's surface where it has one)
    for (const [a, b, sd] of HK_WALK) for (let s = sStart + a; s <= sStart + b; s += ds / 2) onWalk[sd > 0 ? 1 : 0][T.idx(s)] = a === 592 ? 2 : 1;
    // def.hillAt (the user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v hrib«): [[from, to (m after the start line),
    // side]], the only stretches where a hill may stand behind the barrier line (HW, per side); hOn: where def.hills has one there (Track.hill): no
    // rail drawn; holds: what stands past the line, [x, z, radius]: the soft limits stop short of it (hillProbe below, tools/ograja-hribi.mjs)
    const HW = def.hillAt ? [new Uint8Array(N), new Uint8Array(N)] : null, holds = [], hold = (x, z, r) => { if (HW) holds.push([x, z, r]); };
    if (HW) for (const [a, b, sd] of def.hillAt) for (let s = sStart + a; s <= sStart + b; s += ds / 2) HW[sd > 0 ? 1 : 0][T.idx(s)] = 1;
    const hOn = (i, si) => !!(HW && T.hill && HW[si][i] && T.hill.on[si][i]);
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (onBr[i]) return [[e + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];
      const y = T.hy[i], gAt = (o) => { const q = side * o; return vrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (HW && HW[side > 0 ? 1 : 0][i]) return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.06), lift(bar + 0.45, -0.07), lift(bar + 1.15, -0.1), [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (def.hillAt: no ditch, the verge runs on into the slope)
      const p = [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), onWalk[side > 0 ? 1 : 0][i] ? -0.03 : -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]];
      return SL ? SL.prof(i, side, p) : p; };
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    if (out.riverWalls) out.riverWalls.verge = (sd, i) => vp[sd > 0 ? 1 : 0][i][1];   // (the verge's outer edge, [metres from the centre, height over the road])
    yield;
    // the side roads for the look only (package Realizem E, docs/realizem/paket-e.md; OpenStreetMap's within ~60 m, def.stranske): an open road's
    // junctions, so the white edge line breaks off across each mouth, the guardrail opens there and a row of orange posts stands across the opening
    // (the track's model and its barrier stay); Japan paints no give-way triangles, so a side road ends in a stop line (a tertiary or a main road too)
    const vergeAt = (i, side, d) => { const pr = vp[side > 0 ? 1 : 0][i]; for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const edgeTone = (i) => { let sd = 1; for (const u of SC.ustja) if (i * ds >= u[0] - ds && i * ds <= u[1] + ds) sd = u[2]; const d = sd * w - T.rl[i]; return 0.82 - 0.13 * Math.exp(-d * d / 5.5); };   // (the road's shade at that edge)
    const bbs = def.stranske && T.brakeBoards ? T.brakeBoards().flatMap(z => z.boards) : [];   // (a braking board stands where the model puts it, so a side road it would stand on stays off)
    const onBoard = (r) => { const p = r[6], h = r[3] / 2 + 1.6; for (const b of bbs) for (let j = 0; j + 3 < p.length; j += 2) { const ax = p[j], az = p[j + 1], dx = p[j + 2] - ax, dz = p[j + 3] - az, t = clamp(((b.x - ax) * dx + (b.z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = ax + dx * t - b.x, ez = az + dz * t - b.z; if (ex * ex + ez * ez < h * h) return true; } return false; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske.filter(r => !onBoard(r)).map(r => (r[2] >= 2 ? [r[0], r[1], 1].concat(r.slice(3)) : r)), { tla: vrGround, rob: vergeAt, ton: edgeTone, drzava: 'Japonska' }) : null;
    if (SC) { out.cestaRob = SC.ustja.slice(); out.stranske = SC.n; lMat.userData.crte = 1; for (const k of SC.krogi) exclPush(k[0], k[1], k[2]).sc = 1; }
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a; if (t < 1e-4) return Pt(W(a), o, y); const p = Pt(W(a), o, y), q = Pt(W(a + 1), o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    let vG = null;   // (the forest's share and the paved places by the road, for the undergrowth on the verge)
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      const shade = (i, o) => { const rl = T.rl[i]; let k = 0.86 - 0.13 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.88) k -= 0.04; return [k, k, k * 1.02]; };
      // (the tones over the asphalt map, whose mean is ~0.41: the edge strip a light neutral grey, a pavement of asphalt or of concrete, its kerb line, a bridge's deck)
      const wht = [0.95, 0.95, 0.92], deck = [0.64, 0.63, 0.6], EDGE = [1.2, 1.19, 1.16], WALKA = [1.06, 1.03, 0.98], WALKB = [1.34, 1.29, 1.2], KERB = [1.64, 1.58, 1.47], ROBN = [1.42, 1.4, 1.35], YARD = [1.03, 1.03, 1.02];
      const mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], mulC = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
      const hsAt = new Map(), hsB = HK_DATA.bld;   // (OpenStreetMap's houses in 40 m cells: the land cover's »built-up« is also the road itself, so a hairpin or a viaduct without a house beside it is not a town)
      for (let k = 0; k < hsB.length; k += 7) { const key = Math.floor(hsB[k] / 400) * 65536 + Math.floor(hsB[k + 1] / 400), L = hsAt.get(key); if (L) L.push(k); else hsAt.set(key, [k]); }
      const hsNear = (x, z, d) => { const i0 = Math.floor(x / 40), j0 = Math.floor(z / 40); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const k of hsAt.get(i * 65536 + j) || []) if (Math.hypot(x - hsB[k] / 10, z - hsB[k + 1] / 10) < d + Math.max(hsB[k + 2], hsB[k + 3]) / 20) return 1; return 0; };
      const zone = [-1, 1].map((side) => { const f = new Float32Array(N), h = new Float32Array(N), v = new Float32Array(N), F = new Float32Array(N), H = new Float32Array(N), V = new Float32Array(N);   // (the forest's and the built-up land's share 5 m past the barrier, over ~16 m of the road)
        for (let i = 0; i < N; i++) { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; f[i] = vrLCf(x, z, 1); h[i] = vrLCf(x, z, 3); v[i] = hsNear(x, z, 25); }
        for (let i = 0; i < N; i++) { let a = 0, b = 0, c = 0; for (let k = -4; k <= 4; k++) { a += f[W(i + k)]; b += h[W(i + k)]; c += v[W(i + k)]; } F[i] = a / 9; H[i] = b / 9; V[i] = c / 9; }
        return { F, H, V }; });
      const strip = (i, si, x, z) => { const P = API.VR, k = 1 + (P.n3(x, z) - 0.5) * 0.3, lt = sstep(0.35, 0.7, P.n6(x * 1.7, z * 1.7));   // the ground between the edge strip and the barrier (times the grit map)
        const op = HKS ? mulC(mixC([0.235, 0.295, 0.125], [0.285, 0.27, 0.17], lt * 0.55), k) : [0.56 * k, 0.48 * k, 0.28 * k], fl = HKS ? mulC(mixC(mixC([0.165, 0.215, 0.085], [0.2, 0.245, 0.1], lt), [0.225, 0.195, 0.14], sstep(0.4, 0.58, P.n5(x * 1.15 + 31, z * 1.15))), k) : mixC([0.3, 0.27, 0.14], [0.46, 0.31, 0.17], lt);   // (under the trees moss, weeds and bare litter in patches of a few metres, in the open rough grass)
        return mixC(mixC(op, fl, sstep(0.25, 0.7, zone[si].F[i])), [0.47 * k, 0.485 * k, 0.5 * k], sstep(0.3, 0.75, zone[si].H[i]) * 0.9 * zone[si].V[i]); };
      // (in the towns the ground up to the houses is paved, worn asphalt and concrete in patches, lighter than the road: the land cover knows only »built-up«, the kind of paving is assumed)
      vG = { F: [zone[0].F, zone[1].F], paved: (i, si) => !onBr[i] && (zone[si].H[i] > 0.3 && zone[si].V[i] > 0.4) };
      const paved = (i, si) => !onBr[i] && zone[si].H[i] > 0.42 && zone[si].V[i] > 0.5, yardC = (p) => { const P = API.VR; return mulC(YARD, 0.8 + 0.26 * P.n3(p[0] * 1.4, p[2] * 1.4) + 0.2 * sstep(0.52, 0.6, P.n6(p[0] * 0.9, p[2] * 0.9))); };
      // (the paved ground's share of the strip: at a town's end it narrows to the road over 10 m, round as a driveway's mouth; at a bridge it meets the deck)
      // (a bridge's deck: asphalt from the edge strip to the kerb under the parapet, a shade lighter than the road; within 14 m of its end the ground takes on its tone, and the paving outside a town runs out there in a round mouth)
      const brN = new Float32Array(N); { const R = Math.round(14 / ds); for (let i = 0; i < N; i++) if (onBr[i] && !(onBr[W(i - 1)] && onBr[W(i + 1)])) for (let k = -R; k <= R; k++) brN[W(i + k)] = Math.max(brN[W(i + k)], 1 - Math.abs(k) / (R + 1)); for (let i = 0; i < N; i++) if (onBr[i]) brN[i] = 1; }
      const deckC = (p) => { const P = API.VR, k = 0.74 + 0.16 * P.n3(p[0] * 1.2, p[2] * 1.2) + 0.09 * sstep(0.5, 0.62, P.n6(p[0] * 0.7, p[2] * 0.7)); return [k, k, k * 1.01]; }, DECKE = [1.12, 1.09, 1.03];
      const yc = (p, i) => (brN[i] > 0 ? mixC(yardC(p), deckC(p), sstep(0, 0.8, brN[i])) : yardC(p));
      const pvd = (i, si) => onBr[i] || brN[i] > 0 || paved(i, si), pvS = [0, 1].map((si) => { const a = new Float32Array(N); for (let i = 0; i < N; i++) { if (!pvd(i, si)) continue; let d = 0; while (d < 5 && pvd(W(i - d - 1), si) && pvd(W(i + d + 1), si)) d++; a[i] = Math.sqrt(1 - (1 - d / 5) * (1 - d / 5)); } return a; });
      // (a pavement 2.5 m wide where the ground up to the barrier is wider: OpenStreetMap tells the side it runs on, not its width, which is assumed)
      const walkT = (q) => { const W0 = q[1][0] - q[0][0]; return W0 > 3.2 ? 2.5 / W0 : 1; }, L3 = (u, v, t) => [lerp(u[0], v[0], t), lerp(u[1], v[1], t), lerp(u[2], v[2], t)];
      const edgeC = (i, si) => mulC(EDGE, (0.93 + 0.1 * API.VR.n3(T.px[i] + si * 40, T.pz[i])) * (1 - 0.14 * zone[si].F[i]));   // (darker, mossier under the trees)
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (onBr[i]) return k < 3 ? deck : [0.52, 0.51, 0.49];
          if (k === 4) return hkGCol(x, z);
          const ed = !onBr[i] && k > 0 && (onWalk[si][i] || pvd(i, si)); if (ed && k === 1) return mixC(hkGCol(x, z), [0.27, 0.235, 0.175], 0.45);   // (past the paving's edging the ground is its own colour from the first hand's breadth on, with a line of dirt and weeds)
          if (k < 2) return strip(i, si, x, z);
          const sl = k === 2 ? vrSlope(x, z) : 0, c = hkCol(x, z, T.hy[i] + y, 1 / Math.sqrt(1 + sl * sl), Math.max(0, o - bar)).slice(); return k === 2 && !ed ? mixC(c, strip(i, si, x, z), 0.5) : c; })); } return a; });
      yield;   // (krog 6: the verge colours above, the road chunks below: in separate frames)
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // the verge between the edge strip and the barrier: grit and needles blown against the strip (under the trees dark litter), a ragged edge of the weeds
      // 0.25-1.1 m from it, then weeds, moss and bare earth in patches of a metre or two (its colour at more points across where it is wider than 3.6 m)
      const GRIT = [0.4, 0.375, 0.31], DUFF = [0.27, 0.235, 0.175], vPt = (p, q, i, si, n, ed) => { const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, P = API.VR, u = Math.min(0.5 * l, 0.25 + 0.85 * P.n6(p[0] * 2.3 + 7, p[2] * 2.3)), F = zone[si].F[i], st = (x, z) => (ed ? hkGCol(x, z) : strip(i, si, x, z)), o = [[p, mixC(st(p[0], p[2]), ed ? DUFF : mixC(GRIT, DUFF, F), 0.75)]];
        for (let k = 1; k <= n; k++) { const m = L3(p, q, k === 1 ? u / l : lerp(u / l, 1, (k - 1 + 0.5 * (P.n5(p[0] * 1.9 + k * 13, p[2] * 1.9) - 0.5)) / n)), g = P.n5(m[0] * 2.6, m[2] * 2.6), c = st(m[0], m[2]); o.push([m, mulC(mixC(c, mixC([0.33, 0.29, 0.2], DUFF, F), sstep(0.55, 0.75, g) * 0.55 + (k === 1 ? 0.3 * F : 0)), 0.82 + 0.34 * P.n3(m[0] * 3.1, m[2] * 3.1))]); } return o; };
      const verge = (g, a, b, c, d, i, j, si, cb, cc, ed) => { const n = Math.max(Math.hypot(b[0] - a[0], b[2] - a[2]), Math.hypot(c[0] - d[0], c[2] - d[2])) > 3.6 ? 3 : hkFast() ? 1 : 2, A = vPt(a, b, i, si, n, ed), D = vPt(d, c, j, si, n, ed); A.push([b, cb]); D.push([c, cc]);
        for (let k = 0; k + 1 < A.length; k++) g.quadUp(A[k][0], A[k + 1][0], D[k + 1][0], D[k][0], [A[k][1], A[k + 1][1], D[k + 1][1], D[k][1]], [wuv(A[k][0]), wuv(A[k + 1][0]), wuv(D[k + 1][0]), wuv(D[k][0])]); };
      // the low concrete edging where the paving or a pavement ends in the ground: 17 cm wide, 5 cm proud, with dirt and weeds against it (1. 1. 2027; the paving used to fade into the grass)
      const rob = (g, a, b, c, d, ui, uj, qi, qj, v0, v1, uv) => { const wi = Math.min(ui, 0.17 / Math.max(0.6, qi[1][0] - qi[0][0])), wj = Math.min(uj, 0.17 / Math.max(0.6, qj[1][0] - qj[0][0])), up = (p) => [p[0], p[1] + 0.05, p[2]], B = L3(a, b, ui), k = mulC(ROBN, 0.94 + 0.1 * API.VR.n3(B[0] * 0.8, B[2] * 0.8)), ri = lerp(qi[0][0], qi[1][0], ui), rj = lerp(qj[0][0], qj[1][0], uj);
        g.quadUp(up(L3(a, b, ui - wi)), up(B), up(L3(d, c, uj)), up(L3(d, c, uj - wj)), [k, k, k, k], [uv(ri - 0.17, v0), uv(ri, v0), uv(rj, v1), uv(rj - 0.17, v1)]); };
      /* the steep faces right past the barrier line (between two legs of the hairpins, over a cutting): not the turf drawn out down them but a face of soil and
         andesite in five rows, each point a little out of line, so its facets catch the light; turf hangs over the top edge, moss in the seams. How far
         a sample's strip k is such a face: 0-1 (its points out of line by as much, so the strips beside it meet it without a gap) */
      const faceA = (q, k) => { const dy = Math.abs(q[k + 1][1] - q[k][1]); return dy > 1.1 * (q[k + 1][0] - q[k][0]) ? clamp((dy - 0.7) / 0.9, 0, 1) : 0; };
      const hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
      const faceP = (i, side, q, cc, k, r, amp) => { const t = r / 5; let o = lerp(q[k][0], q[k + 1][0], t); const y = lerp(q[k][1], q[k + 1][1], t), out = q[k + 1][1] < q[k][1];
        if (amp > 0 && t > 0 && t < 1) { const e = amp * (0.06 + 0.5 * hsh(i * 2 + (side > 0 ? 1 : 0), r + k * 7)), o1 = out ? o + e : Math.max(q[2][0] - 0.15, o - e * 0.7), nr = vrNear(T.px[i] + T.nx[i] * side * o1, T.pz[i] + T.nz[i] * side * o1); if (nr.i < 0 || nr.dd >= 0.3) o = o1; }
        const p = Pt(i, side * o, y), P = API.VR, dt = out ? y - q[k][1] : y - q[k + 1][1], v = sstep(0.36, 0.62, P.n7(p[0] * 2.1 + p[1] * 1.3, p[2] * 2.1 - p[1])), u = 0.78 + 0.44 * hsh(i * 3 + side, r * 5 + k), mo = sstep(0.5, 0.78, P.n5(p[0] * 1.6 + p[1] * 1.7, p[2] * 1.6));
        const c = mulC(mixC([0.46, 0.44, 0.41], [0.56, 0.56, 0.56], v), u); const e = mixC(c, HKS ? [0.31, 0.45, 0.17] : [0.5, 0.42, 0.22], Math.min(0.9, mo * 0.6 + sstep(-0.3 - 1.5 * hsh(i * 5 + side, 3), 0, dt))); return [p, t > 0 && t < 1 ? e : mixC(e, cc[t ? k + 1 : k], 0.6)]; };
      const faceQ = (gk, i, j, side, qi, qj, ci, cj, k, ai, aj) => { const m = side * ((qi[k][0] + qi[k + 1][0]) / 2 + (qi[k + 1][1] < qi[k][1] ? -6 : 6)), ins = Pt(i, m, Math.min(qi[k][1], qi[k + 1][1]) - 3);
        let A = faceP(i, side, qi, ci, k, 0, ai), B = faceP(j, side, qj, cj, k, 0, aj);
        for (let r = 1; r <= 5; r++) { const C = faceP(j, side, qj, cj, k, r, aj), D = faceP(i, side, qi, ci, k, r, ai); gk.quadO(A[0], B[0], C[0], D[0], A[1], ins, [wuv(A[0]), wuv(B[0]), wuv(C[0]), wuv(D[0])], [A[1], B[1], C[1], D[1]]); A = D; B = C; } };
      for (let c0 = 0; c0 < N; c0 += 60) {
        if (c0 && (c0 / 60) % Math.ceil(N / 60 / 4) === 0) yield;   // (krog 6: the road chunks over a few frames)
        const gr = new GB(true), gl = new GB(), gs = new GB(true), gv = new GB(true), gk = new GB(true), cE = Math.min(c0 + 60, N);
        for (let i = c0; i < cE; i++) {
          const j = W(i + 1), v0 = i * ds / tileL, v1 = (i + 1) * ds / tileL;   // (the lap closes: the last sample joins the first)
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          const ln = SC ? [] : [[w - 0.45, w - 0.3], [-(w - 0.3), -(w - 0.45)]];   // (the edge lines; with the side roads below, by the runs between the mouths)
          if (Math.floor(i / 2) % 4 < 2) ln.push([-0.07, 0.07]);   // (between the lanes: 4 m dashes, 4 m gaps)
          for (const [o0, o1] of ln) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [wht, wht, wht, wht]);
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j], uv = (o, v) => [(side * o + w) / tileL, v];
            const br = onBr[i] && onBr[j], wk = onWalk[si][i] && onWalk[si][j] ? onWalk[si][i] : 0, mouth = SC && ((SC.rez[si][i] | SC.rez[si][j]) & 1), walk = wk && !mouth, town = br || (pvd(i, si) && pvd(j, si)), nf = br ? 2 : 0, ti = walk ? walkT(qi) : 0, tj = walk ? walkT(qj) : 0;   // (nf: the strips of deck; ti, tj: the pavement's share of the first strip)
            const ei = edgeC(i, si), ej = edgeC(j, si), ft = wk === 2 ? WALKB : WALKA;
            gs.quadUp(Pt(i, side * w, 0.012), Pt(i, side * (w + sw), -0.02), Pt(j, side * (w + sw), -0.02), Pt(j, side * w, 0.012), [ei, ei, ej, ej], [uv(w, v0), uv(w + sw, v0), uv(w + sw, v1), uv(w, v1)]);
            if (wk && !mouth) gs.quadUp(Pt(i, side * (w + sw - 0.17), 0.028), Pt(i, side * (w + sw + 0.02), 0.028), Pt(j, side * (w + sw + 0.02), 0.028), Pt(j, side * (w + sw - 0.17), 0.028), [KERB, KERB, KERB, KERB], [uv(w + sw - 0.17, v0), uv(w + sw + 0.02, v0), uv(w + sw + 0.02, v1), uv(w + sw - 0.17, v1)]);
            for (let k = 0; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (k < 1 && (walk || town)) {   // (the pavement with its own width, then the paved ground of the town, elsewhere the bare or grown one)
                const A0 = L3(a, b, ti), D0 = L3(d, c, tj), oi = lerp(qi[0][0], qi[1][0], ti), oj = lerp(qj[0][0], qj[1][0], tj);
                if (walk) gs.quadUp(a, A0, D0, d, [ft, ft, ft, ft], [uv(qi[0][0], v0), uv(oi, v0), uv(oj, v1), uv(qj[0][0], v1)]);
                if (ti >= 1 && tj >= 1) continue;
                if (town) { const ui = lerp(ti, 1, br ? 1 : pvS[si][i]), uj = lerp(tj, 1, br ? 1 : pvS[si][j]), B0 = L3(a, b, ui), C0 = L3(d, c, uj), ri = lerp(qi[0][0], qi[1][0], ui), rj = lerp(qj[0][0], qj[1][0], uj), n = Math.max(1, Math.min(4, Math.round((ri - oi) / 2.2)));
                  for (let q = 0; q < n; q++) { const t0 = q / n, t1 = (q + 1) / n, A = L3(A0, B0, t0), B = L3(A0, B0, t1), C = L3(D0, C0, t1), D = L3(D0, C0, t0); gs.quadUp(A, B, C, D, [yc(A, i), yc(B, i), yc(C, j), yc(D, j)], [uv(lerp(oi, ri, t0), v0), uv(lerp(oi, ri, t1), v0), uv(lerp(oj, rj, t1), v1), uv(lerp(oj, rj, t0), v1)]); }
                  if (!br) rob(gs, a, b, c, d, ui, uj, qi, qj, v0, v1, uv);
                  if (ui < 1 || uj < 1) verge(gv, B0, b, c, C0, i, j, si, ci[1], cj[1], !br); }
                else { rob(gs, a, b, c, d, ti, tj, qi, qj, v0, v1, uv); verge(gv, A0, b, c, D0, i, j, si, ci[1], cj[1], true); } }
              else if (k < 1 && !br) verge(gv, a, b, c, d, i, j, si, ci[1], cj[1]);
              else if (k < nf) gs.quadUp(a, b, c, d, [DECKE, DECKE, DECKE, DECKE], [uv(qi[k][0], v0), uv(qi[k + 1][0], v0), uv(qj[k + 1][0], v1), uv(qj[k][0], v1)]);
              else { const ai = k > 1 && !br ? faceA(qi, k) : 0, aj = k > 1 && !br ? faceA(qj, k) : 0; if (ai + aj > 0) faceQ(gk, i, j, side, qi, qj, ci, cj, k, ai, aj); else gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); } }
          }
        }
        // (the joint at each end of the bridges over 20 m: a dark steel comb between two strips of concrete, right across, as wide on the outside of a bend as on its inside)
        for (let i = c0; i < cE; i++) if (onBr[i] !== onBr[W(i + 1)] && onBr[W(onBr[i] ? i - Math.ceil(18 / ds) : i + 1 + Math.ceil(18 / ds))]) {
          const O = [-T.bl[i] + 0.45, -w - sw, -w, w, w + sw, T.br[i] - 0.45], X = O.map((o) => { const a = PtF(i, o, 0), b = PtF(i + 1, o, 0); return 1 / Math.max(0.5, Math.hypot(b[0] - a[0], b[2] - a[2])); });
          for (const [f0, f1, c] of [[-0.17, -0.05, [0.5, 0.5, 0.48]], [-0.05, 0.05, [0.13, 0.13, 0.14]], [0.05, 0.17, [0.5, 0.5, 0.48]]])
            for (let k = 0; k < 5; k++) { const y0 = k > 1 ? 0.044 : 0.012, y1 = k > 0 && k < 4 ? 0.044 : 0.012; gl.quadUp(PtF(i + 0.5 + f0 * X[k], O[k], y0), PtF(i + 0.5 + f0 * X[k + 1], O[k + 1], y1), PtF(i + 0.5 + f1 * X[k + 1], O[k + 1], y1), PtF(i + 0.5 + f1 * X[k], O[k], y0), [c, c, c, c]); }
        }
        if (SC) for (const [si, o0, o1] of [[1, w - 0.45, w - 0.3], [0, -(w - 0.3), -(w - 0.45)]]) for (const run of SC.tek(si, 2, c0, cE)) for (let k = 0; k + 1 < run.length; k++) gl.quadUp(PtF(run[k], o0, 0.036), PtF(run[k], o1, 0.036), PtF(run[k + 1], o1, 0.036), PtF(run[k + 1], o0, 0.036), [wht, wht, wht, wht]);
        if (SL) SL.tla(gv, vp, c0, cE);
        addM(gr, aMat); addM(gl, lMat); addM(gs, zMat); addM(gv, gMat);
        const mk = addM(gk, tMat); if (mk) mk.geometry.setAttribute('steep', new THREE.BufferAttribute(new Float32Array(mk.geometry.attributes.position.count).fill(1), 1));
      }
      // the side roads' verges (each blends into the ground) and their asphalt, ~512 m to a mesh
      if (SC) { for (let b0 = 0; b0 < N; b0 += 256) { const gb = new RB(true); SC.robovi(gb, b0, Math.min(b0 + 256, N), hkGCol); addM(gb, gMat); } const sM = aMat.clone(); for (const g of SC.asfalt(RB, hkGCol)) { const m = addM(g, sM); if (m) m.userData.stranska = 1; } }
      // the chequered start and finish line
      const gq = new GB(true), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];
      { const a = atSf(sStart - 0.8, -w), b = atSf(sStart - 0.8, w), c = atSf(sStart + 0.8, w), d = atSf(sStart + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    yield;
    const scen = new Chunks(110);
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.86, 0.14, 0.12], [0.96, 0.82, 0.2], [0.16, 0.36, 0.78], [0.95, 0.95, 0.95], [0.2, 0.6, 0.3], [1, 0.55, 0.1], [0.12, 0.14, 0.2], [0.55, 0.3, 0.6]];
    const CR = crowdCtx({ gH: vrGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: (x, z) => vrWater(x, z).e > -2 });
    const wires = [];   // the utility poles' and the overhead line's wires: segments [x, y, z, x, y, z] (one LineSegments)
    const sag = (a, b, s, n) => { let pr = a; for (let k = 1; k <= n; k++) { const f = k / n, p = [lerp(a[0], b[0], f), lerp(a[1], b[1], f) - s * 4 * f * (1 - f), lerp(a[2], b[2], f)]; wires.push(pr[0], pr[1], pr[2], p[0], p[1], p[2]); pr = p; } };

    /* ---- the start in Yumoto: a gantry over the road on the line (steel posts, a truss beam, a chequered band), pennants on poles along the road
       either side of it ---- */
    {
      const TB = World.table ? World.table.on(out, T, { at: vergeAt, ground: vrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
      const i = T.idx(sStart), g = scen.get(T.px[i], T.pz[i]), steel = [0.78, 0.79, 0.8], dark = [0.12, 0.12, 0.13], hd = T.hd[i];
      const P2 = (o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o], bl = T.bl[i] + 0.6, br = T.br[i] + 0.6;
      for (const o of [-bl, br]) { const p = P2(o, 0); const y0 = vrGround(p[0], p[2]); if (!TB) box(g, p[0], Math.min(y0, T.hy[i]) - 0.5, p[2], 0.45, 7.4 + T.hy[i] - Math.min(y0, T.hy[i]), 0.45, hd, steel); exclPush(p[0], p[2], 1.5); }
      if (TB) TB.frame(0, i);
      else {
        const a = P2(-bl, 6.2), b = P2(br, 6.2), span = bl + br, c = Math.cos(hd + Math.PI / 2), s = Math.sin(hd + Math.PI / 2);
        box(g, (a[0] + b[0]) / 2, 6.2 + T.hy[i], (a[2] + b[2]) / 2, span, 0.9, 0.5, hd + Math.PI / 2, steel);
        for (let k = 0; k < 16; k++) { const f = (k + 0.5) / 16 - 0.5; box(g, (a[0] + b[0]) / 2 + c * f * span, 5.0 + T.hy[i] + (k % 2 ? 0 : 0.6), (a[2] + b[2]) / 2 + s * f * span, span / 16, 0.6, 0.12, hd + Math.PI / 2, k % 2 ? dark : [0.96, 0.96, 0.95]);
          box(g, (a[0] + b[0]) / 2 + c * f * span, 5.0 + T.hy[i] + (k % 2 ? 0.6 : 0), (a[2] + b[2]) / 2 + s * f * span, span / 16, 0.6, 0.12, hd + Math.PI / 2, k % 2 ? [0.96, 0.96, 0.95] : dark); }
      }
    }
    for (let s = sStart - 60; s < sStart + 50; s += 10) for (const side of [-1, 1]) { const [px, pz, ii] = onSide(s, side, 1.3);
      const gp = scen.get(px, pz), py = vrGround(px, pz), col = fans[Math.floor(rpHash(Math.round(s), side + 3) * fans.length)]; cyl(gp, px, py - 0.2, pz, 0.05, 5.2, 4, [0.9, 0.9, 0.92]);
      box(gp, px + T.tx[ii] * 0.45, py + 4.2, pz + T.tz[ii] * 0.45, 0.9, 1.6, 0.04, T.hd[ii], col); exclPush(px, pz, 1.2); }

    /* ---- concrete parapets on the bridges, white guardrails where the ground falls away beside the road and round the outside of the tighter
       bends; a delineator post every ~50 m where there is neither ---- */
    let nRail = 0;
    yield;
    {
      const need = [new Uint8Array(N), new Uint8Array(N)], blok = new Uint8Array(N);
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let n = -8; n <= (c.i1 - c.i0 + N) % N + 8; n++) need[sd][W(c.i0 + n)] = 1; }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i], si = side > 0 ? 1 : 0, gA = (d) => { const o = side * (bar + d); return vrGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]; };
        for (const d of [4, 8, 13, 19, 26]) if (gA(d) < -(d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[si][i] = 1; need[si][W(i + 1)] = 1; break; } }
      const white = [0.92, 0.92, 0.9], whiteB = [0.72, 0.72, 0.7], whiteD = [0.74, 0.74, 0.73], postC = [0.86, 0.86, 0.84];
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, nd = need[si], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (onBr[i]) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }   // close short gaps
        const open = SC ? SC.rez[si] : null; if (open) for (let i = 0; i < N; i++) if (open[i] & 1) nd[i] = 0;   // open across the side roads' mouths
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 8) for (let k = i; k < j; k++) nd[k] = 0; i = j; }   // drop tiny bits
        if (HW && HW[si].some((v, i) => nd[i] && hOn(i, si))) {   // (def.hillAt: no rail on a hill, nor a stub under 6 samples left beside it)
          for (let i = 0; i < N; i++) if (hOn(i, si)) nd[i] = 0;
          for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6 && ((i > 0 && hOn(i - 1, si)) || (j < N && hOn(j, si)))) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        }
        // the user's decision of 31. 12. 2026 (882 A), metres after the start line: plain concrete blocks on the left, the rail longer on the right
        const free = (i) => !onBr[i] && !(open && open[i] & 1) && !hOn(i, si);
        if (si) { for (let i = T.idx(T.startS + 25806); i <= T.idx(T.startS + 25820); i++) if (free(i)) nd[i] = 1; }
        else for (let i = T.idx(T.startS + 42); i <= T.idx(T.startS + 68); i++) if (free(i) && !nd[i]) blok[i] = 1;
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N; i++) {
          const j = W(i + 1), g = scen.get(T.px[i], T.pz[i]);
          if (onBr[i] && onBr[j] && !(open && open[i] & 1)) {   // a bridge: a concrete parapet
            const a = Q(i, -0.1, -0.05), b = Q(j, -0.1, -0.05), c = Q(j, 0.95, -0.05), d = Q(i, 0.95, -0.05), a2 = Q(i, -0.1, 0.4), b2 = Q(j, -0.1, 0.4), c2 = Q(j, 0.95, 0.4), d2 = Q(i, 0.95, 0.4), inn = Q(i, 0.4, 0.18);
            g.quadO(a, b, c, d, [0.7, 0.69, 0.66], inn); g.quadO(a2, b2, c2, d2, [0.6, 0.59, 0.56], inn); g.quadO(d, c, c2, d2, [0.78, 0.77, 0.74], inn);
          } else if (nd[i] && nd[j]) {   // the white W-beam guardrail
            // (the roadside type Gr-C-4E: a 350 mm beam pressed into two waves on round 114 mm posts every 4 m)
            const F = [[0, 0.8], [-0.07, 0.715], [0, 0.625], [-0.07, 0.535], [0, 0.45]], ins = Q(i, 0.6, 3), ino = Q(i, 0.6, -3);
            for (let k = 0; k < 4; k++) g.quadO(Q(i, F[k][1], F[k][0]), Q(j, F[k][1], F[k][0]), Q(j, F[k + 1][1], F[k + 1][0]), Q(i, F[k + 1][1], F[k + 1][0]), k % 2 ? whiteD : white, ins);
            g.quadO(Q(i, 0.45), Q(j, 0.45), Q(j, 0.8), Q(i, 0.8), whiteB, ino);
            if (i % 2 === 0) { const p = Q(i, -0.35, 0.14); cyl(g, p[0], p[1], p[2], 0.057, 1.13, 6, postC); }
          } else if (!si && blok[i]) {   // the concrete blocks: one a sample, each its own shade, a gap between two
            if (blok[j]) { const c0 = 0.6 + 0.07 * rpHash(i, 1877), col = [c0, c0 * 0.985, c0 * 0.95], sideC = col.map(v => v * 0.86), V = (f, y, e) => { const p = Q(i, y, e), q = Q(j, y, e); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]; };
              const mid = V(0.5, 0.3, 0.2); for (const e of [-0.05, 0.45]) g.quadO(V(0.03, -0.15, e), V(0.97, -0.15, e), V(0.97, 0.8, e), V(0.03, 0.8, e), e < 0 ? col : sideC, mid);
              g.quadO(V(0.03, 0.8, -0.05), V(0.97, 0.8, -0.05), V(0.97, 0.8, 0.45), V(0.03, 0.8, 0.45), col.map(v => v * 1.08), mid);
              for (const f of [0.03, 0.97]) g.quadO(V(f, -0.15, -0.05), V(f, -0.15, 0.45), V(f, 0.8, 0.45), V(f, 0.8, -0.05), sideC, mid); }
          } else if (!onBr[i] && i % 25 === 0 && !(open && open[i] & 1) && !hOn(i, si)) {   // a delineator post (none in a mouth, none on a hill)
            const o = side * (bar[i] + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], gp = scen.get(p[0], p[2]);
            box(gp, p[0], p[1] - 0.2, p[2], 0.13, 1.2, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(gp, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.9, 0.5, 0.1], null, true);
          }
        }
      }
      out.barKind = (i, side) => (onBr[i] || (side < 0 && blok[i]) ? 1 : need[side > 0 ? 1 : 0][i] ? 0 : -1);   // (Render: what stands on the barrier line at sample i: 1 a bridge's concrete parapet or the concrete blocks, 0 the white W-beam, -1 nothing)
      if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    }

    /* ---- the buildings (HK_DATA.bld, OpenStreetMap's within 60 m): each moved back off the road where it stood inside the barrier line (its side
       towards the road cut back; dropped when too little of it is left). How they look (walls with windows, doors and shutter boxes, roofs with
       eaves of tiles or sheet metal, hotel floors with balconies, shop fronts) is drawn by API.hkHisa in js/world-hakone-dodelava.js, on one
       sheet of facades of the track's own ---- */
    const fac = new Chunks(110, true), FT = API.hkFasade(); hkAniso(FT.tex);
    let nBld = 0;
    const bldAt = new Map();   // (the houses' hash for the utility poles: 20 m cells -> count)
    if (D) {
      const B = D.bld, late = [], put = [], nB = B.length / 7;
      // (the largest rectangle of a footprint, along its sides, clear of the barrier line by 1.2 m, of the side roads by 0.5 m, of the railway, the
      // water and the other houses: [x, z, length, width], or null when less than a quarter of it is left. For the buildings the shift below cannot
      // place: it asks only the road beside the footprint's middle, so on a bend a long one's corner stayed over the barrier and the whole building
      // was left out, the biggest hotels and stations first, 24. 12. 2026)
      const inHouse = (x, z) => { const Lq = rects.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (Lq) for (const e of Lq) { const dx = x - e.x, dz = z - e.z; if (Math.abs(dx * e.c + dz * e.s) < e.hl - 1.3 && Math.abs(-dx * e.s + dz * e.c) < e.hw - 1.3) return true; } return false; };
      const fit = (x, z, Lb, Wb, a) => {
        const ca = Math.cos(a), sa = Math.sin(a), nu = Math.min(48, Math.ceil(Lb / 1.2)), nv = Math.min(48, Math.ceil(Wb / 1.2)), du = Lb / nu, dv = Wb / nv, run = new Int16Array(nv + 1);
        let best = null, area = 0;
        for (let iu = 0; iu <= nu; iu++) {
          for (let iv = 0; iv <= nv; iv++) { const u = iu * du - Lb / 2, v = iv * dv - Wb / 2, px = x + ca * u - sa * v, pz = z + sa * u + ca * v, q = vrNear(px, pz);
            run[iv] = (q.i >= 0 && q.dd < 1.2) || (SC && naCesti(px, pz, 0.5)) || hkRailD(px, pz) < 3.2 || vrWater(px, pz).e > -1 || inHouse(px, pz) ? 0 : run[iv] + 1; }
          for (let v0 = 0; v0 < nv; v0++) for (let v1 = v0, m = 1e4; v1 <= nv; v1++) { m = Math.min(m, run[v1]); if (m < 2) break; const A = (v1 - v0) * dv * (m - 1) * du; if (A > area) { area = A; best = [iu - m + 1, iu, v0, v1]; } }
        }
        if (!best || area < Math.max(24, Lb * Wb * 0.25)) return null;
        const u = (best[0] + best[1]) / 2 * du - Lb / 2, v = (best[2] + best[3]) / 2 * dv - Wb / 2, l = (best[1] - best[0]) * du, w = (best[3] - best[2]) * dv;
        return l < 4 || w < 4 ? null : [x + ca * u - sa * v, z + sa * u + ca * v, l, w];
      };
      for (let q = 0; q < nB + late.length; q++) {
        const again = q >= nB, k = again ? late[q - nB] : q * 7;
        let x = B[k] / 10, z = B[k + 1] / 10, Lb = B[k + 2] / 10, Wb = B[k + 3] / 10; const a = B[k + 4] / 1000, kind = B[k + 6], hr = rng(B[k] * 31 + B[k + 1] * 17);
        let hb = B[k + 5] / 10;
        if (Math.hypot(x + 735, z - 113.8) < 3) continue;   // (36 m tall in the data; by its place and length the rock-fall gallery, js/world-hakone-dodelava.js draws it)
        if (Lb < 2.5 || Wb < 2) continue;
        const ca = Math.cos(a), sa = Math.sin(a), corners = () => [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([u, v]) => [x + ca * u - sa * v, z + sa * u + ca * v]);
        if (again) { const f = fit(x, z, Lb, Wb, a); if (!f) continue; [x, z, Lb, Wb] = f; }
        // off the road: the side towards the nearest road sample moved back to 1.2 m past the barrier line
        let nn = vrNear(x, z);
        if (nn.i >= 0 && !again) {
          const i = nn.i, sd = Math.sign(nn.lat) || 1, nx = T.nx[i] * sd, nz = T.nz[i] * sd, bar = (sd > 0 ? T.br[i] : T.bl[i]) + 1.2;
          let mn = 1e9; for (const [cx, cz] of corners()) mn = Math.min(mn, (cx - T.px[i]) * nx + (cz - T.pz[i]) * nz);
          if (mn < bar) {   // (cut back by up to 40 % of its depth, the rest of the way moved back: the street's front row stays, a little deeper in)
            const sh = bar - mn, au = Math.abs(ca * nx + sa * nz), av = Math.abs(-sa * nx + ca * nz);
            if (au >= av) { const du = sh / Math.max(0.3, au), cutL = Math.min(du, Lb * 0.4); Lb -= cutL; const mv = cutL / 2 + (du - cutL), sg = Math.sign(ca * nx + sa * nz); x += ca * sg * mv; z += sa * sg * mv; }
            else { const dv = sh / Math.max(0.3, av), cutW = Math.min(dv, Wb * 0.4); Wb -= cutW; const mv = cutW / 2 + (dv - cutW), sg = Math.sign(-sa * nx + ca * nz); x += -sa * sg * mv; z += ca * sg * mv; }
            if (sh > 6) hb = Math.min(hb || 7, 7.5);   // (a slice of a tall block, pushed far back: no tower)
          }
          if (Lb < 3 || Wb < 2.5) continue;
        }
        let bad = false, y0 = 1e9, y1 = -1e9;
        for (const [cx, cz] of corners().concat([[x, z]])) { const q = vrNear(cx, cz); if (q.i >= 0 && q.dd < 0.9) bad = true; const gy = vrGround(cx, cz); y0 = Math.min(y0, gy); y1 = Math.max(y1, gy); }
        if (HKV) for (const [cx, cz] of corners().concat([[x, z]])) { const v = hkBed(cx, cz); if (v && v.e < 1) bad = true; }   // (none in the river's bed)
        if (bad || vrWater(x, z).e > -1) { if (!again) late.push(k); continue; }
        if (SC) { const nu = Math.max(2, Math.ceil(Lb / 2.5)), nv = Math.max(2, Math.ceil(Wb / 2.5)); let on = false;   // (none on a side road: a house moved back off the main road onto one, or one that comes within 0.5 m of its strip, is dropped)
          for (let iu = 0; iu <= nu && !on; iu++) for (let iv = 0; iv <= nv && !on; iv++) { const u = (iu / nu - 0.5) * Lb, v = (iv / nv - 0.5) * Wb; on = naCesti(x + ca * u - sa * v, z + sa * u + ca * v, 0.5); }
          if (on) { if (!again) late.push(k); continue; } }
        let ang = a; if (Lb < Wb) { const t = Lb; Lb = Wb; Wb = t; ang += Math.PI / 2; }   // (cut back across its length: the long side is the other one now)
        nBld++; put.push([x, z, Lb, Wb, ang, hb, kind, y0, y1, hr, B[k + 5] / 10]); rectPush(x, z, Lb, Wb, ang); CR.block(x, z, Lb, Wb, ang); out.bldBoxes.push([x, z, Lb, Wb, ang]); out.bldKind.push(kind);
        { const key = Math.floor(x / 20) * 65536 + Math.floor(z / 20); bldAt.set(key, (bldAt.get(key) || 0) + 1); }
      }
      // (one whose middle lies in a larger one at least as high is a part of it: not drawn, its roof would come out of the other's)
      const large = put.filter((b) => b[2] * b[3] > 90 && b[6] !== 4);
      for (const b of put) {
        const [x, z, Lb, Wb, ang, hb, kind, y0, y1, hr] = b, ca2 = Math.cos(ang), sa2 = Math.sin(ang);
        if (large.some((g) => { if (g === b || g[2] * g[3] < Lb * Wb * 1.5 || (b[10] || 7) > (g[10] || 9) + 1.5) return false; const dx = x - g[0], dz = z - g[1], c = Math.cos(g[4]), s = Math.sin(g[4]); return Math.abs(dx * c + dz * s) < g[2] / 2 && Math.abs(dz * c - dx * s) < g[3] / 2; })) { out.bldIn = (out.bldIn || 0) + 1; continue; }
        // its front looks at the road: the side the nearest road sample lies beyond; `room` = how far that side stays behind the barrier line
        const ns = vrNear(x, z), ni = ns.i, rx = ni < 0 ? 0 : T.px[ni] - x, rz = ni < 0 ? 0 : T.pz[ni] - z, ru = (rx * ca2 + rz * sa2) / Lb, rv = ni < 0 ? 1 : (-rx * sa2 + rz * ca2) / Wb;
        const front = Math.abs(ru) > Math.abs(rv) ? (ru > 0 ? 2 : 3) : rv > 0 ? 0 : 1;
        const onF = (e) => { const u = front === 2 ? Lb / 2 : front === 3 ? -Lb / 2 : e * Lb / 2, v = front === 0 ? Wb / 2 : front === 1 ? -Wb / 2 : e * Wb / 2; return [x + ca2 * u - sa2 * v, z + sa2 * u + ca2 * v]; };
        let room = 9; for (const e of [-1, 0, 1]) { const p = onF(e), n = vrNear(p[0], p[1]); if (n.i >= 0) room = Math.min(room, n.dd); }
        const fm = onF(0), H = API.hkHisa(fac.get(x, z), FT, { x, z, L: Lb, W: Wb, a: ang, hb, kind, y0, y1, hr, front, room, yf: vrGround(fm[0], fm[1]), shop: kind === 0 && API.hkLokal(x, z, Lb, Wb, ang) });
        out.bldY.push([y0, y1, H.yb, H.blk ? 1 : 0, kind]);
      }
    }

    /* ---- the utility poles along the road through the villages (where houses stand beside it): grey concrete poles every ~34 m on one side, a
       cross arm, now and then a transformer, the wires sagging from pole to pole ---- */
    let nPoles = 0;
    yield;
    {
      const town = (x, z) => { let n = 0; const i0 = Math.floor(x / 20), j0 = Math.floor(z / 20); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) n += bldAt.get(i * 65536 + j) || 0; return n; };
      const pc = [0.66, 0.66, 0.64];
      for (const side of [-1, 1]) {
        let prev = null;
        for (let s = 3 + (side > 0 ? 0 : 17); s < L; s += 34) {
          const [px, pz, i] = onSide(s, side, 0.9);
          if (onBr[i] || town(px, pz) < 3 || town(...onSide(s, -side, 0.9)) > town(px, pz) + 2 || vrNear(px, pz).dd < 0.6 || excluded(px, pz, 1) || inRect(px, pz)) { prev = null; continue; }
          if (excluded(px, pz)) { exclPush(px, pz, 1.2); prev = null; continue; }   // (on a side road)
          const y = vrGround(px, pz), g = scen.get(px, pz), hd = T.hd[i], top = y + 10.5;
          cyl(g, px, y - 0.3, pz, 0.17, 10.8, 6, pc, null, 0.13);
          box(g, px, top - 0.9, pz, 0.14, 0.14, 1.9, hd, [0.5, 0.5, 0.5]);
          if (rpHash(Math.round(s), side) < 0.25) cyl(g, px - T.nx[i] * side * 0.45, top - 3.4, pz - T.nz[i] * side * 0.45, 0.32, 1.2, 6, [0.6, 0.61, 0.62], [0.5, 0.5, 0.5]);
          exclPush(px, pz, 1.2); hold(px, pz, 0.2); nPoles++;
          const tips = [-0.8, 0, 0.8].map(u => [px - Math.sin(hd) * u, top - 0.8, pz + Math.cos(hd) * u]);   // (along the cross arm, across the road)
          tips.push([px, top - 4.2, pz]);
          if (prev && s - prev.s < 40) for (let k = 0; k < 4; k++) sag(prev.tips[k], tips[k], k === 3 ? 0.5 : 0.7, 4);
          prev = { s, tips };
        }
      }
    }
    let nStb = 0; if (SC) { nStb = SC.predmeti((x, z) => scen.get(x, z)); out.stebricki = SC.stebricki; }   // the rows of orange posts and the stop lines

    /* ---- the mountain railway: on the ground its bed of ballast between low shoulders, two rails, on its bridges a steel deck on girders (a
       truss on the Deyama bridge) and concrete piers; the overhead line's steel masts every ~40 m with their arms over the track, the wires;
       the tunnels' portals; the level crossing (the rails across the road, its gates and signals each side); the stations' platforms with a
       shelter; hydrangeas along the line, in flower in early summer ---- */
    const gaps = [];   // (the pieces left out: [m past the start line, length]; tests/browser/hakone.test.mjs)
    let nHyd = 0, nCross = 0, nRailM = 0, nRailWall = 0, nStop = 0, nPortal = 0;
    yield;
    // the plants: one material of leaves (hkLeafTex), their shadows cut out like them
    const leafT = hkLeafTex(); out.ownTex.push(leafT, RKT.tex);
    /* (1. 1. 2027) js/render-svetloba.js lifts every surface darker than its FLOOR to it, point by point: the needles' darks and lights lay under it whole and a cedar came out in one
       flat green. The leaves' own floor is some 0.45 of that (its fourth power 0.04): the gaps in a crown stay dark, not black; on NIZKA there is none, so the colours are the same there */
    const podT = hkPodTex(), podM = new THREE.MeshLambertMaterial({ map: podT, vertexColors: true, alphaTest: HKAT, side: THREE.DoubleSide }); out.ownTex.push(podT); podM.customProgramCacheKey = () => 'hkPodrast';
    podM.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute vec2 aKos;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n  vUv += aKos;'); sh.fragmentShader = sh.fragmentShader.replace('svQ * svQ + uSvF', 'svQ * svQ + uSvF * 0.04'); };
    const POD = hkPods(root, podM), PODC = HKS ? [[0.64, 0.73, 0.36], [0.57, 0.7, 0.38], [0.74, 0.77, 0.4], [0.59, 0.72, 0.38]] : [[0.78, 0.6, 0.32], [0.6, 0.69, 0.42], [0.84, 0.74, 0.46], [0.72, 0.66, 0.36]];   // (fern, sasa, grass, round leaves; in autumn the ferns rust, the grass turns to straw, the sasa stays green)
    const podH = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };   // (a plant's own numbers from its place: the packages' random draws stay in step)
    const pod = (k, x, y, z, w, h, a, gx, gz, col) => { const c = col || PODC[k & 3], q = 0.84 + podH(x, z, 1) * 0.32, e = (podH(x, z, 2) - 0.5) * 0.12; POD.put(k, x, y, z, w, h, a, gx, gz, [c[0] * q * (1 + e), c[1] * q, c[2] * q * (1 - e)]); };
    const podG = (k, x, y, z, w, h, a, col) => pod(k, x, y, z, w, h, a, clamp((vrGround(x + 0.6, z) - y) / 0.6, -1.2, 1.2), clamp((vrGround(x, z + 0.6) - y) / 0.6, -1.2, 1.2), col);
    // (which plant grows at a place: in colonies some ten metres across; in the woods ferns, sasa and butterbur, on the open ground grass and weeds)
    const podK = (x, z, wood) => { const P = API.VR, n = P.n6(x * 0.23 + 7, z * 0.23 - 11) * 0.7 + P.n3(x * 0.6, z * 0.6) * 0.3, r = podH(x, z, 3); if (r < 0.14) return 3; return wood ? (n < 0.47 ? 0 : n < 0.6 || r < 0.6 ? 1 : 2) : n < 0.36 ? 0 : n < 0.42 ? 3 : 2; };
    const leafS = HKS;   // (autumn and winter: more light in the crowns' shade, the leaves are thinner and the sun lower)
    const leafMk = () => { const m = ouCutMat(new THREE.MeshLambertMaterial({ map: leafT, vertexColors: true, alphaTest: HKAT, side: THREE.DoubleSide }), cut), f = m.onBeforeCompile; m.customProgramCacheKey = () => 'ouCut|hkList' + (leafS ? '' : '|j');
      m.onBeforeCompile = (sh, rr) => { f.call(m, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('svQ * svQ + uSvF', 'svQ * svQ + uSvF * ' + (leafS ? '0.04' : '0.3'));
        sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#if defined( USE_COLOR ) && defined( USE_INSTANCING_COLOR )\n  if ( color.r < 0.45 && color.g < color.r * 1.06 && color.b > color.r * 0.6 ) vColor.xyz = color.xyz * min( dot( instanceColor.xyz, vec3( 0.3333 ) ), 1.1 );\n#endif');   // (a trunk keeps its bark: the tint that turns a maple's scarlet to gold is for the leaves; a hydrangea's pale heads are no bark and take its colour)
      }; return m; }, leafB = leafMk(), leafM = leafMk(), leafD = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafT, alphaTest: HKAT });
    leafM.side = THREE.FrontSide;   // (the crowns' cards lie on their lobes and face outwards: the far side's backs are hidden, so they are not drawn, nor the hydrangeas'; leafB: bamboo and sasa, seen from both sides)
    const leafF = leafMk(); leafF.side = THREE.FrontSide; const hyd = new IChunks(hkPlantGeo(4), leafF, 96);   // (a material of their own: out.treeMat is the trees')
    if (rail.length) {
      const bal = [0.42, 0.4, 0.38], balD = [0.34, 0.32, 0.3], top = [0.6, 0.6, 0.62], rust = [0.4, 0.3, 0.24], steel = [0.44, 0.47, 0.47], steelD = [0.3, 0.32, 0.32], conc = [0.68, 0.67, 0.64], mast = [0.5, 0.55, 0.52];
      // (a wall that holds the bed: concrete cast in lifts of ~1.2 m, its joints, form ties and stains from the facade sheet, darker to the foot, damp in runs down from its top and mossy where it stands in the earth; ha, hb: how far the ground lies below A, B)
      const damp = (P, h, H, c) => { const n = API.VR, w = sstep(0.46, 0.66, n.n6(P[0] * 2.4 + P[2] * 1.1, P[2] * 2.4 - P[0] * 1.1)) * (0.42 - 0.2 * h / H), m = Math.min(0.75, sstep(1.9, 0.1, H - h) * (0.35 + 0.6 * n.n5(P[0] * 1.8, P[2] * 1.8)) + w * 0.4); return [lerp(c[0] * (1 - w), 0.36, m), lerp(c[1] * (1 - w), 0.45, m), lerp(c[2] * (1 - w), 0.25, m)]; };
      const wallC = (A, B, ha, hb, ins, u0) => { const V = FT.v.C, u1 = u0 / 7.28, u2 = u1 + Math.hypot(B[0] - A[0], B[2] - A[2]) / 7.28, F = fac.get((A[0] + B[0]) / 2, (A[2] + B[2]) / 2), h0 = Math.max(ha, 0) + 0.3, h1 = Math.max(hb, 0) + 0.3, n = clamp(Math.round(Math.max(h0, h1) / 1.2), 1, 8);
        for (let r = 0; r < n; r++) { const s = r / n, t = (r + 1) / n, [c0, c1] = [s, t].map(e => [0.93 - 0.2 * e, 0.94 - 0.21 * e, 0.93 - 0.22 * e]); F.quadO([A[0], A[1] - h0 * s, A[2]], [B[0], B[1] - h1 * s, B[2]], [B[0], B[1] - h1 * t, B[2]], [A[0], A[1] - h0 * t, A[2]], c0, ins, [[u1, V[1]], [u2, V[1]], [u2, V[0]], [u1, V[0]]], [damp(A, h0 * s, h0, c0), damp(B, h1 * s, h1, c0), damp(B, h1 * t, h1, c1), damp(A, h0 * t, h0, c1)]); } };
      /* the Deyama bridge over the Hayakawa (1917): the one span OpenStreetMap maps as a truss (way 242460443, 60 m). A through truss of the double Warren kind
         (two sets of diagonals, no posts), painted deep green (docs/proge/hakone.md); its depth is an estimate (clear of the overhead line). The other
         bridges of the line are plain girders: their colour is not known, so a neutral grey */
      const TR = [-1566.5, -70.9, -1626.7, -73.8], trL = Math.hypot(TR[2] - TR[0], TR[3] - TR[1]), trU = [(TR[2] - TR[0]) / trL, (TR[3] - TR[1]) / trL];
      const inTruss = (x, z) => { const u = (x - TR[0]) * trU[0] + (z - TR[1]) * trU[1]; return u > -0.5 && u < trL + 0.5 && Math.abs((z - TR[1]) * trU[0] - (x - TR[0]) * trU[1]) < 5; };
      {
        const near = (x, z) => { let b = null, bd = 81; for (const q of rail) for (const p of q) if (p.g === 1) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = p; } } return b; }, A = near(TR[0], TR[1]), B = near(TR[2], TR[3]);
        if (A && B && A !== B) {
          const L = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, NP = 10, H = 6.9, W2 = 2.45, G = [0.2, 0.32, 0.235], GT = [0.29, 0.43, 0.33], GD = [0.11, 0.18, 0.13];
          const P = (k, o, y) => { const f = k / NP; return [lerp(A.x, B.x, f) - uz * o, lerp(A.y, B.y, f) + y, lerp(A.z, B.z, f) + ux * o]; };
          const bar3 = (a, b, nx, nz, w, h) => { const q = (p, u, v) => [p[0] + nx * u * w / 2, p[1] + v * h / 2, p[2] + nz * u * w / 2], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], g = scen.get(mid[0], mid[2]);
            for (const e of [-1, 1]) { g.quadO(q(a, e, -1), q(b, e, -1), q(b, e, 1), q(a, e, 1), G, mid); g.quadO(q(a, -1, e), q(b, -1, e), q(b, 1, e), q(a, 1, e), e > 0 ? GT : GD, mid); } };
          for (const o of [-W2, W2]) {
            for (let k = 0; k < NP; k++) {
              bar3(P(k, o, -0.55), P(k + 1, o, -0.55), -uz, ux, 0.44, 0.7); if (k > 0 && k < NP - 1) bar3(P(k, o, H), P(k + 1, o, H), -uz, ux, 0.44, 0.44);
              bar3(P(k, o, -0.4), P(k + 1, o, k === NP - 1 ? -0.4 : H), -uz, ux, k === 0 ? 0.44 : 0.2, k === 0 ? 0.55 : 0.38); if (k > 0) bar3(P(k, o, H), P(k + 1, o, -0.4), -uz, ux, k === NP - 1 ? 0.44 : 0.2, k === NP - 1 ? 0.55 : 0.38);
            }
          }
          for (let k = 0; k <= NP; k++) { bar3(P(k, -W2, -0.6), P(k, W2, -0.6), ux, uz, 0.3, 0.6); if (k > 0 && k < NP) bar3(P(k, -W2, H), P(k, W2, H), ux, uz, 0.26, 0.3); }   // (the floor beams, the struts over the train)
          for (let k = 1; k < NP - 1; k++) { bar3(P(k, k % 2 ? -W2 : W2, H), P(k + 1, k % 2 ? W2 : -W2, H), ux, uz, 0.16, 0.14); }
          for (const p of [A, B]) { const gy = vrGround(p.x, p.z), nq = vrNear(p.x, p.z); if (gy < p.y - 2 && !(nq.i >= 0 && nq.dd < 0.5)) box(scen.get(p.x, p.z), p.x, gy - 1, p.z, 2, p.y - 0.95 - gy + 1, 5.4, Math.atan2(uz, ux), conc); }   // (its two ends stand on piers)
          out.marks.dejama = { x0: A.x, z0: A.z, x1: B.x, z1: B.z, y: A.y, l: L };
        }
      }
      const HYD = su ? [[0.62, 0.7, 1], [0.76, 0.64, 0.96], [1, 0.74, 0.84], [0.68, 0.76, 1], [1, 1, 1]] : [[1, 1, 1]];
      const railNear = (x, z) => { const Lq = HKR.cells.get(Math.floor(x / 16) * 65536 + Math.floor(z / 16)); let b = 1e9; if (Lq) for (const s of Lq) { const ex = s[3] - s[0], ez = s[4] - s[1], t = clamp(((x - s[0]) * ex + (z - s[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1); b = Math.min(b, Math.hypot(s[0] + ex * t - x, s[1] + ez * t - z)); } return b; };
      // the platforms: a concrete slab at the height of the rails beside it, a shelter over its middle
      for (const pl of D.plat) {
        const pts = []; for (let k = 0; k + 1 < pl.length; k += 2) { const x = pl[k] / 10, z = pl[k + 1] / 10, v = railOff(x, z); pts.push(v ? [x + v[0], z + v[1]] : [x, z]); }   // (moved out with the lines beside it)
        if (pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.5) pts.pop();
        let cx = 0, cz = 0; for (const p of pts) { cx += p[0] / pts.length; cz += p[1] / pts.length; }
        let yr = null, bd = 1e9; for (const q of rail) for (const o of q) { const d = Math.hypot(o.x - cx, o.z - cz); if (d < bd) { bd = d; yr = o.y; } }
        if (yr == null || bd > 30 || vrDist(cx, cz) > 62) continue;
        const y = yr + 0.95, g = scen.get(cx, cz), pc = [0.74, 0.73, 0.7], in2 = [cx, y - 5, cz];
        for (let k = 0; k < pts.length; k++) { const p = pts[k], q2 = pts[(k + 1) % pts.length];
          g.triO([cx, y, cz], [p[0], y, p[1]], [q2[0], y, q2[1]], pc, in2); g.quadO([p[0], y, p[1]], [q2[0], y, q2[1]], [q2[0], Math.min(y - 1.4, vrGround(q2[0], q2[1]) - 0.3), q2[1]], [p[0], Math.min(y - 1.4, vrGround(p[0], p[1]) - 0.3), p[1]], [0.6, 0.59, 0.56], [cx, y - 0.7, cz]); }
        let fa = 0, fb = 0, best = 0; for (let k = 0; k < pts.length; k++) for (let j = k + 1; j < pts.length; j++) { const d = Math.hypot(pts[j][0] - pts[k][0], pts[j][1] - pts[k][1]); if (d > best) { best = d; fa = k; fb = j; } }
        const ux = (pts[fb][0] - pts[fa][0]) / best, uz = (pts[fb][1] - pts[fa][1]) / best, ang = Math.atan2(uz, ux), len = best * 0.5;
        for (let u = -len / 2; u <= len / 2 + 0.01; u += Math.max(4, len / 4)) box(g, cx + ux * u, y, cz + uz * u, 0.2, 2.9, 0.2, ang, [0.5, 0.5, 0.52]);
        box(g, cx, y + 2.9, cz, len + 1, 0.22, 3.4, ang, [0.4, 0.42, 0.46]);
        exclPush(cx, cz, Math.max(4, best / 2));
      }
      for (const q of rail) {
        let lastMast = -99;
        for (let k = 0; k + 1 < q.length; k++) {
          const a = q[k], b = q[k + 1]; if (a.g === 2) continue;
          if (a.g === 0 && Math.min(a.dd, b.dd) < 0.3) { gaps.push([Math.round(a.i * T.ds - T.startS), Math.round(Math.hypot(b.x - a.x, b.z - a.z) * 10) / 10]); continue; }   // (across the road and its verge: the level crossing's own rails)
          const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, tx = dx / l, tz = dz / l, nx = -tz, nz = tx, g = scen.get(a.x, a.z), inn = [(a.x + b.x) / 2, Math.min(a.y, b.y) - 3, (a.z + b.z) / 2];
          const Pq = (p, o, y) => [p.x + nx * o, p.y + y, p.z + nz * o];
          nRailM += l;
          if (a.g === 1) {   // a bridge: the deck, the girders under its edges (the truss of the Deyama bridge is above), a pier every ~18 m
            g.quadUp(Pq(a, -1.9, 0.05), Pq(a, 1.9, 0.05), Pq(b, 1.9, 0.05), Pq(b, -1.9, 0.05), [balD, balD, balD, balD]);
            if (!inTruss(inn[0], inn[2])) for (const sd of [-1, 1]) { const o0 = sd * 1.9; g.quadO(Pq(a, o0, 0.05), Pq(b, o0, 0.05), Pq(b, o0, -1.25), Pq(a, o0, -1.25), steel, [inn[0], a.y, inn[2]]); }
            g.quadO(Pq(a, -1.9, -1.25), Pq(a, 1.9, -1.25), Pq(b, 1.9, -1.25), Pq(b, -1.9, -1.25), steelD, [inn[0], a.y + 5, inn[2]]);
            if (k % 6 === 0 && !inTruss(a.x, a.z)) { const gy = vrGround(a.x, a.z), nq = vrNear(a.x, a.z); if (gy < a.y - 2 && !(nq.i >= 0 && nq.dd < 0.5)) box(g, a.x, gy - 1, a.z, 1.6, a.y - 1.25 - gy + 1, 3.4, Math.atan2(tz, tx), conc); }
          } else {   // on the ground: the ballast bed between its shoulders
            // (right above the road the shoulder ends at the barrier line, and where the ground there is lower than the bed (hkLimit) a concrete wall holds it)
            const mit = (m) => { const c = q[Math.max(0, m - 1)], d = q[m], e = q[Math.min(q.length - 1, m + 1)], u = Math.hypot(d.x - c.x, d.z - c.z) || 1, v = Math.hypot(e.x - d.x, e.z - d.z) || 1, ex = (d.x - c.x) / u + (e.x - d.x) / v, ez = (d.z - c.z) / u + (e.z - d.z) / v, w = Math.hypot(ex, ez) || 1; return [-ez / w, ex / w]; };
            const na = mit(k), nb = mit(k + 1), Pm = (p, o, y) => { const n = p === a ? na : nb; return [p.x + n[0] * o, p.y + y, p.z + n[1] * o]; };   // (one normal at each point, so the pieces meet in the bends)
            const cb = [balD, bal, bal, balD], prof = (p, n) => { const e = [-1, 1].map(sd => { let o = 2.3; if (p.dd < 7) while (o > 1.05) { const q = vrNear(p.x + n[0] * o * sd, p.z + n[1] * o * sd); if (q.i < 0 || q.dd >= 0.35) break; o -= 0.25; } return o; }), y = (o) => o > 1.6 ? -0.786 * (o - 1.6) : 0;
              return [[-e[0], y(e[0])], [-Math.min(1.6, e[0]), 0], [Math.min(1.6, e[1]), 0], [e[1], y(e[1])]]; }, sa = prof(a, na), sb = prof(b, nb);
            for (let j = 0; j < 3; j++) g.quadUp(Pm(a, sa[j][0], sa[j][1]), Pm(a, sa[j + 1][0], sa[j + 1][1]), Pm(b, sb[j + 1][0], sb[j + 1][1]), Pm(b, sb[j][0], sb[j][1]), [cb[j], cb[j + 1], cb[j + 1], cb[j]]);
            if (Math.min(a.dd, b.dd) < 18) for (const j of [0, 3]) {   // (as far as the even bank of hkBench)
              const A = Pm(a, sa[j][0], sa[j][1]), B = Pm(b, sb[j][0], sb[j][1]), ga = vrGround(A[0], A[2]), gb = vrGround(B[0], B[2]); if (ga > A[1] - 0.25 && gb > B[1] - 0.25) continue;
              wallC(A, B, A[1] - ga, B[1] - gb, inn, nRailM - l); nRailWall += l;
            }
            // (the wall's end where the bed stops: a bridge, the verge of the road, the end of a siding)
            const bed = (c, d) => !!d && c.g === 0 && Math.min(c.dd, d.dd) >= 0.3;
            for (const [P, sP, open, o] of [[a, sa, k === 0 || (q[k - 1].g !== 2 && !bed(q[k - 1], a)), b], [b, sb, b.g !== 2 && (k + 2 === q.length || !bed(b, q[k + 2])), a]]) {
              if (!open || P.dd > 18) continue; const A = Pm(P, sP[0][0], sP[0][1]), B = Pm(P, sP[3][0], sP[3][1]), C = Pm(P, sP[1][0], 0), E = Pm(P, sP[2][0], 0), ga = vrGround(A[0], A[2]), gb = vrGround(B[0], B[2]);
              if (Math.min(ga - A[1], gb - B[1]) > -0.25) continue;
              wallC(A, B, A[1] - ga, B[1] - gb, [o.x, A[1] - 0.5, o.z], 0); g.quadO(A, C, E, B, conc, [o.x, A[1] - 0.5, o.z]);
            }
            // hydrangeas along it, both sides (not by the road, not on the steep banks)
            if (vrDist(a.x, a.z) < 60) for (const sd of [-1, 1]) for (let f = 0; f < 1; f += 0.55) {
              if (R() > 0.5 * (LOD.tier < 2 ? 0.6 : 1)) continue;
              const o = sd * (2.7 + R() * 0.8), x = lerp(a.x, b.x, f) + nx * o, z = lerp(a.z, b.z, f) + nz * o, nq = vrNear(x, z);
              if ((nq.i >= 0 && nq.dd < 0.8) || vrSlope(x, z) > 0.9 || inRect(x, z) || excluded(x, z, 1) || railNear(x, z) < 2.4) continue;   // (not between two tracks, not on a platform)
              const hs = 0.9 + R() * 0.6, ha = R() * TAU, hh = hs * (1.1 + R() * 0.3), hc = HYD[Math.floor(R() * HYD.length)];
              if (!excluded(x, z) && (vrDist(x, z) < 14 || rpHash(x, z) < 0.45)) { hyd.add(x, vrGround(x, z) - 0.05, z, ha, hh, hs, hc); nHyd++; } exclPush(x, z, 1);   // (none on a side road; farther than 14 m from the road about every second one)
            }
          }
          // the two rails
          for (const o of [-0.72, 0.72]) { const y = 0.17; g.quadUp(Pq(a, o - 0.04, y), Pq(a, o + 0.04, y), Pq(b, o + 0.04, y), Pq(b, o - 0.04, y), [top, top, top, top]);
            for (const e of [-0.04, 0.04]) g.quadO(Pq(a, o + e, y), Pq(b, o + e, y), Pq(b, o + e, 0.02), Pq(a, o + e, 0.02), rust, Pq(a, o - e * 4, 0.1)); }
          // the overhead line: a mast every ~40 m (on the side away from the road), the wires
          const along = k * 3;
          if (along - lastMast >= 39) { lastMast = along; const sd = (() => { const nq = vrNear(a.x + nx * 3, a.z + nz * 3), nq2 = vrNear(a.x - nx * 3, a.z - nz * 3); return (nq.i < 0 ? 99 : nq.d) >= (nq2.i < 0 ? 99 : nq2.d) ? 1 : -1; })();
            const p = Pq(a, sd * 2.5, 0), y0 = a.g === 1 ? a.y - 0.2 : Math.min(vrGround(p[0], p[2]), a.y) - 0.3;
            const onT = inTruss(a.x, a.z), arm = Pq(a, sd * 1.1, 6.15);   // (on the truss its struts carry the wire)
            if (!onT) box(g, p[0], y0, p[2], 0.28, a.y + 6.6 - y0, 0.28, Math.atan2(tz, tx), mast);
            if (!onT) box(g, arm[0], arm[1], arm[2], 2.9, 0.16, 0.16, Math.atan2(nz, nx), mast);
            if (a.mw) { sag(a.mw[0], [a.x, a.y + 6.2, a.z], 0.5, 3); sag(a.mw[1], [a.x, a.y + 5.3, a.z], 0.12, 2); }
            const nk = q.findIndex((o, j) => j > k && (j - k) * 3 >= 39); if (nk > 0) q[nk].mw = [[a.x, a.y + 6.2, a.z], [a.x, a.y + 5.3, a.z]];
          }
          // a tunnel's portal where the line goes into the hill
          if (b.g === 2 && a.g !== 2) { const p = Pq(b, 0, 0), ang = Math.atan2(tz, tx) + Math.PI / 2; box(g, p[0] - tx * 0.6, p[1] - 0.4, p[2] - tz * 0.6, 6.4, 7.2, 1.2, ang, conc); box(g, p[0] - tx * 1.25, p[1], p[2] - tz * 1.25, 3.6, 4.9, 0.1, ang, [0.08, 0.08, 0.09]); }
          if (k > 0 && q[k - 1].g === 2 && a.g !== 2) { const p = Pq(a, 0, 0), ang = Math.atan2(tz, tx) + Math.PI / 2; box(g, p[0] + tx * 0.6, p[1] - 0.4, p[2] + tz * 0.6, 6.4, 7.2, 1.2, ang, conc); box(g, p[0] + tx * 1.25, p[1], p[2] + tz * 1.25, 3.6, 4.9, 0.1, ang, [0.08, 0.08, 0.09]); }
        }
      }
      // (a tunnel's mouth moved out past the barrier: its concrete goes down to the ground and 7 m back into the hill)
      for (const e of HKR.mouths) { const y0 = Math.min(...[-1.2, 0, 3.4, 6.9].flatMap(t => [-3.2, 0, 3.2].map(o => vrGround(e.x + e.tx * t - e.tz * o, e.z + e.tz * t + e.tx * o)))) - 1.8;   // (1.8 m under the lowest ground at its foot: nearer to it the contact shade (aoWorld) lays a dark strip there)
        box(scen.get(e.x, e.z), e.x + e.tx * 3.4, y0, e.z + e.tz * 3.4, 7, e.y + 6.8 - y0, 6.4, Math.atan2(e.tz, e.tx), conc);
        box(scen.get(e.x, e.z), e.x - e.tx * 0.65, y0, e.z - e.tz * 0.65, 1.1, e.y - 1.25 - y0, 6.4, Math.atan2(e.tz, e.tx), conc); }
      // the free ends: a buffer stop (two posts, a red beam with a white plate across the end of the rails, a concrete block behind) or, where
      // the line runs on into the hills, a tunnel's portal
      for (const e of HKR.ends) {
        const g = scen.get(e.x, e.z), nx = -e.tz, nz = e.tx, ang = Math.atan2(e.tz, e.tx);
        if (e.far) { box(g, e.x - e.tx * 0.6, e.y - 0.4, e.z - e.tz * 0.6, 6.4, 7.2, 1.2, ang + Math.PI / 2, conc); box(g, e.x - e.tx * 1.25, e.y, e.z - e.tz * 1.25, 3.6, 4.9, 0.1, ang + Math.PI / 2, [0.08, 0.08, 0.09]); nPortal++; continue; }
        const bx = e.x + e.tx * 0.4, bz = e.z + e.tz * 0.4;
        for (const sd of [-1, 1]) box(g, bx + nx * sd * 0.72, e.y - 0.1, bz + nz * sd * 0.72, 0.22, 1.05, 0.22, ang, [0.3, 0.3, 0.32]);
        box(g, bx, e.y + 0.5, bz, 0.3, 0.38, 2.5, ang, [0.78, 0.13, 0.1]);
        box(g, bx - e.tx * 0.17, e.y + 0.52, bz - e.tz * 0.17, 0.04, 0.34, 0.7, ang, [0.92, 0.92, 0.9]);
        box(g, bx + e.tx * 1.0, e.y - 0.3, bz + e.tz * 1.0, 1.4, 1.1, 3.2, ang, conc);
        nStop++;
      }
      out.marks.railGaps = gaps; out.railLines = rail;
      out.marks.railEnds = HKR.ends.map(e => [Math.round(e.x), Math.round(e.z), e.far ? 'portal' : 'stop']);
      // the level crossing(s): the rails across the road (a dark rubber panel between them), the gates (striped booms raised) and the signals
      const yb = [[0.95, 0.8, 0.1], [0.1, 0.1, 0.1]];
      for (const c of cross) {
        const q = rail[c.line], a = q[Math.max(0, c.k - 1)], b = q[Math.min(q.length - 1, c.k + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, tx = dx / l, tz = dz / l, nx = -tz, nz = tx, i = c.i;
        if (cross.some(o => o !== c && o.line === c.line && Math.abs(o.k - c.k) < 6 && o.k < c.k)) continue;
        const g = scen.get(c.x, c.z), hy = T.hy[i] + 0.04, ext = Math.max(T.bl[i], T.br[i]) + 1;
        const P3 = (u, o) => { const x = c.x + tx * u + nx * o, z = c.z + tz * u + nz * o, nq = vrNear(x, z); return [x, (nq.i >= 0 && nq.d < w + 0.6 ? nq.hn + 0.04 : vrGround(x, z) + 0.06), z]; };
        for (let u = -ext; u < ext; u += 1) { g.quadUp(P3(u, -1.1), P3(u, 1.1), P3(u + 1, 1.1), P3(u + 1, -1.1), [[0.2, 0.2, 0.21], [0.2, 0.2, 0.21], [0.2, 0.2, 0.21], [0.2, 0.2, 0.21]]);
          for (const o of [-0.72, 0.72]) { const A = P3(u, o - 0.04), B2 = P3(u + 1, o - 0.04), C2 = P3(u + 1, o + 0.04), D2 = P3(u, o + 0.04); for (const p of [A, B2, C2, D2]) p[1] += 0.01; g.quadUp(A, D2, C2, B2, [top, top, top, top]); } }
        for (const sd of [-1, 1]) { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 0.9), px = T.px[i] + T.nx[i] * o, pz = T.pz[i] + T.nz[i] * o, gy = vrGround(px, pz), hd = T.hd[i];
          for (const e of [-2.4, 2.4]) { const qx = px + tx * e * sd, qz = pz + tz * e * sd;
            box(g, qx, gy - 0.2, qz, 0.18, 3.4, 0.18, hd, [0.92, 0.92, 0.9]);   // the signal's post: the crossbuck, two red lamps
            for (const r of [0.6, -0.6]) box(g, qx, gy + 2.7, qz, 1.3, 0.22, 0.06, hd + r, yb[0]);
            box(g, qx, gy + 2.05, qz, 0.95, 0.34, 0.16, hd, [0.12, 0.12, 0.12]); }
          const bx = px + tx * 3.4 * sd, bz = pz + tz * 3.4 * sd; box(g, bx, gy - 0.2, bz, 0.4, 1.2, 0.4, hd, [0.92, 0.92, 0.9]);   // the gate: its box and the boom raised
          for (let k2 = 0; k2 < 6; k2++) box(g, bx, gy + 1 + k2 * 0.9, bz, 0.12, 0.9, 0.12, hd, yb[k2 % 2]);
        }
        out.marks.crossing = [c.x, c.z]; nCross++;
      }
    }
    /* hydrangeas by the road through the villages (round 4 of the looks): rows of 10-40 m just past the barrier line, one colour to a row with a few of
       its neighbour's, only where OpenStreetMap has houses near; where the rows stand is assumed (docs/proge/hakone.md). Drawn with the railway's own */
    let nHydC = 0;
    {
      const RH = rng(8204), HC = su ? [[0.62, 0.7, 1], [0.76, 0.64, 0.96], [1, 0.74, 0.84], [0.68, 0.76, 1], [1, 1, 1]] : [[1, 1, 1]];
      const near = (x, z) => { let n = 0; const i0 = Math.floor(x / 20), j0 = Math.floor(z / 20); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) n += bldAt.get(i * 65536 + j) || 0; return n; };
      for (const side of [-1, 1]) for (let s = 6; s < L - 6;) {
        const len = 10 + RH() * 30, c0 = Math.floor(RH() * HC.length), c1 = Math.floor(RH() * HC.length), q0 = onSide(s + len / 2, side, 1.1);
        if (near(q0[0], q0[1]) >= 2) for (let u = 0; u < len; u += (LOD.tier ? 1.2 : 1.9) + RH() * 0.4) {
          const [x, z, i] = onSide(s + u, side, 1.25 + RH() * 0.6), q = vrNear(x, z), hs = 1.05 + RH() * 0.5, ha = RH() * TAU, hh = hs * (1.05 + RH() * 0.25), hc = HC[RH() < 0.75 ? c0 : c1];
          if (onBr[i] || (q.i >= 0 && (q.dd < 1.0 || onBr[q.i])) || vrSlope(x, z) > 0.9 || inRect(x, z) || excluded(x, z) || hkRailD(x, z) < 2.6 || vrWater(x, z).e > -1 || (out.r15x && out.r15x(x, z))) continue;
          hyd.add(x, vrGround(x, z) - 0.05, z, ha, hh, hs, hc); exclPush(x, z, 0.8); nHydC++;
        }
        s += len + 12 + RH() * 45;
      }
    }
    hkPlant(hyd, root);

    /* ---- the old Tōkaidō's stone paving (HK_DATA.paving: beside the road and across it, within ~60 m): a path of big grey stones 1.8 m wide
       on the ground, mossy in the forest ---- */
    let nPave = 0;
    if (D) {
      const gpv = new Chunks(110, true), pMat = new THREE.MeshLambertMaterial({ map: tex.paving || null, vertexColors: true });
      for (const pv of D.paving) {
        const pts = []; for (let k = 0; k + 1 < pv.length; k += 2) pts.push([pv[k] / 10, pv[k + 1] / 10]);
        const q = []; for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(l / 1.5)); for (let j = 0; j < m; j++) q.push([lerp(a[0], b[0], j / m), lerp(a[1], b[1], j / m)]); }
        q.push(pts[pts.length - 1]); let u = 0;
        for (let k = 0; k + 1 < q.length; k++) {
          const a = q[k], b = q[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * 0.9, nz = dx / l * 0.9;
          const na = vrNear(a[0], a[1]), nb = vrNear(b[0], b[1]); if ((na.i >= 0 && na.dd < 0.4) || (nb.i >= 0 && nb.dd < 0.4) || vrDist(a[0], a[1]) > 64) { u += l; continue; }
          const g = gpv.get(a[0], a[1]), y = (x, z) => vrGround(x, z) + 0.07, P4 = [[a[0] - nx, a[1] - nz], [a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz]];
          const mo = (x, z) => { const m = P.n6(x * 3, z * 3); return [0.5 + 0.12 * m - 0.08 * sstep(0.5, 0.9, P.n4(x * 2, z * 2)), 0.5 + 0.1 * m, 0.46 + 0.08 * m]; };
          g.quadUp(...P4.map(p => [p[0], y(p[0], p[1]), p[1]]), P4.map(p => mo(p[0], p[1])), [[0, u / 2.4], [0.75, u / 2.4], [0.75, (u + l) / 2.4], [0, (u + l) / 2.4]]);
          exclPush((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1.6); u += l; nPave++;
        }
      }
      gpv.addTo(root, pMat, false, true);
    }

    /* ---- the expressway's three viaducts over road 732 (19.50, 19.64 and 20.20 km) and the covered footbridge by the station at 0.19 km (the
       user's decisions hakone-viadukti A and hakone-nadhod A, 24. 12. 2026). The lines are OpenStreetMap's (the bridges' ways and the expressway
       either side of them, the footbridge's way); the heights, widths, grades, piers and looks are estimates (docs/proge/hakone.md). Scenery
       alone, in the fading material (the deck over the car gives way to the camera): no colliders, the piers stand off the barrier line ---- */
    {
      const deckC = [0.34, 0.345, 0.36], lineC = [0.9, 0.9, 0.9], parC = [0.53, 0.565, 0.605], parT = [0.65, 0.69, 0.735], girC = [0.42, 0.445, 0.48], pierC = [0.53, 0.565, 0.6];
      const sOf = (i) => ((i * T.ds - T.startS) % T.len + T.len) % T.len;
      const offRoad = (x, z, m) => { const q = vrNear(x, z); return !(q.i >= 0 && q.dd < m); };
      const CLEAR = 5.5, DEP = 1.45, PAR = 0.9, STEP = 2;
      // pts: the line [x, z]; hw: the deck's half width; s0, s1: the stretch of the road it crosses; kn: the crest along the line (m); gA, gB: the
      // grades before and after it
      const viaduct = (pts, hw, s0, s1, kn, gA, gB) => {
        const R = []; let acc = 0, next = 0;
        for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; next <= acc + l + 1e-6; next += STEP) { const f = (next - acc) / l; R.push({ x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, L: next }); } acc += l; }
        const n = R.length, gw = hw - 1.2, bw = 24, blend = (t) => t < -bw ? 0 : t > bw ? t : (t + bw) * (t + bw) / (4 * bw);
        for (let j = 0; j < n; j++) { const a = R[Math.max(0, j - 1)], b = R[Math.min(n - 1, j + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), p = R[j], t = p.L - kn; p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; p.nx = -p.tz; p.nz = p.tx; p.y = gA * t + (gB - gA) * blend(t); }
        let y0 = -1e9, r0 = -1, r1 = -1;
        for (let j = 0; j < n; j++) { const p = R[j]; for (let o = -2; o <= 2; o++) { const q = vrNear(p.x + p.nx * o * hw / 2, p.z + p.nz * o * hw / 2); if (q.i < 0 || q.dd > 0.3) continue; const s = sOf(q.i); if (s < s0 || s > s1) continue; y0 = Math.max(y0, T.hy[q.i] + CLEAR + DEP - p.y); if (r0 < 0) r0 = j; r1 = j; } }
        if (r0 < 0) return;
        for (const p of R) p.y += y0;
        // each end: into the slope where the ground comes up to the deck, else on an abutment
        let e0 = 0, e1 = n - 1, bur0 = false, bur1 = false;
        for (let j = r0 - 2; j >= 0; j--) if (vrGround(R[j].x, R[j].z) >= R[j].y - 0.45) { e0 = Math.max(0, j - 1); bur0 = true; break; }
        for (let j = r1 + 2; j < n; j++) if (vrGround(R[j].x, R[j].z) >= R[j].y - 0.45) { e1 = Math.min(n - 1, j + 1); bur1 = true; break; }
        const X = (p, o, dy) => [p.x + p.nx * o, p.y + dy, p.z + p.nz * o];
        for (let j = e0; j < e1; j++) {
          const a = R[j], b = R[j + 1], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, my = (a.y + b.y) / 2, g = scen.get(mx, mz);
          g.quadUp(X(a, -hw, 0), X(a, hw, 0), X(b, hw, 0), X(b, -hw, 0), [deckC, deckC, deckC, deckC]);
          // (two lanes, both ways, and paved: OpenStreetMap. An edge line either side, a broken one between the lanes)
          for (const o of j % 5 < 2 ? [-(hw - 0.85), 0, hw - 0.85] : [-(hw - 0.85), hw - 0.85]) g.quadUp(X(a, o - 0.08, 0.04), X(a, o + 0.08, 0.04), X(b, o + 0.08, 0.04), X(b, o - 0.08, 0.04), [lineC, lineC, lineC, lineC]);
          for (const sg of [-1, 1]) {
            const o1 = sg * hw, o2 = sg * (hw - 0.3), inP = [mx + (a.nx + b.nx) / 2 * sg * (hw - 0.15), my + 0.3, mz + (a.nz + b.nz) / 2 * sg * (hw - 0.15)];
            g.quadO(X(a, o1, PAR), X(b, o1, PAR), X(b, o1, -0.35), X(a, o1, -0.35), parC, inP);
            g.quadO(X(a, o2, PAR), X(b, o2, PAR), X(b, o2, 0), X(a, o2, 0), parC, inP);
            g.quadO(X(a, o2, PAR), X(a, o1, PAR), X(b, o1, PAR), X(b, o2, PAR), parT, inP);
            g.quadO(X(a, sg * gw, -0.35), X(b, sg * gw, -0.35), X(b, sg * gw, -DEP), X(a, sg * gw, -DEP), girC, [mx, my - 0.9, mz]);
            g.quadO(X(a, o1, -0.35), X(a, sg * gw, -0.35), X(b, sg * gw, -0.35), X(b, o1, -0.35), girC, [mx, my - 0.1, mz]);
          }
          g.quadO(X(a, -gw, -DEP), X(a, gw, -DEP), X(b, gw, -DEP), X(b, -gw, -DEP), girC, [mx, my - 0.9, mz]);
          if (j % 3 === 0) exclPush(a.x, a.z, hw + 2.5);
        }
        // a wall under the deck at sample j (wd wide at the most), where it stands clear of the barrier line and the ground is below the girder
        const sup = [], wall = (j, th, wds, top) => {
          const p = R[j], gy = Math.min(vrGround(p.x, p.z), vrGround(p.x + p.nx * 1.5, p.z + p.nz * 1.5), vrGround(p.x - p.nx * 1.5, p.z - p.nz * 1.5));
          if (gy > p.y - DEP - 1.2) return false;
          for (const wd of wds) {
            let ok = true;
            for (let u = -1; u <= 1 && ok; u++) for (let v = -2; v <= 2 && ok; v++) ok = offRoad(p.x + p.tx * u * th / 2 + p.nx * v * wd / 4, p.z + p.tz * u * th / 2 + p.nz * v * wd / 4, 1);
            if (!ok) continue;
            box(scen.get(p.x, p.z), p.x, gy - 1, p.z, th, p.y + top - gy + 1, wd, Math.atan2(p.tz, p.tx), pierC, null, true); exclPush(p.x, p.z, wd / 2 + 1.5); sup.push([p.x, p.z, th, wd, Math.atan2(p.tz, p.tx)]); return true;
          }
          return false;
        };
        const endCap = (j, dir) => { const p = R[j], g = scen.get(p.x, p.z), inn = [p.x - p.tx * dir, p.y - 0.5, p.z - p.tz * dir];
          g.quadO(X(p, -hw, PAR), X(p, hw, PAR), X(p, hw, -0.35), X(p, -hw, -0.35), parC, inn); g.quadO(X(p, -gw, -0.35), X(p, gw, -0.35), X(p, gw, -DEP), X(p, -gw, -DEP), girC, inn); };
        if (!bur0) { endCap(e0, -1); wall(e0, 1.6, [hw * 2, gw * 2, 3.2, 2.2], -0.35); }
        if (!bur1) { endCap(e1, 1); wall(e1, 1.6, [hw * 2, gw * 2, 3.2, 2.2], -0.35); }
        // the piers: the first each side as near the road as it stands clear of it, then one every 18 m or so
        const piers = (from, dir, end) => { let last = -1; for (let j = from; dir > 0 ? j < end - 4 : j > end + 4; j += dir) { if (last >= 0 && Math.abs(j - last) * STEP < 18) continue; if (wall(j, 1.1, [gw * 2, 3.2, 2.2], -DEP)) last = j; } };
        piers(r0 - 1, -1, e0); piers(r1 + 1, 1, e1);
        (out.marks.viadukti = out.marks.viadukti || []).push({ s0, s1, len: (e1 - e0) * STEP, a: bur0, b: bur1, sup });
      };
      viaduct([[-4102.1, 2661.8], [-4112.5, 2631.1], [-4115.9, 2622.4], [-4121.3, 2611.5], [-4124.3, 2606.8], [-4127.1, 2603.2], [-4129.8, 2600.5], [-4132.4, 2598.4], [-4135, 2596.7], [-4137.7, 2595.3], [-4141, 2594.1], [-4145, 2593.1], [-4147, 2592.9]],
        4.25, 19470, 19530, 0, 0.055, 0.055);
      viaduct([[-4047.5, 2694.6], [-4034.4, 2713], [-4029, 2720.5], [-4020.5, 2733.4], [-4018, 2737.6], [-4015.4, 2742], [-4013.6, 2745.8], [-4012.3, 2749.3], [-4011.5, 2752.7], [-4010.9, 2756.4], [-4010.8, 2759.4], [-4010.8, 2762.2], [-4011.2, 2764.8], [-4011.8, 2767.3],
        [-4012.8, 2770.1], [-4014, 2772.7], [-4015.4, 2775], [-4016.8, 2777.1], [-4018.5, 2779.2], [-4022.2, 2782.6], [-4024.5, 2784.2], [-4026.7, 2785.4], [-4029, 2786.5], [-4031.7, 2787.3], [-4034.9, 2788], [-4038.6, 2788.5], [-4042.8, 2788.4], [-4047.1, 2787.8],
        [-4050.8, 2786.8], [-4054.1, 2785.4], [-4057.1, 2783.7], [-4059.6, 2781.9], [-4061.8, 2780], [-4063.9, 2777.7], [-4065.8, 2775.3], [-4067.6, 2772.5], [-4069.3, 2769.4], [-4070.9, 2765.8], [-4074.5, 2756.8]],
        4.25, 19615, 19660, 0, 0.055, 0.055);
      viaduct([[-3913.8, 2475.2], [-3924.8, 2430], [-3928.5, 2412.9], [-3933.7, 2387.5], [-3938.6, 2365.9], [-3939.9, 2359], [-3940.8, 2351.6], [-3941.4, 2344.2], [-3941.5, 2336.5], [-3941.3, 2327.6], [-3940.6, 2319.1], [-3939.6, 2311.3], [-3938.2, 2303], [-3936.4, 2295.3],
        [-3933.8, 2287.3], [-3930.7, 2279], [-3926.7, 2269.4], [-3906, 2220.5]],
        4.75, 20170, 20240, 82, 0.065, 0.02);

      // the two footbridges: closed corridors on the lines of OpenStreetMap's ways across the road, the first from the house on the railway's side to the big
      // building across the road, the second (the user's choice of 24. 12. 2026) 100 m before it, by the station's long building (the game's road is wider than the real one and its buildings stand back off it: the corridor is that much longer)
      const footbridge = (ax, az, bx, bz) => {
        const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, rot = Math.atan2(uz, ux);
        const wallC = [0.86, 0.82, 0.72], glassC = [0.2, 0.25, 0.3], roofC = [0.3, 0.33, 0.38];
        const at = (u, v) => [ax + ux * u - uz * (v || 0), az + uz * u + ux * (v || 0)];
        const inB = (u, v) => { const p = at(u, v); return out.bldBoxes.some((bb) => { const dx = p[0] - bb[0], dz = p[1] - bb[1], c = Math.cos(bb[4]), s = Math.sin(bb[4]); return Math.abs(dx * c + dz * s) < bb[2] / 2 && Math.abs(dz * c - dx * s) < bb[3] / 2; }); };
        // (each end runs on from OpenStreetMap's, which lies inside the game's barrier line, into the first building within 9 m: to a house's ridge where the
        // whole width of the corridor meets its wall, just through the wall at a corner; where no building stands, to a stair tower 3.6 m on)
        const end = (u, dir) => { for (let k = 0; k <= 90; k++) { const uu = u + dir * k * 0.1; if (inB(uu, 0)) return [uu + dir * (inB(uu + dir, -1.7) && inB(uu + dir, 1.7) ? 2.3 : 0.15), true]; } return [u + dir * 3.6, false]; };
        const eA = end(0, -1), eB = end(l, 1), u0 = eA[0], u1 = eB[0], um = (u0 + u1) / 2, Lc = u1 - u0, cm = at(um), g = scen.get(cm[0], cm[1]);
        let yR = -1e9; for (let u = 0; u <= l; u += 1) { const p = at(u), q = vrNear(p[0], p[1]); if (q.i >= 0 && q.dd < 0.3) yR = Math.max(yR, T.hy[q.i]); }
        const y0 = yR + 5.5;
        box(g, cm[0], y0, cm[1], Lc, 1.25, 3, rot, wallC);
        box(g, cm[0], y0 + 1.25, cm[1], Lc, 1.05, 2.88, rot, glassC, null, true);
        for (let u = u0 + 1.1; u < u1 - 0.5; u += 2.2) { const p = at(u); box(g, p[0], y0 + 1.25, p[1], 0.16, 1.05, 3, rot, wallC, null, true); }
        box(g, cm[0], y0 + 2.3, cm[1], Lc, 0.35, 3, rot, wallC, null, true);
        box(g, cm[0], y0 + 2.65, cm[1], Lc + 0.3, 0.22, 3.7, rot, roofC);
        for (const [u, inside, dir] of [[u0, eA[1], -1], [u1, eB[1], 1]]) { if (inside) continue; const p = at(u + dir * 1.8), gy = vrGround(p[0], p[1]) - 0.6;
          box(g, p[0], gy, p[1], 3.6, y0 + 3 - gy, 3.8, rot, wallC, null, true); box(g, p[0], y0 + 1.25, p[1], 3.66, 1.05, 2.4, rot, glassC, null, true); box(g, p[0], y0 + 3, p[1], 4.2, 0.24, 4.4, rot, roofC); exclPush(p[0], p[1], 4); }
        return { u0, u1, y0, a: eA[1], b: eB[1] };
      };
      out.marks.nadhod = footbridge(-146.8, 109.7, -136, 120.2);   // (way 558920262)
      out.marks.nadhod2 = footbridge(-85.5, 40.2, -69.9, 47.7);   // (way 558920253)
    }

    if (API.hkDodelava) API.hkDodelava({ T, scen, excluded, exclPush, inRect, onBr, out, def, at, gal: HK_GAL, rail: hkRailD, water: vrWater });   // (the finishing pass: js/world-hakone-dodelava.js)

    /* ---- the torii at Hatajuku (HK_DATA.gates, the one by the road): two vermilion pillars, the black-topped beam with its ends turned up, the
       tie beam ---- */
    if (D) for (const gt of D.gates) if (!gt[4]) {
      const [x, z, wd, a] = gt, nq = vrNear(x, z); if (nq.i >= 0 && nq.dd < 1) continue;
      const y = vrGround(x, z), g = scen.get(x, z), red = [0.84, 0.22, 0.11], blk = [0.12, 0.1, 0.1], hw = Math.max(1.6, wd / 2), hh = hw * 2 + 1.2, c = Math.cos(a), s = Math.sin(a);
      for (const sd of [-1, 1]) cyl(g, x + c * sd * hw, y - 0.3, z + s * sd * hw, 0.2, hh + 0.3, 8, red, null, 0.17);
      box(g, x, y + hh - 0.05, z, hw * 2 + 1.6, 0.36, 0.5, a, red); box(g, x, y + hh + 0.3, z, hw * 2 + 2.0, 0.26, 0.62, a, blk);
      for (const sd of [-1, 1]) box(g, x + c * sd * (hw + 1.1), y + hh + 0.42, z + s * sd * (hw + 1.1), 0.5, 0.24, 0.62, a + sd * 0.0, blk);
      box(g, x, y + hh * 0.72, z, hw * 2 + 0.9, 0.28, 0.32, a, red);
      exclPush(x, z, hw + 2); out.marks.torii = [x, z];
    }

    if (World.ext.hakoneDan) World.ext.hakoneDan.build({ scen, CR, exclPush, excluded: (x, z) => excluded(x, z) || inRect(x, z), onBr, sStart, at, railD: hkRailD, krogi: SC ? SC.krogi : [], ustja: SC ? SC.ustja : [] });   // the race day (js/world-hakone-dan.js; off until the »ok«)
    /* ---- spectators: the start, a few groups at the Ōhiradai hairpin, the summit, the Seven Bends and Sanmaibashi (CLAUDE.md: few on the real tracks) ---- */
    yield;
    {
      const M = { first: 2.6, gap: 1.05, below: 1.2, maxSlope: 0.55, excluded: (x, z) => excluded(x, z) || inRect(x, z), sit: 0.25, flag: 0.1, keepBar: 1.6 };
      for (const sd of [-1, 1]) crowdRun(CR, sStart - 70, sStart + 70, sd, Object.assign({}, M, { rows: 3, dens: 0.6, label: 'HK start' }));
      const spots = [['Ōhiradai', 0, 50, 0.4], ['Vrh · 874 m', 0, 50, 0.4], ['Sedem ovinkov', 60, 80, 0.3], ['Sanmaibashi', 0, 40, 0.35]];   // (a few groups only: CLAUDE.md, the real tracks' roadside spectators)
      for (const [nm, off, len, dn] of spots) { const q = T.names.find(o => o.n === nm); if (!q) continue; const s0 = at(q.d + off);
        for (const sd of [-1, 1]) crowdRun(CR, s0 - len / 2, s0 + len / 2, sd, Object.assign({}, M, { rows: 2, dens: dn, label: 'HK ' + nm })); }
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);   // the trees keep clear of the crowds
    if (API.hkRealizem15) API.hkRealizem15({ T, scen, sag, excluded, onBr, out });   // power lines, bus stops and crossings as OSM maps them (js/world-realizem15-hakone.js; out.r15x: where no plant stands)

    /* ---- the forest (instanced per 96 m chunk): the canopy model's trees within 60 m of the road (HK_DATA.trees: it finds only the tallest tops,
       the stands are closer) and as many more where the land cover has woods and no tree of the model stands near; cedars in their stands (the
       plantations, a smooth noise) and all along the cedar avenue of the old road, broadleaves, maples by the road, bamboo by the villages lower
       down; taller than the model makes them (it reads the canopy low: the old cedars stand 25-40 m). Thinned for the phone (the user's wish,
       2. 11. 2026: fewer trees and cedars): of the model's trees ~70 % within 12 m of the road, ~55 % to 25 m, ~45 % beyond it (fewer still on
       the lower tiers), the fill sparser, the cedars' stands smaller; none on the railway's bed or under its bridges. Sasa (dwarf bamboo, green
       the year round) in clumps on the verges ---- */
    const tk = [0, 1, 2, 3, 5].map(k => new IChunks(hkPlantGeo(k), k < 3 ? leafM : leafB, 96)); out.treeMat = leafM; out.treeMat2 = leafB;
    let nTrees = 0, nFill = 0, nSasa = 0, nCedar = 0;
    if (H) {
      const av = D.avenue || [0, 0], avA = at(av[0]), avB = at(av[1]), inAv = (i) => { const s = i * ds; return avA < avB ? s > avA && s < avB : s > avA || s < avB; };
      const MAPLE = su ? [[1, 1, 1], [0.92, 1.05, 0.9], [1.1, 1.02, 1.05]] : [[1, 1, 1], [0.8, 0.55, 0.9], [1.08, 2.7, 1.3], [1.1, 4.0, 1.6], [1.02, 1.6, 1.0]];
      const hp0 = at(7515), hp1 = at(7560);
      const thin = (LOD.tier < 2 ? 0.7 : 1) * dens;
      const TH = new Map(), TC = 6, tkey = (x, z) => Math.floor(x / TC) * 65536 + Math.floor(z / TC);
      for (let k = 0; k < H.n; k++) { const kk = tkey(H.tx[k], H.tz[k]); let Lq = TH.get(kk); if (!Lq) TH.set(kk, Lq = []); Lq.push(k); }
      const treeNear = (x, z, r) => { const i0 = Math.floor(x / TC), j0 = Math.floor(z / TC);
        for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const Lq = TH.get(i * 65536 + j); if (!Lq) continue; for (const k of Lq) { const dx = H.tx[k] - x, dz = H.tz[k] - z; if (dx * dx + dz * dz < r * r) return true; } }
        return false; };
      // (1. 1. 2027) the broadleaves' greens: dark evergreen oaks (half the wood below some 600 m, few above), then four kinds that shed their leaves, from bluish to yellowish
      const LIST = [[0.7, 0.8, 0.76], [0.88, 0.97, 0.94], [1, 1, 1], [1.13, 1.06, 0.95], [0.97, 0.94, 1.0]];
      // (1. 1. 2027) autumn: the share of broadleaves that stay green, 0-9 per 200 m of the lap, left and right, from Sentinel-2 (22. 11. 2026, gaps from 12. 11.:
      // red over green of the wood 18-60 m from the road, 1.14 = all turned, 0.5 = all green), the others from golden to rusty, no longer one orange
      const ZEL = ['02454443322235547553434551131110000141250931100041332331898499711221112482222145449465239269900014682334799798532563345554243643045203', '23476655555032342343343232542222230132123980203470249717096779811564103112222106561597142322100123783345687765276456278764455566665466'];
      const JES = [[0.94, 1.2, 1.6], [1.03, 1.39, 1.6], [0.83, 0.93, 1.53], [0.9, 1.3, 1.6]];
      const plant = (x, z, h0) => {   // (h0: the model's height, null for a tree of the fill)
        const r1 = rpHash(x * 1.7, z * 1.3), r2 = rpHash(z * 0.9, x * 2.1), r3 = rpHash(x + z, x - z), r4 = rpHash(x * 0.37 + 11, z * 0.53 - 7);
        const nn = vrNear(x, z); if (nn.i < 0) return false; const dd = nn.dd;
        if (dd < (h0 == null ? 1.8 : 1.1) || (dd < 3 && r2 < 0.3)) return false;
        const avenue = dd < 16 && inAv(nn.i);   // (the cedar avenue of the old road: all its trees)
        if (!avenue && r4 > (dd < 12 ? 0.7 : dd < 25 ? 0.55 : 0.45 * thin)) return false;
        if (hkRailD(x, z) < 4) return false;
        if (excluded(x, z) || inRect(x, z) || vrWater(x, z).e > -1.5 || vrSlope(x, z) > 1.5 || (out.r15x && out.r15x(x, z))) return false;
        const y = vrGround(x, z), A = y + base;
        let sp;
        if (avenue) sp = 0;
        else if (A < 560 && vrLCf(x, z, 3) > 0.15 && dd < 30 && P.n5(x * 1.6, z * 1.6) > 0.5) sp = 3;
        else if (P.n1(x * 1.1, z * 1.1) > 0.66) sp = 0;
        else if (dd < 14 && r1 < 0.3) sp = 2;
        else sp = 1;
        const hm = h0 == null ? (sp === 0 ? 13 + r3 * 7 : sp === 1 ? 9 + r3 * 6 : 7 + r3 * 4) : h0;
        let hg, wd, col;
        if (sp === 0) { hg = avenue ? clamp(hm * 2.1, 26, 40) : clamp(hm * 1.75, 14, 38); wd = hg * (0.26 + r2 * 0.07); const q = 0.84 + r4 * 0.36; col = [(0.95 + r1 * 0.13) * q, (0.96 + r3 * 0.05) * q, 0.93 * q]; }
        else if (sp === 1) { hg = clamp(hm * 1.3, 7, 24); wd = hg * (0.82 + r2 * 0.3); col = su ? LIST[A < 600 ? (r1 < 0.5 ? 0 : 1 + Math.floor((r1 - 0.5) * 10)) : r1 < 0.16 ? 0 : 1 + Math.floor((r1 - 0.16) * 5.95)] || LIST[2] : ((r3 * 7) % 1 < ZEL[nn.lat > 0 ? 1 : 0][Math.min(133, Math.floor(nn.i * ds / 200))] / 9 ? [0.434, 0.904, 1.52] : JES[Math.floor(r1 * 997) % 4]); }
        else if (sp === 2) { hg = clamp(hm * 0.9, 5, 11); wd = hg * (1.0 + r2 * 0.25); col = MAPLE[Math.floor(r3 * 997) % MAPLE.length]; }
        else { hg = 8 + r2 * 7; wd = hg * (0.42 + r1 * 0.12); col = [0.95 + r1 * 0.1, 1, 0.95]; }
        if ((sp === 1 || sp === 2) && hg > 9 && dd < 20 && nn.i * ds > hp0 && nn.i * ds < hp1) return false;   // (the hairpin at 7560 m: its largest crowns stood right before the camera and filled a fifth of the picture; the wood goes on behind them)
        tk[sp === 3 ? 3 : sp].add(x, y - 0.15, z, r1 * 70, wd, hg, col); if (sp === 0) nCedar++; if (dd < 7) hold(x, z, sp === 0 ? 0.6 : 0.4); return true;
      };
      for (let k = 0; k < H.n; k++) if (plant(H.tx[k], H.tz[k], H.th[k])) nTrees++;
      const G = P.G, Lt = VRC * VRT, SP = 6.4, RT = rng(4447);
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r = RT();
          if (vrDist(x, z) > 60) continue;
          const c = API.vrLC(x, z), p = c === 1 ? 0.6 : c === 2 ? 0.35 : c === 0 ? 0.05 : c === 3 ? 0.03 : 0;
          if (r > p || treeNear(x, z, 4.6)) continue;
          if (plant(x, z, null)) nFill++;
        }
      }
      // sasa on the verges: clumps 1-7 m past the barrier line in the woods and on the open ground (not in the villages)
      const RS = rng(4451), sasaP = LOD.tier < 2 ? 0.2 : 0.3;
      for (let s = 2; s < L - 2; s += 2.6) for (const side of [-1, 1]) {
        if (RS() > sasaP) continue;
        const [x, z] = onSide(s, side, 1.0 + RS() * 6), c = API.vrLC(x, z); if (c === 3 || c === 5) continue;
        const nn = vrNear(x, z); if (nn.i < 0 || nn.dd < 0.7 || excluded(x, z, 1) || inRect(x, z) || vrSlope(x, z) > 1.1 || vrWater(x, z).e > -1 || hkRailD(x, z) < 3.2) continue;
        const sz = 0.9 + RS() * 0.8, sa = RS() * TAU, scol = [0.9 + RS() * 0.2, 0.95 + RS() * 0.15, 0.9];
        if (out.r15x && out.r15x(x, z)) continue;   // (after RS: the clumps that follow stay where they were)
        if (!excluded(x, z)) { tk[4].add(x, vrGround(x, z) - 0.08, z, sa, sz * 1.05, sz * 0.52, scol); nSasa++;
          for (let q = 0, n = 4 + Math.floor(podH(x, z, 5) * 3); q < n; q++) { const b = sa + (q + podH(x, z, 6 + q) * 0.7) / n * TAU, d = sz * (0.75 + podH(z, x, 6 + q) * 0.9), px = x + Math.cos(b) * d, pz = z + Math.sin(b) * d; if (!excluded(px, pz, 0.6) && !inRect(px, pz)) podG(1, px, vrGround(px, pz) - 0.03, pz, sz * (0.55 + podH(x, z, 12 + q) * 0.3), sz * (0.4 + podH(x, z, 18 + q) * 0.25), b * 3); } }   // (none on a side road)
      }
    }
    for (const t of tk) hkPlant(t, root);
    root.traverse(o => { if (o.isInstancedMesh && (o.material === leafM || o.material === leafB || o.material === leafF)) { o.customDepthMaterial = leafD; if (hkFast()) o.receiveShadow = false; } });   // (the crowns keep the shade in their vertex colours, without the look-ups into the shadow map)
    yield;

    /* ---- the view: the caldera, Lake Ashi, the sea and Mount Fuji beyond the corridor (hkFar; World.update moves it with the camera: dyn.ext) ---- */
    const FAR = hkFar(base, def.fuji !== 'real');
    if (FAR) { for (const o of FAR.meshes) root.add(o); out.dyn.ext = (t, car, cam) => hkFarUpdate(FAR, car ? cam : null, car ? t : 0); }

    /* ---- finish the meshes ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    // the houses: one material of their own (the sheet of facades), faded before the car like the rest; its glass is lit at dusk (Render's lit windows)
    fac.addTo(sceneryGroup, ouCutMat(new THREE.MeshLambertMaterial({ map: FT.tex, vertexColors: true }), cut), true, true); out.ownTex.push(FT.tex); out.winMaps = [FT.tex];
    if (wires.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); g.computeBoundingSphere();
      const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x1c1d1f })); m.matrixAutoUpdate = false; m.name = 'hkWires'; root.add(m); }
    if (HW) out.hillProbe = { holds, skip: (i, side) => { const si = side > 0 ? 1 : 0; return !!(!HW[si][i] || onBr[i] || (SC && SC.rez[si][i] & 1)); },   // (the ground a car finds past the barrier line, o m from the centre line: the verge as drawn, the terrain past it)
      g: (i, side, o) => { const v = vp[side > 0 ? 1 : 0][i]; if (o <= v[v.length - 1][0]) { let k = 1; while (k < v.length - 1 && o > v[k][0]) k++; const [o0, y0] = v[k - 1], [o1, y1] = v[k]; return y0 + (y1 - y0) * Math.max(0, Math.min(1, (o - o0) / Math.max(1e-6, o1 - o0))); }
        const q = side * o; return vrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]; } };
    crowdFinish(CR, root, out);
    yield;
    // the shared packages' ferns, sasa and grass (js/world-chase-bt10.js and after it) stand as the plants of hkPods, in colonies; their leaf litter with a soft edge and the ground's grain
    const BT = API.chaseBt, bt0 = BT && [BT.snop, BT.bush, BT.mehka], LJ = new Map();
    if (BT) {
      BT.bush = (g, x, y, z, bw, bh, col, R) => { const a = R() * TAU, k = podK(x, z, true), r = podH(x, z, 4); podG(k, x, y, z, bw * (k === 1 ? 1.0 : k === 3 ? 0.72 : 0.86) * (0.8 + r * 0.4), bh * (k === 1 ? 1.15 : k === 3 ? 0.7 : 0.9), a); return true; };
      BT.snop = (g, x, y, z, bw, bh, col, R) => { const a = R() * TAU, pl = col[2] > col[0] * 0.63; if (pl && HKS) return; podG(2, x, pl ? y - bh * 0.3 : y, z, bw * (pl ? 1.3 : bh > 0.88 ? 1.7 : 1.5), bh * (pl ? 0.9 : bh > 0.88 ? 0.95 : 0.75), a, pl ? [0.95, 0.88, 0.72] : null); };   // (the pampas grass: its plumes only in autumn)
      BT.mehka = (c, P, col) => { const key = Math.floor(c[0] / 256) + ',' + Math.floor(c[2] / 256); let g = LJ.get(key); if (!g) LJ.set(key, g = new GB(true, true)); const G = hkGCol(c[0], c[2]), m = [0, 1, 2].map(k => lerp(G[k] * 0.84, col[k], 0.3)), C = [m[0], m[1], m[2], 0.85], E = [m[0], m[1], m[2], 0], uv = (p) => [p[0] / 3, p[2] / 3], O = P.map(p => [p[0], vrGround(p[0], p[2]) + 0.06, p[2]]);
        for (let q = 0; q < O.length; q++) { const a = O[q], b = O[(q + 1) % O.length]; g.triUp(c, a, b, [C, E, E], [uv(c), uv(a), uv(b)]); } };
    }
    try {
      if (World.ext.hakoneRob) out.rob = World.ext.hakoneRob({ excluded: (x, z) => vrNear(x, z).dd < 0.05 || excluded(x, z) || inRect(x, z), railD: hkRailD, root, matV, summer: HKS, out });   // (the roadside ground from the camera behind the car: js/world-chase-bt10.js; without `prof`, so that the older flat patches of js/world-chase-bt32.js do not lie over the forest floor and the river banks outside the barrier, 25. 12. 2026)
    } finally { if (BT) [BT.snop, BT.bush, BT.mehka] = bt0; }
    if (LJ.size) { const m = new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      for (const g of LJ.values()) { const o = new THREE.Mesh(g.geometry(), m); o.name = 'hkListje'; o.receiveShadow = true; o.renderOrder = 1; o.matrixAutoUpdate = false; o.updateMatrix(); root.add(o); } }
    // the verge itself, between the gutter and the barrier: low ferns, sasa, butterbur and weeds in patches, thicker towards the barrier's foot (nothing solid: a car drives through them)
    { const RV = rng(8210), hf = w + 1.3, ds = T.ds; let nRob = 0;
      for (let s = 1; s < L - 1; s += LOD.tier === 0 ? 1.1 : 0.45) for (const side of [-1, 1]) {
        const u = RV(), q = RV(), r = RV(), a = RV() * TAU, f = s / ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f), si = side > 0 ? 1 : 0, b = Math.min(side > 0 ? T.br[i] : T.bl[i], side > 0 ? T.br[j] : T.bl[j]) - 0.35;
        if (b < hf + 0.3 || onBr[i] || onBr[j] || onWalk[si][i] || onWalk[si][j] || (SC && ((SC.rez[si][i] | SC.rez[si][j]) & 1)) || vG.paved(i, si) || vG.paved(j, si)) continue;
        const k0 = Math.sqrt(u), o = lerp(hf, b, k0), x = lerp(T.px[i] + T.nx[i] * o * side, T.px[j] + T.nx[j] * o * side, t), z = lerp(T.pz[i] + T.nz[i] * o * side, T.pz[j] + T.nz[j] * o * side, t), wood = vG.F[si][i] > 0.3;
        const P = API.VR, n = P.n6(x * 0.31 + 3, z * 0.31 + 5) * 0.65 + P.n3(x * 1.1, z * 1.1) * 0.35; if (q > sstep(0.37, 0.56, n) * (0.35 + 0.65 * k0) * (wood ? 1 : 0.85)) continue;
        if (excluded(x, z, 1) || inRect(x, z) || hkRailD(x, z) < 3.2 || (out.r15x && out.r15x(x, z))) continue; const nn = vrNear(x, z), di = nn.i < 0 ? 0 : Math.min((nn.i - i + N) % N, (i - nn.i + N) % N); if (di > 12 || vrWater(x, z).e > -0.5) continue;
        const ya = T.hy[i] + vergeAt(i, side, o), yb = T.hy[j] + vergeAt(j, side, o), y = lerp(ya, yb, t), al = (yb - ya) / ds, ac = clamp((vergeAt(i, side, o + 0.3) - vergeAt(i, side, o - 0.3)) / 0.6, -1, 1) * side, tx = (T.px[j] - T.px[i]) / ds, tz = (T.pz[j] - T.pz[i]) / ds;
        const k = podK(x, z, wood && r < 0.82), sz = (0.34 + 0.4 * r) * (0.75 + 0.35 * k0) * (k === 1 ? 1.15 : 1); pod(k, x, y - 0.02, z, sz, sz * (k === 2 ? 0.95 : 0.72), a, al * tx + ac * T.nx[i], al * tz + ac * T.nz[i]); nRob++; }
      /* the banks behind the barrier, cut or fill (1. 1. 2027): a steep face was bare earth under its picture; ferns and sasa grow out of it in patches, as the picture's moss does.
         The faces are read off the terrain's own grid (the cells within 36 m of the road, each once), so the flat ground costs next to nothing */
      const nB = POD.count(), RB2 = rng(8211), few = LOD.tier === 0 ? 0.35 : 1, G = API.VR.G, VC = API.VRC, seen = new Set(), P = API.VR;
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) for (let o = (side > 0 ? T.br[i] : T.bl[i]) + 1; o < 36; o += VC * 0.7) {
        const ci = Math.floor((T.px[i] + T.nx[i] * o * side - G.x0) / VC), cj = Math.floor((T.pz[i] + T.nz[i] * o * side - G.z0) / VC), key = cj * G.nx + ci; if (ci < 0 || cj < 0 || ci > G.nx - 2 || cj > G.nz - 2 || seen.has(key)) continue; seen.add(key);
        const h = API.vrGH(ci, cj), gx0 = (API.vrGH(ci + 1, cj) - h) / VC, gz0 = (API.vrGH(ci, cj + 1) - h) / VC, g0 = Math.hypot(gx0, gz0); if (g0 < 0.5) continue;
        for (let n = VC * VC * 0.16 * few; n > RB2(); n--) { const x = G.x0 + (ci + RB2()) * VC, z = G.z0 + (cj + RB2()) * VC, r = RB2(), a = RB2() * TAU;
          if (RB2() > sstep(0.36, 0.56, P.n6(x * 0.27 - 5, z * 0.27 + 9) * 0.7 + P.n3(x, z) * 0.3)) continue;
          if (vrNear(x, z).dd < 0.5 || excluded(x, z, 1) || inRect(x, z) || hkRailD(x, z) < 3.2 || (out.r15x && out.r15x(x, z)) || vrWater(x, z).e > -0.5) continue;
          const y = vrGround(x, z), gx = (vrGround(x + 0.4, z) - y) / 0.4, gz = (vrGround(x, z + 0.4) - y) / 0.4, kd = podK(x, z, r < 0.85), sz = (0.5 + 0.5 * r) * (kd === 1 ? 1.15 : 1);
          pod(kd + 4, x, y - 0.05, z, sz, sz * 0.8, a, gx, gz); } }
      POD.done(); out.podrast = [POD.count(), nRob, POD.count() - nB]; }
    // the shared packages draw the ferns, sasa and grass as bright faceted domes: here their greens come down to the plants' own (hkPlantGeo) and the facets' normals towards the vertical
    root.traverse(o => { if (!o.isMesh || o.name !== 'rob' || !o.userData.rob) return; const c = o.geometry.attributes.color, n = o.geometry.attributes.normal; if (!c || !n) return;
      for (let i = 0; i < c.count; i++) { const cr = c.getX(i), cg = c.getY(i), x = n.getX(i) * 0.4, y = n.getY(i) * 0.4 + 0.6, z = n.getZ(i) * 0.4, l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l);
        if (cg > cr * 1.25) c.setXYZ(i, cr * 0.74, cg * 0.6, c.getZ(i) * 0.8);
        else if (y > 0.82 && cr < 0.62 && cr < cg * 1.4 && c.getZ(i) < cr * 0.86) { const p = o.geometry.attributes.position, G = hkGCol(p.getX(i) + o.position.x, p.getZ(i) + o.position.z); c.setXYZ(i, lerp(G[0] * 0.86, cr, 0.25), lerp(G[1] * 0.86, cg, 0.25), lerp(G[2] * 0.86, c.getZ(i), 0.25)); }
        else if (cg > cr * 1.04) c.setXYZ(i, cr * 0.72, cg * 0.68, c.getZ(i) * 0.74); }   // (their flat polygons of dry grass and leaf litter: nearly the ground's own colour)
      c.needsUpdate = n.needsUpdate = true; });
    out.stats = { trees: nTrees, fill: nFill, sasa: nSasa, tiles: nTiles, farTiles: nFar, rails: +(nRail / (2 * N)).toFixed(3), base, buildings: nBld, poles: nPoles, hydrangeas: nHyd, hydRoad: nHydC, crossings: nCross, railM: Math.round(nRailM), railWallM: Math.round(nRailWall), stops: nStop, portals: nPortal, cedars: nCedar, paving: nPave, far: FAR ? FAR.P0.length / 3 : 0, boats: FAR ? FAR.boats.length : 0, fujiOver: !!(FAR && FAR.mesh2), stranske: SC ? SC.n : 0, stebricki: nStb };   // (read by the tests)
    return out;
  }

  World.ext.hakone = (scene, tex, opts) => buildHakone(scene, tex, opts);
})();
