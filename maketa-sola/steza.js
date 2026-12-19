/* Šola vožnje – pot misij, zavita nagnjena steza, vrata, stožci, slama, tovorna mesta, zabojniki. Samo maketa za slike. */
(function () {
  'use strict';
  const PI = Math.PI, V3 = THREE.Vector3, D2R = PI / 180;
  const TW = 12, HW = TW / 2, LEAD = 22, EXTRA = 26, START = { x: 84, z: -64 };
  // veriga lokov: [smer, stopinje, polmer, prečni nagib v stopinjah]; brez ravnine, drugi lok je dolg nagnjen ovinek (karusel)
  const SEG = [['R', 36, 30, -4], ['L', 210, 30, 18], ['R', 100, 18, -7], ['L', 50, 22, 5], ['R', 100, 22, -7], ['L', 90, 24, 6], ['R', 85, 30, -4]];
  // nadaljevanje steze (misija 7): še približno 540 m ob zahodnem robu parkirišča do izvoza v mesto; sami loki, nobene ravnine
  // (med tesnimi ovinki položni loki R 70 m, zadnjih 210 m vijuga z R 100 m; konec gleda natanko proti jugu)
  const SEG2 = [['L', 140, 24, 9], ['R', 95, 30, -6], ['L', 24, 70, 3], ['L', 190, 22, 9], ['R', 34, 70, -3], ['L', 24, 70, 3], ['R', 110, 26, -6],
    ['L', 40, 55, 3], ['R', 56, 53, -4], ['L', 50, 61, 3], ['R', 54, 47, -4], ['L', 32, 45, 3]];
  const X = [], Z = [], A = [], B = [], Y = [];
  let L = 0, L2 = 0, KAR = null;
  (function chain() {
    let x = START.x, z = START.z + LEAD, a = -PI / 2;
    for (let i = 0; i < LEAD; i++) { X.push(x); Z.push(z); A.push(a); B.push(0); z -= 1; }
    for (const [d, deg, R, bank] of SEG) {
      const len = deg * D2R * R, n = Math.round(len), ds = len / n, da = (d === 'L' ? -1 : 1) * ds / R;
      if (d === 'L' && deg > 180) KAR = { x: x + Math.sin(a) * R, z: z - Math.cos(a) * R, r: R, u0: L, u1: L + n };
      for (let i = 0; i < n; i++) { X.push(x); Z.push(z); A.push(a); B.push(bank * D2R); const am = a + da / 2; x += Math.cos(am) * ds; z += Math.sin(am) * ds; a += da; }
      L += n;
    }
    L2 = L;
    for (const [d, v, R, bank] of SEG2) {
      const len = d === 'S' ? v : v * D2R * R, n = Math.round(len), ds = len / n, da = d === 'S' ? 0 : (d === 'L' ? -1 : 1) * ds / R;
      for (let i = 0; i < n; i++) { X.push(x); Z.push(z); A.push(a); B.push((bank || 0) * D2R); const am = a + da / 2; x += Math.cos(am) * ds; z += Math.sin(am) * ds; a += da; }
      L2 += n;
    }
    for (let i = 0; i <= EXTRA; i++) { X.push(x); Z.push(z); A.push(a); B.push(0); x += Math.cos(a); z += Math.sin(a); }
    const N = X.length;
    for (let i = 0; i < N; i++) { const u = i - LEAD; if (u < 4 || (u > L - 14 && u < L + 8) || u > L2 - 34) B[i] = 0; }
    for (let pass = 0; pass < 2; pass++) { const o = B.slice(); for (let i = 0; i < N; i++) { let s = 0, k = 0; for (let j = Math.max(0, i - 9); j <= Math.min(N - 1, i + 9); j++) { s += o[j]; k++; } B[i] = s / k; } }
    const bump = (u, a0, a1) => (u <= a0 || u >= a1) ? 0 : Math.pow(Math.sin(PI * (u - a0) / (a1 - a0)), 2);
    for (let i = 0; i < N; i++) { const u = i - LEAD; Y.push(0.03 + 1.5 * bump(u, 24, 128) + 0.8 * bump(u, 150, 214) + 0.5 * bump(u, 232, 282) + 0.9 * bump(u, 318, 432) + 1.1 * bump(u, 446, 600) + 0.6 * bump(u, 640, 786)); }
  })();
  const lerp = (a, b, k) => a + (b - a) * k;
  function samp(u) { const t = Math.max(0, Math.min(X.length - 1.001, u + LEAD)), i = Math.floor(t), k = t - i; return { x: lerp(X[i], X[i + 1], k), z: lerp(Z[i], Z[i + 1], k), a: lerp(A[i], A[i + 1], k), b: lerp(B[i], B[i + 1], k), y: lerp(Y[i], Y[i + 1], k) }; }
  function pt(u, s, dy) { const q = samp(u), tb = Math.tan(q.b), sc = Math.max(-HW, Math.min(HW, s)); return new V3(q.x - Math.sin(q.a) * s, q.y + tb * sc + Math.abs(tb) * HW + (dy || 0), q.z + Math.cos(q.a) * s); }
  function pose(u, s, dir) {   // lega na stezi: s > 0 je desno glede na smer naraščajočega u; dir = -1 za vožnjo nazaj
    const P = pt(u, s), f = pt(u + 0.6, s).sub(pt(u - 0.6, s)).normalize(), r = pt(u, s + 0.6).sub(pt(u, s - 0.6)).normalize();
    if (dir < 0) { f.negate(); r.negate(); }
    const up = new V3().crossVectors(r, f).normalize(), r2 = new V3().crossVectors(f, up).normalize();
    return { x: P.x, y: P.y, z: P.z, f, up, r: r2, a: Math.atan2(f.z, f.x), u, s };
  }
  const GRID = L - 6, FIN = GRID + 500;   // štartna mesta dirke naprej (misija 7) in cilj po 500 m

  /* ---- pot misij po parkirišču (uporabnikova skica) ---- */
  const CL = [[65, 19], [103, 19], [65, -19], [103, -19]];
  const arc = (cx, cz, R, d0, d1, n, R1) => { const o = []; for (let i = 0; i <= n; i++) { const k = i / n, t = (d0 + (d1 - d0) * k) * D2R, r = R + ((R1 == null ? R : R1) - R) * k; o.push([cx + r * Math.cos(t), cz + r * Math.sin(t)]); } return o; };
  const tagAt = (pts, i, k) => { pts[i] = [pts[i][0], pts[i][1], k]; return pts; };
  // prehod juga (z = 33) -> prečna pot (x = 0) -> prehod z = 16,5 -> okoli krožnih parkirišč -> naravnost do vrat
  // daljši ravni deli so rahlo zviti (odmik do približno 1,2 m, val 35–45 m), da tudi šola nima ravnine
  const CP = [[-57, 33], [-47, 34.2], [-37, 33], [-27, 31.8], [-17, 33], [-10.5, 33.6], [-5.5, 33, 1], [-2.6, 32.3], [-0.7, 30.3], [0, 27.4], [0, 23.5], [0.5, 20.6], [2.3, 18.1], [5.2, 16.9], [9, 16.7], [14, 17.1, 2], [22, 17.6], [31, 16.3], [39, 15.5], [45, 15.4],
    ...arc(65, 19, 17.5, 212, 335, 9),
    ...tagAt(arc(103, 19, 17.2, 155, -90, 14), 3, 3),
    ...arc(103, -19, 21, 90, 180, 6, 19).slice(1), [84.5, -24.5, 4], [84.9, -30], [84.6, -36.5], [84, -43.2], [83.2, -50], [83.2, -57], [84, -64, 5]];
  const LINE = [], LOCI = [0, 0, 0, 0, 0, 0, 0];
  (function route() {
    const raw = [], tag = [];
    const cr = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
    for (let i = 0; i < CP.length - 1; i++) {
      const p0 = CP[Math.max(0, i - 1)], p1 = CP[i], p2 = CP[i + 1], p3 = CP[Math.min(CP.length - 1, i + 2)];
      for (let k = 0; k < 16; k++) { const t = k / 16; raw.push([cr(p0[0], p1[0], p2[0], p3[0], t), cr(p0[1], p1[1], p2[1], p3[1], t)]); tag.push(k === 0 ? (p1[2] || 0) : 0); }
    }
    raw.push([84, -64]); tag.push(5);
    let acc = 0, next = 0; const P = (x, z) => LINE.push({ x, y: 0.0, z, up: new V3(0, 1, 0) });
    for (let i = 0; i < raw.length; i++) {
      if (i > 0) {
        const d = Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
        while (acc + d >= next) { const k = d > 0 ? (next - acc) / d : 0; P(lerp(raw[i - 1][0], raw[i][0], k), lerp(raw[i - 1][1], raw[i][1], k)); next += 0.5; }
        acc += d;
      } else { P(raw[0][0], raw[0][1]); next = 0.5; }
      if (tag[i]) LOCI[tag[i]] = LINE.length - 1;
    }
    for (let u = 0.5; u <= GRID; u += 0.5) { const q = pose(u, 0, 1); LINE.push({ x: q.x, y: q.y, z: q.z, up: q.up }); }
    LOCI[6] = LINE.length - 1;
  })();
  const LOC = LOCI.map((i, k) => k ? LINE[i] : null);
  // koridor šole: stožci CW m levo in desno od sredine poti, prosti pas CLR m (nič ne sega vanj); IG = konec koridorja pred vrati
  const CW = 5, CLR = 5.6, SPC = [10, 6.5], IG = LINE.findIndex((p, i) => i > LOCI[4] && p.z <= -42);
  const gap = (x, z) => { let m = 1e9; for (let i = 0; i <= IG; i++) { const d = Math.hypot(x - LINE[i].x, z - LINE[i].z); if (d < m) m = d; } return m; };
  const RACE = []; for (let u = GRID; u <= L2; u += 0.5) { const q = pose(u, 0, 1); RACE.push({ x: q.x, y: q.y, z: q.z, up: q.up, u }); }
  const CENTER = X.map((x, i) => [x, Z[i]]).slice(0, LEAD + L2 + 1);
  const TANK = { x: 120.5, z: 0.5, a: PI / 2 };   // sprednji konec; stoji ob tovornih mestih, zunaj koridorja
  const STACKS = [[72.2, -32, -PI / 2], [95.8, -32, PI / 2]];   // levo in desno od koridorja pred vrati

  /* ---- lastna geometrija (trak ceste, robniki, brežine) ---- */
  class Geo {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
    quad(a, b, c, d, col, uv, flat) {   // a, b, c, d po obodu; vodoravne ploskve vedno obrnjene navzgor
      const n = new V3().crossVectors(new V3().subVectors(b, a), new V3().subVectors(d, a)).normalize();
      if (!flat && n.y < 0) { const t = b; b = d; d = t; n.negate(); if (uv) uv = [uv[0], uv[3], uv[2], uv[1]]; }
      const k = new THREE.Color(col), V = [a, b, c, a, c, d], U = uv ? [uv[0], uv[1], uv[2], uv[0], uv[2], uv[3]] : null;
      for (let i = 0; i < 6; i++) { this.p.push(V[i].x, V[i].y, V[i].z); this.n.push(n.x, n.y, n.z); this.c.push(k.r, k.g, k.b); if (U) this.u.push(U[i][0], U[i][1]); else this.u.push(0, 0); }
    }
    mesh(m, cast, recv) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      const me = new THREE.Mesh(g, m); me.castShadow = !!cast; me.receiveShadow = recv !== false; me.frustumCulled = false; return me;
    }
  }
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
  function texStraw(mul) {
    const t = canvasTex(512, 512, (x, w, h) => {
      const r = mul(31); x.fillStyle = '#d6ad48'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? 'rgba(120,84,20,.10)' : 'rgba(255,236,160,.10)'; x.fillRect(0, r() * h, w, 6 + r() * 26); }
      for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h, l = 10 + r() * 46, a = (r() - 0.5) * 0.36; x.strokeStyle = ['#f3d87e', '#c2932f', '#e9c660', '#a97f27', '#f8e4a2', '#d9b451', '#8f6a1e'][i % 7]; x.globalAlpha = 0.35 + r() * 0.5; x.lineWidth = 0.7 + r() * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
      for (let i = 0; i < 500; i++) { x.fillStyle = 'rgba(70,46,10,.5)'; x.globalAlpha = 0.5; x.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 2); }
      x.globalAlpha = 1;
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function texBanner(txt, w) {
    return canvasTex(w || 1024, 128, (x, W, H) => {
      x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, W, H);
      const q = H / 4; for (const x0 of [0, W - 6 * q]) for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { x.fillStyle = (i + j) % 2 ? '#f4f4f0' : '#22252a'; x.fillRect(x0 + i * q, j * q, q, q); }
      x.fillStyle = '#d9342b'; x.fillRect(6 * q, 0, W - 12 * q, 10); x.fillRect(6 * q, H - 10, W - 12 * q, 10);
      x.fillStyle = '#22252a'; x.font = '900 84px ApexMenu, "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 4);
    });
  }

  function build(c) {
    const { scene, T, TX, G, solid, paint, straw, bays, lights, COL, box, cyl, blob, rect, mat, tint, rnd, rr, pick, tree, shrub, flowers, cone, sign, bollard } = c;
    const mulberry = window.Scena ? window.Scena.mulberry : (a) => () => (a = (a * 16807) % 2147483647) / 2147483647;
    const pb = (b, P, x, y, z, sx, sy, sz, col, ry, rx, rz) => b.add(G.box, P.clone().multiply(mat(x, y, z, sx, sy, sz, ry, rx, rz)), col);
    const frame = (x, y, z, a) => mat(x, y, z, 1, 1, 1, -a);   // lokalni x v smeri kota a
    const G4 = new THREE.CylinderGeometry(0.7071 * 1.24, 0.7071, 1, 4).rotateY(PI / 4).toNonIndexed(); G4.computeVertexNormals();   // prisekana piramida 1 x 1, zgoraj širša

    /* ---------- steza ---------- */
    const road = new Geo(), tp = new Geo(), ts = new Geo(), grass = new Geo();
    const U0 = -LEAD, U1 = L2;
    for (let u = U0; u < U1; u++) {
      road.quad(pt(u, -HW), pt(u, HW), pt(u + 1, HW), pt(u + 1, -HW), 0xffffff, [[u / 8, 0], [u / 8, TW / 8], [(u + 1) / 8, TW / 8], [(u + 1) / 8, 0]]);
      for (const sg of [-1, 1]) {   // bankina in brežina
        const e0 = pt(u, sg * HW, -0.012), e1 = pt(u + 1, sg * HW, -0.012), v0 = pt(u, sg * (HW + 1.8), -0.03), v1 = pt(u + 1, sg * (HW + 1.8), -0.03);
        const o0 = HW + 3.3 + 2.2 * Math.max(0, e0.y), o1 = HW + 3.3 + 2.2 * Math.max(0, e1.y), t0 = pt(u, sg * o0), t1 = pt(u + 1, sg * o1); t0.y = t1.y = -0.05;
        const uv = (a, b, cc, d) => [a, b, cc, d].map(p => [p.x / 14, p.z / 14]);
        const mow = Math.floor((u + 400) / 5) % 2 ? 0xffffff : 0xdfe9dc;   // košnja v pasovih po 5 m
        if (u >= -LEAD + 1) { grass.quad(e0, v0, v1, e1, mow, uv(e0, v0, v1, e1)); grass.quad(v0, t0, t1, v1, mow, uv(v0, t0, t1, v1)); }
      }
    }
    const strip = (u0, u1, s0, s1, col, dy) => tp.quad(pt(u0, s0, dy || 0.02), pt(u0, s1, dy || 0.02), pt(u1, s1, dy || 0.02), pt(u1, s0, dy || 0.02), col);
    for (let u = U0; u < L2 - 16; u++) {
      for (const sg of [-1, 1]) {
        strip(u, u + 1, sg * (HW - 0.8), sg * HW, Math.floor((u + 400) / 2) % 2 ? 0xd9342b : 0xf5f5f0, 0.03);   // rdeče-beli robniki
        strip(u, u + 1, sg * (HW - 1.1), sg * (HW - 0.95), 0xf2f2ec);                                              // robna črta
      }
    }
    for (let u = Math.round(KAR.u0) + 3; u < Math.round(KAR.u1) - 3; u++) {   // betonske plošče na notranji strani nagnjenega ovinka
      const k = Math.floor(u / 2.4) % 2; strip(u, u + 0.94, -HW + 1.25, -HW + 4.1, k ? 0xcfcbc0 : 0xbfbbb0, 0.022); strip(u + 0.94, u + 1, -HW + 1.25, -HW + 4.1, 0x8e8b84, 0.022);
    }
    const checker = (u, rows) => { for (let j = 0; j < rows; j++) for (let i = 0; i < 20; i++) strip(u + j * 0.5, u + j * 0.5 + 0.5, -5 + i * 0.5, -4.5 + i * 0.5, (i + j) % 2 ? 0xf5f5f0 : 0x24262a, 0.034); };
    checker(-0.5, 2);                                                       // štartno-ciljna črta
    strip(-LEAD + 0.4, -LEAD + 1.0, -5, 5, 0xf5f5f0, 0.03); for (let i = 0; i < 10; i++) strip(-LEAD + 1.3, -LEAD + 1.9, -5 + i, -4.5 + i, 0xf2c230, 0.03);   // prag pri vratih
    strip(GRID + 3.0, GRID + 3.3, -5, 5, 0xf5f5f0, 0.03);                   // črta štarta dirke naprej
    for (const s of [-2.6, 2.6]) { strip(GRID + 2.6, GRID + 2.75, s - 1.25, s + 1.25, 0xf5f5f0, 0.03); strip(GRID - 0.2, GRID + 2.6, s - 1.25, s - 1.1, 0xf5f5f0, 0.03); strip(GRID - 0.2, GRID + 2.6, s + 1.1, s + 1.25, 0xf5f5f0, 0.03); }
    // varovalna ograja na zunanji strani nagnjenega ovinka in pnevmatike ob tesnih ovinkih
    for (let u = Math.round(KAR.u0) - 4; u < Math.round(KAR.u1) + 4; u++) {
      const a = pt(u, HW + 1.15), b = pt(u + 1, HW + 1.15);
      ts.quad(new V3(a.x, a.y + 0.42, a.z), new V3(b.x, b.y + 0.42, b.z), new V3(b.x, b.y + 0.76, b.z), new V3(a.x, a.y + 0.76, a.z), 0xd3d8dd, null, true);
      if (u % 2 === 0) box(solid, a.x, a.y - 0.05, a.z, 0.1, 0.85, 0.1, 0x9aa0a6);
    }
    const TY = [0xd9342b, 0xf5f5f0, 0x2f77d0, 0xf2c230];
    const tyres = (u0, u1, sg, k) => { for (let u = u0; u < u1; u += 0.95) { const p = pt(u, sg * (HW + 1.1)); for (let j = 0; j < 3; j++) cyl(solid, p.x, p.y - 0.03 + j * 0.27, p.z, 0.44, 0.26, TY[(Math.floor(u / 0.95) + j + k) % 2 + k], 10); cyl(solid, p.x, p.y + 0.78, p.z, 0.26, 0.012, 0x33363b, 10); } };
    let ua = Math.round(KAR.u1);
    tyres(ua + 4, ua + 30, -1, 0); tyres(ua + 36, ua + 50, 1, 2); tyres(ua + 56, ua + 88, -1, 0); tyres(ua + 96, ua + 126, 1, 2); tyres(2, 16, -1, 2);
    tyres(L + 8, L + 56, 1, 0); tyres(L + 66, L + 106, -1, 2); tyres(L + 142, L + 208, 1, 0); tyres(L + 288, L + 330, -1, 2);   // nadaljevanje: zunanja stran tesnih ovinkov
    // izletni pas (zelena in bela barva) za robnikom na zunanji strani ovinkov ter rešetke odtokov na notranji
    for (const [u0, u1, sg] of [[L + 4, L + 60, 1], [L + 62, L + 110, -1], [L + 138, L + 212, 1], [L + 284, L + 334, -1], [L + 372, L + 420, 1], [L + 424, L + 474, -1], [L + 476, L + 520, 1]]) {
      for (let u = u0; u < u1; u++) { strip(u, u + 1, sg * HW, sg * (HW + 0.9), Math.floor(u / 3) % 2 ? 0x3f9a4a : 0x4aa856, 0.012); if (u % 6 === 0) strip(u, u + 0.5, sg * (HW + 0.02), sg * (HW + 0.9), 0xeceee8, 0.016); }
      for (let u = u0 + 5; u < u1; u += 14) { strip(u, u + 0.9, -sg * (HW + 0.05), -sg * (HW + 0.5), 0x4a4f55, 0.014); for (let k = 0; k < 4; k++) strip(u + 0.1 + k * 0.2, u + 0.18 + k * 0.2, -sg * (HW + 0.1), -sg * (HW + 0.45), 0x24262a, 0.018); }
    }
    for (const d of [100, 200, 300, 400]) { const u = GRID + 3 + d; for (let k = 0; k < d / 100; k++) strip(u + k * 0.7, u + k * 0.7 + 0.35, -HW + 1.3, -HW + 2.5, 0xf2f2ec); }   // oznake razdalje na vsakih 100 m (črtice, brez besedila)
    checker(FIN - 0.5, 2);                                                  // cilj dirke na 500 m
    strip(L2 - 3.4, L2 - 2.8, -5.4, 5.4, 0xf5f5f0, 0.03);                   // črta STOP pred glavno cesto
    for (let u = L2 - 16; u < L2; u++) for (const sg of [-1, 1]) strip(u, u + 1, sg * (HW - 1.1), sg * (HW - 0.95), 0xf2f2ec);
    for (let u = FIN + 14; u < L2 - 8; u += 6) strip(u, u + 3, -0.08, 0.08, 0xf2f2ec);   // sredinska črta na izvozu
    // podrobnosti dirkališča in poti šole (detajli.js): dodajo se v iste mreže, zato pred izdelavo mrež
    if (window.StezaDetajli) window.StezaDetajli(c, { pt, samp, Geo, canvasTex, tp, ts, strip, HW, L2, GRID, FIN, KAR, LINE, LOCI, IG, TY, SEGS: SEG.concat(SEG2), mulberry });
    const tA = T.asphalt.clone(); tA.needsUpdate = true; tA.wrapS = tA.wrapT = THREE.RepeatWrapping; tA.anisotropy = 8;
    scene.add(road.mesh(window.Realizem.surf(new THREE.MeshLambertMaterial({ map: tA, color: 0x9da2aa, side: THREE.DoubleSide }), 'track'), false, true));
    const tG = T.grass.clone(); tG.needsUpdate = true; tG.wrapS = tG.wrapT = THREE.RepeatWrapping; tG.anisotropy = 8;
    scene.add(grass.mesh(window.Realizem.surf(new THREE.MeshLambertMaterial({ map: tG, color: 0xffc8f0, vertexColors: true, side: THREE.DoubleSide }), 'grass'), false, true));
    scene.add(tp.mesh(window.Realizem.grain(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), true), false, true));
    scene.add(ts.mesh(window.Realizem.grain(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), true), true, true));

    // portala: štart/cilj (u = 0) in semafor dirke (pred štartnimi mesti)
    function portal(u, txt, withLights, face) {
      const fc = face || 1;
      const q = pose(u, 0, 1), ry = -(q.a + PI / 2), h = 6.4, y0 = Math.max(q.y, pt(u, HW).y, pt(u, -HW).y);
      for (const sg of [-1, 1]) { const p = pt(u, sg * (HW + 1.3)); for (let j = 0; j < 7; j++) box(solid, p.x, p.y - 0.05 + j * ((y0 + h - p.y + 0.05) / 7), p.z, 0.42, (y0 + h - p.y + 0.05) / 7, 0.42, j % 2 ? 0xf5f5f0 : 0xd9342b, ry); box(solid, p.x, p.y - 0.05, p.z, 0.9, 0.16, 0.9, 0x9aa0a6, ry); }
      box(solid, q.x, y0 + h, q.z, TW + 3.4, 1.25, 0.5, 0xe9ecef, ry); box(solid, q.x, y0 + h + 1.25, q.z, TW + 3.6, 0.1, 0.62, 0xd9342b, ry);
      const tx = texBanner(txt);
      for (const d of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(TW + 3.0, 1.05), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(q.x + q.f.x * 0.262 * d, y0 + h + 0.625, q.z + q.f.z * 0.262 * d); m.rotation.y = Math.atan2(q.f.x * d, q.f.z * d); scene.add(m); }
      if (withLights) {
        box(solid, q.x + q.f.x * 0.3 * fc, y0 + h - 1.15, q.z + q.f.z * 0.3 * fc, 7.4, 1.1, 0.34, 0x3a3f46, ry);
        for (let i = 0; i < 5; i++) { const k = (i - 2) * 1.35, m = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), new THREE.MeshBasicMaterial({ color: 0x4a1512 })); m.position.set(q.x + q.f.x * 0.52 * fc + q.r.x * k, y0 + h - 0.6, q.z + q.f.z * 0.52 * fc + q.r.z * k); scene.add(m); lights.push(m); }
      }
    }
    portal(0, 'ŠTART  ·  CILJ', false); portal(GRID + 13, 'DIRKA 500 m', true, -1); portal(FIN, 'CILJ  ·  500 m', false);

    /* ---------- vrata: prehod s parkirišča na dirkališče ---------- */
    const GX = 84, GZ = -43.2;
    for (const sg of [-1, 1]) {
      const px = GX + sg * 7.25;
      box(solid, px, 0, GZ, 1.5, 0.3, 1.5, 0x9aa0a6); for (let j = 0; j < 7; j++) box(solid, px, 0.3 + j * 0.9, GZ, 0.95, 0.9, 0.95, j % 2 ? 0xf5f5f0 : 0xd9342b); box(solid, px, 6.6, GZ, 1.2, 0.18, 1.2, 0xe9ecef);
      for (let j = 0; j < 3; j++) for (const dx of [0, 0.95]) cyl(solid, px + sg * (1.5 + dx), j * 0.27, GZ + 1.2, 0.44, 0.26, TY[(j + (dx ? 1 : 0)) % 2], 10);   // pnevmatike ob stebru
      box(solid, GX + sg * 10.6, 0, GZ + 1.7, 3.0, 0.62, 1.1, 0xcfcbc0); box(solid, GX + sg * 10.6, 0.62, GZ + 1.7, 2.8, 0.03, 0.9, 0x5d8f3c); for (let i = 0; i < 3; i++) shrub(GX + sg * (9.7 + i * 0.9), GZ + 1.7, 0.8, 0.62); flowers(GX + sg * 10.6, GZ + 1.7, 0.62);
      for (const [dx, col] of [[14.2, 0x35c8ff]]) { const fx = GX + sg * dx; cyl(solid, fx, 0, GZ + 1.2, 0.06, 7.6, COL.pole, 8); cyl(solid, fx, 7.6, GZ + 1.2, 0.1, 0.1, 0xd8dde2, 8); box(solid, fx + 0.8, 6.4, GZ + 1.2, 1.55, 1.0, 0.03, col, 0.12); box(solid, fx + 0.8, 6.73, GZ + 1.2, 1.56, 0.34, 0.034, 0xf5f5f0, 0.12); }
      for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, x = GX + sg * (7.9 + t * 13), y = 6.5 - t * 2.2 - 0.7 * Math.sin(PI * t); solid.add(G.cylG(3, 0), mat(x, y, GZ, 0.26, 0.46, 0.03, 0, PI, 0), [0xd9342b, 0xffd23f, 0x35c8ff, 0xf5f5f0, 0x3ecf6a][i % 5]); }
      // lijak iz plastičnih ograj
      const ax = GX + sg * 10.4, az = -35.6, bx = GX + sg * 6.9, bz = -42.4, la = Math.atan2(bz - az, bx - ax), ll = Math.hypot(bx - ax, bz - az), n = 3;
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), col = i % 2 ? 0xf5f5f0 : 0xd9342b, P = frame(x, 0, z, la); pb(solid, P, 0, 0.1, 0, ll / n - 0.25, 0.2, 0.56, tint(col, 0.9)); pb(solid, P, 0, 0.52, 0, ll / n - 0.3, 0.66, 0.34, col); pb(solid, P, 0, 0.87, 0, ll / n - 0.5, 0.08, 0.2, tint(col, 0.9)); for (const e of [-0.6, 0.6]) pb(solid, P, e, 0.5, 0, 0.34, 0.2, 0.36, tint(col, 0.82)); }
    }
    box(solid, GX, 6.75, GZ, 16.0, 1.3, 0.55, 0xe9ecef); box(solid, GX, 8.05, GZ, 16.2, 0.1, 0.68, 0xd9342b); box(solid, GX, 6.66, GZ, 16.2, 0.09, 0.68, 0xd9342b);
    { const tx = texBanner('DIRKALIŠČE', 1280); for (const d of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 1.12), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(GX, 7.4, GZ + 0.285 * d); if (d < 0) m.rotation.y = PI; scene.add(m); } }

    /* ---------- stožci: zelo redek, širok koridor ob vsej poti šole (2 × CW m med vrstama, vsak tretji stožec) ---------- */
    let nCones = 0; const conePts = [], iEnd = LINE.findIndex((p, i) => i > LOCI[4] && p.z <= -37.5), hd = i => { const p0 = LINE[Math.max(0, i - 2)], p1 = LINE[Math.min(IG, i + 2)]; return Math.atan2(p1.z - p0.z, p1.x - p0.x); };
    for (const sg of [-1, 1]) {
      let acc = 1e9, prev = null, nth = 0;
      for (let i = 4; i <= iEnd; i++) {
        const p = LINE[i], a = hd(i), x = p.x - Math.sin(a) * CW * sg, z = p.z + Math.cos(a) * CW * sg;
        if (prev) acc += Math.hypot(x - prev[0], z - prev[1]); prev = [x, z];
        let da = hd(Math.min(iEnd, i + 8)) - hd(Math.max(4, i - 8)); da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
        if (acc < (da > 0.2 ? SPC[1] : SPC[0]) || gap(x, z) < CW - 0.12) continue;
        acc = 0; if (nth++ % 3) { rnd(); continue; }   // samo vsak tretji stožec (manj količkov ob poti); preskočeni še vedno porabi naključno število, da ostalo stoji, kjer je
        cone(x, z, 1.45); nCones++; conePts.push([x, z]);
      }
    }

    /* ---------- kupi slame (podrobni) ---------- */
    TX.straw = texStraw(mulberry);
    const BL = 2.2, BW = 1.1, BH = 0.9;
    function bale(P) {
      const g = 0.9 + 0.16 * rnd(), col = new THREE.Color(g, g * (0.96 + 0.05 * rnd()), g * 0.94);
      straw.add(G.box, P.clone().multiply(mat(0, 0, 0, BL, BH, BW)), col);
      for (const e of [-1, 1]) straw.add(G.box, P.clone().multiply(mat(e * (BL / 2 + 0.008), 0, 0, 0.016, BH * 0.96, BW * 0.96)), new THREE.Color(g * 0.74, g * 0.66, g * 0.52));   // odrezan konec
      for (const tx of [-0.55, 0.55]) pb(solid, P, tx, 0, 0, 0.03, BH + 0.02, BW + 0.02, 0x2f7fd8);                                                                              // vrvica
      for (let i = 0; i < 10; i++) { const top = rnd() < 0.6, ez = rnd() < 0.5 ? -1 : 1; straw.add(G.box, P.clone().multiply(mat(rr(-BL / 2, BL / 2), top ? BH / 2 + 0.02 : rr(-0.3, 0.3), ez * (BW / 2 - (top ? rr(0, 0.4) : -0.02)), rr(0.22, 0.46), 0.014, 0.022, rr(-0.9, 0.9), 0, rr(-0.5, 0.5))), new THREE.Color(1, 0.97, 0.8)); }
    }
    function stack(x, z, a) {
      const S = frame(x, 0, z, a), at = (lx, ly, lz, ry, rx) => S.clone().multiply(mat(lx, ly, lz, 1, 1, 1, ry || 0, rx || 0, 0));
      for (const lx of [-1.6, 0, 1.6]) pb(solid, S, lx, 0.05, 0, 0.12, 0.1, 3.5, 0x9a7446); for (let i = 0; i < 7; i++) pb(solid, S, 0, 0.115, -1.62 + i * 0.54, 4.6, 0.03, 0.3, i % 2 ? 0xb89263 : 0xa8824f);   // paleta
      const y1 = 0.13 + BH / 2;
      for (const lx of [-1.13, 1.13]) for (const lz of [-1.14, 0, 1.14]) bale(at(lx + rr(-0.05, 0.05), y1, lz + rr(-0.03, 0.03), rr(-0.035, 0.035)));
      for (const lx of [-1.13, 1.13]) for (const lz of [-0.58, 0.58]) bale(at(lx + rr(-0.12, 0.12), y1 + BH, lz + rr(-0.06, 0.06), rr(-0.09, 0.09)));
      bale(at(-1.05, y1 + 2 * BH, rr(-0.1, 0.1), rr(-0.12, 0.12))); bale(at(1.05, y1 + 2 * BH, 0, PI / 2 + rr(-0.1, 0.1)));
      bale(at(-0.8, 0.64, 2.42, 0.03, -0.42));                         // prislonjena bala
      bale(at(1.9, BH / 2, 3.5, 0.5));                                   // bala na tleh
      for (let i = 0; i < 70; i++) { const d = rr(1.2, 5.2), t = rnd() * 2 * PI; straw.add(G.box, S.clone().multiply(mat(Math.cos(t) * d * 1.1, 0.012, Math.sin(t) * d, rr(0.3, 0.7), 0.012, 0.03, rnd() * PI)), new THREE.Color(1, 0.95, 0.74)); }
      for (let i = 0; i < 6; i++) { const d = rr(2.4, 3.6), t = rnd() * 2 * PI; straw.add(G.ico, S.clone().multiply(mat(Math.cos(t) * d * 1.1, 0.04, Math.sin(t) * d, rr(0.5, 0.95), rr(0.07, 0.14), rr(0.4, 0.7), rnd() * PI)), new THREE.Color(0.98, 0.93, 0.78)); }
    }
    for (const s of STACKS) stack(s[0], s[1], s[2]);

    /* ---------- tovorna mesta (vzhodni rob) ---------- */
    const TB = { x0: 128.6, x1: 146.4, z0: -39.2, pitch: 4.35, n: 18 };
    for (let k = 0; k <= TB.n; k++) rect(paint, (TB.x0 + TB.x1) / 2, TB.z0 + k * TB.pitch, TB.x1 - TB.x0, 0.15, COL.line);
    rect(paint, TB.x1, TB.z0 + TB.n * TB.pitch / 2, 0.15, TB.n * TB.pitch, COL.line);
    for (let z = -40; z < 40; z += 3.2) rect(paint, TB.x0 - 0.5, z, 0.15, 1.7, COL.yellow);
    for (let k = 0; k < TB.n; k++) { const zc = TB.z0 + (k + 0.5) * TB.pitch; box(solid, TB.x1 - 0.7, 0, zc, 0.3, 0.14, 2.7, COL.concrete); bays.push({ x: (TB.x0 + TB.x1) / 2, z: zc, a: PI, kind: 'truck', len: TB.x1 - TB.x0, nose: TB.x0 + 1.0 }); }
    sign('P', TB.x0 - 1.4, -40.6, PI, 2.5, 0.95); sign('P', TB.x0 - 1.4, 40.4, PI, 2.5, 0.95);

    /* ---------- zabojniki, keson, smetnjaki, ograde (podrobno) ---------- */
    function container(x, y, z, a, col) {   // ladijski zabojnik 6,06 x 2,59 x 2,44 m, brez napisov
      const P = frame(x, y, z, a), Lc = 6.06, H = 2.59, W = 2.44, dk = tint(col, 0.78);
      pb(solid, P, 0, H / 2, 0, Lc - 0.12, H - 0.1, W - 0.14, col);
      for (let i = 0; i < 21; i++) for (const e of [-1, 1]) pb(solid, P, -Lc / 2 + 0.22 + i * 0.281, H / 2, e * (W / 2 - 0.04), 0.15, H - 0.38, 0.06, tint(col, i % 2 ? 1.1 : 0.9));
      for (let j = 0; j < 8; j++) pb(solid, P, -Lc / 2 + 0.035, H / 2, -W / 2 + 0.3 + j * 0.262, 0.06, H - 0.38, 0.14, tint(col, j % 2 ? 1.1 : 0.9));
      for (const yy of [0.09, H - 0.09]) { for (const e of [-1, 1]) { pb(solid, P, 0, yy, e * (W / 2 - 0.03), Lc, 0.18, 0.1, dk); pb(solid, P, e * (Lc / 2 - 0.05), yy, 0, 0.1, 0.18, W, dk); } }
      for (const ex of [-1, 1]) for (const ez of [-1, 1]) { pb(solid, P, ex * (Lc / 2 - 0.08), H / 2, ez * (W / 2 - 0.08), 0.17, H, 0.17, dk); for (const yy of [0.07, H - 0.07]) pb(solid, P, ex * (Lc / 2 - 0.06), yy, ez * (W / 2 - 0.06), 0.22, 0.16, 0.22, 0x4a4f55); }
      for (let i = 0; i < 11; i++) pb(solid, P, -Lc / 2 + 0.3 + i * 0.546, H - 0.03, 0, 0.12, 0.05, W - 0.3, tint(col, 0.9));
      for (const ez of [-0.585, 0.585]) { pb(solid, P, Lc / 2 - 0.03, H / 2, ez, 0.06, H - 0.42, 1.12, tint(col, 1.06)); for (const b of [-0.3, 0.3]) { pb(solid, P, Lc / 2 + 0.03, H / 2, ez + b, 0.04, H - 0.3, 0.04, 0xd8dce0); pb(solid, P, Lc / 2 + 0.06, 1.05, ez + b - Math.sign(ez) * 0.14, 0.03, 0.05, 0.3, 0xd8dce0); pb(solid, P, Lc / 2 + 0.05, 1.05, ez + b, 0.06, 0.12, 0.08, 0x555b61); } for (const yy of [0.45, 1.0, 1.6, 2.15]) pb(solid, P, Lc / 2 + 0.01, yy, ez + Math.sign(ez) * 0.52, 0.07, 0.15, 0.1, 0x555b61); }
      for (const e of [-1, 1]) { pb(solid, P, Lc / 2 - 1.25, H - 0.72, e * (W / 2 - 0.004), 1.0, 0.4, 0.014, 0xf2f2ec); pb(solid, P, Lc / 2 - 1.5, H - 1.22, e * (W / 2 - 0.004), 0.5, 0.22, 0.014, 0xf2c230); for (const lx of [-1.03, 1.03]) pb(solid, P, lx, 0.1, e * (W / 2 - 0.02), 0.36, 0.12, 0.07, 0x2e3236); }
    }
    function skip(x, z, a, col) {   // keson za gradbene odpadke
      const P = frame(x, 0, z, a), dk = tint(col, 0.78);
      solid.add(G4, P.clone().multiply(mat(0, 0.72, 0, 3.0, 1.2, 1.7)), col);
      for (const e of [-1, 1]) { pb(solid, P, 0, 1.33, e * 1.06, 3.86, 0.1, 0.12, dk); pb(solid, P, e * 1.87, 1.33, 0, 0.12, 0.1, 2.2, dk); for (const lx of [-1.0, 0, 1.0]) pb(solid, P, lx, 0.72, e * 0.96, 0.1, 1.22, 0.1, dk, 0, e * 0.167, 0); cyl(solid, x + Math.cos(a) * 0 - Math.sin(a) * e * 1.2, 0.95, z + Math.sin(a) * 0 + Math.cos(a) * e * 1.2, 0.09, 0.09, 0x555b61, 8); pb(solid, P, e * 1.2, 0.06, 0, 0.3, 0.12, 1.5, 0x555b61); }
      pb(solid, P, 0, 1.24, 0, 3.5, 0.04, 1.9, 0x6b5a48);
      for (let i = 0; i < 7; i++) pb(solid, P, rr(-1.3, 1.3), 1.3 + rr(0, 0.12), rr(-0.6, 0.6), rr(0.8, 1.7), 0.05, 0.16, pick([0xb89263, 0xa8824f, 0xcdb48a]), rr(0, PI), rr(-0.15, 0.15));
      for (let i = 0; i < 6; i++) solid.add(G.ico0, P.clone().multiply(mat(rr(-1.4, 1.4), 1.3, rr(-0.7, 0.7), rr(0.16, 0.3), rr(0.1, 0.2), rr(0.16, 0.3), rnd() * 6)), pick([0x9a9a94, 0xb4b0a6, 0x8a8f96]));
    }
    function wbin(x, z, a, col, lid) {   // smetnjak na kolesih
      const P = frame(x, 0, z, a);
      solid.add(G4, P.clone().multiply(mat(0, 0.6, 0, 0.5, 0.94, 0.6)), col);
      pb(solid, P, -0.02, 1.1, 0, 0.72, 0.07, 0.8, lid || tint(col, 0.85), 0, 0, 0.04); pb(solid, P, 0.33, 1.05, 0, 0.06, 0.05, 0.84, lid || tint(col, 0.85));
      pb(solid, P, -0.4, 1.0, 0, 0.05, 0.05, 0.6, 0x4a4f55); for (const e of [-1, 1]) { pb(solid, P, -0.36, 0.95, e * 0.3, 0.12, 0.05, 0.04, 0x4a4f55); pb(solid, P, -0.27, 0.11, e * 0.31, 0.22, 0.22, 0.06, 0x2e3236); }
      pb(solid, P, 0.312, 0.72, 0, 0.012, 0.22, 0.3, 0xf2f2ec);
    }
    function corral(x, z, a, w, d) {   // ograda z letvami, odprta proti lokalnemu +x
      const P = frame(x, 0, z, a), wood = [0xb89263, 0xa8824f, 0xc19c6c];
      pb(solid, P, 0, 0.012, 0, d, 0.024, w, 0xbdb9ae);
      const side = (x0, z0, x1, z1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.25)), al = Math.atan2(z1 - z0, x1 - x0), len = Math.hypot(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) pb(solid, P, lerp(x0, x1, i / n), 0.82, lerp(z0, z1, i / n), 0.1, 1.64, 0.1, 0x7a8087); for (let j = 0; j < 6; j++) pb(solid, P, (x0 + x1) / 2, 0.22 + j * 0.25, (z0 + z1) / 2, len, 0.17, 0.04, wood[j % 3], -al); };
      side(-d / 2, -w / 2, -d / 2, w / 2); side(-d / 2, -w / 2, d / 2, -w / 2); side(-d / 2, w / 2, d / 2, w / 2);
      const cols = [[0x3f9a4a], [0x2f77d0], [0x5a6168, 0xf2c230], [0x3f9a4a], [0x8a5a3c]], n = Math.floor((w - 0.5) / 0.86), ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i < n; i++) { const lz = -w / 2 + 0.62 + i * 0.86, lx = -d / 2 + 0.75 + rr(-0.06, 0.06), k = cols[i % cols.length]; wbin(x + ca * lx - sa * lz, z + sa * lx + ca * lz, a + rr(-0.08, 0.08), k[0], k[1]); }
    }
    container(101.2, 0, -40.2, 0, 0x2f8fd8); container(107.9, 0, -40.2, PI, 0xe8792a); container(104.4, 2.59, -40.15, 0.05, 0x3fb56a);
    container(114.9, 0, -40.2, 0, 0xd9d2c2);
    skip(96.6, -39.6, 0.06, 0xf2c230); skip(120.8, -40.0, -0.05, 0x35b9c8);
    corral(-64.4, 22, 0, 5.2, 2.6); corral(-64.4, -12, 0, 5.2, 2.6); corral(62, -40.5, PI / 2, 5.2, 2.6);
    for (const [x, z, a, k, lid] of [[92.2, -41.2, PI / 2, 0x3f9a4a], [93.1, -41.2, PI / 2, 0x2f77d0], [111.4, -41.1, PI / 2, 0x5a6168, 0xf2c230], [112.3, -41.15, PI / 2 + 0.1, 0x3f9a4a]]) wbin(x, z, a, k, lid);

    /* ---------- drevje okoli steze ---------- */
    const farFromTrack = (x, z, d) => { for (let i = 0; i < X.length; i += 3) if (Math.hypot(x - X[i], z - Z[i]) < d) return false; return true; };
    for (let i = 0, k = 0; i < 900 && k < 80; i++) { const x = rr(-250, 135), z = rr(-170, i % 3 ? -50 : 40); if (x > -80 && z > -50) continue; if (!farFromTrack(x, z, 21)) continue; tree(x, z, rr(0.9, 1.6)); k++; }
    for (let i = 0, k = 0; i < 500 && k < 40; i++) { const x = rr(-150, 120), z = rr(-150, -48); if (!farFromTrack(x, z, 17)) continue; shrub(x, z, rr(0.9, 1.5)); k++; }
    for (let i = 0; i < 7; i++) { const t = i / 7 * 2 * PI + 0.3, d = i % 2 ? 9 : 4.5; tree(KAR.x + Math.cos(t) * d, KAR.z + Math.sin(t) * d, rr(1.0, 1.5)); }
    for (let i = 0; i < 6; i++) { const t = rnd() * 2 * PI; shrub(KAR.x + Math.cos(t) * 12, KAR.z + Math.sin(t) * 12, 1.1); flowers(KAR.x + Math.cos(t + 1) * 7, KAR.z + Math.sin(t + 1) * 7); }
    void bollard;
    return { cones: nCones, conePts };
  }

  const near = (x, z, d) => { for (let i = 0; i < X.length; i += 3) if (Math.hypot(x - X[i], z - Z[i]) < d) return true; return false; };
  const EXIT = samp(L2);   // konec steze = rob glavne ceste
  window.Steza = { build, pose, pt, samp, near, texBanner, LINE, LOCI, LOC, RACE, CENTER, TANK, STACKS, gap, CW, CLR, SPC, IG, KAR, L, L2, GRID, FIN, EXIT, TW, LEAD };
})();
