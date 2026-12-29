/* =========================================================================
   WORLD — Portobelo (theme 'portobelo'): an open road on the Caribbean coast of Panama by the bay of Portobelo (docs/proge/portobelo.md). Its own
   builder (World.ext.portobelo) in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land
   cover, as Luanda) and the scenery data of js/data/portobelo.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the houses of the town in their OSM
   footprints and more of the same where the land is built up (bright painted walls, low roofs of corrugated metal), the palms, the dark crowns
   of the rainforest and its tall trees over the green ground, the concrete barriers, the dark rocks by the bay, and by the water at the edge of
   the town the old Spanish fort of coral stone (its battery walls after its OSM outline: the model of assets/landmarks/portobelo.glb, made in
   Blender by tools/znamenitost/, World.znamenitost; until it has loaded, or if it cannot, the simpler one built here). Farther out only the
   terrain from the heights, the sea to the horizon and the green hills. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, shoreBand,
    sstep, valueNoise2, vary, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const SEA = 0;   // the sea's level: the track's heights are metres above the sea

  // ---- the trees (unit height 1, instanced, their vertices shared: AB): 0 a palm (a slender leaning trunk, a crown of arching fronds that hang
  //      at their tips), 1 a forest tree (its crown of many leaf clumps of unequal size and green), 2 a tall
  //      forest tree (a pale straight trunk on buttresses, a wide flat crown in tiers over the rest), 3 a slimmer forest tree, its clumps in
  //      storeys, 4 the undergrowth (no trunk, fewer clumps), 5 the forest trees and 6 the tall ones away from the road (FAR_T: fewer, larger clumps). (25. 12. 2026) Crowns of one or two big clumps had an angular outline from the camera above the car ----
  // FAR_T (the phone's vertices, 26. 12. 2026): beyond [0] metres from the barrier a forest tree is the plainer one (kinds 5 and 6); beyond [1] metres
  // [2] of them stand, each [3] times as broad, so the canopy stays closed
  const FAR_T = [18, 34, 0.55, 1.32], NOTR = -0.35, NOTR5 = -0.2;
  function pbTreeGeo(kind) {
    const { AB, aPuff, aTrunk } = API, b = new AB(), R = rng(1675 + kind), bark = [0.5, 0.43, 0.34];
    // n clumps in a ring round the trunk: their distance d, height y, radius r, flattening sy
    const ring = (n, d, y, r, sy, cols, a0) => { for (let k = 0; k < n; k++) { const a = a0 + (k + (R() - 0.5) * 0.5) / n * TAU, q = 0.85 + R() * 0.3;
      aPuff(b, Math.cos(a) * d * q, y + (R() - 0.5) * 0.07, Math.sin(a) * d * q, r * (0.85 + R() * 0.3), sy, vary(cols[k % cols.length], R, 0.14), R, 0.5, 0.62, 1.16, -0.45); } };
    // the crown lit as one: each leaf vertex's normal half its clump's, half the crown's (its middle at y, half its height h), its colour darker low
    // and inside the crown, flecked, so that the clumps read as foliage and not as balls
    const crown = (n0, y, h, rr) => { for (let v = n0; v < b.P.length / 3; v++) { const o = v * 3, x = b.P[o] / rr, yy = (b.P[o + 1] - y) / h, z = b.P[o + 2] / rr, l = Math.hypot(x, yy, z) || 1;
      const n = [b.N[o] * 0.45 + x / l * 0.55, b.N[o + 1] * 0.45 + yy / l * 0.55 + 0.12, b.N[o + 2] * 0.45 + z / l * 0.55], m = Math.hypot(n[0], n[1], n[2]) || 1, k = clamp(0.62 + 0.42 * Math.min(1, l) + 0.1 * yy, 0.55, 1.12) * (0.84 + R() * 0.32);
      for (let q = 0; q < 3; q++) { b.N[o + q] = n[q] / m; b.C[o + q] *= k; } } };
    // the faces turned in toward the crown's middle (its clumps' backs, behind the others' fronts) left out: a face whose normal looks inward by more than lim
    const hollow = (y, lim) => { const P = b.P, I = [], cv = new THREE.Vector3(), e = new THREE.Vector3(), n = new THREE.Vector3(), at = (i) => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      for (let k = 0; k < b.I.length; k += 3) { const p = at(b.I[k]), q = at(b.I[k + 1]), s = at(b.I[k + 2]); cv.copy(p).add(q).add(s).divideScalar(3); n.copy(q).sub(p).cross(e.copy(s).sub(p)).normalize();
        cv.y -= y; if (b.I[k] < b.nT || n.dot(cv.normalize()) >= lim) I.push(b.I[k], b.I[k + 1], b.I[k + 2]); } b.I = I; };
    if (kind === 0) {
      const lf = [0.34, 0.54, 0.2], lfD = [0.24, 0.43, 0.16], lean = 0.08, n = 13, tx = lean, ty = 0.95;
      aTrunk(b, 0, -0.02, 0, 0.026, 0.5, 5, bark, 0.02); aTrunk(b, lean * 0.5, 0.46, 0, 0.02, 0.5, 5, [0.58, 0.5, 0.38], 0.016);
      for (let k = 0; k < n; k++) {   // a frond: its rib in three lengths, up and over, the leaflets hanging to both sides of it
        const a = k / n * TAU + R() * 0.3, Lf = 0.25 + R() * 0.07, up = k % 3 === 0 ? 0.1 : 0.035, c = vary(k % 2 ? lf : lfD, R, 0.12), dx = Math.cos(a), dz = Math.sin(a), hang = 0.13 + R() * 0.08;
        const rib = [[0, 0, 0.006], [0.38, up, 0.05], [0.74, up - 0.035, 0.042], [1, up - hang, 0.004]].map(([u, y, w]) => [-1, 0, 1].map((q) => {
          const x = tx + dx * Lf * u - dz * w * q, z = dz * Lf * u + dx * w * q, k2 = q ? 0.82 : 1.12; return b.v(x, ty + y - Math.abs(q) * w * 0.45, z, dx * 0.2 - dz * q * 0.35, 0.92, dz * 0.2 + dx * q * 0.35, [c[0] * k2, c[1] * k2, c[2] * k2]); }));
        for (let j = 0; j < 3; j++) for (const q of [0, 1]) { const inn = [tx + dx * Lf * 0.5, ty - 3, dz * Lf * 0.5]; b.t(rib[j][q], rib[j][q + 1], rib[j + 1][q + 1], inn); b.t(rib[j][q], rib[j + 1][q + 1], rib[j + 1][q], inn); }
      }
      aPuff(b, tx, ty - 0.035, 0, 0.026, 0.8, [0.46, 0.4, 0.16], R, 0.2, 0.8, 1.1);   // (the nuts under the crown)
    } else if (kind === 1) {
      aTrunk(b, 0, -0.02, 0, 0.034, 0.5, 5, bark, 0.024);
      const G1 = [[0.2, 0.34, 0.14], [0.26, 0.41, 0.16], [0.16, 0.3, 0.13]];
      const n0 = b.P.length / 3;
      ring(7, 0.3, 0.53, 0.17, 0.9, G1, 0.2); ring(5, 0.21, 0.7, 0.17, 0.84, G1, 0.9); ring(3, 0.1, 0.84, 0.15, 0.8, [G1[1], G1[0]], 0.4); crown(n0, 0.62, 0.34, 0.42); b.nT = n0; hollow(0.62, NOTR);
    } else if (kind === 2) {
      aTrunk(b, 0, -0.02, 0, 0.032, 0.78, 6, [0.72, 0.68, 0.6], 0.02); aTrunk(b, 0, -0.02, 0, 0.06, 0.1, 4, [0.62, 0.58, 0.5]);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + R() * 0.5; aTrunk(b, Math.cos(a) * 0.05, 0.66, Math.sin(a) * 0.05, 0.012, 0.16, 4, [0.68, 0.64, 0.56]); }
      const G2 = [[0.27, 0.41, 0.18], [0.21, 0.36, 0.15], [0.32, 0.45, 0.19]];
      const n0 = b.P.length / 3;
      ring(9, 0.35, 0.8, 0.14, 0.5, G2, 0); ring(5, 0.19, 0.875, 0.16, 0.5, G2, 0.6); ring(2, 0.06, 0.93, 0.12, 0.5, G2, 0); crown(n0, 0.82, 0.15, 0.46); b.nT = n0; hollow(0.8, NOTR);
    } else if (kind === 4) {
      const G4 = [[0.21, 0.36, 0.14], [0.28, 0.43, 0.16], [0.17, 0.31, 0.13]], n0 = 0;
      ring(5, 0.27, 0.58, 0.2, 0.86, G4, 0.2); ring(3, 0.12, 0.78, 0.19, 0.84, G4, 0.9); crown(n0, 0.62, 0.34, 0.42);
    } else if (kind === 5) {
      aTrunk(b, 0, -0.02, 0, 0.034, 0.6, 4, bark);
      const G5 = [[0.2, 0.34, 0.14], [0.26, 0.41, 0.16], [0.16, 0.3, 0.13]], n0 = b.P.length / 3;
      ring(5, 0.25, 0.54, 0.21, 0.95, G5, 0.2); ring(3, 0.13, 0.78, 0.2, 0.86, G5, 0.9); crown(n0, 0.62, 0.34, 0.42); b.nT = n0; hollow(0.62, NOTR5);
    } else if (kind === 6) {
      aTrunk(b, 0, -0.02, 0, 0.034, 0.82, 4, [0.72, 0.68, 0.6]);
      const G6 = [[0.27, 0.41, 0.18], [0.21, 0.36, 0.15], [0.32, 0.45, 0.19]], n0 = b.P.length / 3;
      ring(6, 0.32, 0.81, 0.18, 0.5, G6, 0); ring(2, 0.11, 0.9, 0.18, 0.5, G6, 0.6); crown(n0, 0.82, 0.15, 0.46); b.nT = n0; hollow(0.8, NOTR5);
    } else {
      aTrunk(b, 0, -0.02, 0, 0.03, 0.6, 5, [0.6, 0.55, 0.46], 0.02);
      const G3 = [[0.29, 0.43, 0.15], [0.22, 0.37, 0.16], [0.35, 0.47, 0.18]];
      const n0 = b.P.length / 3;
      ring(7, 0.27, 0.48, 0.14, 0.75, G3, 0.4); ring(5, 0.19, 0.67, 0.14, 0.75, G3, 1.1); ring(3, 0.09, 0.84, 0.12, 0.85, G3, 0); crown(n0, 0.62, 0.36, 0.38); b.nT = n0; hollow(0.62, NOTR);
    }
    return b.geometry();
  }
  function pbGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): a damp green-brown tone with flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1676), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(1677, 40), n2 = valueNoise2(1678, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.78 + wr(n1, i, j) * 0.16 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 196 * k); d[o + 1] = Math.min(255, 204 * k); d[o + 2] = Math.min(255, 172 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 80 + r() * 60; x.fillStyle = `rgba(${g + 14},${g},${g - 16},0.35)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  /* ---- the town's streets away from the road (26. 12. 2026, OpenStreetMap, up to 62 m from the road): the houses stood in one lawn. Each: its surface
     (t), half its width in m (w: not mapped; an estimate by the kind of the way), its line (x, z in turn), its pavements by the stretch of the line
     (p: 1 right of it, -1 left, 2 both, 0 none; mapped), its layer over the ground where two cross (n). Where a way meets the main road, its first stretch is a side road of def.stranske (27. 12.: 744632084
     whole, 744927422 and 604025441 up to their first point here). Ways: 744927422, 624771823, 338542032, 30741516,
     624771824, 624771825 | 744632082, 744632081 | 604025448 | 604025449 | 338713127, 338713002, 1437021093 | 744632084 |
     744632086 | 624771831, 624771832 | 338713003 | 624771830 | 670927185 | 744632080 | 604025441 | 604025442 | 604025443 ---- */
  const ULICE = [
    { t: 'asfalt', w: 2.4, n: 1, p: [2, -1, -1, -1, 0, 0, 0], xy: [1858.4, -703.0, 1876.6, -706.8, 1887.9, -707.9, 1909.3, -709.4, 1944.1, -711.0, 1986.2, -707.6, 2018.0, -705.6, 2084.9, -709.0] },
    { t: 'asfalt', w: 2.4, n: 2, p: [2, 2, 2], xy: [1867.5, -760.1, 1869.6, -742.1, 1873.0, -737.9, 1876.6, -706.8] },
    { t: 'asfalt', w: 2.4, n: 0, p: [0, 0, 0], xy: [1909.3, -709.4, 1908.1, -741.1, 1941.6, -743.2, 1944.1, -711.0] },
    { t: 'plosce', w: 2.4, n: 1, p: [2, 2], xy: [1908.1, -741.1, 1904.2, -739.1, 1873.0, -737.9] },
    { t: 'beton', w: 2.4, n: 1, p: [0, 0, 0, 0, 0, 0, 0, 0, 0, -1, -1, 1, 1], xy: [1466.4, -708.9, 1472.4, -721.5, 1476.9, -723.8, 1527.7, -727.8, 1564.6, -726.8, 1576.8, -726.7, 1589.0, -728.0, 1596.9, -730.6, 1611.0, -736.8, 1621.9, -740.2, 1653.6, -749.8, 1661.1, -752.4, 1676.3, -757.4, 1720.5, -770.0] },
    { t: 'beton', w: 1.5, n: 0, xy: [1661.1, -752.4, 1672.2, -709.1] },
    { t: 'tlak', w: 2.4, n: 1, p: [2, 2, -1, -1], xy: [1751.7, -736.0, 1739.5, -732.6, 1731.6, -730.5, 1678.4, -712.5, 1675.6, -710.7] },
    { t: 'tlak', w: 2.4, n: 0, p: [2], xy: [1720.5, -770.0, 1731.6, -730.5] },
    { t: 'tlak', w: 2.4, n: 0, p: [2], xy: [1782.6, -775.7, 1788.1, -748.5] },
    { t: 'tlak', w: 1.25, n: 1, xy: [1788.1, -748.5, 1828.5, -754.4] },
    { t: 'zemlja', w: 1.5, n: 0, xy: [1847.7, -703.2, 1843.6, -739.1, 1869.6, -742.1] },
    { t: 'dovoz', w: 1.5, n: 0, xy: [2230.1, -721.9, 2222.5, -796.0] },
    { t: 'dovoz', w: 1.2, n: 0, xy: [2259.5, -728.7, 2250.2, -814.9] },
    { t: 'dovoz', w: 2.4, n: 0, xy: [2289.3, -724.2, 2276.6, -841.4] },
  ];
  // their tones over the asphalt's (tlak: the stones') texture; the way's surface is mapped, its tone an estimate (as the side roads drawn already);
  // dovoz: a service way with no surface mapped, as those of World.cesta.stranske
  const TON_U = { asfalt: [0.78, 0.78, 0.8], beton: [1.34, 1.31, 1.22], plosce: [1.26, 1.14, 0.98], tlak: [1.4, 1.35, 1.25], zemlja: [1.3, 1.06, 0.76], dovoz: [1.5, 1.42, 1.26] };
  // the masts of the lit pitch (way 668708896, lit=yes; their places at its corners, their number and height are estimates)
  const STEBRI = [[1744.2, -682.5], [1766.5, -683.6], [1767.4, -666.5], [1745.0, -665.5]];
  // a street's line: its corners cut round (up to 3 m each side), then a point about every `step` m: [x, z, the stretch of the line]
  function ulicaTocke(P, step) {
    const o = [], put = (a, b, s) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), s]); };
    let a = P[0];
    for (let k = 1; k < P.length; k++) {
      const p = P[k], l = Math.hypot(p[0] - P[k - 1][0], p[1] - P[k - 1][1]); if (k === P.length - 1) { put(a, p, k - 1); o.push([p[0], p[1], k - 1]); break; }
      const q = P[k + 1], m = Math.hypot(q[0] - p[0], q[1] - p[1]), u = Math.min(3, l * 0.45) / l, v = Math.min(3, m * 0.45) / m;
      const e = [lerp(p[0], P[k - 1][0], u), lerp(p[1], P[k - 1][1], u)], f = [lerp(p[0], q[0], v), lerp(p[1], q[1], v)]; put(a, e, k - 1);
      for (let j = 0; j < 3; j++) { const t = j / 3, w = 1 - t; o.push([w * w * e[0] + 2 * w * t * p[0] + t * t * f[0], w * w * e[1] + 2 * w * t * p[1] + t * t * f[1], j < 2 ? k - 1 : k]); }
      a = f;
    }
    return o;
  }
  // the streets' strips: one mesh with the asphalt's texture, one with the stones', the pavements' slabs with the scenery. On the ground, 0.8 m behind the
  // barrier at least, narrower where that or a mapped house is nearer; none over a side road already drawn (inSR)
  function risiUlice(ulice, { root, scen, aMat, inSR }) {
    const B = PB_DATA.bld.map(([x, z, l, w, a]) => [x, z, l / 2, w / 2, Math.cos(a), Math.sin(a)]), st = { ulice: [], plocnik: 0, stebri: 0 };
    const bldD = (x, z) => { let d = 1e9; for (const [bx, bz, hl, hw, ca, sa] of B) { const dx = x - bx, dz = z - bz; if (Math.abs(dx) + Math.abs(dz) > 90) continue; d = Math.min(d, Math.hypot(Math.max(Math.abs(dx * ca + dz * sa) - hl, 0), Math.max(Math.abs(dz * ca - dx * sa) - hw, 0))); } return d; };
    const prost = (x, z) => { const n = nrNear(x, z); return n.i < 0 || n.dd >= 0.8; };
    const vUlici = (x, z, jaz, m) => ulice.some((u) => u !== jaz && u.L.some((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 < (u.w + m) ** 2));
    const asf = new RB(true), tlak = new RB(true), WALK = [0.47, 0.46, 0.42], WALK_E = [0.36, 0.35, 0.32];
    for (const u of ulice) {
      const L = u.L, n = L.length, g = u.t === 'tlak' ? tlak : asf, tile = u.t === 'tlak' ? 2.4 : 8, c0 = TON_U[u.t]; let prev = -1, v = 0, m = 0;
      const nm = L.map((p, k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });   // (the right-hand side: x east, z south)
      const pw = [-1, 1].map(() => null);
      for (let k = 0; k < n; k++) {
        const [x, z, s] = L[k], [nx, nz] = nm[k]; if (k) v += Math.hypot(x - L[k - 1][0], z - L[k - 1][1]);
        const rob = (q) => { let o = u.w; while (o > 0.3 && (bldD(x + nx * q * o, z + nz * q * o) < 0.35 || !prost(x + nx * q * (o + 0.4), z + nz * q * (o + 0.4)))) o -= 0.3; return q * o; };
        if (nrDist(x, z) > 62 || !prost(x, z) || bldD(x, z) < 0.6) { prev = -1; pw[0] = pw[1] = null; continue; }
        const a = rob(-1), b = rob(1), O = [a - 0.4, a, 0, b, b + 0.4], P = O.map((o) => [x + nx * o, z + nz * o]);
        if (!P.every((p) => prost(p[0], p[1]))) { prev = -1; pw[0] = pw[1] = null; continue; }
        const h = 0.94 + crH(Math.floor(x / 3), Math.floor(z / 3), 61) * 0.12;
        const row = g.row(P.map((p, j) => [p[0], nrGround(p[0], p[1]) + (j % 4 ? 0.07 + u.n * 0.014 : -0.05), p[1]]), O.map((o, j) => { const q = h * (j % 4 ? j === 2 ? 1 : 0.95 : 0.7); return c0.map((c) => c * q); }), O.map((o) => [(o + u.w) / tile, v / tile]));
        if (prev >= 0) { g.link(prev, row, 0, 4); m += Math.hypot(x - L[k - 1][0], z - L[k - 1][1]); } prev = row;
        const w = u.p ? u.p[s] : 0;
        for (const q of [-1, 1]) {   // (a pavement 1.2 m wide, a kerb's height over the street, where the map has one and there is room)
          const j = q > 0 ? 1 : 0, o = u.w + 0.1, A = [x + nx * q * o, z + nz * q * o], C = [x + nx * q * (o + 1.2), z + nz * q * (o + 1.2)], M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
          if (!(w === 2 || w === q) || !prost(A[0], A[1]) || !prost(C[0], C[1]) || bldD(M[0], M[1]) < 0.75 || inSR(M[0], M[1], 0) || vUlici(M[0], M[1], u, 0.7)) { pw[j] = null; continue; }
          const y = Math.max(nrGround(A[0], A[1]), nrGround(C[0], C[1])) + 0.2, r = [[A[0], y, A[1]], [C[0], y, C[1]]], pr = pw[j], hc = 0.94 + crH(x, z, 62) * 0.12, col = WALK.map((c) => c * hc);
          if (pr) { const G = scen.get(M[0], M[1]), dn = (p) => [p[0], p[1] - 0.4, p[2]], mid = [(pr[0][0] + C[0]) / 2, y - 0.2, (pr[0][2] + C[1]) / 2];
            G.quadUp(pr[0], pr[1], r[1], r[0], [col, col, col, col]); for (const e of [0, 1]) G.quadO(pr[e], r[e], dn(r[e]), dn(pr[e]), WALK_E, mid); st.plocnik += Math.hypot(C[0] - pr[1][0], C[1] - pr[1][2]); }
          pw[j] = r;
        }
      }
      st.ulice.push(Math.round(m));
    }
    st.plocnik = Math.round(st.plocnik);
    const mreza = (g, mat) => { if (g.empty) return; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.ulica = 1; root.add(m); };
    mreza(asf, aMat.clone());
    if (API.saCobble) { const mat = aMat.clone(); mat.map = API.saCobble(); mat.userData.wet = true; mreza(tlak, mat); } else mreza(tlak, aMat.clone());   // (wet: darker in the rain, as the asphalt)
    for (const [x, z] of STEBRI) {   // a galvanized mast 9 m high, two lamps on a short arm, turned to the pitch
      if (nrNear(x, z).i >= 0 && nrNear(x, z).dd < 1.5) continue; const g = scen.get(x, z), y = nrGround(x, z) - 0.1, S = [0.56, 0.58, 0.58], ez = z < -674 ? 1 : -1;
      cyl(g, x, y, z, 0.11, 9.1, 6, S, S, 0.07); box(g, x, y + 8.95, z, 1.5, 0.1, 0.1, 0, S);
      for (const q of [-0.5, 0.5]) box(g, x + q, y + 9.05, z + ez * 0.16, 0.5, 0.32, 0.3, 0, [0.3, 0.31, 0.32], [0.24, 0.25, 0.26]);
      st.stebri++;
    }
    return st;
  }

  function buildPortobelo(scene, tex, opts) {
    const R = rng(1675), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = PB_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: (x, z) => Math.max(nrGround(x, z), SEA), props: [], farClip: true, ownTex: [], noSnow: true };   // (9,5° N, 4 m: never snow; the winter of the menu is the dry season)
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    // what keeps the trees and the blocks off (the buildings, the fort, the crowds, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } return e; };
    const excluded = (x, z, own) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!(own && e.sc) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const inSR = (x, z, m) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; m = m || 0; for (const e of Lc) if (e.sc && (x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + m) * (e.r + m)) return true; return false; };

    // ---- the fort by the water (LD.marks 'castle'): its outline, centre and reach; the ground inside it (and 12 m round) as the heights are,
    //      without the far terrain's noise, so that the model (built on the same heights) stands on it ----
    const marks = LD.marks.map(([lab, kind, s, d, fl]) => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); return { lab, kind, s, d, pts }; });
    const fort = marks.find(m => m.kind === 'castle' && m.pts.length > 3);
    let FC = null, FR = 0, FB = null;
    if (fort) {
      const u = fort.pts.slice(0, -1); FC = [u.reduce((a, p) => a + p[0], 0) / u.length, u.reduce((a, p) => a + p[1], 0) / u.length];
      for (const [x, z] of u) FR = Math.max(FR, Math.hypot(x - FC[0], z - FC[1]));
      FB = [Math.min(...u.map(p => p[0])) - 30, Math.max(...u.map(p => p[0])) + 30, Math.min(...u.map(p => p[1])) - 30, Math.max(...u.map(p => p[1])) + 30];
    }
    // the fort's terrace: 2.5 m over the road where it passes nearest (the heights put the ruins ~20 m up the wooded slope, where the
    // camera behind the car, looking down at the road, never has them in its frame; on a terrace by the road it does), and a glade from
    // the fort down to the road (the ground as low, no trees nor houses), so that nothing stands between the road and the walls
    // (the glade: between the walls and the road from 1400 to 1650 m of the race, where the fort is ahead of the car and beside it)
    let TH = 0, RN = null, GB0 = null; const GL = [], RD = [];
    if (fort) { let bd = 1e18; for (let i = 0; i < N; i++) { const d = (T.px[i] - FC[0]) ** 2 + (T.pz[i] - FC[1]) ** 2; if (d < bd) { bd = d; TH = T.hy[i] + 2.5; RN = [T.px[i], T.pz[i]]; } }
      for (let m = 1400; m <= 1650; m += 10) { const i = T.idx(Math.min(sStart + m, sFin)); GL.push([T.px[i], T.pz[i]]); }
      for (let m = 1340; m <= 1710; m += 2) { const i = T.idx(Math.min(sStart + m, sFin)); RD.push([T.px[i], T.pz[i], T.hy[i]]); }
      const xs = GL.map(p => p[0]).concat(FC[0]), zs = GL.map(p => p[1]).concat(FC[1]); GB0 = [Math.min(...xs) - FR - 30, Math.max(...xs) + FR + 30, Math.min(...zs) - FR - 30, Math.max(...zs) + FR + 30]; }
    const glade = (x, z) => { if (!GB0 || x < GB0[0] || x > GB0[1] || z < GB0[2] || z > GB0[3]) return null; let bd = 1e9, rd = 1e18, ry = TH;
      for (const [rx, rz] of GL) { const vx = rx - FC[0], vz = rz - FC[1], t = clamp(((x - FC[0]) * vx + (z - FC[1]) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - FC[0] - vx * t, z - FC[1] - vz * t)); }
      for (const [rx, rz, y] of RD) { const d = (x - rx) ** 2 + (z - rz) ** 2; if (d < rd) { rd = d; ry = y; } }
      return [bd - FR, TH + (ry - 0.3 - TH) * sstep(28, 9, Math.sqrt(rd))]; };   // (its distance out of the glade; the height it slopes at from the terrace up or down to the road's)
    const gladeD = (x, z) => { const g = glade(x, z); return g ? g[0] : 1e9; };
    const inGlade = (x, z) => gladeD(x, z) < 8;
    const segD = (pts, x, z) => { let bd = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return bd; };
    const fortW = (x, z) => { if (!fort || x < FB[0] || x > FB[1] || z < FB[2] || z > FB[3]) return 0; if (inPoly(fort.pts, x, z)) return 1; return sstep(28, 6, segD(fort.pts, x, z)); };
    const inFort = (x, z, m) => !!fort && x > FB[0] + 30 - m && x < FB[1] - 30 + m && z > FB[2] + 30 - m && z < FB[3] - 30 + m && (inPoly(fort.pts, x, z) || segD(fort.pts, x, z) < m);

    // ---- the coast: the signed distance to OSM's coastline (+ on the sea: the land lies on the left of each line), the sea's floor under the shore ----
    const CO = [], CH = 48, chash = new Map();
    for (const fl of LD.coast) { for (let k = 0; k + 3 < fl.length; k += 2) CO.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3]]); }
    CO.forEach((e, n) => { const x0 = Math.floor(Math.min(e[0], e[2]) / CH), x1 = Math.floor(Math.max(e[0], e[2]) / CH), z0 = Math.floor(Math.min(e[1], e[3]) / CH), z1 = Math.floor(Math.max(e[1], e[3]) / CH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; let Lc = chash.get(k); if (!Lc) chash.set(k, Lc = []); Lc.push(n); } });
    const vzhod = (x, z) => x >= 1760 && z > -985 || x > 1936 || x > 1920 && z < -1099;   // east of OSM's shore round the head of the bay
    const jedro = (x, z) => x > 1500 && x < 1760 && z > -785 && z < -680;                  // the middle of the old town
    const seaD = (x, z) => {
      let bd = 1e9, bs = 1; const i0 = Math.floor(x / CH), j0 = Math.floor(z / CH);
      for (let r = 0; r <= 3 && bd > r * CH - CH; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const Lc = chash.get(i + ',' + j); if (!Lc) continue;
        for (const k of Lc) { const [ax, az, bx, bz] = CO[k], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), dx = x - ax - vx * t, dz = z - az - vz * t, d = Math.hypot(dx, dz);
          if (d < bd) { bd = d; bs = (dx * vz - dz * vx) > 0 ? -1 : 1; } } }
      // the low land the height model puts at 0-0.6 m, OSM's shore says it is land: the middle of the old town, and the meadows, the wetland and the
      // mangroves east of the bay (the side of OSM's line; where it is too far to be found, land)
      if (jedro(x, z) && bd < 1e8 || vzhod(x, z)) return bd > 1e8 ? -200 : bd * bs;
      // (away from the line its side by the heights; but up to 90 m out on the line's sea side it is the sea whatever the heights say: the height
      // model has bumps of 0.6-3 m some 25-45 m off the shore that OSM has no islet for, and they stood in the bay as green islets)
      if (bd > 25 || bd > 1e8) { const sea = nrDem(x, z) < SEA + 0.6 || (bs > 0 && bd <= 90); return (bd > 1e8 ? 200 : bd) * (sea ? 1 : -1); }
      return bd * bs; };
    P.pad = (x, z, h) => {
      const sd = seaD(x, z);
      if (sd > 0) h = Math.min(h, SEA - 0.6 - Math.min(sd, 70) * 0.07);   // the sea's floor, deeper away from the shore
      else if (sd > -30) h = Math.max(h, SEA + 0.4 + Math.min(-sd, 30) * 0.03);   // (the shore stays above the water)
      else if (vzhod(x, z)) h = Math.max(h, SEA + lerp(1.3, 0.7, sstep(30, 90, -sd)));   // (and so does the low land behind it)
      else if (jedro(x, z)) h = Math.max(h, SEA + 0.4);   // (in the town no higher: the street lies at 0.6-0.7 m)
      const gw = glade(x, z), fw = fortW(x, z), ww = gw ? sstep(30, 10, gw[0]) : 0;
      if (fw > 0 || ww > 0) { const tg = Math.min(nrDem(x, z), fw >= ww || !gw ? TH : gw[1]); h = lerp(h, tg, Math.max(fw, ww)); }
      return h; };
    // the ground's colours (the wet tropics on the Caribbean coast of Panama): lush grass and the dark leaf litter of the rainforest, the
    // trampled earth of the town, the dark grey stone of the steep banks, the wet dark edge at the waterline
    // (26. 12.: no sand: OpenStreetMap maps no beach (natural=beach) along the whole road, the green reaches the water; the peninsula's rock is a dark
    // volcanic one, EGU2012-7968)
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), sd = seaD(x, z), h = nrDem(x, z);
      let r = 0.42 + (m - 0.5) * 0.1, g = 0.58 + (m - 0.5) * 0.1 + (q - 0.5) * 0.06, b = 0.26 + (q - 0.5) * 0.06;
      const gr = sstep(0.5, 0.85, P.n2(x, z)) * 0.5; r = lerp(r, 0.54, gr); g = lerp(g, 0.64, gr); b = lerp(b, 0.3, gr);   // (paler grass)
      const su = (0.25 + 0.6 * sstep(0.42, 0.72, P.n2(x * 2.7 + 311, z * 2.7 - 97))) * (1 - fo); r = lerp(r, 0.56, su); g = lerp(g, 0.55, su); b = lerp(b, 0.33, su);   // (27. 12.: the open lawns worn and drier in patches)
      r = lerp(r, 0.38, sc * 0.5); g = lerp(g, 0.5, sc * 0.5); b = lerp(b, 0.24, sc * 0.5);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.22 + m * 0.05, can * 0.85); g = lerp(g, 0.34 + m * 0.05, can * 0.85); b = lerp(b, 0.15, can * 0.85);
      r = lerp(r, 0.36, cv * 0.8); g = lerp(g, 0.36, cv * 0.8); b = lerp(b, 0.24, cv * 0.8);
      const k = 0.96 + (q - 0.5) * 0.12; r = lerp(r, 0.6 * k, se * 0.55); g = lerp(g, 0.56 * k, se * 0.55); b = lerp(b, 0.46 * k, se * 0.55);
      const rk = sstep(0.9, 0.66, ny) * 0.95;
      r = lerp(r, 0.5 + q * 0.06, rk); g = lerp(g, 0.5 + q * 0.05, rk); b = lerp(b, 0.44 + q * 0.04, rk);
      if (sd > -9 && h < 2.0) { const t = sstep(-9, 0, sd) * sstep(2.0, 0.6, h) * 0.85; r = lerp(r, 0.4, t); g = lerp(g, 0.39, t); b = lerp(b, 0.31, t); }
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.62, t); g = lerp(g, 0.6, t); b = lerp(b, 0.5, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(pbGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines and the centre line by the country's rules
       (World.cesta's crte), the markings across the road where OpenStreetMap has them (World.cesta's precne); the chequered lines at the start
       and at the finish ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40, polna: true }) : null, CL = CZ ? CZ.at : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    for (const [a, b] of XM.brez) for (let i = Math.max(0, Math.ceil(a / ds)); i <= Math.min(N - 1, Math.floor(b / ds)); i++) CL[i] = 0;
    for (const q of XM.kosi) { const c = Math.floor(clamp(Math.floor(Math.min(q[0], q[1]) / ds), 0, N - 1) / RC); if (!xk.has(c)) xk.set(c, []); xk.get(c).push(q); }
    const PtS = (s, o, y) => { const f = clamp(s, 0, L) / ds, i0 = Math.min(N - 2, Math.floor(f)), t = clamp(f - i0, 0, 1), a = Pt(i0, o, y), b = Pt(i0 + 1, o, y); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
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
    out.robY = (i, side, d) => T.hy[i] + vergeAt(i, side, d);   // (the verge's height d m from the axis: js/world-realizem15-portobelo.js, the steps' path)
    // the verge's colour o m from the axis (b: the barrier there, gc: the terrain's colour): trodden earth and dust at the asphalt's edge, then
    // the grass of the land beside it, wholly the terrain's 3.2 m past the barrier; the earth's strip wider and narrower along the road
    const robBarva = (i, o, b, gc) => {
      const w = T.wAt(i), k = sstep(0.35, 0.8, P.n7(T.px[i], T.pz[i])), e = 1 - sstep(w + 0.3, Math.max(w + 1.6, lerp(w + 1.2, b, 0.35 + 0.5 * k)), o), g = 0.45 + 0.55 * sstep(b - 0.3, b + 3.2, o);
      const c = [0.6, 0.62, 0.46], d = [0.66, 0.59, 0.46];
      return [0, 1, 2].map((q) => lerp(lerp(c[q], gc[q], g), d[q], e * (0.45 + 0.35 * k))); };
    /* ---- the side roads (look only, from OSM: def.stranske): their strips, shoulders and posts; the walls and the edge lines open at their mouths ---- */
    const WL = [0.9, 0.9, 0.86], bar = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const naKopnem = (c) => {   // (a side road ends 6 m short of the sea where the map's line and the game's shore part; it fades out there)
      const xy = c[6], o = [xy[0], xy[1]];
      for (let k = 2; k < xy.length; k += 2) { const x0 = xy[k - 2], z0 = xy[k - 1], dx = xy[k] - x0, dz = xy[k + 1] - z0, n = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
        for (let j = 1; j <= n; j++) if (seaD(x0 + dx * j / n, z0 + dz * j / n) > -6) { if (j > 1) o.push(x0 + dx * (j - 1) / n, z0 + dz * (j - 1) / n); return c.slice(0, 5).concat([0, o], c.slice(7)); }
        o.push(xy[k], xy[k + 1]); }
      return c; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske.map(naKopnem), { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, odprta: true, drzava: 'Panama' }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const fr = (f) => { const a = clamp(Math.floor(f), 0, N - 1); return [a, Math.min(N - 1, a + 1), clamp(f - a, 0, 1)]; };
    const PtF = (f, o, y) => { const [i, j, t] = fr(f), p = Pt(i, o, y); if (t < 1e-6) return p; const q = Pt(j, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const wAtF = (f) => { const [i, j, t] = fr(f); return lerp(T.wAt(i), T.wAt(j), t); };
    const barF = (f, side) => { const [i, j, t] = fr(f); return lerp(bar(i, side), bar(j, side), t); };
    if (SC) { out.cestaRob = SC.ustja.slice(); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]).sc = 1; out.stranske = SC.n; }
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1, pc = 0;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const cl = CL ? CL[i] : 0, cd = cl === 2 && CZ.dvojna ? 2 : cl ? 1 : 0;   // (the centre line: none, one line, or double where overtaking is forbidden: two 12 cm lines 12 cm apart)
        if (cd) { const lp = cd === 2 ? [Pt(i, -0.18, 0.034), Pt(i, -0.06, 0.034), Pt(i, 0.06, 0.034), Pt(i, 0.18, 0.034)] : [Pt(i, -0.08, 0.034), Pt(i, 0.08, 0.034)];
          const l = gl.row(lp, lp.map(() => CZ.barvaSred));   // (in the country's colour)
          if (cd === pc) { gl.link(pl, l, 0, 1); if (cd === 2) gl.link(pl, l, 2, 3); } pl = l; } pc = cd;
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) { let pq = -1; for (const f of run) { const w = wAtF(f), l = gl.row(si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)], [WL, WL]); if (pq >= 0) gl.link(pq, l, 0, 1); pq = l; } }   // (the edge lines, open at the side roads' mouths)
      for (const q of xk.get(c0 / RC) || []) layX(gl, q);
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

    /* ---- the barriers (Core's T.bl / T.br) drawn as a steel guard rail on posts along the coast road; at the start and at the finish white walls with
       a catch fence and the crowd behind it; a barrier across the road at both its ends ---- */
    const startArea = (i) => { const d = dS(i * ds); return d < 140 || d > dFin - 100; };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 the steel guard rail, 1 white wall and fence
    out.barKind = () => 1;   // (Render: what stands on the barrier line, all the way along on both sides: kindAt's 0 the guard rail and 1 the white wall)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    // the steel guard rail (the user's choice of 23. 12. 2026, »ograja 3«: jeklena varnostna ograja na stebričkih, pod njo se vidi trava): a
    // corrugated beam, its top 0.75 m over the verge, on a post every other sample; it stands on the verge's own height, so the grass shows under it
    const steel = [0.74, 0.76, 0.78], steelL = [0.86, 0.87, 0.88], steelD = [0.52, 0.54, 0.57], postC = [0.5, 0.51, 0.53], postT = [0.66, 0.67, 0.69];
    const railY = (f, side) => { const [i, j, t] = fr(f), y = (q) => Math.max(-0.1, vergeAt(q, side, bar(q, side) + 0.15)); return t < 1e-6 ? y(i) : lerp(y(i), y(j), t); };
    const RAIL = [[0.22, 0.42, 1], [0.13, 0.5, 2], [0.19, 0.585, 0], [0.13, 0.67, 2], [0.22, 0.75, 1]];   // (the beam's section: metres past the barrier line, height, tone)
    const wallRow = (gr, f, side, k) => {
      const b = barF(f, side);
      if (k === 0) {
        const y0 = railY(f, side), tone = 0.95 + crH(f >> 4, side, 71) * 0.08, tc = [steelD, steel, steelL].map(c => c.map(v => v * tone));
        let p = RAIL.map(([o, h]) => PtF(f, side * (b + o), y0 + h)), c = RAIL.map(q => tc[q[2]]);
        if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
        return gr.row(p, c);
      }
      const o = side * (b + 0.1), o2 = side * (b + 0.5), h = 1.15;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h), PtF(f, o2, h)], c = [whD, wh, wh, wh, wh];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    const scen = new Chunks(128); let nRail = 0;   // (nRail: the rail's posts)
    const railPost = (f, side) => { const b = barF(f, side), y0 = railY(f, side), p = PtF(f, side * (b + 0.3), y0 - 0.25), i = Math.min(N - 1, Math.round(f)); box(scen.get(p[0], p[2]), p[0], p[1], p[2], 0.1, 0.97, 0.14, T.hd[i], postC, postT, true); nRail++; };
    const capW = (gr, f, side, k) => {   // (the end of a cut barrier: the white wall's end face; the rail ends on a post)
      if (k === 0) { railPost(f, side); return; }
      const b = barF(f, side), o0 = side * (b + 0.1), o1 = side * (b + 0.5), h = 1.15; gr.link(gr.row([PtF(f, o0, -0.5), PtF(f, o1, -0.5)], [whD, whD]), gr.row([PtF(f, o0, h), PtF(f, o1, h)], [whD, whD]), 0, 1); };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) {
        let prev = -1, pk = -1;
        for (const f of run) {
          const k = kindAt(f);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk), 0, 4); prev = -1; }
          const r = wallRow(gr, f, side, k); if (prev >= 0) gr.link(prev, r, 0, 4); prev = r; pk = k;
          if (k === 0 && f === Math.floor(f) && f % 2 === 0 && f !== run[run.length - 1] && !(f === run[0] && run.z0)) railPost(f, side);
        }
        if (run.z0) capW(gr, run[0], side, kindAt(run[0]));
        if (run.z1) capW(gr, run[run.length - 1], side, kindAt(run[run.length - 1]));
      }
      addM(gr, rMat, true);
    }
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, L - sStart - 2]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15); if (SC && (SC.rez[side > 0 ? 1 : 0][i] & 1)) { pr = -1; acc += 2; continue; }
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the spectators' context ---- */
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nBld = 0, nStone = 0, nPost = 0;

    /* ---- the fort by the water: the simple one (one mesh) until the model of assets/landmarks/portobelo.glb has loaded (World.znamenitost):
       its low battery walls along the outline, battered, of grey coral stone darkened by the rain, a parapet with the gun ports, a round stone
       sentry box with its little dome on each sharp outward corner; the yard open (the ruins: no roofs) ---- */
    if (fort) {
      const gF = new GB(), u = fort.pts, st = [0.62, 0.6, 0.55], stT = [0.56, 0.55, 0.5], stD = [0.44, 0.43, 0.4];
      let area = 0; for (let k = 0; k + 1 < u.length; k++) area += u[k][0] * u[k + 1][1] - u[k + 1][0] * u[k][1];
      const ori = Math.sign(area) || 1;
      for (let k = 0; k + 1 < u.length; k++) {
        const [ax, az] = u[k], [bx, bz] = u[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2, ys = [nrDem(ax, az), nrDem(bx, bz), nrDem(mx, mz)], y0 = Math.min(...ys), top = Math.max(...ys) + 4.2;
        box(gF, mx, y0 - 1.5, mz, len + 2.2, top - y0 + 1.5, 3.0, ang, st, stT, true);
        box(gF, mx, y0 - 1.5, mz, len + 2.4, 2.0, 3.3, ang, stD, stD, true);   // (the dark wet foot of the wall)
        const nx = -Math.sin(ang) * ori, nz = Math.cos(ang) * ori, ox = mx - nx * 1.1, oz = mz - nz * 1.1, n = Math.max(1, Math.round(len / 3.2));   // (the parapet on the outer edge, the gun ports between)
        for (let q = 0; q < n; q++) { const t = (q + 0.5) / n - 0.5; box(gF, ox + Math.cos(ang) * t * len, top, oz + Math.sin(ang) * t * len, len / n - 1.0, 1.1, 0.9, ang, st, stT, true); }
      }
      for (let k = 0; k + 1 < u.length; k++) {   // the sentry boxes on the sharp outward corners
        const p = u[k], a = u[(k - 1 + u.length - 1) % (u.length - 1)], b = u[k + 1], e1 = Math.atan2(p[1] - a[1], p[0] - a[0]), e2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
        let tn = e2 - e1; while (tn > Math.PI) tn -= TAU; while (tn < -Math.PI) tn += TAU;
        if (tn * ori < 0.9) continue;
        const y = nrDem(p[0], p[1]) + 4.2; cyl(gF, p[0], y, p[1], 0.9, 2.1, 8, st, null, 0.9); cone(gF, p[0], y + 2.1, p[1], 1.0, 0.9, 8, stT, stT, 0);
      }
      const fm = new THREE.Mesh(gF.geometry(), matV); fm.castShadow = fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm);
      exclPush(FC[0], FC[1], FR + 6); nStone++;
      out.fort = fm; out.marks = { Trdnjava: FC.slice() };
      if (World.znamenitost) World.znamenitost.add('portobelo', root, { x: FC[0], z: FC[1], fallback: fm, out });
    }
    // what OpenStreetMap maps open by the road stays open (js/world-realizem15-portobelo.js): no tree on the concrete pitch,
    // on the squares or in the bed of a stream
    if (API.pbFree) for (const [x, z, r] of API.pbFree()) exclPush(x, z, r);

    /* ---- the buildings (OSM footprints within 60 m): the houses of the town painted bright, turquoise, yellow, pink, green, blue, white and
       orange, most with a low roof of corrugated metal (rusty red, green, grey, blue), some with a flat concrete roof; the bigger ones in two
       or three floors ---- */
    const WALL = [[0.42, 0.78, 0.74], [0.96, 0.84, 0.36], [0.94, 0.62, 0.66], [0.6, 0.82, 0.46], [0.46, 0.64, 0.86], [0.96, 0.95, 0.92], [0.94, 0.62, 0.34]];
    const ROOF = [[0.62, 0.3, 0.22], [0.3, 0.5, 0.36], [0.62, 0.64, 0.64], [0.3, 0.42, 0.6]];
    const WIN = [[0.3, 0.32, 0.34], [0.42, 0.36, 0.3], [0.36, 0.44, 0.48]];
    // a house (the user's choice of 23. 12. 2026, »hiše 3«: višina kot zdaj, namesto temnih pasov posamezna okna in vrata): on every wall but
    // the one turned away from the road a window to each ~2.9 m of wall on each floor, a light frame round a dark pane or a painted shutter, and
    // a door on the ground floor of the wall nearest the road; flat on the wall (a frame and a pane, two quads each)
    const FRAME = [0.95, 0.94, 0.9], DOOR = [[0.4, 0.27, 0.18], [0.2, 0.4, 0.42], [0.62, 0.24, 0.18], [0.9, 0.89, 0.84], [0.24, 0.32, 0.5]];
    const house = (g, bx, bz, Lb, Wb, ang, y0, hh, flat, wc, dn = 0.5) => {   // (dn: how deep its base goes under y0)
      box(g, bx, y0 - dn, bz, Lb, hh + dn, Wb, ang, wc, vary([0.72, 0.68, 0.62], R, 0.05), true);
      const ca = Math.cos(ang), sa = Math.sin(ang), nf = Math.max(1, Math.round(hh / 3.1)), fh = hh / nf;
      const pc = crH(bx, bz, 13) < 0.3 ? DOOR[Math.floor(crH(bx, bz, 16) * DOOR.length)] : WIN[Math.floor(crH(bx, bz, 13) / 0.3 * 0.999) % WIN.length], dc = DOOR[Math.floor(crH(bx, bz, 17) * DOOR.length)];
      const fc = wc[0] + wc[1] + wc[2] > 2.6 ? [0.8, 0.78, 0.72] : FRAME, inn = [bx, y0 + hh / 2, bz];
      // the walls: [centre a, b; the wall's length; along it; outward]
      const faces = [[0, Wb / 2, Lb, ca, sa, -sa, ca], [0, -Wb / 2, Lb, ca, sa, sa, -ca], [Lb / 2, 0, Wb, -sa, ca, ca, sa], [-Lb / 2, 0, Wb, -sa, ca, -ca, -sa]].map(([a, b, len, tx, tz, nx, nz]) => ({ x: bx + ca * a - sa * b, z: bz + sa * a + ca * b, len, tx, tz, nx, nz }));
      let front = 0, fd = 1e9; faces.forEach((F, k) => { const d = nrDist(F.x, F.z); F.away = nrDist(F.x + F.nx, F.z + F.nz) - d > 0.7; if (d < fd) { fd = d; front = k; } });
      const pane = (F, u, y, w, h, o, c) => { const x = F.x + F.tx * u + F.nx * o, z = F.z + F.tz * u + F.nz * o, hx = F.tx * w / 2, hz = F.tz * w / 2; g.quadO([x - hx, y, z - hz], [x + hx, y, z + hz], [x + hx, y + h, z + hz], [x - hx, y + h, z - hz], c, inn); };
      faces.forEach((F, k) => {
        if (F.away && k !== front) return;   // (the wall turned away from the road is not seen from it)
        const n = Math.max(1, Math.round(F.len / 2.9)), door = k === front ? Math.floor(crH(bx + k, bz, 18) * n) : -1;
        for (let f = 0; f < nf; f++) for (let q = 0; q < n; q++) {
          const u = ((q + 0.5) / n - 0.5) * F.len, yf = y0 + f * fh;
          if (f === 0) {
            const gy = nrGround(F.x + F.tx * u + F.nx * 0.3, F.z + F.tz * u + F.nz * 0.3);
            if (q === door && gy < y0 + 0.9 && fh > 2.5) { const yd = Math.max(y0, gy - 0.05); pane(F, u, yd, 1.3, 2.25, 0.03, fc); pane(F, u, yd, 1.0, 2.1, 0.05, dc); continue; }
            if (gy > yf + 0.85) continue;   // (the ground stands over the sill)
          }
          if (fh < 2.3) continue;   // (a shed: its door only)
          const ww = Math.min(1.15, F.len / n * 0.5), wh = Math.min(1.25, fh * 0.42), ys = yf + fh * 0.36;
          pane(F, u, ys - 0.1, ww + 0.24, wh + 0.2, 0.03, fc); pane(F, u, ys, ww, wh, 0.05, pc);
        }
      });
      if (flat) box(g, bx, y0 + hh, bz, Lb, 0.6, Wb, ang, wc.map(v => v * 0.92), [0.7, 0.64, 0.58]);
      else gable(g, bx, y0 + hh, bz, Lb + 0.8, Wb + 0.8, Math.min(1.6, Wb * 0.14), ang, ROOF[Math.floor(crH(bx, bz, 14) * ROOF.length)], wc);
    };
    /* the colonial town by the bay (docs/proge/portobelo.md, »Raziskava«; OSM's kind and height): the church (kind 1) white plastered under a
       red tile roof, its bell tower at the end toward the road; the king's customs house (the one OSM gives two floors, 1630s) of pale coral
       stone, an arcade of round-headed openings on the ground floor toward the road, small windows above, a low tile roof; the ruins (kind 8)
       their bare coral-stone walls of uneven height, mossy on top, one wall broken through, no roof */
    const LIME = [0.93, 0.92, 0.88], CORAL = [0.78, 0.75, 0.68], CORD = [0.6, 0.58, 0.52], TILE = [0.64, 0.33, 0.25], DARK = [0.24, 0.22, 0.2];
    // a wall of coral stone blocks along the points P [x, z], no more than STONE_M apart: 'half' its half thickness, hAt(k) its height over the ground at a
    // point (a ruin's broken crest), foot the depth in the ground; three courses of blocks in a running bond, each block its own tone, damp and dark at
    // the foot, moss on the crest. The stone after the forts' (coral blocks, UNESCO WHC 135); the sizes and tones are an estimate. Tones by the
    // place (crH), not drawn from R
    const STONE_M = 0.7, fine = (P) => { const o = [P[0]]; for (let q = 1; q < P.length; q++) { const a = P[q - 1], b = P[q], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STONE_M)); for (let u = 1; u <= n; u++) o.push([lerp(a[0], b[0], u / n), lerp(a[1], b[1], u / n)]); } return o; };
    const kamen = (P, half, hAt, foot, base) => {
      const n = P.length, dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const rows = P.map((p, k) => { const d0 = dir(P[Math.max(0, k - 1)], P[Math.max(1, k)]), d1 = dir(P[Math.min(n - 2, k)], P[Math.min(n - 1, k + 1)]);
        let mx = -d0[1] - d1[1], mz = d0[0] + d1[0]; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l;
        const w = half / Math.max(0.5, -mx * d1[1] + mz * d1[0]), y = nrGround(p[0], p[1]), h = hAt(k), at = (o, v) => [p[0] + mx * o, v, p[1] + mz * o], lv = [y - foot, y + h * 0.36, y + h * 0.7, y + h];
        return { l: lv.map((v) => at(-w, v)), r: lv.map((v) => at(w, v)), m: [p[0], y + h * 0.4, p[1]] }; });
      const tone = (k, j, e) => { const b = Math.floor((k + j) / 2), t = (0.86 + crH(P[0][0] + b * 1.7 + e, P[0][1] + j * 5.3, 62) * 0.26) * [0.74, 0.95, 1.04][j]; return base.map((c) => c * t); };
      const top = (k) => { const m = crH(P[k][0], P[k][1], 63); return [lerp(0.56, 0.45, m), lerp(0.55, 0.49, m), lerp(0.5, 0.375, m)]; };
      for (let k = 0; k + 1 < n; k++) { const a = rows[k], b = rows[k + 1], g = scen.get(a.m[0], a.m[2]), inn = [(a.m[0] + b.m[0]) / 2, (a.m[1] + b.m[1]) / 2, (a.m[2] + b.m[2]) / 2];
        for (let j = 0; j < 3; j++) { g.quadO(a.l[j], a.l[j + 1], b.l[j + 1], b.l[j], tone(k, j, 0), inn); g.quadO(a.r[j], a.r[j + 1], b.r[j + 1], b.r[j], tone(k, j, 9), inn); }
        g.quadO(a.l[3], a.r[3], b.r[3], b.l[3], top(k), inn); }
      for (const [e, i] of [[rows[0], rows[1]], [rows[n - 1], rows[n - 2]]]) scen.get(e.m[0], e.m[2]).quadO(e.l[0], e.l[3], e.r[3], e.r[0], base.map((c) => c * 0.9), i.m);
    };
    const colonial = (g, bx, bz, Lb, Wb, ang, y0, k0, Hb) => {
      const ca = Math.cos(ang), sa = Math.sin(ang), at = (a, b) => [bx + ca * a - sa * b, bz + sa * a + ca * b];
      if (k0 === 8) {
        const sides = [[0, Wb / 2, Lb, 0], [0, -Wb / 2, Lb, 0], [Lb / 2, 0, Wb, Math.PI / 2], [-Lb / 2, 0, Wb, Math.PI / 2]], gap = Math.floor(crH(bx, bz, 60) * 4);
        sides.forEach(([a, b, len, r], k) => {
          const parts = k === gap ? [[-len / 2, -0.9], [0.9, len / 2]] : [[-len / 2, len / 2]];
          for (const [u0, u1] of parts) {
            // the crest broken: each wall falls from its own height to its ends and gap, a course or two missing here and there
            const hgt = 1.4 + crH(bx + k, bz, 61) * 2.4, p = (u) => (r ? at(a, b + u) : at(a + u, b)), e0 = u0 === -len / 2 ? 0.35 : 0, e1 = u1 === len / 2 ? 0.35 : 0, L = fine([p(u0 - e0), p(u1 + e1)]), n = L.length - 1;
            const hs = L.map(([x, z], q) => Math.max(0.5, hgt * (0.62 + 0.38 * Math.sin(Math.PI * q / n)) - Math.floor(crH(x, z, 64) * 2.6) * 0.32)), col = vary(CORD, R, 0.06);
            if (g !== off) kamen(L, 0.375, (q) => hs[q], 0.5, col);
          }
        });
        return;
      }
      const toRoad = nrDist(...at(Lb / 2, 0)) < nrDist(...at(-Lb / 2, 0)) ? 1 : -1;   // (the end of the long axis nearer the road)
      if (k0 === 1) {   // the church
        const hh = 9.5, tw = Math.min(6.5, Wb * 0.3);
        box(g, bx, y0 - 0.6, bz, Lb, hh + 0.6, Wb, ang, LIME, LIME, true);
        box(g, bx, y0 - 0.6, bz, Lb + 0.1, 1.1, Wb + 0.1, ang, [0.7, 0.68, 0.64], null, true);   // (the grey plinth)
        gable(g, bx, y0 + hh, bz, Lb + 0.6, Wb + 0.8, Math.min(4.5, Wb * 0.22), ang, TILE, LIME);
        // (27. 12.) the front's round-headed door in a stone frame with a round-headed window over it, tall windows along both sides (an
        // estimate: the map has only its outline)
        const oko = (face, u, v, hw, h, col, na = 5) => {   // face 0: the front, ±1: the long sides; u along it, v the sill's height; na: the arch's parts
          const pt = (a, b, o) => { const [x, z] = face ? at(a, face * (Wb / 2 + o)) : at(toRoad * (Lb / 2 + o), a); return [x, y0 + b, z]; }, inn = [bx, y0 + v, bz];
          for (const [w, c, o, d] of [[hw + 0.28, [0.72, 0.69, 0.62], 0.07, 0.28], [hw, col, 0.1, 0]]) {
            const ar = v + h - hw, b = v - (v > 0.5 ? d : 0); g.quadO(pt(u - w, b, o), pt(u + w, b, o), pt(u + w, ar, o), pt(u - w, ar, o), c, inn);
            for (let e = 0; e < na; e++) { const e0 = e / na * Math.PI, e1 = (e + 1) / na * Math.PI; g.triO(pt(u, ar, o), pt(u + w * Math.cos(e0), ar + w * Math.sin(e0), o), pt(u + w * Math.cos(e1), ar + w * Math.sin(e1), o), c, inn); }
          }
        };
        oko(0, 0, 0, 1.3, 4.4, [0.36, 0.24, 0.16], 8); oko(0, 0, 5.9, 0.7, 2.2, [0.16, 0.2, 0.22]);
        for (let n = Math.max(3, Math.round(Lb / 7)), q = 0; q < n; q++) for (const f of [-1, 1]) oko(f, ((q + 0.5) / n - 0.5) * (Lb - 2 * tw), 3.4, 0.6, 3.4, [0.16, 0.2, 0.22]);
        const [tx, tz] = at(toRoad * (Lb / 2 - tw / 2), Wb / 2 - tw / 2 + 0.6), th = 19;   // (the bell tower on the front corner)
        box(g, tx, y0 - 0.6, tz, tw, th + 0.6, tw, ang, LIME, LIME, true);
        box(g, tx, y0 + th - 4.2, tz, tw + 0.06, 2.4, tw * 0.45, ang, DARK, null, true); box(g, tx, y0 + th - 4.2, tz, tw * 0.45, 2.4, tw + 0.06, ang, DARK, null, true);   // (the belfry openings)
        box(g, tx, y0 + th, tz, tw + 0.5, 0.5, tw + 0.5, ang, [0.86, 0.85, 0.8], null);
        cone(g, tx, y0 + th + 0.5, tz, tw * 0.62, 3.2, 4, TILE, TILE, ang + Math.PI / 4);
        return;
      }
      const hh = Hb || 7.5, nA = Math.max(4, Math.round(Lb / 4.2));   // the customs house
      box(g, bx, y0 - 0.6, bz, Lb, hh + 0.6, Wb, ang, CORAL, CORAL, true);
      box(g, bx, y0 + hh / 2 - 0.15, bz, Lb + 0.2, 0.3, Wb + 0.2, ang, [0.86, 0.84, 0.78], null, true);   // (the string course between the floors)
      for (const side of [-1, 1]) for (let q = 0; q < nA; q++) {
        const a = ((q + 0.5) / nA - 0.5) * Lb, [ox, oz] = at(a, side * (Wb / 2 + 0.03));
        if (nrDist(ox, oz) > nrDist(...at(0, 0)) + 2) continue;   // (only on the face toward the road)
        const ar = Math.min(1.25, Lb / nA * 0.29), as = 3.45 - ar, on = side * (Wb / 2 + 0.1), inn = [bx, y0 + 2, bz], ap = (u, v, o = 0) => { const [x, z] = at(a + u, on + side * o); return [x, y0 + v, z]; };
        g.quadO(ap(-ar, 0), ap(ar, 0), ap(ar, as), ap(-ar, as), DARK, inn);   // the arcade: an opening and its round head, a paler stone band round the head
        for (let e = 0; e < 8; e++) { const e0 = e / 8 * Math.PI, e1 = (e + 1) / 8 * Math.PI, c0 = Math.cos(e0), s0 = Math.sin(e0), c1 = Math.cos(e1), s1 = Math.sin(e1), ro = ar + 0.2;
          g.triO(ap(0, as), ap(ar * c0, as + ar * s0), ap(ar * c1, as + ar * s1), DARK, inn);
          g.quadO(ap(ar * c0, as + ar * s0, 0.02), ap(ro * c0, as + ro * s0, 0.02), ap(ro * c1, as + ro * s1, 0.02), ap(ar * c1, as + ar * s1, 0.02), [0.88, 0.86, 0.8], inn); }
        box(g, ox, y0 + hh / 2 + 0.9, oz, 1.0, 1.5, 0.12, ang, [0.36, 0.3, 0.26], null, true);   // the windows above
      }
      gable(g, bx, y0 + hh, bz, Lb + 0.8, Wb + 0.8, Math.min(3, Wb * 0.16), ang, TILE, CORAL);
    };
    // the ground's lowest point along a house's walls (a long house: the ground dips between the corners too): the base reaches 0.2 m under it
    const podTemelj = (bx, bz, Lb, Wb, ca, sa, y0) => { let lo = y0; const n = Math.ceil(Math.max(Lb, Wb) / 2);
      for (let i = 0; i <= n; i++) for (const [a, b] of [[i / n - 0.5, 0.5], [i / n - 0.5, -0.5], [0.5, i / n - 0.5], [-0.5, i / n - 0.5]]) lo = Math.min(lo, nrGround(bx + ca * a * Lb - sa * b * Wb, bz + sa * a * Lb + ca * b * Wb));
      return Math.max(0.5, y0 - lo + 0.2); };
    const HB = [];   // the houses' footprints [x, z, length, width, cos, sin]: the race day keeps its people, barriers and cones out of them
    const vHisi = (x, z, m) => HB.some(([bx, bz, L, W, c, s]) => { const dx = x - bx, dz = z - bz; return Math.abs(dx * c + dz * s) < L / 2 + m && Math.abs(dz * c - dx * s) < W / 2 + m; });
    const off = new GB();   // (what stands on a side road: drawn here and never shown, so that R runs on as before)
    for (const [bx, bz, Lb, Wb, ang, Hb, k0] of LD.bld) {
      if (inFort(bx, bz, 4)) continue;   // (the fort is its model)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      let clash = false, y0 = 1e9, sea = false; for (const [cx, cz] of corners.concat([[bx, bz]])) { const n = nrNear(cx, cz); if (n.i >= 0 && n.dd < 1.2) clash = true; y0 = Math.min(y0, nrGround(cx, cz)); if (seaD(cx, cz) > 2) sea = true; }
      if (clash || sea || Lb < 2.2 || Wb < 2.2) continue;
      let srHit = false; { const u2 = Math.ceil(Lb / 4), v2 = Math.ceil(Wb / 4); for (let u = 0; u <= u2 && !srHit; u++) for (let v = 0; v <= v2; v++) { const a = (u / u2 - 0.5) * Lb, b = (v / v2 - 0.5) * Wb; if (inSR(bx + ca * a - sa * b, bz + sa * a + ca * b, -1.8)) { srHit = true; break; } } }
      if (!srHit) HB.push([bx, bz, Lb, Wb, ca, sa]);
      const g = srHit ? off : scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      if (k0 === 1 || k0 === 8 || (Hb > 6 && area > 900)) { colonial(g, bx, bz, Lb, Wb, ang, y0, k0, Hb); if (!srHit) nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2); continue; }
      const hh = Hb || (big ? (2 + Math.floor(hk * 2)) * 3.1 : area < 60 || k0 === 4 ? 3 + hk : 6.2 + hk * 0.8);
      house(g, bx, bz, Lb, Wb, ang, y0, hh, big ? crH(bx, bz, 15) < 0.6 : crH(bx, bz, 15) < 0.2, vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05), podTemelj(bx, bz, Lb, Wb, ca, sa, y0));
      if (!srHit) nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
    }
    // no houses of the town's own (answer portobelo-dodatne-hise 2, 23. 12. 2026: only those of OpenStreetMap). Where the 29 of them stood
    // [x,z,radius] is grass: no tree is planted there, and R runs on as before (the walls' colours and the rocks below stay as they were)
    for (const q of (`
        1823.6,-721.6,6.2 1914.3,-722.3,6.5 1914.6,-702.8,7.6 1931.4,-704.2,6.6 1948.1,-706.5,6.9 1933.5,-688.7,7.7 1952,-685.6,6.5
        2167.1,-719.2,7.6 2149.4,-702.8,7.3 2495.5,-740.5,7.3 2554.1,-738.8,7.9 2462.9,-722.2,6.4 2554.8,-722.8,8 1605,-666.5,5.7
        1694.7,-644.9,6.9 1710.7,-646.5,6.4 1983.1,-629.8,6.9 2003.2,-627.6,6.8 2057.4,-612,6.5 2078.1,-593.6,6.6 2116,-663.5,7.7
        2392.6,-662.7,6.9 2446.8,-662.7,7.6 2391.8,-645.2,7.8 2408.7,-648.4,6.3 -23.9,-9.9,7.1 -42.9,9,6.8 -26.1,11.9,6 -8.6,26.6,7`).trim().split(/\s+/)) {
      const [x, z, r] = q.split(',').map(Number); exclPush(x, z, r); R(); R();   // (a house took two: its wall and its base)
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
      const FL = [[0.82, 0.14, 0.16], [0.95, 0.95, 0.93], [0.14, 0.3, 0.62], [0.96, 0.8, 0.2], [0.2, 0.56, 0.36]];
      for (let d = -100; d < 130; d += 18) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        if (seaD(px, pz) > -1 || inSR(px, pz)) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    // the fort's outer walls (OSM city_wall: LD.walls' kind 0 by the lawn), each one unbroken line as on the map: points at most 2 m apart; where
    // the game's barrier stands farther out than the map's wall (its long side by the road, at most ~2.6 m), the wall stands 1.05 m behind the
    // barrier, as near its place as it can. Kept open for the spectators, the tents, the trees and the bushes (after the houses: none moves).
    const cityWall = (k, fl) => k === 0 && gladeD((fl[0] + fl[2]) / 2, (fl[1] + fl[3]) / 2) < 12;
    const odOgraje = (p) => { for (let t = 0; t < 4; t++) { const nn = nrNear(p[0], p[1]), i = nn.i, m = 1.05 - nn.dd; if (i < 0 || m < 0.01) break;
      const si = (p[0] - T.px[i]) * T.nx[i] + (p[1] - T.pz[i]) * T.nz[i] > 0 ? 1 : -1; p[0] += T.nx[i] * si * m; p[1] += T.nz[i] * si * m; } };
    const cityWalls = LD.walls.filter(([k, fl]) => cityWall(k, fl)).map(([, fl]) => {
      const pts = [];
      for (let q = 0; q + 3 < fl.length; q += 2) { const n = Math.max(1, Math.ceil(Math.hypot(fl[q + 2] - fl[q], fl[q + 3] - fl[q + 1]) / 2));
        for (let u = q ? 1 : 0; u <= n; u++) pts.push([lerp(fl[q], fl[q + 2], u / n), lerp(fl[q + 1], fl[q + 3], u / n)]); }
      for (const p of pts) odOgraje(p);
      for (const [x, z] of pts) exclPush(x, z, 1.5);
      return pts;
    });

    let nFans = 0;
    {   // few spectators (fewFans): at the start, by the fort, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      const at = { 'Trdnjava': [80, 2, 0.35] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return seaD(x, z) < -3; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }
    // the race day (js/world-portobelo-dan.js): closures, marshals, the service areas at the start and the finish; before the trees, so they keep off it
    const dan = World.ext.portobeloDan ? World.ext.portobeloDan({ scen, CR, excluded, exclPush, seaD, inFort, vHisi, ustja: SC ? SC.ustja : [], sStart, sFin }) : null;
    // the town's streets and the pitch's masts (ULICE, STEBRI) keep the trees off: here, after the race day's things, so those stay where they were
    const ulice = ULICE.map((u) => Object.assign({ L: ulicaTocke(u.xy.reduce((o, v, k) => (k % 2 ? o : [...o, [v, u.xy[k + 1]]]), []), 2.4) }, u));
    for (const u of ulice) for (let k = 0; k < u.L.length; k++) exclPush(u.L[k][0], u.L[k][1], u.w + 1);
    for (const [x, z] of STEBRI) exclPush(x, z, 1.5);

    /* ---- the trees, within 60 m of the road only: the dark crowns of the rainforest with its tall trees over them and palms at the edges,
       undergrowth in the clearings, palms and fruit trees between the houses; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'pbTreeWind';
    // (28. 12. 2026, K1030, the speed: in chunks of 128 m and not 256: a fifth fewer of the trees' faces are drawn outside the picture and the shadow
    // map, every tree as it was, for a few more draw calls; 29. 12. 2026, K1158: every kind of tree on NIZKA too, with the roadside in chunks of its own)
    const TK = [0, 1, 2, 3, 4, 5, 6].map((k) => new IChunks(pbTreeGeo(k), tMat, 128));
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c, dd) => {   // sp: 0 palm, 1 forest tree, 2 tall forest tree, 3 undergrowth (sunk); dd: metres from the barrier
      const far = (sp === 1 || sp === 2) && dd > FAR_T[0], slim = sp === 1 && crH(x, z, 29) < 0.4;
      if (far && dd > FAR_T[1]) { if (crH(x, z, 30) > FAR_T[2]) return; wid *= FAR_T[3]; }
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[4].add(x, y - 0.42 * hgt, z, rot, wid * 1.3, hgt * 1.3, c);
      else if (far) TK[sp + 4].add(x, y, z, rot, slim ? wid * 0.88 : wid, hgt, slim ? [c[0] * 1.35, c[1] * 1.22, c[2] * 1.1] : c);   // (the slim one narrower, its lighter green)
      else TK[slim ? 3 : sp].add(x, y, z, rot, wid, hgt, c);   // (two kinds of forest tree, mixed)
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
          const p = cl === 1 ? 0.72 : cl === 2 ? 0.4 : cl === 3 ? 0.12 : 0.06;
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z) || seaD(x, z) > -2 || inFort(x, z, 6) || inGlade(x, z)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (cl === 1) sp = hs < 0.12 ? 0 : hs < 0.86 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.6 ? 3 : hs < 0.8 ? 0 : 1;
          else if (cl === 3) sp = hs < 0.6 ? 0 : 1;
          else sp = hs < 0.5 ? 0 : hs < 0.85 ? 1 : 3;
          const hgt = sp === 0 ? 9 + hq * 7 : sp === 1 ? 9 + hq * 6 : sp === 2 ? 20 + hq * 8 : 1.4 + hq * 1.8;
          const wid = sp === 0 ? hgt * 0.85 : sp === 1 ? hgt * (0.85 + hs * 0.2) : sp === 2 ? hgt * (0.7 + hs * 0.15) : hgt * 1.3;
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 3) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col, ni >= 0 ? ndd : 99);
        }
      }
      for (const [x, z] of LD.trees) {   // OSM's single trees (palms by the water)
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z)) continue;
        const hgt = 10 + crH(x, z, 28) * 5; plant(0, x, z, hgt, hgt * 0.9, [0.95, 1, 0.95]);
      }
    }
    // the glade under the fort: low shrubs in loose clumps on the lawn (up to ~1.2 m, so the walls stay whole in view); none within
    // 3 m of the barrier, none by the fort's walls and none where the lawn is kept clear (the tents and the stands)
    let nBush = 0;
    if (GB0) for (let zz = GB0[2]; zz < GB0[3]; zz += 5.5) for (let xx = GB0[0]; xx < GB0[1]; xx += 5.5) {
      const x = xx + (crH(xx, zz, 81) - 0.5) * 4.6, z = zz + (crH(xx, zz, 82) - 0.5) * 4.6;
      if (crH(Math.floor(x / 17), Math.floor(z / 17), 83) > 0.56 || crH(x, z, 84) > 0.62) continue;
      if (gladeD(x, z) > 4 || inFort(x, z, 7) || excluded(x, z, 1) || seaD(x, z) > -2) continue;
      const nn = nrNear(x, z); if (nn.i < 0 || nn.dd < 3 || nrDist(x, z) > NEAR + 30) continue;
      const hq = crH(x, z, 85), hs = crH(x, z, 86), cv = 0.92 + hs * 0.3, hgt = 0.95 + hq * 0.55;
      plant(3, x, z, hgt, hgt * (1.2 + hs * 0.5), [cv * (0.98 + hq * 0.14), cv * 1.04, cv * 0.9]); nTrees--; nBush++;
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the walls of OSM by the road (within 30 m; the fences are left out): a painted wall along each line; the fort's outer walls
       (cityWalls) in coral stone as the fort, not paint: one ribbon each, 0.6 m thick, about 1.1 m over the ground, its corners mitred (kamen) ---- */
    // the town's wall at ~2300 m (OSM way 744925773) whole: the extract's 30 m strip leaves its last point out (node 6973447948: the arm to the east,
    // 61 m), and the map has an entrance in it (node 6973447934; its width is an estimate: 3 m, two plain posts). It follows the ground (points 2 m
    // apart), 1.05 m behind the barrier where the map's line lies nearer the road; 1.5 m high and painted as before, the paint dark with damp at the foot
    const STENA = [2173.1, -672.4, 2150.7, -664.7, 2139.2, -659.7, 2107.3, -645.4, 2108.7, -695.5, 2168.8, -705.1], VHOD = 2, jeStena = (fl) => fl[0] === STENA[0] && fl[1] === STENA[1];
    function mestniZid() {
      const out = [], PAINT = [0.93, 0.91, 0.87], DAMP = [0.6, 0.59, 0.52], CAP = [0.86, 0.84, 0.79], q = (k) => [STENA[2 * k], STENA[2 * k + 1]], u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const e = q(VHOD), d0 = u(e, q(VHOD - 1)), d1 = u(e, q(VHOD + 1)), nV = STENA.length / 2;
      const lines = [[...Array.from({ length: VHOD }, (_, k) => q(k)), [e[0] + d0[0] * 1.5, e[1] + d0[1] * 1.5]], [[e[0] + d1[0] * 1.5, e[1] + d1[1] * 1.5], ...Array.from({ length: nV - VHOD - 1 }, (_, k) => q(k + VHOD + 1))]];
      lines.forEach((K, w) => {
        const P = [K[0].slice()], stalne = new Set([0]); for (let i = 1; i < K.length; i++) { const a = K[i - 1], b = K[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let t = 1; t <= n; t++) P.push([lerp(a[0], b[0], t / n), lerp(a[1], b[1], t / n)]); if (i === K.length - 1 || Math.abs((b[0] - a[0]) * (K[i + 1][1] - b[1]) - (b[1] - a[1]) * (K[i + 1][0] - b[0])) > 300) stalne.add(P.length - 1); }
        // (moved off the barrier it would waver with it: drawn taut between the map's two sharp corners, never nearer the barrier)
        for (const p of P) odOgraje(p);
        for (let t = 0; t < 40; t++) for (let i = 1; i + 1 < P.length; i++) if (!stalne.has(i)) { P[i][0] = (P[i - 1][0] + P[i + 1][0]) / 2; P[i][1] = (P[i - 1][1] + P[i + 1][1]) / 2; odOgraje(P[i]); }
        const n = P.length, rows = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)], d = u(a, b), y = nrGround(p[0], p[1]), at = (o, dy) => [p[0] - d[1] * o, y + dy, p[1] + d[0] * o];
          return { s: [-0.175, 0.175].map((o) => [at(o, -0.4), at(o, 0.45), at(o, 1.5)]), m: [p[0], y + 0.6, p[1]], sr: inSR(p[0], p[1], -1.8) }; });
        for (let k = 0; k + 1 < n; k++) { const a = rows[k], b = rows[k + 1]; if (a.sr || b.sr) continue;
          const g = scen.get(a.m[0], a.m[2]), inn = a.m.map((v, i) => (v + b.m[i]) / 2);
          for (const j of [0, 1]) { g.quadO(a.s[j][0], a.s[j][1], b.s[j][1], b.s[j][0], DAMP, inn, null, [DAMP, PAINT, PAINT, DAMP]); g.quadO(a.s[j][1], a.s[j][2], b.s[j][2], b.s[j][1], PAINT, inn); }
          g.quadO(a.s[0][2], a.s[1][2], b.s[1][2], b.s[0][2], CAP, inn); }
        const k = w ? 0 : n - 1, p = P[k], g = scen.get(p[0], p[1]), d = w ? d1 : d0; box(g, p[0], nrGround(p[0], p[1]) - 0.4, p[1], 0.45, 2.2, 0.45, Math.atan2(d[1], d[0]), PAINT, CAP, true);
        out.push(P);
      });
      return out;
    }
    for (const [k, fl] of LD.walls) {
      if (k > 2) continue;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 0.8) continue;
        let sr = false; { const ns = Math.max(1, Math.ceil(len / 2)); for (let u = 0; u <= ns && !sr; u++) sr = inSR(ax + (bx - ax) * u / ns, az + (bz - az) * u / ns, -1.8); }
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = sr ? off : scen.get(mx, mz);
        if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, 1.6, 1.1, ang, vary([0.28, 0.4, 0.2], R, 0.08), [0.32, 0.44, 0.22], true);
        else if (cityWall(k, fl) || jeStena(fl)) vary([0.62, 0.6, 0.55], R, 0.04);   // (drawn below; its draw stays, so the rocks after it keep theirs)
        else box(g, mx, y - 0.4, mz, len + 0.2, k === 1 ? 1.8 : 1.5, 0.35, ang, vary([0.94, 0.92, 0.88], R, 0.04), [0.9, 0.88, 0.84], true);
      }
    }
    // (their crest worn: 0.95-1.3 m, by the place)
    for (const W of cityWalls) { const P = fine(W); kamen(P, 0.3, (k) => 0.95 + crH(P[k][0], P[k][1], 65) * 0.35, 0.4, [0.62, 0.6, 0.55]); }
    out.stena = mestniZid();
    out.cityWalls = cityWalls;

    /* ---- the rocks along the shore within 60 m of the road (dark grey stone and old coral where the land meets the sea) ---- */
    {
      const rk = [0.46, 0.45, 0.42]; let nR = 0;
      for (const [ax, az, bx, bz] of CO) {
        const len = Math.hypot(bx - ax, bz - az);
        for (let t = 0; t < len; t += 3.5) {
          const x = ax + (bx - ax) * t / len, z = az + (bz - az) * t / len; if (nrDist(x, z) > 75 || crH(x, z, 31) > 0.6) continue;
          const r0 = 1.2 + crH(x, z, 32) * 2.2, y = Math.max(SEA - 0.6, nrGround(x, z) - r0 * 0.35);
          { const sr = inSR(x, z); nrLump(sr ? off : scen.get(x, z), x, y, z, r0, 0.62, vary(rk, R, 0.1), R, 0.25); if (!sr) nR++; }
        }
      }
      out.rocks = nR;
    }

    /* ---- the pier in the bay (LD.piers: OSM's outline, ~1550 m, 50 m left; OSM gives no name, surface or railing): a plain grey deck
       1.4 m over the sea on round piles along its edges every ~5 m, its sides; nothing on it ---- */
    {
      const dk = [0.66, 0.65, 0.62], sd = [0.52, 0.51, 0.48], pl = [0.44, 0.43, 0.4]; let nP = 0;
      for (const fl of LD.piers || []) {
        const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]);
        const u = pts.slice(0, -1), cx = u.reduce((a, p) => a + p[0], 0) / u.length, cz = u.reduce((a, p) => a + p[1], 0) / u.length;
        const yD = Math.max(SEA + 1.4, ...u.map(p => nrGround(p[0], p[1]) + 0.25)), g = scen.get(cx, cz);
        for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(u.map(p => new THREE.Vector2(p[0], p[1])), [])) {   // (the T: not convex)
          const A = u[a], B = u[b], C = u[c]; g.triO([A[0], yD, A[1]], [B[0], yD, B[1]], [C[0], yD, C[1]], dk, [(A[0] + B[0] + C[0]) / 3, yD - 3, (A[1] + B[1] + C[1]) / 3]);
        }
        for (let k = 0; k + 1 < pts.length; k++) {
          const a = pts[k], b = pts[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
          const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, si = inPoly(u, mx + nx * 0.3, mz + nz * 0.3) ? 1 : -1;   // (si: the normal's way into the deck)
          g.quadO([a[0], yD - 0.45, a[1]], [b[0], yD - 0.45, b[1]], [b[0], yD, b[1]], [a[0], yD, a[1]], sd, [mx + nx * si, yD - 0.2, mz + nz * si]);   // (the side, facing out)
          for (let t = 0; t < l - 0.5; t += 5) { const x = a[0] + (b[0] - a[0]) * t / l, z = a[1] + (b[1] - a[1]) * t / l, y0 = Math.min(SEA - 1.5, nrGround(x, z));
            if (nrGround(x, z) > yD - 0.6) continue; cyl(g, x, y0, z, 0.22, yD - 0.45 - y0, 6, pl); nP++; }
        }
        exclPush(cx, cz, 18);
      }
      out.pierPiles = nP;
    }

    /* ---- the sea to the horizon (the calm Caribbean bay), the shore band (foam) along the coast near the road ---- */
    {
      // (25. 12.: the colour after the open Sentinel-2 pictures of the bay, clear days of 2023-2026: a dark green-blue, green and blue as strong,
      //  the red a third of them; a sheltered bay: low waves, no surf, a thin line of foam at the waterline, the pale shallows narrow; the colour
      //  alone, not the shared water picture: its bright winding lines are a pool's, not a bay's)
      const WO = { len: 2.0, amp: 0.45, refl: 0.42, land: 0.3, shal: 0.5, lap: 0.35, surf: 0.08, plain: true }, g = new THREE.PlaneGeometry(40000, 40000, 1, 1).rotateX(-Math.PI / 2);
      const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x1c4644 }, WO))); sea.position.set((P.x0 + P.x1) / 2, SEA, (P.z0 + P.z1) / 2); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); sea.material.userData.noCloud = true; root.add(sea);   // (noCloud: the cloud shadows know the water by its picture, this one has none)
      out.dyn.water = tex.water; out.sea = sea;
      for (let z = G.z0; z < G.z0 + (G.nz - 1) * NRC; z += 512) for (let x = G.x0; x < G.x0 + (G.nx - 1) * NRC; x += 512) {
        let near = false; for (const [ax, az] of CO) if (ax >= x - 40 && ax < x + 552 && az >= z - 40 && az < z + 552 && nrDist(ax, az) < 250) { near = true; break; }
        if (!near) continue;
        const i0 = Math.max(1, Math.floor((x - G.x0) / NRC)), j0 = Math.max(1, Math.floor((z - G.z0) / NRC)), i1 = Math.min(G.nx - 2, i0 + 64), j1 = Math.min(G.nz - 2, j0 + 64);
        const band = shoreBand(G.x0 + i0 * NRC, G.z0 + j0 * NRC, G.x0 + i1 * NRC, G.z0 + j1 * NRC, SEA + 0.015, waterline(nrGH, G.x0, G.z0, NRC, i0, i1, j0, j1, SEA), 18, { F: 4 });
        if (band && band.attributes.shore.array.some(v => v <= -1.99) && band.attributes.shore.array.some(v => v >= 9.99)) { const sh = addShore(root, band, { map: tex.water, color: sea.material.color }, WO); if (sh) sh.material.userData.noCloud = true; }
      }
    }

    /* ---- the far land beyond the corridor (200 m cells): the green hills of the rainforest, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 300, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15; return h < SEA + 2 ? [0.88, 0.84, 0.68] : [lerp(0.3, 0.22, t) * k, lerp(0.44, 0.34, t) * k, lerp(0.22, 0.18, t) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); if (Math.max(A[1], B2[1], C[1], Dd[1]) < SEA - 0.5) continue;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    const stU = risiUlice(ulice, { root, scen, aMat, inSR });

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the leaf litter under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), b = side > 0 ? T.br[i] : T.bl[i], cols = vr.map(([o], k) => { const p = pts[k], gc = API.nrGCol(p[0], p[2]); return k === 4 ? gc : robBarva(i, o, b, gc); });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        if (SC) SC.robovi(gv, c0, Math.min(c0 + RC, N - 1), API.nrGCol);   // (the side roads' shoulders out to the ground)
        addM(gv, gMat);
      }
      if (SC) {   // (the side roads' strips and the posts across their openings; no paint without a row of the country's markings in CRTE)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nPost = SC.predmeti(World.cesta.CRTE['Panama'] ? (x, z) => scen.get(x, z) : (x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SC.stebricki;
      }
    }

    /* the ground's patches by the road (js/world-realizem-bt.js, js/world-chase-bt*.js: earth, leaves, grass) as flat polygons in one
       colour had sharp edges on the verge and the grass; the same patches, places, sizes and random numbers, but their rim in the drawn
       ground's own colour and the middle 55 % of the way to it (as Hiva Oa's, js/world-hiva.js): no more faces, no more draws */
    const TLA_T = [0.69, 0.72, 0.61];   // (the mean of the ground's texture, pbGroundTex)
    // (29. 12. 2026, K1158: on a slope the patches still stood out, lit by their own flat face over ground with smooth normals, and on the verge
    // their rim took the colour's formula, not the drawn one, straight between the verge's five lines; now both the colour and the normal of each
    // corner are those of the ground drawn under it)
    const tlaNorm = (x, z) => {   // (the terrain's normal: the slope at the grid's vertices, straight between them, as drawn)
      const gx = clamp((x - G.x0) / NRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / NRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j; let nx = 0, nz = 0;
      for (const [a, b, w] of [[i, j, (1 - u) * (1 - v)], [i + 1, j, u * (1 - v)], [i, j + 1, (1 - u) * v], [i + 1, j + 1, u * v]]) { nx += (API.nrGH(a - 1, b) - API.nrGH(a + 1, b)) * w; nz += (API.nrGH(a, b - 1) - API.nrGH(a, b + 1)) * w; }
      const l = Math.hypot(nx, 2 * NRC, nz); return [nx / l, 2 * NRC / l, nz / l]; };
    const robPas = new Map();   // (the verge's lines at a sample and side: the distance from the axis, the colour, the normal)
    const pasOb = (i, side) => { const key = i * 2 + (side > 0 ? 1 : 0); let r = robPas.get(key); if (r) return r;
      const vr = vergeRow(i, side), b = side > 0 ? T.br[i] : T.bl[i], sl = [];
      for (let k = 1; k < vr.length; k++) { const d = Math.max(0.01, vr[k][0] - vr[k - 1][0]), h = vr[k][1] - vr[k - 1][1], l = Math.hypot(d, h); sl.push([-h / l, d / l, l]); }
      r = vr.map(([o], k) => { const p = Pt(i, side * o, 0), gc = API.nrGCol(p[0], p[2]); let n = 0, y = 0; for (const q of [sl[k - 1], sl[k]]) if (q) { n += q[0] * q[2]; y += q[1] * q[2]; } const l = Math.hypot(n, y) || 1;
        return { o, c: k === 4 ? gc : robBarva(i, o, b, gc), n: [n / l * side * T.nx[i], y / l, n / l * side * T.nz[i]] }; });
      robPas.set(key, r); return r; };
    const tlaTu = (x, z) => {   // the drawn ground at (x, z): its colour with the texture's mean, its normal
      const q = API.nrNear(x, z), side = q.lat > 0 ? 1 : -1, o = Math.abs(q.lat); let c, n;
      const r = q.i >= 0 && o < (side > 0 ? T.br[q.i] : T.bl[q.i]) + 3.2 ? pasOb(q.i, side) : null;
      if (r) { let k = 1; while (k < 4 && o > r[k].o) k++; const A = r[k - 1], B = r[k], t = clamp((o - A.o) / (B.o - A.o || 1), 0, 1), mix = (u, v) => [0, 1, 2].map((e) => lerp(u[e], v[e], t)); c = mix(A.c, B.c); n = mix(A.n, B.n); }
      else { c = API.nrGCol(x, z); n = tlaNorm(x, z); }
      return { c: [c[0] * TLA_T[0], c[1] * TLA_T[1], c[2] * TLA_T[2]], n }; };
    const mehki = new Map(); let nKrp = 0;
    const jeRob = (r, c, k, d) => Math.abs(r[0] - c[0] * k - d[0]) + Math.abs(r[1] - c[1] * k - d[1]) + Math.abs(r[2] - c[2] * k - d[2]) < 1e-6;
    const mehka = (g) => {
      if (mehki.has(g)) return g; const own = Object.prototype.hasOwnProperty.call(g, 'triO'), triO = g.triO; mehki.set(g, own ? triO : null);
      g.triO = function (a, b, c, col, inn, cb, cc, ...uv) {   // (a patch's face by its rim's colour, soil's in js/world-chase-bt6.js; every other face as it is)
        if (!cb || cb !== cc || !jeRob(cb, col, 0.9, [0.05, 0.07, 0.03])) return triO.call(this, a, b, c, col, inn, cb, cc, ...uv);
        const t = tlaTu(a[0], a[2]), u = tlaTu(b[0], b[2]), v = tlaTu(c[0], c[2]); nKrp++;
        return this.triON(a, b, c, t.n, u.n, v.n, inn, [lerp(col[0], t.c[0], 0.55), lerp(col[1], t.c[1], 0.55), lerp(col[2], t.c[2], 0.55)], u.c, v.c, ...uv); };
      return g; };
    let rob = null;
    if (World.ext.portobeloRob) {
      const Ch = API.Chunks; API.Chunks = class extends Ch { get(x, z) { return mehka(super.get(x, z)); } };
      try { rob = World.ext.portobeloRob({ scen: { get: (x, z) => mehka(scen.get(x, z)) }, excluded, seaD, inFort, inGlade, root, out }); }
      finally { API.Chunks = Ch; for (const [g, f] of mehki) if (f) g.triO = f; else delete g.triO; }
      robKosi(root, 128);
    }
    G.col = G.cov = P.edge = null;   // (build only)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, stone: nStone, fans: nFans, rocks: out.rocks, rob, krpe: nKrp, dan, grmi: nBush, ograjaStebri: nRail, mesto: stU };   // (read by the tests)
    if (SC) Object.assign(out.stats, { stranske: SC.n, stebricki: nPost });
    return out;
  }

  /* (K1158, the speed) The roadside's grass, stones and patches (the 'rob' meshes) come in several layers of one material, each in 256 m chunks of
     its own, and a chunk is drawn whole, in the picture and in the shadow map: nine of its faces in ten lay beside or behind the view. Here the
     layers are one, cut into squares of S metres: the same faces, fewer of them drawn. (Its names from numbers of its own: a seeded race's
     Math.random goes on as before) */
  function robKosi(root, S) {
    const by = new Map(), AT = ['position', 'normal', 'color'], rnd = Math.random; let u = 11581;
    for (const grp of root.children) if (grp.isGroup) for (const m of grp.children) {
      if (!m.isMesh || m.name !== 'rob' || !m.visible || m.renderOrder || m.material.transparent || m.geometry.index || Object.keys(m.geometry.attributes).sort().join() !== 'color,normal,position') continue;
      const k = [m.material.uuid, m.castShadow, m.receiveShadow].join(); (by.get(k) || by.set(k, []).get(k)).push(m);
    }
    Math.random = () => { u = (u * 48271) % 2147483647; return u / 2147483647; };
    try {
      for (const L of by.values()) {
        const cells = new Map(), grp = new THREE.Group();
        L.forEach((m, q) => { const P = m.geometry.attributes.position.array; for (let t = 0; t < P.length; t += 9) {
          const k = Math.floor((P[t] + P[t + 3] + P[t + 6]) / 3 / S) + ',' + Math.floor((P[t + 2] + P[t + 5] + P[t + 8]) / 3 / S); (cells.get(k) || cells.set(k, []).get(k)).push(q, t); } });
        for (const F of cells.values()) {
          const g = new THREE.BufferGeometry();
          for (const a of AT) { const A = new Float32Array(F.length / 2 * 9); for (let f = 0; f < F.length; f += 2) { const B = L[F[f]].geometry.attributes[a].array, o = F[f + 1]; for (let e = 0; e < 9; e++) A[f / 2 * 9 + e] = B[o + e]; } g.setAttribute(a, new THREE.BufferAttribute(A, 3)); }
          g.computeBoundingSphere(); const m = new THREE.Mesh(g, L[0].material); m.name = 'rob'; Object.assign(m.userData, L[0].userData); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m);
        }
        for (const m of L) { const q = m.parent; q.remove(m); m.geometry.dispose(); if (!q.children.length) root.remove(q); }
        root.add(grp);
      }
    } finally { Math.random = rnd; }
  }

  World.ext.portobelo = (scene, tex, opts) => buildPortobelo(scene, tex, opts);
})();
