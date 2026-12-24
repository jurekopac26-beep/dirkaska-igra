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
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const QUEEN = [-1700.6, 851.4];   // the Queen of Isalo (the rock's OSM node, natural=rock), 30 m left of the road at 2.0 km

  // ---- the trees (unit height 1, instanced): 0 a fan palm (a stout grey trunk, a round head of stiff fan leaves), 1 a small round-crowned
  //      tree of the plain, 2 a tuft of the tall dry grass (squat, sunk) ----
  function isTreeGeo(kind) {
    const g = new GB(), R = rng(2210 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const bark = [0.56, 0.54, 0.5], lf = [0.6, 0.68, 0.62], lfD = [0.48, 0.56, 0.5];
      cyl(g, 0, -0.02, 0, 0.05, 0.62, 6, bark, null, 0.042);
      const n = 14, ty = 0.66;
      for (let k = 0; k < n; k++) {   // (the fans: stiff blades all round, a little drooping, bluish grey-green)
        const a = k / n * TAU + R() * 0.2, el = (k % 3 - 1) * 0.35 + 0.25, Lf = 0.3 + R() * 0.05, c = k % 2 ? lf : lfD;
        const dx = Math.cos(a) * Math.cos(el), dz = Math.sin(a) * Math.cos(el), dy = Math.sin(el), w = 0.14;
        const base = [0, ty, 0], tip = [dx * Lf, ty + dy * Lf, dz * Lf], pl = [dx * Lf * 0.75 - dz * w, ty + dy * Lf * 0.75 + 0.03, dz * Lf * 0.75 + dx * w], pr = [dx * Lf * 0.75 + dz * w, ty + dy * Lf * 0.75 + 0.03, dz * Lf * 0.75 - dx * w];
        const up = [0, ty - 1, 0]; g.triO(base, pl, tip, c, up); g.triO(base, tip, pr, c, up);
      }
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; cyl(g, Math.cos(a) * 0.05, 0.46, Math.sin(a) * 0.05, 0.02, 0.2, 4, [0.62, 0.56, 0.44], null, 0.012); }   // (the old leaf bases under the head)
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.04, 0.45, 5, [0.36, 0.3, 0.26], null, 0.028);
      ico(g, 0, 0.66, 0, 0.42, 0.62, [0.3, 0.38, 0.18], R, 0.24); nrLump(g, 0.16, 0.7, 0.1, 0.24, 0.6, [0.34, 0.42, 0.2], R, 0.2);
    } else if (kind === 2) {   // (a clump of the tall savanna grass: thin blades fanning out from the root, darker at the foot, the tips pale straw)
      const ft = [0.62, 0.5, 0.3], tp = [0.9, 0.8, 0.52];
      for (let k = 0; k < 13; k++) {
        const a = k / 13 * TAU + R() * 0.5, lean = 0.18 + R() * 0.32, hh = 0.7 + R() * 0.3, w = 0.085, ca = Math.cos(a), sa = Math.sin(a);
        const b0 = [-sa * w + ca * 0.05, 0, ca * w + sa * 0.05], b1 = [sa * w + ca * 0.05, 0, -ca * w + sa * 0.05], t = [ca * lean, hh, sa * lean], c = vary(tp, R, 0.06);
        g.tri(b0, b1, t, ft, ft, c); g.tri(b1, b0, t, ft, ft, c);   // (both faces: the blade seen from either side)
      }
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
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function isGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): straw with streaks of the grass and red flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(2213), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(2214, 40), n2 = valueNoise2(2215, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.78 + wr(n1, i, j) * 0.16 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 214 * k); d[o + 1] = Math.min(255, 196 * k); d[o + 2] = Math.min(255, 160 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 900; k++) { const px = r() * S, py = r() * S, g = 150 + r() * 70; x.strokeStyle = `rgba(${g + 20},${g},${g - 50},0.35)`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - 2 - r() * 4); x.stroke(); }
    for (let k = 0; k < 300; k++) { const px = r() * S, py = r() * S; x.fillStyle = `rgba(${150 + r() * 40},${70 + r() * 30},${40},0.3)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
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
    const tlaC = (x, z, t) => rdec(P.colFn(x, z, 1, 9, 0, [0, 0, 0]), t);   // (the open flat ground's colour at (x, z), tinted)
    const TEXM = [0.75, 0.69, 0.56];   // (isGroundTex's mean: what the ground's vertex colours are multiplied by; the bank has no texture)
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
        c = p.map((q, n) => { const g = tlaC(q[0], q[2], n === 0 ? 0.6 + rd : n === 1 ? 0.4 + rd : n === 2 ? 0.4 + gs * 0.4 : 0.3), u = tone * (n === 3 ? 0.92 : n === 0 ? 0.97 : 1.03); return [g[0] * TEXM[0] * u, g[1] * TEXM[1] * u, g[2] * TEXM[2] * u]; });   // (the ground's colour, slightly red: the loose earth)
      }
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) {
        let prev = -1, pk = -1;
        const f0 = run.z0 ? run[0] : -1e9, f1 = run.z1 ? run[run.length - 1] : 1e9, vis = (f) => sstep(0, 4, Math.min(f - f0, f1 - f) * ds);   // (the bank's end at a mouth: 4 m, one more station inside it)
        const fs = run.slice(); for (const x of [f0 + 2 / ds, f1 - 2 / ds]) if (x > run[0] && x < run[run.length - 1] && !run.includes(x)) fs.push(x); fs.sort((a, b) => a - b);
        for (const f of fs) {
          const i = fA(f) + (f >= N - 1 ? 1 : 0), k = kindAt(i);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk, vis(f)), 0, 3); prev = -1; }
          const r = wallRow(gr, f, side, k, vis(f)); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
    { const bk = new Int8Array(N); for (let i = 0; i < N; i++) bk[i] = kindAt(i) ? 1 : -1; out.barKind = (i) => bk[i]; }   // (Render: what stands on the barrier line at sample i: 1 the white wall at the start and the finish, -1 the low earth bank: a wall strike breaks grit off the wall only)
    if (SR) { const bk0 = out.barKind, rz = SR.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(128);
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
      if (World.znamenitost) World.znamenitost.add('isalo', root, { x: QX, z: QZ, y, fallback: qm, out });
    }

    const pachy = [];
    // the burnt patches of the grass (each dry season the plains along the RN7 are burnt for the grazing: docs/proge/isalo-raziskava.md), ~15 % of it
    const burnN = valueNoise2(2291, 42), burnt = (x, z) => burnN(x, z) > 0.64 && nrDist(x, z) > 3.5;   // (where the Pachypodium grow, by the rocks: planted with the trees)
    /* ---- the sandstone outcrops within 60 m of the road: where the ground rises steeply (the massif's foot) and in patches on the plain,
       groups of weathered blocks, stacked, pale ochre and pink with grey crusts ---- */
    {
      const RK = [[0.86, 0.66, 0.5], [0.88, 0.72, 0.58], [0.74, 0.62, 0.54], [0.66, 0.6, 0.54]], Lt = NRC * 32; let nR = 0, nTow = 0;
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
          nrLump(g, x, y - r0 * 0.3, z, r0, big ? 0.9 : 0.6, vary(c, R, 0.06), R, 0.28);
          if (big && crH(x, z, 56) < 0.6) ico(g, x + (crH(x, z, 57) - 0.5) * r0, y + r0 * 0.7, z + (crH(x, z, 58) - 0.5) * r0, r0 * 0.6, 0.8, vary(RK[(Math.floor(crH(x, z, 59) * 4))], R, 0.06), R, 0.2);
          else if (big && rd > 22 && crH(x, z, 60) < 0.5) {   // (a ruiniform tower: the sandstone in flat beds, each a little narrower, the cap wider again where the harder bed holds)
            let yy = y + r0 * 0.3, rr = r0 * 0.75; const nb = 3 + Math.floor(crH(x, z, 61) * 3);
            for (let k = 0; k < nb; k++) { const c2 = RK[(k + Math.floor(crH(x, z, 62) * 4)) % 4], last = k === nb - 1, rk = last ? rr * 1.25 : rr;
              ico(g, x + (crH(x, z, 90 + k) - 0.5) * 0.3 * rr, yy + rk * 0.38, z + (crH(x, z, 70 + k) - 0.5) * 0.3 * rr, rk, 0.42, vary(c2, R, 0.05), R, 0.14);
              yy += rk * 0.7; rr *= 0.82; }
            nTow++;
          }
          if (crH(x, z, 64) < (big ? 0.35 : 0.15)) pachy.push([x + (crH(x, z, 65) - 0.5) * r0 * 1.6, z + (crH(x, z, 66) - 0.5) * r0 * 1.6]);
          exclPush(x, z, r0 + 1); nR++;
        }
      }
      out.rocks = nR; out.towers = nTow;
    }

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; a banner at the finish too ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
      box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.12, 0.5, 0.26]);
      box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.78, 0.16, 0.14]);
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
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'isTreeWind';
    const TK = [new IChunks(isTreeGeo(0), tMat, 256), new IChunks(isTreeGeo(1), tMat, 256), new IChunks(isTreeGeo(2), tMat, 256), new IChunks(isTreeGeo(3), tMat, 256)];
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
          let hgt = sp === 0 ? 6 + hq * 5 : sp === 1 ? (kr >= 0.1 ? (3 + hq * 3.5) * (1 + 0.2 * thick) : 4 + hq * 3) : 0.8 + hq * 0.7;   // (the map's crowns stand highest in the thicket)
          if (bu && sp === 2) { hgt *= 0.4; if (hs < 0.6) col[0] *= 0.5, col[1] *= 0.52, col[2] *= 0.62; else col[0] *= 0.75, col[1] *= 1.35, col[2] *= 0.95; }
          const wid = sp === 0 ? hgt * 0.8 : sp === 1 ? hgt * (1.0 + hs * 0.3) * (1 + 0.45 * thick) : hgt * 1.4;   // (the crowns of the thicket close)
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 2) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col);
        }
      }
      for (const [cx, cz, h] of KR_C) for (let q = 0; q < 4; q++) {   // (the map's cells by the road: a crown in each quarter of the cell)
        for (let t = 0; t < 8; t++) {   // (the first place past the foot of the bank that the shared thinning by the road, IChunks' THIN, leaves: its hash 7.7 under keepNear)
          const x = cx + (q % 2 ? 2.5 : -2.5) + (crH(cx + t, cz, 91 + q) - 0.5) * 3, z = cz + (q > 1 ? 2.5 : -2.5) + (crH(cx + t, cz, 95 + q) - 0.5) * 3, nn = nrNear(x, z);
          if (nn.i < 0 || nn.dd < 2.2 || crH(x, z, 7.7) >= 0.5 || excluded(x, z)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, hgt = 1.4 + h * (1.15 + hq * 0.35);
          const wid = Math.min(hgt * (1.05 + hs * 0.3) + 0.8, (nn.dd - 0.2) * 1.9);   // (no crown over the barriers: its radius is half the width)
          plant(1, x, z, hgt, wid, [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)]); break;
        }
      }
    }
    /* ---- the savanna near the road (the chase camera's ground): more clumps of the tall dry grass 4-34 m off the asphalt, and on the burnt
       patches (the grass burnt off each dry season for the grazing, along the RN7) the black stubble with the fresh green shoots; the
       Pachypodium by the rocks ---- */
    let nClump = 0, nBurn = 0, nPachy = 0;
    {
      const Lt = NRC * 32, maxC = Math.round(4200 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nClump < maxC; tj++) for (let ti = 0; ti < G.ntx && nClump < maxC; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 3.5) for (let xx = xa; xx < xa + Lt; xx += 3.5) {
          const x = xx + (crH(xx, zz, 81) - 0.5) * 3.2, z = zz + (crH(xx, zz, 82) - 0.5) * 3.2, rd = nrDist(x, z);
          if (rd > 34) continue;
          const bu = burnt(x, z), h1 = crH(x, z, 83);
          if (h1 > (bu ? 0.8 : 0.2 + 0.25 * sstep(0.4, 0.8, P.n2(x, z)))) continue;
          if (nrLC(x, z) > 2 || excluded(x, z)) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 4) continue;
          const hq = crH(x, z, 84), hs = crH(x, z, 85), cv = 0.88 + crH(x, z, 86) * 0.24;
          let col = [cv * (0.98 + hq * 0.08), cv, cv * (0.92 + hs * 0.1)], hgt = 1.0 + hq * 0.8, wid = hgt * (1.3 + hs * 0.5);
          if (bu) { if (hs < 0.62) { col = [0.36, 0.34, 0.36]; hgt = 0.25 + hq * 0.2; } else { col = [0.7, 1.3, 0.9]; hgt = 0.3 + hq * 0.25; } wid = hgt * 2.2; nBurn++; }
          plant(2, x, z, hgt, wid, col); nClump++;
        }
      }
      for (const [x, z] of pachy) { if (nrDist(x, z) < 6) continue; const hq = crH(x, z, 87), hgt = 0.7 + hq * 0.8; plant(3, x, z, hgt, hgt * 0.9, [1, 1, 1]); nPachy++; }
    }
    for (const t of TK) t.addTo(root, true);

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
    /* the roadside patches and tufts of the chase groups (bt14, bt31, bt72) in the ground's own colour: a colour of theirs, brought to the
       ground's brightness at (x, z), goes only part of the way (k) from it, and the patches thin out at the rim (BT.fadeSoil). With fixed
       bright colours and a hard rim they lay on the grass as orange and yellow polygons (docs/proge/isalo.md, »Lise ob cesti«). */
    const BT = API.chaseBt, F = BT && BT.fadeSoil ? BT.fadeSoil(root, 512) : null, svet = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    const barva = (c, x, z, k) => { const t = tlaC(x, z, 0).map((v, q) => v * TEXM[q]), f = svet(t) / 0.64; return t.map((v, q) => v + (c[q] * f - v) * k); };
    const tla = F && { barva, add: (gH, x, z, r, c, R, lift) => F.add(gH, x, z, r, barva(c, x, z, 0.5), R, lift) };
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'isalo', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear, tla });   // (the roadside ground for the chase camera: js/world-chase-bt14.js)
    if (F) F.done();
    out.stats = { tiles: nTiles, trees: nTrees, stone: nStone, fans: nFans, rocks: out.rocks, towers: out.towers, clumps: nClump, burnt: nBurn, pachy: nPachy, ridges: out.ridges };   // (read by the tests)
    if (SR) Object.assign(out.stats, { stranske: SR.n, stebricki: nStb });
    return out;
  }

  World.ext.isalo = (scene, tex, opts) => buildIsalo(scene, tex, opts);
})();
