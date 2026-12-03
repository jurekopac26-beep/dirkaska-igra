/* Garaža: podrobni model avta medved (MEDVED 4x4; pogodba: docs/garaza-detajl.md).
   Škatlast terenec na lestvičastem okvirju: spredaj in zadaj toga prema na vijačnih vzmeteh (vzdolžni roki, prečna Panhardova palica),
   diferenciala na sredini prem, kardanski gredi do razdelilnika, vrtljiva zaklepa pest na sprednjih kolesih; spredaj vzdolžno V8 s
   hladilnikom za rešetko; kabina s tritočkovnimi pasovi, dvema ročicama (menjalnik, razdelilnik) in stikali na sredinski konzoli;
   glušnik pod podom. Mere in lege iz js/cars/medved.js (ctx.car: a 1,5, b 1,35, rw 0,38, kolesa na ±0,845).
   Brez logotipov in napisov; nič črnega (gume in notranjost temno sive). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.medved = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 22 : 10;
    const xf = ph.a, xr = -ph.b, rw = ph.rw, zk = 0.845;
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), alu = B.mat('alu', 0xc3c8cf, { sijaj: 90 }),
      guma = B.mat('guma', 0x3b3e43), plast = B.mat('plast', 0x45494f, { sijaj: 12 }), tkanina = B.mat('tkanina', 0x5a5650), reza = B.mat('reza', 0x4a4e55),
      krom = B.mat('krom', 0xd9dde2, { sijaj: 120 }), okvir = B.mat('okvir', 0x565b62, { sijaj: 30 }), celjust = B.mat('celjust', 0x8d939b, { sijaj: 40 }),
      vzmet = B.mat('vzmet', 0x3f6fa8, { sijaj: 50 }), baker = B.mat('baker', 0x9c6a42, { sijaj: 30 }), pas = B.mat('pas', 0x55595f),
      rdece = B.mat('rdece', 0xb5332b, { sijaj: 50 }), ogl = B.mat('ogl', 0xbfd0dc, { sijaj: 160 }),
      leca = B.mat('leca', 0xe8eef4, { sijaj: 140, prosojno: 0.35 }), lecaR = B.mat('lecaR', 0xd0392f, { sijaj: 120, prosojno: 0.55, sveti: 0x300404 }),
      lecaO = B.mat('lecaO', 0xe8922a, { sijaj: 120, prosojno: 0.55 }), odsevnik = B.mat('odsevnik', 0xe4e8ec, { sijaj: 150 }),
      oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }), zeleno = B.mat('zeleno', 0x4fae6a, { sveti: 0x0c2a12 });
    const V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4();
    const usmeri = (g, a, b) => { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); g.applyMatrix4(M4.makeRotationFromQuaternion(Q.setFromUnitVectors(Y, V.normalize())));
      g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
    const dol = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const cev = (m, c, d, a, b, r, n) => B.kos(m, c, d, usmeri(new THREE.CylinderGeometry(r, r, dol(a, b), n || 8), a, b));
    const trak = (m, c, d, a, b, s) => B.kos(m, c, d, usmeri(new THREE.BoxGeometry(0.006, dol(a, b), s), a, b));
    const vijacna = (c, x, z, y0, y1, r, n) => { for (let i = 0; i < n; i++) B.obroc(vzmet, c, null, x, y0 + (y1 - y0) * (i + 0.5) / n, z, r, 0.012, 'y', 14); };

    /* kolesa: zračeni disk, čeljust, pesto s šestimi maticami; spredaj vrtljivo zaklepno pesto (kolo-N) */
    for (let k = 0; k < 4; k++) { const spredaj = k < 2, s = k % 2 ? 1 : -1, x = spredaj ? xf : xr, d = 'kolo-' + k, z = s * (zk - 0.07), R = spredaj ? 0.155 : 0.145;
      B.valj(jeklo, null, d, x, rw, z - s * 0.014, R, 0.009, 'z', seg); B.valj(jeklo, null, d, x, rw, z + s * 0.014, R, 0.009, 'z', seg);
      if (fino) for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2; B.kvader(lito, null, d, x + Math.cos(t) * (R - 0.035), rw + Math.sin(t) * (R - 0.035), z, 0.055, 0.006, 0.02, [0, 0, t]); }
      else B.valj(lito, null, d, x, rw, z, R - 0.01, 0.02, 'z', seg);
      B.valj(lito, null, d, x, rw, z + s * 0.035, 0.08, 0.045, 'z', seg);
      const cx = spredaj ? x - 0.13 : x + 0.13;
      B.kvader(celjust, null, d, cx, rw + 0.06, z, 0.07, 0.16, 0.07, [0, 0, spredaj ? -0.45 : 0.45]);
      B.valj(celjust, null, d, cx, rw + 0.06, z - s * 0.04, 0.03, 0.015, 'z', 10);
      for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; B.valj(krom, null, d, x + Math.cos(t) * 0.075, rw + Math.sin(t) * 0.075, s * (zk + 0.075), 0.011, 0.022, 'z', 6); }
      if (spredaj) { B.valj(alu, null, d, x, rw, s * (zk + 0.09), 0.05, 0.04, 'z', 16); B.obroc(alu, null, d, x, rw, s * (zk + 0.11), 0.042, 0.008, 'z', 14);   // zaklepno pesto
        B.kvader(lito, null, d, x, rw, s * (zk + 0.114), 0.05, 0.012, 0.008); }
      else B.valj(alu, null, d, x, rw, s * (zk + 0.09), 0.045, 0.03, 'z', 14);
    }

    /* podvozje: lestvičasti okvir, togi premi s krogelnima ohišjema diferenciala, vzdolžne roke, Panhardovi palici, vzmeti in blažilniki,
       kardanski gredi z zglobi, razdelilnik, ščitnik pod motorjem, glušnik in cev do zadnjega kota */
    for (const s of [-1, 1]) {
      cev(okvir, 'spredaj', null, [2.18, 0.42, s * 0.48], [0.4, 0.42, s * 0.5], 0.05, 4); cev(okvir, 'zadaj', null, [0.4, 0.42, s * 0.5], [-2.12, 0.44, s * 0.5], 0.05, 4);
      for (const [x, c] of [[xf, 'spredaj'], [xr, 'zadaj']]) { const sc = s < 0 ? 'levo' : 'desno';
        vijacna(c, x + (x > 0 ? -0.05 : 0.05), s * 0.5, 0.42, 0.66, 0.075, 7);   // vijačna vzmet na premi
        cev(lito, sc, null, [x + (x > 0 ? 0.09 : -0.09), 0.36, s * 0.62], [x + (x > 0 ? 0.05 : -0.05), 0.7, s * 0.6], 0.026, 10);   // blažilnik ob kolesu
        cev(jeklo, sc, null, [x + (x > 0 ? 0.09 : -0.09), 0.52, s * 0.62], [x + (x > 0 ? 0.08 : -0.08), 0.62, s * 0.61], 0.034, 10);
        cev(okvir, c, null, [x, 0.34, s * 0.42], [x > 0 ? x - 0.8 : x + 0.75, 0.42, s * 0.5], 0.03, 8);   // vzdolžna roka
        B.valj(guma, c, null, x > 0 ? x - 0.8 : x + 0.75, 0.42, s * 0.5, 0.04, 0.06, 'z', 10);
      }
    }
    for (const [x, c, dz] of [[xf, 'spredaj', 0.18], [xr, 'zadaj', 0.0]]) {
      cev(lito, c, null, [x, rw, -(zk - 0.12)], [x, rw, zk - 0.12], 0.045, 12);   // ohišje preme
      B.kos(lito, c, null, new THREE.SphereGeometry(0.15, 14, 10), [x, rw, dz]); B.valj(lito, c, null, x + (x > 0 ? -0.15 : 0.15), rw, dz, 0.06, 0.1, 'x', 10);   // diferencial, vrat gredi
      if (fino) for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; B.valj(alu, c, null, x + (x > 0 ? 0.1 : -0.1), rw + Math.sin(t) * 0.12, dz + Math.cos(t) * 0.12, 0.01, 0.02, 'x', 6); }   // vijaki pokrova
      cev(jeklo, c, null, [x + (x > 0 ? 0.04 : -0.04), 0.4, -0.62], [x + (x > 0 ? 0.04 : -0.04), 0.52, 0.5], 0.02, 8);   // Panhardova palica
    }
    B.kvader(lito, 'spredaj', null, 0.55, 0.48, 0.0, 0.42, 0.22, 0.26); B.kvader(lito, 'spredaj', null, 0.2, 0.46, 0.08, 0.3, 0.18, 0.22);   // menjalnik, razdelilnik
    cev(jeklo, 'spredaj', null, [0.08, 0.44, 0.12], [xf - 0.16, 0.39, 0.18], 0.03, 10); cev(jeklo, 'zadaj', null, [0.06, 0.44, 0.06], [xr + 0.16, 0.39, 0.0], 0.035, 10);   // kardana
    for (const p of [[0.06, 0.44, 0.12], [xf - 0.16, 0.39, 0.18], [0.06, 0.44, 0.06], [xr + 0.16, 0.39, 0]]) B.valj(krom, p[0] > 0.5 ? 'spredaj' : (p[0] < 0 ? 'zadaj' : 'spredaj'), null, p[0], p[1], p[2], 0.045, 0.03, 'x', 10);
    B.kvader(alu, 'spredaj', null, 1.78, 0.3, 0, 0.9, 0.012, 0.7);   // ščitnik pod motorjem
    if (fino) for (let i = 0; i < 6; i++) B.valj(alu, 'spredaj', null, 1.4 + i * 0.15, 0.292, -0.2 + (i % 2) * 0.4, 0.035, 0.006, 'y', 10);   // luknje za ojačitev (izvihi)
    for (const s of [-1, 1]) { cev(baker, 'spredaj', null, [1.6, 0.66, s * 0.3], [1.36, 0.36, s * 0.36], 0.03, 8); cev(baker, 'spredaj', null, [1.36, 0.36, s * 0.36], [0.9, 0.34, s * 0.3], 0.028, 8); }   // kolektorja
    cev(lito, 'levo', null, [0.9, 0.34, -0.3], [-1.3, 0.34, -0.3], 0.03, 8); B.valj(lito, 'zadaj', null, -1.62, 0.34, -0.3, 0.1, 0.5, 'x', 14);   // izpuh, glušnik
    cev(lito, 'zadaj', null, [-1.87, 0.34, -0.3], [-2.13, 0.27, -0.5], 0.026, 8);

    /* motorni prostor (pod pokrovom; viden, ko pokrova ni): hladilnik za rešetko, ventilator z obodom, V8 z dvema pokrovoma ventilov in
       okroglim zračnim filtrom, alternator z jermenom, akumulator, posoda zavorne tekočine na servu, posoda za pranje stekel, kabli */
    B.kvader(alu, 'spredaj', null, 2.14, 0.84, 0, 0.06, 0.48, 1.18);   // hladilnik (tik za rešetko: viden med lamelami)
    if (fino) for (let i = 0; i < 18; i++) B.kvader(reza, 'spredaj', null, 2.172, 0.84, -0.56 + i * 0.066, 0.004, 0.46, 0.006);
    B.obroc(plast, 'spredaj', null, 2.08, 0.84, 0, 0.22, 0.02, 'x', 20); for (let i = 0; i < 7; i++) B.kvader(plast, 'spredaj', null, 2.06, 0.84, 0, 0.012, 0.2, 0.06, [i / 7 * Math.PI, 0, 0]);   // ventilator
    for (const s of [-1, 1]) { B.kvader(alu, 'spredaj', null, 1.68, 0.9, s * 0.2, 0.62, 0.06, 0.12, [s * 0.35, 0, 0]);   // pokrova ventilov
      if (fino) for (let i = 0; i < 4; i++) B.valj(krom, 'spredaj', null, 1.44 + i * 0.16, 0.935, s * 0.2, 0.009, 0.014, 'y', 6);
      for (let i = 0; i < 4; i++) cev(rdece, 'spredaj', null, [1.45 + i * 0.15, 0.86, s * 0.3], [1.95, 1.0, s * 0.05], 0.006, 5); }   // kabli svečk do razdelilnika
    B.valj(alu, 'spredaj', null, 1.7, 1.02, 0, 0.17, 0.07, 'y', 24); B.valj(krom, 'spredaj', null, 1.7, 1.06, 0, 0.02, 0.02, 'y', 8);   // zračni filter z matico
    B.valj(lito, 'spredaj', null, 1.95, 0.97, 0.05, 0.035, 0.08, 'y', 10);   // razdelilnik
    B.valj(alu, 'spredaj', null, 2.02, 0.72, 0.28, 0.06, 0.08, 'x', 14); B.obroc(guma, 'spredaj', null, 2.07, 0.62, 0.08, 0.16, 0.008, 'x', 20);   // alternator, jermen
    B.kvader(plast, 'spredaj', null, 1.3, 0.88, 0.6, 0.26, 0.2, 0.17); B.kvader(rdece, 'spredaj', null, 1.3, 0.99, 0.66, 0.04, 0.02, 0.04); B.kvader(plast, 'spredaj', null, 1.3, 0.99, 0.54, 0.04, 0.02, 0.04);   // akumulator s sponkama
    B.valj(lito, 'spredaj', null, 1.18, 0.95, -0.5, 0.13, 0.08, 'x', 18); B.kvader(leca, 'spredaj', null, 1.28, 1.02, -0.5, 0.07, 0.06, 0.1);   // servo, posoda zavorne tekočine
    B.kvader(B.mat('posoda', 0xd8dcd0, { prosojno: 0.75 }), 'spredaj', null, 2.0, 0.95, -0.66, 0.16, 0.16, 0.12);   // posoda za pranje stekel
    cev(plast, 'spredaj', null, [2.06, 1.0, 0.2], [1.82, 0.98, 0.1], 0.03, 10); cev(plast, 'spredaj', null, [2.06, 0.7, -0.2], [1.9, 0.6, -0.2], 0.03, 10);   // cevi hladilnika

    /* notranjost: armatura z merilniki, sredinski del s stikali, prestavna ročica in ročica razdelilnika, ročna zavora, pedala, tritočkovni
       pasovi s sponkami, notranje ogledalo, obloge vrat z ročaji (del vrat), ročaji nad vrati */
    for (const [z, r] of [[-0.5, 0.06], [-0.34, 0.06], [-0.2, 0.035]]) { B.obroc(krom, null, null, 0.698, 1.06, z, r, 0.006, 'x', 18); B.valj(alu, null, null, 0.699, 1.06, z, r - 0.004, 0.004, 'x', 18);
      B.kvader(oranzno, null, null, 0.695, 1.06 + r * 0.3, z, 0.002, r * 0.75, 0.005, [0.7, 0, 0]); }
    B.kvader(plast, null, null, 0.72, 1.06, -0.4, 0.06, 0.2, 0.46); B.kvader(reza, null, null, 0.68, 1.17, -0.4, 0.1, 0.03, 0.48);   // ohišje merilnikov, senčnik
    for (let i = 0; i < 6; i++) { B.kvader(reza, null, null, 0.695, 0.98, -0.05 + i * 0.05, 0.01, 0.04, 0.03); B.kvader(i % 3 ? zeleno : oranzno, null, null, 0.69, 0.995, -0.05 + i * 0.05, 0.003, 0.008, 0.012); }   // stikala
    B.kvader(reza, null, null, 0.7, 0.9, 0.0, 0.02, 0.1, 0.2); for (const z of [-0.06, 0.06]) B.valj(alu, null, null, 0.688, 0.9, z, 0.02, 0.012, 'x', 12);   // gumba gretja
    cev(krom, null, null, [0.42, 0.7, 0.02], [0.47, 0.98, 0.02], 0.009, 6); B.kos(plast, null, null, new THREE.SphereGeometry(0.028, 10, 8), [0.47, 0.99, 0.02]);   // menjalna ročica
    cev(krom, null, null, [0.32, 0.7, 0.1], [0.34, 0.9, 0.1], 0.008, 6); B.kos(rdece, null, null, new THREE.SphereGeometry(0.022, 10, 8), [0.34, 0.91, 0.1]);   // ročica razdelilnika
    cev(krom, null, null, [0.12, 0.7, 0.0], [0.24, 0.76, 0.0], 0.014, 6);   // ročna zavora
    for (const [z, h] of [[-0.52, 0.07], [-0.42, 0.07], [-0.32, 0.09]]) { cev(alu, null, null, [0.78, 0.9, z], [0.7, 0.66, z], 0.009, 5); B.kvader(alu, null, null, 0.69, 0.64, z, 0.02, h, 0.06, [0, 0, -0.5]); }
    for (const s of [-1, 1]) { const zs = s * 0.42, zo = s * 0.86;
      B.kvader(plast, null, null, 0.01, 1.58, zo, 0.05, 0.08, 0.04); trak(pas, null, null, [0.01, 1.56, zo], [0.12, 1.3, zs - s * 0.12], 0.05);   // pas: vodilo na B-stebričku, ramenski del
      trak(pas, null, null, [0.12, 1.3, zs - s * 0.12], [0.18, 1.0, zs + s * 0.18], 0.05); trak(pas, null, null, [0.18, 1.0, zs + s * 0.18], [0.18, 1.0, zs - s * 0.2], 0.05);   // čez prsi, čez boke
      B.kvader(krom, null, null, 0.18, 1.0, zs - s * 0.22, 0.04, 0.03, 0.05); B.kvader(rdece, null, null, 0.18, 0.98, zs - s * 0.27, 0.05, 0.08, 0.04);   // jeziček in zaponka
      const v = 'vrata-' + (s < 0 ? 'levo' : 'desno'), c = s < 0 ? 'levo' : 'desno';
      B.kvader(tkanina, c, v, 0.55, 0.92, s * 0.9, 0.85, 0.42, 0.02); B.kvader(plast, c, v, 0.55, 1.12, s * 0.885, 0.85, 0.04, 0.05);   // obloga vrat, naslon za roko
      B.kvader(krom, c, v, 0.78, 1.06, s * 0.885, 0.08, 0.025, 0.012); B.kvader(reza, c, v, 0.5, 0.78, s * 0.89, 0.4, 0.12, 0.012);   // ročaj, žep
      B.kvader(plast, null, null, 0.4, 1.72, s * 0.84, 0.24, 0.03, 0.03);   // ročaj nad vrati
    }
    B.kvader(plast, null, null, 0.84, 1.68, 0, 0.03, 0.05, 0.04); B.kvader(ogl, null, null, 0.82, 1.62, 0, 0.012, 0.07, 0.24);   // notranje ogledalo

    /* luči: na žarometih odsevnik in brušena leča, na zadnjih treh polja (rdeča, oranžna, prozorna za vzvratno), steklo ogledal */
    for (const s of [-1, 1]) { const st = s < 0 ? 'levo' : 'desno', dS = 'luc-spredaj-' + st, dZ = 'luc-zadaj-' + st, z = s * 0.69;
      B.kos(odsevnik, 'spredaj', dS, new THREE.SphereGeometry(0.1, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(Math.PI / 2).scale(0.45, 1, 1), [2.29, 0.88, z]);
      B.valj(leca, 'spredaj', dS, 2.292, 0.88, z, 0.102, 0.006, 'x', seg);
      if (fino) for (let i = -4; i <= 4; i++) B.kvader(leca, 'spredaj', dS, 2.296, 0.88 + i * 0.021, z, 0.004, 0.006, Math.sqrt(Math.max(0.0001, 0.0098 - (i * 0.021) ** 2)) * 2);
      B.kvader(lecaR, 'zadaj', dZ, -2.176, 1.02, s * 0.8, 0.008, 0.15, 0.11); B.kvader(lecaO, 'zadaj', dZ, -2.176, 0.89, s * 0.8, 0.008, 0.08, 0.11);
      B.kvader(leca, 'zadaj', dZ, -2.176, 0.8, s * 0.8, 0.008, 0.08, 0.11);
      if (fino) for (let i = 0; i < 4; i++) B.kvader(lecaR, 'zadaj', dZ, -2.181, 0.96 + i * 0.03, s * 0.8, 0.004, 0.006, 0.1);
      B.kvader(ogl, s < 0 ? 'levo' : 'desno', 'ogledalo-' + st, 0.9, 1.33, s * 1.0, 0.006, 0.15, 0.1);   // steklo ogledala (gleda nazaj)
    }

    /* zunaj: tesnila okoli vrat, tečaji, tesnilo vetrobranskega stekla, pesti brisalcev, ključavnica rezervoarja, vlečna kljuka zadaj */
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno', z = s * 0.927;
      for (const x of [1.05, 0.01, -0.86]) cev(guma, c, null, [x, 0.52, z], [x, 1.18, z], 0.01, 6);
      cev(guma, c, null, [-0.86, 0.52, z], [1.05, 0.52, z], 0.01, 6);
      for (const y of [0.68, 1.06]) for (const x of [1.04, 0.0]) B.valj(alu, c, null, x + 0.02, y, s * 0.94, 0.015, 0.08, 'y', 10);   // tečaji vrat
    }
    for (const [a, b] of [[[0.8, 1.795, -0.8], [0.8, 1.795, 0.8]], [[1.06, 1.19, -0.84], [1.06, 1.19, 0.84]], [[0.8, 1.795, -0.83], [1.06, 1.19, -0.88]], [[0.8, 1.795, 0.83], [1.06, 1.19, 0.88]]])
      cev(guma, 'streha', null, a, b, 0.011, 6);
    for (const z of [-0.42, 0.28]) B.valj(lito, 'spredaj', null, 1.09, 1.215, z - 0.3, 0.018, 0.03, 'y', 8);   // pesti brisalcev
    B.kvader(okvir, 'zadaj', null, -2.3, 0.34, 0, 0.18, 0.08, 0.12); B.kos(krom, 'zadaj', null, new THREE.SphereGeometry(0.03, 12, 8), [-2.38, 0.42, 0]); cev(krom, 'zadaj', null, [-2.38, 0.36, 0], [-2.38, 0.4, 0], 0.014, 8);   // vlečna kljuka
    return B.konec();
  };
})();
