/* Biķernieki, Latvija: the buildings by the circuit in their true outlines (the big ones were plain boxes), the small ones that were missing,
   the back parts of the covered stands, the playground's rubber surface, the swamp in the woods, the clearing and the cuttings, the 330 kV line
   and the woods' height, all from OpenStreetMap and the canopy raster (tools/bikernieki/stavbe.py; the data block below). On top of
   js/world-bikernieki.js, by LK.extra. The walls' colours, the depth of a floor's joint and the towers' widths: none in OSM, assumed.
   Scenery only: outside the circuit's barriers. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.bikernieki;
  if (!LK || typeof LK.extra !== 'function') return;

  // ---- DATA (tools/bikernieki/stavbe.py)
  const BLD = [
    [0, 10.5, 10.5, 3, -37.1, -628.8, -37.6, -619, -67.9, -630.4, -74, -616, -48.1, -605.2, -40.6, -608.2, -39.1, -604.1, -32.9, -606.4, -40.6, -586.6, -38.3, -580.1, -42.6, -568.3, -49.1, -566.5, -58.3, -544.4, -66.7, -562.3, -99.4, -576.1, -93.6, -593.5, -95.5, -594.5, -98.7, -587, -103.5, -589.2, -98.2, -602, -93.4, -599.8, -94.3, -597.8, -92.2, -597, -87.7, -609.6, -91, -618.2, -88, -619.4, -89, -622.2, -77.2, -617.6, -71.2, -631.8, -72.9, -633.4, -69, -643.3, -70.4, -658, -64, -658.3, -57.3, -656.9, -49.7, -652.8, -43.1, -645.4, -39, -638.2],
    [0, 10, 10, 2, -5.6, -430.3, 2.6, -433.6, 1.6, -436.9, 14.6, -450.5, 18.6, -446.8, 20.2, -447.6, 15.6, -459.3, 32.7, -466.4, 19.8, -497.3, 3.6, -490.9, -4.4, -509, -18.8, -503.1, -17, -498.4, -31.2, -492.5],
    [0, 10, 10, 2, 30.6, -64.4, 28.6, -68.8, 55, -80.9, 51.9, -87.7, 29.5, -77.5, 21.1, -95.9, 25.9, -98.1, 21, -108.8, 14, -105.6, 12, -110.1, 7.1, -107.9, 11.7, -97.9, 6, -95.3, 7.8, -91.2, 13.4, -93.7, 23.1, -72.6],
    [0, 3.2, 3.2, 1, -10.7, 33.3, 1.6, 47.7, 7.1, 43.1, -3.6, 30.7, -7.4, 30.5],
    [0, 3.2, 3.2, 1, 17.8, 67, 20.2, 72.9, 17.4, 74, 15, 68.1],
    [0, 3.2, 3.2, 1, 93.4, 134.1, 101.7, 151.3, 96.4, 153.9, 88, 136.6],
    [1, 15, 10, 1, 15.6, -148.6, 29.3, -154.2, 41, -125.9, 27.2, -120.2],
    [1, 15, 10, 1, 1.8, -143.1, 12.8, -147.8, 24.8, -120.2, 13.8, -115.5],
    [0, 13, 13, 1, -21.9, -112.9, -59.3, -187.9, -56.9, -189.1, -19.5, -114.1],
    [0, 13, 13, 1, -61.3, -192.2, -59.6, -216.4, -56.3, -216.2, -57.9, -192],
    [0, 13, 13, 1, -56.3, -220.1, -38.4, -243.6, -36.3, -242.1, -54.2, -218.5],
  ];
  const BOXES = [1, 8];
  const OPEN = [0];
  const PLAY = [-62.2, -539.7, -73.3, -565.2, -66.7, -562.3, -58.3, -544.4, -52.8, -557.3, -49.5, -556.2, -35.7, -522.1, -52.5, -516.1];
  const SWAMP = [-421.1, -363.6, -441.4, -390.3, -447.2, -424.1, -449.2, -448.9, -425.1, -476.2, -392.4, -478.2, -357.8, -474.3, -338.9, -458.6, -309.5, -446.9, -291.3, -417.6, -269.7, -390.3, -267.8, -370.1, -302.4, -357.7, -378.1, -354.4, -405.5, -355.7];
  const CLEAR = [-151.1, -587.8, -159.7, -584.6, -160.9, -577.7, -128.7, -561.1, -117.4, -553, -96, -529.5, -62.4, -483.7, -38.5, -446.3, -25.6, -421.6, -8.4, -380.9, -3.1, -356.5, -1.9, -338.2, -3.4, -323.5, -8.1, -311.8, -20.9, -292.1, -46.7, -266.8, -46.9, -263.7, -40.9, -259.3, -9.1, -300.3, 0.3, -319, 4.5, -336.3, 4.1, -351.9, -3.9, -381.9, -19.4, -418.1, -45.2, -468, -78.3, -518.7, -98.1, -544.1, -109.8, -555.9, -147.3, -582.8];
  const GRAVEL = [-84.1, -194.5, -82.8, -197.1, -80.5, -196.2, -56.9, -145, -55.9, -139.1, -60.7, -143.5];
  const CUTS = [[-122.5, -436, -236.4, -377.2], [-155.4, -510.1, -186.7, -496.7, -247.7, -468.8, -279.7, -453.6, -297.1, -445.6], [-207, -549.4, -223.2, -540.8, -300.4, -498.4, -338.9, -476.2]];
  const POWER = [-993.9, -1270.1, 0, 0, -723.1, -1142.1, 0, 0, -440.8, -1009.5, 0, 0, -202.8, -900, 35.2, 1, -3.7, -619.7, 0, 0, 66, -519.2, 24.8, 1, 160.5, -253.4, 0, 0, 268.7, 52.2, 34.2, 1, 227.3, 275, 0, 0, 173.1, 556.1, 0, 0];
  const TREEH = { x0: -1270, z0: -1460, cell: 40, rows: [
    '................GIIFHH...........................',
    '.............CGGHHHHHHGEED.......................',
    '...........JJHEFHHGFGFHEDGG......................',
    '..........MMJLI@DIIFHHHGDFFDC....................',
    '.........HJIFHJKCHIFHHFGFGGEDC...................',
    '.........FFFFFIHHFCGHFFCEGGFEEBD.................',
    '.......=:AADDDHHHIEEEGHFGHIEEFDGH................',
    '......==8?BE;ACFFHGHHHHGGIIBDDEGGB...............',
    '......@C><DGF?7CDFFGGJJIGGHDDCDBBA...............',
    '......????BHFGFDB.=DHJKJGC?@=.6<9.9..............',
    '.....;>CC?>AFFCDDD@AGGGCCC...ECA>;7..............',
    '....DC:AA?=>ABDFFFAAC@BEE@...DCC=;<:.............',
    '....CFDAB=<BDBEFFF=@CFJFD><...CC...;.............',
    '...>CECA?>BBCBCCDDFGEFJIF=.......................',
    '...?BHHA?@BDCBCDBDGFFEHIG??.9....=...;...........',
    '..@@@GH>@BB@@@@DBBFECDEHHD<@.;.......:...........',
    '..@BB?>BBBB>AAA@@BCDDBDFEGF<.:..F..>?.=..........',
    '..@B@9CDBBA?BBCEFEDBDDDFFHJI@...F..?@.=>.........',
    '.@?>>A@BCBEACBB@EECBCCDEEDJJHI..>@.?@.<..........',
    '.C@<>==>=?DCDDEADC>CC@CEDDHHHH...;....<..........',
    '.C@=?;<9@ACBDDDDFFCBFDCCDFHEHH......;....>>......',
    '>A==><;9=?DB@A>ACAB@?CCAEEDC=..........:.><......',
    'EB@EGE?;<?BD@;BBDDADEEHGFFCAB..........:.;;......',
    'FDCGGE=CC@CCC;ABEGBAAFHFGGEFD............;>......',
    'FDCECB<BDB::@D@BBDD<@DDBDDEEE?........=<.........',
    'DEDFDB@DE@=<CDABBC@@DB@CEEEFHI...................',
    '.CDFBBBFD?=<@DDABB<>EDBDDCGGHIA?.;...............',
    '.GFDBBDCF@AA?DDBABC?BDCCCAGFHIC@.:7....<.........',
    '.HHHDCDDE@A@@FICDHE@DBCCBCCDDHG<.77..<;=;........',
    '..HDDEDFFA@DEFIEBEC@DB@=CDBCDCB...:...::.........',
    '..IHBDDCCD@DFGHIHCB?..<:>@ADC:....::.............',
    '...F@ADEEEGHIFFHGFC?...B@>?CA......8.............',
    '...DEFFDACEFHHHFDEEE...CB..........99.....:;.....',
    '....DHGE@@GIHHHGDDDHG..@?;........;:<..878;;.....',
    '.....HGDABGJIGHGHHHHF=.:=.;......;;7@@.....9;....',
    '.......=BEFFHHEFFGGGIGDCB.68........@>:.::..::...',
    '.........FEFGFCDFFDFGHEFE<..............=>..7....',
    '...........GFFHFHFDEFIHHFA...........:..8........',
    '............DGHFD@FHDCEIFD..>.......:9...........',
    '.............EFGFAFIHBBEFE..>.....?==<.;@........',
    '.............ECFFDEKJHGEFF<BHID@..=><<.9:99......',
    '.............FFACFFGHHIGDB<CGID@FF<.....999..9...',
    '.............CCEDEFBFJJGEDGGDDFHHGA......88......',
    '.............A>AEHJEHGHIJJIIFCAFDFB.66.@B?.......',
    '..............;?EHHFJJIKJJJIHFEFEEB.7..@.........',
    '..............BEDGGHJFIKKJKJHHGEECB..............',
    '..............CEBBFHIFIKKKIHHGGCDCB........>.....',
    '...............==CCDFHHHHKIIHEDB?><..@..:.><@....',
    '................DFCFJHIHHHIIEEDB....?>C?..;:;....',
    '................EEDCBCDJIHGBDDB>......DA...99....',
    '.................DEEHFHLHJHF?>>>>......:.........',
    '..................FCEECHIJKF@=<.......99.=<.D<<..',
    '...................CC?FFGHFDB.............9:C....',
    '....................><EFFHHE?<.............::....',
    '.....................=BEHFDCDE..>:;9:<...........',
    '.....................>CEFE>CED;BA=>9=............',
    '......................DB@<;BEE:BA@>?....8:=......',
    '.......................A?..<BB..69778.677........',
    '.............................=....7887.77........',
    '............................>=....7877...........',
    '............................=:...................',
    '.................................................',
    '.................................................',
  ] };
  // ---- END DATA
  // the ditches (OSM waterway=ditch, m from the start line's middle: w740734010 ~20 m right of the road at 1,561 m, w739406712 and w739406775 in
  // the woods on the left) and the bird feeder by the road at 1,486 m (n11405342797). Their width, what grows on them and the feeder's
  // look: none in OSM, assumed
  const DITCH = [[-360.2, -469.7, -414.6, -327.7], [-300.3, 393.3, -280.8, 308.1, -252.3, 271.7, -232.8, 250.7], [-135.7, -782.2, -135, -610.3]];
  const FEEDER = [1486, -1];
  LK.stavbeData = { DITCH, FEEDER, BLD, BOXES, PLAY, SWAMP, CLEAR, CUTS, POWER, TREEH };

  LK.outlined = BOXES;   // (js/world-bikernieki.js leaves these boxes of def.sk.bld out)
  LK.openRoofs = OPEN;   // (and draws no walls for these: open roofs, js/world-bikernieki-ograje.js)
  // the woods' height by place (m; 0: none in the raster): BK_WOODS.pick keeps its trees near it
  LK.treeH = (x, z) => { const r = TREEH.rows[Math.floor((z - TREEH.z0) / TREEH.cell)], c = r && r[Math.floor((x - TREEH.x0) / TREEH.cell)]; return c && c !== '.' ? c.charCodeAt(0) - 48 : 0; };

  // whether a circle touches one of the buildings here (js/world-bikernieki-dan.js sets nothing into them)
  LK.byBuilding = (x, z, r) => OUT.some(P => A.inPoly(P, x, z) || Math.abs(A.polyDist(P, x, z)) < r);

  const WALL = [0.7, 0.71, 0.72], JOINT = [0.55, 0.56, 0.58], PLINTH = [0.46, 0.46, 0.47], ROOF = [0.24, 0.25, 0.27], RENDER = [0.84, 0.83, 0.79], ROOF2 = [0.4, 0.41, 0.43];
  const STEEL = [0.55, 0.57, 0.57], STEEL2 = [0.48, 0.5, 0.5], GLASS = [0.6, 0.66, 0.62], WIRE = [0.34, 0.35, 0.36], RUBBER = [0.47, 0.42, 0.4], GRAVELC = [0.6, 0.57, 0.51], WET = [0.2, 0.22, 0.12];
  const xy = (F, k0) => { const P = []; for (let k = k0 || 0; k + 1 < F.length; k += 2) P.push([F[k], F[k + 1]]); return P; };
  const tris = (P) => THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []);

  const OUT = BLD.map(B => xy(B, 4));

  // an outline's area sign: the outward normal of its edges
  const sign = (P) => { let ar = 0; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; ar += a[0] * b[1] - b[0] * a[1]; } return ar > 0 ? 1 : -1; };

  // the openings in a building's walls: a row of windows on each floor (the floors: OSM building:levels), a door in the wall nearest the
  // road; a hall or the back of a stand (use 'hall'): only its gates. None of them is in OSM: their size and spacing are assumed. Flat
  // panes 6 cm off the wall, in the building's own chunk (no new draw); none on a wall over FAC_M m from the road, or shorter than a bay;
  // skip(a, b): walls to leave bare
  const FAC_M = 130, PANE = [0.2, 0.25, 0.3], FRAME = [0.9, 0.9, 0.88], DOOR = [0.36, 0.37, 0.39], GATE = [0.5, 0.52, 0.54];
  LK.facade = function (g, P, y, h, lv, use, skip) {
    const sg = sign(P), E = [], n = { windows: 0, doors: 0 };
    for (let k = 0; k < P.length; k++) {
      const a = P[k], b = P[(k + 1) % P.length], el = Math.hypot(b[0] - a[0], b[1] - a[1]), d = A.nrDist((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      if (el >= 2.4 && d <= FAC_M && !(skip && skip(a, b))) E.push({ a, el, d, tx: (b[0] - a[0]) / el, tz: (b[1] - a[1]) / el });
    }
    if (!E.length) return n;
    const pane = (e, m, w, y0, y1, col, off) => {
      const nx = sg * e.tz, nz = -sg * e.tx, at = (t, yy) => [e.a[0] + e.tx * t + nx * off, yy, e.a[1] + e.tz * t + nz * off], c = at(m, (y0 + y1) / 2);
      g.quadO(at(m - w / 2, y0), at(m + w / 2, y0), at(m + w / 2, y1), at(m - w / 2, y1), col, [c[0] - nx, c[1], c[2] - nz]);
    };
    const near = E.filter(e => e.el >= Math.min(6, Math.max(...E.map(q => q.el)))).sort((p, q) => p.d - q.d)[0];   // (the door's wall)
    if (use === 'hall') {
      for (const e of E) if (e.el > 8) { const c = Math.max(1, Math.floor(e.el / 14)); for (let k = 0; k < c; k++) { pane(e, e.el * (k + 0.5) / c, 3.6, y, y + 3.8, GATE, 0.07); n.doors++; } }
      return n;
    }
    const fh = h / lv, big = h > 6, bay = big ? 3.6 : 3.2, ww = big ? 2.1 : 1.2, sill = big ? 1.1 : 1.05, wh = big ? Math.min(1.7, fh * 0.45) : 1;
    for (const e of E) {
      const c = Math.floor((e.el - 0.8) / bay); if (c < 1) continue;
      const dk = e === near ? c >> 1 : -1;
      for (let f = 0; f < lv; f++) for (let k = 0; k < c; k++) {
        const m = e.el * (k + 0.5) / c, y0 = y + f * fh + sill, gr = f ? -1e9 : A.nrGround(e.a[0] + e.tx * m, e.a[1] + e.tz * m);
        if (!f && k === dk) { { const yd = Math.min(Math.max(y, gr), y + h - 2.8); pane(e, m, big ? 2 : 1, yd, yd + (big ? 2.5 : 2.1), DOOR, 0.07); } n.doors++; continue; }
        if (gr > y0 - 0.3) continue;   // (the ground rises to its sill: a slope)
        pane(e, m, ww + 0.24, y0 - 0.12, y0 + wh + 0.12, FRAME, 0.05); pane(e, m, ww, y0, y0 + wh, PANE, 0.08); n.windows++;
      }
    }
    return n;
  };

  function lay(o) {
    const { root, scen, matV, exclPush, CR } = o, { Chunks, nrGround, nrNear, nrDist, inPoly, polyDist, lerp, cone, rng } = A;
    const st = { buildings: 0, towers: 0, spans: 0, tufts: 0, windows: 0, doors: 0 };
    const keep = (x, z, r) => { exclPush(x, z, r); if (nrDist(x, z) < 60) CR.avoid(x, z, r); };
    const each = (P, step, f) => {   // the grid points inside an outline
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let z = z0 + step / 2; z < z1; z += step) for (let x = x0 + step / 2; x < x1; x += step) if (inPoly(P, x, z)) f(x, z);
    };
    // an outline's walls between two heights, outward
    const walls = (g, P, y0, y1, col, off) => {
      const sg = sign(P);
      for (let k = 0; k < P.length; k++) {
        const a = P[k], b = P[(k + 1) % P.length], el = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = sg * (b[1] - a[1]) / el, nz = -sg * (b[0] - a[0]) / el, ox = nx * off, oz = nz * off;
        g.quadO([a[0] + ox, y0, a[1] + oz], [b[0] + ox, y0, b[1] + oz], [b[0] + ox, y1, b[1] + oz], [a[0] + ox, y1, a[1] + oz], col, [(a[0] + b[0]) / 2 - nx, (y0 + y1) / 2, (a[1] + b[1]) / 2 - nz]);
      }
    };
    for (const B of BLD) {
      const [kind, h, hw, lv] = B, P = xy(B, 4), small = h < 6, wc = small ? RENDER : WALL;
      let x = 0, z = 0, y = 1e9; for (const p of P) { x += p[0] / P.length; z += p[1] / P.length; y = Math.min(y, nrGround(p[0], p[1])); }
      const g = scen.get(x, z);
      walls(g, P, y - 0.4, y + hw, wc, 0);
      if (!small) {   // the plinth, the floors' joints (OSM building:levels), the edge of the roof
        walls(g, P, y - 0.4, y + 0.6, PLINTH, 0.04);
        for (let k = 1; k < lv; k++) walls(g, P, y + hw * k / lv - 0.12, y + hw * k / lv + 0.12, JOINT, 0.04);
        walls(g, P, y + hw - 0.35, y + hw + 0.05, JOINT, 0.06);
      } else walls(g, P, y + hw - 0.2, y + hw + 0.05, ROOF2, 0.12);
      { const f = LK.facade(g, P, y, hw, lv, h > 12 ? 'hall' : ''); st.windows += f.windows; st.doors += f.doors; }   // (over 12 m: the two halls and the backs of the covered stands)
      if (kind === 1 && P.length === 4) {   // a barrel roof along the longer side
        const L = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), Q = L(P[0], P[1]) > L(P[1], P[2]) ? [P[0], P[1], P[2], P[3]] : [P[1], P[2], P[3], P[0]], n = 8, r = h - hw;   // (Q0-Q1 and Q3-Q2 the long eaves)
        const at = (a, b, t) => [lerp(a[0], b[0], t), y + hw + r * Math.sin(Math.PI * t), lerp(a[1], b[1], t)], low = [x, y, z];
        for (let k = 0; k < n; k++) { const t0 = (1 - Math.cos(Math.PI * k / n)) / 2, t1 = (1 - Math.cos(Math.PI * (k + 1) / n)) / 2, S = (t) => [t, Math.sin(Math.acos(1 - 2 * t))];
          const p = (a, b, t) => { const [u, s] = S(t); const q = at(a, b, u); q[1] = y + hw + r * s; return q; };
          g.quadO(p(Q[0], Q[3], t0), p(Q[1], Q[2], t0), p(Q[1], Q[2], t1), p(Q[0], Q[3], t1), [0.62, 0.64, 0.66], low);
          for (const [a, b] of [[Q[0], Q[3]], [Q[1], Q[2]]]) { const c = [(a[0] + b[0]) / 2, y + hw, (a[1] + b[1]) / 2]; g.triO(c, p(a, b, t0), p(a, b, t1), wc, low); } }
      } else for (const [a, b, c] of tris(P)) g.triUp([P[a][0], y + hw, P[a][1]], [P[b][0], y + hw, P[b][1]], [P[c][0], y + hw, P[c][1]], small ? [ROOF2, ROOF2, ROOF2] : [ROOF, ROOF, ROOF]);
      if (small) keep(x, z, Math.hypot(P[0][0] - x, P[0][1] - z) + 1.5);
      else { each(P, 6, (px, pz) => keep(px, pz, 5)); for (const p of P) keep(p[0], p[1], 3); }
      st.buildings++;
    }

    // the playground: its rubber surface laid on the ground (what stands on it: unknown), no trees on it
    const drape = (T3, col, up, step = 4, at = (x, z) => [x, nrGround(x, z), z]) => {   // triangles split until the ground under them is followed
      const V = (p) => { const v = at(p[0], p[1]); v[1] += up; return v; }, go = (a, b, c, d) => {
        const l = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(c[0] - a[0], c[1] - a[1]));
        if (l < step || d > 7) { scen.get(a[0], a[1]).triUp(V(a), V(b), V(c), [col, col, col]); return; }
        const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a);
        go(a, ab, ca, d + 1); go(ab, b, bc, d + 1); go(ca, bc, c, d + 1); go(ab, bc, ca, d + 1);
      };
      for (const [a, b, c] of T3) go(a, b, c, 0);
    };
    { const P = xy(PLAY); drape(tris(P).map(t => t.map(k => P[k])), RUBBER, 0.07); each(P, 6, (x, z) => keep(x, z, 5)); }
    // the gravel strip in the grass in front of the covered stands (its colour: assumed), on top of what is drawn there: the ground, the
    // mown bands (0.05 m over it) and up to 3.2 m past the barrier the verge (js/world-rbring.js rbVerge: its rows' heights above the road);
    // where the game's barrier stands farther out than its edge, only as far as 0.4 m behind the barrier
    { const P = xy(GRAVEL), T = A.T, onTop = (x, z) => {
        const i = T.nearestIdx(x, z), l = Math.hypot(x - T.px[i], z - T.pz[i]), o = Math.max(0.4, l - T.bl[i]), k = (T.bl[i] + o) / l;
        x = T.px[i] + (x - T.px[i]) * k; z = T.pz[i] + (z - T.pz[i]) * k; const g = nrGround(x, z);
        return [x, o > 3.6 ? g : Math.max(g, T.hy[i] - (o < 0.8 ? 0.1 : 0.16 + 0.24 * Math.min(1, (o - 0.8) / 2.4))), z]; };
      drape(tris(P).map(t => t.map(k => P[k])), GRAVELC, 0.1, 1.5, onTop); }

    // the clearing along the straight and the cuttings: no trees
    { const P = xy(CLEAR); each(P, 4, (x, z) => keep(x, z, 3)); }
    for (const C of CUTS) { const P = xy(C); for (let k = 0; k + 1 < P.length; k++) { const l = Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); for (let d = 0; d <= l; d += 3) keep(lerp(P[k][0], P[k + 1][0], d / l), lerp(P[k][1], P[k + 1][1], d / l), 2.5); } }

    // the swamp in the woods: tufts of sedge on wet ground, within 80 m of the road (farther the woods hide it)
    { const P = xy(SWAMP), R = rng(5749);
      each(P, 5, (x0, z0) => { const x = x0 + (R() - 0.5) * 4, z = z0 + (R() - 0.5) * 4, r = R(), h = 0.6 + R() * 0.6; if (r < 0.3 || nrDist(x, z) > 80 || !inPoly(P, x, z)) return;
        const y = nrGround(x, z), g = scen.get(x, z), a = R() * 6.28; for (let k = 0; k < 3; k++) { const sx = x + Math.cos(a + k * 2.1) * 0.5, sz = z + Math.sin(a + k * 2.1) * 0.5, sh = h * (0.8 + k * 0.15); if (!(World.podrast && World.podrast.sop(0, sx, y, sz, 0.45, sh, [0.36, 0.39, 0.2], a + k))) cone(g, sx, y - 0.1, sz, 0.45, sh, 4, WET, [0.5, 0.52, 0.28], a + k); } st.tufts++; }); }

    ditches(); feeder(); power();
    return st;

    // a ditch: its wet bottom, dark, between two banks of rank grass, laid on the ground (the ground itself is not dug), tufts along them;
    // only within 80 m of the road and behind the barrier
    function ditches() {
      const R = rng(5753), BANK = [0.42, 0.47, 0.22], BED = [0.27, 0.26, 0.17];
      for (const F of DITCH) { const P = xy(F);
        for (let k = 0; k + 1 < P.length; k++) {
          const [ax, az] = P[k], [bx, bz] = P[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 3), nx = -(bz - az) / l, nz = (bx - ax) / l;
          for (let q = 0; q < n; q++) {
            const end = (t) => Math.min(1, 0.15 + (k ? 9 : t * l / 4), 0.15 + (k + 2 < P.length ? 9 : (1 - t) * l / 4)), at = (t, u) => { u *= end(t); return [lerp(ax, bx, t) + nx * u, lerp(az, bz, t) + nz * u]; },   // (its ends run out)
              t0 = q / n, t1 = (q + 1) / n, m = at((t0 + t1) / 2, 0), e = nrNear(m[0], m[1]);
            if (nrDist(m[0], m[1]) > 80 || (e.i >= 0 && e.dd < 2)) continue;
            const y = (p, up) => [p[0], nrGround(p[0], p[1]) + up, p[1]], g = scen.get(m[0], m[1]);
            for (const [u0, u1, c, h0, h1] of [[-1.2, -0.4, BANK, 0.06, 0.12], [-0.4, 0.4, BED, 0.07, 0.07], [0.4, 1.2, BANK, 0.12, 0.06]])
              { const a = y(at(t0, u0), h0), b = y(at(t1, u0), h0), d = y(at(t0, u1), h1), f = y(at(t1, u1), h1); g.triUp(a, b, f, [c, c, c]); g.triUp(a, f, d, [c, c, c]); }
            for (const sd of [-1, 1, -1, 1]) { const p = at(t0 + R() * (t1 - t0), sd * (0.8 + R() * 0.5)), h = 0.45 + R() * 0.45; cone(g, p[0], nrGround(p[0], p[1]) - 0.1, p[1], 0.4, h, 4, [0.24, 0.32, 0.13], [0.5, 0.54, 0.28], R() * 6.28); st.tufts++; }
            keep(m[0], m[1], 2); st.ditch = (st.ditch || 0) + l / n;
          }
        } }
    }
    // the bird feeder: a post, a tray and a little pitched roof; behind the barrier, as near to its place as that allows
    function feeder() {
      const T = A.T, i = T.idx(T.startS + FEEDER[0]), sd = FEEDER[1], off = Math.max(10.6, (sd < 0 ? T.bl : T.br)[i] + 1.2), x = T.px[i] + T.nx[i] * sd * off, z = T.pz[i] + T.nz[i] * sd * off;
      const y = nrGround(x, z), g = scen.get(x, z), hd = T.hd[i], W = [0.46, 0.34, 0.22], c = Math.cos(hd), s = Math.sin(hd), at = (u, h, v) => [x + c * u - s * v, y + h, z + s * u + c * v];
      A.box(g, x, y - 0.3, z, 0.09, 1.8, 0.09, hd, W); A.box(g, x, y + 1.5, z, 0.5, 0.05, 0.4, hd, W);
      for (const u of [-0.2, 0.2]) A.box(g, ...at(u, 1.55, 0), 0.04, 0.3, 0.04, hd, W);
      for (const v of [-1, 1]) for (const col of [[0.3, 0.24, 0.18]]) g.quadO(at(-0.32, 2.05, 0), at(0.32, 2.05, 0), at(0.32, 1.8, v * 0.32), at(-0.32, 1.8, v * 0.32), col, at(0, 1.5, 0));
      LK.feeder = [x, z, off];
    }

    // the 330 kV line: the towers (a square lattice shaft, its arms across the line) and the wires between them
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

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.stavbe = mine; return st; };
})();
