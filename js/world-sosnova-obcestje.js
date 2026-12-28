/* =====================================================================================================================================
   WORLD — Sosnová, Češka: the roads by the circuit (grafika ob progi), from OpenStreetMap, on js/world-sosnova.js (the builder's hook
   LK.extra wrapped: what is here is laid out first, so the woods' trees and the crowds keep clear of it, then
   js/world-sosnova.js's own parts: the streams, the power lines, the paddock's buildings).
   Drawn: the public roads round the circuit (OSM highway=primary/tertiary/unclassified/service within ~160 m), as OSM has them run and
     meet (every road ends at a node it shares with the next one: the junctions as in OSM): the main road I/9 to the west (surface=asphalt;
     2 lanes, its one-lane roadways either side of the islands, 4 lanes at the crossroads to the north), the local road 00913 round the
     north and the east (surface=asphalt, lane_markings=no: no lines; one lane each way round an island at the crossroads), the asphalt
     roads to the south (unclassified, lane_markings=no), the service roads (no surface tag: asphalt, assumed) and the car park by the road
     to the north (OSM amenity=parking, parking=street_side, no surface tag: asphalt, as its aisle, assumed); the bus stops' poles with a
     blank plate (OSM highway=bus_stop within ~60 m, shelter=no, bench=no; no text).
     Widths (OSM has no width tags here): made as the main road's are, from OSM's lanes tag × the lane widths of ČSN 73 6101 (the I/9: 3.5 m
     lanes and 0.75 m of paved edge each side, so 5.0, 8.5 and 15.5 m for 1, 2 and 4 lanes; the 00913: 2.75 m lanes and 0.25 m, 6.0 m for
     its 2); with no lanes tag by the road's class (the unclassified 4.8 m, the service roads 3.5 m, the aisle 5.0 m: assumed). Where a road
     meets narrower ones end to end it narrows to them over up to 30 m, and where it splits in two these start side by side across its
     end, not both on the one point OSM joins them at (assumed: the lanes' own tapers are not in OSM).
   Kept open (docs/realizem.md: only from sources): the I/9's bridge west of the circuit (OSM bridge=yes, layer=1: no height; the terrain
     model there holds only a few metres of it), so the main road is drawn only where it lies on the ground (its embankment too).
   Drawn too: the asphalt inside the lap that this layout leaves out: the paddock's and the teaching field's (the drivers' school's) and the
     links across the infield (OSM highway=raceway, ways 30857652, 30857653, 318068134), and the painted slippery strip on the field. Their
     outlines are read off the state orthophoto (ČÚZK, CC BY 4.0; read by eye to about 0.5 m, 2026-12-23), so no width is assumed. Only drawn: from the road's edge over the verge, under the barriers and on
     beyond them; Core's surfaces and the barriers are as they were (the real links are open or closed with movable barriers).
   Drawn too: the two retaining walls between the I/9's middle road (2 lanes, two-way) and its eastern roadway (2 lanes, one-way)
     (OSM barrier=retaining_wall; the height from the terrain, not in OSM).
   Not drawn again: the noise barrier and the fence (#844), the streams, the power lines and the buildings (js/world-sosnova.js); a road inside the barriers.
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-11-22; metres, origin = the junction where the route
   starts, x east, z south (tools/sosnova/sosnova.json's lat0/lon0); the lines simplified to 0.25 m.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.sosnova;
  if (!LK || typeof LK.extra !== 'function') return;

  // the bus stops: x, z, ...; the car park: its outline; the roads: [class, lanes, x0, z0, ...]: class 0 the I/9 (OSM primary), 1 the local
  // road 00913 (tertiary), 2 the asphalt roads without a class (unclassified), 3 the service roads, 4 the car park's aisle; lanes as OSM's
  // lanes tag (0: none)
  const STOP = [-82.1, -286.5, 175.4, -41.2, 204.2, -4.7];
  const PARK = [[-71.9,-295.5,-37.9,-284.5,-34.7,-273.2,-77.8,-286.6,-75.6,-293.1]];
  const WAYS = [
    [1,0,-150,-302.2,-111.7,-289.4,-15.3,-258.6,13.5,-243.9,40.9,-220.6,70.1,-186.7,85.2,-158,110.4,-100.1,138.4,-65,209.4,-7.9,244,6.6,300.5,17.6,368,25.4],
    [0,4,-228.3,-275.2,-204.7,-315.4],
    [0,1,-228.3,-275.2,-254.2,-237.7,-279.6,-191.3],
    [0,2,-322.8,-28.7,-323.6,3.2,-325.5,36.5,-327.9,64.6,-331.5,94.5],
    [0,2,-317.8,100.6,-305.8,4.3],
    [2,0,-377.1,91,-349,96.2,-310.6,112.4],
    [2,0,59.4,59.6,137.8,86.3,156.3,87.2,180.4,83.3,197.1,79.7,202,59.6,200.7,32.6,182.7,-29.4],
    [2,0,-268.5,130.6,-249.1,131.7,-197.4,121.5,-183.6,104.3,-155.6,46.3,-134.1,35.2,59.4,59.6],
    [0,1,-333.6,112.1,-351.6,218.1],
    [0,1,-344.4,218.4,-333.6,112.1],
    [3,0,-334.4,-124.2,-310.9,-164.3,-305.7,-194.9,-299.7,-209.4,-258.8,-256.4,-242.6,-283.8,-236.8,-301.6,-239.1,-323.5,-239,-327.5],
    [3,0,-17.3,-392.6,21.7,-300,28.6,-281.5,27.2,-272.5,18,-259.7,7.3,-247],
    [4,0,-111.7,-289.4,-108.6,-298.4,-96,-296.4,-75.9,-290.9,-40.9,-277.2,-39.6,-266.4],
    [0,2,-352.9,104.4,-353.6,124.2],
    [0,2,-279.6,-191.3,-313.7,-126,-326.4,-95.9,-335.3,-68.1,-344.2,-32,-348.5,4.3],
    [0,4,-199.6,-323.3,-124.4,-429.7],
    [0,1,-290.9,-98,-284.6,-128.3,-274.9,-163.4,-268.3,-182.9,-257.6,-211.4,-228.3,-275.2],
    [1,1,-199.6,-323.3,-235.2,-332.8,-254.1,-339],
    [2,0,-310.6,112.4,-301.4,117.8,-268.5,130.6],
    [0,4,-204.7,-315.4,-199.6,-323.3],
    [1,1,-204.7,-315.4,-187.4,-309.4,-150,-302.2],
    [1,1,-150,-302.2,-168.3,-311.3,-199.6,-323.3],
    [1,1,-275.1,-337.7,-258.2,-333.6,-239,-327.5,-204.7,-315.4],
    [0,2,-305.8,4.3,-299.5,-47.5,-295.9,-71.7,-290.9,-98],
    [0,2,-331,190.5,-320.2,117.7],
    [0,2,-348.5,4.3,-350.3,25.3,-352.6,88]
  ];
  // the retaining walls between the I/9's middle road (2 lanes, two-way) and its eastern roadway (2 lanes, one-way) (OSM
  // barrier=retaining_wall, ways 759353585 and 1082928039): x, z, ...; the middle road lies higher. OSM has no height: the top is
  // the higher ground just west of the wall, the foot the ground east of it
  const RETAIN = [[-318, 48, -312.2, -21.2, -312.6, -33.8], [-316, -22, -315.9, -28.7]];
  // each class: its lane's width and its paved edge each side, as the main road's are made (ČSN 73 6101: the I/9 as S 9.5, 3.5 m lanes, a
  // 0.25 m guiding strip and a 0.5 m paved shoulder; the 00913 as S 6.5, 2.75 m lanes and a 0.25 m strip), its width with no lanes tag (the
  // 00913: 2 lanes; the others assumed), its colour over the asphalt's picture (the I/9 of 2011 darker and even, the small roads paler)
  const CL = [[3.5, 0.75, 8.5, [0.8, 0.8, 0.83]], [2.75, 0.25, 6, [0.9, 0.9, 0.92]], [0, 0, 4.8, [0.95, 0.95, 0.96]], [0, 0, 3.5, [0.99, 0.98, 0.97]],
    [0, 0, 5, [1, 1, 1]]];
  // the 00913's one-lane branches at the junction with the I/9 (each arm split in two round an island): 0 by the rule above (3.25 m,
  // picture a); 5 as wide as the I/9's one-lane roadways (picture b)
  const BRANCH = 0;
  // a road's width: its lanes × its class's lane width and the two paved edges; with no lanes tag, its class's width
  const wide = (W) => { const [lw, e, w0] = CL[W[0]]; return W[0] === 1 && W[1] === 1 && BRANCH ? BRANCH : W[1] ? W[1] * lw + 2 * e : w0; };
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const PK = [1.02, 1.02, 1.04], POLE = [0.62, 0.64, 0.66], PLATE = [0.94, 0.94, 0.92], WALL_C = [0.62, 0.61, 0.58], WALL_T = [0.7, 0.69, 0.66];
  // smooth patches (value noise on a 9 m lattice, from the place alone: the same every time, no draw from the world's random numbers)
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patch = (x, z) => {
    const u = x / 9, v = z / 9, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  };
  const tone = (c, x, z) => { const f = 0.95 + 0.08 * patch(x + 500, z); return [c[0] * f, c[1] * f, c[2] * f]; };
  const worn = (c, x, z) => { const a = patch(x + 500, z), f = 0.8 + 0.22 * a + 0.16 * patch(x * 2.3 + 70, z * 2.3 - 40), w = 0.05 * (a - 0.5); return [c[0] * (f + w), c[1] * f, c[2] * (f - w)]; };   // (old asphalt: worn and patched unevenly; its tone is assumed)

  // the asphalt inside the lap, outlines from the orthophoto (ČÚZK, CC BY 4.0): x, z, ... (they may run over the road: cut at its edge).
  // The paddock and the field with the links at 200-280, 1090-1200 and 1640 m, the loop at 200-250 m and the patch across it, the link to 1500 m, the wide
  // asphalt right of the finish straight (Core: def.verge, asphalt up to the barrier; beyond it drawn only)
  const SHEET = [
    [-87.9,-141.7,-71.4,-141.4,-57.1,-142.6,-32.9,-146.9,-8.6,-149.7,8.6,-152.1,17.4,-156.4,21.4,-149.3,18.3,-150.3,0,-147.7,-15.7,-145.9,-27.9,-143.9,-30,-143.9,-52.9,-140.6,-75.7,-137.6,-76.9,-136,-69.3,-131.4,-50.7,-131.1,-20,-136,4.3,-140,21.4,-141.7,23.1,-146.4,32.9,-144.3,48.6,-140,48.6,-134.6,43.3,-130.9,43,-128.7,47.2,-122.2,58.3,-108,71.7,-96.1,85,-86.1,94.8,-80.9,96.1,-75.6,85,-68.3,77.2,-74.4,66.1,-83.3,52.8,-94.4,43.3,-106.7,36.7,-115.6,32.2,-123.6,17.1,-118.6,-1.4,-111.4,-25.7,-102.9,-36.4,-99.3,-62.1,-90.3,-52.9,-68.6,-46.4,-54.3,-40,-40.7,-37.3,-36.4,-29.1,-27.1,-15.1,-25.1,-12.7,-29.1,-6,-33.3,0.9,-26.4,-7.1,-23.5,-2.7,-21.3,4.5,-19.5,11.8,-16.4,11.8,-0.9,-17.3,-2.4,-35.5,-3.6,-47.3,-1.8,-53.6,4.5,-60,1.8,-73.6,-2.4,-90,-3.1,-93.6,-15.5,-79.1,-16.4,-68.2,-15.1,-56,-14.2,-54.5,-28.5,-50.4,-29.6,-56.9,-42.7,-64.3,-61.4,-75,-85.7,-82.3,-81.4,-91.4,-100,-91.4,-132.9],
    [-82.7,-44.5,-74.5,-39.5,-67.3,-38,-63.6,-31.8,-64.5,-25.5,-69.6,-16.4,-71.8,-13.6,-80.9,-15.5,-74.5,-22.7,-72.7,-29.1,-80.9,-30.9,-88.2,-38.2],
    [-74.5,-39.5,-68.5,-42.7,-57.6,-46,-55.1,-39.1,-50.4,-29.6,-54.5,-34,-63.6,-31.8,-67.3,-38],
    [91.7,-65.6,94.4,-61.1,111.2,-50,114.3,-44,120,-39.2,141.7,-39.2,139.2,-43.8,132.9,-50,125,-62.4,111.7,-79.8,104.4,-88.9,98.3,-82.2],
    [11.8,-16.4,17.3,-17.6,26.4,-16.9,48.2,-13.6,55.5,-13.1,80.9,-10,94.5,-8.2,94.5,13,64,9,33,5,11.8,-0.9]
  ];
  // the slippery strip painted on the field (its white edge line 0.25 m wide; the same source)
  const SKID = [-51.9, -116.6, -4.5, -130.9, -2.3, -122.3, -50.6, -110.6];
  const inP = (P, x, z) => { let c = false; for (let k = 0, j = P.length - 2; k < P.length; j = k, k += 2) if ((P[k + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[k]) * (z - P[k + 1]) / (P[j + 1] - P[k + 1]) + P[k]) c = !c; return c; };
  const offP = (P, x, z) => { if (inP(P, x, z)) return 0; let d = 1e9; for (let k = 0, j = P.length - 2; k < P.length; j = k, k += 2) d = Math.min(d, segD(x, z, P[j], P[j + 1], P[k], P[k + 1])); return d; };   // (metres outside the outline)
  A.soAsfalt = (x, z, m) => SHEET.some(P => offP(P, x, z) < m);   // (is there asphalt within m metres: js/world-sosnova.js ends its strips of soil there)
  A.soAsfalt.robovi = SHEET;   // (its outlines: the tufts along them)

  // ---- the asphalt of the paddock, the links and the small roads: laid in a paver's lanes (3.75 m) with their joints, cracks, poured bitumen and
  // repairs, weeds in the joints, soil blown in along a crumbled edge. How each of them is worn is assumed: the sources show only where they lie
  // the sheet: four lanes side by side, 15 m long (red: tone, green: open cracks, blue: poured bitumen)
  function soAsfTex() {
    const S = A.LOD && A.LOD.tier === 0 ? 512 : 1024, K = S / 1024, c = document.createElement('canvas'), r = A.rng(7411); c.width = c.height = S;
    const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.scale(K, K); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
    const line = (x0, P, w, col) => {
      g.save(); g.beginPath(); g.rect(x0, 0, 256, 1024); g.clip(); g.strokeStyle = col; g.lineWidth = w;
      for (const d of [-1024, 0, 1024]) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x0 + x, y + d) : g.moveTo(x0 + x, y + d))); g.stroke(); }
      g.restore();
    };
    const walk = (x, y, ax, ay, n, st, j) => { const P = [[x, y]]; let e = 0; for (let i = 0; i < n; i++) { e = e * 0.55 + (r() - 0.5) * j; x += ax * st - ay * e; y += ay * st + ax * e; P.push([x, y]); } return P; };
    const crack = (x0, P, w) => {
      line(x0, P, w * 5, 'rgb(0,34,0)'); line(x0, P, w * 2.3, 'rgb(0,60,0)'); line(x0, P, w, 'rgb(0,190,0)');
      for (const [x, y] of P) if (r() < 0.08) { const s = r() < 0.5 ? -1 : 1, Q = walk(x, y, P[0][0] < 5 ? 0.4 : s, P[0][0] < 5 ? s : 0.4, 3 + r() * 5 | 0, 7, 9); line(x0, Q, w * 0.75, 'rgb(0,150,0)'); }
    };
    const along = (x, j) => { const P = walk(x, 0, 0, 1, 64, 16, j), dx = P[64][0] - x; return P.map(([a, b], i) => [a - dx * i / 64, b]); };   // (closes on itself every 15 m)
    const bit = (x0, P, w) => { line(x0, P, w, 'rgb(0,0,235)'); };
    for (let k = 0; k < 4; k++) {
      const x0 = k * 256;
      for (const x of [0, 256]) { const P = along(x, 1.6); line(x0, P, 9, 'rgb(0,46,0)'); line(x0, P, 3.4, 'rgb(0,170,0)'); }   // the joints of the lane
      const T = [[150, 660], [60, 560], [420], [40, 300, 560, 820]][k];
      T.forEach((y, q) => { const P = walk(-4, y + r() * 50, 1, (r() - 0.5) * 0.16, 38, 7, 8); crack(x0, P, 1.5 + r()); if ((k === 0 && q === 0) || (k === 1 && q === 1) || (k === 2 && q === 0)) bit(x0, P, 7.5); });
    }
    crack(256, walk(70, 130, 0.03, 1, 46, 9, 7), 1.8); crack(768, along(186, 5), 2); crack(768, walk(62, 500, 0, 1, 40, 9, 8), 1.6);
    { const P = along(92, 4); bit(512, P, 7); crack(512, P, 1.2); crack(0, walk(180, 640, -0.04, 1, 34, 9, 7), 1.5); }
    const D = g.getImageData(0, 0, S, S), d = D.data, n1 = A.soPn(5, 11), n2 = A.soPn(22, 12), n3 = A.soPn(96, 13);
    const net = [[1, 78, 330, 44, 120], [3, 180, 250, 60, 150], [3, 66, 720, 50, 130], [0, 176, 760, 40, 80]], gx = [], G = 11;   // the crazed parts in the wheel tracks: cells of 15 cm
    for (let q = 0; q < 96 * 96; q++) gx.push(r() * 0.9, r() * 0.9);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = (y * S + x) * 4, u = x / S, v = y / S, X = x / K, Y = y / K; let z = 0;
      for (const [k, cx, cy, rx, ry] of net) {
        const e = Math.hypot((X - k * 256 - cx) / rx, (Y - cy) / ry); if (e > 1.15) continue; let a = 1e9, b = 1e9; const ix = Math.floor(X / G), iy = Math.floor(Y / G);
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const w = (((iy + j + 96) % 96) * 96 + (ix + i + 96) % 96) * 2, m = Math.hypot((ix + i + gx[w]) * G - X, (iy + j + gx[w + 1]) * G - Y); if (m < a) { b = a; a = m; } else if (m < b) b = m; }
        z = Math.max(z, Math.min(1, (1.15 - e) * 3) * Math.max(0, 1 - (b - a) / 2.1));
      }
      d[p] = Math.max(0, Math.min(255, 128 + (n1(u, v) - 0.5) * 60 + (n2(u, v) - 0.5) * 64 + (n3(u, v) - 0.5) * 46 + (r() - 0.5) * 44 + (r() < 0.015 ? 46 : 0)));
      d[p + 1] = Math.max(d[p + 1], z * 215); d[p + 3] = 255;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(D, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; A.soLah(t, 8); return t;
  }
  // how far in from the edge of the asphalt a place is: 1 m a pixel over 780 x 620 m (the frame of the woods' mask), 128 = the edge, 32 a metre.
  // SH: outlines, RO: roads (each a list of [x, z, half width, x, z, half width]). Where two shapes meet there is no edge between them
  function soRobTex(SH, RO) {
    const W = 780, H = 620, X0 = -450, Z0 = -410, a1 = new Float32Array(W * H).fill(-9), a2 = new Float32Array(W * H).fill(-9), b = new Float32Array(W * H).fill(-9);
    const shape = (fill) => {
      const hit = []; fill((x0, z0, x1, z1, f) => {
        for (let j = Math.max(0, Math.floor(z0 - Z0 - 4)); j < Math.min(H, z1 - Z0 + 4); j++) for (let i = Math.max(0, Math.floor(x0 - X0 - 4)); i < Math.min(W, x1 - X0 + 4); i++) {
          const v = f(X0 + i + 0.5, Z0 + j + 0.5), p = j * W + i; if (v <= -4.5) continue; if (b[p] === -9) hit.push(p); if (v > b[p]) b[p] = v;
        }
      });
      for (const p of hit) { const v = b[p]; if (v > a1[p]) { a2[p] = a1[p]; a1[p] = v; } else if (v > a2[p]) a2[p] = v; b[p] = -9; }
    };
    for (const P of SH) { const e = []; for (let k = 0, j = P.length - 2; k < P.length; j = k, k += 2) e.push([P[j], P[j + 1], P[k], P[k + 1]]); const X = P.filter((_, i) => i % 2 === 0), Z = P.filter((_, i) => i % 2);
      shape((go) => go(Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), (x, z) => { let d = 1e9; for (const s of e) d = Math.min(d, segD(x, z, s[0], s[1], s[2], s[3])); return inP(P, x, z) ? d : -d; })); }
    for (const S of RO) shape((go) => { for (const [ax, az, ha, bx, bz, hb] of S) { const h = Math.max(ha, hb), dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
      go(Math.min(ax, bx) - h, Math.min(az, bz) - h, Math.max(ax, bx) + h, Math.max(az, bz) + h, (x, z) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); return ha + (hb - ha) * t - Math.hypot(x - ax - dx * t, z - az - dz * t); }); } });
    const d = new Uint8Array(W * H); for (let p = 0; p < d.length; p++) d[p] = Math.max(0, Math.min(255, 128 + 32 * (a1[p] + Math.max(0, 1 + a2[p]))));
    const t = new THREE.DataTexture(d, W, H, THREE.LuminanceFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
  }
  const SO_ASF = `
    vec4 nA = texture2D(uSoN, vSoW * 0.0079), nB = texture2D(uSoN, vSoW * 0.034 + nA.gb * 0.3), nC = texture2D(uSoN, vSoW * 0.15 + nB.rg * 0.12), nD = texture2D(uSoN, vSoW * 0.83);
    float soF = step(3000.0, vSoQ.x), soE = 9.0;
  #ifdef SO_ROB
    vec2 soP = vSoW * vec2(0.00128205, 0.00161290) + vec2(0.576923, 0.661290), soB = abs(soP - 0.5);
    if (max(soB.x, soB.y) < 0.4985) soE = texture2D(uSoR, soP).r * 7.96875 - 4.0 - (0.05 + 0.75 * nB.g * nB.g + 0.3 * nC.r + 0.12 * nD.g) * (1.0 - 0.8 * soF);
    if (soE < 0.0) discard;
  #endif
    float li = floor(vSoQ.x / 3.75), fx = fract(vSoQ.x / 3.75), h1 = soH(li, 1.7), lb = vSoQ.y / 15.0 + soH(li, 5.3) * 7.0, lj = floor(lb), h3 = soH(li, lj + 0.5), h4 = soH(lj + 3.3, li), h5 = fract(h3 * 17.31 + h4 * 5.7);
    float age = clamp(0.4 + 2.0 * (nA.r - 0.46) + 0.8 * (nB.b - 0.5), 0.0, 1.0) * (1.0 - 0.7 * soF), px = 0.004 + vSoD * 0.0022;
    vec4 cr = SO_T(uSoA, vec2((floor(h1 * 3.999) + fx) * 0.25, lb), vSoQ / 15.0);
    float y15 = fract(lb) * 15.0, p0 = 0.8 + h4 * 7.0, wx = min(fx, 1.0 - fx) * 3.75, hw = h5 < 0.55 ? 1.87 : 0.55 + 0.45 * h4;   // a repair in this piece of the lane: all its width or a trench
    float ins = min(min(y15 - p0, p0 + 1.6 + h5 * 5.0 - y15), hw - abs((fx - 0.5) * 3.75 - (h5 < 0.55 ? 0.0 : (h4 - 0.5) * 1.5))), has = step(h3, 0.17 * (1.0 - 0.5 * soF));
    float pt = has * smoothstep(-px, px, ins), se = has * (1.0 - smoothstep(0.028, 0.028 + 2.0 * px, abs(ins)));
    vec3 c0 = diffuseColor.rgb, c = c0 * (0.9 + 0.26 * h1) * (1.0 + 1.05 * (cr.r - 0.5));
    float du = smoothstep(0.40, 0.68, nB.r * 0.55 + nA.b * 0.45);   // bleached and dusty
    c *= mix(vec3(0.94, 0.94, 0.95), vec3(1.2, 1.16, 1.07), du);
    c = mix(c, c0 * vec3(0.72, 0.73, 0.76) * (0.86 + 0.42 * fract(h5 * 9.7)) * (1.0 + 0.8 * (cr.r - 0.5)) * mix(1.0, 1.1, du), pt);
    c *= 1.0 - 0.66 * min(1.0, cr.g * (0.16 + 0.94 * age)) * (1.0 - pt);
    c = mix(c, c0 * vec3(0.27, 0.27, 0.30), 0.9 * max(cr.b * (1.0 - pt) * smoothstep(0.3, 0.5, age), 0.62 * se));
    float wd = smoothstep(0.46, 0.62, nB.b * 0.5 + nC.g * 0.5) * smoothstep(0.1, 0.5, age) * (1.0 - pt) * (1.0 - soF);   // weeds and moss in the joints and the open cracks
    float wm = wd * max(smoothstep(0.09 + px, 0.02, wx - 0.13 * nD.r * nD.r), 0.75 * smoothstep(0.45, 0.8, cr.g * age));
    c = mix(c, vec3(0.33, 0.37, 0.17) * (0.6 + 0.8 * nD.g), wm);
    vec4 zz = texture2D(uSoZ, vSoW * 0.476);   // soil blown and washed in along the edge
    float sd = clamp(1.0 - soE / (0.35 + 2.6 * nB.b * nC.b), 0.0, 1.0), sm = smoothstep(0.42, 0.70, sd + (zz.a - 0.3) * 0.55 + (nD.r - 0.5) * 0.4);
    c = mix(c * mix(vec3(1.0), vec3(1.16, 1.08, 0.94), sd), zz.rgb * vec3(1.5, 1.36, 1.1) * (0.84 + 0.32 * nC.b), sm);
    diffuseColor.rgb = c;
  `;
  /* NIZKA: the lanes, their joints and cracks, the repairs, the dust and the ragged edge as in SO_ASF, of one noise and the one picture of cracks */
  const SO_ASF0 = `
    vec4 nB = texture2D(uSoN, vSoW * 0.034);
    float soF = step(3000.0, vSoQ.x), soE = 9.0;
  #ifdef SO_ROB
    vec2 soP = vSoW * vec2(0.00128205, 0.00161290) + vec2(0.576923, 0.661290), soB = abs(soP - 0.5);
    if (max(soB.x, soB.y) < 0.4985) soE = texture2D(uSoR, soP).r * 7.96875 - 4.0 - (0.2 + 0.75 * nB.g * nB.g) * (1.0 - 0.8 * soF);
    if (soE < 0.0) discard;
  #endif
    float li = floor(vSoQ.x / 3.75), fx = fract(vSoQ.x / 3.75), h1 = soH(li, 1.7), lb = vSoQ.y / 15.0 + soH(li, 5.3) * 7.0, h3 = soH(li, floor(lb) + 0.5), h4 = fract(h3 * 17.31);
    float age = clamp(0.4 + 1.6 * (nB.r - 0.48), 0.0, 1.0) * (1.0 - 0.7 * soF), px = 0.004 + vSoD * 0.0022;
    vec4 cr = SO_T(uSoA, vec2((floor(h1 * 3.999) + fx) * 0.25, lb), vSoQ / 15.0);
    float y15 = fract(lb) * 15.0, p0 = 0.8 + h4 * 7.0, pt = step(h3, 0.17 * (1.0 - 0.5 * soF)) * smoothstep(-px, px, min(y15 - p0, p0 + 4.0 - y15));
    vec3 c0 = diffuseColor.rgb, c = c0 * (0.9 + 0.26 * h1) * (1.0 + 1.05 * (cr.r - 0.5));
    float du = smoothstep(0.40, 0.68, nB.r * 0.55 + nB.b * 0.45);
    c *= mix(vec3(0.94, 0.94, 0.95), vec3(1.2, 1.16, 1.07), du);
    c = mix(c * (1.0 - 0.66 * min(1.0, cr.g * (0.16 + 0.94 * age))), c0 * vec3(0.77, 0.78, 0.81) * (1.0 + 0.8 * (cr.r - 0.5)), pt);
    c = mix(c, c0 * vec3(0.27, 0.27, 0.30), 0.9 * cr.b * (1.0 - pt) * smoothstep(0.3, 0.5, age));
    float sd = clamp(1.0 - soE / (0.35 + 2.6 * nB.b * nB.g), 0.0, 1.0);
    diffuseColor.rgb = mix(c * mix(vec3(1.0), vec3(1.16, 1.08, 0.94), sd), vec3(0.62, 0.48, 0.3) * (0.7 + 0.6 * nB.r), smoothstep(0.42, 0.70, sd));
  `;
  function soAsf(m, tA, tR) {
    const niz = A.LOD && A.LOD.tier === 0;
    m.customProgramCacheKey = () => 'soAsf' + (tR ? 1 : 0) + (niz ? 'n' : '');
    m.onBeforeCompile = (sh) => {
      const t = A.soTeks(); sh.uniforms.uSoN = { value: t.noise }; sh.uniforms.uSoZ = { value: t.zemlja }; sh.uniforms.uSoA = { value: tA }; sh.uniforms.uSoR = { value: tR };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSoQ, vSoW; varying float vSoD;').replace('#include <project_vertex>', '#include <project_vertex>\nvSoQ = uv * 3.0; vSoW = position.xz; vSoD = -mvPosition.z;');
      sh.fragmentShader = (tR ? '#define SO_ROB\n' : '') + sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vSoQ, vSoW; varying float vSoD; uniform sampler2D uSoN, uSoZ, uSoA, uSoR; float soH(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }
        #if __VERSION__ >= 300
        #define SO_T(s, p, q) textureGrad(s, p, dFdx(q), dFdy(q))
        #else
        #define SO_T(s, p, q) texture2D(s, p)
        #endif`).replace('#include <color_fragment>', '#include <color_fragment>\n{' + (niz ? SO_ASF0 : SO_ASF) + '}');
    };
    return m;
  }

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.roadside = mine; return st; };
  // the car parks' camp cells (js/world-rbring.js lays them before this scenery) keep off these roads: none whose 16 m square (11 m to its
  // corners) would reach the asphalt (the land cover's built-up cells lie over the I/9 at the junction and along it to the south-west)
  LK.lotOk = (x, z) => { for (const W of WAYS) { const m = wide(W) / 2 + 11; for (let q = 2; q + 3 < W.length; q += 2) if (segD(x, z, W[q], W[q + 1], W[q + 2], W[q + 3]) < m) return false; }
    for (const P of SHEET) if (offP(P, x, z) < 11) return false;
    return true; };

  function lay(o) {
    const { root, scen, exclPush, CR, tex, vergeAt } = o, { RB, nrGround, nrNear, box } = A, cyl = A.cyl;
    const st = { recut: 0, ways: 0, wayM: 0, narrowed: 0, split: 0, parkCells: 0, stops: 0, sheetA: 0, sheetIn: 0, walls: 0, wallH: 0, meshes: 0 };
    const past = (x, z, m) => { const n = nrNear(x, z); return n.i < 0 || n.dd >= m; };
    const near = (x, z, m) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < m; };
    // what is laid on the ground goes into a mesh per 120 m square, so three.js leaves out of the frame what is out of view
    const TILE = 120, tiles = new Map();
    const rbAt = (x, z) => { const key = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let t = tiles.get(key); if (!t) tiles.set(key, t = new RB(true)); return t; };

    // the roads: rows of two across (the left and the right edge), every 2.5 m along, on the ground; cut where they run inside the barriers;
    // a stretch goes into the tile of the row it ends at (the row before it copied there when the tile or the mesh changes). Within FADE m
    // of a cut or of a free end (one that meets no other road drawn here: the I/9 at its bridge, the edge of the data) the asphalt fades
    // out: those stretches go into a see-through mesh per tile, so no road stops with a hard edge in the grass
    const FADE = 20, tilesF = new Map();
    const rbFade = (x, z) => { const key = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let t = tilesF.get(key); if (!t) tilesF.set(key, t = new RB(true, true)); return t; };
    const joined = (W, x, z) => {   // the parking aisles end in the car park; any other end must meet another way
      if (W[0] === 4) return true;
      for (const V of WAYS) if (V !== W) for (let q = 2; q + 3 < V.length; q += 2) if (segD(x, z, V[q], V[q + 1], V[q + 2], V[q + 3]) < 1.5) return true;
      return false;
    };
    // at an end, the width of the roads of its class that end there too, together (0: none): where a road meets narrower ones end to end
    // (the I/9's 4 lanes split into its two one-lane roadways, its 2 lanes merged into 1) it narrows to that over up to 30 m (half of it)
    const endW = (W, x, z) => { let w = 0; for (const V of WAYS) if (V !== W && V[0] === W[0]) for (const q of [2, V.length - 2]) if (Math.hypot(V[q] - x, V[q + 1] - z) < 0.5) w += wide(V); return w; };
    // at an end where a road splits in two narrower ones of its class (the I/9's 4 lanes into its two one-lane roadways round an island,
    // the 00913's 2 lanes into its junction branches; OSM starts both at one point): the other one, how far apart their lines must be to
    // lie side by side over the wider one's end, and which way across (along the rows' normal) this one keeps clear of the other (null:
    // no split there). They keep that far apart until OSM's lines are, then follow them: the island opens where they part
    const split = (W, atEnd) => {
      const q = atEnd ? W.length - 2 : 2, x = W[q], z = W[q + 1], at = [];
      for (const V of WAYS) if (V[0] === W[0]) for (const p of [2, V.length - 2]) if (Math.hypot(V[p] - x, V[p + 1] - z) < 0.5) {
        const r = p === 2 ? 4 : V.length - 4, ux = V[r] - x, uz = V[r + 1] - z, l = Math.hypot(ux, uz) || 1;
        at.push({ V, w: wide(V), ux: ux / l, uz: uz / l });
      }
      const B = at.reduce((b, a) => (a.w > b.w ? a : b), at[0]), sib = at.filter(a => a.w < B.w - 0.2), me = sib.find(a => a.V === W);
      if (!me || sib.length !== 2) return null;
      const Q = sib[sib[0] === me ? 1 : 0], lx = B.uz, lz = -B.ux, dx = atEnd ? -me.ux : me.ux, dz = atEnd ? -me.uz : me.uz, two = me.w + Q.w;
      const sg = (me.ux * lx + me.uz * lz > Q.ux * lx + Q.uz * lz ? 1 : -1) * Math.sign(-dz * lx + dx * lz || 1);
      return { Q: Q.V, d: Math.min(B.w, two) - two / 2 - 0.3, sg };   // (0.3: a little overlap, no seam of grass between them)
    };
    const roads = [];
    for (const W of WAYS) {
      const col = CL[W[0]][3], w = wide(W), U = 3, pts = [], ok = [], s = [];
      for (let q = 2; q + 3 < W.length; q += 2) {
        const ax = W[q], az = W[q + 1], bx = W[q + 2], bz = W[q + 3], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 2.5));
        for (let t = q > 2 ? 1 : 0; t <= m; t++) pts.push(ax + (bx - ax) * t / m, az + (bz - az) * t / m);
      }
      const n = pts.length / 2, cut = new Float64Array(n), hw = new Float64Array(n);
      for (let k = 0; k < n; k++) s.push(k ? s[k - 1] + Math.hypot(pts[2 * k] - pts[2 * k - 2], pts[2 * k + 1] - pts[2 * k - 1]) : 0);
      const S = s[n - 1], LT = Math.min(30, S / 2), e0 = endW(W, W[2], W[3]), e1 = endW(W, W[W.length - 2], W[W.length - 1]);
      const w0 = e0 && e0 < w - 0.2 ? e0 : w, w1 = e1 && e1 < w - 0.2 ? e1 : w;
      const P0 = pts.slice();   // (moved across along the line's normal, as the rows below are laid)
      for (const [o, back] of [[split(W, false), false], [split(W, true), true]]) if (o) {
        for (let i = 0; i < n; i++) {
          const k = back ? n - 1 - i : i, x = P0[2 * k], z = P0[2 * k + 1]; let D = 1e9;
          for (let q = 2; q + 3 < o.Q.length; q += 2) D = Math.min(D, segD(x, z, o.Q[q], o.Q[q + 1], o.Q[q + 2], o.Q[q + 3]));
          if (D >= o.d || i > n / 2) break;
          const k0 = Math.max(0, k - 1), k1 = Math.min(n - 1, k + 1), dx = P0[2 * k1] - P0[2 * k0], dz = P0[2 * k1 + 1] - P0[2 * k0 + 1], dl = Math.hypot(dx, dz) || 1;
          const f = o.sg * (o.d - D) / 2; pts[2 * k] -= dz / dl * f; pts[2 * k + 1] += dx / dl * f;
        }
        st.split++;
      }
      if (w0 < w || w1 < w) st.narrowed++;
      for (let k = 0; k < n; k++) {
        hw[k] = Math.min(w0 + (w - w0) * Math.min(1, s[k] / LT), w1 + (w - w1) * Math.min(1, (S - s[k]) / LT)) / 2;
        ok.push(past(pts[2 * k], pts[2 * k + 1], hw[k] + 1.2));
      }
      let c0 = joined(W, W[2], W[3]) ? -1e9 : 0;   // the distance along to the nearest cut or free end: one pass forwards, one back
      for (let k = 0; k < n; k++) { if (!ok[k]) c0 = s[k]; cut[k] = s[k] - c0; }
      c0 = joined(W, W[W.length - 2], W[W.length - 1]) ? 1e9 : s[n - 1];
      for (let k = n - 1; k >= 0; k--) { if (!ok[k]) c0 = s[k]; cut[k] = Math.min(cut[k], c0 - s[k]); }
      let prev = null; const ro = [], U0 = W[0] === 0 ? 1250 : 0; roads.push(ro);
      for (let k = 0; k < n; k++) {
        if (!ok[k]) { prev = null; continue; }
        const x = pts[2 * k], z = pts[2 * k + 1], k0 = Math.max(0, k - 1), k1 = Math.min(n - 1, k + 1), h = hw[k];
        const dx = pts[2 * k1] - pts[2 * k0], dz = pts[2 * k1 + 1] - pts[2 * k0 + 1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
        const row = [-h, h].map(f => [x + nx * f, nrGround(x + nx * f, z + nz * f) + 0.1, z + nz * f]);
        const t = Math.min(1, cut[k] / FADE), a = t * t * (3 - 2 * t), c = tone(col, x, z), c4 = [c[0], c[1], c[2], a];
        const cur = { row, cols: [c4, c4], uvs: [[U0 - h / U, s[k] / U], [U0 + h / U, s[k] / U]], a, s: s[k], rb: null, i: -1, at: [x, z, h] };
        if (prev) {
          const rb = prev.a < 1 || a < 1 ? rbFade(x, z) : rbAt(x, z), pi = prev.rb === rb ? prev.i : rb.row(prev.row, prev.cols, prev.uvs);
          cur.rb = rb; cur.i = rb.row(row, cur.cols, cur.uvs); rb.link(pi, cur.i, 0, 1); st.wayM += cur.s - prev.s;
          ro.push([...prev.at, ...cur.at]);
        } else st.ways++;
        prev = cur; exclPush(x, z, h + 1);
        if (k % 2 === 0 && near(x, z, 45)) CR.avoid(x, z, h + 0.4);
      }
    }

    // the car park: laid on the ground in 4 m cells (whole ones share their corners within a tile; the edge ones cut to the outline,
    // Sutherland-Hodgman, and triangulated), each in the tile of its centre; none inside the barriers
    const area = (P) => { let s = 0; for (let k = 0; k < P.length; k += 2) { const j = (k + 2) % P.length; s += P[k] * P[j + 1] - P[j] * P[k + 1]; } return s / 2; };
    const clip = (Q, x0, z0, x1, z1) => {
      let P = Q;
      for (const [ax, c, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
        const R = [], n = P.length / 2;
        for (let k = 0; k < n; k++) {
          const j = (k + 1) % n, px = P[2 * k], pz = P[2 * k + 1], qx = P[2 * j], qz = P[2 * j + 1];
          const pv = ((ax ? pz : px) - c) * s, qv = ((ax ? qz : qx) - c) * s;
          if (pv >= 0) R.push(px, pz);
          if ((pv >= 0) !== (qv >= 0)) { const t = pv / (pv - qv); R.push(px + (qx - px) * t, pz + (qz - pz) * t); }
        }
        if (R.length < 6) return null; P = R;
      }
      return P;
    };
    const C = 4, U = 3, vtx = (rb, x, z) => rb.row([[x, nrGround(x, z) + 0.08, z]], [tone(PK, x, z)], [[x / U, z / U]]);
    const bbox = (Q) => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = 0; k < Q.length; k += 2) { x0 = Math.min(x0, Q[k]); x1 = Math.max(x1, Q[k]); z0 = Math.min(z0, Q[k + 1]); z1 = Math.max(z1, Q[k + 1]); } return [x0, z0, x1, z1]; };

    // the asphalt inside the lap. Within the barriers and 1.3 m past them each stretch between two of Core's samples is laid in bands along
    // the track from the road's edge, SU m over the verge the builder lays there (js/world-rbring.js: rbVerge's profile, and over its sand at
    // 0.028); farther out in 4 m cells on the ground, near a barrier in 1 m ones (the two overlap a little there: the same height, colour and
    // picture, so no seam). Every piece cut to the outline
    const T = A.T, SU = 0.055, LC = [1.03, 1.01, 0.96], KC = [0.62, 0.64, 0.7], KW = [1.75, 1.75, 1.72];
    // the kerbs as js/world-rbring.js draws them (inside of every bend, outside in the tighter ones): the asphalt starts at their outer edge,
    // it does not cover them (Core's surface there is the kerb)
    const kerb = [new Uint8Array(T.N), new Uint8Array(T.N)];
    if (T.kerbLR || T.curbS) for (const h of [0, 1]) kerb[h].set((T.kerbLR || T.curbS)[h]);
    else for (let i = 0; i < T.N; i++) if (T.curb[i]) for (const h of [0, 1]) if ((h ? 1 : -1) * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 70) kerb[h][i] = 1;
    A.pitKerbs(kerb);
    const clipQ = (Q, K, least = 0.005) => {   // Sutherland-Hodgman against the convex four-cornered K
      const s = area(K) > 0 ? 1 : -1; let P = Q;
      for (let e = 0; e < K.length; e += 2) {
        const ax = K[e], az = K[e + 1], f = (e + 2) % K.length, ex = K[f] - ax, ez = K[f + 1] - az, R = [], n = P.length / 2;
        if (ex * ex + ez * ez < 1e-8) continue;
        const sd = (k) => ((P[2 * k + 1] - az) * ex - (P[2 * k] - ax) * ez) * s;
        for (let k = 0; k < n; k++) {
          const j = (k + 1) % n, p = sd(k), q = sd(j);
          if (p >= 0) R.push(P[2 * k], P[2 * k + 1]);
          if ((p >= 0) !== (q >= 0)) { const t = p / (p - q); R.push(P[2 * k] + (P[2 * j] - P[2 * k]) * t, P[2 * k + 1] + (P[2 * j + 1] - P[2 * k + 1]) * t); }
        }
        if (R.length < 6) return null; P = R;
      }
      return Math.abs(area(P)) < least ? null : P;
    };
    // a cut of an outline with bays can leave a piece whose edge runs there and back between its parts: its triangles then reach over the
    // grass in between (saw teeth along the edge). Where they cover more than the piece, the outline's own triangles are cut one by one
    const triOf = (P) => THREE.ShapeUtils.triangulateShape(Array.from({ length: P.length / 2 }, (_, k) => new THREE.Vector2(P[2 * k], P[2 * k + 1])), []);
    const cover = (P, tri) => { let a = 0; for (const t of tri) a += Math.abs(area(t.flatMap(k => [P[2 * k], P[2 * k + 1]]))); return a; };
    const parts = new Map(), partsOf = (Q) => { let t = parts.get(Q); if (!t) parts.set(Q, t = triOf(Q).map(f => f.flatMap(k => [Q[2 * k], Q[2 * k + 1]]))); return t; };
    const cuts = (Q, P, cut) => { if (P.length < 8 || Math.abs(cover(P, triOf(P)) - Math.abs(area(P))) < 0.002) return [P]; st.recut++; return partsOf(Q).map(cut).filter(Boolean); };
    let fr = null;   // the way the sheet being laid was paved: across and along its lanes (js: soAsf)
    const frame = (Q, k) => {   // (along the longest edges of its outline)
      let c = 0, s = 0; for (let e = 0; e < Q.length; e += 2) { const f = (e + 2) % Q.length, dx = Q[f] - Q[e], dz = Q[f + 1] - Q[e + 1], l = Math.hypot(dx, dz) || 1; c += (dx * dx - dz * dz) / l; s += 2 * dx * dz / l; }
      const a = Math.atan2(s, c) / 2, ux = Math.cos(a), uz = Math.sin(a); let o = 1e9; for (let e = 0; e < Q.length; e += 2) o = Math.min(o, Q[e + 1] * ux - Q[e] * uz);
      return (x, z) => [(z * ux - x * uz - o) / U + 62.5 * k, (x * ux + z * uz) / U];
    };
    const piece = (rb, P, hy, col) => {   // a cut piece, triangulated, up-facing (x east, z south)
      const n = P.length / 2, b0 = rb.n;
      for (let k = 0; k < n; k++) { const x = P[2 * k], z = P[2 * k + 1]; rb.row([[x, hy(x, z), z]], [(col === LC ? worn : tone)(col, x, z)], [fr ? fr(x, z) : [x / U, z / U]]); }
      const tri = n === 3 ? [[0, 1, 2]] : triOf(P);
      for (const [a, b, c] of tri) {
        const cr = (P[2 * b] - P[2 * a]) * (P[2 * c + 1] - P[2 * a + 1]) - (P[2 * b + 1] - P[2 * a + 1]) * (P[2 * c] - P[2 * a]);
        if (cr < 0) rb.I.push(b0 + a, b0 + b, b0 + c); else rb.I.push(b0 + a, b0 + c, b0 + b);
      }
    };
    const verge = (i, side, o) => { const b = side > 0 ? T.br[i] : T.bl[i]; return vergeAt(i, side, Math.min(o, b + 3.2)); };   // (the builder's own profile, lifted onto the ground where it rises)
    const outY = (x, z) => {   // past the barriers: over the ground and over the verges that reach 3.2 m past the barriers there, the other leg's too
      let g = nrGround(x, z) + 0.08; const n = nrNear(x, z); if (n.i < 0 || n.dd > 3.4) return g;
      for (let i = 0; i < T.N; i++) {
        const dx = x - T.px[i], dz = z - T.pz[i]; if (dx * dx + dz * dz > 1300) continue;
        if (Math.abs(dx * T.nz[i] - dz * T.nx[i]) > 1.6) continue;   // (abreast of this sample)
        const l = dx * T.nx[i] + dz * T.nz[i], b = l > 0 ? T.br[i] : T.bl[i], o = Math.abs(l); if (o < T.w + T.curbW || o > b + 3.4) continue;
        g = Math.max(g, T.hy[i] + verge(i, l > 0 ? 1 : -1, o) + SU);
      }
      return g;
    };
    const sheet = (Q, up, col, get, own) => {   // (up: over the ground's asphalt; own: the ground is this sheet's: nothing grows or stands on it)
      const [x0, z0, x1, z1] = bbox(Q), laid = new Map(), lk = (x, z) => Math.floor(x / 4) * 1009 + Math.floor(z / 4);   // (laid: the bands' quads by 4 m squares)
      for (const side of [-1, 1]) {
        const bars = side > 0 ? T.br : T.bl, sand = T.gstrip ? T.gstrip[side > 0 ? 1 : 0] : null;
        for (let i = 0; i < T.N; i++) {
          const j = (i + 1) % T.N, far = 1.3 + Math.max(bars[i], bars[j]);
          if (T.px[i] < x0 - far || T.px[i] > x1 + far || T.pz[i] < z0 - far || T.pz[i] > z1 + far) continue;
          const kb = kerb[side > 0 ? 1 : 0][i] && kerb[side > 0 ? 1 : 0][j];
          const rows = [i, j].map(k => { const b = bars[k], o1 = kb ? T.w + T.curbW + 0.1 : T.w + 1.2, O = [kb ? T.w + T.curbW : T.w, o1]; for (let t = 1; t <= 4; t++) O.push(o1 + (b - 0.4 - o1) * t / 4); O.push(b + 0.8, b + 1.3);
            return O.map(o => { const x = T.px[k] + T.nx[k] * side * o, z = T.pz[k] + T.nz[k] * side * o, h = T.hy[k] + verge(k, side, o) + SU;
              return { x, z, o, y: up + Math.max(h, o > b - 0.5 ? nrGround(x, z) + 0.09 : -1e9, sand && sand[k] && o < T.w + T.curbW + sand[k] + 0.5 ? T.hy[k] + 0.044 : -1e9) }; }); });
          for (let q = 0; q + 1 < rows[0].length; q++) {
            const a = rows[0][q], b = rows[0][q + 1], c = rows[1][q + 1], d = rows[1][q], K = [a.x, a.z, b.x, b.z, c.x, c.z, d.x, d.z];
            if ((b.x - c.x) * (a.x - d.x) + (b.z - c.z) * (a.z - d.z) <= 0) continue;   // (the inside of a bend, folded over)
            const P = clipQ(Q, K); if (!P) continue;
            const mx = (a.x + c.x) / 2, mz = (a.z + c.z) / 2; if (a.o >= bars[i] && near(mx, mz, 0.05)) continue;   // (past this barrier it is another leg's)
            for (const k of new Set([lk(a.x, a.z), lk(b.x, b.z), lk(c.x, c.z), lk(d.x, d.z), lk(mx, mz)])) { const l = laid.get(k); if (l) l.push(K); else laid.set(k, [K]); }
            const L0 = Math.hypot(b.x - a.x, b.z - a.z), L1 = Math.hypot(c.x - d.x, c.z - d.z);
            const hy = (x, z) => {   // between the four corners: along by the distances from the two rows, across along each
              const e0 = Math.abs((x - a.x) * (b.z - a.z) - (z - a.z) * (b.x - a.x)) / L0, e1 = Math.abs((x - d.x) * (c.z - d.z) - (z - d.z) * (c.x - d.x)) / L1, u = e0 / (e0 + e1 || 1);
              const v0 = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / (L0 * L0))), v1 = Math.max(0, Math.min(1, ((x - d.x) * (c.x - d.x) + (z - d.z) * (c.z - d.z)) / (L1 * L1)));
              return (a.y + (b.y - a.y) * v0) * (1 - u) + (d.y + (c.y - d.y) * v1) * u;
            };
            for (const p of cuts(Q, P, t => clipQ(t, K, 0.0005))) piece(get(mx, mz), p, hy, col); if (own) st.sheetIn += Math.abs(area(P));
          }
        }
      }
      const inK = (K, x, z) => { let p = 0, n = 0; for (let e = 0; e < 8; e += 2) { const f = (e + 2) % 8, v = (K[f] - K[e]) * (z - K[e + 1]) - (K[f + 1] - K[e + 1]) * (x - K[e]); if (v > 1e-6) p = 1; else if (v < -1e-6) n = 1; } return !(p && n); };
      const road = (x, z) => { for (let i = 0; i < T.N; i++) { const dx = x - T.px[i], dz = z - T.pz[i]; if (dx * dx + dz * dz < 81 && Math.abs(dx * T.nx[i] + dz * T.nz[i]) < T.w + T.curbW + 0.1 && Math.abs(dx * T.nz[i] - dz * T.nx[i]) < T.ds + 0.1) return true; } return false; };
      const E = [[0.5, 0.5], [0.05, 0.05], [0.95, 0.05], [0.95, 0.95], [0.05, 0.95]];
      const gap = (x, z) => E.some(([u, v]) => !(laid.get(lk(x + u, z + v)) || []).some(K => inK(K, x + u, z + v))) && !E.some(([u, v]) => road(x + u, z + v));   // (a 1 m cell by a barrier that the bands leave open: where they fold over inside a bend, between two legs)
      const cell = (x, z, c) => {
        const K = [x, z, x + c, z, x + c, z + c, x, z + c], P = clipQ(Q, K); if (!P) return; const m = c / 2;
        if (c > 1 && near(x + m, z + m, 0.5 + c)) { for (let q = 0; q < 16; q++) cell(x + (q % 4) * c / 4, z + (q >> 2) * c / 4, c / 4); return; }
        if (!past(x + m, z + m, 0.5) && (c > 1 || !gap(x, z))) return;
        for (const p of cuts(Q, P, t => clipQ(t, K, 0.0005))) piece(get(x + m, z + m), p, (X, Z) => outY(X, Z) + up, col);
        if (own) { st.sheetA += Math.abs(area(P)); exclPush(x + m, z + m, c * 0.8); CR.avoid(x + m, z + m, c * 0.8); }
      };
      for (let z = Math.floor(z0 / 4) * 4; z < z1; z += 4) for (let x = Math.floor(x0 / 4) * 4; x < x1; x += 4) cell(x, z, 4);
    };
    SHEET.forEach((Q, k) => { fr = frame(Q, k + 1); sheet(Q, 0, LC, rbAt, true); });
    const skid = new RB(true), one = () => skid; fr = frame(SKID, 30); sheet(SKID, 0.012, KC, one, false);
    for (let k = 0; k < 8; k += 2) {   // its edge line
      const j = (k + 2) % 8, ax = SKID[k], az = SKID[k + 1], bx = SKID[j], bz = SKID[j + 1], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * 0.25, nz = (bx - ax) / l * 0.25;
      sheet([ax, az, bx, bz, bx + nx, bz + nz, ax + nx, az + nz], 0.02, KW, one, false);
    }
    st.sheetA = Math.round(st.sheetA); st.sheetIn = Math.round(st.sheetIn);
    for (const Q of PARK) {
      const [x0, z0, x1, z1] = bbox(Q);
      const V = new Map(), cor = (rb, i, j) => { let M = V.get(rb); if (!M) V.set(rb, M = new Map()); const key = i * 100003 + j; let v = M.get(key); if (v === undefined) M.set(key, v = vtx(rb, i * C, j * C)); return v; };
      for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) {
        const P = clip(Q, i * C, j * C, (i + 1) * C, (j + 1) * C); if (!P) continue;
        let cx = 0, cz = 0; for (let k = 0; k < P.length; k += 2) { cx += P[k]; cz += P[k + 1]; } cx /= P.length / 2; cz /= P.length / 2;
        if (!past(cx, cz, 1.5)) continue;
        const rb = rbAt(cx, cz);
        if (Math.abs(Math.abs(area(P)) - C * C) < 1e-3) { const a = cor(rb, i, j), b = cor(rb, i + 1, j), c = cor(rb, i + 1, j + 1), d = cor(rb, i, j + 1); rb.I.push(a, c, b, a, d, c); }
        else {
          if (Math.abs(area(P)) < 0.01) continue;
          for (const p of cuts(Q, P, t => clip(t, i * C, j * C, (i + 1) * C, (j + 1) * C))) {
            const n = p.length / 2, b0 = rb.n; for (let k = 0; k < n; k++) vtx(rb, p[2 * k], p[2 * k + 1]);
            for (const [a, b, c] of triOf(p)) if (area([p[2 * a], p[2 * a + 1], p[2 * b], p[2 * b + 1], p[2 * c], p[2 * c + 1]]) < 0) rb.I.push(b0 + a, b0 + b, b0 + c); else rb.I.push(b0 + a, b0 + c, b0 + b);   // (up-facing: x east, z south)
          }
        }
        exclPush(cx, cz, 3); st.parkCells++;
      }
    }

    // the retaining walls: plain concrete 0.4 m thick (assumed), every ~4 m a section from the ground up to the higher side's ground (0.1 m over it)
    for (const W of RETAIN) {
      const R = [], put = (x, z, nx, nz) => {
        const g = (o) => nrGround(x + nx * o, z + nz * o), lo = Math.min(g(0), g(1)) - 0.3, hi = Math.max(g(0), g(-2), g(-4)) + 0.1, q = (o, y) => [x + nx * o, y, z + nz * o];
        R.push([q(0.2, lo), q(0.2, hi), q(-0.2, hi), q(-0.2, lo), q(0, (lo + hi) / 2)]); st.wallH = Math.max(st.wallH, Math.round((hi - lo - 0.3) * 100) / 100);
        exclPush(x, z, 1.5); CR.avoid(x, z, 1);
      };
      for (let q = 0; q + 3 < W.length; q += 2) {
        const dx = W[q + 2] - W[q], dz = W[q + 3] - W[q + 1], L = Math.hypot(dx, dz), m = Math.ceil(L / 4), nx = -dz / L, nz = dx / L;
        const sg = nx < 0 ? -1 : 1;   // (the normal to the east, the lower side)
        for (let t = q ? 1 : 0; t <= m; t++) put(W[q] + dx * t / m, W[q + 1] + dz * t / m, nx * sg, nz * sg);
      }
      for (let k = 0; k + 1 < R.length; k++) {
        const a = R[k], b = R[k + 1], inn = a[4].map((v, i) => (v + b[4][i]) / 2), g = scen.get(inn[0], inn[2]);
        for (const e of [0, 1, 2]) g.quadO(a[e], b[e], b[e + 1], a[e + 1], e === 1 ? WALL_T : WALL_C, inn);
        if (!k) g.quadO(a[0], a[1], a[2], a[3], WALL_C, inn);
        if (k + 2 === R.length) g.quadO(b[0], b[1], b[2], b[3], WALL_C, inn);
      }
      st.walls++;
    }

    // the bus stops: a grey pole with a blank plate across the nearest road (no text, no shelter, no bench: as in OSM)
    for (let s = 0; s + 1 < STOP.length; s += 2) {
      const x = STOP[s], z = STOP[s + 1]; if (!cyl || !past(x, z, 2)) continue;
      let best = 1e9, ang = 0;
      for (const W of WAYS) for (let q = 2; q + 3 < W.length; q += 2) {
        const ax = W[q], az = W[q + 1], dx = W[q + 2] - ax, dz = W[q + 3] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
        const d = Math.hypot(ax + dx * t - x, az + dz * t - z); if (d < best) { best = d; ang = Math.atan2(dz, dx); }
      }
      const g = scen.get(x, z), y = nrGround(x, z) - 0.2;
      cyl(g, x, y, z, 0.035, 2.75, 6, POLE, POLE);
      box(g, x, y + 2.1, z, 0.5, 0.6, 0.04, ang + Math.PI / 2, PLATE, PLATE);
      exclPush(x, z, 1.2); CR.avoid(x, z, 1); st.stops++;
    }

    const opt = { map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 };
    const mat = new THREE.MeshLambertMaterial(opt), matF = new THREE.MeshLambertMaterial(Object.assign({ transparent: true, depthWrite: false }, opt));
    let tA, tR; A.ownRnd(() => {
      const run = []; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N, h = T.w + 1.3; run.push([T.px[i], T.pz[i], h, T.px[j], T.pz[j], h]); }
      o.out.ownTex.push(tA = soAsfTex(), tR = soRobTex([...SHEET, ...PARK], [...roads, run]));
    });
    soAsf(mat, tA, tR); soAsf(matF, tA, tR);
    for (const [R, M] of [[tiles, mat], [tilesF, matF], [new Map([[0, skid]]), soAsf(new THREE.MeshLambertMaterial(Object.assign({}, opt, { polygonOffsetFactor: -4, polygonOffsetUnits: -10 })), tA, null)]]) for (const rb of R.values()) {
      if (rb.empty) continue;
      const m = new THREE.Mesh(rb.geometry(), M); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'roadside-asphalt'; root.add(m); st.meshes++;
    }
    st.wayM = Math.round(st.wayM);
    return st;
  }
})();
