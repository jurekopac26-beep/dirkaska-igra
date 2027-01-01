/* =========================================================================
   WORLD — Ella (theme 'ella'): its own builder (World.ext.ella). What it uses of World comes from World.api: the helpers bound here once,
   the state that changes as API.<name>, the track being built and its theme (LOD, T) copied in at each build. Built on Vršič's corridor (vrPrep
   and Los Caracoles' terrain helpers caH / caGround read the same forms: def.dem, def.lc), as Dadès; the walls between the legs of the
   hairpins as the shared world of the passes builds them (js/world-prelaz.js: copied here, that file is not changed for this road).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    AB, Chunks, GB, IChunks, RB, TAU, VRC, VRT, aPuff, aTier, aTrunk, atSf, box, brookMat, caCar, caGH, caGround, caSlope, caTileOn, clamp, crowdCtx,
    crowdFinish, crowdPut, crowdRun, cyl, gable, lerp, ouCutMat, parkOn, pkGroundMat, propFloorTable, rng, roadsideProps, rock, rpHash, sstep,
    valueNoise2, vary, vrDem, vrDist, vrFar, vrGritTex, vrLC, vrLCf, vrNear, vrPrep
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); ST = null; });   // (free the last build's grids at the next build, whichever world it is: O-1-31, 5)

  /* ================= ELLA (theme 'ella') =================
     The A23 from the valley at Pattiyakumbura up to Ella in the hill country of Sri Lanka (Uva Province): three hairpins and two sharp bends on a forested slope
     under Ella Rock, on a bright, humid morning. A look of its own: the ground's colours (eCol: the lush grass and the dark forest floor, the
     red laterite of the verges, the cuts and the yards, the grey gneiss of the bare faces, the bright green of the tea and the fields), the
     streams in their ravines (def.streams: Spa's brook shader, white where they fall steep, as the Kital Ella falls do; under the road through
     culverts with concrete headwalls and two bridges), the plants of the wet hills (eTreeGeo: broadleaf trees, tall grevilleas, areca and kitul
     palms, bananas, shrubs, tufts of grass), the houses, guesthouses and shops (def.bld: plastered walls in pastel colours under hipped roofs
     of red tile or sheet metal, a veranda in front; generic: no names or signs of any hotel, café or shop), the bus shelters (def.stops), the
     stalls by the road (def.poi), the masonry walls holding the legs of the hairpins, the low black-and-white parapets on the drops and round
     the bends, the chevrons, the viewpoint (def.views), the footways by the road (def.ways: footpaths, steps, a footbridge;
     the zebra past the finish; the roads that meet the track are package E's connectors, def.stranske), three-wheelers parked at the finish, the land beyond the corridor (irFar: the forested hills,
     the rock faces, the plains far below). Only geographic names on the boards. */
  const ECOL = [0, 0, 0];
  let ST = null;   // the streams (def.streams, prepared at each build): points every ~4 m downstream, the water's level, e[k] 1 at a stream's last point; a hash of the segments
  const STC = 24, STN = { d: 1e9, lv: 0, k: -1 };
  function stNear(x, z) {   // the nearest stream within ~STC m: its distance and water level (relative to the start line), or d 1e9
    STN.d = 1e9; STN.k = -1; if (!ST) return STN;
    const L = ST.H.get(Math.floor(x / STC) * 65536 + Math.floor(z / STC)); if (!L) return STN;
    for (let q = 0; q < L.length; q++) { const k = L[q], ax = ST.x[k], az = ST.z[k], bx = ST.x[k + 1], bz = ST.z[k + 1], ux = bx - ax, uz = bz - az, ll = ux * ux + uz * uz || 1;
      const t = clamp(((x - ax) * ux + (z - az) * uz) / ll, 0, 1), dx = x - ax - ux * t, dz = z - az - uz * t, d = Math.sqrt(dx * dx + dz * dz);
      if (d < STN.d) { STN.d = d; STN.lv = ST.lv[k] + (ST.lv[k + 1] - ST.lv[k]) * t; STN.k = k; } }
    return STN;
  }
  function eCol(x, z, h, ny, dd) {   // ground colour (times the grey grit map): the grass of the open slopes (lc 0) olive green with straw patches, darker in the hollows,
    // the dark forest floor (lc 1), the scrub (lc 2), the red laterite of the yards (lc 3), bare grey gneiss (lc 4), tea in rows along the contours
    // (lc 6), the fields (lc 7); on the steep faces red earth and grey rock; the red laterite worn bare along the shoulder (dd: metres from it)
    const P = API.VR, A = h + P.D.base, f = P.n4(x, z), q = P.c2(x, z), m = P.c1(x, z);
    let R = 0.3, G = 0.385, B = 0.18;
    const lu = sstep(0.34, 0.12, q) * 0.6; R = lerp(R, 0.22, lu); G = lerp(G, 0.325, lu); B = lerp(B, 0.125, lu);   // (the lusher, darker hollows)
    const dry = sstep(0.56, 0.84, q) * 0.62; R = lerp(R, 0.45, dry); G = lerp(G, 0.43, dry); B = lerp(B, 0.23, dry);   // (the drier, golden patches of the grassland)
    const fo = vrLCf(x, z, 1) * 0.9; R = lerp(R, 0.165, fo); G = lerp(G, 0.21, fo); B = lerp(B, 0.097, fo);
    const sh = vrLCf(x, z, 2) * 0.75; R = lerp(R, 0.225, sh); G = lerp(G, 0.295, sh); B = lerp(B, 0.128, sh);
    const se = vrLCf(x, z, 3) * 0.55; R = lerp(R, 0.52, se); G = lerp(G, 0.37, se); B = lerp(B, 0.26, se);
    const te = vrLCf(x, z, 6); if (te > 0) { const rw = 0.5 + 0.5 * Math.sin(A * 1.3 + P.n2(x, z) * 2); R = lerp(R, lerp(0.16, 0.3, rw), te); G = lerp(G, lerp(0.22, 0.39, rw), te); B = lerp(B, lerp(0.085, 0.165, rw), te); }
    const fs = vrLCf(x, z, 7), fw = sstep(0.55, 0.78, ny), fl = fs * 0.85 * fw, gr = Math.min(1, fo + sh + fs); if (gr > 0 && fw < 1) { const k = gr * (1 - fw) * 0.9; R = lerp(R, 0.18, k); G = lerp(G, 0.25, k); B = lerp(B, 0.104, k); }   // (the steep slopes of the forest and the scrub are grown over; no field lies there)
    if (fl > 0) { const pt = P.c5(x * 1.4, z * 1.4); R = lerp(R, lerp(0.42, 0.52, pt), fl); G = lerp(G, lerp(0.36, 0.38, pt), fl); B = lerp(B, lerp(0.19, 0.24, pt), fl); }   // (the red-brown tilled earth between the rows)
    const ba = Math.max(vrLCf(x, z, 4), sstep(0.7, 0.9, m) * 0.25); R = lerp(R, 0.42, ba); G = lerp(G, 0.4, ba); B = lerp(B, 0.37, ba);
    R += (f - 0.5) * 0.07; G += (f - 0.5) * 0.07; B += (f - 0.5) * 0.04;
    const sc = sstep(0.8, 0.92, P.n4(x * 1.7 + 31, z * 1.7 - 17)) * sstep(0.975, 0.9, ny) * (1 - fo) * 0.8; R = lerp(R, 0.47, sc); G = lerp(G, 0.33, sc); B = lerp(B, 0.23, sc);   // (the small red-brown scars of bare earth on the open slopes)
    const st = sstep(0.62, 0.36, ny) * (dd < 30 ? 0.9 : 0.5) * (1 - 0.96 * gr);   // the steep faces: red earth of the cuts, the grey rock showing through
    if (st > 0) { const gn = sstep(0.5, 0.8, P.c3(x, z)), k = 0.9 + 0.12 * P.n2(x * 2, z * 2);
      R = lerp(R, lerp(0.47, 0.4, gn) * k, st); G = lerp(G, lerp(0.345, 0.38, gn) * k, st); B = lerp(B, lerp(0.245, 0.35, gn) * k, st); }
    if (dd < 6) {   // the verge outwards from the asphalt: trodden earth with crushed stone in a strip of uneven width (here and there none), low grass, then what grows there
      const r = P.n4(x * 5 + 7, z * 5 - 3), g = sstep(6, 1.6, dd) * 0.8 * (1 - st), t = sstep(0.3 + 2.2 * r, 0, dd) * sstep(0.1, 0.28, r) * 0.95;
      R = lerp(lerp(R, 0.29, g), 0.47, t); G = lerp(lerp(G, 0.37, g), 0.37, t); B = lerp(lerp(B, 0.17, g), 0.265, t); }
    ECOL[0] = R; ECOL[1] = G; ECOL[2] = B; return ECOL;
  }
  function eGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (as caGCol, coloured by eCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const nx = -(caGH(ii + 1, jj) - caGH(ii - 1, jj)) / (2 * VRC), nz = -(caGH(ii, jj + 1) - caGH(ii, jj - 1)) / (2 * VRC), l = Math.hypot(nx, 1, nz), c = eCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / l, G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function eTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by eCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = caGH(i, j);
      let nx = -(caGH(i + st, j) - caGH(i - st, j)) / (2 * VRC * st), nz = -(caGH(i, j + st) - caGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = eCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // (no cracks against a coarse neighbour: as vrTileGeo)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? caTileOn(a, b) : 0);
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
  function eFarCol(A, sl, q) {   // the land beyond the corridor (irFar): a mosaic of dark forest and olive grassland, tea on the gentler upper slopes, grey-brown rock on the steepest faces, the plains below hazier and drier
    const rk = sstep(0.6, 1.05, sl) * 0.7, fo = sstep(-0.24, 0.04, q + (sl - 0.3) * 0.4), tea = sstep(0.32, 0.12, sl) * sstep(850, 1100, A) * 0.45, low = sstep(560, 300, A) * 0.55;
    let c = [lerp(0.335, 0.195, fo) + q * 0.03, lerp(0.365, 0.25, fo) + q * 0.03, lerp(0.19, 0.125, fo) + q * 0.015];
    c = [lerp(c[0], 0.26, tea), lerp(c[1], 0.335, tea), lerp(c[2], 0.145, tea)];
    c = [lerp(c[0], 0.47, rk), lerp(c[1], 0.44, rk), lerp(c[2], 0.39, rk)];
    return [lerp(c[0], 0.42, low), lerp(c[1], 0.45, low), lerp(c[2], 0.27, low)];
  }
  let eATex = null, eAKey = '', eA2Tex = null;   // (the board atlases, made once and reused by every build of the road)
  function eAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): START, FINISH, CP1-CP4 with the altitude, Ella's board at the finish, the race's banner
    const key = cps.join('|') + '|' + finA; if (eATex && eAKey === key) return eATex;
    if (eATex) eATex.dispose(); eAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('START', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(262, 142, 500, 100); txt('FINISH', 512, 196, 92, '#111', 470);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#7a1f2b'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,214,90,0.95)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd25a', 520); });
    x.fillStyle = '#1f5a3a'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#f2ecd8'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt('ELLA', 512, 812, 60, '#f6f1e2', 900); txt(finA, 512, 862, 46, '#f6f1e2', 900);
    x.fillStyle = '#7a1f2b'; x.fillRect(0, 896, 1024, 128); x.fillStyle = '#e8a628'; x.fillRect(0, 956, 1024, 8);
    txt('ELLA · UVA', 512, 930, 52, '#fff', 980); txt('A23 · 3 HAIRPINS', 512, 994, 44, '#ffd25a', 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (eATex = t);
  }
  const E_BOARDS = [['ELLA', '#1d4f9a'], ['WELLAWAYA', '#1d4f9a'], ['BANDARAWELA', '#1d4f9a'], ['VIEWPOINT', '#6b4a22'], ['DANGEROUS BENDS', '#f2f0ea'], ['SLOW', '#f2f0ea'], ['ELLA ROCK', '#6b4a22'], ['PASSARA', '#1d4f9a']];
  function eAtlas2() {   // the small signs: cells 30-31 the chevrons (black on yellow, pointing the way the road turns); rows 4-7, the place boards (two a row, 512 x 128)
    if (eA2Tex) return eA2Tex;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    for (const [k, dir] of [[30, 1], [31, -1]]) {
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#f2c21c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#141414';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); } }
    E_BOARDS.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, warn = bg === '#f2f0ea';
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = warn ? '#c8261c' : '#f2f2ee'; x.lineWidth = warn ? 12 : 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      txt(n, x0 + 256, y0 + 66, 52, warn ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (eA2Tex = t);
  }
  // a blade of grass (AB): from its foot, leaning out along a to its tip; both its faces, lit from above
  function eBlade(b, x, z, a, L, h, wd, col, tip) {
    const ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, i0 = b.v(x + px, 0, z + pz, ux * 0.35, 0.94, uz * 0.35, col), i1 = b.v(x - px, 0, z - pz, ux * 0.35, 0.94, uz * 0.35, col);
    const i2 = b.v(x + ux * L * 0.4 + px * 0.8, h * 0.62, z + uz * L * 0.4 + pz * 0.8, ux * 0.2, 0.98, uz * 0.2, [(col[0] + tip[0]) / 2, (col[1] + tip[1]) / 2, (col[2] + tip[2]) / 2]), i3 = b.v(x + ux * L, h, z + uz * L, 0, 1, 0, tip);
    const inA = [x - ux, h * 0.5, z - uz], inB = [x + ux * 3, h * 0.5, z + uz * 3];
    for (const q of [inA, inB]) { b.t(i0, i1, i2, q); b.t(i1, i3, i2, q); }
  }
  // a branch (AB): a three-sided tube from (x0, y0, z0) to (x1, y1, z1), r thick at its foot
  function aFork(b, x0, y0, z0, x1, y1, z1, r, col) {
    const A = [], B = [];
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, c = Math.cos(a), s = Math.sin(a); A.push(b.v(x0 + c * r, y0, z0 + s * r, c, 0.2, s, col)); B.push(b.v(x1 + c * r * 0.5, y1, z1 + s * r * 0.5, c, 0.2, s, col)); }
    const inn = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    for (let k = 0; k < 3; k++) { const l = (k + 1) % 3; b.t(A[k], A[l], B[k], inn); b.t(A[l], B[l], B[k], inn); }
  }
  // a frond or a leaf of the soft plants (AB): from its base along a, rising, then drooping to its tip; both its faces (lit from above)
  function aFrond(b, cx, cy, cz, a, L, lift, droop, wd, col, tip) {
    const ux = Math.cos(a), uz = Math.sin(a), px = -uz * wd, pz = ux * wd, mx = cx + ux * L * 0.5, mz = cz + uz * L * 0.5, my = cy + lift, up = 0.8, k = Math.hypot(0.25, up);
    const i0 = b.v(cx, cy, cz, ux * 0.25 / k, up / k, uz * 0.25 / k, col), i1 = b.v(mx + px, my, mz + pz, 0, 1, 0, col), i2 = b.v(mx - px, my, mz - pz, 0, 1, 0, col), i3 = b.v(cx + ux * L, cy + lift - droop, cz + uz * L, ux * 0.3, 0.95, uz * 0.3, tip);
    const above = [mx, my + 1, mz], below = [mx, my - 1, mz];
    b.t(i0, i1, i3, below); b.t(i0, i3, i2, below); b.t(i0, i1, i3, above); b.t(i0, i3, i2, above);
  }
  // the same by the road (AB; its coordinates go to U for ePlumeMat: across -1..1, along v0 + 0..1): an arching strip of n pieces from its foot along
  // a, rising at e0 and bent down by `bend` on its way, wf(s) of the half width wd wide, its edges hanging under its rib
  function aPlume(b, U, v0, cx, cy, cz, a, e0, bend, L, wd, hang, n, col, tip, wf) {
    const ux = Math.cos(a), uz = Math.sin(a); let r = 0, y = 0, p = null;
    for (let j = 0; j <= n; j++) {
      const s = j / n, e = e0 - bend * s, w = wd * wf(s), k = Math.hypot(Math.sin(e), Math.cos(e) + 0.7), nh = -Math.sin(e) / k, ny = (Math.cos(e) + 0.7) / k, c = [0, 1, 2].map(i => lerp(col[i], tip[i], s * s));
      const q = (j === 0 || j === n ? [0] : [-1, 0, 1]).map(u => { const i = b.v(cx + ux * r + uz * w * u, cy + y - hang * w * Math.abs(u), cz + uz * r - ux * w * u, ux * nh, ny, uz * nh, c); U[2 * i] = u; U[2 * i + 1] = v0 + s; return i; });
      if (p) for (let h = 0; h < 2; h++) { if (p.length > 1) b.I.push(p[h], q[Math.min(h, q.length - 1)], p[h + 1]); if (q.length > 1) b.I.push(q[h], q[h + 1], p[Math.min(h + 1, p.length - 1)]); }
      p = q; const m = e - bend / n / 2; r += Math.cos(m) * L / n; y += Math.sin(m) * L / n;
    }
  }
  /* Grass blades, ferns and the palms and bananas by the road: flat strips, both faces lit as the upper one. The coordinates say what a strip is
     (its second one; none: a plain blade): 1..2 a palm's and -2..-1 a fern's frond, leaflets on both sides of a pale rib with the gaps between
     them left out; from 3 on a banana's leaf, a pale rib and here and there a tear from its edge inwards (each leaf its own two units). Far away,
     where a leaflet is under a pixel wide, the strip closes. */
  function ePlumeMat(cut) {
    const m = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cut), pre = m.onBeforeCompile;
    m.extensions = { derivatives: true };
    m.onBeforeCompile = (sh, r) => {
      pre(sh, r);
      sh.vertexShader = '#undef DOUBLE_SIDED\n' + sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vElP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvElP = uv;');
      sh.fragmentShader = '#undef DOUBLE_SIDED\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vElP;').replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'vec2 elD = fwidth( vElP );',
        'float elU = abs( vElP.x );',
        'if ( vElP.y > 2.5 ) {',
        '  float elT = ( vElP.y - elU * 0.06 ) * 11.0 + step( 0.0, vElP.x ) * 5.3, elF = 0.5 - abs( fract( elT ) - 0.5 );',
        '  float elB = fract( sin( floor( elT + 0.5 ) * 78.233 ) * 437.5453 ), elH = fract( sin( floor( elT ) * 12.9898 ) * 437.5453 );',
        '  if ( elB < 0.6 && elF < 0.17 * smoothstep( 0.2, 1.0, elU ) * ( 1.0 - smoothstep( 0.4, 0.9, elD.y * 11.0 ) ) ) discard;',
        '  diffuseColor.rgb *= elU < 0.07 ? vec3( 1.3, 1.22, 1.3 ) : vec3( 0.88 + 0.24 * elH );',
        '} else if ( abs( vElP.y ) > 0.5 ) {',
        '  float elN = vElP.y > 0.0 ? 20.0 : 11.0, elT = ( vElP.y - elU * 0.16 ) * elN, elF = abs( fract( elT ) - 0.5 ) * 2.0;',
        '  float elH = mix( mix( 0.92, 0.4, elU ), 1.0, smoothstep( 0.35, 0.95, ( elD.y + elD.x * 0.16 ) * elN ) );',
        '  if ( elU > 0.08 && elF > elH ) discard;',
        '  diffuseColor.rgb *= elU < 0.08 ? vec3( 1.3, 1.18, 1.05 ) : vec3( mix( 1.14, 0.74, elF * elF ) );',
        '}'].join('\n'));
    };
    m.customProgramCacheKey = () => 'ellaBilke';
    return m;
  }
  // the leaves' pattern (128 px, tiled, grey: light leaves over the dark gaps between them), drawn once
  let eLeafT = null;
  function eLeafTex() {
    if (eLeafT) return eLeafT;
    const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), R = rng(9931);
    g.fillStyle = 'rgb(70,70,70)'; g.fillRect(0, 0, n, n);
    for (let k = 0; k < 520; k++) { const x = R() * n, y = R() * n, a = R() * Math.PI, l = 4 + R() * 4.5, w = l * (0.36 + R() * 0.2), v = Math.round(96 + 150 * Math.pow(k / 520, 0.8) * (0.55 + 0.45 * R()));
      g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { if (x + dx < -10 || x + dx > n + 10 || y + dy < -10 || y + dy > n + 10) continue; g.beginPath(); g.ellipse(x + dx, y + dy, l, w, a, 0, TAU); g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (eLeafT = t);
  }
  // the ground's own patterns, one texture (read only by eGndMat): r grass from above (tussocks: each one's blades out from its middle, dark between
  // them), g bare earth (clods, small stones), b a wall's stones in rough courses with their joints, a low growth of
  // broad leaves (herbs, the woods' floor): leaf over leaf, dark gaps between them
  const eAni = (t) => { const f = THREE.LinearMipmapNearestFilter; if (t.minFilter !== f) { t.anisotropy = 1; t.minFilter = f; t.needsUpdate = true; } return t; };   // (the patterns read once a pixel, from one size of the picture and not along the slant: dearer looks doubled the frame's time)
  const eDatTex = (d, n) => { const t = new THREE.DataTexture(new Uint8Array(d.buffer), n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  let eGndT = null, eKrpT = null, eSkaT = null;
  function eGndTex() {
    if (eGndT) return eGndT;
    const n = 512, cv = (v) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = grey(v); g.fillRect(0, 0, n, n); return { c, g }; };
    const grey = (v) => { v = clamp(Math.round(v), 0, 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; };
    const wrap = (x, y, r, f) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) if (x + dx > -r && x + dx < n + r && y + dy > -r && y + dy < n + r) f(x + dx, y + dy); };
    let R = rng(9932); const A = cv(46), E = cv(122), S = cv(98), H = cv(26), g = A.g, e = E.g, z = S.g; g.lineCap = 'round';
    for (let k = 0; k < 360; k++) {
      const x = R() * n, y = R() * n, r = 20 + R() * 32, q = 0.66 + 0.4 * R(), bl = []; for (let j = 0; j < 17; j++) bl.push([R() * TAU, 0.5 + 0.5 * R(), (R() - 0.5) * 0.8]);
      wrap(x, y, r + 4, (X, Y) => { for (const [a, b, lw, v] of [[0, 0.5, 5, 66], [0.25, 0.8, 4, 124], [0.55, 1, 2.6, 206]]) { g.strokeStyle = grey(v * q); g.lineWidth = lw; g.beginPath();
        for (const [t, l, c] of bl) { const L = r * l; g.moveTo(X + Math.cos(t + c * a) * L * a, Y + Math.sin(t + c * a) * L * a); g.lineTo(X + Math.cos(t + c * b) * L * b, Y + Math.sin(t + c * b) * L * b); } g.stroke(); } });
    }
    const dot = (c, x, y, a, b, t) => { c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
    for (let k = 0; k < 90; k++) { const x = R() * n, y = R() * n, r = 14 + R() * 44, v = R() < 0.5 ? 84 : 164; e.globalAlpha = 0.16; e.fillStyle = grey(v); wrap(x, y, r, (X, Y) => dot(e, X, Y, r, r * 0.7, k)); }
    e.globalAlpha = 1;
    for (let k = 0; k < 900; k++) { const x = R() * n, y = R() * n, r = 1.2 + 6.5 * Math.pow(R(), 3), v = 96 + R() * 110, t = R() * 3; wrap(x, y, r + 3, (X, Y) => { e.fillStyle = grey(52); dot(e, X + r * 0.3, Y + r * 0.4, r, r * 0.75, t); e.fillStyle = grey(v); dot(e, X, Y, r, r * 0.75, t); }); }
    // random rubble in mortar, the usual retaining wall of the hill roads (docs/proge/ella.md): stones of every size and no courses. Each stone is the cell of its own point
    // among its neighbours' (heavier points take more room), drawn in by the joint; a shadow under it, a lighter face, weather over the lot
    const Z = rng(9935), st = [], wd = (v) => v - Math.round(v / n) * n; z.lineJoin = 'round'; z.lineWidth = 6;
    for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) st.push([(i + (j & 1) / 2 + Z() * 0.9) / 12 * n, (j + Z() * 0.9) / 16 * n, 650 * Z() * Z(), 100 + 108 * Z()]);
    const kam = st.map((s) => { let p = [[-80, -60], [80, -60], [80, 60], [-80, 60]];
      for (const o of st) { const dx = wd(o[0] - s[0]), dy = wd(o[1] - s[1]), a = dx / 1.8, l = Math.hypot(a, dy), q = []; if (o === s || Math.abs(dx) > 120 || Math.abs(dy) > 90) continue;
        const t = (a * dx + dy * dy + s[2] - o[2]) / 2 / l - 4.6, f = (P) => (a * P[0] + dy * P[1]) / l - t; p.forEach((P, i) => { const Q = p[(i + 1) % p.length], u = f(P), v = f(Q); if (u <= 0) q.push(P); if (u * v < 0) q.push([lerp(P[0], Q[0], u / (u - v)), lerp(P[1], Q[1], u / (u - v))]); }); p = q; }
      return p.length > 2 && Math.abs(p.reduce((q, P, i) => { const Q = p[(i + 1) % p.length]; return q + P[0] * Q[1] - P[1] * Q[0]; }, 0)) > 90 ? p : []; });
    for (const [up, q, m] of [[-2.4, 0.5, 1], [0, 0.97, 1], [0.8, 1.02, 0.84], [1.6, 1.06, 0.6]]) kam.forEach((p, k) => { if (p.length) wrap(st[k][0], st[k][1], 80, (X, Y) => { z.fillStyle = z.strokeStyle = grey(st[k][3] * q); z.beginPath(); for (const [a, b] of p) z.lineTo(X + a * m, Y + b * m + up); z.closePath(); z.fill(); z.stroke(); }); });
    for (let k = 0; k < 700; k++) { const r = 4 + 20 * Z() * Z(), t = Z() * 3; z.globalAlpha = 0.07; z.fillStyle = grey(Z() < 0.55 ? 20 : 240); wrap(Z() * n, Z() * n, r, (X, Y) => dot(z, X, Y, r, r * 0.45, t)); }
    R = rng(1129913240);
    for (let k = 0; k < 620; k++) { const x = R() * n, y = R() * n, q = k / 619, l = 7 + R() * 8, a = R() * TAU, m = 4 + Math.floor(R() * 3), v = 48 + 172 * Math.pow(q, 1.1);
      for (let j = 0; j < m; j++) { const t = a + j / m * TAU + (R() - 0.5) * 0.5, c = grey(v * (0.74 + 0.5 * R())), w = l * (0.36 + 0.2 * R()); wrap(x + Math.cos(t) * l, y + Math.sin(t) * l, l + 2, (X, Y) => { H.g.fillStyle = c; dot(H.g, X, Y, l, w, t); }); } }
    const [d, ie, iz, ih] = [g, e, z, H.g].map((c) => c.getImageData(0, 0, n, n).data); for (let o = 0; o < d.length; o += 4) { d[o + 1] = ie[o]; d[o + 2] = iz[o]; d[o + 3] = ih[o]; }
    return (eGndT = eDatTex(d, n));
  }
  // the same patterns for the slopes and the cuts, with the gneiss itself in b where the walls have their stones in courses: broken slabs of every size
  // dipping one way, dark under their edges, steep cracks, streaks of water (after photographs of cuts and cliffs on the hill roads around Ella)
  function eSkalTex() {
    if (eSkaT) return eSkaT;
    const n = 512, R = rng(9973), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
    const grey = (v) => { v = clamp(Math.round(v), 0, 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; }, al = (a, v) => { g.globalAlpha = a; g.fillStyle = grey(v); };
    const wrap = (x, y, r, f) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) if (x + dx > -r && x + dx < n + r && y + dy > -r && y + dy < n + r) f(x + dx, y + dy); };
    al(1, 118); g.fillRect(0, 0, n, n);
    for (let k = 0; k < 260; k++) {
      const t = k < 34 ? 0 : k < 120 ? 1 : 2, L = [90, 42, 15][t] * (0.7 + R() * 0.8), D = L * (t === 2 ? 0.5 : 0.3) * (0.6 + R() * 0.8), x = R() * n, y = R() * n, a = -0.36 + (R() - 0.5) * [0.2, 0.5, 1.5][t], v = 120 + (R() - 0.5) * [44, 64, 80][t], ca = Math.cos(a), sa = Math.sin(a), q = [], m = 5 + Math.floor(R() * 3), e = [3.4, 2.6, 1.6][t];
      for (let j = 0; j < m; j++) { const u = (j + (R() - 0.5) * 0.8) / m * TAU, r = 0.75 + R() * 0.45; q.push([Math.cos(u) * L * r, Math.sin(u) * D * r]); }
      wrap(x, y, L * 1.3 + 6, (X, Y) => {
        const path = (dx, dy) => { g.beginPath(); q.forEach(([u, w], j) => g[j ? 'lineTo' : 'moveTo'](X + u * ca - w * sa + dx, Y + u * sa + w * ca + dy)); g.closePath(); };
        al(0.5, 18); path(e * 0.5, e); g.fill(); al(0.35, 18); path(e * 0.9, e * 2); g.fill();
        const gr = g.createLinearGradient(X + sa * D, Y - ca * D, X - sa * D, Y + ca * D); gr.addColorStop(0, grey(v * 1.22)); gr.addColorStop(0.3, grey(v * 1.04)); gr.addColorStop(1, grey(v * 0.7)); g.globalAlpha = 0.94; g.fillStyle = gr; path(0, 0); g.fill();
        g.save(); g.clip(); g.globalAlpha = 0.3;
        for (let j = 0; j < 4; j++) { const w = (j - 1.5) * 0.5 * D + ((k * 7 + j * 13) % 10 - 5) * 0.06 * D, l = L * 1.3; g.strokeStyle = grey((k + j) % 3 ? v * 0.66 : v * 1.3); g.lineWidth = 1 + ((k + j) % 3) * 0.5; g.beginPath(); g.moveTo(X - l * ca - w * sa, Y - l * sa + w * ca); g.lineTo(X + l * ca - w * 0.8 * sa, Y + l * sa + w * 0.8 * ca); g.stroke(); }
        g.restore(); });
    }
    g.lineJoin = 'round';
    for (let k = 0; k < 22; k++) {
      const x = R() * n, y = R() * n, a = k % 3 ? 1.04 + (R() - 0.5) * 0.5 : -0.36 + (R() - 0.5) * 0.2, l = 6 + Math.floor(R() * 9), pt = [[0, 0]], lw = 1 + R() * 2;
      for (let j = 0; j < l; j++) { const e = pt[j], b = a + (R() - 0.5) * 1.2, s = 8 + R() * 12; pt.push([e[0] + Math.cos(b) * s, e[1] + Math.sin(b) * s]); }
      wrap(x, y, l * 21, (X, Y) => { for (const [o, v, w, q] of [[1.5, 190, 1.2, 0.25], [0, 12, lw, 0.7]]) { g.strokeStyle = grey(v); g.lineWidth = w; g.globalAlpha = q; g.beginPath(); pt.forEach((e, j) => g[j ? 'lineTo' : 'moveTo'](X + e[0] + o, Y + e[1] + o * 0.5)); g.stroke(); } });
    }
    const blot = (x, y, a, b, t) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); };
    for (let k = 0; k < 110; k++) { const x = R() * n, y = R() * n, r = 10 + R() * 34, d = R() < 0.55; al(0.1, d ? 10 : 235); wrap(x, y, r * 2.4, (X, Y) => blot(X, Y, r * (d ? 0.45 : 0.9), r * (d ? 2.2 : 0.6), d ? 0.08 : k)); }
    for (let k = 0; k < 700; k++) { const x = R() * n, y = R() * n, r = 0.8 + R() * 2.4; al(0.25, R() < 0.55 ? 20 : 225); wrap(x, y, r + 1, (X, Y) => blot(X, Y, r * 1.3, r * 0.7, k)); }
    const d = new Uint8ClampedArray(eGndTex().image.data), s = g.getImageData(0, 0, n, n).data; for (let o = 0; o < d.length; o += 4) d[o + 2] = s[o] * 1.28 + (R() - 0.5) * 24;
    return (eSkaT = eDatTex(d, n));
  }
  // what grows on the open ground in patches finer than any mesh: r dry straw, g clumps of low broad-leaved herbs, b spots worn bare, a the growth's own light and dark, clump by clump
  function eKrpTex() {
    if (eKrpT) return eKrpT;
    const n = 256, d = new Uint8Array(n * n * 4), R = rng(9941), s = (v) => v * v * (3 - 2 * v), w = (i, m) => (i % m + m) % m;
    const val = (m) => { const g = Float32Array.from({ length: m * m }, R); return (x, y) => { x *= m; y *= m; const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j), G = (a, b) => g[w(b, m) * m + w(a, m)]; return lerp(lerp(G(i, j), G(i + 1, j), u), lerp(G(i, j + 1), G(i + 1, j + 1), u), v); }; };
    const cel = (m) => { const g = Float32Array.from({ length: m * m * 3 }, R), o = [0, 0]; return (x, y) => { x *= m; y *= m; const i = Math.floor(x), j = Math.floor(y); o[0] = 9; for (let b = j - 1; b < j + 2; b++) for (let a = i - 1; a < i + 2; a++) { const k = (w(b, m) * m + w(a, m)) * 3, e = Math.hypot(a + 0.12 + 0.76 * g[k] - x, b + 0.12 + 0.76 * g[k + 1] - y); if (e < o[0]) { o[0] = e; o[1] = g[k + 2]; } } return o; }; };
    const v4 = val(4), v9 = val(9), v23 = val(23), v60 = val(60), hb = cel(13), hs = cel(74), wr = cel(9), c1 = cel(42), c2 = cel(17);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n, y = (j + 0.5) / n, o = (j * n + i) * 4, f = v9(x, y), a = v23(x, y), b = v60(x, y), S = 0.5 - hs(x, y)[0];
      const dr = v4(x, y) * 0.42 + f * 0.33 + a * 0.15 + b * 0.1, H = hb(x, y), he = H[1] < 0.5 ? 0.24 + H[1] * 0.6 - H[0] + S * 0.34 + (a - 0.5) * 0.3 : -1;
      const W = wr(x, y), ba = W[1] < 0.2 ? 0.02 + W[1] * 2.6 - W[0] + (a - 0.5) * 0.6 + (b - 0.5) * 0.34 : -1, K = c1(x, y), k = (0.42 - K[0]) * (0.7 + K[1]), L = c2(x, y), l = (0.42 - L[0]) * (0.5 + L[1]);
      d[o] = clamp(0.5 + (dr - 0.5) * 2.3, 0, 1) * 255; d[o + 1] = sstep(-0.05, 0.16, he) * 255; d[o + 2] = sstep(-0.03, 0.07, ba) * 255; d[o + 3] = clamp(0.5 + k * 0.85 + l * 0.45 + (b - 0.5) * 0.25, 0, 1) * 255;
    }
    return (eKrpT = eDatTex(d, n));
  }
  // the ground: over a ground material m (its grit times the vertex colour) the patterns above, told apart by the vertex colour itself: grass (green
  // well over blue) in tussocks with straw tips; where it runs into bare earth, no even blend but tufts with the red soil between them; earth with
  // clods and stones; a steep bare face in layers (the weathered gneiss); an upright wall's (key 'zid'; warm grey, the concrete is colder) of stones.
  // Coordinates: the ground's own, 10 m to one (a wall's: along it and up)
  // (the far hills, irFar: a node there is hundreds of metres from the next, so the woods' crowns with the dark between them, the woods' hard edges and the
  // grass with its single bushes come from the same patterns, by the place on the map: aFx, for the nodes themselves move with the camera)
  function eFarMat(mesh) {
    const p = mesh.geometry.attributes.position, a = new Float32Array(p.count * 3), H0 = API.T.def.dem.base, m = mesh.material, pre = m.onBeforeCompile, tk = { value: eAni(eKrpTex()) };
    for (let k = 0; k < p.count; k++) { a[3 * k] = p.getX(k); a[3 * k + 1] = p.getZ(k); a[3 * k + 2] = p.getY(k) + H0; }   // (the place on the map and the height above the sea)
    mesh.geometry.setAttribute('aFx', new THREE.BufferAttribute(a, 3));
    m.onBeforeCompile = (sh, r) => {
      pre.call(m, sh, r); sh.uniforms.eKrp = tk;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFx;\nvarying vec2 vFx;\nvarying float vFh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFx = aFx.xy;\nvFh = aFx.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D eKrp;\nvarying vec2 vFx;\nvarying float vFh;').replace('#include <color_fragment>', [   // (two looks at the pattern a pixel, on every tier: the woods with their edge and their crowns, the grass in light and dark, the cloud's banks)
        '#include <color_fragment>',
        '  vec4 efA = texture2D( eKrp, vFx / 420.0 );',
        '  float efW = clamp( ( 0.365 - vColor.g ) * 26.0 + ( efA.r - 0.5 ) * 6.0 - 1.5, 0.0, 1.0 ) * step( vColor.g, 0.4 );',
        '  diffuseColor.rgb = diffuse * mix( vColor.rgb * ( vColor.g < 0.55 ? 0.72 + efA.a * 0.4 : 1.0 ), vec3( 0.19, 0.245, 0.125 ) * ( 0.42 + efA.a * 1.1 ), efW );',
        '  float ecN = textureLod( eKrp, vFx.yx / 2600.0 + 0.4, 1.0 ).r, ecC = clamp( vColor.b * 2.63 - 1.1, 0.0, 1.0 );',
        '  float ecE = max( ecC * 0.6 - 0.02, max( 0.12 - 0.87 * clamp( vFh / 310.0 - 1.9, 0.0, 1.0 ), 0.77 * clamp( vFh / 310.0 - 3.29, 0.0, 1.0 ) - 0.75 ) );',
        '  diffuseColor.rgb = mix( mix( diffuseColor.rgb, vec3( 0.2, 0.26, 0.15 ) * ( 0.85 + efA.a * 0.5 ), min( ecC * 2.0, 1.0 ) ), mix( vec3( 0.56, 0.635, 0.65 ), vec3( 0.93, 0.945, 0.935 ), ecN * 0.6 + 0.2 ), 0.9 * smoothstep( 0.0, 1.0, ( ecE + ecN * 0.6 - 0.13 ) * 1.2 ) );'].join('\n')).replace('uHz, vHz )', 'uHz, pow( vHz, 1.9 ) )');   // (a little less of the haze, so that the banks and the ridges behind stand out; still all of it where the near world ends)
    };
    m.customProgramCacheKey = () => 'ellaDalj';
    mesh.renderOrder = mesh.name === 'dolina' ? 48 : 49;   // (after the near world, the nearer sheet first: the pattern worked out only where it is seen, not under the whole picture)
  }
  const eGMean = () => { const c = API.pkTex().image, x = c.getContext('2d') || c, d = x.getImageData(0, 0, c.width, c.height).data; let q = 0; for (let o = 0; o < d.length; o += 4) q += d[o]; return q / (d.length / 4) / 255; };   // (the shared grit's own mean brightness)
  // (two looks at the patterns a pixel, in all: they stand in for the shared grit, not on top of it. Above NIZKA they
  // lie along a steep slope, told by the vertices' normals)
  function eGndMat(m, key) {
    const hi = LOD.tier > 0, sk = key !== 'zid', tx = { value: eAni(sk ? eSkalTex() : eGndTex()) }, tk = { value: eAni(eKrpTex()) }, l = new THREE.MeshLambertMaterial({ map: m.map, vertexColors: true }); m.dispose();
    const vr = '#include <common>\nvarying float vEgU;' + (hi ? '\nvarying vec3 vEgP;\nvarying vec2 vEgN;' : '');
    l.onBeforeCompile = (sh) => { sh.uniforms.eGnd = tx; sh.uniforms.eKrp = tk;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', vr).replace('#include <begin_vertex>', '#include <begin_vertex>\nvEgU = abs( normal.y );' + (hi ? '\nvEgP = transformed;\nvEgN = abs( normal.xz );' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', vr + '\nuniform sampler2D eGnd, eKrp;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', [
        '{',
        '  vec2 egQ = ' + (hi && key === 'tla' ? 'vEgU < 0.68 ? ( vEgN.x > vEgN.y ? vEgP.zy : vEgP.xy ) * 0.1 : ' : '') + 'vUv;',
        ...(sk ? [] : ['  bool egZ = vEgU < 0.5 && vColor.r < vColor.b * 1.22;']),   // (a wall: its stones 0.2 to 0.6 m across, the patches drawn out downwards into streaks of water)
        '  vec4 egT = texture2D( eGnd, egQ * ' + (sk ? '3.1' : '( egZ ? 1.55 : 3.1 )') + ' ), egK = texture2D( eKrp, ' + (sk ? 'egQ * 0.41' : 'egZ ? egQ * vec2( 0.36, 0.13 ) : egQ * 0.41') + ' ); vec3 egC = vColor;',
        '  float egA = clamp( ( vColor.g - vColor.b * 1.6 ) * 14.0, 0.0, 1.0 ), egB = clamp( ( egA * ( 1.0 - ' + (hi ? '0.42' : '0.55') + ' * egK.b ) + ( egT.r - 0.4 ) * 0.16 + ( egK.a - 0.5 ) * 0.22 ) * 1.9 - 0.45, 0.0, 1.0 ) * step( 0.01, egA );',   // (grass, in tufts where it thins out)
        '  egC = mix( egA > 0.0 ? mix( egC, ' + (hi ? 'vEgU < 0.68 ? vec3( 0.4, 0.34, 0.28 ) : ' : '') + 'vec3( 0.425, 0.345, 0.225 ), min( egA * 3.0, 1.0 ) ) : egC, max( egC, vec3( 0.26, 0.33, 0.15 ) * egA ), egB );',
        ...(sk ? ['  float egS = ( 1.0 - smoothstep( 1.42, 1.64, vColor.r / max( vColor.b, 0.01 ) + ( egK.a - 0.5 ) * 0.3 ) ) * ( 1.0 - smoothstep( 0.6, 0.82, vEgU ) );'] : []),   // (grey is rock, red is earth, and the one breaks up into the other)
        '  egC *= mix( ( ' + (sk ? 'mix( 0.62 + egT.g * 0.8, 0.3 + egT.b * 1.4, egS )' : 'egZ ? ( 0.35 + egT.b * 1.2 ) * mix( 0.8, 1.1, egK.a ) : 0.62 + egT.g * 0.8') + ' ) * ( 0.9 + egK.a * 0.2 ), ( 0.62 + mix( egT.r, egT.a, egK.g ) * 0.62 ) * ( 0.85 + egK.a * 0.3 ), egB );',
        '  egC *= mix( vec3( 1.0 ), mix( vec3( 0.92, 0.95, 0.95 ), vec3( 1.42, 1.12, 1.3 ), egK.r * egK.r ), egB );',
        ...(sk ? [] : ['  if ( egZ ) egC = mix( egC * mix( vec3( 0.95, 0.98, 1.04 ), vec3( 1.05, 1.0, 0.93 ), egT.b ), vec3( 0.22, 0.27, 0.115 ) * ( 0.55 + egT.a ), egK.g * smoothstep( 0.24, 0.62, egT.r * 0.75 + 0.5 - egT.b * 0.55 ) * 0.58 );']),   // (moss, from the joints out)
        '  diffuseColor.rgb *= egC * ' + eGMean().toFixed(3) + ';',
        '}'].join('\n')); };
    l.customProgramCacheKey = () => 'ellaTla' + (hi ? '-' + key : sk ? 'N' : 'NZ'); return l;
  }
  // the plants' material: the soft clumps (their shape as it was agreed, docs/realizem.md) with the leaves' pattern on them, laid by the place in the
  // world (no coordinates in the shapes: not a vertex more), and a leafy instead of a cut edge where a clump turns away from the camera; the
  // bark (redder than green) stays plain. The cut near the car's line (ouCutMat) stays in front of it
  function eLeafMat(cut) {
    const m = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), pre = m.onBeforeCompile, tx = { value: eLeafTex() };
    m.extensions = { derivatives: true };
    m.onBeforeCompile = (sh, r) => {
      pre(sh, r); sh.uniforms.eLeaf = tx;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vElN;\nvarying vec3 vElV;')
        .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvElN = transformedNormal;').replace('#include <project_vertex>', '#include <project_vertex>\nvElV = -mvPosition.xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D eLeaf;\nvarying vec3 vElN;\nvarying vec3 vElV;').replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'vec3 elG = abs( normalize( cross( dFdx( vOuW ), dFdy( vOuW ) ) ) );',
        'if ( vColor.g > vColor.r * 1.02 ) {',
        '  float elL = texture2D( eLeaf, ( elG.y > max( elG.x, elG.z ) ? vOuW.xz : elG.x > elG.z ? vOuW.zy : vOuW.xy ) * 0.42 ).r, elF = abs( dot( normalize( vElN ), normalize( vElV ) ) );',
        '  if ( elL < 0.98 - elF * 1.75 ) discard;',
        '  float elT2 = texture2D( eLeaf, vOuW.xz * 0.031 + vOuW.y * 0.017 ).r - 0.6;',
        '  diffuseColor.rgb *= ( 0.5 + elL * 0.95 ) * vec3( 1.0 + elT2 * 0.34, 1.0 + elT2 * 0.1, 1.0 - elT2 * 0.2 );',
        '}'].join('\n'));
    };
    m.customProgramCacheKey = () => 'ellaListje';
    return m;
  }
  /* The houses by the road, roofs, windows and doors: flat faces, their pattern drawn by the shader from the coordinates (metres on a roof, u along the
     eave and v up the slope; 0..1 on a window and a door; v + 32 per kind: 0 corrugated sheets, 1 clay tiles, 2 a window, 3 a door, 4 plain). The
     vertex colour is the roof's, the window frame's, the door's. The waves and the tiles fade out where they are finer than a pixel. */
  function eHouseMat(cut) {
    const m = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), pre = m.onBeforeCompile; m.extensions = { derivatives: true };
    m.onBeforeCompile = (sh, r) => {
      pre(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vEh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEh = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>', 'varying vec2 vEh;',
        'float ehH( vec2 p ) { return fract( sin( dot( mod( p, 251.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }',
        'float ehN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( ehH( i ), ehH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( ehH( i + vec2( 0.0, 1.0 ) ), ehH( i + 1.0 ), f.x ), f.y ); }'].join('\n'))
        .replace('#include <color_fragment>', ['#include <color_fragment>', '{',
        '  float ehK = floor( vEh.y / 32.0 ), ehU = vEh.x, ehV = vEh.y - ehK * 32.0; vec2 ehW = fwidth( vec2( vEh.x, vEh.y ) );',
        '  if ( ehK < 2.0 ) {',
        '    float ehS = ehN( vOuW.xz * 0.55 ) * 0.6 + ehN( vOuW.xz * 2.3 ) * 0.4;',   // (stains of the rain and the years)
        '    if ( ehK < 1.0 ) { float s = ehV / 1.8, d = ( 1.0 - fract( s ) ) * 1.8, h = ehH( vec2( floor( ehU ), floor( s ) ) ), e = min( fract( ehU ), 1.0 - fract( ehU ) );',
        '      diffuseColor.rgb *= ( 0.86 + 0.24 * h ) * ( 1.0 + 0.24 * sin( ehU * 37.699 ) * ( 1.0 - smoothstep( 0.03, 0.08, ehW.x ) ) ) * ( 1.0 - 0.34 * ( 1.0 - smoothstep( 0.03, 0.06 + ehW.y, d ) ) ) * ( 1.0 - 0.14 * ( 1.0 - smoothstep( 0.02, 0.03 + ehW.x, e ) ) );',
        '      diffuseColor.rgb *= mix( vec3( 1.02 ), vec3( 0.66, 0.63, 0.56 ), smoothstep( 0.35, 0.9, ehS ) * 0.62 );',
        '    } else { float s = ehV / 0.32, w = floor( s ), d = ( 1.0 - fract( s ) ) * 0.32, x = ehU / 0.22 + 0.5 * mod( w, 2.0 ), h = ehH( vec2( floor( x ), w ) );',
        '      float fx = 1.0 - smoothstep( 0.05, 0.13, ehW.x ), fy = 1.0 - smoothstep( 0.1, 0.26, ehW.y );',
        '      diffuseColor.rgb *= ( 1.0 + ( h - 0.5 ) * 0.34 * fx ) * ( 1.0 + 0.2 * cos( x * 6.2832 ) * fx ) * ( 1.0 - 0.5 * fy * ( 1.0 - smoothstep( 0.02, 0.06 + ehW.y, d ) ) );',
        '      diffuseColor.rgb *= mix( vec3( 1.08 ), vec3( 0.46, 0.44, 0.42 ), smoothstep( 0.4, 0.85, ehS ) * 0.7 );',
        '    }',
        '  } else if ( ehK < 3.0 ) { vec2 b = min( vec2( ehU, ehV ), 1.0 - vec2( ehU, ehV ) ); float f = min( min( b.x * 1.1, b.y * 1.3 ) - 0.075, min( abs( ehU - 0.5 ) * 1.1 - 0.035, abs( ehV - 0.7 ) * 1.3 - 0.03 ) );',
        '    diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.055, 0.06, 0.062 ), vec3( 0.2, 0.25, 0.28 ), smoothstep( 0.2, 1.0, ehV + 0.25 * ehU ) ), smoothstep( -0.012, 0.012, f ) );',
        '  } else if ( ehK < 4.0 ) { float b = min( min( ehU, 1.0 - ehU ) * 1.1, ( 1.0 - ehV ) * 2.15 ), p = abs( fract( ehU * 5.0 ) - 0.5 );',
        '    diffuseColor.rgb *= b < 0.08 ? 1.25 : b < 0.1 ? 0.45 : ( 0.8 + 0.2 * smoothstep( 0.0, 0.1, 0.5 - p ) ) * ( abs( ehV - 0.47 ) < 0.025 ? 0.7 : 1.0 ); }',
        '}'].join('\n'));
    };
    m.customProgramCacheKey = () => 'ellaHisa';
    return m;
  }
  /* a roof near the road, for eHouseMat: the outline of hipRoof or gable, kind 0 (sheets) or 1 (tiles), u0: where its pattern begins */
  function eRoof(g, cx, cy, cz, L, D, h, rot, col, hip, kind, u0) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c], r = hip ? Math.max(0, (L - D) / 2) : L / 2, inn = [cx, cy - 2, cz], V = 32 * kind + 0.01;
    const run = Math.hypot(D / 2, h), rn2 = Math.hypot(L / 2 - r, h);
    for (const e of [-1, 1]) {
      g.quadO(P(-L / 2, 0, e * D / 2), P(L / 2, 0, e * D / 2), P(r, h, 0), P(-r, h, 0), col, inn, [[u0 - L / 2, V], [u0 + L / 2, V], [u0 + r, V + run], [u0 - r, V + run]]);
      if (hip) g.triO(P(e * L / 2, 0, -D / 2), P(e * L / 2, 0, D / 2), P(e * r, h, 0), col, inn, col, col, [u0 - D / 2, V], [u0 + D / 2, V], [u0, V + rn2]);
    }
  }
  /* NIZKA: the scenery (houses, posts, boards, goods, tyres, parked cars) casts its shadow from a plainer copy: faces with an edge of 1.2 m or more as
     they are, the small ones merged on a grid of 1 m (60 of every 100 vertices went into shadows too small to see). A copy is drawn in the shadow
     pass alone: it hangs on the shadow copy of a unit shape (I, an IChunks whose own mesh is never drawn) that js/render.js shows only then. */
  // the shade of a crown: the shared copy's diamond (js/world.js, treeShadow) laid a sharp square on the ground; the same width and height with a lobed waist
  function eSencaKr(p, low) {   // (p: top, foot, four corners of the waist) -> the shared position and index, 20 vertices and 36 faces; NIZKA (low) one ring, 9 and 14: the phone's budget (tests/browser/perf.test.mjs)
    const cx = p.getX(0), cz = p.getZ(0), rx = p.getX(2) - cx, rz = p.getZ(3) - cz, y0 = p.getY(1), h = p.getY(0) - y0, R = rng(5883), M = low ? 7 : 9, P = [cx, y0 + h * 0.96, cz, cx, y0 + h * 0.1, cz], I = [];
    for (const [f, q, o] of low ? [[0.88, 0.5, 0]] : [[0.68, 0.72, 0.5], [0.86, 0.36, 0]]) for (let k = 0; k < M; k++) { const a = (k + o + (R() - 0.5) * 0.5) / M * TAU, r = f * (k % 2 ? 0.76 : 1.04) + (R() - 0.5) * 0.16; P.push(cx + Math.cos(a) * rx * r, y0 + h * (q + (R() - 0.5) * 0.16), cz + Math.sin(a) * rz * r); }
    for (let k = 0; k < M; k++) { const a = 2 + k, b = 2 + (k + 1) % M, c = a + M, d = b + M; if (low) I.push(b, a, 0, a, b, 1); else I.push(b, a, 0, a, b, d, a, d, c, c, d, 1); }
    return { p: new THREE.Float32BufferAttribute(P, 3), i: new THREE.Uint16BufferAttribute(I, 1) };
  }
  function eSence(list, root, I) {
    const sq = new Map(), b = I.base; b.computeBoundingBox(); const bb = b.boundingBox, br = Math.min(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z);
    for (const m of list) { const g = m.geometry, p = g.attributes.position.array, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.length / 3;
      for (let t = 0; t < n; t += 3) { const a = (ix ? ix[t] : t) * 3, c = (ix ? ix[t + 1] : t + 1) * 3, d = (ix ? ix[t + 2] : t + 2) * 3, L = (i, j) => Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1], p[i + 2] - p[j + 2]);
        const k = Math.floor((p[a] + p[c] + p[d]) / 3 / I.size) + ',' + Math.floor((p[a + 2] + p[c + 2] + p[d + 2]) / 3 / I.size); let e = sq.get(k); if (!e) sq.set(k, e = { P: [], V: new Map(), F: new Map() });
        if (Math.max(L(a, c), L(c, d), L(d, a)) >= 1.2) { for (const i of [a, c, d]) e.P.push(p[i], p[i + 1], p[i + 2]); continue; }
        const v = [a, c, d].map((i) => { const q = Math.floor(p[i]) + ',' + Math.floor(p[i + 1]) + ',' + Math.floor(p[i + 2]); let w = e.V.get(q); if (!w) e.V.set(q, w = [0, 0, 0, 0, e.V.size]); w[0] += p[i]; w[1] += p[i + 1]; w[2] += p[i + 2]; w[3]++; return w; });
        if (v[0] === v[1] || v[1] === v[2] || v[2] === v[0]) continue; const o = v.map((w) => w[4]), s = o.indexOf(Math.min(...o)); e.F.set(o[s] + ',' + o[(s + 1) % 3] + ',' + o[(s + 2) % 3], v); } }
    const G = [];
    for (const [k, { P, F }] of sq) { for (const v of F.values()) for (const w of v) P.push(w[0] / w[3], w[1] / w[3], w[2] / w[3]); if (!P.length) continue;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.computeBoundingBox(); g.computeBoundingSphere(); G.push(g);
      const { min: u, max: w } = g.boundingBox; I.map.set(k, [(u.x + w.x) / 2, u.y, (u.z + w.z) / 2, 0, Math.hypot(w.x - u.x, w.z - u.z) / 2 / br, Math.max(1, w.y - u.y) / bb.max.y, 1, 1, 1]); }   // (the unit shape over the whole square: when it is in view)
    const n0 = root.children.length; I.addTo(root, true); const sm = root.children.slice(n0).filter((m) => m.castShadow), mt = new THREE.MeshBasicMaterial();
    sm.forEach((m, j) => { const s = new THREE.Mesh(G[j], mt); s.name = 'ella-senca'; s.userData.noAO = s.castShadow = true; s.position.copy(m.position).negate(); s.updateMatrix(); s.matrixAutoUpdate = false; m.count = 0; m.castShadow = false; m.add(s); });
  }
  /* The shared verge's tufts and ferns (BT.tuft and BT.cushion of js/world-chase-bt*.js, the 'rob' meshes) are cones of five and of six sides: under
     the chase camera small green pyramids. Once they are all placed, each becomes grass blades or a fern's fronds: the same place, size and colours.
     Whatever is no such cone (patches of soil, stones, any later shape) stays as it is; so do the cones over 35 m from the barrier. All these
     meshes become one per square of 64 m (the camera sees some 125 m of road ahead: what is behind it or beside the picture is then not drawn). */
  function eBlades(root, mat, m) {   // (m: their new material, ePlumeMat)
    const R = rng(5881), n = [0, 0], old = [], sq = new Map(), CELL = 64;
    root.traverse((o) => { if (!o.isMesh || !o.userData.rob || o.material !== mat || o.geometry.index) return;
      const G = o.geometry.attributes; o.material = m; if (Object.keys(G).length !== 3 || !G.position || !G.normal || !G.color) return;
      const p = G.position.array, q = G.normal.array, c = G.color.array, nT = G.position.count / 3, P = new Float32Array(p.length * 2), Q = new Float32Array(p.length * 2), K = new Float32Array(p.length * 2), U = new Float32Array(p.length / 3 * 4); let w = 0;
      const top = (t) => {   // where triangle t's top corner begins, if its other two are level and lower (else -1)
        const a = t * 9, y = [p[a + 1], p[a + 4], p[a + 7]], k = y[0] > y[1] ? (y[0] > y[2] ? 0 : 2) : y[1] > y[2] ? 1 : 2, u = y[k === 0 ? 1 : 0], v = y[k === 2 ? 1 : 2]; return Math.abs(u - v) < 2e-3 && y[k] - u > 0.05 ? a + 3 * k : -1; };
      const put = (x, y, z, nx, ny, nz, C, f, u, v) => { if (v) { U[w / 3 * 2] = u; U[w / 3 * 2 + 1] = v; } P[w] = x; P[w + 1] = y; P[w + 2] = z; Q[w] = nx; Q[w + 1] = ny; Q[w + 2] = nz; K[w] = C[0] * f; K[w + 1] = C[1] * f; K[w + 2] = C[2] * f; w += 3; };
      for (let t = 0; t < nT;) { const a = top(t); let e = t + 1; if (a >= 0) while (e < nT) { const b = top(e); if (b < 0 || Math.abs(p[b] - p[a]) + Math.abs(p[b + 1] - p[a + 1]) + Math.abs(p[b + 2] - p[a + 2]) > 4e-3) break; e++; }
        const k = e - t; let x = 0, z = 0; if (k === 5 || k === 6) { for (let v = t * 9; v < e * 9; v += 3) if (p[v + 1] < p[a + 1] - 0.04) { x += p[v] / (2 * k); z += p[v + 2] / (2 * k); } }
        const dd = k === 5 || k === 6 ? vrNear(x, z).dd : 99, nr = dd < 7;   // (nr: beside the road, more blades)
        if (dd > 35) { for (let v = t * 9; v < e * 9; v++, w++) { P[w] = p[v]; Q[w] = q[v]; K[w] = c[v]; } t = e; continue; }
        let b = t * 9; while (p[b + 1] > p[a + 1] - 0.04) b += 3;   // (a corner at the foot)
        const y = p[b + 1], h = p[a + 1] - y, r = Math.hypot(p[b] - x, p[b + 2] - z), cb = [c[b], c[b + 1], c[b + 2]], ct = [c[a], c[a + 1], c[a + 2]], a0 = R() * TAU; n[k - 5]++;
        if (k === 5) { const dry = R() < 0.25 ? 0.45 : 0.08, tp = [lerp(ct[0], 0.5, dry), lerp(ct[1], 0.47, dry), lerp(ct[2], 0.24, dry)];
          for (let i = 0; i < (nr ? 7 : 4); i++) { const inn = i < 2, d = a0 + i * 2.4 + (R() - 0.5) * 0.7, ux = Math.cos(d), uz = Math.sin(d), s = r * (inn ? 0.08 : 0.2), L = r * (inn ? 0.2 + 0.2 * R() : 0.5 + 0.35 * R()), hh = h * (inn ? 1 + 0.4 * R() : 0.8 + 0.45 * R()), wd = r * (nr ? 0.06 + 0.05 * R() : 0.12 + 0.07 * R()), f = 0.84 + 0.34 * R();
            put(x + ux * s - uz * wd, y, z + uz * s + ux * wd, ux * 0.35, 0.94, uz * 0.35, cb, f); put(x + ux * s + uz * wd, y, z + uz * s - ux * wd, ux * 0.35, 0.94, uz * 0.35, cb, f); put(x + ux * L, y + hh, z + uz * L, ux * 0.15, 0.99, uz * 0.15, tp, f * 1.1); }
        } else { const cs = [lerp(cb[0], ct[0], 0.7), lerp(cb[1], ct[1], 0.7), lerp(cb[2], ct[2], 0.7)];
          const nf = nr ? 5 : 4; for (let i = 0; i < nf; i++) { const d = a0 + (i + (R() - 0.5) * 0.5) * TAU / nf, ux = Math.cos(d), uz = Math.sin(d), L = r * (0.95 + 0.45 * R()), hm = h * (0.7 + 0.45 * R()), ht = hm * (0.35 + 0.35 * R()), wd = L * (nr ? 0.23 : 0.27), f = 0.7 + 0.26 * R(), l = L * 0.52;
            const A = [x + ux * l - uz * wd, y + hm, z + uz * l + ux * wd], B = [x + ux * l + uz * wd, y + hm, z + uz * l - ux * wd];   // (a frond: up from the root, widest in the middle, its end hanging)
            put(x + ux * r * 0.05, y, z + uz * r * 0.05, ux * 0.3, 0.95, uz * 0.3, cb, f * 0.85, 0, -2); put(...A, 0, 1, 0, cs, f, -1, -1.48); put(...B, 0, 1, 0, cs, f, 1, -1.48);
            put(...A, 0, 1, 0, cs, f, -1, -1.48); put(x + ux * L, y + ht, z + uz * L, ux * 0.45, 0.89, uz * 0.45, ct, f * 1.08, 0, -1); put(...B, 0, 1, 0, cs, f, 1, -1.48); } }
        t = e; }
      const cast = o.castShadow && LOD.tier > 0, src = [P, Q, K, U]; old.push(o);   // (NIZKA: grass blades cast no shadow)
      for (let v = 0; v < w; v += 9) { const k = (cast ? 's' : '') + Math.floor(P[v] / CELL) + ',' + Math.floor(P[v + 2] / CELL); let e = sq.get(k); if (!e) sq.set(k, e = { o, cast, l: [] }); e.l.push(src, v / 3); } });
    for (const o of old) o.parent.remove(o);
    for (const { o, cast, l } of sq.values()) { const g = new THREE.BufferGeometry();
      ['position', 'normal', 'color', 'uv'].forEach((k, j) => { const c = j < 3 ? 9 : 6, B = new Float32Array(l.length / 2 * c); for (let i = 0; i < l.length; i += 2) { const a = l[i + 1] / 3 * c; B.set(l[i][j].subarray(a, a + c), i / 2 * c); } g.setAttribute(k, new THREE.BufferAttribute(B, c / 3)); });
      g.computeBoundingSphere(); const e = new THREE.Mesh(g, m); e.name = o.name; Object.assign(e.userData, o.userData, { noAO: true, noVz: true }); e.castShadow = cast; e.receiveShadow = true; e.matrixAutoUpdate = false; root.add(e); }
    return n;
  }
  // Boughs of painted leaves (round 2): every bough of a tree or shrub is a small umbrella of five vertices and four faces, its middle lifted and its
  // corners hanging, with a bough's leaves and the gaps between them out of this atlas; a dark core and the darker undersides show in the gaps, as in the
  // photographs of the forest at Ella (docs/proge/ella.md). 512 px, four cells of 256 px: 0 (top left) a broadleaf bough, whorls of long leaves at the
  // twigs' ends; 1 (top right) a gum's narrow leaves; 2 (bottom left) a bough from afar, lumps of leaves; 3 (bottom right) tall growth, blades and leaves.
  // r light, g leaf or gap, b tone (0 warm, 1 blue)
  let eSprT = null;
  function eSprayTex() {
    if (eSprT) return eSprT;
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), R = rng(9967), by = (v) => Math.round(clamp(v, 0, 1) * 255);
    g.fillStyle = 'rgb(84,0,128)'; g.fillRect(0, 0, n, n);
    const leaf = (x, y, a, l, w, v, h) => { g.fillStyle = 'rgb(' + by(v) + ',255,' + by(h) + ')'; g.beginPath(); g.ellipse(x + Math.cos(a) * l, y + Math.sin(a) * l, l, w, a, 0, TAU); g.fill(); };   // (from its foot x, y; 2 l long)
    const at = (r) => { for (;;) { const x = R() * 2 - 1, y = R() * 2 - 1, a = Math.atan2(y, x); if (Math.abs(x) ** 3 + Math.abs(y) ** 3 < 0.82 + 0.18 * Math.sin(a * 5 + 1) * Math.sin(a * 3)) return [x * r, y * r]; } };
    const whorl = (x, y, m, l, w, v, h) => { const a = R() * TAU; for (let j = 0; j < m; j++) leaf(x, y, a + (j + (R() - 0.5) * 0.6) / m * TAU, l * (0.8 + R() * 0.4), w * (0.85 + R() * 0.3), v * (0.78 + R() * 0.44), h + (R() - 0.5) * 0.4); };
    for (let k = 0; k < 130; k++) { const q = at(96); leaf(128 + q[0], 128 + q[1], R() * TAU, 7, 4.6, 0.1 + R() * 0.1, 0.65); }   // (the dark inside)
    for (let k = 12; k >= 0; k--) { const a = k * 2.4 + R() * 0.5, d = k ? 26 + 40 * Math.sqrt(k / 12) + R() * 8 : 4, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, r = 22 + R() * 9, h = 0.3 + R() * 0.45, t = 0.85 + R() * 0.3;   // (a twig's leaves each, lighter on top)
      for (let j = 0; j < 62; j++) { const q = 1 - j / 62, u = R() * TAU, e = r * Math.sqrt(q) * (0.8 + R() * 0.4); leaf(x + Math.cos(u) * e, y + Math.sin(u) * e, u + (R() - 0.5) * 1.5, 4.6 + R() * 2.4, 2.1 + R() * 0.9, t * (0.9 - 0.66 * Math.pow(q, 0.8) + (R() - 0.5) * 0.3), h + (R() - 0.5) * 0.25); } }
    for (let k = 0; k < 30; k++) { const q = at(62), d = Math.atan2(q[1], q[0]) + (R() - 0.5) * 1.6, v = 0.2 + 0.66 * k / 29;
      for (let j = 0; j < 7; j++) for (const s of [-1, 1]) leaf(384 + q[0] + Math.cos(d) * (j * 6 - 12), 128 + q[1] + Math.sin(d) * (j * 6 - 12), d + s * (0.45 + R() * 0.4), 9 + R() * 3, 2 + R() * 0.7, v * (0.75 + R() * 0.5), 0.6 + (R() - 0.5) * 0.4); }
    for (let k = 0; k < 70; k++) { const q = at(92); leaf(128 + q[0], 384 + q[1], R() * TAU, 7, 6, 0.14 + R() * 0.1, 0.7); }
    for (let k = 8; k >= 0; k--) { const a = k / 8 * TAU + (R() - 0.5) * 0.5, d = k ? 48 + R() * 14 : 0, x = 128 + Math.cos(a) * d, y = 384 + Math.sin(a) * d, r = 26 + R() * 7, h = 0.3 + R() * 0.5;
      for (let j = 0; j < 44; j++) { const q = 1 - j / 44, u = R() * TAU, e = r * Math.sqrt(q) * (0.85 + R() * 0.3); leaf(x + Math.cos(u) * e, y + Math.sin(u) * e, R() * TAU, 4 + R() * 2, 3.4 + R() * 1.2, 0.92 - 0.66 * Math.pow(q, 0.8) + (R() - 0.5) * 0.22, h); } }
    for (let k = 0; k < 46; k++) { const q = at(74), v = 0.16 + 0.66 * k / 45;
      if (k % 3) for (let j = 0, a = R() * TAU; j < 9; j++) leaf(384 + q[0], 384 + q[1], a + j * 0.7 + R() * 0.4, 15 + R() * 8, 1.7 + R() * 0.7, v * (0.8 + R() * 0.5), 0.12); else whorl(384 + q[0], 384 + q[1], 7, 9, 4, v, 0.55); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (eSprT = t);
  }
  function eSprayMat(cut, far) {   // the boughs: uv.x over 0.5 are leaves (their undersides darker), the rest trunks and limbs; both faces are lit as the upper one (far: only the upper faces, half the work on a phone)
    const m = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, map: eSprayTex(), side: far ? THREE.FrontSide : THREE.DoubleSide }), cut), pre = m.onBeforeCompile; m.shadowSide = THREE.DoubleSide;
    m.onBeforeCompile = (sh, r) => {
      pre(sh, r); sh.uniforms.eSpr = { value: eAni(eSprayTex()) }; sh.vertexShader = '#undef DOUBLE_SIDED\n' + sh.vertexShader;   // (its own sampler: winter's snow may change m.map, render.js)
      sh.fragmentShader = '#undef DOUBLE_SIDED\nuniform sampler2D eSpr;\n' + sh.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', [   // (the atlas is no colour: what its three channels mean is read here)
        '#include <color_fragment>',
        'vec3 esT = texture2D( eSpr, vUv ).rgb;',
        'if ( vUv.x > 0.5 ) {',
        LOD.tier > 0 ? '  float esD = smoothstep( 25.0, 90.0, length( vOuW - ouCam ) );' : '  float esD = 0.4;',   // (the small gaps close with distance: the texture's smaller copies would thin the crowns)
        '  if ( esT.g < mix( 0.5, 0.3, esD ) ) discard;',
        '  diffuseColor.rgb *= ( 0.46 + esT.r * 0.95 ) * ( gl_FrontFacing ? 1.0 : 0.68 ) * mix( vec3( 1.14, 1.02, 0.75 ), vec3( 0.86, 0.98, 1.15 ), esT.b );',
        '  diffuseColor.rgb += vec3( 0.07, 0.075, 0.045 ) * smoothstep( 0.72, 0.95, esT.r );',
        '}'].join('\n'));
    };
    { const k = LOD.tier > 0 ? 'ellaVeje' : 'ellaVejeN'; m.customProgramCacheKey = () => k; } return m;
  }
  // Upright growth of the verge (P18, first round): a 512 px atlas of four rows of two clumps, 256 x 128 px each, the foot closed, the top loose. Rows from the
  // top: 0 fresh grass, 1 herbs with leaves on stems, 2 tall grass gone to seed, half dry, 3 ferns. r light, g leaf or gap, b tone (0 warm, 1 blue)
  const eTrvT = [], eNizko = () => LOD.tier < 2;   // (LOW and MEDIUM: low umbrellas with the plants seen from above; HIGH: upright cards)
  function eTravaTex() {
    const lo = eNizko() ? 0 : 1; if (eTrvT[lo]) return eTrvT[lo];
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), R = rng(9981), by = (v) => Math.round(clamp(v, 0, 1) * 255);
    g.fillStyle = 'rgb(108,0,128)'; g.fillRect(0, 0, n, n);
    const ink = (v, h) => { g.fillStyle = 'rgb(' + by(v) + ',255,' + by(h) + ')'; g.beginPath(); };
    const leaf = (x, y, a, l, w, v, h) => { ink(v, h); g.ellipse(x + Math.cos(a) * l, y + Math.sin(a) * l, l, w, a, 0, TAU); g.fill(); };   // (from its foot x, y; 2 l long)
    const blade = (x, y, l, s, w, v, h) => { let a = x, b = y, d = w;   // (l high, its tip s to the side, 2 w wide at the foot; lighter towards the tip)
      for (let j = 1; j <= 5; j++) { const t = j / 5, p = x + s * t * t, q = y - l * (t - 0.1 * t * t * Math.min(1, Math.abs(s) / 40)), e = w * Math.pow(1.02 - t, 0.6); ink(v * (0.34 + 0.66 * t), h); g.moveTo(a - d, b + 0.8); g.lineTo(a + d, b + 0.8); g.lineTo(p + e, q); g.lineTo(p - e, q); g.fill(); a = p; b = q; d = e; } return [a, b]; };
    const foot = (x0, y0, hh) => { for (let k = 0; k < 46; k++) { const u = (k + 0.5) / 23 - 1; blade(x0 + 128 + u * 112, y0 + 127, hh * (1 - 0.72 * u * u) * (0.7 + R() * 0.6), (R() - 0.5) * 14, 5, 0.2, 0.55); } };   // (the closed dark foot)
    // (LOW: the same four from above, in each cell a clump of four small plants, each a star of blades, leaves or fronds, for the tufts there, see eRobGeo)
    if (eNizko()) for (let m = 0; m < 32; m++) { const k = m >> 3, x0 = ((m >> 2) & 1) * 256, a0 = (m & 3) * 1.57 + R(), d0 = (m & 3 ? 34 : 12) + 20 * R(), r0 = (116 - d0) * (0.72 + 0.28 * R()) / 116;
      const star = (N, fn) => { for (let i = 0; i < N; i++) { g.save(); g.rotate(i * 2.4 + R() * 0.6); fn(i / N); g.restore(); } };
      g.save(); g.beginPath(); g.rect(x0, k * 128, 256, 128); g.clip(); g.translate(x0 + 128, k * 128 + 64); g.scale(1, 0.5); g.translate(Math.cos(a0) * d0, Math.sin(a0) * d0); g.scale(r0, r0);
      star(14, () => blade(0, 0, 50 + R() * 40, 0, 10, 0.16, 0.5));
      if (k === 1) star(46, (t) => leaf(0, -92 * (1 - 0.8 * t) * (0.5 + 0.5 * R()), -Math.PI / 2 + (R() - 0.5) * 1.5, 11 + R() * 8, 6 + R() * 4, 0.24 + 0.46 * t + (R() - 0.5) * 0.24, 0.3 + R() * 0.45));
      else if (k === 3) star(9, (t) => { const l = 78 + R() * 38, s = (R() - 0.5) * 50, v = 0.3 + 0.36 * R(), h = 0.35 + R() * 0.3; for (let j = 2; j <= 11; j++) { const q = j / 11, b = 15 * Math.pow(1.05 - q, 0.6); for (const e of [-1, 1]) leaf(s * q * q, -l * q, -Math.PI / 2 + e * 1.1, b, 4.5, v * (0.6 + 0.45 * q) * (e < 0 ? 1.16 : 0.8), h); } });
      else star(k ? 34 : 42, (t) => blade(0, 0, 40 + 76 * R(), (R() - 0.5) * 60, 3.4 + R() * 2.6, 0.26 + 0.44 * t + (R() - 0.5) * 0.26, k && R() < 0.55 ? 0.2 : 0.35));
      g.restore(); }
    else for (let m = 0; m < 2; m++) { const x0 = m * 256, at = () => (R() + R() - 1) * (m ? 0.96 : 0.9);
      foot(x0, 0, 42);
      for (let k = 0; k < 170; k++) { const u = at(), l = (30 + 84 * Math.pow(R(), 0.8)) * (1 - 0.58 * u * u) * (1.06 - 0.3 * k / 170); blade(x0 + 128 + u * 116, 127, l, (u * 16 + (R() - 0.5) * 50) * l / 80, 1.5 + R() * 1.3, 0.3 + 0.55 * k / 170 + (R() - 0.5) * 0.24, 0.3 + (R() - 0.5) * 0.4); }
      foot(x0, 128, 50);
      for (let k = 0; k < 26; k++) { const u = (k % 13 + R()) / 6.5 - 1, l = (40 + 62 * R()) * (1 - 0.5 * u * u) * (k < 13 ? 1 : 0.72), s = u * 20 + (R() - 0.5) * 22, x = x0 + 128 + u * 98, v = 0.34 + 0.5 * k / 26, h = 0.3 + R() * 0.45, b = 5.5 + R() * 4; blade(x, 255, l, s, 1.2, v * 0.6, 0.3);   // (a stem with its leaves in pairs, smaller and lighter upwards)
        for (let j = 1; j <= 6; j++) { const t = j / 6, p = x + s * t * t, q = 255 - l * t; for (const e of [-1, 1]) leaf(p, q, (e < 0 ? Math.PI : 0) - e * (0.15 + 0.75 * t) + (R() - 0.5) * 0.5, b * (1.12 - 0.5 * t), b * (0.5 - 0.16 * t), v * (0.5 + 0.55 * t) * (0.82 + R() * 0.36), h); } }
      foot(x0, 256, 30);
      for (let k = 0; k < 120; k++) { const u = at(), l = (34 + 72 * R()) * (1 - 0.45 * u * u), dry = R() < 0.55; const q = blade(x0 + 128 + u * 114, 383, l, (u * 18 + (R() - 0.5) * 64) * l / 90, 1.1 + R() * 1.1, 0.4 + 0.5 * k / 120 + (R() - 0.5) * 0.2, dry ? 0.2 : 0.35);
        if (k % 5 === 0) for (let j = 0; j < 5; j++) leaf(q[0] + (R() - 0.5) * 3, q[1] + 10 - j * 3, -Math.PI / 2 + (R() - 0.5) * 1.1, 3.6, 1.2, 0.62 + R() * 0.3, 0); }
      foot(x0, 384, 30);
      for (let k = 0; k < 13; k++) { const u = (k % 2 ? 1 : -1) * (k + 0.5) / 13, s = u * 96 + (R() - 0.5) * 16, l = (96 - 44 * Math.abs(u)) * (0.8 + R() * 0.26), x = x0 + 128 + u * 26, v = 0.42 + 0.42 * R(), h = 0.35 + R() * 0.3;   // (a frond arching over, its leaflets in pairs)
        for (let j = 2; j <= 20; j++) { const t = j / 20, p = x + s * t * t, q = 511 - l * Math.sin(t * 1.75) / Math.sin(1.571), d = Math.atan2(-l * Math.cos(t * 1.75) * 1.75, 2 * s * t), b = 9.5 * Math.pow(Math.sin(Math.min(1, t * 1.25 + 0.05) * 1.571), 0.8) * Math.pow(1.04 - t, 0.55); for (const e of [-1, 1]) leaf(p, q, d + e * 1.2, b, 1.9, v * (0.62 + 0.4 * t) * (e < 0 ? 1.1 : 0.86), h); } } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (eTrvT[lo] = t);
  }
  let eLisT = null;
  // Dead leaves, twigs and grit along the edge of the asphalt: two strips of 6 x 1.2 m (q 0 on the asphalt, 1 in the grass); r light, g how long a bit stays where there is less of it, b tone (0 dark and wet, 1 straw)
  function eListTex() {
    if (eLisT) return eLisT;
    const w = 1024, h = 128, c = document.createElement('canvas'); c.width = w; c.height = 2 * h;
    const g = c.getContext('2d'), R = rng(4417), by = (v) => Math.round(clamp(v, 0, 1) * 255);
    g.fillStyle = 'rgb(120,0,80)'; g.fillRect(0, 0, w, 2 * h);
    for (const y0 of [0, h]) {
      const bit = (x, q, a, l, b, v, k, t) => { g.fillStyle = 'rgb(' + by(v) + ',' + by(k) + ',' + by(t) + ')'; for (const d of x < 24 ? [0, w] : x > w - 24 ? [0, -w] : [0]) { g.beginPath(); g.ellipse(x + d, y0 + h * (1 - q), l, b, a, 0, TAU); g.fill(); } };
      const ph = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(() => R() * TAU), nu = (x, q, k) => (Math.sin(TAU * x / w * (4 + k) + 3 * q + ph[k * 3]) + Math.sin(TAU * x / w * (9 + 2 * k) - 4 * q + ph[k * 3 + 1]) + Math.sin(TAU * x / w * (17 + k) + 7 * q + ph[k * 3 + 2])) / 3;
      const keep = (x, q) => { const i0 = 0.12 + 0.12 * nu(x, 0, 0), o0 = 0.76 + 0.3 * nu(x, 0, 1); return sstep(i0 - 0.05, i0 + 0.16, q) * (1 - sstep(o0 - 0.22, o0 + 0.06, q)) * clamp(0.8 + 0.75 * nu(x, q, 2), 0.1, 1); }, ton = (x, q) => 0.5 + 0.5 * nu(x + 300, q, 2);   // (ragged on both sides, in heaps and thin places)
      g.save(); g.beginPath(); g.rect(0, y0, w, h); g.clip();
      for (let k = 0; k < 2800; k++) { const x = R() * w, q = R(); bit(x, q, R() * 3, 1.5 + R() * 4, 1 + R() * 2, 0.35 + R() * 0.5, keep(x, q) * (0.5 + 0.5 * R()), 0.35 + 0.35 * ton(x, q) + R() * 0.3); }   // (crumbled earth and grit)
      for (let k = 0; k < 1900; k++) { const x = R() * w, q = R(), l = 3.5 + R() * 5.5; bit(x, q, R() * 3.2, l, l * (0.32 + R() * 0.25), 0.25 + R() * 0.75, keep(x, q) * (0.45 + 0.55 * R()), (0.25 + 0.75 * ton(x, q)) * R()); }   // (leaves)
      for (let k = 0; k < 80; k++) bit(R() * w, R() * 0.4, R() * 3.2, 4 + R() * 4, 1.6 + R(), 0.4 + R() * 0.5, 0.5 + R() * 0.5, 0.15 + R() * 0.6);
      for (let k = 0; k < 60; k++) { const x = R() * w, q = 0.12 + R() * 0.75; bit(x, q, R() * 3.2, 7 + R() * 14, 1, 0.15 + R() * 0.35, keep(x, q), 0.15); }   // (twigs)
      g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return (eLisT = t);
  }
  // the bed of a mountain stream from above, a square of 6 m, v along the flow: r the light on the stones, g their height, b strands of foam, a soft noise
  let ePotT = null;
  function ePotTex() {
    if (ePotT) return ePotT;
    const n = 256, R = rng(5923), H = new Float32Array(n * n), d = new Uint8ClampedArray(n * n * 4), W = (v) => ((v % n) + n) % n;
    const kam = (cx, cy, rx, ry, a, h) => { const m = Math.ceil(Math.max(rx, ry)), ca = Math.cos(a), sa = Math.sin(a);
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const s = Math.pow(Math.abs(i * ca + j * sa) / rx, 2.6) + Math.pow(Math.abs(j * ca - i * sa) / ry, 2.6); if (s >= 1) continue;
        const k = W(Math.round(cy) + j) * n + W(Math.round(cx) + i); H[k] = Math.max(H[k], h * Math.pow(1 - s, 0.45)); } };
    for (let k = 0; k < 420; k++) { const r = 3.5 + 5 * R() * R(); kam(R() * n, R() * n, r, r * (0.6 + 0.4 * R()), R() * 3.2, 0.12 + 0.2 * R()); }
    for (let k = 0; k < 46; k++) { const r = 8 + 15 * R() * R(); kam(R() * n, R() * n, r, r * (0.6 + 0.35 * R()), R() * 3.2, 0.4 + 0.6 * R()); }
    const gr = (a, b) => { const G = new Float32Array(a * b).map(() => R()), q = (p, r) => G[(r % b) * a + p % a];
      return (x, y) => { const u = x / n * a, v = y / n * b, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, e = f * f * (3 - 2 * f), h = g * g * (3 - 2 * g); return lerp(lerp(q(i, j), q(i + 1, j), e), lerp(q(i, j + 1), q(i + 1, j + 1), e), h); }; };
    const s1 = gr(28, 7), s2 = gr(56, 16), m1 = gr(6, 6), m2 = gr(15, 15);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, h = H[k], l = H[y * n + W(x - 1)] - H[y * n + W(x + 1)] + H[W(y - 1) * n + x] - H[W(y + 1) * n + x];
      d[k * 4] = 255 * clamp(0.42 + 0.35 * h + 0.55 * l + 0.22 * (m2(x, y) - 0.5) + 0.1 * (R() - 0.5), 0, 1); d[k * 4 + 1] = 255 * h;
      d[k * 4 + 2] = 255 * (0.62 * s1(x, y) + 0.38 * s2(x, y)); d[k * 4 + 3] = 255 * (0.65 * m1(x, y) + 0.35 * m2(x, y)); }
    return (ePotT = eDatTex(d, n));
  }
  function ePotMat(U) {   // (uv: across and along in squares of 6 m; ePo: how steep 0 … 1, across -1 … 1 to the bed's edge; one speed everywhere, or the pattern would shear with time)
    const m = new THREE.MeshLambertMaterial({ map: eAni(ePotTex()), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
    m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.uT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ePo; varying vec2 vPo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvPo = ePo;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec2 vPo;').replace('#include <map_fragment>', `
	vec4 k = texture2D( map, vUv ), f = texture2D( map, vec2( vUv.x * 1.6 + 0.31, vUv.y * 0.5 - uT * 0.14 ) );
	float st = vPo.x, q = abs( vPo.y ) + ( k.a - 0.5 ) * 0.55; if ( q > 0.95 ) discard;
	float de = 0.6 - 0.8 * q * q - 0.2 * st - k.g, wa = smoothstep( - 0.04, 0.05, de );
	float fo = wa * smoothstep( 0.55, 1.0, f.b + st * 0.24 + ( 1.0 - smoothstep( 0.0, 0.26, de ) ) * 0.13 + ( k.a - 0.5 ) * 0.5 );
	vec3 sto = mix( vec3( 0.13, 0.115, 0.09 ), vec3( 0.58, 0.535, 0.46 ), k.r ) * mix( 0.55, 1.0, smoothstep( 0.0, 0.3, - de ) );
	vec3 wat = mix( vec3( 0.33, 0.28, 0.18 ) * ( 0.45 + 0.8 * k.r ), vec3( 0.115, 0.11, 0.068 ), smoothstep( 0.04, 0.45, de ) );
	wat = mix( wat, vec3( 0.4, 0.41, 0.375 ), st * 0.6 * ( 0.6 + 0.8 * f.b ) );
	diffuseColor.rgb = mix( mix( sto, wat, wa ), vec3( 0.85, 0.87, 0.85 ), fo * 0.88 );`); };
    m.customProgramCacheKey = () => 'ellaPot'; return m;
  }
  function eListMat(RL) {   // (eLi: light, how much of it lies there; RL: how far it shows)
    const m = new THREE.MeshLambertMaterial({ map: eListTex(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.eSpr = { value: eAni(eListTex()) };
      sh.vertexShader = 'attribute vec2 eLi;\nvarying vec3 vLis;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvLis = vec3( eLi, length( mvPosition.xyz ) );');
      sh.fragmentShader = 'uniform sampler2D eSpr;\nvarying vec3 vLis;\n' + sh.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', [
        'vec3 esT = texture2D( eSpr, vUv ).rgb;',
        `if ( esT.g * vLis.y < mix( 0.34, 0.2, smoothstep( 6.0, 50.0, vLis.z ) ) + smoothstep( ${ (RL * 0.65).toFixed(1) }, ${ RL.toFixed(1) }, vLis.z ) ) discard;`,
        'diffuseColor.rgb = mix( vec3( 0.235, 0.165, 0.11 ), vec3( 0.78, 0.64, 0.46 ), esT.b ) * ( 0.45 + 0.95 * esT.r ) * vLis.x;'].join('\n'));
    };
    m.customProgramCacheKey = () => 'ellaList' + RL; return m;
  }
  function eTravaMat(cut) {   // that growth: both faces lit from above like the ground under them; farther off than its own range (eRv: row of the atlas, metres) a tuft sinks into the ground
    const lo = eNizko(), m = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, map: eTravaTex(), side: lo ? THREE.FrontSide : THREE.DoubleSide }), cut), pre = m.onBeforeCompile, k = lo ? 'ellaRobN' : 'ellaRob';
    m.onBeforeCompile = (sh, r) => {
      pre(sh, r); sh.uniforms.eSpr = { value: eAni(eTravaTex()) };
      sh.vertexShader = '#undef DOUBLE_SIDED\nattribute vec2 eRv;\nuniform vec3 ouCam;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvUv.y = ( 3.0 - eRv.x + 0.008 + 0.925 * vUv.y ) * 0.25;' + (lo ? '\nvUv.x += 0.5 * step( 0.5, fract( instanceMatrix[ 3 ].x * 3.7 ) );' : ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat eS = 1.0 - smoothstep( 0.72, 1.0, distance( instanceMatrix[ 3 ].xyz, ouCam ) / eRv.y );\ntransformed.y = transformed.y * eS - 0.7 * ( 1.0 - eS );');
      sh.fragmentShader = '#undef DOUBLE_SIDED\nuniform sampler2D eSpr;\n' + sh.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'vec3 esT = texture2D( eSpr, vUv ).rgb;',
        lo ? 'if ( esT.g < 0.23 ) discard;' : 'if ( esT.g < mix( 0.4, 0.16, smoothstep( 4.0, 55.0, length( vOuW - ouCam ) ) ) ) discard;',
        'diffuseColor.rgb *= ( 0.62 + esT.r * 0.85 ) * ( gl_FrontFacing ? 1.0 : 0.88 ) * mix( vec3( 1.14, 1.02, 0.75 ), vec3( 0.86, 0.98, 1.15 ), esT.b );',
        'diffuseColor.rgb += vec3( 0.06, 0.065, 0.035 ) * smoothstep( 0.7, 0.95, esT.r );'].join('\n'));
    };
    m.customProgramCacheKey = () => k; return m;
  }
  function eRobGeo() {   // one tuft, 1 m wide and high, 4 triangles (the time goes by their number): two crossed cards, leaning out a little, so that it has no bare axis from above; LOW and MEDIUM: a low umbrella with the plants seen from above
    const g = new THREE.BufferGeometry(), pos = [], uv = [], col = [], nor = [], ix = [];
    if (eNizko()) for (let j = 0; j < 5; j++) { const a = j * Math.PI / 2 - Math.PI / 4, x = j < 4 ? Math.cos(a) * Math.SQRT1_2 : 0, z = j < 4 ? Math.sin(a) * Math.SQRT1_2 : 0, v = j < 4 ? 0.74 : 1.02;
      pos.push(x * 1.25, j < 4 ? -0.15 : 0.85, z * 1.25); nor.push(x, 1, z); col.push(v, v, v); uv.push(0.25 + x * 0.49, 0.5 + z); if (j < 4) ix.push(4, (j + 1) % 4, j); }
    else for (let j = 0; j < 2; j++) { const a = j * Math.PI / 2 + 0.2, dx = Math.cos(a), dz = Math.sin(a);
      for (let q = 0; q < 4; q++) { const s = (q & 1) - 0.5, h = q >> 1, e = s * (h ? 1 : 0.8), o = 0.06 + 0.42 * h, v = h ? 1.1 : 0.8; pos.push(dx * e - dz * o, h, dz * e + dx * o); nor.push(0, 1, 0); col.push(v, v, v); uv.push(j * 0.5 + 0.25 + s * 0.49, h); }
      ix.push(j * 4, j * 4 + 1, j * 4 + 3, j * 4, j * 4 + 3, j * 4 + 2); }
    for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(ix); return g;
  }
  // What lies along the whole road but shows only near the camera (the tufts, the litter) is ONE mesh each: fill(p, vis) puts in what is near p and in the view, again
  // after every G metres, 10 degrees of a turn or a new lens; vis(c, r, d): may the sphere (centre, radius, d metres from p) come into the view until then
  function eBlizu(out, G, fill) {
    const at = new THREE.Vector3(1e9, 0, 0), q = new THREE.Quaternion(0, 0, 0, 0), F = new THREE.Frustum(), M = new THREE.Matrix4(), prev = out.dyn.afterCam; let f = 1;
    const vis = (c, r, d) => { const m = -(r + G + d * 0.18); for (let i = 0; i < 4; i++) if (F.planes[i].distanceToPoint(c) < m) return false; return true; };
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); const e = cam.projectionMatrix.elements, k = e[0] + e[5];
      if (Math.abs(q.dot(cam.quaternion)) > 0.9962 && at.distanceToSquared(cam.position) < G * G && Math.abs(k / f - 1) < 0.02) return;
      q.copy(cam.quaternion); f = k; cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); fill(at.copy(cam.position), vis); };
  }
  // The tufts q = [own range, x, y, z, width, height, row, r, g, b]: kept in squares of 16 m, each sorted by the range; those in range are copied into one instanced mesh
  // (beyond its range a tuft has sunk into the ground, so nothing jumps when they change). road: points along the road, to find how many it has to hold
  function eRobMesh(root, out, mat, L, RT, road) {
    const SQ = 16, G = 5, n = L.length, sq = new Map(), cells = [], M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const src = [new Float32Array(n * 16), new Float32Array(n * 3), new Float32Array(n * 2)], [mt, cl, rv] = src; let k = 0;
    for (const q of L) { const c = Math.floor(q[1] / SQ) + ',' + Math.floor(q[3] / SQ); if (!sq.has(c)) sq.set(c, []); sq.get(c).push(q); }
    for (const a of sq.values()) { a.sort((u, v) => v[0] - u[0]); const bb = new THREE.Box3(), s0 = k;
      for (const q of a) { p.set(q[1], q[2], q[3]); bb.expandByPoint(p); M.compose(p, Q.setFromEuler(E.set((RT() - 0.5) * 0.16, RT() * TAU, (RT() - 0.5) * 0.16)), s.set(q[4], q[5], q[4])).toArray(mt, k * 16); cl.set([q[7], q[8], q[9]], k * 3); rv[k * 2] = q[6]; rv[k * 2 + 1] = q[0]; k++; }
      const b = bb.getBoundingSphere(new THREE.Sphere()); cells.push({ s: s0, n: a.length, c: b.center, r: b.radius }); }
    const near = (e, v) => { const d = e.c.distanceTo(v) - e.r - G; let a = 0, b = e.n; while (a < b) { const m = (a + b) >> 1; if (rv[(e.s + m) * 2 + 1] > d) a = m + 1; else b = m; } return a; };
    let cap = 0; for (const v of road) { let c = 0; for (const e of cells) c += near(e, v); cap = Math.max(cap, c); } cap = Math.min(n, Math.ceil(cap * 1.1) + 100);
    const g = eRobGeo(), im = new THREE.InstancedMesh(g, mat, cap), to = [im.instanceMatrix, new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3), new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2)];
    for (const t of to) t.setUsage(THREE.DynamicDrawUsage);
    im.instanceColor = to[1]; im.instanceColor.noSeason = true; g.setAttribute('eRv', to[2]); im.count = 0; im.frustumCulled = false;
    im.name = 'ella-rob'; im.receiveShadow = true; im.matrixAutoUpdate = false; im.userData = { rob: true, lj: true, noAO: true }; root.add(im);
    eBlizu(out, G, (v, vis) => { let k = 0;
      for (const e of cells) { const a = vis(e.c, e.r + 1, e.c.distanceTo(v)) ? Math.min(near(e, v), cap - k) : 0; if (a > 0) { to.forEach((t, j) => t.array.set(src[j].subarray(e.s * t.itemSize, (e.s + a) * t.itemSize), k * t.itemSize)); k += a; } }
      im.count = k; for (const t of to) { t.updateRange.count = k * t.itemSize; t.needsUpdate = true; } });
    return im;
  }
  // One bough: an umbrella over p, its middle lifted along n, its corners half w by h round it (roll turns it), the leaves of an atlas cell; m = [x, y, z of the
  // crown's middle, the height where the shade is lo, the span up to hi], for the round light over the whole crown
  function eSpray(b, U, p, n, roll, w, h, d, cell, col, m, lo, hi) {
    const nz = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cr = (a, q) => [a[1] * q[2] - a[2] * q[1], a[2] * q[0] - a[0] * q[2], a[0] * q[1] - a[1] * q[0]];
    n = nz(n); const t = nz(cr(Math.abs(n[1]) > 0.97 ? [0, 0, 1] : [0, 1, 0], n)), s = cr(n, t), ca = Math.cos(roll), sa = Math.sin(roll), cu = 1.25 + (cell & 1) * 0.5, cv = cell < 2 ? 0.75 : 0.25, id = [];
    for (const [i, j] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = i * ca * w - j * sa * h, q = i * sa * w + j * ca * h, e = i ? -d * 0.4 : d * 0.6, v3 = [0, 1, 2].map((k) => p[k] + t[k] * a + s[k] * q + n[k] * e);
      const o = nz([v3[0] - m[0], v3[1] - m[1] + 0.25, v3[2] - m[2]]), f = nz([0, 1, 2].map((k) => o[k] + n[k] * 0.5 + (t[k] * a + s[k] * q) / (w + h) * 0.9)), k = lerp(lo, hi, clamp((v3[1] - m[3]) / m[4], 0, 1)) * (i ? 0.88 : 1.1);
      const v = b.v(v3[0], v3[1], v3[2], f[0], f[1], f[2], [col[0] * k, col[1] * k, col[2] * k]); U[2 * v] = cu + i * 0.25; U[2 * v + 1] = cv + j * 0.25; id.push(v);
    }
    for (let k = 1; k < 5; k++) b.I.push(id[0], id[k], id[k % 4 + 1]);   // (front faces along n)
  }
  function eLimb(b, p, q, r, c) {   // a limb: three faces from p (radius r) to the point q
    const a = b.v(q[0], q[1], q[2], 0, 1, 0, c), e = [], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
    for (let k = 0; k < 3; k++) { const w = k / 3 * TAU + 0.5; e.push(b.v(p[0] + Math.cos(w) * r, p[1], p[2] + Math.sin(w) * r, Math.cos(w), 0.2, Math.sin(w), [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8])); }
    for (let k = 0; k < 3; k++) b.t(a, e[k], e[(k + 1) % 3], m);
  }
  function eCore(b, U, y, r, h, c) {   // the shaded leaves inside a crown behind the gaps: eight faces
    const v = [[0, h, 0], [r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r], [0, -h, 0]].map((q, i) => { const l = Math.hypot(q[0], q[1], q[2]), e = b.v(q[0], y + q[1], q[2], q[0] / l, q[1] / l, q[2] / l, c), o = [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]][i]; U[2 * e] = 1.25 + o[0] * 0.25; U[2 * e + 1] = 0.75 + o[1] * 0.25; return e; });
    for (let k = 0; k < 4; k++) { b.t(v[0], v[1 + k], v[1 + (k + 1) % 4], [0, y, 0]); b.t(v[5], v[1 + k], v[1 + (k + 1) % 4], [0, y, 0]); }
  }
  function eTreeGeo(kind) {   // unit plants (height 1; the instances scale and tint them). Of boughs of painted leaves (eSpray, for eSprayMat): 0 a broadleaf tree of the forest (a jak
    // or a mango: a dark, dense crown), 1 a tall grevillea or eucalyptus (a pale bare trunk, an airy crown high up), 4 a shrub, 13 a patch of waist-high growth by the
    // road, and by the road, where the camera sees them close, 6 the broadleaf tree (limbs, sixteen boughs round a dark core) and 7 the tall slim one (four steep
    // limbs, thirteen boughs) again; 2 a palm (an areca or a kitul: a slim ringed trunk, a crown of arching fronds), 3 a banana (a short green stem, broad drooping
    // leaves), 5 a tuft of tall grass (leaning blades), and by the road 8 the palm and 9 the banana again, their fronds and leaves arching strips (aPlume; both faces, for
    // ePlumeMat); 10 the crown of the coarse shadows on the lowest tier (four clumps, never drawn)
    const b = new AB(), U = [], R = rng(980 + kind % 10), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k], vr = (c) => { const k = 0.92 + R() * 0.16, w = (R() - 0.5) * 0.1; return [c[0] * k * (1 + w), c[1] * k, c[2] * k * (1 - w * 1.6)]; };
    if (kind === 0) {   // (35 vertices, 28 faces)
      const cs = [0.19, 0.245, 0.12], m = [0, 0.5, 0, 0.42, 0.45];
      aTrunk(b, 0, -0.02, 0, 0.04, 0.74, 4, [0.3, 0.25, 0.19]);   // (up into the top bough: ending under the crown it stood as a bare cone where only the boughs' undersides, not drawn, were seen)
      eSpray(b, U, [0.02, 0.77, -0.02], [0.1, 1, 0.05], 0.4, 0.27, 0.27, 0.13, 2, sh(cs, 1.08), m, 0.62, 1.2);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.5, u = Math.cos(a), v = Math.sin(a), d = 0.24 + R() * 0.06; eSpray(b, U, [u * d, 0.55 + R() * 0.1, v * d], [u * 0.9, 1, v * 0.9], R() * TAU, 0.21 + R() * 0.03, 0.2 + R() * 0.03, 0.1, 2, vr(cs), m, 0.62, 1.2); }
    } else if (kind === 1) {   // (31 vertices, 26 faces)
      const cs = [0.25, 0.3, 0.18], m = [0, 0.7, 0, 0.55, 0.4];
      aTrunk(b, 0, -0.02, 0, 0.02, 0.84, 3, [0.7, 0.66, 0.58], 0.009);
      eSpray(b, U, [0, 0.93, 0.01], [0.1, 1, 0], 0.3, 0.13, 0.12, 0.06, 1, sh(cs, 1.08), m, 0.72, 1.18);
      for (let k = 0; k < 4; k++) { const a = k * 2.2 + 0.4 + R() * 0.5, u = Math.cos(a), v = Math.sin(a), d = 0.11 + 0.06 * Math.sin((k + 1) / 5 * Math.PI); eSpray(b, U, [u * d, 0.85 - k * 0.075, v * d], [u * 0.6, 1, v * 0.6], R() * TAU, 0.14 + R() * 0.03, 0.13 + R() * 0.03, 0.06, 1, vr(cs), m, 0.72, 1.18); }
    } else if (kind === 2) {   // (37 vertices)
      aTrunk(b, 0, -0.02, 0, 0.026, 0.86, 4, [0.55, 0.5, 0.42], 0.018);
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + R() * 0.4; aFrond(b, 0, 0.86, 0, a, 0.34 + R() * 0.08, 0.07, 0.22, 0.05, k % 2 ? [0.24, 0.38, 0.13] : [0.3, 0.44, 0.16], [0.42, 0.48, 0.24]); }
    } else if (kind === 3) {   // (29 vertices)
      aTrunk(b, 0, -0.02, 0, 0.07, 0.5, 4, [0.4, 0.46, 0.22], 0.05);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R() * 0.5; aFrond(b, 0, 0.48, 0, a, 0.48 + R() * 0.1, 0.28, 0.34, 0.11, k % 3 ? [0.4, 0.56, 0.16] : [0.46, 0.6, 0.2], [0.5, 0.52, 0.24]); }
    } else if (kind === 4) {   // (30 vertices, 24 faces)
      const cs = [0.24, 0.315, 0.14], m = [0, 0.3, 0, 0.1, 0.8];
      eSpray(b, U, [0.03, 0.72, 0], [0.1, 1, 0.1], 0.6, 0.34, 0.32, 0.2, 0, sh(cs, 1.08), m, 0.62, 1.22);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.6, u = Math.cos(a), v = Math.sin(a), d = 0.3 + R() * 0.12; eSpray(b, U, [u * d, 0.34 + R() * 0.2, v * d], [u * 1.1, 1, v * 1.1], R() * TAU, 0.27 + R() * 0.07, 0.25 + R() * 0.07, 0.16, k === 1 || k === 3 ? 3 : 0, vr(cs), m, 0.62, 1.22); }
    } else if (kind === 5) {   // (24 vertices) six blades from one root, leaning out; both faces, lit from above
      const cs = [0.3, 0.36, 0.14], tp = [0.66, 0.62, 0.34];
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R() * 0.6, L = 0.2 + R() * 0.42, h = 0.95 - L * 0.55 + R() * 0.14; eBlade(b, Math.cos(a) * 0.05, Math.sin(a) * 0.05, a, L, h, 0.068 + R() * 0.03, sh(cs, 0.85 + R() * 0.3), sh(tp, 0.85 + R() * 0.25)); }
    } else if (kind === 6) {   // (108 vertices, 91 faces)
      const cs = [0.25, 0.325, 0.14], bk = [0.36, 0.3, 0.23], m = [0, 0.55, 0, 0.42, 0.5];
      aTrunk(b, 0, -0.02, 0, 0.034, 0.52, 5, bk, 0.022);
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.3 + R() * 0.7; eLimb(b, [0, 0.34 + k * 0.05, 0], [Math.cos(a) * 0.26, 0.6, Math.sin(a) * 0.26], 0.017, bk); }
      eCore(b, U, 0.63, 0.23, 0.14, [0.24, 0.315, 0.14]);
      eSpray(b, U, [0.03, 0.86, -0.02], [0.12, 1, 0.06], 0.5, 0.19, 0.18, 0.09, 0, sh(cs, 1.1), m, 0.6, 1.25);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.7, u = Math.cos(a), v = Math.sin(a), d = 0.18 + R() * 0.06; eSpray(b, U, [u * d, 0.73 + R() * 0.07, v * d], [u * 0.6, 1, v * 0.6], R() * TAU, 0.16 + R() * 0.04, 0.16 + R() * 0.04, 0.08, 0, vr(cs), m, 0.6, 1.25); }
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.4 + R() * 0.6, u = Math.cos(a), v = Math.sin(a), d = 0.3 + R() * 0.08; eSpray(b, U, [u * d, 0.56 + R() * 0.09, v * d], [u, 1, v], R() * TAU, 0.14 + R() * 0.04, 0.14 + R() * 0.04, 0.08, 0, vr(cs), m, 0.6, 1.25); }
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.9 + R() * 0.8, u = Math.cos(a), v = Math.sin(a), d = 0.24 + R() * 0.16; eSpray(b, U, [u * d, 0.44 + R() * 0.07, v * d], [u * 1.4, 1, v * 1.4], R() * TAU, 0.12 + R() * 0.03, 0.12 + R() * 0.03, 0.06, 0, vr(cs), m, 0.6, 1.25); }
    } else if (kind === 8) {   // (155 vertices) four young fronds upright, five arching out, four old ones hanging
      const wf = s => 0.3 + 0.7 * Math.sin(Math.min(1, s * 1.15 + 0.06) * Math.PI * 0.86);
      aTrunk(b, 0, -0.02, 0, 0.022, 0.885, 6, [0.5, 0.46, 0.39], 0.013);
      for (let k = 0; k < 13; k++) { const t = k < 4 ? 0 : k < 9 ? 1 : 2, old = t === 2 && k % 2;
        aPlume(b, U, 1, 0, 0.865 - t * 0.008, 0, k * 2.4 + (R() - 0.5) * 0.5, [1.2, 0.62, 0][t] + (R() - 0.5) * 0.25, [1.45, 1.35, 1][t], [0.4, 0.44, 0.41][t] * (0.92 + R() * 0.12), 0.078, 0.6, 4, sh(old ? [0.38, 0.34, 0.17] : [0.25, 0.39, 0.13], 0.9 + R() * 0.25), old ? [0.42, 0.35, 0.2] : [0.38, 0.47, 0.19], wf); }
    } else if (kind === 9) {   // (220 vertices) a stem with nine leaves and its sucker with five: the youngest upright, the oldest hanging, dry at the tip
      const wf = s => s < 0.3 ? 0.9 : s < 0.7 ? 1 : 0.8; let nl = 0;
      for (const [x, z, k, m] of [[0, 0, 1, 9], [0.16, 0.1, 0.62, 5]]) { aTrunk(b, x, -0.02, z, 0.05 * k, 0.5 * k, 6, [0.42, 0.44, 0.22], 0.032 * k);
        for (let j = 0; j < m; j++) { const t = j < m * 0.35 ? 0 : j < m * 0.8 ? 1 : 2, a = j * 2.4 + R() * 0.6 + x * 9;
          aPlume(b, U, 3 + 2 * nl++, x, 0.47 * k, z, a, [1.3, 0.95, 0.35][t] + (R() - 0.5) * 0.2, [1.15, 1.7, 1.75][t], [0.56, 0.6, 0.5][t] * k * (0.9 + R() * 0.15), 0.075 * k, [0.2, 0.3, 0.5][t], 5, sh([0.41, 0.56, 0.17], 0.86 + R() * 0.26), t === 2 ? [0.52, 0.46, 0.22] : [0.47, 0.57, 0.21], wf); } }
    } else if (kind === 7) {   // (91 vertices, 74 faces)
      const cs = [0.29, 0.345, 0.2], bk = [0.7, 0.66, 0.58], m = [0, 0.75, 0, 0.55, 0.42];
      aTrunk(b, 0, -0.02, 0, 0.018, 0.92, 5, bk, 0.006);
      for (let k = 0; k < 4; k++) { const a = k * 1.9 + R() * 0.6; eLimb(b, [0, 0.5 + k * 0.09, 0], [Math.cos(a) * 0.15, 0.68 + k * 0.07, Math.sin(a) * 0.15], 0.008, bk); }
      for (let k = 0; k < 13; k++) { const a = k * 2.4 + R() * 0.7, u = Math.cos(a), v = Math.sin(a), d = 0.05 * Math.min(1, k / 2) + 0.15 * Math.sin((k + 0.4) / 13 * Math.PI) * (0.75 + R() * 0.4); eSpray(b, U, [u * d, 0.95 - k * 0.031, v * d], [u * 0.5, 1, v * 0.5], R() * TAU, 0.1 + R() * 0.04, 0.09 + R() * 0.04, 0.05, 1, vr(cs), m, 0.7, 1.2); }
    } else if (kind === 12) {   // a low herb of the verge (10 vertices, 8 faces)
      const cs = [0.21, 0.325, 0.125], m = [0, 0.2, 0, 0.05, 0.9];
      eSpray(b, U, [0.14, 0.42, 0.05], [0.25, 1, 0.1], 0.8, 0.58, 0.5, 0.2, 3, sh(cs, 1.05), m, 0.7, 1.15);
      eSpray(b, U, [-0.24, 0.34, -0.12], [-0.3, 1, -0.15], 2.6, 0.54, 0.48, 0.2, 0, cs, m, 0.7, 1.15);
    } else if (kind === 13) {   // the growth (15 vertices, 12 faces)
      const cs = [0.25, 0.32, 0.135], m = [0, 0.2, 0, 0.05, 0.9];
      eSpray(b, U, [0.02, 0.6, 0.03], [0.1, 1, 0.05], 0.8, 0.42, 0.4, 0.26, 3, sh(cs, 1.06), m, 0.6, 1.2);
      for (let k = 0; k < 2; k++) { const a = k * 3 + 0.9, u = Math.cos(a), v = Math.sin(a); eSpray(b, U, [u * 0.4, 0.4, v * 0.4], [u * 0.7, 1, v * 0.7], a, 0.44, 0.4, 0.26, k ? 0 : 3, vr(cs), m, 0.6, 1.2); }
    } else {   // 10 (53 vertices)
      aTrunk(b, 0, -0.02, 0, 0.045, 0.45, 4, [0.3, 0.24, 0.18]);
      const cs = [0.185, 0.31, 0.115]; aPuff(b, 0.03, 0.75, 0.02, 0.26, 0.8, sh(cs, 1.08), R, 0.5, 0.55, 1.28, -0.3); aPuff(b, 0.25, 0.57, 0.12, 0.24, 0.8, cs, R, 0.5, 0.55, 1.28, -0.3);
      aPuff(b, -0.2, 0.6, -0.19, 0.23, 0.8, sh(cs, 0.92), R, 0.5, 0.55, 1.28, -0.3); aPuff(b, -0.12, 0.52, 0.27, 0.2, 0.8, sh(cs, 1.02), R, 0.5, 0.55, 1.28, -0.3);
    }
    const g = b.geometry(); if (U.length) { const uv = new Float32Array(b.P.length / 3 * 2); U.forEach((v, i) => { uv[i] = v; }); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    if (kind === 1 || kind === 7) g.userData.treeH = kind === 1 ? 0.99 : 1.01;   // (a pale trunk: by its mean colour World.treeGeo would not take a gum for a tree)
    return g;
  }
  function hipRoof(g, cx, cy, cz, L, D, h, rot, col) {   // a hipped roof (its eaves at cy): the long slopes and the two ends, the far slope a shade darker
    const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c], r = Math.max(0, (L - D) / 2);
    const b0 = P(-L / 2, 0, -D / 2), b1 = P(L / 2, 0, -D / 2), b2 = P(L / 2, 0, D / 2), b3 = P(-L / 2, 0, D / 2), r0 = P(-r, h, 0), r1 = P(r, h, 0), inn = [cx, cy + h * 0.3, cz], c2 = [col[0] * 0.9, col[1] * 0.9, col[2] * 0.9];
    g.quadO(b0, b1, r1, r0, col, inn); g.quadO(b2, b3, r0, r1, c2, inn); g.triO(b1, b2, r1, c2, inn); g.triO(b3, b0, r0, col, inn);
  }
  // a three-wheeler (generic: no make, no signs): the cab in one colour, the black canvas top, its single front wheel; front +x along rot
  const TK_BLACK = [0.08, 0.08, 0.09], TK_GLASS = [0.46, 0.56, 0.64];
  function tukTuk(g, x, y, z, rot, col) {
    const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + c * u - s * v, z + s * u + c * v], dk = [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8];
    let p = at(-0.35, 0); box(g, p[0], y + 0.26, p[1], 1.5, 0.66, 1.3, rot, col, dk);
    p = at(0.75, 0); box(g, p[0], y + 0.28, p[1], 0.72, 0.74, 0.8, rot, col, col);
    p = at(-0.1, 0); box(g, p[0], y + 1.52, p[1], 2.0, 0.12, 1.32, rot, TK_BLACK);
    p = at(-1.04, 0); box(g, p[0], y + 0.92, p[1], 0.08, 0.62, 1.3, rot, TK_BLACK);
    p = at(0.9, 0); box(g, p[0], y + 1.02, p[1], 0.06, 0.5, 0.96, rot, TK_GLASS);
    for (const [u, v] of [[-0.6, -0.6], [-0.6, 0.6], [0.95, 0]]) { p = at(u, v); box(g, p[0], y, p[1], 0.46, 0.46, 0.14, rot, TK_BLACK, null, true); }
  }
  // the knockable roadside posts: white with a black top
  function eProps(out, spots, prof) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }

  function buildElla(scene, tex, opts) {
    const R = rng(5813), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: [], dust: [0.6, 0.42, 0.3] };
    vrPrep();
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS;
    P.c1 = valueNoise2(931, 150); P.c2 = valueNoise2(932, 64); P.c3 = valueNoise2(933, 90); P.c4 = valueNoise2(934, 120); P.c5 = valueNoise2(935, 26);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the streams (def.streams: [x, z, ...] each, as OSM draws them): points every ~4 m, the water's level from the ground model (smoothed, never
    // rising downstream), a hash of the segments
    ST = null;
    { const X = [], Z = [], LV = [], E = [];
      for (const p of def.streams || []) {
        if (p.length < 4) continue; const xs = [], zs = [];
        for (let k = 0; k + 3 < p.length; k += 2) { const ax = p[k], az = p[k + 1], bx = p[k + 2], bz = p[k + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
          for (let q = 0; q < n; q++) { xs.push(ax + (bx - ax) * q / n); zs.push(az + (bz - az) * q / n); } }
        xs.push(p[p.length - 2]); zs.push(p[p.length - 1]);
        const n = xs.length, h = xs.map((x, k) => vrDem(x, zs[k])), hs = h.map((v, k) => { let s = 0, c = 0; for (let q = Math.max(0, k - 2); q <= Math.min(n - 1, k + 2); q++) { s += h[q]; c++; } return s / c; });
        if (hs[0] < hs[n - 1]) { xs.reverse(); zs.reverse(); hs.reverse(); }   // (downstream: the way the water falls)
        for (let k = 1; k < n; k++) hs[k] = Math.min(hs[k], hs[k - 1]);
        for (let k = 0; k < n; k++) { X.push(xs[k]); Z.push(zs[k]); LV.push(hs[k] - 0.5); E.push(k === n - 1 ? 1 : 0); }
      }
      if (X.length > 1) { const n = X.length, H = new Map(), S = { x: Float32Array.from(X), z: Float32Array.from(Z), lv: Float32Array.from(LV), e: Uint8Array.from(E), n, H };
        for (let k = 0; k < n - 1; k++) { if (S.e[k]) continue;
          const a0 = Math.floor((Math.min(X[k], X[k + 1]) - STC) / STC), a1 = Math.floor((Math.max(X[k], X[k + 1]) + STC) / STC), b0 = Math.floor((Math.min(Z[k], Z[k + 1]) - STC) / STC), b1 = Math.floor((Math.max(Z[k], Z[k + 1]) + STC) / STC);
          for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const kk = a * 65536 + b; let L = H.get(kk); if (!L) H.set(kk, L = []); L.push(k); } }
        ST = S; }
    }
    // the bridges (def.bridges: [from, to] after the start line): their samples
    const onBr = new Uint8Array(N);
    for (const [a, b] of def.bridges || []) for (let s = sStart + a - 3; s <= sStart + b + 3; s += T.ds / 2) onBr[T.idx(s)] = 1;
    const inGul = (x, z, m) => { for (const b of P.gul) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.tx + dz * b.tz) < b.half + (m || 0) && Math.abs(dx * b.nx + dz * b.nz) < 34) return b; } return null; };
    // the buildings (def.bld: the houses, guesthouses and shops of the villages, Ella's at the finish): clear of the road and the streams; the long ones in two blocks
    const blds = [];
    for (const b of def.bld || []) {
      let [x, z, L, W, ang, kind, lv] = b; W = Math.min(W, 16); if (L < 3.5 || W < 3) continue; if (vrDist(x, z) > 285) continue;
      const parts = L > 32 ? [[-L / 4, L / 2 - 1.5], [L / 4, L / 2 - 1.5]] : [[0, L]];
      for (const [o, Lp] of parts) {
        const c = Math.cos(ang), s = Math.sin(ang), cx = x + c * o, cz = z + s * o;
        const clear = () => { for (const [u, v] of [[0, 0], [-Lp / 2, -W / 2], [Lp / 2, -W / 2], [Lp / 2, W / 2], [-Lp / 2, W / 2]]) { const px = cx + c * u - s * v, pz = cz + s * u + c * v, nn = vrNear(px, pz);
          if ((nn.i >= 0 && nn.dd < 2.2) || stNear(px, pz).d < 5) return false; } return true; };
        if (clear()) blds.push({ x: cx, z: cz, L: Lp, W, ang, kind, lv, d: vrDist(cx, cz) });
      }
    }
    // the level plots: the viewpoint beside the road (def.views within ~25 m of it), the car parks (def.parks), the cars' park past the finish
    const views = [], parks = [];
    for (const [x, z] of def.views || []) { const n = vrNear(x, z); if (n.i < 0 || n.dd > 25) continue; const i = n.i, s = i * T.ds; if (s < sStart + 20 || s > sFin - 20) continue;
      const pad = { x, z, r: 6, b: 8, h: T.hy[i] - 0.15, i }; P.pads.push(pad); views.push(pad); }
    for (const [x, z, r] of def.parks || []) { const n = vrNear(x, z); if (n.i < 0 || n.dd > 30) continue; const i = n.i;
      const pad = { x, z, r: Math.max(5, Math.min(r, 12)), b: 10, h: T.hy[i] - 0.2, i }; P.pads.push(pad); parks.push(pad); }
    const padBeside = (s, r) => { const i = T.idx(s), gd = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * r, T.pz[i] + T.nz[i] * sd * r) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 14, h: T.hy[i] - 0.25, sd, i }; };
    const padF = padBeside(sFin + 60, 11); P.pads.push(padF);
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the trees and buildings between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (buildings, crowds, plots) for the plants and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z, own) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (!(own && e.sc) && dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // (own: not the side roads' circles)
    const inSR = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (e.sc && dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // (on a side road: package Realizem E)
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2);
    for (const p of views) exclPush(p.x, p.z, p.r + 2);
    for (const p of parks) exclPush(p.x, p.z, p.r + 2);
    exclPush(padF.x, padF.z, padF.r + 4);
    out.marks = {}; if (views.length) out.marks.view = [views[0].x, views[0].z];   // (where the landmarks stand: the tests look for them)

    /* ---- the retaining walls between the legs of the hairpins (as js/world-prelaz.js builds them): the game's road is wider than the real one
       (9 m against ~6 m), so where two legs lie close the lower one's barrier comes within a few metres of the upper one's and the climb between
       them falls in between: the terrain's 5 m grid could only draw that as a sheer face over jagged teeth. There a masonry wall stands under
       the upper verge's edge (bar + 0.42), battered 1 in 20, its foot on a level shelf at the lower leg's height; the terrain kept down to the
       shelf from under the upper verge out to the lower leg's barrier (API.caBank in caH). bk[si][i]: { p: [[offset, height above the road]
       top, foot], o1: where the shelf ends, hl: the lower leg's height } or null. The streams' ravines are carved by the same hook (eBank) ---- */
    const BKC = 24, BKH = new Map(), bt = [{}, {}], bk = [-1, 1].map((side, si) => { const a = new Array(N).fill(null);
      for (let i = 0; i < N; i++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], o0 = bar + 0.42, y = T.hy[i], at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
        const other = (o) => { const [x, z] = at(o), n = vrNear(x, z); return n.i >= 0 && Math.abs(n.i - i) * T.ds > 40 && T.hy[n.i] < y - 4 ? n : null; };
        if (![1, 6, 12, 18].some(d => { const n = other(o0 + d); return n && n.dd < 3; })) continue;
        let oL = -1, hl = 0;
        for (let o = o0; o < o0 + 26; o += 0.5) { const n = other(o); if (n && n.dd < 0.5) { oL = o; hl = T.hy[n.i]; break; } }
        const H = y - hl; if (oL < 0 || H / Math.max(0.5, oL - o0) < 1.2) continue;
        const ob = Math.max(o0, Math.min(o0 + 0.05 * H, oL - 0.5)); a[i] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1: Math.max(ob + 0.8, oL + 0.4), hl }; }
      for (let i = 1; i < N - 1; i++) if (a[i] && !a[i - 1] && !a[i + 1]) a[i] = null;
      // past a wall's end the shelf climbs back to the natural ground over a few metres (bt: the same record, only for eBank; the 5 m grid drew the jump as brown teeth. Not past the walls too high for
      // the climb to close in five stations: there the ground (and the trees on it) would only drop by the wall's height)
      for (let i = 0; i < N; i++) if (a[i] && T.hy[i] - a[i].hl < 5.5 * T.ds) for (const st of [-1, 1]) for (let m = 1; m <= 5; m++) { const j = i + st * m; if (j < 1 || j > N - 2 || a[j]) break;
        const o0 = (side > 0 ? T.br[j] : T.bl[j]) + 0.42, y = T.hy[j]; let oL = -1, hj = 0;
        for (let o = o0; o < o0 + 26; o += 0.5) { const n = vrNear(T.px[j] + T.nx[j] * side * o, T.pz[j] + T.nz[j] * side * o); if (n.i >= 0 && Math.abs(n.i - j) * T.ds > 40 && n.dd < 0.5) { oL = o; hj = T.hy[n.i]; break; } }
        const hl = Math.max(a[i].hl, hj) + m * T.ds * 1.1; if (oL < 0 || hl > y - 1) break;
        if (!bt[si][j] || hl < bt[si][j].hl) bt[si][j] = { p: [[o0]], o1: Math.max(o0 + 0.8, oL + 0.4), hl }; }
      for (let i = 0; i < N; i++) { const b = a[i] || bt[si][i]; if (!b) continue; const o0 = b.p[0][0];
        for (const o of [o0 - 6, o0, b.o1]) { const k = Math.floor((T.px[i] + T.nx[i] * side * o) / BKC) * 65536 + Math.floor((T.pz[i] + T.nz[i] * side * o) / BKC);
          for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const kk = k + da * 65536 + db; let Lq = BKH.get(kk); if (!Lq) BKH.set(kk, Lq = []); if (Lq[Lq.length - 1] !== si * N + i) Lq.push(si * N + i); } } }
      return a; });
    const eBank = (x, z, h) => {
      const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC));
      if (Lq) for (let q = 0; q < Lq.length; q++) { const si = Lq[q] >= N ? 1 : 0, i = Lq[q] - si * N, side = si ? 1 : -1, b = bk[si][i] || bt[si][i], dx = x - T.px[i], dz = z - T.pz[i];
        if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds * 0.75) continue;
        const o = (dx * T.nx[i] + dz * T.nz[i]) * side; if (o < b.p[0][0] - 6 || o > b.o1) continue;
        if (b.hl - 0.35 < h) h = b.hl - 0.35; }
      const r = stNear(x, z);   // a stream's ravine: a channel ~2.5 m across at the water, its banks rising 1 in 2 (none by the road: it passes under in a culvert)
      if (r.k >= 0 && r.d < 16) { const f = sstep(w + 5, w + 13, vrDist(x, z)); if (f > 0) { const t = r.lv - 0.3 + Math.max(0, r.d - 1.2) * 0.55; if (t < h && h - r.lv < 9) h = lerp(h, t, f); } }
      return h; };
    API.caBank = { T, f: eBank };

    /* ---- terrain tiles; the streams' water in their ravines (Spa's brook shader: it flows, white where it runs steep), under each bridge across
       the gully; the culverts' headwalls where a stream passes under the road ---- */
    let nFar = 0, nWater = 0; const culv = [];
    const tMat = eGndMat(pkGroundMat(), 'tla');
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(eTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
      }
    }
    {
      const wg = new Chunks(160, true), cDeep = [0.05, 0.075, 0.06], cShal = [0.11, 0.125, 0.09];   // (unmapped: about half of the grit-mapped ground's brightness for the same colour)
      const latOf = (x, z) => { const n = vrNear(x, z); if (n.i < 0 || n.d > 40) return null; const i = n.i; return { i, dd: n.dd, lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };
      const rib = (g, ax, az, bx, bz, ya, yb, hw, d0, d1, sl) => { const l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l, S2 = 2 * Math.round(clamp(sl, 0, 1) * 10);
        const pa = (u) => [ax + nx * u, ya, az + nz * u], pb = (u) => [bx + nx * u, yb, bz + nz * u];
        g.quadUp(pa(-hw), pa(0), pb(0), pb(-hw), [cShal, cDeep, cDeep, cShal], [[S2, d0], [S2 + 0.5, d0], [S2 + 0.5, d1], [S2, d1]]);
        g.quadUp(pa(0), pa(hw), pb(hw), pb(0), [cDeep, cShal, cShal, cDeep], [[S2 + 0.5, d0], [S2 + 1, d0], [S2 + 1, d1], [S2 + 0.5, d1]]); nWater++; };
      if (ST) { let dist = 0;
        for (let k = 0; k < ST.n - 1; k++) {
          if (ST.e[k]) { dist = 0; continue; }
          const ax = ST.x[k], az = ST.z[k], bx = ST.x[k + 1], bz = ST.z[k + 1], l = Math.hypot(bx - ax, bz - az) || 1, d0 = dist; dist += l;
          if (vrDist(ax, az) > 300) continue;
          const la = latOf(ax, az), lb = latOf(bx, bz);
          if (la && lb && Math.abs(la.i - lb.i) < 12 && Math.sign(la.lat) !== Math.sign(lb.lat) && !onBr[la.i]) culv.push({ i: la.i });
          if ((la && la.dd < 5) || (lb && lb.dd < 5) || inGul(ax, az, 14) || inGul(bx, bz, 14)) continue;   // (by the road: in the culvert, or under a bridge: below)
          const ya = caGround(ax, az), yb = caGround(bx, bz); if (ya > ST.lv[k] + 1.2 || yb > ST.lv[k + 1] + 1.2) continue;   // (only in its ravine)
          rib(wg.get(ax, az), ax, az, bx, bz, ya + 0.1, yb + 0.1, 0.6, d0 / 2, dist / 2, sstep(0.12, 0.45, (ST.lv[k] - ST.lv[k + 1]) / l));   // (white only where it falls steeply)
          if (k % 2 === 0) exclPush(ax, az, 1.4);
        }
      }
      out.dyn.brook = { uT: { value: 0 } };
      const pM = P.gul.length ? ePotMat(out.dyn.brook) : null;
      for (const b of P.gul) {   // under each bridge: the stream's bed across the gully and on the slopes beside it (its width, pools and steps: an estimate)
        const hw = Math.max(1.2, b.bw * 0.32), C = 5, pos = [], nor = [], uv = [], po = [], ix = [], up = b.tz * b.nx - b.tx * b.nz > 0;
        const at = (u, v) => [b.x + b.nx * u + b.tx * v, b.z + b.nz * u + b.tz * v], hA = (u) => { const p = at(u, 0); return caGround(p[0], p[1]); }, dir = hA(-30) > hA(30) ? 1 : -1;
        for (let q = 0; q <= 68; q++) { const u = q - 34, sl = Math.abs(hA(u + 1) - hA(u - 1)) / 2, st = clamp(sstep(0.06, 0.5, sl) + 0.5 * sstep(0.6, 0.95, 0.5 + 0.5 * Math.sin(u * 0.9 + b.x)), 0, 1);
          const B = hw * (0.85 + 0.2 * Math.sin(u * 0.61 + 1) + 0.12 * Math.sin(u * 1.37)), o = 0.5 * Math.sin(u * 0.23 + 2) + 0.25 * Math.sin(u * 0.57);
          for (let c = 0; c < C; c++) { const t = c / (C - 1) * 2 - 1, p = at(u, o + B * t), y = caGround(p[0], p[1]), gx = caGround(p[0] + 0.5, p[1]) - caGround(p[0] - 0.5, p[1]), gz = caGround(p[0], p[1] + 0.5) - caGround(p[0], p[1] - 0.5), l = Math.hypot(gx, 1, gz);
            pos.push(p[0] - gx / l * 0.1, y + 0.1 / l, p[1] - gz / l * 0.1); nor.push(-gx / l, 1 / l, -gz / l); uv.push((o + B * t) / 6, dir * u / 6); po.push(st, t);
            if (q && c) { const k = q * C + c, a = k - C - 1, e = k - C, f = k - 1; ix.push(...(up ? [a, e, f, e, k, f] : [a, f, e, e, f, k])); } }
          if (q % 2) nWater++; }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setAttribute('ePo', new THREE.Float32BufferAttribute(po, 2)); g.setIndex(ix);
        const m = new THREE.Mesh(g, pM); m.name = 'ella-potok'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noAO = true; root.add(m);
        exclPush(b.x, b.z, b.half + 4);
      }
      const bM = brookMat(out.dyn.brook), pB = bM.onBeforeCompile;   // (the shared brook's water, but its foam in long soft strands and the water between them dark over the rock)
      bM.onBeforeCompile = (sh, r) => { pB.call(bM, sh, r); sh.fragmentShader = sh.fragmentShader.replace('smoothstep(0.3, 0.8, st) * smoothstep(0.42, 0.7, n2)', 'smoothstep(0.2, 0.7, st) * smoothstep(0.22, 0.86, n2 * 0.6 + n1 * 0.4 + (bn(vec2(u * 11.0, fl * 0.9)) - 0.5) * 0.45)').replace('+ vec3(0.9, 0.85, 0.75) * rip * 0.12', '+ vec3(0.9, 0.85, 0.75) * rip * 0.04'); };
      bM.customProgramCacheKey = () => 'ellaPotok';
      wg.addTo(root, bM, false, true);
      if (P.gul.length) out.marks.bridge = [P.gul[0].x, P.gul[0].z];
    }

    /* ---- the road: asphalt with a dashed white centre line (solid through the hairpins) and white edge lines, a gravel shoulder, then the verge
       (worn red earth beside the shoulder, then grass) out to a ditch past the barrier line (a concrete drain where the slope rises beside it); where the ground falls far below,
       the stone retaining wall that holds the road (its face out over the drop); by a leg below, the wall's coping, then the bank; on the
       bridges the deck's edge (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), SL = API.sled(T, { ground: caGround, gCol: eGCol }), gMat = eGndMat(new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true }), 'zid'), kMat = eGndMat(new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true }), 'breg');   // (kMat: the cut banks and the loose rocks. SL: the verge where no barrier stands, js/world-sled.js; its shape, colours and light here, its grain is eGndMat's own, the same as the terrain's)
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const sw = 0.5;
    const gAt = (i, side, o) => { const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]; };
    const deck = (i, side) => onBr[i] && gAt(i, side, (side > 0 ? T.br[i] : T.bl[i]) + 0.5) < -1.5;
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w, lift = (o, h) => [o, Math.max(h, gAt(i, side, o) + 0.05)];   // (six points out from the shoulder)
      if (deck(i, side)) return [[e + sw, -0.02], [bar + 0.1, -0.035], [bar + 0.3, -0.04], [bar + 0.5, -0.05], [bar + 0.5, -1.25], [bar + 0.15, -1.3]];   // (a bridge: the deck's edge)
      if (bk[side > 0 ? 1 : 0][i]) return [[e + sw, -0.02], [bar + 0.2, -0.04], [bar + 0.2, -0.04], [bar + 0.42, -0.08], [bar + 0.42, -0.08], [bar + 0.42, -0.08]];   // (a bank down to the leg below: the verge, the wall's coping, then the bank)
      if (gAt(i, side, bar + 0.45) < -1.1) return Object.assign([[e + sw, -0.02], [bar + 0.2, -0.04], [bar + 0.2, -0.04], [bar + 0.42, -0.05], [bar + 0.42, gAt(i, side, bar + 0.42) - 0.08], [bar + 1.9, gAt(i, side, bar + 1.9) + 0.03]], { zid: 1 });   // (a retaining wall: the verge, its coping flush with it, its face down to the ground)
      const yD = Math.min(-0.42, gAt(i, side, bar + 0.45) - 0.25);
      const p = [[e + sw, -0.02], lift(Math.max(e + sw + 0.3, Math.min(e + sw + 1.2, bar - 1.0)), -0.06), lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, yD], lift(bar + 1.15, Math.min(-0.3, yD + 0.12)), [bar + 1.9, gAt(i, side, bar + 1.9) + 0.03]]; return SL ? SL.prof(i, side, p) : p; };   // (the verge: worn earth, grass; the ditch. Where the ground falls away, its outer edge goes down with it: at -0.3 m it stood as a ridge of earth up to 2 m high beside the parapet)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    // where a wall between two legs ends (the next station has none), its last station is drawn as a plain retaining wall: the coping, the face straight
    // down to the shelf, the ground. (Its own points all lie at the coping: the strip on to the next station would be a brown wedge from the wall's top to its foot.)
    const vEnd = [-1, 1].map((side, si) => { const a = {}; for (let i = 0; i < N; i++) if (bk[si][i] && !deck(i, side) && ((i > 0 && !bk[si][i - 1]) || (i < N - 1 && !bk[si][i + 1]))) { const [[o, y0], [ob, y1]] = bk[si][i].p, yf = Math.min(-0.5, gAt(i, side, o) - 0.08);   // (the face keeps the wall's batter: straight down it left a gap in the wall)
      a[i] = [...vp[si][i].slice(0, 4), [lerp(o, ob, clamp((y0 - yf) / (y0 - y1), 0, 1)), yf], [o + 1.48, Math.min(-0.42, gAt(i, side, o + 1.48) + 0.03)]]; } return a; });
    const hairS = (def.curves || []).map(([d]) => sStart + d);
    // the roads of the map that meet this one, for the look only (package Realizem E, World.cesta.stranske; def.stranske): measured here,
    // drawn with the road's chunks and the scenery below. The model, the barrier's line and the cars know nothing of them
    const vergeAt = (i, side, d) => { const pr = vp[side > 0 ? 1 : 0][i]; for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const edgeTone = (i) => { let sd = 1; for (const u of SC.ustja) if (i * T.ds >= u[0] - T.ds && i * T.ds <= u[1] + T.ds) sd = u[2]; const o = sd * w, d = o - T.rl[i]; return (0.75 - 0.12 * Math.exp(-d * d / 5.5)) * (0.96 + 0.08 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5)); };   // (the asphalt's tone at its edge on the mouth's side)
    const drzava = String(def.name || '').split(',').pop().trim();   // (no lines of its own country in World.cesta.CRTE: no paint at the mouths, below)
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: caGround, rob: vergeAt, ton: edgeTone, odprta: true, drzava }) : null;
    if (SC) { out.cestaRob = SC.ustja.slice(); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]).sc = 1; out.stranske = SC.n;
      // (SC.krogi begin behind the barrier's line: the mouths too, from the road's edge on, so that no tuft stands on their asphalt)
      for (const r of def.stranske) { const p = r[6]; let left = 24; for (let k = 0; k + 3 < p.length && left > 0; k += 2) { const l = Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]), n = Math.min(l, left); for (let u = 0; u < n; u += 2) exclPush(p[k] + (p[k + 2] - p[k]) * u / l, p[k + 1] + (p[k + 3] - p[k + 1]) * u / l, r[3] / 2 + (24 - left + u < 11 ? 2.4 : 1.4)).sc = 1; left -= n; } } }
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a; if (t < 1e-4) return Pt(a, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    let nWall = 0;
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      const shade = (i, o) => { const rl = T.rl[i]; let k = 0.8 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.86) k -= 0.05; k *= 0.96 + 0.08 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5); const du = Math.abs(o) > w * 0.86 ? 0.3 * sstep(0.35, 0.8, P.n4(T.px[i] * 3 + o, T.pz[i] * 3)) : 0; return [k * (1 + 0.32 * du), k * (1 + 0.02 * du), k * (0.98 - 0.4 * du)]; };   // (du: the red earth's dust washed onto the asphalt's edge, in stretches)
      const wht = [0.94, 0.93, 0.88], gc = [0.56, 0.44, 0.36], wallC = [0.62, 0.585, 0.525], copeC = [0.6, 0.58, 0.54], conc = [0.64, 0.63, 0.6];
      // the concrete drain on the cut's side: runs of 10 m and more; its colour begins at its own edge (vg: the grass's colour there, for the verge up to it, else the concrete's ran out over the whole verge as a white smear)
      const upR = [-1, 1].map((side) => { const a = []; for (let i = 0; i < N; i++) a.push(gAt(i, side, (side > 0 ? T.br[i] : T.bl[i]) + 1.9) > 0.35);
        for (let i = 0; i < N;) { let j = i; while (j < N && a[j] === a[i]) j++; if (a[i] && (j - i) * T.ds < 10) a.fill(false, i, j); i = j; } return a; }), vg = [{}, {}];
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const up = upR[si][i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (deck(i, side)) { if (k < 2) { const e = eCol(x, z, T.hy[i] + y, 1, Math.max(0.8, o - w - sw)), v = 0.92 + 0.12 * rpHash(i >> 1, 83 + si); let n = 1; while (n < 4 && deck(Math.max(0, i - n), side) && deck(Math.min(N - 1, i + n), side)) n++; const a = 0.15 * n; return [lerp(e[0], 0.46, a) * v, lerp(e[1], 0.38, a) * v, lerp(e[2], 0.27, a) * v]; }   // (towards the deck's ends the earth runs out into the verge's grass)   // (washed-in earth covers the deck between the asphalt and its edge beam)
            const q = (k < 3 ? 0.58 : 0.95) * (0.92 + 0.1 * rpHash(i >> 2, 81 + si)); return [conc[0] * q, conc[1] * q, conc[2] * q]; }   // (the deck's weathered top, its edge paler)
          if (bk[si][i] && k >= 2) { const q = 0.92 + 0.12 * rpHash(i >> 2, 61 + si); return k < 4 ? [copeC[0] * q, copeC[1] * q, copeC[2] * q] : [wallC[0] * q, wallC[1] * q, wallC[2] * q]; }
          const wl = vp[si][i].zid; if (wl && k >= 2 && k <= 4) { const q = 0.92 + 0.12 * rpHash(i >> 2, 51 + si); return k < 4 ? [copeC[0] * q, copeC[1] * q, copeC[2] * q] : [wallC[0] * 0.85 * q, wallC[1] * 0.85 * q, wallC[2] * 0.85 * q]; }
          if (up && !bk[si][i] && (k === 2 || k === 3) && !(SL && SL.w(i, side) > 0)) { if (k === 2) vg[si][i] = eCol(x, z, T.hy[i] + y, 1, Math.max(0, o - w - sw)).slice(); const q = (k === 3 ? 0.72 : 0.95) * (0.94 + 0.08 * rpHash(i >> 2, 91 + si)); return [conc[0] * q, conc[1] * q, conc[2] * q]; }   // (the concrete drain on the cut's side)
          if (k === 5) return eGCol(x, z);
          const sl = k === 3 ? caSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl); return eCol(x, z, T.hy[i] + y, 1 / l, Math.max(k === 0 && (bk[si][i] || wl) ? 0.8 : 0, o - w - sw)).slice(); })); } return a; });   // (by a wall or on a bridge the verge is one strip up to the parapet: the trodden earth at the asphalt would colour all of it brown)
      const gFt = (si, i, o) => { const k = (si ? 1 : -1) * o; return eGCol(T.px[i] + T.nx[i] * k, T.pz[i] + T.nz[i] * k).map(v => v * 0.72); };   // (the ground at a wall's foot, damp and in the shade: c[6], its strip's inner edge; in the wall's colour it was a grey fan)
      for (const si of [0, 1]) for (let i = 0; i < N; i++) if (vp[si][i].zid) vc[si][i][6] = gFt(si, i, vp[si][i][4][0]);
      const cEnd = (si, i, e) => { const c = vc[si][i].slice(), k = (si ? 1 : -1) * e[5][0]; c[5] = eGCol(T.px[i] + T.nx[i] * k, T.pz[i] + T.nz[i] * k); c[6] = gFt(si, i, e[4][0]); return c; };   // (a wall's last station: its foot in the ground's colour)
      // where a bridge's deck or a retaining wall ends, its last station is drawn for the strip beyond with the verge's own points (their colours read off its own surface, so no seam),
      // then the face straight down to the ground (its coping run on to the verge's grass and ditch made a pale fan)
      const dEnd = (si, i, q) => { const side = si ? 1 : -1, bar = si ? T.br[i] : T.bl[i], e = w + sw, z = q[2][0] - q[1][0] < 0.01, o1 = z ? bar + 0.2 : Math.max(e + 0.1, Math.min(q[1][0], bar - 0.2)), o2 = z ? bar + 0.2 : Math.max(o1 + 0.05, bar - 0.7);
        const c = vc[si][i], v = 0.92 + 0.12 * rpHash(i >> 2, 51 + si), f = side * (bar + 1.9), on = (o) => { const t = clamp((o - e) / (bar + 0.1 - e), 0, 1); return c[0].map((u, k) => lerp(u, c[1][k], t)); };
        return { p: [[e, -0.02], [o1, -0.035], [o2, -0.04], [bar + 0.42, -0.05], [bar + 0.42, gAt(i, side, bar + 0.42) - 0.08], [bar + 1.9, gAt(i, side, bar + 1.9) + 0.03]],
          c: [c[0], on(o1), on(o2), on(bar + 0.1), wallC.map(u => u * 0.7 * v), eGCol(T.px[i] + T.nx[i] * f, T.pz[i] + T.nz[i] * f), gFt(si, i, bar + 0.42)] }; };
      const gS = (i, si) => { const q = P.n4(T.px[i] * 4 + si * 37, T.pz[i] * 4 + 11), l = 0.6 * sstep(0.5, 0.75, q), v = 0.84 + 0.3 * rpHash(i, 41 + si); return [lerp(gc[0], 0.36, l) * v, lerp(gc[1], 0.25, l) * v, lerp(gc[2], 0.17, l) * v]; };   // (the shoulder: gravel, in places dead leaves and damp soil against the asphalt)
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      const wS = [-1, 1].map((side, si) => { const a = [0]; for (let i = 1; i < N; i++) { const o = side * (vp[si][i][3][0]), p = Pt(i - 1, o, 0), q = Pt(i, o, 0); a.push(a[i - 1] + Math.hypot(q[0] - p[0], q[2] - p[2])); } return a; });   // (along the walls' faces: their stones' coordinate)
      const solid = (s) => hairS.some(h => Math.abs(s - h) < 55), dashOn = (s) => solid(s) || (s % 9) < 3;
      const iL0 = Math.floor(3 / T.ds) + 1;   // (the lines' first station: as the centre line's, i * T.ds > 3)
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gl = new GB(), gv = new GB(true), gw = new GB(true);
        if (SC) { const a = Math.max(c0, iL0), b = Math.min(c0 + 60, N - 3); if (a < b) for (const sd of [-1, 1]) { const o0 = Math.min(sd * (w - 0.32), sd * (w - 0.2)), o1 = Math.max(sd * (w - 0.32), sd * (w - 0.2));   // (the white edge lines, open at the side roads' mouths)
          for (const run of SC.tek(sd > 0 ? 1 : 0, 2, a, b)) for (let k = 0; k + 1 < run.length; k++) { const f0 = run[k], f1 = run[k + 1]; gl.quadUp(PtF(f0, o0, 0.034), PtF(f0, o1, 0.034), PtF(f1, o1, 0.034), PtF(f1, o0, 0.034), [wht, wht, wht, wht]); } } }
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          if (i * T.ds > 3 && j < N - 2) {
            if (dashOn(i * T.ds)) gl.quadUp(Pt(i, -0.07, 0.036), Pt(i, 0.07, 0.036), Pt(j, 0.07, 0.036), Pt(j, -0.07, 0.036), [wht, wht, wht, wht]);
            if (!SC) for (const sd of [-1, 1]) { const a = sd * (w - 0.32), b = sd * (w - 0.2); gl.quadUp(Pt(i, Math.min(a, b), 0.034), Pt(i, Math.max(a, b), 0.034), Pt(j, Math.max(a, b), 0.034), Pt(j, Math.min(a, b), 0.034), [wht, wht, wht, wht]); }
          }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, end = !bk[si][i] !== !bk[si][j], ei = end && vEnd[si][i], ej = end && vEnd[si][j], di = deck(i, side), tp = (q) => deck(q, side) ? 2 : bk[si][q] ? -1 : vp[si][q].zid ? 1 : 0, ti = tp(i), tj = tp(j), dx = ti !== tj && ti + tj > 0, dI = ti > tj, dE = dx && dEnd(si, dI ? i : j, vp[si][dI ? j : i]);
            const ci = dx && dI ? dE.c : ei ? cEnd(si, i, ei) : vc[si][i], cj = dx && !dI ? dE.c : ej ? cEnd(si, j, ej) : vc[si][j], qi = dx && dI ? dE.p : ei || vp[si][i], qj = dx && !dI ? dE.p : ej || vp[si][j];
            { const a = Pt(i, side * w, 0.012), b = Pt(i, side * (w + sw), -0.02), c = Pt(j, side * (w + sw), -0.02), d = Pt(j, side * w, 0.012); gv.quadUp(a, b, c, d, [gS(i, si), ci[0], cj[0], gS(j, si)], [wuv(a), wuv(b), wuv(c), wuv(d)]); }   // (the worn shoulder runs out into the verge's grass)
            for (let k = 0; k < 5; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (k === 3 && (qi.zid || qj.zid || end || dx) && (end || dx || !bk[si][i]) && (dx || !di)) (end ? gw : gv).quadO(a, b, c, d, null, Pt(i, 0, Math.min(qi[4][1], qj[4][1]) * 0.5), [[wS[si][i] / 10, a[1] / 10], [wS[si][i] / 10, b[1] / 10], [wS[si][j] / 10, c[1] / 10], [wS[si][j] / 10, d[1] / 10]], [ci[k + 1], ci[k + 1], cj[k + 1], cj[k + 1]]);   // (the wall's face: out, over the drop)
              else if (k >= 3 && di && !dx) gv.quadO(a, b, c, d, null, Pt(i, 0, 0.5), [wuv(a), wuv(b), wuv(c), wuv(d)], [ci[k], ci[k + 1], cj[k + 1], cj[k]]);   // (the deck's edge and its underside)
              else gv.quadUp(a, b, c, d, [k === 4 && ci[6] || ci[k], k === 1 && vg[si][i] || ci[k + 1], k === 1 && vg[si][j] || cj[k + 1], k === 4 && cj[6] || cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
            const bi = bk[si][i], bj = bk[si][j];   // the wall down to the leg below: its battered face from the coping to the shelf, the shelf out to the lower barrier
            if (bi && bj) { const top = (q, b2) => Pt(q, side * b2.p[0][0], b2.p[0][1]), foot = (q, b2) => Pt(q, side * b2.p[1][0], b2.p[1][1]), A = top(i, bi), B = top(j, bj), C = foot(j, bj), D = foot(i, bi);
              const q = 0.95 + 0.07 * rpHash(i >> 3, 71 + si), wc2 = [wallC[0] * q, wallC[1] * q, wallC[2] * q], dk = [wallC[0] * 0.86 * q, wallC[1] * 0.86 * q, wallC[2] * 0.86 * q];
              gw.quadO(A, B, C, D, null, Pt(i, 0, -bi.p[1][1] * 0.2 - 1), [[wS[si][i] / 10, A[1] / 10], [wS[si][j] / 10, B[1] / 10], [wS[si][j] / 10, C[1] / 10], [wS[si][i] / 10, D[1] / 10]], [wc2, wc2, dk, dk]);
              const E = Pt(i, side * bi.o1, -(T.hy[i] - bi.hl) - 0.32), F = Pt(j, side * bj.o1, -(T.hy[j] - bj.hl) - 0.32), sc = (q) => eGCol(q[0], q[2]), sf = (q) => sc(q).map(v => v * 0.6);   // (the ground's own colours, at the wall's foot the damp shade: in a green of its own its corners stood out of the earth as wedges)
              gw.quadUp(D, C, F, E, [sf(D), sf(C), sc(F), sc(E)], [wuv(D), wuv(C), wuv(F), wuv(E)]); nWall++; }
          }
        }
        if (SL) SL.tla(gv, vp, c0, Math.min(c0 + 60, N));
        addM(gr, aMat); addM(gl, lMat); addM(gv, gMat); { const m = addM(gw, gMat); if (m) m.userData.noAO = true; }   // (the shelf carries its own shade: the shared contact strips came only where the foot is near the ground's height, a dark patch here and there)
        if (SC) { const gb = new RB(true); SC.robovi(gb, c0, Math.min(c0 + 60, N), eGCol); addM(gb, gMat); }   // (the side roads' shoulders: the ground's colour and material)
      }
      if (SC) { const sM = aMat.clone(); class RBt extends RB { row(p, c, uv) { return super.row(p, c.map((v) => { const f = v[0] > 0.9 ? (0.76 + (v[0] - 0.9) * 0.2) / v[0] : 1; return [v[0] * f, v[1] * f, v[2] * f]; }), uv); } }   // (weathered concrete: the shared pale strip burnt out to white in the sun)
        for (const g of SC.asfalt(RBt, eGCol)) { const m = addM(g, sM); if (m) m.userData.stranska = 1; } }   // (their strips: a clone of the asphalt's material)
      const gq = new GB(true), gw2 = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];   // chequered start and finish lines, a white line at each checkpoint
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw2.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw2, lMat);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const hs = new Chunks(220, true);   // (hs: the near houses' roofs, windows and doors, eHouseMat)
    const scen = new Chunks(110), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (ban: the race's boards, ban2: the signs)
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.94, 0.94, 0.92], [0.86, 0.2, 0.18], [0.2, 0.42, 0.7], [0.95, 0.72, 0.18], [0.22, 0.5, 0.32], [0.62, 0.22, 0.44], [0.14, 0.15, 0.2], [0.9, 0.55, 0.3], [0.48, 0.7, 0.88], [0.8, 0.8, 0.74]];
    const CR = crowdCtx({ gH: caGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: (x, z) => stNear(x, z).d < 3, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a place board of the second atlas: [v0, v1, u0, u1]
    const signAt = (s, side, k, o) => { const [bx, bz, bi] = onSide(s, side, o || 1.4); if (excluded(bx, bz)) return;   // a place board on a post, facing the cars coming up
      const by = caGround(bx, bz), [v0, v1, u0, u1] = board(k); box(scen.get(bx, bz), bx, by - 0.2, bz, 0.1, 2.6, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.7, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, v0, v1, u0, u1, ban2); exclPush(bx, bz, 2); };
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, caGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const carCols = [[0.92, 0.92, 0.9], [0.62, 0.62, 0.6], [0.5, 0.56, 0.6], [0.7, 0.1, 0.1], [0.82, 0.78, 0.66], [0.22, 0.32, 0.5], [0.95, 0.95, 0.94]];
    const tukCols = [[0.5, 0.12, 0.14], [0.14, 0.38, 0.22], [0.16, 0.3, 0.58], [0.86, 0.64, 0.12], [0.62, 0.62, 0.6], [0.74, 0.14, 0.12], [0.1, 0.22, 0.42]];
    const pastel = [[0.93, 0.89, 0.76], [0.94, 0.93, 0.89], [0.93, 0.84, 0.56], [0.64, 0.79, 0.86], [0.68, 0.83, 0.64], [0.92, 0.72, 0.64], [0.8, 0.73, 0.86], [0.86, 0.68, 0.44], [0.96, 0.95, 0.9]];

    /* ---- the buildings: plastered walls in pastel colours on a darker plinth, under hipped roofs (some gabled) of red clay tile or sheet metal
       (grey, rusty, painted green or maroon) with deep eaves; the houses near the road with a veranda in front, the guesthouses and shops of two
       storeys with a balcony's band between the floors; a shrine white under an orange roof; small dark windows on the side to the road ---- */
    let nBld = 0;
    {
      const RB = rng(5821), tile = [[0.62, 0.27, 0.18], [0.7, 0.33, 0.2], [0.56, 0.24, 0.17]], metal = [[0.5, 0.51, 0.52], [0.5, 0.33, 0.24], [0.24, 0.4, 0.3], [0.48, 0.18, 0.16]], grey = [[0.56, 0.555, 0.52], [0.5, 0.49, 0.455], [0.44, 0.44, 0.4]], plinth = [0.34, 0.31, 0.3], wood = [0.36, 0.22, 0.14];
      /* the floor's height (y) over the lowest corner (lo): the lowest corner's own, but on a slope that would stand above the eaves (the roof
         came up through the grass in pieces) higher, the eaves 0.8 m clear of the uphill ground, on a taller plinth; where that plinth would
         be over 3.6 m the house is in terraces, cut in two across the steeper way (twice at most), each part on its own floor */
      const terraces = (b, H, ov) => {
        const c = Math.cos(b.ang), s = Math.sin(b.ang), at = (q, u, v) => caGround(q.x + c * u - s * v, q.z + s * u + c * v), done = [];
        const cut = (q, n) => {
          let lo = 1e9, hi = -1e9, du = 0, dv = 0; const L2 = q.L / 2, W2 = q.W / 2;
          for (const [u, v] of [[-L2, -W2], [L2, -W2], [L2, W2], [-L2, W2], [0, 0]]) lo = Math.min(lo, at(q, u, v));
          for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) hi = Math.max(hi, at(q, i / 2 * (L2 + ov), j / 2 * (W2 + ov)));
          const y = hi > lo + H - 0.2 ? hi - H + 0.8 : lo;
          if (y - lo > 3.6 && n < 2) {
            du = Math.abs(at(q, L2, 0) - at(q, -L2, 0)); dv = Math.abs(at(q, 0, W2) - at(q, 0, -W2));
            const sl = (du > dv && q.L >= 6) || q.W < 6;
            if (sl ? q.L >= 6 : true) { for (const k of [-1, 1]) cut(sl ? { x: q.x + c * k * L2 / 2, z: q.z + s * k * L2 / 2, L: L2, W: q.W } : { x: q.x - s * k * W2 / 2, z: q.z + c * k * W2 / 2, L: q.L, W: W2 }, n + 1); return; }
          }
          done.push({ x: q.x, z: q.z, L: q.L, W: q.W, lo, y }); };
        cut(b, 0); return done; };
      /* what a house on a slope stands on (the user's choice of 23. 12. 2026): the parts over 5 m of ten houses on concrete columns under a slab,
         the ground open beneath; every other one raised over its lowest corner on a masonry plinth down to the ground all round (squared grey
         gneiss in courses, drawn stone by stone within 75 m of the road, where its top is out of the ground); on level ground the low plinth as
         it was. Their look is an estimate: OSM has the outlines alone */
      const RS = rng(4419), RSL = rng(4421), conc = [0.64, 0.63, 0.6], concD = [0.36, 0.35, 0.33], joint = [0.36, 0.34, 0.31], stoneC = [0.52, 0.5, 0.46];
      const columns = (g, q, ang) => {
        const c = Math.cos(ang), s = Math.sin(ang), nu = Math.max(2, Math.ceil(q.L / 3.4) + 1), nv = Math.max(2, Math.ceil(q.W / 3.4) + 1), hu = q.L / 2 - 0.22, hv = q.W / 2 - 0.22;
        box(g, q.x, q.y - 0.02, q.z, q.L + 0.3, 0.42, q.W + 0.3, ang, conc, conc); box(g, q.x, q.y - 0.32, q.z, q.L - 0.1, 0.3, q.W - 0.1, ang, concD, concD);   // (the slab, the beams under it in its shade)
        for (let a = 0; a < nu; a++) for (let d = 0; d < nv; d++) {
          const u = -hu + 2 * hu * a / (nu - 1), v = -hv + 2 * hv * d / (nv - 1), x = q.x + c * u - s * v, z = q.z + s * u + c * v, y = caGround(x, z);
          if (y > q.y - 0.3) continue;   // (the slab lies on the slope there)
          box(g, x, y - 0.8, z, 0.36, q.y - y + 0.6, 0.36, ang, conc, null, true); box(g, x, y - 0.6, z, 0.8, 0.72, 0.8, ang, conc, conc, true); } };   // (a column on its footing)
      const footing = (g, q, ang, near, RS) => {
        const up = q.y > q.lo + 0.01, c = Math.cos(ang), s = Math.sin(ang), hu = q.L / 2 + 0.05, hv = q.W / 2 + 0.05; let lo = q.lo - 1.2;
        if (!up) { box(g, q.x, lo, q.z, q.L + 0.1, q.y - lo + 0.4, q.W + 0.1, ang, plinth, plinth, true); return; }
        for (const [ax, az, len] of [[1, 0, hu], [0, 1, hv]]) for (const e of [-1, 1]) for (let k = -4; k <= 4; k++) { const u = ax ? k / 4 * len : e * hu, v = az ? k / 4 * len : e * hv; lo = Math.min(lo, caGround(q.x + c * u - s * v, q.z + s * u + c * v) - 0.4); }   // (in the ground all along its foot)
        box(g, q.x, lo, q.z, q.L + 0.1, q.y - lo + 0.4, q.W + 0.1, ang, near ? joint : stoneC, conc, true);
        if (!near) return;
        for (const [ax, e] of [[1, -1], [1, 1], [0, -1], [0, 1]]) {   // the stones, face by face, in courses down from the floor
          const len = 2 * (ax ? hu : hv), off = (ax ? hv : hu) + 0.035, P = (t, y) => { const u = ax ? t : e * off, v = ax ? e * off : t; return [q.x + c * u - s * v, y, q.z + s * u + c * v]; }, gy = (t) => { const p = P(t, 0); return caGround(p[0], p[2]); };
          for (let r = 0, y1 = q.y + 0.4; y1 > lo; r++, y1 -= 0.55) {
            let any = false;
            for (let t = -len / 2 - (r % 2) * 0.5; t < len / 2 - 0.1; t += 1.05) {
              const t0 = Math.max(-len / 2, t), t1 = Math.min(len / 2, t + 1.0), k = 0.86 + RS() * 0.28, w = RS() * 0.03; if (t1 - t0 < 0.12) continue;
              if (Math.min(gy((t0 + t1) / 2), gy(t0), gy(t1)) > y1) continue;
              any = true; g.quadO(P(t0, y1 - 0.5), P(t1, y1 - 0.5), P(t1, y1), P(t0, y1), [stoneC[0] * k + w, stoneC[1] * k, stoneC[2] * k - w], [q.x, (q.y + lo) / 2, q.z]); }
            if (!any) break; } } };
      const RH = rng(5891);   // (the look's own numbers: the others' draws stay as they were)
      for (const b of blds) {
        const c = Math.cos(b.ang), s = Math.sin(b.ang), near = b.d < 75; let lo = 1e9;
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) lo = Math.min(lo, caGround(b.x + c * u - s * v, b.z + s * u + c * v));
        const g = scen.get(b.x, b.z), shrine = b.kind === 1, tall = b.kind === 5 || b.lv >= 2 || (b.L * b.W > 160 && RB() < 0.35), fl = b.lv >= 3 ? 3 : tall ? 2 : 1, H = fl * 3.0 + 0.2;
        const col = shrine ? [0.95, 0.94, 0.9] : vary(pastel[Math.floor(RB() * pastel.length)], RB, 0.04), dk = [col[0] * 0.88, col[1] * 0.88, col[2] * 0.88];
        // the roofs by the census of 2024 (docs/proge/ella.md): clay tiles 34 %, asbestos-cement sheets 53 %, tin 8 % (of these three together); the guest houses and shops under tiles
        const uR = shrine ? 0 : RB(), sheet = !shrine && b.kind !== 5 && uR >= 0.35, rcs = !sheet ? tile : uR < 0.91 ? grey : metal, roofC = shrine ? [0.8, 0.42, 0.16] : vary(rcs[Math.floor(RB() * rcs.length)], RB, 0.05);
        const ov = 0.55, hip = RB() < 0.75 || shrine;
        const ni = T.nearestIdx(b.x, b.z), toRoad = ((T.px[ni] - b.x) * -s + (T.pz[ni] - b.z) * c) > 0 ? 1 : -1, frame = RH() < 0.5 ? [0.8, 0.78, 0.72] : [0.33, 0.21, 0.14], leaf = [0.34 + 0.08 * RH(), 0.21, 0.13];
        const tr = terraces(b, H, ov), dq = tr.reduce((a, q) => Math.hypot(q.x - T.px[ni], q.z - T.pz[ni]) < Math.hypot(a.x - T.px[ni], a.z - T.pz[ni]) ? q : a, tr[0]), stilts = tr.some(q => q.y - q.lo > 5);   // (stilts: the user's choice of 23. 12. 2026, ella-hise-strmina B)
        for (const q of tr) {
          const up = q.y - q.lo;   // (under its floor: concrete columns, or the plinth down into the slope; a low part of a house on columns, up to 5 m, stands on the plinth too: the user's choice of 23. 12. 2026, ella-nizki-stebri B; its stones from their own numbers, the other houses' stay)
          if (stilts && up > 5) columns(g, q, b.ang); else footing(g, q, b.ang, near, stilts && up > 1.2 ? RSL : RS);
          box(g, q.x, q.y + 0.4, q.z, q.L, H - 0.4, q.W, b.ang, col, dk, true);
          if (fl > 1) for (let f = 1; f < fl; f++) box(g, q.x, q.y + f * 3.0, q.z, q.L + 0.5, 0.22, q.W + 0.5, b.ang, [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8], null, false);   // (the floors' slabs, a balcony's ledge)
          const rh = Math.min(q.W, 10) * 0.24 + 0.4;
          const RL = q.L + 2 * ov, RD = q.W + 2 * ov, lx = q.L / 2, lz = q.W / 2; if (!near || shrine) { if (hip) hipRoof(g, q.x, q.y + H, q.z, RL, RD, rh, b.ang, roofC); else gable(g, q.x, q.y + H, q.z, RL, RD, rh, b.ang, roofC, dk); }
          if (!near) continue; const hg = hs.get(b.x, b.z), W = (u, y, v) => [q.x + c * u - s * v, y, q.z + s * u + c * v], inn = [q.x, q.y + H / 2, q.z];
          if (!shrine) { eRoof(hg, q.x, q.y + H, q.z, RL, RD, rh, b.ang, roofC, hip, sheet ? 0 : 1, RH() * 5);
            const rl = hip ? Math.max(0.3, RL - RD) : RL; box(g, q.x, q.y + H + rh - 0.09, q.z, rl + 0.1, 0.17, 0.36, b.ang, [roofC[0] * 0.92, roofC[1] * 0.92, roofC[2] * 0.92], null, true);   // (the ridge's cap)
            if (!hip) for (const e of [-1, 1]) g.triO(W(e * lx, q.y + H, -lz), W(e * lx, q.y + H, lz), W(e * lx, q.y + H + rh * lz / (lz + ov), 0), dk, inn); }
          // the windows on all four sides, a door to the road (or away from it, where the slope drops): faces of eHouseMat; the counts and the sizes are an estimate, no source
          const face = (al, e, t, y0, w, h, o, kd, cl) => { const p = (a, y) => al ? W(a, y, e * (lz + o)) : W(e * (lx + o), y, a), k = 32 * kd; hg.quadO(p(t - w / 2, y0), p(t + w / 2, y0), p(t + w / 2, y0 + h), p(t - w / 2, y0 + h), cl, inn, [[0, k + 0.002], [1, k + 0.002], [1, k + 0.998], [0, k + 0.998]]); };
          const sill = (al, e, t, y, w) => { const p = (a, o) => al ? W(a, y, e * (lz + o)) : W(e * (lx + o), y, a); hg.quadO(p(t - w / 2, 0), p(t + w / 2, 0), p(t + w / 2, 0.2), p(t - w / 2, 0.2), [0.74, 0.72, 0.67], [q.x, y - 1, q.z], [[0, 129], [1, 129], [1, 129], [0, 129]]); };
          let door = null; if (!shrine && q === dq) for (const e of [toRoad, -toRoad]) { const n = Math.max(1, Math.ceil((q.L - 2.8) / 3.2)), t = -lx + 1.6 + 3.2 * Math.floor(n / 2), a = W(t, 0, e * (lz + 0.8)), gy = caGround(a[0], a[2]); if (t < lx - 1.2 && gy > q.y - 0.9 && gy < q.y + 0.9) { door = [e, t, gy]; break; } }
          for (let f = 0; f < fl; f++) for (const e of [-1, 1]) {
            for (let u = -lx + 1.6; u < lx - 1.2; u += 3.2) { if (door && !f && door[0] === e && Math.abs(door[1] - u) < 0.1) continue; face(true, e, u, q.y + 1.15 + f * 3.0, 1.1, 1.3, 0.04, 2, frame); sill(true, e, u, q.y + 1.14 + f * 3.0, 1.24); }
            if (q.W > 5.5) for (const u of q.W > 8.5 ? [-lz / 2, lz / 2] : [0]) { face(false, e, u, q.y + 1.15 + f * 3.0, 1.1, 1.3, 0.04, 2, frame); sill(false, e, u, q.y + 1.14 + f * 3.0, 1.24); } }
          if (door) { const [e, t, gy] = door; face(true, e, t, q.y + 0.42, 1.1, 2.15, 0.05, 3, leaf); const n = Math.min(5, Math.max(1, Math.round((q.y + 0.4 - gy) / 0.24)));
            for (let i = 0; i < n; i++) { const a = W(t, 0, e * (lz + 0.17 + 0.32 * i)); box(g, a[0], gy - 0.4, a[2], 1.5, q.y + 0.4 - 0.24 * i - gy + 0.4 - 0.02, 0.34, b.ang, [0.5, 0.42, 0.37], [0.6, 0.53, 0.47], true); } }   // (its steps)
        }
        if (near) {
          if (!tall && !shrine && b.d < 45 && b.L > 6 && RB() < 0.6) {   // a veranda along the long side to the road: its lean-to roof on slim posts
            const sd = ((T.px[T.nearestIdx(b.x, b.z)] - b.x) * -s + (T.pz[T.nearestIdx(b.x, b.z)] - b.z) * c) > 0 ? 1 : -1, vd = 2.0, ox = -s * sd * (b.W / 2 + vd / 2), oz = c * sd * (b.W / 2 + vd / 2);
            const q = tr[0], vg = [-1, 0, 1].map(k => caGround(b.x + ox + c * k * b.L / 2 - s * sd * vd / 2, b.z + oz + s * k * b.L / 2 + c * sd * vd / 2)), v0 = Math.min(q.y, ...vg);
            if (tr.length === 1 && Math.max(...vg) < q.y + 2.0) {   // (none on a house in terraces, nor where the slope would cover it)
              box(g, b.x + ox, q.y + 2.45, b.z + oz, b.L - 0.6, 0.12, vd + 0.4, b.ang, roofC, roofC);
              { const at = (u, y, v) => [b.x + c * u - s * sd * v, y, b.z + s * u + c * sd * v], V = sheet ? 0.01 : 32.01, h2 = b.L / 2 - 0.25; hs.get(b.x, b.z).quadO(at(-h2, q.y + 2.56, b.W / 2 + vd + 0.3), at(h2, q.y + 2.56, b.W / 2 + vd + 0.3), at(h2, q.y + 3.05, b.W / 2), at(-h2, q.y + 3.05, b.W / 2), roofC, [b.x, q.y, b.z], [[-h2, V], [h2, V], [h2, V + 2.35], [-h2, V + 2.35]]); }
              for (const u of [-b.L / 2 + 0.6, 0, b.L / 2 - 0.6]) box(g, b.x + ox + c * u - s * sd * vd / 2, q.y, b.z + oz + s * u + c * sd * vd / 2, 0.14, 2.45, 0.14, b.ang, wood);
              box(g, b.x + ox, v0 - 0.3, b.z + oz, b.L - 0.4, q.y - v0 + 0.42, vd + 0.4, b.ang, [0.58, 0.4, 0.3], [0.62, 0.44, 0.34], true);   // (its floor of red cement)
            }
          }
        }
        CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++;
      }
    }
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, at: vergeAt, ground: caGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- START (at Pattiyakumbura, on the valley's side): gantry with the start lights, the timing hut, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      if (!TB) {
        box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), hy = caGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut: plastered, under a metal roof
      box(gh, hx, hy - 0.4, hz, 4.0, 3.1, 2.8, T.hd[i], [0.93, 0.89, 0.76], [0.82, 0.78, 0.66]); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.26, 0.3], null, true);
      hipRoof(gh, hx, hy + 2.7, hz, 4.8, 3.6, 0.9, T.hd[i], [0.55, 0.56, 0.58]);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.6), by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
      signAt(sStart + 70, -1, 4);   // DANGEROUS BENDS
      signAt(sStart - 60, 1, 1);   // WELLAWAYA (behind, for the cars coming down)
      signAt(sStart + 150, -1, 0);   // ELLA ahead
    }

    /* ---- the checkpoints: a maroon gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.92, 0.92, 0.9], [0.48, 0.12, 0.17]));

    /* ---- FINISH (below the town): chequered gantry, Ella's board, the cars' park with cars and three-wheelers, people about; the road closed farther on ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      const sdP = padF.sd, [sx, sz, si] = onSide(sFin + 18, sdP, 3.2), sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // Ella's board: on posts, leaning back
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.36, 0.24, 0.14]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.36, 0.24, 0.14]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.5, 0.48, 0.45], [0.58, 0.56, 0.52]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      exclPush(sx, sz, 5);
      signAt(sFin + 120, -sdP, 7);   // PASSARA ahead
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh);
      for (let k = 0; k < 10; k++) { const a = -12 + (k % 5) * 6, b = (k < 5 ? -4.5 : 4.5) * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || k === 2 || k === 7) continue;
        if (k % 3 === 1) tukTuk(scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(tukCols[k % tukCols.length], R, 0.1));
        else parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); }
      for (let k = 0; k < 8; k++) { const px = padF.x + (R() - 0.5) * 20, pz = padF.z + (R() - 0.5) * 20; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      out.marks.finish = [padF.x, padF.z];
    }

    /* ---- the viewpoint (def.views): a level terrace of red earth beside the road, a low stone wall round its outer half, a few people looking
       out over the valley; the car parks (def.parks) with cars and three-wheelers ---- */
    {
      const st = [0.54, 0.52, 0.48], top = [0.66, 0.64, 0.6];
      for (const v of views) {
        const g = scen.get(v.x, v.z), y = v.h, rx = v.x - T.px[v.i], rz = v.z - T.pz[v.i], rl = Math.hypot(rx, rz) || 1, oa = Math.atan2(rz / rl, rx / rl), rr = v.r;
        for (let k = -5; k <= 5; k++) { const a = oa + k / 5 * 1.3, px = v.x + Math.cos(a) * rr, pz = v.z + Math.sin(a) * rr; if (vrNear(px, pz).dd < 1.2) continue;
          box(g, px, y - 0.4, pz, 0.5, 1.0, 1.6, a, st, top); }
        for (let k = 0; k < 3; k++) { const a = oa + (R() - 0.5) * 1.6, d = rr - 1 - R(); const px = v.x + Math.cos(a) * d, pz = v.z + Math.sin(a) * d; if (vrNear(px, pz).dd < 1.5) continue;
          crowdPut(CR, px, y + 0.05, pz, Math.cos(a), Math.sin(a), { col: fans[Math.floor(R() * fans.length)] }, 1); }
        CR.block(v.x, v.z, 2 * rr, 2 * rr, 0);
      }
      for (const p of parks) { const hh = T.hd[p.i], c = Math.cos(hh), sn = Math.sin(hh), n = Math.min(5, Math.floor(p.r / 2.5));
        for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 2.6, px = p.x + c * a, pz = p.z + sn * a; if (vrNear(px, pz).dd < 1.5 || R() < 0.3) continue;
          if (k % 2) tukTuk(scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(tukCols[k % tukCols.length], R, 0.1));
          else parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); } }
    }

    /* ---- the bus shelters (def.stops: a concrete shelter where OSM has one, else a post with its plate; none on the bridges), the stalls and
       kiosks by the road (def.poi: an open front under a lean-to roof, fruit and goods on a table, a three-wheeler or two by them; no signs) ---- */
    let nStops = 0, nStalls = 0;
    {
      for (const [d, side, shelter] of def.stops || []) {
        const s = sStart + d; if (s < sStart - 150 || s > T.len - 20) continue; const i0 = T.idx(s); if (onBr[i0] || onBr[T.idx(s - 8)] || onBr[T.idx(s + 8)]) continue;
        const [x, z, i] = onSide(s, side, 2.0); if (excluded(x, z) || vrNear(x, z).dd < 1.2) continue;
        const y = caGround(x, z), g = scen.get(x, z), hd = T.hd[i], ox = T.nx[i] * side, oz = T.nz[i] * side;
        if (shelter) { const col = vary(pastel[Math.floor(R() * pastel.length)], R, 0.04), bx = x + ox * 1.1, bz = z + oz * 1.1;
          box(g, bx, y - 0.3, bz, 3.8, 2.7, 0.2, hd, col, col);   // (its back wall, away from the road)
          for (const u of [-1.8, 1.8]) box(g, x + T.tx[i] * u + ox * 0.2, y - 0.3, z + T.tz[i] * u + oz * 0.2, 0.18, 2.7, 1.9, hd, col, col);
          box(g, x + ox * 0.15, y + 2.4, z + oz * 0.15, 4.4, 0.16, 2.6, hd, [0.6, 0.6, 0.58], [0.66, 0.66, 0.64]);
          box(g, x + ox * 0.75, y + 0.05, z + oz * 0.75, 3.0, 0.42, 0.45, hd, [0.58, 0.57, 0.54]);
          exclPush(x, z, 3.6); CR.block(x, z, 4.4, 2.8, hd);
        } else { box(g, x, y - 0.2, z, 0.08, 2.6, 0.08, hd, [0.6, 0.61, 0.63]); box(g, x, y + 2.0, z, 0.05, 0.5, 0.5, hd, [0.16, 0.34, 0.66], [0.9, 0.9, 0.88]); exclPush(x, z, 1.6); }
        nStops++;
      }
      const goods = [[0.95, 0.8, 0.12], [0.94, 0.46, 0.1], [0.36, 0.58, 0.16], [0.78, 0.16, 0.12], [0.98, 0.94, 0.86], [0.42, 0.24, 0.12]];
      for (const [x0, z0, kind] of def.poi || []) {
        const n = vrNear(x0, z0); if (n.i < 0) continue; const i = n.i, side = (x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i] > 0 ? 1 : -1, s = i * T.ds;
        if (s < 20 || s > T.len - 20 || onBr[i]) continue;
        const [x, z] = n.dd < 3 ? onSide(s, side, 3.2) : [x0, z0]; if (excluded(x, z) || vrNear(x, z).dd < 2) continue;   // (at its own place on the map; one mapped on the game's wider road moves off it)
        const y = caGround(x, z), g = scen.get(x, z), hd = T.hd[i], ox = T.nx[i] * side, oz = T.nz[i] * side, col = vary(pastel[Math.floor(R() * pastel.length)], R, 0.05), rf = vary([[0.5, 0.33, 0.24], [0.24, 0.4, 0.3], [0.55, 0.56, 0.58], [0.2, 0.34, 0.56]][Math.floor(R() * 4)], R, 0.05);
        if (kind === 3) {   // the place of worship by the road (OSM: a point without a denomination): a small white shrine, open to the road, on a stone step under an orange roof
          box(g, x, y - 0.5, z, 2.6, 0.75, 2.6, hd, [0.56, 0.54, 0.5], [0.64, 0.62, 0.58]); box(g, x + ox * 0.7, y + 0.25, z + oz * 0.7, 2.0, 1.9, 0.2, hd, [0.95, 0.94, 0.9]);
          for (const u of [-0.95, 0.95]) box(g, x + T.tx[i] * u, y + 0.25, z + T.tz[i] * u, 0.16, 1.9, 1.6, hd, [0.95, 0.94, 0.9]);
          hipRoof(g, x, y + 2.15, z, 2.8, 2.6, 0.9, hd, [0.8, 0.42, 0.16]); box(g, x + ox * 0.3, y + 0.25, z + oz * 0.3, 1.2, 0.6, 0.5, hd, [0.86, 0.72, 0.4], [0.94, 0.86, 0.6]);
          exclPush(x, z, 2.8); CR.block(x, z, 3, 3, hd); nStalls++; continue; }
        box(g, x + ox * 1.0, y - 0.4, z + oz * 1.0, 3.6, 3.0, 2.4, hd, col, col);   // the kiosk: its open front to the road (dark), a lean-to roof over it on two posts
        box(g, x + ox * (-0.22), y + 0.5, z + oz * (-0.22), 2.6, 1.6, 0.06, hd, [0.15, 0.13, 0.12], null, true);
        const ra = [x - ox * 1.3, y + 2.75, z - oz * 1.3]; box(g, ra[0], ra[1], ra[2], 4.0, 0.1, 2.0, hd, rf, rf);
        for (const u of [-1.7, 1.7]) box(g, x + T.tx[i] * u - ox * 2.15, y - 0.2, z + T.tz[i] * u - oz * 2.15, 0.1, 2.95, 0.1, hd, [0.3, 0.3, 0.32]);
        {   // the roof runs on over the kiosk itself; a darker plinth, corner posts, a board shutter in each side wall
          const C = (u, o) => [x + T.tx[i] * u + ox * o, z + T.tz[i] * u + oz * o], dk = [col[0] * 0.62, col[1] * 0.6, col[2] * 0.56], bd = [0.4, 0.29, 0.2]; let q = C(0, 1.05);
          box(g, q[0], y + 2.6, q[1], 4.0, 0.1, 2.85, hd, rf, rf); q = C(0, 1.0); box(g, q[0], y - 0.4, q[1], 3.66, 0.95, 2.46, hd, dk, dk);
          for (const u of [-1, 1]) { q = C(u * 1.82, 1.0); box(g, q[0], y + 1.05, q[1], 0.07, 0.95, 1.25, hd, bd); q = C(u * 1.84, 1.0); box(g, q[0], y + 1.5, q[1], 0.07, 0.07, 1.25, hd, [0.26, 0.19, 0.13]);
            for (const o of [-0.17, 2.17]) { q = C(u * 1.78, o); box(g, q[0], y + 0.5, q[1], 0.14, 2.1, 0.14, hd, [0.5, 0.45, 0.38]); } }
        }
        box(g, x - ox * 0.9, y + 0.0, z - oz * 0.9, 2.4, 0.85, 0.9, hd, [0.42, 0.3, 0.2], [0.5, 0.36, 0.24]);   // the table, the goods on it in heaps
        for (let k = 0; k < 6; k++) { const u = -1.0 + k * 0.4, gc = goods[(k + (kind | 0) * 2) % goods.length]; box(g, x - ox * 0.9 + T.tx[i] * u, y + 0.85, z - oz * 0.9 + T.tz[i] * u, 0.34, 0.16 + R() * 0.12, 0.6, hd, vary(gc, R, 0.08)); }
        if (kind === 2) for (const u of [-2.9, 2.9]) { const px = x - ox * 1.6 + T.tx[i] * u, pz = z - oz * 1.6 + T.tz[i] * u; box(g, px, caGround(px, pz), pz, 0.7, 0.72, 0.7, hd, [0.86, 0.2, 0.16], [0.9, 0.9, 0.88]); }   // (a café's plastic tables)
        if (R() < 0.5) { const [tx, tz] = onSide(s + 7, side, 2.0); if (!excluded(tx, tz) && vrNear(tx, tz).dd > 1) tukTuk(scen.get(tx, tz), tx, caGround(tx, tz), tz, hd, vary(tukCols[Math.floor(R() * tukCols.length)], R, 0.1)); }
        exclPush(x, z, 4.6); CR.block(x, z, 4.4, 4.6, hd); nStalls++;
      }
      for (const cv of culv) {   // the culverts: a concrete headwall on each side, the pipe's dark mouth
        const i = cv.i; if (i * T.ds < 10 || i * T.ds > T.len - 10) continue;
        for (const side of [-1, 1]) { if (deck(i, side) || bk[side > 0 ? 1 : 0][i]) continue; const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.7), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, g = scen.get(x, z), y = Math.min(T.hy[i] - 0.3, caGround(x, z));
          box(g, x, y - 1.2, z, 0.4, 1.5, 3.0, T.hd[i] + PI / 2, [0.6, 0.59, 0.56], [0.68, 0.67, 0.64]); box(g, x + T.nx[i] * side * 0.22, y - 1.05, z + T.nz[i] * side * 0.22, 0.06, 0.8, 0.8, T.hd[i] + PI / 2, [0.08, 0.08, 0.08], null, true); }
      }
    }

    /* ---- the footways by the road (OSM: def.ways, def.crossings; tools/ella/obcestje.py): the footpaths (gravel, the red earth) on the
       ground, the steps up and down the banks, the footbridge over the stream (down to its far side in steps), the zebra crossing past the
       finish. The map's streets, service roads and driveways are not laid here: package E's connectors with the posts are their picture
       (def.stranske, World.cesta.stranske above; the user's choice 24. 11. 2026: only those). Scenery only: the cars do not drive on them
       and the barrier stays (not def.sideRoads, which the cars can drive into); where one meets the road the parapet has a gap (mo); the
       plants, the rocks, the crowds and the chevrons keep off them (exclPush) ---- */
    const mo = [new Uint8Array(N), new Uint8Array(N)]; let nLane = 0, nStep = 0, nFoot = 0, nCross = 0;
    {
      const pO = { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 };
      const lnA = new THREE.MeshLambertMaterial(Object.assign({ map: aMat.map }, pO)), lnG = new THREE.MeshLambertMaterial(Object.assign({ map: gMat.map }, pO));
      const cA = new Chunks(400, true), cG = new Chunks(400, true), cS = new Chunks(400);
      const prof = (Pr, a) => { if (a <= w + sw) return 0.012 - 0.032 * clamp((a - w) / sw, 0, 1);   // (the verge's height out from the road: vProf)
        for (let k = 0; k < 5; k++) { const p = Pr[k], q = Pr[k + 1]; if (q[0] < p[0]) return null; if (a <= q[0]) { const L = q[0] - p[0]; return L > 1e-6 ? p[1] + (q[1] - p[1]) * (a - p[0]) / L : q[1]; } }
        return null; };
      const site = (x, z) => { const n = vrNear(x, z), g = caGround(x, z), S = { f: -1, i0: 0, t: 0, si: 0, a: 99, bar: 0, hn: 0, v: g, g, fl: g }; if (n.i < 0) return S;   // (where a point is: by the road, its floor)
        const i = n.i, dx = x - T.px[i], dz = z - T.pz[i], f = clamp(i + (dx * T.tx[i] + dz * T.tz[i]) / T.ds, 0, N - 1.0001), i0 = Math.min(N - 2, Math.floor(f)), t = f - i0;
        const lat = dx * T.nx[i] + dz * T.nz[i], si = lat > 0 ? 1 : 0, a = Math.abs(lat), B = si ? T.br : T.bl;
        S.f = f; S.i0 = i0; S.t = t; S.si = si; S.a = a; S.bar = B[i0] + (B[i0 + 1] - B[i0]) * t; S.hn = T.hy[i0] + (T.hy[i0 + 1] - T.hy[i0]) * t;
        const p0 = prof(vp[si][i0], a), p1 = prof(vp[si][i0 + 1], a); if (p0 !== null && p1 !== null) S.v = S.hn + p0 + (p1 - p0) * t;
        S.fl = Math.max(S.v, g); return S; };
      const yAt = (s, lift) => s.f < 0 ? s.fl + lift : s.a <= w + 0.02 ? s.hn + 0.025 : Math.max(lerp(s.hn + 0.025, s.fl + lift, sstep(w, s.bar + 3.9, s.a)), s.fl + 0.013 + 0.037 * clamp(s.a - w, 0, 1));
      const EDGE = w - 0.05, aS = (x, z, sd) => { const s = site(x, z); return s.f < 0 ? 99 : s.si === sd ? s.a : -s.a; };
      const markEnd = (rr, cap) => { for (let r = 0; r < Math.min(rr.length, cap); r++) { let any = false; for (const [x, z] of rr[r]) { const s = site(x, z); if (s.f >= 0 && s.a <= s.bar + 1.6) { any = true; if (s.a >= s.bar - 0.9) mo[s.si][Math.round(s.f)] = 1; } } if (!any) break; } };
      const resample = (Q, st) => { const o = [Q[0]]; for (let k = 1; k < Q.length; k++) { const a = Q[k - 1], b = Q[k], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let j = 1; j <= n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return o; };
      const tang = (Q) => Q.map((p, k) => { const a = Q[Math.max(0, k - 2)], b = Q[Math.min(Q.length - 1, k + 2)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dx / L, dz / L]; });
      const junction = (rows, Tg) => {   // the end at the road: its first row wholly off the asphalt, each vertex moved back along the lane to the edge
        const m = rows[0][rows[0].length >> 1], s = site(m[0], m[1]); if (s.f < 0 || s.a > w + 1.0) return null;
        const sd = s.si; let r0 = -1;
        for (let r = 0; r < Math.min(rows.length, 30); r++) if (rows[r].every(([x, z]) => aS(x, z, sd) >= EDGE)) { r0 = r; break; }
        if (r0 < 0) return null;
        const dx = -Tg[r0][0], dz = -Tg[r0][1];
        const J = rows[r0].map(([x, z]) => { let lo = 0, hi = -1;
          for (let t = 0.5; t <= 14; t += 0.5) if (aS(x + dx * t, z + dz * t, sd) < EDGE) { hi = t; lo = t - 0.5; break; }
          if (hi < 0) { const n = vrNear(x, z), i = n.i < 0 ? 0 : n.i, o = (sd ? 1 : -1) * EDGE; return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; }
          for (let k = 0; k < 10; k++) { const mid = (lo + hi) / 2; if (aS(x + dx * mid, z + dz * mid, sd) < EDGE) hi = mid; else lo = mid; }
          return [x + dx * hi, z + dz * hi]; });
        return { J, r0 }; };
      const pads = [padF, ...views, ...parks], onPad = (x, z) => pads.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 0.5);
      const lanes = (def.ways || []).map(L => { const Q = []; for (let k = 3; k + 1 < L.length; k += 2) Q.push([L[k], L[k + 1]]); return { kind: L[0], surf: L[1], hw: L[2] / 20, Q }; });
      // the ribbons (the streets, the service roads, the tracks, the footpaths) on the ground, a kerb of concrete down to it where one is raised
      const LIFT = [0.08, 0.09, 0.1, 0.1], COL = [[0.8, 0.79, 0.77], [0.58, 0.57, 0.54], [0.6, 0.55, 0.5], [0.55, 0.48, 0.4], [0.5, 0.33, 0.23]], skC = [0.52, 0.5, 0.47];
      for (const ln of lanes) {
        if (ln.kind > 3 || ln.Q.length < 2) continue;
        const Q = resample(ln.Q, 1.0), Tg = tang(Q), hw = ln.hw, nc = Math.max(1, Math.ceil(2 * hw)), onA = ln.surf === 0, gg = onA ? cA : cG, lift = LIFT[ln.kind], base = COL[ln.surf];
        const rows = Q.map((p, r) => { const row = []; for (let c = 0; c <= nc; c++) { const o = -hw + 2 * hw * c / nc; row.push([p[0] - Tg[r][1] * o, p[1] + Tg[r][0] * o]); } return row; });
        const jA = junction(rows, Tg), jB = junction(rows.slice().reverse(), Tg.slice().reverse().map(([u, v]) => [-u, -v]));
        const lo = jA ? jA.r0 : 0, hi = rows.length - (jB ? jB.r0 : 0); if (hi - lo < 2) continue;
        const rr = [...(jA ? [jA.J] : []), ...rows.slice(lo, hi), ...(jB ? [jB.J] : [])];
        const V = rr.map(row => row.map(([x, z], c) => { const s = site(x, z), k = onA ? 0.95 + 0.07 * P.c5(x * 5, z * 5) : 0.88 + 0.16 * P.c5(x * 5, z * 5); let col = [base[0] * k, base[1] * k, base[2] * k];
          if (ln.surf && (c === 0 || c === nc)) { const e = eGCol(x, z), f = ln.surf === 4 ? 0.5 : 0.25; col = [col[0] + (e[0] - col[0]) * f, col[1] + (e[1] - col[1]) * f, col[2] + (e[2] - col[2]) * f]; }   // (the edges into the verge: an earth path's half, the others' dust)
          return { p: [x, yAt(s, lift), z], col, fl: s.fl, lo: Math.min(s.v, s.g), inR: s.f >= 0 && s.a < w - 0.3, uv: onA ? [x / 8, z / 8] : [x / 10, -z / 10] }; }));
        let drawn = false;
        for (let r = 0; r + 1 < V.length; r++) for (let c = 0; c < nc; c++) {
          const A = V[r][c], B = V[r][c + 1], C = V[r + 1][c + 1], D = V[r + 1][c];
          if (A.inR || B.inR || C.inR || D.inR) continue;
          if (Math.max(A.fl, B.fl, C.fl, D.fl) - Math.min(A.fl, B.fl, C.fl, D.fl) > 1.2) continue;   // (over a wall's edge: none)
          const mx = (A.p[0] + C.p[0]) / 2, mz = (A.p[2] + C.p[2]) / 2; if (onPad(mx, mz)) continue;
          gg.get(mx, mz).quadUp(A.p, B.p, C.p, D.p, [A.col, B.col, C.col, D.col], [A.uv, B.uv, C.uv, D.uv]); drawn = true;
          const inn = [mx, (A.p[1] + C.p[1]) / 2, mz], up = (q) => q.p[1] - q.fl > lift + 0.06;
          if (c === 0 && (up(A) || up(D))) cS.get(mx, mz).quadO(A.p, D.p, [D.p[0], D.lo - 0.05, D.p[2]], [A.p[0], A.lo - 0.05, A.p[2]], skC, inn);
          if (c === nc - 1 && (up(B) || up(C))) cS.get(mx, mz).quadO(B.p, C.p, [C.p[0], C.lo - 0.05, C.p[2]], [B.p[0], B.lo - 0.05, B.p[2]], skC, inn);
        }
        if (!drawn) continue;
        if (jA) markEnd(rr, 14); if (jB) markEnd(rr.slice().reverse(), 14);
        for (let r = 0; r < rr.length; r += 2) { const a = rr[r][0], b = rr[r][nc]; exclPush((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hw + 1.5).pot = 1; }
        nLane++;
      }
      // the steps (concrete): a tread every ~0.28 m, each 0.17 m (or a multiple) above the last, its sides down to the ground
      const stT = [0.62, 0.61, 0.58], stS = [0.56, 0.55, 0.52], stR = [0.52, 0.51, 0.48];
      for (const ln of lanes) {
        if (ln.kind !== 4 || ln.Q.length < 2) continue;
        const hw = ln.hw, Q0 = ln.Q.map(p => p.slice());
        for (const e of [0, Q0.length - 1]) { const s = site(Q0[e][0], Q0[e][1]); if (s.f >= 0 && s.a > w + 0.05 && s.a <= w + 4) { const i = s.i0, sg = s.si ? 1 : -1, d = s.a - w; Q0[e][0] -= sg * d * T.nx[i]; Q0[e][1] -= sg * d * T.nz[i]; } }
        const Qs = resample(Q0, 0.28), Tg = tang(Qs);
        let S = Qs.map((p, r) => { const nx = -Tg[r][1], nz = Tg[r][0], L = [p[0] + nx * hw, p[1] + nz * hw], Rr = [p[0] - nx * hw, p[1] - nz * hw], sc = site(p[0], p[1]), sL = site(L[0], L[1]), sR = site(Rr[0], Rr[1]);
          const H = sc.f >= 0 && sc.a <= w + 0.02 ? sc.hn + 0.025 : Math.max(yAt(sc, 0.06), sL.fl + 0.06, sR.fl + 0.06);
          return { L, R: Rr, H, LO: Math.min(sL.fl, sR.fl, sL.v, sL.g, sR.v, sR.g), inR: [sc, sL, sR].some(q => q.f >= 0 && q.a < w) }; });   // (no tread on the asphalt: the flight that comes in along the road ends at its edge)
        if (S[0].H > S[S.length - 1].H) S = S.reverse();
        const h0 = S[0].H, lv = [0]; for (let r = 1; r < S.length; r++) lv.push(Math.max(lv[r - 1], Math.ceil((S[r].H - h0) / 0.17 - 1e-6)));
        let r0 = -1, r1 = -1;
        for (let r = 0; r + 1 < S.length; r++) {
          const a = S[r], b = S[r + 1]; if (a.inR || b.inR) continue;
          if (r0 < 0) r0 = r; r1 = r;
          const y = h0 + lv[r + 1] * 0.17, lo = Math.min(a.LO, b.LO) - 0.1, g = cS.get(a.L[0], a.L[1]);
          const aL = [a.L[0], y, a.L[1]], aR = [a.R[0], y, a.R[1]], bR = [b.R[0], y, b.R[1]], bL = [b.L[0], y, b.L[1]], ctr = [(a.L[0] + b.R[0]) / 2, y - 0.05, (a.L[1] + b.R[1]) / 2];
          g.quadUp(aL, aR, bR, bL, [stT, stT, stT, stT]);
          g.quadO(aL, bL, [b.L[0], lo, b.L[1]], [a.L[0], lo, a.L[1]], stS, ctr); g.quadO(aR, bR, [b.R[0], lo, b.R[1]], [a.R[0], lo, a.R[1]], stS, ctr);
          if (r > r0 && lv[r + 1] > lv[r]) { const yp = h0 + lv[r] * 0.17; g.quadO([a.L[0], yp, a.L[1]], [a.R[0], yp, a.R[1]], aR, aL, stR, [(b.L[0] + b.R[0]) / 2, (y + yp) / 2, (b.L[1] + b.R[1]) / 2]); }   // (the riser, to the lower side)
        }
        if (r0 < 0) continue;
        for (const [ia, ib, iy] of [[r0, r0 + 1, r0 + 1], [r1 + 1, r1, r1 + 1]]) { const a = S[ia], b = S[ib], y = h0 + lv[iy] * 0.17, lo = a.LO - 0.1;   // (the end faces)
          cS.get(a.L[0], a.L[1]).quadO([a.L[0], y, a.L[1]], [a.R[0], y, a.R[1]], [a.R[0], lo, a.R[1]], [a.L[0], lo, a.L[1]], stR, [(b.L[0] + b.R[0]) / 2, y - 0.05, (b.L[1] + b.R[1]) / 2]); }
        const ends = S.map(q => [q.L, q.R]); markEnd(ends, 20); markEnd(ends.slice().reverse(), 20);
        for (let r = 0; r < S.length; r += 7) { const q = S[r]; exclPush((q.L[0] + q.R[0]) / 2, (q.L[1] + q.R[1]) / 2, hw + 1.2).pot = 1; }
        nStep++;
      }
      // the footbridge over the stream: its banks ~5 m apart in height, so a flight of concrete steps on piers from the high bank down to the low,
      // a railing of steel pipe on each side
      for (const ln of lanes) {
        if (ln.kind !== 5 || ln.Q.length < 2) continue;
        const p0 = ln.Q[0], p1 = ln.Q[ln.Q.length - 1], g0 = caGround(p0[0], p0[1]), g1 = caGround(p1[0], p1[1]), hi = g0 >= g1 ? p0 : p1, low = g0 >= g1 ? p1 : p0, hH = Math.max(g0, g1) + 0.05, hL = Math.min(g0, g1) + 0.05;
        const Lb = Math.hypot(low[0] - hi[0], low[1] - hi[1]) || 1, ux = (low[0] - hi[0]) / Lb, uz = (low[1] - hi[1]) / Lb, rot = Math.atan2(uz, ux), W = 2 * ln.hw, vx = -uz, vz = ux;
        const brC = [0.56, 0.55, 0.52], brT = [0.6, 0.59, 0.56], rlC = [0.55, 0.56, 0.58], flat = hH - hL < 0.3, nT = flat ? 1 : Math.ceil((hH - hL) / 0.18), d = Lb / nT;
        const top = (t) => flat ? hH : hH - (hH - hL) * clamp(t / Lb, 0, 1);
        for (let k = 0; k < nT; k++) { const t = (k + 0.5) * d, cx = hi[0] + ux * t, cz = hi[1] + uz * t, yt = flat ? hH : hH - (k + 0.5) * (hH - hL) / nT;
          box(cS.get(cx, cz), cx, yt - 0.25, cz, d + 0.02, 0.25, W, rot, brC, brT);
          if (k % 4 === 0) for (const sd of [-1, 1]) { const sx = cx + vx * sd * (W / 2 - 0.1), sz = cz + vz * sd * (W / 2 - 0.1), gy = caGround(sx, sz); if (yt - 0.25 - gy > 0.3) box(cS.get(sx, sz), sx, gy - 0.1, sz, 0.15, yt - 0.25 - gy + 0.1, 0.15, rot, brC); } }
        for (const sd of [-1, 1]) { const ox = vx * sd * (W / 2 - 0.04), oz = vz * sd * (W / 2 - 0.04);   // (the railing: a post every ~2 m, the top rail down the slope)
          const A = [hi[0] + ox, top(0) + 1.0, hi[1] + oz], B = [low[0] + ox, top(Lb) + 1.0, low[1] + oz], B2 = [B[0], B[1] - 0.06, B[2]], A2 = [A[0], A[1] - 0.06, A[2]];
          const g = cS.get(A[0], A[2]), cIn = [(hi[0] + low[0]) / 2, (A[1] + B[1]) / 2, (hi[1] + low[1]) / 2], cOut = [cIn[0] + vx * sd * 5, cIn[1], cIn[2] + vz * sd * 5];
          g.quadO(A, B, B2, A2, rlC, cIn); g.quadO(A, B, B2, A2, rlC, cOut);
          const n = Math.max(1, Math.round(Lb / 2)); for (let j = 0; j <= n; j++) { const t = Lb * j / n, px = hi[0] + ux * t + ox, pz = hi[1] + uz * t + oz; box(cS.get(px, pz), px, top(t) - 0.05, pz, 0.06, 1.05, 0.06, rot, rlC); } }
        for (let t = 0; t <= Lb; t += 2) exclPush(hi[0] + ux * t, hi[1] + uz * t, W / 2 + 1.2).pot = 1;
        nFoot++;
      }
      // the zebra crossing (OSM: highway=crossing on the road past the finish): eight white bars across it, 3 m long
      const hyS = (s) => { const f = clamp(s / T.ds, 0, N - 1.0001), i = Math.min(N - 2, Math.floor(f)), t = f - i; return T.hy[i] + (T.hy[i + 1] - T.hy[i]) * t; };
      const gz = new GB(), zc = [0.94, 0.93, 0.88];
      for (const [x, z] of def.crossings || []) { const n = vrNear(x, z); if (n.i < 0) continue; const i = n.i, s0 = i * T.ds + (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], ya = hyS(s0 - 1.5) + 0.04, yb = hyS(s0 + 1.5) + 0.04;
        for (let k = 0; k < 8; k++) { const o = -3.75 + k, a = atSf(s0 - 1.5, o), b = atSf(s0 - 1.5, o + 0.5), c = atSf(s0 + 1.5, o + 0.5), d = atSf(s0 + 1.5, o);
          gz.quadUp([a[0], ya, a[1]], [b[0], ya, b[1]], [c[0], yb, c[1]], [d[0], yb, d[1]], [zc, zc, zc, zc]); }
        nCross++; }
      addM(gz, lMat);
      cA.addTo(root, lnA, false, true); cG.addTo(root, lnG, false, true); cS.addTo(root, lMat, true, true);
    }

    /* ---- the low parapets where the ground falls away and round the outside of the bends (concrete, painted in black and white blocks), white
       on the bridges, a marker post every ~50 m where there is none (knockable where it fits: eProps); chevrons on the outside of each hairpin ---- */
    let nRail = 0;
    {
      const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], mix = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)];
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0, side = sd ? 1 : -1;   // (the outside of the bend, where it is not against a cut)
        for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) { const q = side * ((side > 0 ? T.br[k] : T.bl[k]) + 6); if (API.caGroundRail(T.px[k] + T.nx[k] * q, T.pz[k] + T.nz[k] * q) - T.hy[k] < -0.6) need[sd][k] = 1; } }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 30), blk = [0.12, 0.12, 0.13], white = [0.93, 0.92, 0.88], stone = [0.56, 0.55, 0.52], dirt = [0.4, 0.29, 0.2], moss = [0.27, 0.31, 0.19];
      const nearPad = (i) => { for (const p of views.concat(parks)) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 4) return true; return false; };
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, nd = need[si], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || nearPad(i) || bk[si][i]) nd[i] = 0;
        for (let i = 0; i < N; i++) if (deck(i, side)) nd[i] = 2;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i] === 1) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) if (!nd[k]) nd[k] = 1; last = i; } }
        const open = SC ? SC.rez[si] : null;   // (a side road's mouth: no parapet and no marker post across it)
        if (open) for (let i = 0; i < N; i++) if (open[i] & 1) nd[i] = 0;
        for (let i = 0; i < N;) { if (nd[i] !== 1) { i++; continue; } let j = i; while (j < N && nd[j] === 1) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        for (let i = 0; i < N; i++) if (nd[i]) nRail++;
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.15 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        const gap = (k) => k >= 0 && k + 1 < N && nd[k] && nd[k + 1] && (mo[si][k] || mo[si][k + 1]);   // (a lane's mouth: no parapet across it, its ends capped)
        for (let i = 0; i < N - 1; i++) {
          if (nd[i] && nd[i + 1]) {   // the parapet: its face to the road and its top painted (black and white blocks; on a bridge all white), the back the bare concrete
            if (gap(i)) continue;
            // weathered: every block a little different, the paint worn and splashed with red earth at the foot, the back streaked by the damp;
            // every end comes down in a short ramp and is closed
            const g = scen.get(T.px[i], T.pz[i]), br = nd[i] === 2, has = (k) => k >= 0 && k + 1 < N && nd[k] && nd[k + 1] && !gap(k), low = (k) => !br && (!has(k - 1) || !has(k)), kb = Math.floor(i * T.ds / 2), z = br ? -0.2 : -0.6;
            const h0 = low(i) ? 0.2 : br ? 0.75 : 0.55, h1 = low(i + 1) ? 0.2 : br ? 0.75 : 0.55, wn = rpHash(kb, 17 + si), cc = mix(mul(br || !(kb % 2) ? white : blk, 0.86 + 0.16 * wn), stone, 0.08 + 0.22 * wn * wn);
            const dF = (k) => mix(mul(cc, 0.72), dirt, 0.3 + 0.45 * rpHash(k, 23 + si)), dB = (k, t) => { const q = 0.8 + 0.3 * rpHash(k, 29 + si); return t ? mul(stone, 1.08 * q) : mix(mul(stone, 0.62 * q), moss, 0.35 + 0.5 * rpHash(k >> 1, 31 + si)); };
            const a = Q(i, -0.2), b = Q(i + 1, -0.2), c = Q(i + 1, h1), d = Q(i, h0), a2 = Q(i, z, 0.4), b2 = Q(i + 1, z, 0.4), c2 = Q(i + 1, h1, 0.4), d2 = Q(i, h0, 0.4), inn = Q(i, 0, 0.2), ct = mul(cc, 0.94);
            g.quadO(a, b, c, d, cc, inn, null, [dF(i), dF(i + 1), cc, cc]); g.quadO(a2, b2, c2, d2, stone, inn, null, [dB(i, 0), dB(i + 1, 0), dB(i + 1, 1), dB(i, 1)]); g.quadO(d, c, c2, d2, cc, inn, null, [cc, cc, ct, ct]);
            if (!has(i - 1) || (br && nd[i - 1] === 1)) g.quadO(a, d, d2, a2, cc, Q(i + 1, 0.2, 0.2), null, [dF(i), cc, cc, dF(i)]);
            if (!has(i + 1) || (br && nd[i + 1] === 1)) g.quadO(b, c, c2, b2, cc, Q(i, 0.2, 0.2), null, [dF(i + 1), cc, cc, dF(i + 1)]);
          } else if (!nd[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !bk[si][i] && !(open && open[i] & 1)) mkPosts.push([i, side]);
        }
      }
      out.barKind = (i, side) => (need[side > 0 ? 1 : 0][i] ? 1 : -1);   // (Render: what stands on the barrier line at sample i: 1 the low concrete parapet (a bridge's too), -1 nothing)
      if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
      // the knockable posts are part of the driving, so they don't follow the parapets when the terrain changes (24. 12.: the grid moved by half a cell): one stays at sample 1125 right, the one at 1875 left is only a picture
      if (!mkPosts.some(([i, side]) => i === 1125 && side > 0)) mkPosts.push([1125, 1]);
      mkPosts.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
      const kp = eProps(out, mkPosts.filter(([i, side]) => i !== 1875 || side > 0), (i, side) => vp[side > 0 ? 1 : 0][i]).spots;
      for (const sp of mkPosts) { if (kp.has(sp)) continue;
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]), y0 = Math.min(p[1], caGround(p[0], p[2]) + 0.1) - 0.2;   // (down to the ground: at a dip by the road it hung above it)
        box(g, p[0], y0, p[2], 0.13, p[1] + 1.0 - y0, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.1, 0.1, 0.11], null, true);
      }
      (def.curves || []).forEach(([d, , turn]) => {   // three chevrons on the outside of each hairpin, facing the cars coming up
        const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
        const out_ = -turn, cell = turn > 0 ? 30 : 31, u0 = (cell % 8) / 8, v1 = 1 - Math.floor(cell / 8) / 8;
        for (const o of [-10, 0, 10]) { const [cx, cz, ci] = onSide(sStart + d + o, out_, 0.9); if (excluded(cx, cz)) continue;
          const cy = caGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
          box(g, cx, cy - 0.2, cz, 0.08, 1.5, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
          bannerQ(cx, Math.max(cy, T.hy[ci]) + 0.75, cz, tx / tl, tz / tl, 0.7, 0.7, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); }
      });
      { const nm = (n) => T.names.find(q => q.n.startsWith(n));
        for (const [n, k, o] of [['Ella Rock', 6, -40], ['Serpentina 1', 5, -80], ['Serpentina 3', 4, -70]]) { const q = nm(n); if (q) signAt(sStart + q.d + o, -1, k); }
        if (views.length) { const s = views[0].i * T.ds; signAt(s - 60, -1, 3); } }
    }

    let nStb = 0;   // the mouths of the side roads: posts by the open-road rule; no paint where the country has no row in CRTE (package Realizem E: for the look)
    if (SC) { const pz = World.cesta.CRTE && World.cesta.CRTE[drzava];
      nStb = SC.predmeti(pz ? (x, z) => scen.get(x, z) : (x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SC.stebricki; }

    /* ---- spectators, few (fewFans): the start and the finish, the checkpoints, the insides of two hairpins ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.6, gap: 1.1, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.3, flag: 0.1, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 50, sStart + 40, sd, { rows: 2, dens: 0.45, label: 'E start' }); run(sFin - 50, sFin + 14, sd, { rows: 2, dens: 0.45, label: 'E finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 16, s0 + 14, side, { rows: 1, dens: 0.4, label: 'E cp' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k !== 0 && k !== 2) return; const sm = sStart + d; run(sm - 14, sm + 14, turn, { rows: 1, dens: 0.4, label: 'E hairpin ' + (k + 1) }); });
    }
    if (World.ext.ellaDan) World.ext.ellaDan({ scen, CR, crSoft, excl, exclPush, caGround, vrNear, stNear, SC, sStart, sFin, def, tukTuk, tukCols, out });   // the race day beside the road (js/world-ella-dan.js)
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the cut banks (25. 12. 2026): beside the road the height model's coarse grid leaves a flat strip and a soft slope, while the real road is cut into the hillside: red lateritic earth in the cuts, weathered
       gneiss under it. How high a cut stands is reckoned, not surveyed (OSM and the height model hold no cuts): the hillside's own fall over 5 m, half the real road with its shoulder and drain, 3.2 m at most.
       Beyond the ditch only (bar + 1.9 m and more), nothing here collides. From its foot up: fallen earth, the steep face, the dark zone of the roots, the lip of grass, the top that runs into the slope ---- */
    const M2 = 2 * N - 1, bGrd = new Chunks(120, true), nzA = valueNoise2(5861, 7.3), nzB = valueNoise2(5862, 2.6), nzC = valueNoise2(5863, 17), BKX = new Set(), nBank = [0, 0];
    const er = [0.375, 0.272, 0.192], rk = [0.345, 0.31, 0.275], rv = [0.385, 0.305, 0.255], hu = [0.33, 0.235, 0.16], fe = [0.22, 0.35, 0.13], mul = (a, f) => [a[0] * f, a[1] * f, a[2] * f],   // (red earth, jointed gneiss from grey to red-brown, the soil under the roots, fern)
      mix = (a, b, f) => { f = clamp(f, 0, 1); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
    const BP = [-1, 1].map((side) => {   // (by half stations, 1 m: eight points across the bank, metres from the axis and heights over the road)
      const si = side > 0 ? 1 : 0, B = si ? T.br : T.bl, z0 = side * 400, H = new Float32Array(M2), yF = new Float32Array(M2), foot = new Float32Array(M2), E = new Float32Array(M2), out_ = new Array(M2).fill(null);
      const gF = (k, o) => { const q = PtF(k / 2, side * o, 0); return caGround(q[0], q[2]) - q[1]; };
      const free = (k, o) => { const q = PtF(k / 2, side * o, 0), x = q[0], z = q[2]; if (excluded(x, z) || stNear(x, z).d < 4) return false; const n = vrNear(x, z); return n.i >= 0 && Math.abs(n.i - k / 2) <= 8 && n.lat * side > 0; };
      const even = () => { const d = 0.35 * T.ds / 2; for (let k = 1; k < M2; k++) H[k] = Math.min(H[k], H[k - 1] + d); for (let k = M2 - 2; k >= 0; k--) H[k] = Math.min(H[k], H[k + 1] + d); };   // (it rises and falls 0.35 m to a metre at most)
      for (let k = 0; k < M2; k++) { const i = k >> 1, j = Math.min(N - 1, i + (k & 1)), b = foot[k] = (B[i] + B[j]) / 2 + 1.9, s = k * T.ds / 2;
        if (bk[si][i] || bt[si][i] || bk[si][j] || bt[si][j]) continue;
        let no = false; for (let d = -6; d <= 6 && !no; d++) no = !!onBr[Math.max(0, Math.min(N - 1, i + d))]; if (no) continue;
        const y = yF[k] = gF(k, b); if (y < -1.4 || gF(k, b + 12) - y < 2.2) continue;
        const h = clamp((gF(k, b + 22) - gF(k, b + 7)) / 15 * 5, 0, 3.2) * (0.74 + 0.5 * nzA(s, z0) + 0.26 * (nzB(s, z0) - 0.5));
        if (h > 0.3 && [0, 1.6, 3.6].every(d => free(k, b + d))) H[k] = h; }
      even();
      // as high as its top still runs out on the hillside within 13 m and nothing else stands in it
      const end = (k, h) => { const y = yF[k] + h, oL = foot[k] + 0.3 * h + 0.5; for (let o = oL + 0.3; o < foot[k] + 13; o += 0.5) if (gF(k, o) >= y + 0.2 * (o - oL)) return o; return 0; };
      for (let k = 0; k < M2; k++) { let h = H[k], e = 0; if (!(h > 0)) continue; for (let q = 0; q < 7 && !(e = end(k, h)); q++) h *= 0.75;
        for (let o = foot[k] + 0.3 * h + 1.5; e && o < e; o += 1.5) if (!free(k, o)) e = 0;
        H[k] = e ? h : 0; }
      even();
      // (28. 12. 2026) a bank lower than 2.6 m all along 8 m either way is none: seen from the chase camera its low face was only a thin dark jagged line across the open grass (2000 m after the start, left)
      { const L = H.slice(); for (let k = 0; k < M2; k++) { let m = 0; for (let q = Math.max(0, k - 8); q <= Math.min(M2 - 1, k + 8); q++) m = Math.max(m, L[q]); if (m < 2.6) H[k] = 0; } }
      even();
      for (let k = 0; k < M2;) { if (!(H[k] > 0)) { k++; continue; } let j = k, m = 0; while (j < M2 && H[j] > 0) m = Math.max(m, H[j++]); if (m < 0.9) H.fill(0, k, j); k = j; }   // (no short low humps)
      for (let k = 0; k < M2; k++) if (H[k] > 0) E[k] = end(k, H[k]) || foot[k] + 6;
      for (let k = 0; k < M2; k++) { if (!(H[k] > 0) && !(H[k - 1] > 0) && !(H[k + 1] > 0)) continue;
        const b = foot[k], y = H[k] > 0 ? yF[k] : gF(k, b), s = k * T.ds / 2, h = H[k] * sstep(0, 1.1, H[k]), w = Math.max(0.3, H[k]), u = Math.min(1, h), nb = (q) => nzB(s, z0 + q) - 0.5;
        const t = 0.16 + 0.28 * nzA(s, z0 + 50), a2 = nb(130) * 0.6 * u, P = [[b - 0.15, -0.06]], put = (o, v) => { const l = P[P.length - 1][0]; o = Math.max(o, l + 0.03); P.push([o, Math.max(y + v, gF(k, o) - 0.07)]); return o; };
        let o = put(b + 0.8 * t * w + 0.1 + nb(90) * 0.55 * u, t * h);   // (the fallen earth's top, the face's lower and upper ledge, under the roots, the lip)
        o = put(o + 0.1 * w + a2, lerp(t, 1, 0.36) * h); o = put(o + 0.07 * w + nb(150) * 0.5 * u, lerp(t, 1, 0.7) * h); o = put(o + 0.04 * w - a2 * 0.4, 0.95 * h); o = put(o + 0.2, h);
        const oE = Math.max(E[k - 1] || 0, E[k], E[k + 1] || 0, o + 0.5), yE = gF(k, oE) - 0.08; P[0][1] = y - 0.06; put((o + oE) / 2, h / 2 + (yE - y) / 2 + 0.06 * u); P.push([oE, yE]);
        out_[k] = { h, s, P, ov: sstep(0.39, 0.57, nzC(s, z0 + 60)), gr: sstep(0.3, 0.52, nzC(s, z0 + 330)) }; nBank[si] += h > 0 ? T.ds / 2 : 0;
        for (const d of [0, 6, 13]) { const q = PtF(k / 2, side * (b + d), 0), a = Math.floor(q[0] / 12), e = Math.floor(q[2] / 12); for (let da = -1; da <= 1; da++) for (let de = -1; de <= 1; de++) BKX.add((a + da) * 65536 + e + de); } }
      const col = (k) => { const e = out_[k]; if (e.C) return e; const { s, h, P, ov, gr: g0 } = e, W = e.W = P.map(p => PtF(k / 2, side * p[0], p[1])), nb = (q) => nzB(s, z0 + q) - 0.5, nc = (q) => 0.3 * nb(q) + 0.8 * (nzA(s, z0 + q) - 0.5);
        const m = sstep(0.28, 0.44, nzC(s, z0)) * sstep(0.9, 1.9, h), st = mix(rk, rv, sstep(0.3, 0.7, nzA(s, z0 + 90))), low = 1 - sstep(0.7, 2.1, h), wet = sstep(0.5, 0.75, nzA(s, z0 + 210)), v = 0.92 + 0.2 * nzB(s, z0 + 170);
        const gr = (p, o, t) => mix(eCol(p[0], p[2], caGround(p[0], p[2]), 0.97, Math.max(4, o - foot[k] + 1.9)), eGCol(p[0], p[2]), t), gT = gr(W[5], P[5][0], 0.25), gM = gr(W[6], P[6][0], 0.75), gE = eGCol(W[7][0], W[7][2]), fT = mul(mix(gT, fe, 0.3 * sstep(0.8, 2, h)), 1.12);
        // (bare red earth with weathered gneiss in the higher faces; grown over in stretches, always where it is low, more under the lip and at a damp foot)
        e.C = [mix(mul(er, 0.94 * v), fT, low + 0.5 * wet + 0.45 * ov + 0.95 * g0 + nc(190)), mix(mul(mix(er, st, m * 0.85), v), fT, low + 0.3 * wet + 0.5 * ov + 0.85 * g0 + nc(210)), mix(mul(mix(er, st, m), v), fT, low + 0.75 * ov + 0.7 * g0 + nc(230) * 1.3 - 0.1),
          mix(mul(mix(er, st, m), v), fT, low + 0.8 * ov + 0.75 * g0 + nb(250) * 1.4), mix(mul(mix(mix(er, hu, 0.55), st, m * 0.6), 0.9 + 0.25 * nzB(s, z0 + 310)), fT, low + 0.2 + 0.5 * ov + 0.5 * g0 + nb(270)), mix(hu, gT, 0.55 + 0.3 * low + nb(290)), gT, gM, gE];
        return e; };
      const nrm = (k) => { const e = col(k); if (e.N) return e.N; const W = e.W, A = (out_[k - 1] ? col(k - 1) : e).W, D = (out_[k + 1] ? col(k + 1) : e).W;   // (the light runs smoothly along the bank, no stripe per station; the ledges stay sharp)
        const n = [0, 1, 2, 3, 4, 5, 6].map((q) => { const t = [0, 1, 2].map((i) => D[q][i] + D[q + 1][i] - A[q][i] - A[q + 1][i]), v = [0, 1, 2].map((i) => W[q + 1][i] - W[q][i]);
          const c = [t[1] * v[2] - t[2] * v[1], t[2] * v[0] - t[0] * v[2], t[0] * v[1] - t[1] * v[0]], l = Math.hypot(c[0], c[1], c[2]) * (c[1] < 0 ? -1 : 1) || 1, f = q < 5 ? 0.35 + 1.5 * (1 - sstep(1.2, 3, e.h)) : 0, w = c.map((x, i) => x / l + (i === 1 ? f : 0)), lw = Math.hypot(w[0], w[1], w[2]), r = f && c[1] / l <= 0.8 && w[1] / lw > 0.79 ? 0.613 / Math.hypot(w[0], w[2]) : 0; return w.map((x, i) => r ? (i === 1 ? 0.79 : x * r) : x / lw); });   // (f: a low face takes the light of the slope round it; unlit it was a black line across the grass, 2000 m after the start. r: not over 0.8, where winter takes a vertex for snowed ground, js/render.js: square patches along the foot, 3606 m)
        const [x, , z] = W[7], g = [(caGround(x - VRC, z) - caGround(x + VRC, z)) / (2 * VRC), 1, (caGround(x, z - VRC) - caGround(x, z + VRC)) / (2 * VRC)], l = Math.hypot(g[0], 1, g[2]);
        return e.N = { n, m: n[5].map((x, i) => (x + n[6][i]) / 2), g: g.map((x) => x / l) }; };   // (the top bends over its middle into the ground's own slope)
      for (let k = 0; k + 1 < M2; k++) { if (!out_[k] || !out_[k + 1] || !(out_[k].h + out_[k + 1].h > 0)) continue;
        const a = col(k), b = col(k + 1), nA = nrm(k), nB = nrm(k + 1), g = bGrd.get(a.W[3][0], a.W[3][2]), ins = PtF(k / 2 + 0.25, side * (foot[k] + 6), -6), uF = (e, p) => [e.s / 14, p[1] / 12], uG = (e, p) => [p[0] / 10, -p[2] / 10];
        for (let q = 0; q < 7; q++) { const u = q < 5 ? uF : uG, c0 = q < 5 ? q : q + 1, A = a.W, D = b.W; const lo = (N) => q === 6 ? N.m : N.n[q], hi = (N) => q === 6 ? N.g : q === 5 ? N.m : N.n[q];
          g.quadON(A[q], D[q], D[q + 1], A[q + 1], lo(nA), lo(nB), hi(nB), hi(nA), ins, a.C[c0], b.C[c0], b.C[c0 + 1], a.C[c0 + 1], [u(a, A[q]), u(b, D[q]), u(b, D[q + 1]), u(a, A[q + 1])]); } }
      return out_; });
    const bankAt = (x, z) => {   // how high the bank stands over the ground's mesh at (x, z) (0 off the banks), and whether that is its face
      BNK.up = 0; BNK.face = false; if (!BKX.has(Math.floor(x / 12) * 65536 + Math.floor(z / 12))) return BNK; const n = vrNear(x, z), i = n.i; if (i < 0 || n.dd < 1.5) return BNK;
      const o = Math.abs(n.lat), e = BP[n.lat > 0 ? 1 : 0][clamp(Math.round(2 * (i + ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / T.ds)), 0, M2 - 1)]; if (!e || !(e.h > 0)) return BNK;
      const p = e.P; if (o <= p[0][0] || o >= p[7][0]) return BNK; for (let q = 0; q < 7; q++) if (o <= p[q + 1][0]) { const f = (o - p[q][0]) / Math.max(0.01, p[q + 1][0] - p[q][0]); BNK.up = Math.max(0, T.hy[i] + lerp(p[q][1], p[q + 1][1], f) - caGround(x, z)); BNK.face = q < 4; break; }
      return BNK; }, BNK = { up: 0, face: false }, bkGround = (x, z) => caGround(x, z) + bankAt(x, z).up;
    // the shared mist (js/render.js, cloudMist: sheets 2, 6 and 10 m over the ground at nodes 18 m apart) cut through the banks and the road's edge between its nodes: in the
    // rain dark wedges on the verge, where the ground stood out of the sheet. By the road a sheet is lifted over the ground under each of its triangles, 2 m at most, and thins out where
    // the ground still stands out of it: no hard edge. Once per mist made
    { let mg = null; const prev = out.dyn.afterCam, B = [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [3, 3, 0], [0, 3, 3], [3, 0, 3], [5, 1, 0], [1, 5, 0], [0, 5, 1], [0, 1, 5], [1, 0, 5], [5, 0, 1]].map((q) => { const s = q[0] + q[1] + q[2]; return q.map((v) => v / s); });
      const tlaM = (x, z) => { const n = vrNear(x, z), g = bkGround(x, z); return n.i >= 0 && Math.abs(n.lat) < (n.lat > 0 ? T.br : T.bl)[n.i] + 0.5 ? Math.max(g, T.hy[n.i]) : g; };   // (a bridge's deck too)
      // (the sheets are cut into tiles, a mesh each, with their own copies of the nodes on the cut: a node takes the same lift and the same share in every tile,
      // else the tiles part there, a dark line across the road)
      const skupno = (Q, get, f) => { const K = new Map(), kl = (o, k) => (Math.round(o.a[3 * k] * 4) * 1e6 + Math.round(o.a[3 * k + 2] * 4)) * 3 + Math.floor(k / o.nv);
        for (const o of Q) get(o).forEach((v, k) => { const i = kl(o, k), w = K.get(i); K.set(i, w === undefined ? v : f(w, v)); }); for (const o of Q) { const d = get(o); for (let k = 0; k < d.length; k++) d[k] = K.get(kl(o, k)); } };
      const dvig = (ms) => { const Q = ms.map((m) => { const p = m.geometry.attributes.position, n = p.count; return { p, a: p.array, A: m.geometry.attributes.aA, ix: m.geometry.index.array, nv: n / 3, L: new Float32Array(n), F: new Float32Array(n).fill(1), S: [] }; }).filter((o) => o.nv % 1 === 0 && o.ix.length % 9 === 0);
        for (const { a, ix, L, S } of Q)
        for (let t = 0; t < ix.length / 3; t += 3) { const v = [ix[t], ix[t + 1], ix[t + 2]], at = (o, w) => a[3 * v[0] + o] * w[0] + a[3 * v[1] + o] * w[1] + a[3 * v[2] + o] * w[2]; if (vrDist(at(0, B[0]), at(2, B[0])) > 60) continue;
          const G = B.map((w) => tlaM(at(0, w), at(2, w)) - at(1, w) + 2); S.push([v, G]); let d = -9; for (const g of G) d = Math.max(d, g); for (const k of v) L[k] = Math.max(L[k], Math.min(2, d - 1.2)); }   // (G: the ground over the ground the sheets were draped on)
        skupno(Q, (o) => o.L, Math.max);
        for (const { nv, L, F, S } of Q) for (const [v, G] of S) for (let q = 0; q < 3; q++) { let d = -9; B.forEach((w, j) => { d = Math.max(d, G[j] - (2 + 4 * q) - (q ? 0 : L[v[0]] * w[0] + L[v[1]] * w[1] + L[v[2]] * w[2])); }); const f = 1 - sstep(-1.0, 0.1, d); for (const k of v) F[k + q * nv] = Math.min(F[k + q * nv], f); }
        skupno(Q, (o) => o.F, Math.min);
        for (const { p, a, A, nv, L, F } of Q) { for (let k = 0; k < nv; k++) a[3 * k + 1] += L[k]; for (let k = 0; k < p.count; k++) A.array[k] *= F[k]; p.needsUpdate = A.needsUpdate = true; } };
      out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); if (mg && mg.parent) return;
        const ms = scene.children.filter((o) => o.renderOrder === 3 && o.isMesh && o.geometry.attributes.aA); mg = ms[0] || null; if (mg) dvig(ms); }; }
    out.groundH = bkGround;   // (what the shared files put on the ground after this stands on the banks too: the animals, the contact shadows, the mist)

    /* ---- the plants (instanced per 96 m chunk): the forest (broadleaf trees, grevilleas, palms, shrubs under them by the road), the open slopes
       (tufts of tall grass and fern, a few trees and shrubs), the scrub, round the houses palms, bananas and fruit trees; thinner farther out ---- */
    const tMatT = eLeafMat(cut), plM = ePlumeMat(cut), NR = 38;   // (NR: nearer than this to the road a tree is drawn in its finer shape, kinds 6 to 9)
    const spN = eSprayMat(cut), spF = eSprayMat(cut, true), shB = eTreeGeo(10);   // (boughs of leaves near and far; shB: the crown of the coarse shadows)
    out.ownTex.push(eSprayTex(), eGndTex(), eKrpTex(), eSkalTex(), eTravaTex(), eListTex(), ePotTex());
    const tk = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => new IChunks(eTreeGeo(k), k > 7 ? plM : k < 2 ? spF : k === 4 || k > 5 ? spN : tMatT, 96));
    { const RT = rng(5871), put = (si, k, o, y, w, h, c) => { const q = PtF(k / 2 + (RT() - 0.5) * 0.5, (si ? 1 : -1) * o, y); tk[5].add(q[0], q[1], q[2], RT() * 70, w, h, c); };   // (the banks' own growth: grass over the lip, tufts at the foot, ferns where the face is grown over)
      for (const si of [0, 1]) for (let k = 1; k + 1 < M2; k++) { const e = BP[si][k], r = RT(), r2 = RT(), r3 = RT(), r4 = RT(), r5 = RT(); if (!e || e.h < 0.4) continue; const P = e.P, c = [0.9 + r3 * 0.18, 0.93 + r4 * 0.12, 0.88];
        if (r < 0.62) { const o = lerp(P[4][0], P[5][0] + 0.5, r2); put(si, k, o, P[5][1] - 0.14, 0.75 + r3 * 0.55, 0.5 + r4 * 0.55, c); }
        if (r5 < 0.28) put(si, k, P[0][0] + 0.1 + r2 * 0.3, P[0][1] - 0.02, 0.6 + r3 * 0.5, 0.4 + r4 * 0.5, c);
        else if (r5 > 0.45 && e.ov > 0.35 && e.h > 0.9) { const q = r2 < 0.5 ? 1 : 2, f = r2 * 2 % 1; put(si, k, lerp(P[q][0], P[q + 1][0], f) + 0.05, lerp(P[q][1], P[q + 1][1], f) - 0.16, 0.7 + r3 * 0.5, 0.42 + r4 * 0.4, [0.74 + r3 * 0.12, 0.9 + r4 * 0.1, 0.82]); } } }
    let nTrees = 0, nShrubs = 0;
    // a broadleaf tree's crown stays off the asphalt: the unit crown (above 0.3 of its height) turned and scaled as the instance, against the
    // road's own edge; a crown over the edge line hid the bend from the chase camera (3.37 km after the start, 23. 12. 2026)
    const crownPts = [6, 7].map((q) => { const a = tk[q].base.attributes.position.array, o = []; for (let k = 0; k < a.length; k += 3) if (a[k + 1] > 0.3) o.push(a[k], a[k + 2]); return o; });
    const crownOver = (sp, x, z, yaw, wid, i) => { const pts = crownPts[sp - 6]; const c = Math.cos(yaw) * wid, s = Math.sin(yaw) * wid, r = Math.ceil(30 / T.ds), lim = (T.w + 0.3) ** 2;
      for (let j = Math.max(0, i - r); j <= Math.min(T.N - 1, i + r); j++) { const dx = x - T.px[j], dz = z - T.pz[j]; if (dx * dx + dz * dz > 900) continue;
        for (let k = 0; k < pts.length; k += 2) { const u = dx + pts[k] * c + pts[k + 1] * s, v = dz - pts[k] * s + pts[k + 1] * c; if (u * u + v * v < lim) return true; } }
      return false; };
    let nOver = 0;
    {
      const tint = (a, u, hd) => { const k = (0.8 + a * 0.42) * (1 - 0.16 * sstep(40, 170, hd)), w = ((u * 977.3) % 1 - 0.5) * 0.28; return [k * (1 + w), k, k * (1 - w * 1.3)]; };   // (one tree lighter or darker than its neighbour, yellower or bluer: several species side by side; the slopes farther off darker)
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(38000 * dens), RT = rng(5841), SP = 4.4 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(260)) continue;
          const c = vrLC(x, z), far = sstep(50, 190, hd);
          const p = c === 1 ? 0.8 - 0.5 * far : c === 3 ? 0.42 - 0.24 * far : c === 2 ? 0.55 - 0.35 * far : c === 0 ? 0.34 - 0.25 * far : c === 6 ? 0.3 - 0.15 * far : c === 7 ? 0.08 : 0.01;
          if (r1 > p) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.4) continue; if (nn.i >= 0 && nn.dd < 6 && r2 < 0.3) continue;
          if (excluded(x, z) || stNear(x, z).d < 1.5) continue;
          const sl = caSlope(x, z); if (sl > 1.8 || (sl > 1.0 && r2 < (sl - 1.0) / 0.8)) continue;
          let sp, hgt, wid, col;
          if (c === 1) sp = r3 < 0.44 ? 0 : r3 < 0.62 ? 1 : r3 < 0.74 ? 2 : r3 < 0.78 ? 3 : (hd < 40 ? 4 : 0);
          else if (c === 3) sp = r3 < 0.3 ? 2 : r3 < 0.55 ? 3 : r3 < 0.78 ? 0 : 4;
          else if (c === 2) sp = r3 < 0.55 ? 4 : r3 < 0.8 ? 5 : 0;
          else if (c === 0) sp = hd > 120 ? (r3 < 0.6 ? 0 : 4) : r3 < 0.62 ? 5 : r3 < 0.82 ? 4 : r3 < 0.94 ? 0 : 1;
          else if (c === 6) sp = 4; else sp = r3 < 0.5 ? 3 : 2;
          if (sp === 5 && hd > 90) continue;   // (the tufts only where the camera sees them)
          if (sp === 0) { hgt = 11 + r4 * 10; wid = hgt * (0.85 + r2 * 0.25); col = tint(r2, r1, hd); }
          else if (sp === 1) { hgt = 16 + r4 * 10; wid = hgt * 0.62; col = tint(r2 * 0.8 + 0.1, r1, hd); }
          else if (sp === 2) { hgt = 9 + r4 * 8; wid = hgt * 0.75; col = [1, 1, 0.95]; }
          else if (sp === 3) { hgt = 3 + r4 * 2.2; wid = hgt * 1.0; col = [0.95 + r2 * 0.1, 1, 0.92]; }
          else if (sp === 4) { const tea = c === 6; hgt = tea ? 0.9 + r4 * 0.3 : 1.2 + r4 * 1.6; wid = tea ? 1.4 + r2 * 0.4 : hgt * (1.1 + r2 * 0.4); col = tea ? [1.05, 1.15, 0.95] : tint(r2, r1, hd); nShrubs++; }
          else { hgt = 0.8 + r4 * 1.0; wid = 0.9 + r2 * 0.8; col = [0.92 + r3 * 0.16, 0.95 + r4 * 0.1, 0.9]; nShrubs++; }
          // by the road the plants are lower: the measured canopy (Meta/WRI, 10 m) stands 5 m high on average where there is any 0-10 m from the axis,
          // 7 m at 10-20 m and 9-10 m beyond 80 m (nine in ten of its cells under 9, 11 and 16-18 m)
          if (sp < 2) { const k = 0.55 + 0.45 * sstep(10, 100, hd); hgt *= k; wid *= k; if (hd < NR) sp += 6; } else if (sp < 4 && hd < NR) sp += 6;
          if ((sp === 6 || sp === 7) && nn.i >= 0 && nn.dd < 14 && crownOver(sp, x, z, r1 * 70, wid, nn.i)) nOver++;   // (left out, still counted: the plants after it stay as they were)
          else tk[sp].add(x, bkGround(x, z) - 0.12, z, r1 * 70, wid, hgt, col);
          if (++nTrees >= maxT) break grid;
        }
      }
      if (ST) { const RB = rng(5847);   // the streams' banks near the road: shrubs and tall grass along them, the water half hidden under them
        for (let k = 0; k < ST.n - 1; k++) { if (ST.e[k]) continue;
          const ax = ST.x[k], az = ST.z[k], bx = ST.x[k + 1], bz = ST.z[k + 1], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l;
          if (vrDist(ax, az) > LOD.radius(140)) continue;
          for (let t = 0; t < l; t += 2.2) for (const sd of [-1, 1]) { const r1 = RB(), r2 = RB(), r3 = RB(); if (r1 > 0.6) continue;
            const o = sd * (1.45 + r2 * 1.4), x = ax + (bx - ax) * t / l + nx * o, z = az + (bz - az) * t / l + nz * o, nn = vrNear(x, z);
            if ((nn.i >= 0 && nn.dd < 3) || excluded(x, z) || caSlope(x, z) > 1.6) continue;
            const sp = r3 < 0.55 || vrDist(x, z) > 90 ? 4 : 5, hgt = sp === 4 ? 1.2 + r2 * 1.6 : 0.9 + r1 * 1.2, wid = sp === 4 ? hgt * (1.1 + r3 * 0.4) : 1 + r2 * 0.8;
            tk[sp].add(x, caGround(x, z) - 0.12, z, r1 * 90, wid, hgt, [0.9 + r3 * 0.16, 0.97 + r2 * 0.06, 0.9]); nShrubs++; }
        }
      }
    }
    /* ---- the tea gardens (OSM crop=tea, land cover class 6; all 250-650 m from the road, on the slopes across the gap from the first
       hairpin): clipped bushes in hedge rows along the contours, a row every ~0.8 m of height, the paths between them showing the ground;
       here and there a grevillea, the gardens' shade tree. Out to 430 m (the near ground's edge), thinner on the lower tiers ---- */
    let nTea = 0;
    if (def.lc) {
      const hb = new AB(), top = [0.34, 0.5, 0.15], sd = [0.21, 0.33, 0.1], pr = [[-0.5, 0, sd, -1, 0], [-0.52, 0.55, sd, -1, 0.3], [-0.3, 1, top, -0.4, 1], [0.3, 1, top, 0.4, 1], [0.52, 0.55, sd, 1, 0.3], [0.5, 0, sd, 1, 0]];
      const ix = [-1.7, 1.7].map(x => pr.map(([z, y, c, nz, ny]) => hb.v(x, y, z, 0, ny, nz, c)));   // (a hedge 3.4 m long, 1 m wide, 1 m high: 12 vertices)
      for (let k = 0; k < 5; k++) { const a = ix[0][k], b = ix[0][k + 1], c = ix[1][k], d = ix[1][k + 1]; hb.t(a, b, d, [0, 0.4, 0]); hb.t(a, d, c, [0, 0.4, 0]); }
      for (const e of ix) for (let k = 1; k < 5; k++) hb.t(e[0], e[k], e[k + 1], [0, 0.4, 0]);
      const tea = new IChunks(hb.geometry(), tMatT, 96), L = def.lc, RT = rng(5861), dv = 0.8, step = 2.2 / Math.sqrt(Math.min(1, dens)), maxTea = Math.round(9000 * Math.min(1, dens));
      cells: for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) {
        const cx = L.x0 + (i + 0.5) * L.cell, cz = L.z0 + (j + 0.5) * L.cell; if (vrLC(cx, cz) !== 6 || vrDist(cx, cz) > LOD.radius(430)) continue;
        for (let zz = cz - L.cell / 2; zz < cz + L.cell / 2; zz += step) for (let xx = cx - L.cell / 2; xx < cx + L.cell / 2; xx += step) {
          let x = xx + (RT() - 0.5) * step * 0.6, z = zz + (RT() - 0.5) * step * 0.6; const r1 = RT(), r2 = RT();
          const h = caGround(x, z), gx = (caGround(x + 1, z) - caGround(x - 1, z)) / 2, gz = (caGround(x, z + 1) - caGround(x, z - 1)) / 2, g2 = gx * gx + gz * gz;
          if (g2 > 1.0 || r1 > 0.55) continue;
          if (g2 > 0.01) { const dh = Math.round(h / dv) * dv - h; x += gx / g2 * dh; z += gz / g2 * dh; }   // (onto the row: the bushes follow the contour)
          if (vrLC(x, z) !== 6 || excluded(x, z)) continue;
          const g = Math.sqrt(g2) || 1, yaw = g2 > 0.01 ? Math.atan2(-gx / g, -gz / g) : r2 * 3;   // (the hedge's length along the contour, (-gz, gx))
          if (r2 < 0.012) { const ht = 14 + r1 * 8; tk[1].add(x, caGround(x, z) - 0.12, z, r1 * 70, ht * 0.6, ht, [0.95 + r2 * 4, 1, 0.95]); continue; }
          tea.add(x, caGround(x, z) - 0.3, z, yaw, 0.85 + r2 * 0.25, 0.85 + r1 * 0.3, [0.92 + r1 * 0.18, 0.96 + r2 * 0.12, 0.9]);
          if (++nTea >= maxTea) break cells;
        }
      }
      tea.addTo(root, false);
    }
    /* ---- the fields by the road (land cover class 7: OSM's farmland, WorldCover's crops): plots of ~22 m, each with its own crop in low rows
       along the contour, the red earth between them; a plot in six lies fallow. The crops themselves are generic: OSM names none ---- */
    let nCrop = 0;
    if (def.lc) {
      // a clump 1.5 m along its row: a low bed of dark turned earth that runs into the next one's, and on it leafy plants, each a rosette of five leaves
      // round a raised heart (11 vertices; two plants on NIZKA, three above it): the row reads as planted ground, not as single cones on bare earth
      const fb = new AB(), heart = [0.4, 0.52, 0.22], leafT = [0.31, 0.44, 0.17], leafI = [0.15, 0.23, 0.09], soil = [0.19, 0.135, 0.095], soilE = [0.235, 0.165, 0.115];
      { const B = [-0.9, 0, 0.9].map((x, k) => [fb.v(x, -0.05, -0.47, 0, 0.8, -0.6, soilE), fb.v(x, 0.2, k === 1 ? 0.06 : -0.03, 0, 1, 0, soil), fb.v(x, -0.05, 0.47, 0, 0.8, 0.6, soilE)]);
        for (let k = 0; k < 2; k++) for (let w = 0; w < 2; w++) { const a = B[k][w], b = B[k + 1][w], c = B[k + 1][w + 1], d = B[k][w + 1]; fb.t(a, b, c, [0, -2, 0]); fb.t(a, c, d, [0, -2, 0]); } }
      for (const [cx, cz, w, h, t] of LOD.tier > 0 ? [[-0.53, 0.05, 0.43, 0.95, 0.3], [0.02, -0.06, 0.38, 0.8, 1.1], [0.54, 0.04, 0.45, 1, 2]] : [[-0.4, 0.04, 0.52, 0.95, 0.3], [0.4, -0.04, 0.49, 0.85, 1.4]]) {
        const a = fb.v(cx, h, cz, 0, 1, 0, heart), e = [];
        for (let k = 0; k < 10; k++) { const an = t + k * Math.PI / 5, tip = k % 2 === 0, r = w * (tip ? 1 + 0.18 * Math.sin(k * 2.3 + t) : 0.56), y = h * (tip ? 0.5 + 0.1 * Math.cos(k * 1.7 + t) : 0.62), c = Math.cos(an), q = Math.sin(an); e.push(fb.v(cx + c * r, y, cz + q * r, c * 0.45, 0.85, q * 0.45, tip ? leafT : leafI)); }
        for (let k = 0; k < 10; k++) fb.t(a, e[k], e[(k + 1) % 10], [cx, -1, cz]);
      }
      const crop = new IChunks(fb.geometry(), tMatT, 96), L = def.lc, RF = rng(5871), PL = 22, maxC = Math.round(7000 * Math.min(1, dens)), reach = LOD.radius(60), tint = [[1, 1, 1], [0.86, 1, 0.84], [1.2, 1.08, 0.78], [0.82, 0.94, 1.04]];
      plots: for (let pz = L.z0 + PL / 2; pz < L.z0 + L.nz * L.cell; pz += PL) for (let px = L.x0 + PL / 2; px < L.x0 + L.nx * L.cell; px += PL) {
        if (vrDist(px, pz) > reach + PL) continue; const r0 = RF(), r1 = RF(), r2 = RF(); if (r0 < 0.16) continue;
        const gx = caGround(px + 6, pz) - caGround(px - 6, pz), gz = caGround(px, pz + 6) - caGround(px, pz - 6), yaw = Math.hypot(gx, gz) > 0.4 ? Math.atan2(-gx, -gz) : r1 * 3, c = Math.cos(yaw), s = Math.sin(yaw);
        const tc = tint[Math.floor(r1 * tint.length)], hgt = 0.3 + r2 * 0.35, gap = 1.3 + r0 * 0.4;
        for (let v = -PL / 2 + 0.9; v < PL / 2 - 0.6; v += gap) for (let u = -PL / 2 + 1.2; u < PL / 2 - 0.8; u += 1.55) {
          const q = RF(), q2 = RF(), x = px + c * u + s * (v + (q2 - 0.5) * 0.16), z = pz - s * u + c * (v + (q2 - 0.5) * 0.16); if (q < 0.07 || vrLC(x, z) !== 7 || vrDist(x, z) > reach) continue;
          const nn = vrNear(x, z); if ((nn.i >= 0 && nn.dd < 4.2) || excluded(x, z) || stNear(x, z).d < 2.5 || caSlope(x, z) > 0.75) continue;
          crop.add(x, caGround(x, z) - 0.05, z, yaw + (q2 - 0.5) * 0.5, 0.85 + q * 0.3, hgt * (0.75 + q2 * 0.5), [tc[0] * (0.88 + q * 0.24), tc[1] * (0.92 + q * 0.16), tc[2]]);
          if (++nCrop >= maxC) break plots;
        }
      }
      crop.addTo(root, false);
    }
    /* ---- the low growth (second round, 26. 12. 2026; Commons photographs Way_to_ella, Ella_Rock_Inside_Forest, Through_the_Ella_Gap): leafy growth to the waist from the barrier on to the trees and under them, hanging over the banks' lips, small dark
       round bushes strewn over the open grass. Its own random numbers: the trees, the rocks and the animals stay where they were ---- */
    const pod = new IChunks(eTreeGeo(13), spN, 96), nPod = [0, 0, 0, 0, 0];   // (the verge's tufts, growth, over the lips, bushes, the steep slopes)
    { const RU = rng(5893), dU = dens * (LOD.tier > 0 ? 0.5 : 0.45), tone = (a, b, k0) => { const k = k0 * (0.8 + a * 0.4), u = (b - 0.5) * 0.26; return [k * (1 + u), k, k * (1 - u * 1.2)]; };
      for (let i = 2; i < N - 2; i++) for (const si of [0, 1]) { const side = si ? 1 : -1, bar = si ? T.br[i] : T.bl[i]; if (deck(i, side)) continue;
        for (let n = 5 * dU; n > 0; n--) { const r1 = RU(), r2 = RU(), r3 = RU(), r4 = RU(); if (n < 1 && r1 > n) continue;
          const g = r2 ** 1.5, q = PtF(i + r3, side * (bar + 0.7 + 21 * g), 0), x = q[0], z = q[2], c = vrLC(x, z);
          const p = (c === 1 ? 0.95 : c === 2 ? 0.8 : c === 3 ? 0.34 : c === 0 ? 0.3 : c === 6 ? 0.12 : c === 7 ? 0.06 : 0) * sstep(0.22, 0.55, P.n4(x * 1.9 - 17, z * 1.9 + 3)); if (r4 > p) continue;
          const nn = vrNear(x, z); if (nn.i < 0 || nn.dd < 0.6 || excluded(x, z) || inSR(x, z) || stNear(x, z).d < 1.6 || caSlope(x, z) > 1.7) continue;
          const b = bankAt(x, z), up = b.up, face = b.face; if (face && r1 > 0.4) continue; if (up <= 0 && nn.dd < 2.1 && gAt(nn.i, nn.lat > 0 ? 1 : -1, Math.abs(nn.lat)) < -2.2) continue;
          const h = (0.55 + r1 * 0.75) * (0.62 + 0.38 * sstep(0.6, 4, nn.dd)) * (face ? 0.8 : 1); pod.add(x, caGround(x, z) + up - (face ? 0.3 : 0.12), z, RU() * 70, h * (1.15 + r3 * 0.5), h * 1.2, tone(r1, r3, c === 1 ? 0.84 : 0.98)); nPod[1]++; } }
      for (const si of [0, 1]) for (let k = 1; k + 1 < M2; k++) { const e = BP[si][k], r1 = RU(), r2 = RU(), r3 = RU(); if (!e || e.h < 0.8 || r1 > 0.55 * dU * sstep(0.3, 0.62, P.n4(k * 1.9, si * 90 + 7))) continue;
        const q = PtF(k / 2, (si ? 1 : -1) * (e.P[5][0] - 0.1 + r2 * 0.5), e.P[5][1] - 0.3), h = 0.6 + r3 * 0.6; if (inSR(q[0], q[2])) continue; pod.add(q[0], q[1], q[2], RU() * 70, h * (1.2 + r2 * 0.5), h * 1.15, tone(r3, r2, 0.92)); nPod[2]++; }
      { const RB = rng(5897); for (const si of [0, 1]) for (let k = 1; k + 1 < M2; k++) { const e = BP[si][k], r1 = RB(), r2 = RB(), r3 = RB(), r4 = RB(); if (!e || e.h < 0.9 || r1 > 0.5 * dU * e.gr) continue;   // (and on the faces grown over)
        const j = r2 < 0.4 ? 1 : r2 < 0.75 ? 2 : 3, A = e.P[j], B = e.P[j + 1], q = PtF(k / 2, (si ? 1 : -1) * (lerp(A[0], B[0], r3) - 0.05), lerp(A[1], B[1], r3) - 0.25), h = 0.45 + r4 * 0.55; if (inSR(q[0], q[2])) continue;
        pod.add(q[0], q[1], q[2], RB() * 70, h * (1.2 + r3 * 0.5), h * 1.1, tone(r4, r3, 0.96)); nPod[2]++; } }
      const G = P.G, Lt = VRC * VRT, SB = 6 / Math.sqrt(dU);
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { if (!G.on[tj * G.ntx + ti]) continue; const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SB) for (let xx = xa; xx < xa + Lt - 0.01; xx += SB) { const r1 = RU(), r2 = RU(), r3 = RU(), r4 = RU(), x = xx + r1 * SB, z = zz + r2 * SB, hd = vrDist(x, z); if (hd > LOD.radius(150) || vrLC(x, z) !== 0) continue;
          if (r3 > 0.8 * sstep(0.34, 0.66, P.n3(x * 1.7 + 40, z * 1.7 - 12)) || excluded(x, z) || inSR(x, z) || stNear(x, z).d < 1.6 || caSlope(x, z) > 1.7) continue; const nn = vrNear(x, z), b = bankAt(x, z); if (nn.i < 0 || nn.dd < 2.4 || b.face) continue;
          const h = 0.45 + r4 * r4 * 1.1, k = 0.62 + r2 * 0.24; tk[4].add(x, caGround(x, z) + b.up - 0.1, z, r1 * 90, h * (1.25 + r3 * 0.5), h, [k * 1.04, k, k * 0.94]); nPod[3]++; } } }
    {   // the steep slopes by the road, where no tree takes root: shrubs, ferns and creepers close together, the bare earth only in patches between them
      const G = P.G, Lt = VRC * VRT, RS = rng(5903), SS = [5.2, 2.7, 2.3][LOD.tier];
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { if (!G.on[tj * G.ntx + ti]) continue; const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SS) for (let xx = xa; xx < xa + Lt - 0.01; xx += SS) { if (vrDist(xx, zz) > LOD.radius(64) + SS) continue; const s0 = caSlope(xx + SS / 2, zz + SS / 2); if (s0 < 0.7) continue;
         for (let n = Math.hypot(1, Math.min(s0, 3)) * 0.62; n > 0; n--) { const r1 = RS(), r2 = RS(), r3 = RS(), r4 = RS(); if (n < 1 && r4 > n) continue;   // (as many as its surface asks for, not its plan)
          const x = xx + r1 * SS, z = zz + r2 * SS, hd = vrDist(x, z), sl = caSlope(x, z), c = vrLC(x, z); if (hd > LOD.radius(64) || sl < 0.95 || sl > 3.6 || (c !== 1 && c !== 2 && c !== 7)) continue;
          if (r3 > sstep(0.13, 0.27, P.n4(x * 1.5 + 11, z * 1.5 - 5)) * sstep(0.95, 1.25, sl) * (hd > 42 ? 0.7 : 1) || excluded(x, z) || inSR(x, z) || stNear(x, z).d < 1.6) continue;
          const nn = vrNear(x, z), b = bankAt(x, z); if (b.face || (nn.i >= 0 && nn.dd < 3) || (LOD.tier < 1 && !pod.map.has(Math.floor(x / 96) + ',' + Math.floor(z / 96)))) continue;   // (on the lowest tier no square more to draw)
          const h = (1 + r4 * r4 * 1.7) * (0.5 + 0.5 * sstep(3, 11, hd)), w = h * (1.6 + r2 * 0.7), k = 0.4 + r1 * r1 * 0.44, u = -0.14 + r2 * 0.2;
          pod.add(x, caGround(x, z) + b.up - 0.1 - 0.09 * w * Math.min(sl, 2), z, RS() * 70, w, h * 1.2, [k * (1 + u), k, k * (1 - u * 0.8)]); nPod[4]++; } } } }
    { const n0 = root.children.length; pod.addTo(root, false); for (let k = n0; k < root.children.length; k++) { const m = root.children[k]; m.name = 'ella-podrast'; m.userData.rob = true; } }   // (rob: the animals go through it)
    const PALMS = LOD.tier > 0 ? [8, 9] : [];   // (above NIZKA the palms cast the shade of their own fronds)
    {   // every other tree casts the shadow of one coarse crown (IChunks' shadow copy, 8 faces), all kinds together in one mesh per square instead of one per kind (some 30 calls fewer in the hairpins); the shrubs and the tufts cast none
      const box = (g) => { const p = g.attributes.position, c = g.attributes.color, b = [0, 9, -9]; for (let i = 0; i < p.count; i++) if (c.getY(i) > c.getX(i) * 1.08 && c.getY(i) > c.getZ(i) * 1.08) { b[0] = Math.max(b[0], Math.abs(p.getX(i)), Math.abs(p.getZ(i))); b[1] = Math.min(b[1], p.getY(i)); b[2] = Math.max(b[2], p.getY(i)); } return b; };   // (a kind's green crown: its half width, foot and top)
      const sh = new IChunks(shB, new THREE.MeshBasicMaterial({ visible: false }), 96), a = box(shB);   // (its own meshes are never drawn, only their copies in the shadow pass)
      tk.forEach((t, k) => { const own = PALMS.includes(k), n0 = root.children.length; if (own) t.base.userData.open = true; t.addTo(root, own); for (const m of root.children.slice(n0)) { if (!own) m.userData.th = 0; if (LOD.tier < 1 && (k < 2 || k > 5)) m.receiveShadow = false; } if (own || k === 4 || k === 5) return;   // (open, th 0: js/render-senca.js neither cuts its holes into the fronds' shade nor has the crowns cast a second one beside the coarse)
        const b = box(t.base), u = b[0] / a[0], v = (b[2] - b[1]) / (a[2] - a[1]);
        for (const L of t.map.values()) for (let i = 0; i < L.length; i += 9) { if (L[i + 5] < 3) continue; const q = Math.floor(L[i] / sh.size) + ',' + Math.floor(L[i + 2] / sh.size); let l = sh.map.get(q); if (!l) sh.map.set(q, l = []);
          l.push(L[i], L[i + 1] + L[i + 5] * (b[1] - v * a[1]), L[i + 2], L[i + 3], L[i + 4] * u, L[i + 5] * v, 1, 1, 1); } });
      const n0 = root.children.length; sh.addTo(root, true, true);   // (what stands under 3 m casts none)
      let kr = null; for (const m of root.children.slice(n0)) { if (!m.castShadow || m.geometry.attributes.position.count !== 6) continue; const g = m.geometry; if (!kr) kr = eSencaKr(g.attributes.position, LOD.tier < 1); g.setAttribute('position', kr.p); g.setIndex(kr.i); }
    }

    /* ---- the stones: weathered grey-brown gneiss (docs/proge/ella-dodelava.md): rounded blocks at the foot of the cuts and in the forest, outcrops in
       ledges where the slope is steep; in the ground's own mesh (bGrd), their feet stained by the red soil. The seed is one that leaves the
       animals' glades free (js/world-zivali.js: none where a rock stands), as many animals as before the rocks ---- */
    let nRock = 0, nBalv = 0, rockAir = -9;   // (rockAir: the most air under a rock's foot, m; tests/ella.test.js)
    {
      const RW = rng(5854), gns = [[0.45, 0.43, 0.38], [0.5, 0.47, 0.4], [0.38, 0.365, 0.33], [0.44, 0.4, 0.345]], soil = [0.36, 0.27, 0.195], moss = [0.27, 0.31, 0.15];
      const col0 = () => vary(gns[Math.floor(RW() * gns.length)], RW, 0.08);
      // a block round (x, z) on height y, half sizes rx, rz and height ry, turned by rot; prof: rings [height, width]; bed: how far it leans with its beds
      const rSl = rng(5895), rK = rng(6133), eStr = 0.55, eDip = 0.5;   // (the run of the beds and their dip, rad: one direction for all, as on the photographs; which one is an estimate)
      const eSlab = (g, x, z, su, sv, up, rot, dip, c) => {   // a slab tilted with its beds: an uneven top, its rim worn round, broken edges down into the ground (30 faces; flat tops with sharp rims read as boards)
        let y = bkGround(x, z) + up; const cr = Math.cos(rot), sr = Math.sin(rot), n = 6, td = Math.tan(dip), tone = 0.9 + 0.2 * rSl(), of = rSl() * 9, W = (u, v) => [x + u * cr - v * sr, z + u * sr + v * cr], O = [];
        for (let i = 0; i < n; i++) { const a = (i + 0.4 * (rSl() - 0.5)) / n * TAU + 0.5, ca = Math.cos(a), sa = Math.sin(a), k = Math.pow(Math.abs(ca) ** 4 + Math.abs(sa) ** 4, -0.25) * (0.84 + 0.26 * rSl()); O.push([ca * k * su, sa * k * sv]); }
        for (const [u, v] of O) { const [px, pz] = W(u, v), q = vrNear(px, pz); if (q.i < 0 || q.dd < 1.2 || excluded(px, pz) || bankAt(px, pz).face) return 0; }
        y -= Math.max(0, Math.max(...O.map(([u, v]) => { const [px, pz] = W(u, v); return y + td * v - bkGround(px, pz); })) - 1.1);   // (no edge stands higher than 1.1 m out of the slope)
        const tp = O.map(([u, v]) => { const [px, pz] = W(u, v); return [px, y + td * v + 0.05 * (rSl() - 0.5) - Math.min(su, sv) * (0.07 + 0.2 * rK()), pz]; }), ft = tp.map((p) => [p[0] + (p[0] - x) * 0.05, Math.min(p[1] - 0.1, bkGround(p[0], p[2]) - 0.15), p[2] + (p[2] - z) * 0.05]);
        const mid = ft.map((a, i) => { const b = ft[(i + 1) % n], m = bkGround((a[0] + b[0]) / 2, (a[2] + b[2]) / 2), d = (a[1] + b[1]) / 2 - m + 0.05; if (d > 0) { a[1] -= d; b[1] -= d; } return m; });   // its foot reaches into the ground all round, on the steep side too
        mid.forEach((m, i) => { rockAir = Math.max(rockAir, (ft[i][1] + ft[(i + 1) % n][1]) / 2 - m); });
        const ln = Math.hypot(td, 1), nt = [td * sr / ln, 1 / ln, -td * cr / ln], cen = [x, y + 0.03 * su, z], inn = [x, y - 0.5 - Math.abs(td) * sv, z], ct = mul(c, 1.06 * tone), ce = mul(c, 0.95 * tone), cs = mul(c, 0.82 * tone), cf = mix(mul(c, 0.62), soil, 0.5), ut = ([u, v]) => [u / 7 + of, v / 7];
        // (the worn rim: a ring inside the outline on the top's own height, from there round down to the edge; moss and dark algae in places)
        const tin = O.map(([u, v], i) => { const k = 0.52 + 0.22 * rK(), [px, pz] = W(u * k, v * k); return [px, y + td * v * k + Math.min(su, sv) * 0.09 * (rK() - 0.5), pz]; }), ne = tp.map((p) => { const a = p[0] - x, b = p[2] - z, l = Math.hypot(a, b) || 1, q = [nt[0] + 0.9 * a / l, nt[1], nt[2] + 0.9 * b / l], m = Math.hypot(...q); return q.map(t => t / m); });
        const kc = (b) => { const m = rK() < 0.4 ? 0.2 + 0.45 * rK() : 0; return mix(mul(b, 0.84 + 0.3 * rK()), moss, m); }, ci = tin.map(() => kc(ct)), cr2 = tp.map(() => kc(ce));
        for (let i = 0; i < n; i++) { const e = (i + 1) % n, A = tp[i], B = tp[e], C = ft[e], D = ft[i], dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz) || 1, o = dz * (A[0] - x) - dx * (A[2] - z) < 0 ? -1 : 1, ns = [o * dz / L, 0.4, -o * dx / L], u0 = i * 0.37 + of;
          const P0 = tin[i], P1 = tin[e];
          g.triON(P0, P1, cen, nt, nt, nt, inn, ci[i], ci[e], ct, ut(O[i]), ut(O[e]), [of, 0]);
          g.quadON(A, B, P1, P0, ne[i], ne[e], nt, nt, inn, cr2[i], cr2[e], ci[e], ci[i], [ut(O[i]), ut(O[e]), ut(mul(O[e], 0.6)), ut(mul(O[i], 0.6))]);
          g.quadON(A, B, C, D, ns, ns, ns, ns, inn, cs, cs, cf, cf, [[u0, 0], [u0 + L / 6, 0], [u0 + L / 6, (B[1] - C[1]) / 5], [u0, (A[1] - D[1]) / 5]]); }
        return 1; };
      const eRock = (g, x, y, z, rx, ry, rz, rot, c, prof, n, bed) => {   // (RW draws as many numbers as for the rounded rocks of the first round: the places stay)
        for (let k = prof.length * (2 * n + 1); k > 0; k--) RW();
        let ok = 0; if (prof.length > 4) { const r = eStr + (rSl() - 0.5) * 0.24, cr = Math.cos(r), sr = Math.sin(r);   // (an outcrop: four parallel slabs in steps)
          for (let q = 0; q < 4; q++) { const u = (rSl() - 0.5) * rx * 1.1, v = (q - 1.5) * rz * 0.62 + (rSl() - 0.5) * rz * 0.5; ok += eSlab(g, x + u * cr - v * sr, z + u * sr + v * cr, rx * (0.36 + 0.42 * rSl()), rz * (0.4 + 0.34 * rSl()), ry * (0.1 + 0.2 * rSl()), r + (rSl() - 0.5) * 0.7, eDip + (rSl() - 0.5) * 0.12, c); }
        } else { ok += eSlab(g, x, z, rx * 1.05, rz * 0.85, ry * (0.3 + 0.2 * rSl()), rot, 0.1 + 0.35 * rSl(), c); ok += eSlab(g, x + rx * (rSl() - 0.5), z + rz * (rSl() - 0.5), rx * 0.6, rz * 0.5, ry * (0.45 + 0.25 * rSl()), rot + 0.5 + rSl(), -0.3 + 0.9 * rSl(), c); }
        if (ok) nRock++; };
      const KAMEN = [[-0.25, 0.9], [0.18, 1.02], [0.6, 0.93], [0.9, 0.6]], GREBEN = [[-0.3, 1], [0.28, 0.98], [0.32, 0.84], [0.6, 0.8], [0.64, 0.64], [0.9, 0.52]];
      for (let s = 10; s < T.len - 10; s += 7) for (const side of [-1, 1]) {   // blocks at the foot of the cuts and in the forest, in twos and threes
        if (RW() > 0.34) continue;
        const o = 1.6 + Math.pow(RW(), 1.5) * 30, [x, z] = onSide(s, side, o), sz = 0.35 + 0.8 * RW() * RW(), rot = RW() * TAU, n = 1 + Math.floor(RW() * 2.6), c = col0(); if (caSlope(x, z) < 0.4) continue;
        for (let q = 0; q < n; q++) { const k = sz * (q ? 0.35 + 0.35 * RW() : 1), a = rot + q * 2.2, x1 = x + (q ? Math.cos(a) * (sz + k * 1.1) : 0), z1 = z + (q ? Math.sin(a) * (sz + k * 1.1) : 0);
          if (vrNear(x1, z1).dd < k + 0.6 || excluded(x1, z1, 1) || inSR(x1, z1) || stNear(x1, z1).d < 3 || bankAt(x1, z1).face || vrDist(x1, z1) > LOD.cap(90)) continue;
          eRock(bGrd.get(x1, z1), x1, bkGround(x1, z1), z1, k * (1 + 0.35 * RW()), k * (1.05 + 0.4 * RW()), k * (0.8 + 0.3 * RW()), rot + (RW() - 0.5) * 0.6, vary(c, RW, 0.05), KAMEN, k > 0.6 ? 9 : 7, 0.12); } }
      for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {   // outcrops where the slope is steep
        if (RW() < 0.4) continue;
        const [x, z] = onSide(s, side, 8 + RW() * 110), rot = RW() * TAU, n = 2 + Math.floor(RW() * 2), c = col0(); if (excluded(x, z, 1) || vrNear(x, z).dd < 6 || vrDist(x, z) > LOD.cap(110) || caSlope(x, z) < 0.85) continue;
        for (let q = 0; q < n; q++) { const r0 = 1.6 + RW() * 2.8, x1 = x + (RW() - 0.5) * 9, z1 = z + (RW() - 0.5) * 9; if (vrNear(x1, z1).dd < r0 + 1.2 || excluded(x1, z1, 1) || inSR(x1, z1) || bankAt(x1, z1).face) continue;
          eRock(bGrd.get(x1, z1), x1, bkGround(x1, z1) - r0 * 0.15, z1, r0 * (1 + 0.5 * RW()), r0 * (0.95 + 0.4 * RW()), r0 * (0.75 + 0.3 * RW()), rot + (RW() - 0.5) * 0.5, vary(c, RW, 0.05), GREBEN, 10, 0.16); } }
    }

    /* ---- the streams' boulders: water-worn gneiss, rounded, darker and wet at the foot, along both edges of the water and in it (sizes and number: an estimate) ---- */
    {
      const RV = rng(6127), g0 = [0.47, 0.45, 0.4], n = 7, PR = [[-0.35, 1.02], [0.2, 1], [0.62, 0.66]];
      const kamen = (x, z, r) => { const q = vrNear(x, z); if (q.i >= 0 && q.dd < r + 1.6) return; if (q.i >= 0 && q.dd < r * 1.4 + 6.4 && inGul(x, z, 14)) return; if (bankAt(x, z).face) return;
        const y = bkGround(x, z), rot = RV() * TAU, rx = r * (0.85 + 0.4 * RV()), rz = r * (0.75 + 0.35 * RV()), h = r * (0.65 + 0.3 * RV()), c = mul(g0, 0.85 + 0.35 * RV()), cr = Math.cos(rot), sr = Math.sin(rot), inn = [x, y - r, z], g = bGrd.get(x, z);
        const R3 = PR.map(([v, w], j) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = w * (0.88 + 0.22 * RV()), u = Math.cos(a) * rx * k, t = Math.sin(a) * rz * k, px = x + u * cr - t * sr, pz = z + u * sr + t * cr; return [px, j ? y + h * v : Math.min(y + h * v, bkGround(px, pz) - 0.15), pz]; }));
        const N3 = R3.map((o, j) => o.map((p) => { const l = Math.hypot(p[0] - x, p[2] - z) || 1, e = [0.25, 0.45, 1.3][j], m = Math.hypot(1, e); return [(p[0] - x) / l / m, e / m, (p[2] - z) / l / m]; })), C = [mul(c, 0.42), mul(c, 0.72), c], top = [x, y + h, z];
        for (let i = 0; i < n; i++) { const e = (i + 1) % n, t = (i, v) => [i / 3 + rot, v * r / 2];
          for (let j = 0; j < 2; j++) g.quadON(R3[j][i], R3[j][e], R3[j + 1][e], R3[j + 1][i], N3[j][i], N3[j][e], N3[j + 1][e], N3[j + 1][i], inn, C[j], C[j], C[j + 1], C[j + 1], [t(i, j), t(i + 1, j), t(i + 1, j + 1), t(i, j + 1)]);
          g.triON(R3[2][i], R3[2][e], top, N3[2][i], N3[2][e], [0, 1, 0], inn, C[2], C[2], mul(c, 1.08), t(i, 2), t(i + 1, 2), t(i + 0.5, 3)); }
        nBalv++; };
      for (const b of P.gul) { const hw = Math.max(1.2, b.bw * 0.32); for (let u = -33; u <= 33; u += 1.1) for (const sd of [-1, 1, 0]) { if (RV() > (sd ? 0.8 : 0.22)) continue; const v = sd ? sd * hw * (0.5 + 0.55 * RV()) : (RV() - 0.5) * hw; kamen(b.x + b.nx * u + b.tx * v, b.z + b.nz * u + b.tz * v, 0.32 + 0.95 * RV() * RV()); } }
      if (ST) for (let k = 0; k < ST.n - 1; k++) { if (ST.e[k] || vrDist(ST.x[k], ST.z[k]) > LOD.cap(90)) continue; const dx = ST.x[k + 1] - ST.x[k], dz = ST.z[k + 1] - ST.z[k], l = Math.hypot(dx, dz) || 1; if (caGround(ST.x[k], ST.z[k]) > ST.lv[k] + 1.2) continue;
        let near = false; for (const b of P.gul) if (Math.hypot(ST.x[k] - b.x, ST.z[k] - b.z) < 36) near = true; if (near) continue;
        for (let u = 0; u < l; u += 2.2) for (const sd of [-1, 1]) if (RV() < 0.55) { const v = sd * (0.55 + 0.7 * RV()); kamen(ST.x[k] + dx / l * u - dz / l * v, ST.z[k] + dz / l * u + dx / l * v, 0.22 + 0.55 * RV() * RV()); } }
    }

    /* ---- the view beyond the corridor (def.farDem: the hills round the valley, the plains far below to the south-east; irFar, World.update moves it with the camera); finish the meshes ---- */
    // (the draw order: the road first, then the walls, the cut banks and the verge, then all the rest; these near faces hide much of the ground, the plants and
    // the houses behind them, and what is hidden costs no light and no shade. The picture stays the same)
    root.traverse((o) => { if (!o.isMesh) return; if (o.material === aMat || o.userData.stranska) o.renderOrder = -3; else if (o.material === gMat) o.renderOrder = -2; });
    const FAR = API.irFar ? API.irFar(eFarCol) : null; if (FAR) { eFarMat(FAR.mesh); FAR.mesh.visible = false; root.add(FAR.mesh); out.dyn.irFar = FAR;
      let don = false; FAR.upd = (F, cam) => { API.irFarUpdate(F, cam); if (don || !cam) return; const v = root.children.find((o) => o.name === 'dolina'); if (v) { don = true; eFarMat(v); } }; }   // (hidden until the first World.update)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    { const near = LOD.tier > 0; scen.addTo(sceneryGroup, matV, near, true); hs.addTo(sceneryGroup, eHouseMat(cut), near, true); if (!near) eSence(sceneryGroup.children.slice(), root, new IChunks(shB, new THREE.MeshBasicMaterial({ visible: false }), 150)); }
    const nB0 = root.children.length; bGrd.addTo(root, kMat, false, true); for (const m of root.children.slice(nB0)) { m.name = 'ella-breg'; m.renderOrder = -2; }   // (bGrd: the cut banks and the rocks; the name for tests/ella.test.js)
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: eAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: eAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    const brI = [], poH = new Map(); for (let i = 0; i < N; i++) if (onBr[i]) brI.push(i); for (const [k, L] of eh) { const A = L.filter(e => e.pot); if (A.length) poH.set(k, A); }
    const naBetonu = (x, z) => { const L = poH.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (L) for (const e of L) if (Math.hypot(x - e.x, z - e.z) < e.r + 0.6) return true;   // (the footpaths, the steps, the footbridge)
      if (!brI.some(i => { const dx = x - T.px[i], dz = z - T.pz[i]; return dx * dx + dz * dz < 196; })) return false;   // (far from both bridges: the dear lookup, 50 us a point, is spared)
      const q = vrNear(x, z); if (q.i < 0 || Math.abs(q.lat) > 9) return false; for (let d = -2; d <= 2; d++) if (onBr[Math.max(0, Math.min(N - 1, q.i + d))]) return true; return false; };   // (a bridge's deck and its paved verge)
    API.ROCK_SMOOTH = false;   // (the shared verge's stones and cones keep their flat faces: eBlades knows them by those)
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, inSR: (x, z) => inSR(x, z) || naBetonu(x, z), root, out }, 'ella', { gH: bkGround, slope: caSlope, bad: (x, z) => stNear(x, z).d < 4 || bankAt(x, z).face });   // (the roadside ground for the chase camera: js/world-chase-bt12.js)
    const nBil = eBlades(root, matV, plM);
    /* ---- the verge's tufts (P18, 1. 1. 2027; Commons photographs Madolsima_srilanka_01, Riverston_road, Misty_scenery_at_Ohiya): grass, herbs, ferns and tall
       grass gone to seed, low and thin by the worn strip, to the knee at the barrier, to the hip beyond it, at the feet of the cut banks and over their lips;
       one kind for some metres, then the next, with gaps where the soil shows ---- */
    { const RG = rng(5911), L = [], RM = [90, 84, 94][LOD.tier], dn = [0.74, 1.1, 1.7][LOD.tier], V = LOD.tier > 1, TN = [[0.36, 0.46, 0.18], [0.29, 0.42, 0.16], [0.5, 0.48, 0.34], [0.27, 0.4, 0.145]];
      const tn = (k, s, c, u) => [0, 1, 2].map(j => (k === 2 ? lerp(TN[2][j], TN[0][j], s * 0.8) : TN[k][j]) * c * (j ? j > 1 ? 1 - u : 1 : 1 + u));   // (a tuft's colour; the half-dry grass: each its own share s from pale straw to green, none towards orange)
      const tuft = (f, o, y, h, gap, most) => { const q = PtF(f, o, y), x = q[0], z = q[2], r = RG(), r2 = RG(), r3 = RG(); if (P.n4(x * 2.4 + 60, z * 2.4 - 9) < gap * (0.7 + 0.6 * r3) || (most ? inSR(x, z) : excluded(x, z) || naBetonu(x, z)) || stNear(x, z).d < 1.2) return;
        const c = vrLC(x, z), sh = c === 1 || c === 2, t = P.n4(x * 1.5 - 31, z * 1.5 + 12) + (r - 0.5) * 0.36; if (c === 3 && r2 < 0.45) return;
        const k = sh ? (t < 0.4 ? 3 : t < 0.56 ? 1 : 0) : t < 0.25 ? 1 : t > 0.6 ? 2 : 0, v = (sh ? 0.76 : 1) * (0.84 + r3 * 0.3), u = k === 2 ? 0 : (r2 - 0.5) * 0.2, H = h * (c === 3 ? 0.65 : 1) * (k === 2 ? 1.3 : k === 1 ? 0.85 : 1);
        L.push([RM * lerp(1, 0.42, V ? Math.sqrt(RG()) : RG()), x, q[1], z, Math.max(0.6, H * 2) * (0.85 + r * 0.4) * (V ? 1.2 : 1), H, k, ...tn(k, r2, v, u)]); };
      const some = (n, fn) => { for (; n > 0; n--) { const r = RG(); if (n >= 1 || r < n) fn(); } };
      for (let i = 2; i < N - 2; i++) for (const si of [0, 1]) { const side = si ? 1 : -1, bar = si ? T.br[i] : T.bl[i], o0 = w + 0.72, o1 = bar - 0.1; let bank = false;
        if (deck(i, side)) { let n = 1; while (n < 4 && deck(Math.max(0, i - n), side) && deck(Math.min(N - 1, i + n), side)) n++;   // (weeds on the earth washed onto a bridge: along the parapet's foot, all over it by the deck's ends)
          some(dn * (n < 3 ? 3.4 : 1.7), () => { const g = Math.pow(RG(), n < 3 ? 0.7 : 0.3), o = lerp(o0 + 0.1, bar - 0.16, g); tuft(i + RG() - 0.5, side * o, vergeAt(i, side, o) - 0.03, 0.15 + RG() * 0.2, 0.3, 1); }); continue; }
        some((o1 - o0) * T.ds * dn, () => { const g = Math.pow(RG(), 0.8), o = lerp(o0, o1, g); tuft(i + RG(), side * o, vergeAt(i, side, o) - 0.03, lerp(0.2, 0.46, g) * (0.75 + RG() * 0.5), 0.5 - 0.25 * g); });
        for (const k of [2 * i, 2 * i + 1]) { const e = BP[si][k]; if (!e || !(e.h >= 0.8)) continue; bank = true;
          some(dn * 0.7, () => { const o = e.P[0][0] - 0.3 + RG() * 0.42; tuft(k / 2 + RG() * 0.5, side * o, Math.min(e.P[0][1], vergeAt(i, side, o)) - 0.04, 0.38 + RG() * 0.5, 0.3); });
          some(dn * 0.5, () => tuft(k / 2 + RG() * 0.5, side * (e.P[5][0] + RG() * 0.4), e.P[5][1] - 0.08, 0.35 + RG() * 0.4, 0.3)); }
        if (!bank) some(dn * (bk[si][i] ? 0.5 : 1.5), () => { const o = bar + 0.5 + RG() * (bk[si][i] ? 0.2 : 1.3); tuft(i + RG(), side * o, vergeAt(i, side, o) - 0.05, 0.5 + RG() * 0.45, 0.25); }); }
      for (const b of P.gul) { const hw = Math.max(1.2, b.bw * 0.32), A = b.half + 4;   // (the gully's floor by the bridges: tall grass and ferns by the water, lower growth further off)
        some(A * 132 * dn * 0.3, () => { const u = (RG() - 0.5) * 66, v = (RG() * 2 - 1) * A, x = b.x + b.nx * u + b.tx * v, z = b.z + b.nz * u + b.tz * v, s = Math.abs(v) - hw, r = RG(), r2 = RG(), r3 = RG();
          if (s < 0.1 || (s > 2 && P.n4(x * 2.4 + 60, z * 2.4 - 9) < 0.34 * (0.7 + 0.6 * r3)) || inSR(x, z)) return;
          const n = vrNear(x, z); if ((n.i >= 0 && Math.abs(n.lat) < (n.lat > 0 ? T.br : T.bl)[n.i] + 0.6) || naBetonu(x, z)) return;
          const k = s < 2 ? (r2 < 0.35 ? 3 : r2 < 0.5 ? 1 : 0) : r2 < 0.2 ? 1 : r2 < 0.6 ? 2 : 0, H = s < 2 ? 0.7 + 0.6 * r : 0.35 + 0.45 * r, c = 0.82 + r3 * 0.3;
          L.push([RM * lerp(1, 0.42, RG()), x, caGround(x, z) - 0.05, z, Math.max(0.6, H * 1.6), H, k, ...tn(k, (r2 - 0.2) * 2.5, c, 0)]); }); }
      const road = []; for (let i = 0; i < N; i += 4) road.push(new THREE.Vector3(...Pt(i, 0, 2))); eRobMesh(root, out, eTravaMat(cut), L, RG, road); nPod[0] = L.length; }
    // The strip of dead leaves and grit on both edges of the asphalt: most under the trees, little in the built-up stretches, none on the bridges and in the mouths of the side roads
    { const RL = [130, 200, 260][LOD.tier], LS = 12, pos = [], nor = [], uv = [], li = [], ix = Array.from({ length: Math.ceil(N / LS) }, () => []), OO = [w - 0.18, w + 0.02, w + sw, w + sw + 0.5], LY = [0.014, 0.018, -0.008];
      for (const si of [0, 1]) { const side = si ? 1 : -1, bar = si ? T.br : T.bl, D = new Float32Array(N), B = new Float32Array(N);
        for (let i = 0; i < N; i++) { const p = Pt(i, side * (w + 0.4), 0), q = Pt(i, side * (w + 3), 0), c = vrLC(q[0], q[2]); if (onBr[i] || inSR(p[0], p[2])) continue;
          D[i] = clamp([0.72, 1, 0.9, 0.42, 0.75, 0.6, 0.62, 0.68][c] * (0.6 + 0.9 * sstep(0.3, 0.72, P.n4(T.px[i] * 4 + si * 37, T.pz[i] * 4 + 11))), 0, 1); B[i] = c === 1 || c === 2 ? 0.84 : 1; }
        for (let i = 0; i < N; i++) { OO.forEach((o, k) => { const d = k > 2 ? Math.min(o, bar[i] - 0.06) : o; pos.push(...Pt(i, side * d, k > 2 ? vergeAt(i, side, d) + 0.012 : LY[k])); nor.push(0, 1, 0); uv.push((i * T.ds + si * 2.7) / 6, (si + clamp((o - OO[0]) / (OO[3] - OO[0]), 0.01, 0.99)) * 0.5); li.push(B[i], D[i]); });
          if (i < N - 1 && D[i] + D[i + 1] > 0.05) for (let k = 0; k < 3; k++) { const a = (si * N + i) * 4 + k, b = a + 4; ix[Math.floor(i / LS)].push(...(si ? [a, a + 1, b + 1, a, b + 1, b] : [a, b + 1, a + 1, a, b, b + 1])); } } }
      const at = { position: new THREE.Float32BufferAttribute(pos, 3), normal: new THREE.Float32BufferAttribute(nor, 3), uv: new THREE.Float32BufferAttribute(uv, 2), eLi: new THREE.Float32BufferAttribute(li, 2) };
      const g = new THREE.BufferGeometry(), cells = [], V = new THREE.Vector3(), all = new Uint32Array([].concat(...ix)), idx = new THREE.BufferAttribute(new Uint32Array(all.length), 1); let n = 0;
      for (const k in at) g.setAttribute(k, at[k]); g.setIndex(idx.setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0);
      for (const I of ix) { const bb = new THREE.Box3(); for (const v of I) bb.expandByPoint(V.set(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2])); const b = bb.getBoundingSphere(new THREE.Sphere()); if (I.length) cells.push({ s: n, n: I.length, c: b.center, r: b.radius }); n += I.length; }
      const m = new THREE.Mesh(g, eListMat(RL)); m.name = 'ella-list'; m.receiveShadow = true; m.userData.noAO = m.userData.rob = m.userData.noVz = true; m.matrixAutoUpdate = false; m.frustumCulled = false; root.add(m);
      eBlizu(out, 8, (v, vis) => { let k = 0; for (const e of cells) { const d = e.c.distanceTo(v); if (d - e.r < RL + 8 && vis(e.c, e.r, d)) { idx.array.set(all.subarray(e.s, e.s + e.n), k); k += e.n; } } g.setDrawRange(0, k); idx.updateRange.count = k; idx.needsUpdate = true; }); }
    // NIZKA: js/telefon-spoj.js joins the still meshes of one name within 600 m, and where the road winds back beside itself such a piece also draws what the
    // camera does not see (80 of 190 thousand vertices in the hairpins): with a name of their own per square of SQ m the pieces stay short
    if (!(LOD.tier > 0)) { const SQ = 450, c = new THREE.Vector3(); scene.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || (m.name && m.name !== 'ella-breg') || Object.keys(m.userData).length) return; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      c.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrix); m.name += ' ' + Math.floor(c.x / SQ) + ',' + Math.floor(c.z / SQ); }); }
    out.stats = { trees: nTrees - nOver, shrubs: nShrubs, tea: nTea, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), walls: nWall, water: nWater,
      culverts: culv.length, bridges: P.gul.length, stops: nStops, stalls: nStalls, crops: nCrop, views: views.length, parks: parks.length, lanes: nLane, steps: nStep, footbridges: nFoot, zebras: nCross, banks: Math.round(nBank[0] + nBank[1]), tufts: nBil[0], ferns: nBil[1], rocks: nRock, boulders: nBalv, rockAir, growth: nPod, far: !!FAR };   // (read by the tests)
    if (SC) Object.assign(out.stats, { stranske: SC.n, stebricki: nStb });
    return out;
  }

  World.keep('VR', 'ella');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.ella = (scene, tex, opts) => buildElla(scene, tex, opts);
})();
