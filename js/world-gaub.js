/* =========================================================================
   WORLD — Gaub (theme 'gaub'): the gravel C14 over the whole Gaub Pass in central Namibia (docs/proge/gaub.md), across the stony plateau,
   down the north wall of the Gaub river's gorge, over the low concrete bridge across its dry sandy bed, up the south side again and past
   the board on the Tropic of Capricorn. Its own builder
   (World.ext.gaub) on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover) and the scenery data
   of js/data/gaub.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the graded gravel between its
   windrows (two packed wheel tracks, loose gravel on the crown and the shoulders), the bare schist of the gorge's walls (grey-brown, in
   tilted slabs, with white quartz veins and boulders), the ochre gravel of the plateau with its pale grass tufts and grey shrubs, the pale
   sand of the dry bed with its broad acacias, the bridge (a concrete deck on piers, low kerbs), the viewpoint's pull-out ringed with
   whitewashed stones, the parking pads and the concrete picnic table by the river, the plain board at the pass and the one on the Tropic, the warning
   triangles before the sharp bends and the side tracks. The steep slopes have no fence, as on the real road: Core's invisible barrier keeps the
   cars on it (falling over the edge is Killar's alone). Farther out only the terrain from the heights and the far land. Only geographic
   and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, crH, crowdCtx, crowdFinish, crowdRun, cyl, ico, lerp, nrConcTex, nrDem, nrDist,
    nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  // ---- the plants (unit height 1, instanced): 0 a broad flat-topped acacia of the riverbed (a short leaning trunk forking into a wide thin
  //      crown), 1 a grey-green shrub of the slopes (low, open), 2 a tuft of the pale desert grass (squat, sunk) ----
  function gbTreeGeo(kind) {
    const g = new GB(), R = rng(3310 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const bark = [0.42, 0.36, 0.3];
      cyl(g, 0, -0.02, 0, 0.05, 0.36, 6, bark, null, 0.04);
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.5, dx = Math.cos(a) * 0.2, dz = Math.sin(a) * 0.2;   // (the forks out to the crown)
        for (let t = 0; t < 4; t++) { const f = t / 4; cyl(g, dx * f, 0.34 + f * 0.3, dz * f, 0.026 - f * 0.004, 0.09, 4, bark, null, 0.022 - f * 0.004); } }
      const lf = [0.44, 0.5, 0.26], lfD = [0.36, 0.42, 0.22];
      ico(g, 0, 0.74, 0, 0.5, 0.26, lf, R, 0.2);   // (the crown: wide and flat, a few lobes)
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.5, d = 0.26 + R() * 0.12; nrLump(g, Math.cos(a) * d, 0.72 + R() * 0.06, Math.sin(a) * d, 0.24, 0.42, k % 2 ? lf : lfD, R, 0.2); }
    } else if (kind === 1) {
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.3; cyl(g, Math.cos(a) * 0.08, -0.02, Math.sin(a) * 0.08, 0.025, 0.4, 4, [0.5, 0.46, 0.42], null, 0.015); }
      ico(g, 0, 0.52, 0, 0.44, 0.7, [0.52, 0.56, 0.44], R, 0.3); nrLump(g, 0.2, 0.48, 0.12, 0.26, 0.7, [0.6, 0.6, 0.48], R, 0.25);
    } else {
      ico(g, 0, 0.4, 0, 0.5, 0.85, [0.9, 0.84, 0.62], R, 0.34);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function gbGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): grit with angular chips of schist and flecks of quartz
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(3313), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(3314, 36), n2 = valueNoise2(3315, 7), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.12 + (r() - 0.5) * 0.16;
      d[o] = Math.min(255, 206 * k); d[o + 1] = Math.min(255, 194 * k); d[o + 2] = Math.min(255, 176 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 700; k++) {   // (the chips: small flat angular stones, darker and lighter)
      const px = r() * S, py = r() * S, sz = 1.5 + r() * 3.5, a = r() * TAU, g = r() < 0.5 ? 90 + r() * 40 : 170 + r() * 50;
      x.fillStyle = `rgba(${g + 10},${g},${g - 10},0.42)`; x.beginPath();
      for (let q = 0; q < 4; q++) { const b = a + q * TAU / 4 + (r() - 0.5) * 0.6, rr = sz * (0.6 + r() * 0.5); x[q ? 'lineTo' : 'moveTo'](px + Math.cos(b) * rr, py + Math.sin(b) * rr); }
      x.closePath(); x.fill(); }
    for (let k = 0; k < 220; k++) { x.fillStyle = `rgba(248,246,240,${0.3 + r() * 0.3})`; x.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 1.5); }   // (the quartz)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildGaub(scene, tex, opts) {
    const R = rng(3310), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = GAUB_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    const lineS = (s) => clamp(s, 0, L - 0.01);   // (the data's s: along the line from its first point)
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1], conc = [0.8, 0.78, 0.74], concD = [0.62, 0.6, 0.56];
    const eh = new Map(), EHC = 32;   // what keeps the plants and the rocks off (the bridge, the pads, the signs, the start), hashed circles
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    /* ---- the bridge (def.bridges, metres after the start line): its samples, and the dry bed under it ~3.4 m below the deck, rising to
       the abutments; the pads by the road (the viewpoint's pull-out, the parking places) level with the road ---- */
    const onBr = new Uint8Array(N), BRS = [];
    for (const [a, b] of def.bridges || []) {
      for (let s = sStart + a - 3; s <= sStart + b + 3; s += ds / 2) onBr[T.idx(s)] = 1;
      const i0 = T.idx(sAt(a)), i1 = T.idx(sAt(b)); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = i0; i <= i1; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
      BRS.push({ a, b, i0, i1, x0: x0 - 45, x1: x1 + 45, z0: z0 - 45, z1: z1 + 45 });
    }
    const PADS = [];   // [x, z, r, y]: the viewpoint (r 9 m), the parking pads (r 7 m)
    for (const [k, s, x, z] of LD.pois) if (k === 0 || k === 1) { const nn = nrNear(x, z), y = T.hy[T.idx(lineS(s))]; if (nn.dd > 1) PADS.push([x, z, k === 0 ? 9 : 7, y - 0.06]); }
    const brBed = (x, z) => {
      for (const B of BRS) { if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) continue;
        let bd = 1e9, bi = B.i0; for (let i = B.i0; i <= B.i1; i++) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
        const f = (bi - B.i0) / Math.max(1, B.i1 - B.i0), w = sstep(0, 0.2, f) * sstep(1, 0.8, f) * sstep(44, 24, Math.sqrt(bd));
        if (w > 0) return [w, T.hy[bi]]; }
      return null; };
    P.pad = (x, z, h) => {
      const b = brBed(x, z); if (b) h = lerp(h, Math.min(h, b[1] - 3.4), b[0]);
      for (const [px, pz, r, y] of PADS) { const d = Math.hypot(x - px, z - pz); if (d < r + 6) h = lerp(h, y, sstep(r + 6, r, d)); }
      return h; };
    const padW = (x, z) => { let w = 0; for (const [px, pz, r] of PADS) w = Math.max(w, sstep(r + 1.5, r - 1, Math.hypot(x - px, z - pz))); return w; };

    // the ground's colours: the ochre gravel and grit of the plateau, the grey-brown schist of the steep walls with streaks of white quartz,
    // the pale sand of the dry bed and its side streams, the greyer tint of the shrubs, darker under the acacias; the pads' raked gravel
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), bed = nrLCf(x, z, 1), sh = nrLCf(x, z, 2), tr = nrLCf(x, z, 3);
      let r = 0.9 + (m - 0.5) * 0.14, g = 0.76 + (m - 0.5) * 0.1 + (q - 0.5) * 0.05, b = 0.56 + (q - 0.5) * 0.06;
      const dk = sstep(0.58, 0.84, P.n2(x, z)) * 0.4; r = lerp(r, 0.74, dk); g = lerp(g, 0.64, dk); b = lerp(b, 0.52, dk);   // (the darker stony patches)
      const st = sstep(0.95, 0.72, ny);   // (the steep walls: bare schist)
      r = lerp(r, 0.6 + q * 0.08, st); g = lerp(g, 0.54 + q * 0.07, st); b = lerp(b, 0.48 + q * 0.05, st);
      const vein = st * sstep(0.9, 0.97, Math.abs(Math.sin((x * 0.55 + z * 0.84) / 3.2 + m * 7))) * sstep(0.45, 0.7, P.n7(x, z));
      r = lerp(r, 0.96, vein); g = lerp(g, 0.95, vein); b = lerp(b, 0.92, vein);
      const sd = bed * (1 - st * 0.7); r = lerp(r, 1.0, sd * 0.85); g = lerp(g, 0.9, sd * 0.85); b = lerp(b, 0.72, sd * 0.85);   // (the sand of the bed)
      r = lerp(r, 0.72, sh * 0.35); g = lerp(g, 0.7, sh * 0.35); b = lerp(b, 0.58, sh * 0.35);
      const cv = clamp(cov, 0, 1); r = lerp(r, 0.6, (cv + tr * 0.3) * 0.6); g = lerp(g, 0.54, (cv + tr * 0.3) * 0.6); b = lerp(b, 0.42, (cv + tr * 0.3) * 0.6);
      const pw = padW(x, z); r = lerp(r, 0.94, pw * 0.8); g = lerp(g, 0.84, pw * 0.8); b = lerp(b, 0.68, pw * 0.8);
      if (dd < 3) { const t = sstep(3, 0.4, dd); r = lerp(r, 0.92, t); g = lerp(g, 0.8, t); b = lerp(b, 0.62, t); }   // (the graded gravel spread past the windrows)
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(gbGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: graded gravel (two packed wheel tracks along the driving line, loose gravel on the crown and the shoulders, a little
       redder where it was last graded), the bridge's concrete deck (def.surf), the chequered lines at the start and at the finish ---- */
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true }); out.asphaltMat = sMat;
    const cTex = ownTex(nrConcTex()); cTex.anisotropy = tex.asphalt.anisotropy || 4;
    const dMat = new THREE.MeshLambertMaterial({ map: cTex, vertexColors: true });
    const RC = 128, tileL = 6, NO = 12, grav = [1.04, 0.94, 0.8], secT = new Float32Array(N), deckAt = (i) => !!(T.sf && T.sf[i] === 0);
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 40 + Math.floor(crH(k, 3, 61) * 60), t = 0.92 + crH(k, 5, 61) * 0.12; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const roadOffs = (i) => { const w = T.wAt(i), rl = clamp(T.rl[i], -w + 1.9, w - 1.9); return [-w, -w + 0.4, rl - 1.6, rl - 1.15, rl - 0.65, rl - 0.25, rl + 0.25, rl + 0.65, rl + 1.15, rl + 1.6, w - 0.4, w]; };
    const shade = (i, o) => {
      if (deckAt(i)) { const k = 0.98 - 0.06 * Math.exp(-((o - T.rl[i]) ** 2) / 5); return [k, k, k * 0.98]; }
      const w = T.wAt(i), a = Math.abs(o - T.rl[i]), trk = sstep(0.45, 0.72, a) * sstep(1.45, 1.18, a), ao = Math.abs(o);
      let k = 1.0 - 0.16 * trk + 0.05 * sstep(0.5, 0.2, a);
      const outer = Math.sign(o) === -Math.sign(T.k[i]) ? sstep(1 / 300, 1 / 40, Math.abs(T.k[i])) : 0;   // (the gravel thrown to the outside of the bends)
      k += (0.06 + 0.08 * outer) * sstep(w - 1.1 - 1.2 * outer, w - 0.3, ao) * (1 - trk);
      k *= (0.92 + 0.14 * P.n2(T.px[i] * 0.7 + 50, T.pz[i] * 0.7)) * secT[i];
      return [grav[0] * k, grav[1] * k, grav[2] * k]; };
    const roadRow = (B, i, deck) => { const offs = roadOffs(i), v = i * ds / tileL;
      return B.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o)), offs.map(o => [(o + T.wAt(i)) / tileL, v])); };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true), gd = new RB(true), c1 = Math.min(c0 + RC, N - 1);
      let cur = -1, pr = -1;
      for (let i = c0; i < c1; i++) { const k = deckAt(i) && deckAt(i + 1) ? 1 : 0, B = k ? gd : gr;
        if (k !== cur) { pr = roadRow(B, i, k); cur = k; }
        const r = roadRow(B, i + 1, k); B.link(pr, r, 0, NO - 1); pr = r; }
      addM(gr, sMat); addM(gd, dMat);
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

    /* ---- the verges: the grader's windrow of loose gravel along each edge, then out onto the ground (up where it rises, down where it
       falls away: no fence); on the bridge the deck out to its low kerbs and the deck's edge below them ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], gAt = (o) => { const q = side * o; return nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.05 - y; };
      if (onBr[i]) return [[w, 0.02], [bar, 0.02], [bar, 0.32], [bar + 0.3, 0.32], [bar + 0.3, -0.85], [bar + 0.05, -0.92]];
      const lift = (o, h) => [o, Math.max(h, gAt(o))];
      return [[w, 0.0], [w + 0.5, 0.14], [w + 1.1, 0.0], lift(Math.max(w + 1.5, bar - 0.5), -0.06), [bar + 2.6, Math.min(gAt(bar + 2.6), -0.1)], [bar + 4.2, gAt(bar + 4.2)]];
    };
    const scen = new Chunks(128);

    /* ---- the bridge's structure: the deck's underside, a pier every ~12 m (a concrete wall across the bed), the abutments at both ends ---- */
    for (const B of BRS) {
      const g = scen.get(T.px[B.i0], T.pz[B.i0]);
      for (let i = B.i0; i < B.i1; i += 2) { const j = Math.min(B.i1, i + 2), bar = Math.max(T.bl[i], T.br[i]) + 0.3, x = (T.px[i] + T.px[j]) / 2, z = (T.pz[i] + T.pz[j]) / 2;
        box(g, x, (T.hy[i] + T.hy[j]) / 2 - 0.95, z, Math.hypot(T.px[j] - T.px[i], T.pz[j] - T.pz[i]) + 0.05, 0.12, bar * 2, T.hd[i], concD); }
      const span = (B.b - B.a), np = Math.max(1, Math.round(span / 12) - 1);
      for (let k = 1; k <= np; k++) { const i = T.idx(sAt(B.a + span * k / (np + 1))), x = T.px[i], z = T.pz[i], gy = Math.min(nrGround(x, z), T.hy[i] - 2) - 0.4;
        box(g, x, gy, z, 0.7, T.hy[i] - 0.9 - gy, (Math.max(T.bl[i], T.br[i]) - 0.4) * 2, T.hd[i], concD, conc); }
      for (const i of [B.i0, B.i1]) { const x = T.px[i], z = T.pz[i], bar = Math.max(T.bl[i], T.br[i]) + 0.6;
        box(g, x, T.hy[i] - 4.2, z, 1.4, 4.1, bar * 2, T.hd[i], concD, conc); }
      exclPush((T.px[B.i0] + T.px[B.i1]) / 2, (T.pz[B.i0] + T.pz[B.i1]) / 2, (B.b - B.a) / 2 + 10);
    }
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the road's ends: a bank of graded earth and stones across it, Core's end walls made visible)
      const eX = T.px[i] + T.tx[i] * 2.4 * dir, eZ = T.pz[i] + T.tz[i] * 2.4 * dir, g = scen.get(eX, eZ), y = nrGround(eX, eZ), Rr = rng(3320 + i), span = T.bl[i] + T.br[i] + 3;
      box(g, eX, y - 0.3, eZ, 2.2, 1.3, span, T.hd[i], [0.76, 0.64, 0.5], [0.86, 0.74, 0.58]);
      for (let k = 0; k < 9; k++) { const o = (k / 8 - 0.5) * span, bx = eX + T.nx[i] * o + T.tx[i] * dir * (Rr() - 0.3), bz = eZ + T.nz[i] * o + T.tz[i] * dir * (Rr() - 0.3);
        nrLump(g, bx, y + 0.4, bz, 0.5 + Rr() * 0.5, 0.7, vary([0.58, 0.53, 0.47], Rr, 0.08), Rr, 0.3); }
    }

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.6 });
    let nStone = 0, nSigns = 0;

    /* ---- the places by the road: the viewpoint's pull-out ringed with whitewashed stones, the parking pads' border stones, the concrete
       picnic table and its benches by the river, the plain board at the pass (no words), the board on the Tropic of Capricorn ---- */
    for (const [k, s, x, z] of LD.pois) {
      const g = scen.get(x, z), Rp = rng(3330 + Math.round(s)), y = nrGround(x, z);
      if (k === 0 || k === 1) {
        const r = k === 0 ? 9 : 7, n = Math.round(TAU * r / (k === 0 ? 1.3 : 2.6));
        for (let q = 0; q < n; q++) { const a = q / n * TAU, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r; if (nrNear(bx, bz).dd < 0.8) continue;
          ico(g, bx, nrGround(bx, bz) - 0.08, bz, 0.26 + Rp() * 0.1, 0.7, k === 0 ? vary([0.95, 0.94, 0.9], Rp, 0.03) : vary([0.62, 0.56, 0.5], Rp, 0.08), Rp, 0.2); nStone++; }
        exclPush(x, z, r + 1.5);
      } else if (k === 2) {
        const h = T.hd[T.idx(lineS(s))];
        box(g, x, y - 0.05, z, 0.2, 0.75, 0.7, h, concD); box(g, x + Math.cos(h) * 1.3, y - 0.05, z + Math.sin(h) * 1.3, 0.2, 0.75, 0.7, h, concD);
        box(g, x + Math.cos(h) * 0.65, y + 0.7, z + Math.sin(h) * 0.65, 1.9, 0.09, 0.85, h, conc);
        for (const sd of [-1, 1]) { const bx = x + Math.cos(h) * 0.65 - Math.sin(h) * 0.85 * sd, bz = z + Math.sin(h) * 0.65 + Math.cos(h) * 0.85 * sd;
          box(g, bx, y - 0.05, bz, 1.7, 0.47, 0.32, h, conc, conc); }
        exclPush(x, z, 4);
      } else if (k === 3) {
        const i = T.idx(lineS(s + 14)), o = -(T.bl[i] + 1.4), bx = T.px[i] + T.nx[i] * o, bz = T.pz[i] + T.nz[i] * o, by = nrGround(bx, bz), h = T.hd[i];
        for (const sd of [-1, 1]) cyl(g, bx + Math.cos(h) * 0.7 * sd, by - 0.1, bz + Math.sin(h) * 0.7 * sd, 0.05, 2.3, 5, [0.6, 0.58, 0.56]);
        box(g, bx, by + 1.35, bz, 1.7, 0.85, 0.06, h, [0.56, 0.4, 0.26], [0.5, 0.36, 0.24]);
        exclPush(bx, bz, 2.5); CR.avoid(bx, bz, 1.5);
      } else if (k === 4) {   // the information board on the Tropic of Capricorn (OSM: tourism=information, board), 18 m off the road: a wider plain board (no words) on two posts, facing the road
        const h = T.hd[T.idx(lineS(s))];
        for (const sd of [-1, 1]) cyl(g, x + Math.cos(h) * 1.2 * sd, y - 0.1, z + Math.sin(h) * 1.2 * sd, 0.06, 2.6, 5, [0.6, 0.58, 0.56]);
        box(g, x, y + 1.5, z, 2.8, 1.3, 0.06, h, [0.56, 0.4, 0.26], [0.5, 0.36, 0.24]);
        exclPush(x, z, 3.5);
      }
    }

    /* ---- the warning triangles (a red border, a white face, a black bent arrow, SADC's) on the left, ~70 m before the sharpest bends ---- */
    {
      const cand = [];
      for (let i = 5; i < N - 5; i++) { const ak = Math.abs(T.k[i]); if (ak > 1 / 32 && ak >= Math.abs(T.k[i - 1]) && ak >= Math.abs(T.k[i + 1])) cand.push(i); }
      cand.sort((a, b) => Math.abs(T.k[b]) - Math.abs(T.k[a]));
      const picked = [];
      for (const i of cand) { if (picked.length >= 6) break; const d = i * ds - 70 - sStart; if (d < 120 || d > dFin - 60) continue;
        if (picked.some(j => Math.abs(j - i) * ds < 250)) continue; picked.push(i); }
      const red = [0.78, 0.14, 0.12], wht = [0.95, 0.95, 0.93], blk = [0.12, 0.12, 0.12], back = [0.6, 0.6, 0.6];
      for (const ia of picked) {
        const i = T.idx(ia * ds - 70), dir = Math.sign(T.k[ia]), o = -(T.bl[i] + 0.9), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = nrGround(x, z), g = scen.get(x, z);
        const tx = T.tx[i], tz = T.tz[i], nx = T.nx[i], nz = T.nz[i], cy = y + 2.0;
        const Q = (a, b, f) => [x + nx * a - tx * f, cy + b, z + nz * a - tz * f], front = [x + tx, cy, z + tz], rear = [x - tx, cy, z - tz];
        cyl(g, x + tx * 0.04, y - 0.1, z + tz * 0.04, 0.035, 2.0, 5, [0.66, 0.66, 0.66]);
        g.triO(Q(0, 0.52, 0), Q(-0.6, -0.36, 0), Q(0.6, -0.36, 0), red, front); g.triO(Q(0, 0.52, -0.01), Q(-0.6, -0.36, -0.01), Q(0.6, -0.36, -0.01), back, rear);
        g.triO(Q(0, 0.36, 0.012), Q(-0.44, -0.27, 0.012), Q(0.44, -0.27, 0.012), wht, front);
        const st = (a0, b0, a1, b1, wd) => { const l = Math.hypot(a1 - a0, b1 - b0) || 1, pa = -(b1 - b0) / l * wd, pb = (a1 - a0) / l * wd;
          g.quadO(Q(a0 - pa, b0 - pb, 0.024), Q(a0 + pa, b0 + pb, 0.024), Q(a1 + pa, b1 + pb, 0.024), Q(a1 - pa, b1 - pb, 0.024), blk, front); };
        st(0, -0.2, 0, 0.0, 0.03); st(0, 0.0, dir * 0.12, 0.12, 0.03);
        g.triO(Q(dir * 0.2, 0.2, 0.026), Q(dir * 0.04, 0.17, 0.026), Q(dir * 0.17, 0.04, 0.026), blk, front);
        exclPush(x, z, 1.5); nSigns++;
      }
    }

    /* ---- the side tracks (OSM: tracks off the road): gravel ribbons on the ground, 3 m wide ---- */
    {
      const gt = new GB(), tc = [0.86, 0.76, 0.6];
      for (const [, , pts] of LD.side) {
        const Q = []; for (let k = 0; k + 1 < pts.length; k += 2) Q.push([pts[k], pts[k + 1]]);
        for (let k = 0; k + 1 < Q.length; k++) { const [ax, az] = Q[k], [bx, bz] = Q[k + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.5) continue;
          const n = Math.ceil(l / 3); for (let q = 0; q < n; q++) { const t0 = q / n, t1 = (q + 1) / n, x0 = lerp(ax, bx, t0), z0 = lerp(az, bz, t0), x1 = lerp(ax, bx, t1), z1 = lerp(az, bz, t1);
            if (nrNear(x0, z0).dd < 1 || nrNear(x1, z1).dd < 1) continue;
            const px = -(bz - az) / l * 1.5, pz = (bx - ax) / l * 1.5, at = (xx, zz) => [xx, nrGround(xx, zz) + 0.05, zz];
            gt.quadUp(at(x0 - px, z0 - pz), at(x0 + px, z0 + pz), at(x1 + px, z1 + pz), at(x1 - px, z1 - pz), [tc, tc, tc, tc]);
            exclPush((x0 + x1) / 2, (z0 + z1) / 2, 3); } }
      }
      const tm = addM(gt, matV); if (tm) tm.castShadow = false;
    }

    /* ---- the rocks within 60 m of the road: on the steep walls tilted slabs of the grey-brown schist (in clusters), on the gentler ground
       scattered stones, here and there a white quartz boulder ---- */
    {
      const SC = [[0.56, 0.5, 0.44], [0.5, 0.46, 0.42], [0.62, 0.56, 0.48], [0.46, 0.42, 0.38]], QZ = [0.93, 0.92, 0.88], Lt = NRC * 32; let nR = 0;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 11) for (let xx = xa; xx < xa + Lt; xx += 11) {
          const x = xx + (crH(xx, zz, 71) - 0.5) * 9, z = zz + (crH(xx, zz, 72) - 0.5) * 9, rd = nrDist(x, z);
          if (rd < 8 || rd > 60 || excluded(x, z) || nrLCf(x, z, 1) > 0.5) continue;
          const e = 3, sl = Math.hypot(nrDem(x + e, z) - nrDem(x - e, z), nrDem(x, z + e) - nrDem(x, z - e)) / (2 * e);
          const p = sl > 0.5 ? 0.85 : sl > 0.28 ? 0.5 : 0.16;
          if (crH(x, z, 73) > p) continue;
          const g = scen.get(x, z), y = nrGround(x, z), quartz = crH(x, z, 74) < 0.08, big = sl > 0.3 && rd > 14 && !quartz;
          if (quartz) { const r0 = 0.6 + crH(x, z, 75) * 0.9; ico(g, x, y - r0 * 0.35, z, r0, 0.8, vary(QZ, R, 0.03), R, 0.22); exclPush(x, z, r0 + 0.8); nR++; continue; }
          const n = big ? 3 : 1, c = SC[Math.floor(crH(x, z, 76) * SC.length)];
          for (let q = 0; q < n; q++) { const r0 = (big ? 1.6 : 0.5) + crH(x + q, z, 77) * (big ? 2.2 : 0.8), bx = x + (crH(x, z + q, 78) - 0.5) * r0 * 1.6, bz = z + (crH(x + q, z + q, 79) - 0.5) * r0 * 1.6;
            nrLump(g, bx, nrGround(bx, bz) - r0 * 0.25, bz, r0, big ? 0.45 : 0.55, vary(c, R, 0.06), R, 0.32); }   // (flattened: the slabs of the schist)
          exclPush(x, z, (big ? 3.5 : 1.2)); nR++;
        }
      }
      out.rocks = nR;
    }

    /* ---- the start and the finish: a banner over the road on two masts (ochre and white, no words), a handful of people by each ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, Math.min(gy, nrGround(x + nx * span * sd, z + nz * span * sd)) - 0.3, z + nz * span * sd, 0.4, 7.4 + Math.max(0, gy - nrGround(x + nx * span * sd, z + nz * span * sd)), 0.4, h, [0.86, 0.85, 0.82]);
      box(g, x, gy + 6.1, z, 0.28, 1.2, span * 2 - 0.5, h, [0.94, 0.92, 0.88], [0.8, 0.56, 0.3]);
      box(g, x, gy + 5.9, z, 0.3, 0.2, span * 2 - 0.3, h, [0.8, 0.56, 0.3]);
      exclPush(x, z, span + 4);
    }
    let nFans = 0;
    for (const [a, b] of [[-40, 40], [dFin - 40, dFin + 20]]) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 20) {
      nFans += crowdRun(CR, sAt(s0), sAt(Math.min(b, s0 + 20)), side, { rows: 1, dens: 0.22, first: 1.2, excluded });
    }

    /* ---- the plants, within 60 m of the road only: broad acacias in the dry bed and where the cover says trees, grey shrubs on the slopes
       and the plateau, tufts of the pale grass; the ground under the crowns a little darker (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.06 + instanceMatrix[3].z * 0.045;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.012;\ntransformed.x += wK * sin( uWind * 0.9 + wPh );\ntransformed.z += wK * 0.5 * sin( uWind * 0.7 + wPh * 1.6 );');
    };
    tMat.customProgramCacheKey = () => 'gbTreeWind';
    const TK = [new IChunks(gbTreeGeo(0), tMat, 256), new IChunks(gbTreeGeo(1), tMat, 256), new IChunks(gbTreeGeo(2), tMat, 256)];
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 31) * TAU;
      if (sp === 2) TK[2].add(x, y - 0.25 * hgt, z, rot, wid, hgt, c); else TK[sp].add(x, y, z, rot, wid, hgt, c);
      if (sp === 0) nrShade(x, z, wid * 0.42, 1); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(20000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6) for (let xx = xa; xx < xa + Lt; xx += 6) {
          const x = xx + (crH(xx, zz, 32) - 0.5) * 5.2, z = zz + (crH(xx, zz, 33) - 0.5) * 5.2, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 34), e = 3, sl = Math.hypot(nrDem(x + e, z) - nrDem(x - e, z), nrDem(x, z + e) - nrDem(x, z - e)) / (2 * e);
          const p = (cl === 3 ? 0.4 : cl === 2 ? 0.3 : cl === 1 ? 0.12 : 0.14) * (sl > 0.6 ? 0.3 : 1);
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 2.5) continue;
          if (excluded(x, z)) continue;
          const hq = crH(x, z, 35), hs = crH(x, z, 36), cv = 0.86 + crH(x, z, 37) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (cl === 3) sp = hs < 0.5 ? 0 : hs < 0.8 ? 1 : 2;
          else if (cl === 1) sp = hs < 0.18 ? 0 : hs < 0.5 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.5 ? 1 : 2;
          else sp = hs < 0.25 ? 1 : 2;
          const hgt = sp === 0 ? 5 + hq * 4 : sp === 1 ? 0.9 + hq * 1.2 : 0.45 + hq * 0.35;
          const wid = sp === 0 ? hgt * (1.5 + hs * 0.4) : sp === 1 ? hgt * (1.3 + hs * 0.4) : hgt * 1.5;
          if (ni >= 0 && sp === 0 && ndd < 3 + wid * 0.35) continue;   // (no crown over the road)
          plant(sp, x, z, hgt, wid, col);
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the far land beyond the corridor: the ochre gravel plains and the grey-brown schist of the hills, a little lower so its edge hides
       under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const fN = valueNoise2(3391, 700), colF = (h, x, z, sl) => { const k = 0.88 + fN(x, z) * 0.16, rk = clamp(sl * 3, 0, 1) * 0.85;
        return [lerp(0.7, 0.5, rk) * k, lerp(0.58, 0.44, rk) * k, lerp(0.42, 0.38, rk) * k]; };
      const Lt = NRC * 32, cov = (x, z) => { const ti = Math.floor((x - G.x0) / Lt), tj = Math.floor((z - G.z0) / Lt);
        return ti >= 0 && tj >= 0 && ti < G.ntx && tj < G.ntz && nrTileOn(ti, tj) > 0; };
      const vx = (a) => F.x0 + (a + 0.5) * F.cell, vz = (b) => F.z0 + (b + 0.5) * F.cell;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        if (cov(vx(i), vz(j)) && cov(vx(i + 1), vz(j)) && cov(vx(i), vz(j + 1)) && cov(vx(i + 1), vz(j + 1))) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (cov(xx, zz) ? 14 : 2.5), zz]; };
        const sv = (a, b) => Math.hypot(H(a + 1, b) - H(a - 1, b), H(a, b + 1) - H(a, b - 1)) / (2 * F.cell), c = (P3, a, b) => colF(P3[1], P3[0], P3[2], sv(a, b));
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1);
        gf.quadUp(A, Dd, C, B2, [c(A, i, j), c(Dd, i, j + 1), c(C, i + 1, j + 1), c(B2, i + 1, j)]);
      }
      for (let v = 0; v < gf.P.length; v += 3) {   // smooth normals from the height grid (the 200 m cells would show as facets)
        const a = Math.round((gf.P[v] - F.x0) / F.cell - 0.5), b = Math.round((gf.P[v + 2] - F.z0) / F.cell - 0.5);
        const gx = (H(a + 1, b) - H(a - 1, b)) / (2 * F.cell), gz = (H(a, b + 1) - H(a, b - 1)) / (2 * F.cell), l = Math.hypot(gx, 1, gz);
        gf.N[v] = -gx / l; gf.N[v + 1] = 1 / l; gf.N[v + 2] = -gz / l;
      }
      const fm = addM(gf, matV); if (fm) { fm.castShadow = false; fm.name = 'gbFar'; }
    }

    /* ---- the terrain tiles and the verges (128-sample chunks), coloured now: the shade under the acacias ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const wr = [0.94, 0.82, 0.64], wrT = [1.0, 0.9, 0.72];
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h));
            const cols = vr.map((_, k) => { const p = pts[k];
              if (onBr[i]) return k < 4 ? conc : concD;
              if (k === 0 || k === 2) return wr; if (k === 1) return wrT;
              const gc = API.nrGCol(p[0], p[2]); return k === 3 ? [lerp(wr[0], gc[0], 0.4), lerp(wr[1], gc[1], 0.4), lerp(wr[2], gc[2], 0.4)] : gc; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 5); pv[si] = rv;
          }
        }
        addM(gv, gMat);
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    out.marks = { 'Most čez Gaub': [(T.px[BRS[0].i0] + T.px[BRS[0].i1]) / 2, (T.pz[BRS[0].i0] + T.pz[BRS[0].i1]) / 2] };
    out.stats = { tiles: nTiles, trees: nTrees, stone: nStone, fans: nFans, rocks: out.rocks, signs: nSigns };   // (read by the tests)
    return out;
  }

  World.ext.gaub = (scene, tex, opts) => buildGaub(scene, tex, opts);
})();
