/* Garaža: podrobni model avta tur (TUR 6x6; pogodba: docs/garaza-detajl.md).
   Terenski pick-up z dvojno kabino na šestih kolesih in lestvičastem okvirju: spredaj toga prema na vijačnih vzmeteh (vzdolžni roki,
   Panhardova palica, volanski drog in blažilnik volana), zadaj tandem dveh togih prem na listnatih vzmeteh z uhlji, trije diferenciali,
   kardan spredaj, do srednje preme in skozi njo do zadnje; vitel na sprednjem odbijaču z vrvjo in kavljem, glava dihalke na stebričku,
   prečke strešnega nosilca, jermena rezervnega kolesa na kesonu; spredaj vzdolžni V8 s hladilnikom; kabina z volanom, merilniki,
   ročicama (menjalnik, razdelilnik) in tritočkovnimi pasovi. Lege iz js/cars/tur.js (ctx.car: a 2,0, b 2,3, rw 0,47, srednja prema
   na -0,95, kolesa na ±0,91). Brez logotipov in napisov; nič črnega (gume in notranjost temno sive). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.tur = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 22 : 10;
    const xf = ph.a, xr = -ph.b, xm = -0.95, rw = ph.rw, zk = 0.91;
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), alu = B.mat('alu', 0xc3c8cf, { sijaj: 90 }),
      guma = B.mat('guma', 0x3b3e43), plast = B.mat('plast', 0x45494f, { sijaj: 12 }), tkanina = B.mat('tkanina', 0x5c5a55), reza = B.mat('reza', 0x4a4e55),
      krom = B.mat('krom', 0xd9dde2, { sijaj: 120 }), okvir = B.mat('okvir', 0x565b62, { sijaj: 30 }), celjust = B.mat('celjust', 0xb23a2e, { sijaj: 50 }),
      vzmet = B.mat('vzmet', 0xc9a227, { sijaj: 50 }), baker = B.mat('baker', 0x9c6a42, { sijaj: 30 }), pas = B.mat('pas', 0x55595f),
      vrv = B.mat('vrv', 0x8c9096, { sijaj: 40 }), rdece = B.mat('rdece', 0xb5332b, { sijaj: 50 }), ogl = B.mat('ogl', 0xbfd0dc, { sijaj: 160 }),
      leca = B.mat('leca', 0xe8eef4, { sijaj: 140, prosojno: 0.35 }), lecaR = B.mat('lecaR', 0xd0392f, { sijaj: 120, prosojno: 0.55, sveti: 0x300404 }),
      lecaO = B.mat('lecaO', 0xe8922a, { sijaj: 120, prosojno: 0.55 }), odsevnik = B.mat('odsevnik', 0xe4e8ec, { sijaj: 150 }),
      oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }), zeleno = B.mat('zeleno', 0x4fae6a, { sveti: 0x0c2a12 });
    const V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4();
    const usmeri = (g, a, b) => { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); g.applyMatrix4(M4.makeRotationFromQuaternion(Q.setFromUnitVectors(Y, V.normalize())));
      g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
    const dol = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const cev = (m, c, d, a, b, r, n) => B.kos(m, c, d, usmeri(new THREE.CylinderGeometry(r, r, dol(a, b), n || 8), a, b));
    const trak = (m, c, d, a, b, s) => B.kos(m, c, d, usmeri(new THREE.BoxGeometry(0.006, dol(a, b), s), a, b));
    const krogla = (m, c, d, p, r) => B.kos(m, c, d, new THREE.SphereGeometry(r, 12, 8), p);
    const vijacna = (c, x, z, y0, y1, r, n) => { for (let i = 0; i < n; i++) B.obroc(vzmet, c, null, x, y0 + (y1 - y0) * (i + 0.5) / n, z, r, 0.013, 'y', 14); };

    /* kolesa: zračeni disk, čeljust, pesto z osmimi maticami in kapo; sprednja in zadnja (del 'kolo-N'), srednja ob boku (cona strani) */
    const kolo = (x, s, c, d, R) => { const z = s * (zk - 0.1);
      B.valj(jeklo, c, d, x, rw, z - s * 0.015, R, 0.01, 'z', seg); B.valj(jeklo, c, d, x, rw, z + s * 0.015, R, 0.01, 'z', seg);
      if (fino) for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2; B.kvader(lito, c, d, x + Math.cos(t) * (R - 0.035), rw + Math.sin(t) * (R - 0.035), z, 0.055, 0.006, 0.02, [0, 0, t]); }
      else B.valj(lito, c, d, x, rw, z, R - 0.01, 0.02, 'z', seg);
      B.valj(lito, c, d, x, rw, z + s * 0.035, 0.085, 0.045, 'z', seg);
      const cx = x - 0.14;
      B.kvader(celjust, c, d, cx, rw + 0.06, z, 0.07, 0.17, 0.075, [0, 0, -0.45]);
      for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2; B.valj(krom, c, d, x + Math.cos(t) * 0.085, rw + Math.sin(t) * 0.085, s * (zk + 0.1), 0.011, 0.022, 'z', 6); }
      B.valj(alu, c, d, x, rw, s * (zk + 0.11), 0.05, 0.03, 'z', 14); };
    for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1; kolo(k < 2 ? xf : xr, s, null, 'kolo-' + k, k < 2 ? 0.16 : 0.15); }
    for (const s of [-1, 1]) kolo(xm, s, s < 0 ? 'levo' : 'desno', null, 0.15);

    /* podvozje: lestvičasti okvir s prečkami, tri toge preme s krogelnimi ohišji diferenciala; spredaj vijačni vzmeti, vzdolžni roki in
       Panhardova palica, zadaj listnate vzmeti (pet listov, uhlja, sponki), blažilniki ob vseh kolesih, kardani z zglobi, razdelilnik */
    for (const s of [-1, 1]) { const sc = s < 0 ? 'levo' : 'desno';
      cev(okvir, 'spredaj', null, [2.85, 0.56, s * 0.5], [0.4, 0.56, s * 0.5], 0.055, 4); cev(okvir, 'zadaj', null, [0.4, 0.56, s * 0.5], [-0.3, 0.66, s * 0.5], 0.055, 4);
      cev(okvir, 'zadaj', null, [-0.3, 0.66, s * 0.5], [-2.95, 0.66, s * 0.5], 0.055, 4);
      vijacna('spredaj', xf - 0.05, s * 0.5, 0.54, 0.8, 0.08, 7); B.valj(okvir, 'spredaj', null, xf - 0.05, 0.84, s * 0.5, 0.1, 0.08, 'y', 14);   // vzmet in čaša
      cev(lito, sc, null, [xf + 0.1, 0.4, s * 0.66], [xf + 0.06, 0.86, s * 0.6], 0.028, 10); cev(jeklo, sc, null, [xf + 0.1, 0.58, s * 0.66], [xf + 0.08, 0.74, s * 0.63], 0.036, 10);
      cev(okvir, 'spredaj', null, [xf, 0.4, s * 0.42], [xf - 0.9, 0.5, s * 0.5], 0.032, 8); B.valj(guma, 'spredaj', null, xf - 0.9, 0.5, s * 0.5, 0.045, 0.07, 'z', 10);
      for (const x of [xm, xr]) { const c = x === xm ? sc : 'zadaj';   // listnata vzmet nad premo, uhlja na okvir
        for (let i = 0; i < 5; i++) B.kvader(jeklo, c, null, x, 0.6 - i * 0.014, s * 0.5, 1.2 - i * 0.2, 0.012, 0.07);
        cev(jeklo, c, null, [x + 0.6, 0.6, s * 0.5], [x + 0.6, 0.62, s * 0.5], 0.03, 8); cev(okvir, c, null, [x - 0.6, 0.6, s * 0.5], [x - 0.64, 0.66, s * 0.5], 0.015, 6);
        for (const dx of [-0.07, 0.07]) cev(krom, c, null, [x + dx, 0.47, s * 0.47], [x + dx, 0.62, s * 0.47], 0.008, 5);   // sponki
        cev(lito, c, null, [x + 0.15, 0.42, s * 0.66], [x + 0.22, 0.84, s * 0.6], 0.026, 10); cev(jeklo, c, null, [x + 0.17, 0.58, s * 0.645], [x + 0.2, 0.74, s * 0.62], 0.034, 10); }
    }
    for (const x of [2.6, 1.3, -0.3, -1.6, -2.85]) cev(okvir, x > 0 ? 'spredaj' : 'zadaj', null, [x, x > 0 ? 0.56 : 0.66, -0.5], [x, x > 0 ? 0.56 : 0.66, 0.5], 0.04, 6);   // prečke
    for (const [x, c, dz] of [[xf, 'spredaj', 0.15], [xm, 'zadaj', 0.0], [xr, 'zadaj', 0.0]]) {
      cev(lito, c, null, [x, rw, -(zk - 0.14)], [x, rw, zk - 0.14], 0.05, 12);
      B.kos(lito, c, null, new THREE.SphereGeometry(0.16, 14, 10), [x, rw, dz]); B.valj(lito, c, null, x + (x > 0 ? -0.16 : 0.16), rw, dz, 0.065, 0.1, 'x', 10);
      if (fino) for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; B.valj(alu, c, null, x + (x > 0 ? 0.11 : -0.11), rw + Math.sin(t) * 0.12, dz + Math.cos(t) * 0.12, 0.01, 0.02, 'x', 6); }
    }
    B.valj(lito, 'zadaj', null, xm - 0.16, rw, 0, 0.065, 0.1, 'x', 10);   // srednja prema: izhod skozi pogon
    cev(jeklo, 'spredaj', null, [xf + 0.04, 0.38, -0.66], [xf + 0.04, 0.58, 0.5], 0.022, 8);   // Panhardova palica
    cev(jeklo, 'spredaj', null, [xf + 0.16, 0.4, -0.72], [xf + 0.16, 0.4, 0.72], 0.02, 8); cev(lito, 'spredaj', null, [xf + 0.18, 0.44, -0.5], [xf + 0.18, 0.44, 0.3], 0.024, 8);   // volanski drog, blažilnik volana
    B.kvader(lito, 'spredaj', null, 2.45, 0.62, -0.42, 0.18, 0.16, 0.14); cev(jeklo, 'spredaj', null, [2.45, 0.54, -0.42], [xf + 0.1, 0.48, -0.74], 0.02, 8);   // volanski mehanizem, drog
    B.kvader(lito, 'spredaj', null, 1.0, 0.62, 0, 0.6, 0.26, 0.3); B.kvader(lito, 'spredaj', null, 0.5, 0.58, 0.1, 0.34, 0.22, 0.26);   // menjalnik, razdelilnik
    for (const [a, b, c] of [[[0.6, 0.55, 0.14], [xf - 0.17, 0.47, 0.15], 'spredaj'], [[0.32, 0.56, 0.08], [xm + 0.17, 0.48, 0], 'zadaj'], [[xm - 0.17, 0.48, 0], [xr + 0.17, 0.48, 0], 'zadaj']]) {
      cev(jeklo, c, null, a, b, 0.038, 10); B.valj(krom, c, null, a[0], a[1], a[2], 0.05, 0.035, 'x', 10); B.valj(krom, c, null, b[0], b[1], b[2], 0.05, 0.035, 'x', 10); }
    B.kvader(alu, 'spredaj', null, 2.45, 0.42, 0, 0.9, 0.012, 0.8);   // ščitnik
    for (const s of [-1, 1]) { cev(baker, 'spredaj', null, [2.0, 0.78, s * 0.36], [1.75, 0.46, s * 0.4], 0.032, 8); cev(baker, 'spredaj', null, [1.75, 0.46, s * 0.4], [1.3, 0.45, s * 0.3], 0.03, 8); }   // kolektorja
    cev(lito, 'levo', null, [1.3, 0.45, -0.3], [-0.1, 0.46, -0.3], 0.035, 8); B.valj(lito, 'zadaj', null, -0.45, 0.48, -0.3, 0.12, 0.6, 'x', 14);   // izpuh, glušnik
    cev(lito, 'zadaj', null, [-0.75, 0.48, -0.3], [-0.75, 0.5, -0.78], 0.032, 8); cev(lito, 'levo', null, [-0.75, 0.5, -0.78], [-0.55, 0.42, -0.8], 0.032, 8);   // izstop pred srednjim kolesom

    /* motorni prostor: hladilnik za rešetko, ventilator, V8 s pokrovoma ventilov in zračnim filtrom, cev od dihalke, akumulator,
       servo s posodo, posoda za pranje stekel, alternator z jermenom, kabli svečk */
    B.kvader(alu, 'spredaj', null, 2.86, 1.06, 0, 0.06, 0.44, 1.12);
    if (fino) for (let i = 0; i < 18; i++) B.kvader(reza, 'spredaj', null, 2.892, 1.06, -0.53 + i * 0.0625, 0.004, 0.42, 0.006);
    B.obroc(plast, 'spredaj', null, 2.78, 1.04, 0, 0.21, 0.02, 'x', 20); for (let i = 0; i < 7; i++) B.kvader(plast, 'spredaj', null, 2.76, 1.04, 0, 0.012, 0.19, 0.06, [i / 7 * Math.PI, 0, 0]);
    for (const s of [-1, 1]) { B.kvader(alu, 'spredaj', null, 2.2, 1.3, s * 0.22, 0.66, 0.06, 0.13, [s * 0.35, 0, 0]);
      if (fino) for (let i = 0; i < 4; i++) B.valj(krom, 'spredaj', null, 1.95 + i * 0.17, 1.337, s * 0.22, 0.009, 0.014, 'y', 6);
      for (let i = 0; i < 4; i++) cev(rdece, 'spredaj', null, [1.95 + i * 0.16, 1.24, s * 0.33], [2.55, 1.34, s * 0.06], 0.006, 5); }
    B.valj(alu, 'spredaj', null, 2.15, 1.39, 0, 0.17, 0.06, 'y', 24); B.valj(krom, 'spredaj', null, 2.15, 1.425, 0, 0.02, 0.015, 'y', 8);
    cev(plast, 'spredaj', null, [1.62, 1.3, 0.98], [1.9, 1.36, 0.6], 0.05, 12); cev(plast, 'spredaj', null, [1.9, 1.36, 0.6], [2.05, 1.39, 0.16], 0.05, 12);   // cev od dihalke
    B.kvader(plast, 'spredaj', null, 1.8, 1.2, -0.72, 0.28, 0.2, 0.18); B.kvader(rdece, 'spredaj', null, 1.84, 1.31, -0.66, 0.04, 0.02, 0.04); B.kvader(plast, 'spredaj', null, 1.76, 1.31, -0.66, 0.04, 0.02, 0.04);
    B.valj(lito, 'spredaj', null, 1.66, 1.26, -0.42, 0.13, 0.08, 'x', 18); B.kvader(leca, 'spredaj', null, 1.76, 1.33, -0.42, 0.07, 0.06, 0.1);
    B.kvader(B.mat('posoda', 0xd8dcd0, { prosojno: 0.75 }), 'spredaj', null, 2.62, 1.22, 0.76, 0.18, 0.18, 0.12);
    B.valj(alu, 'spredaj', null, 2.68, 0.98, 0.3, 0.065, 0.09, 'x', 14); B.obroc(guma, 'spredaj', null, 2.72, 0.9, 0.08, 0.17, 0.008, 'x', 20);

    /* sprednji odbijač: vitel z bobnom, navito vrvjo, vodilom in kavljem (del odbijača) */
    B.valj(jeklo, 'spredaj', 'odbijac-spredaj', 2.98, 0.66, 0, 0.065, 0.36, 'z', 16);
    if (fino) for (let i = 0; i < 9; i++) B.obroc(vrv, 'spredaj', 'odbijac-spredaj', 2.98, 0.66, -0.16 + i * 0.04, 0.07, 0.008, 'z', 14);
    B.kvader(alu, 'spredaj', 'odbijac-spredaj', 3.04, 0.66, 0, 0.03, 0.08, 0.2); cev(vrv, 'spredaj', 'odbijac-spredaj', [2.98, 0.72, 0], [3.06, 0.67, 0], 0.008, 5);
    B.obroc(rdece, 'spredaj', 'odbijac-spredaj', 3.08, 0.62, 0, 0.03, 0.009, 'z', 10);
    for (const s of [-1, 1]) B.obroc(rdece, 'spredaj', 'odbijac-spredaj', 3.03, 0.58, s * 0.7, 0.035, 0.012, 'x', 10);   // vlečna obroča

    /* kabina: volan s tremi kraki, merilniki z obročema, stikala, gumba gretja, menjalna ročica in ročica razdelilnika, ročna zavora,
       pedala, tritočkovni pasovi spredaj in zadaj, obloge vrat z ročaji (del vrat), notranje ogledalo */
    const volan = new THREE.TorusGeometry(0.19, 0.018, 8, 26).rotateY(Math.PI / 2).rotateZ(-0.45);
    B.kos(plast, null, null, volan, [1.04, 1.32, -0.45]); B.valj(plast, null, null, 1.05, 1.32, -0.45, 0.05, 0.06, 'x', 12);
    for (const t of [0, 2.2, 4.1]) cev(plast, null, null, [1.05, 1.32, -0.45], [1.04 - Math.sin(-0.45) * Math.sin(t) * 0.18 * 0, 1.32 + Math.cos(t) * 0.17 * Math.cos(0.45), -0.45 + Math.sin(t) * 0.17], 0.012, 5);
    cev(plast, null, null, [1.05, 1.32, -0.45], [1.25, 1.12, -0.45], 0.03, 8);
    for (const [z, r] of [[-0.56, 0.06], [-0.34, 0.06], [-0.1, 0.04]]) { B.obroc(krom, null, null, 1.146, 1.12, z, r, 0.006, 'x', 18); B.valj(alu, null, null, 1.147, 1.12, z, r - 0.004, 0.004, 'x', 18);
      B.kvader(oranzno, null, null, 1.143, 1.12 + r * 0.3, z, 0.002, r * 0.75, 0.005, [0.7, 0, 0]); }
    for (let i = 0; i < 6; i++) { B.kvader(reza, null, null, 1.146, 1.04, 0.02 + i * 0.05, 0.01, 0.04, 0.03); B.kvader(i % 3 ? zeleno : oranzno, null, null, 1.14, 1.055, 0.02 + i * 0.05, 0.003, 0.008, 0.012); }
    for (const z of [0.06, 0.2]) B.valj(alu, null, null, 1.142, 1.16, z, 0.022, 0.012, 'x', 12);
    cev(krom, null, null, [0.85, 0.92, 0.02], [0.9, 1.22, 0.02], 0.01, 6); B.kos(plast, null, null, new THREE.SphereGeometry(0.03, 10, 8), [0.9, 1.23, 0.02]);
    cev(krom, null, null, [0.74, 0.92, 0.1], [0.76, 1.12, 0.1], 0.008, 6); B.kos(rdece, null, null, new THREE.SphereGeometry(0.022, 10, 8), [0.76, 1.13, 0.1]);
    cev(krom, null, null, [0.48, 0.94, 0.0], [0.62, 1.0, 0.0], 0.015, 6);
    for (const [z, h] of [[-0.56, 0.07], [-0.46, 0.07], [-0.34, 0.09]]) { cev(alu, null, null, [1.32, 1.1, z], [1.26, 0.86, z], 0.009, 5); B.kvader(alu, null, null, 1.25, 0.84, z, 0.02, h, 0.06, [0, 0, -0.5]); }
    for (const s of [-1, 1]) { const st = s < 0 ? 'levo' : 'desno', v = 'vrata-' + st;
      for (const [xb, zs] of [[0.04, s * 0.45], [-0.7, s * 0.62]]) {   // spredaj in zadaj zunanja sedeža
        B.kvader(plast, null, null, xb, 1.76, s * 0.97, 0.05, 0.08, 0.04); trak(pas, null, null, [xb, 1.74, s * 0.97], [xb + 0.16, 1.48, zs + s * 0.12], 0.05);
        trak(pas, null, null, [xb + 0.16, 1.48, zs + s * 0.12], [xb + 0.24, 1.14, zs - s * 0.2], 0.05); trak(pas, null, null, [xb + 0.24, 1.14, zs - s * 0.2], [xb + 0.22, 1.12, zs + s * 0.24], 0.05);
        B.kvader(rdece, null, null, xb + 0.24, 1.1, zs - s * 0.25, 0.05, 0.08, 0.04); }
      B.kvader(tkanina, st, v, 0.78, 1.16, s * 0.99, 1.2, 0.44, 0.02); B.kvader(plast, st, v, 0.78, 1.38, s * 0.975, 1.2, 0.04, 0.05);
      B.kvader(krom, st, v, 1.18, 1.3, s * 0.975, 0.08, 0.025, 0.012); B.kvader(reza, st, v, 0.7, 1.0, s * 0.98, 0.5, 0.12, 0.012);
      B.kvader(plast, null, null, 0.6, 1.98, s * 0.88, 0.26, 0.03, 0.03);
    }
    B.kvader(plast, null, null, 0.9, 2.05, 0, 0.03, 0.05, 0.04); B.kvader(ogl, null, null, 0.88, 1.99, 0, 0.012, 0.07, 0.26);

    /* luči: okrogla žarometa z odsevnikom, brušeno lečo in obročem, celice svetlobne letve, zadnji luči s tremi polji, steklo ogledal */
    for (const s of [-1, 1]) { const st = s < 0 ? 'levo' : 'desno', dS = 'luc-spredaj-' + st, dZ = 'luc-zadaj-' + st, z = s * 0.74;
      B.kos(odsevnik, 'spredaj', dS, new THREE.SphereGeometry(0.11, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(Math.PI / 2).scale(0.3, 1, 1), [2.962, 1.12, z]);
      B.valj(leca, 'spredaj', dS, 2.964, 1.12, z, 0.113, 0.005, 'x', seg); B.obroc(krom, 'spredaj', dS, 2.964, 1.12, z, 0.115, 0.007, 'x', seg);
      if (fino) for (let i = -4; i <= 4; i++) { const yy = i * 0.024; B.kvader(leca, 'spredaj', dS, 2.968, 1.12 + yy, z, 0.003, 0.005, Math.sqrt(Math.max(0.0001, 0.0121 - yy * yy)) * 1.9); }
      B.kvader(lecaR, 'zadaj', dZ, -3.062, 1.18, s * 0.9, 0.008, 0.13, 0.11); B.kvader(lecaO, 'zadaj', dZ, -3.062, 1.05, s * 0.9, 0.008, 0.1, 0.11);
      B.kvader(leca, 'zadaj', dZ, -3.062, 0.97, s * 0.9, 0.008, 0.05, 0.11);
      if (fino) for (let i = 0; i < 4; i++) B.kvader(lecaR, 'zadaj', dZ, -3.067, 1.13 + i * 0.03, s * 0.9, 0.004, 0.006, 0.1);
      B.kvader(ogl, st, 'ogledalo-' + st, 1.226, 1.52, s * 1.14, 0.004, 0.2, 0.12);
    }
    if (fino) for (let i = 0; i < 12; i++) B.valj(leca, 'streha', null, 0.69, 2.17, -0.63 + i * 0.1145, 0.02, 0.006, 'x', 10);

    /* zunaj: tesnila vrat (spredaj in zadaj) z ročajema zadnjih vrat, tesnilo vetrobranskega stekla, brisalca, glava dihalke in objemki,
       prečke strešnega nosilca, jermeni rezervnega kolesa in kljuke na kesonu, vlečna kljuka zadaj */
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno', z = s * 1.058;
      for (const x of [1.45, 0.08, -0.66]) cev(guma, c, null, [x, 0.78, z], [x, 1.38, z], 0.008, 6);
      cev(guma, c, null, [-0.66, 0.78, z], [1.45, 0.78, z], 0.008, 6);
      B.kvader(krom, c, null, -0.45, 1.3, s * 1.062, 0.16, 0.035, 0.014);
      for (const x of [-2.6, -1.85, -1.1]) B.obroc(alu, 'zadaj', null, x, 1.36, s * 0.93, 0.03, 0.008, 'x', 8); }
    for (const [a, b] of [[[1.555, 1.525, -0.9], [1.555, 1.525, 0.9]], [[0.785, 2.125, -0.84], [0.785, 2.125, 0.84]], [[1.555, 1.525, -0.91], [0.785, 2.125, -0.85]], [[1.555, 1.525, 0.91], [0.785, 2.125, 0.85]]])
      cev(guma, 'streha', null, a, b, 0.012, 6);
    for (const [z0, z1] of [[-0.85, -0.1], [-0.05, 0.7]]) { cev(lito, 'spredaj', null, [1.509, 1.571, z0], [1.509, 1.571, z1], 0.008, 6); trak(guma, 'spredaj', null, [1.504, 1.565, z0 + 0.05], [1.504, 1.565, z1], 0.014);
      B.valj(lito, 'spredaj', null, 1.54, 1.545, z0, 0.022, 0.04, 'y', 8); }
    B.kvader(plast, 'streha', null, 0.88, 2.1, 1.06, 0.18, 0.12, 0.16); B.kvader(reza, 'streha', null, 0.975, 2.1, 1.06, 0.01, 0.08, 0.12);   // glava dihalke
    for (const t of [0.3, 0.7]) B.obroc(alu, 'desno', null, 1.5 - 0.6 * t, 1.32 + 0.73 * t, 1.08 - 0.02 * t, 0.075, 0.01, 'y', 12);
    for (const x of [-0.4, 0.0, 0.35]) cev(alu, 'streha', null, [x, 2.19, -0.8], [x, 2.19, 0.8], 0.018, 8);   // prečke nosilca
    for (const dz of [-0.12, 0.12]) trak(pas, 'zadaj', null, [-1.9, 1.21, -0.9 + dz * 0], [-1.9, 1.21, 0.9], 0.05);
    trak(pas, 'zadaj', null, [-2.6, 1.21, 0], [-1.2, 1.21, 0], 0.05); B.kvader(alu, 'zadaj', null, -1.9, 1.225, 0.45, 0.07, 0.03, 0.08);   // jermena, napenjalec
    B.kvader(okvir, 'zadaj', null, -3.1, 0.52, 0, 0.18, 0.1, 0.14); B.kos(krom, 'zadaj', null, new THREE.SphereGeometry(0.03, 12, 8), [-3.2, 0.6, 0]); cev(krom, 'zadaj', null, [-3.2, 0.54, 0], [-3.2, 0.58, 0], 0.014, 8);
    return B.konec();
  };
})();
