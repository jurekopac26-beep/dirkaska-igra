/* =========================================================================
   WORLD — Matebeng (theme 'matebeng'): the stony track over the Matebeng Pass in the Maloti Mountains of eastern Lesotho (docs/proge/
   matebeng.md). Its own builder (World.ext.matebeng) in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain
   from the track's dem and land cover) and the scenery data of js/data/matebeng.js (OpenStreetMap, Copernicus DEM, ESA WorldCover).
   The character, from the sources: a single-track gravel road of crushed dark basalt cut into the grass slopes, high above the tree line
   (no trees at all, only the tussock grass of the Afro-alpine grassland, straw and olive, and the low grey-green shrublets between); the
   Drakensberg basalt in dark grey-brown ledges and stepped cliffs (OSM natural=cliff, bare_rock) and loose blocks on the slopes; the
   streams crossing the road in shallow fords; on the saddle (Lekhalo la Matebeng) the OSM's lattice mast, the two rows of solar panels
   and the small hut inside a wire fence, and the bare rock by them. The drop: where the valley side falls away (measured from the heights
   here) a galvanised guardrail on posts, elsewhere a low rubble berm of the road's own stones; the walls of Core keep every car on the
   road (falling over the edge is Killar's alone). The 60 m rule: the detail within ~60 m of the road; farther out the terrain from the
   heights and the far land of the Maloti. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, crH, crowdCtx, crowdFinish, crowdRun, cyl, ico, inPoly, lerp, nrDem, nrDist,
    nrGround, nrLC, nrLump, nrNear, nrPrep, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const flat2 = (a) => { const p = []; for (let k = 0; k + 1 < a.length; k += 2) p.push([a[k], a[k + 1]]); return p; };

  // ---- the ground under the vertex colours (256 px = 12 m, tileable): short dry grass in streaks, flecks of the dark basalt grit ----
  function mbGroundTex() {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(7713), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(7714, 32), n2 = valueNoise2(7715, 7), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.1;
      d[o] = Math.min(255, 206 * k); d[o + 1] = Math.min(255, 200 * k); d[o + 2] = Math.min(255, 172 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1100; k++) { const px = r() * S, py = r() * S, g = 160 + r() * 60; x.strokeStyle = `rgba(${g + 10},${g + 6},${g - 40},0.32)`; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 2 - r() * 5); x.stroke(); }
    for (let k = 0; k < 420; k++) { const px = r() * S, py = r() * S, g = 70 + r() * 40; x.fillStyle = `rgba(${g},${g - 4},${g - 8},0.38)`; x.fillRect(px, py, 1 + r() * 2.5, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // ---- a low shrublet of the grassland (unit height 1, instanced): a domed cushion of small grey-green leaves, a paler crown ----
  function mbShrubGeo() {
    const g = new GB(), R = rng(7720), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    ico(g, 0, 0.42, 0, 0.62, 0.72, [0.5, 0.55, 0.44], R, 0.3); nrLump(g, 0.18, 0.55, -0.12, 0.36, 0.7, [0.58, 0.62, 0.5], R, 0.25);
    API.ROCK_SMOOTH = rs; const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // a prism of four sides between two points (the mast's legs and braces): r its half width
  function bar(g, a, b, r, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1, t = [dx / L, dy / L, dz / L];
    let u = Math.abs(t[1]) < 0.9 ? [t[2], 0, -t[0]] : [1, 0, 0]; const ul = Math.hypot(u[0], u[1], u[2]) || 1; u = u.map(v => v / ul * r);
    const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    const C = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], cn = [[1, 1], [-1, 1], [-1, -1], [1, -1]], P = (o, s) => [o[0] + u[0] * s[0] + w[0] * s[1], o[1] + u[1] * s[0] + w[1] * s[1], o[2] + u[2] * s[0] + w[2] * s[1]];
    for (let k = 0; k < 4; k++) { const s0 = cn[k], s1 = cn[(k + 1) % 4]; g.quadO(P(a, s0), P(a, s1), P(b, s1), P(b, s0), col, C); }
  }

  function buildMatebeng(scene, tex, opts) {
    const R = rng(7710), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = MB_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    nrPrep();
    const P = API.NR, G = P.G;
    /* the rock walls: where another leg lies right below the road (steeper than ~31 degrees between the two barriers), the 8 m terrain grid
       cannot follow the drop (it stood there in teeth). The ground is held level there at the lower leg, right in under the upper verge, and
       a face of basalt ledges of its own (below) stands between the two. Per side and road sample { o: how far out the lower leg's barrier
       is, hl: its height, e: 0 at the wall's ends .. 1, fan }. Only looks: no solid body belongs to it. */
    const WTOP = 1.8, rwall = [-1, 1].map((side) => {
      const a = new Array(N).fill(null), bar = (i) => (side > 0 ? T.br[i] : T.bl[i]), pt = (i, o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
      const below = (i, o) => { const [x, z] = pt(i, o), n = nrNear(x, z); return n.i >= 0 && n.dd < 0.5 && Math.abs(n.i - i) * T.ds > 30 && T.hy[n.i] < T.hy[i] - 1.2 ? n.i : -1; };
      for (let i = 0; i < N; i++) for (let o = 2; o < bar(i) + 32; o += 0.5) { const k = below(i, o); if (k < 0) continue; if (T.hy[i] - T.hy[k] > 0.6 * Math.max(0.5, o - bar(i))) a[i] = { o, hl: T.hy[k] }; break; }
      const runs = (f) => { for (let i = 0; i < N;) { if (!a[i]) { i++; continue; } let j = i; while (j < N && a[j]) j++; f(i, j); i = j; } };
      let end = -1; runs((i, j) => { if (end > 0 && (i - end) * T.ds <= 16) for (let k = end; k < i; k++) { const t = (k - end + 1) / (i - end + 1), A = a[end - 1], B = a[i]; a[k] = { o: lerp(A.o, B.o, t), hl: lerp(A.hl, B.hl, t) }; } end = j; });   // (two walls close together are one)
      runs((i, j) => { if ((j - i) * T.ds < 12) { a.fill(null, i, j); return; }
        const m = Math.min(22, (j - i) * T.ds / 2), sm = []; for (let k = i; k < j; k++) { let o = 0, hl = 0, c = 0; for (let q = Math.max(i, k - 2); q <= Math.min(j - 1, k + 2); q++) { o += a[q].o; hl += a[q].hl; c++; } sm.push({ o: Math.min(a[k].o, o / c), hl: hl / c, e: sstep(0, m, (Math.min(k - i, j - 1 - k) + 0.5) * T.ds) }); }
        for (let k = i; k < j; k++) a[k] = sm[k - i];
        for (let k = i; k < j; k++) { const c = pt(k, a[k].o); a[k].fan = Math.max(T.ds, ...[k - 1, k + 1].map((q) => { if (q < i || q >= j) return 0; const e = pt(q, a[k].o); return Math.hypot(e[0] - c[0], e[1] - c[1]); })); } });
      return a;
    });
    {   // where two legs of a hairpin lie close, no corner of the 8 m terrain grid whose triangles reach the lower leg's gravel stands above it
      const C8 = 12, H = new Map(), key = (x, z) => Math.floor(x / C8) * 8192 + Math.floor(z / C8);
      for (let i = 0; i < N; i++) { const k = key(T.px[i], T.pz[i]); let a = H.get(k); if (!a) H.set(k, a = []); a.push(i); }
      const WC = 24, WH = new Map();   // (the walls' sections, hashed by the cells they cross)
      rwall.forEach((a, s) => { for (let i = 0; i < N; i++) if (a[i]) { const seen = new Set(); for (let o = -4; o <= a[i].o + 4; o += 4) for (const da of [-6, 6]) for (const db of [-6, 6]) {
        const q = s ? o : -o, k = Math.floor((T.px[i] + T.nx[i] * q + da) / WC) * 65536 + Math.floor((T.pz[i] + T.nz[i] * q + db) / WC); if (seen.has(k)) continue; seen.add(k); let l = WH.get(k); if (!l) WH.set(k, l = []); l.push(s * N + i); } } });
      P.pad = (x, z, h) => {
        const wl = WH.get(Math.floor(x / WC) * 65536 + Math.floor(z / WC));
        if (wl) { let lo = h; for (const q of wl) { const s = q >= N ? 1 : 0, i = q - s * N, b = rwall[s][i], dx = x - T.px[i], dz = z - T.pz[i], o = (dx * T.nx[i] + dz * T.nz[i]) * (s ? 1 : -1);
          if (o < (s ? T.br[i] : T.bl[i]) + WTOP - 10 || o > b.o + 1 || Math.abs(dx * T.tx[i] + dz * T.tz[i]) > lerp(T.ds, b.fan, clamp(o / b.o, 0, 1)) * 0.75) continue;
          if (b.hl - 0.35 < h) lo = Math.min(lo, lerp(h, b.hl - 0.35, b.e)); } h = lo; }
        for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
          const q = H.get(key(x + a * C8, z + b * C8)); if (!q) continue;
          for (const i of q) if (T.hy[i] - 0.3 < h) { const d = Math.hypot(x - T.px[i], z - T.pz[i]) - T.wAt(i); if (d < 11.5) h = Math.min(h, T.hy[i] - 0.3 + Math.max(0, d - 9) * 1.5); }
        }
        return h;
      };
    }
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1], barAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    const eh = new Map(), EHC = 32;   // (what keeps the plants and the stones off: the saddle's compound, the crowds, the start; hashed circles)
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    /* ---- where the basalt shows (an 8 m grid over the corridor): 2 inside OSM's bare rock, 1 along its cliffs (within 9 m) ---- */
    const RG = 8, rgx = Math.ceil((P.x1 - P.x0) / RG) + 1, rgz = Math.ceil((P.z1 - P.z0) / RG) + 1, rockG = new Uint8Array(rgx * rgz);
    const rockPolys = LD.rock.map(flat2), cliffLines = LD.cliffs.map(flat2);
    for (const poly of rockPolys) {
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of poly) { a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, z); b1 = Math.max(b1, z); }
      for (let j = Math.max(0, Math.floor((b0 - P.z0) / RG)); j <= Math.min(rgz - 1, Math.ceil((b1 - P.z0) / RG)); j++) for (let i = Math.max(0, Math.floor((a0 - P.x0) / RG)); i <= Math.min(rgx - 1, Math.ceil((a1 - P.x0) / RG)); i++)
        if (inPoly(poly, P.x0 + i * RG, P.z0 + j * RG)) rockG[j * rgx + i] = 2;
    }
    for (const line of cliffLines) for (let k = 0; k + 1 < line.length; k++) {
      const [ax, az] = line[k], [bx, bz] = line[k + 1], sl = Math.hypot(bx - ax, bz - az);
      for (let t = 0; t <= sl; t += 3) { const x = ax + (bx - ax) * t / sl, z = az + (bz - az) * t / sl;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const i = Math.round((x - P.x0) / RG) + di, j = Math.round((z - P.z0) / RG) + dj; if (i >= 0 && j >= 0 && i < rgx && j < rgz && !rockG[j * rgx + i]) rockG[j * rgx + i] = 1; } }
    }
    const rockAt = (x, z) => { const fx = clamp((x - P.x0) / RG, 0, rgx - 1.001), fz = clamp((z - P.z0) / RG, 0, rgz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, g = (a, b) => rockG[b * rgx + a] / 2;
      return g(i, j) * (1 - u) * (1 - v) + g(i + 1, j) * u * (1 - v) + g(i, j + 1) * (1 - u) * v + g(i + 1, j + 1) * u * v; };

    // the ground's colours (the dry season on the high grassland): the tussock grass in olive and straw patches, the short sheep-grazed sward
    // greener in the hollows and by the streams, the dark grey-brown basalt on the steep slopes and where OSM maps the rock, the road's
    // grey-brown gravel spilt onto the verges
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z);
      let r = 0.8 + (m - 0.5) * 0.14, g = 0.76 + (m - 0.5) * 0.1 + (q - 0.5) * 0.05, b = 0.48 + (q - 0.5) * 0.06;
      const straw = sstep(0.5, 0.82, P.n2(x, z)) * 0.6; r = lerp(r, 0.96, straw); g = lerp(g, 0.86, straw); b = lerp(b, 0.58, straw);
      const sward = sstep(0.6, 0.85, P.n7(x, z)) * 0.45; r = lerp(r, 0.6, sward); g = lerp(g, 0.68, sward); b = lerp(b, 0.36, sward);
      const rk = Math.max(sstep(0.9, 0.66, ny) * 0.9, rockAt(x, z) * (0.55 + q * 0.35));
      r = lerp(r, 0.5 + q * 0.06, rk); g = lerp(g, 0.47 + q * 0.05, rk); b = lerp(b, 0.43 + q * 0.04, rk);
      if (dd < 3.5) { const t = sstep(3.5, 0.4, dd) * 0.45; r = lerp(r, 0.66, t); g = lerp(g, 0.62, t); b = lerp(b, 0.56, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(mbGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the fords (OSM's streams across the road): where they are, in the track's samples ---- */
    const fordI = LD.fords.map(s => T.idx(clamp(s, 0, L - 0.01)));
    const fordW = (i) => { let k = 0; for (const f of fordI) k = Math.max(k, sstep(9, 2, Math.abs(i - f) * ds)); return k; };

    /* ---- the road: crushed basalt, compacted darker in the two wheel ruts of the single track, loose and paler by the edges and on the
       crown between the ruts, the edges ragged where the gravel spills; darker and damp at the fords. No painted lines (a gravel road);
       the chequered lines at the start and the finish ---- */
    const rMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 5, specular: 0x15130f, vertexColors: true });
    out.asphaltMat = rMat;
    const RC = 128, tileL = 6, NO = 13, secT = new Float32Array(N);
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 30 + Math.floor(crH(k, 3, 77) * 60), t = 0.9 + crH(k, 5, 77) * 0.14; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const edgeW = (i, side, w) => w + 0.3 * Math.sin(i * 0.41 + side * 1.3) * Math.sin(i * 0.097 + side * 2.1) + 0.14 * Math.sin(i * 1.27 + side * 0.7);
    const shadeR = (i, o, w) => {
      const rl = T.rl[i] || 0, rut = Math.exp(-((o - rl - 0.85) ** 2) / 0.35) + Math.exp(-((o - rl + 0.85) ** 2) / 0.35), wet = fordW(i);
      let k = (0.88 - 0.1 * rut + 0.06 * sstep(w * 0.6, w, Math.abs(o))) * secT[i] * (1 - 0.3 * wet);
      const ptc = crH(Math.floor(i / 7), Math.floor((o + 6) / 2.2), 79); if (ptc < 0.12) k *= 0.9; else if (ptc > 0.93) k *= 1.06;
      return [k * 0.84, k * 0.86, k * 0.9];   // (the shared gravel texture is brown: here greyed to the basalt's grit)
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true); let pr = -1;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [], v = i * ds / tileL;
        for (let k = 0; k < NO; k++) offs.push(-w + 2 * w * k / (NO - 1));
        const po = offs.map((o, k) => (k === 0 ? -edgeW(i, -1, w) : k === NO - 1 ? edgeW(i, 1, w) : o));
        const r = gr.row(po.map(o => Pt(i, o, 0.02)), offs.map(o => shadeR(i, o, w)), po.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, NO - 1); pr = r;
      }
      addM(gr, rMat);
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

    /* ---- the water at the fords: a shallow sheet over the road (6 m along it), the stream on from OSM's line either side, pebbles at its
       banks; and OSM's other streams near the road as thin ribbons on the ground ---- */
    const wMat = new THREE.MeshPhongMaterial({ color: 0x5d6c70, vertexColors: true, transparent: true, opacity: 0.66, shininess: 70, specular: 0x2a2e30, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const scen = new Chunks(256), BAS = [[0.36, 0.34, 0.32], [0.42, 0.39, 0.35], [0.3, 0.29, 0.28], [0.46, 0.42, 0.37]];
    {
      const gw = new GB(false, true), WA = (a) => [1, 1, 1, a];   // (the alpha of each vertex: the water thins out to nothing at its banks, no straight edge across the gravel)
      for (const f of fordI) {
        const NA = 9, NC = 12, half = 4.2, at = (u, v) => {   // u along the road (-1..1), v across it (-1..1): the bank wavers, the sheet a little lower towards its rim
          const s0 = f + u * half * (1 + 0.16 * Math.sin(v * 5.1 + f) + 0.1 * Math.sin(v * 11.3 + f * 0.7)) / ds, i = clamp(Math.floor(s0), 0, iE - 1), q = clamp(s0 - i, 0, 1), o = v * (T.wAt(i) + 0.9);
          const p = Pt(i, o, 0.05), p1 = Pt(i + 1, o, 0.05); return [lerp(p[0], p1[0], q), lerp(p[1], p1[1], q), lerp(p[2], p1[2], q)];
        };
        const al = (u, v) => WA(sstep(1, 0.35, Math.abs(u)) * sstep(1, 0.8, Math.abs(v)));
        for (let a = 0; a < NA; a++) for (let c = 0; c < NC; c++) {
          const u0 = a / NA * 2 - 1, u1 = (a + 1) / NA * 2 - 1, v0 = c / NC * 2 - 1, v1 = (c + 1) / NC * 2 - 1;
          gw.quadUp(at(u0, v0), at(u0, v1), at(u1, v1), at(u1, v0), [al(u0, v0), al(u0, v1), al(u1, v1), al(u1, v0)]);
        }
        for (const side of [-1, 1]) for (let k = 0; k < 7; k++) {   // (the pebbles and the bigger stones where the stream leaves the road)
          const i = clamp(f + Math.round((R() - 0.5) * 6 / ds), 0, iE), o = side * (T.wAt(i) + 0.8 + R() * 2.5), p = Pt(i, o, 0), g = scen.get(p[0], p[2]);
          nrLump(g, p[0], nrGround(p[0], p[2]) - 0.12, p[2], 0.2 + R() * 0.35, 0.55, vary(BAS[k % 4], R, 0.05), R, 0.25);
        }
      }
      for (const line of LD.water.map(flat2)) for (let k = 0; k + 1 < line.length; k++) {
        const [ax, az] = line[k], [bx, bz] = line[k + 1], sl = Math.hypot(bx - ax, bz - az); if (sl < 0.5) continue;
        const nx = -(bz - az) / sl * 0.8, nz = (bx - ax) / sl * 0.8, n = Math.ceil(sl / 4);
        for (let t = 0; t < n; t++) {
          const x0 = ax + (bx - ax) * t / n, z0 = az + (bz - az) * t / n, x1 = ax + (bx - ax) * (t + 1) / n, z1 = az + (bz - az) * (t + 1) / n;
          const d0 = nrDist(x0, z0), d1 = nrDist(x1, z1); if (Math.min(d0, d1) < 7.5 || Math.min(d0, d1) > 140) continue;
          const y0 = nrGround(x0, z0) + 0.05, y1 = nrGround(x1, z1) + 0.05;
          const a0 = WA(sstep(7.5, 10, d0)), a1 = WA(sstep(7.5, 10, d1)), e = WA(0);   // (deepest in the middle, nothing at the banks and where it comes to the road)
          for (const m of [-1.25, 1.25]) gw.quadUp([x0, y0, z0], [x0 + nx * m, y0, z0 + nz * m], [x1 + nx * m, y1, z1 + nz * m], [x1, y1, z1], [a0, e, e, a1]);
        }
      }
      if (!gw.empty) { const m = new THREE.Mesh(gw.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 1; root.add(m); }
    }

    /* ---- the drop: for every sample how far the ground falls away past each barrier (6 and 16 m out); a side that falls more than 3 m,
       and 2 m more than the other, is the valley side (smoothed over ±10 m, runs of 30 m at least). There a galvanised W-beam guardrail on
       posts; elsewhere a low berm of the road's basalt rubble, lumpy, with a bigger block now and then ---- */
    const dropS = [new Uint8Array(N), new Uint8Array(N)];
    {
      const raw = [new Uint8Array(N), new Uint8Array(N)], fall = (i, side) => { const b = barAt(i, side), p6 = Pt(i, side * (b + 6), 0), p16 = Pt(i, side * (b + 16), 0); return T.hy[i] - Math.min(nrDem(p6[0], p6[2]), nrDem(p16[0], p16[2])); };
      for (let i = 0; i < N; i++) { const fl = fall(i, -1), fr = fall(i, 1); if (fl > 3 && fl > fr + 2) raw[0][i] = 1; if (fr > 3 && fr > fl + 2) raw[1][i] = 1; }
      const hw = Math.max(1, Math.round(10 / ds)), minRun = Math.round(30 / ds);
      for (let s = 0; s < 2; s++) {
        for (let i = 0; i < N; i++) { let a = 0, n = 0; for (let k = Math.max(0, i - hw); k <= Math.min(iE, i + hw); k++) { a += raw[s][k]; n++; } dropS[s][i] = a * 2 > n ? 1 : 0; }
        for (let i = 0; i < N;) { if (!dropS[s][i]) { i++; continue; } let j = i; while (j < N && dropS[s][j]) j++; if (j - i < minRun) dropS[s].fill(0, i, j); i = j; }
      }
    }
    const railAt = (i, side) => dropS[side > 0 ? 1 : 0][i] === 1;
    const startArea = (i) => { const d = dS(i * ds); return d < 60 || (d > dFin - 50 && d < dFin + 40); };
    const GALV = [0.7, 0.72, 0.74], GALVD = [0.56, 0.58, 0.6];
    const railMat = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: 30, specular: 0x404448 });
    const bermMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const BERM = [0.44, 0.41, 0.37], BERMT = [0.5, 0.47, 0.42];
    /* how far out from the road a cross-section may reach before it comes to another part of the road (the other leg of a hairpin, the leg
       below): to the middle between the two. Everything drawn along the road stays inside, so no verge or rail hangs over the lower road. */
    const lim = [new Float32Array(N), new Float32Array(N)], limH = [new Float32Array(N), new Float32Array(N)];   // (limH: the other leg's height there above this one's)
    for (const side of [-1, 1]) {
      const s = side > 0 ? 1 : 0, raw = new Float32Array(N), rh = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const end = barAt(i, side) + 4.5; let o = 2;
        for (; o < end; o += 0.35) { const q = side * (o + 1), n = nrNear(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q); if (n.i >= 0 && n.d < o - 0.2) { rh[i] = T.hy[n.i] - T.hy[i]; break; } }
        raw[i] = Math.min(o, end);
      }
      for (let i = 0; i < N; i++) { let m = raw[i], h = rh[i]; for (let k = Math.max(0, i - 12); k <= Math.min(iE, i + 12); k++) { const v = raw[k] + Math.max(0, Math.abs(k - i) - 1) * ds * 0.4; if (v < m) { m = v; h = rh[k]; } } lim[s][i] = m; limH[s][i] = h; }   // (it opens again gradually)
    }
    const cap = (i, side, o) => Math.min(o, lim[side > 0 ? 1 : 0][i]);
    /* a line along the road at offs(i, side) from its middle (per side: { x, z, at }). Inside a bend tighter than that offset the points run
       backwards and the line crosses itself: that loop is drawn together into its crossing (at: the row its height is taken from there), so
       the berm, the rail and the verge turn a clean corner instead of folding over themselves. Not
       round the hairpins (hairp: over 1.7 rad within 40 m), where the two legs' banks meet and have their own shape (lim). */
    const HW = Math.round(20 / ds), hairp = new Uint8Array(N); for (let i = HW; i + HW < N; i++) { let h = 0; for (let k = i - HW; k < i + HW; k++) h += Math.asin(clamp(T.tx[k] * T.tz[k + 1] - T.tz[k] * T.tx[k + 1], -1, 1)); if (Math.abs(h) > 1.7) hairp[i] = 1; }
    const anyHair = (a, b) => { for (let k = a; k <= b; k++) if (hairp[k]) return true; return false; };
    const FOLD = Math.ceil(56 / ds), along = (offs) => [-1, 1].map((side) => {
      const x = new Float64Array(N), z = new Float64Array(N), at = new Int32Array(N);
      for (let i = 0; i < N; i++) { const o = side * offs(i, side); x[i] = T.px[i] + T.nx[i] * o; z[i] = T.pz[i] + T.nz[i] * o; at[i] = i; }
      for (let a = 0; a + 3 < N; a++) {
        const ax = x[a + 1] - x[a], az = z[a + 1] - z[a];
        for (let b = Math.min(N - 2, a + FOLD); b > a + 1; b--) {
          const bx = x[b + 1] - x[b], bz = z[b + 1] - z[b], q = ax * bz - az * bx; if (Math.abs(q) < 1e-9) continue;
          const cx = x[b] - x[a], cz = z[b] - z[a], t = (cx * bz - cz * bx) / q, u = (cx * az - cz * ax) / q; if (t < 0 || t > 1 || u < 0 || u > 1 || anyHair(a, b + 1)) continue;
          const X = x[a] + ax * t, Z = z[a] + az * t, m = (a + b + 1) >> 1;
          for (let k = a + 1; k <= b; k++) { x[k] = X; z[k] = Z; at[k] = m; }
          a = b - 1; break;
        }
      }
      for (let p = 1; p + 1 < N; p++) {   // where it only runs back a little and on again (an S without a crossing), it goes straight across
        const back = (i) => (x[i + 1] - x[i]) * T.tx[i] + (z[i + 1] - z[i]) * T.tz[i] < -1e-6; if (!back(p)) continue;
        let l = p, r = p + 1; while (r + 1 < N && back(r)) r++;
        for (let k = 0; k < 12; k++) {
          const dx = x[r] - x[l], dz = z[r] - z[l], d = Math.hypot(dx, dz), bend = (i) => { const ex = x[i + 1] - x[i], ez = z[i + 1] - z[i]; return ex * dx + ez * dz < 0.7 * d * Math.hypot(ex, ez); };
          const bl = l > 0 && (d < 0.5 || bend(l - 1)), br = r + 1 < N && (d < 0.5 || bend(r)); if (!bl && !br) break;
          if (bl) l--; if (br) r++;
        }
        if (anyHair(l, r)) { p = r - 1; continue; }
        const x0 = x[l], z0 = z[l], dx = x[r] - x0, dz = z[r] - z0;
        for (let k = l + 1; k < r; k++) { const t = (k - l) / (r - l); x[k] = x0 + dx * t; z[k] = z0 + dz * t; at[k] = k; }
        p = r - 1;
      }
      return { x, z, at };
    }), on = (ln, i, side, h) => { const l = ln[side > 0 ? 1 : 0], j = l.at[i]; return [l.x[i], T.hy[j] + h(j), l.z[i]]; };   // (a point of such a line, h(j) over the road)
    const bermLn = [-0.45, 0.05, 0.7, 1.6].map((e) => along((i, side) => cap(i, side, Math.max(T.wAt(i) + 0.05, barAt(i, side) + e))));
    const panels = LD.panels.map(flat2), inPanel = (i, side) => { const l = bermLn[1][side > 0 ? 1 : 0]; return panels.some((q) => [-1.5, 0, 1.5].some((dx) => [-1.5, 0, 1.5].some((dz) => inPoly(q, l.x[i] + dx, l.z[i] + dz)))); };   // (the saddle's solar panels stand over the barrier's line: the berm runs out into the ground before them)
    const bermRow = (gr, i, side) => {
      const tone = 0.92 + crH(i >> 3, side, 82) * 0.14, hN = (j) => (0.3 + 0.4 * crH(j >> 2, side, 81)) * clamp((cap(j, side, barAt(j, side) + 1.6) - T.wAt(j)) / 1.2, 0, 1);
      const sunk = inPanel(i, side) ? () => -0.6 : null; let p = [() => -0.08, hN, (j) => hN(j) * 0.85, () => -0.3].map((h, k) => on(bermLn[k], i, side, sunk || h));
      let c = [BERM.map(v => v * tone), BERMT.map(v => v * tone), BERMT.map(v => v * tone * 0.96), BERM.map(v => v * tone * 0.9)];
      if (side < 0) { p = p.reverse(); c = c.reverse(); }
      return gr.row(p, c);
    };
    const RAILP = [[0, 0.46], [0.06, 0.53], [0.01, 0.61], [0.06, 0.69], [0, 0.76]];
    const railO = (i, side) => cap(i, side, barAt(i, side) + 0.3) - 0.3, railLn = RAILP.map(([o]) => along((i, side) => railO(i, side) + 0.05 + o)), blockLn = along((i, side) => cap(i, side, barAt(i, side) + 1.6) - 1.6);
    const railRow = (gr, i, side) => {
      let p = RAILP.map(([, h], k) => on(railLn[k], i, side, () => h)), c = RAILP.map((_, k) => (k % 2 ? GALVD : GALV));
      if (side < 0) { p = p.reverse(); c = c.reverse(); }
      return gr.row(p, c);
    };
    let nRail = 0;
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gb = new RB(), grl = new RB();
      for (const side of [-1, 1]) {
        let pb = -1, prl = -1;
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const rail = railAt(i, side), room = lim[side > 0 ? 1 : 0][i] > T.wAt(i) + 0.45;   // (no rail where the two legs' roads touch)
          if (rail && room) { const r = railRow(grl, i, side); if (prl >= 0) grl.link(prl, r, 0, 4); prl = r; } else prl = -1;
          if (!rail || startArea(i) || lim[side > 0 ? 1 : 0][i] > barAt(i, side) + 1.6 && (!railAt(Math.max(0, i - 1), side) || !railAt(Math.min(N - 1, i + 1), side))) {   // (its end runs into the rail's, where there is room)
            const r = bermRow(gb, i, side); if (pb >= 0) gb.link(pb, r, 0, 3); pb = r; } else pb = -1;
        }
      }
      addM(gb, bermMat, true); addM(grl, railMat, true);
    }
    for (const side of [-1, 1]) for (let d = -sStart + 2; d < L - sStart - 2; d += 4) {   // the guardrail's posts (every 4 m), the berm's bigger blocks
      const i = T.idx(sAt(d)), bar = cap(i, side, barAt(i, side) + (railAt(i, side) ? 0.3 : 1.6)) - (railAt(i, side) ? 0.3 : 1.6);
      if (lim[side > 0 ? 1 : 0][i] < T.wAt(i) + 0.45) continue;
      const fl = (railAt(i, side) ? railLn[0] : blockLn)[side > 0 ? 1 : 0], cr = fl.at[i] !== i;   // (in a drawn-together corner)
      if (railAt(i, side)) { if (cr) continue; const o = side * (bar + 0.22), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; box(scen.get(x, z), x, T.hy[i] - 0.3, z, 0.1, 1.12, 0.16, T.hd[i], GALVD, GALV); nRail++; }
      else if (crH(d, side, 83) < 0.14 && lim[side > 0 ? 1 : 0][i] > barAt(i, side) + 2) {   // (not on the narrow bank between two legs)
        const o = side * ((cr ? 0 : bar) + 0.5 + crH(d, side, 84)), x = (cr ? fl.x[i] : T.px[i]) + T.nx[i] * o, z = (cr ? fl.z[i] : T.pz[i]) + T.nz[i] * o, r0 = 0.45 + crH(d, side, 85) * 0.5; nrLump(scen.get(x, z), x, T.hy[i] - r0 * 0.25, z, r0, 0.7, vary(BAS[Math.floor(crH(d, side, 86) * 4)], R, 0.05), R, 0.3); }
    }
    out.rail = nRail;
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible) a wall of basalt blocks
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 1.4) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; nrLump(scen.get(bx, bz), bx, T.hy[i] + 0.1, bz, 0.8 + crH(o, i, 87) * 0.3, 0.8, vary(BAS[Math.floor(crH(o, i, 88) * 4)], R, 0.05), R, 0.2); }
    }

    /* ---- the verges between the gravel, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    function wallAt(i, side) { return rwall[side > 0 ? 1 : 0][i]; }
    const vergeO = [(i) => T.wAt(i), (i, side) => cap(i, side, T.wAt(i) + 0.7), shelfO, ...[1, 2].map((k) => (i, side) => cap(i, side, wallAt(i, side) ? Math.min(vergeE(k, i, side), barAt(i, side) + (k === 1 ? 1.2 : WTOP)) : vergeE(k, i, side)))], vergeLn = vergeO.map(along);
    function vergeE(k, i, side) { const w = T.wAt(i), bar = barAt(i, side); return k === 0 ? Math.max(w + 1.1, bar - 0.5) : bar + (k === 1 ? 2.6 : 4.2); }
    /* where the ground at the end of a short cross-section (lim) lies lower than the road, the verge stays level right up to the barrier and
       falls behind it (steep: true); from row to row alike, so no gaps open in the bank at a hairpin's inner side */
    function steep(i, side) { const l = lim[side > 0 ? 1 : 0][i], q = side * l; return l - (railAt(i, side) ? 0.2 : 0.8) < vergeE(0, i, side) && nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i] < -0.6; }
    function shelfO(i, side) { return steep(i, side) ? cap(i, side, Math.max(T.wAt(i) + 0.8, lim[side > 0 ? 1 : 0][i] - (railAt(i, side) ? 0.2 : 0.8))) : cap(i, side, vergeE(0, i, side)); }
    const vergeRow = (i, side) => vergeLn.map((ln, k) => {   // (the row's points)
      if (k < 2) return on(ln, i, side, () => (k ? -0.05 : 0));
      if (k === 2 && steep(ln[side > 0 ? 1 : 0].at[i], side)) return on(ln, i, side, () => -0.1);
      const l = ln[side > 0 ? 1 : 0], j = l.at[i], e = vergeE(k - 2, j, side), o = cap(j, side, e), lH = limH[side > 0 ? 1 : 0][j], g = nrGround(l.x[i], l.z[i]) + 0.06 - T.hy[j], wl = wallAt(j, side);
      const y = o < e ? (lH < -0.4 ? Math.min(g, lH - 0.1) : Math.min(g, Math.max(0, o - T.wAt(j)) * 1.6 - 0.05)) : Math.max([-0.1, -0.25, -0.45][k - 2], g);   // (the upper leg's ends in a face down to the lower road)
      return [l.x[i], T.hy[j] + (wl ? lerp(y, [-0.1, -0.14, -0.22][k - 2], wl.e) : y), l.z[i]];   // (over a rock wall it stays level out to the wall's edge)
    });
    /* the rock walls themselves (rwall): from the verge's edge down to the lower leg's bank in three steps of basalt with narrow, grassed
       ledges, each point a little off the line; at the ends the face sinks into the slope. In the scenery's chunks: no draw call of its own. */
    {
      const V = [0, 0.05, 0.33, 0.39, 0.66, 0.72, 1], U = [0, 0.1, 0.2, 0.44, 0.54, 0.8, 1], K = V.length;
      const row = (i, side) => {
        const b = wallAt(i, side), l = vergeLn[4][side > 0 ? 1 : 0], x0 = l.x[i], z0 = l.z[i], y0 = vergeRow(i, side)[4][1], o1 = Math.max(Math.abs((x0 - T.px[i]) * T.nx[i] + (z0 - T.pz[i]) * T.nz[i]) + 0.3, b.o - 1.6);
        const x1 = T.px[i] + T.nx[i] * side * o1, z1 = T.pz[i] + T.nz[i] * side * o1, y1 = b.hl - 0.6, W = Math.hypot(x1 - x0, z1 - z0), jt = Math.min(0.5, 0.2 + W * 0.08);
        return V.map((v, k) => {
          if (!k) return [x0, y0, z0];
          const inn = k < K - 1, u = clamp(U[k] + (inn ? (crH(i, k, 141 + side) - 0.5) * 2 * jt / W : 0), -0.3 / W, 1), x = lerp(x0, x1, u), z = lerp(z0, z1, u), y = lerp(y0, y1, v + (inn && k > 1 ? (crH(i >> 1, (k + 1) >> 1, 151 + side) - 0.5) * 0.12 + (crH(i, k, 156 + side) - 0.5) * 0.07 : 0));
          return [x, lerp(Math.min(y, nrGround(x, z) - 0.3), y, b.e), z];
        });
      };
      for (const side of [-1, 1]) for (let i = 0, p = null; i < N; i++) {
        if (!wallAt(i, side)) { p = null; continue; }
        const r = row(i, side); if (p) for (let k = 0; k + 1 < K; k++) {
          const ledge = k === 0 || k === 2 || k === 4, q = (0.9 + crH(i >> 3, k, 161 + side) * 0.16) * (0.94 + crH(i, k, 166 + side) * 0.12), B = BAS[[1, 1, 0, 0, 3, 3][(k + (crH(i >> 2, k, 171 + side) < 0.25 ? 2 : 0)) % 6]];
          const c = ledge ? [0.46 * q, 0.43 * q, 0.33 * q] : B.map((v) => v * q * 1.25), g = scen.get(r[k][0], r[k][2]), inside = [T.px[i], Math.min(p[k + 1][1], r[k + 1][1]) - 6, T.pz[i]];
          g.quadO(p[k], r[k], r[k + 1], p[k + 1], c, inside);
        }
        p = r;
      }
    }

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nStone = 0;

    /* ---- the saddle (Lekhalo la Matebeng), from OSM: the lattice mast (man_made=mast, tower:construction=lattice; no height in OSM: ~18 m,
       as such masts go), two rows of solar panels (power=generator, solar, tilted to the north: the southern hemisphere), the small hut
       (building=yes) and the wire fence round them (barrier=fence) ---- */
    const marks = {};
    {
      const g = scen.get(LD.mast[0], LD.mast[1]), STEEL = [0.66, 0.68, 0.7], [MX, MZ] = LD.mast, my = nrGround(MX, MZ), H = 18, b0 = 1.1, b1 = 0.3;
      const leg = (k, t) => { const a = Math.PI / 4 + k * Math.PI / 2, h = lerp(b0, b1, t) * Math.SQRT2; return [MX + Math.cos(a) * h, my - 0.3 + t * (H + 0.3), MZ + Math.sin(a) * h]; };
      for (let k = 0; k < 4; k++) bar(g, leg(k, 0), leg(k, 1), 0.06, STEEL);
      for (let s = 0; s < 6; s++) { const t0 = s / 6, t1 = (s + 1) / 6; for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; bar(g, leg(k, t0), leg(k2, t1), 0.025, STEEL); bar(g, leg(k2, t0), leg(k, t1), 0.025, STEEL); bar(g, leg(k, t1), leg(k2, t1), 0.03, STEEL); } }
      cyl(g, MX, my + H, MZ, 0.05, 2.6, 5, STEEL);   // (the aerial on top, two panel aerials on the upper legs)
      for (const k of [0, 2]) { const p = leg(k, 0.85); box(g, p[0], p[1] - 0.6, p[2], 0.22, 1.2, 0.36, k * 0.8, [0.84, 0.84, 0.82]); }
      box(g, MX, my - 0.2, MZ, 2.8, 0.45, 2.8, 0, [0.6, 0.58, 0.55]);   // (the concrete footing)
      nStone++;
      for (const pa of LD.panels) {   // the solar panels: the row's long sides on the ground's posts, the face tilted up to the north
        const c = flat2(pa), e1 = Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]), e2 = Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]);
        const [a, b] = e1 < e2 ? [c[0], c[1]] : [c[1], c[2]], ul = Math.min(e1, e2); let ux = (b[0] - a[0]) / ul, uz = (b[1] - a[1]) / ul, o0 = a;
        if (uz < 0) { ux = -ux; uz = -uz; o0 = b; }   // (the short axis pointing south: the high edge on the south side)
        const yb = Math.min(...c.map(p => nrGround(p[0], p[1]))), ht = (p) => yb + 0.5 + 1.1 * clamp(((p[0] - o0[0]) * ux + (p[1] - o0[1]) * uz) / ul, 0, 1);
        const q = c.map(p => [p[0], ht(p), p[1]]), gp = scen.get(c[0][0], c[0][1]), under = [(c[0][0] + c[2][0]) / 2, yb - 2, (c[0][1] + c[2][1]) / 2];
        gp.quadO(q[0], q[1], q[2], q[3], [0.13, 0.17, 0.27], under);
        gp.quadO(q[0], q[3], q[2], q[1], [0.6, 0.62, 0.64], [under[0], yb + 6, under[2]]);   // (the frame under it)
        const lng = e1 < e2 ? [c[1], c[2]] : [c[0], c[1]], ll = Math.max(e1, e2), n = Math.max(2, Math.round(ll / 3));
        for (let k = 0; k <= n; k++) for (const side of [0, 1]) {
          const t = k / n, base = side ? [o0[0] + ux * ul * 0.9, o0[1] + uz * ul * 0.9] : [o0[0] + ux * ul * 0.1, o0[1] + uz * ul * 0.1];
          const lx = (lng[1][0] - lng[0][0]) / ll, lz = (lng[1][1] - lng[0][1]) / ll, s0 = ((base[0] - lng[0][0]) * lx + (base[1] - lng[0][1]) * lz);
          const px = base[0] + lx * (t * ll - s0), pz = base[1] + lz * (t * ll - s0), top = ht([px, pz]);
          box(gp, px, nrGround(px, pz) - 0.2, pz, 0.07, top - nrGround(px, pz) + 0.15, 0.07, 0, [0.6, 0.62, 0.64]);
        }
      }
      for (const [x, z, l, w, ang, hh] of LD.bld) {   // the hut: grey block walls, a low pitched roof of corrugated iron, a door on the long side
        const y = nrGround(x, z), gh = scen.get(x, z), wallH = hh || 2.4, ca = Math.cos(ang), sa = Math.sin(ang);
        box(gh, x, y - 0.3, z, l, wallH + 0.3, w, ang, [0.66, 0.64, 0.6], [0.66, 0.64, 0.6]);
        const rf = new GB(), e = (u, v, h) => [x + ca * u - sa * v, y + h, z + sa * u + ca * v], L2 = l / 2 + 0.25, W2 = w / 2 + 0.3, RF = [0.62, 0.64, 0.66];
        gh.quadO(e(-L2, -W2, wallH), e(L2, -W2, wallH), e(L2, 0, wallH + 0.55), e(-L2, 0, wallH + 0.55), RF, [x, y, z]);
        gh.quadO(e(-L2, W2, wallH), e(-L2, 0, wallH + 0.55), e(L2, 0, wallH + 0.55), e(L2, W2, wallH), RF, [x, y, z]);
        gh.triO(e(-l / 2, -w / 2, wallH), e(-l / 2, 0, wallH + 0.5), e(-l / 2, w / 2, wallH), [0.62, 0.6, 0.56], [x, y + 1, z]);
        gh.triO(e(l / 2, -w / 2, wallH), e(l / 2, 0, wallH + 0.5), e(l / 2, w / 2, wallH), [0.62, 0.6, 0.56], [x, y + 1, z]);
        const dp = e(0.6, w / 2 + 0.02, 0); box(gh, dp[0], y, dp[2], 0.9, 1.95, 0.06, ang, [0.42, 0.44, 0.48]);
        void rf; nStone++;
      }
      for (const [, flat] of LD.walls) {   // the wire fence: posts every 2.5 m, three strands
        const pts = flat2(flat);
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], sl = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(sl / 2.5)), rot = Math.atan2(bz - az, bx - ax);
          for (let t = 0; t < n; t++) {
            const x0 = ax + (bx - ax) * t / n, z0 = az + (bz - az) * t / n, x1 = ax + (bx - ax) * (t + 1) / n, z1 = az + (bz - az) * (t + 1) / n, y0 = nrGround(x0, z0), y1 = nrGround(x1, z1), gf = scen.get(x0, z0);
            box(gf, x0, y0 - 0.2, z0, 0.08, 1.6, 0.08, rot, [0.5, 0.48, 0.44]);
            for (const hw of [0.5, 0.95, 1.35]) box(gf, (x0 + x1) / 2, (y0 + y1) / 2 + hw, (z0 + z1) / 2, sl / n, 0.025, 0.025, rot, [0.6, 0.6, 0.6]);
          }
        }
      }
      for (const mk of LD.marks) {   // (the marks for the tests and the map: the compound's and the rock's middle)
        const pts = mk[4] && mk[4].length ? (Array.isArray(mk[4][0]) ? mk[4] : flat2(mk[4])) : [];
        let cx = 0, cz = 0; for (const [x, z] of pts) { cx += x; cz += z; } if (pts.length) { cx /= pts.length; cz /= pts.length; marks[mk[0]] = [cx, cz]; }
        if (mk[1] === 'compound' && pts.length) { let r = 0; for (const [x, z] of pts) r = Math.max(r, Math.hypot(x - cx, z - cz)); exclPush(cx, cz, r + 2); }
      }
      exclPush(MX, MZ, 3);
    }
    out.marks = marks;

    /* ---- the basalt: OSM's cliffs within reach as dark stepped ledges (blocks of columns, their tops weathered paler), the bare rock as
       low slabs and boulders, and loose blocks where the slopes steepen ---- */
    {
      let nR = 0; const R2 = rng(7730);
      // a stone of radius r at (x, z), moved straight out from the road until all of it stands beyond the barrier, half a metre clear (nrDist
      // reads a 16 m grid, metres off beside the road: columns and boulders stood on it); null where there is no room (between two legs of a hairpin)
      const offRoad = (x, z, r) => {
        for (let k = 0; k < 6; k++) {
          const n = nrNear(x, z), i = n.i; if (i < 0) return [x, z];
          const side = n.lat < 0 ? -1 : 1, go = (side > 0 ? T.br[i] : T.bl[i]) + r + 0.5 - n.d;
          if (go <= 0 && n.dd >= r + 0.45) return [x, z];
          const m = Math.max(go, 0.3) + 0.02; x += T.nx[i] * side * m; z += T.nz[i] * side * m;
        }
        return null;
      };
      for (const line of cliffLines) for (let k = 0; k + 1 < line.length; k++) {
        const [ax, az] = line[k], [bx, bz] = line[k + 1], sl = Math.hypot(bx - ax, bz - az);
        for (let t = 0; t < sl; t += 3.5) {
          const x = ax + (bx - ax) * t / sl, z = az + (bz - az) * t / sl, rd = nrDist(x, z); if (rd < 9 || rd > 200 || excluded(x, z)) continue;
          const y = nrGround(x, z), g = scen.get(x, z), h0 = 1.8 + crH(x, z, 61) * 3.2;
          for (let q = 0; q < 3; q++) { const qx = x + (crH(x, z, 62 + q) - 0.5) * 2.4, qz = z + (crH(x, z, 65 + q) - 0.5) * 2.4, hq = h0 * (0.6 + crH(qx, qz, 68) * 0.5), c = vary(BAS[q % 3], R2, 0.04), rq = 0.8 + crH(qx, qz, 69) * 0.5;
            const o = offRoad(qx, qz, rq); if (!o) continue;
            cyl(g, o[0], (o[0] === qx && o[1] === qz ? y : nrGround(o[0], o[1])) - 1.2, o[1], rq, hq, 6, c, [c[0] * 1.18, c[1] * 1.16, c[2] * 1.1]); }
          nR++;
        }
      }
      for (const poly of rockPolys) {
        let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of poly) { a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, z); b1 = Math.max(b1, z); }
        for (let z = b0; z < b1; z += 5) for (let x = a0; x < a1; x += 5) {
          const px = x + (crH(x, z, 71) - 0.5) * 4, pz = z + (crH(x, z, 72) - 0.5) * 4, rd = nrDist(px, pz);
          if (rd < 8 || rd > 60 || excluded(px, pz) || !inPoly(poly, px, pz) || crH(px, pz, 73) > 0.55) continue;
          const r0 = 0.6 + crH(px, pz, 74) * 1.6, o = offRoad(px, pz, r0 * 1.3); if (!o) continue;
          nrLump(scen.get(o[0], o[1]), o[0], nrGround(o[0], o[1]) - r0 * 0.45, o[1], r0, 0.42, vary(BAS[Math.floor(crH(px, pz, 75) * 4)], R2, 0.05), R2, 0.3);
          exclPush(o[0], o[1], r0 + 0.5); nR++;
        }
      }
      const Lt = NRC * 32;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 12) for (let xx = xa; xx < xa + Lt; xx += 12) {
          const x = xx + (crH(xx, zz, 41) - 0.5) * 9, z = zz + (crH(xx, zz, 42) - 0.5) * 9, rd = nrDist(x, z);
          if (rd < 9 || rd > 60 || excluded(x, z)) continue;
          const e = 3, sl = Math.hypot(nrDem(x + e, z) - nrDem(x - e, z), nrDem(x, z + e) - nrDem(x, z - e)) / (2 * e);
          if (crH(x, z, 43) > (sl > 0.6 ? 0.55 : sl > 0.35 ? 0.25 : 0.05)) continue;
          const r0 = 0.5 + crH(x, z, 44) * (sl > 0.5 ? 1.8 : 0.9), o = offRoad(x, z, r0 * 1.3); if (!o) continue;
          nrLump(scen.get(o[0], o[1]), o[0], nrGround(o[0], o[1]) - r0 * 0.35, o[1], r0, 0.6, vary(BAS[Math.floor(crH(x, z, 45) * 4)], R2, 0.05), R2, 0.3);
          exclPush(o[0], o[1], r0 + 0.6); nR++;
        }
      }
      out.rocks = nR;
    }

    /* ---- the start and the finish: a cairn of basalt each side with a striped pole and a chequered board on it (no words), flags of plain
       colours by the start; a few people only ---- */
    for (const s0 of [sStart, sFin]) {
      const i = T.idx(s0);
      for (const side of [-1, 1]) {
        const o = side * (barAt(i, side) + 1.8), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = nrGround(x, z), g = scen.get(x, z);
        nrLump(g, x, y - 0.2, z, 1.0, 0.9, vary(BAS[1], R, 0.04), R, 0.2); nrLump(g, x + 0.2, y + 0.5, z - 0.1, 0.6, 0.9, vary(BAS[0], R, 0.04), R, 0.2);
        for (let k = 0; k < 6; k++) cyl(g, x, y + 0.9 + k * 0.5, z, 0.07, 0.5, 6, k % 2 ? [0.92, 0.92, 0.9] : [0.8, 0.18, 0.14]);
        box(g, x, y + 3.9, z, 0.08, 0.9, 1.2, T.hd[i] + Math.PI / 2, [0.92, 0.92, 0.9]);
        box(g, x, y + 4.1, z, 0.1, 0.45, 0.6, T.hd[i] + Math.PI / 2, [0.14, 0.15, 0.18]);
        exclPush(x, z, 2.5); nStone++;
      }
    }
    {
      const FL = [[0.2, 0.38, 0.72], [0.95, 0.95, 0.93], [0.18, 0.5, 0.3]];
      for (let d = -40; d < 50; d += 22) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * (barAt(ii, side) + 2.4), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.05, 5, 5, [0.84, 0.84, 0.86]); API.flags.add(px, py + 4.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);
      }
    }
    let nFans = 0;
    for (const [a, b, dens] of [[-40, 50, 0.3], [dFin - 40, dFin + 20, 0.25]]) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
      const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows: 1, dens, first: 1.6, excluded });
    }

    /* ---- the grassland within 60 m: the tussocks (instanced clumps, bent by the wind) in straw and olive, thicker in the hollows, none on
       the rock; the low grey-green shrublets between; no trees (above the tree line) ---- */
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    const tuftMat = API.tuftWindMat ? API.tuftWindMat(WIND) : matV, TU = new IChunks(API.tuftGeo(false), tuftMat, 256), SH = new IChunks(mbShrubGeo(), matV, 256);
    const STRAW = [0.98, 0.86, 0.56], OLIVE = [0.74, 0.74, 0.44], PALE = [1.0, 0.94, 0.7];
    let nTufts = 0;
    {
      const Lt = NRC * 32, maxT = Math.round(26000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTufts < maxT; tj++) for (let ti = 0; ti < G.ntx && nTufts < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 3.2) for (let xx = xa; xx < xa + Lt; xx += 3.2) {
          const x = xx + (crH(xx, zz, 31) - 0.5) * 3, z = zz + (crH(xx, zz, 32) - 0.5) * 3, rd = nrDist(x, z);
          if (rd > 60 || rd < 4) continue;
          const rk = rockAt(x, z), h1 = crH(x, z, 33), sl = API.nrSlope ? API.nrSlope(x, z) : 0;
          const p = (0.32 + 0.3 * sstep(0.5, 0.8, P.n2(x, z))) * (1 - rk) * (sl > 1.1 ? 0.2 : 1);
          if (h1 > p) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 1.6) continue;
          if (excluded(x, z) || nrLC(x, z) === 5) continue;
          const y = nrGround(x, z), hq = crH(x, z, 34), hs = crH(x, z, 35), rot = hs * TAU;
          if (hq < 0.08) { const s = 0.5 + hs * 0.6; SH.add(x, y - 0.1, z, rot, s * 1.3, s * 0.75, vary([1, 1, 1], R, 0.06)); continue; }
          const c = hs < 0.45 ? STRAW : hs < 0.85 ? OLIVE : PALE, k = 0.86 + crH(x, z, 36) * 0.22, s = 0.45 + hq * 0.6;
          TU.add(x, y - 0.06, z, rot, s * 1.1, s * (0.75 + hs * 0.3), [c[0] * k, c[1] * k, c[2] * k]); nTufts++;
        }
      }
    }
    TU.addTo(root, false); SH.addTo(root, true);

    /* ---- the far land beyond the corridor (200 m cells): the Maloti's grass on the lower slopes, the dark basalt on the high and the steep ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z, sl) => { const t = clamp((h - 2500) / 700, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.14, rk = clamp(sl * 2.2, 0, 1) * 0.85;
        return [lerp(lerp(0.74, 0.8, t), 0.48, rk) * k, lerp(lerp(0.72, 0.72, t), 0.45, rk) * k, lerp(lerp(0.44, 0.5, t), 0.41, rk) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1), sl = (Math.max(A[1], B2[1], C[1], Dd[1]) - Math.min(A[1], B2[1], C[1], Dd[1])) / F.cell;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2], sl), colF(Dd[1], Dd[0], Dd[2], sl), colF(C[1], C[0], C[2], sl), colF(B2[1], B2[0], B2[2], sl)]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles, the footpaths (OSM's, faint bare-earth lines on the grass) and the verges ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const gp = new GB(), PC = [0.66, 0.58, 0.48];
      for (const line of LD.paths.map(flat2)) for (let k = 0; k + 1 < line.length; k++) {
        const [ax, az] = line[k], [bx, bz] = line[k + 1], sl = Math.hypot(bx - ax, bz - az); if (sl < 0.5) continue;
        const nx = -(bz - az) / sl * 0.45, nz = (bx - ax) / sl * 0.45, n = Math.ceil(sl / 3);
        for (let t = 0; t < n; t++) {
          const x0 = ax + (bx - ax) * t / n, z0 = az + (bz - az) * t / n, x1 = ax + (bx - ax) * (t + 1) / n, z1 = az + (bz - az) * (t + 1) / n;
          if (Math.min(nrDist(x0, z0), nrDist(x1, z1)) < 7 || nrDist(x0, z0) > 150) continue;
          const y0 = nrGround(x0, z0) + 0.04, y1 = nrGround(x1, z1) + 0.04;
          gp.quadUp([x0 - nx, y0, z0 - nz], [x0 + nx, y0, z0 + nz], [x1 + nx, y1, z1 + nz], [x1 - nx, y1, z1 - nz], [PC, PC, PC, PC]);
        }
      }
      if (!gp.empty) { const m = new THREE.Mesh(gp.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
      const vg = [0.64, 0.6, 0.54], grit = [0.56, 0.53, 0.48];
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const wr = sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])) * 0.7 + fordW(i) * 0.3, vw = [lerp(vg[0], grit[0], wr), lerp(vg[1], grit[1], wr), lerp(vg[2], grit[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, pts = vergeRow(i, side), cols = pts.map((p, k) => { if (k === 0) return vw; const gc = API.nrGCol(p[0], p[2]), t = k === 1 ? 0.35 : k === 2 ? 0.75 : 1; return [lerp(vg[0], gc[0], t), lerp(vg[1], gc[1], t), lerp(vg[2], gc[2], t)]; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 12, -p[2] / 12]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        const vm = addM(gv, gMat);
        if (vm) {   // (at a hairpin's inner tip the rows cross and some of the triangles lie face down: their normals turned up, else dark slivers fan out over the bank)
          const I = gv.I, V = gv.P, nr = vm.geometry.attributes.normal, S = new Float64Array(gv.n * 3), turned = new Uint8Array(gv.n);
          for (let k = 0; k < I.length; k += 3) {
            const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ux = V[c] - V[b], uy = V[c + 1] - V[b + 1], uz = V[c + 2] - V[b + 2], wx = V[a] - V[b], wy = V[a + 1] - V[b + 1], wz = V[a + 2] - V[b + 2];
            const ny = uz * wx - ux * wz, f = ny < 0 ? -1 : 1, nx = (uy * wz - uz * wy) * f, nz = (ux * wy - uy * wx) * f;
            for (const q of [a, b, c]) { S[q] += nx; S[q + 1] += ny * f; S[q + 2] += nz; if (f < 0) turned[q / 3] = 1; }
          }
          for (let q = 0; q < gv.n; q++) if (turned[q]) { const l = Math.hypot(S[q * 3], S[q * 3 + 1], S[q * 3 + 2]) || 1; nr.setXYZ(q, S[q * 3] / l, S[q * 3 + 1] / l, S[q * 3 + 2] / l); }
        }
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    const GR = World.ext && World.ext.goreRob, BT = API.chaseBt;
    if (GR && GR.LOOK && BT && BT.tuft && !GR.LOOK.matebeng) {
      /* the roadside ground from the camera behind the car (js/world-chase-bt11.js's three bands, on this corridor): at the berm's and the
         rail posts' foot short tussocks and the road's grit; behind them tussocks and the shrublets' grey-green cushions; further out the
         tussocks in loose groups. Nothing on the basalt (the slope) or in the water. */
      const { tuft, cushion, mix3 } = BT;
      GR.LOOK.matebeng = { seed: 15701, st: ['sop', 'grm', 'grusc'],
        edge: { ok: (c, sl) => (c !== 4 && c !== 5 && sl < 0.9 ? 0.6 : 0), n: [2, 3],
          put: (S, x, y, z, h, R2) => { tuft(S.g(x, z), x, y, z, 0.24 + h * 0.2, 0.3 + h * 0.28, vary(mix3(S.c.straw, S.c.olive, R2()), R2, 0.03), R2, 5); S.st.sop++; } },
        mid: { ok: (c, sl) => (c !== 4 && c !== 5 && sl < 1.0 ? 0.7 : 0), n: [2, 4], litter: 0.3, lit: 'grit', lr: [0.7, 1.4], ln: 'grusc',
          put: (S, x, y, z, h, R2) => { if (R2() < 0.22) { cushion(S.g(x, z), x, y, z, 0.4 + h * 0.4, 0.26 + h * 0.2, vary(S.c.shrub, R2, 0.025), R2); S.st.grm++; }
            else { tuft(S.g(x, z), x, y, z, 0.3 + h * 0.24, 0.4 + h * 0.34, vary(mix3(S.c.straw, S.c.olive, R2()), R2, 0.03), R2, 5); S.st.sop++; } } },
        far: { ok: (c, sl) => (c !== 4 && c !== 5 && sl < 0.85 ? 0.45 : 0), n: [2, 4],
          put: (S, x, y, z, h, R2) => { tuft(S.g(x, z), x, y, z, 0.4 + h * 0.3, 0.5 + h * 0.4, vary(S.c.olive, R2, 0.03), R2, 5); S.st.sop++; } },
        col: { straw: [0.92, 0.82, 0.54], olive: [0.7, 0.7, 0.42], shrub: [0.5, 0.55, 0.44], grit: [0.52, 0.49, 0.45] } };
    }
    if (GR) GR({ excluded, root, out }, 'matebeng', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear, bad: (x, z) => rockAt(x, z) > 0.5 });
    out.stats = { tiles: nTiles, trees: 0, tufts: nTufts, stone: nStone, fans: nFans, rocks: out.rocks, rail: nRail };   // (read by the tests)
    return out;
  }

  World.ext.matebeng = (scene, tex, opts) => buildMatebeng(scene, tex, opts);
})();
