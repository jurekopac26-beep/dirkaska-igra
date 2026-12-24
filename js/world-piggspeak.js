/* =========================================================================
   WORLD — Piggs Peak (theme 'piggspeak'): the gravel MR20 between Bulembu and Piggs Peak in the north-west of Eswatini (docs/proge/piggspeak.md):
   down from the ridge east of Bulembu through the pine plantations, past a brickyard, a hamlet and a stand of eucalyptus to the bridge over the
   Nkhomazana stream, then up the bends toward Piggs Peak. Its own builder (World.ext.piggspeak) in a file of its own, on World's shared corridor
   helpers (World.api: nrPrep's terrain from the track's dem and land cover) and the scenery data of js/data/piggspeak.js (OpenStreetMap,
   Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the red laterite gravel with its two
   wheel tracks, the plantation pines in their straight rows (compartments of different ages, firebreaks, a felled and replanted block here and
   there), the tall pale eucalyptus of the stand, wattle scrub and grass on the open slopes, the earth banks of the cuttings and white posts on
   the outside of the bends, the brickyard (open sheds, stacks of bricks drying, a clamp kiln), the hamlet's block houses and rondavels with
   their corrugated and thatched roofs, the stream in its gully under a plain concrete bridge, the raised boom of the checkpoint. Farther out
   only the terrain from the heights and the far land, the plantations' mosaic. Only geographic and plain names (no people, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, brookMat, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable, ico, inPoly, lerp,
    nrDist, nrFir, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const CHECKPOINT = [1684.8, -627.6];   // the checkpoint's boom (OSM barrier=checkpoint) by the brickyard, ~1.8 km

  // ---- the trees (unit height 1, instanced): 0 a plantation pine (a tall straight trunk bare to two thirds, a narrow crown of drooping
  //      tiers), 1 a eucalyptus (a pale smooth trunk, a high open crown of grey-green clumps), 2 a wattle bush (dark olive, rounded), 3 a tuft
  //      of the highveld grass (squat, sunk) ----
  function ppTreeGeo(kind) {
    const g = new GB(), R = rng(5310 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.022, 0.8, 5, [0.42, 0.3, 0.22], null, 0.012);
      const nd = [0.2, 0.31, 0.17], ndT = [0.26, 0.38, 0.2];
      nrFir(g, 0, 0.5, 0, 0.16, 0.26, 5, nd, ndT, 0.2, 0.03);
      nrFir(g, 0, 0.66, 0, 0.13, 0.22, 5, nd, ndT, 0.9, 0.025);
      nrFir(g, 0, 0.8, 0, 0.09, 0.2, 4, ndT, ndT, 1.6, 0.02);
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.02, 0.72, 5, [0.8, 0.77, 0.7], null, 0.011);
      cyl(g, 0, 0.55, 0, 0.011, 0.2, 4, [0.76, 0.72, 0.64], null, 0.006);
      const lf = [0.44, 0.52, 0.42], lfD = [0.36, 0.44, 0.36];
      ico(g, 0.02, 0.84, 0, 0.12, 0.7, lf, R, 0.3);
      nrLump(g, -0.07, 0.74, 0.04, 0.09, 0.7, lfD, R, 0.3);
      nrLump(g, 0.06, 0.7, -0.06, 0.08, 0.7, lf, R, 0.3);
    } else if (kind === 2) {
      cyl(g, 0, -0.02, 0, 0.05, 0.3, 4, [0.34, 0.28, 0.22], null, 0.03);
      ico(g, 0, 0.6, 0, 0.42, 0.7, [0.3, 0.38, 0.2], R, 0.26); nrLump(g, 0.18, 0.55, 0.1, 0.26, 0.7, [0.34, 0.42, 0.22], R, 0.22);
    } else {
      ico(g, 0, 0.42, 0, 0.5, 0.9, [0.6, 0.64, 0.36], R, 0.32);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function ppGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): grass with streaks of the blades, flecks of red earth and needles
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(5313), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(5314, 36), n2 = valueNoise2(5315, 8), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 200 * k); d[o + 1] = Math.min(255, 204 * k); d[o + 2] = Math.min(255, 176 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1000; k++) { const px = r() * S, py = r() * S, g = 150 + r() * 70; x.strokeStyle = `rgba(${g - 10},${g + 20},${g - 60},0.35)`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - 2 - r() * 4); x.stroke(); }
    for (let k = 0; k < 260; k++) { const px = r() * S, py = r() * S; x.fillStyle = `rgba(${160 + r() * 40},${76 + r() * 30},${46},0.3)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    for (let k = 0; k < 220; k++) { const px = r() * S, py = r() * S, a = r() * TAU; x.strokeStyle = 'rgba(120,80,50,0.3)'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 4, py + Math.sin(a) * 4); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildPiggspeak(scene, tex, opts) {
    const R = rng(5310), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = PP_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    const poly = (f) => { const p = []; for (let k = 0; k + 1 < f.length; k += 2) p.push([f[k], f[k + 1]]); return p; };
    const mark = (kind) => { const m = (LD.marks || []).find(q => q[1] === kind); return m ? poly(m[4]) : null; };
    const EUC = mark('forest'), BRICK = mark('industrial'), HAM = mark('residential');
    const inEuc = (x, z) => !!EUC && inPoly(EUC, x, z), inBrick = (x, z) => !!BRICK && inPoly(BRICK, x, z), inHam = (x, z) => !!HAM && inPoly(HAM, x, z);
    // what keeps the trees off (the buildings, the crowds, the start, the stream), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    // the plantation's compartments (150 m blocks): each its own age (the trees' height) and row direction; some felled and replanted with
    // young pines; a firebreak along some of the blocks' edges (8 m of grass)
    const BC = 150;
    const blk = (x, z) => { const bx = Math.floor(x / BC), bz = Math.floor(z / BC), u = x - bx * BC, v = z - bz * BC;
      const brk = (crH(bx, bz, 62) < 0.45 && u < 8) || (crH(bx, bz, 63) < 0.45 && v < 8);
      return { fell: crH(bx, bz, 61) < 0.15, brk, age: crH(bx, bz, 64), ang: crH(bx, bz, 65) * Math.PI }; };

    // ---- the bridge over the Nkhomazana: its samples, the deck's height; the stream's gully carved under it (nrPrep's pad) ----
    const BR = (def.bridges || [])[0] || null, onBridge = new Uint8Array(N);
    let brX = 0, brZ = 0, brY = 0;
    if (BR) { for (let i = 0; i < N; i++) { const d = dS(i * ds); if (d >= BR[0] - 3 && d <= BR[1] + 3) onBridge[i] = d >= BR[0] && d <= BR[1] ? 2 : 1; }
      const im = T.idx(sAt((BR[0] + BR[1]) / 2)); brX = T.px[im]; brZ = T.pz[im]; brY = T.hy[im]; }
    const streams = (LD.water || []).map(poly), segs = [];
    for (const p of streams) for (let k = 0; k + 1 < p.length; k++) segs.push([p[k][0], p[k][1], p[k + 1][0], p[k + 1][1]]);
    const segsNear = BR ? segs.filter(q => Math.min(Math.hypot(q[0] - brX, q[1] - brZ), Math.hypot(q[2] - brX, q[3] - brZ)) < 220) : [];
    const streamD = (x, z, S) => { let d = 1e9; for (const [ax, az, bx, bz] of S) { const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1, t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    if (BR && segsNear.length) {
      const floorY = brY - 5.2;
      P.pad = (x, z, h) => { const d0 = Math.hypot(x - brX, z - brZ); if (d0 > 110) return h;
        const sd = streamD(x, z, segsNear), tgt = floorY + Math.max(0, sd - 2.2) * 0.85; return tgt >= h ? h : lerp(h, tgt, sstep(110, 55, d0)); };
    }

    // the ground's colours (the wet summer on the Highveld's edge): green grass in patches of straw, the red earth where it is bare and in the
    // cuttings, the plantations' dark canopy beyond the trees built, the rust floor of needles under them, the eucalyptus' paler litter, the
    // brickyard's trodden clay
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), B = blk(x, z), eu = inEuc(x, z);
      let r = 0.5 + (m - 0.5) * 0.1, g = 0.6 + (m - 0.5) * 0.1 + (q - 0.5) * 0.05, b = 0.3 + (q - 0.5) * 0.06;
      const straw = sstep(0.55, 0.85, P.n2(x, z)) * 0.55; r = lerp(r, 0.72, straw); g = lerp(g, 0.66, straw); b = lerp(b, 0.42, straw);
      const red = sstep(0.66, 0.88, P.n7(x, z)) * 0.6; r = lerp(r, 0.7, red); g = lerp(g, 0.42, red); b = lerp(b, 0.28, red);
      r = lerp(r, 0.4, sc * 0.5); g = lerp(g, 0.46, sc * 0.5); b = lerp(b, 0.24, sc * 0.5);
      const cv = clamp(cov, 0, 1), wood = eu ? 1 : fo * (B.brk ? 0 : 1);
      if (B.fell && !eu) { const f = fo * 0.8; r = lerp(r, 0.54 + m * 0.06, f); g = lerp(g, 0.5, f); b = lerp(b, 0.32, f); }   // (the felled block: slash, stumps, young pines)
      else { const can = wood * (1 - cv), cc = eu ? [0.42, 0.48, 0.38] : [0.21 + m * 0.04, 0.31 + m * 0.04, 0.17];
        r = lerp(r, cc[0], can * 0.85); g = lerp(g, cc[1], can * 0.85); b = lerp(b, cc[2], can * 0.85); }
      const fl = eu ? [0.6, 0.5, 0.38] : [0.5, 0.35, 0.22];
      r = lerp(r, fl[0], cv * 0.75); g = lerp(g, fl[1], cv * 0.75); b = lerp(b, fl[2], cv * 0.75);
      if (BRICK && inBrick(x, z)) { const t = 0.55 + 0.3 * q; r = lerp(r, 0.74, t); g = lerp(g, 0.44, t); b = lerp(b, 0.3, t); }
      const rk = sstep(0.88, 0.66, ny) * 0.9;
      r = lerp(r, 0.7 + q * 0.06, rk); g = lerp(g, 0.38 + q * 0.05, rk); b = lerp(b, 0.24, rk);
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.74, t); g = lerp(g, 0.46, t); b = lerp(b, 0.32, t); }   // (the red dust of the verges)
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(ppGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: red laterite gravel (World's makadam tinted), two darker wheel tracks along the driving line, the loose gravel thrown to the
       outside of the bends; on the bridge the grey concrete of its deck. White lines across it at the start and the finish ---- */
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.045, shininess: 5, specular: 0x14110d, vertexColors: true });
    out.asphaltMat = sMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileG = 7, grav = [1.14, 0.84, 0.68], conc = [0.98, 0.97, 0.94];
    const colsG = (i) => { const w = T.wAt(i), rl = clamp(T.rl[i], -w + 1.9, w - 1.9); return [-w, -w + 0.45, rl - 1.6, rl - 1.15, rl - 0.65, rl - 0.2, rl + 0.2, rl + 0.65, rl + 1.15, rl + 1.6, w - 0.45, w]; };
    const shadeG = (i, o) => { const w = T.wAt(i), a = Math.abs(o - T.rl[i]), trk = sstep(0.42, 0.68, a) * sstep(1.4, 1.12, a), ao = Math.abs(o);
      let k = 1.0 - 0.2 * trk + 0.05 * sstep(0.45, 0.18, a);
      const outer = Math.sign(o) === -Math.sign(T.k[i]) ? sstep(1 / 400, 1 / 40, Math.abs(T.k[i])) : 0;   // on the outside of a bend the loose gravel thrown out
      k += (0.06 + 0.08 * outer) * sstep(w - 1.2 - 1.2 * outer, w - 0.3, ao) * (1 - trk);
      k *= 0.94 + 0.12 * P.n2(T.px[i] * 0.7 + 50, T.pz[i] * 0.7);
      const c = onBridge[i] === 2 ? conc : grav; return [c[0] * k, c[1] * k, c[2] * k]; };
    for (let c0 = 0; c0 < N - 1; c0 += 60) {
      const gg = new GB(true);
      for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
        const j = i + 1, v0 = i * ds / tileG, v1 = j * ds / tileG, oi = colsG(i), oj = colsG(j), wi = T.wAt(i), wj = T.wAt(j);
        for (let c = 0; c < oi.length - 1; c++) { const a0 = oi[c], a1 = oi[c + 1], b0 = oj[c], b1 = oj[c + 1];
          gg.quadUp(Pt(i, a0, 0.02), Pt(i, a1, 0.02), Pt(j, b1, 0.02), Pt(j, b0, 0.02), [shadeG(i, a0), shadeG(i, a1), shadeG(j, b1), shadeG(j, b0)], [[(a0 + wi) / tileG, v0], [(a1 + wi) / tileG, v0], [(b1 + wj) / tileG, v1], [(b0 + wj) / tileG, v1]]); }
      }
      addM(gg, sMat);
    }
    {
      const gw = new GB(), wht = [0.95, 0.95, 0.92];
      for (const s0 of [sStart, sFin]) { const w = T.wAt(T.idx(s0)), a = atSf(s0 - 0.4, -w + 0.1), b = atSf(s0 - 0.4, w - 0.1), c = atSf(s0 + 0.4, w - 0.1), d = atSf(s0 + 0.4, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      addM(gw, lMat);
    }

    /* ---- the barriers (Core's T.bl / T.br): along the road a bank of red earth with grass on its top (the cuttings' and fills' edges keep
       the car on the road as the walls do elsewhere); on the bridge its concrete parapets; at the start and at the finish white walls with a
       catch fence and the crowd behind it; a barrier across the road at both its ends ---- */
    const finA = dFin + 60, startArea = (i) => { const d = dS(i * ds); return d < 140 || (d > dFin - 100 && d < finA); };
    const kindAt = (i) => (onBridge[i] ? 2 : startArea(i) ? 1 : 0);   // 0 the earth bank, 1 white wall and fence, 2 the bridge's parapet
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const bank = [0.68, 0.4, 0.27], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72], cn = [0.76, 0.75, 0.72], cnD = [0.6, 0.59, 0.56];
    const wallRow = (gr, i, side, k) => {
      const bar = side > 0 ? T.br[i] : T.bl[i], tone = 0.94 + crH(i >> 3, side, 73) * 0.1;
      let p, c;
      if (k === 1) { const o = side * (bar + 0.1), o2 = side * (bar + 0.5); p = [Pt(i, o, -0.5), Pt(i, o, 1.07), Pt(i, o, 1.15), Pt(i, o2, 1.15)]; c = [whD, wh, wh, wh]; }
      else if (k === 2) { const o = side * (bar + 0.05), o2 = side * (bar + 0.45); p = [Pt(i, o, -0.02), Pt(i, o, 0.95), Pt(i, o2, 0.95), Pt(i, o2, -1.25)]; c = [cnD, cn, cn, cnD]; }
      else {   // the earth bank follows the slope: where the hill rises a cut face of red earth up to the ground (grass only on its lip); where it
        // falls or is level a low berm of graded spoil, red with a little grass; its height wanders (the grader's work, not a kerb)
        const gAt = (o) => { const q = side * o; return nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]; };
        const g = gAt(bar + 2.6), wob = P.n7(T.px[i] * 0.7, T.pz[i] * 0.7), gc = API.nrGCol(T.px[i] + T.nx[i] * side * (bar + 3), T.pz[i] + T.nz[i] * side * (bar + 3));
        const e = bank.map(v => v * tone), eD = bank.map(v => v * tone * 0.84), lip = [lerp(e[0], gc[0], 0.55), lerp(e[1], gc[1], 0.55), lerp(e[2], gc[2], 0.55)];
        if (g > 0.7) { const hc = Math.min(2.6, 0.55 + (g - 0.7) * 0.7 + wob * 0.4); p = [Pt(i, side * (bar - 0.4), -0.1), Pt(i, side * (bar + 0.35), hc * 0.55), Pt(i, side * (bar + 0.9), hc), Pt(i, side * (bar + 2.6), Math.max(hc, g))]; c = [eD, e, lip, gc]; }
        else { const hb = 0.3 + wob * 0.22; p = [Pt(i, side * (bar - 0.4), -0.1), Pt(i, side * (bar + 0.25), hb), Pt(i, side * (bar + 0.9), hb * 0.9), Pt(i, side * (bar + 2.4), Math.max(-0.4, Math.min(hb - 0.2, gAt(bar + 2.4))))]; c = [eD, e, lip, gc]; }
      }
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) {
        let prev = -1, pk = -1;
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const k = kindAt(i);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, i, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, i, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
    const scen = new Chunks(128);
    for (let d = 140; d < L - sStart - 2; d += 16) if (d < dFin - 100 || d > finA) {   // the white posts with a red reflector on the outside of the bends
      const i = T.idx(sAt(d)), kk = T.k[i]; if (Math.abs(kk) < 1 / 140 || onBridge[i]) continue;
      const side = kk > 0 ? -1 : 1, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, g = scen.get(x, z), y = T.hy[i] + 0.45;
      box(g, x, y, z, 0.14, 0.95, 0.14, T.hd[i], [0.94, 0.94, 0.92]); box(g, x, y + 0.72, z, 0.15, 0.14, 0.15, T.hd[i], [0.82, 0.16, 0.12]);
    }
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, finA]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15);
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the bridge: the deck's underside and its edge beams, the abutments at both ends down into the gully; the stream under it ---- */
    let nWater = 0;
    if (BR) {
      const gb = new RB(), dk = [0.66, 0.65, 0.62], dkD = [0.5, 0.49, 0.47];
      let pr = -1;
      for (let i = 0; i < N; i++) { if (onBridge[i] !== 2) { pr = -1; continue; }
        const l = -(T.bl[i] + 0.45), r = T.br[i] + 0.45, row = gb.row([Pt(i, r, -1.25), Pt(i, l, -1.25)], [dkD, dkD]); if (pr >= 0) gb.link(pr, row, 0, 1); pr = row; }
      addM(gb, rMat, true);
      for (const d of [BR[0], BR[1]]) { const i = T.idx(sAt(d)), x = T.px[i], z = T.pz[i], span = T.bl[i] + T.br[i] + 1.2, oc = (T.br[i] - T.bl[i]) / 2;
        box(scen.get(x, z), x + T.nx[i] * oc, T.hy[i] - 7, z + T.nz[i] * oc, 1.6, 6.9, span, T.hd[i], dk, dk); }
      // the stream: the Nkhomazana and its branch where they run within ~90 m of the road, a ribbon on its bed (World's brook shader)
      const wg = new Chunks(160, true), cDeep = [0.1, 0.11, 0.07], cShal = [0.2, 0.18, 0.11];
      const rib = (g, ax, az, bx, bz, ya, yb, hw, d0, d1, sl) => { const l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l, S2 = 2 * Math.round(clamp(sl, 0, 1) * 10);
        const pa = (u) => [ax + nx * u, ya, az + nz * u], pb = (u) => [bx + nx * u, yb, bz + nz * u];
        g.quadUp(pa(-hw), pa(0), pb(0), pb(-hw), [cShal, cDeep, cDeep, cShal], [[S2, d0], [S2 + 0.5, d0], [S2 + 0.5, d1], [S2, d1]]);
        g.quadUp(pa(0), pa(hw), pb(hw), pb(0), [cDeep, cShal, cShal, cDeep], [[S2 + 0.5, d0], [S2 + 1, d0], [S2 + 1, d1], [S2 + 0.5, d1]]); };
      for (const p of streams) { let acc = 0;
        for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 4));
          for (let s = 0; s < n; s++) { const x0 = lerp(ax, bx, s / n), z0 = lerp(az, bz, s / n), x1 = lerp(ax, bx, (s + 1) / n), z1 = lerp(az, bz, (s + 1) / n), dl = l / n;
            if (nrDist(x0, z0) > 90 || nrDist(x1, z1) > 90) { acc += dl; continue; }
            const y0 = nrGround(x0, z0) + 0.14, y1 = nrGround(x1, z1) + 0.14;
            rib(wg.get(x0, z0), x0, z0, x1, z1, y0, y1, 1.3, acc / 6, (acc + dl) / 6, Math.abs(y1 - y0) / dl * 4); acc += dl; nWater++;
            if (s % 3 === 0) exclPush(x0, z0, 4.5); } } }
      out.dyn.brook = { uT: { value: 0 } };
      wg.addTo(root, brookMat(out.dyn.brook), false, true);
    }

    /* ---- the verges between the gravel, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.5), -0.08), lift(bar + 2.6, -0.2), lift(bar + 4.2, -0.4)];
    };

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });

    /* ---- the buildings (OSM footprints): near the start the last houses of Bulembu, the brickyard's sheds and the hamlet's houses: plastered
       or brick walls, low roofs of corrugated iron (grey, some rusted); the brickyard's long ones open sheds on posts. In the hamlet besides its
       mapped houses a few homesteads more: a block house and a rondavel with a thatched roof ---- */
    let nBld = 0;
    const WALLS = [[0.86, 0.82, 0.74], [0.9, 0.86, 0.78], [0.82, 0.74, 0.64], [0.84, 0.68, 0.56], [0.8, 0.82, 0.8]], BRK = [0.66, 0.36, 0.26], ROOF = [[0.62, 0.63, 0.62], [0.7, 0.7, 0.68], [0.58, 0.38, 0.26], [0.52, 0.54, 0.56]];
    const footY = (x, z, L2, W2, ang) => { const c = Math.cos(ang), s = Math.sin(ang); let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const lx = a * L2 / 2, lz = b * W2 / 2; y = Math.min(y, nrGround(x + lx * c - lz * s, z + lx * s + lz * c)); } return y; };
    const clearOf = (x, z, r) => { const nn = nrNear(x, z); return !(nn.i >= 0 && nn.dd < r); };
    const house = (x, z, Lh, Wh, ang, h, brick) => {
      if (!clearOf(x, z, Math.max(Lh, Wh) * 0.5 + 1)) return;
      const g = scen.get(x, z), y = footY(x, z, Lh, Wh, ang), hc = crH(x, z, 81), wc = brick ? vary(BRK, R, 0.05) : WALLS[Math.floor(hc * WALLS.length)], rc = ROOF[Math.floor(crH(x, z, 82) * ROOF.length)];
      box(g, x, y - 0.6, z, Lh, h + 0.6, Wh, ang, wc);
      gable(g, x, y + h, z, Lh + 0.5, Wh + 0.7, Math.min(1.4, Wh * 0.16 + 0.3), ang, rc, wc);
      exclPush(x, z, Math.max(Lh, Wh) * 0.6 + 2); nBld++; };
    const shed = (x, z, Lh, Wh, ang, h) => {   // an open shed: posts and a low-pitched roof, a back wall of brick, bricks stacked under it
      if (!clearOf(x, z, Math.max(Lh, Wh) * 0.5 + 1)) return;
      const g = scen.get(x, z), y = footY(x, z, Lh, Wh, ang), c = Math.cos(ang), s = Math.sin(ang), at = (lx, lz) => [x + lx * c - lz * s, z + lx * s + lz * c];
      const nP = Math.max(2, Math.round(Lh / 6));
      for (let k = 0; k <= nP; k++) for (const sd of [-1, 1]) { const [px, pz] = at(-Lh / 2 + k * Lh / nP, sd * Wh / 2); box(g, px, y - 0.4, pz, 0.22, h + 0.4, 0.22, ang, [0.5, 0.46, 0.42]); }
      const [bx, bz] = at(0, Wh / 2); box(g, bx, y - 0.4, bz, Lh, h * 0.55, 0.3, ang, BRK);
      gable(g, x, y + h, z, Lh + 0.6, Wh + 1.0, 0.7, ang, [0.66, 0.4, 0.28], [0.6, 0.6, 0.58]);
      for (let k = 0; k < Math.floor(Lh / 3); k++) { const [px, pz] = at(-Lh / 2 + 1.5 + k * 3, -Wh * 0.1); box(g, px, y, pz, 1.8, 1.0 + crH(px, pz, 83) * 0.6, Wh * 0.5, ang, vary([0.72, 0.4, 0.28], R, 0.05)); }
      exclPush(x, z, Math.max(Lh, Wh) * 0.6 + 3); nBld++; };
    for (const [x, z, Lh, Wh, ang, h0] of LD.bld || []) {
      const h = h0 > 0 ? h0 : 3 + crH(x, z, 84) * 0.8;
      if (inBrick(x, z) && Lh > 10) shed(x, z, Lh, Wh, ang, Math.min(h, 5.5));
      else house(x, z, Lh, Wh, ang, Math.min(h, 4.2), inBrick(x, z));
    }
    {   // the hamlet's homesteads
      let n = 0;
      if (HAM) for (let zz = -490; zz < -320 && n < 8; zz += 26) for (let xx = 1720; xx < 1895 && n < 8; xx += 26) {
        const x = xx + (crH(xx, zz, 85) - 0.5) * 14, z = zz + (crH(xx, zz, 86) - 0.5) * 14;
        if (!inHam(x, z) || excluded(x, z)) continue;
        const rd = nrDist(x, z); if (rd < 16 || rd > 58 || crH(x, z, 87) > 0.6) continue;
        const ang = crH(x, z, 88) * Math.PI, c = Math.cos(ang), s = Math.sin(ang);
        house(x, z, 6.5 + crH(x, z, 89) * 2, 4.2, ang, 2.6, crH(x, z, 90) < 0.3);
        const rx = x + c * 0 - s * 8, rz = z + s * 0 + c * 8, g = scen.get(rx, rz), ry = nrGround(rx, rz);
        if (clearOf(rx, rz, 5)) { cyl(g, rx, ry - 0.4, rz, 2.3, 2.8, 10, [0.72, 0.54, 0.4]); cone(g, rx, ry + 2.4, rz, 3.0, 2.3, 10, [0.66, 0.56, 0.36], [0.58, 0.48, 0.3], crH(rx, rz, 79) * TAU); exclPush(rx, rz, 5); nBld++; }
        n++;
      }
    }

    /* ---- the brickyard: stacks of green bricks drying in rows, a clamp kiln (a stepped pile of bricks, the fired top darker) ---- */
    if (BRICK) {
      let nS = 0, kiln = false;
      for (let zz = -905; zz < -595; zz += 9) for (let xx = 1535; xx < 1810; xx += 7) {
        const x = xx + (crH(xx, zz, 91) - 0.5) * 2, z = zz;
        if (!inBrick(x, z) || excluded(x, z)) continue;
        const rd = nrDist(x, z); if (rd < 12 || rd > 60 || !clearOf(x, z, 4.5)) continue;   // (behind the bank, where the road is wide too)
        const g = scen.get(x, z), y = nrGround(x, z);
        if (!kiln && rd > 22 && rd < 45 && crH(x, z, 92) < 0.4) {
          const a = crH(x, z, 93) * Math.PI;
          box(g, x, y - 0.4, z, 11, 2.6, 6.5, a, [0.68, 0.36, 0.26]); box(g, x, y + 2.2, z, 9, 1.2, 5, a, [0.62, 0.32, 0.24], [0.48, 0.26, 0.2]);
          exclPush(x, z, 9); kiln = true; continue;
        }
        if (crH(x, z, 94) > 0.45) continue;
        box(g, x, y - 0.1, z, 4.5, 1.1 + crH(x, z, 95) * 0.4, 1.0, crH(Math.floor(x / 40), Math.floor(z / 40), 96) * 0.4 + 0.7, vary([0.74, 0.44, 0.32], R, 0.06));
        exclPush(x, z, 3.5); nS++;
      }
      out.bricks = nS;
    }

    /* ---- the checkpoint by the brickyard: a hut and a red and white boom, raised (the race goes through) ---- */
    {
      const [cx, cz] = CHECKPOINT, nn = nrNear(cx, cz), i = nn.i >= 0 ? nn.i : T.idx(0);
      const lat = (cx - T.px[i]) * T.nx[i] + (cz - T.pz[i]) * T.nz[i], side = lat >= 0 ? 1 : -1, bar = side > 0 ? T.br[i] : T.bl[i];
      const [px, pz] = [T.px[i] + T.nx[i] * side * (bar + 1.2), T.pz[i] + T.nz[i] * side * (bar + 1.2)], g = scen.get(px, pz), y = nrGround(px, pz);
      box(g, px, y - 0.3, pz, 0.4, 1.4, 0.4, T.hd[i], [0.86, 0.86, 0.84]);
      for (let k = 0; k < 6; k++) box(g, px, y + 1.1 + k * 0.8, pz, 0.16, 0.8, 0.16, T.hd[i], k % 2 ? [0.94, 0.94, 0.92] : [0.82, 0.14, 0.12]);
      const hx = T.px[i] + T.nx[i] * side * (bar + 4.5) + T.tx[i] * 3, hz = T.pz[i] + T.nz[i] * side * (bar + 4.5) + T.tz[i] * 3, hy = nrGround(hx, hz);
      box(scen.get(hx, hz), hx, hy - 0.4, hz, 2.6, 2.9, 2.4, T.hd[i], [0.86, 0.84, 0.78]); gable(scen.get(hx, hz), hx, hy + 2.5, hz, 3.0, 2.9, 0.5, T.hd[i], [0.62, 0.63, 0.62], [0.86, 0.84, 0.78]);
      exclPush(hx, hz, 4); exclPush(px, pz, 2); out.checkpoint = [px, pz];
    }

    /* ---- the stone walls of OSM by the road (the edge of Bulembu, the brickyard): dry stone, knee high ---- */
    {
      const sc = [0.6, 0.56, 0.5];
      for (const [, f] of LD.walls || []) { const p = poly(f);
        for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 3)), a = Math.atan2(bz - az, bx - ax);
          for (let s = 0; s < n; s++) { const x = lerp(ax, bx, (s + 0.5) / n), z = lerp(az, bz, (s + 0.5) / n); if (!clearOf(x, z, 1.5)) continue;
            box(scen.get(x, z), x, nrGround(x, z) - 0.3, z, l / n + 0.05, 1.2 + crH(x, z, 97) * 0.2, 0.55, a, vary(sc, R, 0.06)); } } }
    }

    /* ---- the side tracks (OSM ways leaving the road): a strip of red earth from behind the bank into the trees ---- */
    {
      const gs = new GB(), ec = [0.66, 0.42, 0.3];
      for (const q of LD.side || []) { const [sd, side, angD, hw] = q, d = sd - 150; if (d < -140 || d > L - sStart) continue;
        const i = T.idx(sAt(d)), a = angD * Math.PI / 180, dx = T.tx[i] * Math.cos(a) + T.nx[i] * Math.sin(a) * 1, dz = T.tz[i] * Math.cos(a) + T.nz[i] * Math.sin(a), bar = side > 0 ? T.br[i] : T.bl[i];
        const wdt = hw === 'track' ? 1.4 : 2.2, nx = -dz, nz = dx; let prev = null;
        for (let t = bar + 1.2; t < bar + 30; t += 2.5) { const x = T.px[i] + dx * t, z = T.pz[i] + dz * t, y = nrGround(x, z) + 0.06, A = [x - nx * wdt, y, z - nz * wdt], B = [x + nx * wdt, y, z + nz * wdt];
          if (prev) gs.quadUp(prev[0], prev[1], B, A, [ec, ec, ec, ec]); prev = [A, B]; exclPush(x, z, wdt + 1.5); } }
      addM(gs, matV);
    }

    /* ---- the start and the finish: a banner over the road on two masts at the line (no words), flags along the walls ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
      box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.2, 0.36, 0.62]);
      box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.86, 0.66, 0.16]);
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.2, 0.36, 0.7], [0.92, 0.76, 0.16], [0.82, 0.16, 0.12], [0.95, 0.95, 0.93]];
      for (let d = -100; d < 130; d += 22) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, at the bridge, at the finish
      const runs = [[-100, 110, 2, 0.35], [dFin - 90, dFin + 20, 2, 0.3]];
      for (const q of T.names) if (/^Most/.test(q.n)) runs.push([q.d - 50, q.d - 10, 1, 0.2]);
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
        const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded });
      }
    }

    /* ---- the trees, within 60 m of the road only: the plantation pines in rows by compartment (each compartment's own age and row direction,
       the firebreaks and the felled blocks bare, these replanted with young pines), the eucalyptus of the stand by the brickyard in its rows,
       wattle bushes on the open slopes and the scrub, tufts of the grass; the ground under the crowns turns to needles (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.06 + instanceMatrix[3].z * 0.04;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.012;\ntransformed.x += wK * sin( uWind * 0.9 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.71 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'ppTreeWind';
    const TK = [0, 1, 2, 3].map(k => new IChunks(ppTreeGeo(k), tMat, 256));
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 pine, 1 eucalyptus, 2 wattle, 3 grass tuft
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[3].add(x, y - 0.25 * hgt, z, rot, wid, hgt, c);
      else TK[sp].add(x, y, z, rot, wid, hgt, c);
      if (sp !== 3) nrShade(x, z, wid * (sp === 0 ? 0.15 : sp === 1 ? 0.14 : 0.42), 1); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(16000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 4.5) for (let xx = xa; xx < xa + Lt; xx += 4.5) {
          const rd0 = nrDist(xx, zz); if (rd0 > NEAR + 4) continue;
          const eu = inEuc(xx, zz), B = blk(xx, zz), cl = nrLC(xx, zz);
          let x, z, sp;
          if (eu || (cl === 1 && !B.brk)) {   // in rows: snap to the compartment's lattice (rows 4.5 m apart, the trees ~3.6 m in a row)
            const a = eu ? 0.35 : B.ang, c = Math.cos(a), s = Math.sin(a), u = xx * c + zz * s, v = -xx * s + zz * c, uq = Math.round(u / 3.6) * 3.6, vq = Math.round(v / 4.5) * 4.5;
            x = uq * c - vq * s + (crH(uq, vq, 22) - 0.5) * 0.6; z = uq * s + vq * c + (crH(uq, vq, 23) - 0.5) * 0.6;
            if (Math.abs(x - xx) > 2.25 || Math.abs(z - zz) > 2.25) continue;   // (each lattice point once, from the grid cell it falls in)
            sp = eu ? 1 : 0;
            if (!eu && B.fell && crH(x, z, 24) > 0.55) continue;
          } else {
            x = xx + (crH(xx, zz, 22) - 0.5) * 4; z = zz + (crH(xx, zz, 23) - 0.5) * 4;
            const h1 = crH(x, z, 24), p = cl === 2 ? 0.3 : cl === 3 ? 0.06 : 0.14; if (h1 > p) continue;
            sp = crH(x, z, 26) < (cl === 2 ? 0.45 : 0.12) ? 2 : 3;
          }
          const rd = nrDist(x, z); if (rd > NEAR) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < (sp <= 1 ? 4.5 : 2.5)) continue;
          if (excluded(x, z) || inBrick(x, z) && sp <= 1) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.88 + crH(x, z, 27) * 0.24, col = [cv * (0.95 + hq * 0.08), cv, cv * (0.95 + hs * 0.08)];
          let hgt, wid;
          if (sp === 0) { hgt = B.fell ? 2.5 + hq * 2.5 : 12 + B.age * 14 + hq * 3; wid = hgt * (B.fell ? 0.7 : 0.55 - B.age * 0.12); }
          else if (sp === 1) { hgt = 26 + hq * 12; wid = hgt * 0.7; }
          else if (sp === 2) { hgt = 2.4 + hq * 2.2; wid = hgt * (1.1 + hs * 0.3); }
          else { hgt = 0.6 + hq * 0.5; wid = hgt * 1.5; }
          plant(sp, x, z, hgt, wid, col);
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the far land beyond the corridor (200 m cells): the plantations' mosaic of dark pine and lighter blocks, the grass of the ridges ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z, sl) => { const cx = Math.floor(x / 400), cz = Math.floor(z / 400), pine = crH(cx, cz, 3) < 0.62 ? 1 : 0, k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 4) * 0.14, rk = clamp(sl * 2.2, 0, 1) * 0.5;
        const c = pine ? [0.24, 0.33, 0.2] : crH(cx, cz, 5) < 0.4 ? [0.42, 0.48, 0.3] : [0.52, 0.58, 0.34];
        return [lerp(c[0], 0.6, rk) * k, lerp(c[1], 0.4, rk) * k, lerp(c[2], 0.28, rk) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1), sl = (Math.max(A[1], B2[1], C[1], Dd[1]) - Math.min(A[1], B2[1], C[1], Dd[1])) / F.cell;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2], sl), colF(Dd[1], Dd[0], Dd[2], sl), colF(C[1], C[0], C[2], sl), colF(B2[1], B2[0], B2[2], sl)]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the needles under the trees; no verge on the bridge ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.62, 0.6, 0.36], dirt = [0.76, 0.48, 0.34];
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          if (onBridge[i]) { pv[0] = pv[1] = -1; continue; }
          const wr = 0.35 + 0.55 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return dirt; if (k < 3) return vw; const gc = API.nrGCol(p[0], p[2]); return k === 3 ? [lerp(vw[0], gc[0], 0.5), lerp(vw[1], gc[1], 0.5), lerp(vw[2], gc[2], 0.5)] : gc; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        addM(gv, gMat);
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    /* ---- the rain: puddles in the wheel tracks and the dips (def.rain), the gravel darker and glistening, the verges darker ---- */
    if (T.puddles && T.puddles.length) {
      const g = new GB(), PP = (s, d) => { const f = s / T.ds, i = clamp(Math.floor(f), 0, T.N - 2), t = f - i, j = i + 1, nx = lerp(T.nx[i], T.nx[j], t), nz = lerp(T.nz[i], T.nz[j], t);
        return [lerp(T.px[i], T.px[j], t) + nx * d, lerp(T.hy[i], T.hy[j], t) + 0.035, lerp(T.pz[i], T.pz[j], t) + nz * d]; };
      const SKY = [0.55, 0.58, 0.6], MID = [0.44, 0.34, 0.28], RIM = [0.4, 0.26, 0.18], n = 14, RP = rng(5341);
      for (const [s, d, hl, hw] of T.puddles) {
        const c = PP(s, d), below = [c[0], c[1] - 5, c[2]], ph = RP() * TAU, wob = [];
        for (let k = 0; k < n; k++) { const a = k / n * TAU; wob.push([Math.cos(a), Math.sin(a), 0.84 + 0.16 * Math.sin(a * 3 + ph) * Math.cos(a * 2 - ph)]); }
        const ring = (f) => wob.map(([cx, sz, ww]) => PP(s + cx * hl * ww * f, d + sz * hw * ww * f)), I = ring(0.62), O = ring(1);
        for (let k = 0; k < n; k++) { const m = (k + 1) % n; g.triO(c, I[k], I[m], SKY, below); g.triO(I[k], O[k], O[m], MID, below, RIM, RIM); g.triO(I[k], O[m], I[m], MID, below, RIM, MID); }
      }
      const m = new THREE.Mesh(g.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.matrixAutoUpdate = false; m.visible = false; m.name = 'puddles'; root.add(m);
      // (the water mirrors the sky: at night, when the fog's colour, the sky's, goes dark, the puddles go dark with it; by day, dawn and dusk as built)
      m.onBeforeRender = (r, sc) => { const f = sc && sc.fog && sc.fog.color; m.material.color.setScalar(f ? clamp((0.3 * f.r + 0.59 * f.g + 0.11 * f.b) / 0.55, 0.25, 1) : 1); };
      out.dyn.wet = { puddles: m, road: sMat, ground: gMat, base: { sh: sMat.shininess, sp: sMat.specular.getHex() } };
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'piggspeak', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear });   // (the roadside ground for the chase camera: js/world-chase-bt14.js)
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, fans: nFans, water: nWater, bricks: out.bricks || 0 };   // (read by the tests)
    return out;
  }

  World.ext.piggspeak = (scene, tex, opts) => buildPiggspeak(scene, tex, opts);
})();
