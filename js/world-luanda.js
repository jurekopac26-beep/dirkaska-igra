/* =========================================================================
   WORLD — Luanda (theme 'luanda'): a city course by the bay of Luanda on today's roads (docs/proge/luanda.md). Its own builder (World.ext.luanda)
   in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover, as Livorno) and the
   scenery data of js/data/luanda.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the houses and blocks of the city in
   their OSM footprints and more of the same between them where the land is built up (pastel walls, flat roofs with their parapets), the palms,
   the round-crowned trees and the baobabs on the dry red ground, the concrete barriers of the city's roads, the rocks and the sand by the bay,
   and on the hill by the road the old fortress (its walls and bastions after its OSM outline: the model of assets/landmarks/luanda.glb, made
   in Blender by tools/znamenitost/, World.znamenitost; until it has loaded, or if it cannot, the simpler one built here). Farther out only
   the terrain from the heights, the sea to the horizon and the far land. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const LU_CM = new WeakMap(), LU_CESTA = { configurable: true, enumerable: true, get() { return LU_CM.get(this)[0]; }, set(m) { const q = LU_CM.get(this); q[0] = m; q[1](m); } };   // (an accessor that holds nothing of the world: V8 keeps it in the shape of `out`, shared by all the tracks, docs/nestabilni-testi.md, 51)
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrSlope, nrTileGeo, nrTileOn, rng, shoreBand,
    sstep, valueNoise2, vary, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  // out.lampZones' getter, made here and not in the build: the browser keeps a getter with the object's shape, and one made in the build keeps that whole world with it (75 MB)
  const zonesOf = (z) => ({ get: () => z, set() {}, enumerable: true, configurable: true });
  const SEA = 0;   // the sea's level: the track's heights are metres above the sea

  // ---- the trees (unit height 1, instanced): 0 a palm (a slender leaning trunk, a crown of fronds), 1 a round crown (the city's shade trees;
  //      squat and sunk: the bushes of the dry scrub), 2 a baobab (a thick short trunk, a sparse wide flat crown) ----
  // the leaves (256 px): four sprays of small leaves, grey in tone, the vertex colour gives them their green; the lower left corner is whole and white (LBEL), for the bark
  const LBEL = [0.012, 0.012];
  function luListTex() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rng(1582);
    x.fillStyle = 'rgba(190,190,180,0.02)'; x.fillRect(0, 0, 256, 256);
    for (let q = 0; q < 4; q++) { const X = (q % 2) * 128 + 64, Y = (q >> 1) * 128 + 64, f0 = r() * TAU;
      for (let k = 0; k < 150; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 52 * (0.8 + 0.2 * Math.sin(a * 5 + f0)), v = 118 + 120 * (0.65 * k / 150 + 0.35 * r()); x.fillStyle = `rgb(${v | 0},${v | 0},${v * 0.92 | 0})`; x.beginPath(); x.ellipse(X + Math.cos(a) * d, Y + Math.sin(a) * d, 5 + r() * 4, 2.2 + r() * 1.6, a + (r() - 0.5) * 2, 0, TAU); x.fill(); } }
    x.fillStyle = '#fff'; x.fillRect(0, 248, 8, 8);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // (a clump of leaves round (x, y, z), radius r, height r * sy: n sprays of the size q on it, each turned a little its own way, lit as one round clump, darker below)
  const listje = (g, R, x, y, z, r, sy, n, q, col, dol) => { for (let k = 0; k < n; k++) {
    const a = (k + R() * 0.7) * 2.39996, uy = lerp(dol, 0.96, (k + 0.5) / n), ur = Math.sqrt(1 - uy * uy), d = [Math.cos(a) * ur, uy, Math.sin(a) * ur], m = [x + d[0] * r, y + d[1] * r * sy, z + d[2] * r];
    const f = [d[0] + (R() - 0.5) * 1.1, d[1] * 0.8 + 0.25 + (R() - 0.5) * 0.7, d[2] + (R() - 0.5) * 1.1], fl = Math.hypot(...f) || 1; for (let j = 0; j < 3; j++) f[j] /= fl;
    const t = R() * TAU, h = Math.hypot(f[0], f[2]) || 1, U = [-f[2] / h, 0, f[0] / h], V = [f[1] * U[2] - f[2] * U[1], f[2] * U[0] - f[0] * U[2], f[0] * U[1] - f[1] * U[0]], ct = Math.cos(t), st = Math.sin(t), e = q * (0.8 + R() * 0.45), w = Math.floor(R() * 4), u0 = (w % 2) * 0.5 + 0.02, v0 = (w >> 1) * 0.5 + 0.02;
    const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = i * ct - j * st, o = i * st + j * ct; return [m[0] + (U[0] * p + V[0] * o) * e, m[1] + (U[1] * p + V[1] * o) * e, m[2] + (U[2] * p + V[2] * o) * e]; });
    const nn = P.map(p => { const v = [p[0] - x, (p[1] - y) / sy + r * 0.45, p[2] - z], l = Math.hypot(...v) || 1; return v.map(i => i / l); }), s0 = 0.9 + R() * 0.22, cc = P.map(p => { const v = s0 * (0.78 + 0.34 * clamp((p[1] - y) / (r * sy) * 0.5 + 0.5, 0, 1)); return col.map(i => i * v); });
    g.quadON(P[0], P[1], P[2], P[3], nn[0], nn[1], nn[2], nn[3], [m[0] - f[0], m[1] - f[1], m[2] - f[2]], cc[0], cc[1], cc[2], cc[3], [[u0, v0], [u0 + 0.46, v0], [u0 + 0.46, v0 + 0.46], [u0, v0 + 0.46]]); } };
  function luTreeGeo(kind, grm) {   // (niz: fewer, larger sprays on the phone's lowest detail; grm: kind 1 sunk as a bush, without its trunk and its underside, which stay in the ground)
    const g = new GB(kind > 0), R = rng(1575 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.52, 0.44, 0.34]; let sen = 0; const niz = API.LOD.tier === 0; if (kind) g.dUV = LBEL;
    if (kind === 0) {
      const lf = [0.31, 0.47, 0.2], lfD = [0.23, 0.38, 0.16], suh = [0.5, 0.42, 0.27], T5 = [[0, -0.02, 0.027], [0.012, 0.3, 0.02], [0.04, 0.64, 0.0175], [0.08, 0.95, 0.017]];   // (the trunk in one gentle curve)
      for (let q = 0; q < 3; q++) { const [x0, y0, r0] = T5[q], [x1, y1, r1] = T5[q + 1], c = bark.map(v => v * (0.94 + q * 0.07)); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, b = (k + 1) / 5 * TAU, P = (x, y, r, t) => [x + Math.cos(t) * r, y, Math.sin(t) * r]; g.quadO(P(x0, y0, r0, a), P(x0, y0, r0, b), P(x1, y1, r1, b), P(x1, y1, r1, a), c, [(x0 + x1) / 2, (y0 + y1) / 2, 0]); } }
      const tx = 0.08, ty = 0.95, list = (a, Lf, dv, sp, w, c) => {   // (a frond: up from the crown, over and down, folded along its rib)
        const ca = Math.cos(a), sa = Math.sin(a), B = [[0, 0, w * 0.35], [0.38, dv, w], [0.75, dv * 0.55 - sp * 0.4, w * 0.8], [1, -sp, 0]].map(([u, y, h]) => ({ m: [tx + ca * Lf * u, ty + y, sa * Lf * u], h })), up = [tx, ty - 3, 0], kr = (q, z) => [q.m[0] - sa * q.h * z, q.m[1] - q.h * 0.45, q.m[2] + ca * q.h * z];
        for (const z of [-1, 1]) { const cc = z < 0 ? c : c.map(v => v * 0.86); for (let q = 0; q < 2; q++) g.quadO(B[q].m, B[q + 1].m, kr(B[q + 1], z), kr(B[q], z), cc, up); g.triO(B[2].m, B[3].m, kr(B[2], z), cc, up); } };
      for (let k = 0; k < 7; k++) list(k / 7 * TAU + R() * 0.35, 0.27 + R() * 0.05, 0.04, 0.11 + R() * 0.05, 0.05, k % 2 ? lf : lfD);
      for (let k = 0; k < 5; k++) list((k + 0.5) / 5 * TAU + R() * 0.4, 0.2 + R() * 0.04, 0.1, 0.0, 0.042, lf.map(v => v * 1.1));
      for (let k = 0; k < 3; k++) list(k / 3 * TAU + R(), 0.15, -0.02, 0.17, 0.03, suh);
    } else if (kind === 1) {   // (a broad street tree: the crown in three masses of different heights)
      cyl(g, 0, -0.02, 0, 0.034, 0.44, 5, bark, null, 0.024);
      if (!niz) for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.5, e = [Math.cos(a) * 0.2, 0.6, Math.sin(a) * 0.2], w = 0.014, y = 0.38; g.triO([-e[2] * 0.07, y, e[0] * 0.07], [e[2] * 0.07, y, -e[0] * 0.07], e, bark, [0, -2, 0]); g.triO([0, y - w, 0], [0, y + w * 2, 0], e, bark, [e[2], y, -e[0]]); }   // (three limbs, seen under the crown)
      // (the crown: clumps of leaves of their own height and green round a dark core; the first four cast its shadow: sen)
      for (const k of [0, 2, 4, 6, 1, 3, 5]) { if (k === (niz ? 6 : 1)) sen = g.P.length / 3; const a = k / 6 * TAU + R() * 0.5, d = k < 6 ? 0.2 + R() * 0.08 : 0.03, t = R(); listje(g, R, Math.cos(a) * d, k < 6 ? 0.63 + (k % 2) * 0.07 + R() * 0.03 : 0.78, Math.sin(a) * d, 0.16 + R() * 0.03, 0.75, niz ? 3 : 4, niz ? 0.185 : 0.165, [0.31 + t * 0.08, 0.43 + t * 0.08, 0.2 + t * 0.04], -0.1); }
      ico(g, 0, 0.66, 0, 0.29, 0.6, [0.19, 0.27, 0.13], R, 0.25);
    } else if (kind === 3) {   // (a bush of the dry scrub, in the frame of plant's sunk crown: the ground is at 0.33): low clumps side by side, twigs with leaves standing out of them)
      ico(g, 0, 0.36, 0, 0.27, 0.85, [0.2, 0.25, 0.13], R, 0.35);
      for (let k = 0; k < 4; k++) { const a = k / 3 * TAU + R() * 0.7, d = k < 3 ? 0.17 + R() * 0.06 : 0.02, t = R(); if (!k) sen = g.P.length; listje(g, R, Math.cos(a) * d, k < 3 ? 0.4 + R() * 0.05 : 0.5, Math.sin(a) * d, 0.15, 0.9, niz ? 3 : 4, niz ? 0.155 : 0.14, [0.35 + t * 0.09, 0.42 + t * 0.06, 0.23 + t * 0.04], 0.1); }
    } else {   // (a baobab: a swelling trunk, stout limbs, a tuft of leaves at the end of each)
      cyl(g, 0, -0.02, 0, 0.1, 0.3, 7, [0.6, 0.53, 0.46], null, 0.092); cyl(g, 0, 0.28, 0, 0.092, 0.26, 7, [0.58, 0.51, 0.44], null, 0.06);
      for (const k of [0, 2, 4, 1, 3]) { if (k === 1) sen = g.P.length / 3; const a = k / 5 * TAU + R() * 0.5, ca = Math.cos(a), sa = Math.sin(a), d = 0.26 + R() * 0.08, y = 0.72 + R() * 0.1, w = 0.024, b = [0.56, 0.49, 0.42];
        for (const [ux, uy, uz] of [[-sa * w, 0, ca * w], [0, w, 0]]) { const A0 = [ca * 0.03 + ux, 0.5 + uy, sa * 0.03 + uz], A1 = [ca * 0.03 - ux, 0.5 - uy, sa * 0.03 - uz], E = [ca * d, y, sa * d]; g.triO(A0, A1, E, b, [0, -2, 0]); g.triO(A0, A1, E, b, [0, 3, 0]); }
        listje(g, R, ca * d, y + 0.02, sa * d, 0.15 + R() * 0.03, 0.5, niz ? 3 : 5, niz ? 0.16 : 0.13, [0.38 + R() * 0.04, 0.47, 0.24], -0.5); }
      listje(g, R, 0.02, 0.82, -0.02, 0.17, 0.5, niz ? 3 : 5, niz ? 0.16 : 0.13, [0.41, 0.49, 0.26], -0.4);
    }
    API.ROCK_SMOOTH = rs;
    if (grm) { const p = g.P, on = []; for (let k = 0; k < p.length; k += 9) { const ux = p[k + 3] - p[k], uy = p[k + 4] - p[k + 1], uz = p[k + 5] - p[k + 2], vx = p[k + 6] - p[k], vy = p[k + 7] - p[k + 1], vz = p[k + 8] - p[k + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (Math.max(p[k + 1], p[k + 4], p[k + 7]) > (kind === 3 ? 0.36 : 0.45) && ny > -0.6 * Math.hypot(nx, ny, nz)) on.push(k); }
      sen = on.filter(k => k < sen).length * 3;   // (a bush: its shadow from the core)
      for (const n of ['P', 'N', 'C']) g[n] = on.flatMap(k => g[n].slice(k, k + 9)); if (g.U) g.U = on.flatMap(k => g.U.slice(k / 9 * 6, k / 9 * 6 + 6)); }
    const geo = g.geometry(); geo.computeBoundingSphere(); geo.userData.sen = sen > 1 ? sen : 0; return geo;
  }
  // the houses' walls (512 px: 4 windows across, 4 floors up; the lowest row is the ground floor with its doors, gates and shutters). Off-white, the
  // vertex colour gives the house its paint. The panes that may shine at night are blue (js/render.js, litWindows), the curtained ones are grey.
  function luFacadeTex() {
    const S = 512, Q = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1579);
    const R4 = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    R4('#f4f1ea', 0, 0, S, S);
    for (let k = 0; k < 260; k++) { const g = 205 + r() * 45; R4(`rgba(${g},${g - 6},${g - 16},0.25)`, r() * S, r() * S, 4 + r() * 26, 3 + r() * 14); }
    const okno = (X, Y, w, h, sivo) => {   // (the recess, the frame, two sashes, the sill and the run-off under it)
      R4('#8d8880', X - 5, Y - 5, w + 10, h + 9); R4('#e9e6df', X - 2, Y - 2, w + 4, h + 4); R4(sivo ? '#62625e' : '#3a4c60', X, Y, w, h);
      R4(sivo ? '#75746e' : '#4e647c', X, Y, w, h * 0.3); R4('#e9e6df', X + w / 2 - 2, Y, 4, h); R4('#d6d0c4', X - 9, Y + h + 4, w + 18, 6); R4('rgba(120,108,92,0.22)', X - 5, Y + h + 10, w + 10, 16); };
    for (let v = 0; v < 3; v++) for (let u = 0; u < 4; u++) {
      const X = u * Q, Y = v * Q, t = (u * 5 + v * 3) % 7; R4('rgba(150,142,128,0.5)', X, Y + Q - 5, Q, 5);   // (the floor's slab)
      if (t === 2) { R4('#8f8a82', X + 34, Y + 22, 60, 100); R4('#5a5f62', X + 38, Y + 26, 52, 92); R4('#46596e', X + 42, Y + 32, 20, 80); R4('#6a6a66', X + 66, Y + 32, 20, 80); R4('#cfc9bd', X + 12, Y + 84, 104, 5); for (let k = 0; k < 12; k++) R4('#a59f94', X + 14 + k * 8.6, Y + 88, 3, 32); }   // (a balcony door and its railing)
      else if (t === 5) { R4('#8d8880', X + 31, Y + 25, 66, 62); R4('#8a7a62', X + 35, Y + 29, 58, 54); for (let k = 0; k < 9; k++) R4('#6c5f4c', X + 37, Y + 31 + k * 6, 54, 2); }   // (closed shutters)
      else { okno(X + 34, Y + 28, 60, 54, (u + v * 2) % 3 === 1); if ((u * 3 + v) % 4 === 1) { R4('#c9c6be', X + 98, Y + 78, 26, 18); R4('#8f8d88', X + 101, Y + 81, 14, 12); R4('rgba(110,98,84,0.35)', X + 106, Y + 96, 5, 28); } }   // (an air conditioner on some)
    }
    const Y = 3 * Q; R4('#b9b2a5', 0, S - 16, S, 16);   // (the plinth)
    R4('#8d8880', 14, Y + 38, 48, 90); R4('#6a5642', 18, Y + 42, 40, 86); R4('#54432f', 37, Y + 42, 3, 86); okno(78, Y + 40, 34, 38, true);   // (a door and a small window beside it)
    okno(Q + 32, Y + 34, 62, 46, false); for (let k = 0; k < 7; k++) R4('#8a857b', Q + 34 + k * 9, Y + 34, 2, 46);   // (a barred window)
    R4('#8d8880', 2 * Q + 20, Y + 42, 88, 86); for (let k = 0; k < 10; k++) R4(k % 2 ? '#a3a5a4' : '#b3b5b3', 2 * Q + 24, Y + 46 + k * 8, 80, 8);   // (a roller shutter)
    okno(3 * Q + 34, Y + 34, 60, 48, true);
    // (the wear, greys and browns only: rain's streaks down from the slabs and the sills, plaster mended in patches, the dust thrown up at the foot)
    const lisa = (X, Y0, w, h, a) => { const G = x.createLinearGradient(0, Y0, 0, Y0 + h); G.addColorStop(0, `rgba(104,92,74,${a})`); G.addColorStop(1, 'rgba(104,92,74,0)'); x.fillStyle = G; x.fillRect(X, Y0, w, h); };
    for (let v = 0; v < 4; v++) for (let k = 0; k < 9; k++) lisa(r() * (S - 26), v * Q, 5 + r() * 20, 10 + r() * 30, 0.08 + r() * 0.12);
    for (let v = 0; v < 3; v++) for (let u = 0; u < 4; u++) for (const e of [28, 94]) lisa(u * Q + e + r() * 4, v * Q + 92, 4, 18 + r() * 16, 0.4);
    for (let k = 0; k < 9; k++) { const g = r() < 0.5 ? 196 : 232, X = r() * (S - 40), V = Math.floor(r() * 4) * Q + 6; R4(`rgba(${g},${g - 6},${g - 18},0.55)`, X, V, 12 + r() * 26, 8 + r() * 12); }
    { const G = x.createLinearGradient(0, S - 58, 0, S); G.addColorStop(0, 'rgba(142,112,76,0)'); G.addColorStop(1, 'rgba(142,112,76,0.6)'); x.fillStyle = G; x.fillRect(0, S - 58, S, 58); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function luTlakTex() {   // the pavement (512 px = 8 m): concrete slabs a metre across, no two quite of one tone, some renewed, some broken, sand in the joints
    const S = 512, Q = 64, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1580);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const q = r(), g = q < 0.07 ? 176 + r() * 14 : q > 0.93 ? 246 : 210 + r() * 28; x.fillStyle = `rgb(${g},${g - 4},${g - 12})`; x.fillRect(i * Q, j * Q, Q, Q); }
    for (let k = 0; k < 1500; k++) { const g = 150 + r() * 90; x.fillStyle = `rgba(${g},${g - 8},${g - 20},0.22)`; x.fillRect(r() * S, r() * S, 2 + r() * 9, 2 + r() * 7); }
    for (let k = 0; k < 7; k++) { const X = 40 + r() * (S - 80), Y = 40 + r() * (S - 80), R0 = 14 + r() * 24, G = x.createRadialGradient(X, Y, 2, X, Y, R0); G.addColorStop(0, 'rgba(92,82,68,0.34)'); G.addColorStop(1, 'rgba(92,82,68,0)'); x.fillStyle = G; x.fillRect(X - R0, Y - R0, 2 * R0, 2 * R0); }   // (stains)
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(120,112,100,0.55)'; x.fillRect(i * Q, 0, 3, S); x.fillRect(0, i * Q, S, 3); }
    for (let k = 0; k < 26; k++) { x.fillStyle = `rgba(176,144,102,${0.25 + r() * 0.3})`; const u = Math.floor(r() * 8) * Q - 2, v = r() * S, l = 20 + r() * 50; if (k % 2) x.fillRect(u, v, 7, l); else x.fillRect(v, u, l, 7); }   // (the sand)
    x.lineWidth = 1.6; x.strokeStyle = 'rgba(84,76,64,0.75)';
    for (let k = 0; k < 9; k++) { const X = Math.floor(r() * 8) * Q, Y = Math.floor(r() * 8) * Q, u = 14 + r() * 40, v = 14 + r() * 40; x.beginPath(); x.moveTo(X + u, Y); x.lineTo(X + u * 0.6 + 8, Y + v * 0.5); x.lineTo(X, Y + v); x.stroke(); }   // (the cracks across a corner)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function luOgradaTex() {   // the concrete barriers (512 px = 12 m along; from below: the face from half a metre under the ground, the edge, the top): blocks 3 m long, their joints, the rain's streaks, tyre marks, dust at the foot
    const S = 512, H = 256, c = document.createElement('canvas'); c.width = S; c.height = H; const x = c.getContext('2d'), r = rng(1581), yT = 194, yR = 97;
    for (let i = 0; i < 4; i++) { const g = 232 + [0, 14, -10, 8][i]; x.fillStyle = `rgb(${g},${g - 2},${g - 7})`; x.fillRect(i * 128, 0, 128, H); }
    for (let k = 0; k < 700; k++) { const g = 160 + r() * 90; x.fillStyle = `rgba(${g},${g - 5},${g - 14},0.2)`; x.fillRect(r() * S, r() * H, 2 + r() * 12, 1 + r() * 5); }
    for (let k = 0; k < 44; k++) { const X = r() * S, h = 24 + r() * 70, G = x.createLinearGradient(0, yR, 0, yR + h); G.addColorStop(0, `rgba(92,84,72,${0.16 + r() * 0.3})`); G.addColorStop(1, 'rgba(92,84,72,0)'); x.fillStyle = G; x.fillRect(X, yR, 2 + r() * 10, h); }
    for (let k = 0; k < 9; k++) { x.fillStyle = `rgba(52,50,48,${0.16 + r() * 0.2})`; x.fillRect(r() * (S - 70), 142 + r() * 30, 20 + r() * 64, 2 + r() * 4); }
    { const G = x.createLinearGradient(0, yT - 52, 0, yT); G.addColorStop(0, 'rgba(150,116,76,0)'); G.addColorStop(1, 'rgba(150,116,76,0.7)'); x.fillStyle = G; x.fillRect(0, yT - 52, S, 52); x.fillStyle = 'rgba(150,116,76,0.7)'; x.fillRect(0, yT, S, H - yT); }
    for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(66,60,52,0.8)'; x.fillRect(i * 128, 0, 4, H); x.fillStyle = 'rgba(96,88,76,0.25)'; x.fillRect(i * 128 + 4, 0, 5, H); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function luGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): a dusty tone, only a little warm, with flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1576), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(1577, 40), n2 = valueNoise2(1578, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.78 + wr(n1, i, j) * 0.16 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 206 * k); d[o + 1] = Math.min(255, 198 * k); d[o + 2] = Math.min(255, 186 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 80 + r() * 60; x.fillStyle = `rgba(${g + 14},${g},${g - 16},0.35)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildLuanda(scene, tex, opts) {
    const R = rng(1575), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = LU_DATA;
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
    const excluded = (x, z, own) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!(own && e.sc) && e.vz !== 1 && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    /* two views of the circles since the bridge (23. 12. 2026): the bridge moved the other carriageway's last rows and two houses by it, and the roadside
       patches, which draw their random numbers in a row, were shuffled from there on to the lap's end (2760-4300 m). e.vz = 2: a circle that is there only
       since the bridge; e.vz = 1: one as it was before it, no longer there. The added houses and the roadside ground are DECIDED on the view from before
       the bridge (excludedS), everything else on what is there (excluded); what was decided so and now falls on the bridge's way is drawn aside */
    const excludedS = (x, z, own, noDol) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!(own && e.sc) && e.vz !== 2 && !(noDol && e.dol) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const samoNov = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (e.vz === 2 && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const inSR = (x, z, m, brezK, star) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; m = m || 0; for (const e of Lc) if (e.sc && !(brezK && e.nk) && e.vz !== (star ? 2 : 1) && (x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + m) * (e.r + m)) return true; return false; };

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
    const inFort = (x, z, m) => !!fort && x > FB[0] + 14 - m && x < FB[1] - 14 + m && z > FB[2] + 14 - m && z < FB[3] - 14 + m && (inPoly(fort.pts, x, z) || segD(fort.pts, x, z) < m);

    // ---- the coast: the signed distance to OSM's coastline (+ on the sea: the land lies on the left of each line), the sea's floor under the shore ----
    const CO = [], CH = 48, chash = new Map();
    // (each piece: [ax, az, bx, bz, open]; open 1 / 2: its first / last point is a loose end of an unclosed line, where the side is not known)
    for (const fl of LD.coast) { const n = fl.length, shut = Math.hypot(fl[0] - fl[n - 2], fl[1] - fl[n - 1]) < 1;
      for (let k = 0; k + 3 < n; k += 2) CO.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3], shut ? 0 : (k === 0 ? 1 : 0) | (k + 4 >= n ? 2 : 0)]); }
    CO.forEach((e, n) => { const x0 = Math.floor(Math.min(e[0], e[2]) / CH), x1 = Math.floor(Math.max(e[0], e[2]) / CH), z0 = Math.floor(Math.min(e[1], e[3]) / CH), z1 = Math.floor(Math.max(e[1], e[3]) / CH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; let Lc = chash.get(k); if (!Lc) chash.set(k, Lc = []); Lc.push(n); } });
    // the built waterfront of the seafront road (the Marginal, from ~2.6 km of the race to the end): the pieces of the coastline within 110 m of
    // that stretch, with the land's side (QL: the unit normal towards the land). OSM's coastline is where the land ends; how it ends is not
    // in OSM (only natural=coastline there, no man_made=quay, wall or retaining wall: checked 28. 11. and 1. 12. 2026): a filled shore of the bay,
    // QY m above the sea, about the road's own height there; no wall (Matej's decision O-5-3, 5. 12. 2026): at OSM's coastline the land goes down
    // to the sea in a short bank (QB m), rocks at its foot as elsewhere along the shore
    const QY = 2.0, QB = 7, QU = [];
    CO.forEach((e, n) => { const mx = (e[0] + e[2]) / 2, mz = (e[1] + e[3]) / 2; let bd = 1e9, bi = 0;
      for (let i = 0; i < N; i += 3) { const d = (T.px[i] - mx) ** 2 + (T.pz[i] - mz) ** 2; if (d < bd) { bd = d; bi = i; } }
      if (Math.sqrt(bd) < 110 && dS(bi * ds) > 2600) { const vx = e[2] - e[0], vz = e[3] - e[1], l = Math.hypot(vx, vz) || 1; QU.push([e[0], e[1], e[2], e[3], vz / l, -vx / l, n]); } });
    const quayD = (x, z) => { let bd = 1e9; for (const [ax, az, bx, bz] of QU) { const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return bd; };
    const isQuay = new Set(QU.map(q => q[6]));
    const seaD = (x, z) => {
      let bd = 1e9, bp = 0, bs = 1, loose = false; const i0 = Math.floor(x / CH), j0 = Math.floor(z / CH);
      for (let r = 0; r <= 3 && bd > r * CH - CH; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const Lc = chash.get(i + ',' + j); if (!Lc) continue;
        for (const k of Lc) { const [ax, az, bx, bz, op] = CO[k], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), dx = x - ax - vx * t, dz = z - az - vz * t, d = Math.hypot(dx, dz);
          const cr = dx * vz - dz * vx, pd = Math.abs(cr) / (Math.hypot(vx, vz) || 1);   // (at a point two pieces share, the side is told by the one whose own line is the farther: at a sharp corner the other one has it wrong)
          if (d < bd - 1e-6 || (d < bd + 1e-6 && pd > bp)) { bd = d; bp = pd; bs = cr > 0 ? -1 : 1; loose = (t <= 0 && (op & 1)) || (t >= 1 && (op & 2)); } } }
      // away from the line (over 25 m) its side by the heights, unless OSM's coastline is near enough (in reach, not past a loose end) to tell:
      // the waterfront of the bay of Luanda was built out into the sea after the ground model's survey (Copernicus: 2010-2014), whose heights
      // there are still the sea's (0 m), so by the heights alone a false channel of water would run along the seafront road
      // (and within 120 m of the road with no coastline in reach (~150 m) it is land: the road is on land, so a shore would have to lie between;
      // by the heights there was a false pool beside the road at ~1.0 km)
      if (bd > 1e8 && nrDist(x, z) < 120) return -200;
      if (bd > 1e8 || (bd > 25 && loose)) { const sea = nrDem(x, z) < SEA + 0.6; return (bd > 1e8 ? 200 : bd) * (sea ? 1 : -1); }
      return bd * bs; };
    P.pad = (x, z, h) => {
      const sd = seaD(x, z);
      if (sd > 0) h = Math.min(h, SEA - 0.6 - Math.min(sd, 70) * 0.07);   // the sea's floor, deeper away from the shore
      else if (sd > -30) h = Math.max(h, SEA + 0.4 + Math.min(-sd, 30) * 0.03);   // (the shore stays above the water)
      if (sd <= 0 && QU.length) { const q = quayD(x, z); if (q < 95) {   // (the filled waterfront at QY, never over the road: under it within 6 m, as the shared ground)
        let f = lerp(lerp(SEA + 0.4, SEA + QY, sstep(0, QB, -sd)), h, sstep(70, 95, q)); const n = nrNear(x, z);   // (the bank down to the sea at the coastline)
        if (n.i >= 0 && n.dd < 6) f = Math.min(f, n.hn - 0.3 + 0.12 * n.dd * n.dd); if (n.i < 0) n.dd = 999;   // (nrNear's record is the caller's: put back as it was)
        h = Math.max(h, f); } }
      const fw = fortW(x, z); if (fw > 0) h = lerp(h, nrDem(x, z), fw);
      return h; };
    // the ground's colours (the dry season on the coast of Angola): the red laterite and ochre dust, dry grass in patches, the trees' canopy farther
    // out and the leaf litter under the crowns near the road, the dust of the town, the red rock of the steep banks, the sand of the beaches
    const PK = (LD.park || []).map(fl => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { pts: pts.concat([pts[0]]), b: [Math.min(...X) - 4, Math.max(...X) + 4, Math.min(...Z) - 4, Math.max(...Z) + 4] }; });
    const parkW = (x, z) => { let w = 0; for (const { pts, b } of PK) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) w = Math.max(w, inPoly(pts, x, z) ? 1 : sstep(4, 0, segD(pts, x, z))); return w; };   // (OSM's car parks: asphalt on the ground)
    // OSM's lawns (1), parks (2) and woods (3) by the road (LD.zel): 1 inside, soft over 3 m; zelK: the kind at a point (0 none)
    const ZE = (LD.zel || []).map(([k, fl]) => { const pts = []; for (let q = 0; q + 1 < fl.length; q += 2) pts.push([fl[q], fl[q + 1]]); const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { k, pts, b: [Math.min(...X) - 3, Math.max(...X) + 3, Math.min(...Z) - 3, Math.max(...Z) + 3] }; });
    const zelW = (x, z, k0, k1) => { let w = 0; for (const { k, pts, b } of ZE) if (w < 1 && k >= k0 && k <= k1 && x > b[0] && x < b[1] && z > b[2] && z < b[3]) w = Math.max(w, inPoly(pts, x, z) ? 1 : sstep(3, 0, segD(pts, x, z))); return w; };
    const zelK = (x, z) => { for (const { k, pts, b } of ZE) if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && inPoly(pts, x, z)) return k; return 0; };
    // OSM's paved square by the bay (LD.trg: way 530916981, place=square, the outer ring of the pedestrian area 7635415): 1 inside, soft over 2 m.
    // OSM has no surface for it: the paving's colour is an approximation (docs/proge/luanda.md)
    const TG = (LD.trg || []).map(fl => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { pts, b: [Math.min(...X) - 2, Math.max(...X) + 2, Math.min(...Z) - 2, Math.max(...Z) + 2] }; });
    const trgW = (x, z) => { let w = 0; for (const { pts, b } of TG) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) w = Math.max(w, inPoly(pts, x, z) ? 1 : sstep(2, 0, segD(pts, x, z))); return w; };
    // the two long office buildings the footbridge joins (LD.dol: the building's index in LD.bld and OSM's outline, 0 = its rectangle): closed outlines
    const DOL = (LD.dol || []).map(([n, fl]) => { const B = LD.bld[n], pts = [];
      if (fl) for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]);
      else { const ca = Math.cos(B[4]), sa = Math.sin(B[4]); for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) pts.push([B[0] + ca * u * B[2] / 2 - sa * v * B[3] / 2, B[1] + sa * u * B[2] / 2 + ca * v * B[3] / 2]); }
      if (pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.05) pts.pop();
      const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { n, B, pts, cl: pts.concat([pts[0]]), b: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)] }; });
    const dolIn = (x, z, m) => { for (const { cl, b } of DOL) if (x > b[0] - m && x < b[1] + m && z > b[2] - m && z < b[3] + m && (inPoly(cl, x, z) || segD(cl, x, z) < m)) return true; return false; };
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), sd = seaD(x, z), h = nrDem(x, z);
      // (the city's ground is packed dust, beige to grey-brown with a little red left in it: docs/proge/luanda.md, »Krog 2«)
      let r = 0.82 + (m - 0.5) * 0.16, g = 0.735 + (m - 0.5) * 0.13 + (q - 0.5) * 0.05, b = 0.62 + (m - 0.5) * 0.08 + (q - 0.5) * 0.06;
      const gr = sstep(0.45, 0.95, P.n2(x, z)) * 0.5; r = lerp(r, 0.74, gr); g = lerp(g, 0.69, gr); b = lerp(b, 0.53, gr);   // (dry grass: bleached straw over the dust, no yellow field)
      r = lerp(r, 0.66, sc * 0.6); g = lerp(g, 0.62, sc * 0.6); b = lerp(b, 0.4, sc * 0.6);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.36 + m * 0.06, can * 0.85); g = lerp(g, 0.42 + m * 0.05, can * 0.85); b = lerp(b, 0.24, can * 0.85);
      r = lerp(r, 0.62, cv * 0.8); g = lerp(g, 0.5, cv * 0.8); b = lerp(b, 0.38, cv * 0.8);
      const k = 0.96 + (q - 0.5) * 0.12; r = lerp(r, 0.8 * k, se * 0.55); g = lerp(g, 0.66 * k, se * 0.55); b = lerp(b, 0.52 * k, se * 0.55);
      const rk = sstep(0.9, 0.66, ny) * 0.95;
      r = lerp(r, 0.78 + q * 0.06, rk); g = lerp(g, 0.6 + q * 0.05, rk); b = lerp(b, 0.47 + q * 0.04, rk);
      const qd = QU.length && sd > -40 ? quayD(x, z) : 1e9;
      // (OSM's woods, parks and lawns: the green ground under them; then the paved walk along the shore, from the bank's top: OSM's footways 8-15 m
      // from the coastline, ways 527981635-527981645)
      const zf = zelW(x, z, 3, 3) * 0.75, zl = zelW(x, z, 1, 2) * 0.88, zt = 0.94 + (m - 0.5) * 0.2 + (q - 0.5) * 0.08;
      const tw = TG.length ? trgW(x, z) : 0; if (tw > 0) { const pv = 0.97 + (q - 0.5) * 0.08 + (m - 0.5) * 0.05; r = lerp(r, 0.8 * pv, tw); g = lerp(g, 0.77 * pv, tw); b = lerp(b, 0.71 * pv, tw); }   // (the square's paving: an approximation)
      if (zf > 0) { r = lerp(r, 0.47 * zt, zf); g = lerp(g, 0.52 * zt, zf); b = lerp(b, 0.3 * zt, zf); }
      if (zl > 0) { r = lerp(r, 0.5 * zt, zl); g = lerp(g, 0.62 * zt, zl); b = lerp(b, 0.33 * zt, zl); }
      const su = Math.max(zf, zl) > 0 ? sstep(0.52, 0.78, P.n2(x * 2.3 + 40, z * 2.3 - 70)) * 0.55 * Math.max(zf, zl) : 0;   // (dry season: straw and bare earth show through the grass)
      if (su > 0) { r = lerp(r, 0.8 * zt, su); g = lerp(g, 0.71 * zt, su); b = lerp(b, 0.5 * zt, su); }
      if (qd < 40) { const t = sstep(17, 12, qd) * sstep(QB - 1, QB + 1, qd), pv = 0.97 + (q - 0.5) * 0.08;
        r = lerp(r, 0.86 * pv, t); g = lerp(g, 0.83 * pv, t); b = lerp(b, 0.76 * pv, t);
        const bk = sstep(QB + 1, QB - 1, qd); r = lerp(r, 0.8 + q * 0.06, bk); g = lerp(g, 0.65 + q * 0.05, bk); b = lerp(b, 0.53 + q * 0.05, bk); }   // (the bank: the shore's reddish rock, dusted over)
      else if (sd > -22 && h < 3.0) { const t = sstep(-22, -6, sd) * sstep(3.0, 1.2, h); r = lerp(r, 1.1, t); g = lerp(g, 1.0, t); b = lerp(b, 0.82, t); }
      const pw = parkW(x, z); if (pw > 0) { const v = 0.52 + (q - 0.5) * 0.06; r = lerp(r, v, pw); g = lerp(g, v, pw); b = lerp(b, v * 1.02, pw); }
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.86, t); g = lerp(g, 0.8, t); b = lerp(b, 0.72, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(luGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines; the lap's road is one way (OSM), so its
       lanes are parted by broken lines (LD.pas; 3 m and 6 m between: no source for Angola's own sizes), no centre line; the markings across the road where OpenStreetMap has them (World.cesta's precne); the chequered lines at the start
       and at the finish ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    /* (the wet road: World.cesta's worn asphalt fills every dip of its pattern with water, on a road this wide dark-rimmed blots over all the lanes.
       A swept city avenue sheds its water to the kerbs: here the dips in the lanes fill only here and there, in broad soft-edged places, and what runs
       along the edge stays. Look only; the material is World.cesta's, put on after the build, so it is caught where it is set) */
    const LU_VODA = ['max( ceC.a * ( 0.72 + 0.4 * uCeX.x ), 0.75 * ceKol', 'max( ceC.a * ( 0.12 + 0.75 * smoothstep( 0.52, 0.74, ceN2.g ) ), 0.5 * ceKol'];
    const mokra = (m) => { if (!m || m.userData.luVoda) return; m.userData.luVoda = 1; const pB = m.onBeforeCompile, pK = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, re) { if (pB) pB.call(this, sh, re); sh.fragmentShader = sh.fragmentShader.replace(LU_VODA[0], LU_VODA[1]); };
      m.customProgramCacheKey = function () { return (pK ? pK.call(this) : '') + '|lu-voda'; }; };
    LU_CM.set(out, [null, mokra]); Object.defineProperty(out, 'cestaMat', LU_CESTA);
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    const DASH = 3, GAP = 6, pasAt = (s) => { let n = 1; for (const [s0, k] of LD.pas || []) if (s0 <= s && k) n = k; return n; }, brezCrt = (s) => XM.brez.some(([a, b]) => s + DASH > a && s < b);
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
    /* ---- the side roads (look only, from OSM: def.stranske): their strips, shoulders and posts; the walls and the edge lines open at their mouths ---- */
    const WL = [0.9, 0.9, 0.86], bar = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const naKopnem = (c) => {   // (a side road ends 6 m short of the sea where the map's line and the game's shore part; it fades out there)
      const xy = c[6], o = [xy[0], xy[1]];
      for (let k = 2; k < xy.length; k += 2) { const x0 = xy[k - 2], z0 = xy[k - 1], dx = xy[k] - x0, dz = xy[k + 1] - z0, n = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
        for (let j = 1; j <= n; j++) if (seaD(x0 + dx * j / n, z0 + dz * j / n) > -6) { if (j > 1) o.push(x0 + dx * (j - 1) / n, z0 + dz * (j - 1) / n); return c.slice(0, 5).concat([0, o]); }
        o.push(xy[k], xy[k + 1]); }
      return c; };
    // (the unpaved way by the offices, 1406 m: trodden earth with the avenue's dust on it, not clean pale gravel; an estimate, OSM gives no surface)
    const prasna = (c) => { if (c[0] !== 1406) return c; const q = c.slice(); q[7] = [1.12, 1.03, 0.9]; return q; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske.map(naKopnem).map(prasna), { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, odprta: true, drzava: 'Angola' }) : null;
    const tek0 = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const LOKI = [], lokRez = [[], []];   // (the side roads' rounded corners, see loki below; the spans of the lap's edge they take, per side, in samples)
    // (the kerb and the edge line, bit 2, stop where a rounded corner begins)
    const tek = (si, bit, a, b) => { let R = tek0(si, bit, a, b); if (bit !== 2) return R;
      for (const [u, v] of lokRez[si]) { const O = [];
        for (const run of R) { const e = run[run.length - 1]; if (v <= run[0] || u >= e) { O.push(run); continue; }
          const l = run.filter(f => f < u - 0.02), d = run.filter(f => f > v + 0.02); if (l.length) O.push(l.concat([u])); if (d.length) O.push([v].concat(d)); }
        R = O; }
      return R; };
    const fr = (f) => { const a = clamp(Math.floor(f), 0, N - 1); return [a, Math.min(N - 1, a + 1), clamp(f - a, 0, 1)]; };
    const PtF = (f, o, y) => { const [i, j, t] = fr(f), p = Pt(i, o, y); if (t < 1e-6) return p; const q = Pt(j, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const wAtF = (f) => { const [i, j, t] = fr(f); return lerp(T.wAt(i), T.wAt(j), t); };
    const barF = (f, side) => { const [i, j, t] = fr(f); return lerp(bar(i, side), bar(j, side), t); };
    /* ---- the corners of the mouths rounded (look only): between the lap's edge and a side road's edge a piece of asphalt with a curved outer edge,
       up to 6 m along both, as every avenue's kerb turns into a side street. Read off the strips' own rows, so that it joins them without a step;
       its triangles go into the strips' own meshes ---- */
    const vrste0 = [], trk0 = [];
    if (SC) {
      class Zapis0 { row(p, c) { vrste0.push({ p, c, n: 1 }); return vrste0.length - 1; } link(a, b) { vrste0[b].n = 0; } }
      SC.asfalt(Zapis0, () => [0.8, 0.76, 0.7]);
      for (const v of vrste0) { if (v.n) trk0.push([]); trk0[trk0.length - 1].push(v); }
      const naCrti = (x, z) => { const n = nrNear(x, z), i = n.i; if (i < 0) return null; const dx = x - T.px[i], dz = z - T.pz[i]; return { f: clamp(i + (dx * T.tx[i] + dz * T.tz[i]) / ds, 0, N - 1), o: dx * T.nx[i] + dz * T.nz[i] }; };
      const vTr = (a, b, x, z) => { let q = 0; for (const [m, n] of [[a[0], a[4]], [a[4], b[4]], [b[4], b[0]], [b[0], a[0]]]) { const c = (n[0] - m[0]) * (z - m[2]) - (n[2] - m[2]) * (x - m[0]); if (!q) q = Math.sign(c); else if (c * q < 0) return false; } return true; };
      const naTujem = (t, x, z) => trk0.some((V, j) => j !== t && V.some((a, k) => k && Math.hypot(a.p[2][0] - x, a.p[2][2] - z) < 30 && vTr(V[k - 1].p, a.p, x, z)));
      const US = trk0.map(V => { const a = naCrti(V[0].p[0][0], V[0].p[0][2]), b = naCrti(V[0].p[4][0], V[0].p[4][2]); return a && b ? { a, b, side: a.o > 0 ? 1 : -1 } : null; });
      US.forEach((u, t) => { if (!u) return;
        for (const sg of [0, 4]) { const e = sg ? u.b : u.a, dir = Math.sign(e.f - (sg ? u.a : u.b).f) || 1, V = trk0[t], si = u.side > 0 ? 1 : 0;
          let R = Math.min(6, barF(e.f, u.side) - wAtF(e.f) + 1.5, (dir > 0 ? N - 1 - e.f : e.f) * ds - 1);
          US.forEach((q, j) => { if (j === t || !q || q.side !== u.side) return; for (const h of [q.a, q.b]) { const g = (h.f - e.f) * dir * ds; if (g > -1) R = Math.min(R, g / 2 - 0.2); } });
          if (R < 1.5) continue;
          const rob = [], M = 6; let k = 1, l0 = 0;   // (the strip's own edge up to R metres from the lap)
          for (; k < V.length && l0 < R; k++) { const p = V[k - 1].p[sg], q = V[k].p[sg], l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1e-6, h = Math.min(1, (R - l0) / l); if (k === 1) rob.push([p, V[0].c[sg]]);
            rob.push([[0, 1, 2].map(j => lerp(p[j], q[j], h)), [0, 1, 2].map(j => lerp(V[k - 1].c[sg][j], V[k].c[sg][j], h))]); l0 += l * h; }
          if (l0 < R - 0.1 || rob.length < 2) continue;
          const A = rob[0][0], B = rob[rob.length - 1][0], oA = Math.abs(e.o), P = []; if (naTujem(t, B[0], B[2])) continue;
          for (let m = M; m > 0; m--) { const f = e.f + dir * R * m / M / ds, p = PtF(f, u.side * oA, 0.03); P.push([p, V[0].c[sg]]); }
          const osn = P.concat(rob), nn = osn.length - 1, p0 = osn[0][0]; let len = 0; const D = [0]; for (let m = 1; m <= nn; m++) D.push(len += Math.hypot(osn[m][0][0] - osn[m - 1][0][0], osn[m][0][2] - osn[m - 1][0][2]));
          const kriv = osn.map(([b, c], m) => { const v = D[m] / len, w0 = (1 - v) * (1 - v), w1 = 2 * v * (1 - v), w2 = v * v, x = w0 * p0[0] + w1 * A[0] + w2 * B[0], z = w0 * p0[2] + w1 * A[2] + w2 * B[2]; let y = w0 * p0[1] + w1 * A[1] + w2 * B[1];
            const n = naCrti(x, z); if (n) { const d = Math.abs(n.o), i = Math.round(n.f); if (d < bar(i, u.side) + 0.6) y = Math.max(y, T.hy[i] + vergeAt(i, u.side, d) + 0.03); } return [[x, y, z], c.map(q => q * 0.93)]; });
          LOKI.push({ t, sg, i0: Math.round((u.a.f + u.b.f) / 2), osn, kriv, D, R }); const f1 = e.f + dir * R / ds; lokRez[si].push([Math.min(e.f, f1), Math.max(e.f, f1)]); } });
      out.loki = LOKI.length;
    }
    if (SC) { out.cestaRob = SC.ustja.slice(); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]).sc = 1; out.stranske = SC.n; }
    /* ---- the road's other carriageway (one way back, from OSM: LD.nas), to the left of the lap's own: look only, behind the barrier. Where the
       game's road, wider than the real one, comes too near, it is moved out so that a strip of the median stays (NG m from the barrier). It lies
       on the ground, level across, a kerb on both edges; circles keep the houses, the trees and the crowd off it. Where it leaves the lap it goes
       on along OSM's line (LD.nasK), up to 80 m from the lap: a step of the run's end each (k: its number, i: the end's own) ---- */
    /* the road bridge the other carriageway comes down from (LD.most: OSM's bridge=yes way, its line and the ways that go under it). OSM has no height
       for it and the ground model is level there, so ITS HEIGHTS ARE ESTIMATES: svetla m clear over the ways under it, a deck deb m deep, the way up
       to it no steeper than naklon (on a bank between walls before OSM's bridge begins), a parapet ograja m high, the far end on a wall */
    const MOST = { svetla: 4.7, deb: 1.1, naklon: 0.08, ograja: 0.9 }, KON = [...(LD.nasK || []), ...(LD.most || []).map(([k, e, u0, fl, pod]) => [k, e, fl, { u0, pod }])];
    let nPas = 0, nNas = 0, nSteb = 0; const NAS = [], NG = 1.4, NST = 2, gCol = (x, z) => P.colFn(x, z, 1, 99, 0, []);
    for (const [nr, run] of (LD.nas || []).entries()) {
      const n0 = NAS.length;
      const at = (s) => { let k = 0; while (k + 2 < run.length && run[k + 1][0] <= s) k++; const a = run[k], b = run[k + 1], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1), h = (n) => (n < 2 ? 2.4 : n * 1.65 + 0.3); return [lerp(a[1], b[1], t), lerp(h(a[2]), h(b[2]), t), a[2]]; };
      const Q = []; for (let i = Math.ceil(run[0][0] / ds / NST) * NST; i <= Math.min(N - 1, run[run.length - 1][0] / ds); i += NST) { const [o, hw, n] = at(i * ds); Q.push({ i, hw, n, o: Math.min(o, -(T.bl[i] + NG + hw)) }); }
      const os = Q.map((q, k) => { let a = 0, c = 0; for (let j = Math.max(0, k - 4); j <= Math.min(Q.length - 1, k + 4); j++) { a += Q[j].o; c++; } return Math.min(a / c, -(T.bl[q.i] + NG + q.hw)); });
      let R0 = [], last = null; const close = () => { if (R0.length > 5) NAS.push(R0); R0 = []; last = null; };
      Q.forEach((q, k) => {
        const i = q.i, c = Pt(i, os[k], 0), x = c[0], z = c[2];
        if (last && (x - last.x) * T.tx[i] + (z - last.z) * T.tz[i] < 0.8) return;   // (the inside of a bend: no folding back)
        const nn = nrNear(x, z), other = nn.i >= 0 && Math.abs(nn.i - i) * ds > 60 && nn.dd < q.hw + 1; if (nn.i < 0) nn.dd = 999;
        if (other || seaD(x, z) > -q.hw - 1.5 || inFort(x, z, q.hw + 1)) { close(); return; }
        last = { i, x, z, hw: q.hw, n: q.n, s: i * ds }; R0.push(last);
      });
      close();
      for (const [kr, konec, fl, mo] of KON) if (kr === nr && NAS.length > n0) {
        const Rn = NAS[konec ? NAS.length - 1 : n0], e = Rn[konec ? Rn.length - 1 : 0], [oe, , ne] = at(e.s), ce = Pt(e.i, oe, 0), V = [[ce[0], ce[2], ne]], S = [0], st = NST * ds;
        for (let q = 0; q < fl.length; q += 3) V.push([fl[q], fl[q + 1], fl[q + 2]]);
        for (let q = 1; q < V.length; q++) S.push(S[q - 1] + Math.hypot(V[q][0] - V[q - 1][0], V[q][1] - V[q - 1][1]));
        const dol = S[S.length - 1], na = (u) => { let q = 0; while (q + 2 < S.length && S[q + 1] <= u) q++; const f = clamp((u - S[q]) / (S[q + 1] - S[q] || 1), 0, 1); return [lerp(V[q][0], V[q + 1][0], f), lerp(V[q][1], V[q + 1][1], f), V[q + 1][2]]; };
        const sir = (n) => (n < 2 ? 2.4 : n * 1.65 + 0.3), add = [];
        for (let k = 1; k * st <= dol; k++) {   // (the corners rounded over +-6 m, the run's shift from OSM's line taken back over 30 m, the width changes over 24 m)
          const u = k * st, h = Math.min(6, u, dol - u), P3 = [-1, -0.5, 0, 0.5, 1].map(f => na(u + f * h)), w = sstep(30, 0, u), n = na(u)[2], W = [-12, -8, -4, 0, 4, 8, 12].map(d => (u + d < 0 ? e.hw : sir(na(Math.min(u + d, dol))[2]))), hw = W.reduce((a, b) => a + b, 0) / W.length;
          const x = P3.reduce((a, q) => a + q[0], 0) / 5 + (e.x - ce[0]) * w, z = P3.reduce((a, q) => a + q[1], 0) / 5 + (e.z - ce[2]) * w;
          if (seaD(x, z) > -hw - 1.5 || inFort(x, z, hw + 1)) break;
          add.push({ i: e.i, k, x, z, hw, n, s: e.s + (konec ? u : -u), mo, U: mo ? mo.u0 + u : 0 });
        }
        if (mo && add.length) for (const r of Rn) { r.mo = mo; r.U = mo.u0 - Math.abs(r.s - e.s); r.x0 = r.x; r.z0 = r.z; }   // (U: metres along the bridge from its end by the lap, below 0 before it)
        if (konec) Rn.push(...add); else Rn.unshift(...add.reverse());
        // (where the run, moved out from OSM's line, goes over into it: the corner there is the game's, not OSM's; evened out over 7 steps to each side, less and less, no nearer to the barrier)
        const j = konec ? Rn.length - add.length : add.length;
        for (let n = 0; n < 6; n++) for (let k = Math.max(1, j - 7); k <= Math.min(Rn.length - 2, j + 7); k++) { const a = Rn[k - 1], b = Rn[k + 1], r = Rn[k], f = 0.5 * (1 - Math.abs(k - j) / 8), x = lerp(r.x, (a.x + b.x) / 2, f), z = lerp(r.z, (a.z + b.z) / 2, f), d0 = nrNear(r.x, r.z), d1 = nrNear(x, z);
          if (d1.i < 0 || d1.dd >= Math.min(r.hw + NG, d0.i < 0 ? 1e9 : d0.dd)) { r.x = x; r.z = z; } }
      }
    }
    const nasK = [];   // (nasKs, further on: the same without the bridge's rows)
    for (const Rn of NAS) {
      Rn.forEach((r, k) => { const a = Rn[Math.max(0, k - 1)], b = Rn[Math.min(Rn.length - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; r.nx = -(b.z - a.z) / l; r.nz = (b.x - a.x) / l;
        const sg = !r.k && r.nx * T.nx[r.i] + r.nz * T.nz[r.i] < 0 ? -1 : 1; r.nx *= sg; r.nz *= sg; });
      const need = Rn.map((r) => { let y = -1e9; for (const u of [-1, -0.5, 0, 0.5, 1]) for (const v of [-0.5, 0, 0.5]) y = Math.max(y, nrGround(r.x + r.nx * r.hw * u + r.nz * 4 * v, r.z + r.nz * r.hw * u - r.nx * 4 * v));
        const d = -((r.x - T.px[r.i]) * T.nx[r.i] + (r.z - T.pz[r.i]) * T.nz[r.i]) - r.hw, vh = r.k ? -9 : vergeAt(r.i, -1, d); return Math.max(y, vh > -9 ? T.hy[r.i] + vh : -1e9) + 0.1; });
      // (past the lap over 4 m to a side instead of 12: on the falling ground there the wider window lifted the road up to 1.9 m over the ground model)
      const okno = Rn.map((r) => (r.k ? Math.max(1, 3 - (r.k >> 1)) : 3)), mx = need.map((_, k) => Math.max(...need.slice(Math.max(0, k - okno[k]), k + okno[k] + 1)));
      Rn.forEach((r, k) => { const w = mx.slice(Math.max(0, k - okno[k]), k + okno[k] + 1); r.y = Math.max(need[k], w.reduce((a, b) => a + b, 0) / w.length); const e = exclPush(r.x, r.z, r.hw + 1.8); e.sc = 1; if (r.k) { e.nk = 1; nasK.push(r); }
        if (r.mo && (r.k || r.x0 !== r.x || r.z0 !== r.z)) { e.vz = 2; if (!r.k) { const g = exclPush(r.x0, r.z0, r.hw + 1.8); g.sc = 1; g.vz = 1; } }   // (the two views: above, at excludedS)
        nNas++; });
      const mo = (Rn.find(r => r.mo) || {}).mo, ob = mo ? Rn.filter(r => r.U >= mo.pod[0][0] - 4 && r.U <= mo.pod[mo.pod.length - 1][0] + 4) : [];
      if (ob.length) {   // (level over the ways under it, up to it from the lap's side over a length that keeps to MOST.naklon, down again past the last of them)
        const U1 = mo.pod[0][0] - 4, U2 = mo.pod[mo.pod.length - 1][0] + 4, Yc = Math.max(...ob.map(r => r.y)) + MOST.svetla + MOST.deb, Ua = U1 - 1.5 * (Yc - ob.reduce((a, r) => (r.U < a.U ? r : a)).y) / MOST.naklon;
        const Um = Math.max(...Rn.map(r => r.U)), pod = (U) => mo.pod.some(([m, h]) => Math.abs(U - m) < (h.startsWith('primary') ? 8 : h === 'footway' ? 3 : 4)); let zs = 0, st = 0;
        for (const r of Rn) { const d = r.U - U2, y = r.U <= U1 ? lerp(r.y, Yc, sstep(Ua, U1, r.U)) : d <= 0 ? Yc : Yc - MOST.naklon * (d < 10 ? d * d / 20 : d - 5); r.lift = Math.max(0, y - r.y); r.y += r.lift; r.poln = r.U < 0 || r.U === Um; }
        // (the piers: ~24 m apart, none where a way of OSM or a side road of the game goes under: up to 32 m there)
        const od = Rn.filter(r => !r.poln && !pod(r.U) && Um - r.U >= 8 && !(SC && SC.krogi.some(([x, z, R]) => Math.hypot(x - r.x, z - r.z) < R + 2))).sort((a, b) => a.U - b.U);
        od.forEach((r, k) => { const nx = k + 1 < od.length ? od[k + 1].U : Um; if (r.U - zs >= 22 || (nx - zs > 32 && r.U - zs >= 8)) { r.steber = 1; zs = r.U; st++; } });
        out.most = { dol: +Um.toFixed(1), vrh: +Yc.toFixed(2), nad: +(Yc - MOST.deb - Math.max(...ob.map(r => r.y - r.lift))).toFixed(2), stebri: st, dovoz: +(-Ua).toFixed(1), konec: +Rn.find(r => r.U === Um).lift.toFixed(2), ocena: MOST };
      }
    }
    // (js/world-realizem7.js: does the line from a to b come on to the other carriageway? OSM's walls and fences are left out there)
    out.naCesti = (ax, az, bx, bz) => { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
      for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); if (NAS.some(Rn => Rn.some(r => Math.hypot(x - r.x, z - r.z) < r.hw + 0.8))) return true; } return false; };
    const nasP = (r, u, y) => [r.x + r.nx * u, r.y + y, r.z + r.nz * u];
    const nasDraw = (gr, gl, c0) => {
      const kc = [0.74, 0.73, 0.7], kt = [0.84, 0.83, 0.79], ko = [0.66, 0.65, 0.62], kb = [0.5, 0.5, 0.48], kz = [0.86, 0.84, 0.79], kd = [0.7, 0.66, 0.59];   // (kz, kd: the bridge's outer walls, pale above, dusty at the foot)
      // (the bridge and the bank up to it: a parapet instead of the kerb, its outer face down to the deck's underside, or to the ground where it stands on a bank or a wall)
      const tlaR = (r, u) => { const g = nasP(r, u, 0); return Math.min(nrGround(g[0], g[2]) - r.y, -r.lift) - 0.3; };
      const mostRob = (gl, r, sd) => { const w = r.hw, o = w + 0.3, h = Math.min(MOST.ograja, 0.13 + r.lift * 2), yb = r.poln ? tlaR(r, sd * o) : -MOST.deb;
        let p = [nasP(r, sd * w, 0), nasP(r, sd * w, h), nasP(r, sd * o, h), nasP(r, sd * o, Math.max(yb, -0.3)), nasP(r, sd * o, yb)], c = [kc, kt, kt, kz, kd]; if (sd < 0) { p = p.reverse(); c = c.reverse(); } return gl.row(p, c); };
      const mostStena = (gl, r) => { const o = r.hw + 0.3, yb = Math.min(tlaR(r, -o), tlaR(r, o)), A = [nasP(r, -o, -0.02), nasP(r, o, -0.02)], B = [nasP(r, -o, yb), nasP(r, o, yb)];   // (the wall across under the deck's end: seen from both sides)
        for (const [a, b] of [[A, B], [B, A]]) gl.link(gl.row(a, [kz, kz]), gl.row(b, [kd, kd]), 0, 1); };
      /* (a rib down the bridge's outer wall at every panel's joint) */
      const mostRebro = (gl, r, sd) => { const o = r.hw + 0.3, yb = r.y + (r.poln ? tlaR(r, sd * o) : -MOST.deb), yt = r.y + Math.min(MOST.ograja, 0.13 + r.lift * 2) - 0.02, tx = -r.nz, tz = r.nx, kr = kz.map(v => v * 1.06), K = [[0, -0.21], [0.13, -0.21], [0.13, 0.21], [0, 0.21]].map(([u, v]) => [r.x + r.nx * sd * (o + u) + tx * v, r.z + r.nz * sd * (o + u) + tz * v]);
        if ((K[1][0] - K[0][0]) * (K[3][1] - K[0][1]) - (K[1][1] - K[0][1]) * (K[3][0] - K[0][0]) > 0) K.reverse(); gl.link(gl.row(K.map(q => [q[0], yt, q[1]]), K.map(() => kr)), gl.row(K.map(q => [q[0], yb, q[1]]), K.map(() => kd)), 0, 3); };
      const mostSteber = (gl, r) => { const pw = r.hw * 0.55, tx = -r.nz, tz = r.nx, K = [[-pw, -0.6], [pw, -0.6], [pw, 0.6], [-pw, 0.6], [-pw, -0.6]].map(([u, v]) => [r.x + r.nx * u + tx * v, r.z + r.nz * u + tz * v]);
        const yb = Math.min(...K.map(q => nrGround(q[0], q[1]))) - 0.5, yt = r.y - MOST.deb, cr = (K[1][0] - K[0][0]) * (K[3][1] - K[0][1]) - (K[1][1] - K[0][1]) * (K[3][0] - K[0][0]); if (cr > 0) K.reverse();   // (the faces outwards)
        gl.link(gl.row(K.map(q => [q[0], yt, q[1]]), K.map(() => ko)), gl.row(K.map(q => [q[0], yb, q[1]]), K.map(() => kb)), 0, 4); nSteb++; };
      for (const Rn of NAS) { let pr = -1, pe = null, q = null, pk = null, ps = null;
        for (let k = 0; k < Rn.length; k++) { const r = Rn[k]; if (r.i < c0 || r.i > c0 + RC) { if (!(k + 1 < Rn.length && Rn[k + 1].i > c0 && r.i < c0)) continue; }
          const w = r.hw, us = [-w, 0, w], tn = 0.86 * secT[r.i] - 0.04, row = gr.row(us.map(u => nasP(r, u, 0)), us.map(u => { const c = tn - (u ? 0.05 : 0); return [c, c, c * 1.02]; }), us.map(u => [(u + w) / tileL, r.s / tileL]));
          const us3 = (u, m) => !!SC && !(r.lift > 0.05) && SC.krogi.some(([x, z, R]) => Math.hypot(x - r.x - r.nx * u, z - r.z - r.nz * u) < R - m);   // (open at the side roads' mouths: each edge and each lane's line by itself)
          const e = [-1, 1].map(sd => us3(sd * w, 0.9) ? null : gl.row([nasP(r, sd * (w - 0.3) - 0.07, 0.016), nasP(r, sd * (w - 0.3) + 0.07, 0.016)], [WL, WL]));
          const kr = [-1, 1].map(sd => { if (us3(sd * w, 0.9)) return null; if (r.lift > 0.05) return mostRob(gl, r, sd);
            const g0 = nasP(r, sd * (w + 1.3), 0); g0[1] = Math.min(nrGround(g0[0], g0[2]) - 0.05, r.y + 0.1);
            const f0 = nasP(r, sd * (w + 0.3), 0), fy = Math.min(0.06, nrGround(f0[0], f0[2]) - r.y - 0.05), kw = sstep(0.25, 0.6, 0.06 - fy);   // (kw: where the ground lies lower, the kerb stands on a low concrete edge wall down to it, no earth hung on the kerb)
            let p = [nasP(r, sd * w, 0), nasP(r, sd * w, 0.13), nasP(r, sd * (w + 0.22), 0.13), nasP(r, sd * (w + 0.24), lerp(0.06, fy, kw)), g0], gc = gCol(g0[0], g0[2]).map((v, j) => lerp(v * TEK[j], VG2[j], 0.6)), gz = gCol(g0[0], g0[2]).map((v, j) => v * TEK[j] * 1.12), c = [kc, kt, kt, gc.map((v, j) => lerp(v, ko[j] * 0.72, kw)), gz]; if (sd < 0) { p = p.reverse(); c = c.reverse(); } return gl.row(p, c); });
          const sf = r.lift > MOST.deb + 0.2 ? gl.row([nasP(r, w + 0.3, -MOST.deb), nasP(r, -w - 0.3, -MOST.deb)], [kb, kb]) : null;   // (the deck's underside)
          if (r.steber) mostSteber(gl, r);
          if (r.lift > 0.35 && q && Math.floor(r.s / 4) !== Math.floor(q.s / 4)) for (const sd of [-1, 1]) if (!us3(sd * w, 0.9)) mostRebro(gl, r, sd);
          if (pr >= 0 && r.mo && !r.poln !== !q.poln) mostStena(gl, r.poln ? r : q);
          if (pr >= 0 && sf !== null && ps !== null) gl.link(ps, sf, 0, 1);
          if (pr >= 0) { gr.link(pr, row, 0, 2);
            if (pe) for (const j of [0, 1]) if (e[j] !== null && pe[j] !== null) gl.link(pe[j], e[j], 0, 1);
            if (pk) for (const j of [0, 1]) if (kr[j] !== null && pk[j] !== null) gl.link(pk[j], kr[j], 0, 4);
            if (pe && r.n > 1 && (r.k || r.i / NST) % 3 === 0) for (let m = 1; m < r.n; m++) { if (us3(-w + 2 * w * m / r.n, 0.9)) continue; const u = (a) => -a.hw + 2 * a.hw * m / r.n, f = 0.25;   // (a broken line between the lanes, ~3 m in every ~12)
              const a = q, b = r, l0 = gl.row([nasP(a, u(a) - 0.07, 0.016), nasP(a, u(a) + 0.07, 0.016)], [WL, WL]), t = 1 - f, pm = (d) => { const A = nasP(a, u(a) + d, 0.016), B = nasP(b, u(b) + d, 0.016); return A.map((v, j) => lerp(v, B[j], t)); }, l1 = gl.row([pm(-0.07), pm(0.07)], [WL, WL]); gl.link(l0, l1, 0, 1); } }
          pr = row; pe = e; pk = kr; q = r; ps = sf; } }
    };
    /* ---- the kerbs on both edges of the lap's road and the pavement on its right, out to the barrier (look only: a few centimetres high, the verge
       the cars drive on is as it was). OSM maps the pavement beside the road at 268-580 m (way 530916961); on the rest of the city's streets
       (TLAK: to the offices with their footbridge, and from the interchange along the avenue to the finish) it is an estimate. On the left the median
       stays bare with its kerb, as decided ---- */
    const TEK = [0.735, 0.705, 0.665], VG2 = [0.61, 0.57, 0.51];   // (the ground's texture on the average, for what lies on the ground and has none; the dust at the kerb)
    let barvaTal = null, barvaTla = null; const TLAK = [[0, 1420], [2452, L]], ROB_H = 0.06, naTlak = (i, side) => side > 0 && TLAK.some(([a, b]) => i * ds >= a && i * ds <= b);
    const tlMat = new THREE.MeshLambertMaterial({ map: ownTex(luTlakTex()), vertexColors: true });
    tlMat.polygonOffset = true; tlMat.polygonOffsetFactor = 1; tlMat.polygonOffsetUnits = 2;
    const robnik = (gl, gt, c0) => {
      const kc = [0.66, 0.65, 0.62], kt = [0.82, 0.81, 0.77], tl = [0.7, 0.68, 0.64], tz = [0.64, 0.59, 0.51];
      for (const si of [0, 1]) { const side = si ? 1 : -1, red = (g, p, c, uv) => (side < 0 ? g.row(p.reverse(), c.reverse(), uv && uv.reverse()) : g.row(p, c, uv));
        for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) { let pk = -1;
          for (const f of run) { const w = wAtF(f), k = red(gl, [PtF(f, side * w, 0.0), PtF(f, side * w, ROB_H), PtF(f, side * (w + 0.2), ROB_H), PtF(f, side * (w + 0.22), -0.06)], [kc, kt, kt, kc]); if (pk >= 0) gl.link(pk, k, 0, 3); pk = k; } } }
      // (the pavement runs on across the side roads' mouths, lowered there, so that their asphalt, 3 cm above the road, cuts it along its own edge)
      const ust = (i) => { if (!SC) return false; for (let j = i - 1; j <= i + 1; j++) if (SC.rez[1][clamp(j, 0, N - 1)] & 3) return true; return lokRez[1].some(([a, b]) => i > a - 1 && i < b + 1); };
      let pt = -1;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) { if (!naTlak(i, 1)) { pt = -1; continue; }
        const w = T.wAt(i), b = bar(i, 1), h = ust(i) ? 0.016 : ROB_H - 0.015, o = [w + (ust(i) ? -0.04 : 0.12), w + 0.8, Math.max(w + 1.2, b - 0.3), b + 0.15];
        const q = gt.row(o.map(d => Pt(i, d, Math.max(vergeAt(i, 1, d) + 0.012, h))), [tl, tl, tl, tz], o.map(d => [(d - w) / 8, i * ds / 8])); if (pt >= 0) gt.link(pt, q, 0, 3); pt = q; }
    };
    // (what every avenue of a city has and OSM does not map: the asphalt mended in squares, the covers of the shafts. Look only, their places an estimate
    // (by the hash of the metre); each inside one lane, clear of the painted lines, the crossings and the chequered lines)
    let nKrpe = 0, nJaski = 0, nTlak = 0;
    const krpeJaski = (gr, gl, c0) => {
      const s0 = c0 * ds, s1 = Math.min(c0 + RC, N - 1) * ds, prosto = (a, b) => Math.abs(a - sStart) > 12 && Math.abs(a - sFin) > 12 && !XM.kosi.some(q => a < Math.max(q[0], q[1]) + 1 && b > Math.min(q[0], q[1]) - 1);
      for (let k = Math.ceil(s0 / 26); k * 26 < s1; k++) { const r = crH(k, 11, 81), s = k * 26 + r * 9, n = pasAt(s), w = T.wAt(T.idx(s)), lw = 2 * w / n, m = Math.floor(crH(k, 12, 81) * n), oL = -w + lw * m;
        if (crH(k, 13, 81) < 0.5) {   // (a mended square: the asphalt's own texture, a darker tone)
          const len = 2.5 + crH(k, 14, 81) * 7, e = s + len, wd = lw * (0.42 + crH(k, 15, 81) * 0.3), o0 = oL + 0.45 + crH(k, 16, 81) * Math.max(0, lw - wd - 0.9), o1 = Math.min(o0 + wd, oL + lw - 0.4), t = 0.6 + crH(k, 17, 81) * 0.08;
          if (e >= s1 || !prosto(s, e)) continue;
          const S = [s]; for (let i = Math.floor(s / ds) + 1; i * ds < e - 0.05; i++) S.push(i * ds); S.push(e);
          let pr = -1; for (const x of S) { const q = gr.row([PtS(x, o0, 0.032), PtS(x, o1, 0.032)], [[t, t, t * 1.02], [t, t, t * 1.02]], [[(o0 + w) / tileL, x / tileL], [(o1 + w) / tileL, x / tileL]]); if (pr >= 0) gr.link(pr, q, 0, 1); pr = q; }
          nKrpe++;
        } else if (prosto(s - 1, s + 1)) {   // (a cover: a dark rim, a lighter lid)
          const o = oL + lw * (0.35 + crH(k, 18, 81) * 0.3);
          for (const [R, y, c] of [[0.42, 0.031, [0.2, 0.2, 0.2]], [0.33, 0.036, [0.36, 0.35, 0.33]]]) { const v = []; for (let j = 0; j <= 10; j++) { const f = j / 10 * Math.PI, u = -Math.cos(f) * R, h = Math.sin(f) * R; v.push([u, h]); }
            let pr = -1; for (const [u, h] of v) { const q = gl.row([PtS(s + u, o - h, y), PtS(s + u, o + h, y)], [c, c]); if (pr >= 0) gl.link(pr, q, 0, 1); pr = q; } }
          nJaski++;
        } }
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true), gl = new RB(), gt = new RB(true); let pr = -1;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) { let pq = -1; for (const f of run) { const w = wAtF(f), l = gl.row(si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)], [WL, WL]); if (pq >= 0) gl.link(pq, l, 0, 1); pq = l; } }   // (the edge lines, open at the side roads' mouths)
      for (let k = Math.ceil(c0 * ds / (DASH + GAP)), s; (s = k * (DASH + GAP)) < Math.min(c0 + RC, N - 1) * ds && s + DASH < L; k++) {   // (the lines between the lanes)
        const n = pasAt(s), w = T.wAt(T.idx(s)); if (n < 2 || brezCrt(s)) continue;
        for (let q = 1; q < n; q++) { const o = -w + 2 * w * q / n; layX(gl, [s, s + DASH, o - 0.07, o + 0.07]); nPas++; }
      }
      for (const q of xk.get(c0 / RC) || []) layX(gl, q);
      krpeJaski(gr, gl, c0);
      nasDraw(gr, gl, c0); robnik(gl, gt, c0);
      addM(gr, aMat); addM(gl, lMat); addM(gt, tlMat);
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

    /* ---- the barriers (Core's T.bl / T.br) drawn as the city's low concrete barriers; at the start and at the finish white walls with a catch
       fence and the crowd behind it; a barrier across the road at both its ends ---- */
    const startArea = (i) => { const d = dS(i * ds); return d < 140 || d > dFin - 100; };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 concrete, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ map: ownTex(luOgradaTex()), vertexColors: true, side: THREE.DoubleSide });
    const conc = [0.84, 0.82, 0.78], concD = [0.64, 0.62, 0.58], concT = [0.9, 0.88, 0.84], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    const wallRow = (gr, f, side, k) => {
      const b = barF(f, side), o = side * (b + 0.1), o2 = side * (b + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(f >> 3, side, 71) * 0.1;
      const c1 = k === 1 ? wh : conc.map(v => v * tone), c2 = k === 0 ? concT : wh;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [c1, c1, c2, c2], uv = [0.004, 0.62, 0.68, 0.996].map(v => [f * ds / 12, v]);
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); uv = uv.reverse(); }
      return gr.row(p, c, uv);
    };
    const capW = (gr, f, side, k) => { const b = barF(f, side), o0 = side * (b + 0.1), o1 = side * (b + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(f >> 3, side, 71) * 0.1, cc = k === 1 ? whD : concD.map(v => v * tone); gr.link(gr.row([PtF(f, o0, -0.5), PtF(f, o1, -0.5)], [cc, cc], [[0.1, 0.02], [0.13, 0.02]]), gr.row([PtF(f, o0, h), PtF(f, o1, h)], [cc, cc], [[0.1, 0.6], [0.13, 0.6]]), 0, 1); };   // (the end of a cut barrier)
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true);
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
    /* (flat roofs and trodden paths carry the ground's own texture: `tla`, uv = the world's metres over the texture's 14 m; ravno = a flat quad) */
    const tla = new Chunks(256, true), uvT = (p) => [p[0] / 14, p[2] / 14], naT = (c) => c.map((v, j) => v / TEK[j]);
    const ravno = (g, a, b, c, d, cols) => { const q = tla.get(a[0], a[2]); if (g === off) offS.quadUp(a, b, c, d, cols, [a, b, c, d].map(uvT)); else q.quadUp(a, b, c, d, cols.map(naT), [a, b, c, d].map(uvT)); };
    const scen = new Chunks(128), stene = new Chunks(256, true), fasada = ownTex(luFacadeTex()); out.winMaps = [fasada];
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
    let nBld = 0, nFill = 0, nBrez = 0, nStone = 0, nPost = 0, nDolF = 0, nMostF = 0;
    const dolS = [], brvS = [], BRV_Y = 6.2, BRV_W = 2.6;   // (the footbridge's deck above the ground and its width: estimates, not in OSM)

    /* ---- the fortress on the hill: the simple one (one mesh) until the model of assets/landmarks/luanda.glb has loaded (World.znamenitost):
       its walls along the outline, battered, ochre, a white cordon under the parapet, the parapet's merlons, a sentry box on each bastion's
       point (the yard's buildings are only the model's, on their OSM footprints) ---- */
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
      for (let k = 0; k + 1 < u.length; k++) {   // the sentry boxes on the bastions' points (the sharp outward corners)
        const p = u[k], a = u[(k - 1 + u.length - 1) % (u.length - 1)], b = u[k + 1], e1 = Math.atan2(p[1] - a[1], p[0] - a[0]), e2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
        let tn = e2 - e1; while (tn > Math.PI) tn -= TAU; while (tn < -Math.PI) tn += TAU;
        if (tn * ori < 0.9) continue;
        const y = nrDem(p[0], p[1]) + 7.5; cyl(gF, p[0], y, p[1], 0.95, 2.3, 8, wht, null, 0.95); cone(gF, p[0], y + 2.3, p[1], 1.1, 1.2, 8, wht, wht, 0);
      }
      const fm = new THREE.Mesh(gF.geometry(), matV); fm.castShadow = fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm);
      exclPush(FC[0], FC[1], FR + 6); nStone++;
      out.fort = fm; out.marks = { Trdnjava: FC.slice() };
      if (World.znamenitost) World.znamenitost.add('luanda', root, { x: FC[0], z: FC[1], fallback: fm, out });
    }

    /* ---- the buildings (OSM footprints within 60 m): houses and blocks in pastel ochre, pink, cream, pale blue and green and white, most with
       a flat roof and its parapet, some old houses with a tiled roof; the shops and the public buildings in three or four floors ---- */
    const WALL = [[0.93, 0.8, 0.58], [0.95, 0.78, 0.74], [0.96, 0.92, 0.8], [0.78, 0.86, 0.9], [0.8, 0.88, 0.76], [0.97, 0.96, 0.93], [0.92, 0.74, 0.56]];
    const ROOF = [[0.5, 0.37, 0.31], [0.46, 0.34, 0.29], [0.54, 0.43, 0.37]];   // (old tiles, bleached by the sun and dusty)
    /* a wall from a to c (x, z), its foot at y0 - 0.5, h above y0: the ground floor, then the floors above in lifts of up to three (luFacadeTex); hashed, so that
       R runs on as before. A wall shorter than 2.4 m has no openings */
    const stena = (g, a, c, y0, h, col, inn) => {
      const len = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(len / 3.4)), fl = Math.max(1, Math.round(h / 3.1)), fh = h / fl, u0 = Math.floor(crH(a[0] + c[0], a[1] + c[1], 151) * 4), uv = (u, v) => [u0 / 4 + u * n / 4, v];
      const kos = (ya, yb, va, vb, k) => g.quadO([a[0], ya, a[1]], [c[0], ya, c[1]], [c[0], yb, c[1]], [a[0], yb, a[1]], k, inn, [uv(0, va), uv(1, va), uv(1, vb), uv(0, vb)]);
      if (len < 2.4) { g.quadO([a[0], y0 - 0.5, a[1]], [c[0], y0 - 0.5, c[1]], [c[0], y0 + h, c[1]], [a[0], y0 + h, a[1]], col, inn, [[0.01, 0.08], [0.04, 0.08], [0.04, 0.16], [0.01, 0.16]]); return; }
      kos(y0 - 0.5, y0, 0.002, 0.025, col.map(v => v * 0.8)); kos(y0, y0 + fh, 0.025, 0.248, col);
      for (let f = 1; f < fl; f += 3) { const m = Math.min(3, fl - f); kos(y0 + f * fh, y0 + (f + m) * fh, 0.251, 0.25 + m * 0.25 - 0.001, col); }
    };
    const RAVNA = [0.7, 0.64, 0.58], KOTLI = [[0.12, 0.13, 0.14], [0.2, 0.34, 0.5], [0.8, 0.8, 0.78]];
    /* a pitched roof in courses of tiles, without the chimney that the shared one (world.js, gable) puts on the larger houses: nobody heats a house in Luanda */
    const streha = (g, cx, cy, cz, L, D, h, rot, col, colEnd) => {
      const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, cy + ly, cz + lx * s + lz * c], inn = [cx, cy + h * 0.3, cz];
      const drob = API.LOD.tier > 0, n = Math.max(2, Math.min(drob ? 12 : 5, Math.round(Math.hypot(D / 2, h) / (drob ? 0.42 : 1.1))));
      if (drob) {   // (the courses: each dark where the next one lies over it, the fields of tiles of slightly different age; a pale mortared ridge, the verges' tiles)
        const m = Math.max(2, Math.round(L / 2.4));
        for (const sd of [-1, 1]) for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, z0 = sd * D / 2 * (1 - t0), z1 = sd * D / 2 * (1 - t1), kf = k === 0 ? 0.88 : 1;
          for (let j = 0; j < m; j++) { const x0 = lerp(-L / 2, L / 2, j / m), x1 = lerp(-L / 2, L / 2, (j + 1) / m), q = crH(cx + sd * 7 + j * 1.7, cz + k * 3, 156), f = kf * (0.92 + q * 0.14) * (q > 0.94 ? 0.8 : 1), a = col.map(v => v * f * 1.07), b = col.map(v => v * f * 0.76);
            g.quadO(P(x0, h * t0, z0), P(x0, h * t1, z1), P(x1, h * t1, z1), P(x1, h * t0, z0), a, inn, null, [a, b, b, a]); } }
        const gr = col.map(v => Math.min(1, v * 1.16 + 0.04)), W = 0.17; for (const sd of [-1, 1]) { g.quadO(P(-L / 2 - 0.05, h - 0.03, sd * W), P(-L / 2 - 0.05, h + 0.12, 0), P(L / 2 + 0.05, h + 0.12, 0), P(L / 2 + 0.05, h - 0.03, sd * W), gr, inn);
          for (const e of [-1, 1]) g.quadO(P(e * L / 2, 0.07, sd * D / 2), P(e * L / 2, h + 0.07, 0), P(e * (L / 2 - 0.2), h + 0.07, 0), P(e * (L / 2 - 0.2), 0.07, sd * D / 2), gr.map(v => v * 0.93), inn); }
      } else for (const sd of [-1, 1]) for (let k = 0; k < n; k++) {
        const t0 = k / n, t1 = (k + 1) / n, f = (k === 0 ? 0.86 : k === n - 1 ? 0.92 : 1) * (0.93 + crH(cx + sd * 7, cz + k * 3, 156) * 0.12), z0 = sd * D / 2 * (1 - t0), z1 = sd * D / 2 * (1 - t1);
        g.quadO(P(-L / 2, h * t0, z0), P(-L / 2, h * t1, z1), P(L / 2, h * t1, z1), P(L / 2, h * t0, z0), col.map(v => v * f), inn);
      }
      for (const e of [-1, 1]) g.triO(P(e * L / 2, 0, -D / 2), P(e * L / 2, 0, D / 2), P(e * L / 2, h, 0), colEnd, inn);
    };
    /* the concrete strip round a house's foot, dark and dirty at the wall: the house stands on the ground instead of floating on it. None on the road or on a side road */
    const TAL = [0.6, 0.55, 0.47], TALT = [0.33, 0.29, 0.24];
    const rob0 = (g, V, inn) => {
      for (let k = 0; k < 4; k++) {
        const a = V[k], c = V[(k + 1) % 4], len = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.ceil(len / 6)), tx = (c[0] - a[0]) / len, tz = (c[1] - a[1]) / len, sg = (inn[0] - a[0]) * tz - (inn[2] - a[1]) * tx > 0 ? -1 : 1, W = 0.95;
        for (let q = 0; q < n; q++) {
          const u0 = q === 0 ? 0 : q / n * len, u1 = (q + 1) / n * len, e0 = q === 0 ? W : 0, e1 = q === n - 1 ? W : 0;
          const A = [a[0] + tx * u0, a[1] + tz * u0], B = [a[0] + tx * u1, a[1] + tz * u1], C = [B[0] + tx * e1 + sg * tz * W, B[1] + tz * e1 - sg * tx * W], D = [A[0] - tx * e0 + sg * tz * W, A[1] - tz * e0 - sg * tx * W];
          if ([C, D].some(p => { const m = nrNear(p[0], p[1]); return inSR(p[0], p[1], 0.2) || (m.i >= 0 && m.dd < 0.3); })) continue;
          const Y = (p, d) => [p[0], nrGround(p[0], p[1]) + d, p[1]], t = 0.92 + crH(A[0], A[1], 157) * 0.16, o = TAL.map(v => v * t);
          g.quadUp(Y(A, 0.09), Y(B, 0.09), Y(C, 0.06), Y(D, 0.06), [TALT, TALT, o, o]); nTlak++;
        }
      }
    };
    const house = (g, bx, bz, Lb, Wb, ang, y0, hh, flat, wc) => {
      const gs = g === off ? offS : stene.get(bx, bz), rc = vary([0.72, 0.68, 0.62], R, 0.05), ca = Math.cos(ang), sa = Math.sin(ang), at = (a, b) => [bx + ca * a - sa * b, bz + sa * a + ca * b], inn = [bx, y0 + hh / 2, bz];
      const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]], V = K.map(([u, v]) => at(u * Lb / 2, v * Wb / 2));
      for (let k = 0; k < 4; k++) stena(gs, V[k], V[(k + 1) % 4], y0, hh, wc, inn);
      if (g !== off) rob0(g, V, inn);
      if (!flat) { streha(g, bx, y0 + hh, bz, Lb + 0.6, Wb + 0.6, Math.min(2.4, Wb * 0.22), ang, ROOF[Math.floor(crH(bx, bz, 14) * ROOF.length)], wc); return; }
      // (a flat roof behind its parapet; on it a stair head on the larger ones and a water tank)
      const pc = wc.map(v => v * 0.94), J = K.map(([u, v]) => at(u * (Lb / 2 - 0.22), v * (Wb / 2 - 0.22))), y1 = y0 + hh, y2 = y1 + 0.62, P3 = (p, y) => [p[0], y, p[1]];
      for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; g.quadO(P3(V[k], y1), P3(V[m], y1), P3(V[m], y2), P3(V[k], y2), pc, inn); g.quadUp(P3(V[k], y2), P3(V[m], y2), P3(J[m], y2), P3(J[k], y2), Array(4).fill(wc.map(v => Math.min(1, v * 1.04)))); g.quadO(P3(J[k], y1), P3(J[m], y1), P3(J[m], y2), P3(J[k], y2), pc.map(v => v * 0.82), [(V[k][0] + V[m][0]) / 2, y1 + 0.3, (V[k][1] + V[m][1]) / 2]); }
      const t = 0.9 + crH(bx, bz, 152) * 0.18; const rt = RAVNA.map((v, k) => lerp(v, rc[k], 0.5) * t);
      {   // (the screed: dirt washed to the foot of the parapet, a paler middle worn unevenly, on some a strip of new bitumen)
        const e1 = Math.min(1.3, Wb * 0.2), us = [-Lb / 2 + 0.22, -Lb / 2 + 0.22 + e1, Lb * (crH(bx, bz, 158) - 0.5) * 0.3, Lb / 2 - 0.22 - e1, Lb / 2 - 0.22], vs = [-Wb / 2 + 0.22, -Wb / 2 + 0.22 + e1, Wb / 2 - 0.22 - e1, Wb / 2 - 0.22];
        const cv = (u, v) => { const k = u === 0 || u === 4 || v === 0 || v === 3 ? 0.66 : 0.94 + crH(bx + u * 5, bz + v * 7, 159) * 0.2; return [rt[0] * k, rt[1] * k, rt[2] * k]; }, pv = (u, v) => { const p = at(us[u], vs[v]); return [p[0], y1 + 0.06, p[1]]; };
        for (let u = 0; u < 4; u++) for (let v = 0; v < 3; v++) ravno(g, pv(u, v), pv(u + 1, v), pv(u + 1, v + 1), pv(u, v + 1), [cv(u, v), cv(u + 1, v), cv(u + 1, v + 1), cv(u, v + 1)]);
        if (crH(bx, bz, 160) < 0.4) { const a0 = Lb * (crH(bx, bz, 161) - 0.5) * 0.5, w0 = 1 + crH(bx, bz, 162) * 1.4, b0 = Wb / 2 - 0.4, q3 = [[a0, -b0], [a0 + w0, -b0], [a0 + w0, b0], [a0, b0]].map(([a, b]) => { const p = at(a, b); return [p[0], y1 + 0.09, p[1]]; }); ravno(g, ...q3, Array(4).fill([0.36, 0.34, 0.32])); }
      }
      const q = crH(bx, bz, 153), e = crH(bx, bz, 154) < 0.5 ? -1 : 1;
      if (Lb * Wb > 85 && q < 0.7) { const o = at(e * Lb * 0.27, -e * Wb * 0.2); box(g, o[0], y1, o[1], 3.2, 2.3, 2.6, ang, pc, RAVNA, true); }
      if (Lb * Wb > 40 && q > 0.3) { const o = at(-e * Lb * 0.26, e * Wb * 0.18), tc = KOTLI[Math.floor(crH(bx, bz, 155) * KOTLI.length)]; box(g, o[0], y1, o[1], 1.5, 0.7, 1.5, ang, [0.6, 0.58, 0.54], null, true); cyl(g, o[0], y1 + 0.7, o[1], 0.62, 1.25, 7, tc, tc.map(v => Math.min(1, v * 1.25))); }
    };
    const off = new GB(), offS = new GB(true);   // (what stands on a side road: drawn here and never shown, so that R runs on as before)
    for (const [bx, bz, Lb, Wb, ang, Hb, k0] of LD.bld) {
      if (inFort(bx, bz, 4)) continue;   // (the fortress's own buildings are its model's)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      // Velike tlorise (skladišča v pristanišču, 100+ m) izpusti: zakrijejo pogled za avtom. Cesto preveri po mreži čez cel tloris, ne samo v ogliščih.
      if (Math.max(Lb, Wb) > 70) continue;
      let clash = false, y0 = 1e9, sea = false; for (const [cx, cz] of corners.concat([[bx, bz]])) { y0 = Math.min(y0, nrGround(cx, cz)); if (seaD(cx, cz) > 2) sea = true; }
      const nu = Math.ceil(Lb / 4), nv = Math.ceil(Wb / 4);
      for (let u = 0; u <= nu && !clash; u++) for (let v = 0; v <= nv; v++) { const a = (u / nu - 0.5) * Lb, b = (v / nv - 0.5) * Wb, n = nrNear(bx + ca * a - sa * b, bz + sa * a + ca * b); if (n.i >= 0 && n.dd < 1.2) { clash = true; break; } }
      if (clash || sea || Lb < 2.2 || Wb < 2.2) continue;
      let srHit = false; { const u2 = Math.ceil(Lb / 4), v2 = Math.ceil(Wb / 4); for (let u = 0; u <= u2 && !srHit; u++) for (let v = 0; v <= v2; v++) { const a = (u / u2 - 0.5) * Lb, b = (v / v2 - 0.5) * Wb; if (inSR(bx + ca * a - sa * b, bz + sa * a + ca * b, -1.8)) { srHit = true; break; } } }
      const g = srHit ? off : scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      const hh = Hb || (big ? (3 + Math.floor(hk * 2)) * 3.1 : area < 45 || k0 === 4 ? 3 + hk : 6.2 + hk * 1.4);
      house(g, bx, bz, Lb, Wb, ang, y0, hh, big || crH(bx, bz, 15) < 0.7, vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05));
      if (!srHit) nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
    }
    // more of the city where the land cover says it is built up and OpenStreetMap has no footprints (15-55 m from the road, square to it)
    // (a house whose footprint touches one of OSM's lawns or parks is left out: the user's decision, 22. 12. 2026; its place is held until the others are
    // set, so that those stay where they were)
    {
      const Lt = NRC * 32, brez = [], nasKs = nasK.filter(r => !r.mo);
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 18) for (let xx = xa; xx < xa + Lt; xx += 18) {
          if (crH(xx, zz, 40) > 0.55) continue;
          const x = xx + (crH(xx, zz, 41) - 0.5) * 6, z = zz + (crH(xx, zz, 42) - 0.5) * 6, rd = nrDist(x, z);
          if (rd < 15 || rd > 55 || nrLCf(x, z, 3) < 0.5) continue;
          const Lb = 9 + crH(x, z, 43) * 7, Wb = 8 + crH(x, z, 44) * 6;
          if (rd < 0.6 * Math.hypot(Lb, Wb) + 9 || excludedS(x, z, 1) || seaD(x, z) > -8 || inFort(x, z, 18)) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni < 0 || ndd < 4) continue;
          // (none on the ground that was false water until 23. 12. 2026: OSM has no houses there, and the count stays as decided)
          const ns = dS(ni * ds), lv = (x - T.px[ni]) * T.nx[ni] + (z - T.pz[ni]) * T.nz[ni] < 0;
          if (lv ? (ns > 1410 && ns < 1440) || (ns > 1545 && ns < 1655) : ns > 990 && ns < 1012) continue;
          const ang = T.hd[ni], ca = Math.cos(ang), sa = Math.sin(ang);
          let lo = 1e9, hi = -1e9; for (const [a, b] of [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]]) { const h = nrGround(x + ca * a - sa * b, z + sa * a + ca * b); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          if (hi - lo > 4) continue;
          let sr = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [0, 0]].some(([a, b]) => inSR(x + ca * a - sa * b, z + sa * a + ca * b, 0, true)) || parkW(x, z) > 0.5;
          const sr0 = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [0, 0]].some(([a, b]) => inSR(x + ca * a - sa * b, z + sa * a + ca * b, 0, true, true)) || parkW(x, z) > 0.5;   // (as before the bridge)
          let zel = false; for (let u = -2; u <= 2 && !zel; u++) for (let v = -2; v <= 2 && !zel; v++) { const a = u / 4 * Lb, b = v / 4 * Wb, k = zelK(x + ca * a - sa * b, z + sa * a + ca * b); zel = k === 1 || k === 2; }
          const fl = 2 + Math.floor(crH(x, z, 45) * 4);
          // (a house on the other carriageway's way on past the lap (nasK) is not left out, it moves back until 1 m clear of it, 10 m at the most: the count stays as decided)
          // (decided as before the bridge, on the rows without it: hx0, hz0; then where it stands now, moved off the bridge's way too)
          const umik = (rows) => { let hx = x, hz = z, s = false; for (let q = 0; ; q++) {
            let m = 1, mr = null; for (const r of rows) { const dx = r.x - hx, dz = r.z - hz, g = Math.hypot(Math.max(0, Math.abs(dx * ca + dz * sa) - Lb / 2), Math.max(0, Math.abs(dz * ca - dx * sa) - Wb / 2)) - r.hw; if (g < m) { m = g; mr = r; } }
            if (!mr) break; if (q === 20) { s = true; break; } const l = Math.hypot(hx - mr.x, hz - mr.z) || 1; hx += (hx - mr.x) / l * 0.5; hz += (hz - mr.z) / l * 0.5;
          } return [hx, hz, s]; };
          let hx = x, hz = z, hx0 = x, hz0 = z; const nov = excluded(x, z, 1);   // (nov: a house moved off the bridge's way stands there now)
          if (!sr0 && !zel) { const o = umik(nasKs); hx0 = o[0]; hz0 = o[1]; }
          if (!sr && !zel) { const u = umik(nasK); hx = u[0]; hz = u[1]; sr = u[2]; }
          // (a house where one of the two long office buildings stands gives way to it: drawn aside as on a side road, so that R runs on as before)
          let dl = false; if (DOL.length) for (let u = -2; u <= 2 && !dl; u++) for (let v = -2; v <= 2 && !dl; v++) dl = dolIn(hx + ca * u / 4 * Lb - sa * v / 4 * Wb, hz + sa * u / 4 * Lb + ca * v / 4 * Wb, 1.5);
          house(sr || zel || dl || nov ? off : scen.get(hx, hz), hx, hz, Lb, Wb, ang, lo, fl * 3.1, crH(x, z, 46) < 0.85, vary(WALL[Math.floor(crH(x, z, 47) * WALL.length)], R, 0.05));
          const er = Math.max(Lb, Wb) / 2 + 2, isti = hx === hx0 && hz === hz0 && !nov, ex = exclPush(isti ? hx : hx0, isti ? hz : hz0, er);
          if (!isti) { ex.vz = 1; if (!nov) exclPush(hx, hz, er).vz = 2; }
          if (nov) { nMostF++; continue; }
          if (zel && !sr) { brez.push(ex); continue; }
          if (dl && !sr) { nDolF++; continue; }   // (its circle stays, so that the trees and the roadside ground round it are decided as before)
          if (!sr) nFill++; CR.block(hx, hz, Lb, Wb, ang);
        }
      }
      for (const ex of brez) ex.r = 0;
      nBrez = brez.length;
    }

    /* ---- the two long office buildings and the footbridge between them (the user's decision »luanda-brv« C, 23. 12. 2026). OSM: ways 371901332
       and 159803748 (building=office), 86 and 151 m long, were left out by the rule above (over 70 m); the footbridge is way 371901333
       (highway=footway, bridge=yes; LD.brv). The outlines are OSM's; the heights of the buildings and of the bridge are not in OSM: estimates
       (docs/proge/luanda.md). Drawn without R (hashed colours), so that nothing else changes ---- */
    {
      const earClip = (pts) => { const n = pts.length, ar = pts.reduce((a, p, k) => a + p[0] * pts[(k + 1) % n][1] - pts[(k + 1) % n][0] * p[1], 0), I = pts.map((_, k) => k), tr = []; if (ar < 0) I.reverse();
        const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        for (let guard = 0; I.length > 3 && guard < 200; guard++) { let cut = false;
          for (let k = 0; k < I.length; k++) { const a = pts[I[(k + I.length - 1) % I.length]], b = pts[I[k]], c = pts[I[(k + 1) % I.length]]; if (cr(a, b, c) <= 1e-9) continue;
            if (I.some(q => { const p = pts[q]; return p !== a && p !== b && p !== c && cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0; })) continue;
            tr.push([a, b, c]); I.splice(k, 1); cut = true; break; }
          if (!cut) break; }
        if (I.length === 3) tr.push([pts[I[0]], pts[I[1]], pts[I[2]]]); return tr; };
      const dolY = [];
      /* (the offices' walls: a sun ledge at every floor and an upright rib at every second bay, as on the city's concrete blocks of the 1960s; the roof: a coping and the
         parapet's inner face, the joints of the roofing sheets, stair heads, tanks and air conditioners. All of it an estimate: docs/proge/luanda.md, »Približki«) */
      const dolZid = (g, a, c, ox, oz, y0, hh, wc, len) => { if (len < 6) return;
        const tx = (c[0] - a[0]) / len, tz = (c[1] - a[1]) / len, fl = Math.round(hh / 3.1), rot = Math.atan2(tz, tx), sv = wc.map(v => v * 0.96), n = Math.max(1, Math.round(len / 3.4));
        for (let f = 1; f < fl; f++) { const Y = y0 + f * hh / fl - 0.1, q = f === 1 ? 0.4 : 0.26; box(g, a[0] + tx * len / 2 + ox * q / 2, Y, a[1] + tz * len / 2 + oz * q / 2, len + q, f === 1 ? 0.16 : 0.1, q, rot, sv, null, true); }
        for (let k = 0; k <= n; k += 2) { const u = clamp(k / n * len, 0.15, len - 0.15); box(g, a[0] + tx * u + ox * 0.17, y0 + hh / fl, a[1] + tz * u + oz * 0.17, 0.24, hh - hh / fl - 0.02, 0.34, rot, wc.map(v => v * 0.92), wc.map(v => v * 0.7), true); }
        // (a canopy over an entrance at every seventh bay, on two brackets)
        for (let k = 3; k < n - 1; k += 7) { const u = (k + 0.5) / n * len, Y = y0 + 2.62; box(g, a[0] + tx * u + ox * 0.75, Y, a[1] + tz * u + oz * 0.75, 4.2, 0.14, 1.5, rot, wc.map(v => v * 0.86), [0.6, 0.57, 0.52], true); for (const e of [-1.7, 1.7]) box(g, a[0] + tx * (u + e) + ox * 0.5, Y - 0.35, a[1] + tz * (u + e) + oz * 0.5, 0.14, 0.36, 1, rot, wc.map(v => v * 0.8), null, true); } };
      const dolStreha = (g, pts, ar, cl, y1, wc) => { const n = pts.length, y2 = y1 + 0.6, P3 = (p, y) => [p[0], y, p[1]];
        const nr = pts.map((a, k) => { const c = pts[(k + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / l * ar, -(c[0] - a[0]) / l * ar, l]; });
        const J = pts.map((p, k) => { const u = nr[(k + n - 1) % n], v = nr[k], q = 0.28 / Math.max(0.4, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] - (u[0] + v[0]) * q, p[1] - (u[1] + v[1]) * q]; });
        for (let k = 0; k < n; k++) { const m = (k + 1) % n; g.quadUp(P3(pts[k], y2), P3(pts[m], y2), P3(J[m], y2), P3(J[k], y2), Array(4).fill(wc.map(v => Math.min(1, v * 1.04)))); g.quadO(P3(J[k], y1), P3(J[m], y1), P3(J[m], y2), P3(J[k], y2), wc.map(v => v * 0.8), [(pts[k][0] + pts[m][0]) / 2, y1 + 0.3, (pts[k][1] + pts[m][1]) / 2]); }
        // (the longest wall's direction rules the sheets' joints and all that stands on the roof)
        let kd = 0; for (let k = 1; k < n; k++) if (nr[k][2] > nr[kd][2]) kd = k; const oz = nr[kd], rot = Math.atan2(oz[0], -oz[1]), c = Math.cos(rot), s = Math.sin(rot), L = pts.map(p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]), W = (u, v) => [u * c - v * s, u * s + v * c], yr = y1 + 0.37;
        const prs = (t, i, j) => { const X = []; for (let k = 0; k < n; k++) { const a = L[k], b = L[(k + 1) % n]; if ((a[i] > t) !== (b[i] > t)) X.push(a[j] + (b[j] - a[j]) * (t - a[i]) / (b[i] - a[i])); } return X.sort((a, b) => a - b); };
        const us = L.map(p => p[0]), vs = L.map(p => p[1]), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), T0 = [0.36, 0.34, 0.31];
        /* (the roofing felt in sheets across the building, 3 m wide, laid at different times: each its own tone, some renewed (darker), some
           silvered against the sun; dirtier toward the parapet where the water runs off; between them the older roof shows as the joints) */
        const v0s = (t, w) => { const X = [t - w, t, t + w].map(q => prs(q, 0, 1)); return X.every(x => x.length === 2) ? [Math.max(...X.map(x => x[0])) + 0.75, Math.min(...X.map(x => x[1])) - 0.75] : null; };
        for (let t = u0 + 2.4, k = 0; t < u1 - 1.8; t += 3.06, k++) { const X = v0s(t, 1.48); if (!X || X[1] - X[0] < 2) continue; const m = Math.max(1, Math.round((X[1] - X[0]) / 8)), z0 = crH(k, m, 184) * 0.16;
          for (let e = 0; e < m; e++) { const h = crH(k, e, 185), a = lerp(X[0], X[1], e ? e / m + z0 / m : 0) + (e ? 0.03 : 0), b = lerp(X[0], X[1], e < m - 1 ? (e + 1 + z0) / m : 1) - 0.03, b0 = h < 0.14 ? [0.45, 0.43, 0.405] : h < 0.34 ? [0.635, 0.62, 0.59] : [0.56, 0.53, 0.485].map(v => v * (0.86 + 0.3 * crH(k, e, 186)));
            const ka = e ? 1 : 0.8, kb = e < m - 1 ? 1 : 0.8; ravno(g, ...[[t - 1.48, a], [t + 1.48, a], [t + 1.48, b], [t - 1.48, b]].map(q => P3(W(q[0], q[1]), yr)), [ka, ka * 0.95, kb * 0.95, kb].map(q => b0.map(v => v * q))); } }
        // (what stands on the roof stands on the roof, y1 + 0.35: stair heads with a door and a coping, pairs of tanks on a plinth, rows of air conditioners
        // on a low base, a vent pipe between; one conduit joins them along the roof)
        const ys = y1 + 0.3; let zad = null;
        for (let t = u0 + 7, k = 0; t < u1 - 4; t += 9, k++) { const X = prs(t, 0, 1); if (X.length < 2) continue; const A = X[0], B = X[1], h = crH(t, A, 181); if (B - A < 7) { zad = null; continue; }
          const v = lerp(A + 3.2, B - 3.2, 0.25 + 0.5 * crH(t, B, 182)), q = W(t, v), tc = KOTLI[Math.floor(crH(t, v, 183) * KOTLI.length)]; if (!inPoly(cl, q[0], q[1]) || segD(cl, q[0], q[1]) < 2.6) { zad = null; continue; }
          const vc = (A + B) / 2, pt = [t, vc]; if (zad) { const m = W((zad[0] + t) / 2, (zad[1] + vc) / 2), du = t - zad[0], dv = vc - zad[1]; box(g, m[0], ys, m[1], Math.hypot(du, dv), 0.2, 0.14, rot + Math.atan2(dv, du), [0.6, 0.6, 0.58], null, true); } zad = pt;
          if (k % 4 === 0) { box(g, q[0], ys, q[1], 4.2, 2.45, 3, rot, wc.map(e => e * 0.92), null, true); box(g, q[0], ys + 2.45, q[1], 4.6, 0.16, 3.4, rot, wc.map(e => e * 0.98), RAVNA.map(e => e * 0.95), true);
            for (const e of [-1, 1]) { const w = W(t + 0.8 * e, v + e * 1.5); box(g, w[0], ys, w[1], 0.95, 2, 0.1, rot, [0.34, 0.38, 0.36], null, true); } }
          else if (h < 0.5) { box(g, q[0], ys, q[1], 4, 0.35, 1.9, rot, [0.66, 0.64, 0.6], [0.6, 0.57, 0.53], true); for (const e of [-1, 1]) { const w = W(t + e * 0.95, v); cyl(g, w[0], ys + 0.35, w[1], 0.66, 1.3, 9, tc, tc.map(z => Math.min(1, z * 1.25))); cyl(g, w[0], ys + 1.65, w[1], 0.24, 0.1, 6, tc.map(z => z * 0.8), tc); } }
          else { box(g, q[0], ys, q[1], 5.4, 0.18, 1.1, rot, [0.62, 0.6, 0.57], [0.56, 0.54, 0.5], true); for (let e = 0; e < 3; e++) { const w = W(t + (e - 1) * 1.7, v), f = W(t + (e - 1) * 1.7, v + 0.37); box(g, w[0], ys + 0.18, w[1], 1.15, 0.85, 0.7, rot, [0.78, 0.78, 0.75], [0.7, 0.7, 0.68], true); box(g, f[0], ys + 0.3, f[1], 0.72, 0.6, 0.06, rot, [0.3, 0.31, 0.32], null, true); } }
          const o = W(t + 4.4, lerp(A, B, 0.3 + 0.4 * h)); if (inPoly(cl, o[0], o[1]) && segD(cl, o[0], o[1]) > 1.5) cyl(g, o[0], ys, o[1], 0.13, 0.75, 6, [0.5, 0.49, 0.47], [0.24, 0.24, 0.24]); } };
      // (how far a point stands outside the barrier's line, and the nearest point of the road)
      const odRoba = (x, z) => { let m = 1e9, mi = 0; for (let i = 0; i < N; i++) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < m) { m = d; mi = i; } } const o = (x - T.px[mi]) * T.nx[mi] + (z - T.pz[mi]) * T.nz[mi]; return { i: mi, o, gap: Math.abs(o) - (o > 0 ? T.br[mi] : T.bl[mi]) }; };
      for (const { B, pts, cl, b } of DOL) {
        // (a corner nearer than 1.5 m to the barrier's line moves straight away from the road until it is 1.5 m clear: the road and its barriers stay as they are)
        let premik = 0; for (const p of pts) { const q = odRoba(p[0], p[1]); if (q.gap < 1.5) { const d = (1.5 - q.gap) * Math.sign(q.o || 1); p[0] += T.nx[q.i] * d; p[1] += T.nz[q.i] * d; premik = Math.max(premik, Math.abs(d)); } }
        const n = pts.length, cx = B[0], cz = B[1], g = scen.get(cx, cz), hk = crH(cx, cz, 11), hh = (3 + Math.floor(hk * 2)) * 3.1;   // (the height: as the other public buildings', three or four floors)
        let y0 = 1e9, dmin = 1e9, sr = false; for (let k = 0; k < n; k++) { const a = pts[k], c = pts[(k + 1) % n], ns = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 3));
          for (let u = 0; u < ns; u++) { const x = a[0] + (c[0] - a[0]) * u / ns, z = a[1] + (c[1] - a[1]) * u / ns; y0 = Math.min(y0, nrGround(x, z)); dmin = Math.min(dmin, odRoba(x, z).gap); if (inSR(x, z, -1.8)) sr = true; } }
        const wc = WALL[Math.floor(crH(cx, cz, 12) * WALL.length)], ar = pts.reduce((a, p, k) => a + p[0] * pts[(k + 1) % n][1] - pts[(k + 1) % n][0] * p[1], 0) > 0 ? 1 : -1;
        for (let k = 0; k < n; k++) { const a = pts[k], c = pts[(k + 1) % n], len = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, ox = (c[1] - a[1]) / len * ar, oz = -(c[0] - a[0]) / len * ar;   // (o: out of the building)
          const inn = [(a[0] + c[0]) / 2 - ox * 2, y0 + hh / 2, (a[1] + c[1]) / 2 - oz * 2];
          stena(stene.get(cx, cz), a, c, y0, hh, wc, inn); dolZid(g, a, c, ox, oz, y0, hh, wc, len); g.quadO([a[0], y0 + hh, a[1]], [c[0], y0 + hh, c[1]], [c[0], y0 + hh + 0.6, c[1]], [a[0], y0 + hh + 0.6, a[1]], wc.map(v => v * 0.94), inn);
        }
        dolStreha(g, pts, ar, cl, y0 + hh, wc);
        // (the flat roof inside its parapet: dirt gathers along it, the middle is patchy; triangles halved on their longest side down to 7 m)
        const stB = [[0.62, 0.57, 0.52], [0.56, 0.54, 0.51], [0.64, 0.56, 0.48]][Math.floor(crH(cx, cz, 171) * 3)], stKv = (p) => { const k = segD(cl, p[0], p[1]) < 1 ? 0.62 : 0.86 + crH(Math.round(p[0] * 4), Math.round(p[1] * 4), 159) * 0.24; return [stB[0] * k, stB[1] * k, stB[2] * k]; }, stP = (p) => [p[0], y0 + hh + 0.35, p[1]];
        const stT = (a, c, d, r) => { const l = [Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(c[0] - d[0], c[1] - d[1]), Math.hypot(d[0] - a[0], d[1] - a[1])], m = Math.max(...l);
          if (r > 9 || m < 7) return tla.get(cx, cz).triO(stP(a), stP(c), stP(d), naT(stKv(a)), [cx, y0, cz], naT(stKv(c)), naT(stKv(d)), uvT(stP(a)), uvT(stP(c)), uvT(stP(d)));
          if (m === l[1]) return stT(c, d, a, r); if (m === l[2]) return stT(d, a, c, r);
          const e = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; stT(e, c, d, r + 1); stT(d, a, e, r + 1); };
        for (const t of earClip(pts)) stT(t[0], t[1], t[2], 0);
        let nc = 0; for (let x = b[0] + 2.5; x < b[1]; x += 5) for (let z = b[2] + 2.5; z < b[3]; z += 5) if (inPoly(cl, x, z) || segD(cl, x, z) < 2.5) { exclPush(x, z, 5).dol = 1; CR.block(x, z, 5, 5, 0); nc++; }
        dolY.push(y0); dolS.push({ n: LD.dol[dolS.length][0], oglisc: n, h: +hh.toFixed(1), rob: +dmin.toFixed(2), premik: +premik.toFixed(2), sr, krogi: nc });
      }
      for (const fl of LD.brv || []) {
        const ax = fl[0], az = fl[1], bx = fl[fl.length - 2], bz = fl[fl.length - 1], len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2, g = scen.get(mx, mz);
        const y = Math.max(nrGround(ax, az), nrGround(bx, bz), ...dolY) + BRV_Y, c = Math.cos(ang), s = Math.sin(ang);
        box(g, mx, y - 0.4, mz, len + 1.2, 0.4, BRV_W, ang, [0.74, 0.73, 0.7], [0.66, 0.65, 0.62]);
        for (const sd of [-1, 1]) box(g, mx - s * sd * (BRV_W / 2 - 0.06), y, mz + c * sd * (BRV_W / 2 - 0.06), len + 1.2, 1.1, 0.12, ang, [0.86, 0.86, 0.84], null, true);
        for (let t = 2.5; t < len; t += 5) { exclPush(ax + c * t, az + s * t, 3).dol = 1; }
        brvS.push({ dolzina: +len.toFixed(1), nad: +(y - nrGround(mx, mz)).toFixed(1), sirina: BRV_W });
      }
    }

    /* ---- the two old cannons on the slope under the fortress, by the road (OSM historic=cannon; LD.cannons): an iron barrel on a wooden
       carriage with two wheels, on a low stone plinth, aimed away from the fortress (down the slope) ---- */
    let nCan = 0;
    for (const [x, z] of LD.cannons || []) {
      const g = scen.get(x, z), y = nrGround(x, z), ang = FC ? Math.atan2(z - FC[1], x - FC[0]) : 0, ca = Math.cos(ang), sa = Math.sin(ang);
      const wood = [0.4, 0.28, 0.18], woodT = [0.46, 0.33, 0.21], iron = [0.3, 0.31, 0.32];
      box(g, x, y - 0.4, z, 2.8, 0.62, 1.6, ang, [0.8, 0.76, 0.68], [0.86, 0.82, 0.74], true);
      box(g, x, y + 0.42, z, 1.6, 0.4, 0.8, ang, wood, woodT, true);
      for (const sd of [-1, 1]) box(g, x - sa * 0.52 * sd, y + 0.22, z + ca * 0.52 * sd, 0.78, 0.78, 0.12, ang, wood, woodT, true);
      box(g, x + ca * 0.35, y + 0.86, z + sa * 0.35, 2.4, 0.34, 0.34, ang, iron, iron, true);
      box(g, x + ca * 1.5, y + 0.83, z + sa * 1.5, 0.16, 0.4, 0.4, ang, iron, iron, true);   // (the muzzle's ring)
      exclPush(x, z, 3); CR.avoid(x, z, 1.8); nCan++;
    }
    /* ---- concrete blocks between the carriageways (OSM barrier=block; LD.loc), the traffic lights at the lap's road (LD.sem): a post with its
       head behind the right barrier, out of light (no signal in the race) ---- */
    let nLoc = 0, nSem = 0, nStez = 0, nGrm = 0;
    for (const [a, b] of LD.loc || []) for (let s = a; s < b; s += 3.2) { const i = T.idx(s), p = Pt(i, -(T.bl[i] + 0.98), 0); if (inSR(p[0], p[2], -1.8)) continue; const k = 0.8 + crH(p[0], p[2], 172) * 0.2, dz = (crH(p[0], p[2], 173) - 0.5) * 0.16; box(scen.get(p[0], p[2]), p[0] + T.nx[i] * dz, T.hy[i] - 0.4, p[2] + T.nz[i] * dz, 2, 1.0, 0.42, T.hd[i] + (crH(p[0], p[2], 174) - 0.5) * 0.09, [0.72 * k, 0.69 * k, 0.63 * k], [0.86 * k, 0.83 * k, 0.77 * k], true); nLoc++; }
    for (const s of LD.sem || []) { const i = T.idx(s), p = Pt(i, T.br[i] + 1.3, 0), g = scen.get(p[0], p[2]), y = Math.max(nrGround(p[0], p[2]), T.hy[i] - 0.4), h = T.hd[i]; if (inSR(p[0], p[2], -1.8)) continue;
      cyl(g, p[0], y - 0.3, p[2], 0.07, 3.0, 6, [0.5, 0.52, 0.52]); box(g, p[0], y + 2.6, p[2], 0.24, 0.95, 0.32, h, [0.24, 0.26, 0.25], [0.3, 0.32, 0.31]);
      [[0.5, 0.16, 0.13], [0.52, 0.4, 0.14], [0.14, 0.4, 0.22]].forEach((c, k) => box(g, p[0] - T.tx[i] * 0.13, y + 3.23 - k * 0.29, p[2] - T.tz[i] * 0.13, 0.05, 0.2, 0.2, h, c, c)); CR.avoid(p[0], p[2], 0.6); nSem++; }
    {   // the bus stop at 2611 m on the right (OSM node 4851608124, highway=bus_stop, 8 m from the line; no shelter mapped): a post with a plain blue plate, no words
      const i = T.idx(2611), p = Pt(i, Math.max(8, T.br[i] + 1.1), 0), y = Math.max(nrGround(p[0], p[2]), T.hy[i] - 0.4), g = scen.get(p[0], p[2]), h = T.hd[i], bl = [0.16, 0.34, 0.6], be = [0.92, 0.92, 0.9], fr = (u, v) => [p[0] - T.tx[i] * u + T.nx[i] * v, p[2] - T.tz[i] * u + T.nz[i] * v];
      cyl(g, p[0], y - 0.3, p[2], 0.045, 3.0, 6, [0.56, 0.57, 0.57]); box(g, p[0], y + 2.0, p[2], 0.05, 0.7, 0.6, h, bl, bl);
      for (const [v, dy, sy, sz, c] of [[0, 2.2, 0.32, 0.42, be], [0, 2.33, 0.12, 0.34, bl], [-0.12, 2.14, 0.08, 0.08, be], [0.12, 2.14, 0.08, 0.08, be]]) { const q = fr(c === bl ? 0.045 : 0.035, v); box(g, q[0], y + dy, q[1], 0.02, sy, sz, h, c, c); }   // (a bus: its body, the windscreen, the wheels)
      CR.avoid(p[0], p[2], 1.2);
    }
    /* ---- the street lamps along the city's road: every 30 m, on alternate sides just behind the barrier, their arms towards the road. OSM has no lamps
       here: the spacing and the sides are an estimate, taken from the pools of light the game lays on the road at night (js/render.js, floodlights), so that
       every pool has its post. None on a side road, at the long buildings, in the sea or under the bridge ---- */
    let nLuci = 0;
    if (World.cesta && World.cesta.svetilka) {
      const FM = [];
      for (let k = 0; k * 30 + 10 < L; k++) { const s = k * 30 + 10, i = T.idx(s), sd = k % 2 ? 1 : -1, p = Pt(i, sd * (bar(i, sd) + 0.64), 0), x = p[0], z = p[2], tox = -sd * T.nx[i], toz = -sd * T.nz[i];
        if (inSR(x, z, 0.3) || seaD(x, z) > -1 || dolIn(x, z, 0.5) || NAS.some(Rn => Rn.some(r => r.lift > 1.5 && Math.hypot(x - r.x, z - r.z) < r.hw + 3))) continue;
        const y = Math.max(nrGround(x, z), T.hy[i] - 0.2); World.cesta.svetilka(scen.get(x, z), x, y, z, Math.atan2(toz, tox), 8.4); CR.avoid(x, z, 0.9); FM.push([x + tox * 1.6, y + 8.1, z + toz * 1.6]); nLuci++; }
      const vsa = [[-T.startS - 1, L]];   // (metres after the start: the whole lap is in the city)
      out.floodMasts = FM; out.floodLook = { size: 5.5 };
      Object.defineProperty(out, 'lampZones', zonesOf(vsa));   // (js/world.js, roadside: an open track without its own row there gets an empty list after the world is built)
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
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        if (seaD(px, pz) > -1 || inSR(px, pz)) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    const dan = World.ext.luandaDan ? World.ext.luandaDan({ T, scen, exclPush, excluded, inSR, seaD, inFort, CR, sStart, sFin }) : null;   // (the race day, off until the »ok«: js/world-luanda-dan.js)
    /* ---- the city's everyday: the shared minibuses (candongueiros, the lower half light blue, the upper white: en.wikipedia.org/wiki/Luanda), waiting along the road
       at the bus stop and by the crossings, and beside some of them a street vendor (zungueira) with her basin on her head, and an umbrella over the goods.
       Where they stand is an estimate; behind the barrier only, off the side roads, the houses and the sea. By the place's hash, no draw from a random stream ---- */
    let nKombi = 0, nProd = 0, nSenc = 0;
    const MODRA = [0.5, 0.78, 0.98], BELA = [0.93, 0.93, 0.9];
    const kombi = (x, y, z, rot) => { const g = scen.get(x, z), c = Math.cos(rot), s = Math.sin(rot), at = (u) => [x + c * u, z + s * u];   // (4.6 x 1.9 m, 2.1 m high, no words)
      API.parkedCar(g, x, y, z, rot, MODRA, 4, undefined, true); const [a, b] = at(-0.42); box(g, a, y + 1.6, b, 3.72, 0.46, 1.62, rot, BELA, [0.97, 0.97, 0.95], true);
      for (const u of [-1.9, -0.95, 0.1]) { const [e, f] = at(u); box(g, e, y + 0.96, f, 0.14, 0.68, 1.84, rot, BELA, null, true); }   // (the pillars between the side windows)
      nKombi++; };
    {
      const BLAGO = [[0.9, 0.3, 0.16], [0.94, 0.72, 0.16], [0.46, 0.64, 0.24], [0.74, 0.2, 0.3]], KRILO = [[0.86, 0.46, 0.12], [0.2, 0.46, 0.66], [0.76, 0.2, 0.26], [0.26, 0.52, 0.34], [0.9, 0.74, 0.2]], KOZA = [0.36, 0.23, 0.16];
      const zasedeno = [], prost = (x, z, r, dd) => nrNear(x, z).dd >= dd && seaD(x, z) < -2 - r && !inSR(x, z, r) && !inFort(x, z, r + 2) && !dolIn(x, z, r) && nrSlope(x, z) < 0.12 && !zasedeno.some(([a, b, q]) => Math.hypot(x - a, z - b) < r + q) && !CR.avoidL.some(([a, b, q]) => Math.hypot(x - a, z - b) < r + q);
      const najdi = (s0, sd, oo, r, dd, doM) => { for (let d = 0; d <= doM; d += 2) for (const e of d ? [1, -1] : [1]) for (const o of oo) { const i = T.idx(s0 + e * d), p = Pt(i, sd * (bar(i, sd) + o), 0), x = p[0], z = p[2], h = T.hd[i];
          const c = Math.cos(h), s = Math.sin(h); if (![-1, 0, 1].every((u) => !excluded(x + c * u * r, z + s * u * r) && prost(x + c * u * r, z + s * u * r, r * 0.45, dd))) continue; return { x, z, i, h, sd, y: nrGround(x, z), s: s0 + e * d }; } return null; };
      const prodajalka = (x, z, fx, fz, k) => { const g = scen.get(x, z), y = nrGround(x, z) - 0.03, rot = Math.atan2(fz, fx), kr = KRILO[Math.floor(crH(x, z, 72) * 5)], bl = KRILO[Math.floor(crH(x, z, 73) * 5)], sx = -Math.sin(rot), sz = Math.cos(rot);
        cyl(g, x, y, z, 0.21, 0.86, 7, kr, null, 0.16); box(g, x, y + 0.84, z, 0.22, 0.56, 0.38, rot, bl, null, true); cyl(g, x, y + 1.38, z, 0.05, 0.1, 5, KOZA); box(g, x, y + 1.45, z, 0.19, 0.22, 0.17, rot, KOZA, null, true); cyl(g, x, y + 1.6, z, 0.12, 0.09, 6, kr);
        box(g, x + sx * 0.25, y + 1.3, z + sz * 0.25, 0.08, 0.44, 0.09, rot, KOZA, null, true); box(g, x - sx * 0.24, y + 0.8, z - sz * 0.24, 0.08, 0.56, 0.09, rot, KOZA, null, true);   // (one arm up at the basin)
        cyl(g, x, y + 1.69, z, 0.22, 0.13, 8, [0.86, 0.86, 0.84], null, 0.31); cone(g, x, y + 1.8, z, 0.27, 0.16, 7, BLAGO[k % 4], null, 0); CR.avoid(x, z, 0.8); zasedeno.push([x, z, 0.4]); nProd++; };
      const sencnik = (x, z, h, k) => { const g = scen.get(x, z), y = nrGround(x, z), c = [[0.9, 0.24, 0.18], [0.94, 0.78, 0.22], [0.2, 0.48, 0.72], [0.94, 0.94, 0.9]][nSenc % 4];
        cyl(g, x, y - 0.1, z, 0.03, 2.2, 5, [0.7, 0.7, 0.68]); cone(g, x, y + 1.9, z, 1.25, 0.42, 8, c, null, 0); const u = Math.cos(h), v = Math.sin(h);
        for (const [a, m] of [[-0.62, 0], [0.06, 1], [0.7, 2]]) { const p = x + u * a - v * 0.35, q = z + v * a + u * 0.35; box(g, p, y - 0.05, q, 0.58, 0.4, 0.42, h, [0.62, 0.46, 0.28], BLAGO[(k + m) % 4], true); }
        CR.avoid(x, z, 1.5); exclPush(x, z, 1.8); zasedeno.push([x, z, 1.3]); nSenc++; };
      // (the bus stop, then the crossings and a few places between them: [metres of the line, how many minibuses, a vendor, an umbrella]; four vendors at most, each under her own umbrella: few people by the road)
      const MESTA = [[430, 1, 0, 0], [820, 1, 0, 0], [1180, 2, 0, 0], [1511, 1, 1, 1], [1981, 1, 0, 0], [2230, 1, 0, 0], [2441, 1, 1, 1], [2622, 2, 1, 1], [3040, 1, 0, 0], [3262, 1, 0, 0], [3500, 2, 0, 0], [3722, 1, 0, 0], [4027, 1, 1, 1], [4240, 1, 0, 0]], kje = [];
      MESTA.forEach(([s0, nk, np, ns], k) => { let sd = 1, c0 = null;
        for (let n = 0; n < Math.max(1, nk); n++) { let p = null; for (const e of c0 ? [sd] : [1, -1]) { p = najdi(c0 ? c0.s + 6 : s0, e, [2.4, 3.2, 4.4, 6], 2.5, 1.3, 36); if (p) { sd = e; break; } }
          if (!p) break; c0 = p; if (!nk) break; kombi(p.x, p.y + 0.02, p.z, p.h + (sd > 0 ? 0 : Math.PI)); zasedeno.push([p.x, p.z, 1.6], [p.x + Math.cos(p.h) * 1.5, p.z + Math.sin(p.h) * 1.5, 1.3], [p.x - Math.cos(p.h) * 1.5, p.z - Math.sin(p.h) * 1.5, 1.3]); exclPush(p.x, p.z, 3.4); CR.avoid(p.x, p.z, 2.7); kje.push(['kombi', Math.round(p.s), sd]); }
        const s1 = c0 ? c0.s - 5 : s0, mir = (oo, r) => { for (let d = 0; d < 24; d += 1.5) for (const o of oo) { const i = T.idx(s1 - d), p = Pt(i, sd * (bar(i, sd) + o), 0); if (prost(p[0], p[2], r, 1) && !excluded(p[0], p[2])) return [p[0], p[2], i, Math.round(s1 - d)]; } return null; };
        if (ns) { const q = mir([2.6, 3.6], 1.3); if (q) { sencnik(q[0], q[1], T.hd[q[2]], k); kje.push(['sencnik', q[3], sd]); } }
        if (np) { const q = mir([1.7, 2.3], 0.4); if (q) { prodajalka(q[0], q[1], T.tx[q[2]] * -0.6 - T.nx[q[2]] * sd * 0.8, T.tz[q[2]] * -0.6 - T.nz[q[2]] * sd * 0.8, k); kje.push(['prodajalka', q[3], sd]); } } });
      out.vsakdan = kje;
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, under the fortress, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      const at = { 'Trdnjava': [80, 2, 0.35] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return seaD(x, z) < -3; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }

    /* ---- the trees, within 60 m of the road only: palms, round-crowned shade trees and baobabs on the dry ground, bushes on the scrub, palms
       and shade trees between the houses; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true }), lTex = ownTex(luListTex()), listM = new THREE.MeshLambertMaterial({ vertexColors: true, map: lTex, alphaTest: 0.4 });   // (listM: with the leaves' cut-out: every tree but the palms)
    listM.shadowSide = THREE.DoubleSide; tMat.userData.noVz = listM.userData.noVz = true;   // (the leaves are no ground: no dust from under them, js/vzmetenje.js)
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = listM.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = listM.customProgramCacheKey = () => 'luTreeWind';
    const G1 = luTreeGeo(1), G2 = luTreeGeo(2), G3 = luTreeGeo(3, true), TK = [new IChunks(luTreeGeo(0), tMat, 256), new IChunks(G1, listM, 256), new IChunks(G2, listM, 256), new IChunks(G3, listM, 256)];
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
          const cl = nrLC(x, z), h1 = crH(x, z, 24), gozd = cl !== 1 && zelK(x, z) === 3;   // (gozd: in OSM's wood, where the canopy map has no crowns: low trees and scrub)
          const p = gozd ? 0.45 : cl === 1 ? 0.6 : cl === 2 ? 0.35 : cl === 3 ? 0.1 : 0.04;
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z) || seaD(x, z) > -2 || inFort(x, z, 6) || parkW(x, z) > 0.5) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (gozd) sp = hs < 0.6 ? 3 : hs < 0.85 ? 1 : 2;
          else if (cl === 1) sp = hs < 0.3 ? 0 : hs < 0.85 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.7 ? 3 : hs < 0.85 ? 2 : 1;
          else if (cl === 3) sp = hs < 0.5 ? 0 : hs < 0.9 ? 1 : 2;
          else sp = hs < 0.4 ? 0 : hs < 0.8 ? 1 : 2;
          const hgt = sp === 0 ? 9 + hq * 6 : gozd && sp !== 3 ? 4 + hq * 3 : sp === 1 ? 6 + hq * 4 : sp === 2 ? 9 + hq * 5 : 1.3 + hq * 1.6;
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
    // (shrubs on the bare green ground by the road, in loose groups and some of them dry: OSM's woods, parks and lawns, behind the barrier)
    // (vKrogu: the circles of what stands there, without the fortress hill's wide one: the shrubs grow on its slope)
    const vKrogu = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); return !!Lc && Lc.some(e => e.r < 30 && (x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + 1) ** 2); };
    const zeleno = (x, z) => { if (zelW(x, z, 1, 3) > 0.95) return true; const c = gCol(x, z); return c[1] > c[0] * 0.98 && c[2] < c[0] * 0.8; };
    for (let s = 0; s < T.len; s += 6) for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
      const h = crH(s, sd * (k + 1), 182); if (h > 0.34) continue;
      const i = T.idx(s + h * 15), p = Pt(i, sd * ((sd < 0 ? T.bl[i] : T.br[i]) + 4 + k * 8 + crH(s, sd * (k + 1), 183) * 7), 0), x = p[0], z = p[2];
      if (!zeleno(x, z) || P.n2(x * 1.7, z * 1.7) < 0.42 || nrDist(x, z) < 3 || vKrogu(x, z) || inSR(x, z, 2) || dolIn(x, z, 3) || parkW(x, z) > 0 || inFort(x, z, 6) || seaD(x, z) > -6) continue;
      const v = 0.8 + crH(x, z, 184) * 1.1, su = crH(x, z, 185) < 0.35; plant(3, x, z, v, v * (1.1 + crH(x, z, 186) * 0.5), su ? [1.22, 1.0, 0.9] : [1, 1, 0.9]); nGrm++; }
    for (const t of TK) t.addTo(root, true);
    { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: lTex, alphaTest: 0.4 }); for (const [k, geo] of [[1, G1], [2, G2], [3, G3]]) { const S = geo.userData.sen; root.traverse(m => { if (m.material !== listM || m.geometry.attributes.position !== TK[k].base.attributes.position) return; m.customDepthMaterial = d; if (!S) return;
      const g = m.geometry; g.setDrawRange(0, S); m.onBeforeRender = () => g.setDrawRange(0, Infinity); m.onAfterRender = () => g.setDrawRange(0, S); }); } }   // (three's own shadow pass does not know the leaves' cut-out; the shadow from a part of the leaves, without the crown's core: half the vertices)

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

    /* ---- the rocks along the shore within 60 m of the road (red laterite and sandstone where the land meets the sea, not on the beaches) ---- */
    {
      const rk = [0.68, 0.57, 0.48]; let nR = 0;
      CO.forEach(([ax, az, bx, bz], n) => {
        const len = Math.hypot(bx - ax, bz - az), qu = isQuay.has(n);
        for (let t = 0; t < len; t += 3.5) {   // (along the Marginal's bank too, which lies farther from the road: to 115 m)
          const x = ax + (bx - ax) * t / len, z = az + (bz - az) * t / len; if (nrDist(x, z) > (qu ? 115 : 75) || crH(x, z, 31) > 0.5) continue;
          const r0 = 1.2 + crH(x, z, 32) * 2.2, y = Math.max(SEA - 0.6, nrGround(x, z) - r0 * 0.35);
          { const sr = inSR(x, z); nrLump(sr ? off : scen.get(x, z), x, y, z, r0, 0.62, vary(rk, R, 0.1), R, 0.25); if (!sr) nR++; }
        }
      });
      out.rocks = nR;
      out.quay = QU.length;
    }

    /* ---- the sea to the horizon (the calm bay), the shore band (foam) along the coast near the road ---- */
    /* the bay is green-blue, not ocean blue: in Sentinel-2 L2A (5. 6. and 22. 11. 2025) the green band is the strongest in the lagoon
       (hue ~137-153 deg, brighter and more turbid than the open sea, ~178-202 deg); the colour only, the waves stay as they were */
    {
      const WO = { len: 2.2, amp: 0.7, refl: 0.42, shal: 0.6, lap: 0.6, surf: 0.5 }, g = new THREE.PlaneGeometry(40000, 40000, 1, 1).rotateX(-Math.PI / 2);
      const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x5ca895 }, WO))); sea.position.set((P.x0 + P.x1) / 2, SEA, (P.z0 + P.z1) / 2); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); root.add(sea);
      out.dyn.water = tex.water; out.sea = sea;
      for (let z = G.z0; z < G.z0 + (G.nz - 1) * NRC; z += 512) for (let x = G.x0; x < G.x0 + (G.nx - 1) * NRC; x += 512) {
        let near = false; for (const [ax, az] of CO) if (ax >= x - 40 && ax < x + 552 && az >= z - 40 && az < z + 552 && nrDist(ax, az) < 250) { near = true; break; }
        if (!near) continue;
        const i0 = Math.max(1, Math.floor((x - G.x0) / NRC)), j0 = Math.max(1, Math.floor((z - G.z0) / NRC)), i1 = Math.min(G.nx - 2, i0 + 64), j1 = Math.min(G.nz - 2, j0 + 64);
        const band = shoreBand(G.x0 + i0 * NRC, G.z0 + j0 * NRC, G.x0 + i1 * NRC, G.z0 + j1 * NRC, SEA + 0.015, waterline(nrGH, G.x0, G.z0, NRC, i0, i1, j0, j1, SEA), 18, { F: 4 });
        if (band && band.attributes.shore.array.some(v => v <= -1.99) && band.attributes.shore.array.some(v => v >= 9.99)) addShore(root, band, sea.material, WO);
      }
    }

    /* ---- the far land beyond the corridor (200 m cells): the dry savanna and the city, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 120, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15; return h < SEA + 3 ? [0.9, 0.82, 0.66] : [lerp(0.72, 0.52, t) * k, lerp(0.62, 0.5, t) * k, lerp(0.44, 0.34, t) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); if (Math.max(A[1], B2[1], C[1], Dd[1]) < SEA - 0.5) continue;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the leaf litter under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.83, 0.78, 0.71], dirt = [0.8, 0.72, 0.62];
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), sp = naTlak(i, side) ? 0.05 : 0, pts = vr.map(([o, h], k) => Pt(i, side * o, k < 3 ? h - sp : h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; if (k < 3) return vg; const gc = API.nrGCol(p[0], p[2]); return k === 3 ? [lerp(vg[0], gc[0], 0.5), lerp(vg[1], gc[1], 0.5), lerp(vg[2], gc[2], 0.5)] : gc; });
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
        const trakovi = SC.asfalt(RB, API.nrGCol), kosi = [...new Set(trk0.map((V) => { const p = V[0].p[2]; return nrNear(p[0], p[2]).i >> 8; }))];
        for (const { i0, osn, kriv, D } of LOKI) { const g = trakovi[Math.max(0, kosi.indexOf(i0 >> 8))]; if (!g) continue; let pr = -1;
          osn.forEach(([b, c], m) => { const [k, ck] = kriv[m], h = Math.hypot(k[0] - b[0], k[2] - b[2]), r = g.row([b, k], [c, ck], [[0, D[m] / tileL], [h / tileL, D[m] / tileL]]);
            if (pr >= 0) { const [a, d] = [osn[m - 1][0], kriv[m - 1][0]], T3 = (P, Q, S, i, j, l) => { const n = (Q[2] - P[2]) * (S[0] - P[0]) - (Q[0] - P[0]) * (S[2] - P[2]); if (Math.abs(n) > 1e-5) g.I.push(...(n > 0 ? [i, j, l] : [i, l, j])); }; T3(a, d, k, pr, pr + 1, r + 1); T3(a, k, b, pr, r + 1, r); }
            pr = r; }); }
        for (const g of trakovi) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        // (their kerbs from the lap's road to 26 m on: the strips' own rows, read off World.cesta.stranske's drawing into a builder that only notes them)
        const vrste = []; class Zapis { row(p) { vrste.push({ p, n: 1 }); return vrste.length - 1; } link(a, b) { vrste[b].n = 0; } }
        SC.asfalt(Zapis, API.nrGCol);
        const ks = [0.66, 0.65, 0.62], kz = [0.8, 0.79, 0.75], robS = new Chunks(256);
        // (no kerb where one strip's edge runs across another's asphalt; along the pavement it stands above the paving)
        const trk = []; vrste.forEach((v, j) => { if (v.n) trk.push([]); trk[trk.length - 1].push(v.p); v.t = trk.length - 1; });
        const vTrk = (a, b, x, z) => { let s = 0; for (const [p, q] of [[a[0], a[4]], [a[4], b[4]], [b[4], b[0]], [b[0], a[0]]]) { const c = (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0]); if (!s) s = Math.sign(c); else if (c * s < 0) return false; } return true; };
        const naDrugi = (t, x, z) => trk.some((L, j) => j !== t && L.some((a, k) => k && Math.hypot(a[2][0] - x, a[2][2] - z) < 30 && vTrk(L[k - 1], a, x, z)));
        const robY = (x, y, z) => { const i = nrNear(x, z).i; if (i < 0) return y; const o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return naTlak(i, o > 0 ? 1 : -1) && Math.abs(o) < bar(i, 1) + 0.4 ? Math.max(y, vergeAt(i, 1, Math.abs(o)) + 0.012) : y; };
        const robK = (g, a, b, inn) => { g.quadO(a[0], b[0], b[1], a[1], ks, inn); g.quadUp(a[1], b[1], b[2], a[2], [kz, kz, kz, kz]); g.quadO(a[2], b[2], b[3], a[3], ks, inn); };
        // (nor across the other carriageway)
        const naNas = (x, z) => NAS.some(Q => Q.some(r => !(r.lift > 0.5) && Math.abs(dotN(r.nz, -r.nx, x - r.x, z - r.z)) < 3.5 && Math.abs(dotN(r.nx, r.nz, x - r.x, z - r.z)) < r.hw + 0.1)), dotN = (a, b, x, z) => a * x + b * z;
        for (const sg of [0, 4]) { let pr = null, s0 = 0;
          for (let j = 0; j < vrste.length; j++) { const { p, n, t } = vrste[j], e = p[sg], q = p[sg ? 3 : 1], a = n ? e : vrste[j - 1].p[sg], b = vrste[j + 1] && !vrste[j + 1].n ? vrste[j + 1].p[sg] : e, l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, sm = (b[2] - a[2]) * (e[0] - q[0]) - (b[0] - a[0]) * (e[2] - q[2]) < 0 ? -1 : 1, dx = sm * (b[2] - a[2]) / l, dz = -sm * (b[0] - a[0]) / l; if (n) { pr = null; s0 = 0; }
            const y = robY(e[0] + dx * 0.2, e[1], e[2] + dz * 0.2) + 0.035, V = [[e[0], e[1] - 0.02, e[2]], [e[0], y, e[2]], [e[0] + dx * 0.2, y, e[2] + dz * 0.2], [e[0] + dx * 0.24, e[1] - 0.16, e[2] + dz * 0.24]];
            if (pr) { const l0 = s0, lk = LOKI.find(q => q.t === t && q.sg === sg), R0 = lk ? lk.R : 0; s0 += Math.hypot(e[0] - pr[0][0], e[2] - pr[0][2]);   // (behind a rounded corner the kerb runs along the curve)
              if (s0 < 26 && s0 > R0 + 0.01 && !naDrugi(t, e[0] + dx * 0.1, e[2] + dz * 0.1) && !naDrugi(t, pr[0][0], pr[0][2]) && !naNas(e[0], e[2])) { const h = clamp((R0 - l0) / (s0 - l0 || 1), 0, 1), Z = h > 0 ? pr.map((p, m) => p.map((v, q) => lerp(v, V[m][q], h))) : pr; robK(robS.get(e[0], e[2]), Z, V, [e[0] + dx * 0.1, e[1] - 1, e[2] + dz * 0.1]); } }
            pr = V; } }
        for (const { osn, kriv } of LOKI) { let pr = null;
          kriv.forEach(([k], m) => { const a = kriv[Math.max(0, m - 1)][0], b = kriv[Math.min(kriv.length - 1, m + 1)][0], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, c = osn[osn.length >> 1][0]; let dx = (b[2] - a[2]) / l, dz = -(b[0] - a[0]) / l; if (dx * (k[0] - c[0]) + dz * (k[2] - c[2]) < 0) { dx = -dx; dz = -dz; }
            const y = robY(k[0] + dx * 0.2, k[1], k[2] + dz * 0.2) + 0.035, V = [[k[0], k[1] - 0.02, k[2]], [k[0], y, k[2]], [k[0] + dx * 0.2, y, k[2] + dz * 0.2], [k[0] + dx * 0.24, k[1] - 0.16, k[2] + dz * 0.24]];
            if (pr) robK(robS.get(k[0], k[2]), pr, V, [k[0] + dx * 0.1, k[1] - 1, k[2] + dz * 0.1]); pr = V; }); }
        robS.addTo(root, matV, false, true);
        nPost = SC.predmeti(World.cesta.CRTE['Angola'] ? (x, z) => scen.get(x, z) : (x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SC.stebricki;
      }
      const bT = [G.col, G.cov, P.edge]; barvaTal = (x, z) => { [G.col, G.cov, P.edge] = bT; const c = API.nrGCol(x, z); G.col = G.cov = P.edge = null; return c; }; barvaTla = barvaTal;
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    // (the roadside ground is decided as before the square and the long buildings were drawn, with the same random numbers, so that no tuft moves
    // elsewhere; what would land on the paving, in a long building or on the bridge's way is not shown: the first group's tufts
    // (js/world-realizem-bt4.js) are drawn aside through scen.get, the later groups' own 'rob' meshes (js/world-chase-bt22.js, -bt43.js, -bt74.js,
    // built past scen) have those triangles taken out after they are built; the counts in the stats stay those of the decision)
    const obCesti = (x, z) => { const n = nrNear(x, z), i = n.i; if (i < 0 || n.dd > 0.6) return false; const o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], sd = o > 0 ? 1 : -1, d = Math.abs(o) - T.wAt(i);
      return d > -0.2 && (d < 0.45 || (naTlak(i, sd) && d < bar(i, sd) - T.wAt(i) + 0.3)); };   // (on the kerb or on the pavement)
    // (the median between the two carriageways where it is narrow, up to 14 m: a swept strip between two kerbs, no wild tufts and patches on it)
    const locP = new Map(); for (const Rn of NAS) for (const r of Rn) if (!r.k) { const d = -((r.x - T.px[r.i]) * T.nx[r.i] + (r.z - T.pz[r.i]) * T.nz[r.i]) - r.hw; if (d < T.wAt(r.i) + 14) for (let j = 0; j < NST; j++) locP.set(r.i + j, d); }
    const locilni = (x, z) => { const n = nrNear(x, z), i = n.i; if (i < 0 || !locP.has(i)) return false; const o = -((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]); return o > T.wAt(i) - 0.2 && o < locP.get(i) + 0.3; };
    const naTlaku = (x, z) => locilni(x, z) || (TG.length && trgW(x, z) > 0.3) || dolIn(x, z, 2) || samoNov(x, z) || obCesti(x, z);
    const excludedR = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!e.dol && e.vz !== 2 && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const nRob0 = root.children.length;
    // (the first group's bare patches come as triangles through scen.get, its tufts as smooth ones: the patches take the ground's colour like the others below)
    // (the shared groups' tufts are cones of 3-5 sides, from above little pyramids: here each side becomes two blades of grass, leaning out of the
    // tuft's middle, of uneven height; the same place, size and colour. p, q: the side's foot, a: the cone's top)
    const bilke = (p, a, q) => { const o = [], h = a[1] - p[1]; for (let k = 0; k < 2; k++) { const u = k ? 0.78 : 0.24, dx = lerp(p[0], q[0], u) - a[0], dz = lerp(p[2], q[2], u) - a[2], f = crH(a[0] + dx * 7, a[2] + dz * 7, 191), e = 0.55 + f * 0.75, w = 0.2, y = p[1] + h * (0.62 + crH(a[2] + dx * 5, a[0] + dz * 5, 192) * 0.75), c = [a[0] + dx * 0.3, p[1], a[2] + dz * 0.3];
      o.push([[c[0] - dz * w, p[1], c[2] + dx * w], [a[0] + dx * e, y, a[2] + dz * e], [c[0] + dz * w, p[1], c[2] - dx * w]]); } return o; };
    const stozec = (p, a, q) => p[1] === q[1] && a[1] - p[1] > 0.12 && a[1] - p[1] < 1.6;
    const kotTla = (g) => { const f = (c, p, k) => { if (!barvaTal) return c; const z = barvaTal(p[0], p[2]); return c.map((v, j) => lerp(v, z[j] * TEK[j], k || 0.9)); };
      return { triON: (a, b, c, na, nb, nc, ins, ca, cb, cc) => stozec(a, b, c) ? bilke(a, b, c).forEach(t => { const f0 = f(ca, a, 0.35); g.triO(t[0], t[1], t[2], f0, [b[0], a[1] - 1, b[2]], f(cb || ca, b, 0.35), f0); }) : g.triON(a, b, c, na, nb, nc, ins, f(ca, a, 0.35), f(cb || ca, b, 0.35), f(cc || ca, c, 0.35)), triO: (a, b, c, col, ins, cb, cc) => g.triO(a, b, c, f(col, a), ins, f(cb || col, b), f(cc || col, c)) }; };
    const rob = World.ext.luandaRob ? World.ext.luandaRob({ scen: { get: (x, z) => naTlaku(x, z) ? off : kotTla(scen.get(x, z)) }, excluded: (x, z) => excludedR(x, z) || parkW(x, z) > 0.3 || zelW(x, z, 1, 3) > 0.3, seaD, inFort, root, out }) : null;   // (the roadside ground from the camera behind the car: js/world-realizem-bt4.js)
    if (rob) {
      const L = []; let nT = 0;
      for (let c = nRob0; c < root.children.length; c++) root.children[c].traverse(m => { if (m.isMesh && m.name === 'rob' && m.geometry && !m.geometry.index) L.push(m); });
      // (the patches lie flat on the ground, the tufts and bushes stand: the patches, drawn for open country, keep a tenth of their colour here,
      // as stains in the packed dust, not as painted polygons; the tufts are dusted over by a third)
      const blag = new Set(), lezi = (A, v) => { const ux = A[v + 3] - A[v], uy = A[v + 4] - A[v + 1], uz = A[v + 5] - A[v + 2], wx = A[v + 6] - A[v], wy = A[v + 7] - A[v + 1], wz = A[v + 8] - A[v + 2],
        nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; return Math.abs(ny) > 0.93 * Math.hypot(nx, ny, nz); };
      // (the tufts' cones turned into blades of grass, see bilke; blades take the light like the ground they stand on)
      const travni = (g) => { const At = g.attributes, A = At.position.array, imena = Object.keys(At), nov = {}; for (const k of imena) nov[k] = [];
        const T3 = (v) => [A[v * 3], A[v * 3 + 1], A[v * 3 + 2]]; let n = 0;
        for (let v = 0; v + 2 < A.length / 3; v += 3) { const p = [T3(v), T3(v + 1), T3(v + 2)], j = p[0][1] === p[1][1] ? 2 : p[1][1] === p[2][1] ? 0 : p[0][1] === p[2][1] ? 1 : -1;
          if (j < 0 || !stozec(p[(j + 1) % 3], p[j], p[(j + 2) % 3])) { for (const k of imena) { const q = At[k].itemSize, B = At[k].array; for (let e = v * q; e < (v + 3) * q; e++) nov[k].push(B[e]); } continue; }
          n++; for (const t of bilke(p[(j + 2) % 3], p[j], p[(j + 1) % 3])) { const O = [t[2], t[1], t[0]], src = [v + (j + 1) % 3, v + j, v + (j + 2) % 3];
            const ux = O[1][0] - O[0][0], uy = O[1][1] - O[0][1], uz = O[1][2] - O[0][2], wx = O[2][0] - O[0][0], wy = O[2][1] - O[0][1], wz = O[2][2] - O[0][2], nx = uy * wz - uz * wy, nz = ux * wy - uy * wx, sm = nx * (O[1][0] - p[j][0]) + nz * (O[1][2] - p[j][2]) >= 0, red = sm ? [0, 1, 2] : [0, 2, 1];
            for (const e of red) for (const k of imena) { const q = At[k].itemSize, B = At[k].array; if (k === 'position') nov[k].push(...O[e]); else if (k === 'normal') nov[k].push(0, 1, 0); else for (let i = 0; i < q; i++) nov[k].push(B[src[e] * q + i]); } } }
        if (n) for (const k of imena) g.setAttribute(k, new THREE.Float32BufferAttribute(nov[k], At[k].itemSize)); nSop += n; };
      let nSop = 0;
      for (const m of L) {
        const Cg = m.geometry.attributes.color; if (Cg && !blag.has(Cg)) { blag.add(Cg); const A = Cg.array, q = Cg.itemSize, Pp = m.geometry.attributes.position.array;
          for (let v = 0; v < Cg.count; v++) { const a = v * q, k = lezi(Pp, (v - v % 3) * 3) ? 0.9 : 0.35; { const z = barvaTal(Pp[v * 3], Pp[v * 3 + 2]); for (let j = 0; j < 3; j++) A[a + j] = lerp(A[a + j], z[j] * TEK[j], k); } } Cg.needsUpdate = true; }
        travni(m.geometry);
        const g = m.geometry, P = g.attributes.position.array, nV = P.length / 3, keep = [];
        for (let v = 0; v + 2 < nV; v += 3) { if (naTlaku((P[v * 3] + P[v * 3 + 3] + P[v * 3 + 6]) / 3, (P[v * 3 + 2] + P[v * 3 + 5] + P[v * 3 + 8]) / 3)) nT++; else keep.push(v); }
        if (keep.length * 3 === nV) continue;
        if (!keep.length) { m.parent.remove(m); g.dispose(); continue; }
        for (const k of Object.keys(g.attributes)) { const A = g.attributes[k], n = A.itemSize, B = new Float32Array(keep.length * 3 * n); keep.forEach((v, q) => B.set(A.array.subarray(v * n, (v + 3) * n), q * 3 * n)); g.setAttribute(k, new THREE.Float32BufferAttribute(B, n)); }
        g.computeBoundingSphere();
      }
      if (World.podrast) World.podrast.popravi((x, y, z, c, lezi) => { if (naTlaku(x, z)) return false; const t = barvaTal(x, z); for (let j = 0; j < 3; j++) c[j] = lerp(c[j], t[j] * TEK[j], lezi ? 0.9 : 0.35); });   // (the same for the tufts and patches of js/world-podrast.js)
      barvaTal = null; rob.tlak = nT;   // (triangles of the later groups' roadside ground not shown: on the paving, in a long building, on the bridge's way)
    }
    // (OSM's car parks within 80 m of the road: on the grey asphalt the rows of bays along their edges, 2.5 x 5 m, with their lines, and cars in about
    // half of them, nose in; where the bays are is an approximation, OSM gives the outline only. By the place's hash, no draw from a random stream)
    let nMest = 0, nPark = 0;
    if (API.parkedCar) {
      const LAK = [[0.86, 0.86, 0.84], [0.72, 0.74, 0.76], [0.62, 0.66, 0.7], [0.8, 0.77, 0.68], [0.36, 0.5, 0.68], [0.68, 0.3, 0.26]], CRTA = [0.8, 0.8, 0.77];
      for (const { pts } of PK) {
        const inP = (x, z) => inPoly(pts, x, z) && nrDist(x, z) > 6 && nrDist(x, z) < 80 && !excludedR(x, z) && !inSR(x, z, 1) && !naTlaku(x, z) && seaD(x, z) < -3, vrste = [];
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], len = Math.hypot(pts[k + 1][0] - ax, pts[k + 1][1] - az); if (len < 9) continue;
          const ux = (pts[k + 1][0] - ax) / len, uz = (pts[k + 1][1] - az) / len, sg = inPoly(pts, ax + ux * len / 2 - uz * 0.5, az + uz * len / 2 + ux * 0.5) ? 1 : -1, vx = -uz * sg, vz = ux * sg;
          const at = (t, o) => [ax + ux * t + vx * o, az + uz * t + vz * o], crta = (t) => { const [x0, z0] = at(t, 0.4), [x1, z1] = at(t, 5.2), w = 0.06, h = 0.045, q = (x, z, e) => [x + ux * e, nrGround(x + ux * e, z + uz * e) + h, z + uz * e], m = at(t, 2.8);
            scen.get(m[0], m[1]).quadUp(q(x0, z0, -w), q(x0, z0, w), q(x1, z1, w), q(x1, z1, -w), [CRTA, CRTA, CRTA, CRTA]); };
          let prej = false;
          for (let t = 1.2; t + 2.5 < len - 1; t += 2.5) {
            const c = at(t + 1.25, 2.9), prosto = [[t + 0.1, 0.5], [t + 2.4, 0.5], [t + 0.1, 5.3], [t + 2.4, 5.3]].every(([a, b]) => inP(...at(a, b))) && !vrste.some(([x, z, e]) => e !== k && Math.hypot(x - c[0], z - c[1]) < 5.2);
            if (!prosto) { prej = false; continue; }
            if (!prej) crta(t); crta(t + 2.5); prej = true; nMest++; vrste.push([c[0], c[1], k]); }
          for (const [x, z, e] of vrste) if (e === k && crH(x, z, 61) < 0.5) { const h = crH(x, z, 62), y = nrGround(x, z);
            const smer = Math.atan2(vz, vx) + (h < 0.7 ? Math.PI : 0) + (crH(x, z, 63) - 0.5) * 0.06; CR.avoid(x, z, 2.4); nPark++;
            if (crH(x, z, 65) < 0.22) kombi(x, y + 0.02, z, smer); else API.parkedCar(scen.get(x, z), x, y + 0.02, z, smer, LAK[Math.floor(crH(x, z, 64) * LAK.length)]); }
        }
      }
    }
    /* the bare ground beside the road from close by: packed and dusty patches, dry grass in clumps, stones, and on the car parks oil stains and sand blown in.
       By the place's hash, not on NIZKA; how many and where is an estimate (docs/proge/luanda.md, »Krog 8«) */
    let nTla = 0;
    if (API.LOD.tier > 0) {
      const barva = (x, z) => barvaTla ? barvaTla(x, z) : gCol(x, z);
      const krpa = (x, z, r, kot, raz, cil, moc) => {   // (a spot with an uneven rim, two rings, fading into the ground's own colour)
        const c = Math.cos(kot), q = Math.sin(kot), M = 9, T2 = (px, pz, w) => { const b = barva(px, pz); return { p: [px, nrGround(px, pz) + 0.04, pz], c: b.map((v, i) => lerp(v, v * cil[i], w * moc)) }; };
        const O = T2(x, z, 1), ob = (f, w) => { const o = []; for (let k = 0; k < M; k++) { const a = k / M * Math.PI * 2, e = r * f * (0.72 + crH(x + k * 3.1, z - k * 1.7, 201) * 0.56), u = Math.cos(a) * e * raz, v = Math.sin(a) * e; o.push(T2(x + u * c - v * q, z + u * q + v * c, w)); } return o; };
        const A = ob(0.55, 0.9), B = ob(1, 0), g = tla.get(x, z);
        for (let k = 0; k < M; k++) { const l = (k + 1) % M; g.triO(O.p, A[k].p, A[l].p, O.c, [x, O.p[1] - 5, z], A[k].c, A[l].c, uvT(O.p), uvT(A[k].p), uvT(A[l].p)); g.quadUp(...[A[k], B[k], B[l], A[l]].map(e => e.p), [A[k], B[k], B[l], A[l]].map(e => e.c), [A[k], B[k], B[l], A[l]].map(e => uvT(e.p))); }
        nTla++;
      };
      const SUHA = [[0.62, 0.54, 0.31], [0.7, 0.6, 0.36], [0.5, 0.49, 0.27]], KAM = [[0.6, 0.55, 0.47], [0.52, 0.48, 0.42], [0.68, 0.6, 0.48], [0.56, 0.44, 0.34]];
      const sop = (x, z, h) => { const y = nrGround(x, z) - 0.03, g = scen.get(x, z), b = SUHA[Math.floor(crH(x, z, 202) * 3)], n = 6 + Math.floor(crH(x, z, 203) * 4);
        for (let k = 0; k < n; k++) { const a = (k + crH(x + k, z, 204) * 0.7) / n * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), e = h * (0.45 + crH(x, z + k, 205) * 0.6), t = h * (0.6 + crH(x + k, z + k, 206) * 0.5), w = 0.045, d = b.map(v => v * 0.55);
          g.triO([x + c * 0.05 - q * w, y, z + q * 0.05 + c * w], [x + c * e, y + t, z + q * e], [x + c * 0.05 + q * w, y, z + q * 0.05 - c * w], d, [x + c * 0.2, y - 3, z + q * 0.2], b, d); } };
      const kamen = (x, z, r) => { const y = nrGround(x, z) - r * 0.2, g = scen.get(x, z), b = KAM[Math.floor(crH(x, z, 207) * 4)], inn = [x, y, z], ob = (f, h) => [0, 1, 2, 3, 4].map(k => { const a = (k + crH(x + k, z, 208) * 0.6) / 5 * Math.PI * 2, e = r * f * (0.75 + crH(x, z + k, 209) * 0.5); return [x + Math.cos(a) * e, y + r * h * (0.85 + crH(x + k, z + k, 210) * 0.3), z + Math.sin(a) * e]; }), A = ob(1, 0), B = ob(0.7, 0.75), V = [x, y + r * 0.95, z];
        for (let k = 0; k < 5; k++) { const l = (k + 1) % 5; g.quadO(A[k], A[l], B[l], B[k], b.map(v => v * 0.82), inn); g.triO(B[k], B[l], V, b, inn); } };
      const gola = (x, z, m) => !inSR(x, z, m) && !naTlaku(x, z) && !vKrogu(x, z) && !inFort(x, z) && seaD(x, z) < -4 && zelW(x, z, 1, 3) < 0.05 && parkW(x, z) < 0.05 && zaRobom(x, z, 1.4);
      const zaRobom = (x, z, m) => { let d = 1e9, i = 0; for (let k = 0; k < N; k += 2) { const e = (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; if (e < d) { d = e; i = k; } } const o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(o) > (o > 0 ? T.br[i] : T.bl[i]) + m; };   // (behind the barrier)
      for (const sd of [-1, 1]) for (let s = 6; s < T.len - 6; s += 2.4) {
        if (sd > 0 && s > 1565 && s < 1625) continue;   // (js/world-realizem7.js lays pieces of pavement here)
        const i = T.idx(s), h = crH(s, sd, 211), o = (sd < 0 ? T.bl[i] : T.br[i]) + 2.4 + Math.pow(crH(s, sd, 212), 1.5) * 32, p = Pt(i, sd * o, 0), x = p[0], z = p[2], r = 1.3 + crH(s, sd, 213) * 2.8, kot = crH(s, sd, 214) * 3.14;
        if (!gola(x, z, r * 0.8)) continue;
        if (h < 0.4) krpa(x, z, r, kot, 1.6, h < 0.2 ? [0.68, 0.66, 0.64] : [1.14, 1.15, 1.18], 0.9);
        else if (h < 0.75) { krpa(x, z, r * 0.9, kot, 1.3, [0.8, 0.84, 0.66], 0.8); const n = 3 + Math.floor(r * 2.2); for (let k = 0; k < n; k++) { const a = crH(x + k * 2.3, z, 215) * 6.28, e = r * 1.1 * Math.sqrt(crH(x, z + k * 1.9, 216)), X = x + Math.cos(a) * e, Z = z + Math.sin(a) * e; if (gola(X, Z, 0.3)) sop(X, Z, 0.32 + crH(X, Z, 217) * 0.34); } }
        else { krpa(x, z, r * 0.7, kot, 1.2, [0.82, 0.8, 0.78], 0.8); const n = 2 + Math.floor(crH(x, z, 218) * 5); for (let k = 0; k < n; k++) { const a = crH(x + k * 1.3, z, 219) * 6.28, e = r * 0.9 * crH(x, z + k * 2.7, 220), X = x + Math.cos(a) * e, Z = z + Math.sin(a) * e; if (gola(X, Z, 0.4)) kamen(X, Z, 0.13 + Math.pow(crH(X, Z, 221), 2) * 0.4); } }
      }
      // (the car parks: a net of places 5 m apart, about half of them used)
      for (const { pts, b } of PK) for (let X = b[0]; X < b[1]; X += 5) for (let Z = b[2]; Z < b[3]; Z += 5) {
        const x = X + (crH(X, Z, 222) - 0.5) * 4, z = Z + (crH(X, Z, 223) - 0.5) * 4, h = crH(X, Z, 224); if (h > 0.5) continue;
        const d = nrDist(x, z); if (d < 4 || d > 60 || !inPoly(pts, x, z) || inSR(x, z, 1.5) || naTlaku(x, z) || excludedR(x, z) || !zaRobom(x, z, 2.5)) continue;
        if (h < 0.3) krpa(x, z, 0.4 + h * 3, h * 20, 1.5, [0.5, 0.5, 0.52], 0.85); else krpa(x, z, 1.4 + (h - 0.3) * 9, h * 20, 2.6, [1.34, 1.26, 1.08], 0.5);
      }
    }
    scen.addTo(sceneryGroup, matV, true, true);
    {   /* trodden paths: along the road a few metres behind the barrier, in stretches, and now and then one away from it across the open ground;
           four points across, the outer two in the ground's colour, so the path fades into it (docs/proge/luanda.md, »Krog 7«) */
      // (the pieces of OSM's pavement that js/world-realizem7.js lays after this builder, behind the right barrier at ~1577-1612 m: their middles; no path over them)
      const PLOSCE = [[778, -1453.5], [776.4, -1455.9], [776.9, -1449], [775.2, -1451.5], [760.5, -1480.8], [758.9, -1483.3], [760, -1473.5], [758.4, -1476], [756.7, -1478.4]];
      const prosto = (x, z) => !inSR(x, z, 1) && !naTlaku(x, z) && !excludedR(x, z) && seaD(x, z) < -3 && nrDist(x, z) > 2.2 && parkW(x, z) < 0.05 && !PLOSCE.some(([a, b]) => Math.hypot(x - a, z - b) < 3.2), PES = [0.98, 0.9, 0.77];
      const steza = (tocke, sir, moc, cil = PES) => {
        // (dl: how many points on to the nearest end or to the nearest place where no path goes: the path fades out there too, no straight-cut end)
        const n = tocke.length, dl = tocke.map(([x, z], k) => prosto(x, z) ? Math.min(k, n - 1 - k) : -1); let pr = null;
        for (let k = 1; k < n; k++) dl[k] = Math.min(dl[k], dl[k - 1] < 0 ? 0 : dl[k - 1] + 1);
        for (let k = n - 2; k >= 0; k--) dl[k] = Math.min(dl[k], dl[k + 1] < 0 ? 0 : dl[k + 1] + 1);
        for (let k = 0; k < n; k++) {
          const [x, z] = tocke[k], a = tocke[Math.max(0, k - 1)], b = tocke[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = -(b[1] - a[1]) / l, oz = (b[0] - a[0]) / l;
          if (dl[k] < 0) { pr = null; continue; }
          const w = sir * (0.8 + crH(x, z, 175) * 0.4), kon = Math.min(1, dl[k] / 3), m = moc * kon * (0.75 + crH(x, z, 176) * 0.25);
          const v = [-1, -0.45, 0.45, 1].map((o, j) => { const px = x + ox * w * o, pz = z + oz * w * o, c = barvaTla ? barvaTla(px, pz) : gCol(px, pz); return { p: [px, nrGround(px, pz) + 0.05, pz], c: j === 1 || j === 2 ? c.map((q, i) => lerp(q, cil[i], m)) : c }; });
          if (pr) { for (let j = 0; j < 3; j++) { const q = [pr[j], v[j], v[j + 1], pr[j + 1]]; tla.get(x, z).quadUp(...q.map(e => e.p), q.map(e => e.c), q.map(e => uvT(e.p))); } nStez += Math.hypot(x - pr.x, z - pr.z); }
          pr = v; pr.x = x; pr.z = z;
        } };
      for (const sd of [-1, 1]) for (let s = 40; s < T.len - 60; s += 90) {
        if (crH(s, sd, 177) > 0.62) continue;
        const L = 50 + crH(s, sd, 178) * 55, o0 = 3.6 + crH(s, sd, 179) * 2.6, v = [];
        for (let u = 0; u < L; u += 3) { const i = T.idx(s + u), p = Pt(i, sd * ((sd < 0 ? T.bl[i] : T.br[i]) + o0 + Math.sin(u * 0.13 + s) * 0.8 + Math.sin(u * 0.31 + s * 2) * 0.3), 0); v.push([p[0], p[2]]); }
        steza(v, 1.05, 0.8);
        if (crH(s, sd, 180) < 0.6) { const i = T.idx(s + L * 0.5), r0 = (sd < 0 ? T.bl[i] : T.br[i]) + o0, p = Pt(i, sd * r0, 0), kot = (crH(s, sd, 181) - 0.5) * 1.5, c = Math.cos(kot), q = Math.sin(kot), w = [];
          for (let u = 0; u < 60; u += 3) { const a = u * c, b = u * q + Math.sin(u * 0.12 + s) * 1.4 * Math.min(1, u / 9); w.push([p[0] + T.nx[i] * sd * a + T.tx[i] * b, p[2] + T.nz[i] * sd * a + T.tz[i] * b]); }
          steza(w, 0.9, 0.75); }
      }
      // (the ruts of a car that turned off across the open ground, two wheels 1.5 m apart; an estimate, not on NIZKA)
      if (API.LOD.tier > 0) for (const sd of [-1, 1]) for (let s = 75; s < T.len - 90; s += 75) { if (crH(s, sd, 225) > 0.55) continue;
        const o0 = 5 + crH(s, sd, 226) * 8, uk = 6 + crH(s, sd, 227) * 16; for (const e of [-0.75, 0.75]) { const v = []; for (let u = 0; u < 48; u += 3) { const i = T.idx(s + u), p = Pt(i, sd * ((sd < 0 ? T.bl[i] : T.br[i]) + o0 + uk * sstep(0, 48, u) + e), 0); v.push([p[0], p[2]]); } steza(v, 0.26, 0.6, [0.5, 0.42, 0.33]); } }
    }
    barvaTla = null;
    const tlaMat = new THREE.MeshLambertMaterial({ map: gMat.map, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    tla.addTo(sceneryGroup, tlaMat, false, true);
    stene.addTo(sceneryGroup, new THREE.MeshLambertMaterial({ map: fasada, vertexColors: true }), true, true);
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, fill: nFill, brez: nBrez, stone: nStone, fans: nFans, cannons: nCan, rocks: out.rocks, rob, dan, pasovi: nPas, nasprotno: nNas, bloki: nLoc, steze: Math.round(nStez), grmi: nGrm, semaforji: nSem, most: out.most ? { ...out.most, narisani: nSteb } : null, trg: TG.length, dolge: dolS, brv: brvS, dolgeHise: nDolF, mostHise: nMostF, svetilke: nLuci, parkirna: nMest, parkirani: nPark };   // (read by the tests)
    if (SC) Object.assign(out.stats, { stranske: SC.n, stebricki: nPost });
    Object.assign(out.stats, { tlaKrpe: nTla, krpe: nKrpe, jaski: nJaski, tlak: nTlak, kombiji: nKombi, prodajalke: nProd, sencniki: nSenc });
    return out;
  }

  World.ext.luanda = (scene, tex, opts) => buildLuanda(scene, tex, opts);
})();
