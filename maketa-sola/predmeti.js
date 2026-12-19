/* Šola vožnje – dodatki po vzoru prog igre: iz vsake nezamrznjene proge en gradnik (seznam v README, »Kaj je vzeto iz katere proge«).
   Graditelji prog igre potrebujejo podatke svoje proge in terena, zato so gradniki tukaj narejeni na novo, v slogu makete. Samo maketa za slike.
   Trdni predmeti gredo v obstoječo mrežo (solid), steklo v obstoječo prosojno mrežo; novi sta samo dve mreži: rastlinje (šopi trave, cvetje,
   trs, resa) in prevleke tal (madeži, pesek, kolesnice, steze): + 2 klica risanja. Pletivo na betonskem zidu gre v skupno mrežo pletiv.
   Lasten generator naključnih števil in mreža zasedenosti (1 m): nič novega ne stoji na vozišču, v koridorju šole ali v obstoječih predmetih.
   Brez napisov, brez puščic, brez ljudi. */
(function () {
  'use strict';
  const R = window.Realizem, PI = Math.PI, TG = R.TAG, V3 = THREE.Vector3;

  /* ---- zasedenost: celice 1 m, zasede jih vsak trikotnik, ki sega nad 0,3 m ---- */
  const GX0 = -420, GZ0 = -330, GW = 1060, GH = 1160, grid = new Uint8Array(GW * GH);
  const cell = (x, z) => { const i = Math.floor(x - GX0), j = Math.floor(z - GZ0); return i < 0 || j < 0 || i >= GW || j >= GH ? -1 : j * GW + i; };
  R.occFeed = function (p) {
    for (let i = 0; i + 8 < p.length; i += 9) {
      if (Math.max(p[i + 1], p[i + 4], p[i + 7]) < 0.3) continue;
      const ax = p[i], az = p[i + 2], bx = p[i + 3], bz = p[i + 5], cx = p[i + 6], cz = p[i + 8];
      const e = Math.max(Math.hypot(bx - ax, bz - az), Math.hypot(cx - ax, cz - az), Math.hypot(cx - bx, cz - bz)), n = Math.max(1, Math.ceil(e / 0.8));
      for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const k = cell(ax + ((bx - ax) * a + (cx - ax) * b) / n, az + ((bz - az) * a + (cz - az) * b) / n); if (k >= 0) grid[k] = 1; }
    }
  };
  const scan = (x, z, r, fn) => { const n = Math.max(1, Math.ceil(r)), st = r / n; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (fn(cell(x + i * st, z + j * st))) return true; return false; };
  const free = (x, z, r) => !scan(x, z, r, k => k < 0 || grid[k]);
  const take = (x, z, r) => { scan(x, z, r, k => { if (k >= 0) grid[k] = 1; }); };
  R.occ = { free, take };

  /* ---- atlasa: rastlinje (2 × 2) in prevleke tal (2 × 2) ---- */
  function texVeg(rnd) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), rr = (a, b) => a + (b - a) * rnd();
    const blade = (x0, yb, x1, yt, w, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0 - w / 2, yb); g.quadraticCurveTo(x0 - w / 2, (yb + yt) / 2, x1, yt); g.quadraticCurveTo(x0 + w / 2, (yb + yt) / 2, x0 + w / 2, yb); g.fill(); };
    const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); };
    // 0: šop trave
    for (let i = 0; i < 44; i++) { const x = 64 + rr(-30, 30); blade(x, 127, x + (x - 64) * rr(0.6, 1.3) + rr(-8, 8), rr(8, 62), rr(7, 11), `hsl(${rr(68, 98)},${rr(34, 50)}%,${rr(40, 62)}%)`); }
    // 1: travniško cvetje
    for (let i = 0; i < 30; i++) { const x = 192 + rr(-34, 34), xt = x + rr(-14, 14), yt = rr(22, 78); blade(x, 127, xt, yt, rr(6, 9), `hsl(${rr(80, 105)},${rr(36, 48)}%,${rr(38, 54)}%)`); if (i % 2) dot(xt, yt, rr(6, 9), ['#f4f1e6', '#f2c230', '#b58ae0', '#e2603a', '#f4f1e6'][i % 5]); }
    // 2: visok trs s peresi
    for (let i = 0; i < 26; i++) { const x = 64 + rr(-34, 34), xt = x + rr(-22, 22), yt = 128 + rr(6, 40); blade(x, 255, xt, yt, rr(7, 10), `hsl(${rr(62, 88)},${rr(38, 52)}%,${rr(44, 62)}%)`); if (i % 3 === 0) { g.fillStyle = '#dccfa6'; g.beginPath(); g.ellipse(xt, yt + 9, 5, 13, rr(-0.4, 0.4), 0, 6.3); g.fill(); } }
    // 3: nizka resa
    for (let i = 0; i < 46; i++) { const x = 192 + rr(-40, 40), xt = x + rr(-10, 10), yt = 128 + rr(48, 96); blade(x, 255, xt, yt, rr(8, 12), `hsl(${rr(70, 100)},${rr(22, 34)}%,${rr(30, 42)}%)`); for (let k = 0; k < 3; k++) dot(xt + rr(-5, 5), yt + rr(0, 22), rr(3.5, 5.5), `hsl(${rr(300, 330)},${rr(34, 48)}%,${rr(52, 66)}%)`); }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function texDec(rnd) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), rr = (a, b) => a + (b - a) * rnd();
    const soft = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(0.55, `rgba(255,255,255,${a * 0.75})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
    const clip = (i, fn) => { g.save(); g.beginPath(); g.rect((i % 2) * 128, (i >> 1) * 128, 128, 128); g.clip(); fn((i % 2) * 128, (i >> 1) * 128); g.restore(); };
    clip(0, (ox, oy) => { soft(ox + 64, oy + 64, 40, 0.9); for (let i = 0; i < 9; i++) soft(ox + 64 + rr(-26, 26), oy + 64 + rr(-26, 26), rr(12, 24), 0.7); });                       // madež
    clip(1, (ox, oy) => { for (let y = -10; y < 140; y += 5) for (const x of [36, 92]) soft(ox + x + rr(-3, 3), oy + y, rr(13, 17), 0.55); for (let i = 0; i < 40; i++) soft(ox + rr(20, 108), oy + rr(0, 128), rr(4, 9), 0.25); });   // kolesnici
    clip(2, (ox, oy) => { for (let i = 0; i < 420; i++) { const x = 64 + (rnd() + rnd() + rnd() - 1.5) * 50; soft(ox + x, oy + rr(-4, 132), rr(1.6, 4.5), rr(0.5, 0.95)); } });        // posuto zrnje
    clip(3, (ox, oy) => { for (let y = -10; y < 140; y += 6) soft(ox + 64 + rr(-6, 6), oy + y, rr(40, 50), 0.6); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 30; i++) soft(ox + rr(8, 120), oy + rr(0, 128), rr(4, 10), 0.35); g.globalCompositeOperation = 'source-over'; });   // pas
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }

  R.predmeti = function (ctx) {
    const { scene, solid, glass, mat, tint, blob, bays, fenceQ } = ctx, S = window.Steza, M = window.Mesto, RC = { mat, tint, blob };
    const rnd = R.mulberry(77031), rr = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];
    R.occFeed(solid.p); R.occFeed(ctx.straw.p);
    const B = solid, GY = -0.05, info = {}, cnt = k => { info[k] = (info[k] || 0) + 1; };
    const fr = (x, y, z, ry, b) => R.frame(RC, b || B, x, y, z, ry || 0);
    const col = (hex, k) => tint(hex, k);
    const seg = (ax, az, bx, bz, y, h, th, c, tag, vk) => B.add(R.geo('box', tag, vk), mat((ax + bx) / 2, y + h / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az), h, th, -Math.atan2(bz - az, bx - ax)), c);
    const tri = (A, Bq, C, c) => { const cc = new THREE.Color(c), n = new V3().subVectors(Bq, A).cross(new V3().subVectors(C, A)).normalize(); if (n.y < 0) n.negate();
      for (const q of [[A, Bq, C], [A, C, Bq]]) for (const v of q) { B.p.push(v.x, v.y, v.z); B.n.push(n.x, n.y, n.z); B.c.push(cc.r, cc.g, cc.b); B.u.push(0.5, 0.5); } };

    /* ---- rastlinje: prekrižani ploskvi, obe strani izrecno, normale navzgor (enaka osvetlitev kot trava) ---- */
    const vg = { p: [], n: [], c: [], u: [] }; let nVeg = 0;
    function tuft(x, y, z, w, h, type, k, tintc) {
      const u0 = (type % 2) * 0.5 + 0.012, u1 = u0 + 0.476, vb = (type < 2 ? 0.5 : 0) + 0.012, vt = vb + 0.476, a0 = rnd() * PI, tc = tintc || [0.95, 1, 0.9]; nVeg++;
      for (let q = 0; q < 2; q++) { const a = a0 + q * PI / 2, dx = Math.cos(a) * w / 2, dz = Math.sin(a) * w / 2;
        const P = [[x - dx, y, z - dz, u0, vb, 0.72], [x + dx, y, z + dz, u1, vb, 0.72], [x + dx, y + h, z + dz, u1, vt, 1.05], [x - dx, y + h, z - dz, u0, vt, 1.05]];
        for (const i of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) { const v = P[i]; vg.p.push(v[0], v[1], v[2]); vg.n.push(0, 1, 0); vg.c.push(tc[0] * k * v[5], tc[1] * k * v[5], tc[2] * k * v[5]); vg.u.push(v[3], v[4]); } }
    }
    const grass = (x, z, y, s) => tuft(x, y == null ? -0.06 : y, z, rr(0.7, 1.15) * (s || 1), rr(0.42, 0.78) * (s || 1), 0, rr(0.82, 1.1));

    /* ---- prevleke tal: vodoravne ploskve z mehkim robom ---- */
    const dc = { p: [], n: [], c: [], u: [] };
    function dquad(P0, P1, P2, P3, y, c, type) {   // P0–P1 začetni rob (u 0..1), P3–P2 končni rob
      const u0 = (type % 2) * 0.5 + 0.015, u1 = u0 + 0.47, v0 = (type < 2 ? 0.5 : 0) + 0.015, v1 = v0 + 0.47, cc = new THREE.Color(c);
      const V = [[P0, u0, v0], [P1, u1, v0], [P2, u1, v1], [P3, u0, v1]], up = (P1[1] - P0[1]) * (P2[0] - P0[0]) - (P1[0] - P0[0]) * (P2[1] - P0[1]) > 0;
      for (const i of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const v = V[i]; dc.p.push(v[0][0], y, v[0][1]); dc.n.push(0, 1, 0); dc.c.push(cc.r, cc.g, cc.b); dc.u.push(v[1], v[2]); }
    }
    function decal(x, z, y, w, l, ang, c, type) {   // w prečno, l vzdolž smeri ang
      const ax = Math.cos(ang) * l / 2, az = Math.sin(ang) * l / 2, bx = -Math.sin(ang) * w / 2, bz = Math.cos(ang) * w / 2;
      dquad([x - ax - bx, z - az - bz], [x - ax + bx, z - az + bz], [x + ax + bx, z + az + bz], [x + ax - bx, z + az - bz], y, c, type);
    }
    function dpath(pts, w, y, c, type) {
      for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], q = i ? pts[i - 1] : a, e = i + 2 < pts.length ? pts[i + 2] : b;
        const n0 = Math.atan2(b[1] - q[1], b[0] - q[0]), n1 = Math.atan2(e[1] - a[1], e[0] - a[0]), h = w / 2;
        dquad([a[0] + Math.sin(n0) * h, a[1] - Math.cos(n0) * h], [a[0] - Math.sin(n0) * h, a[1] + Math.cos(n0) * h], [b[0] - Math.sin(n1) * h, b[1] + Math.cos(n1) * h], [b[0] + Math.sin(n1) * h, b[1] - Math.cos(n1) * h], y, c, type); }
    }

    /* ---- gradniki (lokalni okvir: +z gleda proti cesti ali obiskovalcu) ---- */
    const ST = 0xb9c0c6, WD = 0x9a7b55, WDK = 0x6b5440, CON = 0xc4c1b8, WH = 0xf5f5f0, RED = 0xd9342b, OR = 0xf36a1c;
    const P = {};
    P.tower = f => {   // predalčni reflektorski stolp s panelom luči
      const H = 13, b0 = 0.9, b1 = 0.38, c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]], lv = 5, st = 0x9aa3ab;
      f.b(0, 0, 0, 2.4, 0.25, 2.4, CON, TG.concrete);
      for (let i = 0; i < 4; i++) { const [cx, cz] = c4[i], [nx, nz] = c4[(i + 1) % 4]; f.rod([cx * b0, 0.25, cz * b0], [cx * b1, H, cz * b1], 0.06, st, 4);
        for (let l = 0; l < lv; l++) { const y0 = 0.25 + (H - 0.25) * l / lv, y1 = 0.25 + (H - 0.25) * (l + 1) / lv, w0 = b0 + (b1 - b0) * l / lv, w1 = b0 + (b1 - b0) * (l + 1) / lv;
          f.rod(l % 2 ? [cx * w0, y0, cz * w0] : [nx * w0, y0, nz * w0], l % 2 ? [nx * w1, y1, nz * w1] : [cx * w1, y1, cz * w1], 0.03, st, 4); f.rod([cx * w1, y1, cz * w1], [nx * w1, y1, nz * w1], 0.03, st, 4); } }
      f.b(0, H, 0, 1.1, 0.12, 1.1, st); f.b(0, H + 0.12, 0.3, 3.4, 1.9, 0.14, 0x7d858d);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) f.b(-1.2 + i * 0.8, H + 0.3 + j * 0.6, 0.42, 0.62, 0.44, 0.1, 0xfff3cf);
    };
    P.umbrella = (f, c) => {   // enobarven senčnik in zložljiv stol
      f.c(0, 0, 0, 0.3, 0.08, 0x8c9198, 8); f.c(0, 0, 0, 0.025, 2.35, 0xdfe3e6, 5); f.k(0, 2.05, 0, 1.45, 0.5, c);
      f.b(0.8, 0.42, 0.2, 0.46, 0.04, 0.44, 0x3f7fbf); f.b(0.8, 0.46, -0.03, 0.46, 0.5, 0.04, 0x3f7fbf, 0, 0, 0, -0.2); for (const [x, z] of [[0.6, 0.02], [1.0, 0.02], [0.6, 0.4], [1.0, 0.4]]) f.c(x, 0, z, 0.015, 0.42, ST, 4);
    };
    P.fire = f => {   // gasilna točka: prazna tabla z rdečim robom, gasilniki, zaboj s peskom
      for (const x of [-0.5, 0.5]) f.c(x, 0, 0, 0.035, 1.9, ST, 5); f.b(0, 0.95, 0, 1.1, 0.9, 0.05, RED); f.b(0, 1.0, 0.03, 0.92, 0.8, 0.02, 0xe9e6dc);
      f.b(0, 0, 0.4, 1.2, 0.08, 0.5, CON, TG.concrete); for (const x of [-0.3, 0, 0.3]) { f.c(x, 0.08, 0.4, 0.085, 0.48, RED, 7); f.c(x, 0.56, 0.4, 0.04, 0.1, 0x3d4046, 5); }
      f.b(1.0, 0, 0.3, 0.5, 0.45, 0.5, RED); f.b(1.0, 0.45, 0.3, 0.54, 0.05, 0.54, 0xc9c6bd);
    };
    P.pad = f => {   // dvignjena sodniška ploščad z ograjo in oranžno ploščo
      f.b(0, 0, 0, 3.0, 0.4, 2.4, CON, TG.concrete); f.b(0, 0, -1.5, 1.0, 0.2, 0.6, CON, TG.concrete);
      const st = 0xd8dde2; for (const [x, z] of [[-1.4, 1.1], [0, 1.1], [1.4, 1.1], [-1.4, -1.1], [1.4, -1.1]]) f.c(x, 0.4, z, 0.03, 1.05, st, 5);
      for (const y of [0.95, 1.45]) { f.rod([-1.4, y, 1.1], [1.4, y, 1.1], 0.025, st, 4); f.rod([-1.4, y, 1.1], [-1.4, y, -1.1], 0.025, st, 4); f.rod([1.4, y, 1.1], [1.4, y, -1.1], 0.025, st, 4); }
      f.b(0, 0.55, 1.14, 2.6, 0.8, 0.04, 0xf2762a);
    };
    P.spur = (f, len) => { f.b(0, 0, 1.2 + len / 2, 3.0, 0.035, len, 0x55585d); for (const x of [-1.38, 1.38]) f.b(x, 0.035, 1.2 + len / 2, 0.12, 0.006, len, 0xeceee8); };   // asfaltni dovoz z belima robnima črtama
    P.canopy = f => {   // prostostoječa nadstrešnica z metuljasto streho
      for (const [x, z] of [[-2.4, -1.2], [2.4, -1.2], [-2.4, 1.2], [2.4, 1.2]]) f.c(x, 0, z, 0.07, 2.9, 0xd8dde2, 6);
      f.b(0, 2.75, -1.05, 6.4, 0.1, 2.5, 0xeef1f3, 0, 0, 0, -0.16); f.b(0, 2.75, 1.05, 6.4, 0.1, 2.5, 0xeef1f3, 0, 0, 0, 0.16); f.b(0, 2.6, 0, 6.0, 0.12, 0.2, ST);
      f.b(0, 0, 0, 5.6, 0.06, 3.0, 0xc9c6bd, TG.slab); f.b(0, 0.42, -0.9, 3.2, 0.06, 0.45, WD, TG.wood); for (const x of [-1.3, 1.3]) f.b(x, 0, -0.9, 0.08, 0.42, 0.4, 0x8c9198);
    };
    P.banners = f => { const cs = [0x2f8fe2]; for (let i = 0; i < 1; i++) { const x = 0; f.c(x, 0, 0, 0.3, 0.06, 0x8c9198, 7); f.c(x, 0, 0, 0.03, 4.6, 0xe6e9ec, 5); f.b(x + 0.4, 1.7, 0, 0.72, 2.8, 0.03, cs[i]); f.b(x + 0.2, 4.47, 0, 0.5, 0.03, 0.03, 0xe6e9ec); } };   // ena enobarvna pokončna zastava (prej tri, ena rumena)
    P.barrier = f => {   // zapora na kozah in letev med stožcema
      for (const x of [-1.1, 1.1]) { f.rod([x, 0, -0.35], [x, 1.0, 0], 0.03, 0xe6e9ec, 4); f.rod([x, 0, 0.35], [x, 1.0, 0], 0.03, 0xe6e9ec, 4); }
      for (let i = 0; i < 8; i++) f.b(-1.05 + i * 0.3, 0.72, 0, 0.3, 0.22, 0.04, i % 2 ? WH : OR);
      for (const x of [2.2, 4.0]) { f.b(x, 0, 0, 0.42, 0.04, 0.42, OR); f.k(x, 0.04, 0, 0.17, 0.62, OR); }
      for (let i = 0; i < 6; i++) f.b(2.35 + i * 0.3, 0.5, 0, 0.3, 0.06, 0.06, i % 2 ? WH : RED);
    };
    P.crowd = f => { for (let i = 0; i < 4; i++) { const x0 = (i - 2) * 2.15 + 0.07; f.b(x0 + 1, 1.05, 0, 2.0, 0.04, 0.04, ST); f.b(x0 + 1, 0.2, 0, 2.0, 0.04, 0.04, ST); for (let j = 0; j <= 8; j++) f.b(x0 + j * 0.25, 0.2, 0, 0.025, 0.87, 0.025, ST); for (const x of [x0 + 0.2, x0 + 1.8]) f.b(x, 0, 0, 0.05, 0.03, 0.6, ST); } };   // prenosne ograje
    P.culvert = f => {   // prepust: čelni zid, cev, krilna zidova
      f.b(0, -0.15, 0, 2.4, 0.95, 0.3, CON, TG.concrete); f.b(0, 0.8, 0, 2.6, 0.1, 0.4, 0xb5b2a8, TG.concrete);
      f.c(0, 0.03, -0.2, 0.42, 0.6, 0x9d9a92, 10, 1, TG.concrete, PI / 2); f.c(0, 0.3, 0.14, 0.34, 0.06, 0x1f2023, 10, 1, 0, PI / 2);
      for (const sx of [-1, 1]) f.b(sx * 1.5, -0.15, 0.55, 0.25, 0.7, 1.1, CON, TG.concrete, 0, sx * 0.5);
    };
    P.stripes = f => { for (let k = -1; k <= 1; k++) { const x0 = k * 3.1; for (const x of [x0 - 1.0, x0 + 1.0]) f.c(x, 0, 0, 0.04, 1.7, ST, 5); f.b(x0, 0.95, 0, 2.5, 0.7, 0.04, 0xcfd4d8); for (let i = 0; i < 6; i++) f.b(x0 - 1.0 + i * 0.4, 0.97, 0.04, 0.4, 0.66, 0.03, i % 2 ? WH : RED); } };   // rdeče-bele table (brez puščic)
    P.dusty = f => { for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, d = i ? rr(0.5, 1.1) : 0, r = rr(0.45, 0.8); f.s(Math.cos(a) * d, r * 0.55, Math.sin(a) * d, r, r * 0.7, r, col(0x8f9878, rr(0.9, 1.08)), TG.leaf, true, rnd() * 3); } };
    P.boulders = f => { for (let i = 0; i < 4; i++) { const a = rnd() * 6.28, d = i ? rr(0.9, 1.9) : 0, r = i ? rr(0.3, 0.65) : rr(0.8, 1.2); f.s(Math.cos(a) * d, r * 0.42, Math.sin(a) * d, r, r * 0.7, r * rr(0.8, 1.2), col(pick([0x9a9184, 0xa39a8c, 0x8c8479]), rr(0.92, 1.06)), 0, i > 0, rnd() * 3); } };
    P.gorse = f => { for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, d = i ? rr(0.6, 1.0) : 0, r = i ? rr(0.5, 0.7) : rr(0.8, 1.05), x = Math.cos(a) * d, z = Math.sin(a) * d; f.s(x, r * 0.62, z, r, r * 0.78, r, col(0x55713c, rr(0.9, 1.1)), TG.leaf, i > 0, rnd() * 3);
      for (let j = 0; j < (i ? 3 : 6); j++) { const b = rnd() * 6.28, e = rr(0.2, 1.3); f.s(x + Math.cos(b) * Math.cos(e) * r * 0.9, r * 0.62 + Math.sin(e) * r * 0.72, z + Math.sin(b) * Math.cos(e) * r * 0.9, 0.17, 0.13, 0.17, 0xe6c320, 0, true); } } };
    P.table = (f, x, y, z) => { const wd = 0xa98a62; f.b(x, y + 0.72, z, 1.8, 0.06, 0.8, wd, TG.wood); for (const s of [-1, 1]) { f.b(x, y + 0.42, z + s * 0.72, 1.8, 0.05, 0.28, wd, TG.wood); f.b(x + s * 0.7, y, z, 0.08, 0.72, 1.6, 0x7a6248, TG.wood); } };
    P.hut = f => {   // koča: kamnit podstavek, lesen zgornji del, skodlasta streha
      f.b(0, 0, 0, 5.2, 1.1, 4.2, 0xa59f93, TG.stone, 2); f.b(0, 1.1, 0, 5.0, 1.5, 4.0, 0x8a6a48, TG.wood);
      for (const sz of [-1, 1]) f.b(0, 3.12, sz * 1.12, 5.9, 0.12, 2.75, 0x5b4a3c, TG.wood, 0, 0, sz * 0.55);
      f.b(0, 2.6, 0, 5.0, 0.62, 2.1, 0x8a6a48, TG.wood); f.b(0, 3.2, 0, 5.0, 0.4, 0.9, 0x8a6a48, TG.wood);
      f.b(0.9, 1.1, 2.03, 0.9, 1.4, 0.06, 0x4f3c2c, TG.wood); f.b(-1.2, 1.5, 2.03, 0.9, 0.7, 0.05, 0x9fb7c6, TG.glass, 1); f.b(-1.2, 1.4, 2.06, 1.1, 0.06, 0.12, 0x5b4a3c);
      f.b(-1.6, 2.9, -0.6, 0.6, 1.5, 0.6, 0xa59f93, TG.stone, 2); f.b(0.9, 0, 2.5, 1.4, 0.18, 0.9, 0xa59f93, TG.stone, 1);
    };
    P.platform = f => {   // razgledna ploščad z ograjo, stopnicami in skalo
      const dk = 0x7a6248; f.b(0, 0.9, 0, 4.4, 0.14, 3.2, WD, TG.wood);
      for (const x of [-2, 0, 2]) for (const z of [-1.4, 1.4]) f.b(x, 0, z, 0.16, 0.9, 0.16, dk, TG.wood);
      for (const [x, z] of [[-2.1, 1.5], [0, 1.5], [2.1, 1.5], [-2.1, -1.5], [2.1, -1.5], [-2.1, 0], [2.1, 0]]) f.b(x, 1.04, z, 0.1, 1.05, 0.1, dk, TG.wood);
      for (const y of [1.55, 2.02]) { f.b(0, y, 1.5, 4.3, 0.07, 0.07, WD, TG.wood); for (const x of [-2.1, 2.1]) f.b(x, y, 0, 0.07, 0.07, 3.0, WD, TG.wood); }
      for (let i = 0; i < 4; i++) f.b(1.2, i * 0.225, -1.75 - (3 - i) * 0.3, 1.2, 0.06, 0.3, WD, TG.wood); for (const x of [0.6, 1.8]) f.rod([x, 0, -2.85], [x, 0.95, -1.6], 0.05, dk, 4);
      f.s(-3.5, 0.6, 0.6, 1.3, 0.9, 1.0, 0x9a9184, 0, false, 0.7);
    };
    P.picnic = f => {   // pokrita miza
      for (const [x, z] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]]) f.b(x, 0, z, 0.14, 2.2, 0.14, WDK, TG.wood);
      for (const sz of [-1, 1]) f.b(0, 2.5, sz * 0.82, 3.9, 0.08, 2.0, 0x8b4a36, TG.tile, 0, 0, sz * 0.5); f.b(0, 2.15, 0, 3.2, 0.1, 0.1, WDK, TG.wood); P.table(f, 0, 0, 0);
    };
    P.guide = f => { f.b(0, 0, 0, 0.12, 2.3, 0.12, 0x8a6a48, TG.wood); for (const [y, r] of [[2.0, 0.3], [1.72, -1.2], [1.44, 2.2]]) f.b(0, y, 0, 0.8, 0.2, 0.04, 0xb89a68, TG.wood, 0, r); f.b(0, 2.3, 0, 0.18, 0.04, 0.18, WDK); };   // macesnov kažipot s praznimi deščicami
    P.woodRack = f => { for (const z of [-0.25, 0.25]) f.b(0, 0.35, z, 2.4, 0.08, 0.08, WD, TG.wood); for (let i = 0; i < 7; i++) f.b(-1.05 + i * 0.35, 0.05, 0, 0.05, 0.4, 0.6, 0x8a6a48, TG.wood); for (const x of [-1.2, 1.2]) f.b(x, 0, 0, 0.1, 0.5, 0.7, 0x7a6248, TG.wood); };
    P.bench = f => {   // klop z naslonom in ročaji
      const wd = 0xa5764a, st = 0x5f666d; for (let i = 0; i < 3; i++) f.b(0, 0.44, -0.16 + i * 0.16, 1.8, 0.04, 0.13, wd, TG.wood); for (let i = 0; i < 2; i++) f.b(0, 0.62 + i * 0.19, -0.3 - i * 0.05, 1.8, 0.14, 0.04, wd, TG.wood, 0, 0, -0.25);
      for (const x of [-0.8, 0.8]) { f.b(x, 0, 0, 0.06, 0.44, 0.5, st); f.b(x, 0.44, -0.3, 0.05, 0.5, 0.05, st, 0, 0, 0, -0.25); f.b(x, 0.64, 0.02, 0.05, 0.04, 0.5, st); f.b(x, 0.44, 0.24, 0.05, 0.22, 0.05, st); }
    };
    P.shelter = (f, fg) => {   // steklena čakalnica brez oglasov
      const st = 0x8c9198; for (const x of [-2.1, 0, 2.1]) f.b(x, 0, -0.7, 0.08, 2.5, 0.08, st); for (const x of [-2.1, 2.1]) f.b(x, 0, 0.7, 0.08, 2.5, 0.08, st);
      f.b(0, 2.5, 0, 4.6, 0.1, 1.9, 0xdfe3e6); f.b(0, 2.42, 0.9, 4.6, 0.08, 0.06, st);
      fg.b(0, 0.25, -0.7, 4.1, 2.1, 0.03, 0x9fc4d8); for (const x of [-2.1, 2.1]) fg.b(x, 0.25, 0, 0.03, 2.1, 1.3, 0x9fc4d8);
      f.b(0, 0.45, -0.4, 3.0, 0.05, 0.4, 0xa5764a, TG.wood); for (const x of [-1.3, 1.3]) f.b(x, 0, -0.4, 0.06, 0.45, 0.36, st);
    };
    P.sheet = f => {   // nadstrešek z valovito pločevino
      const st = 0x7d858d; for (const [x, z, h] of [[-1.9, -1.1, 2.2], [1.9, -1.1, 2.2], [-1.9, 1.1, 2.6], [1.9, 1.1, 2.6]]) f.b(x, 0, z, 0.09, h, 0.09, st);
      f.b(0, 2.38, 0, 4.4, 0.05, 2.9, 0xb9c2c8, TG.sheet, 0, 0, -0.18); f.b(0, 0.5, -1.12, 3.8, 1.5, 0.04, 0xa9b6bd, TG.sheet); f.b(0, 0.42, -0.75, 3.0, 0.06, 0.4, WD, TG.wood); for (const x of [-1.3, 1.3]) f.b(x, 0, -0.75, 0.07, 0.42, 0.36, st);
    };
    P.planter = f => {   // opažno korito s hibiskusom
      f.b(0, 0, 0, 2.6, 0.6, 1.0, 0xbdb9ae, TG.concrete); f.b(0, 0.6, 0, 2.3, 0.03, 0.7, 0x5a4636);
      for (const x of [-0.75, 0, 0.75]) { const r = rr(0.38, 0.5); f.s(x, 0.6 + r * 0.8, 0, r, r * 0.95, r * 0.9, col(0x3f7a3c, rr(0.9, 1.1)), TG.leaf, false, rnd() * 3);
        for (let j = 0; j < 5; j++) { const a = rnd() * 6.28, e = rr(0.1, 1.2); f.s(x + Math.cos(a) * Math.cos(e) * r * 0.95, 0.6 + r * 0.8 + Math.sin(e) * r * 0.9, Math.sin(a) * Math.cos(e) * r * 0.9, 0.09, 0.09, 0.09, 0xd8263c, 0, true); } }
    };
    P.terrace = f => {   // terasa s terakoto, nizkim zidom in betonskimi stopnicami
      f.b(0, 0, 0, 9, 0.45, 6, 0xc9c2b4, TG.stone, 1); f.b(0, 0.45, 0, 8.8, 0.04, 5.8, 0xb5653f, TG.slab);
      const wl = 0xe9e4d8; f.b(0, 0.45, -2.85, 9, 0.6, 0.3, wl, TG.plaster); for (const x of [-4.35, 4.35]) f.b(x, 0.45, 0, 0.3, 0.6, 6, wl, TG.plaster);
      f.b(0, 1.05, -2.85, 9.1, 0.07, 0.4, 0xb5653f, TG.tile); for (const x of [-4.35, 4.35]) f.b(x, 1.05, 0, 0.4, 0.07, 6.1, 0xb5653f, TG.tile);
      for (let i = 0; i < 3; i++) f.b(0, 0, 3.17 + i * 0.34, 3.2, 0.45 - (i + 1) * 0.1125, 0.34, CON, TG.concrete);
      P.table(f, -2, 0.49, -0.6); f.c(2.6, 0.49, -1.4, 0.45, 0.5, 0xb5653f, 8, 0.8); f.s(2.6, 1.35, -1.4, 0.5, 0.55, 0.5, col(0x3f7a3c, 1), TG.leaf);
    };
    P.gate = f => {   // vratarnica s štirikapno opečno streho
      f.b(0, 0, 0, 3.6, 0.5, 3.6, 0xa59f93, TG.stone, 1); f.b(0, 0.5, 0, 3.4, 2.3, 3.4, 0xefe6d2, TG.plaster);
      f.b(0, 2.75, 0, 4.0, 0.1, 4.0, 0xd9d2c2); f.c(0, 2.85, 0, 2.95, 1.5, 0xb5553a, 4, 0.04, TG.tile, 0, PI / 4);
      f.b(0.6, 0.5, 1.71, 0.9, 1.9, 0.05, WDK, TG.wood); f.b(-0.8, 1.3, 1.71, 0.9, 0.9, 0.05, 0x9fb7c6, TG.glass, 2); for (const sx of [-1, 1]) f.b(sx * 1.71, 1.3, 0, 0.05, 0.9, 1.1, 0x9fb7c6, TG.glass, 4);
    };
    P.rail = f => {   // ograja pločnika s cvetličnim koritom
      const st = 0x6f777f; for (const x of [-1.5, 1.5]) f.b(x, 0, 0, 0.06, 1.0, 0.06, st); f.b(0, 0.95, 0, 3.0, 0.05, 0.05, st); f.b(0, 0.33, 0, 3.0, 0.04, 0.04, st); for (let i = 1; i < 8; i++) f.b(-1.5 + i * 0.375, 0.37, 0, 0.025, 0.58, 0.025, st);
      f.b(0, 0.72, 0.16, 2.4, 0.2, 0.26, 0x5f666d);
      for (let i = 0; i < 5; i++) { f.s(-0.95 + i * 0.48, 0.97, 0.16, 0.26, 0.17, 0.2, col(0x3f7a3c, rr(0.9, 1.1)), TG.leaf, true, rnd() * 3); f.s(-0.95 + i * 0.48 + rr(-0.1, 0.1), 1.09, 0.16 + rr(-0.05, 0.05), 0.09, 0.07, 0.09, pick([0xd8263c, 0xf2c230, 0xe6e0f0, 0xd85aa0]), 0, true); }
    };

    /* ---- ob stezi: enaka pravila tal kot v detajli.js ---- */
    const HW = S.TW / 2, eY = (u, sg) => S.pt(u, sg * HW).y, toe = (u, sg) => HW + 3.3 + 2.2 * Math.max(0, eY(u, sg) - 0.012);
    const kv = u => (S.samp(u + 3).a - S.samp(u - 3).a) / 6;
    const inLot = (x, z) => x > -69.5 && x < 150.5 && z > -45.5 && z < 54;
    const okSpot = (x, z, r, dmin, city) => !S.near(x, z, dmin) && free(x, z, r) && (city || z < 128) && !inLot(x, z);
    const face = (a, sg) => -a + (sg > 0 ? PI : 0);   // lokalni +z proti stezi

    const slots = [];
    for (let u = 14; u < 836; u += 8) for (const sg of [-1, 1]) {
      const k = kv(u), curved = Math.abs(k) > 0.008, out = curved && sg === (k > 0 ? -1 : 1), t = toe(u, sg), r = 2.2;
      const s = sg * ((out ? Math.max(t + 2.6, 19.5) : t + 2.4) + r);
      if (curved && !out && Math.abs(s) > 1 / Math.abs(k) - 5) continue;
      const p = S.pt(u, s); if (!okSpot(p.x, p.z, r + 0.8, Math.abs(s) - 1.6)) continue;
      slots.push({ u, sg, s, t, x: p.x, z: p.z, a: S.samp(u).a, out, tight: out && Math.abs(k) > 0.024, used: false });
    }
    info.slots = slots.length;
    function place(name, n, cond, fn) {
      let el = slots.filter(q => !q.used && cond(q)); if (el.length < n) el = slots.filter(q => !q.used); n = Math.min(n, el.length);
      for (let i = 0; i < n; i++) { const q = el[Math.floor((i + 0.2 + 0.6 * rnd()) * el.length / n)]; if (!q || q.used) continue; take(q.x, q.z, 2.6); fn(q, fr(q.x, GY, q.z, face(q.a, q.sg))); cnt(name);
        for (const o of slots) if (Math.hypot(o.x - q.x, o.z - q.z) < 9.5) o.used = true; }
    }
    const any = () => true, inn = q => !q.out;
    place('caracoles', 3, q => q.tight, (q, f) => P.stripes(f));
    place('sepang', 2, inn, (q, f) => P.canopy(f));
    place('hakone', 2, inn, (q, f) => P.barrier(f));
    place('buriram', 3, inn, (q, f) => P.umbrella(f, pick([0xf1e7d0, 0x2f8fe2, 0xe2552b])));
    place('tuzla+sakhir', 3, inn, (q, f) => { P.pad(f); P.spur(f, 3.3); });
    place('aguascalientes', 2, any, (q, f) => P.tower(f));
    place('spa', 3, any, (q, f) => P.fire(f));
    place('isuna', 2, any, (q, f) => P.banners(f));
    place('tianmen', 2, any, (q, f) => P.crowd(f));
    place('pikesg', 8, q => q.out, (q, f) => { P.dusty(f); decal(q.x, q.z, GY + 0.02, rr(4, 6), rr(5, 8), q.a, 0xb8a888, 2); decal(q.x, q.z, GY + 0.018, 3.2, 3.6, rnd() * 3, 0xa8997c, 0); });
    place('isalo', 6, any, (q, f) => P.boulders(f));
    place('pembrey', 6, any, (q, f) => P.gorse(f));
    for (const q of slots) if (!q.used) { const n = 3 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) grass(q.x + rr(-2, 2), q.z + rr(-2, 2), GY, 1.15); }

    /* ---- vrste ob stezi ---- */
    function run(u0, len, side, off, step, r, city) {   // side: 'in', 'out' ali ±1; off(u, sg) = odmik od osi
      for (let t = 0; t < 60; t++) {
        const us = u0 + (t % 2 ? -1 : 1) * Math.ceil(t / 2) * 6; if (us < 6 || us + len > 838) continue;
        for (const sd of side === 'any' ? ['in', 'out'] : [side]) {
        const k0 = kv(us + len / 2), sg = sd === 'in' ? (k0 > 0 ? 1 : -1) : sd === 'out' ? (k0 > 0 ? -1 : 1) : sd, pts = []; let u = us, ok = true;
        for (let acc = 0; acc <= len + 1e-6 && ok; acc += step) { const s = sg * off(u, sg), p = S.pt(u, s); if (u > 838 || !okSpot(p.x, p.z, r, Math.abs(s) - 1.2, city)) ok = false; else { pts.push({ x: p.x, z: p.z, u, s, sg, a: S.samp(u).a }); u += step / Math.max(0.45, 1 - kv(u) * s); } }
        if (ok) { for (const p of pts) take(p.x, p.z, r); return pts; } }
      }
      return null;
    }
    const row = (name, pts, fn) => { if (!pts) { info[name] = 0; return; } info[name] = pts.length; fn(pts); };
    row('nring', run(40, 18.6, 'in', (u, sg) => toe(u, sg) + 0.9, 1.33, 0.6), pts => {   // trojna jeklena ograja z gostimi stebrički
      for (let i = 0; i < pts.length; i++) { const p = pts[i]; fr(p.x, GY, p.z, -p.a).b(0, 0, p.sg * 0.07, 0.07, 1.0, 0.09, 0x9aa3ab); if (i) for (const y of [0.18, 0.45, 0.72]) seg(pts[i - 1].x, pts[i - 1].z, p.x, p.z, GY + y, 0.2, 0.05, ST); } });
    row('montreal', run(270, 14.4, 'out', (u, sg) => Math.max(toe(u, sg) + 3.2, 19.8), 0.72, 0.9), pts => {   // betonski zid in vrsta pnevmatik pred njim
      for (let i = 0; i < pts.length; i++) { const p = pts[i], f = fr(p.x, GY, p.z, face(p.a, p.sg)); if (i) seg(pts[i - 1].x, pts[i - 1].z, p.x, p.z, GY, 1.1, 0.3, CON, TG.concrete);
        for (let j = 0; j < 2; j++) f.c(0, j * 0.23, 0.52, 0.33, 0.22, j ? 0x34363b : 0x2e3034, 8); } });
    row('lusail', run(440, 24, 'out', (u, sg) => Math.max(toe(u, sg) + 3.6, 20.6), 3, 0.8), pts => {   // betonski zid z lovilno ograjo
      for (let i = 0; i < pts.length; i++) { const p = pts[i], f = fr(p.x, GY, p.z, face(p.a, p.sg)); f.c(0, 1.0, 0, 0.045, 2.4, 0xa9afb6, 5); f.rod([0, 3.4, 0], [0, 3.75, 0.5], 0.04, 0xa9afb6, 4);
        if (i) { const q = pts[i - 1]; seg(q.x, q.z, p.x, p.z, GY, 1.0, 0.36, CON, TG.concrete); fenceQ(q.x, q.z, p.x, p.z, GY + 1.0, 2.4); } } });
    row('livorno', run(720, 15, 'any', (u, sg) => toe(u, sg) + 2.4, 2.5, 0.7) || run(250, 15, 'any', (u, sg) => toe(u, sg) + 2.4, 2.5, 0.7), pts => {   // kamnit zid s kapo
      for (let i = 1; i < pts.length; i++) { const q = pts[i - 1], p = pts[i]; seg(q.x, q.z, p.x, p.z, GY, 1.0, 0.45, 0xb5ab98, TG.stone, 0); seg(q.x, q.z, p.x, p.z, GY + 1.0, 0.1, 0.58, 0xcfc8b8, TG.concrete); } });
    row('tatev', run(150, 18.2, 'in', (u, sg) => toe(u, sg) + 1.0, 2.6, 0.7), pts => {   // nizki betonski parapeti z rdeče-belimi bloki
      for (let i = 0; i < pts.length; i++) { const p = pts[i], f = fr(p.x, GY, p.z, -p.a); f.b(0, 0, 0, 2.1, 0.6, 0.36, CON, TG.concrete); for (const sx of [-1, 1]) f.b(sx * 0.8, 0, 0, 0.5, 0.615, 0.375, (i + (sx > 0 ? 1 : 0)) % 2 ? RED : WH); } });
    row('envalira', run(560, 45, 'in', (u, sg) => toe(u, sg) + 0.7, 9, 0.5), () => { });   // visoke rumeno-rdeče snežne palice so odstranjene (manj količkov ob stezi); mesta ostanejo zasedena, da se ostalo ne premakne
    row('chapman', run(640, 15.6, 'out', (u, sg) => toe(u, sg) + 0.9, 2.6, 0.5), pts => { pts.forEach((p, i) => { if (i % 3) return; const f = fr(p.x, GY, p.z, -p.a); f.b(0, 0, 0, 0.32, 0.7, 0.32, 0xb8b2a4, TG.stone, 1); f.b(0, 0.7, 0, 0.38, 0.08, 0.38, 0xc9c4b8); }); });   // nizki kamniti mejniki (vsak tretji)
    row('ngorongoro', run(690, 39.6, 'in', (u, sg) => toe(u, sg) + 0.3, 2.2, 0.4), pts => { pts.forEach((p, i) => { const ry = rnd() * 3; if (i % 3 === 0) fr(p.x, GY, p.z, ry).s(0, 0.12, 0, 0.3, 0.2, 0.24, 0xf0efe8, 0, true); }); });   // belo pobarvani robni kamni (vsak tretji)
    { let n = 0; for (let u = 798; u <= 838; u += 8) for (const sg of [-1, 1]) { const s = sg * (toe(u, sg) + 0.5), p = S.pt(u, s); if (!okSpot(p.x, p.z, 0.4, Math.abs(s) - 1, true) || (u - 798) % 24) continue; const f = fr(p.x, GY, p.z, face(S.samp(u).a, sg)); f.b(0, 0, 0, 0.12, 1.0, 0.05, WH); f.b(0, 0.7, 0, 0.125, 0.16, 0.055, 0x3d4046); f.b(0, 0.74, 0.03, 0.05, 0.08, 0.01, 0xf2a52a); n++; } info.gudauri = n; }   // smerni količki z odsevniki
    for (const [hint, key] of [[330, 'chamarel1'], [600, 'chamarel2']]) row(key, run(hint, 40, 'any', (u, sg) => Math.max(toe(u, sg) + 3.4, 20.4), 0.8, 0.5), pts => { for (const p of pts) for (let j = 0; j < 2; j++) { const q = S.pt(p.u, p.s + p.sg * (j * 1.2 + rr(0, 0.6))); tuft(q.x + rr(-0.3, 0.3), GY - 0.02, q.z + rr(-0.3, 0.3), rr(1.3, 1.9), rr(1.7, 2.6), 2, rr(0.85, 1.08)); } });   // pas visokega trsa
    for (const [hint, key] of [[200, 'riohondo1'], [520, 'riohondo2']]) row(key, run(hint, 40, 'in', (u, sg) => toe(u, sg) + 1.5, 4, 0.5), pts => dpath(pts.map(p => [p.x, p.z]), 2.2, GY + 0.02, 0x8f7355, 3));   // gola zemljata bankina
    { let n = 0; for (const [hint, sgw] of [[120, 1], [380, -1], [700, 1]]) for (let t = 0; t < 30; t++) { const u = hint + t * 5, k = kv(u), sg = Math.abs(k) > 0.008 ? (k > 0 ? 1 : -1) : sgw, s = sg * (toe(u, sg) + 0.9), p = S.pt(u, s), a = S.samp(u).a;
      if (!okSpot(p.x, p.z, 1.5, Math.abs(s) - 1.4)) continue; take(p.x, p.z, 1.6); P.culvert(fr(p.x, GY, p.z, face(a, sg) + PI)); const pts = []; for (let d = -8; d <= 8; d += 4) { const q = S.pt(u + d, sg * (toe(u + d, sg) + 2.0)); pts.push([q.x, q.z]); } dpath(pts, 1.6, GY + 0.02, 0x4a5a3a, 3); n++; break; } info.sosnova = n; }   // prepust z jarkom

    /* ---- šopi trave ob vznožju brežin ---- */
    for (let u = 10; u < 838; u += 2.3) for (const sg of [-1, 1]) {
      const k = kv(u), out = Math.abs(k) > 0.008 && sg === (k > 0 ? -1 : 1), s = sg * ((out ? Math.max(toe(u, sg), 16.6) : toe(u, sg)) + rr(0.2, 3.2)), p = S.pt(u, s);
      if (rnd() < 0.3 || p.z > 129 || inLot(p.x, p.z) || S.near(p.x, p.z, Math.abs(s) - 1) || !free(p.x, p.z, 0.3)) continue; grass(p.x, p.z, GY);
    }

    /* ---- polje na zahodu (med ograjo parkirišča in zadnjim delom steze) ---- */
    { let n = 0; for (let z = -40; z < 41; z += 1.9) { const x = -69.7 + rr(-0.3, 0.3); if (!free(x, z, 0.5)) continue; const r = rr(0.8, 1.25), h = rr(0.9, 1.5), f = fr(x, -0.06, z, rnd() * 3); n++;   // divja živa meja
        f.s(0, h * 0.8, 0, r, h, r * 0.9, col(pick([0x47703a, 0x537d3f, 0x3f6636, 0x5d8442]), rr(0.9, 1.1)), TG.leaf, false, rnd() * 3); for (let j = 0; j < 2; j++) f.s(rr(-0.5, 0.5), h * rr(1.2, 1.7), rr(-0.6, 0.6), rr(0.4, 0.6), rr(0.4, 0.6), rr(0.4, 0.6), col(0x5d8442, rr(0.9, 1.12)), TG.leaf, true, rnd() * 3);
        if (rnd() < 0.5) grass(x - rr(1, 1.6), z, -0.06); } info.kildare = n; }
    { const poles = []; for (let z = -36; z <= 122; z += 26) for (const x of [-81, -83.5, -86, -88.5, -91]) if (okSpot(x, z, 1, 12.5)) { poles.push([x, z]); take(x, z, 1); break; }   // leseni drogovi z žicami in transformatorjem
      poles.forEach(([x, z], i) => { const f = fr(x, -0.06, z, 0); f.c(0, 0, 0, 0.15, 8.2, 0x7a6248, 6, 0.7, TG.wood); f.b(0, 7.5, 0, 2.0, 0.12, 0.12, 0x6b5440, TG.wood); for (const dx of [-0.85, 0, 0.85]) f.c(dx, 7.62, 0, 0.05, 0.16, 0xdfe3e6, 5);
        if (i === 2) { f.b(0.38, 5.6, 0, 0.55, 0.85, 0.5, 0x8c9198); f.b(0.2, 5.45, 0, 0.5, 0.06, 0.6, 0x6b5440); }
        if (i) { const q = poles[i - 1], w = fr(0, 0, 0, 0); for (const dx of [-0.85, 0, 0.85]) { const m = [(x + q[0]) / 2 + dx, 7.05, (z + q[1]) / 2]; w.rod([q[0] + dx, 7.72, q[1]], m, 0.018, 0x3d4046, 3); w.rod(m, [x + dx, 7.72, z], 0.018, 0x3d4046, 3); } } });
      info.koli = poles.length; }
    { let n = 0, prev = null; for (let i = 0; i <= 14; i++) { const z = -34 + i * 3, x = -92 + 5 * Math.sin(i * 0.33), ok = i !== 7 && i !== 8 && okSpot(x, z, 0.6, 13); if (ok && prev) { seg(prev[0], prev[1], x, z, -0.06, 0.9, 0.6, 0xa39a8c, TG.stone, 2); n++; } prev = ok ? [x, z] : null; if (ok) take(x, z, 0.6); } info.sacalobra = n; }   // suhozid
    { const x = -86, z = 22; if (okSpot(x, z, 3, 14)) { take(x, z, 3); const f = fr(x, -0.06, z, 0.5); [[5.2, 3.4, 0xb58d5f, 0], [4.6, 3.0, 0xc79b6a, 0.12], [4.1, 2.5, 0xa87f55, -0.1], [3.2, 2.1, 0xc09463, 0.2], [2.2, 1.5, 0xb58d5f, 0.05]].forEach(([w, d, c, r], i) => f.b(i * 0.25, i * 0.42, i * 0.12, w, 0.42, d, c, TG.stone, 2, r)); info.ghoufi = 1; } }   // plastovita skalna polica
    for (let i = 0; i < 60; i++) { const x = rr(-98, -71), z = rr(-40, 44); if (!okSpot(x, z, 1.4, 13)) continue; if (i < 4) { take(x, z, 2); P.boulders(fr(x, -0.06, z, 0)); cnt('isalo'); } else if (i < 8) { take(x, z, 2); P.gorse(fr(x, -0.06, z, 0)); cnt('pembrey'); } else for (let j = 0; j < 5; j++) grass(x + rr(-1.5, 1.5), z + rr(-1.5, 1.5)); }

    /* ---- polje na jugozahodu: koča, razgledišče, pokrita miza, kažipot, kolovoz, steza, resa, cvetje ---- */
    const spot = (name, x, z, r, fn) => { for (let t = 0; t < 12; t++) { const xx = x + (t % 3 - 1) * 3 * Math.ceil(t / 3), zz = z + Math.floor(t / 3) * 3; if (okSpot(xx, zz, r, 15)) { take(xx, zz, r); fn(xx, zz); info[name] = 1; return; } } info[name] = 0; };
    spot('balea', -62, 106, 4, (x, z) => P.hut(fr(x, -0.06, z, -2.2)));
    spot('trebevic', -89, 84, 3.6, (x, z) => P.platform(fr(x, -0.06, z, -PI / 2)));
    spot('krasnahorka', -72, 93, 2.6, (x, z) => P.picnic(fr(x, -0.06, z, 0.4)));
    spot('izoard', -57, 77, 2.4, (x, z) => { P.guide(fr(x, -0.06, z, 0.3)); P.bench(fr(x + 1.6, -0.06, z + 0.8, 2.6)); P.woodRack(fr(x - 1.5, -0.06, z + 1.2, 1.2)); });
    spot('ujarras+portomoniz', -50, 61, 5.6, (x, z) => P.terrace(fr(x, -0.06, z, PI)));
    dpath([[-89, 69], [-84, 76], [-78, 82], [-73, 88], [-66, 96], [-58, 104], [-52, 112], [-49, 121]], 2.6, -0.035, 0x8a6f4e, 1); info.tapini = 1;   // kolovoz z dvema kolesnicama
    dpath([[-40.5, 47], [-45, 50.5], [-50, 53.5], [-55, 57], [-58, 64], [-58, 71], [-61, 79], [-66, 86], [-69, 91]], 1.1, -0.03, 0xa3906c, 3); info.kanaba = 1;   // shojena steza
    { let n = 0; for (let i = 0; i < 4; i++) { const x = -80 + rr(-9, 9), z = 113 + rr(-8, 8); if (!okSpot(x, z, 2, 14)) continue; decal(x, z, -0.035, rr(5, 7), rr(5, 7), rnd() * 3, 0xd3c59a, 0); for (let j = 0; j < 14; j++) { const a = rnd() * 6.28, d = rr(1.6, 4.2); tuft(x + Math.cos(a) * d, -0.06, z + Math.sin(a) * d, rr(0.9, 1.4), rr(0.4, 0.6), 3, rr(0.9, 1.1)); n++; } } info.silkeborg = n; }   // pesek in resa
    { let n = 0; for (let i = 0; i < 150; i++) { const x = rr(-92, -42), z = rr(72, 127); if (!okSpot(x, z, 0.5, 13)) continue; if (i % 3 === 0) { tuft(x, -0.06, z, rr(0.8, 1.2), rr(0.5, 0.8), 1, rr(0.9, 1.1), [1, 1, 1]); n++; } else grass(x, z); } info.killar = n; }   // travniško cvetje

    /* ---- vratarnica ob vratih parkirišča ---- */
    { info.ella = 0; for (const x of [101, 104, 107, 110, 113]) if (free(x, -48.2, 2.6) && !S.near(x, -48.2, 12)) { take(x, -48.2, 2.6); P.gate(fr(x, -0.06, -48.2, PI)); info.ella = 1; break; } }
    for (let x = -66; x < 149; x += 1.7) { const z = -44.3 - rr(0, 1.2); if (!S.near(x, z, 9) && free(x, z, 0.3) && rnd() < 0.75) grass(x, z); }
    for (let z = -42; z < 43; z += 1.8) { if (rnd() < 0.75) grass(149 + rr(0, 1.3), z); if (rnd() < 0.6 && free(-68.3, z, 0.2)) grass(-68.2 - rr(0, 0.5), z); }

    /* ---- ploščad pred stavbo (tlak na 0,03) ---- */
    const FY = 0.03;
    B.add(R.geo('box', TG.sett), mat(46, FY + 0.009, 42.35, 172, 0.018, 0.6, 0), 0x9d9a92); info.santoantao = 1;                // mulda iz granitnih kock
    B.add(R.geo('box', TG.slab, 1), mat(46, FY + 0.008, 44.9, 168, 0.016, 1.5, 0), 0xb89a80); info.hiva = 1;                     // dvobarvni vzorčasti pas tlaka
    { let n = 0; for (const x of [-40.4, 132.4]) { let prev = null; for (let z = 43.8; z < 51.9; z += 4) { const f = fr(x, FY, z, 0); f.c(0, 0, 0, 0.06, 0.75, 0x5f666d, 6); f.s(0, 0.78, 0, 0.08, 0.08, 0.08, 0x5f666d, 0, true); if (prev != null) { const w = fr(0, 0, 0, 0); w.rod([x, FY + 0.68, prev], [x, FY + 0.5, (prev + z) / 2], 0.02, 0x8c9198, 3); w.rod([x, FY + 0.5, (prev + z) / 2], [x, FY + 0.68, z], 0.02, 0x8c9198, 3); } prev = z; n++; } } info.quezaltepeque = n; }   // veriga med stebrički
    for (let k = 0; k < 12; k++) { const x = -23.5 + 13 * k; if (!free(x, 47.5, 2.4)) continue; take(x, 47.5, 2.4);
      if (k === 11) { P.shelter(fr(x, FY, 47.9, PI), fr(x, FY, 47.9, PI, glass)); info.seoul = 1; }   // čakalnica namesto zadnje klopi
      else if (k % 2) { P.bench(fr(x, FY, 47.5, PI)); cnt('medeu'); if (k === 9) { const f = fr(x, FY, 47.5, 0), V = (a, b, c) => new V3(a, b, c).applyMatrix4(f.M), c4 = [[-3, 3.3, -1.6], [3, 2.5, -1.6], [3, 3.3, 1.6], [-3, 2.5, 1.6]]; for (const q of c4) f.c(q[0] * 1.06, 0, q[2] * 1.08, 0.05, q[1] + 0.1, 0xd8dde2, 5); tri(V(...c4[0]), V(...c4[1]), V(...c4[2]), 0xf1e7d0); tri(V(...c4[0]), V(...c4[2]), V(...c4[3]), 0xf1e7d0); info.luanda = 1; } }   // klop; nad eno platneno jadro
      else { const f = fr(x, FY, 47.5, 0); f.b(0, 0, 0, 5.4, 0.12, 0.95, 0xb7aa98, TG.concrete); f.b(0, 0.1, 0, 5.2, 0.85, 0.75, col(0x3f6f3a, rr(0.94, 1.06)), TG.leaf); cnt('vaoala'); } }   // strižena živa meja
    // korita ob steni stavbe: mesta so znana in prosta (krošnje dreves mrežo zasedenosti tu prekrijejo)
    for (const x of [80.5, 93.5, 106.5]) { take(x, 51.2, 1.5); P.planter(fr(x, FY, 51.2, 0)); cnt('mapileng+savusavu'); }

    { let n = 0; for (let x = 11; x < 19.5; x += 1.3) if (free(x, 51.2, 0.5)) { const f = fr(x, FY, 51.2, PI / 2), st = 0x8c9198; f.rod([-0.4, 0, 0], [-0.4, 0.8, 0], 0.025, st, 5); f.rod([0.4, 0, 0], [0.4, 0.8, 0], 0.025, st, 5); f.rod([-0.4, 0.8, 0], [0.4, 0.8, 0], 0.025, st, 5); n++; } info.zandvoort = n; }   // loki za kolesa
    if (free(-36, 50, 2.4)) { take(-36, 50, 2.4); P.sheet(fr(-36, FY, 50, PI)); info.canaries = 1; }
    for (let z = 43; z < 52; z += 1.5) grass(-41.2 - rr(0, 0.8), z);

    /* ---- parkirišče: samo prevleke (nič trdnega) ---- */
    { let n = 0; for (const b of bays) if (rnd() < 0.45) { decal(b.x + rr(-0.25, 0.25), b.z + rr(-0.5, 0.5), 0.013, rr(0.8, 1.4), rr(1.0, 1.9), b.a, 0x2c2d31, 0); n++; } info.madezi = n; }
    { let n = 0; for (let x = -62; x < 144; x += 7.5) if (rnd() < 0.8) { decal(x + rr(-1, 1), 41.5, 0.013, rr(0.8, 1.2), rr(5, 7.5), 0, 0xcdb98a, 2); n++; } info.giza = n; }   // nanos peska ob robniku

    /* ---- mesto: ograje pločnika s cvetličnimi koriti, pesek ob robniku ---- */
    { const nearJ = (x, z, d) => M.J.some(j => Math.hypot(j.x - x, j.z - z) < d); let n = 0, m = 0;
      for (let d = 14; d < M.D1 - 20; d += 19) for (const sg of [-1, 1]) { const p = M.at(d, sg * 9.3); if (nearJ(p.x, p.z, 27)) continue; const ca = Math.cos(p.a), sa = Math.sin(p.a);
        if (![-1.5, 0, 1.5].every(e => free(p.x + ca * e, p.z + sa * e, 0.45))) continue; take(p.x, p.z, 1.6); P.rail(fr(p.x, 0.15, p.z, -p.a + (sg < 0 ? PI : 0))); n++; }
      for (let d = 6; d < M.D1 - 10; d += 8) for (const sg of [-1, 1]) { if (rnd() < 0.55) continue; const p = M.at(d, sg * (M.HW - 0.5)); if (nearJ(p.x, p.z, 20)) continue; decal(p.x, p.z, 0.013, rr(0.7, 1.0), rr(4, 7), p.a, 0xcdb98a, 2); m++; }
      info.seoulMesto = n; info.gizaMesto = m; }

    /* ---- mreži ---- */
    const mk = (o, m, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2));
      const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.renderOrder = order; scene.add(me); return me; };
    mk(vg, new THREE.MeshLambertMaterial({ map: texVeg(R.mulberry(5501)), vertexColors: true, alphaTest: 0.34 }), 0);
    mk(dc, new THREE.MeshLambertMaterial({ map: texDec(R.mulberry(5502)), vertexColors: true, transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 1);
    info.sopi = nVeg; info.trisVeg = vg.p.length / 9; info.trisDec = dc.p.length / 9; window.__pred = info;
  };
})();
