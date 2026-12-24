/* Monte Carlo, Monako: mesto ob progi po OpenStreetMap (© OpenStreetMap contributors, ODbL) in relief po Copernicus DEM GLO-30.
   Podatki: js/data/monaco.js (MC_DATA, zgradi tools/monaco/build.py; mesto je upognjeno na os igre, ki ostane nespremenjena).
   World.monaco.H(x, z): višina tal (ob progi višina ceste, dlje relief); World.monaco.lc(x, z): raba tal (1 trata, 2 gozd, 3 plaža, 4 skala);
   World.monaco.build(ctx): stavbe, ulice, stopnice, zidovi, drevje, obala, pomoli, čolni, bazeni, predor, svetilke, daljni relief.
   Os, širina in višina ceste ter fizika se tu ne spreminjajo. Brez napisov in imen; dan dirke (redarji, zapore ulic) je v js/world-monaco-dan.js. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, Chunks, TAU, box, cone, cyl, ico, clamp, lerp, sstep, nearest, rng, vary, inPoly } = API;
  let T, P = null;
  API.sync.push(() => { ({ T } = API); P = null; });

  function prep() {
    const D = MC_DATA, d = D.dem, bin = atob(d.b64), dem = new Float32Array(bin.length);
    for (let i = 0; i < bin.length; i++) dem[i] = bin.charCodeAt(i) * d.step;
    const l = D.lc, lc = new Uint8Array(l.nx * l.nz); for (let i = 0, k = 0; i < l.rle.length; i += 2) { lc.fill(l.rle[i], k, k + l.rle[i + 1]); k += l.rle[i + 1]; }
    const sea = []; let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
    for (let i = 0; i < D.sea.length; i += 2) { const x = D.sea[i] / 10, z = D.sea[i + 1] / 10; sea.push([x, z]); bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z); }
    // morje v mrežo 2 m (vrstično polnjenje mnogokotnika)
    const sc = 2, snx = Math.ceil(d.nx * d.cell / sc), snz = Math.ceil(d.nz * d.cell / sc), sm = new Uint8Array(snx * snz);
    for (let j = 0; j < snz; j++) { const z = d.z0 + (j + 0.5) * sc, xs = [];
      for (let a = 0, b = sea.length - 1; a < sea.length; b = a++) { const x1 = sea[a][0], z1 = sea[a][1], x2 = sea[b][0], z2 = sea[b][1]; if ((z1 > z) !== (z2 > z)) xs.push(x1 + (z - z1) / (z2 - z1) * (x2 - x1)); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil((xs[k] - d.x0) / sc - 0.5)), i1 = Math.min(snx - 1, Math.floor((xs[k + 1] - d.x0) / sc - 0.5)); for (let i = i0; i <= i1; i++) sm[j * snx + i] = 1; } }
    const tu = T.def.tunnel || [0.54, 0.69];
    P = { D, d, dem, l, lc, sea, sb: [bx0, bz0, bx1, bz1], sc, snx, snz, sm, ts0: tu[0] * T.len, ts1: tu[1] * T.len };
  }
  function demAt(x, z) {
    const d = P.d, fx = clamp((x - d.x0) / d.cell, 0, d.nx - 1.001), fz = clamp((z - d.z0) / d.cell, 0, d.nz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, a = j * d.nx + i, e = P.dem;
    return (e[a] * (1 - u) + e[a + 1] * u) * (1 - v) + (e[a + d.nx] * (1 - u) + e[a + d.nx + 1] * u) * v;
  }
  function inSea(x, z) {
    const d = P.d, i = Math.floor((x - d.x0) / P.sc), j = Math.floor((z - d.z0) / P.sc);
    if (i < 0 || j < 0 || i >= P.snx || j >= P.snz) return demAt(x, z) < 0.5;
    return P.sm[j * P.snx + i] === 1;
  }
  function lcAt(x, z) {
    if (!P) prep();
    const l = P.l, i = Math.floor((x - l.x0) / l.cell), j = Math.floor((z - l.z0) / l.cell);
    return i < 0 || j < 0 || i >= l.nx || j >= l.nz ? 0 : P.lc[j * l.nx + i];
  }
  const tunK = (s) => sstep(P.ts0 - 30, P.ts0, s) * sstep(P.ts1 + 30, P.ts1, s);   // 1 v predoru, 0 zunaj
  function H(x, z) {
    if (!P) prep();
    if (inSea(x, z)) return -12;
    const d0 = Math.max(1.4, demAt(x, z)), n = nearest(x, z);
    if (n.i < 0) return d0;
    const dist = Math.max(0, Math.abs(n.lat) - n.bar), hy = T.hy[n.i], tk = tunK(n.i * T.ds);
    return Math.max(1.4, lerp(hy, d0, lerp(sstep(6, 60, dist), sstep(4, 34, dist), tk)));
  }

  function build(ctx) {
    if (!P) prep();
    const { root, out, tex, scen, gH, gmAt, HYi, B, MC_ISLAND, excl, excluded, GM } = ctx, D = P.D, d = P.d, R = rng(74311);
    const far = new Chunks(260), facN = new Chunks(220, true), facF = new Chunks(330, true), facB = new GB(true), tun = new GB(), grs = new Chunks(440, true), roofC = new Chunks(440, true), poolW = new GB(), dive = [];
    const VB = typeof location !== 'undefined' && /[?&]mcb=1/.test(location.search), RB = rng(5113), fsN = [0, 1, 2].map(() => new Chunks(220, true)), fsF = [0, 1, 2].map(() => new Chunks(440, true)), gfl = new Chunks(330, true);   // možnost B (lastna pročelja, pritličje, sive strehe z robom): do odločitve samo z ?mcb=1
    const inB = (x, z, m) => x > B.minX + m && x < B.maxX - m && z > B.minZ + m && z < B.maxZ - m;
    // razdalja do osi proge (mreža 16 m; nearest seže samo ~64 m)
    const dg = (() => { const c = 16, nx = Math.ceil(d.nx * d.cell / c) + 1, nz = Math.ceil(d.nz * d.cell / c) + 1, a = new Float32Array(nx * nz), st = Math.max(1, Math.round(8 / T.ds));
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = d.x0 + i * c, z = d.z0 + j * c; let m = 1e18; for (let k = 0; k < T.N; k += st) { const dx = x - T.px[k], dz = z - T.pz[k], q = dx * dx + dz * dz; if (q < m) m = q; } a[j * nx + i] = Math.sqrt(m); }
      return (x, z) => a[clamp(Math.round((z - d.z0) / c), 0, nz - 1) * nx + clamp(Math.round((x - d.x0) / c), 0, nx - 1)]; })();
    // odmik od ograje (nearest), 999 daleč; v pasu predora tudi pobočje nad cevjo
    const clr = (x, z) => { const n = nearest(x, z); return n.i < 0 ? 999 : Math.abs(n.lat) - n.bar; };
    const overTun = (x, z, m) => { const n = nearest(x, z); if (n.i < 0) return false; const s = n.i * T.ds; return s > P.ts0 - 8 && s < P.ts1 + 8 && Math.abs(n.lat) - n.bar < m; };

    /* ---- daljni relief (zunaj pasu tal ob progi): mreža višinskega modela, celica 28 m ---- */
    const FS = 2, fnx = Math.floor((d.nx - 1) / FS) + 1, fnz = Math.floor((d.nz - 1) / FS) + 1, fy = new Float32Array(fnx * fnz), fsea = new Uint8Array(fnx * fnz), fcell = d.cell * FS;
    for (let j = 0; j < fnz; j++) for (let i = 0; i < fnx; i++) { const x = d.x0 + i * fcell, z = d.z0 + j * fcell, s = inSea(x, z); fsea[j * fnx + i] = s ? 1 : 0; fy[j * fnx + i] = s ? -3 : Math.max(1.4, P.dem[j * FS * d.nx + i * FS]); }
    const farY = (x, z) => { const fx = clamp((x - d.x0) / fcell, 0, fnx - 1.001), fz = clamp((z - d.z0) / fcell, 0, fnz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, a = j * fnx + i;
      return (fy[a] * (1 - u) + fy[a + 1] * u) * (1 - v) + (fy[a + fnx] * (1 - u) + fy[a + fnx + 1] * u) * v; };
    const gy = (x, z) => inB(x, z, 0) ? gmAt(x, z).y : farY(x, z);   // tla pod predmetom
    { const pos = new Float32Array(fnx * fnz * 3), col = new Float32Array(fnx * fnz * 3), idx = [], ins = new Uint8Array(fnx * fnz), Rf = rng(99);
      for (let j = 0; j < fnz; j++) for (let i = 0; i < fnx; i++) { const k = j * fnx + i, x = d.x0 + i * fcell, z = d.z0 + j * fcell, q = lcAt(x, z), h = fy[k];
        ins[k] = inB(x, z, 6) ? 1 : 0; pos[k * 3] = x; pos[k * 3 + 1] = h - (ins[k] ? 4 : 0); pos[k * 3 + 2] = z;
        let c = q === 1 ? [0.4, 0.53, 0.3] : q === 2 ? [0.27, 0.42, 0.22] : q === 3 ? [0.86, 0.8, 0.64] : q === 4 ? [0.62, 0.59, 0.54] : h > 150 ? [0.5, 0.52, 0.42] : [0.68, 0.65, 0.6];
        if (fsea[k]) c = [0.2, 0.4, 0.5]; const m = 0.92 + Rf() * 0.16; col[k * 3] = c[0] * m; col[k * 3 + 1] = c[1] * m; col[k * 3 + 2] = c[2] * m; }
      for (let j = 0; j < fnz - 1; j++) for (let i = 0; i < fnx - 1; i++) { const a = j * fnx + i, b = a + 1, c = a + fnx, e = c + 1;
        if (ins[a] && ins[b] && ins[c] && ins[e]) continue; if (fsea[a] && fsea[b] && fsea[c] && fsea[e]) continue; idx.push(a, c, b, b, c, e); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    if (API.rsFar && D.far) out.dyn.far = API.rsFar(root, D.far, 'summer', 6, (h, dd) => { const c = h < 140 ? [0.7, 0.67, 0.6] : h < 620 ? [0.42, 0.48, 0.34] : [0.62, 0.6, 0.55], f = (1 - Math.exp(-dd / 30000)) * 0.85; return c.map((v, k) => lerp(v, [0.74, 0.8, 0.88][k], f)); });

    /* ---- zelenice: prekrivna mreža čez trikotnike tal, ki so v celoti trata ali gozd ---- */
    if (GM) { const W = GM.nx + 1, p = GM.pos, V = (k) => [p[k * 3], p[k * 3 + 1] + 0.09, p[k * 3 + 2]], q = new Uint8Array(W * (GM.nz + 1));
      for (let k = 0; k < q.length; k++) { const x = p[k * 3], z = p[k * 3 + 2], c = lcAt(x, z); q[k] = (c === 1 || c === 2) && p[k * 3 + 1] > 0.5 && clr(x, z) > 1.2 ? c : 0; }
      const C = (k) => { const m = 0.9 + ((k * 7919) % 13) / 13 * 0.2; return q[k] === 2 ? [0.62 * m, 0.78 * m, 0.56 * m] : [0.95 * m, 1.02 * m, 0.82 * m]; }, U = (k) => [p[k * 3] / 6, -p[k * 3 + 2] / 6];
      const tri = (a, b, c) => { if (q[a] && q[b] && q[c]) grs.get(p[a * 3], p[a * 3 + 2]).triUp(V(a), V(b), V(c), [C(a), C(b), C(c)], [U(a), U(b), U(c)]); };
      for (let j = 0; j < GM.nz; j++) for (let i = 0; i < GM.nx; i++) { const a = j * W + i, b = a + 1, c = a + W, e = c + 1; tri(a, c, b); tri(b, c, e); } }

    /* ---- stavbe: obrisi po OSM, višine po oznakah (ali ocena po vrsti) ---- */
    const polys = [], bGrid = new Map(), BC = 48, bKey = (i, j) => i * 4096 + j;
    for (const b of D.bld) { const pts = []; let cx = 0, cz = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let k = 0; k < b[4].length; k += 2) { const x = (b[0] + b[4][k]) / 10, z = (b[1] + b[4][k + 1]) / 10; pts.push([x, z]); cx += x; cz += z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const p = { pts, cx: cx / pts.length, cz: cz / pts.length, h: b[2] / 10, kind: b[3], x0, x1, z0, z1 }; polys.push(p);
      for (let i = Math.floor(x0 / BC); i <= Math.floor(x1 / BC); i++) for (let j = Math.floor(z0 / BC); j <= Math.floor(z1 / BC); j++) { const k = bKey(i, j); let a = bGrid.get(k); if (!a) bGrid.set(k, a = []); a.push(p); } }
    const inBld = (x, z, m) => { const a = bGrid.get(bKey(Math.floor(x / BC), Math.floor(z / BC))); if (!a) return false; for (const p of a) if (x > p.x0 - m && x < p.x1 + m && z > p.z0 - m && z < p.z1 + m && (inPoly(p.pts, x, z) || (m > 0 && (inPoly(p.pts, x + m, z) || inPoly(p.pts, x - m, z) || inPoly(p.pts, x, z + m) || inPoly(p.pts, x, z - m))))) return true; return false; };
    const WALLC = [[0.95, 0.9, 0.78], [0.93, 0.8, 0.58], [0.93, 0.77, 0.69], [0.96, 0.95, 0.92], [0.89, 0.83, 0.71], [0.96, 0.88, 0.68], [0.9, 0.86, 0.8]];
    const convex = (pts) => { let sg = 0; const n = pts.length; for (let k = 0; k < n; k++) { const a = pts[k], b = pts[(k + 1) % n], c = pts[(k + 2) % n], cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(cr) < 1e-6) continue; if (sg && Math.sign(cr) !== sg) return false; sg = Math.sign(cr); } return true; };
    for (const p of polys) { const n = p.pts.length, dd = dg(p.cx, p.cz); if (dd > 640 || n < 3 || p.cx < d.x0 + 30 || p.cz < d.z0 + 30 || p.cx > d.x0 + (d.nx - 1) * d.cell - 30 || p.cz > d.z0 + (d.nz - 1) * d.cell - 30) continue;   // zunaj višinskega modela ni tal
      const k = p.kind & 7, inT = !!(p.kind & 8), near = dd < 120 && inB(p.cx, p.cz, 0);
      if (k === 4) { dive.push(p); continue; }   // skakalni stolp ob bazenu (man_made=tower, tower:type=diving): riše se pri bazenih
      let g0 = 1e9, g1 = -1e9; for (const [x, z] of p.pts) { const y = gy(x, z); g0 = Math.min(g0, y); g1 = Math.max(g1, y); }
      let bot = g0 - (near ? 0.8 : 4), top = Math.max(gy(p.cx, p.cz), (g0 + g1) / 2, g1 - 1) + p.h;
      if (inT) { const nn = nearest(p.cx, p.cz); bot = (nn.i >= 0 ? HYi(nn.i) : g0) + 7.0; top = bot + p.h; }
      const col = k === 2 ? vary([0.93, 0.92, 0.89], R, 0.06) : k === 1 ? [0.92, 0.87, 0.76] : k === 3 ? [0.74, 0.74, 0.74] : vary(WALLC[Math.floor(R() * WALLC.length)], R, 0.05);
      const si = VB && k === 0 && !inT ? Math.floor(RB() * 3) : -1, gw = inT ? tun : k === 2 ? facB : k === 1 || k === 3 ? (near ? scen : far).get(p.cx, p.cz) : si >= 0 ? (near ? fsN : fsF)[si].get(p.cx, p.cz) : (near ? facN : facF).get(p.cx, p.cz);
      const floors = Math.max(1, Math.round((top - bot) / 3.1));
      // okna: mreža nadstropij teče od vrha navzdol z enim korakom za vso stavbo (na vogalih se ujema); spodnja vrsta stoji nad najvišjimi tlemi ob steni, pod njo je gladek podstavek do tal (teren ne reže oken)
      const txd = !inT && (k === 0 || k === 2) && top - g1 > 1.6, nf = Math.max(1, Math.round((top - g1) / 3.1)), fp = (top - g1) / nf, BL = [[0.06, 0.92], [0.06, 0.92], [0.06, 0.92], [0.06, 0.92]], lowc = [col[0] * 0.86, col[1] * 0.86, col[2] * 0.86];
      const gr = inT ? tun : (near ? scen : far).get(p.cx, p.cz), low = p.h < 15 && k !== 2 && k !== 3, hip = (low || k === 1) && n <= 8 && convex(p.pts), par = si >= 0 && !hip && dd < 200, gcol = [col[0] * 0.5 + 0.45, col[1] * 0.5 + 0.44, col[2] * 0.5 + 0.42];
      for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez); if (len < 0.25) continue;
        if (k === 3 && !inT) { const wb = top - 0.45; gw.quadO([a[0], wb, a[1]], [b[0], wb, b[1]], [b[0], top + 0.02, b[1]], [a[0], top + 0.02, a[1]], [0.4, 0.42, 0.45], [(a[0] + b[0]) / 2 + (p.cx - (a[0] + b[0]) / 2) * 0.5, top, (a[1] + b[1]) / 2 + (p.cz - (a[1] + b[1]) / 2) * 0.5]);   // nadstrešek (building=roof): venec in stebri, spodaj odprt
          const qx = a[0] + (p.cx - a[0]) * 0.04, qz = a[1] + (p.cz - a[1]) * 0.04; box(gw, qx, bot, qz, 0.34, wb - bot, 0.34, Math.atan2(ez, ex), [0.5, 0.51, 0.53], null, true); continue; }
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = -ez / len * 0.4, nz = ex / len * 0.4, sI = inPoly(p.pts, mx + nx, mz + nz) ? 1 : -1, bays = Math.max(1, Math.round(len / 3.3));
        if (txd) { let wm = -1e9; const ns = Math.max(1, Math.ceil(len / 5)); for (let q = 0; q <= ns; q++) wm = Math.max(wm, gy(a[0] + ex * q / ns, a[1] + ez * q / ns));
          const jw = Math.max(1, nf + Math.floor((g1 - wm) / fp + 0.02)), wy = top - jw * fp, ins = [mx + nx * sI * 5, (top + bot) / 2, mz + nz * sI * 5], win = len >= 1.7, cl = dd < 260;
          const Q = (g, y0, y1, c, uv) => g.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, ins, uv);
          if (cl) Q(gw, bot, wy, lowc, BL);
          let y0 = cl ? wy : bot, v0 = (y0 - wy) / fp;
          if (si >= 0 && cl && win && jw >= 2 && len >= 2.4) { const gb = Math.max(1, Math.round(len / 4.2)); Q(gfl.get(p.cx, p.cz), wy, wy + fp, gcol, [[0, 0], [gb, 0], [gb, 1], [0, 1]]); y0 = wy + fp; v0 = 1; }   // B: pritličje z izložbami
          Q(gw, y0, top, col, win ? [[0, v0], [bays, v0], [bays, jw], [0, jw]] : BL);
          if (par) { Q(gw, top, top + 0.55, [col[0] * 0.97, col[1] * 0.97, col[2] * 0.97], BL);   // B: rob ravne strehe (zunaj v barvi stene, znotraj siv)
            gr.quadO([a[0], top, a[1]], [b[0], top, b[1]], [b[0], top + 0.55, b[1]], [a[0], top + 0.55, a[1]], [0.7, 0.69, 0.66], [mx - nx * sI * 5, top, mz - nz * sI * 5]); } }
        else gw.quadO([a[0], bot, a[1]], [b[0], bot, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], col, [mx + nx * sI * 5, (top + bot) / 2, mz + nz * sI * 5], [[0, 0], [bays, 0], [bays, floors], [0, floors]]);
        if (inT) for (let f = 1; f < floors; f++) { const y = bot + f * 3.1 + 0.9, o = -sI * 0.12 / 0.4; tun.quadO([a[0] + nx * o, y, a[1] + nz * o], [b[0] + nx * o, y, b[1] + nz * o], [b[0] + nx * o, y + 1.2, b[1] + nz * o], [a[0] + nx * o, y + 1.2, a[1] + nz * o], [0.26, 0.31, 0.38], [mx + nx * sI * 5, y, mz + nz * sI * 5]); } }
      // streha: ravna, pri nizkih izbočenih hišah štirikapna opečna
      const tile = vary([0.74, 0.42, 0.28], R, 0.12); let rc = k === 2 ? [0.8, 0.8, 0.78] : low || R() < 0.35 ? tile : vary([0.8, 0.77, 0.7], R, 0.08);
      if (si >= 0) { rc = hip ? vary([0.71, 0.44, 0.32], RB, 0.1) : vary(RB() < 0.3 ? [0.8, 0.79, 0.76] : [0.64, 0.63, 0.61], RB, 0.06);   // B: ravne strehe sive, opečne samo štirikapne; na večjih strehah izhod stopnišča
        if (par && (p.x1 - p.x0) * (p.z1 - p.z0) > 220 && inPoly(p.pts, p.cx, p.cz)) box(gr, p.cx, top, p.cz, 3.4, 2.4, 2.8, Math.atan2(p.pts[1][1] - p.pts[0][1], p.pts[1][0] - p.pts[0][0]), [0.84, 0.82, 0.78], [0.6, 0.6, 0.58], true); }
      if (hip) { const ap = [p.cx, top + (k === 1 ? 4.5 : Math.min(2.4, Math.sqrt((p.x1 - p.x0) * (p.z1 - p.z0)) * 0.16)), p.cz];
        for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n]; gr.triO([a[0], top, a[1]], [b[0], top, b[1]], ap, rc, [p.cx, top - 3, p.cz]); } }
      else { const sh = p.pts.map((q) => new THREE.Vector2(q[0], q[1])), fs = THREE.ShapeUtils.triangulateShape(sh, []);
        if (k === 3 && !inT) { let bl = 0, ca = 1, sa = 0; for (let e = 0; e < n; e++) { const a = p.pts[e], b = p.pts[(e + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > bl) { bl = l; ca = (b[0] - a[0]) / l; sa = (b[1] - a[1]) / l; } }   // pločevina s stojnimi šivi, šivi prečno na najdaljši rob
          const gt = roofC.get(p.cx, p.cz), zc = vary([0.83, 0.85, 0.87], R, 0.05), uv = (q) => [(q[0] * ca + q[1] * sa) / 1.6, (q[1] * ca - q[0] * sa) / 1.6];
          for (const f of fs) gt.triUp([p.pts[f[0]][0], top, p.pts[f[0]][1]], [p.pts[f[1]][0], top, p.pts[f[1]][1]], [p.pts[f[2]][0], top, p.pts[f[2]][1]], [zc, zc, zc], [uv(p.pts[f[0]]), uv(p.pts[f[1]]), uv(p.pts[f[2]])]); }
        else for (const f of fs) gr.triUp([p.pts[f[0]][0], top, p.pts[f[0]][1]], [p.pts[f[1]][0], top, p.pts[f[1]][1]], [p.pts[f[2]][0], top, p.pts[f[2]][1]], [rc, rc, rc]);
          if (k === 3 && !inT) for (const f of fs) gr.triO([p.pts[f[0]][0], top - 0.45, p.pts[f[0]][1]], [p.pts[f[1]][0], top - 0.45, p.pts[f[1]][1]], [p.pts[f[2]][0], top - 0.45, p.pts[f[2]][1]], [0.52, 0.52, 0.52], [p.cx, top + 6, p.cz]); }
    }

    /* ---- ulice in stopnice: trakovi po tleh (ne mečejo sence). Ulice: asfalt z robnima črtama, pri širših (od 6 m) še prekinjena sredinska;
       stopnice: kamen s črtami stopnic. Čez strmo brežino (višinski model s celico 30 m ne pozna opornih zidov) se ulica ne riše. Robniki ulic: spodaj. ---- */
    const quay = new Chunks(440, true), QU = (p) => [p[0] / 4, p[2] / 4];   // obala in pomoli: beton s fugami na 4 m
    const strC = new Chunks(440, true), rGrid = new Map(), rEdge = [], RG = 12; let rId = 0;
    const ribbon = (flat, w, col, lift, st) => { const pts = [], id = ++rId, L = [0];
      for (let k = 0; k + 3 < flat.length; k += 2) { const ax = flat[k] / 10, az = flat[k + 1] / 10, bx = flat[k + 2] / 10, bz = flat[k + 3] / 10, m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let q = k ? 1 : 0; q <= m; q++) pts.push([lerp(ax, bx, q / m), lerp(az, bz, q / m)]); }
      for (let k = 1; k < pts.length; k++) L[k] = L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      const S = pts.map(([x, z], k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        if (!inB(x, z, 6) || dg(x, z) > 200 || overTun(x, z, 38)) return null;
        const o = [-w / 2, 0, w / 2].map((u) => { let y = -1e9; for (const f of [-1.5, 0, 1.5]) y = Math.max(y, gmAt(x - tz * u + tx * f, z + tx * u + tz * f).y); return [x - tz * u, y + lift, z + tx * u]; });
        if (o[1][1] < 0.6) return null;
        o.far = st && dg(x, z) > 100; if (o.far) { o[0][1] = Math.max(o[0][1], o[1][1]); o[2][1] = Math.max(o[2][1], o[1][1]); }   // (daleč: en kvadrat čez širino, brez črt; robova ne pod sredino)
        if (st) { if (Math.abs(o[0][1] - o[2][1]) > Math.max(1.2, w * 0.3)) return null; for (const q of o) if (clr(q[0], q[2]) < 2.9) return null; }   // (pločnik za ograjo je širok 2,6 m)
        else if (clr(x, z) < w / 2 + 1.3) return null;
        return o; });
      const vs = st ? 8 : 3.2, u0 = st ? 0 : 0.7, u1 = st ? (w >= 6 ? 0.375 : 0.3) : 0.8, u2 = st ? 0 : 0.9; let runL = [], runR = [];
      const flush = () => { if (runL.length > 1) rEdge.push({ id, run: runL, sd: -1 }, { id, run: runR, sd: 1 }); runL = []; runR = []; };
      const edge = (q, c) => { const l = Math.hypot(q[0] - c[0], q[2] - c[2]) || 1; return [q[0] + (q[0] - c[0]) / l * 0.14, q[2] + (q[2] - c[2]) / l * 0.14]; };
      for (let k = 0; k + 1 < S.length; k++) { const a = S[k], b = S[k + 1]; if (!a || !b || (st && Math.abs(b[1][1] - a[1][1]) > (L[k + 1] - L[k]) * 0.45 + 0.05)) { flush(); continue; }
        const g = strC.get(a[1][0], a[1][2]), va = L[k] / vs, vb = L[k + 1] / vs;
        if (a.far && b.far) g.quadUp(a[0], b[0], b[2], a[2], [col, col, col, col], [[0.12, va], [0.12, vb], [0.26, vb], [0.26, va]]);
        else { g.quadUp(a[0], b[0], b[1], a[1], [col, col, col, col], [[u0, va], [u0, vb], [u1, vb], [u1, va]]); g.quadUp(a[1], b[1], b[2], a[2], [col, col, col, col], [[u1, va], [u1, vb], [u2, vb], [u2, va]]); }
        if (!st) continue;
        if (!runL.length) { runL.push(edge(a[0], a[1])); runR.push(edge(a[2], a[1])); } runL.push(edge(b[0], b[1])); runR.push(edge(b[2], b[1]));
        if (k > 0 && k + 2 < S.length) { const key = Math.floor(a[1][0] / RG) * 4096 + Math.floor(a[1][2] / RG); let c = rGrid.get(key); if (!c) rGrid.set(key, c = []); c.push([a[1][0], a[1][2], w / 2 + 1, id]); } }
      flush(); };
    for (const r of D.roads) ribbon(r[1], Math.max(3.2, r[0] / 10), vary([0.95, 0.95, 0.97], R, 0.05), 0.13, true);
    for (const r of D.steps) ribbon(r[1], Math.max(2, r[0] / 10), vary([0.95, 0.91, 0.84], R, 0.05), 0.16, false);

    /* ---- tla ob cesti: površine po OSM (peš površine in trgi v kamnitem tlaku, parkirišča in dvorišča v asfaltu, igrišča), položene na trikotnike mreže tal; robnik po obodu; pločnik za ograjo ---- */
    const pav = new Chunks(440, true);
    if (GM) { const W = GM.nx + 1, gp = GM.pos, gc = GM.cell, Y = (k) => gp[k * 3 + 1];
      // osnovna tla (ulice, dvorišča): droben siv beton brez fug namesto tlaka povsod
      { const c = document.createElement('canvas'); c.width = c.height = 128; const g2 = c.getContext('2d'), im = g2.createImageData(128, 128), Rt = rng(5131);
        for (let k = 0; k < 16384; k++) { const i = k & 127, j = k >> 7, v = 205 + (Rt() - 0.5) * 30 + Math.sin(i * TAU / 128 + 1) * Math.sin(j * TAU / 128 + 2) * 4; im.data[k * 4] = v; im.data[k * 4 + 1] = v; im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; }
        g2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
        if (out.ground) { out.ground.material.map = t; out.ground.material.userData.wet = true; out.ground.material.needsUpdate = true; } }
      const clip = (poly, ax, az, bx, bz) => { const o = [], ex = bx - ax, ez = bz - az;   // ostane del levo od a→b
        for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], dp = ex * (p[1] - az) - ez * (p[0] - ax), dq = ex * (q[1] - az) - ez * (q[0] - ax);
          if (dp >= 0) o.push(p); if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) { const t = dp / (dp - dq); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
      // trikotnik (a, b, c) v tlorisu položi na mrežo tal: obrezan na polovice celic, višina iz ravnine trikotnika tal + dvig
      const drapeTri = (a, b, c, lift, col, us, ch, ok) => { if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { const t = b; b = c; c = t; }
        const i0 = clamp(Math.floor((Math.min(a[0], b[0], c[0]) - GM.x0) / gc), 0, GM.nx - 1), i1 = clamp(Math.floor((Math.max(a[0], b[0], c[0]) - GM.x0) / gc), 0, GM.nx - 1), j0 = clamp(Math.floor((Math.min(a[1], b[1], c[1]) - GM.z0) / gc), 0, GM.nz - 1), j1 = clamp(Math.floor((Math.max(a[1], b[1], c[1]) - GM.z0) / gc), 0, GM.nz - 1);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x0 = GM.x0 + i * gc, z0 = GM.z0 + j * gc, A = j * W + i, yA = Y(A), yB = Y(A + 1), yC = Y(A + W), yD = Y(A + W + 1);
          for (let h = 0; h < 2; h++) { let q = h ? [[x0 + gc, z0], [x0 + gc, z0 + gc], [x0, z0 + gc]] : [[x0, z0], [x0 + gc, z0], [x0, z0 + gc]];
            q = clip(q, a[0], a[1], b[0], b[1]); if (q.length < 3) continue; q = clip(q, b[0], b[1], c[0], c[1]); if (q.length < 3) continue; q = clip(q, c[0], c[1], a[0], a[1]); if (q.length < 3) continue;
            let cx = 0, cz = 0, lo = 1e9; const v = q.map(([x, z]) => { const u = (x - x0) / gc, w = (z - z0) / gc, y = h ? yB * (1 - w) + yC * (1 - u) + yD * (u + w - 1) : yA * (1 - u - w) + yB * u + yC * w; cx += x; cz += z; lo = Math.min(lo, y); return [x, y + lift, z]; });
            cx /= q.length; cz /= q.length; if (lo < 0.5 || (ok && !ok(cx, cz))) continue;
            const g = ch.get(cx, cz), uv = us ? v.map((p) => [(p[0] * us[0] + p[2] * us[1]), (p[2] * us[0] - p[0] * us[1])]) : null;
            for (let k = 1; k + 1 < v.length; k++) g.triUp(v[0], v[k], v[k + 1], [col, col, col], uv ? [uv[0], uv[k], uv[k + 1]] : undefined); } } };
      const drape = (pts, lift, col, us, ch, ok) => { for (const f of THREE.ShapeUtils.triangulateShape(pts.map((q) => new THREE.Vector2(q[0], q[1])), [])) drapeTri(pts[f[0]], pts[f[1]], pts[f[2]], lift, col, us, ch, ok); };
      // robnik: nizek kamnit trak po lomljenki (vzorčen na ~3 m, po tleh)
      const KC = [0.8, 0.79, 0.76], KS = [0.6, 0.59, 0.57];
      const kerb = (line, w, h, ok, sd) => { let prev = null;   // sd: 0 obe stranici, -1 samo leva, 1 samo desna, 2 samo tista stran od osi proge (druga je skrita ob dvignjeni površini)
        for (let e = 0; e + 1 < line.length; e++) { const a = line[e], b = line[e + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const m = Math.max(1, Math.ceil(L / 3)), nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2;
          for (let s = 0; s <= m; s++) { const x = lerp(a[0], b[0], s / m), z = lerp(a[1], b[1], s / m), y = inB(x, z, 1) ? Math.max(gmAt(x - nx, z - nz).y, gmAt(x + nx, z + nz).y) : -9;
            const cur = y < 0.6 || !ok(x, z) ? null : { l: [x - nx, y + h, z - nz], r: [x + nx, y + h, z + nz], y };
            if (s && prev && cur) { const g = far.get(x, z), mid = [(prev.l[0] + cur.r[0]) / 2, y, (prev.l[2] + cur.r[2]) / 2];
              g.quadUp(prev.l, cur.l, cur.r, prev.r, [KC, KC, KC, KC]);
              const one = sd === 2 ? (dg(cur.l[0], cur.l[2]) > dg(cur.r[0], cur.r[2]) ? -1 : 1) : sd || 0;
              if (one <= 0) g.quadO([prev.l[0], prev.y - 0.2, prev.l[2]], [cur.l[0], cur.y - 0.2, cur.l[2]], cur.l, prev.l, KS, mid); if (one >= 0) g.quadO([prev.r[0], prev.y - 0.2, prev.r[2]], [cur.r[0], cur.y - 0.2, cur.r[2]], cur.r, prev.r, KS, mid); }
            prev = cur; } } };
      const PV = (D.paved || []).map((pv) => { const pts = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < pv[1].length; k += 2) { const x = pv[1][k] / 10, z = pv[1][k + 1] / 10; pts.push([x, z]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { k: pv[0], pts, x0, x1, z0, z1 }; });
      const inPav = (x, z) => { for (const p of PV) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 && inPoly(p.pts, x, z)) return p.k; return 0; };
      const free = (x, z) => !overTun(x, z, 38);
      for (const p of PV) { if (p.pts.length < 3) continue;
        if (p.k === 2) drape(p.pts, 0.05, vary([1.0, 0.98, 0.93], R, 0.04), [1 / 14, 0], pav, free);
        else drape(p.pts, 0.06, p.k === 1 ? vary([0.33, 0.33, 0.35], R, 0.06) : [0.3, 0.5, 0.42], null, far, free);
        kerb(p.pts.concat([p.pts[0]]), 0.3, 0.12, (x, z) => clr(x, z) > 2.9 && free(x, z) && !inBld(x, z, 0) && dg(x, z) < 220); }
      // robniki ulic (do 90 m od osi proge; samo zunanja stranica): prekinjeni na križiščih (kjer rob seže v drugo ulico) in pod stavbami
      const inRoad = (x, z, id) => { const i = Math.floor(x / RG), j = Math.floor(z / RG); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const c = rGrid.get(a * 4096 + b); if (c) for (const q of c) if (q[3] !== id && Math.hypot(q[0] - x, q[1] - z) < q[2]) return true; } return false; };
      for (const e of rEdge) kerb(e.run, 0.24, 0.2, (x, z) => dg(x, z) < 90 && clr(x, z) > 3.1 && free(x, z) && !inRoad(x, z, e.id) && !inBld(x, z, 0), e.sd);
      // pločnik tik za ograjo na obeh straneh (OSM: sidewalk/footway=sidewalk ob ulicah proge), svetle drobne plošče, robnik na zunanjem robu; ne v predoru
      const SW = 2.6, sc = [0.93, 0.92, 0.9], st = Math.max(1, Math.round(3 / T.ds));
      for (const sd of [-1, 1]) { let prev = null; const edge = [];
        const BR = sd > 0 ? T.br : T.bl;
        for (let i = 0, nxt = 0; i <= T.N; i += st) { if (i < nxt) continue; const k = i % T.N, s = k * T.ds, bar = BR[k], o0 = sd * (bar + 0.2), o1 = sd * (bar + SW);
          { const k1 = (i + st) % T.N, k2 = (i + 2 * st) % T.N; nxt = i + 2 * st <= T.N && T.nx[k] * T.nx[k2] + T.nz[k] * T.nz[k2] > 0.9988 && Math.abs((BR[k] + BR[k2]) / 2 - BR[k1]) < 0.08 && !(k2 * T.ds > P.ts0 - 16 && s < P.ts1 + 16) ? i + 2 * st : i + st; }   // (raven del: korak 6 m)
          const cur = s > P.ts0 - 10 && s < P.ts1 + 10 ? null : [[T.px[k] + T.nx[k] * o0, T.pz[k] + T.nz[k] * o0], [T.px[k] + T.nx[k] * o1, T.pz[k] + T.nz[k] * o1]];
          if (prev && cur) { drapeTri(prev[0], cur[0], cur[1], 0.11, sc, [1 / 5, 0], pav); drapeTri(prev[0], cur[1], prev[1], 0.11, sc, [1 / 5, 0], pav); }
          if (cur) edge.push(cur[1]); else if (edge.length) { edge.push(null); } prev = cur; }
        let run = []; const flush = () => { if (run.length > 1) kerb(run, 0.26, 0.2, (x, z) => inPav(x, z) !== 2 && !inBld(x, z, 0.3) && clr(x, z) > SW - 0.6, 2); run = []; };
        for (const q of edge) { if (q) run.push(q); else flush(); } flush(); }
    }

    /* ---- zidovi, oporni zidovi, žive meje, ograje, obzidje ---- */
    const WK = { 0: [1.6, 0.4, [0.84, 0.8, 0.72]], 1: [2.4, 0.5, [0.8, 0.75, 0.66]], 2: [1.5, 0.9, [0.22, 0.42, 0.2]], 3: [1.2, 0.12, [0.3, 0.32, 0.32]], 4: [7, 1.6, [0.78, 0.72, 0.62]] };
    for (const w of D.walls) { const k = WK[w[0]]; if (!k) continue; const f = w[1];
      for (let q = 0; q + 3 < f.length; q += 2) { const ax = f[q] / 10, az = f[q + 1] / 10, bx = f[q + 2] / 10, bz = f[q + 3] / 10, L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 8)), rot = Math.atan2(bz - az, bx - ax);
        for (let s = 0; s < m; s++) { const x = lerp(ax, bx, (s + 0.5) / m), z = lerp(az, bz, (s + 0.5) / m); if (dg(x, z) > 240 || clr(x, z) < 0.9 || overTun(x, z, 38)) continue; const y = gy(x, z); if (y < 0.6) continue;
          box((dg(x, z) < 70 && inB(x, z, 0) ? scen : far).get(x, z), x, y - 1.2, z, L / m + 0.05, k[0] + 1.2, k[1], rot, k[2], null, true); } } }

    /* ---- obala: betonski rob obale s steno do vode (pokrije stopničasti rob mreže tal); ob vodi dvignjen rob, pod skalo brez njega ---- */
    { const S = P.sea, n = S.length, [bx0, bz0, bx1, bz1] = P.sb, onB = (q) => Math.abs(q[0] - bx0) < 3 || Math.abs(q[0] - bx1) < 3 || Math.abs(q[1] - bz0) < 3 || Math.abs(q[1] - bz1) < 3;
      // normala v vsakem oglišču obroča (povprečje sosednjih robov, proti kopnemu): trak je sklenjen tudi v vogalih
      const en = []; for (let e = 0; e < n; e++) { const a = S[e], b = S[(e + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez) || 1; let nx = -ez / L, nz = ex / L; if (inSea(a[0] + ex / 2 + nx * 2.5, a[1] + ez / 2 + nz * 2.5)) { nx = -nx; nz = -nz; } en.push([nx, nz]); }
      const vn = []; for (let e = 0; e < n; e++) { const p = en[(e + n - 1) % n], q = en[e]; let nx = p[0] + q[0], nz = p[1] + q[1]; const L = Math.hypot(nx, nz); if (L < 0.3) { nx = q[0]; nz = q[1]; } else { nx /= L; nz /= L; } vn.push([nx, nz]); }
      let prev = null;
      for (let e = 0; e < n; e++) { const a = S[e], b = S[(e + 1) % n]; if (onB(a) && onB(b)) { prev = null; continue; }
        const ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez); if (L < 0.2) continue;
        const m = Math.max(1, Math.ceil(L / 6));
        for (let s = e && prev ? 1 : 0; s <= m; s++) { const t = s / m, x = a[0] + ex * t, z = a[1] + ez * t; let nx = lerp(vn[e][0], vn[(e + 1) % n][0], t), nz = lerp(vn[e][1], vn[(e + 1) % n][1], t); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
          let w = 9.5; while (w > 1 && (clr(x + nx * w, z + nz * w) < 0.8 || inSea(x + nx * w, z + nz * w))) w -= 2.1;
          const yc = Math.max(1.4, H(x + nx * 1.2, z + nz * 1.2)) + 0.05, yi = Math.max(1.4, H(x + nx * w, z + nz * w)) + 0.05, rock = yc > 9 || lcAt(x + nx * 4, z + nz * 4) === 4;
          const lip = rock ? 0 : 0.32, cur = { o: [x - nx * 1.6, yc + lip, z - nz * 1.6], l: [x - nx * 1.05, yc + lip, z - nz * 1.05], l0: [x - nx * 1.05, yc, z - nz * 1.05], i: [x + nx * w, yi, z + nz * w], b: [x - nx * 1.6, -1.6, z - nz * 1.6], rock, ok: dg(x, z) < 760, v: 0 };
          if (prev) cur.v = prev.v + Math.hypot(cur.o[0] - prev.o[0], cur.o[2] - prev.o[2]) / 4;
          if (prev && prev.ok && cur.ok) { const g = quay.get(x, z), ct = rock ? [0.8, 0.75, 0.68] : [0.93, 0.9, 0.83], cl = [1, 0.98, 0.93], cw = rock ? [0.7, 0.65, 0.58] : [0.78, 0.76, 0.71], ins = [x + nx * 6, 0, z + nz * 6];
            g.quadUp(prev.l0, cur.l0, cur.i, prev.i, [ct, ct, ct, ct], [QU(prev.l0), QU(cur.l0), QU(cur.i), QU(prev.i)]);
            if (!rock && !prev.rock) { g.quadUp(prev.o, cur.o, cur.l, prev.l, [cl, cl, cl, cl], [[0.03, prev.v], [0.03, cur.v], [0.16, cur.v], [0.16, prev.v]]); g.quadO(prev.l, cur.l, cur.l0, prev.l0, cl, [x - nx * 6, 0, z - nz * 6], [[0.03, prev.v], [0.03, cur.v], [0.11, cur.v], [0.11, prev.v]]); }
            else g.quadUp(prev.o, cur.o, cur.l0, prev.l0, [ct, ct, ct, ct], [QU(prev.o), QU(cur.o), QU(cur.l0), QU(prev.l0)]);
            g.quadO(prev.o, cur.o, cur.b, prev.b, cw, ins, [[prev.v, prev.o[1] / 4], [cur.v, cur.o[1] / 4], [cur.v, -0.4], [prev.v, -0.4]]); }
          prev = cur; } } }

    /* ---- pomoli in valobrani, bazeni ---- */
    const tops = [];   // (svetila za nočni sij: svetilke ob ograji in po OSM, pomoli, jahte)
    const slab = (flat, yTop, yBot, colT, colS) => { const pts = []; for (let k = 0; k < flat.length; k += 2) pts.push([flat[k] / 10, flat[k + 1] / 10]); if (pts.length < 3) return;
      let cx = 0, cz = 0; for (const q of pts) { cx += q[0]; cz += q[1]; } cx /= pts.length; cz /= pts.length; if (dg(cx, cz) > 700) return; const g = quay.get(cx, cz), y = typeof yTop === 'function' ? yTop(cx, cz) : yTop;
      for (const f of THREE.ShapeUtils.triangulateShape(pts.map((q) => new THREE.Vector2(q[0], q[1])), [])) g.triUp([pts[f[0]][0], y, pts[f[0]][1]], [pts[f[1]][0], y, pts[f[1]][1]], [pts[f[2]][0], y, pts[f[2]][1]], [colT, colT, colT], [[pts[f[0]][0] / 4, pts[f[0]][1] / 4], [pts[f[1]][0] / 4, pts[f[1]][1] / 4], [pts[f[2]][0] / 4, pts[f[2]][1] / 4]]);
      if (colS) for (let e = 0; e < pts.length; e++) { const a = pts[e], b = pts[(e + 1) % pts.length], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, sI = inPoly(pts, mx + nx * 0.3, mz + nz * 0.3) ? 1 : -1;
        g.quadO([a[0], yBot, a[1]], [b[0], yBot, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], colS, [mx + nx * sI * 4, y - 0.5, mz + nz * sI * 4], [[0, yBot / 4], [l / 4, yBot / 4], [l / 4, y / 4], [0, y / 4]]); } };
    for (const pr of D.piers) slab(pr[1], pr[0] === 1 ? 2.6 : 1.3, -1.6, [0.96, 0.94, 0.88], [0.76, 0.75, 0.71]);
    // bazeni: raven rob iz svetlega kamna nad najvišjimi tlemi, voda malo pod robom v svojem materialu (barva po uri in vremenu); skakalni stolp po OSM
    const poolC = [];
    for (const pl of D.pools) { const pts = []; for (let k = 0; k < pl.length; k += 2) pts.push([pl[k] / 10, pl[k + 1] / 10]); if (pts.length < 3) continue;
      let cx = 0, cz = 0, g0 = 1e9, g1 = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, ar = 0;
      for (let e = 0; e < pts.length; e++) { const q = pts[e], q2 = pts[(e + 1) % pts.length], y = gy(q[0], q[1]); cx += q[0]; cz += q[1]; g0 = Math.min(g0, y); g1 = Math.max(g1, y); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); ar += q[0] * q2[1] - q2[0] * q[1]; }
      cx /= pts.length; cz /= pts.length; if (dg(cx, cz) > 700) continue;
      for (let x = x0; x <= x1; x += 4) for (let z = z0; z <= z1; z += 4) if (inPoly(pts, x, z)) g1 = Math.max(g1, gy(x, z));
      const yR = g1 + 0.42, yW = yR - 0.24, g = far.get(cx, cz), RC = [0.9, 0.88, 0.83], RS = [0.68, 0.67, 0.63], TC = [0.7, 0.84, 0.88], WH = [1, 1, 1], sg = ar > 0 ? 1 : -1, RW = 0.8;
      poolC.push([cx, cz, yR]);
      for (const f of THREE.ShapeUtils.triangulateShape(pts.map((q) => new THREE.Vector2(q[0], q[1])), [])) poolW.triUp([pts[f[0]][0], yW, pts[f[0]][1]], [pts[f[1]][0], yW, pts[f[1]][1]], [pts[f[2]][0], yW, pts[f[2]][1]], [WH, WH, WH]);
      const nrm = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * sg * RW, -(b[0] - a[0]) / l * sg * RW]; };   // navzven
      for (let e = 0; e < pts.length; e++) { const a = pts[e], b = pts[(e + 1) % pts.length], c = pts[(e + 2) % pts.length], n1 = nrm(a, b), n2 = nrm(b, c), ao = [a[0] + n1[0], a[1] + n1[1]], bo = [b[0] + n1[0], b[1] + n1[1]], b2 = [b[0] + n2[0], b[1] + n2[1]], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        g.quadUp([a[0], yR, a[1]], [b[0], yR, b[1]], [bo[0], yR, bo[1]], [ao[0], yR, ao[1]], [RC, RC, RC, RC]);
        g.triUp([b[0], yR, b[1]], [bo[0], yR, bo[1]], [b2[0], yR, b2[1]], [RC, RC, RC]);
        g.quadO([a[0], yW - 0.05, a[1]], [b[0], yW - 0.05, b[1]], [b[0], yR, b[1]], [a[0], yR, a[1]], TC, [mx + n1[0] * 4, yR, mz + n1[1] * 4]);
        g.quadO([ao[0], g0 - 0.5, ao[1]], [bo[0], g0 - 0.5, bo[1]], [bo[0], yR, bo[1]], [ao[0], yR, ao[1]], RS, [cx, yR, cz]);
        g.quadO([bo[0], g0 - 0.5, bo[1]], [b2[0], g0 - 0.5, b2[1]], [b2[0], yR, b2[1]], [bo[0], yR, bo[1]], RS, [cx, yR, cz]); } }
    for (const p of dive) { let best = null, bd = 60; for (const c of poolC) { const l = Math.hypot(c[0] - p.cx, c[1] - p.cz); if (l < bd) { bd = l; best = c; } }
      const yb = best ? best[2] : gy(p.cx, p.cz), dx = best ? (best[0] - p.cx) / (bd || 1) : 1, dz = best ? (best[1] - p.cz) / (bd || 1) : 0, rot = Math.atan2(dz, dx), g = scen.get(p.cx, p.cz), CC = [0.92, 0.92, 0.9], CS = [0.76, 0.77, 0.78];
      box(g, p.cx - dx * 1.4, yb, p.cz - dz * 1.4, 1.0, p.h + 1.1, 4.4, rot, CS, CC);   // nosilna stena
      for (const [hh, len, off] of [[p.h, 4.6, 0], [p.h * 0.75, 3.8, 1.35], [p.h * 0.5, 3.8, -1.35], [p.h * 0.3, 3.2, 1.35]]) box(g, p.cx - dx * 0.9 + dx * len / 2 - dz * off, yb + hh - 0.25, p.cz - dz * 0.9 + dz * len / 2 + dx * off, len, 0.25, 1.6, rot, CS, CC); }

    /* ---- čolni in jahte v pristaniščih (lege po pomolih, velikost po prostoru; ne mečejo sence) ---- */
    { const Rb = rng(5150);
      for (let k = 0; k + 3 < D.boats.length; k += 4) { const x = D.boats[k] / 10, z = D.boats[k + 1] / 10, L = D.boats[k + 2] / 10, rot = D.boats[k + 3] * Math.PI / 180; if (dg(x, z) > 620 || !inSea(x, z)) continue;
        const g = far.get(x, z), W = L * 0.3, cr = Math.cos(rot), sr = Math.sin(rot), hh = 0.9 + L * 0.03, hull = Rb() < 0.16 ? [0.12, 0.2, 0.36] : [0.97, 0.97, 0.98], dk = [0.86, 0.78, 0.62];
        box(g, x - cr * L * 0.1, -0.5, z - sr * L * 0.1, L * 0.8, 0.5 + hh, W, rot, hull, dk, true);
        const bw = [x + cr * L * 0.5, hh + 0.1, z + sr * L * 0.5], f0 = [x + cr * L * 0.3 - sr * W / 2, hh, z + sr * L * 0.3 + cr * W / 2], f1 = [x + cr * L * 0.3 + sr * W / 2, hh, z + sr * L * 0.3 - cr * W / 2], kl = [x + cr * L * 0.3, -0.5, z + sr * L * 0.3], ins = [x, 0, z];
        g.triO(f0, f1, bw, dk, [x, -3, z]); g.triO(f0, bw, kl, hull, ins); g.triO(f1, bw, kl, hull, ins);
        if (L > 7.5) box(g, x - cr * L * 0.12, hh, z - sr * L * 0.12, L * 0.42, 0.9 + L * 0.03, W * 0.72, rot, [0.98, 0.98, 0.98], [0.93, 0.93, 0.95], true);
        else if (Rb() < 0.5) box(g, x, hh, z, 0.12, L * 0.9, 0.12, rot, [0.85, 0.85, 0.86], null, true); } }

    /* ---- noč v pristanišču: svetilke po robu pomolov in valobranov (razpored ni iz OSM: vsakih ~30 m), luči na večjih jahtah; ponoči sij
       (out.floodMasts); barva morja po vremenu in uri (out.dyn.ext: jasno modro, v dežju sivo, v mraku in ponoči temnejše) ---- */
    { let nP = 0, nB = 0;
      for (const pr of D.piers) { const pts = []; for (let k = 0; k < pr[1].length; k += 2) pts.push([pr[1][k] / 10, pr[1][k + 1] / 10]); if (pts.length < 3) continue; const y = pr[0] === 1 ? 2.6 : 1.3; let acc = 15;
        for (let e = 0; e < pts.length; e++) { const a = pts[e], b2 = pts[(e + 1) % pts.length], l = Math.hypot(b2[0] - a[0], b2[1] - a[1]); if (l < 0.01) continue; const ux = (b2[0] - a[0]) / l, uz = (b2[1] - a[1]) / l;
          for (acc += l; acc >= 30; acc -= 30) { const f = l - (acc - 30), mx = a[0] + ux * f, mz = a[1] + uz * f, sI = inPoly(pts, mx - uz * 0.8, mz + ux * 0.8) ? 1 : -1, x = mx - uz * 0.8 * sI, z = mz + ux * 0.8 * sI;
            if (!inPoly(pts, x, z) || !inPoly(pts, mx - uz * 1.6 * sI, mz + ux * 1.6 * sI) || dg(x, z) > 520 || clr(x, z) < 2.5 || inBld(x, z, 1)) continue;
            const g = far.get(x, z); cyl(g, x, y, z, 0.08, 3.6, 5, [0.2, 0.22, 0.22]); box(g, x, y + 3.6, z, 0.36, 0.42, 0.36, 0, [0.95, 0.92, 0.75], [0.22, 0.24, 0.22]); tops.push([x, y + 3.9, z]); nP++; } } }
      for (let k = 0, q = 0; k + 3 < D.boats.length; k += 4) { const x = D.boats[k] / 10, z = D.boats[k + 1] / 10, L = D.boats[k + 2] / 10; if (L <= 11 || dg(x, z) > 420 || !inSea(x, z) || q++ % 2) continue; tops.push([x, 2.6 + L * 0.06, z]); nB++; }
      out.mcNight = { piers: nP, boats: nB };
      const prev = out.dyn.ext, SEA = { day: 0x3f8fc4, rain: 0x7f8c8c, dusk: 0x4578a3, night: 0x355a7c }, POOL = { day: 0x55b6da, rain: 0x6f9aa8, dusk: 0x4a8db0, night: 0x1b3d58 }; let was = '';
      out.dyn.ext = (t, car, cam, race) => { if (prev) prev(t, car, cam, race);
        const m = out.dyn.mcSea, Rn = typeof Render !== 'undefined' ? Render : null, A = Rn && Rn.atmos, tod = A && A.tod, k = tod === 'night' ? 'night' : Rn && Rn.raining ? 'rain' : tod === 'dusk' || tod === 'dawn' ? 'dusk' : 'day';
        if (m && k !== was) { was = k; m.color.setHex(SEA[k]); if (out.dyn.mcPool) out.dyn.mcPool.color.setHex(POOL[k]); } }; }

    /* ---- drevje: kartirana drevesa in nasadi v parkih po OSM; palme, listavci, bori ---- */
    const palm = (g, x, y, z, h) => { cyl(g, x, y, z, 0.28, h, 5, [0.52, 0.4, 0.26], null, 0.2); const top = [x, y + h, z];
      for (let q = 0; q < 7; q++) { const a = q / 7 * TAU + R() * 0.5, L = 2.5 + R() * 0.9, c = Math.cos(a), s = Math.sin(a), tip = [x + c * L, y + h - 0.7 - R() * 0.6, z + s * L], l = [x + c * L * 0.5 - s * 0.55, y + h + 0.45, z + s * L * 0.5 + c * 0.55], r = [x + c * L * 0.5 + s * 0.55, y + h + 0.45, z + s * L * 0.5 - c * 0.55], col = q % 2 ? [0.25, 0.5, 0.2] : [0.33, 0.6, 0.24];
        g.tri(top, l, tip, col); g.tri(top, tip, l, col); g.tri(top, tip, r, col); g.tri(top, r, tip, col); } };
    const lamp = (x, z) => { const g = scen.get(x, z), y = gy(x, z); cyl(g, x, y, z, 0.12, 5.2, 6, [0.16, 0.2, 0.18]); box(g, x, y + 5.2, z, 0.5, 0.7, 0.5, 0, [0.95, 0.92, 0.75], [0.2, 0.22, 0.2]); excl.push({ x, z, r: 1.5 }); tops.push([x, y + 5.6, z]); };
    for (let k = 0; k + 2 < D.trees.length; k += 3) { const x = D.trees[k] / 10, z = D.trees[k + 1] / 10, kind = D.trees[k + 2], dd = dg(x, z); if (dd > 430 || clr(x, z) < 1.6 || overTun(x, z, 38) || excluded(x, z) || inBld(x, z, 0)) continue;
      const y = gy(x, z); if (y < 0.7) continue; const near = dd < 75 && inB(x, z, 0);
      if (near) { const g = scen.get(x, z);
        if (kind === 1) palm(g, x, y, z, 6.5 + R() * 3.5);
        else if (kind === 2) { const h = 8 + R() * 4; cyl(g, x, y, z, 0.26, h * 0.7, 5, [0.42, 0.3, 0.22], null, 0.18); ico(g, x, y + h * 0.78, z, 2.6 + R() * 1.4, 0.45, vary([0.16, 0.34, 0.18], R, 0.15), R, 0.25); }
        else { const r = 2.1 + R() * 1.5; cyl(g, x, y, z, 0.24, 2.6, 5, [0.4, 0.3, 0.2]); ico(g, x, y + 2.4 + r * 0.75, z, r, 0.92, vary([0.22, 0.42, 0.18], R, 0.18), R, 0.25); }
        excl.push({ x, z, r: 2 }); }
      else { const g = far.get(x, z), c = kind === 2 ? [0.17, 0.33, 0.19] : kind === 1 ? [0.3, 0.52, 0.24] : [0.23, 0.42, 0.2];
        if (kind === 1) { cyl(g, x, y, z, 0.3, 6, 4, [0.5, 0.4, 0.28], null, 0.2); cone(g, x, y + 5.6, z, 2.4, 1.8, 5, vary(c, R, 0.15), null, R() * TAU); }
        else cone(g, x, y + (kind === 2 ? 3 : 0.4), z, 2.6 + R() * 1.4, kind === 2 ? 5 : 6.5, 5, vary(c, R, 0.18), null, R() * TAU); } }
    for (let k = 0; k + 1 < D.lamps.length; k += 2) { const x = D.lamps[k] / 10, z = D.lamps[k + 1] / 10; if (dg(x, z) < 160 && inB(x, z, 0) && clr(x, z) > 0.8 && !inBld(x, z, 0) && gy(x, z) > 0.7) lamp(x, z); }
    // drobni inventar ulice, samo kartirane točke OSM: 0 stebriček, 1 klop, 2 postajališče, 3 drog zastave, 4 vodnjak, 5 kip na podstavku
    if (D.furn) for (let k = 0; k + 2 < D.furn.length; k += 3) { const x = D.furn[k] / 10, z = D.furn[k + 1] / 10, kind = D.furn[k + 2];
      if (dg(x, z) > 150 || !inB(x, z, 0) || clr(x, z) < 0.8 || overTun(x, z, 38) || inBld(x, z, 0) || gy(x, z) < 0.7) continue;
      const g = scen.get(x, z), y = gy(x, z), n = nearest(x, z), rot = n.i >= 0 ? Math.atan2(T.nz[n.i], T.nx[n.i]) : 0;
      if (kind !== 2 && kind !== 4) excl.push({ x, z, r: 0.9 });
      if (kind === 0) cyl(g, x, y, z, 0.11, 0.9, 5, [0.3, 0.31, 0.33]);
      else if (kind === 1) { box(g, x, y + 0.42, z, 1.7, 0.08, 0.45, rot, [0.5, 0.36, 0.22]); box(g, x, y + 0.2, z, 1.5, 0.4, 0.08, rot, [0.3, 0.3, 0.32]); }
      else if (kind === 2) { box(g, x, y + 2.45, z, 4.2, 0.1, 1.6, rot, [0.62, 0.66, 0.7]); box(g, x, y + 1.2, z, 4.0, 2.4, 0.06, rot, [0.6, 0.72, 0.78]); excl.push({ x, z, r: 2.4 }); }
      else if (kind === 3) cyl(g, x, y, z, 0.07, 8, 5, [0.86, 0.86, 0.88]);
      else if (kind === 4) { cyl(g, x, y, z, 2.2, 0.5, 10, [0.78, 0.75, 0.68], [0.35, 0.62, 0.78]); cyl(g, x, y, z, 0.35, 1.3, 6, [0.78, 0.75, 0.68]); excl.push({ x, z, r: 2.6 }); }
      else { box(g, x, y + 0.6, z, 0.9, 1.2, 0.9, rot, [0.74, 0.72, 0.68]); cyl(g, x, y + 1.2, z, 0.28, 1.6, 5, [0.36, 0.42, 0.38], null, 0.16); } }
    // svetilke tik za ograjo po vsem krogu na 30 m izmenično levo in desno (nad lisami nočne razsvetljave; razpored ni iz OSM), vmes palme; ne v stavbah in ne v predoru
    { const nearLamp = (x, z) => tops.some((q) => Math.hypot(q[0] - x, q[2] - z) < 11);
      for (let k = 0, n = Math.floor(T.len / 30); k < n; k++) { const s = k * 30 + 10; if (s > P.ts0 - 12 && s < P.ts1 + 12) continue;
        const i = T.idx(s), sd = k % 2 ? 1 : -1, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 1.9), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
        if (excluded(x, z) || clr(x, z) < 1.5 || gH(x, z) < 0.8 || inBld(x, z, 0.7) || nearLamp(x, z)) continue; lamp(x, z); }
      for (const side of [-1, 1]) for (let s0 = side > 0 ? 25 : 40, k = 0; s0 < T.len; s0 += 30 + (R() < 0.3 ? 30 : 0), k++) {
        if (s0 > P.ts0 - 20 && s0 < P.ts1 + 20) continue;
        const i = T.idx(s0), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 2.4 + R() * 1.3), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
        if (excluded(x, z) || clr(x, z) < 1.5 || gH(x, z) < 0.8 || inBld(x, z, 0.7)) continue;
        palm(scen.get(x, z), x, gy(x, z), z, 7.5 + R() * 3); excl.push({ x, z, r: 3 }); } }

    /* ---- otok lasnice in oporni zid ob cesti vanjo (kot prej) ---- */
    if (MC_ISLAND) { const { cx, cz, rI } = MC_ISLAND, g = scen.get(cx, cz), y = gH(cx, cz), yr = HYi(MC_ISLAND.i);
      for (let q = 0; q < 24; q++) { const a0 = q / 24 * TAU, a1 = (q + 1) / 24 * TAU, Q = (a, r, yy) => [cx + Math.cos(a) * r, yy, cz + Math.sin(a) * r], c2 = q % 2 ? [0.96, 0.96, 0.96] : [0.86, 0.12, 0.14];
        g.quadO(Q(a0, rI + 0.9, yr + 0.05), Q(a1, rI + 0.9, yr + 0.05), Q(a1, rI, yr + 0.16), Q(a0, rI, yr + 0.16), c2, [cx, yr - 3, cz]); }
      cyl(g, cx, Math.min(y, yr) - 0.5, cz, rI, yr - Math.min(y, yr) + 1.1, 24, [0.8, 0.76, 0.68], [0.32, 0.5, 0.24]);
      for (let q = 0; q < 14; q++) { const a = R() * TAU, r = Math.sqrt(R()) * rI * 0.82; ico(g, cx + Math.cos(a) * r, yr + 1.1, cz + Math.sin(a) * r, 0.7 + R() * 0.7, 0.85, vary([0.2, 0.44, 0.18], R, 0.15), R, 0.3); }
      palm(g, cx + rI * 0.3, yr + 1.1, cz - rI * 0.2, 5.5); palm(g, cx - rI * 0.35, yr + 1.1, cz + rI * 0.3, 4.8);
      const sA = MC_ISLAND.s, sg = MC_ISLAND.sg;
      for (let s1 = sA - 74; s1 < sA - 26; s1 += 2) { const i = T.idx(s1), j = T.idx(s1 + 2), yi = HYi(i), yj = HYi(j), Q = (kk, oo, yy) => [T.px[kk] + T.nx[kk] * oo, yy, T.pz[kk] + T.nz[kk] * oo], col = vary([0.8, 0.74, 0.64], R, 0.05);
        const ob = sg < 0 ? -(T.bl[i] + 0.55) : (T.br[i] + 0.55), obj = sg < 0 ? -(T.bl[j] + 0.55) : (T.br[j] + 0.55), sgn = Math.sign(ob);
        g.quadO(Q(i, ob, yi + 1.0), Q(j, obj, yj + 1.0), Q(j, obj, yi - 9), Q(i, ob, yi - 9), col, Q(i, ob - sgn * 3, yi));
        g.quadO(Q(i, ob, yi + 1.0), Q(j, obj, yj + 1.0), Q(j, obj + sgn * 0.6, yj + 1.0), Q(i, ob + sgn * 0.6, yi + 1.0), [0.86, 0.82, 0.74], Q(i, ob, yi - 3)); } }

    /* ---- dan dirke ob progi (js/world-monaco-dan.js): zapore stranskih ulic, redarji, nadstreški; za ograjo, brez trkov ---- */
    if (World.monaco.dan) out.monacoDan = World.monaco.dan({ scen, CR: ctx.CR, D, excl, excluded, inBld, gy, clr, nearest, ts0: P.ts0, ts1: P.ts1, island: MC_ISLAND });

    /* ---- predor: polne stene z vencem in lučmi (ne zbledijo); strop, pobočje čez cev, portala in stavbe nad cevjo zbledijo, ko je avto v predoru
            (Render: dyn.tunnel); neviden pokrov pod pobočjem meče senco, da cesta v cevi ni osončena ---- */
    { const s0 = P.ts0, s1 = P.ts1, Lw = (k, o, yy) => [T.px[k] + T.nx[k] * o, yy, T.pz[k] + T.nz[k] * o], gc = [0.6, 0.62, 0.52], sc = [0.8, 0.76, 0.68];
      const wal = new GB(), lit = new GB(), glo = new GB(), shd = new GB(), dn = (q) => [q[0], q[1] - 0.5, q[2]];
      const prof = (k) => { const y = HYi(k), oL = -(T.bl[k] + 1.6), oR = T.br[k] + 1.6, a = Lw(k, oL - 34, 0), b = Lw(k, oR + 34, 0); a[1] = gH(a[0], a[2]) + 0.1; b[1] = gH(b[0], b[2]) + 0.1;
        const mid = (o) => { const t = (o - (oL - 34)) / (oR + 34 - (oL - 34)), q = Lw(k, o, 0); q[1] = Math.max(y + 7.2, lerp(a[1], b[1], t)); return q; };
        return { y, oL, oR, top: [a, mid(oL - 17), mid(oL), mid(oR), mid(oR + 17), b] }; };
      let pv = null;
      for (let s = s0; s < s1 + 0.01; s += 2) { const i = T.idx(s), j = T.idx(s + 2), y = HYi(i), yj = HYi(j), last = s + 2 > s1;
        const cu = prof(i);
        if (!last) { const oL = -(T.bl[i] + 0.6), oR = T.br[i] + 0.6, oLj = -(T.bl[j] + 0.6), oRj = T.br[j] + 0.6, nj = prof(j);
          for (const [o, oj, sg, q] of [[oL, oLj, -1, 2], [oR, oRj, 1, 3]]) { const ins = Lw(i, o + sg * 3, y + 3), cp = [0.5, 0.5, 0.49];
            wal.quadO(Lw(i, o, y), Lw(j, oj, yj), Lw(j, oj, yj + 1.1), Lw(i, o, y + 1.1), [0.44, 0.45, 0.46], ins);                 // temen spodnji pas
            wal.quadO(Lw(i, o, y + 1.1), Lw(j, oj, yj + 1.1), Lw(j, oj, yj + 6.4), Lw(i, o, y + 6.4), [0.76, 0.76, 0.73], ins);     // svetla obloga
            wal.quadUp(Lw(i, o, y + 6.4), Lw(j, oj, yj + 6.4), Lw(j, oj + sg, yj + 6.4), Lw(i, o + sg, y + 6.4), [cp, cp, cp, cp]);   // prerez stene (viden, ko pokrov zbledi)
            shd.quadO(Lw(i, o, y + 6.4), Lw(j, oj, yj + 6.4), dn(nj.top[q]), dn(cu.top[q]), gc, ins); }
          tun.quadO(Lw(i, oL, y + 6.4), Lw(j, oLj, yj + 6.4), Lw(j, oRj, yj + 6.4), Lw(i, oR, y + 6.4), [0.55, 0.55, 0.53], Lw(i, 0, y + 9)); }   // strop gleda navzdol
        if (pv) for (let q = 0; q < 5; q++) { tun.quadO(pv.top[q], cu.top[q], cu.top[q + 1], pv.top[q + 1], q === 2 ? [0.5, 0.5, 0.48] : gc, [T.px[i], y - 30, T.pz[i]]);
          shd.quadO(dn(pv.top[q]), dn(cu.top[q]), dn(cu.top[q + 1]), dn(pv.top[q + 1]), gc, [T.px[i], y - 30, T.pz[i]]); }
        if (!pv || last) { const dir = pv ? 1 : -1, ins = Lw(i, 0, y + 3); ins[0] -= Math.cos(T.hd[i]) * dir * 6; ins[2] -= Math.sin(T.hd[i]) * dir * 6;   // portal: čelna stena med pobočjem in odprtino
          for (let q = 0; q < 5; q++) { const a = cu.top[q], b = cu.top[q + 1], ya = q === 2 ? y + 6.4 : Math.min(a[1], gH(a[0], a[2]) - 0.5), yb = q === 2 ? y + 6.4 : Math.min(b[1], gH(b[0], b[2]) - 0.5);
            tun.quadO(a, b, [b[0], q === 1 ? Math.min(yb, y - 0.5) : yb, b[2]], [a[0], q === 3 ? Math.min(ya, y - 0.5) : ya, a[2]], sc, ins); } }
        pv = cu; }
      // luči: svetilna telesa na obeh stenah na 15 m (vsaka druga nad liso nočne razsvetljave, Render: floodlights na 30 m), sij po steni pod njimi
      for (let s = Math.ceil((s0 - 6) / 15) * 15 + 10; s < s1 - 4; s += 15) { const L = [-3, -1, 1, 3].map((u) => T.idx(s + u)), W = [-7, -4, -1, 1, 4, 7].map((u) => T.idx(s + u)), wk = [0, 0.55, 1, 1, 0.55, 0];
        for (const sg of [-1, 1]) { const O = (k, e) => sg * ((sg < 0 ? T.bl[k] : T.br[k]) + 0.6 - e), ins = Lw(L[1], O(L[1], -3), HYi(L[1]) + 3), lc = [1, 0.93, 0.72];
          for (let q = 0; q < 3; q++) { const a = L[q], b = L[q + 1];
            lit.quadO(Lw(a, O(a, 0.14), HYi(a) + 5.25), Lw(b, O(b, 0.14), HYi(b) + 5.25), Lw(b, O(b, 0.14), HYi(b) + 5.6), Lw(a, O(a, 0.14), HYi(a) + 5.6), lc, ins);
            lit.quadO(Lw(a, O(a, 0.14), HYi(a) + 5.25), Lw(b, O(b, 0.14), HYi(b) + 5.25), Lw(b, O(b, 0), HYi(b) + 5.25), Lw(a, O(a, 0), HYi(a) + 5.25), lc, Lw(a, O(a, 0.07), HYi(a) + 6)); }
          for (let q = 0; q < 5; q++) { const a = W[q], b = W[q + 1], ca = [0.5 * wk[q], 0.42 * wk[q], 0.24 * wk[q]], cb = [0.5 * wk[q + 1], 0.42 * wk[q + 1], 0.24 * wk[q + 1]], z0 = [0, 0, 0];
            glo.quadO(Lw(a, O(a, 0.05), HYi(a) + 0.6), Lw(b, O(b, 0.05), HYi(b) + 0.6), Lw(b, O(b, 0.05), HYi(b) + 5.2), Lw(a, O(a, 0.05), HYi(a) + 5.2), z0, ins, null, [z0, z0, cb, ca]);
            glo.quadO(Lw(a, O(a, 0.05), HYi(a) + 5.2), Lw(b, O(b, 0.05), HYi(b) + 5.2), Lw(b, O(b, 0.05), HYi(b) + 6.4), Lw(a, O(a, 0.05), HYi(a) + 6.4), z0, ins, null, [ca, cb, z0, z0]); }
 } }
      const add = (g, mat, cast, recv) => { const m = new THREE.Mesh(g.geometry(), mat); m.castShadow = cast; m.receiveShadow = recv; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); return m; };
      const tm = add(tun, new THREE.MeshLambertMaterial({ vertexColors: true }), true, true);
      add(wal, new THREE.MeshLambertMaterial({ vertexColors: true }), true, true);
      add(lit, new THREE.MeshBasicMaterial({ vertexColors: true }), false, false);
      add(glo, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), false, false);
      add(shd, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), true, false);
      out.dyn.tunnel = { mat: tm.material, s0, s1 }; }
    // nočna razsvetljava (Render: floodlights): sij na glavah teh svetilk namesto drogov igre; v predoru svetijo svetila na stenah
    out.floodMasts = tops; out.floodLook = { col: 0xffd9a6, glow: [1, 0.86, 0.62, 0.55], size: 5 };

    /* ---- mreže ---- */
    const mF = new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }), mV = new THREE.MeshLambertMaterial({ vertexColors: true });
    const grp = new THREE.Group(); root.add(grp);
    facN.addTo(grp, mF, true, true); facF.addTo(grp, mF, false, false); far.addTo(grp, mV, false, true);
    grs.addTo(grp, new THREE.MeshLambertMaterial({ map: tex.grass, vertexColors: true }), false, true);
    pav.addTo(grp, new THREE.MeshLambertMaterial({ map: tex.paving, vertexColors: true }), false, true);
    { const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), Rt = rng(907);   // pločevina s stojnimi šivi (nadstreški)
      g2.fillStyle = '#d9dbdd'; g2.fillRect(0, 0, 64, 64); for (let k = 0; k < 500; k++) { g2.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'; g2.fillRect(Rt() * 64, Rt() * 64, 2 + Rt() * 6, 1); }
      g2.fillStyle = '#9a9da1'; g2.fillRect(0, 0, 3, 64); g2.fillStyle = '#f2f3f4'; g2.fillRect(3, 0, 2, 64); g2.fillStyle = '#9a9da1'; g2.fillRect(32, 0, 3, 64); g2.fillStyle = '#f2f3f4'; g2.fillRect(35, 0, 2, 64);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
      roofC.addTo(grp, new THREE.MeshLambertMaterial({ map: t, vertexColors: true }), false, true); }
    { const c = document.createElement('canvas'); c.width = c.height = 256; const g2 = c.getContext('2d'), Rt = rng(4409);   // ulice (levo: asfalt, robna črta, sredinska prekinjena) in stopnice (desno)
      g2.fillStyle = '#939393'; g2.fillRect(0, 0, 128, 256); g2.fillStyle = '#e4dfd2'; g2.fillRect(128, 0, 128, 256);
      for (let k = 0; k < 5000; k++) { g2.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'; g2.fillRect(Rt() * 256, Rt() * 256, 1 + Rt() * 3, 1 + Rt() * 2); }
      g2.fillStyle = '#e9e9e6'; g2.fillRect(6, 0, 6, 256); g2.fillRect(93, 0, 3, 96);
      for (let r = 0; r < 8; r++) { g2.fillStyle = '#9d978a'; g2.fillRect(128, r * 32, 128, 5); g2.fillStyle = '#f4efe4'; g2.fillRect(128, r * 32 + 5, 128, 2); }
      const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
      const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); m.userData.wet = true; strC.addTo(grp, m, false, true); }
    { const c = document.createElement('canvas'); c.width = c.height = 128; const g2 = c.getContext('2d'), Rt = rng(7717);   // beton obale in pomolov: plošče 4 m s fugo
      g2.fillStyle = '#cfcbc2'; g2.fillRect(0, 0, 128, 128);
      for (let k = 0; k < 2600; k++) { g2.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'; g2.fillRect(Rt() * 128, Rt() * 128, 1 + Rt() * 4, 1 + Rt() * 2); }
      for (let k = 0; k < 14; k++) { g2.fillStyle = 'rgba(90,84,74,0.07)'; g2.fillRect(Rt() * 128, Rt() * 128, 6 + Rt() * 18, 4 + Rt() * 12); }
      g2.fillStyle = '#8f8a80'; g2.fillRect(0, 0, 128, 2); g2.fillRect(0, 0, 2, 128); g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(2, 2, 126, 1); g2.fillRect(2, 2, 1, 126);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.paving.anisotropy; t.colorSpace = tex.paving.colorSpace; out.ownTex.push(t);
      const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); m.userData.wet = true; quay.addTo(grp, m, false, true); }
    if (VB) {   // B: tri pročelja (gladek omet; modrikasto steklo ponoči sveti: out.winMaps) in pritličje z izložbami; ena ploščica = eno okno x eno nadstropje
      const fT = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g2 = c.getContext('2d'), Rt = rng(3301); g2.fillStyle = '#f2f0ea'; g2.fillRect(0, 0, 128, 128);
        for (let q = 0; q < 900; q++) { g2.fillStyle = Rt() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'; g2.fillRect(Rt() * 128, Rt() * 128, 2 + Rt() * 5, 1 + Rt() * 2); }
        draw(g2); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tex.facade.anisotropy; t.colorSpace = tex.facade.colorSpace; out.ownTex.push(t); (out.winMaps = out.winMaps || []).push(t); return new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); };
      const ms = [fT((g) => {   // visoko okno s kamnitim okvirjem in odprtimi polkni
        g.fillStyle = '#e6e0d2'; g.fillRect(40, 22, 48, 86); g.fillStyle = '#6b7f96'; g.fillRect(44, 26, 40, 78); g.fillStyle = '#9fb3c8'; g.fillRect(46, 28, 16, 30); g.fillStyle = '#f4f2ec'; g.fillRect(63, 26, 2, 78); g.fillRect(44, 62, 40, 2);
        g.fillStyle = '#8f9c8a'; g.fillRect(26, 24, 14, 82); g.fillRect(88, 24, 14, 82); g.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 28; y < 104; y += 5) { g.fillRect(28, y, 10, 1); g.fillRect(90, y, 10, 1); }
        g.fillStyle = '#d9d3c4'; g.fillRect(38, 108, 52, 5); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(38, 113, 52, 2); }),
      fT((g) => {   // balkonska vrata, plošča balkona in kovana ograja
        g.fillStyle = '#ece7da'; g.fillRect(36, 14, 56, 92); g.fillStyle = '#62768e'; g.fillRect(40, 18, 48, 88); g.fillStyle = '#9db1c6'; g.fillRect(42, 20, 18, 30); g.fillStyle = '#f4f2ec'; g.fillRect(63, 18, 2, 88);
        g.fillStyle = '#e9e5db'; g.fillRect(18, 104, 92, 6); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(18, 110, 92, 4); g.fillStyle = '#3c3e42'; g.fillRect(18, 74, 92, 2); for (let x = 19; x < 110; x += 6) g.fillRect(x, 76, 1.5, 28); }),
      fT((g) => {   // novejša stavba: široko okno v treh delih, pas plošče med nadstropji
        g.fillStyle = '#e4e0d6'; g.fillRect(8, 26, 112, 74); g.fillStyle = '#5f748c'; g.fillRect(11, 29, 106, 68); g.fillStyle = '#93a9c0'; g.fillRect(14, 32, 30, 26); g.fillStyle = '#e4e0d6'; g.fillRect(46, 29, 2, 68); g.fillRect(82, 29, 2, 68);
        g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, 116, 128, 2); g.fillStyle = '#d8d4ca'; g.fillRect(0, 118, 128, 10); })];
      for (let q = 0; q < 3; q++) { fsN[q].addTo(grp, ms[q], true, true); fsF[q].addTo(grp, ms[q], false, false); }
      gfl.addTo(grp, fT((g) => {   // pritličje: venec, izložba in vrata, kamnit podstavek
        g.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = 24; y < 128; y += 14) g.fillRect(0, y, 128, 1); g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, 128, 8); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, 8, 128, 3);
        g.fillStyle = '#d6d0c2'; g.fillRect(16, 26, 96, 102); g.fillStyle = '#4c6079'; g.fillRect(20, 30, 88, 98); g.fillStyle = '#7f96ae'; g.fillRect(24, 34, 28, 30); g.fillStyle = '#d6d0c2'; g.fillRect(70, 30, 3, 98); g.fillRect(20, 54, 50, 2);
        g.fillStyle = '#a9a396'; g.fillRect(0, 116, 73, 12); g.fillRect(108, 116, 20, 12); }), false, true); }
    if (!poolW.empty) { const m = new THREE.Mesh(poolW.geometry(), out.dyn.mcPool = new THREE.MeshLambertMaterial({ color: 0x55b6da })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); }
    if (!facB.empty) { const m = new THREE.Mesh(facB.geometry(), new THREE.MeshLambertMaterial({ map: tex.facadeBal || tex.facade, vertexColors: true })); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); }
  }

  World.monaco = { H, lc: lcAt, build };
})();
