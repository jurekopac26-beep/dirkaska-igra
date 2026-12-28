/* =========================================================================
   WORLD — El Jem (theme 'eljem'): a short town course in the olive country of the Sahel of Tunisia on today's roads (docs/proge/eljem.md).
   Its own builder (World.ext.eljem) in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's
   dem and land cover) and the scenery data of js/data/eljem.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the white and sandstone houses of
   the town in their OSM footprints only (flat roofs with their parapets), the olive trees and
   the palms on the dry ochre ground, the concrete barriers, and by the road the Roman amphitheatre (its oval of arcades after its OSM outline:
   the model of assets/landmarks/eljem.glb, made in Blender by tools/znamenitost/, World.znamenitost; until it has loaded, or if it cannot,
   the simpler one built here). Farther out only the terrain from the heights and the far land. Only geographic and plain names.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng,
    sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  // ---- the trees (unit height 1, instanced): 0 a palm (a slender leaning trunk, a crown of fronds), 1 an olive (a round grey-green crown;
  //      squat and sunk: the bushes of the dry scrub), 2 an old olive (a short gnarled trunk, a wide grey-green crown) ----
  function ejTreeGeo(kind) {
    const g = new GB(), R = rng(2895 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.52, 0.44, 0.34];
    if (kind === 0) {
      const lf = [0.3, 0.52, 0.2], lfD = [0.22, 0.42, 0.16], lean = 0.08;
      // (one leaning trunk: each ring of five points is the end of one piece and the start of the next, bending out to the crown)
      const TR = [[0, -0.02, 0.025], [0.018, 0.32, 0.022], [0.045, 0.64, 0.02], [lean, 0.95, 0.018]], ring = ([x, y, r]) => [0, 1, 2, 3, 4].map(i => [x + Math.cos(i / 5 * TAU) * r, y, Math.sin(i / 5 * TAU) * r]);
      for (let k = 0; k + 1 < TR.length; k++) { const a = ring(TR[k]), b = ring(TR[k + 1]), inn = [(TR[k][0] + TR[k + 1][0]) / 2, (TR[k][1] + TR[k + 1][1]) / 2, 0]; for (let i = 0; i < 5; i++) g.quadO(a[i], b[i], b[(i + 1) % 5], a[(i + 1) % 5], bark, inn); }
      const n = 8, tx = lean, ty = 0.95;
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + R() * 0.3, Lf = 0.24 + R() * 0.06, w = 0.045, c = k % 2 ? lf : lfD;
        const mid = [tx + Math.cos(a) * Lf * 0.5, ty + 0.05, Math.sin(a) * Lf * 0.5], tip = [tx + Math.cos(a) * Lf, ty - 0.12 - R() * 0.06, Math.sin(a) * Lf];
        const pl = [mid[0] - Math.sin(a) * w, mid[1], mid[2] + Math.cos(a) * w], pr = [mid[0] + Math.sin(a) * w, mid[1], mid[2] - Math.cos(a) * w], base = [tx, ty, 0], up = [tx, ty - 1, 0];
        g.triO(base, pl, mid, c, up); g.triO(base, mid, pr, c, up); g.triO(pl, tip, mid, c, up); g.triO(mid, tip, pr, c, up);
      }
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.035, 0.42, 4, bark, null, 0.026);
      ico(g, 0, 0.64, 0, 0.42, 0.72, [0.42, 0.48, 0.32], R, 0.22);
    } else {
      cyl(g, 0, -0.02, 0, 0.07, 0.5, 6, [0.5, 0.45, 0.38], null, 0.05);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.5; cyl(g, Math.cos(a) * 0.1, 0.5, Math.sin(a) * 0.1, 0.022, 0.2, 4, [0.58, 0.51, 0.44], null, 0.014); }
      ico(g, 0, 0.74, 0, 0.44, 0.34, [0.44, 0.5, 0.34], R, 0.3); nrLump(g, 0.2, 0.78, -0.12, 0.24, 0.45, [0.38, 0.44, 0.3], R, 0.2);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function ejGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): a warm dusty tone with flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(2896), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(2897, 40), n2 = valueNoise2(2898, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.78 + wr(n1, i, j) * 0.16 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 210 * k); d[o + 1] = Math.min(255, 190 * k); d[o + 2] = Math.min(255, 165 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 80 + r() * 60; x.fillStyle = `rgba(${g + 14},${g},${g - 16},0.35)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildElJem(scene, tex, opts) {
    const R = rng(2895), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = EJ_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [], noSnow: true };   // (noSnow: El Jem's winter is mild and dry, some 10-11 °C in January, snow unheard of: winter brings rain, render.js snowy)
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
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    // ---- the amphitheatre (LD.marks 'ruins'): its outline, centre and reach; the ground inside it (and 12 m round) one level terrace,
    //      without the far terrain's noise, so that the model (built on the same heights) stands on it ----
    const marks = LD.marks.map(([lab, kind, s, d, fl]) => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); return { lab, kind, s, d, pts }; });
    const fort = marks.find(m => m.kind === 'ruins' && m.pts.length > 3);
    let FC = null, FR = 0, FB = null;
    if (fort) {
      const u = fort.pts.slice(0, -1); FC = [u.reduce((a, p) => a + p[0], 0) / u.length, u.reduce((a, p) => a + p[1], 0) / u.length];
      for (const [x, z] of u) FR = Math.max(FR, Math.hypot(x - FC[0], z - FC[1]));
      FB = [Math.min(...u.map(p => p[0])) - 14, Math.max(...u.map(p => p[0])) + 14, Math.min(...u.map(p => p[1])) - 14, Math.max(...u.map(p => p[1])) + 14];
    }
    const segD = (pts, x, z) => { let bd = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return bd; };
    const fortW = (x, z) => { if (!fort || x < FB[0] || x > FB[1] || z < FB[2] || z > FB[3]) return 0; if (inPoly(fort.pts, x, z)) return 1; return sstep(12, 0, segD(fort.pts, x, z)); };
    const inFort = (x, z, m) => !!fort && x > FB[0] + 14 - m && x < FB[1] - 14 + m && z > FB[2] + 14 - m && z < FB[3] - 14 + m && (inPoly(fort.pts, x, z) || segD(fort.pts, x, z) < m);

    const seaD = () => -200;   // (no sea at El Jem: the town lies inland on the plain)
    // (the amphitheatre stands on one level terrace: its ground at the outline's mean height, eased into the town's over 12 m round it)
    const FY = fort ? fort.pts.reduce((a, p) => a + nrDem(p[0], p[1]), 0) / fort.pts.length : 0;
    P.pad = (x, z, h) => {
      const fw = fortW(x, z); if (fw > 0) h = lerp(h, FY, fw);
      return h; };
    // the ground's colours (the dry Sahel of Tunisia): the pale ochre dust and the tilled soil of the olive groves, dry grass in patches, the
    // trees' canopy, the dust of the town, the bare banks
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), h = nrDem(x, z);
      let r = 0.94 + (m - 0.5) * 0.14, g = 0.8 + (m - 0.5) * 0.1 + (q - 0.5) * 0.06, b = 0.62 + (q - 0.5) * 0.08;
      const gr = sstep(0.5, 0.85, P.n2(x, z)) * 0.6; r = lerp(r, 0.72, gr); g = lerp(g, 0.7, gr); b = lerp(b, 0.45, gr);   // (dry grass)
      r = lerp(r, 0.66, sc * 0.6); g = lerp(g, 0.62, sc * 0.6); b = lerp(b, 0.4, sc * 0.6);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.36 + m * 0.06, can * 0.85); g = lerp(g, 0.42 + m * 0.05, can * 0.85); b = lerp(b, 0.24, can * 0.85);
      r = lerp(r, 0.62, cv * 0.8); g = lerp(g, 0.5, cv * 0.8); b = lerp(b, 0.38, cv * 0.8);
      const k = 0.96 + (q - 0.5) * 0.12; r = lerp(r, 0.8 * k, se * 0.55); g = lerp(g, 0.66 * k, se * 0.55); b = lerp(b, 0.52 * k, se * 0.55);
      const rk = sstep(0.9, 0.66, ny) * 0.95;
      r = lerp(r, 0.86 + q * 0.06, rk); g = lerp(g, 0.74 + q * 0.05, rk); b = lerp(b, 0.56 + q * 0.04, rk);
      void h;
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.86, t); g = lerp(g, 0.8, t); b = lerp(b, 0.72, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(ejGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the verges between the asphalt, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.3), -0.08), lift(bar + 0.8, -0.16), lift(bar + 3.2, -0.4)];
    };
    // (inside a bend tighter than its offset a line beside the road crosses itself, and the loop between would stand as a loose end of the wall or a
    // fold of the verge in front of it: per sample of the loop the point where the line is cut, else null. Only the drawing; T.bl / T.br stay)
    const zanke = (side, odmik) => {
      const P = [], out = new Array(N).fill(null), str = (a, b, c) => (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
      for (let i = 0; i < N; i++) P.push(Pt(i, side * odmik(i), 0));
      for (let i = 0; i + 3 < N; i++) {
        let h = -1; for (let j = i + 2; j < Math.min(N - 1, i + 40); j++) if (str(P[i], P[i + 1], P[j]) * str(P[i], P[i + 1], P[j + 1]) < 0 && str(P[j], P[j + 1], P[i]) * str(P[j], P[j + 1], P[i + 1]) < 0) h = j;
        if (h > 0) { const m = [0, 1, 2].map(c => (P[i][c] + P[h + 1][c]) / 2); for (let k = i + 1; k <= h; k++) out[k] = m; i = h; }
      }
      return out;
    };

    /* ---- the side roads of OpenStreetMap at the road (World.cesta.stranske, as Livorno: look only; T.bl / T.br, the barrier and the driving
       stay as they are): their asphalt up to ~60 m, the mouths with the posts, the edge line and the wall open at each mouth ---- */
    const fA = (f) => Math.min(N - 2, Math.max(0, Math.floor(f)));
    const PtF = (f, o, y) => { const a = fA(f), t = clamp(f - a, 0, 1); if (t < 1e-4) return Pt(a, o, y); if (t > 1 - 1e-4) return Pt(a + 1, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const barF = (f, side) => { const a = fA(f), t = clamp(f - a, 0, 1), B = side > 0 ? T.br : T.bl; return t < 1e-4 ? B[a] : t > 1 - 1e-4 ? B[a + 1] : lerp(B[a], B[a + 1], t); };
    const wF = (f) => { const a = fA(f), t = clamp(f - a, 0, 1); return t < 1e-4 ? T.wAt(a) : t > 1 - 1e-4 ? T.wAt(a + 1) : lerp(T.wAt(a), T.wAt(a + 1), t); };
    const edgeL = (f, si) => { const w = wF(f); return si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)]; };
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const GAP = null;   // (main's OSM side streets, js/world-eljem-obcestje.js, are not in this branch)
    const SR = World.cesta && World.cesta.stranske && def.stranske && def.stranske.length ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, odprta: true, barva: false }) : null;
    const tek = (si, bit, a, b) => (SR ? SR.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const naSR = (x, z) => { if (SR) for (const k of SR.krogi) if ((x - k[0]) ** 2 + (z - k[1]) ** 2 < k[2] * k[2]) return true; return false; };
    let nStb = 0;
    if (SR) { out.cestaRob = (out.cestaRob || []).concat(SR.ustja); for (const k of SR.krogi) exclPush(k[0], k[1], k[2]); out.stranske = SR.n; }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines and the centre line by the country's rules
       (World.cesta's crte), the markings across the road where OpenStreetMap has them (World.cesta's precne); the chequered lines at the start
       and at the finish ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, RCR = 256, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null, CL = CZ ? CZ.at : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    for (const [a, b] of XM.brez) for (let i = Math.max(0, Math.ceil(a / ds)); i <= Math.min(N - 1, Math.floor(b / ds)); i++) CL[i] = 0;
    for (const q of XM.kosi) { const c = Math.floor(clamp(Math.floor(Math.min(q[0], q[1]) / ds), 0, N - 1) / RCR); if (!xk.has(c)) xk.set(c, []); xk.get(c).push(q); }
    const PtS = (s, o, y) => { const f = clamp(s, 0, L) / ds, i0 = Math.min(N - 2, Math.floor(f)), t = clamp(f - i0, 0, 1), a = Pt(i0, o, y), b = Pt(i0 + 1, o, y); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const layX = (gl, [s0, s1, o0, o1, tri]) => {
      if (tri) { const r0 = gl.row([PtS(s0, o0, 0.034), PtS(s0, o1, 0.034)], [wx, wx]), r1 = gl.row([PtS(s1, (o0 + o1) / 2, 0.034)], [wx]); if (s1 > s0) gl.I.push(r0, r0 + 1, r1); else gl.I.push(r0 + 1, r0, r1); return; }
      const S = [s0]; for (let i = Math.floor(s0 / ds) + 1; i * ds < s1 - 0.05; i++) if (i * ds > s0 + 0.05) S.push(i * ds); S.push(s1);
      let pr = -1; for (const s of S) { const r = gl.row([PtS(s, o0, 0.034), PtS(s, o1, 0.034)], [wx, wx]); if (pr >= 0) gl.link(pr, r, 0, 1); pr = r; }
    };
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 50 + Math.floor(crH(k, 3, 37) * 70), t = 0.9 + crH(k, 5, 37) * 0.15; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.84 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return [k, k, k * 1.02]; };
    for (let c0 = 0; c0 < N - 1; c0 += RCR) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1, pc = 0;
      for (let i = c0; i <= Math.min(c0 + RCR, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const wl = [0.9, 0.9, 0.86], cl = CL ? CL[i] : 0, e0 = SR ? 0 : 4, lp = SR ? [] : [Pt(i, -w + 0.22, 0.034), Pt(i, -w + 0.38, 0.034), Pt(i, w - 0.38, 0.034), Pt(i, w - 0.22, 0.034)];
        if (cl) lp.push(Pt(i, -0.08, 0.034), Pt(i, 0.08, 0.034));
        if (!lp.length) { pl = -1; pc = 0; continue; }
        const l = gl.row(lp, lp.map(() => wl));
        if (pl >= 0) { if (!SR) { gl.link(pl, l, 0, 1); gl.link(pl, l, 2, 3); } if (cl && pc) gl.link(pl, l, e0, e0 + 1); } pl = l; pc = cl;
      }
      if (SR) for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RCR, N - 1))) { let p = -1; for (const f of run) { if (GAP && GAP[f] & (si ? 2 : 1)) { p = -1; continue; } const l = gl.row(edgeL(f, si), [wx, wx]); if (p >= 0) gl.link(p, l, 0, 1); p = l; } }   // (open across the roadside's mouths too)
      for (const q of xk.get(c0 / RCR) || []) layX(gl, q);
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

    /* ---- the barriers (Core's T.bl / T.br) drawn as the city's low concrete barriers; at the start and at the finish white walls with a catch
       fence and the crowd behind it; a barrier across the road at both its ends ---- */
    const startArea = (i) => { const d = dS(i * ds); return d < 140 || d > dFin - 100; };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 concrete, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const conc = [0.84, 0.82, 0.78], concD = [0.64, 0.62, 0.58], concT = [0.9, 0.88, 0.84], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    // (does the barrier's line at i run backwards from where it was at j: its step against the road's)
    const back = (j, i, side) => { const oj = side * ((side > 0 ? T.br[j] : T.bl[j]) + 0.1), oi = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.1);
      const dx = T.px[i] + T.nx[i] * oi - T.px[j] - T.nx[j] * oj, dz = T.pz[i] + T.nz[i] * oi - T.pz[j] - T.nz[j] * oj;
      return dx * (T.px[i] - T.px[j]) + dz * (T.pz[i] - T.pz[j]) <= 0; };
    const zidZ = [-1, 1].map(side => zanke(side, (i) => (side > 0 ? T.br[i] : T.bl[i]) + 0.1));
    const wallRow = (gr, f, side, k) => {
      const i = Math.floor(f), bar = barF(f, side), o = side * (bar + 0.1), o2 = side * (bar + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(i >> 3, side, 71) * 0.1;
      const c0 = k === 1 ? whD : concD.map(v => v * tone), c1 = k === 1 ? wh : conc.map(v => v * tone), c2 = k === 0 ? concT : wh;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [c0, c1, c2, c2];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) {
        let prev = -1, pk = -1, li = -1;
        for (const f of run) {
          const i = fA(f) + (f >= N - 1 ? 1 : 0), k = kindAt(i);
          if (zidZ[side > 0 ? 1 : 0][i]) continue;   // (the loop of the line in a tight bend: the wall goes straight on past it)
          if (f === Math.floor(f)) { if (li >= 0 && back(li, i, side)) continue; li = i; }   // (inside a bend tighter than the barrier's offset its line would loop back: left out)
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, f, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
    out.barKind = () => 1;   // (Render: what stands on the barrier line: a concrete wall all the way along on both sides, kindAt's 0 the low barrier and 1 the white wall)
    if (SR) { const bk0 = out.barKind, rz = SR.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(256);   // (256 m: half the scenery's draws, in the shadow pass too)
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, L - sStart - 2]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15); if (SR && SR.rez[side > 0 ? 1 : 0][i] & 1) { pr = -1; continue; }
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the spectators' context ---- */
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nBld = 0, nStone = 0;

    /* ---- the amphitheatre: the simple one (one mesh) until the model of assets/landmarks/eljem.glb has loaded (World.znamenitost): its oval
       outer wall along the OSM outline in three storeys of arches (piers and the dark openings between them, a cornice over each storey), a
       stretch of the wall on the west broken down to the first storey, and inside the tiers of seats falling to the arena ---- */
    if (fort) {
      const gF = new GB(), u = fort.pts, st = [0.84, 0.7, 0.5], stT = [0.78, 0.66, 0.48], dk = [0.3, 0.24, 0.18], sand = [0.88, 0.78, 0.6];
      const [cx, cz] = FC, y0 = nrDem(cx, cz) - 1.5, SH = [10.5, 10.5, 9.5];
      // the outline resampled to ~64 arch bays round the oval (each bay ~7 m)
      const per = []; let tot = 0; for (let k = 0; k + 1 < u.length; k++) { const l = Math.hypot(u[k + 1][0] - u[k][0], u[k + 1][1] - u[k][1]); per.push(l); tot += l; }
      const NB = Math.max(24, Math.round(tot / 7)), at = (t) => { let d = t * tot; for (let k = 0; k < per.length; k++) { if (d <= per[k] || k === per.length - 1) { const f = per[k] ? d / per[k] : 0; return [u[k][0] + (u[k + 1][0] - u[k][0]) * f, u[k][1] + (u[k + 1][1] - u[k][1]) * f]; } d -= per[k]; } return u[0]; };
      const ring = []; for (let b = 0; b <= NB; b++) ring.push(at(b / NB));
      for (let b = 0; b < NB; b++) {
        const [ax, az] = ring[b], [bx, bz] = ring[b + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2, west = (mx - cx) < -0.55 * FR;   // (the broken stretch)
        const ns = west ? 1 : 3; let y = y0;
        for (let f = 0; f < ns; f++) {
          const h = SH[f] + (f === 0 ? 1.5 : 0);
          box(gF, mx, y, mz, len * 0.95, h, 2.0, ang, dk, null, true);   // (the arch's dark opening behind)
          box(gF, ax + (bx - ax) * 0.08, y, az + (bz - az) * 0.08, len * 0.22, h, 3.0, ang, st, stT, true);   // (the pier)
          box(gF, mx, y + h * 0.78, mz, len + 0.2, h * 0.22, 3.0, ang, st, stT, true);   // (the arch's head and the wall over it)
          box(gF, mx, y + h - 0.2, mz, len + 0.5, 0.6, 3.6, ang, stT, stT, true);   // (the cornice)
          y += h;
        }
        // the tiers of seats inward from the wall down to the arena (a sloped band of three steps)
        const ix = cx - mx, iz = cz - mz, il = Math.hypot(ix, iz) || 1;
        for (let k = 0; k < 3; k++) { const f = 0.12 + k * 0.12, sx = mx + ix * f, sz = mz + iz * f; box(gF, sx, y0, sz, len * (1 - f) + 0.4, (west ? 9 : 24) - k * 7, il * 0.13, ang, stT, sand, true); }
      }
      const fm = new THREE.Mesh(gF.geometry(), matV); fm.castShadow = fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm);
      exclPush(FC[0], FC[1], FR + 6); nStone++;
      out.fort = fm; out.marks = { Amfiteater: FC.slice() };
      if (World.znamenitost) World.znamenitost.add('eljem', root, { x: FC[0], z: FC[1], fallback: fm, out });
    }

    /* ---- the buildings (OSM footprints within 60 m): houses and blocks whitewashed or in sandstone, almost all with a
       flat roof and its parapet, the shutters blue or brown; the shops and the public buildings in three or four floors ---- */
    const WALL = [[0.97, 0.96, 0.93], [0.95, 0.93, 0.88], [0.9, 0.82, 0.66], [0.93, 0.87, 0.74], [0.98, 0.97, 0.95], [0.86, 0.76, 0.6], [0.96, 0.94, 0.9]];
    const ROOF = [[0.68, 0.36, 0.24], [0.62, 0.32, 0.22], [0.72, 0.42, 0.3]];
    const WIN = [[0.22, 0.36, 0.58], [0.42, 0.36, 0.3], [0.3, 0.32, 0.34]];
    // the single windows of each floor, a bay about 3.2 m, and one door in the wall that faces the road (OSM has no facades: the bays are an approximation)
    const openings = (g, bx, bz, Lb, Wb, ang, y0, nf) => {
      const ca = Math.cos(ang), sa = Math.sin(ang), inn = [bx, y0 + nf * 1.5, bz], wCol = WIN[Math.floor(crH(bx, bz, 13) * WIN.length)], dCol = WIN[Math.floor(crH(bx, bz, 16) * 2)];
      const near = nrNear(bx, bz).i, dx = near >= 0 ? T.px[near] - bx : 0, dz = near >= 0 ? T.pz[near] - bz : 1;
      const FC4 = [[1, 0, Lb, Wb], [-1, 0, Lb, Wb], [0, 1, Wb, Lb], [0, -1, Wb, Lb]].map(([v, u, len, dep]) => ({ nx: ca * u - sa * v, nz: sa * u + ca * v, len, dep }));   // (the walls: outward normal, length, the depth across)
      let fd = FC4[0], best = -1e9; for (const f of FC4) { const k = f.nx * dx + f.nz * dz - f.dep / 2; if (k > best) { best = k; fd = f; } }
      for (const f of FC4) {
        const n = Math.max(1, Math.floor((f.len - 0.6) / 3.2)), step = f.len / n, w = Math.min(1.1, f.len * 0.4), mid = n >> 1, off = f.dep / 2 + 0.05;
        const pane = (t, ya, yb, ww, col) => { const cx = bx + f.nx * off - f.nz * t, cz = bz + f.nz * off + f.nx * t, ex = -f.nz * ww / 2, ez = f.nx * ww / 2; g.quadO([cx - ex, ya, cz - ez], [cx + ex, ya, cz + ez], [cx + ex, yb, cz + ez], [cx - ex, yb, cz - ez], col, inn); };
        for (let k = 0; k < n; k++) { const t = (k + 0.5) * step - f.len / 2;
          for (let q = 0; q < nf; q++) {
            const gy = q ? -1e9 : nrGround(bx + f.nx * off - f.nz * t, bz + f.nz * off + f.nx * t);
            // (the door's foot 0.6 m under the ground, as the walls' own: a face that ends at the ground gets a dark strip of contact shade before it, js/world.js aoWorld)
            if (q === 0 && f === fd && k === mid) { const yd = Math.max(y0, Math.min(y0 + 0.9, gy)); pane(t, Math.min(yd, gy) - 0.6, yd + 2.1, Math.min(1.2, f.len * 0.5), dCol); }
            else if (y0 + 1.1 - gy > 0.4) pane(t, y0 + q * 3.1 + 1.1, y0 + q * 3.1 + 2.3, w, wCol);
          } }
      }
    };
    const house = (g, bx, bz, Lb, Wb, ang, y0, hh, flat, wc) => {
      box(g, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, wc, vary([0.72, 0.68, 0.62], R, 0.05), true);
      openings(g, bx, bz, Lb, Wb, ang, y0, Math.round(hh / 3.1));
      if (flat) box(g, bx, y0 + hh, bz, Lb, 0.6, Wb, ang, wc.map(v => v * 0.92), [0.7, 0.64, 0.58]);
      else gable(g, bx, y0 + hh, bz, Lb + 0.6, Wb + 0.6, Math.min(2.4, Wb * 0.22), ang, ROOF[Math.floor(crH(bx, bz, 14) * ROOF.length)], wc);
    };
    for (const [bx, bz, Lb, Wb, ang, Hb, k0] of LD.bld) {
      if (inFort(bx, bz, 4)) continue;   // (nothing in the amphitheatre)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      // the biggest footprints (over 72 m) left out: they would wall in the view behind the car; the road checked on a grid over the whole footprint, not only at its corners
      if (Math.max(Lb, Wb) > 72) continue;   // (the 71 x 54 m building at d ~1237 m stands 40 m from the road: it stays)
      let clash = false, y0 = 1e9, sea = false; for (const [cx, cz] of corners.concat([[bx, bz]])) { y0 = Math.min(y0, nrGround(cx, cz)); if (seaD(cx, cz) > 2) sea = true; }
      const nu = Math.ceil(Lb / 4), nv = Math.ceil(Wb / 4);
      for (let u = 0; u <= nu && !clash; u++) for (let v = 0; v <= nv; v++) { const a = (u / nu - 0.5) * Lb, b = (v / nv - 0.5) * Wb, n = nrNear(bx + ca * a - sa * b, bz + sa * a + ca * b); if (n.i >= 0 && n.dd < 1.2) { clash = true; break; } }
      if (clash || sea || Lb < 2.2 || Wb < 2.2) continue;
      const g = scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      const hh = Hb || (big ? (3 + Math.floor(hk * 2)) * 3.1 : area < 45 || k0 === 4 ? 3 + hk : 6.2 + hk * 1.4);
      house(g, bx, bz, Lb, Wb, ang, y0, hh, big || crH(bx, bz, 15) < 0.96, vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05));
      nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
    }
    // (no houses where OpenStreetMap has no footprints: only what is in the map)
    /* ---- the mosque at d ~590-674 m on the left (OSM way 1266123672, building=mosque), where it stands: its footprint runs on over the game's
       wider verge almost to the road, so it is cut 1.4 m behind the barrier (about half of it is left; the barrier and the road as they were). OSM has the
       outline only: the height of the walls, the windows, the square minaret and the dome, and where they stand, are an approximation; no name ---- */
    {
      const P = [[626.1, -728.3], [630.4, -704.6], [631.7, -679.4], [632.8, -679.2], [637.4, -690.2], [639.9, -694.2], [645.4, -700.1], [650.8, -703.9], [640.9, -715.3], [630.0, -731.4]], n = P.length;
      let y0 = 1e9, clash = false;
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n]; y0 = Math.min(y0, nrGround(a[0], a[1]));
        for (let f = 0; f < 1; f += 0.1) { const q = nrNear(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); if (q.i >= 0 && q.dd < 1.2) clash = true; } }
      if (!clash) {
        const WH = [0.96, 0.95, 0.91], SAND = [0.86, 0.76, 0.6], GRN = [0.2, 0.42, 0.34], TOP = [0.8, 0.76, 0.68], C = [637, -706], g = scen.get(C[0], C[1]), yR = y0 + 7, yP = yR + 0.7;
        for (let k = 0; k < n; k++) {
          const a = P[k], b = P[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, sg = uz * (a[0] - C[0]) - ux * (a[1] - C[1]) > 0 ? 1 : -1, nx = uz * sg, nz = -ux * sg;   // (outward)
          const at = (t, o, y) => [a[0] + ux * t + nx * o, y, a[1] + uz * t + nz * o], face = (t0, t1, o, ya, yb, col, back) => g.quadO(at(t0, o, ya), at(t1, o, ya), at(t1, o, yb), at(t0, o, yb), col, at((t0 + t1) / 2, back ? o + 1 : o - 1, (ya + yb) / 2));
          face(0, len, 0, y0 - 0.6, yP, WH); face(0, len, 0, yR, yP, WH, true); face(0, len, 0.06, yR - 0.35, yR, SAND);   // (the wall down under the ground, the parapet's inner side, a sandstone band)
          g.triO([a[0], yR, a[1]], [b[0], yR, b[1]], [C[0], yR, C[1]], TOP, [C[0], y0, C[1]]);
          const nw = Math.floor((len - 1) / 3.6);
          for (let w = 0; w < nw; w++) { const t = (w + 0.5) * len / nw;   // (tall windows with a pointed head in a sandstone frame)
            for (const [r, o, d, col] of [[0.75, 0.05, 0.2, SAND], [0.5, 0.09, 0, GRN]]) { face(t - r, t + r, o, y0 + 1.9 - d, y0 + 4.5, col); g.triO(at(t - r, o, y0 + 4.5), at(t + r, o, y0 + 4.5), at(t, o, y0 + 4.5 + r * 1.3), col, at(t, o - 1, y0 + 4.5)); } }
        }
        const dome = (x, y, z, r, m, col) => { const rg = (q) => { const e = q / 3 * Math.PI / 2; return Array.from({ length: m }, (_, k) => [x + Math.cos(k / m * TAU) * Math.cos(e) * r, y + Math.sin(e) * r, z + Math.sin(k / m * TAU) * Math.cos(e) * r]); };
          for (let q = 0; q < 3; q++) { const A = rg(q), B = rg(q + 1); for (let k = 0; k < m; k++) { const j = (k + 1) % m; if (q < 2) g.quadO(A[k], A[j], B[j], B[k], col, [x, y, z]); else g.triO(A[k], A[j], [x, y + r, z], col, [x, y, z]); } } };
        box(g, 636.6, yR, -706.5, 9, 1.8, 9, 1.4, WH, SAND, true); dome(636.6, yR + 1.8, -706.5, 4, 12, WH);
        const mx = 630.8, mz = -725.4, ma = 0.976;   // (the minaret: a square shaft, its gallery, the lantern with a small dome)
        box(g, mx, y0 - 0.6, mz, 3.6, 18.6, 3.6, ma, WH, null, true); box(g, mx, y0 + 15.4, mz, 3.7, 0.9, 3.7, ma, GRN);
        box(g, mx, y0 + 18, mz, 4.3, 0.9, 4.3, ma, SAND, TOP); box(g, mx, y0 + 18.9, mz, 1.9, 2.6, 1.9, ma, WH, null, true); dome(mx, y0 + 21.5, mz, 1.1, 8, GRN);
        nBld++; for (const [x, z, r] of [[630.6, -726, 6.5], [634, -717, 8.5], [640, -706, 11], [634, -694, 8], [632.4, -684, 6]]) { CR.avoid(x, z, r); exclPush(x, z, r); }
      }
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
        if (seaD(px, pz) > -1 || naSR(px, pz)) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, under the fortress, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      const at = { 'Amfiteater': [80, 2, 0.35] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return seaD(x, z) < -3; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }
    // the race day beside the road: fences, closures, marshals, the officials' canopies (js/world-eljem-dan.js; before the trees, which keep off it)
    if (World.ext.eljemDan) World.ext.eljemDan({ scen, CR, gy: nrGround, nearDD: (x, z) => nrNear(x, z).dd, excluded, exclPush, naSR, sStart, sFin });

    /* ---- the square, the garden and the park beside the road by their OpenStreetMap outlines (the user, 23. 12. 2026: »B tlak in zelenje po
       obrisih«): a square with `surface: paved` (1508 m2, d ~485-570 m on the left), a small garden (d ~674-704 m on the left, all of it between the road and its wall: grass only) and a park (d ~2129-2179 m
       on the right). OSM gives the outline and »paved« only: the slabs' size and colour, the kerb and the grass are an approximation. A thin sheet
       over the ground from 0.9 m beside the asphalt outwards, under the wall and on (look only: the grip beside the road stays); no random draw of R (the later walls keep their colours) ---- */
    const PLO = [
      { kind: 0, pts: [[590.2, -625], [598.2, -620.9], [603.4, -619.1], [609.7, -617.1], [614.4, -617.1], [618.3, -617.3], [624, -619.2], [630.1, -624.1], [634.9, -628.5], [636.9, -634.8], [638.1, -641.5], [637.7, -646.9], [637.3, -651.5], [634.7, -655.7], [624.9, -657.5], [613.8, -657.9], [612.3, -658.1], [608.8, -655.6], [601.9, -649.9], [593.5, -643.8]], ang: -0.66 },
      { kind: 1, pts: [[626.1, -770.8], [633.2, -765.5], [631.5, -749], [638.1, -742], [632.1, -738.3], [628.7, -745.4]], ang: 0 },
      { kind: 1, pts: [[1001.7, -2129.8], [1043.5, -2116.7], [1036.9, -2171.1], [1018.7, -2176.5]], ang: -0.3, sadi: [[1012, -2134, 1], [1024, -2128.5, 0], [1037, -2124, 1], [1019, -2146, 3], [1033, -2141, 2], [1023.5, -2158, 0], [1034, -2157.5, 3], [1025, -2170, 1]] }];
    const naPl = (x, z) => PLO.some(o => inPoly(o.pts, x, z));
    let nPlo = 0;
    {
      const plC = new Chunks(256), n1 = valueNoise2(2901, 9), n2 = valueNoise2(2902, 2.6);
      const yP = (x, z) => { const n = nrNear(x, z), sd = n.lat > 0 ? 1 : -1, i = n.i, dd = n.dd; let y = nrGround(x, z) + 0.06; if (i >= 0 && dd < 3.2) { const v = n.hn + vergeAt(i, sd, dd > 0 ? (sd > 0 ? T.br[i] : T.bl[i]) + dd : n.d); y = dd > 0 ? Math.max(y, v) : v; } return y + 0.07; };
      const rezi = (pl, f) => { const o = []; for (let k = 0; k < pl.length; k++) { const a = pl[k], b = pl[(k + 1) % pl.length], fa = f(a), fb = f(b); if (fa >= 0) o.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } } return o; };   // (the part of a polygon where f >= 0)
      const KERB = [0.74, 0.7, 0.62];
      for (const { kind, pts, ang } of PLO) {
        const ca = Math.cos(ang), sa = Math.sin(ang), [cx, cz] = pts[0], cell = kind ? 2 : 1.5;
        const L = pts.map(([x, z]) => [(x - cx) * ca + (z - cz) * sa, -(x - cx) * sa + (z - cz) * ca]), W = (u, v) => [cx + u * ca - v * sa, cz + u * sa + v * ca];
        const us = L.map(q => q[0]), vs = L.map(q => q[1]);
        const barva = (x, z, iu, iv) => {
          if (kind) { const m = n1(x, z), q = n2(x, z), t = sstep(0.35, 0.8, m) * 0.6; return [lerp(0.38, 0.6, t) + (q - 0.5) * 0.1, lerp(0.4, 0.52, t) + (q - 0.5) * 0.1, lerp(0.22, 0.33, t) + (q - 0.5) * 0.06]; }   // (watered grass, dry in patches)
          const pas = iu % 5 === 0 || iv % 5 === 0, k = (pas ? 0.78 : 1) * (0.94 + crH(iu, iv, 31) * 0.1 + (n1(x, z) - 0.5) * 0.1); return [0.66 * k, 0.6 * k, 0.51 * k]; };   // (pale slabs, a darker course every 7.5 m)
        for (let iu = Math.floor(Math.min(...us) / cell); iu * cell < Math.max(...us); iu++) for (let iv = Math.floor(Math.min(...vs) / cell); iv * cell < Math.max(...vs); iv++) {
          const u0 = iu * cell, v0 = iv * cell;
          let pl = L; for (const f of [q => q[0] - u0, q => u0 + cell - q[0], q => q[1] - v0, q => v0 + cell - q[1]]) if (pl.length) pl = rezi(pl, f);
          if (pl.length < 3) continue;
          pl = rezi(pl.map(q => W(q[0], q[1])), q => { const n = nrNear(q[0], q[1]); return n.i < 0 ? 1 : n.d - T.wAt(n.i) - 0.9; }); if (pl.length < 3) continue;
          let mx = 0, mz = 0; for (const q of pl) { mx += q[0] / pl.length; mz += q[1] / pl.length; }
          if (naSR(mx, mz)) continue;
          const g = plC.get(mx, mz), V = pl.map(q => [q[0], yP(q[0], q[1]), q[1]]), c0 = barva(mx, mz, iu, iv), C = V.map(q => kind ? barva(q[0], q[2]) : c0);
          for (let k = 1; k + 1 < V.length; k++) { g.triUp(V[0], V[k], V[k + 1], [C[0], C[k], C[k + 1]]); nPlo++; }
        }
        if (kind) for (let k = 0; k < pts.length; k++) {   // the low stone kerb round the green
          const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(len / 3);
          for (let j = 0; j < m; j++) { const x = lerp(a[0], b[0], (j + 0.5) / m), z = lerp(a[1], b[1], (j + 0.5) / m), n = nrNear(x, z); if ((n.i >= 0 && n.dd < 1) || naSR(x, z)) continue;
            box(plC.get(x, z), x, yP(x, z) - 0.3, z, len / m + 0.04, 0.42, 0.22, Math.atan2(b[1] - a[1], b[0] - a[0]), KERB, KERB.map(v => v * 1.06), true); }
        }
      }
      plC.addTo(root, matV, false, true);
    }

    /* ---- the trees, within 60 m of the road only: the olive groves in their rows on the plain, palms, bushes on the scrub,
       palms and olives between the houses; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'ejTreeWind';
    const TK = [new IChunks(ejTreeGeo(0), tMat, 256), new IChunks(ejTreeGeo(1), tMat, 256), new IChunks(ejTreeGeo(2), tMat, 256)];
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 palm, 1 olive, 2 old olive, 3 a bush (sunk)
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[1].add(x, y - 0.42 * hgt, z, rot, wid * 1.3, hgt * 1.3, c);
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
          const cl = nrLC(x, z), h1 = crH(x, z, 24);
          if (cl === 0) continue;   // (the open plain: its own wide rows below)
          const p = cl === 1 ? 0.4 : cl === 2 ? 0.22 : 0.05;   // (a third fewer: the user, 23. 12. 2026)
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z) || naPl(x, z) || seaD(x, z) > -2 || inFort(x, z, 6)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (cl === 1) sp = hs < 0.3 ? 0 : hs < 0.85 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.7 ? 3 : hs < 0.85 ? 2 : 1;
          else sp = hs < 0.5 ? 0 : hs < 0.9 ? 1 : 2;
          const hgt = sp === 0 ? 9 + hq * 6 : sp === 1 ? 4 + hq * 2.5 : sp === 2 ? 5 + hq * 2 : 1.3 + hq * 1.6;
          const wid = sp === 0 ? hgt * 0.9 : sp === 1 ? hgt * (0.9 + hs * 0.2) : sp === 2 ? hgt * (1.3 + hs * 0.2) : hgt * 1.2;
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 3) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col);
        }
        // the olive groves of the open plain: rows 20 m apart, about 4 trees a hectare, up to 6 m high, no palms (the canopy height map, 1 m: 3-7 crowns a hectare)
        for (let zz = Math.ceil(za / 20) * 20; zz < za + Lt; zz += 20) for (let xx = Math.ceil(xa / 20) * 20; xx < xa + Lt; xx += 20) {
          if (crH(xx, zz, 24) > 0.16) continue;
          const x = xx + (crH(xx, zz, 22) - 0.5) * 2.4, z = zz + (crH(xx, zz, 23) - 0.5) * 2.4; if (nrDist(x, z) > NEAR || nrLC(x, z) !== 0) continue;
          const old = crH(x, z, 26) > 0.75, hq = crH(x, z, 25), hgt = old ? 4.2 + hq * 1.8 : 3.4 + hq * 2.2, wid = hgt * (old ? 1.35 : 1), nn = nrNear(x, z), cv = 0.86 + crH(x, z, 27) * 0.28;
          if ((nn.i >= 0 && nn.dd < 3 + wid * 0.3) || excluded(x, z) || naPl(x, z) || seaD(x, z) > -2 || inFort(x, z, 6)) continue;
          plant(old ? 2 : 1, x, z, hgt, wid, [cv * (0.95 + hq * 0.1), cv, cv * 0.98]);
        }
      }
      for (const [x, z] of LD.trees) {   // OSM's single trees (palms and olives in the town)
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z)) continue;
        const hgt = 10 + crH(x, z, 28) * 5; plant(0, x, z, hgt, hgt * 0.9, [0.95, 1, 0.95]);
      }
      for (const o of PLO) for (const [x, z, sp] of o.sadi || []) {   // the few olives, palms and bushes on the garden's and the park's grass
        const nn = nrNear(x, z), h = crH(x, z, 28); if ((nn.i >= 0 && nn.dd < (sp === 3 ? 1.5 : 3.5)) || excluded(x, z)) continue;
        const hgt = sp === 0 ? 9 + h * 4 : sp === 1 ? 4 + h * 2 : sp === 2 ? 5 + h : 1.3 + h; plant(sp, x, z, hgt, sp === 0 ? hgt * 0.9 : sp === 2 ? hgt * 1.35 : hgt, [0.95, 1, 0.95]);
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the walls of OSM by the road (within 30 m; the fences are left out): a whitewashed wall along each line ---- */
    for (const [k, fl] of LD.walls) {
      if (k > 2) continue;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if ((nn.i >= 0 && nn.dd < 0.8) || naSR(mx, mz) || naSR(ax, az) || naSR(bx, bz)) continue;
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = scen.get(mx, mz);
        if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, 1.6, 1.1, ang, vary([0.28, 0.4, 0.2], R, 0.08), [0.32, 0.44, 0.22], true);
        else box(g, mx, y - 0.4, mz, len + 0.2, k === 1 ? 1.8 : 1.5, 0.35, ang, vary([0.94, 0.92, 0.88], R, 0.04), [0.9, 0.88, 0.84], true);
      }
    }

    /* ---- the far land beyond the corridor (200 m cells): the olive groves and the plain, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 120, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15; return [lerp(0.78, 0.6, t) * k, lerp(0.7, 0.58, t) * k, lerp(0.52, 0.42, t) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); 
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      // (in 1 km pieces: one mesh was drawn whole every frame, ~85k vertices, the land behind the camera too; the pieces out of view are culled)
      const fc = new Chunks(1024), fg = new THREE.Group(); root.add(fg);
      for (let t = 0; t < gf.P.length; t += 9) { const g = fc.get((gf.P[t] + gf.P[t + 3] + gf.P[t + 6]) / 3, (gf.P[t + 2] + gf.P[t + 5] + gf.P[t + 8]) / 3);
        for (let k = t; k < t + 9; k++) { g.P.push(gf.P[k]); g.N.push(gf.N[k]); g.C.push(gf.C[k]); } }
      fc.addTo(fg, matV, false, true);
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the leaf litter under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.92, 0.82, 0.68], dirt = [0.96, 0.78, 0.6];
      const robZ = [-1, 1].map(side => [2, 3, 4].map(k => zanke(side, (i) => vergeRow(i, side)[k][0])));
      for (let c0 = 0; c0 < N - 1; c0 += RCR) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RCR, N - 1); i++) {
          const wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h], k) => { const p = Pt(i, side * o, h), z = k > 1 && robZ[si][k - 2][i]; return z ? [z[0], Math.max(z[1] - 0.08 * 2 ** (k - 2), nrGround(z[0], z[2]) + 0.06), z[2]] : p; }), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; if (k < 3) return vg; const gc = API.nrGCol(p[0], p[2]); return k === 3 ? [lerp(vg[0], gc[0], 0.5), lerp(vg[1], gc[1], 0.5), lerp(vg[2], gc[2], 0.5)] : gc; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        if (SR) SR.robovi(gv, c0, Math.min(c0 + RCR, N), API.nrGCol);
        addM(gv, gMat);
      }
      if (SR) {
        const sMat = aMat.clone(); for (const g of SR.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nStb = SR.predmeti((x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SR.stebricki;
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    const rob = World.ext.eljemRob ? World.ext.eljemRob({ scen, excluded: (x, z) => excluded(x, z) || naPl(x, z), root, matV, inFort: (x, z) => fortW(x, z) > 0 }) : null;   // (the roadside ground from the camera behind the car: js/world-realizem-bt4.js)
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, stone: nStone, fans: nFans, rocks: 0, rob, ploskve: nPlo };   // (read by the tests)
    if (SR) Object.assign(out.stats, { stranske: SR.n, stebricki: nStb });
    return out;
  }

  World.ext.eljem = (scene, tex, opts) => buildElJem(scene, tex, opts);
})();
