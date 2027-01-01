/* =========================================================================
   WORLD — Hiva (theme 'hiva'): a city course in Khiva round the walls of the old town, Itchan Kala, on today's streets (docs/proge/hiva.md).
   A closed lap (no open road: the indices and the distances wrap, as Livorno's). Its own builder (World.ext.hiva) in a file of its own, on
   World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover) and the scenery data of js/data/hiva.js
   (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the flat-roofed houses of the oasis
   town in mud-brick and loess plaster raised in their OSM outlines and heights, their windows and carved doors
   instanced (none where OSM has none), the poplars,
   the mulberries and the elms, the low concrete barriers of the streets, and the landmark: the mud-brick walls of the old town with their
   round towers and battlements, the gates, and over them the two minarets (the short wide one in green and blue tiles and the tall slender
   one): the model of assets/landmarks/hiva.glb when it is there (made in Blender by tools/znamenitost/, World.znamenitost; HAS_GLB below),
   until then, or if it cannot load, the simpler one built here after OSM's outline of the walls. Farther out only the terrain from the
   heights and the far land. Only geographic and plain names (no people, events, firms or brands; the streets bear people's names: none here).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    AB, aPuff, aTrunk, Chunks, GB, ICO1, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGround, nrLC, nrLCf, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng,
    sstep, valueNoise2, vary
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });
  const HAS_GLB = true;   // (assets/landmarks/hiva.glb and hiva-far.glb are in the repository: World.znamenitost fetches them)
  // the two minarets inside the walls (OSM nodes, the track's frame: metres from the start line, x east, z south): [x, z, height, base radius]
  const MINARETS = [[153.6, -109.7, 29, 7.1, 'short'], [332.6, 84.3, 48.8, 4.75, 'tall']];   // (as tools/znamenitost/hiva.py: the tall one's shaft to the gallery, ~56 m to the tip)

  /* the trees and the bushes (unit height 1 and unit width 1, instanced), after the species that grow in and round the town (docs/proge/hiva.md):
     soft clumps of leaves over a dark core, laid in a spiral so no gap shows from above, each species by its own outline and its own size of clump:
       0 the pyramidal poplar: a slim column of upright clumps from close over the ground, the trunk barely showing
       1 the white mulberry: a short trunk, a round dense crown
       2 the elm of the yards: a thick short trunk, a broad low dome, darker
       3 the tamarisk: thin reddish stems from one root, arching outwards, feathery and blue-green, some with a rosy tip
       4 the oleaster: a loose silvery crown over a leaning trunk
       5 a clump of a clipped hedge
       6 a low herb of the salty ground (camel thorn and its like): stiff thin twigs fanned from the root
     The light falls on the crown as on one body (the normals lean to KR's ellipsoid), hvL keeps the clump's own normal for the leaves (hvTreeMat)
     and in w 1 for a leaf, 0 for the bark */
  const KR = [[0, 0.5, 0.1, 0.52], [0, 0.6, 0.44, 0.34], [0, 0.6, 0.46, 0.36], [0, 0.2, 0.42, 0.62], [0.02, 0.6, 0.42, 0.32], [0, 0.35, 0.5, 0.55], [0, 0.1, 0.5, 0.85]];   // (the crown's middle x, y; its half width and half height)
  // a clump of leaves on the finer ball (42 corners, as World's aPuff with 12): its outline is round, not a hexagon; the corners only used faces need
  // (M: the ball's shape, ICO1 or hvKr0; its lower half is drawn in and up, so the open rim hides under the clump and hangs out of the crown in no teeth)
  const hvKr0 = (() => { const V = ICO1.V.slice(0, 12), F = [], bl = (a, b) => Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1], V[a][2] - V[b][2]) < 1.2; for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) if (bl(a, b) && bl(b, c) && bl(a, c)) F.push([a, b, c]); return { V, F }; })();
  function hvPuff(b, cx, cy, cz, r, sy, col, R, jit, lo, hi, cut, M) {
    M = M || ICO1; const rob = b.rob || (b.rob = new Map()), V = M.V, id = new Array(V.length).fill(-1), k = V.map(() => 1 + (R() - 0.5) * jit), inn = [cx, cy, cz];
    const v = (i) => { if (id[i] >= 0) return id[i]; const q = V[i], t = q[1] * 0.5 + 0.5, s = lo + (hi - lo) * t * t, nx = q[0], ny = q[1] / sy + 0.25, nz = q[2], l = Math.hypot(nx, ny, nz) || 1;
      const f = q[1] < 0 ? 1 + 0.68 * q[1] : 1, e = q[1] < 0 ? 0.68 : 1;
      rob.set(b.P.length / 3, 0.55 + 0.45 * clamp((q[1] + 0.12) / 0.8, 0, 1));   // (how full of leaves: none from the ball's widest ring down, hvTreeMat thins them out towards it, so that the clump ends in tufts and not in the ball's corners)
      return id[i] = b.v(cx + q[0] * r * k[i] * f, cy + q[1] * r * sy * k[i] * e, cz + q[2] * r * k[i] * f, nx / l, ny / l, nz / l, [col[0] * s * (1 + 0.1 * t), col[1] * s, col[2] * s * (1 - 0.18 * t)]); };
    for (const f of M.F) if (V[f[0]][1] + V[f[1]][1] + V[f[2]][1] >= cut * 3) b.t(v(f[0]), v(f[1]), v(f[2]), inn);
  }
  // a twig: a slim three-sided spindle from (x, 0, z) out along the angle a: r far out and h high at its tip, w thick in the middle, bent over by up (the
  // share of the height reached at its middle); c0 at its foot, c1 in the middle, c2 at its tip. Five corners: a bush of them has a ragged, airy outline
  function hvVeja(b, x, z, a, r, h, w, up, c0, c1, c2) {
    const cs = Math.cos(a), sn = Math.sin(a), mx = x + cs * r * 0.5, mz = z + sn * r * 0.5, my = h * up, inn = [mx, my, mz], n = [], nv = (i, j, k) => { const l = Math.hypot(i, j, k) || 1; return [i / l, j / l, k / l]; };
    const p = b.v(x, -0.03, z, ...nv(cs * 0.8, 0.5, sn * 0.8), c0), t = b.v(x + cs * r, h, z + sn * r, ...nv(cs * 0.6, 0.8, sn * 0.6), c2);
    for (let k = 0; k < 3; k++) { const f = k / 3 * TAU + a, u = Math.cos(f) * w, v = Math.sin(f) * w; n.push(b.v(mx + u, my, mz + v, ...nv(Math.cos(f) + cs * 0.3, 0.45, Math.sin(f) + sn * 0.3), c1)); }
    for (let k = 0; k < 3; k++) { const j = (k + 1) % 3; b.t(p, n[k], n[j], inn); b.t(t, n[k], n[j], inn); }
  }
  // (redko: the coarser shape: on NIZKA all, on VISOKA the plants that stand off the road: the camera is always by it)
  function hvTreeGeo(kind, redko) {
    const b = new AB(), R = rng(1850 + kind), bark = [0.5, 0.44, 0.36], GA = 2.39996;
    const dalec = redko && LOD.tier > 0;   // (VISOKA, off the road: a crown of fewer, larger clumps)
    let nb = 0, list0 = 1e9;   // (the trunk's vertices come first; list0: from here on bare twigs, no leaves drawn on them)
    const deblo = (x, r, h, n, col) => { aTrunk(b, x, -0.02, 0, r, h, n, col); nb = b.P.length / 3; };
    const jedro = (x, y, z, r, sy, col) => aPuff(b, x, y, z, r, sy, col, R, 0.12, 0.3, 0.62);   // (whole: its floor is what casts the crown's shade)
    // (the trees' clumps are round; the bushes, hundreds of them in view along the wall, keep the ball of 12 corners; on NIZKA all)
    const sop = (x, y, z, r, sy, col, k) => { const c = [col[0] * k, col[1] * k, col[2] * k]; if (kind === 5) LOD.tier > 1 ? hvPuff(b, x, y, z, r, sy, c, R, 0.34, 0.56, 1.22, -0.45, hvKr0) : aPuff(b, x, y, z, r, sy, c, R, 0.34, 0.56, 1.22, -0.45); else if (redko) hvPuff(b, x, y, z, r * 1.08, sy, c, R, kind ? 0.34 : 0.2, kind ? 0.84 : 0.68, kind ? 1.1 : 1.18, -0.45, hvKr0); else hvPuff(b, x, y, z, r, sy, c, R, 0.2, 0.68, 1.18, -0.3); };
    // a crown round (cx, cy): the core, n clumps of radius r over it from its top down to the share dn of its half height
    const krona = (cx, cy, rx, ry, n, r, sy, dn, col) => {
      if (dalec) { n = Math.round(n * 0.88); r *= 1.09; }
      jedro(cx, cy, 0, rx * 0.88, ry / rx, col);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, y = 1 - t * (1 - dn), q = Math.sqrt(Math.max(0, 1 - y * y)), a = k * GA + 0.4, w = 0.84 + 0.22 * R();
        sop(cx + Math.cos(a) * q * rx * w, cy + y * ry * w, Math.sin(a) * q * rx * w, r * (0.8 + 0.4 * R()), sy, col, (0.94 + 0.12 * R()) * (1 - 0.14 * t)); }
    };
    if (kind === 0) {
      const col = [0.325, 0.405, 0.285], pr = (y) => y < 0.4 ? 0.052 + y * 0.085 : 0.086 - (y - 0.4) * (y - 0.4) * 0.2;
      deblo(0, 0.022, 0.3, 5, bark);
      for (const y of [0.25, 0.5, 0.74]) jedro(0, y, 0, pr(y) * 0.92, 2.6, col);
      for (let k = 0, m = dalec ? 8 : 13; k < m; k++) { const y = 0.13 + k / (m - 1) * 0.77, q = pr(y) * (dalec ? 1.12 : 1), a = k * GA; sop(Math.cos(a) * q * 0.27, y, Math.sin(a) * q * 0.27, q * (0.76 + 0.1 * R()), 2.7, col, 0.95 + 0.09 * R()); }
    } else if (kind === 1) {
      deblo(0, 0.035, 0.6, 5, bark);
      krona(0, 0.6, 0.33, 0.255, 14, 0.18, 0.86, -0.5, [0.345, 0.422, 0.295]);
    } else if (kind === 2) {
      deblo(0, 0.06, 0.62, 6, [0.46, 0.4, 0.33]);
      krona(0, 0.59, 0.35, 0.28, 16, 0.18, 0.84, -0.5, [0.308, 0.375, 0.268]);
    } else if (kind === 3) {
      // a rounded, uneven mound of feathery clumps, a few thin shoots over it, some with a rosy tip
      const nk = redko ? 4 : 9, ns = redko ? 0 : 9; jedro(0, 0.3, 0, 0.27, 1.1, [0.3, 0.335, 0.27]);
      for (let k = 0; k < nk; k++) { const q = Math.sqrt((k + 0.2) / nk), a = k * GA + 0.3, s = 0.9 + 0.2 * R(), w = 0.86 + 0.28 * R(); hvPuff(b, Math.cos(a) * q * 0.33 * w, 0.68 - 0.44 * q * q + 0.1 * R(), Math.sin(a) * q * 0.33 * w, (redko ? 0.27 : 0.19) * (0.85 + 0.35 * R()), 1.1, [0.35 * s, 0.4 * s, 0.335 * s], R, 0.3, 0.66, 1.16, -0.45, hvKr0); }
      list0 = b.P.length / 3;
      for (let k = 0; k < ns; k++) { const q = Math.sqrt((k + 0.5) / ns), s = 0.94 + 0.2 * R(), c = [0.36 * s, 0.41 * s, 0.34 * s]; hvVeja(b, 0, 0, k * GA + 1, q * (0.36 + 0.14 * R()), 1.06 - 0.46 * q * q - 0.14 * R(), 0.022, 0.62 + 0.12 * q, [0.4, 0.335, 0.27], c, k % 3 === 1 ? [0.6, 0.51, 0.47] : [c[0] * 1.14, c[1] * 1.11, c[2] * 1.08]); }
    } else if (kind === 4) {
      deblo(0.04, 0.034, 0.56, 5, [0.42, 0.36, 0.3]);
      krona(0.02, 0.6, 0.32, 0.24, 12, 0.16, 0.85, -0.5, [0.405, 0.465, 0.415]);
    } else if (kind === 6) {
      const nk = redko ? 3 : 6, ns = redko ? 2 : 9;   // (a low cushion of small clumps, short twigs out of it)
      for (let k = 0; k < nk; k++) { const q = Math.sqrt((k + 0.15) / nk), a = k * GA + 0.8, s = 0.9 + 0.22 * R(); hvPuff(b, Math.cos(a) * q * 0.3, 0.42 - 0.26 * q * q + 0.08 * R(), Math.sin(a) * q * 0.3, (redko ? 0.265 : 0.2) * (0.8 + 0.4 * R()), 1.5, [0.395 * s, 0.42 * s, 0.355 * s], R, 0.34, 0.64, 1.14, -0.45, hvKr0); }
      list0 = b.P.length / 3;
      for (let k = 0; k < ns; k++) { const q = Math.sqrt((k + 0.5) / ns), s = 0.92 + 0.22 * R(); hvVeja(b, 0, 0, k * GA, q * (0.32 + 0.2 * R()), 0.92 - 0.46 * q * q - 0.2 * R(), 0.024, 0.55 + 0.1 * q, [0.4, 0.38, 0.305], [0.415 * s, 0.44 * s, 0.38 * s], [0.525 * s, 0.53 * s, 0.465 * s]); }
    } else {
      const col = [0.33, 0.405, 0.27]; jedro(0, 0.42, 0, 0.4, 1.1, col);
      for (let k = 0; k < 4; k++) { const a = k * GA + 0.7; sop(Math.cos(a) * 0.2, 0.62 + 0.08 * R(), Math.sin(a) * 0.2, 0.26, 1, col, 0.92 + 0.2 * R()); }
    }
    const geo = b.geometry(), P = geo.attributes.position.array, N = geo.attributes.normal.array, n = P.length / 3, A = new Float32Array(n * 4), [kx, ky, kr, kh] = KR[kind], w = kind === 1 || kind === 2 || kind === 4 ? 0.8 : 0.62;   // (w: the round crowns are lit as one body, their clumps only show a little)
    for (let i = 0; i < n; i++) {
      const j = i * 3; for (let e = 0; e < 3; e++) A[i * 4 + e] = N[j + e];
      if (i < nb) continue;
      A[i * 4 + 3] = i >= list0 || redko && kind === 5 && LOD.tier < 2 ? 0 : b.rob && b.rob.get(i) || 1;   // (0: no leaves, 0.55 to 1: how full of them)
      const ex = (P[j] - kx) / (kr * kr), ey = (P[j + 1] - ky) / (kh * kh), ez = P[j + 2] / (kr * kr), q = w / (Math.hypot(ex, ey, ez) || 1);
      const x = N[j] * (1 - w) + ex * q, y = N[j + 1] * (1 - w) + ey * q, z = N[j + 2] * (1 - w) + ez * q, l = Math.hypot(x, y, z) || 1; N[j] = x / l; N[j + 1] = y / l; N[j + 2] = z / l;
    }
    // the light in the crown: the lower clumps stand in the shade of the upper ones, the top in the sun (with the leaves' own light and dark: hvL)
    const C = geo.attributes.color.array, st = geo.attributes.color.itemSize;
    for (let i = nb; i < n; i++) { const t = clamp(((P[i * 3 + 1] - ky) / kh + 1) / 2, 0, 1), k = 0.62 + 0.54 * sstep(0.05, 0.9, t); C[i * st] *= k * (0.97 + 0.07 * t); C[i * st + 1] *= k; C[i * st + 2] *= k * (1.08 - 0.14 * t); }
    geo.setAttribute('hvL', new THREE.BufferAttribute(A, 4)); return geo;
  }
  /* the plants in winter, without leaves: trunk, limbs, branches and twigs grown out of each kind's own crown (hvTreeGeo, KR), thin flat sticks
     lit as a part of the whole crown. st 0: SREDNJA and VISOKA, 1: NIZKA, 2: the shape that casts the shadow, without the twigs. The twigs are drawn
     thicker than they grow (2 to 5 cm), or they would not be seen from a car at all */
  const GOLO = [[[0.52, 0.5, 0.45], [0.46, 0.43, 0.37], [0.5, 0.45, 0.37]], [[0.4, 0.36, 0.31], [0.43, 0.38, 0.325], [0.47, 0.415, 0.35]], [[0.35, 0.32, 0.285], [0.37, 0.335, 0.295], [0.41, 0.365, 0.315]], [[0.33, 0.24, 0.205], [0.43, 0.3, 0.255], [0.51, 0.38, 0.33]],
    [[0.33, 0.28, 0.245], [0.38, 0.32, 0.28], [0.48, 0.43, 0.385]], [[0.38, 0.32, 0.26], [0.38, 0.32, 0.26], [0.45, 0.385, 0.31]], [[0.32, 0.27, 0.19], [0.38, 0.32, 0.225], [0.44, 0.375, 0.27]]];   // (by kind: the trunk, the limbs, the twigs)
  function hvGolo(kind, st) {
    const p = [], n = [], c = [], ix = [], R = rng(1950 + kind), GA = 2.39996, [cD, cV, cT] = GOLO[kind], rt = kind === 6 ? 0.018 : kind === 3 || kind === 5 ? 0.008 : (st ? 0.005 : 0.0034) * (kind ? 1 : 0.75); let C = [0, 0.5];
    const nor = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const palica = (T, s, c0, c1) => {   // a bent stick through T, [[x, y, z, r], ...], to its tip, the last one; s: its sides (2: flat, drawn from both sides)
      const m = T.length - 1, up = Math.abs(nor(T[m][0] - T[0][0], T[m][1] - T[0][1], T[m][2] - T[0][2])[1]) > 0.85; let o0 = -1;
      for (let i = 0; i <= m; i++) {
        const P = T[i], A = T[Math.max(0, i - 1)], B = T[Math.min(m, i + 1)], u = nor(B[0] - A[0], B[1] - A[1], B[2] - A[2]), o = p.length / 3, N = nor(P[0] - C[0], P[1] - C[1] + 0.25, P[2]), col = c0.map((e, q) => e + (c1[q] - e) * i / m);
        if (i === m) { p.push(P[0], P[1], P[2]); n.push(...N); c.push(...col); for (let k = 0; k < s; k++) ix.push(o0 + k, o0 + (k + 1) % s, o); break; }
        const a = up ? nor(-u[1], u[0], 0) : nor(u[2], 0, -u[0]), b = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]];
        for (let k = 0; k < s; k++) { const t = k / s * TAU + 0.4, cs = Math.cos(t), sn = Math.sin(t), q = [a[0] * cs + b[0] * sn, a[1] * cs + b[1] * sn, a[2] * cs + b[2] * sn]; p.push(P[0] + q[0] * P[3], P[1] + q[1] * P[3], P[2] + q[2] * P[3]); n.push(...(s > 2 ? q : N)); c.push(...col); }
        if (o0 >= 0) for (let k = 0; k < s; k++) { const e = o0 + k, f = o0 + (k + 1) % s; ix.push(e, f, o + k, f, o + (k + 1) % s, o + k); }
        o0 = o;
      }
    };
    const vejica = (P, D, l) => palica([[...P, rt], [P[0] + D[0] * l, P[1] + D[1] * l, P[2] + D[2] * l, 0]], 2, cV, cT);
    const krosnja = (cx, cy, kr, kh, r, x0) => {   // a round crown: limbs from a low fork out to its reach, forking on the way
      C = [cx, cy]; const yf = cy - kh * 0.86, L = st ? 5 : 7, B = st ? 3 : 4, V = st ? 4 : 6;
      palica([[x0, -0.02, 0, r * 1.2], [x0 * 0.7 + 0.004, yf * 0.55, 0.005, r * 0.88], [cx * 0.5, yf + 0.02, 0, r * 0.72], [cx, yf + 0.1, 0, 0]], st ? 4 : 6, cD, cD);
      for (let i = 0; i < L; i++) {
        const th = 0.25 + 1.5 * (i + 0.3) / L, a = i * GA + 0.5 * R(), w = 0.84 + 0.14 * R(), F = [cx * 0.5, yf - 0.03 * R(), 0], E = [cx + Math.sin(th) * Math.cos(a) * kr * w, cy + Math.cos(th) * kh * w, Math.sin(th) * Math.sin(a) * kr * w];
        const K = [F[0] + (E[0] - F[0]) * 0.4, F[1] + (E[1] - F[1]) * 0.55 + 0.07, F[2] + (E[2] - F[2]) * 0.4], at = (f) => [0, 1, 2].map(e => (1 - f) * (1 - f) * F[e] + 2 * f * (1 - f) * K[e] + f * f * E[e]);
        palica([[...F, r * 0.52], [...at(0.34), r * 0.33], [...at(0.7), r * 0.18], [...E, 0]], st ? 3 : 4, cD, cV);
        for (let j = 0; j < B; j++) {
          const f = 0.3 + 0.62 * (j + 0.6 * R()) / B, P = at(f), s = j % 2 ? 1 : -1, O = nor(P[0] - cx, 0.3 * (P[1] - cy) + 0.12, P[2]), D = nor(O[0] * 0.75 - s * O[2] * 0.8 + 0.3 * (R() - 0.5), O[1] + 0.35 + 0.3 * R(), O[2] * 0.75 + s * O[0] * 0.8 + 0.3 * (R() - 0.5)); let l = kr * (0.62 - 0.26 * f) * (0.85 + 0.3 * R());
          for (let u = 0; u < 3; u++) if (Math.hypot((P[0] + D[0] * l - cx) / kr, (P[1] + D[1] * l - cy) / kh, (P[2] + D[2] * l) / kr) > 1) l *= 0.8;   // (within the crown)
          const Q = (g) => [P[0] + D[0] * l * g, P[1] + (D[1] * g + 0.12 * g * g) * l, P[2] + D[2] * l * g];
          palica(st ? [[...P, r * 0.17], [...Q(1), 0]] : [[...P, r * 0.17], [...Q(0.5), r * 0.1], [...Q(1), 0]], 2, cV, cT);
          if (st < 2) for (let v = 0; v < V; v++) { const g = 0.22 + 0.78 * (v + 0.5) / V; vejica(Q(g), nor(D[0] + 1.5 * (R() - 0.5), D[1] + 0.25 + 1.2 * (R() - 0.5), D[2] + 1.5 * (R() - 0.5)), kr * (0.4 - 0.14 * g) * (0.7 + 0.6 * R())); }
        }
      }
    };
    if (kind === 1) krosnja(0, 0.6, 0.42, 0.34, 0.026, 0); else if (kind === 2) krosnja(0, 0.6, 0.44, 0.36, 0.034, 0); else if (kind === 4) krosnja(0.02, 0.6, 0.4, 0.31, 0.025, 0.04);
    else if (kind === 0) {   // the poplar: one trunk to the top, its branches close along it
      palica([[0, -0.02, 0, 0.022], [0.003, 0.34, 0, 0.015], [0, 0.68, 0.003, 0.008], [0, 0.97, 0, 0]], st ? 4 : 5, cD, cV);
      for (let i = 0, L = st ? 14 : 26; i < L; i++) {
        const f = (i + 0.5) / L, y = 0.1 + 0.74 * f, a = i * GA, cs = Math.cos(a), sn = Math.sin(a), h = (0.27 - 0.15 * f) * (0.85 + 0.3 * R()), q = 0.075 - 0.035 * f, P = (g) => [cs * q * Math.sqrt(g), y + h * g, sn * q * Math.sqrt(g)];
        palica([[0, y, 0, 0.007 - 0.003 * f], [...P(0.45), 0.0045 - 0.002 * f], [...P(1), 0]], st ? 2 : 3, cV, cT);
        if (st < 2) for (let v = 0, V = st ? 1 : 3; v < V; v++) { const g = 0.35 + 0.5 * (v + R()) / V, b = a + 2.4 * (R() - 0.5); vejica(P(g), nor(Math.cos(b) * 0.35, 1, Math.sin(b) * 0.35), h * (0.42 + 0.2 * R())); }
      }
    } else if (kind === 6) {   // the camel thorn: dry stems fanning out of one root
      C = [0, 0.1];
      for (let i = 0, L = st ? 7 : 11; i < L; i++) {
        const q = Math.sqrt((i + 0.5) / L), a = i * GA, ro = 0.44 * q * (0.85 + 0.3 * R()), h = 0.86 - 0.42 * q * q - 0.15 * R(), E = [Math.cos(a) * ro, h, Math.sin(a) * ro];
        palica([[0, -0.02, 0, 0.022], [...E, 0]], 2, cD, cV);
        if (st < 2) for (let v = 0, V = st ? 1 : 2; v < V; v++) { const g = 0.45 + 0.3 * v + 0.1 * R(), b = a + (v ? 1 : -1) * (0.7 + 0.6 * R()); vejica([E[0] * g, E[1] * g, E[2] * g], nor(Math.cos(b) * 0.7, 0.8, Math.sin(b) * 0.7), 0.3 + 0.12 * R()); }
      }
    } else {   // the tamarisk (and the hedge): many stems from the ground, the outer ones hanging out
      C = [0, 0.3];
      for (let i = 0, L = st ? 8 : 14; i < L; i++) {
        const q = Math.sqrt((i + 0.4) / L), a = i * GA + 0.6 * R(), cs = Math.cos(a), sn = Math.sin(a), ro = q * (0.34 + 0.12 * R()), h = (1.04 - 0.5 * q * q) * (0.82 + 0.18 * R()), P = (g) => [cs * (0.04 + ro * g * g), h * g * (1.15 - 0.15 * g), sn * (0.04 + ro * g * g)];
        palica([[...P(0), 0.012], [...P(0.5), 0.008], [...P(1), 0]], 2, cD, cV);
        if (st < 2) for (let v = 0, V = st ? 1 : 3; v < V; v++) { const g = 0.4 + 0.5 * (v + R()) / V, b = a + 2.6 * (R() - 0.5); vejica(P(g), nor(Math.cos(b) * 0.7, 1, Math.sin(b) * 0.7), 0.22 * (0.7 + 0.5 * R())); }
      }
    }
    const A = { position: new THREE.Float32BufferAttribute(p, 3), normal: new THREE.Float32BufferAttribute(n, 3), color: new THREE.Float32BufferAttribute(c, 3), hvL: new THREE.BufferAttribute(new Uint8Array(p.length / 3 * 4), 4) }; A.color.noSeason = true;   // (hvL 0: bark, no leaf picture)
    return { A, ix: new THREE.Uint16BufferAttribute(ix, 1) };
  }
  function hvGrid(C, dx, dz) {   // the plants of an IChunks in chunks on a grid moved by (dx, dz) metres: the same plants, other groups
    const M = new Map();
    for (const L of C.map.values()) for (let q = 0; q < L.length; q += 9) {
      const key = Math.floor((L[q] + dx) / C.size) + ',' + Math.floor((L[q + 2] + dz) / C.size);
      let t = M.get(key); if (!t) M.set(key, t = []);
      for (let j = 0; j < 9; j++) t.push(L[q + j]);
    }
    C.map = M;
  }
  /* the leaves over the clumps (256 px = 3.2 m, tileable): R how light, G how warm each leaf is; the gaps between the twigs dark. hvMean: R's mean */
  function hvLeafTex() {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1870), veje = hvLat(1871, 9, 9), M = 5200;   // (a leaf 6 to 13 cm long, as the elm's and the mulberry's)
    x.fillStyle = 'rgb(44,128,0)'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < M; k++) {
      const px = r() * S, py = r() * S, a = r() * TAU, l = 2.5 + r() * 2.7, w = l * (0.44 + r() * 0.24), v = k / M, up = veje(px / S, py / S);
      const lum = 46 + 196 * v * (0.46 + 0.54 * sstep(0.24, 0.64, up)) * (0.68 + r() * 0.54), g = 70 + r() * 120;
      x.fillStyle = 'rgb(' + Math.min(255, lum | 0) + ',' + (g | 0) + ',0)';
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = px + ox, Y = py + oy; if (X < -11 || X > S + 11 || Y < -11 || Y > S + 11) continue; x.beginPath(); x.ellipse(X, Y, l, w, a, 0, TAU); x.fill(); }
    }
    const d = x.getImageData(0, 0, S, S).data; let m = 0; for (let k = 0; k < d.length; k += 4) m += d[k];
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.hvMean = m / (S * S * 255); return t;
  }
  // the trees' material: they sway with the wind, the leaves lie over the clumps from three sides (by the place in the world), and where a
  // clump turns away from the eye only the leaves that stick out are left, so its edge is a crown's and not a ball's
  // (redko, the plants of the coarser shape: the leaves read once, from the side the clump faces most. 1: no ragged edge: discard costs a phone its early
  // depth test; 2, on VISOKA: as the full shape a second read, f times as dense: tufts of leaves in place of single ones, which run into one at 15 m and
  // more: they break the clump's edge and its lower end, or the crown would show the corners of its balls, and give it its light and dark places)
  function hvTreeMat(t, W, redko, f) {
    const nizka = redko === 1;
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.FrontSide });   // (the clumps have no floor: with their far sides, three's own choice, only crescents of them would fall on the ground)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = W; sh.uniforms.hvT = { value: t }; sh.uniforms.hvF = { value: f || 0.31 };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; attribute vec4 hvL; varying vec4 hvP; varying vec3 hvN; ' + (nizka ? '' : 'varying vec3 hvV;')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nmat4 hvM = modelMatrix * instanceMatrix; float wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nmat4 hvM = modelMatrix; float wPh = 0.0;\n#endif\n' +
        'hvP = vec4( ( hvM * vec4( position, 1.0 ) ).xyz, hvL.w ); hvN = mat3( hvM ) * hvL.xyz;\n' +
        (nizka ? '' : 'hvV = -vec3( dot( viewMatrix[0].xyz, viewMatrix[3].xyz ), dot( viewMatrix[1].xyz, viewMatrix[3].xyz ), dot( viewMatrix[2].xyz, viewMatrix[3].xyz ) ) - hvP.xyz;\n') +   // (to the camera: three r128 sets cameraPosition for no Lambert material)
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D hvT; varying vec4 hvP; varying vec3 hvN;' + (nizka ? '' : ' varying vec3 hvV; uniform float hvF;'))
        .replace('#include <color_fragment>', `#include <color_fragment>
	if ( hvP.w > 0.5 ) {
		${nizka ? 'vec3 lw = abs( hvN ), lp' : 'vec3 ln = normalize( hvN ), lw = ln * ln, lp'} = hvP.xyz / 3.2;
		vec2 lq = lw.y > max( lw.x, lw.z ) ? lp.xz : lw.x > lw.z ? lp.zy : lp.xy, lf = ${redko ? 'texture2D( hvT, lq ).rg' : 'texture2D( hvT, lp.zy ).rg * lw.x + texture2D( hvT, lp.xz ).rg * lw.y + texture2D( hvT, lp.xy ).rg * lw.z'};
${nizka ? '' : `		float lg = texture2D( hvT, lq * hvF + 0.37 ).r;
		if ( mix( lf.x, lg, 0.75 ) < 0.98 - 1.6 * min( abs( dot( ln, normalize( hvV ) ) )${redko ? ' - 0.08' : ''}, ( hvP.w - 0.55 ) * 3.1 ) ) discard;
		lf.x = max( 0.0, mix( ${t.hvMean.toFixed(4)}, mix( lf.x, lg, 0.55 ), 1.4 ) );`}
		diffuseColor.rgb *= ( 0.14 + 1.72 * lf.x ) / ${(0.14 + 1.72 * t.hvMean).toFixed(4)} * mix( vec3( 0.93, 1.0, 1.04 ), vec3( 1.07, 1.0, 0.92 ), lf.y );
	}`);
    };
    m.customProgramCacheKey = () => 'hvTree' + (redko || 0);
    return m;
  }
  // dried mud's polygons, tileable: how far (in cells) a place is from the nearest crack between two of the n x n cells, and that cell's own shade
  function hvPolig(seed, n) {
    const r = rng(seed), X = Float32Array.from({ length: n * n }, () => 0.12 + 0.76 * r()), Y = Float32Array.from({ length: n * n }, () => 0.12 + 0.76 * r()), K = Float32Array.from({ length: n * n }, () => r()), o = [0, 0];
    return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let d1 = 9, d2 = 9, ax = 0, ay = 0, bx = 0, by = 0, c = 0;
      for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = ((j + q + n) % n) * n + (i + p + n) % n, dx = i + p + X[k] - x, dy = j + q + Y[k] - y, d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; bx = ax; by = ay; d1 = d; ax = dx; ay = dy; c = K[k]; } else if (d < d2) { d2 = d; bx = dx; by = dy; } }
      const l = Math.hypot(bx - ax, by - ay) || 1; o[0] = ((bx * bx + by * by) - (ax * ax + ay * ay)) / (2 * l); o[1] = c; return o; };
  }
  // chopped straw in the clay plaster: short strokes any way round, wrapped at the tile's edges (n of them, l0..l1 px long)
  function hvSlama(S, seed, n, l0, l1) {
    const A = new Float32Array(S * S), r = rng(seed);
    for (let k = 0; k < n; k++) { const a = r() * TAU, l = l0 + r() * (l1 - l0), x = r() * S, y = r() * S, w = (r() < 0.68 ? 1 : -0.8) * (0.5 + 0.5 * r()), cs = Math.cos(a), sn = Math.sin(a);
      for (let q = 0; q < l; q++) A[((Math.floor(y + sn * q) + S) % S) * S + (Math.floor(x + cs * q) + S) % S] = w; }
    return A;
  }
  /* the ground under the vertex colours (512 px = 14 m, tileable): silt with hardly a stone in it, the salt's pale crust in patches, crumbs
     (the soil of Khorezm: docs/proge/hiva.md); in the low places, where water stood, the dried crust has cracked into polygons with raised, salt-white rims. Near to neutral, the colour is the ground's own (P.colFn); hvMean: its mean, for what has to match */
  // (the silt is grey-brown, a light sierozem; the track's light is warm and would make it yellow sand, so its colours are set cooler by this much)
  const HV_GLINA = 'vec3( 0.95, 0.97, 1.02 )', HV_TLA = [0.915, 0.955, 1.03];
  function hvGroundTex(mokra) {   // (mokra: wet, the same ground without the cracks and their rims)
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1851), img = x.createImageData(S, S), d = img.data, M = [0, 0, 0];
    const big = hvLat(1852, 4, 4), mid = hvLat(1853, 19, 19), fine = hvLat(1854, 83, 83), sol = hvLat(1855, 7, 7), luza = hvLat(1856, 5, 5), pol = hvPolig(1857, 34);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const o = (j * S + i) * 4, u = i / S, v = j / S, m = mid(u, v), f = fine(u, v), s = sstep(0.55, 0.78, sol(u, v) * 0.72 + m * 0.28) * (0.5 + 0.5 * f);
      const lz = sstep(0.47, 0.62, luza(u, v) * 0.8 + m * 0.2), p = pol((u + (m - 0.5) * 0.012 + 1) % 1, (v + (f - 0.5) * 0.005 + 1) % 1), raz = lz * (mokra ? (p[1] - 0.5) * 0.03 - 0.03 * sstep(0.09, 0.022, p[0]) : (p[1] - 0.5) * 0.07 + 0.075 * sstep(0.2, 0.09, p[0]) - 0.38 * sstep(0.09, 0.022, p[0]) * (0.55 + 0.45 * m));   // (raz: the polygons' shades, their rims, the cracks)
      const k = 0.8 + (big(u, v) - 0.5) * 0.13 + (m - 0.5) * 0.15 + (f - 0.5) * 0.17 + (r() - 0.5) * 0.1 + s * 0.13 + 0.008 + raz;
      d[o] = Math.min(255, 226 * k); d[o + 1] = Math.min(255, (218 + 4 * s) * k); d[o + 2] = Math.min(255, (205 + 17 * s) * k); d[o + 3] = 255;
      M[0] += d[o]; M[1] += d[o + 1]; M[2] += d[o + 2]; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1500; k++) {   // (crumbs and small clods, a lit side and a dark one)
      const px = r() * S, py = r() * S, w = 1 + r() * 1.6, g = 96 + r() * 50;
      x.fillStyle = `rgba(${g + 10},${g + 2},${g - 12},0.34)`; x.fillRect(px, py, w, w); x.fillStyle = 'rgba(238,228,210,0.3)'; x.fillRect(px - 1, py - 1, w, 1); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.hvMean = M.map(v => v / (S * S * 255)); return t;
  }

  // the ground in the rain (w 0..1): wet clay is darker (the material's colour, over the season's), it swells and its cracks close (the picture without them)
  function hvMokra(m, suha, mokra) {
    const osn = m.color.clone(), zad = m.color.clone(), U = m.userData; U.c0 = m.color.clone(); U.map0 = suha;   // (c0, map0: what the seasons start from)
    HV_ZID.value = 0;
    return (w) => {
      HV_ZID.value = w; if (!m.color.equals(zad)) osn.copy(m.color);   // (a season has coloured it anew)
      zad.copy(m.color.copy(osn).multiplyScalar(1 - 0.17 * w));
      const t = w > 0.5 ? mokra : suha; if (m.map !== t && (m.map === suha || m.map === mokra)) m.map = t;   // (under snow its own picture stays)
    };
  }

  // the broad crowns' coarse shadow (IChunks' loAll: eight faces, on the ground a square) made round: two uneven rings of seven, 24 faces
  function hvSenca(root, od) {
    const nove = new Map();
    for (let k = od; k < root.children.length; k++) {
      const o = root.children[k], P = o.isInstancedMesh && o.castShadow && !o.visible && o.geometry.attributes.position; if (!P) continue;
      let n = nove.get(P);
      if (!n) {
        let cx = P.getX(0), cz = P.getZ(0), y1 = P.getY(0), y0 = P.getY(1), r = (P.getX(2) - cx) / 1.2;
        if (P.count !== 6) {   // (the oleaster's, too grey for World's octahedron: the reach of its merged copy, without the trunk)
          const b = new THREE.Box3().setFromBufferAttribute(P); cx = (b.min.x + b.max.x) / 2; cz = (b.min.z + b.max.z) / 2; r = (b.max.x - b.min.x + b.max.z - b.min.z) / 4; y1 = b.max.y; y0 = b.min.y + 0.3 * (y1 - b.min.y);
        }
        const h = y1 - y0, p = [cx, y1, cz, cx, y0, cz], ix = [];
        for (let q = 0; q < 2; q++) for (let i = 0; i < 7; i++) { const a = (i + q * 0.5) / 7 * TAU, w = r * (q ? 0.8 : 1) * (0.92 + 0.2 * crH(i, q, 31)); p.push(cx + Math.cos(a) * w, y0 + h * (q ? 0.74 : 0.3), cz + Math.sin(a) * w); }
        for (let i = 0; i < 7; i++) { const a = 2 + i, b = 2 + (i + 1) % 7, c = a + 7, d = b + 7; ix.push(1, a, b, a, c, b, b, c, d, 0, d, c); }
        nove.set(P, n = [new THREE.Float32BufferAttribute(p, 3), new THREE.Uint16BufferAttribute(ix, 1)]);
      }
      o.geometry.setAttribute('position', n[0]); o.geometry.setIndex(n[1]);
    }
  }

  /* the barriers' concrete (16 m of four pieces x 1.2 m; near to white, the colour is the barrier's own): the joints between the pieces, the
     dust thrown up on the foot, streaks run down from the top, scrapes along the middle, chipped corners */
  function hvBarTex() {
    const W = 1024, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H), d = img.data, r = rng(1890);
    const big = hvLat(1891, 14, 3), fine = hvLat(1892, 180, 24), run = hvLat(1893, 150, 2), foot = hvLat(1894, 40, 1), tone = [0.97, 0.9, 1, 0.93];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const u = i / W, v = j / H, h = (1 - v) * 1.2, k = Math.floor(u * 4), o = (j * W + i) * 4, m = Math.min(u * 4 - k, k + 1 - u * 4) * 4;   // (h: metres over the ground, m: metres from the joint)
      const chip = h > 0.6 ? 0.03 * fine(u, v) : 0, jt = 1 - sstep(0.02 + chip, 0.07 + chip, m), dirt = sstep(0.16 + 0.4 * foot(u, 0), 0, h);
      let q = tone[k] * (0.95 + (big(u, v) - 0.5) * 0.12 + (fine(u, v) - 0.5) * 0.1 + (r() - 0.5) * 0.05) - sstep(0.62, 0.9, run(u, v)) * 0.17 * sstep(0.1, 0.5, h);
      q *= (1 - 0.62 * jt) * (1 - 0.36 * dirt);
      d[o] = 255 * clamp(q, 0, 1); d[o + 1] = 255 * clamp(q * (1 - 0.05 * dirt), 0, 1); d[o + 2] = 255 * clamp(q * (1 - 0.16 * dirt), 0, 1); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 900; k++) { const g = 1 + r() * 1.1; x.fillStyle = `rgba(70,66,60,${0.16 + r() * 0.3})`; x.fillRect(r() * W, H * 0.33 + r() * H * 0.6, g * 0.8, g); }   // (the air bubbles of the cast face)
    for (let k = 0; k < 9; k++) { const px = r() * W, py = H * (1 - (0.35 + r() * 0.3) / 1.2), l = 30 + r() * 90; for (let q = 0; q < 3; q++) { x.fillStyle = `rgba(52,50,50,${0.12 + r() * 0.2})`; x.fillRect(px + r() * 20, py + q * 2.2, l * (0.5 + r() * 0.5), 1 + r()); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t;
  }

  // the silt's frayed edge (128 px = 2.8 m, tileable): a noise that hvMelMat lays against the strip's own opacity
  function hvMelTex() {
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data;
    const a = hvLat(1881, 5, 5), b = hvLat(1882, 14, 14), e = hvLat(1883, 37, 37);
    for (let k = 0; k < S * S; k++) { const u = (k % S) / S, v = Math.floor(k / S) / S; d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = 255 * clamp(0.5 + (a(u, v) - 0.5) * 0.7 + (b(u, v) - 0.5) * 0.65 + (e(u, v) - 0.5) * 0.4, 0, 1); d[k * 4 + 3] = 255; }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  // the soft shades by themselves (SREDNJA, VISOKA): almost black, so neither the sun nor its shadow is worked out for them
  function hvSenMat() {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor = vec4( vColor.rgb * 0.75, vColor.a - 2.0 );\n#ifdef HV_SNEG\nvColor.a *= 0.55;\n#endif'); };   // (in winter: bare trees, a low pale sun)
    m.customProgramCacheKey = () => 'hvSen'; return m;
  }
  function hvMelMat(map, n) {
    if (LOD.tier === 0) {   // (NIZKA: no texture, the ground's mean colour; the strip and the shades fade out evenly)
      const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); m.color.setRGB(...map.hvMean);
      m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef HV_SNEG\nif ( vColor.a > 1.5 ) vColor.a = ( vColor.a - 2.0 ) * 0.34; else vColor.rgb = vec3( ' + [0.42, 0.42, 0.43].map((c, i) => (c / map.hvMean[i]).toFixed(3)).join(', ') + ' );\n#else\nif ( vColor.a > 1.5 ) vColor.a -= 2.0;\n#endif'); };   // (winter: slush)
      m.customProgramCacheKey = () => 'hvMelLo'; return m;
    }
    const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (sh) => { sh.uniforms.hvN = { value: n };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D hvN;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat hvS = texture2D( hvN, vUv * 5.0 ).r - 0.5;\n#ifdef HV_SNEG\nif ( diffuseColor.a > 1.5 ) diffuseColor.a = 2.0 + ( diffuseColor.a - 2.0 ) * 0.34;\nelse diffuseColor.rgb = mix( diffuseColor.rgb * 0.16 + vec3( 0.3, 0.3, 0.305 ), vec3( 0.82, 0.855, 0.91 ), smoothstep( -0.2, 0.22, hvS * 0.5 + texture2D( hvN, vUv * 1.7 + 0.3 ).r - 0.5 ) );\n#endif\ndiffuseColor.a = diffuseColor.a > 1.5 ? ( diffuseColor.a - 2.0 ) * ( 1.0 + hvS * 0.7 ) : smoothstep( 0.33, 0.7, diffuseColor.a + hvS * 0.64 );'); };   // (an opacity of 2 and more: a soft shade on the ground, SENCE below)
    m.customProgramCacheKey = () => 'hvMel';
    return m;
  }
  /* ---- the look of the city wall, its towers and gates (assets/landmarks/hiva.glb has plain colours and no uv: js/znamenitost.js): sun-dried
     brick of 40 x 40 x 10 cm under clay plaster on the walls, bare fired brick on the gates (the sources: docs/proge/hiva.md). One tile of
     6.4 m holds three patterns by channel: R the clay (its rows, the courses where the plaster is thin, rain streaks), G the fired brick,
     B the trodden tops. The streaks, the patches and the joints are ours (a generic clay wall and brick wall), no picture is copied. ---- */
  /* ---- winter. Khiva's is dry and cold: the snow is thin, not there every year and melts or blows away again (the sources: docs/proge/hiva.md). So
     broken patches on the bare clay, more of it on the flat tops and in a narrow drift at the foot of the walls, slush beside the asphalt; while
     it snows it covers all. The materials draw it themselves (the define HV_SNEG: a program of its own, no other season carries any of it) over
     their colours of the summer, which the season's own paint leaves alone (noSeason). One world's: on, k (how much is covered, against a noise
     whose values are all equally frequent: 0.62 some 70 %), t (that noise: R wide, G small patches, B the small ones' relief in a low sun), p the
     grey verge of js/world-prehod.js ---- */
  const hvZimaNov = () => ({ on: false, k: { value: 0.62 }, t: { value: null }, p: null });
  const HV_SNEG = 'vec3( 0.9, 0.955, 1.05 )', HV_SNEGN = 'vec3( 0.705, 0.73, 0.795 )';
  function hvSnegTex() {
    const S = 256, n = S * S, a = hvLat(1901, 6, 6), b = hvLat(1902, 17, 17), c = hvLat(1903, 45, 45), e = hvLat(1904, 110, 110), A = new Float32Array(n), B = new Float32Array(n), d = new Uint8Array(n * 4);
    for (let k = 0; k < n; k++) { const u = (k % S) / S, v = Math.floor(k / S) / S, w = c(u, v); A[k] = a(u, v) * 0.6 + b(u, v) * 0.3 + w * 0.1; B[k] = b(v, u) * 0.35 + w * 0.4 + e(u, v) * 0.25; }
    const rang = (X, q) => {   // (each value turned into its rank, 0..255)
      const M = 4095, H = new Float64Array(M + 1), f = (x) => Math.round(clamp(x, 0, 1) * M); for (let k = 0; k < n; k++) H[f(X[k])]++;
      let s = 0; for (let k = 0; k <= M; k++) { s += H[k]; H[k] = 255 * s / n; } for (let k = 0; k < n; k++) d[k * 4 + q] = H[f(X[k])];
    };
    rang(A, 0); rang(B, 1);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const gx = B[j * S + (i + 1) % S] - B[j * S + (i + S - 1) % S], gz = B[((j + 1) % S) * S + i] - B[((j + S - 1) % S) * S + i], o = (j * S + i) * 4;
      d[o + 2] = 255 * clamp(0.5 - 2.5 * (gx * 0.87 - gz * 0.5), 0, 1); d[o + 3] = 255;
    }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  // the ground under the tiles' own colours, in winter with the snow (NIZKA: one read)
  function hvTlaMat(map, ZI) {
    const m = new THREE.MeshLambertMaterial({ map, vertexColors: true }), nizka = LOD.tier === 0;
    m.customProgramCacheKey = () => nizka ? 'hvTlaLo' : 'hvTla';
    m.onBeforeCompile = (sh) => {
      sh.uniforms.hvZT = ZI.t; sh.uniforms.hvZ = ZI.k;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#ifdef HV_SNEG\nvarying vec3 hvG;\n#endif')
        .replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef HV_SNEG\nhvG = vec3( ( modelMatrix * vec4( transformed, 1.0 ) ).xz, objectNormal.y );\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#ifdef HV_SNEG\nuniform sampler2D hvZT; uniform float hvZ; varying vec3 hvG;\n#endif')
        .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
	#ifdef HV_SNEG
	{
		vec3 za = texture2D( hvZT, hvG.xy * ${nizka ? '0.055' : '0.045'} ).rgb, zb = ${nizka ? 'za' : 'texture2D( hvZT, hvG.xy * 0.31 + 0.37 ).rgb'};
		float zk = hvZ - 0.62 * za.r - 0.38 * zb.g + 0.13 * sin( hvG.x * 0.037 + 1.9 * sin( hvG.y * 0.029 ) ) - 0.9 * ( 1.0 - smoothstep( 0.35, 0.8, hvG.z ) );   // (here more of it, there less)
		float zs = 0.3 * smoothstep( -0.3, 0.0, zk ) + 0.7 * smoothstep( -0.07, 0.07, zk );   // (thin towards its edge)
		diffuseColor.rgb = mix( mix( vec3( dot( diffuseColor.rgb, vec3( 0.34 ) ) ), diffuseColor.rgb, 0.68 ) * 0.66, mix( ${nizka ? HV_SNEGN : HV_SNEG} * 0.8, ${nizka ? HV_SNEGN : HV_SNEG}, 0.45 * za.b + 0.55 * zb.b ), zs );   // (between the patches: bare, damp; after the verge's own dust, which js/world-prehod.js puts before alphamap_fragment)
	}
	#endif`);
    };
    return m;
  }
  // the dust along the asphalt, on the ground and on the road's rim: js/world-prehod.js warms the land's colour to dry earth, which beside this
  // grey silt is a pinkish band. Here it is the same silt, only paler (where that file's text is no longer the same, its own dust stays)
  function hvPrah(root) {
    const L = new Set(); root.traverse((o) => { const m = o.material; if (m && !Array.isArray(m) && (m.userData.prehod || (m.userData.ceU && m.userData.ceU.uPrN))) L.add(m); });
    L.forEach((m) => {
      const prev = m.onBeforeCompile, kf = m.customProgramCacheKey, k0 = kf === THREE.Material.prototype.customProgramCacheKey ? prev.toString() : null;
      m.onBeforeCompile = function (s, r) { prev.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('vec3 prPrah(vec3 c) {', 'vec3 prPrah(vec3 c) { return c * vec3( 1.1, 1.09, 1.06 ); }\n  vec3 prPrahSk(vec3 c) {'); };
      m.customProgramCacheKey = function () { return 'hvPr|' + (k0 === null ? kf.call(this) : k0); }; m.needsUpdate = true;
    });
  }
  // the side roads in winter: trodden snow, worn through along the wheel tracks (from 5.2 m of width on a pair to each side). hvO: metres
  // from the strip's middle, its half width (World.cesta.stranske: five vertices a row, 8 m of u). hoja: a pavement, trodden without tracks
  function hvStranMat(m, ZI, hoja) {
    const nizka = LOD.tier === 0;
    m.customProgramCacheKey = () => (hoja ? 'hvHoja' : 'hvStran') + (nizka ? 'Lo' : '');
    m.onBeforeCompile = (sh) => {
      sh.uniforms.hvZT = ZI.t; sh.uniforms.hvZ = ZI.k;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#ifdef HV_SNEG\n' + (hoja ? '' : 'attribute vec2 hvO; ') + 'varying vec4 hvG;\n#endif')
        .replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef HV_SNEG\nhvG = vec4( ( modelMatrix * vec4( transformed, 1.0 ) ).xz, ' + (hoja ? 'vec2( 0.0 )' : 'hvO') + ' );\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#ifdef HV_SNEG\nuniform sampler2D hvZT; uniform float hvZ; varying vec4 hvG;\n#endif')
        .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
	#ifdef HV_SNEG
	{
		vec3 za = texture2D( hvZT, hvG.xy * 0.045 ).rgb, zb = ${nizka ? 'za' : 'texture2D( hvZT, hvG.xy * 0.31 + 0.37 ).rgb'};
		float zn = 0.62 * za.r + 0.38 * zb.g;${hoja ? `
		float zs = smoothstep( -0.16, 0.16, hvZ - 0.05 - zn );` : `
		float zo = hvG.w > 2.6 ? abs( abs( hvG.z ) - 0.5 * hvG.w ) : abs( hvG.z );
		float zs = smoothstep( -0.14, 0.14, hvZ + 0.06 - zn - 0.52 * ( 1.0 - smoothstep( 0.14, 0.5, abs( zo - 0.78 ) ) ) );`}
		diffuseColor.rgb = mix( mix( vec3( dot( diffuseColor.rgb, vec3( 0.34 ) ) ), diffuseColor.rgb, 0.55 ) * 0.56, ${nizka ? HV_SNEGN : HV_SNEG} * ( 0.72 + 0.2 * zb.b ), zs );
	}
	#endif`);
    };
    return m;
  }
  const hvStranO = (g) => {
    const U = g.attributes.uv, n = U.count, A = new Float32Array(n * 2);
    for (let k = 0; k + 4 < n; k += 5) { const a = U.getX(k), b = U.getX(k + 4); for (let j = 0; j < 5; j++) { A[(k + j) * 2] = (U.getX(k + j) - (a + b) / 2) * 8; A[(k + j) * 2 + 1] = Math.abs(b - a) * 4; } }
    g.setAttribute('hvO', new THREE.BufferAttribute(A, 2));
  };
  const HV_TILE = 6.4;
  function hvLat(seed, nx, ny) {   // value noise on a lattice that wraps (u, v 0..1 across the tile): long or tall spots by nx : ny
    const r = rng(seed), A = Float32Array.from({ length: nx * ny }, () => r());
    return (u, v) => { const X = u * nx, Y = v * ny, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
      const i0 = i % nx, i1 = (i + 1) % nx, j0 = (j % ny) * nx, j1 = ((j + 1) % ny) * nx;
      return (A[j0 + i0] * (1 - a) + A[j0 + i1] * a) * (1 - b) + (A[j1 + i0] * (1 - a) + A[j1 + i1] * a) * b; };
  }
  function hvWallTex() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(1860);
    const big = hvLat(1861, 5, 5), mid = hvLat(1862, 17, 17), fine = hvLat(1863, 64, 64), bare = hvLat(1864, 6, 5), run = hvLat(1865, 46, 3), wob = hvLat(1866, 12, 12), row = hvLat(1867, 6, 8), krpa = hvLat(1868, 7, 6), poka = hvPolig(1869, 11), slama = hvSlama(S, 1859, 5200, 2, 5.5), ZB = Float32Array.from({ length: 16 * 64 }, () => r());
    const NB = 24, NC = 96, tone = Float32Array.from({ length: NB * NC }, () => r());   // (the fired bricks: 27 cm long, 6.7 cm a course with its joint)
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const o = (j * S + i) * 4, u = i / S, v = j / S;
      // the clay: rows ~0.8 m high (the lifts of the rammed clay), each a shade of its own, a soft joint between them
      const rv = v * 8 + (wob(u, v) - 0.5) * 0.22, rf = rv - Math.floor(rv), rj = Math.max(0, 1 - Math.min(rf, 1 - rf) / 0.055);
      const th = sstep(0.55, 0.8, bare(u, v)), cf = v * 64 - Math.floor(v * 64);   // (the plaster worn thin: the 10 cm courses show)
      let m = 0.9 + (big(u, v) - 0.5) * 0.2 + (mid(u, v) - 0.5) * 0.13 + (fine(u, v) - 0.5) * 0.08 + (row(u, v) - 0.5) * 0.09 + (r() - 0.5) * 0.05;
      // (where it is thin the bricks themselves, 40 x 10 cm; the patches laid on since, their edge a step; the shrinkage cracks; the straw)
      const zj = Math.floor(v * 64), zx = u * 16 + (zj % 2) * 0.5, zf = zx - Math.floor(zx), kp = sstep(0.6, 0.625, krpa(u, v) + (fine(u, v) - 0.5) * 0.06), pk = poka((u + (mid(u, v) - 0.5) * 0.03 + 1) % 1, (v + (mid(v, u) - 0.5) * 0.03 + 1) % 1)[0], sl = slama[j * S + i];
      m -= rj * 0.1 * (1 - kp) + th * (1 - kp) * (0.05 + (cf < 0.17 || zf < 0.045 ? 0.17 : (ZB[zj * 16 + Math.floor(zx) % 16] - 0.5) * 0.12)) + sstep(0.62, 0.95, run(u, v)) * 0.13;
      m += kp * 0.055 - 0.12 * sstep(0.028, 0.008, pk) * (1 - th) * sstep(0.35, 0.6, big(v, u)) + sl * 0.085 * (1 - th);
      // the fired brick, half a brick over in every other course
      const cy = v * NC, cj = Math.floor(cy), bx = u * NB + (cj % 2) * 0.5, bi = Math.floor(bx) % NB, fy = cy - cj, fx = bx - Math.floor(bx);
      const jt = Math.min(1, Math.max(0, (0.2 - fy) / 0.12, (0.07 - fx) / 0.04));
      const b = 0.93 + (tone[cj * NB + bi] - 0.5) * 0.17 - (tone[cj * NB + bi] > 0.94 ? 0.12 : 0) + (big(u, v) - 0.5) * 0.1 + (mid(u, v) - 0.5) * 0.07 + (r() - 0.5) * 0.04 - jt * 0.13;
      // the trodden clay of the flat roofs: nearly even, its few pale and dark places bent out of the lattice they are drawn on
      const wu = u + 1 + (wob(u, v) - 0.5) * 0.16, wv = v + 1 + (wob(v, u) - 0.5) * 0.16;
      const t = 0.93 + (big(wu, wv) - 0.5) * 0.15 + (mid(wu, wv) - 0.5) * 0.06 + (fine(u, v) - 0.5) * 0.06 + (r() - 0.5) * 0.05 + sl * 0.035 + 0.045 * sstep(0.6, 0.625, krpa(v, u) + (fine(u, v) - 0.5) * 0.06) - 0.09 * sstep(0.028, 0.008, pk);
      d[o] = 255 * clamp(m, 0, 1); d[o + 1] = 255 * clamp(b, 0, 1); d[o + 2] = 255 * clamp(t, 0, 1); d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const HV_ZID = { value: 0 };   // (the rain on the walls, 0..1: hvMokra)
  function hvWallMat(t, ZI) {   // the pattern laid from the four sides and from above by the place in the world (no uv; the rows run level round a tower)
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }), nizka = LOD.tier === 0;   // (NIZKA: one read, from the side the face looks to; the damp foot even, no salt)
    m.customProgramCacheKey = () => nizka ? 'hvWallLo' : 'hvWall';
    m.onBeforeCompile = (sh) => {
      sh.uniforms.hvT = { value: t }; sh.uniforms.hvR = HV_ZID; sh.uniforms.hvZT = ZI.t; sh.uniforms.hvZ = ZI.k;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 hvA; varying vec3 hvP; varying vec3 hvN; varying vec2 hvK;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n\thvP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz / ' + HV_TILE.toFixed(1) + '; hvN = objectNormal; hvK = hvA;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D hvT; uniform float hvR; varying vec3 hvP; varying vec3 hvN; varying vec2 hvK;\n#ifdef HV_SNEG\nuniform sampler2D hvZT; uniform float hvZ;\n#endif')
        .replace('#include <map_fragment>', nizka ? `{
		vec3 hw = abs( hvN ); bool hu = hw.y > max( hw.x, hw.z );
		vec3 hs = texture2D( hvT, hu ? hvP.xz : hw.x > hw.z ? hvP.zy : hvP.xy ).rgb;
		float hp = hu ? 0.88 + 1.7 * ( hs.b - 0.93 ) : hvK.y < 0.5 ? hs.r : hvK.y < 1.5 ? hs.g : mix( 1.0, hs.g, 0.35 );
		diffuseColor.rgb *= hu ? hp : hp * ( 1.0 - 0.2 * smoothstep( 1.3, 0.0, hvK.x ) );
		if ( hvK.y < 0.5 ) diffuseColor.rgb *= ${HV_GLINA};
		if ( ! hu && hvK.x < 1.2 && hvK.y < 1.5 ) diffuseColor.rgb *= mix( vec3( 0.72, 0.7, 0.68 ), vec3( 1.0 ), smoothstep( 0.35, 1.1, hvK.x ) );
	}` : `{
		vec3 hw = hvN * hvN; hw *= hw; hw /= max( hw.x + hw.y + hw.z, 1e-4 );
		bool hu = hw.y > 0.5; vec2 hq = hw.x > hw.z ? hvP.zy : hvP.xy;
		float h2 = texture2D( hvT, 0.31 * vec2( 0.83 * hvP.x + 0.56 * hvP.z, 0.83 * hvP.z - 0.56 * hvP.x ) ).b;   // (the roofs: a second time turned and three times as large, so that the tile does not repeat on a wide one; read on the walls too, unused there: inside the condition the read's mip level is undefined)
		vec3 hx = texture2D( hvT, hu ? hvP.xz : hq ).rgb; float hy = hu ? 0.5 * ( hx.b + h2 ) : 0.93;
		if ( hu ) hy = 0.88 + 2.4 * ( hy - 0.93 );   // (its cracks and mended places, seen from the chase camera)
		vec2 hs = hu ? vec2( hy ) : mix( hx.rg, vec2( hy ), hw.y );
		float hp = hvK.y < 0.5 ? hs.x : hvK.y < 1.5 ? hs.y : mix( 1.0, hs.y, 0.35 );
		diffuseColor.rgb *= hp * ( 1.0 - 0.2 * smoothstep( 1.3, 0.0, hvK.x ) * ( 1.0 - hw.y ) );
		if ( hvK.y < 0.5 ) diffuseColor.rgb *= ${HV_GLINA};
		if ( hvK.x < 2.0 && hvK.y < 1.5 && hw.y < 0.5 ) {   // (the damp the salty ground draws up a wall: a dark foot with a ragged edge, along it a pale line of salt)
			float hd = hvK.x - 0.62 - 5.0 * ( hx.b - 0.93 );
			diffuseColor.rgb *= mix( vec3( 0.7, 0.68, 0.66 ), vec3( 1.0 ), smoothstep( -0.16, 0.12, hd ) ) + 0.13 * smoothstep( 0.02, 0.12, hd ) * smoothstep( 0.36, 0.12, hd );
		}
	}`)   // the upright faces out of the sun: the light the pale, bare ground throws back at them (in the rain there is no sun on it: none, and the wet clay is darker)
        // (in winter the season's light has the brighter ground in it already, as brown as the summer's: from snow it comes back blue-white)
        .replace('reflectedLight.indirectDiffuse += vIndirectFront;', `
	#ifdef HV_SNEG
		reflectedLight.indirectDiffuse += vIndirectFront * mix( vec3( 1.0 ), vec3( 1.4, 1.58, 1.95 ), 1.0 - abs( normalize( hvN ).y ) );
	#else
		reflectedLight.indirectDiffuse += vIndirectFront * ( 1.0 - 0.14 * hvR ) * ( 1.0 + 0.8 * ( 1.0 - hvR ) * ( 1.0 - abs( normalize( hvN ).y ) ) );
	#endif`)
        // the snow: on the flat tops, and blown up against the foot of the walls
        .replace('#include <color_fragment>', `#include <color_fragment>
	#ifdef HV_SNEG
	{
		vec2 zq = hvN.y > 0.5 ? hvP.xz : vec2( hvP.x + hvP.z, hvP.y );
		vec3 za = texture2D( hvZT, zq * 0.42 ).rgb, zb = ${nizka ? 'za' : 'texture2D( hvZT, zq * 1.9 + 0.37 ).rgb'};
		float zn = 0.6 * za.r + 0.4 * zb.g, zu = smoothstep( 0.5, 0.75, hvN.y );
		float zt = zu * smoothstep( -0.08, 0.08, hvZ + 0.16 - zn ), zf = ( 1.0 - zu ) * ( 1.0 - smoothstep( -0.05, 0.05, hvK.x - 0.5 * zn + 0.08 ) );
		diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( dot( diffuseColor.rgb, vec3( 0.34 ) ) ), diffuseColor.rgb, 0.6 ) * 0.68, zu );   // (between its patches the clay is damp)
		diffuseColor.rgb = mix( diffuseColor.rgb, ${nizka ? HV_SNEGN : HV_SNEG} * ( ${nizka ? '0.76' : '0.86'} + 0.16 * zb.b ), max( zt, zf ) );
	}
	#endif`);
    };
    return m;
  }
  // the model once it is in: its near level drawn in cells of ~75 m, on NIZKA 200 m (fewer draw calls) (only the stretch of the wall in view, not all 2.2 km of it) with the look
  // above; the whole mesh stays the level (its positions are what tests/browser/znamenitost-asfalt.test.mjs reads), only itself undrawn
  function hvWallLook(lod, mat, n1, nasH) {
    const near = lod && lod.levels && lod.levels[0] && lod.levels[0].object, g = near && near.geometry; if (!g || !g.index || !g.attributes.color) return 0;
    const P = g.attributes.position, C = g.attributes.color, n = P.count, A = new Float32Array(n * 2), ox = lod.position.x, oz = lod.position.z;
    for (let i = 0; i < n; i++) {
      const x = P.getX(i) + ox, z = P.getZ(i) + oz, r = C.getX(i), gr = C.getY(i), b = C.getZ(i);
      const clay = r > gr && gr > b && r > 0.75, brick = !clay && r > gr && gr > b && r > 0.5;   // (tools/znamenitost/hiva.py: mud, mud_top; brick; the rest glazed tile, dark openings)
      A[i * 2] = P.getY(i) - nrGround(x, z) - nasH(x, z); A[i * 2 + 1] = clay ? 0 : brick ? 1 : 2;
      if (clay || brick) { const k = 0.93 + n1(x, z) * 0.14; C.setXYZ(i, r * k, gr * k, b * k * (0.97 + n1(z, x) * 0.06)); }   // (stretches repaired at other times: a shade apart)
    }
    C.noSeason = true; C.needsUpdate = true;   // (the model comes after the season has painted the world: its colours are never the season's)
    const hA = new THREE.BufferAttribute(A, 2), cells = new Map(), ix = g.index.array, CE = LOD.tier > 0 ? 220 : 600;   // (CE: three times the cell's side)
    for (let k = 0; k < ix.length; k += 3) {
      const a = ix[k], b = ix[k + 1], c = ix[k + 2], key = Math.floor((P.getX(a) + P.getX(b) + P.getX(c)) / CE) + ',' + Math.floor((P.getZ(a) + P.getZ(b) + P.getZ(c)) / CE);
      let L = cells.get(key); if (!L) cells.set(key, L = []); L.push(a, b, c);
    }
    for (const L of cells.values()) {
      const q = new THREE.BufferGeometry(), bb = new THREE.Box3(), v = new THREE.Vector3(), sp = new THREE.Sphere(); let r2 = 0;
      for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
      q.setAttribute('hvA', hA); q.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(L) : Uint16Array.from(L), 1));
      for (const i of L) bb.expandByPoint(v.set(P.getX(i), P.getY(i), P.getZ(i)));
      bb.getCenter(sp.center); for (const i of L) r2 = Math.max(r2, sp.center.distanceToSquared(v.set(P.getX(i), P.getY(i), P.getZ(i)))); sp.radius = Math.sqrt(r2); q.boundingSphere = sp;
      const o = new THREE.Mesh(q, mat); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; near.add(o);
    }
    near.material = new THREE.MeshBasicMaterial({ visible: false });   // (the loader's own material is shared by all landmarks: never changed)
    return cells.size;
  }

  function buildHiva(scene, tex, opts) {
    const R = rng(1850), N = T.N, ds = T.ds, sStart = T.startS, def = T.def, L = T.len, LD = HV_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { t.anisotropy = 1; out.ownTex.push(t); return t; };   // (the ground fills half the picture: its texture is read once a pixel, no anisotropic filter)
    const dS = (s) => ((s - sStart) % L + L) % L, sAt = (d) => ((sStart + d) % L + L) % L;   // (a closed lap: the distances wrap)
    const wrapI = (i) => ((i % N) + N) % N;
    nrPrep();
    const P = API.NR, G = P.G;
    if (API.hvPad) P.pad = API.hvPad(P);   // (realizem 15: the ground under the pond, js/world-realizem15-hiva.js)
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const ZI = hvZimaNov(), hvM = hvWallMat(ownTex(hvWallTex()), ZI), zimM = [hvM], hise = new Chunks(LOD.tier > 0 ? 140 : 250, true);   // (clay and brick: the city wall, the houses and the low walls; hise's uv: the height over the ground, the kind as hvWallMat's hvA)
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => { i = wrapI(i); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
    const W1 = [1, 1, 1];
    // what keeps the trees and the blocks off (the buildings, the walls, the minarets, the crowds, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    if (API.hvFree) for (const [x, z, r] of API.hvFree()) exclPush(x, z, r);   // (realizem 15: no trees on the water, the parking, the shelters)

    // ---- the walls of the old town (LD.cwall: OSM's city_wall lines, [height, [x, z, ...]]): their segments hashed for the distance to them ----
    const WS = [], WH = 32, whash = new Map();
    // (most are closed outlines of the wall's footprint, ~7 m thick: each segment knows its outward side, sd; the open lines have both, 0)
    for (const [hgt, fl] of LD.cwall || []) {
      const n = fl.length / 2, closed = n > 3 && Math.hypot(fl[0] - fl[fl.length - 2], fl[1] - fl[fl.length - 1]) < 0.5;
      let ar = 0; if (closed) for (let k = 0; k + 3 < fl.length; k += 2) ar += fl[k] * fl[k + 3] - fl[k + 2] * fl[k + 1];
      const sd = !closed ? 0 : ar > 0 ? -1 : 1;
      for (let k = 0; k + 3 < fl.length; k += 2) WS.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3], (hgt || 9) - 1.1, sd]);   // (OSM: height=9 on five of the wall's areas, up to the merlons' tips; the wall under them 1.1 m lower, as the model)
    }
    WS.forEach((e, n) => { const x0 = Math.floor((Math.min(e[0], e[2]) - 20) / WH), x1 = Math.floor((Math.max(e[0], e[2]) + 20) / WH), z0 = Math.floor((Math.min(e[1], e[3]) - 20) / WH), z1 = Math.floor((Math.max(e[1], e[3]) + 20) / WH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; let Lc = whash.get(k); if (!Lc) whash.set(k, Lc = []); Lc.push(n); } });
    const wallD = (x, z) => { const Lc = whash.get(Math.floor(x / WH) + ',' + Math.floor(z / WH)); if (!Lc) return 1e9; let bd = 1e9;
      for (const n of Lc) { const [ax, az, bx, bz] = WS[n], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); }
      return bd; };
    let WC = [0, 0];
    if (WS.length) { let sx = 0, sz = 0; for (const e of WS) { sx += e[0] + e[2]; sz += e[1] + e[3]; } WC = [sx / WS.length / 2, sz / WS.length / 2]; }
    const TOW = LD.towers || [], GATES = LD.gates || [];
    const nearLandmark = (x, z, m) => wallD(x, z) < m || MINARETS.some(([mx, mz, , r]) => Math.hypot(x - mx, z - mz) < r + m) ||
      GATES.some(([, fl]) => { for (let k = 0; k < fl.length; k += 2) if (Math.hypot(x - fl[k], z - fl[k + 1]) < m + 3) return true; return false; });

    // the ground's colours (the dry autumn of the Khorezm oasis): pale loess dust, the dry grass of the verges in patches, the green of the
    // irrigated gardens and the trees' canopy farther out, the leaf litter under the crowns near the road, the trodden earth of the town
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3);
      let r = 0.92 + (m - 0.5) * 0.13, g = 0.865 + (m - 0.5) * 0.12 + (q - 0.5) * 0.03, b = 0.75 + (m - 0.5) * 0.1 + (q - 0.5) * 0.06;   // (light grey-brown silt)
      const gr = sstep(0.5, 0.85, P.n2(x, z)) * 0.55; r = lerp(r, 0.73, gr); g = lerp(g, 0.72, gr); b = lerp(b, 0.54, gr);   // (dry grass)
      r = lerp(r, 0.57, sc * 0.6); g = lerp(g, 0.61, sc * 0.6); b = lerp(b, 0.42, sc * 0.6);   // (the gardens)
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.37 + m * 0.06, can * 0.85); g = lerp(g, 0.44 + m * 0.05, can * 0.85); b = lerp(b, 0.28, can * 0.85);
      r = lerp(r, 0.6, cv * 0.8); g = lerp(g, 0.545, cv * 0.8); b = lerp(b, 0.44, cv * 0.8);
      const k = 0.96 + (q - 0.5) * 0.1; r = lerp(r, 0.88 * k, se * 0.5); g = lerp(g, 0.81 * k, se * 0.5); b = lerp(b, 0.69 * k, se * 0.5);
      // (the salt: most of the topsoil here is strongly saline; where the water dried out of it, a pale bloom lies on the silt, not in the gardens nor under the trees)
      const sol = sstep(0.57, 0.8, P.n2(x + 611, z - 347) * 0.62 + P.n4(x - 205, z + 118) * 0.38) * (1 - sc) * (1 - can) * (1 - cv) * (1 - 0.7 * gr); r = lerp(r, 0.97, sol * 0.6); g = lerp(g, 0.94, sol * 0.6); b = lerp(b, 0.87, sol * 0.6);
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.8, t); g = lerp(g, 0.76, t); b = lerp(b, 0.68, t); }
      o[0] = r * HV_TLA[0]; o[1] = g * HV_TLA[1]; o[2] = b * HV_TLA[2]; return o; };
    const gTex = ownTex(hvGroundTex()), gMat = hvTlaMat(gTex, ZI), VG = [0.79, 0.75, 0.665].map((v, k) => v * HV_TLA[k]);   // (VG: the verge, the silt ground to dust and mixed with the asphalt's crumbs)
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines and the centre line by the country's rules
       (World.cesta's crte), the markings across the road where OpenStreetMap has them (World.cesta's precne); the chequered line at the start ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null, CL = CZ ? CZ.at : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    if (CL) for (const [a, b] of XM.brez) for (let i = Math.ceil(a / ds); i <= Math.floor(b / ds); i++) CL[wrapI(i)] = 0;
    for (const q of XM.kosi) { const c = Math.floor(wrapI(Math.floor(Math.min(q[0], q[1]) / ds)) / RC); if (!xk.has(c)) xk.set(c, []); xk.get(c).push(q); }
    const PtS = (s, o, y) => { const f = (((s % L) + L) % L) / ds, i0 = Math.floor(f) % N, t = f - Math.floor(f), a = Pt(i0, o, y), b = Pt((i0 + 1) % N, o, y); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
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

    /* ---- the side roads for the look (World.cesta's stranske, def.stranske from OpenStreetMap: docs/realizem/paket-e.md): measured here,
       before the road and the barriers, whose edge lines and concrete leave the mouths open; the strips (over the verges) and the posts
       across the openings are built with the terrain. Nothing of the track's model changes: the invisible barrier stays on its line. No
       paint at the mouths (barva: false): the country's rules for it are not in World.cesta's table ---- */
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a, i = ((a % N) + N) % N; if (t < 1e-4) return Pt(i, o, y); const p = Pt(i, o, y), q = Pt((i + 1) % N, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    const wF = (f) => { const a = Math.floor(f), i = ((a % N) + N) % N; return lerp(T.wAt(i), T.wAt((i + 1) % N), f - a); };
    const barF = (f, side) => { const a = Math.floor(f), i = ((a % N) + N) % N, j = (i + 1) % N; return side > 0 ? lerp(T.br[i], T.br[j], f - a) : lerp(T.bl[i], T.bl[j], f - a); };
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, barva: false, dovoz: [1.32, 1.29, 1.24] }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const naStranski = (x, z, m) => { if (SC) for (const k of SC.krogi) { const r = k[2] + m; if ((x - k[0]) * (x - k[0]) + (z - k[1]) * (z - k[1]) < r * r) return true; } return false; };
    if (SC) { for (const k of SC.krogi) exclPush(k[0], k[1], k[2]); out.cestaRob = SC.ustja.slice(); out.stranske = SC.n; lMat.userData.crte = 1; }
    // the surface by OpenStreetMap (API.hvSurf, js/world-realizem15-hiva.js): 0 asphalt, 1 paving stones, 2 unpaved; no lines along the last two.
    // For the look only: the grip and the shape of the road stay as they were
    const surf = (i) => (API.hvSurf ? API.hvSurf(wrapI(i) * ds) : 0), pMat = new THREE.MeshLambertMaterial({ map: tex.paving, vertexColors: true }), sMat = [aMat, pMat, gMat], sTile = [tileL, 5, 14];
    if (CL) for (let i = 0; i < N; i++) if (surf(i)) CL[i] = 0;
    out.wearBare = (s) => !!surf(Math.round(s / ds));   // (no asphalt patches or sealed cracks on the paving stones and the unpaved stretch: js/world.js, roadWear)
    const shadeS = (k, i, o, w) => {
      if (!k) return shade(i, o, w);
      const q = Pt(i, o, 0), e = Math.abs(o) / w;
      if (k === 1) { const v = 0.8 + crH(Math.floor(i / 6), Math.round(o), 41) * 0.05 + (P.n4(q[0], q[2]) - 0.5) * 0.1 - 0.06 * sstep(0.8, 1, e); return [v, v * 0.98, v * 0.95]; }
      const v = 0.8 + (P.n3(q[0], q[2]) - 0.5) * 0.16 - 0.1 * Math.exp(-((e - 0.45) * (e - 0.45)) / 0.02); return [v * 0.98, v * 0.88, v * 0.74];   // (two wheel tracks trodden into the earth)
    };
    API.hvClash = (x, z, m) => naStranski(x, z, m) || nearLandmark(x, z, m);   // (for hvDraw: the side roads, the city wall, the gates)
    API.hvVerge = (n) => T.hy[n.i] + vergeAt(n.i, n.lat < 0 ? -1 : 1, Math.abs(n.lat));   // (the verge's height at a place as nrNear gives it: the footways over it)
    for (let c0 = 0; c0 < N; c0 += RC) {
      const grs = [null, null, null], gl = new RB(); let pr = -1, pl = -1, pc = 0, ps = -1;
      for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
        const i = ii % N, w = T.wAt(i), k = ii === c0 + RC || ii === N ? ps : surf(i), offs = k === 2 ? [-w, -w * 0.72, -w * 0.45, -w * 0.18, w * 0.18, w * 0.45, w * 0.72, w] : [-w, -w / 2, 0, w / 2, w];
        const row = (s, of) => { const gr = grs[s] || (grs[s] = new RB(true)); return gr.row(of.map(o => Pt(i, o, 0.02)), of.map(o => shadeS(s, i, o, w)), of.map(o => [(o + w) / sTile[s], ii * ds / sTile[s]])); };
        if (ps >= 0) { const n = ps === 2 ? 7 : 4, of = ps === k ? offs : ps === 2 ? [-w, -w * 0.72, -w * 0.45, -w * 0.18, w * 0.18, w * 0.45, w * 0.72, w] : [-w, -w / 2, 0, w / 2, w], r = row(ps, of); grs[ps].link(pr, r, 0, n); pr = r; }
        if (ps !== k) pr = row(k, offs);   // (where the surface changes the row is laid twice)
        ps = k;
        const cl = CL ? CL[i] : 0;
        if (cl) { const l = gl.row([Pt(i, -0.08, 0.034), Pt(i, 0.08, 0.034)], [wx, wx]); if (pl >= 0 && pc) gl.link(pl, l, 0, 1); pl = l; } pc = cl;   // (the centre line, on the rows it runs over)
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N))) {   // (the edge lines, open at the side roads' mouths)
        let p = -1, pf = 0;
        for (const f of run) { const w = wF(f), l = gl.row(si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)], [wx, wx]); if (p >= 0 && !surf(Math.floor((f + pf) / 2))) gl.link(p, l, 0, 1); p = l; pf = f; }
      }
      for (const q of xk.get(c0 / RC) || []) layX(gl, q);
      grs.forEach((gr, k) => { if (gr) addM(gr, sMat[k]); }); addM(gl, lMat);
    }
    {   // the chequered line: the start and the finish of each lap
      const gq = new GB(true), HYp = (p) => T.hy[p[3]];
      const w = T.wAt(T.idx(sStart)), uM = Math.round(w * 2 / 0.8) / 16;
      const a = atSf(sAt(-0.8), -w), b = atSf(sAt(-0.8), w), c = atSf(sAt(0.8), w), d = atSf(sAt(0.8), -w);
      gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br) drawn as the town's low concrete barriers; by the start white walls with a catch fence and the
       crowd behind it (a closed lap: no barriers across the road) ---- */
    const startArea = (i) => { const d = dS(i * ds); return d < 140 || d > L - 120; };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 concrete, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ map: ownTex(hvBarTex()), vertexColors: true, side: THREE.DoubleSide });
    const conc = [0.84, 0.82, 0.78], concD = [0.64, 0.62, 0.58], concT = [0.9, 0.88, 0.84], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    const wallRow = (gr, f, side, k) => {   // (f: a station, fractional at a side road's mouth)
      const i = ((Math.floor(f) % N) + N) % N, bar = barF(f, side), o = side * (bar + 0.1), o2 = side * (bar + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(i >> 3, side, 71) * 0.1;
      const c0 = k === 1 ? whD : concD.map(v => v * tone), c1 = k === 1 ? wh : conc.map(v => v * tone), c2 = k === 0 ? concT : wh;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [c0, c1, c2, c2], u = f * ds / 16, uv = [[u, 0], [u, (h - 0.08) / 1.2], [u, h / 1.2], [u, h / 1.2 + 0.03]];   // (the picture's bottom at the wall's foot, half a metre in the ground: stretched to it below)
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); uv.reverse(); }
      return gr.row(p, c, uv);
    };
    // On the inside of a bend tighter than the barrier's distance its line folds back over itself in a loop (~216, ~542 and ~2778 m, right):
    // the stations of the loop are left out, so the drawn barrier goes straight on where the line crosses itself. The invisible barrier is
    // the nearest station's (Core), so it never ran along the loop
    const zanka = [new Uint8Array(N), new Uint8Array(N)];
    for (const si of [0, 1]) {
      const sd = si ? 1 : -1, q = (i) => { const p = Pt(((i % N) + N) % N, sd * (barF(i, sd) + 0.1), 0); return [p[0], p[2]]; }, cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      for (let i = 0; i < N; i++) {
        const a = q(i), b = q(i + 1);
        for (let j = i + 20; j > i + 1; j--) { const c = q(j), d = q(j + 1); if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) { for (let k = i + 1; k <= j; k++) zanka[si][k % N] = 1; i = j; break; } }
      }
    }
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB(true);
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N))) {   // (open at the side roads' mouths)
        let prev = -1, pk = -1;
        for (const f of run) {
          if (zanka[side > 0 ? 1 : 0][((Math.floor(f) % N) + N) % N]) continue;
          const k = kindAt(((Math.floor(f) % N) + N) % N);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, f, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
    out.barKind = () => 1;   // (Render: what stands on the barrier line: a concrete wall all the way along on both sides, kindAt's 0 the low barrier and 1 the white wall)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(128);
    {   // the catch fence along the white walls by the start
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = -110; d <= 140; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15);
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the spectators' context ---- */
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    if (SC) for (const k of SC.krogi) CR.avoid(k[0], k[1], k[2]);   // (nobody stands on a side road)
    let nBld = 0, nStone = 0;

    /* ---- the landmark, the simple one (one mesh) until the model of assets/landmarks/hiva.glb has loaded (World.znamenitost), all after
       OpenStreetMap (tools/hiva/obzidje.py): the walls of the old town along the outlines of their footprints (battered mud brick, the
       rounded battlements on the outer edges), the round towers at OSM's defensive towers, the four gates as blocks in their footprints with
       a parapet, the two minarets (the short wide one banded in green and blue tiles, the tall slender one in bands of brick and tile with its
       lantern) ---- */
    if (WS.length) {
      const gF = new GB(), mud = [0.8, 0.66, 0.48], mudD = [0.7, 0.56, 0.4], mudT = [0.86, 0.73, 0.55];
      const gH = (x, z) => nrGround(x, z);
      for (const [ax, az, bx, bz, hgt, os] of WS) {
        const len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const ang = Math.atan2(bz - az, bx - ax), ux = -(bz - az) / len, uz = (bx - ax) / len;
        // (the boxes stand across OSM's outline of the wall; by the road (its east side, s ~2040–2170) the outline is ~1 m off the asphalt, so
        // there the box stands wholly on the side away from the road, as the model's walls do: tests/browser/znamenitost-asfalt.test.mjs)
        const hits = (sd) => [0, 0.5, 1].some(t => { const n = nrNear(ax + (bx - ax) * t + ux * sd * 4.4, az + (bz - az) * t + uz * sd * 4.4); return n.i >= 0 && n.d < T.wAt(n.i) + 0.6; });
        const hp = hits(1), hm = hits(-1); if (hp && hm) continue;
        const sh = hp ? -3.8 : hm ? 3.8 : 0, mx = (ax + bx) / 2 + ux * sh, mz = (az + bz) / 2 + uz * sh, y0 = Math.min(gH(ax, az), gH(bx, bz), gH(mx, mz)) - 1;
        box(gF, mx, y0, mz, len + 1.2, hgt * 0.55 + 1, 7.5, ang, mudD, mud, true);   // (the battered foot)
        box(gF, mx, y0, mz, len + 0.8, hgt + 1, 5, ang, mud, mudT, true);
        const n = Math.max(1, Math.round(len / 2.6)), ca = Math.cos(ang), sa = Math.sin(ang);
        for (const sd of os ? [os] : [-1, 1]) for (let q = 0; q < n; q++) { const t = (q + 0.5) / n - 0.5, px = mx + ca * t * len - sa * 2.1 * sd, pz = mz + sa * t * len + ca * 2.1 * sd;
          box(gF, px, y0 + hgt + 1, pz, len / n - 0.9, 1.1, 0.7, ang, mud, mudT, true); }
      }
      // the round towers where OSM has them (tower:type=defensive), a little higher than the wall
      for (const [x, z] of TOW) { const y = gH(x, z) - 1; cyl(gF, x, y, z, 3.6, 8.5 + 1, 10, mud, mudT, 3.1); }
      // the gates: a block in each footprint (its smallest bounding rectangle), the height from OSM, a parapet round the top
      for (const [h, fl] of GATES) {
        const P2 = []; for (let k = 0; k < fl.length; k += 2) P2.push([fl[k], fl[k + 1]]);
        let best = null;
        for (let k = 0; k + 1 < P2.length; k++) {
          const a = Math.atan2(P2[k + 1][1] - P2[k][1], P2[k + 1][0] - P2[k][0]), ca = Math.cos(a), sa = Math.sin(a);
          let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
          for (const [x, z] of P2) { const u = x * ca + z * sa, v = -x * sa + z * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
          if (!best || (u1 - u0) * (v1 - v0) < best.ar) best = { ar: (u1 - u0) * (v1 - v0), a, ca, sa, u: (u0 + u1) / 2, v: (v0 + v1) / 2, Lb: u1 - u0, Wb: v1 - v0 };
        }
        if (!best) continue;
        const cx = best.u * best.ca - best.v * best.sa, cz = best.u * best.sa + best.v * best.ca;
        // (the rectangle overshoots the footprint's rounded corners: by the east gate the service lane runs ~3.5 m from it, OSM; so it
        // shrinks until its corners and edge middles stay off the asphalt, as the model's footprint does: tests/browser/znamenitost-asfalt.test.mjs)
        const onRoad = () => { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const du = a * best.Lb / 2, dv = b * best.Wb / 2, n = nrNear(cx + du * best.ca - dv * best.sa, cz + du * best.sa + dv * best.ca); if (n.i >= 0 && n.d < T.wAt(n.i) + 0.6) return true; } return false; };
        for (let k = 0; k < 12 && onRoad(); k++) { best.Lb = Math.max(2, best.Lb - 0.5); best.Wb = Math.max(2, best.Wb - 0.5); }
        let y0 = 1e9; for (const [x, z] of P2) y0 = Math.min(y0, gH(x, z)); y0 -= 1;
        box(gF, cx, y0, cz, best.Lb, h + 1, best.Wb, best.a, mud, mudT, true);
        for (const [du, dv, l, w] of [[0, best.Wb / 2 - 0.35, best.Lb, 0.7], [0, -best.Wb / 2 + 0.35, best.Lb, 0.7], [best.Lb / 2 - 0.35, 0, 0.7, best.Wb], [-best.Lb / 2 + 0.35, 0, 0.7, best.Wb]])
          box(gF, cx + du * best.ca - dv * best.sa, y0 + h + 1, cz + du * best.sa + dv * best.ca, l, 1.1, w, best.a, mud, mudT, true);
        nStone++;
      }
      // the minarets
      const tile = [[0.24, 0.6, 0.58], [0.2, 0.42, 0.66], [0.9, 0.88, 0.8], [0.7, 0.56, 0.4]];
      for (const [x, z, h, r0, kind] of MINARETS) {
        const y = gH(x, z) - 0.5, n = kind === 'short' ? 9 : 14, r1 = kind === 'short' ? r0 * 0.78 : r0 * 0.5;
        for (let k = 0; k < n; k++) {
          const t0 = k / n, t1 = (k + 1) / n, ra = lerp(r0, r1, t0), rb = lerp(r0, r1, t1);
          const c = kind === 'short' ? tile[k % 2] : (k % 3 === 2 ? tile[(k / 3 | 0) % 2] : tile[3]);
          cyl(gF, x, y + h * t0, z, ra, h / n + 0.02, 16, c, null, rb);
        }
        if (kind === 'tall') { cyl(gF, x, y + h, z, r1 * 1.5, 0.6, 16, tile[2], null, r1 * 1.5); cyl(gF, x, y + h + 0.6, z, r1 * 1.2, 3.2, 16, tile[3], null, r1 * 1.2); cone(gF, x, y + h + 3.8, z, r1 * 1.25, 2.6, 16, tile[0], tile[0], 0); }
        else { cyl(gF, x, y + h, z, r1 * 1.04, 0.5, 16, tile[2], null, r1 * 1.04); }
        exclPush(x, z, r0 + 6); nStone++;
      }
      const fm = new THREE.Mesh(gF.geometry(), matV); fm.castShadow = fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm);
      out.landmarkFallback = fm; out.marks = { Obzidje: WC.slice() };
      if (HAS_GLB && World.znamenitost) World.znamenitost.add('hiva', root, { x: WC[0], z: WC[1], fallback: fm, out, far: 700 }).then((ok) => { if (ok) hvWallLook(out.landmark, hvM, valueNoise2(1868, 26), nasH); });   // (the walls ~600 x 800 m, the road 200–630 m from their middle: the near level all the way round)
    }

    /* ---- the buildings (OSM footprints within 60 m; realizem 7): each raised in OSM's own outline (LD.bo: the non-rectangular ones; else
       its rectangle), as high as OSM gives it (height, or building:levels at 3 m + 1.5 m; LD.bld[5]), else by its kind; the flat roofs of
       the Khorezm oasis behind a low parapet, in mud brick and loess plaster. The walls, roofs and parapets in the scenery's chunks (no draw
       calls of their own); the windows (wooden frames, a mullion, a sill) and the carved wooden doors on the walls that face the road as two
       instanced shapes (IChunks) in 250 m chunks: a few draw calls ---- */
    const WALL = [[0.84, 0.72, 0.54], [0.88, 0.78, 0.62], [0.8, 0.68, 0.52], [0.92, 0.86, 0.74], [0.76, 0.64, 0.48], [0.94, 0.92, 0.86]];
    const BRICK = [[0.72, 0.56, 0.4], [0.68, 0.52, 0.37], [0.76, 0.6, 0.44]];   // (fired brick; by the kind of the building, OSM names no material: the mosques and the big ones of brick, the houses plastered with clay)
    const FRAME = [[0.62, 0.46, 0.3], [0.56, 0.4, 0.26], [0.36, 0.58, 0.68], [0.9, 0.9, 0.86], [0.42, 0.6, 0.5]];   // (the frames: bare or oiled wood, painted blue, white, green)
    const hvWinGeo = () => {   // one window in its wall (local: x along the wall, z out of it, y up; the wall's face at z = 0, the sill's top at y = 0)
      // (only the faces that can be seen: none against the wall, none inside another part; 1088 windows in the town, so each face counts)
      const g = new GB(), F = [1, 1, 1], GL = [0.24, 0.27, 0.3], SL = [0.8, 0.74, 0.64];
      const part = (x0, x1, y0, y1, z0, z1, col, faces) => { const inn = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], P = (x, y, z) => [x, y, z];
        if (faces.includes('f')) g.quadO(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), col, inn);
        for (const [f, x] of [['l', x0], ['r', x1]]) if (faces.includes(f)) g.quadO(P(x, y0, z0), P(x, y0, z1), P(x, y1, z1), P(x, y1, z0), col, inn);
        for (const [f, y] of [['b', y0], ['t', y1]]) if (faces.includes(f)) g.quadO(P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1), col, inn); };
      part(-0.38, 0.38, 0.02, 1.14, 0, 0.024, GL, 'f');   // (the glass, set back)
      for (const sx of [-0.43, 0.43]) part(sx - 0.05, sx + 0.05, 0, 1.24, 0, 0.08, F, 'flr');
      part(-0.48, 0.48, 1.14, 1.24, 0, 0.08, F, 'ftb'); part(-0.48, 0.48, 0, 0.08, 0, 0.08, F, 'ft');
      part(-0.03, 0.03, 0.06, 1.14, 0.005, 0.065, F, 'flr'); part(-0.38, 0.38, 0.76, 0.82, 0.005, 0.065, F, 'ftb');   // (the mullion and the transom: a T)
      part(-0.56, 0.56, -0.08, 0, 0, 0.14, SL, 'flrt');   // (the sill)
      const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
    };
    const hvDoorGeo = () => {   // a carved wooden double door (the yards' gates of the old Khorezm houses), its step; the wall at z = 0, the ground at y = 0
      const g = new GB(), D = [0.46, 0.32, 0.2], C = [0.6, 0.44, 0.28], P = [0.68, 0.52, 0.34], ST = [0.78, 0.72, 0.62];
      for (const sx of [-1, 1]) box(g, sx * 0.86, 0, 0.07, 0.18, 2.62, 0.14, 0, C, C, true);   // (the posts)
      box(g, 0, 2.5, 0.08, 1.9, 0.26, 0.16, 0, P);   // (the carved lintel)
      for (const sx of [-1, 1]) {
        box(g, sx * 0.39, 0, 0.03, 0.74, 2.48, 0.06, 0, D, D, true);   // (the leaves)
        for (const [y, h] of [[0.18, 0.5], [0.8, 0.82], [1.76, 0.56]]) box(g, sx * 0.39, y, 0.066, 0.52, h, 0.024, 0, P, P, true);   // (the carved panels)
      }
      box(g, 0, 0, 0.075, 0.1, 2.48, 0.09, 0, C, C, true);   // (the carved middle post)
      box(g, 0, -0.2, 0.32, 2.0, 0.22, 0.64, 0, ST, ST, true);   // (the step)
      const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
    };
    const WINI = new IChunks(hvWinGeo(), matV, 250), DOORI = new IChunks(hvDoorGeo(), matV, 250);   // (by 250 m: only the part of the town in view is drawn)
    const BO = new Map((LD.bo || []).map(([i, fl]) => [i, fl]));   // (the building by the pond, way 785693077, is here too by its outline)
    let nWin = 0, nDoor = 0; const VRATA = [];   // (the doors: [x, z, along the wall, out of it, the wall's length, the door's place on it, brick])
    const nStr = valueNoise2(1871, 6), polyRob = (P, x, z) => { let m = 1e9; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
    LD.bld.forEach(([bx, bz, Lb, Wb, ang, Hb, k0], bi) => {
      if (nearLandmark(bx, bz, Math.max(Lb, Wb) / 2 + 4)) return;   // (the walls and the minarets are the landmark's)
      const ca = Math.cos(ang), sa = Math.sin(ang);
      let pts = BO.has(bi) ? [] : [[Lb / 2, Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      if (BO.has(bi)) { const fl = BO.get(bi); for (let k = 0; k < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); }
      if (pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.05) pts.pop();
      let A2 = 0; for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length]; A2 += p[0] * q[1] - q[0] * p[1]; }
      if (A2 > 0) pts.reverse();   // (clockwise in x, z: each edge's outward side (-dz, dx))
      const area = Math.abs(A2) / 2, n = pts.length;
      if (n < 3 || area < 6 || Lb < 2.2 || Wb < 2.2) return;
      let clash = false, y0 = nrGround(bx, bz);
      for (let k = 0; k < n && !clash; k++) { const p = pts[k], q = pts[(k + 1) % n];
        for (const [cx, cz] of [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]]) { const nn = nrNear(cx, cz); if (nn.i >= 0 && nn.dd < 1.2) clash = true; y0 = Math.min(y0, nrGround(cx, cz)); } }
      if (clash) return;
      const g = hise.get(bx, bz), hk = crH(bx, bz, 11), big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      const hh = Hb || (big ? (2 + Math.floor(hk * 2)) * 3.1 : area < 45 || k0 === 4 ? 3 + hk : 3.4 + hk * 2.6);
      const brick = big || k0 === 1, wc = vary((brick ? BRICK : WALL)[Math.floor(crH(bx, bz, 12) * (brick ? BRICK : WALL).length)], R, 0.05), wb = wc.map(v => v * 0.92), ROOF = vary([0.77, 0.68, 0.54], R, 0.06);
      const kd = brick ? 1 : 0, U = (p) => [p[1] - y0, kd], UR = [9, 0], w3 = (a, b, c, ca, cb, cc) => g.tri(a, b, c, ca, cb, cc, U(a), U(b), U(c)), u3 = (a, b, c, col) => g.triUp(a, b, c, [col, col, col], [UR, UR, UR]);
      const yb = y0 - 0.5, yr = y0 + hh, PAR = 0.45, yt = yr + PAR, TH = 0.3;
      // the inset of the parapet's inner face (the bisectors, the mitre held short at the sharp corners)
      const on = pts.map((p, k) => { const q = pts[(k + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
      const ins = pts.map((p, k) => { const a = on[(k + n - 1) % n], b = on[k], d = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] - TH * (a[0] + b[0]) / d, p[1] - TH * (a[1] + b[1]) / d]; });
      for (let k = 0; k < n; k++) {
        const p = pts[k], q = pts[(k + 1) % n], pi = ins[k], qi = ins[(k + 1) % n];
        w3([p[0], yb, p[1]], [q[0], yb, q[1]], [q[0], yt, q[1]], wb, wb, wc); w3([p[0], yb, p[1]], [q[0], yt, q[1]], [p[0], yt, p[1]], wb, wc, wc);   // (the wall up to the parapet's top)
        g.tri([qi[0], yr, qi[1]], [pi[0], yr, pi[1]], [pi[0], yt, pi[1]], ROOF, ROOF, ROOF, UR, UR, UR); g.tri([qi[0], yr, qi[1]], [pi[0], yt, pi[1]], [qi[0], yt, qi[1]], ROOF, ROOF, ROOF, UR, UR, UR);   // (the parapet's inner face)
        u3([p[0], yt, p[1]], [q[0], yt, q[1]], [qi[0], yt, qi[1]], wc); u3([p[0], yt, p[1]], [qi[0], yt, qi[1]], [pi[0], yt, pi[1]], wc);   // (its top)
      }
      // the roof: along the parapet darker (the rain gathers there and the light does not reach in), the trodden middle paler
      let mEdge = 1e9; for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n]; mEdge = Math.min(mEdge, Math.hypot(q[0] - p[0], q[1] - p[1])); }
      const velika = area > 200;
      const obr = mEdge > 3.4 && Math.min(Lb, Wb) > 3.8, IN = 1.15, sr = obr ? pts.map((p, k) => { const a = on[(k + n - 1) % n], b = on[k], d = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] - (TH + IN) * (a[0] + b[0]) / d, p[1] - (TH + IN) * (a[1] + b[1]) / d]; }) : pts;
      const RD = ROOF.map((v, e) => v * [0.68, 0.66, 0.64][e]), RS = ROOF.map(v => Math.min(1, v * 1.05)), ravno = (a, b, c, ca, cb, cc) => g.triUp([a[0], yr, a[1]], [b[0], yr, b[1]], [c[0], yr, c[1]], [ca, cb, cc], [UR, UR, UR]);
      // (a broad roof by the road: the clay in patches, darker where the rain stood, paler where it was mended)
      const lisa = (p) => { const k = 0.7 + 0.38 * sstep(0.28, 0.66, nStr(p[0], p[1])); return [RS[0] * k, RS[1] * k * 0.995, RS[2] * k * 0.985]; };
      const lise = (a, b, c) => { const t = [a, b, c], l = t.map((p, k) => Math.hypot(p[0] - t[(k + 1) % 3][0], p[1] - t[(k + 1) % 3][1])), k = l.indexOf(Math.max(...l)); if (l[k] < 7) return ravno(a, b, c, lisa(a), lisa(b), lisa(c));
        const p = t[k], q = t[(k + 1) % 3], o = t[(k + 2) % 3], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; lise(p, m, o); lise(m, q, o); };
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(sr.map(p => new THREE.Vector2(p[0], p[1])), [])) if (velika && nrDist(bx, bz) < 70 && LOD.tier > 0) lise(sr[a], sr[b], sr[c]); else ravno(sr[a], sr[b], sr[c], obr ? RS : ROOF, obr ? RS : ROOF, obr ? RS : ROOF);
      if (obr) for (let k = 0; k < n; k++) { const q = (k + 1) % n; ravno(ins[k], ins[q], sr[q], RD, RD, RS); ravno(ins[k], sr[q], sr[k], RD, RS, RS); }
      if (velika && nrDist(bx, bz) < 70) {   // (what stands on a broad flat roof: the way up, a few short flues; no source, a general shape)
        const o = Math.atan2(sa, ca), gs = scen.get(bx, bz), na = (u, v) => [bx + ca * u - sa * v, bz + sa * u + ca * v], prost = (x, z, m) => inPoly(sr, x, z) && Math.abs(polyRob(sr, x, z)) > m;
        const [ex, ez] = [[0.24, 0.14], [-0.24, 0.14], [0.24, -0.2], [-0.24, -0.2], [0, 0.3], [0, -0.3], [0, 0]].map(([u, v]) => na(Lb * u * (hk < 0.5 ? 1 : -1), Wb * v)).find(q => prost(q[0], q[1], 1.8)) || [1e6, 1e6]; if (ex < 1e5) { box(gs, ex, yr - 0.05, ez, 2.3, 2, 1.9, o, wb, null, true); box(gs, ex, yr + 1.95, ez, 2.6, 0.14, 2.2, o, RD, RS); }
        for (let k = 0; k < 14; k++) { const [fx, fz] = na((crH(bx + k, bz, 71) - 0.5) * Lb * 0.86, (crH(bx, bz + k, 72) - 0.5) * Wb * 0.8); if (prost(fx, fz, 0.6) && Math.hypot(fx - ex, fz - ez) > 2.4) box(gs, fx, yr - 0.05, fz, 0.5, 0.75 + 0.4 * crH(fx, fz, 73), 0.5, o, wb, RD, true); }
      }
      // the door on the wall that faces the road most (the nearest edge, its outside nearer the road), the windows on the walls within 60 m
      let door = -1, dBest = 1e9, dT = 0;
      for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 2.6) continue;
        const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, d0 = nrDist(mx, mz), d1 = nrDist(mx + on[k][0] * 2, mz + on[k][1] * 2);
        if (d1 < d0 - 0.8 && d0 < dBest) { dBest = d0; door = k; } }
      const fr = FRAME[Math.floor(crH(bx, bz, 14) * FRAME.length)], floors = Math.max(1, Math.round((hh - 1.5) / 3));
      for (let k = 0; k < n; k++) {
        const p = pts[k], q = pts[(k + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); if (l < 2.4) continue;
        const ux = dx / l, uz = dz / l, rot = Math.atan2(-uz, ux);
        if (nrDist((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) > 60) continue;
        let tDoor = -99;
        if (k === door) { tDoor = l < 5 ? l / 2 : 1.6 + crH(bx, bz, 15) * (l - 3.2); const x = p[0] + ux * tDoor, z = p[1] + uz * tDoor;
          DOORI.add(x, Math.max(y0, nrGround(x, z)), z, rot, 1, 1, [0.94 + crH(x, z, 17) * 0.12, 0.94 + crH(x, z, 17) * 0.1, 0.94 + crH(x, z, 17) * 0.08]); nDoor++; VRATA.push([x, z, ux, uz, on[k][0], on[k][1], l, tDoor, brick]); }
        const nw = Math.floor((l - 0.8) / 2.8); if (nw < 1) continue;
        for (let f = 0; f < floors; f++) {
          const ys = y0 + f * 3 + (f === 0 ? 1.1 : 0.9); if (ys + 1.3 > yr - 0.2) break;
          for (let w = 0; w < nw; w++) {
            const t = (w + 0.5) * l / nw; if (f === 0 && Math.abs(t - tDoor) < 1.7) continue;
            if (crH(bx + k * 7.1 + w, bz + f * 3.3, 16) < (f === 0 ? 0.35 : 0.2)) continue;   // (blank stretches: the old houses turn their backs to the street)
            const wx = p[0] + ux * t, wz = p[1] + uz * t;
            if (Math.max(nrGround(wx, wz), nrGround(wx - ux * 0.56, wz - uz * 0.56), nrGround(wx + ux * 0.56, wz + uz * 0.56)) > ys - 0.08) continue;   // (on a slope: none whose sill the ground reaches)
            WINI.add(wx, ys, wz, rot, 1, 1, fr); nWin++;
          }
        }
      }
      nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
    });
    WINI.addTo(root, false); DOORI.addTo(root, false);

    /* ---- the character of the place (krog 4, docs/proge/hiva.md). The clay ovens for the flat bread: a truncated cone of clay open at its top,
       black with soot inside, by the door of about every second clay house (which house has one is not mapped: an approximation) ---- */
    const TANDIR = [];
    for (const [x, z, ux, uz, nx, nz, l, t0, brick] of VRATA) {
      if (brick || crH(x, z, 41) > 0.55) continue;
      for (const sd of crH(x, z, 42) < 0.5 ? [1, -1] : [-1, 1]) {
        const a = 2.1 + crH(x, z, 43) * 0.7, t = t0 + sd * a; if (t < 0.7 || t > l - 0.7) continue;
        const px = x + ux * sd * a + nx * 1.05, pz = z + uz * sd * a + nz * 1.05, nn = nrNear(px, pz); if (nn.i >= 0 && nn.dd < 2.2 || naStranski(px, pz, 0.4) || nearLandmark(px, pz, 3)) continue;
        const g = hise.get(px, pz), y = nrGround(px, pz), m = LOD.tier > 0 ? 10 : 6, k = 0.92 + crH(px, pz, 44) * 0.14, C = [0.83 * k, 0.69 * k, 0.51 * k], CT = [0.6 * k, 0.48 * k, 0.36 * k], SA = [0.07, 0.06, 0.055];
        const S = [[0.66, -0.2, C], [0.56, 0.42, C], [0.4, 0.86, CT], [0.29, 0.88, CT], [0.27, 0.6, SA]], P0 = ([o, h], q) => [px + Math.cos(q / m * TAU) * o, y + h, pz + Math.sin(q / m * TAU) * o], U = ([, h], j) => [Math.max(1.4, h + 1.4), j > 2 ? 2 : 0];   // (the section: radius, height, colour; the last ring is the dark mouth)
        for (let j = 0; j + 1 < S.length; j++) for (let q = 0; q < m; q++) {
          const A = P0(S[j], q), B = P0(S[j], q + 1), D = P0(S[j + 1], q), E = P0(S[j + 1], q + 1), inn = j < 3 ? [px, y + (j === 2 ? -5 : 0.3), pz] : null;
          if (inn) { g.triO(A, B, E, S[j][2], inn, S[j][2], S[j + 1][2], U(S[j], j), U(S[j], j), U(S[j + 1], j)); g.triO(A, E, D, S[j][2], inn, S[j + 1][2], S[j + 1][2], U(S[j], j), U(S[j + 1], j), U(S[j + 1], j)); }
        }
        for (let q = 0; q < m; q++) g.triUp([px, y + 0.875, pz], P0([0.3, 0.875], q), P0([0.3, 0.875], q + 1), [SA, SA, SA], [[9, 2], [9, 2], [9, 2]]);
        TANDIR.push([px, pz]); exclPush(px, pz, 1.2); break;
      }
    }
    /* the earthen bank at the foot of the city wall, on its outer side: in stretches of ~4 m along OSM's outline of the wall, its height and
       width uneven; it runs out by the road, the gates, the paths and the houses. NAS: [x, z, out x, out z, width, height] ---- */
    const NAS = [], nasC = new Map(), nk = (x, z) => Math.floor(x / 8) + ',' + Math.floor(z / 8), n9 = valueNoise2(1871, 13);
    for (const [, fl] of LD.cwall || []) {
      const run = [], nq = fl.length / 2; if (nq < 4 || Math.hypot(fl[0] - fl[nq * 2 - 2], fl[1] - fl[nq * 2 - 1]) > 0.5) continue;
      let ar = 0; for (let k = 0; k + 3 < fl.length; k += 2) ar += fl[k] * fl[k + 3] - fl[k + 2] * fl[k + 1];
      const sd = ar > 0 ? -1 : 1;
      const E = []; for (let k = 0; k + 3 < fl.length; k += 2) { const dx = fl[k + 2] - fl[k], dz = fl[k + 3] - fl[k + 1], l = Math.hypot(dx, dz); if (l > 0.05) E.push([fl[k], fl[k + 1], dx / l, dz / l, l]); }
      E.forEach(([ax, az, ux, uz, l], e) => {
        const nx = -uz * sd, nz = ux * sd, pe = E[(e + E.length - 1) % E.length], m = Math.max(1, Math.round(l / 4));
        for (let k = 0; k < m; k++) {
          let mx = nx, mz = nz; if (!k) { mx += -pe[3] * sd; mz += pe[2] * sd; const q = Math.hypot(mx, mz); if (q < 0.3) { mx = nx; mz = nz; } else { mx /= q; mz /= q; } }
          const x = ax + ux * l * k / m, z = az + uz * l * k / m, vx = x - WC[0], vz = z - WC[1];
          let w = (mx * vx + mz * vz) / Math.hypot(vx, vz) > 0.25 && nrDist(x, z) < 80 ? 1 : 0;
          if (w) for (const o of [1.5, 3.5, 5.5]) { const qx = x + mx * o, qz = z + mz * o, nn = nrNear(qx, qz);
            if (nn.i >= 0) w = Math.min(w, (nn.dd - 1.5) / 3); if (naStranski(qx, qz, 0.8) || excluded(qx, qz)) w = 0; }
          if (w > 0) for (const [, gf] of GATES) for (let q = 0; q < gf.length; q += 2) w = Math.min(w, (Math.hypot(x - gf[q], z - gf[q + 1]) - 5) / 7);
          run.push([x, z, mx, mz, clamp(w, 0, 1)]);
        }
      });
      const M = run.length, W = run.map((p, k) => { let a = p[4]; for (const d of [1, 2]) a = Math.min(a, run[(k + d) % M][4] + d * 0.35, run[(k + M - d) % M][4] + d * 0.35); return a; });
      const L = run.map(([x, z, mx, mz], k) => { const h = W[k] * (1.5 + n9(x, z) * 1.7); return [x, z, mx, mz, h > 0.05 ? 1.4 + h * 1.6 : 0, h]; });
      L.forEach((p, k) => { const q = L[(k + 1) % M]; if (p[5] <= 0.05 && q[5] <= 0.05) return; NAS.push([p, q]); });
    }
    for (const e of NAS) { const [p, q] = e, x0 = Math.min(p[0], q[0]) - 7, x1 = Math.max(p[0], q[0]) + 7, z0 = Math.min(p[1], q[1]) - 7, z1 = Math.max(p[1], q[1]) + 7;
      for (let a = Math.floor(x0 / 8); a <= Math.floor(x1 / 8); a++) for (let b = Math.floor(z0 / 8); b <= Math.floor(z1 / 8); b++) { const k = a + ',' + b; let Lc = nasC.get(k); if (!Lc) nasC.set(k, Lc = []); Lc.push(e); } }
    const NP = [[-0.12, 1.04], [0.1, 0.95], [0.38, 0.55], [0.68, 0.18], [1, -0.03]];   // (its section: how far out of its width, how high of its height)
    const nasH = (x, z) => {   // how high the bank stands over the terrain here
      let h = 0; for (const [p, q] of nasC.get(nk(x, z)) || []) {
        const dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1, t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / l2, 0, 1), mx = lerp(p[2], q[2], t), mz = lerp(p[3], q[3], t), W = lerp(p[4], q[4], t), H = lerp(p[5], q[5], t);
        const vx = x - p[0] - dx * t, vz = z - p[1] - dz * t, o = vx * mx + vz * mz; if (W < 0.2 || o < -1.5 || o > W || Math.abs(vx * mz - vz * mx) > 1.5) continue;
        const f = o / W; let v = 1; for (let k = 0; k + 1 < NP.length; k++) if (f >= NP[k][0] && f <= NP[k + 1][0]) v = lerp(NP[k][1], NP[k + 1][1], (f - NP[k][0]) / (NP[k + 1][0] - NP[k][0])); h = Math.max(h, v * H); }
      return h; };
    /* both on the ground, in its own texture (tlaCh): the bank, and the trodden earth before the doors with the ash by the ovens ---- */
    const znacajTla = (ch) => {
      const uv = (p) => [p[0] / 14, -p[2] / 14], tri = (g, a, b, c, na, nb, nc, ca, cb, cc) => g.triON(a, b, c, na, nb, nc, [a[0], a[1] - 9, a[2]], ca, cb, cc, uv(a), uv(b), uv(c));
      for (const [p, q] of NAS) {
        const g = ch.get(p[0], p[1]), R0 = [p, q].map(([x, z, mx, mz, W, H]) => NP.map(([o, h]) => { const X = x + mx * o * W, Z = z + mz * o * W; return [X, nrGround(X, Z) + h * H, Z]; }));
        const Nn = [p, q].map(([, , mx, mz, W, H]) => [0.25, 0.8, 1.35, 0.9, 0.25].map(s => { const k = s * H / Math.max(W, 0.5), l = Math.hypot(k, 1); return [mx * k / l, 1 / l, mz * k / l]; }));
        const Cc = R0.map((r) => r.map((v, k) => { const c = API.nrGCol(v[0], v[2]), e = crH(v[0], v[2], 47), f = k === 0 ? 0.7 : k === 1 ? 0.84 + e * 0.1 : k === 2 ? 0.78 + e * 0.32 : k === 3 ? 0.9 + e * 0.22 : 1;   // (the rain's gullies: darker and paler stripes down the slope)
          return [c[0] * f, c[1] * f, c[2] * f]; }));
        for (let k = 0; k + 1 < NP.length; k++) {
          tri(g, R0[0][k], R0[1][k], R0[1][k + 1], Nn[0][k], Nn[1][k], Nn[1][k + 1], Cc[0][k], Cc[1][k], Cc[1][k + 1]); tri(g, R0[0][k], R0[1][k + 1], R0[0][k + 1], Nn[0][k], Nn[1][k + 1], Nn[0][k + 1], Cc[0][k], Cc[1][k + 1], Cc[0][k + 1]); }
      }
      const UP = [0, 1, 0], nu = LOD.tier > 0 ? 6 : 4, nv = LOD.tier > 0 ? 4 : 3;
      for (const [x, z, ux, uz, nx, nz, l, t0] of VRATA) {   // (a half oval along the wall, paler where the feet go, thinning into the ground)
        const a0 = -Math.min(5, t0 + 0.6), a1 = Math.min(5, l - t0 + 0.6), dep = 4.2 + crH(x, z, 45) * 1.6, V = [];
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          const a = lerp(a0, a1, i / nu), o = -0.05 + j / nv * dep * Math.sqrt(Math.max(0.12, 1 - 0.8 * (a / 5.4) ** 2)), X = x + ux * a + nx * o, Z = z + uz * a + nz * o, nn = nrNear(X, Z), c = API.nrGCol(X, Z);
          let t = j === nv || i === 0 || i === nu ? 0 : (1 - j / nv * 0.55) * (0.7 + 0.5 * crH(X, Z, 46)), pe = 0; for (const [tx, tz] of TANDIR) pe = Math.max(pe, 1 - Math.hypot(X - tx, Z - tz) / 1.9);
          t = clamp(t, 0, 1); V.push([[X, nrGround(X, Z) + 0.045, Z], [1.24, 1.22, 1.18].map((f, e) => c[e] * lerp(1, f, t) * (1 - 0.35 * pe)), nn.i >= 0 && nn.dd < 1.2 || naStranski(X, Z, 0) || !!API.hvTrdo && API.hvTrdo(X, Z)]);
        }
        const g = ch.get(x, z), f = (a, b, c) => { if (!a[2] && !b[2] && !c[2]) tri(g, a[0], b[0], c[0], UP, UP, UP, a[1], b[1], c[1]); };
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; f(V[k], V[k + 1], V[k + nu + 2]); f(V[k], V[k + nu + 2], V[k + nu + 1]); }
      }
    };
    // (no houses beyond OpenStreetMap's footprints: where it has none, the town is left to the land cover's colour and the trees)

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls ---- */
    {
      const TB = World.table ? World.table.on(out, T, { at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      if (TB) TB.frame(0, i);
      else {
        for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
        box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.16, 0.42, 0.62]);
        box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.16, 0.42, 0.62]);
      }
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.16, 0.48, 0.72], [0.95, 0.95, 0.93], [0.2, 0.6, 0.3], [0.9, 0.2, 0.16], [0.95, 0.78, 0.15]];
      for (let d = -100; d < 130; d += 18) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, under the tall minaret
      const runs = [[-100, 120, 2, 0.4]];
      const at = { 'Pod minaretom': [70, 2, 0.3] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([dS(q.d !== undefined ? q.d : 0) - 30, dS(q.d !== undefined ? q.d : 0) + a[0], a[1], a[2]]); }
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30);
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }

    /* ---- the trees, within 60 m of the road only: the poplars, the mulberries and the elms of the streets, the
       yards and the gardens, the oleasters and the tamarisks on the dry ground; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const WIND = { value: 0 }; out.dyn.wind = WIND; out.dyn.hvMok = hvMokra(gMat, gTex, ownTex(hvGroundTex(true)));
    const lTex = ownTex(hvLeafTex()), tMat = hvTreeMat(lTex, WIND, LOD.tier > 1 ? 2 : 1), grmMat = LOD.tier > 1 ? hvTreeMat(lTex, WIND, 2, 1.7) : tMat, bMat = LOD.tier > 0 ? hvTreeMat(lTex, WIND) : null;   // (grmMat: the bushes', smaller tufts)
    const BLIZU = LOD.tier > 1 ? [20, 20, 20, 5, 20, 6, 0] : LOD.tier > 0 ? [9, 9, 9, 5, 9, 6, 0] : null;   // (how near the road, in metres, each kind stands in its full shape: on VISOKA every tree in the foreground)
    const TK = [0, 1, 2, 3, 4, 5, 6].map(k => new IChunks(hvTreeGeo(k, true), k === 3 || k > 4 ? grmMat : tMat, LOD.tier > 0 ? (k === 3 || k > 4 ? 64 : 84) : k === 3 || k > 4 ? 128 : 160));   // (small chunks: the thick scrub at the foot of the wall is drawn only where it is in view)
    const TB = BLIZU && BLIZU.map((d, k) => new IChunks(hvTreeGeo(k), bMat, k === 3 || k > 4 ? 128 : 256)), vrst = (sp, x, z) => TB && nrDist(x, z) < BLIZU[sp] ? TB[sp] : TK[sp];
    let nTrees = 0;
    const NEAR = 60;
    const SENCE = [];   // [x, z, r, s]: the soft shade round the foot of each plant (laid on the ground with the silt, below; of the bushes only by the road, on NIZKA of the trees only)
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: hvTreeGeo's: 0 poplar, 1 mulberry, 2 elm, 3 tamarisk (a bush), 4 oleaster, 5 hedge
      const C = vrst(sp, x, z), kc = Math.floor(x / C.size) + ',' + Math.floor(z / C.size), n0 = (C.map.get(kc) || []).length;
      C.add(x, nrGround(x, z) + nasH(x, z) - 0.1, z, crH(x, z, 21) * TAU, wid, hgt, c);
      if ((C.map.get(kc) || []).length === n0) return;   // (thinned out by IChunks: no tree, so no shade round a foot that is not there)
      if (sp < 3 || sp === 4) nrShade(x, z, wid * (sp === 0 ? 0.16 : 0.44), 1); nTrees++;   // (a bush has only its own soft shade: on the terrain's 8 m grid it was a dark smudge with nothing over it)
      if (sp < 3 || sp === 4 || LOD.tier > 0 && nrDist(x, z) < 12) SENCE.push([x, z, wid * (sp === 0 ? 0.17 : sp === 3 ? 0.5 : sp === 5 ? 0.62 : 0.4), sp === 3 || sp === 5 ? 0.55 : 0.42]); };
    {
      const Lt = NRC * 32, maxT = Math.round(60000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6.5) for (let xx = xa; xx < xa + Lt; xx += 6.5) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5.6, z = zz + (crH(xx, zz, 23) - 0.5) * 5.6, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24);
          const p = cl === 1 ? 0.6 : cl === 2 ? 0.3 : cl === 3 ? 0.1 : 0.05;
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z) || nearLandmark(x, z, 9)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;   // (what grows where, by the class of the land: the trees of the streets and yards, the oleaster and the tamarisk on the dry and salty ground)
          if (cl === 1) sp = hs < 0.3 ? 0 : hs < 0.64 ? 1 : hs < 0.88 ? 2 : 4;
          else if (cl === 2) sp = hs < 0.6 ? 3 : hs < 0.85 ? 4 : 0;
          else if (cl === 3) sp = hs < 0.35 ? 0 : hs < 0.78 ? 1 : 2;
          else sp = hs < 0.4 ? 0 : hs < 0.7 ? 4 : 3;
          const hgt = sp === 0 ? (14 + hq * 8) * (ni >= 0 && ndd < 14 ? 0.5 : 1) :   // (a young poplar by the road: a grown one would hide it from the camera)
             sp === 1 ? 6 + hq * 3.5 : sp === 2 ? 8 + hq * 4 : sp === 4 ? 4.5 + hq * 3 : 1.6 + hq * 1.6;
          const wid = sp === 0 ? hgt * (0.9 + hs * 0.2) : sp === 1 ? hgt * (0.95 + hs * 0.2) : sp === 2 ? hgt * (1.1 + hs * 0.2) : sp === 4 ? hgt * (1 + hs * 0.2) : hgt * 1.25;
          if (ni >= 0 && ndd < 3 + (sp === 0 ? 1 : wid * 0.3) && sp !== 3) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col);
        }
      }
    }
    if (API.hvBush) API.hvBush((sp, x, z, hgt, wid, c) => { if (BLIZU && nrDist(x, z) < 15) plant(sp, x, z, hgt, wid, c); else if (crH(x, z, 29) < (BLIZU ? 0.4 : 0.5)) plant(sp, x, z, hgt, wid * (BLIZU ? 1.42 : 1.3), c); }, (x, z) => excluded(x, z));   // (off the road and on NIZKA about half the bushes, wider)   // (realizem 15: the scrub of OSM at the foot of the city wall)
    {   // the open ground under the south wall (~1450 to ~2350 m): camel thorn and low tamarisk in loose colonies, bare silt between them
      const nk = valueNoise2(1872, 13);
      for (let d = 1450; d < 2350; d += 3.4) for (const side of [-1, 1]) for (let q = 0; q < 2; q++) {
        const i = wrapI(Math.round(sAt(d) / ds)), a = crH(d, side + q * 3, 74), o = side * (T.wAt(i) / 2 + 5 + 26 * crH(d, side + q * 3, 75) ** 1.4), p = Pt(i, o, 0), x = p[0] + (a - 0.5) * 3, z = p[2] + (crH(d, side + q, 76) - 0.5) * 3;
        const g = nk(x, z), nn = nrNear(x, z); if (g < 0.52 || a > (g - 0.45) * 5 || nn.i >= 0 && nn.dd < 2 || nrDist(x, z) > 45 || excluded(x, z) || nearLandmark(x, z, 3) || naStranski(x, z, 1) || API.hvTrdo && API.hvTrdo(x, z)) continue;
        const h = crH(x, z, 77), v = 0.9 + 0.2 * crH(x, z, 78); if (h > 0.8) plant(3, x, z, 0.8 + h * 0.7, 1.3 + h * 0.8, [v * 1.04, v, v * 0.9]); else plant(6, x, z, 0.35 + h * 0.4, 0.9 + h * 0.9, [v * 1.05, v, v * 0.88]);
      }
    }
    for (const [k, fl] of LD.walls) if (k === 2) {   // the hedges of OSM: clumps in a row
      for (let q = 0; q + 3 < fl.length; q += 2) { const dx = fl[q + 2] - fl[q], dz = fl[q + 3] - fl[q + 1], len = Math.hypot(dx, dz);
        for (let t = 0.3; t < len; t += 0.75) { const x = fl[q] + dx * t / len, z = fl[q + 1] + dz * t / len, nn = nrNear(x, z), h = crH(x, z, 28); if (nn.i >= 0 && nn.dd < 0.9 || naStranski(x, z, -0.6)) continue;
          plant(5, x, z, 1.25 + h * 0.3, 1.25 + h * 0.2, [0.94 + h * 0.12, 0.96 + h * 0.08, 0.92 + h * 0.1]); } } }
    for (const k of [0, 1, 2, 4]) { hvGrid(TK[k], 100, 120); if (TB) hvGrid(TB[k], 100, 120); }   // (the start lies by the corner of four chunks, (0, 0): each kind of tree would be drawn four times there)
    for (let k = 0; k < 6; k++) { const od = root.children.length; if (k === 3) TK[3].base.userData.treeH = 1; TK[k].addTo(root, true, true); if (k === 1 || k === 2 || k === 4) hvSenca(root, od); if (TB) TB[k].addTo(root, true, k === 3 || k === 5); }   // (VISOKA: the broad crowns by the road cast the shadow of their own shape, the rest that of a coarse copy (the tamarisks off the road, too small for World's own, of its eight faces: treeH): a tenth of the picture's time; the herbs, 6, with the roadside's plants below)

    /* ---- the walls of OSM by the road (within 30 m; the fences are left out): a mud-brick wall along each line, thicker at its foot, its top
       rounded against the rain; it follows the ground ---- */
    const zid = (ax, az, bx, bz, h, w, col) => {
      const len = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(len / 5)), ux = (bx - ax) / len, uz = (bz - az) / len, g = hise.get((ax + bx) / 2, (az + bz) / 2), top = col.map(v => Math.min(1, v * 1.05)), wb = col.map(v => v * 0.92);
      const PR = [[-w / 2 - 0.07, -0.4, wb], [-w / 2, h - 0.13, col], [0, h, top], [w / 2, h - 0.13, col], [w / 2 + 0.07, -0.4, wb]];   // (the section: across, over the ground, the colour)
      const rez = [];
      for (let k = 0; k <= m; k++) { const d = k === 0 ? -0.1 : k === m ? len + 0.1 : len * k / m, x = ax + ux * d, z = az + uz * d, y = nrGround(x, z); rez.push(PR.map(([o, v]) => [x - uz * o, y + v, z + ux * o])); }
      const inn = (r) => [(r[0][0] + r[4][0]) / 2, r[1][1] - h * 0.5, (r[0][2] + r[4][2]) / 2], u = (k) => [PR[k][1], 0];
      for (let k = 0; k < m; k++) { const A = rez[k], B = rez[k + 1], a = inn(A), b = inn(B), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        for (let e = 0; e < 4; e++) { g.triO(A[e], B[e], B[e + 1], PR[e][2], c, PR[e][2], PR[e + 1][2], u(e), u(e), u(e + 1)); g.triO(A[e], B[e + 1], A[e + 1], PR[e][2], c, PR[e + 1][2], PR[e + 1][2], u(e), u(e + 1), u(e + 1)); } }
      for (const [r, s] of [[rez[0], 1], [rez[m], -1]]) { const c = [r[2][0] + ux * s, r[2][1] - h * 0.5, r[2][2] + uz * s]; for (const [a, b, d] of [[0, 1, 4], [1, 3, 4], [1, 2, 3]]) g.triO(r[a], r[b], r[d], PR[a][2], c, PR[b][2], PR[d][2], u(a), u(b), u(d)); }
    };
    API.hvZid = zid;
    for (const [k, fl] of LD.walls) {
      if (k !== 0) continue;   // (the retaining wall, kind 1, and the fences: API.hvDraw)
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3]; if (Math.hypot(bx - ax, bz - az) < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 0.8 || naStranski(mx, mz, -0.6)) continue;   // (nor across a side road)
        zid(ax, az, bx, bz, 1.4, 0.45, vary([0.82, 0.7, 0.54], R, 0.04));
      }
    }
    const tlaCh = new Chunks(256, true), pavCh = new Chunks(256, true); znacajTla(tlaCh); if (API.hvDraw) API.hvDraw(scen, out, tex, { ch: tlaCh, pav: pavCh, mean: gTex.hvMean });   // (realizem 15: what OSM maps by the road and this world does not draw, js/world-realizem15-hiva.js)

    /* ---- the far land beyond the corridor (200 m cells): the oasis's fields and gardens and the town, a little lower so its edge hides under
       the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.09, gr = crH(Math.floor(x / 200), Math.floor(z / 200), 4); return gr < 0.45 ? [0.56 * k, 0.6 * k, 0.4 * k] : [0.82 * k, 0.74 * k, 0.58 * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1);
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the leaf litter under the trees ---- */
    let nTiles = 0, nPost = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = VG, dirt = [0.9, 0.845, 0.73].map((v, k) => v * HV_TLA[k]);
      const vwAt = (i) => { const wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])); return [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)]; };
      for (let c0 = 0; c0 < N; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
          const i = ii % N, vw = vwAt(i);
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; if (k < 3) return vg; const gc = API.nrGCol(p[0], p[2]); return k === 3 ? [lerp(vg[0], gc[0], 0.5), lerp(vg[1], gc[1], 0.5), lerp(vg[2], gc[2], 0.5)] : gc; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        if (SC) SC.robovi(gv, c0, Math.min(c0 + RC, N), API.nrGCol);   // (the side roads' shoulders out to the ground)
        addM(gv, gMat);
      }
      /* the silt over the road's edges: no kerb is mapped (docs/proge/hiva.md), so the surface runs out into the ground instead of ending at a
         ruled line. Outside the edge lines, wider where there are none (the paving, the earth); left open at the side roads' mouths */
      const melMat = hvMelMat(gTex, ownTex(hvMelTex())), senMat = LOD.tier > 0 ? hvSenMat() : null; zimM.push(gMat, melMat); if (senMat) zimM.push(senMat);
      // the soft shades on the ground, in the silt's own mesh (no draw call more): at the foot of the barriers on both sides, under the plants
      const SK = [0.2, 0.165, 0.13], senca = (a) => [SK[0], SK[1], SK[2], 2 + a], uvT = (p) => [p[0] / 14, -p[2] / 14], poC = new Map();
      for (const e of SENCE) { const n = nrNear(e[0], e[1]); if (n.i < 0) continue; const k = Math.floor(n.i / RC); if (!poC.has(k)) poC.set(k, []); poC.get(k).push(e); }
      const sencaR = (gm, [x, z, r, s]) => {   // (a round one: dark in the middle, gone at its rim, on the ground as it lies)
        const m = r > 1.6 ? 8 : 5, a = [], A0 = crH(x, z, 21) * TAU, P0 = (o, a) => { const X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o; return [X, nrGround(X, Z) + nasH(X, Z) + 0.035, Z]; }, b = gm.row([P0(0, 0)], [senca(s)], [uvT([x, 0, z])]);
        for (let k = 0; k < m; k++) a.push(P0(r * 1.05, A0 + k / m * TAU));
        const A = gm.row(a, a.map(() => senca(0)), a.map(uvT)); for (let k = 0; k < m; k++) gm.I.push(b, A + (k + 1) % m, A + k);
      };
      const sencaO = (gm, c0, c1) => { for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, c1)) for (const [d0, d1, a0] of [[0.12, -0.6, 0.6], [0.48, 1.3, 0.48]]) {
        let p = -1;
        for (const f of run) { const i = ((Math.floor(f) % N) + N) % N; if (zanka[side > 0 ? 1 : 0][i]) continue;
          const bar = barF(f, side), pt = [0, 1].map(t => { const d = bar + lerp(d0, d1, t); return PtF(f, side * d, vergeAt(i, side, d) + 0.02); }), co = [senca(a0), senca(0)];
          if ((d1 > d0) !== (side > 0)) { pt.reverse(); co.reverse(); }
          const l = gm.row(pt, co, pt.map(uvT)); if (p >= 0) gm.link(p, l, 0, 1); p = l; } } };
      for (let c0 = 0; c0 < N; c0 += RC) {
        const gm = new RB(true, true), gs = senMat ? new RB(true, true) : gm, c1 = Math.min(c0 + RC, N);
        sencaO(gs, c0, c1); for (const e of poC.get(c0 / RC) || []) sencaR(gs, e);
        if (senMat) { const m = addM(gs, senMat); if (m) m.receiveShadow = false; }
        for (const si of [0, 1]) for (const run of tek(si, 2, c0, c1)) {
          let p = -1;
          run.forEach((f, k) => {
            const i = wrapI(Math.round(f)), w = wF(f), q = surf(i) ? 0.8 : 0.2, v = vwAt(i), odprt = (k === 0 && f > c0 + 1e-3) || (k === run.length - 1 && f < c1 - 1e-3) ? 0 : 1;   // (odprt 0: at a mouth it thins out)
            const of = [[w - q, 0.027, 0], [w - q * 0.35, 0.027, 0.55], [w + 0.1, 0.018, 1], [w + 0.6, -0.018, 0]]; if (!si) of.reverse();
            const pt = of.map(o => PtF(f, si ? o[0] : -o[0], o[1])), l = gm.row(pt, of.map(o => [v[0], v[1], v[2], o[2] * odprt]), pt.map(a => [a[0] / 14, -a[2] / 14]));
            if (p >= 0) gm.link(p, l, 0, 3); p = l; });
        }
        const m = addM(gm, melMat); if (m) m.castShadow = false;
      }
      if (SC) {   // (the side roads' strips and the orange posts across their openings in the barrier)
        const sMat = hvStranMat(aMat.clone(), ZI); zimM.push(sMat);
        for (const g of SC.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) { m.userData.stranska = 1; hvStranO(m.geometry); } }
        nPost = SC.predmeti((x, z) => scen.get(x, z)); out.stebricki = SC.stebricki;   // (where the posts stand: read by the tests)
      }
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    // the roadside ground from the camera behind the car (js/world-chase-bt6.js, -bt42.js, -bt74.js): the plants below; its patches of soil (flat
    // fans with angular rims) are left out, the ground has its own patches of silt, crust and dry grass (P.colFn and hvGroundTex)
    let nLuknje = 0;
    /* the dry plants by the road: the shared files set out five-sided cones; here each stands in the same place and size as a tuft of dry
       grass, blades fanned out of one root, or as a low grey-green herb of the salty ground (camel thorn and its like: docs/proge/hiva.md) */
    const sop = (g, x, y, z, w, h, col) => {
      y += nasH(x, z); const a0 = crH(x, z, 11) * TAU, dol = [x, y - 5, z];
      if (crH(z, x, 12) < 0.38) { const k = 0.88 + 0.24 * crH(x, z, 13); vrst(6, x, z).add(x, y - 0.03, z, a0, w * (2.1 + 0.8 * crH(x, z, 14)), h * (0.85 + 0.4 * crH(z, x, 16)), [k, k, k]); return; }   // (the herb)
      const n = 13, c1 = [col[0], col[1], lerp(col[2], col[1], 0.3)], c0 = [c1[0] * 0.58, c1[1] * 0.57, c1[2] * 0.52];
      for (let q = 0; q < n; q++) {
        const a = a0 + (q + 0.7 * crH(x + q, z, 15)) / n * TAU, cs = Math.cos(a), sn = Math.sin(a), r = w * (0.5 + 0.85 * crH(z + q, x, 16)), bw = 0.022 + w * 0.05, N = [cs * 0.35, 0.94, sn * 0.35];
        g.triON([x + cs * 0.04 - sn * bw, y + 0.06, z + sn * 0.04 + cs * bw], [x + cs * r, y + h * (0.6 + 0.6 * crH(x, z + q, 17)), z + sn * r], [x + cs * 0.04 + sn * bw, y + 0.06, z + sn * 0.04 - cs * bw], N, N, N, dol, c0, c1, c0); }
    };
    let stozec = null; const mehki = new Set(), mehka = (g) => {
      if (mehki.has(g)) return g; mehki.add(g); const triO = g.triO;
      g.triO = function (a, b, c, col, inn, cb, cc, ...uv) {
        if (cb && cc === col && cb !== col) {   // (a side of a cone, its tip b: the whole cone is drawn once, as a tuft)
          if (inn !== stozec) { stozec = inn; const y = (inn[1] - 0.3 * b[1]) / 0.7; sop(this, b[0], y, b[2], Math.hypot(a[0] - b[0], a[2] - b[2]), b[1] - y, cb); }
          return this; }
        if (!cb || cb !== cc || Math.abs(cb[0] - col[0] * 0.9 - 0.05) + Math.abs(cb[1] - col[1] * 0.9 - 0.07) + Math.abs(cb[2] - col[2] * 0.9 - 0.03) > 1e-6) return triO.call(this, a, b, c, col, inn, cb, cc, ...uv);
        nLuknje++; return this; };
      return g; };
    let rob = null;
    if (World.ext && World.ext.hivaRob) {
      const Ch = API.Chunks, nikjer = new Ch(256), trdo = (x, z) => !!API.hvTrdo && API.hvTrdo(x, z);   // (nikjer: never shown; no dry grass on the paved square, the parking and the dry fountain)
      API.Chunks = class extends Ch { get(x, z) { return trdo(x, z) ? nikjer.get(x, z) : mehka(super.get(x, z)); } };
      try { rob = World.ext.hivaRob({ scen: { get: (x, z) => trdo(x, z) ? nikjer.get(x, z) : mehka(scen.get(x, z)) }, excluded, root, matV }); } finally { API.Chunks = Ch; for (const g of mehki) delete g.triO; }
    }
    TK[6].addTo(sceneryGroup, false); if (TB) TB[6].addTo(sceneryGroup, true, true);   // (only the herbs close by the road cast a shadow, on NIZKA none)
    G.col = G.cov = P.edge = null;   // (build only)
    {   // the houses and the low walls in clay and brick (hvWallMat reads the chunks' uv as hvA)
      const hG = new THREE.Group(); hise.addTo(hG, hvM, true, true); sceneryGroup.add(hG);
      for (const o of hG.children) { const q = o.geometry; q.setAttribute('hvA', q.attributes.uv); q.deleteAttribute('uv'); }
    }
    scen.addTo(sceneryGroup, matV, true, true); const tla0 = sceneryGroup.children.length; tlaCh.addTo(sceneryGroup, gMat, false, true); const tlaMr = sceneryGroup.children.slice(tla0); zimM.push(hvStranMat(pMat.clone(), ZI, true)); pavCh.addTo(sceneryGroup, zimM[zimM.length - 1], false, true);   // (tlaCh: the gardens, lawns, scrub and trodden paths, over the ground and with its texture; pavCh: what OSM has as paving stones, with the road's)
    crowdFinish(CR, root, out);
    // the ground last among the opaque things: what stands in front of it is in the depth buffer already, so the hidden ground is not shaded
    for (const m of tlaMr) m.renderOrder = 0.05;   // (the areas laid on the terrain first: under them it is not shaded a second time)
    root.traverse(m => {
      if (!m.isMesh) return; if (m.material === gMat && m.renderOrder === 0) m.renderOrder = 0.1;
      if (zimM.includes(m.material) && m.geometry.attributes.color) m.geometry.attributes.color.noSeason = true;   // (the snow on these is the materials' own)
    });
    // the plants without leaves in winter (z) and in leaf again: the meshes, their places and colours stay, the unit shape in them changes, and with
    // it their shadow's (a shadow copy has the places of its plants; the holes between the leaves, js/render-senca.js, are not for bare twigs)
    let GOLE = null;
    const hvGoli = (z) => {
      const vse = [...TK, ...(TB || [])];
      if (!GOLE) {
        GOLE = []; const V = new Map(), M = new Map(), I = [], shrani = (o, k, s) => GOLE.push({ o, k, s, A: Object.assign({}, o.geometry.attributes), ix: o.geometry.index }); vse.forEach((t, i) => V.set(t.base.attributes.position, i % TK.length));
        root.traverse(o => { if (o.isInstancedMesh) I.push(o); });
        for (const o of I) { const k = V.get(o.geometry.attributes.position); if (k !== undefined) { shrani(o, k, false); M.set(o.instanceMatrix, k); } }
        for (const o of I) if (M.has(o.instanceMatrix) && !V.has(o.geometry.attributes.position)) shrani(o, M.get(o.instanceMatrix), true);
        GOLE.g = new Map();
      }
      const gola = (k, st) => { const q = k * 3 + st; if (!GOLE.g.has(q)) GOLE.g.set(q, hvGolo(k, st)); return GOLE.g.get(q); };
      for (const t of vse) t.base.userData.open = z ? 1 : 0;
      for (const e of GOLE) {
        const g = e.o.geometry, n = z ? gola(e.k, e.s ? 2 : LOD.tier > 0 ? 0 : 1) : e; for (const a in e.A) g.setAttribute(a, n.A[a]); g.setIndex(n.ix);
        if (z) { e.d = e.o.customDepthMaterial; e.o.customDepthMaterial = undefined; } else if (e.d) e.o.customDepthMaterial = e.d;
      }
    };
    // winter on and off (z), w: how hard it snows, 0..1 (hvFoot, every frame)
    out.dyn.hvZima = (z, w) => {
      if (!ZI.d && out.prehod) { ZI.d = true; hvPrah(root); }
      ZI.k.value = 0.62 + 0.45 * w; if (z && !ZI.p && out.prehod) World.prehod.zimski(root, ZI.p = { value: 1 }); if (z === ZI.on) return; if (z || ZI.on) hvGoli(z); ZI.on = z; if (ZI.p) ZI.p.value = z ? 1 : 0;
      if (z && !ZI.t.value) ZI.t.value = ownTex(hvSnegTex());
      for (const m of zimM) { const D = Object.assign({}, m.defines); if (z) D.HV_SNEG = 1; else delete D.HV_SNEG; m.defines = D; m.needsUpdate = true; }
    };
    for (const t of [...TK, ...(TB || [])]) (out.seasonGeos = out.seasonGeos || []).push([t.base, t.mat]);   // (the leaves take the season's colours also while the plants stand bare)
    if (opts && opts.season === 'winter') out.dyn.hvZima(true, 0);   // (before the first programs are compiled)
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, windows: nWin, doors: nDoor, tandirs: TANDIR.length, bank: NAS.length, stone: nStone, fans: nFans, wall: WS.length, stranske: SC ? SC.n : 0, stebricki: nPost, rob, luknje: nLuknje };   // (read by the tests)
    return out;
  }

  /* the contact shading of the shared drawing (aoTex) lies upside down, its dark side a metre off the wall: this track's strips are
     turned round, once, before the first frame. Nothing is done once the shared picture is right (as in js/world-kagerod.js) */
  const hvFoot = (out) => {
    const d = out.dyn || (out.dyn = {}), e0 = d.ext; let done = false;
    d.ext = (t, car, cam, race) => {
      if (!done) { done = true; out.root.traverse(m => { if (m.name !== 'ao' || !m.material.map || !m.material.map.flipY) return; const u = m.geometry.attributes.uv; for (let k = 1; k < u.array.length; k += 2) u.array[k] = 1 - u.array[k]; u.needsUpdate = true; }); }
      const w = clamp((race && race.rain) || 0, 0, 1), z = out.seasonKey === 'winter';   // (in winter the rain is snow: nothing gets wet)
      if (d.hvZima && out.seasonKey) d.hvZima(z, w); if (d.hvMok) d.hvMok(z ? 0 : w);
      if (e0) e0(t, car, cam, race);
    };
    return out;
  };

  World.ext.hiva = (scene, tex, opts) => hvFoot(buildHiva(scene, tex, opts));
  World.keep('hvClash', 'hiva'); World.keep('hvVerge', 'hiva'); World.keep('hvZid', 'hiva');   // (all three hold the whole built world: World.build frees them when another track is built)
})();
