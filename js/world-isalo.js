/* =========================================================================
   WORLD — Isalo (theme 'isalo'): the RN7 across the grass plain at the foot of the Isalo sandstone massif in the south of Madagascar, past
   the rock called the Queen of Isalo (docs/proge/isalo.md). Its own builder (World.ext.isalo) in a file of its own, on World's shared corridor
   helpers (World.api: nrPrep's terrain from the track's dem and land cover, as Luanda) and the scenery data of js/data/isalo.js
   (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the golden grass and the red earth
   of the plain, the eroded sandstone outcrops where the ground rises (their pale ochre, pink and grey blocks, stacked and weathered), the
   fan palms and the small round-crowned trees of the plain, the tufts of the tall grass, white marker posts along the verges, and by the road
   on the left the Queen of Isalo, a sandstone rock like a seated figure with a crown (the model of assets/landmarks/isalo.glb, made in
   Blender by tools/znamenitost/, World.znamenitost; until it has loaded, or if it cannot, the simpler one built here). Farther out only the
   terrain from the heights and the far land with the massif. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, crH, crowdCtx, crowdFinish, crowdRun, cyl, ico, lerp, nrDem, nrDist, nrFarCut,
    nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });
  const QUEEN = [-1700.6, 851.4];   // the Queen of Isalo (the rock's OSM node, natural=rock), 30 m left of the road at 2.0 km

  // ---- the trees (unit height 1, instanced): 0 a fan palm (a stout grey trunk, a round head of stiff fan leaves), 1 a small round-crowned
  //      tree of the plain, 2 a tuft of the tall dry grass (squat, sunk), 3 the Pachypodium, 4 a low bush, 5 a termite mound ----
  function isTreeGeo(kind) {
    const g = new GB(kind === 2 || kind === 0), R = rng(2210 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {   // Bismarckia: a grey ringed trunk, widest at the foot, and a round head of stiff fans on their stalks; each fan is a cupped disc of
      // four triangles, its rim cut into pointed segments by the palms' own material (uv: the leaf's plane, -1..1, with 4 to a leaf; 400 the trunk, 800 a
      // stalk), the dead ones hang brown under the head. Built in the palm's true proportions: it is planted 0.8 as wide as high
      const W = 0.8, v3 = (p) => [p[0] / W, p[1], p[2] / W], n3 = (n) => { const q = [n[0] * W, n[1], n[2] * W], l = Math.hypot(q[0], q[1], q[2]) || 1; return [q[0] / l, q[1] / l, q[2] / l]; };
      const ad = (p, ...m) => { const q = p.slice(); for (const [v, k] of m) for (let i = 0; i < 3; i++) q[i] += v[i] * k; return q; };
      const ty = 0.655, C = [0, ty + 0.05, 0], bark = [0.55, 0.53, 0.48], ring = (y, r, n, c) => { const o = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU; o.push([v3([Math.cos(a) * r, y, Math.sin(a) * r]), n3([Math.cos(a), n, Math.sin(a)]), c]); } return o; };
      const T = [ring(-0.02, 0.045, 0.3, [0.5, 0.46, 0.4]), ring(0.09, 0.027, 0.15, bark), ring(0.57, 0.023, 0, bark), ring(0.67, 0.04, -0.3, [0.6, 0.55, 0.44])];   // (at the top the split bases of the leaves)
      g.dUV = [400, 0];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const a = T[j][i], b = T[j][i + 1], c = T[j + 1][i + 1], d = T[j + 1][i]; g.quadON(a[0], b[0], c[0], d[0], a[1], b[1], c[1], d[1], [0, a[0][1], 0], a[2], b[2], c[2], d[2]); }
      const NG = 22, ND = 4;
      for (let k = 0; k < NG + ND; k++) {
        const dry = k >= NG, t = dry ? 1 : k / (NG - 1), az = k * 2.39996 + (R() - 0.5) * 0.35, el = dry ? -1.12 - R() * 0.2 : 1.2 - 1.7 * Math.pow(t, 0.8) + (R() - 0.5) * 0.2, ce = Math.cos(el), se = Math.sin(el), ca = Math.cos(az), sa = Math.sin(az);
        const q = dry ? 0.07 : 0.1 + 0.055 * Math.sqrt(t), rl = (dry ? 0.15 : k < 3 ? 0.135 : 0.165) + R() * 0.02, wd = dry ? 0.6 : k < 3 ? 0.7 : 1, cup = dry ? 0.45 : 0.2 + R() * 0.16, ro = (R() - 0.5) * 0.9, be = 0.12 + R() * 0.3, cr = Math.cos(ro), sr = Math.sin(ro), cb = Math.cos(be), sb = Math.sin(be);
        const D = [ca * ce, se, sa * ce], U = [-ca * se, ce, -sa * se], S0 = [-sa, 0, ca], S1 = ad([0, 0, 0], [S0, cr], [U, sr]), N0 = ad([0, 0, 0], [U, cr], [S0, -sr]), D2 = ad([0, 0, 0], [D, cb], [N0, -sb]), N2 = ad([0, 0, 0], [N0, cb], [D, sb]);
        const o = ad([0, ty, 0], [D, q]), at = (x, y, z) => { const p = ad(o, [S1, x * wd * rl], [D2, y * rl], [N2, z * rl]); p[1] -= 0.02 * x * x; return p; };
        const cN = (p, n) => { const r = ad(p, [C, -1]), l = Math.hypot(r[0], r[1], r[2]) || 1; return n3(ad([0, 0, 0], [n, 0.75], [r, 0.45 / l])); }, u = (x, y) => [k * 4 + x, y];
        const old = !dry && k >= NG - 3, heart = dry ? [0.36, 0.3, 0.22] : [0.35, 0.41, 0.325], rim = dry ? [0.5, 0.42, 0.3] : old ? [0.5, 0.5, 0.36] : k % 3 ? [0.455, 0.525, 0.43] : [0.51, 0.57, 0.48];   // (silvery green; the lowest of the living turn yellow)
        const A = at(0, 1, -0.08), nO = cN(o, N2), nA = cN(A, ad(N2, [D2, 0.25])), inn = ad(o, [N2, -1]), io = v3(inn);
        for (const s of [-1, 1]) {
          const B = at(0.927 * s, 0.375, cup), E = at(0.695 * s, -0.719, cup * 0.7), nB = cN(B, ad(N2, [S1, -0.45 * s])), nE = cN(E, ad(N2, [S1, -0.4 * s], [D2, -0.15]));
          g.triON(v3(o), v3(A), v3(B), nO, nA, nB, io, heart, rim, rim, u(0, 0), u(0, 1), u(0.927 * s, 0.375));
          g.triON(v3(o), v3(B), v3(E), nO, nB, nE, io, heart, rim, rim, u(0, 0), u(0.927 * s, 0.375), u(0.695 * s, -0.719));
        }
        if (!dry) { const w = 0.008, c = [0.6, 0.6, 0.46], f = [800, 0]; g.triON(v3([S0[0] * w, ty, S0[2] * w]), v3([-S0[0] * w, ty, -S0[2] * w]), v3(o), n3(U), n3(U), n3(U), v3(ad([0, ty, 0], [U, -1])), c, c, c, f, f, f); }
      }
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.04, 0.45, 5, [0.33, 0.315, 0.3], null, 0.028);   // (thick grey bark)
      // (the crown: a dark core and five leafy lumps round and on it, each of its own green, so its outline is broken as a real crown's is)
      ico(g, 0, 0.62, 0, 0.33, 0.62, [0.2, 0.25, 0.145], R, 0.2);
      for (let k = 0; k < 5; k++) { const a = k * 1.257 + R() * 0.5, d = k === 4 ? 0.04 : 0.2 + R() * 0.05, u = (k === 4 ? 1.04 : 0.8) + R() * 0.22; nrLump(g, Math.cos(a) * d, k === 4 ? 0.82 : 0.66 + R() * 0.09, Math.sin(a) * d, 0.2 + R() * 0.05, 0.72, [0.255 * u, 0.305 * u, 0.185 * u], R, 0.34); }   // (dull, dark green: the leathery leaves of the tapia, Uapaca bojeri)
    } else if (kind === 2) {   // (a tussock of the savanna's dry grass: nine fans from the root up and outwards, each cut by the grass' material into fine stalks of uneven height (uv: across the fan, + 4 for each
      // fan, and along it); darker at the foot, the tips paler; unit colours, the instance brings the ground's colour at its place; lit from above as the ground, so the tussocks run into one cover)
      const ft = [0.66, 0.64, 0.6], up = (x, z) => { const l = Math.hypot(x, 1, z); return [x / l, 1 / l, z / l]; };
      for (const k of [0, 5, 2, 7, 4, 1, 6, 3, 8]) {   // (upright and leaning by turns: the first fans alone are a tussock too, grassLod)
        const a = k * 2.4 + R() * 0.4, lean = k < 4 ? 0.1 + R() * 0.12 : 0.26 + R() * 0.3, hh = (k < 4 ? 0.95 : 0.7) + R() * 0.25, w = (k < 4 ? 0.17 : 0.22) + R() * 0.05, ca = Math.cos(a), sa = Math.sin(a), rb = 0.02 + R() * 0.05;
        const b0 = [ca * rb, 0, sa * rb], t0 = [ca * lean - sa * w, hh, sa * lean + ca * w], t1 = [ca * lean + sa * w, hh, sa * lean - ca * w], u = 1.12 + R() * 0.3, c = [u * 1.03, u, u * 0.93], n = up(ca * 0.25, sa * 0.25);
        g.triON(b0, t0, t1, n, n, n, [0, -9, 0], ft, c, c, [4 * k, 0], [4 * k - 1, 1], [4 * k + 1, 1]);
      }
    } else if (kind === 4) {   // (a low bush of the scrub: three uneven leafy lumps on the ground)
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + R() * 0.5, d = k ? 0.24 : 0.05; nrLump(g, Math.cos(a) * d, 0.34 + R() * 0.12, Math.sin(a) * d, 0.36 - k * 0.05, 1.05, [0.285 + k * 0.03, 0.31 + k * 0.033, 0.2 + k * 0.012], R, 0.4); }
    } else if (kind === 5) {   // (a termite mound: a low blunt cone of hard bare earth, uneven, its foot spread on the ground; unit height and unit width at the foot, the instance brings the earth's colour)
      const K = 6, RG = [[-0.12, 0.6], [0.32, 0.34], [0.74, 0.17]], lum = [0.8, 0.92, 1.02];
      const ring = RG.map(([y, q]) => Array.from({ length: K }, (_, k) => { const a = k / K * TAU, u = q * (0.74 + R() * 0.52); return [Math.cos(a) * u + y * 0.05, y > 0 ? y + (R() - 0.5) * 0.16 : y, Math.sin(a) * u]; }));
      const nor = (p, ny) => { const l = Math.hypot(p[0], ny, p[2]) || 1; return [p[0] / l, ny / l, p[2] / l]; }, NY = [0.14, 0.24, 0.3], c = lum.map(v => [v, v, v]), I = [0.02, 0.3, 0];
      for (let j = 0; j < 2; j++) for (let k = 0; k < K; k++) {
        const m = (k + 1) % K, a = ring[j][k], b = ring[j][m], d = ring[j + 1][k], e = ring[j + 1][m], na = nor(a, NY[j]), nb = nor(b, NY[j]), nd = nor(d, NY[j + 1]), ne = nor(e, NY[j + 1]);
        g.triON(a, b, e, na, nb, ne, I, c[j], c[j], c[j + 1]); g.triON(a, e, d, na, ne, nd, I, c[j], c[j + 1], c[j + 1]);
      }
      for (let k = 0; k < K; k++) { const a = ring[2][k], b = ring[2][(k + 1) % K]; g.triON(a, b, [0.05, 1, 0], nor(a, 0.3), nor(b, 0.3), [0, 1, 0], I, c[2], c[2], c[2]); }
    } else {   // (Pachypodium rosulatum on the sandstone: the swollen pale grey trunk, a few short thick arms, small leaf tufts and yellow flowers)
      const bk = [0.74, 0.72, 0.66], lf = [0.4, 0.5, 0.24], fl = [0.98, 0.84, 0.22];
      ico(g, 0, 0.26, 0, 0.3, 0.95, bk, R, 0.12);
      for (let k = 0; k < 4; k++) {
        const a = k / 4 * TAU + R() * 0.5, ox = Math.cos(a) * 0.12, oz = Math.sin(a) * 0.12, hb = 0.3 + R() * 0.25;
        cyl(g, ox, 0.42, oz, 0.07, hb, 5, bk, null, 0.05);
        ico(g, ox, 0.42 + hb + 0.04, oz, 0.1, 0.6, lf, R, 0.3);
        if (k % 2 === 0) ico(g, ox + 0.04, 0.42 + hb + 0.12, oz, 0.05, 0.8, fl, R, 0.2);
      }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); if (kind === 0) geo.userData.treeH = 0; return geo;   // (the palms all stand where the map has them: the shared thinning of trees leaves them be)
  }
  const TEXM = [0.75, 0.69, 0.56];   // (isGroundTex's mean: what the ground's vertex colours are multiplied by; the bank has no texture)
  function isGroundTex() {   // the ground under the vertex colours (a tile of 14 m): the dry grass seen from above, tussock by tussock: fine stalks fanning out from the root and laid over by the trade wind, pale on the
    // sun's side, a feathered shade on the other (no round dark spots), and between them the bare reddish sand with the fallen straw on it
    const M = 14, S = LOD.tier === 0 ? 512 : 1024, E = 128, c = document.createElement('canvas'), c0 = document.createElement('canvas'), x = c.getContext('2d'), x0 = c0.getContext('2d'), r = rng(2213);
    const [SJ, SK] = LOD.tier === 0 ? ['rgba(122,94,56,0.19)', 'rgba(184,152,102,0.62)'] : ['rgba(108,80,44,0.3)', 'rgba(172,138,88,0.7)'];   // (a tussock's shade and its dark side: softer where the picture is too coarse for its stalks)
    c.width = c.height = S; c0.width = c0.height = E;
    const n1 = valueNoise2(2214, 15), n2 = valueNoise2(2215, 4), wr = (f, px, py) => { const i = px / M * E, j = py / M * E, u = px / M, v = py / M; return f(i, j) * (1 - u) * (1 - v) + f(i - E, j) * u * (1 - v) + f(i, j - E) * (1 - u) * v + f(i - E, j - E) * u * v; };
    const img = x0.createImageData(E, E), d = img.data;
    for (let j = 0; j < E; j++) for (let i = 0; i < E; i++) { const o = (j * E + i) * 4, k = 0.8 + wr(n1, i * M / E, j * M / E) * 0.1 + wr(n2, i * M / E, j * M / E) * 0.2; d[o] = 208 * k; d[o + 1] = 171 * k; d[o + 2] = 120 * k; d[o + 3] = 255; }
    x0.putImageData(img, 0, 0); x.drawImage(c0, 0, 0, S, S); x.scale(S / M, S / M); x.lineCap = 'round';
    const draw = (col, w, L, ox, oy) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (const [a, b, p, q] of L) { x.moveTo(a + ox, b + oy); x.lineTo(p + ox, q + oy); } x.stroke(); };
    const tile = (px, py, m, f) => { for (const ox of px < m ? [0, M] : px > M - m ? [0, -M] : [0]) for (const oy of py < m ? [0, M] : py > M - m ? [0, -M] : [0]) f(ox, oy); };
    for (let k = 0; k < 4200; k++) {   // (the fallen straw: short stalks lying any way, pale and brown)
      const px = r() * M, py = r() * M, a = r() * TAU, l = 0.05 + r() * 0.16, L = [[px, py, px + Math.cos(a) * l, py + Math.sin(a) * l]], col = k % 3 ? `rgba(${206 + r() * 26},${182 + r() * 24},${136 + r() * 20},0.55)` : 'rgba(120,90,52,0.45)';
      tile(px, py, 0.25, (ox, oy) => draw(col, 0.02, L, ox, oy)); }
    for (let k = 0; k < 2000; k++) {
      const px = r() * M, py = r() * M, t = wr(n1, px, py); if (t < 0.38 && r() < 0.75) continue;   // (thinner grass, the earth showing)
      const R0 = 0.14 + r() * 0.2 + r() * r() * 0.14, m = 14 + Math.floor(R0 * 42), L = [[], [], [], []];
      for (let q = 0; q < 10; q++) { const a = r() * TAU, l = R0 * (0.25 + r() * 0.6), u = px - R0 * 0.4 + Math.cos(a) * l * 0.5, v = py + R0 * 0.4 + Math.sin(a) * l * 0.5; L[0].push([u, v, u + Math.cos(a) * l * 0.7, v + Math.sin(a) * l * 0.7]); }
      for (let q = 0; q < m; q++) { const a = (q + r()) / m * TAU, l = R0 * (0.5 + r() * 0.65), u = Math.cos(a), v = Math.sin(a), lit = (u - v) * 0.7 + (r() - 0.5) * 1.3; L[lit > 0.6 ? 3 : lit > -0.35 ? 2 : 1].push([px + u * R0 * 0.1, py + v * R0 * 0.1, px + u * l + R0 * 0.2, py + v * l - R0 * 0.1]); }
      tile(px, py, 0.75, (ox, oy) => { draw(SJ, 0.05, L[0], ox, oy); draw(SK, 0.02, L[1], ox, oy); draw('rgba(209,181,128,0.72)', 0.02, L[2], ox, oy); draw('rgba(226,201,146,0.7)', 0.018, L[3], ox, oy); });
    }
    // brought to the mean above, so the vertex colours (the satellite's) stay the ground's colour; with the sand's fine grain
    const im = x.getImageData(0, 0, S, S), e = im.data, sum = [0, 0, 0]; for (let k = 0; k < e.length; k += 4) for (let q = 0; q < 3; q++) sum[q] += e[k + q];
    const kf = sum.map((v, q) => TEXM[q] * 255 * S * S / v); for (let k = 0; k < e.length; k += 4) { const u = 0.95 + r() * 0.1; for (let q = 0; q < 3; q++) e[k + q] = Math.min(255, e[k + q] * kf[q] * u); }
    x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildIsalo(scene, tex, opts) {
    const R = rng(2210), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = IS_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    // (a cheap 3D value noise for the looks worked out in the shader: rock, crowns, termite mounds)
    const SUM = 'float lfH( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }\n' +
      'float lfQ( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( lfH( i ), lfH( i + vec3( 1, 0, 0 ) ), f.x ), mix( lfH( i + vec3( 0, 1, 0 ) ), lfH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( lfH( i + vec3( 0, 0, 1 ) ), lfH( i + vec3( 1, 0, 1 ) ), f.x ), mix( lfH( i + vec3( 0, 1, 1 ) ), lfH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }';
    // the sandstone near the road (uv.x = 1, skala): uneven beds with dark partings and thin laminae in them, ochre and pink by turns, hollows and lumps lit from the sun, a grey crust on the tops and in patches on the walls,
    // dark streaks of water down them; everything else in this material has uv.x = 0 and stays as it is
    matV.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vSk;\nvarying vec4 vSl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSk = vec4( position, uv.x );\nvSl = vec4( 0.0, 1.0, 0.0, objectNormal.y );\n' +
        '#if NUM_DIR_LIGHTS > 0\nvSl.xyz = inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix );\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSk;\nvarying vec4 vSl;\n' + SUM).replace('#include <color_fragment>', '#include <color_fragment>\nif ( vSk.w > 0.5 ) {\nvec3 p = vec3( mod( vSk.x, 64.0 ), vSk.y, mod( vSk.z, 64.0 ) );\n' +
        'float n = lfQ( p * 2.6 ), up = clamp( vSl.w, 0.0, 1.0 ), y = p.y + 0.16 * n + 0.05 * p.x, bd = lfQ( vec3( 0.5, y * 4.2, 0.5 ) ), lm = lfQ( vec3( 3.5, y * 15.0, 0.5 ) );\n' +
        'vec3 c = diffuseColor.rgb * mix( vec3( 1.05, 0.99, 0.88 ), vec3( 1.0, 0.9, 0.87 ), bd ) * ( 0.8 + 0.3 * bd + 0.22 * lm ) * ( 0.66 + 0.34 * smoothstep( 0.0, 0.07, abs( bd - 0.47 ) + up ) );\n' +
        'c *= max( 0.5, 1.0 + 1.3 * ( n - lfQ( ( p + vSl.xyz * 0.12 ) * 2.6 ) ) );\n' +
        'float cr = smoothstep( 0.36, 0.64, lfQ( p * 0.9 + 9.0 ) * 0.65 + lfQ( p * 6.0 ) * 0.35 ) * ( 0.3 + 0.6 * up ), st = smoothstep( 0.55, 0.8, lfQ( vec3( p.x * 1.9, p.y * 0.22, p.z * 1.9 ) ) ) * ( 1.0 - up ) * 0.38;\n' +
        'diffuseColor.rgb = mix( c, dot( c, vec3( 0.3333 ) ) * vec3( 0.9, 0.88, 0.84 ), cr ) * ( 1.0 - st );\n}');
    };
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    // what keeps the trees and the rocks off (the Queen, the crowds, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    // ---- the ground under the Queen (14 m round) as the heights are, without the far terrain's noise, so that the model (built on the
    //      same heights) stands on it ----
    const [QX, QZ] = QUEEN, QR = 14;
    const queenW = (x, z) => { const d = Math.hypot(x - QX, z - QZ); return d > QR + 10 ? 0 : sstep(QR + 10, QR, d); };
    P.pad = (x, z, h) => { const w = queenW(x, z); return w > 0 ? lerp(h, nrDem(x, z), w) : h; };
    // the ground's colours (the dry season on the plain under the massif): the golden grass in patches of straw and paler, the red earth where
    // the grass is thin, the greener scrub and the trees' canopy in the gullies, the sandstone of the steep slopes (pale ochre and pink)
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2);
      let r = 0.98 + (m - 0.5) * 0.16, g = 0.82 + (m - 0.5) * 0.12 + (q - 0.5) * 0.06, b = 0.5 + (q - 0.5) * 0.08;
      const pale = sstep(0.55, 0.85, P.n2(x, z)) * 0.5; r = lerp(r, 1.04, pale); g = lerp(g, 0.94, pale); b = lerp(b, 0.66, pale);   // (the paler grass)
      const red = sstep(0.62, 0.86, P.n7(x, z)) * 0.7; r = lerp(r, 0.86, red); g = lerp(g, 0.5, red); b = lerp(b, 0.34, red);   // (the red earth)
      r = lerp(r, 0.7, sc * 0.5); g = lerp(g, 0.68, sc * 0.5); b = lerp(b, 0.38, sc * 0.5);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.4 + m * 0.06, can * 0.8); g = lerp(g, 0.44 + m * 0.05, can * 0.8); b = lerp(b, 0.24, can * 0.8);
      r = lerp(r, 0.66, cv * 0.7); g = lerp(g, 0.56, cv * 0.7); b = lerp(b, 0.38, cv * 0.7);
      const rk = sstep(0.92, 0.7, ny) * 0.95;
      r = lerp(r, 0.9 + q * 0.06, rk); g = lerp(g, 0.7 + q * 0.06, rk); b = lerp(b, 0.54 + q * 0.04, rk);
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.9, t); g = lerp(g, 0.7, t); b = lerp(b, 0.52, t); }   // (the red dust of the verges)
      o[0] = r; o[1] = g; o[2] = b; return o; };
    // another module's colours for the same structure (js/world-realizem9.js): World.isaloHooks.colFn(P, opts) returns a colFn or nothing
    { const H = World.isaloHooks; const f = H && typeof H.colFn === 'function' ? H.colFn(P, opts) : null; if (typeof f === 'function') P.colFn = f; }
    // the verge and the bank (the answers of 23. 12.: »bankina: barva tal, rahlo rdeča«): the ground's own colour with a slight red tint, not
    // the orange dust: the colours are asked as from 4 m out and then tinted (look only; the satellite's verge is as red as the grass around it)
    const rdec = (c, t) => { c[0] *= 1 + 0.03 * t; c[1] *= 1 - 0.06 * t; c[2] *= 1 - 0.1 * t; return c; };
    { const f0 = P.colFn; P.colFn = (x, z, ny, dd, cov, o) => { f0(x, z, ny, dd < 4 ? 4 : dd, cov, o); return dd < 4 ? rdec(o, sstep(4, 0.5, dd)) : o; }; }
    // the burnt grass (each dry season the plains along the RN7 are burnt for the grazing: docs/proge/isalo-raziskava.md) where it burnt in
    // the dry season of 2025, by the satellite (Copernicus Sentinel-2, 20 Aug against 4 and 19 Sep 2025; tools/isalo/pozgano.py): per 10 m
    // of the race 4 hex digits, bit k = the 10 m band k across the road, from 70 m left to 70 m right; the edges uneven by up to 5 m
    const BURN = '030003000200000000000000000000000000000000000000000000000000000000000000000000000000000000800780038007800f800f800f800f800f000f800f80070007800f800700078007800300070001800b800f80070007000780038003000f80' +
      '0f800f80078007800300010000000000000000000000000000000000000000000000000000000000008000000000000000000180018001000100038007000380030007000600070007000600030002000000000000000300010003000180018000000000' +
      '00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000' +
      '00000000010003000080018006000600070003000300060006000300020003000300030003000300018003800380038003800380030007800f000f0007000700078007800f00078007800f800f0007000400000000000000000000000060006000300030' +
      '003c003c003e007e003e000f0007000700070007000300000000000000020006000200270036002300070003000f0007000f006f003e003f007f003f007d0039001f000f000f0009000100010003000f0009000000010003000f08031c031e431e390e38' +
      '0438047c047c083800310001000300070003006700070403000c001400300030002000000000000200060007000700030003000300010020000000200001000100030201032303a003e001a003b000200000000000000000010000000000000000000018' +
      '003c003d002f002400000000000000200018002801b0000000030007000700030003000700020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000' +
      '0100018003800380010003000200000001000380038001c00380038001800300038003000200020003000300030003800380038007800380';
    const burnt = (x, z) => {
      const nn = nrNear(x, z); if (nn.i < 0 || nn.dd <= 3.5) return false;
      const k = Math.floor((dS(nn.i * ds) + (crH(x, z, 88) - 0.5) * 10) / 10), b = Math.floor((nn.lat + (crH(x, z, 89) - 0.5) * 10) / 10) + 7;
      return k >= 0 && k * 4 < BURN.length && b >= 0 && b < 14 && (parseInt(BURN.substr(k * 4, 4), 16) >> b & 1) === 1;
    };
    // the ground under the burnt grass is darker (the choice of 26. 12.: isalo-tla-2512 = A): 0.71 / 0.73 / 0.77 of its red, green, blue, as the visible
    // light by the satellite fell; how much of it is burnt between the middles of the table's 10 m cells, so the edge is soft; none on the bank and past 64 m
    const BD = [0.71, 0.73, 0.77];
    const bCel = (k, b) => (k >= 0 && k * 4 < BURN.length && b >= 0 && b < 14 ? parseInt(BURN.substr(k * 4, 4), 16) >> b & 1 : 0);
    const burnK = (x, z) => {
      const nn = nrNear(x, z); if (nn.i < 0 || nn.dd <= 2.6) return 0;
      const u = dS(nn.i * ds) / 10 - 0.5, v = nn.lat / 10 + 6.5, k = Math.floor(u), b = Math.floor(v), tu = u - k, tv = v - b;
      return lerp(lerp(bCel(k, b), bCel(k + 1, b), tu), lerp(bCel(k, b + 1), bCel(k + 1, b + 1), tu), tv) * sstep(2.6, 5, nn.dd) * sstep(64, 56, Math.abs(nn.lat));
    };
    { const f0 = P.colFn; P.colFn = (x, z, ny, dd, cov, o) => { f0(x, z, ny, dd, cov, o); const w = burnK(x, z); if (w > 0) for (let q = 0; q < 3; q++) o[q] *= lerp(1, BD[q], w); return o; }; }
    // how bright the ground is, place by place, by the satellite (the sixth round: docs/proge/isalo.md): Copernicus Sentinel-2 L2A of 12 Jan, 28 Mar and
    // 20 Aug 2025 (before the fire), the visible light of each 10 m cell against the median of the strip, as the game's colours are (^(1/2.2)), the mean of
    // the three (which agree: r = 0.94-0.98); per 10 m of the race 14 hex digits, digit b = the band b across the road, from 70 m left to 70 m right, 0.70 +
    // 0.05 * digit. The cells with crowns in them are 1, those of the road itself take their neighbour's. The brighter, the barer (r = -0.88 with NDVI)
    const TON = '2445799889aa854446777889a9554455655999a6643567755aab96433566666aabb6544556755aacca54354486699ccea4434677799bde894448777aacdfed346a988bbddfff347a888dddeffe3567688ddddefe5667999bbdeeff66799aabbbdfff' +
      '57aaa9999bdfff58a88bb77cefff7865aaa99bffff987b899aaddfff69bba77aacefffaba7444aabcfff7aa666688bbdfe6966666669bdff66666666669dde666666666669ec666666666677ca666666666669bb6666666666679866666666666665' +
      '6666666666666666666666666676112333366666591212222666668b2211233666668b520112266666795610122666667883333226666665555562266666455556433666665559c99336666655cbca23399766657762200aab9999666212266aaefe' +
      '666222244675df666022244545cb6660133444476b66622335566afc66623336668efe66623336679ac8666222244698896663344444668666666663344663666666633366746666688334586666666aa4446aa666666668858bc76666666889bba9' +
      '6666666aabbdb96666666668dcc96666677999dccb666667788bbbc86666688aaabccb6666677aaacdcb666668899acdca666667788accdb666667799abdbc666668888abbb96666677669bb966666666889bb85666666688aab856666655999bba5' +
      '346662299bbb7934667aa99bcb99247a8aa77ccc87248a966999db87566666666bdc96456663344acc743366633669c9443366644559a974556663355789746666633556885576554664488965765569944677857666777445776577767885577765' +
      '67877885567764668878855578647668788666677486799887766875667a9996667874665aa886678884657ab776679964688997766999746989988779a9969bab9886669995abc9a886688885cb978886657775db777884456776b8557884445785' +
      '9756999334557795567993344577745556633344575445677333346744466aa33333565547a8833323664567977332247745679773333368556768833334665454855333344554788886644557559bb99664575877ddbbb445775888ddecc5558777' +
      '8deecaa556777cafedbbbaa77abcadfdbaabb9abcfcffcaaaaaaaacfdffddccbb97bffa9dffbbbb99bffaacdd88bbbdeffb89a977778addfabb9777889bcefbba989999abdffbb89a99bbcbdedca98988bbbbcde889a999ccbccb97889988aabcda8' +
      '6888988bbbdcb96887988cccdbaa5898888bbddbbb47a977799bcbcc446aa88bbcabbb4467866bbcbbbb4457866aabbbba4457877bbdccba446887799ddcca4469a8877cdcb9446897755adcb9454566666adcba443467777accba333478888bddba' +
      '334468888bddcb444467799bcdca544457799abdc9544357799acdc9554456688acdc9444456688acbb95444455999abba54444559989abb554445588889a84544455778898644444447778865444443377788654433422666787543334225567775' +
      '44343337787774433443377886434334433777764344444337777643444443377777433345655887743244467558888433445675599885334556555bb985334565533aa8533345654449975333346553399754333456533998643365445448887333' +
      '8a755558897433996543388984337854433999533378544337784333876543399853335666433aa843336886544777433358864447765344478754488654444577655775643355456558855644444466677556443334555776654444334336666644' +
      '443333311665454433222116654434332224464644654365544655336876677666544389756666666688a9998bb77667874526b66778887652646778899a77a9a78778899a7688a9a999988845a899a8899888686787777889998d44757556699aab' +
      '5778755779bb88566774466acca78767444557bba99766433889cccb876664477abc9a6556622779ccba6556633667abb76546622777885464466227798854544666699ba95434466aaccbba844447988ddcbaa54347999ccfbbb64559a88eedaba9' +
      '567ab99ddaabb9788acbbffdabbb888bcbbffeabcb787adaaffbcdca777acaaeebcdb9776abbbdddbcb99577999ddbbcc96557977bbaacca8557777ddcbdcc7555755bbcbded4455966eebacea65577aadddbedc6445a88cccdddb5537888aabbdcc' +
      '5444666aabcddd6646755cc9ccdc8536666999aceb7334655889aded4433333889acdb4344333778bdcb3555544889cddc4576655aaabcdd4556566bbacdde5555666bbbcdee5666566cccccde5886766ddbbddd5888777bbbbded78789aabbcbded' +
      '6777b88aacbbde6766aaadddbdee6676988bbecdde6888a88ddddced6777977ffedefd7666766ffeeeff6656788bbddfbc7566788aacb9ba6567666bba999a4576766aa7879b4666655998599b977543399668acaa8433399968cc874433399b88bd' +
      '8754333bbb689c8865444bbb97bb587644499b9abc3677566bbbbabc3578766aabbabb336777799bbbbb3459866aa8bacd35579557789acd3459a77778aacb4449a887789aa95556a55aa899998859755aa8999899b9655aaa9998bbb9655ccba999' +
      'bcbb866bbb9999c99a777aa89aaa88767778879aa9a65557777889aa';
    const tCel = (k, b) => { const v = k >= 0 && b >= 0 && b < 14 ? parseInt(TON[k * 14 + b], 16) : NaN; if (!(v >= 0)) return 1; const f = 0.7 + 0.05 * v; return f > 1 ? 1 + (f - 1) * 0.3 : 1 + (f - 1) * 0.75; };   // (damped, an estimate: at the full measure the bare places burn out to white in the game's sun)
    const tonK = (x, z) => {   // (between the middles of the cells, none on the bank, going out softly from 36 to 64 m)
      const nn = nrNear(x, z); if (nn.i < 0 || nn.dd <= 2.6) return 1;
      const u = dS(nn.i * ds) / 10 - 0.5, v = nn.lat / 10 + 6.5, k = Math.floor(u), b = Math.floor(v), tu = u - k, tv = v - b, w = sstep(2.6, 7, nn.dd) * sstep(64, 36, Math.abs(nn.lat));
      return lerp(1, lerp(lerp(tCel(k, b), tCel(k + 1, b), tu), lerp(tCel(k, b + 1), tCel(k + 1, b + 1), tu), tv), w);
    };
    { const f0 = P.colFn; P.colFn = (x, z, ny, dd, cov, o) => { f0(x, z, ny, dd, cov, o); const w = tonK(x, z); for (let q = 0; q < 3; q++) o[q] *= w; return o; }; }
    // the hue: the game's warm sun and its grading draw the plain yellower than the satellite sees it (on the screen R/G 1.12 and B/G 0.73 against 1.17 and 0.86), so the
    // ground is turned a little of the way back to the red sand and the straw-coloured grass, just as bright as before
    const HUE = [1.012, 0.994, 1.01];
    { const f0 = P.colFn; P.colFn = (x, z, ny, dd, cov, o) => { f0(x, z, ny, dd, cov, o); for (let q = 0; q < 3; q++) o[q] *= HUE[q]; return o; }; }
    const tlaC = (x, z, t) => rdec(P.colFn(x, z, 1, 9, 0, [0, 0, 0]), t);   // (the open flat ground's colour at (x, z), tinted)
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(isGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the verges between the asphalt, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.5), -0.08), lift(bar + 2.6, -0.2), lift(bar + 4.2, -0.4)];
    };

    /* ---- the side roads of OpenStreetMap at the road (World.cesta.stranske, as Livorno: look only; T.bl / T.br, the bank and the driving
       stay as they are): their asphalt up to ~60 m, the mouths with the posts, the edge line and the bank open at each mouth ---- */
    const fA = (f) => Math.min(N - 2, Math.max(0, Math.floor(f)));
    const PtF = (f, o, y) => { const a = fA(f), t = clamp(f - a, 0, 1); if (t < 1e-4) return Pt(a, o, y); if (t > 1 - 1e-4) return Pt(a + 1, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const barF = (f, side) => { const a = fA(f), t = clamp(f - a, 0, 1), B = side > 0 ? T.br : T.bl; return t < 1e-4 ? B[a] : t > 1 - 1e-4 ? B[a + 1] : lerp(B[a], B[a + 1], t); };
    const wF = (f) => { const a = fA(f), t = clamp(f - a, 0, 1); return t < 1e-4 ? T.wAt(a) : t > 1 - 1e-4 ? T.wAt(a + 1) : lerp(T.wAt(a), T.wAt(a + 1), t); };
    const edgeL = (f, si) => { const w = wF(f); return si ? [PtF(f, w - 0.36, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.36, 0.034)]; };
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const SR = World.cesta && World.cesta.stranske && def.stranske && def.stranske.length ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => 0.82 * secT[i] - 0.03, odprta: true, barva: false }) : null;
    const tek = (si, bit, a, b) => (SR ? SR.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const naSR = (x, z) => { if (SR) for (const k of SR.krogi) if ((x - k[0]) ** 2 + (z - k[1]) ** 2 < k[2] * k[2]) return true; return false; };
    let nStb = 0;
    if (SR) { out.cestaRob = (out.cestaRob || []).concat(SR.ustja); for (const k of SR.krogi) exclPush(k[0], k[1], k[2]); out.stranske = SR.n; }

    /* ---- the road: asphalt (patched in sections, darker on the racing line), white edge lines and the centre line by the country's rules
       (World.cesta's crte); the chequered lines at the start and at the finish ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null, CL = CZ ? CZ.at : null;
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 50 + Math.floor(crH(k, 3, 41) * 70), t = 0.88 + crH(k, 5, 41) * 0.16; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.82 - 0.1 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.03; return [k * 1.02, k, k * 0.97]; };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1, pc = 0;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const wl = [0.9, 0.9, 0.86], cl = CL ? CL[i] : 0, e0 = SR ? 0 : 4, lp = SR ? [] : [Pt(i, -w + 0.22, 0.034), Pt(i, -w + 0.36, 0.034), Pt(i, w - 0.36, 0.034), Pt(i, w - 0.22, 0.034)];
        if (cl) lp.push(Pt(i, -0.07, 0.034), Pt(i, 0.07, 0.034));
        if (!lp.length) { pl = -1; pc = 0; continue; }
        const l = gl.row(lp, lp.map(() => wl));
        if (pl >= 0) { if (!SR) { gl.link(pl, l, 0, 1); gl.link(pl, l, 2, 3); } if (cl && pc) gl.link(pl, l, e0, e0 + 1); } pl = l; pc = cl;
      }
      if (SR) { const wx = [0.9, 0.9, 0.86]; for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) { let p = -1; for (const f of run) { const l = gl.row(edgeL(f, si), [wx, wx]); if (p >= 0) gl.link(p, l, 0, 1); p = l; } } }
      addM(gr, aMat); addM(gl, lMat);
    }
    {   // the chequered lines: the start, the finish
      const gq = new GB(true), HYp = (p) => T.hy[p[3]];
      for (const s0 of [sStart, sFin]) {
        const w = T.wAt(T.idx(s0)), uM = Math.round(w * 2 / 0.8) / 16;
        const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w);
        gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br): on the open plain a low earth bank with white marker posts on it (the posts every 25 m, the bank
       keeps the car on the road as the walls do elsewhere); at the start and at the finish white walls with a catch fence and the crowd behind
       it; a barrier across the road at both its ends ---- */
    const finA = dFin + 60, startArea = (i) => { const d = dS(i * ds); return d < 140 || (d > dFin - 100 && d < finA); };   // (the walls end 60 m past the line: the plain beyond it has the bank)
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 the low bank, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    // the earth of the bank is loose: from sample to sample its crest is up to 8 cm lower, its outer foot up to 0.5 m wider, its colour the
    // ground's beside it with a slight red tint, here redder, there paler (look only: the barrier line stays); vis: 0 … 1, the bank sinks into the ground at a side road's mouth
    const wallRow = (gr, f, side, k, vis = 1) => {
      const i = Math.floor(f), bar = barF(f, side), tone = 0.94 + crH(i >> 3, side, 73) * 0.1;
      let p, c;
      if (k === 1) { const o = side * (bar + 0.1), o2 = side * (bar + 0.5); p = [PtF(f, o, -0.5), PtF(f, o, 1.07), PtF(f, o, 1.15), PtF(f, o2, 1.15)]; c = [whD, wh, wh, wh]; }
      else {
        const o = side * (bar - 0.4), o1 = side * (bar + 0.2), o2 = side * (bar + 1.4), h = (q) => lerp(-0.2, 0.62 - 0.08 * crH(i, side, q), vis), rd = 0.55 * crH(i, side, 76), gs = 0.5 * crH(i, side, 77);
        p = [PtF(f, o, lerp(-0.25, -0.1, vis)), PtF(f, o1, h(74)), PtF(f, o2, h(75)), PtF(f, side * (bar + 2.4 + 0.5 * crH(i, side, 78)), -0.3)];
        c = p.map((q, n) => { const g = tlaC(q[0], q[2], n === 0 ? 0.6 + rd : n === 1 ? 0.4 + rd : n === 2 ? 0.4 + gs * 0.4 : 0.3), u = tone * (n === 3 ? 0.92 : n === 0 ? 0.97 : 1.03); return [g[0] * u, g[1] * u, g[2] * u]; });   // (the ground's colour, slightly red: the loose earth; with the ground's texture, the grass on it: bMat)
      }
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c, p.map(q => [q[0] / 14, -q[2] / 14]));   // (the texture runs on from the ground: only bMat has it)
    };
    const bMat = gMat.clone(); bMat.side = THREE.DoubleSide;   // (the bank: the ground's material, grown over as the plain beside it)
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gw = new RB(), gb = new RB(true);
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) {
        let prev = -1, pk = -1;
        const f0 = run.z0 ? run[0] : -1e9, f1 = run.z1 ? run[run.length - 1] : 1e9, vis = (f) => sstep(0, 4, Math.min(f - f0, f1 - f) * ds);   // (the bank's end at a mouth: 4 m, one more station inside it)
        const fs = run.slice(); for (const x of [f0 + 2 / ds, f1 - 2 / ds]) if (x > run[0] && x < run[run.length - 1] && !run.includes(x)) fs.push(x); fs.sort((a, b) => a - b);
        for (const f of fs) {
          const i = fA(f) + (f >= N - 1 ? 1 : 0), k = kindAt(i);
          if (prev >= 0 && k !== pk) { const gr = pk === 1 ? gw : gb; gr.link(prev, wallRow(gr, f, side, pk, vis(f)), 0, 3); prev = -1; }
          const gr = k === 1 ? gw : gb, r = wallRow(gr, f, side, k, vis(f)); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      if (!gw.empty) addM(gw, rMat, true);
      if (!gb.empty) addM(gb, bMat, true);
    }
    { const bk = new Int8Array(N); for (let i = 0; i < N; i++) bk[i] = kindAt(i) ? 1 : -1; out.barKind = (i) => bk[i]; }   // (Render: what stands on the barrier line at sample i: 1 the white wall at the start and the finish, -1 the low earth bank: a wall strike breaks grit off the wall only)
    if (SR) { const bk0 = out.barKind, rz = SR.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(128, true);
    for (let d = 140; d < L - sStart - 2; d += 25) if (d < dFin - 100 || d > finA) for (const side of [-1, 1]) {   // the white marker posts on the bank (a red band on top)
      const i = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.4), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, g = scen.get(x, z), y = T.hy[i] + 0.5;
      if (naSR(x, z) || (SR && SR.rez[side > 0 ? 1 : 0][i] & 1)) continue;
      box(g, x, y, z, 0.18, 0.75, 0.18, T.hd[i], [0.94, 0.94, 0.92]); box(g, x, y + 0.75, z, 0.19, 0.18, 0.19, T.hd[i], [0.78, 0.16, 0.14]);
    }
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, finA]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15); if (SR && SR.rez[side > 0 ? 1 : 0][i] & 1) { pr = -1; continue; }
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nStone = 0;

    /* ---- the Queen of Isalo: the simple one (one mesh) until the model of assets/landmarks/isalo.glb has loaded (World.znamenitost): a
       weathered sandstone block, on it the seated figure's body and shoulders, the head and its knobs (the crown), a scree of blocks at
       its foot ---- */
    {
      const gQ = new GB(), y = nrDem(QX, QZ), sa = [0.86, 0.68, 0.5], saD = [0.7, 0.54, 0.42], saG = [0.62, 0.58, 0.52], Rq = rng(2220), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = false;
      ico(gQ, QX, y + 1.2, QZ, 5.6, 0.45, saD, Rq, 0.18);   // (the block)
      ico(gQ, QX + 0.4, y + 4.6, QZ - 0.3, 3.2, 1.0, sa, Rq, 0.14);   // (the body)
      ico(gQ, QX - 1.6, y + 5.6, QZ + 0.2, 1.6, 0.8, saD, Rq, 0.15); ico(gQ, QX + 2.4, y + 5.6, QZ - 0.6, 1.6, 0.8, saD, Rq, 0.15);   // (the shoulders)
      ico(gQ, QX + 0.4, y + 8.6, QZ - 0.3, 1.5, 1.15, sa, Rq, 0.1);   // (the head)
      for (let k = 0; k < 3; k++) ico(gQ, QX + 0.4 + (k - 1) * 0.8, y + 10.3 + (k === 1 ? 0.3 : 0), QZ - 0.3, 0.45, 1.5, saG, Rq, 0.1);   // (the crown)
      for (let k = 0; k < 9; k++) { const a = Rq() * TAU, d = 5 + Rq() * 4, bx = QX + Math.cos(a) * d, bz = QZ + Math.sin(a) * d; nrLump(gQ, bx, nrDem(bx, bz) - 0.3, bz, 0.6 + Rq() * 1.1, 0.7, vary(saD, Rq, 0.08), Rq, 0.25); }
      API.ROCK_SMOOTH = rs;
      const qm = new THREE.Mesh(gQ.geometry(), matV); qm.castShadow = qm.receiveShadow = true; qm.matrixAutoUpdate = false; root.add(qm);
      exclPush(QX, QZ, QR); nStone++;
      out.queen = qm; out.marks = { 'Kraljica Isala': QUEEN.slice() };
      // (the model's level by the distance is measured from the LOD's own place: at height 0, 829 m under the ground, the near one never showed; so the LOD stands on the ground and its two meshes hang as much lower)
      if (World.znamenitost) out.landmarkLoad = World.znamenitost.add('isalo', root, { x: QX, z: QZ, fallback: qm, out }).then((ok) => { const L = out.landmark;
        if (ok && L) { L.position.y = y; for (const m of L.children) m.position.y = -y; L.updateMatrixWorld(true); } return ok; });
    }

    const pachy = [];
    /* ---- the sandstone outcrops within 60 m of the road: where the ground rises steeply (the massif's foot) and in patches on the plain,
       weathered blocks and towers of the bedded sandstone (docs/proge/isalo-raziskava.md): flat tops, sheer sides cut by upright joints, thin beds
       standing out and falling back, ochre and pink with a grey crust on top ---- */
    {
      const RK = [[0.82, 0.66, 0.5], [0.83, 0.68, 0.56], [0.78, 0.67, 0.56], [0.74, 0.65, 0.55]], CRUST = [0.62, 0.59, 0.54];
      const skala = (g, x, z, beds, c) => {   // beds: [bottom, top, radius, the middle's offset x, z], from the ground up; one outline with its joints through all of them, each cut into beds of 0.3-0.7 m
        const K = 10, rot = crH(x, z, 101) * TAU, el = 0.72 + crH(x, z, 102) * 0.2, out1 = [];
        for (let k = 0; k < K; k++) {   // (between a block and an oval; the joints: a corner drawn in)
          const a = (k + (crH(x + k, z, 103) - 0.5) * 0.5) / K * TAU, sq = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), 0.25), j = crH(x + k, z, 104) < 0.22 ? 0.8 : 1;
          const r = (0.84 + crH(x + k, z, 105) * 0.2) * (0.5 + 0.5 * sq) * j; out1.push([Math.cos(a) * r, Math.sin(a) * r * el, j < 1 ? 0.72 : 1]);
        }
        const cr = Math.cos(rot), sr = Math.sin(rot); let below = null, n = 0;
        {   // (the sand weathered off the rock, heaped at its foot and running out into the ground: no hard line where the rock meets the grass)
          const r0 = beds[0][2], sk = (k, m) => { const [u, v] = out1[k % K], w = crH(x + k % K, z, 112), f = r0 * (m ? 1.22 + w * 0.4 : 0.9), px = x + (u * cr - v * sr) * f, pz = z + (u * sr + v * cr) * f; return [px, nrGround(px, pz) + (m ? -0.05 : 0.14 + 0.12 * Math.min(2, r0) * (0.5 + w)), pz]; };
          const sc = (p, m) => tlaC(p[0], p[2], m ? 0.1 : 1).map((v, q) => v * TEXM[q] * (m ? 1 : 0.9));
          for (let k = 0; k < K; k++) { const a = sk(k, 0), b = sk(k + 1, 0), d = sk(k + 1, 1), e = sk(k, 1), ca = sc(a, 0), cb = sc(b, 0), cd = sc(d, 1), ce = sc(e, 1); g.quadO(a, b, d, e, ca, [x, beds[0][0] - r0 * 3, z], null, [ca, cb, cd, ce]); }
        }
        g.dUV = [1, 0];   // (rock from here on: its beds, crust and streaks are drawn by the material)
        const ring = (r, y, ox, oz, q) => out1.map(([u, v], k) => { const f = r * (1 + (crH(x + k, z + q, 106) - 0.5) * 0.07), px = x + ox + (u * cr - v * sr) * f, pz = z + oz + (u * sr + v * cr) * f; return [px, q < 0 ? nrGround(px, pz) - 0.35 : y, pz]; });
        const mixC = (a, b, t, k) => [0, 1, 2].map(q => (a[q] + (b[q] - a[q]) * t) * k);
        beds.forEach(([y0, y1, r, ox, oz], b) => {
          const m = Math.max(1, Math.round((y1 - y0) / 0.55)), ctr = [x + ox, (y0 + y1) / 2, z + oz];
          const cap = (R1, y, t) => { const top = [ctr[0], y + r * 0.04, ctr[2]]; for (let k = 0; k < K; k++) { const w = 0.9 + crH(x + k, z + n, 107) * 0.16, cc = mixC(c, CRUST, t, w); g.triO(top, R1[k], R1[(k + 1) % K], cc, [ctr[0], y - r, ctr[2]]); } };
          for (let i = 0; i < m; i++, n++) {
            const h0 = y0 + (y1 - y0) * i / m, h1 = y0 + (y1 - y0) * (i + 1) / m, hq = crH(x + n, z, 108), rr = r * (i === m - 1 ? 1 : 0.9 + hq * 0.14) * (1 - 0.05 * i / m), tone = 0.86 + crH(x + n, z, 109) * 0.24;
            const lo = below && i ? below : ring(rr * 0.965, h0, ox, oz, n || -1), hi = ring(rr, h1, ox, oz, n), cb = mixC(c, RK[Math.floor(crH(x + n, z, 110) * 4)], 0.6, tone);
            if (below && !i) for (let k = 0; k < K; k++) { const q = (k + 1) % K; g.quadO(below[k], below[q], lo[q], lo[k], mixC(cb, CRUST, 0.4, 0.8), [ctr[0], h0 - r * 3, ctr[2]]); }   // (the ledge on the block below, or the cap's shaded underside)
            for (let k = 0; k < K; k++) { const q = (k + 1) % K, w = (0.94 + crH(x + k, z + n, 111) * 0.12), gr = i === m - 1 ? 0.35 : 0.08, dk = mixC(cb, CRUST, gr * 0.5, w * 0.72), lt = mixC(cb, CRUST, gr, w);
              const D = (v, e) => v.map(t => t * e); g.quadO(lo[k], lo[q], hi[q], hi[k], lt, ctr, null, [D(dk, out1[k][2]), D(dk, out1[q][2]), D(lt, out1[q][2]), D(lt, out1[k][2])]); }
            below = hi;
          }
          if (b === beds.length - 1 || beds[b + 1][2] < r) { cap(below, y1, 0.65); below = null; }   // (its flat top; the next block stands on it)
        });
        g.dUV = null;
      };
      const Lt = NRC * 32; let nR = 0, nTow = 0;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 14) for (let xx = xa; xx < xa + Lt; xx += 14) {
          const x = xx + (crH(xx, zz, 51) - 0.5) * 10, z = zz + (crH(xx, zz, 52) - 0.5) * 10, rd = nrDist(x, z);
          if (rd < 9 || rd > 60 || excluded(x, z)) continue;
          const e = 3, sl = Math.hypot(nrDem(x + e, z) - nrDem(x - e, z), nrDem(x, z + e) - nrDem(x, z - e)) / (2 * e);
          const p = sl > 0.35 ? 0.8 : sl > 0.2 ? 0.35 : 0;   // (on the slopes only: the sources have no rocks on the flat grass)
          if (crH(x, z, 53) > p) continue;
          const g = scen.get(x, z), big = sl > 0.25 && rd > 18, r0 = (big ? 2.2 : 1.0) + crH(x, z, 54) * (big ? 3.2 : 1.6), y = nrGround(x, z), c = RK[Math.floor(crH(x, z, 55) * RK.length)];
          if (!big) skala(g, x, z, [[y - 0.4, y + r0 * 0.34, r0, 0, 0]], c);
          else {
            const beds = [[y - 0.4, y + r0 * 0.58, r0, 0, 0]];
            if (crH(x, z, 56) < 0.6) beds.push([y + r0 * 0.58, y + r0 * 1.12, r0 * 0.6, (crH(x, z, 57) - 0.5) * r0 * 0.7, (crH(x, z, 58) - 0.5) * r0 * 0.7]);   // (a block left on it)
            else if (rd > 22 && crH(x, z, 60) < 0.5) {   // (a ruiniform tower: one column the joints have cut free, stepping in a little at the softer beds, the cap wider again where the harder bed holds)
              let yy = y + r0 * 0.58, rr = r0 * 0.6, ox = (crH(x, z, 63) - 0.5) * r0 * 0.4, oz = (crH(x, z, 67) - 0.5) * r0 * 0.4; const nb = 3 + Math.floor(crH(x, z, 61) * 3);
              for (let k = 0; k < nb; k++) { const last = k === nb - 1, h = rr * (last ? 0.42 : 0.55 + crH(x, z, 90 + k) * 0.35);
                beds.push([yy, yy + h, last ? rr * 1.16 : rr, ox, oz]); yy += h; rr *= 0.86 + crH(x, z, 70 + k) * 0.1; ox += (crH(x, z, 80 + k) - 0.5) * 0.12 * rr; }
              nTow++;
            }
            skala(g, x, z, beds, c);
          }
          if (crH(x, z, 64) < (big ? 0.35 : 0.15)) pachy.push([x + (crH(x, z, 65) - 0.5) * r0 * 1.6, z + (crH(x, z, 66) - 0.5) * r0 * 1.6]);
          exclPush(x, z, r0 + 1); nR++;
        }
      }
      out.rocks = nR; out.towers = nTow;
    }

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; a banner at the finish too ---- */
    const TB = World.table ? World.table.on(out, T, { at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      if (TB) TB.frame(s0 === sFin ? 1 : 0, i);
      else {
        for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
        box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.12, 0.5, 0.26]);
        box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.78, 0.16, 0.14]);
      }
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.95, 0.95, 0.93], [0.8, 0.12, 0.12], [0.12, 0.52, 0.26], [0.95, 0.78, 0.15], [0.2, 0.4, 0.7]];
      for (let d = -100; d < 130; d += 18) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        if (naSR(px, pz)) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, by the Queen, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      const at = { 'Kraljica Isala': [60, 1, 0.3] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
        const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded });
      }
    }

    /* ---- the trees, within 60 m of the road only: fan palms and small round-crowned trees standing alone on the grass, more of them in the
       gullies and on the scrub, tufts of the tall grass; the ground under the crowns turns darker (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    const windSh = tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    // the leaves and the earth of the termite mounds (no vertices of their own; fading out with the distance; in the camera's space, a Lambert material has no cameraPosition). Over a crown's green clumps of leafy twigs, 0.13 m,
    // lit on the sun's side and dark in the gaps between, with the leaves in them, 5 cm, and its outline cut by them, so it is leafy and not a smooth lump; the green of leathery leaves is dull and greyish (the trunks stay as they are).
    // A mound is rough in the same way: washed-out hollows and lumps of hard earth
    const grudSh = (earth) => (sh) => { windSh(sh);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vLf;\nvarying vec4 vLs;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nmat3 lfM = mat3( instanceMatrix );\nvec3 lfS = vec3( dot( lfM[0], lfM[0] ), dot( lfM[1], lfM[1] ), dot( lfM[2], lfM[2] ) ), lfV = - ( modelViewMatrix * ( instanceMatrix * vec4( position, 1.0 ) ) ).xyz;\n' +
        'vLf = vec4( lfM * position + mod( instanceMatrix[3].xyz * 0.37, 16.0 ), smoothstep( 170.0, 70.0, length( lfV ) ) );\nvLs = vec4( 0.0, 1.0, 0.0, dot( normalize( normalMatrix * ( lfM * ( objectNormal / lfS ) ) ), normalize( lfV ) ) );\n' +
        '#if NUM_DIR_LIGHTS > 0\nvLs.xyz = inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix );\n#endif\n#else\nvLf = vec4( 0.0 );\nvLs = vec4( 0.0, 1.0, 0.0, 1.0 );\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vLf;\nvarying vec4 vLs;\n' +
        SUM)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + (earth ?
          'if ( vLf.w > 0.0 ) {\nfloat lc = lfQ( vLf.xyz * 5.0 ), lt = lc - lfQ( ( vLf.xyz + vLs.xyz * 0.08 ) * 5.0 ), lq = lfQ( vLf.xyz * 16.0 );\nif ( vLs.w < ( lc * 0.6 + lq * 0.4 - 0.36 ) * 1.5 * vLf.w ) discard;\n' +
          'diffuseColor.rgb *= mix( 1.0, max( 0.3, 0.74 + 0.34 * lc + 1.2 * lt ) * ( 0.84 + 0.32 * lq ), vLf.w );\n}' :
          'if ( vColor.g > vColor.r * 1.06 && vColor.g > vColor.b * 1.35 ) {\ndiffuseColor.rgb *= vec3( 1.1, 0.98, 1.12 );\nif ( vLf.w > 0.0 ) {\n' +
          'float lc = lfQ( vLf.xyz * 7.5 ), lt = lc - lfQ( ( vLf.xyz + vLs.xyz * 0.05 ) * 7.5 ), lq = lfQ( vLf.xyz * 23.0 );\nif ( vLs.w < ( lc * 0.6 + lq * 0.4 - 0.33 ) * 1.9 * vLf.w ) discard;\n' +
          'diffuseColor.rgb *= mix( vec3( 1.0 ), max( 0.3, 0.7 + 0.5 * smoothstep( 0.22, 0.72, lc ) + 0.75 * lt ) * ( 0.62 + 0.76 * lq ) * mix( vec3( 0.98, 1.0, 0.98 ), vec3( 1.05, 1.0, 0.94 ), lc ), vLf.w );\n}\n}'));
    };
    tMat.onBeforeCompile = grudSh(false);
    tMat.customProgramCacheKey = () => 'isTreeWind';
    const zMat = API.ownRnd(() => new THREE.MeshLambertMaterial({ vertexColors: true })); zMat.onBeforeCompile = grudSh(true); zMat.customProgramCacheKey = () => 'isTreeWindEarth';
    const gsMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });   // (the grass: a blade is one triangle, both its faces lit as the front)
    gsMat.onBeforeCompile = (sh) => { windSh(sh);   // (the light of the back faces is never used, so it is not worked out either: '#undef' drops it)
      sh.vertexShader = '#undef DOUBLE_SIDED\n' + sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vSt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +   // (x, y in the fan, its lean and its random number: the same at its three corners)
        'float sF = floor( uv.x * 0.25 + 0.5 ), sR = 0.0;\n#ifdef USE_INSTANCING\nsR = fract( instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 5.3 );\n#endif\n' +
        'vSt = vec4( uv.x - sF * 4.0, uv.y, 0.1 * sin( sF * 2.3 + sR * 6.3 ), fract( sF * 0.37 + sR * 7.1 ) );');
      // a fan's stalks: 8 to a fan, each of its own height and shade, thinner towards the tip and never thinner than a pixel, so that far off they close into a tuft
      sh.fragmentShader = '#undef DOUBLE_SIDED\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSt;').replace('#include <color_fragment>', '#include <color_fragment>\n' +
        'float sX = ( vSt.x / max( vSt.y, 0.02 ) * 0.5 + 0.5 + vSt.z * vSt.y * vSt.y ) * 8.0, sK = floor( sX ), sH = fract( sK * 0.618 + vSt.w );\n' +
        'float sT = vSt.y / ( 0.5 + 0.5 * sH ), sW = max( 0.3 * ( 1.0 - sT * sT * 0.7 ) / max( vSt.y, 0.3 ), 0.75 * fwidth( sX ) );\n' +
        'if ( sT > 1.0 || abs( sX - sK - 0.5 ) * 2.0 > sW ) discard;\ndiffuseColor.rgb *= 0.84 + 0.34 * fract( sH * 7.7 );'); };
    gsMat.extensions = { derivatives: true };
    gsMat.customProgramCacheKey = () => 'isGrassStalks';
    // the fan palms: a leaf's rim cut into some twenty stiff pointed segments, each folded along its middle (one half lighter), the undersides in
    // the shade (true back faces, waxy and so paler), rings round the trunk; far off, where a segment is under a pixel, the leaf closes into a plain fan
    const pMat = API.ownRnd(() => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    pMat.onBeforeCompile = (sh) => { windSh(sh);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPm = vec3( uv, position.y );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm;').replace('#include <color_fragment>', '#include <color_fragment>\n' +
        'float pF = floor( vPm.x * 0.25 + 0.5 ), pX = vPm.x - pF * 4.0, pS = atan( pX, vPm.y + 0.0001 ) * 4.2, pW = fwidth( pS ), pY = fwidth( vPm.z ) * 30.0;\n' +
        'if ( pF < 50.0 ) {\nfloat pK = floor( pS ), pH = fract( sin( pK * 12.99 + pF * 7.13 ) * 437.58 ), pQ = fract( pS ) - 0.5, pU = ( length( vec2( pX, vPm.y ) ) - 0.54 ) / ( 0.22 + 0.07 * pH );\n' +
        'if ( pU > 1.0 || abs( pQ ) * 2.0 > max( 1.0 - 0.3 * pU - 0.7 * pU * pU * pU, pW * 1.2 - 0.4 ) ) discard;\n' +
        'diffuseColor.rgb *= ( 1.0 + 0.2 * clamp( 1.3 - 1.6 * pW, 0.0, 1.0 ) * ( smoothstep( - 0.1 - pW, 0.1 + pW, pQ ) * 2.0 - 1.0 ) ) * ( 0.93 + 0.14 * pH );\n' +
        'if ( ! gl_FrontFacing ) diffuseColor.rgb *= 1.35;\n} else if ( pF < 150.0 ) diffuseColor.rgb *= 1.0 - 0.24 * clamp( 1.3 - 1.6 * pY, 0.0, 1.0 ) * smoothstep( 0.5, 1.0, fract( vPm.z * 30.0 ) );'); };
    pMat.extensions = { derivatives: true };
    pMat.customProgramCacheKey = () => 'isTreeWindPalm';
    const pDep = API.ownRnd(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));   // (and their shadow: the same rim of points, of every second leaf, so that light falls between them)
    pDep.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPm = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPm;').replace('#include <map_fragment>', '#include <map_fragment>\n' +
        'float pF = floor( vPm.x * 0.25 + 0.5 ), pX = vPm.x - pF * 4.0, pU = ( length( vec2( pX, vPm.y ) ) - 0.54 ) * 3.9;\n' +
        'if ( pF < 50.0 && mod( pF, 2.0 ) > 0.5 || pU > 1.0 || abs( fract( atan( pX, vPm.y + 0.0001 ) * 4.2 ) - 0.5 ) * 2.0 > 1.0 - 0.3 * pU - 0.7 * pU * pU * pU ) discard;'); };
    pDep.customProgramCacheKey = () => 'isPalmFanSh';
    // the grass by its distance: its pieces are small, and one farther from the camera draws fewer of its tufts (they are planted in a random order, so
    // the first ones cover the whole piece) and fewer blades of each; the far ones are less than a pixel wide. Measured: docs/proge/isalo.md, krog 8
    const GLOD = LOD.tier === 0 ? { near: 0.85, far: 0.25, bl: [4, 3, 2], d0: 25, d1: 120 } : { near: 0.8, far: 0.25, bl: [6, 4, 3], d0: 25, d1: 130 }, grass = [];
    const grassLod = (im) => { const all = im.count, R = im.geometry.boundingSphere.radius, C = im.position;
      im.onBeforeRender = (rr, sc, cam) => { const e = cam.matrixWorld.elements, d = Math.max(0, Math.hypot(e[12] - C.x, e[14] - C.z) - R), f = clamp((d - GLOD.d0) / (GLOD.d1 - GLOD.d0), 0, 1);
        im.count = Math.max(1, Math.ceil(all * lerp(GLOD.near, GLOD.far, f))); im.geometry.setDrawRange(0, 3 * GLOD.bl[f <= 0 ? 0 : f < 0.35 ? 1 : 2]); };
      im.onAfterRender = () => { im.count = all; im.geometry.setDrawRange(0, Infinity); }; };   // (whole again after it is drawn: who counts the world, counts the same one every time)
    const TK = [0, 1, 2, 3, 4, 5].map(k => new IChunks(isTreeGeo(k), k === 0 ? pMat : k === 2 ? gsMat : k === 5 ? zMat : tMat, k === 2 ? 30 : 256));
    const ggC = (x, z, k) => tlaC(x, z, 0).map((v, q) => v * TEXM[q] * k);   // (the ground's own colour as drawn at (x, z): the grass is what gives the ground its colour)
    let nTrees = 0;
    const NEAR = 60;
    // how much of the ground the crowns cover, in % (the canopy height map, its 10 m cells with crowns of 2 m and more; tools/isalo/primerjaj.py prints the
    // table and compares the game with it: docs/proge/isalo.md): a row for each 100 m of the road from the start, in it the bands 9-20, 20-30, 30-40, 40-50
    // and 50-60 m off the axis, five to the left and five to the right; the rows left out are bare grass. The thicket of the gully stands 20 m and more
    // off the road at 500-700 m on the left, lighter woods on both sides at 200-400 m; past the table as before
    const KR_T = { 1: [0, 3, 8, 0, 0, 0, 0, 0, 0, 0], 2: [11, 46, 35, 25, 20, 31, 29, 24, 18, 0], 3: [0, 3, 5, 1, 2, 23, 20, 30, 13, 0], 4: [0, 0, 1, 26, 27, 0, 0, 0, 0, 0],
      5: [13, 54, 72, 69, 85, 0, 0, 0, 0, 0], 6: [4, 46, 92, 100, 83, 0, 0, 0, 0, 0], 7: [2, 21, 26, 10, 8, 0, 0, 0, 0, 0], 8: [0, 0, 0, 0, 11, 0, 0, 0, 0, 0], 10: [0, 0, 6, 4, 0, 0, 0, 0, 0, 0],
      18: [0, 0, 0, 0, 7, 7, 12, 0, 0, 0], 20: [1, 22, 20, 0, 0, 0, 0, 0, 0, 0] }, KR_0 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], KR_K = 2.6, KR_MAX = 0.95;
    const krAt = (i, lat) => {   // (the rows meet over 40 m, the bands run into each other)
      const d = dS(i * ds); if (d > 2520) return -1;
      const u = clamp(d / 100 - 0.5, 0, 24), a = Math.floor(u), fa = sstep(0.3, 0.7, u - a), v = clamp((Math.abs(lat) - 15) / 10, 0, 3.999), b = Math.floor(v) + (lat > 0 ? 5 : 0), fb = sstep(0.2, 0.8, v - Math.floor(v));
      const r0 = KR_T[a] || KR_0, r1 = KR_T[a + 1] || KR_0;
      return lerp(lerp(r0[b], r0[b + 1], fb), lerp(r1[b], r1[b + 1], fb), fa) / 100; };
    // right behind the bank, 9-30 m off the axis, the trees stand where the map has its crowns (the user's answer of 23. 12.: »drevesa bližje cesti, kot kaže
    // karta krošenj«): the map's 10 m cells there [x, z of the middle, the mean height of the crowns in m], printed by tools/isalo/primerjaj.py. The table
    // above is for the rest of the strip; four trees to a cell, their place in it and their tops over the mean height are an estimate
    const KR_IN = 30, KR_C = [
      [-225, 235, 2], [-235, 245, 3], [-245, 245, 2], [-245, 255, 4], [-255, 255, 4], [-255, 265, 2], [-285, 235, 2], [-295, 235, 2], [-295, 245, 2], [-315, 245, 2],
      [-315, 265, 2], [-325, 255, 4], [-325, 265, 3], [-295, 305, 2], [-335, 265, 2], [-325, 275, 5], [-335, 275, 3], [-335, 285, 2], [-475, 465, 4], [-485, 465, 2],
      [-485, 475, 2], [-495, 475, 3], [-505, 475, 2], [-505, 485, 4], [-515, 495, 4], [-525, 505, 2], [-535, 515, 3], [-575, 555, 3], [-585, 555, 2], [-585, 565, 3],
      [-595, 565, 3], [-595, 575, 2], [-605, 575, 2], [-1645, 785, 3], [-1655, 785, 2], [-1795, 895, 2], [-1805, 895, 4], [-1815, 905, 2]];
    const krB = (c, x, z) => { const u = 0.74 + crH(x, z, 151) * 0.4, w = crH(x, z, 152); c[0] *= u * (0.98 + 0.1 * w); c[1] *= u; c[2] *= u * (1.04 - 0.16 * w); return c; };   // (each crown its own tone, from dark to dull olive, an estimate)
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 fan palm, 1 round tree, 2 grass tuft
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp >= 2) TK[sp].add(x, y - (sp === 2 ? 0.25 : 0.05) * hgt, z, rot, wid, hgt, c);
      else TK[sp].add(x, y, z, rot, wid, hgt, c);
      if (sp < 2) nrShade(x, z, wid * (sp === 0 ? 0.3 : 0.42), 1); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(30000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6) for (let xx = xa; xx < xa + Lt; xx += 6) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5.2, z = zz + (crH(xx, zz, 23) - 0.5) * 5.2, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24);
          const p = cl === 1 ? 0.45 : cl === 2 ? 0.25 : 0.1;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd, kr = ni >= 0 ? krAt(ni, nn.lat) : -1;
          const tree = kr >= 0 && Math.abs(nn.lat) >= KR_IN && crH(x, z, 28) < Math.min(KR_MAX, kr * KR_K), thick = kr > 0 ? sstep(0.4, 0.9, kr) : 0;   // (a palm or a tree by the canopy map's share; thick: the closed thicket)
          if (!tree && h1 > p) continue;
          if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (cl === 1) sp = hs < 0.35 ? 0 : hs < 0.8 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.15 ? 0 : hs < 0.35 ? 1 : 2;
          else sp = hs < 0.06 ? 0 : hs < 0.12 ? 1 : 2;
          if (kr >= 0) { if (tree) sp = hs < (kr < 0.06 ? 0.5 : 0.15) ? 0 : 1; else if (sp < 2) continue; }   // (lone fan palms on the grass, low trees in the thickets; the tufts as before)
          const bu = burnt(x, z);
          if (bu && sp === 1 && kr < 0.12) continue;   // (the fire leaves the fan palms, it takes the small trees of the open grass; where the map shows crowns, they stand)
          let hgt = sp === 0 ? 6 + hq * 5 : sp === 1 ? (kr >= 0.1 ? (3 + hq * 3.5) * (1 + 0.2 * thick) : 4 + hq * 3) : 0.7 + hq * 0.5;   // (the map's crowns stand highest in the thicket)
          if (bu && sp === 2) { hgt *= 0.4; if (hs < 0.94) col[0] *= 0.5, col[1] *= 0.52, col[2] *= 0.62; else col[0] *= 0.8, col[1] *= 1.02, col[2] *= 0.8; }
          const wid = sp === 0 ? hgt * 0.8 : sp === 1 ? hgt * (1.0 + hs * 0.3) * (1 + 0.45 * thick) : hgt * 1.4;   // (the crowns of the thicket close)
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 2) continue;   // (no crown over the barriers)
          if (sp === 2) { const gc = ggC(x, z, 1); for (let q = 0; q < 3; q++) col[q] *= gc[q]; }
          if (sp === 1) krB(col, x, z);
          plant(sp, x, z, hgt, wid, col);
        }
      }
      for (const [cx, cz, h] of KR_C) for (let q = 0; q < 4; q++) {   // (the map's cells by the road: a crown in each quarter of the cell)
        for (let t = 0; t < 8; t++) {   // (the first place past the foot of the bank that the shared thinning by the road, IChunks' THIN, leaves: its hash 7.7 under keepNear)
          const x = cx + (q % 2 ? 2.5 : -2.5) + (crH(cx + t, cz, 91 + q) - 0.5) * 3, z = cz + (q > 1 ? 2.5 : -2.5) + (crH(cx + t, cz, 95 + q) - 0.5) * 3, nn = nrNear(x, z);
          if (nn.i < 0 || nn.dd < 2.2 || crH(x, z, 7.7) >= 0.5 || excluded(x, z)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, hgt = 1.4 + h * (1.15 + hq * 0.35);
          const wid = Math.min(hgt * (1.05 + hs * 0.3) + 0.8, (nn.dd - 0.2) * 1.9);   // (no crown over the barriers: its radius is half the width)
          plant(1, x, z, hgt, wid, krB([cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)], x, z)); break;
        }
      }
    }
    /* ---- the savanna near the road (the chase camera's ground): the dry grass grows everywhere (ESA WorldCover: grass on 89 % of the land within
       500 m), from the bank itself outward, thinner with the distance from the road, in the ground's own colour; in it the scrub's low
       bushes by the land cover; on the burnt patches (the grass burnt off each dry season for the grazing, along the RN7) the black stubble
       with a rare dull green shoot (NDVI fell from 0.23 to 0.14 there in a fortnight: no fresh green yet); the Pachypodium by the rocks ---- */
    let nClump = 0, nBurn = 0, nPachy = 0, nBush = 0, nVerge = 0;
    {
      const OFF = [0.25, 1.2, 2.3, 3.4, 4.8, 6.4, 8.4, 10.8, 13.6, 17, 21, 26, 32], stp = Math.max(1, Math.round(2.2 / ds)), dns = Math.min(1, opts.density || 1) * stp * ds / 2.2;
      for (let i = 0; i < N; i += stp) for (const side of [-1, 1]) for (let b = 0; b < OFF.length; b++) for (let rep = 0; rep < (b < 3 ? 2 : 3); rep++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], hr = crH(i, b * 2 + (side > 0 ? 1 : 0), 81 + rep * 7), ha = crH(i, b * 2 + (side > 0 ? 1 : 0), 82 + rep * 7), gap = b + 1 < OFF.length ? OFF[b + 1] - OFF[b] : 6;
        const o = bar + OFF[b] + hr * gap * 0.9, al = (ha - 0.5) * stp * ds, x = T.px[i] + T.nx[i] * side * o + T.tx[i] * al, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * al;
        const h1 = crH(x, z, 83), bu = burnt(x, z), pch = sstep(0.25, 0.7, P.n2(x, z)) * 0.5 + sstep(0.3, 0.7, P.n4(x, z)) * 0.5;   // (closer and thinner by turns)
        const ton = tonK(x, z), bare = b < 3 ? 1 : 1 - 0.65 * sstep(1.013, 1.107, ton);   // (bright ground = thin grass, the earth showing)
        const pg = (b < 3 ? 0.3 + 0.6 * pch : bu ? 0.6 : 0.3 + 0.7 * pch) * dns; if (h1 > pg) continue;
        if (excluded(x, z)) continue;
        const lc = nrLC(x, z); if (lc > 2) continue;
        const nn = nrNear(x, z), nd = nn.dd, ni = nn.i; if (ni < 0 || nd < (kindAt(ni) ? 4 : 0.2) || nd > 40) continue;
        const hq = crH(x, z, 84), hs = crH(x, z, 85), cv = 0.9 + crH(x, z, 86) * 0.24;
        if (b > 3 && !bu && hs < (lc === 2 ? 0.07 : lc === 1 ? 0.045 : 0.01) * lerp(1, 0.4, sstep(0.95, 1.047, ton))) {   // (a bush of the scrub, fewer of them where the ground is bright: barer by the satellite)
          const hb = 0.6 + hq * 0.9; TK[4].add(x, nrGround(x, z) - 0.06 * hb, z, h1 * 40, hb * (1.2 + hs), hb, [cv * (0.95 + hq * 0.06), cv, cv]); nrShade(x, z, hb * 0.6, 1); nBush++; continue; }
        const near = sstep(0.5, 9, nd); let hgt = (0.42 + 0.26 * near) + hq * (0.25 + 0.3 * near), wid = hgt * (1.35 + hs * 0.5), col = ggC(x, z, cv);
        if (nd < 2.6) { const u = 0.92 + hs * 0.4; wid *= 1.3; col = [col[0] * u, col[1] * u, col[2] * u * 0.94]; }   // (on the bank: by turns paler and darker than its earth, so the grass shows on it)
        else { const tall = 0.45 + 0.55 * pch; hgt *= 1 + 0.35 * tall; wid *= 1 + 0.6 * tall; col = [col[0], col[1] * 0.985, col[2] * 0.95]; }   // (behind the bank the tall tussocks of the savanna's grasses, closing into a cover where they grow thick, straw-gold)
        if (hs > 0.975) col = [col[0] * 0.9, col[1] * 0.99, col[2] * 0.82];   // (one still green at the root)
        if (bu && nd > 3) { if (hs < 0.94) { const a = 0.95 + hs * 0.5, u = hq < 0.4 ? 0.09 : 0; col = [(0.24 + u) * a, (0.21 + u * 0.85) * a, (0.18 + u * 0.6) * a]; hgt = 0.2 + hq * 0.2; } else { col = [0.42, 0.45, 0.25]; hgt = 0.26 + hq * 0.2; } wid = hgt * 2.1; nBurn++; }
        if (h1 > pg * bare) { hgt *= 0.4; wid *= 0.4; }   // (grazed to a stub, not left out: left out, the grass' pieces move their middles and one more of them is drawn, +25k vertices)
        const y = nd < 2.6 ? Math.max(T.hy[ni] + lerp(0.62, -0.25, clamp((nd - 1.4) / 1.2, 0, 1)), nrGround(x, z)) : nrGround(x, z);   // (on the bank its crest and outer face: wallRow)
        grass.push([x, y - 0.08 - 0.05 * hgt, z, h1 * 40, wid, hgt, col]); nClump++;
      }
      // the verge between the asphalt and the bank: low, driven-over tufts, single by the asphalt and closing towards the bank (look only, an estimate)
      for (let i = 0; i < N; i += stp) for (const side of [-1, 1]) { const w = T.wAt(i) + 0.9, bar = (side > 0 ? T.br[i] : T.bl[i]) - 0.3, room = bar - w; if (room < 0.5 || kindAt(i)) continue;
        for (let rep = 0, m = room > 4 ? 4 : room > 2 ? 3 : 2; rep < m; rep++) {
          const hr = crH(i, side, 161 + rep * 3), u = 1 - hr * hr, o = w + room * u, al = (crH(i, side, 162 + rep * 3) - 0.5) * stp * ds, x = T.px[i] + T.nx[i] * side * o + T.tx[i] * al, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * al;
          if (crH(x, z, 163) > (0.25 + 0.75 * sstep(0.3, 0.75, P.n4(x, z))) * (0.32 + 0.38 * u) * dns || excluded(x, z) || naSR(x, z)) continue;
          const nn = nrNear(x, z); if (nn.i < 0 || Math.abs(nn.lat) > (nn.lat > 0 ? T.br[nn.i] : T.bl[nn.i]) - 0.2 || Math.abs(nn.lat) < T.wAt(nn.i) + 0.7) continue;
          const hq = crH(x, z, 164), hgt = 0.26 + 0.24 * u + hq * 0.2, c = ggC(x, z, 0.8 + crH(x, z, 165) * 0.5); c[2] *= 0.94; grass.push([x, Math.max(T.hy[nn.i] - 0.05, nrGround(x, z) + 0.04) - 0.02, z, hq * 40, hgt * (1.7 + hr), hgt, c]); nVerge++;
        } }
      for (const [x, z] of pachy) { if (nrDist(x, z) < 6) continue; const hq = crH(x, z, 87), hgt = 0.7 + hq * 0.8; plant(3, x, z, hgt, hgt * 0.9, [1, 1, 1]); nPachy++; }
    }
    /* ---- the termite mounds of the savanna (Coarctotermes clepsydra, the only mound builder of the south-west, on the Horombe plateau and at Isalo): blunt
       cones of bare reddish earth, 10-80 cm high (0.34 m on average) and 15-145 cm wide (0.59 m), 30-107 lived-in ones to the hectare (here up to 50, the smallest left out where the grass hides them); the fire leaves them
       standing, so they show best on the burnt patches. Their places are an estimate (no map has them) ---- */
    let nMound = 0;
    for (let i = 0, st = Math.max(1, Math.round(10 / ds)); i < N; i += st) for (const side of [-1, 1]) for (let b = 0; b < 4; b++) {   // (a cell of 10 x 10 m, one mound at the most)
      const bar = side > 0 ? T.br[i] : T.bl[i], o = bar + 3.4 + (b + crH(i, b * 2 + (side > 0 ? 1 : 0), 141)) * 10, al = (crH(i, b * 2 + (side > 0 ? 1 : 0), 142) - 0.5) * st * ds;
      const x = T.px[i] + T.nx[i] * side * o + T.tx[i] * al, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * al;
      if (crH(x, z, 143) > 0.55 || nrLC(x, z) > 2 || excluded(x, z)) continue;
      const nn = nrNear(x, z); if (nn.i < 0 || nn.dd < 3 || nn.dd > 52 || kindAt(nn.i)) continue;
      if (naSR(x, z)) continue;
      const q = crH(x, z, 144), hgt = 0.18 + 0.62 * q * q * q + 0.06 * q, wid = Math.min(1.45, hgt * (1.45 + crH(x, z, 145) * 0.7)), k = 0.86 + crH(x, z, 146) * 0.2, gc = ggC(x, z, k);
      if (hgt < 0.26 && !burnt(x, z)) continue;   // (hidden in the tall grass)
      TK[5].add(x, nrGround(x, z) - 0.02, z, crH(x, z, 147) * TAU, wid, hgt, [gc[0] * 0.88, gc[1] * 0.78, gc[2] * 0.74]); nMound++;
    }
    for (const g of grass.map(g => [crH(g[0], g[2], 171), g]).sort((a, b) => a[0] - b[0])) TK[2].add(...g[1]);
    TK.forEach((t, k) => { const n0 = root.children.length; t.addTo(root, k !== 2); if (k === 2) root.children.slice(n0).forEach(grassLod); if (k === 0) root.children.slice(n0).forEach((m) => { m.customDepthMaterial = pDep; }); });   // (the grass casts no shadow of its own: its foot is dark)

    /* ---- the far land beyond the corridor (200 m cells): the golden plain and the massif's sandstone, a little lower so its edge hides under
       the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z, sl) => { const t = clamp((h - 820) / 260, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15, rk = clamp(sl * 2.5, 0, 1) * 0.8;
        return [lerp(lerp(0.82, 0.62, t), 0.84, rk) * k, lerp(lerp(0.7, 0.54, t), 0.62, rk) * k, lerp(lerp(0.42, 0.38, t), 0.48, rk) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1), sl = (Math.max(A[1], B2[1], C[1], Dd[1]) - Math.min(A[1], B2[1], C[1], Dd[1])) / F.cell;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2], sl), colF(Dd[1], Dd[0], Dd[2], sl), colF(C[1], C[0], C[2], sl), colF(B2[1], B2[0], B2[2], sl)]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the massif's sandstone ridges in the distance (docs/proge/isalo-raziskava.md: the Isalo sandstone worn into cliffs, towers and
       flat tops, the "ruiniform" relief): the far land's 200 m cells are too coarse for its walls, so on its steep cells (the massif's
       scarps by the heights of the DEM, north and west of the road) stand stepped blocks of banded sandstone, sheer sides and flat tops, as
       high as the scarp there; one instanced mesh, out of the corridor (0.7-9 km) ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, Hc = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step;
      const Hb = (x, z) => { const u = (x - F.x0) / F.cell - 0.5, v = (z - F.z0) / F.cell - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
        return lerp(lerp(Hc(i, j), Hc(i + 1, j), a), lerp(Hc(i, j + 1), Hc(i + 1, j + 1), a), b); };
      const ruinGeo = () => {   // unit block: three tiers of the bedded sandstone (ochre and pink below, paler, a grey crust on top), 6 sides
        const g = new GB(), R = rng(2231), K = 6, tiers = [[0, 0.5, 0.5, [0.84, 0.6, 0.46]], [0.5, 0.82, 0.41, [0.93, 0.74, 0.58]], [0.82, 1, 0.3, [0.7, 0.6, 0.52]]];
        for (const [y0, y1, r, c] of tiers) {
          const ring = []; for (let k = 0; k < K; k++) { const a = k / K * TAU + R() * 0.3, rr = r * (0.8 + R() * 0.35); ring.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
          const cD = [c[0] * 0.8, c[1] * 0.78, c[2] * 0.78], ctr = [0, (y0 + y1) / 2, 0];
          for (let k = 0; k < K; k++) { const p = ring[k], q = ring[(k + 1) % K];
            g.quadO([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], c, ctr, null, [cD, cD, c, c]);
            g.triO([0, y1, 0], [p[0], y1, p[1]], [q[0], y1, q[1]], [c[0] * 1.04, c[1] * 1.02, c[2]], [0, y0, 0]); }
        }
        const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
      };
      const RU = new IChunks(ruinGeo(), matV, Infinity);   // (one chunk, one draw call: a finite size splits the ridges at x = 0 and z = 0 into four)
      const cand = [], MAXR = Math.round(450 * Math.min(1, opts.density || 1));
      for (let j = 1; j + 1 < n; j++) for (let i = 1; i + 1 < n; i++) {
        const h = Hc(i, j); if (h < 870) continue;
        const hs = [Hc(i - 1, j), Hc(i + 1, j), Hc(i, j - 1), Hc(i, j + 1)], rel = Math.max(h, ...hs) - Math.min(h, ...hs);
        if (rel < 34) continue;   // (the scarps of the massif only: the plain and its gentle swells keep the far land's slopes)
        const cx = F.x0 + (i + 0.5) * F.cell, cz = F.z0 + (j + 0.5) * F.cell, rd = nrDist(cx, cz);
        if (rd >= 700 && rd <= 9000) cand.push([rd, i, j, rel]);
      }
      cand.sort((a, b) => a[0] - b[0]);   // (the nearest scarps first: those the road sees)
      let nRu = 0;
      for (const [, i, j, rel] of cand) {
        if (nRu >= MAXR) break;
        const cx = F.x0 + (i + 0.5) * F.cell, cz = F.z0 + (j + 0.5) * F.cell, m = 1 + Math.floor(crH(i, j, 31) * 3);
        for (let k = 0; k < m && nRu < MAXR; k++) {
          const x = cx + (crH(i, j, 32 + k) - 0.5) * F.cell * 0.9, z = cz + (crH(i, j, 36 + k) - 0.5) * F.cell * 0.9;
          const hgt = clamp(rel * (0.35 + crH(x, z, 40) * 0.3), 14, 70), wid = clamp(hgt * (1.1 + crH(x, z, 41) * 1.2), 24, 120);
          const v = 0.88 + crH(x, z, 42) * 0.2, red = crH(x, z, 43) * 0.08;
          RU.add(x, Hb(x, z) - 3 - hgt * 0.12, z, crH(x, z, 44) * TAU, wid, hgt, [v + red, v, v - red]); nRu++;
        }
      }
      RU.addTo(root, false); out.ridges = nRu;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the shade under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i]));
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k < 3) return tlaC(p[0], p[2], k === 0 ? 0.6 + 0.5 * wr : 0.6); const gc = API.nrGCol(p[0], p[2]); return k === 3 ? rdec(gc, 0.3) : gc; });   // (the ground's colour, slightly red; redder where the edge is worn)
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        if (SR) SR.robovi(gv, c0, Math.min(c0 + RC, N), API.nrGCol);
        addM(gv, gMat);
      }
      if (SR) {
        // the side roads here are dirt tracks (OpenStreetMap: highway=track, no surface given), not asphalt: the ground's material, each row of the strip
        // widened to nine columns: soft edges in the ground's colour, two wheel ruts 1.5 m apart (the ground's own colour, slightly red as the verge's, the ruts darker), dry grass between them away from the mouth
        const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], hay = [0.8, 0.7, 0.42];
        const ends = def.stranske.map(r => r[6].slice(-2));   // (a strip fades into the ground over its last 6 m)
        class Kolovoz extends RB {
          row(p) {
            const hw = Math.hypot(p[4][0] - p[0][0], p[4][2] - p[0][2]) / 2, c = p[2], e = Math.min(0.62, 0.75 / hw), E = [-1, -0.86, -e, -e * 0.55, 0, e * 0.55, e, 0.86, 1];
            const pts = E.map(v => { const t = (v + 1) * 2, k = Math.min(3, Math.floor(t)), q = t - k, a = p[k], b = p[k + 1]; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; });
            const fd = Math.max(...ends.map(q => sstep(6, 0.5, Math.hypot(c[0] - q[0], c[2] - q[1])))), sredi = sstep(1, 5, nrDist(c[0], c[2]) - 7), h = crH(Math.round(c[0]), Math.round(c[2]), 79);
            const cols = pts.map((q, k) => {
              const gc = API.nrGCol(q[0], q[2]), m = Math.min(k, 8 - k), loose = tlaC(q[0], q[2], 0.8), rut = tlaC(q[0], q[2], 1.2).map(v => v * 0.84);
              const v = m === 0 ? mix(loose, gc, 0.75 * sredi) : m === 1 ? mix(loose, gc, 0.2 * sredi) : m === 2 ? rut : mix(loose, mix(hay, gc, 0.3), sredi * (m === 3 ? 0.35 : 0.65 + 0.3 * h));
              return mix(v, gc, fd); });
            return super.row(pts, cols, pts.map(q => [q[0] / 14, -q[2] / 14]));
          }
          link(a, b) { return super.link(a, b, 0, 8); }
        }
        for (const g of SR.asfalt(Kolovoz, API.nrGCol)) { const m = addM(g, gMat); if (m) m.userData.stranska = 1; }
        nStb = SR.predmeti((x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SR.stebricki;
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    /* the roadside patches, streaks and tufts of the chase groups (bt14, bt31, bt72) in the ground's own colour: a colour of theirs, brought to
       the ground's brightness at (x, z), goes only part of the way (k) from it, and the patches thin out at the rim. With fixed bright colours
       and a hard rim they lay on the grass as orange and yellow polygons (docs/proge/isalo.md, »Lise ob cesti«). Through the groups' hooks for a
       track's own shapes (chaseBt.snop, chaseBt.mehka) and its own Chunks for the streaks, all only while this world is built. */
    const svet = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    const barva = (c, x, z, k) => { const t = tlaC(x, z, 0).map((v, q) => v * TEXM[q]), f = svet(t) / 0.64; return t.map((v, q) => v + (c[q] * f - v) * k); };
    const lise = new Map();   // (the soft patches: one transparent mesh per 512 m)
    const lisa = (ctr, R, col) => {   // (its middle, its corners on the ground; the same corners as the hard patch had)
      const key = Math.floor(ctr[0] / 512) + ',' + Math.floor(ctr[2] / 512), c = barva(col, ctr[0], ctr[2], 0.5), n = R.length; let B = lise.get(key); if (!B) lise.set(key, B = { pos: [], col: [], idx: [] });
      const v0 = B.pos.length / 3, put = (p, a) => { B.pos.push(p[0], p[1], p[2]); B.col.push(c[0], c[1], c[2], a); }, small = R.every(p => Math.hypot(p[0] - ctr[0], p[2] - ctr[2]) < 1.1);
      put(ctr, 0.75); for (const p of R) { if (!small) put([(p[0] + ctr[0]) / 2, (p[1] + ctr[1]) / 2, (p[2] + ctr[2]) / 2], 0.6); put(p, 0); }
      for (let q = 0; q < n; q++) { const r = (q + 1) % n; if (small) { B.idx.push(v0, v0 + 1 + r, v0 + 1 + q); continue; }
        const a = v0 + 1 + q * 2, b = v0 + 1 + r * 2; B.idx.push(v0, b, a, a, b, b + 1, a, b + 1, a + 1); }
    };
    const BT = API.chaseBt, Ch = API.Chunks, moj = new WeakSet();
    if (World.ext && World.ext.goreRob) try {
      if (BT) {
        BT.mehka = lisa;
        BT.snop = (g, x, y, z, w, h, c0, R) => { const c = barva(c0, x, z, 0.6); API.cone(g, x, y - 0.08, z, w, h, 5, [c[0] * 0.62, c[1] * 0.66, c[2] * 0.6], c, R() * TAU); };
        API.Chunks = class extends Ch { get(x, z) { const g = super.get(x, z); if (!moj.has(g)) { moj.add(g); const triO = g.triO;
          g.triO = function (a, b, c, ca, inn, cb, cc) { if (inn && inn[1] < a[1] - 4.9) { const t = (k) => k && barva(k, a[0], a[2], 0.6); return triO.call(this, a, b, c, t(ca), inn, t(cb), t(cc)); } return triO.apply(this, arguments); }; }   // (only the streaks have their inner point 5 m under them)
          return g; } };
      }
      World.ext.goreRob({ excluded, root, out }, 'isalo', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear, bad: (x, z) => nrNear(x, z).dd > -0.2 });   // (past the barrier line the savanna above covers the ground: only the strip by the asphalt is theirs)
    } finally { if (BT) { BT.mehka = null; BT.snop = null; } API.Chunks = Ch; }
    if (lise.size) {
      const grp = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); root.add(grp);
      for (const B of lise.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.col, 4)); g.setIndex(B.idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); }
    }
    out.stats = { tiles: nTiles, trees: nTrees, stone: nStone, fans: nFans, rocks: out.rocks, towers: out.towers, clumps: nClump, verge: nVerge, burnt: nBurn, pachy: nPachy, bush: nBush, mounds: nMound, ridges: out.ridges };   // (read by the tests)
    if (SR) Object.assign(out.stats, { stranske: SR.n, stebricki: nStb });
    // the great surfaces after everything that stands on them (asphalt, rock, ground): what the grass, the crowns and the cars hide is not lit and
    // shaded first. Same picture, 10 to 20 % less time per frame (docs/proge/isalo.md, krog 8); the see-through decals are drawn after all of them anyway
    const ZAD = new Map([[aMat, 0.1], [matV, 0.2], [gMat, 0.3]]);
    root.traverse(m => { if (m.isMesh && ZAD.has(m.material) && !m.renderOrder) m.renderOrder = ZAD.get(m.material); });
    return out;
  }

  World.ext.isalo = (scene, tex, opts) => buildIsalo(scene, tex, opts);
})();
