/* =========================================================================
   WORLD — Mombasa (theme 'mombasa'): a city course on the island of Mombasa on today's roads: the town centre, the old town, under the west wall of the old fortress and along the shore road above the Likoni channel (docs/proge/mombasa.md). Its own builder (World.ext.mombasa)
   in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover, as Livorno) and the
   scenery data of js/data/mombasa.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the houses and blocks of the city in
   their OSM footprints and more of the same between them where the land is built up (pastel walls, flat roofs with their parapets), the palms,
   the round-crowned trees and the baobabs on the red ground, the concrete barriers of the city's roads, the coral rock of the shore,
   and by the road the old fortress of coral stone (its walls and bastions after its OSM outline: the model of assets/landmarks/mombasa.glb, made
   in Blender by tools/znamenitost/, World.znamenitost; until it has loaded, or if it cannot, the simpler one built here). Farther out only
   the terrain from the heights, the sea to the horizon and the far land. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, shoreBand,
    sstep, valueNoise2, vary, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const SEA = 0;   // the sea's level: the track's heights are metres above the sea

  // ---- the trees (unit height 1, instanced; docs/proge/mombasa.md, »Videz, drugi krog«): 0 a coconut palm (a slender grey-brown trunk with a slight
  //      bend, ten feathered fronds in two tiers, the young ones up, the old ones hanging, a crown of 8-9 m), 1 a shade tree (a crown of four
  //      clumps on a forked trunk), 2 a baobab (a swollen smooth grey trunk, stout bare limbs, a clump of leaves at the end of each), 3 a bush ----
  function moTube(g, P, r, n, col) {   // a limb through the points P with the radii r, softly shaded
    const ring = P.map(([x, y, z], k) => Array.from({ length: n }, (_, q) => { const a = q / n * TAU; return [[x + Math.cos(a) * r[k], y, z + Math.sin(a) * r[k]], [Math.cos(a), 0, Math.sin(a)]]; }));
    for (let k = 0; k + 1 < P.length; k++) for (let q = 0; q < n; q++) {
      const w = (q + 1) % n, A = ring[k][q], B = ring[k][w], C = ring[k + 1][w], D = ring[k + 1][q], inn = P[k].map((v, u) => (v + P[k + 1][u]) / 2);
      g.triON(A[0], C[0], B[0], A[1], C[1], B[1], inn, col, col, col); g.triON(A[0], D[0], C[0], A[1], D[1], C[1], inn, col, col, col);
    }
  }
  function moGruda(g, cx, cy, cz, r, sy, col, R, jit, lo, hi, fine) {   // a clump of leaves as World's puff, without its underside (the chase camera is above the crowns): 14 faces of 20, about 50 of 80
    const h = new GB(); API.puff(h, cx, cy, cz, r, sy, col, R, jit, lo, hi, fine);
    for (let k = 0; k < h.P.length; k += 9) if ((h.P[k + 1] + h.P[k + 4] + h.P[k + 7]) / 3 > cy - r * sy * (fine ? 0.2 : 0.5)) for (const q of ['P', 'N', 'C']) g[q].push(...h[q].slice(k, k + 9));
  }
  function moTreeGeo(kind) {
    const g = new GB(), R = rng(1698 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const tx = 0.07, ty = 0.9, n = 10;
      moTube(g, [[0, -0.02, 0], [0.018, 0.42, 0], [tx, ty + 0.01, 0]], [0.026, 0.019, 0.016], 4, [0.56, 0.5, 0.42]);
      for (let k = 0; k < n; k++) {
        const old = k % 2, a = k / n * TAU + (R() - 0.5) * 0.25, ca = Math.cos(a), sa = Math.sin(a), Lf = (old ? 0.4 : 0.35) + R() * 0.04, up = old ? 0.02 : 0.13 + R() * 0.04, dn = old ? 0.23 : 0.14;
        const c = (old ? [0.27, 0.43, 0.15] : [0.32, 0.52, 0.19]), y = (t) => ty + up * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) - dn * t * t;
        // (the middle rib and the leaflets' two edges hanging under it, wide and narrow by turns: the feathered outline)
        const mid = (t) => [tx + ca * Lf * t, y(t), sa * Lf * t], edge = (t, w, q) => [tx + ca * Lf * t - sa * w * q, y(t) - w * 0.55, sa * Lf * t + ca * w * q];
        const S = [[0, 0.012], [0.3, 0.075], [0.45, 0.04], [0.72, 0.07]], tip = mid(1), cT = c.map(v => v * 1.12), cL = c.map(v => v * 0.8);
        for (const q of [-1, 1]) {
          const N = [-sa * q * 0.5, 0.86, ca * q * 0.5], below = [tx + ca * Lf * 0.5, ty - 2, sa * Lf * 0.5];
          for (let i = 0; i + 1 < S.length; i++) {
            const A = mid(S[i][0]), B = mid(S[i + 1][0]), D = edge(S[i][0], S[i][1], q), E = edge(S[i + 1][0], S[i + 1][1], q);
            g.triON(A, B, E, N, N, N, below, cT, cT, cL); if (i) g.triON(A, E, D, N, N, N, below, cT, cL, cL);
          }
          g.triON(mid(S[3][0]), tip, edge(S[3][0], S[3][1], q), N, N, N, below, cT, cL, cL);
        }
      }
    } else if (kind === 1) {
      const bark = [0.42, 0.36, 0.29];
      moTube(g, [[0, -0.02, 0], [0.01, 0.34, 0], [-0.1, 0.56, 0.05]], [0.036, 0.026, 0.014], 3, bark); moTube(g, [[0.01, 0.32, 0], [0.13, 0.58, -0.05]], [0.022, 0.012], 3, bark);
      const c = [0.3, 0.42, 0.18];
      for (const [x, y, z, r, k] of [[0, 0.72, 0, 0.33, 1.05], [0.22, 0.6, 0.06, 0.25, 1], [-0.16, 0.61, 0.19, 0.25, 0.92], [-0.1, 0.63, -0.21, 0.24, 1.06]]) moGruda(g, x, y, z, r, 0.78, c.map(v => v * k), R, 0.2, 0.6, 1.12, !x);   // (the top one rounder: it is the one seen from the chase camera)
    } else if (kind === 2) {
      const bark = [0.8, 0.77, 0.73];   // (the smooth grey bark of a baobab; darker, it read as charcoal in its own crown's shade)
      moTube(g, [[0, -0.02, 0], [0.012, 0.13, 0.01], [-0.006, 0.36, 0], [0, 0.5, 0]], [0.168, 0.132, 0.106, 0.06], 6, bark);
      for (let k = 0; k < g.P.length; k += 3) { const h = g.P[k + 1], a = Math.round(Math.atan2(g.P[k + 2], g.P[k]) / TAU * 6 + 6) % 6, t = (a % 2 ? 0.84 : 1.04) * (0.8 + 0.2 * Math.min(1, Math.max(0, h) / 0.13)); for (let q = 0; q < 3; q++) g.C[k + q] *= t * [1, 0.98, 0.95][q]; }   // (the folds of the bark, darker at the foot)
      const c = [0.34, 0.45, 0.2];
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * TAU + R() * 0.5, L = 0.24 + R() * 0.1, y = 0.68 + (k % 3) * 0.06 + R() * 0.04, x1 = Math.cos(a) * L, z1 = Math.sin(a) * L;
        moTube(g, [[Math.cos(a) * 0.05, 0.38, Math.sin(a) * 0.05], [x1 * 0.62, y - 0.14, z1 * 0.62], [x1, y, z1]], [0.05, 0.03, 0.012], 3, bark);
        moGruda(g, x1 * 1.08, y + 0.05, z1 * 1.08, 0.19 + R() * 0.05, 0.52, c.map(v => v * (0.92 + R() * 0.16)), R, 0.32, 0.62, 1.12);
      }
      moGruda(g, 0.02, 0.87, -0.02, 0.21, 0.48, c, R, 0.32, 0.62, 1.12);
    } else { moTube(g, [[0, -0.02, 0], [0, 0.4, 0]], [0.02, 0.02], 3, [0.42, 0.36, 0.29]); ico(g, 0, 0.64, 0, 0.42, 0.72, [0.3, 0.4, 0.2], R, 0.22); }   // (the stem is under the ground: IChunks thins by the height)
    API.ROCK_SMOOTH = rs;
    if (kind === 1 || kind === 2) for (let k = 0; k < g.C.length; k += 3) {   // (the crown in tones: sunlit yellowish leaves above, deep shade between and under the clumps, a corner darker or lighter here and there; an estimate)
      if (g.C[k + 1] < g.C[k] * 1.15) continue;   // (the bark)
      const [x, y, z] = [g.P[k], g.P[k + 1], g.P[k + 2]], n = crH(Math.round(x * 40), Math.round(z * 40), 120 + kind), v = clamp((y - 0.5) / 0.42, 0, 1), t = 0.72 + 0.32 * v + (n - 0.5) * 0.3;
      g.C[k] *= t * (1 + 0.16 * v * n); g.C[k + 1] *= t; g.C[k + 2] *= t * (1 - 0.12 * v);
    }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function moGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): a warm dusty tone with flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1576), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(1577, 40), n2 = valueNoise2(1578, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.78 + wr(n1, i, j) * 0.16 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 210 * k); d[o + 1] = Math.min(255, 190 * k); d[o + 2] = Math.min(255, 165 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 80 + r() * 60; x.fillStyle = `rgba(${g + 14},${g},${g - 16},0.35)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildMombasa(scene, tex, opts) {
    const R = rng(1698), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = MO_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: (x, z) => Math.max(nrGround(x, z), SEA), props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    // what keeps the trees and the blocks off (the buildings, the fortress, the crowds, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } return e; };
    const excluded = (x, z, own) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!(own && e.sc) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const inSR = (x, z, m) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; m = m || 0; for (const e of Lc) if (e.sc && (x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + m) * (e.r + m)) return true; return false; };

    // ---- the fortress on the hill (LD.marks 'castle'): its outline, centre and reach; the ground inside it (and 12 m round) as the heights are,
    //      without the far terrain's noise, so that the model (built on the same heights) stands on it ----
    const marks = LD.marks.map(([lab, kind, s, d, fl]) => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); return { lab, kind, s, d, pts }; });
    const fort = marks.find(m => m.kind === 'castle' && m.pts.length > 3);
    let FC = null, FR = 0, FB = null;
    if (fort) {
      const u = fort.pts.slice(0, -1); FC = [u.reduce((a, p) => a + p[0], 0) / u.length, u.reduce((a, p) => a + p[1], 0) / u.length];
      for (const [x, z] of u) FR = Math.max(FR, Math.hypot(x - FC[0], z - FC[1]));
      FB = [Math.min(...u.map(p => p[0])) - 14, Math.max(...u.map(p => p[0])) + 14, Math.min(...u.map(p => p[1])) - 14, Math.max(...u.map(p => p[1])) + 14];
    }
    const segD = (pts, x, z) => { let bd = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return bd; };
    const fortW = (x, z) => { if (!fort || x < FB[0] || x > FB[1] || z < FB[2] || z > FB[3]) return 0; if (inPoly(fort.pts, x, z)) return 1; return sstep(12, 0, segD(fort.pts, x, z)); };
    // the view of the fortress from the road: the open ground in front of it (the lawns and the square between the road and the walls) keeps
    // the buildings and the trees off a 40 m wide corridor from the road's nearest point to the walls
    let FV = null;
    if (fort) { let bi = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = Math.hypot(T.px[i] - FC[0], T.pz[i] - FC[1]); if (d < bd) { bd = d; bi = i; } } FV = [[T.px[bi], T.pz[bi]], FC]; }
    const inView = (x, z, m) => !!FV && segD(FV, x, z) < 20 + m;
    const inFort = (x, z, m) => !!fort && x > FB[0] + 14 - m && x < FB[1] - 14 + m && z > FB[2] + 14 - m && z < FB[3] - 14 + m && (inPoly(fort.pts, x, z) || segD(fort.pts, x, z) < m);

    // ---- the coast: the signed distance to OSM's coastline (+ on the sea: the land lies on the left of each line), the sea's floor under the shore ----
    const CO = [], CH = 48, chash = new Map();
    for (const fl of LD.coast) { for (let k = 0; k + 3 < fl.length; k += 2) CO.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3]]); }
    CO.forEach((e, n) => { const x0 = Math.floor(Math.min(e[0], e[2]) / CH), x1 = Math.floor(Math.max(e[0], e[2]) / CH), z0 = Math.floor(Math.min(e[1], e[3]) / CH), z1 = Math.floor(Math.max(e[1], e[3]) / CH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; let Lc = chash.get(k); if (!Lc) chash.set(k, Lc = []); Lc.push(n); } });
    const seaD = (x, z) => {
      let bd = 1e9, bs = 1; const i0 = Math.floor(x / CH), j0 = Math.floor(z / CH);
      for (let r = 0; r <= 3 && bd > r * CH - CH; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const Lc = chash.get(i + ',' + j); if (!Lc) continue;
        for (const k of Lc) { const [ax, az, bx, bz] = CO[k], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), dx = x - ax - vx * t, dz = z - az - vz * t, d = Math.hypot(dx, dz);
          if (d < bd) { bd = d; bs = (dx * vz - dz * vx) > 0 ? -1 : 1; } } }
      if (bd > 25 || bd > 1e8) { const sea = nrDem(x, z) < SEA + (bs > 0 && bd < CH ? 2 : 0.6); return (bd > 1e8 ? 200 : bd) * (sea ? 1 : -1); }   // (away from the line its side by the heights; just off the shore, on the line's own sea side, the model's noise of a metre is still sea: no islets that OSM does not have)
      return bd * bs; };
    P.pad = (x, z, h) => {
      const sd = seaD(x, z);
      if (sd > 0) h = Math.min(h, SEA - 0.6 - Math.min(sd, 70) * 0.07);   // the sea's floor, deeper away from the shore
      else if (sd > -30) h = Math.max(h, SEA + 0.4 + Math.min(-sd, 30) * 0.03);   // (the shore stays above the water)
      const fw = fortW(x, z); if (fw > 0) h = lerp(h, nrDem(x, z), fw);
      return h; };
    // the ground's colours (the coast of Kenya): the red earth and ochre dust, dry grass in patches, the trees' canopy farther
    // out and the leaf litter under the crowns near the road, the dust of the town, the red rock of the steep banks, the sand of the beaches
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), sd = seaD(x, z), h = nrDem(x, z);
      let r = 0.92 + (m - 0.5) * 0.18, g = 0.74 + (m - 0.5) * 0.12 + (q - 0.5) * 0.06, b = 0.56 + (q - 0.5) * 0.08;
      // (the user's choice, card mombasa-2312, »tla 3«: mostly grass, the red earth only in patches; the picture under it is a warm tone, so
      //  the green here is set brighter than it shows)
      const gr = 0.92 - sstep(0.6, 0.86, P.n2(x, z)) * 0.8, gk = 0.94 + (m - 0.5) * 0.2; r = lerp(r, 0.5 * gk, gr); g = lerp(g, 0.7 * gk, gr); b = lerp(b, 0.34 * gk, gr);
      r = lerp(r, 0.66, sc * 0.6); g = lerp(g, 0.62, sc * 0.6); b = lerp(b, 0.4, sc * 0.6);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.36 + m * 0.06, can * 0.85); g = lerp(g, 0.42 + m * 0.05, can * 0.85); b = lerp(b, 0.24, can * 0.85);
      r = lerp(r, 0.62, cv * 0.8); g = lerp(g, 0.5, cv * 0.8); b = lerp(b, 0.38, cv * 0.8);
      const k = 0.96 + (q - 0.5) * 0.12; r = lerp(r, 0.8 * k, se * 0.2); g = lerp(g, 0.66 * k, se * 0.2); b = lerp(b, 0.52 * k, se * 0.2);   // (the town's dust: a trace, the yards are grass)
      const rk = sstep(0.9, 0.66, ny) * 0.95;
      r = lerp(r, 0.82 + q * 0.06, rk); g = lerp(g, 0.56 + q * 0.05, rk); b = lerp(b, 0.42 + q * 0.04, rk);
      if (sd > -22 && h < 3.0) { const t = sstep(-22, -6, sd) * sstep(3.0, 1.2, h); r = lerp(r, 1.1, t); g = lerp(g, 1.0, t); b = lerp(b, 0.82, t); }
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.86, t); g = lerp(g, 0.8, t); b = lerp(b, 0.72, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const OB = World.ext.mombasaOb ? World.ext.mombasaOb({ eh, EHC, exclPush, seaD, inFort, root, tex, stranske: def.stranske }) : null;   // (the car parks, the parks, the golf course and its ponds of OSM, laid on the ground: js/world-mombasa-obcestje.js)
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(moGroundTex()), vertexColors: true });
    const tiles = [];
    const loop = [];   // (a tile inside the road's convex hull that the corridor leaves out gets the coarse ring's tile: no hole of far land in the menu's model or from the hill)
    { const pts = []; for (let i = 0; i < T.N; i += 8) pts.push([T.px[i], T.pz[i]]); pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
      for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (let k = pts.length - 1; k >= 0; k--) { const p = pts[k]; while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
      loop.push(...lo.slice(0, -1), ...hi.slice(0, -1)); }
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj) || ([[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => inPoly(loop, G.x0 + (ti + a) * NRC * 32, G.z0 + (tj + b) * NRC * 32)) ? 2 : 0); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines and the centre line by the country's rules
       (World.cesta's crte), the markings across the road where OpenStreetMap has them (World.cesta's precne); the chequered lines at the start
       and at the finish ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null, CL = CZ ? CZ.at : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    for (const [a, b] of XM.brez) for (let i = Math.max(0, Math.ceil(a / ds)); i <= Math.min(N - 1, Math.floor(b / ds)); i++) CL[i] = 0;
    for (const q of XM.kosi) { const c = Math.floor(clamp(Math.floor(Math.min(q[0], q[1]) / ds), 0, N - 1) / RC); if (!xk.has(c)) xk.set(c, []); xk.get(c).push(q); }
    const PtS = (s, o, y) => { const f = clamp(s, 0, L) / ds, i0 = Math.min(N - 2, Math.floor(f)), t = clamp(f - i0, 0, 1), a = Pt(i0, o, y), b = Pt(i0 + 1, o, y); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const layX = (gl, [s0, s1, o0, o1, tri]) => {
      if (tri) { const r0 = gl.row([PtS(s0, o0, 0.034), PtS(s0, o1, 0.034)], [wx, wx]), r1 = gl.row([PtS(s1, (o0 + o1) / 2, 0.034)], [wx]); if (s1 > s0) gl.I.push(r0, r0 + 1, r1); else gl.I.push(r0 + 1, r0, r1); return; }
      const S = [s0]; for (let i = Math.floor(s0 / ds) + 1; i * ds < s1 - 0.05; i++) if (i * ds > s0 + 0.05) S.push(i * ds); S.push(s1);
      let pr = -1; for (const s of S) { const r = gl.row([PtS(s, o0, 0.034), PtS(s, o1, 0.034)], [wx, wx]); if (pr >= 0) gl.link(pr, r, 0, 1); pr = r; }
    };
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 50 + Math.floor(crH(k, 3, 37) * 70), t = 0.9 + crH(k, 5, 37) * 0.15; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.84 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return [k, k, k * 1.02]; };
    /* ---- the verges between the asphalt, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.3), -0.08), lift(bar + 0.8, -0.16), lift(bar + 3.2, -0.4)];
    };
    // the row as drawn: where the asphalt of OpenStreetMap's roads and car parks lies beyond the barrier (from bar + 0.8 on, js/world-mombasa-obcestje.js),
    // the shoulder's outer edge goes under the ground just past it (it lay up to 8 cm over that asphalt out to bar + 3.2: sand in teeth on the road)
    const vergeRis = (i, side) => {
      const pr = vergeRow(i, side), b = side > 0 ? T.br[i] : T.bl[i], at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
      if (OB && [1, 2, 3.2].some(d => OB.polozeno(...at(b + d)))) { const o = b + 1.4; pr[4] = [o, Math.min(pr[4][1], nrGround(...at(o)) - 0.15 - T.hy[i])]; }
      return pr;
    };
    /* ---- the side roads (look only, from OSM: def.stranske): their strips, shoulders and posts; the walls and the edge lines open at their mouths ---- */
    const WL = [0.9, 0.9, 0.86], bar = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const naKopnem = (c) => {   // (a side road ends 6 m short of the sea where the map's line and the game's shore part; it fades out there)
      const xy = c[6], o = [xy[0], xy[1]];
      for (let k = 2; k < xy.length; k += 2) { const x0 = xy[k - 2], z0 = xy[k - 1], dx = xy[k] - x0, dz = xy[k + 1] - z0, n = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
        for (let j = 1; j <= n; j++) if (seaD(x0 + dx * j / n, z0 + dz * j / n) > -6) { if (j > 1) o.push(x0 + dx * (j - 1) / n, z0 + dz * (j - 1) / n); return c.slice(0, 5).concat([0, o]); }
        o.push(xy[k], xy[k + 1]); }
      return c; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske.map(naKopnem), { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, odprta: true, drzava: 'Kenija' }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const fr = (f) => { const a = clamp(Math.floor(f), 0, N - 1); return [a, Math.min(N - 1, a + 1), clamp(f - a, 0, 1)]; };
    const PtF = (f, o, y) => { const [i, j, t] = fr(f), p = Pt(i, o, y); if (t < 1e-6) return p; const q = Pt(j, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const wAtF = (f) => { const [i, j, t] = fr(f); return lerp(T.wAt(i), T.wAt(j), t); };
    const barF = (f, side) => { const [i, j, t] = fr(f); return lerp(bar(i, side), bar(j, side), t); };
    if (SC) { out.cestaRob = SC.ustja.slice(); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]).sc = 1; out.stranske = SC.n; }
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1, pc = 0;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const cl = CL ? CL[i] : 0;
        if (cl) {   // (yellow between the two directions, white between the lanes of a one-way street: World.ext.mombasaCrta; a clean cut where it changes)
          const c = World.ext.mombasaCrta(dS(i * ds)), cut = pc && i > c0 && World.ext.mombasaCrta(dS((i - 1) * ds)) !== c, y = 0.034;
          if (cut) { const e = World.ext.mombasaCrta(dS((i - 1) * ds)); gl.link(pl, gl.row([Pt(i, -0.08, y), Pt(i, 0.08, y)], [e, e]), 0, 1); }
          const l = gl.row([Pt(i, -0.08, y), Pt(i, 0.08, y)], [c, c]); if (pc && !cut) gl.link(pl, l, 0, 1); pl = l;
        } pc = cl;
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) { let pq = -1; for (const f of run) { const w = wAtF(f), l = gl.row(si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)], [WL, WL]); if (pq >= 0) gl.link(pq, l, 0, 1); pq = l; } }   // (the edge lines, open at the side roads' mouths)
      for (const q of xk.get(c0 / RC) || []) layX(gl, q);
      addM(gr, aMat); addM(gl, lMat);
    }
    // the shore road's promenade: the side of the road the sea is on (-1 / 1), 0 where the sea is over 110 m away
    const OBALA = (i) => { const q = (u) => seaD(T.px[i] + T.nx[i] * u * 30, T.pz[i] + T.nz[i] * u * 30), a = q(-1), b = q(1); return Math.max(a, b) < -80 ? 0 : a > b ? -1 : 1; };
    const PL = World.ext.mombasaPlocnik({ OBALA, T, N, RC, dS, PtF, wAtF, barF, vergeAt, tek, stranske: def.stranske, naCesti: OB ? OB.naCesti : () => false, root, tex });   // (the town's pavements: js/world-mombasa-mesto.js)
    {   // the chequered lines: the start, the finish
      const gq = new GB(true), HYp = (p) => T.hy[p[3]];
      for (const s0 of [sStart, sFin]) {
        const w = T.wAt(T.idx(s0)), uM = Math.round(w * 2 / 0.8) / 16;
        const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w);
        gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br) drawn as the city's low concrete barriers; at the start and at the finish white walls with a catch
       fence and the crowd behind it; a barrier across the road at both its ends ---- */
    const startArea = (i) => { const d = dS(i * ds); return d < 140 || d > dFin - 100; };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 concrete, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const conc = [0.84, 0.82, 0.78], concD = [0.64, 0.62, 0.58], concT = [0.9, 0.88, 0.84], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    const wallRow = (gr, f, side, k) => {
      const b = barF(f, side), o = side * (b + 0.1), o2 = side * (b + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(f >> 3, side, 71) * 0.1;
      const [ts, tt] = World.ext.mombasaOgrajaTon(f, side), c0 = k === 1 ? whD : concD.map((v, n) => v * tone * ts[n]), c1 = k === 1 ? wh : conc.map((v, n) => v * tone * ts[n]), c2 = k === 0 ? concT.map((v, n) => v * tt[n]) : wh;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [c0, c1, c2, c2];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    const capW = (gr, f, side, k) => { const b = barF(f, side), o0 = side * (b + 0.1), o1 = side * (b + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(f >> 3, side, 71) * 0.1, cc = k === 1 ? whD : concD.map(v => v * tone); gr.link(gr.row([PtF(f, o0, -0.5), PtF(f, o1, -0.5)], [cc, cc]), gr.row([PtF(f, o0, h), PtF(f, o1, h)], [cc, cc]), 0, 1); };   // (the end of a cut barrier)
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) {
        let prev = -1, pk = -1;
        for (const f of run) {
          const k = kindAt(f);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, f, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
        if (run.z0) capW(gr, run[0], side, kindAt(run[0]));
        if (run.z1) capW(gr, run[run.length - 1], side, kindAt(run[run.length - 1]));
      }
      addM(gr, rMat, true);
    }
    out.barKind = () => 1;   // (Render: what stands on the barrier line: a concrete wall all the way along on both sides, kindAt's 0 the low barrier and 1 the white wall)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(96);   // (96 m pieces, not 128 m: fewer drawn by the frustum and the sun's shadow box behind the car; the same picture)
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, L - sStart - 2]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15); if (SC && (SC.rez[side > 0 ? 1 : 0][i] & 1)) { pr = -1; acc += 2; continue; }
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the spectators' context ---- */
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nBld = 0, nFill = 0, nFillVoz = 0, nStone = 0, nPost = 0;

    /* ---- the fortress on the hill: the simple one (one mesh) until the model of assets/landmarks/mombasa.glb has loaded (World.znamenitost):
       its walls along the outline, battered, ochre, a white cordon under the parapet, the parapet's merlons, and the four buildings of
       the OSM outlines in the yard, white and flat-roofed ---- */
    if (fort) {
      const gF = new GB(), u = fort.pts, och = [0.86, 0.68, 0.46], ochT = [0.8, 0.64, 0.46], wht = [0.95, 0.94, 0.9];
      let area = 0; for (let k = 0; k + 1 < u.length; k++) area += u[k][0] * u[k + 1][1] - u[k + 1][0] * u[k][1];
      const ori = Math.sign(area) || 1;
      for (let k = 0; k + 1 < u.length; k++) {
        const [ax, az] = u[k], [bx, bz] = u[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2, ys = [nrDem(ax, az), nrDem(bx, bz), nrDem(mx, mz)], y0 = Math.min(...ys), top = Math.max(...ys) + 7.5;
        box(gF, mx, y0 - 1.5, mz, len + 2.6, top - y0 + 1.5, 3.4, ang, och, ochT, true);
        box(gF, mx, top - 1.5, mz, len + 2.8, 0.35, 3.7, ang, wht, wht, true);
        const nx = -Math.sin(ang) * ori, nz = Math.cos(ang) * ori, ox = mx - nx * 1.3, oz = mz - nz * 1.3, n = Math.max(1, Math.round(len / 2.4));   // (the parapet on the outer edge)
        for (let q = 0; q < n; q++) { const t = (q + 0.5) / n - 0.5; box(gF, ox + Math.cos(ang) * t * len, top, oz + Math.sin(ang) * t * len, len / n - 0.7, 0.9, 0.8, ang, och, ochT, true); }
      }
      // the yard's buildings as OSM draws them (way id: centre x, z, length, width, angle; tools/znamenitost/mombasa.py, YARD), white, flat-roofed
      for (const [x, z, lx, lz, la] of [[1306.0, 110.9, 47.7, 11.6, -0.393] /* w99904283 */, [1227.0, 84.7, 10.6, 6.5, -0.586] /* w263829114 */,
                                        [1275.0, 136.5, 13.9, 7.3, -0.417] /* w263829119 */, [1305.1, 60.5, 12.1, 5.7, -0.364] /* w263829120 */]) {
        if (!inPoly(fort.pts, x, z)) continue;
        const y = nrDem(x, z); box(gF, x, y - 1, z, lx, 6.5, lz, la, wht, wht, true);
      }
      const fm = new THREE.Mesh(gF.geometry(), matV); fm.castShadow = fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm);
      exclPush(FC[0], FC[1], FR + 6); nStone++;
      { const [[ax, az], [bx, bz]] = FV, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 10); for (let k = 0; k <= n; k++) exclPush(ax + (bx - ax) * k / n, az + (bz - az) * k / n, 20); }   // (the view: no trees, no fill)
      out.fort = fm; out.marks = { Trdnjava: FC.slice() };
      if (World.znamenitost) World.znamenitost.add('mombasa', root, { x: FC[0], z: FC[1], fallback: fm, out });
    }

    /* ---- the buildings (OSM footprints within 60 m): houses and blocks, mostly white and cream (World.ext.mombasaBarve), most with
       a flat roof and its parapet, some old houses with a tiled roof; the shops and the public buildings in three or four floors ---- */
    const ROOF = [[0.68, 0.36, 0.24], [0.62, 0.32, 0.22], [0.72, 0.42, 0.3]];
    const WIN = [[0.3, 0.32, 0.34], [0.42, 0.36, 0.3], [0.36, 0.44, 0.48]];
    const TLO = [];   // (every house drawn, as its footprint [x, z, length, width, angle]: out.tlorisi, for tests/browser/mombasa-stavbe.test.mjs)
    const MB = World.ext.mombasaBarve;   // (the walls' and the roofs' colours by the part of the city: js/world-mombasa-mesto.js)
    const dAt = (x, z) => { const n = nrNear(x, z); return n.i >= 0 ? dS(n.i * ds) : 1e4; };
    const house = (g, bx, bz, Lb, Wb, ang, y0, hh, flat, wc, front, Rh) => {
      const dv = dAt(bx, bz), modra = MB.modra(bx, bz, dv, wc);
      if (g !== off) TLO.push([bx, bz, Lb, Wb, ang]);
      box(g, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, wc, MB.streha(bx, bz, vary([0.72, 0.68, 0.62], Rh || R, 0.05)), true);
      if (flat) World.ext.mombasaStreha(g, bx, bz, Lb, Wb, ang, y0 + hh);
      World.ext.mombasaOkna(g, bx, bz, Lb, Wb, ang, y0, hh, WIN[Math.floor(crH(bx, bz, 13) * WIN.length)], vidi, dv > 410 && dv < 1110 ? LES[Math.floor(crH(bx, bz, 66) * LES.length)] : null);   // (js/world-mombasa-mesto.js)
      nMadez += World.ext.mombasaMadezi(g, bx, bz, Lb, Wb, ang, y0, hh, wc, vidi);
      // (the user's choice, card mombasa-2312, »hiše 3«: the flat roof's walled edge, balconies and a door on the face to the road)
      if (flat) World.ext.mombasaStresniRob(g, box, bx, bz, Lb, Wb, ang, y0 + hh, wc, modra);
      if (flat) World.ext.mombasaPlocevina(g, bx, bz, Lb, Wb, ang, y0 + hh, dv);
      if (modra) World.ext.mombasaPasovi(g, bx, bz, Lb, Wb, ang, y0, hh, modra);
      { const n = nrNear(bx, bz); if (n.i >= 0) World.ext.mombasaBalkoni(g, box, bx, bz, Lb, Wb, ang, y0, hh, wc, T.px[n.i] - bx, T.pz[n.i] - bz, front); }
      if (flat) return;
      gable(g, bx, y0 + hh, bz, Lb + 0.6, Wb + 0.6, Math.min(2.4, Wb * 0.22), ang, ROOF[Math.floor(crH(bx, bz, 14) * ROOF.length)], wc);
    };
    // is a wall at (x, z) with the outward normal (nx, nz) ever turned to the road (the camera stands behind the car, within 14 m of the axis)?
    // near: a wall seen from less than 70 m, not from its edge (the shutters and the stains only there: farther off they are a pixel or two)
    const vidi = (x, z, nx, nz, near) => { const m = near ? 2 : -14, r2 = near ? 4900 : 62500; for (let i = 0; i < N; i += 4) { const dx = T.px[i] - x, dz = T.pz[i] - z; if (dx * nx + dz * nz > m && dx * dx + dz * dz < r2) return true; } return false; };
    const LES = [[0.42, 0.3, 0.2], [0.5, 0.36, 0.24], [0.36, 0.26, 0.18]]; let nMadez = 0; Object.assign(World.ext.mombasaOkna.st, { skrita: 0, polkna: 0 });
    const off = new GB();   // (what stands on a side road: drawn here and never shown, so that R runs on as before)
    const CUT = [], DELI = World.ext.mombasaDeli;   // (the buildings that reach into the road's corridor: cut back below)
    // the buildings that stand clear of the race road but reach onto the asphalt of the other carriageway (five of OSM's footprints on the left,
    // 120 m before the start to 118 m: 1.4-3.0 m from the axis of OSM way 734532813 in OSM itself; docs/proge/mombasa.md): cut back below too,
    // by the same rule. OSM's outline where there is one, else the box: its edge every 0.5 m.
    const OUT = new Map((LD.bldO || []).map(([k, p]) => [LD.bld[k][0] + ',' + LD.bld[k][1], p])), VOZ = [];
    const naVozu = (bx, bz, Lb, Wb, ang) => {
      if (!OB) return false;
      const ca = Math.cos(ang), sa = Math.sin(ang), o = OUT.get(bx + ',' + bz), P = o ? Array.from({ length: o.length >> 1 }, (_, k) => [o[2 * k], o[2 * k + 1]])
        : [[Lb / 2, Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      for (let k = 0; k < P.length; k++) { const [ax, az] = P[k], [cx, cz] = P[(k + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(cx - ax, cz - az) / 0.5)); for (let q = 0; q < n; q++) if (OB.naAsfaltu(ax + (cx - ax) * q / n, az + (cz - az) * q / n)) return true; }
      return false;
    };
    const NAD = LD.bld[102];   // (OSM w1482048866 is building=roof: an open canopy, drawn below in place of a house)
    for (const [bx, bz, Lb, Wb, ang, Hb, k0] of LD.bld) {
      if (inFort(bx, bz, 4) || inView(bx, bz, Math.max(Lb, Wb) / 2)) continue;   // (the fortress's own buildings are its model's; the view of it stays open)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      let clash = false, y0 = 1e9, sea = false; for (const [cx, cz] of corners.concat([[bx, bz]])) { const n = nrNear(cx, cz); if (n.i >= 0 && n.dd < 1.2) clash = true; y0 = Math.min(y0, nrGround(cx, cz)); if (seaD(cx, cz) > 2) sea = true; }
      if (clash && Lb >= 2.2 && Wb >= 2.2) CUT.push([bx, bz, Lb, Wb, ang, Hb, k0]);
      if (clash || sea || Lb < 2.2 || Wb < 2.2) continue;
      let srHit = false; { const u2 = Math.ceil(Lb / 4), v2 = Math.ceil(Wb / 4); for (let u = 0; u <= u2 && !srHit; u++) for (let v = 0; v <= v2; v++) { const a = (u / u2 - 0.5) * Lb, b = (v / v2 - 0.5) * Wb; if (inSR(bx + ca * a - sa * b, bz + sa * a + ca * b, -1.8)) { srHit = true; break; } } }
      const voz = !srHit && naVozu(bx, bz, Lb, Wb, ang);   // (drawn hidden as a whole, so that R runs on as before; its cut-back blocks below, in its own colour)
      const nad = bx === NAD[0] && bz === NAD[1], g = srHit || voz || nad ? off : scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      const hh = Hb || (big ? (3 + Math.floor(hk * 2)) * 3.1 : area < 45 || k0 === 4 ? 3 + hk : 6.2 + hk * 1.4), wc = vary(MB.stena(bx, bz, crH(bx, bz, 12)), R, 0.05);
      house(g, bx, bz, Lb, Wb, ang, y0, hh, big || crH(bx, bz, 15) < 0.7, wc);
      if (nad && !srHit && !voz) World.ext.mombasaNadstresek((...a) => box(scen.get(bx, bz), ...a), bx, bz, Lb, Wb, ang, y0);
      if (voz) VOZ.push([bx, bz, Lb, Wb, ang, hh, big || crH(bx, bz, 15) < 0.7, wc]);
      if (!srHit && !voz) nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);   // (the whole footprint stays closed to the crowd, the trees and the fill, as before)
    }
    /* ---- the buildings that reach into the road's corridor (29 of OSM's footprints, the two tower blocks on the left at 324 and 362 m among
       them; they were left out): they stand by the road in truth, so each is cut back to what of its footprint lies 2 m and more beyond the
       barrier, off the side roads, the roundabouts' rings, the carriageways of the other direction and the sea (World.ext.mombasaRez; OSM's
       outline where the building is no rectangle, LD.bldO), as up to three blocks of one height and colour. A building of which nothing of
       4 m is left stays out. Their own random numbers (R2): the houses before and after them keep their colours. The large building on the
       right at 345-398 m as its parts (World.ext.mombasaDeli, js/world-mombasa-mesto.js): two slabs, the round car park, the corridors. ---- */
    let nCut = 0, nPart = 0, nVoz = 0; const CUTX = [], cutNo = [];
    {
      const R2 = rng(1699);
      const okCut = (x, z) => { const n = nrNear(x, z); return !(n.i >= 0 && n.dd < 2) && seaD(x, z) < 1 && !inSR(x, z, -1.8) && !(OB && (OB.naCesti(x, z) || OB.naVoz(x, z))); };
      const block = (parts, ang, hh, flat, wc, own) => {   // (own: within a whole footprint that is closed already, above)
        const ca = Math.cos(ang), sa = Math.sin(ang); let y0 = 1e9;
        for (const [x, z, L, W] of parts) for (const [a, b] of [[0, 0], [L / 2, W / 2], [L / 2, -W / 2], [-L / 2, W / 2], [-L / 2, -W / 2]]) y0 = Math.min(y0, nrGround(x + ca * a - sa * b, z + sa * a + ca * b));
        for (const [x, z, L, W] of parts) {
          house(scen.get(x, z), x, z, L, W, ang, y0, hh, flat, wc, 0, R2); nPart++; if (own) continue; CR.block(x, z, L, W, ang);
          const lg = Math.max(L, W), sh = Math.min(L, W), n = Math.ceil(lg / sh), ux = L >= W ? ca : -sa, uz = L >= W ? sa : ca;   // (circles along the block: what keeps the street front, the trees and the fill off it)
          for (let k = 0; k < n; k++) { const t = ((k + 0.5) / n - 0.5) * lg; CUTX.push([x + ux * t, z + uz * t, Math.hypot(lg / n, sh) / 2 + 1.5]); }
        }
        return y0;
      };
      for (const [bx, bz, Lb, Wb, ang, Hb, k0] of CUT) {
        if (DELI && Math.hypot(bx - DELI.at[0], bz - DELI.at[1]) < 2) continue;   // (drawn as its parts)
        const parts = World.ext.mombasaRez(bx, bz, Lb, Wb, ang, OUT.get(bx + ',' + bz), okCut, 3);
        if (!parts.length) { cutNo.push(LD.bld.findIndex(b => b[0] === bx && b[1] === bz)); continue; }   // (its number in LD.bld, for the stats)
        const hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
        block(parts, ang, Hb || (big ? (3 + Math.floor(hk * 2)) * 3.1 : area < 45 || k0 === 4 ? 3 + hk : 6.2 + hk * 1.4), big || crH(bx, bz, 15) < 0.7, vary(MB.stena(bx, bz, crH(bx, bz, 12)), R2, 0.05));
        nCut++;
      }
      if (DELI) {
        const conc = [0.8, 0.79, 0.76], dark = [0.2, 0.21, 0.23]; let yS = null;
        for (const [x, z, L, W, a, H, poly] of DELI.slabs) {
          const parts = World.ext.mombasaRez(x, z, L, W, a, poly, okCut, 3); if (!parts.length) continue;
          yS = block(parts, a, H, true, vary(MB.stena(x, z, crH(x, z, 12)), R2, 0.04)); nCut++;
        }
        const [rx, rz, rr, rh, rf] = DELI.round, ring = Array.from({ length: 12 }, (_, k) => [rx + Math.cos(k * TAU / 12) * rr, rz + Math.sin(k * TAU / 12) * rr]);
        if (ring.every(([x, z]) => okCut(x, z))) {   // (the car park's open decks: a wall of 1.2 m and the dark opening over it on every floor)
          const g = scen.get(rx, rz), y0 = Math.min(...ring.map(([x, z]) => nrGround(x, z)));
          cyl(g, rx, y0 - 0.5, rz, rr, rh + 0.5, 32, conc, [0.6, 0.6, 0.58]);
          for (let f = 0; f < rf; f++) cyl(g, rx, y0 + f * 3 + 1.2, rz, rr + 0.05, 1.8, 32, dark, dark);
          CR.block(rx, rz, 2 * rr, 2 * rr, 0); CUTX.push([rx, rz, rr + 1.5]); nPart++; TLO.push([rx, rz, 2 * rr, 2 * rr, 0, 1]);   // (round)
          const [lx, lz, lL, lW, la, lf] = DELI.link;
          if (yS !== null) for (const f of lf) box(g, lx, y0 + f * 3, lz, lL, 3, lW, la, conc, conc);
        }
      }
      // the buildings on the other carriageway (VOZ, above), after all the others: the random numbers of those stay as they were
      for (const [bx, bz, Lb, Wb, ang, hh, flat, wc] of VOZ) {
        const parts = World.ext.mombasaRez(bx, bz, Lb, Wb, ang, OUT.get(bx + ',' + bz), okCut, 3);
        if (!parts.length) { cutNo.push(LD.bld.findIndex(b => b[0] === bx && b[1] === bz)); continue; }
        block(parts, ang, hh, flat, wc, true); nCut++; nVoz++;
      }
    }
    /* ---- the street front of the town centre and the old town (d 280-1110; docs/proge/mombasa.md, »Raziskava«): a row of two- and
       three-storey houses close behind the pavement, square to the road, gaps where OSM's side streets come in (LD.streets); the old town's
       houses of coral stone under a lime render (cream, ochre, pale), flat roofs with a parapet, a carved wooden door and on some a wooden
       balcony over the street, as the public descriptions of the old town show them; a house only where the ground is free (OSM's own
       buildings, the car parks and lawns of js/world-mombasa-obcestje.js, the view of the fortress) ---- */
    let nFront = 0;
    {
      const SG = []; for (const p of LD.streets || []) for (let k = 0; k + 3 < p.length; k += 2) SG.push([p[k], p[k + 1], p[k + 2], p[k + 3]]);
      const stD = (x, z) => { let b = 1e9; for (const [ax, az, bx, bz] of SG) { const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1, t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1); b = Math.min(b, Math.hypot(ax + vx * t - x, az + vz * t - z)); } return b; };
      const OLD = [[0.93, 0.89, 0.8], [0.9, 0.82, 0.66], [0.95, 0.93, 0.87], [0.88, 0.78, 0.62], [0.92, 0.86, 0.76]], WOOD = [[0.42, 0.3, 0.2], [0.5, 0.36, 0.24], [0.36, 0.26, 0.18]];
      for (const side of [-1, 1]) for (let d = 280; d < 1110;) {
        const Lb = 7 + crH(d, side, 61) * 5, Wb = 9 + crH(d, side, 62) * 4, dc = d + Lb / 2; d += Lb + 0.5 + crH(d, side, 63) * 1.5;
        const i = T.idx(sAt(dc)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 2.6 + Wb / 2), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, ang = T.hd[i];
        if (excluded(x, z) || inFort(x, z, 10) || inView(x, z, Wb / 2) || seaD(x, z) > -4 || stD(x, z) < Math.hypot(Lb, Wb) / 2 + 3) continue;
        const ca = Math.cos(ang), sa = Math.sin(ang), cs = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [x + ca * a - sa * b, z + sa * a + ca * b]);
        let lo = 1e9, hi = -1e9, clash = false; for (const [cx, cz] of cs) { const h = nrGround(cx, cz), n = nrNear(cx, cz); lo = Math.min(lo, h); hi = Math.max(hi, h); if (n.i >= 0 && n.dd < 1.0) clash = true; if (excluded(cx, cz)) clash = true; }
        if (clash || hi - lo > 3) continue;
        const onCut = cs.concat([[x, z]]).some(([cx, cz]) => CUTX.some(([ex, ez, er]) => (cx - ex) ** 2 + (cz - ez) ** 2 < er * er));   // (a cut-back building of OSM stands here: drawn hidden, so that R runs on as before)
        const g = onCut ? off : scen.get(x, z), old = dc > 410, fl = old ? 2 + Math.floor(crH(x, z, 64) * 2) : 3 + Math.floor(crH(x, z, 64) * 3), hh = fl * 3.1;
        const wc = vary(old ? OLD[Math.floor(crH(x, z, 65) * OLD.length)] : MB.stena(x, z, crH(x, z, 65)), R, 0.04);
        house(g, x, z, Lb, Wb, ang, lo, hh, true, wc, old ? 2 : 1);
        const fx = -T.nx[i] * side, fz = -T.nz[i] * side, ex = x + fx * Wb / 2, ez = z + fz * Wb / 2, wd = WOOD[Math.floor(crH(x, z, 66) * WOOD.length)];   // (the face to the road)
        box(g, ex + fx * 0.06, lo - 0.2, ez + fz * 0.06, 1.3, 2.5, 0.14, ang, wd, null, true);   // (the door)
        if (old && crH(x, z, 67) < 0.6) {   // (the wooden balcony on the first floor, on its brackets, with a roof over it)
          const bl = Lb * (0.45 + crH(x, z, 68) * 0.35), bx = ex + fx * 0.6, bz = ez + fz * 0.6;
          box(g, bx, lo + 3.1, bz, bl, 1.25, 1.2, ang, wd, wd.map(v => v * 0.9), true);
          box(g, bx, lo + 5.3, bz, bl + 0.3, 0.12, 1.4, ang, wd.map(v => v * 0.8), null, true);
          for (const q of [-0.45, 0.45]) box(g, bx + ca * bl * q, lo + 4.35, bz + sa * bl * q, 0.12, 0.95, 0.12, ang, wd, null, true);
        }
        if (onCut) continue;
        nFront++; CR.block(x, z, Lb, Wb, ang); exclPush(x, z, Math.max(Lb, Wb) / 2 + 1);
      }
      for (const [x, z, r] of CUTX) exclPush(x, z, r);
    }
    /* ---- the lower light of Ras Serani (OSM n1297508051, NGA Pub. 112 / Admiralty D 6772: quick white, 26 m above the sea; the lighthouse
       directories: a round white metal tower of 12 m, 1902), 36 m from the road above the channel: the tower, its gallery and the lantern ---- */
    {
      const x = 1408.6, z = 1075.3, y = nrGround(x, z), g = scen.get(x, z), wt = [0.95, 0.95, 0.93];
      cyl(g, x, y - 0.3, z, 1.25, 10.3, 12, wt, wt, 1.0);
      cyl(g, x, y + 10.0, z, 1.6, 0.25, 12, [0.88, 0.88, 0.86], wt);
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; box(g, x + Math.cos(a) * 1.5, y + 10.25, z + Math.sin(a) * 1.5, 0.06, 0.9, 0.06, 0, wt); }
      box(g, x, y + 11.1, z, 3.1, 0.08, 3.1, 0, wt);
      cyl(g, x, y + 10.25, z, 0.85, 1.4, 10, [0.62, 0.7, 0.72], null);
      cyl(g, x, y + 11.65, z, 0.95, 0.6, 10, [0.9, 0.9, 0.88], wt, 0.15);
      exclPush(x, z, 4); CR.block(x, z, 3.2, 3.2, 0); out.marks = Object.assign(out.marks || {}, { Svetilnik: [x, z] });
    }
    // more of the city where the land cover says it is built up and OpenStreetMap has no footprints (15-55 m from the road, square to it)
    {
      const Lt = NRC * 32;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 18) for (let xx = xa; xx < xa + Lt; xx += 18) {
          if (crH(xx, zz, 40) > 0.55) continue;
          const x = xx + (crH(xx, zz, 41) - 0.5) * 6, z = zz + (crH(xx, zz, 42) - 0.5) * 6, rd = nrDist(x, z);
          if (rd < 15 || rd > 55 || nrLCf(x, z, 3) < 0.5) continue;
          const Lb = 9 + crH(x, z, 43) * 7, Wb = 8 + crH(x, z, 44) * 6;
          if (rd < 0.6 * Math.hypot(Lb, Wb) + 9 || excluded(x, z, 1) || seaD(x, z) > -8 || inFort(x, z, 18)) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni < 0 || ndd < 4) continue;
          const ang = T.hd[ni], ca = Math.cos(ang), sa = Math.sin(ang);
          let lo = 1e9, hi = -1e9; for (const [a, b] of [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]]) { const h = nrGround(x + ca * a - sa * b, z + sa * a + ca * b); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          if (hi - lo > 4) continue;
          const sr = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [0, 0]].some(([a, b]) => inSR(x + ca * a - sa * b, z + sa * a + ca * b));
          const fl = 2 + Math.floor(crH(x, z, 45) * 4), voz = !sr && naVozu(x, z, Lb, Wb, ang);   // (an invented house on the opposite carriageway's asphalt, a road of the source, stays hidden as on a side road)
          house(sr || voz ? off : scen.get(x, z), x, z, Lb, Wb, ang, lo, fl * 3.1, crH(x, z, 46) < 0.85, vary(MB.stena(x, z, crH(x, z, 47)), R, 0.05));
          if (voz) nFillVoz++; else if (!sr) nFill++; CR.block(x, z, Lb, Wb, ang); exclPush(x, z, Math.max(Lb, Wb) / 2 + 2);
        }
      }
    }

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; a banner at the finish too ---- */
    const TB = World.table ? World.table.on(out, T, { at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      if (TB) TB.frame(s0 === sFin ? 1 : 0, i);
      else {
        for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
        box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.78, 0.16, 0.14]);
        box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.78, 0.16, 0.14]);
      }
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.8, 0.12, 0.12], [0.1, 0.1, 0.1], [0.95, 0.78, 0.15], [0.95, 0.95, 0.93], [0.2, 0.4, 0.7]];
      for (let d = -100; d < 130; d += 18) for (const side of [-1, 1]) {
        // (a pole that would stand on the opposite carriageway's asphalt moves towards the fence, at most to 0.4 m behind it; with no room there it is left out)
        const ii = T.idx(sAt(d)), bar = side > 0 ? T.br[ii] : T.bl[ii], at = m => [T.px[ii] + T.nx[ii] * side * (bar + m), T.pz[ii] + T.nz[ii] * side * (bar + m)];
        let m = 1.6; while (OB && m > 0.3 && OB.naAsfaltu(...at(m), 0.2)) m -= 0.2;
        if (m < 0.3) continue;
        const [px, pz] = at(m), py = nrGround(px, pz), gg = scen.get(px, pz);
        if (seaD(px, pz) > -1 || inSR(px, pz)) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    if (OB) OB.open();   // (the lawns open again to the crowd and the trees)
    let nFans = 0;
    {   // few spectators (fewFans): at the start, under the fortress, at the finish
      const runs = [[-60, 80, 1, 0.35], [dFin - 60, dFin + 20, 1, 0.3]];   // (one row: the start and the finish are inland, both sides dry)
      const at = { 'Trdnjava': [50, 1, 0.3] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return seaD(x, z) < -3; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }

    // the race day (js/world-mombasa-dan.js; C, the decision of 9. 12. on the card dd-mombasa): the closures, the marshals, the canopies, before the trees
    const dan = World.ext.mombasaDan ? World.ext.mombasaDan({ scen, CR, SC, nrGround, nrNear, seaD, excluded, inFort, inSR, exclPush, sAt, dFin }) : 0;

    /* ---- the trees, within 60 m of the road only: palms, round-crowned shade trees and baobabs on the dry ground, bushes on the scrub, palms
       and shade trees between the houses; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });   // (both sides: the fronds from below)
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'moTreeWind';
    const TK = [new IChunks(moTreeGeo(0), tMat, 384), new IChunks(moTreeGeo(1), tMat, 384), new IChunks(moTreeGeo(2), tMat, 384), new IChunks(moTreeGeo(3), tMat, 384)];   // (384 m chunks: fewer draw calls for the same trees; the picture the same)
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 palm, 1 shade tree, 2 baobab, 3 a bush (sunk)
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[3].add(x, y - 0.42 * hgt, z, rot, wid * 1.3, hgt * 1.3, c);
      else TK[sp].add(x, y, z, rot, wid, hgt, c);
      nrShade(x, z, wid * (sp === 0 ? 0.25 : sp === 3 ? 0.4 : 0.42), sp === 3 ? 0.6 : 1); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(60000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6.5) for (let xx = xa; xx < xa + Lt; xx += 6.5) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5.6, z = zz + (crH(xx, zz, 23) - 0.5) * 5.6, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24);
          const p = cl === 1 ? 0.6 : cl === 2 ? 0.35 : cl === 3 ? 0.1 : 0.04;
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z) || seaD(x, z) > -2 || inFort(x, z, 6)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (cl === 1) sp = hs < 0.3 ? 0 : hs < 0.85 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.7 ? 3 : hs < 0.85 ? 2 : 1;
          else if (cl === 3) sp = hs < 0.5 ? 0 : hs < 0.9 ? 1 : 2;
          else sp = hs < 0.4 ? 0 : hs < 0.8 ? 1 : 2;
          const hgt = sp === 0 ? 9 + hq * 6 : sp === 1 ? 6 + hq * 4 : sp === 2 ? 9 + hq * 5 : 1.3 + hq * 1.6;
          const wid = sp === 0 ? hgt * 0.9 : sp === 1 ? hgt * (0.9 + hs * 0.2) : sp === 2 ? hgt * (1.0 + hs * 0.2) : hgt * 1.2;
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 3) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col);
        }
      }
      for (const [x, z] of LD.trees) {   // OSM's single trees (palms by the seafront)
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z)) continue;
        const hgt = 10 + crH(x, z, 28) * 5; plant(0, x, z, hgt, hgt * 0.9, [0.95, 1, 0.95]);
      }
    }
    /* ---- the palms along the promenade of the shore road (its sea side, behind the barrier; js/world-mombasa-mesto.js): after the others, so that those stay ---- */
    let nPalm = 0;
    for (let d = 2806, k = 0; d < 3396; d += 11, k++) {
      const i = T.idx(sAt(d)), side = OBALA(i); if (!side) continue;
      const o = side * (bar(i, side) + 3.4 + crH(k, 5, 93) * 0.8), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, nn = nrNear(x, z);
      if (excluded(x, z) || seaD(x, z) > -1.5 || inSR(x, z, 1) || (nn.i >= 0 && nn.dd < 2.8)) continue;
      const hgt = 8.5 + crH(k, 7, 93) * 3.5; plant(0, x, z, hgt, hgt * 0.8, [0.95, 1, 0.95]); nPalm++;
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the walls of OSM by the road (within 30 m; the fences are left out): a whitewashed wall along each line ---- */
    for (const [k, fl] of LD.walls) {
      if (k > 2) continue;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 0.8) continue;
        let sr = false; { const ns = Math.max(1, Math.ceil(len / 2)); for (let u = 0; u <= ns && !sr; u++) sr = inSR(ax + (bx - ax) * u / ns, az + (bz - az) * u / ns, -1.8); }
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = sr ? off : scen.get(mx, mz);
        if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, 1.6, 1.1, ang, vary([0.28, 0.4, 0.2], R, 0.08), [0.32, 0.44, 0.22], true);
        else box(g, mx, y - 0.4, mz, len + 0.2, k === 1 ? 1.8 : 1.5, 0.35, ang, vary([0.94, 0.92, 0.88], R, 0.04), [0.9, 0.88, 0.84], true);
      }
    }

    /* ---- the rocks along the shore within 60 m of the road (the grey and ochre coral rock where the land meets the sea, not on the beaches) ---- */
    {
      const rk = [0.61, 0.58, 0.52]; let nR = 0;   // (weathered coral limestone: grey, a little ochre)
      for (const [ax, az, bx, bz] of CO) {
        const len = Math.hypot(bx - ax, bz - az);
        for (let t = 0; t < len; t += 3.5) {
          const x = ax + (bx - ax) * t / len, z = az + (bz - az) * t / len; if (nrDist(x, z) > 75 || crH(x, z, 31) > 0.5) continue;
          const r0 = 1.2 + crH(x, z, 32) * 2.2, y = Math.max(SEA - 0.6, nrGround(x, z) - r0 * 0.35);
          { const sr = inSR(x, z); nrLump(sr ? off : scen.get(x, z), x, y, z, r0, 0.62, vary(rk, R, 0.1), R, 0.25); if (!sr) nR++; }
        }
      }
      // the low broken ledge of the raised reef between them: flat grey slabs on the land's edge, in stretches with gaps (their own draws: nothing after them moves)
      const Rl = rng(1712), rs = API.ROCK_SMOOTH; let nL = 0; API.ROCK_SMOOTH = true;
      for (const [ax, az, bx, bz] of CO) {
        const len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len;
        for (let t = 1; t < len; t += 3.2) {
          const x0 = ax + ux * t, z0 = az + uz * t; if (nrDist(x0, z0) > 75 || crH(Math.floor(x0 / 26), Math.floor(z0 / 26), 33) < 0.3) continue;
          const q = crH(x0, z0, 34) * 3.6 - 0.4, x = x0 + uz * q, z = z0 - ux * q, r0 = 0.9 + crH(x0, z0, 35) * 1.4;
          if (seaD(x, z) > 0.8 || nrDist(x, z) < 8 || inSR(x, z, r0) || excluded(x, z)) continue;
          const k = 0.86 + crH(x0, z0, 36) * 0.26;
          API.rock(scen.get(x, z), x, nrGround(x, z) + 0.05, z, r0 * 1.25, r0 * 0.55, r0 * 0.85, Math.atan2(uz, ux) + (crH(x0, z0, 37) - 0.5) * 0.9, rk.map(v => v * k), Rl, 0.3, 0.5, 5); nL++;
        }
      }
      API.ROCK_SMOOTH = rs; out.rocks = nR; out.rocksLedge = nL;
    }

    /* ---- the sea to the horizon (the channel and the ocean), the shore band (foam) along the coast near the road ---- */
    {
      const WO = { len: 2.2, amp: 0.7, refl: 0.42, shal: 0.6, lap: 0.6, surf: 0.5 }, g = new THREE.PlaneGeometry(40000, 40000, 1, 1).rotateX(-Math.PI / 2);
      const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x4f93b0 }, WO))); sea.position.set((P.x0 + P.x1) / 2, SEA, (P.z0 + P.z1) / 2); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); root.add(sea);
      out.dyn.water = tex.water; out.sea = sea;
      for (let z = G.z0; z < G.z0 + (G.nz - 1) * NRC; z += 512) for (let x = G.x0; x < G.x0 + (G.nx - 1) * NRC; x += 512) {
        let near = false; for (const [ax, az] of CO) if (ax >= x - 40 && ax < x + 552 && az >= z - 40 && az < z + 552 && nrDist(ax, az) < 250) { near = true; break; }
        if (!near) continue;
        const i0 = Math.max(1, Math.floor((x - G.x0) / NRC)), j0 = Math.max(1, Math.floor((z - G.z0) / NRC)), i1 = Math.min(G.nx - 2, i0 + 64), j1 = Math.min(G.nz - 2, j0 + 64);
        const band = shoreBand(G.x0 + i0 * NRC, G.z0 + j0 * NRC, G.x0 + i1 * NRC, G.z0 + j1 * NRC, SEA + 0.015, waterline(nrGH, G.x0, G.z0, NRC, i0, i1, j0, j1, SEA), 18, { F: 4 });
        if (band && band.attributes.shore.array.some(v => v <= -1.99) && band.attributes.shore.array.some(v => v >= 9.99)) addShore(root, band, sea.material, WO);
      }
    }

    /* ---- the far land beyond the corridor (200 m cells): the island's town and the coastal bush, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 120, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15; return h < SEA + 3 ? [0.9, 0.82, 0.66] : [lerp(0.72, 0.52, t) * k, lerp(0.62, 0.5, t) * k, lerp(0.44, 0.34, t) * k]; };
      // (under the near tiles: a far cell is left out only where the near tiles cover all four of its corners, else the sea shows through the gap)
      const LT = NRC * 32, onT = new Set(); for (let k = 0; k < tiles.length; k += 3) onT.add(tiles[k] + ',' + tiles[k + 1]);
      const inG = (x, z) => x > G.x0 + NRC && x < G.x0 + (G.nx - 2) * NRC && z > G.z0 + NRC && z < G.z0 + (G.nz - 2) * NRC;   // (inside the corridor's grid: the near terrain's own height and colour, so a gap between the near tiles (inside the loop) matches them)
      const inner = (x, z) => onT.has(Math.floor((x - G.x0) / LT) + ',' + Math.floor((z - G.z0) / LT));
      // (beyond the camera's reach: its far plane is at most 700 m (js/render.js, farClip), so a cell whose centre is over 1500 m from the road
      // (700 m, half the cell's diagonal and a wide margin for the camera off the road) is never drawn on screen; left out, the picture the same)
      const RS = [], RK = Math.max(1, Math.round(25 / ds)), FAR = 1500 * 1500; for (let i = 0; i < N; i += RK) RS.push(T.px[i], T.pz[i]); RS.push(T.px[iE], T.pz[iE]);
      const inReach = (x, z) => { for (let k = 0; k < RS.length; k += 2) if ((x - RS[k]) ** 2 + (z - RS[k + 1]) ** 2 < FAR) return true; return false; };
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const xa = F.x0 + (i + 0.5) * F.cell, za = F.z0 + (j + 0.5) * F.cell, xb = xa + F.cell, zb = za + F.cell;
        if (!inReach((xa + xb) / 2, (za + zb) / 2)) continue;
        if (inner(xa, za) && inner(xb, za) && inner(xa, zb) && inner(xb, zb)) continue;
        if (nrFarCut(xa + F.cell / 2, za + F.cell / 2, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, (inG(xx, zz) ? nrGround(xx, zz) : H(a, b)) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); if (Math.max(A[1], B2[1], C[1], Dd[1]) < SEA - 0.5) continue;
        const cf = (p) => inG(p[0], p[2]) && p[1] > SEA + 1 ? API.nrGCol(p[0], p[2]).map(c => c * 0.72) : colF(p[1], p[0], p[2]);
        gf.quadUp(A, Dd, C, B2, [cf(A), cf(Dd), cf(C), cf(B2)]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the leaf litter under the trees ---- */
    let nTiles = 0;
    const barve = (i, side, pts) => World.ext.mombasaBankina({ d: dS(i * ds), side: OBALA(i) === side, x: T.px[i], z: T.pz[i], P, lc: nrLCf, gc: pts.map((p, k) => (k ? API.nrGCol(p[0], p[2]) : null)), p: pts });
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRis(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = barve(i, side, pts);
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        if (SC) SC.robovi(gv, c0, Math.min(c0 + RC, N - 1), API.nrGCol);   // (the side roads' shoulders out to the ground)
        addM(gv, gMat);
      }
      if (SC) {   // (the side roads' strips and the posts across their openings; no paint without a row of the country's markings in CRTE)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nPost = SC.predmeti(World.cesta.CRTE['Kenija'] ? (x, z) => scen.get(x, z) : (x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SC.stebricki;
      }
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    // (none within 1.9 m behind it either: a patch is up to ~1.8 m wide and reached back over the paving at 1200 m, review of the sixth round)
    // (no loose earth and tufts between the asphalt and the barrier where the street is paved: the town and the promenade)
    const naTlaku = (x, z) => { const q = nrNear(x, z); if (q.i < 0) return false; const side = q.lat < 0 ? -1 : 1, d = dS(q.i * ds); return Math.abs(q.lat) < (side > 0 ? T.br[q.i] : T.bl[q.i]) + 1.9 && (d < 1350 || (d > 2805 && d < 3395 && OBALA(q.i) === side)); };
    // The patches of soil of those groups (fans round a middle, the rim's colour made from the middle's: soil of js/world-chase-bt6.js) melt into
    // the ground here: the rim takes the colour of the ground it lies on (its texture's mean included), the middle only half of its own, so no
    // angular yellow, ochre or pink shapes stand on the grass (as in js/world-hiva.js; the same places, draws and vertices).
    const TX = [0.77, 0.7, 0.605], tlaBarva = (x, z) => {   // (up to the barrier and just behind it the shoulder's own row, farther out the ground's)
      const q = nrNear(x, z), side = q.lat < 0 ? -1 : 1, o = Math.abs(q.lat); let c = null;
      if (q.i >= 0) { const vr = vergeRis(q.i, side); if (o < vr[4][0]) {
        const pts = vr.map(([a, h]) => Pt(q.i, side * a, h)), C = barve(q.i, side, pts); let k = 0; while (k < 3 && o > vr[k + 1][0]) k++;
        const t = clamp((o - vr[k][0]) / Math.max(0.01, vr[k + 1][0] - vr[k][0]), 0, 1), a = C[k] || C[k + 1]; c = a.map((v, n) => lerp(v, C[k + 1][n], t)); } }
      return (c || API.nrGCol(x, z)).map((v, k) => v * TX[k]); }, mehki = new Set(), mehka = (g) => {
      if (mehki.has(g)) return g; mehki.add(g); const triO = g.triO;
      g.triO = function (a, b, c, col, inn, cb, cc, ...uv) {
        if (!cb || cb !== cc || Math.abs(cb[0] - col[0] * 0.9 - 0.05) + Math.abs(cb[1] - col[1] * 0.9 - 0.07) + Math.abs(cb[2] - col[2] * 0.9 - 0.03) > 1e-6) return triO.call(this, a, b, c, col, inn, cb, cc, ...uv);
        const t = tlaBarva(a[0], a[2]); nKrp++; return triO.call(this, a, b, c, t.map((v, k) => lerp(v, col[k], 0.5)), inn, tlaBarva(b[0], b[2]), tlaBarva(c[0], c[2]), ...uv); };
      return g; };
    let rob = null, nKrp = 0;
    if (World.ext.mombasaRob) {   // (the roadside ground from the camera behind the car: js/world-realizem-bt4.js)
      const Ch = API.Chunks; API.Chunks = class extends Ch { get(x, z) { return mehka(super.get(x, z)); } };
      try { rob = World.ext.mombasaRob({ scen: { get: (x, z) => mehka(scen.get(x, z)) }, excluded: (x, z) => excluded(x, z) || naTlaku(x, z), seaD, inFort, root, out }); } finally { API.Chunks = Ch; for (const g of mehki) delete g.triO; }
    }
    G.col = G.cov = P.edge = null;   // (build only)
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    out.tlorisi = TLO; out.hise = { ...World.ext.mombasaOkna.st, madezi: nMadez };
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, clash: CUT.length, cut: nCut, cutOpp: nVoz, cutParts: nPart, cutNo, fill: nFill, fillOpp: nFillVoz, front: nFront, palmeObala: nPalm, stone: nStone, fans: nFans, rocks: out.rocks, rocksLedge: out.rocksLedge, rob };   // (read by the tests)
    out.stats.plocnik = PL; out.stats.mehkeKrpe = nKrp;
    if (SC) Object.assign(out.stats, { stranske: SC.n, stebricki: nPost });
    if (dan) out.stats.dan = dan;
    return out;
  }

  World.ext.mombasa = (scene, tex, opts) => buildMombasa(scene, tex, opts);
})();
