/* =====================================================================================================================================
   WORLD — Kågeröd, Švedska: what stands by the circuit in the forest (grafika ob progi), from OpenStreetMap, on js/world-kagerod.js (the
   builder's hook LK.extra wrapped: what is here is laid out first, so the woods' alders, oaks and beeches and the crowds keep clear of it,
   then js/world-kagerod.js's own parts: the river and the buildings round the paddock).
   Drawn: the circuit grounds' fence (OSM w401177299, barrier=fence round the sports centre, 2.5 km, 30 m and more from the track): its posts
     every 3 m and three wires between them, as OSM runs it (its fixme says the line is uncertain in the woods: drawn as OSM has it); the
     four gates in it (OSM barrier=gate n4036265748 n4036266232 n4036266305 n4036266368): two galvanised tube leaves, open back along the road's edges; the service roads and
     the tracks of the grounds and round them within ~130 m (OSM highway=service, highway=track: the paddock's lanes, the roads to the
     school's halls and to the farms), as OSM runs them; the one with surface=asphalt dark, the rest gravel (no surface tag:
     assumed, like the one track OSM tags surface=gravel).
     Sizes (OSM has no height, width or fence_type here: assumed): the fence 1.8 m, its galvanised steel posts 8 cm, the wires at
     0.45, 1.0 and 1.55 m; the gates 1.6 m high and as wide as the road; the service roads 3.5 m, the tracks 2.6 m.
   Where a road meets the track, its first metres are def.stranske's (js/tracks/kagerod.js: the strip over the run-off, the open barrier,
     the race day's posts across it); the ribbons here carry on from there, and stop at the pit complex, the stands and the buildings.
     By the Vege å they keep off its banks. Their ground is kept clear (LK.build) before the builder sets up its posts and towers.
   Kept open (docs/realizem.md: only from sources): the fence stops where a road crosses it with no gate in OSM.
   The upper paddock: OSM w401177325 (highway=service, area=yes, surface=asphalt), 1.7 ha north of the track between ~490 and ~800 m, 22 m
     and more past the barrier: the service roads w401177309, 320, 322, 326 and 333 run into it. No markings or parked cars: OSM has none.
   The lower paddock: OSM relation 6020283 (outer w401177291; highway=service, surface=asphalt), 2.3 ha on the right behind the pits, between
     the start straight and the far side (~590-860 m); the halls that are its holes in OSM stand on it (js/world-kagerod.js). It stops at the
     barriers, the pit lane, and the game's apron and garages.
   Not drawn: the circuit's raceways, the secondary road 109
     (113 m and more, behind the forest), the river (js/world-kagerod.js).
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-11-23; metres, origin = the start line, x east, z south
   (tools/kagerod/kagerod.json's lat0/lon0); the lines simplified to 0.25-0.3 m.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, RB = A.RB, LK = A.rbLook && A.rbLook.kagerod;
  if (!LK || typeof LK.extra !== 'function') return;
  A.sync.push(() => { LK.onPad = LK.padKeep = null; });   // (lay sets both in each build; the last ones hold that whole world)

  const FENCE = [-217.0,-406.3,-259.1,-428.3,-297.2,-338.4,-327.9,-325.4,-400.2,-197.3,150.2,178.8,374.4,303.1,418.9,268.8,481.0,264.4,511.8,223.7,493.6,209.2,413.4,165.6,397.7,123.0,410.1,62.3,402.4,33.1,387.1,20.1,376.7,-15.2,296.4,-38.6,288.2,-131.6,282.7,-146.5,182.6,-196.9,134.7,-224.5,124.5,-220.3,112.6,-226.2,109.1,-239.2,-18.8,-315.5,-23.7,-312.2,-29.9,-315.2,-37.1,-326.2,-179.4,-410.9,-185.4,-401.2,-199.1,-410.9,-217.0,-406.3];   // w401177299: x, z, ... (closed)
  const GATES = [452.0,266.5,-97, 118.3,-223.3,-61, -21.0,-313.9,56, -205.0,-409.3,-99];   // x, z, the road's heading (deg) at the gate
  const WAYS = [   // [surface (0 gravel, 1 asphalt), half width, x, z, ...]
    [0,1.3,1535.0,417.4,959.4,156.9,867.3,116.6,684.7,21.0,587.8,-23.6,219.1,-182.7,164.7,-210.2,-88.6,-361.8,-183.6,-418.0],   // w372398986
    [0,1.3,-236.3,594.3,-198.5,591.8,-179.7,591.1,-158.3,585.4,-121.8,570.7,-93.3,561.0,-83.0,554.0,-68.9,531.9,-58.5,520.6,-51.6,516.7,-43.3,514.1,-30.2,513.4,-14.7,511.1,21.3,497.7,71.1,481.7,110.7,471.6,129.0,464.6,139.9,459.8,158.8,444.2,174.3,426.4,204.3,378.4,245.7,297.5],   // w401124888
    [0,1.75,-239.4,-327.3,-254.7,-323.7,-264.3,-322.6,-298.6,-322.2,-298.4,-304.4,-268.8,-305.2,-264.6,-304.0,-259.9,-301.0,-255.3,-291.2],   // w401177306
    [0,1.75,-227.1,-279.4,-225.6,-316.4,-224.0,-331.8,-221.6,-345.7,-205.8,-396.8,-204.6,-402.5,-205.0,-409.3,-206.5,-416.7,-209.5,-424.2,-213.2,-429.5,-219.3,-435.4],   // w401177309
    [0,1.75,-107.7,-36.6,-70.2,-8.8,-28.0,21.6,22.3,60.1,35.6,69.2,90.8,90.4,117.9,103.6,129.0,107.3,159.8,115.6,179.4,122.8,210.5,129.5,230.6,138.2,243.2,144.2,250.0,145.5,258.2,143.8,271.8,139.1],   // w401177313
    [0,1.75,-264.3,-322.6,-266.1,-325.2,-266.8,-328.4,-265.8,-333.9,-233.5,-405.6,-233.6,-408.3,-235.0,-411.1,-237.0,-412.8,-239.8,-413.8,-242.3,-413.8,-245.3,-413.1,-247.3,-411.3,-281.3,-333.4,-282.3,-328.9,-282.3,-322.4],   // w401177314
    [1,1.75,-225.0,-246.3,-225.1,-257.6],   // w401177315
    [0,1.75,356.4,150.3,411.2,183.1],   // w401177316
    [0,1.75,108.8,-206.4,-8.8,-279.3],   // w401177317
    [0,1.75,-266.1,-368.0,-221.6,-345.7,-231.7,-339.6,-234.3,-337.0,-236.4,-333.8,-239.4,-327.3,-242.0,-309.8,-245.2,-302.2,-255.3,-291.2,-259.0,-284.5,-268.8,-256.9,-284.6,-228.1,-285.9,-222.7,-284.9,-216.4,-283.2,-210.4,-281.1,-205.8,-277.2,-201.5,-241.7,-179.9],   // w401177320
    [0,1.3,452.0,558.1,459.8,551.3,464.8,544.3,476.9,513.7,477.2,504.2,472.3,479.0,465.3,379.1,448.7,239.4,442.0,237.6,438.5,235.2,423.3,213.3,415.9,200.5,411.4,191.6,410.7,188.0,411.2,183.1,454.9,204.4,457.4,207.0,458.6,210.5,458.4,215.0,449.5,235.1,448.7,239.4],   // w401177321
    [0,1.75,95.2,-143.8,101.2,-139.3,103.2,-135.0,103.7,-129.5,103.4,-124.1,101.5,-120.4,97.0,-116.4,91.7,-114.3,85.8,-114.3,79.1,-116.4,72.2,-121.3,19.3,-167.4,-118.6,-255.6,-139.0,-266.1,-195.0,-290.7,-198.8,-293.5,-202.0,-296.8,-204.3,-301.7,-205.3,-307.7,-204.5,-313.0,-202.5,-318.1,-198.5,-324.4],   // w401177322
    [0,1.75,-380.5,-567.9,-355.6,-566.9,-346.9,-566.0,-336.3,-562.5,-314.2,-553.2,-154.5,-474.1,2.0,-394.6,4.7,-392.0,5.0,-389.0,0.9,-380.4,-6.6,-366.4,-11.6,-351.7,-25.5,-324.0,-25.7,-320.6,-9.3,-296.7,-7.5,-291.7,-6.6,-286.5,-7.0,-283.3,-8.8,-279.3,-22.4,-258.6,115.3,-176.3,118.9,-172.5,120.9,-169.4,122.3,-164.5,122.9,-160.3,122.6,-156.7,118.9,-149.0,115.3,-143.2,111.9,-139.8,103.2,-135.0],   // w401177326
    [0,1.75,97.9,-186.8,124.5,-234.3],   // w401177327
    [0,1.75,33.6,6.1,46.7,-15.7,51.1,-19.3,65.4,-28.2],   // w401177328
    [0,1.75,224.6,85.5,226.9,62.7,225.7,60.0,205.6,37.7],   // w401177329
    [0,1.75,158.3,27.3,198.7,-55.3,202.3,-58.8,214.0,-65.4],   // w401177330
    [0,1.75,372.8,102.7,352.9,117.7,347.4,125.0,331.0,150.9,309.9,183.0,304.4,187.8,295.5,196.6],   // w401177332
    [0,1.3,-9.3,-296.7,-24.0,-301.8,-50.5,-314.8,-105.6,-348.5,-110.7,-349.7,-115.3,-349.4,-132.3,-343.4],   // w401177333
    [0,1.75,176.7,-10.3,166.4,-7.0,156.0,-5.6,147.0,-6.8,139.0,-10.7,123.1,-23.2],   // w401177334
    [0,1.75,210.8,33.5,221.0,36.6,234.9,51.5,242.1,55.8,253.8,59.5,273.2,61.9,284.5,61.0,361.6,42.6],   // w401177335
    [0,1.3,169.8,-116.8,167.2,-111.6,163.1,-108.6,159.0,-107.6,154.4,-107.6,149.9,-108.9,146.2,-112.8,122.3,-164.5],   // w401177336
    [0,1.75,270.3,120.5,282.2,127.0,284.8,127.6,287.9,127.5,291.0,125.8,294.9,120.0,297.2,111.8,297.2,102.7],   // w401177337
    [0,1.75,141.0,17.8,123.1,-23.2,85.2,-82.8,76.9,-90.7,68.5,-96.8,62.6,-98.0,56.8,-97.8,43.7,-94.8],   // w401177338
    [0,1.75,195.4,269.2,221.2,221.2]   // w603741628
  ];
  const PADDOCK = [-204.6,-402.4,-213.7,-405.0,-233.3,-351.5,-237.1,-341.2,-231.7,-339.6,-223.1,-337.1,-218.2,-335.6,-198.5,-324.4,-192.8,-321.0,-185.8,-320.9,-178.6,-318.9,-66.7,-247.2,-25.9,-209.5,83.7,-140.2,91.6,-138.3,95.2,-143.8,102.1,-154.4,27.1,-203.2,24.5,-199.2,-18.3,-227.6,-23.3,-228.9,-19.7,-234.2,-27.4,-238.7,-17.0,-255.4,-14.6,-259.2,-14.9,-262.1,-14.6,-264.7,-13.3,-267.5,-15.6,-269.0,-132.4,-343.4,-199.0,-386.5,-186.4,-399.1,-198.8,-406.2,-204.8,-406.2];   // w401177325 (closed)
  const LOWER = [-221.5,-208.7,-241.6,-179.9,-243.5,-177.2,-194.2,-145.8,-183.1,-140.1,-180.3,-144.1,-29.7,-44.2,-27.9,-47.2,17.4,-16.4,25.3,-26.7,20.1,-31.2,31.5,-44.7,28.3,-47.4,32.9,-52.5,40.1,-45.8,36.6,-56.5,32.8,-72.6,20.0,-80.7,19.7,-92.2,17.9,-101.1,13.7,-111.3,7.5,-119.5,-0.7,-127.3,-13.2,-133.8,-21.9,-137.5,-56.6,-149.1,-57.1,-152.3,-127.1,-178.8,-134.9,-199.9,-141.9,-206.3,-163.2,-225.9,-174.0,-232.2,-179.3,-224.4,-197.9,-236.7,-194.5,-241.7,-216.5,-246.8,-222.0,-246.8,-226.0,-246.2,-229.5,-243.9,-233.4,-246.5,-243.4,-232.6,-222.9,-217.5];   // w401177291 (closed)
  const PADS = [PADDOCK, LOWER].map((P, k) => { const X = P.filter((v, q) => !(q & 1)), Z = P.filter((v, q) => q & 1); return { P, low: k > 0, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) }; });
  // how far inside a paddock's outline a point lies (m; below 0: outside)
  const inOne = (D, x, z) => {
    if (x < D.x0 - 3 || x > D.x1 + 3 || z < D.z0 - 3 || z > D.z1 + 3) return -99;
    let d = 1e9, c = false; const P = D.P, n = P.length;
    for (let q = 0, p = n - 2; q < n; p = q, q += 2) { const ax = P[p], az = P[p + 1], bx = P[q], bz = P[q + 1]; d = Math.min(d, segD(x, z, ax, az, bx, bz)); if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) c = !c; }
    return c ? d : -d;
  };
  const inPad = (x, z) => Math.max(...PADS.map(D => inOne(D, x, z)));
  const padSpots = (f) => { for (const D of PADS) for (let x = D.x0; x < D.x1; x += 7) for (let z = D.z0; z < D.z1; z += 7) if (inOne(D, x, z) > (D.low ? 1 : -2)) f(x, z, D); };
  const GALV = [0.66, 0.68, 0.7], WIRE = [0.5, 0.51, 0.52], WC = [[0.74, 0.79, 0.82], [0.92, 0.92, 0.94]];
  const hash = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)); return Math.hypot(x - ax - t * dx, z - az - t * dz); };
  const onWay = (x, z, m) => WAYS.some(W => { for (let q = 2; q + 3 < W.length; q += 2) if (segD(x, z, W[q], W[q + 1], W[q + 2], W[q + 3]) < W[1] + m) return true; return false; });
  const CONC = [0.6, 0.6, 0.58], CONC_T = [0.68, 0.68, 0.65], DARK = [0.05, 0.05, 0.06];
  // a square beam from a to b (a wire, a gate's rail): its four sides
  function beam(g, a, b, r, col) {
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, ux = -dz / L * r, uz = dx / L * r, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const P = (p, s, t) => [p[0] + ux * s, p[1] + r * t, p[2] + uz * s];
    for (const [s0, t0, s1, t1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.quadO(P(a, s0, t0), P(a, s1, t1), P(b, s1, t1), P(b, s0, t0), col, mid);
  }

  // what a road stops at: the pit complex (the apron and the garages), the stands, the circuit's buildings
  function blocks() {
    const T = A.T, def = T.def, L = T.len, zones = [], b6 = (def.sk || {}).bld || [], bld = [];
    if (LK.pitBox) zones.push([LK.pitBox[0] - 22, LK.pitBox[1] + 22, LK.pitBox[2], 29]);
    for (const [a, b, sd, rows] of def.stands || []) zones.push([a - 3, b + 3, sd, rows * 0.95 + 6]);
    for (let k = 0; k + 5 < b6.length; k += 6) { const h = b6[k + 4] * Math.PI / 180; bld.push([b6[k], b6[k + 1], b6[k + 2] / 2 + 0.6, b6[k + 3] / 2 + 0.6, Math.cos(h), Math.sin(h)]); }
    return (x, z) => {
      for (const b of bld) { const dx = x - b[0], dz = z - b[1]; if (Math.abs(dx * b[4] + dz * b[5]) < b[2] && Math.abs(dz * b[4] - dx * b[5]) < b[3]) return true; }
      const q = A.nrNear(x, z); if (q.i < 0) return false;
      const s = ((q.i * T.ds - T.startS) % L + L) % L;
      return zones.some(([a, b, sd, dep]) => (q.lat < 0 ? -1 : 1) === sd && q.dd < dep && ((s >= a && s <= b) || (s - L >= a && s - L <= b)));
    };
  }
  // the points of a way, every 2.5 m
  const along = (W) => {
    const pts = [];
    for (let q = 2; q + 3 < W.length; q += 2) {
      const ax = W[q], az = W[q + 1], bx = W[q + 2], bz = W[q + 3], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5));
      for (let t = q > 2 ? 1 : 0; t <= m; t++) pts.push(ax + (bx - ax) * t / m, az + (bz - az) * t / m);
    }
    return pts;
  };
  // the service road under the circuit (OSM w401177319, tunnel=yes, layer -1): its two ramps, out of the ways that meet it (w401177315,
  // w401177309), to the barrier. In OSM the northern end lies ~12 m from the track's middle; here that is still the run-off, so the mouth
  // stands at the barrier (the same line, 14 m further out). Both lie in a cutting (Lantmäteriet's laser scan, tools/kagerod/lidar.png: its
  // floor 2.6 m under the land beside it at the southern mouth, 3.2 m at the northern, 12 to 18 m wide with its banks): dug here into the
  // drawn ground outside the barriers only (dig); at the northern one 2.4 m, or the ramp would be steeper than 1 : 4 (the run-off lies level there)
  const TUN = [[-225.0, -246.3, -225.1, -256.0, 2.6], [-225.6, -315.0, -226.5, -293.0, 2.4]], RHW = 1.75, TOE = 2.0;   // x, z of the ramp's top and of its mouth, the mouth's depth; half the road's width, half the floor's
  // a cutting's line: at(d, e) the point d m down the ramp, e m to its side; floor(d) its floor's height; half(d) half its width at the top
  function cutting([ax, az, bx, bz, dep]) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, G = A.nrGround, at = (d, e) => [ax + ux * d - uz * e, az + uz * d + ux * e];
    const y0 = G(ax, az), y1 = G(bx, bz) - dep, floor = (d) => Math.min(y0 + (y1 - y0) * d / L, G(...at(d, 0)));
    const half = (d, sd) => { const h = Math.max(0, G(...at(d, sd * 5)) - floor(d)); return TOE + Math.min(0.3 + h * 1.6, 0.6 + (L - d)); };   // (banks of 1 : 1.6, narrowing between the wing walls to the mouth)
    return { L, ux, uz, at, floor, half, rot: Math.atan2(uz, ux) };
  }
  const inCut = (x, z, m) => TUN.some(([ax, az, bx, bz]) => segD(x, z, ax, az, bx, bz) < m);
  // the cuttings dug into the ground's own mesh: its triangles clipped along their edge, the floor and the banks laid in, in the mesh's own
  // colours and picture (no draw call more). Only what is drawn: nrGround, the road, the barriers and the run-offs stay
  LK.dig = function (out) {
    const cuts = TUN.map(cutting), ms = []; let n = 0; if (out.ground) out.ground.traverse(m => { if (m.isMesh && m.geometry.index) ms.push(m); });
    const own0 = ms.length, gm = own0 && ms[0].material; if (gm) out.root.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.material === gm && m.geometry.index && !ms.includes(m)) ms.push(m); });   // (and the verge along the barrier, which lies over it)
    const lerpV = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
    for (const C of cuts) {
      const ST = Math.round(C.L / 2), D = Array.from({ length: ST + 1 }, (_, k) => C.L * k / ST), edge = D.map(d => [C.at(d, -C.half(d, -1)), C.at(d, C.half(d, 1))]);
      const quads = D.slice(1).map((_, k) => { const q = [edge[k][0], edge[k][1], edge[k + 1][1], edge[k + 1][0]]; let ar = 0; q.forEach((p, i) => { const r = q[(i + 1) % 4]; ar += p[0] * r[1] - r[0] * p[1]; }); return ar < 0 ? q.reverse() : q; });
      const all = edge.flat(), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), z0 = Math.min(...all.map(p => p[1])), z1 = Math.max(...all.map(p => p[1]));
      const old = [];   // (the ground's triangles under it: the banks take their colours from them)
      const parts = [];
      for (const [mi, m] of ms.entries()) {
        const g = m.geometry, names = Object.keys(g.attributes), W = names.map(q => g.attributes[q].itemSize), I = g.index.array, P = g.attributes.position, keep = [], add = [];
        const vec = (i) => { const v = []; for (const q of names) { const t = g.attributes[q]; for (let k = 0; k < t.itemSize; k++) v.push(t.array[i * t.itemSize + k]); } return v; }, ip = names.slice(0, names.indexOf('position')).reduce((t, q, k) => t + W[k], 0);
        for (let k = 0; k < I.length; k += 3) {
          const X = [0, 1, 2].map(q => P.getX(I[k + q])), Z = [0, 1, 2].map(q => P.getZ(I[k + q]));
          if (Math.max(...X) < x0 || Math.min(...X) > x1 || Math.max(...Z) < z0 || Math.min(...Z) > z1) { keep.push(I[k], I[k + 1], I[k + 2]); continue; }
          const tri = [0, 1, 2].map(q => vec(I[k + q])); if (mi < own0) old.push({ tri, ip }); let polys = [tri], hit = false;
          for (const q of quads) {
            const next = [];
            for (const poly of polys) {
              let rest = poly; const outs = [];
              for (let e = 0; e < 4 && rest.length > 2; e++) {
                const a = q[e], b = q[(e + 1) % 4], side = (v) => (b[0] - a[0]) * (v[ip + 2] - a[1]) - (b[1] - a[1]) * (v[ip] - a[0]), inn = [], ou = [];
                rest.forEach((p, i) => { const r = rest[(i + 1) % rest.length], s0 = side(p), s1 = side(r); (s0 >= 0 ? inn : ou).push(p); if ((s0 >= 0) !== (s1 >= 0)) { const c = lerpV(p, r, s0 / (s0 - s1)); inn.push(c); ou.push(c); } });
                if (ou.length > 2) outs.push(ou); rest = inn;
              }
              if (rest.length > 2) { hit = true; next.push(...outs); } else next.push(poly);
            }
            polys = next;
          }
          if (hit) add.push(...polys); else keep.push(I[k], I[k + 1], I[k + 2]);
        }
        parts.push({ g, names, W, ip, keep, add, own: mi < own0 });
      }
      const own = parts.reduce((a, b) => (b.own && b.add.length > (a ? a.add.length : 0) ? b : a), null); if (!own) continue;
      const sample = (x, z) => {   // (the old ground at a point, all of its attributes)
        let best = null, bw = -1e9;
        for (const { tri: [a, b, c], ip: i } of old) { const d = (b[i + 2] - c[i + 2]) * (a[i] - c[i]) + (c[i] - b[i]) * (a[i + 2] - c[i + 2]); if (!d) continue;
          const u = ((b[i + 2] - c[i + 2]) * (x - c[i]) + (c[i] - b[i]) * (z - c[i + 2])) / d, v = ((c[i + 2] - a[i + 2]) * (x - c[i]) + (a[i] - c[i]) * (z - c[i + 2])) / d, w = Math.min(u, v, 1 - u - v); if (w > bw) { bw = w; best = a.map((q, k) => q * u + b[k] * v + c[k] * (1 - u - v)); } }
        return best; };
      const { names, W, ip } = own, inr = names.slice(0, names.indexOf('normal')).reduce((t, q, k) => t + W[k], 0), ROW = [], F = [];
      D.forEach((d, k) => { const y = C.floor(d), r = [];
        for (const [e, h, sd] of [[-C.half(d, -1) - 0.08, null, -1], [-TOE, y, -1], [TOE, y, 1], [C.half(d, 1) + 0.08, null, 1]]) {
          const [x, z] = C.at(k ? d : -0.12, e), v = sample(x, z); if (h !== null && k) v[ip + 1] = Math.min(h, v[ip + 1]); else v[ip + 1] += 0.01;   // (it starts on the ground as drawn, a hand's breadth over it: no gap)
         
          const w = Math.abs(C.half(d, sd) - TOE), t = h === null ? 0.5 : 0.35, sl = w > 0.3 ? t / 1.6 : 0, gn = h === null ? 1 / Math.max(0.2, v[inr + 1]) : 0, nx = C.uz * sd * sl + v[inr] * gn, nz = -C.ux * sd * sl + v[inr + 2] * gn, l = Math.hypot(nx, 1, nz);   // (its top edge lit half as the ground it runs out into)
          v[inr] = nx / l; v[inr + 1] = 1 / l; v[inr + 2] = nz / l; r.push(v); }
        ROW.push(r); });
      for (let k = 0; k < ST; k++) for (let j = 0; j < 3; j++) F.push([ROW[k][j], ROW[k][j + 1], ROW[k + 1][j + 1]], [ROW[k][j], ROW[k + 1][j + 1], ROW[k + 1][j]]);
      for (const f of F) own.add.push(f);
      for (const { g, names: N, W: w, ip: i, keep, add } of parts) {
        if (!add.length) continue; const base = g.attributes.position.count, V = [], ids = new Map(), J = keep.slice(), id = (v) => { if (!ids.has(v)) { ids.set(v, base + V.length); V.push(v); } return ids.get(v); };
        for (const p of add) for (let k = 1; k + 1 < p.length; k++) { const [a, b, c] = [p[0], p[k], p[k + 1]], up = (b[i + 2] - a[i + 2]) * (c[i] - a[i]) - (b[i] - a[i]) * (c[i + 2] - a[i + 2]); if (Math.abs(up) < 1e-5) continue; J.push(id(a), id(up > 0 ? b : c), id(up > 0 ? c : b)); }
        let o = 0; N.forEach((q, k) => { const t = g.attributes[q], arr = new t.array.constructor((base + V.length) * w[k]); arr.set(t.array.subarray(0, base * w[k])); V.forEach((v, j) => { for (let e = 0; e < w[k]; e++) arr[(base + j) * w[k] + e] = v[o + e]; }); const nt = new THREE.BufferAttribute(arr, w[k], t.normalized); if (t.noSeason) nt.noSeason = true; g.setAttribute(q, nt); o += w[k]; });
        g.setIndex(J); g.computeBoundingBox(); g.computeBoundingSphere(); n += V.length;
      }
    }
    if (out.stats) out.stats.kgDig = n;
  };
  const built = LK.build;
  LK.build = function (b) {
    if (built) built(b);
    const stop = blocks();
    for (const [ax, az, bx, bz] of TUN) for (let t = 0; t <= 1; t += 0.25) { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; b.exclPush(x, z, 6.5); b.CR.avoid(x, z, 6); }
    for (const W of WAYS) { const p = along(W); for (let k = 0; k < p.length; k += 2) { const x = p[k], z = p[k + 1], n = A.nrNear(x, z); if (n.i < 0 || n.dd < 2.9 || n.dd > 60 || stop(x, z)) continue; b.exclPush(x, z, W[1] + 1.5); b.CR.avoid(x, z, W[1] + 0.8); } }
    padSpots((x, z, D) => { const n = A.nrNear(x, z); if (!D.low && n.i >= 0 && n.dd < 60) { b.exclPush(x, z, 5.5); b.CR.avoid(x, z, 5); } });
  };

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {};
    // the animals of js/world-zivali.js keep off the paddocks, the service roads, the pit lane and the garages (flat on the ground: its cells do not show them)
    const stop = blocks(), inPits = (x, z, r) => { const T = A.T, n = A.nrNear(x, z); if (n.i < 0) return false; const p = T.pitAt(n.i * T.ds); return stop(x, z) || (!!p && Math.sign(p.o) === Math.sign(n.lat) && Math.abs(n.lat) < Math.abs(p.o) + 5 + r); };
    const way = []; for (const W of WAYS) { const p = along(W); for (let k = 0; k < p.length; k += 2) way.push(p[k], p[k + 1], W[1]); }
    for (const [ax, az, bx, bz] of TUN) for (let t = 0; t <= 1; t += 0.125) way.push(ax + (bx - ax) * t, az + (bz - az) * t, 6.5);
    o.out.lifeAvoid = (x, z, r) => { if (inPad(x, z) > -r - 1 || inPits(x, z, r)) return true; for (let k = 0; k < way.length; k += 3) { const d = r + way[k + 2]; if ((way[k] - x) ** 2 + (way[k + 1] - z) ** 2 < d * d) return true; } return false; };
    st.roadside = mine; return st; };

  function lay(o) {
    const { root, scen, exclPush, CR, tex } = o, { box, nrGround, nrNear } = A;
    const st = { ways: 0, wayM: 0, posts: 0, gates: 0, meshes: 0 };
    const past = (x, z, m) => { const n = nrNear(x, z); return n.i < 0 || n.dd >= m; };
    const later = [], keep = (x, z, r) => later.push(x, z, r), stop = blocks();
    const rv = (A.T.def.sk || {}).river || [], bank = (x, z) => { let d = 99; for (let k = 0; k + 3 < rv.length; k += 2) d = Math.min(d, segD(x, z, rv[k], rv[k + 1], rv[k + 2], rv[k + 3])); return ease(d - 5.1, 0.9); };   // (0 on the banks of the Vege å, 1 off them)
    const TILE = 240, tiles = [new Map(), new Map()];
    const rbAt = (s, x, z) => { const key = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let rb = tiles[s].get(key); if (!rb) tiles[s].set(key, rb = new RB(true, true)); return rb; };

    // the roads: rows of points across, every 2.5 m along, on the ground, see-through at the edges, so the gravel runs out into the grass.
    // A service road: two paler wheel lines on it; a track: two wheel ruts and the grass between them; the asphalt one: a firm edge.
    // They run up to the barriers (there the strips of def.stranske take over: the first BAR m fade in over them); a free end (one that
    // meets no other road drawn here, the edge of the data) fades out over FADE m, one at a building over 3 m: none ends with a hard edge
    const FADE = 20, BAR = 8;
    const SEC = [   // [across (m from the edge when below 0, else from the middle), shade, alpha]
      [[0.45, 0.72, 0], [-0.2, 0.78, 0.7], [1.05, 1.1, 1], [0.62, 1.08, 1], [0, 0.74, 0.46]],   // a gravel service road: two pale wheel lines, loose and grown in between them and along its edges
      [[0.3, 0.8, 0], [-0.1, 0.84, 0.72], [0.95, 1.06, 1], [0.5, 1.02, 0.95], [0.28, 0.8, 0.22], [0, 0.8, 0.1]],   // a track
      [[0.12, 0.9, 0], [-0.05, 0.94, 1], [0.8, 0.98, 1], [0, 1.03, 1]]];   // asphalt
    const across = (k, hw) => { const H = SEC[k].map(([d, f, a], j) => [j < 2 ? hw + d : d, f, a]); return H.map(([d, f, a]) => [-d, f, a]).concat(H.slice(0, -1).reverse()); };
    const joined = (W, x, z) => { for (const V of WAYS) if (V !== W) for (let q = 2; q + 3 < V.length; q += 2) if (segD(x, z, V[q], V[q + 1], V[q + 2], V[q + 3]) < 1.5) return true; return false; };
    const patch = (x, z) => {   // (soft patches ~9 m across, 0 … 1)
      const u = x / 9, v = z / 9, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
      const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
    };
    const ease = (d, F) => { const t = Math.max(0, Math.min(1, d / F)); return t * t * (3 - 2 * t); };
    for (const W of WAYS) {
      const s = W[0], col = WC[s], hw = W[1], U = s ? 3 : 6, pts = along(W), S = [0], X = across(s ? 2 : hw < 1.5 ? 1 : 0, hw), nX = X.length;
      const n = pts.length / 2, why = new Uint8Array(n), al = new Float64Array(n);   // why it is cut there: 1 the barrier, 2 a building, 3 the paddock's asphalt
      for (let k = 0; k < n; k++) {
        const x = pts[2 * k], z = pts[2 * k + 1]; if (k) S.push(S[k - 1] + Math.hypot(x - pts[2 * k - 2], z - pts[2 * k - 1]));
        why[k] = !past(x, z, hw + 0.4) ? 1 : stop(x, z) || inCut(x, z, 1.2) ? 2 : inPad(x, z) > 3 ? 3 : 0;
      }
      // the alpha along: from the nearest cut or free end, one pass forwards, one back
      const run = (k0, k1, dk, end) => { let c = end ? -1e9 : S[k0], F = FADE; for (let k = k0; k !== k1; k += dk) { if (why[k]) { c = S[k]; F = why[k] === 1 ? BAR : 3; } const a = ease(Math.abs(S[k] - c), F); al[k] = dk > 0 ? a : Math.min(al[k], a); } };
      run(0, n, 1, joined(W, W[2], W[3])); run(n - 1, -1, -1, joined(W, W[W.length - 2], W[W.length - 1]));
      let prev = null, pi = -1, prb = null;
      for (let k = 0; k < n; k++) {
        const x = pts[2 * k], z = pts[2 * k + 1]; if (why[k]) { prev = null; continue; }
        const k0 = Math.max(0, k - 1), k1 = Math.min(n - 1, k + 1), dx = pts[2 * k1] - pts[2 * k0], dz = pts[2 * k1 + 1] - pts[2 * k0 + 1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
        const wob = s ? 0 : 0.35 * (patch(x + 300, z * 1.7) - 0.5), f = 0.94 + 0.12 * patch(x, z);   // (a gravel road's edge is not a ruled line)
        const row = [], cols = [], uvs = [];
        X.forEach(([e0, sh, a], j) => {
          const e = j < 2 ? e0 - wob : j > nX - 3 ? e0 + wob : e0, px = x + nx * e, pz = z + nz * e;
          row.push([px, nrGround(px, pz) + 0.09 + 0.01 * s, pz]); cols.push([col[0] * f * sh, col[1] * f * sh, col[2] * f * sh, a * al[k] * bank(px, pz)]); uvs.push([e / U, S[k] / U]);
        });
        const rb = rbAt(s, x, z);
        if (prev && rb !== prb) pi = rb.row(prev[0], prev[1], prev[2]);
        const r = rb.row(row, cols, uvs);
        if (prev) { rb.link(pi, r, 0, nX - 1); st.wayM += S[k] - S[k - 1]; } else st.ways++;
        prev = [row, cols, uvs]; pi = r; prb = rb; keep(x, z, hw + 1);
        if (k % 2 === 0 && !past(x, z, 45)) CR.avoid(x, z, hw + 0.4);
      }
    }

    // the paddocks: the outline cut into 4 m squares that lie on the terrain mesh's own triangles (so nothing sinks on the bank below the
    // road), 1 m ones where the lower one meets the barriers and the pits; its edge runs out over 0.3 to 1.5 m, ragged, where the grass grows in over it (raggedEdge), the upper one's brown with earth; the asphalt in larger lighter and
    // darker fields, paler and greyer than the race track's; in winter snow lies in patches on it (cleared where it is driven)
    const T = A.T, winter = !!LK.winter, pb = LK.pitBox || [0, 0, 1];
    const pcol = (x, z) => { const f = 1.12 + 0.2 * (patch(x * 0.45, z * 0.45) - 0.5) + 0.06 * (patch(x * 0.8 + 90, z * 0.8) - 0.5); return [f * 0.97, f * 0.96, f * 0.93]; };
    const up = (x, z) => [x, nrGround(x, z) + 0.085, z];
    const free = (x, z) => {   // (the lower paddock: 0 inside the barriers, on the pit lane, under the apron and the garages, 1 clear of them)
      const n = nrNear(x, z); if (n.i < 0) return 1;
      let m = ease(n.dd - 0.25, 0.7); if (n.lat < 0 || !m) return m;
      const s = n.i * T.ds, p = T.pitAt(s); let q = ((s - T.startS) % T.len + T.len) % T.len; if (q > T.len / 2) q -= T.len;
      if (p) m *= ease(n.lat - p.o - 3.45, 0.4);
      if (q > pb[0] - 20 && q < pb[1] + 20) m *= ease(n.dd - (q > pb[0] && q < pb[1] ? 26.8 : 17.5), 0.4);   // (the apron 18 m deep, the garages 9 m: js/world-rbring.js)
      return m;
    };
    const cut = (poly, a, c, sg) => { const o2 = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = sg * (p[a] - c), dq = sg * (q[a] - c); if (dp >= 0) o2.push(p); if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq); o2.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o2; };
    const gx0 = A.NR ? A.NR.x0 : 0, gz0 = A.NR ? A.NR.z0 : 0;
    // the asphalt between the lower paddock's outline (OSM) and the pit lane, from the end of the apron on: the user's choice (23 Dec 2026),
    // not in the data (a 2.5-3 m strip of grass by the outline). Quads from the lane's edge to 0.4 m inside the outline, at least 1 m
    // (in winter just to it, without the outline's soft edge: the thin snow lets two layers show through each other);
    // only drawn: the outline that the teams, the crowds and the trees go by stays
    const laneAt = (s) => { const p = T.pitAt(s); return p && p.t > 0.999 ? p.o + 3.5 : 0; };
    const toLane = (x, z) => { const n = nrNear(x, z), e = n.i >= 0 && n.lat > 0 ? laneAt(n.i * T.ds) : 0; return e ? e + 9 - n.lat : -99; };   // (over 5 within 4 m of the lane: no snow lies along the old edge there)
    const soft = (x, z) => !(winter && toLane(x, z) > 5 && nrNear(x, z).i * T.ds > pb[1] + 21);
    const apronStrip = (D) => {
      const at = (i, o) => [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o], Q = [];
      for (let i = Math.floor((pb[1] + 20) / T.ds); i * T.ds < T.def.pit[2]; i++) {
        const s = T.startS + i * T.ds, p = T.pitAt(s), out = !laneAt(s); if (!p || (out && winter)) break;   // (out: where the lane narrows into the circuit; it runs inside the outline there, and the snow hides the squares' edge)
        const e = p.o + 3.5; let w = 0; const st1 = winter ? 0.02 : 0.2, lap = winter ? 0 : 0.4; while (w < 6 && inOne(D, ...at(i, e + w)) < lap) w += st1;
        if (w >= 6) { if (Q.length) break; continue; }
        Q.push([i, e, Math.max(winter ? 0 : out ? 2 : 1, w)]);   // (2 m there: the metre squares' see-through corners reach that far from a slanting edge)
      }
      const snow = (x, z) => (winter ? 0.35 + 0.65 * ease(patch(x * 0.8 + 50, z * 0.8) - 0.2, 0.45) : 1);
      const row = (rb, [i, e, w]) => { const p = [0, 0.33, 0.67, 1].map(t => at(i, e + w * t)); return rb.row(p.map(q => up(q[0], q[1])), p.map(q => [...pcol(q[0], q[1]), snow(q[0], q[1])]), p.map(q => [q[0] / 4, q[1] / 4])); };
      for (let k = 0; k + 1 < Q.length; k++) { const c = at(Q[k][0], Q[k][1]), rb = rbAt(1, c[0], c[1]), r = row(rb, Q[k]); rb.link(r, row(rb, Q[k + 1]), 0, 3); }
      st.strip = Q.length;
    };
    for (const D of PADS) {
      const P = D.P, C = 4, clear = D.low ? free : () => 1;
      const alp = (x, z) => clear(x, z) * (winter ? 0.35 + 0.65 * ease(patch(x * 0.8 + 50, z * 0.8) - 0.2, 0.45) * ease(Math.max(inOne(D, x, z), D.low ? toLane(x, z) : -99) + 0.5, 5) : 1);
      const all = []; for (let q = 0; q < P.length; q += 2) all.push([P[q], P[q + 1]]);
      const lay1 = (poly, x, z, c) => {   // one square's share of the outline; a whole square split along the mesh's diagonal
        const cell = cut(cut(cut(cut(poly, 0, x, 1), 0, x + c, -1), 1, z, 1), 1, z + c, -1).filter((p, i, a) => { const q = a[(i + 1) % a.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01; }); if (cell.length < 3) return;
        const al = cell.map(p => alp(p[0], p[1])); if (!al.some(a => a > 0.01)) return;
        const rb = rbAt(1, x, z), i0 = rb.row(cell.map(p => up(p[0], p[1])), cell.map((p, i) => [...pcol(p[0], p[1]), al[i]]), cell.map(p => [p[0] / 4, p[1] / 4]));
        let ar = 0; cell.forEach((p, i) => { const q = cell[(i + 1) % cell.length]; ar += p[0] * q[1] - q[0] * p[1]; });
        const w = cell.length === 4 && Math.abs(Math.abs(ar) / 2 - c * c) < 0.01 ? cell.findIndex(p => p[0] < x + 0.01 && p[1] < z + 0.01) : -1;
        const F = w >= 0 ? [[w, (w + 1) % 4, (w + 3) % 4], [(w + 1) % 4, (w + 2) % 4, (w + 3) % 4]] : THREE.ShapeUtils.triangulateShape(cell.map(p => new THREE.Vector2(p[0], p[1])), []);
        for (const f of F) { const [a, b, c] = f.map(q => cell[q]), e = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0; rb.I.push(i0 + f[0], i0 + f[e ? 1 : 2], i0 + f[e ? 2 : 1]); }
        st.pad = (st.pad || 0) + 1;
      };
      for (let x = gx0 + Math.floor((D.x0 - gx0) / C) * C; x < D.x1; x += C) {
        const col = cut(cut(all, 0, x, 1), 0, x + C, -1); if (col.length < 3) continue;
        for (let z = gz0 + Math.floor((D.z0 - gz0) / C) * C; z < D.z1; z += C) {
          let lo = 1, hi = 0; if (D.low) for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) { const v = free(x + a, z + b); lo = Math.min(lo, v); hi = Math.max(hi, v); } else hi = 1;
          if (hi < 0.01) continue;
          if (lo > 0.99) lay1(col, x, z, C); else for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) lay1(col, x + a, z + b, 1);
        }
      }
      const m = all.length, O = all.map((p, i) => {   // (the outline 0.5 m further out, mitred)
        const a = all[(i + m - 1) % m], b = all[(i + 1) % m], n1 = [b[1] - p[1], p[0] - b[0]], n0 = [p[1] - a[1], a[0] - p[0]], l0 = Math.hypot(...n0), l1 = Math.hypot(...n1), nx = n0[0] / l0 + n1[0] / l1, nz = n0[1] / l0 + n1[1] / l1, l = Math.hypot(nx, nz) || 1;
        const s = inOne(D, p[0] + nx / l * 0.1, p[1] + nz / l * 0.1) > 0 ? -0.5 : 0.5; return [p[0] + nx / l * s, p[1] + nz / l * s];
      });
      for (let i = 0; i < m; i++) {
        const a = all[i], b = all[(i + 1) % m], c = O[i], d = O[(i + 1) % m], q = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (D.low ? 2 : 4))), rb = rbAt(1, a[0], a[1]), e = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0; let pr = -1;
        for (let k = 0; k <= q; k++) {
          const t = k / q, I = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], v = (D.low ? 0.7 : 0.6) + (D.low ? 1 : 2.4) * ease(patch(I[0] * 1.9 + 31, I[1] * 1.9) - 0.25, 0.5), E = [I[0] + (c[0] + (d[0] - c[0]) * t - I[0]) * v, I[1] + (c[1] + (d[1] - c[1]) * t - I[1]) * v], u = e ? [E, I] : [I, E], k1 = pcol(I[0], I[1]);
          const r = rb.row(u.map(p => up(p[0], p[1])), u.map(p => [...(p === E && !D.low && !winter ? [0.95, 0.76, 0.46] : k1), p === E || (D.low && !soft(I[0], I[1])) ? 0 : alp(I[0], I[1])]), u.map(p => [p[0] / 4, p[1] / 4]));
          if (pr >= 0) rb.link(pr, r, 0, 1); pr = r;
        }
      }
      if (D.low) apronStrip(D);
    }
    padSpots((x, z, D) => { if (D.low) return; keep(x, z, 5.5); if (!past(x, z, 45)) CR.avoid(x, z, 5); });
    // the lower one is the race day's: the teams stand on it (js/world-kagerod-dan.js), only then it is kept clear of the crowds and the trees
    LK.onPad = (x, z) => inOne(PADS[1], x, z);
    LK.padKeep = () => padSpots((x, z, D) => { if (!D.low) return; exclPush(x, z, 5.5); if (!past(x, z, 45)) CR.avoid(x, z, 5); });

    runoffs(o, patch, ease, st);

    // the underpass's two mouths, down in their cuttings (LK.dig): the ramp, in the tunnel's shade at its foot, the headwall across by the
    // barrier with the opening in it, and a wing wall on each side, its top falling with the bank
    for (const Q of TUN) {
      const C = cutting(Q), { L, ux, uz, at, floor, rot } = C, rb = rbAt(1, Q[0], Q[1]), n = 8, X = [-RHW, 0, RHW]; let pr = -1;
      for (let k = 0; k <= n; k++) {
        const d = L * k / n, f = 1 - 0.7 * ease(d - L + 4, 4), al = ease(d, 3), y = floor(d) + 0.05;
        const row = rb.row(X.map(e => { const [x, z] = at(d, e); return [x, Math.min(y, nrGround(x, z) + 0.12), z]; }), X.map(() => [WC[1][0] * f, WC[1][1] * f, WC[1][2] * f, al]), X.map(e => [e / 3, d / 3]));
        if (pr >= 0) rb.link(pr, row, 0, 2); pr = row;
      }
      const [x, z] = at(L + 0.1, 0), g = scen.get(x, z), y = floor(L), top = nrGround(x, z) + 0.35, W0 = 4.2;   // (the wing walls' length)
      box(g, x, y - 0.3, z, 0.3, top - y + 0.3, 2 * TOE + 1.6, rot, CONC, CONC_T, true);
      box(g, x - ux * 0.17, y, z - uz * 0.17, 0.04, top - y - 0.75, 2 * RHW, rot, DARK, DARK, true);   // (the tunnel behind it)
      for (const sd of [-1, 1]) {
        const p = (d, e, h) => { const [a, b] = at(d, sd * e); return [a, h, b]; }, d0 = L - W0, h0 = floor(d0) + 0.3, b0 = floor(d0) - 0.3, h1 = top - 0.2, b1 = y - 0.3, i = TOE - 0.12, o2 = TOE + 0.16, mid = p(L - W0 / 2, TOE + 0.02, (h0 + b1) / 2);
        g.quadO(p(d0, i, b0), p(L, i, b1), p(L, i, h1), p(d0, i, h0), CONC, mid); g.quadO(p(d0, i, h0), p(L, i, h1), p(L, o2, h1), p(d0, o2, h0), CONC_T, mid);
        g.quadO(p(d0, o2, b0), p(L, o2, b1), p(L, o2, h1), p(d0, o2, h0), CONC, mid); g.quadO(p(d0, i, b0), p(d0, o2, b0), p(d0, o2, h0), p(d0, i, h0), CONC, mid);
      }
      st.mouths = (st.mouths || 0) + 1; for (const t of [0.15, 0.5, 0.85]) keep(...at(L * t, 0), 6.5);
    }

    // the fence: a post every 3 m, three wires to the next; open where a road crosses it
    const F = FENCE, n = F.length / 2;
    let last = null;
    for (let k = 0; k < n; k++) {
      const ax = F[2 * k], az = F[2 * k + 1], bx = F[(2 * k + 2) % F.length], bz = F[(2 * k + 3) % F.length], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(L / 3));
      for (let t = 0; t < m; t++) {
        const x = ax + (bx - ax) * t / m, z = az + (bz - az) * t / m;
        if (onWay(x, z, 0.6) || !past(x, z, 3)) { last = null; continue; }
        const y = nrGround(x, z), g = scen.get(x, z);
        box(g, x, y - 0.3, z, 0.08, 2.1, 0.08, 0, GALV, GALV, true); st.posts++;
        if (last) for (const h of [0.45, 1.0, 1.55]) beam(g, [last[0], last[1] + h, last[2]], [x, y + h, z], 0.012, WIRE);
        last = [x, y, z];
        if (st.posts % 2 === 0) keep(x, z, 1.4);
      }
    }

    // the gates: two tube leaves, open back along the road's edges
    for (let k = 0; k < GATES.length; k += 3) {
      const x = GATES[k], z = GATES[k + 1], h = GATES[k + 2] * Math.PI / 180, ex = Math.cos(h), ez = Math.sin(h), nx = -ez, nz = ex, g = scen.get(x, z), y0 = nrGround(x, z), w = 2.0;
      for (const sd of [-1, 1]) {
        const px = x + nx * sd * (w + 0.25), pz = z + nz * sd * (w + 0.25);
        box(g, px, y0 - 0.3, pz, 0.12, 2.1, 0.12, h, GALV, GALV, true);
        const q = (a, yy) => [px + ex * a * w * 0.98, y0 + yy, pz + ez * a * w * 0.98];
        for (const yy of [0.25, 0.95, 1.6]) beam(g, q(0.03, yy), q(1, yy), 0.025, GALV);
        box(g, px + ex * w * 0.98, y0 + 0.2, pz + ez * w * 0.98, 0.05, 1.45, 0.05, h, GALV, GALV, true);   // (the leaf's far stile)
        CR.avoid(px, pz, 2.5);
      }
      keep(x, z, w + 2); st.gates++;
    }

    for (let k = 0; k < later.length; k += 3) exclPush(later[k], later[k + 1], later[k + 2]);
    tiles.forEach((T, s) => {
      const mat = new THREE.MeshLambertMaterial({ map: s ? tex.asphalt : tex.makadam, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
      raggedEdge(mat, winter, !!s);   // (the gravel's too: the grass comes through it in tufts, not as a smooth fade)
      for (const rb of T.values()) { if (rb.empty) continue; const g = rb.geometry(); if (s) evenLight(g, nrGround); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'roadside-ways'; m.renderOrder = 1; root.add(m); st.meshes++; }
    });
    return st;
  }

  // the asphalt lies on the terrain mesh's triangles, each lit by its own slope: a rolled yard showed them as light and dark wedges. Lit by
  // the ground's slope eased over 24 m instead (only its light: the surface stays)
  function evenLight(g, nrGround) {
    const P = g.attributes.position, N = g.attributes.normal, seen = new Map();
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i), id = Math.round(x) + ',' + Math.round(z); let v = seen.get(id);
      if (!v) { let a = 0, b = 0; for (const d of [4, 8, 12]) { a += (nrGround(x - d, z) - nrGround(x + d, z)) / (2 * d); b += (nrGround(x, z - d) - nrGround(x, z + d)) / (2 * d); } a /= 3; b /= 3; const l = Math.hypot(a, 1, b); seen.set(id, v = [a / l, 1 / l, b / l]); }
      N.setXYZ(i, v[0], v[1], v[2]);
    }
  }

  // the asphalt's see-through edges and, in winter, the thin snow on it: not a smooth fade between the 4 m squares' corners (it read as a
  // smear) but broken up by noise in the world's metres: tufts and earth over the edge, the snow in wind-drawn patches with an edge of
  // their own. Whole asphalt (alpha 1) and none (0) stay as they are
  // PAVED: on the paddocks only (their picture lies in the world's metres: vUv * 4) the asphalt as it is laid: lanes 4.2 m wide along the
  // yard, each a shade of its own, the seams between them dark with bitumen and here and there open, a crosswise seam where a day's work
  // ended, a few newer, darker patches and oil stains. The yard was one even grey. Where they run is an estimate: the map has the outline alone
  const PAVED = '\nif (abs(vUv.x * 4.0 - vKg.x) + abs(vUv.y * 4.0 - vKg.y) < 0.05) { vec2 p = vec2(dot(vKg, vec2(0.837, 0.547)), dot(vKg, vec2(-0.547, 0.837))); p.y += 0.05 * (kgN(vec2(p.x * 0.7, 3.0)) - 0.5);'
    + ' float ln = floor(p.y / 4.2), fy = abs(fract(p.y / 4.2 + 0.5) - 0.5) * 4.2, px = p.x + 60.0 * kgH(vec2(ln, 7.0)), fx = abs(fract(px / 60.0 + 0.5) - 0.5) * 60.0, w = max(KG_FW(p.y), KG_FW(p.x)), k = 0.95 + 0.1 * kgH(vec2(ln, floor(px / 60.0)));'
    + ' float seam = max(1.0 - smoothstep(0.03, 0.05 + w, fy), 0.8 * (1.0 - smoothstep(0.03, 0.05 + w, fx))) * min(1.0, 0.09 / (0.03 + w)) * (0.35 + 0.65 * smoothstep(0.3, 0.6, kgN(p * vec2(0.15, 1.0) + 40.0)));'
    + ' vec2 c = vec2(px / 9.0, p.y / 4.2), ic = floor(c), f = (c - ic) * vec2(9.0, 4.2); float r = kgH(ic + 17.0); vec2 h = vec2(1.0 + 2.6 * kgH(ic + 5.0), 0.7 + 1.1 * kgH(ic + 11.0)), q = h - abs(f - vec2(4.5, 2.1)); float pt = r < 0.07 ? smoothstep(0.0, 0.05 + w, min(q.x, q.y)) : 0.0;'
    + ' float oil = smoothstep(0.8, 0.95, kgN(vKg * 0.9 + 70.0)) * smoothstep(0.45, 0.7, kgN(vKg * 0.09 + 20.0)); diffuseColor.rgb *= k * (1.0 - 0.45 * seam) * (1.0 - 0.2 * pt) * (1.0 - 0.22 * oil); }';
  // KG_FW: the width of a pixel. WebGL 1 has fwidth only by an extension (mat.extensions); without it 1 m, as from afar: no seams or furrows, but the shader compiles
  const NOISE = '\n#if __VERSION__ >= 300 || defined(GL_OES_standard_derivatives)\n#define KG_FW(v) fwidth(v)\n#else\n#define KG_FW(v) 1.0\n#endif\n'
    + ' float kgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float kgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(kgH(i), kgH(i + vec2(1.0, 0.0)), f.x), mix(kgH(i + vec2(0.0, 1.0)), kgH(i + vec2(1.0, 1.0)), f.x), f.y); }';
  function raggedEdge(mat, winter, paved) {
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKg;').replace('#include <project_vertex>', '#include <project_vertex>\nvKg = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vKg; ' + NOISE)
        .replace('#include <color_fragment>', '#include <color_fragment>\nif (diffuseColor.a < 0.999) { vec2 q = ' + (winter ? 'vec2(dot(vKg, vec2(0.8, 0.6)) * 0.16, dot(vKg, vec2(-0.6, 0.8)) * 0.6)' : 'vKg * 1.1') + '; float n = 0.6 * kgN(q) + 0.28 * kgN(q * 2.7 + 9.0) + 0.12 * kgN(q * 7.1 + 3.0); diffuseColor.a = smoothstep(n * 0.7, n * 0.7 + 0.3, diffuseColor.a); }' + (paved ? PAVED : ''));
    };
    mat.customProgramCacheKey = () => (winter ? 'kgrobz3' : 'kgrob3') + (paved ? '' : 'm'); if (paved) mat.extensions = Object.assign({}, mat.extensions, { derivatives: true });
  }

  LK.ragged = raggedEdge;   // (js/world-kagerod.js: the side roads' strips)

  // the run-offs' gravel (Core: T.gravL / gravR, where the cars dig in: the same ground, only drawn anew) in place of the shared builder's
  // one flat sand sheet cut off square: pebbles instead of blotches, lighter and darker fields, a ragged edge where the grass grows in along
  // the barrier, and round, ragged ends (from the kerb out the bed starts later). In winter the shared sand picture: js/world-kagerod.js
  // snows it over
  function gravelTex() {
    const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
    g.fillStyle = '#8f887b'; g.fillRect(0, 0, S, S);
    const C = [[186, 178, 162], [160, 152, 138], [140, 134, 124], [204, 198, 184], [150, 132, 112], [118, 114, 108]];
    for (let k = 0; k < 5200; k++) {
      const x = hash(k, 1) * S, y = hash(k, 2) * S, q = 0.9 + 1.7 * hash(k, 3) * hash(k, 4), a = hash(k, 5) * 3.14, c = C[Math.floor(hash(k, 6) * 6)];
      for (const ox of x < 4 ? [0, S] : x > S - 4 ? [0, -S] : [0]) for (const oy of y < 4 ? [0, S] : y > S - 4 ? [0, -S] : [0]) {
        g.fillStyle = 'rgba(52,48,44,0.55)'; g.beginPath(); g.ellipse(x + ox + 0.5, y + oy + 0.6, q * 1.05, q * 0.8, a, 0, 6.3); g.fill();
        g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.beginPath(); g.ellipse(x + ox, y + oy, q, q * 0.75, a, 0, 6.3); g.fill();
      }
    }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // RAKED: the gravel as it lies in a run-off: levelled along the track with a harrow, pass by pass (2.7 m wide, each a shade of its own), its
  // furrows 34 cm apart; here and there the two ploughed lines of a car that went in at a slant, darker damp gravel turned up in them, and
  // earth and rubber dust by the asphalt. vKr: metres along the track, metres from the asphalt's edge. Only a picture (Core's gravel is the
  // same); that such beds are raked is general knowledge, where the marks lie is an estimate: no open source has them
  const RAKED = '\n{ float nA = kgN(vKg * 0.8), nB = kgN(vKg * 5.0), s = vKr.x, d = vKr.y, dw = d + 0.35 * (kgN(vec2(s * 0.07, 2.0)) - 0.5) + 0.07 * (kgN(vec2(s * 0.9, d * 0.7)) - 0.5), ps = floor(dw / 2.7), w = KG_FW(dw);'
    + ' float fur = sin(dw * 18.48) * (1.0 - smoothstep(0.06, 0.2, w)) * (0.15 + 0.85 * kgN(vec2(s * 0.3, d * 1.1))), pe = abs(fract(dw / 2.7 + 0.5) - 0.5) * 2.7;'
    + ' float k = (0.95 + 0.1 * kgH(vec2(ps, 3.0))) * (1.0 + 0.075 * fur) * (1.0 - 0.07 * (1.0 - smoothstep(0.08, 0.2 + w, pe))) * (0.9 + 0.2 * kgN(vec2(s * 0.06, d * 0.22) + 30.0));'
    + ' float c = floor(s / 46.0), r = kgH(vec2(c, 21.0)), u = s - c * 46.0 - 3.0; float rut = 0.0, berm = 0.0;'
    + ' if (r < 0.62) { float len = 16.0 + 20.0 * kgH(vec2(c, 5.0)), sl = 0.16 + 0.3 * kgH(vec2(c, 9.0)), e = d - u * sl + 0.004 * u * u, a = abs(abs(e) - 0.78), on = smoothstep(0.0, 1.5, u) * (1.0 - smoothstep(len - 4.0, len, u)); rut = on * (1.0 - smoothstep(0.1, 0.2 + w, a)); berm = on * smoothstep(0.14, 0.24, a) * (1.0 - smoothstep(0.3, 0.46 + w, a)); }'
    + ' k = mix(k, 0.66 + 0.1 * nB, rut) * (1.0 + 0.12 * berm); float ed = (1.0 - smoothstep(0.15, 1.5, d + 0.7 * (nA - 0.5)));'
    + ' diffuseColor.rgb *= k * mix(vec3(1.0), vec3(0.76, 0.73, 0.68), ed * 0.75); }';
  // its edge towards the grass and its ends: not a fade between two rows of corners (a straight smear) but broken up by noise, tufts and stones
  // (the two noises RAKED has already: a noise more in every pixel of the bed cost NIZKA a twentieth of its frame)
  const FRAY = ' float n = 0.62 * nA + 0.38 * nB; diffuseColor.a = smoothstep(n * 0.7, n * 0.7 + 0.3, diffuseColor.a); }';
  // In winter the same bed under the few cm of snow of a Skåne winter (SMHI): the harrow's furrows and passes still show as a soft relief, the
  // wind has blown it thin in long patches where the stones come through, the cars' ruts lie dark, and by the asphalt it is grey with dirt.
  // It was a large white area with nothing on it
  // Drawn once into the bed's own picture, which runs along it (its uv: runoffs), not worked out in every pixel: that cost NIZKA up to 7 % of its
  // frame, and even two more reads of a ready picture 4 %; so it costs what plain snow does. snow: the snow's own picture (js/world-kagerod.js
  // kgSnowPic, 8 m), its lumps and grain under it all. 0.8: room for the lighter ridges (put back by the material's colour, kgWinterAfter)
  const PL = 276, PD = 21.6;   // the picture's metres along the track (six places of 46 m for a pair of ruts) and from the asphalt's edge
  let snowed = null;
  LK.snowedBed = (snow) => {
    if (snowed) return snowed;
    const W = 2048, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let x = 0; x < W; x += 64) for (let y = 0; y < H; y += 96) g.drawImage(snow, x, y, 64, 96);
    const img = g.getImageData(0, 0, W, H), px = img.data;
    // value noise, n cells along the picture (seamless), f cells per metre across
    const noise = (n, f, c) => (s, d) => { const x = s * n / PL, y = d * f, i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j), i0 = i % n + 1009 * c, i1 = (i + 1) % n + 1009 * c, a = hash(i0, j), b = hash(i0, j + 1); return (a + (hash(i1, j) - a) * u) * (1 - v) + (b + (hash(i1, j + 1) - b) * u) * v; };
    const slow = noise(19, 0, 1), fine = noise(248, 0.7, 2), len = noise(83, 1.1, 3), shade = noise(17, 0.22, 4), big = noise(221, 0.8, 5), st1 = noise(856, 3.1, 6), st2 = noise(1380, 5, 7), th1 = noise(14, 0.3, 8), th2 = noise(83, 0.9, 9);
    for (let x = 0; x < W; x++) {
      const s = (x + 0.5) / W * PL, sw = 0.35 * (slow(s, 0) - 0.5), c = Math.floor(s / 46), u = s - c * 46 - 3, L = 16 + 20 * hash(c, 5), sl = 0.16 + 0.3 * hash(c, 9), on = c % 3 < 2 ? ss(0, 1.5, u) * (1 - ss(L - 4, L, u)) : 0;
      for (let y = 0; y < H; y++) {
        const d = (y + 0.5) / H * PD, dw = d + sw + 0.07 * (fine(s, d) - 0.5), pass = dw / 2.7, pe = Math.abs(pass + 0.5 - Math.floor(pass + 0.5) - 0.5) * 2.7;
        const fur = Math.sin(dw * 18.48) * (0.15 + 0.85 * len(s, d)), a = Math.abs(Math.abs(d - u * sl + 0.004 * u * u) - 0.78), rut = on * (1 - ss(0.1, 0.23, a)), berm = on * ss(0.14, 0.24, a) * (1 - ss(0.3, 0.49, a));
        const k = (0.95 + 0.1 * hash(Math.floor(pass), 3)) * (1 + 0.075 * fur) * (1 - 0.07 * (1 - ss(0.08, 0.23, pe))) * (0.9 + 0.2 * shade(s, d));
        const ed = 1 - ss(0.15, 1.5, d + 0.7 * (big(s, d) - 0.5)), st = 0.55 * st1(s, d) + 0.45 * st2(s, d), thin = ss(0.5, 0.8, 0.7 * th1(s, d) + 0.3 * th2(s, d));
        const bare = Math.min(0.8, thin * ss(0.42 - 0.12 * fur, 0.72, st) * 0.6 + rut * (0.35 + 0.4 * st) + ed * (0.15 + 0.45 * ss(0.35, 0.7, st))), q = 0.8 * (k + (0.92 - k) * rut) * (1 + 0.12 * berm), i = (y * W + x) * 4;
        px[i] *= q * (1 - 0.44 * bare); px[i + 1] *= q * (1 - 0.47 * bare); px[i + 2] *= q * (1 - 0.51 * bare);
      }
    }
    g.putImageData(img, 0, 0); snowed = new THREE.CanvasTexture(cv); snowed.wrapS = THREE.RepeatWrapping; snowed.flipY = false; return snowed;
  };
  function raked(mat) {
    mat.onBeforeCompile = (sh) => {
      const VAR = '\nvarying vec2 vKr; varying vec2 vKg;';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 kgr;' + VAR).replace('#include <project_vertex>', '#include <project_vertex>\nvKr = kgr; vKg = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + VAR + NOISE).replace('#include <color_fragment>', '#include <color_fragment>' + RAKED.slice(0, -2) + FRAY);
    };
    mat.customProgramCacheKey = () => 'kgrake4'; mat.extensions = Object.assign({}, mat.extensions, { derivatives: true });
  }
  function runoffs({ root, tex, out }, patch, ease, st) {
    const T = A.T, N = T.n || T.px.length, old = root.children.filter(m => m.isMesh && m.material && m.material.map === tex.sand);
    if (!old.length) return;
    for (const m of old) { root.remove(m); m.geometry.dispose(); }
    const winter = !!LK.winter, map = winter ? tex.sand : gravelTex(); if (!winter && out && out.ownTex) out.ownTex.push(map);
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); if (!winter) raked(mat);
    const U = 3.2, CH = 128, TINT = winter ? [0.84, 0.84, 0.84] : [1.08, 1.06, 1.01], w = T.def.halfWidth || T.w;
    for (const side of [-1, 1]) {
      const flag = side > 0 ? T.gravR : T.gravL, bar = side > 0 ? T.br : T.bl, kerb = i => T.curb[i] && (side * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 70), to = new Float64Array(N).fill(1e9);   // (how far along to the bed's nearer end, m)
      for (let p = 0; p < 2; p++) for (let k = 0; k < N * 2; k++) { const i = p ? N - 1 - k % N : k % N, h = p ? (i + 1) % N : (i + N - 1) % N; to[i] = !flag[i] ? 0 : Math.min(to[i], to[h] + T.ds); }
      let rb = null, prev = null, pi = -1, c0 = -1;
      for (let k = 0; k <= N; k++) {
        const i = k % N; if (!flag[i]) { prev = null; continue; }
        const c = Math.floor(i / CH); if (c !== c0 || !rb) { if (rb) put(rb); rb = new RB(true, true); rb.kgr = []; c0 = c; if (prev) { pi = rb.row(prev[0], prev[1], prev[2]); rb.kgr.push(...prev[3]); } }
        const a0 = w + (kerb(i) && kerb((i + 1) % N) && kerb((i + N - 1) % N) ? T.curbW : 0.05), a1 = Math.max(a0 + 0.6, bar[i] - 0.35), D = a1 - a0, row = [], cols = [], uvs = [], al2 = []; let d = 0;
        for (const [f, e, al] of [[0, 0, 1], [0.3, 0, 1], [0.6, 0, 1], [1, -1.5, 1], [1, -0.7, 0.8], [1, 0, 0]]) {
          d = Math.max(d, D * f + (f === 1 ? e - 0.9 * patch(i * T.ds * 3.1 + side * 700, 40) : 0)); const q = side * (a0 + d), x = T.px[i] + T.nx[i] * q, z = T.pz[i] + T.nz[i] * q;
          const s = 0.93 + 0.14 * patch(x * 0.7, z * 0.7) + 0.08 * (patch(x * 2.3 + 60, z * 2.3) - 0.5), end = ease(to[i] - 0.35 * d - 2.6 * patch(x * 4, z * 4), 2.2);
          row.push([x, T.hy[i] + 0.03, z]); cols.push([TINT[0] * s, TINT[1] * s, TINT[2] * s, al * end]); uvs.push([x / U, -z / U]); al2.push([k * T.ds + (side > 0 ? 0 : 4600), a0 - w + d]); if (winter) uvs[uvs.length - 1] = [al2[al2.length - 1][0] / PL, al2[al2.length - 1][1] / PD];   // (from the asphalt's edge, not the kerb's: the furrows run on past a kerb's end)
        }
        if (side < 0) { al2.reverse(); row.reverse(); cols.reverse(); uvs.reverse(); }
        const r = rb.row(row, cols, uvs); if (prev) rb.link(pi, r, 0, 5); const kr = al2.flat(); rb.kgr.push(...kr); prev = [row, cols, uvs, kr]; pi = r;
      }
      if (rb) put(rb);
    }
    function put(rb) { if (rb.empty) return; const g = rb.geometry(); if (winter) g.attributes.color.noSeason = true; else g.setAttribute('kgr', new THREE.Float32BufferAttribute(rb.kgr, 2));   // (winter: grey already. Render.js's season whitened only the points under a threshold of lightness: a few left alone glowed as a pale blue spot in the snow)
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'runoff-gravel'; m.renderOrder = -1; root.add(m); st.runoff = (st.runoff || 0) + 1; }
  }
})();
