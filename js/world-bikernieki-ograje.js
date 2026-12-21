/* =====================================================================================================================================
   WORLD — Biķernieki, Latvija: the fences, the tree rows and the power line round the circuit (popravki realizma), from OpenStreetMap, on
   js/world-bikernieki.js (the builder's hook LK.extra wrapped once more, before the woods and the crowds, which keep clear of what is here).
   Only the look: nothing here is a barrier, the cars never reach it (all of it stands past the game's barriers).
     fences (barrier=fence, mostly chain_link), the runs within 60 m of the circuit: chain link on grey posts, 2 m high (OSM has no heights),
       a post every 3 m. Left out: what stands on or before the game's barriers, by the pit lane and the grandstands, and up to 10 m behind
       the builder's own debris fence (that fence is this one: js/world-realizem13.js's rule);
     tree rows (natural=tree_row) within 166 m: broadleaves (leaf_type=broadleaved on most, assumed on the rest) every 8 m, 11-15 m tall
       (spacing and height assumed: OSM has neither);
     the 330 kV overhead line (power=line, one circuit, 3 phases of twin conductors): lattice towers at OSM's places and with OSM's heights
       where it has them (24.8, 34.2 and 35.2 m), the others 37.8 m (the height of the line's next tagged suspension tower); the arms: two
       low, one high on one side; one earth wire; the shape's other measures assumed. At its southern tower the line goes on as a cable.
   The load: the fence's mesh and the towers with the wires in chunks of their own, culled one by one, without shadows; three-sided posts;
   the tree rows instanced, plain far trees over 50 m from the road.
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-12-21 (tools/bikernieki/ograje.py); metres, origin = the start
   line, x east, z south.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.bikernieki;
  if (!LK || typeof LK.extra !== 'function') return;

  // FENCES, ROWS: lines of x, z; POWER: x, z, height (0: none in OSM), 1 an anchor tower (the wires at its arms, no hanging strings)
  // ---- DATA (tools/bikernieki/ograje.py)
  const FENCES = [
    [-799.4,-509.0,-794.5,-508.6,-784.9,-506.0,-783.8,-503.4,-784.3,-502.1,-784.7,-500.8,-783.3,-497.7,-781.2,-498.5,-770.2,-492.4],
    [-771.8,-512.5,-786.4,-516.0,-793.7,-517.7,-799.2,-516.7],
    [-770.2,-492.4,-769.5,-492.0,-768.3,-492.3,-764.7,-490.4,-761.5,-487.6,-761.4,-488.4,-760.0,-487.9],
    [-760.0,-487.9,-750.8,-484.8,-611.7,-415.3,-490.7,-352.9,-469.0,-338.0],
    [-724.4,-598.6,-753.7,-562.0,-755.4,-558.5,-768.5,-532.7,-771.8,-512.5],
    [-555.5,-938.3,-639.2,-766.1,-711.6,-617.3,-717.4,-606.2,-724.4,-598.6],
    [-551.0,-948.7,-556.4,-951.1,-559.5,-944.3,-561.1,-941.0,-555.5,-938.3],
    [-530.1,-990.8,-540.5,-969.3,-550.1,-949.5,-551.0,-948.7],
    [-529.0,-954.2,-532.0,-954.9,-535.0,-955.6],
    [-529.0,-954.2,-527.6,-958.4,-533.2,-960.7,-528.7,-970.8,-518.5,-992.1],
    [-529.0,-954.2,-481.3,-945.2,-463.3,-939.4,-447.0,-932.9,-367.0,-879.3,-344.1,-858.6,-308.9,-823.7,-275.5,-783.0,-266.0,-768.5,-255.5,-752.3,-250.2,-739.9,-247.6,-727.1,-246.5,-654.9,-239.1,-633.9,-222.5,-613.2,-203.4,-600.4,-187.9,-593.5,-156.0,-599.2,-151.1,-587.8,-147.3,-582.8,-124.8,-567.7,-109.8,-555.9,-98.1,-544.1],
    [-492.1,-371.1,-701.8,-477.7,-713.3,-485.6,-720.8,-492.1,-726.3,-499.4,-728.6,-505.0,-729.7,-513.2,-728.2,-524.8,-723.9,-528.6,-721.4,-534.4,-698.3,-604.0,-605.4,-798.7,-564.1,-885.3,-555.8,-900.0,-548.4,-909.2,-538.2,-916.7,-525.5,-921.5,-514.5,-924.1,-503.0,-925.9,-489.5,-925.6,-476.4,-923.6,-461.2,-917.8,-444.3,-909.8,-392.1,-876.5,-348.9,-837.6,-277.0,-750.9,-268.0,-730.3,-266.0,-677.8,-259.1,-638.4],
    [-469.0,-338.0,-464.9,-335.1,-446.3,-318.7,-424.8,-299.0],
    [-444.0,-900.3,-441.4,-903.3,-438.7,-906.2],
    [-443.5,-872.4,-443.8,-883.6,-444.1,-892.9],
    [-434.5,-869.6,-432.6,-878.8,-430.7,-888.0],
    [-428.2,-893.6,-426.8,-896.6,-426.0,-898.1],
    [-424.8,-299.0,-384.5,-260.8,-350.5,-224.2,-338.8,-211.6,-323.7,-200.2,-315.8,-195.7,-300.6,-181.9,-293.4,-174.4,-285.0,-164.0,-278.6,-152.7],
    [-350.1,-255.9,-389.9,-286.7,-421.4,-316.8,-450.4,-344.1,-461.1,-352.7,-492.1,-371.1],
    [-330.4,-69.8,-327.1,-68.8,-311.1,-61.9,-307.7,-59.8,-299.2,-54.5,-289.0,-47.1],
    [-315.6,-103.0,-317.0,-97.5,-318.5,-92.0],
    [-314.5,-109.2,-314.5,-114.3,-314.6,-117.7],
    [-289.0,-47.1,-284.5,-42.6,-280.6,-36.2,-271.4,-11.2,-266.3,6.8,-256.9,56.0,-256.5,59.9,-253.3,91.1,-248.8,126.2,-246.6,138.3,-237.6,173.6],
    [-278.6,-152.7,-275.0,-136.6,-274.8,-126.6,-278.9,-97.0,-279.7,-91.1,-281.3,-86.6,-283.3,-83.4,-286.0,-81.2,-290.5,-79.7,-296.3,-79.7,-308.0,-84.0,-318.5,-92.0],
    [-273.9,196.2,-275.7,196.7,-277.6,197.1],
    [-268.0,220.0,-265.4,219.5,-264.2,219.3],
    [-264.2,219.3,-256.2,219.0,-240.1,220.2,-231.6,222.4,-212.9,228.8,-206.3,233.0,-113.9,311.4,-106.3,317.8,-76.8,345.8,-34.2,388.6,-20.2,406.7,-13.5,417.0,-8.2,428.4,-1.8,447.6],
    [-259.1,-638.4,-258.9,-636.1,-262.2,-634.5,-259.0,-627.4],
    [-256.3,-185.6,-261.4,-185.1,-266.9,-186.4,-303.4,-219.2,-310.7,-225.8,-350.1,-255.9],
    [-254.8,-627.2,-248.5,-616.1,-242.7,-607.8],
    [-237.6,173.6,-241.3,179.0,-249.3,184.9,-246.5,189.0,-248.9,190.9,-250.1,191.8,-273.9,196.2],
    [-237.6,173.6,-236.4,178.1,-237.7,185.8,-240.0,188.7,-243.7,192.5,-248.9,195.1,-253.2,195.8],
    [-219.8,-191.0,-231.6,-191.1,-238.1,-190.3,-256.3,-185.6],
    [-215.2,-583.2,-229.7,-594.9,-234.1,-598.4,-242.7,-607.8],
    [-192.2,204.5,-196.4,200.5,-198.8,196.7,-204.3,195.4,-215.2,173.3,-221.6,154.3,-225.4,141.1,-230.1,122.5,-245.7,15.7,-249.4,0.4,-256.6,-30.1,-257.4,-44.1,-253.0,-75.1,-252.9,-115.9,-255.3,-133.9,-255.6,-139.8,-255.3,-156.4,-251.6,-163.1,-244.5,-167.4,-237.0,-170.1,-226.3,-171.6,-210.5,-172.7],
    [-187.4,-558.2,-201.5,-571.5,-215.2,-583.2],
    [-187.4,-558.2,-169.9,-557.9,-152.3,-557.5],
    [-153.2,-552.2,-182.9,-552.4,-192.7,-552.5,-197.0,-555.0,-199.8,-568.0],
    [-152.3,-557.5,-139.2,-545.3,-126.1,-533.0],
    [-152.3,-183.5,-146.7,-185.3,-141.0,-187.0],
    [-109.8,-555.9,-106.2,-559.9,-103.1,-566.2,-99.4,-576.1],
    [-106.1,-222.1,-115.1,-217.2,-127.8,-211.9,-151.3,-202.0],
    [-49.5,-556.2,-51.0,-556.7,-52.8,-557.3],
    [-49.5,-556.2,-35.7,-522.1,-50.7,-516.7,-52.5,-516.1,-73.3,-565.2],
    [-31.2,-492.5,-35.9,-489.0,-40.6,-485.6],
    [-26.9,-307.4,-31.4,-300.1,-40.4,-289.9,-66.0,-262.9,-99.6,-227.4,-106.1,-222.1],
    [-26.9,-307.4,-19.8,-322.5,-17.1,-331.4,-16.0,-341.0,-17.4,-359.4,-20.7,-375.4,-23.2,-382.7,-31.2,-403.0,-45.0,-430.6,-56.3,-449.9,-80.2,-483.6,-114.3,-524.4,-126.1,-533.0],
    [-23.7,17.0,-7.0,53.3,-0.3,67.8,5.7,87.3],
    [-2.3,-46.4,13.1,-15.9,69.5,99.8,87.9,137.5,92.2,155.8,95.6,165.9,101.1,186.9,104.9,198.7,141.3,172.4,149.1,174.1],
    [-1.9,-55.9,-20.5,-97.0,-6.2,-103.4,-9.5,-110.3,-15.8,-126.7,-22.8,-144.9,-45.8,-194.8,-34.4,-200.0],
    [-1.8,447.6,0.4,451.5,-4.9,474.1,-5.6,491.2,-4.2,507.9,-3.3,511.7,-0.8,522.9,5.0,531.0,35.2,550.3,30.9,558.8],
    [4.1,-351.9,4.5,-336.3,3.0,-327.9,0.3,-319.0,-5.1,-306.5,-14.4,-293.2,-40.9,-259.3,-43.6,-256.6,-67.9,-218.4,-70.1,-210.4,-71.1,-199.7,-69.9,-189.0,-6.0,-53.8],
    [6.0,-402.5,-8.5,-405.6,-17.2,-424.0,-32.7,-453.6,-43.6,-474.6,-54.1,-492.4,-64.7,-508.2,-65.8,-510.6],
    [10.6,-411.6,9.8,-413.7,8.5,-413.1,6.1,-414.4,4.1,-419.6,-0.8,-432.2],
    [12.0,-251.9,2.8,-273.5,20.8,-319.0,29.5,-340.8,27.2,-377.1,28.0,-388.8],
    [30.9,-341.5,41.8,-345.3,50.9,-348.4],
    [33.0,-398.0,36.7,-400.6,42.2,-403.0],
    [37.0,110.6,34.8,112.9,31.7,114.0,28.0,112.7,24.2,109.4,20.5,106.0,14.1,98.9],
    [40.8,220.5,69.0,204.7,77.2,200.3,91.3,215.6],
    [49.7,562.0,54.0,555.4,57.3,550.4],
    [50.4,-11.8,41.5,-33.3,37.0,-44.0,39.4,-52.0],
    [73.9,512.2,67.4,516.4,50.8,540.5,55.6,543.2,52.9,548.1,57.3,550.4,117.8,475.9,139.3,449.6,168.4,411.2,188.8,378.1,193.9,352.4],
    [74.4,182.4,22.7,74.4,-23.0,-21.1,-26.3,-25.5,-30.4,-28.8],
    [91.3,215.6,119.4,279.3,122.3,287.9,124.3,296.9,125.3,322.0,124.3,346.9,122.4,360.8,118.9,374.3,113.3,390.7,106.3,404.9,81.3,452.7,74.8,458.2,67.6,461.6,57.8,463.2,47.9,461.0,40.6,457.4,33.3,448.5,25.1,435.0,9.7,409.2,-36.4,362.6,-35.3,361.5,-37.0,359.8,-38.2,360.8,-92.7,306.3,-185.3,224.8,-193.1,215.0,-194.0,211.8,-194.0,209.1,-192.2,204.5],
    [149.1,174.1,141.3,172.4,104.9,198.7,131.3,267.2,154.5,332.4,158.2,349.0,156.2,356.9,126.5,435.4,74.9,503.1],
    [194.2,345.9,193.5,344.7,191.6,343.9,191.8,342.5,186.9,341.5,187.4,340.1,189.6,333.8,194.6,335.8]
  ];
  const ROWS = [
    [-250.2,-41.5,-244.8,-15.0],
    [-234.3,54.1,-228.4,91.7],
    [-206.3,5.7,-190.6,112.2],
    [-148.1,53.9,-146.4,66.4],
    [-11.0,-668.1,-90.4,-780.0,-114.6,-813.2,-175.9,-901.3],
    [41.6,-49.9,61.6,-60.4],
    [44.0,-35.8,53.7,-13.5],
    [61.3,563.4,88.6,528.4,125.6,482.2],
    [80.8,-531.9,91.5,-515.3,100.2,-499.0,103.8,-490.7],
    [84.0,-93.2,111.4,-104.3],
    [109.6,-83.6,117.6,-85.8,124.1,-85.4,130.2,-83.8,134.7,-81.4,139.2,-76.1],
    [113.1,-468.9,120.6,-449.3],
    [121.7,-107.9,174.2,-128.2],
    [128.1,519.1,80.6,574.9],
    [133.2,456.8,60.6,549.9],
    [139.5,448.1,167.4,411.0,188.1,377.9,192.0,360.8,194.1,347.8],
    [139.9,505.0,167.9,470.1],
    [161.1,439.8,173.1,425.4,183.2,410.5],
    [192.1,549.5,193.4,534.4],
    [196.2,332.6,218.9,201.5],
    [199.6,386.0,219.3,353.9,234.4,320.9],
    [218.3,187.7,227.5,135.0],
    [220.8,401.5,249.6,347.1],
    [223.0,-203.6,210.1,-236.5,195.2,-270.2,158.3,-362.1,132.2,-423.6],
    [245.6,295.9,269.4,224.7,274.0,208.3,279.3,183.1,286.4,136.8,295.0,76.5,295.1,67.8],
    [251.0,44.5,237.3,114.3],
    [261.3,69.0,248.2,133.3,233.4,209.7,217.4,297.4,216.7,310.7],
    [277.3,271.4,282.8,256.2],
    [283.8,303.3,293.2,301.4]
  ];
  const POWER = [-993.9,-1270.1,0.0,0,-723.1,-1142.1,0.0,0,-440.8,-1009.5,0.0,0,-202.8,-900.0,35.2,1,-3.7,-619.7,0.0,0,66.0,-519.2,24.8,1,160.5,-253.4,0.0,0,268.7,52.2,34.2,1,227.3,275.0,0.0,0,173.1,556.1,0.0,0];
  // ---- END DATA

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.ograje = mine; return st; };

  const POST = [0.58, 0.6, 0.62], STEEL = [0.55, 0.57, 0.57], STEEL2 = [0.48, 0.5, 0.5], GLASS = [0.6, 0.66, 0.62], WIRE = [0.34, 0.35, 0.36];

  function lay(o) {
    const { root, scen, tex, exclPush, CR, matV } = o, { Chunks, IChunks, nrGround, nrNear, rng, lerp } = A, T = A.T, def = T.def;
    const L = T.len, sAt = (d) => (((T.startS + d) % L) + L) % L, st = { fenceM: 0, posts: 0, trees: 0, towers: 0, spans: 0 };
    const off = (x, z) => { const i = T.nearestIdx(x, z); return [i, (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]]; };
    fences(); rows(); power();
    return st;

    function fences() {
      const N = T.px.length, own = [new Uint8Array(N), new Uint8Array(N)], si = (sd) => (sd > 0 ? 1 : 0);
      // where the builder has its own debris fence (as js/world-realizem13.js's ownFence)
      for (const [key, e] of [['stands', 24], ['ga', 10], ['walls', 20]]) for (const [a, b, sd] of def[key] || []) for (let d = a - e; d <= b + e; d += T.ds) own[si(sd)][T.idx(sAt(d))] = 1;
      for (const c of T.corners || []) {
        if (c.sev < 3) continue;
        const i1 = c.i1 < c.i0 ? c.i1 + N : c.i1, k2 = si(-c.dir), gr = k2 ? T.gravR : T.gravL;
        for (let k = c.i0 - 10; k <= i1 + 14; k++) { const ii = ((k % N) + N) % N; if (gr && gr[ii]) own[k2][ii] = 1; }
      }
      for (let d = -420; d < 280; d += T.ds) own[0][T.idx(sAt(d))] = own[1][T.idx(sAt(d))] = 1;
      const st8 = (def.stands || []).map(([a, b, sd]) => [sAt(a - 8), b - a + 16, sd]);
      const free = (x, z) => {
        const [i, u] = off(x, z), s = i * T.ds, bar = u > 0 ? T.br[i] : T.bl[i];
        if (Math.abs(u) <= bar + 2.5 || T.pitAt(s) || (own[si(u)][i] && Math.abs(u) <= bar + 10)) return false;
        const n = nrNear(x, z); if (n.i >= 0 && n.dd < 2) return false;   // (another part of the lap)
        for (const [s0, w, sd] of st8) if (sd * u > 0 && (((s - s0) % L) + L) % L <= w) return false;
        return true;
      };
      const mesh = new Chunks(256, true);
      const post = (x, z) => {   // a three-sided post
        const g = scen.get(x, z), y = nrGround(x, z), P = [0, 1, 2].map(k => [x + 0.05 * Math.cos(k * 2.0944), z + 0.05 * Math.sin(k * 2.0944)]);
        for (let k = 0; k < 3; k++) { const a = P[k], b = P[(k + 1) % 3]; g.quadO([a[0], y - 0.2, a[1]], [b[0], y - 0.2, b[1]], [b[0], y + 2.15, b[1]], [a[0], y + 2.15, a[1]], POST, [x, y + 1, z]); }
        st.posts++;
      };
      for (const f of FENCES) {
        const P = [];
        for (let k = 2; k < f.length; k += 2) {
          const ax = f[k - 2], az = f[k - 1], dx = f[k] - ax, dz = f[k + 1] - az, l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / 3));
          for (let q = 0; q < n; q++) P.push([ax + dx * q / n, az + dz * q / n, ax + dx * (q + 1) / n, az + dz * (q + 1) / n, l / n]);
        }
        const ok = P.map((p) => free(p[0], p[1]) && free(p[2], p[3]));
        for (let q = 0; q < ok.length;) { let e = q; while (e < ok.length && ok[e] === ok[q]) e++; if (ok[q] && e - q < 3 && e - q < ok.length) ok.fill(false, q, e); q = e; }
        let acc = 0;
        P.forEach(([x0, z0, x1, z1, d], q) => {
          if (ok[q]) {
            const y0 = nrGround(x0, z0), y1 = nrGround(x1, z1), u0 = acc / 2.5, u1 = (acc + d) / 2.5, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            mesh.get(mx, mz).quadO([x0, y0 + 0.05, z0], [x1, y1 + 0.05, z1], [x1, y1 + 2.05, z1], [x0, y0 + 2.05, z0], [1, 1, 1], [mx - (z1 - z0), y0 + 1, mz + (x1 - x0)], [[u0, 0], [u1, 0], [u1, 0.8], [u0, 0.8]]);
            post(x0, z0); if (!ok[q + 1]) post(x1, z1);
            exclPush(mx, mz, 2); CR.exclAdd(mx, mz, 1.5); st.fenceM += d;
          }
          acc += d;
        });
      }
      st.fenceM = Math.round(st.fenceM);
      if (tex && tex.fence) mesh.addTo(root, new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), false, true);
    }

    function rows() {
      const R = rng(6131), mat = matV, near = new IChunks(A.hjTreeGeo(4), mat, 192), farT = new IChunks(A.hjTreeGeo(4, true), mat, 256), done = [];
      for (const r of ROWS) {
        let next = 0, acc = 0;
        for (let k = 2; k < r.length; k += 2) {
          const ax = r[k - 2], az = r[k - 1], dx = r[k] - ax, dz = r[k + 1] - az, l = Math.hypot(dx, dz) || 1;
          for (; next <= acc + l; next += 8) {
            const t = (next - acc) / l, x = ax + dx * t, z = az + dz * t, n = nrNear(x, z), h = 11 + R() * 4, w = h * (0.9 + R() * 0.25), rot = R() * 6.283, sh = 0.9 + R() * 0.2;
            if ((n.i >= 0 && n.dd < 3.5) || T.pitAt(off(x, z)[0] * T.ds) && Math.abs(off(x, z)[1]) < 40 || done.some(p => Math.hypot(p[0] - x, p[1] - z) < 4)) continue;
            done.push([x, z]); (A.nrDist(x, z) > 50 ? farT : near).add(x, nrGround(x, z) - 0.1, z, rot, w, h, [sh, sh, sh * 0.96]);
            exclPush(x, z, 3); CR.avoid(x, z, 1.5); st.trees++;
          }
          acc += l;
        }
      }
      near.addTo(root, true); farT.addTo(root, false);
    }

    // the towers (a square lattice shaft, its arms across the line) and the wires between them
    function power() {
      const ch = new Chunks(384), rod = A.ouRod, P = []; for (let k = 0; k + 3 < POWER.length; k += 4) P.push(POWER.slice(k, k + 4));
      const tops = P.map(([x, z, h0, anchor], k) => {
        const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], rot = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot);
        const H = h0 || 37.8, lo = H - 13, hi = H - 6.5, b0 = anchor ? 2.9 : 2.2, b1 = 0.75, g = ch.get(x, z), lite = A.nrDist(x, z) > 280;
        let y = 1e9; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + u * b0, z + v * b0));
        const W = (u, hh, v) => [x + c * u - s * v, y + hh, z + s * u + c * v], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        const half = (hh) => (hh < lo ? lerp(b0, b1, hh / lo) : lerp(b1, 0.35, (hh - lo) / (H - lo))), at = (f, hh) => { const w = half(hh); return W(f[0] * w, hh, f[1] * w); };
        const ys = [0, 0.26, 0.5, 0.7, 0.86, 1].map(t => t * lo).concat([(lo + hi) / 2, hi, H]);
        for (let j = 0; j + 1 < ys.length; j++) for (let f = 0; f < 4; f++) {
          const p = C[f], q = C[(f + 1) % 4];
          rod(g, at(p, j ? ys[j] : -0.4), at(p, ys[j + 1]), 0.1, STEEL, 3);
          if (lite) continue;
          rod(g, at(p, ys[j + 1]), at(q, ys[j + 1]), 0.055, STEEL2, 3); rod(g, at(p, ys[j]), at(q, ys[j + 1]), 0.045, STEEL2, 3); rod(g, at(q, ys[j]), at(p, ys[j + 1]), 0.045, STEEL2, 3);
        }
        const out = [];
        for (const [u, hh] of [[-7.5, lo], [7.5, lo], [5.5, hi]]) {   // an arm: two lower chords and an upper one, its string of insulators
          const sd = Math.sign(u), w = half(hh), tip = W(u, hh, 0);
          for (const v of [-1, 1]) rod(g, W(sd * w, hh, v * w), tip, 0.075, STEEL, 3);
          rod(g, W(sd * w, hh + 2, 0), tip, 0.06, STEEL2, 3);
          if (!anchor) rod(g, tip, W(u, hh - 3.2, 0), 0.12, GLASS, 3);
          for (const v of [-0.2, 0.2]) out.push(W(u + v, anchor ? hh - 0.2 : hh - 3.2, 0));
        }
        out.push(W(0, H, 0));   // (the earth wire)
        exclPush(x, z, b0 * 1.5 + 2); CR.avoid(x, z, b0 + 1); st.towers++;
        return out;
      });
      for (let k = 0; k + 1 < tops.length; k++) {
        const n = 7; st.spans++;
        tops[k].forEach((a, m) => {
          const b = tops[k + 1][m], l = Math.hypot(b[0] - a[0], b[2] - a[2]), sag = l * l / 8 / (m < 6 ? 1500 : 1900), r = m < 6 ? 0.03 : 0.022;
          const at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 4 * sag * t * (1 - t), lerp(a[2], b[2], t)];
          for (let q = 0; q < n; q++) { const p0 = at(q / n), p1 = at((q + 1) / n); rod(ch.get(p0[0], p0[2]), p0, p1, r, WIRE, 3); }
        });
      }
      ch.addTo(root, matV, false, false);
    }
  }
  LK.ograjeData = { FENCES, ROWS, POWER };
})();
