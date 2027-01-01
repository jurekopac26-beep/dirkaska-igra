/* =========================================================================
   WORLD — Dadès (theme 'dades'): its own builder (World.ext.dades). What it uses of World comes from World.api: the helpers bound here once,
   the state that changes as API.<name>, the track being built and its theme (LOD, T) copied in at each build. Built on Vršič's corridor (vrPrep
   and Los Caracoles' terrain helpers caH / caGround read the same forms: def.dem, def.lc), as Rio do Rastro; the walls between the legs of the
   hairpins as the shared world of the passes builds them (js/world-prelaz.js: copied here, that file is not changed for this road).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, caCar, caGH, caGround, caSlope, caTileOn, clamp, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl,
    ico, lerp, ouCutMat, pkGroundMat, propFloorTable, rng, roadsideProps, rock, rpHash, sstep, valueNoise2, vary, vrDist, vrFar, vrLC,
    vrLCf, vrNear, vrPrep, parkOn
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ================= DADÈS (theme 'dades') =================
     The valley of the Dadès in the High Atlas (Morocco, road R704): from the valley floor up the famous stack of four hairpins to the saddle above
     them and down into the gorge to the river, on a clear, dry afternoon. A look of its own: the ground (dCol: the stony steppe in ochre and tan,
     the red and purple-brown conglomerate in bands on the steep faces; dGroundMat: rubble on the slopes, cracked beds of rock where they steepen),
     outcrops of layered rock, dry shrubs and tufts of grass, the river (def.river: murky green water between pale gravel banks where the valley
     floor meets it, hidden in its slot under the road's ledge) with its green strip of fields and trees (dTreeGeo: poplars, walnuts, almonds, a few
     palms, tamarisks on the banks), the walls holding the legs of the hairpins (masonry on bedded rock, their ends buried in the bank), the low
     stone parapets with a pale coping on the drops and round the bends (PAINT: red and white blocks instead; which of the two is still open), the
     dusty edge of the asphalt, the chevrons, the viewpoints (def.views) and the flat-roofed buildings of rammed earth at the top of the hairpins
     (def.bld: laid in lifts, a parapet with stepped corners, the big one a kasbah with four towers; generic: no names or signs of any hotel or
     café), the land beyond the corridor (irFar: the red ridges round the valley). Only geographic names on the boards. */
  const DCOL = [0, 0, 0];
  let RV = null;   // the river (def.river, prepared at each build): { x, z, lv, n, H: hash of its segments by RVC m cells }
  const RVC = 24, RVN = { d: 1e9, lv: 0, k: -1 };
  function rivNear(x, z) {   // the nearest point of the river within ~RVC m: its distance and water level (relative to the start line), or d 1e9
    RVN.d = 1e9; RVN.k = -1; if (!RV) return RVN;
    const L = RV.H.get(Math.floor(x / RVC) * 65536 + Math.floor(z / RVC)); if (!L) return RVN;
    for (let q = 0; q < L.length; q++) { const k = L[q], ax = RV.x[k], az = RV.z[k], bx = RV.x[k + 1], bz = RV.z[k + 1], ux = bx - ax, uz = bz - az, ll = ux * ux + uz * uz || 1;
      const t = clamp(((x - ax) * ux + (z - az) * uz) / ll, 0, 1), dx = x - ax - ux * t, dz = z - az - uz * t, d = Math.sqrt(dx * dx + dz * dz);
      if (d < RVN.d) { RVN.d = d; RVN.lv = RV.lv[k] + (RV.lv[k + 1] - RV.lv[k]) * t; RVN.k = k; } }
    return RVN;
  }
  function oasis(x, z, h) {   // how much of the river's green strip is at (x, z): near the river and low above its water
    const r = rivNear(x, z); if (r.k < 0) return 0;
    return sstep(26, 8, r.d) * sstep(7, 2.5, h - r.lv) * 0.55 + sstep(70, 22, r.d) * sstep(5, 1.5, h - r.lv) * 0.6;
  }
  function dCol(x, z, h, ny, dd) {   // ground colour (times the grey grit map): the stony steppe (lc 0) in ochre and tan with darker gravel patches, the
    // bare ground and rock (lc 4) redder, the shrubs (lc 2) olive-grey, the trees and fields (lc 1, 6) and the river's strip green, the yards (lc 3);
    // on the steep faces the conglomerate's red and purple-brown bands with paler layers; a trodden reddish verge
    const P = API.VR, A = h + P.D.base, f = P.n4(x, z), q = P.c2(x, z), m = P.c1(x, z);
    let R = 0.66, G = 0.52, B = 0.38;
    const gv = sstep(0.55, 0.8, q) * 0.5; R = lerp(R, 0.52, gv); G = lerp(G, 0.43, gv); B = lerp(B, 0.34, gv);   // (the darker gravel of the steppe)
    const rd = Math.max(vrLCf(x, z, 4), sstep(0.62, 0.86, m) * 0.6); R = lerp(R, 0.66, rd); G = lerp(G, 0.43, rd); B = lerp(B, 0.32, rd);
    const sh = vrLCf(x, z, 2) * 0.6; R = lerp(R, 0.47, sh); G = lerp(G, 0.45, sh); B = lerp(B, 0.32, sh);
    const se = vrLCf(x, z, 3) * 0.5; R = lerp(R, 0.7, se); G = lerp(G, 0.58, se); B = lerp(B, 0.45, se);
    const gr = Math.min(1, Math.max(vrLCf(x, z, 1) * 0.8, vrLCf(x, z, 6) * 0.9, oasis(x, z, h))), fl = sstep(0.4, 0.75, P.c5(x * 1.6, z * 1.6));
    R = lerp(R, lerp(0.3, 0.46, fl), gr); G = lerp(G, lerp(0.38, 0.48, fl), gr); B = lerp(B, lerp(0.17, 0.22, fl), gr);   // (the fields: fresh green and stubble)
    if (gr > 0.05) { const r = rivNear(x, z), gb = r.k < 0 ? 0 : sstep(10.5, 6, r.d + (f - 0.5) * 5) * sstep(3, 1.2, h - r.lv) * 0.92;   // (the river's bed: pale gravel along the water, the green begins behind it)
      R = lerp(R, 0.66, gb); G = lerp(G, 0.57, gb); B = lerp(B, 0.45, gb); }
    R += (f - 0.5) * 0.09; G += (f - 0.5) * 0.075; B += (f - 0.5) * 0.06;
    const st = sstep(0.68, 0.42, ny) * (1 - 0.8 * gr);
    if (st > 0) { const band = 0.5 + 0.5 * Math.sin(A / 4.5 + P.c2(x * 0.4, z * 0.4) * 6), pale = 0.5 * sstep(0.62, 0.9, band), pur = sstep(0.55, 0.8, P.c3(x, z)), k = 0.93 + 0.08 * band;
      const rr = lerp(lerp(0.6, 0.54, pur), 0.74, pale) * k, rg = lerp(lerp(0.395, 0.37, pur), 0.6, pale) * k, rb = lerp(lerp(0.27, 0.28, pur), 0.46, pale) * k;
      R = lerp(R, rr, st); G = lerp(G, rg, st); B = lerp(B, rb, st); }
    if (dd < 1.8) { const t = sstep(1.8, 0.2, dd) * 0.4; R = lerp(R, 0.64, t); G = lerp(G, 0.47, t); B = lerp(B, 0.36, t); }
    DCOL[0] = R; DCOL[1] = G; DCOL[2] = B; return DCOL;
  }
  function dGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (as caGCol, coloured by dCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const nx = -(caGH(ii + 1, jj) - caGH(ii - 1, jj)) / (2 * VRC), nz = -(caGH(ii, jj + 1) - caGH(ii, jj - 1)) / (2 * VRC), l = Math.hypot(nx, 1, nz), c = dCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / l, G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function dTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by dCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = caGH(i, j);
      let nx = -(caGH(i + st, j) - caGH(i - st, j)) / (2 * VRC * st), nz = -(caGH(i, j + st) - caGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = dCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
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
  function dFarCol(A, sl, q) {   // the land beyond the corridor (irFar): ochre steppe low down, the red and purple-brown rock of the ridges, greyer limestone up high
    const rk = Math.min(1, sstep(0.45, 0.9, sl) * 0.9 + sstep(2300, 2700, A) * 0.4), gy = sstep(2400, 2900, A) * 0.7, gr = sstep(1700, 1640, A) * 0.35;
    let c = [0.66 + q * 0.05, 0.52 + q * 0.04, 0.39 + q * 0.03];
    c = [lerp(c[0], 0.58, rk), lerp(c[1], 0.39, rk), lerp(c[2], 0.3, rk)];
    c = [lerp(c[0], 0.6, gy), lerp(c[1], 0.56, gy), lerp(c[2], 0.52, gy)];
    return [lerp(c[0], 0.36, gr), lerp(c[1], 0.42, gr), lerp(c[2], 0.22, gr)];   // (the river's green strip in the valley bottoms)
  }
  let dGT = null;
  function dGTex() {   // the ground's two pictures (512 x 512, periodic; RGBA: tone, the relief's slope along both axes, the patches or the beds' hardness): the slopes' rubble seen from above (6 m) and the faces' bedded rock (12 m)
    if (dGT) return dGT;
    const S = 512, M = S - 1, R = rng(4781), fld = () => new Float32Array(S * S);
    const vn = (n, w = n) => { const g = Array.from({ length: n * w }, () => R()); return (x, y) => { const a = x * n / S, b = y * w / S, i = Math.floor(a), j = Math.floor(b), u = sstep(0, 1, a - i), v = sstep(0, 1, b - j), q = (e, f) => g[((j + f) % w) * n + (i + e) % n]; return lerp(lerp(q(0, 0), q(1, 0), u), lerp(q(0, 1), q(1, 1), u), v); }; };
    const pic = (H, C, Q, k) => { const d = new Uint8Array(S * S * 4), by = (v) => Math.round(clamp(v, 0, 255));
      for (let y = 0, o = 0; y < S; y++) for (let x = 0, r = y * S, u = ((y - 1) & M) * S, w = ((y + 1) & M) * S; x < S; x++, o += 4) { d[o] = by(C[r + x] * 255); d[o + 1] = by(128 + (H[r + ((x - 1) & M)] - H[r + ((x + 1) & M)]) * k); d[o + 2] = by(128 + (H[u + x] - H[w + x]) * k); d[o + 3] = by(Q[r + x] * 255); }
      const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    let H = fld(), C = fld(), Q = fld(); const n6 = vn(6), n20 = vn(20), n70 = vn(70);
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { const a = n6(x, y), b = n20(x, y), c = n70(x, y); C[i] = 0.42 + 0.16 * (a - 0.5) + 0.16 * (b - 0.5) + 0.2 * (c - 0.5) + 0.12 * (R() - 0.5); H[i] = 3 * b + 2.4 * c + R() * 0.7; Q[i] = clamp(0.5 + 1.1 * (a - 0.5) + 0.5 * (b - 0.5), 0, 1); }
    for (let k = 0; k < 2400; k++) {   // the stones, 5-60 cm, angular, each with its own tone and its top tilted its own way, dark where they lie on the ground
      const r = 1.5 + 22 * Math.pow(R(), 9), cx = R() * S, cy = R() * S, n = 5 + Math.floor(R() * 3), a0 = R() * TAU, e = [], tx = (R() - 0.5) * 0.5, ty = (R() - 0.5) * 0.5, v = 0.38 + 0.36 * R(), hs = 1.5 + r * 0.32, w = Math.ceil(r * 1.4);
      for (let q = 0; q < n; q++) { const a = a0 + (q + (R() - 0.5) * 0.5) * TAU / n, l = r * (0.7 + 0.35 * R()); e.push(Math.cos(a) / l, Math.sin(a) / l); }
      for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++) { let d = 0; for (let q = 0; q < e.length; q += 2) d = Math.max(d, dx * e[q] + dy * e[q + 1]); if (d > 1.32) continue;
        const i = ((Math.round(cy) + dy) & M) * S + ((Math.round(cx) + dx) & M); if (d > 1) { C[i] *= 0.6 + 0.4 * (d - 1) / 0.32; continue; }
        H[i] = hs * Math.min(1, (1 - d) * 2.4) + dx * tx + dy * ty; C[i] = v + 0.07 * (R() - 0.5) + 0.08 * (n70(cx + dx & M, cy + dy & M) - 0.5); } }
    const g = pic(H, C, Q, 22);
    H = fld(); C = fld(); Q = fld(); const m9 = vn(9), m30 = vn(30), m110 = vn(110), fin = vn(7, 84), fin2 = vn(16, 170), bed = [], at = new Int16Array(S);
    for (let y = 0; y < S;) { let h = Math.round(8 + 74 * Math.pow(R(), 1.5)); if (S - y - h < 9) h = S - y; const hd = R() < 0.6 ? 0.6 + 0.4 * R() : 0.3 * R(), n = Math.max(2, Math.round(S / (h * (0.9 + 1.6 * R()) + 26))), cr = [];
      for (let q = 0; q < n; q++) cr.push((q + (R() - 0.5) * 0.85) * S / n); bed.push({ y, h, hd, v: 0.36 + 0.2 * R() + 0.1 * hd, cr, n, t: cr.map(() => [(R() - 0.5) * 0.16, (R() - 0.5) * 0.2, R() < 0.24 ? -7 - 5 * R() : 5 * R(), (R() - 0.5) * 0.9, R() < 0.4 ? 0.2 : 0.5 + 0.5 * R()]) }); at.fill(bed.length - 1, y, y + h); y += h; }
    const p1 = R() * TAU, p2 = R() * TAU, p3 = R() * TAU;
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {   // (the beds lie one on another, the hard ones cracked, blocks fallen out of them, and standing out; the soft ones set back under them in shadow)
      const e = m30(x, y) - 0.5, c = m110(x, y) - 0.5, un = 8 * Math.sin(x / S * TAU + p1) + 4 * Math.sin(3 * x / S * TAU + p2) + 2 * Math.sin(8 * x / S * TAU + p3) + 12 * e + 5 * c, yy = (Math.round(y + un) + S) & M, b = bed[at[yy]], up = bed[(at[yy] + 1) % bed.length], f = yy - b.y, tp = b.h - f;
      let k = Math.floor(x / S * b.n); k = (k + b.n) % b.n; const sl = b.t[k][3] * (f - b.h / 2) + 26 * e + 8 * c, xx = (x + sl + S) % S; k = Math.floor(xx / S * b.n); if (xx < b.cr[k]) k--; else if (k + 1 < b.n && xx >= b.cr[k + 1]) k++;
      const j = (k + b.n) % b.n, c0 = b.cr[j] - (k < 0 ? S : 0), c1 = k + 1 < b.n ? b.cr[k + 1] : b.cr[0] + S, t = b.t[j], hard = b.hd > 0.5, cr = hard ? Math.max(t[4] * clamp(1 - (xx - c0) / 3, 0, 1), b.t[(j + 1) % b.n][4] * clamp(1 - (c1 - xx) / 2.4, 0, 1)) : 0;
      const ed = Math.min(1, f / (4 + 6 * (e + 0.5)), tp / (5 + 7 * (c + 0.5))), st = fin(x, y) - 0.5, su = fin2(x, y) - 0.5, a = m9(x, y), sh = up.hd - b.hd > 0.25 ? clamp(1 - tp / (5 + 13 * (up.hd - b.hd)), 0, 1) : 0;
      H[i] = 15 * b.hd * (0.3 + 0.7 * ed) + (hard ? t[2] + (xx - c0) * t[1] * 0.3 : 0) - 7 * cr + 9 * e + 7 * c + 9 * st + 4 * su + R() * 0.6;
      C[i] = (b.v + (hard ? t[0] : 0) + 0.2 * (a - 0.5) + 0.2 * st + 0.12 * su + 0.14 * c + 0.07 * (R() - 0.5)) * (1 - 0.5 * sh) * (1 - 0.45 * cr); Q[i] = clamp(b.hd + 0.5 * (a - 0.5), 0, 1); }
    return (dGT = [g, pic(H, C, Q, 9)]);
  }
  function dGroundMat(edge) {   // the shared terrain's material (js/world-pikes.js, untouched) with the gorge's own ground instead of its grit: reddish rubble on the slopes, the bedded rock coming out of it where they steepen (its beds at the walls' dip), both lit from the sun's side; the oasis without stones
    const m = pkGroundMat(), lo = LOD.tier === 0, key = m.customProgramCacheKey(), prev = m.onBeforeCompile, t = dGTex();
    const own = `
  { vec3 dP = vec3( vUv.x * 10.0, vPkY, - vUv.y * 10.0 ), dN = normalize( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ), dL = vec3( 0.5, 0.7, 0.5 );
    #if NUM_DIR_LIGHTS > 0
      dL = normalize( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz );
    #endif
    float gn = smoothstep( - 0.05, 0.03, vColor.g - vColor.r ), kx = step( 0.5, dN.x * dN.x / max( dN.x * dN.x + dN.z * dN.z, 1e-4 ) );
    vec2 q = vec2( mix( dP.x, dP.z, kx ), dP.y + dot( dP.xz, vec2( 0.0374, 0.0252 ) ) );
    vec4 a = texture2D( dgR, dP.xz / 6.0 ), s = texture2D( dgS, q / 12.0 );
    ${lo ? 'vec4 b = vec4( 0.42, 0.5, 0.5, 0.5 ), c = vec4( 0.45, 0.5, 0.5, 0.5 );' : 'vec4 b = texture2D( dgR, dP.zx / 29.0 + 0.37 ), c = texture2D( dgS, q / 43.0 + 0.19 );'}
    ${edge ? `vec4 d = texture2D( dgR, dP.zx / 1.9 + 0.21 ); if ( vSteep - 3.0 > 0.06 + 0.5 * a.a + 0.5 * d.r ) discard;
    float w0 = clamp( vSteep - 1.0, 0.0, 1.0 ), pk = smoothstep( 0.15, 0.7, w0 + ( a.a - 0.45 ) * 0.6 * min( 1.0, 4.0 * w0 * ( 1.0 - w0 ) ) );` : ''}
    float k = smoothstep( 0.9, 0.7, dN.y + ( b.a - 0.5 ) * 0.22 ) * ( 1.0 - gn ); k = smoothstep( 0.34, 0.66, k + ( mix( s.a, c.a, 0.4 ) - 0.5 ) * 0.5 );
    vec3 g = mix( ( 0.42 + 1.4 * a.r ) * ( 0.7 + 0.72 * b.r ) * mix( vec3( 1.07, 0.95, 0.88 ), vec3( 0.95, 1.02, 1.08 ), a.a ), vec3( 0.66 + 0.5 * a.r + 0.3 * b.r ), gn );
    float fs = smoothstep( 0.46, 0.68, b.a + ( a.a - 0.5 ) * 0.35 ) * ( 1.0 - gn ); g = mix( g, vec3( 0.9 + 0.3 * a.r + 0.06 * b.r ), fs * 0.72 );
    vec3 f = ( 0.34 + 1.56 * s.r ) * ( 0.6 + 0.95 * c.r ) * mix( vec3( 1.06, 0.93, 0.86 ), vec3( 1.0, 1.01, 1.02 ), s.a );
    ${edge ? 'g = mix( g, vec3( 0.62 + 0.3 * a.r + 0.52 * d.r ), pk ); k *= 1.0 - pk;' : ''}
    diffuseColor.rgb *= vColor * mix( g, f, k );
    vec2 ra = ( a.gb - 0.5 ) * 2.0 * ( 1.0 - 0.7 * fs ) + ( b.gb - 0.5 ) * 0.9, rs = ( s.gb - 0.5 ) * 2.0 + ( c.gb - 0.5 ) * 1.1;
    ${edge ? 'ra = mix( ra, ( d.gb - 0.5 ) * 1.2, pk );' : ''}
    pkE = mix( dot( ra, dL.xz ) * ( 1.0 - 0.85 * gn ), dot( rs, vec2( mix( dL.x, dL.z, kx ), dL.y ) ), k ) * 0.95; }
`;
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.uniforms.dgR = { value: t[0] }; sh.uniforms.dgS = { value: t[1] };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D dgR, dgS;').replace('#include <color_fragment>', own);
      const mean = /\* mix\( 1\.0, (0\.\d+), pkSc \)/.exec(sh.fragmentShader);   // (the shared grit's own reads off, its mean kept: as js/world-balea.js)
      if (mean) sh.fragmentShader = sh.fragmentShader.replace(/#ifdef USE_MAP\n  vec4 pkT = /, '\tdiffuseColor.rgb *= ' + mean[1] + ';\n#if 0\n  vec4 pkT = '); };
    m.customProgramCacheKey = () => key + '|dades' + (lo ? 'lo' : '') + (edge ? 'E' : ''); return m;
  }
  let dWT = null;
  function dWTex() {   // the walls' texture, 9.2 x 9.2 m, running on along the wall (the vertex colours give the hue): its upper half coursed masonry with a coping, joints and weep holes, its lower half bedded limestone with cracks
    if (dWT) return dWT;
    const S = 1024, H = S / 2, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(4771);
    const tone = (v, w) => 'rgb(' + [1 + w, 1, 1 - w].map(q => Math.round(255 * clamp(v * q, 0, 1))).join(',') + ')';
    x.fillStyle = tone(0.6, 0.04); x.fillRect(0, 0, S, H);
    for (let y = 0, n = 0; y < H - 6; n++) {   // the courses, each of its own height, the stones of random length
      let h = n ? 25 + R() * 19 : 30; if (H - y - h < 24) h = H - y; const o = R() * S;
      for (let q = 0; q < S - 1;) { let wd = n ? 34 + R() * R() * 84 : 205; if (S - q - wd < 34) wd = S - q; const v = n ? 0.74 + 0.24 * R() : 0.95, wm = (R() - 0.4) * 0.1, a = R() * 3, b = R() * 3;
        for (const d of [o, o - S]) { const x0 = q + d + 1.5, x1 = q + d + wd - 1.5; if (x1 < 0 || x0 > S) continue;
          x.fillStyle = tone(v, wm); x.beginPath(); x.moveTo(x0 + a, y + 1.5); x.lineTo(x1, y + 1.5 + b); x.lineTo(x1 - b, y + h - 1.5); x.lineTo(x0, y + h - 1.5 - a); x.closePath(); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(x0 + 3, y + 3, x1 - x0 - 6, 2); x.fillStyle = 'rgba(30,18,8,0.24)'; x.fillRect(x0 + 2, y + h - 5, x1 - x0 - 5, 3); }
        q += wd; }
      y += h; }
    for (let q = 60; q < S; q += 190 + R() * 70) for (const y of [150, 330]) { const px = q + R() * 50, py = y + R() * 20; x.fillStyle = 'rgba(60,42,26,0.16)'; x.fillRect(px - 2, py + 8, 10, 50 + R() * 50); x.fillStyle = 'rgba(24,16,10,0.85)'; x.fillRect(px, py, 7, 9); }
    x.save(); x.beginPath(); x.rect(0, H, S, H); x.clip(); x.fillStyle = tone(0.84, 0.03); x.fillRect(0, H, S, H);
    for (let y = H - 8; y < S;) { const p = [R(), R(), R()].map(v => v * TAU), k = [1 + Math.floor(R() * 3), 4 + Math.floor(R() * 5), 12 + Math.floor(R() * 14)], f = (q) => y + 5 * Math.sin(q / S * TAU * k[0] + p[0]) + 3 * Math.sin(q / S * TAU * k[1] + p[1]) + 1.8 * Math.sin(q / S * TAU * k[2] + p[2]);
      const line = (d) => { x.beginPath(); for (let q = 0; q <= S; q += 8) x[q ? 'lineTo' : 'moveTo'](q, f(q) + d); };   // (thin beds, each of its own tone, a shadow line under the one above, light on its upper edge)
      line(0); x.lineTo(S, S); x.lineTo(0, S); x.closePath(); x.fillStyle = tone(0.68 + 0.3 * R(), (R() - 0.35) * 0.14); x.fill();
      x.strokeStyle = 'rgba(40,24,14,0.55)'; x.lineWidth = 1.5 + R() * 3.5; line(1); x.stroke(); x.strokeStyle = 'rgba(255,244,226,0.3)'; x.lineWidth = 2; line(5); x.stroke();
      y += 10 + R() * 44; }
    for (let q = 0; q < 120; q++) { let px = 14 + R() * (S - 28), py = H + R() * (H - 20); x.strokeStyle = 'rgba(38,24,14,' + (0.25 + 0.35 * R()).toFixed(2) + ')'; x.lineWidth = 1 + R() * 2; x.beginPath(); x.moveTo(px, py); for (let e = 2 + Math.floor(R() * 4); e > 0; e--) { px += (R() - 0.5) * 12; py += 7 + R() * 15; x.lineTo(px, py); } x.stroke(); }
    x.restore();
    for (let q = 0; q < 5200; q++) { x.fillStyle = R() < 0.5 ? 'rgba(255,246,230,0.09)' : 'rgba(40,24,12,0.1)'; x.fillRect(R() * S, R() * S, 1 + R() * 5, 1 + R() * 3); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (dWT = t);
  }
  let dATex = null, dAKey = '', dA2Tex = null;   // (the board atlases, made once and reused by every build of the road)
  function dAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): DÉPART (the start), ARRIVÉE (the finish), CP1-CP4 with the altitude, the gorge's board, the race's banner
    const key = cps.join('|') + '|' + finA; if (dATex && dAKey === key) return dATex;
    if (dATex) dATex.dispose(); dAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('DÉPART', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(262, 142, 500, 100); txt('ARRIVÉE', 512, 196, 92, '#111', 470);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#a3241c'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#7a3a22'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#f1e2c6'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt('GORGES DU DADÈS', 512, 812, 58, '#f6ead2', 900); txt(finA, 512, 862, 46, '#f6ead2', 900);
    x.fillStyle = '#a3241c'; x.fillRect(0, 896, 1024, 128); x.fillStyle = '#2f7a3e'; x.fillRect(0, 956, 1024, 8);
    txt('VALLÉE DU DADÈS', 512, 930, 52, '#fff', 980); txt('R704 · 4 VIRAGES', 512, 994, 44, '#ffd23a', 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (dATex = t);
  }
  const D_BOARDS = [['GORGES DU DADÈS', '#1d4f9a'], ['MSEMRIR', '#1d4f9a'], ['BOUMALNE DADÈS', '#1d4f9a'], ['POINT DE VUE', '#6b4a22'], ['VIRAGES DANGEREUX', '#f2f0ea'], ['RALENTIR', '#f2f0ea'], ['VALLÉE DU DADÈS', '#6b4a22'], ['TINGHIR', '#1d4f9a']];
  function dAtlas2() {   // the small signs: cells 30-31 the chevrons (white on red, pointing the way the road turns); rows 4-7, the place boards (two a row, 512 x 128)
    if (dA2Tex) return dA2Tex;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    for (const [k, dir] of [[30, 1], [31, -1]]) {
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#c8261c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f5f0';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); } }
    D_BOARDS.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, warn = bg === '#f2f0ea';
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = warn ? '#c8261c' : '#f2f2ee'; x.lineWidth = warn ? 12 : 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      txt(n, x0 + 256, y0 + 66, 52, warn ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (dA2Tex = t);
  }
  function dTreeGeo(kind) {   // unit plants (height 1; the instances scale and tint them): 0 a poplar (a tall narrow column of a crown on a pale trunk),
    // 1 a walnut (a broad round crown of three clumps), 2 a date palm (a ringed trunk, a crown of arching fronds), 3 a shrub of the steppe (a cushion
    // of thin dry stems), 6 a tuft of it (dry grass, wormwood); both in the instance's colour (hueS), 4 an almond or a fig (a small open crown), 5 a tamarisk on the river's banks (a feathery grey-green clump)
    const g = new GB(), R = rng(960 + kind), rs = API.ROCK_SMOOTH, frond = (cx, cy, cz, a, L, lift, droop, w, col, tip) => {
      const ux = Math.cos(a), uz = Math.sin(a), px = -uz * w, pz = ux * w, m = [cx + ux * L * 0.55, cy + lift, cz + uz * L * 0.55], e = [cx + ux * L, cy + lift - droop, cz + uz * L];
      const b = [cx, cy, cz], l1 = [m[0] + px, m[1], m[2] + pz], r1 = [m[0] - px, m[1], m[2] - pz], up = [cx, cy + 1, cz], dn = [cx, cy - 1, cz];
      g.triO(b, l1, m, col, dn, col, col); g.triO(b, m, l1, col, up, col, col); g.triO(b, m, r1, col, dn, col, col); g.triO(b, r1, m, col, up, col, col);
      g.triO(l1, e, m, col, dn, tip, col); g.triO(l1, m, e, col, up, col, tip); g.triO(m, e, r1, col, dn, tip, col); g.triO(m, r1, e, col, up, col, tip); };
    const nrm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const stems = (n, low, r0, w, foot, tip) => {   // stems and leaves from the plant's middle outwards over half a ball, one triangle each, seen from both sides and lit as the ground (low: how far down the lowest lie)
      for (let k = 0; k < n; k++) { const t = k * 2.39996 + R() * 0.7, e = 1 - low * (k + 0.5) / n, c = Math.sqrt(1 - e * e), ct = Math.cos(t), st = Math.sin(t), l = 0.5 * (0.78 + 0.44 * R()), p = R() * TAU, v = w * (0.7 + 0.6 * R()), q = 0.8 + 0.4 * R(), N = nrm(ct * c * 0.9, 1, st * c * 0.9);
        const P = (f, o) => { const u = Math.cos(p) * o, z = Math.sin(p) * o; return [ct * c * l * f - st * u - e * ct * z, (e * l * f + c * z) * 2, st * c * l * f + ct * u - e * st * z]; };
        g.tri(P(r0, v), P(r0, -v), P(1, 0), foot, foot, tip.map(a => a * q)); for (let j = 0; j < 9; j++) g.N[g.N.length - 9 + j] = N[j % 3]; } };
    if (kind === 0) {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.022, 0.3, 4, [0.72, 0.7, 0.62], null, 0.016);
      ico(g, 0, 0.6, 0, 0.13, 3.4, [0.3, 0.42, 0.16], R, 0.25); ico(g, 0.03, 0.78, 0.02, 0.1, 2.4, [0.36, 0.48, 0.19], R, 0.3);
    } else if (kind === 1) {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.05, 0.42, 5, [0.42, 0.36, 0.3], null, 0.035);
      const cs = [[0.26, 0.38, 0.14], [0.3, 0.42, 0.16], [0.23, 0.34, 0.13]];
      ico(g, 0, 0.64, 0, 0.36, 0.62, cs[0], R, 0.3); ico(g, 0.24, 0.56, 0.12, 0.26, 0.7, cs[1], R, 0.32); ico(g, -0.22, 0.57, -0.14, 0.27, 0.7, cs[2], R, 0.32);
    } else if (kind === 2) {
      API.ROCK_SMOOTH = false; cyl(g, 0, -0.02, 0, 0.032, 0.84, 5, [0.5, 0.42, 0.32], null, 0.026);
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + R() * 0.4; frond(0, 0.86, 0, a, 0.4 + R() * 0.1, 0.06, 0.24, 0.045, k % 2 ? [0.3, 0.4, 0.18] : [0.36, 0.44, 0.2], [0.5, 0.5, 0.3]); }
    } else if (kind === 3) {
      const M = 6, D = [0.5, 0.48, 0.43], C = [0.74, 0.72, 0.67], at = (k) => { const t = k / M * TAU, r = 0.33 + 0.07 * Math.sin(k * 2.3); return [Math.cos(t) * r, -0.15, Math.sin(t) * r]; }, n = (p) => nrm(p[0] * 2.4, 0.7, p[2] * 2.4);
      for (let k = 0; k < M; k++) { const a = at(k), b = at((k + 1) % M); g.triON([0, 0.66, 0], a, b, [0, 1, 0], n(a), n(b), [0, 0, 0], C, D, D); }
      stems(LOD.tier === 0 ? 16 : 28, 0.95, 0.5, 0.1, [0.8, 0.78, 0.72], [1.2, 1.18, 1.12]);
    } else if (kind === 6) {
      stems(10, 0.8, 0.06, 0.07, [0.6, 0.57, 0.52], [1.12, 1.1, 1.05]);
    } else if (kind === 4) {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.04, 0.45, 4, [0.4, 0.33, 0.27], null, 0.025);
      ico(g, 0, 0.66, 0, 0.36, 0.5, [0.38, 0.46, 0.2], R, 0.45); ico(g, 0.2, 0.6, -0.1, 0.22, 0.6, [0.42, 0.5, 0.24], R, 0.45);
    } else {
      API.ROCK_SMOOTH = true; const cs = [[0.4, 0.46, 0.3], [0.46, 0.5, 0.34], [0.36, 0.42, 0.27]];
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + R() * 0.5, d = k ? 0.28 : 0; ico(g, Math.cos(a) * d, 0.48 - d * 0.3, Math.sin(a) * d, 0.34, 1.2, cs[k % 3], R, 0.45); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // the knockable roadside posts: white with a red top
  function dProps(out, spots, prof) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }

  function dMarks(root) {   // the tyre marks (out.ownMarks: instead of js/world.js's tyreMarks, which drew dark pairs of bands almost without a break on a road as winding as this): on a mountain road only a faint pair or two over the last metres before the hard bends
    const N = T.N, v = T.speedProfile(16.5, 13, 85), R = rng(4761), cells = new Map(), lim = T.w - 0.7, falls = (i) => i >= 0 && i < N - 1 && v[i + 1] < v[i] - 0.005;
    const cell = (p) => { const k = Math.floor(p[0] / 256) + ',' + Math.floor(p[2] / 256); let g = cells.get(k); if (!g) cells.set(k, g = new GB(false, true)); return g; };
    const streak = (i0, n, off, a0) => { let prev = null;
      for (let k = 0; k <= n; k++) { const i = i0 + k; if (i < 1 || i > N - 2) { prev = null; continue; }
        const f = k / n, a = a0 * Math.min(1, f / 0.35, (1 - f) / 0.15) * (0.4 + 0.6 * f), o = clamp((T.gl || T.rl)[i] + off, -lim, lim), at = (q) => [T.px[i] + T.nx[i] * q, T.hy[i] + 0.03, T.pz[i] + T.nz[i] * q], l = at(o - 0.1), r = at(o + 0.1);
        if (prev && prev.a + a > 0.005) cell(l).quadUp(prev.l, prev.r, r, l, [[0.06, 0.06, 0.06, prev.a], [0.06, 0.06, 0.06, prev.a], [0.06, 0.06, 0.06, a], [0.06, 0.06, 0.06, a]]);
        prev = { l, r, a }; } };
    for (let i = 0; i < N - 1; i++) { if (!falls(i) || falls(i - 1)) continue;   // (the first sample of each run of falling pace)
      let j = i; while (falls(j)) j++;
      const nb = Math.min(j - i, Math.round(26 / T.ds)); if (v[i] - v[j] < 14 || nb < 6) continue;
      for (let c = 0, m = 1 + Math.floor(R() * 2); c < m; c++) { const lat = (R() - 0.5) * 0.7, s0 = Math.floor(R() * nb * 0.35), a = 0.07 + R() * 0.05; for (const q of [-0.72, 0.72]) streak(j - nb + s0, nb - s0, lat + q, a); } }
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    for (const g of cells.values()) { if (g.empty) continue; const m = new THREE.Mesh(g.geometry(), mat); m.name = 'tyremarks'; m.renderOrder = 1; m.matrixAutoUpdate = false; root.add(m); }
  }
  function buildDades(scene, tex, opts) {
    const R = rng(4711), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: [], ownMarks: true, dust: [0.66, 0.5, 0.38] };
    vrPrep();
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base;
    P.c1 = valueNoise2(911, 150); P.c2 = valueNoise2(912, 64); P.c3 = valueNoise2(913, 90); P.c4 = valueNoise2(914, 120); P.c5 = valueNoise2(915, 26);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the river (def.river: [x, z, level (dm above the start line), ...] downstream): its points and a hash of its segments
    RV = null;
    for (const p of def.river || []) {
      const n = p.length / 3; if (n < 2) continue; const x = new Float32Array(n), z = new Float32Array(n), lv = new Float32Array(n), H = new Map();
      for (let k = 0; k < n; k++) { x[k] = p[3 * k]; z[k] = p[3 * k + 1]; lv[k] = p[3 * k + 2] / 10; }
      for (let k = 0; k < n - 1; k++) { const a0 = Math.floor((Math.min(x[k], x[k + 1]) - RVC) / RVC), a1 = Math.floor((Math.max(x[k], x[k + 1]) + RVC) / RVC), b0 = Math.floor((Math.min(z[k], z[k + 1]) - RVC) / RVC), b1 = Math.floor((Math.max(z[k], z[k + 1]) + RVC) / RVC);
        for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const kk = a * 65536 + b; let L = H.get(kk); if (!L) H.set(kk, L = []); L.push(k); } }
      RV = { x, z, lv, n, H }; break;
    }
    // the buildings (def.bld: the hotels and cafés at the top of the hairpins, a house in the gorge): clear of the road and the river; the long ones
    // in two blocks
    const blds = [];
    for (const b of def.bld || []) {
      let [x, z, L, W, ang] = b; W = Math.min(W, 18); if (L < 4 || W < 4) continue;
      const parts = L > 40 ? [[-L / 4, L / 2 - 2], [L / 4, L / 2 - 2]] : [[0, L]];
      for (const [o, Lp] of parts) {
        const c = Math.cos(ang), s = Math.sin(ang), cx = x + c * o, cz = z + s * o;
        const clear = () => { for (const [u, v] of [[0, 0], [-Lp / 2, -W / 2], [Lp / 2, -W / 2], [Lp / 2, W / 2], [-Lp / 2, W / 2]]) { const px = cx + c * u - s * v, pz = cz + s * u + c * v, nn = vrNear(px, pz);
          if ((nn.i >= 0 && nn.dd < 2) || rivNear(px, pz).d < 12) return false; } return true; };
        if (clear()) blds.push({ x: cx, z: cz, L: Lp, W, ang });
      }
    }
    // the level plots: the viewpoints beside the road (def.views within ~25 m of it), the car parks (def.parks), the cars' park past the finish
    const views = [], parks = [];
    for (const [x, z] of def.views || []) { const n = vrNear(x, z); if (n.i < 0 || n.dd > 25) continue; const i = n.i, s = i * T.ds; if (s < sStart + 20 || s > sFin - 20) continue;
      const pad = { x, z, r: 6, b: 8, h: T.hy[i] - 0.15, i }; P.pads.push(pad); views.push(pad); }
    for (const [x, z, r] of def.parks || []) { const n = vrNear(x, z); if (n.i < 0 || n.dd > 30) continue; const i = n.i;
      const pad = { x, z, r: Math.max(5, Math.min(r, 14)), b: 10, h: T.hy[i] - 0.2, i }; P.pads.push(pad); parks.push(pad); }
    const padBeside = (s, r) => { const i = T.idx(s), gd = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * r, T.pz[i] + T.nz[i] * sd * r) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 14, h: T.hy[i] - 0.25, sd, i }; };
    const padF = padBeside(sFin + 60, 12); P.pads.push(padF);
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the trees and buildings between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (buildings, crowds, plots) for the plants and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    for (const p of views) exclPush(p.x, p.z, p.r + 2);
    for (const p of parks) exclPush(p.x, p.z, p.r + 2);
    exclPush(padF.x, padF.z, padF.r + 4);
    out.marks = {}; if (views.length) out.marks.view = [views[0].x, views[0].z];   // (where the landmarks stand: the tests look for them)

    /* ---- the retaining walls between the legs of the hairpins (as js/world-prelaz.js builds them): the game's road is wider than the real one
       (9 m against ~6 m), so where two legs lie close the lower one's barrier comes within a few metres of the upper one's and the climb between
       them falls in between: the terrain's 5 m grid could only draw that as a sheer face over jagged teeth. There a masonry wall stands under
       the upper verge's edge (bar + 0.42), leaning out over the rock it stands on, its foot on a level shelf at the lower leg's height; the terrain kept down to the
       shelf from under the upper verge out to the lower leg's barrier (API.caBank in caH). bk[si][i]: { p: [[offset, height above the road]
       top, foot], o1: where the shelf ends, hl: the lower leg's height } or null. The river's bed is carved by the same hook (dBank) ---- */
    const lean = (H) => H * lerp(0.1, 0.75, sstep(4, 8, H));
    const BKC = 24, BKH = new Map(), bk = [-1, 1].map((side, si) => { const a = new Array(N).fill(null);
      for (let i = 0; i < N; i++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], o0 = bar + 0.42, y = T.hy[i], at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
        const other = (o) => { const [x, z] = at(o), n = vrNear(x, z); return n.i >= 0 && Math.abs(n.i - i) * T.ds > 14 ? n : null; };   // (another leg there, or this bend's own other side)
        if (![1, 6, 12, 18].some(d => { const n = other(o0 + d); return n && n.dd < 3; })) continue;
        let oL = -1, hl = 0;   // (the first one reached, whatever its height: a face that looked past the leg beside the road for one farther down ran under it)
        for (let o = o0; o < o0 + 26; o += 0.5) { const n = other(o); if (n && n.dd < 0.5) { oL = o; hl = T.hy[n.i]; break; } }
        const H = y - hl; if (oL < 0 || H < 1.2 || H / Math.max(0.5, oL - o0) < 1.2) continue;
        const ob = Math.max(o0 + 0.2, Math.min(o0 + lean(H), oL - 1.6)); a[i] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1: oL + 0.4, oL, hl }; }
      for (let i = 1; i < N - 1; i++) if (a[i] && !a[i - 1] && !a[i + 1]) a[i] = null;
      const add = [], nE = 9;   // (past each end of a wall its face leans back more and more until it lies in the slope between the legs, as js/world-tatev.js's: no step into the terrain's 5 m grid, no open pit behind it)
      for (let i = 1; i < N - 1; i++) if (a[i]) for (const d of [-1, 1]) if (!a[i + d]) for (let e = 1; e <= nE; e++) { const j = i + d * e; if (j < 1 || j > N - 2 || a[j]) break;
        const bar = side > 0 ? T.br[j] : T.bl[j], o0 = bar + 0.42; let oL = -1, hl = 0;
        for (let o = o0 + 0.5; o < o0 + 26; o += 0.25) { const n = vrNear(T.px[j] + T.nx[j] * side * o, T.pz[j] + T.nz[j] * side * o); if (n.i >= 0 && Math.abs(n.i - j) * T.ds > 14 && n.dd < 0.5 && T.hy[n.i] < T.hy[j] - 0.6) { oL = o; hl = T.hy[n.i]; break; } }
        if (oL < 0) break; const H = T.hy[j] - hl, t = e / (nE + 1), ob = Math.max(o0 + 0.2, lerp(Math.min(o0 + lean(H), oL - 1.6), oL - 0.3, t));
        add.push([j, { p: [[o0, -0.08], [ob, -H - 0.45]], o1: oL + 0.4, oL, hl, ext: t }]); }
      for (const [j, b] of add) if (!a[j] || a[j].ext > b.ext) a[j] = b;
      const ft = a.map((b, i) => { if (!b) return 0; let sm = 0, m = 0; for (let d = -3; d <= 3; d++) { const q = a[i + d]; if (q) { sm += q.p[1][0] - q.p[0][0]; m++; } } const o0 = b.p[0][0]; return Math.max(o0 + 0.2, Math.min(o0 + sm / m, b.oL - (b.ext ? 0.3 : 1.2))); });   // (the foot's line smoothed along the wall)
      for (let it = 0, bad = true; bad && it < 60; it++) { bad = false;   // (and drawn in where it would fold back on itself on the inside of a bend)
        for (let i = 0; i < N - 1; i++) if (a[i] && a[i + 1] && (T.px[i + 1] + T.nx[i + 1] * side * ft[i + 1] - T.px[i] - T.nx[i] * side * ft[i]) * T.tx[i] + (T.pz[i + 1] + T.nz[i + 1] * side * ft[i + 1] - T.pz[i] - T.nz[i] * side * ft[i]) * T.tz[i] < 0.35)
          for (const q of [i, i + 1]) if (ft[q] > a[q].p[0][0] + 0.25) { ft[q] = Math.max(a[q].p[0][0] + 0.2, ft[q] - 0.4); bad = true; } }
      a.forEach((b, i) => { if (b) b.p[1][0] = ft[i]; });
      for (let i = 0; i < N; i++) if (a[i]) { const o0 = a[i].p[0][0];
        for (const o of [o0 - 6, o0, a[i].o1]) { const k = Math.floor((T.px[i] + T.nx[i] * side * o) / BKC) * 65536 + Math.floor((T.pz[i] + T.nz[i] * side * o) / BKC);
          for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const kk = k + da * 65536 + db; let Lq = BKH.get(kk); if (!Lq) BKH.set(kk, Lq = []); if (Lq[Lq.length - 1] !== si * N + i) Lq.push(si * N + i); } } }
      return a; });
    const dBank = (x, z, h) => {
      const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC));
      if (Lq) for (let q = 0; q < Lq.length; q++) { const si = Lq[q] >= N ? 1 : 0, i = Lq[q] - si * N, side = si ? 1 : -1, b = bk[si][i], dx = x - T.px[i], dz = z - T.pz[i];
        if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds * 0.75) continue;
        const o = (dx * T.nx[i] + dz * T.nz[i]) * side; if (o < b.p[0][0] - (b.ext ? 1.5 : 6) || o > b.o1) continue;
        if (b.ext) { const y = b.hl - 0.35 + (T.hy[i] - b.hl) * clamp(1 - (o - b.p[0][0]) / Math.max(0.1, b.p[1][0] - b.p[0][0]), 0, 1); if (y < h) h = y; continue; }   // (past the wall's end: the ground just under its leaning face)
        if (b.hl - 0.35 < h) h = b.hl - 0.35; }
      const r = rivNear(x, z);   // the river's bed: a shallow channel with gentle banks, where the valley floor lies near the water (not the slot under the ledge)
      if (r.k >= 0 && r.d < 22) { const t = r.lv - 0.6 + Math.max(0, r.d - 3.2) * 0.42; if (t < h && h - r.lv < 9) h = t; }
      return h; };
    API.caBank = { T, f: dBank };
    const onFace = (x, z) => {   // (is the point on a wall's rock, between its top and its foot: nothing grows or lies there)
      const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC)); if (!Lq) return false;
      for (let q = 0; q < Lq.length; q++) { const si = Lq[q] >= N ? 1 : 0, i = Lq[q] - si * N, b = bk[si][i], dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds) continue;
        const o = (dx * T.nx[i] + dz * T.nz[i]) * (si ? 1 : -1); if (o > b.p[0][0] - 1 && o < b.p[1][0] + 0.9) return true; }
      return false; };

    /* ---- terrain tiles; the river's water where its bed lies open (a ribbon on its level, flowing: dyn.water) ---- */
    let nFar = 0, nRiver = 0;
    const tMat = dGroundMat();
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(dTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
      }
      if (RV) {
        const wMat = API.waterMat(tex, { plain: true, vc: true, len: 0.5, amp: 0.55, refl: 0.3, land: 0.85, shal: 0, lap: 0.35 }), g = new GB(true), hw = 3.1;   // (silty water in its own colour: with the blue picture of water it was a sky-blue band)
        const wp = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); wp.needsUpdate = true; out.ownTex.push(wp);   // (made for this build: freed with the track)
        wMat.map = wp; wMat.userData.noCloud = true;   // (the animals, js/world-zivali.js, know a water by its having a picture: a white dot, so that no herd stands in the river, as in js/world-bikernieki.js)
        const wc = [[0.33, 0.41, 0.34], [0.38, 0.46, 0.38], [0.44, 0.51, 0.43]];
        for (let k = 0; k < RV.n - 1; k++) {
          const ax = RV.x[k], az = RV.z[k], bx = RV.x[k + 1], bz = RV.z[k + 1], d = vrDist((ax + bx) / 2, (az + bz) / 2); if (d > 380) continue;
          const ya = RV.lv[k] + 0.12, yb = RV.lv[k + 1] + 0.12; if (caGround(ax, az) > ya + 0.6 || caGround(bx, bz) > yb + 0.6) continue;
          const ux = bz - az, uz = -(bx - ax), ul = Math.hypot(ux, uz) || 1, px = ux / ul * hw, pz = uz / ul * hw, c0 = wc[k % 3], c1 = wc[(k + 1) % 3];
          g.quadUp([ax - px, ya, az - pz], [ax + px, ya, az + pz], [bx + px, yb, bz + pz], [bx - px, yb, bz - pz], [c0, c0, c1, c1], [[0, k * 0.6], [0.45, k * 0.6], [0.45, (k + 1) * 0.6], [0, (k + 1) * 0.6]]);
          nRiver++;
        }
        if (!g.empty) { const m = new THREE.Mesh(g.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); out.dyn.water = tex.water; }
      }
    }

    /* ---- the road: asphalt with white edge lines and a dashed white centre line (solid through the hairpins), a gravel shoulder, then the verge out to a ditch past the
       barrier line; where the ground falls far below, the stone retaining wall that holds the road (its face out over the drop); by a leg below,
       the wall's coping, then the bank (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), gMat = dGroundMat(1), wallG = [], vergeG = [], outG = [], rockG = (i, gv) => { const k = Math.floor(i / 60); return LOD.tier ? outG[k] || (outG[k] = new GB(true)) : gv; };   // (gMat: the verges, the terrain's own ground with gravel next to the asphalt; wallG: each chunk's masonry, the walls' and the parapets')
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const sw = 0.5;
    const dr = [new Array(N).fill(null), new Array(N).fill(null)];   // the walls over a drop without a leg below (as bk's): the rock leans out from under the masonry down to where it meets the ground
    const dropW = (i, side, o0, gAt) => { let o = o0 + 0.2;
      for (; o < o0 + 9; o += 0.25) { if (gAt(o) > -4 - Math.max(0, o - o0 - 0.4) / 0.4) break; const q = vrNear(T.px[i] + T.nx[i] * side * (o + 0.5), T.pz[i] + T.nz[i] * side * (o + 0.5)); if (q.i >= 0 && Math.abs(q.i - i) * T.ds > 14 && q.dd < 1.2) break; }
      return { p: [[o0, -0.08], [o, Math.min(-2.7, gAt(o) - 0.5)]], drop: true }; };
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      const y = T.hy[i], gAt = (o) => { const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (bk[side > 0 ? 1 : 0][i]) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, -0.08], [bar + 0.42, -0.08], [bar + 0.42, -0.08]];   // (a bank down to the leg below: the wall's coping, then the bank)
      if (gAt(bar + 0.45) < -2.6) { dr[side > 0 ? 1 : 0][i] = dropW(i, side, bar + 0.42, gAt); return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, -0.08], [bar + 0.42, -0.08], [bar + 0.42, -0.08]]; }   // (a wall over a drop: the same coping)
      const s3 = lift(bar + 0.72, -0.16), h5 = gAt(bar + 2.3) + 0.03, s4 = lift(bar + 1.45, lerp(s3[1], h5, 0.46));
      return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.1), s3, s4, [bar + 2.3, h5]]; };   // (a level shoulder that carries the parapet, then evenly down onto the ground as it is: a ditch there lay under the terrain, which cut through it in a jagged line, and its outer lip stood in the air over the slopes)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    [-1, 1].forEach((side, si) => { const V = vp[si], at = (i, k) => { const o = side * V[i][k][0]; return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, T.hy[i] + V[i][k][1]]; };   // inside a hairpin the sections meet: one height for the points that lie together (each sample's own stood up in dark slits there)
      const nw = V.map((r, i) => r.map((_, k) => { if (!k || bk[si][i] || dr[si][i]) return null; const p = at(i, k); let h = 0, n = 0;
        for (let j = Math.max(0, i - 12); j <= Math.min(N - 1, i + 12); j++) { const q = at(j, k), t = 1 - Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.3; if (t > 0) { h += q[2] * t; n += t; } }
        return n > 1.001 ? Math.max(h / n, caGround(p[0], p[1]) + 0.04) - T.hy[i] : null; }));
      nw.forEach((r, i) => r.forEach((h, k) => { if (h !== null) V[i][k][1] = h; })); });
    const hairS = (def.curves || []).map(([d]) => sStart + d);
    /* ---- the walls' faces (bk, dr), drawn between stations 4 m apart: masonry under the coping, standing on the rock, which goes down in beds at
       the strata's own levels (the whole hill's beds run through at the same heights, dipping gently): hard ones pale and steep, standing out as
       ledges, soft ones red and worn back; towards a wall's ends the masonry runs out and the rock takes the slope's own colour ---- */
    const wMat = new THREE.MeshLambertMaterial({ map: dWTex(), vertexColors: true }), WP = 9.2, dip = (q) => 0.045 * (T.px[q] * 0.83 + T.pz[q] * 0.56);
    const beds = []; { let y0 = 1e9, y1 = -1e9; for (let i = 0; i < N; i++) { const y = T.hy[i] - dip(i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      for (let y = y0 - 45, k = 0; y < y1 + 3; k++) { const a = rpHash(k, 941), hard = k % 2 === 0, h = hard ? 1.5 + 1.6 * a : 0.7 + 0.8 * a; beds.push({ k, y, h, hard, out: hard ? 0.2 + 0.35 * rpHash(k, 947) : 0, q: 0.9 + 0.2 * rpHash(k, 953), u: rpHash(k, 967), v: 0.012 + rpHash(k, 971) * (0.47 - h / WP) }); y += h; } }
    const W = [0, 1].map(si => bk[si].map((b, i) => b || dr[si][i]));
    const wNx = W.map((a, si) => { let u = 0; const nx = new Int32Array(N);
      a.forEach((b, i) => { if (!b) return; b.e = b.m = 99; const c = a[i - 1]; if (c) u += Math.hypot(T.px[i] - T.px[i - 1] + (si ? 1 : -1) * (T.nx[i] * b.p[0][0] - T.nx[i - 1] * c.p[0][0]), T.pz[i] - T.pz[i - 1] + (si ? 1 : -1) * (T.nz[i] * b.p[0][0] - T.nz[i - 1] * c.p[0][0])); b.u = u; });
      for (const d of [-1, 1]) for (let i = d > 0 ? 0 : N - 1, e = 0, m = 0; i >= 0 && i < N; i += d) { const b = a[i]; if (!b) { e = m = 0; continue; } b.e = Math.min(b.e, e++); m = b.ext ? 0 : m + 1; b.m = Math.min(b.m, m); }   // (how far to the run's end, and to the masonry's)
      const odd = (b, c) => !c || !b.drop !== !c.drop || Math.abs(b.p[0][0] - c.p[0][0]) > 0.5;
      for (let i = 0, p = -1; i < N; i++) { const b = a[i]; if (!b) { p = -1; continue; } if (i % 2 && !odd(b, a[i - 1]) && !odd(b, a[i + 1])) continue; if (p >= 0) nx[p] = i; p = i; }
      return nx; });
    const wCut = (q, si) => {   // a wall's cross-section at a sample: the masonry from (oT, yT) to (oM, yM), the rock from (oB, yM) to (oF, yF)
      const b = W[si][q]; if (b.S) return b.S;
      const oT = b.p[0][0], yT = T.hy[q] + b.p[0][1], yF = T.hy[q] + b.p[1][1], H = yT - yF, m = b.ext ? Math.min(0.3, H) : H < 4.3 ? H : (3 + 1.3 * rpHash(q >> 2, 83 + si)) * Math.min(1, b.m / 8), oM = m >= H ? b.p[1][0] : oT + 0.09 * m;
      const oB = oM + clamp(b.p[1][0] - oM, 0, 0.35), t = q / 7, k = Math.floor(t), bt = lerp(rpHash(k, 97 + si), rpHash(k + 1, 97 + si), sstep(0, 1, t - k)), x = T.px[q] + T.nx[q] * (si ? 1 : -1) * (b.p[1][0] + 1.5), z = T.pz[q] + T.nz[q] * (si ? 1 : -1) * (b.p[1][0] + 1.5);
      return (b.S = { q, si, oT, yT, oM, yM: yT - m, oB: oM + (oB - oM) * (b.ext ? 1 : Math.min(1, b.m / 8)), oF: Math.max(oB, b.p[1][0]), yF, bt, D: dip(q), a: Math.min(1, b.e / 3), t: b.ext ? b.ext * 0.85 : b.e < 2 ? 0.5 : 0, gc: dGCol(x, z).slice(), u: b.u }); };
    const wEdge = (S, b, up) => {   // a bed's upper or lower edge there: [offset, height]
      const Yb = clamp(b.y + S.D, S.yF, S.yM), Yt = clamp(b.y + b.h + S.D, S.yF, S.yM), L = Math.max(0.01, S.yM - S.yF), bs = (Y) => S.oB + (S.oF - S.oB) * (S.yM - Y) / L, g = b.hard ? 0.7 : 0.25;
      const o = (up ? bs(Yb) * g + bs(Yt) * (1 - g) : bs(Yb)) + (b.out + 0.35 * rpHash(S.q >> 1, b.k * 2 + S.si + 400) + 0.8 * S.bt) * S.a * sstep(0, 1.2, S.yM - Yb) * sstep(0, 1.5, Yb - S.yF);
      return [Math.min(o, S.oF + 0.4), up ? Yt : Yb]; };
    const masC = [0.72, 0.58, 0.45], hardC = [0.68, 0.5, 0.37], softC = [0.62, 0.43, 0.31], ledC = [0.72, 0.56, 0.42];
    const wBack = (S, d) => ({ ...S, q: clamp(S.q + d, 0, N - 1), back: Math.min(1.8, (S.yM - S.yF) * 0.7) });   // the same cross-section one sample on, set back into the hill (low rock hardly: it would come out of the verge)
    const wRock = (gk, A, B, si) => {   // the bedded rock under the masonry between two cross-sections
      const side = si ? 1 : -1, at = (S, o, Y) => Pt(S.q, side * (o - (S.back || 0)), Y - T.hy[S.q]), hue = (c, v, S) => [0, 1, 2].map(e => lerp(c[e] * v, S.gc[e], S.t)), uvs = (...a) => a.map(p => [p[0] / 10, -p[2] / 10]);
      if (A.yM - A.yF > 0.1 || B.yM - B.yF > 0.1) { let la = A.oM - 0.25, lb = B.oM - 0.25, top = true;
        for (let k = beds.length - 1; k >= 0; k--) { const b = beds[k], a1 = wEdge(A, b, 1), b1 = wEdge(B, b, 1), a0 = wEdge(A, b, 0), b0 = wEdge(B, b, 0); if (a1[1] - a0[1] < 0.02 && b1[1] - b0[1] < 0.02) continue;
          const vA = b.q * (0.93 + 0.14 * rpHash(A.q >> 1, k + 700)), vB = b.q * (0.93 + 0.14 * rpHash(B.q >> 1, k + 700)), C = b.hard ? hardC : softC, dA = 1 - 0.28 * clamp((la - a1[0]) / 0.3, 0, 1), dB = 1 - 0.28 * clamp((lb - b1[0]) / 0.3, 0, 1);   // (a shade under an overhanging ledge)
          const a2 = at(A, a1[0], a1[1]), b2 = at(B, b1[0], b1[1]), a3 = at(A, a0[0], a0[1]), b3 = at(B, b0[0], b0[1]);
          if (a1[0] > la + 0.02 || b1[0] > lb + 0.02) { const cA = hue(top ? C : ledC, vA * (top ? 0.9 : 1), A), cB = hue(top ? C : ledC, vB * (top ? 0.9 : 1), B), a4 = at(A, la, a1[1]), b4 = at(B, lb, b1[1]), b5 = at(B, Math.max(lb, b1[0]), b1[1]), a5 = at(A, Math.max(la, a1[0]), a1[1]);   // the ledge on it (the one that the masonry stands on is in its shade)
            gk.quadUp(a4, b4, b5, a5, [cA, cB, cB, cA], uvs(a4, b4, b5, a5)); }
          gk.quadO(a2, b2, b3, a3, null, Pt(A.q, 0, (a1[1] + a0[1]) / 2 - T.hy[A.q]), uvs(a2, b2, b3, a3), [hue(C, vA * dA, A), hue(C, vB * dB, B), hue(C, vB * 0.86, B), hue(C, vA * 0.86, A)]);
          la = a0[0]; lb = b0[0]; top = false; } }
    };
    const wFace = (g, gr, i, j, si) => {
      const side = si ? 1 : -1, A = wCut(i, si), B = wCut(j, si), at = (S, o, Y) => Pt(S.q, side * o, Y - T.hy[S.q]), hue = (c, v, S) => [0, 1, 2].map(e => lerp(c[e] * v, S.gc[e], S.t)), gk = rockG(i, gr);
      { const fA = at(A, A.oM, A.yM - 0.15), fB = at(B, B.oM, B.yM - 0.15), vm = (S) => 0.94 + 0.12 * rpHash(S.q >> 1, 71 + si), cm = [1, 0.86].map(k => [hue(masC, vm(A) * k, A), hue(masC, vm(B) * k, B)]), mx = (k, t) => [0, 1, 2].map(e => lerp(cm[k][0][e], cm[k][1][e], t)); let p = at(A, A.oT, A.yT), f = fA, u = A.u, t0 = 0;   // the masonry: its top along the verge's edge at every sample, its foot straight between the stations
        for (let q = i + 1; q <= j; q++) { const S = q === j ? B : wCut(q, si), t = (q - i) / (j - i), p2 = at(S, S.oT, S.yT), f2 = [0, 1, 2].map(e => lerp(fA[e], fB[e], t)), vy = (a, b) => Math.max(0.503, 0.998 - (a[1] - b[1]) / WP), c = [mx(0, t0), mx(0, t), mx(1, t), mx(1, t0)];
          g.quadO(p, p2, f2, f, null, Pt(q, 0, -1), [[u / WP, 0.998], [S.u / WP, 0.998], [S.u / WP, vy(p2, f2)], [u / WP, vy(p, f)]], c); p = p2; f = f2; u = S.u; t0 = t; } }
      if (!W[si][i].drop !== !W[si][j].drop || Math.abs(A.oF - B.oF) > 3) { wRock(gk, A, wBack(A, 1), si); wRock(gk, wBack(B, -1), B, si); } else wRock(gk, A, B, si);   // (where the foot jumps, each part ends for itself, turned back into the hill)
      const ba = bk[si][i], bb = bk[si][j];   // the rubble at its foot on the shelf
      if (ba && bb && !(ba.ext > 0.6) && !(bb.ext > 0.6)) { const r = (S, b) => { const h = (0.35 + 0.8 * rpHash(S.q >> 1, 811 + si)) * (1 - (b.ext || 0)), w = Math.min(0.5 + 0.8 * rpHash(S.q >> 1, 821 + si), b.oL - S.oF - 0.1); return [at(S, S.oF - 0.35, b.hl - 0.32 + h), at(S, S.oF + w, b.hl - 0.34), [0, 1, 2].map(e => (S.gc[e] + softC[e]) * 0.47)]; }, a = r(A, ba), b = r(B, bb);
        gr.quadUp(a[0], b[0], b[1], a[1], [a[2], b[2], B.gc, A.gc], [a[0], b[0], b[1], a[1]].map(p => [p[0] / 10, -p[2] / 10])); }
    };
    const wSide = (g, gr, q, si, d) => {   // a wall's end (d: on which side of sample q it stops): the masonry's own thickness, the rock under it turned back into the hill
      const side = si ? 1 : -1, S = wCut(q, si), at = (o, Y) => Pt(q, side * o, Y - T.hy[q]), c = [0, 1, 2].map(e => lerp(masC[e] * 0.8, S.gc[e], S.t)), D = 0.45, u = S.u / WP, v = Math.max(0.503, 0.998 - (S.yT - S.yM) / WP);
      if (S.yT - S.yM > 0.02) g.quadO(at(S.oT - D, S.yT), at(S.oT, S.yT), at(S.oM, S.yM), at(S.oM - D, S.yM), c, Pt(q - d, side * (S.oT - D / 2), (S.yT + S.yM) / 2 - T.hy[q]), [[u + D / WP, 0.998], [u, 0.998], [u, v], [u + D / WP, v]]);
      if (S.yM - S.yF > 0.8) wRock(gr, d > 0 ? S : wBack(S, -1), d > 0 ? wBack(S, 1) : S, si); };
    const vNc = [], vN = (i, si, k) => {   // the verge's normal at a point of its cross-section, from its neighbours along and across (no facets on the inside of the hairpins)
      const key = (i * 5 + k) * 2 + si; if (vNc[key] !== undefined) return vNc[key];
      const at = (q, e) => { q = clamp(q, 0, N - 2); const v = vp[si][q][clamp(e, 0, 4)]; return Pt(q, (si ? 1 : -1) * v[0], v[1]); }, a = at(i - 1, k), b = at(i + 1, k), c = at(i, k - 1), d = at(i, k + 1);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z) * (y < 0 ? -1 : 1);
      return vNc[key] = Math.abs(l) > 0.05 ? [x / l, y / l, z / l] : null; };
    let nWall = 0;
    {
      const offs = [-w, -w + 0.55, -w * 0.45, 0, w * 0.45, w - 0.55, w], tileL = 8;
      const shade = (i, o) => { const rl = T.rl[i]; let k = 0.82 - 0.045 * Math.exp(-((o - rl) * (o - rl)) / 5.5); k *= 0.96 + 0.08 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5); return Math.abs(o) > w - 0.1 ? [k * 1.12, k, k * 0.86] : [k * 1.02, k, k * 0.97]; };   // (dust along its edges)
      const wht = [0.94, 0.93, 0.88], dC = [0.76, 0.655, 0.53], wallC = [0.6, 0.45, 0.34], copeC = [0.7, 0.58, 0.47];
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (W[si][i]) { const q = 0.92 + 0.12 * rpHash(i >> 2, 61 + si), c = !k ? dC : k < 2 ? copeC : wallC; return [c[0] * q, c[1] * q, c[2] * q]; }
          if (k > 2) return dGCol(x, z);   // (on the ground: the terrain's own colour)
          const c = dCol(x, z, T.hy[i] + y, 1, Math.max(0, o - bar)).slice(), g = k === 2 ? dGCol(x, z) : c; for (let q = 0; q < 3; q++) c[q] = lerp((c[q] + g[q]) / 2, dC[q], [0.8, 0.35, 0.12][k]); return c; })); } return a; });   // (pale dust next to the asphalt, the slope's own colour past the barrier)
      const wuv = (p) => [p[0] / 10, -p[2] / 10], gS = [2, 1.35, 1.2, 1.05, 1];
      const solid = (s) => hairS.some(h => Math.abs(s - h) < 55), dashOn = (s) => solid(s) || (s % 9) < 3;
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gl = new GB(), gv = new GB(true), gw = new GB(true), vS = [];
        const vq = (a, b, c, d, cols, st, ns) => { const p = gv.P, n = gv.N; let q = p.length; while (vS.length < q / 3) vS.push(1); gv.quadUp(a, b, c, d, cols, [wuv(a), wuv(b), wuv(c), wuv(d)]);
          for (; q < p.length; q += 3) { const e = [a, b, c, d].findIndex(e => e[0] === p[q] && e[1] === p[q + 1] && e[2] === p[q + 2]), m = ns && ns[e]; vS.push(st[e]); if (m && m[0] * n[q] + m[1] * n[q + 1] + m[2] * n[q + 2] > 0.5) { n[q] = m[0]; n[q + 1] = m[1]; n[q + 2] = m[2]; } } };   // (a quad of the verge with its share of gravel: 1 none, 2 all gravel, 3 to 4 tongues of it running out over the asphalt)
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          if (i * T.ds > 3 && j < N - 2 && dashOn(i * T.ds)) gl.quadUp(Pt(i, -0.07, 0.036), Pt(i, 0.07, 0.036), Pt(j, 0.07, 0.036), Pt(j, -0.07, 0.036), [wht, wht, wht, wht]);
          for (const side of [-1, 1]) {
            if (i * T.ds > 3 && j < N - 2) gl.quadUp(Pt(i, side * (w - 0.45), 0.036), Pt(i, side * (w - 0.3), 0.036), Pt(j, side * (w - 0.3), 0.036), Pt(j, side * (w - 0.45), 0.036), [wht, wht, wht, wht]);   // (the edge line, as the other passes' in js/world-prelaz.js)
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j];
            for (const [o0, y0, t0, o1, y1, t1] of [[w - 0.22, 0.034, 4, w + 0.05, 0.03, 3], [w + 0.05, 0.03, 3, w + sw, -0.02, 2]]) vq(Pt(i, side * o0, y0), Pt(i, side * o1, y1), Pt(j, side * o1, y1), Pt(j, side * o0, y0), [dC, dC, dC, dC], [t0, t1, t1, t0]);
            for (let k = 0; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              const gi = W[si][i] ? 2 : gS[k], gi1 = W[si][i] ? 2 : gS[k + 1], gj = W[si][j] ? 2 : gS[k], gj1 = W[si][j] ? 2 : gS[k + 1]; vq(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [gi, gi1, gj1, gj], [vN(i, si, k), vN(i, si, k + 1), vN(j, si, k + 1), vN(j, si, k)]); }
            const bi = bk[si][i], bj = bk[si][j], wi = W[si][i], wj = W[si][j];
            if (wNx[si][i]) wFace(gw, gv, i, wNx[si][i], si);
            if (bi && bj) { const D = Pt(i, side * (bi.p[1][0] - 0.8), bi.hl - T.hy[i] - 0.32), C = Pt(j, side * (bj.p[1][0] - 0.8), bj.hl - T.hy[j] - 0.32), E = Pt(i, side * bi.o1, bi.hl - T.hy[i] - 0.32), F = Pt(j, side * bj.o1, bj.hl - T.hy[j] - 0.32), ca = wCut(i, si).gc, cb = wCut(j, si).gc;   // the shelf from the foot out to the lower leg's barrier
              gv.quadUp(D, C, F, E, [ca, cb, cb, ca], [wuv(D), wuv(C), wuv(F), wuv(E)]); nWall++; }
            if (!wi !== !wj) wSide(gw, rockG(i, gv), wi ? i : j, si, wi ? 1 : -1);   // (a wall's end: its side closed back into the hill)
          }
        }
        addM(gr, aMat); addM(gl, lMat); wallG.push(gw); vergeG.push([gv, vS]);
      }
      const gq = new GB(true), gw2 = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];   // chequered start and finish lines, a white line at each checkpoint
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw2.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw2, lMat);
      dMarks(root);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (ban: the race's boards, ban2: the signs)
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.84, 0.16, 0.14], [0.95, 0.95, 0.94], [0.16, 0.42, 0.26], [0.94, 0.8, 0.2], [0.18, 0.28, 0.6], [0.5, 0.32, 0.2], [0.12, 0.14, 0.2], [0.86, 0.62, 0.42], [0.46, 0.66, 0.86], [0.7, 0.2, 0.36]];
    const CR = crowdCtx({ gH: caGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: (x, z) => rivNear(x, z).d < 5, shirts: fans }), crSoft = new Set();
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
      box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
      const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
      const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, caGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const carCols = [[0.9, 0.9, 0.88], [0.72, 0.12, 0.1], [0.62, 0.6, 0.56], [0.16, 0.16, 0.18], [0.82, 0.76, 0.62], [0.24, 0.36, 0.5], [0.95, 0.95, 0.94]];

    /* ---- the buildings: rammed earth under flat roofs, a parapet round the roof, small dark windows; the bigger ones with towers at the corners
       (the old kasbahs' way, as the hotels at the top of the hairpins are built) ---- */
    let nBld = 0;
    {
      // (rammed earth: the walls in lifts of slightly different tones, dustier at the foot; a flat earth roof behind a parapet with stepped corners;
      //  small windows with a pale surround; the big house with four towers, narrower to the top, a row of slits under their tops)
      const RB = rng(4721), earth = [[0.72, 0.5, 0.36], [0.68, 0.47, 0.34], [0.76, 0.56, 0.42], [0.66, 0.44, 0.33]], win = [0.2, 0.14, 0.11], lime = [0.86, 0.75, 0.61], dust = [0.8, 0.63, 0.47], few = LOD.tier < 1;
      const mixC = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], mulC = (p, k) => [p[0] * k, p[1] * k, p[2] * k];
      for (const b of blds) {
        const c = Math.cos(b.ang), s = Math.sin(b.ang); let lo = 1e9;
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) lo = Math.min(lo, caGround(b.x + c * u - s * v, b.z + s * u + c * v));
        const g = scen.get(b.x, b.z), col = vary(earth[Math.floor(RB() * earth.length)], RB, 0.06), big = b.L * b.W > 250, fl = b.L * b.W > 300 ? 3 : 2, H = fl * 3.1, hl = b.L / 2, hw = b.W / 2;
        const at = (u, v, y) => [b.x + c * u - s * v, y, b.z + s * u + c * v], pale = mixC(col, lime, 0.62), roof = mixC(col, dust, 0.55), cap = mixC(col, dust, 0.3);
        const mass = (cu, cv, hu, hv, slim, y0, y1, lifts) => {   // four walls, narrower to the top by slim, in lifts
          const inn = at(cu, cv, (y0 + y1) / 2), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
          for (let k = 0; k < lifts; k++) {
            const t0 = k / lifts, t1 = (k + 1) / lifts, e0 = 1 - slim * t0, e1 = 1 - slim * t1, tone = k === lifts - 1 ? 0.9 : 0.95 + RB() * 0.09, cl = k ? mulC(col, tone) : mixC(col, dust, 0.35);
            for (let q = 0; q < 4; q++) { const A = Q[q], B = Q[(q + 1) % 4], P = (Z, e, t) => at(cu + Z[0] * hu * e, cv + Z[1] * hv * e, y0 + (y1 - y0) * t);
              g.quadO(P(A, e0, t0), P(B, e0, t0), P(B, e1, t1), P(A, e1, t1), cl, inn); }
          } };
        const top = (cu, cv, hu, hv, y, th, deep) => {   // the parapet's top, its inner faces and the flat roof behind it
          const Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], low = at(cu, cv, y - 9), o = (Z, yy) => at(cu + Z[0] * hu, cv + Z[1] * hv, yy), n = (Z, yy) => at(cu + Z[0] * (hu - th), cv + Z[1] * (hv - th), yy);
          for (let q = 0; q < 4; q++) { const A = Q[q], B = Q[(q + 1) % 4]; g.quadO(o(A, y), o(B, y), n(B, y), n(A, y), cap, low); g.quadO(n(A, y), n(B, y), n(B, y - deep), n(A, y - deep), mulC(col, 0.92), at(cu + (A[0] + B[0]) * hu, cv + (A[1] + B[1]) * hv, y - deep / 2)); }
          g.quadO(n(Q[0], y - deep), n(Q[1], y - deep), n(Q[2], y - deep), n(Q[3], y - deep), roof, low); };
        const horns = (cu, cv, hu, hv, y, w) => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let k = 0; k < (few ? 1 : 2); k++) {   // the stepped corners
          const z = w * (1 - k * 0.45), q = at(cu + u * (hu - z / 2), cv + v * (hv - z / 2), y + k * w * 0.6); box(g, q[0], q[1], q[2], z, w * 0.6, z, b.ang, k ? cap : col, cap, true); } };
        const pane = (u, v, nu, nv, w, h, y, cl, off) => { const du = nv ? w / 2 : 0, dv = nu ? w / 2 : 0, U = u + nu * off, V = v + nv * off; g.quadO(at(U - du, V - dv, y), at(U + du, V + dv, y), at(U + du, V + dv, y + h), at(U - du, V - dv, y + h), cl, at(U - nu * 2, V - nv * 2, y)); };
        const hole = (u, v, nu, nv, w, h, y) => { pane(u, v, nu, nv, w + 0.44, h + 0.4, y - 0.16, pale, 0.05); pane(u, v, nu, nv, w, h, y, win, 0.09); };
        const Ht = H + 0.75; mass(0, 0, hl, hw, 0, lo - 1.5, lo + Ht, few ? 4 : 3 * fl + 1); top(0, 0, hl, hw, lo + Ht, 0.38, 0.7); if (!big) horns(0, 0, hl, hw, lo + Ht, 0.95);
        const near = vrNear(b.x, b.z).i, front = near >= 0 && (T.px[near] - b.x) * -s + (T.pz[near] - b.z) * c < 0 ? -1 : 1, mid = Math.round((b.L - 3.7) / 3.6 / 2);
        for (let f = 0; f < fl; f++) for (const sd of [-1, 1]) for (let u = -hl + 2.2, k = 0; u < hl - 1.5; u += 3.6, k++) {
          if (!f && sd === front && k === mid) { pane(u, sd * hw, 0, sd, 2.1, 2.7, lo - 0.1, pale, 0.05); pane(u, sd * hw, 0, sd, 1.45, 2.3, lo - 0.1, [0.36, 0.24, 0.15], 0.09); continue; }   // (the door, towards the road)
          hole(u, sd * hw, 0, sd, f ? 0.72 : 0.56, f ? 1 : 0.72, lo + 1.25 + f * 3.1); }
        for (let f = 0; f < fl; f++) for (const sd of [-1, 1]) for (let v = -hw + 2; !few && v < hw - 1.4; v += 3.4) hole(sd * hl, v, sd, 0, 0.6, 0.85, lo + 1.25 + f * 3.1);
        if (big) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {   // the corner towers
          const cu = u * (hl - 1.5), cv = v * (hw - 1.5), ty = lo + H + 3.6, ht = 2.05, ts = 0.14, hn = ht * (1 - ts);
          mass(cu, cv, ht, ht, ts, lo - 1.5, ty, few ? 3 : 8); top(cu, cv, hn, hn, ty, 0.34, 0.5); horns(cu, cv, hn, hn, ty, 0.9);
          if (!few) for (const [nu, nv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const k of [-1, 0, 1]) pane(cu + nu * hn + (nv ? k * 0.95 : 0), cv + nv * hn + (nu ? k * 0.95 : 0), nu, nv, 0.3, 0.85, ty - 2, win, 0.1); }
        for (const [u, v, w, h] of [[-0.36, 0.1, 2.3, 1.9], [0.22, -0.2, 0.7, 0.8], [0.4, 0.22, 0.7, 0.8]]) { const q = at(u * b.L, v * b.W, lo + H); box(g, q[0], q[1], q[2], w, h, Math.min(w, b.W * 0.4), b.ang, mulC(col, 1.03), cap, true); }   // (the stairs' head and two chimneys on the roof)
        CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++;
      }
    }
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));

    /* ---- DÉPART (the start, on the valley floor): gantry with the start lights, the timing hut, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
      const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
      for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
      out.dyn.lights = lights;
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), hy = caGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut: flat-roofed, of the valley's earth colour
      box(gh, hx, hy - 0.4, hz, 4.0, 3.1, 2.8, T.hd[i], [0.74, 0.54, 0.4], [0.62, 0.45, 0.33]); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.26, 0.3], null, true);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.6), by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
      signAt(sStart + 70, 1, 4);   // VIRAGES DANGEREUX
      signAt(sStart - 60, -1, 2);   // BOUMALNE DADÈS (behind, for the cars coming down)
    }

    /* ---- the checkpoints: a red gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.62, 0.15, 0.1]));

    /* ---- ARRIVÉE (by the river in the gorge): chequered gantry, the gorge's board, the cars' park with cars, people about; the road closed farther on ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      const sdP = padF.sd, [sx, sz, si] = onSide(sFin + 18, sdP, 3.2), sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // the gorge's board: on posts, leaning back
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.36, 0.24, 0.14]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.36, 0.24, 0.14]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.6, 0.44, 0.34], [0.68, 0.52, 0.4]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      exclPush(sx, sz, 5);
      signAt(sFin + 110, -sdP, 1);   // MSEMRIR ahead
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh);
      for (let k = 0; k < 10; k++) { const a = -12 + (k % 5) * 6, b = (k < 5 ? -4.5 : 4.5) * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || k === 2 || k === 7) continue;
        parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); }
      for (let k = 0; k < 8; k++) { const px = padF.x + (R() - 0.5) * 22, pz = padF.z + (R() - 0.5) * 22; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      out.marks.finish = [padF.x, padF.z];
    }

    /* ---- the viewpoints (def.views): a level gravel terrace beside the road, a low stone wall round its outer half, a few people looking out; the
       car parks at the top of the hairpins (def.parks) with cars ---- */
    {
      for (const v of views) {
        const g = scen.get(v.x, v.z), y = v.h, rx = v.x - T.px[v.i], rz = v.z - T.pz[v.i], rl = Math.hypot(rx, rz) || 1, oa = Math.atan2(rz / rl, rx / rl), rr = v.r;
        const wl = []; for (let k = -5; k <= 5; k++) { const a = oa + k / 5 * 1.3, px = v.x + Math.cos(a) * rr, pz = v.z + Math.sin(a) * rr, h = caGround(px, pz) - y; wl.push([px, pz, a, h > -1.3 && h < 0.5 && ![-0.9, 0, 0.9].some(e => vrNear(px - Math.sin(a) * e, pz + Math.cos(a) * e).dd < 1.6), Math.min(0, h)]); }
        wl.forEach(([px, pz, a, ok, h], k) => { if (!ok) return; let n = 1; for (const d of [-1, 1]) for (let q = k + d; wl[q] && wl[q][3]; q += d) n++; if (n < 3) return;
          const gw = wallG[Math.floor(v.i / 60)], yt = y + 0.6, yb = y - 0.4 + h, at = (r, b, Y) => [v.x + Math.cos(b) * r, Y, v.z + Math.sin(b) * r], mid = [px, (yt + yb) / 2, pz], vv = (Y) => Math.max(0.503, 0.996 - (yt - Y) / WP), a0 = a - 0.13, a1 = a + 0.13, u0 = a0 * rr / WP, u1 = a1 * rr / WP, w = 0.44 / WP;
          const face = (r0, b0, r1, b1, c0, c1) => { for (const [y1, y0, c, d] of [[yt, yt - 0.27, [0.8, 0.69, 0.57], 1], [yt - 0.27, yb, [0.68, 0.55, 0.43], 0.84]]) { const lo = c.map(e => e * d); gw.quadO(at(r0, b0, y1), at(r1, b1, y1), at(r1, b1, y0), at(r0, b0, y0), null, mid, [[c0, vv(y1)], [c1, vv(y1)], [c1, vv(y0)], [c0, vv(y0)]], [c, c, lo, lo]); } };
          face(rr + 0.22, a0, rr + 0.22, a1, u0, u1); face(rr - 0.22, a0, rr - 0.22, a1, u0, u1); if (!wl[k - 1] || !wl[k - 1][3]) face(rr - 0.22, a0, rr + 0.22, a0, u0, u0 + w); if (!wl[k + 1] || !wl[k + 1][3]) face(rr - 0.22, a1, rr + 0.22, a1, u1, u1 + w);
          gw.quadO(at(rr - 0.22, a0, yt), at(rr - 0.22, a1, yt), at(rr + 0.22, a1, yt), at(rr + 0.22, a0, yt), [0.84, 0.73, 0.61], mid, [[u0, 0.972], [u1, 0.972], [u1, 0.996], [u0, 0.996]]); });   // (standing on the ground, where that does not fall away, and clear of the roads' own parapets, no single blocks)
        for (let k = 0; k < 3; k++) { const a = oa + (R() - 0.5) * 1.6, d = rr - 1 - R(); const px = v.x + Math.cos(a) * d, pz = v.z + Math.sin(a) * d; if (vrNear(px, pz).dd < 1.5) continue;
          crowdPut(CR, px, y + 0.05, pz, Math.cos(a), Math.sin(a), { col: fans[Math.floor(R() * fans.length)] }, 1); }
        CR.block(v.x, v.z, 2 * rr, 2 * rr, 0);
      }
      for (const p of parks) { const hh = T.hd[p.i], c = Math.cos(hh), sn = Math.sin(hh), n = Math.min(6, Math.floor(p.r / 2.5));
        for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 2.6, px = p.x + c * a, pz = p.z + sn * a; if (vrNear(px, pz).dd < 1.5 || R() < 0.3) continue;
          parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); } }
    }

    /* ---- the low parapets where the ground falls away and round the outside of the bends (masonry with a pale coping, as on the
       photographs of the pass; PAINT: red and white blocks instead), a marker post every ~50 m where there is none (knockable where it fits: dProps); chevrons on the outside of each hairpin ---- */
    let nRail = 0;
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)];
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 30), red = [0.74, 0.16, 0.12], white = [0.93, 0.91, 0.86], PAINT = false, copR = [0.8, 0.69, 0.57], facR = [0.68, 0.55, 0.43], ton = (c, q) => [c[0] * q, c[1] * q, c[2] * q], vR = (h) => Math.max(0.503, 0.996 - (0.55 - h) / WP);
      const nearPad = (i) => { for (const p of views.concat(parks)) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 4) return true; return false; };
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, nd = need[si], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || nearPad(i) || bk[si][i]) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        // (where it stands: also on the walls between the legs, never across a parking place of its own side, closed over short gaps, no piece under 8 m)
        const rb = nd.slice(), pad = new Uint8Array(N), Q = (i, y, e) => { const o = side * (bar[i] + 0.15 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N; i++) { const b = bk[si][i]; if (b && i >= iS0 && i <= iS1 && T.hy[i] - b.hl > 1.5) rb[i] = 1;
          views.concat(parks).forEach((q, n) => { const dx = q.x - T.px[i], dz = q.z - T.pz[i]; if (Math.hypot(dx, dz) < q.r + 4 && (dx * T.nx[i] + dz * T.nz[i]) * side > 0) { pad[i] = n < views.length ? 0 : 1; rb[i] = 0; } }); }
        for (let i = 1, last = -1; i < N; i++) { if (pad[i]) last = -1; if (rb[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) rb[k] = 1; last = i; } }
        const seg = (a, b) => { const p = Q(a, 0), q = Q(b, 0); return Math.hypot(p[0] - q[0], p[2] - q[2]); };
        const ft = (i) => { const p = Q(i, 0, 0.45), h = caGround(p[0], p[2]) - T.hy[i]; return h > -1.6 ? Math.min(-0.6, h - 0.6) : -0.6; };   // (its back's foot, well under the ground)
        for (let i = 0; i < N;) { if (!rb[i]) { i++; continue; } const r = []; let j = i, len = 0;   // (its line: only the samples that lie ahead of the last one on their own way; round the inside of a hairpin the offset line folds back, and a piece that would be long or come onto a road ends the line there)
          for (; j < N && rb[j]; j++) { const q = r[r.length - 1]; if (r.length) { const a = Q(q, 0), b = Q(j, 0); if ((b[0] - a[0]) * T.tx[j] + (b[2] - a[2]) * T.tz[j] < 0.45) continue; if (seg(q, j) > 9 || vrNear((a[0] + b[0]) / 2, (a[2] + b[2]) / 2).dd < -1.2) break; len += seg(q, j); } r.push(j); }
          i = j; if (len < 8) continue; nRail += r.length; let u = 0;
          for (let n = 0; n + 1 < r.length; n++) { const k = r[n], m = r[n + 1], L = seg(k, m), g = wallG[Math.floor(k / 60)], inn = Q(k, 0.2, 0.22), e0 = Q(k, 0.28), e1 = Q(m, 0.28);
            const a = Q(k, -0.6), b = Q(m, -0.6), c = Q(m, 0.55), d = Q(k, 0.55), a2 = Q(k, ft(k), 0.45), b2 = Q(m, ft(m), 0.45), c2 = Q(m, 0.55, 0.45), d2 = Q(k, 0.55, 0.45);
            const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], cut = [0];
            for (let e = (Math.floor(u / 2 + 0.05) + 1) * 2; e < u + L - 0.1; e += 2) cut.push((e - u) / L); cut.push(1);
            for (let h = 0; h + 1 < cut.length; h++) { const t0 = cut[h], t1 = cut[h + 1], u0 = (u + t0 * L) / WP, u1 = (u + t1 * L) / WP, bl = Math.floor((u + (t0 + t1) / 2 * L) / 2), q = 0.94 + 0.12 * rpHash(bl, 83 + si), pc = bl % 2 ? red : white, cc = PAINT ? pc : ton(copR, q), cf = PAINT ? pc : ton(facR, q), cb = PAINT ? pc : ton(facR, q * 0.78);
              const d0 = mix(d, c, t0), d1 = mix(d, c, t1), f0 = mix(e0, e1, t0), f1 = mix(e0, e1, t1), B = (x) => [[u0, vR(0.55)], [u1, vR(0.55)], [u1, x], [u0, x]];
              g.quadO(d0, d1, f1, f0, cc, inn, B(vR(0.28))); g.quadO(f0, f1, mix(a, b, t1), mix(a, b, t0), null, inn, [[u0, vR(0.28)], [u1, vR(0.28)], [u1, vR(-0.6)], [u0, vR(-0.6)]], [cf, cf, cb, cb]);   // (its face to the road: the coping, the courses under it)
              g.quadO(d0, d1, mix(d2, c2, t1), mix(d2, c2, t0), cc, inn, B(0.972)); const E = (x) => [[x, vR(-0.6)], [x + 0.45 / WP, vR(-0.6)], [x + 0.45 / WP, vR(0.55)], [x, vR(0.55)]];
              if (!n && !h) g.quadO(a, a2, d2, d, cf, Q(m, 0.2, 0.22), E(u0)); if (n + 2 === r.length && h + 2 === cut.length) g.quadO(b, b2, c2, c, cf, inn, E(u1)); }
            { const c0 = ton(copR, 0.92), c1 = ton(facR, 0.84), ua = u / WP, ub = (u + L) / WP; g.quadO(a2, b2, c2, d2, null, inn, [[ua, vR(ft(k))], [ub, vR(ft(m))], [ub, vR(0.55)], [ua, vR(0.55)]], [c1, c1, c0, c0]); } u += L; } }
        for (let i = 0; i < N - 1; i++) {
          if (!nd[i] && !rb[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !bk[si][i]) mkPosts.push([i, side]);
        }
      }
      const kp = dProps(out, mkPosts, (i, side) => vp[side > 0 ? 1 : 0][i]).spots;
      for (const sp of mkPosts) { if (kp.has(sp)) continue;
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.2, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.76, 0.12, 0.1], null, true);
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
        for (const [n, k, o] of [['Vrh serpentin', 3, -40], ['Soteska', 0, -60], ['Vrh serpentin', 5, 60]]) { const q = nm(n); if (q) signAt(sStart + q.d + o, 1, k); } }
    }

    /* ---- spectators, few (fewFans): the start and the finish, the checkpoints, the insides of two hairpins, a group at the saddle ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.6, gap: 1.1, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.3, flag: 0.1, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 50, sStart + 40, sd, { rows: 2, dens: 0.45, label: 'D start' }); run(sFin - 50, sFin + 14, sd, { rows: 2, dens: 0.45, label: 'D finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 16, s0 + 14, side, { rows: 1, dens: 0.4, label: 'D cp' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k !== 1 && k !== 3) return; const sm = sStart + d; run(sm - 14, sm + 14, turn, { rows: 1, dens: 0.4, label: 'D hairpin ' + (k + 1) }); });
      { const q = T.names.find(n => n.n.startsWith('Vrh serpentin')); if (q) run(sStart + q.d - 20, sStart + q.d + 20, 1, { rows: 1, dens: 0.35, clump: 0.9, label: 'D saddle' }); }
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the plants (instanced per 96 m chunk): the river's green strip (rows of poplars, walnuts, almonds and figs, a few palms, tamarisks on its
       banks); on the steppe and the shrubland sparse low shrubs, none on the rock and the cliffs ---- */
    const tMatT = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    const tMatB = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cut), cutB = tMatB.onBeforeCompile;
    tMatB.onBeforeCompile = (sh, r) => { cutB.call(tMatB, sh, r); sh.fragmentShader = '#undef DOUBLE_SIDED\n' + sh.fragmentShader; }; tMatB.customProgramCacheKey = () => 'ouCut|dadesB';
    const tk = [0, 1, 2, 3, 4, 5, 6].map(k => new IChunks(dTreeGeo(k), k === 3 || k === 6 ? tMatB : tMatT, k === 6 && LOD.tier > 0 ? 64 : 96));
    let nTrees = 0, nShrubs = 0;
    const hueS = (r, v) => { const h = r < 0.42 ? [0.56, 0.42, 0.26] : r < 0.64 ? [0.67, 0.53, 0.34] : r < 0.86 ? [0.43, 0.39, 0.24] : [0.33, 0.32, 0.19]; return h.map(a => a * v); };   // (the photos' slopes: most shrubs dry, khaki and straw, fewer olive, a few dark green)
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(60000 * dens), RT = rng(4741), SP = 4 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(260)) continue;
          const c = vrLC(x, z), y = caGround(x, z), rv = rivNear(x, z), oa = rv.k >= 0 ? sstep(60, 18, rv.d) * sstep(7, 2, y - rv.lv) : 0;
          const green = c === 1 || c === 6 || oa > 0.3;
          const p = green ? (rv.k >= 0 && rv.d < 9 ? 0.35 : 0.55) : c === 2 ? 0.3 : c === 0 ? 0.035 : c === 3 ? 0.06 : 0.008;
          if (r1 > p) continue;
          if (rv.k >= 0 && rv.d < 4.5) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.4) continue; if (nn.i >= 0 && nn.dd < 6 && r2 < 0.3) continue;
          if (excluded(x, z) || onFace(x, z)) continue;
          const sl = caSlope(x, z); if (sl > 1.1 || (sl > 0.6 && r2 < (sl - 0.6) / 0.5)) continue;
          let sp, hgt, wid, col;
          if (green) { sp = rv.k >= 0 && rv.d < 12 ? (r3 < 0.6 ? 5 : 0) : r3 < 0.42 ? 0 : r3 < 0.7 ? 1 : r3 < 0.92 ? 4 : 2; }
          else sp = c === 3 && r3 < 0.3 ? 4 : 3;
          if (sp === 0) { hgt = 14 + r4 * 10; wid = hgt * 0.95; col = r2 < 0.3 ? [1.08, 1.06, 0.88] : [0.95 + r2 * 0.1, 1, 0.94]; }
          else if (sp === 1) { hgt = 8 + r4 * 6; wid = hgt * (0.95 + r2 * 0.2); col = [0.95 + r2 * 0.1, 1, 0.95]; }
          else if (sp === 2) { hgt = 7 + r4 * 6; wid = hgt * 0.8; col = [1, 1, 0.95]; }
          else if (sp === 4) { hgt = 4 + r4 * 2.5; wid = hgt * 1.1; col = [0.95 + r2 * 0.12, 1, 0.92]; }
          else if (sp === 5) { hgt = 2.5 + r4 * 2; wid = 2.6 + r2 * 2; col = [0.95 + r3 * 0.1, 1, 0.95]; }
          else { hgt = 0.5 + r4 * 0.7; wid = 0.8 + r2 * 1.1; col = hueS((r3 * 7.3) % 1, 0.88 + r4 * 0.24); nShrubs++; }
          tk[sp].add(x, y - 0.12, z, r1 * 70, wid, hgt, col);
          if (++nTrees >= maxT) break grid;
        }
      }
    }
    {   // the steppe's low growth by the road, in clumps: tussocks of dry grass, cushions of wormwood, here and there a shrub (the photos of the slopes between the legs)
      const RG = rng(4801), few = LOD.tier === 0;
      for (let s = 2; s < T.len - 2; s += few ? 3.6 : 1.5) for (const side of [-1, 1]) {
        const far = RG() < 0.4, r1 = RG(), r2 = RG(), r3 = RG(), n = 2 + Math.floor(RG() * 5), [x, z] = onSide(s, side, far ? 13 + r1 * 42 : 0.9 + 13 * Math.pow(r1, 1.2)), dd = vrNear(x, z).dd, c = vrLC(x, z);
        if (dd < 0.8 || c === 1 || c === 5 || c === 6 || (c === 3 && r2 < 0.6) || (c === 4 && r2 < 0.4) || excluded(x, z) || onFace(x, z) || rivNear(x, z).d < 7) continue;
        const sl = caSlope(x, z); if (sl > 1.15 || (sl > 0.8 && r3 < 0.6)) continue;
        const rad = Math.min(2.4, dd - 0.35);
        for (let k = 0; k < n; k++) { const a = RG() * TAU, q = rad * Math.sqrt(RG()), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q, e = RG(), h = RG(), o = (r2 + 0.5 * RG()) % 1, v = 0.88 + 0.24 * RG();   // (a clump is mostly of one kind)
          if (q > 0.6 && onFace(px, pz)) continue;
          if (k < (r3 < 0.35 ? 3 : r3 < 0.75 ? 1 : 0)) { tk[3].add(px, caGround(px, pz) - 0.05, pz, a * 7, 0.8 + e * 0.9, 0.5 + e * 0.35 + h * 0.3, hueS(o, v)); nShrubs++; continue; }
          tk[6].add(px, caGround(px, pz) - 0.03, pz, a * 7, 0.4 + 0.45 * e, 0.28 + 0.3 * h, hueS(o * 0.8, v * 1.05)); }
      }
    }
    tk.forEach((t, k) => t.addTo(root, k !== 6 && (LOD.tier > 0 || k !== 3)));   // (the tufts cast no shadow, on NIZKA the shrubs neither)

    /* ---- the stones and the rock: stones strewn on the steppe by the road, blocks at the foot of the cuts, ledges of the bedrock breaking out of the
       slopes (the photos between the legs of the hairpins and across the gorge: red-brown and pinkish beds, stepped, split by cracks) ---- */
    {
      const RW = rng(4751), redR = [[0.6, 0.38, 0.27], [0.66, 0.44, 0.32], [0.52, 0.34, 0.27], [0.7, 0.52, 0.38]], pale = [[0.72, 0.58, 0.46], [0.66, 0.5, 0.39]];
      const rockC = () => (RW() < 0.8 ? redR[Math.floor(RW() * redR.length)] : pale[Math.floor(RW() * 2)]);
      API.ROCK_SMOOTH = false;
      for (let s = 6; s < T.len - 6; s += 4.2) for (const side of [-1, 1]) {   // stones on the steppe beside the road
        if (RW() > 0.45) continue; const o = 1.8 + Math.pow(RW(), 1.6) * 34, [x, z] = onSide(s, side, o), sz = 0.18 + RW() * 0.45;
        if (vrNear(x, z).dd < sz + 0.5 || excluded(x, z) || onFace(x, z) || rivNear(x, z).d < 6 || vrLC(x, z) === 1) continue;
        rock(scen.get(x, z), x, caGround(x, z) + sz * 0.2, z, sz * 1.3, sz, sz, RW() * TAU, vary(rockC(), RW, 0.08), RW, 0.35);
      }
      for (let s = 10; s < T.len - 10; s += 7) for (const side of [-1, 1]) {   // blocks at the foot of the cuts
        if (RW() > 0.32) continue;
        const o = 1.6 + Math.pow(RW(), 1.5) * 30, [x, z] = onSide(s, side, o), sz = 0.3 + Math.pow(RW(), 2.2) * 0.9; if (vrNear(x, z).dd < sz + 0.6 || excluded(x, z) || onFace(x, z) || vrDist(x, z) > LOD.cap(90)) continue;
        const y = caGround(x, z), sl = caSlope(x, z); if (sl < 0.4) continue;
        rock(scen.get(x, z), x, y + sz * 0.3, z, sz * 1.2, sz * 0.8, sz, RW() * TAU, vary(rockC(), RW, 0.1), RW, 0.3);
      }
      // the ledges: nb beds one above the other. Each bed's edge follows the slope's contour at its own level, stands out of it by its own uneven step (split
      // here and there by a joint: two stations next to each other with steps of their own) and runs out into the slope at both ends; the front drops to the
      // ground or to the bed below, the top goes back into the slope. The terrain's own material: the fronts show its strata, the tops its rubble
      const RO = rng(4791), bedC = [[0.66, 0.44, 0.32], [0.7, 0.5, 0.37], [0.6, 0.4, 0.3], [0.76, 0.57, 0.43]];
      const ledge = (x, z, i, L, nb, hb) => {
        const e = 1.5, gx = (caGround(x + e, z) - caGround(x - e, z)) / (2 * e), gz = (caGround(x, z + e) - caGround(x, z - e)) / (2 * e), sl = Math.hypot(gx, gz); if (sl < 0.5) return;
        const dx = -gx / sl, dz = -gz / sl, g = rockG(i, vergeG[Math.min(vergeG.length - 1, Math.floor(i / 60))][0]), yc = caGround(x, z), dip = (RO() - 0.5) * 0.2, c0 = bedC[Math.floor(RO() * 4)];
        const X = (u, o) => x - dz * u + dx * o, Z = (u, o) => z + dx * u + dz * o, G = (u, o) => caGround(X(u, o), Z(u, o)), uv = (p) => [p[0] / 10, -p[2] / 10];
        const n = Math.max(4, Math.round(L / (0.6 + hb))), us = [];
        for (let j = 0; j <= n; j++) { const inn = j > 0 && j < n, u = (j / n - 0.5 + (inn ? (RO() - 0.5) * 0.6 / n : 0)) * L; us.push(u); if (inn && RO() < 0.22) us.push(u + 0.12); }
        let yb = 0, prev = null;
        for (let b = 0; b < nb; b++) {
          const h = hb * (0.65 + RO() * 0.7), hard = RO() < 0.55, hw = 0.5 - 0.05 * b - RO() * 0.06, off = (RO() - 0.5) * 0.1 * b, bc = vary(c0, RO, 0.05).map(c => c * (hard ? 1.05 : 0.92)); yb += h;
          const row = us.map((u, j) => {
            const t = (u / L - off) / hw, env = Math.sqrt(Math.max(0, 1 - t * t)), y = yc + yb + dip * u + (RO() - 0.5) * h * 0.2 - 0.08 * (1 - env);
            let o = (G(u, 0) - y) / sl, p = h / sl * (hard ? 1.1 : 0.75) * env * (0.62 + RO() * 0.5); for (let q = 0; q < 3; q++) o += clamp((G(u, o) - y) / sl, -1.5, 1.5);
            const drop = y - G(u, o + p), nr = vrNear(X(u, o + p), Z(u, o + p)).dd; if (drop > 2.2 * h) p *= 2.2 * h / drop; if (nr < 1.5 || onFace(X(u, o + p), Z(u, o + p))) p = 0;
            const f = o + p + 0.7 * h * env, on = prev && f < prev[j].o + prev[j].p - 0.05, q = 0.94 + RO() * 0.12, yg = G(u, f), x0 = X(u, o), z0 = Z(u, o);
            return { o, p, y, A: [X(u, o + p), y, Z(u, o + p)], F: [X(u, f), on ? Math.max(prev[j].y - 0.06, yg - 0.15) : yg - 0.15, Z(u, f)], E: [X(u, o - 0.6), y + 0.1, Z(u, o - 0.6)], c: dGCol(x0, z0).map((v, n) => lerp(v, bc[n], 0.5) * q), ct: dGCol(x0, z0).map((v, n) => lerp(v, bc[n], 0.25)) };
          });
          for (let j = 0; j + 1 < row.length; j++) {
            const P = row[j], Q = row[j + 1]; if (P.p < 0.04 && Q.p < 0.04) continue;
            const um = (us[j] + us[j + 1]) / 2, om = Math.min(P.o, Q.o) - 0.4, I = [X(um, om), Math.min(P.y, Q.y) - h * 0.5, Z(um, om)], U = [uv(P.A), uv(Q.A), uv(Q.F), uv(P.F)];
            g.quadO(P.A, Q.A, Q.F, P.F, null, I, U, [P.c, Q.c, Q.c.map(v => v * 0.93), P.c.map(v => v * 0.93)]);
            g.quadO(P.A, Q.A, Q.E, P.E, null, I, [U[0], U[1], uv(Q.E), uv(P.E)], [P.c, Q.c, Q.ct, P.ct]);
          }
          prev = row;
        }
      };
      for (let s = 12; s < T.len - 12; s += 9) for (const side of [-1, 1]) {
        if (RO() < 0.25) continue;
        const far = RO() < 0.4, [x, z, i] = onSide(s, side, far ? 34 + RO() * 80 : 4.5 + Math.pow(RO(), 1.3) * 30), big = far && RO() < 0.6;
        if (excluded(x, z) || onFace(x, z) || vrNear(x, z).dd < 3.5 || rivNear(x, z).d < 9 || vrDist(x, z) > LOD.cap(110)) continue;
        const sl = caSlope(x, z); if (sl < 0.42 || sl > 0.88) continue;
        if (big) ledge(x, z, i, 13 + RO() * 13, 2 + Math.floor(RO() * 3), 1 + RO() * 0.9); else ledge(x, z, i, 5 + RO() * 8, 1 + Math.floor(RO() * 3), 0.5 + RO() * 0.7);
      }
      for (const g of outG) { const m = g && addM(g, tMat, true); if (m) { m.userData.noAO = true; m.geometry.setAttribute('steep', new THREE.Float32BufferAttribute(new Float32Array(g.P.length / 3).fill(1), 1)); } }
    }
    const FAR = API.irFar ? API.irFar(dFarCol) : null; if (FAR) { FAR.mesh.visible = false; root.add(FAR.mesh); out.dyn.irFar = FAR; }   // (hidden until the first World.update)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    for (const [g, v] of vergeG) { const m = addM(g, gMat); if (m) { m.userData.noAO = true; const a = new Float32Array(g.P.length / 3).fill(1); a.set(v); m.geometry.setAttribute('steep', new THREE.Float32BufferAttribute(a, 1)); } }   // (the verges; on NIZKA the rock ledges are in them)
    for (const g of wallG) { const m = addM(g, wMat, true); if (m) m.userData.noAO = true; }   // (no shared contact strip on the faces: the rubble at their foot has its own shade)
    scen.addTo(sceneryGroup, matV, true, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: dAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: dAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    out.stats = { trees: nTrees, shrubs: nShrubs, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), walls: nWall, river: nRiver, views: views.length, parks: parks.length, far: !!FAR };   // (read by the tests)
    return out;
  }

  World.keep('VR', 'dades');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.dades = (scene, tex, opts) => buildDades(scene, tex, opts);
})();
