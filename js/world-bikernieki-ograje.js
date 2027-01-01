/* Biķernieki, Latvija: what stands in the forest park round the circuit, from OpenStreetMap (tools/bikernieki/ograje.py; the data block below):
   the chain-link fences with their openings and the gates in them, the retaining walls, the tyre walls, the row of concrete blocks, the crash barrier, the tree rows
   and single trees, the street lamps, hydrants, cabinets, a shipping container and an open roof. On top of js/world-bikernieki.js, by LK.extra.
   Positions and lengths: OSM. Heights and post spacings: none in OSM, assumed (H below). Scenery only: outside the circuit's own barriers
   (which the builder draws, js/world-rbring.js), nothing the cars can reach. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.bikernieki;
  if (!LK || typeof LK.extra !== 'function') return;

  // ---- DATA (tools/bikernieki/ograje.py)
  const GATES = [
    [0, -93.5, 330.1, -90.3, 333.1],
    [0, 1.5, 401, -1.5, 397.8],
    [0, 91.7, 153.7, 92.9, 157.9],
    [1, -49.5, -556.2, -52.8, -557.3],
    [2, -103.3, -565.8, -101.6, -569.9],
  ];
  const FENCES = [
    [0, -771.8, -512.5, -793.7, -517.7, -802.9, -516],
    [0, -724.4, -598.6, -753.7, -562, -768.5, -532.7, -771.8, -512.5],
    [0, -801.3, -508.5, -799.4, -509, -794.5, -508.6, -789.6, -507.5, -784.9, -506, -783.8, -503.4, -784.7, -500.8, -783.3, -497.7, -781.2, -498.5, -770.2, -492.4],
    [0, -770.2, -492.4, -769.5, -492, -768.3, -492.3, -764.7, -490.4, -761.5, -487.6, -761.4, -488.4, -760, -487.9],
    [0, -555.5, -938.3, -711.6, -617.3, -717.4, -606.2, -724.4, -598.6],
    [0, -492.1, -371.1, -701.8, -477.7, -713.3, -485.6, -720.8, -492.1, -726.3, -499.4, -728.6, -505, -729.7, -513.2, -728.2, -524.8, -723.9, -528.6, -722.7, -531.4],
    [0, -551, -948.7, -556.4, -951.1, -561.1, -941, -555.5, -938.3],
    [0, -529.2, -992.6, -550.1, -949.5, -551, -948.7],
    [0, -529, -954.2, -535, -955.6],
    [0, -529, -954.2, -527.6, -958.4, -533.2, -960.7, -532.1, -963.8, -517.6, -993.8],
    [0, -488.1, -368.7, -492.1, -371.1],
    [0, -452.2, -345.6, -452.9, -346.2, -461.1, -352.7, -481.4, -364.7],
    [0, -760, -487.9, -750.8, -484.8, -617, -418, -490.7, -352.9, -469, -338],
    [0, -469, -338, -467.4, -336.9],
    [0, -350.1, -255.9, -389.9, -286.7, -437.2, -331.9, -448.7, -342.4],
    [0, -462.5, -333, -453.5, -325.2, -424.8, -299],
    [0, -268.2, -187.5, -274.3, -192.7, -310.7, -225.8, -350.1, -255.9],
    [0, -278.6, -152.7, -275, -136.6, -274.8, -126.6, -275.7, -118.7, -279.7, -91.1, -281.3, -86.6, -283.3, -83.4, -286, -81.2, -290.5, -79.7, -296.3, -79.7, -308, -84, -318.5, -92],
    [0, -332.1, -70.3, -327.1, -68.8, -311.1, -61.9, -299.2, -54.5, -289, -47.1],
    [0, -273.9, 196.2, -279.4, 197.6],
    [0, -424.8, -299, -384.5, -260.8, -338.8, -211.6, -323.7, -200.2, -315.8, -195.7, -300.6, -181.9, -293.4, -174.4, -285, -164, -278.6, -152.7],
    [0, -237.6, 173.6, -241.3, 179, -249.3, 184.9, -246.5, 189, -250.1, 191.8, -268.7, 195.3],
    [0, -256.3, -185.6, -261.4, -185.1, -265.2, -186],
    [0, -720.4, -537.5, -698.3, -604, -564.1, -885.3, -555.8, -900, -548.4, -909.2, -538.2, -916.7, -525.5, -921.5, -514.5, -924.1, -503, -925.9, -489.5, -925.6, -476.4, -923.6, -461.2, -917.8, -444.3, -909.8, -392.1, -876.5, -348.9, -837.6, -277, -750.9, -268, -730.3, -266, -677.8, -259.1, -638.4],
    [0, -259.1, -638.4, -258.7, -637, -258.9, -636.1, -262.2, -634.5, -259, -627.4],
    [0, -217.9, -191, -231.6, -191.1, -239.7, -190.1, -256.3, -185.6],
    [0, -254.8, -627.2, -255.7, -628.6],
    [0, -200.7, 196.3, -204.3, 195.4, -215.2, 173.3, -221.6, 154.3, -225.4, 141.1, -230.1, 122.5, -245.7, 15.7, -256.6, -30.1, -257.4, -44.1, -253, -75.1, -252.9, -115.9, -255.2, -133.1],
    [0, -237.6, 173.6, -236.4, 178.1, -237.7, 185.8, -240, 188.7, -243.7, 192.5, -248.9, 195.1, -253.2, 195.8],
    [0, -254.8, -627.2, -247.6, -614.5, -242.7, -607.8],
    [0, -215.2, -583.2, -234.1, -598.4, -242.7, -607.8],
    [0, -289, -47.1, -284.5, -42.6, -280.6, -36.2, -271.4, -11.2, -266.3, 6.8, -256.9, 56, -253.3, 91.1, -248.8, 126.2, -246.6, 138.3, -237.6, 173.6],
    [0, -187.4, -558.2, -198.8, -569.1, -208.2, -577.6, -210.2, -579.2],
    [0, -255.4, -149.7, -255.3, -156.4, -251.6, -163.1, -244.5, -167.4, -237, -170.1, -226.3, -171.6, -208.6, -172.8],
    [0, -1.7, 397.7, -36.4, 362.6, -35.3, 361.5, -37, 359.8, -38.2, 360.8, -92.7, 306.3, -185.3, 224.8, -193.1, 215, -194, 211.8, -194, 209.1, -193.7, 207.3, -192.8, 205.6],
    [0, -106.1, -222.1, -109.6, -219.9, -115.1, -217.2, -155, -200.5],
    [0, -529, -954.2, -481.3, -945.2, -463.3, -939.4, -447, -932.9, -367, -879.3, -344.1, -858.6, -308.9, -823.7, -275.5, -783, -255.5, -752.3, -250.2, -739.9, -247.6, -727.1, -246.5, -654.9, -239.1, -633.9, -222.5, -613.2, -203.4, -600.4, -187.9, -593.5, -156, -599.2, -153.6, -593.5],
    [0, -187.4, -558.2, -152.3, -557.5],
    [0, -154.1, -183, -141, -187],
    [0, -152.3, -557.5, -126.1, -533],
    [0, -26.9, -307.4, -19.8, -322.5, -17.1, -331.4, -16, -341, -17.4, -359.4, -20.7, -375.4, -23.2, -382.7, -31.2, -403, -43.1, -427.4, -56.3, -449.9, -80.2, -483.6, -114.3, -524.4, -126.1, -533],
    [0, -88.6, -239, -99.6, -227.4, -106.1, -222.1],
    [0, -151, -587.6, -147.3, -582.8, -124.8, -567.7, -109.8, -555.9, -98.1, -544.1],
    [0, -264.2, 219.3, -256.2, 219, -248.5, 219.3, -240.1, 220.2, -231.6, 222.4, -219.9, 226.2, -212.9, 228.8, -206.3, 233, -106.3, 317.8, -93.5, 330],
    [0, 4.1, -351.9, 4.5, -336.3, 3, -327.9, 0.3, -319, -5.1, -306.5, -9.1, -300.3, -14.4, -293.2, -40.7, -259.5],
    [0, -26.9, -307.4, -31, -300.8],
    [0, -43.9, -256.2, -67.9, -218.4, -70.1, -210.4, -71.1, -199.7, -69.9, -189, -6, -53.8],
    [0, -90.2, 333.1, -76.8, 345.8, -34.2, 388.6, -20.2, 406.7, -13.5, 417, -8.2, 428.4, -1.8, 447.6],
    [0, 91.3, 215.6, 112.9, 264.1, 119.4, 279.3, 122.3, 287.9, 124.3, 296.9, 125.3, 322, 124.3, 346.9, 122.4, 360.8, 118.9, 374.3, 113.3, 390.7, 106.3, 404.9, 81.3, 452.7, 74.8, 458.2, 67.6, 461.6, 57.8, 463.2, 47.9, 461, 40.6, 457.4, 33.3, 448.5, 9.7, 409.2, 1.6, 401.1],
    [0, -2.3, -46.4, 13.1, -15.9, 14.9, -11.9],
    [0, -1.8, 447.6, 0.4, 451.5, -4.9, 474.1, -5.6, 491.2, -4.2, 507.9, -0.8, 522.9, 5, 531, 35.2, 550.3, 30.1, 560.5],
    [0, 48.6, 563.7, 57.3, 550.4],
    [0, 35.3, 216.8, 39.2, 221.4, 63.2, 208],
    [0, 139.7, 290.6, 154.5, 332.4, 158.2, 349, 156.2, 356.9, 126.5, 435.4, 74.9, 503.1],
    [0, 68.6, 205, 77.2, 200.3, 91.3, 215.6],
    [0, 17.6, -6.1, 87.9, 137.5, 91.7, 153.7],
    [0, 92.9, 157.9, 95.6, 165.9, 101.2, 187.1],
    [0, 137.7, 175, 104.9, 198.7, 121.7, 242.2],
    [0, 103.1, 193, 104.9, 198.7, 137.7, 175],
    [0, 152.9, 175, 143.3, 172.8],
    [0, 143.3, 172.8, 152.9, 175],
    [0, 73.9, 512.2, 67.4, 516.4, 50.8, 540.5, 55.6, 543.2, 52.9, 548.1, 57.3, 550.4, 139.3, 449.6, 168.4, 411.2, 188.8, 378.1, 192.5, 361.1, 194.8, 347.1, 193.5, 344.7, 191.6, 343.9, 191.8, 342.5, 186.9, 341.5, 187.3, 340.3],
    [0, 189.4, 334.5, 189.6, 333.8, 194.6, 335.8, 196.7, 334],
    [1, -49.1, -555.2, -35.7, -522.1, -52.5, -516.1, -62.2, -539.7, -73.3, -565.2],
    [2, -443.5, -872.4, -444.1, -892.9],
    [2, -444, -900.3, -438.7, -906.2],
    [2, -434.5, -869.6, -430.7, -888],
    [2, -428.2, -893.6, -426, -898.1],
    [2, -315.6, -103, -318.5, -92],
    [2, -314.5, -109.2, -314.6, -117.7],
    [2, -153.2, -552.2, -192.7, -552.5, -197, -555, -199.8, -568],
    [2, -109.8, -555.9, -106.2, -559.9, -103.3, -565.8],
    [2, -101.6, -569.9, -99.4, -576.1],
    [2, 6, -402.5, -8.5, -405.6, -17.2, -424, -43.6, -474.6, -54.1, -492.4, -64.7, -508.2, -65.8, -510.6],
    [2, -31.2, -492.5, -40.6, -485.6],
    [2, -1.9, -55.9, -20.5, -97, -6.2, -103.4, -9.5, -110.3, -22.8, -144.9, -45.8, -194.8, -31, -201.6],
    [2, 74.4, 182.4, -23, -21.1, -26.3, -25.5, -30.4, -28.8],
    [2, 10.6, -411.6, 9.8, -413.7, 8.5, -413.1, 6.1, -414.4, 1.9, -425.3],
    [2, -23.7, 17, -0.3, 67.8, 5.7, 87.3],
    [2, 37, 110.6, 34.8, 112.9, 31.7, 114, 28, 112.7, 20.5, 106, 14.1, 98.9],
    [2, 12.8, -250.1, 2.8, -273.5, 29.5, -340.8, 27.2, -377.1, 28, -388.8],
    [2, 50.4, -11.8, 37, -44, 39.4, -52, 41.1, -52.9],
    [2, 33, -398, 36.7, -400.6, 44, -403.8],
    [2, 30.9, -341.5, 52.8, -349],
  ];
  const WALLS = [
    [0, -441.4, -898.5, -438.6, -902.7, -435.2, -900.7, -431.3, -898.9, -433, -895.5],
    [0, -427, -292.7, -390.7, -258.2, -386.2, -262.4],
    [0, -324.4, -62.3, -330, -62.6, -328.6, -45.9],
    [0, -329.6, -68.1, -330.1, -64.9, -323.9, -64.4],
    [1, -536, -954.6, -498, -946.8],
    [1, -141, -187, -129.7, -181.3, -122.4, -175.1, -112, -149.4, -101.7, -133, -92.3, -123.1, -71.5, -106.7],
    [2, -428.5, -930.5, -435.3, -964.5, -441.9, -980, -446.4, -986.4],
    [3, 90.1, 152.6, 83, 135.7, 18.5, 1.5],
  ];
  const ROWS = [
    [0, -250.2, -41.5, -244.8, -15],
    [0, -234.3, 54.1, -228.4, 91.7],
    [0, -206.3, 5.7, -190.6, 112.2],
    [0, 41.6, -49.9, 43.2, -50.8],
    [0, 44, -35.8, 53.7, -13.5],
    [0, 139.5, 448.1, 167.4, 411, 188.1, 377.9, 192, 360.8, 194.1, 347.8],
    [0, 196.2, 332.6, 197.2, 326.7],
    [1, 133.2, 456.8, 60.6, 549.9],
    [1, 128.1, 519.1, 103.7, 547.8],
    [1, 61.3, 563.4, 88.6, 528.4, 125.6, 482.2],
    [1, 161.1, 439.8, 173.1, 425.4, 182.1, 412.2],
  ];
  const ROOFS = [
    [-767.3, -497, -758.1, -491.9, -760.8, -486.9, -769.9, -492],
    [-258.2, -637.9, -264, -635.2, -259.8, -625.6, -254.2, -628.2],
  ];
  const BOX = [
    [-421.5, -291.7, -419.1, -289.6, -420.5, -288, -422.9, -290.1],
  ];
  const TREES = [-141.5, -156.8, -79.3, -68.6, -42.2, -482, -38.5, -514.4, -37.4, -500.5];
  const LAMPS = [-485.7, -314.4, -473, -324.2];
  const HYDR = [-472.6, -333.4, -378.6, -249.9];
  const CABS = [-504.3, -301.6, -470.4, -334.6];
  // ---- END DATA

  // the assumed sizes (m): fences 2 m on posts every 3 m; retaining walls 0.9 m; tyre stacks 1 m; blocks 0.8 m every 2.5 m; crash barrier 0.8 m;
  // a tree every 9 m of a row, 9-14 m high; a gate two leaves of the same mesh in a tube frame, 1.8 m, closed; lamps 7 m; the container 2.6 m (its standard height); the open roof 3 m
  const H = { fence: 2, gate: 1.8, back: 1.5, push: 20, post: 3, run: 9, stub: 4, wall: 0.9, tyre: 1, block: 0.8, blockGap: 2.5, rail: 0.8, treeGap: 9, lamp: 7, box: 2.6, roof: 3 };
  const WIRE = [[0.8, 0.83, 0.8], [0.7, 0.72, 0.74], [0.74, 0.77, 0.74]], POST = [0.5, 0.53, 0.5];
  const CONC = [0.66, 0.65, 0.62], CONCT = [0.75, 0.74, 0.71], RUB = [0.2, 0.2, 0.21], STEEL = [0.7, 0.72, 0.74], RED = [0.66, 0.2, 0.16], CAB = [0.62, 0.64, 0.62];
  const BOXC = [0.36, 0.47, 0.5], ROOFC = [0.52, 0.55, 0.56];
  const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.ograje = mine; return st; };
  LK.ograjeData = { FENCES, GATES, WALLS, ROWS, TREES, LAMPS, HYDR, CABS, ROOFS, BOX };

  function lay(o) {
    const { root, scen, tex, matV, out } = o, { GB, IChunks, nrGround, nrNear, box, cyl, ouRod } = A, T = A.T, sk = T.def.sk || {};
    const st = { gates: 0, gateAt: [], fences: 0, fenceM: 0, walls: 0, trees: 0, things: 0, meshes: 0 };
    // where nothing of this may stand: the circuit's ground up to m beyond its barriers, the buildings, the builder's stands and pit complex
    const bld = [], b6 = sk.bld || [], zones = [], L0 = T.len;
    for (let k = 0; k + 5 < b6.length; k += 6) { if ((LK.outlined || []).includes(k / 6)) continue; const r = b6[k + 4] * Math.PI / 180; bld.push([b6[k], b6[k + 1], b6[k + 2] / 2 + 0.2, b6[k + 3] / 2 + 0.2, Math.cos(r), Math.sin(r)]); }
    // the buildings js/world-bikernieki-stavbe.js draws in their OSM outlines instead of a box (LK.outlined): the outlines themselves
    const OUT = ((LK.stavbeData || {}).BLD || []).map(B => B.slice(4));
    const walled = (x, z) => OUT.some(P => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[i]) * (z - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) c = !c; return c; });
    if (LK.pitBox) zones.push([LK.pitBox[0] - 22, LK.pitBox[1] + 22, LK.pitBox[2], 29]);
    for (const [a, b, sd, rows] of T.def.stands || []) zones.push([a - 3, b + 3, sd, rows * 0.95 + 6]);
    const free = (x, z, m) => {
      for (const b of bld) { const dx = x - b[0], dz = z - b[1]; if (Math.abs(dx * b[4] + dz * b[5]) < b[2] && Math.abs(dz * b[4] - dx * b[5]) < b[3]) return false; }
      if (walled(x, z)) return false;
      const n = nrNear(x, z); if (n.i < 0) return true;
      if (n.dd < m) return false;
      const sd = n.lat < 0 ? -1 : 1; let s = n.i * T.ds - T.startS; s = ((s % L0) + L0) % L0; if (s > L0 / 2) s -= L0;
      const pit = T.pitAt(n.i * T.ds); if (pit && sd === pit.sd && Math.abs(n.lat) < pit.lout + m) return false;   // (the pit lane, its way in and out)
      for (const [a, b, zs, dep] of zones) if (sd === zs && s >= a && s <= b && n.dd < dep) return false;
      return true;
    };
    // the builder's own mesh stands on its concrete and tyre walls: no second one within 4 m of it
    const meshed = (x, z) => { const n = nrNear(x, z); if (n.i < 0 || n.dd > 4 || !out.barKind) return false; const k = out.barKind(n.i, n.lat < 0 ? -1 : 1); return k === 1 || k === 2; };
    // (no exclPush and no CR.avoid: they come before the forest's random draws, so a single circle here would move every tree of the track)
    // f(x0, z0, x1, z1, metres so far, the piece's length) for each piece of a line, about `step` m long, its corners kept
    const pieces = (W, step, f) => {
      let acc = 0;
      for (let q = 1; q + 3 < W.length; q += 2) {
        const ax = W[q], az = W[q + 1], dx = W[q + 2] - ax, dz = W[q + 3] - az, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / step));
        for (let k = 0; k < n; k++) f(ax + dx * k / n, az + dz * k / n, ax + dx * (k + 1) / n, az + dz * (k + 1) / n, acc + L * k / n, L / n);
        acc += L;
      }
    };

    // the fences: the builder's chain-link texture (tex.fence), a mesh per 480 m square (few draw calls); posts in the scenery's chunks
    const TILE = 480, tiles = new Map(), tile = (x, z) => { const k = Math.floor(x / TILE) + ',' + Math.floor(z / TILE); let g = tiles.get(k); if (!g) tiles.set(k, g = new GB(true)); return g; };
    const post = (x, z) => { const y = nrGround(x, z); ouRod(scen.get(x, z), [x, y - 0.1, z], [x, y + H.fence + 0.06, z], 0.035, POST, 3); };
    // first the runs that may stand, [class, length, the pieces' ends x, z, ...]; then those of a fence at least H.run m long with the runs it
    // meets at its ends (what the circuit's own fence leaves of a longer one is no lone panel in the grass)
    // the circuit's own fence (OSM: 6-13 m from the centre line nearly all the way round) runs where the game's barrier stands, or in front of it:
    // there it stands H.back m behind the barrier, moved straight out by at most H.push m (the cars cannot reach it)
    const behind = (x, z) => {
      const n = nrNear(x, z); if (n.i < 0 || n.dd >= H.back) return [x, z, 0];   // (dd: 0 anywhere in front of the barrier)
      const k = (n.lat < 0 ? T.bl : T.br)[n.i] + H.back - Math.abs(n.lat); if (k <= 0) return [x, z, 0]; if (k > H.push) return null;
      const sd = n.lat < 0 ? -1 : 1; return [x + T.nx[n.i] * sd * k, z + T.nz[n.i] * sd * k, k];
    };
    const onWay = (x, z) => !!LK.onWay && LK.onWay(x, z);
    const runs = [];
    for (const W of FENCES) {
      let cur = null;
      const add = (P, Q) => {   // (a moved piece: a little nearer the barrier at its middle on the inside of a bend; not over a drawn way)
        const mx = (P[0] + Q[0]) / 2, mz = (P[1] + Q[1]) / 2, L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), moved = P[2] || Q[2], m = moved ? H.back - 0.4 : 1.5;
        if (moved && L < 0.5 && cur) return;   // (drawn together on the inside of a bend: the next piece goes on from the last post)
        if (!free(P[0], P[1], m) || !free(Q[0], Q[1], m) || !free(mx, mz, m) || meshed(mx, mz)
          || (moved && (L > H.post * 3 || onWay(P[0], P[1]) || onWay(Q[0], Q[1]) || onWay(mx, mz)))) { cur = null; return; }
        if (!cur) runs.push(cur = [W[0], 0, P[0], P[1]]);
        cur.push(Q[0], Q[1]); cur[1] += L;
      };
      pieces(W, H.post, (ax, az, bx, bz) => {
        const A0 = behind(ax, az), B0 = behind(bx, bz); if (!A0 || !B0) { cur = null; return; }
        // drawn apart on the outside of a bend: a post every H.post m there too
        const n = A0[2] || B0[2] ? Math.max(1, Math.min(6, Math.round(Math.hypot(B0[0] - A0[0], B0[1] - A0[1]) / H.post))) : 1;
        for (let k = 1; k <= n; k++) {
          const Q = k === n ? B0 : behind(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (!Q) { cur = null; continue; }
          add(cur ? [cur[cur.length - 2], cur[cur.length - 1], A0[2]] : k === 1 ? A0 : behind(ax + (bx - ax) * (k - 1) / n, az + (bz - az) * (k - 1) / n) || Q, Q);
        }
      });
    }
    const ends = (R) => [[R[2], R[3]], [R[R.length - 2], R[R.length - 1]]], meet = (P, Q) => ends(P).some(a => ends(Q).some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5));
    const whole = (R) => { const set = [R]; let m = R[1]; for (const P of set) for (const Q of runs) if (m < H.run && !set.includes(Q) && meet(P, Q)) { set.push(Q); m += Q[1]; } return m >= H.run; };
    for (const R of runs) {
      if (!whole(R)) continue;
      const col = WIRE[R[0]], v = H.fence / 2.46; let acc = 0; post(R[2], R[3]);
      for (let q = 2; q + 3 < R.length; q += 2) {
        const ax = R[q], az = R[q + 1], bx = R[q + 2], bz = R[q + 3], mx = (ax + bx) / 2, mz = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az), ya = nrGround(ax, az), yb = nrGround(bx, bz), u0 = acc / 2.5, u1 = (acc + L) / 2.5;
        tile(mx, mz).quadO([ax, ya, az], [bx, yb, bz], [bx, yb + H.fence, bz], [ax, ya + H.fence, az], col, [mx - (bz - az), (ya + yb) / 2 + 1, mz + (bx - ax)], [[u0, 0], [u1, 0], [u1, v], [u0, v]]);
        post(bx, bz); acc += L;
      }
      st.fences++; st.fenceM += R[1];
    }

    // the gates in the fences' openings (OSM barrier=gate on the fence's line), [class, x0, z0, x1, z1]: two closed leaves of the fence's own mesh,
    // framed and braced, between two posts; moved behind the barrier with the fence; none
    // on its own (its fence left out on the asphalt round it)
    const stand = runs.filter(whole).flatMap(ends);
    for (const G of GATES) {
      const P = behind(G[1], G[2]), Q = behind(G[3], G[4]); if (!P || !Q || !stand.some(e => [P, Q].some(p => Math.hypot(e[0] - p[0], e[1] - p[1]) < 1.6))) continue;
      const mx = (P[0] + Q[0]) / 2, mz = (P[1] + Q[1]) / 2, m = P[2] || Q[2] ? H.back - 0.4 : 1.5; if (![P, Q, [mx, mz]].every(p => free(p[0], p[1], m))) continue;
      const g = scen.get(mx, mz), v = (H.gate - 0.1) / 2.46;
      for (const p of [P, Q]) { const y = nrGround(p[0], p[1]); ouRod(g, [p[0], y - 0.1, p[1]], [p[0], y + H.fence + 0.06, p[1]], 0.06, STEEL, 6); }
      for (const [E, f] of [[P, 0.48], [Q, 0.48]]) {
        const O = E === P ? Q : P, L = Math.hypot(O[0] - E[0], O[1] - E[1]), at = (t) => { const x = E[0] + (O[0] - E[0]) * t, z = E[1] + (O[1] - E[1]) * t; return [x, nrGround(x, z), z]; };
        const a = at(0.03), b = at(f + 0.01), up = (p, h) => [p[0], p[1] + h, p[2]], l = L * f / 2.5;
        tile(mx, mz).quadO(up(a, 0.1), up(b, 0.1), up(b, H.gate), up(a, H.gate), WIRE[G[0]], [mx - (Q[1] - P[1]), (a[1] + b[1]) / 2 + 1, mz + (Q[0] - P[0])], [[0, 0], [l, 0], [l, v], [0, v]]);
        for (const [p, q] of [[up(a, 0.1), up(b, 0.1)], [up(a, H.gate), up(b, H.gate)], [up(a, 0.1), up(a, H.gate)], [up(b, 0.1), up(b, H.gate)], [up(a, 0.1), up(b, H.gate)]]) ouRod(g, p, q, 0.025, STEEL, 4);
      }
      st.gates++; st.gateAt.push(P[0], P[1], Q[0], Q[1]);
    }

    // the walls (no stub shorter than H.stub m between the places where nothing may stand)
    // near: the retaining wall at 2512-2524 m (right) and the tyre wall at 2414-2444 m (left) run over the game's barrier, which stands farther
    // out than the real one: of them the parts from 0.5 m behind it, however short (nothing stands where the cars can drive)
    for (const W of WALLS) {
      const near = W === WALLS[0] || W === WALLS[4], gap = near ? 0.5 : 1.5, stub = near ? 1 : H.stub, c = W[0], step = c === 1 ? 0.66 : c === 2 ? H.blockGap : near ? 0.5 : 2.5, len = []; let any = false, run = null, i = 0;
      pieces(W, step, (ax, az, bx, bz, acc, L) => { if (!free((ax + bx) / 2, (az + bz) / 2, gap)) run = null; else (run = run || [0])[0] += L; len.push(run); });
      pieces(W, step, (ax, az, bx, bz, acc, L) => {
        const x = (ax + bx) / 2, z = (az + bz) / 2, y = Math.min(nrGround(ax, az), nrGround(bx, bz)), rot = Math.atan2(bz - az, bx - ax);
        const R = len[i++]; if (!R || R[0] < stub) return;
        const g = scen.get(x, z); any = true;
        if (c === 0) box(g, x, y - 0.3, z, L + 0.02, H.wall + 0.3, 0.3, rot, CONC, CONCT);
        else if (c === 1) { const k = 0.9 + 0.25 * hash(x, z); cyl(g, x, y - 0.05, z, 0.32, H.tyre * (0.92 + 0.1 * hash(z, x)) + 0.05, 8, RUB.map(v => v * k), RUB.map(v => v * k * 0.8)); }
        else if (c === 2) box(g, x, y - 0.1, z, 0.5, H.block + 0.1, 0.5, rot, CONC, CONCT);
        else { for (const h of [0.35, 0.62]) box(g, x, y + h, z, L + 0.02, 0.18, 0.06, rot, STEEL, STEEL); box(g, ax, nrGround(ax, az) - 0.1, az, 0.1, H.rail + 0.1, 0.1, rot, POST, POST); }
      });
      if (any) st.walls++;
    }

    // the tree rows and the single trees: silver birches (js/world-harju.js's; OSM: broadleaved or no leaf type), in big chunks
    const TR = new IChunks(A.hjTreeGeo(2), matV, 480);
    const tree = (x, z) => {
      if (!free(x, z, 3)) return;
      const r = hash(x, z), h = 9 + 5 * hash(z, x), k = 0.94 + 0.12 * r;
      TR.add(x, nrGround(x, z) - 0.1, z, r * 6.283, h * (0.56 + 0.1 * r), h, [k, k, k * 0.97]); st.trees++;
    };
    for (const W of ROWS) { let first = true; pieces(W, H.treeGap, (ax, az, bx, bz) => { if (first) tree(ax, az); first = false; tree(bx, bz); }); }
    for (let i = 0; i + 1 < TREES.length; i += 2) tree(TREES[i], TREES[i + 1]);
    TR.addTo(root, true);

    // the small things
    const each = (P, f) => { for (let i = 0; i + 1 < P.length; i += 2) { const x = P[i], z = P[i + 1]; if (!free(x, z, 1.5)) continue; f(scen.get(x, z), x, nrGround(x, z), z); st.things++; } };
    each(LAMPS, (g, x, y, z) => {   // the post, an arm toward the circuit, the lamp
      const n = nrNear(x, z), i = Math.max(0, n.i), dx = T.px[i] - x, dz = T.pz[i] - z, d = Math.hypot(dx, dz) || 1, ex = x + dx / d * 1.3, ez = z + dz / d * 1.3;
      cyl(g, x, y - 0.1, z, 0.08, H.lamp + 0.1, 6, STEEL, STEEL); ouRod(g, [x, y + H.lamp, z], [ex, y + H.lamp + 0.2, ez], 0.04, STEEL, 4);
      box(g, ex, y + H.lamp + 0.14, ez, 0.6, 0.12, 0.24, Math.atan2(dz, dx), POST, STEEL);
    });
    each(HYDR, (g, x, y, z) => { cyl(g, x, y - 0.1, z, 0.11, 0.95, 8, RED, RED); box(g, x, y + 0.6, z, 0.42, 0.12, 0.12, 0, RED, RED); });
    each(CABS, (g, x, y, z) => { box(g, x, y - 0.1, z, 1, 1.3, 0.45, 0, CAB, CONCT); });
    const quad = (P) => { const L = Math.hypot(P[2] - P[0], P[3] - P[1]), D = Math.hypot(P[4] - P[2], P[5] - P[3]); return [(P[0] + P[4]) / 2, (P[1] + P[5]) / 2, L, D, Math.atan2(P[3] - P[1], P[2] - P[0])]; };
    // the container: its near side is 0.1 m behind the game's barrier, so it stands a little farther out (0.5 m, clear of the rail); level, down
    // to the lowest of its corners
    for (const P of BOX) {
      const [x0, z0, L, D, rot] = quad(P), n = nrNear(x0, z0), i = n.i, sd = n.lat < 0 ? -1 : 1; if (!free(x0, z0, 0.5)) continue;
      let push = 0; for (const k of [0, 2, 4, 6]) { const m = nrNear(P[k], P[k + 1]); if (m.i >= 0) push = Math.max(push, 0.5 - m.dd); }
      const x = x0 + (i < 0 ? 0 : T.nx[i] * sd * push), z = z0 + (i < 0 ? 0 : T.nz[i] * sd * push); let y = nrGround(x, z); const top = y + H.box;
      for (const k of [0, 2, 4, 6]) y = Math.min(y, nrGround(P[k] + x - x0, P[k + 1] + z - z0));
      box(scen.get(x, z), x, y - 0.05, z, L, top - y + 0.05, D, rot, BOXC, BOXC.map(v => v * 0.85)); st.things++;
    }
    // a flat roof on four posts, in its OSM outline. Behind the game's barrier: where the outline reaches over it (it stands farther out than the
    // real one), the roof hangs over it and the posts stand 0.5 m behind it. On the ground the cars drive on (the second, in the right run-off):
    // drawn where it is, at the road's height there, each post 5 % in from its corner: the track's def.pillars, solid for the cars (Track._pillars)
    for (const P of ROOFS) {
      const [x, z, L, D, rot] = quad(P), n0 = nrNear(x, z), inside = n0.i >= 0 && n0.dd < 0.5, y = inside ? n0.hn : nrGround(x, z);
      const g = scen.get(x, z); box(g, x, y + H.roof, z, L, 0.2, D, rot, ROOFC, ROOFC.map(v => v * 0.85));
      for (const k of [0, 2, 4, 6]) {
        let px, pz, t = 0.05; do { px = P[k] + (x - P[k]) * t; pz = P[k + 1] + (z - P[k + 1]) * t; t += 0.05; } while (!inside && t < 1 && nrNear(px, pz).i >= 0 && nrNear(px, pz).dd < 0.5);
        const yg = nrGround(px, pz) - 0.1; cyl(g, px, yg, pz, 0.07, y + H.roof + 0.1 - yg, 6, STEEL, STEEL);   // (each from its own ground into the slab)
      }
      st.things++; if (inside) st.roofIn = (st.roofIn || 0) + 1;
    }

    const mat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
    for (const g of tiles.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'ograje'; root.add(m); st.meshes++; }
    st.fenceM = Math.round(st.fenceM);
    return st;
  }
})();
