/* Career Atlas, the map's world (docs/kariera-atlas.md, PR #1554; O-27-4): a made-up land (no real place) as the plan's picture
   docs/kariera-atlas/zemljevid.webp draws it. Everything is laid out in the plan's pixels (1920 × 1080) and put into the world through the
   map's own camera (CAM: 38° down), so the map's first view is the picture: the mountains at the back (the gravel hill road to the rally's hut,
   the serpentine to the open roads' top, the snowy hairpins on the right), the lake, the river through its gorge to the sea, the two
   highways with their roundabouts and the bridge, the railway, the circuit, the places' buildings, the forests in groups.
   No words in the world: the names are the capsules (js/kariera-atlas-zemljevid.js). window.AtlasSvet = { build(T3, scene), PLACES, at(id),
   CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE }; 8 draw calls, under ~58 thousand vertices. x across, z towards the camera, y up */
(function () {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function hash(i, j) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { let s = 0, a = .5, f = 1; for (let k = 0; k < 4; k++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s / .9375; }
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---- the camera of the plan: the plan's pixel (u, v) ↔ the world ---- */
  const CAM = { pitch: 38, dist: 200, fov: 38, w: 1920, h: 1080 };
  const PI = Math.PI, th = CAM.pitch * PI / 180, SN = Math.sin(th), CS = Math.cos(th), CY = CAM.dist * SN, CZ = CAM.dist * CS, TY = Math.tan(CAM.fov / 2 * PI / 180), AS = CAM.w / CAM.h;
  function dirOf(u, v) { const X = (u / 960 - 1) * TY * AS, Y = (1 - v / 540) * TY; return [X, Y * CS - SN, -Y * SN - CS]; }
  function flat(u, v) { const d = dirOf(u, v), t = -CY / d[1]; return [t * d[0], CZ + t * d[2]]; }   // (the ground plane y = 0)
  function proj(x, z) { const ry = -CY, rz = z - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [(x / (cz * TY * AS) + 1) * 960, (1 - cy / (cz * TY)) * 540]; }

  /* ---- the land, in the plan's pixels of its footprint (the ground plane) ---- */
  const RIVER = [[1060, -200], [1050, 120], [1030, 240], [985, 330], [962, 430], [950, 500], [935, 560], [905, 620], [915, 680], [985, 740], [1080, 790], [1190, 835], [1260, 890], [1310, 960], [1340, 1060]];
  const SEA = [[2600, 515], [1680, 548], [1610, 600], [1640, 660], [1790, 712], [1890, 780], [1830, 850], [1650, 905], [1450, 962], [1350, 1030], [1320, 1500], [2600, 1500]];
  const LAKE = { u: 425, v: 455, ru: 150, rv: 32 };
  const PEAKS = [[1250, 360, 230, 120, 30], [1760, 330, 200, 100, 24], [230, 330, 260, 110, 16], [640, 300, 170, 80, 12], [1500, 300, 120, 80, 14], [880, 300, 120, 80, 10]];
  function segD(px, py, L) {
    let best = 1e9;
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], ex = b[0] - a[0], ey = b[1] - a[1], ll = ex * ex + ey * ey || 1, t = clamp(((px - a[0]) * ex + (py - a[1]) * ey) / ll, 0, 1);
      best = Math.min(best, Math.hypot(px - a[0] - ex * t, py - a[1] - ey * t));
    }
    return best;
  }
  function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
  const seaD = (u, v) => { const d = segD(u, v, SEA.concat([SEA[0]])); return inPoly(u, v, SEA) ? d : -d; };   // (> 0: in the sea)
  const MTN = (v) => step(470, 235, v);
  function landH(u, v) {   // (the height at a footprint pixel and what it is: m mountain, r river, s sea, l lake)
    const m = MTN(v), back = step(250, 40, v), n = fbm(u * .006, v * .011), r = fbm(u * .0045 + 3, v * .008 - 1);
    let h = .8 + (n - .5) * 2.4 + 6 * Math.exp(-(((u - 610) / 120) ** 2 + ((v - 690) / 60) ** 2));   // (the low hill with the tunnel)
    h += m * (10 + 26 * r) + back * (30 + 45 * fbm(u * .004 - 7, v * .004)) + step(0, -380, v) * 60;
    for (const [pu, pv, ru, rv, a] of PEAKS) h += a * Math.exp(-(((u - pu) / ru) ** 2 + ((v - pv) / rv) ** 2));
    const dr = segD(u, v, RIVER), gw = 13 + 70 * m;
    const rv0 = 1 - step(9, 15, dr);
    h = lerp(-1.4, h, step(9, gw, dr));
    const e = Math.hypot((u - LAKE.u) / LAKE.ru, (v - LAKE.v) / LAKE.rv), lk = 1 - step(.92, 1.08, e); h = lerp(h, -1.4, lk);
    const s = seaD(u, v); h = lerp(h, -3, step(-14, 20, s));
    return { h, m, r: rv0, s, lk, n };
  }
  const H = (x, z) => { const p = proj(x, z); return landH(p[0], p[1]).h; };
  // the world point a plan pixel shows: the ray from the camera to the land (the mountains' sides too)
  function toWorld(u, v) {
    const d = dirOf(u, v); let t0 = 0, f = flat(u, v), tf = -CY / d[1];
    for (let t = 2; t < tf + 2; t += 2) { const x = d[0] * t, y = CY + d[1] * t, z = CZ + d[2] * t; if (y <= H(x, z)) { let a = t0, b = t; for (let k = 0; k < 8; k++) { const c = (a + b) / 2, yc = CY + d[1] * c; if (yc <= H(d[0] * c, CZ + d[2] * c)) b = c; else a = c; } t0 = b; break; } t0 = t; }
    if (t0 >= tf) return [f[0], Math.max(-.6, H(f[0], f[1])), f[1]];
    return [d[0] * t0, CY + d[1] * t0, CZ + d[2] * t0];
  }

  /* ---- the places: where the plan's pins stand (u, v) and what is built there ---- */
  const PLACES = [
    { id: 'rally', u: 655, v: 160, k: 'koca' }, { id: 'openroads', u: 1225, v: 188, k: 'vrh' }, { id: 'snow', u: 1790, v: 175, k: 'koca' },
    { id: 'trophies', u: 474, v: 340, k: 'hisa' }, { id: 'atlascup', u: 817, v: 384, k: 'stadion' }, { id: 'elite', u: 329, v: 435, k: 'stolp' },
    { id: 'guestcars', u: 709, v: 497, k: 'hala' }, { id: 'train', u: 766, v: 584, k: 'postaja' }, { id: 'circuit', u: 1278, v: 520, k: 'tribuna' },
    { id: 'raceweek', u: 1402, v: 640, k: 'kupola' }, { id: 'national', u: 1212, v: 660, k: 'arena' }, { id: 'street', u: 1350, v: 767, k: 'mesto' },
    { id: 'airfield', u: 1612, v: 755, k: 'letalisce' }, { id: 'school', u: 280, v: 657, k: 'sola' }, { id: 'garage', u: 441, v: 763, k: 'garaza' },
    { id: 'police', u: 882, v: 740, k: 'policija' }, { id: 'club', u: 953, v: 877, k: 'klub' }, { id: 'dealer', u: 719, v: 893, k: 'salon' }, { id: 'truck', u: 196, v: 868, k: 'skladisce' },
  ];
  const at = (id) => PLACES.find(p => p.id === id) || null;
  // the roads in the plan's pixels (what the picture shows; w: the half width in world units; c: hw highway, gramoz, sneg, krog the circuit)
  const ROADS = [
    { w: 1.5, c: 'hw', p: [[-500, 790], [0, 810], [170, 832], [330, 852], [520, 861], [720, 868], [900, 870], [1060, 862], [1200, 842], [1300, 815], [1385, 768], [1440, 738], [1540, 700], [1660, 650], [2400, 560]] },
    { w: 1.5, c: 'hw', p: [[-500, 500], [0, 498], [200, 495], [580, 496], [800, 498], [950, 500], [1150, 506], [1400, 517], [1920, 526], [2500, 530]] },
    { w: 1, p: [[575, 497], [592, 600], [630, 700], [650, 742]] }, { w: 1, p: [[662, 770], [700, 830], [722, 866]] },
    { w: 1, p: [[330, 851], [295, 790], [262, 730], [282, 690]] }, { w: 1, p: [[196, 840], [200, 830]] }, { w: 1, p: [[441, 770], [448, 820], [452, 860]] },
    { w: 1, p: [[882, 760], [870, 820], [858, 869]] }, { w: 1, p: [[329, 455], [330, 497]] }, { w: 1, p: [[817, 400], [812, 470], [810, 497]] },
    { w: 1, p: [[709, 498], [712, 530]] }, { w: 1, p: [[1300, 815], [1262, 760], [1228, 708]] }, { w: 1, p: [[1385, 768], [1400, 700], [1402, 655]] },
    { w: 1, p: [[1060, 862], [1030, 800], [1010, 760]] },
    { w: .9, c: 'gramoz', p: [[700, 497], [690, 440], [705, 400], [610, 360], [700, 330], [540, 300], [640, 272], [560, 240], [690, 218], [655, 172]] },
    { w: .9, c: 'gramoz', p: [[474, 345], [520, 380], [600, 372]] },
    { w: .9, p: [[1300, 512], [1360, 498], [1430, 470], [1440, 440], [1300, 420], [1145, 402], [1150, 380], [1430, 368], [1420, 338], [1200, 330], [1160, 302], [1260, 282], [1420, 292], [1400, 252], [1250, 226], [1170, 202], [1225, 188]] },
    { w: .9, c: 'sneg', p: [[1620, 520], [1640, 420], [1680, 330], [1650, 262], [1830, 232], [1700, 212], [1840, 192], [1730, 178], [1790, 168]] },
  ];
  // the circuit round the national arena (a loop in the plan's pixels), the railway and its bridge
  const LOOP = [[1065, 600], [1090, 578], [1200, 566], [1380, 570], [1495, 578], [1525, 600], [1500, 624], [1400, 620], [1310, 612], [1262, 632], [1150, 642], [1085, 628]];
  const RAIL = [[-500, 606], [200, 606], [480, 602], [700, 592], [880, 566], [1000, 548], [1120, 536], [1400, 524], [2500, 540]];
  const KRIZISCE = 'krog';   // Matej 5. 12.: krožišče (the roads' joins with the highways: a small roundabout)
  // the forests in groups (the plan's pixels: centre, radius, trees)
  const WOODS = [[110, 470, 120, 60], [40, 560, 70, 18], [630, 345, 70, 12], [650, 650, 70, 30], [520, 610, 60, 12], [1130, 460, 70, 18], [1550, 430, 80, 20],
    [1760, 470, 140, 34], [1050, 800, 60, 14], [1530, 860, 50, 14], [1880, 620, 50, 8], [790, 620, 50, 10], [360, 960, 80, 10], [600, 1010, 80, 8], [1000, 990, 90, 10],
    [140, 640, 60, 10], [920, 420, 60, 10], [470, 520, 50, 8], [1090, 700, 50, 8], [1640, 820, 50, 8], [270, 545, 50, 8], [1460, 470, 60, 10]];

  function build(T3, scene, opt) {
    let verts = 0;
    const add = (mesh, n) => { scene.add(mesh); verts += mesh.geometry.attributes.position.count * (n == null ? 1 : n); return mesh; };
    const W3 = (u, v, lift) => { const p = toWorld(u, v); return new T3.Vector3(p[0], p[1] + (lift || 0), p[2]); };
    const smooth = (pts, st) => { const c = new T3.CatmullRomCurve3(pts, false, 'centripetal'); return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / (st || 1.6)))); };
    const lam = (o) => new T3.MeshLambertMaterial(o);

    /* the ground: a grid in the plan's pixels (beyond the picture's edges, for the drag), lifted to the land, its colours */
    const NU = 104, NV = 74, U0 = -560, U1 = 2480, V0 = -420, V1 = 1400, cols = NU + 1, nv = cols * (NV + 1);
    const pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), info = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, u = lerp(U0, U1, i / NU), v = lerp(V0, V1, (j / NV) ** 1.08), f = flat(u, v), L = landH(u, v);
      pos[k * 3] = f[0]; pos[k * 3 + 1] = L.h; pos[k * 3 + 2] = f[1]; info[k] = L; L.u = u; L.v = v;
    }
    const idx = [];
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.attributes.normal.array;
    for (let k = 0; k < nv; k++) {
      const L = info[k], y = L.h, s = 1 - nrm[k * 3 + 1], n = fbm(L.u * .02 + 3, L.v * .03 - 2), fo = fbm(L.u * .008 - 4, L.v * .012 + 9);
      let r = lerp(.3, .4, n), gg = lerp(.4, .48, n), b = lerp(.2, .25, n);   // (the olive grass)
      const mix = (c, a) => { r = lerp(r, c[0], a); gg = lerp(gg, c[1], a); b = lerp(b, c[2], a); };
      mix([.17, .25, .17], step(.42, .56, fo) * (1 - L.m) * .9);                       // (the darker meadows and woods of the plain)
      mix([.13, .2, .15], step(.2, .55, L.m) * step(.3, .45, fo + L.m * .15) * (1 - step(30, 42, y)));   // (the mountains' pine forests)
      mix([.5, .5, .48], Math.max(step(.3, .55, s) * L.m, step(26, 36, y) * .85));  // (the rock)
      mix([.86, .88, .91], step(32, 40, y + (n - .5) * 10) * (1 - step(.7, .9, s)));   // (the snow)
      mix([.3, .35, .4], step(60, -300, L.v) * .5);                               // (the far ranges in the haze)
      mix([.62, .6, .48], (1 - step(-14, -2, -Math.abs(L.s + 2))) * .5);           // (the shore)
      col[k * 3] = r; col[k * 3 + 1] = gg; col[k * 3 + 2] = b;
    }
    g.setAttribute('color', new T3.BufferAttribute(col, 3));
    add(new T3.Mesh(g, lam({ vertexColors: true })));

    /* the water: the sea, the lake, the river (one mesh, the deep sea darker) */
    const wp = [], wc = [], wi = [], wq = (a, b, c, d, ca, cb) => { const o = wp.length / 3; wp.push(...a, ...b, ...c, ...d); wc.push(...ca, ...ca, ...cb, ...cb); wi.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); };
    const SHAL = [.2, .42, .5], DEEP = [.07, .16, .25];
    for (let j = 0; j < 8; j++) {   // (the sea: strips from the shore out, by the plan's rows)
      const va = lerp(500, 1400, j / 8), vb = lerp(500, 1400, (j + 1) / 8), a0 = flat(1250, va), a1 = flat(2600, va), b0 = flat(1250, vb), b1 = flat(2600, vb);
      wq([a0[0], -.7, a0[1]], [a1[0], -.7, a1[1]], [b0[0], -.7, b0[1]], [b1[0], -.7, b1[1]], j < 2 ? SHAL : lerp3(SHAL, DEEP, j / 7), lerp3(SHAL, DEEP, (j + 1) / 7));
    }
    for (let a = 0; a < 28; a++) {   // (the lake)
      const o = wp.length / 3, c = flat(LAKE.u, LAKE.v), p0 = flat(LAKE.u + Math.cos(a / 14 * PI) * LAKE.ru * 1.04, LAKE.v + Math.sin(a / 14 * PI) * LAKE.rv * 1.04), p1 = flat(LAKE.u + Math.cos((a + 1) / 14 * PI) * LAKE.ru * 1.04, LAKE.v + Math.sin((a + 1) / 14 * PI) * LAKE.rv * 1.04);
      wp.push(c[0], -.5, c[1], p0[0], -.5, p0[1], p1[0], -.5, p1[1]); wc.push(...DEEP.map((x, i) => lerp(x, SHAL[i], .5)), ...SHAL, ...SHAL); wi.push(o, o + 1, o + 2);
    }
    const riv = smooth(RIVER.map(([u, v]) => { const f = flat(u, v); return new T3.Vector3(f[0], 0, f[1]); }), 2);
    ribbon(riv, 2.6, (i, s) => { const p = riv[i]; return [p.x + s.x, Math.max(-.6, H(p.x, p.z) + .05), p.z + s.z]; }, wp, wi, () => wc.push(...SHAL));
    const wg = new T3.BufferGeometry(); wg.setAttribute('position', new T3.Float32BufferAttribute(wp, 3)); wg.setAttribute('color', new T3.Float32BufferAttribute(wc, 3)); wg.setIndex(wi); wg.computeVertexNormals();
    add(new T3.Mesh(wg, lam({ vertexColors: true, side: T3.DoubleSide })));

    /* the roads, the circuit (red and white kerbs), the roundabouts, the railway (one mesh, vertex colours) */
    const rp = [], rc = [], ri = [], COL = { hw: [.29, .31, .34], gramoz: [.6, .54, .43], sneg: [.66, .68, .72], krog: [.24, .25, .28] };
    const lineW = (pp, lift) => smooth(pp.map(([u, v]) => W3(u, v, lift)), 1.4);
    const strip = (pts, w, c, lift, kerb) => {
      ribbon(pts, w, (i, s) => { const p = pts[i]; return [p.x + s.x, Math.max(p.y, H(p.x + s.x, p.z + s.z)) + lift, p.z + s.z]; }, rp, ri, (i) => rc.push(...(kerb && (i >> 1) % 2 ? [.85, .18, .18] : c)));
    };
    const all = [];
    for (const r of ROADS) { const pts = lineW(r.p, 0); all.push({ r, pts }); strip(pts, r.w, COL[r.c] || [.33, .34, .37], r.c === 'hw' ? .22 : .2); }
    for (const { r, pts } of all) if (r.c === 'hw') strip(pts, .12, [.86, .86, .82], .26);   // (the highways' middle line)
    const loop = smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2);
    strip(loop, 1.7, [.86, .86, .86], .2, true); strip(loop, 1.35, COL.krog, .24);
    if (KRIZISCE === 'krog') {   // (a ring where a road leaves a highway)
      const hws = all.filter(a => a.r.c === 'hw').map(a => a.pts);
      for (const { r, pts } of all) {
        if (r.c === 'hw') continue;
        for (const p of [pts[0], pts[pts.length - 1]]) {
          if (!hws.some(L => L.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 2.5))) continue;
          const ring = []; for (let a = 0; a <= 20; a++) ring.push(new T3.Vector3(p.x + Math.cos(a / 10 * PI) * 2.6, p.y, p.z + Math.sin(a / 10 * PI) * 2.6));
          strip(ring, .9, [.33, .34, .37], .24); strip(ring.map(q => q), .01, [.33, .34, .37], .24);
        }
      }
    }
    const rails = lineW(RAIL, 0);
    strip(rails, .55, [.42, .36, .3], .3);
    const rg = new T3.BufferGeometry(); rg.setAttribute('position', new T3.Float32BufferAttribute(rp, 3)); rg.setAttribute('color', new T3.Float32BufferAttribute(rc, 3)); rg.setIndex(ri); rg.computeVertexNormals();
    add(new T3.Mesh(rg, lam({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));

    /* the buildings of the places (boxes: walls; prisms: roofs; half spheres: the domes), the farmhouses, the bridge, the tunnel */
    const m4 = new T3.Matrix4(), q = new T3.Quaternion(), p3 = new T3.Vector3(), sc = new T3.Vector3(), cl = new T3.Color(), up = new T3.Vector3(0, 1, 0), rnd = rng(11);
    const boxes = [], tops = [], domes = [];
    const WH = [.92, .92, .9], GR = [.62, .64, .66], BL = [.3, .48, .78], NV2 = [.2, .26, .4], RD = [.62, .26, .2], PK = [.86, .32, .66], GL = [.6, .78, .92];
    // [dx, dz, w, h, d, colour, roof]: in world units from the place's pin; roof: a colour (a prism on top) or 0
    const B = {
      koca: [[0, 1.5, 3, 1.8, 2.4, WH, RD]], vrh: [],
      hisa: [[0, 1, 4, 2, 3, WH, RD]],
      stadion: [[0, 4, 14, 2.2, 10, WH, 0]], stolp: [[1.5, 4, 3.6, 13, 3.6, GL, 0], [1.5, 7, 9, 1.2, 4, WH, 0]],
      hala: [[-1, 3, 9, 2.4, 5, WH, 0], [5, 3, 4, 1.6, 4, BL, 0], [-2, 7, 10, .15, 4, GR, 0]],
      postaja: [[-4, 1.5, 10, 2.2, 3, WH, NV2], [4, 2, 12, 1.3, 1.6, BL, 0]],
      tribuna: [[-12, 3, 9, 2.4, 3, BL, 0], [0, 3.2, 12, 3, 3, WH, 0], [12, 3, 9, 2.4, 3, BL, 0]],
      kupola: [[6, 2, 7, 3, 4, PK, 0], [11, 1, 2, 6, 2, WH, 0], [9, 6, 10, .15, 4, GR, 0]],
      arena: [[-1, 4, 11, 3.2, 6, [.86, .84, .95], 0]],
      mesto: [[-5, -1, 4, 5, 4, WH, NV2], [0, -2, 4, 3.5, 4, [.9, .82, .7], RD], [5, -1, 4, 6, 4, WH, NV2], [9, 2, 4, 3, 4, [.86, .86, .8], RD], [-9, 2, 4, 3, 4, WH, RD]],
      letalisce: [[-6, 5, 3, 7, 3, WH, 0], [-12, 4, 7, 2.6, 5, GR, BL]],
      sola: [[2, 3, 10, 2.6, 5, WH, BL], [-8, 6, 9, .1, 7, [.4, .42, .44], 0]],
      garaza: [[0, 3, 8, 2.4, 5, [.9, .86, .78], NV2], [-6, 4, 4, 2, 4, WH, RD]],
      policija: [[-1, 4, 10, 3.2, 6, [.86, .9, .96], 0], [-1, 4, 10.4, .6, 6.4, BL, 0], [6, 8, 5, .1, 5, GR, 0]],
      klub: [[0, 3, 9, 2.6, 6, WH, 0], [-7, 3, 5, 2, 5, GR, 0]],
      salon: [[0, 4, 16, 2.4, 8, WH, 0], [0, 4, 16.4, .4, 8.4, [.2, .55, .5], 0], [0, 11, 16, .1, 6, GR, 0]],
      skladisce: [[-2, 3, 20, 3.6, 7, [.82, .84, .86], GR], [11, 4, 5, 2.4, 5, WH, BL], [-2, 9, 22, .1, 5, GR, 0]],
    };
    for (const pl of PLACES) {
      const w = toWorld(pl.u, pl.v); pl.x = w[0]; pl.z = w[2]; pl.y = w[1];
      for (const [dx, dz, bw, bh, bd, c, rf] of (window.AtlasElementi && AtlasElementi.IDS.includes(pl.id) ? [] : B[pl.k]) || []) {   // (the 12 places: their dioramas, below)
        const x = pl.x + dx, z = pl.z + dz, y = H(x, z);
        boxes.push([x, y, z, bw, bh, bd, c]); if (rf) tops.push([x, y + bh, z, bw, bd, rf]);
      }
      pl.top = { x: pl.x, y: pl.y, z: pl.z };
    }
    /* the 12 places as their pictures (js/kariera-atlas-elementi.js: one mesh) */
    let dio = null;
    if (window.AtlasElementi) { dio = AtlasElementi.build(T3, PLACES, H, opt); add(dio.mesh); for (const id in dio.top) at(id).top = dio.top[id]; }
    const onDio = (u, v) => { if (!dio) return false; const w = toWorld(u, v); for (const id in dio.info) { const i = dio.info[id]; if (Math.abs(w[0] - i.x) < i.w / 2 + 2.5 && Math.abs(w[2] - i.z) < i.d / 2 + 2.5) return true; } return false; };
    { const p = W3(1230, 765); domes.push([p.x, p.y, p.z, 2.6, .25, [.3, .6, .9]]); }   // (the fountain of the street race's square)
    { const a = W3(1495, 812), b = W3(1770, 722), cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z), ang = Math.atan2(-(b.z - a.z), b.x - a.x);   // (the runway)
      boxes.push([cx, Math.max(a.y, b.y) - .1, cz, L, .3, 3.4, [.36, .37, .4], ang]); boxes.push([cx, Math.max(a.y, b.y) + .05, cz, L * .8, .3, .25, [.92, .92, .9], ang]); }
    { const p = W3(950, 500); boxes.push([p.x, .2, p.z, 3.2, .9, 5, [.6, .6, .62]]); const r = W3(932, 556); boxes.push([r.x, .3, r.z, 2.4, 1.6, 6, [.3, .32, .36]]); }   // (the bridges)
    { const p = W3(652, 744); boxes.push([p.x, p.y - .5, p.z, 3.6, 3, 1.2, [.7, .7, .68]]); }   // (the tunnel's portal)
    for (let t = 0, n = 0; n < 32 && t < 1500; t++) {   // (the farmhouses)
      const u = lerp(0, 1900, rnd()), v = lerp(380, 1060, rnd()), L = landH(u, v);
      if (L.s > -20 || L.m > .3 || L.lk > 0 || segD(u, v, RIVER) < 30 || onDio(u, v) || PLACES.some(p => Math.hypot(p.u - u, (p.v - v) * 1.6) < 110)) continue;
      const w = toWorld(u, v); boxes.push([w[0], w[1], w[2], 2.6, 1.6, 2, WH, rnd() * 3]); tops.push([w[0], w[1] + 1.6, w[2], 2.6, 2, rnd() < .7 ? RD : [.5, .36, .28], boxes[boxes.length - 1][7]]); n++;
    }
    const bx = new T3.BoxGeometry(1, 1, 1); bx.translate(0, .5, 0);
    const walls = new T3.InstancedMesh(bx, lam({ color: 0xffffff }), boxes.length); walls.frustumCulled = false;
    boxes.forEach(([x, y, z, w, h, d, c, a], i) => { walls.setMatrixAt(i, m4.compose(p3.set(x, y - .3, z), q.setFromAxisAngle(up, a || 0), sc.set(w, h + .3, d))); walls.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(walls, boxes.length);
    const pr = new T3.CylinderGeometry(.5, .5, 1, 3, 1); pr.rotateZ(PI / 2); pr.rotateX(PI / 2); pr.rotateY(PI / 2); pr.scale(1, .6, 1.15); pr.translate(0, .25, 0);
    const roofs = new T3.InstancedMesh(pr, lam({ color: 0xffffff }), tops.length); roofs.frustumCulled = false;
    tops.forEach(([x, y, z, w, d, c, a], i) => { roofs.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.setFromAxisAngle(up, (typeof a === 'number' ? a : 0)), sc.set(w * 1.06, Math.min(w, d) * .55, d * 1.06))); roofs.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(roofs, tops.length);
    const hs = new T3.SphereGeometry(1, 10, 4, 0, PI * 2, 0, PI / 2);
    const dm = new T3.InstancedMesh(hs, lam({ color: 0xffffff }), domes.length); dm.frustumCulled = false;
    domes.forEach(([x, y, z, r, h, c], i) => { dm.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.identity(), sc.set(r, h, r))); dm.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(dm, domes.length);

    /* the trees: round ones in groups on the plain, pines on the mountains' edges */
    const rg2 = new T3.SphereGeometry(1, 5, 3); rg2.translate(0, 1, 0);
    const NR = 520, round = new T3.InstancedMesh(rg2, lam({ color: 0xffffff }), NR); round.frustumCulled = false;
    const free = (u, v) => { const L = landH(u, v); if (onDio(u, v)) return null; return L.s < -8 && L.lk < .01 && L.r < .01 && segD(u, v, RIVER) > 16 && !PLACES.some(p => Math.abs(p.u - u) < 70 && Math.abs(p.v - v + -30) < 50) && !ROADS.some(r => segD(u, v, r.p) < 14) && segD(u, v, LOOP.concat([LOOP[0]])) > 18 ? L : null; };
    let n = 0;
    const tree = (u, v, big) => {
      if (n >= NR || !free(u, v)) return;
      const w = toWorld(u, v), s = lerp(1.1, 1.8, rnd()) * (big || 1);
      round.setMatrixAt(n, m4.compose(p3.set(w[0], w[1] - .3, w[2]), q.identity(), sc.set(s, s * 1.05, s)));
      round.setColorAt(n, cl.setRGB(lerp(.12, .2, rnd()), lerp(.26, .38, rnd()), lerp(.12, .18, rnd()))); n++;
    };
    for (const [cu, cv, r, k] of WOODS) for (let i = 0, t = 0; i < k * 1.4 && t < k * 6; t++) { const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r; const before = n; tree(cu + Math.cos(a) * d, cv + Math.sin(a) * d * .55); if (n > before) i++; }
    for (let t = 0; n < NR && t < 4000; t++) tree(lerp(-300, 2200, rnd()), lerp(360, 1300, rnd()));
    round.count = n; add(round, n);
    const cg = new T3.ConeGeometry(1, 1, 6, 1, true); cg.translate(0, .5, 0);
    const NP = 330, pines = new T3.InstancedMesh(cg, lam({ color: 0xffffff }), NP); pines.frustumCulled = false;
    let m = 0;
    for (let t = 0; m < NP && t < 12000; t++) {
      const u = lerp(-300, 2200, rnd()), v = lerp(120, 520, rnd()), L = landH(u, v);
      if (L.m < .15 || L.h > 33 || L.r > 0 || L.s > -6 || L.lk > 0 || ROADS.some(r => segD(u, v, r.p) < 10) || PLACES.some(p => Math.hypot(p.u - u, p.v - v) < 30) || onDio(u, v)) continue;
      if (fbm(u * .008 - 4, v * .012 + 9) + L.m * .15 < .42) continue;
      const w = toWorld(u, v), h = lerp(2.4, 4.2, rnd());
      pines.setMatrixAt(m, m4.compose(p3.set(w[0], w[1] - .3, w[2]), q.setFromAxisAngle(up, rnd() * 6.28), sc.set(h * .36, h, h * .36)));
      pines.setColorAt(m, cl.setRGB(lerp(.1, .15, rnd()), lerp(.2, .28, rnd()), lerp(.15, .2, rnd()))); m++;
    }
    pines.count = m; add(pines, m);
    const fb = flat(-200, 1300), fe = flat(2100, -100);
    return { verts, dio, hAt: H, bounds: { x0: -30, x1: 30, z0: -22, z1: 14 }, far: [fb, fe] };
  }
  function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  // a ribbon along points (half width w): pt(i, side) gives a vertex; side is the normal scaled by ±w; colour(i) per vertex (two per point)
  function ribbon(pts, w, pt, P, I, colour) {
    const o = P.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
      P.push(...pt(i, { x: -tz / l * w, z: tx / l * w }), ...pt(i, { x: tz / l * w, z: -tx / l * w }));
      if (colour) { colour(i * 2); colour(i * 2 + 1); }
    }
    for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }   // (facing up)
  }

  // the four race categories of the map (#1554): RALLY (rally car or a gravel road), OPEN ROADS (def.open),
  // STREET RACE (a city track), CIRCUIT (the rest). An event goes where most of its tracks go; one rally track makes it RALLY.
  const KAT = ['circuit', 'street', 'openroads', 'rally'];
  const makadam = (d) => d.roadSurface === 'makadam' || (Array.isArray(d.surf) && d.surf.some(s => s && s[2] === 'makadam'));
  function vrstaProge(d) {
    if (!d) return 'circuit';
    if (d.rally || makadam(d)) return 'rally';
    if (d.open) return 'openroads';
    if (d.zivali && d.zivali.city) return 'street';
    return 'circuit';
  }
  function kategorija(ev, defs) {
    const by = new Map((defs || []).map(d => [d.id, d])), n = { circuit: 0, street: 0, openroads: 0, rally: 0 };
    for (const id of (ev && ev.tracks) || []) n[vrstaProge(by.get(id))]++;
    if (n.rally) return 'rally';
    return KAT.reduce((a, k) => n[k] > n[a] ? k : a, 'circuit');
  }

  window.AtlasSvet = { build, PLACES, at, CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE };
})();
