/* Garaža: podrobni model avta pescenjak (PEŠČENJAK; pogodba: docs/garaza-detajl.md).
   Puščavski buggy za maratonske relije, motor na sredini, pogon zadaj: neodvisno vzmetenje z dvojnimi prečnimi vodili in dolgim hodom,
   na vsakem kolesu dva blažilnika (vijačna vzmet z blažilnikom in dodatni z zunanjo posodo), zadaj pogonski polgredi z manšetama,
   spredaj volanski drogovi; motor pod pokrovom s sesalnim zbiralnikom in cevjo od dihalke, hladilnik zadaj z dvema ventilatorjema,
   izpuh z glušnikom do zadnje cevi; kabina s šesttočkovnimi pasovi, stikalno ploščo, zaslonom, navigacijskima napravama sovoznika,
   sekvenčno ročico, hidravlično ročno zavoro in gasilnikom; mrežici na bočnih odprtinah. Lege iz js/cars/pescenjak.js
   (ctx.car: a 1,48, b 1,42, rw 0,45, kolesa na ±0,98). Brez logotipov in napisov; nič črnega (gume in notranjost temno sive). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.pescenjak = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 22 : 10;
    const xf = ph.a, xr = -ph.b, rw = ph.rw, zk = 0.98;
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), alu = B.mat('alu', 0xc3c8cf, { sijaj: 90 }),
      guma = B.mat('guma', 0x3b3e43), plast = B.mat('plast', 0x45494f, { sijaj: 12 }), reza = B.mat('reza', 0x4a4e55),
      krom = B.mat('krom', 0xd9dde2, { sijaj: 120 }), okvir = B.mat('okvir', 0x7d8289, { sijaj: 40 }), celjust = B.mat('celjust', 0xc9a227, { sijaj: 50 }),
      vzmet = B.mat('vzmet', 0xd2662a, { sijaj: 50 }), baker = B.mat('baker', 0xa7744c, { sijaj: 35 }), pas = B.mat('pas', 0x3f68b0, { sijaj: 10 }),
      mreza = B.mat('mreza', 0x5d6168), rdece = B.mat('rdece', 0xc0392b, { sijaj: 60 }), ogl = B.mat('ogl', 0xbfd0dc, { sijaj: 160 }),
      leca = B.mat('leca', 0xe8eef4, { sijaj: 140, prosojno: 0.35 }), lecaR = B.mat('lecaR', 0xd0392f, { sijaj: 120, prosojno: 0.55, sveti: 0x300404 }),
      lecaO = B.mat('lecaO', 0xe8922a, { sijaj: 120, prosojno: 0.55 }), odsevnik = B.mat('odsevnik', 0xe4e8ec, { sijaj: 150 }),
      zaslon = B.mat('zaslon', 0x4d7899, { sijaj: 90, sveti: 0x0c1a26 }), oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }),
      zeleno = B.mat('zeleno', 0x4fae6a, { sveti: 0x0c2a12 });
    const V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4();
    const usmeri = (g, a, b) => { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); g.applyMatrix4(M4.makeRotationFromQuaternion(Q.setFromUnitVectors(Y, V.normalize())));
      g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
    const dol = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const cev = (m, c, d, a, b, r, n) => B.kos(m, c, d, usmeri(new THREE.CylinderGeometry(r, r, dol(a, b), n || 8), a, b));
    const trak = (m, c, d, a, b, s) => B.kos(m, c, d, usmeri(new THREE.BoxGeometry(0.006, dol(a, b), s), a, b));
    const krogla = (m, c, d, p, r) => B.kos(m, c, d, new THREE.SphereGeometry(r, 10, 8), p);
    const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

    /* kolesa: zračeni disk z rebri, štiribatna čeljust, pesto s šestimi maticami in centralno kapo (del 'kolo-N') */
    for (let k = 0; k < 4; k++) { const spredaj = k < 2, s = k % 2 ? 1 : -1, x = spredaj ? xf : xr, d = 'kolo-' + k, z = s * (zk - 0.1), R = spredaj ? 0.17 : 0.16;
      B.valj(jeklo, null, d, x, rw, z - s * 0.016, R, 0.01, 'z', seg); B.valj(jeklo, null, d, x, rw, z + s * 0.016, R, 0.01, 'z', seg);
      if (fino) for (let i = 0; i < 30; i++) { const t = i / 30 * Math.PI * 2; B.kvader(lito, null, d, x + Math.cos(t) * (R - 0.04), rw + Math.sin(t) * (R - 0.04), z, 0.065, 0.006, 0.022, [0, 0, t]); }
      else B.valj(lito, null, d, x, rw, z, R - 0.01, 0.022, 'z', seg);
      B.valj(lito, null, d, x, rw, z + s * 0.04, 0.09, 0.05, 'z', seg);   // klobuk diska
      const cx = spredaj ? x - 0.16 : x + 0.16;
      B.kvader(celjust, null, d, cx, rw + 0.07, z, 0.08, 0.2, 0.08, [0, 0, spredaj ? -0.45 : 0.45]);
      for (const dy of [-0.05, 0.05]) B.valj(celjust, null, d, cx + (spredaj ? -0.02 : 0.02), rw + 0.07 + dy, z - s * 0.045, 0.028, 0.014, 'z', 10);
      for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; B.valj(krom, null, d, x + Math.cos(t) * 0.08, rw + Math.sin(t) * 0.08, s * (zk + 0.09), 0.012, 0.024, 'z', 6); }
      B.valj(alu, null, d, x, rw, s * (zk + 0.1), 0.045, 0.03, 'z', 14); B.obroc(alu, null, d, x, rw, s * (zk + 0.075), 0.115, 0.008, 'z', seg);
    }

    /* vzmetenje: dvojni prečni vodili (A), nosilec kolesa, na vsakem kolesu dva blažilnika do stolpa (vijačna vzmet z dvema obročema,
       dodatni blažilnik z zunanjo posodo), spredaj volanski drogovi in letev, zadaj pogonski polgredi z manšetama */
    for (const s of [-1, 1]) { const sc = s < 0 ? 'levo' : 'desno';
      for (const [x, c] of [[xf, 'spredaj'], [xr, 'zadaj']]) { const zo = s * (zk - 0.17), zi = s * 0.42;
        for (const [y0, y1] of [[0.3, 0.3], [0.62, 0.64]]) { const o = [x, y0, zo];   // spodnje in zgornje vodilo
          cev(okvir, c, null, [x - 0.26, y1, zi], o, 0.022, 8); cev(okvir, c, null, [x + 0.26, y1, zi], o, 0.022, 8);
          krogla(alu, c, null, o, 0.03); for (const dx of [-0.26, 0.26]) B.valj(guma, c, null, x + dx, y1, zi, 0.032, 0.05, 'x', 10); }
        B.kvader(lito, sc, null, x, rw, s * (zk - 0.16), 0.1, 0.38, 0.05);   // nosilec kolesa
        for (const [dx, glavni] of [[-0.1, true], [0.1, false]]) { const a = [x + dx, 0.33, s * (zk - 0.3)], b = [x + dx * 1.3, 0.98, s * 0.6];
          cev(lito, c, null, a, b, 0.026, 10); cev(jeklo, c, null, mid(a, b, 0.55), b, 0.036, 12);
          if (glavni) for (let i = 0; i < 8; i++) { const p = mid(a, b, 0.2 + i * 0.075); B.obroc(vzmet, c, null, p[0], p[1], p[2], 0.065, 0.011, 'y', 14); }
          else { cev(alu, c, null, [b[0] + 0.05, 0.78, s * 0.56], [b[0] + 0.05, 0.98, s * 0.56], 0.028, 12); cev(guma, c, null, [b[0] + 0.05, 0.8, s * 0.56], mid(a, b, 0.6), 0.008, 5); } }
        if (c === 'spredaj') { cev(jeklo, c, null, [x + 0.12, 0.46, s * 0.3], [x + 0.14, 0.46, s * (zk - 0.18)], 0.014, 6); krogla(guma, c, null, [x + 0.12, 0.46, s * 0.33], 0.03); }   // volanski drog z manšeto
        else { const g0 = [-1.62, 0.44, s * 0.24], g1 = [x, rw, s * (zk - 0.2)];   // pogonska polgred
          cev(jeklo, c, null, g0, g1, 0.026, 10); krogla(guma, c, null, mid(g0, g1, 0.12), 0.05); krogla(guma, c, null, mid(g0, g1, 0.88), 0.05); }
      }
    }
    cev(lito, 'spredaj', null, [xf + 0.12, 0.46, -0.3], [xf + 0.12, 0.46, 0.3], 0.03, 10);   // volanska letev
    cev(jeklo, 'spredaj', null, [xf + 0.02, 0.5, -0.12], [0.92, 0.82, -0.36], 0.016, 6);   // volanski drog do kabine
    B.kvader(alu, 'spredaj', null, 1.6, 0.36, 0, 1.0, 0.012, 0.9);   // ščitnik pod nosom
    if (fino) for (let i = 0; i < 4; i++) B.valj(alu, 'spredaj', null, 1.25 + i * 0.22, 0.352, i % 2 ? -0.22 : 0.22, 0.04, 0.006, 'y', 10);

    /* motor (pod pokrovom; viden, ko ga ni): sesalni zbiralnik s šestimi kanali, zračni filter s cevjo od dihalke, kolektorja, zvonec
       sklopke do menjalnika, hladilnik zadaj z dvema ventilatorjema, glušnik in cev do zadnje cevi, posoda olja, kabli */
    B.kvader(alu, 'zadaj', null, -0.9, 1.0, 0, 0.78, 0.08, 0.2);   // zbiralnik
    for (let i = 0; i < 6; i++) { const x = -1.2 + i * 0.12; for (const s of [-1, 1]) cev(alu, 'zadaj', null, [x, 0.99, s * 0.08], [x, 0.9, s * 0.2], 0.022, 8); }
    B.valj(lito, 'zadaj', null, -0.45, 1.0, 0, 0.08, 0.1, 'x', 16);   // dušilna loputa
    B.valj(plast, 'zadaj', null, -0.3, 1.04, 0.36, 0.12, 0.3, 'x', 18); B.obroc(alu, 'zadaj', null, -0.15, 1.04, 0.36, 0.12, 0.01, 'x', 18);   // zračni filter
    cev(plast, 'zadaj', null, [-0.42, 1.03, 0.3], [-0.5, 1.01, 0.05], 0.05, 12);
    for (const [a, b] of [[[1.06, 0.92, 0.86], [0.88, 0.74, 0.72]], [[0.88, 0.74, 0.72], [-0.04, 0.74, 0.72]], [[-0.04, 0.74, 0.72], [-0.18, 1.02, 0.4]]])
      cev(plast, 'desno', null, a, b, 0.045, 12);   // cev od dihalke (ob boku kabine, pod robom)
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) cev(baker, 'zadaj', null, [-1.15 + i * 0.25, 0.68, s * 0.32], [-1.45, 0.56, s * 0.3], 0.02, 8);   // kolektorja
    cev(baker, 'zadaj', null, [-1.45, 0.56, 0.3], [-1.5, 0.56, -0.36], 0.03, 8); cev(baker, 'zadaj', null, [-1.45, 0.56, -0.3], [-1.6, 0.6, -0.4], 0.032, 8);
    B.valj(lito, 'zadaj', null, -1.86, 0.62, -0.4, 0.085, 0.42, 'x', 16); cev(lito, 'zadaj', null, [-2.07, 0.63, -0.4], [-2.12, 0.66, -0.36], 0.04, 8);   // glušnik
    B.valj(lito, 'zadaj', null, -1.38, 0.5, 0, 0.17, 0.12, 'x', 20);   // zvonec sklopke
    B.kvader(alu, 'zadaj', null, -2.17, 0.86, 0, 0.06, 0.3, 0.9, [0, 0, -0.3]);   // hladilnik za izhodno rešetko
    if (fino) for (let i = 0; i < 14; i++) B.kvader(reza, 'zadaj', null, -2.19, 0.86, -0.42 + i * 0.065, 0.006, 0.28, 0.006, [0, 0, -0.3]);
    for (const z of [-0.22, 0.22]) { B.obroc(plast, 'zadaj', null, -2.1, 0.88, z, 0.13, 0.016, 'x', 18); for (let i = 0; i < 5; i++) B.kvader(plast, 'zadaj', null, -2.09, 0.88, z, 0.01, 0.12, 0.04, [i / 5 * Math.PI, 0, 0]); }
    B.valj(alu, 'zadaj', null, -0.55, 0.78, -0.4, 0.08, 0.3, 'y', 14); B.valj(krom, 'zadaj', null, -0.55, 0.94, -0.4, 0.03, 0.02, 'y', 8);   // posoda olja
    for (let i = 0; i < 6; i++) cev(rdece, 'zadaj', null, [-1.2 + i * 0.12, 0.96, i % 2 ? 0.14 : -0.14], [-0.5, 0.92, 0.22], 0.006, 5);
    if (fino) for (const x of [-0.45, -1.2, -1.95]) for (const s of [-1, 1]) { const y = 1.34 + (x + 0.07) * 0.1198 - 0.1;   // hitre zaponke pokrova
      B.valj(alu, 'zadaj', null, x, y, s * 0.505, 0.014, 0.01, 'z', 8); }

    /* kabina: armatura z zaslonom, stikalno ploščo in opozorilnimi lučkami, navigacijski napravi sovoznika, sekvenčna ročica,
       hidravlična ročna zavora, pedala, gasilnik in akumulator med sedežema, prečka za pasove, šesttočkovni pasovi s centralno zaponko */
    B.kvader(reza, null, null, 0.755, 0.84, -0.37, 0.02, 0.1, 0.2); B.kvader(zaslon, null, null, 0.744, 0.84, -0.37, 0.002, 0.08, 0.17);   // zaslon za volanom
    B.kvader(reza, null, null, 0.756, 0.79, 0.02, 0.012, 0.13, 0.3);   // stikalna plošča
    for (let i = 0; i < 8; i++) { const z = -0.1 + (i % 4) * 0.08, y = i < 4 ? 0.82 : 0.76;
      cev(krom, null, null, [0.75, y, z], [0.73, y + 0.012, z], 0.004, 5); B.kvader(i % 3 ? zeleno : oranzno, null, null, 0.749, y + 0.025, z, 0.002, 0.008, 0.012); }
    B.kvader(rdece, null, null, 0.75, 0.86, 0.12, 0.012, 0.04, 0.04);   // stikalo za izklop
    for (const [z, h] of [[0.28, 0.16], [0.47, 0.12]]) { B.kvader(plast, null, null, 0.82, 0.92 + h / 2, z, 0.04, h, 0.16, [0, 0, 0.35]); B.kvader(zaslon, null, null, 0.8, 0.92 + h / 2, z, 0.002, h - 0.025, 0.13, [0, 0, 0.35]); }   // navigacija
    cev(krom, null, null, [0.6, 0.48, -0.1], [0.62, 0.86, -0.1], 0.01, 6); B.kos(plast, null, null, new THREE.SphereGeometry(0.03, 10, 8), [0.62, 0.88, -0.1]);   // sekvenčna ročica
    cev(alu, null, null, [0.38, 0.48, -0.1], [0.5, 0.9, -0.1], 0.012, 6); B.valj(rdece, null, null, 0.5, 0.92, -0.1, 0.018, 0.08, 'y', 8);   // ročna zavora
    for (const [z, h] of [[-0.47, 0.08], [-0.37, 0.08], [-0.27, 0.1]]) { cev(alu, null, null, [0.92, 0.74, z], [0.86, 0.5, z], 0.009, 5); B.kvader(alu, null, null, 0.85, 0.48, z, 0.02, h, 0.06, [0, 0, -0.4]); }
    B.valj(rdece, null, null, 0.12, 0.5, 0, 0.06, 0.4, 'x', 14); B.valj(alu, null, null, 0.34, 0.5, 0, 0.025, 0.04, 'x', 8);   // gasilnik
    B.kvader(plast, null, null, -0.2, 0.5, 0, 0.22, 0.18, 0.15); for (const z of [-0.04, 0.04]) B.kvader(z < 0 ? reza : rdece, null, null, -0.2, 0.6, z, 0.03, 0.02, 0.03);   // akumulator
    cev(okvir, null, null, [0.05, 1.12, -0.8], [0.05, 1.12, 0.8], 0.026, 10);   // prečka za pasove
    for (const s of [-1, 1]) { const zs = s * 0.37, bk = [0.56, 0.62, zs];
      B.valj(alu, null, null, bk[0], bk[1], bk[2], 0.045, 0.02, 'x', 16); B.valj(rdece, null, null, bk[0] + 0.012, bk[1], bk[2], 0.015, 0.006, 'x', 8);   // centralna zaponka
      for (const dz of [-0.09, 0.09]) { trak(pas, null, null, [0.05, 1.14, zs + dz * 1.2], [0.3, 1.08, zs + dz], 0.05); trak(pas, null, null, [0.3, 1.08, zs + dz], [0.52, 0.66, zs + dz * 0.4], 0.05);   // ramenska
        trak(pas, null, null, [0.36, 0.56, zs + dz * 2.4], [bk[0], bk[1], zs + dz * 0.4], 0.05);   // čez boke
        trak(pas, null, null, [0.6, 0.5, zs + dz * 0.6], [bk[0], bk[1] - 0.03, zs + dz * 0.3], 0.04); }   // med nogami
      for (let i = 0; i < 4; i++) cev(mreza, s < 0 ? 'levo' : 'desno', null, [0.05 + i * 0.25, 1.0, s * 0.83], [0.05 + i * 0.25 - 0.08, 1.42, s * 0.81], 0.006, 4);   // mrežica
      for (const y of [1.08, 1.2, 1.32]) cev(mreza, s < 0 ? 'levo' : 'desno', null, [0.0, y, s * 0.82], [0.85, y, s * 0.83], 0.006, 4);
    }

    /* luči: v žarometih odsevnik in brušena leča z obročem, v strešnem nosilcu štiri luči z lečami, zadaj polja (rdeče, oranžno,
       prozorno za vzvratno) in rdeča luč za dež na pokrovu; steklo ogledal */
    for (const s of [-1, 1]) { const st = s < 0 ? 'levo' : 'desno', dS = 'luc-spredaj-' + st, dZ = 'luc-zadaj-' + st;
      for (const [z, r] of [[s * 0.58, 0.084], [s * 0.35, 0.066]]) {
        B.kos(odsevnik, 'spredaj', dS, new THREE.SphereGeometry(r, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(Math.PI / 2).scale(0.3, 1, 1), [2.312, 0.73, z]);
        B.valj(leca, 'spredaj', dS, 2.314, 0.73, z, r + 0.003, 0.005, 'x', seg); B.obroc(krom, 'spredaj', dS, 2.314, 0.73, z, r + 0.004, 0.005, 'x', seg);
        if (fino) for (let i = -3; i <= 3; i++) { const yy = i * r / 3.6; B.kvader(leca, 'spredaj', dS, 2.317, 0.73 + yy, z, 0.003, 0.005, Math.sqrt(Math.max(0.0001, r * r - yy * yy)) * 1.9); } }
      B.kvader(lecaR, 'zadaj', dZ, -2.312, 0.83, s * 0.63, 0.008, 0.1, 0.1); B.kvader(lecaO, 'zadaj', dZ, -2.312, 0.83, s * 0.53, 0.008, 0.1, 0.06);
      B.kvader(leca, 'zadaj', dZ, -2.312, 0.83, s * 0.47, 0.008, 0.1, 0.05);
      if (fino) for (let i = 0; i < 4; i++) B.kvader(lecaR, 'zadaj', dZ, -2.317, 0.795 + i * 0.023, s * 0.63, 0.004, 0.006, 0.09);
      B.kvader(ogl, st, 'ogledalo-' + st, 0.787, 1.22, s * 0.97, 0.004, 0.09, 0.15);   // steklo ogledala (gleda nazaj)
    }
    for (const z of [-0.39, -0.13, 0.13, 0.39]) {
      B.kos(odsevnik, 'streha', null, new THREE.SphereGeometry(0.044, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(Math.PI / 2).scale(0.35, 1, 1), [0.658, 1.715, z]);
      B.valj(leca, 'streha', null, 0.66, 1.715, z, 0.047, 0.005, 'x', 16); B.obroc(krom, 'streha', null, 0.66, 1.715, z, 0.048, 0.005, 'x', 16); }
    B.kvader(lecaR, 'zadaj', null, -2.245, 1.0, 0, 0.012, 0.05, 0.12);   // luč za dež

    /* zunaj: tesnilo vetrobranskega stekla, dva brisalca v mirovni legi, šoba pralnika, jermena rezervnih koles, vlečni trak spredaj */
    for (const [a, b] of [[[0.964, 1.002, -0.78], [0.964, 1.002, 0.78]], [[0.629, 1.587, -0.68], [0.629, 1.587, 0.68]], [[0.964, 1.002, -0.79], [0.629, 1.587, -0.69]], [[0.964, 1.002, 0.79], [0.629, 1.587, 0.69]]])
      cev(guma, 'streha', null, a, b, 0.012, 6);
    for (const [z0, z1] of [[-0.6, 0.0], [0.1, 0.66]]) { cev(lito, 'spredaj', null, [0.944, 1.061, z0], [0.944, 1.061, z1], 0.007, 6); trak(guma, 'spredaj', null, [0.937, 1.056, z0 + 0.04], [0.937, 1.056, z1], 0.012);
      B.valj(lito, 'spredaj', null, 0.97, 1.02, z0, 0.02, 0.04, 'y', 8); }
    B.valj(alu, 'spredaj', null, 0.99, 1.0, 0.05, 0.008, 0.02, 'y', 6);
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno';
      for (const y of [0.9, 1.2]) cev(mreza, c, null, [-0.5, y, s * 0.74], [-0.5, y, s * 1.04], 0.014, 4); }   // jermena rezervnih koles
    trak(rdece, 'spredaj', null, [2.32, 0.56, -0.1], [2.32, 0.64, 0.1], 0.04);
    return B.konec();
  };
})();
