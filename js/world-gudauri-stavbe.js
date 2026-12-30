/* =========================================================================
   WORLD — Gudauri, Gruzija: the village's buildings. All of them but the stalls are drawn here and taken out of the pass's generic list
   (js/world-prelaz.js, L.hotels): the big hotels on their own outlines (L, U and stepped plans), the rest on the map's rectangle, walls down to
   the ground in the house's own colour (no plinth: the user's decision of 24. 11.), the storeys below the floor on the downhill side with
   windows of their own (4. 12.), single framed windows, balconies on the long sides of the big ones, pitched roofs. Sources: outlines and storeys
   OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0); the colours of the roofs over 120 m² measured on Sentinel-2 (contains modified Copernicus
   Sentinel data 2024, 2025; the median of four clear scenes at 10 m); README.md »Zasluge«. Not on the map: the storeys of most houses (a bound by
   the footprint, docs/proge/gudauri.md »Stavbe«), the walls' materials (plaster, stone, timber, as the village's hotels describe themselves) and
   the roofs' shapes: generic, no names, letters or signs. One picture for walls, windows and roofs, one mesh per 220 m cell. Graphics only
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.gudauri;
  if (!LK) return;
  const { box, rng, vary, caGround, vrNear, vrDist } = API;
  let LOD, T, BIG = [], REST = []; API.sync.push(() => { ({ LOD, T } = API); BIG = []; REST = []; });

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

  // the roofs' measured colours, three signs a house in the order of def.bld (64 steps each; ... = under 120 m², not measurable at 10 m)
  const ROOF = "MRHNTJ...............ddcQUK.................................kWQ......ZYVUROTRM.........RTP...MSRSUPUXONSIPRM...YZRSSO......WZY......QSRRUN...RSLPQN...UTM...UQM...STSiie......kigTOL......WVQWYXQUNsrs.........PQKQUKWXO......RPK...UUQ...VXWXUQXXVbYWYXW......XUO...bbWXVS......aXUoSPYWS......SPPWUU...aOLTVWYXT...ZVUYXUdcYdWSUTRfcZaXUcZVfggqrq...VTPTTT...YWRbSOWYQRTLeeb............aYU.........QPORQPQPNTQPWUTYVVZUTYTP......ZROYTQ...............sss...PNM......QQJ............TRKUSR...QVP......TSR...ROJ......USM...VSN...XXWNOJ.........YWS...WZZ............QWT.........VRM...TPL..............................TUP......RUP...............QQJSUR...MOgSOMQTLQRO...TPM...dNK............bee......XYV...cee........................WTQ......PPNUTR......WSO...TSNTTPgROhQJUPM.........TUMRQL...UWVVTPaZZ...............TTPWWU......VURYZW......SUM...WRP...cTQ......lPITON...jbc...aVTbYR....................................XZZTXTTQLVXUUWTXaW...VXUWXTaNI......ZZZbWOkkfllh......", AL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-';
  const FL = 3, BAY = 3.2, SHED = [[0.42, 0.4, 0.38], [0.44, 0.3, 0.23], [0.34, 0.36, 0.36]], SMALL_A = 62, BIG_A = 400, NEAR = 105;
  const WALL = [[0.9, 0.87, 0.79], [0.92, 0.92, 0.89], [0.86, 0.77, 0.61], [0.82, 0.69, 0.57], [0.73, 0.73, 0.71], [0.6, 0.6, 0.6]], CANOPY = [0.84, 0.84, 0.82], FLAT = [0.46, 0.46, 0.46], POST = [0.6, 0.61, 0.62],
    GREY = [0.37, 0.38, 0.4], RED = [0.56, 0.27, 0.22], SLAB = [0.8, 0.79, 0.76];

  const area = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return a / 2; };
  // the storeys of a house the map gives none for: by its footprint, the choice between two the same every time (hashed from its place)
  const storeys = (A, x, z) => { const h = rng(Math.round(x * 10) * 7349 ^ Math.round(z * 10) * 9151)(); return A < SMALL_A ? 1 : A < 150 ? 2 : A <= BIG_A ? (h < 0.6 ? 2 : 3) : (h < 0.5 ? 3 : 4); };
  // the outline's edges in steps of ~2 m
  function edges(P, step, f) { for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / step)); for (let q = 0; q < n; q++) f(a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n); } }
  // the box along the outline's longest edge that holds it: its length, width, angle and centre
  function sides(P) { let a = 0, m = 0; P.forEach((p, k) => { const q = P[(k + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > m) { m = l; a = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    const c = Math.cos(a), s = Math.sin(a), U = P.map(([x, z]) => x * c + z * s), V = P.map(([x, z]) => z * c - x * s), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), u = (u0 + u1) / 2, v = (v0 + v1) / 2;
    return { L: u1 - u0, W: v1 - v0, a2: a, x: u * c - v * s, z: u * s + v * c }; }
  // the measured roof of the row of def.bld at (x, z) with this angle, or null
  function measured(x, z, ang) { let j = -1, m = 13; ((T.def && T.def.bld) || []).forEach((b, k) => { const d = Math.hypot(b[0] - x, b[1] - z); if (d < m && Math.abs(b[4] - ang) < 1e-6) { m = d; j = k; } });
    const t = j < 0 ? '...' : ROOF.substr(j * 3, 3); return t[0] === '.' || t.length < 3 ? null : [0, 1, 2].map((k) => AL.indexOf(t[k]) / 63); }

  /* ---- before the terrain: the houses drawn here taken out of the generic list ---- */
  const basePre = LK.pre;
  LK.pre = function (o) {
    const { exclPush, blds } = o, r = basePre ? basePre.call(this, blds ? Object.assign({}, o, { blds: blds.slice() }) : o) : undefined;   // (the roadside keeps the whole list: its ways end at the houses)
    BIG = []; REST = []; if (!T || !blds) return r;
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
      blds.splice(j, 1); BIG.push({ id, roof, P, A, plan: true, nF: lev || storeys(A, bx, bz), rf: measured(bx, bz, ang), ...sides(P) });
      edges(P, 6, (x, z) => exclPush(x, z, 5));
    }
    for (let j = blds.length - 1; j >= 0; j--) { const b = blds[j], lopa = b.kind === 1;   // (lopa: a shed of a few metres: boards, a door, a sheet roof; the shared builder gave it a market stall's bright tarpaulin)
      const A = b.L * b.W, c = Math.cos(b.ang), s = Math.sin(b.ang), w = b.L >= b.W, at = (u, v) => [b.x + c * u * b.L - s * v * b.W, b.z + s * u * b.L + c * v * b.W];
      REST.push({ lopa, P: [at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)], A, nF: lopa || A < SMALL_A ? 1 : b.h > 0 ? Math.min(8, Math.max(2, Math.round(b.h / 3))) : storeys(A, b.x, b.z), rf: lopa ? null : measured(b.x, b.z, b.ang),
        L: w ? b.L : b.W, W: w ? b.W : b.L, a2: w ? b.ang : b.ang + Math.PI / 2, x: b.x, z: b.z }); blds.splice(j, 1); }
    return r;
  };

  /* ---- the picture: eight rows, each a storey (3 m) of eight bays (3.2 m); a plastered wall's colour comes from the vertices ---- */
  const WIN = 0, BALC = 1, PLAIN = 2, WOOD = 3, BOARD = 4, STONE = 5, RUBBLE = 6, SHEET = 7;
  function facade(low) {
    const S = low ? 512 : 1024, H = S / 8, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(7719), mx = H / BAY, my = H / FL;
    const rgb = (q, a) => `rgba(${q.map((v) => Math.round(255 * Math.min(1, v))).join()},${a == null ? 1 : a})`, box2 = (x0, y0, w, h, q, a) => { x.fillStyle = rgb(q, a); x.fillRect(x0, y0, w, h); };
    const row = (r, f) => { x.save(); x.beginPath(); x.rect(0, r * H, S, H); x.clip(); x.translate(0, r * H); f(); x.restore(); };
    const grain = (n, a) => { for (let k = 0; k < n; k++) { const w = 1 + R() * 3; box2(R() * S, R() * H, w, w * (0.6 + R()), R() < 0.5 ? [0, 0, 0] : [1, 1, 1], a * R()); } };
    const plaster = () => { box2(0, 0, S, H, [0.96, 0.955, 0.94]); grain(low ? 500 : 1800, 0.09); for (let k = 0; k < 26; k++) box2(R() * S, 0, 1 + R() * 5, H * (0.3 + R() * 0.7), [0.3, 0.27, 0.22], 0.035); };
    const boards = () => { const w = 0.16 * mx; for (let k = 0; k * w < S; k++) { const t = 0.84 + R() * 0.3; box2(k * w, 0, w + 1, H, [0.55 * t, 0.39 * t, 0.26 * t]); box2(k * w, 0, Math.max(1, w * 0.14), H, [0.12, 0.08, 0.05], 0.6); } grain(low ? 200 : 700, 0.08); };
    const stones = () => { box2(0, 0, S, H, [0.42, 0.39, 0.35]); let y = 0; while (y < H) { const h = (0.2 + R() * 0.16) * my; let u = -R() * 20; while (u < S) { const w = (0.28 + R() * 0.55) * mx, t = 0.8 + R() * 0.36, q = R(); x.fillStyle = rgb((q < 0.45 ? [0.62, 0.57, 0.49] : q < 0.75 ? [0.54, 0.51, 0.46] : [0.66, 0.57, 0.45]).map((v) => v * t)); x.fillRect(u + 0.8, y + 0.8, w - 1.6, h - 1.6); box2(u + 0.8, y + 0.8, w - 1.6, 1, [1, 1, 1], 0.13); u += w; } y += h; } };
    // a window: cx, sill, width and height in metres in the bay b, n panes, its frame's colour
    const win = (b, cx, sill, w, h, n, fr) => { const x0 = b * H + (cx - w / 2) * mx, y1 = H - sill * my, W = w * mx, G = h * my, y0 = y1 - G, t = Math.max(1, 0.07 * mx);
      box2(x0 - t, y0 - t, W + 2 * t, G + 2 * t, fr); const g = x.createLinearGradient(0, y0, W * 0.3, y1), k = 0.75 + R() * 0.45; g.addColorStop(0, rgb([0.4 * k, 0.48 * k, 0.55 * k])); g.addColorStop(0.45, rgb([0.2 * k, 0.24 * k, 0.28 * k])); g.addColorStop(1, rgb([0.1, 0.115, 0.13])); x.fillStyle = g; x.fillRect(x0, y0, W, G);
      if (R() < 0.4) { const q = R() < 0.5 ? 0.24 : 0.4, a = 0.35 + R() * 0.35; box2(x0, y0, W * q, G, [0.86, 0.84, 0.78], a); box2(x0 + W * (1 - q), y0, W * q, G, [0.86, 0.84, 0.78], a); } else if (R() < 0.3) box2(x0, y0, W, G * (0.25 + R() * 0.3), [0.82, 0.8, 0.74], 0.75);
      for (let i = 1; i < n; i++) box2(x0 + W * i / n - t / 2, y0, t, G, fr); box2(x0, y0, W, Math.max(1, 0.1 * my), [0, 0, 0], 0.42); box2(x0, y0, Math.max(1, 0.06 * mx), G, [0, 0, 0], 0.28);
      if (sill > 0.3) { box2(x0 - 2 * t, y1, W + 4 * t, Math.max(1, 0.09 * my), fr.map((v) => v * 0.93)); box2(x0 - 2 * t, y1 + 0.09 * my, W + 4 * t, Math.max(1, 0.1 * my), [0, 0, 0], 0.22); } };
    const LT = [0.95, 0.95, 0.93], DK = [0.24, 0.17, 0.12], AN = [0.25, 0.26, 0.28];
    row(WIN, () => { plaster(); for (let b = 0; b < 8; b++) win(b, 1.6, 0.85, 1.5, 1.45, 2, LT); });
    row(BALC, () => { plaster(); for (let b = 0; b < 8; b++) win(b, 1.6, 0.06, 2.1, 2.2, 3, b % 2 ? LT : [0.9, 0.9, 0.88]); });
    row(PLAIN, plaster); row(BOARD, boards); row(RUBBLE, stones);
    row(WOOD, () => { boards(); for (let b = 0; b < 8; b++) win(b, 1.6, 0.9, 1.35, 1.35, 2, DK); });
    row(STONE, () => { stones(); for (let b = 0; b < 8; b++) if (b === 3) win(b, 1.6, 0.03, 1.5, 2.25, 2, DK); else win(b, 1.6, 0.9, 1.45, 1.4, 2, AN); });
    row(SHEET, () => { const w = 0.5 * mx; for (let k = 0; k * w < S; k++) { const t = 0.9 + R() * 0.12; box2(k * w, 0, w + 1, H, [t, t, t]); box2(k * w, 0, Math.max(1, 0.05 * mx), H, [0.1, 0.1, 0.1], 0.5); box2(k * w + Math.max(1, 0.05 * mx), 0, Math.max(1, 0.05 * mx), H, [1, 1, 1], 0.5); } grain(low ? 150 : 500, 0.06); });
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = low ? 2 : 8; t.e = 1.5 / S; return t;
  }

  /* ---- the buildings ---- */
  const baseX = LK.extra;
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; if (!T || !(BIG.length + REST.length)) return r; o.out.gudauriHouses = lay(o); return r; };

  function lay({ scen, CR, root, out }) {
    const st = { big: 0, canopy: 0, small: 0, balconies: 0, verts: 0, cells: 0 }, low = LOD.tier === 0, tex = facade(low), E = tex.e, cells = new Map(); if (out.ownTex) out.ownTex.push(tex);
    let m;
    // a quad a b c d: a-b its lower edge, d-c its upper one; n the way it faces; the picture's row and bays u0-u1
    const cross = (a, b, c) => [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
    const poly = (V, face, cols, uv) => { let q = cross(V[0], V[1], V[2]); const l = Math.hypot(q[0], q[1], q[2]) || 1, f = q[0] * face[0] + q[1] * face[1] + q[2] * face[2] < 0 ? -1 : 1, k = m.P.length / 3; q = q.map((v) => v * f / l);
      V.forEach((p, i) => { m.P.push(p[0], p[1], p[2]); m.N.push(q[0], q[1], q[2]); m.C.push(cols[i][0], cols[i][1], cols[i][2]); m.U.push(uv[i][0], uv[i][1]); }); for (let i = 1; i + 1 < V.length; i++) f > 0 ? m.I.push(k, k + i, k + i + 1) : m.I.push(k, k + i + 1, k + i); };
    const vOf = (row, t) => 1 - (row + 1) / 8 + E + t * (1 / 8 - 2 * E);
    const quad = (a, b, c, d, face, lo, hi, row, u0, u1, t0 = 0, t1 = 1) => poly([a, b, c, d], face, [lo, lo, hi, hi], [[u0 / 8, vOf(row, t0)], [u1 / 8, vOf(row, t0)], [u1 / 8, vOf(row, t1)], [u0 / 8, vOf(row, t1)]]);
    const mul = (q, f) => [q[0] * f, q[1] * f, q[2] * f];
    // a rectangle: a gabled metal roof with eaves; its gables carry the top storey's wall
    const gabled = (h, top, rf, row, wl) => { const { L, W } = h, c = Math.cos(h.a2), s = Math.sin(h.a2), p = (u, v, y) => [h.x + c * u - s * v, y, h.z + s * u + c * v], dir = (u, v, y) => [c * u - s * v, y, s * u + c * v];
      const rise = Math.min(W, 18) * 0.3, k = rise / (W / 2), eo = L > 14 ? 0.7 : 0.5, hl = L / 2 + 0.5, hw = W / 2 + eo, yE = top - eo * k, yR = top + rise, t = 0.24, fc = mul(rf, 0.5);
      for (const q of [-1, 1]) {
        quad(p(-hl, q * hw, yE + t), p(hl, q * hw, yE + t), p(hl, 0, yR + t), p(-hl, 0, yR + t), dir(0, q * k, 1), mul(rf, 0.92), rf, SHEET, 0, 2 * hl / BAY);
        quad(p(-hl, q * hw, yE), p(hl, q * hw, yE), p(hl, 0, yR), p(-hl, 0, yR), dir(0, -q * k, -1), fc, fc, PLAIN, 0.1, 0.2);
        quad(p(-hl, q * hw, yE), p(hl, q * hw, yE), p(hl, q * hw, yE + t), p(-hl, q * hw, yE + t), dir(0, q, 0), fc, fc, PLAIN, 0.1, 0.2);
        for (const e of [-1, 1]) quad(p(e * hl, q * hw, yE), p(e * hl, 0, yR), p(e * hl, 0, yR + t), p(e * hl, q * hw, yE + t), dir(e, 0, 0), fc, fc, PLAIN, 0.1, 0.2); }
      for (const e of [-1, 1]) poly([p(e * L / 2, -W / 2, top), p(e * L / 2, W / 2, top), p(e * L / 2, 0, yR)], dir(e, 0, 0), [mul(wl, 0.9), mul(wl, 0.9), mul(wl, 0.96)], [[0, vOf(row, 0)], [W / 25.6, vOf(row, 0)], [W / 51.2, vOf(row, 1)]]); };
    // any other plan: pitched on all sides up to a flat deck, the same metal
    const skirt = (P, top, rf, W) => { const n = P.length, fc = mul(rf, 0.5), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, at = (q, y) => [q[0], y, q[1]];
      const off = (d) => P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], l1 = len(a, p), l2 = len(p, b), n1 = [(p[1] - a[1]) / l1, (a[0] - p[0]) / l1], n2 = [(b[1] - p[1]) / l2, (p[0] - b[0]) / l2], q = Math.max(0.3, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] - d * (n1[0] + n2[0]) / q, p[1] - d * (n1[1] + n2[1]) / q]; });
      const ok = (Q) => Q.every((q, i) => { const j = (i + 1) % n; return (Q[j][0] - q[0]) * (P[j][0] - P[i][0]) + (Q[j][1] - q[1]) * (P[j][1] - P[i][1]) > 0; });
      let d = Math.min(4.2, W * 0.3), Q = off(d); for (let k = 0; k < 6 && !ok(Q); k++) { d *= 0.7; Q = off(d); } if (!ok(Q)) { d = 0; Q = P; }
      const O = off(-0.5), y0 = top - 0.05, y1 = y0 + (d + 0.5) * 0.58;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = len(P[i], P[j]), N = [(P[j][1] - P[i][1]) / l, 0, (P[i][0] - P[j][0]) / l];
        quad(at(O[i], y0), at(O[j], y0), at(Q[j], y1), at(Q[i], y1), [N[0], 1, N[2]], mul(rf, 0.92), rf, SHEET, 0, l / BAY);
        quad(at(O[i], y0 - 0.32), at(O[j], y0 - 0.32), at(O[j], y0), at(O[i], y0), N, fc, fc, PLAIN, 0.1, 0.2); }
      const F = mul(rf, 0.9); for (const t of THREE.ShapeUtils.triangulateShape(Q.map((q) => new THREE.Vector2(q[0], q[1])), [])) poly(t.map((i) => at(Q[i], y1)), [0, 1, 0], [F, F, F], t.map(() => [0.02, vOf(PLAIN, 0.5)])); };
    // a balcony between u0 and u1 of a wall at the floor's height y: the slab, the boarded front with its inner face, the two sides
    const balcony = (pt, N, u0, u1, y, col) => { const D = 1.25, side = [-N[2], 0, N[0]], back = [-N[0], 0, -N[2]], w = (u1 - u0) / BAY, lo = mul(col, 0.88);
      quad(pt(u0, y, 0), pt(u1, y, 0), pt(u1, y, D), pt(u0, y, D), [0, 1, 0], mul(SLAB, 0.7), mul(SLAB, 0.9), PLAIN, 0, w);
      quad(pt(u0, y - 0.18, 0), pt(u1, y - 0.18, 0), pt(u1, y - 0.18, D), pt(u0, y - 0.18, D), [0, -1, 0], mul(SLAB, 0.5), mul(SLAB, 0.5), PLAIN, 0, w);
      quad(pt(u0, y - 0.18, D), pt(u1, y - 0.18, D), pt(u1, y, D), pt(u0, y, D), N, SLAB, SLAB, PLAIN, 0, w, 0, 0.1);
      quad(pt(u0, y, D), pt(u1, y, D), pt(u1, y + 1, D), pt(u0, y + 1, D), N, lo, col, BOARD, 0, w, 0, 0.33);
      quad(pt(u0, y, D - 0.06), pt(u1, y, D - 0.06), pt(u1, y + 1, D - 0.06), pt(u0, y + 1, D - 0.06), back, mul(col, 0.6), mul(col, 0.8), BOARD, 0, w, 0, 0.33);
      for (const [u, q] of [[u0, -1], [u1, 1]]) quad(pt(u, y - 0.18, 0), pt(u, y - 0.18, D), pt(u, y + 1, D), pt(u, y + 1, 0), [side[0] * q, 0, side[2] * q], lo, col, BOARD, 0, D / BAY, 0, 0.36);
      st.balconies++; };
    const shed = (h) => { const R = rng(Math.round(h.x * 10) * 3571 ^ Math.round(h.z * 10) * 6833), c = Math.cos(h.a2), s = Math.sin(h.a2), key = Math.floor(h.x / 220) + ',' + Math.floor(h.z / 220), p = (u, v, y) => [h.x + c * u - s * v, y, h.z + s * u + c * v], dir = (u, v) => [c * u - s * v, 0, s * u + c * v];
      m = cells.get(key); if (!m) cells.set(key, m = { P: [], N: [], C: [], U: [], I: [], near: false }); m.near = m.near || vrDist(h.x, h.z) < (low ? 60 : NEAR); CR.block(h.x, h.z, h.L + 1, h.W + 1, h.a2);
      const g = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => caGround(h.x + c * u * h.L - s * v * h.W, h.z + s * u * h.L + c * v * h.W)), hi = Math.max(...g), lo = Math.min(...g), top = hi + 2.3, tm = vary([0.92, 0.86, 0.8], R, 0.14), rf = vary(SHED[Math.floor(R() * 3)], R, 0.08), t1 = Math.min(1, (top - lo + 0.3) / FL);
      const H = [h.L / 2, h.W / 2];   // (weathered boards down to the ground; the door in the long side that faces down the slope, a small window beside it)
      for (const q of [-1, 1]) { quad(p(-H[0], q * H[1], lo - 0.3), p(H[0], q * H[1], lo - 0.3), p(H[0], q * H[1], top), p(-H[0], q * H[1], top), dir(0, q), mul(tm, 0.72), mul(tm, 0.95), BOARD, 0, h.L / BAY, 0, t1); quad(p(q * H[0], -H[1], lo - 0.3), p(q * H[0], H[1], lo - 0.3), p(q * H[0], H[1], top), p(q * H[0], -H[1], top), dir(q, 0), mul(tm, 0.72), mul(tm, 0.95), BOARD, 0, h.W / BAY, 0, t1); }
      const q = g[0] + g[1] < g[2] + g[3] ? -1 : 1, y = (q < 0 ? Math.max(g[0], g[1]) : Math.max(g[2], g[3])) + 0.05, dk = mul(tm, 0.5), pn = (u0, u1, y0, y1, o, col, row) => quad(p(u0, q * (H[1] + o), y0), p(u1, q * (H[1] + o), y0), p(u1, q * (H[1] + o), y1), p(u0, q * (H[1] + o), y1), dir(0, q), mul(col, 0.9), col, row, 0, (u1 - u0) / BAY, 0, 0.8), d0 = -H[0] * 0.55, dH = Math.min(1.95, top - y - 0.12);
      pn(d0 - 0.09, d0 + 1.09, y, y + dH + 0.08, 0.02, mul(tm, 1.15), PLAIN); pn(d0, d0 + 1, y, y + dH, 0.05, dk, BOARD);
      if (d0 + 2.3 < H[0] - 0.2) { pn(d0 + 1.45, d0 + 2.25, y + 0.9, y + 1.6, 0.02, mul(tm, 1.15), PLAIN); pn(d0 + 1.52, d0 + 2.18, y + 0.97, y + 1.53, 0.05, [0.12, 0.14, 0.16], PLAIN); }
      gabled(h, top, rf, BOARD, mul(tm, 0.95)); };
    const house = (h) => { const R = rng(Math.round(h.x * 10) * 3571 ^ Math.round(h.z * 10) * 6833), P = area(h.P) < 0 ? h.P.slice().reverse() : h.P, n = P.length, gr = [], key = Math.floor(h.x / 220) + ',' + Math.floor(h.z / 220);
      const near = vrDist(h.x, h.z) < (low ? 60 : NEAR) + h.L / 2; m = cells.get(key); if (!m) cells.set(key, m = { P: [], N: [], C: [], U: [], I: [], near: false }); m.near = m.near || near; CR.block(h.x, h.z, h.L + 1, h.W + 1, h.a2);
      edges(P, 4, (x, z) => gr.push(caGround(x, z))); gr.sort((a, b) => a - b);
      // the floor: a house stands cut into the slope, its top storey clear of the ground uphill; downhill its storeys go on below the floor
      const y0 = Math.max(gr[gr.length >> 1] + 0.3, gr[gr.length - 1] + 3.4 - h.nF * FL), top = y0 + h.nF * FL, big = h.nF >= 3, q = R();
      const kind = big ? (q < 0.55 ? 0 : q < 0.78 ? 1 : q < 0.9 ? 2 : 3) : (q < 0.5 ? 0 : q < 0.65 ? 1 : q < 0.83 ? 2 : 3);   // 0 plaster, 1 plaster under a timber top storey, 2 stone, 3 timber
      const wl = vary(WALL[Math.floor(R() * WALL.length)], R, 0.05), tm = vary([1, 0.95, 0.9], R, 0.12), sn = vary([1, 0.98, 0.95], R, 0.08), u8 = Math.floor(R() * 8), pat = big && kind < 2 ? [0, 2, 3, 3][Math.floor(R() * 4)] : 0, rf = h.rf || vary(R() < 0.68 ? GREY : RED, R, 0.1);
      const set = (f) => kind === 3 || (kind === 1 && f === h.nF - 1) ? [WOOD, BOARD, tm] : kind === 2 ? [STONE, RUBBLE, sn] : [WIN, PLAIN, wl];
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.05) continue;
        const ux = dx / l, uz = dz / l, N = [uz, 0, -ux], ns = Math.max(1, Math.round(l / BAY)), du = l / ns, pt = (u, y, o) => [a[0] + ux * u + uz * o, y, a[1] + uz * u - ux * o], yg = [];
        for (let i = 0; i <= ns; i++) { const p = pt(i * du, 0, 0.3); yg.push(caGround(p[0], p[2])); }
        const foot = Math.min(...yg), bal = pat && l > 11 && l > h.L * 0.55;
        for (let f = Math.min(0, Math.floor((foot - 0.2 - y0) / FL)); f < h.nF; f++) { const y = y0 + f * FL, [rw, rb, col] = set(f), c0 = mul(col, y < foot + 1 ? 0.82 : 0.96), c1 = mul(col, f === h.nF - 1 ? 0.86 : 1);
          const at = (i) => { const g0 = Math.min(yg[i], yg[i + 1]), g1 = Math.max(yg[i], yg[i + 1]); return y + FL < g0 ? -1 : du < 1.9 || y + 0.85 < g1 + 0.3 ? rb : bal && f > 0 && rw === WIN && i % pat < pat - 1 ? BALC : rw; };
          for (let i = 0; i < ns;) { const r = at(i); let j = i + 1; while (j < ns && at(j) === r) j++;
            if (r >= 0) quad(pt(i * du, y, 0), pt(j * du, y, 0), pt(j * du, y + FL, 0), pt(i * du, y + FL, 0), N, c0, c1, r, u8 + i, u8 + j);
            if (r === BALC && near) balcony(pt, N, i * du + 0.25, j * du - 0.25, y + 0.05, mul(tm, 0.95)); i = j; } } }
      const [, rb, wc] = set(h.nF - 1); if (n === 4) gabled(h, top, rf, rb, wc); else skirt(P, top, rf, h.W); };
    for (const h of BIG) if (h.roof) { // the open canopy: a flat roof ~4.8 m over the ground, on posts at the ends and the middle of its long sides
      const g = scen.get(h.x, h.z), gr = []; edges(h.P, 4, (x, z) => gr.push(caGround(x, z))); gr.sort((a, b) => a - b); CR.block(h.x, h.z, h.L + 1, h.W + 1, h.a2);
      const c = Math.cos(h.a2), s = Math.sin(h.a2), y = Math.max(gr[gr.length >> 1] + 4.8, gr[gr.length - 1] + 4);
      box(g, h.x, y, h.z, h.L, 0.7, h.W, h.a2, CANOPY, FLAT);
      for (const u of [-0.36, 0.36]) for (const v of [-0.22, 0.22]) { const x = h.x + c * u * h.L - s * v * h.W, z = h.z + s * u * h.L + c * v * h.W, b = caGround(x, z); box(g, x, b - 0.3, z, 0.4, y - b + 0.3, 0.4, h.a2, POST); }
      st.canopy++; } else { house(h); st.big++; }
    for (const h of REST) { if (h.lopa) { shed(h); st.sheds = (st.sheds || 0) + 1; } else { house(h); st.small++; } }
    const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true });
    for (const c of cells.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(c.U, 2)); g.setIndex(c.I);
      const q = new THREE.Mesh(g, mat); q.name = 'gudauriStavbe'; q.receiveShadow = true; q.castShadow = c.near; q.matrixAutoUpdate = false; root.add(q); st.verts += c.P.length / 3; st.cells++; }
    return st;
  }
})();
