/* =========================================================================
   WORLD — Nürburg (theme 'nring'; its corridor helpers stay in js/world.js): its own builder (World.ext.nring), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (LOD, T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  /* the measured plants and ground (js/world-rastje.js, MERITVE: what the numbers are; the frame of js/geo.js as it is, 0.57 with no shift and no better within 10 m, def.lc being OSM's woods in 16 m cells, which OSM of
     15. 11. 2026 still matches) */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.nring) {
    World.rastje.MERITVE.nring = { podnebje: 'Cfb', lat: 50.33792, lon: 6.950668, delez: { drevesa: 0.755, trava: 0.184, pozidano: 0.061 },
      barva: { drevesa: 0x394036, trava: 0x4a5041, pozidano: 0x57564f } };
  }
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, NRT, RB, TAU, atS, atSf, box, parkedCar, clamp, cone, crH, crowdAt, crowdCtx, crowdFinish, crowdRun, crowdUV, cyl, gable,
    lerp, nrAUV, nrAtlas, nrBankY, nrConcTex, nrDecalTex, nrDist, nrEdge, nrGCol, nrGrassTex, nrGround, nrLC, nrLump, nrNUV, nrNear, nrNumTex,
    nrPrep, nrShade, nrSlope, nrTileGeo, nrTileOn, nrTreeGeo, nringProps, rng, sstep, vary
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* the kerbs: the same red and white 1 m blocks, a little faded and dirty (the user's choice B, 25. 12.; how faded and where the dirt lies are estimates, OSM maps no colour): RB_M metres of kerb in one picture, so that
     the stains do not repeat in every pair of blocks; across from the road's edge (left: tyre marks) to the grass (right: earth). */
  const RB_M = 16;
  function robnikTex(an) {
    const W = 64, P = 32, H = RB_M * P, R = rng(4881), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const rgb = (q, k) => `rgb(${q.map(v => Math.round(v * k)).join(',')})`;
    const spot = (u, v, ru, rv, col, a) => { for (const d of [-H, 0, H]) { x.save(); x.translate(u, v + d); x.scale(ru, rv); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } };   // (over the picture's ends too: it repeats)
    for (let k = 0; k < RB_M; k++) { x.fillStyle = k % 2 ? rgb([222, 216, 202], 0.94 + R() * 0.08) : rgb([190, 72, 60], 0.92 + R() * 0.14); x.fillRect(0, k * P, W, P); }
    for (let k = 0; k < 70; k++) spot(R() * W, R() * H, 4 + R() * 12, 5 + R() * 20, R() < 0.6 ? '92,84,70' : '205,190,170', 0.08 + R() * 0.16);   // worn and dusty patches
    for (let k = 0; k < 26; k++) spot(3 + R() * 24, R() * H, 1.5 + R() * 2, 24 + R() * 70, '38,36,35', 0.16 + R() * 0.2);   // tyre marks along the road's side
    for (let k = 0; k < 34; k++) spot(W - R() * 9, R() * H, 4 + R() * 9, 8 + R() * 26, '84,76,52', 0.25 + R() * 0.3);   // earth from the grass
    for (let k = 0; k < 220; k++) { x.fillStyle = `rgba(122,116,106,${0.25 + R() * 0.4})`; x.fillRect(Math.floor(R() * W), Math.floor(R() * H), 1 + Math.floor(R() * 3), 1 + Math.floor(R() * 2)); }   // chipped paint: the concrete
    x.fillStyle = 'rgba(60,54,46,0.35)'; for (let k = 0; k < RB_M; k++) x.fillRect(0, k * P, W, 1);   // the joints
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = an; return t;
  }

  /* a mesh fence (def.mreze), one tile = 3 m x its height: diamond mesh, a tension wire at the top, middle and bottom, a steel post; the wires a
     little wider than real ones, or nothing would be left of them at the chase camera's distance */
  function mrezaTex(an) {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = 'rgba(170,176,178,0.16)'; x.fillRect(0, 0, S, S);
    x.strokeStyle = 'rgba(188,194,196,0.75)'; x.lineWidth = 2.2; x.beginPath(); for (let k = -S; k < S; k += 32) { x.moveTo(k, 0); x.lineTo(k + S, S); x.moveTo(k + S, 0); x.lineTo(k, S); } x.stroke();
    x.fillStyle = 'rgba(186,191,193,0.85)'; for (const y of [2, 125, 246]) x.fillRect(0, y, S, 6);
    x.fillStyle = 'rgba(150,156,158,1)'; x.fillRect(0, 0, 7, S); x.fillStyle = 'rgba(104,110,112,1)'; x.fillRect(7, 0, 4, S);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = an; return t;
  }

  // the forest by the road (ESA WorldCover: ~76 % of the 8-60 m band is woods, the land cover 66 % since tools/proga/nring-rastje.py): a tree's trunk no nearer than NR_T0 m past the barrier, a third of them
  // thinned out to NR_T1 m (the strip the road keepers clear behind the rails); the floor there litter and moss, not a mown lawn (nrForestFloor)
  const NR_T0 = 2.0, NR_T1 = 4.5;
  function nrForestFloor(P) {   // NR.colMod: in the woods the mown verge ends ~2 m past the barrier, the forest floor from ~4 m (fallen leaves and needles, browner than the grass; lighter where no crown is above) and on through the woods, also in the gaps between the crowns
    const fl = API.nrLCf;
    const crown = (x, z) => {   // the crowns' shade within ~12 m (G.cov summed): 0 in a clearing
      const G = P.G; if (!G || !G.cov) return 1; const i = Math.round((x - G.x0) / API.NRC), j = Math.round((z - G.z0) / API.NRC); let s = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = i + a, w = j + b; if (q >= 0 && w >= 0 && q < G.nx && w < G.nz) s += Math.min(1, G.cov[w * G.nx + q]) * (a || b ? 0.5 : 1); }
      return s; };
    return (x, z, c, dd) => { if (dd < 1.2) return; const fo = fl(x, z, 1); if (fo < 0.05) return;
      const m = P.n3(x, z), t = fo * sstep(1.2, 4, dd) * lerp(0.86, 0.7, sstep(9, 30, dd));
      c[0] = lerp(c[0], 0.7 + m * 0.26, t); c[1] = lerp(c[1], 0.52 + m * 0.12, t); c[2] = lerp(c[2], 0.56 + m * 0.08, t);
      const u = t * (1 - sstep(0.6, 3, crown(x, z)));   // a clearing in the woods: green undergrowth (bracken, brambles, moss), no bare brown floor
      if (u > 0) { const q = P.n4(x, z); c[0] = lerp(c[0], 0.6 + q * 0.22, u); c[1] = lerp(c[1], 0.74 + q * 0.14, u); c[2] = lerp(c[2], 0.56 + q * 0.12, u); } };
  }

  /* The bare, littered and shaded patches of the roadside ground (soil of js/world-chase-bt6.js, laid by the chase groups' files) with no outline:
     instead of untextured polygons with a hard rim, the ground's own grass picture and colour, tinted towards the patch's colour and thinning out
     to nothing at the rim. On while this track's roadside is laid; the same places and random draws. */
  function mehkeKrpe(root, gMat, hide, kerb) {   // (hide(x, z, m): within m of asphalt, a car park or a public road: no patch over it, its random draws made; kerb: this track's drawn kerbs, [left, right][station])
    const B = API.chaseBt, Ch = API.Chunks, map = new Map(), seen = new Set(), CELL = 512, REF = [0.4, 0.5, 0.25];   // (REF: the groups' plain meadow colour, which leaves the ground as it is)
    if (!B) return () => {};
    const cell = (c) => { const key = Math.floor(c[0] / CELL) + ',' + Math.floor(c[2] / CELL); let g = map.get(key); if (!g) map.set(key, g = new RB(true, true)); return g; }, uv = (p) => [p[0] / 14, -p[2] / 14];
    const rad = (c, Q) => Math.max(...Q.map(p => Math.hypot(p[0] - c[0], p[2] - c[2])));
    const up = (g, a, b, c, ia, ib, ic) => { if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) g.I.push(ia, ib, ic); else g.I.push(ia, ic, ib); };   // (facing up; the corners shared)
    const ton = (c, col) => { const gc = nrGCol(c[0], c[2]); return [0, 1, 2].map(k => gc[k] * lerp(1, clamp(col[k] / REF[k], 0.55, 1.5), 0.6)); };
    B.mehka = (ctr, Q, col) => {
      const g = cell(ctr), c = ton(ctr, col), C = [...c, 0.8], E = [...c, 0];
      const O = Q.map(p => [ctr[0] + (p[0] - ctr[0]) * 1.25, p[1] + (p[1] - ctr[1]) * 0.25 + 0.005, ctr[2] + (p[2] - ctr[2]) * 1.25]);
      if (hide(ctr[0], ctr[2], rad(ctr, O) * 0.8)) return;
      const pts = [ctr, ...O], r0 = g.row(pts, pts.map((_, k) => k ? E : C), pts.map(uv)), n = O.length;
      for (let q = 0; q < n; q++) up(g, ctr, O[q], O[(q + 1) % n], r0, r0 + 1 + q, r0 + 1 + (q + 1) % n);
    };
    /* the seventy-seventh group's wide patches (js/world-chase-bt77.js, patch: fans of two rings straight into the plants' mesh): each starts
       with a triangle of one colour over a point 5 m under its middle, the next ones share that colour; the middle and the inner ring keep it, the outer ring thins out */
    let last = null;
    /* the same group's worn strip along the asphalt: it stepped out by the kerb's width in one go, also where this track draws no kerb (a brown line
       alone in the grass). Its places, widths and colours are kept (rob), the strip itself is laid by robCeste along the kerbs as drawn */
    const T = API.T, N = T.N, rob = [new Map(), new Map()], sosed = (a, c, ref) => Math.abs(ref[1] + 5 - c[1]) < 1e-6 && ref[0] === c[0] && ref[2] === c[2] && a !== c;
    const zapisi = (A, B, cA, cB) => { const n = nrNear(A[0], A[2]); if (n.i >= 0) rob[n.lat > 0 ? 1 : 0].set(n.i, [Math.hypot(B[0] - A[0], B[2] - A[2]), cA, cB]); };
    const tla = (p, col) => ton(p, col).map((v, k) => v * [1.05, 0.9, 0.9][k]);   // (the grit by the asphalt: a shade browner than ton leaves it)
    const robCeste = () => {
      const w1 = T.curbW || 1, K = Math.round(8 / T.ds), P = (i, o) => { const w = T.wAt(i), a = Math.abs(o); return [T.px[i] + T.nx[i] * o, T.hy[i] + nrBankY(i, o) + (a <= w ? 0 : -0.04 * Math.min(2, (a - w) / 1.2)) + 0.022, T.pz[i] + T.nz[i] * o]; };
      // (kr[i]: a kerb is drawn from station i to the next one; the group's own stations are every second one, a kerb may start or end between two of them: the strip is cut there too)
      for (const si of [0, 1]) { const sg = si ? 1 : -1, M = rob[si], kr = kerb[si].map((v, i, a) => v & a[(i + 1) % N]); let pg = null, pr = -1, pi = -9, pk = 0;
        const stik = (i) => { for (let d = -K - 1; d <= K + 1; d++) if (kr[(i + d + N) % N] !== kr[i]) return true; return false; };
        const mera = (i) => { if (M.has(i)) return M.get(i); const a = M.get(i - 1), b = M.get(i + 1), s = (p, q) => p.map((v, z) => (v + q[z]) / 2); return [(a[0] + b[0]) / 2, s(a[1], b[1]), s(a[2], b[2])]; };   // (between two of the group's stations)
        const vrsta = (g, i, k) => { const [wd, cA, cB] = mera(i), w = T.wAt(i); let f = k; for (let d = 0; d <= K && !k; d++) if (kr[(i + d) % N] || kr[(i - 1 - d + N) % N]) { f = 1 - d / K; break; }   // (k: on a kerb; past its end the worn ground narrows over 8 m)
          const Q = [w + (k ? w1 : 0) + 0.02, w + f * w1 + 0.02 + wd * 0.55, w + f * w1 + 0.1 + wd * 1.35].map(o => P(i, sg * o));
          return g.row(Q, [[...tla(Q[0], cA), 0.95], [...ton(Q[1], cB), 0.7], [...ton(Q[2], cB), 0]], Q.map(uv)); };
        for (const i of [...M.keys()].sort((a, b) => a - b)) {
          const k = kr[i], ka = Math.abs(T.k[i]), naj = ka < 1 / 400 ? 8 : ka < 1 / 100 ? 4 : 2; if (i - pi < naj && M.has(i + 2) && M.has(i - 2) && !stik(i)) continue;   // (away from a kerb's end the straighter parts need fewer rows: every 8 or 16 m)
          const g = cell(P(i, sg * T.wAt(i)));
          if (pi >= 0 && M.has(i - 2)) { let q = pg === g ? pr : vrsta(g, pi, pk);
            for (const [j, kj] of kr[i - 1] !== pk ? [[i - 1, kr[i - 1]], [i, k]] : [[i, k]]) { const h = vrsta(g, j, pk);
              for (let z = 0; z < 2; z++) if (sg > 0) g.I.push(q + z, q + z + 1, h + z, q + z + 1, h + z + 1, h + z); else g.I.push(q + z, h + z, q + z + 1, q + z + 1, h + z, h + z + 1);
              q = kj === pk ? h : vrsta(g, j, kj); pk = kj; }
            pr = q; } else pr = vrsta(g, i, k);
          pg = g; pi = i; pk = k;
        } }
    };
    const wide = (g) => { if (seen.has(g)) return g; seen.add(g); const triO = g.triO;
      g.triO = function (a, b, c, col, ref, cb, cc, ...r) {
        if (col && cb === col && cc === col && ref[1] === a[1] - 5 && ref[0] === a[0] && ref[2] === a[2]) { if (!last || last.col !== col) last = { col, ctr: a, skip: hide(a[0], a[2], rad(a, [b, c]) * 1.7), c: ton(a, col), ix: new Map() }; }
        else if ((!last || last.col !== col) && sosed(a, c, ref)) { zapisi(c, b, cc, cb); return; }   // (the strip's second triangle: from here back)
        else if ((!last || last.col !== col) && Math.abs(ref[1] + 5 - c[1]) < 1 && cb !== cc && Math.hypot(ref[0] - c[0], ref[2] - c[2]) < 2.5 && Math.hypot(b[0] - c[0], b[2] - c[2]) < 4) { zapisi(a, b, col, cb); return; }   // (its first one)
        else if (!last || last.col !== col) return triO.call(this, a, b, c, col, ref, cb, cc, ...r);
        if (last.skip) return;
        const G = cell(last.ctr), v = (p, q) => { let k = last.ix.get(p); if (k === undefined) last.ix.set(p, k = G.row([p], [[...last.c, q !== col ? 0 : p === last.ctr ? 0.75 : 0.6]], [uv(p)])); return k; };
        up(G, a, b, c, v(a, col), v(b, cb), v(c, cc)); };
      return g; };
    API.Chunks = class extends Ch { get(x, z) { return wide(super.get(x, z)); } };
    return () => {
      B.mehka = null; API.Chunks = Ch; for (const g of seen) delete g.triO;
      if (kerb) robCeste();
      if (!map.size) return;
      const mat = gMat.clone(), grp = new THREE.Group(); mat.transparent = true; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -2;
      for (const g of map.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); }
      root.add(grp);
    };
  }

  function* buildNring(scene, tex, opts) {
    const R = rng(9120), N = T.N, w = T.w, ds = T.ds, dens = opts.density || 1, sStart = T.startS, def = T.def;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [], ownMarks: true };   // (ownMarks: the decals below paint the tyre marks)
    nrPrep();
    yield;
    const P = API.NR, G = P.G; if (!P.colMod) P.colMod = nrForestFloor(P);
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 64;   // tree exclusion circles (buildings, crowds, bridges), hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    const dS = (s) => { let d = s - sStart; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line along the lap
    const sAt = (d) => ((sStart + d) % T.len + T.len) % T.len;
    /* the pit lane behind the start wall (def.boksi: the outer edge of its asphalt along the lap, [d, metres from the centre line, ...], d counted from the
       start line, below 0 before it): level ground at the road's height as far as a terrain cell past the edge (P.pad), then back to the land over 14 m */
    const BX = def.boksi || null, dZ = (i) => { const d = dS(i * ds); return d > T.len / 2 ? d - T.len : d; };
    const bxRob = (d) => { const q = BX.rob; if (d <= q[0]) return q[1]; for (let k = 2; k < q.length; k += 2) if (d <= q[k]) return lerp(q[k - 1], q[k + 1], (d - q[k - 2]) / (q[k] - q[k - 2])); return q[q.length - 1]; };
    const vBoksih = (d) => !!BX && d >= BX.rob[0] && d <= BX.rob[BX.rob.length - 2];
    const naBoksih = (x, z, m) => { if (!BX) return false; const n = nrNear(x, z); if (n.i < 0 || n.lat <= 0) return false; const d = dZ(n.i); return vBoksih(d) && n.lat < bxRob(d) + m; };   // (on the pit lane or within m of its outer edge)
    P.pad = null;
    if (BX) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const a = BX.rob[0] - 24, b = BX.rob[BX.rob.length - 2] + 24;
      for (let d = a; d <= b; d += 4) { const i = T.idx(sAt(d)); for (const o of [0, 46]) { const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } }
      P.pad = (x, z, h) => { if (x < x0 || x > x1 || z < z0 || z > z1) return h; const n = nrNear(x, z); if (n.i < 0 || n.lat <= 0) return h; const d = dZ(n.i); if (d < a || d > b) return h;
        const e = bxRob(d) + 11.5, k = sstep(e + 14, e, n.lat) * sstep(a, a + 20, d) * sstep(b, b - 20, d); return lerp(h, n.hn - 0.3, k); }; }
    /* the closed roads that leave the lap through an opening in the guardrail (def.odcepi: Track.stubs; asphalt that ends at a rail of its own): the ground
       levelled under them (P.pad, a terrain cell past their edge, then back to the land), nothing growing on them (naKraku) */
    const KR = def.odcepi ? (T.stubs || []).map(S => { const F = {}, y = [], n = Math.ceil(S.L); for (let t = 0; t <= n; t++) { const p = T.stubPt(S.k, t, F); y.push(T.yAt(T.queryLook(p.x, p.z, T.stubHint(S.k, t), {}))); }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let t = 0; t <= n; t++) { const p = T.stubPt(S.k, t, F); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
      return { S, y, x0, x1, z0, z1 }; }) : [];
    const kDist = (K, x, z) => {   // metres past the edge of road K's rail line at (x, z) (below 0 on it), its level there in kDist.y; 1e9 far away
      if (x < K.x0 - 30 || x > K.x1 + 30 || z < K.z0 - 30 || z > K.z1 + 30) return 1e9;
      const S = K.S, F = {}; let bd = 1e9, bt = 0; for (let t = 0; t < K.y.length; t += 1) { const p = T.stubPt(S.k, t, F), e = (x - p.x) * (x - p.x) + (z - p.z) * (z - p.z); if (e < bd) { bd = e; bt = t; } }
      kDist.y = K.y[bt]; const p = T.stubPt(S.k, bt, F), u = (x - p.x) * -p.tz + (z - p.z) * p.tx; return Math.sqrt(bd) - T.stubHw(S, bt, u >= 0 ? 1 : -1) - S.lim; };
    const kLat = (S, x, z) => {   // the road beside closed road S at (x, z): [station, metres to its side] (Track.query holds to the mouth out there)
      let bd = 1e9, b = S.i0; for (let i = S.i0 - 60; i <= S.i0 + 60; i++) { const e = (x - T.px[i]) * (x - T.px[i]) + (z - T.pz[i]) * (z - T.pz[i]); if (e < bd) { bd = e; b = i; } }
      const dx = x - T.px[b], dz = z - T.pz[b]; return [b + clamp((dx * T.tx[b] + dz * T.tz[b]) / ds, -0.5, 0.5), S.side * (dx * T.nx[b] + dz * T.nz[b])]; };
    const naKraku = (x, z, m) => { for (const K of KR) { const e = kDist(K, x, z); if (e < m) return true; if (e < 30) { const [f, o] = kLat(K.S, x, z), i = Math.round(f), si = K.S.side > 0 ? 1 : 0; if (T.gap[si][i] && o > 0 && o < (si ? T.br : T.bl)[i] && e < 6) return true; } } return false; };
    if (KR.length) { const p0 = P.pad; P.pad = (x, z, h) => { if (p0) h = p0(x, z, h);
      for (const K of KR) { const e = kDist(K, x, z); if (e > 20) continue; const y = kDist.y, n = nrNear(x, z), si = n.lat > 0 ? T.br : T.bl; if (n.i >= 0 && n.lat * K.S.side <= 0) continue;
        h = lerp(h, y - 0.3, sstep(20, 7, e) * (n.i < 0 ? 1 : sstep(si[n.i] - 1, si[n.i] + 4, Math.abs(n.lat)))); }
      return h; }; }
    const nameD = (n) => { const f = T.names.find(q => q.n === n); return f ? f.d : null; };

    /* ---- terrain tiles: which ones (they are built at the end, when the trees have darkened the ground under them) ---- */
    const gMat = new THREE.MeshLambertMaterial({ map: nrGrassTex(tex.grass.anisotropy), vertexColors: true }); out.ownTex.push(gMat.map);
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the Karussell: the banked concrete bowl on the inside of the left-hander (lighter slabs on the inner half of the road) ---- */
    const kar = (() => { const d = nameD('Karussell'); if (d == null) return null; let i = T.idx(sAt(d)), a = i, b = i;
      for (let n = 0; n < 60 && T.k[(a - 1 + N) % N] < -1 / 70; n++) a = (a - 1 + N) % N;
      for (let n = 0; n < 60 && T.k[(b + 1) % N] < -1 / 70; n++) b = (b + 1) % N;
      return { a: (a - 6 + N) % N, b: (b + 4) % N }; })();
    const inKar = (i) => kar && (kar.a <= kar.b ? i >= kar.a && i <= kar.b : i >= kar.a || i <= kar.b);

    /* ---- road: asphalt, white edge lines, kerbs, grass verges out past the rails (256 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y + nrBankY(i, o), T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), cMat = new THREE.MeshLambertMaterial({ map: robnikTex(tex.asphalt.anisotropy || 4), vertexColors: true }); out.ownTex.push(cMat.map);
    // in the rain and through the seasons as with the shared kerb picture, which js/render.js knows and this one it does not: applyRoad darkens what userData.wet marks as asphalt (0.36), a kerb by 0.22;
    // the dry colour and the picture written down now (dry, c0: seasonWorld), or a season changed in the rain would start from the wet colour
    Object.assign(cMat.userData, { robnik: true, wet: true, dry: cMat.color.clone(), dry0: cMat.color.clone(), c0: cMat.color.clone(), map0: cMat.map });
    cMat.color.multiplyScalar = function (k) { return THREE.Color.prototype.multiplyScalar.call(this, 1 - (1 - k) * 0.22 / 0.36); };
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    // kerbs: inside of every bend, outside only in the tighter ones; none on the inside of the banked bowls (concrete there)
    const bowl = (i) => T.bank && T.bank[i] > 0.08;
    const kerb = [new Uint8Array(N), new Uint8Array(N)];
    for (let i = 0; i < N; i++) if (T.curb[i]) { const k = T.k[i]; for (const side of [-1, 1]) { const inside = side * k > 0; if (bowl(i) && side === T.bankSide[i]) continue; if (inside || Math.abs(k) > 1 / 55) kerb[side > 0 ? 1 : 0][i] = 1; } }
    const CH = 128, offs = (i) => { const h = T.wAt(i); return [-h, -h * 2 / 3, -h / 3, 0, h / 3, h * 2 / 3, h]; }, tileL = 8;   // (the road's width changes along the lap: def.widths, T.wAt)
    // asphalt tone: resurfaced sections of 120-260 m (seams across the road), the rubbered racing line, darker still in the braking zones of the slower corners
    const secT = new Float32Array(N), brk = new Float32Array(N);
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 60 + Math.floor(crH(k, 3, 91) * 70), t = 0.9 + crH(k, 5, 91) * 0.17; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    for (const c of T.corners) if (c.sev >= 2) for (let k = -60; k <= 6; k++) { const i = (c.i0 + k + N) % N, f = k < -10 ? sstep(-60, -12, k) : sstep(6, -10, k); if (f > brk[i]) brk[i] = f; }
    const shade = (i, o) => { const rl = (T.gl || T.rl)[i]; let k = (0.8 - (0.15 + 0.1 * brk[i]) * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > T.wAt(i) * 0.92) k -= 0.03;
      return [k, k, k * 1.02]; };
    const SB = KR.length ? API.stubGeo({ gCol: nrGCol, paveC: [0.74, 0.74, 0.755], shC: [0.96, 1.0, 0.9], line: 'none' }) : null;   // (the closed roads' own strips: js/world-vrsic.js)
    const vergeRow = (i, side) => { const w = T.wAt(i), ms = SB && API.stubVerge(SB, i, side, w, side > 0 ? T.br[i] : T.bl[i]); if (ms) return ms;   // cross-section beyond the road edge: [offset, height above the road], lifted onto the ground where it rises
      const bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i] + nrBankY(i, side * w), lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 1.2, -0.04], lift(Math.max(w + 1.8, bar - 0.4), -0.1), lift(bar + 0.8, -0.16), lift(bar + 3.2, -0.4)];
    };
    yield;
    /* ---- the side roads for the look (World.cesta's stranske, def.stranske from OpenStreetMap: the circuit's access roads): measured
       here, before the barriers, whose rails leave the mouths open; the strips (over the verges), their shoulders and the posts across
       the openings are built with the terrain. Nothing of the track's model changes: the invisible barrier stays on the fence line, and
       a circuit's white edge line and kerbs run on across a mouth ---- */
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a, i = ((a % N) + N) % N; if (t < 1e-4) return Pt(i, o, y); const p = Pt(i, o, y), q = Pt((i + 1) % N, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    const barF = (f, side) => { const a = Math.floor(f), i = ((a % N) + N) % N, j = (i + 1) % N; return side > 0 ? lerp(T.br[i], T.br[j], f - a) : lerp(T.bl[i], T.bl[j], f - a); };
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => 0.8 * secT[i] - 0.03, drzava: 'Nemčija' }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const naCesti = (x, z, m) => { if (SC) for (const k of SC.krogi) { const r = k[2] + m; if ((x - k[0]) * (x - k[0]) + (z - k[1]) * (z - k[1]) < r * r) return true; } return naKraku(x, z, m + 1.2); };   // (on a side road or within m of its edge + 1.8 m)
    if (SC) { out.cestaRob = SC.ustja.slice(); out.stranske = SC.n; }
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new RB(true), gl = new RB(), gk = new RB(true);
      let pr = -1, pl = -1, pk = [-1, -1];
      for (let ii = c0; ii <= Math.min(c0 + CH, N); ii++) {
        const i = ii % N, v = ii * ds / tileL;
        const w = T.wAt(i), os = offs(i), r = gr.row(os.map(o => Pt(i, o, 0.02)), os.map(o => shade(i, o)), os.map(o => [(o + T.w) / tileL, v]));
        if (pr >= 0) gr.link(pr, r, 0, os.length - 1); pr = r;
        const wl = [0.94, 0.94, 0.9], l = gl.row([Pt(i, -w + 0.2, 0.034), Pt(i, -w + 0.5, 0.034), Pt(i, w - 0.5, 0.034), Pt(i, w - 0.2, 0.034)], [wl, wl, wl, wl]);
        if (pl >= 0) { const bs = bowl(i) ? T.bankSide[i] : 0; if (bs >= 0) gl.link(pl, l, 0, 1); if (bs <= 0) gl.link(pl, l, 2, 3); } pl = l;   // (no edge line along a bowl's concrete)
        for (const side of [-1, 1]) {
          const si = side > 0 ? 1 : 0;
          if (kerb[si][i]) {   // red/white kerb in 1 m blocks: a sloped inner edge, a flat top, a low outer lip
            const cw = T.curbW, yo = T.gap && T.gap[si][i] ? 0.075 : 0.03, konec = yo < 0.05 && !(kerb[si][(i + N - 1) % N] && kerb[si][(i + 1) % N]), pf = [[w - 0.02, 0.035], [w + 0.14, konec ? lerp(0.035, yo, 0.1) : 0.078], [w + cw - 0.12, konec ? lerp(0.035, yo, 0.9) : 0.085], [w + cw + 0.02, yo]], v = ii * ds / RB_M;   // (yo: level with a closed road's asphalt in its mouth; konec: a kerb's first and last metres run down to the grass, not in a mouth)
            const sh = [0.84, 1, 1, 0.78].map(k => [k, k, k]), us = [0, 0.1, 0.92, 1], o = side > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
            const rk = gk.row(o.map(k => Pt(i, side * pf[k][0], pf[k][1])), o.map(k => sh[k]), o.map(k => [us[k], v]));
            if (pk[si] >= 0) gk.link(pk[si], rk, 0, 3); pk[si] = rk;
          } else pk[si] = -1;
        }
      }
      addM(gr, aMat); addM(gl, lMat); addM(gk, cMat);
    }
    // chequered start / finish line and the grid boxes (a box for every car: the player and def.rivals, at least 14, staggered)
    {
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1], wh = [0.93, 0.93, 0.9], HYp = (p) => T.hy[p[3]], nBox = Math.max(14, (def.rivals || 0) + 1);
      const a = atSf(sStart - 0.8, -w), b = atSf(sStart - 0.8, w), c = atSf(sStart + 0.8, w), d = atSf(sStart + 0.8, -w);
      gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      for (let k = 1; k <= nBox; k++) {
        const sb = sStart - 9 - (k - 1) * 7.5 + 2.6, lat = (k % 2 === 1 ? -1 : 1) * 3.4;
        const p0 = atSf(sb, lat - 1.5), p1 = atSf(sb, lat + 1.5), p2 = atSf(sb + 0.35, lat + 1.5), p3 = atSf(sb + 0.35, lat - 1.5);
        gw.quadUp([p0[0], HYp(p0) + 0.037, p0[1]], [p1[0], HYp(p1) + 0.037, p1[1]], [p2[0], HYp(p2) + 0.037, p2[1]], [p3[0], HYp(p3) + 0.037, p3[1]], [wh, wh, wh, wh]);
        const q0 = atSf(sb - 1.6, lat - 1.5), q1 = atSf(sb + 0.35, lat - 1.5), q2 = atSf(sb + 0.35, lat - 1.25), q3 = atSf(sb - 1.6, lat - 1.25);
        gw.quadUp([q0[0], HYp(q0) + 0.037, q0[1]], [q1[0], HYp(q1) + 0.037, q1[1]], [q2[0], HYp(q2) + 0.037, q2[1]], [q3[0], HYp(q3) + 0.037, q3[1]], [wh, wh, wh, wh]);
      }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    /* ---- barriers: double armco on posts nearly everywhere, concrete walls along the T13 straight, concrete parapets on the bridges ---- */
    const bridgeI = (def.brO || []).map(([x, z]) => T.nearestIdx(x, z));
    const onBridge = (i) => { for (const b of bridgeI) { let d = Math.abs(i - b); d = Math.min(d, N - d); if (d * ds < 16) return true; } return false; };
    const t13 = (i) => { const d = dS(i * ds); return d > T.len - 230 || d < 170; };   // start / finish area
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const postGeo = (() => { const g = new GB(); box(g, 0, 0, 0, 0.13, 1, 0.13, 0, [0.42, 0.43, 0.46], null, true); return g.geometry(); })();
    const posts = new IChunks(postGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), 256);
    const kind = (i) => (onBridge(i) ? 2 : t13(i) ? 1 : 0);   // 0 armco, 1 wall, 2 parapet
    /* the rail (OpenStreetMap: barrier=guard_rail, material=steel): two pressed W beams one over the other, [metres behind the front, height, shade]
       from the bottom up, weathered galvanised steel; the dark row between them is the gap */
    const RAIL = [[0.07, 0.32, 0.46], [0, 0.4, 0.72], [0.07, 0.47, 0.5], [0, 0.55, 0.76], [0.08, 0.635, 0.3], [0, 0.72, 0.74], [0.07, 0.79, 0.52], [0, 0.88, 0.8], [0.3, 0.95, 0.56]],
      railC = RAIL.map(([, , k]) => [k * 0.97, k * 0.985, k]), RL = RAIL.length - 1;
    const conc = [0.72, 0.72, 0.7], concD = [0.6, 0.6, 0.58];
    const railRow = (gr, i, side, k) => {   // guardrail / wall cross-section at station i (a fractional one beside a side road's mouth; rows run so that the faces look at the road)
      const bar = barF(i, side), o = side * (bar + 0.12), h = k === 1 ? 1.05 : 1.15, Pt = PtF;
      const o2 = side * (bar + 0.45);   // the top: the wall's thickness, seen from the high cameras
      let p = k === 0 ? RAIL.map(([a, h]) => Pt(i, side * (bar + 0.12 + a), h)) : [Pt(i, o, -0.4), Pt(i, o, 0.1), Pt(i, o, h - 0.1), Pt(i, o, h), Pt(i, o2, h)];
      let c = k === 0 ? railC : [concD, conc, conc, [0.84, 0.84, 0.82], [0.8, 0.8, 0.78]];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    yield;
    // the rail along both sides of a closed road and across its end (on its own barrier line, Track.stubHw + lim), and where it meets the road's rail: that one ends there (krR)
    const krR = [], krTek = (run, side) => {   // a run of the road's rail, cut at the closed roads' mouths
      let L = [run]; for (const [a, b, sd] of krR) if (sd === side) { const o = []; for (const r of L) { if (r[r.length - 1] <= a || r[0] >= b) { o.push(r); continue; }
        const p = r.filter(f => f < a - 0.05), q = r.filter(f => f > b + 0.05); if (p.length) { p.push(a); p.z0 = r.z0; p.z1 = true; o.push(p); } if (q.length) { q.unshift(b); q.z0 = true; q.z1 = r.z1; o.push(q); } } L = o; }
      return L; };
    for (const { S } of KR) { const gk = new RB(), F = {}, Q = {}, C = [];
      for (const sg of [-1, 1]) { const A = []; let hit = null;
        const at = (t) => { const p = T.stubPt(S.k, t, F), u = sg * (T.stubHw(S, t, sg) + S.lim + 0.12), x = p.x - p.tz * u, z = p.z + p.tx * u, q = T.queryLook(x, z, T.stubHint(S.k, t), Q), [f, o] = kLat(S, x, z); return { x, z, y: T.yAt(q), nx: -p.tz * sg, nz: p.tx * sg, e: o - barF(f, S.side) - 0.12, f }; };
        for (let t = 0; t <= S.L - 0.5; t += 0.25) { const P0 = at(t); if (P0.e < 0) { A.length = 0; continue; } if (!A.length) { hit = P0; const pt = PtF(P0.f, S.side * (barF(P0.f, S.side) + 0.12), 0); P0.x = pt[0]; P0.y = pt[1]; P0.z = pt[2]; A.push(P0); } else if (Math.abs(t * 0.5 - Math.round(t * 0.5)) < 1e-6) A.push(P0); }
        A.push(at(S.L - 0.5)); C.push(A); A.hit = hit; }
      const fa = Math.min(C[0].hit.f, C[1].hit.f), fb = Math.max(C[0].hit.f, C[1].hit.f); krR.push([fa, fb, S.side]);
      const E = T.stubPt(S.k, S.L - 0.5, {}), row = (p, nx, nz) => gk.row(RAIL.map(([o, h]) => [p.x + nx * o, p.y + h, p.z + nz * o]), railC);
      const run = (L, n) => { let pv = -1; L.forEach((p, k) => { const [nx, nz] = n(p), r = row(p, nx, nz); if (pv >= 0) gk.link(pv, r, 0, RL); pv = r; if (k % 2 === 0 || k === L.length - 1) posts.add(p.x + nx * 0.12, p.y - 0.35, p.z + nz * 0.12, Math.atan2(nx, nz), 1, 1.25); }); };
      for (const A of C) run(A, (p) => [p.nx, p.nz]);
      const a = C[0][C[0].length - 1], b = C[1][C[1].length - 1], M = []; for (let k = 0; k <= 4; k++) M.push({ x: lerp(a.x, b.x, k / 4), y: lerp(a.y, b.y, k / 4), z: lerp(a.z, b.z, k / 4) }); run(M, () => [E.tx, E.tz]);
      addM(gk, rMat, true);
    }
    out.odcepi = krR.map(r => r.slice());   // (read by the tests)
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new RB();
      for (const side of [-1, 1]) for (const run0 of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + CH, N))) for (const run of krTek(run0, side)) {   // (open at the side roads' mouths)
        let prev = -1, pk = -1; const nR = run.length;
        for (let q = 0; q < nR; q++) {
          const ii = run[q], i = Math.round(ii) % N, k = kind(i), e0 = q === 0 && run.z0, e1 = q === nR - 1 && run.z1;
          if (prev >= 0 && k !== pk) { gr.link(prev, railRow(gr, ii, side, pk), 0, pk === 0 ? RL : 4); prev = -1; }   // the old kind of barrier runs up to here, the new one starts here
          const r = railRow(gr, ii, side, k); if (prev >= 0) gr.link(prev, r, 0, k === 0 ? RL : 4); prev = r; pk = k;
          if (k === 0 && (e0 || e1 || (ii === i && ii % 2 === 0 && ii < c0 + CH))) { const f = ii + (e0 ? 0.05 : e1 ? -0.05 : 0), p = PtF(f, side * (barF(f, side) + 0.24), 0); posts.add(p[0], p[1] - 0.35, p[2], T.hd[i], 1, 1.25); }   // (a post at the rail's ends by a mouth too)
        }
      }
      addM(gr, rMat, true);
    }
    { const bk = new Int8Array(N); for (let i = 0; i < N; i++) bk[i] = kind(i) ? 1 : 0; out.barKind = (i) => bk[i]; }   // (Render: 0 armco, 1 concrete, the wall and the parapets: a wall strike breaks grit off the concrete only; the same on both sides)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    if (KR.length) { const bk1 = out.barKind; out.barKind = (i, side) => (T.gap && T.gap[side > 0 ? 1 : 0][i] ? -1 : bk1(i, side)); }
    const nPosts = posts.addTo(root, true);
    nringProps(out, t13, onBridge, inKar);   // knockable tyre walls and roadside posts
    if (KR.length) for (let k = out.props.length - 1; k >= 0; k--) if (naKraku(out.props[k].x, out.props[k].z, 0.6)) { out.props.splice(k, 1); out.propStats.posts--; }   // (none in the closed roads' mouths)

    /* ---- the banked bowls (Karussell, Kleines Karussell): the inner half of the road in concrete slabs, laid on the road's own quads (the same
       columns and rows, so it cannot cut through), a dirty gutter at the inner edge ---- */
    if (T.bank) {
      const cTex = nrConcTex(); cTex.anisotropy = tex.asphalt.anisotropy || 4; out.ownTex.push(cTex);
      const qMat = new THREE.MeshLambertMaterial({ map: cTex, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      let gb = null, pb = -1;
      for (let ii = 0; ii <= N; ii++) {   // (one mesh per bowl: culled apart)
        const i = ii % N; if (!bowl(i)) { if (gb) addM(gb, qMat); gb = null; pb = -1; continue; }
        const w = T.wAt(i), of = offs(i), os = (T.bankSide[i] < 0 ? [0, 1, 2, 3] : [3, 4, 5, 6]).map(k => of[k]), gu = (o) => { const k = 0.7 + 0.3 * sstep(0.1, 1.6, w - o * T.bankSide[i]); return [k, k, k * 0.98]; };
        if (!gb) gb = new RB(true);
        const r = gb.row(os.map(o => Pt(i, o, 0.024)), os.map(gu), os.map(o => [o / 6, ii * ds / 6]));
        if (pb >= 0) gb.link(pb, r, 0, 3); pb = r;
      }
      if (gb) addM(gb, qMat);
    }

    /* ---- the sand on the outside of three bends (def.gravelStrips by OpenStreetMap; Core: gravel there): from the kerb's outer edge to its width or
       just before the barrier, on the verge's own profile; raked patches of lighter and darker sand, darker along the kerb, the ends drawn in ---- */
    const naMivki = (x, z) => { if (!T.gstrip) return false; const n = nrNear(x, z), g = n.i >= 0 ? T.gstrip[n.lat > 0 ? 1 : 0] : null; if (!g) return false;   // (on the sand or by its edge: no grass there)
      const k = Math.round(6 / ds); return n.dd < 0.5 && (g[n.i] || g[(n.i + k) % N] || g[(n.i - k + N) % N]) > 0; };
    if (T.gstrip) {
      for (let k = out.props.length - 1; k >= 0; k--) { const p = out.props[k]; if (p.kind === 'post' && naMivki(p.x, p.z)) { out.props.splice(k, 1); if (out.propStats) out.propStats.posts--; } }   // (no roadside post stands in the sand)
      const sMat = new THREE.MeshLambertMaterial({ map: tex.sand, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });   // (the sand's own grain: World's sand picture)
      for (const [a, b, side, wd] of def.gravelStrips) {
        const gs = new RB(true), i0 = T.idx(sAt(a)), n = Math.round((b - a) / ds), bar = side > 0 ? T.br : T.bl; let pr = -1;
        for (let k = 0; k <= n; k++) {
          const i = (i0 + k) % N, w = T.wAt(i), f = clamp(Math.min(k, n - k) * ds / 14, 0, 1), o0 = w + (kerb[side > 0 ? 1 : 0][i] ? T.curbW : 0.06), o3 = Math.max(o0 + 0.3, Math.min(w + T.curbW + wd, bar[i] - 0.45) - (1 - Math.sqrt(1 - (1 - f) * (1 - f))) * (wd - 1));
          const o1 = Math.min(o3 - 0.1, Math.max(o0 + 0.1, w + 1.2)), o2 = lerp(o1, o3, 0.35), os = [o0, o1, o2, o3], q = (o) => { const p = P.n7(i * ds * 0.9 + o, o * 5) - 0.5, e = 0.78 + 0.22 * sstep(0, 2.2, o - o0), m = (0.9 + p * 0.2 + 0.04 * Math.sin(i * 0.8 + o * 1.7)) * e; return [m * 0.95, m * 0.95, m]; };
          if (side < 0) os.reverse();
          const p = os.map(o => Pt(i, side * o, vergeAt(i, side, o) + 0.035)), rw = gs.row(p, os.map(q), p.map(c => [c[0] / 2.5, -c[2] / 2.5]));
          if (pr >= 0) gs.link(pr, rw, 0, 3); pr = rw;
        }
        addM(gs, sMat);
      }
    }

    let nDecals = 0;
    /* ---- on the asphalt: the fans' graffiti and flags (dense at the famous places and along Döttinger Höhe), tar snakes, repair patches, tyre marks
       into the slower corners. One atlas; strips that follow the road 5 cm up, per road chunk, drawn after the road without writing depth ---- */
    {
      const dTex = nrDecalTex(def.napisi); dTex.anisotropy = tex.asphalt.anisotropy || 4; out.ownTex.push(dTex);
      const dMat = new THREE.MeshLambertMaterial({ map: dTex, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      const RD = rng(7731), used = new Uint8Array(N), dcs = [];   // (their own random stream: R() is not drawn from)
      const HOT = ['Brünnchen', 'Pflanzgarten', 'Karussell', 'Hohe Acht', 'Wippermann', 'Adenauer Forst', 'Breidscheid', 'Flugplatz', 'Hatzenbach', 'Schwalbenschwanz', 'Eschbach'];
      const hotD = T.names.filter(q => HOT.includes(q.n)).map(q => q.d);
      const hot = (d) => { for (const h of hotD) { const e = Math.abs(d - h); if (Math.min(e, T.len - e) < 170) return 1; } return d > 17900 && d < 19600 ? 0.8 : 0; };
      // a decal: [first sample, samples, lateral centre, half width, cell, alpha, layer, follows the racing line]; paint never overlaps paint
      const put = (i0, n, c, hw, cell, a, lay, fol) => { for (let k = 0; k <= n; k++) { const i = (i0 + k) % N; if (bowl(i) || t13(i) || (lay === 3 && used[i])) return; }
        if (lay === 3) for (let k = -2; k <= n + 2; k++) used[(i0 + k + N) % N] = 1; dcs.push([i0, n, c, hw, cell, a, lay, fol]); };
      for (let d = 260; d < T.len - 260; d += 26) {
        const i = T.idx(sAt(d)), hv = hot(d);
        if (RD() < 0.05 + 0.4 * hv) { const t = RD();
          if (t < 0.7) { const hw = 3.2 + RD() * 1.1; put(i, Math.max(2, Math.round(hw / ds)), (RD() - 0.5) * 1.6, hw, Math.floor(RD() * 16), 0.62 + RD() * 0.33, 3); }   // words (the cell's 2:1)
          else put(i, 1, (RD() - 0.5) * 4, 1.8 + RD() * 0.4, t < 0.85 ? 16 + Math.floor(RD() * 4) : 20 + Math.floor(RD() * 4), 0.7 + RD() * 0.25, 3); }   // signs, flags
        if (RD() < 0.11) put(i, 5 + Math.floor(RD() * 4), (RD() - 0.5) * 6, 1.2 + RD() * 0.6, 24 + Math.floor(RD() * 2), 0.6, 1);   // tar snakes
        if (RD() < 0.07) { const hw = 1.5 + RD() * 1.2; put(i, 4 + 2 * Math.floor(RD() * 6), (RD() < 0.5 ? -1 : 1) * (T.wAt(i) - 0.8 - hw) * RD(), hw, 28 + Math.floor(RD() * 4), 0.5, 0); }   // repair patches (worn into the old asphalt, not laid on it: a little darker than it, long, their ends thinning out)
      }
      for (const c of T.corners) if (c.sev >= 2) for (let n = RD() < 0.6 ? 2 : 1; n > 0; n--) put((c.i0 - 8 - Math.floor(RD() * 22) + N) % N, 10 + Math.floor(RD() * 5), (RD() - 0.5) * 1.2, 1.25, 26 + (RD() < 0.35 ? 1 : 0), 0.55 + RD() * 0.3, 2, true);   // tyre marks into the corner
      dcs.sort((a, b) => a[6] - b[6]);   // (patches under tar under tyre marks under paint)
      const rbs = new Map();
      for (const [i0, n, c, hw, cell, a, , fol] of dcs) {
        const key = Math.floor(i0 / CH); let rb = rbs.get(key); if (!rb) rbs.set(key, rb = new RB(true, true));
        const cu = cell % 4, cv = Math.floor(cell / 4), u0 = cu / 4 + 1 / 512, u1 = (cu + 1) / 4 - 1 / 512, vt = 1 - cv / 8 - 1 / 1024, vb = 1 - (cv + 1) / 8 + 1 / 1024, krpa = cell >= 28, ton = krpa ? 0.42 : 1, col = [ton, ton, ton, a], rob = krpa ? [ton, ton, ton, 0] : col;
        let pr = -1;
        for (let k = 0; k <= n; k++) {
          const i = (i0 + k) % N, lm = Math.max(0, T.wAt(i) - 0.5 - hw), cc = clamp((fol ? (T.gl || T.rl)[i] : 0) + c, -lm, lm), v = vb + (vt - vb) * k / n;
          const r = rb.row([Pt(i, cc - hw, 0.05), Pt(i, cc + hw, 0.05)], k % n ? [col, col] : [rob, rob], [[u0, v], [u1, v]]);
          if (pr >= 0) rb.link(pr, r, 0, 1); pr = r;
        }
      }
      for (const rb of rbs.values()) { const m = addM(rb, dMat); if (m) m.renderOrder = 0.45; }   // (ROAD DECAL ORDER: under the road's wear)
      nDecals = dcs.length;
    }

    /* ---- scenery (vertex coloured, 128 m chunks) ---- */
    yield;
    const scen = new Chunks(128), ban = new GB(true), crowdG = new GB(true);
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.9, 0.2, 0.15], [0.96, 0.82, 0.2], [0.2, 0.45, 0.9], [0.95, 0.95, 0.95], [0.2, 0.7, 0.3], [1, 0.55, 0.1], [0.15, 0.5, 0.55], [0.7, 0.2, 0.5], [0.12, 0.14, 0.2]];
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.8 });   // spectators (instanced)
    if (SC) for (const k of SC.krogi) CR.avoid(k[0], k[1], k[2]);   // (nobody stands on a side road)
    const tabor = [];   // [x, z, r]: the fans' tents and parked cars (the woods between them: the trees keep off each)
    const carPk = (x, z, rot, col) => { tabor.push([x, z, 3.4]); const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, x, y, z, rot, col); };   // (the car: parkedCar in js/world.js)
    const DR = rng(9330);   // (the camp props' own random stream: R() is not drawn from)
    const FLAGS = [[[0.08, 0.08, 0.09], [0.82, 0.1, 0.1], [0.96, 0.78, 0.06]], [[0.76, 0.1, 0.14], [0.95, 0.95, 0.95], [0.12, 0.3, 0.62]], [[0.82, 0.1, 0.12], [0.95, 0.95, 0.95], [0.82, 0.1, 0.12]], [[0.08, 0.08, 0.09], [0.97, 0.82, 0.06], [0.84, 0.12, 0.14]]];   // stripes: German, Dutch, Austrian, Belgian (upright)
    const flagPole = (g, x, y, z, rot, k) => { const c = Math.cos(rot), s = Math.sin(rot), F = FLAGS[k % FLAGS.length]; cyl(g, x, y - 0.2, z, 0.05, 6.4, 5, [0.86, 0.86, 0.88]);
      API.flags.add(x + c * 0.05, y + 6.16, z + s * 0.05, rot, k % FLAGS.length === 3 ? { up: F } : F, 1.5, 0.96); };   // (the cloth waves: js/world-zastave.js)
    const tent = (x, z, rot, col) => {   // the fans' camp, by hash: a dome tent, a ridge tent, a gazebo or a caravan; now and then a flag on a pole beside it
      tabor.push([x, z, 3.6]); const g = scen.get(x, z), y = nrGround(x, z), h = crH(x, z, 31), c = Math.cos(rot), s = Math.sin(rot), dk = [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72], dark = [0.16, 0.2, 0.26];
      if (h < 0.34) nrLump(g, x, y + 0.05, z, 1.5, 0.78, col, DR, 0.05);
      else if (h < 0.56) gable(g, x, y, z, 3.4, 2.4, 1.35, rot, col, dk);
      else if (h < 0.78) { for (const [a, b] of [[1.45, 1.45], [1.45, -1.45], [-1.45, 1.45], [-1.45, -1.45]]) cyl(g, x + c * a - s * b, y - 0.1, z + s * a + c * b, 0.04, 2.25, 4, [0.86, 0.86, 0.88]);
        cone(g, x, y + 2.1, z, 2.2, 0.8, 4, col, [0.97, 0.97, 0.95], rot + Math.PI / 4); }
      else { box(g, x, y + 0.3, z, 5.4, 2.1, 2.2, rot, [0.93, 0.92, 0.88], [0.84, 0.84, 0.82], true); box(g, x, y + 1.05, z, 5.44, 0.22, 2.24, rot, col, null, true);
        for (const [a, L] of [[1.2, 1.3], [-1.4, 0.9]]) box(g, x + c * a, y + 1.55, z + s * a, L, 0.5, 2.26, rot, dark, null, true);
        for (const a of [-1.0, 0.6]) box(g, x + c * a, y, z + s * a, 0.6, 0.6, 2.3, rot, [0.08, 0.08, 0.09], null, true); }
      if (crH(x, z, 32) < 0.3) { const fx = x + c * 2.6 - s * 1.6, fz = z + s * 2.6 + c * 1.6; flagPole(g, fx, nrGround(fx, fz), fz, rot + 1.2, Math.floor(crH(x, z, 33) * 4)); }
    };
    const board = (cx, cy, cz, tx, tz, W, H, cellK) => {   // text board (bottom centre cx, cy, cz) facing -t (read by cars driving along +t), a dark back behind it
      const [u0, v0, u1, v1] = nrAUV(cellK), ux = tz, uz = -tx, hw = -W / 2, W1 = [1, 1, 1];   // (the text's left edge on the driver's left)
      const A = [cx - ux * hw, cy, cz - uz * hw], B = [cx + ux * hw, cy, cz + uz * hw], C = [B[0], cy + H, B[2]], D = [A[0], cy + H, A[2]];
      ban.quadO(A, B, C, D, W1, [cx + tx, cy + H / 2, cz + tz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      box(scen.get(cx, cz), cx + tx * 0.06, cy - 0.02, cz + tz * 0.06, 0.08, H + 0.04, W + 0.04, Math.atan2(tz, tx), [0.3, 0.31, 0.33], null, true);
    };
    // the walls beside the track (def.javne, kind 3) as drawn: a point the map has nearer than the game's barrier line stands 0.8 m behind that line
    const zidK = (p) => { const n = nrNear(p[0], p[1]), i = n.i; if (i < 0) return p; const d = (n.lat > 0 ? T.br[i] : T.bl[i]) + 0.8 - Math.abs(n.lat), sg = n.lat > 0 ? 1 : -1;
      return d > 0 ? [p[0] + T.nx[i] * sg * d, p[1] + T.nz[i] * sg * d] : p; };
    const zidT = (def.javne || []).filter(e => e[0] === 3).map(e => { const q = e[2], c = [];   // (in the pieces of up to 3 m it is built from, below)
      for (let k = 0; k + 3 < q.length; k += 2) { const n = Math.max(1, Math.ceil(Math.hypot(q[k + 2] - q[k], q[k + 3] - q[k + 1]) / 3)); for (let j = k ? 1 : 0; j <= n; j++) c.push(zidK([q[k] + (q[k + 2] - q[k]) * j / n, q[k + 1] + (q[k + 3] - q[k + 1]) * j / n])); }
      return c; });
    const zidOd = (s, side) => { const [x0, z0, i] = onSide(s, side, 0), ux = T.nx[i] * side, uz = T.nz[i] * side; let bt = -1;   // how far behind the barrier such a wall crosses the normal at s (-1: none within 8 m)
      for (const c of zidT) for (let k = 0; k + 1 < c.length; k++) { const a = c[k], b = c[k + 1], vx = b[0] - a[0], vz = b[1] - a[1], dn = ux * vz - uz * vx; if (Math.abs(dn) < 1e-6) continue;
        const t = ((a[0] - x0) * vz - (a[1] - z0) * vx) / dn, f = ((a[0] - x0) * uz - (a[1] - z0) * ux) / dn; if (f >= 0 && f <= 1 && t > -1 && t < 8 && (bt < 0 || t < bt)) bt = Math.max(0, t); }
      return bt; };
    const signPost = (s, side, extra, cellK, W, H, y0) => {   // a board on two posts beside the track, facing the traffic (where a wall would run through it: behind the wall and above it)
      const zd = zidOd(s, side); if (zd >= 0 && zd > extra - W / 2 - 0.4 && zd < extra + W / 2 + 0.4) { extra = zd + 0.45 + W / 2; y0 = Math.max(y0, 1.8); }
      const [x, z, i] = onSide(s, side, extra), y = nrGround(x, z), g = scen.get(x, z), nx = T.nx[i], nz = T.nz[i];
      for (const o of [-W / 2 + 0.2, W / 2 - 0.2]) box(g, x + nx * o + T.tx[i] * 0.16, y - 0.3, z + nz * o + T.tz[i] * 0.16, 0.1, y0 + H + 0.3, 0.1, T.hd[i], [0.55, 0.56, 0.58]);
      board(x, y + y0, z, T.tx[i], T.tz[i], W, H, cellK); exclPush(x, z, 3);
    };
    const roomSide = (s) => { let l = 0, r = 0; for (let d = -30; d <= 30; d += 6) { const i = T.idx(s + d); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    const nm = T.names.map(q => q.n);
    const atlas = nrAtlas(nm), BAN = 20 + nm.length;

    /* ---- START / FINISH at T13: gantry with the start lights, concrete walls, flags, the T13 grandstand ---- */
    {
      const TB = World.table ? World.table.on(out, T, { ring: true, name: ['NÜRBURG', '#f4f3ee', '#1a1c20', '#c8102e'], at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, spR = vBoksih(0) ? bxRob(0) + 0.6 : span, nx = T.nx[i], nz = T.nz[i], gray = [0.2, 0.22, 0.26];
      if (TB) TB.frame(0, i, { aL: -span, aR: spR, wall: vBoksih(0) ? 1 : 0, mid: 0 });
      else {
        for (const sd of [-1, 1]) { const o = sd > 0 ? spR : -span; box(g, x + nx * o, gy - 0.3, z + nz * o, 0.8, 7.9, 0.8, h, gray); }   // (on the pit side the leg stands past the pit lane)
        box(g, x + nx * (spR - span) / 2, gy + 6.4, z + nz * (spR - span) / 2, 1.1, 1.3, span + spR + 0.8, h, [0.14, 0.15, 0.18], [0.24, 0.25, 0.3]);
        box(g, x, gy + 5.2, z, 0.5, 1.4, 5.2, h, [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, gy + 7.95, z + nz * o); m.rotation.y = -h; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
        board(x - T.tx[i] * 0.6, gy + 6.45, z - T.tz[i] * 0.6, T.tx[i], T.tz[i], span * 2 - 2, 1.2, BAN);
      }
      exclPush(x, z, span + 6);
      for (let d = -220; d < 160; d += 14) for (const side of [-1, 1]) {   // flag poles behind the walls (and past the pit lane)
        const [px, pz, ii] = onSide(sAt(d), side, side > 0 && vBoksih(d) ? bxRob(d) + 0.5 - T.br[T.idx(sAt(d))] : 2.2), py = nrGround(px, pz), gg = scen.get(px, pz), fc = fans[Math.floor(R() * fans.length)]; if (side > 0 && vBoksih(d) && d > BX.tribuna[0] && d < BX.tribuna[1]) continue; CR.avoid(px, pz, 0.45);   // (none on the seats of the grandstand by the pit lane)
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [fc], 1.2, 0.8);   // (waving)
      }
      for (let d = -210, n = 0; d < 150; d += 30, n++) for (const side of [-1, 1]) {   // banners on the walls of the straight: NÜRBURG, EIFEL, DEUTSCHLAND
        const s0 = sAt(d), a0 = T.idx(s0), b0 = T.idx(s0 + 3.6), [u0, v0, u1, v1] = nrAUV(BAN + 1 + (n + (side > 0 ? 1 : 0)) % 3);
        const Wp = (ii, yy) => { const o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 0.1); return [T.px[ii] + T.nx[ii] * o, T.hy[ii] + yy + nrBankY(ii, o), T.pz[ii] + T.nz[ii] * o]; };
        const A = Wp(a0, 0.1), ins = [A[0] + T.nx[a0] * side * 2, A[1], A[2] + T.nz[a0] * side * 2];
        ban.quadO(A, Wp(b0, 0.1), Wp(b0, 0.98), Wp(a0, 0.98), [1, 1, 1], ins, side > 0 ? [[u1, v0], [u0, v0], [u0, v1], [u1, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      }
    }

    /* ---- buildings (OpenStreetMap footprints near the track) and the T13 grandstand ---- */
    // (the buildings from NR_BLD0 on, added later, draw from a stream of their own: the forest and the older buildings stay as they were)
    // (and they keep the trees off after the forest's draws, nrLate in plant() below, not through excl: an excluded spot would shift the shared stream)
    let nBld = 0; const crB0 = excl.length, R0 = R, RN = rng(9450), NR_BLD0 = 136, nrLate = [], nrLateB = [];
    yield;
    // (the houses: the builder of js/world-stavbe.js with Germany's kit, where the track has it; the halls and the grandstand stay here)
    const HS = World.stavbe ? World.stavbe.setup({ Chunks, list: def.bld || [], T, near: nrNear, gH: nrGround }) : null; let bi = -1;
    // (the ground round the houses: the map's car parks and unpaved ways and, where the map has nothing at a house, a modest yard, driveway and
    // trodden strip; js/world-stavbe.js okolica. The trees and the fans' camp keep off it and off the ways of def.yard)
    const OK = World.stavbe && World.stavbe.okolica ? World.stavbe.okolica({ Chunks, T, near: nrNear, gH: nrGround, yard: def.yard }) : null;
    for (const [bx, bz, L, W, ang, H, k] of def.bld || []) {
      const late = ++bi >= NR_BLD0, R = late ? RN : R0;
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[L / 2, W / 2], [L / 2, -W / 2], [-L / 2, W / 2], [-L / 2, -W / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      let clash = false, y0 = 1e9, dnH = 1e9, riH = -1;   // (dnH, riH: how far beyond the road's barrier the house stands, the nearest sample)
      for (const [cx, cz] of corners.concat([[bx, bz]])) { const n = nrNear(cx, cz); if (n.i >= 0 && n.dd < 1.5) clash = true; if (n.i >= 0 && n.dd < dnH) { dnH = n.dd; riH = n.i; } y0 = Math.min(y0, nrGround(cx, cz)); }
      if (clash) continue;
      const g = scen.get(bx, bz); nBld++; CR.block(bx, bz, L, W, ang);   // (nobody stands inside it)
      if (k === 2) {   // grandstand: tiers climbing away from the track, a crowd on every tier, roof on pillars
        const n = nrNear(bx, bz), i = n.i, tx0 = T.px[i] - bx, tz0 = T.pz[i] - bz, fa = (tx0 * -sa + tz0 * ca) > 0 ? 1 : -1;   // +1: the front faces the local +b axis
        const tiers = 9, dep = W / tiers;
        for (let t = 0; t < tiers; t++) { const b = fa * (W / 2 - (t + 0.5) * dep), cx = bx - sa * b, cz = bz + ca * b, hgt = 0.9 + t * 0.85;
          box(g, cx, y0, cz, L, hgt, dep, ang, [0.62, 0.63, 0.66], [0.52, 0.53, 0.57]);
          const b0 = b - fa * dep * 0.5, b1 = b + fa * dep * 0.5, yy = y0 + hgt + 0.02, A = [bx - ca * L / 2 - sa * b0, yy, bz - sa * L / 2 + ca * b0], B = [bx + ca * L / 2 - sa * b0, yy, bz + sa * L / 2 + ca * b0], C = [bx + ca * L / 2 - sa * b1, yy, bz + sa * L / 2 + ca * b1], D = [bx - ca * L / 2 - sa * b1, yy, bz - sa * L / 2 + ca * b1];
          crowdG.quadUp(A, B, C, D, [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]], [[0, t * 0.11], [L / 12, t * 0.11], [L / 12, t * 0.11 + 0.1], [0, t * 0.11 + 0.1]]); }
        const bb = -fa * (W / 2 + 0.3); box(g, bx - sa * bb, y0, bz + ca * bb, L, 9.6, 0.6, ang, [0.55, 0.56, 0.6]);
        for (let a = -L / 2; a <= L / 2 + 0.1; a += L / 8) { const px = bx + ca * a - sa * bb * 0.96, pz = bz + sa * a + ca * bb * 0.96; box(g, px, y0, pz, 0.45, 12.2, 0.45, ang, [0.86, 0.87, 0.9]); }
        const rb = -fa * (W / 2 - W * 0.3); for (let a = -L / 2, st = 0; a < L / 2 - 0.1; a += L / 12, st++) { const px = bx + ca * (a + L / 24) - sa * rb, pz = bz + sa * (a + L / 24) + ca * rb; box(g, px, y0 + 12.2, pz, L / 12 + 0.02, 0.4, W * 0.62, ang, [0.8, 0.82, 0.86], st % 2 ? [0.94, 0.95, 0.96] : [0.14, 0.4, 0.2]); }
        exclPush(bx, bz, Math.max(L, W) / 2 + 8);
      } else if (k === 1) {   // industrial hall: metal walls, flat roof
        const hh = H || 8 + R() * 3, wc = vary([0.62, 0.66, 0.7], R, 0.12);
        box(g, bx, y0 - 0.4, bz, L, hh + 0.4, W, ang, wc, [0.5, 0.52, 0.55]);
        if ((def.haleOkna || []).includes(bi)) {   // windows, doors and a gate on the walls (where they are is an estimate: not in the sources; no draws)
          const okno = [0.2, 0.27, 0.34], vrata = [0.44, 0.47, 0.52], rob = [0.86, 0.87, 0.88];
          for (const [len, dep, al] of [[L, W, 0], [W, L, Math.PI / 2]]) for (const f of [-1, 1]) {
            const n = Math.max(2, Math.round(len / 4.6)), kv = Math.floor(n * 0.3), kd = Math.floor(n * 0.7);
            const c1 = Math.cos(ang + al), s1 = Math.sin(ang + al), dal = (b) => (a, w, y, h, col) => box(g, bx + c1 * a - s1 * b, y, bz + s1 * a + c1 * b, w, h, 0.08, ang + al, col);
            const zad = dal(f * (dep / 2 + 0.02)), spr = dal(f * (dep / 2 + 0.05));
            for (let q = 0; q < n; q++) { const a = (q + 0.5) / n * len - len / 2, b = f * dep / 2, y = Math.max(y0, nrGround(bx + c1 * a - s1 * b, bz + s1 * a + c1 * b)), vrh = y0 + hh - 0.3;
              if (q === kv || q === kd) { const w = q === kv ? 3.4 : 1.1, h = Math.min(q === kv ? 2.5 : 2.1, vrh - y); if (h < 1.8) continue; zad(a, w + 0.24, y - 0.1, h + 0.22, rob); spr(a, w, y - 0.1, h + 0.1, vrata); }
              else { const yo = y + 1.2, h = Math.min(1.1, vrh - yo); if (h < 0.5) continue; zad(a, 2.44, yo - 0.12, h + 0.24, rob); spr(a, 2.2, yo, h, okno); } }
          }
        }
        exclPush(bx, bz, Math.max(L, W) / 2 + 4);
      } else {   // house: rendered walls, a pitched roof along the long side (kind 3: a ruin, below; the same draws from R as a house, so that the others stay as they were)
        const hh = H || 5.6 + R() * 2.2, walls = [[0.93, 0.9, 0.84], [0.96, 0.95, 0.92], [0.86, 0.82, 0.74], [0.9, 0.86, 0.8]], roofs = [[0.32, 0.3, 0.32], [0.46, 0.22, 0.16], [0.24, 0.24, 0.27]], uw = R();
        if (k !== 3 && k !== 4 && HS && L * W < 1500) {   // (the builder's house: the same three draws as below, so that all else in the world stays where it was)
          // (a small footprint is a shed or a garage unless the map says it is high; its height and every house's floors are the builder's to
          // decide, by the map's height where it has one)
          const small = L * W < 45;
          HS.put({ x: bx, z: bz, L, W, ang, y0, hh: small && !H ? 0 : hh, type: small && !(H > 3.6) ? 'small' : 'house', u: [uw, R(), R()], dn: dnH, ri: riH, id: bi });
          if (late) { nrLate.push([bx, bz, Math.max(L, W) / 2 + 3]); nrLateB.push([bx, bz, L, W, ca, sa]); } else exclPush(bx, bz, Math.max(L, W) / 2 + 3);
          continue;
        }
        const wc = vary(walls[Math.floor(uw * walls.length)], R, 0.06), rc = L * W < 1500 ? roofs[Math.floor(R() * roofs.length)] : null;
        if (k === 3 || k === 4) {   // a ruin (OpenStreetMap: historic=ruins): stone walls without a roof, broken to uneven heights, here and there down to the sills (kind 4: its annex, open towards the main wing on +b)
          const wall = (a0, b0, a1, b1) => { const len = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(len / 2.6));
            for (let q = 0; q < n; q++) { const a = a0 + (a1 - a0) * (q + 0.5) / n, b = b0 + (b1 - b0) * (q + 0.5) / n, x = bx + ca * a - sa * b, z = bz + sa * a + ca * b, kk = 0.86 + crH(x, z, 173) * 0.24;
              box(g, x, nrGround(x, z) - 0.4, z, len / n + 0.02, (crH(x, z, 171) < 0.16 ? 0.9 : 2.3 + crH(x, z, 172) * 3.3) + 0.4, 0.55, ang + (a1 === a0 ? Math.PI / 2 : 0), [0.6 * kk, 0.57 * kk, 0.51 * kk], [0.5, 0.48, 0.44]); } };
          wall(-L / 2, -W / 2, L / 2, -W / 2); wall(-L / 2, -W / 2, -L / 2, W / 2); wall(L / 2, -W / 2, L / 2, W / 2); if (k === 3) { wall(-L / 2, W / 2, L / 2, W / 2); wall(L * 0.12, -W / 2, L * 0.12, W / 2); }
        } else {
          box(g, bx, y0 - 0.4, bz, L, hh + 0.4, W, ang, wc, null, true);
          if (rc) gable(g, bx, y0 + hh, bz, L + 0.6, W + 0.6, Math.min(4.2, W * 0.42), ang, rc, [0.8, 0.78, 0.74]);
          else box(g, bx, y0 + hh, bz, L, 0.5, W, ang, [0.5, 0.5, 0.52]);
        }
        if (late) { nrLate.push([bx, bz, Math.max(L, W) / 2 + 3]); nrLateB.push([bx, bz, L, W, ca, sa]); } else exclPush(bx, bz, Math.max(L, W) / 2 + 3);
      }
    }

    const crB1 = excl.length;
    /* ---- bridges: the track on bridges over the roads (concrete parapets above), and two bridges over the track ---- */
    for (const [x, z, wd = 6.5, za = 0.75] of def.brU || []) {   // (wd: the deck's width; za: the piers' face, m behind the barrier line)
      const i = T.nearestIdx(x, z), hd = T.hd[i], cx = T.px[i], cz = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L = T.bl[i] + T.br[i] + 14, off = (T.br[i] - T.bl[i]) / 2, g = scen.get(cx, cz);
      const mx = cx + nx * off, mz = cz + nz * off;
      box(g, mx, y + 6.6, mz, wd, 1.1, L, hd, [0.64, 0.64, 0.62], [0.52, 0.5, 0.46]);   // deck (a forest road over the track)
      for (const f of [-1, 1]) box(g, mx + T.tx[i] * (wd / 2 - 0.15) * f, y + 7.7, mz + T.tz[i] * (wd / 2 - 0.15) * f, 0.25, 1.0, L, hd, [0.7, 0.7, 0.68]);   // parapets
      for (const sd of [-1, 1]) { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + za + 2.25), px = cx + nx * o, pz = cz + nz * o, gy = Math.min(nrGround(px, pz), y);   // abutments
        box(g, px, gy - 1, pz, wd + 0.5, y + 6.6 - gy + 1, 4.5, hd, [0.6, 0.6, 0.58], [0.5, 0.5, 0.48]); }
      board(mx - T.tx[i] * (wd / 2 + 0.05), y + 6.62, mz - T.tz[i] * (wd / 2 + 0.05), T.tx[i], T.tz[i], Math.min(16, L - 4), 1.05, BAN + 1);
      exclPush(mx, mz, L / 2 + 6);
    }
    // (on the road down in a cutting, or within m of its edge: the roadside plants keep off it on both sides of the track)
    const naSpodnji = (x, z, m) => { for (const b of P.br) { const dx = x - b.x, dz = z - b.z, l = dx * b.nx + dz * b.nz; if (Math.abs(dx * b.tx + dz * b.tz) < 3.6 + m && l > -b.r0 - m && l < b.r1 + m) return true; } return false; };
    const bankine = [], bregovi = [];
    for (const b of P.br) {   // the track on a bridge over a road: the deck under the road and its verges, the abutments, and the road down in its cutting (nrH)
      const i = b.i, hd = T.hd[i], Wd = T.bl[i] + T.br[i] + 7, off = (T.br[i] - T.bl[i]) / 2, cx = b.x + b.nx * off, cz = b.z + b.nz * off, g = scen.get(cx, cz);
      let y = 1e9; for (let k = -4; k <= 4; k++) y = Math.min(y, T.hy[(i + k + N) % N]);   // (the deck stays under the road on a gradient: its top at the lowest point of the span)
      box(g, cx, y - 1.8, cz, 13, 1.3, Wd, hd, [0.6, 0.6, 0.58], [0.56, 0.56, 0.54]);   // (0.5 m under the road: also under the verges' outer slope)
      for (const f of [-1, 1]) box(g, cx + b.tx * 7.3 * f, b.y - 0.6, cz + b.tz * 7.3 * f, 2.6, y - 1.8 - b.y + 0.6, Wd, hd, [0.55, 0.55, 0.53], null, true);
      if ((def.portal || []).some(q => T.nearestIdx(q[0], q[1]) === i)) for (const sl of [-1, 1]) {   // a concrete portal at both ends: a front wall with a coping, two wing walls along the slopes of the cutting (its look is an estimate; the slopes are the measured ones, nrH)
        const l0 = sl > 0 ? T.br[i] + 3.6 : -(T.bl[i] + 3.6), Q = (al, l) => [b.x + b.nx * l + b.tx * al, b.z + b.nz * l + b.tz * al], bt = [0.5, 0.5, 0.48], vn = [0.56, 0.56, 0.54], vrh = y - 0.45;
        for (const f of [-1, 1]) { const [x, z] = Q(f * 9.3, l0); box(g, x, b.y - 0.8, z, 6.6, vrh - b.y + 0.8, 0.6, hd, bt, null, true); }
        { const [x, z] = Q(0, l0); box(g, x, y - 1.95, z, 12.1, vrh - y + 1.95, 0.6, hd, bt); }
        { const [x, z] = Q(0, l0 + sl * 0.06); box(g, x, vrh, z, 25.6, 0.24, 0.9, hd, vn); }
        for (const f of [-1, 1]) { const hw = 0.23, wl = Math.hypot(3.4, 8), at = (t) => { const al = f * (6.1 + t * 3.4), l = l0 + sl * (0.3 + t * 8), [x, z] = Q(al, l);   // (a wing: a sloping top in one line, 6 pieces along the slope)
            const na = f * 8 / wl * hw, nl = -sl * 3.4 / wl * hw, a = Q(al - na, l - nl), c = Q(al + na, l + nl), top = Math.max(lerp(vrh, b.y + 1.6, t), Math.min(nrGround(x, z) + 0.25, vrh)); return { x, z, a, c, top }; };
          const lo = b.y - 0.8, V = (q, y) => [q[0], y, q[1]];
          for (let q = 0; q < 6; q++) { const A = at(q / 6), B = at((q + 1) / 6), M = [(A.x + B.x) / 2, (lo + Math.min(A.top, B.top)) / 2, (A.z + B.z) / 2];
            g.quadO(V(A.a, lo), V(B.a, lo), V(B.a, B.top), V(A.a, A.top), bt, M); g.quadO(V(A.c, lo), V(B.c, lo), V(B.c, B.top), V(A.c, A.top), bt, M);
            g.quadO(V(A.a, A.top), V(B.a, B.top), V(B.c, B.top), V(A.c, A.top), vn, M); nrLate.push([A.x, A.z, 2.6]);
            if (q === 5) g.quadO(V(B.a, lo), V(B.c, lo), V(B.c, B.top), V(B.a, B.top), bt, M); } }
        for (let al = -12; al <= 12; al += 3) { const [x, z] = Q(al, l0 + sl * 1); nrLate.push([x, z, 2.6]); }
      }
      // the road: level across, on the smoothed upper envelope of the 8 m terrain (the foot of the cutting's slopes reaches into its width: laid on the ground
      // itself its edge had teeth); a paler edge, and a grass shoulder down into the ground on both sides
      const Q = (al, l) => [b.x + b.nx * l + b.tx * al, b.z + b.nz * l + b.tz * al], nR = Math.round((b.r0 + b.r1) / 2), dl = (b.r0 + b.r1) / nR;
      const okno = (A, f) => A.map((_, k) => f(A.slice(Math.max(0, k - 4), k + 5)));
      const top = []; for (let k = 0; k <= nR; k++) { let m = -1e9; for (let al = -3.9; al <= 3.91; al += 0.6) m = Math.max(m, nrGround(...Q(al, k * dl - b.r0))); top.push(m); }
      const sred = v => v.reduce((p, q) => p + q, 0) / v.length, S = okno(top, sred), dv = okno(okno(top.map((h, k) => Math.max(0, h - S[k])), v => Math.max(...v)), sred), Y = S.map((h, k) => h + dv[k]);   // (the mean, lifted by the highest bump about it: never under the ground, and no higher on the ramps)
      const rb = new RB(true), gb = [], e = [0.95, 0.95, 0.92], m = [0.74, 0.74, 0.76]; let pr = -1;
      for (let k = 0; k <= nR; k++) {   // (rows across the road, from +t to -t: up-facing as the rows advance along +n)
        const l = k * dl - b.r0, y = Y[k] + 0.08, at = (al, h) => { const [x, z] = Q(al, l); return [x, h, z]; };
        const r = rb.row([3.6, 3.2, -3.2, -3.6].map(al => at(al, y)), [e, m, m, e], [3.6, 3.2, -3.2, -3.6].map(al => [(al + 3.6) / 8, l / 8])); if (pr >= 0) rb.link(pr, r, 0, 3); pr = r;
        const rob = (f) => { let w = 5; const h = () => y - 0.1 - (w - 4.4) * 0.6; while (w < 11 && h() > nrGround(...Q(f * w, l)) - 0.15) w += 0.5; return [at(f * w, h()), at(f * 4.4, y - 0.1), at(f * 3.55, y - 0.01)]; };   // (the shoulder: 1 : 1.7 down until it is under the ground)
        gb.push([...rob(1), ...rob(-1).reverse()]);
      }
      for (let l = -b.r0; l <= b.r1 + 0.01; l += 4) if (Math.round(l) % 12 === 1) exclPush(...Q(0, l), 8);   // (the trees keep off; l < 0 never matches: there nrLate, so that the forest's draws stay)
      for (let l = -b.r0; l < 0; l += 12) nrLate.push([...Q(0, l), 8]);
      addM(rb, aMat).userData.rob = true; bankine.push(gb);   // (rob: lies on the ground, no roof to the animals' test of a free place; the shoulders are coloured with the terrain, after the forest)
    }

    /* ---- marshal posts, km boards, corner-name boards, braking boards, chevrons ---- */
    const numTex = nrNumTex(); out.ownTex.push(numTex); const numC = new Chunks(512, true);
    const mPosts = [];   // (the marshal posts: the race day's marshals stand at them, js/world-nring-dan.js)
    for (let d = 260, k = 0, np = 0; d < T.len - 250; d += 250, k++) {   // marshal post: a white hut with a pitched roof, its number, two amber warning lights and a flag pole
      const s = sAt(d), side = k % 2 ? roomSide(s) : -roomSide(s), [x, z, i] = onSide(s, side, 2.4), y = nrGround(x, z), g = scen.get(x, z), hd = T.hd[i], tx = T.tx[i], tz = T.tz[i], nx = T.nx[i] * side, nz = T.nz[i] * side;
      if (excluded(x, z)) continue;
      box(g, x, y - 0.2, z, 2.4, 2.5, 2.2, hd, [0.94, 0.94, 0.92], null, true); gable(g, x, y + 2.3, z, 2.8, 2.6, 0.72, hd, [0.3, 0.32, 0.36], [0.92, 0.92, 0.9]);
      box(g, x - nx * 0.4, y + 1.0, z - nz * 0.4, 1.6, 0.6, 2.25, hd, [0.2, 0.28, 0.36], null, true);   // window
      box(g, x - tx * side * 0.78 - nx * 1.13, y + 1.84, z - tz * side * 0.78 - nz * 1.13, 0.5, 0.24, 0.06, hd, [0.1, 0.1, 0.11], null, true);   // the light panel (beside the number)
      for (const a of [-0.12, 0.12]) box(g, x - tx * side * (0.78 + a) - nx * 1.16, y + 1.9, z - tz * side * (0.78 + a) - nz * 1.16, 0.12, 0.12, 0.04, hd, [1, 0.74, 0.12], null, true);
      const [u0, v0, u1, v1] = nrNUV(np++ % 128), lx = tx * side * 0.26, lz = tz * side * 0.26, px = x - nx * 1.13, pz = z - nz * 1.13;   // the number above the window, facing the road
      numC.get(px, pz).quadO([px + lx, y + 1.72, pz + lz], [px - lx, y + 1.72, pz - lz], [px - lx, y + 2.24, pz - lz], [px + lx, y + 2.24, pz + lz], [1, 1, 1], [x, y + 1.9, z], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      const fx = x + tx * 1.8, fz = z + tz * 1.8; cyl(g, fx, y, fz, 0.05, 4.2, 5, [0.85, 0.85, 0.87]); API.flags.add(fx, y + 4, fz, hd, [[0.98, 0.84, 0.1]], 0.9, 0.6);
      exclPush(x, z, 5); mPosts.push({ s, side });
    }
    numC.addTo(root, new THREE.MeshLambertMaterial({ map: numTex }), false, true);
    for (let km = 1; km <= 20; km++) { const s = sAt(km * 1000); signPost(s, roomSide(s), 1.4, km - 1, 1.9, 0.48, 1.1); }
    T.names.forEach((q, k) => { const s = sAt(q.d - 55); signPost(s, roomSide(s), 1.6, 20 + k, 3.2, 0.8, 1.2); });
    let lastC = -1e9;
    for (const c of T.corners) {   // braking boards 300, 200, 100 m before the bends at the end of a fast approach (not right after another bend); chevrons round the outside of the tightest ones
      const d0 = dS(c.i0 * ds), prev = lastC; if (c.sev >= 2) lastC = d0; if (c.sev < 2 || d0 < 400 || d0 > T.len - 250) continue;
      let str = 0; for (let k = 20; k <= 160; k += 4) if (Math.abs(T.k[(c.i0 - k + N) % N]) < 1 / 260) str++;
      if (str >= 21 && d0 - prev > 160) {   // (one set a corner and none across another: not where Track.brakeBoards has the corner's boards, nor a board with another corner, or another corner's boards' entry, between it and its own; its place stays clear, so the rest of the scenery stands as before)
        const side = roomSide(sAt(d0 - 200)), bb = T.brakeBoards(), own = bb.some(z => Math.abs(z.d0 - d0) < 60), cez = (m) => prev > d0 - m || bb.some(z => z.d0 > d0 - m && z.d0 < d0 - 60);
        [300, 200, 100].forEach((m, n) => { const s = sAt(d0 - m), out1 = own || cez(m), b = out1 ? null : T.looseBoard(m, s, side);   // (b: inside the barrier, knockable: as js/world-rbring.js)
          if (!out1 && !b) return signPost(s, side, 1.2, BAN + 4 + n, 1.5, 0.42, 0.75);
          const [x, z] = onSide(s, side, 1.2); exclPush(x, z, 3); if (b && !b.dup) (out.bbOwn || (out.bbOwn = [])).push(b); });
      }
      if (c.minR < 38 && c.i1 > c.i0) for (let s = c.i0 * ds + 6; s < c.i1 * ds; s += 11) signPost(s, c.dir > 0 ? -1 : 1, 0.9, BAN + (c.dir > 0 ? 7 : 8), 1.9, 0.48, 0.35);
    }

    /* ---- spectators, fans' tents and cars at the famous places (no catch fences: none where the map has none, decided 23. 12.) ---- */
    const FANS = { 'Brünnchen': 3, 'Pflanzgarten': 3, 'Karussell': 3, 'Wippermann': 2, 'Hohe Acht': 2, 'Adenauer Forst': 2, 'Breidscheid': 2, 'Flugplatz': 2, 'Hatzenbach': 2, 'Schwalbenschwanz': 2, 'Kesselchen': 1, 'Galgenkopf': 1, 'Eschbach': 1, 'Metzgesfeld': 1, 'Ex-Mühle': 1, 'Bergwerk': 1, 'Fuchsröhre': 1, 'Aremberg': 1, 'Klostertal': 1, 'Quiddelbacher Höhe': 1, 'Döttinger Höhe': 1 };
    const tcols = [[0.85, 0.16, 0.14], [0.15, 0.36, 0.8], [0.95, 0.75, 0.12], [0.2, 0.62, 0.3], [0.92, 0.92, 0.9], [0.55, 0.3, 0.7]];
    // (the ways to the houses, def.yard from def.houseWays on (tools/dovozi-osm.mjs): the fans' camp keeps off them)
    const waySeg = []; if (def.houseWays >= 0) for (const w of (def.yard || []).slice(def.houseWays)) if (w[0] < 2) for (let j = 1; j + 3 < w.length; j += 2) waySeg.push([w[j], w[j + 1], w[j + 2] - w[j], w[j + 3] - w[j + 1], w[0] ? 1 : 2]);
    const onWay = (x, z, r) => { for (const [ax, az, ux, uz, hw] of waySeg) { const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), dx = x - ax - ux * t, dz = z - az - uz * t; if (dx * dx + dz * dz < (hw + r) * (hw + r)) return true; } return false; };
    let nFans = 0; const crE0 = excl.length, camps = [];
    for (const q of T.names) {
      const wgt = FANS[q.n]; if (!wgt) continue;
      const sm = sAt(q.d), side = roomSide(sm), half = 18 + wgt * 12;
      for (let s = sm - half; s < sm + half; s += 1.15) for (let row = 0; row < wgt; row++) {
        if (R() > 0.72 - row * 0.12) continue;
        const ex = 2.4 + row * 1.2 + (R() - 0.5) * 0.4, [x, z] = onSide(s, side, ex); if (nrNear(x, z).dd < 1.2 || nrSlope(x, z) > 0.8) continue;
        const sc = fans[Math.floor(R() * fans.length)]; R();   // (two draws, as the old merged figure)
        crowdAt(CR, s, side, ex, x, z, { col: sc, sit: 0.25, flag: 0.08 }, row, (a, b) => nrNear(a, b).dd >= 1.2 && nrSlope(a, b) <= 0.8); nFans++;
      }
      if (wgt >= 2) for (let k = 0; k < wgt * 5; k++) {   // camping in the woods behind the crowd (the 24 h race tradition)
        const s = sm + (R() - 0.5) * half * 2, e0 = 9 + R() * 22, [x, z, i] = onSide(s, side, Math.max(e0, 7.7 + wgt * 1.2 + (e0 - 9) * 0.2)); if (nrSlope(x, z) > 0.45) continue;   // (3 m behind the camp's site fences, js/world-nring-dan.js: a tent stood through one, 15.1 km)
        // (not on a way to a house nor on the ground round one: the draws as ever, so that the other tents and cars stay where they were)
        const way = onWay(x, z, 3.2) || (OK && OK.on(x, z, 2)) || tabor.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.4);   // (nor into a tent or a car already there)
        if (R() < 0.55) { const rot = T.hd[i] + (R() - 0.5) * 0.6, col = tcols[Math.floor(R() * tcols.length)]; if (!way) tent(x, z, rot, col); }
        else { const rot = T.hd[i] + (R() - 0.5) * 0.8, col = vary(fans[Math.floor(R() * fans.length)], R, 0.2); 
          // (not into a building added later: its corner stood in the car, Breidscheid; 3.2 m: the car's half diagonal and room to walk round; the same draws whether it is parked or not)
          if (!way && !nrLateB.some(([bx, bz, L, W, ca, sa]) => Math.abs((x - bx) * ca + (z - bz) * sa) < L / 2 + 3.2 && Math.abs((z - bz) * ca - (x - bx) * sa) < W / 2 + 3.2)) carPk(x, z, rot, col); }
      }
      const [ex, ez] = onSide(sm, side, 14); exclPush(ex, ez, half + 10); excl[excl.length - 1].breg = true; camps.push(excl[excl.length - 1]);
    }
    for (const q of T.names) {   // the fans' scaffold towers behind the camps (two at the big three, one at the other big places), a banner in their colours on top
      const wgt = FANS[q.n] || 0; if (wgt < 2) continue; const sm = sAt(q.d), side = roomSide(sm);
      for (const f of wgt >= 3 ? [-1, 1] : [1]) {
        const [x, z, i] = onSide(sm + f * (20 + crH(q.d, f, 41) * 16), side, 10 + crH(q.d, f, 42) * 7); if (nrSlope(x, z) > 0.35 || nrNear(x, z).dd < 4) continue;
        const g = scen.get(x, z), y = nrGround(x, z), hd = T.hd[i], c = Math.cos(hd), sn = Math.sin(hd), st = [0.6, 0.62, 0.66], nx = T.nx[i] * side, nz = T.nz[i] * side;
        for (const [a, b] of [[1.1, 1.1], [1.1, -1.1], [-1.1, 1.1], [-1.1, -1.1]]) box(g, x + c * a - sn * b, y - 0.2, z + sn * a + c * b, 0.09, 6.5, 0.09, hd, st, null, true);
        for (const lv of [2.9, 5.6]) box(g, x, y + lv, z, 2.4, 0.12, 2.4, hd, [0.52, 0.42, 0.3]);
        box(g, x - nx * 1.2, y + 5.72, z - nz * 1.2, 2.4, 0.7, 0.05, hd, fans[Math.floor(crH(q.d, f, 43) * fans.length)], null, true);
        CR.avoid(x, z, 2); exclPush(x, z, 3);
      }
    }
    /* ---- more spectators (instanced, hashed: no draws from R): the far side at the famous places, more rows at the big five, the places that had
       nobody, both sides of the T13 straight, groups along Döttinger Höhe and small groups everywhere ---- */
    {
      const fanE = new Set(excl.slice(crE0)), bldE = new Set(excl.slice(crB0, crB1));   // (the famous places' and the buildings' tree exclusions are large; the new crowds may stand inside them, the footprints are culled)
      const hard = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (const e of L) { if (fanE.has(e) || bldE.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 1.2, gap: 1.15, excluded: hard, below: 3, above: 8, sit: 0.3, flag: 0.07 };
      const run = (d0, d1, side, o) => crowdRun(CR, sStart + d0, sStart + d1, side, Object.assign({}, M, o));
      const BIG = { 'Brünnchen': 1, 'Pflanzgarten': 1, 'Karussell': 1, 'Flugplatz': 1, 'Hatzenbach': 1 }, NEW = ['Hocheichen', 'Schwedenkreuz', 'Kallenhard', 'Wehrseifen', 'Eiskurve', 'Hitri S-zavoji', 'Kleines Karussell', 'Antoniusbuche', 'Tiergarten', 'Hohenrain'];
      for (const q of T.names) {
        const wgt = FANS[q.n] || 0, sm = sAt(q.d), side = roomSide(sm), d = q.d;
        if (wgt) { const half = 18 + wgt * 12;
          run(d - half, d + half, -side, { rows: Math.min(3, wgt + 1), dens: 0.62, label: 'NR far ' + q.n });
          if (BIG[q.n]) run(d - half - 24, d + half + 24, side, { first: 2.4 + wgt * 1.2, rows: 2, dens: 0.55, label: 'NR more ' + q.n }); }
        else if (NEW.includes(q.n)) { run(d - 46, d + 40, side, { rows: 3, dens: 0.66, label: 'NR ' + q.n }); run(d - 36, d + 30, -side, { rows: 2, dens: 0.5, label: 'NR far ' + q.n }); }
      }
      for (const sd of [-1, 1]) run(-220, sd > 0 && BX ? BX.rob[0] - 40 : 160, sd, { rows: 3, gap: 1.0, dens: 0.6, sit: 0, label: 'NR T13' });
      for (const sd of [-1, 1]) run(17900, 19600, sd, { rows: 2, dens: 0.3, clump: 0.85, strip: false, label: 'NR Döttinger Höhe' });   // (no ground strips: under a sparse crowd they read as dark squares)
      for (const sd of [-1, 1]) run(200, T.len - 250, sd, { rows: 2, dens: 0.06, clump: 0.95, strip: false, label: 'NR groups' });
      for (const e of CR.circ) exclPush(e.x, e.z, e.r);   // the forest keeps clear of them
    }
    const dan = World.ext.nringDan ? World.ext.nringDan({ scen, CR, gy: nrGround, near: nrNear, slope: nrSlope, excluded, exclPush, posts: mPosts, ustja: SC && SC.ustja.filter(u => { const i = Math.round((u[0] + u[1]) / 2 / ds) % N, b = (u[2] > 0 ? T.br : T.bl)[i] + 8.5, p = Pt(i, u[2] * b, 0); return !naKraku(p[0], p[2], 3); }), FANS, sAt, roomSide }) : { n: 0 };   // the race day (its own builder; the trees keep off it)
    // the car parks' outlines from OpenStreetMap (drawn below, before the forest): the farm fence, the trees and the roadside plants keep off them
    const parks = (def.parkirisca || []).map(([kind, q]) => { const p = []; for (let k = 0; k < q.length; k += 2) p.push([q[k], q[k + 1]]);
      const X = p.map(e => e[0]), Z = p.map(e => e[1]); return { kind, p, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) }; });
    const inPark = (K, x, z, m) => {   // inside the car park, or no more than m from its edge (m < 0: at least -m inside)
      if (x < K.x0 - m || x > K.x1 + m || z < K.z0 - m || z > K.z1 + m) return false; let on = false, d2 = 1e9;
      for (let a = 0, b = K.p.length - 1; a < K.p.length; b = a++) { const [ax, az] = K.p[a], [bx, bz] = K.p[b], ux = bx - ax, uz = bz - az;
        if ((az > z) !== (bz > z) && x < ax + (z - az) / uz * ux) on = !on;
        const t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz + 1e-9), 0, 1), ex = ax + ux * t - x, ez = az + uz * t - z; d2 = Math.min(d2, ex * ex + ez * ez); }
      return m < 0 ? on && d2 > m * m : on || d2 < m * m; };
    // the public roads beside the long straight (def.javne, from OpenStreetMap: tools/proga/nring-ceste.py): each strip an outline like a car park's (mitred
    // edges: the quads of a strip meet without a gap), the concrete barrier beside them and the poles of a power line
    const ceste = [], zidJ = [], drogJ = [], zidP = [];
    let nJ = 0;
    for (const [vr, w, q] of def.javne || []) { const c = []; nJ++; for (let k = 0; k < q.length; k += 2) c.push([q[k], q[k + 1]]);
      if (vr === 1) { zidJ.push(c); continue; } if (vr === 2) { drogJ.push(c); continue; } if (vr === 3) { zidP.push(c); continue; } if (vr !== 0 || c.length < 2) continue;
      const u = []; for (let k = 0; k + 1 < c.length; k++) { const dx = c[k + 1][0] - c[k][0], dz = c[k + 1][1] - c[k][1], l = Math.hypot(dx, dz) || 1; u.push([dx / l, dz / l]); }
      const A = [], B = [];
      for (let k = 0; k < c.length; k++) { const a = u[Math.max(0, k - 1)], b = u[Math.min(u.length - 1, k)]; let tx = a[0] + b[0], tz = a[1] + b[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const h = w / 2 / Math.max(0.6, tx * a[0] + tz * a[1]); A.push([c[k][0] - tz * h, c[k][1] + tx * h]); B.push([c[k][0] + tz * h, c[k][1] - tx * h]); }
      const p = A.concat(B.slice().reverse()), X = p.map(e => e[0]), Z = p.map(e => e[1]); ceste.push({ w, c, u, A, B, p, crte: (def.javneCrte || '')[nJ - 1], x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) });
    }
    // two strips that meet end to end share one mitred edge there, as wide as the wider: no notch in the bend between them, and a wider part of the road
    // opens over its neighbour's last stretch instead of with a step (at a junction of three the straightest two; no new pieces)
    { const vozl = new Map(); for (const K of ceste) for (const zac of [true, false]) { const p = K.c[zac ? 0 : K.c.length - 1], q = p.join(), d = zac ? K.u[0] : K.u[K.u.length - 1].map(e => -e); (vozl.get(q) || vozl.set(q, []).get(q)).push({ K, zac, p, d }); }
      for (const v of vozl.values()) { let m = null, md = -0.5; for (let a = 0; a < v.length; a++) for (let b = 0; b < a; b++) { const q = v[a].d[0] * v[b].d[0] + v[a].d[1] * v[b].d[1]; if (q < md && v[a].K.w > 5 && v[b].K.w > 5) { md = q; m = [v[a], v[b]]; } }
        if (!m) continue; const [a, b] = m, l = Math.hypot(a.d[0] - b.d[0], a.d[1] - b.d[1]), tx = (a.d[0] - b.d[0]) / l, tz = (a.d[1] - b.d[1]) / l, h = Math.max(a.K.w, b.K.w) / 2 / Math.max(0.6, tx * a.d[0] + tz * a.d[1]);
        for (const [e, f] of [[a, a.zac ? h : -h], [b, b.zac ? -h : h]]) { const k = e.zac ? 0 : e.K.c.length - 1; e.K.A[k] = [e.p[0] - tz * f, e.p[1] + tx * f]; e.K.B[k] = [e.p[0] + tz * f, e.p[1] - tx * f]; } }
      for (const K of ceste) { K.p = K.A.concat(K.B.slice().reverse()); const X = K.p.map(e => e[0]), Z = K.p.map(e => e[1]); K.x0 = Math.min(...X); K.x1 = Math.max(...X); K.z0 = Math.min(...Z); K.z1 = Math.max(...Z); } }
    const naPark = (x, z, m) => { for (const K of parks) if (inPark(K, x, z, m)) return true; for (const K of ceste) if (inPark(K, x, z, m)) return true; return naKraku(x, z, m + 0.8); };
    const bazeni = (def.vode || []).map(q => { const p = []; for (let k = 0; k < q.length; k += 2) p.push([q[k], q[k + 1]]); const X = p.map(e => e[0]), Z = p.map(e => e[1]); return { p, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) }; });
    // Döttinger Höhe: a farm fence along the fields on both sides of the long straight (wooden posts, two rails)
    for (const side of [-1, 1]) { let pv = null;
      for (let d = 17930; d < 19560; d += 4) {
        const [x, z, i] = onSide(sAt(d), side, 10.5); if (nrLC(x, z) === 1 || excluded(x, z) || nrSlope(x, z) > 0.5 || (OK && OK.on(x, z, 0.3)) || naPark(x, z, 0.3) || P.br.some(b => Math.abs((x - b.x) * b.tx + (z - b.z) * b.tz) < 16)) { pv = null; continue; }   // (not across a road's cutting, a car park, a yard or a driveway)
        if (bazeni.some(K => inPark(K, x, z, 2))) { pv = null; exclPush(x, z, 1.2); continue; }   // (nor through a pond; its spot stays excluded, so that the forest's draws stay as they were)
        const y = nrGround(x, z), g = scen.get(x, z), wd = [0.44, 0.35, 0.25]; box(g, x, y - 0.15, z, 0.12, 1.35, 0.12, T.hd[i], wd, null, true);
        if (pv) { const dx = x - pv[0], dz = z - pv[2], L = Math.hypot(dx, dz), rt = Math.atan2(dz, dx), mx = (x + pv[0]) / 2, mz = (z + pv[2]) / 2, my = (y + pv[1]) / 2;
          for (const hh of [0.5, 0.98]) box(g, mx, my + hh, mz, L, 0.07, 0.05, rt, [0.5, 0.4, 0.29], null, true); }
        pv = [x, y, z]; exclPush(x, z, 1.2);
      }
    }
    // gates on the service and forest roads beside the track, where OpenStreetMap has them (barrier=lift_gate / barrier=gate, © OpenStreetMap
    // contributors, ODbL): [x, z, lift gate?, direction of the road at the gate]. Closed; across their own road; none on the track or inside the rails.
    const GATES = [[1222.9, -1013.6, 0, -0.50], [-298.4, -27.2, 1, -1.59], [-1562.4, -626.4, 1, -1.99], [2168.2, -1538.5, 0, -0.33], [-83.5, -99.5, 0, -0.39],
      [1068.5, -901.3, 1, 2.57], [3898.6, -3534.2, 1, 3.12], [-1948.7, -2075.2, 0, -1.38], [3463.5, -2828.5, 1, 2.20], [-317.9, 0.4, 1, 2.64],
      [-1426.3, -517.0, 1, -2.36], [-2109.5, -2302.9, 1, -0.36], [-570.7, -4256.3, 1, -1.35], [-27.7, -4412.2, 0, -2.22], [3483.8, -2897.0, 0, 1.91],
      [1066.5, -904.3, 1, 2.58], [1064.7, -908.0, 1, 2.57], [-1473.2, -544.8, 1, -2.66]];
    let nGates = 0;
    for (const [x, z, lift, ang] of GATES) {
      if ((def.predmeti || []).some(q => q[0] < 2 && Math.hypot(q[1] - x, q[2] - z) < 36)) continue;   // (the same gate is already in def.predmeti: once is enough)
      const i = T.nearestIdx(x, z), o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i];
      if (Math.abs(o) < (o > 0 ? T.br[i] : T.bl[i]) + 1.5) continue;   // (on the track or inside the rails: not drawn)
      const y = nrGround(x, z), g = scen.get(x, z), r = ang + Math.PI / 2, c = Math.cos(r), s = Math.sin(r), W = lift ? 4.6 : 4.0;
      const at = (l) => [x + c * (l - W / 2), z + s * (l - W / 2)], gal = [0.62, 0.64, 0.66];
      if (lift) {   // a barrier arm: a post with a counterweight, the arm red and white, resting on a fork at the far end
        let [ax, az] = at(0); box(g, ax, y - 0.1, az, 0.22, 1.15, 0.22, r, [0.85, 0.85, 0.82], null, true);
        [ax, az] = at(-0.35); box(g, ax, y + 0.82, az, 0.5, 0.28, 0.3, r, [0.4, 0.42, 0.44]);
        for (let k = 0; k < 9; k++) { const [bx, bz] = at(0.25 + (k + 0.5) * (W - 0.25) / 9); box(g, bx, y + 0.88, bz, (W - 0.25) / 9, 0.1, 0.08, r, k % 2 ? [0.94, 0.94, 0.92] : [0.78, 0.12, 0.1]); }
        [ax, az] = at(W - 0.1); box(g, ax, y - 0.1, az, 0.07, 0.98, 0.07, r, gal, null, true);
      } else {      // a galvanised field gate between two posts
        for (const l of [0, W]) { const [px_, pz_] = at(l); box(g, px_, y - 0.1, pz_, 0.14, 1.4, 0.14, r, gal, null, true); }
        const [mx, mz] = at(W / 2);
        for (const h of [0.25, 0.7, 1.15]) box(g, mx, y + h, mz, W - 0.16, 0.06, 0.05, r, gal);
        for (let k = 1; k < 5; k++) { const [vx, vz] = at(k * W / 5); box(g, vx, y + 0.25, vz, 0.04, 0.96, 0.04, r, gal, null, true); }
      }
      exclPush(x, z, W / 2 + 0.6); nGates++; (out.gatePos = out.gatePos || []).push([Math.round(dS(i * ds)), Math.round(o)]);   // (metres after the start, offset: for the pictures)
    }
    yield;

    /* ---- the pit lane behind the start wall (def.boksi, from OpenStreetMap; not driven: the wall is closed): asphalt level with the road from the back of the
       wall to the lane's outer edge, the white line between the lane and the working area, the concrete wall that closes it towards the end (no draws) ---- */
    if (BX) { const ga = new RB(true), gl = new RB(), q = BX.rob, dK = q[q.length - 2], n = Math.round((dK - q[0]) / 2), wl = [0.94, 0.94, 0.9]; let pa = -1, pl = -1, pz = null;
      for (let k = 0; k <= n; k++) { const d = q[0] + (dK - q[0]) * k / n, i = T.idx(sAt(d)), o0 = T.br[i] + 0.4, o1 = Math.max(o0 + 0.3, bxRob(d)), v = k * 2 / 8;
        const os = [0, 1, 2, 3].map(j => lerp(o0, o1, j / 3)), ra = ga.row(os.map(o => Pt(i, o, -0.02)), os.map((o, j) => { const t = 0.78 + crH(i, j, 201) * 0.05; return [t, t, t * 1.02]; }), os.map(o => [o / 8, v]));
        if (pa >= 0) ga.link(pa, ra, 0, 3); pa = ra;
        if (d >= BX.crta[1] && d <= BX.crta[2]) { const rl = gl.row([Pt(i, BX.crta[0], -0.005), Pt(i, BX.crta[0] + 0.15, -0.005)], [wl, wl]); if (pl >= 0) gl.link(pl, rl, 0, 1); pl = rl; } else pl = -1;
        if (k % 2 === 0) nrLate.push([...((p) => [p[0], p[2]])(Pt(i, (o0 + o1) / 2, 0)), (o1 - o0) / 2 + 2.5]);
        if (d >= BX.zid) { const p = Pt(i, o1 + 0.25, 0); if (pz) { const x = (p[0] + pz[0]) / 2, z = (p[2] + pz[2]) / 2; box(scen.get(x, z), x, Math.min(p[1], pz[1]) - 0.4, z, Math.hypot(p[0] - pz[0], p[2] - pz[2]) + 0.03, 1.45, 0.4, Math.atan2(p[2] - pz[2], p[0] - pz[0]), [0.72, 0.72, 0.7], [0.8, 0.8, 0.78], true); } pz = p; }
      }
      addM(ga, aMat); addM(gl, lMat);
    }

    /* ---- the closed roads' asphalt (def.odcepi): the strip with its rounded corners (stubGeo), the gap between it and the road's own edge (narrower there than T.w)
       filled, mown grass from its edge past the rail and down to the land ---- */
    if (KR.length) { const ga = new GB(true), gs = new GB(true), gl = new GB(), gf = new RB(true), gt = new RB(true); SB.emit(0, N, ga, gs, gl, null);
      { const g0 = { P: ga.P, C: ga.C, U: ga.U }; ga.P = []; ga.N = []; ga.C = []; ga.U = [];   // (a mouth that runs along the road, 8.08 km: the strip's lookup starts too far on there and took the height of the road metres further, a tongue up to 0.38 m over the asphalt driven on: down onto it, and its long triangles cut so that they follow the dip)
        const na = (p) => { for (const { S } of KR) { if (Math.hypot(p[0] - T.px[S.i0], p[2] - T.pz[S.i0]) > 60) continue; const [f, o] = kLat(S, p[0], p[2]), i = Math.round(f); if (o >= 0 && o <= 12 && T.gap[S.side > 0 ? 1 : 0][i]) return T.yAt(T.query(p[0], p[2], i, {})) + 0.055; } return NaN; };
        const mid = (a, b) => a.map((q, k) => (q + b[k]) / 2), d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2;   // (a corner: x, y, z, colour, uv)
        const put = (a, b, c, n) => { const ab = d2(a, b), bc = d2(b, c), ca = d2(c, a), m = Math.max(ab, bc, ca); if (n < 1 || m < 9) { ga.tri(a, b, c, a.slice(3, 6), b.slice(3, 6), c.slice(3, 6), a.slice(6), b.slice(6), c.slice(6)); return; }
          const [u, v, w] = m === ab ? [a, b, c] : m === bc ? [b, c, a] : [c, a, b], h = mid(u, v), y = na(h); if (y === y) h[1] = y; put(u, h, w, n - 1); put(h, v, w, n - 1); };
        for (let t = 0; t < g0.P.length / 9; t++) { let m = 0; const V = [0, 1, 2].map(k => { const j = t * 9 + k * 3, p = [...g0.P.slice(j, j + 3), ...g0.C.slice(j, j + 3), ...g0.U.slice(t * 6 + k * 2, t * 6 + k * 2 + 2)], y = na(p); if (p[1] > y + 0.03 && p[1] < y + 1.2) { p[1] = y; m = 1; } return p; });
          put(V[0], V[1], V[2], m ? 6 : 0); } }
      for (const { S } of KR) { const si = S.side > 0 ? 1 : 0; let pv = -1;
        const near = []; for (let j = 0; j < ga.P.length; j += 9) if (Math.hypot(ga.P[j] - T.px[S.i0], ga.P[j + 2] - T.pz[S.i0]) < 80) near.push(j);
        const nad = (x, z) => near.some(j => { const P = ga.P, e = (a, b) => (P[b] - P[a]) * (z - P[a + 2]) - (P[b + 2] - P[a + 2]) * (x - P[a]), u = e(j, j + 3), v = e(j + 3, j + 6), w = e(j + 6, j); return (u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0); });
        // the asphalt between the road's own edge (T.wAt) and the exit's, every half metre: along the whole mouth to the tips of its two corners (arcs tangent to the edge at T.w), then its edge
        // runs on into the road's (4 m past the wide corner, 1.5 m past the sharp one): no tooth of grass between them
        const Pf = (f, o, h) => { const i = Math.floor(f), a = Pt(i, S.side * o, h), b = Pt(i + 1, S.side * o, h); return a.map((q, k) => lerp(q, b[k], f - i)); }, kb = (f) => { const i = Math.round(f); return kerb[si][i] && kerb[si][i - 1] && kerb[si][i + 1]; };
        const dn = 4, F0 = (S.i0 - 80) * dn, nf = 160 * dn; let a = -1, b = -1;
        for (let k = 0; k <= nf; k++) { const f = (F0 + k) / dn; if (!kb(f) && [0.06, 0.2, 0.35].some(e => { const c = Pf(f, T.w + e, 0); return nad(c[0], c[2]); })) { if (a < 0) a = k; b = k; } }
        const La = 1.5 * dn / ds, Lb = 4 * dn / ds;
        for (let k = Math.floor(a - La); a >= 0 && k <= b + Lb; k++) { const f = (F0 + k) / dn, w = T.wAt(Math.round(f)), d = k < a ? (a - k) / La : k > b ? (k - b) / Lb : 0; if (kb(f) || (d && kerb[si][Math.round(f)])) { pv = -1; continue; }
          const u = clamp(1 - d, 0, 1), e = d ? lerp(w, T.w + 0.06, k < a ? u : u * u * (3 - 2 * u)) : T.w + 0.1 + 0.15 * clamp(Math.min(k - a, b - k) / 8 - 0.5, 0, 1), o = [w - 0.04, (w + e) / 2, e]; if (S.side < 0) o.reverse();
          const c = [0.72, 0.72, 0.735], r = gf.row(o.map((q, j) => Pf(f, q, 0.022 + 0.034 * (S.side > 0 ? j : 2 - j) / 2)), [c, c, c], o.map(q => [(q + T.w) / 8, f * ds / 8])); if (pv >= 0) gf.link(pv, r, 0, 2); pv = r; }
        for (const sg of [-1, 1]) { const n = sg > 0 ? 1 : 0; let pu = -1;   // under both edges past the corners: no slit between the strip and its corners' fans
          for (let t = Math.max(0, S.te - 6), e = Math.min(S.L, S.tv[n] + S.lt[n] + 2); t <= e; t += 0.5) { const p = T.stubPt(S.k, t, {}), h = T.stubHw(S, t, sg), R = [], c = [0.74, 0.74, 0.755];
            for (let k = 0; k <= 6; k++) { const u = sg * lerp(S.hw - 0.6, h - 0.02, k / 6); let x = p.x - p.tz * u, z = p.z + p.tx * u; const [f, o] = kLat(S, x, z), i = Math.round(f), g = T.w + 0.05 - o; if (g > 0) { x += T.nx[i] * S.side * g; z += T.nz[i] * S.side * g; }
              const [f2, o2] = kLat(S, x, z), i2 = Math.round(f2); R.push([x, T.yAt(o2 < 12 && T.gap[S.side > 0 ? 1 : 0][i2] ? T.query(x, z, i2, {}) : T.queryLook(x, z, T.stubHint(S.k, t), {})) + 0.047, z]); }
            if (sg < 0) R.reverse(); const r = gf.row(R, R.map(() => c), R.map(q => [q[0] / 8, -q[2] / 8])); if (pu >= 0) gf.link(pu, r, 0, 6); pu = r; } }
        const F = {}, Q = {}, vg = [0.96, 1.0, 0.9], pr = [[0.55, 0.03], [1.5, 0], [2.9, -0.12], [5.5, -0.3]];   // [metres past the asphalt's edge, height over its surface]
        const line = (x, z, nx, nz, y) => pr.map(([o, h], k) => { const X = x + nx * o, Z = z + nz * o; return [X, k < 2 ? y + h : Math.max(y + h, nrGround(X, Z) + (k === 3 ? 0.02 : 0.06)), Z]; });
        const put = (R3, pvr, flip) => { const p = flip ? R3.slice().reverse() : R3, cc = R3.map((q, k) => (k < 2 ? vg : nrGCol(q[0], q[2]))), r = gt.row(p, flip ? cc.reverse() : cc, p.map(q => [q[0] / 14, -q[2] / 14])); if (pvr >= 0) gt.link(pvr, r, 0, 3); return r; };
        for (const sg of [-1, 1]) { let pq = -1;
          for (let t = 0; t <= S.L + 0.5; t += t + 1 > S.L + 0.5 && t < S.L + 0.5 ? S.L + 0.5 - t : 1) { const p = T.stubPt(S.k, t, F), h = T.stubHw(S, t, sg), nx = -p.tz * sg, nz = p.tx * sg, x = p.x + nx * h, z = p.z + nz * h, e = x + nx * 0.5, g = z + nz * 0.5, [f, o] = kLat(S, e, g);
            if (o < barF(f, S.side) - 0.2) { pq = -1; continue; }   // (inside the road's own rail its verge is drawn)
            pq = put(line(x, z, nx, nz, T.yAt(T.queryLook(x, z, T.stubHint(S.k, t), Q))), pq, sg < 0); } }
        { const p = T.stubPt(S.k, S.L - 0.38, {}); let pq = -1; for (let k = 0; k <= 4; k++) { const u = lerp(-S.hw - 1.5, S.hw + 1.5, k / 4), x = p.x - p.tz * u, z = p.z + p.tx * u; pq = put(line(x - p.tx * 0.5, z - p.tz * 0.5, p.tx, p.tz, Math.max(...[-0.9, -0.4, 0.1, 0.5].map(a => { const X = p.x + p.tx * (a + 0.38) - p.tz * clamp(u, -S.hw, S.hw), Z = p.z + p.tz * (a + 0.38) + p.tx * clamp(u, -S.hw, S.hw); return T.yAt(T.queryLook(X, Z, T.stubHint(S.k, S.L), {})); })) + 0.09), pq, true); } }
      }
      addM(ga, aMat); addM(gf, aMat); addM(gs, gMat); addM(gl, lMat); addM(gt, gMat);
    }

    /* ---- car parks and single things by the track, from OpenStreetMap (def.parkirisca, def.predmeti: tools/proga/nring-predmeti.py): asphalt or gravel laid
       exactly on the terrain's triangles, a few cars where the road sees them, lift gates and gates across the lanes, the stone cross, the radio masts.
       (All hashed, no draws from R: the forest elsewhere stays as it was; the race day's things are already placed, nothing goes on top of them.) ---- */
    const lone = [], nPr = { park: 0, cars: 0, things: 0 }; out.predmeti = nPr;
    {
      const pk = new Chunks(512, true), PC = [[0.86, 0.86, 0.88], [1.42, 1.3, 1.1]], CARS = [[0.9, 0.9, 0.9], [0.72, 0.75, 0.8], [0.78, 0.2, 0.17], [0.3, 0.5, 0.82], [0.82, 0.8, 0.7], [0.44, 0.68, 0.48]];
      const cut = (q, f) => { const r = []; for (let a = 0; a < q.length; a++) { const p = q[a], n = q[(a + 1) % q.length], u = f(p), v = f(n); if (u >= 0) r.push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); r.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } } return r; };
      const lay = (g, t, col, V) => {   // a convex outline t laid on the terrain's triangles (V: a point's place in the world)
        const tone = (x, z) => { const k = 0.93 + P.n3(x, z) * 0.14; return [col[0] * k, col[1] * k, col[2] * k]; }, lo = (a) => Math.min(...t.map(p => p[a])), hi = (a) => Math.max(...t.map(p => p[a]));
        for (let j = Math.floor((lo(1) - G.z0) / NRC); j <= Math.floor((hi(1) - G.z0) / NRC); j++) for (let i = Math.floor((lo(0) - G.x0) / NRC); i <= Math.floor((hi(0) - G.x0) / NRC); i++) {
          const x = G.x0 + i * NRC, z = G.z0 + j * NRC; let c = cut(t, p => p[0] - x); c = cut(c, p => x + NRC - p[0]); c = cut(c, p => p[1] - z); c = cut(c, p => z + NRC - p[1]);
          for (const s of [1, -1]) { const q = cut(c, p => s * (NRC - (p[0] - x) - (p[1] - z))); if (q.length < 3) continue;   // (the two triangles of a terrain cell)
            for (let n = 1; n + 1 < q.length; n++) { const [a, b, d] = [q[0], q[n], q[n + 1]], ar = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); if (Math.abs(ar) < 0.02) continue;
              const w3 = ar > 0 ? [a, d, b] : [a, b, d]; g.tri(...w3.map(V), ...w3.map(p => tone(p[0], p[1])), ...w3.map(p => [p[0] / 8, -p[1] / 8])); } }
        } };
      // the public roads: plain asphalt on the terrain (their markings: further down); over the cutting of a road that passes under the
      // track (P.br) a public road goes level from rim to rim, on a concrete deck with parapets
      const hCesta = (x, z) => { let h = nrGround(x, z);
        for (const b of P.br) { const dx = x - b.x, dz = z - b.z, al = dx * b.tx + dz * b.tz, lat = dx * b.nx + dz * b.nz; if (Math.abs(al) >= 20 || lat >= b.r1 || lat <= -b.r0) continue;
          const e = (f) => nrGround(b.x + b.nx * lat + b.tx * f, b.z + b.nz * lat + b.tz * f); h = Math.max(h, lerp(e(-20), e(20), (al + 20) / 40)); }
        return h; };
      const conc = [0.7, 0.7, 0.68];
      // (a strip that starts at the track, an exit: cut off 0.6 m behind the barrier, where a corner of its outline would reach nearer)
      const zaOgr = (t) => { let m = null, md = -0.01; for (const p of t) { const n = nrNear(p[0], p[1]); if (n.i < 0) continue; const d = Math.abs(n.lat) - (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) - 0.6; if (d < md) { md = d; m = [n.i, n.lat]; } }
        if (!m) return t; const i = m[0], sg = m[1] > 0 ? 1 : -1, e = (sg > 0 ? T.br[i] : T.bl[i]) + 0.6; return cut(t, (p) => ((p[0] - T.px[i]) * T.nx[i] + (p[1] - T.pz[i]) * T.nz[i]) * sg - e); };
      for (const K of ceste) { const V = (p) => [p[0], hCesta(p[0], p[1]) + 0.08, p[1]];
        for (let k = 0; k + 1 < K.c.length; k++) { const t = zaOgr([K.A[k], K.A[k + 1], K.B[k + 1], K.B[k]]); if (t.length >= 3) lay(pk.get(K.c[k][0], K.c[k][1]), t, [0.8, 0.8, 0.83], V); }
        for (let k = 0; k + 1 < K.c.length; k++) { const a = K.c[k], b = K.c[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2)), rt = Math.atan2(K.u[k][1], K.u[k][0]);
          for (let q = 0; q < n; q++) { const x = a[0] + (b[0] - a[0]) * (q + 0.5) / n, z = a[1] + (b[1] - a[1]) * (q + 0.5) / n, y = hCesta(x, z); if (y - nrGround(x, z) < 0.45) continue;
            const e = [-1, 1].map(f => { const ex = x - K.u[k][1] * f * (K.w / 2 + 0.38), ez = z + K.u[k][0] * f * (K.w / 2 + 0.38); return [ex, hCesta(ex, ez), ez]; }), g = scen.get(x, z);
            box(g, x, Math.min(y, e[0][1], e[1][1]) - 1.05, z, l / n + 0.04, 1, K.w + 1.1, rt, conc); nPr.things++;   // (the deck: under the road also where the land tilts it)
            for (const p of e) box(g, p[0], p[1] - 0.3, p[2], l / n + 0.04, 1.2, 0.22, rt, conc, null, true); }
        }
      }
      // the public roads' markings (def.javneCrte, a letter for each strip of def.javne, from OpenStreetMap's lanes, lane_markings and overtaking): lines along both
      // edges, between the lanes dashes of 4 m with gaps of 8 m, unbroken where overtaking is forbidden; worn white on the asphalt's own picture (the same draw);
      // none across a junction, a car park or the track
      for (const K of ceste) { if (!K.crte || K.crte === '-') continue;
        const V = (p) => [p[0], hCesta(p[0], p[1]) + 0.12, p[1]], polna = K.crte === 'P', h = K.w / 2, pas = K.w > 10 ? [-K.w / 6, K.w / 6] : [0], drugi = ceste.filter(q => q !== K && q.x1 > K.x0 && q.x0 < K.x1 && q.z1 > K.z0 && q.z0 < K.z1);
        const at = (k, f, o) => { const e = o / h, P0 = (j) => [K.c[j][0] + (K.A[j][0] - K.c[j][0]) * e, K.c[j][1] + (K.A[j][1] - K.c[j][1]) * e], a = P0(k), b = P0(k + 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
        const prosto = (p) => !drugi.some(q => inPark(q, p[0], p[1], 0.2)) && !parks.some(q => inPark(q, p[0], p[1], 0.2));
        for (const [o, crtk] of [[-h + 0.3, 0], [h - 0.3, 0], ...pas.map(q => [q, polna ? 0 : 1])]) { let s0 = 0;
          for (let k = 0; k + 1 < K.c.length; k++) { const l = Math.hypot(K.c[k + 1][0] - K.c[k][0], K.c[k + 1][1] - K.c[k][1]), D = crtk ? 12 : 8;
            for (let n = Math.floor(s0 / D); n * D < s0 + l; n++) { const a = Math.max(0, n * D - s0) / l, b = Math.min(l, n * D + (crtk ? 4 : 8) - s0) / l; if (b - a < 0.3 / l) continue;
              if (![a, (a + b) / 2, b].every(f => prosto(at(k, f, o)))) continue;
              const t = zaOgr([at(k, a, o + 0.08), at(k, b, o + 0.08), at(k, b, o - 0.08), at(k, a, o - 0.08)]); if (t.length >= 3) { lay(pk.get(K.c[k][0], K.c[k][1]), t, [2.3, 2.3, 2.2], V); nPr.crte = (nPr.crte || 0) + 1; } }
            s0 += l; } } }
      for (const c of zidJ) for (let k = 0; k + 1 < c.length; k++) {   // the concrete barrier beside the road (barrier=jersey_barrier): 0.81 m high, in pieces of up to 4 m
        const a = c[k], b = c[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 4)), rt = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (let q = 0; q < n; q++) { const P0 = [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n], P1 = [a[0] + (b[0] - a[0]) * (q + 1) / n, a[1] + (b[1] - a[1]) * (q + 1) / n], x = (P0[0] + P1[0]) / 2, z = (P0[1] + P1[1]) / 2;
          if (excluded(x, z) || nrNear(x, z).dd < 4) continue; const y0 = nrGround(P0[0], P0[1]), y1 = nrGround(P1[0], P1[1]), yb = Math.min(y0, y1) - 0.15;
          box(scen.get(x, z), x, yb, z, l / n + 0.02, (y0 + y1) / 2 + 0.81 - yb, 0.5, rt, [0.74, 0.74, 0.72], [0.7, 0.7, 0.68], true); exclPush(x, z, 1.4); nPr.things++; }
      }
      // a wall beside the track (barrier=wall, Breidscheid): pieces of up to 3 m that step with the ground, always behind the steel barrier (where the map has
      // it nearer than the game's barrier line, it stands 0.8 m behind that line: the line of the crash stays). Its height (1.5 m) and grey render are a default
      for (const c of zidP) for (let k = 0; k + 1 < c.length; k++) {
        const a = c[k], b = c[k + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
        for (let q = 0; q < n; q++) { const P0 = zidK([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]), P1 = zidK([a[0] + (b[0] - a[0]) * (q + 1) / n, a[1] + (b[1] - a[1]) * (q + 1) / n]);
          const x = (P0[0] + P1[0]) / 2, z = (P0[1] + P1[1]) / 2, l = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), rt = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]);
          const y0 = nrGround(P0[0], P0[1]), y1 = nrGround(P1[0], P1[1]), yb = Math.min(y0, y1) - 0.3, g = scen.get(x, z), h = Math.max(y0, y1) + 1.5 - yb;
          box(g, x, yb, z, l + 0.02, h, 0.36, rt, [0.69, 0.68, 0.64], [0.6, 0.59, 0.56], true); box(g, x, yb + h, z, l + 0.02, 0.08, 0.46, rt, [0.56, 0.55, 0.53]); exclPush(x, z, 1.6); nPr.things++; }
      }
      for (const c of drogJ) for (const [x, z] of c) {   // the wooden poles of a small power line (power=pole; the wires are not drawn: the spans between the mapped poles are not known)
        if (excluded(x, z) || nrNear(x, z).dd < 6 || naPark(x, z, 0.5)) continue; const y = nrGround(x, z), g = scen.get(x, z), rt = crH(x, z, 181) * Math.PI;
        box(g, x, y - 0.3, z, 0.24, 9.3, 0.24, rt, [0.4, 0.31, 0.22], null, true); box(g, x, y + 8.3, z, 1.9, 0.12, 0.12, rt, [0.38, 0.3, 0.22]); exclPush(x, z, 2); nPr.things++;
      }
      for (const K of parks) {
        const V = (p) => [p[0], nrGround(p[0], p[1]) + 0.08, p[1]], g = pk.get(K.x0, K.z0);
        for (const f of THREE.ShapeUtils.triangulateShape(K.p.map(p => new THREE.Vector2(p[0], p[1])), [])) lay(g, f.map(k => K.p[k]), PC[K.kind], V);
        nPr.park++;
        // parked cars: along the longest edge, two rows, where the road sees them (up to 45 m past the barrier), up to ten
        let e = 0, el = 0; for (let a = 0; a < K.p.length; a++) { const b = K.p[(a + 1) % K.p.length], l = Math.hypot(b[0] - K.p[a][0], b[1] - K.p[a][1]); if (l > el) { el = l; e = a; } }
        const A = K.p[e], B = K.p[(e + 1) % K.p.length], ux = (B[0] - A[0]) / el, uz = (B[1] - A[1]) / el, sg = inPark(K, (A[0] + B[0]) / 2 - uz * 0.5, (A[1] + B[1]) / 2 + ux * 0.5, 0) ? 1 : -1; let n = 0;
        for (const o of [3.2, 14.5]) for (let l = 2.2; l < el - 2 && n < 10; l += 2.7) {
          const x = A[0] + ux * l - uz * o * sg, z = A[1] + uz * l + ux * o * sg, nn = nrNear(x, z); if (crH(x, z, 141) > 0.5 || !inPark(K, x, z, -2.4) || nn.i < 0 || nn.dd > 45 || nn.dd < 6 || excluded(x, z) || naCesti(x, z, 2) || (def.predmeti || []).some(q => Math.hypot(q[1] - x, q[2] - z) < 3.6)) continue;
          parkedCar(scen.get(x, z), x, nrGround(x, z) + 0.09, z, Math.atan2(ux, -uz) + (crH(x, z, 142) < 0.5 ? Math.PI : 0) + (crH(x, z, 143) - 0.5) * 0.06, CARS[Math.floor(crH(x, z, 144) * CARS.length)]); n++; nPr.cars++;
        }
      }
      // a kerb round the paved yards of def.robPark (its height, 0.14 m over the paving, is an estimate): not where a road or another yard joins them, nor by the track
      for (const k of def.robPark || []) { const K = parks[k]; for (let a = 0; a < K.p.length; a++) { const A = K.p[a], B = K.p[(a + 1) % K.p.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(l / 2)), rt = Math.atan2(B[1] - A[1], B[0] - A[0]);
        for (let q = 0; q < n; q++) { const x = lerp(A[0], B[0], (q + 0.5) / n), z = lerp(A[1], B[1], (q + 0.5) / n), nn = nrNear(x, z);
          if ((nn.i >= 0 && nn.dd < 1.5) || excluded(x, z) || naCesti(x, z, 0.6) || ceste.some(C => inPark(C, x, z, 0.6)) || parks.some(P1 => P1 !== K && inPark(P1, x, z, 0.4))) continue;
          box(scen.get(x, z), x, nrGround(x, z) - 0.2, z, l / n + 0.05, 0.42, 0.2, rt, [0.62, 0.62, 0.6]); nPr.things++; } } }
      // low wire fences (def.zicne: [height, [x, z, ...]]; where they run and how high is an estimate): wooden posts every ~3 m, three wires; the trees keep off (nrLate, after their draws)
      for (const [h, q] of def.zicne || []) { let pv = null; for (let k = 0; k + 3 < q.length; k += 2) { const l = Math.hypot(q[k + 2] - q[k], q[k + 3] - q[k + 1]), n = Math.max(1, Math.round(l / 3));
        for (let e = k ? 1 : 0; e <= n; e++) { const x = lerp(q[k], q[k + 2], e / n), z = lerp(q[k + 1], q[k + 3], e / n), nn = nrNear(x, z);
          if ((nn.i >= 0 && nn.dd < 1.5) || naCesti(x, z, 0.6) || naPark(x, z, 0.6)) { pv = null; continue; }
          const y = nrGround(x, z), g = scen.get(x, z); box(g, x, y - 0.3, z, 0.11, h + 0.4, 0.11, crH(x, z, 191) * 0.3, [0.46, 0.37, 0.27]); nrLate.push([x, z, 1.3]); nPr.things++;
          if (pv) { const dx = x - pv[0], dz = z - pv[2], L = Math.hypot(dx, dz), w = [0.62, 0.64, 0.66];
            for (const hh of [h * 0.35, h * 0.68, h]) { const A = [pv[0], pv[1] + hh - 0.05, pv[2]], B = [x, y + hh - 0.05, z];
              for (const sg of [1, -1]) g.quadO(A, B, [B[0], B[1] + 0.03, B[2]], [A[0], A[1] + 0.03, A[2]], w, [(A[0] + B[0]) / 2 - sg * dz / L, A[1], (A[2] + B[2]) / 2 + sg * dx / L]); } }
          pv = [x, y, z]; } } }
      // ditches (def.jarki): a dark, damp strip 0.9 m wide on the ground; ponds (def.vode, retention basins): level water as high as the highest ground on its edge and round it
      // a low bank of earth and grass that runs out into the ground. Outlines and lines from OpenStreetMap; the water's level, the bank and the ditch's width are an estimate
      for (const q of def.jarki || []) for (let k = 0; k + 3 < q.length; k += 2) { const [ax, az, bx, bz] = q.slice(k, k + 4), l = Math.hypot(bx - ax, bz - az) || 1, ox = -(bz - az) / l * 0.45, oz = (bx - ax) / l * 0.45;
        lay(pk.get(ax, az), [[ax + ox, az + oz], [bx + ox, bz + oz], [bx - ox, bz - oz], [ax - ox, az - oz]], [0.5, 0.47, 0.33], (p) => [p[0], nrGround(p[0], p[1]) + 0.07, p[1]]);
        for (let e = 0; e <= l; e += 1.5) nrLate.push([ax + (bx - ax) * e / l, az + (bz - az) * e / l, 1.6]); nPr.things++; }
      // streams (def.potoki, OpenStreetMap): about 1.4 m of water between damp banks, winding over the ground as mapped; the width and the colours are an estimate
      for (const q of def.potoki || []) { const V = []; for (let k = 0; k + 1 < q.length; k += 2) {   // (the mapped corners rounded: a curve through the middles of the lines)
          const p = q.slice(k, k + 2), a = k ? [(q[k - 2] + p[0]) / 2, (q[k - 1] + p[1]) / 2] : p, b = k + 3 < q.length ? [(p[0] + q[k + 2]) / 2, (p[1] + q[k + 3]) / 2] : p, n = Math.max(1, Math.round((Math.hypot(a[0] - p[0], a[1] - p[1]) + Math.hypot(b[0] - p[0], b[1] - p[1])) / 5));
          for (let e = 0; e < n; e++) { const u = e / n, w = 1 - u; V.push([w * w * a[0] + 2 * w * u * p[0] + u * u * b[0], w * w * a[1] + 2 * w * u * p[1] + u * u * b[1]]); } } V.push(q.slice(-2));
        const E = V.map((p, k) => { const a = V[Math.max(0, k - 1)], b = V[Math.min(V.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = nrNear(p[0], p[1]), w = 0.8 + 0.4 * crH(p[0], p[1], 201);
          return { p, nx: -(b[1] - a[1]) / l * w, nz: (b[0] - a[0]) / l * w, on: nrDist(p[0], p[1]) < 75 && !(n.i >= 0 && n.dd < 4) && !naCesti(p[0], p[1], 1.5) && !naPark(p[0], p[1], 1.5) }; });
        for (let k = 0; k + 1 < E.length; k++) { const A = E[k], B = E[k + 1]; if (!A.on || !B.on) continue;
          for (const [w, h, col] of [[1.3, 0.05, [0.5, 0.45, 0.3]], [0.7, 0.09, [0.43, 0.6, 0.65]]])
            lay(pk.get(A.p[0], A.p[1]), [[A.p[0] + A.nx * w, A.p[1] + A.nz * w], [B.p[0] + B.nx * w, B.p[1] + B.nz * w], [B.p[0] - B.nx * w, B.p[1] - B.nz * w], [A.p[0] - A.nx * w, A.p[1] - A.nz * w]], col, (p) => [p[0], nrGround(p[0], p[1]) + h, p[1]]);
          for (const f of [0, 0.5]) nrLate.push([lerp(A.p[0], B.p[0], f), lerp(A.p[1], B.p[1], f), 2]); nPr.potok = (nPr.potok || 0) + 1; } }
      for (const { p } of bazeni) {
        const cx = p.reduce((a, b) => a + b[0], 0) / p.length, cz = p.reduce((a, b) => a + b[1], 0) / p.length, g = scen.get(cx, cz), y = Math.max(...p.map(e => nrGround(e[0], e[1]))) + 0.06, m = p.length;
        let ar = 0; for (let k = 0; k < m; k++) { const a = p[k], b = p[(k + 1) % m]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1;
        const ven = (k, o) => { const a = p[(k + m - 1) % m], b = p[(k + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[k][0] + (b[1] - a[1]) / l * o * sg, p[k][1] - (b[0] - a[0]) / l * o * sg]; };   // (the outline moved o metres outwards)
        for (const t of THREE.ShapeUtils.triangulateShape(p.map(e => new THREE.Vector2(e[0], e[1])), [])) g.triUp(...t.map(e => [p[e][0], y, p[e][1]]), [[0.2, 0.27, 0.28], [0.2, 0.27, 0.28], [0.2, 0.27, 0.28]]);
        const br = []; for (let k = 0; k <= m; k++) { const a = p[k % m], b = ven(k % m, 0.45), c = ven(k % m, 1.6); br.push([[a[0], y - 0.02, a[1]], [b[0], y + 0.1, b[1]], [c[0], nrGround(c[0], c[1]) - 0.08, c[1]]]); }
        bregovi.push(br);
        nrLate.push([cx, cz, Math.max(...p.map(e => Math.hypot(e[0] - cx, e[1] - cz))) + 1.6]); nPr.things++; }
      pk.addTo(root, aMat, false, true);
      const steel = [0.72, 0.74, 0.76], white = [0.94, 0.94, 0.92], red = [0.8, 0.12, 0.1], stone = [0.6, 0.57, 0.51];
      for (const [kind, x, z, kot, L] of def.predmeti || []) {
        if (excluded(x, z)) continue; if (kind === 4) { lone.push([x, z]); continue; }
        const y = nrGround(x, z), g = scen.get(x, z), c = Math.cos(kot), s = Math.sin(kot); nPr.things++;
        if (kind === 0) {   // a lift gate, lowered: the post with its counterweight, the red and white arm, the rest at its end
          // (where the map has it nearer than the game's barrier line, 14.35 km: moved straight out until all of it stands 0.8 m behind that line)
          const nq = nrNear(x, z), mk = Math.min(...[-L / 2 - 0.9, L / 2].map(l => { const e = nrNear(x + c * l, z + s * l); return e.i < 0 ? 9 : e.dd; })), pk0 = nq.i < 0 ? 0 : Math.max(0, 0.8 - mk) * Math.sign(nq.lat), dx = pk0 && T.nx[nq.i] * pk0, dz = pk0 && T.nz[nq.i] * pk0;
          const a = [x + dx - c * L / 2, z + dz - s * L / 2], b = [x + dx + c * L / 2, z + dz + s * L / 2], ya = nrGround(a[0], a[1]), yb = nrGround(b[0], b[1]), ym = Math.max(ya, yb, y) + 0.95;
          box(g, a[0], ya - 0.2, a[1], 0.28, ym - ya + 0.4, 0.3, kot, steel, null, true); box(g, b[0], yb - 0.2, b[1], 0.1, ym - yb + 0.2, 0.1, kot, steel, null, true); box(g, a[0] - c * 0.6, ym - 0.12, a[1] - s * 0.6, 0.6, 0.34, 0.22, kot, steel);
          const n = Math.round(L / 0.6); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; box(g, lerp(a[0], b[0], t), ym, lerp(a[1], b[1], t), L / n, 0.12, 0.08, kot, k % 2 ? white : red); }
        } else if (kind === 1) {   // a gate of steel tubes, shut
          for (const f of [-0.5, 0, 0.5]) { const px = x + c * L * f, pz = z + s * L * f; box(g, px, nrGround(px, pz) - 0.2, pz, 0.12, y - nrGround(px, pz) + 1.4, 0.12, kot, steel, null, true); }
          for (const h of [0.3, 0.7, 1.1]) box(g, x, y + h, z, L, 0.06, 0.05, kot, steel);
        } else if (kind === 2) {   // the wayside cross of stone, facing the road (its height from OpenStreetMap)
          const hd = T.hd[T.nearestIdx(x, z)]; box(g, x, y - 0.3, z, 1.0, 0.5, 0.8, hd, [0.52, 0.5, 0.45]); box(g, x, y + 0.2, z, 0.52, L - 0.2, 0.34, hd, stone); box(g, x, y + L * 0.62, z, 1.45, 0.46, 0.32, hd, stone);
        } else if (kind === 5) {   // a video wall on a pole, blank and dark, turned to the drivers coming up (its size, height and angle: an estimate)
          const hd = T.hd[T.nearestIdx(x, z)]; box(g, x, y - 0.3, z, 0.3, 3.3, 0.3, hd, steel, null, true); box(g, x, y + 3, z, 0.34, 2.3, 4, hd, [0.13, 0.14, 0.16], [0.4, 0.41, 0.43]); nrLate.push([x, z, 3]);
        } else {   // a radio mast: a slim tapered pole with aerials
          cyl(g, x, y - 0.3, z, 0.34, 20.3, 8, steel, null, 0.16); box(g, x + 1.6, y - 0.2, z, 1.6, 2.0, 1.1, 0, [0.82, 0.84, 0.82]);
          for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; box(g, x + Math.cos(a) * 0.5, y + 17.4, z + Math.sin(a) * 0.5, 0.14, 1.9, 0.32, a, white); }
        }
      }
    }

    /* ---- the forest: spruce and beech where OpenStreetMap has woods, bushes on the scrub, lone trees on the meadows; young trees and scrub along the
       edges of the woods and in the strip between the track and the forest behind it (a closed 'green hell' corridor). Stands differ in colour: yellow-green
       larch, fresher or darker beech, grey dead spruce (bark beetle) alone and in patches. The ground under the crowns turns to forest floor (G.cov). ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    // the wind: the crowns sway a little, each tree in its own rhythm (the higher up, the more; the foot of the trunk stays put)
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'nrTreeWind';
    const tk = [new IChunks(nrTreeGeo(0), tMat, 128), new IChunks(nrTreeGeo(1), tMat, 128)];   // near the road: casting shadows (small chunks: the view and the shadow box cull them well)
    const tf = [new IChunks(nrTreeGeo(2), tMat, 192), new IChunks(nrTreeGeo(3), tMat, 192)];   // more than 70 m out: cheaper, no shadows (theirs would fall outside the view), bigger chunks (fewer draws at the top of the view)
    let nTrees = 0, nEdge = 0;
    /* the wire mesh fences behind the rails (def.mreze), on the ground, one picture strip; none across a road, a car park, a closed road or
       where something stands (a gap: never moved off its place on the map). The trees keep 0.9 m off (asked after their draws) */
    const mrO = [new Float32Array(N), new Float32Array(N)]; let nMreze = 0;
    if (def.mreze) {
      const mTex = mrezaTex(tex.asphalt.anisotropy || 4), mMat = new THREE.MeshLambertMaterial({ map: mTex, vertexColors: true, transparent: true, depthWrite: false, alphaTest: 0.02, side: THREE.DoubleSide }), cells = new Map(); out.ownTex.push(mTex);
      // (the circles keep whole crowns off: a fence may stand nearer, and between the rail and a spectators' bank)
      const stoji = (x, z, o) => (eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)) || []).some(e => { const q = e.breg ? (o < 2.5 ? 0 : e.r) : e.r > 6 ? e.r - 5 : e.r > 2 ? e.r - 1.2 : e.r; return (x - e.x) * (x - e.x) + (z - e.z) * (z - e.z) < q * q; });
      const prosto = (x, z, o) => !stoji(x, z, o) && !naCesti(x, z, 0.4) && !naPark(x, z, 0.4) && !naSpodnji(x, z, 0.5) && !naBoksih(x, z, 0.5) && !(OK && OK.on(x, z, 0.4));
      let nSt = 0; for (const [sd, h, q] of def.mreze) { const si = sd > 0 ? 1 : 0; let k = 0, pv = null;
        for (let d = q[0]; d <= q[q.length - 2]; d += 4) {
          while (k + 4 < q.length && q[k + 2] < d) k += 2;
          const i = T.idx(sAt(d)); const o = lerp(q[k + 1], q[k + 3], clamp((d - q[k]) / (q[k + 2] - q[k]), 0, 1)), [x, z] = onSide(sAt(d), sd, o);
          if (!prosto(x, z, o)) { pv = null; continue; }
          const nn = nrNear(x, z); if (nn.i < 0 || nn.dd < 0.7 || mrO[si][i] > 0) { pv = null; continue; }   // (another leg's rail; already fenced)
          const y = nrGround(x, z), key = Math.floor(x / 256) + ',' + Math.floor(z / 256); let g = cells.get(key); if (!g) cells.set(key, g = new RB(true));
          const row = (G, p) => G.row([[p.x, p.y - 0.05, p.z], [p.x, p.y + h, p.z]], [[0.9, 0.9, 0.9], [1, 1, 1]], [[p.u, 0], [p.u, 1]]);
          const p = { x, y, z, o, g, u: 0 };
          if (pv && Math.abs(pv.o - o) < 2.5) { p.u = pv.u + Math.hypot(x - pv.x, z - pv.z) / 3; const a = pv.g === g ? pv.r : row(g, pv); p.r = row(g, p); g.link(a, p.r, 0, 1); nMreze++; for (let e = Math.round(4 / ds); e >= 0; e--) mrO[si][(i - e + N) % N] = o; }
          else p.r = row(g, p);
          if (++nSt % 2) { const a = T.nx[i] * 0.05, b = T.nz[i] * 0.05, m = (e, v) => [x + a * e, y + v, z + b * e]; const s = g.row([m(-1, 0), m(1, 0)], [[0.8, 0.8, 0.8], [0.8, 0.8, 0.8]], [[0.012, 0], [0.013, 0]]), s1 = g.row([m(-1, h + 0.08), m(1, h + 0.08)], [[1, 1, 1], [1, 1, 1]], [[0.012, 1], [0.013, 1]]); g.link(s, s1, 0, 1); }   // (the post's other face, across the fence: seen along it)
          pv = p; } }
      for (const g of cells.values()) { const m = addM(g, mMat); if (m) { m.name = 'mreza'; m.receiveShadow = false; } }
    }
    const naMrezi = (x, z) => { if (!def.mreze || nrDist(x, z) > 32) return false; const n = nrNear(x, z); if (n.i < 0) return false; const o = mrO[n.lat > 0 ? 1 : 0][n.i]; return o > 0 && Math.abs(n.dd - o) < 0.9; };
    yield;
    {
      const L = NRC * NRT, maxT = Math.round(150000 * dens), CR0 = [0.3, 0.33, 0.45];   // (crown radius / width of a spruce, beech, bush: the forest floor under it)
      const tint = (sp, x, z, c) => {   // stand colours (hashed: no draws from R)
        if (sp === 0) { const h = crH(x, z, 3);
          if (P.n6(x, z) > 0.74 && h < 0.7) { c[0] *= 1.4; c[1] *= 1.24; c[2] *= 0.84; }   // larch
          else if (h < 0.02 || (P.n5(x * 1.7 + 900, z * 1.7) > 0.82 && h < 0.25)) { c[0] *= 2.5; c[1] *= 1.62; c[2] *= 1.75; return 0.45; } }   // dead spruce (bark beetle): thin silver-grey crowns
        else if (sp === 1) { const f = P.n6(x + 700, z); c[0] *= lerp(1.14, 0.9, f); c[1] *= lerp(1.1, 0.94, f); c[2] *= lerp(0.8, 1.02, f); }   // fresher or darker beech
        return 1; };
      const clear = (x, z, r) => !excluded(x + r, z) && !excluded(x - r, z) && !excluded(x, z + r) && !excluded(x, z - r);   // (low crowns keep off the spectators, not only their trunks)
      const plant = (sp, far, x, y, z, rot, wid, hgt, c) => { for (const e of nrLate) if (Math.hypot(x - e[0], z - e[1]) < e[2] + (sp === 2 ? wid * 0.4 : 0)) return false; if ((sp === 2 && !clear(x, z, wid * 0.4)) || (OK && OK.on(x, z, 1.5)) || naMrezi(x, z)) return false; if (naCesti(x, z, sp === 2 ? wid * 0.4 : 0) || naPark(x, z, sp === 2 ? wid * 0.4 : 1.5)) return false;   // (no tree on a side road: asked here, after the draws, so that the forest elsewhere stays as it was)
        const s = tint(sp, x, z, c), K = far ? tf : tk; if (s < 1) wid *= 0.62;   // (a dead spruce: a thin crown)
        if (sp < 2) K[sp].add(x, y, z, rot, wid, hgt, c);
        else { c[0] *= 1.25; c[1] *= 1.11; c[2] *= 1.15; if (far) K[1].add(x, y - 0.35 * hgt, z, rot, wid * 1.36, hgt * 1.16, c); else K[1].add(x, y - 0.49 * hgt, z, rot, wid * 1.32, hgt * 1.33, c); }   // bushes and young trees: a beech crown sunk into the ground (no draws of their own)
        nrShade(x, z, wid * CR0[sp], s * (sp === 2 ? 0.7 : 1)); nTrees++; return true; };
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * L, za = G.z0 + tj * L;
        for (let zz = za; zz < za + L; zz += 6.2) for (let xx = xa; xx < xa + L; xx += 6.2) {
          const x = xx + (R() - 0.5) * 5.4, z = zz + (R() - 0.5) * 5.4, rd = nrDist(x, z), r1 = R(), r2 = R();
          if (rd > 250) continue;
          if (rd > LOD.radius(70) && ((Math.floor(xx / 6.2) + Math.floor(zz / 6.2)) & 1)) continue;   // farther out every other spot, bigger trees (a closed canopy from above)
          const cl = nrLC(x, z), far = rd > 70;
          const p = cl === 1 ? 0.92 : cl === 2 ? 0.45 : cl === 3 ? 0.035 : 0.018;
          if (r1 > p) {   // no tree by the land cover: the edge of the woods may still grow here
            if (far || cl === 1 || cl === 3) continue;
            const e = nrEdge(x, z); if (!e || crH(x, z, 5) >= e) continue;
            let dd = 99; if (rd < 48) { const nn = nrNear(x, z); if (nn.i >= 0) dd = nn.dd; } if (dd < NR_T0 || (dd < NR_T1 && crH(x, z, 6) < 0.35) || excluded(x, z)) continue;
            const h = crH(x, z, 7), hq = crH(x, z, 8), young = dd < 8 || h < 0.5, sp = young ? (h < 0.3 ? 2 : h < 0.42 ? 0 : 1) : P.n1(x * 2.2 + 500, z * 2.2) < 0.55 ? 0 : 1;
            const hgt = sp === 2 ? Math.min(2.4 + hq * 3.6, (dd - 0.6) * 1.8) : young ? 4.5 + hq * 4 : sp === 0 ? 9 + hq * 5 : 7.5 + hq * 4.5, cv = 0.86 + crH(x, z, 9) * 0.28;   // (a bush by the rails stays clear of them)
            if (sp !== 2 && !clear(x, z, hgt * 0.28)) continue;
            if (plant(sp, false, x, nrGround(x, z) - 0.1, z, crH(x, z, 10) * TAU, hgt * (sp === 2 ? 1.15 : sp === 1 ? 1.05 : 0.95), hgt, [cv, cv, cv * (0.95 + hq * 0.1)])) nEdge++;
            continue;
          }
          if (rd < 48) { const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < NR_T0) continue; if (nn.i >= 0 && nn.dd < NR_T1 && r2 < 0.35) continue; }   // (farther out no tree can reach the barriers)
          if (excluded(x, z)) continue;
          const y = nrGround(x, z), sp = cl === 1 ? (P.n1(x * 2.2 + 500, z * 2.2) < 0.55 + (R() - 0.5) * 0.3 ? 0 : 1) : cl === 2 ? 2 : 1;
          const hgt = sp === 0 ? (10 + R() * 5.5) * (far ? 1.15 : 1) : sp === 1 ? (8.5 + R() * 4.5) * (far ? 1.2 : 1) : 1.6 + R() * 2.4, wid = hgt * (sp === 0 ? 1 : sp === 1 ? 0.95 + R() * 0.25 : 1.1);
          const cv = 0.86 + R() * 0.28; plant(sp, far, x, y - 0.1, z, R() * TAU, wid, hgt, [cv * (0.95 + R() * 0.1), cv, cv * (0.95 + R() * 0.1)]);
        }
      }
      for (const [x, z] of lone) { const hq = crH(x, z, 151), hgt = 8 + hq * 4, cv = 0.9 + crH(x, z, 152) * 0.2; tk[1].add(x, nrGround(x, z) - 0.1, z, hq * TAU, hgt * 0.95, hgt, [cv, cv, cv * 0.95]); nrShade(x, z, hgt * 0.95 * CR0[1], 1); nTrees++; }   // the single trees on the map
      // the woods round the fans' camps: their one big circle (exclPush above) keeps the forest's draws off, though the map has woods there. Spruce and beech between the
      // tents and the cars, on hashed spots (no draws from R: the forest elsewhere stays as it is), clear of the crowd, the camp and everything else that stands there
      const cset = new Set(camps), other = (x, z, m) => { for (const e of eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)) || []) if (!cset.has(e) && Math.hypot(x - e.x, z - e.z) < e.r + m) return true; return tabor.some(e => Math.hypot(x - e[0], z - e[1]) < e[2] + m); };
      let nCamp = 0;
      for (const e of camps) for (let a = Math.ceil((e.x - e.r) / 6.8); a * 6.8 < e.x + e.r; a++) for (let b = Math.ceil((e.z - e.r) / 6.8); b * 6.8 < e.z + e.r; b++) {
        const x = (a + (crH(a, b, 211) - 0.5) * 0.8) * 6.8, z = (b + (crH(a, b, 212) - 0.5) * 0.8) * 6.8; if (Math.hypot(x - e.x, z - e.z) > e.r || camps.find(q => Math.hypot(x - q.x, z - q.z) < q.r) !== e || nrLC(x, z) !== 1 || crH(a, b, 213) > 0.9) continue;
        const n = nrNear(x, z), hq = crH(a, b, 214); if ((n.i >= 0 && n.dd < 11.5) || other(x, z, 1)) continue;
        const sp = P.n1(x * 2.2 + 500, z * 2.2) < 0.55 ? 0 : 1, hgt = sp ? 8.5 + hq * 4.5 : 10 + hq * 5.5, cv = 0.86 + crH(a, b, 215) * 0.28;
        if (plant(sp, nrDist(x, z) > 45, x, nrGround(x, z) - 0.1, z, crH(a, b, 216) * TAU, hgt * (sp ? 1.05 : 1), hgt, [cv, cv, cv])) nCamp++; }
      nPr.camp = nCamp;
      for (const side of [-1, 1]) for (let d = 17930; d < 19560; d += 13) {   // Döttinger Höhe: a row of poplars and beech along the field edge, both sides
        const [x, z] = onSide(sAt(d + (crH(d, side, 61) - 0.5) * 6), side, 15 + crH(d, side, 62) * 5); if (nrLC(x, z) === 1 || excluded(x, z) || !clear(x, z, 2)) continue;
        const hq = crH(d, side, 63), pop = hq < 0.6, hgt = pop ? 15 + hq * 9 : 10 + hq * 4, cv = 0.9 + crH(d, side, 64) * 0.2;
        plant(1, false, x, nrGround(x, z) - 0.1, z, crH(d, side, 65) * TAU, hgt * (pop ? 0.42 : 0.9), hgt, [cv * (pop ? 0.92 : 1), cv * (pop ? 1.05 : 1), cv * 0.9]);
      }
    }
    const lt = World.rastje ? World.rastje.listje(def, tk.concat(tf)) : null;   // (Realizem G: the leaves' measured hue, js/world-rastje.js)
    for (const t of tk) t.addTo(root, true);
    yield;
    for (const t of tf) t.addTo(root, false);

    /* ---- terrain tiles and the grass verges (256 m chunks), coloured now: the forest floor under the trees ---- */
    let nTiles = 0, nStb = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { if (k && k % (3 * Math.ceil(tiles.length / 9)) === 0) yield; const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      for (const V of bankine) {   // (the grass shoulders of the roads under the track)
        const gb = new RB(true), prej = Float32Array.from(V.flat(2)); let pg = -1;
        V.forEach((pts, i) => { for (const [e, o] of [[1, 2], [4, 3]]) {   // (the shoulder's top over the ground beside the road, which bit a notch out of the road's edge)
          let y = pts[e][1]; const y1 = y + 0.5; for (const W of [V[i - 1] || pts, pts, V[i + 1] || pts]) for (const u of [0, 0.5, 1]) { const at = (k) => (lerp(pts[e][k], pts[o][k], u) + lerp(W[e][k], W[o][k], u)) / 2; y = Math.max(y, Math.min(y1, nrGround(at(0), at(2)) + 0.03)); }
          pts[e][1] = y; } });
        for (const pts of V) { const q = gb.row(pts, pts.map(p => nrGCol(p[0], p[2])), pts.map(p => [p[0] / 14, -p[2] / 14])); if (pg >= 0) { gb.link(pg, q, 0, 2); gb.link(pg, q, 3, 5); } pg = q; }
        const me = addM(gb, gMat); if (me) { me.userData.prej = prej;   // (prej: the shape before the lift, for the animals' test of a free place, else a glade and its trees move; lit as the ground it runs into: with its own faces' normals, turned the other way than the slope, it was a pale band with a wavy edge)
          const N = me.geometry.attributes.normal, pts = V.flat();
          for (let k = 0; k < pts.length; k++) { const t = [1, 0.6, 0][Math.min(k % 6, 5 - k % 6)], [x, , z] = pts[k], gx = (nrGround(x - NRC, z) - nrGround(x + NRC, z)) / (2 * NRC), gz = (nrGround(x, z - NRC) - nrGround(x, z + NRC)) / (2 * NRC), l = Math.hypot(gx, 1, gz);
            const a = N.getX(k) * (1 - t) + gx / l * t, b = N.getY(k) * (1 - t) + t / l, c = N.getZ(k) * (1 - t) + gz / l * t, n = Math.hypot(a, b, c); N.setXYZ(k, a / n, b / n, c / n); } }
      }
      if (bregovi.length) {   // (the banks of the ponds: damp earth by the water, then the terrain's own colour and picture)
        const gb = new GB(true), U = (p) => [p[0] / 14, -p[2] / 14], cr = (p, k) => { const c = nrGCol(p[0], p[2]); return k ? c : [c[0] * 0.6, c[1] * 0.52, c[2] * 0.5]; };
        for (const V of bregovi) for (let k = 0; k + 1 < V.length; k++) for (const e of [0, 1]) { const q = [V[k][e], V[k + 1][e], V[k + 1][e + 1], V[k][e + 1]]; gb.quadUp(...q, [cr(q[0], e), cr(q[1], e), cr(q[2], 1), cr(q[3], 1)], q.map(U)); }
        addM(gb, gMat);
      }
      const vg = [0.96, 1.0, 0.9], dirt = [1.1, 0.84, 0.72];   // the mown verge; worn to earth along the road edge in patches
      for (let c0 = 0; c0 < N; c0 += CH) {
        const gv = new RB(true), pv = [-1, -1];
        for (let ii = c0; ii <= Math.min(c0 + CH, N); ii++) {
          const i = ii % N, wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; if (k < 3) return vg; const gc = nrGCol(p[0], p[2]); return k === 3 ? [lerp(vg[0], gc[0], 0.5), lerp(vg[1], gc[1], 0.5), lerp(vg[2], gc[2], 0.5)] : gc; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };   // rows run left -> right
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));   // (the terrain tiles' grass scale: no seam)
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        if (SC) SC.robovi(gv, c0, Math.min(c0 + CH, N), nrGCol);
        addM(gv, gMat);
      }
      // (Realizem G: the ground's measured hue on its material, asked while G.col is still the game's own; js/world-rastje.js)
      const rt = World.rastje ? World.rastje.tla(def, { lc: nrLC, dist: nrDist, gcol: nrGCol, avg: gMat.map.avgCol, x0: G.x0, z0: G.z0, x1: G.x0 + G.ntx * NRC * NRT, z1: G.z0 + G.ntz * NRC * NRT }) : null;
      if (rt) gMat.color.setRGB(rt[0], rt[1], rt[2]);
      if (rt || lt) out.rastje = { moc: World.rastje.MOC, tla: rt, drevesa: lt };
      if (SC) {   // (the side roads' strips and the orange posts across their openings in the rails)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nStb = SC.predmeti((x, z) => scen.get(x, z)); out.stebricki = SC.stebricki;   // (where the posts stand: read by the tests)
      }
      G.cov = P.edge = null;   // (build only; G.col after the roadside ground below)
    }
    yield;

    const krpe = mehkeKrpe(root, gMat, (x, z, m) => naSpodnji(x, z, m) || naPark(x, z, m) || naBoksih(x, z, m) || !!(OK && OK.on(x, z, m)), kerb);
    try {
      if (World.ext && World.ext.goreRob && World.ext.goreRob.LOOK && World.ext.goreRob.LOOK.nring) World.ext.goreRob({ excluded: (x, z) => excluded(x, z) || naMivki(x, z) || naKraku(x, z, 1.2), root, out }, 'nring', { gH: nrGround, slope: nrSlope, lc: nrLC, near: nrNear, bad: (x, z) => naPark(x, z, 0.5) || naBoksih(x, z, 0.5), hide: (x, z) => naSpodnji(x, z, 0.8) || !!(OK && OK.on(x, z, 0.8)) });   // (the roadside ground: js/world-chase-bt17.js; hide: drawn but not shown on the roads under the track and on the asphalt round the houses, so that the plants elsewhere stay where they are)
    } finally { krpe(); G.col = null; }   // (build only)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    if (HS) HS.addTo(sceneryGroup);   // (the builder's houses: one material, the façade atlas)
    if (OK) OK.addTo(sceneryGroup, tex);   // (the ground round them: the asphalt and the makadam, a material each)
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: atlas })); if (bm) bm.castShadow = false;
    addM(crowdG, crowdUV(new THREE.MeshLambertMaterial({ map: tex.crowd, vertexColors: true }), 1, 0.11, 0.1));
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, edgeTrees: nEdge, posts: nPosts, buildings: nBld, fans: nFans, decals: nDecals, stranske: SC ? SC.n : 0, stebricki: nStb, gates: nGates, dan: dan.n, mreze: nMreze };   // (read by the tests)
    if (HS) out.stats.stavbe = HS.stats; if (OK) out.stats.okolica = OK.stats; out.okolica = OK;   // (the ground round the houses: js/world-potke.js)
    return out;
  }

  World.keep('NR', 'nring');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.nring = (scene, tex, opts) => buildNring(scene, tex, opts);
})();
