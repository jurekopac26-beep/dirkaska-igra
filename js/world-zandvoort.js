/* =========================================================================
   WORLD — Zandvoort, Nizozemska (theme 'zandvoort'): the circuit in the dunes by the North Sea north of Zandvoort (Noord-Holland), its own
   parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.zandvoort) goes on
   API.rbLook; World.ext.zandvoort builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (N3), the track: docs/proge/zandvoort.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.pad, LK.lane, LK.fl, LK.colMod, LK.verge): the dunes round the circuit in
   their colours (marram grass grey-green and straw, the darker scrub, the sand blown out of them: def.sk.sand, OSM natural=sand), clumps
   of marram grass by the road and the sea buckthorn's grey-green bushes in the dune valleys; the pines, birches and poplars of the dune
   woods (js/world-harju.js's hjTreeGeo, js/world.js's nrTreeGeo); the ponds in the dune valleys (def.sk.pond: OSM natural=water) in
   their beds, reeds round them; the ground under the whole pit lane level with it; the two banked corners (def.bank: the shared builder
   tilts the road, its kerbs, verges and barriers); the buildings by the circuit (def.sk.bld: OpenStreetMap); the Dutch flag and orange
   ones among the fans' flags, the grandstands full of orange. Only place names on its boards (no names of the circuit, its corners'
   people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, IChunks, NRC, NR_A64, TAU, addShore, box, clamp, crH, lerp, mergeBands, nrDist, nrGH, nrGround, nrLC, nrLCf, nrNear, rng, shoreBand, sstep, tuftGeo, tuftWindMat,
    waterMat, waterline } = API;
  // the text boards: place names (the town, the province, the country, the region of the dunes, the sea, the villages and the town inland),
  // the grandstands' names (def.stands) and the start line's
  const ZV_BAN = [['ZANDVOORT', '#e8641a', '#fff', '#fff'], ['NOORD-HOLLAND', '#1d3f6e', '#fff', '#f7a600'], ['START · FINISH', '#16181c', '#fff', '#f36c21'], ['NEDERLAND', '#f36c21', '#fff', '#fff'],
    ['KENNEMERLAND', '#1d3f6e', '#fff', '#f36c21'], ['NOORDZEE', '#245a7a', '#fff', '#fff'], ['BLOEMENDAAL', '#245a3a', '#fff', '#f36c21'], ['HAARLEM', '#b8102c', '#fff', '#fff']];
  const ZV_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const ZV_SHIRTS = [[1, 0.47, 0.08], [0.97, 0.55, 0.12], [0.95, 0.4, 0.06], [0.95, 0.95, 0.93], [0.12, 0.18, 0.36], [0.14, 0.14, 0.16], [1, 0.5, 0.1], [0.4, 0.42, 0.46],
    [0.78, 0.1, 0.16], [0.13, 0.28, 0.55], [0.92, 0.92, 0.9], [0.98, 0.62, 0.2]];   // the fans' shirts: orange above all, white, navy, black and grey, the flag's red and blue
  const ZV_SANDC = [2.3, 1.56, 2.7];   // (the dunes' sand over the grass picture: pale, not green, so the grass shader leaves it)
  const ZV_GRAVEL = [0.88, 0.9, 0.91];   // (over the shared sand picture, tan: a pale greyish gravel)
  const ZV_DEPTH = 1.8;   // (a pond's bed: this much under the ground round it)
  let SAND = () => 0, POND = null, SCRUB = null;   // (the sand's mask and the ponds' of the build under way: colMod makes them, the pad, the verges and LK.extra use them)
  const ZV_BASIN = [158, -283.5, 20.5, 13.5];   // (the infiltration basin inside the hairpin, its OSM outline as an ellipse: centre, half axes)

  // the sand in the dunes (def.sk.sand: OSM outlines) as a soft mask, 4 m cells: 0 outside .. 1 inside, a cell's blur at the edges
  function zvSand(def) {
    const polys = (def.sk && def.sk.sand) || []; if (!polys.length) return () => 0;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const p of polys) for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); }
    const C = 4; x0 -= 2 * C; z0 -= 2 * C; const nx = Math.ceil((x1 - x0) / C) + 3, nz = Math.ceil((z1 - z0) / C) + 3, M = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) {   // (scanlines: each outline even-odd across the row through the cells' centres)
      const z = z0 + (j + 0.5) * C;
      for (const p of polys) {
        const xs = []; for (let k = 0, n = p.length; k < n; k += 2) { const ax = p[k], az = p[k + 1], bx = p[(k + 2) % n], bz = p[(k + 3) % n]; if ((az > z) !== (bz > z)) xs.push(ax + (z - az) * (bx - ax) / (bz - az)); }
        xs.sort((a, b) => a - b);
        for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil((xs[q] - x0) / C - 0.5)); i < nx && x0 + (i + 0.5) * C < xs[q + 1]; i++) M[j * nx + i] = 1;
      }
    }
    const B = new Float32Array(nx * nz);   // (a 3 x 3 blur: soft edges between the sand and the grass)
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) s += M[(j + b) * nx + i + a]; B[j * nx + i] = s / 9; }
    return (x, z) => { const fx = (x - x0) / C - 0.5, fz = (z - z0) / C - 0.5, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return 0;
      const u = fx - i, v = fz - j, k = j * nx + i; return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + nx] * (1 - u) + B[k + nx + 1] * u) * v; };
  }

  // the ponds (def.sk.pond: 0 / 1 on 5 m cells, run-length coded as the land cover is, two classes of 32 runs): the mask M, and f(x, z), its
  // soft version (blurred twice over 3 x 3 cells: 0 from 10 m out of a pond .. 1 inside it), the pad's and the ground's colours
  function zvPond(def, key) {   // (key: another mask of def.sk's of the same kind, the scrub's)
    const P = def.sk && def.sk[key || 'pond']; if (!P) return null;
    const { x0, z0, nx, nz, cell: C } = P, n = nx * nz, M = new Uint8Array(n);
    for (let p = 0, k = 0; k < n && p < P.rle.length;) { const v = NR_A64.indexOf(P.rle[p++]); let r = (v & 31) + 1; if ((v & 31) === 31) { let e; do { e = NR_A64.indexOf(P.rle[p++]); r += e; } while (e === 63); } M.fill(v >> 5, k, Math.min(n, k + r)); k += r; }
    let B = Float32Array.from(M);
    for (let it = 0; it < 2; it++) { const O = new Float32Array(n);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < nx && J < nz) s += B[J * nx + I]; } O[j * nx + i] = s / 9; }
      B = O; }
    const f = (x, z) => { const fx = (x - x0) / C - 0.5, fz = (z - z0) / C - 0.5, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return 0;
      const u = fx - i, v = fz - j, k = j * nx + i; return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + nx] * (1 - u) + B[k + nx + 1] * u) * v; };
    return { M, f, x0, z0, nx, nz, C };
  }

  // the trees (LK.woods, on the builder's land cover: 0 the circuit's lawns, 1 the dune woods, 2 the dunes, 3 built-up): 0 Scots pine, 1 silver
  // birch (js/world-harju.js's), 2 a broadleaf, the white poplars and oaks of the dune valleys (js/world.js's beech); 3-5 the plainer ones far
  // from the road. The woods low (the wind off the sea), pines in stands of their own (the noise), birches at their edges; a low pine or
  // birch seeded on the dunes here and there, lone trees by the buildings
  const ZV_WOODS = {
    n: 3, geo: (k) => { const sp = k % 3, far = k >= 3; return sp === 2 ? API.nrTreeGeo(far ? 3 : 1) : API.hjTreeGeo(sp === 0 ? 1 : 2, far); },
    cr: [0.3, 0.3, 0.33], p: [0.004, 0.85, 0.01, 0.03],
    pick(cl, R, far, x, z) {
      const P = API.NR, r = R(), r2 = R(); let sp, h;
      if (cl === 1) { const blk = P.n1(x * 0.7 + 260, z * 0.7 - 410); sp = r < 0.16 ? 1 : blk < 0.5 ? 0 : 2; h = sp === 0 ? 10 + r2 * 6 : sp === 1 ? 8 + r2 * 5 : 9 + r2 * 6; }
      else if (cl === 2) { sp = r < 0.6 ? 0 : 1; h = 3 + r2 * 4; }
      else { sp = r < 0.4 ? 2 : r < 0.75 ? 1 : 0; h = 7 + r2 * 6; }
      if (far) h *= 1.08;
      return [sp, h, h * (sp === 0 ? 0.62 + r2 * 0.22 : sp === 1 ? 0.58 + r2 * 0.2 : 0.9 + r2 * 0.25)];
    },
  };

  // LK.pad (the builder's ground round the circuit, before it is built): the ground under the whole pit lane level with it (the builder levels
  // it by the pit building), easing out 10 m past it; the ponds' beds ZV_DEPTH under the ground round them (their soft mask), not inside the
  // barriers, fully only 5 m past them
  function zvPad(pad0) {
    const T = API.T, NRN = API.NRN, pd = T.def.pit, sd = pd && pd[0] < 0 ? -1 : 1;
    return (x, z, h) => {   // (NRN: the nearest road sample of the point being built, its offset and its distance past the barriers: js/world.js nrH)
      const h0 = h; h = pad0(x, z, h);
      // the banked corners (def.bank): the pit complex's level ground (the builder's pad, 11.5-125 m right of the straight) reaches the left
      // behind the paddock (790-828 m), and there it stood up to 1.3 m over the inner half of the tilted road and its kerb. By a banked
      // stretch the road's own ground wins: inside the barriers as World built it (under the banked surface), behind them back to the level
      // ground over 16 m; only ever lower (the outside of the bank keeps the paddock's level). Drawn ground only: the cars ride Track's surface
      // ... and where the bank twists in and out (22 + 6 m each end) the 8 m ground mesh can't follow the twisted road: it showed through the
      // kerb's outer edge at the second banking's entry (3650-3654 m, 0.14 m). The ground inside the barriers a little lower there
      if (T.bank && NRN.i >= 0) { const i = NRN.i, N = T.N, bk = T.bank[i], dd = NRN.dd;
        if (bk > 0 && h > h0 && dd < 16) h = lerp(h, lerp(h0, h, sstep(0, 16, dd)), sstep(0, 0.03, bk));
        if (dd < 3) { const tw = Math.abs(T.bank[(i + 1) % N] - T.bank[(i + N - 1) % N]) / (2 * T.ds); if (tw > 0) h -= Math.min(0.35, 24 * tw) * sstep(3, 1, dd); } }
      if (pd && NRN.i >= 0) {
        const s = NRN.i * T.ds, p = T.pitAt(s), q = NRN.lat * sd;
        if (p && q > 0) { const f = sstep(p.o + 14, p.o + 4, q); if (f > 0) h = lerp(h, T.elevAt(API.wrapS(s)).y - 0.14, f); }
      }
      const PO = POND; if (!PO) return h;
      const f = PO.f(x, z); if (!(f > 0.01)) return h;
      return h - ZV_DEPTH * sstep(0.01, 0.55, f) * sstep(1, 5, NRN.dd);
    };
  }

  // a clump of common reed (height 1, about 1 wide): upright leaves close together, brown-green, a brown plume on every third stalk
  const ZV_WATER = 0x39422f;
  // the sun's glint on a small sheltered pond: a faint sheen (the shared one, made for the open sea, is a white sheet at 2,800 m)
  function zvDull(m) {
    const f = m.onBeforeCompile, k = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('0.07 * pow( wSd, 8.0 ) + 1.1 * pow( wSd, 160.0 )', '0.03 * pow( wSd, 8.0 ) + 0.16 * pow( wSd, 160.0 )'); };
    m.customProgramCacheKey = () => k.call(m) + '|dull';
  }
  function zvReedGeo() {
    const P = [], C = [], N = [], R = rng(5663), LOW = [0.3, 0.33, 0.17], LEAF = [0.5, 0.56, 0.28], PLUME = [0.52, 0.42, 0.29];
    for (let k = 0; k < 12; k++) {
      const a = k * 2.4, d = 0.46 * Math.sqrt((k + 0.5) / 12), x = Math.cos(a) * d, z = Math.sin(a) * d, f = R() * Math.PI, w = 0.075, h = 0.7 + R() * 0.3, wx = Math.cos(f) * w, wz = Math.sin(f) * w;
      P.push(x - wx, 0, z - wz, x + wx, 0, z + wz, x + (R() - 0.3) * 0.2, h, z + (R() - 0.5) * 0.2);
      C.push(...LOW, ...LOW, ...(k % 3 ? LEAF : PLUME)); for (let q = 0; q < 3; q++) N.push(0, 1, 0);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return g;
  }

  // the ponds: each its water flat at its level (a little under the lowest ground round it, 15 m out of it, where the pad leaves the ground as
  // it is), over its cells and two more round them where the ground lies under it (the beds' sides cut the water into its shore); reeds round
  // the shore (zvReedGeo); nobody standing in the water, no tree in it (the trees keep off the pad's
  // ground anyway)
  function zvPonds({ root, tex, out, exclPush, CR, excluded }, st, reed) {
    const PO = POND; if (!PO) return;
    const { M, nx, nz, x0, z0, C } = PO, n = nx * nz, lab = new Int32Array(n).fill(-1), comps = [], X = (i) => x0 + (i + 0.5) * C, Z = (j) => z0 + (j + 0.5) * C;
    for (let s = 0; s < n; s++) {   // (the ponds: the mask's 4-connected parts)
      if (!M[s] || lab[s] >= 0) continue;
      const id = comps.length, cells = [s]; lab[s] = id;
      for (let q = 0; q < cells.length; q++) { const c = cells[q], i = c % nx, j = (c - i) / nx;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const k = J * nx + I; if (M[k] && lab[k] < 0) { lab[k] = id; cells.push(k); } } }
      comps.push(cells);
    }
    const gw = new GB(true), wc = [1, 1, 1], RR = rng(5641), near = new Uint8Array(n), own = new Int32Array(n).fill(-1), inR = new Uint8Array(n), bands = [], G = API.NR.G;
    const NX = nx + 1, CH = new Float32Array(NX * (nz + 1)).fill(NaN), gC = (K) => { let v = CH[K]; if (v !== v) { const I = K % NX; v = CH[K] = nrGround(x0 + I * C, z0 + (K - I) / NX * C); } return v; };   // (the ground at the cells' corners)
    const inner = (K) => { const I = K % NX, J = (K - I) / NX; return I >= 1 && J >= 1 && I < nx && J < nz && inR[(J - 1) * nx + I - 1] && inR[(J - 1) * nx + I] && inR[J * nx + I - 1] && inR[J * nx + I]; };
    const hp = [], hpPush = (e) => { hp.push(e); for (let i = hp.length - 1; i > 0;) { const p = (i - 1) >> 1; if (hp[p][0] <= hp[i][0]) break; [hp[p], hp[i]] = [hp[i], hp[p]]; i = p; } },
      hpPop = () => { const t = hp[0], e = hp.pop(); if (hp.length) { hp[0] = e; for (let i = 0; ;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hp.length && hp[l][0] < hp[m][0]) m = l; if (r < hp.length && hp[r][0] < hp[m][0]) m = r; if (m === i) break; [hp[m], hp[i]] = [hp[i], hp[m]]; i = m; } } return t; };
    comps.forEach((cells, pid) => {
      const D = new Map();   // (the cells round the pond, 1..3 out of it: their distance, the Chebyshev one)
      for (const c of cells) { const i = c % nx, j = (c - i) / nx;
        for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const k = J * nx + I; if (M[k]) continue;
          const d = Math.max(Math.abs(a), Math.abs(b)), e = D.get(k); if (e == null || d < e) D.set(k, d); } }
      let lo = 1e9, bed = 1e9;
      for (const [k, d] of D) if (d === 3) { const i = k % nx, j = (k - i) / nx; lo = Math.min(lo, nrGround(X(i), Z(j))); }
      for (const c of cells) { const i = c % nx, j = (c - i) / nx; bed = Math.min(bed, nrGround(X(i), Z(j))); }
      if (!(lo < 1e8)) return;
      // its level: under the ground round it, over its bed, and under the lowest pass out of R (its cells and two round them: a minimax
      // flood over their corners from the lowest corner of its bed), so its water never ends over lower ground at the edge of what is drawn
      // (a pond on the slope of a deeper one's hollow, the ridge between them carved by the pad: lower, or dry if its bed lies over the
      // pass); under water the corners the flood reaches below its level, its water over the cells round them (one pond's only)
      const R = [...cells, ...[...D].filter(([, d]) => d <= 2).map(([k]) => k)];
      for (const k of R) inR[k] = 1;
      let s0 = -1;
      for (const c of cells) { const i = c % nx, j = (c - i) / nx; for (const K of [j * NX + i, j * NX + i + 1, (j + 1) * NX + i, (j + 1) * NX + i + 1]) if (s0 < 0 || gC(K) < gC(s0)) s0 = K; }
      const cost = new Map([[s0, gC(s0)]]); let pass = 1e9; hp.length = 0; hpPush([gC(s0), s0]);
      while (hp.length) {
        const [cv, K] = hpPop(); if (cv > cost.get(K)) continue;
        if (!inner(K)) { pass = cv; break; }
        for (const N of [K - 1, K + 1, K - NX, K + NX]) { const nc = Math.max(cv, gC(N)), e = cost.get(N); if (e == null || nc < e) { cost.set(N, nc); hpPush([nc, N]); } }
      }
      for (const k of R) inR[k] = 0;
      const lv = Math.min(Math.max(lo - 0.15, bed + 0.3), pass - 0.03), wet = [];
      for (const [K, cv] of cost) if (cv <= lv) { const I = K % NX, J = (K - I) / NX; for (let b = -1; b <= 0; b++) for (let a = -1; a <= 0; a++) { const k = (J + b) * nx + I + a; if (!near[k]) { near[k] = 1; own[k] = pid; wet.push(k); } } }
      if (!wet.length) return;   // (dry: a hollow)
      for (const k of wet) {
        const i = k % nx, j = (k - i) / nx;
        st.water += C * C;
        if (nrDist(X(i), Z(j)) < 60) CR.avoid(X(i), Z(j), C * 0.75);   // (nobody standing in it: only by the road are there any)
      }
      { // its water: the cells in rectangles (a run along a row, grown down over the rows with the same run): one flat plane at its level, its
        // picture and its light from the place alone, so the same water in fewer triangles
        const Q = (x, z) => [x, lv, z], uv = (x, z) => [x / 16, -z / 16], done = new Set();
        const wetAt = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && own[j * nx + i] === pid && !done.has(j * nx + i);
        for (const k of [...wet].sort((a, b) => a - b)) {
          if (done.has(k)) continue;
          const i = k % nx, j = (k - i) / nx; let i1 = i, j1 = j;
          while (wetAt(i1 + 1, j)) i1++;
          for (;;) { let ok = true; for (let a = i; a <= i1 && ok; a++) ok = wetAt(a, j1 + 1); if (!ok) break; j1++; }
          for (let b = j; b <= j1; b++) for (let a = i; a <= i1; a++) done.add(b * nx + a);
          const xa = x0 + i * C, za = z0 + j * C, xb = x0 + (i1 + 1) * C, zb = z0 + (j1 + 1) * C;
          gw.quadUp(Q(xa, zb), Q(xb, zb), Q(xb, za), Q(xa, za), [wc, wc, wc, wc], [uv(xa, zb), uv(xb, zb), uv(xb, za), uv(xa, za)]);
        }
      }
      { // its shore band (the shallows, a little foam lapping at the waterline: js/world.js's shoreBand over the terrain's own triangles at its
        // level), only over the cells of its water: none past it, none over a neighbour's
        let ia = 1e9, ib = -1e9, ja = 1e9, jb = -1e9;
        for (const k of wet) { const i = k % nx, j = (k - i) / nx; ia = Math.min(ia, i); ib = Math.max(ib, i); ja = Math.min(ja, j); jb = Math.max(jb, j); }
        const gi0 = clamp(Math.floor((x0 + (ia - 1) * C - G.x0) / NRC), 2, G.nx - 3), gi1 = clamp(Math.ceil((x0 + (ib + 2) * C - G.x0) / NRC), 2, G.nx - 3),
          gj0 = clamp(Math.floor((z0 + (ja - 1) * C - G.z0) / NRC), 2, G.nz - 3), gj1 = clamp(Math.ceil((z0 + (jb + 2) * C - G.z0) / NRC), 2, G.nz - 3);
        const wl = waterline(nrGH, G.x0, G.z0, NRC, gi0 - 2, gi1 + 2, gj0 - 2, gj1 + 2, lv);
        const sd = (x, z) => { const i = Math.floor((x - x0) / C), j = Math.floor((z - z0) / C); return i >= 0 && j >= 0 && i < nx && j < nz && own[j * nx + i] === pid ? wl(x, z) : -10; };
        if (gi1 > gi0 && gj1 > gj0) bands.push(shoreBand(G.x0 + gi0 * NRC, G.z0 + gj0 * NRC, G.x0 + gi1 * NRC, G.z0 + gj1 * NRC, lv + 0.015, sd, 16));
      }
      for (const k of R) {   // reeds along the shore: in the shallows (to 0.45 m deep) and on the wet edge (to 0.25 m over the water), up to four clumps in a cell, in belts with gaps
        const i = k % nx, j = (k - i) / nx;
        for (let q = 0; q < 4; q++) {
          const x = x0 + (i + RR()) * C, z = z0 + (j + RR()) * C, y = nrGround(x, z);
          if (y < lv - 0.45 || y > lv + 0.25 || API.NR.n2(x * 0.5 + 70, z * 0.5) < 0.45 || nrDist(x, z) > 160 || excluded(x, z)) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 4) continue;
          const hh = 1.3 + RR() * 0.8, cv = 0.86 + RR() * 0.24;
          reed.add(x, Math.max(y, lv) - 0.15, z, RR() * TAU, 1.5 + RR() * 0.7, hh, [cv, cv, cv]); st.reeds++;
        }
      }
      st.ponds++;
    });
    if (!gw.empty) {
      // standing water between the dunes: dark, olive-brown over its bed of mud and plants, the sky and the banks mirrored in it (plain: without the
      // shared builder's picture of water, whose turquoise and pale lines belong to a pool or the sea)
      const WO = { plain: true, len: 0.6, amp: 0.22, refl: 0.42, land: 0.85, shal: 0.2, lap: 0.12, surf: 0 }, wm = new THREE.Mesh(gw.geometry(), waterMat(tex, Object.assign({ color: ZV_WATER }, WO)));
      wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); wm.name = 'ponds'; root.add(wm); out.dyn.water = tex.water;   // (World.update: the ripples' clock)
      const sh = addShore(root, mergeBands(bands), { map: tex.water, color: wm.material.color }, WO); if (sh) sh.name = 'pondShores';
      for (const m of [wm, sh]) if (m) { zvDull(m.material); m.material.userData.noCloud = true; }   // (all the ponds' bands in one draw; noCloud: the cloud shadows know the water by its picture, this one has none)
    }
    st.water = Math.round(st.water);
    for (let k = 0; k < n; k += 3) if (near[k]) { const i = k % nx, j = (k - i) / nx; exclPush(X(i), Z(j), C); }   // (no bush in the water)
  }

  // the dunes by the road: clumps of marram grass on them, from 3 m past the barriers to 30 m out (in drifts: the noise; not on the bare sand
  // of a blow-out, nor in the ponds); the sea buckthorn's bushes (zvBushGeo: four soft lumps, wider than tall, grey-green) in
  // the dune valleys, in thickets with gaps, from 12 m past the barriers to 140 m out; the trees and the crowds keep clear of them
  // a thicket of sea buckthorn (height 1, about 2 wide): low, broad and rounded, its lumps down to the sand, silver grey-green (habitat 2160;
  // until 25. 12. 2026 the beech's crown sunk into the ground, of which only its pointed top was seen)
  function zvBushGeo() {
    const b = new API.AB(), R = rng(5659), C = [0.37, 0.43, 0.3];
    for (const [x, y, z, r, k] of [[0, 0.42, 0, 0.56, 1], [0.58, 0.26, 0.2, 0.42, 0.92], [-0.42, 0.3, -0.42, 0.44, 1.08], [-0.34, 0.22, 0.52, 0.38, 0.96]])
      API.aPuff(b, x, y, z, r, 1, [C[0] * k, C[1] * k, C[2] * k], R, 0.26, 0.55, 1.3, -0.72);
    return b.geometry();
  }
  // a low shrub of the thickets' edge and the open dune (0.6 to 1.35 m high): the same foliage in two lumps, its faces under the sand left out;
  // there are many of them, so each has two fifths of the faces of zvBushGeo and they stand in chunks of their own, of ZV_LOW m (the phone's vertices: tests/browser/perf.test.mjs)
  const ZV_LOW = 128;
  function zvLowGeo() {
    const b = new API.AB(), R = rng(5689), C = [0.37, 0.43, 0.3];
    for (const [x, y, z, r, sy, k] of [[-0.14, 0.34, -0.06, 0.66, 0.9, 1], [0.5, 0.24, 0.24, 0.46, 0.85, 0.94]])
      API.aPuff(b, x, y, z, r, sy, [C[0] * k, C[1] * k, C[2] * k], R, 0.26, 0.55, 1.3, -0.4);
    return b.geometry();
  }
  // the bushes' foliage: a tiling picture of leaf clumps (how light), laid over the lumps from two sides by the place on the
  // plant, in metres, so a big bush has more leaves and not bigger ones; at a lump's outline the gaps between the leaves are left out, so it ends ragged,
  // not in a smooth line. Per pixel only: not one vertex more
  let zvLeafT = null;
  function zvLeafTex() {
    if (zvLeafT) return zvLeafT;
    const S = 128, R = rng(5737), h = new Float32Array(S * S);
    for (let k = 0; k < 620; k++) {   // leaves and twigs' ends: small slanted ovals, the later ones over the earlier
      const x0 = R() * S, y0 = R() * S, a = R() * Math.PI, l = 3.4 + R() * 4.6, w = 1.5 + R() * 1.7, v = 0.3 + 0.7 * k / 620 * (0.7 + 0.3 * R()), c = Math.cos(a), n = Math.sin(a);
      for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const u = (i * c + j * n) / l, t = (j * c - i * n) / w, d = u * u + t * t; if (d < 1) h[((Math.floor(y0) + j + S) % S) * S + (Math.floor(x0) + i + S) % S] = v * (1 - 0.35 * d); }
    }
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
    for (let k = 0; k < S * S; k++) { im.data[4 * k] = im.data[4 * k + 1] = im.data[4 * k + 2] = Math.round(255 * h[k]); im.data[4 * k + 3] = 255; }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (zvLeafT = t);
  }
  function zvBushMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLeaf = { value: zvLeafTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLf;\nvarying float vLe;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vLf = position;\n  #ifdef USE_INSTANCING\n    vLf = position * vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) ) + instanceMatrix[3].xyz * vec3( 0.37, 0.0, 0.37 );\n  #endif\n  vLe = dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLeaf;\nvarying vec3 vLf;\nvarying float vLe;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n  {\n    float lfA = texture2D( uLeaf, ( vLf.xz + vLf.y * vec2( 0.62, 0.35 ) ) * 0.62 ).r, lfB = texture2D( uLeaf, ( vLf.zx * vec2( 1.0, -1.0 ) + vLf.y * vec2( -0.5, 0.8 ) ) * 0.41 ).r;\n    float lf = lfA * 0.6 + lfB * 0.4;\n    if ( vLe < 0.5 && lf < 0.62 - vLe * 1.1 ) discard;\n    diffuseColor.rgb *= 0.3 + 1.32 * lf;\n  }');
    };
    m.customProgramCacheKey = () => 'zvBush';
    return m;
  }
  function zvDunes({ root, exclPush, excluded, CR }, st, tu) {
    const T = API.T, P = API.NR, R = rng(5647), PO = POND, bm = zvBushMat(), bush = new IChunks(zvBushGeo(), bm, 512), low = new IChunks(zvLowGeo(), bm, ZV_LOW);
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const dune = (x, z) => nrLC(x, z) === 2 && !(PO && PO.f(x, z) > 0.05) && SAND(x, z) < 0.5;
    // the bushes stand where OSM has scrub (SCRUB, 5 m cells; the 16 m land cover only keeps them out of the woods), none on the open sand and
    // grass between; in thickets (the noise), looser between them
    // the foliage's colour by the plant: silvery sea buckthorn, greener and darker shrubs between it (in groups: the noise), each a little its own
    const leaf = (x, z, a, cv) => { const g = sstep(0.42, 0.62, P.n4(x * 1.9 - 410, z * 1.9 + 95) + (a - 0.5) * 0.22); return [lerp(1.16, 0.86, g) * cv, lerp(1.12, 0.86, g) * cv, lerp(1.26, 0.9, g) * cv]; };
    const scrub = (x, z) => SCRUB ? SCRUB.f(x, z) > 0.55 && nrLC(x, z) !== 1 && !(PO && PO.f(x, z) > 0.05) && SAND(x, z) < 0.5 : dune(x, z);
    for (let z = z0 - 150; z < z1 + 150; z += 7) for (let x = x0 - 150; x < x1 + 150; x += 7) {   // the bushes
      const bx = x + (R() - 0.5) * 6, bz = z + (R() - 0.5) * 6, rr = R(), th = P.n1(bx * 0.9 + 330, bz * 0.9 - 120);
      if (rr > Math.max(sstep(0.5, 0.72, th) * 0.66, 0.08) || !scrub(bx, bz)) continue;
      const q = nrNear(bx, bz); if (q.i < 0 || q.dd < 12 || nrDist(bx, bz) > 140 || excluded(bx, bz) || P.pad(bx, bz, 0) !== 0) continue;
      const h = (1.8 + R() * 1.6) * 0.72, w = h * (1.15 + R() * 0.45), cv = 0.9 + R() * 0.2, y = nrGround(bx, bz);
      bush.add(bx, y - h * 0.06, bz, R() * TAU, w, h, leaf(bx, bz, (cv - 0.9) * 5, cv));
      exclPush(bx, bz, w * 0.4); CR.avoid(bx, bz, w * 0.5); st.bushes++;
    }
    {   // the thickets closed up: the same patches filled between their bushes with lower ones, and single low shrubs (creeping willow) in the open dune; an own random stream, nothing planted later moves
      const R2 = rng(5669);
      for (let z = z0 - 90; z < z1 + 90; z += 4.5) for (let x = x0 - 90; x < x1 + 90; x += 4.5) {
        const bx = x + (R2() - 0.5) * 4, bz = z + (R2() - 0.5) * 4, rr = R2(), a = R2(), c = R2(), th = P.n1(bx * 0.9 + 330, bz * 0.9 - 120), k = Math.max(sstep(0.5, 0.62, th) * 0.55, 0.32);
        if (rr > k || !scrub(bx, bz)) continue;
        const q = nrNear(bx, bz); if (q.i < 0 || q.dd < 8 || (q.dd > 40 && rr > k * 0.45) || nrDist(bx, bz) > 85 || excluded(bx, bz) || P.pad(bx, bz, 0) !== 0) continue;
        const h = 0.6 + a * 0.75, w = h * (1.25 + c * 0.6), cv = 0.88 + c * 0.24;
        low.add(bx, nrGround(bx, bz) - h * 0.08, bz, a * TAU * 7, w, h, leaf(bx, bz, c, cv)); st.low++;
      }
    }
    { const n0 = root.children.length; bush.addTo(root, false); low.addTo(root, false); for (let k = n0; k < root.children.length; k++) root.children[k].name = 'zvBush'; }   // (named: zvCutBack)
    for (let z = z0 - 40; z < z1 + 40; z += 3.4) for (let x = x0 - 40; x < x1 + 40; x += 3.4) {   // the marram grass
      const ax = x + (R() - 0.5) * 3.2, az = z + (R() - 0.5) * 3.2, gx = (Math.floor(x / 6.8) + 0.5 + (crH(Math.floor(x / 6.8), Math.floor(z / 6.8), 2.1) - 0.5) * 0.7) * 6.8, gz = (Math.floor(z / 6.8) + 0.5 + (crH(Math.floor(x / 6.8), Math.floor(z / 6.8), 5.3) - 0.5) * 0.7) * 6.8, tx = lerp(ax, gx, 0.55), tz = lerp(az, gz, 0.55), dr = P.n2(tx * 0.35 - 80, tz * 0.35 + 210);
      if (R() > Math.max(0.16, sstep(0.42, 0.6, dr) * 0.75)) continue;   // (in drifts, thinly between them; drawn together into clumps, not one by one over the sand)
      const q = nrNear(tx, tz); if (q.i < 0 || q.dd < 0.9 || q.dd > 36 || !dune(tx, tz) || excluded(tx, tz) || P.pad(tx, tz, 0) !== 0) continue;
      const s = 0.62 + R() * 0.45, dry = P.n3(tx * 0.6 + 40, tz * 0.6), cv = 0.92 + R() * 0.16;
      tu.add(tx, nrGround(tx, tz) - 0.05, tz, R() * TAU, s * (1 + R() * 0.3), s * (0.85 + R() * 0.25), [lerp(0.6, 0.8, dry) * cv, lerp(0.64, 0.74, dry) * cv, lerp(0.46, 0.5, dry) * cv]); st.marram++;
    }
    // the uncut grass the mower leaves at the barriers' foot, on the lawns (on the dunes the marram comes up to them); none along the pits or on a trap's sand
    const R3 = rng(5683), pd = T.def.pit, ps = pd ? (pd[0] < 0 ? -1 : 1) : 0;
    for (let i = 0; i < T.N; i += Math.max(1, Math.round(2.2 / T.ds))) for (const sd of [-1, 1]) {
      const a = R3(), b = R3(), c = R3(), d = R3(); if (a > 0.55 || (sd === ps && T.pitAt && T.pitAt(i * T.ds))) continue;
      const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 0.45 + b * 0.5), x = T.px[i] + T.nx[i] * o + T.tx[i] * (c - 0.5) * 2, z = T.pz[i] + T.nz[i] * o + T.tz[i] * (c - 0.5) * 2, q = nrNear(x, z);
      if (q.i < 0 || q.dd < 0.35 || nrLC(x, z) !== 0 || excluded(x, z) || P.pad(x, z, 0) !== 0 || SAND(x, z) > 0.3) continue;
      const s = 0.42 + d * 0.3; tu.add(x, nrGround(x, z) - 0.05, z, c * TAU * 5, s * 1.2, s, [0.6 + d * 0.16, 0.76 + d * 0.06, 0.4 + d * 0.06]); st.uncut++;
    }
  }

  // the scenery's chunks (ck 2: 256 m, the road's and its run-offs' few draws) drawn in squares of ZV_BIN m: each triangle in the square of
  // its centre, the same triangles in the same order, so three.js leaves out of the frame and out of the shadow's what is out of them (the
  // fans' camps and caravans on the built-up land, 107k vertices: one chunk of them was drawn whole twice, in the frame and in the shadow)
  const ZV_BIN = 128;
  function zvRebin(sc) {
    const S = Object.prototype.hasOwnProperty.call(sc, 'map') ? sc : Object.getPrototypeOf(sc);
    if (!S || !S.map || typeof S.addTo !== 'function' || !(S.size > ZV_BIN)) return;
    const addTo = S.addTo;
    S.addTo = function (group, mat, cast, recv) {
      const bins = new Map();
      for (const g of this.map.values()) {
        if (g.empty) continue;
        const P = g.P, N = g.N, C = g.C, U = g.U, cn = g.A ? 4 : 3;
        for (let t = 0, n = P.length / 9; t < n; t++) {
          const p = t * 9, cx = (P[p] + P[p + 3] + P[p + 6]) / 3, cz = (P[p + 2] + P[p + 5] + P[p + 8]) / 3, key = Math.floor(cx / ZV_BIN) + ',' + Math.floor(cz / ZV_BIN);
          let b = bins.get(key); if (!b) bins.set(key, b = new GB(!!U, g.A));
          for (let q = 0; q < 9; q++) { b.P.push(P[p + q]); b.N.push(N[p + q]); }
          for (let q = 0; q < 3 * cn; q++) b.C.push(C[t * 3 * cn + q]);
          if (U) for (let q = 0; q < 6; q++) b.U.push(U[t * 6 + q]);
        }
      }
      return addTo.call({ map: bins }, group, mat, cast, recv);
    };
  }

  // the circuit's own grass (OSM landuse=grass along the track, in the dunes on sand: natural=scrub, dune all round): short, dry, olive, with straw patches where
  // the sand lies near and by the asphalt's edge, not a lawn's deep green (how dry is an estimate, no free source tells). c: the colour over the
  // grass picture; a: how much of it (edge: more; soft: the wide lawns past the barriers, an even dry tone: strong patches came out there as orange and green blotches). From the place alone
  const ZV_DRY = [1.68, 1.08, 1.5];
  const zvTurf = (x, z, c, a, edge, soft) => { const P = API.NR, t = a * Math.min(0.85, (soft ? 0.34 : 0.2) + (soft ? 0.18 : 0.4) * sstep(0.36, 0.68, P.n4(x * 0.5 + 610, z * 0.5 - 240)) + (P.n3(x * 1.3 - 90, z * 1.3 + 35) - 0.5) * (soft ? 0.12 : 0.22) + edge);
    const m = Math.min(1, c[1]); return t > 0 ? [lerp(c[0], ZV_DRY[0] * m, t), lerp(c[1], ZV_DRY[1] * m, t), lerp(c[2], ZV_DRY[2] * m, t)] : c; };   // (m: the mower's darker bands stay)
  // the gravel traps (OSM natural=shingle): rounded river gravel, pale and greyer than the dunes' sand, in soft lighter and darker patches (tone: an
  // estimate); the builder's own surface on its outline, only its colours; and tufts of grass grown in along the outline (def.traps), sparse
  function zvGravel({ root, tex }, st, tu) {
    const T = API.T, P = API.NR, R = rng(5701);
    root.traverse((m) => {
      if (!m.isMesh || !m.material || m.material.map !== tex.sand || m.material.transparent || !m.geometry.attributes.color || m.name) return;
      const p = m.geometry.attributes.position, c = m.geometry.attributes.color, n = c.itemSize; if (n !== 3) return;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), v = 0.93 + 0.2 * (P.n4(x * 0.6 + 45, z * 0.6 + 820) - 0.5) + 0.16 * (P.n3(x * 1.7, z * 1.7 + 60) - 0.5); c.setXYZ(k, ZV_GRAVEL[0] * v, ZV_GRAVEL[1] * v, ZV_GRAVEL[2] * v); }
      c.needsUpdate = true; st.gravel += p.count;
    });
    if (!T.trI) return;
    for (const h of [0, 1]) { const sd = h ? 1 : -1, I = T.trI[h], O = T.trO[h], B = h ? T.br : T.bl;
      for (let i = 0; i < T.N; i += Math.max(1, Math.round(1.6 / T.ds))) for (const [E, q] of [[I, 1], [O, -1]]) {
        const a = R(), b = R(), c = R(), d = R(); if (!(O[i] > 0) || a > 0.25 || O[i] - I[i] < 1) continue;
        const e = E[i] + q * (b - 0.3) * 0.7; if (e < T.w + 1.6 || e > B[i] - 0.5) continue;   // (never by the asphalt's edge or the kerb)
        const o = sd * e, x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, s = 0.24 + d * 0.2;
        const y = nrGround(x, z); if (Math.abs(y - T.hy[i]) > 2.5) continue;
        tu.add(x, Math.max(y, T.hy[i]) - 0.02, z, c * TAU, s * 1.7, s, [0.72 + d * 0.14, 0.78, 0.46]); st.gravelTufts++;
      } }
  }

  // LK.extra: the ponds, the dunes' grass and bushes, the buildings by the circuit (OSM outlines as boxes: red-brown brick, white render, grey
  // cladding on the big halls; dark tiles, orange pantiles, flat grey roofs); before the crowds and the trees, which keep clear of them
  /* ---- the user's answers on the cards (#1627, 23. 12. 2026), the look only: the driving, the barriers' line and the surface under the
     wheels stay Core's ----
     def.mown (js/tracks/zandvoort.js, the same strips are grass to the tyres: Core's Track.surface): the builder's sand run-offs that no source has as gravel (OSM has no gravel, sand or run-off outline there): mown grass in
       stripes along the track over the builder's sand, from the kerb (or the edge) to just before the barrier: [from m, to m, side];
     ZV_PITWALL: the concrete wall of the pits with its mesh fence carried on along the inside of the first corner (OSM: the wall to
       388 m), on the barrier's own line (Core's T.br as it is: the rail that stands there is inside it), where the builder has a rail. */
  const ZV_PITWALL = [255, 388, 1];
  function zvCards({ root, tex, scen, out }, st) {
    const T = API.T, N = T.N, ds = T.ds, w = T.w, bankY = T.bank && API.nrBankY ? API.nrBankY : () => 0;
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y + bankY(i, o), T.pz[i] + T.nz[i] * o];
    const kerb = (i, side) => !!T.kerbLR[side > 0 ? 1 : 0][i];   // (def.kerbs: where the map has them, as the builder)
    // the mown grass: 3 m bands, light and dark in turn (the verge's own colours and picture), 1.7 cm over the builder's sand
    const g = new GB(true), VG = [0.9, 0.99, 0.86], MOW = 0.7, VD = [VG[0] * (1 - 0.22 * MOW), VG[1] * (1 - 0.15 * MOW), VG[2] * (1 - 0.18 * MOW)], Y = 0.045, FADE = 8, uv = (p) => [p[0] / 14, -p[2] / 14];
    for (const [a, b, side] of T.def.mown || []) {
      const flag = side > 0 ? T.gravR : T.gravL, bar = side > 0 ? T.br : T.bl, gm = T.trI && T.gmown ? T.gmown[side > 0 ? 1 : 0] : null;
      let i0 = Math.round(a / ds), i1 = Math.round(b / ds); if (gm) { while (gm[(i0 - 1 + N) % N]) i0--; while (gm[(i1 + 1) % N]) i1++; }   // (def.traps: over the whole strip as Core has it)
      const cut = !gm && !!flag[(i0 - 1 + N) % N];   // (cut: the sand goes on before it, the grass comes in aslant over FADE samples; with def.traps the sand ends on its own outline)
      const edge = (k) => { const i = ((k % N) + N) % N, f = flag[i] ? 1 : 0, inn = w + (kerb(i, side) ? T.curbW : 0.05), o = inn + 0.1 + (bar[i] - 0.7 - inn - 0.1) * f + 0.06 * f;
        return [cut ? o + (inn - o) * clamp((k - i0) / FADE, 0, 1) : inn, o, i]; };
      for (let k = i0; k < i1; k++) {
        const [nA, oA, i] = edge(k), [nB, oB, j] = edge(k + 1); if (!flag[i] && !flag[j]) continue;
        for (let m = 0; m < 9; m++) {
          const e0 = m ? w + 1.2 + m * 3 : 0, e1 = m < 8 ? w + 1.2 + (m + 1) * 3 : 99, a0 = clamp(e0, nA, oA), a1 = clamp(e1, nA, oA), b0 = clamp(e0, nB, oB), b1 = clamp(e1, nB, oB);
          if (a1 - a0 < 0.01 && b1 - b0 < 0.01) continue;
          const c = m % 2 ? VD : VG, dr = (p, o) => zvTurf(p[0], p[2], c, 1, o < w + 1.5 ? 0.12 : 0), P = [Pt(i, side * a0, Y), Pt(i, side * a1, Y), Pt(j, side * b1, Y), Pt(j, side * b0, Y)];
          g.quadUp(P[0], P[1], P[2], P[3], [dr(P[0], a0), dr(P[1], a1), dr(P[2], b1), dr(P[3], b0)], P.map(uv)); st.mown++;
        }
      }
    }
    if (!g.empty) { const gt = API.nrGrassTex ? API.nrGrassTex(tex.grass.anisotropy) : tex.grass; if (gt !== tex.grass && out.ownTex) out.ownTex.push(gt);   // (the verge's own grass picture: the builder's is its own, not handed on)
      const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ map: gt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
      m.name = 'zv-mown'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    // the pits' wall carried on: a concrete wall round the rail (its face 6 cm behind the barrier's line), the mesh fence on posts behind it
    const [wa, wb, ws] = ZV_PITWALL, bar = ws > 0 ? T.br : T.bl, bk0 = out.barKind, on = new Uint8Array(N), fg = new GB(true);
    const CONC = [0.76, 0.76, 0.74], CONCD = [0.62, 0.62, 0.6], TOP = [0.88, 0.88, 0.86], H = 1.1, F0 = 0.06, F1 = 0.5;
    if (bk0) for (let k = Math.round(wa / ds); k <= Math.round(wb / ds); k++) { const i = ((k % N) + N) % N; if (bk0(i, ws) === 0) on[i] = 1; }
    let acc = 0;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N; if (!on[i]) continue;
      if (!on[(i - 1 + N) % N] || !on[j]) {   // an end: closed
        const e = (f, y) => Pt(i, ws * (bar[i] + f), y), n = on[j] ? j : (i - 1 + N) % N;
        scen.get(T.px[i], T.pz[i]).quadO(e(F0, -0.4), e(F1, -0.4), e(F1, H), e(F0, H), CONCD, Pt(n, ws * (bar[n] + 0.28), 0.3)); }
      if (!on[j]) continue;
      const o = (ii, e) => ws * (bar[ii] + e), ins = Pt(i, o(i, 0.28), 0.3), gb = scen.get(ins[0], ins[2]);
      gb.quadO(Pt(i, o(i, F0), -0.4), Pt(j, o(j, F0), -0.4), Pt(j, o(j, F0), H), Pt(i, o(i, F0), H), CONC, ins);   // the face to the road
      gb.quadO(Pt(i, o(i, F1), -0.4), Pt(j, o(j, F1), -0.4), Pt(j, o(j, F1), H), Pt(i, o(i, F1), H), CONCD, ins);   // its back
      gb.quadO(Pt(i, o(i, F0), H), Pt(j, o(j, F0), H), Pt(j, o(j, F1), H), Pt(i, o(i, F1), H), TOP, ins);   // its top
      const Q = (ii, y) => Pt(ii, o(ii, 0.55), y), u0 = acc / 2.5, u1 = (acc + ds) / 2.5, fi = Q(i, 1); fi[0] += T.nx[i] * ws * 3; fi[2] += T.nz[i] * ws * 3;
      fg.quadO(Q(i, 1.0), Q(j, 1.0), Q(j, 4.2), Q(i, 4.2), [1, 1, 1], fi, [[u0, 0], [u1, 0], [u1, 1.3], [u0, 1.3]]);
      if (i % 3 === 0 || !on[(i - 1 + N) % N]) { const p = Q(i, 0); box(scen.get(p[0], p[2]), p[0], p[1] - 0.2, p[2], 0.1, 4.45, 0.1, T.hd[i], [0.6, 0.61, 0.64]); }
      acc += ds; st.pitWall += ds;
    }
    if (!fg.empty) { const m = new THREE.Mesh(fg.geometry(), new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }));
      m.name = 'zv-pitwall-fence'; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    if (bk0 && st.pitWall) out.barKind = (i, side) => (side === ws && on[i] ? 1 : bk0(i, side));   // (Render: a knock breaks grit off it as off a concrete wall)
    st.pitWall = Math.round(st.pitWall);
  }

  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  function zvExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { root, scen, exclPush, CR, out } = o, sk = API.T.def.sk || {}, R = rng(5653), st = { ponds: 0, water: 0, reeds: 0, bushes: 0, low: 0, uncut: 0, marram: 0, buildings: 0, hutsBack: 0, mown: 0, pitWall: 0, gravel: 0, gravelTufts: 0 };
    const tm = tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), tu = new IChunks(tuftGeo(false), tm, 512);   // (one material, the clumps of both in big chunks: a few draws)
    const rd = new IChunks(zvReedGeo(), tm, 512); zvPonds(o, st, rd); rd.addTo(root, false);
    zvDunes(o, st, tu);
    zvGravel(o, st, tu);
    tu.addTo(root, false);
    zvCards(o, st);   // (before the bins are made anew: the wall's parts are in them)
    zvRebin(o.scen);
    const b6 = sk.bld || [], WALL = [[0.56, 0.28, 0.2], [0.92, 0.91, 0.87], [0.48, 0.24, 0.18], [0.72, 0.73, 0.74]], ROOF = [[0.18, 0.18, 0.2], [0.62, 0.3, 0.16], [0.36, 0.37, 0.4]];
    for (let k = 0; k < b6.length; k += 6) {
      let [x, z, L, W, deg, h] = b6.slice(k, k + 6);
      const rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      // the marshals' huts (OSM, under 40 m2) stand behind the fence: where the game's barrier runs wider than the real fence (the hut on the
      // barrier's line at 1038 and 2244 m, in the gravel at 2018 m), the hut steps back along the road's normal till it is clear of the barrier
      if (L * W < 40) {
        const T = API.T, q = nrNear(x, z), i = q.i;
        if (i >= 0) {
          const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], sd = lat < 0 ? -1 : 1, B = sd < 0 ? T.bl : T.br;
          let bar = 0; for (let d = -3; d <= 3; d++) bar = Math.max(bar, B[(i + d + T.N) % T.N]);
          const half = (Math.abs(L * (c * T.nx[i] + s * T.nz[i])) + Math.abs(W * (c * T.nz[i] - s * T.nx[i]))) / 2, back = bar + half + 0.8 - Math.abs(lat);
          if (back > 0 && back < 20) { x += T.nx[i] * sd * back; z += T.nz[i] * sd * back; st.hutsBack++; }
        }
      }
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const wc = h > 6 ? WALL[3] : WALL[Math.floor(R() * 3)], rc = ROOF[h > 6 ? 2 : Math.floor(R() * 2)];
      if (!h) continue;   // (a house the data leaves out: height 0; after the colours: the other houses keep theirs)
      if ((API.T.def.stavbe || []).some(B => World.ext.zandvoortStavbe && World.ext.zandvoortStavbe.inside(B, x, z))) continue;   // (on its real outline: js/world-zandvoort-stavbe.js; after the colours: the other houses keep theirs)
      box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, wc, rc, true);
      if (L * W < 40) zvHut(scen.get(x, z), x, y, z, L, W, h, c, s, rot, rc);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    return st;
  }

  // the front of a marshals' hut (OSM gives its outline only; what is on it is an estimate): on the side to the road a door and a window with its frame, a
  // flat roof standing out over the walls
  function zvHut(g, x, y, z, L, W, h, c, s, rot, rc) {
    const { box, T, nrNear } = API, i = nrNear(x, z).i, DOOR = [0.3, 0.33, 0.34], PANE = [0.2, 0.25, 0.29], RIM = [0.9, 0.9, 0.87]; if (i < 0) return;
    const rx = T.px[i] - x, rz = T.pz[i] - z, u = rx * c + rz * s, v = rz * c - rx * s, onZ = L >= W, sg = (onZ ? v : u) < 0 ? -1 : 1, len = onZ ? L : W, dep = (onZ ? W : L) / 2;
    const put = (a, y0, w, hh, d, col) => { const lx = onZ ? a : sg * dep, lz = onZ ? sg * dep : a; box(g, x + lx * c - lz * s, y + y0, z + lx * s + lz * c, onZ ? w : d, hh, onZ ? d : w, rot, col, col, true); };
    const top = Math.min(h - 0.25, 2.05); if (len < 1.8 || top < 1.5) return;
    put(-len * 0.27, 0, Math.min(0.9, len * 0.36), top, 0.08, DOOR);
    put(len * 0.2, top * 0.47, Math.min(1.5, len * 0.46), top * 0.5, 0.06, RIM); put(len * 0.2, top * 0.47 + 0.07, Math.min(1.5, len * 0.46) - 0.14, top * 0.5 - 0.14, 0.1, PANE);
    box(g, x, y + h, z, L + 0.4, 0.14, W + 0.4, rot, rc, rc);
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    zandvoort: { tablaZad: true, ban: ZV_BAN, at: ZV_AT, nums: 0, shirts: ZV_SHIRTS, smoke: false, camps: 0, seC: [1.1, 1.04, 0.9], gravel: true, tyresMap: true, noVid: true,
      gantryPit: true, postMv: { 2720: [0, 4], 3080: [-12, 4], 3440: [-56, 4] },   // (the finish gantry's leg on the pit wall; three marshals' huts clear behind the barrier, off its bend at 3080 m, out of the pond and off the service road at 3440 m)
      pitBox: [0, 186, 1], mow: 0.7, mowStep: 1e9,   // (the pit building on the right of the straight; fainter mowing stripes; mowStep: none out past the barriers, where they came out in cut-off dark rectangles on the dunes' edge)
      woods: ZV_WOODS, extra: zvExtra, pad: zvPad, lane: true, ck: 2, tableEnkrat: true,   // (tableEnkrat: one set of braking boards a corner, none across another; ck: chunks twice as big: from the dunes much of the circuit is in view)
      flags: { stand: [{ nl: 0.45, or: 0.45, tm: 0.1 }, { nl: 0.5, or: 0.3, tm: 0.1, rb: 0.1 }], ga: { nl: 0.4, or: 0.5, tm: 0.1 }, camp: { nl: 0.5, or: 0.5 }, pole: 'nl', podium: 'nl' },   // (FL.nl, FL.or: the builder's own)
      vid: [], poles: [-100, 100, -1], runoff: ['ZANDVOORT', 'NOORD-HOLLAND', 'NEDERLAND'], straight: [-150, 120, -1],
      farm: { wall: [0.56, 0.28, 0.2], roof: [0.2, 0.2, 0.22], end: [0.54, 0.27, 0.19], barn: [0.3, 0.3, 0.3], barnRoof: [0.62, 0.3, 0.16], barnEnd: [0.29, 0.29, 0.29] },   // a brick house under dark tiles, a dark barn under orange pantiles
      tvSkip: [1, 3, 4, 6, 7, 8, 10, 11], recov: [0, 9], tvAt: { 9: [30, 20] }, photo: [0, 2, 5, 12], jets: [[0.8, 0.1, 0.15], [0.97, 0.97, 0.97], [0.1, 0.25, 0.6]],   // (tvAt: the hairpin's recovery truck 20 m past its middle; at 70 m the barrier bends round and the medical car stood across it) (TV towers at the hairpin, the banked left, the right into the valley, the chicane, the last corner)
      colMod: (P) => {   // the dunes at the end of the summer: marram grass grey-green and straw, the scrub darker, sand blown out of them; the circuit's lawns
        const sand = SAND = zvSand(API.T.def); POND = zvPond(API.T.def); SCRUB = zvPond(API.T.def, 'scrub');
        const PO = POND, SC = SCRUB, BA = ZV_BASIN;
        return (x, z, c, dd) => {
          const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.94 + (n - 0.5) * 0.16 + (m - 0.5) * 0.1;
          c[0] *= k; c[1] *= k; c[2] *= k * 0.97;
          { const g0 = nrLCf(x, z, 0) * sstep(5, 18, dd == null ? 99 : dd);   // (the lawns round the circuit: mown grass, not the farmland of the open land elsewhere)
            if (g0 > 0) { c[0] = lerp(c[0], 0.98 * k, g0); c[1] = lerp(c[1], 1.03 * k, g0); c[2] = lerp(c[2], 0.9 * k, g0); }
            const t0 = Math.min(1, nrLCf(x, z, 0) + nrLCf(x, z, 3)) * sstep(170, 70, dd == null ? 999 : dd);   // (the open and the built-up land by the circuit: the same dry grass on sand)
            if (t0 > 0) { const q = zvTurf(x, z, c, t0, 0, true); c[0] = q[0]; c[1] = q[1]; c[2] = q[2]; } }
          const sm = SC ? SC.f(x, z) : 0, hf = Math.max(nrLCf(x, z, 2), sm * (1 - nrLCf(x, z, 1))); let bo = 0;
          if (hf > 0) {   // the dunes: marram grass grey-green, straw where it is dry, the scrub of sea buckthorn and creeping willow darker; blow-outs of sand
            const dry = sstep(0.38, 0.7, P.n1(x * 0.7 + 40, z * 0.7 - 60)), sc = SC ? sm * (0.3 + 0.7 * sstep(0.46, 0.7, P.n2(x * 0.9 - 130, z * 0.9 + 70))) : 0, v = 0.94 + 0.12 * m;
            let r = lerp(1.6, 1.98, dry), g = lerp(1.05, 1.18, dry), b = lerp(1.75, 1.95, dry);   // (over the olive grass picture: grey-green, straw)
            r = lerp(r, 0.9, sc * 0.75); g = lerp(g, 0.72, sc * 0.75); b = lerp(b, 1.06, sc * 0.75);
            c[0] = lerp(c[0], r * v, hf * 0.85); c[1] = lerp(c[1], g * v, hf * 0.85); c[2] = lerp(c[2], b * v, hf * 0.85);
            bo = sstep(0.54, 0.68, P.n4(x * 0.42 + 900, z * 0.42 - 300) + (m - 0.5) * 0.12) * hf * 0.85 * (1 - sc);   // (blow-outs, their edges broken by the fine noise)
          }
          const sa = Math.max(sand(x, z), bo);
          if (sa > 0) { const v = 0.95 + 0.1 * n; c[0] = lerp(c[0], ZV_SANDC[0] * v, sa); c[1] = lerp(c[1], ZV_SANDC[1] * v, sa); c[2] = lerp(c[2], ZV_SANDC[2] * v, sa); }   // the sand
          {   // the infiltration basin inside the hairpin (OSM landuse=basin, intermittent): dry most of the time, its floor greener and darker than the dune round it
            const e = sstep(1.05, 0.55, Math.hypot((x - BA[0]) / BA[2], (z - BA[1]) / BA[3]) + (n - 0.5) * 0.7 + (m - 0.5) * 0.3) * 0.75;
            if (e > 0) { const v = 0.86 + 0.28 * m; c[0] = lerp(c[0], 1.12 * v, e); c[1] = lerp(c[1], 0.9 * v, e); c[2] = lerp(c[2], 1.1 * v, e); } }
          if (PO) { const f = PO.f(x, z); if (f > 0.02) { const e = sstep(0.06, 0.5, f + (n - 0.5) * 0.3 + (m - 0.5) * 0.15) * 0.8, v = 0.88 + 0.24 * m; c[0] = lerp(c[0], 0.92 * v, e); c[1] = lerp(c[1], 0.82 * v, e); c[2] = lerp(c[2], 0.86 * v, e); } }   // (the wet ground round a pond, its reeds' green)
        };
      },
      verge: (cols, pr, nb, i, side) => {   // the verges inside the barriers: the circuit's dry grass (zvTurf), drier by the asphalt; sandy where OSM has sand there
        const T = API.T;
        for (let k = 0; k < pr.length; k++) { const o = side * pr[k][0], x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, sa = SAND(x, z);
          if (k <= nb + 1) cols[k] = zvTurf(x, z, cols[k], k > nb ? 0.5 : 1, k ? 0 : 0.12);
          if (!(sa > 0)) continue;
          const c = cols[k]; cols[k] = [lerp(c[0], ZV_SANDC[0], sa), lerp(c[1], ZV_SANDC[1], sa), lerp(c[2], ZV_SANDC[2], sa)]; }
      } },
  });
  World.keep('NR', 'zandvoort');   // (its grids kept between its builds; World.build frees the others')
  API.zvPond = () => POND;   // (the ponds of the build under way: js/world-zandvoort-obcestje.js ends its paths at their shores)
  // no bush in a mesh fence: the fences of OSM (js/world-realizem13.js: osmFences) and the race week's (js/world-zandvoort-dan.js: siteFence) are laid
  // after the dunes are planted, so the bushes along their lines are taken out at the end, as cut back along a real fence (drawn as nothing: size 0)
  function zvCutBack(scene) {
    const B = [], F = [], M = new THREE.Matrix4(), e = M.elements, H = new Map(), key = (i, j) => i * 100003 + j; let cut = 0;
    scene.traverse((m) => { if (m.name === 'zvBush') B.push(m); else if (m.name === 'osmFences' || m.name === 'siteFence') F.push(m); });
    for (const m of F) { const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, at = (k) => ix ? ix.getX(k) : k;
      for (let k = 0; k + 1 < n; k += 3) { const a = at(k), b = at(k + 1), c = at(k + 2);   // (each panel's triangles: points half a metre apart along their longest side on the ground)
        let q = [a, b], L = 0; for (const [i, j] of [[a, b], [b, c], [c, a]]) { const l = Math.hypot(p.getX(i) - p.getX(j), p.getZ(i) - p.getZ(j)); if (l > L) { L = l; q = [i, j]; } }
        for (let t = 0, w = Math.max(1, Math.ceil(L / 0.5)); t <= w; t++) { const x = lerp(p.getX(q[0]), p.getX(q[1]), t / w), z = lerp(p.getZ(q[0]), p.getZ(q[1]), t / w), h = key(Math.floor(x / 4), Math.floor(z / 4)); let l = H.get(h); if (!l) H.set(h, l = []); l.push(x, z); } } }
    if (H.size) for (const b of B) { let ch = false;
      for (let k = 0; k < b.count; k++) { b.getMatrixAt(k, M); const x = e[12] + b.position.x, z = e[14] + b.position.z, r = Math.min(3.9, Math.hypot(e[0], e[1], e[2]) * 1.2 + 0.1), ci = Math.floor(x / 4), cj = Math.floor(z / 4); let hit = false;
        for (let i = -1; i <= 1 && !hit; i++) for (let j = -1; j <= 1 && !hit; j++) { const l = H.get(key(ci + i, cj + j)); if (l) for (let q = 0; q < l.length; q += 2) if (Math.hypot(l[q] - x, l[q + 1] - z) < r) { hit = true; break; } }
        if (hit) { const y = e[13], px = e[12], pz = e[14]; M.makeScale(0, 0, 0).setPosition(px, y, pz); b.setMatrixAt(k, M); ch = true; cut++; } }
      if (ch) b.instanceMatrix.needsUpdate = true; }
    return cut;
  }
  World.ext.zandvoort = (scene, tex, opts) => API.extThen(World.ext.rbring(scene, tex, opts), (out) => {   // (the shared builder: js/world-rbring.js)
    // the three jets before the start fly 48 m up, over the chase camera's frame: their shadows ran over the pit entry (~4100 m) with nothing to be seen above them
    if (out && scene) World.ext.zandvoort.cut = zvCutBack(scene);   // (no scene: the tests without drawing)
    if (out && out.air) for (const m of out.air.jets) m.castShadow = false;
    return out;
  });
})();
