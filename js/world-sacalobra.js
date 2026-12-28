/* =========================================================================
   WORLD — Sa Calobra, Spain (docs/proge/sacalobra.md): the limestone by the road, in the shared world of the mountain passes
   (js/world-prelaz.js: PL_LOOK.sacalobra, its L.extra). The cliffs OpenStreetMap maps within ~220 m of the road (natural=cliff: the line
   along the top, the face on the right of the way) as grey limestone faces, the dark streaks the water leaves down them, ochre stains,
   the garrigue on their crests; the high ones broken up (the user's choice of 24. 12. 2026: ledges, cracks, an uneven crest, and the
   biggest boulders within 22 m of the road the same, L.crag); how high from the public elevation model (Copernicus DEM GLO-30: the drop across each line, a little more
   than half of it standing as rock, the rest left to the terrain's own slope). With them the dry-stone terraces (barrier=retaining_wall:
   a face of 1.2–2.2 m, as OSM gives no height; the level strip behind it) and the field walls (barrier=wall, ~1.2 m). Only to look at:
   nothing stands where a car can go (behind the stone walls along the road, 1.2 m past the barrier line; 7 m where none stands and the
   soft hills of def.hills go on, at the ends, by the plots); all in the scenery's own chunks, hardly a draw call more. Data: OSM (ODbL 1.0)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.sacalobra) return;
  const API = World.api;
  const { caGround, clamp, vrDist, vrNear } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); ST = null; EXC = null; CRAG.n = CRAG.plain = CRAG.t = 0; });   // (free the last build's grids at the next build, whichever world it is: O-1-31, 5)
  const LOOK = API.PL_LOOK.sacalobra;
  const CRACK = 0.14, CRAG_R = 1.9, CRAG_D = 22;   // (the share of a high face's steps with a crack)

  // the cliffs: [the drop by the DEM (m), x,z, x,z, …] (OSM natural=cliff: the line along the top, the face right of the way it is drawn)
  const CLIFF = [
    [26, 525.1,-107,499.8,-86.9,490.2,-58.5,488.3,-32.4,474.6,-8.2,450.7,11.5,413.9,38.9,401.1,39.8,385.5,50.3,372.6,48.5,354.7,57.7,316.6,57.7,267.9,17.4,249.1,18.8,228.4,37.1,201.8,61.8,173.3,71.8,137,80.1,107.6,85.1,81.9,93.8,54.4,110.3], // s≈-119 D
    [28, 249.1,18.8,222.5,25.2,175.6,49.9,153.6,47.6,119.1,47.6,96.2,31.6,90.7,44.4,63.6,49,25,61.8], // s≈-65 D
    [35, -84.2,-12.3,-84.3,0.4,-92.7,36.7,-84.6,63.5,-78.5,75.2], // s≈239 D
    [19, -64.8,198.5,-69,223.6,-64.6,234,-57,257.3,-62,266.5,-73.3,270.6,-74.9,259.1,-83.8,254.6,-99.5,258.5,-117.8,271.2,-126.9,279,-135.5,287,-140.7,302.4,-145.4,313.2,-147.7,323.4], // s≈579 L
    [16, 36.9,296,-13.6,312.4,-27.8,335.3,-39.3,343.1,-48.5,330.3,-80.2,349.5,-93,377.4,-111.4,375.1,-120.1,376.9,-161.9,408,-172.5,411.2], // s≈579 L
    [22, -69.6,465.2,-98.1,468.4,-110,477.6,-106.4,492.7], // s≈634 L
    [22, -6.2,460.6,-52.6,484.9,-74.7,481.2,-106.4,492.7,-126.1,503.6,-144.9,502.7,-159.6,505,-140.8,492.7,-123.8,485.3,-154.1,481.2,-168.8,485.8,-183.5,485.8,-205.1,484.4,-228.3,479.8], // s≈639 L
    [1, -223.9,424.5,-276.3,416.3,-286.4,421.3,-302.9,413.5,-319.4,425,-345.1,419.9], // s≈644 L
    [25, -181.7,279,-216.6,273.1,-238.1,255.3,-275.8,265.3,-287.3,272.6,-303.8,265.3,-324,290], // s≈654 L
    [33, -112.5,-176.9,-152.1,-107.2,-158.3,-89], // s≈1348 D
    [13, -92.1,-463.6,-98.4,-452.8,-97.4,-433.8,-107.8,-403.4,-114.6,-378.9,-128.5,-357.2,-143.8,-342.3,-163.4,-321.5], // s≈1448 D
    [38, -532,162.9,-544.9,139.1,-561.4,151.4,-570.1,161,-589,149.1,-599.1,145.5,-616.5,165.1,-629.8,168.8,-652.8,161,-667.5,165.6,-672.6,175.7,-692.3,178.4,-708.4,178,-724.4,192.1,-738.7,202.7], // s≈2502 L
    [28, -534.3,48.5,-571.5,53.5,-603.2,68.6,-621.1,72.8,-639.5,65.4,-661.1,73.7,-673.5,74.6], // s≈2572 D
    [30, -296,16.5,-328.1,11.5,-363.5,21.5,-364,64.5,-369.9,91.5,-387.8,140.9,-409,135,-420.4,176.6,-461.3,161.5,-510,153.3,-532,162.9,-552.9,257.8,-572.4,300.7,-607.3,298.5,-660.2,268.5,-713.4,228.3,-738.7,202.7,-790.6,194.9,-781.8,214.1,-813.5,237,-806.2,204.5,-813.5,178,-839.7,222.3,-879.2,202.2,-903.1,236,-920.1,250.2,-919.2,267.1,-951.3,263,-965.1,239.7,-987.1,234.7,-1003.6,243.4,-1009.6,283.6,-989,295.5,-985.4,310.8,-989.5,325.7,-1012.7,344.2,-1036.7,361.2,-1039.6,387.9,-1064.1,396.6,-1086.8,387.6,-1092.3,425.4,-1090.9,445.1,-1100.5,466.6,-1165.7,480.3,-1178.6,494,-1213,532.3,-1216.5,563.9], // s≈3310 L
    [13, -938.1,-88.3,-967.6,-107.9,-992.5,-133.8,-1002.9,-139.6,-1010.8,-138.6,-1025,-125.9,-1035.4,-116.2,-1052.7,-107.2], // s≈4000 D
    [12, -1197.8,-472.4,-1196.6,-506.4,-1180.1,-537.9,-1174,-574.9,-1153.9,-557.9,-1164.9,-591.9,-1164.9,-622.9,-1153.9,-645.9,-1152.1,-662.9,-1155.2,-679.3,-1139.3,-687.8], // s≈4429 L
    [13, -1090.7,-449.8,-1095.5,-468.4,-1093.4,-477.7,-1087.1,-479.5,-1085,-484.8], // s≈4509 L
    [20, -1098.5,-366.6,-1096.1,-386.1,-1108.1,-410.3,-1101.2,-419.6,-1100.3,-440], // s≈4509 D
  ];
  // the knot (Nus de sa Corbata, docs/proge/sacalobra.md): the outline of the ground inside the loop, the OSM road's line ~8.5 m inwards
  const KNOT = [-29.5,-59.2,-27.8,-64.8,-26.3,-69.7,-24.9,-75.8,-26.5,-82.3,-31.8,-86.2,-38.5,-85.9,-43.6,-81.7,-46.1,-75.8,-46.2,-69.9,-44.4,-64.7,-41.9,-59.6,-38.3,-53.7,-33.6,-55.4,-29.5,-59.2];
  // the terraces' retaining walls (OSM barrier=retaining_wall: the lower side on the right)
  const TERR = [
    [-1068.8,147.4,-1082.6,153],
    [-1078,137.6,-1094.5,135.7],
    [-1079.1,103.9,-1108.2,115.9],
    [-1076.9,117.7,-1102.8,123.6],
    [-1102.5,96.2,-1121,109.9],
    [-1108.5,75.4,-1126.5,86.3,-1145.2,100.5],
    [-1099.1,64.2,-1104.8,70.4],
    [-1126.3,72.8,-1153.1,88.2],
    [-1091.5,48.4,-1085.9,78.4],
    [-1141.4,62.7,-1157.1,70.2],
    [-1101.1,43.7,-1099,55.5,-1096.3,63.8],
    [-1102.2,30.8,-1103.1,43.3],
    [-1150.4,55.2,-1158.4,59.8],
    [-1112.1,32.5,-1111.7,52.7,-1119.4,54.4,-1127,58.8],
    [-1258.6,33.9,-1266.2,30],
    [-1211.5,8.7,-1246.1,10.9],
    [-1215.1,-0.3,-1249.1,2.4],
    [-1128.2,-19.7,-1124.2,5.7],
    [-1183.1,-15.3,-1194.3,-26.7,-1226.3,-8.2],
    [-1227.4,-3.8,-1252.8,-14.1],
    [-1221,-16.3,-1243.5,-18.1],
    [-1143.9,-38.3,-1150.9,-16],
    [-1211.7,-25,-1252.5,-26.3],
    [-1197.9,-31.6,-1210,-33.1],
    [-1092,-54.7,-1098.5,-35.3],
    [-1113.7,-52.6,-1115.4,-34.1,-1113.5,-21.6],
    [-1101.2,-65.9,-1107.5,-48.2],
    [-1205.1,-45,-1227.6,-41.9],
    [-1160.9,-60.8,-1164.1,-48.8,-1181.7,-54.5],
    [-1122.8,-77,-1131,-49.4],
    [-1227.4,-59.7,-1255.1,-54.9],
    [-1135.1,-77.6,-1140.8,-47.2],
    [-1150.4,-76.5,-1150.7,-42.6,-1159.4,-27.7],
    [-1176,-82.3,-1186.9,-78.5],
    [-1208.3,-76.4,-1233.3,-85],
    [-1232.8,-70.1,-1256.7,-75.3],
    [-1226.5,-76,-1242.5,-83.5,-1253.2,-89.7],
    [-1148.4,-153.2,-1157.4,-135.3,-1155.9,-127.6,-1143.7,-99.1],
    [-1109.1,-109.2,-1108.5,-91.6,-1106.4,-71.7],
    [-1113.9,-114.2,-1115.4,-98.7],
    [-1169.9,-103.5,-1171.2,-97.5,-1171.2,-82.7,-1169.2,-71.8,-1187.6,-63.2],
    [-1138.6,-120.1,-1138,-87.9],
    [-1180.1,-114.2,-1182.1,-91.1],
    [-1127.2,-131.5,-1122.4,-93],
    [-1176.4,-138.6,-1180.5,-135,-1180.9,-129.2,-1178.2,-122.6],
    [-1163,-181.4,-1165.5,-166.7,-1164.1,-153.2],
    [-1172,-182.1,-1174.5,-163.6,-1173.3,-151.8],
    [-1150.9,-198.1,-1155.1,-169.3,-1151.5,-155.3],
    [-1110.1,-169.5,-1112.1,-158.3,-1112.6,-149.7],
    [-1119.4,-172.6,-1123.5,-161.9],
    [-1139.6,-191.4,-1138.8,-185.7,-1132.9,-171.8],
    [-923.5,-116.7,-957.9,-145],
    [-925.9,-131.4,-963.6,-172.8],
    [-961.6,-178.1,-977.9,-193.7],
    [-1061.9,-257.9,-1073.4,-216.9],
    [-1163.2,-209.3,-1165.1,-186.1],
    [-1168.9,-210.9,-1171.2,-205.9,-1167.9,-194.7],
    [-996.3,-343.2,-1011.8,-359.2],
    [-978.2,-334.3,-1002.3,-362.2],
    [-960.7,-310,-979.9,-326.5],
    [-910.2,-275.7,-952.8,-306.3],
    [-906.8,-171.1,-924.6,-187.3,-948.4,-203.6],
    [-899.5,-185.1,-932.6,-210.6,-938.5,-213.2],
    [-911.2,-138.2,-945.8,-173.1],
    [-907.2,-151.8,-925.7,-174.4],
    [-894,-141.5,-900.6,-163.8],
    [-884.3,-139.7,-885.9,-159.7],
    [-852.6,-152.4,-853,-156.6,-866,-178.1],
    [-847.1,-164.3,-854.6,-181.4],
    [-864.1,-152.9,-873.7,-167.8],
    [-902.6,-557.2,-929.3,-611.4,-934.4,-628.8,-943.2,-653.5,-952.9,-676.9,-952.4,-695.4,-955.4,-725.4,-953.2,-737.8,-951.1,-748.4],
    [-849.2,-608.4,-859,-580.7],
  ];
  // the field walls (OSM barrier=wall)
  const WALL = [
    [249.1,389,161.7,288.9,116.3,216.8,109.8,206.8],
    [-666.2,882.1,-663.4,878.4,-659,870.6,-636.2,835.4,-624.5,793.1,-588.5,757.2,-561.8,722.5,-512.9,684.9,-496.1,660,-403.7,572.6,-307.2,539,-228.3,479.8,-206.9,467.5,-199.8,456.7,-194.6,449.9,-183.4,412.2,-157.8,363],
    [-1168.2,38.7,-1148.3,36.4,-1118.8,30.5,-1094.2,23.1],
    [-1178,40,-1223.2,45.9],
    [-985,-183.7,-978.3,-200.6,-995.8,-246.5,-1008.2,-250.7,-1011.8,-253.3],
    [-891.7,-117.8,-884.9,-125,-821.3,-173.6],
    [-785.3,-285.1,-785.8,-281.4,-791.1,-264.2],
    [-786.4,-318,-781.4,-333.3,-778.1,-364.5,-780.1,-399,-775.8,-424.2,-764.9,-463.5,-761.5,-482.6,-761.1,-487.4,-765.1,-498.2],
    [-831.3,-665.5,-836.7,-678.2,-840.1,-710.6,-845.6,-739.7,-855.8,-751.9,-861,-765.9,-874.8,-784.4],
  ];

  const hsh = (a, b) => { let h = Math.imul((a | 0) ^ 0x27d4eb2d, 0x9e3779b1) ^ Math.imul(((b | 0) + 0x165667b1) | 0, 0x85ebca77); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
  const n1 = (s, k) => { const i = Math.floor(s), f = s - i, u = f * f * (3 - 2 * f); return hsh(i, k) * (1 - u) + hsh(i + 1, k) * u; };   // (value noise along a line, 0..1)
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

  // a line (flat x, z, … from index o) at an even step, with its tangent: [{ x, z, s, tx, tz }], .tot its length
  function resample(a, o, step) {
    const P = [], out = [];
    for (let k = o; k + 1 < a.length; k += 2) { const q = [a[k], a[k + 1]], l = P[P.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.05) P.push(q); }
    if (P.length < 2) return out;
    const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    const tot = L[L.length - 1], n = Math.max(1, Math.round(tot / step));
    for (let q = 0, g = 0; q <= n; q++) {
      const s = tot * q / n; while (g < P.length - 2 && L[g + 1] < s) g++;
      const f = clamp((s - L[g]) / (L[g + 1] - L[g] || 1), 0, 1);
      out.push({ x: P[g][0] + (P[g + 1][0] - P[g][0]) * f, z: P[g][1] + (P[g + 1][1] - P[g][1]) * f, s, tx: 0, tz: 0 });
    }
    for (let q = 0; q < out.length; q++) { const A = out[Math.max(0, q - 1)], B = out[Math.min(out.length - 1, q + 1)], dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz) || 1; out[q].tx = dx / l; out[q].tz = dz / l; }
    out.tot = tot; return out;
  }
  // the runs of a line's stations that stand (null: dropped), each station given e: how far (m) to the nearer end of its run
  function runs(S, min) {
    for (let q = 0; q < S.length;) {
      if (!S[q]) { q++; continue; } let j = q; while (j < S.length && S[j]) j++;
      if (j - q < min) for (let k = q; k < j; k++) S[k] = null;
      else for (let k = q; k < j; k++) S[k].e = Math.min(S[k].s - S[q].s, S[j - 1].s - S[k].s);
      q = j;
    }
  }

  // the room the road keeps past its barrier line: 1.2 m where a stone wall stands along it; 7 m where none does (under a steep hill, as
  // world-prelaz.js's railNeed decides it, where the soft hills of def.hills go on 6 m; the ends; by the plots and the buildings)
  let ST = null, iS0 = 0, iS1 = 0, EXC = null;
  function steepRuns() {
    const N = T.N, m = Math.round(16 / T.ds), st = [new Uint8Array(N), new Uint8Array(N)];
    for (const side of [-1, 1]) {
      const a = st[side > 0 ? 1 : 0];
      for (let i = 0; i < N; i++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], gAt = (d) => { const o = side * (bar + d); return caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]; };
        a[i] = gAt(3) > -0.6 && gAt(8) > 1.5 && gAt(12) > 3.5 ? 1 : 0;
      }
      for (let i = 0; i < N;) { if (!a[i]) { i++; continue; } let j = i; while (j < N && a[j]) j++; if (j - i < m) for (let k = i; k < j; k++) a[k] = 0; i = j; }
    }
    return st;
  }
  function push(x, z) {   // null: clear of the road; else [how far still, ax, az]: the way out
    const r = vrNear(x, z); if (r.i < 0) return null;
    const i = r.i, dd = r.dd, side = r.lat > 0 ? 1 : -1, bar = side > 0 ? T.br[i] : T.bl[i];
    const soft = ST[side > 0 ? 1 : 0][i] || i < iS0 || i > iS1 || EXC(T.px[i] + T.nx[i] * side * bar, T.pz[i] + T.nz[i] * side * bar);
    const need = soft ? 7 : 1.2;
    return dd >= need ? null : [need - dd + 0.3, T.nx[i] * side, T.nz[i] * side];
  }

  // the cliffs: per station (every ~3.2 m along the line) a column of points from the foot (buried 1.5 m) up the face, leaning back a
  // little, to the crest; then a shoulder and the crest's back into the slope (till the ground comes up to it, at most 10.5 m,
  // never toward the road; where it does not, its back falls to the ground, bare rock). A station too near the road moves away from it (at
  // most 14 m), else it drops; the faces taper to the ends of a run.
  // The user's choice b, 24. 12. 2026 (broken rock, not smooth faces cut level): a face of 6 m and more has a station every 2.1 m, a
  // ledge (two from 10 m: the wall under it, the ledge, the wall above; how high and how wide a ledge is changes along the face, in
  // places none), cracks (two stations more inside a step: the groove set back into the rock and its top lower, a dark cleft down the
  // face and a notch in the crest) and an uneven crest (the top edge a fifth of the height up and down from station to station, the
  // shoulder a block of up to 1.3 m). All of it inside the outline it had: no point farther out than the foot, which stands where it stood
  function cliffs(scen, st) {
    const R = LOOK.rockCols, warm = LOOK.rockWarm, lich = LOOK.lichen, shrub = LOOK.shrub, rows = [0, 0.38, 0.72, 1];
    CLIFF.forEach((c, ci) => {
      const H0 = clamp(c[0] * 0.55, 4, 18), big = H0 >= 6, nl = H0 >= 10 ? 2 : 1, pts = resample(c, 1, big ? 2.1 : 3.2), clear = (x, z, nx, nz) => { for (const o of [1.4, 0, -0.18 * H0 * 1.25]) if (push(x + nx * o, z + nz * o)) return false; return !EXC(x, z); };
      const S = pts.map((p) => {
        const nx = -p.tz, nz = p.tx;   // (the face: right of the way)
        if (vrDist(p.x, p.z) > LOD.cap(260)) return null;
        let ox = 0, oz = 0, ok = false;
        for (let it = 0; it < 4 && !ok; it++) {
          let w = null;
          for (const o of [1.4, 0, -0.18 * H0 * 1.25]) { const q = push(p.x + nx * o + ox, p.z + nz * o + oz); if (q && (!w || q[0] > w[0])) w = q; }
          if (!w) ok = true; else { ox += w[1] * w[0]; oz += w[2] * w[0]; }
        }
        if (!ok || Math.hypot(ox, oz) > 14 || EXC(p.x + ox, p.z + oz)) { st.dropped++; return null; }
        if (ox || oz) st.moved++;
        return { x: p.x + ox, z: p.z + oz, s: p.s, nx, nz, e: 0 };
      });
      runs(S, 3);
      // the cracks: in a step well inside a run, a lip and the groove behind it (set back 1–2.2 m, where the rock has that room)
      if (big) for (let q = S.length - 2; q >= 0; q--) {
        const A = S[q], B = S[q + 1]; if (!A || !B || Math.min(A.e, B.e) < 7 || hsh(Math.round(A.s * 10), ci * 43 + 11) > CRACK) continue;
        const at = (f, back) => { let nx = A.nx + (B.nx - A.nx) * f, nz = A.nz + (B.nz - A.nz) * f; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
          return { x: A.x + (B.x - A.x) * f - nx * back, z: A.z + (B.z - A.z) * f - nz * back, s: A.s + (B.s - A.s) * f, nx, nz, e: Math.min(A.e, B.e), g: back }; };
        const lip = at(0.3, 0), gr = at(0.52, 1 + 1.2 * hsh(Math.round(A.s * 10), ci * 43 + 12));
        if (!clear(gr.x, gr.z, gr.nx, gr.nz)) continue;
        S.splice(q + 1, 0, lip, gr); st.cracks++;
      }
      const N = big ? 4 + nl : 4;
      for (const A of S) {
        if (!A) continue;
        const { x, z, nx, nz } = A, u = clamp(A.e / 12, 0, 1), k10 = Math.round(A.s * 10), h = (k) => hsh(k10, ci * 31 + k);
        let H = H0 * (0.12 + 0.88 * u * u * (3 - 2 * u)) * (0.75 + 0.5 * n1(A.s / 9, ci * 7 + 1));
        H *= 1 + u * ((n1(A.s / 4.3, ci * 29 + 2) - 0.5) * 0.24 + (h(20) > 0.7 ? 0.08 : h(20) < 0.2 ? -0.07 : 0)) - (A.g ? 0.16 : 0);   // (the crest up and down; a crack's top lower)
        const g0 = caGround(x, z), gF = caGround(x + nx * 1.4, z + nz * 1.4);
        let yT = g0 + H, cap = false;
        const r = vrNear(x, z); if (r.i >= 0 && (T.px[r.i] - x) * nx + (T.pz[r.i] - z) * nz < 0 && yT > T.hy[r.i] - 0.9) { yT = T.hy[r.i] - 0.9; cap = true; }   // (a road along the top: the rock not above it)
        H = Math.max(0.6, yT - g0); yT = g0 + H;
        const yF = Math.min(g0, gF) - 1.5, lean = 0.18 * H, D = 1.4 + lean, Ht = yT - yF, V = [], at = (o, y) => [x + nx * o, y, z + nz * o];
        if (big) {
          // the ledges: the one at 0.3–0.6 of the height, of two the lower at 0.18–0.38 and the upper at 0.56–0.76; together up to 0.62 of
          // the way the face leans back (the walls the steeper for it)
          const W = [], jy = Math.min(1, Ht / 9); let ws = 0, wd = 0, tb = 0;
          for (let i = 0; i < nl; i++) { W.push(clamp((n1(A.s / 7.5, ci * 59 + 6 + i * 5) - 0.3) * 1.5, 0, 0.62 / nl) * u); ws += W[i]; }
          const sl = D * (1 - ws); A.w = [];
          V.push(at(1.4, yF));
          for (let i = 0; i < nl; i++) {
            const te = nl === 1 ? 0.3 + 0.3 * n1(A.s / 19, ci * 53 + 4) : i ? 0.56 + 0.2 * n1(A.s / 17, ci * 53 + 9) : 0.18 + 0.2 * n1(A.s / 19, ci * 53 + 4);
            V.push(at(Math.min(1.4, 1.4 - sl * te - D * wd + 0.5 * (h(23 + i * 4) - 0.5)), yF + Ht * te + 0.6 * jy * (h(24 + i * 4) - 0.5)));
            tb = te + 0.03 + 0.04 * h(21 + i * 4); wd += W[i]; A.w.push(D * W[i]);
            V.push(at(1.4 - sl * tb - D * wd, yF + Ht * tb + 0.5 * jy * (h(25 + i * 4) - 0.5)));
          }
          if (nl === 1) { const o2 = 1.4 - sl * tb - D * wd, t3 = tb + (1 - tb) * (0.4 + 0.25 * h(22)); V.push(at(clamp(o2 - sl * (t3 - tb) + 0.9 * (h(26) - 0.5), -lean, o2), yF + Ht * t3 + 0.8 * jy * (h(27) - 0.5))); }
          V.push(at(-lean, yT));
        } else for (let k = 0; k < 4; k++) {
          const t = rows[k], j = k === 1 || k === 2 ? 1 : 0, a = (hsh(k10, ci * 31 + k) - 0.5) * j, b = (hsh(k10, ci * 37 + k) - 0.5) * j;
          V.push(at(1.4 - D * t + a * 1.2, k ? yF + Ht * t + b * 0.8 : yF));
        }
        const tx = x - nx * lean, tz = z - nz * lean;
        let bk = 0, yE = null;
        for (let d = 1.5; d <= 10.5; d += 1.5) { const qx = tx - nx * d, qz = tz - nz * d; if (push(qx, qz)) break; bk = d; const g = caGround(qx, qz); if (g >= yT - 0.3) { yE = g - 0.25; break; } }
        if (bk < 1.5) bk = 1.2;
        const ex = tx - nx * bk, ez = tz - nz * bk, sh = Math.min(1.6, bk * 0.4) * (big ? 0.7 + 0.6 * h(28) : 1);
        A.flat = yE != null;   // (the crest runs into the slope behind; else its back falls to the ground, bare rock)
        if (yE == null) yE = caGround(ex, ez) - 0.5;
        const blk = big && !cap && !A.g ? 1.3 * u * h(29) * h(29) : 0.35 * hsh(k10, ci * 41);   // (the shoulder: a block on the crest)
        V.push([tx - nx * sh, yT + 0.2 + blk, tz - nz * sh], [ex, yE, ez]);
        A.V = V;
      }
      for (let q = 0; q + 1 < S.length; q++) {
        const A = S[q], B = S[q + 1]; if (!A || !B) continue;
        const sm = (A.s + B.s) / 2, g = scen.get((A.x + B.x) / 2, (A.z + B.z) / 2), base = R[Math.floor(hsh(Math.round(sm / 7), ci * 13) * R.length)];
        const streak = (0.8 + 0.2 * n1(sm / 2.3, ci * 17 + 3)) * (A.g || B.g ? 0.72 : 1), ochre = clamp((n1(sm / 15, ci * 19 + 5) - 0.55) * 3, 0, 0.7), kq = Math.round(sm * 10);
        const inside = [(A.V[1][0] + B.V[1][0]) / 2 - (A.nx + B.nx) * 4, (A.V[1][1] + B.V[1][1] + A.V[2][1] + B.V[2][1]) / 4, (A.V[1][2] + B.V[1][2]) / 2 - (A.nz + B.nz) * 4];
        for (let k = 0; k + 1 < N; k++) {
          const li = big && (k & 1) && k < 2 * nl ? (k - 1) / 2 : -1, led = li < 0 ? 0 : clamp((A.w[li] + B.w[li]) / 2, 0, 1);   // (a ledge's top: lighter, lichen and a little of the garrigue)
          const col = led ? mul(mix(mix(base, lich, 0.35 * led), shrub, 0.22 * led * hsh(kq, ci * 61 + k)), streak * (0.95 + 0.13 * led))
            : mul(mix(base, warm, ochre * (k === 0 || k === N - 2 ? 0.6 : 1)), streak * (k === 0 ? 0.8 : k === N - 2 ? 1.04 : 0.9 + 0.06 * hsh(kq, ci * 71 + k)));
          if (hsh(kq, ci * 67 + k) < 0.5) g.quadO(A.V[k], B.V[k], B.V[k + 1], A.V[k + 1], col, inside); else g.quadO(B.V[k], B.V[k + 1], A.V[k + 1], A.V[k], col, inside);   // (the quad cut either way: facets, not a grid)
        }
        // the crest: the rock's own grey with lichen; where it runs into the slope, a little of the garrigue on it, else its back bare rock
        const crest = mul(mix(base, lich, 0.35), A.g || B.g ? 0.7 : 1), green = clamp((n1(sm / 11, ci * 23 + 7) - 0.45) * 1.2, 0, 0.35), bare = mul(mix(base, lich, 0.2), 0.9);
        const backA = A.flat ? mix(crest, shrub, green) : bare, backB = B.flat ? mix(crest, shrub, green) : bare;
        g.quadUp(A.V[N - 1], B.V[N - 1], B.V[N], A.V[N], [crest, crest, crest, crest]);
        g.quadUp(A.V[N], B.V[N], B.V[N + 1], A.V[N + 1], [crest, crest, backB, backA]);
        st.faceM += B.s - A.s; st.faceT += 2 * (N + 1);
      }
      st.cliffs++; if (big) st.big++;
    });
  }

  // the crags and the big blocks by the road (js/world-prelaz.js builds them: L.crag gives it this in place of World's plain 7-sided
  // block, for a stone at least 1.9 m in half-width within 22 m of the road: CRAG_R, CRAG_D). The user's choice b, 24. 12. 2026: broken rock. The plain
  // block's three rings (the same random numbers in the same order: all else stays where it stood), then between each two points of a
  // ring one more, the middle of the edge drawn in toward the stone's axis (two of the seven sides deep: cracks, dark down the stone), a
  // ledge between the middle ring and the top, the top's edge uneven. No point outside the plain block's outline
  const CRAG = { n: 0, plain: 0, t: 0 };
  function crag(g, cx, cy, cz, rx, ry, rz, rot, col, r_, jit, flat) {
    const c = Math.cos(rot), s = Math.sin(rot), yb = cy - 0.4 * ry, yt = cy + (flat == null ? 0.6 : flat) * ry, ym = yb + (yt - yb) * 0.52, n = 7;
    const ring = (y, f) => { const out = []; for (let k = 0; k < n; k++) { const a = (k + (r_() - 0.5) * 0.5) / n * Math.PI * 2, kk = f * (1 + (r_() - 0.5) * jit), lx = Math.cos(a) * rx * kk, lz = Math.sin(a) * rz * kk; out.push([cx + lx * c - lz * s, y + (r_() - 0.5) * jit * ry * 0.3, cz + lx * s + lz * c]); } return out; };
    const B = ring(yb, 0.86), M = ring(ym, 1.0), U = ring(yt, 0.6);
    const k0 = Math.round(cx * 9), k1 = Math.round(cz * 9), h = (a, b) => hsh(k0 + a * 131, k1 + b * 17), c1 = Math.floor(h(1, 1) * n), c2 = (c1 + 3 + Math.floor(h(1, 2) * 2)) % n;
    const sd = [];   // (the side each ring point starts: the two cracked sides get a point in the middle, drawn in toward the axis, the other five stay one face wide: nine points a ring)
    const fine = (R, ri) => { const out = []; sd.length = 0; for (let q = 0; q < n; q++) { const a = R[q], b = R[(q + 1) % n]; out.push(a); sd.push(q); if (q !== c1 && q !== c2) continue;
      const d = 0.2 + 0.12 * h(q, ri + 20), mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2; out.push([mx + (cx - mx) * d, (a[1] + b[1]) / 2 + (h(q, ri + 40) - 0.5) * 0.12 * ry, mz + (cz - mz) * d]); sd.push(q); } return out; };
    const B2 = fine(B, 1), M2 = fine(M, 2), U2 = fine(U, 3), m = M2.length, S1 = [], S2 = [], hT = yt - ym;
    for (let i = 0; i < m; i++) {   // (the ledge: its edge a quarter to four tenths of the way in from the middle ring to the top's, its back up to 0.85; in places none)
      const f1 = 0.22 + 0.16 * h(i, 5), w = clamp((h(i, 6) - 0.3) * 1.2, 0.04, 0.45), f2 = f1 + w, y = M2[i][1] + (U2[i][1] - M2[i][1]) * (0.3 + 0.3 * h(i, 7));
      S1.push([M2[i][0] + (U2[i][0] - M2[i][0]) * f1, y, M2[i][2] + (U2[i][2] - M2[i][2]) * f1]); S2.push([M2[i][0] + (U2[i][0] - M2[i][0]) * f2, y + 0.06 * hT, M2[i][2] + (U2[i][2] - M2[i][2]) * f2]);
      U2[i] = [U2[i][0], U2[i][1] + (h(i, 8) - 0.6) * 0.3 * hT, U2[i][2]];   // (the top's edge up and down)
    }
    const inn = [cx, (yb + yt) / 2, cz], top = [cx + (h(2, 1) - 0.5) * 0.3 * rx * 0.6, yt + (h(2, 2) - 0.3) * 0.22 * hT, cz + (h(2, 3) - 0.5) * 0.3 * rz * 0.6];
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, q = sd[i], dark = q === c1 || q === c2 ? 0.7 : 1, sh = (k, b) => mul(col, k * dark * (0.93 + 0.14 * h(i, b)));
      const Q = (a, b, k, bi) => { if (h(i, bi + 30) < 0.5) g.quadO(a[i], a[j], b[j], b[i], sh(k, bi), inn); else g.quadO(a[j], b[j], b[i], a[i], sh(k, bi), inn); };
      Q(B2, M2, 0.82, 11); Q(M2, S1, 0.95, 12); Q(S2, U2, 0.93, 14);
      const cs = sh(1.1, 13); g.quadUp(S1[i], S1[j], S2[j], S2[i], [cs, cs, cs, cs]);
      const ct = sh(1.12, 15); g.triUp(U2[i], U2[j], top, [ct, ct, ct]);
    }
    CRAG.n++; CRAG.t += 9 * m;
  }
  LOOK.crag = (rx, x, z) => { if (rx >= CRAG_R && vrDist(x, z) <= CRAG_D) return crag; CRAG.plain++; return null; };

  // the knot's low limestone mound: closed all the way round (rings from the foot, buried in the elevation model's ground: a broken face, a ledge,
  // a second face, the top; no back, no gap), behind the walls; light grey rock below, lichen and a little garrigue on top
  function knot(scen, st) {
    const R = LOOK.rockCols, cx = -35.7, cz = -71, P = resample(KNOT, 0, 5.6), RING = [[1, 0], [0.88, 0.5], [0.6, 0.56], [0.46, 1]], g = scen.get(cx, cz);
    if (Math.hypot(P[0].x - P[P.length - 1].x, P[0].z - P[P.length - 1].z) < 2.8) P.pop();   // (the outline ends where it starts)
    const n = P.length, H = 3, topY = caGround(cx, cz) + H, inside = [cx, topY - H - 3, cz], c = (k, q) => {
      const base = mix(R[Math.floor(hsh(q, 71) * R.length)], R[0], k > 2 ? 1 : 0.5);
      const e = k > 2 ? 0 : clamp((P[q].x - cx) / 7 + (P[q].z - cz) / 22, 0, 1) * (1 - 0.2 * k);   // (the side away from the sun: warmer, lighter stone, so that it is no dark face)
      return mul(mix(mix(mix(base, LOOK.rockWarm, e), LOOK.lichen, 0.12 * k), LOOK.shrub, k < 2 ? 0 : k > 2 ? 0.25 : 0.1 + 0.25 * hsh(q, 90 + k)), k > 2 ? 1 : 1.12 - 0.05 * k + 0.12 * hsh(q, 80 + k) + 0.45 * e);
    };
    const V = RING.map(([r, h], k) => P.map((p0, q) => {   // (every other ring turned by half a step: facets, not spokes)
      const p1 = P[(q + 1) % n], w = k % 2 / 2, p = { x: p0.x + (p1.x - p0.x) * w, z: p0.z + (p1.z - p0.z) * w };
      let f = r * (k ? 0.8 + 0.18 * hsh(q >> 1, 60 + (k > 2 ? 1 : 0)) + 0.12 * hsh(q, 60 + k) : 1), x, z;   // (blocks two faces wide stand forward and back)
      for (let it = 0; it < 12; it++, f *= 0.96) { x = cx + (p.x - cx) * f; z = cz + (p.z - cz) * (k ? 0.25 + 0.75 * f : f); const v = vrNear(x, z); if (v.i < 0 || v.dd >= 1.2) break; }
      const y0 = caGround(x, z);
      return [x, k ? y0 + (topY - y0) * (k < 3 ? h * (0.72 + 0.4 * hsh(q >> 1, 51) + 0.1 * hsh(q, 50 + k)) : 0.68 + 0.42 * hsh(q >> 1, 55)) : y0 - 0.6, z];
    }));
    const C = RING.map((_, k) => P.map((_p, q) => c(k, q))), top = [cx, topY + 0.05, cz], cT = c(3, n);
    for (let q = 0; q < n; q++) {
      const j = (q + 1) % n;
      for (let k = 0; k < 3; k++) { const o = [[k, q], [k, j], [k + 1, j], [k + 1, q]]; if (k % 2 === 0) o.push(o.shift()); g.quadO(...o.map(([a, b]) => V[a][b]), null, inside, null, o.map(([a, b]) => mul(C[a][b], 0.8 + 0.26 * hsh(q, 30 + k) + (k === 1 ? 0.06 : 0)))); }   // (each face its own tone, the ledge the lightest: broken rock, not one sheet)
      g.triO(V[3][q], V[3][j], top, ...[C[3][q], inside, C[3][j], cT].map((v) => v === inside ? v : mul(v, 0.8 + 0.3 * hsh(q >> 1, 34))));
    }
    st.knot = n;
  }

  // the terraces: the dry-stone face (leaning back a tenth) from the lower ground up 1.2–2.2 m, the level strip behind it back till the slope
  // comes up to it (at most 9 m); the high side the way the elevation model has it (a line drawn the wrong way turned round)
  function terraces(scen, st) {
    const R = LOOK.rockCols, soil = [0.56, 0.49, 0.38], dry = LOOK.grassDry;
    TERR.forEach((c, ci) => {
      const pts = resample(c, 0, 2); if (pts.length < 2) return;
      let up = 0; for (const p of pts) up += caGround(p.x + p.tz * 5, p.z - p.tx * 5) - caGround(p.x - p.tz * 5, p.z + p.tx * 5);
      const fl = up < -0.3 * pts.length ? -1 : 1;
      const S = pts.map((p) => {
        const nx = -p.tz * fl, nz = p.tx * fl;
        if (vrDist(p.x, p.z) > LOD.cap(240) || EXC(p.x, p.z)) return null;
        const hw = 1.2 + 1.0 * n1(p.s / 14, ci * 11 + 2), gL = caGround(p.x + nx * 0.6, p.z + nz * 0.6), yT = gL + hw, lean = 0.1 * hw;
        const fx = p.x + nx * 0.3, fz = p.z + nz * 0.3, tx = p.x - nx * lean, tz = p.z - nz * lean;
        if (push(fx, fz) || push(tx, tz)) return null;
        let bk = 0, yE = null;
        for (let d = 1; d <= 9; d++) { const qx = tx - nx * d, qz = tz - nz * d; if (push(qx, qz)) break; bk = d; const g = caGround(qx, qz); if (g >= yT - 0.05) { yE = g - 0.08; break; } }
        if (bk < 1) return null;
        const ex = tx - nx * bk, ez = tz - nz * bk; if (yE == null) yE = Math.min(yT, caGround(ex, ez)) - 0.3;
        return { x: p.x, z: p.z, s: p.s, nx, nz, e: 0, V: [[fx, gL - 0.5, fz], [tx, yT, tz], [ex, yE, ez]] };
      });
      runs(S, 2);
      for (let q = 0; q + 1 < S.length; q++) {
        const A = S[q], B = S[q + 1]; if (!A || !B) continue;
        const g = scen.get((A.x + B.x) / 2, (A.z + B.z) / 2), sm = Math.round((A.s + B.s) / 2), stone = mul(R[Math.floor(hsh(sm, ci * 7 + 3) * R.length)], 0.8 + 0.12 * hsh(sm, ci * 5));
        const inside = [(A.x + B.x) / 2 - (A.nx + B.nx) * 3, (A.V[0][1] + A.V[1][1]) / 2, (A.z + B.z) / 2 - (A.nz + B.nz) * 3];
        g.quadO(A.V[0], B.V[0], B.V[1], A.V[1], stone, inside);
        const strip = mix(soil, dry, 0.25 + 0.5 * n1(sm / 9, ci * 3 + 1)), edge = mix(stone, strip, 0.5);
        g.quadUp(A.V[1], B.V[1], B.V[2], A.V[2], [edge, edge, strip, strip]);
        st.terraceM += B.s - A.s;
      }
    });
  }

  // the field walls: dry stone ~1.2 m high, 0.64 m thick at the foot, a little narrower at the top, following the ground; closed at the ends
  function walls(scen, st) {
    const R = LOOK.rockCols;
    WALL.forEach((c, ci) => {
      const pts = resample(c, 0, 2); if (pts.length < 2) return;
      const S = pts.map((p) => {
        const nx = -p.tz, nz = p.tx;
        if (vrDist(p.x, p.z) > LOD.cap(220) || EXC(p.x, p.z) || push(p.x + nx * 0.32, p.z + nz * 0.32) || push(p.x - nx * 0.32, p.z - nz * 0.32)) return null;
        const g = Math.min(caGround(p.x + nx * 0.32, p.z + nz * 0.32), caGround(p.x - nx * 0.32, p.z - nz * 0.32)), y1 = caGround(p.x, p.z) + 1.05 + 0.25 * n1(p.s / 6, ci * 5 + 1);
        return { x: p.x, z: p.z, s: p.s, e: 0, V: [[p.x + nx * 0.32, g - 0.4, p.z + nz * 0.32], [p.x + nx * 0.24, y1, p.z + nz * 0.24], [p.x - nx * 0.24, y1, p.z - nz * 0.24], [p.x - nx * 0.32, g - 0.4, p.z - nz * 0.32]] };
      });
      runs(S, 2);
      for (let q = 0; q + 1 < S.length; q++) {
        const A = S[q], B = S[q + 1]; if (!A || !B) continue;
        const g = scen.get((A.x + B.x) / 2, (A.z + B.z) / 2), sm = Math.round((A.s + B.s) / 2), stone = mul(R[Math.floor(hsh(sm, ci * 7 + 9) * R.length)], 0.78 + 0.14 * hsh(sm, ci * 3 + 1)), cap = mul(stone, 1.12);
        const inside = [(A.x + B.x) / 2, (A.V[0][1] + A.V[1][1]) / 2, (A.z + B.z) / 2];
        g.quadO(A.V[0], B.V[0], B.V[1], A.V[1], stone, inside);
        g.quadO(A.V[3], B.V[3], B.V[2], A.V[2], stone, inside);
        g.quadUp(A.V[1], B.V[1], B.V[2], A.V[2], [cap, cap, cap, cap]);
        for (const [E, F] of [[A, S[q - 1]], [B, S[q + 2]]]) if (!F) g.quadO(E.V[0], E.V[1], E.V[2], E.V[3], stone, [(A.x + B.x) / 2, E.V[1][1] - 0.6, (A.z + B.z) / 2]);
        st.wallM += B.s - A.s;
      }
    });
  }

  // NIZKA, the vertex budget (900 thousand; a review's whole lap, 24. 12. 2026: over it at the knot). Three things no eye tells at their
  // distance, this track's alone: 1. the pasture's small stones and cushions (js/world-prelaz.js, the plants' material; not its boulders) past 60 m each an
  // octahedron in its box, with the trees' own LOD (API.treeLod: a chunk wholly past 60 m of the camera; a stone of 0.2 to 0.6 m is a
  // few pixels there); 2. the pasture's tufts of grass past the same 60 m with three blades for nine, each three times as wide at its
  // foot (the same area of grass); 3. the roadside's tufts and cushions (js/world-chase-bt6.js softScen: 256 m chunks named 'rob', never
  // hidden) in the list Render hides by distance, as the pasture's tufts beside them are: a chunk gone only when all of it is past the
  // detail's distance (its own sphere). A second review (driving, every step counted: over it between 190 and 240 m) added: 4. of each such
  // chunk only what is within the detail's distance (the whole chunk was drawn for one near corner): its triangles listed twice in one
  // index, in strips of 16 m across x and then across z, each frame the strips whose box is in reach, of the shorter of the two lists,
  // as one draw range, so one mesh and one call as before (cells as meshes of their own, the first try: 15 to 20 calls more, over the
  // 300 at night in a crowd at the hairpins); 5. the road's dark edges and the painted tyre marks (World's 'ao' and 'tyremarks', laid
  // after the look, so listed at the first frame) hidden by distance as well; 6. the small stones hidden 45 m nearer than the list's
  // distance (octahedra of a pixel or two there). FAR: the chunks of each (cells: the strips), in Render.world.sacalobra.far. Off with ?lodd=0, as the trees'
  const FAR = { stones: 0, tufts: 0, rob: 0, cells: 0, marks: 0, near: 0 }, FAR_D = 60, TUFT_N = 3, ROB_C = 16, NEAR = 45;
  const robSpan = (m) => {   // (a 256 m chunk of the roadside's tufts: its triangles listed twice in one index, in strips of ROB_C m across x and then across z, each strip with its box; one mesh and one call as before, drawn over the strips in reach of the shorter of the two lists)
    const g = m.geometry, P = g.attributes.position, A = P.array, n = P.count; if (g.index || n % 3 || n < 6) return null;
    const I = new Uint32Array(n * 2), ax = [];
    for (let a = 0; a < 2; a++) { const map = new Map();
      for (let t = 0; t < n; t += 3) { const i = t * 3 + a * 2, k = Math.floor((A[i] + A[i + 3] + A[i + 6]) / 3 / ROB_C);
        let c = map.get(k); if (!c) map.set(k, c = { k, T: [], x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }); c.T.push(t);
        for (let v = 0; v < 3; v++) { const x = A[(t + v) * 3], z = A[(t + v) * 3 + 2]; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (z < c.z0) c.z0 = z; if (z > c.z1) c.z1 = z; } }
      const S = [...map.values()].sort((p, q) => p.k - q.k); let at = a * n;
      for (const c of S) { c.at = at; for (const t of c.T) { I[at++] = t; I[at++] = t + 1; I[at++] = t + 2; } c.T = null; }
      ax.push(S); }
    g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, n);
    if (!g.boundingSphere) g.computeBoundingSphere();
    return { m, g, ax, n, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, r: g.boundingSphere.radius, e: null, part: false };
  };
  const tuftFar = (g) => {   // (a blade: six vertices, its two sides; the foot's two points at y 0)
    const P = g.attributes.position, nB = P.count / 6; if (g.index || nB !== Math.round(nB) || nB < TUFT_N * 2) return null;
    const lo = new THREE.BufferGeometry(), st = Math.round(nB / TUFT_N);
    for (const n in g.attributes) { const a = g.attributes[n], s = a.itemSize, A = new a.array.constructor(TUFT_N * 6 * s);
      for (let b = 0; b < TUFT_N; b++) A.set(a.array.subarray(b * st * 6 * s, (b * st + 1) * 6 * s), b * 6 * s);
      lo.setAttribute(n, new THREE.BufferAttribute(A, s, a.normalized)); }
    const Q = lo.attributes.position.array;
    for (let b = 0; b < TUFT_N; b++) { let mx = 0, mz = 0, n = 0; for (let k = b * 6; k < b * 6 + 6; k++) if (Q[k * 3 + 1] < 1e-6) { mx += Q[k * 3]; mz += Q[k * 3 + 2]; n++; }
      if (!n) continue; mx /= n; mz /= n;
      for (let k = b * 6; k < b * 6 + 6; k++) if (Q[k * 3 + 1] < 1e-6) { Q[k * 3] = mx + (Q[k * 3] - mx) * st; Q[k * 3 + 2] = mz + (Q[k * 3 + 2] - mz) * st; } }
    lo.boundingSphere = g.boundingSphere.clone(); if (g.boundingBox) lo.boundingBox = g.boundingBox.clone(); return lo;
  };
  LOOK.farLod = ({ root, out, pMat, wMat, big, small }) => {
    FAR.stones = FAR.tufts = FAR.rob = FAR.cells = FAR.marks = FAR.near = 0;
    if (!LOD || LOD.tier !== 0) return;
    const on = !(typeof location !== 'undefined' && /[?&]lodd=0(&|$)/.test(location.search || ''));
    const sp = small && small.attributes.position, smalls = new Set(sp ? root.children.filter(m => m.isInstancedMesh && m.material === pMat && m.geometry.attributes.position === sp) : []);
    if (API.treeLod) { const trees = out.treeLod || 0, pos = big && big.attributes.position;   // (the boulders, up to a few metres, keep their shape: held out of the swap)
      const held = root.children.filter(m => m.isInstancedMesh && m.material === pMat && m.geometry.attributes.position === pos);
      for (const m of held) m.material = wMat; API.treeLod(root, out, pMat); for (const m of held) m.material = pMat;
      FAR.stones = out.treeLod || 0; out.treeLod = trees; }
    const lite = new Map(), L = [];
    if (on) for (const m of root.children) {
      if (!m.isInstancedMesh || m.material !== wMat || !m.count) continue;
      const g = m.geometry; if (!lite.has(g.attributes.position)) lite.set(g.attributes.position, API.ownRnd(() => tuftFar(g)));
      const lo = lite.get(g.attributes.position); if (!lo) continue;
      const e = m.matrix.elements, a = m.instanceMatrix.array, xz = new Float32Array(m.count * 2);
      for (let k = 0; k < m.count; k++) { const x = a[k * 16 + 12], y = a[k * 16 + 13], z = a[k * 16 + 14]; xz[k * 2] = e[0] * x + e[4] * y + e[8] * z + e[12]; xz[k * 2 + 1] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
      L.push({ m, full: g, lo, xz });
    }
    FAR.tufts = L.length;
    if (L.length) { const prevCam = out.dyn.afterCam, d2 = FAR_D * FAR_D;
      out.dyn.afterCam = (cam, car) => {
        if (prevCam) prevCam(cam, car);
        const px = cam.position.x, pz = cam.position.z;
        for (const c of L) { const Q = c.xz; let g = c.lo; for (let k = 0; k < Q.length; k += 2) { const dx = Q[k] - px, dz = Q[k + 1] - pz; if (dx * dx + dz * dz < d2) { g = c.full; break; } }
          if (c.m.geometry !== g) c.m.geometry = g; }
      }; }
    if (!API.cullAdd) return;
    const robs = []; root.traverse(m => { if (m.isMesh && m.name === 'rob' && m.userData.rob) robs.push(m); });
    const spans = [];
    for (const m of robs) { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      API.cullAdd(m, g.boundingSphere.center.x, g.boundingSphere.center.z, g.boundingSphere.radius); FAR.rob++; }
    if (!on) return;
    const prevCam = out.dyn.afterCam; let late = false;   // (the road's dark edges and the tyre marks are laid after the look: World's finish; at the first frame they are there)
    out.dyn.afterCam = (cam, car) => {
      if (prevCam) prevCam(cam, car);
      if (!out.cull) return;
      const d = typeof Render !== 'undefined' && Render.getDetailDist ? Render.getDetailDist() : Infinity, cx = cam.position.x, cz = cam.position.z;
      if (late) for (const sp of spans) {   // (each frame: what of a chunk is within the detail's distance, as Render's list has it for whole chunks)
        if (d === Infinity) { if (sp.part) { sp.g.setDrawRange(0, sp.n); sp.e.x = sp.x; sp.part = false; } continue; }
        const rr = d + sp.r; if ((sp.x - cx) * (sp.x - cx) + (sp.z - cz) * (sp.z - cz) > rr * rr) continue;   // (the whole chunk out of reach: Render hides it)
        let from = 0, count = -1;
        for (let a = 0; a < 2; a++) { const S = sp.ax[a]; let lo = -1, hi = -1;
          for (let i = 0; i < S.length; i++) { const c = S[i], dx = Math.max(c.x0 - cx, 0, cx - c.x1), dz = Math.max(c.z0 - cz, 0, cz - c.z1); if (dx * dx + dz * dz <= d * d) { if (lo < 0) lo = i; hi = i; } }
          const cnt = lo < 0 ? 0 : (hi + 1 < S.length ? S[hi + 1].at : (a + 1) * sp.n) - S[lo].at;
          if (count < 0 || cnt < count) { count = cnt; from = lo < 0 ? 0 : S[lo].at; } }
        sp.part = true; sp.e.x = count ? sp.x : 1e9;   // (no strip in reach: out of the list's reach as well, not a call of no vertices)
        if (count) sp.g.setDrawRange(from, count);
      }
      if (late) return; late = true;
      for (const c of out.cull) if (c.m.name === 'rob' && robs.includes(c.m)) { const sp = robSpan(c.m); if (sp) { sp.e = c; spans.push(sp); FAR.cells += sp.ax[0].length + sp.ax[1].length; } }   // (listed here, at the first frame: the world as built is as it was)
      if (NEAR) for (const c of out.cull) if (smalls.has(c.m)) { c.r -= NEAR; FAR.near++; }
      root.traverse(m => { if (!m.isMesh || (m.name !== 'ao' && m.name !== 'tyremarks')) return;
        const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
        API.cullAdd(m, g.boundingSphere.center.x, g.boundingSphere.center.z, g.boundingSphere.radius); FAR.marks++; });
    };
  };

  const prev = LOOK.extra;
  LOOK.extra = function (ctx) {
    if (prev) prev(ctx);
    const { scen, out, excluded } = ctx;
    EXC = excluded; ST = steepRuns(); iS0 = T.idx(T.startS + 40); iS1 = T.idx(T.finishS - 40);
    const st = { cliffs: 0, big: 0, cracks: 0, faceM: 0, faceT: 0, moved: 0, dropped: 0, terraceM: 0, wallM: 0 };
    cliffs(scen, st); knot(scen, st);
    terraces(scen, st); walls(scen, st);   // (the user's choice b, 23. 11. 2026: the 72 terraces and the 9 walls with the cliffs)
    for (const k of ['faceM', 'terraceM', 'wallM']) st[k] = Math.round(st[k]);
    st.far = FAR;   // (NIZKA: the chunks of small stones and of tufts with a far shape, the roadside's chunks hidden by distance)
    st.crag = CRAG;   // (the crags and blocks of broken rock, the plain ones, the triangles of the former)
    out.sacalobra = st;   // (what was built: Render.world.sacalobra in the page, for tools/shot.mjs and a check by hand)
  };
})();
