/* =========================================================================
   WORLD — Encarnación (theme 'encarnacion'): the red-earth gravel roads of San Antonio Ypecurú north of Encarnación in Itapúa, Paraguay
   (docs/proge/encarnacion.md). Its own builder (World.ext.encarnacion) in a file of its own, on World's shared corridor helpers (World.api:
   nrPrep's terrain from the track's dem and land cover) and the scenery data of js/data/encarnacion.js (OpenStreetMap, Copernicus DEM,
   ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them. The road is the red earth of
   Itapúa (the basalt's laterite, brick red, dusty when dry, its puddles red in the rain): two wheel tracks along the driving line, loose
   gravel thrown to the outside of the bends, a red shoulder, a shallow ditch and the low bank the grader leaves beside it (Core's barrier
   line), grass on its top and its cut face raw red. Beyond it the wire fences of the pastures on posts of eucalyptus wood, the gaps where a
   side road or a track goes off, the wooden pasture gate before the hairpin, the farmyard after it with its open shed and its water tank on a
   tower. The land: the green pastures with their red termite mounds, the lone pindó palms and tall tussocks; the soy fields in lots (red
   ploughed, young, full green, the winter wheat's stubble); the strips of native forest in the stream valleys and the eucalyptus planted in
   rows; low houses of brick or whitewash with tile or tin roofs and a veranda. Farther out only the terrain and the far land down to the
   Paraná. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable, ico, inPoly, lerp, nrDem,
    nrDist, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  // the lots of the farms (as js/data/encarnacion.js's land cover outside the corridor: a grid turned 0.35 rad, 260 x 190 m): what grows on each
  const LA = 0.35, LC = Math.cos(LA), LS = Math.sin(LA);
  const lotUV = (x, z) => [x * LC + z * LS, -x * LS + z * LC];
  const lotXZ = (a, b) => [a * LC - b * LS, a * LS + b * LC];
  const lotOf = (x, z) => { const [a, b] = lotUV(x, z); return [Math.floor(a / 260), Math.floor(b / 190)]; };
  // a crop lot's state: 0 ploughed red earth, 1 young soy (rows of green on the red), 2 the soy grown, 3 the winter wheat's stubble
  const cropState = (u, v) => { const h = crH(u, v, 611); return h < 0.24 ? 0 : h < 0.58 ? 1 : h < 0.88 ? 2 : 3; };
  // a forest lot planted with eucalyptus (in rows) rather than the native forest of the valleys
  const euLot = (u, v) => crH(u, v, 613) < 0.34;

  /* ---- the trees (unit height 1, instanced): 0 a eucalyptus (a tall pale trunk, a narrow open crown of grey-green), 1 a broad native tree
     of the forest strips (a dark round crown), 2 a pindó palm (a slim grey trunk, the feathery fronds arching), 3 a termite mound (red earth),
     4 a tussock of the pastures ---- */
  function enTreeGeo(kind) {
    const g = new GB(), R = rng(5910 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.026, 0.7, 6, [0.84, 0.8, 0.72], null, 0.014);
      const lf = [0.44, 0.52, 0.4], lfD = [0.36, 0.44, 0.34];   // (a light open crown high up: one tall lump and two hanging lower at the sides)
      ico(g, 0, 0.8, 0, 0.17, 1.5, lf, R, 0.3);
      for (let k = 0; k < 2; k++) { const a = k * 2.6 + R() * 0.8, d = 0.09 + R() * 0.05; nrLump(g, Math.cos(a) * d, 0.64 + R() * 0.2, Math.sin(a) * d, 0.1 + R() * 0.04, 1.3, k % 2 ? lf : lfD, R, 0.3); }
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.045, 0.42, 6, [0.4, 0.33, 0.27], null, 0.03);
      ico(g, 0, 0.64, 0, 0.42, 0.6, [0.22, 0.34, 0.13], R, 0.26);
      nrLump(g, 0.2, 0.72, 0.12, 0.26, 0.62, [0.26, 0.38, 0.15], R, 0.22); nrLump(g, -0.18, 0.7, -0.14, 0.24, 0.6, [0.2, 0.31, 0.12], R, 0.22);
    } else if (kind === 2) {
      cyl(g, 0, -0.02, 0, 0.03, 0.8, 7, [0.6, 0.6, 0.57], null, 0.024);
      cyl(g, 0, 0.72, 0, 0.034, 0.08, 7, [0.5, 0.46, 0.36], null, 0.03);   // (the old frond bases under the crown)
      const ty = 0.8, n = 13, fr = [0.34, 0.48, 0.2], frD = [0.26, 0.4, 0.16], up = [0, ty - 1, 0];
      for (let k = 0; k < n; k++) {   // (a frond: up and out from the crown, its tip drooping; leaflets as a wide flat blade either side of the rib)
        const a = k / n * TAU + R() * 0.25, el = 0.55 + (k % 3) * 0.25, L = 0.36 + R() * 0.06, c = k % 2 ? fr : frD;
        const dx = Math.cos(a), dz = Math.sin(a), w = 0.06;
        const p0 = [0, ty, 0], p1 = [dx * L * 0.5, ty + Math.sin(el) * L * 0.35, dz * L * 0.5], p2 = [dx * L, ty + Math.sin(el) * L * 0.1 - 0.08, dz * L];
        for (const [a0, a1, ww] of [[p0, p1, w], [p1, p2, w * 0.7]]) {
          const l0 = [a0[0] - dz * w * 0.4, a0[1], a0[2] + dx * w * 0.4], r0 = [a0[0] + dz * w * 0.4, a0[1], a0[2] - dx * w * 0.4];
          const l1 = [a1[0] - dz * ww, a1[1] - 0.01, a1[2] + dx * ww], r1 = [a1[0] + dz * ww, a1[1] - 0.01, a1[2] - dx * ww];
          g.triO(a0, l1, a1, c, up); g.triO(a0, a1, r1, c, up); g.triO(a0, l0, l1, c, up); g.triO(a0, r1, r0, c, up);
        }
      }
    } else if (kind === 3) {
      const rd = [0.68, 0.34, 0.22], rdD = [0.58, 0.29, 0.19];
      ico(g, 0, 0.32, 0, 0.5, 0.75, rd, R, 0.22);
      nrLump(g, 0.06, 0.62, -0.04, 0.3, 1.1, rdD, R, 0.25);
    } else {
      ico(g, 0, 0.4, 0, 0.5, 0.85, [0.62, 0.6, 0.34], R, 0.34);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function enGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): pale, with blades of grass and specks of the red earth
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(5921), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(5922, 32), n2 = valueNoise2(5923, 7), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 226 * k); d[o + 1] = Math.min(255, 220 * k); d[o + 2] = Math.min(255, 200 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1100; k++) { const px = r() * S, py = r() * S, g = 170 + r() * 60; x.strokeStyle = `rgba(${g - 30},${g},${g - 70},0.32)`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - 2 - r() * 4); x.stroke(); }
    for (let k = 0; k < 420; k++) { const px = r() * S, py = r() * S; x.fillStyle = `rgba(${170 + r() * 40},${70 + r() * 25},${44},0.3)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildEncarnacion(scene, tex, opts) {
    const R = rng(5910), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = EN_DATA;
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
    /* the inside of a tight bend: a strip wider than the bend's radius would fold back over the road, so there everything drawn beside the road ends on
       the line half way to the bend's other arm: lim = how far out from the road's middle that line is (99 = no other arm within reach), limJ = the
       other arm's sample there; both arms meet on it at their mean height (armY, tilt). Only what is drawn: the driving is Core's */
    const REACH = 4.6, barAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    const lim = [new Float32Array(N).fill(99), new Float32Array(N).fill(99)], limJ = [new Int32Array(N).fill(-1), new Int32Array(N).fill(-1)];
    {
      const HW = Math.round(300 / ds), near = (i, o) => { const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; let m = 1e18, mj = i; for (let j = Math.max(0, i - HW); j <= Math.min(iE, i + HW); j++) { const q = (T.px[j] - x) ** 2 + (T.pz[j] - z) ** 2; if (q < m) { m = q; mj = j; } } return [Math.sqrt(m), mj]; };
      for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, far = barAt(i, side) + REACH, own = (o) => near(i, side * o)[0] > o - 0.12; if (own(far)) continue;
        let a = 0.5, b = far; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (own(m)) a = m; else b = m; }
        lim[si][i] = a; limJ[si][i] = near(i, side * b)[1];
      }
    }
    const limAt = (i, side) => lim[side > 0 ? 1 : 0][i], armY = (i, side) => { const j = limJ[side > 0 ? 1 : 0][i]; return j < 0 ? 0 : (T.hy[j] - T.hy[i]) / 2; };
    const tilt = (i, o) => { const side = o < 0 ? -1 : 1, l = limAt(i, side); return l >= 99 ? 0 : armY(i, side) * sstep(l - 1.5, l, Math.abs(o)); };
    const cutO = (i, o) => clamp(o, -limAt(i, -1), limAt(i, 1)), Pr = (i, o, y) => { const c = cutO(i, o); return Pt(i, c, y + tilt(i, c)); };   // (a point of the road's own strip)
    const cutRow = (i, side, v) => {   // a verge's profile [[offset, height, ...]] cut on that line; where the arms part it goes over into the uncut one
      const l = limAt(i, side); if (l >= 99) return v;
      const far = barAt(i, side) + REACH, m = armY(i, side) - 0.03, q = side * l, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i] + 0.05;
      const h = lerp(l > T.wAt(i) + 1 ? Math.max(m, g) : m, v[v.length - 1][1], sstep(far - 2.4, far, l));
      return v.map(([o, y, ...c]) => (o < l ? [o, y + tilt(i, side * o), ...c] : [l, h, ...c]));
    };
    const W1 = [1, 1, 1];
    const eh = new Map(), EHC = 32;   // (what keeps the trees off: the houses, the gate, the farmyard, the start; hashed circles)
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const MK = LD.marks, YARD = []; for (let k = 0; k < MK.farmyard.length; k += 2) YARD.push([MK.farmyard[k], MK.farmyard[k + 1]]);
    const inYard = (x, z) => inPoly(YARD, x, z);

    /* ---- the ground's colours: the pastures green (paler where grazed short, the red showing on the cattle's paths), the lots of the crop
       fields as they stand, the forest's canopy dark, the farmyards bare red, the red of the erosion on the steep banks, the red dust by the
       road ---- */
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), cr = nrLCf(x, z, 2), fy = Math.max(nrLCf(x, z, 3), inYard(x, z) ? 1 : 0);
      let r = 0.5 + (m - 0.5) * 0.1, g = 0.6 + (m - 0.5) * 0.1 + (q - 0.5) * 0.06, b = 0.27 + (q - 0.5) * 0.05;   // (the pasture)
      const pale = sstep(0.55, 0.85, P.n2(x, z)) * 0.45; r = lerp(r, 0.66, pale); g = lerp(g, 0.66, pale); b = lerp(b, 0.36, pale);
      const bare = sstep(0.66, 0.88, P.n7(x, z)) * 0.5; r = lerp(r, 0.7, bare); g = lerp(g, 0.4, bare); b = lerp(b, 0.26, bare);
      if (cr > 0.02) {   // (the crop lot here)
        const [u, v] = lotOf(x, z), st = cropState(u, v), k = 0.94 + crH(u, v, 612) * 0.1;
        const c = st === 0 ? [0.66, 0.32, 0.2] : st === 1 ? [lerp(0.6, 0.42, q), lerp(0.36, 0.5, q), 0.2] : st === 2 ? [0.32, 0.5, 0.18] : [0.8, 0.68, 0.42];
        r = lerp(r, c[0] * k, cr); g = lerp(g, c[1] * k, cr); b = lerp(b, c[2] * k, cr);
      }
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.2 + m * 0.05, can * 0.85); g = lerp(g, 0.32 + m * 0.05, can * 0.85); b = lerp(b, 0.13, can * 0.85);
      r = lerp(r, 0.4, cv * 0.75); g = lerp(g, 0.4, cv * 0.75); b = lerp(b, 0.22, cv * 0.75);   // (the shade under the crowns, the leaf litter)
      r = lerp(r, 0.68, fy * 0.8); g = lerp(g, 0.38, fy * 0.8); b = lerp(b, 0.25, fy * 0.8);   // (the farmyard's bare red)
      const rk = sstep(0.9, 0.72, ny) * 0.85; r = lerp(r, 0.7, rk); g = lerp(g, 0.34, rk); b = lerp(b, 0.22, rk);
      if (dd < 5) { const t = sstep(5, 0.5, dd) * 0.85; r = lerp(r, 0.72, t); g = lerp(g, 0.4, t); b = lerp(b, 0.27, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(enGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- where the bank opens: the side roads and the tracks (js/data/encarnacion.js side), the pasture gate ---- */
    const gap = [new Uint8Array(N), new Uint8Array(N)];   // [left, right]: 1 where the bank and the fence open
    const openAt = (s, side, half) => { const si = side > 0 ? 1 : 0; for (let i = Math.max(0, T.idx(s - half)); i <= Math.min(iE, T.idx(s + half)); i++) gap[si][i] = 1; };
    for (const [s, side, kind] of LD.side) openAt(s, side, kind ? 9 : 6);
    const GT = MK.gate, gN = nrNear(GT[1], GT[2]), gI = T.idx(GT[0]), gSide = ((GT[1] - T.px[gI]) * T.nx[gI] + (GT[2] - T.pz[gI]) * T.nz[gI]) > 0 ? 1 : -1;
    openAt(GT[0], gSide, 5);

    /* ---- the road: the red earth's gravel (tex.makadam tinted to the laterite), two wheel tracks along the driving line, the crown and the
       edges with loose gravel, more of it thrown to the outside of the bends; white lines across it at the start and the finish ---- */
    const rMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 4, specular: 0x140d0a, vertexColors: true });
    out.roadMat = rMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 60, grav = [1.26, 0.72, 0.55];
    const colsG = (i) => { const w = T.wAt(i), rl = clamp(T.rl[i], -w + 1.9, w - 1.9); return [-w, -w + 0.45, rl - 1.6, rl - 1.15, rl - 0.65, rl - 0.2, rl + 0.2, rl + 0.65, rl + 1.15, rl + 1.6, w - 0.45, w]; };
    const shadeG = (i, o) => { const w = T.wAt(i), a = Math.abs(o - T.rl[i]), trk = sstep(0.42, 0.68, a) * sstep(1.4, 1.12, a), ao = Math.abs(o);
      let k = 1.0 - 0.22 * trk + 0.05 * sstep(0.45, 0.18, a);
      const outer = Math.sign(o) === -Math.sign(T.k[i]) ? sstep(1 / 400, 1 / 40, Math.abs(T.k[i])) : 0;
      k += (0.06 + 0.09 * outer) * sstep(w - 1.2 - 1.2 * outer, w - 0.3, ao) * (1 - trk);
      k *= 0.93 + 0.14 * P.n2(T.px[i] * 0.7 + 50, T.pz[i] * 0.7);
      return [grav[0] * k, grav[1] * k, grav[2] * k]; };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gg = new GB(true), tileG = 7;
      for (let i = c0; i < Math.min(c0 + RC, N - 1); i++) {
        const j = i + 1, v0 = i * ds / tileG, v1 = j * ds / tileG, oi = colsG(i), oj = colsG(j), wi = T.wAt(i), wj = T.wAt(j);
        for (let c = 0; c < oi.length - 1; c++) { const a0 = cutO(i, oi[c]), a1 = cutO(i, oi[c + 1]), b0 = cutO(j, oj[c]), b1 = cutO(j, oj[c + 1]);
          gg.quadUp(Pr(i, a0, 0.02), Pr(i, a1, 0.02), Pr(j, b1, 0.02), Pr(j, b0, 0.02), [shadeG(i, a0), shadeG(i, a1), shadeG(j, b1), shadeG(j, b0)], [[(a0 + wi) / tileG, v0], [(a1 + wi) / tileG, v0], [(b1 + wj) / tileG, v1], [(b0 + wj) / tileG, v1]]); }
      }
      addM(gg, rMat);
    }
    {
      const gw = new GB(), wht = [0.95, 0.94, 0.9];
      for (const s0 of [sStart, sFin]) { const w = T.wAt(T.idx(s0)) - 0.1, a = atSf(s0 - 0.4, -w), b = atSf(s0 - 0.4, w), c = atSf(s0 + 0.4, w), d = atSf(s0 + 0.4, -w), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      addM(gw, lMat);
    }

    /* ---- the verge on each side, one profile out from the road's edge: the red shoulder, the shallow ditch, the low bank the grader leaves
       (Core's barrier line: its inner face the raw red cut, grass on its top), then down or up onto the ground; flat where a side road or a
       track goes off ---- */
    const RED = [0.74, 0.4, 0.27], REDc = [0.66, 0.33, 0.22], DIT = [0.5, 0.5, 0.26], TOPg = [0.5, 0.56, 0.28];
    const gAt = (i, o) => nrGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i];
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], open = gap[side > 0 ? 1 : 0][i], bh = 0.42 + crH(i >> 4, side, 77) * 0.3;
      const gO = (o) => gAt(i, side * o), shoulder = Math.min(w + 0.7, bar - 0.6), ditch = Math.max(shoulder + 0.3, bar - 0.4), far = bar + REACH, room = sstep(bar + 0.2, bar + 2.6, limAt(i, side));   // (room: the bank and its ditch run out where the bend's other arm leaves no place for them)
      if (open) return cutRow(i, side, [[w, 0, RED], [shoulder, -0.04, RED], [ditch, Math.max(-0.08, gO(ditch) * 0.5 - 0.06), RED], [bar + 0.2, Math.max(-0.06, gO(bar + 0.2) * 0.7), RED], [bar + 1.0, gO(bar + 1.0) * 0.85 + 0.02, REDc], [bar + 2.4, gO(bar + 2.4) + 0.03, null], [far, gO(far) + 0.03, null]]);
      const top = lerp(-0.05, Math.max(bh, gO(bar + 0.9) + 0.25), room);
      return cutRow(i, side, [[w, 0, RED], [shoulder, -0.05, RED], [ditch, lerp(-0.1, -0.36, room), DIT], [bar + 0.15, top - 0.08, REDc], [bar + 0.9, top, TOPg], [bar + 2.4, Math.min(top - 0.25, Math.max(gO(bar + 2.4) + 0.03, -0.6)), null], [far, gO(far) + 0.03, null]]);
    };
    {
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) for (const side of [-1, 1]) {
          const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), tone = 0.94 + crH(i >> 3, side, 79) * 0.1;
          const cols = vr.map(([, , c], k) => c ? c.map(v => v * tone) : (() => { const gc = API.nrGCol(pts[k][0], pts[k][2]); return k === 5 ? [lerp(TOPg[0], gc[0], 0.6), lerp(TOPg[1], gc[1], 0.6), lerp(TOPg[2], gc[2], 0.6)] : gc; })());
          const ord = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
          const rv = gv.row(ord.p, ord.c, ord.p.map(p => [p[0] / 14, -p[2] / 14]));
          if (pv[si] >= 0) gv.link(pv[si], rv, 0, 6); pv[si] = rv;
        }
        addM(gv, gMat);   // (the ground's own material: the rain darkens both, Render's dyn.wet)
      }
    }
    const scen = new Chunks(128);
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (across the road at each end: a pole on two trestles, Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir, w = Math.max(T.bl[i], T.br[i]);
      for (const sd of [-1, 0, 1]) { const bx = eX + T.nx[i] * w * 0.8 * sd, bz = eZ + T.nz[i] * w * 0.8 * sd; box(scen.get(bx, bz), bx, T.hy[i], bz, 0.12, 1.0, 1.2, T.hd[i], [0.56, 0.46, 0.36]); }
      box(scen.get(eX, eZ), eX, T.hy[i] + 0.9, eZ, 0.16, 0.16, w * 2, T.hd[i], [0.92, 0.9, 0.86], [0.8, 0.2, 0.16]);
    }

    /* ---- the wire fences of the pastures and the fields, on posts of eucalyptus wood every 4 m beyond the bank (not where the forest comes
       to the road, nor at the gaps, nor where the ground falls away or rises steeply) ---- */
    let nPosts = 0;
    {
      const wMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), POST = [0.5, 0.42, 0.34], POSTt = [0.42, 0.36, 0.3], WIRE = [0.52, 0.5, 0.48];
      const gw = new GB(), HT = [0.45, 0.8, 1.15];
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0; let prev = null;
        for (let d = 70; d < dFin + 40; d += 4) {
          const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 3.6), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = nrGround(x, z), cl = nrLC(x, z);
          const ok = !gap[si][i] && limAt(i, side) > bar + 3.7 && (cl === 0 || cl === 2) && Math.abs(y - T.hy[i]) < 2.6 && !inYard(x, z) && !excluded(x, z);
          if (!ok) { prev = null; continue; }
          box(scen.get(x, z), x, y - 0.1, z, 0.13, 1.4, 0.13, T.hd[i] + crH(d, side, 81) * 0.3, vary(POST, R, 0.06), POSTt); nPosts++;
          if (prev && Math.hypot(x - prev[0], z - prev[2]) < 6) for (const h of HT) {
            const a = [prev[0], prev[1] + h, prev[2]], b = [x, y + h, z], a2 = [a[0], a[1] + 0.025, a[2]], b2 = [b[0], b[1] + 0.025, b[2]];
            gw.tri(a, b, b2, WIRE, WIRE, WIRE); gw.tri(a, b2, a2, WIRE, WIRE, WIRE);
          }
          prev = [x, y, z];
        }
      }
      addM(gw, wMat);
    }

    /* ---- the side roads and the tracks: the red earth for ~40 m out from the road (a track's two wheel ruts, the grass between) ---- */
    {
      const gs = new GB(true), GR = [0.5, 0.56, 0.28];
      for (const [, , kind, fl] of LD.side) {
        const pts = []; for (let k = 0; k < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]);
        const P2 = []; let acc = 0;   // (resampled every 2 m from where it leaves the road's edge, to 40 m)
        for (let k = 0; k + 1 < pts.length && acc < 44; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], l = Math.hypot(bx - ax, bz - az); for (let t = 0; t < l && acc < 44; t += 2, acc += 2) { const x = ax + (bx - ax) * t / l, z = az + (bz - az) * t / l; if (nrDist(x, z) > T.wAt(nrNear(x, z).i >= 0 ? nrNear(x, z).i : 0) - 0.3) P2.push([x, z]); } }
        if (P2.length < 3) continue;
        const prof = kind ? [[-2.2, RED], [-1.4, RED], [0, RED], [1.4, RED], [2.2, RED]] : [[-1.5, GR], [-1.05, RED], [-0.55, RED], [0, GR], [0.55, RED], [1.05, RED], [1.5, GR]];
        let pr = null;
        for (let k = 0; k < P2.length; k++) {
          const [x, z] = P2[k], [x1, z1] = P2[Math.min(k + 1, P2.length - 1)], [x0, z0] = P2[Math.max(k - 1, 0)], l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l, nz = (x1 - x0) / l;
          const fade = sstep(P2.length - 1, P2.length - 4, k);
          const row = prof.map(([o, c]) => { const px = x + nx * o, pz = z + nz * o; return [[px, nrGround(px, pz) + 0.05, pz], fade < 1 ? c.map((v, q) => lerp(API.nrGCol(px, pz)[q], v, fade)) : c]; });
          if (pr) for (let c = 0; c < row.length - 1; c++) gs.quadUp(pr[c][0], row[c][0], row[c + 1][0], pr[c + 1][0], [pr[c][1], row[c][1], row[c + 1][1], pr[c + 1][1]], [[pr[c][0][0] / 7, pr[c][0][2] / 7], [row[c][0][0] / 7, row[c][0][2] / 7], [row[c + 1][0][0] / 7, row[c + 1][0][2] / 7], [pr[c + 1][0][0] / 7, pr[c + 1][0][2] / 7]]);
          pr = row;
        }
      }
      const m = addM(gs, rMat); if (m) m.material = new THREE.MeshLambertMaterial({ map: tex.makadam, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    }

    /* ---- where the houses stand: the drawn road with its barriers, bank and fence is wider than the real lane, so OSM's houses at its edge would
       stand in the bank: such a house is moved straight away from the road, as it is turned, until its eaves and its veranda are behind the bank and
       the wire fence (HOUSE_OUT m past the barrier) and it stands on no other house and no side road. The road, the verge, the bank and the fence
       stay where they are; only what is drawn moves (the houses are no obstacles in Core) ---- */
    const WALL = [[0.92, 0.88, 0.78], [0.9, 0.76, 0.72], [0.76, 0.84, 0.86], [0.93, 0.86, 0.62], [0.86, 0.88, 0.8]], BRICK = [0.72, 0.4, 0.28], TILE = [0.68, 0.32, 0.2], TIN = [0.68, 0.7, 0.72], PLANK = [0.54, 0.42, 0.32];
    const HOUSE_OUT = 4.2, HOMES = LD.bld.map((b) => {   // (the looks hashed from OSM's own place, so a moved house stays the same house)
      const [x, z, len, wid, , h0] = b, hr = rng((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663) ^ 5931), st = hr();
      const shed = st > 0.84 || len * wid < 16, brick = !shed && st < 0.42, hw = (h0 > 0 ? clamp(h0, 2.4, 6) : 2.6 + hr() * 0.5) + 0.15;
      const wc = shed ? PLANK : brick ? BRICK : WALL[Math.floor(hr() * WALL.length)], rc = shed || (!brick && hr() < 0.7) ? TIN : TILE;
      const wv = vary(wc, hr, 0.04), rv = vary(rc, hr, 0.05), sd = hr() < 0.5 ? -1 : 1;
      return { b, x, z, hr, shed, hw, wc, rc, wv, rv, sd };
    });
    {
      const SR = 1.6 + ds / 2;
      const rect = (h, x, z) => {   // the footprint with the eaves and the veranda: [x, z, half length, half width, angle]
        const [, , len, wid, ang] = h.b, vd = !h.shed && len > 7 ? 2.1 : 0, v = h.sd * vd / 2; return [x - v * Math.sin(ang), z + v * Math.cos(ang), len / 2 + 0.25, wid / 2 + 0.35 + vd / 2, ang];
      };
      const edge = (r) => { const [, , hu, hv, ang] = r, c = Math.cos(ang), s = Math.sin(ang), p = []; for (const [u0, v0, u1, v1] of [[-hu, -hv, hu, -hv], [hu, -hv, hu, hv], [hu, hv, -hu, hv], [-hu, hv, -hu, -hv]]) { const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / 1.2); for (let k = 0; k < n; k++) { const u = u0 + (u1 - u0) * k / n, v = v0 + (v1 - v0) * k / n; p.push([c * u - s * v, s * u + c * v]); } } return p; };
      const onRoad = (r) => {   // how deep the footprint r reaches into the road's strip (up to HOUSE_OUT past the barrier), and the way out
        const f = edge(r), R0 = Math.hypot(r[2], r[3]) + 22; let q = 0, qx = 0, qz = 0;
        for (let i = 0; i < N; i++) {
          const ax = r[0] - T.px[i], az = r[1] - T.pz[i]; if (ax * ax + az * az > R0 * R0) continue;
          const side = ax * T.nx[i] + az * T.nz[i] < 0 ? -1 : 1, rc = Math.min(barAt(i, side) + HOUSE_OUT, limAt(i, side));
          for (const [u, v] of f) { const dx = ax + u, dz = az + v; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > SR) continue; const d = rc - (dx * T.nx[i] + dz * T.nz[i]) * side; if (d > q) { q = d; qx = T.nx[i] * side; qz = T.nz[i] * side; } }
        }
        return [q, qx, qz];
      };
      const hits = (a, b, m) => {   // two rectangles with m metres between them (separating axes)
        const dx = b[0] - a[0], dz = b[1] - a[1]; if (dx * dx + dz * dz > (Math.hypot(a[2], a[3]) + Math.hypot(b[2], b[3]) + m) ** 2) return false;
        for (const t of [a[4], a[4] + Math.PI / 2, b[4], b[4] + Math.PI / 2]) { const c = Math.cos(t), s = Math.sin(t), ex = (q) => q[2] * Math.abs(Math.cos(q[4] - t)) + q[3] * Math.abs(Math.sin(q[4] - t)); if (Math.abs(dx * c + dz * s) > ex(a) + ex(b) + m) return false; }
        return true;
      };
      const ways = []; for (const [, , , fl] of LD.side) for (let k = 0; k + 3 < fl.length; k += 2) { const dx = fl[k + 2] - fl[k], dz = fl[k + 3] - fl[k + 1]; ways.push([(fl[k] + fl[k + 2]) / 2, (fl[k + 1] + fl[k + 3]) / 2, Math.hypot(dx, dz) / 2, 2.2, Math.atan2(dz, dx)]); }
      const stand = [], free = (r) => !stand.some(o => hits(r, o, 0.6)) && !ways.some(o => hits(r, o, 0.3));
      const clear = (h, x, z) => { for (let k = 0; k < 16; k++) { const [q, qx, qz] = onRoad(rect(h, x, z)); if (q <= 0) return [x, z]; x += qx * (q + 0.05); z += qz * (q + 0.05); } return null; };
      for (const h of HOMES) { [h.q, h.qx, h.qz] = onRoad(rect(h, h.x, h.z)); if (h.q <= 0) stand.push(rect(h, h.x, h.z)); }
      const TRY = []; for (let a = 0; a <= 16; a += 2) for (let t = 0; t <= 12; t += 3) for (const e of t ? [t, -t] : [0]) TRY.push([a, e]); TRY.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
      let moved = 0, stuck = 0;
      for (const h of HOMES.filter(o => o.q > 0).sort((a, b) => a.q - b.q)) {
        let to = null; for (const [a, t] of TRY) { const c = clear(h, h.x + h.qx * a - h.qz * t, h.z + h.qz * a + h.qx * t); if (c && free(rect(h, c[0], c[1]))) { to = c; break; } }
        if (to) { h.x = to[0]; h.z = to[1]; moved++; } else stuck++;
        stand.push(rect(h, h.x, h.z));
      }
      out.houses = { all: HOMES.length, moved, stuck, at: HOMES.map(h => ({ r: rect(h, h.x, h.z), from: [h.b[0], h.b[1]], d: Math.hypot(h.x - h.b[0], h.z - h.b[1]) })) };   // (read by the checks)
    }

    /* ---- the houses (OSM, within 60 m): low, of the red brick bare or whitewashed in pale colours, a roof of tiles or of tin, the longer ones
       with a veranda on posts along one side; the sheds of planks ---- */
    let nBld = 0;
    {
      for (const { b: [, , len, wid, ang], x, z, hr, shed, hw, wv, rc, rv, wc, sd } of HOMES) {
        const c = Math.cos(ang), s = Math.sin(ang), g = scen.get(x, z);
        let y = Infinity; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + a * len / 2 * c - b * wid / 2 * s, z + a * len / 2 * s + b * wid / 2 * c));
        y -= 0.15;
        box(g, x, y, z, len, hw, wid, ang, wv);
        gable(g, x, y + hw, z, len + 0.5, wid + 0.7, rc === TILE ? Math.min(2.2, wid * 0.32) : Math.min(1.2, wid * 0.18), ang, rv, wc);
        const P_ = (lx, lz) => [x + lx * c - lz * s, z + lx * s + lz * c];
        if (!shed) {   // (a door and two windows on the long side to the yard; a veranda on the longer houses)
          const DOOR = [0.42, 0.3, 0.22], WIN = [0.36, 0.42, 0.46];
          const dp = P_((hr() - 0.5) * len * 0.3, sd * (wid / 2 + 0.03)); box(g, dp[0], y + 0.15, dp[1], 0.95, 2.05, 0.08, ang, DOOR);
          for (const f of [-0.32, 0.32]) { const wp = P_(f * len, sd * (wid / 2 + 0.03)); box(g, wp[0], y + 1.05, wp[1], 1.1, 1.0, 0.08, ang, WIN, [0.86, 0.86, 0.84]); }
          if (len > 7) {
            const vd = 2.2, vp = P_(0, sd * (wid / 2 + vd / 2 + 0.2)); box(g, vp[0], y + hw - 0.12, vp[1], len, 0.12, vd, ang, vary(rc, hr, 0.05));
            box(g, vp[0], y, vp[1], len, 0.15, vd, ang, [0.7, 0.62, 0.56]);   // (its floor of brick tiles)
            for (let k = 0; k <= Math.max(2, Math.round(len / 3)); k++) { const f = -0.47 + 0.94 * k / Math.max(2, Math.round(len / 3)), pp = P_(f * len, sd * (wid / 2 + vd + 0.05)); box(g, pp[0], y, pp[1], 0.14, hw, 0.14, ang, [0.62, 0.52, 0.42]); }
          }
        }
        exclPush(x, z, Math.hypot(len, wid) / 2 + 3); nBld++;
      }
    }

    /* ---- the pasture gate before the hairpin (OSM barrier=gate): two stout posts, the wooden gate of five bars and its brace, shut ---- */
    {
      const [, gx, gz] = GT, gy = nrGround(gx, gz), a = T.hd[gI], tx = T.tx[gI], tz = T.tz[gI], g = scen.get(gx, gz), WOOD = [0.58, 0.48, 0.38], WOODd = [0.46, 0.38, 0.3];
      const half = 2.1; for (const sd of [-1, 1]) cyl(g, gx + tx * half * sd, gy - 0.3, gz + tz * half * sd, 0.13, 2.1, 7, WOODd, [0.4, 0.34, 0.28]);
      for (let k = 0; k < 5; k++) box(g, gx, gy + 0.3 + k * 0.28, gz, 0.08, 0.1, half * 2 - 0.3, a, WOOD);
      for (const sd of [-1, 1]) box(g, gx + tx * (half - 0.35) * sd, gy + 0.25, gz + tz * (half - 0.35) * sd, 0.1, 1.3, 0.1, a, WOOD);
      { const n = 12; for (let k = 0; k < n; k++) { const f = -0.9 + 1.8 * k / (n - 1), bx = gx + tx * half * f * 0.9, bz = gz + tz * half * f * 0.9; box(g, bx, gy + 0.32 + (f + 0.9) / 1.8 * 1.0, bz, 0.07, 0.12, 0.38, a, WOODd); } }   // (the brace across, corner to corner)
      exclPush(gx, gz, 6);
      out.marks = { 'Pašniška vrata': [gx, gz] };
    }

    /* ---- the farmyard after the hairpin (OSM landuse=farmyard): the bare red yard, the open shed of the tractors and the hay (a tin roof on
       posts), the water tank up on its tower of steel, a heap of eucalyptus logs ---- */
    {
      let cx = 0, cz = 0; for (const [x, z] of YARD) { cx += x / YARD.length; cz += z / YARD.length; }
      const free = (x, z, r) => !HOMES.some(h => Math.hypot(h.x - x, h.z - z) < r + Math.hypot(h.b[2], h.b[3]) / 2);
      const spots = []; for (let k = 0; k < 40 && spots.length < 2; k++) { const a = k * 2.4, d = 4 + k * 0.6, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (inYard(x, z) && free(x, z, 6) && spots.every(p => Math.hypot(p[0] - x, p[1] - z) > 13)) spots.push([x, z]); }
      const [sx, sz] = spots[0] || [cx, cz], sy = nrGround(sx, sz) - 0.1, a = Math.atan2(YARD[1][1] - YARD[0][1], YARD[1][0] - YARD[0][0]), g = scen.get(sx, sz), c = Math.cos(a), s = Math.sin(a);
      for (const lx of [-5, -1.7, 1.7, 5]) for (const lz of [-3.3, 3.3]) box(g, sx + lx * c - lz * s, sy, sz + lx * s + lz * c, 0.18, 3.9, 0.18, a, [0.6, 0.52, 0.44]);
      gable(g, sx, sy + 3.9, sz, 11, 7.4, 1.1, a, [0.7, 0.71, 0.73], [0.6, 0.52, 0.44]);
      box(g, sx + 2 * c, sy, sz + 2 * s, 3.4, 1.6, 2.2, a, [0.86, 0.78, 0.5], [0.9, 0.82, 0.54]);   // (hay under it)
      exclPush(sx, sz, 9);
      const [tx_, tz_] = spots[1] || [cx + 9, cz + 9], ty = nrGround(tx_, tz_) - 0.1, g2 = scen.get(tx_, tz_), ST = [0.6, 0.62, 0.64];
      for (const [lx, lz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g2, tx_ + lx * 0.9, ty, tz_ + lz * 0.9, 0.14, 6.2, 0.14, 0, ST);
      for (const hy of [2.2, 4.3]) for (const [lx, lz, sx2, sz2] of [[0, -0.9, 1.9, 0.08], [0, 0.9, 1.9, 0.08], [-0.9, 0, 0.08, 1.9], [0.9, 0, 0.08, 1.9]]) box(g2, tx_ + lx, ty + hy, tz_ + lz, sx2, 0.08, sz2, 0, ST);
      box(g2, tx_, ty + 6.1, tz_, 2.4, 0.14, 2.4, 0, ST);
      cyl(g2, tx_, ty + 6.24, tz_, 1.1, 1.9, 12, [0.88, 0.9, 0.9], [0.8, 0.82, 0.82]);
      exclPush(tx_, tz_, 4);
      for (let k = 0; k < 9; k++) { const lx = (k % 3 - 1) * 0.34, ly = Math.floor(k / 3) * 0.3, px = cx - 6 * s + lx * s, pz = cz + 6 * c - lx * c, py = nrGround(px, pz); if (!inYard(px, pz) || !free(px, pz, 2)) break; cyl(scen.get(px, pz), px, py + ly + 0.15, pz, 0.16, 0.01, 6, [0.72, 0.62, 0.46]); box(scen.get(px, pz), px, py + ly, pz, 3.6, 0.3, 0.3, a, [0.68, 0.6, 0.48]); }
      out.marks['Kmetija'] = [cx, cz];
    }

    /* ---- the start and the finish: a plain banner (no words) on two poles of eucalyptus over the road; few spectators (fewFans): at the
       start, on the inside of the hairpin, at the finish ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], span = Math.max(T.bl[i], T.br[i]) + 0.8, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) { const px = x + nx * span * sd, pz = z + nz * span * sd; cyl(scen.get(px, pz), px, nrGround(px, pz) - 0.4, pz, 0.15, 7.2, 7, [0.72, 0.68, 0.6]); }
      const g = scen.get(x, z); box(g, x, gy + 5.6, z, 0.12, 1.1, span * 2 - 0.4, h, [0.94, 0.92, 0.86]);
      box(g, x, gy + 5.45, z, 0.14, 0.2, span * 2 - 0.2, h, [0.82, 0.18, 0.14]); box(g, x, gy + 6.7, z, 0.14, 0.2, span * 2 - 0.2, h, [0.16, 0.3, 0.62]);   // (red and blue bands, the country's colours)
      exclPush(x, z, span + 4);
    }
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.6 });
    let nFans = 0;
    {
      const hp = dS(4360), runs = [[-60, 40, 1, 0.3], [hp - 30, hp + 20, 1, 0.3], [dFin - 60, dFin + 15, 1, 0.3]];
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 25) {
        if (side < 0 && a === hp - 30) continue;   // (the hairpin goes left: the people on its inside, out of the cars' line)
        const s1 = Math.min(b, s0 + 25); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 2.0, excluded });
      }
    }

    /* ---- the trees, within 60 m of the road only: the forest strips' broad trees and palms, the eucalyptus planted in rows (its lots), the
       lone pindó palms and trees of the pastures, the termite mounds and the tussocks; the ground under the crowns turns darker (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.06 + instanceMatrix[3].z * 0.045;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.02;\ntransformed.x += wK * sin( uWind * 1.0 + wPh );\ntransformed.z += wK * 0.7 * sin( uWind * 0.77 + wPh * 1.6 );');
    };
    tMat.customProgramCacheKey = () => 'enTreeWind';
    const TK = [0, 1, 2, 3, 4].map(k => new IChunks(enTreeGeo(k), tMat, 256));
    let nTrees = 0, nEu = 0;
    const NEAR = 60, maxT = Math.round(26000 * (opts.density || 1));
    const plant = (sp, x, z, hgt, wid, c) => {
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp >= 3) TK[sp].add(x, y - (sp === 3 ? 0.12 : 0.22) * hgt, z, rot, wid, hgt, c);
      else { TK[sp].add(x, y, z, rot, wid, hgt, c); nrShade(x, z, wid * (sp === 0 ? 0.2 : sp === 2 ? 0.3 : 0.42), 1); }
      nTrees++; };
    const room = (x, z, need) => { const nn = nrNear(x, z); return !(nn.i >= 0 && nn.dd < need) && !excluded(x, z) && !inYard(x, z); };
    const Lt = NRC * 32;
    // the eucalyptus lots: rows 4 m apart, a tree every 3 m along them (the lot's own grid), a few missing
    for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
      if (!G.on[tj * G.ntx + ti]) continue;
      const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt, cs = [[xa, za], [xa + Lt, za], [xa, za + Lt], [xa + Lt, za + Lt]].map(([x, z]) => lotUV(x, z));
      const a0 = Math.floor(Math.min(...cs.map(q => q[0])) / 3) * 3, a1 = Math.max(...cs.map(q => q[0])), b0 = Math.floor(Math.min(...cs.map(q => q[1])) / 4) * 4, b1 = Math.max(...cs.map(q => q[1]));
      for (let b = b0; b <= b1; b += 4) for (let a = a0; a <= a1; a += 3) {
        const [x, z] = lotXZ(a + 1.5, b + 2); if (x < xa || x >= xa + Lt || z < za || z >= za + Lt) continue;
        if (nrDist(x, z) > NEAR || nrLC(x, z) !== 1) continue;
        const [u, v] = lotOf(x, z); if (!euLot(u, v) || crH(x, z, 31) < 0.08 || !room(x, z, 5)) continue;
        const age = 0.55 + crH(u, v, 614) * 0.45, hq = crH(x, z, 32), hgt = (14 + hq * 6) * age + 4, cv = 0.9 + crH(x, z, 33) * 0.2;
        plant(0, x, z, hgt, hgt * 0.42, [cv, cv, cv * 0.98]); nEu++;
      }
    }
    for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
      if (!G.on[tj * G.ntx + ti]) continue;
      const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
      for (let zz = za; zz < za + Lt; zz += 6) for (let xx = xa; xx < xa + Lt; xx += 6) {
        const x = xx + (crH(xx, zz, 22) - 0.5) * 5.2, z = zz + (crH(xx, zz, 23) - 0.5) * 5.2;
        if (nrDist(x, z) > NEAR) continue;
        const cl = nrLC(x, z), h1 = crH(x, z, 24), hs = crH(x, z, 26), hq = crH(x, z, 25);
        let sp = -1;
        if (cl === 1) { const [u, v] = lotOf(x, z); if (euLot(u, v)) continue; if (h1 < 0.55) sp = hs < 0.16 ? 2 : hs < 0.9 ? 1 : 4; }
        else if (cl === 0) { if (h1 < 0.012) sp = 2; else if (h1 < 0.02) sp = 1; else if (h1 < 0.06) sp = 3; else if (h1 < 0.17) sp = 4; }
        else if (cl === 3) { if (h1 < 0.07) sp = hs < 0.5 ? 1 : 2; }
        else if (cl === 2) { if (h1 < 0.004) sp = 2; }
        if (sp < 0) continue;
        const hgt = sp === 1 ? 8 + hq * 8 : sp === 2 ? 8 + hq * 6 : sp === 3 ? 0.7 + hq * 0.8 : 0.6 + hq * 0.5;
        const wid = sp === 1 ? hgt * (0.95 + hs * 0.3) : sp === 2 ? hgt * 0.85 : sp === 3 ? hgt * 1.15 : hgt * 1.5;
        if (!room(x, z, sp >= 3 ? 3.2 : 4.5 + (sp === 1 ? wid * 0.3 : 0))) continue;
        const cv = 0.86 + crH(x, z, 27) * 0.28, col = sp === 3 ? [cv, cv * 0.97, cv * 0.95] : [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
        plant(sp, x, z, hgt, wid, col);
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the far land beyond the corridor (200 m cells): the pastures and the soy in lots, the forest down the valleys, the Paraná's water
       below 86 m; a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => {
        if (h < 86) return [0.36, 0.44, 0.46];
        const [u, v] = lotOf(x, z), r = crH(u, v, 615), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.14, vl = clamp((150 - h) / 50, 0, 1) * 0.6;
        const c = r < 0.4 ? [0.46, 0.54, 0.28] : r < 0.6 ? [0.62, 0.38, 0.24] : r < 0.85 ? [0.36, 0.5, 0.2] : [0.26, 0.36, 0.17];
        return [lerp(c[0], 0.26, vl) * k, lerp(c[1], 0.36, vl) * k, lerp(c[2], 0.17, vl) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell, h = H(a, b); return [xx, Math.max(h, 83) - (inner(xx, zz) ? 14 : 2.5), zz, h]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1);
        gf.quadUp(A, Dd, C, B2, [A, Dd, C, B2].map(p => colF(p[3], p[0], p[2])));
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles (256 m), coloured now: the shade under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    /* ---- the puddles of a race in the rain (T.puddles): the red earth's muddy water ---- */
    if (T.puddles && T.puddles.length) {
      const g = new GB(), PP = (s, d) => { const f = s / T.ds, i = clamp(Math.floor(f), 0, T.N - 2), t = f - i, j = i + 1, nx = lerp(T.nx[i], T.nx[j], t), nz = lerp(T.nz[i], T.nz[j], t);
        return [lerp(T.px[i], T.px[j], t) + nx * d, lerp(T.hy[i], T.hy[j], t) + 0.035, lerp(T.pz[i], T.pz[j], t) + nz * d]; };
      const SKY = [0.56, 0.5, 0.46], MID = [0.46, 0.27, 0.18], RIM = [0.4, 0.22, 0.14], n = 14, RP = rng(5941);
      for (const [s, d, hl, hw] of T.puddles) {
        const c = PP(s, d), below = [c[0], c[1] - 5, c[2]], ph = RP() * TAU, wob = [];
        for (let k = 0; k < n; k++) { const a = k / n * TAU; wob.push([Math.cos(a), Math.sin(a), 0.84 + 0.16 * Math.sin(a * 3 + ph) * Math.cos(a * 2 - ph)]); }
        const ring = (f) => wob.map(([cx, sz, ww]) => PP(s + cx * hl * ww * f, d + sz * hw * ww * f)), I = ring(0.62), O = ring(1);
        for (let k = 0; k < n; k++) { const m = (k + 1) % n; g.triO(c, I[k], I[m], SKY, below); g.triO(I[k], O[k], O[m], MID, below, RIM, RIM); g.triO(I[k], O[m], I[m], MID, below, RIM, MID); }
      }
      const m = new THREE.Mesh(g.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.matrixAutoUpdate = false; m.visible = false; m.name = 'puddles'; root.add(m);
      // (the water mirrors the sky: at night, when the fog's colour, the sky's, goes dark, the puddles go dark with it; by day, dawn and dusk as built)
      m.onBeforeRender = (r, sc) => { const f = sc && sc.fog && sc.fog.color; m.material.color.setScalar(f ? clamp((0.3 * f.r + 0.59 * f.g + 0.11 * f.b) / 0.55, 0.25, 1) : 1); };
      out.dyn.wet = { puddles: m, road: rMat, ground: gMat, base: { sh: rMat.shininess, sp: rMat.specular.getHex() } };
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'encarnacion', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear });   // (the roadside ground for the chase camera: js/world-chase-bt14.js)
    out.stats = { tiles: nTiles, trees: nTrees, eucalyptus: nEu, fans: nFans, buildings: nBld, posts: nPosts };   // (read by the tests)
    return out;
  }

  World.ext.encarnacion = (scene, tex, opts) => buildEncarnacion(scene, tex, opts);
})();
