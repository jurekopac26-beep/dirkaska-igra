/* =========================================================================
   WORLD — Hiva (theme 'hiva'): a city course in Khiva round the walls of the old town, Itchan Kala, on today's streets (docs/proge/hiva.md).
   A closed lap (no open road: the indices and the distances wrap, as Livorno's). Its own builder (World.ext.hiva) in a file of its own, on
   World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover) and the scenery data of js/data/hiva.js
   (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the flat-roofed houses of the oasis
   town in mud-brick and loess plaster in their OSM footprints (none where OSM has none), the poplars,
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
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl,
    ico, inPoly, lerp, nrDem, nrDist, nrGround, nrLC, nrLCf, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng,
    sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const HAS_GLB = true;   // (assets/landmarks/hiva.glb and hiva-far.glb are in the repository: World.znamenitost fetches them)
  // the two minarets inside the walls (OSM nodes, the track's frame: metres from the start line, x east, z south): [x, z, height, base radius]
  const MINARETS = [[153.6, -109.7, 29, 7.1, 'short'], [332.6, 84.3, 48.8, 4.75, 'tall']];   // (as tools/znamenitost/hiva.py: the tall one's shaft to the gallery, ~56 m to the tip)

  // ---- the trees (unit height 1, instanced): 0 a poplar (a slim tall column), 1 a round crown (the mulberries and elms of the streets and
  //      the gardens; squat and sunk: the bushes), 2 a wide elm (a short trunk, a broad flattened crown over the yards) ----
  function hvTreeGeo(kind) {
    const g = new GB(), R = rng(1850 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.5, 0.44, 0.36];
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.022, 0.2, 4, bark, null, 0.018);
      ico(g, 0, 0.58, 0, 0.13, 0.46, [0.3, 0.42, 0.2], R, 0.18);
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.035, 0.42, 4, bark, null, 0.026);
      ico(g, 0, 0.64, 0, 0.42, 0.72, [0.32, 0.42, 0.2], R, 0.22);
    } else {
      cyl(g, 0, -0.02, 0, 0.06, 0.46, 5, [0.46, 0.4, 0.33], null, 0.045);
      ico(g, 0, 0.7, 0, 0.5, 0.4, [0.3, 0.4, 0.2], R, 0.26);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function hvGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): pale loess dust with flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1851), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(1852, 40), n2 = valueNoise2(1853, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.1;
      d[o] = Math.min(255, 212 * k); d[o + 1] = Math.min(255, 196 * k); d[o + 2] = Math.min(255, 170 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 90 + r() * 60; x.fillStyle = `rgba(${g + 12},${g + 4},${g - 12},0.32)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildHiva(scene, tex, opts) {
    const R = rng(1850), N = T.N, ds = T.ds, sStart = T.startS, def = T.def, L = T.len, LD = HV_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => ((s - sStart) % L + L) % L, sAt = (d) => ((sStart + d) % L + L) % L;   // (a closed lap: the distances wrap)
    const wrapI = (i) => ((i % N) + N) % N;
    nrPrep();
    const P = API.NR, G = P.G;
    if (API.hvPad) P.pad = API.hvPad(P);   // (realizem 15: the ground under the pond, js/world-realizem15-hiva.js)
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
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
      for (let k = 0; k + 3 < fl.length; k += 2) WS.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3], !hgt || hgt === 9 ? 10 : hgt, sd]);   // (OSM has no height: ~10 m by the sources, as the model; 9 is obzidje.py's placeholder)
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
      let r = 0.9 + (m - 0.5) * 0.14, g = 0.8 + (m - 0.5) * 0.1 + (q - 0.5) * 0.05, b = 0.62 + (q - 0.5) * 0.08;
      const gr = sstep(0.5, 0.85, P.n2(x, z)) * 0.55; r = lerp(r, 0.7, gr); g = lerp(g, 0.7, gr); b = lerp(b, 0.46, gr);   // (dry grass)
      r = lerp(r, 0.56, sc * 0.6); g = lerp(g, 0.6, sc * 0.6); b = lerp(b, 0.36, sc * 0.6);   // (the gardens)
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.36 + m * 0.06, can * 0.85); g = lerp(g, 0.44 + m * 0.05, can * 0.85); b = lerp(b, 0.24, can * 0.85);
      r = lerp(r, 0.6, cv * 0.8); g = lerp(g, 0.52, cv * 0.8); b = lerp(b, 0.38, cv * 0.8);
      const k = 0.96 + (q - 0.5) * 0.1; r = lerp(r, 0.84 * k, se * 0.5); g = lerp(g, 0.74 * k, se * 0.5); b = lerp(b, 0.58 * k, se * 0.5);
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.86, t); g = lerp(g, 0.8, t); b = lerp(b, 0.7, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(hvGroundTex()), vertexColors: true });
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
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, barva: false }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const naStranski = (x, z, m) => { if (SC) for (const k of SC.krogi) { const r = k[2] + m; if ((x - k[0]) * (x - k[0]) + (z - k[1]) * (z - k[1]) < r * r) return true; } return false; };
    if (SC) { for (const k of SC.krogi) exclPush(k[0], k[1], k[2]); out.cestaRob = SC.ustja.slice(); out.stranske = SC.n; lMat.userData.crte = 1; }
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1, pc = 0;
      for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
        const i = ii % N, w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = ii * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const cl = CL ? CL[i] : 0;
        if (cl) { const l = gl.row([Pt(i, -0.08, 0.034), Pt(i, 0.08, 0.034)], [wx, wx]); if (pl >= 0 && pc) gl.link(pl, l, 0, 1); pl = l; } pc = cl;   // (the centre line, on the rows it runs over)
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N))) {   // (the edge lines, open at the side roads' mouths)
        let p = -1;
        for (const f of run) { const w = wF(f), l = gl.row(si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)], [wx, wx]); if (p >= 0) gl.link(p, l, 0, 1); p = l; }
      }
      for (const q of xk.get(c0 / RC) || []) layX(gl, q);
      addM(gr, aMat); addM(gl, lMat);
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
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const conc = [0.84, 0.82, 0.78], concD = [0.64, 0.62, 0.58], concT = [0.9, 0.88, 0.84], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    const wallRow = (gr, f, side, k) => {   // (f: a station, fractional at a side road's mouth)
      const i = ((Math.floor(f) % N) + N) % N, bar = barF(f, side), o = side * (bar + 0.1), o2 = side * (bar + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(i >> 3, side, 71) * 0.1;
      const c0 = k === 1 ? whD : concD.map(v => v * tone), c1 = k === 1 ? wh : conc.map(v => v * tone), c2 = k === 0 ? concT : wh;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [c0, c1, c2, c2];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N))) {   // (open at the side roads' mouths)
        let prev = -1, pk = -1;
        for (const f of run) {
          const k = kindAt(((Math.floor(f) % N) + N) % N);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, f, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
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
      for (const [x, z] of TOW) { const y = gH(x, z) - 1; cyl(gF, x, y, z, 3.6, 10 + 1.8 + 1, 10, mud, mudT, 3.1); }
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
      if (HAS_GLB && World.znamenitost) World.znamenitost.add('hiva', root, { x: WC[0], z: WC[1], fallback: fm, out, far: 700 });   // (the walls ~600 x 800 m, the road 200–630 m from their middle: the near level all the way round)
    }

    /* ---- the buildings (OSM footprints within 60 m): the flat-roofed houses of the oasis in mud brick and loess plaster, a low parapet on the
       roof; the bigger ones in two or three floors ---- */
    const WALL = [[0.84, 0.72, 0.54], [0.88, 0.78, 0.62], [0.8, 0.68, 0.52], [0.92, 0.86, 0.74], [0.76, 0.64, 0.48], [0.94, 0.92, 0.86]];
    const WIN = [[0.3, 0.28, 0.26], [0.36, 0.32, 0.28], [0.28, 0.36, 0.4]];
    const house = (g, bx, bz, Lb, Wb, ang, y0, hh, wc) => {
      box(g, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, wc, vary([0.72, 0.66, 0.56], R, 0.05), true);
      for (let f = 1; f <= Math.round(hh / 3.1); f++) box(g, bx, y0 + f * 3.1 - 1.9, bz, Lb + 0.05, 0.9, Wb + 0.05, ang, WIN[Math.floor(crH(bx, bz, 13) * WIN.length)], null, true);   // (the rows of windows)
      box(g, bx, y0 + hh, bz, Lb, 0.5, Wb, ang, wc.map(v => v * 0.93), [0.72, 0.64, 0.52]);
    };
    for (const [bx, bz, Lb, Wb, ang, Hb, k0] of LD.bld) {
      if (nearLandmark(bx, bz, Math.max(Lb, Wb) / 2 + 4)) continue;   // (the walls and the minarets are the landmark's)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      let clash = false, y0 = 1e9; for (const [cx, cz] of corners.concat([[bx, bz]])) { const n = nrNear(cx, cz); if (n.i >= 0 && n.dd < 1.2) clash = true; y0 = Math.min(y0, nrGround(cx, cz)); }
      if (clash || Lb < 2.2 || Wb < 2.2) continue;
      const g = scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      const hh = Hb || (big ? (2 + Math.floor(hk * 2)) * 3.1 : area < 45 || k0 === 4 ? 3 + hk : 3.4 + hk * 2.6);
      const wc = vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05);
      if (!(API.hvHouse && API.hvHouse(g, bx, bz, y0, hh, wc, R))) house(g, bx, bz, Lb, Wb, ang, y0, hh, wc);   // (realizem 15: the building by the pond by its outline)
      nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
    }
    // (no houses beyond OpenStreetMap's footprints: where it has none, the town is left to the land cover's colour and the trees)

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls ---- */
    {
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
      box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.16, 0.42, 0.62]);
      box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.16, 0.42, 0.62]);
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
    const dan = World.ext.hivaDan ? World.ext.hivaDan({ scen, CR, SC, L, sAt, dS, excluded, nearLandmark, exclPush, sStart, names: T.names }) : null;   // (race day: World.ext.hivaDan at the end of this file; option C, Matej's choice)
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

    /* ---- the trees, within 60 m of the road only: the poplars in lines along the streets and the ditches, the mulberries and the elms in the
       yards and the gardens, bushes on the scrub; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'hvTreeWind';
    const TK = [new IChunks(hvTreeGeo(0), tMat, 256), new IChunks(hvTreeGeo(1), tMat, 256), new IChunks(hvTreeGeo(2), tMat, 256)];
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 poplar, 1 round crown, 2 wide elm, 3 a bush (sunk)
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[1].add(x, y - 0.42 * hgt, z, rot, wid * 1.3, hgt * 1.3, c);
      else TK[sp].add(x, y, z, rot, wid, hgt, c);
      nrShade(x, z, wid * (sp === 0 ? 0.3 : sp === 3 ? 0.4 : 0.42), sp === 3 ? 0.6 : 1); nTrees++; };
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
          let sp;
          if (cl === 1) sp = hs < 0.35 ? 0 : hs < 0.8 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.6 ? 3 : hs < 0.85 ? 1 : 0;
          else if (cl === 3) sp = hs < 0.4 ? 0 : hs < 0.85 ? 1 : 2;
          else sp = hs < 0.5 ? 0 : hs < 0.8 ? 1 : 3;
          const hgt = sp === 0 ? 14 + hq * 8 : sp === 1 ? 6 + hq * 4 : sp === 2 ? 8 + hq * 4 : 1.3 + hq * 1.6;
          const wid = sp === 0 ? hgt * (0.9 + hs * 0.2) : sp === 1 ? hgt * (0.9 + hs * 0.2) : sp === 2 ? hgt * (1.1 + hs * 0.2) : hgt * 1.2;
          if (ni >= 0 && ndd < 3 + (sp === 0 ? 1 : wid * 0.3) && sp !== 3) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col);
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the walls of OSM by the road (within 30 m; the fences are left out): a mud-brick wall along each line ---- */
    for (const [k, fl] of LD.walls) {
      if (k > 2) continue;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 0.8 || naStranski(mx, mz, -0.6)) continue;   // (nor across a side road)
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = scen.get(mx, mz);
        if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, 1.6, 1.1, ang, vary([0.3, 0.4, 0.2], R, 0.08), [0.32, 0.44, 0.22], true);
        else box(g, mx, y - 0.4, mz, len + 0.2, k === 1 ? 2.2 : 1.8, 0.45, ang, vary([0.82, 0.7, 0.54], R, 0.04), [0.86, 0.75, 0.58], true);
      }
    }
    if (API.hvDraw) API.hvDraw(scen, out, tex);   // (realizem 15: what OSM maps by the road and this world does not draw, js/world-realizem15-hiva.js)

    /* ---- the far land beyond the corridor (200 m cells): the oasis's fields and gardens and the town, a little lower so its edge hides under
       the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15, gr = crH(Math.floor(x / 200), Math.floor(z / 200), 4); return gr < 0.45 ? [0.56 * k, 0.6 * k, 0.4 * k] : [0.82 * k, 0.74 * k, 0.58 * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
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
      const vg = [0.9, 0.82, 0.68], dirt = [0.94, 0.82, 0.64];
      for (let c0 = 0; c0 < N; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
          const i = ii % N, wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)];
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
      if (SC) {   // (the side roads' strips and the orange posts across their openings in the barrier)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nPost = SC.predmeti((x, z) => scen.get(x, z)); out.stebricki = SC.stebricki;   // (where the posts stand: read by the tests)
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    const rob = World.ext && World.ext.hivaRob ? World.ext.hivaRob({ scen, excluded, root, matV }) : null;   // (the roadside ground from the camera behind the car: js/world-chase-bt6.js)
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, stone: nStone, fans: nFans, wall: WS.length, stranske: SC ? SC.n : 0, stebricki: nPost, rob, dan };   // (read by the tests)
    return out;
  }

  World.ext.hiva = (scene, tex, opts) => buildHiva(scene, tex, opts);
})();

/* Hiva: the race day beside the road (World.ext.hivaDan, called by buildHiva above before the spectators and the trees; in this file, as
   index.html stays unchanged).
   Research: docs/proge/hiva-dan-dirke.md (no footage of a race on these streets exists: what is sourced is the national flag, the yellow
   background of Uzbekistan's temporary road signs, the traffic police's dark-blue uniform, that city streets are closed for a sports event
   and that the one race this town has, a mass run, gathers its people on the square before the West gate; the rest is the ordinary kit
   of a closed street, kept plain). Three options (docs/vprasanja.md, dd-hiva):
     A modest: every side road closed where it meets the course (a row of plastic barriers, a yellow temporary sign, a police officer, at
       some a patrol car across it), a few marshals at the start;
     B medium: A and steel crowd fences behind the barriers at the gates, a few spectators behind them, the gathering place on the square
       before the West gate (white canopies in one straight row with a table under each, portable toilets in a row at its end), an
       ambulance by the start, the national flag on masts at the line;
     C full: B and camera scaffolds, red and white tape along the squares, the organisers' light vehicles parked in a row behind the
       canopies, a row of flags along the West gate's square, more fences.
   Matej chose C (9. 12. 2026, dd-hiva): on by default; ?dan=A|B shows the others, ?dan=0 none (tools/shot.mjs --q dan=B).
   Everything is static scenery in the builder's chunks (no new material, no new draw call where a chunk is drawn already), at or beyond the
   barrier line or across a side road: out of the cars' reach, nothing collides; the driving does not change. The people go into the
   builder's instanced crowd as staff. Own random stream: the builder's is not drawn from. No lettering, no emblems but the flag's. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, nrGround, nrNear, parkedCar, rng } = API;
  const DAN_OK = true, PRIPOROCENO = 'C';   // (Matej's choice 9. 12. 2026: C, full; ?dan=0 hides it, ?dan=A|B shows the others)
  const option = () => { let q = null; try { q = new URLSearchParams(location.search).get('dan'); } catch (e) { /* (no page) */ }
    if (q === 'A' || q === 'B' || q === 'C') return q; if (q === '0') return null; return DAN_OK ? PRIPOROCENO : null; };

  World.ext.hivaDanOption = option;
  World.ext.hivaDan = function (K) {
    const opt = option(); if (!opt) return null;
    const lvl = opt === 'A' ? 1 : opt === 'B' ? 2 : 3, R = rng(18501), { scen, CR, SC, L, sAt, dS, excluded, nearLandmark } = K, PI = Math.PI;
    const gy = (x, z) => nrGround(x, z), dd = (x, z) => nrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.14, 0.12], STEEL = [0.66, 0.68, 0.7], POLE = [0.52, 0.52, 0.54], YEL = [0.96, 0.8, 0.12];
    const HIY = [0.95, 0.85, 0.1], HIO = [1, 0.52, 0.1], POL = [0.16, 0.22, 0.38], MED = [0.92, 0.92, 0.9];
    const FANS = [[0.86, 0.84, 0.8], [0.55, 0.62, 0.72], [0.72, 0.36, 0.3], [0.84, 0.72, 0.5], [0.42, 0.52, 0.46], [0.78, 0.78, 0.82], [0.6, 0.48, 0.62]];
    const CARS = [[0.92, 0.92, 0.9], [0.78, 0.8, 0.82], [0.84, 0.82, 0.74]];   // light paint only
    const UZ = { grid: [[0, 1], [0, 0.32, 0.34, 0.66, 0.68, 1], [[[0.0, 0.55, 0.69]], [[0.87, 0.16, 0.11]], [[1, 1, 1]], [[0.87, 0.16, 0.11]], [[0.33, 0.74, 0.02]]]],
      sym: [['moon', [1, 1, 1], 0.3, 0.16, 0.11, 0.04, 0.095]].concat([[3, 0.07], [4, 0.16], [5, 0.25]].flatMap(([n, y]) => Array.from({ length: n }, (_, k) => ['star', [1, 1, 1], 0.8 - (n - 1 - k) * 0.085, y, 0.03, 0.012, 5, -PI / 2]))) };   // the national flag (1:2; docs/proge/hiva-dan-dirke.md)
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const S = (s) => ((s % L) + L) % L;
    // a point ex beyond the barrier on side at s (the lap wraps): position, ground, the road's heading and the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(S(s)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s: S(s), side }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const hard = (x, z, r) => excluded(x, z) || nearLandmark(x, z, r || 1.5);
    // (the side roads' own exclusion circles cover their mouths: what stands across a mouth or beside it is kept off the houses' footprints
    // and the walls only, CR.blocks: the builder's houses)
    const inBld = (x, z, m) => CR.blocks.some(b => { const dx = x - b.x, dz = z - b.z, u = dx * b.c + dz * b.s, v = -dx * b.s + dz * b.c; return Math.abs(u) < b.hw + m && Math.abs(v) < b.hd + m; });
    const soft = (x, z, r) => nearLandmark(x, z, r || 1.5) || inBld(x, z, r || 0.5);
    const onSide = (x, z, r) => SC && SC.krogi.some(k => (x - k[0]) ** 2 + (z - k[1]) ** 2 < (k[2] + r) ** 2);   // (a side road's asphalt)
    const free = (p, r, d0) => dd(p.x, p.z) >= d0 && !hard(p.x, p.z, r + 1) && !taken(p.x, p.z, r) && !onSide(p.x, p.z, r);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); CR.avoid(p.x, p.z, r + 0.3); K.exclPush(p.x, p.z, r + 0.5); return p; };
    const spot = (sa, sb, side, exs, r, d0) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, d0)) return claim(p, r); } return null; };
    // a straight row from an anchor: u metres along the road's heading there, v metres further out (canopies, cabins and parked vehicles
    // stand in a line with one heading, not along the kerb's curve)
    const rowPt = (a, u, v) => { const x = a.x + a.tx * u + a.ox * v, z = a.z + a.tz * u + a.oz * v; return { x, z, y: gy(x, z), rot: a.rot, tx: a.tx, tz: a.tz, ox: a.ox, oz: a.oz, side: a.side }; };
    const G = (x, z) => scen.get(x, z);
    let nP = 0, nV = 0;

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col) => { if (dd(x, z) < 0.4 || soft(x, z, 0.5)) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: 0 }, 1); if (ok) nP++; return ok; };
    const police = (p) => man(p.x, p.z, -p.ox, -p.oz, POL);
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY);
    const fan = (x, z, fx, fz) => { if (soft(x, z, 0.5)) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col: pick(FANS), staff: true, pose: R() < 0.5 ? 0 : 4 }, 1); if (ok) nP++; return ok; };
    const plastic = (x, z, rot, k) => { const g = G(x, z), y = gy(x, z) - 0.03, c = k % 2 ? WHITE : RED;   // a water-filled plastic barrier, red and white in turn
      box(g, x, y, z, 1.6, 0.5, 0.5, rot, c, null, true); box(g, x, y + 0.5, z, 1.6, 0.3, 0.32, rot, c, lite(c, 1.05), true); };
    const sign = (x, z, rot) => { const g = G(x, z), y = gy(x, z);   // a temporary sign on a folding stand: yellow ground, a red rim, no lettering
      box(g, x, y - 0.02, z, 0.05, 1.5, 0.05, rot, POLE, null, true); box(g, x, y, z, 0.7, 0.05, 0.08, rot + PI / 2, POLE, null, true);
      cyl(g, x, y + 1.2, z, 0.36, 0.04, 12, RED, RED); cyl(g, x, y + 1.205, z, 0.3, 0.045, 12, YEL, YEL); };
    const trafficCone = (x, z) => { const g = G(x, z), y = gy(x, z); box(g, x, y, z, 0.36, 0.04, 0.36, 0, HIO, null, true); cone(g, x, y + 0.03, z, 0.15, 0.68, 6, HIO, HIO, 0); cyl(g, x, y + 0.3, z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const steelFence = (p) => {   // a crowd fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) box(g, p.x + c * d, y, p.z + s * d, 0.07, 1.1, 0.55, p.rot, STEEL, null, true);   // (the frame's ends with their feet in one)
      for (const d of [-0.6, 0, 0.6]) box(g, p.x + c * d, y + 0.2, p.z + s * d, 0.03, 0.86, 0.03, p.rot, STEEL, null, true);   // (seven boxes a fence: the vertex budget)
      CR.avoid(p.x, p.z, 1.3);
    };
    const fenceRow = (sa, sb, side, ex) => { let n = 0; for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (dd(p.x, p.z) < 0.3 || hard(p.x, p.z, 1.3) || onSide(p.x, p.z, 1.3) || taken(p.x, p.z, 1.2)) continue; steelFence(p); n++; } return n; };
    const tape = (sa, sb, side, ex) => {   // red and white tape on thin posts at waist height
      let a = null;
      for (let s = sa, k = 0; s <= sb; s += 3, k++) { const p = pt(s, side, ex); if (dd(p.x, p.z) < 0.3 || hard(p.x, p.z, 0.5) || onSide(p.x, p.z, 0.4)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.05, 1.05, 0.05, p.rot, POLE, null, true); CR.avoid(p.x, p.z, 0.4);
        if (a) { const mx = (a.x + p.x) / 2, mz = (a.z + p.z) / 2, len = Math.hypot(p.x - a.x, p.z - a.z), r = Math.atan2(p.z - a.z, p.x - a.x);
          box(g, mx, (a.y + p.y) / 2 + 0.88, mz, len, 0.07, 0.01, r, k % 2 ? RED : WHITE, null, true); }
        a = p; }
    };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15, 0.06, p.rot, POLE, null, true);
      box(g, p.x, y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.08), p.rot + PI / 4);
    };
    const table = (p) => box(G(p.x, p.z), p.x, p.y - 0.03, p.z, 2.3, 0.74, 0.7, p.rot, [0.8, 0.72, 0.56], [0.9, 0.9, 0.88], true);   // a folding table, a light cloth on it
    const toilet = (p) => { const g = G(p.x, p.z), y = p.y - 0.03, r = Math.atan2(-p.oz, -p.ox), col = [0.3, 0.52, 0.66];
      box(g, p.x, y, p.z, 1.15, 2.2, 1.15, r, col, null, true); box(g, p.x, y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); };
    const lightBar = (g, x, y, z, rot, c2) => box(g, x, y, z, 0.22, 0.12, 1.1, rot, [0.9, 0.9, 0.92], c2, true);
    const patrol = (x, z, rot) => { const g = G(x, z), y = gy(x, z) + 0.02; parkedCar(g, x, y, z, rot, [0.9, 0.91, 0.92], 0);   // white with a blue band and a light bar (the service's colour is blue)
      box(g, x, y + 0.5, z, 4.42, 0.16, 1.83, rot, [0.14, 0.36, 0.74], null, true); lightBar(g, x, y + 1.42, z, rot, [0.3, 0.45, 0.9]); nV++; };
    const ambulance = (p, rot) => { const g = G(p.x, p.z), y = p.y + 0.02; parkedCar(g, p.x, y, p.z, rot, MED, 4);   // a small white van, a red band, a light bar
      box(g, p.x, y + 0.78, p.z, 4.62, 0.16, 1.93, rot, RED, null, true); lightBar(g, p.x, y + 1.84, p.z, rot, [0.3, 0.45, 0.9]); nV++; };
    const service = (p, rot) => { parkedCar(G(p.x, p.z), p.x, p.y + 0.02, p.z, rot, pick(CARS), R() < 0.6 ? 5 : 3); nV++; };
    const scaffold = (p) => {   // a camera scaffold: a 3 m deck with a rail, the camera on its stand, its operator
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.05, H = 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, [0.56, 0.47, 0.34], null, true); box(g, p.x, y + H * 0.5, p.z, 2.07, 0.06, 2.07, p.rot, STEEL, null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, POLE, null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.4, 0.41, 0.44], null, true);
      if (crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1)) nP++;
    };
    const flag = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y, p.z, 0.06, 7, 5, [0.86, 0.86, 0.88]); CR.avoid(p.x, p.z, 0.45); API.flags.add(p.x, p.y + 6.6, p.z, p.rot, UZ, 1.8, 0.9); };
    const rows = (sa, sb, side, ex, nr, dens) => { for (let s = sa; s < sb; s += 1.1) for (let r = 0; r < nr; r++) { if (R() > dens - r * 0.12) continue;
      const p = pt(s + (R() - 0.5) * 0.4, side, ex + r * 1.05 + (R() - 0.5) * 0.3); if (!onSide(p.x, p.z, 0.4) && !taken(p.x, p.z, 0.3)) fan(p.x, p.z, -p.ox, -p.oz); } };

    /* ---- every side road closed where it meets the course: a row of plastic barriers across it ~5 m out, a yellow temporary sign before
       them, a police officer beside; at every third a patrol car across the road behind (SC.ustja: [s from, s to, side]) ---- */
    let nClosed = 0;
    if (SC) SC.ustja.forEach(([a, b, side], k) => {
      const sm = S((a + b) / 2), w = Math.max(3, b - a), m = pt(sm, side, 5.2); if (soft(m.x, m.z, 1)) return;
      const n = Math.ceil((w + 1.2) / 1.65);
      for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * 1.65, x = m.x + m.tx * u, z = m.z + m.tz * u; if (!soft(x, z, 0.4)) plastic(x, z, m.rot, q + k); }
      const sx = m.x - m.ox * 1.4, sz = m.z - m.oz * 1.4; sign(sx, sz, m.rot); mine.push([m.x, m.z, w / 2 + 1]);
      for (const sd of [1, -1]) { const u = sd * (w / 2 + 1.4), x = m.x + m.tx * u - m.ox * 0.6, z = m.z + m.tz * u - m.oz * 0.6; if (sd > 0 || lvl > 1) trafficCone(x, z); }
      for (const u of [w / 2 + 2.2, -(w / 2 + 2.2), w / 2 + 3.2]) { const p = { x: m.x + m.tx * u, z: m.z + m.tz * u, ox: m.ox, oz: m.oz }; if (police(p)) break; }
      if (k % 3 === 0) { const cx = m.x + m.ox * 4.2, cz = m.z + m.oz * 4.2; if (!soft(cx, cz, 2.5)) patrol(cx, cz, m.rot); }
      nClosed++;
    });

    /* ---- the start (the white walls and the catch fence by the line): marshals; from B an ambulance and the flag at the line ---- */
    const sS = K.sStart, side0 = (() => { let a = 0, b = 0; for (let d = -60; d <= 40; d += 10) { if (free(pt(sS + d, 1, 6), 2, 4)) a++; if (free(pt(sS + d, -1, 6), 2, 4)) b++; } return a >= b ? 1 : -1; })();
    for (let k = 0; k < (lvl > 1 ? 4 : 2); k++) marshal(pt(sS - 20 + k * 14, k % 2 ? side0 : -side0, 0.9), k);
    if (lvl > 1) {
      const am = spot(sS - 95, sS - 40, side0, [5.5, 8, 10.5], 2.6, 3); if (am) ambulance(am, am.rot);
      for (const sd of [-1, 1]) for (const d of [-14, -8]) { const p = pt(sS + d, sd, 2.6); if (!hard(p.x, p.z, 0.5) && !onSide(p.x, p.z, 0.5)) flag(p); }
    }

    /* ---- the gathering place on the square before the West gate, on the side away from the wall (the town's run hands out its start packs
       and gathers there, docs/proge/hiva-dan-dirke.md): white canopies in one straight row, a table under each and two of the staff, the
       portable toilets in a row at its end; C adds the organisers' light vehicles parked side by side behind the canopies and a camera
       scaffold at the row's other end, off the monument's wall ---- */
    const hub = (s0) => {
      const out = (() => { let a = 0, b = 0; for (let d = -30; d <= 30; d += 10) { if (free(pt(s0 + d, 1, 8), 2, 4)) a++; if (free(pt(s0 + d, -1, 8), 2, 4)) b++; } return a > b ? 1 : -1; })();
      const n = lvl > 2 ? 4 : 2, nT = lvl > 2 ? 3 : 2, us = Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * 3.3), uT = Array.from({ length: nT }, (_, j) => us[0] - 4.6 - j * 1.25);
      const fits = (a) => us.concat(uT, lvl > 2 ? [us[n - 1] + 5.5] : []).every(u => free(rowPt(a, u, 0), 2, 3.5));
      let a = null; for (const ex of [6.5, 8.5, 10.5]) { for (let d = 0; d <= 16 && !a; d += 4) for (const s of d ? [s0 - d, s0 + d] : [s0]) { const q = pt(s, out, ex); if (fits(q)) { a = q; break; } } if (a) break; }
      if (!a) return out;
      us.forEach((u, k) => { const p = claim(rowPt(a, u, 0), 2.2); canopy(p, WHITE); table(rowPt(a, u, -0.7)); if (k === 0 || k === n - 1) { const m = rowPt(a, u + 0.3, 0.2); man(m.x, m.z, -a.ox, -a.oz, k ? HIO : HIY); } });
      uT.forEach(u => toilet(claim(rowPt(a, u, 0.9), 0.7)));
      if (lvl > 2) {
        scaffold(claim(rowPt(a, us[n - 1] + 5.5, 0), 1.6));
        for (let k = 0; k < 3; k++) { const p = rowPt(a, (k - 1) * 3.1, 7.6); if (dd(p.x, p.z) < 3 || hard(p.x, p.z, 3) || onSide(p.x, p.z, 2.4)) continue; claim(p, 1.5); service(p, p.rot + PI / 2); }
        for (const d of [-30, -10, 10, 30]) { const p = pt(s0 + d, out, 2.6); if (!hard(p.x, p.z, 0.5) && !onSide(p.x, p.z, 0.5) && !taken(p.x, p.z, 0.5)) flag(p); }   // (the flags in an even row along the square's fence)
      }
      return out;
    };

    /* ---- the gates (the squares before them): crowd fences ~1.2 m behind the barrier, a few spectators behind; C adds tape ---- */
    if (lvl > 1) {
      const at = {}; for (const q of K.names || []) at[q.n] = q.d !== undefined ? q.d : null;
      const G3 = [['Zahodna vrata', 40, 1], ['Vzhodna vrata', 30, 2], ['Južna vrata', 30, 2]].concat(lvl > 2 ? [['Severna vrata', 26, 3], ['Zunanje mesto', 26, 3]] : []);
      for (const [nm, half, w] of G3) { const s0 = at[nm]; if (s0 == null) continue;
        if (w === 1) hub(s0);
        for (const side of [-1, 1]) { const n = fenceRow(s0 - half, s0 + half, side, 1.2); if (n > 3 && (w === 1 || lvl > 2)) rows(s0 - half * 0.5, s0 + half * 0.5, side, 2.1, 1, 0.22); }
        if (lvl > 2) { tape(s0 - half - 40, s0 - half, 1, 0.8); tape(s0 + half, s0 + half + 40, -1, 0.8);
          for (let k = 0; k < 2; k++) marshal(pt(s0 - half + 4 + k * (half * 2 - 8), k ? 1 : -1, 0.8), k); }
      }
    }
    if (lvl > 2) { const sc = spot(sS + 20, sS + 60, side0, [6, 8, 10], 1.6, 4); if (sc) scaffold(sc); }   // the start, full: a camera scaffold past the line
    return { option: opt, closed: nClosed, people: nP, vehicles: nV };
  };
})();
