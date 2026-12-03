/* Garaža: podrobni model avta hrosc (SKAKAČ 1600; pogodba: docs/garaza-detajl.md).
   Puščavski hrošč: zadaj zračno hlajeni bokser štirivaljnik za zadnjo osjo, pogon zadaj, spredaj vzdolžne roke na prečnih torzijskih ceveh,
   zadaj poševne roke in polgredi s homokinetičnima zglobima; dolgohodne vzmetne noge z ločenimi posodami, okoli zračeni diski, obročki
   za pritrditev gume (beadlock) na platiščih, zunanja kletka, dva školjkasta sedeža s štiritočkovnimi pasovi, stikala na armaturi.
   Mere in lege iz js/cars/hrosc.js (ctx.car: a 1,33, b 1,07, rw 0,38, kolesa na ±0,74). Brez ogledal (serijsko jih nima: js/cars/hrosc.js).
   Brez logotipov in napisov; nič črnega (gume in notranjost temno sive). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.hrosc = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 22 : 10;
    const xf = ph.a, xr = -ph.b, rw = ph.rw, zk = 0.74;   // osi; sredina kolesa po širini (kolesa 0,26 široka)
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), alu = B.mat('alu', 0xc3c8cf, { sijaj: 90 }),
      guma = B.mat('guma', 0x3b3e43), plast = B.mat('plast', 0x45494f, { sijaj: 12 }), reza = B.mat('reza', 0x4a4e55), krom = B.mat('krom', 0xd9dde2, { sijaj: 120 }),
      celjust = B.mat('celjust', 0xc9a227, { sijaj: 50 }), vzmet = B.mat('vzmet', 0xd8c23a, { sijaj: 60 }), baker = B.mat('baker', 0x9c6a42, { sijaj: 30 }),
      pas = B.mat('pas', 0xc8502a), rdece = B.mat('rdece', 0xb5332b, { sijaj: 50 }), kapa = B.mat('kapa', 0x8a5a3a, { sijaj: 30 }),
      leca = B.mat('leca', 0xe8eef4, { sijaj: 140, prosojno: 0.35 }), lecaR = B.mat('lecaR', 0xd0392f, { sijaj: 120, prosojno: 0.5, sveti: 0x300404 }),
      odsevnik = B.mat('odsevnik', 0xe4e8ec, { sijaj: 150 }), oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 });
    const V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4();
    // cev med točkama a in b (zvarjene cevi, kabli, pasovi okrogli)
    const cev = (m, c, d, a, b, r, n) => { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = V.length(), g = new THREE.CylinderGeometry(r, r, L, n || 8);
      g.applyMatrix4(M4.makeRotationFromQuaternion(Q.setFromUnitVectors(Y, V.normalize()))); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return B.kos(m, c, d, g); };
    // ploščat trak med točkama (pasovi): širina š, debelina 0,006, ploskev obrnjena v smer n (os 'x' ali 'z')
    const trak = (m, c, d, a, b, s) => { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = V.length(), g = new THREE.BoxGeometry(0.006, L, s);
      g.applyMatrix4(M4.makeRotationFromQuaternion(Q.setFromUnitVectors(Y, V.normalize()))); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return B.kos(m, c, d, g); };

    /* kolesa: zračeni disk (dve plošči, rebra med njima), klobuk, čeljust z dvema batoma; na platišču obroček beadlock z vijaki (del 'kolo-N') */
    for (let k = 0; k < 4; k++) { const spredaj = k < 2, s = k % 2 ? 1 : -1, x = spredaj ? xf : xr, d = 'kolo-' + k, z = s * (zk - 0.05), R = spredaj ? 0.135 : 0.125;
      B.valj(jeklo, null, d, x, rw, z - s * 0.012, R, 0.008, 'z', seg); B.valj(jeklo, null, d, x, rw, z + s * 0.012, R, 0.008, 'z', seg);
      if (fino) for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; B.kvader(lito, null, d, x + Math.cos(t) * (R - 0.03), rw + Math.sin(t) * (R - 0.03), z, 0.05, 0.006, 0.016, [0, 0, t]); }
      else B.valj(lito, null, d, x, rw, z, R - 0.01, 0.016, 'z', seg);
      B.valj(lito, null, d, x, rw, z + s * 0.03, 0.07, 0.04, 'z', seg);   // klobuk diska in pesto
      const cx = spredaj ? x - 0.11 : x + 0.11;   // čeljust za osjo spredaj, pred osjo zadaj
      B.kvader(celjust, null, d, cx, rw + 0.05, z, 0.06, 0.13, 0.06, [0, 0, spredaj ? -0.4 : 0.4]);
      for (const b of [-1, 1]) B.valj(celjust, null, d, cx, rw + 0.05 + b * 0.03, z - s * 0.03, 0.022, 0.012, 'z', 10);
      for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2 + 0.3; B.valj(krom, null, d, x + Math.cos(t) * 0.055, rw + Math.sin(t) * 0.055, s * (zk + 0.07), 0.009, 0.02, 'z', 6); }   // pet matic (pesto s petimi vijaki)
      B.obroc(alu, null, d, x, rw, s * (zk + 0.115), 0.215, 0.012, 'z', seg + 6);   // beadlock obroč na zunanjem robu platišča
      if (fino) for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; B.valj(krom, null, d, x + Math.cos(t) * 0.215, rw + Math.sin(t) * 0.215, s * (zk + 0.128), 0.007, 0.01, 'z', 6); }
    }

    /* vzmetenje spredaj: dve prečni torzijski cevi pred osjo, vzdolžne roke do vrtišča, zglobi; zadaj poševne roke, polgredi z manšetami */
    for (const y of [0.4, 0.55]) cev(lito, 'spredaj', null, [xf + 0.3, y, -0.52], [xf + 0.3, y, 0.52], 0.032, 10);
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno';
      for (const y of [0.4, 0.55]) cev(jeklo, 'spredaj', null, [xf + 0.3, y, s * 0.5], [xf + 0.02, y - 0.02, s * 0.6], 0.022, 8);   // vzdolžni roki
      B.valj(lito, 'spredaj', null, xf + 0.02, 0.47, s * 0.6, 0.03, 0.2, 'y', 10);   // vrtišče
      cev(jeklo, 'spredaj', null, [xf + 0.14, 0.5, s * 0.12], [xf - 0.08, 0.47, s * 0.58], 0.012, 6);   // spona krmila
      // vzmetne noge (nogi sta v osnovnem modelu): vijačna vzmet okoli spodnje polovice, ločena posoda olja ob vrhu, cev do nje
      const N = [[1.28, 0.46, s * 0.57, 1.16, 0.92, s * 0.56, 'spredaj'], [-1.0, 0.46, s * 0.53, -0.84, 0.98, s * 0.5, c]];
      for (const [x0, y0, z0, x1, y1, z1, cn] of N) {
        for (let i = 0; i < 8; i++) { const t = 0.12 + i * 0.055; B.obroc(vzmet, cn, null, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 0.055, 0.008, 'y', 14); }
        B.valj(alu, cn, null, x1 - 0.06 * Math.sign(x1), y1 - 0.1, z1 - s * 0.07, 0.03, 0.2, 'y', 12);   // posoda
        cev(plast, cn, null, [x1, y1 - 0.04, z1], [x1 - 0.06 * Math.sign(x1), y1 - 0.02, z1 - s * 0.07], 0.008, 6);
        B.valj(lito, cn, null, x1, y1 + 0.01, z1, 0.05, 0.03, 'y', 12);   // zgornji nosilec
      }
      cev(jeklo, c, null, [-0.72, 0.42, s * 0.42], [xr + 0.02, 0.38, s * 0.62], 0.028, 8);   // poševna roka do zadnjega pesta
      B.valj(lito, c, null, -0.72, 0.42, s * 0.42, 0.045, 0.12, 'z', 12);   // ohišje zadnje torzijske palice
      cev(jeklo, 'zadaj', null, [xr - 0.05, 0.36, s * 0.16], [xr, 0.38, s * 0.6], 0.02, 8);   // polgred
      for (const z of [0.2, 0.56]) B.valj(guma, 'zadaj', null, xr - 0.045 + (z - 0.2) * 0.12, 0.365, s * z, 0.042, 0.06, 'z', 10);   // manšeti homokinetičnih zglobov
    }
    B.kvader(lito, 'zadaj', null, xr - 0.06, 0.36, 0, 0.34, 0.2, 0.26);   // menjalnik z diferencialom (pred motorjem, med kolesi)
    B.valj(lito, 'zadaj', null, xr - 0.06, 0.36, 0, 0.11, 0.34, 'z', 12);

    /* motor (gol za zadnjo osjo, osnova ga ima): rebra valjev in glav, uplinjača pod filtroma, razdelilnik s kabli do svečk, vžigalna tuljava,
       hladilnik olja pod ohišjem ventilatorja, rebra na ohišju, izpušni kolektor pod motorjem do glušnika */
    for (const s of [-1, 1]) {
      if (fino) for (let i = 0; i < 7; i++) B.kvader(lito, 'zadaj', null, -1.42, 0.34, s * (0.2 + i * 0.026), 0.36, 0.24, 0.006);   // rebra valjev
      for (let i = 0; i < 4; i++) B.kvader(lito, 'zadaj', null, -1.42, 0.43 - i * 0.045, s * 0.465, 0.31, 0.006, 0.02);   // rebra glave
      B.kvader(alu, 'zadaj', null, -1.32, 0.67, s * 0.3, 0.1, 0.08, 0.1); B.valj(alu, 'zadaj', null, -1.32, 0.64, s * 0.16, 0.012, 0.28, 'z', 8);   // uplinjač, sesalna cev
      for (const t of [-0.07, 0.07]) cev(rdece, 'zadaj', null, [-1.64, 0.68, 0.14], [-1.42 + t, 0.4, s * 0.48], 0.006, 5);   // kabla do svečk
      for (const t of [-0.07, 0.07]) B.valj(plast, 'zadaj', null, -1.42 + t, 0.4, s * 0.495, 0.012, 0.03, 'z', 6);   // kapici svečk
      cev(baker, 'zadaj', null, [-1.42, 0.25, s * 0.42], [-1.62, 0.22, s * 0.18], 0.022, 8); cev(baker, 'zadaj', null, [-1.62, 0.22, s * 0.18], [-1.66, 0.27, s * 0.04], 0.022, 8);   // kolektor
    }
    B.valj(kapa, 'zadaj', null, -1.64, 0.66, 0.14, 0.035, 0.05, 'y', 10); B.valj(lito, 'zadaj', null, -1.64, 0.61, 0.14, 0.022, 0.06, 'y', 8);   // razdelilnik
    B.valj(lito, 'zadaj', null, -1.24, 0.6, -0.12, 0.03, 0.12, 'x', 10);   // vžigalna tuljava
    B.kvader(alu, 'zadaj', null, -1.25, 0.6, 0.12, 0.06, 0.12, 0.16);   // hladilnik olja
    if (fino) for (let i = 0; i < 8; i++) B.kvader(reza, 'zadaj', null, -1.22, 0.6, 0.05 + i * 0.02, 0.002, 0.11, 0.004);
    if (fino) for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; B.kvader(lito, 'zadaj', null, -1.6, 0.69 + Math.sin(t) * 0.09, Math.cos(t) * 0.09, 0.006, 0.05, 0.012, [t, 0, 0]); }   // reže na ohišju ventilatorja
    B.valj(lito, 'zadaj', null, -1.66, 0.29, 0, 0.07, 0.22, 'z', 12);   // glušnik pred izpušno cevjo
    B.valj(plast, 'zadaj', null, -1.28, 0.58, 0.3, 0.012, 0.04, 'y', 6);   // pokrovček olja

    /* notranjost (vidi se skozi stekla in brez vrat): pod s tunelom, armatura z merilniki in stikali, volan levo, pedala, menjalna in ročna
       zavora, gasilni aparat, štiritočkovni pasovi s pasovi čez ramena do prečke varnostnega loka */
    B.kvader(plast, null, null, 0.1, 0.44, 0, 1.1, 0.02, 1.16);
    B.kvader(plast, null, null, 0.1, 0.5, 0, 1.1, 0.1, 0.16);   // tunel
    for (const [z, r] of [[-0.33, 0.055], [-0.2, 0.035], [-0.46, 0.035]]) { B.obroc(krom, null, null, 0.578, 0.8, z, r, 0.006, 'x', 18); B.valj(alu, null, null, 0.579, 0.8, z, r - 0.004, 0.004, 'x', 18); B.kvader(rdece, null, null, 0.576, 0.8 + r * 0.3, z, 0.002, r * 0.7, 0.004, [0.7, 0, 0]); }   // merilniki
    B.kvader(alu, null, null, 0.578, 0.76, 0.12, 0.006, 0.08, 0.34);   // plošča s stikali
    for (let i = 0; i < 6; i++) { const z = 0.0 + i * 0.05; B.valj(krom, null, null, 0.565, 0.77, z, 0.005, 0.03, 'x', 6); B.valj(reza, null, null, 0.574, 0.77, z, 0.011, 0.006, 'x', 8); B.kvader(i < 2 ? oranzno : rdece, null, null, 0.576, 0.74, z, 0.004, 0.01, 0.012); }
    B.kos(reza, null, null, new THREE.TorusGeometry(0.17, 0.016, 6, seg).rotateY(Math.PI / 2), [0.43, 0.83, -0.33], [0, 0, -0.35]);   // volan
    for (const t of [-1, 0, 1]) B.kvader(reza, null, null, 0.435, 0.83 + (t ? 0 : -0.08), -0.33 + t * 0.08, 0.02, t ? 0.03 : 0.16, t ? 0.16 : 0.03, [0, 0, -0.35]);   // tri špice
    B.valj(reza, null, null, 0.52, 0.8, -0.33, 0.022, 0.16, 'x', 8);
    for (const [z, h] of [[-0.42, 0.06], [-0.33, 0.06], [-0.24, 0.08]]) { cev(alu, null, null, [0.62, 0.62, z], [0.55, 0.5, z], 0.008, 5); B.kvader(alu, null, null, 0.55, 0.5, z, 0.02, h, 0.05, [0, 0, -0.5]); }   // pedala
    cev(krom, null, null, [0.28, 0.55, 0], [0.24, 0.74, 0], 0.008, 6); B.valj(alu, null, null, 0.24, 0.75, 0, 0.022, 0.03, 'y', 10);   // menjalna ročica
    cev(krom, null, null, [0.06, 0.55, 0.04], [0.16, 0.66, 0.04], 0.012, 6);   // ročna zavora
    B.valj(rdece, null, null, 0.26, 0.5, 0.18, 0.04, 0.3, 'x', 12); B.valj(alu, null, null, 0.42, 0.5, 0.18, 0.018, 0.04, 'x', 8);   // gasilni aparat pred sovoznikom
    for (const s of [-1, 1]) { const zs = s * 0.33;
      for (const b of [-1, 1]) { const z = zs + b * 0.08;
        trak(pas, null, null, [-0.45, 1.2, z], [-0.31, 1.02, z], 0.05); trak(pas, null, null, [-0.31, 1.02, z], [-0.17, 0.72, z + b * -0.02], 0.05);   // ramenski pas čez naslon
        trak(pas, null, null, [-0.2, 0.68, zs + b * 0.22], [0.02, 0.7, zs + b * 0.04], 0.05);   // trebušni pas
      }
      B.valj(alu, null, null, 0.0, 0.71, zs, 0.04, 0.02, 'y', 14);   // vrtljiva zaponka
    }

    /* luči: kromiran okvir, odsevnik in brušena leča na žarometih, okvir in rdeča leča na zadnjih (del luči: skrije se z razbito lučjo) */
    for (const s of [-1, 1]) { const st = s < 0 ? 'levo' : 'desno', dS = 'luc-spredaj-' + st, dZ = 'luc-zadaj-' + st, z = s * 0.69;
      B.obroc(krom, 'spredaj', dS, 1.752, 0.865, z, 0.094, 0.009, 'x', seg); B.valj(leca, 'spredaj', dS, 1.758, 0.865, z, 0.088, 0.004, 'x', seg);
      if (fino) for (let i = -3; i <= 3; i++) B.kvader(leca, 'spredaj', dS, 1.761, 0.865 + i * 0.022, z, 0.003, 0.006, Math.sqrt(0.0077 - (i * 0.022) ** 2) * 2);   // vzorec leče
      B.valj(odsevnik, 'spredaj', dS, 1.759, 0.865, z, 0.016, 0.01, 'x', 10);   // kapica žarnice
      B.obroc(krom, 'zadaj', dZ, -1.472, 0.86, s * 0.71, 0.1, 0.008, 'x', seg); B.valj(lecaR, 'zadaj', dZ, -1.476, 0.86, s * 0.71, 0.094, 0.004, 'x', seg);
      B.kvader(oranzno, s < 0 ? 'levo' : 'desno', null, 1.05, 0.72, s * 0.62, 0.05, 0.022, 0.01, [0, s * 0.5, 0]);   // bočni smernik na blatniku
    }

    /* zunaj: tesnilo vetrobranskega stekla, brisalca, reže vrat in sprednjega pokrova, kljuke, rebra na stopnicah, objemke kletke */
    cev(guma, 'streha', null, [0.795, 0.99, -0.56], [0.795, 0.99, 0.56], 0.01, 6); cev(guma, 'streha', null, [0.545, 1.225, -0.52], [0.545, 1.225, 0.52], 0.01, 6);
    for (const s of [-1, 1]) cev(guma, 'streha', null, [0.795, 0.99, s * 0.57], [0.545, 1.225, s * 0.53], 0.01, 6);
    for (const z0 of [-0.46, 0.0]) { B.valj(lito, 'spredaj', null, 0.79, 1.0, z0, 0.014, 0.02, 'y', 8);
      B.kvader(plast, 'spredaj', null, 0.78, 1.012, z0 + 0.2, 0.012, 0.012, 0.4, [0, 0, 0.75]); B.kvader(reza, 'spredaj', null, 0.772, 1.02, z0 + 0.22, 0.018, 0.008, 0.42, [0, 0, 0.75]); }   // brisalca
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno', v = 'vrata-' + c, z = s * 0.712;
      B.kvader(reza, c, null, 0.8, 0.7, z, 0.008, 0.5, 0.004); B.kvader(reza, c, null, -0.28, 0.72, z, 0.008, 0.5, 0.004); B.kvader(reza, c, null, 0.26, 0.46, z, 1.08, 0.008, 0.004);   // reže vrat
      B.kvader(plast, c, v, 0.26, 0.72, s * 0.655, 0.9, 0.36, 0.01); B.kvader(reza, c, v, 0.1, 0.78, s * 0.645, 0.18, 0.025, 0.01);   // obloga vrat, ročaj za zapiranje
      B.kvader(krom, c, v, -0.21, 0.88, s * 0.72, 0.05, 0.03, 0.012);   // gumb kljuke
      for (const [a, b] of [[[0.99, 0.935], [1.36, 0.885]], [[1.36, 0.885], [1.62, 0.825]], [[1.62, 0.825], [1.77, 0.755]]]) cev(reza, 'spredaj', 'pokrov-motorja', [a[0], a[1], s * 0.42], [b[0], b[1], s * 0.42], 0.004, 4);   // reža sprednjega pokrova
      for (let i = 0; i < 5; i++) B.kvader(alu, c, null, 0.14, 0.442, s * (0.65 + i * 0.04), 1.2, 0.006, 0.012);   // rebra na stopnici
      for (const [x, y, z] of [[1.72, 0.9, 0.5], [0.88, 1.05, 0.61], [-1.18, 1.05, 0.5], [-1.56, 0.86, 0.52]]) B.obroc(lito, c, null, x, y, s * z, 0.03, 0.008, 'y', 10);   // objemke kletke
    }
    return B.konec();
  };
})();
