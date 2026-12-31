/* =========================================================================
   WORLD — Katu-Jaryk (theme 'katu'): its own builder (World.ext.katu), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (LOD, T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, GRASS_GLSL, IChunks, NR_A64, TAU, addShore, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl, gable,
    hex, ico, inPoly, lerp, mergeBands, nrChamfer, ouCutMat, pkGroundMat, polyDist, propFloorTable, rng, roadsideProps, rock,
    shoreBand, sstep, stubExcl, stubGeo, stubProps, stubRails, stubVerge, tuftGeo, tuftWindMat, valueNoise2, vary, vrGritTex, vrStubH,
    vrStubs, waterMat, waterline
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); ktSW = null; });   // (ktSW holds the whole world it is from: not through the other tracks)

  /* ================= KATU-JARYK (theme 'katu') =================
     The descent of the Katu-Yaryk pass (the Altai Republic, Russia) on a clear summer morning: from the larch woods at the edge of the Ulagan plateau
     (~1240 m), past the car park, the kiosks and the viewpoints over the canyon, down the seven hairpins and the steep traverse above the Chulyshman to
     the camps on the valley floor (~680 m). As on the other open roads only a corridor round the road is built: a 5 m height grid in 100 m tiles; near
     the road the road's own height (blended from the nearby samples), farther out the real terrain (def.dem: Copernicus GLO-30 on a 32 m grid) with a
     little noise and the river's bed dug into it (def.river: the Chulyshman's banks, its water falling gently downstream). The land cover (def.lc: ESA
     WorldCover with OpenStreetMap on top) colours the ground and decides where the larch and stone-pine woods, the shrubs, the camps and the bare rock
     are; the OpenStreetMap buildings (def.bld: the kiosks at the top, the yurts and log cabins of the camps below) stand on it, crags line the cliffs
     (def.cliffs). The road is unpaved: crushed grey stone with two wheel tracks; grey concrete parapets where the ground falls
     away and round the outside of the hairpins, the white signal posts elsewhere, the triangle signs of the steep descent and the dangerous bends;
     at the top the pass sign, a larch hung with the white and blue ribbons the Altai people tie at a pass, a cairn. Hot loops in small functions. */
  const KTC = 5, KTT = 20, KTHC = 32;          // terrain cell (m), tile size (cells), road-sample hash cell (m)
  let KT = null;                               // per-build data: sample hash, the terrain, the land cover, the distance to the road, the river, pads, terrain height grid
  const KTN = { i: -1, d: 1e9, dd: 1e9, lat: 0, h: 0, hn: 0, cap: 1e9 };   // ktNear: nearest sample, its distance and lateral offset, distance beyond the barrier, blended and exact road height, the highest the ground may be there
  const KTCOL = [0, 0, 0, 0, 0];               // (ktCol's colour; then how much of it is the open ground's grass, how much stone)
  /* Realizem G (docs/realizem/paket-g.md, docs/proge/katu.md): the plants and the ground as measured. In the band 8-60 m from the road ESA WorldCover has trees on
     1.3 % of the ground and grass on 91 % (def.lc: forest on 6.4 %, from 8 m of the road; the real one starts 35-55 m out). So def.lc's forest stays where it is
     farthest from the road, by 50 m section and side as much of it as measured (KTWC), and comes back whole 60-100 m out; the scattered larches of the open slopes
     are thinned (KTFL, KTFAR); a grove stands where the measurement has trees and def.lc none; the open ground's grass, the stone and the trees' foliage take the hues of
     Sentinel-2 (World.rastje: its strength MOC, the brightness kept). None of it without World.rastje and its measurement (KTR null: the game's own colours and
     woods, to the number). The terrain's heights, the road and the buildings are as they were */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.katu) {
    World.rastje.MERITVE.katu = { podnebje: 'Dfc', lat: 50.90951, lon: 88.209976, delez: { drevesa: 0.013, trava: 0.910, pozidano: 0.003, golo: 0.073, mah: 0.001 },
      barva: { drevesa: 0x505045, trava: 0x5c594f, golo: 0x64605a }, drevesa: ['macesen', 'sibirski bor', 'breza', 'topol', 'vrba', 'karagana', 'brin'] };
  }
  const KTWC = { n: 103, t: [[1, 0, 4.2], [2, 0, 13.2], [3, 0, 8.8], [24, 0, 34.1], [25, 0, 15.3], [40, 0, 12.8], [48, 0, 16.7], [51, 0, 14.1], [52, 0, 1.3], [57, 3.8, 0], [60, 0, 8.6],
    [61, 0, 37.8], [62, 0, 1.1], [69, 1.6, 0], [79, 0.8, 0], [83, 0.9, 0], [89, 1.4, 0]] };   // WorldCover's trees, % of the band's cells in each of the n sections of the line (from its first point): [section, left, right of travel]; the others: none
  const KTPF = 0.9, KTPT = 0.34 * 0.28;        // trees per spot of the woods' lattice: in def.lc's forest, on its shrub slopes (the scattered larches and birches)
  const KTFL = 0.2, KTFAR = 0.34;              // the share of the scattered trees that stays: in the band where the measurement has no trees (WorldCover does not see single trees: ~7 a hectare stay), beyond the band (3.6 % trees there on def.lc's open ground)
  let KTR = null;                              // Realizem G of this build: { tla, golo: hue multipliers; n, sl: the sections and their length; D, K: [left, right] by section } (null: without it)
  const KTRN = { i: -1, d: 1e9, side: 0, D: 0, K: 1 };   // ktRNear, ktRq: the nearest sample, its distance, the side (1: right of travel), there the distance def.lc's forest starts at and the scattered trees' share
  function ktRle(L) {   // a land cover, run-length coded as Vršič's
    const lc = new Uint8Array(L.nx * L.nz), dg = new Int8Array(128); for (let k = 0; k < 64; k++) dg[NR_A64.charCodeAt(k)] = k;
    for (let p = 0, k = 0; k < lc.length;) { const s = dg[L.rle.charCodeAt(p++)]; let n = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = dg[L.rle.charCodeAt(p++)]; n += e; } while (e === 63 && p < L.rle.length); } lc.fill(s >> 3, k, Math.min(lc.length, k + n)); k += n; }
    return lc;
  }
  function ktPrep() {
    const def = T.def, N = T.N, M = 460; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const P = KT = { bx0: x0, bx1: x1, bz0: z0, bz1: z1, pads: [] };
    x0 -= M; x1 += M; z0 -= M; z1 += M; P.x0 = x0; P.z0 = z0;
    // every 2nd road sample (and the last one) in a hash grid
    P.cx0 = Math.floor(x0 / KTHC); P.cz0 = Math.floor(z0 / KTHC); P.ncx = Math.floor(x1 / KTHC) - P.cx0 + 1; P.ncz = Math.floor(z1 / KTHC) - P.cz0 + 1; P.cells = new Array(P.ncx * P.ncz);
    const add = (i) => { const k = (Math.floor(T.pz[i] / KTHC) - P.cz0) * P.ncx + Math.floor(T.px[i] / KTHC) - P.cx0; (P.cells[k] || (P.cells[k] = [])).push(i); };
    for (let i = 0; i < N; i += 2) add(i); if ((N - 1) % 2) add(N - 1);
    // the samples with another leg of the road within 140 m (more than KTLA along it): the hairpin ladder (only there ktGap looks for that other leg)
    P.lad = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const cx = Math.floor(T.px[i] / KTHC) - P.cx0, cz = Math.floor(T.pz[i] / KTHC) - P.cz0;
      scan: for (let b = Math.max(0, cz - 5); b <= Math.min(P.ncz - 1, cz + 5); b++) for (let a = Math.max(0, cx - 5); a <= Math.min(P.ncx - 1, cx + 5); a++) { const L = P.cells[b * P.ncx + a]; if (!L) continue;
        for (let q = 0; q < L.length; q++) { const j = L[q]; if (Math.abs(j - i) * T.ds >= KTLA && Math.hypot(T.px[j] - T.px[i], T.pz[j] - T.pz[i]) < 140) { P.lad[i] = 1; break scan; } } } }
    // the terrain (def.dem, coded as Vršič's: see vrPrep), heights above the start line
    const D = def.dem, TR = D.tr, tb = atob(TR.b64), tr = new Float32Array(TR.nx * TR.nz);
    for (let k = 0; k < tr.length; k++) tr[k] = TR.lo + (tb.charCodeAt(2 * k) * 256 + tb.charCodeAt(2 * k + 1)) * TR.step;
    const rb = atob(D.res), dem = new Float32Array(D.nx * D.nz); let q = 0;
    for (let j = 0; j < D.nz; j++) { const a = D.rows[j][0], n = D.rows[j][1], fj = j / TR.f, tj = Math.min(TR.nz - 2, Math.floor(fj)), v = fj - tj;
      for (let i = 0; i < D.nx; i++) { const fi = i / TR.f, ti = Math.min(TR.nx - 2, Math.floor(fi)), u = fi - ti, k0 = tj * TR.nx + ti;
        let h = (tr[k0] * (1 - u) + tr[k0 + 1] * u) * (1 - v) + (tr[k0 + TR.nx] * (1 - u) + tr[k0 + TR.nx + 1] * u) * v;
        if (i >= a && i < a + n) h += rb.charCodeAt(q++) - 128;
        dem[j * D.nx + i] = h - D.base; } }
    P.dem = dem; P.D = D;
    // land cover (def.lc, run-length coded as Vršič's): 0 steppe and meadow, 1 larch and stone-pine forest, 2 shrubs, 3 camps, 4 rock, scree and cliffs, 5 water
    const L = def.lc, lc = ktRle(L);
    P.lc = lc; P.L = L;
    // distance to the road centre line on a 16 m grid (chamfer transform seeded with the road samples)
    const dc = 16, dnx = Math.ceil((x1 - x0) / dc) + 1, dnz = Math.ceil((z1 - z0) / dc) + 1, dist = new Float32Array(dnx * dnz).fill(1e9);
    for (let i = 0; i < N; i++) { const a = Math.round((T.px[i] - x0) / dc), b = Math.round((T.pz[i] - z0) / dc); dist[b * dnx + a] = 0; }
    nrChamfer(dist, dnx, dnz, dc);
    Object.assign(P, { dc, dnx, dnz, dist });
    P.n1 = valueNoise2(711, 90); P.n2 = valueNoise2(712, 30); P.n3 = valueNoise2(713, 55); P.n4 = valueNoise2(714, 14); P.n5 = valueNoise2(715, 70); P.n6 = valueNoise2(716, 7); P.n7 = valueNoise2(717, 38);
    // the river (def.river: its banks, and its level a + b * (u . (x, z)) above the start line, falling downstream): the signed distance to the banks
    // on an 8 m grid, filled lazily (NaN: not yet), only round the banks
    const RV = def.river || { polys: [] };
    P.riv = RV.polys.map((a) => { const poly = []; let lx0 = 1e9, lx1 = -1e9, lz0 = 1e9, lz1 = -1e9;
      for (let k = 0; k + 1 < a.length; k += 2) { poly.push([a[k], a[k + 1]]); lx0 = Math.min(lx0, a[k]); lx1 = Math.max(lx1, a[k]); lz0 = Math.min(lz0, a[k + 1]); lz1 = Math.max(lz1, a[k + 1]); }
      return { poly, x0: lx0, x1: lx1, z0: lz0, z1: lz1 }; }).filter(r => r.x1 > x0 && r.x0 < x1 && r.z1 > z0 && r.z0 < z1);
    P.rA = RV.a || 0; P.rB = RV.b || 0; P.rU = RV.u || [1, 0];
    const RC = 8; P.rw = { c: RC, nx: Math.ceil((x1 - x0) / RC) + 2, nz: Math.ceil((z1 - z0) / RC) + 2 }; P.rw.e = new Float32Array(P.rw.nx * P.rw.nz).fill(NaN);
    // terrain height grid (filled lazily, NaN = not computed yet) and the distance beyond the nearest barrier at each vertex
    const G = P.G = { x0, z0 }; G.ntx = Math.ceil((x1 - x0) / (KTC * KTT)); G.ntz = Math.ceil((z1 - z0) / (KTC * KTT)); G.nx = G.ntx * KTT + 1; G.nz = G.ntz * KTT + 1;
    G.h = new Float32Array(G.nx * G.nz).fill(NaN); G.dd = new Float32Array(G.nx * G.nz); G.sm = new Uint8Array(G.nx * G.nz); G.on = new Uint8Array(G.ntx * G.ntz);   // (G.sm: the vertex lies under a strip along the road: pushed down, 2: deeper)
  }
  function ktDist(x, z) {   // distance to the road centre line (bilinear on the chamfer grid)
    const P = KT, gx = clamp((x - P.x0) / P.dc, 0, P.dnx - 1.001), gz = clamp((z - P.z0) / P.dc, 0, P.dnz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, W = P.dnx, a = P.dist;
    return (a[j * W + i] * (1 - u) + a[j * W + i + 1] * u) * (1 - v) + (a[(j + 1) * W + i] * (1 - u) + a[(j + 1) * W + i + 1] * u) * v;
  }
  function ktLC(x, z) {   // land cover class at (x, z)
    const L = KT.L, i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell);
    return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? 2 : KT.lc[j * L.nx + i];
  }
  function ktLCf(x, z, c) {   // share of land cover class c around (x, z), bilinear over the cell centres (soft edges for the ground colours)
    const L = KT.L, lc = KT.lc, fx = (x - L.x0) / L.cell - 0.5, fz = (z - L.z0) / L.cell - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const at = (a, b) => (a < 0 || b < 0 || a >= L.nx || b >= L.nz ? 0 : lc[b * L.nx + a] === c ? 1 : 0);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  }
  function ktRNear(x, z) {   // the nearest road sample (of every 2nd: ktPrep's hash) within ~130 m of (x, z): its index, its distance, the side (1: right of travel, 0: left)
    const P = KT, cx = Math.floor(x / KTHC) - P.cx0, cz = Math.floor(z / KTHC) - P.cz0; let bi = -1, bd = 1e18;
    for (let w = 2; w <= 4; w += 2) {   // (every sample within w cells' width is in the window of ±w cells: one found that near is the nearest)
      for (let b = Math.max(0, cz - w); b <= Math.min(P.ncz - 1, cz + w); b++) for (let a = Math.max(0, cx - w); a <= Math.min(P.ncx - 1, cx + w); a++) { const L = P.cells[b * P.ncx + a]; if (!L) continue;
        for (let q = 0; q < L.length; q++) { const i = L[q], dx = x - T.px[i], dz = z - T.pz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } } }
      if (bd <= w * w * KTHC * KTHC) break;
    }
    KTRN.i = bi; KTRN.d = Math.sqrt(bd); KTRN.side = bi >= 0 && (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi] > 0 ? 1 : 0;
    return KTRN;
  }
  function ktRq(x, z) {   // Realizem G at (x, z): KTRN.d from the road; KTRN.D, KTRN.K: the sections' values there (linear along the road between the sections' middles)
    const Q = KTR, N = ktRNear(x, z);
    if (N.i < 0 || N.d > 128) { N.D = 0; N.K = KTFAR; N.d = Math.max(N.d, 128); return N; }
    const f = clamp(N.i * T.ds / Q.sl - 0.5, 0, Q.n - 1.001), q = Math.floor(f), u = f - q, a = Q.D[N.side], b = Q.K[N.side];
    N.D = a[q] + (a[q + 1] - a[q]) * u; N.K = b[q] + (b[q + 1] - b[q]) * u;
    return N;
  }
  function ktKf(x, z) {   // how much of def.lc's forest stays at (x, z): 1 all of it, 0 none (the measurement has no trees there), between them its ragged edge
    if (ktDist(x, z) > 124) return 1;
    const N = ktRq(x, z), d = N.d; if (d >= 100 || N.D < 1) return 1;
    return Math.max(sstep(N.D - 5, N.D + 5, d + (KT.n2(x, z) - 0.5) * 24), sstep(60, 100, d));
  }
  function ktKo(x, z) {   // the scattered trees of the open ground at (x, z): times as many as the game's own
    if (ktDist(x, z) > 124) return KTFAR;
    const N = ktRq(x, z);
    return lerp(N.K, KTFAR, sstep(60, 100, N.d));
  }
  function ktWood(x, z) {   // how close the larch wood stands at (x, z), 0.3-1 (docs/realizem.md: it was equally dense everywhere): from the data only. Thinner
    // at the wood's edges (the share of WorldCover's tree cells within ~40 m; the open, park-like larch wood of the Altai thins out towards the steppe),
    // closer on the shady, north-facing slopes and thinner on the sunny southern ones and on the steep ones (the Copernicus terrain's fall line)
    let n = 0; for (let k = 0; k < 8; k++) { const a = k * 0.785398; n += ktLCf(x + 40 * Math.cos(a), z + 40 * Math.sin(a), 1); }
    const gx = (ktDem(x + 24, z) - ktDem(x - 24, z)) / 48, gz = (ktDem(x, z + 24) - ktDem(x, z - 24)) / 48, g = Math.hypot(gx, gz);
    const north = g > 0.05 ? gz / g * Math.min(1, g / 0.3) : 0;   // (+1 the ground rises southwards: the slope faces north, in shade)
    return clamp((0.35 + 0.65 * n / 8) * (0.8 + 0.25 * north) * (g > 0.7 ? 0.75 : 1), 0.3, 1);
  }
  function ktDem(x, z) {   // the real terrain (bilinear on the 32 m grid)
    const P = KT, D = P.D, gx = clamp((x - D.x0) / D.cell, 0, D.nx - 1.001), gz = clamp((z - D.z0) / D.cell, 0, D.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, W = D.nx, a = P.dem;
    return (a[j * W + i] * (1 - u) + a[j * W + i + 1] * u) * (1 - v) + (a[(j + 1) * W + i] * (1 - u) + a[(j + 1) * W + i + 1] * u) * v;
  }
  function ktNear(x, z) {   // Shepard blend of the road heights around (x, z): weights fall with the distance beyond each sample's barrier, so the legs of a hairpin blend smoothly
    // and the cap there: never above a road inside its barriers, only a gentle rise right behind them (the lowest over the samples near: continuous)
    const P = KT, cx = Math.floor(x / KTHC) - P.cx0, cz = Math.floor(z / KTHC) - P.cz0, ds = T.ds;
    let ws = 0, hs = 0, bd = 1e9, bi = -1, bl = 0, ba = 0, bdd = 1e9, cap = 1e9;
    for (let b = Math.max(0, cz - 2); b <= Math.min(P.ncz - 1, cz + 2); b++) for (let a = Math.max(0, cx - 2); a <= Math.min(P.ncx - 1, cx + 2); a++) {
      const L = P.cells[b * P.ncx + a]; if (!L) continue;
      for (let q = 0; q < L.length; q++) {
        const i = L[q], dx = x - T.px[i], dz = z - T.pz[i], al = dx * T.tx[i] + dz * T.tz[i], lat = dx * T.nx[i] + dz * T.nz[i], ex = Math.max(0, Math.abs(al) - ds), d = Math.sqrt(lat * lat + ex * ex);
        if (d >= 64) continue;
        const dd = Math.max(0, d - (lat > 0 ? T.br[i] : T.bl[i])), k = 1 / (dd + 1.5), wq = k * k * k * k * (d < 48 ? 1 : sstep(64, 48, d));
        ws += wq; hs += wq * T.hy[i];
        if (dd < 4.5) cap = Math.min(cap, T.hy[i] - 0.3 + 0.12 * dd * dd + 200 * sstep(3, 4.5, dd));
        if (d < bd) { bd = d; bi = i; bl = lat; ba = al; }
        if (dd < bdd) bdd = dd;
      }
    }
    KTN.i = bi; KTN.d = bd; KTN.dd = bdd; KTN.lat = bl; KTN.cap = cap;
    if (bi < 0) return KTN;
    KTN.h = hs / ws;
    const f = clamp(bi + ba / ds, 0, T.N - 1), i0 = Math.min(T.N - 2, Math.floor(f)); KTN.hn = T.hy[i0] + (T.hy[i0 + 1] - T.hy[i0]) * (f - i0);   // road height across from the point
    return KTN;
  }
  function ktGap(i, side) {   // the hairpin ladder: from this barrier line to another leg's across, on this side of sample i (more than KTLA along the road; 1e9: none within 130 m)
    const P = KT; if (!P.lad[i]) return 1e9;
    const ds = T.ds, bar = side > 0 ? T.br[i] : T.bl[i], x = T.px[i] + T.nx[i] * side * (bar + 2.2), z = T.pz[i] + T.nz[i] * side * (bar + 2.2), cx = Math.floor(x / KTHC) - P.cx0, cz = Math.floor(z / KTHC) - P.cz0;
    let bj = -1, bjd = 1e9, bjl = 0;
    for (let b = Math.max(0, cz - 5); b <= Math.min(P.ncz - 1, cz + 5); b++) for (let a = Math.max(0, cx - 5); a <= Math.min(P.ncx - 1, cx + 5); a++) {
      const L = P.cells[b * P.ncx + a]; if (!L) continue;
      for (let q = 0; q < L.length; q++) {
        const j = L[q]; if (Math.abs(j - i) * ds < KTLA || ((T.px[j] - T.px[i]) * T.nx[i] + (T.pz[j] - T.pz[i]) * T.nz[i]) * side <= 0) continue;   // (on this side)
        const dx = x - T.px[j], dz = z - T.pz[j], al = dx * T.tx[j] + dz * T.tz[j], lat = dx * T.nx[j] + dz * T.nz[j];
        if (Math.abs(al) > Math.max(2 * ds, 0.6 * Math.abs(lat))) continue;   // (across from the point: not the same leg farther along it)
        const d = Math.hypot(lat, Math.max(0, Math.abs(al) - ds)); if (d < bjd) { bjd = d; bj = j; bjl = lat; }
      }
    }
    KTGAP.h = bj >= 0 ? T.hy[bj] : 0;   // (that leg's road height)
    return bj < 0 || bjd > 130 ? 1e9 : 2.2 + Math.max(0, bjd - (bjl > 0 ? T.br[bj] : T.bl[bj]));
  }
  const KTGAP = { h: 0 };
  // the new look on Katu-Jaryk's own materials: the crowns sway in the wind (instanced unit trees, height 1: the higher up the more, each tree in its own
  // rhythm; as main's swayMat), and the grass of the terrain gets its patches, lighter, darker and drier, tens of metres across (as main's grassLook, where
  // the vertex colour is grass: yellow to green, not the rock, the scree or the snow)
  function ktSway(m, W) {
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { if (base) base(sh, r); sh.uniforms.uWind = W;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.071 + instanceMatrix[3].z * 0.053;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.035;\ntransformed.x += wK * sin(uWind * 1.15 + wPh);\ntransformed.z += wK * 0.65 * sin(uWind * 0.87 + wPh * 1.6);'); };
    m.customProgramCacheKey = () => key + 'ktSway';
    return m;
  }
  function ktFoamMat(tex) {   // the rapids' white water: foam streaks drifting downstream (the water texture's scrolling offset as the clock, as Pikes Peak's creek), the patch's
    // mask in its vertex colour (opaque in the middle, fading to the edges); uv: across 0..1, along in metres
    const m = new THREE.MeshLambertMaterial({ map: tex.water, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vFo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        'float ktT = uvTransform[ 2 ].x;\nvFo = vec4( uv.x * 0.45 + 0.1 * sin( uv.y * 0.7 ), uv.y / 3.2 - ktT * 50.0, uv.x * 0.7 + 0.3, uv.y / 1.9 - ktT * 95.0 );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vFo;').replace('#include <map_fragment>', 'vec4 fA = texture2D( map, vFo.xy ), fB = texture2D( map, vFo.zw );')
        .replace('#include <color_fragment>', 'float fo = max( smoothstep( 0.26, 0.4, fA.r ), smoothstep( 0.26, 0.4, fB.r ) );\ndiffuseColor.rgb = vec3( 0.94, 0.96, 0.96 );\ndiffuseColor.a = vColor.r * clamp( 0.25 + 0.8 * fo, 0.0, 1.0 );');
    };
    m.customProgramCacheKey = () => 'ktFoam';
    return m;
  }
  let ktRdT = null, ktVp = null, ktEdge = null;   // (the gravel's pictures; the verge's cross-sections and the colours of the road's edge, only while the world is built)
  function ktRoadTex() {   // the pass's own gravel (7 m a tile, periodic): crushed grey stone trodden into dust, nearly grey as the bare ground by the road on the satellite
    // (Sentinel-2: 100 : 96 : 90; OpenStreetMap: surface=unpaved / gravel, smoothness=bad): pale dusty patches, darker worn ones, angular stones of
    // three sizes (mostly grey, some slate-dark, a few brown) with their shadows; the bump map of the same stones
    if (ktRdT) return ktRdT;
    const S = LOD.tier ? 512 : 256, E = S / 256, can = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, cm = can(), cb = can(), x = cm.getContext('2d'), xb = cb.getContext('2d');
    const r = rng(731), pn = (P, seed) => { const q = rng(seed), gr = new Float32Array(P * P); for (let k = 0; k < gr.length; k++) gr[k] = q();   // value noise with P cells across the tile
      return (i, j) => { const u = i * P / S, v = j * P / S, a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, I = (m, n) => gr[(n % P) * P + (m % P)], su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
        return lerp(lerp(I(a, b), I(a + 1, b), su), lerp(I(a, b + 1), I(a + 1, b + 1), su), sv); }; };
    const n1 = pn(5, 732), n2 = pn(17, 733), n3 = pn(64, 734), nd = pn(9, 735), img = x.createImageData(S, S), ib = xb.createImageData(S, S), d = img.data, db = ib.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const g = n3(i, j), k = 0.8 + n1(i, j) * 0.05 + n2(i, j) * 0.11 + g * 0.16 + (r() - 0.5) * 0.14, u = sstep(0.5, 0.85, nd(i, j)) * 0.28, o = (j * S + i) * 4;   // (u: dust)
      d[o] = clamp(lerp(148, 170, u) * k, 0, 255); d[o + 1] = clamp(lerp(142, 162, u) * k, 0, 255); d[o + 2] = clamp(lerp(132, 148, u) * k, 0, 255); d[o + 3] = 255;
      db[o] = db[o + 1] = db[o + 2] = clamp(112 + g * 40 * (1 - u) + (r() - 0.5) * 44 * (1 - u), 0, 255); db[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); xb.putImageData(ib, 0, 0);
    const stones = (n, r0, r1, sh) => { for (let k = 0; k < n; k++) {
      const px = r() * S, py = r() * S, rr = (r0 + r() * r() * (r1 - r0)) * E, t = r(), m = rr < 1.2 * E ? 4 : 6, sq = 0.65 + r() * 0.3, a0 = r() * TAU, v = r();
      const c = t < 0.74 ? [132 + v * 62, 129 + v * 60, 124 + v * 56] : t < 0.9 ? [84 + v * 26, 85 + v * 25, 86 + v * 24] : [138 + v * 28, 127 + v * 26, 113 + v * 24], f = 'rgb(' + c.map(q => q | 0).join(',') + ')';
      const pt = []; for (let q = 0; q < m; q++) { const a = a0 + (q + (r() - 0.5) * 0.7) / m * TAU, R = rr * (0.75 + r() * 0.45); pt.push([Math.cos(a) * R, Math.sin(a) * R * sq]); }
      const poly = (g, fs, cx, cy, e) => { g.fillStyle = fs; g.beginPath(); pt.forEach((p, q) => (q ? g.lineTo(cx + p[0] * e, cy + p[1] * e) : g.moveTo(cx + p[0] * e, cy + p[1] * e))); g.closePath(); g.fill(); };
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const cx = px + ox, cy = py + oy; if (cx < -8 || cx > S + 8 || cy < -8 || cy > S + 8) continue;   // (wrap copies: no seam)
        poly(x, 'rgba(34,30,26,' + sh + ')', cx + rr * 0.4, cy + rr * 0.45, 1.05); poly(x, f, cx, cy, 1);
        if (rr > 1.3 * E) poly(x, 'rgba(255,253,246,0.22)', cx - rr * 0.22, cy - rr * 0.22, 0.5);
        poly(xb, 'rgba(240,240,240,0.85)', cx, cy, 1); } } };
    if (E > 1) stones(3000, 0.3, 0.7, 0.3); stones(2100, 0.5, 1.4, 0.38); stones(460, 1.2, 2.6, 0.5); stones(26, 2.4, 3.8, 0.55);
    const mk = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    return (ktRdT = { map: mk(cm), bump: mk(cb) }), ktRdT.bump.anisotropy = 1, ktRdT;
  }
  let ktDtT = null, ktBL = 6;   // (ktBL: the length of one cast of the parapet, m)
  function ktDetTex() {   // the near detail of three materials in one picture (periodic, each about a mean of 0.5): red the rock's height (4 m a tile: broken faces of half a metre and of 15 cm, each
    // tilted its own way, cracks between them, grain), green the steppe grass from above (4 m: bunches of dry blades, lit from one side, their shade beside them), blue the bare concrete (2 m: pores, grit, clouds)
    if (ktDtT) return ktDtT;
    const S = LOD.tier ? 512 : 256, can = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, cm = can(), x = cm.getContext('2d', { willReadFrequently: true }), r = rng(811), rock = new Float32Array(S * S), con = new Float32Array(S * S);
    const vor = (P, amp, tilt, crack) => { const X = [], Y = [], H = [], A = [], B = []; for (let k = 0; k < P * P; k++) { X.push(r()); Y.push(r()); H.push(r() - 0.5); A.push(r() - 0.5); B.push(r() - 0.5); }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i * P / S, v = j * P / S, a = Math.floor(u), b = Math.floor(v); let f1 = 9, f2 = 9, n = 0, dx = 0, dy = 0;
        for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const k = ((b + q + P) % P) * P + (a + p + P) % P, ex = u - a - p - X[k], ey = v - b - q - Y[k], d = ex * ex + ey * ey; if (d < f1) { f2 = f1; f1 = d; n = k; dx = ex; dy = ey; } else if (d < f2) f2 = d; }
        const e = Math.sqrt(f2) - Math.sqrt(f1); rock[j * S + i] += amp * (H[n] + (A[n] * dx + B[n] * dy) * tilt) - crack * Math.max(0, 1 - e / 0.09); } };
    vor(8, 0.3, 2.2, 0.12); vor(26, 0.2, 2.2, 0.07);
    const pn = (P) => { const gr = new Float32Array(P * P); for (let k = 0; k < gr.length; k++) gr[k] = r();
      return (i, j) => { const u = i * P / S, v = j * P / S, a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, I = (m, n) => gr[(n % P) * P + (m % P)], su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
        return lerp(lerp(I(a, b), I(a + 1, b), su), lerp(I(a, b + 1), I(a + 1, b + 1), su), sv); }; };
    const g1 = pn(64), g2 = pn(4), g3 = pn(13), g4 = pn(90);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = j * S + i; rock[o] += (g1(i, j) - 0.5) * 0.16 + (r() - 0.5) * 0.08; con[o] = (g2(i, j) - 0.5) * 0.3 + (g3(i, j) - 0.5) * 0.26 + (g4(i, j) - 0.5) * 0.14 + (r() - 0.5) * 0.12; }
    for (let k = 0; k < 420; k++) { const i = r() * S | 0, j = r() * S | 0, n = r() < 0.2 ? 2 : 1; for (let q = 0; q < n; q++) for (let p = 0; p < n; p++) con[((j + q) % S) * S + (i + p) % S] -= 0.34; }   // (the pores)
    x.fillStyle = 'rgb(118,118,118)'; x.fillRect(0, 0, S, S); x.lineCap = 'round';
    const M = S / 4, off = [-S, 0, S];
    for (let k = 0; k < 620; k++) { const px = r() * S, py = r() * S, R = (0.07 + r() * r() * 0.15) * M, l = r(), bl = []; for (let q = 0; q < 15; q++) { const a = r() * TAU, e = R * (0.55 + r() * 0.6); bl.push([Math.cos(a) * e, Math.sin(a) * e, Math.cos(a) * 0.55 - Math.sin(a) * 0.6, r()]); }
      for (const ox of off) for (const oy of off) { const cx = px + ox, cy = py + oy; if (cx < -M / 2 || cx > S + M / 2 || cy < -M / 2 || cy > S + M / 2) continue;
        x.fillStyle = 'rgba(38,38,38,0.42)'; x.beginPath(); x.arc(cx - R * 0.35, cy + R * 0.4, R * 0.85, 0, TAU); x.fill();   // (the shade beside the bunch)
        x.lineWidth = Math.max(1, M * 0.011); for (const [ax, ay, li, v] of bl) { const c = 128 + l * 34 + li * 62 + (v - 0.5) * 46 | 0; x.strokeStyle = `rgb(${c},${c},${c})`; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + ax, cy + ay); x.stroke(); } } }
    const img = x.getImageData(0, 0, S, S), d = img.data; let mr = 0, mg = 0, mc = 0; for (let o = 0; o < S * S; o++) { mr += rock[o]; mg += d[o * 4 + 1]; mc += con[o]; } mr /= S * S; mg /= S * S; mc /= S * S;
    for (let o = 0; o < S * S; o++) { d[o * 4] = clamp(128 + (rock[o] - mr) * 255, 0, 255); d[o * 4 + 1] = clamp(128 + d[o * 4 + 1] - mg, 0, 255); d[o * 4 + 2] = clamp(128 + (con[o] - mc) * 255, 0, 255); d[o * 4 + 3] = 255; }
    x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cm); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapNearestFilter;   // (no anisotropy: up to six samples a pixel)
    return (ktDtT = t);
  }
  let ktNzT = null;
  function ktNzTex() {   // the ground's patches as a picture (64 x 64 cells of smooth noise, periodic; three independent ones, red with a finer one in it): one reading in place of several noises worked out at every pixel
    if (ktNzT || typeof document === 'undefined') return ktNzT;
    const S = 512, c = document.createElement('canvas'), r = rng(823), N = (n) => { const a = new Float32Array(n * n); for (let k = 0; k < a.length; k++) a[k] = r(); return (x, y) => { const u = x * n / S, v = y * n / S, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, p = f * f * (3 - 2 * f), q = g * g * (3 - 2 * g), i1 = (i + 1) % n, j1 = (j + 1) % n; return lerp(lerp(a[j * n + i], a[j * n + i1], p), lerp(a[j1 * n + i], a[j1 * n + i1], p), q); }; };
    c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), a = N(64), a2 = N(224), b = N(64), d = N(64);
    for (let k = 0; k < S * S; k++) { const i = k % S, j = (k / S) | 0; im.data[4 * k] = 255 * (a(i, j) * 0.6 + a2(i, j) * 0.4); im.data[4 * k + 1] = 255 * b(i, j); im.data[4 * k + 2] = 255 * d(i, j); im.data[4 * k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapNearestFilter; return (ktNzT = t);
  }
  function ktBetonLook(m) {   // the parapets' bare concrete (uv: x the casts along the road, a whole number at each joint; y the height over the road, over 0.7 the top's width): joints, the boards' marks, runs of damp from the top edge, worn corners, the road's dust at the foot
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { if (base) base(sh, r); sh.uniforms.uDt = { value: ktDetTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBu; varying float vGd;').replace('#include <project_vertex>', '#include <project_vertex>\nvBu = uv; vGd = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vBu; varying float vGd; uniform sampler2D uDt;').replace('#include <color_fragment>', '#include <color_fragment>\n' + [
        '{ float u = vBu.x * KTL, v = vBu.y, nr = 1.0 - smoothstep(60.0, 150.0, vGd), up = step(0.701, v), a = texture2D(uDt, vec2(u, v) * 0.5).b - 0.5, b = texture2D(uDt, vec2(u * 0.13 + 0.37, v * 0.21)).b - 0.5;',
        '  float ru = smoothstep(0.03, 0.2, texture2D(uDt, vec2(u * 0.21 + 0.11, v * 0.018 + 0.4)).b - 0.5) * (1.0 - up) * smoothstep(-0.1, 0.7, v);',   // (the damp's runs)
        '  float j = abs(fract(vBu.x + 0.5) - 0.5) * KTL, wd = 0.022 + vGd * 0.0011, jo = (1.0 - smoothstep(wd * 0.5, wd, j)) * min(1.0, 0.03 / wd * 1.6);',
        '  float bo = (1.0 - up) * (1.0 - smoothstep(0.006, 0.02, abs(fract(v * 4.3 + 0.1) - 0.5) / 4.3)) * nr, wn = smoothstep(0.075, 0.0, abs(v - 0.7) + a * 0.12);',
        '  diffuseColor.rgb *= (1.0 + a * 0.5 + b * 0.42) * (1.0 - 0.26 * ru) * (1.0 - 0.62 * jo) * (1.0 - 0.14 * bo) * (1.0 + 0.16 * wn);',
        '  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.9, 0.82, 0.7), smoothstep(0.26, 0.0, v + b * 0.3)); }'].join('\n').replace(/KTL/g, ktBL.toFixed(2))); };
    m.customProgramCacheKey = () => key + 'ktBeton';
    return m;
  }
  function ktRoadLook(m, lo, wt) {   // (wt: how much the rain darkens the open ground, as ktGrassLook's) the gravel up close: its patches do not repeat with the picture, and its edge breaks up into the verge (vertex colours: grey gravel to olive verge) in patches of half a metre, not along a line
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { if (base) base(sh, r); ktSen(sh); sh.uniforms.uStr = { value: 0 }; sh.uniforms.uSd = { value: new THREE.Vector2(1, 0) }; sh.uniforms.uDt = { value: ktDetTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 nag; varying vec2 vGw; varying float vGd;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(objectNormal + vec3(nag.x, 0.0, nag.y));').replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.0)).xz; vGd = -mvPosition.z;');
      sh.uniforms.uSe = KTSE; sh.uniforms.uWt = wt || { value: 1 }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDt; uniform float uSe; uniform float uWt;\n' + GRASS_GLSL).replace('#include <color_fragment>', [
        '{ float nr = 1.0 - ' + (lo ? 'smoothstep(22.0, 50.0, vGd)' : 'smoothstep(35.0, 80.0, vGd / ' + KTDZ() + ')') + ', a = 0.5, a2 = 0.5, d0 = 0.5, b = 0.5, L = max(vColor.g, 0.01);',
        '  float q = (vColor.g - vColor.b) / L * 8.0 - 0.2, e = clamp(q, 0.0, 1.0), sh = smoothstep(0.05, 0.5, e), us = clamp(-q / 1.4, 0.0, 1.0), vk = smoothstep(0.3, 1.0, e) * 0.6; if ((e > 0.0 || us > 0.0) && (uSe < 1.5 || sh < 1.0 || !(' + KTSNG + '))) b = gNoise(vGw * 1.1 + 7.3);',   // (not under fresh snow on the verge proper: there it is not seen)
        '  if (uSe > 1.5 && sh >= 1.0) e = 1.0; else if (e > 0.0) { float c = 0.5; if (nr > 0.0) c = mix(0.5, gNoise(vGw * 4.7 + 41.7), nr); e = smoothstep(0.38, 0.72, e + (gNoise(vGw * 0.42 + 17.0) * 0.4 + b * 0.4 + c * 0.2 - 0.5) * 1.9 * smoothstep(0.0, 0.3, e) * (1.0 - 0.85 * smoothstep(1.0, 1.9, q))); }',   // (how much of it is verge: tongues of grass and of gravel, a metre or two long; in winter the verge proper is all snow whatever they say, the line with uSe > 1.5 below)
        '  bool ktSuho = ' + KTLT('dot(directionalLights[0].color, vec3(0.333)) >= 0.75', 'true') + ';',   // (the cheaper shadows in rain: no patches of dry dust on the wet gravel)
        '  if (e < 1.0 && sh < 1.0 && us < 1.0) { a = mix(gNoise(vec2(vUv.x * 5.6, vUv.y * 0.85)), 0.5, sh); if (uSe > 1.5 || ktSuho) d0 = mix(gNoise(vec2(vUv.x * 2.4 + 9.0, vUv.y * 0.4 + 3.0)), 0.5, sh); if (nr > 0.0 && uSe < 1.5) a2 = mix(gNoise(vec2(vUv.x * 19.0 + 3.0, vUv.y * 1.3)), 0.5, sh); }',   // (a: streaks along the road, as the wheels and the water leave them; none on the shoulder: its picture lies another way round)
        '  a = mix(a, b, us); a2 = mix(a2, 0.5, us); d0 = mix(d0, 0.3 + b * 0.4, us);',   // (nor in a side road's mouth, ustje below: there the two roads' ways cross and the gravel is spread evenly)
        '  vec3 gv = vec3(1.02, 1.0, 0.975) * L * (0.88 + 0.1 * a + 0.1 * d0 + (a2 - 0.5) * 0.12 * nr), ve = gv; if (e > 0.0) { float t = nr > 0.0 && uSe < 1.5 ? (texture2D(uDt, vGw * 0.25).g - 0.5) * nr : 0.0; float gz = clamp((vColor.r / L - 1.04) * 10.0, 0.0, 1.0); ve = mix(mix(vec3(1.1, 1.06, 0.93) * L, vec3(min(vColor.r, L * 1.05), vColor.gb), vk), vec3(1.035, 1.0, 0.945) * L, gz) * (0.93 + t * 1.15); }',
        '  gv = mix(gv, vec3(1.07, 1.04, 0.985) * L, smoothstep(0.6, 0.9, d0) * 0.2);',   // (dust)
        '  gv *= 1.0 - max(L - 0.98, 0.0) * 0.8 / L;',   // (the sunny sides of the ruts, which the gravel's relief, js/makadam-relief.js, draws up to 1.5 times as light: dry gravel in the sun, not burnt out to white; without the relief no gravel here is over 1.13)
        '  gv *= vec3(1.0) + max(0.93 - L, 0.0) * vec3(0.98, 0.93, 0.84) / L;',   // (and their shaded sides, which it draws down to half: dust and the light sky keep them grey-brown, not black)
        '  if (uSe > 1.5) { gv = vec3(0.925, 0.918, 0.915) * mix(L, 0.95, 0.62) * (0.8 + 0.22 * a) * mix(vec3(1.0), vec3(0.93, 0.9, 0.85), smoothstep(0.55, 0.8, d0) * 0.7); ve = mix(vec3(0.97, 0.975, 0.98), vec3(0.93, 0.9, 0.84), smoothstep(0.45, 0.8, b) * 0.6) * mix(L, 1.0, 0.8); e = max(e, smoothstep(0.2, 0.8, sh * 1.25 + (b - 0.5) * 0.9)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * mapTexelToLinear(KTMEAN).rgb, e * 0.45);',
        '    if (' + KTSNG + ') { gv = mix(gv * 1.12, vec3(1.4, 1.43, 1.47), 0.14 * smoothstep(0.3, 0.8, d0)); ve = mix(ve, vec3(1.62, 1.66, 1.72), 0.85); ktSv = smoothstep(0.6, 1.0, e); } }',   // (winter: snow packed by the wheels, grit in it in streaks along the road; the shoulders and the verges, where nobody drives, under smooth snow, white as the ground beside them)
        '  else if (uSe > 0.5) ve = mix(vec3(dot(ve, vec3(0.3, 0.59, 0.11))), vec3(max(ve.r, ve.g), ve.g, ve.b * 1.05), 0.8);',   // (autumn: the verges' grass dry)
        '  diffuseColor.rgb *= mix(gv, ve, e) / max(vColor.rgb, vec3(0.01));',
        // (rain: the grown shoulder gets wet as the open ground beside it, not as the gravel, which js/render.js, setWet, darkens nearly twice as much (0.64, the ground 0.8): else a hard dark line stands along the whole road where the two meet. ktRb: how much of that ground is here, in the verge's own ragged tongues, all of it by the outer edge; the gravel, the ruts and the puddles stay)
        '  if (uWt < 1.0 && uSe < 1.5 && q > 0.0) { ktRb = max(e * sh, smoothstep(0.5, 1.3, q)); diffuseColor.rgb *= mix(1.0, uWt / (1.0 - 1.8 * (1.0 - uWt)), ktRb); ktRb *= min(1.0, (1.0 - uWt) * 10.0); } }', '#include <color_fragment>'].join('\n')).replace('#include <map_fragment>', KTLT('{ vec2 s = vec2(textureSize(map, 0)), a = dFdx(vUv) * s, b = dFdy(vUv) * s; diffuseColor *= mapTexelToLinear(textureLod(map, vUv, floor(0.5 + 0.25 * log2(max(max(dot(a, a), dot(b, b)) * abs(a.x * b.y - a.y * b.x), 1e-9))))); }', '#include <map_fragment>').replace('SHADOWMAP_TYPE_BASIC', 'KTL3')).replace('void main()', '#if __VERSION__ >= 300\n#define KTMEAN textureLod(map, vUv, 7.0)\n#ifdef SHADOWMAP_TYPE_BASIC\n#define KTL3\n#endif\n#else\n#define KTMEAN texture2D(map, vUv, 6.0)\n#endif\nvoid main()').replace('#include <envmap_fragment>', 'if (uSe < 1.5) {\n#include <envmap_fragment>\n}'); };   // (envmap_fragment: js/render-cesta.js lays its puddles right before it, so they stand in the braces: under the packed snow, where they are switched off, they are not worked out either) (the cheaper shadows: the road's picture read once, as the ground's in ktGrit) (the shared line stays, and multiplies by the vertex colour itself: the game's own gravel, js/world-cesta.js, hangs on it)
    m.customProgramCacheKey = () => key + 'ktRoad' + (lo ? 'L' : '') + ktKey();
    // the game's own gravel (js/world-cesta.js) is laid on this material later, over the whole mesh; here the mesh reaches far past the road, over the shoulders and the verges, where every one of its
    // terms is multiplied by nothing (vCgE.z = 0): there only the colour of its puddles' mud is worked out. The picture is the same. And ktSv: fresh snow on the verges lies smooth, the relief of the wet road (js/render-cesta.js) is not under it
    let f = m.onBeforeCompile;
    Object.defineProperty(m, 'onBeforeCompile', { configurable: true, enumerable: true, get: () => f, set: (v) => { f = (sh, r) => { v.call(m, sh, r); if (sh.fragmentShader.indexOf('float ktSv') < 0) sh.fragmentShader = sh.fragmentShader.replace('void main()', 'float ktSv = 0.0, ktRb = 0.0;\nvoid main()').replace('specularStrength = 1.0;', 'specularStrength = 1.0 - ktRb;');
      // (js/render-cesta.js greys the game's shared orange gravel picture; Katu's own picture is grey-brown already, and the shared tone made its road blue-grey: here the warm, sandy tone it had. Not under the winter's snow, where that tone is 1)
      sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb *= uCqT.rgb *', 'diffuseColor.rgb *= ( uSe > 1.5 ? uCqT.rgb : vec3( 1.06, 1.05, 1.045 ) ) *');
      sh.fragmentShader = sh.fragmentShader.replace(/vec4 cqA = (texture2D\([^;]*?\)), cqB/, 'vec4 cqA = ktSv < 1.0 ? mix($1, vec4(0.5), ktSv) : vec4(0.5), cqB').replace(/vec4 ceNz = (texture2D\([^;]*\));/, 'vec4 ceNz = ktSv < 1.0 ? mix($1, vec4(0.5), ktSv) : vec4(0.5);').replace(/\n\{(\s*float cgOn = smoothstep\( 0\.0, 0\.03, vCgE\.z \))/, '\nif (vCgE.z <= 0.0) { vec3 w = vec3(0.3, 0.59, 0.11); ceNeb = smoothstep(0.2, 0.4, 1.1 * smoothstep(0.55, 0.95, vCgE.w)); ceBla = diffuseColor.rgb * (uCgK.y * dot(diffuse * vColor.rgb * uCgA, w) / max(dot(diffuseColor.rgb, w), 0.03)) * (0.46 + 0.24 * ceNeb); } else {$1');
      // (the same picture: the wet road's light only where there is water, the second noise of the puddles only where the first can still reach them, the rings of the drops only as near as they are seen; the lit edges of the stones only up close, farther off they are finer than a pixel)
      if (sh.fragmentShader.indexOf('ktLu') < 0) sh.fragmentShader = sh.fragmentShader.replace(/  float cqP = smoothstep[^\n]*\n(?:[^\n]*\n)*?[^\n]*cqF \* 0\.0(?:[^\n]*\n)*?[^\n]*cqG \) \);\n/, (t) => { let n = ''; t = t.replace(/  vec3 cqM = [^\n]*\n/, (m) => { n = m; return ''; }); return n + '  bool ktLu = cqD > cqT - 0.09 - cqS; if (ktLu) {\n' + t + '  }\n'; });   // (the water's level before the question: the sky's picture in it is chosen from all four neighbouring pixels)
      sh.fragmentShader = sh.fragmentShader.replace(/float dzK = (smoothstep\([^;]*\));/, 'float dzK = $1 * (1.0 - ktRb);');   // (nor the film of water with the sky in it, js/world-dez.js: the open ground has none)
      if (sh.fragmentShader.indexOf('ktDn') < 0) sh.fragmentShader = sh.fragmentShader.replace(/dzL = dzQ\.y \* smoothstep\( dzG, dzG \+ 0\.05, (0\.6 \* dzN\([^+]*\+ 3\.7 \)) \+ (0\.4 \* dzN\([^+]*\+ 7\.1 \)) \);/, 'float ktDn = $1; if (ktDn + 0.4 > dzG) dzL = dzQ.y * smoothstep( dzG, dzG + 0.05, ktDn + $2 );')
        .replace(/float dzT = ([^;]*);/, (t, v) => sh.fragmentShader.indexOf('vec4 ceNz') < 0 ? t : 'float dzT = ' + KTLT('0.5 + 1.1 * (ceNz.g - 0.5)', v) + ';')   // (the cheaper shadows: the film's thicker patches out of the noise the road has read already; the low detail's road reads none, and keeps its own)
        .replace('float dzO = dzQ.z * dzR(', 'float dzO = gl_FragCoord.w < 0.02 ? 0.0 : dzQ.z * dzR(');
      if (sh.fragmentShader.indexOf('ktGo') < 0) sh.fragmentShader = sh.fragmentShader.replace(/vec4 cgW = (texture2D\([^;]*\));/, 'bool ktGo = (cgJ > 0.0 || cgD < 1.0) && gl_FragCoord.w > ' + KTLT('0.04', '0.025') + '; vec4 cgW = cgM; if (ktGo) cgW = $1;');
      // (the bare rim's earth, js/world-prehod.js: not where its share comes out as nothing anyway; g of prSloj is never under the sum here)
      if (sh.fragmentShader.indexOf('ktRm') < 0) sh.fragmentShader = sh.fragmentShader.replace(/if \( vCgO\.z > 0\.004 && cgB < 1\.7 && vCgE\.z > 0\.0 \) \{/, (t) => 'float ktRw = 4.0 * vCgO.z; bool ktRm = 1.25 * cgB < 0.8225 * ktRw + 0.0725 + 0.27 * min(1.0, 0.3 + 1.6 * ktRw) + 0.0025 / gl_FragCoord.w || cgB < (0.4 + 0.9 * ktRw) * (0.5 * ceNz.g + 0.5 * cgN.b - 0.12);\n  if (ktRm) ' + t); }; } });
    return m;
  }
  const ktToR = (c) => [c[0] * 1.547, c[1] * 1.611, c[2] * 1.744];   // a colour of the ground's materials in the units of the road's (the mean of its picture is another)
  function ktSoft(g, n0, k) {   // turns the normals added to g since n0 towards the sky by k: a small thing gets light also from the sky and the bright ground, its shaded side does not go black
    const a = g.N; for (let q = n0; q < a.length; q += 3) { const y = a[q + 1] + k, l = Math.hypot(a[q], y, a[q + 2]) || 1; a[q] /= l; a[q + 1] = y / l; a[q + 2] /= l; }
  }
  // rain: the near detail ends at half the distance, on SREDNJA at a third, with the cheaper shadows at a third and a quarter (behind the rain it is not seen; told by the weak sun). ktKey: SREDNJA's own programs
  const KTDZ = () => '(dot(directionalLights[0].color, vec3(0.333)) < 0.75 ? ' + (LOD.tier === 1 ? KTLT('0.25', '0.33') : KTLT('0.3', '0.5')) + ' : 1.0)', KTDB = () => '(dot(directionalLights[0].color, vec3(0.333)) < 0.75 ? ' + (LOD.tier === 1 ? '0.33' : '0.5') + ' : 1.0)', KTDS = () => '(dot(directionalLights[0].color, vec3(0.333)) < 0.75 ? ' + (LOD.tier === 1 ? KTLT('0.5', '1.0') : KTLT('0.65', '1.0')) + ' : 1.0)', ktKey = () => LOD.tier === 1 ? 'S' : '';   // (KTDB: the crowns and the rocks up close, KTDS: the rocks' blocks; both keep their relief in the cheaper shadows)
  // the cheaper shadows (settings.shadowLite: a phone; js/render.js draws them with THREE.BasicShadowMap): a bit of shader for them alone. The game's shadows are then as light as Katu's own (ktSen), so there is nothing left there to pay for the ground's detail
  const KTLT = (a, b) => '\n#ifdef SHADOWMAP_TYPE_BASIC\n' + a + (b ? '\n#else\n' + b : '') + '\n#endif\n';
  // the cheaper shadows, and rain with any: the ground's grit (pkGroundMat, js/world-pikes.js: three to five readings a pixel, each up to four times over with its anisotropy, a third of the ground's whole price) read once at each place, from the
  // size of it between the two that the slant asks for, worked out once for the pixel; farther off, where a grain is under the pixel and it is one grey anyway, the sun's side of the grains not at all
  const ktGrit = (f) => f.indexOf('texture2D( map, vUv * 0.173') < 0 ? f : f.replace('void main()', ['#if defined( USE_MAP ) && __VERSION__ >= 300 && NUM_DIR_LIGHTS > 0', '#define KTGR', 'float ktGl;', '#ifdef SHADOWMAP_TYPE_BASIC', '#define KTGB true', '#else', '#define KTGB ( dot( directionalLights[ 0 ].color, vec3( 0.333 ) ) < 0.75 )', '#endif',
      'vec4 ktMT( vec2 u, float l ) { if ( KTGB ) return textureLod( map, u, floor( ktGl + l ) ); return texture2D( map, u ); }', '#else', '#define ktMT( u, l ) texture2D( map, u )', '#endif', 'void main()'].join('\n'))
    .replace('vec4 pkT = texture2D( map, vUv );', '#ifdef KTGR\n{ vec2 a = dFdx( vUv ) * 128.0, b = dFdy( vUv ) * 128.0; ktGl = 0.5 + 0.25 * log2( max( max( dot( a, a ), dot( b, b ) ) * abs( a.x * b.y - a.y * b.x ), 1e-9 ) ); }\n#endif\nvec4 pkT = ktMT( vUv, 0.0 );')
    .replace('texture2D( map, vUv * 0.173 + vec2( 0.31, 0.57 ) )', 'ktMT( vUv * 0.173 + vec2( 0.31, 0.57 ), -2.5 )').replace('texture2D( map, vec2( vUv.x * 0.45, vPkY * 0.16 ) )', 'ktMT( vec2( vUv.x * 0.45, vPkY * 0.16 ), 0.0 )').replace('texture2D( map, vec2( vUv.y * 0.45 + 0.5, vPkY * 0.16 ) )', 'ktMT( vec2( vUv.y * 0.45 + 0.5, vPkY * 0.16 ), 0.0 )')
    .replace('pkE = ( pkT.g - texture2D( map, vUv + pkO / max( pkOl, 1e-3 ) * 0.008 ).g )', '#ifdef KTGR\nif ( ktGl < 4.5 || !KTGB )\n#endif\npkE = ( pkT.g - ktMT( vUv + pkO / max( pkOl, 1e-3 ) * 0.008, 0.0 ).g )')
    // (the glint of the snow: its grains read and the sun's shadow worked out only where it can glint at all; the same picture)
    .replace('float pkS = texture2D( map, vUv * 0.61 + pkV.xy * 0.05 ).b;', 'float pkS = 0.0, ktGn = smoothstep( 0.3, 0.95, dot( pkN, pkH ) ) * step( 0.0, dot( pkN, pkLd ) ); if ( ktGn > 0.0 ) pkS = smoothstep( 0.45, 0.9, ktMT( vUv * 0.61 + pkV.xy * 0.05, -0.7 ).b ) * ktGn;')
    .replace('outgoingLight += directionalLights[ 0 ].color * ( smoothstep( 0.45, 0.9, pkS ) * 2.6 * smoothstep( 0.3, 0.95, dot( pkN, pkH ) ) * step( 0.0, dot( pkN, pkLd ) ) * pkW * getShadowMask() );', 'if ( pkS > 0.0 ) outgoingLight += directionalLights[ 0 ].color * ( pkS * 2.6 * pkW * getShadowMask() );');
  const KTSNG = '(uSe > 1.5 && dot(directionalLights[0].color, vec3(0.333)) < 0.75)';   // (snowfall: winter under a weak sun)
  // the season for the shaders: 0 summer, 1 autumn, 2 winter (js/render.js, seasonWorld, writes the world's seasonKey; ktSW: the world built last)
  let ktSW = null; const KTSE = { get value() { const k = ktSW && ktSW.seasonKey; return k === 'winter' ? 2 : k === 'autumn' ? 1 : 0; } };
  // (the world's seasonKey for ktRoadLook: one get and set for every build, their data by the world. The browser keeps an accessor in the object's hidden
  // class after the object is gone, and one made in the build would hold the whole world with it)
  const KTSKL = new WeakMap(), KTSKP = { configurable: true, enumerable: true, get() { return KTSKL.get(this).sk; },
    set(v) { const q = KTSKL.get(this); q.sk = v; for (const m of q.root.children) if (m.material === q.rMat && m.geometry.attributes.color) for (const o of m.spoj ? [m].concat(m.spoj.ms) : [m]) o.geometry.attributes.color.noSeason = true; } };   // (a joined cell of NIZKA, js/telefon-spoj.js: its own meshes too, they come back when it splits)
  function ktSen(sh, two) {   // the sun's shadow read at five places instead of seventeen (the game's own lighter filter, js/render.js), at two under a weak sun (rain), where it is faint, and not at all where the sun does not shine on the surface (with js/render-senca.js the dry hours keep its soft filter up to 30 m from the camera (gl_FragCoord.w: 1 / distance), farther off the five; the weak sun takes the two). two: always the two, for the crowns, whose leaves break the shadow up anyway
    const a = '#if defined( SHADOWMAP_TYPE_PCF )', b = 'shadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) * 2.0', c = THREE.ShaderChunk.shadowmap_pars_fragment; if (c.indexOf(a) < 0 || c.indexOf(b) < 0) return;
    sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', () => c.replace(a, '#if 0').replace('if ( uShSoft > 0.0 ) s =', two ? 'if (false) s =' : 'if (uShSoft > 0.0 && dot(directionalLights[0].color, vec3(0.333)) >= 0.75 && gl_FragCoord.w > 0.0333) s =').replace(b, (two ? 'if (true)' : 'if (dot(directionalLights[0].color, vec3(0.333)) < 0.75)') + ' shadow = 0.5 * (texture2DCompare(shadowMap, shadowCoord.xy + vec2(-lt.x, lt.y) * 0.7, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + vec2(lt.x, -lt.y) * 0.7, shadowCoord.z)); else ' + b))
      .replace('* getShadowMask();', '* (dot(reflectedLight.directDiffuse, vec3(1.0)) > 0.02 ? getShadowMask() : 1.0);'); }
  function ktFarSen(m) {   // the shadow of a tree farther from the road: each branch narrows to its tip and has gaps between its shoots, told from aEd alone (cheaper than ktLeafLook's own cuts)
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { if (base) base(sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aEd; varying vec3 vFr;').replace('#include <project_vertex>', '#include <project_vertex>\nvFr = vec3(aEd.yz, aEd.w * 18.0);'); sh.uniforms.uLs = KTLS;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFr; uniform float uLs;').replace('#include <alphatest_fragment>', '{ float a = abs(vFr.y), e = (0.66 + 0.24 * uLs) * (1.0 - vFr.x) + 0.02; if (vFr.x > -0.5 && (a > e || abs(fract((vFr.x - a * 0.85) * vFr.z) - 0.5) * 2.0 > 1.0 - (0.6 - 0.45 * uLs) * a / e)) discard; }'); };
    m.customProgramCacheKey = () => key + 'ktFarS';
    return m;
  }
  function ktLeafLook(m, sh0, lo, ses, wt) {   // the crowns up close: clumps of needles or leaves with ragged edges, in light and shade, instead of smooth facets (measured in metres, alike on a tree and on a shrub), and the trees' branches: a twig with its shoots of needles, or a spray of leaves, cut out of each triangle.
    // aEd: 0 at a clump's rim, 1 in its middle and on the trunk; on a branch how far along it (else -1), how far across, and its length (below 0: leaves). sh0: only the cuts, for the shadow (a depth material)
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { if (base) base(sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aEd; varying vec3 vLp; varying vec3 vLk; varying vec3 vFr;').replace('#include <project_vertex>', ['#include <project_vertex>', 'vLp = position; vFr = aEd.yzw;', '#ifdef USE_INSTANCING',
        'vLp = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)) + vec3(instanceMatrix[3].x * 0.37, 0.0, instanceMatrix[3].z * 0.53); vFr.z *= length(instanceMatrix[0].xyz);', '#endif',
        'vLk = vec3(max(smoothstep(0.035, 0.06, length(position.xz)), smoothstep(0.5, 0.6, position.y)), aEd.x, -mvPosition.z);'].join('\n'));   // (crown or trunk, how far from the clump's rim, the distance)
      const cut = ['bool ktCut(float nr, out float tw, out float fi) { tw = 0.0; fi = 0.5; bool br = vFr.x > -0.5, lf = vFr.z < 0.0; float a = abs(vFr.y), l = abs(vFr.z), wv = 0.0, e = 1.0;',   // (is this point between the needles or the leaves; the cheap questions first)
        '  if (br) { wv = lN(vLp * 1.9); e = (0.8 * (1.0 - vFr.x) + 0.02) * (0.6 + 0.6 * wv)' + (sh0 ? ' * (1.0 + 0.4 * uLs)' : KTLT('* (1.0 + 0.4 * smoothstep(' + KTRD + '.0, ' + (KTRD + 50) + '.0, vLk.z))')) + '; if (!lf) tw = step(a * l, 0.03 * (1.0 - vFr.x) + 0.005); if (tw < 0.5 && a > e * (lf ? 1.15 : 1.0)) return true; }',
        '  if (nr > 0.0 || (br && !lf)) fi = lN(vLp * vec3(15.0, 11.0, 15.0));',
        '  if (vLk.y < 0.6) { float lo = 0.27; if (nr > 0.0) lo = mix(0.27, 0.3 * lN(vLp * vec3(6.0, 4.5, 6.0) + 3.0) + 0.3 * fi, nr); if (vLk.y < lo) return true; }',
        '  if (!br || tw > 0.5) return false; if (lf) return mix(0.5, fi, nr) < 0.36 + 0.3 * a / e;',
        '  return mix(0.5, abs(fract((vFr.x - a * 0.85) * l / 0.24 + wv * 1.5) - 0.5) * 2.0, nr) > 0.95 - 0.55 * a / e + (fi - 0.5) * 0.9; }'].join('\n');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>', 'varying vec3 vLp; varying vec3 vLk; varying vec3 vFr;' + (sh0 ? ' uniform float uLs;' : '') + (ses ? ' uniform float uSe; uniform vec4 uZj; uniform vec4 uZz; uniform float uWt;' : ''),
        'float lH(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }',
        sh0 ? 'float lN(vec3 p) { return dot(abs(fract(p * 0.37 + p.yzx * 0.21) - 0.5), vec3(0.667)); }' :   // (in the shadow a plain folded pattern is enough: as ragged, at a tenth of the work)
        'float lN(vec3 p) { vec2 q = p.xz + p.y * vec2(0.71, -0.63), i = floor(q), f = q - i; f = f * f * (3.0 - 2.0 * f); vec3 e = vec3(1.0, 0.0, 0.5); return mix(mix(lH(i.xyx), lH((i + e.xy).xyx), f.x), mix(lH((i + e.yx).xyx), lH((i + e.xx).xyx), f.x), f.y); }', cut].join('\n'));
      // (ses: the colour of the crown for a unit of its lightness in autumn and in winter, and how much of it: the larches turn gold, not red, and stand bare in winter; Sentinel-2, October and December to February 2022-2024)
      if (ses) { sh.uniforms.uSe = KTSE; sh.uniforms.uWt = wt || { value: 1 }; sh.uniforms.uZj = { value: new THREE.Vector4(...ses[0]) }; sh.uniforms.uZz = { value: new THREE.Vector4(...ses[1]) }; }
      if (!sh0) ktSen(sh, true); if (sh0) { sh.uniforms.uLs = KTLS; sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', '{ float tw, fi; if (ktCut(1.0, tw, fi)) discard; }'); return; }
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', ['#include <color_fragment>', '{ float nr = 1.0 - ' + (lo ? 'smoothstep(20.0, 45.0, vLk.z)' : 'smoothstep(35.0, 80.0, vLk.z / ' + KTDB() + ')') + ', tw, fi; if (ktCut(nr, tw, fi)) discard; else if (tw > 0.5) diffuseColor.rgb = vec3(0.34, 0.27, 0.2);',
        '  else if (vLk.x > 0.0) { float n6 = 0.5; if (nr > 0.0) n6 = mix(0.5, lN(vLp * 6.0 + 7.0), nr); float n1 = lN(vLp * 1.6); diffuseColor.rgb *= mix(1.0, (0.45 + 1.1 * (n1 * 0.5 + n6 * 0.5 + (fi - 0.5) * 0.4 * nr)) * (0.82 + 0.26 * vLk.y), vLk.x);',
        ses ? '    if (uSe > 0.5) { vec4 z = uSe > 1.5 ? uZz : uZj; vec3 q = mix(diffuseColor.rgb, z.rgb * dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), z.a); if (uSe > 1.5) q = mix(q, vec3(0.84, 0.87, 0.92), 0.6 * smoothstep(0.42, 0.72, n1 * 0.7 + n6 * 0.3)); if (' + KTSNG + ') q = mix(mix(q, vec3(1.0, 0.98, 0.95) * dot(q, vec3(0.3, 0.59, 0.11)), 0.55), vec3(0.9, 0.93, 0.97), 0.85 * smoothstep(0.22, 0.6, n1 * 0.7 + n6 * 0.3)); diffuseColor.rgb = mix(diffuseColor.rgb, q, vLk.x); }\n    if (uWt < 1.0 && uSe < 1.5) diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.85) * vec3(0.86, 0.86, 0.84), vLk.x * min(1.0, (1.0 - uWt) * 5.0));' : '',   // (rain: wet needles and leaves under a grey sky, darker and duller: with the light of a sunny day in them they glowed yellow)
        '  } }'].join('\n'))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(vec3(1.0), ' + (ses ? KTSNG + ' ? vec3(1.12, 1.15, 1.2) : ' : '') + (ses ? 'mix(vec3(1.6, 1.62, 1.25), vec3(1.25, 1.27, 1.12), min(1.0, (1.0 - uWt) * 5.0))' : 'vec3(1.6, 1.62, 1.25)') + ', vLk.x);'); };   // (the last: light scattered through the crown, warmer than the sky's: its shaded side was nearly black; none of that warmth while it snows, little of it in rain)
    m.customProgramCacheKey = () => key + (ses ? 'Z' : '') + (sh0 ? 'ktLeafS' : lo ? 'ktLeafL' : 'ktLeaf') + ktKey();
    return m;
  }
  const ktRockGl = (fine, c, on) => [   // (ktRockLook's and ktFaceLook's pattern, laid on the colour c; on: only where this holds, its places in the picture worked out before the question: the size of a picture is chosen from all four neighbouring pixels)
    '{ float nr = 1.0 - smoothstep(35.0, 100.0, vGd / ' + KTDB() + '), nm = 1.0 - smoothstep(70.0, 160.0, vGd / ' + KTDB() + '), nb = 1.0 - smoothstep(130.0, 260.0, vGd / ' + KTDS() + '), rl = 0.0; vec3 an = abs(vKn); bool tp = an.y > 1.6 * max(an.x, an.z), sx = an.x > an.z; vec2 lq = vec2(0.0), q = tp ? vKp.xz : sx ? vec2(vKp.z - vKp.x * 0.3, vKp.y + vKp.x * 0.15) : vec2(vKp.x + vKp.z * 0.35, vKp.y + vKp.z * 0.2); float ks = tp ? 1.0 : an.y > 0.68 ? 1.75 : an.y > 0.45 ? 1.3 : 1.0; q.y *= ks;' + (fine ? ' q *= ' + fine.toFixed(2) + ';' : ''),
    '  #if NUM_DIR_LIGHTS > 0', '  { vec3 l = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; lq = tp ? l.xz : sx ? vec2(l.z - l.x * 0.3, l.y + l.x * 0.15) : vec2(l.x + l.z * 0.35, l.y + l.z * 0.2); lq.y *= ks; }', '  #endif',
    (on ? '  if (' + on + ') {' : '') + '  float big = gNoise(q * 0.16), gr = 0.5, bl = 1.0;',
    '  if (nb > 0.0) { vec2 p = vec2(q.x * 0.8 + q.y * 0.6, q.y * 0.8 - q.x * 0.6) * vec2(0.09, 0.06); float h = texture2D(uDt, p).r; bl = 1.0 + (h - 0.5) * 0.75 * nb; if (nm > 0.0) rl = (h - texture2D(uDt, p + vec2(lq.x * 0.8 + lq.y * 0.6, lq.y * 0.8 - lq.x * 0.6) * 0.013).r) * 1.2 * nm; }',   // (the blocks, 1.5 to 2 m, each of its own tone and tilt, lit from the sun's side)
    '  if (nr > 0.0) { gr = texture2D(uDt, q * 0.25).r; rl += (gr - texture2D(uDt, q * 0.25 + lq * 0.011).r) * 1.3 * nr; }',   // (closer: broken faces with sharp edges, cracks and grain, lit from the same side)
    '  ' + c + ' *= (0.9 + 0.2 * big) * bl * mix(1.0, 0.9 + 0.2 * gr, nr) * (1.0 + clamp(rl, -0.45, 0.3)); }' + (on ? ' }' : '')].join('\n');
  function ktRockLook(m, fine) {   // the rock up close: blocks about 1 by 2 m, each of its own tone and tilt, dark joints between some of them, small humps lit from the sun's side and a fine grain, all in the colour of the facets (their creases stay); no layers: no source says what rock it is. fine: the loose stones', all of it that many times smaller, and the sunlit ground's light on their shaded sides
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { if (base) base(sh, r); ktSen(sh); sh.uniforms.uStr = { value: 0 }; sh.uniforms.uSd = { value: new THREE.Vector2(1, 0) }; sh.uniforms.uDt = { value: ktDetTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw; varying float vGd; varying vec3 vKp; varying vec3 vKn;').replace('#include <project_vertex>', '#include <project_vertex>\nvKp = (modelMatrix * vec4(transformed, 1.0)).xyz; vKn = normal; vGw = vKp.xz; vGd = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKp; varying vec3 vKn; uniform sampler2D uDt;\n' + GRASS_GLSL).replace('#include <color_fragment>', '#include <color_fragment>\n' + ktRockGl(fine, 'diffuseColor.rgb'));
      if (fine) sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.indirectDiffuse *= 1.0 + vec3(0.5, 0.38, 0.2) * clamp(directionalLights[0].color.g, 0.0, 1.0);\n#endif'); };
    m.customProgramCacheKey = () => key + 'ktRock' + (fine || '') + ktKey();
    return m;
  }
  const KTKAM = [   // one stone (or tuft) in a cell of the ground, in a random place, size and turn: x how much of it is here, y its lit side, z the shade beside it, w its own lightness; q = share of the cells which have one
    'vec4 ktKam(vec2 p, float q) { vec2 c = floor(p), f = fract(p) - 0.5; float h = gHash(c + 3.3), k = gHash(c + 19.7), on = step(gHash(c + 7.1), q), r = 0.13 + 0.25 * k * k;',
    '  f -= (vec2(gHash(c + 11.9), h) - 0.5) * (0.9 - 2.0 * r); float cs = cos(h * 6.2832), sn = sin(h * 6.2832); mat2 R = mat2(cs, -sn, sn, cs);',
    '  vec2 a = abs(R * f), b = abs(R * (f + vec2(0.09, 0.02))); a.y *= 1.45; b.y *= 1.45;',
    '  float d = max(max(a.x, a.y), (a.x + a.y) * 0.74) / r, e = max(max(b.x, b.y), (b.x + b.y) * 0.74) / r, s = (1.0 - smoothstep(0.72, 1.08, d)) * on;',
    '  return vec4(s, clamp(f.x / r, -1.0, 1.0), (1.0 - smoothstep(0.7, 1.2, e)) * on * (1.0 - s), k); }'].join('\n');
  function ktIce(m) {   // the frozen river: snow with patches of bare bluish ice
    m.onBeforeCompile = (sh) => { ktSen(sh); sh.uniforms.uNz = { value: ktNzTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw;').replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw; uniform sampler2D uNz;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float a = texture2D(uNz, vGw * 0.0041).r * 0.65 + texture2D(uNz, vGw * 0.023).b * 0.35; diffuseColor.rgb = mix(vec3(0.6, 0.7, 0.78), vec3(0.9, 0.93, 0.97), smoothstep(0.36, 0.56, a)); }'); };
    m.customProgramCacheKey = () => 'ktIce' + ktKey();
    return m;
  }
  function ktGrassLook(m, wt) {   // (wt: how much the rain darkens it, shared by all the open ground, see dyn.wet below; the verge's own colour does it itself)
    const lo = LOD.tier === 0, base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { if (base) base(sh, r); ktSen(sh); sh.uniforms.uStr = { value: 0 }; sh.uniforms.uSd = { value: new THREE.Vector2(1, 0) }; sh.uniforms.uWt = wt || { value: 1 }; sh.uniforms.uDt = { value: ktDetTex() }; sh.uniforms.uNz = { value: ktNzTex() }; sh.uniforms.uSe = KTSE;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw; varying float vGd; varying float vGu;').replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.0)).xz; vGd = -mvPosition.z; vGu = normal.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGu; uniform float uWt; uniform float uSe; uniform sampler2D uDt; uniform sampler2D uNz;\n' + GRASS_GLSL + '\n' + KTKAM).replace('#include <color_fragment>', '#include <color_fragment>\n' + [
        // (autumn: the slopes' bushes and grass, which js/render.js, seasonWorld, paints red here and there, golden brown)
        'if (uSe > 0.5 && uSe < 1.5) { vec3 c = diffuseColor.rgb; float L = dot(c, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(c * vec3(1.02, 0.99, 0.98), vec3(1.0, 1.0, 0.86) * L, smoothstep(1.07, 1.19, vColor.r / max(vColor.g, 0.01))); }',
        '{ vec3 z1 = texture2D(uNz, vGw * 0.00266).rgb; float gg = clamp((min(vColor.r + 0.1, vColor.g) - vColor.b - 0.05) * 8.0, 0.0, 1.0);',   // (grass: yellow to green)
        '  if (gg > 0.0) { vec3 gc = diffuseColor.rgb; vec2 z0 = texture2D(uNz, vGw * 0.0006 + 0.31).gb; float n1 = z0.x * 0.7 + z1.b * 0.3, n2 = z0.y, nr = 1.0 - ' + (lo ? 'smoothstep(25.0, 60.0, vGd)' : 'smoothstep(40.0, 90.0, vGd / ' + KTDZ() + ')') + ';',
        '    gc *= mix(1.0, 0.85 + 0.2 * n1, gg); gc = mix(gc, gc * vec3(1.08, 1.03, 0.82), gg * smoothstep(0.62, 0.95, n2) * 0.5);',
        '    float ba = smoothstep(0.56, 0.74, z1.r);',   // (bare gritty places between the grass, without an outline)
        '    gc = mix(gc, vec3(1.07, 0.99, 0.87) * dot(gc, vec3(0.3, 0.59, 0.11)) * 1.06, gg * ba * 0.65);',
        '    if (nr > 0.0 && ba < 1.0) { gc *= 1.0 + gg * (1.0 - ba) * nr * (texture2D(uDt, vGw * 0.25).g - 0.5) * 1.15; }',   // (the tussocks of the steppe grass, lit from one side)
        '    diffuseColor.rgb = gc; }',
        '  float bg = (1.0 - gg) * smoothstep(0.8, 0.95, vGu) * (1.0 - ' + (lo ? 'smoothstep(22.0, 50.0, vGd)' : 'smoothstep(32.0, 65.0, vGd / ' + KTDZ() + ')') + ');',   // (flat bare ground up close: small dry tufts and broken stones between the grit, both lit from the same side as the tussocks)
        '  if (bg > 0.0) { vec3 bc = diffuseColor.rgb; float L = dot(bc, vec3(0.3, 0.59, 0.11)), pa = z1.g; float t = texture2D(uDt, vGw * 0.25).g - 0.5; vec4 s = ktKam(vGw * 1.5, 0.95 - 0.65 * pa);',
        '    bc = mix(bc, vec3(1.04, 0.99, 0.8) * L * 0.94, smoothstep(0.02, 0.2, t) * smoothstep(0.3, 0.75, pa) * 0.7); bc *= 1.0 + t * 0.8 * (1.0 - s.x);',
        '    bc *= 1.0 - 0.34 * s.z; bc = mix(bc, vec3(1.05, 1.03, 1.0) * L * (0.92 + 0.34 * s.w + 0.16 * s.y), s.x * 0.85); diffuseColor.rgb = mix(diffuseColor.rgb, bc, bg); }',
        // (winter: thin snow on the steppe, the dry grass standing out of it in patches, tuft by tuft: darker than the packed snow of the road, as Sentinel-2 has it, January and February 2022-2024)
        '  if (uSe > 1.5) diffuseColor.rgb = mix(diffuseColor.rgb * 0.9, vec3(0.56, 0.5, 0.39), smoothstep(0.8, 0.95, vGu) * smoothstep(0.42, 0.66, z1.r) * clamp(0.32 + (texture2D(uDt, vGw * 0.25).g - 0.5) * 1.7 * (1.0 - smoothstep(30.0, 80.0, vGd)), 0.0, 0.8) * (' + KTSNG + ' ? 0.6 : 1.0));',
        // (while it snows: fresh snow over all but the steep faces, and it does not darken as the wet ground does)
        '  if (' + KTSNG + ') { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.82, 0.85) * (0.86 + 0.28 * z1.b), smoothstep(0.45, 0.8, vGu) * (0.85 - 0.45 * smoothstep(0.45, 0.72, z1.r))) * 1.1; } else diffuseColor.rgb *= uWt; }'].join('\n')); sh.fragmentShader = ktGrit(sh.fragmentShader); };
    m.customProgramCacheKey = () => key + 'ktGrass' + (lo ? 'L' : '') + ktKey();
    return m;
  }
  function ktFaceLook(m) {   // the creased faces along the road (ktSkala): the ground between the rock as the strips beside them have it, the rock itself (attribute skal: its colour, how much of it) over it with a ragged edge
    const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { base(sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 skal; varying vec4 vSk; varying vec3 vKp; varying vec3 vKn;').replace('#include <project_vertex>', '#include <project_vertex>\nvKp = (modelMatrix * vec4(transformed, 1.0)).xyz; vKn = normal; vSk = skal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSk; varying vec3 vKp; varying vec3 vKn;').replace('{ vec3 z1 =', 'if (wr < 1.0) { vec3 z1 =').replace('#include <alphamap_fragment>', [
        '{ float es = (1.0 - wr) * (1.0 - smoothstep(0.62, 0.86, vKn.y)) * (1.0 - smoothstep(40.0, 120.0, vGd / ' + KTDZ() + '));',   // (the ground on a steep face, where its picture, laid on from above, is drawn out: clods and small stones, lit from above)
        '  if (es > 0.0) { vec2 eq = vec2(vKp.x - vKp.z, vKp.y * 1.4); diffuseColor.rgb *= 1.0 + es * ((gNoise(eq * 1.7 + 3.0) - gNoise(eq * 1.7 + vec2(3.0, 3.4))) * 0.55 + (gNoise(eq * 5.7) - gNoise(eq * 5.7 + vec2(0.0, 0.5))) * 0.5 + (gNoise(eq * 0.6 + 9.0) - 0.5) * 0.24); }',
        '  vec3 rk = vSk.rgb;', ktRockGl(0, 'rk', 'wr > 0.0'), '  if (wr > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, rk, wr) * (1.0 - 0.5 * wr * (1.0 - wr)); }', '#include <alphamap_fragment>'].join('\n'))
        // (how much rock is worked out first: where there is nothing but rock, the picture of the ground under it is not read; a little inside its edge, so that four neighbouring pixels always go the same way and the picture's size is chosen right)
        .replace('float pkE = 0.0', 'float wr = vSk.a < 0.003 ? 0.0 : vSk.a > 0.81 ? 1.0 : smoothstep(0.3, 0.5, vSk.a + (gNoise(vKp.xz * 0.8 + vKp.y * vec2(0.5, 0.9)) - 0.5) * 0.4 + (gNoise(vKp.xz * 2.9 + vKp.y * vec2(2.1, 1.3)) - 0.5) * 0.22);\nfloat pkE = 0.0')
        .replace(/(\nvec4 pkT = ktMT)([\s\S]*?)(\n#endif\s*#include <color_fragment>)/, (q, a, b, c) => '\nfloat ktSkF = 0.81 + 2.0 * fwidth(vSk.a);\nif (wr < 1.0 || vSk.a < ktSkF)\n{' + a + b + '\n}' + c);
      if (sh.fragmentShader.indexOf('float wr =') < 0) throw new Error('ktFaceLook'); };
    m.customProgramCacheKey = () => key + 'ktFace' + ktKey();
    return m;
  }
  function ktVergeEnd(i, side) {   // the height of the verge's outer edge above the road (1.9 m past the barrier): the ground there, but never far off the road's own level
    const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 1.9); return clamp(ktHx(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i], -1.6, 1.2); }
  const ktLevel = (x, z) => KT.rA + KT.rB * (KT.rU[0] * x + KT.rU[1] * z);   // the river's water level at (x, z)
  function ktRiv(x, z) {   // how far inside the river's banks (x, z) lies: + in the water, - on land (-60: none near), bilinear on the 8 m grid
    const P = KT, R = P.rw; if (!P.riv.length) return -60;
    const gx = clamp((x - P.x0) / R.c, 0, R.nx - 1.001), gz = clamp((z - P.z0) / R.c, 0, R.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    const at = (a, b) => { const k = b * R.nx + a; let e = R.e[k]; if (e !== e) {
      const px = P.x0 + a * R.c, pz = P.z0 + b * R.c; e = -60;
      for (const r of P.riv) { if (px < r.x0 - 60 || px > r.x1 + 60 || pz < r.z0 - 60 || pz > r.z1 + 60) continue; const s = (inPoly(r.poly, px, pz) ? 1 : -1) * Math.min(60, polyDist(r.poly, px, pz)); if (s > e) e = s; }
      R.e[k] = e; } return e; };
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  }
  function ktFar(x, z) {   // the land away from the road: the real terrain, a little made-up relief, the river's bed under its water and its banks above it
    const P = KT; let f = ktDem(x, z) + (P.n1(x, z) - 0.5) * 5 + (P.n2(x, z) - 0.5) * 2;
    const e = ktRiv(x, z);
    if (e > -14) { const lv = ktLevel(x, z);
      if (e > 0) f = Math.min(f, Math.max(lv - 2.4, lv + 0.7 - 0.32 * e));   // the bed: the waterline ~2 m inside the bank, ~2 m deep in the middle
      else f = Math.max(lv + 0.7 - 0.08 * e, lerp(lv + 0.7, f, sstep(0, -14, e)));   // the bank: never under the water, eased into the land
    }
    return f;
  }
  // the terrain beside the road (every cut and fill, the steep faces between the legs of the hairpin ladder: 45-75 deg, 10-55 m high) has creases
  // the 5 m grid could only follow in a row of teeth: along both sides of the road it is drawn as strips of its own instead (buildKatu: out to KTSW
  // past the verge's edge, on the ladder across the whole face to the other leg; exact: ktHx), the grid under them lower (G.sm: hidden; KTPD at the
  // edge of the strips, KTPI farther in: a 5 m cell from the flat verge up a steep face cuts the corner by more than KTPD, beside an upright wall by most of its height), and things stand on them
  // as on the strips (ktGround)
  const KTPD = 3.5, KTPI = 40, KTLA = 24, KTSW = 10, KTMW = 120, KTEX = 7.5;   // (KTLA: how far along the road another leg of the ladder starts: past the hairpin's own bend;
  // KTMW: the widest face between two legs that the strips span, farther apart the grid between them)
  function ktStripW(i, side, g) {   // how far the strip on this side of sample i reaches past the verge's edge: between two legs of the ladder (g: between
    // their barrier lines, up to KTMW) across to the other's verge (its strip covers the same), else KTSW; less on the inside of a tight bend (its cross-sections would cross)
    let W = g - 3.5 <= KTMW ? Math.max(0.4, g - 3.5) : KTSW; const k = T.k[i];
    if (k * side > 0) W = Math.min(W, Math.max(0, 0.85 * (1 / Math.abs(k) - (side > 0 ? T.br[i] : T.bl[i]) - 1.9)));
    return W;
  }
  function ktStripE(i, side, g, W) {   // how far past W the strip still reaches under the grid (up to KTEX): the grid's cells at its edge hang from the vertices pushed
    // down under it, up to 7 m past it, and without the strip there the ground lay in a trench up to 3 m deep; not between the legs of the ladder, not across a tight bend's inside
    if (g - 3.5 <= W + 0.01) return 0; let E = Math.min(KTEX, (g - 3.5 - W) / 2); const k = T.k[i];
    if (k * side > 0) E = Math.min(E, 0.85 * (1 / Math.abs(k) - (side > 0 ? T.br[i] : T.bl[i]) - 1.9) - W);
    return Math.max(0, E);
  }
  function ktStripD(Y, d) {   // the point of cross-section Y d metres past the verge's edge (Y[k][3] - 1.9), linearly between its points (at most its outer end)
    let j = 0; while (j < Y.length - 2 && Y[j + 1][3] - 1.9 < d) j++;
    const a = Y[j], b = Y[j + 1], f = clamp((d - (a[3] - 1.9)) / Math.max(1e-6, b[3] - a[3]), 0, 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  function ktHx(x, z) {   // terrain height (exact: as the strips along the road draw it; the grid: ktGH)
    const n = ktNear(x, z), i = n.i, dd = n.dd; let h;
    if (i < 0) h = ktFar(x, z);
    else h = lerp(n.h - 0.3, ktFar(x, z), sstep(1, 42, dd));   // (the roads' heights near them, eased into the land farther out)
    const pads = KT.pads; for (let k = 0; k < pads.length; k++) { const p = pads[k], d = Math.hypot(x - p.x, z - p.z), pb = p.b || 12; if (d < p.r + pb) h = lerp(p.h, h, sstep(p.r, p.r + pb, d)); }   // level plots: the car parks, the kiosks, the camps
    if (i >= 0) h = Math.min(h, n.cap);   // never above a road inside its barriers, only a gentle rise right behind them
    if (API.STG) h = vrStubH(x, z, h, i >= 0 ? dd : 999);   // the side roads (the tracks and camp roads off it): the ground levelled under them
    KTN.dd = i >= 0 ? dd : 999;
    return h;
  }
  function ktGH(i, j) {   // terrain height at grid vertex (i, j), computed once
    const G = KT.G; i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const k = j * G.nx + i; let h = G.h[k];
    if (h !== h) { h = G.h[k] = ktHx(G.x0 + i * KTC, G.z0 + j * KTC) - (G.sm[k] === 2 ? KTPI : G.sm[k] ? KTPD : 0); G.dd[k] = KTN.dd; }
    return h;
  }
  const ktG0 = (i, j) => { const G = KT.G, k = clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1); return ktGH(i, j) + (G.sm[k] === 2 ? KTPI : G.sm[k] ? KTPD : 0); };   // the ground's true height there (ktGH lies lower under the strips along the road): for the normals and the colours
  function ktGround(x, z) {   // height of the terrain mesh surface (the same two triangles per cell as the tiles; in a cell under a strip along the road the strip's)
    const G = KT.G, gx = clamp((x - G.x0) / KTC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / KTC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    const a = ktGH(i, j), b = ktGH(i + 1, j), c = ktGH(i, j + 1), d = ktGH(i + 1, j + 1), k = j * G.nx + i;
    if (G.sm[k] || G.sm[k + 1] || G.sm[k + G.nx] || G.sm[k + G.nx + 1]) return ktHx(x, z);
    if (u + v <= 1) return a + u * (b - a) + v * (c - a);
    return d + (1 - u) * (c - d) + (1 - v) * (b - d);
  }
  function ktSlope(x, z) { const a = ktGround(x - 2.5, z), b = ktGround(x + 2.5, z), c = ktGround(x, z - 2.5), d = ktGround(x, z + 2.5); return Math.hypot(b - a, d - c) / 5; }
  function ktCol(x, z, h, ny, dd) {   // ground colour (times the grey grit map): the dry steppe grass of the sunny slopes, greener with the altitude, with greener patches, the darker olive of the shrub slopes, needles and moss under the larches, trampled grass in the camps, brown-grey
    // rock on the cliffs and every steep face, the river's pale gravel bars, a trodden verge
    const P = KT, m = P.n3(x, z), q = P.n4(x, z), A = h + P.D.base, low = sstep(820, 700, A);
    let fo = ktLCf(x, z, 1), sh = ktLCf(x, z, 2); const cp = ktLCf(x, z, 3), rk = ktLCf(x, z, 4), wa = ktLCf(x, z, 5), Q = KTR;
    if (Q && fo > 0) { const k = ktKf(x, z); sh += fo * (1 - k); fo *= k; }   // (Realizem G: def.lc's forest that the measurement does not have by the road: the ground of the shrub steppe)
    let r = 0.665 + (m - 0.5) * 0.12 + (q - 0.5) * 0.08, g = 0.61 + (m - 0.5) * 0.1 + (q - 0.5) * 0.06, b = 0.465 + (m - 0.5) * 0.07;
    // by altitude, as Sentinel-2 has the ground 20-80 m from the road (June to August 2022-2024): the plateau dark green, the slopes of the descent dull grey-green, the valley floor sandy
    const pl = sstep(1040, 1190, A), po = 1 - low; r += -0.155 * pl - 0.05 * (1 - pl) * po - 0.01 * low; g += -0.045 * pl; b += -0.075 * pl - 0.01 * (1 - pl) * po + 0.02 * low;
    const gr = sstep(0.48, 0.78, P.n2(x, z)) * (0.45 - 0.2 * low); r = lerp(r, 0.5 - 0.04 * pl, gr); g = lerp(g, 0.545, gr); b = lerp(b, 0.36, gr);
    r = lerp(r, 0.52 + m * 0.06, sh * 0.4); g = lerp(g, 0.51 + m * 0.05, sh * 0.4); b = lerp(b, 0.38, sh * 0.4);
    const ms = sstep(0.5, 0.78, P.n7(x * 1.7 + 90, z * 1.7)) * 0.6; const fr = sstep(0.05, 0.95, fo + (q - 0.5) * 0.9 * Math.min(1, fo * 3) * Math.min(1, (1 - fo) * 3 + 0.25)); r = lerp(r, lerp(0.42, 0.3, ms) + m * 0.06, fr); g = lerp(g, lerp(0.4, 0.35, ms) + m * 0.05, fr); b = lerp(b, lerp(0.275, 0.21, ms), fr);   // (needles between the grass, thinning out over some metres)
    r = lerp(r, 0.62, cp * 0.45); g = lerp(g, 0.58, cp * 0.45); b = lerp(b, 0.47, cp * 0.45);
    const re = rk > 0 ? rk * sstep(0.93, 0.985, ny) * Math.min(1, 0.2 + 0.55 * sstep(0.42, 0.66, q * 0.6 + P.n6(x, z) * 0.4) + 0.35 * sstep(9, 1, dd)) : 0;   // (WorldCover's bare ground, where it is flat (the foot of the pass): sparse dry plants between the stones, more of them beside the road, where nobody drives)
    let st = Math.max((rk - re * 0.5) * 0.85, sstep(0.86, 0.6, ny) * 0.95, sstep(0.6, 0.85, P.n5(x * 1.4, z * 1.4)) * sstep(0.95, 0.84, ny) * 0.7);   // (and the rocky patches of the slopes)
    r = lerp(r, 0.6 + m * 0.08, st); g = lerp(g, 0.565 + m * 0.07, st); b = lerp(b, 0.51 + m * 0.06, st);
    r = lerp(r, 0.74, wa * 0.7); g = lerp(g, 0.72, wa * 0.7); b = lerp(b, 0.67, wa * 0.7);
    if (dd < 4) { const t = sstep(4, 0.5, dd) * 0.22; r = lerp(r, 0.62, t); g = lerp(g, 0.58, t); b = lerp(b, 0.5, t); }
    if (Q) for (const p of P.pads) if (p.park) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + 7) { const t = sstep(p.r + 6, p.r - 1, d + (q - 0.5) * 8) * 0.88; r = lerp(r, 0.6 + m * 0.05, t); g = lerp(g, 0.56 + m * 0.05, t); b = lerp(b, 0.49 + m * 0.05, t); st = Math.max(st, t); } }   // (the car parks: gravel, trodden bare)
    const ws = st * (1 - wa * 0.7), wo = (1 - fo) * (1 - cp * 0.45) * (1 - st) * (1 - wa * 0.7);   // (how much of it is stone, how much the open ground's grass)
    if (Q) { const a = Q.tla, c = Q.golo; r *= 1 + wo * (a[0] - 1) + ws * (c[0] - 1); g *= 1 + wo * (a[1] - 1) + ws * (c[1] - 1); b *= 1 + wo * (a[2] - 1) + ws * (c[2] - 1); }   // (Realizem G: the measured hues of the grass and of the stone)
    KTCOL[0] = r; KTCOL[1] = g; KTCOL[2] = b; KTCOL[3] = wo; KTCOL[4] = ws; return KTCOL;
  }
  function ktGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, each coloured as in ktTileGeo)
    const G = KT.G, gx = clamp((x - G.x0) / KTC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / KTC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = ktG0(ii, jj);
      const nx = (ktG0(ii + 1, jj) - ktG0(ii - 1, jj)) / (2 * KTC), nz = (ktG0(ii, jj + 1) - ktG0(ii, jj - 1)) / (2 * KTC), c = ktCol(G.x0 + ii * KTC, G.z0 + jj * KTC, h, 1 / Math.hypot(nx, 1, nz), G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function ktRastje(def) {   // Realizem G: the measurement brought to this build (before anything is coloured); null without it. Draws no random numbers
    const W = World.rastje; if (!W || !W.aktivna || !W.aktivna(def)) return null;
    const P = KT, G = P.G, M = W.MERITVE[def.id], len = (T.N - 1) * T.ds, n = Math.max(1, Math.round(len / 50)); if (n !== KTWC.n) return null;   // (another line than the measured one)
    const sl = len / n, NB = 13, cnt = new Float64Array(2 * n), fh = new Float64Array(2 * n * NB), sum = [[0, 0, 0, 0], [0, 0, 0, 0]];
    const h0 = G.h.slice(), d0 = G.dd.slice(), kn = Object.assign({}, KTN);
    // the band 8-60 m from the road on a 4 m lattice: its cells and def.lc's forest by distance (4 m steps), by section and side; every 8 m the terrain's own colour (at the nearest vertex of its grid) where it is grass and where it is stone
    for (let z = P.bz0 - 64, jz = 0; z <= P.bz1 + 64; z += 4, jz++) for (let x = P.bx0 - 64, jx = 0; x <= P.bx1 + 64; x += 4, jx++) {
      if (ktDist(x, z) > 84) continue;
      const N = ktRNear(x, z), d = N.d; if (N.i < 0 || d < 8 || d > 60) continue;
      const q = N.side * n + Math.min(n - 1, Math.floor(N.i * T.ds / sl)), c = ktLC(x, z);
      cnt[q]++; if (c === 1) fh[q * NB + Math.min(NB - 1, Math.floor((d - 8) / 4))]++;
      if ((jx | jz) & 1) continue;
      const ii = clamp(Math.round((x - G.x0) / KTC), 1, G.nx - 2), jj = clamp(Math.round((z - G.z0) / KTC), 1, G.nz - 2), h = ktGH(ii, jj);
      const sx = (ktGH(ii + 1, jj) - ktGH(ii - 1, jj)) / (2 * KTC), sz = (ktGH(ii, jj + 1) - ktGH(ii, jj - 1)) / (2 * KTC), g = ktCol(G.x0 + ii * KTC, G.z0 + jj * KTC, h, 1 / Math.hypot(sx, 1, sz), G.dd[jj * G.nx + ii]);
      const k = g[3] > 0.8 ? 0 : g[4] > 0.6 ? 1 : -1; if (k < 0) continue;
      const S = sum[k]; S[0] += g[0]; S[1] += g[1]; S[2] += g[2]; S[3]++;
    }
    G.h.set(h0); G.dd.set(d0); Object.assign(KTN, kn);   // (the heights asked for: as they were, the strips along the road mark the grid first)
    const wc = [new Float32Array(n), new Float32Array(n)]; for (const [q, l, r] of KTWC.t) { wc[0][q] = l / 100; wc[1][q] = r / 100; }
    const D = [new Float32Array(n), new Float32Array(n)], K = [new Float32Array(n).fill(KTFL), new Float32Array(n).fill(KTFL)], has = [new Uint8Array(n), new Uint8Array(n)];
    for (let s = 0; s < 2; s++) for (let q = 0; q < n; q++) {
      const o = s * n + q, c = cnt[o]; if (!c) continue; has[s][q] = 1;
      let f = 0; for (let k = 0; k < NB; k++) f += fh[o * NB + k];
      const t = wc[s][q], g = f / c;
      if (t <= 0) D[s][q] = 100;   // (no trees measured: none of def.lc's forest in the band)
      else if (t < g) {            // more forest than measured: the part of it farthest from the road stays
        let need = t * c, k = NB - 1; while (k > 0 && fh[o * NB + k] < need) { need -= fh[o * NB + k]; k--; }
        D[s][q] = 8 + 4 * (k + 1) - 4 * Math.min(1, need / Math.max(1, fh[o * NB + k]));
      }
      if (g < 1) K[s][q] = Math.max(KTFL, (t - g) / (1 - g) * KTPF / KTPT);   // (the measured trees def.lc's forest does not hold: on its open ground)
    }
    for (let s = 0; s < 2; s++) {   // a section with no cell of the band on a side (another leg of the road is nearer there): as the last one before it with cells (the first ones: as the first with cells)
      let last = -1, first = -1;
      for (let q = 0; q < n; q++) { if (has[s][q]) { if (first < 0) first = q; last = q; } else if (last >= 0) { D[s][q] = D[s][last]; K[s][q] = K[s][last]; } }
      for (let q = 0; q < first; q++) { D[s][q] = D[s][first]; K[s][q] = K[s][first]; }
    }
    const mul = (S, h) => (S[3] ? W.mnozilnik([S[0] / S[3], S[1] / S[3], S[2] / S[3]], [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], W.MOC) : [1, 1, 1]);
    return { tla: mul(sum[0], M.barva.trava), golo: mul(sum[1], M.barva.golo), n, sl, D, K };
  }
  function ktTileOn(ti, tj) {   // 0: none, 1: full tile (5 m cells), 2: coarse outer ring (10 m cells, in the haze)
    const G = KT.G, L = KTC * KTT, d = ktDist(G.x0 + (ti + 0.5) * L, G.z0 + (tj + 0.5) * L);
    return d < 300 ? 1 : d < 430 ? 2 : 0;
  }
  function ktTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex): indexed, normals from the shared grid (no seams between tiles); 'steep' for pkGroundMat
    const G = KT.G, m = KTT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * KTT, j0 = tj * KTT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * KTC, z = G.z0 + j * KTC, h = ktGH(i, j);
      let nx = -(ktG0(i + st, j) - ktG0(i - st, j)) / (2 * KTC * st), nz = -(ktG0(i, j + st) - ktG0(i, j - st)) / (2 * KTC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = ktCol(x, z, ktG0(i, j), ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // an edge shared with a coarse tile runs straight between every other vertex there: the fine tile's in-between vertices go onto that line (no cracks)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? ktTileOn(a, b) : 0);
      const fix = (k0, dk) => { for (let q = 1; q < m; q += 2) { const a = k0 + (q - 1) * dk, b = k0 + (q + 1) * dk; pos[(k0 + q * dk) * 3 + 1] = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2; } };
      if (nb(ti, tj - 1) === 2) fix(0, 1); if (nb(ti, tj + 1) === 2) fix(m * n, 1); if (nb(ti - 1, tj) === 2) fix(0, n); if (nb(ti + 1, tj) === 2) fix(m, n);
    }
    const idx = new Uint16Array(m * m * 6); k = 0;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const p = b * n + a, q = p + 1, c = p + n, d = c + 1; idx[k++] = p; idx[k++] = c; idx[k++] = q; idx[k++] = q; idx[k++] = c; idx[k++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('steep', new THREE.BufferAttribute(stp, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); return g;
  }
  let ktATex = null, ktAKey = '', ktA2Tex = null;   // the board atlases are made once and reused by every Katu-Jaryk build (the teardown frees materials, not maps)
  function ktAtlas(cps) {   // text boards (8 rows of 1024 x 128): START, CILJ, CP1-CP4 with the altitude, the pass sign (Cyrillic and Latin), the run's banner
    if (ktATex && ktAKey === cps.join('|')) return ktATex;
    if (ktATex) ktATex.dispose(); ktAKey = cps.join('|');
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('START', 512, 68, 104, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(312, 142, 400, 100); txt('CILJ', 512, 196, 96, '#111', 380);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#8a3b16'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#1f4f8c'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#f2f4f6'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);   // the pass sign: a blue board, white letters
    txt('ПЕРЕВАЛ КАТУ-ЯРЫК', 512, 812, 60, '#f2f4f6', 900); txt('KATU-JARYK · 1.209 m', 512, 862, 42, '#f2f4f6', 900);
    x.fillStyle = '#c8461a'; x.fillRect(0, 896, 1024, 128); x.fillStyle = '#f4efe2'; x.fillRect(0, 900, 1024, 8); x.fillStyle = '#1f4f8c'; x.fillRect(0, 1012, 1024, 8);
    txt('SPUST KATU-JARYK', 512, 962, 80, '#fff', 960);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (ktATex = t);
  }
  function ktAtlas2() {   // the small signs (128 x 128 each, 8 a row): row 0 the Russian road signs on white: 0 a steep descent (22 %), 1 a dangerous bend
    // to the left, 2 to the right, 3 a double bend, 4 the speed limit 20, 5 no vehicles (3.2, the race day); row 1: 0-1 the camp's board (two cells: КАТУ-ЯРЫК on brown wood), 2-3 the
    // kiosks' board (КАФЕ · ЧАЙ), 4 a white and blue Altai ribbon strip pattern (the ribbons on the larch)
    if (ktA2Tex) return ktA2Tex;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const tri = (x0, y0) => { x.fillStyle = '#c81e1e'; x.beginPath(); x.moveTo(x0 + 64, y0 + 8); x.lineTo(x0 + 122, y0 + 112); x.lineTo(x0 + 6, y0 + 112); x.closePath(); x.fill();
      x.fillStyle = '#fbfbf8'; x.beginPath(); x.moveTo(x0 + 64, y0 + 30); x.lineTo(x0 + 104, y0 + 101); x.lineTo(x0 + 24, y0 + 101); x.closePath(); x.fill(); x.fillStyle = '#111'; x.strokeStyle = '#111'; };
    x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 768, 128);   // (the boards white: without it the corners show black)
    // 0: steep descent: a black wedge falling to the right, the grade
    tri(0, 0); x.beginPath(); x.moveTo(36, 95); x.lineTo(92, 95); x.lineTo(36, 66); x.closePath(); x.fill(); x.font = '900 22px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('22%', 66, 58);
    // 1, 2: a dangerous bend (the arrow's tip to the left / right)
    for (const [k, d] of [[1, -1], [2, 1]]) { const x0 = k * 128; tri(x0, 0); x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0 + 64 - d * 6, 96); x.lineTo(x0 + 64 - d * 6, 70); x.quadraticCurveTo(x0 + 64 - d * 6, 52, x0 + 64 + d * 14, 52); x.stroke();
      x.beginPath(); x.moveTo(x0 + 64 + d * 24, 52); x.lineTo(x0 + 64 + d * 10, 42); x.lineTo(x0 + 64 + d * 10, 62); x.closePath(); x.fill(); }
    // 3: a double bend (a zigzag arrow)
    { const x0 = 384; tri(x0, 0); x.lineWidth = 6; x.beginPath(); x.moveTo(x0 + 56, 98); x.lineTo(x0 + 56, 84); x.lineTo(x0 + 72, 72); x.lineTo(x0 + 56, 60); x.lineTo(x0 + 64, 52); x.stroke(); x.beginPath(); x.moveTo(x0 + 70, 40); x.lineTo(x0 + 56, 48); x.lineTo(x0 + 70, 56); x.closePath(); x.fill(); }
    // 4: the speed limit (a red ring, 20)
    { const x0 = 512; x.fillStyle = '#c81e1e'; x.beginPath(); x.arc(x0 + 64, 64, 58, 0, TAU); x.fill(); x.fillStyle = '#fbfbf8'; x.beginPath(); x.arc(x0 + 64, 64, 44, 0, TAU); x.fill(); x.fillStyle = '#111'; x.font = '900 46px Arial, sans-serif'; x.fillText('20', x0 + 64, 66); }
    // 5: no vehicles (sign 3.2: a red ring, the white disc empty; js/world-katu-dan.js)
    { const x0 = 640; x.fillStyle = '#c81e1e'; x.beginPath(); x.arc(x0 + 64, 64, 58, 0, TAU); x.fill(); x.fillStyle = '#fbfbf8'; x.beginPath(); x.arc(x0 + 64, 64, 44, 0, TAU); x.fill(); }
    // row 1: the camp's board and the kiosks' board (brown wood, cream letters), the ribbons
    for (const [x0, s1, s2] of [[0, 'КАТУ-ЯРЫК', 'турбаза'], [256, 'КАФЕ · ЧАЙ', 'сувениры']]) { x.fillStyle = '#5a3a20'; x.fillRect(x0, 128, 256, 128); x.strokeStyle = '#efe0c2'; x.lineWidth = 5; x.strokeRect(x0 + 6, 134, 244, 116);
      x.fillStyle = '#f3e8d0'; x.font = '900 40px Arial, sans-serif'; x.fillText(s1, x0 + 128, 172, 230); x.font = '700 26px Arial, sans-serif'; x.fillText(s2, x0 + 128, 220, 230); }
    { const cols = ['#f6f6f2', '#2d6fd0', '#f6f6f2', '#f2c63a', '#f6f6f2', '#3a9a4c', '#f6f6f2', '#2d6fd0']; cols.forEach((cl, k) => { x.fillStyle = cl; x.fillRect(512 + k * 16, 128, 16, 128); }); }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (ktA2Tex = t);
  }
  let ktTuG = null;
  function ktTuftGeo() {   // (1 m across, 1 m tall, scaled and tinted per instance) a clump of dry steppe grass (feather grass, fescue): a dozen narrow blades fanning out, dark at the foot,
    // straw at the tip; the camera looks down on it, so they lean well out (36 vertices, the shared clump 45)
    if (ktTuG) return ktTuG;
    const P = [], C = [], N = [], R = rng(7861), B = 12;
    for (let k = 0; k < B; k++) {
      const a = (k + 0.7 * R()) / B * TAU, inn = k % 3 === 0, le = (inn ? 0.16 : 0.36) + 0.14 * R(), h = (inn ? 0.85 : 0.6) + 0.15 * R(), w = 0.045 + 0.02 * R(), r0 = 0.05 + 0.08 * R();
      const c = Math.cos(a), s = Math.sin(a), px = -s * w, pz = c * w, v = 0.9 + 0.2 * R();
      P.push(c * r0 - px, 0, s * r0 - pz, c * r0 + px, 0, s * r0 + pz, c * (r0 + le), h, s * (r0 + le));
      C.push(0.62 * v, 0.64 * v, 0.6 * v, 0.62 * v, 0.64 * v, 0.6 * v, 1.26 * v, 1.2 * v, 1.04 * v); for (let q = 0; q < 3; q++) N.push(0, 1, 0);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.computeBoundingSphere(); return (ktTuG = g);
  }
  function ktSpoji(g) {   // the vertices equal in every attribute merged into one, in place (no new geometry: its name would be drawn from the race's numbers): the same picture to the last pixel, the vertex shader worked out once for them
    const at = Object.values(g.attributes), n = at.length && at[0].count; if (g.index || !n || !at.every((a) => a.array instanceof Float32Array && !a.isInterleavedBufferAttribute)) return g;
    const M = new Map(), I = new Uint32Array(n), keep = [], F = at.map((a) => new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length));
    for (let i = 0; i < n; i++) { let h = 7; at.forEach((a, q) => { for (let c = 0; c < a.itemSize; c++) { h = Math.imul(h ^ F[q][i * a.itemSize + c], 16777619) ^ (h >>> 13); } });
      let L = M.get(h), k = -1; if (!L) M.set(h, L = []); for (const c of L) { let same = true; for (let q = 0; q < at.length && same; q++) { const z = at[q].itemSize; for (let e = 0; e < z; e++) if (F[q][keep[c] * z + e] !== F[q][i * z + e]) { same = false; break; } } if (same) { k = c; break; } }
      if (k < 0) { L.push(k = keep.length); keep.push(i); } I[i] = k; }
    if (keep.length > n * 0.9) return g;
    for (const a of at) { const z = a.itemSize, A = new Float32Array(keep.length * z); keep.forEach((i, k) => { for (let c = 0; c < z; c++) A[k * z + c] = a.array[i * z + c]; }); a.array = A; a.count = keep.length; }
    g.setIndex(new THREE.BufferAttribute(keep.length > 65535 ? I : new Uint16Array(I), 1)); return g;
  }
  function ktPol(g) {   // the triangles of a plant put in order: its trunk and crown and every other branch or clump first (userData.pol: how many corners that is), the rest behind them; for ktRedke
    if (!g.index) g.setIndex(new THREE.BufferAttribute(Uint16Array.from({ length: g.attributes.position.count }, (_, i) => i), 1));
    const x = g.index, e = g.attributes.aEd.array, A = [], B = [];
    for (let i = 0, f = 0, t = 0; i < x.count; i += 3) { const v = [x.array[i], x.array[i + 1], x.array[i + 2]], fr = v.some((c) => e[c * 4 + 1] >= 0), tu = !fr && v.some((c) => e[c * 4] === 0); ((fr ? f++ & 1 : tu ? (t++ >> 2) & 1 : 0) ? B : A).push(...v); }
    x.array.set(A.concat(B)); g.userData.pol = A.length; return g;
  }
  // the cheaper shadows alone (THREE.BasicShadowMap): the crowns more than KTRD m from the camera drawn with every other branch, each of them fuller (ktLeafLook), and so the shadows, whose branches then have no gaps between the shoots. The corners drawn are set as each chunk is drawn; between the pictures they stand as the shadows need them
  const KTRD = 150, KTLS = { value: 0 };
  function ktRedke(M) {
    const v = new THREE.Vector3(), sen = () => { for (const [m, , pol] of M) m.geometry.setDrawRange(0, KTLS.value ? pol : Infinity); };
    for (const q of M) { const [m, r, pol] = q;
      m.onBeforeRender = (ren, sc, cam) => { const l = ren.shadowMap.type === THREE.BasicShadowMap ? 1 : 0; if (l !== KTLS.value) { KTLS.value = l; sen(); }
        if (l) { v.setFromMatrixPosition(cam.matrixWorld); m.geometry.setDrawRange(0, Math.hypot(v.x - m.position.x, v.z - m.position.z) - r > KTRD ? pol : Infinity); } };
      m.onAfterRender = () => { if (KTLS.value) m.geometry.setDrawRange(0, pol); }; }
    KTLS.value = 0;
  }
  // NIZKA: the shadow of a tree there is a body of eight faces (js/world.js, treeShadow), on the open slope a dark, hard-edged square beside a trunk that has none. Here the corners of a plain shape for each kind:
  // a trunk (two crossed blades), a slim core and M big branches round it, longer and shorter, so the shadow has the tree's outline, with a ragged rim that the light comes through. No cut-outs: nothing more for the pixels. far: the trees farther from the road, with fewer
  const KTSH = [[0.15, 0.985, 0.42, 0.06, -0.25, 0.35, 0.45], [0.15, 0.98, 0.36, 0.36, 0, 0.5, 0.75], [0.3, 0.97, 0.32, 0.4, -0.3, 0.5, 0.72], [0.23, 0.93, 0.48, 0.45, -0.2, 0.5, 0.75]];   // (the crown's foot and top, its radius, where it is widest, how the branches lean at its foot and top, the core's share of the radius)
  function ktSenLo(kind, far) {
    const [y0, y1, rm, fm, dr, up, co] = KTSH[kind], P = [], R = rng(790 + kind), M = far ? 18 : 44, rad = (f) => { const u = f > fm ? (f - fm) / (1 - fm) : (fm - f) / fm; return kind ? rm * Math.sqrt(Math.max(0.05, 1 - u * u)) : lerp(rm, 0.07, Math.pow(f, 0.85)); };
    for (const [x, z] of [[0.035, 0], [0, 0.035]]) P.push(-x, 0, -z, x, 0, z, 0, y1, 0);
    const c = rm * co, ym = lerp(y0, y1, Math.max(fm, 0.2)), q = [[c, ym, 0], [0, ym, c], [-c, ym, 0], [0, ym, -c]];
    for (let k = 0; k < 4; k++) for (const y of [lerp(y0, ym, 0.3), lerp(y1, ym, 0.15)]) P.push(...q[k], ...q[(k + 1) % 4], 0, y, 0);
    for (let k = 0; k < M; k++) { const f = (k + 0.5) / M, a = k * 2.39996 + 0.8 * R(), cs = Math.cos(a), sn = Math.sin(a), L = rad(f) * (0.85 + 0.28 * R()), w = L * (far ? 0.5 : 0.36), y = lerp(y0, y1, f), h = L * 0.5 * lerp(dr, up, f);
      P.push(cs * L, y + h, sn * L, -sn * w, y - 0.025, cs * w, sn * w, y + 0.025, -cs * w); }   // (broad at the trunk, narrowing to the tip: the rim comes apart into points, not into a line)
    return new THREE.BufferAttribute(new Float32Array(P), 3);
  }
  function ktTreeGeo(kind, thin) {   // unit trees (height 1; the instances scale and tint them): 0 Siberian larch (a slim, light cone the trunk shows through), 1 Siberian stone pine (the
    // 'cedar': dark, dense, a broad rounded crown), 2 birch, 3 poplar or willow of the valley floor, 4 a shrub (caragana, spiraea, dwarf birch: a low mound),
    // 5 a juniper mat on the rocks
    const g = new GB(), R = rng(740 + kind), rs = API.ROCK_SMOOTH, ed = new Map();   // (ed: aEd of the vertices that are not in the middle of a clump: ktLeafLook)
    const edge = (...pts) => { const q = g.P.length / 3; for (let i = q - 3; i < q; i++) for (const [p, v] of pts) if (g.P[i * 3] === p[0] && g.P[i * 3 + 1] === p[1] && g.P[i * 3 + 2] === p[2]) ed.set(i, v); };
    // one closed, lumpy crown from y0 to y1, widest (rm) at the share fm of its height, SN corners round, RN rows: lumps stand out light (lt), the hollows between them dark (dk); lit half as a round bush, half by its own faces
    const crown = (y0, y1, rm, fm, SN, RN, dk, lt) => { const V = [], cen = [0, y0 + (y1 - y0) * 0.45, 0];
      for (let j = 0; j <= RN; j++) { const f = j / RN, u = f > fm ? (f - fm) / (1 - fm) : (fm - f) / fm, rr = j === 0 || j === RN ? 0.1 * rm : rm * Math.sqrt(Math.max(0.05, 1 - u * u)), row = []; V.push(row);
        for (let i = 0; i < SN; i++) { const o = R(), a = (i + 0.5 * (j & 1) + 0.45 * (R() - 0.5)) / SN * TAU, r = rr * (0.76 + 0.4 * o), c = vary([lerp(dk[0], lt[0], o), lerp(dk[1], lt[1], o), lerp(dk[2], lt[2], o)], R, 0.12), ny = (f - 0.3) * 1.3 + 0.35, l = Math.hypot(1, ny);
          row.push([[Math.cos(a) * r, lerp(y0, y1, f) + (j && j < RN ? (y1 - y0) * 0.05 * (R() - 0.5) : 0), Math.sin(a) * r], [Math.cos(a) / l, ny / l, Math.sin(a) / l], c]); } }
      const tri = (a, b, c) => { const p = a[0], q = b[0], s = c[0]; let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]), l = Math.hypot(nx, ny, nz) || 1;
        if (nx * (p[0] - cen[0]) + ny * (p[1] - cen[1]) + nz * (p[2] - cen[2]) < 0) l = -l;
        const m = (v) => { const x = v[1][0] + nx / l, y = v[1][1] + ny / l, z = v[1][2] + nz / l, k = Math.hypot(x, y, z) || 1; return [x / k, y / k, z / k]; };
        g.triON(p, q, s, m(a), m(b), m(c), cen, a[2], b[2], c[2]); };
      for (let j = 0; j < RN; j++) for (let i = 0; i < SN; i++) { const a = V[j][i], b = V[j][(i + 1) % SN], c = V[j + 1][i], d = V[j + 1][(i + 1) % SN]; if (j > 0) tri(a, b, j & 1 ? d : c); if (j < RN - 1) tri(c, d, j & 1 ? a : b); } };
    // M small clumps of leaves or needles (F faces each, dark at the rim, light at the tip) over a crown, lit as one round bush; at(f, c, s, q): a clump's middle and the way it points
    const tufts = (M, F, r0, len, col, tip, ins, at) => { for (let k = 0; k < M; k++) {
      const a = k * 2.39996 + 0.6 * R(), c = Math.cos(a), s = Math.sin(a), [x, y, z, n0, n1, n2] = at((k + 0.5) / M, c, s, 0.82 + 0.36 * R()), l = Math.hypot(n0, n1, n2), n = [n0 / l, n1 / l, n2 / l];
      const u = [-s, 0, c], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], r = r0 * (0.8 + 0.4 * R()), t0 = R() * TAU, dk = vary(col, R, 0.2), lt = vary(tip, R, 0.16), top = [x + n[0] * len, y + n[1] * len, z + n[2] * len], rim = [];
      for (let e = 0; e < F; e++) { const g0 = t0 + e / F * TAU, p = r * (0.8 + 0.4 * R()), cu = Math.cos(g0) * p, cw = Math.sin(g0) * p; rim.push([x + u[0] * cu + w[0] * cw, Math.max(0, y + u[1] * cu + w[1] * cw), z + u[2] * cu + w[2] * cw]); }
      const inn = ins || [x - n[0] * 0.4, y - n[1] * 0.4, z - n[2] * 0.4]; for (let e = 0; e < F; e++) { const p = rim[e], q = rim[(e + 1) % F]; g.triON(p, q, top, n, n, n, inn, dk, dk, lt); edge([p, [0, -1, 0, 0]], [q, [0, -1, 0, 0]]); } } };
    // M flat branches round the trunk from y0 to y1, len(f) long at the share f of the crown's height, a triangle each; dr, up: how they lean at its foot and top (drooping, rising); ro: how far they turn about themselves; leaf: leaves, not needles
    const fronds = (M, y0, y1, len, dr, up, ro0, col, tip, leaf) => { if (thin) M = Math.round(M * 0.45); for (let k = 0; k < M; k++) {
      const f = (k + 0.5) / M, a = k * 2.39996 + 0.8 * R(), c = Math.cos(a), s = Math.sin(a), L = len(f) * (0.7 + 0.5 * R()), y = lerp(y0, y1, f) + 0.02 * (R() - 0.5), h = L * 0.5 * lerp(dr, up, f), w = (thin ? 0.85 : 0.62) * L, ro = ro0 * (R() - 0.5) * w, l0 = leaf ? -L : L;
      const at = (u, v, dy) => [c * u - s * v, y + dy, s * u + c * v], A = at(0, 0, 0), B = at(L, w, h + ro), C = at(L, -w, h - ro), nn = (v) => { const x = c * 0.45 - s * v, z = s * 0.45 + c * v, l = Math.hypot(x, 0.85, z); return [x / l, 0.85 / l, z / l]; }, dk = vary(col, R, 0.2), lt = vary(tip, R, 0.16);
      g.triON(A, B, C, nn(0), nn(0.5), nn(-0.5), [c * L * 0.5, y - 1, s * L * 0.5], dk, lt, lt); edge([A, [1, 0, 0, l0]], [B, [1, 1, thin ? 0.85 : 0.62, l0]], [C, [1, 1, thin ? -0.85 : -0.62, l0]]); } };
    const oval = (rm, fm) => (f) => { const u = f > fm ? (f - fm) / (1 - fm) : (fm - f) / fm; return rm * Math.sqrt(Math.max(0.05, 1 - u * u)); };   // (a crown widest, rm, at the share fm of its height)
    API.ROCK_SMOOTH = true;   // (soft, rounded crowns)
    if (kind === 0) {   // larch: a slim reddish trunk to the top, light branches with shoots of needles in a slim cone round it, the low ones drooping, the top ones rising: the crown lets the light through
      cyl(g, 0, -0.02, 0, 0.022, 0.96, 3, [0.36, 0.29, 0.23], null, 0.004);
      fronds(80, 0.15, 0.985, (f) => lerp(0.4, 0.07, Math.pow(f, 0.85)), -0.25, 0.7, 0.45, [0.27, 0.32, 0.18], [0.42, 0.475, 0.28]);
    } else if (kind === 1) {   // stone pine: a short trunk under one dense, lumpy, egg-shaped crown of dark needles
      cyl(g, 0, -0.02, 0, 0.03, 0.3, 4, [0.4, 0.34, 0.29], null, 0.022);
      crown(0.18, 0.93, 0.15, 0.36, 6, 4, [0.17, 0.215, 0.145], [0.25, 0.3, 0.2]); fronds(100, 0.15, 0.98, oval(0.33, 0.36), 0, 1.5, 0.8, [0.2, 0.25, 0.16], [0.38, 0.44, 0.27]);
    } else if (kind === 2) {   // birch: a slim white trunk, dark at the foot, under a light, narrow crown
      cyl(g, 0, -0.02, 0, 0.019, 0.16, 3, [0.3, 0.28, 0.26], null, 0.016); cyl(g, 0, 0.14, 0, 0.016, 0.4, 3, [0.86, 0.86, 0.82], null, 0.01);
      crown(0.36, 0.9, 0.1, 0.4, 5, 4, [0.26, 0.33, 0.18], [0.36, 0.43, 0.24]); fronds(84, 0.3, 0.97, oval(0.29, 0.4), -0.35, 1.5, 1.3, [0.28, 0.35, 0.19], [0.5, 0.57, 0.33], true);
    } else if (kind === 3) {   // poplar or willow: a grey trunk under one big, rounded crown
      cyl(g, 0, -0.02, 0, 0.035, 0.42, 4, [0.45, 0.43, 0.38], null, 0.025);
      crown(0.27, 0.88, 0.2, 0.45, 6, 4, [0.22, 0.29, 0.17], [0.32, 0.39, 0.23]); fronds(96, 0.23, 0.93, oval(0.46, 0.45), -0.2, 1.4, 1.3, [0.25, 0.32, 0.18], [0.44, 0.51, 0.31], true);
    } else if (kind === 4) {   // a shrub: two dozen clumps of leaves over a low, uneven dome
      const c0 = g.C.length; tufts(24, 4, 0.21, 0.14, [0.31, 0.33, 0.24], [0.49, 0.5, 0.365], [0, -0.3, 0], (f, c, s, q) => { const cy = 1 - f, sy = Math.sqrt(1 - cy * cy); return [c * 0.37 * sy * q, 0.1 + 0.5 * cy * q, s * 0.37 * sy * q, c * sy, cy + 0.35, s * sy]; });
      for (let q = c0; q < g.C.length; q += 3) { const k = 0.5 + 0.56 * sstep(0.0, 0.5, g.P[q + 1]); g.C[q] *= k; g.C[q + 1] *= k; g.C[q + 2] *= k; }   // (dark where it meets the ground, light at the top: it stands on the slope, not over it)
    } else {   // juniper: a low, spreading, dull dark mat
      tufts(22, 4, 0.2, 0.11, [0.2, 0.245, 0.19], [0.36, 0.4, 0.31], [0, -0.4, 0], (f, c, s, q) => { const cy = 1 - f, sy = Math.sqrt(1 - cy * cy); return [c * 0.4 * sy * q, 0.16 + 0.5 * cy * q, s * 0.4 * sy * q, c * sy, cy + 0.6, s * sy]; });
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(), E = new Float32Array(g.P.length / 3 * 4); for (let i = 0; i < E.length; i += 4) E.set(ed.get(i / 4) || [1, -1, 0, 0], i); geo.setAttribute('aEd', new THREE.BufferAttribute(E, 4)); geo.computeBoundingSphere(); return ktPol(ktSpoji(geo));
  }
  // a yurt of the camps (white felt over a lattice: walls, a low cone of a roof, the smoke ring at its top; a painted wooden door, a band of ornament)
  function ktYurt(g, x, y, z, rot, r) {
    const felt = [0.92, 0.9, 0.84], band = [0.62, 0.22, 0.14], H = 1.7;
    cyl(g, x, y - 0.3, z, r, H + 0.3, 12, felt);
    cyl(g, x, y + 0.95, z, r + 0.02, 0.22, 12, band);
    cone(g, x, y + H, z, r + 0.15, r * 0.55, 12, [0.86, 0.84, 0.78], [0.8, 0.78, 0.72], 0);
    cyl(g, x, y + H + r * 0.5, z, r * 0.22, 0.14, 8, [0.5, 0.36, 0.22], [0.3, 0.24, 0.18]);
    const c = Math.cos(rot), s = Math.sin(rot); box(g, x + c * r * 0.97, y - 0.05, z + s * r * 0.97, 0.18, 1.45, 0.86, rot, [0.86, 0.36, 0.12], null, true);
  }
  // a log cabin (the camps' small huts and the bigger houses): log walls on a low plinth, a pitched roof of coloured sheet metal, a dark window each side
  function ktCabin(g, x, y0, y1, z, rot, L, D, roof) {
    const logs = [0.52, 0.36, 0.22], H = L * D > 30 ? 2.9 : 2.3, c = Math.cos(rot), s = Math.sin(rot);
    box(g, x, y0 - 0.3, z, L + 0.2, y1 - y0 + 0.6, D + 0.2, rot, [0.42, 0.4, 0.37], null, true);
    box(g, x, y1 + 0.3, z, L, H, D, rot, logs, null, true);
    for (const v of [-D / 2 - 0.04, D / 2 + 0.04]) box(g, x - s * v, y1 + 1.2, z + c * v, Math.min(1.2, L * 0.3), 0.8, 0.08, rot, [0.12, 0.14, 0.17], null, true);
    gable(g, x, y1 + 0.3 + H, z, L + 0.7, D + 0.8, Math.min(L, D) * 0.36, rot, roof, logs);
  }
  // the UAZ-452 'bukhanka' (the loaf): the Altai's van for the mountain roads; boxy, rounded at the front, two-tone
  function ktUaz(g, x, y, z, rot, col) {
    const c = Math.cos(rot), s = Math.sin(rot), at = (u) => [x + c * u, z + s * u], glass = [0.16, 0.2, 0.25];
    box(g, x, y + 0.42, z, 4.35, 1.6, 1.94, rot, col, null, true);
    { const [fx, fz] = at(2.1); box(g, fx, y + 0.5, fz, 0.32, 1.3, 1.86, rot, col, null, true); }
    { const [wx, wz] = at(1.86); box(g, wx, y + 1.36, wz, 0.66, 0.56, 1.96, rot, glass, null, true); }
    box(g, x - c * 0.3, y + 1.38, z - s * 0.3, 3.1, 0.5, 1.97, rot, glass, null, true);
    box(g, x, y + 2.0, z, 4.2, 0.08, 1.9, rot, [0.86, 0.86, 0.84]);
    for (const [a, b] of [[1.35, 0.85], [1.35, -0.85], [-1.35, 0.85], [-1.35, -0.85]]) box(g, x + c * a - s * b, y, z + s * a + c * b, 0.76, 0.76, 0.3, rot, [0.08, 0.08, 0.09], null, true);
  }
  // the knockable roadside posts (the white signal posts with a black band): where buildKatu wanted one (spots: [[i, side]]), only within w + 2 and on level
  // verge, never at the start or the finish. The props stand on the verge's own height. Drawn out to 150 m
  function katuProps(out, spots, prof) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.0, 1.4], exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }
  /* ---- the valley past the near world (270 m), as the camera sees it from the road: the terrain model on its own 32 m nodes, beyond it (x > 1728) def.dolV
     (64 m); the woods, the scree, the river and the road in one picture (3.3 m a pixel: def.lc, def.dolV.lc, the banks and the road), the trees, the rock
     and the ground drawn in the shader. It takes the place of the shared valley's mesh (js/world-dolina-bt.js), which is laid on when this file is done and
     comes through out.dyn.irFar; while a picture is drawn, the near world's haze reaches farther, so that the two meet in the same haze ---- */
  const KTV = { x0: -64, z0: -1888, w: 3360, h: 3328, n: 1024 };   // (the picture: its corner and its sides in metres, its side in pixels)
  // OpenStreetMap (28. 12. 2026), the wall across the river: the stream Karasu from the edge of the mesh to the river, its waterfall (height=40), the cliffs
  const KTPO = [722, -1888, 718.2, -1890.3, 707.6, -1877.9, 703.1, -1856.5, 707.3, -1840.7, 709.1, -1825.7, 703.9, -1811.4, 704.6, -1797.1, 698.5, -1790.7, 682.4, -1765.5, 679.4, -1750, 670, -1736.5, 659.5, -1715.4, 647.4, -1695.1, 637.6, -1673.3, 613.5, -1649.6, 591.3, -1638, 578.9, -1624.8, 552.9, -1606.8, 539.4, -1600, 522, -1573.3, 515.6, -1557.9, 488.2, -1542.8, 467.1, -1518, 447.5, -1504.4, 427.9, -1491.3, 408.3, -1482.6, 373.1, -1461.4, 362.4, -1452.5, 316.2, -1431.8],
    KTSL = [703.9, -1811.4, 704.6, -1797.1, 698.5, -1790.7, 682.4, -1765.5],
    KTST = [[757.7, -1621, 822.5, -1589.5, 911.3, -1569.9, 1025.8, -1571.4, 1117.6, -1568.4, 1208, -1545.8, 1305.9, -1506.7, 1372.1, -1467.6, 1424.8, -1417.9, 1467, -1350.2, 1516.7, -1232.9, 1558.9, -1150.1, 1622.1, -1053.8],
      [450.5, -2027.2, 456.5, -1869.3, 468.6, -1782, 491.2, -1729.4, 513.8, -1703.8, 540.9, -1687.2]];
  // (the clouds' own noise: it repeats every n cells, as their drift does (dyn.clouds.O), so nothing jumps when the drift starts over)
  const KTV_OBL = 'float kN(vec2 p, float n) { vec2 i = floor(p), f = p - i, a = mod(i, n), b = mod(i + 1.0, n); f = f * f * (3.0 - 2.0 * f); return mix(mix(gHash(a), gHash(vec2(b.x, a.y)), f.x), mix(gHash(vec2(a.x, b.y)), gHash(b), f.x), f.y); }';
  const KTV_GLSL = [
    '{ vec2 p = vVp.xz, w1 = vec2(gNoise(p * 0.045), gNoise(p * 0.045 + 19.0)) - 0.5, w2 = vec2(gNoise(p * 0.16 + 7.0), gNoise(p * 0.16 + 33.0)) - 0.5; vec3 l = vec3(0.4, 0.8, 0.4), c = diffuseColor.rgb, n = normalize(vVn), rd = normalize(vVp - uVc); float sI = 1.0, hI = 0.5;',
    '  #if NUM_DIR_LIGHTS > 0', '  l = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; sI = dot(directionalLights[0].color, vec3(0.333));', '  #endif',
    '  #if NUM_HEMI_LIGHTS > 0', '  hI = dot(mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 0.85), vec3(0.333));', '  #endif',
    '  vec2 lh = l.xz / max(length(l.xz), 0.2); vec4 m0 = texture2D(uVm, (p - uVb.xy) * uVb.zw), m1 = texture2D(uVm, (p + w1 * 24.0 + w2 * 9.0 - uVb.xy) * uVb.zw);',
    '  float dz = vKtz.x * (1.0 + 1.5 * max(uVd, uVs > 0.0 && sI < 0.75 ? 0.6 : 0.0)) + 900.0 * uVd * ktMg, wd = smoothstep(0.64, 0.84, m1.r), sc = 1.0 - smoothstep(0.14, 0.36, m1.r), fa = smoothstep(420.0, 1150.0, dz), u = dot(p, vec2(0.821, 0.571)), big = gNoise(p * 0.021 + 3.0), mid = w2.x + 0.5;',
    // the grain of the ground, as fine as the distance still shows it
    '  float f1 = 1.0 - smoothstep(420.0, 950.0, dz), f2 = 1.0 - smoothstep(260.0, 560.0, dz), g1 = 0.0, g2 = 0.0; if (f1 > 0.0) g1 = (gNoise(p * 0.47 + 21.0) - 0.5) * f1; if (f2 > 0.0) g2 = (gNoise(p * 1.35 + 9.0) - 0.5) * f2;',
    // the open slopes: lighter and darker ground, small humps lit from the sun's side, shrubs; upright cracks in the rock; the scree in streaks down the slope, stones and a few shrubs in it
    '  c *= vec3(1.05, 0.985, 0.985) * (0.84 + 0.2 * big + 0.16 * mid) * (1.0 + (uVd > 0.5 ? 0.0 : (gNoise(p * 0.11 + 5.0) - gNoise((p + lh * 3.0) * 0.11 + 5.0)) * mix(0.55, 0.32, fa)) + g1 * 0.42 + g2 * 0.4);',
    '  if (fa < 1.0) c = mix(c, vec3(0.33, 0.35, 0.21) * vec3(1.0 + 0.28 * uVa, 1.0, 1.0) * (0.8 + 0.4 * mid), 0.62 * smoothstep(0.62, 0.74, gNoise(p * 0.27 + 11.0) + g1 * 0.2) * (1.0 - fa) * (1.0 - 0.75 * sc));',
    '  float kl = vVs * smoothstep(0.3, 0.5, vVs + w2.y * 0.5 + w1.x * 0.3), ro = max(smoothstep(0.25, 0.65, vKtz.y + w1.y * 0.6), kl); c = mix(c, vec3(0.5, 0.49, 0.47) * (0.86 + 0.28 * mid), kl * 0.8); if (ro > 0.0) { float r2 = 0.0; if (f1 > 0.0) r2 = 0.3 * f1 * smoothstep(0.5, 0.7, gNoise(vec2(u * 0.62 + w2.x, vVp.y * 0.13))); c *= 1.0 - ro * (0.34 * smoothstep(0.5, 0.72, gNoise(vec2(u * 0.2 + w2.y * 0.9, vVp.y * 0.05 + p.x * 0.01))) + r2); }',
    // (where the bare ground is flat (the valley floor): no streaks, soft patches of dry plants between the stones, as ktCol colours the near ground)
    '  float fl = smoothstep(0.92, 0.98, n.y), sg = 1.0 - 0.6 * fl;',
    '  sc *= 1.0 - 0.85 * kl; wd *= 1.0 - 0.7 * kl; if (sc > 0.0) c = mix(c, vec3(0.6, 0.575, 0.53) * mix(0.84 + 0.3 * gNoise(vec2(u * 0.13 + w2.y * 0.5, vVp.y * 0.022 + 4.0)), 0.87 + 0.18 * gNoise(p * 0.09 + 14.0), fl) * (1.0 + (g1 * 0.4 + g2 * 0.62) * sg), sc * mix(0.9 - 0.3 * smoothstep(0.5, 0.95, gNoise(p * 0.06 + 31.0) * 0.72 + mid * 0.34 + g1 * 0.3), 0.8 - 0.32 * smoothstep(0.2, 0.8, gNoise(p * 0.05 + 31.0) * 0.6 + gNoise(p * 0.19 + 3.0) * 0.4), fl));',
    // winter: snow over the ground, more of it the higher (Sentinel-2, December to March 2022-2024: 45 of 100 clear pictures at the river, 85 at the rim), blown and slid off the steep rock
  '  float sn = 0.0; if (uVs > 0.0) { sn = mix(0.45, 0.85, clamp((vVp.y + 560.0) / 600.0, 0.0, 1.0)); sn = smoothstep(-0.16, 0.16, sn - 0.3 - 0.45 * ro + 0.2 * smoothstep(0.75, 0.95, n.y) + (big - 0.5) * 0.35 + (mid - 0.5) * 0.45 + g1 * 0.4); c = mix(c, vec3(0.83, 0.86, 0.92) * (0.93 + 0.12 * mid), sn * 0.93); }',
    // the trees: along the look, from their tops down to the slope, at seven heights the crown of the cell there (7 m, bent rows; 15 m on the open slopes, where a single tree must not be cut at its cell's edge; none on the bare ground): each stands upright and hides what is behind it, and has its own light; far away only their mean
    '  float gd = dot(n, l), tl = clamp((sI * 0.55 * smoothstep(-0.12, 0.2, gd) + hI) / (sI * max(gd, 0.0) + hI), 0.6, 2.0);',
    '  vec3 tc = vec3(0.0), tb = mix(c, vec3(0.36, 0.36, 0.21), 0.55 * wd) * mix(1.0, 0.5, wd), mc = c; if (fa > 0.0 && wd > 0.0) mc = tl * vec3(0.235, 0.27, 0.145) * (0.8 + 0.4 * big) * (1.0 + (uVd > 0.5 ? 0.0 : (gNoise(p * 0.13 + 2.0) - gNoise((p + lh * 3.5) * 0.13 + 2.0)) * 1.5) + 0.5 * w2.y);',
    '  if (fa < 1.0) { float s1 = n.y / max(-dot(rd, n), 0.1), pr = mix(0.03, 0.97, wd) * mix(1.0, smoothstep(0.2, 0.45, big + 0.25 * mid), wd * 0.6), ac = 0.0, st = 2.1 * s1 * length(rd.xz), pw = 0.0012 * vKtz.x, cs = 7.2, lo = 0.0; vec2 rh = normalize(rd.xz), rg = vec2(0.0); if (wd < 0.35) { lo = 1.0; cs = 15.0; pr = 0.1 * (1.0 - sc); rg = vec2(rh.x * 0.857 - rh.y * 0.515, rh.x * 0.515 + rh.y * 0.857) * st * 0.5; } vec2 w0 = (vec2(gNoise(p * 0.012 + 50.0), gNoise(p * 0.012 + 80.0)) - 0.5) * 16.0;',
    '    if (pr > 0.004 && m0.g < 0.62) for (int k = 0; k < 7; k++) { float hh = 14.2 - 2.1 * float(k); vec3 q = vVp - rd * (hh * s1); vec2 g = vec2(q.x * 0.857 - q.z * 0.515, q.x * 0.515 + q.z * 0.857) + w0; float ry = floor((g.y + rg.y) / cs); g.x += cs * gHash(vec2(ry, 5.0)); vec2 id = vec2(floor((g.x + rg.x) / cs), ry); if (gHash(id + 71.0) > pr) continue;',
    '      float a = gHash(id + 3.0), b = gHash(id + 17.0), e = gHash(id + 41.0), H = 6.0 + 10.0 * a * (0.4 + 0.6 * b); vec2 f = g - (id + 0.5) * cs - (vec2(b, e) - 0.5) * 3.0; f = vec2(f.x * 0.857 + f.y * 0.515, f.y * 0.857 - f.x * 0.515);',
    '      float t = clamp(-dot(f, rh), 0.0, st), r; f += rh * t; hh -= 2.1 * t / st; float y = lo * fract(hh * 0.66 + b); r = (1.7 + 1.9 * e) * (1.0 - hh / H) * (1.0 + lo * 0.15 - 0.55 * y); float al = clamp((r - length(f)) / pw, 0.0, 1.0) * (1.0 - ac); if (al <= 0.0) continue;',
    '      tc += al * tl * mix(vec3(0.12, 0.15, 0.085), vec3(0.42, 0.46, 0.225), clamp(0.18 + 0.42 * dot(f / r, lh) + 0.5 * hh / H, 0.0, 1.0)) * (0.78 + 0.44 * b) * (1.0 + lo * 0.15 - 0.5 * y); ac += al; if (ac > 0.96) break; } tb *= 1.0 - ac; }',
    '  tc += tb; if (uVs > 0.0) { tc = mix(tc, vec3(0.62, 0.66, 0.7), 0.3 * wd * smoothstep(0.35, 0.75, mid)); mc = mix(mc, vec3(0.62, 0.66, 0.7), 0.42); }',
    // (autumn: the larches gold; winter: they are bare, grey-brown)
    '  if (uVa + uVs > 0.0) { vec3 zt = uVs > 0.0 ? vec3(1.1, 0.96, 0.95) : vec3(1.42, 1.02, 1.0); tc *= mix(vec3(1.0), zt, wd); mc *= zt; }',
    '  c = mix(tc, mix(c, mc, wd), fa);',
    // the road (level: lit as flat ground, not as the slope it is cut into) and the river's pale margin (with a little green in the picture); the water: darker in the deep, paler where it runs over the shallows, the sky in it at a low look
    '  c = mix(c, mix(vec3(0.577, 0.547, 0.495) * (sI * max(l.y, 0.0) + hI) / (sI * max(gd, 0.0) + hI), vec3(0.68, 0.66, 0.61), smoothstep(0.04, 0.12, m0.g)) * (1.0 + g1 * 0.3 + g2 * 0.4), smoothstep(0.16, 0.4, m0.b));',
    '  float wa = smoothstep(0.35, 0.62, m0.g); if (wa > 0.0) { float ru = gNoise(vec2(u * 0.05, dot(p, vec2(-0.571, 0.821)) * 0.22) + w1 * 2.0);',
    '  vec3 wc = mix(mix(vec3(0.235, 0.285, 0.235), vec3(0.36, 0.415, 0.35), smoothstep(0.35, 0.95, ru + g1 * 0.5) + 0.35 * (1.0 - smoothstep(0.62, 0.95, m0.g))), vec3(0.72, 0.76, 0.72), (0.14 + 0.34 * smoothstep(0.45, 0.7, big)) * smoothstep(0.7, 0.86, ru + g1 * 0.35 + g2 * 0.3)); float po = smoothstep(-556.0, -549.0, vVp.y); wc = mix(wc, vec3(0.86, 0.89, 0.9) * (0.7 + 0.45 * mid), po * smoothstep(0.999, 0.93, n.y) * (0.55 + 0.45 * smoothstep(0.35, 0.6, ru)));',   // (Karasu, above the river: white where it runs steeply)
    '  if (uVs > 0.0) wc = mix(vec3(0.6, 0.7, 0.78), vec3(0.84, 0.87, 0.92), smoothstep(0.3, 0.55, big * 0.6 + ru * 0.2 + g1 * 0.2));',   // (winter: the river under ice and snow, Sentinel-2, December to February 2022-2024)
    '  c = mix(c, mix(wc, uVh, pow(1.0 - max(-rd.y, 0.0), 5.0)) * (1.0 - smoothstep(-546.0, -535.0, vVp.y)), wa); }',
    // the shadows of the clouds, a few hundred metres across, drifting with the near ones (js/world.js, which darkens only the near materials)
  '  if (uCo.z > 0.0) { vec2 cq = p / 440.0 - uCo.xy * 0.25; float cn = kN(cq, 16.0) * 0.7 + kN(cq * 2.0 + 5.0, 32.0) * 0.3; c *= 1.0 - uCo.z * smoothstep(0.5, 0.62, cn); } diffuseColor.rgb = c; }'].join('\n');
  const ktvNizka = (g) => { for (const [a, b] of [['float f1 = 1.0 - smoothstep(420.0, 950.0, dz), f2 = 1.0 - smoothstep(260.0, 560.0, dz)', 'const float f1 = 0.0, f2 = 0.0; float f0 = 0.0'],   // (the low setting: no finest grain, single trees only near, their steps longer)
    ['fa = smoothstep(420.0, 1150.0, dz)', 'fa = smoothstep(260.0, 620.0, dz)'], ['k < 7;', 'k < 4;'], ['14.2 - 2.1 * float(k)', '12.8 - 3.6 * float(k)'], ['st = 2.1 * s1', 'st = 3.6 * s1'], ['hh -= 2.1 * t / st', 'hh -= 3.6 * t / st']]) { if (g.indexOf(a) < 0) throw new Error('ktvNizka: ' + a); g = g.replace(a, b); } return g; };
  // rain and snowfall: the single trees of the walls beyond the river, behind the rain, the snow and the low cloud, looked for at four heights instead of seven, and less far
  const ktvDez = (g) => { for (const [a, b] of [['fa = smoothstep(420.0, 1150.0, dz)', 'vk = (uVd > 0.5 || uVs > 0.0 && sI < 0.75) ? 3.6 : 2.1, fa = (uVd > 0.5 || uVs > 0.0 && sI < 0.75) ? smoothstep(320.0, 760.0, dz) : smoothstep(420.0, 1150.0, dz)'], ['{ float hh = 14.2 - 2.1 * float(k);', '{ if (k > 3 && (uVd > 0.5 || uVs > 0.0 && sI < 0.75)) break; float hh = ((uVd > 0.5 || uVs > 0.0 && sI < 0.75) ? 12.8 : 14.2) - vk * float(k);'],
    ['st = 2.1 * s1', 'st = vk * s1'], ['hh -= 2.1 * t / st', 'hh -= vk * t / st']]) { if (g.indexOf(a) < 0) throw new Error('ktvDez: ' + a); g = g.replace(a, b); } return g; };
  const KT_V = new WeakMap(), KT_FAR = { configurable: true, enumerable: true, get() { return KT_V.get(this)[0]; }, set(v) { const q = KT_V.get(this); q[0] = v; q[1](v); } };   // (an accessor that holds nothing of the world: V8 keeps it in the shape of `out`, shared by all the tracks, docs/nestabilni-testi.md, 51)
  function ktDolina(out, Q) {
    KT_V.set(out.dyn, [null, (v) => { if (!v || !v.hz) return; v.bel = [0.4, -90, 40];
      if (typeof document !== 'undefined' && T.def.dolV) ktDaljava(out, v, Q); }]);
    Object.defineProperty(out.dyn, 'irFar', KT_FAR);   // (without a canvas, in the tests, the shared one stays)
  }
  function ktDaljava(out, v, Q) {
    const lo = LOD.tier === 0, P = KT, D = P.D, V = T.def.dolV, xE = D.x0 + (D.nx - 1) * D.cell, zE = D.z0 + (D.nz - 1) * D.cell, tb = atob(V.b64), H = new Float32Array(V.nx * V.nz);
    for (let k = 0; k < H.length; k++) H[k] = V.lo + (tb.charCodeAt(2 * k) * 256 + tb.charCodeAt(2 * k + 1)) * V.step;
    const bil = (a, g, x, z) => { const fx = clamp((x - g.x0) / g.cell, 0, g.nx - 1.001), fz = clamp((z - g.z0) / g.cell, 0, g.nz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j, k = j * g.nx + i;
      return (a[k] * (1 - u) + a[k + 1] * u) * (1 - w) + (a[k + g.nx] * (1 - u) + a[k + g.nx + 1] * u) * w; };
    const hy = (x, z) => ((x < xE && z <= zE) || z < V.z0 ? bil(P.dem, D, x, z) : bil(H, V, x, z));
    const kD = (x, z) => { let d = 1e9; for (const a of KTST) for (let k = 0; k + 3 < a.length; k += 2) { const ex = a[k + 2] - a[k], ez = a[k + 3] - a[k + 1], t = clamp(((x - a[k]) * ex + (z - a[k + 1]) * ez) / (ex * ex + ez * ez), 0, 1); d = Math.min(d, Math.hypot(a[k] + ex * t - x, a[k + 1] + ez * t - z)); } return clamp(1.7 - d / 38, 0, 1); };   // (how near to a cliff's line)
    const pos = [], nor = [], col = [], sto = [], skl = [], idx = [], L0 = P.L, c0 = P.lc;
    const grid = (xa, za, nx, nz, s) => { const o = pos.length / 3; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = xa + i * s, z = za + j * s, h = hy(x, z);
      const a = (hy(x - s, z) - hy(x + s, z)) / (2 * s), b = (hy(x, z - s) - hy(x, z + s)) / (2 * s), l = 1 / Math.sqrt(a * a + 1 + b * b), c = ktCol(x, z, h, l * 0.96, 99);
      pos.push(x, h, z); nor.push(a * l, l, b * l); col.push(c[0], c[1], c[2]); sto.push(c[4]); skl.push(kD(x, z)); if (i && j) { const k = o + j * nx + i; idx.push(k - nx - 1, k - 1, k - nx, k - nx, k - 1, k); } } };
    P.L = { x0: -1e5, z0: -1e5, nx: 4, nz: 4, cell: 1e5 }; P.lc = new Uint8Array(16).fill(2);   // (open slopes everywhere: the woods, the scree and the water come from the picture)
    try { KTR = Q; grid(D.x0 + 28 * D.cell, D.z0 + 10 * D.cell, 61, 89, D.cell); grid(xE, V.z0, V.nx - 1, V.nz, V.cell); } finally { KTR = null; P.L = L0; P.lc = c0; }
    const geo = new THREE.BufferGeometry(), at = (n, a, s) => geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
    at('position', pos, 3); at('normal', nor, 3); at('color', col, 3); at('aSt', sto, 1); at('aKl', skl, 1); geo.setIndex(idx);
    // the picture: red the land cover (wood 1, scree 0, between them everything else), green the water, blue its margin and the road
    const n = KTV.n, w = KTV.w / 16, h = KTV.h / 16, lv = ktRle(V.lc), c1 = document.createElement('canvas'), c2 = document.createElement('canvas'); c1.width = w; c1.height = h; c2.width = c2.height = n;
    let g = c1.getContext('2d'); const im = g.createImageData(w, h);
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const x = KTV.x0 + i * 16 + 8, z = KTV.z0 + j * 16 + 8, a = Math.floor((x - V.lc.x0) / 16), b = Math.floor((z - V.lc.z0) / 16);
      const q = a < 0 ? ktLC(x, z) : b >= 0 && a < V.lc.nx && b < V.lc.nz ? lv[b * V.lc.nx + a] : 2; im.data[k] = q === 1 ? 255 : q === 4 ? 0 : 128; im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0); g = c2.getContext('2d'); g.drawImage(c1, 0, 0, n, n); g.globalCompositeOperation = 'lighter'; g.setTransform(n / KTV.w, 0, 0, n / KTV.h, -KTV.x0 * n / KTV.w, -KTV.z0 * n / KTV.h);
    g.fillStyle = '#0f0'; g.strokeStyle = '#037'; g.lineWidth = 9;
    for (const a of T.def.river.polys.concat(V.voda)) { g.beginPath(); for (let k = 0; k < a.length; k += 2) g.lineTo(a[k], a[k + 1]); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = '#0f0'; g.lineJoin = g.lineCap = 'round'; for (const [a, b] of [[KTPO, 5], [KTSL, 9]]) { g.lineWidth = b; g.beginPath(); for (let k = 0; k < a.length; k += 2) g.lineTo(a[k], a[k + 1]); g.stroke(); } g.lineWidth = 9;   // (Karasu, wider where it falls)
    g.strokeStyle = '#00f'; g.beginPath(); for (let i = 0; i < T.N; i += 2) g.lineTo(T.px[i], T.pz[i]); g.stroke();
    const tx = new THREE.CanvasTexture(c2); tx.flipY = false; tx.anisotropy = 4; out.ownTex.push(tx);
    const U = { uVm: { value: tx }, uVb: { value: new THREE.Vector4(KTV.x0, KTV.z0, 1 / KTV.w, 1 / KTV.h) }, uVr: { value: new THREE.Vector2(230, 260) }, uVh: { value: new THREE.Color() }, uVk: { value: new THREE.Vector2(0.2, 0.2) }, uVc: { value: new THREE.Vector3() }, uCo: { value: new THREE.Vector3() }, uVs: { value: 0 }, uVa: { value: 0 }, uVd: { value: 0 } };
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, { uStr: { value: 0 }, uSd: { value: new THREE.Vector2(1, 0) } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSt; attribute float aKl; varying float vVs; varying vec3 vVp; varying vec3 vVn; varying vec2 vKtz; uniform vec2 uVr;').replace('#include <project_vertex>', [
        'vVp = transformed; vVn = normal; vVs = aKl; transformed.y -= 15.0 * (1.0 - smoothstep(110.0, 225.0, length((modelViewMatrix * vec4(transformed, 1.0)).xyz)));',   // (under the near ground, so that its coarse edges never look over it)
        '#include <project_vertex>', 'vKtz = vec2(-mvPosition.z, aSt);',   // (and its depth past the near world, inside the camera's far plane)
        '{ float zv = uVr.x + (uVr.y - uVr.x) * (1.0 - exp(-max(length(mvPosition.xyz) - 150.0, 0.0) / 2500.0)); gl_Position.z = (mvPosition.z < -1.0 ? projectionMatrix[3][2] / zv - projectionMatrix[2][2] : 0.999) * gl_Position.w; }'].join('\n'));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vVp; varying vec3 vVn; varying vec2 vKtz; varying float vVs; uniform vec3 uCo; uniform float uVs; uniform float uVa; uniform float uVd; uniform vec2 uVr; uniform vec2 uVk; uniform vec3 uVh; uniform vec3 uVc; uniform vec4 uVb; uniform sampler2D uVm;\n' + GRASS_GLSL + '\n' + KTV_OBL)
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat ktMg = 0.0; if (uVd > 0.0) { vec2 mq = vVp.xz / 550.0 - uCo.xy * 0.2 + vec2(vVp.y * 0.0012, 0.0); float mn = kN(mq, 64.0) * 0.68 + kN(mq * 3.0 + 9.0, 64.0) * 0.32, mb = mix(-420.0, 60.0, smoothstep(0.28, 0.66, mn)); ktMg = smoothstep(mb - 70.0, mb + 90.0, vVp.y); }\n'
        // (rain: in the thick of the low cloud, where at most a fifth of the slope still shows through, only its wood, scree and bare ground in their mean tones)
        + 'if (uVd > 0.5 && ktMg > 0.9) { float m = texture2D(uVm, (vVp.xz - uVb.xy) * uVb.zw).r; vec3 c = diffuseColor.rgb * vec3(0.987, 0.926, 0.926); c = mix(c, vec3(0.57, 0.546, 0.504), 0.62 * (1.0 - smoothstep(0.14, 0.36, m))); diffuseColor.rgb = mix(c, vec3(0.235, 0.27, 0.145), smoothstep(0.64, 0.84, m)); } else\n' + (lo ? ktvNizka(KTV_GLSL) : ktvDez(KTV_GLSL))).replace('#include <fog_fragment>', ['gl_FragColor.rgb = mix(gl_FragColor.rgb, uVh, uVk.x + (1.0 - uVk.x) * uVk.y * (1.0 - exp(-max(vKtz.x - uVr.x, 0.0) / 1500.0)));',
          // rain: the low cloud reaches down the walls (Yailyu, the nearest weather station, in rain, May to September 2021-2024: overcast, its base at 1280 m, in a quarter of the reports at 930 m or lower)
          '  if (uVd > 0.0) { gl_FragColor.rgb = mix(gl_FragColor.rgb, uVh * 1.04, uVd * 0.88 * ktMg); }'].join('\n')); };
    m.customProgramCacheKey = () => 'ktDalj' + (lo ? 'L' : ''); m.userData.noCloud = m.userData.noVz = true;
    const M = v.mesh; M.geometry.dispose(); M.material.dispose(); M.geometry = geo; M.material = m; M.renderOrder = 40; M.userData.rob = true; M.onBeforeRender = () => {};   // (last of the solid things: only where nothing near covers it; rob: its coarse slopes under and over the near ground are no roof for the search for the animals' places)
    // the haze of the near world: set before anything of it is drawn (a mesh of nothing, first in the order), put back when the picture is done
    const S = new THREE.Mesh(new THREE.BufferGeometry(), m); S.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); S.geometry.setDrawRange(0, 0); S.frustumCulled = false; S.renderOrder = -49; S.name = 'dolina-meglica'; M.add(S);
    S.onBeforeRender = (r, sc, cam) => { const f = sc && sc.fog; if (!f || !cam || !cam.isPerspectiveCamera) return;
      const W = out.dyn.wet && out.dyn.wet.ground, zt = cam.far - 28, n0 = f.near, f0 = f.far, F = f0 * (1 + 2 * clamp((f0 / (cam.far - 40) - 0.55) / 0.45, 0, 1)), t = clamp((zt - n0) / (F - n0), 0, 1);
      U.uVr.value.set(zt, cam.far - 6); U.uVh.value.copy(f.color); U.uVk.value.set(t * t * (3 - 2 * t), W ? 0.22 + 1.5 * (1 - W.color.r) : 0.22); U.uVc.value.setFromMatrixPosition(cam.matrixWorld); if (W) m.color.copy(W.color);
      const C = out.dyn.clouds, R = out.asphaltMat, dz = W ? clamp((1 - W.color.r) * 4, 0, 1) : 0; if (C) U.uCo.value.set(C.O.value.x, C.O.value.y, C.K.value * 2);
      U.uVa.value = KTSE.value === 1 ? 1 : 0; U.uVs.value = R && R.userData.snowMap && R.map === R.userData.snowMap ? 1 : 0; U.uVd.value = U.uVs.value ? 0 : dz;   // (winter: the road's picture is the snow's, js/render.js, seasonWorld)
      const post = sc.onAfterRender; if (post.ktV) return; f.far = F;
      const back = sc.onAfterRender = function () { f.near = n0; f.far = f0; sc.onAfterRender = post; return post.apply(this, arguments); }; back.ktV = true; };
    v.upd = (V2, cam) => { M.visible = !!cam; };
  }
  function buildKatu(scene, tex, opts) {
    const R = rng(7811), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: ktGround, camFloor: ktGround, props: [], farClip: true, ownTex: [] };
    ktPrep(); vrStubs();   // (the side roads: the ground levelled under them, ktHx)
    const P = KT, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base, sTop = sStart + (def.top || 0), sBot = sStart + (def.bottom || 0);
    // the buildings (def.bld [x, z, length, width, angle, kind]; kind 0 log cabin or house, 1 yurt, 2 kiosk or cafe, 3 shed or privy): the ones clear of
    // the road (the hairpins were widened) and of the river; each gets a level plot (pushed before the terrain is sampled)
    const blds = [];
    for (const b of def.bld || []) {
      let [x, z, L, W, ang, kind] = b; if (kind === 1) L = W = Math.max(4.4, Math.min(6, (L + W) / 2));
      const c = Math.cos(ang), s = Math.sin(ang), clear = () => { for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const px = x + c * u - s * v, pz = z + s * u + c * v, n = ktNear(px, pz);
        if ((n.i >= 0 && n.dd < 2) || ktRiv(px, pz) > -3) return false; } return true; };
      if (clear()) blds.push({ x, z, L, W, ang, kind });
    }
    for (const b of blds) { b.pad = { x: b.x, z: b.z, r: Math.hypot(b.L, b.W) / 2 + 0.8, b: 8, h: ktHx(b.x, b.z) }; P.pads.push(b.pad); }
    // the car parks: at the top beside the road where the viewpoints are (OpenStreetMap: def.pois.parking), at the foot by the camp's gate; level gravel
    const parks = [];
    for (const pk of (def.pois && def.pois.parking) || []) { const g = pk.g; let cx = 0, cz = 0; for (const p of g) { cx += p[0] / g.length; cz += p[1] / g.length; }
      const i = T.nearestIdx(cx, cz), lat = (cx - T.px[i]) * T.nx[i] + (cz - T.pz[i]) * T.nz[i], side = lat > 0 ? 1 : -1, bar = side > 0 ? T.br[i] : T.bl[i];
      const off = Math.max(Math.abs(lat), bar + 10), x = T.px[i] + T.nx[i] * side * off, z = T.pz[i] + T.nz[i] * side * off, r = clamp(Math.sqrt(g.length > 2 ? 900 : 250), 9, 18);
      const pad = { x, z, r, b: 14, h: T.hy[i] - 0.25, i, side, park: true }; P.pads.push(pad); parks.push(pad); }
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (ouCutMat: the trees and buildings between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV; matV.userData.noVz = true;
    const excl = [], eh = new Map(), EHC = 32;   // tree exclusion circles (buildings, crowds, plots), hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    stubExcl(exclPush);   // (nothing grows or stands on the side roads)
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    for (const p of parks) exclPush(p.x, p.z, p.r + 3);
    out.marks = {};   // (where the landmarks stand: the tests look for them)
    KTR = null; KTR = ktRastje(def); ktDolina(out, KTR);   // (Realizem G: before anything is coloured)

    /* ---- the strips of terrain along both sides of the road (KTSW; on the ladder across to the other leg): their cross-sections from the verge's edge
       out (exact: ktHx), each point's normal (from its neighbours across and along) and colour; the grid's vertices under them marked (G.sm: pushed
       down) before the tiles are made ---- */
    let tipFill = null;   // (the bank on the inside of a hairpin: drawn with the barriers)
    const SK = 9, sX = [[], []];   // (SK: the points over the first KTSW of a cross-section; a wider one, across the ladder, one more every 3 m or less)
    {
      const G = P.G;
      for (let si = 0; si < 2; si++) { const side = si ? 1 : -1;
        const Wa = new Float32Array(N), ga = new Float32Array(N), ha = new Float32Array(N), Ea = new Float32Array(N);
        for (let i = 0; i < N; i++) { ga[i] = ktGap(i, side); ha[i] = KTGAP.h; Wa[i] = ktStripW(i, side, ga[i]); }
        for (let i = 1; i < N; i++) Wa[i] = Math.min(Wa[i], Wa[i - 1] + 3);   // (the width changes by 3 m a sample at most: two cross-sections far apart in width
        for (let i = N - 2; i >= 0; i--) Wa[i] = Math.min(Wa[i], Wa[i + 1] + 3);   // would be joined by long thin triangles across the face)
        for (let i = 0; i < N; i++) Ea[i] = Wa[i] < 0.3 ? 0 : ktStripE(i, side, ga[i], Wa[i]);
        for (let i = 1; i < N; i++) Ea[i] = Math.min(Ea[i], Ea[i - 1] + 1.5); for (let i = N - 2; i >= 0; i--) Ea[i] = Math.min(Ea[i], Ea[i + 1] + 1.5);
        for (let i = 0; i < N; i++) {
          const bar = side > 0 ? T.br[i] : T.bl[i], o = bar + 1.9;
          const gp = ga[i], gh = ha[i], W = Wa[i]; if (W < 0.3) continue;   // (across to the other leg of the ladder: its strip covers the same, drawn behind this one if it is the upper leg)
          const W1 = Math.min(W, KTSW), nk = SK + (W > KTSW + 0.01 ? Math.ceil((W - KTSW) / 3) : 0), X = []; X.u = [];
          for (let k = 0; k < nk; k++) { const d = k < SK ? W1 * k / (SK - 1) : KTSW + (W - KTSW) * (k - SK + 1) / (nk - SK), q = o + d, x = T.px[i] + T.nx[i] * side * q, z = T.pz[i] + T.nz[i] * side * q;
            const y = k ? ktHx(x, z) : T.hy[i] + ktVergeEnd(i, side); X.push([x, y, z, 1.9 + d, 0, 1, 0, 0, 0, k ? KTN.dd : 1.9]); X.u.push(d / W); }   // (from the verge's edge, as high as the verge ends;
          // [9]: beyond the nearest barrier, for its colour: the same where the other leg's strip covers it too)
          X.meet = gp - 3.5 <= KTMW && W >= gp - 3.5 - 0.01; X.up = X.meet && gh < T.hy[i];   // (meet: it reaches the other leg; else its outer edge tucked under the grid, which lies over it there)
          X.in = nk - (X.meet ? 1 : 2);   // (the last point the grid under it is pushed down to)
          if (!X.meet && Ea[i] < 1) X[nk - 1][1] -= 0.6;
          else if (!X.meet) { X[nk - 1][1] -= 0.1;   // (on past it, deeper and deeper under the grid: no trench where the grid comes up)
            for (let k = 1; k <= 3; k++) { const e = Ea[i] * k / 3, q = o + W + e, x = T.px[i] + T.nx[i] * side * q, z = T.pz[i] + T.nz[i] * side * q; X.push([x, ktHx(x, z) - 0.1 - 0.1 * k, z, 1.9 + W + e, 0, 1, 0, 0, 0, KTN.dd]); X.u.push(1 + e / KTEX); } }
          sX[si][i] = X;
        }
        for (let i = 0; i < N; i++) { const X = sX[si][i]; if (!X) continue;   // normals (up) and colours
          for (let k = 0; k < X.length; k++) {
            const p = X[k], d = p[3] - 1.9, pa = X[Math.max(0, k - 1)], pb = X[Math.min(X.length - 1, k + 1)], ra = sX[si][i - 1] ? ktStripD(sX[si][i - 1], d) : p, rb = sX[si][i + 1] ? ktStripD(sX[si][i + 1], d) : p;   // (along: as far out)
            const ux = pb[0] - pa[0], uy = pb[1] - pa[1], uz = pb[2] - pa[2], vx = rb[0] - ra[0], vy = rb[1] - ra[1], vz = rb[2] - ra[2];
            let cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; if (cy < 0) { cx = -cx; cy = -cy; cz = -cz; } const cl = Math.hypot(cx, cy, cz) || 1;
            p[4] = cx / cl; p[5] = cy / cl; p[6] = cz / cl; const c = ktCol(p[0], p[2], p[1], p[5], p[9]); p[7] = c[0]; p[8] = c[1]; p[9] = c[2];
          }
        }
        for (let i = 0; i + 1 < N; i++) { const A = sX[si][i], B = sX[si][i + 1]; if (!A || !B) continue;   // the grid's vertices under the strip, the verge and this half of the road
          const ka = A.in, kb = B.in;   // (not under the tucked outer edge: the grid, as it is, covers that)
          const poly = [[T.px[i], T.pz[i]], [A[ka][0], A[ka][2]], [B[kb][0], B[kb][2]], [T.px[i + 1], T.pz[i + 1]]];   // (from the centre line: none of the grid's triangles reaching from the verge up a face over the strip)
          let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
          for (let b = Math.max(0, Math.ceil((z0 - G.z0) / KTC)); b <= Math.min(G.nz - 1, Math.floor((z1 - G.z0) / KTC)); b++) for (let a = Math.max(0, Math.ceil((x0 - G.x0) / KTC)); a <= Math.min(G.nx - 1, Math.floor((x1 - G.x0) / KTC)); a++)
            if (inPoly(poly, G.x0 + a * KTC, G.z0 + b * KTC)) G.sm[b * G.nx + a] = 1;
        }
      }
      for (let k = 0; k < G.sm.length; k++) if (G.sm[k]) {   // (2: all its neighbours under the strips too: deeper)
        const i = k % G.nx, j = (k - i) / G.nx; let all = i > 0 && j > 0 && i < G.nx - 1 && j < G.nz - 1;
        for (let b = -1; b <= 1 && all; b++) for (let a = -1; a <= 1; a++) if (!G.sm[k + b * G.nx + a]) { all = false; break; }
        if (all) G.sm[k] = 3; }
      for (let k = 0; k < G.sm.length; k++) if (G.sm[k] === 3) G.sm[k] = 2;
      G.h.fill(NaN);   // (any height asked for before: again, under the strips pushed down)
    }

    /* ---- terrain tiles, the strips along the road, the river ---- */
    let nFar = 0;
    const WIND = out.dyn.wind = { value: 0 };   // (World.update: the crowns and the clumps sway)
    // The big sheets of ground are drawn after everything that stands on them or lies nearer (renderOrder 28 the rock faces, 29 the banks above the road,
    // 30 the verges, 31 the banks below it, 32 the terrain, 40 the valley): what is covered is then not shaded first. The picture stays the same but for single pixels along the edges.
    const wt = { value: 1 }, tMat = ktGrassLook(pkGroundMat(), wt), SL = API.sled(T, { ground: ktHx, gCol: ktGCol, rob: (i, side) => { const X = sX[side > 0 ? 1 : 0][i]; return X ? X[0].slice(4, 10) : null; } });   // (js/world-sled.js: no ditch and no edge on the barrier's line where no barrier stands; the strip along the road joins on)
    const gMat = ktGrassLook(SL ? SL.mat() : new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true }));   // terrain tiles (the grit fades on steep faces) / verge ribbons (the rain darkens both alike: wt)
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = ktTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;   // (G.on: the full tiles, which get the forest)
        const m = new THREE.Mesh(ktTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 32; grp.add(m);
      }
      // the strips along the road (both sides, 80 samples a mesh), drawn from both sides (past the edge of a leg of the ladder: the face under it)
      const sMat = ktGrassLook(pkGroundMat(), wt); sMat.side = THREE.DoubleSide;
      const sMatU = ktFaceLook(ktGrassLook(pkGroundMat(), wt)); sMatU.side = THREE.DoubleSide; sMatU.polygonOffset = true; sMatU.polygonOffsetFactor = 1; sMatU.polygonOffsetUnits = 4;   // (the upper leg's strip, where it overlaps the lower one's: behind it)
      // (odločitev 24. 12.: how much of a rock face a strip's point is, 0 at the road's edge, at the strip's far end and on gentle ground; the
      //  triangles with a corner of 0.15 or more are drawn as rock below, ktSkala, and left out of the strip's own mesh: no more triangles than before)
      const ktW = (si, i, k) => { const X = sX[si][i]; return k === 0 || k >= (X.meet ? X.length - 1 : X.in) || !sX[si][i - 1] || !sX[si][i + 1] ? 0 : sstep(0.84, 0.62, X[k][5]); };
      const ktRk = (si, i, a, j, b, l, c) => Math.max(ktW(si, i, a), ktW(si, j, b), ktW(si, l, c)) >= 0.15;
      const hs = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return v - Math.floor(v); };
      const ROCK = [[0.47, 0.455, 0.435], [0.5, 0.46, 0.41], [0.58, 0.54, 0.475], [0.36, 0.345, 0.33]], gl = KTR && KTR.golo || [1, 1, 1], rk = [0, 0, 0];
      const led = (x, y, z) => { const l = (y + 1.4 * P.n3(x * 0.13, z * 0.13)) / 1.9; return l - Math.floor(l); };
      const rkAt = (x, y, z, h) => { const q0 = sstep(0.4, 0.66, P.n6(x + y * 0.6, z - y * 0.45)), odd = h > 0.9 ? ROCK[2] : h < 0.12 ? ROCK[3] : null;   // (into rk: grey to warm grey in patches some metres wide, a facet here and there lighter or darker)
        for (let q = 0; q < 3; q++) { rk[q] = lerp(ROCK[0][q], ROCK[1][q], q0); if (odd) rk[q] = lerp(rk[q], odd[q], 0.3); } };
      for (let c0 = 0; c0 < N - 1; c0 += 80) for (const up of [false, true]) {
        const pos = [], nor = [], col = [], uvs = [], stp = [], skl = [], idx = [];
        for (let si = 0; si < 2; si++) {
          const vi = new Map(), put = (i, k) => { const key = i * 64 + k; let q = vi.get(key); if (q != null) return q; const p = sX[si][i][k]; q = pos.length / 3;
            pos.push(p[0], p[1], p[2]); nor.push(p[4], p[5], p[6]); col.push(p[7], p[8], p[9]); uvs.push(p[0] / 10, -p[2] / 10); stp.push(sstep(0.78, 0.5, p[5]));
            if (up) { rkAt(p[0], p[1], p[2], 0.5); const v = 0.84 + 0.2 * led(p[0], p[1], p[2]); skl.push(rk[0] * v * gl[0], rk[1] * v * gl[1], rk[2] * v * gl[2], sstep(0.86, 0.72, p[5]) * (k ? 1 : 0.6)); }   // (the upper leg's face: the same rock over it, its shape as it is; all of it from about 45 degrees up, a little earth under its upper edge)
            vi.set(key, q); return q; };
          for (let i = c0; i < Math.min(c0 + 80, N - 1); i++) {
            const A = sX[si][i], B = sX[si][i + 1]; if (!A || !B || A.up !== up) continue;
            const ex = A[1][0] - A[0][0], ez = A[1][2] - A[0][2], fx = B[0][0] - A[0][0], fz = B[0][2] - A[0][2], fr = ez * fx - ex * fz > 0;   // (its front up)
            const tri = (p, q, r) => { if (fr) idx.push(p, q, r); else idx.push(p, r, q); };
            for (let a = 0, b = 0; a < A.length - 1 || b < B.length - 1;) {   // (the two cross-sections zipped by their u: the same number of points or not)
              if (b === B.length - 1 || (a < A.length - 1 && A.u[a + 1] <= B.u[b + 1])) { if (up || !ktRk(si, i, a, i, a + 1, i + 1, b)) tri(put(i, a), put(i, a + 1), put(i + 1, b)); a++; }
              else { if (up || !ktRk(si, i, a, i + 1, b + 1, i + 1, b)) tri(put(i, a), put(i + 1, b + 1), put(i + 1, b)); b++; }
            }
          }
        }
        if (!idx.length) continue;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('steep', new THREE.Float32BufferAttribute(stp, 1)); if (up) g.setAttribute('skal', new THREE.Float32BufferAttribute(skl, 4)); g.setIndex(idx); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, up ? sMatU : sMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = up ? 29 : 31; m.name = 'roadStrip'; grp.add(m);
      }
      /* (odločitev 24. 12., samo videz) the steep faces along the road and between the legs of the ladder as creased brown-grey rock with
         edges and ledges: the lower strips' steep triangles (ktRk above) drawn here instead of in the strip's mesh, each a flat facet of its
         own grey or brown, its corners pushed out along the face's normal by up to ~0.6 m: a hash of the place and a sawtooth of the height
         (steps about 1.9 m apart, their line waved by the noise), so the face breaks into ledges with a shaded foot. A corner below 0.15 of
         rock stays where it was, so the rock meets the strip's own triangles without a gap. Heights, ktGround, the road, the verges and the
         barriers the same; the upper leg's strip keeps its shape, the rock is only laid over it (skal). */
      {
        const at = (si, i, k) => { const p = sX[si][i][k], w = ktW(si, i, k), u = Math.max(0, w - 0.15) / 0.85, d = u * (0.05 + 0.24 * hs(p[0], p[1], p[2]) + 0.32 * led(p[0], p[1], p[2]));
          return [p[0] + p[4] * d, p[1] + p[5] * d, p[2] + p[6] * d, w, p]; };
        let pos = [], nor = [], col = [], uvs = [], stp = [], skl = [], nSk = 0;
        const facet = (a, b, c) => {
          let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
          const l = Math.hypot(nx, ny, nz); if (l < 1e-7) return; if (ny < 0) { const t = b; b = c; c = t; nx = -nx; ny = -ny; nz = -nz; } nx /= l; ny /= l; nz /= l;
          const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, cz = (a[2] + b[2] + c[2]) / 3, h = hs(cx, cy, cz);
          rkAt(cx, cy, cz, h);
          const v0 = 0.965 + 0.07 * hs(cz, cx, cy), l0 = led(cx, cy, cz), lg = 1 - 0.45 * sstep(0.72, 0.92, ny);
          for (const q of [a, b, c]) {   // (a corner without rock: the strip's own colour and normal, so no line where the two meet)
            const p = q[4], t = sstep(0.08, 0.4, q[3]) * lg, f = 0.7 * t, e = 1 - f, v = v0 * (0.84 + 0.1 * (l0 + led(q[0], q[1], q[2])));
            const mx = p[4] * e + nx * f, my = p[5] * e + ny * f, mz = p[6] * e + nz * f, ml = Math.hypot(mx, my, mz) || 1;
            pos.push(q[0], q[1], q[2]); nor.push(mx / ml, my / ml, mz / ml); col.push(p[7], p[8], p[9]); uvs.push(q[0] / 10, -q[2] / 10); stp.push(sstep(0.78, 0.5, p[5]));
            skl.push(rk[0] * v * gl[0], rk[1] * v * gl[1], rk[2] * v * gl[2], t); }
          nSk++; };
        const kMat = ktFaceLook(ktGrassLook(pkGroundMat(), wt)); kMat.userData.noVz = true; kMat.side = THREE.DoubleSide;
        const flush = () => { if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('steep', new THREE.Float32BufferAttribute(stp, 1)); g.setAttribute('skal', new THREE.Float32BufferAttribute(skl, 4)); g.computeBoundingSphere();
          const m = new THREE.Mesh(g, kMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 28; m.name = 'ktSkala'; grp.add(m); pos = []; nor = []; col = []; uvs = []; stp = []; skl = []; };
        for (let c0 = 0; c0 < N - 1; c0 += 160) {
          for (let si = 0; si < 2; si++) for (let i = c0; i < Math.min(c0 + 160, N - 1); i++) {
            const A = sX[si][i], B = sX[si][i + 1]; if (!A || !B || A.up) continue;
            for (let a = 0, b = 0; a < A.length - 1 || b < B.length - 1;) {
              if (b === B.length - 1 || (a < A.length - 1 && A.u[a + 1] <= B.u[b + 1])) { if (ktRk(si, i, a, i, a + 1, i + 1, b)) facet(at(si, i, a), at(si, i, a + 1), at(si, i + 1, b)); a++; }
              else { if (ktRk(si, i, a, i + 1, b + 1, i + 1, b)) facet(at(si, i, a), at(si, i + 1, b + 1), at(si, i + 1, b)); b++; }
            }
          }
          flush();
        }
        out.skala = nSk;   // (the rock's facets: docs/proge/katu.md)
      }
      // the Chulyshman: a 5 m grid at its sloping level wherever the ground lies below it, its dull grey-green water (Sentinel-2, clear summer days 2022-2024): pale over the gravel
      // of the shallows, darker in the stream, the sky mirrored in patches; the shore band with its foam along the banks
      if (P.riv.length) {
        const WO = { len: 1.3, amp: 1.1, refl: 0.4, land: 0.5, shal: 0.45, lap: 0.6, surf: 0 }, wMat = waterMat(tex, Object.assign({ vc: true }, WO));
        const deep = [0.24, 0.33, 0.27], shal = [0.44, 0.5, 0.42], sky = [0.42, 0.5, 0.49], cs = 5, near = (x, z) => ktDist(x, z) < 470;
        const g = new GB(true), uv = (q) => [q[0] / 14, -q[2] / 14], cc = new Map();
        const wc = (x, z) => { const k = Math.round(x) * 100003 + Math.round(z); let c = cc.get(k); if (c) return c; const e = ktRiv(x, z), ks = 0.4 * sstep(0.55, 0.8, P.n2(x * 2.2, z * 2.2)); c = [0, 1, 2].map(q => lerp(lerp(shal[q], deep[q], sstep(3, 14, e)), sky[q], ks)); cc.set(k, c); return c; };
        for (const r of P.riv) {
          const x0 = Math.max(P.x0, r.x0 - 10), z0 = Math.max(P.z0, r.z0 - 10), x1 = Math.min(P.x0 + (P.G.nx - 1) * KTC, r.x1 + 10), z1 = Math.min(P.z0 + (P.G.nz - 1) * KTC, r.z1 + 10);
          for (let z = z0; z < z1; z += cs) for (let x = x0; x < x1; x += cs) {
            if (!near(x + cs / 2, z + cs / 2) || ktRiv(x + cs / 2, z + cs / 2) < -4) continue;
            let wet = false; for (const [a, b] of [[0, 0], [cs, 0], [0, cs], [cs, cs]]) if (ktGround(x + a, z + b) < ktLevel(x + a, z + b) + 0.3) wet = true;
            if (!wet) continue;
            const A = [x, ktLevel(x, z), z], B = [x + cs, ktLevel(x + cs, z), z], C = [x + cs, ktLevel(x + cs, z + cs), z + cs], D = [x, ktLevel(x, z + cs), z + cs];
            g.quadUp(A, B, C, D, [wc(A[0], A[2]), wc(B[0], B[2]), wc(C[0], C[2]), wc(D[0], D[2])], [uv(A), uv(B), uv(C), uv(D)]);
          }
        }
        if (!g.empty) { const m = new THREE.Mesh(g.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); out.dyn.water = tex.water;
          // winter: ice under snow in place of the water (Sentinel-2: from December to March), drawn only then
          const ice = new THREE.Mesh(m.geometry, ktIce(new THREE.MeshLambertMaterial({ color: 0xffffff }))); ice.position.y = 0.09; ice.receiveShadow = true; ice.matrixAutoUpdate = false; ice.updateMatrix(); root.add(ice);
          Object.defineProperty(ice, 'visible', { get: () => KTSE.value === 2, set() {} }); Object.defineProperty(m, 'visible', { get: () => KTSE.value !== 2, set() {} });
          // the shore band along the banks (the foam lapping, the paler shallows): the waterline of the ground against the sloping water (the ground's
          // height above the water's there; dry far from the banks and outside the corridor), the band then laid at the water's own level
          const G = P.G, rel = (i, j) => { const x = G.x0 + i * KTC, z = G.z0 + j * KTC; return !near(x, z) || ktRiv(x, z) < -12 ? 10 : ktGH(i, j) - ktLevel(x, z); }, bands = [];
          for (const r of P.riv) {
            const i0 = Math.max(0, Math.floor((r.x0 - 20 - G.x0) / KTC)), j0 = Math.max(0, Math.floor((r.z0 - 20 - G.z0) / KTC)), i1 = Math.min(G.nx - 1, Math.ceil((r.x1 + 20 - G.x0) / KTC)), j1 = Math.min(G.nz - 1, Math.ceil((r.z1 + 20 - G.z0) / KTC));
            const b = shoreBand(G.x0 + i0 * KTC, G.z0 + j0 * KTC, G.x0 + i1 * KTC, G.z0 + j1 * KTC, 0, waterline(rel, G.x0, G.z0, KTC, i0, i1, j0, j1, 0), 14, { col: (x, z) => wc(x, z) });
            if (b) { const pp = b.attributes.position; for (let k = 0; k < pp.count; k++) pp.setY(k, ktLevel(pp.getX(k), pp.getZ(k)) + 0.015); b.computeBoundingSphere(); bands.push(b); }
          }
          const nS = root.children.length; addShore(root, mergeBands(bands), wMat, WO);
          for (const c of root.children.slice(nS)) Object.defineProperty(c, 'visible', { get: () => KTSE.value !== 2, set() {} }); }   // (nor any foam along the frozen banks)
      }
    }

    /* ---- the road: crushed grey stone with two darker wheel tracks along the driving line (Ouninpohja's
       gravel, greyer), then the verge: a grassy shoulder with a ragged gravel edge, a ditch just past the barrier line, up or down onto the ground (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const rTex = ktRoadTex(), rMat = new THREE.MeshPhongMaterial({ map: rTex.map, bumpMap: LOD.tier ? rTex.bump : null, bumpScale: 0.05, shininess: 4, specular: 0x16130f, vertexColors: true }); ktRoadLook(rMat, LOD.tier === 0, wt); out.asphaltMat = rMat;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; if (mat === gMat) m.renderOrder = 30; root.add(m); return m; };
    const altAt = (i) => T.hy[i] + base;
    // the verge's cross-section per sample and side (5 points: [offset, height above the road]): the stony shoulder, the ditch past the barrier line, onto the
    // ground: the strip along the road (exact: ktHx) begins at its outer edge
    const SB = stubGeo({ gCol: ktGCol, gravC: [0.97, 0.95, 0.925], shC: [0.92, 0.88, 0.78], line: 'none' });   // the side roads: the tracks and the camps' roads (their surfaces in the road's chunks below)
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], ex = (o) => { const q = side * o; return ktHx(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; };
      const ms = stubVerge(SB, i, side, w + 0.6, bar); if (ms) return ms;   // (a side road's mouth: no ditch, the verge at its surface)
      const oM = T.k[i] * side > 0 ? Math.max(w + 0.6, 1 / Math.abs(T.k[i]) - 0.15) : 1e9;   // (inside a hairpin no farther than the bend's centre: past it the cross-sections lie over the other leg's verge)
      const p = [[w + 0.6, -0.03], [Math.max(w + 1.2, bar - 0.7), clamp(ex(Math.max(w + 1.2, bar - 0.7)) + 0.05, -0.12, 0.3)], [bar + 0.45, clamp(ex(bar + 0.45) - 0.25, -1, -0.42)],
        [bar + 1.15, clamp(ex(bar + 1.15) + 0.03, -1.3, 0.8)], [bar + 1.9, ktVergeEnd(i, side)]].map(([o, h]) => [Math.min(o, oM), h]); return SL ? SL.prof(i, side, p) : p; };   // (where the ground falls or rises steeply the strip takes it from the verge's edge)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; }); ktVp = vp;   // (kept until the stones stand on it: the end of the build)
    // the verge round the side roads' mouths (OpenStreetMap's tracks and camp roads): one flat quad across it stood up to 40 cm over the side road, or let it through in shreds. Under the
    // side road each point 3 cm below the surface the cars drive on (it is drawn 5.5 cm over it), elsewhere eased between it, the road's shoulder and the verge 16 m on (the side road
    // leaves level, the road falls 10%: a bank up to 0.9 m high): mG[side][i][n], the heights over the road at n / MM of the way from the verge's first point to its second
    const MM = 13, MW = 8, mG = [[], []];
    [-1, 1].forEach((side, si) => { const Q = {}, on = (i) => i >= 0 && i < N && SB.mouthV[si][i];
      for (let a = 0; a < N; a++) { if (!on(a)) continue; let b = a; while (on(b + 1)) b++;
        const i0 = Math.max(0, a - MW), i1 = Math.min(N - 1, b + MW), H = [], F = [];
        const sf = (i, o) => { T.queryLook(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o, i, Q); return Q.k >= 0 ? T.yAt(Q) - 0.03 : null; };
        for (let i = i0; i <= i1; i++) { const q = vp[si][i], h = [], f = [];
          for (let n = 0; n <= MM; n++) { const l = T.hy[i] + lerp(q[0][1], q[1][1], n / MM), y = n && on(i) ? sf(i, lerp(q[0][0], q[1][0], n / MM)) : null; h.push(y === null ? l : y); f.push(y !== null || n === 0 || i === i0 || i === i1); }
          H.push(h); F.push(f); }
        for (let it = 0; it < 300; it++) for (let r = 1; r < H.length - 1; r++) for (let n = 1; n <= MM; n++) if (!F[r][n]) H[r][n] = n < MM ? (H[r - 1][n] + H[r + 1][n] + H[r][n - 1] + H[r][n + 1]) / 4 : (H[r - 1][n] + H[r + 1][n] + H[r][n - 1]) / 3;
        for (let i = i0; i <= i1; i++) { const q = vp[si][i], h = mG[si][i] = H[i - i0].map(y => y - T.hy[i]), d = h[MM] - q[1][1], bar = side > 0 ? T.br[i] : T.bl[i]; q[1][1] = h[MM];
          if (!on(i)) { q[2][1] += d * 0.6; q[3][1] += d * 0.3; continue; }   // (the ditch: as deep, its end as the strip beyond it)
          if (sf(i, bar + 1.9) === null) q[4][1] = ktVergeEnd(i, side);
          for (const k of [2, 3]) if (sf(i, q[k][0]) === null) q[k][1] = lerp(q[1][1], q[4][1], (q[k][0] - q[1][0]) / (q[4][0] - q[1][0])); }
        a = b; } });
    {
      const tileL = 7, grav = [1.02, 1.0, 0.975], mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
      const cols = (i) => { const rl = clamp((T.gl || T.rl)[i], -w + 2.3, w - 2.3); return [-w, -w + 0.5, rl - 1.7, rl - 1.2, rl - 0.7, rl - 0.25, rl + 0.25, rl + 0.7, rl + 1.2, rl + 1.7, w - 0.5, w]; };
      const road = (i, o) => { const a = Math.abs(o - (T.gl || T.rl)[i]), trk = sstep(0.45, 0.72, a) * sstep(1.45, 1.18, a), ao = Math.abs(o);
        let k = 1.0 - 0.1 * trk + 0.04 * sstep(0.5, 0.2, a);   // the tracks darker and smoother, the loose crown between them lighter
        const outer = Math.sign(o) === -Math.sign(T.k[i]) ? sstep(1 / 400, 1 / 70, Math.abs(T.k[i])) : 0;   // on the outside of a bend the cars throw the loose gravel out
        k += (0.02 + 0.05 * outer) * sstep(w - 1.3 - 1.4 * outer, w - 0.3, ao) * (1 - trk);
        k *= 0.93 + 0.13 * P.n2(T.px[i] * 0.7 + 50, T.pz[i] * 0.7);   // long dusty and darker stretches
        return [grav[0] * k, grav[1] * k, grav[2] * k]; };
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (k === 4) { const X = sX[si][i]; return X ? [X[0][7], X[0][8], X[0][9]] : ktGCol(x, z); }   // (as the strip's own first point)
          const sl = k === 2 ? ktSlope(x, z) : 0; return ktCol(x, z, T.hy[i] + y, 1 / Math.sqrt(1 + sl * sl), Math.max(0, o - bar)).slice(0, 3); })); } return a; });
      const wuv = (p) => [p[0] / 10, -p[2] / 10], ruv = (p) => [p[0] / tileL, -p[2] / tileL];
      // the road's edge: the gravel runs on over the shoulder as far as the ditch and thins out into the verge there, here sooner, there later (edge[side][i]: the colours at the road's
      // edge, the shoulder and the ditch, in the units of the gravel's picture: ktToR brings the ground's there); a side road's mouth stays gravel
      const toR = ktToR;
      // a side road's mouth: [side][i] 1 in it, thinning out over 8 m to both sides (the gravel spread round the corner); ustje(c, f): the same gravel marked by its blue channel as a mouth's (ktRoadLook)
      const mth = [0, 1].map(si => { const a = new Float32Array(N); for (let i = 0; i < N; i++) if (SB.mouthV[si][i]) for (let d = -4; d <= 4; d++) if (i + d >= 0 && i + d < N) a[i + d] = Math.max(a[i + d], 1 - Math.abs(d) / 5);
        const nova = World.ext && World.ext.katuNova; if (nova) for (let i = 0; i < N; i++) { const bar = si ? T.br[i] : T.bl[i], s = si ? 1 : -1; for (const o of [w, (w + bar) / 2, bar]) a[i] = Math.max(a[i], nova(T.px[i] + T.nx[i] * s * o, T.pz[i] + T.nz[i] * s * o)); }   // (and where the new road under construction leaves it, js/world-katu-obcestje.js)
        return a; });
      const ustje = (c, f) => f > 0 ? [c[0], c[1], lerp(c[2], c[1] * 1.15, f)] : c;
      // beside a passing place the road's edge is gravel too, as a mouth's, and runs on into it with no streak along the road between the two (the shoulder past it thins out as everywhere)
      const izog = World.ext && World.ext.katuIzog, lay = [-1, 1].map(side => { const a = new Float32Array(N); if (izog) for (let i = 0; i < N; i++) a[i] = izog(i, side); return a; });   // (js/world-katu-obcestje.js)
      // (brez(c, k, m): on bare grey ground the verge's own hue does not tell ktRoadLook that it is the verge (green over blue): marked there too, else the gravel ended in a ruled line, and in winter without snow on the shoulder; its red, over any ground's, tells that it stays grey)
      const brez = (c, k, m) => { if (!k) return c; const t = m * sstep(0.11, 0.05, 1 - c[2] / c[1]), z = k > 1 ? 1 : 0.38; return [lerp(c[0], c[1] * (1.04 + 0.26 * z), t), c[1], lerp(c[2], c[1] * (0.975 - 0.155 * z), t)]; };
      // (mthS: how many rows it is to a mouth, at most 14: the mark sets in from there on, on the road's side slower: else the snow on the shoulder ended there square, as if cut)
      const mthS = mth.map(q => q.map((_, i) => { let v = 14; for (let d = -14; d <= 14; d++) if (q[i + d] > 0.05) v = Math.min(v, Math.abs(d)); return v; }));
      const edge = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o], e = at(w), n = sstep(0.28, 0.72, P.n6(e[0], e[1]) * 0.6 + P.n4(e[0] + 31, e[1]) * 0.4), f = mth[si][i], m = 1 - f, f0 = Math.max(f, lay[si][i]);
        const R = road(i, side * w), V0 = toR(vc[si][i][0]), V1 = toR(vc[si][i][1]), V = V0.map(c => c * R[1] / V0[1]);   // (V: the verge's hue as light as the gravel, so that no change of light runs along the road's edge)
        a.push([mix3(R, V, (0.15 + 0.4 * n) * (1 - f0)), mix3(R, mix3(V, V0, 0.5), (0.5 + 0.45 * n) * m), mix3(R, V1, m)].map((c, k) => ustje(brez(c, k, m * Math.min(1, mthS[si][i] / (k > 1 ? 9 : 14))), k ? f : f0))); } return a; }); ktEdge = edge;
      const shade = (i, o) => { const c = road(i, o), ao = Math.abs(o), si = o > 0 ? 1 : 0; return ao < w - 0.6 ? ustje(c, Math.max(mth[si][i], lay[si][i]) * (1 - sstep(0, 2.4, w - ao))) : mix3(c, edge[si][i][0], ao > w - 0.1 ? 1 : 0.6); };
      // the verge's normals, smooth across it: [side][i][k] at the road's edge and the 5 points of the cross-section, each from the two faces it joins (the last one also from the strip beyond)
      const vn = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const m = Math.max(0, i - 1), n = Math.min(N - 1, i + 1), t = [T.px[n] - T.px[m], T.hy[n] - T.hy[m], T.pz[n] - T.pz[m]], tl = Math.hypot(t[0], t[1], t[2]);
        const A = [[w, 0.01]].concat(vp[si][i]), X = sX[si][i], face = (o, h) => { const x = T.nx[i] * side * o, z = T.nz[i] * side * o, v = [(t[1] * z - t[2] * h) / tl, (t[2] * x - t[0] * z) / tl, (t[0] * h - t[1] * x) / tl]; return v[1] < 0 ? v.map(c => -c) : v; };
        const sg = [face(1, 0)]; for (let k = 0; k < 5; k++) sg.push(face(A[k + 1][0] - A[k][0], A[k + 1][1] - A[k][1]));
        a.push(A.map((_, k) => { let v = k === 0 ? sg[0] : [0, 1, 2].map(c => sg[k][c] + (k < 5 ? sg[k + 1][c] : X ? X[0][4 + c] * 0.8 : 0)), l = Math.hypot(v[0], v[1], v[2]); if (l < 1e-4) { v = sg[0]; l = Math.hypot(v[0], v[1], v[2]); }
          v = v.map(c => c / l); if (k > 1 && k < 5) { v = [v[0] * 0.55, v[1] * 0.55 + 0.45, v[2] * 0.55]; l = Math.hypot(v[0], v[1], v[2]); v = v.map(c => c / l); }   // (the ditch: grown in, no dark line along the road)
          if (T.k[i] * side > 1 / 20) { v = [v[0] * 0.2, v[1] * 0.2 + 0.8, v[2] * 0.2]; l = Math.hypot(v[0], v[1], v[2]); v = v.map(c => c / l); }   // (the inside of a hairpin: thin, twisted slivers round the bend's centre, lit as one slope)
          return v; })); } return a; });
      // the inside of a hairpin: the wall under the upper leg ends where the lower one's begins, and the verge winds round the bend's centre between the
      // two: the slope of the same ground from the wall's last section (E) to the verge's edge (B), a fan with no gap, seen from both sides
      tipFill = (i0, i1, side) => { const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl, X = sX[si]; let u = i0, l = i1; const m = (i0 + i1) >> 1;
        for (u = l = m; u > i0 - 12 && !X[u];) u--; while (l < i1 + 12 && !X[l]) l++; if (!X[u] || !X[l] || l - u < 2) return;
        const E = X[u].map(p => [p[0], p[1], p[2]]).concat(X[l].map(p => [p[0], p[1], p[2]]).reverse()), B = [];
        for (let i = u; i <= l; i++) { const q = vp[si][i], o = Math.min(bar[i] + 0.12, q[4][0]); let k = 0; while (k < 3 && q[k + 1][0] < o) k++;
          B.push(Pt(i, side * o, lerp(q[k][1], q[k + 1][1], clamp((o - q[k][0]) / Math.max(1e-6, q[k + 1][0] - q[k][0]), 0, 1)) - 0.04)); }
        const run = (P) => { const a = [0]; for (let k = 1; k < P.length; k++) a.push(a[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2])); return a.map(d => d / Math.max(1e-6, a[a.length - 1])); };
        const eR = run(E), bR = run(B), g = new GB(true), uv = (p) => [(p[0] + p[2]) / 10, p[1] / 10];
        const put = (a, b, c) => { let n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], h = Math.hypot(n[0], n[1], n[2]); if (h < 1e-5) return;
          if (n[1] < 0) h = -h; n = [n[0] / h * 0.4, n[1] / h * 0.4 + 0.6, n[2] / h * 0.4]; h = Math.hypot(n[0], n[1], n[2]); n = n.map(v => v / h);
          const [ca, cb, cc] = [a, b, c].map(p => ktCol(p[0], p[2], p[1], 0.75, 1).slice(0, 3));
          g.triN(a, b, c, n, n, n, ca, cb, cc, uv(a), uv(b), uv(c)); g.triN(a, c, b, n, n, n, ca, cc, cb, uv(a), uv(c), uv(b)); };
        for (let e = 0, b = 0; e < E.length - 1 || b < B.length - 1;) { if (b === B.length - 1 || (e < E.length - 1 && eR[e + 1] <= bR[b + 1])) { put(E[e], E[e + 1], B[b]); e++; } else { put(E[e], B[b + 1], B[b]); b++; } }
        if (SL) SL.nic(g); addM(g, gMat); };
      // the verge across a side road's mouth, from the shoulder to its second point (up to 10 m, the barrier line is far out there; mG below): 13 quads across, each point its own height
      const mouthV = (g, i, j, side, qi, qj, ci, cj) => { const si = side > 0 ? 1 : 0;
        const at = (i, q, c, n) => { const f = n / MM, h = mG[si][i]; return { p: Pt(i, side * lerp(q[0][0], q[1][0], f), h ? h[n] : lerp(q[0][1], q[1][1], f)), c: mix3(c[1], c[2], f) }; };
        for (let n = 0; n < MM; n++) { const a = at(i, qi, ci, n), b = at(i, qi, ci, n + 1), c = at(j, qj, cj, n + 1), d = at(j, qj, cj, n);
          g.quadUp(a.p, b.p, c.p, d.p, [a.c, b.c, c.c, d.c], [ruv(a.p), ruv(b.p), ruv(c.p), ruv(d.p)]); } };
      // a side road's surface (g's points from n0 on) where it runs out into ours: over the mouth's gravel its colour, light and picture (in world metres) are the mouth's, so that the two are one
      // apron of gravel, not a strip with a dark hem laid over a strip; its own streaks begin a few metres farther up
      const zlij = (g, n0) => { const n = g.P.length / 3, U = new Float32Array(n - n0).fill(99);
        for (let v = n0; v < n; v++) { const x = g.P[v * 3], z = g.P[v * 3 + 2]; let i = -1, m = 45 * 45;
          for (const S of T.stubs || []) for (let k = Math.max(1, S.i0 - 22); k <= Math.min(N - 2, S.i0 + 22); k++) { const e = (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; if (e < m) { m = e; i = k; } }
          if (i < 0) continue;
          const o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], si = o > 0 ? 1 : 0, u = U[v - n0] = Math.abs(o) - vp[si][i][1][0], f = 1 - sstep(-2, 2, u), R = road(i, o > 0 ? w : -w), c = v * 3;
          for (let k = 0; k < 3; k++) g.C[c + k] = lerp(g.C[c + k], R[k], f);
          g.C[c + 2] = lerp(g.C[c + 2], g.C[c + 1] * 1.15, (1 - sstep(3, 9, u)) * (1 - sstep(0.04, 0.09, 1 - g.C[c + 2] / Math.max(g.C[c + 1], 0.01))));
          const dy = (T.hy[i + 1] - T.hy[i - 1]) / (2 * T.ds), N3 = [-dy * T.tx[i], 1, -dy * T.tz[i]].map((q, k) => lerp(g.N[c + k], q, f * 0.7)), l = Math.hypot(N3[0], N3[1], N3[2]) || 1; for (let k = 0; k < 3; k++) g.N[c + k] = N3[k] / l; }
        for (let v = n0; v < n; v += 3) if (Math.max(U[v - n0], U[v - n0 + 1], U[v - n0 + 2]) < 3) for (let k = v; k < v + 3; k++) { g.U[k * 2] = g.P[k * 3] / tileL; g.U[k * 2 + 1] = -g.P[k * 3 + 2] / tileL; } };
      // (gr: the road and its shoulders, gv: the verges, gu: the mouths and the side roads, the same gravel in a mesh of their own. The gravel's relief, js/makadam-relief.js, cuts finer only a mesh
      // that has three tenths of its points on the road: with two side roads in it a chunk had 28.6 %, stayed uncut and lay up to 10 cm off the surface that the wheels feel)
      // the road's normals, smooth along it (at its edges the shoulders'): each quad lit on its own left a lighter or a darker piece with ruled ends right across the road at every change of the slope
      const rnm = []; for (let i = 0; i < N; i++) { const m = Math.max(0, i - 1), n = Math.min(N - 1, i + 1), x = T.px[n] - T.px[m], y = T.hy[n] - T.hy[m], z = T.pz[n] - T.pz[m],
        nx = T.nx[i], nz = T.nz[i], v = [y * nz, z * nx - x * nz, -y * nx], l = Math.hypot(v[0], v[1], v[2]) * (v[1] < 0 ? -1 : 1); rnm.push(v.map(c => c / l)); }
      // (nag: how the road leans, kept beside its normals, which stand upright, and put back by ktRoadLook: the gravel's relief, js/makadam-relief.js, writes the normals of its bumps as on a level road, so on this
      // climb each stretch with relief was lit as if it were flat and those without as they are, with a dark patch between two ruled lines across the road wherever one passed into the other)
      const nagib = (m) => { if (!m) return; const nr = m.geometry.attributes.normal, A = nr.array, K = new Float32Array(nr.count * 2);
        for (let k = 0; k < nr.count; k++) if (A[k * 3 + 1] > 0.9) { K[k * 2] = A[k * 3] / A[k * 3 + 1]; K[k * 2 + 1] = A[k * 3 + 2] / A[k * 3 + 1]; A[k * 3] = A[k * 3 + 2] = 0; A[k * 3 + 1] = 1; }
        m.geometry.setAttribute('nag', new THREE.BufferAttribute(K, 2)); };
      const rn = (i, c) => c === 0 ? vn[0][i][0] : c === 11 ? vn[1][i][0] : rnm[i];
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gv = new GB(true), gu = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, oi = cols(i), oj = cols(j);
          for (let c = 0; c < oi.length - 1; c++) { const a0 = oi[c], a1 = oi[c + 1], b0 = oj[c], b1 = oj[c + 1];
            const pa = Pt(i, a0, 0.02), pc = Pt(j, b1, 0.02);
            gr.quadON(pa, Pt(i, a1, 0.02), pc, Pt(j, b0, 0.02), rn(i, c), rn(i, c + 1), rn(j, c + 1), rn(j, c), [(pa[0] + pc[0]) / 2, Math.min(pa[1], pc[1]) - 5, (pa[2] + pc[2]) / 2], shade(i, a0), shade(i, a1), shade(j, b1), shade(j, b0), [[(a0 + w) / tileL, v0], [(a1 + w) / tileL, v0], [(b1 + w) / tileL, v1], [(b0 + w) / tileL, v1]]); }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j], ei = edge[si][i], ej = edge[si][j], ni = vn[si][i], nj = vn[si][j], mo = mG[si][i] || mG[si][j];
            const A = [[w, 0.01]].concat(qi), B = [[w, 0.01]].concat(qj);
            for (let k = 0; k < 5; k++) { if (k === 1 && mo) { mouthV(gu, i, j, side, qi, qj, ei, ej); continue; }
              const a = Pt(i, side * A[k][0], A[k][1]), b = Pt(i, side * A[k + 1][0], A[k + 1][1]), c = Pt(j, side * B[k + 1][0], B[k + 1][1]), d = Pt(j, side * B[k][0], B[k][1]), on = k < 2, uv = on ? ruv : wuv, C = on ? ei : ci, D = on ? ej : cj, e = on ? k : k - 1;
              (on ? gr : gv).quadON(a, b, c, d, ni[k], ni[k + 1], nj[k + 1], nj[k], [(a[0] + c[0]) / 2, Math.min(a[1], b[1], c[1], d[1]) - 5, (a[2] + c[2]) / 2], C[e], C[e + 1], D[e + 1], D[e], [uv(a), uv(b), uv(c), uv(d)]); }
          }
        }
        const n0 = gu.P.length / 3; SB.emit(c0, c0 + 60, gu, gu, new GB()); zlij(gu, n0);   // (the side roads whose junctions are in this chunk: gravel, as the road)
        if (SL) SL.tla(gv, vp, c0, Math.min(c0 + 60, N - 1));
        nagib(addM(gr, rMat)); nagib(addM(gu, rMat)); addM(gv, gMat);
      }
      // ktRoadLook paints the road's seasons itself: its colours stay as built. Marked when the season is set, not here: the gravel's relief (js/makadam-relief.js) gives the meshes it cuts finer new colours, with no mark
      KTSKL.set(out, { sk: out.seasonKey, root, rMat }); Object.defineProperty(out, 'seasonKey', KTSKP);
      // a white line of lime across the road at the start and at the flying finish, a thinner one at each checkpoint
      const gl = new GB(), wht = [0.96, 0.96, 0.94];
      for (const [s0, hw] of [[sStart, 0.4], [sFin, 0.4]].concat(T.cpS.map(s => [s, 0.2]))) { const a = atSf(s0 - hw, -w + 0.1), b = atSf(s0 - hw, w - 0.1), c = atSf(s0 + hw, w - 0.1), d = atSf(s0 + hw, -w + 0.1), y = (p) => T.hy[p[3]] + 0.04;
        gl.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      addM(gl, new THREE.MeshLambertMaterial({ vertexColors: true }));
      // the gravel in the rain and the winter (Render: setWet darkens it and makes it glisten, the verges darker; seasonWorld packs it with snow), as
      // Ouninpohja's; no puddles on a road this steep (the water runs off): an empty group in their place
      // (Render darkens the verges by a fifth, gMat.color.setScalar(1 - 0.2 w): the open ground beyond them darkens with them, or a straight line shows where
      // they meet; the rock stays, dense stone takes up little water)
      gMat.color.setScalar = function (v) { wt.value = v; return THREE.Color.prototype.setScalar.call(this, v); };
      out.dyn.wet = { puddles: new THREE.Group(), road: rMat, ground: gMat, base: { sh: rMat.shininess, sp: rMat.specular.getHex() } };
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), scenR = new Chunks(110), scenB = new Chunks(220, true), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (ban: the run's boards, ban2: the signs)
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.86, 0.16, 0.13], [0.96, 0.82, 0.2], [0.16, 0.36, 0.78], [0.95, 0.95, 0.95], [0.2, 0.6, 0.3], [1, 0.55, 0.1], [0.12, 0.14, 0.2], [0.42, 0.62, 0.86], [0.7, 0.3, 0.5]];
    const CR = crowdCtx({ gH: ktGround, near: (x, z) => ktNear(x, z).dd, excluded, maxSlope: 0.6, water: (x, z) => ktRiv(x, z) > -4 }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = Math.min(T.bl[i], w + 3) + 0.9, L2 = Math.min(T.br[i], w + 3) + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 11.6, 1.45, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, ktGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    // (the parked cars' own paints: white, silver, grey, beige, green, blue and dark red ones, as such cars are; as many as fans, so that the draws stay)
    const lak = [[0.88, 0.88, 0.86], [0.66, 0.68, 0.7], [0.45, 0.47, 0.49], [0.9, 0.89, 0.85], [0.33, 0.42, 0.34], [0.56, 0.16, 0.14], [0.27, 0.36, 0.5], [0.68, 0.63, 0.52], [0.74, 0.75, 0.76]];
    const carPk = (x, z, rot, col) => { const g = scen.get(x, z), y = ktGround(x, z), c = Math.cos(rot), s = Math.sin(rot);   // a parked car (a 4x4: higher, a roof rack)
      box(g, x, y + 0.36, z, 4.4, 0.9, 1.86, rot, col, null, true); box(g, x - c * 0.25, y + 1.24, z - s * 0.25, 2.6, 0.62, 1.62, rot, [0.24, 0.29, 0.33], col, true);
      for (const a of [-1.5, -0.45, 0.62]) box(g, x + c * a, y + 1.24, z + s * a, 0.13, 0.64, 1.66, rot, col);   // (the posts between the windows and the roof in the body's paint)
      box(g, x - c * 0.25, y + 1.86, z - s * 0.25, 2.5, 0.07, 1.6, rot, col); for (const b of [-0.62, 0.62]) box(g, x - c * 0.25 - s * b, y + 1.97, z - s * 0.25 + c * b, 1.9, 0.05, 0.06, rot, [0.3, 0.31, 0.32]);
      for (const [a, b] of [[1.35, 0.82], [1.35, -0.82], [-1.35, 0.82], [-1.35, -0.82]]) box(g, x + c * a - s * b, y, z + s * a + c * b, 0.74, 0.74, 0.28, rot, [0.08, 0.08, 0.09], null, true); };
    const flagE = (g, x, y, z, rot, h, k) => {   // a flag pole with the run's flag (orange, a white band; blue every other one), both faces
      cyl(g, x, y - 0.2, z, 0.06, h + 0.2, 5, [0.94, 0.94, 0.92], [0.9, 0.78, 0.2]);
      const c = Math.cos(rot), s = Math.sin(rot), a = k % 2 ? [0.12, 0.32, 0.66] : [0.86, 0.32, 0.1];   // (the cloth waves: js/world-zastave.js)
      API.flags.add(x + c * 0.06, y + h - 0.15, z + s * 0.06, rot, { grid: [[0, 1], [0, 0.4, 0.6, 1], [[a], [[0.96, 0.95, 0.92]], [a]]] }, 1.7, 1); };

    /* ---- the buildings: the kiosks at the top (timber, a lean-to roof, the board), the privies, the yurts and the log cabins of the camps ---- */
    let nBld = 0;
    {
      const RB = rng(7821), roofs = [[0.22, 0.42, 0.3], [0.2, 0.32, 0.55], [0.6, 0.18, 0.13], [0.3, 0.3, 0.32], [0.24, 0.46, 0.5]], woods = [[0.52, 0.36, 0.22], [0.58, 0.42, 0.26], [0.46, 0.32, 0.2]];
      const lowHigh = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang); let lo = 1e9, hi = -1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const y = ktGround(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
      let kiosk = 0;
      for (const b of blds) {
        const g = scen.get(b.x, b.z), [lo, hi] = lowHigh(b);
        if (b.kind === 1) { ktYurt(g, b.x, hi, b.z, b.ang + RB() * TAU, b.L / 2); out.marks.yurt = out.marks.yurt || [b.x, b.z]; }
        else if (b.kind === 3) {   // a privy or a shed: weathered boards, a lean-to roof
          const wd = vary(woods[Math.floor(RB() * 3)], RB, 0.15); box(g, b.x, lo - 0.2, b.z, b.L, hi - lo + 2.4, b.W, b.ang, wd, null, true);
          box(g, b.x, hi + 2.2, b.z, b.L + 0.5, 0.12, b.W + 0.5, b.ang, [0.32, 0.32, 0.34]);
        } else if (b.kind === 2) {   // a kiosk or a cafe: timber walls, a big window, a lean-to roof out over the front, the board
          const wd = vary(woods[Math.floor(RB() * 3)], RB, 0.1), c = Math.cos(b.ang), s = Math.sin(b.ang);
          box(g, b.x, lo - 0.3, b.z, b.L, hi - lo + 2.9, b.W, b.ang, wd, null, true);
          box(g, b.x - s * (b.W / 2 + 0.05), hi + 0.9, b.z + c * (b.W / 2 + 0.05), b.L * 0.6, 1.1, 0.08, b.ang, [0.16, 0.2, 0.25], null, true);
          box(g, b.x - s * 0.6, hi + 2.7, b.z + c * 0.6, b.L + 0.6, 0.12, b.W + 1.8, b.ang, vary(roofs[Math.floor(RB() * roofs.length)], RB, 0.1));
          if (kiosk++ % 3 === 0) bannerQ(b.x - s * (b.W / 2 + 0.9), hi + 2.86, b.z + c * (b.W / 2 + 0.9), -s, c, 2.6, 1.3, 6 / 8, 7 / 8, 0.25, 0.5, ban2);
          out.marks.kiosk = out.marks.kiosk || [b.x, b.z];
        } else ktCabin(g, b.x, lo, hi, b.z, b.ang, Math.max(3, b.L), Math.max(2.8, b.W), vary(roofs[Math.floor(RB() * roofs.length)], RB, 0.1));
        CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang);
        nBld++;
      }
    }
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, vp, ground: ktGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- START (on the Ulagan plateau): gantry with the start lights, the timing hut, the run's flags, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i], g = scen.get(x, z);
      if (!TB) {
        box(g, x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);   // light panel on top of the beam
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), hy = ktGround(hx, hz), gh = scen.get(hx, hz);   // timing hut
      box(gh, hx, hy, hz, 4.0, 2.7, 2.8, T.hd[i], [0.92, 0.9, 0.84], [0.5, 0.3, 0.2], true); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.3, 0.42], null, true); gable(gh, hx, hy + 2.7, hz, 4.4, 3.2, 1.1, T.hd[i], [0.6, 0.18, 0.13], [0.92, 0.9, 0.84]);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      let k = 0; for (let s = sStart - 40; s < sStart + 50; s += 12) for (const side of [-1, 1]) { const [px, pz, ii] = onSide(s, side, 1.3); if (excluded(px, pz) && s > sStart - 8) continue; flagE(scen.get(px, pz), px, ktGround(px, pz), pz, T.hd[ii], 6, k++); }
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.6), by = ktGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the run's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
    }

    /* ---- checkpoints: a gantry "CPn  altitude" in rust and white ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.54, 0.22, 0.08]));

    /* ---- THE TOP (the pass): the car parks with the vans and 4x4s of the tourists and their people, the pass sign facing the cars, a larch hung with
       ribbons and a cairn beside it, the viewpoints at the edge of the canyon (OpenStreetMap) with people looking out ---- */
    {
      const RT = rng(7831), vanC = [[0.36, 0.42, 0.28], [0.86, 0.86, 0.84], [0.3, 0.42, 0.58], [0.62, 0.6, 0.5], [0.2, 0.36, 0.3]];
      for (const p of parks) { const hh = T.hd[p.i], c = Math.cos(hh), sn = Math.sin(hh), cols = Math.max(3, Math.floor(p.r * 1.1 / 3.4)), rows = p.r > 14 ? 3 : 2;   // rows of cars across the plot, 3.4 m apart
        for (let k = 0; k < cols * rows; k++) { const a = ((k % cols) - (cols - 1) / 2) * 3.4, b = (Math.floor(k / cols) - (rows - 1) / 2) * 7.5, x = p.x - sn * b + c * a, z = p.z + c * b + sn * a; if (ktNear(x, z).dd < 1.5 || ktRiv(x, z) > -6) continue;
          if (RT() < 0.45) ktUaz(scen.get(x, z), x, ktGround(x, z), z, hh + PI / 2 + (RT() - 0.5) * 0.2, vary(vanC[Math.floor(RT() * vanC.length)], RT, 0.15)); else carPk(x, z, hh + PI / 2 + (RT() - 0.5) * 0.2, vary(lak[Math.floor(RT() * lak.length)], RT, 0.1)); }
        for (let k = 0; k < 14; k++) { const x = p.x + (RT() - 0.5) * p.r * 1.8, z = p.z + (RT() - 0.5) * p.r * 1.8; if (ktNear(x, z).dd < 1) continue; person(x, z, RT() * TAU); } }
      // the pass sign: a blue board on two posts beside the road, facing the cars arriving from the plateau
      { const [sx, sz, si] = onSide(sTop - 70, 1, 2.6), sy = ktGround(sx, sz), gs = scen.get(sx, sz), W2 = 6.4, H2 = 1.0;
        for (const o of [-2.6, 2.6]) box(gs, sx + T.nx[si] * o, sy - 0.2, sz + T.nz[si] * o, 0.14, 2.6 + H2, 0.14, T.hd[si], [0.6, 0.61, 0.63]);
        const [v0, v1] = row(6); bannerQ(sx, sy + 2.0, sz, T.tx[si], T.tz[si], W2, H2, v0, v1); exclPush(sx, sz, 4); out.marks.passSign = [sx, sz]; }
      // the ribbon larch and the cairn on the other side, a little on
      { const [lx, lz, li] = onSide(sTop - 30, -1, 7), ly = ktGround(lx, lz), gl = scen.get(lx, lz);
        for (let k = 0; k < 6; k++) RT();   // (the tree itself stands among the woods' larches below; what follows keeps its places)
        const rib = ['#f6f6f2', '#2d6fd0', '#f2c63a', '#3a9a4c'].map(h => hex(parseInt(h.slice(1), 16)));
        for (let k = 0; k < 70; k++) { const a = RT() * TAU, f = RT(), up = RT(), r0 = 0.5 + f * (2.2 - up * 0.8), yy = ly + 1.8 + up * 4, x0 = lx + Math.cos(a) * r0, z0 = lz + Math.sin(a) * r0; box(gl, x0, yy - 0.9, z0, 0.12, 0.9 + RT() * 0.5, 0.03, a + PI / 2, rib[k % 4 === 0 ? 0 : Math.floor(RT() * 4)]); }   // the ribbons hanging off the low branches (white the most)
        const [cx, cz] = onSide(sTop - 22, -1, 4.2), cy = ktGround(cx, cz), gc = scen.get(cx, cz);   // the cairn: a pile of stones, smaller to the top
        API.ROCK_SMOOTH = true; for (let k = 0; k < 12; k++) { const lv = Math.floor(k / 4), a = RT() * TAU, d = (1.4 - lv * 0.45) * RT(); rock(gc, cx + Math.cos(a) * d, cy + 0.2 + lv * 0.42, cz + Math.sin(a) * d, 0.45 - lv * 0.08, 0.38, 0.42 - lv * 0.08, RT() * TAU, vary([0.6, 0.57, 0.52], RT, 0.12), RT, 0.25); } API.ROCK_SMOOTH = false;
        exclPush(lx, lz, 5); exclPush(cx, cz, 2.5); CR.avoid(cx, cz, 2); out.marks.ribbons = [lx, lz]; }
      // the viewpoints (OpenStreetMap) at the canyon's edge: people looking out over it
      for (const v of (def.pois && def.pois.viewpoint) || []) { const [vx, vz] = v.g[0]; if (ktDist(vx, vz) > 260) continue;
        for (let k = 0; k < 16; k++) { const x = vx + (RT() - 0.5) * 12, z = vz + (RT() - 0.5) * 12; if (ktNear(x, z).dd < 1) continue; const i = T.nearestIdx(x, z); person(x, z, Math.atan2(-(x - T.px[i]), z - T.pz[i]) + PI + (RT() - 0.5)); }
        if (!out.marks.viewpoint) out.marks.viewpoint = [vx, vz]; }
    }

    /* ---- THE FOOT: the camp's board at its gate, the fences of the camps (OpenStreetMap) ---- */
    {
      const gate = ((def.pois && def.pois.gate) || []).find(g0 => ktDist(g0.g[0][0], g0.g[0][1]) < 80);
      if (gate) { const [gx, gz] = gate.g[0], i = T.nearestIdx(gx, gz), side = (gx - T.px[i]) * T.nx[i] + (gz - T.pz[i]) * T.nz[i] > 0 ? 1 : -1, [px, pz, ii] = onSide(i * T.ds, side, 1.6), py = ktGround(px, pz), g = scen.get(px, pz), wd = [0.36, 0.25, 0.16];
        for (const u of [-1.3, 1.3]) box(g, px + T.tx[ii] * u, py - 0.2, pz + T.tz[ii] * u, 0.16, 3.2, 0.16, T.hd[ii], wd);
        bannerQ(px, py + 1.9, pz, -side * T.nx[ii], -side * T.nz[ii], 3.0, 1.5, 6 / 8, 7 / 8, 0, 0.25, ban2); exclPush(px, pz, 3); out.marks.camp = [px, pz]; }
      const wd = [0.5, 0.38, 0.25];
      for (const f of (def.pois && def.pois.fence) || []) { const L = f.g; if (L.length < 2 || ktDist(L[0][0], L[0][1]) > 200) continue;
        for (let k = 0; k + 1 < L.length; k++) { const [ax, az] = L[k], [bx, bz] = L[k + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 3)), rot = Math.atan2(bz - az, bx - ax);
          for (let q = 0; q < n; q++) { const t0 = q / n, t1 = (q + 1) / n, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            if (ktNear(mx, mz).dd < 0.8 || ktRiv(mx, mz) > -2) continue;
            const g = scen.get(mx, mz), y0 = ktGround(x0, z0), ym = ktGround(mx, mz);
            box(g, x0, y0 - 0.2, z0, 0.14, 1.5, 0.14, rot, wd); for (const hh of [0.55, 1.1]) box(g, mx, ym + hh, mz, len / n, 0.1, 0.06, rot, wd); } } }
    }

    /* ---- more of the pass and the valley (OpenStreetMap): the tourists' camps (tents round a fire, a yurt or two at a tourist base, their cars), the wooden
       privies, the footbridge over the Chulyshman (the path to the waterfalls: a plank deck on hangers between A-frame towers on the banks, its paid gate), and
       the white water of the river's rapids (grade 3-4 here) with boulders breaking it ---- */
    let nFoam = 0;
    {
      const RC = rng(7861), tentC = [[0.92, 0.42, 0.1], [0.18, 0.42, 0.78], [0.22, 0.58, 0.3], [0.94, 0.78, 0.16], [0.82, 0.16, 0.14], [0.5, 0.3, 0.62]], vanC2 = [[0.36, 0.42, 0.28], [0.86, 0.86, 0.84], [0.3, 0.42, 0.58]];
      const flat = (x, z) => ktSlope(x, z) < 0.3 && ktNear(x, z).dd > 4 && !excluded(x, z) && ktRiv(x, z) < -4;
      for (const [cx, cz, name] of def.camps || []) { if (ktDist(cx, cz) > 380) continue;
        const big = /^(База|Ажу)/.test(name);
        if (flat(cx, cz)) { const y = ktGround(cx, cz), g = scen.get(cx, cz);   // the fire: a ring of stones, logs across it, people round it
          API.ROCK_SMOOTH = true; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; rock(g, cx + Math.cos(a) * 0.75, y + 0.06, cz + Math.sin(a) * 0.75, 0.2, 0.14, 0.18, a, [0.5, 0.48, 0.45], RC, 0.2); } API.ROCK_SMOOTH = false;
          for (let k = 0; k < 3; k++) box(g, cx, y + 0.05 + k * 0.08, cz, 1.1, 0.12, 0.14, k * 1.05, [0.34, 0.24, 0.16]);
          exclPush(cx, cz, 1.6);
          for (let k = 0; k < 5; k++) { const a = RC() * TAU, d = 2 + RC() * 1.2; person(cx + Math.cos(a) * d, cz + Math.sin(a) * d, a + PI); } }
        let nt = 0; for (let k = 0; k < 50 && nt < (big ? 7 : 9); k++) { const a = RC() * TAU, d = 6 + RC() * 22, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!flat(x, z)) continue;   // the tents (a yurt or two first at a base)
          const y = ktGround(x, z), g = scen.get(x, z), c = tentC[Math.floor(RC() * tentC.length)], yurt = big && nt < 2;
          if (yurt) ktYurt(g, x, y, z, Math.atan2(cz - z, cx - x), 3.2 + RC()); else cone(g, x, y - 0.05, z, 1.2 + RC() * 0.5, 1.05 + RC() * 0.3, 6, c, [c[0] * 1.15, c[1] * 1.15, c[2] * 1.15], RC() * TAU);
          exclPush(x, z, yurt ? 4.6 : 2.2); nt++; }
        for (let k = 0, nc = 0; k < 24 && nc < 3; k++) { const a = RC() * TAU, d = 16 + RC() * 14, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!flat(x, z)) continue;   // their cars
          if (RC() < 0.5) ktUaz(scen.get(x, z), x, ktGround(x, z), z, RC() * TAU, vary(vanC2[Math.floor(RC() * vanC2.length)], RC, 0.12)); else carPk(x, z, RC() * TAU, vary(lak[Math.floor(RC() * lak.length)], RC, 0.1));
          exclPush(x, z, 3); nc++; }
        (out.marks.camps || (out.marks.camps = [])).push([cx, cz]); }
      // the wooden privies (toilets), where no hut of the camps' stands already: plank walls, a flat roof, the door towards the road
      for (const [x, z] of def.toilets || []) { if (ktDist(x, z) > 380 || blds.some(b => Math.hypot(b.x - x, b.z - z) < 6) || ktRiv(x, z) > -3 || ktNear(x, z).dd < 2) continue;
        const i = T.nearestIdx(x, z), rot = Math.atan2(T.pz[i] - z, T.px[i] - x), y = ktGround(x, z), g = scen.get(x, z), c = Math.cos(rot), sn = Math.sin(rot);
        box(g, x, y - 0.2, z, 1.2, 2.5, 1.3, rot, [0.56, 0.42, 0.28], null, true); box(g, x, y + 2.28, z, 1.5, 0.12, 1.6, rot, [0.38, 0.36, 0.34]);
        box(g, x + c * 0.62, y, z + sn * 0.62, 0.06, 1.9, 0.75, rot, [0.44, 0.32, 0.2]);
        exclPush(x, z, 2.2); CR.avoid(x, z, 1.6); (out.marks.privies || (out.marks.privies = [])).push([x, z]); }
      // the footbridge over the Chulyshman, its paid gate
      const FB = def.footbridge;
      if (FB) {
        const [ax, az, bx, bz] = FB.path, L = Math.hypot(bx - ax, bz - az), rot = Math.atan2(bz - az, bx - ax), nxp = -(bz - az) / L, nzp = (bx - ax) / L, Pt2 = (t) => [ax + (bx - ax) * t, az + (bz - az) * t];
        let t0 = -1, t1 = -1; for (let k = 0; k <= 120; k++) { const [x, z] = Pt2(k / 120); if (ktRiv(x, z) > -2) { if (t0 < 0) t0 = k / 120; t1 = k / 120; } }   // (where it is over the water)
        if (t0 >= 0) {
          const ta = Math.max(0, t0 - 0.04), tb = Math.min(1, t1 + 0.04), [x0, z0] = Pt2(ta), [x1, z1] = Pt2(tb), y0 = ktGround(x0, z0) + 1.2, y1 = ktGround(x1, z1) + 1.2, span = (tb - ta) * L, lv = Math.max(ktLevel(x0, z0), ktLevel(x1, z1));
          const deck = (t) => { const u = (t - ta) / (tb - ta); return Math.max(lerp(y0, y1, u) - 1.4 * 4 * u * (1 - u), lv + 2.4); };   // (sagging a little, well above the water)
          const g = scen.get((x0 + x1) / 2, (z0 + z1) / 2), wood = [0.5, 0.38, 0.26], steel = [0.3, 0.31, 0.33], n = Math.max(8, Math.round(span / 2));
          for (let k = 0; k < n; k++) { const tm2 = ta + (tb - ta) * (k + 0.5) / n, [x, z] = Pt2(tm2), y = deck(tm2);
            box(g, x, y - 0.1, z, span / n + 0.06, 0.1, 1.3, rot, wood);   // the planks
            for (const sd of [-0.68, 0.68]) { box(g, x + nxp * sd, y, z + nzp * sd, 0.05, 1.05, 0.05, rot, steel); box(g, x + nxp * sd, y + 1.02, z + nzp * sd, span / n + 0.04, 0.05, 0.05, rot, steel); } }   // hangers, the cable along the top
          for (const [t, y] of [[ta, y0 - 1.2], [tb, y1 - 1.2]]) { const [x, z] = Pt2(t), gt = scen.get(x, z);   // the towers: an A-frame of logs each side, a beam across
            for (const sd of [-1, 1]) box(gt, x + nxp * sd, y - 0.3, z + nzp * sd, 0.24, 4.6, 0.24, rot, [0.42, 0.3, 0.2]);
            box(gt, x, y + 4.1, z, 0.26, 0.26, 2.3, rot, [0.42, 0.3, 0.2]); exclPush(x, z, 3); }
          out.marks.footbridge = Pt2((ta + tb) / 2);
        }
        if (FB.gate && ktDist(FB.gate[0], FB.gate[1]) < 380) { const [gx, gz] = FB.gate, y = ktGround(gx, gz), g = scen.get(gx, gz), c = Math.cos(rot), sn = Math.sin(rot);   // the paid gate: a ticket booth and a bar across the path
          box(g, gx - nxp * 2.2, y - 0.2, gz - nzp * 2.2, 2.2, 2.6, 2.0, rot, [0.6, 0.46, 0.3], null, true); box(g, gx - nxp * 2.2, y + 2.4, gz - nzp * 2.2, 2.6, 0.14, 2.4, rot, [0.2, 0.36, 0.62]);
          box(g, gx - nxp * 2.2 + c * 1.12, y + 1.0, gz - nzp * 2.2 + sn * 1.12, 0.05, 0.8, 1.0, rot, [0.16, 0.2, 0.26]);   // its window
          box(g, gx + nxp * 0.6, y + 0.9, gz + nzp * 0.6, 0.1, 0.1, 3.4, rot, [0.9, 0.2, 0.15]); box(g, gx + nxp * 2.4, y - 0.2, gz + nzp * 2.4, 0.16, 1.2, 0.16, rot, [0.4, 0.4, 0.42]);
          for (let k = 0; k < 3; k++) person(gx + (RC() - 0.5) * 6, gz + (RC() - 0.5) * 6, rot + (RC() - 0.5));
          exclPush(gx, gz, 5); out.marks.paidGate = [gx, gz]; }
      }
      // the rapids: patches of white water drifting down the stream (in stretches: where the bed steepens), boulders breaking it here and there
      const fgb = new GB(true), RR = rng(7871), fx = KT.rU[0], fz = KT.rU[1];
      for (const r of P.riv) for (let z = r.z0; z <= r.z1; z += 10) for (let x = r.x0; x <= r.x1; x += 10) {
        const x1 = x + (RR() - 0.5) * 8, z1 = z + (RR() - 0.5) * 8, e = ktRiv(x1, z1); if (e < 2.5 || ktDist(x1, z1) > 420) continue;
        const zone = P.n5(x1 * 0.5 + 300, z1 * 0.5); if (zone < 0.5 || RR() > 0.55) continue;
        const L2 = 6 + RR() * 12 * zone, W2 = Math.min(2.4 + RR() * 4, e * 1.6), px2 = -fz, pz2 = fx, y = ktLevel(x1, z1) + 0.05, ang = (RR() - 0.5) * 0.4, ca = Math.cos(ang), sa = Math.sin(ang);
        const dx = fx * ca - fz * sa, dz = fz * ca + fx * sa;   // (along the flow, a little askew)
        const V = (a, b) => [x1 + dx * (b - 0.5) * L2 + px2 * (a - 0.5) * W2, y, z1 + dz * (b - 0.5) * L2 + pz2 * (a - 0.5) * W2], M = (a, b) => { const m = Math.min(1, a * 3, (1 - a) * 3) * Math.min(1, b * 3.5, (1 - b) * 3.5); return [m, m, m]; };
        for (let ia = 0; ia < 2; ia++) for (let ib = 0; ib < 4; ib++) { const a0 = ia / 2, a1 = (ia + 1) / 2, b0 = ib / 4, b1 = (ib + 1) / 4;
          fgb.quadUp(V(a0, b0), V(a1, b0), V(a1, b1), V(a0, b1), [M(a0, b0), M(a1, b0), M(a1, b1), M(a0, b1)], [[a0, b0 * L2], [a1, b0 * L2], [a1, b1 * L2], [a0, b1 * L2]]); }
        nFoam++;
        if (RR() < 0.3 * zone) { const sz = 0.8 + RR() * 1.1; API.ROCK_SMOOTH = true; rock(scen.get(x1, z1), x1 - dx * L2 * 0.4, y - 0.35, z1 - dz * L2 * 0.4, sz * 1.2, sz * 0.8, sz, RR() * TAU, vary([0.46, 0.45, 0.43], RR, 0.1), RR, 0.25); API.ROCK_SMOOTH = false; }
      }
      if (!fgb.empty) { const m = new THREE.Mesh(fgb.geometry(), ktFoamMat(tex)); m.matrixAutoUpdate = false; m.renderOrder = 2; m.name = 'rapids'; root.add(m); }
    }

    /* ---- FINISH (the valley floor): the yellow warning board, the flying finish (chequered gantry, timing hut), the red board, STOP 200 m on, the end of the road ---- */
    {
      const [, , , i] = arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      const [hx, hz] = onSide(sFin + 2, 1, 2.2), hy = ktGround(hx, hz), gh = scen.get(hx, hz);
      box(gh, hx, hy, hz, 3.4, 2.6, 2.6, T.hd[i], [0.93, 0.92, 0.88], [0.3, 0.3, 0.32], true); box(gh, hx, hy + 1.2, hz, 3.45, 0.8, 2.65, T.hd[i], [0.16, 0.24, 0.36], null, true); exclPush(hx, hz, 5);
      for (const side of [-1, 1]) for (let s = sFin - 28; s < sFin + 12; s += 7) { const [px, pz, ii] = onSide(s, side, 1.4), py = ktGround(px, pz), gg = scen.get(px, pz);
        cyl(gg, px, py, pz, 0.06, 5, 5, [0.9, 0.9, 0.92]);
        API.flags.add(px + T.tx[ii] * 0.085, py + 4.9, pz + T.tz[ii] * 0.085, T.hd[ii], { chq: [3, 2, [0.08, 0.08, 0.08], [0.96, 0.96, 0.96]] }, 1.65, 1.1, 1); }   // (the chequered cloth waves: js/world-zastave.js)
      const board = (s, side, col, txt) => { const [px, pz, ii] = onSide(s, side, 0.9), py = ktGround(px, pz), gg = scen.get(px, pz);   // a board on two posts beside the road, facing the arriving cars
        for (const o of [-0.7, 0.7]) box(gg, px + T.nx[ii] * o, py - 0.2, pz + T.nz[ii] * o, 0.1, 1.6, 0.1, T.hd[ii], [0.3, 0.3, 0.32]);
        box(gg, px, py + 1.3, pz, 0.06, 1.0, 1.8, T.hd[ii], col); if (txt) { for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) if ((a + b) % 2) box(gg, px - T.tx[ii] * 0.04, py + 1.5 + b * 0.25, pz - T.tz[ii] * 0.04, 0.02, 0.25, 0.25, T.hd[ii], [0.08, 0.08, 0.08]); } exclPush(px, pz, 3); };
      board(sFin - 100, 1, [0.96, 0.8, 0.12], true); board(sFin + 1, -1, [0.86, 0.16, 0.12], true); board(Math.min(sFin + 200, T.len - 30), 1, [0.86, 0.16, 0.12], false);
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road down the valley: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
    }

    /* ---- the edges: a parapet of bare grey concrete where the ground falls away and round the outside of the hairpins (not on the
       plateau or the valley floor), the rock of the cut on the uphill side; a signal post every ~50 m where there is neither (knockable where it fits) ---- */
    /* ---- the side roads' cones across their mouths, the gates at their ends (stubProps) ---- */
    out.stubStats = stubProps({ scen, out, root, gH: ktGround, loc: { closed: 'ПРОЕЗД ЗАКРЫТ', gate: 'ЗАКРЫТО' }, posts: 'none' });
    let nRail = 0;
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)], tip = [new Uint8Array(N), new Uint8Array(N)];   // (tip: the inside of a hairpin, see below)
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];   // a drop: 2.4 m within 8 m of the barrier, or a fall-off farther out
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (ktGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iS0 = T.idx(sStart + 40), iS1 = T.idx(sFin - 40), beton = [0.6, 0.6, 0.575], postC = [0.48, 0.49, 0.52];
      for (const side of [-1, 1]) {
        const nd = need[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || T.hy[i] > -12 || ktLCf(T.px[i], T.pz[i], 3) > 0.5) nd[i] = 0;   // (the start, the plateau and the finish, the camps stay open)
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }   // close short gaps
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }   // drop tiny bits
        stubRails(nd, side);   // (open across the side roads' mouths)
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        // on the inside of a hairpin the barrier line shrinks to a point round the bend's centre: the parapet ends on both legs and a bank of the slope's
        // own earth stands between them (only what is drawn: the barrier itself, need and the posts stay as they are)
        const tp = tip[side > 0 ? 1 : 0];
        for (let i = 0; i < N - 1; i++) { const a = Q(i, 0, 0.35), b = Q(i + 1, 0, 0.35); if (nd[i] && nd[i + 1] && (b[0] - a[0]) * T.tx[i] + (b[2] - a[2]) * T.tz[i] < 0.3 * T.ds) tp[i] = 1; }
        for (let i = 0; i < N;) { if (!tp[i]) { i++; continue; } let j = i; while (j < N - 1 && tp[j]) j++; tipFill(i, j, side); i = j; }
        for (let i = 0; i < N - 1; i++) {
          if (tp[i]) continue;
          if (nd[i] && nd[i + 1]) {   // the parapet: 0.7 m of concrete, 0.4 m thick, cast in lengths each a little lighter or darker (no stripes: the user's choice of 23. 12. 2026)
            const g = scenB.get(T.px[i], T.pz[i]), uw = (p, q, r, t) => [[i / 3, p], [(i + 1) / 3, q], [(i + 1) / 3, r], [i / 3, t]], kB = 0.93 + 0.14 * crH(Math.floor(i / 3), side, 21), col = [beton[0] * kB, beton[1] * kB, beton[2] * kB], a = Q(i, -0.3, -0.05), b = Q(i + 1, -0.3, -0.05), c = Q(i + 1, 0.7, -0.05), d = Q(i, 0.7, -0.05), a2 = Q(i, -0.5, 0.35), b2 = Q(i + 1, -0.5, 0.35), c2 = Q(i + 1, 0.7, 0.35), d2 = Q(i, 0.7, 0.35), inn = Q(i, 0.2, 0.15);
            const n0 = g.N.length; g.quadO(a, b, c, d, col, inn, uw(-0.3, -0.3, 0.7, 0.7)); g.quadO(a2, b2, c2, d2, [col[0] * 0.9, col[1] * 0.88, col[2] * 0.84], inn, uw(-0.5, -0.5, 0.7, 0.7)); ktSoft(g, n0, 1.7);
            for (let q = n0; q < g.C.length; q += 3) if ((g.P[q] === a[0] && g.P[q + 1] === a[1]) || (g.P[q] === b[0] && g.P[q + 1] === b[1])) { g.C[q] *= 0.92; g.C[q + 1] *= 0.87; g.C[q + 2] *= 0.79; }   // (the road's dust at the foot)
            g.quadO(d, c, c2, d2, [col[0] * 1.04, col[1] * 1.04, col[2] * 1.04], inn, uw(0.702, 0.702, 1.1, 1.1));
          } else if (!nd[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !SB.mouthV[side > 0 ? 1 : 0][i]) mkPosts.push([i, side]);
        }
      }
      out.barKind = (i, side) => { const nd = need[side > 0 ? 1 : 0]; return nd[i] && (nd[i + 1] || nd[i - 1]) && !tip[side > 0 ? 1 : 0][i] ? 1 : -1; };   // (Render: what stands on the barrier line at sample i: 1 the concrete parapet, -1 nothing)
      const kp = katuProps(out, mkPosts, (i, side) => vp[side > 0 ? 1 : 0][i]).spots;   // knockable where they fit on the verge; the rest stay fixed beside the barrier line
      for (const sp of mkPosts) { if (kp.has(sp)) continue;
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.2, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.1, 0.1, 0.1], null, true);
      }
    }

    /* ---- the road signs (Russian, on white): the steep descent (22 %) at the top and halfway down, a dangerous bend before every hairpin, on the right
       facing the cars coming down ---- */
    {
      const sign = (s, cell) => { const [px, pz, ii] = onSide(s, 1, 0.9); if (excluded(px, pz)) return;
        const py = ktGround(px, pz), g = scen.get(px, pz); box(g, px, py - 0.2, pz, 0.08, 2.4, 0.08, T.hd[ii], [0.6, 0.61, 0.63]);
        bannerQ(px, py + 1.5, pz, -T.tx[ii], -T.tz[ii], 0.95, 0.95, 7 / 8, 1, cell / 8, (cell + 1) / 8, ban2); exclPush(px, pz, 1.5); CR.avoid(px, pz, 0.8); };
      sign(sTop + 30, 0); sign(sTop + 90, 4); sign(sStart + (def.hairpins && def.hairpins[3] ? def.hairpins[3][0] : 2000) + 60, 0);
      (def.hairpins || []).forEach(([d, , turn]) => sign(sStart + d - 40, turn > 0 ? 2 : 1));
    }

    // the race day (js/world-katu-dan.js): before the crowds, which keep clear of it
    if (World.ext.katuDan) out.katuDan = World.ext.katuDan({ def, scen, CR, excl, crSoft, exclPush, onSide, bannerQ, ban2, sStart, gH: ktGround, near: (x, z) => ktNear(x, z).dd, riv: ktRiv, slope: ktSlope });

    /* ---- spectators: the start and the finish, the checkpoints, the outsides of the hairpins where there is room, the camps at the foot ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // buildings, plots
      const M = { first: 2.4, gap: 1.05, below: 1.4, maxSlope: 0.6, excluded: hard, sit: 0.25, flag: 0.12, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 50, sStart + 60, sd, { rows: 3, dens: 0.55, label: 'KT start' }); run(sFin - 70, sFin + 14, sd, { rows: 3, dens: 0.55, label: 'KT finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 24, s0 + 20, side, { rows: 2, dens: 0.5, label: 'KT cp+' }); run(s0 - 20, s0 + 16, -side, { rows: 2, dens: 0.35, label: 'KT cp-' }); });
      (def.hairpins || []).forEach(([d, , turn], k) => { const sm = sStart + d; for (const sd of [-1, 1]) run(sm - 26, sm + 26, sd, { rows: 2, dens: sd === turn ? 0.45 : 0.3, flag: 0.15, below: 3, above: 8, maxSlope: 0.75, label: 'KT hairpin ' + (k + 1) }); });
      for (const sd of [-1, 1]) run(sTop - 60, sTop + 40, sd, { rows: 2, dens: 0.35, clump: 0.9, label: 'KT top' });
      for (const sd of [-1, 1]) run(sBot - 40, sBot + 110, sd, { rows: 2, dens: 0.3, clump: 0.9, label: 'KT camp' });
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);   // the trees keep clear of the crowds

    /* ---- the woods (instanced per 96 m chunk): larch and stone pine on the plateau and the shady slopes, birches at the edges, poplars and willows down by
       the river; shrubs dotted over the steppe slopes, junipers on the rocks; lone larches out on the steppe, lone stone pines on the steppe and the rock at the plateau edge. Right up to the ditch, thinner farther out ---- */
    ktSW = out;
    const tM = (ses) => ktLeafLook(ktSway(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cut), WIND), false, LOD.tier === 0, ses, wt),   // (the crowns sway in the wind)
      tMats = [tM([[1.5, 1.13, 0.52, 0.92], [1.12, 1.0, 0.9, 0.85]]), tM([[1, 1, 1, 0], [1, 1, 1, 0]]), tM([[0.98, 0.86, 0.58, 0.85], [1.2, 1.0, 0.8, 0.85]])], tMk = [0, 1, 0, 0, 2, 1];   // (larch, birch, poplar; stone pine and juniper, green all year; the shrubs)
    class KtChunks extends IChunks {}   // own class: the shared vegetation swaps only plain IChunks for its species shapes, which lack the drawn branches' edges (`aEd`) that the leaf cut and the shadows need
    const tk = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3].map((k, q) => new KtChunks(ktTreeGeo(k, q > 5), tMats[tMk[k]], q > 5 ? 128 : 96));   // (the last four: the trees farther from the road, never seen up close: half the branches, each broader)
    let nTrees = 0; const grmi = [];   // (grmi: the shrubs near the road, [x, z, radius]: dry grass and stones at their feet below)
    {
      const G = P.G, Lt = KTC * KTT, maxT = Math.round(90000 * dens), RT = rng(7841), SP = 5.2 / Math.sqrt(dens);   // (the cap is only a safety net)
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = ktDist(x, z); if (hd > 250) continue;
          if (hd > LOD.radius(90) && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;   // farther out every other spot (bigger trees: a closed canopy from above)
          let c = ktLC(x, z), grove = false;
          if (KTR && c === 1 && crH(xx, zz, 3.7) >= ktKf(x, z)) c = 2;   // (Realizem G: def.lc's forest that the measurement does not have by the road: the shrub steppe around it)
          const p = c === 1 ? 0.9 * ktWood(x, z) : c === 2 ? 0.34 : c === 0 ? 0.08 : c === 3 ? 0.05 : c === 4 ? 0.05 : 0;
          if (r1 > p) {   // (no plant here; where the measurement has more trees than def.lc: a tree of a grove, in clumps)
            if (!KTR || (c !== 0 && c !== 2)) continue;
            const k = ktKo(x, z); if (!(k > 1) || crH(xx, zz, 5.3) >= (k - 1) * KTPT / (1 - p) * 2 * sstep(0.35, 0.65, P.n7(x, z))) continue;
            grove = true;
          } else if (KTR && (c === 2 ? r3 >= 0.72 : c === 0 && r3 >= 0.5) && crH(xx, zz, 6.1) >= ktKo(x, z)) continue;   // (the scattered trees of the open slopes: as many as measured)
          if (ktRiv(x, z) > -3) continue;
          const nn = ktNear(x, z); if (nn.i >= 0 && nn.dd < 2.2) continue; if (nn.i >= 0 && nn.dd < 5 && r2 < 0.18) continue;
          if (excluded(x, z)) continue;
          const y = ktGround(x, z), A = y + base, low = sstep(800, 720, A), sl = ktSlope(x, z); if (sl > 1.3) continue;   // (none on the cliffs)
          let sp;
          if (c === 1) sp = r3 < 0.68 ? 0 : r3 < 0.92 ? 1 : 2;
          else if (c === 2) sp = r3 < 0.72 ? (sl > 0.7 && r4 < 0.5 ? 5 : 4) : r3 < 0.9 ? 0 : 2;
          else if (c === 4) sp = r3 < 0.7 ? 5 : 4;
          else sp = r3 < 0.5 ? 4 : r3 < 0.85 ? 0 : 2;
          if (grove) sp = r3 < 0.68 ? 0 : r3 < 0.92 ? 1 : 2;   // (a grove's trees: the forest's mix)
          if (low > 0.5 && (sp === 0 || sp === 2) && r4 < 0.6) sp = r4 < 0.35 ? 3 : 2;   // (down by the river: poplars, willows and birches)
          if (A > 1100 && c !== 1 && (sp === 0 || (c === 4 && r3 > 0.85))) sp = 1;   // (the steppe and the rock at the plateau edge: lone stone pines, not larches; Plantarium, Katu-Yaryk pass)
          const far = hd > 90 ? 1.15 : 1;
          let hgt, wid, col;
          if (sp === 0) { hgt = 15 + r4 * 13; wid = hgt * (0.42 + r2 * 0.12); col = r2 < 0.3 ? [0.92, 0.98, 0.9] : r2 < 0.8 ? [1, 1, 1] : [1.08, 1.06, 0.92]; }
          else if (sp === 1) { hgt = 12 + r4 * 9; wid = hgt * (0.62 + r2 * 0.14); col = [0.9 + r2 * 0.2, 0.92 + r4 * 0.16, 0.9 + r3 * 0.2]; }
          else if (sp === 2) { hgt = 10 + r4 * 7; wid = hgt * (0.7 + r2 * 0.2); col = [1, 1, 1]; }
          else if (sp === 3) { hgt = 11 + r4 * 8; wid = hgt * (0.85 + r2 * 0.2); col = r2 < 0.5 ? [1, 1, 1] : [0.9, 1.05, 0.95]; }
          else if (sp === 4) { hgt = 1.0 + r4 * 1.3; wid = 1.8 + r2 * 2.2; col = r2 < 0.35 ? [1.04, 1.02, 0.92] : [1, 1, 1];   // (some caragana yellower)
            const q = crH(xx, zz, 8.3), v = 0.8 + 0.32 * crH(xx, zz, 9.7); col = [col[0] * v * (q < 0.22 ? 1.1 : 1), col[1] * v * (q < 0.22 ? 0.97 : 1), col[2] * v * (q > 0.75 ? 1.12 : 1)];   // (each its own: lighter and darker, some dry, some greyer)
            if (nn.i >= 0 && nn.dd < 12) grmi.push([x, z, wid * far * 0.5]); }
          else { hgt = 0.6 + r4 * 0.5; wid = 2.2 + r2 * 2.4; col = [1, 1, 1]; }
          tk[sp < 4 && hd > 28 ? sp + 6 : sp].add(x, y - 0.15, z, r1 * 70, wid * far, hgt * far, col);
          if (++nTrees >= maxT) break grid;
        }
      }
    }
    if (out.marks.ribbons) { const [x, z] = out.marks.ribbons; tk[0].add(x, ktGround(x, z) - 0.15, z, 1, 7.6, 13, [1, 1, 1], true); nTrees++; }   // (the larch with the ribbons at the top; true: kept whatever the thinning near the road)
    const lt = KTR ? World.rastje.listje(def, tk.slice(0, 4)) : null;   // (Realizem G: the trees' foliage in the measured hue; the caragana and the juniper keep theirs: WorldCover has no shrub cells here)
    const n0 = root.children.length; let nF = 0; tk.forEach((t, q) => { const a = root.children.length; if (q === 6) nF = a; t.base.attributes.color.noSeason = true; t.addTo(root, true); for (const m of root.children.slice(a)) if (tMats.includes(m.material)) m.userData.tbPol = t.base.userData.pol; });   // (their seasons: ktLeafLook)
    const dmS = () => ktSway(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), WIND), dmT = ktLeafLook(dmS(), true), dmF = ktFarSen(dmS());   // (their shadows with the same gaps; those of the trees farther from the road, tk's last four, with plainer ones)
    root.children.slice(n0).forEach((m, q) => { if (!tMats.includes(m.material)) return; m.customDepthMaterial = n0 + q >= nF ? dmF : dmT; if (m.instanceColor) m.instanceColor.noSeason = true; });
    if (LOD.tier === 0) {   // (their shadow copies, IChunks: they share the instances' matrices with the trees; the shapes changed in place, before anything of them is on the graphics card: no new names drawn from the race's numbers)
      const SG = new Map(), by = new Map(root.children.slice(n0).filter((m) => m.castShadow && !tMats.includes(m.material)).map((m) => [m.instanceMatrix, m]));
      root.children.slice(n0).forEach((m) => { const c = tMats.includes(m.material) && by.get(m.instanceMatrix), k = tk.findIndex((t) => t.base.attributes.position === m.geometry.attributes.position); if (!c || k < 0 || k === 4 || k === 5) return;
        if (!SG.has(k)) SG.set(k, ktSenLo(k % 6, k > 5)); c.geometry.setAttribute('position', SG.get(k)); c.geometry.setIndex(null); });
    }
    ktRedke(root.children.slice(n0).filter((m) => tMats.includes(m.material) && m.userData.tbPol).map((m) => [m, m.geometry.boundingSphere.radius, m.userData.tbPol]));

    /* ---- the rock: crags along the cliffs (OpenStreetMap) and where the slope is steep beside the road, boulders fallen onto the verges; clumps of the
       steppe's feather grass and its flowers on the shoulders ---- */
    {
      const RV = rng(7851), RG = rng(7857), scen = scenR, sch = [[0.475, 0.455, 0.42], [0.425, 0.41, 0.38], [0.525, 0.5, 0.455]];
      API.ROCK_SMOOTH = false;   // (broken rock: edges, no rounded cobbles)
      // a stone standing on the slope: its foot down to the lowest ground around it (rock has no underside: on a slope its lower edge hung in the air), its
      // top where it was, but the whole no taller than 1.6 of its half width, less on a steep face (sunk into it: it stood out of the wall as a pillar)
      const sit = (g, x, cy, z, rx, ry, rz, rot, col, R, jit) => { const n0 = g.N.length, v = sit0(g, x, cy, z, rx, ry, rz, rot, col, R, jit), y0 = ktGround(x, z), st = ktSlope(x, z) > 0.7; ktSoft(g, n0, st ? 1.15 : 0.8);
        for (let i = n0; i < g.P.length; i += 3) { const k = (0.66 + 0.34 * clamp((g.P[i + 1] - (st ? ktGround(g.P[i], g.P[i + 2]) : y0)) / ((st ? 0.3 : 0.6) * ry), 0, 1)) * (st ? 0.86 : 1); g.C[i] *= k; g.C[i + 1] *= st ? k * 0.97 : k; g.C[i + 2] *= k; }   // (darker towards the ground; on a steep face (st) towards the face itself, not the whole lower half: it was a dark patch on it)
        return v; }, sit0 = (g, x, cy, z, rx, ry, rz, rot, col, R, jit) => { const c = Math.cos(rot), s = Math.sin(rot); let lo = cy - 0.4 * ry, up = -1e9, dn = 1e9;
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, u = Math.cos(a) * rx * 0.95, v = Math.sin(a) * rz * 0.95, y = ktGround(x + u * c - v * s, z + u * s + v * c); lo = Math.min(lo, y - 0.1); up = Math.max(up, y); dn = Math.min(dn, y); }
        const h = Math.min(cy + 0.6 * ry - lo, Math.max(ry, 1.6 * rx) * Math.min(1, 1.2 / Math.hypot(1, (up - dn) / (1.9 * Math.min(rx, rz))))); rock(g, x, lo + 0.4 * h, z, rx, h, rz, rot, col, R, jit); };
      for (let s = 4; s < T.len - 4; s += 3.4) for (const side of [-1, 1]) {   // the verges: small stones
        const [x, z] = onSide(s, side, 1.2 + RV() * 6); if (ktNear(x, z).dd < 0.8 || excluded(x, z) || ktRiv(x, z) > -3) continue;
        const y = ktGround(x, z), g = scen.get(x, z), r = RV();
        if (r >= 0.3 && r < 0.42) { const sz = 0.25 + RV() * 0.4; sit(g, x, y + sz * 0.3, z, sz * 1.2, sz, sz, RV() * TAU, vary(sch[Math.floor(RV() * 3)], RV, 0.1), RV, 0.3); }
      }
      // the clumps of feather grass and the wild flowers on the steppe beside the road (the new look's: instanced, swaying in the wind, the clumps in the
      // colour of the ground under them, the seasons paint them as grass); not on the rock, in the woods, the camps or the crowds
      const tm = tuftWindMat(WIND), tu = new IChunks(ktTuftGeo(), tm, 160), fl = new IChunks(tuftGeo(true), tm, 160);
      for (let s = 3; s < T.len - 3; s += 2.2) for (const side of [-1, 1]) {
        if (crH(s, side, 5) < 0.18) continue;   // (gaps)
        const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], o = bar + 1.6 + Math.pow(crH(s, side, 6), 1.6) * 7, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
        let c = ktLC(x, z); if (KTR && c === 1 && ktKf(x, z) < 0.5) c = 2;   // (Realizem G: grass where def.lc's forest by the road is gone)
        if ((c !== 0 && c !== 2 && c !== 4) || excluded(x, z) || ktRiv(x, z) > -3) continue;
        const sl = ktSlope(x, z); if (sl > (c === 4 ? 0.22 : 0.9) || (c === 4 && crH(x, z, 14) > 0.6)) continue;   // (the bare flat ground: fewer)
        const y = ktGround(x, z) - 0.02, u = crH(x, z, 7), gc = ktCol(x, z, y, 1 / Math.hypot(sl, 1), o - bar), dry = crH(x, z, 25) < 0.4 ? 1.35 : 1, m = API.pkGMean * (0.95 + 0.2 * crH(x, z, 8)) * dry;   // (dry: last year's stalks, lighter than the ground: these are what the eye finds from the car)
        tu.add(x, y, z, u * 26, (0.5 + 0.6 * crH(x, z, 9)) * dry, (0.35 + 0.35 * crH(x, z, 10)) * dry, c === 4 ? [gc[0] * m * 1.1, gc[1] * m * 1.04, gc[2] * m * 0.76] : [gc[0] * m, gc[1] * m, gc[2] * m]);   // (on the bare ground dry, not in the colour of the stones)
        if (u < 0.22) { const f = 0.85 + 0.15 * crH(x, z, 11); fl.add(x + 0.2, y, z - 0.1, u * 41, 0.8 + 0.3 * crH(x, z, 12), 0.5 + 0.2 * crH(x, z, 13), [f, f, f]); }
      }
      const vgY = (i, side, off) => { const q = ktVp[side > 0 ? 1 : 0][i]; if (off > q[q.length - 1][0]) return null;   // (the height of the verge's surface off metres from the road's middle; null past its outer edge)
        for (let k = q.length - 1; k > 0; k--) if (off >= q[k - 1][0]) return T.hy[i] + lerp(q[k - 1][1], q[k][1], clamp((off - q[k - 1][0]) / Math.max(1e-6, q[k][0] - q[k - 1][0]), 0, 1)); return T.hy[i] + q[0][1]; };
      for (let s = 3.7; s < T.len - 3; s += 1.4) for (const side of [-1, 1]) {   // smaller clumps nearer the road, where the gravel ends, in drifts
        if (crH(s, side, 15) > 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(s * 0.083 + side * 2.1) * Math.sin(s * 0.031 + side))) continue;
        const i = T.idx(s), j = Math.min(N - 1, i + 1), bar = side > 0 ? T.br[i] : T.bl[i], wall = out.barKind(i, side) === 1, o = bar + (wall ? 0.6 : -0.6) + (wall ? 1.2 : 2.4) * crH(s, side, 16), al = crH(s, side, 17) * T.ds;
        const x = T.px[i] + T.nx[i] * side * o + T.tx[i] * al, z = T.pz[i] + T.nz[i] * side * o + T.tz[i] * al, h = vgY(i, side, o), c = ktLC(x, z); if (h === null || (c > 2 && (c !== 4 || ktSlope(x, z) > 0.22)) || excluded(x, z) || ktRiv(x, z) > -3) continue;
        const gc = ktCol(x, z, h, 0.95, o - bar), dry = crH(x, z, 26) < 0.45 ? 1.4 : 1, m = API.pkGMean * (0.92 + 0.22 * crH(x, z, 18)) * dry;
        tu.add(x, h + (T.hy[j] - T.hy[i]) * al / T.ds - 0.02, z, crH(x, z, 19) * TAU, (0.3 + 0.4 * crH(x, z, 20)) * dry, (0.22 + 0.26 * crH(x, z, 21)) * dry, c === 4 ? [gc[0] * m * 1.1, gc[1] * m * 1.04, gc[2] * m * 0.76] : [gc[0] * m, gc[1] * m, gc[2] * m]);
      }
      grmi.forEach(([gx, gz, gr], n) => { if (LOD.tier === 0 && n % 3) return;   // round the shrubs by the road: last year's grass in a broken ring, a stone or two caught in it (its own numbers: nothing else moves)
        const m0 = 2 + Math.floor(crH(gx, gz, 23) * 3);
        for (let k = 0; k < m0; k++) { const a = (k + crH(gx, gz, 24 + k)) / m0 * TAU, o = gr * (0.85 + 0.3 * crH(gx, gz, 31 + k)), x = gx + Math.cos(a) * o, z = gz + Math.sin(a) * o, sl = ktSlope(x, z); if (ktNear(x, z).dd < 0.9 || sl > 0.9 || excluded(x, z) || ktRiv(x, z) > -3) continue;
          const y = ktGround(x, z), u = crH(x, z, 41), gc = ktCol(x, z, y, 1 / Math.hypot(sl, 1), 3), m = API.pkGMean * (1.12 + 0.36 * u);
          tu.add(x, y - 0.02, z, u * TAU, 0.6 + 0.5 * crH(x, z, 42), 0.32 + 0.28 * crH(x, z, 43), [gc[0] * m * 1.08, gc[1] * m, gc[2] * m * 0.84]);
          if (LOD.tier > 0 && u > 0.55) { const sz = 0.12 + 0.2 * crH(x, z, 44), sx = x + Math.cos(a) * 0.35, zz = z + Math.sin(a) * 0.35, v = 0.88 + 0.24 * crH(x, z, 45); sit(scen.get(sx, zz), sx, ktGround(sx, zz) + sz * 0.25, zz, sz * 1.25, sz * 0.8, sz, u * TAU, [0.5 * v, 0.475 * v, 0.435 * v], RG, 0.3); } } });
      const vgr = new THREE.Group(); vgr.name = 'verge'; root.add(vgr);
      out.nTufts = tu.addTo(vgr, false) + fl.addTo(vgr, false); vgr.traverse(m => { if (m.isInstancedMesh && m.instanceColor) m.instanceColor.ground = true; });   // (the seasons paint the clumps as grass)
      for (let s = 10; s < T.len - 10; s += 7) for (const side of [-1, 1]) {   // boulders at the foot of the cuts
        if (RV() > 0.35) continue;
        const o = 1.6 + Math.pow(RV(), 1.5) * 36, [x, z] = onSide(s, side, o), sz = 0.5 + RV() * 1.3; if (ktNear(x, z).dd < sz + 0.6 || excluded(x, z) || ktRiv(x, z) > -3) continue;
        const sl = ktSlope(x, z), rk = ktLC(x, z) === 4; if (sl < 0.4 && !rk) continue;
        sit(scen.get(x, z), x, ktGround(x, z) + sz * 0.3, z, sz * 1.2, sz, sz, RV() * TAU, vary(sch[Math.floor(RV() * 3)], RV, 0.1), RV, 0.3);
      }
      // the bank on the right at 2180 and 4180 m after the start with the rock showing through it (the user's choice of 23. 12. 2026; no source says where
      // each stands): broken outcrops up the slope, smaller stones at their foot, all of them behind the barriers of both legs; from sequences of their own.
      // On a steep face a stone set by sit() sinks in (see above), so there an outcrop is a closed lump half in the face
      let nSk = 0;
      for (const m of [2180, 4180]) { const RS = rng(7853 + m);
        for (let q = 0, k = 0; q < 160 && k < 26; q++) {
          const u = RS(), big = k < 11 && q < 110, r0 = big ? 1.0 + RS() * 1.5 : 0.3 + RS() * 0.5, [x, z] = onSide(sStart + m + (u - 0.5) * 62, 1, r0 * 1.35 + 0.7 + Math.pow(RS(), 1.4) * (big ? 13 : 9)), rot = RS() * TAU, h = 0.7 + RS() * 0.5, c = vary(sch[Math.floor(RS() * 3)], RS, 0.08);
          if (ktNear(x, z).dd < r0 * 1.3 + 0.5 || excluded(x, z) || ktRiv(x, z) > -3) continue;
          const y = ktGround(x, z), g = scen.get(x, z); k++; nSk++;
          if (ktSlope(x, z) > 0.9) ico(g, x, y, z, Math.min(1.35, r0 * 1.05), 0.7 + h * 0.25, [c[0] * 1.24, c[1] * 1.14, c[2] * 1.1], RS, 0.5);   // (lighter: on the face it turns from the sun, and stood there as a dark patch)
          else sit(g, x, y + r0 * 0.25, z, r0 * 1.25, r0 * h, r0, rot, c, RS, 0.32);
        } }
      out.nSkaleDesno = nSk;
      API.ROCK_SMOOTH = false;
      const crag = (x, z, big) => { if (excluded(x, z) || ktNear(x, z).dd < 6 || ktRiv(x, z) > -4) return; const y = ktGround(x, z), g = scen.get(x, z), n = 2 + Math.floor(RV() * 3), b0 = vary(sch[Math.floor(RV() * 3)], RV, 0.08);
        for (let q = 0; q < n; q++) { const r0 = (big ? 2.4 : 1.8) + RV() * 3.2, qx = x + (RV() - 0.5) * 7, qz = z + (RV() - 0.5) * 7, qy = ktGround(qx, qz); if (ktNear(qx, qz).dd < r0 + 1) continue;
          sit(g, qx, qy + r0 * 0.4, qz, r0, r0 * (0.8 + RV() * 0.9), r0 * (0.7 + RV() * 0.4), RV() * TAU, vary(b0, RV, 0.08), RV, 0.35); } };
      for (let s = 16; s < T.len - 16; s += 16) for (const side of [-1, 1]) { if (RV() < 0.45) continue; const [x, z] = onSide(s, side, 8 + RV() * 60); if (ktSlope(x, z) >= 0.7) crag(x, z, false); }   // where the slope is steep
      for (const c of def.cliffs || []) for (let k = 0; k + 3 < c.length; k += 2) {   // along the cliffs: every ~14 m
        const ax = c[k], az = c[k + 1], bx = c[k + 2], bz = c[k + 3], L = Math.hypot(bx - ax, bz - az);
        for (let t = RV() * 14; t < L; t += 11 + RV() * 8) { const x = ax + (bx - ax) * t / L, z = az + (bz - az) * t / L; if (ktDist(x, z) < 330) crag(x, z, true); } }
    }

    /* ---- finish the meshes ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true); scenR.addTo(sceneryGroup, out.matKt = ktRockLook(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), 2.2), true, true); out.matKt.userData.noVz = true; for (const m of sceneryGroup.children) if (m.material === out.matKt) m.userData.noAO = true;   // (on the slopes the strips of js/world.js at their feet hung in the air: a grey rectangle by the boulder at 3.1 km)
   
    ktBL = 3 * T.ds; const bMat = ktBetonLook(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut)); bMat.userData.noVz = true; scenB.addTo(sceneryGroup, bMat, true, true);   // (noVz, as the rest of the things: a wheel does not climb a parapet, js/vzmetenje.js)
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: ktAtlas(cpAlt), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: ktAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'katu', { gH: ktGround, slope: ktSlope, lc: ktLC, near: ktNear, vp: ktVp, edge: ktEdge, gr: (x, z) => ktToR(ktGCol(x, z)), tl: ktGCol, bad: (x, z) => ktRiv(x, z) > -4 });   // (js/world-katu-obcestje.js takes this call: the lines beside the road and the stones on its edges, none of the shared roadside layers; slope and lc are for those layers, where this file is loaded last and its hook is gone: tests/lib/svet.js)
    root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !(o.geometry.groups || []).length) ktSpoji(o.geometry); });
    ktVp = ktEdge = null;
    out.stats = { trees: nTrees, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), foam: nFoam, sideRoads: out.stubStats.n };   // (read by the tests)
    if (KTR) out.rastje = { moc: World.rastje.MOC, tla: KTR.tla, golo: KTR.golo, drevesa: lt };   // (Realizem G: the hue multipliers of this build)
    return out;
  }

  Object.defineProperties(API, { KT: { get: () => KT, set: (v) => { KT = v; } } });
  World.keep('KT', 'katu');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.katu = (scene, tex, opts) => { try { return buildKatu(scene, tex, opts); } finally { KTR = null; } };   // (Realizem G's data: only while it builds)
})();
