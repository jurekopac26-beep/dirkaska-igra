/* Maketa »šola vožnje«: okolje ob stezi in ob robu parkirišča (okolje.js).
   Polja z vrstami, koruza, čajni grmi, trta brez količkov, žive meje, gozdni rob s podrastjo, skale, ribnik s trstičjem, potok,
   kolovoz, lopa, okrogel rezervoar, gomile in nasipi (relief), servisno dvorišče z vozilom, vrtički, kolesa ob stavbi.
   Vse je v lastnih mrežah po celicah (56 m), ki jih kamera izloča, zato slika plača samo tisto, kar je v kadru.
   Lastna naključna števila (skupnih zaporedij ne porablja), nič na vozišču, nič v koridorju šole, brez napisov in brez količkov. */
(function () {
  'use strict';
  const R = window.Realizem, PI = Math.PI, TG = R.TAG;

  function build(c, steza) {
    const S = window.Steza, rnd = R.mulberry(60719), rr = (a, b) => a + (b - a) * rnd(), pick = A => A[Math.floor(rnd() * A.length) % A.length];
    const occ = R.occ, info = {}, HW = S.TW / 2, hash = R.hash;
    const K = h => (h && h.isColor) ? h : new THREE.Color(h), tint = (h, k) => c.tint(h, k);

    /* ---- celice: trdna mreža (so), prekrivke tal z zrnom (ov), tla s travno teksturo (te) ---- */
    const CS = 56, cells = {};
    const cell = (x, z) => { const k = Math.floor(x / CS) + ',' + Math.floor(z / CS); return cells[k] || (cells[k] = { so: new c.Batch(), ov: new c.Batch(), te: new c.Batch() }); };
    const so = (x, z) => cell(x, z).so, ov = (x, z) => cell(x, z).ov, te = (x, z) => cell(x, z).te;
    // oglišče: tag >= 0 je oznaka površine za senčilnik (uv.x = 8·tag), tag = -1 so koordinate travne teksture tal
    const vtx = (b, p, n, cl, tag) => { b.p.push(p[0], p[1], p[2]); b.n.push(n[0], n[1], n[2]); b.c.push(cl.r, cl.g, cl.b); if (tag < 0) b.u.push((p[0] + 700) / 1600, (500 - p[2]) / 1000); else b.u.push(8 * (tag || 0) + 0.5, 0.5); };
    // štirikotnik; out = približna smer navzven (določi vrstni red oglišč), C = barva ali štiri barve, N = štiri normale (gladko)
    function quad(b, P, C, out, tag, N) {
      const ax = P[1][0] - P[0][0], ay = P[1][1] - P[0][1], az = P[1][2] - P[0][2], bx = P[3][0] - P[0][0], by = P[3][1] - P[0][1], bz = P[3][2] - P[0][2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      let o = [0, 1, 2, 3]; if (nx * out[0] + ny * out[1] + nz * out[2] < 0) { o = [0, 3, 2, 1]; nx = -nx; ny = -ny; nz = -nz; }
      const n = [nx, ny, nz], col = k => Array.isArray(C) ? C[k] : C;
      for (const k of [o[0], o[1], o[2], o[0], o[2], o[3]]) vtx(b, P[k], N ? N[k] : n, col(k), tag);
    }
    const UP = [0, 1, 0];
    const flat = (b, x0, z0, x1, z1, x2, z2, x3, z3, y, C, tag) => quad(b, [[x0, y, z0], [x1, y, z1], [x2, y, z2], [x3, y, z3]], C, UP, tag);
    // pas ob lomljeni črti (kolovoz, potok)
    function path(bf, pts, w, y, colf, tag) {
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i], b = pts[i + 1], p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 2)];
        const n0 = nrm(b[0] - p[0], b[1] - p[1]), n1 = nrm(q[0] - a[0], q[1] - a[1]), wa = (a[2] || w) / 2, wb = (b[2] || w) / 2;
        flat(bf(a[0], a[1]), a[0] + n0[0] * wa, a[1] + n0[1] * wa, b[0] + n1[0] * wb, b[1] + n1[1] * wb, b[0] - n1[0] * wb, b[1] - n1[1] * wb, a[0] - n0[0] * wa, a[1] - n0[1] * wa, y, colf(i), tag);
      }
    }
    const nrm = (dx, dz) => { const l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };

    /* ---- kje je prosto: razdalja do steze (z brežino), parkirišče, mesto, zasedenost ---- */
    const TS = []; for (let u = -10; u <= 845; u += 2) { const q = S.samp(u); TS.push([q.x, q.z, 17 + 2.2 * Math.max(0, q.y || 0)]); }
    const dT = (x, z) => { let m = 1e9; for (const t of TS) { const dx = x - t[0], dz = z - t[1]; if (dx > m + 30 || dx < -m - 30) continue; const d = Math.hypot(dx, dz) - t[2]; if (d < m) m = d; } return m; };
    const built = (x, z) => (x > -73 && x < 153 && z > -47.5 && z < 54) || (x > -40 && x < 132 && z >= 54 && z < 90) || z > 172 || (x > 24 && z > 127);
    const mounds = [];
    const mh = (m, x, z) => { const dx = x - m.x, dz = z - m.z; if (Math.abs(dx) > m.R || Math.abs(dz) > m.R) return 0; const lx = (dx * m.cs + dz * m.sn) / m.rx, lz = (-dx * m.sn + dz * m.cs) / m.rz, q = lx * lx + lz * lz; if (q >= 1) return 0; return m.h * (1 - q) * (1 - q) * (1 + 0.16 * Math.sin(x * 0.83 + m.x) * Math.cos(z * 0.71 + m.z)); };
    const hAt = (x, z) => { let h = 0; for (const m of mounds) { const v = mh(m, x, z); if (v > h) h = v; } return h; };
    const open = (x, z, r, d) => dT(x, z) > (d == null ? 2 : d) && !built(x, z) && occ.free(x, z, r == null ? 0.8 : r);
    const GY = -0.06;

    /* ---- osnovni gradniki ---- */
    // šop trave ali trstičja: tanki listi (dva trikotnika, obe strani), normala navzgor
    function tuft(x, y, z, h, n, cl, w, lean) {
      const b = so(x, z);
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28, ww = (w || 0.09) * (0.7 + 0.6 * rnd()), hh = h * (0.65 + 0.5 * rnd()), le = (lean == null ? 0.42 : lean) * hh, ox = (rnd() - 0.5) * 0.3, oz = (rnd() - 0.5) * 0.3;
        const p0 = [x + ox - Math.sin(a) * ww, y, z + oz + Math.cos(a) * ww], p1 = [x + ox + Math.sin(a) * ww, y, z + oz - Math.cos(a) * ww], p2 = [x + ox + Math.cos(a) * le, y + hh, z + oz + Math.sin(a) * le];
        const nn = [Math.cos(a) * 0.25, 0.95, Math.sin(a) * 0.25], c0 = tint(cl, 0.8 + 0.2 * rnd()), c1 = tint(cl, 1.05 + 0.2 * rnd());
        vtx(b, p0, nn, c0, 1); vtx(b, p1, nn, c0, 1); vtx(b, p2, nn, c1, 1); vtx(b, p1, nn, c0, 1); vtx(b, p0, nn, c0, 1); vtx(b, p2, nn, c1, 1);
      }
    }
    const leaf = (x, y, z, rx, ry, rz, col, rot, big) => so(x, z).add(R.geo(big ? 'ico' : 'ico0', TG.leaf), c.mat(x, y, z, rx, ry, rz, rot || 0), col);
    const rock = (x, y, z, rx, ry, rz, col, rot) => so(x, z).add(R.geo('ico0', TG.stone), c.mat(x, y, z, rx, ry, rz, rot || 0, rnd() * 0.5, rnd() * 0.5), col);
    // greben vrste (posevek): trapezni prerez, višina se spreminja zvezno
    function ridge(b, ax, az, bx, bz, y, w, wt, h0, h1, cb, ct, tag) {
      const n = nrm(bx - ax, bz - az), h = w / 2, t = wt / 2;
      const A0 = [ax + n[0] * h, y, az + n[1] * h], B0 = [bx + n[0] * h, y, bz + n[1] * h], A1 = [ax - n[0] * h, y, az - n[1] * h], B1 = [bx - n[0] * h, y, bz - n[1] * h];
      const TA0 = [ax + n[0] * t, y + h0, az + n[1] * t], TB0 = [bx + n[0] * t, y + h1, bz + n[1] * t], TA1 = [ax - n[0] * t, y + h0, az - n[1] * t], TB1 = [bx - n[0] * t, y + h1, bz - n[1] * t];
      quad(b, [A0, B0, TB0, TA0], [cb, cb, ct, ct], [n[0], 0.3, n[1]], tag); quad(b, [A1, B1, TB1, TA1], [cb, cb, ct, ct], [-n[0], 0.3, -n[1]], tag);
      if (wt > 0.04) quad(b, [TA0, TB0, TB1, TA1], ct, UP, tag);
    }
    // gomila ali del nasipa: mreža višin z gladkimi normalami, travna tekstura tal (brez šiva)
    function mound(x, z, rx, rz, rot, h, N) {
      const m = { x, z, rx, rz, h, cs: Math.cos(rot), sn: Math.sin(rot), R: Math.max(rx, rz) + 0.5 }; mounds.push(m); N = N || 10;
      const b = te(x, z), W = new THREE.Color(0xffffff), P = [], NN = [], Q = [];
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        const lx = (i / N * 2 - 1) * 1.04, lz = (j / N * 2 - 1) * 1.04, wx = x + (lx * rx) * m.cs - (lz * rz) * m.sn, wz = z + (lx * rx) * m.sn + (lz * rz) * m.cs, e = 0.4;
        const hh = mh(m, wx, wz), gx = (mh(m, wx + e, wz) - mh(m, wx - e, wz)) / (2 * e), gz = (mh(m, wx, wz + e) - mh(m, wx, wz - e)) / (2 * e), l = Math.hypot(gx, 1, gz);
        P.push([wx, GY + 0.035 + hh, wz]); NN.push([-gx / l, 1 / l, -gz / l]); Q.push(lx * lx + lz * lz);
      }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const k = [j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i]; if (k.every(q => Q[q] >= 1)) continue;
        quad(b, k.map(q => P[q]), W, UP, -1, k.map(q => NN[q]));
      }
      info.gomile = (info.gomile || 0) + 1;
    }
    function tree(x, z, s, two) {
      const y0 = GY + hAt(x, z), g = pick(c.GREENS), n = two ? 2 : 3, B = [];
      for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = i ? rr(0.5, 1.2) * s : 0; B.push([x + Math.cos(a) * d, y0 + rr(3.1, 4.2) * s, z + Math.sin(a) * d, rr(1.6, 2.1) * s * (i ? 0.85 : 1), rr(0.9, 1.16), rnd() * 6]); }
      R.tree(c, so(x, z), x, y0, z, s, g, B, false); occ.take(x, z, 1.3); info.drevesa = (info.drevesa || 0) + 1;
    }
    // podrast: nizki grmi, praprot in šopi okrog točke
    function under(x, z, r, n) {
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28, d = rr(0.6, r), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!open(px, pz, 0.5)) continue; const y = GY + hAt(px, pz), k = rnd();
        if (k < 0.45) { const s = rr(0.35, 0.75); leaf(px, y + s * 0.5, pz, s * rr(0.9, 1.4), s * 0.75, s * rr(0.9, 1.4), tint(pick([0x3f7a38, 0x4f8a3c, 0x5b8f46, 0x6a9a4a]), rr(0.85, 1.12)), rnd() * 6); }
        else if (k < 0.8) tuft(px, y, pz, rr(0.5, 0.9), 6, pick([0x5f9440, 0x6fa348, 0x7a9c50]), 0.16, 0.7);   // praprot: široki, položni listi
        else tuft(px, y, pz, rr(0.5, 0.8), 5, 0x8a9a58, 0.07);
        info.podrast = (info.podrast || 0) + 1;
      }
    }
    function rocks(x, z, n, s) {
      for (let i = 0; i < n; i++) { const px = x + rr(-1, 1) * s * 1.6, pz = z + rr(-1, 1) * s * 1.6; if (!open(px, pz, 0.6)) continue; const r = s * rr(0.35, 1) * (i ? 0.7 : 1), y = GY + hAt(px, pz); rock(px, y + r * 0.3, pz, r * rr(0.9, 1.4), r * rr(0.55, 0.8), r * rr(0.8, 1.2), tint(pick([0x9a968c, 0x8d8a82, 0xa8a297, 0x858880]), rr(0.9, 1.1)), rnd() * 6); occ.take(px, pz, r); info.skale = (info.skale || 0) + 1; }
    }
    function hedge(x0, z0, x1, z1, h, g, gaps) {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 1.15), a = Math.atan2(z1 - z0, x1 - x0); let m = 0;
      for (let i = 0; i <= n; i++) {
        const f = i / n, x = x0 + (x1 - x0) * f + rr(-0.15, 0.15), z = z0 + (z1 - z0) * f + rr(-0.15, 0.15); if (gaps && hash(Math.floor(i / 9) + x0, z0) < gaps) continue; if (!open(x, z, 0.7)) continue;
        const hh = h * rr(0.85, 1.12); leaf(x, GY + hh * 0.5, z, 0.95, hh * 0.62, 0.72, tint(g, rr(0.84, 1.14)), -a + rr(-0.2, 0.2)); if (i % 3 === 0) leaf(x + rr(-0.2, 0.2), GY + hh * 0.86, z + rr(-0.2, 0.2), 0.5, 0.34, 0.45, tint(g, rr(1.0, 1.2)), rnd() * 6); m++;
      }
      for (let i = 0; i <= n; i += 1) { const f = i / n; occ.take(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, 0.9); }
      info.ziveMeje = (info.ziveMeje || 0) + Math.round(m * 1.15);
    }

    /* ---- polje z vrstami: type njiva | koruza | caj | trta | kosnja ---- */
    const POLJE = {
      njiva: { sp: 1.45, soil: [0x9c6146, 0x8f573f, 0xa56a4c], crop: [0x5a9438, 0x69a242, 0x4f8a36], w: 0.85, wt: 0.12, h: [0.22, 0.38] },      // zelene vrste na rdeči prsti
      koruza: { sp: 1.15, soil: [0x7d6c4e, 0x756446], crop: [0x5c8436, 0x6b9340, 0x789c48], w: 0.62, wt: 0.3, h: [1.3, 1.9], top: 1.16 },      // visoke vrste
      caj: { sp: 1.6, soil: [0x6e6a48, 0x66623f], crop: [0x3d7a38, 0x468640, 0x38703a], blob: 1 },                                             // nizki striženi grmi v vrstah
      trta: { sp: 2.5, soil: [0x8a7a58, 0x837252], crop: [0x4c8a3a, 0x5a9844, 0x66a04a], w: 0.5, wt: 0.26, h: [1.15, 1.5], top: 1.1, grass: 1 },   // listne stene brez količkov
      kosnja: { sp: 3.2, soil: [0xe2f0cc, 0xb9cf9e], mow: 1 }                                                                                  // pokošen travnik: svetli in temni pasovi
    };
    function field(type, cx, cz, w, d, ang, o) {
      o = o || {}; const T = POLJE[type], cs = Math.cos(ang), sn = Math.sin(ang), sg = 1.6, nr = Math.floor(d / T.sp), ns = Math.floor(w / sg); let area = 0;
      const W = (lx, lz) => [cx + lx * cs - lz * sn, cz + lx * sn + lz * cs];
      const okp = (p) => dT(p[0], p[1]) > (o.d == null ? 2 : o.d) && !built(p[0], p[1]) && occ.free(p[0], p[1], 0.9) && hAt(p[0], p[1]) < 0.03 && (!o.clip || o.clip(p[0], p[1]));
      const used = [];
      for (let j = 0; j < nr; j++) {
        const lz = -d / 2 + (j + 0.5) * T.sp, ok = []; for (let i = 0; i <= ns; i++) ok.push(okp(W(-w / 2 + i * sg, lz)));
        const sc = K(T.soil[j % T.soil.length]), cc = T.crop ? T.crop[(j * 7) % T.crop.length] : 0; let hp = 0;
        for (let i = 0; i < ns; i++) {
          if (!ok[i] || !ok[i + 1]) { hp = 0; continue; }
          const lx0 = -w / 2 + i * sg, lx1 = lx0 + sg, a = W(lx0, lz - T.sp / 2), b = W(lx1, lz - T.sp / 2), e = W(lx1, lz + T.sp / 2), f = W(lx0, lz + T.sp / 2), p0 = W(lx0, lz), p1 = W(lx1, lz);
          used.push(p0); area += sg * T.sp;
          if (T.mow) { flat(te(p0[0], p0[1]), a[0], a[1], b[0], b[1], e[0], e[1], f[0], f[1], GY + 0.02, sc, -1); continue; }
          const k0 = 0.9 + 0.2 * hash(i + j * 3.1, cx), sc2 = tint(sc, k0);
          if (T.grass) { const g = W(lx0, lz - 0.55), g1 = W(lx1, lz - 0.55), g2 = W(lx1, lz + 0.55), g3 = W(lx0, lz + 0.55); flat(ov(p0[0], p0[1]), g[0], g[1], g1[0], g1[1], g2[0], g2[1], g3[0], g3[1], GY + 0.025, sc2); }
          else flat(ov(p0[0], p0[1]), a[0], a[1], b[0], b[1], e[0], e[1], f[0], f[1], GY + 0.025, sc2);
          if (hash(i * 1.7 + cx, j * 2.3 + cz) < (o.miss == null ? 0.05 : o.miss)) { hp = 0; continue; }   // vrzel v vrsti
          if (T.blob) { for (const t of [0.25, 0.75]) { const q = W(lx0 + sg * t + rr(-0.1, 0.1), lz + rr(-0.08, 0.08)), s = rr(0.5, 0.66); leaf(q[0], GY + s * 0.62, q[1], s * 1.15, s * 0.9, s, tint(cc, rr(0.86, 1.14)), -ang + rr(-0.3, 0.3)); } continue; }
          const h0 = hp || rr(T.h[0], T.h[1]), h1 = rr(T.h[0], T.h[1]); hp = h1;
          ridge(so(p0[0], p0[1]), p0[0], p0[1], p1[0], p1[1], GY + 0.03, T.w, T.wt, h0, h1, tint(cc, 0.74), tint(cc, (T.top || 1.08) * rr(0.92, 1.08)), TG.leaf);
          if (T.top && rnd() < 0.5) { const q = W(lx0 + sg * rnd(), lz + rr(-0.15, 0.15)); leaf(q[0], GY + h1 * 0.92, q[1], 0.42, 0.3, 0.36, tint(cc, rr(1.0, 1.2)), rnd() * 6); }
        }
      }
      for (const p of used) occ.take(p[0], p[1], 1.1);
      info[type] = (info[type] || 0) + Math.round(area); return W;
    }

    /* ================= relief: nasipi in gomile (najprej, da se drugo ravna po višini) ================= */
    // nasip (sipine) zunaj velikega ovinka na vzhodu: veriga gomil s šopi trave
    { const KA = S.KAR; let n = 0;
      for (let t = -1.25; t <= 0.42; t += 0.115) {
        const r = 57 + 5 * Math.sin(t * 5.1), x = KA.x + Math.cos(t) * r, z = KA.z + Math.sin(t) * r; if (dT(x, z) < 7 || built(x, z)) continue;
        mound(x, z, rr(6.5, 9), rr(4.5, 6), t + PI / 2, rr(1.5, 2.9), 9); n++;
      }
      info.nasipVzhod = n; }
    // nasip ob zunanji strani zahodnega ovinka in na severu
    for (const [x0, z0, x1, z1, n, h] of [[-262, -112, -266, -44, 8, 2.4], [-176, -119, -128, -152, 6, 2.0], [-6, -44, -58, -47, 0, 0]]) {
      for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = x0 + (x1 - x0) * f + rr(-2, 2), z = z0 + (z1 - z0) * f + rr(-2, 2); if (dT(x, z) < 6 || built(x, z)) continue; mound(x, z, rr(6, 8.5), rr(4.5, 6), Math.atan2(z1 - z0, x1 - x0) + rr(-0.2, 0.2), h * rr(0.7, 1.15), 9); }
    }
    // gomila v notranjosti zahodne zanke in dve nizki vzpetini na travniku
    for (const [x, z, rx, rz, h, rot] of [[-196, -69, 10, 7, 2.6, 0.2], [-140, -18, 11, 8, 1.5, 0.5], [-30, -150, 13, 9, 1.8, -0.2], [-208, 52, 12, 9, 1.7, 0.8], [-84, 2, 6.5, 9, 1.3, 0]]) {
      let ok = true; for (let a = 0; a < 6.28; a += 0.5) if (dT(x + Math.cos(a) * rx * 0.8, z + Math.sin(a) * rz * 0.8) < 1 || built(x + Math.cos(a) * rx, z + Math.sin(a) * rz)) ok = false;
      if (ok) mound(x, z, rx, rz, rot, h, 12);
    }

    /* ================= voda: ribnik z mokrim robom in trstičjem, potok ================= */
    const POND = { x: -137, z: 13, rx: 10.5, rz: 7 };
    const pr = (a, k) => { const w = 1 + 0.13 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5 + 2); return [POND.x + Math.cos(a) * POND.rx * w * k, POND.z + Math.sin(a) * POND.rz * w * k]; };
    { const N = 28, b = ov(POND.x, POND.z), cw = K(0x7fa3b4), ce = K(0x5f8793), cm = K(0x5d6a44), cg = K(0x6f8a4a);
      for (let i = 0; i < N; i++) {
        const a0 = i / N * 6.283, a1 = (i + 1) / N * 6.283, p0 = pr(a0, 0.55), p1 = pr(a1, 0.55), q0 = pr(a0, 1), q1 = pr(a1, 1), m0 = pr(a0, 1.2), m1 = pr(a1, 1.2), g0 = pr(a0, 1.36), g1 = pr(a1, 1.36);
        quad(b, [[POND.x, GY + 0.05, POND.z], [p0[0], GY + 0.05, p0[1]], [p1[0], GY + 0.05, p1[1]], [POND.x, GY + 0.05, POND.z + 0.001]], cw, UP);
        quad(b, [[p0[0], GY + 0.05, p0[1]], [q0[0], GY + 0.05, q0[1]], [q1[0], GY + 0.05, q1[1]], [p1[0], GY + 0.05, p1[1]]], [cw, ce, ce, cw], UP);
        quad(b, [[q0[0], GY + 0.04, q0[1]], [m0[0], GY + 0.04, m0[1]], [m1[0], GY + 0.04, m1[1]], [q1[0], GY + 0.04, q1[1]]], [cm, cm, cm, cm], UP);
        quad(b, [[m0[0], GY + 0.03, m0[1]], [g0[0], GY + 0.03, g0[1]], [g1[0], GY + 0.03, g1[1]], [m1[0], GY + 0.03, m1[1]]], [cm, cg, cg, cm], UP);
      }
      for (let a = 0; a < 6.28; a += 0.3) for (const k of [0.4, 0.8, 1.25]) { const p = pr(a, k); occ.take(p[0], p[1], 1.6); }
      let nt = 0;
      for (let i = 0; i < 150; i++) {   // trstičje: gost pas na treh četrtinah brega, vrzel proti stezi
        const a = rr(0.9, 5.6), p = pr(a, rr(0.9, 1.22)); tuft(p[0], GY + 0.04, p[1], rr(1.3, 2.1), 5, pick([0x8fa05a, 0x7f9450, 0x9aa862, 0xa3a970]), 0.06, 0.16);
        if (i % 3 === 0) so(p[0], p[1]).add(R.geo('box', TG.wood), c.mat(p[0] + rr(-0.1, 0.1), GY + rr(1.5, 1.9), p[1] + rr(-0.1, 0.1), 0.08, 0.26, 0.08, rnd() * 3), 0x6b4a34); nt++;
      }
      for (let i = 0; i < 7; i++) { const p = pr(rr(-0.7, 0.9), rr(1.05, 1.3)); rock(p[0], GY + 0.12, p[1], rr(0.3, 0.7), rr(0.2, 0.35), rr(0.3, 0.6), tint(0x9a968c, rr(0.9, 1.1)), rnd() * 6); }
      info.ribnik = 1; info.trsticje = nt; }
    // potok z zahoda v ribnik: vijuga, temnejša bregova, kamni, trstičje
    { const pts = []; for (let x = -292; x <= POND.x - POND.rx * 0.8; x += 4) { const f = (x + 292) / (POND.x + 292); pts.push([x, -4 + 15 * f + 6.5 * Math.sin(x * 0.065) * (1 - f * 0.6) + 2 * Math.sin(x * 0.19), 0]); }
      const st = pts.filter(p => dT(p[0], p[1]) > 1 && !built(p[0], p[1]));
      path(ov, st.map(p => [p[0], p[1], 4.6]), 4.6, GY + 0.03, i => K(i % 2 ? 0x566b3c : 0x4f6438));
      path(ov, st.map((p, i) => [p[0], p[1], 2.0 + 0.5 * Math.sin(i * 1.3)]), 2, GY + 0.045, i => K(i % 2 ? 0x7a9fb0 : 0x6f95a6));
      for (const p of st) { occ.take(p[0], p[1], 2.4); if (rnd() < 0.7) rock(p[0] + rr(-1.4, 1.4), GY + 0.1, p[1] + pick([-1.2, 1.2]), rr(0.25, 0.55), rr(0.16, 0.3), rr(0.25, 0.5), tint(0xa29e94, rr(0.88, 1.1)), rnd() * 6); if (rnd() < 0.55) tuft(p[0] + rr(-1.5, 1.5), GY + 0.03, p[1] + pick([-1.5, 1.5]), rr(0.9, 1.5), 5, pick([0x8fa05a, 0x7f9450]), 0.06, 0.18); }
      info.potok = Math.round(st.length * 4); }

    /* ================= servisno dvorišče z vozilom (na koncu servisne poti, notranja stran pri u ≈ 564) ================= */
    { const u0 = 558.5, u1 = 570.5, s0 = -(HW + 12.4), s1 = -(HW + 23.5), q = S.samp(564.5), b = ov(q.x, q.z), y = GY + 0.035;
      const P4 = (u, s) => { const p = S.pt(u, s, 0); return [p.x, p.z]; }, a = P4(u0, s0), d = P4(u1, s0), e = P4(u1, s1), f = P4(u0, s1);
      const mid = S.pt(564.5, (s0 + s1) / 2, 0);
      if (dT(mid.x, mid.z) > -1 && occ.free(mid.x, mid.z, 3.5)) {
        // asfalt v dveh odtenkih, bela robna črta, zaplata
        for (let i = 0; i < 4; i++) { const t0 = i / 4, t1 = (i + 1) / 4, L = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], a0 = L(a, d, t0), a1 = L(a, d, t1), f0 = L(f, e, t0), f1 = L(f, e, t1); flat(b, a0[0], a0[1], a1[0], a1[1], f1[0], f1[1], f0[0], f0[1], y, K(i % 2 ? 0x8b9098 : 0x858a92)); }
        { const g = S.pt(u0 + 0.2, s1 + 0.3, 0), h = S.pt(u1 - 0.2, s1 + 0.3, 0), g2 = S.pt(u0 + 0.2, s1 + 0.45, 0), h2 = S.pt(u1 - 0.2, s1 + 0.45, 0); flat(b, g.x, g.z, h.x, h.z, h2.x, h2.z, g2.x, g2.z, y + 0.012, K(0xe6e6e0)); }
        { const g = S.pt(566, s0 - 5.5, 0), h = S.pt(568.6, s0 - 5.5, 0), g2 = S.pt(566, s0 - 7.6, 0), h2 = S.pt(568.6, s0 - 7.6, 0); flat(b, g.x, g.z, h.x, h.z, h2.x, h2.z, g2.x, g2.z, y + 0.01, K(0x6f747c)); }
        const ry = -q.a;
        // servisno vozilo svetle barve (brez oznak): kabina, keson, svetlomoder pas
        { const p = S.pt(561.6, s0 - 4.2, 0), F = R.frame(c, so(p.x, p.z), p.x, GY + 0.04, p.z, ry + 0.12);
          F.b(0, 0.42, 0, 4.9, 0.62, 1.9, 0xf2f2ec, TG.sheet); F.b(0.75, 1.04, 0, 1.9, 0.78, 1.8, 0xf2f2ec, TG.sheet); F.b(0.75, 1.2, 0, 1.94, 0.44, 1.66, 0x6f8494, TG.glass); F.b(1.72, 1.14, 0, 0.06, 0.5, 1.6, 0x6f8494, TG.glass);
          F.b(-1.35, 1.04, 0.9, 2.1, 0.34, 0.07, 0xe4e6e2, TG.sheet); F.b(-1.35, 1.04, -0.9, 2.1, 0.34, 0.07, 0xe4e6e2, TG.sheet); F.b(-2.4, 1.04, 0, 0.07, 0.34, 1.8, 0xe4e6e2, TG.sheet);
          F.b(0, 0.62, 0.96, 4.7, 0.16, 0.02, 0x6fb4dc); F.b(0, 0.62, -0.96, 4.7, 0.16, 0.02, 0x6fb4dc); F.b(0.75, 1.84, 0, 0.5, 0.12, 1.0, 0xe9a23c);
          for (const [x, z] of [[1.55, 0.9], [1.55, -0.9], [-1.5, 0.9], [-1.5, -0.9]]) F.c(x, 0.36, z, 0.36, 0.26, 0x4a4d52, 10, 1, 0, PI / 2);
          occ.take(p.x, p.z, 3); }
        // nizka shramba (svetel omet, pločevinasta streha), zložene betonske ograje, zvitek traku
        { const p = S.pt(568.4, s0 - 8.6, 0), F = R.frame(c, so(p.x, p.z), p.x, GY + 0.04, p.z, ry);
          F.b(0, 0, 0, 3.6, 2.3, 2.6, 0xe6e1d6, TG.plaster); F.b(0, 2.3, 0, 4.0, 0.14, 3.0, 0xb4bac0, TG.sheet); F.b(-0.6, 0, -1.31, 1.0, 1.95, 0.05, 0x8fa3b0, TG.sheet); F.b(0.9, 1.2, -1.31, 0.8, 0.6, 0.05, 0x7f95a4, TG.glass);
          occ.take(p.x, p.z, 2.8); }
        { const p = S.pt(560.2, s0 - 9.6, 0), F = R.frame(c, so(p.x, p.z), p.x, GY + 0.04, p.z, ry);
          for (let i = 0; i < 3; i++) F.b(0, i * 0.52, 0, 2.4, 0.5, 0.55, i % 2 ? 0xd4d1c8 : 0xc9c6bd, TG.concrete); F.b(0.2, 0, 0.75, 2.4, 0.5, 0.55, 0xcfccc3, TG.concrete);
          F.c(2.2, 0.35, 0.3, 0.55, 0.7, 0x8a8f96, 12, 1, 0, 0, 0, PI / 2); occ.take(p.x, p.z, 2); }
        info.servisnoDvorisce = 1;
      } }

    /* ================= polja ================= */
    field('njiva', -30, -121, 112, 34, 0.07);                                   // sever, med velikim ovinkom in zgornjim delom
    field('koruza', -128, -166, 74, 26, -0.12, { miss: 0.03 });                 // sever, nad zgornjim delom
    field('caj', -62, -64, 76, 26, -0.04);                                      // med stezo in parkiriščem
    const WV = field('trta', -188, -13, 84, 34, 0.1, { miss: 0.07 });           // jug povratne ravnine
    field('koruza', -170, 98, 66, 46, 0.03, { miss: 0.03 });                    // ob povezavi v mesto, zahod
    field('njiva', -212, 42, 60, 36, 0.3, { clip: (x, z) => z > 24 || x < -150 });
    field('caj', -83, 82, 14, 72, 0.0);                                         // ozek pas ob povezavi v mesto, vzhod
    field('kosnja', 30, -60, 70, 10, 0, { d: -1 });                             // pokošen pas pred severno ograjo parkirišča
    field('kosnja', -84, 20, 12, 44, 0, { d: -1 });
    field('trta', -56, 150, 62, 34, 0.04, { miss: 0.06 });                      // rob mesta, vzhodno od povezave
    field('koruza', 2, 151, 34, 32, -0.05, { miss: 0.03 });
    field('njiva', -168, 151, 52, 34, 0.05);                                    // rob mesta, zahodno od povezave
    field('kosnja', -226, 152, 48, 34, -0.06);
    // žive meje ob robovih polj (z vrzelmi)
    hedge(-88, -139, 28, -131, 1.7, 0x3f7a38, 0.22); hedge(-166, -180.5, -92, -189, 1.8, 0x47803a, 0.2); hedge(-232, 4.6, -146, 13, 1.5, 0x3f7a38, 0.25);
    hedge(-204, 121.5, -137, 123.5, 1.6, 0x47803a, 0.18); hedge(-92, 46, -92, 118, 1.5, 0x4a853e, 0.2); hedge(-100, -78.5, -24, -81.5, 1.3, 0x3f7a38, 0.3); hedge(158, -40, 158, 40, 1.5, 0x47803a, 0.15);
    hedge(-199, 171, -137, 171, 1.6, 0x3f7a38, 0.18); hedge(-97, 171, 22, 171, 1.5, 0x47803a, 0.2); hedge(-198, 131, -137, 130, 1.3, 0x4a853e, 0.3); hedge(-20, 132, -20, 169, 1.3, 0x3f7a38, 0.25);

    /* ================= kmečko dvorišče: lopa, okrogel rezervoar, drva, bale; kolovoz ================= */
    { const X = -134, Z = 61;
      if (dT(X, Z) > 4) {
        const F = R.frame(c, so(X, Z), X, GY + 0.03, Z, 0.12);
        // lopa: lesene stene, enokapna pločevinasta streha, odprta sprednja stran
        F.b(0, 0, 1.6, 5.6, 2.5, 0.12, 0x9a7b58, TG.wood); F.b(-2.8, 0, 0, 0.12, 2.7, 3.3, 0x92734f, TG.wood); F.b(2.8, 0, 0, 0.12, 2.7, 3.3, 0x92734f, TG.wood); F.b(0, 0, 0, 5.4, 0.06, 3.1, 0x6e6250);
        F.b(0, 2.72, 0, 6.2, 0.1, 4.0, 0xb9bec2, TG.sheet, 0, 0, 0.12); F.b(-1.2, 0, 0.6, 1.8, 0.9, 1.2, 0xd8cc9c); F.b(1.3, 0, 0.7, 1.4, 1.2, 1.0, 0xb7a27a, TG.wood);
        // okrogel vodni rezervoar s plitvo streho
        F.c(7.5, 0, 1.5, 2.5, 2.7, 0xcfd3d6, 14, 1, TG.sheet); F.c(7.5, 2.7, 1.5, 2.62, 0.5, 0xb9bec2, 14, 0.12, TG.sheet); F.b(7.5, 0.9, -1.05, 0.5, 0.12, 0.12, 0x8a9096);
        // skladovnica drv in okrogle bale
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i > 2 ? 1 : 0); j++) F.c(-5.2 + i * 0.02, 0.22 + j * 0.4, -1.2 + i * 0.44 + (j % 2) * 0.2, 0.21, 2.2, i % 2 ? 0x9b7a55 : 0xa9855c, 7, 1, TG.wood, 0, 0, PI / 2);
        for (const [x, z, r] of [[3.6, -4.6, 0], [5.3, -4.9, 0.3], [4.4, -6.3, 0.9]]) F.c(x, 0.72, z, 0.72, 1.3, 0xd9cda2, 12, 1, 0, PI / 2, r);
        for (const [x, z, r] of [[0, 0, 4], [7.5, 1.5, 3.2], [-5.2, -0.6, 1.6], [4.4, -5.2, 2]]) occ.take(X + x, Z + z, r);
        // utrjena tla dvorišča
        flat(ov(X, Z), X - 7, Z - 8, X + 11, Z - 8, X + 11, Z + 0.5, X - 7, Z + 0.5, GY + 0.022, K(0xa59a80));
        info.lopa = 1; info.rezervoar = 1;
      }
      // kolovoz: dve kolesnici, travnata sredina; od dvorišča na zahod in krak proti vinogradu
      const kol = pts => { const ok = pts.filter(p => dT(p[0], p[1]) > 1.5 && !built(p[0], p[1])); path(ov, ok, 2.6, GY + 0.02, i => K(i % 2 ? 0x94a05e : 0x8a9858)); for (const s of [-0.75, 0.75]) path(ov, ok.map((p, i) => { const q = ok[Math.min(ok.length - 1, i + 1)], r = ok[Math.max(0, i - 1)], n = nrm(q[0] - r[0], q[1] - r[1]); return [p[0] + n[0] * s, p[1] + n[1] * s]; }), 0.62, GY + 0.03, i => K(i % 3 ? 0xa8946f : 0x9c8862)); for (const p of ok) occ.take(p[0], p[1], 1.6); info.kolovoz = (info.kolovoz || 0) + Math.round(ok.length * 3.5); };
      const A = []; for (let x = X - 6; x >= -292; x -= 3.5) A.push([x, Z - 4 + 3 * Math.sin(x * 0.045) + 1.2 * Math.sin(x * 0.13)]); kol(A);
      const B = []; for (let z = Z - 9; z >= 20; z -= 3.5) B.push([X - 22 + 4 * Math.sin(z * 0.07), z]); kol(B);
      const C = []; for (let x = -92; x <= 30; x += 3.5) C.push([x, -144.5 + 2.2 * Math.sin(x * 0.05)]); kol(C);   // ob njivi na severu
    }

    /* ================= drevesa: gozdni rob (mešane vrste), drevoredi, gozdiči; podrast ================= */
    const grove = (cx, cz, rx, rz, n, s0, s1, und) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * d, z = cz + Math.sin(a) * rz * d; if (!open(x, z, 2.1, 3)) continue; tree(x, z, rr(s0, s1), rnd() < 0.5); under(x, z, 3.4, und == null ? 4 : und); } };
    grove(-270, -84, 16, 44, 30, 1.0, 1.6);        // zahodni gozdni rob
    grove(-205, -126, 34, 13, 20, 1.0, 1.5);       // severozahod
    grove(-64, -168, 44, 12, 14, 1.0, 1.5);        // sever
    grove(122, -100, 12, 34, 9, 0.9, 1.3, 3);      // vzhod, za nasipom
    grove(-250, 14, 22, 20, 12, 1.0, 1.5);         // ob potoku
    grove(-196, -70, 22, 8, 5, 0.8, 1.1, 5);       // notranjost zahodne zanke
    grove(-272, 150, 16, 20, 10, 1.0, 1.5);        // rob mesta, zahod
    const line = (x0, z0, x1, z1, st, s) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.floor(L / st)); for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f + rr(-0.8, 0.8), z = z0 + (z1 - z0) * f + rr(-0.8, 0.8); if (!open(x, z, 2, 3)) continue; tree(x, z, s * rr(0.85, 1.15), true); under(x, z, 2.6, 2); } };
    line(-140, 28, -140, 122, 11, 1.1);            // drevored ob kolovozu
    line(-236, -36, -150, -33, 12, 1.0);           // ob vinogradu
    line(-92, 129, 20, 129, 14, 1.0);              // med parkiriščem in robom mesta

    /* ================= suha trava, grmičevje in skale (vzhod, nasipi), skale ob gozdu ================= */
    for (let i = 0; i < 110; i++) {
      const x = rr(98, 140), z = rr(-150, -58); if (!open(x, z, 0.7)) continue; const y = GY + hAt(x, z), k = rnd();
      if (k < 0.5) tuft(x, y, z, rr(0.55, 1.0), 7, pick([0xb9b070, 0xa9a868, 0x9aa25e, 0xc2b47a]), 0.07, 0.3);
      else if (k < 0.82) { const s = rr(0.4, 0.8); leaf(x, y + s * 0.5, z, s * 1.2, s * 0.7, s, tint(pick([0x7f8f58, 0x6f8650, 0x8a9460]), rr(0.9, 1.1)), rnd() * 6); }
      else rocks(x, z, 2, 0.7);
      info.grmicevje = (info.grmicevje || 0) + 1;
    }
    for (const m of mounds) { for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.8, x = m.x + (Math.cos(a) * m.rx * d) * m.cs - (Math.sin(a) * m.rz * d) * m.sn, z = m.z + (Math.cos(a) * m.rx * d) * m.sn + (Math.sin(a) * m.rz * d) * m.cs; if (!open(x, z, 0.5, 0)) continue; tuft(x, GY + hAt(x, z), z, rr(0.5, 0.95), 6, pick([0xa9ad68, 0x94a55c, 0x86a052, 0xb5b074]), 0.07, 0.35); } if (rnd() < 0.4) rocks(m.x + rr(-2, 2), m.z + rr(-2, 2), 2, 0.6); }
    for (const [x, z, n, s] of [[-248, -60, 5, 1.1], [-182, -112, 4, 0.9], [-70, -150, 3, 0.8], [-150, 30, 4, 0.8], [-228, 72, 5, 1.0], [-36, -100, 3, 0.7], [112, -64, 4, 0.9], [-120, -160, 3, 0.8], [-282, 4, 4, 0.9]]) rocks(x, z, n, s);

    /* ================= travnik: visoki šopi trave, bilke in cvetoče zaplate v pasu ob stezi ================= */
    { let n = 0;
      // zaplate travnika: svetlejše, temnejše in suhe lise (barva oglišč na travni teksturi, rob se zlije s tlemi)
      const W1 = new THREE.Color(1, 1, 1); let nz = 0;
      for (let i = 0; i < 1750; i++) {
        const x = rr(-296, 150), z = rr(-192, 172), d = dT(x, z); if (d < 1 || d > 40 || built(x, z) || !occ.free(x, z, 1.2) || hAt(x, z) > 0.02) continue;
        const r = rr(2.2, 6), k = pick([[0.8, 0.9, 0.78], [1.16, 1.1, 0.8], [1.1, 1.12, 0.92], [0.86, 0.96, 0.82], [1.2, 1.06, 0.76], [0.92, 1.04, 0.86]]), cc = new THREE.Color(k[0], k[1], k[2]), b = te(x, z), ph = rnd() * 6, el = rr(0.6, 1.5), ro = rnd() * 3;
        const P = a => { const w = r * (1 + 0.25 * Math.sin(a * 3 + ph) + 0.15 * Math.sin(a * 5 + ph * 2)), lx = Math.cos(a) * w * el, lz = Math.sin(a) * w / el; return [x + lx * Math.cos(ro) - lz * Math.sin(ro), GY + 0.012, z + lx * Math.sin(ro) + lz * Math.cos(ro)]; };
        for (let j = 0; j < 9; j++) { const p0 = P(j / 9 * 6.283), p1 = P((j + 1) / 9 * 6.283), m0 = [(p0[0] + x) / 2, GY + 0.012, (p0[2] + z) / 2], m1 = [(p1[0] + x) / 2, GY + 0.012, (p1[2] + z) / 2]; quad(b, [m0, p0, p1, m1], [cc, W1, W1, cc], UP, -1); quad(b, [[x, GY + 0.012, z], m0, m1, [x, GY + 0.012, z + 1e-4]], cc, UP, -1); }
        if (k[2] < 0.8 && rnd() < 0.7) for (let j = 0; j < 7; j++) { const a2 = rnd() * 6.28, d2 = rnd() * r * 0.7, fx = x + Math.cos(a2) * d2, fz = z + Math.sin(a2) * d2; if (dT(fx, fz) < 0.6 || !occ.free(fx, fz, 0.4)) continue; tuft(fx, GY, fz, rr(0.45, 0.8), 4, pick([0xb9b070, 0xa9a868, 0xc2b47a]), 0.06, 0.3); so(fx, fz).add(R.geo('ico0', 0), c.mat(fx, GY + rr(0.4, 0.6), fz, 0.1, 0.07, 0.1), pick([0xf2f2ec, 0xf0e2a8, 0xd9c8f0, 0xf0c4d4])); }
        nz++;
      }
      info.zaplate = nz;
      for (let i = 0; i < 17400; i++) {
        const x = rr(-296, 150), z = rr(-192, 172); const d = dT(x, z); if (d < 0.5 || d > 30 || built(x, z) || !occ.free(x, z, 0.5)) continue;
        const y = GY + hAt(x, z), k = rnd();
        if (k < 0.7) tuft(x, y, z, rr(0.35, 0.75), 5, pick([0x6fa544, 0x7db04c, 0x5f9a40, 0x93ad58, 0xa7aa66]), 0.08);
        else if (k < 0.9) { tuft(x, y, z, rr(0.3, 0.5), 4, 0x6a9c44, 0.07); for (let j = 0; j < 3; j++) so(x, z).add(R.geo('ico0', 0), c.mat(x + rr(-0.35, 0.35), y + rr(0.3, 0.5), z + rr(-0.35, 0.35), 0.09, 0.06, 0.09), pick([0xf2f2ec, 0xd9c8f0, 0xf0d6e2])); }
        else { const s = rr(0.3, 0.55); leaf(x, y + s * 0.5, z, s * 1.3, s * 0.7, s * 1.1, tint(pick([0x4f8a3c, 0x5b9646, 0x6a9a4a]), rr(0.86, 1.12)), rnd() * 6); }
        n++;
      }
      info.sopi = n; }

    /* ================= rob parkirišča: vrtički za vzhodno ograjo, kolesa ob stavbi, jaški in plevel ob ograji ================= */
    { let n = 0;
      for (let z = -34; z <= 34; z += 13.6) {
        const X = 168.5; n++;
        field(n % 2 ? 'njiva' : 'caj', X - 2.6, z, 6.2, 9.6, PI / 2 + 0.02, { miss: 0.02 }); field(n % 3 ? 'koruza' : 'njiva', X + 4.3, z - 1.6, 5.4, 6, 0.02, { miss: 0.02 });
        const F = R.frame(c, so(X, z), X + 4.6, GY + 0.03, z + 3.6, (n % 2) * 0.1);
        F.b(0, 0, 0, 2.3, 1.9, 1.9, pick([0xb89a72, 0xa8b4a0, 0xc9bda6]), TG.wood); F.b(0, 1.9, 0, 2.7, 0.1, 2.3, 0x9aa1a8, TG.sheet, 0, 0, 0, 0.14); F.c(1.7, 0, 0.6, 0.34, 0.85, 0x8fb0c4, 10, 1, TG.sheet); F.b(-1.9, 0, 0.4, 1.1, 0.6, 1.1, 0x8a7355, TG.wood);
        occ.take(X + 4.6, z + 3.6, 2);
      }
      for (let z = -40.8; z <= 28; z += 13.6) hedge(160, z, 177, z, 1.1, 0x4a853e, 0);
      info.vrticki = n;
      // kolesa, naslonjena ob steno stavbe (dve kolesi in okvir, brez stojal)
      let nk = 0;
      for (const [x, col] of [[70.5, 0x4f8fd0], [71.4, 0xd66a4a], [72.6, 0x6fae6a], [86.2, 0xe2e2dc], [87.1, 0x4fa6b8]]) {
        const F = R.frame(c, so(x, 52), x, 0.03, 52.35, PI / 2 + rr(-0.12, 0.12));
        for (const lx of [-0.52, 0.52]) F.c(lx, 0.31, 0, 0.33, 0.04, 0x55585e, 10, 1, 0, PI / 2, 0, 0);
        F.rod([-0.52, 0.33, 0], [0, 0.33, 0], 0.025, col, 4); F.rod([0, 0.33, 0], [0.4, 0.78, 0], 0.025, col, 4); F.rod([-0.52, 0.33, 0], [-0.1, 0.8, 0], 0.025, col, 4); F.rod([-0.1, 0.8, 0], [0.4, 0.78, 0], 0.025, col, 4); F.rod([0.52, 0.33, 0], [0.42, 0.95, 0], 0.025, 0xb9bec4, 4);
        F.b(-0.12, 0.8, 0, 0.26, 0.05, 0.12, 0x6a5a4a); F.b(0.42, 0.93, 0, 0.05, 0.04, 0.46, 0x8a9096); nk++;
      }
      info.kolesa = nk;
      // jaški in plevel ob vznožju ograje (zunanja stran), plevel v razpokah ob robniku
      let nj = 0, np = 0;
      for (let x = -52; x <= 140; x += 24) for (const z of [-44.6, 55]) { if (z > 0 && (x < -30 || x > 124)) { /* ob stavbi: jašek na pločniku */ }
        const zz = z < 0 ? -44.9 : 44.6, b = ov(x, zz); flat(b, x - 0.45, zz - 0.3, x + 0.45, zz - 0.3, x + 0.45, zz + 0.3, x - 0.45, zz + 0.3, z < 0 ? GY + 0.03 : 0.045, K(0x6a6f76)); for (let k = 0; k < 4; k++) flat(b, x - 0.36 + k * 0.2, zz - 0.22, x - 0.26 + k * 0.2, zz - 0.22, x - 0.26 + k * 0.2, zz + 0.22, x - 0.36 + k * 0.2, zz + 0.22, z < 0 ? GY + 0.04 : 0.055, K(0x3c4046)); nj++; }
      for (let i = 0; i < 150; i++) { const e = Math.floor(rnd() * 3), x = e === 0 ? rr(-66, 147) : e === 1 ? 148.6 + rr(0, 0.5) : -68.4 - rr(0, 0.5), z = e === 0 ? -44.3 - rr(0, 0.5) : rr(-42, 42); if (Math.abs(x - 84) < 9 && z < -40) continue; tuft(x, GY + 0.02, z, rr(0.25, 0.5), 4, pick([0x6fa544, 0x86a852, 0x9aaa5c]), 0.06); np++; }
      info.jaski = nj; info.plevel = np; }

    /* ---- mreže po celicah (izločanje po kadru) ---- */
    const g0 = c.scene.children.find(m => m.isMesh && m.material && m.material.map && Math.abs(m.position.y + 0.06) < 1e-6);
    const mSo = R.grain(new THREE.MeshLambertMaterial({ vertexColors: true }));
    const mOv = R.grain(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), true);
    const mTe = R.surf(new THREE.MeshLambertMaterial({ map: g0.material.map, color: g0.material.color, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'grass');
    let tris = 0, nm = 0;
    for (const k in cells) for (const [b, m, cast] of [[cells[k].so, mSo, true], [cells[k].ov, mOv, false], [cells[k].te, mTe, true]]) {
      if (!b.p.length) continue; const me = b.mesh(m, cast, true); me.frustumCulled = true; me.geometry.computeBoundingSphere(); c.scene.add(me); tris += b.p.length / 9; nm++;
    }
    info.trikotniki = Math.round(tris); info.mreze = nm; info.celice = Object.keys(cells).length;
    window.__okolje = info;
  }
  window.Okolje = { build };
})();
