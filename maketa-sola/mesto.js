/* Maketa »šola vožnje«: izmišljeno mesto z glavno cesto za misijo 8 (ulična dirka 500 m).
   Samo za slike. Mesto ni posneto po nobenem resničnem kraju; brez imen, logotipov, reklam in znamk.
   Vse gre v skupne združene mreže scene (solid, paint, glass) + 3 lastne mreže (asfalt, tlak, atlas znakov). */
(function () {
  'use strict';
  const PI = Math.PI, V3 = THREE.Vector3;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* --- tloris: glavna cesta teče vzhod–zahod, steza se nanjo priključi s severa --- */
  const E = window.Steza.EXIT;
  const EX = E.x, ZN = E.z, ZC = ZN + 8.8, ZS = ZC + 8.8;           // severni rob vozišča, os, južni rob (4 pasovi 3,3 m + 2 parkirna pasova 2,2 m)
  const XS = EX + 40, XF = XS + 500, XW = EX - 70, XE = XF + 110;    // štart, cilj, zahodni in vzhodni konec ceste
  const X1 = XS + 150, X2 = XS + 330, PK = (X1 + X2) / 2;            // prečni ulici, mali trg
  const SW = 4.5, DEP = 14, BUS_S = XS + 232, BUS_N = XS + 84;
  const LANE = [ZC + 1.65, ZC + 4.95, ZC - 1.65, ZC - 4.95];         // 0, 1 = proti vzhodu (smer dirke); 2, 3 = nasproti
  const UP = new V3(0, 1, 0);

  // pot z dirkališča na glavno cesto (zavoj levo) do štartne vrste
  const JOIN = [];
  (function () {
    const add = (x, z, a) => JOIN.push({ x, y: 0.03, z, a, up: UP, f: new V3(Math.cos(a), 0, Math.sin(a)), r: new V3(-Math.sin(a), 0, Math.cos(a)) });
    for (let z = ZN - 44; z < ZN - 4; z += 0.5) add(EX, z, PI / 2);
    const p0 = [EX, ZN - 4], p1 = [EX, ZC + 3.3], p2 = [EX + 16, ZC + 3.3];
    for (let i = 0; i <= 52; i++) { const t = i / 52, u = 1 - t; add(u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1], Math.atan2(2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]))); }
    for (let x = EX + 16.5; x < XS - 4; x += 0.5) add(x, ZC + 3.3, 0);
  })();
  const zone = (x, z) => x > XW - 45 && x < XE + 50 && z > ZN - 62;   // območje mesta (za izločanje dreves okolice)

  const M = { EX, ZN, ZC, ZS, XS, XF, XW, XE, X1, X2, LANE, JOIN, PARKED: [], zone, build };
  window.Mesto = M;

  function build(c) {
    const { scene, T, G, solid, paint, glass, lights, COL, box, cyl, blob, rect, mat, tint, tree, shrub, flowers, lamp, bollard } = c;
    const rnd = mulberry(20261219), rr = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];
    const texBanner = window.Steza.texBanner;

    /* --- ravne ploskve: asfalt in tlak kot dve združeni mreži --- */
    const flatA = [], flatP = [];
    const road = (x0, x1, z0, z1) => flatA.push([x0, x1, z0, z1]), pave = (x0, x1, z0, z1) => flatP.push([x0, x1, z0, z1]);
    function flatMesh(list, y, map, col, rep) {
      const p = [], n = [], u = [];
      for (const [x0, x1, z0, z1] of list) for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) { p.push(x, y, z); n.push(0, 1, 0); u.push(x / rep, z / rep); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      const t = map.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, color: col })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    }
    const KH = 0.15;   // višina pločnika
    function curb(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0); box(solid, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.abs(x1 - x0) > 0.01 ? L : 0.18, KH + 0.02, Math.abs(x1 - x0) > 0.01 ? 0.18 : L, COL.kerb); }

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

    /* --- krajevni okvir (izhodišče na sredini pročelja, +z ven iz stavbe) --- */
    function frame(ox, oz, ry) {
      const cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, lz) => [ox + lx * cs + lz * sn, oz - lx * sn + lz * cs];
      return { ry, W,
        b(lx, y, lz, sx, sy, sz, col, bt) { const p = W(lx, lz); box(bt || solid, p[0], y, p[1], sx, sy, sz, col, ry); },
        c(lx, y, lz, r, h, col, seg, k) { const p = W(lx, lz); cyl(solid, p[0], y, p[1], r, h, col, seg, k); },
        s(lx, y, lz, sx, sy, sz, col, rx) { const p = W(lx, lz); solid.add(G.box, mat(p[0], y, p[1], sx, sy, sz, ry, rx), col); },
        bl(lx, y, lz, r, col) { const p = W(lx, lz); blob(solid, p[0], y, p[1], r, r * 0.7, r, col, rnd() * 6); },
        sub(lx, lz, dry) { const p = W(lx, lz); return frame(p[0], p[1], ry + dry); },
        out() { return Math.atan2(cs, sn); } };   // smer +z okvirja kot kot v ravnini (x, z)
    }

    const WALLS = [0xf2e3c6, 0xf6d9b0, 0xf3c9a5, 0xe9b9a0, 0xf4efe4, 0xe2e8ee, 0xd5e3d2, 0xf7e6a6, 0xe8d3e0, 0xcfe0ea, 0xf0d2c0, 0xe6dccb, 0xd9c8b2, 0xf5c38b, 0xc9d8c0, 0xf1b8a8];
    const TRIM = [0xffffff, 0xf4f1ea, 0xe9e4d8], ROOFS = [0xc4603c, 0xb5533a, 0xa9573f, 0x8a6a5c, 0x7d8791];
    const AWN = [0xd9342b, 0x2f8bf2, 0x3cc45a, 0xffc61a, 0xf05ab4, 0xff7a1a, 0x1fc7a8], DOORS = [0x7a4b2a, 0x2f6b4f, 0x8a2f2a, 0x34587a, 0x5b6770, 0x9a6b3f];
    const GLASS = [0x7fb0cf, 0x8fbcd8, 0x9cc4dc, 0x86b4cc, 0xb7d3e2, 0xf1e6c8], SHUT = [0x4f7d5a, 0x7a4b2a, 0x34587a, 0x8a2f2a, 0x6b7a86];
    const PRISM = (function () {   // dvokapna streha: sleme vzdolž x
      const A = [-.5, 0, .5], B = [.5, 0, .5], C = [.5, 0, -.5], D = [-.5, 0, -.5], Ee = [-.5, 1, 0], F = [.5, 1, 0];
      const tris = [[A, B, F], [A, F, Ee], [C, D, Ee], [C, Ee, F], [D, A, Ee], [B, C, F]], p = [], n = [];
      for (const [a, b, cc] of tris) { const u = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), v = new V3(cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]), nn = u.cross(v).normalize(); for (const q of [a, b, cc]) { p.push(q[0], q[1], q[2]); n.push(nn.x, nn.y, nn.z); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
    })();

    function win(F, lx, y, ww, wh, trim, o) {
      o = o || {};
      F.b(lx, y - 0.1, 0.03, ww + 0.22, wh + 0.2, 0.08, trim);
      F.b(lx, y, 0.06, ww, wh, 0.07, pick(GLASS));
      if (!o.plain) F.b(lx, y, 0.075, 0.06, wh, 0.07, trim);
      if (!o.door && !o.plain) F.b(lx, y - 0.17, 0.13, ww + 0.4, 0.08, 0.28, trim);
      if (o.shut) for (const k of [-1, 1]) F.b(lx + k * (ww / 2 + 0.32), y, 0.05, 0.5, wh, 0.06, o.shut);
      if (o.fl) { F.b(lx, y - 0.09, 0.32, ww * 0.9, 0.2, 0.24, 0x9a6b4a); const cf = pick([0xff6fa8, 0xffd23f, 0xff8a3c, 0xf2f2f2, 0xc66bff]); for (let i = -1; i <= 1; i++) F.bl(lx + i * ww * 0.3, y + 0.16, 0.32, 0.17, i ? cf : 0x4f9a4a); }
    }
    function balcony(F, lx, y, bw, rail, wall) {
      F.b(lx, y - 0.13, 0.62, bw, 0.14, 1.2, 0xdcd8cf);
      const col = rail === 2 ? 0xbfe3f5 : rail === 1 ? 0xf4f1ea : tint(wall, 0.84), bt = rail === 2 ? glass : solid;
      F.b(lx, y + 0.01, 1.19, bw, 0.9, 0.05, col, bt); for (const k of [-1, 1]) F.b(lx + k * (bw / 2 - 0.025), y + 0.01, 0.62, 0.05, 0.9, 1.14, col, bt);
      F.b(lx, y + 0.91, 1.19, bw + 0.04, 0.05, 0.09, 0x8a9096);
      if (rnd() < 0.4) { F.b(lx + bw * 0.28, y + 0.01, 0.75, 0.42, 0.34, 0.42, 0xb9764a); F.bl(lx + bw * 0.28, y + 0.6, 0.75, 0.34, 0x4f9a4a); }
    }
    function upper(F, w, n, wall, trim, o) {   // okna in balkoni nadstropij
      const gh = 4.0, fh = 3.1, nc = Math.max(1, Math.floor((w - 1.0) / (o.plain ? 3.4 : 2.9))), sp = w / nc, ww = o.plain ? 1.3 : pick([1.2, 1.35, 1.5]);
      const shut = o.bal === 0 && rnd() < 0.6 ? pick(SHUT) : null, fl = rnd() < 0.5;
      for (let f = 1; f < n; f++) for (let i = 0; i < nc; i++) {
        const lx = -w / 2 + (i + 0.5) * sp, y0 = gh + fh * (f - 1);
        const hasBal = !o.plain && ((o.bal === 1 && i % 2 === (nc > 2 ? 1 : 0)) || (o.bal === 2 && (i === 0 || i === nc - 1)) || (o.bal === 3 && f % 2 === 1));
        if (hasBal) { win(F, lx, y0 + 0.08, ww, 2.25, trim, { door: true }); balcony(F, lx, y0 + 0.08, Math.min(sp - 0.3, 2.5), o.rail, wall); }
        else win(F, lx, y0 + 0.9, ww, 1.6, trim, { shut, fl: fl && !o.plain && rnd() < 0.3, plain: o.plain });
      }
      if (o.ground) for (let i = 0; i < nc; i++) win(F, -w / 2 + (i + 0.5) * sp, 1.35, ww, 1.6, trim, { plain: true });
    }
    let houseNo = 0;
    function building(ox, oz, w, d, ry, o) {
      const F = frame(ox, oz, ry), n = o.n, gh = 4.0, fh = 3.1, H = gh + fh * (n - 1), wall = pick(WALLS), trim = pick(TRIM);
      const bal = o.simple ? 0 : pick([0, 0, 1, 1, 2, 3]), rail = pick([0, 1, 2]);
      F.b(0, 0, -d / 2, w, H, d, wall);
      F.b(0, 0, 0.04, w + 0.04, 0.55, 0.1, tint(wall, 0.72));
      F.b(0, gh - 0.3, 0.1, w + 0.1, 0.28, 0.3, trim); F.b(0, H - 0.32, 0.12, w + 0.16, 0.34, 0.36, trim);
      upper(F, w, n, wall, trim, { bal, rail, plain: o.simple });
      if (o.sideR) upper(F.sub(w / 2, -d / 2, PI / 2), d, n, wall, trim, { bal: 0, plain: true, ground: true });
      if (o.sideL) upper(F.sub(-w / 2, -d / 2, -PI / 2), d, n, wall, trim, { bal: 0, plain: true, ground: true });
      const no = (houseNo++ % 48), a = F.out();
      /* pritličje */
      if (o.simple) { const nc = Math.max(1, Math.floor((w - 1) / 3.4)), sp = w / nc; for (let i = 0; i < nc; i++) { const lx = -w / 2 + (i + 0.5) * sp; if (i === Math.floor(nc / 2)) { F.b(lx, 0.2, 0.05, 1.5, 2.5, 0.1, pick(DOORS)); F.b(lx, 0, 0.3, 2, 0.2, 0.6, 0xbdb9ae); } else win(F, lx, 1.35, 1.3, 1.6, trim, { plain: true }); } }
      else if (o.g === 'shop') {
        const nb = Math.max(2, Math.round(w / 3.8)), bw = w / nb, di = Math.floor(rnd() * nb), fc = pick([0x3f4a55, 0xf4f1ea, 0x7a4b2a, 0x2f6b4f, 0x34587a]), aw = rnd() < 0.62 ? pick(AWN) : null, band = pick(AWN);
        for (let i = 0; i < nb; i++) {
          const lx = -w / 2 + (i + 0.5) * bw;
          F.b(lx, 0.5, 0.03, bw - 0.5, 2.75, 0.1, fc);
          if (i === di) { for (const k of [-1, 1]) { F.b(lx + k * 0.48, 0.2, 0.07, 0.86, 2.3, 0.08, pick(GLASS)); F.b(lx + k * 0.1, 1.15, 0.13, 0.04, 0.4, 0.05, 0xd9dde0); } F.b(lx, 2.55, 0.07, 1.8, 0.5, 0.08, 0xb7d3e2); F.b(lx, 0, 0.32, 2.2, 0.18, 0.64, 0xbdb9ae); plate(16 + no, F.W(lx + bw / 2 - 0.05, 0.13)[0], 2.2, F.W(lx + bw / 2 - 0.05, 0.13)[1], a, 0.62); }
          else { F.b(lx, 0.72, 0.07, bw - 0.78, 2.3, 0.08, pick(GLASS)); F.b(lx, 0.72, 0.1, 0.05, 2.3, 0.06, fc); F.b(lx, 0.6, 0.12, bw - 0.6, 0.12, 0.2, fc);
            if (rnd() < 0.3) { F.b(lx, 0.9, 0.2, bw - 1.4, 0.5, 0.05, 0xf4f1ea); for (let j = -1; j <= 1; j++) F.bl(lx + j * 0.5, 1.5, 0.2, 0.16, pick(AWN)); } }
          if (aw && i !== di) { const ns = Math.max(2, Math.round((bw - 0.3) / 0.5)), sw = (bw - 0.3) / ns; for (let j = 0; j < ns; j++) { const sx = lx - (bw - 0.3) / 2 + (j + 0.5) * sw, cc = j % 2 ? 0xf5f5f0 : aw; F.s(sx, 3.2, 0.72, sw, 0.05, 1.45, cc, 0.36); F.b(sx, 2.72, 1.38, sw, 0.24, 0.03, cc); } }
          else F.b(lx, 3.3, 0.06, bw - 0.4, 0.45, 0.1, i === di ? tint(band, 0.9) : band);   // barvna tabla brez besedila
        }
      } else {
        const nc = Math.max(2, Math.floor((w - 1.0) / 2.9)), sp = w / nc, di = Math.floor(rnd() * nc), dc = pick(DOORS), gar = w > 16 && rnd() < 0.5 ? (di === 0 ? nc - 1 : 0) : -1;
        for (let i = 0; i < nc; i++) {
          const lx = -w / 2 + (i + 0.5) * sp;
          if (i === di) { F.b(lx, 0.36, 0.03, 1.7, 2.9, 0.1, trim); F.b(lx, 0.36, 0.07, 1.25, 2.2, 0.09, dc); F.b(lx, 2.62, 0.07, 1.25, 0.5, 0.08, 0xb7d3e2); F.b(lx + 0.42, 1.35, 0.13, 0.06, 0.22, 0.05, 0xe3c66a);
            F.b(lx, 0, 0.5, 2.3, 0.18, 1.0, 0xbdb9ae); F.b(lx, 0.18, 0.32, 1.9, 0.18, 0.62, 0xc9c6bd); F.b(lx, 3.05, 0.6, 2.4, 0.12, 1.2, trim); for (const k of [-1, 1]) F.b(lx + k * 1.1, 3.0 - 0.5, 0.2, 0.08, 0.5, 0.4, trim);
            F.b(lx - 1.2, 2.3, 0.1, 0.18, 0.3, 0.2, 0xfff3b8); plate(16 + no, F.W(lx + 1.25, 0.1)[0], 2.15, F.W(lx + 1.25, 0.1)[1], a, 0.62); }
          else if (i === gar) { F.b(lx, 0, 0.03, sp - 0.5, 2.7, 0.1, trim); F.b(lx, 0, 0.07, sp - 0.8, 2.5, 0.08, 0xaab1b8); for (let j = 1; j < 5; j++) F.b(lx, j * 0.5, 0.1, sp - 0.8, 0.04, 0.04, 0x8a9096); }
          else { win(F, lx, 1.45, 1.3, 1.65, trim, { shut: rnd() < 0.3 ? pick(SHUT) : null }); if (rnd() < 0.5) for (let j = 0; j < 5; j++) F.b(lx - 0.5 + j * 0.25, 1.45, 0.14, 0.03, 1.65, 0.03, 0x5b6770); }
        }
        if (rnd() < 0.5) { const lx = -w / 2 + 0.25; F.c(lx, 0.5, 0.12, 0.06, H - 0.8, 0x9aa0a6, 6); }   // žleb
      }
      /* streha */
      const flat = n >= 5 || o.simple || rnd() < 0.45;
      if (flat) {
        F.b(0, H, -d / 2, w - 0.4, 0.06, d - 0.4, 0x9a9fa5);
        F.b(0, H, -0.13, w, 0.65, 0.26, wall); F.b(0, H, -d + 0.13, w, 0.65, 0.26, wall); for (const k of [-1, 1]) F.b(k * (w / 2 - 0.13), H, -d / 2, 0.26, 0.65, d - 0.5, wall);
        F.b(0, H + 0.65, -0.13, w + 0.06, 0.06, 0.32, trim);
        const sx = rr(-w / 2 + 2.5, w / 2 - 2.5); F.b(sx, H, -d + 3.2, 2.8, 2.4, 3.2, tint(wall, 0.93)); F.b(sx, H + 2.4, -d + 3.2, 3.1, 0.12, 3.5, 0xaab1b8); F.b(sx, H + 0.1, -d + 4.83, 0.9, 1.9, 0.06, pick(DOORS));
        const na = o.simple ? 1 : 1 + Math.floor(rnd() * 3);
        for (let i = 0; i < na; i++) { const ax = rr(-w / 2 + 1.5, w / 2 - 1.5), az = rr(-d + 1.5, -2.2); F.b(ax, H + 0.1, az, 1.15, 0.8, 0.75, 0xcfd4d8); F.c(ax, H + 0.9, az, 0.3, 0.04, 0x6b7279, 10); F.b(ax, H, az, 1.3, 0.1, 0.9, 0x8a9096); }
        if (!o.simple) {
          for (let i = 0; i < 2; i++) F.c(rr(-w / 2 + 1, w / 2 - 1), H, rr(-d + 1, -1.5), 0.16, rr(0.7, 1.2), 0xb9bfc5, 8);
          if (rnd() < 0.55) { const px = rr(-w / 2 + 3, w / 2 - 3); for (let i = 0; i < 3; i++) F.s(px + (i - 1) * 1.75, H + 0.5, -3.2, 1.6, 0.06, 1.05, 0x2f4f86, -0.4); for (let i = 0; i < 3; i++) F.b(px + (i - 1) * 1.75, H, -3.5, 0.08, 0.6, 0.08, 0x8a9096); }
          if (rnd() < 0.5) { const ax = rr(-w / 2 + 1, w / 2 - 1); F.c(ax, H, -d / 2, 0.035, 2.8, 0x8a9096, 5); F.b(ax, H + 2.2, -d / 2, 1.1, 0.03, 0.03, 0x8a9096); F.b(ax, H + 1.8, -d / 2, 0.8, 0.03, 0.03, 0x8a9096); }
          if (rnd() < 0.35) { const ax = rr(-w / 2 + 1.5, w / 2 - 1.5); F.c(ax, H, -1.4, 0.04, 0.9, 0x8a9096, 5); F.bl(ax, H + 0.95, -1.3, 0.42, 0xf4f4f0); }
        }
      } else {
        const rh = d * 0.3, rc = pick(ROOFS), p = F.W(0, -d / 2);
        solid.add(PRISM, mat(p[0], H, p[1], w + 0.5, rh, d + 0.7, ry), rc);
        for (let i = 0; i < 1 + Math.floor(rnd() * 2); i++) { const cx = rr(-w / 2 + 1.5, w / 2 - 1.5); F.b(cx, H + rh * 0.35, -d * 0.72, 0.7, rh * 0.5 + 0.9, 0.7, 0xb5745a); F.b(cx, H + rh * 0.85 + 0.9, -d * 0.72, 0.86, 0.1, 0.86, 0x8a9096); }
        const nd = Math.floor(w / 6.5);
        for (let i = 0; i < nd; i++) { const lx = -w / 2 + (i + 0.5) * (w / nd), q = F.W(lx, -d * 0.2); F.b(lx, H + rh * 0.12, -d * 0.2, 1.4, 1.25, d * 0.3, tint(wall, 0.96)); F.b(lx, H + rh * 0.12 + 0.3, -d * 0.05 + 0.02, 0.9, 0.8, 0.06, pick(GLASS)); solid.add(PRISM, mat(q[0], H + rh * 0.12 + 1.25, q[1], 1.7, 0.5, d * 0.34, ry), rc); }
        if (rnd() < 0.4) for (let i = 0; i < 2; i++) F.s(-w / 4 + i * 1.8, H + rh * 0.52, -d * 0.76, 1.6, 0.06, 1.1, 0x2f4f86, -0.55);
      }
    }
    // vrsta stavb vzdolž osi (axis 'x' ali 'z'), f = črta pročelij
    function row(axis, t0, t1, f, ry, o) {
      o = o || {}; let t = t0; const pos = (axis === 'x' ? Math.cos(ry) : -Math.sin(ry)) > 0;
      while (t < t1 - 0.5) {
        const rem = t1 - t; let w = rem < 24 ? rem : rr(13, 20); if (rem >= 24 && rem - w < 11) w = rem / 2;
        const lo = t === t0 && o.lo, hi = t + w > t1 - 0.5 && o.hi, n = o.simple ? pick([3, 4, 4, 5, 6]) : pick([2, 3, 3, 3, 4, 4, 5, 5, 6, 7]);
        building(axis === 'x' ? t + w / 2 : f, axis === 'x' ? f : t + w / 2, w, o.d || DEP, ry, { n, simple: o.simple, g: rnd() < (o.shops == null ? 0.6 : o.shops) ? 'shop' : 'res', sideL: pos ? lo : hi, sideR: pos ? hi : lo });
        t += w;
      }
    }

    /* --- vozišča in pločniki --- */
    const SS = 40;   // dolžina prečnih ulic od pločnika glavne ceste
    road(XW, XE, ZN, ZS);
    for (const X of [X1, X2]) { road(X - 4.5, X + 4.5, ZN - SW - SS, ZN); road(X - 4.5, X + 4.5, ZS, ZS + SW + SS); }
    road(XE, XE + 10, ZN - 50, ZS + 50);
    road(EX - 7.5, EX - 6, ZN - 18.5, ZN); road(EX + 6, EX + 7.5, ZN - 18.5, ZN);
    const segN = [[XW - 8, EX - 7.5], [EX + 7.5, X1 - 4.5], [X1 + 4.5, X2 - 4.5], [X2 + 4.5, XE]], segS = [[XW - 8, X1 - 4.5], [X1 + 4.5, X2 - 4.5], [X2 + 4.5, XE]];
    for (const [a, b] of segN) { pave(a, b, ZN - SW, ZN); curb(Math.max(a, XW), ZN, b, ZN); }
    for (const [a, b] of segS) { pave(a, b, ZS, ZS + SW); curb(Math.max(a, XW), ZS, b, ZS); }
    pave(XW - 8, XW, ZN, ZS); curb(XW, ZN, XW, ZS);                                                // mali trg na zahodnem koncu
    for (const X of [X1, X2]) for (const k of [-1, 1]) {
      pave(X + k * 6 - 1.5, X + k * 6 + 1.5, ZN - SW - SS, ZN - SW); pave(X + k * 6 - 1.5, X + k * 6 + 1.5, ZS + SW, ZS + SW + SS);
      curb(X + k * 4.5, ZN - SW - SS, X + k * 4.5, ZN); curb(X + k * 4.5, ZS, X + k * 4.5, ZS + SW + SS);
    }
    for (const X of [X1, X2]) { pave(X - 7.5, X + 7.5, ZN - SW - SS - 3, ZN - SW - SS); pave(X - 7.5, X + 7.5, ZS + SW + SS, ZS + SW + SS + 3); curb(X - 4.5, ZN - SW - SS, X + 4.5, ZN - SW - SS); curb(X - 4.5, ZS + SW + SS, X + 4.5, ZS + SW + SS); }
    pave(XE + 10, XE + 13, ZN - 50, ZS + 50); curb(XE + 10, ZN - 50, XE + 10, ZS + 50);
    pave(XE - 3, XE, ZN - 50, ZN - SW); pave(XE - 3, XE, ZS + SW, ZS + 50); curb(XE, ZN - 50, XE, ZN); curb(XE, ZS, XE, ZS + 50);
    for (const k of [-1, 1]) { pave(EX + k * 9.75 - 2.25, EX + k * 9.75 + 2.25, ZN - 18.5, ZN - SW); curb(EX + k * 7.5, ZN - 18.5, EX + k * 7.5, ZN); }
    pave(PK - 15, PK + 15, ZN - SW - 22, ZN - SW);                                                // mali trg z vodnjakom

    /* --- stavbe --- */
    const ZFN = ZN - SW, ZFS = ZS + SW;
    row('x', XW - 8, EX - 12, ZFN, 0, { hi: true }); row('x', EX + 12, X1 - 7.5, ZFN, 0, { lo: true, hi: true });
    row('x', X1 + 7.5, PK - 15, ZFN, 0, { lo: true, hi: true }); row('x', PK + 15, X2 - 7.5, ZFN, 0, { lo: true, hi: true }); row('x', X2 + 7.5, XE - 3, ZFN, 0, { lo: true, hi: true });
    row('x', XW - 8, X1 - 7.5, ZFS, PI, { hi: true }); row('x', X1 + 7.5, X2 - 7.5, ZFS, PI, { lo: true, hi: true }); row('x', X2 + 7.5, XE - 3, ZFS, PI, { lo: true, hi: true });
    for (const X of [X1, X2]) {   // ob prečnih ulicah in na njunih koncih
      row('z', ZFN - SS, ZFN - DEP, X - 7.5, PI / 2, { d: 12, shops: 0.25 }); row('z', ZFN - SS, ZFN - DEP, X + 7.5, -PI / 2, { d: 12, shops: 0.25 });
      row('z', ZFS + DEP, ZFS + SS, X - 7.5, PI / 2, { d: 12, shops: 0.25 }); row('z', ZFS + DEP, ZFS + SS, X + 7.5, -PI / 2, { d: 12, shops: 0.25 });
      row('x', X - 19.5, X + 19.5, ZFN - SS - 3, 0, { simple: true, d: 12 }); row('x', X - 19.5, X + 19.5, ZFS + SS + 3, PI, { simple: true, d: 12 });
    }
    row('z', ZN - 50, ZS + 50, XE + 13, -PI / 2, { shops: 0.5 });                                   // zaključek na vzhodu
    row('z', ZN - SW - 4, ZS + SW + 4, XW - 8, PI / 2, { shops: 0.7 });                             // zaključek na zahodu
    row('x', PK - 15, PK + 15, ZFN - 22, 0, { simple: true, d: 10 });                              // za trgom
    for (const [a, b] of [[XW + 6, X1 - 24], [X1 + 24, X2 - 24], [X2 + 24, XE - 8]]) row('x', a, b, ZFS + DEP + 24, PI, { simple: true, d: 12 });   // druga vrsta na jugu

    /* --- talne oznake --- */
    const WH = COL.line, YE = COL.yellow, gaps = [[X1 - 9.6, X1 + 9.6], [X2 - 9.6, X2 + 9.6]];
    function lineX(x0, x1, z, w, col, dash, gap, cut) {   // črta vzdolž ceste, prekinjena v križiščih
      const cuts = cut || gaps; let a = x0;
      const seg = (p, q) => { if (q - p < 0.5) return; if (!dash) rect(paint, (p + q) / 2, z, q - p, w, col); else for (let x = p; x + dash <= q; x += dash + gap) rect(paint, x + dash / 2, z, dash, w, col); };
      for (const [g0, g1] of cuts) { if (g0 > a && g0 < x1) { seg(a, g0); a = g1; } } seg(a, x1);
    }
    const cutC = [[EX - 8, EX + 8]].concat(gaps);
    lineX(XW + 4, XE - 3, ZC - 0.13, 0.12, WH, 0, 0, cutC); lineX(XW + 4, XE - 3, ZC + 0.13, 0.12, WH, 0, 0, cutC); lineX(EX - 8, EX + 8, ZC, 0.12, WH, 1.2, 1.2, []);
    for (const k of [-1, 1]) { lineX(XW + 4, XE - 3, ZC + k * 3.3, 0.12, WH, 3, 6); lineX(XW + 2, XE - 1, ZC + k * 6.6, 0.1, WH, 0, 0, k < 0 ? cutC : gaps); }
    function zebraX(x) { for (let z = ZN + 0.7; z < ZS - 0.4; z += 1.0) rect(paint, x, z, 3.0, 0.5, WH); }
    function zebraZ(X, z) { for (let x = X - 4; x <= X + 4.01; x += 1.0) rect(paint, x, z, 0.5, 3.0, WH); }
    for (const X of [X1, X2]) {
      zebraX(X - 7.2); zebraX(X + 7.2); zebraZ(X, ZN - 2.25); zebraZ(X, ZS + 2.25);
      rect(paint, X - 9.4, ZC + 3.3, 0.45, 6.5, WH); rect(paint, X + 9.4, ZC - 3.3, 0.45, 6.5, WH);                       // stop črti glavne ceste
      rect(paint, X - 2.3, ZN - 4.6, 4.2, 0.4, WH); rect(paint, X + 2.3, ZS + 4.6, 4.2, 0.4, WH);                         // stop črti prečnih ulic
      for (const [z0, z1] of [[ZN - SW - SS + 2, ZN - 6], [ZS + 6, ZS + SW + SS - 2]]) for (let z = z0; z + 3 < z1; z += 7) rect(paint, X, z + 1.5, 0.12, 3, WH);
    }
    zebraX(XS + 62); zebraX(XF + 40);
    for (let z = ZN - 49; z < ZS + 49; z += 7) rect(paint, XE + 5, z + 1.5, 0.12, 3, WH);
    rect(paint, XE - 0.6, ZC + 3.3, 0.45, 6.5, WH);
    // parkirna mesta ob robu (vzdolžno) + seznam mest za avtomobile
    const noPark = (x, north) => Math.abs(x - X1) < 13.5 || Math.abs(x - X2) < 13.5 || (north && Math.abs(x - EX) < 12) || Math.abs(x - (north ? BUS_N : BUS_S)) < 11 || Math.abs(x - (XS + 62)) < 5 || Math.abs(x - (XF + 40)) < 5;
    for (const north of [true, false]) {
      const zl = north ? ZC - 7.7 : ZC + 7.7;
      for (let x = XW + 7; x < XE - 9; x += 6.2) {
        if (noPark(x, north) || noPark(x + 6.2, north)) continue;
        rect(paint, x, zl, 0.1, 2.2, WH); rect(paint, x + 6.2, zl, 0.1, 2.2, WH);
        if (rnd() < 0.64) M.PARKED.push({ x: x + 3.1 + rr(-0.3, 0.3), z: zl + (north ? -0.12 : 0.12) + rr(-0.06, 0.06), a: north ? PI : 0, r: rnd(), r2: rnd() });
      }
    }
    // postajališči: rumena oznaka na vozišču
    for (const [bx, north] of [[BUS_S, false], [BUS_N, true]]) { const zl = north ? ZC - 7.7 : ZC + 7.7; for (const dz of [-1.05, 1.05]) rect(paint, bx, zl + dz, 17, 0.14, YE); for (const dx of [-8.5, 8.5]) rect(paint, bx + dx, zl, 0.14, 2.2, YE); for (let i = -3; i <= 3; i++) rect(paint, bx + i * 2.4, zl, 0.14, 2.6, YE, 0.9); }
    // štartna vrsta in cilj ulične dirke
    rect(paint, XS + 0.6, ZC, 0.4, 13.0, WH);
    for (const [gx, gz] of [[XS - 3, LANE[0]], [XS - 3, LANE[1]], [XS - 11, LANE[0]], [XS - 11, LANE[1]], [XS - 19, ZC + 3.3]]) { rect(paint, gx + 2.7, gz, 0.14, 2.7, WH); for (const k of [-1, 1]) rect(paint, gx + 1.4, gz + k * 1.3, 2.7, 0.12, WH); }
    for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) rect(paint, XF - 0.55 + j * 0.55, ZC - 6.6 + (i + 0.5) * 0.55, 0.55, 0.55, (i + j) % 2 ? 0xf5f5f0 : 0x2a2d33);
    // pokrovi jaškov in rešetke
    for (let x = XW + 15; x < XE - 5; x += 31) { cyl(solid, x + rr(-3, 3), 0, ZC + pick([-4.9, -1.6, 1.7, 5]), 0.34, 0.025, 0x767b82, 14); }
    for (let x = XW + 9; x < XE - 5; x += 23) for (const k of [-1, 1]) rect(paint, x, ZC + k * 8.5, 0.6, 0.36, 0x5b6066);

    /* --- ulična oprema --- */
    function bench(x, z, ry) { const F = frame(x, z, ry); F.b(0, KH + 0.42, 0, 1.7, 0.06, 0.46, 0x9a6b3f); F.b(0, KH + 0.58, -0.24, 1.7, 0.42, 0.05, 0x9a6b3f); for (const k of [-1, 1]) { F.b(k * 0.7, KH, 0, 0.07, 0.42, 0.42, 0x5b6770); F.b(k * 0.7, KH + 0.4, -0.24, 0.06, 0.6, 0.06, 0x5b6770); } }
    function bin(x, z) { cyl(solid, x, KH, z, 0.24, 0.78, 0x4f7d5a, 10); cyl(solid, x, KH + 0.78, z, 0.27, 0.06, 0x3f6347, 10); cyl(solid, x, KH, z, 0.05, 1.05, 0x8a9096, 6); }
    function rack(x, z) { for (let i = 0; i < 5; i++) { for (const k of [-1, 1]) cyl(solid, x + i * 0.7, KH, z + k * 0.35, 0.028, 0.8, 0xaab1b8, 5); box(solid, x + i * 0.7, KH + 0.78, z, 0.05, 0.05, 0.75, 0xaab1b8); } }
    function planter(x, z, long) { box(solid, x, KH, z, long ? 2.4 : 1.3, 0.55, 0.8, 0xb9b4a8); box(solid, x, KH + 0.5, z, (long ? 2.4 : 1.3) - 0.16, 0.08, 0.64, 0x5d4a3a); if (rnd() < 0.5) shrub(x, z, 0.7, KH + 0.5); else { flowers(x, z, KH + 0.5); if (long) flowers(x + 0.6, z, KH + 0.5); } }
    function hydrant(x, z) { cyl(solid, x, KH, z, 0.12, 0.62, COL.red, 8); cyl(solid, x, KH + 0.62, z, 0.15, 0.1, COL.red, 8, 0.5); box(solid, x, KH + 0.36, z, 0.42, 0.1, 0.1, 0xb92a22); }
    function postbox(x, z) { box(solid, x, KH, z, 0.3, 0.5, 0.3, 0x8a9096); box(solid, x, KH + 0.5, z, 0.5, 0.7, 0.42, YE); box(solid, x, KH + 1.2, z, 0.56, 0.06, 0.48, 0xd9a91f); }
    function cabinet(x, z) { box(solid, x, KH, z, 1.1, 1.25, 0.42, 0xa9b3ae); box(solid, x, KH + 1.25, z, 1.2, 0.05, 0.5, 0x8a9096); }
    function pit(x, z) { rect(paint, x, z, 1.5, 1.5, 0x6b5a48, 0, KH + 0.01); for (const k of [-1, 1]) { box(solid, x + k * 0.78, KH, z, 0.08, 0.05, 1.64, 0xa9a59a); box(solid, x, KH, z + k * 0.78, 1.64, 0.05, 0.08, 0xa9a59a); } }
    function head(x, y, z, dirA, on) {   // semaforska glava, obrnjena v smer dirA
      const F = frame(x, z, PI / 2 - dirA); F.b(0, y, 0, 0.38, 1.08, 0.3, 0x30363c);
      const cols = [[0xff3b30, 0x6a2521], [0xffc21a, 0x6a5521], [0x2fe36a, 0x1f5a33]];
      for (let i = 0; i < 3; i++) { F.b(0, y + 0.76 - i * 0.33, 0.16, 0.22, 0.22, 0.04, cols[i][i === on ? 0 : 1]); F.b(0, y + 0.99 - i * 0.33, 0.24, 0.28, 0.03, 0.2, 0x30363c); }
    }
    function signal(x, z, dirA, on, armTo) {   // steber + (neobvezno) roka nad voziščem do z = armTo
      cyl(solid, x, KH, z, 0.2, 0.5, 0x8a9096, 8); cyl(solid, x, KH, z, 0.075, armTo == null ? 3.5 : 6.2, 0x6b7279, 8);
      head(x + Math.cos(dirA) * 0.2, KH + 2.35, z + Math.sin(dirA) * 0.2, dirA, on);
      if (armTo != null) { const L = Math.abs(armTo - z); box(solid, x, KH + 6.0, (z + armTo) / 2, 0.14, 0.14, L, 0x6b7279); head(x + Math.cos(dirA) * 0.2, KH + 4.85, armTo, dirA, on); head(x + Math.cos(dirA) * 0.2, KH + 4.85, (z + armTo) / 2 + (armTo - z) * 0.08, dirA, on); }
    }
    function shelter(x, z, ry) {   // postajališče: nadstrešek s steklom in klopjo (brez besedil)
      const F = frame(x, z, ry);
      for (const k of [-1, 1]) for (const lz of [-0.62, 0.55]) F.c(k * 2.05, KH, lz, 0.05, 2.4, 0x6b7279, 6);
      F.b(0, KH + 2.4, 0, 4.5, 0.1, 1.75, 0x2f8bf2); F.b(0, KH + 2.5, 0, 4.3, 0.04, 1.55, 0xdfe6ea);
      F.b(0, KH + 0.25, -0.62, 4.0, 1.95, 0.05, 0xbfe3f5, glass); F.b(-2.05, KH + 0.25, -0.05, 0.05, 1.95, 1.1, 0xbfe3f5, glass);
      F.b(2.05, KH + 0.35, -0.05, 0.08, 1.75, 1.0, 0xf5f5f0); for (let i = 0; i < 4; i++) F.b(2.1, KH + 0.6 + i * 0.36, -0.05, 0.02, 0.2, 0.75, pick(AWN));
      F.b(-0.3, KH + 0.45, -0.38, 2.8, 0.06, 0.4, 0x9a6b3f); for (const k of [-1, 1]) F.b(-0.3 + k * 1.2, KH, -0.38, 0.06, 0.45, 0.36, 0x5b6770);
    }
    const nearGap = (x, north, d) => Math.abs(x - X1) < d || Math.abs(x - X2) < d || (north && Math.abs(x - EX) < d + 1);
    let fi = 0;
    for (let x = XW + 5; x < XE - 6; x += 7, fi++) for (const north of [true, false]) {
      if (nearGap(x, north, 12)) continue;
      const sg = north ? -1 : 1, zc = (north ? ZN : ZS) + sg * 1.15, zb = (north ? ZN : ZS) + sg * 3.3, bus = Math.abs(x - (north ? BUS_N : BUS_S)) < 9;
      if (fi % 4 === (north ? 0 : 2)) { lamp(x, (north ? ZN : ZS) + sg * 0.75, north ? -PI / 2 : PI / 2, KH, false); continue; }
      if (bus) continue;
      if (fi % 2 === 1) { pit(x, zc); tree(x, zc, rr(0.68, 0.84), KH); continue; }
      const q = rnd();
      if (q < 0.2) bench(x, zb - sg * 0.6, north ? 0 : PI); else if (q < 0.4) bin(x, zc); else if (q < 0.5) rack(x - 1.4, zc); else if (q < 0.66) planter(x, zc, rnd() < 0.5);
      else if (q < 0.72) hydrant(x, zc - sg * 0.4); else if (q < 0.78) postbox(x, zb); else if (q < 0.86) cabinet(x, zb + sg * 0.75); else if (q < 0.93) roadSign(6, x, zc - sg * 0.5, north ? 0 : PI, 2.3, 0.6);
    }
    shelter(BUS_S, ZS + 2.7, PI); shelter(BUS_N, ZN - 2.7, 0); roadSign(4, BUS_S + 4.2, ZS + 0.8, PI, 2.6, 0.7); roadSign(4, BUS_N - 4.2, ZN - 0.8, 0, 2.6, 0.7); bin(BUS_S - 3.4, ZS + 2.9); bin(BUS_N + 3.4, ZN - 2.9);
    // križišči: semaforji, znaki, stebrički
    for (const X of [X1, X2]) {
      signal(X - 9.8, ZS + 0.8, PI, 2, ZC + 3.3); signal(X + 9.8, ZN - 0.8, 0, 2, ZC - 3.3);
      signal(X - 5.3, ZN - 5.4, -PI / 2, 0); signal(X + 5.3, ZS + 5.4, PI / 2, 0);
      roadSign(3, X - 11.2, ZS + 0.8, PI, 2.6, 0.7); roadSign(3, X + 11.2, ZN - 0.8, 0, 2.6, 0.7);
      roadSign(2, X - 5.3, ZN - 9, -PI / 2, 2.4, 0.74); roadSign(2, X + 5.3, ZS + 9, PI / 2, 2.4, 0.74);
      for (const kx of [-1, 1]) for (const [zz, s2] of [[ZN, -1], [ZS, 1]]) { bollard(X + kx * 5.2, zz + s2 * 0.6, 0xd8dde2); bollard(X + kx * 5.9, zz + s2 * 0.6, 0xd8dde2); bollard(X + kx * 5.2, zz + s2 * 1.4, 0xd8dde2); }
      for (const kx of [-1, 1]) for (const [z0, s2] of [[ZN - SW - 8, -1], [ZS + SW + 8, 1]]) for (let j = 0; j < 3; j++) { const z = z0 + s2 * j * 11; if (j === 1) lamp(X + kx * 5.1, z, kx > 0 ? PI : 0, KH, false); else { pit(X + kx * 5.5, z); tree(X + kx * 5.5, z, 0.62, KH); } }
    }
    roadSign(3, XS + 58, ZS + 0.8, PI, 2.6, 0.7); roadSign(3, XS + 66, ZN - 0.8, 0, 2.6, 0.7); roadSign(3, XF + 36, ZS + 0.8, PI, 2.6, 0.7); roadSign(3, XF + 44, ZN - 0.8, 0, 2.6, 0.7);
    roadSign(5, XS + 14, ZS + 0.8, PI, 2.6, 0.74); roadSign(5, X1 + 16, ZS + 0.8, PI, 2.6, 0.74); roadSign(5, X2 + 16, ZS + 0.8, PI, 2.6, 0.74); roadSign(5, XE - 14, ZN - 0.8, 0, 2.6, 0.74); roadSign(7, XS + 150 - 30, ZS + 0.8, PI, 2.4, 0.6);
    // priključek dirkališča: STOP, prednostna cesta, zapornice ob izvozu
    roadSign(0, EX - 7.0, ZN - 3.0, -PI / 2, 2.6, 0.9, 0.03); roadSign(1, EX - 15, ZS + 0.8, PI, 2.6, 0.74); roadSign(1, EX + 15, ZN - 0.8, 0, 2.6, 0.74);
    for (const k of [-1, 1]) { for (let i = 0; i < 6; i++) box(solid, EX + k * 7.2, 0, ZN - 18 + i * 2.2 + 1.05, 0.45, 0.8, 2.1, i % 2 ? 0xf5f5f0 : COL.red); bollard(EX + k * 8.2, ZN - 0.7, 0xd8dde2); bollard(EX + k * 9.2, ZN - 0.7, 0xd8dde2); planter(EX + k * 10.2, ZN - 9, true); pit(EX + k * 10, ZN - 14.5); tree(EX + k * 10, ZN - 14.5, 0.7, KH); }
    // zahodni trg: stebrički, korita, klopi
    for (let z = ZN + 0.8; z < ZS; z += 1.7) bollard(XW - 0.5, z, 0xd8dde2);
    for (const z of [ZC - 5.5, ZC + 5.5]) { planter(XW - 4, z, true); bench(XW - 5.5, z + 2.4, PI / 2); } pit(XW - 4, ZC); tree(XW - 4, ZC, 0.9, KH); lamp(XW - 2, ZC - 8.2, 0, KH); lamp(XW - 2, ZC + 8.2, 0, KH);
    // mali trg z vodnjakom
    { const px = PK, pz = ZFN - 10; cyl(solid, px, KH, pz, 3.2, 0.5, 0xcfc9bc, 20); cyl(solid, px, KH + 0.42, pz, 2.85, 0.1, 0x6fc3e8, 20); cyl(solid, px, KH, pz, 0.5, 1.5, 0xcfc9bc, 10, 0.7); cyl(solid, px, KH + 1.5, pz, 1.0, 0.22, 0xcfc9bc, 14, 1.3); cyl(solid, px, KH + 1.66, pz, 1.1, 0.08, 0x8fd3f0, 14); blob(solid, px, KH + 2.05, pz, 0.25, 0.4, 0.25, 0xbfe9fa, 0);
      for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.5, bx = px + Math.cos(a) * 6.2, bz = pz + Math.sin(a) * 6.2; if (i % 2) bench(bx, bz, Math.atan2(-Math.cos(a), -Math.sin(a))); else planter(bx, bz, true); }
      for (const [dx, dz] of [[-12, -7], [12, -7], [-12, 5], [12, 5]]) { pit(px + dx, pz + dz); tree(px + dx, pz + dz, 0.85, KH); } lamp(px - 8, pz - 9.5, 0, KH); lamp(px + 8, pz - 9.5, 0, KH); bin(px - 5, pz + 7); bin(px + 5, pz + 7); rack(px + 8, pz + 8); }
    // zelenje za stavbami
    for (let i = 0; i < 90; i++) { const x = rr(XW, XE - 6), south = rnd() < 0.6, z = south ? rr(ZFS + DEP + 3, ZFS + DEP + 21) : rr(ZFN - DEP - 22, ZFN - DEP - 3); if (Math.abs(x - X1) < 22 || Math.abs(x - X2) < 22 || (!south && (Math.abs(x - EX) < 13 || Math.abs(x - PK) < 19))) continue; if (rnd() < 0.7) tree(x, z, rr(0.8, 1.2)); else shrub(x, z, rr(1, 1.6)); }

    /* --- štartni in ciljni portal ulične dirke --- */
    function gantry(x, txt, withLights) {
      const h = 6.6, span = ZS - ZN + 2.4;
      for (const z of [ZN - 1.2, ZS + 1.2]) { for (let j = 0; j < 7; j++) box(solid, x, KH + j * (h / 7), z, 0.46, h / 7, 0.46, j % 2 ? 0xf5f5f0 : COL.red); box(solid, x, KH, z, 1.0, 0.18, 1.0, 0x9aa0a6); }
      box(solid, x, KH + h, ZC, 0.5, 1.25, span, 0xe9ecef); box(solid, x, KH + h + 1.25, ZC, 0.62, 0.1, span + 0.2, COL.red);
      const tx = texBanner(txt, 1536);
      for (const d of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 1.05), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(x + 0.262 * d, KH + h + 0.625, ZC); m.rotation.y = d * PI / 2; scene.add(m); }
      if (withLights) {
        box(solid, x - 0.3, KH + h - 1.15, ZC, 0.34, 1.1, 7.4, 0x3a3f46);
        for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), new THREE.MeshBasicMaterial({ color: 0x4a1512 })); m.position.set(x - 0.52, KH + h - 0.6, ZC + (i - 2) * 1.35); scene.add(m); lights.push(m); }
      }
    }
    M.LIGHT0 = lights.length; gantry(XS + 6, 'ULIČNA DIRKA 500 m', true); gantry(XF, 'CILJ  ·  500 m', false);

    /* --- mreže --- */
    flatMesh(flatA, 0, T.asphalt, 0xa2a6ad, 9); flatMesh(flatP, KH, T.paving, 0xe6e0d4, 5);
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(plates.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(plates.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(plates.u, 2));
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: atlasTex(), alphaTest: 0.5, side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m); }
    M.ready = true;
  }
})();
