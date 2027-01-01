/* =========================================================================
   WORLD — Krásna Hôrka, Slovaška (theme 'krasnahorka'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style; its own
   things in S.extra. Made by tools/nova-proga.mjs (the style from tools/predogled/proge.json).
   The castle on the hill at the top (Matej, 15. 11. 2026: "grad naredi podrobno po resnični obliki ... kot cel grad (strehe, stolpi), samo od
   zunaj"): its walls after the castle's outline in OpenStreetMap (ways 112611305 and the buildings in it), its height after the hill's peak
   (485 m), whole, from outside only: white walls, roofs of red-orange fired clay tiles as after the restoration, round bastions, the main tower, the chapel with
   its apse, the gate tower at the end of the road. No inscriptions, statues, coats of arms or ornaments. The surface model (Copernicus DSM) has
   the castle's roofs in it: the hilltop is levelled under it first (S.pads), the castle's own buildings left out of the import's (S.bldOmit),
   no trees on the hill (S.excl).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore) return;
  // the castle's literals below are in the frame of the first, short import (its start by the castle); the road now starts 3.4 km away on II/549
  // (22. 11. 2026), so castle() draws in the old frame and shifts every point by D (the new origin, DEM base 621.95 m instead of 452.12 m)
  const DX = -918.0, DY = -169.83, DZ = 1033.4;
  const CX = -516, CZ = 331;   // (the castle's middle, in the old frame)
  // the castle's outer wall (OSM way 112611305, in the track's metres: x east, z south)
  const RING = [[-565.5, 299.4], [-563.9, 298.3], [-562.5, 297.8], [-560.9, 297.7], [-559.5, 298], [-558.2, 298.7], [-556.7, 300.1], [-535.6, 297.3], [-488.5, 295.6],
    [-487.9, 294.1], [-487, 292.5], [-485.8, 291.4], [-484.2, 290.6], [-483.2, 290.3], [-481.3, 290.2], [-480.7, 291.3], [-477.8, 291.5], [-475.7, 292.8], [-474, 295.1],
    [-473.2, 297.9], [-473.6, 301.2], [-475.2, 303.5], [-465.4, 315.7], [-464.3, 315.6], [-464.1, 316.8], [-465.1, 317.1], [-467.3, 326.3], [-473, 337.5], [-479.1, 353.5],
    [-488.5, 360.6], [-488.1, 361.4], [-494.8, 371.8], [-528.7, 357.3], [-550.1, 341.3], [-556.1, 334.3], [-551.6, 331.7], [-560.3, 309.1], [-560.8, 309.3], [-561.8, 309.3],
    [-563.3, 309], [-564.6, 308.3], [-566.1, 306.9], [-566.6, 306.1], [-567.2, 304.1], [-567.1, 302.6], [-566.9, 301.4]];
  const T0 = 35;   // (the top of the castle's terrace: the hill's peak, 485 m, is about 32.7)
  const WALL = [0.86, 0.84, 0.78], WALL2 = [0.8, 0.78, 0.72], STONE = [0.55, 0.52, 0.47], STONE2 = [0.44, 0.42, 0.38], ROOF = [0.5, 0.25, 0.17], ROOF2 = [0.45, 0.22, 0.15],   // (the roofs: new fired clay tiles, red-orange, as after the restoration: the user's choice, 25. 12. 2026, krasnahorka-strehe-2512 = B; the shades are an estimate)
    IRON = [0.26, 0.24, 0.23], WIN = [0.15, 0.14, 0.13], GATE = [0.1, 0.09, 0.09];
  // the wings (the spines of the buildings in OSM): the points, the width, the eave
  const WINGS = [
    [[[-556, 300.8], [-507, 300]], 6, 45],   // north
    [[[-556.1, 307.5], [-547.4, 330.1]], 8.5, 45],   // west
    [[[-530.5, 300], [-530, 320]], 9, 47],   // the upper castle's palace
    [[[-508.5, 300], [-506, 334]], 7, 44],
    [[[-541, 324.5], [-512, 340.5]], 8, 43],
    [[[-549.5, 337.6], [-527.4, 354.3], [-497, 366.5]], 7, 41],   // south
    [[[-490, 299.5], [-478.5, 305.5], [-470.5, 317], [-472.5, 327.5], [-477.5, 339], [-483.5, 352.5]], 6, 40],   // the lower castle along the east wall
  ];

  function castle(ctx) {
    const { box, cyl, cone, gable } = World.api, gH0 = ctx.out.groundH, g0 = ctx.scen.get(CX + DX, CZ + DZ);
    const gH = (x, z) => gH0(x + DX, z + DZ) - DY, S = p => [p[0] + DX, p[1] + DY, p[2] + DZ];
    const g = Object.create(g0);   // (every triangle goes through tri/triN: shift its points there)
    g.tri = (a, b, c, ...r) => g0.tri(S(a), S(b), S(c), ...r);
    g.triN = (a, b, c, ...r) => g0.triN(S(a), S(b), S(c), ...r);
    // the terrace: the outer wall from the hill up to T0 (stone, darker at its foot), its top, a parapet round it
    let A = 0; for (let i = 0; i < RING.length; i++) { const p = RING[i], q = RING[(i + 1) % RING.length]; A += p[0] * q[1] - q[0] * p[1]; }
    const sg = A > 0 ? 1 : -1;
    for (let i = 0; i < RING.length; i++) {
      const p = RING[i], q = RING[(i + 1) % RING.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1;
      const nx = -dz / L * sg, nz = dx / L * sg, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;   // (n: inward)
      const yp = gH(p[0], p[1]) - 1.5, yq = gH(q[0], q[1]) - 1.5;
      g.quadO([p[0], yp, p[1]], [q[0], yq, q[1]], [q[0], T0, q[1]], [p[0], T0, p[1]], STONE, [mx + nx, (T0 + yp) / 2, mz + nz], null, [STONE2, STONE2, STONE, STONE]);
      if (L > 0.8) {   // the parapet (higher along the lower castle's east side and beside the gate: the curtain wall)
        const hi = mx > -505 ? 4.5 : mz > 345 ? 3.2 : 1.3;
        box(g, mx + nx * 0.35, T0, mz + nz * 0.35, L + 0.5, hi, 0.7, Math.atan2(dz, dx), WALL2, STONE, true);
      }
    }
    const tri = THREE.ShapeUtils.triangulateShape(RING.map(p => new THREE.Vector2(p[0], p[1])), []), up = [STONE, STONE, STONE];
    for (const [a, b, c] of tri) g.triUp([RING[a][0], T0, RING[a][1]], [RING[b][0], T0, RING[b][1]], [RING[c][0], T0, RING[c][1]], up);

    // a wing: white walls from the terrace to the eave, rows of dark windows on both long sides, a steep roof
    const wing = (pts, w, ye) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), rot = Math.atan2(dz, dx), ux = dx / L, uz = dz / L;
        const cx = (ax + bx) / 2, cz = (az + bz) / 2, hgt = ye - T0;
        box(g, cx, T0, cz, L + w * 0.9, hgt, w, rot, WALL, WALL, true);
        gable(g, cx, ye, cz, L + w * 0.9 + 0.8, w + 1, w * 0.6, rot, i % 2 ? ROOF2 : ROOF, WALL);
        for (const sd of [-1, 1]) {   // (the windows: every 3.2 m, a floor every 3 m from 2.4 m over the terrace)
          const ox = -uz * sd * (w / 2 + 0.04), oz = ux * sd * (w / 2 + 0.04), inn = [cx, (T0 + ye) / 2, cz];
          for (let y = T0 + 2.4; y + 1.6 < ye - 0.8; y += 3) for (let t = -L / 2 + 1.6; t <= L / 2 - 1.2; t += 3.2) {
            const px = cx + ux * t + ox, pz = cz + uz * t + oz, hx = ux * 0.55, hz = uz * 0.55;
            g.quadO([px - hx, y, pz - hz], [px + hx, y, pz + hz], [px + hx, y + 1.6, pz + hz], [px - hx, y + 1.6, pz - hz], WIN, inn);
          }
        }
      }
    };
    for (const [pts, w, ye] of WINGS) wing(pts, w, ye);

    // the main tower on the peak: square, a pyramid roof
    box(g, -521, T0, 319, 7.5, 56 - T0, 7.5, 0, WALL, WALL, true);
    for (const [ox, oz] of [[0, -3.79], [0, 3.79], [-3.79, 0], [3.79, 0]]) for (let y = 47; y < 55; y += 3.5) {
      const vx = oz ? 0.45 : 0, vz = ox ? 0.45 : 0, px = -521 + ox, pz = 319 + oz;
      g.quadO([px - vx, y, pz - vz], [px + vx, y, pz + vz], [px + vx, y + 1.4, pz + vz], [px - vx, y + 1.4, pz - vz], WIN, [-521, y, 319]);
    }
    cone(g, -521, 56, 319, 7.5 / Math.SQRT2 + 0.5, 10, 4, ROOF, ROOF2, Math.PI / 4);
    box(g, -521, 66, 319, 0.25, 1.6, 0.25, 0, IRON);   // (the finial)

    // the chapel: its nave across the south of the upper castle, the apse to the east, a turret on the ridge
    const cr = Math.atan2(6.5, 14.9), ccx = -504, ccz = 347.25;
    box(g, ccx, T0, ccz, 16, 43 - T0, 12.5, cr, WALL, WALL, true);
    gable(g, ccx, 43, ccz, 16.8, 13.5, 7, cr, ROOF, WALL);
    cyl(g, -496.5, T0, 350.5, 6, 43 - T0, 10, WALL);
    cone(g, -496.5, 43, 350.5, 6.6, 5.5, 10, ROOF, ROOF2, 0);
    for (let k = 0; k < 3; k++) { const a = cr - 0.9 + k * 0.9, px = -496.5 + Math.cos(a) * 6.04, pz = 350.5 + Math.sin(a) * 6.04, vx = -Math.sin(a) * 0.5, vz = Math.cos(a) * 0.5;   // (tall windows of the apse)
      g.quadO([px - vx, 37, pz - vz], [px + vx, 37, pz + vz], [px + vx, 41, pz + vz], [px - vx, 41, pz - vz], WIN, [-496.5, 39, 350.5]); }
    box(g, ccx, 47, ccz, 1.8, 4.5, 1.8, cr, WALL);
    cone(g, ccx, 51.5, ccz, 1.6, 4.5, 8, ROOF, ROOF2, 0);

    // the round bastions (from the hill, over the terrace) and their cone roofs
    for (const [x, z, r, top, rh] of [[-561.8, 303.5, 5.5, 43, 6.5], [-479.8, 296.5, 7, 41, 7.5], [-553.5, 336, 3.5, 42, 5]]) {
      const y0 = gH(x, z) - 1.5;
      cyl(g, x, y0, z, r, T0 - y0, 12, STONE);
      cyl(g, x, T0, z, r, top - T0, 12, WALL);
      cone(g, x, top, z, r + 0.6, rh, 12, ROOF, ROOF2, 0);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3, px = x + Math.cos(a) * (r + 0.04), pz = z + Math.sin(a) * (r + 0.04), vx = -Math.sin(a) * 0.4, vz = Math.cos(a) * 0.4;
        g.quadO([px - vx, top - 3, pz - vz], [px + vx, top - 3, pz + vz], [px + vx, top - 1.8, pz + vz], [px - vx, top - 1.8, pz - vz], WIN, [x, top - 2, z]); }
    }

    // the gate tower at the end of the road: the gateway dark, facing out
    const gr = Math.atan2(371.8 - 361.4, -494.8 + 488.1), gx = -492.5, gz = 365.5, gy0 = gH(gx, gz) - 1.5;
    box(g, gx, gy0, gz, 7, 44 - gy0, 6, gr, WALL, WALL, true);
    cone(g, gx, 44, gz, 5.2, 7, 4, ROOF, ROOF2, gr + Math.PI / 4);
    const ux = Math.cos(gr), uz = Math.sin(gr);
    let ox = -uz, oz = ux; if ((gx - CX) * ox + (gz - CZ) * oz < 0) { ox = -ox; oz = -oz; }   // (o: out of the castle)
    const fx = gx + ox * 3.05, fz = gz + oz * 3.05, ry = gH(fx + ox * 2, fz + oz * 2);
    g.quadO([fx - ux * 1.8, ry - 0.3, fz - uz * 1.8], [fx + ux * 1.8, ry - 0.3, fz + uz * 1.8], [fx + ux * 1.8, ry + 4.2, fz + uz * 1.8], [fx - ux * 1.8, ry + 4.2, fz - uz * 1.8], GATE, [gx, ry + 2, gz]);
    // (the gateway's stone frame: two jambs and a lintel, proud of the white wall)
    for (const t of [-2.15, 2.15]) box(g, fx + ux * t, ry - 0.3, fz + uz * t, 0.7, 4.9, 0.5, gr, STONE, STONE2, true);
    box(g, fx, ry + 4.2, fz, 5.0, 0.7, 0.5, gr, STONE, STONE2);
    for (const t of [-1.8, 0, 1.8]) { const px = fx + ux * t, pz = fz + uz * t;
      g.quadO([px - ux * 0.4, 39, pz - uz * 0.4], [px + ux * 0.4, 39, pz + uz * 0.4], [px + ux * 0.4, 40.4, pz + uz * 0.4], [px - ux * 0.4, 40.4, pz - uz * 0.4], WIN, [gx, 40, gz]); }
  }

  /* ---- the road's surroundings after OpenStreetMap (dodelava 28. 11. 2026, docs/proge/krasnahorka.md): all in the new frame (the start's metres) ----
     The ground's colours (the forest's litter, the dry grass): the style's `ground` at the end. */
  // the village Krásnohorské Podhradie below the castle: the OSM buildings 225–370 m from the road, [x, z, length, width, angle] each (the 103 of 837)
  const VAS = [-1712,1595,16.4,14.1,3.13,-1713,1576,12.6,11.9,0.01,-1696,1577,12.1,6,-1.55,-1710,1558,12.5,12.2,0.03,-1738,1557,14.1,13,1.6,-1738,1576,11.9,11.4,0.07,-1735,1538,12.2,11.3,0.03,-1709,1541,12.9,12.3,0.03,-1693,1538,6.5,6.1,3.1,-1707,1521,12.2,12.1,1.61,-1733,1499,11.9,11.3,0.07,-1734,1518,12,11.5,3.13,-1746,1520,7.5,5,-1.53,-1685,1461,6.7,4.7,-0.09,-1714,1448,10.7,5.9,-2.97,-1719,1441,9.7,4.1,0.09,-1748,1427,5.7,5.5,0.27,-1733,1450,10,5.2,-1.43,-1749,1403,16.4,10.6,-0.24,-1737,1398,6,5.5,-0.22,-1728,1423,14.4,13.5,-3,-1690,1381,16.6,5.3,1.39,-1692,1371,5.2,3.9,-0.18,-1737,1366,6.6,4.2,-0.24,-1747,1378,12.9,10,2.91,-1746,1351,10.9,10,-1.22,-1686,1345,8.2,6.8,3.01,-1712,1332,14.9,10,-1.73,-1690,1311,4.9,4.6,3.14,-1699,1298,16.3,7,-1.45,-1710,1298,6.8,5,-1.62,-1707,1309,5.6,4.6,1.33,-1726,1308,24.1,5.8,1.51,-1741,1306,26.9,12.8,1.45,-1728,1294,7.5,4.7,-0.07,-1723,1243,10.1,7.6,3.12,-1745,1264,5.7,4.6,2.78,-1705,1231,19.7,11.6,-1.61,-1708,1187,6.6,5.6,1.45,-1707,1199,18.4,5.6,1.45,-1670,1181,17.8,16.5,0.25,-1650,1193,8.4,4.2,1.68,-1634,1205,16.3,6.7,0.48,-1612,1224,7.9,5.5,0.2,-1642,1233,6.6,3.2,1.42,-1674,1263,12.2,5.5,1.61,-1662,1269,10.5,3.8,-1.95,-1683,1280,8.1,4.1,1.61,-1661,1292,9.3,7.1,3.06,-1642,1290,11.8,9.5,0.02,-1679,1300,13,9.3,-3.07,-1684,1322,6.4,6.3,-3.09,-1684,1333,10,6.9,1.53,-1685,1404,4.5,4.5,-3.12,-1681,1416,11.1,8.5,-0.2,-1678,1444,7.9,5.1,1.32,-1649,1502,12.9,12.8,3.13,-1669,1520,8.3,6.6,1.62,-1647,1522,12.9,12.7,-3.07,-1674,1540,15,12.5,-3.11,-1670,1552,6.7,4.6,0.03,-1648,1541,12.4,12.3,-3.11,-1082,1663,5.5,5.2,2.13,-1073,1670,18.1,7.7,-2.58,-1062,1660,11.3,9.9,-2.53,-1016,1639,10.3,10.2,-0.43,-1001,1630,22.2,6.6,-0.43,-1648,1561,12.1,11.9,-1.52,-1673,1560,12.1,11.7,0.03,-1674,1578,12.3,12,-3.12,-1646,1579,12.7,12.1,-3.11,-1672,1596,12.4,12,-3.11,-1641,1632,40.2,18.5,-0.05,-1634,1660,9.5,6.8,-1.61,-1615,1657,13.5,12.7,-0.04,-1579,1672,22,10.1,2.42,-1565,1675,7.7,4,-0.92,-1553,1653,5.5,4.1,-0.8,-1590,1665,5.7,4.5,-0.26,-1586,1647,13,10.7,2.58,-1567,1641,20,9.6,-2.4,-1529,1671,7.8,7.3,-1.25,-1518,1690,5.6,3.8,2,-1529,1698,6.6,5.1,0.41,-1547,1691,5.8,5.7,-2.75,-1534,1692,6.2,4.3,0.39,-1551,1702,16.2,10.3,1.96,-1533,1709,17.1,10.4,2,-1516,1719,11.4,10,1.97,-1568,1734,12.1,12.1,0.18,-1570,1694,11.7,10.1,-0.92,-1567,1686,5.6,5.3,-2.46,-1611,1686,12.8,8.9,1.46,-1614,1704,11.8,11.8,1.44,-1624,1684,6.1,6.1,-1.67,-1649,1685,8.3,3,-0.05,-1548,1752,6.8,3.6,-3.1,-1541,1752,6.5,4.1,0.06,-1522,1750,13,11.5,-1.53,-1500,1750,6.2,5.8,-1.33,-1478,1716,7.5,4.3,1.54,-1499,1727,10.9,10.2,-1.2,-1503,1709,6.6,4.6,1.95];
  // the guard rail on the right after the first hairpins (OSM barrier=guard_rail, 97 m), the bridge over the brook (OSM bridge, 5 m)
  const RAIL = [[-289.5, -153.6], [-271.7, -155.7], [-264.7, -159.6], [-246.7, -162.6], [-237.2, -162.6], [-221.2, -166.1], [-212.9, -167.6], [-208.3, -167.6], [-203.2, -166.8], [-198.8, -165.3], [-194.9, -163.4]];
  const BRIDGE = [[-696.4, 398.6], [-695.4, 393.3]];
  // the road's samples across from a line's points: [first, last, side]
  const rail = (pts) => { let i0 = 1e9, i1 = -1, side = 1;
    for (const [x, z] of pts) { const n = World.api.vrNear(x, z); if (n.i < 0) continue; i0 = Math.min(i0, n.i); i1 = Math.max(i1, n.i); side = n.lat > 0 ? 1 : -1; }
    return [i0, i1, side]; };
  // the rail and the bridge's two parapets as [side, from, to]: js/data/ograje.js has no barrier on this track, so the verge's builder learns of them here (style.stoji)
  const stoji = () => { const [a, b, side] = rail(RAIL), [c, d] = rail(BRIDGE), m = Math.ceil(1 / World.api.T.ds); return [[side, a, b], [-1, c - m, d + m + 1], [1, c - m, d + m + 1]]; };
  // the small things on the verge (OSM nodes): the three STOP signs of the castle road (highway=stop, direction=backward: they face the traffic
  // coming down from the castle, so the race up sees their backs; [x, z, the point they face]), the nature board by the start (generic: no
  // text), the hiking guidepost below the castle (information=guidepost, ele 450: a post with blank white arrow boards, the marks of
  // the two marked hiking trails that meet there (OSM route=hiking: yellow 8734, green 5719): a coloured bar between white), a fire hydrant; the picnic place in the wood at the start (leisure=picnic_table, leisure=firepit, amenity=waste_basket)
  const STOPS = [[-773.3, 910.2, -791.8, 906.0], [-1206.3, 1331.3, -1237.2, 1318.2], [-1266.0, 1311.6, -1291.2, 1302.8]], BOARDS = [[-18, -5.9]], GUIDE = [-1175.1, 1320.6], HYDRANT = [-1257.9, 1317.3];
  const PICNIC = { table: [-39.2, 24.4], fire: [-37.0, 22.6], bin: [-39.9, 21.1] };
  const CHAPEL = [-1390.3, 1399.5];   // (the wayside chapel under the castle: def.bld's, drawn here)
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  function okolica(ctx) {
    const A = World.api, { box, cyl, cone, gable } = A, T = A.T, gH = ctx.out.groundH, scen = ctx.scen;
    const near = (x, z) => { const n = A.vrNear(x, z); return { i: n.i, dd: n.dd, lat: n.lat }; };
    const edge = (i, side, e) => { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + e); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; };
    // a point on the verge across from (x, z): at least e m past the barrier line
    const verge = (x, z, e) => { const n = near(x, z); if (n.i < 0) return [x, z, 0]; const side = n.lat > 0 ? 1 : -1; if (n.dd >= e) return [x, z, T.hd[n.i]]; const p = edge(n.i, side, e); return [p[0], p[1], T.hd[n.i]]; };

    // the village: plastered walls (white, cream, pale ochre), roofs of red-brown tiles; two storeys on the bigger ones
    const WALLS = [[0.9, 0.89, 0.85], [0.91, 0.86, 0.74], [0.87, 0.84, 0.79], [0.89, 0.81, 0.66]], ROOFS = [[0.58, 0.29, 0.2], [0.5, 0.27, 0.21], [0.45, 0.3, 0.25], [0.62, 0.34, 0.24]];
    for (let k = 0; k < VAS.length; k += 5) {
      const x = VAS[k], z = VAS[k + 1], L = Math.min(VAS[k + 2], 30), W = Math.min(VAS[k + 3], 18), a = VAS[k + 4], c = Math.cos(a), s = Math.sin(a);
      let y = 1e9; for (const [u, v] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) y = Math.min(y, gH(x + c * u - s * v, z + s * u + c * v));
      const h = L * W > 150 ? 5.8 : 3.1, wc = WALLS[(hash(k, 3) * 4) | 0], rc = ROOFS[(hash(k, 7) * 4) | 0], g = scen.get(x, z);
      box(g, x, y - 0.4, z, L, h + 0.4, W, a, wc, wc, true);
      gable(g, x, y + h, z, L + 0.5, W + 0.7, Math.min(W * 0.42, 4.5), a, rc, wc);
    }

    // the guard rail: steel on posts at the barrier line, over the road's samples across from OSM's line
    { const [i0, i1, side] = rail(RAIL), steel = [0.8, 0.82, 0.84], steelB = [0.56, 0.58, 0.6], postC = [0.56, 0.57, 0.6];
      const Q = (i, y, e) => { const p = edge(i, side, 0.12 + (e || 0)); return [p[0], T.hy[i] + y, p[1]]; };
      for (let i = i0; i < i1; i++) { const G = T.gap && T.gap[side > 0 ? 1 : 0]; if (G && (G[i] || G[i + 1])) continue;   // (none across a side road's mouth)
        const g = scen.get(T.px[i], T.pz[i]), a = Q(i, 0.45), b = Q(i + 1, 0.45), c = Q(i + 1, 0.8), d = Q(i, 0.8);
        g.quadO(a, b, c, d, steel, Q(i, 0.6, 3)); g.quadO(a, b, c, d, steelB, Q(i, 0.6, -3));
        if ((i - i0) % 2 === 0) { const p = Q(i, -0.35, 0.14); box(g, p[0], p[1], p[2], 0.13, 1.13, 0.13, T.hd[i], postC, null, true); } } }
    // the bridge: a low concrete parapet on each side, a metre past its ends
    { const [i0, i1] = rail(BRIDGE), m = Math.ceil(1 / T.ds), con = [0.7, 0.69, 0.66], conT = [0.78, 0.77, 0.74];
      for (const side of [-1, 1]) for (let i = Math.max(0, i0 - m); i <= Math.min(T.N - 2, i1 + m); i++) {
        const p = edge(i, side, 0.2), q = edge(i + 1, side, 0.2), y = Math.min(T.hy[i], T.hy[i + 1]) - 0.3;
        box(scen.get(p[0], p[1]), (p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.05, 1.05, 0.3, Math.atan2(q[1] - p[1], q[0] - p[0]), con, conT, true);
      } }

    // the STOP signs: a grey post, the red octagon with its white rim and the white bar of the word on the face, grey on the back; the
    // nature board: two wooden posts, a brown board; the guidepost: a grey post, three blank white arrow boards, the yellow and the green trail marks; the red hydrant
    const oct = (g, cx, cy, cz, ux, uz, fx, fz, r, d, col) => { for (let k = 0; k < 8; k++) { const a0 = (k + 0.5) / 8 * Math.PI * 2, a1 = (k + 1.5) / 8 * Math.PI * 2;
      g.triO([cx + fx * d, cy, cz + fz * d], [cx + ux * Math.cos(a0) * r + fx * d, cy + Math.sin(a0) * r, cz + uz * Math.cos(a0) * r + fz * d],
        [cx + ux * Math.cos(a1) * r + fx * d, cy + Math.sin(a1) * r, cz + uz * Math.cos(a1) * r + fz * d], col, [cx - fx, cy, cz - fz]); } };
    for (const [x0, z0, tx, tz] of STOPS) { const n = near(x0, z0), [vx, vz] = n.i >= 0 && n.dd < 3.2 ? verge(x0, z0, 1.0) : [x0, z0], [x, z] = mainOff(vx, vz, 1.0), y = gH(x, z) - 0.2, g = scen.get(x, z);
      let fx = tx - x, fz = tz - z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl; const ux = -fz, uz = fx, cy = y + 2.25, wh = [0.95, 0.95, 0.94];
      box(g, x, y, z, 0.07, 2.6, 0.07, 0, [0.62, 0.63, 0.65], null, true);
      oct(g, x, cy, z, ux, uz, -fx, -fz, 0.4, 0.05, [0.5, 0.52, 0.53]); oct(g, x, cy, z, ux, uz, fx, fz, 0.4, 0.05, wh); oct(g, x, cy, z, ux, uz, fx, fz, 0.36, 0.06, [0.76, 0.08, 0.08]);
      box(g, x + fx * 0.065, cy - 0.06, z + fz * 0.065, 0.44, 0.12, 0.01, Math.atan2(uz, ux), wh); }
    // no vehicles (the white disc with the red rim) with its blank plate, and the blank blue square, grey on their backs
    { const wh = [0.95, 0.95, 0.94], grey = [0.5, 0.52, 0.53];
      const sign = ([x0, z0], put) => { const n = near(x0, z0), [x, z] = edge(n.i, -1, 1.0), hd = T.hd[n.i], fx = Math.cos(hd), fz = Math.sin(hd), ux = -fz, uz = fx, y = gH(x, z) - 0.2, g = scen.get(x, z); box(g, x, y, z, 0.07, 2.7, 0.07, 0, [0.62, 0.63, 0.65], null, true);
        const disc = (h, r, d, col) => oct(g, x, y + h, z, ux, uz, d < 0 ? -fx : fx, d < 0 ? -fz : fz, r, Math.abs(d), col);
        const plate = (h, w2, h2, d, col) => { const P = (u, v) => [x + ux * u + fx * d, y + h + v, z + uz * u + fz * d], s = Math.sign(d); g.quadO(P(-w2, -h2), P(w2, -h2), P(w2, h2), P(-w2, h2), col, [x - fx * s, y + h, z - fz * s]); };
        put(disc, plate); };
      sign(NOVEH, (disc, plate) => { disc(2.4, 0.34, 0.05, [0.78, 0.09, 0.09]); disc(2.4, 0.25, 0.06, wh); disc(2.4, 0.34, -0.05, grey); plate(1.85, 0.3, 0.14, 0.05, wh); plate(1.85, 0.3, 0.14, -0.05, grey); });
      sign(BLUE, (disc, plate) => { plate(2.35, 0.3, 0.3, 0.05, wh); plate(2.35, 0.27, 0.27, 0.06, [0.1, 0.27, 0.62]); plate(2.35, 0.3, 0.3, -0.05, grey); }); }
    for (const [ox, oz] of BOARDS) { const [x, z, hd] = verge(ox, oz, 1.8), y = gH(x, z) - 0.2, g = scen.get(x, z), r = hd + Math.PI / 2, c = Math.cos(r), s = Math.sin(r);
      for (const t of [-0.7, 0.7]) box(g, x + c * t, y, z + s * t, 0.1, 2.0, 0.1, r, [0.42, 0.3, 0.2], null, true);
      box(g, x, y + 0.95, z, 1.6, 0.95, 0.08, r, [0.4, 0.29, 0.2], [0.36, 0.26, 0.18]); box(g, x, y + 1.95, z, 1.85, 0.12, 0.35, r, [0.36, 0.26, 0.18]); }
    { const [x, z, hd] = verge(GUIDE[0], GUIDE[1], 1.6), y = gH(x, z) - 0.2, g = scen.get(x, z), wb = [0.94, 0.94, 0.92], wbB = [0.86, 0.86, 0.84], wh = [0.95, 0.95, 0.94];
      box(g, x, y, z, 0.09, 2.8, 0.09, hd, [0.6, 0.61, 0.63], null, true);
      for (const [h, a] of [[2.45, hd], [2.2, hd + Math.PI], [1.95, hd + 0.9]]) box(g, x + Math.cos(a) * 0.32, y + h, z + Math.sin(a) * 0.32, 0.6, 0.16, 0.03, a, wb, wbB);
      for (const [h, col] of [[1.55, [0.92, 0.76, 0.12]], [1.3, [0.14, 0.52, 0.24]]]) { box(g, x, y + h, z, 0.12, 0.2, 0.12, hd, wh); box(g, x, y + h + 0.07, z, 0.125, 0.06, 0.125, hd, col); } }
    // the picnic place: a wooden table with its two benches, the fire pit's ring of stones, a bin on a post
    { const wd = [0.5, 0.36, 0.24], wdT = [0.58, 0.43, 0.29], [tx, tz] = PICNIC.table, ty = gH(tx, tz) - 0.05, g = scen.get(tx, tz), a = 0.4, c = Math.cos(a), s = Math.sin(a);
      box(g, tx, ty + 0.7, tz, 1.8, 0.06, 0.8, a, wd, wdT); for (const t of [-0.7, 0.7]) box(g, tx + c * t, ty, tz + s * t, 0.08, 0.7, 0.7, a, wd, null, true);
      for (const v of [-0.7, 0.7]) box(g, tx - s * v, ty + 0.42, tz + c * v, 1.8, 0.05, 0.28, a, wd, wdT);
      const [fx, fz] = PICNIC.fire, fy = gH(fx, fz) - 0.1, st = [0.55, 0.54, 0.51];
      for (let k = 0; k < 8; k++) { const b = k / 8 * Math.PI * 2; box(g, fx + Math.cos(b) * 0.55, fy, fz + Math.sin(b) * 0.55, 0.32, 0.22, 0.24, b, st, st); }
      cyl(g, fx, fy, fz, 0.42, 0.12, 8, [0.2, 0.18, 0.16]);
      const [bx, bz] = PICNIC.bin, by = gH(bx, bz) - 0.1; box(g, bx, by, bz, 0.07, 0.9, 0.07, 0, [0.45, 0.46, 0.48], null, true); cyl(g, bx, by + 0.45, bz + 0.06, 0.2, 0.45, 8, [0.4, 0.44, 0.4]); }
    { const [x, z] = verge(HYDRANT[0], HYDRANT[1], 1.0), y = gH(x, z) - 0.1, g = scen.get(x, z);
      cyl(g, x, y, z, 0.11, 0.75, 8, [0.78, 0.14, 0.12]); cone(g, x, y + 0.75, z, 0.13, 0.14, 8, [0.78, 0.14, 0.12], [0.7, 0.12, 0.1], 0); }

    // the wayside chapel under the castle (OSM, 3.6 x 3.2 m): white walls, a steep dark roof, the dark doorway facing the road
    { const [x, z] = CHAPEL, a = -0.022, g = scen.get(x, z), y = Math.min(gH(x - 1.8, z - 1.6), gH(x + 1.8, z + 1.6), gH(x - 1.8, z + 1.6), gH(x + 1.8, z - 1.6)) - 0.3;
      box(g, x, y, z, 3.6, 3.4, 3.2, a, [0.92, 0.91, 0.87], [0.92, 0.91, 0.87], true);
      gable(g, x, y + 3.4, z, 4.0, 3.7, 2.4, a, [0.3, 0.27, 0.25], [0.92, 0.91, 0.87]);
      const n = near(x, z), ux = Math.cos(a), uz = Math.sin(a), sd = n.i >= 0 && ((T.px[n.i] - x) * ux + (T.pz[n.i] - z) * uz) < 0 ? -1 : 1;   // (the gable end nearer the road)
      const fx = x + ux * sd * 1.82, fz = z + uz * sd * 1.82, vx = -uz * 0.5, vz = ux * 0.5;
      g.quadO([fx - vx, y + 0.3, fz - vz], [fx + vx, y + 0.3, fz + vz], [fx + vx, y + 2.5, fz + vz], [fx - vx, y + 2.5, fz - vz], [0.16, 0.14, 0.13], [x, y + 1.5, z]);
      ctx.CR.block(x, z, 4.6, 4.2, a); }   // (no one stands in it)

    // the castle's hill: bare limestone, grey rock breaking through the dry grass, on its slopes 60–150 m from the castle; by the last climb
    // too (from 9 m off the road: what the camera behind the car sees of the bare hill), never on the road's own verge
    { const cx = CX + DX, cz = CZ + DZ, RK = [[0.73, 0.72, 0.68], [0.66, 0.65, 0.61], [0.6, 0.59, 0.56]];
      for (let k = 0, n = 0; k < 320 && n < 90; k++) {
        const ang = hash(k, 11) * Math.PI * 2, r = 60 + hash(k, 13) * 90, x = cx + Math.cos(ang) * r, z = cz + Math.sin(ang) * r;
        const nr = near(x, z); if ((nr.i >= 0 && nr.dd < 9) || ctx.excluded(x, z)) continue; const lc = A.vrLC(x, z); if (lc === 1 || lc === 3 || lc === 5) continue;
        const L = 1.4 + hash(k, 17) * 3, W = 0.9 + hash(k, 19) * 1.6, H = 0.35 + hash(k, 23) * 0.8, rot = hash(k, 29) * Math.PI, g = scen.get(x, z), y = gH(x, z) - 0.3, col = RK[(hash(k, 31) * 3) | 0];
        const rr = krog(k);
        A.rock(g, x, y + H * 0.5, z, L * 0.55, H, W * 0.6, rot, col, rr, 0.3);
        if (hash(k, 37) < 0.6) A.rock(g, x + Math.cos(rot) * L * 0.5, y + H * 0.3, z + Math.sin(rot) * L * 0.5, L * 0.3, H * 0.75, W * 0.5, rot + 0.5, RK[2], rr, 0.3);
        n++;
      } }
  }
  // (a row of numbers of its own for a rock's shape: nothing else's draw moves)
  const krog = (k) => { let q = 0; return () => hash(k * 131 + 7, 41 + q++); };

  // the limestone breaking out of the bare hill along the last climb: short broken ledges of pale rock across the slope, low stones below them, 14–45 m
  // from the asphalt (beyond the race day's things), none under the wood, on a way, on a person or on anything that stands there. After the race
  // day's scenery, so that nothing of it moves
  // the two building sites by the road (OSM ways 1187075390 and 1187075391, landuse=construction, s 2580–2830 and 3125–3245; 26. 12. 2026): only their outlines
  // are known, so only the ground is drawn: bare trodden earth and gravel, no trees, shrubs or undergrowth; the verge by the road stays green, P2 and the
  // ways lie over it. sites(x, z): how far inside (> 0) or outside (< 0) the nearer of the two outlines the place is
  const SITES = [[[-949, 1136.7], [-980.3, 1110.1], [-984.8, 1098.3], [-979.3, 1068.2], [-945.9, 1007.3], [-931.9, 976.2], [-928.3, 952], [-923, 941.7], [-906.5, 937.8], [-871.2, 948.6],
    [-881.2, 965.4], [-896, 962.4], [-907.2, 973], [-931.5, 1031.5], [-948.4, 1074.5], [-951.6, 1089.9], [-946.6, 1101.3], [-936, 1107.8]],
  [[-1250.5, 1232.7], [-1282.5, 1323.7], [-1256.9, 1343.6], [-1244.2, 1342.4], [-1240.9, 1318], [-1201.5, 1330.6], [-1171.4, 1328.8], [-1133, 1276.4], [-1173.5, 1258.7]]];
  const SITEB = SITES.map(R => [Math.min(...R.map(p => p[0])) - 8, Math.max(...R.map(p => p[0])) + 8, Math.min(...R.map(p => p[1])) - 8, Math.max(...R.map(p => p[1])) + 8]);
  const sites = (x, z) => { let best = -99;
    SITES.forEach((R, q) => { const B = SITEB[q]; if (x < B[0] || x > B[1] || z < B[2] || z > B[3]) return; let d = 1e9, c = false;
      for (let k = 0; k < R.length; k++) { const [ax, az] = R[k], [bx, bz] = R[(k + 1) % R.length], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
        d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); if ((az > z) !== (bz > z) && x < ux * (z - az) / uz + ax) c = !c; }
      best = Math.max(best, c ? d : -d); });
    return best; };
  const ROCKS = [];   // (the limestone skale() has laid: [x, z, length]; the ground around it is stony, rob())

  // the wood's colours and the shrubs' shape (the seventh round, 27. 12. 2026): every crown was the same green and every shrub two pale balls on stalks. The
  // builder's own trees, not moved: the instances' tints by the kinds that grow here (oak and hornbeam, in groups, some beech; the shades are assumed),
  // the shrubs (merged into the scenery) lowered to the ground, broader, darker below. No new geometry
  const YOUNG = [];
  function drevje(ctx) {
    const P = ctx.P, KIND = [[0.76, 0.82, 0.72], [1.12, 1.04, 0.82], [0.95, 0.94, 0.95], [1.2, 1.02, 0.66]], gH = ctx.out.groundH, st = { drevesa: 0, grmi: 0 }, M = new THREE.Matrix4();
    ctx.root.traverse(o => { if (!o.isInstancedMesh || !o.instanceColor || o.count < 1 || !o.material.vertexColors) return; o.getMatrixAt(0, M); const e = M.elements; if (Math.hypot(e[4], e[5], e[6]) < 7) return;
      for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); const x = e[12] + o.matrix.elements[12], z = e[14] + o.matrix.elements[14], g = P.n2(x / 14, z / 14) * 0.62 + hash(Math.round(x * 3), Math.round(z * 3)) * 0.38, c = KIND[g < 0.42 ? 0 : g < 0.56 ? 2 : g < 0.72 ? 1 : 3], b = 0.9 + 0.2 * hash(Math.round(x * 5), Math.round(z * 7)), a = o.instanceColor.array;
        for (let j = 0; j < 3; j++) a[k * 3 + j] *= c[j] * b; st.drevesa++; } o.instanceColor.needsUpdate = true; });
    const cell = new Map(), key = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4); for (const q of YOUNG) { const k = key(q[0], q[1]); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(q); }
    const near = (x, z, m) => { let b = null, bd = m; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of cell.get(key(x + i * 4, z + j * 4)) || []) { const d = Math.hypot(x - q[0], z - q[1]); if (d < bd) { bd = d; b = q; } } return b; };
    const V = [];   // (every shrub's own vertices: the leaves, the stems; first how high the leaves begin)
    for (const G of ctx.scen.map.values()) for (let v = 0; v < G.P.length; v += 3) { const C = G.C, leaf = C[v + 1] > C[v] * 1.08 && C[v + 1] > C[v + 2] * 1.15, x = G.P[v], z = G.P[v + 2]; if (!leaf && !(C[v] > C[v + 1] && C[v + 1] > C[v + 2] && C[v] < 0.85)) continue;
      const b = near(x, z, leaf ? 1.9 : 0.6); if (!b) continue; const h = G.P[v + 1] - gH(b[0], b[1]); if (h < -0.6 || h > 4.6) continue; if (leaf) b[2] = Math.min(b[2] || 9, Math.max(0.01, h)); V.push([G, v, b, h, leaf]); }
    for (const [G, v, b, h, leaf] of V) { if (!b[2]) continue; const x = G.P[v], z = G.P[v + 2]; if (!leaf) { G.P[v + 1] = gH(x, z) + Math.min(h * 0.2, 0.2); continue; }
      const t = hash(Math.round(b[0] * 9), Math.round(b[1] * 9)), up = h - b[2], low = Math.min(1, up / 0.9), nx = b[0] + (x - b[0]) * 1.12, nz = b[1] + (z - b[1]) * 1.12, C = G.C;
      G.P[v] = nx; G.P[v + 2] = nz; G.P[v + 1] = gH(nx, nz) - 0.12 + up * 1.35; const k = (0.58 + 0.44 * low) * (0.85 + 0.3 * t), w = t < 0.35 ? [0.92, 1.02, 0.7] : t < 0.7 ? [0.78, 0.94, 0.64] : [1.02, 0.96, 0.62]; for (let j = 0; j < 3; j++) C[v + j] *= k * w[j]; }
    st.grmi = YOUNG.filter(q => q[2]).length; ctx.out.drevje = st; YOUNG.length = 0;   // (read by the tests)
  }

  function skale(ctx) {
    ROCKS.length = 0;
    const A = World.api, T = A.T, C = ctx.CR, RK = [[0.55, 0.54, 0.49], [0.48, 0.475, 0.43], [0.41, 0.41, 0.37]], gH = ctx.out.groundH;
    const free = (x, z, r) => { const n = A.vrNear(x, z); if (n.i < 0 || n.dd < 14 || ctx.excluded(x, z) || A.vrStubAt(x, z, r + 1) || [1, 3, 5].includes(A.vrLC(x, z))) return false;
      for (const b of C.blocks) if (Math.hypot(x - b.x, z - b.z) < r + 0.5 + Math.hypot(b.hw, b.hd)) return false;
      for (const [ax, az, q] of C.avoidL) if (Math.hypot(x - ax, z - az) < r + q + 0.3) return false;
      for (let a = Math.floor((x - r - 1) / 0.8); a <= Math.floor((x + r + 1) / 0.8); a++) for (let b = Math.floor((z - r - 1) / 0.8); b <= Math.floor((z + r + 1) / 0.8); b++) if (C.sp.get(a + ',' + b)) return false;
      return true; };
    const one = (x, z, L, H, W, rot, c, k) => { if (!free(x, z, L * 0.6)) return; const c0 = Math.cos(rot) * L * 0.5, s0 = Math.sin(rot) * L * 0.5;
      const y = gH(x, z); let lo = y; for (const [a, b] of [[c0, s0], [-c0, -s0], [-s0 * W / L, c0 * W / L], [s0 * W / L, -c0 * W / L]]) lo = Math.min(lo, gH(x + a, z + b));   // (its lower side in the slope too, its top out of it)
      const top = y + H * 0.42, h = top - lo + 0.25; ROCKS.push([x, z, L]); A.rock(ctx.scen.get(x, z), x, top - h * 0.6, z, L * 0.74, h, W * 0.7, rot, RK[c], krog(k), 0.24); };   // (low and long, a ledge that comes out of the slope, not a boulder on it)
    for (let s = T.len - 330, k = 1000; s < T.len + 60; s += 9) for (const sd of [-1, 1]) for (let q = 0; q < 4; q++, k += 10) {
      const i = T.idx(Math.min(s, T.len - 2) + hash(k, 1) * 9), over = Math.max(0, s - T.len), o = sd * (T.wAt(i) + 14 + hash(k, 2) * 31);
      const x = T.px[i] + T.nx[i] * o + Math.cos(T.hd[i]) * over, z = T.pz[i] + T.nz[i] * o + Math.sin(T.hd[i]) * over;
      if (Math.hypot(x - CX - DX, z - CZ - DZ) > 230) continue;
      // (a ledge runs along the contour: across the slope's fall)
      const a = Math.atan2(gH(x, z + 3) - gH(x, z - 3), gH(x + 3, z) - gH(x - 3, z)) + Math.PI / 2, m = 2 + Math.floor(hash(k, 3) * 4); let u = 0;
      if (ROCKS.some(([p, q]) => Math.hypot(p - x, q - z) < 7)) continue;   // (the seventh round: ledges apart from each other, not a litter of slabs or a ring of them)
      for (let j = 0; j < m; j++) { const L = 1.5 + hash(k + j, 4) * 2.3, H = 0.5 + hash(k + j, 5) * 0.9, v = (hash(k + j, 6) - 0.5) * 1.2; one(x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v, L, H, 1 + hash(k + j, 7), a + (hash(k + j, 8) - 0.5) * 0.5, (hash(k + j, 9) * 3) | 0, k + j); u += L * (0.8 + hash(k + j, 10) * 0.5); }
    }
  }

  /* ---- the road's verge (videz, the fifth round, 26. 12. 2026): it was one flat sandy tone from the asphalt to the wood. The colours of the verge's own
     ribbons and of the terrain just past them are laid anew (no new geometry): under the trees (the land cover, OSM landuse=forest) fallen leaves
     along the asphalt and at the wood's edge with grass between them, by the meadows (landuse=meadow) grass alone, in patches. Returns the tone
     (x, z, the old colour) for what is laid on that ground afterwards. The shades are assumed: OSM has none. ---- */
  function rob(ctx, tex) {
    const A = World.api, T = A.T, P = ctx.P, GR = [[0.3, 0.37, 0.17], [0.45, 0.46, 0.255]], LI = [[0.37, 0.28, 0.175], [0.29, 0.225, 0.145]], memo = new Map();
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const at = (x, z) => { const key = Math.round(x * 20) + ',' + Math.round(z * 20); let r = memo.get(key); if (r !== undefined) return r; r = null;
      const n = A.vrNear(x, z);
      if (n.i >= 0 && n.dd < 9) { const e = Math.abs(n.lat) - T.wAt(n.i), sd = n.lat < 0 ? -1 : 1, ox = T.nx[n.i] * sd, oz = T.nz[n.i] * sd; let wood = 0;
        for (const [u, v] of [[0, 0], [5, 0], [10, 0], [6, 7], [6, -7]]) wood += A.vrLC(x + ox * u - oz * v, z + oz * u + ox * v) === 1 ? 0.2 : 0;
        const a = P.n4(x, z), b = P.n6(x, z), c = P.n2(x * 2.3, z * 2.3), g = mix(GR[0], GR[1], sm(0.3, 0.7, a * 0.6 + c * 0.4)), l = mix(LI[0], LI[1], b);
        const near = (1 - sm(0.8, 2.6, e + (b - 0.5) * 1.6)) * (0.25 + 0.75 * sm(0.35, 0.62, P.n2(x / 9, z / 9))), far = sm(-0.5, 3.5, n.dd + (a - 0.5) * 5);
        r = [mix(g, l, sm(0.3, 0.9, wood) * Math.min(0.92, near * 0.85 + far * 0.8)), 0.9 * (1 - sm(3.5, 9, n.dd))]; }
      memo.set(key, r); return r; };
    // the building sites' bare earth (none on the verge itself), and around the limestone pale stony ground with thin dry grass
    const EARTH = [[0.47, 0.41, 0.315], [0.58, 0.53, 0.44], [0.37, 0.31, 0.235]], STONY = [[0.53, 0.52, 0.39], [0.64, 0.625, 0.55]], memo2 = new Map();
    const bare = (x, z) => { const key = Math.round(x * 20) + ',' + Math.round(z * 20); let r = memo2.get(key); if (r !== undefined) return r; r = null;
      const d = sites(x, z);
      if (d > -2) { const n = A.vrNear(x, z), t = sm(-2, 2, d) * (n.i < 0 ? 1 : sm(2, 5, n.dd)); if (t > 0) r = [mix(mix(EARTH[0], EARTH[1], sm(0.25, 0.75, P.n4(x, z) * 0.6 + P.n2(x * 1.7, z * 1.7) * 0.4)), EARTH[2], 0.75 * sm(0.52, 0.7, P.n2(x / 11 + 40, z / 11))), 0.94 * t]; }
      else if (Math.hypot(x - CX - DX, z - CZ - DZ) < 240) { let t = 0; for (const [a, b, l] of ROCKS) { const q = Math.abs(x - a) + Math.abs(z - b); if (q < 12) t = Math.max(t, 1 - sm(l * 0.4, l * 0.4 + 5, Math.hypot(x - a, z - b))); }
        if (t > 0) r = [mix(STONY[0], STONY[1], P.n2(x * 1.7, z * 1.7)), 0.8 * t]; }
      memo2.set(key, r); return r; };
    const ton = (x, z, c) => { const r = at(x, z), b = bare(x, z); if (r) c = mix(c, r[0], r[1]); return b ? mix(c, b[0], b[1]) : c; }, grit = A.vrGritTex(), L = [];
    ctx.root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.name && o.material.map === grit && !o.material.transparent) L.push(o); }); const nv = L.length;
    ctx.out.ground.traverse(o => { if (o.isMesh) L.push(o); });
    let st = 0; for (const m of L) { const p = m.geometry.attributes.position, c = m.geometry.attributes.color;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k); if (!at(x, z) && !bare(x, z)) continue; const q = ton(x, z, [c.getX(k), c.getY(k), c.getZ(k)]); c.setXYZ(k, q[0], q[1], q[2]); st++; } }
    // (the seventh round, 27. 12. 2026) the verge's ditch: its two banks, 0.4 m deep, took the light so differently that a pale and a dark stripe ran along
    // the whole road. The ribbons' normals are drawn towards the slope's own (over 6 m), so a shallow hollow in the grass is left; no new geometry
    const memo3 = new Map(), slopeN = (x, z) => { const key = Math.round(x) + ',' + Math.round(z); let r = memo3.get(key); if (r) return r; const h = ctx.out.groundH, a = h(x - 3, z) - h(x + 3, z), b = h(x, z - 3) - h(x, z + 3), l = Math.hypot(a, 6, b); memo3.set(key, r = [a / l, 6 / l, b / l]); return r; };
    let ng = 0; for (const m of L.slice(0, nv)) { const p = m.geometry.attributes.position, q = m.geometry.attributes.normal;
      for (let k = 0; k < p.count; k++) { const n = A.vrNear(p.getX(k), p.getZ(k)); if (n.i < 0 || n.dd > 4 || q.getY(k) < 0.3) continue; const e = slopeN(p.getX(k), p.getZ(k)), v = [0, 1, 2].map(j => q.array[k * 3 + j] * 0.18 + e[j] * 0.82), l = Math.hypot(...v); q.setXYZ(k, v[0] / l, v[1] / l, v[2] / l); ng++; } }
    // the gravel strip beside the asphalt (0.6 m): it was one even brown band. Its outer edge overgrown in patches (grass, old leaves), bare grit between them
    let np = 0; ctx.root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.name || o.material.map !== tex.makadam || o.material.transparent) return; const p = o.geometry.attributes.position, c = o.geometry.attributes.color;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), n = A.vrNear(x, z); if (n.i < 0) continue; const e = Math.abs(n.lat) - T.wAt(n.i); if (e < 0.35 || e > 0.8 || A.vrStubAt(x, z, 1)) continue;
        const g = sm(0.3, 0.6, P.n2(x / 5, z / 5) * 0.7 + P.n2(x * 1.3, z * 1.3) * 0.3), t = ton(x, z, [0.4, 0.43, 0.22]), f = [1.35, 1.6, 1.5]; c.setXYZ(k, ...[0, 1, 2].map(j => c.array[k * 3 + j] * (1 - g) + t[j] * f[j] * g)); np++; } });
    ctx.out.rob = { trakovi: nv, oglisca: st, normale: ng, pas: np };   // (read by the tests)
    return ton;
  }

  // the wood's edge along the road (25. 12. 2026, the second round): between the barrier's line and the trunks no bare ground but patches of old oak and
  // hornbeam leaves, ferns, here and there a stump or a fallen trunk with moss on it. Only where the land cover has the wood at the place or 9 m further
  // out, past the verge. The leaves and the ferns in meshes of their own (170 m of the road each) with the terrain's texture, without shadows: a patch
  // ends in the ground's own colour, so it has no edge. After the race day's scenery and by hashes, so that nothing else moves; nothing on a way, a
  // person, a vehicle or a thing that stands there
  function podrast(ctx, tex) {
    const ton = rob(ctx, tex), gCol = (x, z) => ton(x, z, ctx.gColAt(x, z));
    const A = World.api, T = A.T, C = ctx.CR, gH = ctx.out.groundH, TAU = Math.PI * 2;
    const LEAF = [[0.3, 0.235, 0.15], [0.25, 0.2, 0.135], [0.34, 0.27, 0.17], [0.2, 0.3, 0.11], [0.25, 0.36, 0.13]], FERN = [[0.24, 0.4, 0.13], [0.3, 0.45, 0.16], [0.2, 0.34, 0.13]], BARK = [0.33, 0.27, 0.21], CUT = [0.66, 0.53, 0.36], MOSS = [0.3, 0.4, 0.17];
    const tone = (c, k) => { const t = 0.86 + 0.28 * hash(k, 20); return [c[0] * t, c[1] * t, c[2] * t]; }, pick = (L, k) => L[(hash(k, 21) * L.length) | 0];
    const free = (x, z, r) => { const n = A.vrNear(x, z); if (n.i < 0 || n.dd < 2.1 + r || ctx.excluded(x, z) || A.vrStubAt(x, z, r + 0.8)) return false;
      for (const b of C.blocks) if (Math.hypot(x - b.x, z - b.z) < r + 0.3 + Math.hypot(b.hw, b.hd)) return false;
      for (const [ax, az, q] of C.avoidL) if (Math.hypot(x - ax, z - az) < r + q + 0.2) return false;
      for (let a = Math.floor((x - r - 0.5) / 0.8); a <= Math.floor((x + r + 0.5) / 0.8); a++) for (let b = Math.floor((z - r - 0.5) / 0.8); b <= Math.floor((z + r + 0.5) / 0.8); b++) if (C.sp.get(a + ',' + b)) return false;
      return true; };
    const uv = (p) => [p[0] / 10, -p[2] / 10]; let G = null;
    const leaves = (x, z, r, k) => { const n = 8, P = [], K = [], c = tone(pick(LEAF, k), k), a0 = hash(k, 22) * TAU, Y = 0.04 + 0.03 * hash(k, 24), at = (px, pz) => [px, gH(px, pz) + Y, pz], m = at(x, z);
      for (let q = 0; q < n; q++) { const a = a0 + q / n * TAU, l = r * (0.6 + 0.4 * hash(k + q, 23)), p = at(x + Math.cos(a) * l, z + Math.sin(a) * l); P.push(p); K.push(gCol(p[0], p[2])); }
      const nx = gH(x - 3, z) - gH(x + 3, z), nz = gH(x, z - 3) - gH(x, z + 3), l = Math.hypot(nx, 6, nz), c0 = G.N.length;   // (the slope's normal for the whole patch, as the terrain's)
      for (let q = 0; q < n; q++) { const j = (q + 1) % n; G.triO(m, P[q], P[j], c, [x, m[1] - 9, z], K[q], K[j], uv(m), uv(P[q]), uv(P[j])); }
      for (let q = c0; q < G.N.length; q += 3) { G.N[q] = nx / l; G.N[q + 1] = 6 / l; G.N[q + 2] = nz / l; } };
    const fern = (x, z, r, k) => { const g = G, y = gH(x, z) - 0.03, n = 6, c = pick(FERN, k), a0 = hash(k, 32) * TAU, inn = [x, y - 9, z];
      for (let q = 0; q < n; q++) { const a = a0 + (q + hash(k + q, 33) * 0.5) / n * TAU, l = r * (0.75 + 0.35 * hash(k + q, 34)), u = Math.cos(a), v = Math.sin(a), w = r * 0.24, h = r * (0.55 + 0.3 * hash(k + q, 35)), t = tone(c, k + q);
        const L = [x + u * l * 0.55 - v * w, y + h, z + v * l * 0.55 + u * w], R = [x + u * l * 0.55 + v * w, y + h, z + v * l * 0.55 - u * w];
        g.triO([x, y, z], L, R, [t[0] * 0.72, t[1] * 0.72, t[2] * 0.72], inn); g.triO(L, R, [x + u * l, y + h * 0.62, z + v * l], t, inn); } };
    const stump = (x, z, k) => { const r = 0.2 + hash(k, 41) * 0.16; A.cyl(ctx.scen.get(x, z), x, gH(x, z) - 0.25, z, r, 0.5 + hash(k, 42) * 0.25, 7, tone(BARK, k), tone(CUT, k + 1), r * 0.88); };
    const log = (x, z, a, k) => { const L = 2.4 + hash(k, 51) * 2.6, r = 0.13 + hash(k, 52) * 0.09, u = Math.cos(a) * L / 2, v = Math.sin(a) * L / 2; for (const t of [-0.8, 0, 0.8]) if (!free(x + u * t, z + v * t, 0.7)) return 0;
      const g = ctx.scen.get(x, z), p = [x - u, gH(x - u, z - v) + r * 0.7, z - v], q = [x + u, gH(x + u, z + v) + r * 0.7, z + v], mid = [x, (p[1] + q[1]) / 2, z], n = 6, b = tone(BARK, k);
      const E = (o, j) => { const c = Math.cos(j / n * TAU) * r, s = Math.sin(j / n * TAU) * r; return [o[0] - Math.sin(a) * c, o[1] + s, o[2] + Math.cos(a) * c]; };
      for (let j = 0; j < n; j++) { g.quadO(E(p, j), E(q, j), E(q, j + 1), E(p, j + 1), j === 1 ? MOSS : b, mid); g.triO(p, E(p, j), E(p, j + 1), CUT, mid); g.triO(q, E(q, j), E(q, j + 1), CUT, mid); } return 1; };
    const st = { listje: 0, praprot: 0, stori: 0, debla: 0, trava: 0, kamenje: 0 }; let k = 50000;
    const place = (s, sd) => {   // (nothing on the building sites)
      const i = T.idx(s + hash(k, 1) * 4), o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 2.1 + Math.pow(hash(k, 2), 1.5) * 11), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, h = hash(k, 3);
      if (sites(x, z) > -1 || (A.vrLC(x, z) !== 1 && A.vrLC(x + T.nx[i] * sd * 9, z + T.nz[i] * sd * 9) !== 1)) return;
      if (h < 0.72) { const r = 1.5 + hash(k, 4) * 2.1; if (free(x, z, r * 0.8)) { leaves(x, z, r, k); st.listje++; } }
      else if (h < 0.965) { const m = 2 + ((hash(k, 5) * 3) | 0);
        for (let j = 0; j < m; j++) { const a = hash(k + j, 6) * TAU, l = j ? 0.6 + hash(k + j, 7) * 0.9 : 0, r = 0.4 + hash(k + j, 8) * 0.35, fx = x + Math.cos(a) * l, fz = z + Math.sin(a) * l; if (free(fx, fz, r)) { fern(fx, fz, r, k + j * 7); st.praprot++; } } }
      else if (h < 0.983) { if (free(x, z, 0.5)) { stump(x, z, k); st.stori++; } }
      else st.debla += log(x, z, T.hd[i] + (hash(k, 9) - 0.5) * 1.6, k); };
    // grass on the verge itself, between the asphalt and the wood: tufts of long blades, low (a car drives through them), thicker away from the asphalt and in
    // patches, none on the paths (WAYS), in the mouths, at the start, the finish and the checkpoints; beside the gravel at the end loose limestone
    const GRASS = [[0.33, 0.5, 0.15], [0.41, 0.55, 0.19], [0.52, 0.56, 0.27], [0.27, 0.43, 0.13]], STONE = [[0.74, 0.73, 0.68], [0.64, 0.62, 0.56]], way = new Set(), cell = (x, z) => Math.floor(x) + ',' + Math.floor(z);
    for (const W of WAYS) { const h = WAYC[W[0]][0] / 2 + 0.5; for (const [x, z] of dense(W, 1)) for (let a = -h; a <= h; a += 0.5) for (let b = -h; b <= h; b += 0.5) way.add(cell(x + a, z + b)); }
    const quiet = [T.startS, T.finishS, ...T.cpS], onVerge = (s, sd, o) => { const i = T.idx(s), x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
      if (quiet.some(q => Math.abs(q - s) < 14) || way.has(cell(x, z)) || A.vrStubAt(x, z, 1.2) || Math.abs(A.vrNear(x, z).lat) < T.wAt(i) + 0.75) return null;
      for (const b of C.blocks) if (Math.hypot(x - b.x, z - b.z) < 0.6 + Math.hypot(b.hw, b.hd)) return null;
      return [x, ctx.vergeY(i, sd, o), z]; };
    const tuft = ([x, y, z], k) => { const c = pick(GRASS, k), h = 0.32 + 0.24 * hash(k, 62), a0 = hash(k, 63) * TAU, inn = [x, y - 9, z];
      for (let q = 0; q < 3; q++) { const a = a0 + (q + 0.6 * hash(k + q, 64)) / 3 * TAU, l = 0.34 + 0.36 * hash(k + q, 65), u = Math.cos(a), v = Math.sin(a), w = 0.22 + 0.12 * hash(k + q, 66), t = tone(c, k + q), d = [t[0] * 0.6, t[1] * 0.62, t[2] * 0.6];
        G.triO([x - v * w, y - 0.02, z + u * w], [x + v * w, y - 0.02, z - u * w], [x + u * l, y + h, z + v * l], d, inn, d, t); } };
    const stone = ([x, y, z], k) => { const r = 0.07 + 0.13 * hash(k, 72), c = tone(pick(STONE, k), k), a0 = hash(k, 73) * TAU, E = (q) => { const a = a0 + q % 4 / 4 * TAU, l = r * (0.8 + 0.5 * hash(k + q % 4, 74)); return [x + Math.cos(a) * l, y - 0.02, z + Math.sin(a) * l]; };
      for (let q = 0; q < 4; q++) G.triO(E(q), E(q + 1), [x, y + r * 0.8, z], c, [x, y - 1, z]); };
    let kv = 900000;   // (a count of its own: the leaves, ferns, stumps and trunks stay where they were)
    const verge = (s, sd) => { let k; for (let q = 0; q < 3; q++) { k = kv += 60; const i = T.idx(s + hash(k, 80) * 4), e = T.wAt(i) + 0.9, b = (sd > 0 ? T.br[i] : T.bl[i]) + 1.7, o = e + (b - e) * Math.pow(hash(k, 81), 0.75), x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
        if (ctx.P.n4(x, z) * 0.7 + hash(k, 82) * 0.6 < 0.72) continue; const p = onVerge(i * T.ds, sd, o); if (p) { tuft(p, k); st.trava++; } }
      if (s > T.startS + T.def.surf[0][0]) for (let q = 0; q < 5; q++) { k = kv += 60; const i = T.idx(s + hash(k, 80) * 4), p = onVerge(i * T.ds, sd, T.wAt(i) + 0.8 + Math.pow(hash(k, 81), 2) * 2.2); if (p) { stone(p, k); st.kamenje++; } } };
    const mat = new THREE.MeshLambertMaterial({ map: A.vrGritTex(), vertexColors: true });
    for (let s0 = 4; s0 < T.len - 8; s0 += 172) { G = new A.GB(true);
      for (let s = s0; s < Math.min(s0 + 172, T.len - 8); s += 4) for (const sd of [-1, 1]) for (let q = 0; q < 5; q++) { k += 60; place(s, sd); }
      const first = G.P.length / 3; for (let s = s0; s < Math.min(s0 + 172, T.len - 8); s += 4) for (const sd of [-1, 1]) verge(s, sd);
      if (!G.empty) { const m = new THREE.Mesh(G.geometry(), mat); m.name = 'podrast'; m.userData.rob = m.userData.noVz = true; m.userData.bankina = first; m.receiveShadow = true; m.matrixAutoUpdate = false; ctx.root.add(m); } }
    ctx.out.podrast = st;   // (read by the tests)
  }

  /* ---- the tracks, paths and footways by the road, the car park P2, the survey marks, the closed adit, the two viewpoints (20. 12. 2026) ---- */
  // the ways in OpenStreetMap, their parts within 70 m of the road, in the track's metres: [class, ends cut by those 70 m (1: the first, 2: the
  // last: it fades out there), x, z, ...]; t: a forest or field track, p: a path, f: a footway, s: steps. OSM has no widths: the ones in WAYC are assumed.
  const WAYS = [
    ['t', 1, 149.5, 170.3, 137.6, 131.1],   // 711107174
    ['t', 1, -297.2, -218.8, -296.6, -215, -294.9, -208.2, -292.1, -201.5, -287.7, -195, -280.3, -186.5, -267.5, -176.3],   // 130653925
    ['t', 2, -836.5, 41.6, -835.3, 37.5, -833.6, 33.4, -831.6, 29.1, -829.3, 18.9, -826.1, 5.6, -820.8, -10, -817.1, -23.3, -810.6, -37.4, -802.1, -55.5, -796.3, -64.6],   // 1168112212
    ['t', 1, -1247.7, 1384.8, -1247.4, 1381.5, -1245.4, 1372.5],   // 589056750
    ['t', 2, -1318.1, 1269, -1321.1, 1258.7, -1323.9, 1247.1, -1326.5, 1236.8],   // 371790336
    ['t', 0, -18.6, -13.4, -26, -1.5, -31.4, 6.7, -37.7, 14.6],   // 1074457591
    ['t', 2, -1267.7, 1307.3, -1270.8, 1304.5, -1276.6, 1299, -1282.4, 1292.4, -1289.5, 1285.8, -1298.6, 1279.5, -1308.9, 1274.1, -1318.1, 1269, -1324.1, 1266.3, -1329.7, 1263.9, -1336.2, 1260.4, -1343.5, 1256.7, -1352.6, 1252.1],   // 1537275011 (an emergency track, closed to cars: it leaves the road at 29°, too sharp for a side road of the track)
    ['p', 1, -771.4, 409.2, -763.8, 407.8, -755.4, 406.2, -746, 405.9, -735.9, 404.1, -712.4, 392.8, -694.4, 387.4],   // 130653777
    ['p', 0, -852.6, 878.1, -795.1, 810.1],   // 130653826
    ['p', 1, -872.5, 853.9, -868.4, 858.3, -854.2, 859.6],   // 130653690
    ['p', 1, -1044.5, 1276.3, -1052.4, 1271.2, -1066.6, 1262.6, -1079.9, 1255.9, -1085.5, 1252.8, -1093, 1251.1],   // 1306889502
    ['p', 2, -1143.3, 1316.7, -1142.4, 1320.1, -1137, 1325.1, -1117.5, 1333.5, -1105.7, 1337.4, -1102.1, 1338.4],   // 1302914616
    ['p', 0, -1149.9, 1334.6, -1147.6, 1328, -1145.6, 1322.7, -1142.4, 1320.1],   // 1306890335
    ['p', 0, -1245.4, 1372.5, -1207.6, 1327],   // 589056749
    ['p', 0, -1245.4, 1372.5, -1258.9, 1322.4, -1267.7, 1307.3],   // 1177540602
    ['p', 1, -1356, 1489, -1356.2, 1485.5, -1359.7, 1482.8, -1362.4, 1478.9, -1366.5, 1475.3, -1369.2, 1472, -1368.4, 1469.3, -1364.4, 1465.2, -1361.5, 1460.2, -1363.5, 1454.8, -1369.7, 1435, -1372.3, 1423],   // 983797785
    ['p', 1, -1472.1, 1375.3, -1462.3, 1383.7, -1458.4, 1387.5, -1452, 1390.8, -1443.2, 1396.5, -1423, 1405.4, -1412.8, 1408.9, -1410.3, 1404.5],   // 43102471
    ['p', 2, -1410.3, 1404.5, -1401.6, 1399.1, -1392, 1389.5, -1386.9, 1377.9, -1378.1, 1355.7, -1377.8, 1352.6, -1378, 1347.5, -1379.7, 1343.1, -1384.3, 1336.9],   // 850258810
    ['f', 0, -975, 1103.9, -968.5, 1089.3, -965.4, 1079.7, -932.5, 997.9, -924.3, 1001.2],   // 1537282643
    ['f', 0, -967.2, 1102.1, -975, 1103.9],   // 1537282644
    ['f', 0, -981.5, 1118.7, -983.4, 1123.4, -986.8, 1130.8, -990.4, 1137.1, -993.5, 1142.8, -997.8, 1148.2, -1001, 1154.1, -1006.3, 1161.6, -1011.5, 1167, -1017.3, 1172, -1025.9, 1178],   // 1537276183
    ['f', 0, -1025.9, 1178, -1043.5, 1186.6, -1069, 1198.3, -1091.3, 1212.9, -1120.1, 1239.9, -1142, 1266.3, -1150.6, 1274.9, -1165.1, 1267.1],   // 1537276182
    ['f', 0, -1165.1, 1267.1, -1224.6, 1248.4, -1228.9, 1247.3, -1233.2, 1248, -1238.5, 1257.6, -1250.2, 1277.2, -1256.7, 1291.8, -1264.1, 1308.5],   // 1537314271
    ['f', 0, -1206.4, 1319.9, -1248.3, 1304.5, -1249.9, 1303.1, -1256.7, 1291.8],   // 1537314272
    ['r', 0, -882, 963.9, -891.9, 959, -902.1, 954.3, -910.2, 954.7, -915.4, 957.9, -919.2, 964.5, -919.9, 973.9, -921.5, 992.7, -924.3, 1001.2, -940, 1036.3, -953.7, 1069.1, -961.9, 1088, -967.2, 1102.1, -966.2, 1106, -964.2, 1109.1, -956.4, 1114.5, -941, 1120.7],   // 1187075389 (through P2: closed to cars, so to look at only)
    ['v', 0, -1237.1, 1274.2, -1183.9, 1290.6, -1176.3, 1290.4],   // 1537314273
    ['v', 1, -1214, 1262.1, -1222.7, 1259.6, -1226.6, 1259.9, -1229.8, 1261.2, -1232.2, 1264.2, -1235.7, 1270.9, -1237.1, 1274.2],   // 4209126, its nodes 8-11: from the end of the drawn side road (its last 18 m, where its asphalt fades into the ground) to the way above
    ['k', 2, -1316.9, 1309.8, -1319, 1305.5, -1323.1, 1293.4, -1328.5, 1283.6, -1334.1, 1275.6, -1347.2, 1262.6, -1371.5, 1247.1],   // 1486339347 (the castle's new road, under construction in 2026: the trail cut, no paving yet)
    ['s', 0, -975, 1103.9, -976.4, 1107.1, -978, 1110.6, -981.5, 1118.7],   // 1537282645
  ];
  const GRADE3 = new Set([WAYS[4], WAYS[6]]);   // (371790336 and 1537275011: OSM tracktype grade3, the other tracks are grade5 or have none)
  const WAYC = { t: [2.5, [0.5, 0.5, 0.47]], p: [0.8, [0.48, 0.47, 0.43]], f: [1.5, [0.58, 0.58, 0.56]], s: [1.2, [0.56, 0.55, 0.51]],
    r: [4.4, [0.86, 0.85, 0.84]], v: [3.5, [0.86, 0.85, 0.84]], k: [5, [0.52, 0.56, 0.62]] };   // (r, v: asphalt service roads, k: a road under construction, its 5 m from OSM)
  // the car park P2 (way 1537278790, 1152 m², for coaches; no surface in OSM: asphalt, as the road through it has): its four corners (its long side
  // by the road and the far one) and its whole outline; the small building beside it (1547052390, only its outline is known): middle, length, width, angle
  const P2 = [[-919.2, 1002.5], [-959.6, 1096.3], [-971.6, 1097.7], [-931.9, 999.9]];
  const P2O = [[-919.2, 1002.5], [-959.6, 1096.3], [-962.4, 1095.1], [-969, 1098.7], [-971.6, 1097.7], [-940.4, 1024.6], [-942.1, 1023.8], [-931.9, 999.9], [-927.4, 1001.8], [-922, 1001]];
  const P2C = [0.9, 0.89, 0.87];   // (its asphalt: paler than the road's)
  const HUT = [-928.6, 993.05, 6.7, 4.4, 1.17];
  // the building at 3150 m (way 71833360, def.bld's first): its size and angle are OSM's, its place is NOT the real one: the game's road is twice as
  // wide as the real one and the builder leaves it out, so it stands 13.9 m further from the road (the user's choice, 23. 12. 2026), past the
  // barrier line. OSM has no height: two storeys, the windows, the door and the colours are assumed. The circle keeps the trees off it (as the
  // builder's own for a building) and holds only while they are planted, so that nothing else's draw moves
  const STAVBA = [-1144.5, 1323, 15, 11.9, 0.555]; let stExcl = null;
  // two traffic signs (OSM traffic_sign nodes 3105381468, SK:B1 with SK:E12, and 356429786, IP5; no inscriptions). Both nodes lie on the road's middle: the
  // first stands where the way with the limits begins for the traffic coming the other way (1214398630), so on its right, our left, its back to us; the second assumed the same
  const NOVEH = [-797.3, 786.8], BLUE = [-791.2, 826.5];
  const p2At = (t, f) => { const m = (a, b, k) => a + (b - a) * k, a = [m(P2[0][0], P2[1][0], t), m(P2[0][1], P2[1][1], t)], b = [m(P2[3][0], P2[2][0], t), m(P2[3][1], P2[2][1], t)]; return [m(a[0], b[0], f), m(a[1], b[1], f)]; };
  const inP2 = (x, z, e) => { let ok = true; for (let k = 0; k < 4; k++) { const a = P2[k], b = P2[(k + 1) % 4], dx = b[0] - a[0], dz = b[1] - a[1]; if ((dx * (z - a[1]) - dz * (x - a[0])) / Math.hypot(dx, dz) < -e) ok = false; } return ok; };
  // the builder's cars on P2 (js/world-gore.js, style.pullCar) stand square to its long side, whole on its asphalt (10.5 m across at the narrowest,
  // OSM; a car at most 4.9 m long): one row by the road, one on the far side. The other car park's as they are
  const pullCar = (x, z, rot) => { const [ox, oz] = P2O[0], L = Math.hypot(P2O[1][0] - ox, P2O[1][1] - oz), ux = (P2O[1][0] - ox) / L, uz = (P2O[1][1] - oz) / L, u = (x - ox) * ux + (z - oz) * uz, v = (z - oz) * ux - (x - ox) * uz;
    if (u < -10 || u > L + 10 || Math.abs(v - 5) > 25) return [x, z, rot];
    const a = Math.max(5, Math.min(L - 5, u)), b = v < 5.25 ? 2.65 : 7.85; return [ox + ux * a - uz * b, oz + uz * a + ux * b, Math.atan2(ux, -uz)]; };
  // the race day's car by the junction under the castle (js/world-krasnahorka-dan.js puts it there): no shrub through it. The circle holds only
  // while the trees are planted (extra lets it go again), or the car would look for another place
  const DANCAR = [-796.8, 877.9, 3.6]; let danExcl = null;
  const SURVEY = [[-115, -30.3], [-386.7, -104], [-880.9, 107.6]];   // (man_made=survey_point)
  const ADIT = [-485, -35.3];   // (man_made=adit, disused; its size is assumed)
  // the viewpoints: the one by the road looks WSW–NE (OSM direction), the one by the castle has no direction
  const VIEWS = [[-401.5, -93.4, [[-0.924, 0.383], [0.707, -0.707]]], [-1409.2, 1408.5, []]];
  // along a way every 2 m
  const dense = (W, d = 2) => { const P = []; for (let q = 2; q + 3 < W.length; q += 2) { const ax = W[q], az = W[q + 1], bx = W[q + 2], bz = W[q + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / d));
    for (let t = q > 2 ? 1 : 0; t <= n; t++) P.push([ax + (bx - ax) * t / n, az + (bz - az) * t / n]); } return P; };

  // the main road at the junction under the castle (2540 m; the cards, 23. 12. 2026): OSM way 1537287677 (secondary, asphalt, 3 lanes: two towards
  // the junction, one away) from the junction's node, then 1187075392 (2 lanes), 290 m of them, in the track's metres. OSM has no widths and no
  // markings: 3.5 m a lane, the third lane's end over 20 m and the white lines (the edges, a solid one between the two directions, a broken one
  // between the two lanes of one direction and in the middle of the 2-lane part) are assumed. The race turns right off it: to look at only
  const MAIN = dense(['', 0, -766.1, 909.3, -748.2, 972.5, -733.5, 1024.6, -705.8, 1126, -698, 1152.6, -694.8, 1174.1, -694.1, 1193.6]), MAIN3 = 65.6, MAINS = [0];
  for (let k = 1; k < MAIN.length; k++) MAINS.push(MAINS[k - 1] + Math.hypot(MAIN[k][0] - MAIN[k - 1][0], MAIN[k][1] - MAIN[k - 1][1]));
  const sm01 = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const mainLane3 = (s) => 1 - sm01((s - MAIN3) / 20), mainHalf = (s) => 3.75 + 1.75 * mainLane3(s);   // (how much of the third lane there is; half the asphalt's width)
  // a point off the main road: one on its asphalt or within e of its edge moves straight across to e beyond the edge on its own side (the
  // STOP sign: the race road's verge, where it is put, is the main road's lane there)
  const mainOff = (x, z, e) => { let b = 0, bd = 1e9; MAIN.forEach(([mx, mz], k) => { const d = Math.hypot(x - mx, z - mz); if (d < bd) { bd = d; b = k; } });
    const n = MAIN.length, a0 = MAIN[Math.max(0, b - 1)], a1 = MAIN[Math.min(n - 1, b + 1)], dl = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, tx = (a1[0] - a0[0]) / dl, tz = (a1[1] - a0[1]) / dl;
    const dx = x - MAIN[b][0], dz = z - MAIN[b][1], al = dx * tx + dz * tz, lat = -dx * tz + dz * tx, need = mainHalf(MAINS[b]) + e;
    if ((b === 0 && al < -1) || (b === n - 1 && al > 1) || Math.abs(lat) >= need) return [x, z];
    const m = (lat < 0 ? -1 : 1) * need - lat; return [x - tz * m, z + tx * m]; };

  // before the terrain and the trees: P2 level across, its slope the road's beside it; no trees on the ways, the marks and in the viewpoints' sight
  function keepOut(excl) {
    const A = World.api, T = A.T;
    for (let k = 0; k <= 12; k++) { const [x, z] = p2At(k / 12, 0.5), n = A.vrNear(x, z); if (n.i >= 0) A.VR.pads.push({ x, z, r: 8, b: 9, h: T.hy[n.i] - 0.25 }); excl(x, z, 9); }
    for (const W of WAYS) { const h = WAYC[W[0]][0] / 2; dense(W).forEach(([x, z]) => excl(x, z, h + 0.8)); }
    // the main road: no trees on it; from 30 m on the ground level across it (a pad every 2 m, each flat 7 m around, so the ground at a point is
    // the pad's 7 m ahead: the grade G is read 7 m back). G is the terrain's height evened out over ±24 m, at 23 m the builder's own ground there
    // (0.5 m under the race road: nearer the junction its blend from the road's level stays as it is, it is even enough)
    { const raw = MAIN.map(([x, z]) => A.vrDem(x, z)), n = MAIN.length, n0 = A.vrNear(MAIN[0][0], MAIN[0][1]), S0 = 23, AH = 7;
      const ev = raw.map((_, k) => { let a = 0, c = 0; for (let q = Math.max(0, k - 12); q <= Math.min(n - 1, k + 12); q++) { a += raw[q]; c++; } return a / c; });
      const evAt = (s) => { let k = 1; while (k < n - 1 && MAINS[k] < s) k++; const t = Math.max(0, Math.min(1, (s - MAINS[k - 1]) / (MAINS[k] - MAINS[k - 1]))); return ev[k - 1] + (ev[k] - ev[k - 1]) * t; };
      const d0 = n0.i >= 0 ? T.hy[n0.i] - 0.5 - evAt(S0) : 0, G = (s) => evAt(s) + d0 * (1 - sm01((s - S0) / 50));
      MAIN.forEach(([x, z], k) => { const s = MAINS[k], hw = mainHalf(s); excl(x, z, hw + 1.5);
        if (s >= S0 + AH) A.VR.pads.push({ x, z, r: hw + 1.5, b: 7, h: G(s - AH) }); }); }
    for (const [x, z] of SURVEY) excl(x, z, 1.5);
    danExcl = excl(...DANCAR);
    stExcl = excl(STAVBA[0], STAVBA[1], Math.hypot(STAVBA[2], STAVBA[3]) / 2 + 3.2);
    excl(ADIT[0], ADIT[1], 4); excl(HUT[0], HUT[1], 6);
    for (const [x, z, dirs] of VIEWS) { excl(x, z, 6); for (const [dx, dz] of dirs) for (let d = 8; d <= 40; d += 6) excl(x + dx * d, z + dz * d, 3 + d * 0.12); }
  }

  function poti(ctx, tex) {
    const A = World.api, { box, RB } = A, T = A.T, gH = ctx.out.groundH, scen = ctx.scen, FADE = 20, U = 2.5;
    const fading = new RB(true, true);   // (the unpaved ways: all of them with soft edges)
    // (the paved ones in meshes of their own, with the race road's asphalt picture at its scale (8 m), greyer and more worn than the race's own: UA)
    const solidA = new RB(true, false), fadingA = new RB(true, true), UA = 8;
    // (the ground as it is drawn: beyond 190 m from the race road the terrain's tiles are coarse, every other grid vertex, and stand up to 0.9 m off
    // groundH there; a full tile's edge to a coarse one runs straight between every other vertex. World.gore's tileGeo, the same two triangles a cell)
    const G = A.VR.G, VT = A.VRT, VC = A.VRC, full = (ti, tj) => ti >= 0 && tj >= 0 && ti < G.ntx && tj < G.ntz && G.on[tj * G.ntx + ti] === 1;
    const drawnH = (x, z) => { const gx = Math.max(0, Math.min(G.nx - 1.001, (x - G.x0) / VC)), gz = Math.max(0, Math.min(G.nz - 1.001, (z - G.z0) / VC)), ti = Math.floor(gx / VT), tj = Math.floor(gz / VT), st = full(ti, tj) ? 1 : 2;
      const i = Math.floor(gx / st) * st, j = Math.floor(gz / st) * st, u = (gx - i) / st, v = (gz - j) / st;
      const H = (a, b) => { if (st === 1) { const da = a - ti * VT, db = b - tj * VT;
          if (da & 1 && ((db === 0 && !full(ti, tj - 1)) || (db === VT && !full(ti, tj + 1)))) return (A.vrGH(a - 1, b) + A.vrGH(a + 1, b)) / 2;
          if (db & 1 && ((da === 0 && !full(ti - 1, tj)) || (da === VT && !full(ti + 1, tj)))) return (A.vrGH(a, b - 1) + A.vrGH(a, b + 1)) / 2; }
        return A.vrGH(a, b); };
      if (u + v <= 1) { const a = H(i, j); return a + u * (H(i + st, j) - a) + v * (H(i, j + st) - a); }
      const d = H(i + st, j + st); return d + (1 - u) * (H(i, j + st) - d) + (1 - v) * (H(i + st, j) - d); };
    // the drawn ground: beside the road the verge's profile (it lies over the terrain there), else the terrain
    const top = (x, z) => { let y = gH(x, z); const n = A.vrNear(x, z); if (n.i >= 0) { const at = (i) => T.hy[i] + ctx.out.propFloor({ i, d: n.lat }, true), f = (Math.cos(T.hd[n.i]) * (x - T.px[n.i]) + Math.sin(T.hd[n.i]) * (z - T.pz[n.i])) / T.ds, j = T.idx((n.i + (f < 0 ? -1 : 1)) * T.ds), k = Math.min(1, Math.abs(f)); y = Math.max(y, at(n.i) * (1 - k) + at(j) * k); } return y; };
    // (the same for a way that goes on from the road: `top` only as far as the verge is drawn, 19 m from the axis; farther out it stood up to 5 m over the ground)
    const topN = (x, z) => { const a = Math.abs(A.vrNear(x, z).lat), k = Math.max(0, Math.min(1, (a - 19) / 3)), g = drawnH(x, z); return k >= 1 ? g : g + (top(x, z) - g) * (1 - k); };
    const offRoad = (x, z) => { const n = A.vrNear(x, z); return n.i < 0 || Math.abs(n.lat) > T.wAt(n.i) + 0.15; };
    const free = (x, z, h) => { const n = A.vrNear(x, z); return (n.i < 0 || n.dd > h + 1) && !A.vrStubAt(x, z, h * 0.5) && !inP2(x, z, 0); };
    const tone = (c, x, z) => { const k = 0.94 + 0.12 * hash(Math.round(x), Math.round(z)); return [c[0] * k, c[1] * k, c[2] * k]; };
    // the knockable post the builder put into the mouth of the service road at 2680 m (every 50 m along the verge, it knows no such ways): moved on along
    // the road, as far from it as before, to 0.6 m beside the mouth's edge (the user's choice, 24. 12. 2026). Its place in the list stays, so do all the others
    { const [, , x0, z0, x1, z1] = WAYS.find(W => W[0] === 'r'), l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, off = (x, z) => Math.abs((x - x0) * nx + (z - z0) * nz), need = WAYC.r[0] / 2 + 0.6;
      const p = ctx.out.props.find(q => q.kind === 'post' && Math.hypot(q.x - x0, q.z - z0) < 8 && off(q.x, q.z) < need);
      if (p) { const lat = (p.x - T.px[p.i]) * T.nx[p.i] + (p.z - T.pz[p.i]) * T.nz[p.i];
        const at = (m) => { const f = p.i + m / T.ds, i = Math.floor(f), t = f - i, X = (k) => T.px[k] + T.nx[k] * lat, Z = (k) => T.pz[k] + T.nz[k] * lat; return [X(i) + (X(i + 1) - X(i)) * t, Z(i) + (Z(i + 1) - Z(i)) * t, Math.round(f)]; };
        for (let m = 0.1; m <= 6; m += 0.1) { const q = [at(m), at(-m)].find(([x, z]) => off(x, z) >= need); if (q) { [p.x, p.z, p.i] = q; p.yaw = T.hd[p.i]; break; } } } }
    // an unpaved way is drawn as far as the asphalt's edge (in OSM it comes to the road and runs on beside it; the verge is the game's), not on a
    // side road, in P2 or in the building at 3150 m, which stands farther from the road than the real one, on two of the paths
    const inSt = (x, z, m) => { const c = Math.cos(STAVBA[4]), q = Math.sin(STAVBA[4]), dx = x - STAVBA[0], dz = z - STAVBA[1]; return Math.abs(dx * c + dz * q) < STAVBA[2] / 2 + m && Math.abs(dz * c - dx * q) < STAVBA[3] / 2 + m; };
    const open = (x, z, h) => { const n = A.vrNear(x, z); return (n.i < 0 || Math.abs(n.lat) > T.wAt(n.i) + h + 0.5) && !A.vrStubAt(x, z, h * 0.5) && !inP2(x, z, 0) && !inSt(x, z, h + 0.3); };
    // (beside the road on the verge's profile, as `top`; farther out the ground)
    const gN = (x, z) => { const n = A.vrNear(x, z); return n.i >= 0 && n.dd < 3 ? top(x, z) : gH(x, z); };
    // does the way's end (x, z) lie on another way that is drawn there (or on the steps): only then has it no soft end
    const joined = (W, x, z) => WAYS.some(V => { if (V === W) return false; for (let q = 2; q < V.length; q += 2) if (V[q] === x && V[q + 1] === z) return V[0] === 's' || V[0] === 'r' || V[0] === 'v' || open(x, z, WAYC[V[0]][0] / 2); return false; });
    // the cross-section, [share of the half width, opacity]: soft edges; a grade5 track (OSM tracktype) is two wheel tracks with grass between them
    const ROW = [[-1.25, 0], [-0.7, 1], [0.7, 1], [1.25, 0]], RUT = [[-1.15, 0], [-0.85, 1], [-0.45, 0.9], [0, 0.2], [0.45, 0.9], [0.85, 1], [1.15, 0]];
    // (OSM's points are 5–40 m apart: a trodden way does not turn on the spot, so its corners are rounded over 6 m each side; the ends stay)
    // (a point where another way ends stays where it is, so that the two meet on their centre lines)
    const ENDS = WAYS.flatMap(W => [[W[2], W[3], W], [W[W.length - 2], W[W.length - 1], W]]);
    const soft = (P, on, M, W) => { if (!on) return P; const pin = []; P.forEach((p, k) => { if (ENDS.some(e => e[2] !== W && Math.hypot(e[0] - p[0], e[1] - p[1]) < 0.05)) pin.push(k); });
      return P.map((p, k) => { const m = Math.min(M, k, P.length - 1 - k, ...pin.map(q => Math.abs(q - k))); let x = 0, z = 0, c = 0; for (let q = -m; q <= m; q++) { const g = m + 1 - Math.abs(q); x += P[k + q][0] * g; z += P[k + q][1] * g; c += g; } return [x / c, z / c]; }); };
    // (on the building sites' bare earth a footpath of the ground's own shade was lost: there its trodden grit is paler)
    const onEarth = (x, z, c) => { const t = Math.max(0, Math.min(1, (sites(x, z) + 1) / 2)); return c.map((v, j) => v + ([0.63, 0.635, 0.62][j] - v) * t); };
    for (const W of WAYS) {
      if (W[0] === 's') continue;
      // (paved: the asphalt service roads: up to the race's own asphalt and into P2, no soft edges)
      const paved = W[0] === 'r' || W[0] === 'v', [w, col] = WAYC[W[0]], h = w / 2, P = soft(dense(W, paved ? 1 : 2), !paved || W[0] === 'r', paved ? 7 : 3, W), n = P.length, s = [0], gY = paved ? topN : gN, up = paved ? 0.085 : 0.07;
      const rs = solidA, rf = fadingA, uw = UA;
      const nrm = (k) => { const a0 = P[Math.max(0, k - 1)], a1 = P[Math.min(n - 1, k + 1)], dl = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1; return [-(a1[1] - a0[1]) / dl, (a1[0] - a0[0]) / dl]; };
      const SQ = {}, onStub = (x, z) => { const q = A.vrStubAt(x, z, 0); return !!q && q.t < q.S.Lend - 18; };   // (a side road's last 18 m fade out: a way goes on over them)
      const upY = (x, z) => { const y = gY(x, z) + up, q = paved ? A.vrStubAt(x, z, 0) : null; return q && q.t >= q.S.Lend - 18 ? Math.max(y, T.stubPt(q.S.k, q.t, SQ).y + 0.03) : y; };
      const ok = P.map(([x, z], k) => { if (!paved) return open(x, z, h); const [nx, nz] = nrm(k); return !inP2(x, z, -3) && !onStub(x, z) && offRoad(x, z) && offRoad(x + nx * h, z + nz * h) && offRoad(x - nx * h, z - nz * h); });
      for (let k = 1; k < n; k++) s.push(s[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
      // cut: how far along the way from the nearest place where it is not drawn (the road, a side road, P2): its edge there is soft
      const cut = new Float64Array(n).fill(1e9), e0 = !paved && !(W[1] & 1) && !joined(W, W[2], W[3]), e1 = !paved && !(W[1] & 2) && !joined(W, W[W.length - 2], W[W.length - 1]); let c0 = e0 ? 0 : -1e9;
      for (let k = 0; k < n; k++) { if (!ok[k]) c0 = s[k]; cut[k] = s[k] - c0; }
      c0 = e1 ? s[n - 1] : 1e9; for (let k = n - 1; k >= 0; k--) { if (!ok[k]) c0 = s[k]; cut[k] = Math.min(cut[k], c0 - s[k]); }
      // an asphalt way's mouth: a last row on the very edge of the asphalt it comes to (the race's own or a side road's), each of its three points
      // carried on along the way as far as that; none where there is no such asphalt within 8 m (P2: the way runs on into it)
      const mouth = (k, d) => { if (!paved || !ok[k] || ok[k + d] || (W[1] & 1 && k + d < 0)) return null;
        const a = P[k + d] ? P[k] : P[k - d], b = P[k + d] || P[k], [nx, nz] = nrm(k), l = a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0; if (!l) return null; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, R = [];
        for (const f of [-h, 0, h]) { let e = 0, x = 0, z = 0, on = false;
          for (; e <= 8 && !on; e += 0.1) { x = P[k][0] + nx * f + ux * e; z = P[k][1] + nz * f + uz * e; const q = A.vrStubAt(x, z, 0); on = !offRoad(x, z) || !!(q && Math.abs(q.u) <= q.hw); }
          if (!on) return null; R.push([x, upY(x, z), z, s[k] + d * e]); }
        const c = tone(col, P[k][0], P[k][1]), c4 = [c[0], c[1], c[2], 1]; return solidA.row(R.map(q => q.slice(0, 3)), [c4, c4, c4], R.map((q, j) => [(j - 1) * h / UA, q[3] / UA])); };
      let prev = null;
      for (let k = 0; k < n; k++) {
        if (!ok[k]) { prev = null; continue; }
        const [x, z] = P[k], [nx, nz] = nrm(k), m0 = mouth(k, -1);
        const t = paved ? (W[1] & 1 ? Math.min(1, s[k] / 12) : 1) : Math.min(1, W[1] & 1 ? s[k] / FADE : 1, W[1] & 2 ? (s[n - 1] - s[k]) / FADE : 1, (cut[k] - 1) / 4), al = t * t * (3 - 2 * t), c = tone(paved ? col : onEarth(x, z, col), x, z), c4 = [c[0], c[1], c[2], al];
        if (!paved) {   // (all of them in the soft mesh; the edges wander a little)
          const X = W[0] === 't' && !GRADE3.has(W) ? RUT : ROW, hl = h * (0.88 + 0.24 * hash(k, WAYS.indexOf(W) + 60)), hr = h * (0.88 + 0.24 * hash(k, WAYS.indexOf(W) + 160)), F = X.map(([q]) => q * (q < 0 ? hl : hr));
          const j = fading.row(F.map(f => [x + nx * f, upY(x + nx * f, z + nz * f), z + nz * f]), X.map(([, a]) => [c[0], c[1], c[2], al * a]), F.map(f => [f / U, s[k] / U]));
          if (prev) fading.link(prev.i, j, 0, X.length - 1);
          prev = { i: j }; if (k % 3 === 0 && free(x, z, h)) ctx.CR.avoid(x, z, h + 0.3);   // (only where it was drawn before, so that nothing the builder plants moves; the verge has no plants)
          continue; }
        const cur = { row: [-h, 0, h].map(f => [x + nx * f, upY(x + nx * f, z + nz * f), z + nz * f]), cols: [c4, c4, c4], uvs: [-h, 0, h].map(f => [f / uw, s[k] / uw]), al, rb: null, i: -1 };
        if (prev) { const rb = prev.al < 1 || al < 1 ? rf : rs, pi = prev.rb === rb ? prev.i : rb.row(prev.row, prev.cols, prev.uvs); cur.rb = rb; cur.i = rb.row(cur.row, cur.cols, cur.uvs); rb.link(pi, cur.i, 0, 2); }
        const m1 = mouth(k, 1);
        if (m0 !== null || m1 !== null) { if (cur.rb !== rs) { cur.rb = rs; cur.i = rs.row(cur.row, cur.cols, cur.uvs); } if (m0 !== null) rs.link(m0, cur.i, 0, 2); if (m1 !== null) rs.link(cur.i, m1, 0, 2); }
        prev = cur; if (k % (paved ? 6 : 3) === 0) ctx.CR.avoid(x, z, h + 0.3);
      }
    }
    // the main road at the junction: asphalt as the service roads', up to the race's own asphalt (a point on that moves to its edge), fading out
    // over its last 30 m; the lines a mesh of their own (white, no texture)
    const lines = new RB(false, true);
    { const n = MAIN.length, Lm = MAINS[n - 1], NC = 10, far = MAIN[20], col = WAYC.r[1], EDGE = 0.15;
      const nrm = (k) => { const a0 = MAIN[Math.max(0, k - 1)], a1 = MAIN[Math.min(n - 1, k + 1)], dl = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1; return [-(a1[1] - a0[1]) / dl, (a1[0] - a0[0]) / dl]; };
      const fade = (s) => sm01((Lm - s) / 30);
      const snap = (x, z) => { const q = A.vrNear(x, z), i = q.i; if (i < 0 || Math.abs(q.lat) > T.wAt(i) + EDGE) return [x, z, 0];
        const tx = Math.cos(T.hd[i]), tz = Math.sin(T.hd[i]), f = tx * (x - T.px[i]) + tz * (z - T.pz[i]), sg = -tz * (far[0] - T.px[i]) + tx * (far[1] - T.pz[i]) < 0 ? -1 : 1, w = T.wAt(i) + EDGE;
        return [T.px[i] + tx * f - tz * sg * w, T.pz[i] + tz * f + tx * sg * w, 1]; };
      // its surface: the ground, on the race road's verge that; across the verge's ditch at the fence line (13…19 m from the axis) level from one to the other
      const surf = (x, z) => { const q = A.vrNear(x, z), a = Math.abs(q.lat); if (q.i < 0 || a > 19) return drawnH(x, z); const y = top(x, z); if (a < 13) return y;   // (beyond the verge `top` is not the ground: it keeps to the ditch's level)
        const i = q.i, f = (Math.cos(T.hd[i]) * (x - T.px[i]) + Math.sin(T.hd[i]) * (z - T.pz[i])) / T.ds, j = T.idx((i + (f < 0 ? -1 : 1)) * T.ds), k = Math.min(1, Math.abs(f));
        return Math.max(y, T.hy[i] * (1 - k) + T.hy[j] * k - 0.09 - 0.21 * (a - 13) / 6); };
      // rows across it every 2 m, 11 points each. The terrain's own mesh has 5 or 10 m cells: where one of its creases crosses a quad it stands above
      // the quad's two triangles (grass over the asphalt). `over` measures that for every quad (41 points of it); the rows around it are lifted
      // by as much (the largest within two rows and columns, then evened out over one: never less than
      // the quad's own), so the asphalt lies on the creases; no lift where it meets the race's asphalt
      const rows = MAIN.map(([x, z], k) => { const [nx, nz] = nrm(k), s = MAINS[k], hw = mainHalf(s), al = fade(s), pts = [], cols = [], uvs = [], on = [];
        for (let j = 0; j <= NC; j++) { const f = -hw + 2 * hw * j / NC, [px, pz, o] = snap(x + nx * f, z + nz * f), t = 0.97 + 0.06 * hash(Math.round(px * 2), Math.round(pz * 2));
          pts.push([px, surf(px, pz), pz]); cols.push([col[0] * t, col[1] * t, col[2] * t, al]); uvs.push([f / UA, s / UA]); on.push(o); }
        return { pts, cols, uvs, on, al, s, hw, i: new Map() }; });
      const drawn = (k, j) => !(rows[k - 1].on[j] && rows[k - 1].on[j + 1] && rows[k].on[j] && rows[k].on[j + 1]);
      const over = (k, j) => { const a = rows[k - 1].pts[j], b = rows[k - 1].pts[j + 1], c = rows[k].pts[j + 1], d = rows[k].pts[j]; let e = 0;
        for (let v = 0; v <= 8; v++) for (let u = 0; u <= 4; u++) { if ((v === 0 || v === 8) && (u === 0 || u === 4)) continue;
          const p = u / 4, q = v / 8, lo = p + q <= 1, o = lo ? a : c, e1 = lo ? b : d, e2 = lo ? d : b, f1 = lo ? p : 1 - p, f2 = lo ? q : 1 - q;
          const at = (m) => o[m] + f1 * (e1[m] - o[m]) + f2 * (e2[m] - o[m]); e = Math.max(e, surf(at(0), at(2)) - at(1)); }
        return e; };
      const need = rows.map(() => new Float64Array(NC + 1));
      for (let k = 1; k < n; k++) for (let j = 0; j < NC; j++) if (drawn(k, j)) { const e = over(k, j); if (e > 0) for (const [r, c] of [[k - 1, j], [k - 1, j + 1], [k, j], [k, j + 1]]) need[r][c] = Math.max(need[r][c], e); }
      const box = (F, R, max) => F.map((_, k) => Float64Array.from({ length: NC + 1 }, (_, j) => { let v = 0, m = 0;
        for (let a = Math.max(0, k - R); a <= Math.min(n - 1, k + R); a++) for (let b = Math.max(0, j - R); b <= Math.min(NC, j + R); b++) { v = max ? Math.max(v, F[a][b]) : v + F[a][b]; m++; }
        return max ? v : v / m; }));
      const lift = box(box(need, 2, true), 1, false);
      rows.forEach((r, k) => r.pts.forEach((p, j) => { p[1] += 0.085 + (r.on[j] ? 0 : lift[k][j]); }));
      for (let k = 1; k < n; k++) { const prev = rows[k - 1], cur = rows[k], rb = prev.al < 1 || cur.al < 1 ? fadingA : solidA, id = (r) => { if (!r.i.has(rb)) r.i.set(rb, rb.row(r.pts, r.cols, r.uvs)); return r.i.get(rb); }, a = id(prev), b = id(cur);
        for (let j = 0; j < NC; j++) if (drawn(k, j)) rb.link(a, b, j, j + 1); }
      for (let k = 0; k < n; k += 3) ctx.CR.avoid(MAIN[k][0], MAIN[k][1], rows[k].hw + 0.3);
      // the asphalt's height s along and f across (between two rows at the same share of the width)
      const roadY = (s, f) => { let k = 1; while (k < n - 1 && MAINS[k] < s) k++; const t = Math.max(0, Math.min(1, (s - MAINS[k - 1]) / (MAINS[k] - MAINS[k - 1])));
        const y = (r) => { const g = Math.max(0, Math.min(NC - 1e-6, (f + r.hw) / (2 * r.hw) * NC)), j = Math.floor(g); return r.pts[j][1] + (g - j) * (r.pts[j + 1][1] - r.pts[j][1]); };
        return y(rows[k - 1]) * (1 - t) + y(rows[k]) * t; };
      // the lines: [across (to the left of the way's direction; the lane towards the castle's side is the one away from the junction), broken, from, to]
      const at = (s, f) => { let k = 1; while (k < n - 1 && MAINS[k] < s) k++; const t = (s - MAINS[k - 1]) / (MAINS[k] - MAINS[k - 1]), [nx, nz] = nrm(k), x = MAIN[k - 1][0] + (MAIN[k][0] - MAIN[k - 1][0]) * t + nx * f, z = MAIN[k - 1][1] + (MAIN[k][1] - MAIN[k - 1][1]) * t + nz * f; return [x, z]; };
      const clear = ([x, z]) => { const q = A.vrNear(x, z); return q.i < 0 || Math.abs(q.lat) > T.wAt(q.i) + 1.2; }, LW = 0.075, WH = [0.84, 0.84, 0.82];
      // (a row of a line at each of the asphalt's rows, 15 mm over it: between the rows both are straight)
      const piece = (fAt, s0, s1) => { let pi = -1; const S = [s0, ...MAINS.filter(m => m > s0 + 0.05 && m < s1 - 0.05), s1];
        for (const s of S) { const f = fAt(s), a = at(s, f - LW), b = at(s, f + LW);
          if (!clear(a) || !clear(b)) { pi = -1; continue; }
          const c = [WH[0], WH[1], WH[2], fade(s) * 0.92], i = lines.row([[a, f - LW], [b, f + LW]].map(([[x, z], g]) => [x, roadY(s, g) + 0.015, z]), [c, c]); if (pi >= 0) lines.link(pi, i, 0, 1); pi = i; } };
      for (const sd of [-1, 1]) piece((s) => sd * (mainHalf(s) - 0.4), 0, Lm);
      piece((s) => 1.75 * mainLane3(s), 0, MAIN3 + 20);
      for (let s = MAIN3 + 23; s + 3 < Lm; s += 9) piece(() => 0, s, s + 3);
      for (let s = 12; s + 3 < MAIN3; s += 9) piece(() => -1.75, s, s + 3);
    }
    // P2: asphalt within its outline, a row across it every metre
    { const [ox, oz] = P2O[0], L = Math.hypot(P2O[1][0] - ox, P2O[1][1] - oz), ux = (P2O[1][0] - ox) / L, uz = (P2O[1][1] - oz) / L, Q = P2O.map(([x, z]) => [(x - ox) * ux + (z - oz) * uz, (z - oz) * ux - (x - ox) * uz]);   // (along the long side, across it)
      const u0 = Math.min(...Q.map(q => q[0])) + 0.05, u1 = Math.max(...Q.map(q => q[0])) - 0.05, M = Math.ceil(u1 - u0); let pi = -1;
      for (let k = 0; k <= M; k++) { const u = u0 + (u1 - u0) * k / M; let v0 = 1e9, v1 = -1e9;
        Q.forEach(([au, av], q) => { const [bu, bv] = Q[(q + 1) % Q.length]; if ((au > u) !== (bu > u)) { const v = av + (bv - av) * (u - au) / (bu - au); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } });
        const pts = [0, 0.25, 0.5, 0.75, 1].map(f => { const v = v0 + (v1 - v0) * f; return [ox + ux * u - uz * v, oz + uz * u + ux * v]; });
        const i = solidA.row(pts.map(([x, z]) => [x, top(x, z) + 0.06, z]), pts.map(([x, z]) => tone(P2C, x, z)), pts.map(([x, z]) => [x / UA, z / UA])); if (pi >= 0) solidA.link(pi, i, 0, 4); pi = i; } }
    // the building beside it: one low storey, plain plaster
    { const [x, z, L, W, a] = HUT, c = Math.cos(a), s = Math.sin(a), g = scen.get(x, z); let y = 1e9; for (const u of [-L / 2, L / 2]) for (const v of [-W / 2, W / 2]) y = Math.min(y, gH(x + c * u - s * v, z + s * u + c * v));
      box(g, x, y - 0.4, z, L, 3.1, W, a, [0.86, 0.84, 0.78], [0.86, 0.84, 0.78], true); A.gable(g, x, y + 2.7, z, L + 0.5, W + 0.6, 1.5, a, [0.45, 0.3, 0.25], [0.86, 0.84, 0.78]); ctx.CR.block(x, z, L + 1, W + 1, a); }
    const opt = { map: tex.sand, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 };
    const optA = { ...opt, map: tex.asphalt };
    for (const [rb, o] of [[fading, { ...opt, transparent: true, depthWrite: false }], [solidA, optA], [fadingA, { ...optA, transparent: true, depthWrite: false }]]) { if (rb.empty) continue;
      const m = new THREE.Mesh(rb.geometry(), new THREE.MeshLambertMaterial(o)); m.material.userData.wet = true;   // (darker in the rain, as the race road: Render's applyRoad)
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'poti'; ctx.root.add(m); }
    if (!lines.empty) { const m = new THREE.Mesh(lines.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.renderOrder = 1; m.name = 'crte'; ctx.root.add(m); }

    // the steps from P2's footway up to the next one: earth steps with wooden risers, the handrail on their left (OSM handrail:left)
    for (const W of WAYS) { if (W[0] !== 's') continue; const P = dense(W), wd = [0.46, 0.35, 0.25], h = WAYC.s[0] / 2;
      for (let k = 0; k + 1 < P.length; k++) { const [ax, az] = P[k], [bx, bz] = P[k + 1], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax), ux = (bx - ax) / L, uz = (bz - az) / L, ya = gH(ax, az), yb = gH(bx, bz);
        for (let q = 0; q < 3; q++) { const f = (q + 0.5) / 3, x = ax + (bx - ax) * f, z = az + (bz - az) * f, y = ya + (yb - ya) * f; box(scen.get(x, z), x, y - 0.3, z, L / 3, 0.42, h * 2, a, wd, WAYC.s[1]); }
        const R = ([x, z], e) => [x + uz * (h + 0.1), gH(x, z) + e, z - ux * (h + 0.1)], p = R(P[k], 0), q0 = R(P[k], 0.95), q1 = R(P[k + 1], 0.95), g = scen.get(ax, az), up = [0, 0.07, 0], ad = (v, w) => [v[0] + w[0], v[1] + w[1], v[2] + w[2]];
        box(g, p[0], p[1] - 0.2, p[2], 0.07, 1.2, 0.07, a, wd, null, true);
        for (const e of [3, -3]) g.quadO(q0, q1, ad(q1, up), ad(q0, up), wd, [q0[0] + uz * e, q0[1], q0[2] - ux * e]); } }

    // the survey marks: a low stone post, white at the top
    for (const [x, z] of SURVEY) { const g = scen.get(x, z), y = gH(x, z); box(g, x, y - 0.2, z, 0.2, 0.65, 0.2, 0.3, [0.62, 0.61, 0.58]); box(g, x, y + 0.45, z, 0.2, 0.12, 0.2, 0.3, [0.9, 0.9, 0.88]); }

    // the disused adit: a stone portal facing the road, its opening dark; no name on it
    { const [x, z] = ADIT, n = A.vrNear(x, z); if (n.i >= 0) { const fl = Math.hypot(T.px[n.i] - x, T.pz[n.i] - z) || 1, fx = (T.px[n.i] - x) / fl, fz = (T.pz[n.i] - z) / fl, ux = -fz, uz = fx, a = Math.atan2(uz, ux), g = scen.get(x, z), y = gH(x + fx, z + fz) - 0.2, st = [0.56, 0.54, 0.5], stT = [0.48, 0.47, 0.43];
      for (const s of [-1, 1]) box(g, x + ux * 1.05 * s, y, z + uz * 1.05 * s, 0.5, 2.4, 1.4, a, st, stT);
      box(g, x, y + 2.1, z, 2.6, 0.5, 1.4, a, st, stT); box(g, x + fx * 0.45, y, z + fz * 0.45, 1.6, 2.1, 0.1, a, [0.07, 0.065, 0.06]);
      // the bank it goes into: a low grassy mound behind the portal (the 5 m terrain grid has no such detail)
      const mx = x - fx * 2.2, mz = z - fz * 2.2, NA = 14, NR = 4, at = (q, k) => { const p = q / NA * 2 * Math.PI, c = Math.cos(p), v = Math.sin(p), e = k / NR, d = (c > 0 ? 2.8 : 6) * c * e, l = 5.5 * v * e, px = mx + fx * d + ux * l, pz = mz + fz * d + uz * l, b = gH(px, pz); return [px, k === NR ? b - 0.1 : b + 2.75 * (1 - e * e) * (1 - 0.25 * e), pz]; };
      const gc = ctx.gColAt(mx, mz).slice(0, 3).map(v => v * 0.62);   // (no grass texture on it: darker)
      for (let q = 0; q < NA; q++) for (let k = 0; k < NR; k++) g.quadO(at(q, k), at(q, k + 1), at(q + 1, k + 1), at(q + 1, k), gc, [mx, y - 60, mz]);
      ctx.CR.block(x - fx * 1.6, z - fz * 1.6, 5, 5, a); } }
  }

  // the unpaved end of the road (OSM way 159219553, surface=unpaved; 26. 12. 2026): two firm wheel tracks, loose stone between them and at the edges, and
  // where the asphalt ends gravel carried out onto it in tongues up to 7 m long instead of a straight joint. The surface under the car changes where it did.
  // How the wear lies is assumed (OSM has only the surface). One mesh over the road's own, the same picture at the same scale (4 m)
  function makadam(ctx, tex) {
    const A = World.api, T = A.T, G = new A.RB(true, true), s0 = T.startS + T.def.surf[0][0], C = [0.62, 0.7, 0.8], Y = 0.045;
    const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const row = (s, F, col) => { const i = Math.max(0, Math.min(T.N - 2, Math.floor(s / T.ds))), t = s / T.ds - i, L = (a) => a[i] + (a[i + 1] - a[i]) * t, w = T.wAt(i) + (T.wAt(i + 1) - T.wAt(i)) * t;
      return G.row(F.map(f => [L(T.px) + L(T.nx) * f * w, L(T.hy) + Y, L(T.pz) + L(T.nz) * f * w]), F.map(f => col(f * w, f)), F.map(f => [f * w / 4, s / 4])); };
    // the tongues: across it every 0.35 m or so, each with its own reach back over the asphalt, longest where the wheels run
    const NC = 26, FT = Array.from({ length: NC + 1 }, (_, j) => (j / NC * 2 - 1) * 0.985), reach = FT.map((f, j) => 0.5 + 3.6 * hash(j, 910) * hash(j, 911) + 3 * hash(j >> 1, 912) * Math.exp(-Math.pow((Math.abs(f) - 0.32) / 0.2, 2)));
    let prev = -1; for (let k = 0; k <= 15; k++) { const d = 7 * Math.pow(1 - k / 15, 1.4), r = row(s0 - d, FT, (o, f) => { const j = Math.round((f / 0.985 + 1) / 2 * NC), t = 0.88 + 0.2 * hash(j + k * 40, 913); return [C[0] * t, C[1] * t, C[2] * t, d < 0.01 ? 0.95 : 0.95 * sm(0, 0.8, reach[j] - d)]; });
      if (prev >= 0) G.link(prev, r, 0, NC); prev = r; }
    // the wheel tracks (1.5 m apart, the way wandering a little), paler loose stone between them and by the edges
    const FW = [-1, -0.82, -0.6, -0.46, -0.34, -0.22, -0.1, 0, 0.1, 0.22, 0.34, 0.46, 0.6, 0.82, 1].map(f => f * 0.985); prev = -1;
    for (let s = s0 + 0.2; s < T.len - 3; s += 2.5) { const wob = 0.35 * Math.sin(s / 17) + 0.2 * Math.sin(s / 7.3), in0 = sm(0, 6, s - s0) * sm(3, 12, T.len - s), k = Math.round(s);
      const r = row(s, FW, (o, f) => { const a = Math.abs(o - wob), tr = Math.exp(-Math.pow((a - 0.95) / 0.5, 2)), lo = Math.max(Math.exp(-Math.pow(a / 0.35, 2)) * 0.8, sm(1.9, 3.6, a)), n = 0.75 + 0.5 * hash(k, Math.round(f * 50) + 960), q = tr > lo ? 0.6 : 1.22;
        return [C[0] * q, C[1] * q, C[2] * q, in0 * Math.min(0.75, (tr > lo ? tr * 0.7 : lo * 0.5) * n)]; });
      if (prev >= 0) G.link(prev, r, 0, FW.length - 1); prev = r; }
    const m = new THREE.Mesh(G.geometry(), new THREE.MeshLambertMaterial({ map: tex.makadam, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 1; m.name = 'makadam'; ctx.root.add(m);
  }

  // the building at 3150 m: plastered walls on a stone base down to the slope's lowest corner, a tiled gable roof as the village's below the
  // castle; the windows in two rows, the door in the long wall towards the road (blank: no sign on it)
  function stavba(ctx) {
    const A = World.api, { box, gable } = A, T = A.T, gH = ctx.out.groundH, [x, z, L, W, a] = STAVBA, c = Math.cos(a), s = Math.sin(a), g = ctx.scen.get(x, z);
    const at = (u, v) => [x + c * u - s * v, z + s * u + c * v]; let lo = 1e9, hi = -1e9;
    for (let p = -4; p <= 4; p++) for (let q = -4; q <= 4; q++) { const y = gH(...at(p / 8 * L, q / 8 * W)); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const y0 = hi + 0.25, H = 5.6, wall = [0.91, 0.86, 0.74], st = [0.6, 0.58, 0.54], glass = [0.2, 0.23, 0.27], fr = [0.95, 0.94, 0.91];
    box(g, x, lo - 0.4, z, L + 0.06, y0 - lo + 0.4, W + 0.06, a, st, st, true);
    box(g, x, y0 - 0.4, z, L, H + 0.4, W, a, wall, wall, true);   // (sunk into the base and up into the roof: no sun through the joints)
    gable(g, x, y0 + H - 0.25, z, L + 0.2, W + 0.8, 4.2, a, [0.5, 0.27, 0.21], wall);
    // a pane on a wall: the wall's outward direction (du, dv), t along it, y from the floor, half its width, its height
    const pane = (du, dv, t, y, hw, h, e, col) => { const o = (du ? L : W) / 2 + e, P = (k, yy) => { const [px, pz] = at(du ? du * o : t + k * hw, dv ? dv * o : t + k * hw); return [px, y0 + yy, pz]; };
      g.quadO(P(-1, y), P(1, y), P(1, y + h), P(-1, y + h), col, [x, y0 + y + h / 2, z]); };
    const n = A.vrNear(x, z), door = n.i >= 0 && (T.px[n.i] - x) * -s + (T.pz[n.i] - z) * c < 0 ? -1 : 1;   // (the long wall nearer the road)
    for (const [du, dv, ts] of [[0, 1, [-5.6, -2.8, 0, 2.8, 5.6]], [0, -1, [-5.6, -2.8, 0, 2.8, 5.6]], [1, 0, [-3.6, 0, 3.6]], [-1, 0, [-3.6, 0, 3.6]]]) for (const t of ts) for (const y of [0.95, 3.75]) {
      if (dv === door && t === 0 && y < 1) { pane(du, dv, t, 0, 0.62, 2.25, 0.03, fr); pane(du, dv, t, 0, 0.5, 2.12, 0.05, [0.36, 0.25, 0.17]); const [px, pz] = at(0, dv * (W / 2 + 0.6)); box(g, px, lo - 0.4, pz, 1.8, y0 - lo + 0.4, 1.2, a, st, st, true); continue; }
      pane(du, dv, t, y, 0.62, 1.35, 0.03, fr); pane(du, dv, t, y + 0.1, 0.52, 1.15, 0.05, glass); }
    ctx.CR.block(x, z, L + 1, W + 1, a);
  }

  World.ext.krasnahorka = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 1717, snow: 'none',
    // the castle's limestone in the verges and on the unpaved roads (the texture is brown: the colours only turn it pale); no snow poles: the road is
    // closed from 1 November to 30 April and not ploughed (OSM access:conditional, snowplowing=no)
    // White edge lines and a white centre line (broken, double unbroken through the sharper bends) on the asphalt: the user's choice, 25. 12. 2026
    // (krasnahorka-crte-2512 = B); OSM has no markings here. None on the gravel at the end.
    road: { line: 'white', shoulder: [0.66, 0.74, 0.84], gravel: [0.62, 0.7, 0.8] }, poles: null,
    // the broadleaf wood after ESA WorldCover's tree cover, low growth in it; no crown over the road between the camera and the car (nearK).
    // Dense and tall (the cards, 23. 12. 2026): 2.7 times the trees, their height after the canopy heights in the data (Meta and World Resources Institute, Canopy Height Map v2, CC BY 4.0: medians 6–16 m, the tall ones 18–21 m)
    trees: { kinds: ['broad'], forest: 0.935, h: [8, 19], young: 0.12, nearK: 0.45, omit: (x, z) => { if (sites(x, z) > 0) return true; YOUNG.push([x, z, 0]); return false; } },   // (omit: none on the building sites, the others keep their places)
    // the ground: brown leaf litter of oak and hornbeam under the wood (on its steep faces too, not rock), dry limestone grassland on the open slopes, pale limestone
    ground: { grass: [0.45, 0.51, 0.28], forest: [0.345, 0.325, 0.215], shrub: [0.39, 0.41, 0.25], built: [0.5, 0.5, 0.46], rock: [0.66, 0.65, 0.6], dry: [0.6, 0.57, 0.39], woodSteep: 0.8 },
    skiers: 0, nets: false, snowbanks: false,
    animals: [],
    rails: false, fans: 0.3,
    pads: () => [{ x: -512, z: 324, r: 38, b: 24, h: 32.5 }, { x: -464, z: 336, r: 12, b: 16, h: 31.5 }, { x: -456, z: 305, r: 10, b: 14, h: 31 }]
      .map(p => ({ ...p, x: p.x + DX, z: p.z + DZ, h: p.h + DY })),
    excl: [[CX + DX, CZ + DZ, 60]],
    bldOmit: (x, z) => Math.hypot(x - DX - CX, z - DZ - CZ) < 58 || Math.hypot(x - HUT[0], z - HUT[1]) < 5,   // (the castle's own, the chapel below the gate and the building by P2: castle(), okolica() and poti() draw them)
    keepOut, pullCar, stoji,
    tileR2: 400,   // (the coarse terrain out to the village below the castle: its houses stand 225–370 m from the road)
    fine: MAIN.filter((_, k) => k % 10 === 0 || k === MAIN.length - 1).map(([x, z]) => [x, z, 15]),   // (the full 5 m terrain all along the main road, the user's choice of 23. 12. 2026: past 190 m from the race road the 10 m tiles stood up to 0.9 m off the ground it lies on, so its edge had to ride over them)
    extra: (ctx) => { drevje(ctx); castle(ctx); okolica(ctx); poti(ctx, tex); stavba(ctx); if (danExcl) danExcl.r = 0; if (stExcl) stExcl.r = 0; if (World.ext.krasnahorkaDan) World.ext.krasnahorkaDan(ctx); skale(ctx); podrast(ctx, tex); makadam(ctx, tex); },   // (the race day: js/world-krasnahorka-dan.js)
  });
})();
