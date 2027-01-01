/* =========================================================================
   WORLD — Gudauri, Gruzija: the furniture beside the road (docs/proge/gudauri.md, »Ob cesti«), on top of the pass's own world (js/world-prelaz.js,
   PL_LOOK.gudauri; its hooks LK.pre and LK.extra wrapped, a base hook's own work done first where there is one): the paths and the steps from
   the road out to ~60 m (dirt, the steps concrete; over the verge's ditch a little fill on a culvert), the two marked crossings, the bus platform
   beside the road, the two benches, the guidepost with blank boards, the mobile phone mast (TOWER_B: (a) false a lattice tower, (b) true a
   tubular one), the road's five kilometre stones and the place's two boards where it begins and ends (blank), the street lamps of the lit first 304 m. The map's streets and service roads that meet the road are not laid here: package E's connectors with the posts are their
   picture (def.stranske, World.cesta.stranske in js/world-prelaz.js; the user's choice 24. 11. 2026: only those). Places, kinds, widths
   and surfaces from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0, read through the OpenStreetMap API 22. 11. 2026; README.md »Zasluge«;
   the ids by each list); all generic: no names, letters or signs. Graphics only, into the scenery's chunks (no draw call of its own), nothing
   knockable; no def.zebras, no def.sideRoads (the traffic's and the walkers' AI keep to the road as it was); the driving, physics and def.hills
   untouched. The trees, plants and rocks are kept off the new surfaces only past the corner signs', the pennants' and the finish's line (bar +
   1.6 m: what stands within it, its colliders too, stays as it was)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.gudauri;
  if (!LK) return;
  const { box, cyl, caGround, vrNear, rpHash } = API;
  let T; API.sync.push(() => { ({ T } = API); PATHS = []; SPOT = null; BLD = []; BLDS = []; PF = null; LAMPS = []; });   // (free the last build's grids at the next build, whichever world it is: O-1-31, 5)

  const TOWER_B = false;   // (a) false: a lattice tower; (b) true: a tubular one (the user's choice in the PR)

  // the footways from the road (the junction's end first is found here): [OSM way, kind (3 path, 4 steps), surface (1 concrete, 4 dirt),
  // width (dm), x, z, ...], from the junction out to ~60 m from the road (the rest left out): path w1322573247 (surface=dirt), w171224637,
  // w205547597, w1322573249, w205388852; steps w205388851. Widths and the other surfaces are not on the map: by the kind. The map's roads that meet this one (its
  // streets and service roads) are not laid here: they are package E's connectors with the posts (def.stranske, World.cesta.stranske; the
  // user's choice 24. 11. 2026: only those), and the lift gate that stood on one of them (n1203100412 on w104267450) went with it
  const WAYS = [
    [1322573247, 3, 4, 12, -484.6, -1343.4, -498.5, -1399.3],
    [171224637, 3, 4, 12, -316.5, -770.6, -308.5, -758.8, -300.4, -749.5, -289.8, -745, -269.9, -720.6, -265.8, -712.1],
    [205547597, 3, 4, 12, -155, -222.8, -212.7, -220.4],
    [205388851, 4, 1, 15, -413.1, -578.7, -431, -569.2],
    // (read 23. 12. 2026: the short cut between the two legs of the third hairpin, and the path that goes on from the steps' top, OFF:
    // it does not meet the road; w390817589 (highway=path, read 23. 12. 2026; the user's choice »gudauri-pot-luci« C: the path up to the
    // house): its three nodes within ~60 m of the road, OFF as well (27 m from the road at its nearest). On the map it runs 27 m through
    // the house w1389724930, drawn later (2025): its cells within the house's walls are left out (lay's inB), so it ends at the house's
    // wall on either side)
    [1322573249, 3, 4, 12, -472.1, -1295.8, -483.3, -1338.7],
    [205388852, 3, 4, 12, -416.1, -589.7, -404.5, -593, -375, -600.9],
    [390817589, 3, 4, 12, -174.4, -852.1, -150.6, -785.4, -124.1, -725],
    // (28. 12. 2026: the pavement (footway=sidewalk) w1424986581 beside the side road at 2977 m, from past the road's room on; the game's side road
    // is wider than the map's, so it lies at that road's edge, ~2 m off the map's line)
    [1424986581, 3, 2, 15, -133.4, -1138, -133.1, -1134, -129.5, -1111, -125.6, -1103.5, -122.4, -1100]];
  const OFF = [205388852, 390817589, 1424986581], LATE = [390817589, 1424986581];
  // the street lamps (the user's choice »gudauri-pot-luci« C: the lamps): the road's way from the start to the first kilometre stone is
  // lit=yes on the map (LIT: metres after the start line); where the poles stand is not on it, so their spacing and side are ours (as
  // Medeu's: every 40 m on the right, across the road where the right has no room; World.cesta.svetilka, for the look, nothing to hit)
  const LIT = [0, 304], LAMP_STEP = 40, LAMP_SIDE = 1;
  // the marked crossings (highway=crossing, crossing=uncontrolled, crossing:markings=yes; the style not on the map: white bars as the game's
  // other crossings): n12864040319, n12864040325
  const ZEBRA = [[-168.4, -41.5], [-395.3, -519.8]];
  const PLATFORM = [-339.4, -430.8];   // (public_transport=platform, bus=yes, n2153320608)
  const BENCH = [[-393.7, -502.5], [-393.3, -503.8]];   // (amenity=bench, n2153508513, n2153508514; their direction not on the map: facing the road)
  const GUIDE = [-298.0, -411.8];   // (tourism=information, information=guidepost, bicycle=yes, mtb=yes, n2153553615)
  const MAST = [-689.7, -1918.9];   // (man_made=tower, tower:type=communication, communication:mobile_phone=yes, n13382152660; its height not on the map)
  const MAST_H = 24, MAST_HALF = 1.9;
  // the kilometre stones (highway=milestone, direction=both, distance 89 to 93 from the road's southern end: n1203099227, n12596439221,
  // n1203096333, n1203124237, n12596439224; their look not on the map: a low white post, its faces to both ways, blank) and the place's two
  // boards where it begins and ends (traffic_sign=city_limit: n2153553591, n1203122417; a white board in a dark frame on a post, blank: no
  // letters, as all here). [x, z, side]: the map has all seven on the road's middle line, so their side is not on it: the boards on the right of
  // the way in (the traffic keeps right), the stones where they stood
  const KM = [[-208.4, -158.2, -1], [-342.6, -813.2, 1], [-503.2, -1331.4, 1], [-233.2, -1463.9, -1], [-887.3, -2172.4, 1]];
  const CITY = [[-87.9, -20.9, 1], [-870, -2023.5, -1]];

  // the woods and the scrub the map has within the trees' reach of the road (their nodes in game metres, thinned to 2 m): [the land cover's class,
  // its ring]: natural=wood w846519285, natural=scrub w846666874 (by the stream before the gallery) and w846666597 (above the finish); read through
  // the OpenStreetMap API 21. 12. 2026. The forest of relation 11611682 lies past the trees' reach
  const VEG = [
    [1, [  // w846519285
      -682,-161,-715,-120,-740,-108,-807,-82,-935,-81,-992,-84,-996,-126,-1018,-219,-1016,-245,-1003,-297,-1009,-349,-1010,-402,-998,-481,-999,-503,
      -1009,-530,-1037,-569,-1094,-627,-1099,-640,-1104,-668,-1128,-706,-1134,-720,-1138,-742,-1122,-739,-1100,-750,-1080,-770,-1034,-842,-972,-900,
      -919,-937,-896,-978,-864,-1022,-838,-1074,-813,-1082,-785,-1080,-772,-1085,-766,-1093,-768,-1098,-784,-1114,-778,-1135,-780,-1140,-796,-1142,
      -820,-1119,-829,-1117,-844,-1121,-848,-1134,-848,-1178,-825,-1225,-826,-1230,-840,-1230,-849,-1211,-864,-1200,-887,-1193,-909,-1180,-917,-1185,
      -928,-1198,-945,-1201,-954,-1195,-955,-1181,-949,-1166,-933,-1157,-923,-1155,-906,-1159,-889,-1173,-879,-1173,-865,-1121,-890,-1109,-907,-1095,
      -961,-1117,-977,-1119,-993,-1119,-1049,-1109,-1073,-1119,-1083,-1127,-1093,-1153,-1100,-1179,-1091,-1193,-1039,-1216,-1036,-1222,-1038,-1230,
      -1051,-1237,-1071,-1237,-1111,-1232,-1121,-1228,-1128,-1221,-1143,-1220,-1152,-1226,-1164,-1228,-1188,-1223,-1199,-1228,-1204,-1235,-1199,-1244,
      -1179,-1255,-1179,-1260,-1187,-1264,-1211,-1266,-1260,-1294,-1287,-1325,-1298,-1349,-1283,-1387,-1280,-1408,-1267,-1421,-1243,-1432,-1238,-1442,
      -1241,-1453,-1249,-1463,-1260,-1469,-1294,-1475,-1326,-1499,-1327,-1505,-1321,-1509,-1304,-1509,-1289,-1505,-1283,-1506,-1283,-1516,-1293,-1530,
      -1311,-1540,-1321,-1557,-1341,-1573,-1341,-1578,-1321,-1580,-1317,-1588,-1319,-1595,-1336,-1604,-1341,-1613,-1343,-1627,-1338,-1630,-1318,-1629,
      -1298,-1623,-1287,-1606,-1279,-1602,-1259,-1603,-1250,-1615,-1250,-1625,-1255,-1640,-1261,-1647,-1270,-1650,-1291,-1667,-1290,-1673,-1285,-1675,
      -1252,-1660,-1224,-1661,-1219,-1667,-1217,-1687,-1209,-1694,-1209,-1701,-1213,-1707,-1239,-1727,-1275,-1733,-1289,-1750,-1291,-1760,-1286,-1767,
      -1273,-1772,-1238,-1773,-1191,-1748,-1169,-1739,-1156,-1738,-1117,-1746,-1057,-1741,-1036,-1747,-1022,-1743,-1011,-1736,-997,-1734,-987,-1737,
      -963,-1757,-934,-1761,-918,-1770,-891,-1761,-880,-1765,-852,-1784,-833,-1783,-815,-1786,-785,-1821,-776,-1822,-772,-1815,-774,-1782,-772,-1767,
      -787,-1729,-788,-1709,-795,-1702,-841,-1691,-843,-1686,-857,-1674,-880,-1669,-909,-1646,-976,-1650,-1000,-1648,-1055,-1623,-1079,-1627,-1112,-1622,
      -1123,-1612,-1141,-1578,-1153,-1547,-1155,-1528,-1152,-1514,-1146,-1511,-1137,-1512,-1105,-1526,-1085,-1541,-1073,-1556,-1047,-1567,-1033,-1567,
      -1015,-1556,-1013,-1536,-983,-1524,-982,-1518,-1002,-1493,-999,-1482,-984,-1473,-984,-1452,-980,-1447,-970,-1444,-925,-1456,-901,-1457,-894,-1453,
      -891,-1444,-893,-1432,-891,-1423,-883,-1416,-866,-1410,-844,-1396,-831,-1394,-807,-1398,-771,-1397,-771,-1403,-788,-1421,-805,-1449,-809,-1470,
      -802,-1490,-795,-1495,-787,-1495,-775,-1486,-773,-1474,-756,-1444,-730,-1417,-693,-1391,-688,-1380,-684,-1342,-676,-1327,-667,-1323,-656,-1327,
      -644,-1325,-638,-1306,-640,-1253,-660,-1229,-675,-1203,-675,-1183,-663,-1168,-649,-1162,-618,-1160,-601,-1154,-582,-1143,-580,-1106,-606,-1057,
      -602,-1022,-592,-1004,-554,-963,-552,-936,-553,-922,-557,-913,-582,-884,-595,-864,-600,-846,-605,-773,-601,-722,-605,-677,-615,-655,-632,-630,
      -670,-600,-694,-573,-710,-543,-707,-492,-702,-465,-673,-404,-658,-353,-656,-328,-660,-276,-675,-196,-676,-167]],
    [2, [  // w846666597
      -1188,-2644,-1257,-2640,-1285,-2626,-1299,-2610,-1340,-2609,-1366,-2599,-1379,-2564,-1374,-2553,-1348,-2539,-1340,-2526,-1333,-2521,-1318,-2523,
      -1303,-2534,-1287,-2531,-1283,-2523,-1284,-2518,-1306,-2509,-1315,-2499,-1313,-2486,-1299,-2476,-1294,-2466,-1334,-2446,-1359,-2439,-1384,-2428,
      -1399,-2399,-1441,-2381,-1446,-2369,-1445,-2357,-1451,-2349,-1467,-2344,-1476,-2333,-1496,-2333,-1508,-2329,-1513,-2321,-1513,-2306,-1508,-2290,
      -1498,-2279,-1480,-2273,-1467,-2274,-1416,-2265,-1407,-2258,-1409,-2246,-1426,-2241,-1426,-2229,-1399,-2207,-1386,-2202,-1354,-2211,-1330,-2212,
      -1301,-2206,-1292,-2222,-1280,-2225,-1279,-2230,-1285,-2245,-1275,-2249,-1246,-2249,-1248,-2274,-1241,-2280,-1231,-2282,-1218,-2277,-1205,-2265,
      -1200,-2254,-1184,-2235,-1171,-2230,-1143,-2209,-1125,-2208,-1113,-2211,-1065,-2276,-1068,-2328,-1093,-2376,-1093,-2407,-1102,-2415,-1115,-2419,
      -1162,-2422,-1173,-2428,-1171,-2439,-1142,-2456,-1126,-2479,-1125,-2490,-1128,-2498,-1137,-2507,-1172,-2516,-1177,-2535,-1175,-2550,-1172,-2560,
      -1161,-2570,-1130,-2593,-1132,-2598,-1142,-2598,-1191,-2579,-1200,-2578,-1206,-2580,-1206,-2586,-1198,-2591,-1143,-2618,-1142,-2624,-1146,-2632,
      -1173,-2642]],
    [2, [  // w846666874
      -977,-2214,-992,-2202,-1020,-2165,-1035,-2151,-1044,-2139,-1051,-2123,-1072,-2105,-1089,-2076,-1092,-2049,-1088,-2034,-1081,-2029,-1055,-2024,
      -1006,-2008,-988,-2008,-955,-2000,-899,-2048,-883,-2081,-875,-2133,-878,-2147,-868,-2173,-848,-2203,-839,-2235,-836,-2269,-842,-2301,-839,-2346,
      -845,-2354,-861,-2363,-875,-2362,-883,-2357,-892,-2338,-894,-2303,-903,-2273,-944,-2254,-960,-2226]]];
  for (const v of VEG) { const X = v[1].filter((_, j) => !(j & 1)), Z = v[1].filter((_, j) => j & 1); v[2] = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; }
  const inRing = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) if ((R[i + 1] > z) !== (R[j + 1] > z) && x < (R[j] - R[i]) * (z - R[i + 1]) / (R[j + 1] - R[i + 1]) + R[i]) c = !c; return c; };
  // the trees left of the road at 4400-4600 m that the land cover's 16 m cells miss: the 10 m cells of ESA WorldCover 2021 that are trees (class 10)
  // and at least 3.5 m high on the canopy height map, where the game's class is pasture or shrubs: runs along a row [z of its middle, x from, x to]
  const GOZD = [-2113.3,-1031.2,-1024.3, -2122.6,-976.3,-969.5, -2150.4,-976.3,-969.5, -2159.6,-976.3,-969.5, -2159.6,-928.4,-907.8, -2168.9,-914.6,-907.8, -2178.1,-996.9,-990,
    -2178.1,-935.2,-928.4, -2196.7,-983.2,-969.5, -2205.9,-948.9,-928.4, -2205.9,-887.2,-880.4, -2215.2,-887.2,-880.4, -2224.4,-921.5,-894.1, -2233.7,-900.9,-894.1];
  const inGozd = (x, z) => { if (x < -1032 || x > -880 || z < -2239 || z > -2108) return false;
    for (let k = 0; k < GOZD.length; k += 3) if (Math.abs(z - GOZD[k]) < 4.63 && x >= GOZD[k + 1] && x < GOZD[k + 2]) return true; return false; };
  // the class for the trees and shrubs alone: in the map's wood the pasture and the shrubs are forest, in its scrub the pasture is shrubs; the trees
  // the canopy heights measured stay, and nothing grows on the built ground, the rock, the scree (the ground's own class stays as it was)
  LK.vegLC = (x, z, c) => { if (c !== 0 && c !== 2) return c; if (inGozd(x, z)) return 1;
    for (const [k, R, b] of VEG) if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && inRing(R, x, z)) return k; return c; };

  const SURF = [[0.42, 0.42, 0.43], [0.66, 0.65, 0.62], [0.55, 0.53, 0.5], [0.52, 0.49, 0.44], [0.5, 0.42, 0.32]];
  const SKIRT = [0.45, 0.41, 0.35], WOOD = [0.5, 0.36, 0.22], CONC = [0.64, 0.63, 0.6], CONC_T = [0.71, 0.7, 0.67], STEEL = [0.6, 0.61, 0.6];
  const PALE = [0.86, 0.82, 0.64], PANEL = [0.9, 0.9, 0.88], CAB = [0.78, 0.78, 0.75], RED = [0.78, 0.16, 0.13], WHITE = [0.93, 0.92, 0.9];
  const FRAME = [0.3, 0.3, 0.3];
  const SIGN_LINE = 1.6;   // (no exclusion of trees reaches within bar + this: the corner signs at bar + 0.9 and 1.2, the pennants at 1.3, the finish's at 1.4)

  // the road's frame: the nearest sample, the offset across (+: right), the distance along
  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; const i = n.i, u = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
    return { i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1, s: i * T.ds + u }; };
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const wAt = (i) => (T.wAt ? T.wAt(i) : T.w);
  // a point at the distance s along the road, o across it, y over the road's height
  const at = (s, o, y) => { const f0 = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f0))), f = f0 - i, j = i + 1, L = (a) => a[i] + (a[j] - a[i]) * f;
    return [L(T.px) + L(T.nx) * o, L(T.hy) + y, L(T.pz) + L(T.nz) * o]; };
  // the distance from a point to a way's middle line
  const dWay = (pa, x, z) => { let m = 1e9; const Q = pa.P; for (let j = 0; j + 1 < Q.length; j++) { const ax = Q[j][0], az = Q[j][1], dx = Q[j + 1][0] - ax, dz = Q[j + 1][1] - az, L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };
  const clearOfWays = (x, z, m) => { for (const pa of PATHS) if (dWay(pa, x, z) < pa.W / 2 + m) return false; return true; };

  let PATHS = [], SPOT = null, BLD = [], BLDS = [], PF = null, LAMPS = [];

  /* ---- the ways' middle lines: the junction's end first; rounded (two passes of corner cutting, the ends kept), but the steps; run in under the
     road until their whole end lies under its top; sampled at 0.3 m across the road's room, 0.6 m to 25 m out, 1.2 m past it ---- */
  function paths() {
    const out = [];
    for (const wy of WAYS) {
      const [id, kind, surf, wd] = wy, W = wd / 10; let Q = [];
      for (let j = 4; j + 1 < wy.length; j += 2) Q.push([wy[j], wy[j + 1]]);
      const onRoad = (p) => { const n = near(p[0], p[1]); return !!n && Math.abs(n.lat) < 6; };
      const a0 = onRoad(Q[0]), a1 = onRoad(Q[Q.length - 1]); const off = OFF.includes(id); if (!a0 && !a1 && !off) continue;
      if (!a0 && !off) Q.reverse();
      const both = a0 && a1;
      if (kind !== 4) for (let p = 0; p < 2; p++) { const R = [Q[0]];
        for (let j = 0; j + 1 < Q.length; j++) { const a = Q[j], b = Q[j + 1]; R.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
        R.push(Q[Q.length - 1]); Q = R; }
      const ext = (first) => { const a = first ? Q[0] : Q[Q.length - 1], b = first ? Q[1] : Q[Q.length - 2], n = near(a[0], a[1]); if (!n) return;
        let dx = a[0] - b[0], dz = a[1] - b[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        const cs = Math.abs(dx * T.nx[n.i] + dz * T.nz[n.i]), sn = Math.sqrt(Math.max(0, 1 - cs * cs));
        const e = Math.min(8, Math.max(0, (Math.abs(n.lat) + W / 2 * sn - (wAt(n.i) - 0.6)) / Math.max(0.35, cs)));
        if (e > 0.05) { const p = [a[0] + dx * e, a[1] + dz * e]; if (first) Q.unshift(p); else Q.push(p); } };
      if (kind !== 4 && !off) { ext(true); if (both) ext(false); }
      const P = [Q[0].slice()]; let j = 0, x = Q[0][0], z = Q[0][1];
      for (;;) { const n = near(x, z), a = n ? Math.abs(n.lat) : 1e9; let st = n && a < bar(n.i, n.sd) + 2.4 ? 0.3 : a < 25 ? 0.6 : 1.2;
        while (j < Q.length - 1) { const bx = Q[j + 1][0], bz = Q[j + 1][1], L = Math.hypot(bx - x, bz - z);
          if (L >= st) { x += (bx - x) * st / L; z += (bz - z) * st / L; st = 0; break; } st -= L; x = bx; z = bz; j++; }
        if (j >= Q.length - 1) { const e = Q[Q.length - 1], l = P[P.length - 1]; if (Math.hypot(e[0] - l[0], e[1] - l[1]) < 0.15) P[P.length - 1] = e.slice(); else P.push(e.slice()); break; }
        P.push([x, z]); }
      out.push({ id, kind, surf, W, P, Q, both });
    }
    return out;
  }

  // a house's footprint grown by h metres all round holds the point
  const inHouse = (x, z, h) => { for (const b of BLDS) if (Math.abs(x - b.x) + Math.abs(z - b.z) < b.L + b.W + 4 * h && inBld({ x: b.x, z: b.z, ang: b.ang, L: b.L + 2 * h, W: b.W + 2 * h }, x, z)) return true; return false; };
  // a place past the road's barrier (o: metres beyond it, at least), clear of the ways (m: metres beyond their edge) and of the houses (h: metres
  // beyond their walls), with the points moved with it (more: their offsets) too: the map's point pushed straight out, then further out and along
  // the road in half metres (up to 6 and 4 m) until all is clear
  function spot(x0, z0, o, m, h, more) {
    const n = near(x0, z0); if (!n) return { x: x0, z: z0, n: null, moved: 0 };
    const sd = n.sd, i = n.i, ox = T.nx[i] * sd, oz = T.nz[i] * sd, tx = T.tx[i], tz = T.tz[i], d0 = Math.max(0, bar(i, sd) + o - Math.abs(n.lat)), C = [];
    for (let a = 0; a <= 12; a++) for (let b = -8; b <= 8; b++) C.push([d0 + a * 0.5, b * 0.5, a * 0.5 + Math.abs(b) * 0.5]);
    C.sort((p, q) => p[2] - q[2]);
    const ok = (x, z) => { const nn = near(x, z); return !(nn && Math.abs(nn.lat) < bar(nn.i, nn.sd) + o) && clearOfWays(x, z, m) && !inHouse(x, z, h); };
    for (const [dn, ds] of C) { const x = x0 + ox * dn + tx * ds, z = z0 + oz * dn + tz * ds;
      if (ok(x, z) && (more || []).every(([u, v]) => ok(x + u, z + v))) return { x, z, n: near(x, z), moved: Math.hypot(dn, ds) }; }
    return { x: x0 + ox * d0, z: z0 + oz * d0, n: near(x0 + ox * d0, z0 + oz * d0), moved: d0, stuck: true };
  }

  function spots() {
    const S = { plat: null, bench: [], guide: null, mast: null, km: [], city: [] };
    { const n = near(PLATFORM[0], PLATFORM[1]); if (n) S.plat = n; }
    // the benches: where the map has them, in the road's wide flat room (graphics only, as the platform and the guidepost), or together to the
    // nearest place within 4 m off the asphalt's strip, the ways and the houses
    { const C = []; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (a * a + b * b <= 64) C.push([a * 0.5, b * 0.5]);
      C.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
      const free = (x, z) => { const n = near(x, z); return !!n && Math.abs(n.lat) >= wAt(n.i) + 1.2 && clearOfWays(x, z, 1) && !inHouse(x, z, 0.5); };
      const m = C.find(([dx, dz]) => BENCH.every(([x, z]) => free(x + dx, z + dz))), [dx, dz] = m || [0, 0];
      S.bench = BENCH.map(([x, z]) => ({ x: x + dx, z: z + dz, moved: Math.hypot(dx, dz), stuck: !m })); }
    // the guidepost: where the map has it, beside the side street's mouth in the road's wide flat room (graphics only, as the platform), or
    // the nearest place within 4 m off the asphalt's strip (1.2 m) and clear of the ways (0.6 m)
    { const C = []; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (a * a + b * b <= 64) C.push([a * 0.5, b * 0.5]);
      C.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
      for (const [dx, dz] of C) { const x = GUIDE[0] + dx, z = GUIDE[1] + dz, n = near(x, z);
        if (n && Math.abs(n.lat) >= wAt(n.i) + 1.2 && clearOfWays(x, z, 0.6) && !inHouse(x, z, 0.5)) { S.guide = { x, z, n, moved: Math.hypot(dx, dz) }; break; } }
      if (!S.guide) S.guide = { x: GUIDE[0], z: GUIDE[1], n: near(GUIDE[0], GUIDE[1]), moved: 0 }; }
    S.mast = spot(MAST[0], MAST[1], 1.9 + MAST_HALF + 0.3, MAST_HALF + 0.5, MAST_HALF + 1.6);
    // the stones and the boards: past the signs' line (bar + 1.6 m) and clear of the ways and the houses, the nearest place to the map's
    // (a metre off the middle line on their side first, so that spot pushes them out to it)
    const by = ([x, z, sd], o, m, h) => { const n = near(x, z), e = n ? sd - n.lat : 0; return n ? spot(x + T.nx[n.i] * e, z + T.nz[n.i] * e, o, m, h) : spot(x, z, o, m, h); };
    S.km = KM.map((k) => by(k, SIGN_LINE + 0.3, 0.5, 0.4));
    S.city = CITY.map((c) => by(c, SIGN_LINE + 0.7, 0.8, 0.8));
    return S;
  }

  // (sc: a circle added after the crags were set, the late path's and the lamps': as a side road's, the builder's crags do not test it, so
  // their numbers and places stay; a block of theirs that would stand in it is not shown; e.late: the roadside's small material (js/world-chase-bt7.js, bt25, bt58) does not test
  // such a circle either, it draws its numbers as before and what lands in one is not shown: js/world-chase-bt6.js hid)
  // keeps the trees, plants and rocks off a circle, made smaller until it stays past the signs' line of every part of the road it is near
  function keep(exclPush, x, z, r, sc) {
    for (let rr = r; rr >= 0.45; rr *= 0.8) { let ok = true;
      for (let k = 0; k < 9 && ok; k++) { const a = k * Math.PI / 4, px = k < 8 ? x + Math.cos(a) * rr : x, pz = k < 8 ? z + Math.sin(a) * rr : z, n = near(px, pz);
        if (n && Math.abs(n.lat) - (k < 8 ? 0 : rr) < bar(n.i, n.sd) + SIGN_LINE) ok = false; }
      if (ok) { const e = exclPush(x, z, rr); if (sc && e) e.sc = e.late = 1; return rr; } }
    return 0;
  }
  const inBld = (b, x, z) => { if (Math.abs(x - b.x) + Math.abs(z - b.z) > (b.L || 0) + (b.W || 0)) return false; const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), dx = x - b.x, dz = z - b.z, u = dx * c + dz * s, v = -dx * s + dz * c;
    return Math.abs(u) < (b.L || 0) / 2 && Math.abs(v) < (b.W || 0) / 2; };

  /* ---- before the terrain: the shared builder's trees, plants and rocks kept off the ways and the furniture's places ---- */
  const basePre = LK.pre;
  LK.pre = function (o) {
    const r = basePre ? basePre.call(this, o) : undefined; if (!T) return r;
    const { exclPush, blds } = o;
    BLDS = blds || []; PATHS = paths(); SPOT = spots(); BLD = [];
    for (const pa of PATHS) { const Q = pa.P; let acc = 99;
      for (let j = 1; j < Q.length; j++) { acc += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); if (acc < 2.5) continue; acc = 0;
        const [x, z] = Q[j], sc = LATE.includes(pa.id), rr = keep(exclPush, x, z, pa.W / 2 + 0.8, sc);
        if (rr < pa.W / 2 + 0.5) { const a = Q[j - 1], L = Math.hypot(x - a[0], z - a[1]) || 1, cx = -(z - a[1]) / L, cz = (x - a[0]) / L;
          for (const sg of [-1, 1]) keep(exclPush, x + cx * sg * pa.W / 2, z + cz * sg * pa.W / 2, 1.1, sc); } }
      if (blds && pa.P.some((p) => blds.some((b) => inBld(b, p[0], p[1])))) BLD.push(pa.id); }
    for (const b of SPOT.bench) keep(exclPush, b.x, b.z, 1.3);
    keep(exclPush, SPOT.guide.x, SPOT.guide.z, 1);
    keep(exclPush, SPOT.mast.x, SPOT.mast.z, 6);
    for (const k of SPOT.km) keep(exclPush, k.x, k.z, 0.8);
    for (const c of SPOT.city) keep(exclPush, c.x, c.z, 1.2);
    for (let z = -380; z < -292; z += 4) for (let x = -311; x < -267; x += 4) if (inFuel(x, z)) keep(exclPush, x, z, 3, 1);
    keep(exclPush, GATE[0], GATE[1], 5, 1);
    // the lamps: at each step of the lit stretch the first free place of a few about it (2 m past the barrier's line, off the ways, the
    // houses, the level plots, the side roads and the furniture above), on their side of the road, else across it
    { const pads = (o.P && o.P.pads) || [], roads = (T.def.stranske || []).map((q) => [q[3] || 5, q[q.length - 1]]).filter((q) => Array.isArray(q[1]) && q[1].length >= 4);
      const dLine = (Q, x, z) => { let m = 1e9; for (let j = 2; j < Q.length; j += 2) { const ax = Q[j - 2], az = Q[j - 1], dx = Q[j] - ax, dz = Q[j + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };
      const things = [...SPOT.bench, SPOT.guide, SPOT.mast, ...SPOT.km, ...SPOT.city, { x: PLATFORM[0], z: PLATFORM[1] }];
      const free = (x, z) => { const n = near(x, z); return !!n && Math.abs(n.lat) >= bar(n.i, n.sd) + 1.9 && clearOfWays(x, z, 0.8) && !inHouse(x, z, 0.8) && !pads.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 0.4) &&
        !roads.some((q) => dLine(q[1], x, z) < q[0] / 2 + 1.2) && !things.some((q) => Math.hypot(x - q.x, z - q.z) < 3); };
      LAMPS = []; for (let s = LIT[0] + LAMP_STEP / 2; s < LIT[1]; s += LAMP_STEP) { let hit = null;
        for (const sd of [LAMP_SIDE, -LAMP_SIDE]) { for (const ds of [0, 3, -3, 6, -6, 9, -9]) { const S = T.startS + s + ds, i = Math.max(0, Math.min(T.N - 1, Math.round(S / T.ds)));
          if (Math.abs(S - T.startS) < 14) continue; const [x, , z] = at(S, sd * (bar(i, sd) + 2), 0); if (free(x, z)) { hit = { x, z, i, sd }; break; } } if (hit) break; }
        if (hit && !LAMPS.some((q) => Math.hypot(q.x - hit.x, q.z - hit.z) < 18)) { LAMPS.push(hit); keep(exclPush, hit.x, hit.z, 1.2, 1); } } }
    return r;
  };

  /* ---- the furniture: laid after the road's own landmarks (out.gudauriRoadside: what was built, the tests) ---- */
  const baseX = LK.extra;
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; if (!T || !PATHS.length) return r; PF = o.out.propFloor || null; o.out.gudauriRoadside = lay(o); return r; };

  // the verge's own top at a point within the road's room (between the two samples about it)
  function verge(lat, s) { if (!PF) return 0; const f0 = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f0))), f = f0 - i;
    return PF({ d: lat, i, s: -1 }, true) * (1 - f) + PF({ d: lat, i: i + 1, s: -1 }, true) * f; }
  // a new surface's height at a point (y: lifted against the flicker) over the ground one sees there (b: the verge's top within the road's room,
  // the terrain's past it, caGround's own mesh within 300 m of the road); over the verge's ditch a little fill on a culvert (at most 0.6 m, none
  // where the ditch is deep); on the asphalt under the road's top (hid)
  function hAt(x, z, lift) {
    const g = caGround(x, z), v = vrNear(x, z); if (v.i < 0) return { y: g + lift, b: g, hid: false };
    const i = v.i, lat = v.lat, a = Math.abs(lat), sd = lat >= 0 ? 1 : -1, w = wAt(i), oE = bar(i, sd) + 1.9;
    if (a > oE) return { y: g + lift, b: g, hid: false };
    const s = i * T.ds + (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], ry = at(s, 0, 0)[1];
    if (a <= w - 0.3) return { y: ry - 0.06, b: ry, hid: true };
    if (a <= w) return { y: ry + 0.02, b: ry, hid: false };
    const top = Math.max(ry + verge(lat, s), g), E = at(s, sd * oE, 0), gE = Math.max(caGround(E[0], E[2]), ry + verge(sd * oE, s));
    const d = ry + (gE - ry) * (a - w) / (oE - w) - top, f = d <= 0 ? 0 : d <= 0.6 ? d : d * Math.max(0, Math.min(1, (1.2 - d) / 0.6));
    return { y: top + f + lift, b: top, hid: false };
  }

  // the map's waste containers and the field fence by the start (OSM; w1018915805), metres from the start line, x east, z south
  const BINS = [[-171.1, -37.5], [-275.7, -312.4], [-340.2, -456], [-454.2, -628.1], [-240.1, -393.5]];
  // the place's life by the road (OpenStreetMap, read 28. 12. 2026; docs/proge/gudauri.md, »Značaj kraja«). FUEL: the filling station's ground
  // (amenity=fuel, w1196723874) under the open canopy w934868463, no name or colours of any company; PUMPS: its three lanes under the canopy
  // (highway=service, w934868465, w934868466, w934868458; the end by the building first), the pumps' islands stand between them (how many pumps is
  // not on the map); TERM: the payment terminals beside the road (amenity=payment_terminal, n12178705856, n10944128679; their look not on the map:
  // a plain cabinet); GATE: the barrier on the side road at 2022 m (barrier=lift_gate, n1203100412; its colours are ours); PARKED: cars [x, z, heading
  // or lane, kind, colour] on the station's lanes and on the car park n8620768497 (amenity=parking), all past the road's barrier
  const FUEL = [[-290.3, -382.4], [-302.2, -372.7], [-313.3, -355.8], [-310, -335.7], [-302.6, -308.4], [-287.4, -292.4], [-267.8, -296.3], [-276.1, -325.9], [-287.4, -367.5]];
  const PUMPS = [[-303.5, -345, -304.6, -355.5], [-299.1, -345.9, -300.1, -356.4], [-294.4, -346.9, -295.7, -357.3]];
  const TERM = [[-211, -91.6], [-339.2, -1237.9]];
  const GATE = [-312.1, -1076.4, -0.22, 8.5];   // (x, z, the side road's heading there, its width in the game)
  const PARKED = [[-304.2, -351.6, 1.47, 3, 0], [-295.2, -353.4, -1.68, 0, 1], [-295.6, -366, 1.0, 4, 2], [-174.6, -1149.4, 2.1, 3, 3], [-171.6, -1151.2, 2.1, 1, 4], [-168.6, -1153, 2.1, 0, 5]];
  const PAINT = [[0.86, 0.86, 0.84], [0.62, 0.2, 0.17], [0.9, 0.9, 0.88], [0.3, 0.42, 0.6], [0.8, 0.8, 0.8], [0.64, 0.66, 0.68]];
  const inFuel = (x, z) => { if (x < -313.3 || x > -267.8 || z < -382.4 || z > -292.4) return false; let c = false;
    for (let i = 0, j = FUEL.length - 1; i < FUEL.length; j = i++) { const a = FUEL[i], b = FUEL[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const FENCE = [[-176.3, 59.8], [-179.8, 15.8], [-134.4, 13.6], [-129.3, 59.6], [-162.2, 67.1], [-176.3, 59.8]];

  // where the road has its rails (world-prelaz.js's own rule, as there: the corners from sev 2 on, the drops beside the road; not at the start's
  // and the finish's 30 m nor by the pull-offs; short gaps closed, short pieces dropped): a junction there has no gap in them, so its way starts
  // past the road's room
  function railNeed(pulls) {
    const N = T.N, need = [new Uint8Array(N), new Uint8Array(N)];
    for (const c of T.corners || []) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
    for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const b = side > 0 ? T.br[i] : T.bl[i];
      for (const d of [4, 8, 13, 19, 26]) { const o = side * (b + d);
        if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
    const iS0 = T.idx(T.startS + 30), iS1 = T.idx(T.finishS - 30), byPull = (i) => { for (const p of pulls) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 6) return true; return false; };
    for (const side of [-1, 1]) { const nd = need[side > 0 ? 1 : 0];
      for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || byPull(i)) nd[i] = 0;
      for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
      for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; } }
    return need;
  }

  // a thin square beam from A to B (r: its half-width), its four sides facing away from its axis
  function beam(g, A, B, r, col) {
    const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1, ex = dx / L, ey = dy / L, ez = dz / L;
    let ux = -ez, uy = 0, uz = ex; if (Math.hypot(ux, uz) < 0.1) { ux = 0; uy = ez; uz = -ey; }
    const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
    const vx = ey * uz - ez * uy, vy = ez * ux - ex * uz, vz = ex * uy - ey * ux, M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
    const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [(ux * a + vx * b) * r, (uy * a + vy * b) * r, (uz * a + vz * b) * r]);
    for (let k = 0; k < 4; k++) { const p = C[k], q = C[(k + 1) % 4];
      g.quadO([A[0] + p[0], A[1] + p[1], A[2] + p[2]], [B[0] + p[0], B[1] + p[1], B[2] + p[2]], [B[0] + q[0], B[1] + q[1], B[2] + q[2]], [A[0] + q[0], A[1] + q[1], A[2] + q[2]], col, M); }
  }

  function lay({ scen, P, CR, out, root }) {
    const st = { ways: 0, ribbon: 0, cells: 0, skirts: 0, cut: [], pads: 0, bld: BLD.slice(), bldCells: 0, steps: 0, zebras: 0, platform: 0, benches: 0, guide: 0, mast: 0, km: 0, city: 0, verts: 0,
      at: { bench: SPOT.bench.map((b) => +b.moved.toFixed(2)), guide: +SPOT.guide.moved.toFixed(2), mast: +SPOT.mast.moved.toFixed(2), km: SPOT.km.map((k) => +k.moved.toFixed(2)), city: SPOT.city.map((c) => +c.moved.toFixed(2)) },
      stuck: [...SPOT.bench.filter((b) => b.stuck).map(() => 'bench'), ...(SPOT.mast.stuck ? ['mast'] : []), ...SPOT.km.filter((k) => k.stuck).map(() => 'km'), ...SPOT.city.filter((c) => c.stuck).map(() => 'city')] };
    let v0 = 0; for (const g of scen.map.values()) v0 += g.P.length / 3;
    const pads = (P && P.pads) || [], need = railNeed(pads);
    st.rails = +((need[0].reduce((a, b) => a + b, 0) + need[1].reduce((a, b) => a + b, 0)) / (2 * T.N)).toFixed(3);   // (to hold against the builder's own: its out.stats.rails)
    const inPad = (x, z) => { for (const p of pads) if (Math.hypot(x - p.x, z - p.z) < p.r - 0.5) return true; return false; };
    // a house the builder moved back from the road onto a way (L.hotels): the way's cells within its walls (and 0.3 m about them) left out
    const inB = (x, z) => inHouse(x, z, 0.3);
    const quad = (A, B, C, D, col) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadUp(A, B, C, D, [col, col, col, col]);
    const wall = (A, B, C, D, col, ins) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadO(A, B, C, D, col, ins);
    const inRoom = (x, z) => { const n = near(x, z); return !!n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95; };
    // a junction on a stretch with rails: the rows within the road's room left out
    const railed = (rows, fromEnd) => { let lo = 1e9, hi = -1, sd = 0; const R = fromEnd ? rows.slice().reverse() : rows;
      for (const row of R) { let any = false; for (const v of row) { const n = near(v[0], v[2]); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95) { any = true; lo = Math.min(lo, n.i); hi = Math.max(hi, n.i); sd = n.sd; } } if (!any) break; }
      if (hi < 0) return false; const nd = need[sd > 0 ? 1 : 0]; for (let i = Math.max(0, lo - 1); i <= Math.min(T.N - 1, hi + 1); i++) if (nd[i]) return true; return false; };

    // the ways: a ribbon of cells across (4 on a street or a service road, 2 on a path), each corner on the ground one sees, a little over it;
    // where an edge stands over the ground (the culvert's fill, the ground's folds) a bank of earth down to it
    // (gathered in st.poti: world-gudauri.js draws them in a material of their own, with its wheel ruts, ragged edges and snow)
    const cel = new Map(), pot = (V, U, col) => { const key = Math.floor(V[0][0] / 240) + ',' + Math.floor(V[0][2] / 240); let c = cel.get(key); if (!c) cel.set(key, c = { p: [], c: [], e: [] }); for (const q of [0, 1, 2, 0, 2, 3]) { c.p.push(V[q][0], V[q][1], V[q][2]); c.c.push(col[0], col[1], col[2]); c.e.push(U[q][0], U[q][1], U[q][2]); } };
    st.poti = cel;
    PATHS.forEach((pa, k) => {
      if (pa.kind === 4) return;
      const M = pa.W >= 3 ? 4 : 2, lift = 0.06 + 0.006 * (k % 4), c0 = pa.surf === 4 || pa.surf === 3 ? SURF[pa.surf] : SURF[pa.surf], Q = pa.P;
      let rows = Q.map((p, j) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(Q.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, cx = -(b[1] - a[1]) / L, cz = (b[0] - a[0]) / L, R = [];
        for (let m = 0; m <= M; m++) { const o = -pa.W / 2 + pa.W * m / M, x = p[0] + cx * o, z = p[1] + cz * o, h = hAt(x, z, lift); R.push([x, h.y, z, h.b, h.hid]); } return R; });
      for (const fromEnd of pa.both ? [false, true] : [false]) if (railed(rows, fromEnd)) { st.cut.push(pa.id);
        if (fromEnd) { while (rows.length && rows[rows.length - 1].some((v) => inRoom(v[0], v[2]))) rows.pop(); }
        else { let j = 0; while (j < rows.length && rows[j].some((v) => inRoom(v[0], v[2]))) j++; rows = rows.slice(j); } }
      if (rows.length < 2) return;
      st.ways++;
      for (let j = 0; j + 1 < rows.length; j++) { const A = rows[j], B = rows[j + 1], q = 0.95 + 0.08 * rpHash(j >> 2, 300 + k), col = [c0[0] * q, c0[1] * q, c0[2] * q];
        st.ribbon += Math.hypot(B[M >> 1][0] - A[M >> 1][0], B[M >> 1][2] - A[M >> 1][2]);
        for (let m = 0; m < M; m++) { const a = A[m], b = A[m + 1], c = B[m + 1], d = B[m]; if (a[4] && b[4] && c[4] && d[4]) continue;
          if (inPad((a[0] + c[0]) / 2, (a[2] + c[2]) / 2)) { st.pads++; continue; }
          if (inB((a[0] + c[0]) / 2, (a[2] + c[2]) / 2)) { st.bldCells++; continue; }
          const o0 = pa.W * (m / M - 0.5), o1 = pa.W * ((m + 1) / M - 0.5), hw = pa.W / 2, sf = pa.surf; pot([a, b, c, d], [[o0, hw, sf], [o1, hw, sf], [o1, hw, sf], [o0, hw, sf]], col); st.cells++; }
        for (const m of [0, M]) { const a = A[m], d = B[m]; if (a[4] || d[4] || Math.max(a[1] - a[3], d[1] - d[3]) <= 0.085) continue;
          if (inPad((a[0] + d[0]) / 2, (a[2] + d[2]) / 2) || inB((a[0] + d[0]) / 2, (a[2] + d[2]) / 2)) continue;
          const c = A[M >> 1]; if (c) pot([[a[0], a[3] - 0.1, a[2]], [d[0], d[3] - 0.1, d[2]], d, a], [[0, 9, 9], [0, 9, 9], [0, 9, 9], [0, 9, 9]], SKIRT); st.skirts++; } }
    });
    st.ribbon = Math.round(st.ribbon);

    // the steps: a concrete step every 0.9 m of the way, each a slab on the ground's slope (over the ditch on the culvert's fill); none on the
    // road and its strip, none within the road's room where its rails run
    for (const pa of PATHS) { if (pa.kind !== 4) continue; const Q = pa.Q;
      const n0 = near(Q[0][0], Q[0][1]), cut = !!n0 && need[n0.sd > 0 ? 1 : 0][n0.i] === 1; if (cut) st.cut.push(pa.id);
      for (let j = 0; j + 1 < Q.length; j++) { const x0 = Q[j][0], z0 = Q[j][1], dx = Q[j + 1][0] - x0, dz = Q[j + 1][1] - z0, L = Math.hypot(dx, dz), rot = Math.atan2(dz, dx);
        for (let d = 0.45; d < L; d += 0.9) { const x = x0 + dx * d / L, z = z0 + dz * d / L, n = near(x, z);
          if (n && Math.abs(n.lat) < wAt(n.i) + 0.3) continue; if (cut && inRoom(x, z)) continue;
          const y = hAt(x, z, 0).y; box(scen.get(x, z), x, y - 0.3, z, 0.9, 0.42, pa.W, rot, CONC, CONC_T); st.steps++; } } }

    // the crossings: white bars along the road, 0.5 m wide, 0.5 m apart, 3 m long, the middle one on the centre line (as the game's other crossings)
    for (const [x, z] of ZEBRA) { const n = near(x, z); if (!n) continue; const w = wAt(n.i), s0 = n.s - 1.5, s1 = n.s + 1.5;
      for (let u = -Math.floor(w - 0.6); u <= w - 0.6; u += 1) quad(at(s0, u - 0.25, 0.045), at(s0, u + 0.25, 0.045), at(s1, u + 0.25, 0.045), at(s1, u - 0.25, 0.045), [0.95, 0.95, 0.92]);
      st.zebras++; }

    // the bus platform: a low concrete slab beside the asphalt past its strip (out to just past the map's point), 10 m along the road, its kerb
    // lighter; low (0.1 m over the road), as the cars' wheels may run onto it (graphics only)
    if (SPOT.plat) { const n = SPOT.plat, sd = n.sd, w = wAt(n.i), o0 = w + 0.45, o1 = Math.min(bar(n.i, sd) - 0.3, Math.abs(n.lat) + 0.6), TOP = 0.1, Pp = (s, o, y) => at(s, sd * o, y);
      const Rp = API.rng(6251), tone = (c) => { const k = 0.93 + 0.12 * Rp(); return [c[0] * k, c[1] * k, c[2] * (k - 0.01 * Rp())]; }, SL = [0.475, 0.468, 0.45], KB = [0.55, 0.545, 0.525], GAP = [0.25, 0.24, 0.215];   // (weathered concrete, cast in slabs of 2 m)
      for (let k = 0; k < 10; k++) { const s0 = n.s - 5 + k, s1 = s0 + 1, ins = at(s0 + 0.5, sd * (o0 + o1) / 2, -1), sj = k % 2 ? s1 - 0.035 : s1, om = (o0 + 0.3 + o1) / 2;
        quad(Pp(s0, o0, TOP), Pp(s0, o0 + 0.3, TOP), Pp(sj, o0 + 0.3, TOP), Pp(sj, o0, TOP), tone(KB));
        for (const [oa, ob] of [[o0 + 0.3, om], [om, o1]]) quad(Pp(s0, oa, TOP), Pp(s0, ob, TOP), Pp(sj, ob, TOP), Pp(sj, oa, TOP), tone(SL));
        if (sj < s1) quad(Pp(sj, o0, TOP), Pp(sj, o1, TOP), Pp(s1, o1, TOP), Pp(s1, o0, TOP), GAP);
        wall(Pp(s0, o0, -0.06), Pp(s1, o0, -0.06), Pp(s1, o0, TOP), Pp(s0, o0, TOP), KB, ins);
        wall(Pp(s0, o1, -0.3), Pp(s1, o1, -0.3), Pp(s1, o1, TOP), Pp(s0, o1, TOP), SL, ins);
        if (k === 0 || k === 9) { const s = k ? s1 : s0; wall(Pp(s, o0, -0.3), Pp(s, o1, -0.3), Pp(s, o1, TOP), Pp(s, o0, TOP), SL, ins); } }
      st.platform = 1; st.off = [-4.2, -1.4, 1.4, 4.2].map((d) => { const p = Pp(n.s + d, (o0 + o1) / 2, 0); return [p[0], p[2], 1.9]; }); }   // (off: the grass's places it takes, js/world-gudauri.js tufts)

    // the benches: a wooden seat on the ground and its back, along the road, facing it
    for (const b of SPOT.bench) { const n = near(b.x, b.z); if (!n) continue; const g = scen.get(b.x, b.z), hd = Math.atan2(T.tz[n.i], T.tx[n.i]), ox = T.nx[n.i] * n.sd, oz = T.nz[n.i] * n.sd;
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-0.8, -0.25], [0.8, -0.25], [0.8, 0.25], [-0.8, 0.25]]) { const y = hAt(b.x + T.tx[n.i] * u + ox * v, b.z + T.tz[n.i] * u + oz * v, 0).b; lo = Math.min(lo, y); hi = Math.max(hi, y); }
      box(g, b.x, lo - 0.05, b.z, 1.6, hi - lo + 0.5, 0.42, hd, WOOD);
      box(g, b.x + ox * 0.18, hi + 0.45, b.z + oz * 0.18, 1.6, 0.42, 0.07, hd, WOOD);
      st.benches++; }

    // the guidepost: a post with two blank boards, one along the road, one along the side street by it
    { const p = SPOT.guide, g = scen.get(p.x, p.z), y = hAt(p.x, p.z, 0).b, n = p.n; let hs = n ? Math.atan2(T.tz[n.i], T.tx[n.i]) : 0, hw = hs + Math.PI / 2;
      let bw = null, bd = 1e9; for (const pa of PATHS) { const d = dWay(pa, p.x, p.z); if (d < bd) { bd = d; bw = pa; } }
      if (bw && bd < 30) { const a = bw.P[0], b = bw.P[Math.min(bw.P.length - 1, 40)]; hw = Math.atan2(b[1] - a[1], b[0] - a[0]); }
      box(g, p.x, y - 0.2, p.z, 0.11, 2.8, 0.11, hs, [0.62, 0.6, 0.56]);
      box(g, p.x + Math.cos(hs) * 0.38, y + 2.2, p.z + Math.sin(hs) * 0.38, 0.85, 0.2, 0.03, hs, PALE);
      box(g, p.x + Math.cos(hw) * 0.38, y + 1.9, p.z + Math.sin(hw) * 0.38, 0.85, 0.2, 0.03, hw, PALE);
      st.guide = 1; }

    // the mast: a concrete base, (a) a lattice tower (four legs drawing in, a ring and crossed braces in each panel) or (b) a tubular one, the
    // antennas' three panels near the top on a platform, the cabinet beside it; out past the verge's ditch
    { const p = SPOT.mast, n = p.n, g = scen.get(p.x, p.z), rot = n ? Math.atan2(T.tz[n.i], T.tx[n.i]) : 0, ca = Math.cos(rot), sa = Math.sin(rot), H = MAST_H;
      const loc = (u, v) => [p.x + ca * u - sa * v, p.z + sa * u + ca * v];
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const [x, z] = loc(u * MAST_HALF, v * MAST_HALF), y = caGround(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const y0 = hi + 0.15;
      box(g, p.x, lo - 0.3, p.z, 2 * MAST_HALF, y0 - lo + 0.3, 2 * MAST_HALF, rot, CONC, CONC_T);
      { const [x, z] = loc(0, -(MAST_HALF + 0.9)); box(g, x, caGround(x, z) - 0.1, z, 1.3, 1.75, 0.7, rot, CAB, CAB); }
      let rTop;
      if (!TOWER_B) { const b0 = 1.55, b1 = 0.5, NP = 7, bAt = (h) => b0 + (b1 - b0) * h / H, cor = (h, k) => { const b = bAt(h), [x, z] = loc((k === 0 || k === 3 ? -1 : 1) * b, (k < 2 ? -1 : 1) * b); return [x, y0 + h, z]; };
        for (let lv = 0; lv < NP; lv++) { const h0 = H * lv / NP, h1 = H * (lv + 1) / NP;
          for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; beam(g, cor(h0, k), cor(h1, k), 0.07, STEEL); beam(g, cor(h1, k), cor(h1, k2), 0.04, STEEL);
            beam(g, cor(h0, k), cor(h1, k2), 0.03, STEEL); beam(g, cor(h0, k2), cor(h1, k), 0.03, STEEL); } }
        rTop = b1 + 0.35; }
      else { cyl(g, p.x, y0, p.z, 0.5, H, 12, STEEL, STEEL, 0.28); rTop = 0.75; }
      cyl(g, p.x, y0 + H - 2.4, p.z, rTop + 0.2, 0.12, 10, STEEL, STEEL);
      for (let k = 0; k < 3; k++) { const a = rot + k * Math.PI * 2 / 3 + Math.PI / 6, x = p.x + Math.cos(a) * rTop, z = p.z + Math.sin(a) * rTop;
        box(g, x, y0 + H - 2.2, z, 0.32, 1.5, 0.13, a + Math.PI / 2, PANEL, PANEL); }
      cyl(g, p.x, y0 + H, p.z, 0.05, 1.6, 5, STEEL, STEEL, 0.02);
      st.mast = TOWER_B ? 2 : 1; }

    // the kilometre stones: a white post 0.85 m high, thin along the road (its faces to both ways)
    for (const p of SPOT.km) { const g = scen.get(p.x, p.z), y = caGround(p.x, p.z), hs = p.n ? Math.atan2(T.tz[p.n.i], T.tx[p.n.i]) : 0;
      box(g, p.x, y - 0.25, p.z, 0.16, 1.1, 0.4, hs, WHITE, WHITE); st.km++; }

    // the place's boards: a grey post, the white board in a dark frame across the road, facing the way in
    for (const p of SPOT.city) { const g = scen.get(p.x, p.z), y = caGround(p.x, p.z), hs = p.n ? Math.atan2(T.tz[p.n.i], T.tx[p.n.i]) : 0, hc = hs + Math.PI / 2;
      box(g, p.x, y - 0.3, p.z, 0.08, 2.5, 0.08, hs, STEEL);
      box(g, p.x, y + 1.62, p.z, 0.03, 0.56, 1.24, hs, FRAME, FRAME); box(g, p.x, y + 1.66, p.z, 0.05, 0.48, 1.16, hs, WHITE, WHITE); st.city++; }

    // the street lamps of the lit stretch (none on a bank far below or above the road)
    st.lamps = 0; for (const q of LAMPS) { const y = caGround(q.x, q.z), d = T.hy[q.i] - y; if (Math.abs(d) > 4) continue;
      World.cesta.svetilka(scen.get(q.x, q.z), q.x, y, q.z, Math.atan2(-q.sd * T.nz[q.i], -q.sd * T.nx[q.i]), 8.2 + Math.max(0, d)); if (CR && CR.avoid) CR.avoid(q.x, q.z, 0.7); st.lamps++; }

    // the guard rails, where the builder has its flat steel strip: in front of it a beam pressed to a W, as high as the strip, in lengths
    // of 4 m from post to post, each a shade of its own, dusty below
    st.beam = 0; if (out && out.barKind) {
      const W = [[-0.01, 0.44, 0.55], [0.07, 0.5, 0.74], [0.08, 0.55, 0.98], [0.02, 0.625, 0.62], [0.08, 0.7, 0.9], [0.07, 0.75, 1.04], [-0.01, 0.815, 1.1]];
      for (const sd of [-1, 1]) for (let i = 0; i < T.N - 1; i++) { const j = i + 1; if (out.barKind(i, sd) !== 0 || out.barKind(j, sd) !== 0) continue;
        const g = scen.get(T.px[i], T.pz[i]), q = (k, [e, y]) => { const o = sd * (bar(k, sd) + 0.115 - e); return [T.px[k] + T.nx[k] * o, T.hy[k] + y, T.pz[k] + T.nz[k] * o]; }, back = q(i, [-3, 0.62]);
        const f = 0.93 + 0.14 * (((i >> 1) * 0.618034 + (sd > 0 ? 0.31 : 0)) % 1), c = (m, k) => { const d = k < 2 ? 0.94 : 1; return [0.56 * m * f, 0.575 * m * f * (d + 0.03), 0.585 * m * f * d]; };
        for (let k = 0; k < W.length - 1; k++) { const a = c(W[k][2], k), b = c(W[k + 1][2], k + 1); g.quadO(q(i, W[k]), q(j, W[k]), q(j, W[k + 1]), q(i, W[k + 1]), null, back, null, [a, a, b, b]); }
        st.beam++; } }

    // the waste containers of the map (amenity=waste_disposal): four-wheeled, of galvanised sheet, 1.4 m wide, tapered down, with a domed lid
    for (const [x0, z0] of BINS) { const p = spot(x0, z0, 0.9, 0.7, 0.7); if (p.stuck || !p.n) continue; const g = scen.get(p.x, p.z), y = caGround(p.x, p.z) + 0.17, h = Math.atan2(T.tz[p.n.i], T.tx[p.n.i]);
      const cs = Math.cos(h), sn = Math.sin(h), pt = (u, v, w) => [p.x + u * cs - v * sn, y + w, p.z + u * sn + v * cs], C = [0.52, 0.55, 0.54], D = [0.42, 0.45, 0.44], L = [0.6, 0.63, 0.62], mid = pt(0, 0, 0.6);
      const ring = (a, b, w) => [pt(-a, -b, w), pt(a, -b, w), pt(a, b, w), pt(-a, b, w)], r0 = ring(0.56, 0.4, 0), r1 = ring(0.68, 0.52, 0.92), r2 = ring(0.7, 0.54, 0.98), r3 = ring(0.64, 0.4, 1.12), r4 = ring(0.6, 0.16, 1.2);
      for (const [lo, hi, a, b] of [[r0, r1, D, C], [r1, r2, L, L], [r2, r3, L, L], [r3, r4, L, L]]) for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.quadO(lo[k], lo[j], hi[j], hi[k], null, mid, null, [a, a, b, b]); }
      g.quadO(r4[0], r4[1], r4[2], r4[3], L, mid);
      for (const [u, v] of [[-0.5, -0.33], [0.5, -0.33], [0.5, 0.33], [-0.5, 0.33]]) { const w = pt(u, v, 0); box(g, w[0], y - 0.2, w[2], 0.16, 0.2, 0.05, h, [0.12, 0.12, 0.12], [0.12, 0.12, 0.12]); }
      st.bins = (st.bins || 0) + 1; }

    // the field fence of the map (its kind not mapped: plain posts every 3 m and two wires), 40 m off the road
    { const S = []; for (let k = 0; k < FENCE.length - 1; k++) { const [ax, az] = FENCE[k], [bx, bz] = FENCE[k + 1], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 3)); for (let j = 0; j < m; j++) S.push([ax + (bx - ax) * j / m, az + (bz - az) * j / m]); } S.push(FENCE[FENCE.length - 1]);
      const free = ([x, z]) => { const n = near(x, z); return !(n && Math.abs(n.lat) < bar(n.i, n.sd) + 1) && !inB(x, z); }, PC = [0.4, 0.36, 0.31], WC = [0.5, 0.5, 0.48];
      for (let k = 0; k < S.length; k++) { const a = S[k]; if (!free(a)) continue; const y = caGround(a[0], a[1]), g = scen.get(a[0], a[1]); box(g, a[0], y - 0.25, a[1], 0.1, 1.5, 0.1, k * 0.7, PC); st.posts = (st.posts || 0) + 1;
        const b = S[k + 1]; if (!b || !free(b)) continue; const yb = caGround(b[0], b[1]); for (const w of [0.55, 1.05]) beam(g, [a[0], y + w, a[1]], [b[0], yb + w, b[1]], 0.013, WC); } }

    znacaj({ scen, CR, st, need, root });

    st.inHouse = [['guide', SPOT.guide], ['mast', SPOT.mast], ...SPOT.bench.map((q) => ['bench', q]), ...SPOT.km.map((q) => ['km', q]), ...SPOT.city.map((q) => ['city', q])].filter(([, q]) => inB(q.x, q.z)).map(([k]) => k);
    for (const g of scen.map.values()) st.verts += g.P.length / 3; st.verts -= v0;
    return st;
  }

  /* ---- the place's life by the road (FUEL, PUMPS, TERM, GATE, PARKED above); all in the scenery's chunks, nothing to hit ---- */
  function znacaj({ scen, CR, st, need, root }) {
    const low = API.LOD.tier === 0, R = API.rng(8119), past = (x, z) => { const n = near(x, z); return !!n && need[n.sd > 0 ? 1 : 0][n.i] === 1 && Math.abs(n.lat) > bar(n.i, n.sd) - 0.6; };
    // the station's ground: rows across it, each from its western edge to its edge by the road, on the ground as it lies (over the verge too, so that
    // the wheels run on it as on the verge); one sheet in the material of the side roads, whose shader (js/world-gudauri.js) draws the worn asphalt, the ragged
    // edge, the stains and the winter's trodden snow from gdC: metres in from its edge (none along the road), 100 + how stained, metres from where the tyres keep the snow off
    { const DZ = low ? 2.2 : 1.2, NX = low ? 12 : 26, rows = [], blot = Array.from({ length: 26 }, () => [-311 + 42 * R(), -380 + 86 * R(), 1.5 + 3.5 * R(), 0.05 + 0.08 * R()]);
      for (let z = -382.2; z < -292.5; z += DZ) { let a = 1e9, b = -1e9;
        for (let i = 0, j = FUEL.length - 1; i < FUEL.length; j = i++) { const p = FUEL[i], q = FUEL[j]; if ((p[1] > z) === (q[1] > z)) continue; const x = (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]) + p[0]; a = Math.min(a, x); b = Math.max(b, x); }
        // (up to the road's asphalt and no further: its white line stays clear)
        for (let n; b > a && (n = near(b, z)) && Math.abs(n.lat) < wAt(n.i) + 0.25;) b -= 0.1;
        if (b - a < 0.5) continue; const row = [];
        for (let m = 0; m <= NX; m++) { const x = a + (b - a) * m / NX, h = hAt(x, z, 0.07); let k = 0;
          for (const q of blot) { const d = Math.hypot(x - q[0], z - q[1]) / q[2]; if (d < 1) k += q[3] * (1 - d * d); }
          for (const l of PUMPS) if (Math.abs(x - l[0] + (z - l[1]) * -0.105) < 1.6 && z < -340 && z > -362) k += 0.1;
          row.push([x, h.hid ? h.y : h.b + 0.07, z, h.hid, k]); }
        rows.push(row); }
      // where the ground's folds between the corners would stand over the slab, the corners up to clear them
      const lift = (a, b) => { for (const t of [0.5, 0.25, 0.75]) { const e = hAt(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t, 0.07), d = e.b + 0.05 - a[1] - (b[1] - a[1]) * t; if (!e.hid && d > 0) { a[1] += d; b[1] += d; } } };
      for (let j = 0; j < rows.length; j++) for (let m = 0; m <= NX; m++) { if (m < NX) lift(rows[j][m], rows[j][m + 1]); if (j + 1 < rows.length) { lift(rows[j][m], rows[j + 1][m]); if (m < NX) { lift(rows[j][m], rows[j + 1][m + 1]); lift(rows[j][m + 1], rows[j + 1][m]); } } }
      st.fuel = 0; let sM = null; root.traverse((q) => { if (q.isMesh && q.userData.stranska) sM = q.material; });
      const at = new Map(), V = [], U = [], C = [], D = [], I = [], seg = (x, z, p, q) => { const u = q[0] - p[0], v = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * u + (z - p[1]) * v) / (u * u + v * v))); return Math.hypot(p[0] + u * t - x, p[1] + v * t - z); };
      const rim = FUEL.map((p, i) => [p, FUEL[(i + 1) % FUEL.length]]).filter(([p, q]) => { const n = near((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); return !n || Math.abs(n.lat) > wAt(n.i) + 2; });   // (its edges but the one along the road)
      const vert = (v) => { let q = at.get(v); if (q !== undefined) return q; at.set(v, q = at.size); const [x, y, z, , k] = v, n = near(x, z); let e = 5, w = n ? Math.abs(n.lat) - wAt(n.i) : 12;
        for (const [a, b] of rim) e = Math.min(e, seg(x, z, a, b)); for (const l of PUMPS) w = Math.min(w, 2 + Math.hypot(Math.max(0, Math.abs(x - l[0] + (z - l[1]) * -0.105) - 1.2), Math.max(0, z + 340, -362 - z)));
        V.push(x, y, z); U.push(x / 8, z / 8); C.push(...API.plGCol(x, z)); D.push(e, 100 + Math.min(0.9, k * 4), Math.min(12, Math.max(0, w)), 99); return q; };
      for (let j = 0; j + 1 < rows.length; j++) for (let m = 0; m < NX; m++) { const a = rows[j][m], b = rows[j][m + 1], c = rows[j + 1][m + 1], d = rows[j + 1][m]; if (a[3] && b[3] && c[3] && d[3] || past((a[0] + c[0]) / 2, (a[2] + c[2]) / 2)) continue;   // (under the houses too; not beyond the road's barrier)
        const k = [a, b, c, d].map(vert); I.push(k[0], k[2], k[1], k[0], k[3], k[2]); st.fuel++; }
      if (sM && I.length) API.ownRnd(() => { const g = new THREE.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); A('position', V, 3); A('uv', U, 2); A('color', C, 3); A('gdC', D, 4); A('gdO', new Array(at.size).fill(0), 1);
        g.attributes.color.noSeason = true; g.setIndex(I); g.computeVertexNormals(); const M = new THREE.Mesh(g, sM); M.receiveShadow = true; M.userData.tlak = 1; root.add(M); }); }
    // the two islands between the three lanes: a kerbed slab, two pumps on it (a pale cabinet, a dark display on both faces, the hose at its side)
    st.pumps = 0; for (let k = 0; k < 2; k++) { const a = PUMPS[k], b = PUMPS[k + 1], p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = [(a[2] + b[2]) / 2, (a[3] + b[3]) / 2], x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, h = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(h), s = Math.sin(h), g = scen.get(x, z);
      let y = -1e9, lo = 1e9; for (const u of [-3, 0, 3]) { const e = caGround(x + c * u, z + s * u); y = Math.max(y, e); lo = Math.min(lo, e); } y += 0.2;
      box(g, x, lo - 0.1, z, 6.6, y - lo + 0.1, 1.1, h, CONC, CONC_T);
      for (const u of [-1.7, 1.7]) { const px = x + c * u, pz = z + s * u; box(g, px, y, pz, 0.95, 1.75, 0.5, h, PANEL, CAB); box(g, px, y + 1.12, pz, 0.7, 0.42, 0.54, h, FRAME, FRAME); box(g, px + c * 0.52, y + 0.5, pz + s * 0.52, 0.09, 0.95, 0.2, h, FRAME, FRAME); st.pumps++; } }
    // the payment terminals: a cabinet with a dark screen towards the road, under a small roof
    st.term = 0; for (const [x0, z0] of TERM) { const p = spot(x0, z0, 1, 0.8, 0.6); if (p.stuck || !p.n) continue; const i = p.n.i, sd = p.n.sd, h = Math.atan2(T.tz[i], T.tx[i]), g = scen.get(p.x, p.z), y = caGround(p.x, p.z), fx = -T.nx[i] * sd, fz = -T.nz[i] * sd;
      box(g, p.x, y - 0.2, p.z, 0.9, 0.32, 0.9, h, CONC, CONC_T); box(g, p.x, y + 0.12, p.z, 0.72, 1.7, 0.55, h, CAB, CAB); box(g, p.x + fx * 0.27, y + 1.05, p.z + fz * 0.27, 0.5, 0.45, 0.05, h, FRAME, FRAME); box(g, p.x + fx * 0.1, y + 1.82, p.z + fz * 0.1, 0.9, 0.08, 0.85, h, STEEL, STEEL); st.term++; }
    // the barrier: a cabinet on the side road's edge, the boom across it in white and red, its rest on the far edge
    { const [x, z, h, W] = GATE, nx = -Math.sin(h), nz = Math.cos(h), g = scen.get(x, z), Q = (o) => [x + nx * o, z + nz * o], a = Q(-W / 2 - 0.7), b = Q(W / 2 + 0.5), ya = caGround(a[0], a[1]), yb = caGround(b[0], b[1]);
      box(g, a[0], ya - 0.2, a[1], 0.5, 1.35, 0.42, h, CAB, STEEL); box(g, b[0], yb - 0.2, b[1], 0.1, 1.15, 0.1, h, STEEL, STEEL);
      const n = 8, at1 = (t) => [a[0] + (b[0] - a[0]) * t, ya + 0.98 + (yb + 0.98 - ya - 0.98) * t, a[1] + (b[1] - a[1]) * t];
      for (let k = 0; k < n; k++) beam(g, at1(k / n), at1((k + 1) / n), 0.055, k % 2 ? RED : WHITE); st.gate = 1; }
    // the parked cars, past the road's barrier and off the houses (none where there is no room)
    st.cars = 0; for (const [x, z, h, kind, c] of PARKED) { const n = near(x, z); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 2.6 || !inFuel(x, z) && inHouse(x, z, 1)) continue;
      API.parkedCar(scen.get(x, z), x, caGround(x, z) + 0.08, z, h, PAINT[c], kind); if (CR && CR.avoid) CR.avoid(x, z, 2.6); st.cars++; }
    st.na = inFuel;   // (no tufts and stones on the station's ground: js/world-gudauri.js)
  }
})();
