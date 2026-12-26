/* Maketa »šola vožnje« – izmišljeno mesto za misijo 8 (ulična dirka na 500 m).
   Mesto je majhna mreža ulic iz »trakov«: os vsakega traku je veriga blagih lokov (R 60–120 m, izmenično levo in desno),
   zato ni nikjer ravnine. Trakovi se stikajo v pravih štirikrakih križiščih (kvadrat s polmerom HJ), kjer dirka zavije za 90°.
   Vse je izmišljeno: brez imen, napisov, znamk in logotipov (samo hišne številke, »STOP« in napisa na portalih). */
(function () {
  'use strict';
  const PI = Math.PI, V3 = THREE.Vector3;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const ST = window.Steza, E = ST.EXIT, EX = E.x, EZ = E.z;
  const HW = 8.8, SW = 4.5, HJ = HW + SW, DEP = 14, KH = 0.15, PW = 15.2, UP = new V3(0, 1, 0);
  const LANE = [1.65, 4.95, -1.65, -4.95];          // prečni odmik pasov od osi (desno pozitivno)
  const mk = (x, z, a, y) => ({ x, y: y == null ? 0.03 : y, z, a, up: UP, f: new V3(Math.cos(a), 0, Math.sin(a)), r: new V3(-Math.sin(a), 0, Math.cos(a)) });

  /* --- trak: os iz lokov [k (+1 desno, −1 levo), dolžina, polmer], vzorčena na 0,5 m --- */
  function strip(x, z, a, segs) {
    const P = [mk(x, z, a)];
    for (const [k, len, R] of segs) { const n = Math.round(len / 0.5), da = k * 0.5 / R, ch = 2 * R * Math.sin(0.25 / R); for (let i = 0; i < n; i++) { x += Math.cos(a + da / 2) * ch; z += Math.sin(a + da / 2) * ch; a += da; P.push(mk(x, z, a)); } }
    const len = (P.length - 1) * 0.5;
    function at(s, t) {   // točka na razdalji s vzdolž osi in t prečno (desno pozitivno); čez konca se nadaljuje naravnost
      const sc = Math.max(0, Math.min(len, s)), i = Math.min(P.length - 2, Math.floor(sc / 0.5)), f = sc / 0.5 - i, p = P[i], q = P[i + 1];
      const aa = p.a + (q.a - p.a) * f, ex = s - sc; t = t || 0;
      return { x: p.x + (q.x - p.x) * f + Math.cos(aa) * ex - Math.sin(aa) * t, z: p.z + (q.z - p.z) * f + Math.sin(aa) * ex + Math.cos(aa) * t, a: aa };
    }
    const S = { P, len, at, end: P[P.length - 1] };
    S.from = at;                                                                              // krak križišča na začetku traku
    S.to = (s, t) => { const o = at(len - s, -(t || 0)); o.a += PI; return o; };              // krak križišča na koncu traku
    return S;
  }
  const w3 = (k, q, R) => [[k, q, R], [-k, 2 * q, R], [k, q, R]];                             // vijuga brez zasuka in brez zamika
  const w5 = (k, q, R) => [[k, q, R], [-k, 2 * q, R], [k, 2 * q, R], [-k, 2 * q, R], [k, q, R]];

  /* --- mreža: 5 križišč (J0–J4) in 14 trakov --- */
  const J = [{ x: EX, z: EZ + HJ }], S = {};
  S.w0 = strip(EX - HJ, J[0].z, PI, w3(1, 12, 70));               // J0, zahodni slepi krak
  S.s0 = strip(EX, J[0].z + HJ, PI / 2, w3(-1, 12, 70));          // J0, južni slepi krak
  S.a = strip(EX + HJ, J[0].z, 0, w5(1, 19.5, 95));               // ulica 1 (J0 → J1), na njej je štart
  J[1] = { x: S.a.end.x + HJ, z: S.a.end.z };
  S.n1 = strip(J[1].x, J[1].z - HJ, -PI / 2, w3(1, 9, 60));       // J1, severni slepi krak
  S.b = strip(J[1].x, J[1].z + HJ, PI / 2, w3(-1, 27.5, 110));    // ulica 2 (J1 → J2)
  S.n = strip(J[1].x + HJ, J[1].z, 0, w3(-1, 31, 120));           // severna ulica (J1 → J4)
  J[2] = { x: S.b.end.x, z: S.b.end.z + HJ };
  S.w2 = strip(J[2].x - HJ, J[2].z, PI, w3(-1, 12, 70));
  S.s2 = strip(J[2].x, J[2].z + HJ, PI / 2, w3(1, 12, 70));
  S.c = strip(J[2].x + HJ, J[2].z, 0, w3(1, 31, 120));            // ulica 3 (J2 → J3)
  J[3] = { x: S.c.end.x + HJ, z: S.c.end.z };
  S.e3 = strip(J[3].x + HJ, J[3].z, 0, w3(-1, 12, 70));
  S.s3 = strip(J[3].x, J[3].z + HJ, PI / 2, w3(-1, 12, 70));
  S.d = strip(J[3].x, J[3].z - HJ, -PI / 2, w3(1, 27.5, 110));    // ulica 4 (J3 → J4), na njej je cilj
  J[4] = { x: S.d.end.x, z: S.d.end.z - HJ };
  S.n4 = strip(J[4].x, J[4].z - HJ, -PI / 2, w3(-1, 9, 60));
  S.e4 = strip(J[4].x + HJ, J[4].z, 0, w3(1, 12, 70));

  /* --- os dirke: izvoz s steze → J0 levo → ulica 1 → J1 desno → ulica 2 → J2 levo → ulica 3 → J3 levo → ulica 4 → (cilj) → J4 levo --- */
  const ROUTE = [];
  const cont = a => { const l = ROUTE[ROUTE.length - 1]; if (!l) return a; while (a - l.a > PI) a -= 2 * PI; while (a - l.a < -PI) a += 2 * PI; return a; };
  const push = p => { const l = ROUTE[ROUTE.length - 1]; if (l && Math.hypot(p.x - l.x, p.z - l.z) < 0.05) { l.a = p.a; return; } ROUTE.push(p); };
  for (let u = ST.L2 - 60; u <= ST.L2 + 1e-6; u += 0.5) { const p = ST.pose(u, 0, 1), a = cont(Math.atan2(p.f.z, p.f.x)); push({ x: p.x, y: p.y, z: p.z, a, up: p.up, f: p.f, r: p.r }); }
  ROUTE[ROUTE.length - 1].a = PI / 2;
  function quarter(k) { const l = ROUTE[ROUTE.length - 1]; let x = l.x, z = l.z, a = l.a; const n = 42, da = k * (PI / 2) / n, ch = 2 * HJ * Math.sin(Math.abs(da) / 2); for (let i = 0; i < n; i++) { x += Math.cos(a + da / 2) * ch; z += Math.sin(a + da / 2) * ch; a += da; ROUTE.push(mk(x, z, a)); } }
  const addS = (s, rev, lim) => { const n = s.P.length; for (let i = 0; i < n && (lim == null || i * 0.5 <= lim); i++) { const p = s.P[rev ? n - 1 - i : i]; push(mk(p.x, p.z, cont(rev ? p.a + PI : p.a))); } };
  quarter(-1); addS(S.a); quarter(1); addS(S.b); quarter(-1); addS(S.c); quarter(-1); addS(S.d); quarter(-1); addS(S.n, true, 80);
  { let acc = 0; ROUTE[0].d = 0; for (let i = 1; i < ROUTE.length; i++) { acc += Math.hypot(ROUTE[i].x - ROUTE[i - 1].x, ROUTE[i].z - ROUTE[i - 1].z); ROUTE[i].d = acc; }
    const g = S.a.P[96]; let bi = 0, bd = 1e9; ROUTE.forEach((p, i) => { const q = Math.hypot(p.x - g.x, p.z - g.z); if (q < bd) { bd = q; bi = i; } }); const d0 = ROUTE[bi].d; for (const p of ROUTE) p.d -= d0; }   // d = 0: štartna črta, 48 m po ulici 1
  function at(d, t) {   // lega na razdalji d od štartne črte (cilj je pri d = 500), t = prečni odmik (desno pozitivno)
    let lo = 0, hi = ROUTE.length - 1; d = Math.max(ROUTE[0].d, Math.min(ROUTE[hi].d, d));
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ROUTE[m].d <= d) lo = m; else hi = m; }
    const p = ROUTE[lo], q = ROUTE[hi], f = (d - p.d) / Math.max(1e-6, q.d - p.d), a = p.a + (q.a - p.a) * f; t = t || 0;
    const o = mk(p.x + (q.x - p.x) * f - Math.sin(a) * t, p.z + (q.z - p.z) * f + Math.cos(a) * t, a, p.y + (q.y - p.y) * f); o.d = d; o.idx = lo; return o;
  }
  const zone = (x, z) => z > 130;
  const STREETS = Object.keys(S).map(k => { const o = []; for (let i = 0; i < S[k].P.length; i += 8) o.push([S[k].P[i].x, S[k].P[i].z]); const e = S[k].end; o.push([e.x, e.z]); return o; });
  const M = { J, JUNC: J, S, STREETS, ROUTE, JOIN: ROUTE.filter(p => p.d <= 0), at, LANE, HW, HJ, D0: ROUTE[0].d, D1: ROUTE[ROUTE.length - 1].d, S0: at(0, 0), SF: at(500, 0), PARKED: [], zone, build, tris: 0,
    GRID: [[-3, 1.65], [-3, 4.95], [-11, 1.65], [-11, 4.95], [-19, 3.3]],   // štartna mesta: [d, t], zadnje je igralčevo
    err: Math.hypot(S.n.end.x + HJ - J[4].x, S.n.end.z - J[4].z) };
  window.Mesto = M;

  function build(c) {
    const { scene, T, G, paint, fill, lights, COL, box, cyl, blob, rect, mat, tint } = c;
    let solid = c.solid, glass = c.glass;            // med gradnjo kosa mesta kažeta na zbirko tega kosa (izločanje izven pogleda)
    const rnd = mulberry(20261219), rr = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];
    const texBanner = ST.texBanner, GREENS = c.GREENS;
    const mS = window.Realizem.grain(new THREE.MeshLambertMaterial({ vertexColors: true })), mG = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false });
    /* drobne podrobnosti (drobno.js): lasten generator r2, talni par (neprosojno, množilna prevleka) vsakega kosa mesta */
    const DR = window.Drobno, r2 = mulberry(77123), q2 = (a, b) => a + (b - a) * r2(), MUL = DR.mul; let GP = null;
    function chunk(fn) {
      const s0 = solid, g0 = glass, gp0 = GP; solid = new c.Batch(); glass = new c.Batch(); GP = DR.pair(c.Batch); fn(); if (RZ.occFeed) RZ.occFeed(solid.p);
      DR.mesh(scene, GP, M); GP = gp0;
      for (const [b, m, cast, recv] of [[solid, mS, true, true], [glass, mG, false, false]]) if (b.p.length) { const me = b.mesh(m, cast, recv); me.frustumCulled = true; me.geometry.computeBoundingSphere(); scene.add(me); M.tris += b.p.length / 9; }
      solid = s0; glass = g0;
    }
    /* --- ravne ploskve: seznami trikotnikov (asfalt, tlak, kocke parkirnega pasu) --- */
    const flatA = [], flatP = [], flatS = [];
    const tri = (L, ax, az, bx, bz, cx, cz) => { if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) < 0) L.push([ax, az, cx, cz, bx, bz]); else L.push([ax, az, bx, bz, cx, cz]); };
    const quadL = (L, a, b, d, e) => { tri(L, a.x, a.z, b.x, b.z, d.x, d.z); tri(L, a.x, a.z, d.x, d.z, e.x, e.z); };
    const rectL = (L, x0, x1, z0, z1) => quadL(L, { x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 });
    function flatMesh(tris, y, map, col, rep, po) {
      const p = [], n = [], u = [];
      for (const q of tris) for (let i = 0; i < 6; i += 2) { p.push(q[i], y, q[i + 1]); n.push(0, 1, 0); u.push(q[i] / rep, q[i + 1] / rep); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      const t = map.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      const mm = window.Realizem.surf(new THREE.MeshLambertMaterial({ map: t, color: col }), map === T.asphalt ? 'asphalt' : 'paving'); if (po) { mm.polygonOffset = true; mm.polygonOffsetFactor = -1; mm.polygonOffsetUnits = -1; }
      const m = new THREE.Mesh(g, mm); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    }
    function gq(b, pts, col, y) {   // talni mnogokotnik (pahljača) v zbirko barvnih ploskev
      const cc = col instanceof THREE.Color ? col : new THREE.Color(col);
      for (let i = 1; i + 1 < pts.length; i++) { const A = pts[0]; let B = pts[i], C = pts[i + 1]; if ((B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) < 0) { const t = B; B = C; C = t; }
        for (const q of [A, B, C]) { b.p.push(q[0], y, q[1]); b.n.push(0, 1, 0); b.c.push(cc.r, cc.g, cc.b); b.u.push(0, 0); } }
    }
    function ribbon(fn, s0, s1, t0, t1, emit, step) { const n = Math.max(1, Math.ceil((s1 - s0) / (step || 2.5))); let a = fn(s0, t0), b = fn(s0, t1); for (let i = 1; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, d = fn(s, t0), e = fn(s, t1); emit(a, b, e, d); a = d; b = e; } }
    const rbL = (L, fn, s0, s1, t0, t1) => ribbon(fn, s0, s1, t0, t1, (a, b, e, d) => quadL(L, a, b, e, d));
    const rb = (bt, fn, s0, s1, t0, t1, col, y, step) => ribbon(fn, s0, s1, t0, t1, (a, b, e, d) => gq(bt, [[a.x, a.z], [b.x, b.z], [e.x, e.z], [d.x, d.z]], col, y == null ? 0.02 : y), step);
    function vq(a, b, y0, y1, col, tx, tz) {   // navpična ploskev med a in b, obrnjena proti točki (tx, tz)
      if (-(b.z - a.z) * (tx - a.x) + (b.x - a.x) * (tz - a.z) < 0) { const t = a; a = b; b = t; }
      const nx = -(b.z - a.z), nz = b.x - a.x, l = Math.hypot(nx, nz) || 1, cc = new THREE.Color(col);
      for (const q of [[a, y0], [b, y0], [b, y1], [a, y0], [b, y1], [a, y1]]) { solid.p.push(q[0].x, q[1], q[0].z); solid.n.push(nx / l, 0, nz / l); solid.c.push(cc.r, cc.g, cc.b); solid.u.push(0, 0); }
    }
    /* po osi poravnan pravokotnik barve: s = vzdolž, t = prečno */
    const mark = (bt, fn, s, t, ls, lt, col, y) => { const p = fn(s, t); rect(bt, p.x, p.z, ls, lt, col, -p.a, y); };
    /* --- atlas znakov (brez besedil razen »STOP« in številk) --- */
    const plates = { p: [], n: [], u: [] };
    function atlasTex() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const x = cv.getContext('2d'), S = 128, FONT = 'ApexMenu, "Arial Black", Arial, sans-serif';
      const cell = (i, fn) => { x.save(); x.translate((i % 8) * S, Math.floor(i / 8) * S); fn(); x.restore(); };
      const poly = (pts, fill) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = fill; x.fill(); };
      const disc = (r, fill) => { x.beginPath(); x.arc(64, 64, r, 0, 7); x.fillStyle = fill; x.fill(); };
      const txt = (s, px, y, fill) => { x.fillStyle = fill; x.font = '900 ' + px + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 64, y); };
      const oct = r => { const p = []; for (let k = 0; k < 8; k++) { const a = PI / 8 + k * PI / 4; p.push([64 + r * Math.cos(a), 64 + r * Math.sin(a)]); } return p; };
      cell(0, () => { poly(oct(62), '#f5f5f0'); poly(oct(56), '#d9342b'); txt('STOP', 33, 66, '#ffffff'); });                                          // STOP
      cell(1, () => { poly([[64, 2], [126, 64], [64, 126], [2, 64]], '#f5f5f0'); poly([[64, 16], [112, 64], [64, 112], [16, 64]], '#f2c230'); });       // prednostna cesta
      cell(2, () => { poly([[2, 8], [126, 8], [64, 122]], '#d9342b'); poly([[26, 22], [102, 22], [64, 94]], '#f5f5f0'); });                             // križišče s prednostno cesto
      cell(3, () => { x.fillStyle = '#1f6fd0'; x.fillRect(4, 4, 120, 120); poly([[64, 14], [116, 110], [12, 110]], '#f5f5f0');                           // prehod za pešce
        x.fillStyle = '#22252a'; x.beginPath(); x.arc(64, 46, 7, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = '#22252a'; x.lineCap = 'round';
        x.beginPath(); x.moveTo(64, 56); x.lineTo(62, 78); x.lineTo(50, 100); x.moveTo(62, 78); x.lineTo(76, 100); x.moveTo(52, 70); x.lineTo(64, 60); x.lineTo(78, 72); x.stroke(); });
      cell(4, () => { x.fillStyle = '#1f6fd0'; x.fillRect(4, 4, 120, 120); x.fillStyle = '#f5f5f0'; x.fillRect(16, 16, 96, 96);                         // postajališče
        x.fillStyle = '#22252a'; x.fillRect(26, 40, 76, 40); x.fillStyle = '#f5f5f0'; for (let i = 0; i < 4; i++) x.fillRect(31 + i * 18, 46, 13, 14);
        x.fillStyle = '#22252a'; for (const wx of [42, 86]) { x.beginPath(); x.arc(wx, 84, 8, 0, 7); x.fill(); } });
      cell(5, () => { disc(62, '#d9342b'); disc(48, '#f5f5f0'); txt('50', 50, 67, '#22252a'); });                                                      // omejitev 50
      cell(6, () => { x.fillStyle = '#1f6fd0'; x.fillRect(4, 4, 120, 120); txt('P', 96, 70, '#f5f5f0'); });                                            // parkirišče
      cell(7, () => { disc(62, '#d9342b'); disc(48, '#1f6fd0'); x.strokeStyle = '#d9342b'; x.lineWidth = 13; x.beginPath(); x.moveTo(28, 28); x.lineTo(100, 100); x.stroke(); });   // prepovedano parkiranje
      for (let k = 0; k < 48; k++) cell(16 + k, () => { x.fillStyle = '#f5f5f0'; x.fillRect(6, 26, 116, 76); x.fillStyle = '#1f4f9a'; x.fillRect(12, 32, 104, 64); txt(String(k + 1), 50, 66, '#f5f5f0'); });   // hišne številke
      const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t;
    }
    function plate(i, x, y, z, dirA, w, h) {   // navpična tablica, obrnjena v smer dirA
      const nx = Math.cos(dirA), nz = Math.sin(dirA), rx = nz, rz = -nx, hw = w / 2, hh = (h || w) / 2;
      const u0 = (i % 8) / 8, u1 = u0 + 0.125, v1 = 1 - Math.floor(i / 8) / 8, v0 = v1 - 0.125;
      const q = [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, -1, u0, v0], [1, 1, u1, v1], [-1, 1, u0, v1]];
      for (const [a, b, u, v] of q) { plates.p.push(x + rx * hw * a, y + hh * b, z + rz * hw * a); plates.n.push(nx, 0.35, nz); plates.u.push(u, v); }
    }
    function roadSign(i, x, z, dirA, h, size, y0) {
      const s = size || 0.78, hh = h || 2.7, b = y0 == null ? KH : y0; cyl(solid, x, b, z, 0.045, hh + s / 2, COL.pole, 6);
      plate(i, x + Math.cos(dirA) * 0.06, b + hh, z + Math.sin(dirA) * 0.06, dirA, s);
      box(solid, x + Math.cos(dirA) * 0.03, b + hh - s * 0.4, z + Math.sin(dirA) * 0.03, s * 0.8, s * 0.8, 0.03, 0xb9c0c6, PI / 2 - dirA);
    }

    /* --- lokalni okvir: +z gleda proti ulici --- */
    function frame(ox, oz, ry) {
      const cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, lz) => [ox + lx * cs + lz * sn, oz - lx * sn + lz * cs];
      return { ry, W,
        b(lx, y, lz, sx, sy, sz, col, bt) { const p = W(lx, lz); box(bt || solid, p[0], y, p[1], sx, sy, sz, col, ry); },
        c(lx, y, lz, r, h, col, seg, k) { const p = W(lx, lz); cyl(solid, p[0], y, p[1], r, h, col, seg, k); },
        s(lx, y, lz, sx, sy, sz, col, rx) { const p = W(lx, lz); solid.add(G.box, mat(p[0], y, p[1], sx, sy, sz, ry, rx), col); },
        bl(lx, y, lz, r, col) { const p = W(lx, lz); blob(solid, p[0], y, p[1], r, r * 0.7, r, col, rnd() * 6); },
        g(geo, lx, y, lz, sx, sy, sz, col) { const p = W(lx, lz); solid.add(geo, mat(p[0], y, p[1], sx, sy, sz, ry), col); },
        sub(lx, lz, dry) { const p = W(lx, lz); return frame(p[0], p[1], ry + dry); },
        out() { return Math.atan2(cs, sn); } };
    }
    const sideRy = (a, k) => k > 0 ? PI - a : -a;                 // okvir ob desnem (k = 1) ali levem (k = −1) robu ulice s smerjo a
    const WALLS = [0xf2e3c6, 0xf6d9b0, 0xf3c9a5, 0xe9b9a0, 0xf4efe4, 0xe2e8ee, 0xd5e3d2, 0xf7e6a6, 0xe8d3e0, 0xcfe0ea, 0xf0d2c0, 0xe6dccb, 0xd9c8b2, 0xf5c38b, 0xc9d8c0, 0xf1b8a8];
    const TRIM = [0xffffff, 0xf4f1ea, 0xe9e4d8], ROOFS = [0xc4603c, 0xb5533a, 0xa9573f, 0x8a6a5c, 0x7d8791, 0xb8644a];
    const AWN = [0xd9342b, 0x2f8bf2, 0x3cc45a, 0xffc61a, 0xf05ab4, 0xff7a1a, 0x1fc7a8], DOORS = [0x7a4b2a, 0x2f6b4f, 0x8a2f2a, 0x34587a, 0x5b6770, 0x9a6b3f];
    const GLASS = [0x7fb0cf, 0x8fbcd8, 0x9cc4dc, 0x86b4cc, 0xb7d3e2, 0xf1e6c8], SHUT = [0x4f7d5a, 0x7a4b2a, 0x34587a, 0x8a2f2a, 0x6b7a86];
    const KERB = 0xb5b1a6, KTOP = 0xcfcbc0;
    const RZ = window.Realizem, GV = [0, 0, 0, 1, 2, 3, 2, 4, 5, 6, 1, 0];                   // različice stekla: odsev, zavese, senčila, luč
    const BRICK = [0xd08466, 0xc67a60, 0xd89670, 0xbe7864, 0xdca47c], STONE = [0xddd3bf, 0xd0c6b1, 0xe4dac7, 0xd6cab3];   // svetlejša opeka in kamen (mesto ni temnejše kot prej)

    /* --- streha: prisekana piramida (osnova 1 × 1, vrh zožen za ix in iz na vsaki strani; 0,5 = sleme oziroma konica) --- */
    const RG = {};
    function roofGeo(ix, iz) {
      ix = Math.round(ix * 50) / 50; iz = Math.round(iz * 50) / 50; const key = ix + '_' + iz; if (RG[key]) return RG[key];
      const b = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5]], t = [[-0.5 + ix, 1, -0.5 + iz], [0.5 - ix, 1, -0.5 + iz], [0.5 - ix, 1, 0.5 - iz], [-0.5 + ix, 1, 0.5 - iz]], p = [], n = [];
      const tr = (A, B, C) => {
        let nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
        const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return; nx /= l; ny /= l; nz /= l;
        if (nx * (A[0] + B[0] + C[0]) / 3 + ny * ((A[1] + B[1] + C[1]) / 3 - 0.3) + nz * (A[2] + B[2] + C[2]) / 3 < 0) { const q = B; B = C; C = q; nx = -nx; ny = -ny; nz = -nz; }
        p.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]); n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
      };
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tr(b[i], b[j], t[j]); tr(b[i], t[j], t[i]); }
      tr(t[0], t[1], t[2]); tr(t[0], t[2], t[3]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      return RG[key] = g;
    }

    /* --- okna, balkoni, nadstropja --- */
    function win(F, lx, y, ww, wh, trim, o) {
      o = o || {};
      F.b(lx, y - 0.1, 0.03, ww + 0.22, wh + 0.2, 0.08, trim);                                   // okvir
      { const gc = o.g || pick(GLASS), q = F.W(lx, 0.06), hv = RZ.hash(q[0] * 3.1 + y, q[1] * 3.1 - y * 1.7); RZ.tag(solid, 5, GV[Math.floor(hv * GV.length)], () => F.b(lx, y, 0.06, ww, wh, 0.07, gc)); }   // steklo z odsevom, zavesami ali senčili
      if (o.lod) return;
      if (!o.plain) F.b(lx, y, 0.075, 0.06, wh, 0.07, trim);                                     // prečka
      if (!o.door) F.b(lx, y - 0.17, 0.13, ww + 0.4, 0.08, 0.28, trim);                          // polica
      if (o.lin) F.b(lx, y + wh + 0.1, 0.09, ww + 0.36, 0.14, 0.2, trim);                        // preklada
      if (o.shut) RZ.tag(solid, 9, 0, () => { for (const k of [-1, 1]) F.b(lx + k * (ww / 2 + 0.32), y, 0.05, 0.5, wh, 0.06, o.shut); });   // lesena polkna
      if (o.fl) { F.b(lx, y - 0.09, 0.32, ww * 0.9, 0.2, 0.24, 0x9a6b4a); const cf = pick([0xff6fa8, 0xffd23f, 0xff8a3c, 0xf2f2f2, 0xc66bff]); for (let i = -1; i <= 1; i++) F.bl(lx + i * ww * 0.3, y + 0.16, 0.32, 0.17, i ? cf : 0x4f9a4a); }
    }
    function balcony(F, lx, y, bw, rail, wall, lod) {
      F.b(lx, y - 0.13, 0.62, bw, 0.14, 1.2, 0xdcd8cf);
      const col = rail === 2 ? 0xbfe3f5 : rail === 1 ? 0xf4f1ea : tint(wall, 0.84), bt = rail === 2 ? glass : solid;
      F.b(lx, y + 0.01, 1.19, bw, 0.9, 0.05, col, bt); for (const k of [-1, 1]) F.b(lx + k * (bw / 2 - 0.025), y + 0.01, 0.62, 0.05, 0.9, 1.14, col, bt);
      F.b(lx, y + 0.91, 1.19, bw + 0.04, 0.05, 0.09, 0x8a9096);
      if (!lod) { for (const k of [-1, 1]) F.b(lx + k * (bw / 2 - 0.2), y - 0.42, 0.5, 0.14, 0.3, 0.9, 0xdcd8cf);                 // konzoli
        if (rnd() < 0.4) { F.b(lx + bw * 0.28, y + 0.01, 0.75, 0.42, 0.34, 0.42, 0xb9764a); F.bl(lx + bw * 0.28, y + 0.6, 0.75, 0.34, 0x4f9a4a); } }
    }
    function upper(F, w, n, wall, trim, o) {
      const gh = 4.0, fh = 3.1, nc = Math.max(1, Math.floor((w - 0.8) / (o.plain ? 3.6 : o.big ? 3.3 : 2.9))), sp = w / nc, ww = o.plain ? 1.3 : o.big ? 1.9 : pick([1.2, 1.35, 1.5]);
      const shut = !o.plain && !o.big && o.bal === 0 && rnd() < 0.6 ? pick(SHUT) : null, fl = rnd() < 0.5, g = o.big ? pick(GLASS) : null;
      for (let f = 1; f < n; f++) for (let i = 0; i < nc; i++) {
        const lx = -w / 2 + (i + 0.5) * sp, y0 = gh + fh * (f - 1);
        const hasBal = !o.plain && ((o.bal === 1 && i % 2 === (nc > 2 ? 1 : 0)) || (o.bal === 2 && (i === 0 || i === nc - 1)) || (o.bal === 3 && (i + f) % 2 === 1));
        if (hasBal) { win(F, lx, y0 + 0.08, ww, 2.25, trim, { door: true, lod: o.lod, g }); balcony(F, lx, y0 + 0.08, Math.min(sp - 0.3, 2.6), o.rail, wall, o.lod); }
        else win(F, lx, y0 + 0.9, ww, 1.6, trim, { shut, fl: fl && !o.plain && !o.lod && rnd() < 0.3, plain: o.plain, lod: o.lod, lin: o.lin, g });
      }
      if (o.ground) for (let i = 0; i < nc; i++) win(F, -w / 2 + (i + 0.5) * sp, 1.35, ww, 1.6, trim, { plain: true, lod: 1 });
    }

    /* --- zgradba: sprednja vogala A in B ležita na robu pločnika, telo je na strani k --- */
    let houseNo = 0;
    function building(A, B, k, o) {
      const w = Math.hypot(B.x - A.x, B.z - A.z), ph = Math.atan2(B.z - A.z, B.x - A.x), F = frame((A.x + B.x) / 2, (A.z + B.z) / 2, sideRy(ph, k));
      const hb = RZ.hash(Math.round(A.x * 2) + 0.3, Math.round(A.z * 2) + 0.7), mt = o.st === 2 ? 3 : hb < 0.24 ? 2 : hb < 0.38 ? 6 : 3;   // snov fasade po legi: omet, opeka, kamen
      const n = o.n, d = o.d, gh = 4.0, fh = 3.1, H = gh + fh * (n - 1) + o.att, wall = mt === 2 ? BRICK[Math.floor(hb / 0.24 * BRICK.length)] : mt === 6 ? STONE[Math.floor((hb - 0.24) / 0.14 * STONE.length)] : o.wall, trim = o.trim, lod = o.lod, st = o.st, dark = tint(wall, 0.72), xs = k > 0 ? 1 : -1;
      const plc = tint(0xb3ab9c, 0.88 + 0.24 * hb), plh = st === 1 ? 0.86 : 0.55;                // kamnit podstavek iz velikih blokov
      RZ.tag(solid, mt, 0, () => { if (st === 3) { F.b(0, gh - 0.02, -d / 2, w, H - gh + 0.02, d, wall); F.b(0, 0, -d / 2 - 0.9, w, gh, d - 1.8, tint(wall, 0.9)); } else F.b(0, 0, -d / 2, w, H, d, wall); });
      if (st !== 3) RZ.tag(solid, 6, 1, () => F.b(0, 0, 0.04, w + 0.04, plh, 0.1, plc));
      F.b(0, gh - 0.3, 0.1, w + 0.06, 0.28, 0.3, trim);                                          // venec nad pritličjem
      F.b(0, H - 0.34, 0.14, w + 0.1, 0.34, 0.4, trim);                                          // glavni venec
      F.c(xs * (w / 2 - 0.22), 0.3, 0.14, 0.06, H - 0.5, 0x8a9096, 6);                           // žlebna cev
      if (!lod) { F.b(0, H - 0.64, 0.07, w, 0.2, 0.16, tint(wall, 0.88)); if (st !== 2) for (const s of [-1, 1]) F.b(s * (w / 2 - 0.22), gh, 0.05, 0.42, H - gh - 0.64, 0.1, tint(wall, 1.07)); }
      if (st === 2 && !lod) for (let f = 1; f < n - 1; f++) F.b(0, gh + fh * f - 0.3, 0.05, w, 0.2, 0.1, trim);
      if (st !== 2 && !lod && n > 2) for (let f = 2; f < n; f++) F.b(0, gh + fh * (f - 1) - 0.13, 0.045, w + 0.02, 0.09, 0.09, tint(trim, 0.95));   // medetažni venci
      const bal = st === 2 ? 3 : st === 1 ? pick([1, 2]) : st === 0 ? pick([0, 0, 1]) : pick([0, 2]);
      upper(F, w, n, wall, trim, { bal, rail: st === 2 ? 2 : pick([0, 1]), lod, lin: st !== 2, big: st === 2 });
      /* pritličje */
      const door = (lx, z0, can) => {
        const dc = pick(DOORS); F.b(lx, KH, z0 + 0.03, 1.62, 2.75, 0.08, trim); F.b(lx, KH + 0.1, z0 + 0.05, 1.3, 2.5, 0.1, dc); F.b(lx, KH, z0 + 0.32, 1.9, 0.12, 0.5, 0xcfc9bc);
        if (!lod) {   // polnila vratnega krila, nadsvetloba, nabiralnik, domofon, predpražnik
          for (const [y, h] of [[0.32, 0.8], [1.3, 0.72]]) F.b(lx, KH + y, z0 + 0.09, 0.94, h, 0.03, tint(dc, 0.84)); F.b(lx, KH + 2.2, z0 + 0.09, 1.02, 0.3, 0.03, 0xa9cfe2);
          F.b(lx - 1.15, KH + 1.2, z0 + 0.08, 0.36, 0.26, 0.1, 0x9aa3ab); F.b(lx - 1.15, KH + 1.38, z0 + 0.135, 0.26, 0.025, 0.01, 0x4a5158); F.b(lx + 0.98, KH + 1.3, z0 + 0.07, 0.13, 0.24, 0.04, 0x5b6770); F.b(lx, KH + 0.12, z0 + 0.34, 0.92, 0.02, 0.36, 0x6b5a48); }
        if (!lod) { F.b(lx + 0.38, KH + 1.2, z0 + 0.11, 0.06, 0.3, 0.05, 0xd9c27a); F.b(lx + 1.05, 2.7, z0 + 0.12, 0.16, 0.26, 0.16, 0xfff3b8); if (can) F.b(lx, 3.0, z0 + 0.5, 2.1, 0.1, 1.0, trim); }
        const q = F.W(lx - 1.15, z0 + 0.1); plate(16 + (houseNo++ % 48), q[0], 2.3, q[1], F.out(), 0.5);
      };
      const shops = (z0, awn) => {
        const nb = Math.max(2, Math.round(w / 3.9)), bw = w / nb, di = Math.floor(rnd() * nb);
        for (let i = 0; i < nb; i++) { const lx = -w / 2 + (i + 0.5) * bw;
          if (i === di) { door(lx, z0, false); continue; }
          F.b(lx, 0.6, z0 + 0.07, bw - 0.74, 2.45, 0.08, pick(GLASS)); if (z0) F.b(lx, 0, z0 + 0.05, bw - 0.6, 0.6, 0.1, dark);
          if (!lod) { F.b(lx, 0.6, z0 + 0.09, 0.07, 2.45, 0.06, trim); F.b(lx, 2.45, z0 + 0.09, bw - 0.74, 0.07, 0.06, trim); }
          if (awn && rnd() < 0.72) { const cc = pick(AWN), ns = lod ? 1 : 4, aw = bw - 0.5; for (let j = 0; j < ns; j++) F.s(lx - aw / 2 + (j + 0.5) * aw / ns, 3.2, z0 + 0.72, aw / ns, 0.05, 1.45, j % 2 ? 0xf5f5f0 : cc, 0.36); F.b(lx, 2.74, z0 + 1.4, aw, 0.22, 0.04, cc); }
          else F.b(lx, 3.18, z0 + 0.06, bw - 0.5, 0.42, 0.1, pick(AWN));                           // barvni pas brez napisa
        }
        if (!lod && !z0) for (let i = 1; i < nb; i++) F.b(-w / 2 + i * bw, 0, 0.06, 0.3, gh - 0.3, 0.14, trim);
      };
      if (st === 0) shops(0, true);
      else if (st === 2) shops(0, false);
      else if (st === 3) {   // arkade: stebri, preklada, izložbe v ozadju
        const nb = Math.max(2, Math.round(w / 3.6)), bw = (w - 0.6) / nb;
        for (let i = 0; i <= nb; i++) { const lx = -w / 2 + 0.3 + i * bw; F.b(lx, 0, -0.32, 0.56, gh - 0.4, 0.56, trim); if (!lod) { F.b(lx, KH, -0.32, 0.74, 0.3, 0.74, dark); F.b(lx, gh - 0.74, -0.32, 0.74, 0.2, 0.74, trim); } }
        F.b(0, gh - 0.55, -0.32, w, 0.55, 0.62, tint(wall, 0.96)); shops(-1.8, false);
      } else {   // stanovanjska hiša: vrata, okna, včasih garaža
        const nb = Math.max(2, Math.round(w / 3.4)), bw = w / nb, di = Math.floor(rnd() * nb), gi = rnd() < 0.35 ? (di + 1 + Math.floor(rnd() * (nb - 1))) % nb : -1;
        for (let i = 0; i < nb; i++) { const lx = -w / 2 + (i + 0.5) * bw;
          if (i === di) door(lx, 0, true);
          else if (i === gi) { F.b(lx, KH, 0.05, 2.6, 2.35, 0.08, 0xd7dbde); if (!lod) for (let j = 1; j < 4; j++) F.b(lx, KH + j * 0.58, 0.07, 2.6, 0.04, 0.06, 0xaab1b8);
            if (GP) { const Q = (b, x0, x1, z0, z1, col, y) => DR.q(b, [F.W(x0, z0), F.W(x1, z0), F.W(x1, z1), F.W(x0, z1)], col, y);   // uvoz: kocke pred vrati, spuščen robnik, sledi koles
              Q(GP.f, lx - 1.45, lx + 1.45, 0.05, 2.2, 0xa59f93, KH + 0.013); for (let z = 0.5; z < 2.2; z += 0.43) Q(GP.d, lx - 1.45, lx + 1.45, z - 0.015, z + 0.015, MUL(0.8), KH + 0.017);
              for (const e of [-0.75, 0.75]) Q(GP.d, lx + e - 0.16, lx + e + 0.16, 0.1, SW - 0.35, MUL(0.9), KH + 0.018); Q(GP.f, lx - 1.75, lx + 1.75, SW - 0.3, SW, 0xa9a59b, KH + 0.014); } }
          else win(F, lx, 1.4, 1.3, 1.6, trim, { plain: true, lod, lin: true }); }
      }
      /* stranski fasadi (vogal križišča, konec vrste) */
      for (const [flag, sx] of [[o.sS, xs], [o.sE, -xs]]) if (flag) { const S2 = F.sub(sx * w / 2, -d / 2, sx * PI / 2);
        upper(S2, d, n, wall, trim, { bal: 0, plain: true, ground: st !== 3, lod: 1 }); S2.b(0, gh - 0.3, 0.08, d, 0.28, 0.2, trim); S2.b(0, H - 0.34, 0.1, d + 0.2, 0.34, 0.3, trim); if (st !== 3) RZ.tag(solid, 6, 1, () => S2.b(0, 0, 0.04, d, plh, 0.1, plc)); }
      /* streha */
      const rc = mt === 6 && o.roof && o.roof !== 3 ? 0xbf5a38 : o.roofC, tx = o.tur ? (o.tur === 'S' ? xs : -xs) * (w / 2 - 0.3) : 0;
      if (o.roof === 0) {
        F.b(0, H, -d / 2, w - 0.4, 0.06, d - 0.4, 0x9a9fa5); F.b(0, H, -0.12, w, 0.6, 0.24, wall); F.b(0, H, -d + 0.12, w, 0.6, 0.24, wall); for (const s of [-1, 1]) F.b(s * (w / 2 - 0.12), H, -d / 2, 0.24, 0.6, d - 0.48, wall);
        F.b(0, H + 0.6, -0.12, w + 0.06, 0.06, 0.32, trim);
        F.b(0, H + 0.6, -d + 0.12, w + 0.06, 0.06, 0.32, trim); for (const s of [-1, 1]) F.b(s * (w / 2 - 0.12), H + 0.6, -d / 2, 0.32, 0.06, d - 0.2, trim);   // kapa atike na vseh straneh
        const vp = [], hx = rr(-1, 1) * (w / 2 - 2.4); F.b(hx, H, -d / 2 - 1.2, 2.8, 2.4, 3.2, tint(wall, 0.93)); F.b(hx, H + 2.4, -d / 2 - 1.2, 3.1, 0.1, 3.5, 0x9aa0a6); F.b(hx, H + 0.06, -d / 2 + 0.42, 0.9, 1.95, 0.06, pick(DOORS));
        const m = lod ? 1 : 3;
        for (let i = 0; i < m; i++) { const x = rr(-1, 1) * (w / 2 - 1.3), z = -rr(1.6, d * 0.42); if (Math.abs(x - hx) < 2.3) continue; vp.push([x, z]); F.b(x, H + 0.06, z, 1.1, 0.8, 0.8, 0xcfd4d8); F.c(x, H + 0.86, z, 0.3, 0.06, 0x6b7279, 8); }
        if (!lod) { for (let i = 0; i < 2; i++) { const px = rr(-1, 1) * (w / 2 - 1), pz = -rr(d * 0.55, d - 1.2); vp.push([px, pz]); F.c(px, H, pz, 0.2, 0.7, 0xb9c0c6, 6); }
          /* drobnosti ravne strehe (lasten generator): stiki kritine, svetlobni kupoli, strešna terasa */
          for (let x = -w / 2 + 2.2; x < w / 2 - 1; x += 2.2) if (Math.abs(x - hx) > 1.75) F.b(x, H + 0.06, -d / 2, 0.07, 0.012, d - 0.7, 0x858a90);
          for (let i = 0, sd = hx > 0 ? -1 : 1; i < 2; i++) { const x = hx + sd * (2.9 + 1.8 * i), z = -d / 2 - 1.2; if (Math.abs(x) > w / 2 - 1.2 || vp.some(v => Math.abs(v[0] - x) < 1.1 && Math.abs(v[1] - z) < 1.1)) continue; F.b(x, H + 0.06, z, 1.3, 0.2, 1.3, 0xb9bec3); F.b(x, H + 0.26, z, 1.05, 0.13, 1.05, 0xa9cfe2); }
          if (r2() < 0.5) { const dx = [-(w / 2 - 2.4), 0, w / 2 - 2.4].find(x => !vp.some(v => Math.abs(v[0] - x) < 2.5 && v[1] > -4.3));
            if (dx != null) { RZ.tag(solid, 9, 0, () => F.b(dx, H + 0.06, -2.35, 3.6, 0.06, 2.5, 0xa87b4f)); for (let i = 0; i < 2; i++) { F.b(dx - 1.0 + i * 0.85, H + 0.12, -2.6, 0.6, 0.2, 1.3, 0xf1efe8); F.s(dx - 1.0 + i * 0.85, H + 0.45, -3.38, 0.6, 0.06, 0.62, 0xf1efe8, -0.7); }
              F.c(dx + 1.05, H + 0.12, -2.1, 0.07, 0.62, 0x8a9096, 6); F.c(dx + 1.05, H + 0.72, -2.1, 0.42, 0.05, 0xe6e9ec, 10); F.b(dx, H + 0.12, -0.62, 3.0, 0.4, 0.42, 0xb9b4a8);
              for (let i = -1; i <= 1; i++) { const p = F.W(dx + i * 0.95, -0.62); blob(solid, p[0], H + 0.66, p[1], 0.36, 0.25, 0.3, GREENS[Math.floor(r2() * GREENS.length)], q2(0, 6)); } } }
          if (rnd() < 0.55) { const np = Math.max(2, Math.floor((w - 3) / 1.8)), x0 = -np * 0.9 + 0.9; for (let i = 0; i < np; i++) F.s(x0 + i * 1.8, H + 0.55, -d + 2.2, 1.6, 0.06, 1.05, 0x2f4f86, -0.4); }
          else { const px = -hx * 0.6; for (const a of [-1, 1]) for (const b of [-1, 1]) F.b(px + a * 1.5, H, -d + 2.4 + b * 1.1, 0.12, 2.3, 0.12, 0x7a5a3c); for (let i = -2; i <= 2; i++) F.b(px + i * 0.7, H + 2.3, -d + 2.4, 0.1, 0.08, 2.7, 0x9a6b3f); F.b(px, H + 0.06, -d + 0.9, 2.6, 0.45, 0.5, 0xb9b4a8); for (let i = -1; i <= 1; i++) F.bl(px + i * 0.8, H + 0.62, -d + 0.9, 0.36, pick(GREENS)); }
          F.c(rr(-1, 1) * (w / 2 - 0.8), H, -d + 0.8, 0.03, 2.6, 0x6b7279, 4); }
      } else {
        const rh = o.roof === 3 ? 2.4 : d * rr(0.27, 0.33), rw = w + 0.1, rd = d + 0.8;
        F.b(0, H - 0.06, 0.42, w, 0.1, 0.14, 0x8a9096);                                          // žleb
        RZ.tag(solid, 4, 0, () => {                                                                // strešniki
        if (o.roof === 1) F.g(roofGeo(0, 0.5), 0, H, -d / 2, rw, rh, rd, rc);
        else if (o.roof === 2) F.g(roofGeo(Math.min(0.5, rd / 2 / rw * 0.9), 0.5), 0, H, -d / 2, rw, rh, rd, rc);
        else { F.g(roofGeo(1.3 / rw, 1.3 / rd), 0, H, -d / 2, rw, rh, rd, 0x7d8791); F.g(roofGeo(Math.min(0.5, (rd - 2.6) / 2 / (rw - 2.6)), 0.5), 0, H + rh, -d / 2, rw - 2.6, 1.0, rd - 2.6, 0x6f7983); }
        });
        const nd = Math.floor(w / (lod ? 9 : 5.5)), sl = rh / (rd / 2);
        for (let i = 0; i < nd; i++) { const lx = -w / 2 + (i + 0.5) * w / nd; if (o.tur && Math.abs(lx - tx) < 2.6) continue;
          if (o.roof === 3) { F.b(lx, H + 0.35, -0.5, 1.4, 1.55, 1.3, trim); F.b(lx, H + 0.6, 0.14, 0.9, 1.05, 0.06, pick(GLASS)); F.b(lx, H + 1.9, -0.45, 1.6, 0.1, 1.5, 0x6f7983); }
          else if (o.roof === 1 || Math.abs(lx) < w / 2 - rd * 0.5) { const yb = H + sl * 1.9 - 0.1; F.b(lx, yb, -2.6, 1.5, 1.45, 2.2, wall); F.b(lx, yb + 0.35, -1.48, 0.95, 0.9, 0.06, pick(GLASS)); F.g(roofGeo(0.5, 0), lx, yb + 1.45, -2.6, 1.9, 0.6, 2.5, rc); } }
        const nch = lod ? 1 : 2;
        for (let i = 0; i < nch; i++) { const cx = (i ? -1 : 1) * rr(0.15, 0.32) * w, cz = -d / 2 - rr(-0.5, 1.6); RZ.tag(solid, 2, 0, () => F.b(cx, H + rh * 0.3, cz, 0.75, rh * 0.75 + 0.9, 0.75, 0xb5745a)); if (!lod && !i) { F.c(cx + 0.9, H + rh * 0.55, cz, 0.022, rh * 0.5 + 1.9, 0x6b7279, 4); for (let j = 0; j < 3; j++) F.b(cx + 0.9, H + rh * 1.05 + 1.5 + j * 0.26, cz, 0.9 - j * 0.2, 0.025, 0.025, 0x6b7279); } F.b(cx, H + rh * 1.05 + 0.9, cz, 0.92, 0.1, 0.92, 0x8a8f96); }
        if (o.roof !== 3) {   // drobnosti strehe (lasten generator): slemenjaki, zadnji žleb, strešna okna, sončne celice, snegobran, oddušnik
          const ix = o.roof === 2 ? Math.round(Math.min(0.5, rd / 2 / rw * 0.9) * 50) / 50 : 0, an = Math.atan(sl), rl = rw * (1 - 2 * ix) + (ix ? 0.3 : 0.04);
          const hw = q => rw * (0.5 - ix * (1 - q / (rd / 2)));                                    // polovična širina strešine na razdalji q od slemena
          const sky = (lx, q, back) => { const z = -d / 2 + (back ? -q : q), y = H + rh - sl * q, a = back ? -an : an; F.s(lx, y + 0.03, z, 0.98, 0.08, 1.36, 0x5f666d, a); F.s(lx, y + 0.06, z, 0.78, 0.08, 1.14, 0xa9cfe2, a); };
          if (rl > 0.8) F.b(0, H + rh - 0.07, -d / 2, rl, 0.17, 0.42, tint(rc, 0.74));
          F.b(0, H - 0.06, -d - 0.42, w, 0.1, 0.14, 0x8a9096);
          for (let i = 0; i < nd; i++) { const lx = -w / 2 + (i + 0.5) * w / nd + 0.3 * w / nd * (i % 2 ? -1 : 1), q = 0.3 * rd / 2, on = r2() < 0.7; if (!on || lod || (o.tur && Math.abs(lx - tx) < 3) || Math.abs(lx) + 0.6 > hw(q)) continue; sky(lx, q, false); }
          if (!lod) {
            const qb = 0.54 * rd / 2, lim = hw(qb) - 0.5;
            if (r2() < 0.32) { const np = Math.min(5, Math.floor(2 * lim / 1.06)); if (np >= 2) for (let i = 0; i < np; i++) F.s((i - (np - 1) / 2) * 1.06, H + rh - sl * qb + 0.07, -d / 2 - qb, 1.0, 0.05, 1.62, 0x2f4f86, -an); }
            else for (const s of [-1, 1]) if (r2() < 0.6 && 0.2 * w + 0.6 < hw(qb)) sky(s * 0.2 * w, qb, true);
            const qs = rd / 2 - 0.9, hs = Math.min(w / 2 - 0.3, hw(qs) - 0.4); if (hs > 1) { F.b(0, H + sl * 0.9 + 0.12, -0.5, 2 * hs, 0.05, 0.05, 0x6b7279); for (let x = -hs + 0.3; x < hs; x += 1.9) F.b(x, H + sl * 0.9 - 0.02, -0.5, 0.05, 0.16, 0.05, 0x6b7279); }
            const vx = q2(-0.09, 0.09) * w; if (Math.abs(vx) + 0.3 < hw(0.9)) { F.c(vx, H + rh - sl * 0.9 - 0.1, -d / 2 + 0.9, 0.08, 0.55, 0x8a8f96, 6); F.c(vx, H + rh - sl * 0.9 + 0.45, -d / 2 + 0.9, 0.13, 0.06, 0x6b7279, 6); }
          }
        }
      }
      if (o.tur) {   // vogalni stolpič
        F.c(tx, gh - 0.3, -0.3, 1.7, H - gh + 1.6, wall, 10); F.c(tx, gh - 0.6, -0.3, 1.86, 0.3, trim, 10); F.c(tx, H + 1.3, -0.3, 1.9, 0.26, trim, 10); F.c(tx, H + 1.56, -0.3, 2.0, 3.2, rc, 10, 0);
        for (let f = 1; f < n; f++) for (const a of [-0.9, 0, 0.9]) { const an = (o.tur === 'S' ? xs : -xs) * PI / 4 + a, q = F.sub(tx + Math.sin(an) * 1.62, -0.3 + Math.cos(an) * 1.62, an); q.b(0, gh + fh * (f - 1) + 0.9, 0, 0.8, 1.6, 0.1, pick(GLASS)); }
      }
      o.ph = ph; return H;
    }

    /* --- vrsta zgradb vzdolž roba pločnika (fn(s, t) → točka), sprednji vogali so na krivulji t = k · HJ --- */
    function rowS(fn, k, s0, s1, o, put) {
      const list = []; let s = s0, prev = null;
      while (s < s1 - 1e-6) { let w = rr(9.5, 15); const left = s1 - s; if (left - w < 8.5) w = left > 20 ? left / 2 : left; list.push([s, s + w]); s += w; }
      list.forEach(([a, b], i) => {
        const mid = (a + b) / 2, first = i === 0, last = i === list.length - 1, low = !!(o.low && mid > o.low[0] && mid < o.low[1]);
        const lod = o.lod && !(mid < 24 || (o.j1 && mid > o.len - 24)) ? 1 : 0, corner = (first && o.cS) || (last && o.cE);
        const st = low ? pick([1, 2, 2]) : pick([0, 0, 1, 1, 2, 3]), n = low ? pick([2, 2, 3]) : o.lod ? pick([2, 3, 3, 4]) : pick([3, 3, 4, 4, 5]);
        const sp = { n, st, lod, d: corner ? DEP - 0.05 : rr(11, 13), att: rr(0, 0.5), wall: pick(WALLS), trim: pick(TRIM), roofC: pick(ROOFS),
          roof: low || st === 2 ? 0 : st === 3 ? pick([3, 3, 2]) : st === 0 ? pick([1, 1, 2]) : pick([2, 1, 0]),
          sS: !!(first && o.ends && o.ends[0]), sE: !!(last && o.ends && o.ends[1]), tur: null };
        if (!low && !lod && sp.roof && rnd() < 0.7) sp.tur = first && o.cS ? 'S' : last && o.cE ? 'E' : null;
        const pv = prev; prev = sp;
        put(o.ps != null ? o.ps : mid, () => {
          const A = fn(a, k * HJ), B = fn(b, k * HJ);
          if ([A, B, { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2 }].some(q => ST.near(q.x, q.z, 11))) return;
          sp.H = building(A, B, k, sp);
          if (pv && pv.H) {   // požarni zid na stiku: zapre klin med hišama na loku
            let dl = Math.abs(sp.ph - pv.ph); if (dl > PI) dl = 2 * PI - dl; const am = Math.atan2(Math.sin(sp.ph) + Math.sin(pv.ph), Math.cos(sp.ph) + Math.cos(pv.ph)), dm = Math.min(sp.d, pv.d);
            frame(A.x, A.z, sideRy(am, k)).b(0, 0, -0.25 - (dm - 0.5) / 2, dm * dl + 0.36, Math.min(sp.H, pv.H) + 0.35, dm - 0.5, 0xd8d2c6);
          }
        });
      });
    }

    /* --- zelenje in oprema ulic (v zbirko trenutnega kosa) --- */
    function tree(x, z, s, y0) {
      y0 = y0 == null ? KH : y0; const g = pick(GREENS), B = [];   // enako zaporedje naključnih števil kot prej; obliko določi vrsta (realizem.js)
      for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, d = i ? rr(0.5, 1.2) * s : 0, r = rr(1.5, 2.1) * s * (i ? 0.85 : 1), yy = rr(3.0, 4.2) * s, k = rr(0.9, 1.18), rot = rnd() * 6; B.push([x + Math.cos(a) * d, y0 + yy, z + Math.sin(a) * d, r, k, rot]); }
      window.Realizem.tree({ mat: c.mat, tint, blob }, solid, x, y0, z, s, g, B, true);
    }
    function lamp(p, k) {   // svetilka na robu pločnika, roka sega nad cesto
      const F = frame(p.x, p.z, sideRy(p.a, k)); F.c(0, KH, 0, 0.16, 0.5, 0x8a9096, 6); F.c(0, KH, 0, 0.075, 7.4, COL.pole, 6, 0.7); F.b(0, KH + 7.3, 1.1, 0.1, 0.1, 2.3, COL.pole); F.b(0, KH + 7.2, 2.0, 0.36, 0.13, 0.85, 0xe9ecef); F.b(0, KH + 7.17, 2.0, 0.24, 0.04, 0.62, 0xfff3b8);
    }
    function furn(p, k, ty) {
      const F = frame(p.x, p.z, sideRy(p.a, k));
      if (ty === 0) { RZ.tag(solid, 9, 0, () => { F.b(0, KH + 0.42, 0, 1.7, 0.06, 0.46, 0x9a6b3f); F.s(0, KH + 0.74, -0.27, 1.7, 0.44, 0.05, 0x9a6b3f, -0.2); }); for (const s of [-0.7, 0.7]) { F.b(s, KH, 0, 0.06, 0.42, 0.4, 0x5b6770); F.b(s, KH + 0.62, 0.02, 0.05, 0.04, 0.44, 0x5b6770); F.b(s, KH + 0.42, 0.21, 0.05, 0.22, 0.04, 0x5b6770); } }   // klop z naslonom in ročaji
      else if (ty === 1) { F.c(0, KH, 0, 0.24, 0.78, 0x4f7d5a, 8); F.c(0, KH + 0.78, 0, 0.27, 0.05, 0x3a4046, 8); }
      else if (ty === 2) { F.b(0, KH, 0, 1.6, 0.5, 0.7, 0xb9b4a8); for (const s of [-0.4, 0.4]) F.bl(s, KH + 0.66, 0, 0.4, rnd() < 0.5 ? pick(GREENS) : pick([0xff6fa8, 0xffd23f, 0xff8a3c, 0xc66bff])); }
      else if (ty === 3) for (let i = -1; i <= 1; i++) { F.b(i * 0.7, KH, 0.3, 0.05, 0.8, 0.05, 0xaab1b8); F.b(i * 0.7, KH, -0.3, 0.05, 0.8, 0.05, 0xaab1b8); F.b(i * 0.7, KH + 0.8, 0, 0.05, 0.05, 0.65, 0xaab1b8); }
      else if (ty === 4) { F.c(0, KH, 0, 0.13, 0.62, COL.red, 7); F.c(0, KH + 0.62, 0, 0.15, 0.12, COL.red, 7, 0.5); }
      else if (ty === 5) { F.b(0, KH, 0, 0.5, 1.15, 0.42, COL.yellow); F.b(0, KH + 1.15, 0, 0.56, 0.06, 0.48, 0xd9a520); }
      else F.b(0, KH, 0, 1.1, 1.25, 0.42, 0xa9b3ae);
    }
    function head(F, lx, y, on) {
      F.b(lx, y, 0, 0.38, 1.08, 0.3, 0x30363c); const cols = [[0xff3b30, 0x6a2521], [0xffc21a, 0x6a5521], [0x2fe36a, 0x1f5a33]];
      for (let i = 0; i < 3; i++) { F.b(lx, y + 0.76 - i * 0.33, 0.16, 0.22, 0.22, 0.04, cols[i][i === on ? 0 : 1]); F.b(lx, y + 0.99 - i * 0.33, 0.24, 0.28, 0.03, 0.2, 0x30363c); }
    }
    function signal(p, on) {   // semafor ob vstopu v križišče: drog z roko nad dvema pasovoma, obrnjen proti prihajajočim
      const F = frame(p.x, p.z, PI / 2 - p.a); F.c(0, KH, 0, 0.2, 0.5, 0x8a9096, 8); F.c(0, KH, 0, 0.075, 6.3, 0x6b7279, 8); F.b(-4.1, KH + 6.1, 0, 8.3, 0.14, 0.14, 0x6b7279);
      head(F, 0, KH + 2.35, on); head(F, -4.75, KH + 4.95, on); head(F, -8.05, KH + 4.95, on);
    }
    function shelter(p, k) {   // postajališče: nadstrešek s klopjo in tablo brez napisa
      const F = frame(p.x, p.z, sideRy(p.a, k));
      for (const s of [-2.05, 2.05]) { F.c(s, KH, -0.62, 0.05, 2.4, 0x6b7279, 6); F.c(s, KH, 0.55, 0.05, 2.4, 0x6b7279, 6); }
      F.b(0, KH + 2.4, 0, 4.5, 0.1, 1.75, 0x2f8bf2); F.b(0, KH + 2.5, 0, 4.3, 0.04, 1.55, 0xdfe6ea); F.b(0, KH + 0.25, -0.62, 4.0, 1.95, 0.05, 0xbfe3f5, glass); F.b(-2.05, KH + 0.25, 0, 0.05, 1.95, 1.1, 0xbfe3f5, glass);
      F.b(2.05, KH + 0.3, 0, 0.08, 1.9, 1.1, 0xf4f1ea); for (let i = 0; i < 3; i++) F.b(2.1, KH + 0.6 + i * 0.5, 0, 0.03, 0.3, 0.8, [0x2f8bf2, 0xffc61a, 0x3cc45a][i]);
      F.b(0, KH + 0.45, -0.3, 3.2, 0.06, 0.42, 0x9a6b3f); for (const s of [-1.4, 1.4]) F.b(s, KH, -0.3, 0.06, 0.45, 0.38, 0x5b6770);
    }
    const disc = (bt, x, z, r, col, y, n) => { const pts = []; n = n || 10; for (let i = 0; i < n; i++) pts.push([x + Math.cos(i / n * 2 * PI) * r, z + Math.sin(i / n * 2 * PI) * r]); gq(bt, pts, col, y); };
    const poly = (bt, fr, s, t, pts, col, y) => gq(bt, pts.map(q => { const p = fr(s + q[0], t + q[1]); return [p.x, p.z]; }), col, y == null ? 0.02 : y);

    /* --- drobne podrobnosti tal (drobno.js; lasten generator r2): rešetka drevesne jame, kos ulice --- */
    const dm = (b, fn, s, t, ls, lt, col, y) => { const p = fn(s, t); DR.rc(b, p.x, p.z, ls, lt, p.a, col, y); };
    const dln = (b, fn, pts, w, col, y) => DR.line(b, pts.map(q => { const p = fn(q[0], q[1]); return [p.x, p.z]; }), w, col, y);
    function pit(p) {   // litoželezna rešetka okoli debla: okvir iz štirih polj in reže
      if (!GP) return; const cs = Math.cos(p.a), sn = Math.sin(p.a), Wp = (a, b) => [p.x + a * cs - b * sn, p.z + a * sn + b * cs], y = KH + 0.014;
      for (let i = 0; i < 4; i++) { const r = (a, b) => i === 0 ? Wp(a, b) : i === 1 ? Wp(-b, a) : i === 2 ? Wp(-a, -b) : Wp(b, -a);
        DR.q(GP.f, [r(-0.8, 0.8), r(0.8, 0.8), r(0.42, 0.42), r(-0.42, 0.42)], 0x7b8085, y);
        for (const e of [-0.4, -0.13, 0.13, 0.4]) DR.q(GP.d, [r(e * 1.5 - 0.03, 0.75), r(e * 1.5 + 0.03, 0.75), r(e + 0.025, 0.47), r(e - 0.025, 0.47)], MUL(0.5), y + 0.003); }
    }
    function sdet(at, o, len, u0, u1, p0, p1) {
      const d = GP.d, f = GP.f, Y = 0.027, YP = KH + 0.017, A0 = Math.max(u0, 0), A1 = Math.min(u1, len); if (A1 - A0 < 2) return;
      for (const t of LANE) { for (const e of [-0.8, 0.8]) rb(d, at, A0, A1, t + e - 0.27, t + e + 0.27, MUL(0.94), Y, 5); rb(d, at, A0, A1, t - 0.15, t + 0.15, MUL(0.965), Y, 5); }   // kolesnice in sled kapljanja sredi pasu
      for (let s = A0 + q2(2, 8); s < A1 - 3; s += q2(6, 13)) {                                    // zalite razpoke
        const lon = r2() < 0.55, th0 = lon ? 0 : (r2() < 0.5 ? 1 : -1) * PI / 2, l = lon ? q2(3, 9) : q2(2, 6); let ss = s, t = q2(-6.2, 6.2), th = th0; const pts = [[ss, t]];
        for (let e = 0; e < l; e += 0.7) { th += (r2() - 0.5) * 0.9; th += (th0 - th) * 0.25; ss += Math.cos(th) * 0.7; t += Math.sin(th) * 0.7; if (Math.abs(t) > 6.5 || ss < 0.3 || ss > len - 0.3) break; pts.push([ss, t]); }
        if (pts.length > 1) dln(d, at, pts, 0.055, MUL(0.62), Y + 0.002);
      }
      for (const k of [-1, 1]) {
        rb(d, at, A0, A1, k * 8.02, k * 8.46, MUL(0.9), Y, 5);                                     // umazanija ob muldi
        rb(d, at, A0, A1, k * (HW + 0.3), k * (HW + 0.75), MUL(0.93), YP, 5); rb(d, at, A0, A1, k * (HW + 0.75), k * (HW + 0.79), MUL(0.78), YP + 0.001, 5);   // pas plošč ob robniku
        rb(d, at, A0, A1, k * (HJ - 0.4), k * HJ, MUL(0.9), YP, 5);                                // umazan pas ob fasadah
        for (let s = Math.ceil(A0) + 0.5; s < A1; s += 1) dm(d, at, s, k * (HW + 0.15), 0.03, 0.3, MUL(0.72), YP);          // stiki robnikov
        for (let s = Math.ceil(A0 / 4) * 4 + 2; s < A1; s += 4) dm(d, at, s, k * (HW + 2.65), 0.04, 3.72, MUL(0.85), YP);   // prečni stiki tlaka
        if (o.cyc !== k) for (let s = A0 + q2(3, 12); s < A1 - 1; s += q2(11, 19)) { const p = at(s, k * q2(11.5, 12.1)); DR.cover(GP, p.x, p.z, p.a, r2() < 0.5 ? 0.5 : 0.36, r2() < 0.3, KH + 0.013); }   // pokrovi jaškov na pločniku
        for (let s = A0 + q2(5, 20); s < A1 - 3; s += q2(18, 30)) { const l = q2(1.2, 2.8), t0 = q2(11.2, 11.7), w = q2(0.8, 1.5); rb(d, at, s, s + l, k * t0, k * (t0 + w), MUL(q2(0.88, 0.94)), YP, 3);
          dln(d, at, [[s, k * t0], [s + l, k * t0], [s + l, k * (t0 + w)], [s, k * (t0 + w)], [s, k * t0]], 0.035, MUL(0.8), YP + 0.001); }                              // zamenjane plošče
        for (let s = Math.max(A0, p0) + q2(1, 5); s < Math.min(A1, p1) - 1; s += q2(4, 9)) { const p = at(s, k * q2(7.3, 7.9)); DR.blot(d, p.x, p.z, q2(0.2, 0.45), 0.84, r2, Y + 0.001); }   // oljni madeži v parkirnem pasu
        for (let s = 9; s < len - 5; s += 24) if (s >= A0 && s < A1) { const p = at(s, k * (HW - 0.19)), cs = Math.cos(p.a), sn = Math.sin(p.a);                   // reže rešetk in vlažen kolobar
          for (let i = -2; i <= 2; i++) DR.rc(f, p.x + cs * i * 0.11, p.z + sn * i * 0.11, 0.03, 0.26, p.a, 0x8d9297, 0.024); const q = at(s, k * (HW - 0.95)); disc(d, q.x, q.z, 0.85, MUL(0.9), Y, 9); }
      }
    }

    /* --- ulica: vozišče, pločnika, robniki, mulde, črte, parkirna pasova, oprema in vrste hiš --- */
    function street(Sx, o) {
      const at = Sx.at, len = Sx.len, dead = !o.j1, ext = dead ? SW : 0, items = [], put = (s, fn) => items.push([s, fn]);
      const a0 = 6.2, a1 = dead ? len - 1 : len - 6.2, p0 = 13, p1 = len - (dead ? 3 : 13);
      rbL(flatA, at, 0, len, -HW, HW);
      for (const k of [-1, 1]) {
        rbL(flatP, at, 0, len + ext, k * HW, k * PW);
        for (let s = 0; s < len - 1e-6; s += 2.5) { const s2 = Math.min(len, s + 2.5), c0 = at(s, 0); vq(at(s, k * HW), at(s2, k * HW), 0, KH, KERB, c0.x, c0.z); }
        rb(fill, at, 0, len, k * HW, k * (HW + 0.3), KTOP, KH + 0.006);                           // robnik
        rb(fill, at, 0, len, k * (HW - 0.34), k * HW, 0x8b8f95, 0.012);                           // mulda
        for (let s = 9; s < len - 5; s += 24) mark(paint, at, s, k * (HW - 0.19), 0.62, 0.32, 0x4a4f55, 0.021);   // rešetke
        /* parkirni pas iz kock, črta, ločnice mest, parkirani avti */
        const bus = o.bus && o.bus[0] === k ? o.bus : null, rng = bus ? [[p0, bus[1]], [bus[2], p1]] : [[p0, p1]];
        for (const [r0, r1] of rng) { if (r1 - r0 < 6) continue; const nb = Math.max(1, Math.floor((r1 - r0) / 6.2)), bl = (r1 - r0) / nb;
          rbL(flatS, at, r0, r1, k * 6.6, k * (HW - 0.34)); rb(paint, at, r0, r1, k * 6.6 - 0.05, k * 6.6 + 0.05, COL.line);
          for (let i = 0; i <= nb; i++) { mark(paint, at, r0 + i * bl, k * 7.58, 0.1, 1.85, COL.line);
            if (i < nb && rnd() < (o.lod ? 0.42 : 0.55)) { const p = at(r0 + (i + 0.5) * bl, k * 7.62); M.PARKED.push({ x: p.x, z: p.z, a: p.a + (k < 0 ? PI : 0), r: rnd(), r2: rnd() }); } } }
        if (bus) {   // postajališče: rumena oznaka (brez napisa), nadstrešek, znak
          rb(paint, at, bus[1], bus[2], k * 6.6 - 0.06, k * 6.6 + 0.06, COL.yellow); for (const s of [bus[1], bus[2]]) mark(paint, at, s, k * 7.58, 0.12, 1.85, COL.yellow);
          for (let s = bus[1] + 0.6, i = 0; s + 2.2 < bus[2]; s += 2.2, i++) poly(paint, at, s, 0, i % 2 ? [[0, k * 6.8], [0.14, k * 6.8], [2.2, k * 8.3], [2.06, k * 8.3]] : [[0, k * 8.3], [0.14, k * 8.3], [2.2, k * 6.8], [2.06, k * 6.8]], COL.yellow);
          put((bus[1] + bus[2]) / 2, () => { shelter(at((bus[1] + bus[2]) / 2, k * 11.9), k); const q = at(bus[1] + 1.5, k * 9.5); roadSign(4, q.x, q.z, q.a + PI, 2.5, 0.7); });
        }
        if (o.cyc === k) { rb(fill, at, 7, len - 7, k * 11.55, k * 12.95, 0xb8695a, KH + 0.006); rb(paint, at, 7, len - 7, k * 11.5, k * 11.6, COL.line, KH + 0.012); for (let s = 12; s < len - 12; s += 6) mark(paint, at, s, k * 12.25, 1.6, 0.1, COL.line, KH + 0.012); }
        if (o.hedge && o.hedge[0] === k) for (let s = o.hedge[1]; s < o.hedge[2]; s += 2) put(s, () => { const p = at(s + 1, k * 14.5); const hc = tint(0x4f9a3a, rr(0.92, 1.1)); RZ.tag(solid, 1, 0, () => box(solid, p.x, 0, p.z, 2.06, 1.1, 0.8, hc, -p.a)); });   // strižena živa meja
        /* drevesa v jamah, svetilke, oprema */
        const tS = o.lod ? 18 : 14, inBus = s => bus && s > bus[1] - 2 && s < bus[2] + 2;
        for (let s = 11, i = 0; s < len + ext - 4; s += tS, i++) {
          if (!inBus(s)) put(s, () => { const p = at(s, k * 10.3); rect(paint, p.x, p.z, 1.5, 1.5, 0x6b5a48, -p.a, KH + 0.012); pit(p); tree(p.x, p.z, rr(0.72, 0.95)); });
          const s2 = s + tS / 2; if (s2 > len + ext - 3 || inBus(s2)) continue;
          if ((i + (k > 0 ? 1 : 0)) % 2 === 0) put(s2, () => lamp(at(s2, k * (HW + 0.75)), k));
          else if (o.cyc !== k && rnd() < 0.85) { const ty = Math.floor(rnd() * 7); put(s2, () => furn(at(s2, k * (ty === 4 ? 9.6 : 12.5)), k, ty)); }
        }
        if (o.lim && o.lim === k) put(16, () => { const q = at(16, k * 9.5); roadSign(5, q.x, q.z, q.a + PI, 2.6, 0.72); });
        if (!o.lod) put(p0 + 2, () => { const q = at(p0 - 1, k * 9.5); roadSign(6, q.x, q.z, q.a + (k > 0 ? PI : 0), 2.4, 0.6); });
      }
      /* črte: dvojna sredinska, ločilne črte pasov */
      const cut = (g, f) => { let s = a0; for (const [u, v] of (g || []).concat([[a1, a1]])) { if (u > s) f(s, Math.min(u, a1)); s = Math.max(s, v); } };
      cut(o.gapC, (u, v) => { for (const t of [-0.13, 0.13]) rb(paint, at, u, v, t - 0.06, t + 0.06, COL.line); });
      cut(o.gapD, (u, v) => { for (const t of [-3.3, 3.3]) for (let s = u + 1.5; s + 3 < v; s += 9) rb(paint, at, s, s + 3, t - 0.06, t + 0.06, COL.line, 0.02, 3); });
      /* obrabljen asfalt: zaplate, prečni prekopi, pokrovi jaškov */
      for (let i = 0; 10 + 22 * i + 17 < len - 8; i++) { const s = 10 + 22 * i + rr(0, 10), l = rr(2.5, 7), w = rr(0.9, 2.6), t = i % 2 ? rr(-6.4, -0.5 - w) : rr(0.5, 6.4 - w);
        rb(fill, at, s, s + l, t, t + w, pick([0x43464b, 0x3d4045, 0x5c5f65, 0x52555b]), 0.008, 3);
        if (i && rnd() < 0.45) rb(fill, at, 22 * i + 7, 22 * i + 7.9, -6.5, 6.5, 0x44474c, 0.008, 9);
        const p = at(22 * i + 3 + rr(0, 1.5), pick([-4.95, -1.65, 1.65, 4.95]) + rr(-0.5, 0.5)); if (i) disc(paint, p.x, p.z, 0.4, 0x383b40, 0.021); }
      if (dead) {   // slepi konec: ploščad, robnik, stebrički, zaključna vrsta hiš
        rbL(flatP, at, len, len + SW, -HW, HW); const c0 = at(len - 3, 0); vq(at(len, -HW), at(len, HW), 0, KH, KERB, c0.x, c0.z); rb(fill, at, len, len + 0.3, -HW, HW, KTOP, KH + 0.006, 30);
        put(len, () => { for (let t = -6; t <= 6; t += 6) { const p = at(len + 0.9, t); cyl(solid, p.x, KH, p.z, 0.09, 0.85, 0x6b7279, 6); } const q = at(len + 2.6, 0); furn(q, 1, 2); tree(at(len + 2.6, -5).x, at(len + 2.6, -5).z, 0.85); tree(at(len + 2.6, 5).x, at(len + 2.6, 5).z, 0.85); });
        rowS((s, t) => at(len + SW - (t + HJ), s - 24), -1, 0, 48, { lod: 1, len: 1e9, ps: len + ext }, put);
      }
      for (const r of o.rows) rowS(at, r[0], r[1], r[2], Object.assign({ lod: o.lod, len, j1: o.j1 }, r[3] || {}), put);
      const ns = Math.max(1, Math.round((len + ext) / 62));
      for (let g = 0; g < ns; g++) chunk(() => { for (const [s, fn] of items) if (Math.min(ns - 1, Math.max(0, Math.floor(s / (len + ext) * ns))) === g) fn(); sdet(at, o, len, g * (len + ext) / ns, (g + 1) * (len + ext) / ns, p0, p1); });
    }

    /* --- križišče: kvadrat asfalta, zaobljeni vogali pločnika, prehodi, črte ustavljanja, semaforji --- */
    function corner(cx, cz, sx, sz, tx, tz) {
      let p0 = null, q0 = null;
      for (let i = 0; i <= 8; i++) { const f = i / 8 * PI / 2, p = { x: cx - sx * SW * Math.cos(f), z: cz - sz * SW * Math.sin(f) }, q = { x: cx - sx * (SW - 0.3) * Math.cos(f), z: cz - sz * (SW - 0.3) * Math.sin(f) };
        if (p0) { tri(flatP, cx, cz, p0.x, p0.z, p.x, p.z); vq(p0, p, 0, KH, KERB, tx, tz); gq(fill, [[p0.x, p0.z], [p.x, p.z], [q.x, q.z], [q0.x, q0.z]], KTOP, KH + 0.006); }
        if (GP) DR.line(GP.d, [[p.x, p.z], [q.x, q.z]], 0.03, MUL(0.72), KH + 0.017);
        if (i === 2 || i === 4 || i === 6) cyl(solid, cx - sx * (SW - 0.7) * Math.cos(f), KH, cz - sz * (SW - 0.7) * Math.sin(f), 0.09, 0.85, 0x6b7279, 6);
        p0 = p; q0 = q; }
    }
    const ARW = { S: [[[0, -0.12], [-2.2, -0.12], [-2.2, 0.12], [0, 0.12]], [[-2.2, -0.45], [-3.5, 0], [-2.2, 0.45]]],
      L: [[[0, -0.12], [-2.2, -0.12], [-2.2, 0.12], [0, 0.12]], [[-1.96, 0.12], [-2.2, 0.12], [-2.2, 1.0], [-1.96, 1.0]], [[-1.5, 1.0], [-2.66, 1.0], [-2.08, 1.9]]],
      R: [[[0, -0.12], [-2.2, -0.12], [-2.2, 0.12], [0, 0.12]], [[-1.96, -0.12], [-2.2, -0.12], [-2.2, -1.0], [-1.96, -1.0]], [[-1.5, -1.0], [-2.66, -1.0], [-2.08, -1.9]]] };
    function junction(j, arms, o) {
      o = o || {}; rectL(flatA, j.x - HJ, j.x + HJ, j.z - HJ, j.z + HJ);
      chunk(() => {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (!(o.mouth && sz < 0)) corner(j.x + sx * HJ, j.z + sz * HJ, sx, sz, j.x, j.z);
        disc(paint, j.x + 2.1, j.z - 1.7, 0.42, 0x383b40, 0.021);
        { const d = GP.d, Y = 0.027, inJ = (x, z) => Math.abs(x - j.x) < HJ - 0.4 && Math.abs(z - j.z) < HJ - 0.4;   // kolesnice naravnost in v lokih zavijanja, razpoke, zaplata, pokrov
          for (const t of LANE) for (const e of [-0.8, 0.8]) { DR.rc(d, j.x, j.z + t + e, 2 * HJ, 0.54, 0, MUL(0.96), Y); DR.rc(d, j.x + t + e, j.z, 2 * HJ, 0.54, PI / 2, MUL(0.96), Y); }
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const r of [HJ - 4.95 - 0.8, HJ - 4.95 + 0.8]) { const pts = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; pts.push([j.x + sx * (HJ - r * Math.cos(a)), j.z + sz * (HJ - r * Math.sin(a))]); } DR.line(d, pts, 0.5, MUL(0.95), Y + 0.001); }
          for (let i = 0; i < 4; i++) DR.crack(d, j.x + q2(-9, 9), j.z + q2(-9, 9), q2(0, 6.28), q2(3, 8), r2, MUL(0.62), Y + 0.002, inJ);
          const px = j.x + q2(-8, 4), pz = j.z + q2(-8, 4), pl = q2(2.5, 5), pw = q2(1.2, 2.4); DR.rc(d, px, pz, pl, pw, 0, MUL(0.9), Y); DR.line(d, [[px - pl / 2, pz - pw / 2], [px + pl / 2, pz - pw / 2], [px + pl / 2, pz + pw / 2], [px - pl / 2, pz + pw / 2], [px - pl / 2, pz - pw / 2]], 0.06, MUL(0.68), Y + 0.001);
          DR.cover(GP, j.x - 3.4, j.z + 2.9, 0, 0.6, false, 0.022); }
        for (const A of arms) { const fr = A.fr;
          for (let t = -8; t <= 8.01; t += 1) mark(paint, fr, 2.7, t, 3.0, 0.5, COL.line);              // prehod za pešce
          for (const t of [-9.6, 9.6]) mark(fill, fr, 2.7, t, 3.0, 0.7, 0xe3c85a, KH + 0.008);           // taktilne plošče
          if (A.yield) for (let t = -6.2; t < -0.4; t += 0.8) poly(paint, fr, 5.6, t, [[0, -0.28], [0, 0.28], [-0.62, 0]], COL.line);
          else rb(paint, fr, 5.0, 5.45, -6.5, -0.3, COL.line, 0.02, 9);                                 // črta ustavljanja
          if (!o.noSig) signal(fr(5.7, -9.7), A.green ? 2 : 0);
          const q = fr(8.4, -9.4); roadSign(A.sign != null ? A.sign : 3, q.x, q.z, q.a, 2.5, 0.72);
          if (A.route) { const tn = A.route; for (const pp of ARW.S) poly(paint, fr, 12.6, tn === 'R' ? -1.65 : -4.95, pp, COL.line); for (const pp of ARW[tn]) poly(paint, fr, 12.6, tn === 'R' ? -4.95 : -1.65, pp.map(q2 => [q2[0], -q2[1]]), COL.line); }
        }
        if (o.mouth) o.mouth();
      });
    }
    const arm = (fr, o) => Object.assign({ fr }, o || {});

    /* --- ulice --- */
    const sF = 500 - (S.a.len - 48 + S.b.len + S.c.len + 3 * PI / 2 * HJ);                              // cilj na ulici 4
    const E2 = { ends: [1, 1], cS: 1, cE: 1 }, E1 = { ends: [1, 0], cS: 1 }, X = (a, b) => Object.assign({}, a, b);
    street(S.w0, { lod: 1, hedge: [1, 1, 29], rows: [[1, 30, S.w0.len + SW, { ends: [1, 0] }], [-1, 0, S.w0.len + SW, E1]] });
    street(S.s0, { lod: 1, rows: [[1, DEP, S.s0.len + SW], [-1, DEP, S.s0.len + SW]] });
    street(S.a, { j1: 1, lim: 1, gapD: [[22, 51]], gapC: [[47.6, 48.4]], rows: [[1, 0, S.a.len, E2], [-1, 0, S.a.len, X(E2, { low: [S.a.len - 36, S.a.len] })]] });
    street(S.n1, { lod: 1, rows: [[1, DEP, S.n1.len + SW], [-1, DEP, S.n1.len + SW]] });
    street(S.b, { j1: 1, bus: [1, 34, 56], rows: [[1, DEP, S.b.len - 32, { ends: [0, 1] }], [-1, DEP, S.b.len - DEP]] });
    street(S.n, { j1: 1, lod: 1, rows: [[1, 0, S.n.len, E2], [-1, 0, S.n.len, E2]] });
    street(S.w2, { lod: 1, rows: [[1, 32, S.w2.len + SW, { ends: [1, 0] }], [-1, 0, S.w2.len + SW, E1]] });
    street(S.s2, { lod: 1, rows: [[1, DEP, S.s2.len + SW], [-1, DEP, S.s2.len + SW]] });
    street(S.c, { j1: 1, cyc: -1, lim: 1, rows: [[1, 0, S.c.len, X(E2, { low: [S.c.len - 36, S.c.len] })], [-1, 0, S.c.len, E2]] });
    street(S.e3, { lod: 1, rows: [[1, 0, S.e3.len + SW, E1], [-1, 0, S.e3.len + SW, E1]] });
    street(S.s3, { lod: 1, rows: [[1, DEP, S.s3.len + SW], [-1, DEP, S.s3.len + SW]] });
    street(S.d, { j1: 1, gapD: [[sF - 1.5, sF + 3]], gapC: [[sF - 1.5, sF + 3]], rows: [[1, DEP, S.d.len - DEP], [-1, DEP, S.d.len - DEP]] });
    street(S.n4, { lod: 1, rows: [[1, DEP, S.n4.len + SW], [-1, DEP, S.n4.len + SW]] });
    street(S.e4, { lod: 1, rows: [[1, 0, S.e4.len + SW, X(E1, { low: [0, 24] })], [-1, 0, S.e4.len + SW, E1]] });

    /* --- križišča --- */
    junction(J[0], [arm(S.w0.from, { sign: 1 }), arm(S.s0.from, { sign: 2, yield: 1 }), arm(S.a.from, { sign: 1 })], { noSig: 1, mouth() {
      for (const sx of [-1, 1]) {   // izvoz s steze (±6 m): pločnik ob ustju z zaobljenim vogalom
        const x6 = EX + sx * 6, xc = EX + sx * 10.5, xo = EX + sx * HJ;
        rectL(flatP, xc, xo, EZ, EZ + SW); rectL(flatP, x6, xo, EZ - 8, EZ); corner(xc, EZ, sx, -1, EX, EZ + 6);
        vq({ x: x6, z: EZ - 8 }, { x: x6, z: EZ }, 0, KH, KERB, EX, EZ - 4); vq({ x: x6, z: EZ - 8 }, { x: xo, z: EZ - 8 }, -0.06, KH, KERB, EX + sx * 9, EZ - 30);
        gq(fill, [[x6, EZ - 8], [x6 + sx * 0.3, EZ - 8], [x6 + sx * 0.3, EZ], [x6, EZ]], KTOP, KH + 0.006);
        for (let u = ST.L2 - 44, i = 0; u < ST.L2 - 9; u += 2, i++) { const p = ST.pose(u, sx * 7.3, 1); box(solid, p.x, p.y - 0.03, p.z, 1.94, 0.8, 0.45, (i + (sx > 0 ? 1 : 0)) % 2 ? COL.white : COL.red, -Math.atan2(p.f.z, p.f.x)); }
        tree(EX + sx * 11.6, EZ - 5.2, 0.8);
      }
      for (let x = -5; x <= 5.01; x += 1) rect(paint, EX + x, EZ + 2.3, 0.5, 3.0, COL.line);            // prehod čez ustje
      roadSign(0, EX - 7.4, EZ - 3.2, -PI / 2, 2.6, 0.9); roadSign(3, EX + 7.4, EZ - 1.0, -PI / 2, 2.5, 0.7);
    } });
    junction(J[1], [arm(S.a.to, { green: 1, route: 'R' }), arm(S.n1.from), arm(S.b.from), arm(S.n.from, { green: 1 })]);
    junction(J[2], [arm(S.b.to, { green: 1, route: 'L' }), arm(S.w2.from), arm(S.s2.from, { green: 1 }), arm(S.c.from)]);
    junction(J[3], [arm(S.c.to, { green: 1, route: 'L' }), arm(S.e3.from, { green: 1 }), arm(S.s3.from), arm(S.d.from)]);
    junction(J[4], [arm(S.d.to, { green: 1, route: 'L' }), arm(S.n4.from, { green: 1 }), arm(S.e4.from), arm(S.n.to)]);

    /* --- trg s fontano ob križišču J2 (severozahodni vogal), dvorišče v bloku med ulicami --- */
    { const x1 = J[2].x - HJ, z1 = J[2].z - HJ, x0 = x1 - 33, z0 = z1 - 33, px = x1 - 16.5, pz = z1 - 16.5; rectL(flatP, x0, x1, z0, z1);
      chunk(() => {
        cyl(solid, px, KH, pz, 3.2, 0.5, 0xcfc9bc, 20); cyl(solid, px, KH + 0.42, pz, 2.85, 0.1, 0x6fc3e8, 20); cyl(solid, px, KH, pz, 0.5, 1.5, 0xcfc9bc, 10, 0.7); cyl(solid, px, KH + 1.5, pz, 1.0, 0.22, 0xcfc9bc, 14, 1.3); cyl(solid, px, KH + 1.66, pz, 1.1, 0.08, 0x8fd3f0, 14); blob(solid, px, KH + 2.05, pz, 0.25, 0.4, 0.25, 0xbfe9fa, 0);
        for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; furn({ x: px + Math.cos(a) * 6.2, z: pz + Math.sin(a) * 6.2, a: a + PI / 2 }, 1, 0); furn({ x: px + Math.cos(a + 0.5) * 6.4, z: pz + Math.sin(a + 0.5) * 6.4, a: a + PI / 2 }, 1, 1); }
        for (let i = 0; i < 6; i++) { tree(x0 + 2.5, z0 + 3 + i * 5.4, rr(0.85, 1.05)); if (i < 5) tree(x0 + 8 + i * 5.2, z0 + 2.5, rr(0.85, 1.05)); }
        for (const [dx, dz] of [[-9, 9], [9, -9], [-9, -9]]) furn({ x: px + dx, z: pz + dz, a: 0 }, 1, 2);
        disc(paint, px, pz, 5.2, 0xd9cdb8, KH + 0.012, 20);
        { const d = GP.d, y = KH + 0.017, ring = (r0, r1, m) => { for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, b = (i + 1) / 20 * 2 * PI; DR.q(d, [[px + Math.cos(a) * r0, pz + Math.sin(a) * r0], [px + Math.cos(b) * r0, pz + Math.sin(b) * r0], [px + Math.cos(b) * r1, pz + Math.sin(b) * r1], [px + Math.cos(a) * r1, pz + Math.sin(a) * r1]], MUL(m), y); } };   // tlak trga: mreža stikov, obroča okoli fontane, žarki, rešetke
          for (let i = 1; i < 11; i++) { if (Math.abs(x0 + i * 3 - px) > 5.4) DR.rc(d, x0 + i * 3, (z0 + z1) / 2, 33, 0.05, PI / 2, MUL(0.86), y); else for (const s of [-1, 1]) DR.rc(d, x0 + i * 3, pz + s * 10.95, 11.1, 0.05, PI / 2, MUL(0.86), y);
            if (Math.abs(z0 + i * 3 - pz) > 5.4) DR.rc(d, (x0 + x1) / 2, z0 + i * 3, 33, 0.05, 0, MUL(0.86), y); else for (const s of [-1, 1]) DR.rc(d, px + s * 10.95, z0 + i * 3, 11.1, 0.05, 0, MUL(0.86), y); }
          ring(5.2, 5.42, 0.82); ring(3.2, 3.75, 0.88); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + 0.13; DR.line(d, [[px + Math.cos(a) * 3.75, pz + Math.sin(a) * 3.75], [px + Math.cos(a) * 5.2, pz + Math.sin(a) * 5.2]], 0.045, MUL(0.84), y); }
          for (const [dx, dz] of [[-12, 4], [5, 12], [12, -6]]) DR.gully(GP, px + dx, pz + dz, 0, KH + 0.013, 0.8); }
      });
      const cx = (J[1].x + J[4].x) / 2, cz = (J[1].z + J[2].z) / 2;
      chunk(() => { const tp = []; for (let i = 0; i < 22; i++) { const x = cx + rr(-38, 38), z = cz + rr(-30, 30); tp.push([x, z]); tree(x, z, rr(0.9, 1.25), 0); }
        /* dvorišče med bloki (lasten generator): peščeni poti, tlakovan krog, žive meje, klopi, koša brez napisov, gredice, košeni pasovi */
        const g0 = -0.06, f = GP.f, d = GP.d, free = (x, z, r) => !tp.some(q => Math.hypot(q[0] - x, q[1] - z) < r);
        for (let i = -6; i <= 6; i++) DR.rc(d, cx, cz + i * 4.6, 78, 2.3, 0, MUL(0.95), g0 + 0.012);
        DR.rc(f, cx, cz, 76, 2.2, 0, 0xcfc4ab, g0 + 0.02); DR.rc(f, cx, cz, 58, 2.2, PI / 2, 0xcfc4ab, g0 + 0.02);
        for (const e of [-1.1, 1.1]) { DR.rc(d, cx, cz + e, 76, 0.1, 0, MUL(0.78), g0 + 0.03); DR.rc(d, cx + e, cz, 58, 0.1, PI / 2, MUL(0.78), g0 + 0.03); }
        const ring = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; ring.push([cx + Math.cos(a) * 4.6, cz + Math.sin(a) * 4.6]); } DR.q(f, ring, 0xb9b3a6, g0 + 0.03);
        for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; DR.line(d, [[cx + Math.cos(a) * 1.2, cz + Math.sin(a) * 1.2], [cx + Math.cos(a) * 4.6, cz + Math.sin(a) * 4.6]], 0.04, MUL(0.84), g0 + 0.036); }
        DR.line(d, ring.concat([ring[0]]), 0.12, MUL(0.76), g0 + 0.036);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          RZ.tag(solid, 1, 0, () => { box(solid, cx + sx * 7.2, g0, cz + sz * 1.75, 8, 0.75, 0.7, GREENS[1]); box(solid, cx + sx * 1.75, g0, cz + sz * 6.6, 0.7, 0.75, 6.6, GREENS[1]); });
          const bx = cx + sx * 3.9, bz = cz + sz * 3.9; if (free(bx, bz, 1.6)) { const F = frame(bx, bz, Math.atan2(-sx, -sz));
            RZ.tag(solid, 9, 0, () => { F.b(0, g0 + 0.42, 0, 1.7, 0.06, 0.46, 0x9a6b3f); F.s(0, g0 + 0.74, -0.27, 1.7, 0.44, 0.05, 0x9a6b3f, -0.2); }); for (const e of [-0.7, 0.7]) F.b(e, g0, 0, 0.06, 0.42, 0.4, 0x5b6770); }
          const fx = cx + sx * q2(14, 26), fz = cz + sz * q2(6, 14); if (free(fx, fz, 2.2)) { cyl(solid, fx, g0, fz, 1.5, 0.22, 0xb9b4a8, 10); cyl(solid, fx, g0 + 0.22, fz, 1.3, 0.05, 0x6b5a48, 10);
            for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + q2(0, 1); blob(solid, fx + Math.cos(a) * 0.75, g0 + 0.42, fz + Math.sin(a) * 0.75, 0.42, 0.26, 0.42, [0xff6fa8, 0xff8a3c, 0xc66bff, 0xf4f1ea][Math.floor(r2() * 4)], q2(0, 6)); } blob(solid, fx, g0 + 0.5, fz, 0.5, 0.34, 0.5, GREENS[2 % GREENS.length], q2(0, 6)); }
        }
        for (const sx of [-1, 1]) { cyl(solid, cx + sx * 5.4, g0, cz + sx * 1.5, 0.24, 0.78, 0x4f7d5a, 8); cyl(solid, cx + sx * 5.4, g0 + 0.78, cz + sx * 1.5, 0.27, 0.05, 0x3a4046, 8); }
      });
    }

    /* --- štart in cilj dirke: portala natanko 500 m narazen, štartna mesta, ciljna šahovnica --- */
    const R = (s, t) => M.at(s, t);
    function gantry(d, txt, lit) {
      const p = M.at(d, 0), h = 6.6, ry = -p.a, sg = (h - 0.18) / 7;
      for (const k of [-1, 1]) { const q = M.at(d, k * 10.4); box(solid, q.x, KH, q.z, 1.0, 0.18, 1.0, 0x9aa0a6, ry); for (let i = 0; i < 7; i++) box(solid, q.x, KH + 0.18 + i * sg, q.z, 0.46, sg, 0.46, i % 2 ? COL.white : COL.red, ry); }
      box(solid, p.x, KH + h, p.z, 0.5, 1.25, 21.3, 0xe9ecef, ry); box(solid, p.x, KH + h + 1.25, p.z, 0.6, 0.1, 21.5, COL.red, ry);
      const bm = new THREE.MeshBasicMaterial({ map: texBanner(txt, 1536) });
      for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 1.05), bm); m.position.set(p.x + s * p.f.x * 0.262, KH + h + 0.625, p.z + s * p.f.z * 0.262); m.rotation.y = Math.atan2(s * Math.cos(p.a), s * Math.sin(p.a)); scene.add(m); }
      if (lit) { const c = M.at(d, 3.3); box(solid, c.x - p.f.x * 0.3, KH + h - 1.15, c.z - p.f.z * 0.3, 0.34, 1.1, 7.4, 0x3a3f46, ry); M.LIGHT0 = lights.length;
        for (let i = 0; i < 5; i++) { const q = M.at(d, 3.3 + (i - 2) * 1.35), m = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), new THREE.MeshBasicMaterial({ color: 0x4a1512 })); m.position.set(q.x - p.f.x * 0.52, KH + h - 0.6, q.z - p.f.z * 0.52); scene.add(m); lights.push(m); } }
    }
    chunk(() => { gantry(0, 'ULIČNA DIRKA 500 m', true); });
    chunk(() => { gantry(500, 'CILJ  ·  500 m', false); });
    rb(paint, R, -0.25, 0.25, 0.3, 6.5, COL.line, 0.02, 9);                                              // štartna črta
    for (const [d, t] of M.GRID) { mark(paint, R, d + 2.7, t, 0.14, 2.6, COL.line); for (const k of [-1, 1]) mark(paint, R, d + 1.7, t + k * 1.23, 2.0, 0.14, COL.line); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 28; i++) mark(paint, R, 500 + (r - 1) * 0.6, -8.1 + i * 0.6, 0.6, 0.6, (r + i) % 2 ? 0xf5f5f0 : 0x2a2d33);

    /* --- skupne ploskve in atlas znakov --- */
    flatMesh(flatA, 0, T.asphalt, 0xa2a6ad, 9); flatMesh(flatP, KH, T.paving, 0xe6e0d4, 5); flatMesh(flatS, 0.004, T.paving, 0x8f8b86, 2.4, true);
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(plates.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(plates.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(plates.u, 2));
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: atlasTex(), alphaTest: 0.5, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); }
    M.ready = true;
  }
})();
