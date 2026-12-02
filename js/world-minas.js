/* =========================================================================
   WORLD — Minas (theme 'minas'): a red gravel road across the rolling hills of Lavalleja, south-east Uruguay, south-west of the town of
   Minas (docs/proge/minas.md). Its own builder (World.ext.minas) on World's shared corridor helpers (World.api: nrPrep's terrain from the
   track's dem and land cover) and the scenery data of js/data/minas.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the red-ochre tosca gravel of
   the camino vecinal with its two worn wheel tracks and the loose gravel ridges, the grassy cunetas (ditches) on both sides, the
   alambrado (the wire fence of the estancias: wooden posts and plain galvanised wires) standing well back from the road on both sides,
   the farm gates (porteras) where the side tracks leave it, the open campo (natural grassland grazed by cattle, golden-green in spring,
   the red earth showing through), the grey granite boulders of the sierra on the slopes and the crest under Cerro Bolas, the cañada (a
   small stream) in its valley with the dense native monte along its banks and the concrete ford (badén) where the road crosses it, the
   tall pale eucalyptus of a small planted wood, the grey-green chirca shrubs. Farther out only the terrain from the heights and the far
   land of the sierras. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, TAU, atS, atSf, box, clamp, crH, crowdCtx, crowdFinish, crowdRun, cyl, ico, lerp, nrDem, nrDist,
    nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  // ---- the trees and the low things (unit height 1, instanced): 0 a eucalyptus (a tall straight pale trunk peeling in strips, the
  //      crown high and thin, grey-green in loose clumps), 1 the cheaper eucalyptus farther from the road, 2 a tree of the native monte
  //      (a short dark trunk, a broad dense rounded crown, dark green), 3 a chirca or a low clump of the monte's edge (squat, coloured per
  //      instance), 4 an espinillo standing alone in the campo (a thin dark trunk, a flat umbrella crown) ----
  function mnTreeGeo(kind) {
    const g = new GB(), R = rng(4410 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.024, 0.66, 6, [0.84, 0.8, 0.72], [0.74, 0.72, 0.64], 0.014);
      for (let k = 0; k < 3; k++) cyl(g, 0, 0.1 + k * 0.16, 0, 0.0245, 0.05, 6, [0.66, 0.58, 0.48], null, 0.0235);   // (the bark hanging in strips)
      cyl(g, 0.02, 0.5, 0, 0.008, 0.2, 4, [0.7, 0.66, 0.58], null, 0.004); cyl(g, -0.02, 0.56, 0.01, 0.007, 0.18, 4, [0.7, 0.66, 0.58], null, 0.004);
      const cr = [0.42, 0.5, 0.42];
      ico(g, 0.02, 0.8, 0, 0.13, 1.3, cr, R, 0.35); nrLump(g, -0.09, 0.66, 0.04, 0.1, 1.1, [0.46, 0.53, 0.44], R, 0.32);
      nrLump(g, 0.1, 0.62, -0.05, 0.09, 1.0, [0.4, 0.48, 0.4], R, 0.3); nrLump(g, -0.02, 0.92, -0.04, 0.08, 1.2, [0.48, 0.55, 0.45], R, 0.3);
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.024, 0.66, 4, [0.84, 0.8, 0.72], [0.74, 0.72, 0.64], 0.014);
      ico(g, 0, 0.78, 0, 0.16, 1.4, [0.43, 0.51, 0.43], R, 0.3);
    } else if (kind === 2) {
      cyl(g, 0, -0.02, 0, 0.05, 0.42, 5, [0.3, 0.26, 0.22], null, 0.035);
      ico(g, 0, 0.6, 0, 0.42, 0.62, [0.24, 0.32, 0.18], R, 0.28); nrLump(g, 0.22, 0.52, 0.1, 0.26, 0.7, [0.28, 0.36, 0.2], R, 0.26);
      nrLump(g, -0.2, 0.5, -0.12, 0.24, 0.7, [0.22, 0.3, 0.17], R, 0.26);
    } else if (kind === 3) {
      ico(g, 0, 0.3, 0, 0.5, 0.72, [0.86, 0.86, 0.82], R, 0.35);
    } else {
      cyl(g, 0, -0.02, 0, 0.035, 0.55, 5, [0.3, 0.26, 0.22], null, 0.02);
      cyl(g, 0.04, 0.4, 0, 0.012, 0.25, 4, [0.3, 0.26, 0.22], null, 0.008);
      ico(g, 0, 0.78, 0, 0.48, 0.32, [0.42, 0.5, 0.24], R, 0.3); nrLump(g, 0.2, 0.74, 0.12, 0.26, 0.4, [0.46, 0.53, 0.26], R, 0.26);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function mnGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): short grazed grass, dry stalks, red earth between
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(4413), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(4414, 40), n2 = valueNoise2(4415, 8), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.82 + wr(n1, i, j) * 0.12 + wr(n2, i, j) * 0.12 + (r() - 0.5) * 0.1;
      d[o] = Math.min(255, 200 * k); d[o + 1] = Math.min(255, 206 * k); d[o + 2] = Math.min(255, 170 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1400; k++) { const px = r() * S, py = r() * S, a = -Math.PI / 2 + (r() - 0.5) * 1.6, l = 1.5 + r() * 3.5, g = 170 + r() * 60; x.strokeStyle = `rgba(${g + 20},${g + 12},${g - 50},0.3)`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }   // (the dry grass stalks)
    for (let k = 0; k < 200; k++) { const px = r() * S, py = r() * S, g = 150 + r() * 50; x.fillStyle = `rgba(${g + 50},${g - 10},${g - 40},0.3)`; x.fillRect(px, py, 1 + r() * 2.5, 1 + r() * 2); }   // (the red earth between the tufts)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const flatPts = (f) => { const p = []; for (let k = 0; k + 1 < f.length; k += 2) p.push([f[k], f[k + 1]]); return p; };
  const segDist = (pl, x, z) => { let d = 1e9; for (let k = 0; k + 1 < pl.length; k++) { const ax = pl[k][0], az = pl[k][1], vx = pl[k + 1][0] - ax, vz = pl[k + 1][1] - az, l2 = vx * vx + vz * vz || 1, t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };   // (an open polyline)
  const bboxOf = (p, m) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m }; };
  const inB = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
  const densify = (p, st) => { const o = []; for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / st)); for (let m = 0; m < n; m++) o.push([lerp(ax, bx, m / n), lerp(az, bz, m / n)]); } if (p.length) o.push(p[p.length - 1]); return o; };

  /* The roadside ground for the chase camera (World.ext.goreRob, js/world-chase-bt11.js: three bands past the barrier line). Added at the
     build, since this file loads before that one. Minas' own land cover: 0 campo, 1 eucalyptus, 2 native monte, 3 chirca. At the foot of
     the bank the campo's tussock grasses (flechilla) in tufts, green going to straw; behind them the tufts and the chirca's grey-green
     cushions with the red earth bare between; under the eucalyptus their litter of bark strips; further out the grass in loose groups.
     Nothing on the granite (steep) or in the cañada. */
  function lookMinas() {
    const GR = World.ext.goreRob, BT = API.chaseBt;
    if (!GR || !GR.LOOK || GR.LOOK.minas || !BT || !BT.tuft) return;
    const { tuft, cushion, mix3 } = BT;
    GR.LOOK.minas = { seed: 14401, st: ['flechilla', 'chirca', 'prst', 'skorja'],
      edge: { ok: (c, sl) => (c === 0 || c === 3) && sl < 0.9 ? 0.7 : c === 1 && sl < 0.9 ? 0.35 : 0, n: [2, 3],
        put: (S, x, y, z, h, R) => { tuft(S.g(x, z), x, y, z, 0.26 + h * 0.22, 0.34 + h * 0.3, vary(mix3(S.c.gr, S.c.straw, R()), R, 0.03), R, 5); S.st.flechilla++; } },
      mid: { ok: (c, sl) => sl > 1.0 ? 0 : c === 0 || c === 3 ? 0.75 : c === 1 ? 0.5 : 0.3, n: [2, 4], wood: true, litter: 0.35, lit: 'earth', lr: [0.8, 1.6], ln: 'prst',
        put: (S, x, y, z, h, R, w) => { const r = R(), g = S.g(x, z);
          if (w > 0.3 && r < 0.4) { cushion(g, x, y, z, 0.6 + h * 0.4, 0.08 + h * 0.06, vary(S.c.bark, R, 0.03), R); S.st.skorja++; }   // (under the eucalyptus: the shed bark and leaves)
          else if (r < 0.32) { cushion(g, x, y, z, 0.45 + h * 0.45, 0.35 + h * 0.3, vary(S.c.chirca, R, 0.025), R); S.st.chirca++; }
          else { tuft(g, x, y, z, 0.32 + h * 0.24, 0.42 + h * 0.36, vary(mix3(S.c.gr, S.c.straw, R()), R, 0.03), R, 5); S.st.flechilla++; } } },
      far: { ok: (c, sl) => (c === 0 || c === 3) && sl < 0.85 ? 0.45 : 0, n: [2, 4],
        put: (S, x, y, z, h, R) => { tuft(S.g(x, z), x, y, z, 0.4 + h * 0.3, 0.5 + h * 0.4, vary(mix3(S.c.gr, S.c.straw, 0.5 + R() * 0.5), R, 0.03), R, 5); S.st.flechilla++; } },
      col: { gr: [0.56, 0.62, 0.3], straw: [0.84, 0.76, 0.48], chirca: [0.5, 0.56, 0.4], earth: [0.72, 0.44, 0.32], bark: [0.62, 0.54, 0.44] } };
  }

  function buildMinas(scene, tex, opts) {
    const R = rng(4410), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = MN_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [], marks: {} };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const slopeAt = (x, z) => { const e = 3; return Math.hypot(nrDem(x + e, z) - nrDem(x - e, z), nrDem(x, z + e) - nrDem(x, z - e)) / (2 * e); };
    // the tree heights (Meta / WRI canopy, 16 m cells, metres)
    const CN = LD.canopy, cnB = atob(CN.b64), canopy = (x, z) => { const i = Math.floor((x - CN.x0) / CN.cell), j = Math.floor((z - CN.z0) / CN.cell); return i < 0 || j < 0 || i >= CN.nx || j >= CN.nz ? 0 : cnB.charCodeAt(j * CN.nx + i); };
    // what keeps the trees, the rocks and the fence off (the ford, the gates, the crowds, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    /* ---- the cañada: the small stream down its valley in a shallow channel cut into the campo, the road crossing it on the ford ---- */
    const can = { p: flatPts(LD.canada) }; can.b = bboxOf(can.p, 6);
    const canD = (x, z) => inB(can.b, x, z) ? segDist(can.p, x, z) : 1e9;
    P.pad = (x, z, h) => {
      const d = canD(x, z); if (d > 4.5) return h;
      const hh = h - 1.0 * sstep(4.5, 0.8, d);
      return lerp(h, hh, sstep(T.w + 3, T.w + 10, nrDist(x, z)));   // (the road keeps its own height over the ford)
    };
    // the ground's colours (late spring in the hills of Lavalleja): the grazed campo green going gold, straw where it is dry on the tops,
    // the red earth showing on the steeper banks and in the cattle tracks, the litter under the eucalyptus, the dark floor of the monte,
    // the grey granite where it is steep, the red dust thrown off the road
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), eu = nrLCf(x, z, 1), mo = nrLCf(x, z, 2), ch = nrLCf(x, z, 3);
      let r = 0.56 + (m - 0.5) * 0.12, g = 0.64 + (m - 0.5) * 0.1 + (q - 0.5) * 0.06, b = 0.3 + (q - 0.5) * 0.05;   // (the campo)
      const dry = sstep(0.55, 0.8, P.n2(x, z)) * 0.6; r = lerp(r, 0.78, dry); g = lerp(g, 0.7, dry); b = lerp(b, 0.42, dry);   // (the straw-gold patches)
      const er = sstep(0.68, 0.86, P.n7(x * 0.6, z * 0.6)) * 0.45 + sstep(0.93, 0.8, ny) * 0.5;   // (the red earth: bare patches, the steeper banks)
      r = lerp(r, 0.74, er); g = lerp(g, 0.46, er); b = lerp(b, 0.32, er);
      r = lerp(r, 0.5, ch * 0.5); g = lerp(g, 0.56, ch * 0.5); b = lerp(b, 0.36, ch * 0.5);   // (among the chirca)
      r = lerp(r, 0.6 + m * 0.05, eu * 0.85); g = lerp(g, 0.52 + m * 0.04, eu * 0.85); b = lerp(b, 0.4, eu * 0.85);   // (the eucalyptus litter)
      const cv = clamp(cov, 0, 1), fl = Math.max(mo, cv * (1 - eu)) * 0.85;
      r = lerp(r, 0.34 + m * 0.05, fl); g = lerp(g, 0.38 + m * 0.05, fl); b = lerp(b, 0.22, fl);   // (the monte's floor)
      const rk = sstep(0.82, 0.6, ny) * 0.9 + sstep(0.62, 0.8, P.n5(x, z)) * sstep(0.95, 0.85, ny) * 0.35;
      r = lerp(r, 0.66 + q * 0.06, rk); g = lerp(g, 0.65 + q * 0.05, rk); b = lerp(b, 0.62 + q * 0.04, rk);   // (the granite)
      if (dd < 4) { const t = sstep(4, 0.4, dd) * 0.8; r = lerp(r, 0.76, t); g = lerp(g, 0.52, t); b = lerp(b, 0.38, t); }   // (the dust thrown off the road)
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(mnGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: the red-ochre tosca gravel (two darker worn wheel tracks along the driving line, the loose gravel in ridges on the
       crown and at the edges, thrown out on the outside of the bends), a shoulder of loose gravel, then the verge: a wide grassy cuneta on
       each side and the bank up onto the campo (60-point chunks); over the cañada the ford, a strip of concrete across the road ---- */
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 4, specular: 0x141008, vertexColors: true });
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sw = 0.7, tosca = [1.0, 0.76, 0.6], wht = [0.95, 0.95, 0.92];
    const fordS = LD.ford, FH = 5;   // (the ford's concrete: ±5 m along the road)
    const colsG = (i) => { const w = T.wAt(i), rl = clamp(T.rl[i], -w + 1.9, w - 1.9); return [-w, -w + 0.5, rl - 1.6, rl - 1.15, rl - 0.65, rl - 0.2, rl + 0.2, rl + 0.65, rl + 1.15, rl + 1.6, w - 0.5, w]; };
    const shadeG = (i, o) => { const w = T.wAt(i), a = Math.abs(o - T.rl[i]), trk = sstep(0.42, 0.68, a) * sstep(1.4, 1.12, a), ao = Math.abs(o);
      let k = 1.0 - 0.16 * trk + 0.06 * sstep(0.45, 0.18, a);
      const outer = Math.sign(o) === -Math.sign(T.k[i]) ? sstep(1 / 400, 1 / 40, Math.abs(T.k[i])) : 0;
      k += (0.07 + 0.08 * outer) * sstep(w - 1.2 - 1.2 * outer, w - 0.3, ao) * (1 - trk);
      const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      k *= 0.92 + 0.13 * P.n2(x * 0.7 + 50, z * 0.7);
      const fd = sstep(FH + 2, FH - 0.5, Math.abs(i * ds - fordS));   // (the concrete of the ford, wet and pale)
      const c = [tosca[0] * k, tosca[1] * k * (1 - 0.04 * trk), tosca[2] * k * (1 - 0.06 * trk)];
      if (!fd) return c;
      const wet = sstep(2.6, 0.6, Math.abs(i * ds - fordS)) * 0.18;
      return [lerp(c[0], 0.82 - wet, fd), lerp(c[1], 0.8 - wet, fd), lerp(c[2], 0.76 - wet * 0.8, fd)]; };
    const vProf = (i, side) => {   // [offset from the centre, height over the road]: the shoulder, the wide grassy cuneta, the bank onto the campo
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], gAt = (o) => { const q = side * o; return nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; };
      const lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)], dO = Math.max(w + sw + 1.1, bar - 0.4), dY = Math.max(-0.6, Math.min(-0.3, gAt(dO) - 0.3));
      const fd = sstep(FH + 6, FH, Math.abs(i * ds - fordS));   // (at the ford no ditch: the ground runs level into the stream bed)
      return [[w + sw, -0.03], [dO - 0.7, lerp(-0.14, -0.06, fd)], [dO, lerp(dY, -0.12, fd)], [dO + 0.8, Math.max(-0.16, lerp(dY + 0.28, -0.1, fd))], lift(bar + 1.6, -0.08), lift(bar + 3.6, -0.3)];
    };
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    {
      const tileG = 7, gc = [0.98, 0.8, 0.66], grs = [0.5, 0.58, 0.28], ditch = [0.42, 0.5, 0.24], bank = [0.54, 0.58, 0.3];
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) {
        const wr = sstep(0.4, 0.85, P.n7(T.px[i] * 0.5, T.pz[i] * 0.5));   // (the red earth breaking through the cuneta's grass)
        a.push(vp[si][i].map(([o], k) => { if (k === 0) return [0.74, 0.54, 0.42]; if (k === 1) return [lerp(grs[0], 0.7, wr), lerp(grs[1], 0.5, wr), lerp(grs[2], 0.34, wr)]; if (k === 2) return ditch; if (k === 3) return bank;
          const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, c = API.nrGCol(x, z); return k === 4 ? [lerp(bank[0], c[0], 0.5), lerp(bank[1], c[1], 0.5), lerp(bank[2], c[2], 0.5)] : c; })); } return a; });
      const wuv = (p) => [p[0] / 14, -p[2] / 14];
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gg = new GB(true), gs = new GB(true), gv = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * ds / tileG, v1 = j * ds / tileG, oi = colsG(i), oj = colsG(j), wi = T.wAt(i), wj = T.wAt(j);
          for (let c = 0; c < oi.length - 1; c++) { const a0 = oi[c], a1 = oi[c + 1], b0 = oj[c], b1 = oj[c + 1];
            gg.quadUp(Pt(i, a0, 0.02), Pt(i, a1, 0.02), Pt(j, b1, 0.02), Pt(j, b0, 0.02), [shadeG(i, a0), shadeG(i, a1), shadeG(j, b1), shadeG(j, b0)], [[(a0 + wi) / tileG, v0], [(a1 + wi) / tileG, v0], [(b1 + wj) / tileG, v1], [(b0 + wj) / tileG, v1]]); }
          const s0 = i * ds / 6, s1 = j * ds / 6;
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j];
            gs.quadUp(Pt(i, side * wi, 0.012), Pt(i, side * (wi + sw), -0.03), Pt(j, side * (wj + sw), -0.03), Pt(j, side * wj, 0.012), [gc, gc, gc, gc], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]);
            for (let k = 0; k + 1 < qi.length; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
        }
        addM(gg, sMat); addM(gs, sMat); addM(gv, gMat);
      }
      const gw = new GB();   // white lines across the road at the start, the finish and each checkpoint
      for (const [s0, hw] of [[sStart, 0.4], [sFin, 0.4]].concat(T.cpS.map(s => [s, 0.22]))) { const w = T.wAt(T.idx(s0)), a = atSf(s0 - hw, -w + 0.1), b = atSf(s0 - hw, w - 0.1), c = atSf(s0 + hw, w - 0.1), d = atSf(s0 + hw, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      addM(gw, lMat);
    }

    const scen = new Chunks(110);
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nStone = 0;
    const post = [0.5, 0.44, 0.38], postT = [0.62, 0.56, 0.48], wire = [0.78, 0.78, 0.8], galv = [0.72, 0.73, 0.74];
    const along = (g, ax, ay, az, bx, by, bz, t, h, col) => {   // a thin bar from a to b (a wire, a rail): its own heading
      const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 0.05) return;
      const n = Math.max(1, Math.round(Math.abs(by - ay) / 0.4));   // (a slope: in short steps, so it follows the ground)
      for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; box(g, ax + dx * u, lerp(ay, by, u) - h / 2, az + dz * u, l / n + 0.02, h, t, Math.atan2(dz, dx), col, null, true); }
    };

    /* ---- the ford: the concrete headwalls on both sides of the road where the cañada runs across it, the water in its bed above and below
       the road ---- */
    {
      const i = T.idx(fordS), fx = T.px[i], fz = T.pz[i], cc = [0.76, 0.75, 0.72], cT = [0.84, 0.83, 0.8];
      for (const side of [-1, 1]) for (const ds2 of [-FH - 0.4, FH + 0.4]) {
        const ii = T.idx(fordS + ds2), o = side * (T.wAt(ii) + sw + 0.6), x = T.px[ii] + T.nx[ii] * o, z = T.pz[ii] + T.nz[ii] * o, g = scen.get(x, z);
        box(g, x, T.hy[ii] - 0.6, z, 0.5, 0.82, 2.2, T.hd[ii], cc, cT);   // (the low concrete wing walls guiding the stream across)
      }
      exclPush(fx, fz, 14); CR.avoid(fx, fz, 4);
      out.marks['Prehod čez potok'] = [fx, fz]; out.ford = [fx, fz]; nStone++;
      const wMat = API.waterMat(tex, { len: 0.7, amp: 0.5, land: 0.8, shal: 0.3, lap: 0, refl: 0.45, color: 0x9a8a6a });
      out.dyn.water = tex.water;   // (the waves' clock: World.update sets its drift, so the stream's picture does not depend on the frames drawn before)   // (clear water over the red-brown bed)
      const gb = new GB(true), WW = [1, 1, 1], pts = densify(can.p, 2.5);
      let prev = null;
      for (let k = 0; k < pts.length; k++) {
        const [x, z] = pts[k], k0 = Math.max(0, k - 1), k1 = Math.min(pts.length - 1, k + 1), tx = pts[k1][0] - pts[k0][0], tz = pts[k1][1] - pts[k0][1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
        if (nrDist(x, z) < T.w + 2.5) { prev = null; continue; }
        const y = nrGround(x, z) + 0.45, hw = 0.6 + 0.3 * crH(k, 9, 13) + 0.4 * sstep(8, 26, k), row = [[x - nx * hw, y, z - nz * hw], [x + nx * hw, y, z + nz * hw]];
        if (prev) gb.quadUp(prev[0], prev[1], row[1], row[0], [WW, WW, WW, WW], [[prev[0][0] / 6, -prev[0][2] / 6], [prev[1][0] / 6, -prev[1][2] / 6], [row[1][0] / 6, -row[1][2] / 6], [row[0][0] / 6, -row[0][2] / 6]]);
        prev = row;
      }
      const bm = addM(gb, wMat); if (bm) bm.castShadow = false;
      // the water running over the ford's concrete: a thin sheet across the road's lower half (where the cañada crosses, a hand's depth)
      const gf = new GB(true), hw = 1.3;
      for (let s = fordS - hw; s < fordS + hw - 0.01; s += 0.65) {
        const a = atSf(s, -T.wAt(i) - sw), b = atSf(s, T.wAt(i) + sw), c = atSf(s + 0.65, T.wAt(i) + sw), d = atSf(s + 0.65, -T.wAt(i) - sw), y = (p) => T.hy[p[3]] + 0.035;
        gf.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [WW, WW, WW, WW], [[a[0] / 6, -a[1] / 6], [b[0] / 6, -b[1] / 6], [c[0] / 6, -c[1] / 6], [d[0] / 6, -d[1] / 6]]);
      }
      const fm = addM(gf, wMat); if (fm) fm.castShadow = false;
    }

    /* ---- the side tracks (their first 60 m): ribbons of the same red gravel, two tracks in the grass; a farm gate (portera) where each
       one passes the fence line: two stout posts and a galvanised five-bar gate standing open ---- */
    const FO = (i, side) => (side > 0 ? T.br[i] : T.bl[i]) + 5.5;   // (the alambrado: ~5.5 m behind the barrier line, 9-11 m off the centre)
    const gates = [];
    {
      const gp = new GB(true);
      for (const [kind, f] of LD.paths) {
        const p = flatPts(f), hw = kind === 'track' || kind === 'path' ? 1.1 : 1.6, pts = densify(p, 2);
        let prev = null, acc = 0, gateDone = false;
        for (let k = 0; k < pts.length; k++) {
          const [x, z] = pts[k], k0 = Math.max(0, k - 1), k1 = Math.min(pts.length - 1, k + 1), tx = pts[k1][0] - pts[k0][0], tz = pts[k1][1] - pts[k0][1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
          const nn = nrNear(x, z), rd = nrDist(x, z); if (rd < T.w + 1.2) { prev = null; continue; }
          exclPush(x, z, hw + 1.4);
          if (k) acc += Math.hypot(x - pts[k - 1][0], z - pts[k - 1][1]);
          if (!gateDone && nn.i >= 0 && rd > FO(nn.i, nn.lat > 0 ? 1 : -1) - 0.5) { gateDone = true; gates.push([x, z, nx, nz, hw]); }
          const a = [x - nx * hw, nrGround(x - nx * hw, z - nz * hw) + 0.05, z - nz * hw], b = [x + nx * hw, nrGround(x + nx * hw, z + nz * hw) + 0.05, z + nz * hw], k2 = 0.8 + 0.1 * crH(k, kind.length, 17), c = [k2, k2 * 0.95, k2 * 0.9];
          if (prev) gp.quadUp(prev.a, prev.b, b, a, [prev.c, prev.c, c, c], [[0, prev.v], [hw / 3.5, prev.v], [hw / 3.5, acc / 7], [0, acc / 7]]);
          prev = { a, b, c, v: acc / 7 };
        }
      }
      addM(gp, sMat);
      for (const [x, z, nx, nz, hw] of gates) {
        const g = scen.get(x, z), gw2 = hw + 0.9, hd = Math.atan2(nz, nx);
        const ax = x - nx * gw2, az = z - nz * gw2, bx = x + nx * gw2, bz = z + nz * gw2;
        for (const [px, pz] of [[ax, az], [bx, bz]]) { const y = nrGround(px, pz); box(g, px, y - 0.3, pz, 0.24, 1.75, 0.24, hd, post, postT); exclPush(px, pz, 1.2); }
        // the gate swung open back against the fence: hinged on post a, lying along the fence line (away from the road, -tangent of the path)
        const ya = nrGround(ax, az), tx = nz, tz = -nx, gl = gw2 * 2 - 0.3, ex = ax - nx * 0.2 + tx * 0.15, ez = az - nz * 0.2 + tz * 0.15;
        const hx = ex - nx * gl * 0.7 - tx * gl * 0.7, hz = ez - nz * gl * 0.7 - tz * gl * 0.7;   // (open at 45°)
        for (let k = 0; k < 5; k++) along(g, ex, ya + 0.25 + k * 0.24, ez, hx, ya + 0.25 + k * 0.24, hz, 0.05, 0.05, galv);
        along(g, ex, ya + 0.22, ez, hx, ya + 1.25, hz, 0.05, 0.05, galv);   // (the brace)
        box(g, hx, ya + 0.2, hz, 0.06, 1.0, 0.06, 0, galv); nStone++;
      }
      out.gates = gates.length;
    }

    /* ---- the alambrado: the estancias' wire fence on both sides, well back from the road (wooden posts every 12 m, four plain wires),
       broken where the side tracks pass (the gates), at the ford and the stream, round the start and the finish ---- */
    let nPosts = 0;
    {
      const SP = 12;
      for (const side of [-1, 1]) {
        let prev = null;
        for (let s = 6; s < L - 6; s += SP) {
          const i = T.idx(s), o = side * FO(i, side), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
          const near = nrDist(x, z), cl = nrLC(x, z);
          if (near < Math.abs(o) - 2 || excluded(x, z) || canD(x, z) < 4 || slopeAt(x, z) > 0.55 || cl === 1) { prev = null; continue; }   // (an inside bend's other leg near, a gate, the stream, a rock face, the eucalyptus wood)
          const y = nrGround(x, z), g = scen.get(x, z), big = (Math.round(s / SP) % 5) === 0;
          box(g, x, y - 0.25, z, big ? 0.2 : 0.12, big ? 1.65 : 1.5, big ? 0.2 : 0.12, T.hd[i], vary(post, R, 0.04), postT, true); nPosts++;
          if (prev) for (let k = 0; k < 4; k++) { const h = 0.32 + k * 0.28; along(g, prev[0], prev[2] + h, prev[1], x, y + h, z, 0.018, 0.018, wire); }
          prev = [x, z, y];
        }
      }
      out.posts = nPosts;
    }

    /* ---- the ends of the road: a closed farm gate across it (Core's invisible end walls made visible) ---- */
    for (const [i, dir] of [[0, -1], [iE, 1]]) {
      const eX = T.px[i] + T.tx[i] * 1.6 * dir, eZ = T.pz[i] + T.tz[i] * 1.6 * dir, y = T.hy[i], g = scen.get(eX, eZ), hw = T.wAt(i) + sw + 0.4;
      const ax = eX - T.nx[i] * hw, az = eZ - T.nz[i] * hw, bx = eX + T.nx[i] * hw, bz = eZ + T.nz[i] * hw;
      for (const [px, pz] of [[ax, az], [bx, bz]]) box(g, px, y - 0.3, pz, 0.26, 1.8, 0.26, T.hd[i], post, postT);
      for (let k = 0; k < 5; k++) along(g, ax, y + 0.25 + k * 0.24, az, bx, y + 0.25 + k * 0.24, bz, 0.05, 0.05, galv);
    }

    /* ---- the granite: the grey boulders of the sierra (rounded, lichen-spotted), scattered on the campo where it is steeper and on the
       crest under Cerro Bolas, in small groups; a few bigger outcrops farther from the road ---- */
    {
      const GR = [[0.7, 0.69, 0.66], [0.64, 0.63, 0.6], [0.74, 0.72, 0.68], [0.6, 0.58, 0.55]];
      const crest = T.names.find(q => q.n === 'Pod Cerro Bolas'), crS = crest ? sAt(crest.d) : -1e9, cI = T.idx(crS), cX = T.px[cI], cZ = T.pz[cI];
      let nR = 0; const Lt = NRC * 32;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 9) for (let xx = xa; xx < xa + Lt; xx += 9) {
          const x = xx + (crH(xx, zz, 51) - 0.5) * 7, z = zz + (crH(xx, zz, 52) - 0.5) * 7, rd = nrDist(x, z);
          if (rd < T.w + 3.5 || rd > 60 || excluded(x, z) || canD(x, z) < 5) continue;
          const cl = nrLC(x, z); if (cl === 1 || cl === 2) continue;
          const sl = slopeAt(x, z), out_ = sstep(0.55, 0.78, P.n5(x, z)), top = sstep(320, 200, Math.hypot(x - cX, z - cZ));
          const p = (sl > 0.3 ? 0.34 : sl > 0.16 ? 0.12 : 0.025) * (0.4 + 1.4 * out_) + 0.25 * top * out_;
          if (crH(x, z, 53) > p) continue;
          const g = scen.get(x, z), big = rd > 15 && crH(x, z, 56) < 0.3 + 0.3 * top, r0 = (big ? 1.4 : 0.45) + crH(x, z, 54) * (big ? 1.8 : 0.8), y = nrGround(x, z);
          const c = GR[Math.floor(crH(x, z, 55) * GR.length)], li = crH(x, z, 57) * 0.25, cm = [lerp(c[0], 0.8, li), lerp(c[1], 0.74, li), lerp(c[2], 0.5, li)];   // (the yellow-grey lichen)
          nrLump(g, x, y - r0 * 0.4, z, r0, big ? 0.72 : 0.6, vary(cm, R, 0.04), R, 0.22);
          if (big && crH(x, z, 58) < 0.6) { const a = crH(x, z, 59) * TAU, r1 = r0 * 0.55; nrLump(g, x + Math.cos(a) * r0 * 1.1, y - r1 * 0.35, z + Math.sin(a) * r0 * 1.1, r1, 0.65, vary(cm, R, 0.04), R, 0.22); }
          exclPush(x, z, r0 + 0.8); nR++;
        }
      }
      out.rocks = nR;
    }

    /* ---- the start and the finish: a plain banner over the road on two steel masts (no words), a few flags at the start ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = T.wAt(i) + sw + 1.4, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) cyl(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.14, 6.6, 6, [0.7, 0.71, 0.72], [0.8, 0.8, 0.8]);
      box(g, x, gy + 5.2, z, 0.22, 1.1, span * 2 - 0.4, h, [0.96, 0.96, 0.94], [0.36, 0.6, 0.86]);
      box(g, x, gy + 5.0, z, 0.24, 0.2, span * 2 - 0.3, h, [0.36, 0.6, 0.86]);
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.96, 0.96, 0.94], [0.36, 0.6, 0.86], [0.98, 0.82, 0.2]];
      for (let d = -40; d < 50; d += 22) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 0.8), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45); exclPush(px, pz, 2.5);
        cyl(gg, px, py, pz, 0.06, 5.5, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.1, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start and at the finish, a handful on the bank above the ford
      const runs = [[-60, 70, 1, 0.35], [dFin - 70, dFin + 20, 1, 0.3], [fordS - sStart - 45, fordS - sStart - 14, 1, 0.2], [fordS - sStart + 14, fordS - sStart + 40, 1, 0.2]];
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
        const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.4, excluded });
      }
    }

    /* ---- the trees, within 60 m of the road only: the eucalyptus of the planted wood (their heights from the canopy), the native monte
       dense along the cañada, the chirca in the campo's hollows and along the fences, an espinillo here and there alone in the pasture;
       the ground under the crowns turns darker (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.05 + instanceMatrix[3].z * 0.08;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.014;\ntransformed.x += wK * sin( uWind * 0.8 + wPh );\ntransformed.z += wK * 0.7 * sin( uWind * 0.63 + wPh * 1.5 );');
    };
    tMat.customProgramCacheKey = () => 'mnTreeWind';
    const TK = [0, 1, 2, 3, 4].map(k => new IChunks(mnTreeGeo(k), k === 3 ? matV : tMat, 320));
    let nTrees = 0;
    const NEAR = 60, MID = 28;
    const plant = (sp, x, z, hgt, wid, c) => {
      const y = nrGround(x, z) - 0.12, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[3].add(x, y - 0.2 * hgt, z, rot, wid, hgt, c);
      else TK[sp].add(x, y, z, rot, wid, hgt, c);
      if (sp !== 3) nrShade(x, z, wid * (sp <= 1 ? 0.3 : 0.42), 1); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(16000 * (opts.density || 1)), STEP = 5;
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += STEP) for (let xx = xa; xx < xa + Lt; xx += STEP) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 4.4, z = zz + (crH(xx, zz, 23) - 0.5) * 4.4, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const h1 = crH(x, z, 24), nn = nrNear(x, z), ni = nn.i, ndd = nn.dd;
          if (ni >= 0 && ndd < 1.5) continue;
          // (the land cover's cells read the road's cut and its verges as open campo: by the wood the trees stand behind the cuneta, so
          // within 26 m of the road the class is read 14 m further out, away from the road)
          let cl = nrLC(x, z);
          if (cl === 0 && ni >= 0 && rd < 26) { const sg = nn.lat > 0 ? 1 : -1, c2 = nrLC(x + T.nx[ni] * sg * 14, z + T.nz[ni] * sg * 14); if (c2 === 1 || c2 === 2) cl = c2; }
          const cd = canD(x, z), gal = sstep(16, 6, cd);   // (the monte de galería along the cañada)
          if (cd < 2.2) continue;
          const p = cl === 1 ? 0.75 : cl === 2 ? 0.7 : cl === 3 ? 0.42 : 0.02 + 0.6 * gal;
          if (h1 > p || excluded(x, z)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.26;
          let sp, hgt, wid, col = [cv * (0.95 + hq * 0.08), cv, cv * (0.95 + hs * 0.08)];
          if (cl === 1) {
            const ch = canopy(x, z); sp = rd > MID ? 1 : 0; hgt = clamp(ch > 6 ? ch : 22, 16, 34) * (0.82 + hq * 0.3); wid = hgt * (0.34 + hs * 0.08);
          } else if (cl === 2 || gal > 0.3) {
            if (hs < 0.62) { sp = 2; hgt = 4 + hq * 4.5; wid = hgt * (0.9 + hs * 0.3); }
            else { sp = 3; hgt = 1.2 + hq * 1.2; wid = 2 + hs * 1.6; col = [0.3 * cv, 0.4 * cv, 0.22 * cv]; }   // (the monte's dense edge)
          } else if (cl === 3) { sp = 3; hgt = 1.0 + hq * 1.1; wid = 1.4 + hs * 1.4; col = [0.52 * cv, 0.58 * cv, 0.42 * cv]; }   // (chirca)
          else {
            if (hs < 0.22) { sp = 4; hgt = 3.5 + hq * 2.5; wid = hgt * 1.1; }   // (an espinillo alone)
            else { sp = 3; hgt = 0.8 + hq * 0.9; wid = 1.2 + hs * 1.2; col = [0.52 * cv, 0.58 * cv, 0.42 * cv]; }
          }
          if (sp !== 3 && ni >= 0 && ndd < 2.4 + wid * 0.3) continue;   // (no crown over the road)
          plant(sp, x, z, hgt, wid, col);
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the far land beyond the corridor (200 m cells): the campo green and gold over the rolling hills, the dark blocks of the eucalyptus
       plantations, the grey rocky tops of the sierras, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z, sl) => { const ci = Math.floor(x / 600), cj = Math.floor(z / 600), k = 0.74 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.12, eu = crH(ci, cj, 8) < 0.1 ? 1 : 0;
        const dry = crH(Math.floor(x / 400), Math.floor(z / 400), 9) * 0.5;
        let c = eu ? [0.3, 0.38, 0.28] : [lerp(0.54, 0.7, dry), lerp(0.62, 0.64, dry), lerp(0.32, 0.38, dry)];
        const rk = clamp(sl * 2.4 - 0.25, 0, 1) * 0.4 + sstep(320, 420, h) * 0.25 * (1 - eu);   // (darker than the near tiles' base colour: they carry the grass texture)
        return [lerp(c[0], 0.64, rk) * k, lerp(c[1], 0.63, rk) * k, lerp(c[2], 0.58, rk) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) || nrDist(xx, zz) < 760 ? 20 : 2.5), zz]; };   // (well under the near tiles, which reach ~700 m out: the plantations stand in the surface model)
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1), sl = (Math.max(A[1], B2[1], C[1], Dd[1]) - Math.min(A[1], B2[1], C[1], Dd[1])) / F.cell;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2], sl), colF(Dd[1], Dd[0], Dd[2], sl), colF(C[1], C[0], C[2], sl), colF(B2[1], B2[0], B2[2], sl)]);
      }
      const fm = addM(gf, matV); if (fm) { fm.castShadow = false; fm.name = 'mnFar'; }   // (left out of the menu picture, as Hakone's)
    }

    /* ---- the terrain tiles (coloured now: the shade under the trees) ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      G.col = G.cov = P.edge = null;   // (build only)
    }
    { const q = T.names.find(n => n.n === 'Evkaliptov gozdiček'); if (q) { const ii = T.idx(sAt(q.d)); out.marks[q.n] = [T.px[ii], T.pz[ii]]; } }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    lookMinas();
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'minas', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear });   // (the roadside ground for the chase camera)
    out.stats = { tiles: nTiles, trees: nTrees, stone: nStone, fans: nFans, rocks: out.rocks, posts: nPosts, gates: out.gates };   // (read by the tests)
    return out;
  }

  World.ext.minas = (scene, tex, opts) => buildMinas(scene, tex, opts);
})();
