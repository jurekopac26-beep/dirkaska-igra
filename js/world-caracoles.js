/* =========================================================================
   WORLD — Los Caracoles (theme 'caracoles') and its terrain helpers: its own builder (World.ext.caracoles), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (LOD, T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, TAU, atSf, box, parkedCar, brookMat, clamp, cone, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl, gable, ico, lerp, propFloorTable, rng,
    roadsideProps, rock, rpHash, sstep, tuftWindMat, valueNoise2, vary, parkOn
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ================= LOS CARACOLES (theme 'caracoles') =================
     Los Caracoles (Chile): the road to the Los Libertadores pass up its 29 numbered curves, from the Juncalillo river (~2200 m) to Portillo and
     the Laguna del Inca (~2870 m), on a clear afternoon of the Andean summer: bare slopes of grey, rust and ochre scree under steep crags, tufts of
     yellow bunch grass, green cushion plants up high, old snowfields on the shady (south-facing) slopes and in the gullies above the road. Built
     on Vršič's corridor (vrPrep and the terrain helpers read the same forms: def.dem, def.lc, def.lakes, def.bridges, def.bld), with a look of its
     own: the ground colours and the summer snow (caCol, caSnow), the plants and the boulders, two concrete avalanche galleries over the road
     (def.galleries: their roofs fade while the followed car is inside, as Monaco's tunnel), the old Transandine railway with its snow sheds
     (def.rail), Portillo (the yellow hotel by the lake, the Octagon, the ski lifts: def.lifts), a numbered sign before every curve (as on the
     real road) and chevrons round the hairpins, trucks waiting at both ends of the closed road. */
  const CACOL = [0, 0, 0], CA_SNC = [1.03, 1.05, 1.1];
  const CAN = { i: -1, d: 1e9, dd: 1e9, h: 0, env: 1e9 };   // caNear: nearest sample, its distance, the distance beyond the nearest barrier, blended road height, the ground's ceiling
  function caNear(x, z) {   // as vrNear, but every sample's height is carried across along its own grade (the road's height at the foot of the perpendicular):
    // by a leg the blend is that leg's height, between two legs of a hairpin ladder it passes smoothly from one to the other (no seam where the
    // nearest leg changes); env: the highest the ground may lie under every part of the road around (0.3 m below it inside its barriers, rising
    // behind them: gently for 5 m, then at 2 in 1)
    const P = API.VR, cx = Math.floor(x / API.VRHC) - P.cx0, cz = Math.floor(z / API.VRHC) - P.cz0, ds = T.ds;
    let ws = 0, hs = 0, bd = 1e9, bi = -1, bdd = 1e9, env = 1e9;
    for (let b = Math.max(0, cz - 2); b <= Math.min(P.ncz - 1, cz + 2); b++) for (let a = Math.max(0, cx - 2); a <= Math.min(P.ncx - 1, cx + 2); a++) {
      const L = P.cells[b * P.ncx + a]; if (!L) continue;
      for (let q = 0; q < L.length; q++) {
        const i = L[q], dx = x - T.px[i], dz = z - T.pz[i], al = dx * T.tx[i] + dz * T.tz[i], lat = dx * T.nx[i] + dz * T.nz[i], ex = Math.max(0, Math.abs(al) - ds), d = Math.sqrt(lat * lat + ex * ex);
        if (d >= 64) continue;
        const dd = Math.max(0, d - (lat > 0 ? T.br[i] : T.bl[i])), hc = T.hy[i] + T.grade[i] * clamp(al, -2 * ds, 2 * ds), k = 1 / (dd + 1.5), wq = k * k * k * k * (d < 48 ? 1 : sstep(64, 48, d));
        ws += wq; hs += wq * hc;
        if (d < bd) { bd = d; bi = i; }
        if (dd < bdd) bdd = dd;
        const e = hc - 0.3 + (dd < 5 ? 0.2 * dd * dd : 5 + 2 * (dd - 5)); if (e < env) env = e;
      }
    }
    CAN.i = bi; CAN.d = bd; CAN.dd = bdd; CAN.h = bi < 0 ? 0 : hs / ws; CAN.env = env;
    return CAN;
  }
  function caH(x, z) {   // terrain height (as vrH, on caNear: the road's blend near it, the real terrain farther out; never above the road around)
    const n = caNear(x, z), i = n.i, dd = n.dd; let h;
    if (i < 0) h = API.vrFar(x, z);
    else { const hr = n.h - 0.3, V = API.VR; if (dd <= 1) h = hr; else { const f = API.vrFar(x, z), bl = V.blend ? sstep(1, V.blend, dd) : API.vrBlend(dd);   // (V.blend: a pass whose real slope starts closer to the road, Canaries')
      if (V.sea === null) h = lerp(hr, f, bl);
      else if (V.brS && V.brS[i]) h = lerp(hr, Math.min(f, V.sea - 2.2), sstep(1, 3, dd));   // (by the sea: under the bridge the sea floor right past the parapets,
      else h = lerp(hr, f, f < V.sea + 1 ? sstep(1, 7, dd) : bl); } }                       //  beside a causeway a steep bank down into the water)
    const pads = API.VR.pads; for (let k = 0; k < pads.length; k++) { const p = pads[k], d = Math.hypot(x - p.x, z - p.z), pb = p.b || 12; if (d < p.r + pb) h = lerp(p.h, h, sstep(p.r, p.r + pb, d)); }   // level plots: the car parks, the named buildings
    for (const b of API.VR.gul) {   // the stream bed under the bridge (as vrH)
      if (i < 0 || Math.abs(i - b.i) * T.ds > b.half + 30) continue;
      const dx = x - b.x, dz = z - b.z, al = Math.abs(dx * b.tx + dz * b.tz), lat = Math.abs(dx * b.nx + dz * b.nz);
      if (al < b.half + 14 && lat < 60) h = Math.min(h, lerp(h, b.y, sstep(60, 22, lat)) + Math.max(0, al - b.bw / 2) * 1.2);
    }
    if (i >= 0) h = Math.min(h, n.env);
    const B = API.caBank; if (B && B.T === T) h = B.f(x, z, h);   // (the shared world of the passes: the ground kept under its banks between the hairpins' legs, js/world-prelaz.js)
    if (API.STG) h = API.vrStubH(x, z, h, i >= 0 ? dd : 999);   // the side roads: the ground levelled under them
    if (API.VR.hfix) h = API.VR.hfix(x, z, h, i >= 0 ? dd : 999);   // a world's own shaping of the ground after vrPrep (as vrH; Bâlea: the streams' beds under its bridges)
    return h;
  }
  function caGH(i, j) {   // terrain height at grid vertex (i, j), computed once (VR.G: the same grid as Vršič's)
    const G = API.VR.G; i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const k = j * G.nx + i; let h = G.h[k];
    if (h !== h) { h = caH(G.x0 + i * API.VRC, G.z0 + j * API.VRC); if (T.def.prostDoOgraje) h = API.vrClear(G.x0 + i * API.VRC, G.z0 + j * API.VRC, h); G.h[k] = h; G.dd[k] = CAN.i >= 0 ? CAN.dd : 999; }   // (def.prostDoOgraje: js/world-vrsic.js vrClear)
    return h;
  }
  function caGround(x, z) {   // height of the terrain mesh surface (the same two triangles per cell as the tiles)
    const G = API.VR.G, gx = clamp((x - G.x0) / API.VRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / API.VRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (u + v <= 1) { const a = caGH(i, j); return a + u * (caGH(i + 1, j) - a) + v * (caGH(i, j + 1) - a); }
    const d = caGH(i + 1, j + 1); return d + (1 - u) * (caGH(i, j + 1) - d) + (1 - v) * (caGH(i + 1, j) - d);
  }
  function caGroundRail(x, z, gh = caGH, hAt = caH) { return API.vrGroundRail(x, z, gh, hAt); }   // the ground as the rule for the rails and the marker posts reads it (js/world-vrsic.js), on this world's terrain
  /* the ground at the foot of the tall retaining walls: under the road it climbs to the leg above on a 5 m grid, and those triangles came out through the wall as a
     row of teeth. The grid's vertices hidden under the road (and the first 2.5 m before the wall) are drawn let down to the slope at the foot, evened along the wall; none is raised,
     none added. Only the drawn tiles: the ground's heights (G.h, caGround), by which the cars and everything on the slope stand, stay. { grid index: height } */
  function caZidTla() {
    const G = API.VR.G, C = API.VRC, N = T.N, w = new Map();
    for (const side of [-1, 1]) {
      const F = new Float32Array(N).fill(NaN), at = (i, o) => { const q = side * ((side > 0 ? T.br[i] : T.bl[i]) + o); return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q); };
      for (let i = 0; i < N; i++) if (at(i, 0.45) - T.hy[i] < -2.6) F[i] = at(i, 4);
      for (let i = 0; i < N; i++) { if (F[i] !== F[i]) continue;
        let e = 1; while (e * T.ds < 9 && F[i - e] === F[i - e] && F[i + e] === F[i + e]) e++;   // (towards the wall's end back to the slope's own height: no gap beside its last panel)
        const t = Math.min(1, (e - 1) * T.ds / 8);
        let a = 0, n = 0; for (let k = Math.max(0, i - 5); k <= Math.min(N - 1, i + 5); k++) if (F[k] === F[k]) { a += F[k]; n++; }
        const b = side > 0 ? T.br[i] : T.bl[i], q = side * (b - 2.5), cx = T.px[i] + T.nx[i] * q, cz = T.pz[i] + T.nz[i] * q, i0 = Math.round((cx - G.x0) / C), j0 = Math.round((cz - G.z0) / C);
        for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
          const gi = i0 + di, gj = j0 + dj; if (gi < 0 || gj < 0 || gi >= G.nx || gj >= G.nz) continue;
          const dx = G.x0 + gi * C - T.px[i], dz = G.z0 + gj * C - T.pz[i], al = Math.abs(dx * T.tx[i] + dz * T.tz[i]), o = side * (dx * T.nx[i] + dz * T.nz[i]) - b;
          if (al > 3 || o < -7.5 || o > 2.5) continue;
          const k = gj * G.nx + gi, u = w.get(k), g0 = caGH(gi, gj), h = lerp(g0, Math.min(g0, a / n + 0.35 * (4 - Math.max(o, 0))), t); if (!u || h < u) w.set(k, h);
        }
      }
    }
    return w;
  }
  function caNizG(x, z, niz) {   // the drawn ground's height with caZidTla's lower vertices (caGround's own triangles)
    const G = API.VR.G, gx = (x - G.x0) / API.VRC, gz = (z - G.z0) / API.VRC, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, d = (a, b) => { const k = b * G.nx + a, q = niz.get(k); return q < G.h[k] ? q - G.h[k] : 0; };
    return caGround(x, z) + (u + v <= 1 ? d(i, j) * (1 - u - v) + d(i + 1, j) * u + d(i, j + 1) * v : d(i + 1, j + 1) * (u + v - 1) + d(i + 1, j) * (1 - v) + d(i, j + 1) * (1 - u));
  }
  function caSlope(x, z) { const a = caGround(x - 2.5, z), b = caGround(x + 2.5, z), c = caGround(x, z - 2.5), d = caGround(x, z + 2.5); return Math.hypot(b - a, d - c) / 5; }
  function caSnow(x, z, A, ny, sz) {   // how much of the old summer snow lies at (x, z) (A: metres above the sea, ny / sz: the ground's up and south
    // components): above ~3350 m on the sunny north faces, from ~2690 m on the shady south faces (the southern hemisphere), in patches and in the
    // hollows, off the steepest faces; and the snowfields WorldCover maps (lc 4)
    const P = API.VR, line = 3020 - 330 * clamp(sz * 2.4, -1, 1) + (P.c4(x, z) - 0.5) * 240;
    const k = sstep(line, line + 160, A) * sstep(0.42, 0.7, ny) * sstep(0.42, 0.66, P.c5(x, z) + 0.3 * sstep(line, line + 450, A));
    const v = Math.max(k, API.vrLCf(x, z, 4) * sstep(0.32, 0.6, ny)); return NAS ? sstep(0.36, 0.64, v) : v;   // (here a patch with an edge: half a patch over a whole slope was a pale pink slope)
  }
  // (1. 1. 2027) this track's ground is darker and greyer than it was: on the screen the sunlit scree came out at a mean of 168 of 255, sand rather
  // than stone. The hue is the measured one (Sentinel-2, #645e54), the darkness an estimate by photographs of the road (docs/proge/caracoles.md)
  const CA_TON = [0.75, 0.783, 0.824], CA_ROB = [0.5, 0.487, 0.465], CA_ROB0 = [0.6, 0.57, 0.52], CA_PRAH = [0.45, 0.44, 0.41], CA_MK = [1.53, 1.84, 2.37], CA_BANK = [0.74, 0.86, 1.05];   // (the last two: what the ground turns to beside the road, here and on the tracks that borrow this function)
  /* the scree's broad streaks down the fall line (as on the real slopes: rust to purple, grey-green, paler and darker ones side by side): smooth noise of the
     place itself (no shared draws), averaged up and down the real slope, on a 10 m grid filled where it is asked. Two fields, each about -1 to 1: the hue, the lightness */
  const CA_PC = 10; let PRG = null;
  const caSum = (i, j, k) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; };
  const caSumG = (x, z, L, k) => { const u = x / L, v = z / L, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b);
    return lerp(lerp(caSum(i, j, k), caSum(i + 1, j, k), a), lerp(caSum(i, j + 1, k), caSum(i + 1, j + 1, k), a), b); };
  function caProgaV(x, z, k, O) {   // the node k at (x, z): the mean of the noise along the fall line, 60 m up and 60 m down
    const P = API.VR, D = P.D, W = D.nx, d = P.dem; let a = 0, b = 0, n = 0;
    for (const dir of [-1, 1]) {
      let X = x, Z = z;
      for (let q = 0; q < 6; q++) {
        if (q || dir > 0) { a += caSumG(X, Z, 21, 1); b += caSumG(X, Z, 13, 2); n++; }
        const gx = clamp((X - D.x0) / D.cell, 0, D.nx - 1.001), gz = clamp((Z - D.z0) / D.cell, 0, D.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = j * W + i;
        const sx = (d[o + 1] - d[o]) * (1 - v) + (d[o + W + 1] - d[o + W]) * v, sz = (d[o + W] - d[o]) * (1 - u) + (d[o + W + 1] - d[o + 1]) * u, l = Math.hypot(sx, sz);
        if (l < 0.03 * D.cell) break;   // (level ground: no fall line)
        X += sx / l * 10 * dir; Z += sz / l * 10 * dir;
      }
    }
    O.a[k] = clamp(a / n * 2.6, -1, 1); O.b[k] = clamp(b / n * 2.8, -1, 1);
  }
  const CAPG = [0, 0];
  function caProga(x, z) {
    const G = API.VR.G; if (!PRG || PRG.G !== G) { const nx = Math.ceil(G.nx * API.VRC / CA_PC) + 2, nz = Math.ceil(G.nz * API.VRC / CA_PC) + 2; PRG = { G, nx, nz, a: new Float32Array(nx * nz).fill(NaN), b: new Float32Array(nx * nz) }; }
    const O = PRG, gx = clamp((x - G.x0) / CA_PC, 0, O.nx - 1.001), gz = clamp((z - G.z0) / CA_PC, 0, O.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * O.nx + i;
    for (let q = 0; q < 4; q++) { const n = k + (q & 1) + (q >> 1) * O.nx; if (O.a[n] !== O.a[n]) caProgaV(G.x0 + (i + (q & 1)) * CA_PC, G.z0 + (j + (q >> 1)) * CA_PC, n, O); }
    const f = (A) => lerp(lerp(A[k], A[k + 1], u), lerp(A[k + O.nx], A[k + O.nx + 1], u), v);
    CAPG[0] = f(O.a); CAPG[1] = f(O.b); return CAPG;
  }
  function caCol(x, z, h, ny, sz, dd, sx) {   // ground colour (times the grey grit map): the scree and rock in grey-brown, banded with rust and ochre (the
    // volcanic layers of the range), pale with ash here and there, darker and banded on the steep faces; on the slopes the scree's fans and runnels down the
    // fall line (sx, sz: the ground's east and south components); straw in patches where the bunch grass grows (lc 1: thin on the scree, the tufts
    // themselves are the plants), olive under the shrubs (lc 2), gravel yards in Portillo (lc 3), the summer snow, a trodden gravel verge
    const P = API.VR, A = h + P.D.base, m = P.c1(x, z), q = P.c2(x, z), r = P.c3(x, z), f = P.n4(x, z);
    const gr = API.vrLCf(x, z, 1), sh = API.vrLCf(x, z, 2), se = API.vrLCf(x, z, 3);
    let R = 0.575, G = 0.555, B = 0.53;
    const kb = NAS ? 0.28 : 1, rust = kb * sstep(0.6, 0.86, m), och = kb * sstep(0.58, 0.84, q) * (1 - 0.6 * rust), dark = sstep(0.6, 0.84, r), ash = sstep(0.6, 0.86, P.c4(x * 1.4, z * 1.4)) * (1 - rust) * (1 - dark);
    R = lerp(R, 0.62, rust); G = lerp(G, 0.5, rust); B = lerp(B, 0.43, rust);
    R = lerp(R, 0.68, och); G = lerp(G, 0.6, och); B = lerp(B, 0.48, och);
    R = lerp(R, 0.45, dark * 0.75); G = lerp(G, 0.44, dark * 0.75); B = lerp(B, 0.43, dark * 0.75);
    R = lerp(R, 0.69, ash * 0.6); G = lerp(G, 0.68, ash * 0.6); B = lerp(B, 0.65, ash * 0.6);
    R += (f - 0.5) * 0.09; G += (f - 0.5) * 0.085; B += (f - 0.5) * 0.08;
    const st = sstep(0.8, 0.52, ny);   // the steep faces: rock in bands along the height
    const hz = Math.hypot(sx || 0, sz), fan = sstep(0.12, 0.3, hz) * (1 - st);   // the scree slopes: fans of fresher, paler scree and darker runnels down the fall line
    if (fan > 0 && !NAS) { const u = (z * (sx || 0) - x * sz) / hz, w = Math.sin(u * 0.23 + P.c5(x, z) * 6 + P.n2(x, z) * 4), k = w * fan * (0.06 + 0.09 * P.n3(x, z)); R += k; G += k * 0.97; B += k * 0.92; }
    if (st > 0) { const band = 0.5 + 0.5 * Math.sin(A / 7.5 + P.c2(x * 0.4, z * 0.4) * 7), k = 0.8 + 0.18 * band; R = lerp(R, 0.57 * k + rust * 0.06, st); G = lerp(G, 0.53 * k, st); B = lerp(B, 0.5 * k, st); }
    const gk = gr * sstep(0.4, 0.78, P.n2(x * 1.9, z * 1.9)) * 0.55 * (1 - 0.7 * st);
    R = lerp(R, 0.69, gk); G = lerp(G, 0.64, gk); B = lerp(B, 0.5, gk);
    R = lerp(R, 0.52, sh * 0.6); G = lerp(G, 0.52, sh * 0.6); B = lerp(B, 0.35, sh * 0.6);
    R = lerp(R, 0.68, se * 0.5); G = lerp(G, 0.65, se * 0.5); B = lerp(B, 0.6, se * 0.5);
    if (CAT) { const wg = Math.min(1, gr + sh), ws = Math.min(se, 1 - wg), wb = 1 - wg - ws, T0 = CAT.trava, T1 = CAT.golo, T2 = CAT.pozidano;   // (Realizem G: the
      // measured hue on the scree, the rock and the bunch grass, by WorldCover's class; the snow and the trodden verge below keep the game's own)
      R *= T0[0] * wg + T1[0] * wb + T2[0] * ws; G *= T0[1] * wg + T1[1] * wb + T2[1] * ws; B *= T0[2] * wg + T1[2] * wb + T2[2] * ws; }
    if (NAS) { const g = caProga(x, z), kp = 0.35 + 0.65 * sstep(0.1, 0.3, hz), a = g[0] * kp, b = g[1] * kp, v = (1 + 0.15 * b) * (1 - 0.16 * st);   // (st: the steep rock darker and greyer. The scree's streaks: a > 0 rust brown, a < 0 grey-green; b paler or darker)
      R *= CA_TON[0] * v * (1 + (a > 0 ? 0.03 : 0.026) * a + 0.015 * b); G *= CA_TON[1] * v * (1 + (a > 0 ? -0.016 : -0.01) * a); B *= CA_TON[2] * v * (1 + (a > 0 ? -0.03 : 0.012) * a - 0.02 * b + 0.04 * st); }
    const sn = caSnow(x, z, A, ny, sz); R = lerp(R, CA_SNC[0], sn); G = lerp(G, CA_SNC[1], sn); B = lerp(B, CA_SNC[2], sn);
    if (dd < 4) { const t = sstep(4, 0.5, dd) * 0.45 * (1 - sn), E = NAS ? CA_ROB : CA_ROB0; R = lerp(R, E[0], t); G = lerp(G, E[1], t); B = lerp(B, E[2], t); }
    CACOL[0] = R; CACOL[1] = G; CACOL[2] = B; return CACOL;
  }
  function caGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, each coloured as in caTileGeo)
    const G = API.VR.G, gx = clamp((x - G.x0) / API.VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / API.VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const nx = -(caGH(ii + 1, jj) - caGH(ii - 1, jj)) / (2 * API.VRC), nz = -(caGH(ii, jj + 1) - caGH(ii, jj - 1)) / (2 * API.VRC), l = Math.hypot(nx, 1, nz), c = (API.VR.col || caCol)(G.x0 + ii * API.VRC, G.z0 + jj * API.VRC, h, 1 / l, nz / l, G.dd[jj * G.nx + ii], nx / l);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function caTileOn(ti, tj) {   // 0: none, 1: full tile (5 m cells), 2: coarse outer ring (10 m cells, in the haze); round the finish wider (the Laguna del Inca)
    const G = API.VR.G, L = API.VRC * API.VRT, x = G.x0 + (ti + 0.5) * L, z = G.z0 + (tj + 0.5) * L, d = API.vrDist(x, z), f = API.VR.fin, df = Math.hypot(x - f[0], z - f[1]);
    return d < 300 ? 1 : d < 430 || df < 560 ? 2 : 0;
  }
  function caTileGeo(ti, tj, st, niz) {   // one 100 m terrain tile (every st-th grid vertex), as vrTileGeo, coloured by caCol (or the road's own, VR.col: the Moki Dugway's); niz: caZidTla's lower vertices
    const G = API.VR.G, gh = !niz ? caGH : (i, j) => { const h = caGH(i, j), q = niz.get(j * G.nx + i); return q < h ? q : h; }, m = API.VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * API.VRT, j0 = tj * API.VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * API.VRC, z = G.z0 + j * API.VRC, h = gh(i, j);
      let nx = -(gh(i + st, j) - gh(i - st, j)) / (2 * API.VRC * st), nz = -(gh(i, j + st) - gh(i, j - st)) / (2 * API.VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = (API.VR.col || caCol)(x, z, h, ny, nz, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)], nx); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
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
  let caATex = null, caAKey = '', caA2Tex = null, caA2Key = '';   // (the board atlases, made once and reused by every build of the road)
  function caAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): LARGADA (the start), META (the finish), CP1-CP4 with the altitude, the Portillo sign, the race's banner
    const key = cps.join('|') + '|' + finA; if (caATex && caAKey === key) return caATex;
    if (caATex) caATex.dispose(); caAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('LARGADA', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(312, 142, 400, 100); txt('META', 512, 196, 96, '#111', 380);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#1e5c9a'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#5a3a22'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#efe3c8'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt('PORTILLO', 512, 812, 58, '#f3ead6', 900); txt(finA, 512, 862, 46, '#f3ead6', 900);
    x.fillStyle = '#f2f2ee'; x.fillRect(0, 896, 1024, 64); x.fillStyle = '#d52b1e'; x.fillRect(0, 960, 1024, 64); x.fillStyle = '#0039a6'; x.fillRect(0, 896, 128, 64);   // (the Chilean flag's colours)
    x.fillStyle = '#fff'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 9 : 22; x.lineTo(64 + Math.cos(a) * rr, 928 + Math.sin(a) * rr); } x.fill();
    txt('SUBIDA LOS CARACOLES', 576, 930, 54, '#16181c', 860); txt('29 CURVAS · RUTA 60', 512, 994, 44, '#fff', 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (caATex = t);
  }
  const CA_BOARDS = [['PORTILLO', '#1d4f9a'], ['LAGUNA DEL INCA', '#1d4f9a'], ['PASO LOS LIBERTADORES', '#1f6b3a'], ['HOTEL', '#7a2a1c'], ['RÍO JUNCALILLO', '#1d4f9a'], ['MIRADOR LOS CARACOLES', '#6b4a22'], ['ZONA DE AVALANCHAS', '#e2b21a'], ['ARGENTINA  →', '#1f6b3a']];
  function caAtlas2(curves) {   // the small signs: rows 0-3, the curves' numbers (8 a row, 128 x 128: a white board, CURVA and the number, as on the real road) and two chevrons;
    // rows 4-7, the place boards (two a row, 512 x 128)
    const key = curves.length; if (caA2Tex && caA2Key === key) return caA2Tex;
    if (caA2Tex) caA2Tex.dispose(); caA2Key = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w, wt) => { x.fillStyle = col; x.font = (wt || 900) + ' ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    curves.forEach((cv, k) => { const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128;
      x.fillStyle = '#16181c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f5f0'; x.fillRect(x0 + 7, y0 + 7, 114, 114);
      txt('CURVA', x0 + 64, y0 + 30, 24, '#16181c', 108, 700); txt(String(k + 1), x0 + 64, y0 + 80, 64, '#16181c', 110); });
    for (const [k, dir] of [[30, 1], [31, -1]]) {   // the chevrons: black arrows on yellow, pointing the way the road turns
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#f1c21b'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#16181c';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); } }
    CA_BOARDS.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, warn = bg === '#e2b21a';
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = warn ? '#16181c' : '#f2f2ee'; x.lineWidth = 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      txt(n, x0 + 256, y0 + 66, 54, warn ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (caA2Tex = t);
  }
  // a frost-split block of this track's scree (rock's arguments and the same random draws, so nothing after it moves): a ball cut by eleven
  // planes, their edges worn a little (the normals of the planes that meet there are mixed), each face its own shade, the foot dusty
  const BLOK = {};
  // the surfaces' own relief, drawn in the shader (no vertices, no draw calls). caNoise: smooth noise in the plane and in space
  const caNoise = 'float cH( vec3 p ) { p = fract( p * vec3( 0.1031, 0.103, 0.0973 ) ); p += dot( p, p.yzx + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }\n' +
    'float cN( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); vec2 e = vec2( 0.0, 1.0 );\n' +
    '  return mix( mix( mix( cH( i ), cH( i + e.yxx ), f.x ), mix( cH( i + e.xyx ), cH( i + e.yyx ), f.x ), f.y ), mix( mix( cH( i + e.xxy ), cH( i + e.yxy ), f.x ), mix( cH( i + e.xyy ), cH( i + e.yyy ), f.x ), f.y ), f.z ); }\n';
  // the scenery's material (ouCutMat's), and on the boulders and crags (blok: their normals are half as long, that is their mark) broken rock: beds,
  // joints, a rough grain. It fades with the distance, its mean brightness is 1
  function caRockMat(m) {
    const ob = m.onBeforeCompile;
    m.onBeforeCompile = (sh, q) => { ob(sh, q);
      // (three's Lambert is lit at the vertices and gets no camera position: the distance and the sun's direction come from the vertex shader)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCaR;\nvarying float vCaD;\nvarying vec3 vCaL;')
        .replace('void main() {', 'void main() {\n vCaR = step( dot( normal, normal ), 0.5 ); vCaL = vec3( 0.4, 0.8, 0.4 );\n#if NUM_DIR_LIGHTS > 0\n vCaL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz;\n#endif')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvCaD = - mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCaR;\nvarying float vCaD;\nvarying vec3 vCaL;\n' + caNoise +
          // the rock's height at a point: beds, lumps, and two sets of joints
          'float caJ( float d, float m ) { return ( 1.0 - smoothstep( 0.0, 0.015 + 0.06 * m, abs( fract( d ) - 0.5 ) ) ) * smoothstep( 0.5, 0.72, m ); }\n' +
          // (at o: the same rock a step towards the sun: the warp w and the joints' masks m are so smooth that the two points share them)
          'float caRk( vec3 w, vec3 m ) { float y = w.y + 0.32 * w.x - 0.14 * w.z;\n' +
          '  float j = max( caJ( ( w.x * 0.86 - w.y * 0.28 + w.z * 0.42 ) * 0.62, m.x ), max( caJ( ( w.z * 0.9 - w.x * 0.38 + w.y * 0.2 ) * 0.55, m.y ), 0.8 * caJ( y * 0.8, m.z ) ) );\n' +
          '  return 0.5 * cN( vec3( w.x * 0.4, y * 3.2, w.z * 0.4 ) ) + 0.5 * cN( w * 2.6 ) - 0.45 * j; }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif ( vCaR > 0.99 && vCaD < 130.0 ) { float f = 1.0 - smoothstep( 50.0, 130.0, vCaD ), nf = 1.0 - smoothstep( 14.0, 45.0, vCaD ); vec3 p = vOuW; float a = cN( p * 1.3 ), b = cN( p * 1.3 + 17.0 ); vec3 w = p + 0.55 * vec3( a, b, 0.5 + 0.7 * ( a - b ) );\n' +
          '  float ja = cN( p * 0.7 + 3.0 ), jb = cN( p * 0.7 + 23.0 ); vec3 jm = vec3( ja, jb, 0.5 + 0.7 * ( jb - ja ) ); float h = caRk( w, jm ), s = h - caRk( w + normalize( vCaL ) * 0.09, jm );\n' +
          '  float g = cN( vOuW * 8.0 ) - 0.5, g2 = nf > 0.0 ? cN( vOuW * 25.0 ) - 0.5 : 0.0;\n' +
          '  diffuseColor.rgb *= mix( 1.0, clamp( ( 0.86 + 0.32 * h + 0.9 * s + 0.16 * g + 0.2 * nf * g2 ), 0.4, 1.35 ), f ); }'); };
    m.customProgramCacheKey = () => 'ouCutCaR';
    return m;
  }
  // the verge's material, and on the retaining walls' faces (their uv's x is moved by 1000: no ground lies that far) a cast wall: panels of
  // 5 m, lifts of 1.25 m, the drains' holes with the wet run under them, streaks down from the coping. The sizes are assumptions (OpenStreetMap has no walls)
  /* the scree this road lies in (this track only): angular stones of 3 to 45 cm lying close together, 8.2 m to a tile (1.6 cm a pixel). The shared
     ground texture is grit of 8 cm a pixel, so near the car the ground was smooth and its relief looked like sand. r: the stone's own grey (one half
     on average, so far off nothing changes), g: its height, b: warm or cool. Its own generator: no random draw of the track moves */
  let caGrusT = null;
  function caGrusTex() {
    if (caGrusT) return caGrusT;
    const S = 512, H = new Float32Array(S * S), C = new Float32Array(S * S), Q = new Float32Array(S * S), d = new Uint8Array(S * S * 4), r = rng(60101);
    for (let k = 0; k < S * S; k++) { H[k] = 0.08 + r() * 0.05; C[k] = 0.36 + r() * 0.12; Q[k] = 0.5; }
    const kamen = (px, py, rr) => {
      const n = 5 + Math.floor(r() * 3), a0 = r() * 6.2832, ax = r() * 6.2832, fl = r() * 0.4, ton = 0.5 + (r() - 0.56) * 0.32, hue = r(), tx = (r() - 0.5) * 0.5, ty = (r() - 0.5) * 0.5, ht = Math.min(0.8, 0.14 + rr * 0.055), E = [];
      for (let k = 0; k < n; k++) { const a = a0 + (k + (r() - 0.5) * 0.7) / n * 6.2832; E.push([Math.cos(a), Math.sin(a), rr * (0.7 + r() * 0.3) * (1 - fl * Math.abs(Math.cos(a - ax)))]); }
      for (let v = Math.floor(py - rr - 2); v <= Math.ceil(py + rr + 2); v++) for (let u = Math.floor(px - rr - 2); u <= Math.ceil(px + rr + 2); u++) {
        const dx = u + 0.5 - px, dy = v + 0.5 - py, k = (((v % S) + S) % S) * S + ((u % S) + S) % S; let e = 1e9; for (const q of E) e = Math.min(e, q[2] - dx * q[0] - dy * q[1]);   // (e: how far inside the nearest face)
        const cov = clamp(e + 0.5, 0, 1); if (cov <= 0) { if (e > -1.7) C[k] *= 0.84; continue; }   // the dark gap around it
        const g = ht * (0.55 + 0.45 * Math.min(1, e / (rr * 0.42))) + (dx * tx + dy * ty) / rr * ht * 0.5;
        H[k] = lerp(H[k], 0.12 + g, cov); C[k] = lerp(C[k], ton * (0.95 + r() * 0.1), cov); Q[k] = lerp(Q[k], hue, cov); } };
    for (const [n, a, b] of [[9000, 1, 2.2], [2600, 2.2, 4], [420, 4, 7], [46, 7, 11], [5, 11, 15]]) for (let k = 0; k < n; k++) kamen(r() * S, r() * S, a + (b - a) * r() * r());
    let m = 0, q = 0; for (let k = 0; k < S * S; k++) { m += C[k]; q += Q[k]; } m /= S * S; q /= S * S;
    for (let k = 0; k < S * S; k++) { const o = k * 4; d[o] = clamp(C[k] / m * 0.5, 0, 1) * 255; d[o + 1] = clamp(H[k], 0, 1) * 255; d[o + 2] = clamp(Q[k] - q + 0.5, 0, 1) * 255; d[o + 3] = 255; }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
    return (caGrusT = t);
  }
  // ... laid over a ground material by the place in the world, its stones lit by their height towards the sun. E, W: that material's own names for the
  // relief light and for the snow (js/world-pikes.js pkGroundMat, js/world-sled.js). Not on the lowest quality: two more readings of a texture a pixel
  function caGrusMat(m, E, W, st) {
    if (!NAS || (API.LOD && API.LOD.tier === 0)) return m;
    const ob = m.onBeforeCompile, k = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { ob.call(m, sh, r); sh.uniforms.caGr = { value: caGrusTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCaG;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec2 w = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;' +
        ' vCaG = vec3( w / 8.2 + 0.35 * vec2( sin( w.x * 0.021 + w.y * 0.013 ) + sin( w.y * 0.037 ), sin( w.y * 0.019 - w.x * 0.011 ) + sin( w.x * 0.041 ) ),' +   // (bent a little, so that the tiles do not stand in rows)
        ' 0.8 + 0.1 * ( sin( w.x * 0.083 + 2.0 * sin( w.y * 0.031 ) ) + sin( w.y * 0.097 + 2.0 * sin( w.x * 0.027 ) ) ) );' +
        ' vCaG.z *= smoothstep( 0.38, 0.62, abs( normalize( mat3( modelMatrix ) * normal ).y ) ); }');   // (laid from above: on a wall or a cliff the stones would be drawn out into stripes)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCaG;\nuniform sampler2D caGr;').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 g = texture2D( caGr, vCaG.xy ).rgb;' +
        ' float f = vCaG.z * ( 1.0 - ' + W + ' )' + (st ? ' * ( 1.0 - 0.75 * ' + st + ' )' : '') + ';' +
        ' diffuseColor.rgb *= mix( vec3( 1.0 ), 2.0 * g.r * ( 1.0 + ( g.b - 0.5 ) * vec3( 0.12, 0.0, -0.1 ) ), f );\n#if NUM_DIR_LIGHTS > 0\n' +
        ' vec3 l = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; float o = length( l.xz );' +
        ' ' + E + ' += ( g.g - texture2D( caGr, vCaG.xy + l.xz / max( o, 1e-3 ) * 0.006 ).g ) * 1.5 * min( o / max( l.y, 0.2 ), 2.0 ) * f;\n#endif\n}'); };
    m.customProgramCacheKey = () => 'caGrus3' + k;
    return m;
  }
  // the verge's gravel picture, this track's own copy, with the mean colour that is left of it on the screen: the verge's shader takes only its light and dark
  // (js/world-sled.js), while the shared layer between the road and the land (js/world-prehod.js) took its sand brown too: a yellow strip along the edge lines
  let caGritT = null; const caGrit = () => { if (!caGritT) { caGritT = API.vrGritTex().clone(); caGritT.needsUpdate = true; caGritT.avgCol = [0.765, 0.775, 0.79]; } return caGritT; };
  function caWallMat(m) {
    const ob = m.onBeforeCompile, k = m.customProgramCacheKey();   // (js/world-sled.js's look of the open ground stays under it)
    m.onBeforeCompile = (sh, r) => { ob.call(m, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCaW;\nvarying vec2 vCaU;\nvarying float vCaD;').replace('#include <project_vertex>', '#include <project_vertex>\nvCaW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vCaU = uv * 10.0; vCaD = - mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCaW;\nvarying vec2 vCaU;\nvarying float vCaD;\n' + caNoise)
        .replace('#include <color_fragment>', '#include <color_fragment>\nif ( vCaU.x > 8000.0 ) { vec2 q = vCaU - vec2( 10000.0, 0.0 ); float f = 1.0 - smoothstep( 60.0, 200.0, vCaD );\n' +
          '\n#if __VERSION__ >= 300 || defined( GL_OES_standard_derivatives )\n  vec2 aw = max( fwidth( q ), vec2( 0.004 ) );\n#else\n  vec2 aw = vec2( max( vCaD * 0.002, 0.004 ) );\n#endif\n' +   // (WebGL 1 has fwidth by an extension only, asked for below; without it a pixel's width from the distance)
          '  vec2 k = vec2( abs( fract( q.x / 5.0 ) - 0.5 ) * 5.0, abs( fract( q.y / 1.25 ) - 0.5 ) * 1.25 ), e = vec2( 2.5, 0.625 ) - k;\n' +
          '  float jx = ( 1.0 - smoothstep( 0.02, 0.03 + aw.x, e.x ) ) * min( 1.0, 0.05 / aw.x ), jy = ( 1.0 - smoothstep( 0.01, 0.02 + aw.y, e.y ) ) * min( 1.0, 0.03 / aw.y );\n' +
          '  float pan = cH( vec3( floor( q.x / 5.0 ), floor( q.y / 1.25 ), 3.0 ) ), st = cN( vec3( q.x * 2.3, q.y * 0.16, 1.0 ) ), s2 = cN( vec3( q.x * 7.0, q.y * 0.3, 9.0 ) ), bl = cN( vec3( q * 0.45, 5.0 ) );\n' +
          '  vec2 h = vec2( ( fract( q.x / 5.0 ) - 0.5 ) * 5.0, fract( q.y / 3.75 ) * 3.75 - 2.9 ); float hole = 1.0 - smoothstep( 0.03, 0.06 + aw.x, length( h ) ), run = step( h.y, 0.0 ) * ( 1.0 - smoothstep( 0.04, 0.2, abs( h.x + 0.06 * ( s2 - 0.5 ) ) ) ) * exp( h.y * 1.1 );\n' +
          '  float c = ( 0.88 + 0.2 * pan ) * ( 0.8 + 0.3 * st + 0.06 * s2 ) * ( 0.92 + 0.16 * bl ) * ( 1.0 - 0.45 * jx ) * ( 1.0 - 0.25 * jy ) * ( 1.0 - 0.3 * run ) * ( 1.0 - 0.55 * hole );\n' +
          '  diffuseColor.rgb *= 1.8 * mix( 1.0, c * 1.06, f ); }'); };
    m.customProgramCacheKey = () => 'caWall3' + k; m.extensions = Object.assign({}, m.extensions, { derivatives: true });
    return m;
  }
  // the streams' water: js/world.js's brookMat, its edge broken up among the stones (the bed's wet gravel shows through). The hue is the river's own,
  // measured (docs/proge/caracoles.md: a milky grey green against the brown scree); the current (long streaks drifting down, a darker thread down the
  // middle), the wet stones that stand in it and the white water behind them are an assumption. caC: the camera; three.js r128 gives a Lambert material
  // no cameraPosition (it stays zero), so brookMat mirrored the whole sky everywhere and the water looked like pale concrete
  function caWater(U) {
    const m = brookMat(U), ob = m.onBeforeCompile;
    m.onBeforeCompile = (sh, q) => { ob(sh, q);
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float ac = fract( vBr.x * 0.5 ) * 2.0, u = abs( ac * 2.0 - 1.0 ), a = bn( vBw.xz * 0.55 ), b = bn( vBw.xz * 1.9 + 7.0 ), e = 0.55 + 0.45 * a + 0.12 * ( b - 0.5 );\n' +
        '  if ( u > e ) discard;\n' +
        '  float fd = 1.0 - smoothstep( 40.0, 140.0, length( cameraPosition - vBw ) ), fl = vBr.y - uT * 1.1, w1 = bn( vec2( ac * 5.0 + a * 2.0, fl * 0.35 ) ), w2 = bn( vec2( ac * 15.0 + b * 1.5, fl * 0.9 ) ), rs = bn( vBw.xz * 2.1 + 31.0 ), w3 = bn( vec2( ac * 27.0 + a * 3.0, fl * 1.5 ) );\n' +
        '  float mid = 1.0 - smoothstep( 0.0, 0.75 * e, u ), white = ( 0.8 * smoothstep( 0.5, 0.78, rs ) * smoothstep( 0.25, 0.65, w2 ) + 0.95 * smoothstep( 0.4, 0.78, w1 * 0.45 + w2 * 0.55 ) ) * ( 0.45 + 0.95 * w3 );\n' +
        '  diffuseColor.rgb *= mix( 1.0, 0.62 + 0.55 * w1 + 0.3 * w2, fd ) * ( 1.08 - 0.3 * mid );\n' +
        '  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.78, 0.8, 0.78 ), min( 1.0, white ) * mix( 0.4, 0.85, fd ) );\n' +
        '  float caS = 0.9 * smoothstep( 0.77, 0.82, rs ) * fd; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.25, 0.235, 0.21 ) * ( 0.7 + 0.6 * b ), max( caS, 0.8 * smoothstep( e - 0.22, e, u ) ) ); }')
        .replace(/\bcameraPosition\b/g, 'caC').replace('void main() {', 'void main() {\nvec3 caC = ( vec4( - viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz;'); };
    m.customProgramCacheKey = () => 'brookCa5';
    return m;
  }
  function blokMesh(n) {   // the directions of an octahedron split n times on each edge: { v, f }
    if (BLOK[n]) return BLOK[n];
    const v = [], f = [], id = new Map(), at = (x, y, z) => { const l = Math.hypot(x, y, z), k = [x, y, z].map(q => Math.round(q / l * 1e4)).join(); if (!id.has(k)) { id.set(k, v.length); v.push([x / l, y / l, z / l]); } return id.get(k); };
    for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) { const P = (a, b) => at(sx * a, sy * b, sz * (n - a - b));
      for (let a = 0; a < n; a++) for (let b = 0; b < n - a; b++) { f.push([P(a, b), P(a + 1, b), P(a, b + 1)]); if (a + b < n - 1) f.push([P(a + 1, b), P(a + 1, b + 1), P(a, b + 1)]); } }
    return BLOK[n] = { v, f };
  }
  /* a finer rock (docs/proge/caracoles.md): its full mesh only within 16 m of the road, a coarser one farther out, where no difference is seen; no face that lies wholly
     under the drawn ground tla(x, z), which was a third of them (drawn again for the shadows). Without tla (the knocked-over one) whole */
  function blok(g, cx, cy, cz, rx, ry, rz, rot, col, r_, jit, tla) {
    API.rock(new API.GB(), cx, cy, cz, rx, ry, rz, rot, col, r_, jit);   // (the draws)
    const R = API.rng(1 + Math.floor(API.rpHash(Math.round(cx * 7) + 3, Math.round(cz * 7) + 11) * 1e6)), blizu = !tla || (n => n.i >= 0 && n.dd < 16)(API.vrNear(cx, cz)), M = blokMesh(blizu ? (rx > 2 ? 5 : rx > 0.6 ? 3 : 2) : rx > 2 ? 3 : 2), c = Math.cos(rot), s = Math.sin(rot), pl = [];
    for (let k = 0; k < 11; k++) { const y = k === 0 ? 0.95 : 1 - 2 * (k + 0.5) / 11, a = k * 2.4 + R() * 0.9, h = Math.sqrt(1 - y * y); pl.push([Math.cos(a) * h, y, Math.sin(a) * h, 0.5 + 0.42 * R(), 0.8 + R() * 0.32]); }
    const vs = M.v.map(d => {
      let r = 1; const q = pl.map(p => { const e = d[0] * p[0] + d[1] * p[1] + d[2] * p[2], t = e > 0.05 ? p[3] / e : 9; r = Math.min(r, t); return t; });
      let nx = 0, ny = 0, nz = 0, k = 0, w = 0; q.forEach((t, j) => { const e = Math.exp(-(t - r) / 0.012); nx += pl[j][0] * e; ny += pl[j][1] * e; nz += pl[j][2] * e; k += pl[j][4] * e; w += e; });
      if (w < 0.05) { nx += d[0]; ny += d[1]; nz += d[2]; k += 1; w += 1; }
      nx /= rx; ny /= ry; nz /= rz; const l = Math.hypot(nx, ny, nz) || 1, y = d[1] * r, m = (k / w) * (0.94 + 0.12 * R()) * (0.8 + 0.3 * API.sstep(-0.5, 0.35, y));
      return { y, p: [cx + (d[0] * r * rx) * c - (d[2] * r * rz) * s, cy + y * ry, cz + (d[0] * r * rx) * s + (d[2] * r * rz) * c], n: [(nx * c - nz * s) / l, ny / l, (nx * s + nz * c) / l].map(e => e * 0.5), c: [col[0] * m, col[1] * m, col[2] * m] }; });
    for (const v of vs) v.pod = v.y < -0.45 || !!tla && v.p[1] < tla(v.p[0], v.p[2]) - 0.3;
    for (const [a, b, e] of M.f) { const A = vs[a], B = vs[b], C = vs[e]; if (A.pod && B.pod && C.pod) continue; g.triON(A.p, B.p, C.p, A.n, B.n, C.n, [cx, cy, cz], A.c, B.c, C.c); }   // (none of the faces in the ground)
  }
  function caIzmera(C, k, hue, m) {   // the colour at C[k..k+2] pulled by m to a measured hue (0xrrggbb or a colour [r, g, b]), its own brightness kept
    const H = hue.length ? hue : [hue >> 16 & 255, hue >> 8 & 255, hue & 255], L = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b, f = L(C[k], C[k + 1], C[k + 2]) / (L(H[0], H[1], H[2]) || 1);
    for (let q = 0; q < 3; q++) C[k + q] += (H[q] * f - C[k + q]) * m;
  }
  /* the shared roadside bands (goreRob: the chase camera's plants and patches, js/world-chase-bt6.js, bt13, bt28, bt66), put right for this road in place, no vertex
     more (docs/proge/caracoles.md, »Rastje in lise ob cesti«): the patches take the measured ground's hue, the bunch grass is five blades instead of a five-sided cone
     and as grey-brown as the grass Sentinel-2 sees, a cushion plant is flat and olive above 2600 m and a dry grey-brown shrub below it */
  function caRobPopravi(root, base) {
    const st = { lise: 0, sopi: 0, blazine: 0, grmi: 0 };
    root.updateMatrixWorld(true);
    root.traverse((m) => {
      if (!m.isMesh || !m.userData.rob || !m.geometry.attributes.color) return;
      const g = m.geometry, C = g.attributes.color, c = C.array, P = g.attributes.position, p = P.array, N = g.attributes.normal, e = m.matrixWorld.elements;
      if (C.itemSize === 4) {   // a faded patch: mostly the ground's own hue, the lighter and darker ones stay so
        for (let i = 0; i < C.count; i++) { const k = i * 4, G = caGCol(p[i * 3] + e[12], p[i * 3 + 2] + e[14]); caIzmera(c, k, G, 0.75); for (let q = 0; q < 3; q++) if (c[k + q] > G[q]) c[k + q] += (G[q] - c[k + q]) * 0.6; }   // (the light ones no pale dots)
        st.lise++; C.needsUpdate = true; return;
      }
      if (g.index || !N || N.itemSize !== 3) return;
      const nT = P.count / 3, top = (t) => { let b = t * 9; for (const o of [t * 9 + 3, t * 9 + 6]) if (p[o + 1] > p[b + 1]) b = o; return b; };
      for (let t = 0; t < nT;) {   // (a cone: a run of triangles with one apex)
        const a = top(t), ax = p[a], ay = p[a + 1], az = p[a + 2]; let n = 1;
        while (t + n < nT && n < 8) { const b = top(t + n); if (p[b] !== ax || p[b + 1] !== ay || p[b + 2] !== az) break; n++; }
        const r = c[a], gr = c[a + 1], bl = c[a + 2], sop = n === 5 && bl < 0.8 * r, zel = n === 6 && bl < 0.85 * gr;   // (bt6: a tuft has five sides, a cushion or a low shrub six)
        if (!(sop || zel)) { t += n; continue; }
        let by = Infinity, cx = 0, cz = 0; for (let k = t * 9; k < (t + n) * 9; k += 3) if (p[k + 1] < by) by = p[k + 1];
        let R = 0, nb = 0; for (let k = t * 9; k < (t + n) * 9; k += 3) if (p[k + 1] !== ay) { cx += p[k]; cz += p[k + 2]; nb++; }
        cx /= nb; cz /= nb; for (let k = t * 9; k < (t + n) * 9; k += 3) if (p[k + 1] !== ay) R = Math.max(R, Math.hypot(p[k] - cx, p[k + 2] - cz));
        const visoko = ay + e[13] + base > 2600;
        for (let q = 0; q < n; q++) {
          const o = (t + q) * 9;
          if (sop || NAS && !visoko) {   // a blade: from the tuft's foot out over its rim, its lit side up (the camera is above it; here also the low shrubs' six broad sprays, smooth brown eggs before)
            const f = (q + 0.35 * Math.sin(ax * 7.1 + q * 2.3)) / n * TAU, dx = Math.cos(f), dz = Math.sin(f), h = (ay - by) * (0.8 + 0.2 * Math.sin(az * 5.3 + q * 1.7)) * (NAS && sop ? 1.25 : 1), w = R * (sop ? NAS ? 0.36 : 0.3 : NAS ? 0.34 : 0.5), rr = R * (NAS && sop ? 1.3 : NAS ? 0.85 + 0.25 * Math.sin(az * 3.7 + q * 2.9) : 0.95), te = NAS && zel ? 0.74 : 1;   // (te: a low shrub is darker than the grass)
           
            const V = [cx - dx * R * 0.1 + dz * w, by, cz - dz * R * 0.1 - dx * w, cx - dx * R * 0.1 - dz * w, by, cz - dz * R * 0.1 + dx * w, cx + dx * rr, by + h, cz + dz * rr];
            const lo = NAS ? [r * 0.5 * te, gr * 0.56 * te, bl * 0.56 * te] : [r * 0.72, gr * 0.72, bl * 0.72], hi = [r * te, gr * te, bl * te];
            for (let k = 0; k < 9; k++) { p[o + k] = V[k]; c[o + k] = (k < 6 ? lo : hi)[k % 3]; }
            for (let k = 0; k < 9; k += 3) { N.array[o + k] = -dx * 0.3; N.array[o + k + 1] = 0.95; N.array[o + k + 2] = -dz * 0.3; caIzmera(c, o + k, NAS && zel ? 0x5f6049 : 0x60584d, NAS ? sop ? 0.8 : 0.85 : 0.6); }
          } else for (let k = 0; k < 9; k += 3) {
            const vrh = p[o + k + 1] === ay, nx = vrh ? 0 : (p[o + k] - cx) / R, nz = vrh ? 0 : (p[o + k + 2] - cz) / R, l = Math.hypot(nx, 0.8, nz);
            N.array[o + k] = nx / l; N.array[o + k + 1] = 0.8 / l; N.array[o + k + 2] = nz / l;   // (rounded, no longer a pyramid)
            if (vrh) p[o + k + 1] = by + (ay - by) * (visoko ? 0.7 : 0.8);
            caIzmera(c, o + k, 0x60584d, visoko ? 0.5 : 0.9);
          }
        }
        st[sop ? 'sopi' : visoko ? 'blazine' : 'grmi']++; t += n;
      }
      P.needsUpdate = C.needsUpdate = N.needsUpdate = true;
    });
    return st;
  }
  function caPlantGeo(kind) {   // unit plants (height 1; the instances scale and tint them): 0 a tuft of bunch grass (coirón), 1 a low Andean shrub, 2 a cushion plant
    // (llareta: a hard green mound on the rocks), 3 a boulder half sunk in the scree, 4 a few stones of the scree
    const g = new GB(), R = rng(740 + kind), rs = API.ROCK_SMOOTH;
    if (kind === 0) {   // seven blades from a tight base, leaning out, straw with green-grey hearts
      const base = [0.62, 0.6, 0.36], tip = [0.95, 0.86, 0.56];
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + R() * 0.6, lean = 0.22 + R() * 0.2, hh = 0.75 + R() * 0.25, bx = Math.cos(a) * 0.05, bz = Math.sin(a) * 0.05, tx = Math.cos(a) * lean, tz = Math.sin(a) * lean, ox = -Math.sin(a) * 0.07, oz = Math.cos(a) * 0.07;
        g.triO([bx - ox, 0, bz - oz], [bx + ox, 0, bz + oz], [tx, hh, tz], base, [tx * 0.5, hh * 0.2, tz * 0.5], base, tip); g.triO([bx - ox, 0, bz - oz], [tx, hh, tz], [bx + ox, 0, bz + oz], base, [-tx, hh * 0.4, -tz], tip, base); }
    } else if (kind === 5) {   // (this road's edge) a bunch of coirón: twenty narrow blades in three rings (NIZKA: ten, a little wider), the outer ones nearly lying down, olive at the foot, straw at the tips
      const C = [[0.17, 0.19, 0.11], [0.92, 0.85, 0.62]], [n0, n1, n2] = LOD.tier === 0 ? [5, 3, 2] : [9, 7, 4];
      for (let k = 0; k < n0 + n1 + n2; k++) {
        const u = k < n0 ? 0 : k < n0 + n1 ? 1 : 2, a = (k - [0, n0, n0 + n1][u] + R() * 0.8) / [n0, n1, n2][u] * TAU, le = [0.48, 0.28, 0.08][u] + R() * 0.17, hh = [0.3, 0.6, 0.8][u] + R() * 0.2, c = Math.cos(a), q = Math.sin(a), wb = (0.05 + R() * 0.02) * (LOD.tier === 0 ? 1.35 : 1), ox = -q * wb, oz = c * wb, t = 0.84 + R() * 0.3;
        const b0 = [c * 0.06 - ox, 0, q * 0.06 - oz], b1 = [c * 0.06 + ox, 0, q * 0.06 + oz], tp = [c * le, hh, q * le], lo = C[0].map(v => v * t), hi = C[1].map(v => v * t);
        g.triO(b0, b1, tp, lo, [c * 3, -1, q * 3], lo, hi); g.triO(b0, b1, tp, lo, [-c * 3, 3, -q * 3], lo, hi); }
    } else if (kind === 1 && NAS) {   // a low shrub of thin twigs: a dark heart, eighteen folded sprays over it, paler at the tips (two faces each, seen from above and from the side)
      API.ROCK_SMOOTH = true; ico(g, 0, 0.26, 0, 0.34, 0.8, [0.27, 0.265, 0.2], R, 0.35);
      for (let k = 0; k < 18; k++) {
        const e = Math.acos(1 - (k + 0.5) / 18 * 0.96), a = k * 2.39996 + R() * 0.5, c = Math.cos(a) * Math.sin(e), q = Math.sin(a) * Math.sin(e), y = Math.cos(e), r0 = 0.2, r1 = 0.46 + R() * 0.2, w = 0.1 + R() * 0.05, px = -Math.sin(a) * w, pz = Math.cos(a) * w, t = 0.8 + R() * 0.4;
        const lo = [0.34 * t, 0.33 * t, 0.24 * t], hi = [0.6 * t, 0.58 * t, 0.44 * t], A = [c * r0 - px, 0.2 + y * r0 - 0.04, q * r0 - pz], B = [c * r0 + px, 0.2 + y * r0 - 0.04, q * r0 + pz], M = [c * (r0 + 0.08), 0.2 + y * r0 + 0.07, q * (r0 + 0.08)], V = [c * r1, 0.2 + y * r1 * 0.95, q * r1], inn = [c * 0.1, -0.6, q * 0.1];
        g.triO(A, M, V, lo, inn, lo, hi); g.triO(M, B, V, lo, inn, lo, hi); }
    } else if (kind === 1) {   // three soft grey-olive lumps
      API.ROCK_SMOOTH = true; const col = [0.46, 0.47, 0.32];
      ico(g, 0, 0.45, 0, 0.42, 0.9, col, R, 0.3); ico(g, 0.3, 0.32, 0.14, 0.3, 0.85, [col[0] * 0.92, col[1] * 0.95, col[2] * 0.9], R, 0.35); ico(g, -0.26, 0.3, -0.16, 0.3, 0.85, [col[0] * 1.08, col[1] * 1.06, col[2]], R, 0.35);
    } else if (kind === 2) {   // a flat, deep olive-green dome, lumpy
      API.ROCK_SMOOTH = true; ico(g, 0, 0.33, 0, 0.5, 0.72, [0.31, 0.37, 0.16], R, 0.2); ico(g, 0.24, 0.27, 0.1, 0.3, 0.7, [0.29, 0.35, 0.15], R, 0.22); ico(g, -0.2, 0.25, -0.16, 0.26, 0.66, [0.35, 0.41, 0.19], R, 0.22);
    } else if (kind === 3) { API.ROCK_SMOOTH = false; (NAS ? blok : rock)(g, 0, 0.3, 0, 0.6, 0.62, 0.5, 0, [0.66, 0.6, 0.53], R, 0.3); }
    else {   // three stones of the scree, sunk in it (the unit about a metre across; 15 faces each, the foot darker, the top lit): grey, rust, dark
      const C = [[0.64, 0.6, 0.55], [0.63, 0.52, 0.45], [0.5, 0.48, 0.47]];
      for (let k = 0; k < 3; k++) {
        const a0 = R() * TAU, d = k ? 0.22 + R() * 0.28 : 0, cx = Math.cos(a0) * d, cz = Math.sin(a0) * d, rx = k ? 0.09 + R() * 0.08 : 0.15 + R() * 0.07, ry = rx * (0.55 + R() * 0.35), t = 0.9 + R() * 0.2;
        const col = C[Math.floor(R() * 3)].map(v => v * t), lo = col.map(v => v * 0.68), hi = col.map(v => v * 1.14), B = [], M = [], top = [cx + (R() - 0.5) * rx * 0.4, ry, cz + (R() - 0.5) * rx * 0.4], inn = [cx, ry * 0.2, cz];
        for (let q = 0; q < 5; q++) { const a = (q + (R() - 0.5) * 0.6) / 5 * TAU, f = 0.8 + R() * 0.4; B.push([cx + Math.cos(a) * rx * f, -ry * 0.25, cz + Math.sin(a) * rx * f]); M.push([cx + Math.cos(a) * rx * f * 0.85, ry * 0.45, cz + Math.sin(a) * rx * f * 0.85]); }
        for (let q = 0; q < 5; q++) { const j = (q + 1) % 5; g.quadO(B[q], B[j], M[j], M[q], col, inn, null, [lo, lo, col, col]); g.triO(M[q], M[j], top, col, inn, col, hi); }
      }
    }
    if (NAS && kind >= 3) for (let k = 0; k < g.C.length; k += 3) { const l = (g.C[k] + g.C[k + 1] + g.C[k + 2]) / 3; g.C[k] = 0.78 * (0.6 * l + 0.4 * g.C[k]); g.C[k + 1] = 0.775 * (0.6 * l + 0.4 * g.C[k + 1]); g.C[k + 2] = 0.76 * (0.6 * l + 0.4 * g.C[k + 2]); }   // (this track's stones: the scree's own grey, docs/proge/caracoles.md)
    if (NAS && (kind < 3 || kind === 5)) for (let k = 0; k < g.C.length; k += 3) caIzmera(g.C, k, 0x60584d, [0.6, 0.6, 0.7, 0, 0, 0.25][kind]);   // (this track's plants: towards the grass Sentinel-2 sees here, docs/proge/caracoles.md)
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere();
    if (kind === 5) { const Q = geo.attributes.position, N = geo.attributes.normal; for (let k = 0; k < N.count; k++) { const x = Q.getX(k) * 0.7, z = Q.getZ(k) * 0.7, l = Math.hypot(x, 0.9, z); N.setXYZ(k, x / l, 0.9 / l, z / l); } }   // (lit from above as one tuft: blade by blade it looked like a brown cup)
    if (NAS && kind === 2) { geo.computeBoundingBox(); geo.userData.treeH = geo.boundingBox.max.y - geo.boundingBox.min.y; }   // (still a bush to js/world.js treeGeo, which goes by green alone: its shared corners and its simple shadow)
    return geo;
  }
  // a truck (a tractor and its semi-trailer, 16.5 m; x along it, the cab at +x): for the queues at the closed road (scenery)
  function caTruck(g, x, y, z, rot, cab, box_, tarp) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => [x + c * u - s * v, z + s * u + c * v], K = [0.07, 0.07, 0.08], S = [0.55, 0.56, 0.58];
    { const [px, pz] = P(6.6, 0); box(g, px, y + 1.0, pz, 2.4, 2.1, 2.5, rot, cab, null, true); box(g, px - c * 0.3, y + 3.1, pz - s * 0.3, 1.8, 0.7, 2.4, rot, cab, null, true);   // the cab and its sleeper roof
      const [wx, wz] = P(7.82, 0); box(g, wx, y + 1.95, wz, 0.06, 0.95, 2.2, rot, [0.14, 0.18, 0.22], null, true); box(g, wx, y + 0.55, wz, 0.1, 0.45, 2.3, rot, [0.75, 0.76, 0.78], null, true); }   // windscreen, grille
    { const [px, pz] = P(5.0, 0); box(g, px, y + 0.6, pz, 1.4, 0.35, 2.3, rot, K, null, true); }   // (the chassis behind the cab)
    { const [px, pz] = P(-1.4, 0); box(g, px, y + 1.25, pz, 13.4, 2.75, 2.5, rot, box_, tarp || box_, true); box(g, px, y + 0.95, pz, 13.4, 0.3, 2.46, rot, K, null, true); }   // the trailer
    for (const u of [6.8, 4.6, 3.3, -5.4, -6.7, -8.0]) for (const v of [-1.05, 1.05]) { const [px, pz] = P(u, v); box(g, px, y, pz, 1.0, 1.0, 0.45, rot, K, null, true); }
    for (const v of [-1.3, 1.3]) { const [px, pz] = P(7.5, v); box(g, px, y + 2.2, pz, 0.1, 0.35, 0.22, rot, S, null, true); }   // mirrors
  }
  // the parked cars of the car parks (as Vršič's)
  function caCar(g, x, y, z, rot, col) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return parkedCar(g, x, y, z, rot, col);   // (the car: parkedCar in js/world.js; true = one of the race's own cars stands here, P12)
  }
  // the knockable roadside posts: white with a black top, the tall orange snow poles from Portillo's height on (col 1)
  function caProps(out, spots, prof) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30, alt = (i) => T.hy[i] + API.VR.D.base;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: (i) => (alt(i) > 2760 ? 1 : 0), exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }
  // an Andean condor (x forward, wingspan ~3.6 m): the black body, the white ruff round the neck, the bare grey head, broad black wings with the
  // white band on top and the spread primaries at their tips, held flat with a little dihedral (it soars, it hardly ever flaps), a short tail
  function caCondorGeo() {
    const g = new GB(), K = [0.07, 0.07, 0.08], Wh = [0.92, 0.92, 0.9], Hd = [0.62, 0.5, 0.48], R = rng(2981);
    API.ROCK_SMOOTH = true; ico(g, 0, 0, 0, 0.32, 0.5, K, R, 0.1); API.ROCK_SMOOTH = false;
    box(g, 0.32, -0.07, 0, 0.36, 0.2, 0.3, 0, K); cyl(g, 0.52, -0.08, 0, 0.11, 0.12, 6, Wh); box(g, 0.66, -0.06, 0, 0.2, 0.13, 0.12, 0, Hd);   // body, the ruff, the head
    for (const sd of [-1, 1]) {
      const r0 = 0.18 * sd, r1 = 1.75 * sd, y1 = 0.16, A = [0.2, 0, r0], B = [-0.32, 0, r0], C = [-0.24, y1, r1], D = [0.26, y1, r1 * 0.98];
      g.quadO(A, B, C, D, K, [0, -1, sd * 0.9]); g.quadO(A, B, C, D, K, [0, 1, sd * 0.9]);   // the wing, both faces
      g.quadO([-0.02, 0.012, r0 * 1.4], [-0.3, 0.012, r0 * 1.4], [-0.24, y1 + 0.012, r1 * 0.8], [-0.02, y1 + 0.012, r1 * 0.8], Wh, [0, -1, sd * 0.8]);   // the white band on top
      for (let k = 0; k < 4; k++) { const z = r1 * (1.02 + k * 0.035), x = 0.2 - k * 0.14; g.triO([x, y1, r1 * 0.97], [x - 0.12, y1, r1 * 0.97], [x - 0.02, y1 + 0.04, z + 0.28 * sd], K, [x, y1 - 1, r1]); }   // the primaries
    }
    g.triO([-0.3, 0, -0.16], [-0.3, 0, 0.16], [-0.72, 0.02, 0], K, [-0.4, -1, 0]); g.triO([-0.3, 0, -0.16], [-0.72, 0.02, 0], [-0.3, 0, 0.16], K, [-0.4, 1, 0]);   // the tail
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function caCondors(C, t, car) {   // the condors circle on a thermal; once the followed car is 260 m away from it, they find the next one 160 m ahead of the
    // car (out of the camera's view), so the car comes up under them; no car: over the start, posed by t alone
    if (car) { const dx = car.x - C.ax, dz = car.z - C.az; if (dx * dx + dz * dz > 260 * 260 || C.t == null) { const h = car.h || 0; C.ax = car.x + Math.cos(h) * 160; C.az = car.z + Math.sin(h) * 160; C.ay = car.roadY || 0; } }
    else { C.ax = C.x0; C.az = C.z0; C.ay = C.y0; }
    C.t = t;
    for (const b of C.L) {
      const a = b.ph + t * b.sp, cx = C.ax + b.ox, cz = C.az + b.oz, m = b.m;
      m.position.set(cx + Math.cos(a) * b.r, C.ay + b.h + Math.sin(t * 0.21 + b.ph) * 5, cz + Math.sin(a) * b.r);
      m.rotation.set(-b.bank * Math.sign(b.sp), -(a + Math.sign(b.sp) * Math.PI / 2), 0, 'YXZ');
    }
  }
  /* Realizem G (docs/realizem/paket-g.md, docs/proge/caracoles.md): the band 8-60 m from the road as tools/proga-podatki.py `cover` measured it
     (ESA WorldCover 2021, 5 m cells, 232 sections of 50 m; Sentinel-2 summer colours; the frame of js/geo.js, whose def.lc grass lies on
     WorldCover's with a correlation of 0.82 by cell, no shift). Bare rock and scree 76.5 % (golo), grass 22.1 %, built-up 1.3 %, shrubs 0.1 %,
     no trees, no water and no snow in the band (the game's summer snow lies higher, beyond it). The climate (Köppen–Geiger, Beck et al. 2018) is ET (tundra) for the high Andes
     at 2400–3200 m: Sarricolea, Herrera-Ossandón and Meseguer-Ruiz 2017 (Climatic regionalisation of continental Chile, Journal of Maps 13(2),
     66–73, doi 10.1080/17445647.2016.1259592) give the high Andes of central Chile the polar climates, ET the predominant, by their elevation;
     the class of the road's own cell is not read off a map (Beck et al.'s and their maps could not be downloaded here). Nothing reads podnebje yet. Only the hue moves (World.rastje.MOC, the brightness kept), on the ground's vertex colours by class; no plant and no draw call more. */
  // the watercourses by the road (OpenStreetMap's waterway=river and stream within 70 m of the centre line, ODbL; read 25. 12. 2026; the frame of the
  // track's points, whole metres, simplified to 1 m; the pieces with tunnel=yes left out): [kind (0 the Río Juncalillo, 1 a stream, 2 a stream with
  // intermittent=yes: its dry bed), culvert mouths (1 at the first point, 2 at the last: a tunnel=yes piece goes on there), x, z, x, z ...]
  const STRUGE = [
    [0, 1, 1963, -1787, 1957, -1779, 1943, -1748, 1937, -1723, 1929, -1714],
    [0, 0, 902, -762, 898, -730, 891, -717, 877, -704, 867, -685, 861, -682],
    [0, 0, 823, -602, 820, -584, 816, -568, 799, -549, 795, -541, 792, -533, 791, -518, 787, -511, 777, -501, 774, -495, 769, -490, 768, -475, 769, -455, 767, -449],
    [0, 0, 667, -264, 667, -258, 660, -238, 659, -221, 656, -212, 648, -207, 648, -196, 649, -186, 646, -181, 639, -176, 636, -170, 632, -147, 634, -138, 631, -123, 619, -99, 615, -86, 598, -73, 584, -65, 569, -52, 557, -37, 556, -31, 548, -23, 533, -12, 526, -12],
    [0, 0, 287, 185, 271, 192, 255, 196, 246, 200, 236, 207, 213, 218, 201, 218, 191, 215, 179, 203, 165, 185, 156, 166, 113, 117, 91, 107, 78, 106],
    [0, 0, -64, 52, -139, 14, -152, 15],
    [1, 2, 2059, -1731, 2051, -1737, 2035, -1742, 2005, -1741],
    [1, 2, 2006, -1576, 1990, -1587, 1982, -1590, 1977, -1595, 1970, -1606, 1964, -1609],
    [1, 0, 1256, -754, 1245, -748, 1245, -735],
    [1, 2, 1195, -683, 1174, -668, 1149, -656, 1133, -630, 1101, -609, 1092, -600, 1068, -588, 1051, -554, 1051, -539, 1033, -513, 1022, -485, 998, -465],
    [1, 2, 2048, -1650, 2037, -1655, 2026, -1668, 2016, -1677],
    [1, 2, 1841, -1383, 1827, -1403, 1804, -1424],
    [2, 0, 1408, -2075, 1429, -2041, 1440, -2007, 1460, -1972, 1469, -1961],
    [2, 2, 1480, -1947, 1488, -1935, 1502, -1923, 1524, -1914, 1536, -1902],
    [2, 1, 1549, -1866, 1555, -1845, 1573, -1820],
    [2, 1, 1846, -1833, 1846, -1796],
    [1, 1, 841, -408, 823, -416, 811, -418, 789, -416],
    [1, 1, 1763, -1454, 1730, -1461],
    [1, 1, 1935, -1629, 1928, -1636, 1921, -1655, 1915, -1666, 1909, -1671],
    [1, 1, 1977, -1699, 1958, -1705, 1948, -1712],
    [1, 1, 1979, -1724, 1963, -1715, 1948, -1712, 1939, -1709, 1927, -1707],
    [1, 0, 2289, -2255, 2283, -2250, 2257, -2240, 2232, -2234, 2222, -2228, 2208, -2199, 2206, -2173, 2203, -2156, 2203, -2141, 2199, -2122, 2185, -2105],
    [1, 2, 2003, -1868, 2000, -1851, 1990, -1830, 1984, -1812, 1975, -1803],
    [2, 0, 1879, -2330, 1871, -2297],
    [2, 2, 1860, -2233, 1858, -2220, 1854, -2210, 1852, -2162],
    [2, 1, 1847, -2004, 1842, -1948],
    [2, 2, 1843, -1925, 1843, -1913, 1848, -1895]];
  let NAS = false;   // true only while this track is built: the calmer scree and stones of docs/proge/caracoles.md (the other worlds that use caCol and caPlantGeo keep theirs, to the number)
  let CAT = null;   // { trava, golo, pozidano }: the measured hue's multipliers (null: the game's own colours, to the number)
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.caracoles) {
    World.rastje.MERITVE.caracoles = { podnebje: 'ET', lat: -32.86507, lon: -70.154635, delez: { drevesa: 0, trava: 0.221, pozidano: 0.013, golo: 0.765, grmovje: 0.001 },
      barva: { trava: 0x60584d, pozidano: 0x6c6156, golo: 0x645e54 }, drevesa: [] };
  }
  function caRastje(def) {   // the multipliers, from the game's own ground colours on each class 8-60 m from the road (as World.rastje's barvaTrave: every 8 m)
    const W = World.rastje; if (!W || !W.aktivna || !W.aktivna(def)) return null;
    const M = W.MERITVE[def.id], G = API.VR.G, L = API.VRC * API.VRT, s = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], hx = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
    for (let z = G.z0; z < G.z0 + G.ntz * L; z += 8) for (let x = G.x0; x < G.x0 + G.ntx * L; x += 8) {
      const c = API.vrLC(x, z), k = c === 1 || c === 2 ? 0 : c === 0 ? 1 : c === 3 ? 2 : -1; if (k < 0) continue;
      const d = API.vrDist(x, z); if (d < 8 || d > 60) continue;
      const g = caGCol(x, z), S = s[k]; S[0] += g[0]; S[1] += g[1]; S[2] += g[2]; S[3]++;
    }
    const m = (S, h) => S[3] ? W.mnozilnik([S[0] / S[3], S[1] / S[3], S[2] / S[3]], hx(h), W.MOC) : [1, 1, 1];
    return { trava: m(s[0], M.barva.trava), golo: m(s[1], M.barva.golo), pozidano: m(s[2], M.barva.pozidano) };
  }

  function buildCaracoles(scene, tex, opts) {
    const R = rng(2911), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    if (NAS && World.cesta && World.cesta.PROGE && World.cesta.PROGE.caracoles) Object.assign(World.cesta.PROGE.caracoles, { prah: CA_PRAH, bankina: CA_BANK });   // (the dust along the asphalt: the grey of this scree, it was sand yellow; bankina: the gravel in the asphalt's broken edge, the shoulder's mean colour (0.482, 0.468, 0.444) by CA_MK: read off the points alone it was a brown line along the road)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: [], dust: [0.76, 0.69, 0.6] };
    API.vrPrep();
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base;
    P.c1 = valueNoise2(711, 150); P.c2 = valueNoise2(712, 64); P.c3 = valueNoise2(713, 210); P.c4 = valueNoise2(714, 120); P.c5 = valueNoise2(715, 26);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the galleries ([from, to, the mountain's side, the closed middle's from, to], metres after the start line) per sample
    const galAt = new Int8Array(N), GAL = (def.galleries || []).map(([a, b, sd, c, d]) => ({ s0: sStart + a, s1: sStart + b, sd, c0: c == null ? -1 : sStart + c, c1: c == null ? -1 : sStart + d }));
    for (const G of GAL) for (let s = G.s0; s <= G.s1; s += T.ds / 2) galAt[T.idx(s)] = G.sd;
    // the buildings (def.bld [x, z, length, width, angle, height, kind, name]: kind 0 a building, 1 the hotel, 3 a shed): clear of the road and the
    // lakes; the big unnamed blocks cut down to a size that reads as one building; the named ones get a level plot
    const blds = [];
    for (const b of def.bld || []) {
      let [x, z, L, W, ang, hgt, kind, name] = b; name = name || ''; const Lf = L, Wf = W;
      if (!name) { L = Math.min(L, 48); W = Math.min(W, 26); }
      if (L < 2.5 || W < 2.5) continue;
      const c = Math.cos(ang), s = Math.sin(ang), clear = (L, W) => { for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const px = x + c * u - s * v, pz = z + s * u + c * v, n = API.vrNear(px, pz);
        if ((n.i >= 0 && n.dd < 1.5) || API.vrWater(px, pz).e > -2) return false; } return true; };
      if (clear(L, W)) { const full = (Lf > L || Wf > W) && clear(Lf, Wf); blds.push({ x, z, L, W, L0: full ? Lf : L, W0: full ? Wf : W, ang, hgt, kind, name }); }   // (L0, W0: the whole footprint, where it too stays clear)
    }
    for (const b of blds) if (b.name) { b.pad = { x: b.x, z: b.z, r: Math.hypot(b.L, b.W) / 2 + 2, b: 14, h: caH(b.x, b.z) }; P.pads.push(b.pad); }
    // the car parks: at the finish (beside the road past the line, on the side where the ground lies nearer the road's height) and by the start
    // (the trucks held at the closed road)
    const padBeside = (s, off, r) => { const i = T.idx(s), gd = (sd) => Math.abs(API.vrFar(T.px[i] + T.nx[i] * sd * (off + r), T.pz[i] + T.nz[i] * sd * (off + r)) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 16, h: T.hy[i] - 0.25, sd, i }; };
    const padF = padBeside(sFin + 60, 0, 16); P.pads.push(padF);
    const padS = padBeside(sStart - 70, 0, 13); P.pads.push(padS);
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the buildings and boulders between the camera and the car fade out)
    const matV = caRockMat(API.ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut)); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (buildings, crowds, plots) for the plants and the boulders, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z, hard) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (!(hard && e.late) && dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // (hard: without the late circles, see the railway bridge's ramps)
    API.stubExcl(exclPush);   // (nothing grows or stands on the side roads)
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L0, b.W0) / 2 + (b.name ? 8 : 2.5));
    out.marks = {};   // (where the landmarks stand: the tests look for them)
    for (const b of blds) if (b.name) out.marks[b.name] = [b.x, b.z];
    exclPush(padF.x, padF.z, padF.r + 4); exclPush(padS.x, padS.z, padS.r + 4);

    CAT = null; CAT = caRastje(def);   // (Realizem G: the game's own colours measured first, then every tile takes the measured hue)

    /* ---- terrain tiles, the lakes (the Laguna del Inca's emerald water, two greener ponds by the river) ---- */
    const niz = NAS ? caZidTla() : null; let nFar = 0; const mouths = [], recni = [];   // (the culverts' mouths [x, z, the stream's way out of it])
    const tMat = caGrusMat(API.pkGroundMat(), 'pkE', 'pkW', 'pkSt'), SL = API.sled(T, { ground: niz ? (x, z) => caNizG(x, z, niz) : caGround, gCol: caGCol }), gMat = new THREE.MeshLambertMaterial({ map: API.vrGritTex(), vertexColors: true });   // (SL: the verge where no barrier stands, js/world-sled.js)
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(caTileGeo(ti, tj, on, niz), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
      }
      const wMat = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 60, specular: 0x2a3a44 });   // (the high sun: a brighter glint than Vršič's)
      const wets = [];
      out.lifeAvoid = (x, z, r) => {   // (no animal in the river or its ponds: their turbid water has no picture, by which js/world-zivali.js knows water)
        for (const w of wets) if (Math.hypot(x - w[0], z - w[1]) < w[2] + r) return true;
        return API.vrWater(x, z).e > -r; };
      const siltMat = API.waterMat(tex, { plain: true, vc: true, len: 0.6, amp: 0.6, refl: 0.3, land: 0.9, shal: 0, lap: 0.4 });   // (the river and its ponds: turbid, the colour alone)
      for (const L of P.lakes) {   // a 4 m grid near the road, 8 m farther out, only where the corridor is built
        const big = L.area > 50000, deep = big ? [0.04, 0.26, 0.32] : [0.265, 0.285, 0.262], shal = big ? [0.24, 0.58, 0.54] : [0.345, 0.36, 0.33], sky = big ? [0.5, 0.64, 0.76] : [0.315, 0.34, 0.32];   // (the ponds by the river: its milky grey green, no blue picture)
        const g = new GB(true), uv = (q) => [q[0] / 14, -q[2] / 14], cc = new Map();
        const wc = (x, z) => { const key = Math.round(x) + ',' + Math.round(z); let c = cc.get(key); if (c) return c;
          const e = API.vrWater(x, z).e, ks = 0.4 * sstep(0.55, 0.8, P.n2(x * 2.2, z * 2.2)); c = [0, 1, 2].map(k => lerp(lerp(shal[k], deep[k], sstep(2, big ? 40 : 14, e)), sky[k], ks)); cc.set(key, c); return c; };
        for (let z0 = Math.floor((L.z0 - 8) / 8) * 8; z0 < L.z1 + 8; z0 += 8) for (let x0 = Math.floor((L.x0 - 8) / 8) * 8; x0 < L.x1 + 8; x0 += 8) {
          const d = API.vrDist(x0 + 4, z0 + 4); if (d > 600) continue;
          const cs = d < 320 ? 4 : 8;
          for (let zz = z0; zz < z0 + 8; zz += cs) for (let xx = x0; xx < x0 + 8; xx += cs) {
            if (!(caGround(xx, zz) < L.h + 0.4 || caGround(xx + cs, zz) < L.h + 0.4 || caGround(xx, zz + cs) < L.h + 0.4 || caGround(xx + cs, zz + cs) < L.h + 0.4)) continue;
            const A = [xx, L.h, zz], B = [xx + cs, L.h, zz], C = [xx + cs, L.h, zz + cs], D = [xx, L.h, zz + cs];
            g.quadUp(A, B, C, D, [wc(A[0], A[2]), wc(B[0], B[2]), wc(C[0], C[2]), wc(D[0], D[2])], [uv(A), uv(B), uv(C), uv(D)]); }
        }
        if (!g.empty) { const m = new THREE.Mesh(g.geometry(), big ? wMat : siltMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
      }
      // the Juncalillo and the streams on their lines (STRUGE): a strip of wet gravel and the water on it, draped on the ground; the dry beds the
      // gravel alone. The river passes under the road's bridge down the middle of its gully (P.gul); at the road's verge a stream ends in its culvert
      // (mouths: built with the scenery below). OpenStreetMap gives no widths: ~4 m for the river, ~1.4 m for a stream are assumptions
      const GG = [0, 1, 2, 3].map(() => [new GB(true), new GB(true)]), cW = [0.3, 0.318, 0.292], cF = [0.44, 0.458, 0.432], cB = [0.5, 0.47, 0.42], cD = [0.66, 0.63, 0.57];
      STRUGE.forEach(([kind, ends, ...q], si) => {
        const pts = [], step = kind ? 3 : 6, [gB, gW] = GG[q[0] < 500 ? 0 : q[0] < 1300 ? 1 : q[1] < -1760 ? 3 : 2];
        for (let k = 0; k + 3 < q.length; k += 2) { const n = Math.max(1, Math.ceil(Math.hypot(q[k + 2] - q[k], q[k + 3] - q[k + 1]) / step));
          for (let i = k ? 1 : 0; i <= n; i++) pts.push([lerp(q[k], q[k + 2], i / n), lerp(q[k + 1], q[k + 3], i / n), 0]); }
        for (const p of pts) for (const b of P.gul) { const dx = p[0] - b.x, dz = p[1] - b.z, al = dx * b.tx + dz * b.tz, lat = Math.abs(dx * b.nx + dz * b.nz);
          if (kind === 0 && Math.abs(al) < 45) { p[2] = sstep(66, 34, lat); p[0] -= b.tx * al * p[2]; p[1] -= b.tz * al * p[2]; } }
        for (let r = 0; r < 2; r++) for (let i = 1; i < pts.length - 1; i++) for (const k of [0, 1]) pts[i][k] = 0.5 * pts[i][k] + 0.25 * (pts[i - 1][k] + pts[i + 1][k]);   // (no corners at the map's points)
        const ok = pts.map(([x, z, g]) => { const n = API.vrNear(x, z); return g > 0.9 || ((n.i < 0 || n.dd > 3.4) && API.vrWater(x, z).e < 0); });
        const cut0 = ends & 1 ? ok.indexOf(true) : -1, cut1 = ends & 2 ? ok.lastIndexOf(true) : -1;
        const [j0, j1] = [[q[0], q[1]], q.slice(-2)].map(([x, z]) => STRUGE.some((s, k) => { for (let i = 2; k !== si && i < s.length; i += 2) if (s[i] === x && s[i + 1] === z) return true; return false; }));   // (an end at another watercourse: they join, whole)
        const S = pts.map(([x, z, g], i) => {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
          const tp = Math.min(1, 0.15 + 0.3 * Math.min(cut0 === 0 || j0 ? 9 : i, cut1 === pts.length - 1 || j1 ? 9 : pts.length - 1 - i));   // (a line's end far from the road narrows away)
          const hw = (k) => (kind ? 0.5 + 0.45 * rpHash(i + si * 97, 131 + k) : 1.3 + 1.1 * rpHash(i + si * 97, 131 + k)) * tp, e = [-hw(0), hw(1)], m = kind ? 0.5 : 0.9;
          let lo = 1e9; for (const o of [-2, -1, 0, 1, 2]) lo = Math.min(lo, caGround(x + nx * o, z + nz * o));
          let up0 = 0; for (const o of [-1, 0, 1]) { const h = caGround(x + nx * o, z + nz * o); for (const w of [a, b]) for (const u of [0.33, 0.5, 0.67]) up0 = Math.max(up0, caGround(lerp(x, w[0], u) + nx * o, lerp(z, w[1], u) + nz * o) - lerp(h, caGround(w[0] + nx * o, w[1] + nz * o), u)); }
          up0 = Math.min(0.5, up0);   // (over a hump of the ground between two of its points)
          const at = (o, up) => { const X = x + nx * o, Z = z + nz * o; return [X, lerp(caGround(X, Z) + up + up0, lo + up + 0.2, g), Z]; };
          if (ok[i]) exclPush(x, z, (kind ? 1.1 : 2.6)).late = true;
          const j = Math.min(pts.length - 1, i + 3), h = Math.max(0, i - 3), f = sstep(0.2, 0.5, Math.abs(caGround(pts[j][0], pts[j][1]) - caGround(pts[h][0], pts[h][1])) / (Math.hypot(pts[j][0] - pts[h][0], pts[j][1] - pts[h][1]) || 1));
          const v = 0.9 + 0.2 * rpHash(i + si * 31, 137);
          const o0 = e[0] - m * tp, o1 = e[1] + m * tp, L = at(o0, 0.03), R = at(o1, 0.03), C = at(0, 0.1), on = (o) => { const [E, u] = o < 0 ? [L, o / o0] : [R, o / o1]; return [lerp(C[0], E[0], u), lerp(C[1], E[1], u) + 0.07, lerp(C[2], E[2], u)]; };   // (the water on the bed's own two planes: they never cross)
          const sl = 2 * Math.min(9, Math.round(10 * f));   // (brookMat's uv: the place across, 0 .. 1, plus the steepness; the metres along)
          return { sl, bed: [L, C, R], wat: [on(e[0]), on(0), on(e[1])], e: [caGCol(L[0], L[2]).slice(), caGCol(R[0], R[2]).slice()], c: cW.map((c, k) => lerp(c, cF[k], f)), b: (kind === 2 ? cD : cB).map(c => c * v * (kind === 2 ? 1 : 0.74)) }; });
        for (let i = 0; i + 1 < S.length; i++) if (ok[i] && ok[i + 1]) { const A = S[i], B = S[i + 1], uv = (p) => [p[0] / 10, -p[2] / 10], v0 = i * step, v1 = v0 + step;
          for (const k of [0, 1]) { const Q = [A.bed[k], A.bed[k + 1], B.bed[k + 1], B.bed[k]], V = [A.wat[k], A.wat[k + 1], B.wat[k + 1], B.wat[k]];   // (the bed's edges in the ground's own colour: it fades into the scree)
            gB.quadUp(...Q, k ? [A.b, A.e[1], B.e[1], B.b] : [A.e[0], A.b, B.b, B.e[0]], Q.map(uv));
            if (kind < 2) gW.quadUp(...V, [A.c, A.c, B.c, B.c], [[A.sl + k / 2, v0], [A.sl + k / 2 + 0.499, v0], [A.sl + k / 2 + 0.499, v1], [A.sl + k / 2, v1]]); } }
        if (kind < 2) { const RK = rng(60118 + si);   // dark boulders along the water and in it (photographs of the valley on Wikimedia Commons as the example, docs/proge/caracoles.md; how many and how big is an estimate): drawn with the plants' stones, no mesh more
          for (let i = 0; i + 1 < S.length; i++) for (let q = 0; q < (kind ? 4 : 15); q++) { const [u, a, b, c, d, e, f] = [RK(), RK(), RK(), RK(), RK(), RK(), RK()]; if (!ok[i] || !ok[i + 1] || LOD.tier === 0 && q % 3) continue;
            const A = S[i].wat, B = S[i + 1].wat, h = a < 0.5 ? 0 : 2, t = b < 0.36 ? 0.1 + 0.75 * c : 0.85 + 0.6 * c, [x, y, z] = [0, 1, 2].map(k => lerp(lerp(A[1][k], A[h][k], t), lerp(B[1][k], B[h][k], t), u)), n = API.vrNear(x, z);
            const r = kind ? 0.2 + 0.35 * d * d : 0.28 + (t < 0.8 ? 0.5 : 0.95) * d * d * d; if (n.i >= 0 && n.dd < 0.9 + r || excluded(x, z, true)) continue;
            const g = (e < 0.76 ? 0.66 + 0.5 * e : 1.3 + 1.4 * (e - 0.76)) * (t < 0.8 ? 0.82 : 1); recni.push([x, (t > 1 ? Math.max(caGround(x, z), y - 0.25) : y) - 0.12 * r, z, f * TAU, r, r * (0.55 + 0.4 * c), [0.72 * g, 0.725 * g, 0.73 * g]]); } }
        for (const [i, j] of [[cut0, cut0 + 1], [cut1, cut1 - 1]]) if (i >= 0 && pts[j]) { const l = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) || 1; mouths.push([pts[i][0], pts[i][1], (pts[j][0] - pts[i][0]) / l, (pts[j][1] - pts[i][1]) / l]); }
        if (kind < 2) for (let i = 0; i < pts.length; i++) if (ok[i]) wets.push([pts[i][0], pts[i][1], kind ? 1 : 2.4]);
      });
      out.dyn.brook = { uT: { value: 0 } }; const wM = caWater(out.dyn.brook); Object.assign(wM, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      for (const [gB, gW] of GG) for (const [g, mat, name] of [[gB, gMat, 'struge'], [gW, wM, 'brook']]) {   // (four pieces up the valley, each drawn only where it is in view)
        const m = new THREE.Mesh(g.geometry(), mat); m.name = name; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
      out.dyn.water = tex.water; out.marks.struge = mouths.map(m => m.slice(0, 2));
      if (P.lakes.length) out.dyn.water = tex.water;
    }

    /* ---- the road: asphalt with white edge lines and a double yellow centre line (no overtaking up the curves), a gravel shoulder, then the verge
       out to a ditch past the barrier line, up or down onto the ground; on the bridge the deck out to its parapets, in a gallery its concrete floor
       out to the walls (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), vMat = caWallMat(SL ? caGrusMat(SL.mat(), 'slE', 'slW') : new THREE.MeshLambertMaterial({ map: gMat.map, vertexColors: true }));
    if (NAS && SL) { vMat.map = caGrit(); vMat.userData.wet = true; vMat.color.multiplyScalar = function (k) { return THREE.Color.prototype.multiplyScalar.call(this, 1 - (1 - k) * 0.2 / 0.36); }; }   // (its own picture: js/world-realizem4.js knows the verge by the shared one and would leave it dry in the rain. So with the road, js/render.js applyRoad, but by the fifth that the land darkens)
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    sMat.color.setRGB(...CA_MK);   // (the gravel picture's own warm brown taken out, its mean colour against the ground's grit; on the material, because winter puts its snow picture and its own colour here: in the points it was a light blue edge on the snow)
    // the transition at the road (js/world-prehod.js, vPc) lays the land's colour over the strip: the verge's points by its picture, without the stones that lie on
    // it, so it was a slate-blue band between the white line and the ground. Here it gets the ground's drawn tone; snow stays as it is
    sMat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef PR_PC\n  vPc *= mix(vec3(1.27, 1.21, 1.11), vec3(1.), smoothstep(.4, .5, vPc.b));\n#endif'); };
    sMat.customProgramCacheKey = () => 'caPas1';
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const onBr = new Uint8Array(N), sw = 0.6;
    const nz1 = (i, q, k) => { const u = i / q, a = Math.floor(u), t = u - a; return lerp(rpHash(a, k), rpHash(a + 1, k), t * t * (3 - 2 * t)); };   // (smooth noise along the road, 0-1)
    const swA = (i, side) => sw * (0.45 + 0.6 * nz1(i, 7, 61 + side) + 0.25 * nz1(i, 2, 71 + side));   // (the shoulder's gravel: no even strip, 0.3 to 0.8 m)
    for (const [a, b] of def.bridges || []) for (let s = sStart + a - 3; s <= sStart + b + 3; s += T.ds / 2) onBr[T.idx(s)] = 1;
    const altAt = (i) => T.hy[i] + base, gr0 = (x, z) => niz ? caNizG(x, z, niz) : caGround(x, z);   // (the ground as drawn)
    const SB = API.stubGeo({ gCol: caGCol, paveC: [0.8, 0.8, 0.81], gravC: [0.8, 0.9, 1.07], shC: [0.8, 0.9, 1.07], line: 'solid' });   // the side roads (their mouths; their surfaces in the road's chunks below)   // (the side roads' gravel the colour of the road's own shoulder: gc below)
    const vProf = (i, side, gf = gr0) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (onBr[i]) return [[e + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];
      const ms = API.stubVerge(SB, i, side, e + sw, bar); if (ms) return ms;   // (a side road's mouth: no ditch, the verge at its surface)
      if (galAt[i]) return [[e + sw, -0.02], [bar - 0.3, -0.02], [bar + 0.2, 0.18], [bar + 0.5, 0.2], [bar + 0.9, 0.2]];   // (a gallery: a concrete kerb along its walls)
      const y = T.hy[i], se = e + swA(i, side), gAt = (o) => { const q = side * o; return gf(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => { const q = side * o; return [o, Math.max(h, caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y + 0.05)]; };   // (up to the barrier always the ground the car drives on)
      if (caGround(T.px[i] + T.nx[i] * side * (bar + 0.45), T.pz[i] + T.nz[i] * side * (bar + 0.45)) - y < -2.6) { const g = gAt; return [[se, -0.02], [bar + 0.3, -0.04], [bar + 0.42, Math.min(-2.61, g(bar + 0.42) - 0.08)], [bar + 1.15, g(bar + 1.15) + 0.03], [bar + 1.9, g(bar + 1.9) + 0.03]]; }   // (a retaining wall: its top flush with the verge)
      const g1 = gAt(bar + 0.45), g2 = gAt(bar + 1.15), fall = sstep(0.25, 0.75, -0.3 - g2);   // (0: level ground, a ditch; 1: the ground falls away past the barrier, so the verge runs down onto it: a ditch's outer lip stood in the air there, up to 2.3 m over the slope)
      const p = [[se, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, lerp(Math.min(-0.42, g1 - 0.25), g1 + 0.04, fall)], [bar + 1.15, lerp(Math.max(-0.3, g2 + 0.05), g2 + 0.05, fall)], [bar + 1.9, gAt(bar + 1.9) + 0.03]];
      return SL ? SL.prof(i, side, p) : p; };
    const gNor = (x, z) => { const u = (gr0(x + 5, z) - gr0(x - 5, z)) / 10, v = (gr0(x, z + 5) - gr0(x, z - 5)) / 10, l = Math.hypot(u, 1, v); return [-u / l, 1 / l, -v / l]; };   // (as the terrain mesh is lit)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      // (def.concrete: from there on the road is light concrete in slabs of 5 m, three lanes, two of them uphill: OSM w1130549031; the lanes by the lines alone, the width as it is)
      const iCon = def.concrete != null ? T.idx(sStart + def.concrete) : 1e9, cen = (i) => i < iCon ? 0 : -w / 3 * sstep(0, 30, i - iCon), jnt = [0.3, 0.29, 0.27];
      const Pf = (u, o, y) => { const i = Math.min(N - 2, Math.floor(u)), f = u - i, a = Pt(i, o, y), b = Pt(i + 1, o, y); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
      const shade = (i, o) => { const rl = (T.gl || T.rl)[i]; let k = 0.86 - 0.13 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.88) k -= 0.04; if (galAt[i]) k *= 0.92; if (i >= iCon) { k = (0.5 * k + 0.43) * 1.42 * (0.96 + 0.08 * rpHash(Math.floor((i - iCon) * T.ds / 5), 91)); return [k, k * 0.985, k * 0.94]; } return [k, k, k * 1.02]; };
      const wht = [0.95, 0.95, 0.92], ylw = [0.96, 0.76, 0.16], deck = [0.64, 0.63, 0.6], conc = [0.62, 0.61, 0.58];
      // the verge is no even band: the slope's grey scree runs out over it in tongues, between them it is trodden and pale, washed darker in the ditch
      const tla = (C, i, si, k) => { const t = sstep(0.38, 0.72, 0.65 * nz1(i, 9, 121 + si) + 0.35 * nz1(i, 3, 131 + si * 7 + k)), q = [0.45, 0.8, 1, 0.7][k] * t, u = 0.85 + 0.16 * nz1(i, 4, 151 + si * 7 + k) + 0.14 * nz1(i, 13, 171 + si), G = [0.4, 0.388, 0.37]; return C.map((v, m) => lerp(v, G[m], q * 0.65) * u); };
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (onBr[i]) { if (k > 2) return [0.52, 0.51, 0.49];
            let e = 0; while (e < 8 && onBr[i - e] && onBr[i + e]) e++;   // (the gravel carried from the verge out over the deck's ends and along its parapets: it was a hard line across)
            const t = Math.max(sstep(7, 0, e - 1 + 4 * (nz1(i, 2, 161 + si) - 0.5)), [0.15, 0.45, 0.45][k] * nz1(i, 3, 171 + si)), C = tla(caCol(x, z, T.hy[i], 1, 0, 0).slice(), i, si, k); return deck.map((v, m) => lerp(v, C[m], 0.95 * t)); }
          if (galAt[i]) return k < 2 ? [0.56, 0.55, 0.52] : conc;
          const wl = vp[si][i][2][1] < -2.6; if (wl && (k === 1 || k === 2)) { const q = 0.92 + 0.12 * rpHash(i >> 2, 41 + si); if (k === 1) { const C = tla(caCol(x, z, T.hy[i], 1, 0, 0).slice(), i, si, k); return [0.66, 0.64, 0.59].map((v, m) => lerp(C[m], v * q, 0.35)); } return [0.58 * q, 0.555 * q, 0.505 * q]; }   // (the retaining wall's coping, its weathered foot)
          if (k === 4) return caGCol(x, z);
          const sl = k === 2 ? caSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl), C = caCol(x, z, T.hy[i] + y, 1 / l, 0, Math.max(0, o - bar)).slice();
          return tla(C, i, si, k); })); } return a; });
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // the earth verge's own rounded normals (its cross-section's and the way along the road averaged), the ground's at its outer edge: lit face by
      // face it was a saw of light and dark triangles at the foot of the steep cuts and a hard stripe along every ditch
      const vn = [-1, 1].map((side, si) => vp[si].map((q, i) => {
        if (onBr[i] || galAt[i]) return null;
        if (q[2][1] < -2.6) return q.map(([o, y], k) => { if (k < 2) return null; const p = Pt(i, side * o, y); return gNor(p[0], p[2]); });   // (a retaining wall: only the strip of ground at its foot)
        const h = Math.max(0, i - 1), j = Math.min(N - 1, i + 1);
        return q.map(([o, y], k) => {
          const p = Pt(i, side * o, y); if (k === 4) return gNor(p[0], p[2]);
          const a = Pt(i, side * q[Math.max(0, k - 1)][0], q[Math.max(0, k - 1)][1]), b = Pt(i, side * q[k + 1][0], q[k + 1][1]), c = Pt(h, side * vp[si][h][k][0], vp[si][h][k][1]), d = Pt(j, side * vp[si][j][k][0], vp[si][j][k][1]);
          const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
          let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = (n[1] < 0 ? -1 : 1) * (Math.hypot(...n) || 1); n = n.map(e => e / l);
          if (k === 3) { const g = gNor(p[0], p[2]); n = n.map((e, m) => (e + g[m]) / 2); }
          return n; }); }));
      const vf = [-1, 1].map((side, si) => vp[si].map((q, i) => onBr[i] || galAt[i] || q[2][1] >= -2.6 ? null : q.map(([o, y], k) => { if (k < 2) return null; const p = Pt(i, side * o, y); return caGCol(p[0], p[2]); })));   // (that strip in the ground's own colour; the wall's foot keeps the wall's)
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gl = new GB(), gs = new GB(true), gv = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / 6, s1 = j * T.ds / 6;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          for (const [o0, o1] of SB.edges(i, j, [[-(w - 0.3), -(w - 0.45)], [w - 0.45, w - 0.3]])) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [wht, wht, wht, wht]);
          for (const [o0, o1] of [[-0.21, -0.09], [0.09, 0.21]]) gl.quadUp(Pt(i, cen(i) + o0, 0.036), Pt(i, cen(i) + o1, 0.036), Pt(j, cen(j) + o1, 0.036), Pt(j, cen(j) + o0, 0.036), [ylw, ylw, ylw, ylw]);
          if (i >= iCon) {
            const q = i - iCon; if (q > 30 && q % 5 < 2) gl.quadUp(Pt(i, w / 3 - 0.06, 0.036), Pt(i, w / 3 + 0.06, 0.036), Pt(j, w / 3 + 0.06, 0.036), Pt(j, w / 3 - 0.06, 0.036), [wht, wht, wht, wht]);   // (the two uphill lanes)
            for (let m = Math.ceil(q * T.ds / 5); m * 5 < (q + 1) * T.ds; m++) { const u = Math.min(N - 1.02, iCon + m * 5 / T.ds); gl.quadUp(Pf(u, -w, 0.03), Pf(u, w, 0.03), Pf(u + 0.025, w, 0.03), Pf(u + 0.025, -w, 0.03), [jnt, jnt, jnt, jnt]); } }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], fi = vf[si][i] || ci, fj = vf[si][j] || cj, qi = vp[si][i], qj = vp[si][j], sc = onBr[i] ? deck : galAt[i] ? [0.56, 0.55, 0.52] : null, oi = side * qi[0][0], oj = side * qj[0][0];
            const sg = (q, c) => { if (sc) return c; const k = 0.82 + 0.14 * nz1(q, 5, 81 + side); return c.map((v, m) => (v * 0.45 + [0.325, 0.31, 0.285][m]) * k); }, s0c = sg(i, ci[0]), s1c = sg(j, cj[0]), e0c = ci[0], e1c = cj[0];   // (by the asphalt grey with its crumbs and dust, at the outer edge the verge's own colour: it was an orange stripe along the whole road and on the bridge's concrete; the gravel picture's own brown: sMat's colour)
            gs.quadUp(Pt(i, side * w, 0.012), Pt(i, oi, -0.02), Pt(j, oj, -0.02), Pt(j, side * w, 0.012), [s0c, e0c, e1c, s1c], [[5e-4, s0], [(qi[0][0] - w) / 4, s0], [(qj[0][0] - w) / 4, s1], [5e-4, s1]]);   // (5e-4, not 0: js/world-cesta.js takes the broken edge's colour from CA_BANK, not from the points at u = 0, which lack sMat's colour)
            for (let k = 0; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (k === 1 && (qi[2][1] < -2.6 || qj[2][1] < -2.6)) gv.quadO(a, b, c, d, null, Pt(i, 0, Math.min(qi[2][1], qj[2][1]) * 0.5), [[1000 + i * T.ds / 10, a[1] / 10], [1000 + i * T.ds / 10, b[1] / 10], [1000 + j * T.ds / 10, c[1] / 10], [1000 + j * T.ds / 10, d[1] / 10]], [ci[k], ci[k + 1], cj[k + 1], cj[k]]);   // (the wall's face: out, towards the leg below)
              else if (vn[si][i] && vn[si][j] && vn[si][i][k] && vn[si][j][k]) gv.quadON(a, b, c, d, vn[si][i][k], vn[si][i][k + 1], vn[si][j][k + 1], vn[si][j][k], [(a[0] + c[0]) / 2, Math.min(a[1], b[1], c[1], d[1]) - 30, (a[2] + c[2]) / 2], fi[k], fi[k + 1], fj[k + 1], fj[k], [wuv(a), wuv(b), wuv(c), wuv(d)]);
              else gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
        }
        SB.emit(c0, c0 + 60, gr, gs, gl);   // (the side roads whose junctions are in this chunk)
        if (SL) SL.tla(gv, vp, c0, Math.min(c0 + 60, N));
        addM(gr, aMat); addM(gl, lMat); addM(gs, sMat); addM(gv, vMat);
      }
      // chequered start and finish lines, a white line at each checkpoint
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), fac = new Chunks(110, true), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (fac: the walls with windows; ban: the race's boards, ban2: the signs)
    for (const [x, z, ux, uz] of mouths) {   // the culverts' mouths (as Bâlea's, js/world-balea.js): a low concrete headwall and the pipe's dark mouth at its foot (their size an assumption, the place OpenStreetMap's tunnel=yes)
      const g = scen.get(x, z), yg = caGround(x, z), cx = x - ux * 0.5, cz = z - uz * 0.5, back = Math.max(caGround(x - ux * 1.2, z - uz * 1.2), caGround(x - ux * 2.4, z - uz * 2.4)), top = yg + clamp(back - yg + 0.35, 0.6, 1.3), ang = Math.atan2(uz, ux);
      box(g, cx, yg - 0.6, cz, 0.35, top - yg + 0.6, 2.8, ang, [0.6, 0.58, 0.54], [0.67, 0.65, 0.61], true);
      const mx = cx + ux * 0.19, mz = cz + uz * 0.19, r = Math.min(0.5, top - yg - 0.15), at = (k) => { const a = PI * k / 8; return [mx - uz * Math.cos(a) * r, yg + 0.05 + Math.sin(a) * r, mz + ux * Math.cos(a) * r]; };
      for (let k = 0; k < 8; k++) g.triO([mx, yg + 0.05, mz], at(k), at(k + 1), [0.1, 0.1, 0.1], [cx - ux, yg + 0.3, cz - uz]);
    }
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.84, 0.12, 0.12], [0.95, 0.95, 0.95], [0.1, 0.24, 0.66], [0.46, 0.7, 0.92], [0.95, 0.95, 0.95], [0.96, 0.78, 0.18], [0.84, 0.12, 0.12], [0.12, 0.14, 0.2], [0.2, 0.55, 0.32], [1, 0.55, 0.1]];   // (Chile's red, white and blue, Argentina's sky blue)
    const CR = crowdCtx({ gH: caGround, near: (x, z) => API.vrNear(x, z).dd, excluded, maxSlope: 0.6, water: (x, z) => API.vrWater(x, z).e > -4, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a place board of the second atlas: [v0, v1, u0, u1]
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
    const flagCL = (g, x, y, z, rot, h) => {   // a pole with the Chilean flag: white over red, the blue canton with its white star (both faces)
      cyl(g, x, y - 0.2, z, 0.06, h + 0.2, 5, [0.94, 0.94, 0.92], [0.9, 0.78, 0.2]);
      const c = Math.cos(rot), s = Math.sin(rot), r = [0.84, 0.13, 0.12], w = [0.96, 0.96, 0.95], b = [0.04, 0.22, 0.65], st = [0.98, 0.98, 0.98];   // (the cloth waves: js/world-zastave.js)
      API.flags.add(x + c * 0.06, y + h - 0.15, z + s * 0.06, rot, { grid: [[0, 1 / 3, 1], [0, 0.5, 1], [[b, w], [r, r]]], sym: [['star', st, 0.25, 0.25, 0.125, 0.0478, 5, -Math.PI / 2]] }, 1.8, 1.2);
    };
    const truckCols = [[0.85, 0.85, 0.83], [0.72, 0.12, 0.1], [0.12, 0.28, 0.6], [0.9, 0.62, 0.12], [0.16, 0.16, 0.18], [0.24, 0.45, 0.28], [0.95, 0.95, 0.94]];
    const trailerCols = [[0.86, 0.86, 0.84], [0.74, 0.74, 0.72], [0.22, 0.32, 0.5], [0.55, 0.15, 0.12], [0.88, 0.88, 0.86], [0.3, 0.42, 0.3]];

    /* ---- the buildings: the yellow hotel by the lake, the Octagon, the lodges, staff houses and ski huts of Portillo (plastered walls with
       windows, metal roofs in red oxide, green or grey), corrugated sheds, the road camp by the river ---- */
    let nBld = 0;
    // the lodges, staff houses and ski huts by the builder of houses where the track has it (js/world-stavbe.js: Chile's kit; docs/realizem/paket-s.md,
    // S3), on their whole footprints; the hotel on its outline from the map (def.hotel); the Octagon and the sheds stay as below
    const HS = typeof World !== 'undefined' && World.stavbe ? World.stavbe.setup({ Chunks, list: blds.map(b => [b.x, b.z, b.L0, b.W0, b.ang, b.hgt, b.kind]), T, near: API.vrNear, gH: caGround }) : null;
    if (HS) for (const b of blds) if (!b.name && b.kind === 0) { b.L = b.L0; b.W = b.W0; }
    {
      const RB = rng(2921), walls = [[0.95, 0.94, 0.9], [0.93, 0.88, 0.76], [0.92, 0.92, 0.9], [0.86, 0.72, 0.52], [0.94, 0.9, 0.82]], roofs = [[0.52, 0.2, 0.14], [0.26, 0.4, 0.3], [0.42, 0.44, 0.46], [0.6, 0.24, 0.16], [0.3, 0.32, 0.36]], woods = [[0.42, 0.28, 0.16], [0.5, 0.34, 0.2], [0.36, 0.24, 0.15]];
      const lowHigh = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang); let lo = 1e9, hi = -1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const y = caGround(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
      for (const b of blds) {
        const g = scen.get(b.x, b.z), [lo, hi] = lowHigh(b), y = b.pad ? b.pad.h : hi;
        if (b.name === 'hotel' && HS && def.hotel) {   // the long yellow block on its outline from the map: five storeys on a stone plinth, white bands
          // between the floors, a flat dark roof behind a white cornice; the height from the data (def.bld)
          const R = [], hr = def.hotel, F = fac.get(b.x, b.z), yel = [1.1, 0.84, 0.27], wh = [0.96, 0.95, 0.92], fl = 5, H = b.hgt > 0 ? b.hgt - 0.4 : 15.5, fh = H / fl;
          for (let k = 0; k < hr.length; k += 2) R.push([hr[k], hr[k + 1]]);
          let ar = 0, lo2 = lo; for (let k = 0; k < R.length; k++) { const [x0, z0] = R[k], [x1, z1] = R[(k + 1) % R.length]; ar += x0 * z1 - x1 * z0; lo2 = Math.min(lo2, caGround(x0, z0)); }
          const yb = y + 0.4, top = yb + H, lk = P.lakes.reduce((a, q) => (!a || q.area > a.area ? q : a), null);
          let bn = null, bv = 0;
          for (let k = 0; k < R.length; k++) { const [x0, z0] = R[k], [x1, z1] = R[(k + 1) % R.length], len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.3) continue;
            const ox = (ar > 0 ? z1 - z0 : z0 - z1) / len, oz = (ar > 0 ? x0 - x1 : x1 - x0) / len, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, ins = (yy) => [mx - ox, yy, mz - oz];   // (ox, oz: out of this wall)
            const O = (q, d) => [q[0] + ox * d, q[1] + oz * d], A = O(R[k], 0), B = O(R[(k + 1) % R.length], 0), bays = Math.max(1, Math.round(len / 3.2));
            g.quadO([A[0], lo2 - 0.5, A[1]], [B[0], lo2 - 0.5, B[1]], [B[0], yb, B[1]], [A[0], yb, A[1]], [0.52, 0.5, 0.47], ins(yb));
            if (len > 2.4) F.quadO([A[0], yb, A[1]], [B[0], yb, B[1]], [B[0], top, B[1]], [A[0], top, A[1]], yel, ins(yb), [[0, 0], [bays, 0], [bays, fl], [0, fl]]);
            else g.quadO([A[0], yb, A[1]], [B[0], yb, B[1]], [B[0], top, B[1]], [A[0], top, A[1]], yel, ins(yb));
            const A1 = O(R[k], 0.12), B1 = O(R[(k + 1) % R.length], 0.12);
            for (let f = 1; f < fl; f++) { const yy = yb + f * fh - 0.2; g.quadO([A1[0], yy, A1[1]], [B1[0], yy, B1[1]], [B1[0], yy + 0.22, B1[1]], [A1[0], yy + 0.22, A1[1]], wh, ins(yy)); }
            g.quadO([A1[0], top - 0.1, A1[1]], [B1[0], top - 0.1, B1[1]], [B1[0], top + 0.6, B1[1]], [A1[0], top + 0.6, A1[1]], wh, ins(top));   // (the cornice)
            const v = lk ? ((lk.cx - mx) * ox + (lk.cz - mz) * oz) / Math.hypot(lk.cx - mx, lk.cz - mz) * len : 0; if (len > 18 && v > bv) { bv = v; bn = [mx, mz, ox, oz]; } }
          for (const [a, c2, d] of THREE.ShapeUtils.triangulateShape(R.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const Q = (p) => [p[0], top + 0.35, p[1]];
            g.triO(Q(R[a]), Q(R[c2]), Q(R[d]), [0.24, 0.26, 0.3], [R[a][0], top - 2, R[a][1]]); }
          if (bn) { const [bv0, bv1, bu0, bu1] = board(3); bannerQ(bn[0] + bn[2] * 0.3, top - 2.4, bn[1] + bn[3] * 0.3, bn[2], bn[3], 9, 2.2, bv0, bv1, bu0, bu1, ban2); }   // its name on the lake's side
        } else if (b.name === 'hotel') {   // the long yellow block (five storeys on a stone plinth), white bands between the floors, a dark low roof, a wing at the back
          const c = Math.cos(b.ang), s = Math.sin(b.ang), F = fac.get(b.x, b.z), yel = [1.1, 0.84, 0.27], fl = 5, H = fl * 3.1, yb = y + 0.4, lk = P.lakes.reduce((a, q) => (!a || q.area > a.area ? q : a), null);
          const fs = lk && (lk.cx - b.x) * -s + (lk.cz - b.z) * c < 0 ? -1 : 1, fx = -s * fs, fz = c * fs;   // (fx, fz: out of the long side that looks at the lake)
          box(g, b.x, lo - 0.5, b.z, b.L + 0.4, yb - lo + 0.5, b.W + 0.4, b.ang, [0.52, 0.5, 0.47], null, true);
          const cs = [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2]], Q = (u, v, yy) => [b.x + c * u - s * v, yy, b.z + s * u + c * v];
          for (let e = 0; e < 4; e++) { const [u0, v0] = cs[e], [u1, v1] = cs[(e + 1) % 4], bays = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 3.2));
            F.quadO(Q(u0, v0, yb), Q(u1, v1, yb), Q(u1, v1, yb + H), Q(u0, v0, yb + H), yel, [b.x, yb + H / 2, b.z], [[0, 0], [bays, 0], [bays, fl], [0, fl]]); }
          for (let k = 1; k <= fl; k++) box(g, b.x, yb + k * 3.1 - 0.2, b.z, b.L + 0.24, 0.22, b.W + 0.24, b.ang, [0.96, 0.95, 0.92], null, true);
          gable(g, b.x, yb + H + 0.1, b.z, b.L + 1.2, b.W + 1.4, b.W * 0.18, b.ang, [0.24, 0.26, 0.3], yel);
          { const kx = b.x - fx * (b.W * 0.5 + 6), kz = b.z - fz * (b.W * 0.5 + 6), kL = b.L * 0.4, kW = 12, kH = 2 * 3.1, Qk = (u, v, yy) => [kx + c * u - s * v, yy, kz + s * u + c * v], kc = [[-kL / 2, -kW / 2], [kL / 2, -kW / 2], [kL / 2, kW / 2], [-kL / 2, kW / 2]];   // the wing at the back: two storeys, a flat roof
            box(g, kx, lo - 0.3, kz, kL + 0.3, yb - lo + 0.3, kW + 0.3, b.ang, [0.52, 0.5, 0.47], null, true);
            for (let e = 0; e < 4; e++) { const [u0, v0] = kc[e], [u1, v1] = kc[(e + 1) % 4], bays = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 3.2)); F.quadO(Qk(u0, v0, yb), Qk(u1, v1, yb), Qk(u1, v1, yb + kH), Qk(u0, v0, yb + kH), yel, [kx, yb + kH / 2, kz], [[0, 0], [bays, 0], [bays, 2], [0, 2]]); }
            box(g, kx, yb + kH, kz, kL + 0.4, 0.5, kW + 0.4, b.ang, [0.96, 0.95, 0.92], [0.3, 0.3, 0.33], true); }
          { const [bv0, bv1, bu0, bu1] = board(3); bannerQ(b.x + fx * (b.W / 2 + 0.3), yb + H - 2.4, b.z + fz * (b.W / 2 + 0.3), fx, fz, 9, 2.2, bv0, bv1, bu0, bu1, ban2); }   // its name on the lake's side
        } else if (b.name.startsWith('Oct')) {   // the Octagon: eight sides of stone and timber under a pointed roof
          const r = Math.max(5, Math.min(b.L, b.W) / 2); cyl(g, b.x, lo - 0.4, b.z, r, y - lo + 3.4, 8, [0.6, 0.58, 0.54]); cyl(g, b.x, y + 3.0, b.z, r * 0.98, 3.2, 8, [0.5, 0.34, 0.2]);
          cone(g, b.x, y + 6.2, b.z, r * 1.12, r * 0.7, 8, [0.26, 0.28, 0.3], [0.26, 0.28, 0.3], PI / 8);
        } else if (b.kind === 3) {   // a corrugated metal shed on a concrete base
          const mc = vary([[0.66, 0.68, 0.7], [0.62, 0.32, 0.22], [0.42, 0.5, 0.42]][Math.floor(RB() * 3)], RB, 0.12);
          box(g, b.x, lo - 0.3, b.z, b.L, hi - lo + 0.3 + 2.5, b.W, b.ang, mc, null, true); gable(g, b.x, hi + 2.2, b.z, b.L + 0.5, b.W + 0.5, Math.min(b.L, b.W) * 0.14, b.ang, vary(mc, RB, 0.15), mc);
        } else if (HS) {   // (the builder's: RB's draws as below, so that the rest stays as it was; the storeys by the clipped footprint, as below)
          walls[Math.floor(RB() * walls.length)]; vary(woods[Math.floor(RB() * 3)], RB, 0.1); vary(roofs[Math.floor(RB() * roofs.length)], RB, 0.1);
          const Lc = Math.min(b.L, 48), Wc = Math.min(b.W, 26), fl = Lc * Wc > 600 ? 3 : Lc * Wc > 160 ? 2 : 1;
          HS.put({ x: b.x, z: b.z, L: b.L, W: b.W, ang: b.ang, y0: hi, hh: b.hgt > 0 ? b.hgt : [3.6, 6.2, 9][fl - 1], fl, type: b.L * b.W < 25 ? 'small' : 'house', id: blds.indexOf(b) });
        } else {   // a lodge, staff house or ski hut: 1-3 storeys
          const fl = b.L * b.W > 600 ? 3 : b.L * b.W > 160 ? 2 : 1;
          API.vrHouse(g, fac.get(b.x, b.z), b.x, lo, hi, b.z, b.ang, b.L, b.W, fl, { wall: walls[Math.floor(RB() * walls.length)], wood: vary(woods[Math.floor(RB() * 3)], RB, 0.1), roof: vary(roofs[Math.floor(RB() * roofs.length)], RB, 0.1) });
        }
        CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang);
        nBld++;
      }
    }
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, vp, ground: caGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- LARGADA (the start, by the river): gantry with the start lights, the timing hut, Chilean flags along the grid, the road closed behind it;
       the trucks held back at the closure in the lay-by beside the road ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i], g = scen.get(x, z);
      if (!TB) {
        box(g, x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), hy = caGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut
      box(gh, hx, hy, hz, 4.0, 2.7, 2.8, T.hd[i], [0.92, 0.9, 0.84], [0.5, 0.3, 0.2], true); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.3, 0.42], null, true); gable(gh, hx, hy + 2.7, hz, 4.4, 3.2, 1.1, T.hd[i], [0.6, 0.24, 0.16], [0.92, 0.9, 0.84]);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      for (let s = 8; s < sStart + 50; s += 12) for (const side of [-1, 1]) { const [px, pz, ii] = onSide(s, side, 1.3); if (excluded(px, pz) && s > sStart - 8) continue; flagCL(scen.get(px, pz), px, caGround(px, pz), pz, T.hd[ii], 6); }
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.6), by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
      const hh = T.hd[padS.i], c = Math.cos(hh), sn = Math.sin(hh), RT = rng(2931);   // the trucks in the lay-by, side by side
      for (let k = 0; k < 3; k++) { const b = (k - 1) * 4.2, px = padS.x - sn * b, pz = padS.z + c * b; if (API.vrNear(px, pz).dd < 1.5) continue;
        parkOn(caTruck, caGround, 12, scen.get(px, pz), px, caGround(px, pz), pz, hh, truckCols[Math.floor(RT() * truckCols.length)], trailerCols[Math.floor(RT() * trailerCols.length)]); }
      for (let k = 0; k < 6; k++) { const px = padS.x + (R() - 0.5) * 16, pz = padS.z + (R() - 0.5) * 16; if (API.vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
    }

    /* ---- the checkpoints: a blue gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.1, 0.3, 0.55]));

    /* ---- META (Portillo): chequered gantry and flags, the Portillo sign on a stone plinth, the blue board to the border, the car park (cars, the trucks
       and coaches waiting for the road to open), the road closed farther on ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      for (const side of [-1, 1]) for (let s = sFin - 28; s < sFin + 12; s += 7) { const [px, pz, ii] = onSide(s, side, 1.4), py = caGround(px, pz), gg = scen.get(px, pz);
        cyl(gg, px, py, pz, 0.06, 5, 5, [0.9, 0.9, 0.92]);
        API.flags.add(px + T.tx[ii] * 0.085, py + 4.9, pz + T.tz[ii] * 0.085, T.hd[ii], { chq: [3, 2, [0.08, 0.08, 0.08], [0.96, 0.96, 0.96]] }, 1.65, 1.1, 1); }   // (the chequered cloth waves: js/world-zastave.js)
      const sdP = padF.sd, [sx, sz, si] = onSide(sFin + 18, sdP, 3.2), sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // the Portillo sign: a board on posts leaning back, facing the arriving cars
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.36, 0.24, 0.14]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.36, 0.24, 0.14]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.62, 0.6, 0.56], [0.7, 0.68, 0.64]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      exclPush(sx, sz, 5);
      { const [bx, bz, bi] = onSide(sFin + 110, -sdP, 1.5), by = caGround(bx, bz), gb = scen.get(bx, bz);   // the blue board: the pass and Argentina ahead
        for (const o of [-1.5, 1.5]) box(gb, bx + T.nx[bi] * o, by - 0.2, bz + T.nz[bi] * o, 0.12, 3.6, 0.12, T.hd[bi], [0.6, 0.61, 0.63]);
        for (const [k, yy] of [[2, 2.9], [7, 2.1]]) { const [v0, v1, u0, u1] = board(k); bannerQ(bx, by + yy, bz, -T.tx[bi], -T.tz[bi], 3.6, 0.9, v0, v1, u0, u1, ban2); }
        exclPush(bx, bz, 2.5); }
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh), RT = rng(2941);
      for (let k = 0; k < 10; k++) { const a = -14 + (k % 5) * 7, b = (k < 5 ? -5 : 5) * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (API.vrNear(px, pz).dd < 1.5) continue;
        if (k === 4 || k === 9) parkOn(caTruck, caGround, 12, scen.get(px, pz), px, caGround(px, pz), pz, hh, truckCols[Math.floor(RT() * truckCols.length)], trailerCols[Math.floor(RT() * trailerCols.length)]);
        else if (k < 4 || k > 5) parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(fans[(k * 3) % fans.length], R, 0.2)); }
      for (let k = 0; k < 20; k++) { const px = padF.x + (R() - 0.5) * 26, pz = padF.z + (R() - 0.5) * 26; if (API.vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road towards the border: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const RT2 = rng(2951);   // and the queue of trucks waiting behind the blocks on the shoulder, nose to tail
        for (let k = 0; k < 4; k++) { const s = T.len - 24 - k * 19, i = T.idx(s), o = (T.br[i] + 3.2), px = T.px[i] + T.nx[i] * o, pz = T.pz[i] + T.nz[i] * o; if (API.vrNear(px, pz).dd < 1.2 || excluded(px, pz)) continue;
          parkOn(caTruck, caGround, 12, scen.get(px, pz), px, caGround(px, pz), pz, T.hd[i] + PI, truckCols[Math.floor(RT2() * truckCols.length)], trailerCols[Math.floor(RT2() * trailerCols.length)]); exclPush(px, pz, 9); } }
    }

    /* ---- the two avalanche galleries over the road: a concrete wall against the mountain, the roof on a row of pillars on the valley side with a low
       parapet between them, portal frames at both ends; the roof covered in scree. In the middle of each (OpenStreetMap: tunnel) the valley side is
       closed too, a blank concrete wall instead of the pillars. The roof, the pillars, the closed valley wall and the portals fade while the followed
       car is inside (dyn.tunnel: its ranges) ---- */
    const galG = new GB(), galRanges = [];
    {
      const conc = [0.66, 0.65, 0.61], concD = [0.5, 0.49, 0.47], top = [0.6, 0.53, 0.46], H = 6.4, th = 0.9;
      for (const G of GAL) {
        galRanges.push([G.s0, G.s1]);
        const i0 = T.idx(G.s0), i1 = T.idx(G.s1), c0 = G.c0 < 0 ? -1 : T.idx(G.c0), c1 = G.c0 < 0 ? -1 : T.idx(G.c1), msd = G.sd, Q = (i, side, o, y) => { const bar = side > 0 ? T.br[i] : T.bl[i], d = side * (bar + o); return [T.px[i] + T.nx[i] * d, T.hy[i] + y, T.pz[i] + T.nz[i] * d]; };
        for (let i = i0; i < i1; i++) {
          const j = i + 1, g = scen.get(T.px[i], T.pz[i]), inn = [T.px[i], T.hy[i] + H / 2, T.pz[i]];
          // the wall against the mountain (opaque: it stays) and its inner face
          g.quadO(Q(i, msd, 0.1, -0.3), Q(j, msd, 0.1, -0.3), Q(j, msd, 0.1, H), Q(i, msd, 0.1, H), conc, Q(i, msd, 3, H / 2));
          // the roof: its underside, its top (scree on it), its valley edge
          const ia = Q(i, -msd, 0.7, H), ja = Q(j, -msd, 0.7, H), ib = Q(i, msd, 0.1, H), jb = Q(j, msd, 0.1, H);
          galG.quadO(ia, ja, jb, ib, concD, [inn[0], T.hy[i] + H + 5, inn[2]]);
          const ta = Q(i, -msd, 0.7, H + th), tja = Q(j, -msd, 0.7, H + th), tb = Q(i, msd, 2.5, H + th + 1.4), tjb = Q(j, msd, 2.5, H + th + 1.4);
          { const sc = (p, k) => { const C = caGCol(p[0], p[2]), u = 0.84 + 0.3 * rpHash(k, 203); return C.map((v, m) => (0.7 * v + 0.3 * top[m] * 0.8) * u); }, ci = sc(ta, i), cj = sc(tja, j), di = sc(tb, i + 7), dj = sc(tjb, j + 7); galG.quadO(ta, tja, tjb, tb, top, [inn[0], inn[1], inn[2]], null, NAS ? [ci, cj, dj, di] : null); }   // (the scree on it: the slope's own colour, not one brown slab)
          galG.quadO(ia, ja, tja, ta, conc, inn);
          if (i >= c0 && i < c1) {   // the closed middle: the valley wall, its outer face and its inner face
            galG.quadO(Q(i, -msd, 0.6, -0.3), Q(j, -msd, 0.6, -0.3), Q(j, -msd, 0.6, H), Q(i, -msd, 0.6, H), conc, inn);
            galG.quadO(Q(i, -msd, 0.1, -0.3), Q(j, -msd, 0.1, -0.3), Q(j, -msd, 0.1, H), Q(i, -msd, 0.1, H), concD, Q(i, -msd, 3, H / 2));
            continue;
          }
          if (i % 3 === 0) { const p = Q(i, -msd, 0.35, -0.3); box(galG, p[0], p[1], p[2], 0.7, H + 0.3, 0.9, T.hd[i], conc, null, true); }   // a pillar every 6 m
          { const a = Q(i, -msd, 0.1, -0.2), b = Q(j, -msd, 0.1, -0.2), c2 = Q(j, -msd, 0.1, 1.0), d = Q(i, -msd, 0.1, 1.0), a2 = Q(i, -msd, 0.6, -0.2), b2 = Q(j, -msd, 0.6, -0.2), c3 = Q(j, -msd, 0.6, 1.0), d2 = Q(i, -msd, 0.6, 1.0);
            galG.quadO(a, b, c2, d, conc, Q(i, -msd, 3, 0.4)); galG.quadO(a2, b2, c3, d2, concD, inn); galG.quadO(d, c2, c3, d2, conc, Q(i, -msd, 0.35, -1)); }   // the parapet between the pillars
        }
        for (const ie of [i0, i1]) {   // the portals: a frame round the opening, a band of yellow and black on the lintel
          const n = [T.tx[ie] * (ie === i0 ? -1 : 1), T.tz[ie] * (ie === i0 ? -1 : 1)], a = Q(ie, -msd, 0.9, -0.3), b = Q(ie, msd, 0.6, -0.3), cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, W = Math.hypot(b[0] - a[0], b[2] - a[2]);
          box(galG, cx + n[0] * 0.4, T.hy[ie] + H, cz + n[1] * 0.4, 0.9, th + 0.4, W + 0.4, T.hd[ie], conc, top, true);
          for (let k = 0; k < 8; k++) { const u = (k + 0.5) / 8 - 0.5, px = cx + n[0] * 0.87 + T.nx[ie] * u * W, pz = cz + n[1] * 0.87 + T.nz[ie] * u * W; box(galG, px, T.hy[ie] + H - 0.05, pz, 0.04, 0.5, W / 8, T.hd[ie], k % 2 ? [0.95, 0.75, 0.1] : [0.1, 0.1, 0.1]); }
          for (const p of [a, b]) box(galG, p[0] + n[0] * 0.4, p[1], p[2] + n[1] * 0.4, 0.9, H + 0.3, 1.0, T.hd[ie], conc, null, true);
          const [v0, v1, u0, u1] = board(6), sp = Q(T.idx(ie * T.ds - 40 * (ie === i0 ? 1 : -1)), 1, 1.2, 0), py = caGround(sp[0], sp[2]);   // ZONA DE AVALANCHAS before it
          if (ie === i0) { box(scen.get(sp[0], sp[2]), sp[0], py - 0.2, sp[2], 0.1, 2.4, 0.1, T.hd[ie], [0.6, 0.61, 0.63]); bannerQ(sp[0], py + 1.6, sp[2], -T.tx[ie], -T.tz[ie], 2.8, 0.7, v0, v1, u0, u1, ban2); exclPush(sp[0], sp[2], 1.5); }
        }
        for (let i = i0; i <= i1; i += 3) { const p = Q(i, msd, -T.w, 0); exclPush(p[0], p[2], T.w + 3); }   // (nothing grows or lies inside it)
      }
    }
    const galDone = () => {   // (called after the railway: its bridge over the road is in the same mesh and fades as the galleries' roofs)
      if (!galG.empty) {
        const gm = new THREE.MeshLambertMaterial({ vertexColors: true }), m = new THREE.Mesh(galG.geometry(), gm); m.renderOrder = 1; m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m);
        out.dyn.tunnel = { mat: gm, s0: galRanges[0][0], s1: galRanges[galRanges.length - 1][1], ranges: galRanges };   // (Render: the roof fades while the followed car is inside one; Sfx: the engine rings)
      }
    };

    /* ---- guardrails where the ground falls away and round the outside of the bends (not in the galleries, on the bridge a concrete parapet),
       chevrons on the outside of every hairpin; a marker post every ~50 m where there is neither (knockable where it fits: caProps) ---- */
    /* ---- the side roads' cones across their mouths, the rails and gates at their ends, the streets' names (stubProps) ---- */
    out.stubStats = API.stubProps({ scen, out, root, gH: caGround, loc: { closed: 'CAMINO CERRADO', gate: 'CERRADO' }, posts: 'none' });
    let nRail = 0;
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)];
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iS0 = T.idx(sStart + 40), iS1 = T.idx(sFin - 40), steel = [0.8, 0.82, 0.84], steelB = [0.56, 0.58, 0.6], postC = [0.48, 0.49, 0.52];
      for (const side of [-1, 1]) {
        const nd = need[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || onBr[i] || galAt[i]) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        API.stubRails(nd, side);   // (open across the side roads' mouths)
        for (let i = 0; i < N; i++) if (galAt[i]) nd[i] = 0;
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N - 1; i++) {
          const g = scen.get(T.px[i], T.pz[i]), both = (a) => a[i] && a[i + 1];
          if (both(onBr)) {   // the bridge: a concrete parapet
            const a = Q(i, -0.1, -0.05), b = Q(i + 1, -0.1, -0.05), c = Q(i + 1, 0.95, -0.05), d = Q(i, 0.95, -0.05), a2 = Q(i, -0.1, 0.4), b2 = Q(i + 1, -0.1, 0.4), c2 = Q(i + 1, 0.95, 0.4), d2 = Q(i, 0.95, 0.4), inn = Q(i, 0.4, 0.18);
            g.quadO(a, b, c, d, [0.68, 0.67, 0.64], inn); g.quadO(a2, b2, c2, d2, [0.6, 0.59, 0.56], inn); g.quadO(d, c, c2, d2, [0.76, 0.74, 0.7], inn);
          } else if (nd[i] && nd[i + 1]) {   // W-beam: a front and a back face, a post every 4 m
            const a = Q(i, 0.45), b = Q(i + 1, 0.45), c = Q(i + 1, 0.8), d = Q(i, 0.8), ins = Q(i, 0.6, 3), ino = Q(i, 0.6, -3);
            g.quadO(a, b, c, d, steel, ins); g.quadO(a, b, c, d, steelB, ino);
            if (i % 2 === 0) { const p = Q(i, -0.35, 0.14); box(g, p[0], p[1], p[2], 0.13, 1.13, 0.13, T.hd[i], postC, null, true); }
          } else if (!nd[i] && !onBr[i] && !galAt[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !SB.mouthV[side > 0 ? 1 : 0][i]) mkPosts.push([i, side]);
        }
      }
      out.barKind = (i, side) => (onBr[i] || galAt[i] ? 1 : need[side > 0 ? 1 : 0][i] ? 0 : -1);   // (Render: what stands on the barrier line at sample i: 1 the bridge's parapet, a gallery's wall and parapet, 0 the W-beam, -1 nothing)
      const kp = caProps(out, mkPosts, (i, side) => vProf(i, side, caGround)).spots;   // (the props' floor: the game's own ground, not the drawn one)
      for (const sp of mkPosts) { if (kp.has(sp)) continue;
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]), tall = altAt(i) > 2760 ? 1.9 : 1;
        box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.2 * tall, 0.13, T.hd[i], tall > 1 ? [0.95, 0.5, 0.12] : [0.94, 0.94, 0.92], null, true);
        box(g, p[0], p[1] + 0.72 * tall, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.1, 0.1, 0.1], null, true);
      }
    }

    /* ---- the curves' signs ("CURVA" and the number, as on the real road) 30 m before each, on the right, facing the cars coming up; three chevrons
       on the outside of each hairpin, facing the cars coming into it ---- */
    (def.curves || []).forEach(([d, , turn], k) => {
      const [px, pz, ii] = onSide(sStart + d - 30, 1, 0.9);
      if (!excluded(px, pz)) { const py = caGround(px, pz), g = scen.get(px, pz), u0 = (k % 8) / 8, v1 = 1 - Math.floor(k / 8) / 8;
        box(g, px, py - 0.2, pz, 0.08, 2.1, 0.08, T.hd[ii], [0.6, 0.61, 0.63]);
        bannerQ(px, py + 1.2, pz, -T.tx[ii], -T.tz[ii], 0.85, 0.85, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2);
        exclPush(px, pz, 1.5); CR.avoid(px, pz, 0.8); }
      const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
      const out_ = -turn, cell = turn > 0 ? 30 : 31, u0 = (cell % 8) / 8, v1 = 1 - Math.floor(cell / 8) / 8;
      for (const o of [-14, 0, 14]) { const [cx, cz, ci] = onSide(sStart + d + o, out_, 0.7); if (excluded(cx, cz) || galAt[ci]) continue;
        const cy = caGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
        box(g, cx, cy - 0.2, cz, 0.08, 1.5, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
        bannerQ(cx, cy + 0.75, cz, tx / tl, tz / tl, 0.7, 0.7, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); }
    });
    { const nm = (n) => T.names.find(q => q.n.startsWith(n));   // the place boards: the river at its bridge, the viewpoint at curve 17
      for (const [n, k, o, sd, ex] of [['Río Juncalillo', 4, -20, 1, 1.4], ['Curva 17', 5, -31.8, -1, 2.6]]) {   // (the viewpoint: OSM n10543010531, 4710 m, on the left)
        const q = nm(n); if (!q) continue; const [bx, bz, bi] = onSide(sStart + q.d + o, sd, ex); if (excluded(bx, bz)) continue;
        const by = caGround(bx, bz), [v0, v1, u0, u1] = board(k); box(scen.get(bx, bz), bx, by - 0.2, bz, 0.1, 2.6, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.7, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, v0, v1, u0, u1, ban2); exclPush(bx, bz, 2); } }

    /* ---- the old Transandine railway (closed since 1984) along the valley and past Portillo: its gravel bed and the rusted rails, the snow sheds over
       it (concrete, half-buried), its bridges; only within the corridor ---- */
    let nRailway = 0; const bedG = new Chunks(220, true);   // (bedG: the sides of its bed, in the terrain's own material)
    {
      const RB_CLR = 5.0, RB_GD = 1.5, RB_GRADE = 0.06, steelB = [0.36, 0.25, 0.2], concB = [0.62, 0.6, 0.56];   // (the bridge over the road: clearance, girder depth below the bed, the ramps' grade: estimates)
      const bedR = [0.5, 0.47, 0.43], bedP = [0.58, 0.55, 0.5], stone = [0.56, 0.53, 0.48], rust = [0.42, 0.26, 0.17], shed = [0.6, 0.58, 0.54], shedT = [0.56, 0.5, 0.44];
      for (const r of def.rail || []) {
        const p = r.p, n = p.length / 2, X = (k) => p[2 * k], Z = (k) => p[2 * k + 1], cum = [0];
        for (let k = 1; k < n; k++) cum.push(cum[k - 1] + Math.hypot(X(k) - X(k - 1), Z(k) - Z(k - 1)));
        const yg = []; for (let k = 0; k < n; k++) yg.push(caGround(X(k), Z(k)));
        const ys = yg.map((_, k) => { let s = 0, c = 0; for (let q = Math.max(0, k - 4); q <= Math.min(n - 1, k + 4); q++) { s += yg[q]; c++; } return s / c; });   // (a smoothed bed: it cuts and fills a little)
        const cut = []; for (let k = 0; k < n - 1; k++) { const mx = (X(k) + X(k + 1)) / 2, mz = (Z(k) + Z(k + 1)) / 2, nn = API.vrNear(mx, mz); cut.push(API.vrDist(mx, mz) > 420 ? 1 : nn.i >= 0 && nn.dd < 3 ? 2 : 0); }   // (1 beyond the corridor, 2 where the road runs over it)
        const bed = r.pot ? bedP : bedR;   // (r.pot: the rails are gone, a footpath on the old bed)
        const inR = (L, a) => L.some(([x0, x1]) => a >= x0 && a <= x1);
        let rb = null;
        for (const [b0, b1] of r.br) { let k0 = -1, k1 = -1; for (let k = 0; k < n; k++) { if (cum[k] <= b0 - 6) k0 = k; if (k1 < 0 && cum[k] >= b1 + 6) k1 = k; } if (k0 < 0 || k1 < 0) continue;
          // the bridge over the road (OpenStreetMap: bridge=yes on the railway, layer 1; decision caracoles-most, 23. 12. 2026): the bed is raised so
          // that the girders' underside clears the road by RB_CLR; its height, the ramps' grade and its look are estimates (no source gives them)
          let top = -1e9, sA = 1e9, sB = -1e9; if (!r.pot) for (let k = k0; k < k1; k++) if (cut[k] === 2) { const nn = API.vrNear((X(k) + X(k + 1)) / 2, (Z(k) + Z(k + 1)) / 2); sA = Math.min(sA, nn.i * T.ds); sB = Math.max(sB, nn.i * T.ds); for (let j = Math.max(0, nn.i - 12); j <= Math.min(N - 1, nn.i + 12); j++) top = Math.max(top, T.hy[j]); }
          if (top > -1e9) { const yT = top + RB_CLR + RB_GD;
            for (let k = k0; k <= k1; k++) ys[k] = Math.max(yT, ys[k]);
            let r0 = k0, r1 = k1; for (let k = k0 - 1; k >= 0; k--) { const y = yT - RB_GRADE * (cum[k0] - cum[k]); if (y <= ys[k]) break; ys[k] = y; r0 = k; }
            for (let k = k1 + 1; k < n; k++) { const y = yT - RB_GRADE * (cum[k] - cum[k1]); if (y <= ys[k]) break; ys[k] = y; r1 = k; }
            // the piers stand just outside the barriers on both sides (the edge the cars meet is not changed): the span between them is over the road
            const at = (a) => { let k = 0; while (k < n - 2 && cum[k + 1] < a) k++; const t = (a - cum[k]) / Math.max(0.01, cum[k + 1] - cum[k]); return [lerp(X(k), X(k + 1), t), lerp(Z(k), Z(k + 1), t)]; };
            let aL = 1e9, aR = -1e9; for (let a = cum[k0]; a <= cum[k1]; a += 0.25) { const q = at(a); if (API.vrNear(q[0], q[1]).dd < 1.2) { aL = Math.min(aL, a); aR = Math.max(aR, a); } }
            for (let k = k0; k < k1; k++) if (cut[k] === 2) cut[k] = 0;
            rb = { k0, k1, r0, r1, yT, aL: aL - 1.6, aR: aR + 1.6, at }; galRanges.push([sA - 4, sB + 4]); out.caRailBridge = { s0: sA, s1: sB, top: +top.toFixed(2), under: +(yT - RB_GD).toFixed(2), clear: RB_CLR, span: +(aR - aL + 3.2).toFixed(1), piers: [aL - 1.6, aR + 1.6].map(a => { const q = at(a), nn = API.vrNear(q[0], q[1]); return { x: +q[0].toFixed(1), z: +q[1].toFixed(1), i: nn.i, beyond: +nn.dd.toFixed(2) }; }) };
            continue; }
          for (let k = k0; k <= k1; k++) ys[k] = lerp(ys[k0], ys[k1], (cum[k] - cum[k0]) / Math.max(1, cum[k1] - cum[k0])); }   // (a bridge: straight across)
        for (let k = 0; k < n - 1; k++) {
          const x0 = X(k), z0 = Z(k), x1 = X(k + 1), z1 = Z(k + 1), dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, ux = -dz / L, uz = dx / L, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
          if (cut[k]) continue;
          const am = (cum[k] + cum[k + 1]) / 2, y0 = ys[k] + 0.12, y1 = ys[k + 1] + 0.12, g = scen.get(mx, mz), brg = inR(r.br, am);
          const A = (x, z, o, y) => [x + ux * o, y, z + uz * o];
          const rbk = rb && brg && k >= rb.k0 && k < rb.k1, gd = rbk ? galG : g;   // (the bridge over the road: in the galleries' mesh, it fades while the followed car is under it)
          gd.quadUp(A(x0, z0, -1.7, y0), A(x0, z0, 1.7, y0), A(x1, z1, 1.7, y1), A(x1, z1, -1.7, y1), [bed, bed, bed, bed]);
          // (nothing grows or lies in the bridge's two ramps: only the part raised for it, k from rb.r0 to rb.r1, not the railway's other fills. The circles are
          // late ones: a boulder in one is dropped after its random numbers are drawn, so every other boulder and crag of the track stays where it was)
          if (rb && !brg && k >= rb.r0 - 1 && k <= rb.r1 && Math.max(y0 - yg[k], y1 - yg[k + 1]) > 0.6) exclPush(mx, mz, Math.min(14, 3 + 1.9 * Math.max(y0 - yg[k], y1 - yg[k + 1]))).late = true;
          // the bed's sides down to the ground where it is filled; at the road a stone wall closes its end (the bridge over the road itself is built above: rb)
          if (!brg) for (const sd of [-1, 1]) { const F = (x, z, y, e) => { const h = y - caGround(x + ux * sd * 1.7, z + uz * sd * 1.7); if (h < 0.05) return A(x, z, sd * 1.72, y - 0.1); let q = null; const wm = e < 0 || e >= n - 1 || cut[e] || inR(r.br, (cum[e] + cum[e + 1]) / 2) ? 3 : 12; for (let w = 1; w <= wm; w++) { const p = A(x, z, sd * (1.7 + w), 0), nn = API.vrNear(p[0], p[2]), gy = caGround(p[0], p[2]); if (q && nn.i >= 0 && nn.dd < 1) break; q = p; q[1] = Math.min(y, gy) - 0.15; if (y - gy < w / 1.9) break; } return q; };   // (out at 1.9 in 1 till it meets the ground, never into the road; steep at a stone wall)
            const f0 = F(x0, z0, y0, k - 1), f1 = F(x1, z1, y1, k + 1), n0 = API.vrNear(f0[0], f0[2]), n1 = API.vrNear(f1[0], f1[2]); if ((n0.i >= 0 && n0.dd < 0.6) || (n1.i >= 0 && n1.dd < 0.6)) continue;
            // (the ground's scree, as the terrain round it: its colour, grit and UVs; shaded from the side's own slope at the bed into the ground's at the foot, where it runs out without an edge)
            const V = (p, q, foot) => { const sx = (caGround(p[0] + 2.5, p[2]) - caGround(p[0] - 2.5, p[2])) / 5, sz = (caGround(p[0], p[2] + 2.5) - caGround(p[0], p[2] - 2.5)) / 5, k = foot ? 0 : 0.6 * clamp((p[1] - q[1]) / Math.max(0.5, Math.hypot(p[0] - q[0], p[2] - q[2])), 0, 0.7);
              const nx = -sx + ux * sd * k, nz = -sz + uz * sd * k, l = Math.hypot(nx, 1, nz); return [p, [nx / l, 1 / l, nz / l], caGCol(p[0], p[2]), [p[0] / 10, -p[2] / 10]]; };
            const e0 = A(x0, z0, sd * 1.7, y0), e1 = A(x1, z1, sd * 1.7, y1), a = V(e0, f0), b = V(e1, f1), c = V(f1, e1, true), d = V(f0, e0, true), inn = [mx, (y0 + y1) / 2 - 30, mz], gb = bedG.get(mx, mz);
            for (const [p, q, t] of [[a, b, c], [a, c, d]]) gb.triON(p[0], q[0], t[0], p[1], q[1], t[1], inn, p[2], q[2], t[2], p[3], q[3], t[3]); }
          for (const [e, ex, ez, ey, sg] of [[k - 1, x0, z0, y0, 1], [k + 1, x1, z1, y1, -1]]) if (!r.pot && (cut[e] === 2 || (!brg && e >= 0 && e < n - 1 && !cut[e] && inR(r.br, (cum[e] + cum[e + 1]) / 2)))) { const cx = ex + dx / L * 0.6 * sg, cz = ez + dz / L * 0.6 * sg, bot = Math.min(ey - 1, ...[-2, 0, 2].map(o => caGround(ex + ux * o, ez + uz * o))) - 0.8;
            box(g, cx, bot, cz, 1.4, ey - 0.04 - bot, 4.4, Math.atan2(dz, dx), stone); box(g, cx, ey - 0.05, cz, 1.5, 0.3, 4.5, Math.atan2(dz, dx), [0.62, 0.59, 0.54]); }
          if (!r.pot) for (const o of [-0.5, 0.5]) gd.quadUp(A(x0, z0, o - 0.04, y0 + 0.16), A(x0, z0, o + 0.04, y0 + 0.16), A(x1, z1, o + 0.04, y1 + 0.16), A(x1, z1, o - 0.04, y1 + 0.16), [rust, rust, rust, rust]);
          if (rbk) {   // a through plate girder bridge: two rusted steel girders beside the track, the deck between them, concrete piers outside the barriers
            const rot = Math.atan2(dz, dx); box(galG, mx, y0 - 0.5, mz, L + 0.1, 0.4, 3.6, rot, [0.3, 0.27, 0.25]);
            for (const o of [-1.95, 1.95]) { box(galG, mx + ux * o, y0 - 0.12 - RB_GD, mz + uz * o, L + 0.1, RB_GD + 1.0, 0.3, rot, steelB, [0.4, 0.29, 0.23]); box(galG, mx + ux * o, y0 - 0.12 - RB_GD, mz + uz * o, L + 0.1, 0.12, 0.6, rot, steelB, null, true); }
            for (const o of [-1.95, 1.95]) for (const t of [0.25, 0.75]) box(galG, lerp(x0, x1, t) + ux * o, y0 - 0.12 - RB_GD, lerp(z0, z1, t) + uz * o, 0.12, RB_GD + 0.95, 0.5, rot, steelB, null, true);   // (stiffeners)
            for (const a of [rb.aL, rb.aR]) if (a > cum[k] && a <= cum[k + 1]) { const q = rb.at(a), bot = Math.min(...[-1.8, 0, 1.8].map(o => caGround(q[0] + ux * o, q[1] + uz * o))) - 0.8, yb = y0 - 0.12 - RB_GD;
              box(g, q[0], bot, q[1], 1.3, yb - 0.5 - bot, 3.2, rot, concB, null, true); box(g, q[0], yb - 0.5, q[1], 1.7, 0.5, 4.6, rot, concB); exclPush(q[0], q[1], 4).late = true; }
          } else if (brg) { box(g, mx, Math.min(y0, y1) - 1.6, mz, L + 0.1, 1.5, 2.6, Math.atan2(dz, dx), [0.32, 0.3, 0.3]); if (k % 3 === 0) box(g, x0, Math.min(caGround(x0, z0), y0 - 2) - 1, z0, 1.6, Math.max(0.5, y0 - caGround(x0, z0) - 0.4), 3.2, Math.atan2(dz, dx), [0.58, 0.55, 0.5]); }
          if (inR(r.cov, am)) {   // the snow shed: a wall on the uphill side, the roof on posts, scree on top
            const up = API.vrDem(mx + ux * 12, mz + uz * 12) > API.vrDem(mx - ux * 12, mz - uz * 12) ? 1 : -1, H = 5.2, inn = [mx, (y0 + y1) / 2 + 2, mz];
            for (const q of [inn, A(mx, mz, up * 6, (y0 + y1) / 2 + 2)]) g.quadO(A(x0, z0, up * 2.6, y0 - 0.5), A(x1, z1, up * 2.6, y1 - 0.5), A(x1, z1, up * 2.6, y1 + H), A(x0, z0, up * 2.6, y0 + H), q === inn ? [shed[0] * 0.85, shed[1] * 0.85, shed[2] * 0.85] : shed, q);
            g.quadO(A(x0, z0, -up * 2.9, y0 + H), A(x1, z1, -up * 2.9, y1 + H), A(x1, z1, up * 3.4, y1 + H + 0.8), A(x0, z0, up * 3.4, y0 + H + 0.8), shedT, [inn[0], inn[1] - 4, inn[2]]);
            g.quadO(A(x0, z0, -up * 2.9, y0 + H - 0.6), A(x1, z1, -up * 2.9, y1 + H - 0.6), A(x1, z1, -up * 2.9, y1 + H), A(x0, z0, -up * 2.9, y0 + H), shed, inn);
            if (k % 2 === 0) { const q = A(x0, z0, -up * 2.6, y0 - 0.4); box(g, q[0], q[1], q[2], 0.5, H + 0.2, 0.5, Math.atan2(dz, dx), shed, null, true); }
          }
          nRailway++;
        }
      }
    }
    galDone();

    /* ---- the retaining wall left of the road beyond the finish (the user's decision caracoles-zid, 23. 12. 2026). Its line is OpenStreetMap's way
       with barrier=retaining_wall (the part within 60 m of the centre line, in the track's metres as tools/cesta/zivice.py lays the map on the line);
       OSM gives no height nor material: about 2 m of grey concrete on its lower side is an ESTIMATE (docs/proge/caracoles.md). 39 to 60 m from the
       centre line, beyond the barrier: no car reaches it, it has no collision ---- */
    {
      const RW = [2508.0, -3197.4, 2656.7, -3189.9], RW_H = 2.0, RW_T = 0.4, conc = [0.63, 0.61, 0.57], cope = [0.7, 0.68, 0.64];
      const dx = RW[2] - RW[0], dz = RW[3] - RW[1], L = Math.hypot(dx, dz), ux = -dz / L, uz = dx / L, rot = Math.atan2(dz, dx), n = Math.ceil(L / 3), near = [];
      let nW = 0, hMax = 0;
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, x = RW[0] + dx * t, z = RW[1] + dz * t, d = API.vrNear(x, z).dd; if (d < 3) continue;   // (never at the road)
        const gs = []; for (const a of [-0.5, 0, 0.5]) for (const o of [-1, 1]) gs.push(caGround(x + dx / n * a + ux * o, z + dz / n * a + uz * o));
        const lowSide = Math.min(caGround(x + ux, z + uz), caGround(x - ux, z - uz)), top = lowSide + RW_H, bot = Math.min(...gs) - 0.6, g = scen.get(x, z);
        box(g, x, bot, z, L / n + 0.02, top - bot, RW_T, rot, conc); box(g, x, top, z, L / n + 0.02, 0.1, RW_T + 0.12, rot, cope);
        exclPush(x, z, 1.6).late = true; nW++; near.push(d); hMax = Math.max(hMax, top - Math.min(...gs));
      }
      out.caRetWall = { pieces: nW, len: +L.toFixed(1), height: RW_H, nearest: +Math.min(...near).toFixed(1), farthest: +Math.max(...near).toFixed(1), tallest: +hMax.toFixed(2) };
    }

    /* ---- Portillo's ski lifts (stopped for the summer): a steel pylon every ~60 m with its cross arm and wheels, the hauling cable, a chair every
       14 m on a chair lift; the stations at both ends ---- */
    {
      const st = [0.42, 0.44, 0.48], blk = [0.1, 0.1, 0.12], seat = [0.2, 0.3, 0.55];
      (def.lifts || []).forEach(([x0, z0, x1, z1, kind], li) => {
        const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, rot = Math.atan2(uz, ux), m = Math.max(2, Math.round(L / 60)), tops = [];
        const at = (def.liftPyl || {})[li] ? [0].concat(def.liftPyl[li], [L]) : Array.from({ length: m + 1 }, (_, k) => L * k / m), n = at.length - 1;   // (the pylons where OSM has them; else evenly)
        for (let k = 0; k <= n; k++) {
          let x = x0 + ux * at[k], z = z0 + uz * at[k]; const nn = API.vrNear(x, z);
          if (API.vrDist(x, z) > 430) { tops.push(null); continue; }
          if (nn.i >= 0 && nn.dd < 3) {   // (never on the road: a step along the line, 14 m, or further either way until clear of every leg of the road; S10, docs/pregled-sveta.md)
            const bx = x, bz = z; let bd = -1;
            for (const e of [14, -14, 21, -21, 28, -28, 7, -7]) { const cx = bx + ux * e, cz = bz + uz * e, q = API.vrNear(cx, cz), dd = q.i < 0 ? 1e9 : q.dd;
              if (dd > bd) { bd = dd; x = cx; z = cz; } if (dd >= 3) break; }
          }
          const end = k === 0 || k === n; tops.push([x, caGround(x, z) + (end ? 4.5 : kind === 0 ? 9.9 + (k % 3) : 6.9), z, end]);
        }
        // (a chair lift's cable: the chairs clear of the ground, and over the road above the arches: the pylons on both sides are as high as that takes)
        if (kind === 0) for (let k = 0; k < n; k++) { const a = tops[k], b = tops[k + 1]; if (!a || !b) continue; const l = Math.hypot(b[0] - a[0], b[2] - a[2]); let up = 0;
          for (let t = 8; t < l - 8; t += 3) { const f = t / l, x = lerp(a[0], b[0], f), z = lerp(a[2], b[2], f), q = API.vrNear(x, z), need = (q.i >= 0 && q.dd < 5 ? T.hy[q.i] + 11.2 : caGround(x, z) + 4.8) + 0.4 - lerp(a[1], b[1], f);
            if (need > 0) up = Math.max(up, need / (a[3] ? f : b[3] ? 1 - f : 1)); }
          up = Math.min(up, 14); if (!a[3]) a[1] += up; if (!b[3]) b[1] += up; }
        for (const p of tops) { if (!p) continue; const [x, ty, z, end] = p, y = caGround(x, z), g = scen.get(x, z), h = ty - y + (end ? 0 : 0.1);
          if (end) { box(g, x, y - 0.3, z, 7, 3.6, 5, rot, [0.82, 0.8, 0.74], [0.5, 0.2, 0.15], true); cyl(g, x, y + 3.3, z, 2.0, 0.3, 10, st); exclPush(x, z, 6); CR.block(x, z, 7.5, 5.5, rot); }
          else { cyl(g, x, y - 0.3, z, kind === 0 ? (h > 15 ? 0.42 : 0.3) : 0.2, h + 0.3, 6, st); box(g, x, y + h, z, 0.4, 0.35, kind === 0 ? 4.6 : 1.6, rot, st); exclPush(x, z, 1.2); CR.avoid(x, z, 0.8); }
        }
        for (let k = 0; k < n; k++) { const a = tops[k], b = tops[k + 1]; if (!a || !b) continue;
          for (const side of kind === 0 ? [-2.1, 2.1] : [0]) { const ox = -uz * side, oz = ux * side, g = scen.get((a[0] + b[0]) / 2, (a[2] + b[2]) / 2);
            API.ouRod(g, [a[0] + ox, a[1], a[2] + oz], [b[0] + ox, b[1], b[2] + oz], 0.03, blk, 3);
            if (kind === 0) for (let t = 7; t < Math.hypot(b[0] - a[0], b[2] - a[2]) - 4; t += 14) { const f = t / Math.hypot(b[0] - a[0], b[2] - a[2]), cx = lerp(a[0], b[0], f) + ox, cz = lerp(a[2], b[2], f) + oz, cy = lerp(a[1], b[1], f) - 0.4 * Math.sin(f * PI);
              API.ouRod(g, [cx, cy, cz], [cx, cy - 2.1, cz], 0.025, st, 3); box(g, cx, cy - 2.6, cz, 0.5, 0.45, 1.2, rot, seat); } } }
      });
    }

    /* ---- spectators: the start and the finish, the checkpoints, the insides and outsides of every third curve, the viewpoint at curve 17, a few
       groups along the road ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.6, gap: 1.05, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.25, flag: 0.16, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 70, sStart + 70, sd, { rows: 3, dens: 0.6, label: 'CA start' }); run(sFin - 70, sFin + 14, sd, { rows: 3, dens: 0.6, label: 'CA finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 24, s0 + 20, side, { rows: 2, dens: 0.55, label: 'CA cp+' }); run(s0 - 20, s0 + 16, -side, { rows: 2, dens: 0.4, label: 'CA cp-' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k % 3 !== 1 && k !== 16) return; const sm = sStart + d; for (const sd of [-1, 1]) run(sm - 22, sm + 22, sd, { rows: 3, dens: sd === turn ? 0.5 : 0.35, flag: 0.22, label: 'CA curve ' + (k + 1) }); });
      { const q = T.names.find(n => n.n.startsWith('Curva 17')); if (q) for (const sd of [-1, 1]) run(sStart + q.d - 60, sStart + q.d + 80, sd, { rows: 3, dens: 0.45, clump: 0.8, label: 'CA mirador' }); }
      for (let s = sStart + 400; s < sFin - 300; s += 560) { const sd = rpHash(Math.round(s), 5) < 0.5 ? -1 : 1; if (galAt[T.idx(s)]) continue; run(s, s + 24, sd, { rows: 2, dens: 0.35, clump: 0.9, label: 'CA group' }); }
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the plants (instanced per 96 m chunk): tufts of bunch grass where the grass grows (lc 1) and here and there on the scree, low shrubs, green
       cushion plants on the rocky ground up high; boulders half sunk in the scree. Thicker near the road, none on the snow, the water, the cliffs ---- */
    const pMat = API.ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    const wMat = tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), wB = wMat.onBeforeCompile; API.ouCutMat(wMat, cut);   // (the bunch grass: in the wind, and the cut)
    { const cB = wMat.onBeforeCompile; wMat.onBeforeCompile = (sh) => { wB(sh); cB(sh); }; wMat.customProgramCacheKey = () => 'tuftWindCut'; wMat.side = THREE.FrontSide; }   // (the blades have both faces, each lit as it faces)
    const pk = [0, 1, 2, 3, 4].map(k => new IChunks(caPlantGeo(k), k === 0 ? wMat : k === 3 && NAS ? out.matV : pMat, k === 4 ? 64 : 96));   // (the stones: in smaller chunks, culled closer to the view)
    let nPlants = 0;
    {
      const G = P.G, Lt = API.VRC * API.VRT, maxT = Math.round(70000 * dens), RT = rng(2961), SP = 3.4 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = API.vrDist(x, z); if (hd > LOD.radius(230)) continue;   // (LOD: a shorter plant/tree draw distance on the lower tiers)
          if (hd > LOD.radius(70) && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;   // (farther out every other spot)
          const c = API.vrLC(x, z), y0 = caGround(x, z), A = y0 + base, sl = caSlope(x, z);
          let kind = -1;
          if (c === 1) kind = r1 < 0.52 ? 0 : r1 < 0.56 ? 1 : -1;
          else if (c === 2) kind = r1 < 0.3 ? 1 : r1 < 0.42 ? 0 : -1;
          else if (c === 0) kind = r1 < 0.05 ? 0 : r1 < 0.065 ? 3 : A > 2620 && r1 < 0.085 ? 2 : r1 < 0.09 ? 1 : -1;
          if (kind < 0) continue;
          if (sl > (kind === 3 ? 1.1 : 0.85)) continue;
          if (API.vrWater(x, z).e > -3) continue;
          const nn = API.vrNear(x, z); if (nn.i >= 0 && nn.dd < 1.6) continue;
          if (excluded(x, z, true)) continue;
          const ny = 1 / Math.sqrt(1 + sl * sl); if (caSnow(x, z, A, ny, 0) > 0.35) continue;
          if (excluded(x, z)) { if (++nPlants >= maxT) break grid; continue; }   // (in a late circle: not planted but counted, so the cap falls where it did)
          if (kind === 0) pk[0].add(x, y0 - 0.05, z, r2 * TAU, 0.6 + r3 * 0.6, 0.45 + r4 * 0.45, [0.92 + r2 * 0.16, 0.92 + r3 * 0.12, 0.88 + r4 * 0.16]);
          else if (kind === 1) pk[1].add(x, y0 - 0.1, z, r2 * TAU, 0.6 + r3 * 0.9, 0.5 + r4 * 0.6, [0.9 + r2 * 0.2, (0.9 + r2 * 0.2) * (0.97 + r3 * 0.04), (0.9 + r2 * 0.2) * 0.95]);   // (lighter and darker, not greener)
          else if (kind === 2) pk[2].add(x, y0 - 0.08, z, r2 * TAU, 0.5 + r3 * 0.9, 0.35 + r4 * 0.35, [0.9 + r2 * 0.2, 0.95 + r3 * 0.1, 0.9]);
          else { const k = 0.85 + r3 * 0.3, rc = r2 < 0.3 ? [1.03, 0.97, 0.92] : r2 < 0.55 ? [1.04, 1.01, 0.95] : [0.92, 0.92, 0.93]; pk[3].add(x, y0 - 0.15, z, r4 * TAU, 0.5 + r3 * 1.4, 0.4 + r4 * 1.0, [rc[0] * k, rc[1] * k, rc[2] * k]); }
          if (++nPlants >= maxT) break grid;
        }
      }
    }
    {   // the scree's stones: little clusters strewn beside the road, thickest at its edge and thinning out over ~45 m; fewer on the grass, none on the
      // road, the snow or the water
      const RS = rng(2967), maxS = Math.round(26000 * dens); let nS = 0;
      edge: for (let s = 12; s < T.len - 12; s += 0.9 / dens) for (const side of [-1, 1]) {
        if (galAt[T.idx(s)]) continue;
        const o = 1.7 + Math.pow(RS(), 2) * 42, [x, z] = onSide(s, side, o), r1 = RS(), r2 = RS(), r3 = RS();
        if (API.vrNear(x, z).dd < 1.2 || excluded(x, z, true) || API.vrWater(x, z).e > -3) continue;
        const y0 = caGround(x, z), sl = caSlope(x, z); if (sl > 1.15 || (API.vrLC(x, z) === 1 && r1 < 0.45)) continue;
        if (caSnow(x, z, y0 + base, 1 / Math.sqrt(1 + sl * sl), 0) > 0.3) continue;
        if (excluded(x, z)) { if (++nS >= maxS) break edge; continue; }   // (in a late circle: not laid but counted, so the cap falls where it did)
        const k = 0.84 + r3 * 0.28, sc = 0.85 + r1 * 1.25 - 0.006 * o; pk[4].add(x, y0 - 0.04, z, r2 * TAU, sc, sc * (0.8 + r3 * 0.5), [k, k, k]);   // (a little bigger at the road's edge)
        if (++nS >= maxS) break edge;
      }
    }
    if (NAS) {   // the road's own edge (the plants and stones above keep 5 m off the asphalt): bunches of coirón in groups right off the gravel, low shrubs among them out by the barrier line
      const RB = rng(60102), nb = new IChunks(caPlantGeo(5), wMat, 96), vis = (i, side, o) => { const q = vProf(i, side); for (let k = 0; k < 4; k++) if (o < q[k + 1][0]) return T.hy[i] + lerp(q[k][1], q[k + 1][1], clamp((o - q[k][0]) / (q[k + 1][0] - q[k][0]), 0, 1)); return null; };
      pk.push(nb); let nS = 0, nG = 0;
      for (let s = 12; s < sStart + (def.concrete != null ? def.concrete : 1e9) && s < T.len - 12; s += 1.5 / dens) for (const side of [-1, 1]) {
        const r1 = RB(), r2 = RB(), r3 = RB(), r4 = RB(), r5 = RB(), i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], g = nz1(i, 11, 91 + side), grm = r1 > 0.9;
        if (galAt[i] || onBr[i] || !grm && r1 > 0.05 + 0.75 * sstep(0.35, 0.75, g) || API.stubVerge(SB, i, side, w + sw, bar)) continue;
        const o = grm ? bar - 0.5 + r2 * 4.5 : w + swA(i, side) + 0.05 + Math.pow(r2, 1.6) * Math.min(3.2, bar - w - 0.4), x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
        if (excluded(x, z, true) || API.vrLC(x, z) === 3 || API.vrWater(x, z).e > -1 || grm && API.vrNear(x, z).dd < -0.6) continue;
        const v = vis(i, side, o), y = v == null ? caGround(x, z) : v; if (caSnow(x, z, y + base, 1, 0) > 0.3) continue;
        const k = 0.86 + r3 * 0.28;
        if (grm) { pk[1].add(x, y - 0.06, z, r4 * TAU, 0.55 + r5 * 0.6, 0.4 + r3 * 0.35, [k, k, k * 0.97]); nG++; }
        else { for (let q = 0, n = 1 + Math.floor(r5 * 2.6), a = r4 * TAU; q < n; q++) {   // (two or three together)
          const f = 1 - 0.18 * q, e = q * (0.34 + 0.2 * r3), dx = Math.cos(a + q * 2.2) * e, dz = Math.sin(a + q * 2.2) * e; if (o + side * (dx * T.nx[i] + dz * T.nz[i]) < w + 0.1) continue;
          nb.add(x + dx, y - 0.05, z + dz, a + q * 1.3, (0.8 + r2 * 0.45) * f, (0.6 + r3 * 0.35) * f, [k, k * (0.97 + r5 * 0.05), k * (0.92 + r2 * 0.1)]); nS++; } }
      }
      for (const q of recni) pk[3].add(...q);
      out.sopiRob = [nS, nG]; out.recni = recni.length;
    }
    for (const t of pk) t.addTo(root, false);

    /* ---- the verges and the slopes: scree and boulders at the foot of the cuts (grey, rust, ochre), crags where the slope rises steep beside the road,
       a few tufts right behind the barrier ---- */
    {
      const RV = rng(2971), rockC = [[0.5, 0.475, 0.435], [0.49, 0.44, 0.39], [0.53, 0.49, 0.43], [0.42, 0.4, 0.38], [0.47, 0.45, 0.425]];   // (the grey-brown of the ground beside the road, Sentinel-2; rust and ochre only a touch)
      const walls = ((window.ZIVICE || {})[def.id] || []).map(r => r[2]);   // (the walls beside the road, js/data/zivice.js: no boulder comes out through one)
      const inWall = (x, z, r) => walls.some(w => { for (let k = 0; k + 3 < w.length; k += 2) { const dx = w[k + 2] - w[k], dz = w[k + 3] - w[k + 1], u = Math.max(0, Math.min(1, ((x - w[k]) * dx + (z - w[k + 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - w[k] - u * dx, z - w[k + 1] - u * dz) < r) return true; } return false; });
      const naTla = (c, x, z, k) => { caIzmera(c, 0, caGCol(x, z).map((v, m) => v * [0.95, 1, 1.07][m]), 0.8); return c.map(v => v * k); };   // (a rock is of the slope it fell from: the ground's hue, a touch greyer; it stood out as a brown ball)
      const lowAt = (x, z, r) => { let y = caGround(x, z); for (let k = 0; k < 8; k++) for (const q of [0.55, 1.05]) y = Math.min(y, caGround(x + Math.cos(k * PI / 4) * r * q, z + Math.sin(k * PI / 4) * r * q)); return y; };   // (the lowest ground under a rock of that radius)
      for (let s = 10; s < T.len - 10; s += 6) for (const side of [-1, 1]) {   // at the foot of the cuts and out on the scree
        const i = T.idx(s); if (galAt[i] || RV() > 0.36) continue;
        const o = 1.6 + Math.pow(RV(), 1.5) * 40, [x, z] = onSide(s, side, o), sz = 0.4 + RV() * 1.3; if (API.vrNear(x, z).dd < sz + 0.6 || excluded(x, z, true) || API.vrWater(x, z).e > -3) continue;
        const y = lowAt(x, z, sz), sl = caSlope(x, z); if (sl < 0.3 && API.vrLC(x, z) !== 0) continue;
        const g = scen.get(x, z), col = naTla(vary(rockC[Math.floor(RV() * rockC.length)], RV, 0.12), x, z, 0.82);
        blok(inWall(x, z, sz * 1.3 + 0.3) || excluded(x, z) ? new GB() : g, x, y + sz * 0.38, z, sz * 1.2, sz, sz, RV() * TAU, col, RV, 0.32, gr0);
      }
      for (let s = 16; s < T.len - 16; s += 16) for (const side of [-1, 1]) {   // crags where the slope is steep
        if (RV() < 0.4) continue;
        const [x, z] = onSide(s, side, 8 + RV() * 70); if (excluded(x, z, true) || API.vrNear(x, z).dd < 6 || API.vrDist(x, z) > LOD.cap(90)) continue;
        const sl = caSlope(x, z); if (sl < 0.7) continue;
        const y = caGround(x, z), g = scen.get(x, z), n = 2 + Math.floor(RV() * 3), b0 = vary(rockC[Math.floor(RV() * rockC.length)], RV, 0.08);
        for (let q = 0; q < n; q++) { const r0 = 2 + RV() * 3.8, qx = x + (RV() - 0.5) * 8, qz = z + (RV() - 0.5) * 8, qy = caGround(qx, qz); if (API.vrNear(qx, qz).dd < r0 + 1) continue;
          // (its foot on the lowest ground under it: on a steep slope it stood out in the air below; as high as the slope needs, so that it comes out of it; on a cliff none)
          const lo = lowAt(qx, qz, r0), dh = qy - lo, ry = Math.max(r0 * (0.8 + RV() * 0.8), dh + r0 * 0.45), rz = r0 * (0.7 + RV() * 0.4);
          blok(dh > r0 * 1.5 || excluded(x, z) || excluded(qx, qz) ? new GB() : g, qx, lo + ry * 0.4 - r0 * 0.12, qz, r0, ry, rz, RV() * TAU, naTla(vary(b0, RV, 0.08), qx, qz, 0.7), RV, 0.35, gr0); }
      }
    }

    /* ---- finish the meshes ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    if (HS) HS.addTo(sceneryGroup, (m) => API.ouCutMat(m, cut));   // (the builder's houses: one material, the façade atlas; they fade between the camera and the car, as the rest)
    { const bg = new THREE.Group(); bg.name = 'bedSides'; bedG.addTo(bg, tMat, false, true); for (const m of bg.children) m.geometry.setAttribute('steep', new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count), 1)); root.add(bg); }
    fac.addTo(sceneryGroup, API.ouCutMat(new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }), cut), true, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: caAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: caAtlas2(def.curves || []), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    { const geo = caCondorGeo(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), i0 = T.idx(sStart), L = [];   // three condors over the road
      for (const [r, sp, h, ox, oz, ph] of [[46, 0.16, 46, 30, -20, 0], [62, -0.12, 64, -40, 25, 2.1], [38, 0.2, 38, 10, 55, 4.2]]) {
        const m = new THREE.Mesh(geo, mat); m.scale.setScalar(1.3); m.castShadow = true; root.add(m); L.push({ m, r, sp, h, ox, oz, ph, bank: 0.32 }); }
      out.dyn.condors = { L, x0: T.px[i0], z0: T.pz[i0], y0: T.hy[i0], ax: T.px[i0], az: T.pz[i0], ay: T.hy[i0], t: null };
      caCondors(out.dyn.condors, 0, null); }
    crowdFinish(CR, root, out);
    if (CAT) out.rastje = { moc: World.rastje.MOC, tla: CAT.trava, golo: CAT.golo, pozidano: CAT.pozidano, drevesa: null };   // (Realizem G: no leaves to tint, docs/proge/caracoles.md)
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded: (x, z) => excluded(x, z, true), root, out }, 'caracoles', { gH: caGround, slope: caSlope,
      bad: (x, z) => { const n = API.vrNear(x, z); return n.i >= 0 && galAt[n.i] !== 0 && n.dd < 1.2; } });   // (the roadside ground for the chase camera: js/world-chase-bt13.js; nothing in a gallery's parapet and pillars); the late circles of the bridge and the retaining wall are left out, so its random sequence stays as it was
    const robSt = caRobPopravi(root, base);
    out.stats = { plants: nPlants, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), railway: nRailway, galleries: GAL.length, sideRoads: out.stubStats.n };   // (read by the tests)
    out.stats.robPopravek = robSt;
    if (HS) out.stats.stavbe = HS.stats;
    return out;
  }

  Object.assign(API, { CAN, CA_SNC, caCar, caCondorGeo, caCondors, caGCol, caGH, caGround, caGroundRail, caH, caNear, caPlantGeo, caProps, caSlope, caTileGeo, caTileOn });   // (what World and the other worlds use of this one)
  World.keep('VR', 'caracoles');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.caracoles = (scene, tex, opts) => { NAS = true; try { return buildCaracoles(scene, tex, opts); } finally { CAT = null; NAS = false; } };   // (Realizem G: the hue stays
  // this track's: the other worlds' caCol, caGCol and caTileGeo calls get the game's own colours)
})();
