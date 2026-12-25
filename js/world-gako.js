/* =========================================================================
   WORLD — Gako (theme 'gako'): a red laterite makadam road in Bugesera in the south-east of Rwanda, from the shore of Lake Rumira up the
   slope to the ridge above it, under a 110 kV power line (docs/proge/gako.md). Its own builder (World.ext.gako) in a file of its own, on
   World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover, as Isalo) and the scenery data of
   js/data/gako.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the red earth and the patchwork of
   the small fields (beans, maize, cassava, the bare tilled earth), the banana clumps round the homesteads, the umbrella trees and the
   eucalyptus of the canopy data, the bushes, the earth paths that meet the road, the two houses of OSM by the road, the lattice towers of the
   power line with their conductors, and Lake Rumira (OSM's outline) on the right of the first half. Farther out only the terrain from the
   heights and the far land. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, crH, crowdCtx, crowdFinish, crowdRun, cyl, ico, inPoly, lerp, mergeBands,
    nrDem, nrDist, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, polyDist, rng, shoreBand, sstep,
    valueNoise2, vary, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  // ---- the trees (unit height 1, instanced): 0 an umbrella tree of the savanna (a slim forked trunk, a flat wide crown), 1 a eucalyptus
  //      (a pale tall trunk, a narrow grey-green crown), 2 a banana clump (pseudostems, long broad drooping leaves), 3 a bush ----
  function gkTreeGeo(kind) {
    const g = new GB(), R = rng(3310 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const bark = [0.4, 0.34, 0.28];
      cyl(g, 0, -0.02, 0, 0.035, 0.5, 5, bark, null, 0.026);
      for (const a of [0.4, 2.5, 4.4]) cyl(g, Math.cos(a) * 0.04, 0.42, Math.sin(a) * 0.04, 0.02, 0.3, 4, bark, null, 0.012);
      ico(g, 0, 0.8, 0, 0.5, 0.28, [0.34, 0.42, 0.2], R, 0.2);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + R(); nrLump(g, Math.cos(a) * 0.28, 0.84, Math.sin(a) * 0.28, 0.24, 0.42, [0.38, 0.46, 0.22], R, 0.2); }
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.03, 0.72, 5, [0.78, 0.74, 0.66], null, 0.018);
      ico(g, 0, 0.72, 0, 0.2, 1.5, [0.36, 0.44, 0.34], R, 0.22);
      nrLump(g, 0.07, 0.6, 0.04, 0.14, 1.2, [0.4, 0.47, 0.36], R, 0.2); nrLump(g, -0.06, 0.84, -0.03, 0.12, 1.2, [0.34, 0.42, 0.32], R, 0.2);
    } else if (kind === 2) {
      const st = [0.42, 0.46, 0.24], lf = [0.34, 0.5, 0.2], lfY = [0.52, 0.5, 0.26];
      for (let s = 0; s < 4; s++) {
        const a0 = s / 4 * TAU + R() * 0.8, r0 = s ? 0.12 + R() * 0.06 : 0, sx = Math.cos(a0) * r0, sz = Math.sin(a0) * r0, h = (s ? 0.42 : 0.55) + R() * 0.1;
        cyl(g, sx, -0.02, sz, 0.045, h, 5, st, null, 0.035);
        for (let k = 0; k < 6; k++) {   // (the leaves: long blades from the top of the stem, arching out and drooping at the tip; the old ones yellowed)
          const a = k / 6 * TAU + R() * 0.5, c = (k + s) % 4 === 0 ? lfY : vary(lf, R, 0.1), ca = Math.cos(a), sa = Math.sin(a), wq = 0.06;
          const b = [sx, h, sz], m = [sx + ca * 0.22, h + 0.2, sz + sa * 0.22], t = [sx + ca * 0.42, h + 0.08 - R() * 0.1, sz + sa * 0.42];
          const ml = [m[0] - sa * wq, m[1], m[2] + ca * wq], mr = [m[0] + sa * wq, m[1], m[2] - ca * wq], dn = [sx, h - 1, sz];
          g.triO(b, ml, mr, c, dn); g.triO(ml, t, mr, c, dn);
        }
      }
    } else {
      ico(g, 0, 0.42, 0, 0.5, 0.8, [0.4, 0.44, 0.22], R, 0.3); nrLump(g, 0.2, 0.5, 0.1, 0.3, 0.7, [0.44, 0.48, 0.24], R, 0.25);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function gkGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): red earth with clods, furrows and green flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(3313), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(3314, 40), n2 = valueNoise2(3315, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 204 * k); d[o + 1] = Math.min(255, 194 * k); d[o + 2] = Math.min(255, 184 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 120 + r() * 80; x.strokeStyle = `rgba(${g - 30},${g + 20},${g - 70},0.35)`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - 2 - r() * 4); x.stroke(); }
    for (let k = 0; k < 400; k++) { const px = r() * S, py = r() * S; x.fillStyle = `rgba(${120 + r() * 40},${55 + r() * 25},${35},0.3)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const flat2 = (a) => { const p = []; for (let k = 0; k + 1 < a.length; k += 2) p.push([a[k], a[k + 1]]); return p; };

  function buildGako(scene, tex, opts) {
    const R = rng(3310), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = GK_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)

    // ---- Lake Rumira (OSM's outline, its level from the heights): its box; the bed dug under the level and the land of the shore kept above
    //      it (as Buriram's pond), never inside the barriers ----
    const LK = (LD.lakes || []).map(([name, lvl, a]) => { const poly = flat2(a); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { name, lvl, poly, b: [x0, x1, z0, z1] }; });
    const inLake = (x, z) => { for (const K of LK) { const b = K.b; if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && inPoly(K.poly, x, z)) return true; } return false; };
    nrPrep();
    const P = API.NR, G = P.G, NRN = API.NRN;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    P.pad = (x, z, h) => {
      for (const K of LK) {
        const b = K.b; if (x < b[0] - 10 || x > b[1] + 10 || z < b[2] - 10 || z > b[3] + 10) continue;
        const d = polyDist(K.poly, x, z), f = sstep(1, 6, NRN.dd);
        if (inPoly(K.poly, x, z)) return lerp(h, Math.min(h, K.lvl - Math.min(1.5, 0.1 * d + 0.02 * d * d)), f);
        if (d < 10) { const t = K.lvl + 0.1 * d; return lerp(h, lerp(t, Math.max(h, t), sstep(0, 10, d)), f); }
      }
      return h;
    };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    // what keeps the trees off (the houses, the towers, the crowds, the start), hashed circles; and the lake
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excl0 = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const excluded = (x, z) => excl0(x, z) || inLake(x, z);

    // the ground's colours (the end of the dry season in Bugesera): the red earth, and on it the patchwork of the small fields, each its own
    // crop (beans and maize green, cassava darker, the dry stalks yellow-brown, the tilled earth bare and red, the fallow grass), the darker
    // canopy of the trees, the olive scrub, the red earth again on the steep cuts and on the verges
    const FA = 0.52, Fc = Math.cos(FA), Fs = Math.sin(FA);
    const CROP = [[0.4, 0.5, 0.22], [0.48, 0.56, 0.26], [0.32, 0.42, 0.2], [0.68, 0.6, 0.4], [0.66, 0.44, 0.33], [0.6, 0.42, 0.31], [0.54, 0.54, 0.32], [0.44, 0.52, 0.24]];
    const field = (x, z) => { const u = x * Fc + z * Fs, v = -x * Fs + z * Fc, a = Math.floor(u / 34), b = Math.floor((v + (crH(a, 0, 61) - 0.5) * 14) / 22); return CROP[Math.floor(crH(a, b, 62) * CROP.length)]; };
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), fc = field(x, z);
      let r = fc[0] * (0.94 + (m - 0.5) * 0.14), g = fc[1] * (0.94 + (m - 0.5) * 0.12 + (q - 0.5) * 0.05), b = fc[2] * (0.94 + (q - 0.5) * 0.08);
      const red = sstep(0.66, 0.88, P.n7(x, z)) * 0.6; r = lerp(r, 0.68, red); g = lerp(g, 0.42, red); b = lerp(b, 0.3, red);   // (the bare red earth between)
      r = lerp(r, 0.46, sc * 0.6); g = lerp(g, 0.48, sc * 0.6); b = lerp(b, 0.26, sc * 0.6);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.3 + m * 0.05, can * 0.8); g = lerp(g, 0.38 + m * 0.05, can * 0.8); b = lerp(b, 0.2, can * 0.8);
      r = lerp(r, 0.5, cv * 0.6); g = lerp(g, 0.42, cv * 0.6); b = lerp(b, 0.28, cv * 0.6);
      const rk = sstep(0.9, 0.7, ny) * 0.9; r = lerp(r, 0.7 + q * 0.06, rk); g = lerp(g, 0.42 + q * 0.04, rk); b = lerp(b, 0.3, rk);   // (the laterite of the cuts)
      if (dd < 5) { const t = sstep(5, 0.5, dd); r = lerp(r, 0.72, t); g = lerp(g, 0.47, t); b = lerp(b, 0.34, t); }   // (the red dust of the verges)
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(gkGroundTex()), vertexColors: true });
    // (the coarse ring also fills the bend of the road's V between its two legs, so the land inside it is never the far land's 200 m cells)
    const hullV = (() => { const pts = []; for (let i = 0; i < N; i += 8) pts.push([T.px[i], T.pz[i]]); pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
      for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (let k = pts.length - 1; k >= 0; k--) { const p = pts[k]; while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
      lo.pop(); hi.pop(); return lo.concat(hi); })();
    const tiles = [], tOn = new Set(), TLs = NRC * (G.nx - 1) / G.ntx;
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj) || ((inPoly(hullV, G.x0 + (ti + 0.5) * TLs, G.z0 + (tj + 0.5) * TLs) || polyDist(hullV, G.x0 + (ti + 0.5) * TLs, G.z0 + (tj + 0.5) * TLs) < 260) ? 2 : 0); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); tOn.add(tj * G.ntx + ti); }

    /* ---- the road: red laterite makadam (World's makadam texture tinted red), the two wheel tracks along the racing line darker and
       smoother, the loose gravel at the edges paler; no lines; the chequered lines at the start and at the finish ---- */
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 4, specular: 0x16100c, vertexColors: true });
    sMat.color.setRGB(0.96, 0.72, 0.6); out.asphaltMat = sMat;   // (the makadam's warm beige turned to the red of the laterite)
    // extra rows between two samples where the road turns hard (more than 0.1 rad from one to the next), on a smooth curve through the rows of
    // four samples: the road's edges, the outer bank and the outer verge are then round, not a chain of straight pieces. ra(i): sample i's
    // row { p, c, u }; side: the side it lies on (0: the road itself), only the outside of the bend is rounded. Only the drawing
    const turnS = (i) => T.tx[i] * T.tz[i + 1] - T.tz[i] * T.tx[i + 1];
    const midRows = (gr, r, i, side, ra, n) => {
      const tn = i < N - 1 ? turnS(i) : 0, m = Math.min(6, Math.ceil(Math.asin(Math.min(1, Math.abs(tn))) / 0.1)); if (m < 2 || (side && side * tn > 0)) return r;
      const R = [ra(Math.max(0, i - 1)), ra(i), ra(i + 1), ra(Math.min(N - 1, i + 2))];
      for (let k = 1; k < m; k++) {
        const t = k / m, mix = (a, b) => a.map((v, q) => lerp(v, b[q], t));
        const p = R[1].p.map((v, q) => v.map((b, c) => { const a = R[0].p[q][c], d = R[2].p[q][c], e = R[3].p[q][c]; return c === 1 ? lerp(b, d, t) : 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }));
        const x = gr.row(p, R[1].c.map((c, q) => mix(c, R[2].c[q])), R[1].u && R[1].u.map((u, q) => mix(u, R[2].u[q]))); gr.link(r, x, 0, n); r = x;
      }
      return r;
    };
    const RC = 128, tileG = 7, lat = [0.84, 0.72, 0.68];
    const colsG = (i) => { const w = T.wAt(i), rl = clamp(T.rl[i], -w + 1.9, w - 1.9); return [-w, -w + 0.45, rl - 1.6, rl - 1.15, rl - 0.65, rl - 0.2, rl + 0.2, rl + 0.65, rl + 1.15, rl + 1.6, w - 0.45, w]; };
    const shadeG = (i, o) => { const w = T.wAt(i), a = Math.abs(o - T.rl[i]), trk = sstep(0.42, 0.68, a) * sstep(1.4, 1.12, a), ao = Math.abs(o);
      let k = 1.0 - 0.16 * trk + 0.04 * sstep(0.45, 0.18, a); k += 0.07 * sstep(w - 1.2, w - 0.3, ao) * (1 - trk); k *= 0.93 + 0.12 * P.n2(T.px[i] * 0.7 + 50, T.pz[i] * 0.7);
      return [lat[0] * k, lat[1] * k, lat[2] * k]; };
    const roadRow = (i) => { const w = T.wAt(i), offs = colsG(i), v = i * ds / tileG; return { p: offs.map(o => Pt(i, o, 0.02)), c: offs.map(o => shadeG(i, o)), u: offs.map(o => [(o + w) / tileG, v]) }; };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true); let pr = -1;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const q = roadRow(i), n = q.p.length - 1, r = gr.row(q.p, q.c, q.u); if (pr >= 0) gr.link(midRows(gr, pr, i - 1, 0, roadRow, n), r, 0, n); pr = r;
      }
      addM(gr, sMat);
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

    /* ---- the barriers (Core's T.bl / T.br): along the road a low bank of the red earth (graded up from the road's edge, as the road's
       ditches are), at the start and at the finish white walls with a catch fence and the few spectators behind it; a barrier across the
       road at both its ends ---- */
    const finA = dFin + 60, startArea = (i) => { const d = dS(i * ds); return d < 140 || (d > dFin - 100 && d < finA); };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 the low bank, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const bank = [0.6, 0.37, 0.26], bankT = [0.44, 0.46, 0.25], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    // (inside a bend tighter than its offset a line beside the road crosses itself, and the loop between would stand as a loose end of the bank or a
    // fold of the verge: per sample of the loop the point where the line crosses itself, and where it only runs back a little without a crossing the
    // point on the straight line across, else null, as Matebeng's. Only the drawing; T.bl / T.br stay)
    const zanke = (side, odmik) => {
      const Q = [], cut = new Array(N).fill(null);
      for (let i = 0; i < N; i++) Q.push(Pt(i, side * odmik(i), 0));
      for (let i = 0; i + 3 < N; i++) {
        const ax = Q[i + 1][0] - Q[i][0], az = Q[i + 1][2] - Q[i][2];
        for (let j = Math.min(N - 2, i + 39); j > i + 1; j--) {
          const bx = Q[j + 1][0] - Q[j][0], bz = Q[j + 1][2] - Q[j][2], q = ax * bz - az * bx; if (Math.abs(q) < 1e-9) continue;
          const cx = Q[j][0] - Q[i][0], cz = Q[j][2] - Q[i][2], t = (cx * bz - cz * bx) / q, u = (cx * az - cz * ax) / q; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          const m = [Q[i][0] + ax * t, (Q[i][1] + Q[j + 1][1]) / 2, Q[i][2] + az * t]; for (let k = i + 1; k <= j; k++) Q[k] = cut[k] = m;
          i = j - 1; break;
        }
      }
      for (let p = 1; p + 1 < N; p++) {
        const back = (i) => (Q[i + 1][0] - Q[i][0]) * T.tx[i] + (Q[i + 1][2] - Q[i][2]) * T.tz[i] < -1e-6; if (!back(p)) continue;
        let l = p, r = p + 1; while (r + 1 < N && back(r)) r++;
        for (let k = 0; k < 12; k++) {
          const dx = Q[r][0] - Q[l][0], dz = Q[r][2] - Q[l][2], d = Math.hypot(dx, dz), bend = (i) => { const ex = Q[i + 1][0] - Q[i][0], ez = Q[i + 1][2] - Q[i][2]; return ex * dx + ez * dz < 0.7 * d * Math.hypot(ex, ez); };
          const bl = l > 0 && (d < 0.5 || bend(l - 1)), br = r + 1 < N && (d < 0.5 || bend(r)); if (!bl && !br) break;
          if (bl) l--; if (br) r++;
        }
        const A = Q[l], B = Q[r]; for (let k = l + 1; k < r; k++) { const t = (k - l) / (r - l); Q[k] = cut[k] = [0, 1, 2].map(c => lerp(A[c], B[c], t)); }
        p = r - 1;
      }
      return cut;
    };
    const zankeOb = (odmiki) => [-1, 1].map(side => odmiki.map(f => zanke(side, (i) => f(i, side > 0 ? T.br[i] : T.bl[i]))));
    const bankO = [-0.4, 0.2, 1.4, 2.4], bankH = [-0.1, 0.62, 0.62, -0.3], bankZ = zankeOb(bankO.map(e => (i, b) => b + e));
    const wallPts = (i, side, k) => {
      const bar = side > 0 ? T.br[i] : T.bl[i], tone = 0.94 + crH(i >> 3, side, 73) * 0.1;
      let p, c;
      if (k === 1) { const o = side * (bar + 0.1), o2 = side * (bar + 0.5); p = [Pt(i, o, -0.5), Pt(i, o, 1.07), Pt(i, o, 1.15), Pt(i, o2, 1.15)]; c = [whD, wh, wh, wh]; }
      else { p = bankO.map((e, n) => { const m = bankZ[side > 0 ? 1 : 0][n][i]; return m ? [m[0], m[1] + bankH[n], m[2]] : Pt(i, side * (bar + e), bankH[n]); }); c = [bank.map(v => v * tone), bankT.map(v => v * tone), bankT.map(v => v * tone), bank.map(v => v * tone * 0.9)]; }   // (grass on its top)
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return { p, c };
    };
    const wallRow = (gr, i, side, k) => { const q = wallPts(i, side, k); return gr.row(q.p, q.c); };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) {
        let prev = -1, pk = -1;
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const k = kindAt(i);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, i, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, i, side, k); if (prev >= 0) gr.link(midRows(gr, prev, i - 1, side, (j) => wallPts(j, side, k), 3), r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
    const scen = new Chunks(128);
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

    /* ---- the verges between the makadam, the banks and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.5), -0.08), lift(bar + 2.6, -0.2), lift(bar + 4.2, -0.4)];
    };

    const robZ = zankeOb([(i, b) => Math.max(T.wAt(i) + 1.2, b - 0.5), (i, b) => b + 2.6, (i, b) => b + 4.2]);   // (the verge's three outer points)
    const vergePts = (i, side, vr) => vr.map(([o, h], k) => { const m = k > 1 ? robZ[side > 0 ? 1 : 0][k - 2][i] : null; return m ? [m[0], Math.max(m[1] + [-0.08, -0.2, -0.4][k - 2], nrGround(m[0], m[2]) + 0.06), m[2]] : Pt(i, side * o, h); });

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });

    /* ---- Lake Rumira: flat at its level (World's waterMat: wavelets, the sky mirrored, darker near the land), a shore band where the
       terrain meets it, only within ~450 m of the road (the corridor's tiles); nothing stands in it ---- */
    let nLakes = 0;
    if (LK.length) {
      const gw = new GB(true), wc = [1, 1, 1], bands = [], gi = (v, o, n) => clamp(Math.floor((v - o) / NRC), 0, n - 1);
      let rx0 = 1e9, rx1 = -1e9, rz0 = 1e9, rz1 = -1e9; for (let i = 0; i < N; i++) { rx0 = Math.min(rx0, T.px[i]); rx1 = Math.max(rx1, T.px[i]); rz0 = Math.min(rz0, T.pz[i]); rz1 = Math.max(rz1, T.pz[i]); }
      for (const K of LK) {
        const y = K.lvl, Q = (p) => [p[0], y, p[1]], uv = (p) => [p[0] / 16, -p[1] / 16];
        for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(K.poly.map(p => new THREE.Vector2(p[0], p[1])), [])) {
          const A = K.poly[a], B = K.poly[b], C = K.poly[c]; gw.triO(Q(A), Q(B), Q(C), wc, [A[0], y - 5, A[1]], wc, wc, uv(A), uv(B), uv(C)); }
        const x0 = Math.max(K.b[0], rx0 - 450), x1 = Math.min(K.b[1], rx1 + 450), z0 = Math.max(K.b[2], rz0 - 450), z1 = Math.min(K.b[3], rz1 + 450);
        if (x0 >= x1 || z0 >= z1) continue;
        const wl = waterline(nrGH, G.x0, G.z0, NRC, gi(x0 - 14, G.x0, G.nx), gi(x1 + 22, G.x0, G.nx), gi(z0 - 14, G.z0, G.nz), gi(z1 + 22, G.z0, G.nz), y);
        const sd = (x, z) => { const d = polyDist(K.poly, x, z); return Math.min(inPoly(K.poly, x, z) ? d : -d, wl(x, z)); };
        bands.push(shoreBand(x0 - 6, z0 - 6, x1 + 6, z1 + 6, y + 0.015, sd, 16));
        nLakes++;
      }
      const WO = { len: 1.2, amp: 0.6, refl: 0.55, land: 0.8, shal: 0.6, lap: 0.4, surf: 0 }, wm = new THREE.Mesh(gw.geometry(), waterMat(tex, Object.assign({ color: 0x566a5e }, WO)));   // (a lake of the plateau: green-grey, brown at the shallows)
      wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); wm.name = 'gako lake'; root.add(wm); out.dyn.water = tex.water;
      addShore(root, mergeBands(bands), wm.material, WO);
    }

    /* ---- the 110 kV power line (OSM's towers): lattice towers of galvanised steel (four legs tapering to a waist, X braces on every face,
       two cross arms, the earth wire's peak), three conductors and the earth wire sagging between them; only the towers within ~900 m of
       the road, all in one mesh ---- */
    let nTowers = 0;
    {
      const D = LD.dem, inDem = (x, z) => x > D.x0 + 20 && x < D.x0 + D.nx * D.cell - 20 && z > D.z0 + 20 && z < D.z0 + D.nz * D.cell - 20;
      const rd = (x, z) => { let m = 1e18; for (let i = 0; i < N; i += 4) m = Math.min(m, (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2); return Math.sqrt(m); };
      const gT = new GB(), steel = [0.64, 0.66, 0.68], wire = [0.42, 0.42, 0.44];
      const beam = (p0, p1, bw, col) => { const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], Lb = Math.hypot(d[0], d[1], d[2]) || 1, t = d.map(v => v / Lb), q = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        let u = [t[1] * q[2] - t[2] * q[1], t[2] * q[0] - t[0] * q[2], t[0] * q[1] - t[1] * q[0]]; const ul = Math.hypot(u[0], u[1], u[2]); u = u.map(v => v / ul);
        const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], h = bw / 2, mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
        const C = (p, s1, s2) => [p[0] + (u[0] * s1 + v[0] * s2) * h, p[1] + (u[1] * s1 + v[1] * s2) * h, p[2] + (u[2] * s1 + v[2] * s2) * h];
        for (const [a0, b0, a1, b1] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) gT.quadO(C(p0, a0, b0), C(p0, a1, b1), C(p1, a1, b1), C(p1, a0, b0), col, mid); };
      // the attachment points (across the line, up): the two conductors on the lower arm, the third on the upper one, the earth wire's peak
      const ATT = [[-4.6, 15.6], [4.6, 15.6], [3.8, 19.8], [0, 26.6]];
      for (const line of LD.power || []) {
        const pts = flat2(line), on = pts.map(([x, z]) => inDem(x, z) && rd(x, z) < 900), fr = [];
        for (let k = 0; k < pts.length; k++) {
          if (!on[k]) { fr.push(null); continue; }
          const [x, z] = pts[k], pa = pts[Math.max(0, k - 1)], pb = pts[Math.min(pts.length - 1, k + 1)];
          let ax = pb[0] - pa[0], az = pb[1] - pa[1]; const al = Math.hypot(ax, az) || 1; ax /= al; az /= al;
          const ux = -az, uz = ax, y0 = nrDem(x, z) - (rd(x, z) < 400 ? 0.3 : 2.6);   // (far out the far land is lower: the legs reach down to it)
          const W = (u, a, y) => [x + ux * u + ax * a, y0 + y, z + uz * u + az * a];
          const LV = [[0, 3.0], [4.5, 2.4], [8.5, 1.85], [12, 1.35], [15, 0.95], [17.4, 0.85], [20.6, 0.75], [24.2, 0.55]];
          const CO = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
          for (let l = 0; l + 1 < LV.length; l++) { const [ya, ba] = LV[l], [yb, bb] = LV[l + 1];
            for (let c = 0; c < 4; c++) { const [cu, ca] = CO[c], [nu, na] = CO[(c + 1) % 4];
              beam(W(cu * ba, ca * ba, ya), W(cu * bb, ca * bb, yb), l < 3 ? 0.2 : 0.15, steel);   // (the leg)
              beam(W(cu * ba, ca * ba, ya), W(nu * bb, na * bb, yb), 0.07, steel); beam(W(nu * ba, na * ba, ya), W(cu * bb, ca * bb, yb), 0.07, steel);   // (the X brace on the face)
            } }
          beam(W(-0.55, 0, 24.2), W(0, 0, 26.8), 0.12, steel); beam(W(0.55, 0, 24.2), W(0, 0, 26.8), 0.12, steel);   // (the peak)
          for (const [ay, au0, au1] of [[17.4, -4.8, 4.8], [20.6, 0.75, 4.0]]) for (const sa of [-1, 1]) {   // (the arms: two chords below, one above, braced)
            beam(W(au0, sa * 0.6, ay), W(au1, sa * 0.12, ay), 0.1, steel); beam(W(au0 < 0 ? -0.85 : 0.75, sa * 0.6, ay + 1.6), W(au0 < 0 ? au0 : au1, 0, ay), 0.08, steel);
            if (au0 < 0) beam(W(0.85, sa * 0.6, ay + 1.6), W(au1, 0, ay), 0.08, steel); }
          for (const [u, y] of ATT.slice(0, 3)) beam(W(u, 0, y + 1.8), W(u, 0, y), 0.14, [0.55, 0.5, 0.44]);   // (the insulator strings)
          fr.push(W); exclPush(x, z, 6); nTowers++;
        }
        for (let k = 0; k + 1 < pts.length; k++) {   // the conductors: catenaries (a parabola's sag of ~2.4 % of the span), never lower than 7.5 m over the ground
          const Wa = fr[k], Wb = fr[k + 1]; if (!Wa || !Wb) continue;
          for (const [u, y] of ATT) { const A = Wa(u, 0, y), B = Wb(u, 0, y), sp = Math.hypot(B[0] - A[0], B[2] - A[2]), sag = sp * 0.024, n = 20; let prev = A;
            for (let s = 1; s <= n; s++) { const t = s / n, x = lerp(A[0], B[0], t), z = lerp(A[2], B[2], t); let yy = lerp(A[1], B[1], t) - sag * 4 * t * (1 - t);
              yy = Math.max(yy, nrDem(x, z) + 7.5); const p = [x, yy, z]; beam(prev, p, 0.06, wire); prev = p; } }
        }
      }
      const tm = addM(gT, matV); if (tm) tm.castShadow = false;
    }

    /* ---- the houses of OSM by the road: walls of the red brick plastered pale ochre, a roof of corrugated sheet on a low gable, a door;
       banana clumps round them ---- */
    let nHouses = 0; const HOMES = [];
    for (const [x, z, len, wid, ang] of LD.bld || []) {
      const g = scen.get(x, z), y = nrGround(x, z) - 0.3, H = 2.6, c = Math.cos(ang), s = Math.sin(ang), hl = len / 2 + 0.25, hw = wid / 2 + 0.3;
      box(g, x, y, z, len, H + 0.3, wid, ang, [0.84, 0.66, 0.5], [0.84, 0.66, 0.5]);
      const L2 = (lx, ly, lz) => [x + lx * c - lz * s, y + ly, z + lx * s + lz * c], ridge = H + 0.3 + Math.min(1.1, wid * 0.22), eave = H + 0.25, roof = [0.66, 0.66, 0.64], roofD = [0.56, 0.56, 0.55], inn = L2(0, H * 0.6, 0);
      g.quadO(L2(-hl, eave, -hw), L2(hl, eave, -hw), L2(hl, ridge, 0), L2(-hl, ridge, 0), roof, inn); g.quadO(L2(-hl, eave, hw), L2(-hl, ridge, 0), L2(hl, ridge, 0), L2(hl, eave, hw), roofD, inn);
      for (const sx of [-1, 1]) g.triO(L2(sx * len / 2, H + 0.3, -wid / 2), L2(sx * len / 2, H + 0.3, wid / 2), L2(sx * len / 2, ridge, 0), [0.8, 0.62, 0.48], inn);
      box(g, x + (-wid / 2 - 0.02) * -s, y + 0.3, z + (-wid / 2 - 0.02) * c, 0.9, 2.0, 0.06, ang, [0.36, 0.42, 0.5]);   // (the door, painted)
      exclPush(x, z, Math.max(len, wid) / 2 + 2.5); HOMES.push([x, z, Math.max(len, wid) / 2]); nHouses++;
    }

    /* ---- the earth paths and the side roads of OSM that meet the road or run beside it: trodden red earth on the ground, only within
       ~150 m of the road (where the terrain is fine) and not on the road itself. Across: two (on the footpaths one) paler trodden lines, the
       damper earth between them, and ragged edges that fade out into the grass (vertex alpha), as they do where the path comes to the road
       or ends; the ground's own picture of clods over it ---- */
    {
      const pMat = new THREE.MeshLambertMaterial({ map: gMat.map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), gp = new RB(true, true);
      const AW = [-1.4, -0.55, 0, 0.55, 1.4], AA = [0, 1, 1, 1, 0], AT = [[0.92, 1.12, 0.88, 1.12, 0.92], [0.92, 1.1, 0.9, 1.1, 0.92], [0.9, 1.0, 1.1, 1.0, 0.9]];
      const PW = [3.2, 2.4, 1.2], PC = [[0.6, 0.4, 0.3], [0.58, 0.4, 0.3], [0.58, 0.42, 0.32]];
      for (const [kind, a] of LD.paths || []) {
        const pl = flat2(a), sm = [];
        for (let k = 0; k + 1 < pl.length; k++) { const [x0, z0] = pl[k], [x1, z1] = pl[k + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 3)); for (let s = 0; s < n; s++) sm.push([lerp(x0, x1, s / n), lerp(z0, z1, s / n)]); }
        if (pl.length) sm.push(pl[pl.length - 1]);
        const hw = PW[kind] / 2, col = PC[kind], seen = new Map();
        // (a row across the path at (x, z), k + t along its points: the pieces' common rows are one, square to the mean of the two directions)
        const sq = sm.map((p, k) => { const a = sm[Math.max(0, k - 1)], b = sm[Math.min(sm.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
        const row = (k, t, al) => {
          const id = k + t, c = seen.get(id); if (c !== undefined) return c;
          const p = sm[k], q = sm[Math.min(sm.length - 1, k + 1)], x = lerp(p[0], q[0], t), z = lerp(p[1], q[1], t), n0 = sq[k], n1 = sq[Math.min(sm.length - 1, k + 1)], nx = lerp(n0[0], n1[0], t), nz = lerp(n0[1], n1[1], t), pts = [], cols = [], uvs = [];
          const end = Math.min(id, sm.length - 1 - id) < 0.01 ? 0 : 1, tone = 0.93 + crH(Math.floor(x / 5), Math.floor(z / 5), 91) * 0.14;
          AW.forEach((w, m) => { const o = hw * w * (m === 2 ? 1 : 0.88 + crH(Math.round(x * 4) + m * 7, Math.round(z * 4), 92) * 0.3), X = x + nx * o, Z = z + nz * o, j = tone * AT[kind][m] * (0.95 + crH(Math.round(X * 4), Math.round(Z * 4), 93) * 0.1);
            pts.push([X, nrGround(X, Z) + 0.05, Z]); cols.push([Math.min(1, col[0] * j * 1.08), Math.min(1, col[1] * j * 0.98), Math.min(1, col[2] * j * 0.94), AA[m] * end * al]); uvs.push([X / 14, Z / 14]); });
          const r = gp.row(pts, cols, uvs); seen.set(id, r); return r; };
        const fade = (d) => sstep(2.6, 7, d);   // (towards the foot of the road's bank)
        for (let k = 0; k + 1 < sm.length; k++) {
          const [x0, z0] = sm[k], [x1, z1] = sm[k + 1];
          if (nrDist(x0, z0) > 150 || nrDist(x1, z1) > 150) continue;
          const roadD = (x, z) => { const n = nrNear(x, z); return n.i >= 0 ? n.dd : 1e9; }, d0 = roadD(x0, z0), d1 = roadD(x1, z1); if (inLake(x0, z0)) continue;
          const rw = (t) => (t > 0.999 ? row(k + 1, 0, fade(d1)) : row(k, t, fade(roadD(lerp(x0, x1, t), lerp(z0, z1, t))))), piece = (a, b) => gp.link(rw(a), rw(b), 0, AW.length - 1);
          if (d0 < 8 || d1 < 8) {   // (the last metres to the foot of the bank, not over it: the piece cut 2.5 m behind the barrier's line)
            if (Math.max(d0, d1) <= 2.5) continue;
            let a = 0, b = 1; if (Math.min(d0, d1) < 2.5) { let u = d0 < d1 ? 1 : 0, v = 1 - u; for (let q = 0; q < 8; q++) { const m = (u + v) / 2; if (roadD(lerp(x0, x1, m), lerp(z0, z1, m)) > 2.5) u = m; else v = m; } if (d0 < d1) a = u; else b = u; }
            piece(a, b); continue;
          }
          piece(0, 1); R();   // (R: the random number the piece's tone once took, so everything placed after the paths stays where it was)
          exclPush((x0 + x1) / 2, (z0 + z1) / 2, hw + 1);
        }
      }
      addM(gp, pMat);
    }

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; a banner at the finish too ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
      box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.2, 0.55, 0.85]);
      box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.96, 0.8, 0.16]);
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.95, 0.95, 0.93], [0.2, 0.55, 0.85], [0.96, 0.8, 0.16], [0.16, 0.5, 0.3], [0.8, 0.14, 0.12]];
      for (let d = -100; d < 130; d += 18) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
        const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded });
      }
    }

    /* ---- the trees, within 60 m of the road only: the canopy of the data (Meta / WRI: the umbrella trees, the tall ones eucalyptus), more
       in the land cover's trees and scrub, banana clumps round the homesteads and in patches among the fields, the bushes along the field
       edges; the ground under the crowns turns darker (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'gkTreeWind';
    const TK = [0, 1, 2, 3].map(k => new IChunks(gkTreeGeo(k), tMat, 512));
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 umbrella tree, 1 eucalyptus, 2 banana clump, 3 bush
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      TK[sp].add(x, sp === 3 ? y - 0.15 * hgt : y, z, rot, wid, hgt, c);
      if (sp < 2) nrShade(x, z, wid * (sp === 0 ? 0.42 : 0.25), 1); nTrees++; };
    const colT = (x, z) => { const cv = 0.86 + crH(x, z, 27) * 0.28, hq = crH(x, z, 25), hs = crH(x, z, 26); return [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)]; };
    const okAt = (x, z, wid) => { const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 3 + wid * 0.3) return false; return !excluded(x, z); };
    {
      const TR = LD.trees || [];   // (the canopy data: [x, z, height m])
      for (let k = 0; k + 2 < TR.length; k += 3) { const x = TR[k] + (crH(k, 1, 31) - 0.5) * 6, z = TR[k + 1] + (crH(k, 2, 31) - 0.5) * 6, h = TR[k + 2];
        if (nrDist(x, z) > NEAR + 20) continue;
        const sp = h >= 8 ? 1 : 0, hgt = sp ? h * (0.95 + crH(x, z, 33) * 0.2) : Math.max(4, h) * (0.95 + crH(x, z, 33) * 0.3), wid = sp ? hgt * 0.55 : hgt * (1.4 + crH(x, z, 34) * 0.4);
        if (!okAt(x, z, wid)) continue; plant(sp, x, z, hgt, wid, colT(x, z)); exclPush(x, z, wid * 0.35); }
    }
    for (const [hx, hz, hr] of HOMES) for (let k = 0; k < 14; k++) {   // (the banana clumps of the homestead, behind and beside the house)
      const a = crH(hx, k, 35) * TAU, d = hr + 4 + crH(hx, k, 36) * 22, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d, hgt = 3.2 + crH(x, z, 37) * 1.6;
      if (okAt(x, z, hgt)) plant(2, x, z, hgt, hgt * 1.1, colT(x, z));
    }
    {
      const Lt = NRC * 32, maxT = Math.round(30000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 7) for (let xx = xa; xx < xa + Lt; xx += 7) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 6, z = zz + (crH(xx, zz, 23) - 0.5) * 6, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24), ban = sstep(0.6, 0.78, P.n6(x, z)), edge = sstep(0.3, 0.05, Math.abs(((x * Fc + z * Fs) / 34) % 1 - 0.5) * 2);
          const p = cl === 1 ? 0.45 : cl === 2 ? 0.25 : 0.06 + ban * 0.4 + edge * 0.08;
          if (h1 > p) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26);
          let sp;
          if (cl === 1) sp = hs < 0.5 ? 0 : hs < 0.75 ? 1 : 3;
          else if (cl === 2) sp = hs < 0.2 ? 0 : 3;
          else sp = ban > 0.3 && hs < 0.85 ? 2 : hs < 0.3 ? 0 : hs < 0.42 ? 1 : 3;
          const hgt = sp === 0 ? 5 + hq * 4 : sp === 1 ? 12 + hq * 8 : sp === 2 ? 3 + hq * 1.8 : 1.2 + hq * 1.4;
          const wid = sp === 0 ? hgt * (1.4 + hs * 0.4) : sp === 1 ? hgt * 0.5 : sp === 2 ? hgt * 1.1 : hgt * 1.5;
          if (!okAt(x, z, sp === 3 ? 0 : wid)) continue;
          plant(sp, x, z, hgt, wid, colT(x, z));
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the far land beyond the corridor (200 m cells): the fields and the savanna of the plateau, Lake Rumira's water under the lake's
       mesh, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z, sl) => { const k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15, t = crH(Math.floor(x / 400), Math.floor(z / 400), 4), rk = clamp(sl * 2.5, 0, 1) * 0.7;
        return [lerp(lerp(0.5, 0.66, t), 0.74, rk) * k, lerp(lerp(0.54, 0.52, t), 0.44, rk) * k, lerp(lerp(0.28, 0.34, t), 0.3, rk) * k]; };
      const TL = (G.nx - 1) / G.ntx * NRC, inner = (x, z) => { const ti = Math.floor((x - G.x0) / TL), tj = Math.floor((z - G.z0) / TL); return ti >= 0 && tj >= 0 && ti < G.ntx && tj < G.ntz && tOn.has(tj * G.ntx + ti); };   // (under the near tiles only: no hole where a tile is off)
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell, hc = F.cell / 2; if (inner(x - hc, z - hc) && inner(x + hc, z - hc) && inner(x - hc, z + hc) && inner(x + hc, z + hc)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; let h = H(a, b) - (inner(xx, zz) ? 14 : 2.5); for (const K of LK) if (inLake(xx, zz)) h = Math.min(h, K.lvl - 1.5); return [xx, h, zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1), sl = (Math.max(A[1], B2[1], C[1], Dd[1]) - Math.min(A[1], B2[1], C[1], Dd[1])) / F.cell;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2], sl), colF(Dd[1], Dd[0], Dd[2], sl), colF(C[1], C[0], C[2], sl), colF(B2[1], B2[0], B2[2], sl)]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the shade under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.66, 0.44, 0.32], dirt = [0.72, 0.48, 0.35];
      const vergeAt = (i, side) => {   // (left to right)
        const wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = vg.map((v, k) => lerp(v, dirt[k], wr)), p = vergePts(i, side, vergeRow(i, side));
        const c = p.map((q, k) => { if (k === 0) return vw; if (k < 3) return vg; const gc = API.nrGCol(q[0], q[2]); return k === 3 ? vg.map((v, m) => lerp(v, gc[m], 0.5)) : gc.slice(); });
        if (side < 0) { p.reverse(); c.reverse(); }
        return { p, c, u: p.map(q => [q[0] / 14, -q[2] / 14]) };
      };
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, q = vergeAt(i, side), rv = gv.row(q.p, q.c, q.u);
            if (pv[si] >= 0) gv.link(midRows(gv, pv[si], i - 1, side, (j) => vergeAt(j, side), 4), rv, 0, 4); pv[si] = rv;
          }
        }
        addM(gv, gMat);
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'gako', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear });   // (the roadside ground for the chase camera: js/world-chase-bt14.js)
    out.stats = { tiles: nTiles, trees: nTrees, towers: nTowers, houses: nHouses, lakes: nLakes, fans: nFans };   // (read by the tests)
    return out;
  }

  World.ext.gako = (scene, tex, opts) => buildGako(scene, tex, opts);
})();
