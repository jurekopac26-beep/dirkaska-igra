/* =========================================================================
   WORLD — Gudauri, Gruzija: the village's buildings that the pass's own generic house (js/world-prelaz.js, L.hotels) cannot show: the big hotels on
   their own outlines (L, U and stepped plans; the generic one is a rectangle of at most 34 x 20 m), the petrol station's open canopy
   (building=roof), the smallest houses (under 62 m²) with one storey, and a bound on the storeys where the map gives none: at most 3, over
   400 m² at most 4 (docs/proge/gudauri.md, »Stavbe«). On top of js/world-gudauri-obcestje.js: its hooks LK.pre and LK.extra wrapped once more.
   Outlines and storeys from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0; README.md »Zasluge«); the walls' and roofs' colours and the
   roofs' shapes are not on the map: generic, no names, letters or signs. Graphics only, into the scenery's chunks (no draw call of its own)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.gudauri;
  if (!LK) return;
  const { box, gable, rng, vary, caGround, vrNear, vrDist } = API;
  let T; API.sync.push(() => { ({ T } = API); BIG = []; SMALL = []; });
  let BIG = [], SMALL = [];

  // [OSM way, 1 an open canopy, storeys (0: not on the map), its row in def.bld (x, z, angle), the outline x, z, ...], game metres
  const PLANS = [
    [484399795, 0, 9, 161.1, -73.2, -2.12, 140.7,-87.6,149.5,-72.6,143.2,-68.7,157.3,-46.2,177.9,-58.8,171.9,-69.4,183.2,-75.9,172.3,-94.7,161,-88.1,155.9,-97],
    [170396123, 0, 0, -48.9, -192.6, -2.97, -90.5,-241.4,-57.1,-207.7,-41.7,-208.2,-22.9,-229.4,-11.1,-217.9,-27.9,-200.9,-14,-186.5,-10.9,-189.7,-3.8,-181.3,-8.3,-176.2,-3.8,-171.6,-8.1,-167,-0.6,-158.7,-10,-151.3,-22.5,-149.4,-33,-160,-38.2,-159.3,-41.4,-162,-41.1,-165.5,-38.7,-168.2,-41.9,-174.9,-56.6,-175.1,-56.9,-173,-65.9,-172.9,-66,-177.8,-77.3,-178,-79,-172.5,-87.2,-177.9,-92.1,-184.8,-92.8,-193.4,-91.9,-202.4,-74.4,-194.9,-72.6,-197.2,-80.4,-206.1,-102.7,-229.1],
    [170364815, 0, 0, -52.4, -252.4, -0.79, -78.5,-252.2,-52.4,-278.6,-26,-252.7,-52.1,-226.3],
    [205384528, 0, 0, -291.8, -321.7, -1.72, -296.6,-308.6,-279.2,-311.1,-280.3,-318.3,-281.5,-318.2,-283.9,-335.1,-290.3,-334.2,-290,-332,-299.4,-330.6,-299.8,-332.8,-305.2,-332,-303.2,-318.3,-298.1,-319.1],
    [170364847, 0, 0, -224.2, -349.4, 1.14, -241.2,-365.9,-225.2,-373.2,-206.8,-333.1,-222.8,-325.8],
    [934868463, 1, 0, -302.4, -350.5, -0.2, -311.7,-353.9,-304.6,-355.4,-300.1,-356.3,-295.6,-357.2,-294.9,-357.4,-292.8,-347.2,-294.4,-346.8,-299.1,-345.9,-303.5,-345,-309.6,-343.7],
    [170364863, 0, 0, -215.9, -408.7, -0.64, -234.3,-402.7,-248.6,-421.6,-235.3,-434.6,-219.4,-416.4,-213.9,-413.5,-176.9,-426.8,-173.8,-411.4,-201.3,-401.8,-210.2,-398.8,-217.9,-398.1,-224.1,-374.3,-235.6,-377.3,-230.4,-397.8],
    [170364810, 0, 0, -304.1, -487.1, -1.97, -323.3,-501.3,-310.3,-506.8,-303.6,-491.1,-295.3,-494.6,-286,-472.8,-299.4,-467.2,-306.5,-484,-308.8,-483,-310.1,-485.9,-312.6,-484.8,-315.1,-490.7,-318.2,-489.4],
    [170364896, 0, 0, -388.4, -577.1, -0.31, -386,-590.8,-386.7,-593.9,-382.9,-595.3,-370.1,-592.2,-370.9,-565.6,-380,-566.5,-380.1,-561.9,-398.2,-560.3,-400.2,-567.7,-406.4,-566.4,-411.6,-582.6],
    [205359380, 0, 0, -427.7, -620.6, 0.87, -434.2,-637.6,-426.1,-630.8,-427.8,-628.9,-419.1,-621.6,-420.8,-619.6,-412.9,-613,-420.6,-603.9,-429,-611,-427.9,-612.4,-435.5,-618.8,-433.6,-621.1,-442.1,-628.2],
    [1529630044, 0, 0, -183.3, -700.6, -1.08, -203,-681.6,-192,-702.1,-193.5,-702.9,-180.2,-727.5,-163,-718.3,-187.2,-673.2],
    [170396315, 0, 0, -115.0, -612.4, 2.19, -106.9,-644.4,-92,-633.8,-112.5,-604.9,-102.6,-597.9,-113.7,-582.3,-138.5,-599.9],
    [554788958, 0, 0, -87.5, -561.8, 2.0, -78.7,-599.9,-63.8,-593.1,-95.9,-523.8,-110.8,-530.7],
    [1529630045, 0, 0, -55.9, -621.6, 0.4, -77.8,-641.5,-63.6,-635.5,-74.4,-610.3,-39.8,-595.5,-32.7,-612,-49.1,-619,-41.5,-636.8,-73.8,-650.6],
    [510199527, 0, 7, -64.3, -676.1, -2.73, -74.8,-698.2,-36.9,-679.6,-38.9,-657.9,-77.7,-678.8,-79.5,-686.8,-94.9,-697.5,-93.6,-705.7,-85.3,-702.8],
    [1389724930, 0, 0, -143.7, -768.5, 1.92, -145.7,-790.3,-159.1,-753.3,-141.3,-746.9,-127.9,-783.9],
    [1529630046, 0, 0, -97.1, -761.4, -1.23, -101.3,-732.1,-81.3,-789.3,-84.7,-790.4,-94.1,-787.3,-112.1,-735.3],
    [170364809, 0, 0, -275.4, -961.5, 0.9, -304.2,-983.1,-287.2,-970.7,-281,-966.5,-275.1,-950.1,-269.1,-942,-268.6,-942.2,-261.6,-932,-261.1,-932.4,-256.6,-923.8,-256.2,-923.9,-252.9,-917.8,-241.8,-923.4,-250,-938.9,-263.4,-956.2,-270.4,-974.9,-293.8,-991.8,-302.1,-1002.1,-312.4,-993.9],
    [1389724929, 0, 0, -318.1, -1249.8, 0.89, -333.7,-1252.5,-318.7,-1233.9,-302.2,-1247.3,-317.2,-1265.8],
    [1139000712, 0, 5, -30.7, -1242.0, 1.66, -21.1,-1259,-24.4,-1223.7,-39.8,-1225.1,-36.6,-1260.4],
    [170364808, 0, 4, 2.4, -1266.9, -2.11, -14,-1298.3,1.9,-1300.5,5.1,-1268.7,7.7,-1259.7,12.4,-1259.9,19.4,-1265.3,27.6,-1257.7,19.7,-1247.8,14.9,-1237.3,3.6,-1242,-8.1,-1254.2],
    [170360590, 0, 0, -385.7, -1642.7, 0.62, -388.4,-1659.1,-357,-1636.8,-370.4,-1618,-402.2,-1640.6,-399.4,-1644.5,-416.9,-1656.9,-409.2,-1667.7,-391.4,-1655],
    [1459139290, 0, 6, -307.7, -1720.6, 1.67, -326.9,-1700.8,-322.7,-1743.8,-288.1,-1740.5,-292.2,-1697.5],
    [1459139292, 0, 4, -359.3, -1740.4, -0.72, -361,-1724.9,-374.8,-1740.7,-357.2,-1756,-343.4,-1740.2],
    [1459139283, 0, 0, -760.3, -1936.8, -2.42, -768.1,-1955.7,-740.4,-1931.3,-752.2,-1918,-779.9,-1942.4],
  ];
  const FL = 3, SMALL_A = 62, BIG_A = 400;
  const WALL = [[0.88, 0.85, 0.77], [0.9, 0.9, 0.87], [0.85, 0.75, 0.58], [0.8, 0.64, 0.52], [0.7, 0.7, 0.68]], STONE = [0.56, 0.54, 0.5], GLASS = [0.15, 0.19, 0.23], SLAB = [0.74, 0.73, 0.7],
    FLAT = [0.46, 0.46, 0.46], CANOPY = [0.84, 0.84, 0.82], POST = [0.6, 0.61, 0.62];

  const area = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return a / 2; };
  // the storeys of a house the map gives none for: by its footprint, the choice between two the same every time (hashed from its place)
  const storeys = (A, x, z) => { const h = rng(Math.round(x * 10) * 7349 ^ Math.round(z * 10) * 9151)(); return A < SMALL_A ? 1 : A < 150 ? 2 : A <= BIG_A ? (h < 0.6 ? 2 : 3) : (h < 0.5 ? 3 : 4); };
  // the outline's edges in steps of ~2 m
  function edges(P, step, f) { for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / step)); for (let q = 0; q < n; q++) f(a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n); } }

  // the box along the outline's longest edge that holds it: its length, width, angle and centre
  function sides(P) { let a = 0, m = 0; P.forEach((p, k) => { const q = P[(k + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > m) { m = l; a = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    const c = Math.cos(a), s = Math.sin(a), U = P.map(([x, z]) => x * c + z * s), V = P.map(([x, z]) => z * c - x * s), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), u = (u0 + u1) / 2, v = (v0 + v1) / 2;
    return { L: u1 - u0, W: v1 - v0, a2: a, x: u * c - v * s, z: u * s + v * c }; }

  /* ---- before the terrain: the houses drawn here taken out of the generic list, the storeys of the rest set ---- */
  const basePre = LK.pre;
  LK.pre = function (o) {
    const { exclPush, blds } = o, r = basePre ? basePre.call(this, blds ? Object.assign({}, o, { blds: blds.slice() }) : o) : undefined;   // (the roadside keeps the whole list: its ways end at the houses)
    BIG = []; SMALL = []; if (!T || !blds) return r;
    for (const [id, roof, lev, bx, bz, ang, flat] of PLANS.map((q) => [...q.slice(0, 6), q.slice(6)])) {
      const j = blds.findIndex((b) => b.ang === ang && Math.hypot(b.x - bx, b.z - bz) < 13); if (j < 0) continue;
      let P = []; for (let k = 0; k < flat.length; k += 2) P.push([flat[k], flat[k + 1]]);
      // the game's wider road: an outline it would cut is moved back from it, as the generic houses are, up to 12 m; past that the generic house stays
      let ok = false;
      for (let k = 0; k < 7 && !ok; k++) { let hit = null; edges(P, 2, (x, z) => { const n = vrNear(x, z); if (n.i >= 0 && n.dd < 1.2 && (!hit || n.dd < hit.dd)) hit = { i: n.i, dd: n.dd }; });
        if (!hit) { ok = true; break; }
        const i = hit.i, sd = (bx - T.px[i]) * T.nx[i] + (bz - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1; P = P.map(([x, z]) => [x + T.nx[i] * sd * 2, z + T.nz[i] * sd * 2]); }
      if (!ok) continue;
      const A = Math.abs(area(P));
      blds.splice(j, 1); BIG.push({ id, roof, P, A, nF: lev || storeys(A, bx, bz), ...sides(P) });
      edges(P, 6, (x, z) => exclPush(x, z, 5));
    }
    for (let j = blds.length - 1; j >= 0; j--) { const b = blds[j]; if (b.kind === 1 || b.h > 0) continue; const A = b.L * b.W;
      if (A < SMALL_A) { SMALL.push(b); blds.splice(j, 1); } else b.h = storeys(A, b.x, b.z) * FL; }   // (the generic house draws round(h / 3) storeys)
    return r;
  };

  /* ---- the buildings ---- */
  const baseX = LK.extra;
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; if (!T || !(BIG.length + SMALL.length)) return r; o.out.gudauriHouses = lay(o); return r; };

  function lay({ scen, CR }) {
    const st = { big: 0, canopy: 0, small: 0, verts: 0 }; let v0 = 0; for (const g of scen.map.values()) v0 += g.P.length / 3;
    const roofs = LK.roofs;
    for (const h of BIG) { const g = scen.get(h.x, h.z), R = rng(Math.round(h.x * 10) * 3571 ^ Math.round(h.z * 10) * 6833), P = area(h.P) < 0 ? h.P.slice().reverse() : h.P, n = P.length;
      const gr = []; edges(P, 4, (x, z) => gr.push(caGround(x, z))); gr.sort((a, b) => a - b); const lo = gr[0], hi = gr[gr.length - 1], mid = gr[gr.length >> 1];
      CR.block(h.x, h.z, h.L + 1, h.W + 1, h.a2);
      if (h.roof) { // the open canopy: a flat roof ~4.8 m over the ground, on posts at the ends and the middle of its long sides
        const c = Math.cos(h.a2), s = Math.sin(h.a2), y = Math.max(mid + 4.8, hi + 4);
        box(g, h.x, y, h.z, h.L, 0.7, h.W, h.a2, CANOPY, FLAT);
        for (const u of [-0.36, 0.36]) for (const v of [-0.22, 0.22]) { const x = h.x + c * u * h.L - s * v * h.W, z = h.z + s * u * h.L + c * v * h.W, b = caGround(x, z); box(g, x, b - 0.3, z, 0.4, y - b + 0.3, 0.4, h.a2, POST); }
        st.canopy++; continue; }
      const wl = vary(WALL[Math.floor(R() * WALL.length)], R, 0.05), rf = vary(roofs[Math.floor(R() * roofs.length)], R, 0.08);
      // the ground floor at the outline's middle height: uphill it is dug in, downhill the storeys go on below it, with windows of their own
      const y0 = mid + 0.3, top = Math.max(y0 + h.nF * FL, hi + FL + 0.4), near = vrDist(h.x, h.z) < 150;
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.05) continue;
        const ux = dx / l, uz = dz / l, ox = uz, oz = -ux, ins = [(a[0] + b[0]) / 2 - ox * 3, top - 1, (a[1] + b[1]) / 2 - oz * 3];
        const pt = (u, y, out) => [a[0] + ux * u + ox * out, y, a[1] + uz * u + oz * out], q = (u0, u1, y1, y2, out, col) => g.quadO(pt(u0, y1, out), pt(u1, y1, out), pt(u1, y2, out), pt(u0, y2, out), col, ins);
        const ns = Math.max(1, Math.round(l / 8)), yb = []; for (let i = 0; i <= ns; i++) yb.push(caGround(a[0] + dx * i / ns, a[1] + dz * i / ns));
        for (let i = 0; i < ns; i++) { const u0 = l * i / ns, u1 = l * (i + 1) / ns, gl = Math.min(yb[i], yb[i + 1]), gh = Math.max(yb[i], yb[i + 1]);
          q(u0, u1, gl - 0.6, top, 0, wl); q(u0, u1, gl - 0.6, Math.min(gh + 0.5, top), 0.06, STONE);
          if (u1 - u0 < 2.2) continue;
          const nw = near ? Math.max(1, Math.round((u1 - u0) / 3.2)) : 1, wd = near ? 1.7 : (u1 - u0) - 0.8;
          for (let f = Math.floor((gl - y0) / FL); y0 + (f + 1) * FL <= top + 0.01; f++) { const wy = y0 + f * FL + 0.9; if (wy < gh + 0.6) continue;
            for (let w = 0; w < nw; w++) { const m = u0 + (u1 - u0) * (w + 0.5) / nw; q(m - wd / 2, m + wd / 2, wy, wy + 1.4, 0.05, GLASS); } } }
        q(0, l, top - 0.25, top + 0.55, 0.12, SLAB); }   // (the eaves' band)
      // a rectangle: the coloured metal's low gable over it; any other plan: a flat roof of the same metal inside the band (the shape is not on the map)
      if (n === 4) gable(g, h.x, top + 0.5, h.z, h.L + 0.8, h.W + 0.8, Math.min(h.W, 18) * 0.3, h.a2, rf, wl);
      else { const V = P.map((p) => new THREE.Vector2(p[0], p[1])); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(V, [])) g.triO([P[i][0], top + 0.4, P[i][1]], [P[j][0], top + 0.4, P[j][1]], [P[k][0], top + 0.4, P[k][1]], rf, [h.x, top - 50, h.z]); }
      st.big++; }

    // the smallest houses: one storey, a window or two in each long side, a low gable
    for (const b of SMALL) { const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), R = rng(Math.round(b.x * 10) * 3571 ^ Math.round(b.z * 10) * 6833); let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const y = caGround(b.x + c * u * b.L / 2 - s * v * b.W / 2, b.z + s * u * b.L / 2 + c * v * b.W / 2); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const wl = vary(WALL[Math.floor(R() * WALL.length)], R, 0.05), rf = vary(roofs[Math.floor(R() * roofs.length)], R, 0.08), y0 = lo + Math.min(hi - lo, 0.8) + 0.1, H = Math.max(2.7, hi - y0 + 2.2);
      box(g, b.x, lo - 0.4, b.z, b.L, y0 + H - lo + 0.4, b.W, b.ang, wl, null, true);
      for (const f of [-1, 1]) for (const u of b.L > 6 ? [-0.25, 0.25] : [0]) { const v = f * (b.W / 2 + 0.03); box(g, b.x + c * u * b.L - s * v, y0 + H - 1.75, b.z + s * u * b.L + c * v, 1.1, 1.1, 0.06, b.ang, GLASS, null, true); }
      gable(g, b.x, y0 + H, b.z, b.L + 0.6, b.W + 0.6, Math.min(b.W, 12) * 0.3, b.ang, rf, wl);
      CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); st.small++; }
    for (const g of scen.map.values()) st.verts += g.P.length / 3; st.verts -= v0;
    return st;
  }
})();
