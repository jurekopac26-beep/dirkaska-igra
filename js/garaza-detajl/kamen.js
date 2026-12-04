/* Garaža: podrobni model avta kamen (pogodba: docs/garaza-detajl.md; vzorec kolibri.js).
   Puščavski reli tovornjak s pokrovom motorja: vrstni šestvaljnik s turbom za prednjo osjo, pogon na vse štiri (dva diferenciala, kardanski gredi),
   toge osi z dolgohodnimi vzmetmi in po dvema blažilnikoma na kolo, servisni zaboj z loputo, omaricami in lestvijo, rezervni kolesi ob boku,
   kletka in trije sedeži s pasovi. Koordinate avta: x naprej, y gor, levo je −z (mere iz js/cars/kamen.js: kabina −0,38–1,25, pokrov do 2,95, zaboj do −3,1).
   Brez logotipov in napisov; nič črnega (gume, notranjost in reže temno sive). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.kamen = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 20 : 10;
    const lk = ctx.car.look && ctx.car.look.body, xf = ph.a, xr = -ph.b, rw = ph.rw, zk = ph.wid / 2 - (lk && lk.wz != null ? lk.wz : 0.22);   // osi, sredina kolesa po širini
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), plast = B.mat('plast', 0x45494f, { sijaj: 12 }), tkanina = B.mat('tkanina', 0x5a5248),
      rdece = B.mat('rdece', 0xc23a2e, { sijaj: 40 }), leca = B.mat('leca', 0xeef4fa, { sijaj: 150, prosojno: 0.35 }), rdLeca = B.mat('rdLeca', 0xd0362c, { sijaj: 90, sveti: 0x2a0402 }),
      oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }), steklo = B.mat('steklo', 0xb9c8d6, { sijaj: 150 });
    // nizka kakovost: manj materialov (vsak material na cono in del je en klic risanja), podobni barvi se združita
    const m = (ime, barva, o, nado) => fino ? B.mat(ime, barva, o) : nado;
    const alu = m('alu', 0xc3c8cf, { sijaj: 90 }, jeklo), okvir = m('okvir', 0x5a5f66, { sijaj: 20 }, lito), guma = m('guma', 0x3b3e43, null, plast), reza = m('reza', 0x4a4e55, null, plast),
      krom = m('krom', 0xd9dde2, { sijaj: 120 }, jeklo), rumeno = m('rumeno', 0xd9a425, { sijaj: 40 }, oranzno), baker = m('baker', 0xb07a45, { sijaj: 50 }, lito),
      pas = m('pas', 0xd06a2a, { sijaj: 20 }, tkanina), odsev = m('odsev', 0xe4e8ee, { sijaj: 140 }, jeklo), pesek = m('pesek', 0xb59a72, { sijaj: 8 }, lito);
    const sd2 = (s) => s < 0 ? 'levo' : 'desno';

    /* zavore in pesta (del 'kolo-N': skrije se z odtrganim kolesom): zračeni disk, čeljust, reduktor v pestu, centralno polnjenje gum */
    for (let k = 0; k < 4; k++) { const spredaj = k < 2, s = k % 2 ? 1 : -1, x = spredaj ? xf : xr, z = s * (zk - 0.1), d = 'kolo-' + k;
      B.valj(jeklo, null, d, x, rw, z + s * 0.02, 0.24, 0.012, 'z', seg); B.valj(jeklo, null, d, x, rw, z - s * 0.02, 0.24, 0.012, 'z', seg);   // plošči diska
      B.valj(lito, null, d, x, rw, z, 0.225, 0.028, 'z', seg);   // rebra med njima
      if (fino) for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2; B.kvader(lito, null, d, x + Math.cos(t) * 0.235, rw + Math.sin(t) * 0.235, z, 0.008, 0.02, 0.028, [0, 0, t]); }
      B.valj(lito, null, d, x, rw, z + s * 0.07, 0.15, 0.1, 'z', seg);   // pesto z reduktorjem
      B.valj(jeklo, null, d, x, rw, z + s * 0.125, 0.09, 0.02, 'z', 12);
      if (fino) for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; B.valj(krom, null, d, x + Math.cos(t) * 0.07, rw + Math.sin(t) * 0.07, z + s * 0.14, 0.009, 0.02, 'z', 6); }
      const cx = x + (spredaj ? -0.18 : 0.18), cy = rw + 0.12;   // čeljust za osjo zgoraj
      B.kvader(rdece, null, d, cx, cy, z, 0.14, 0.22, 0.1, [0, 0, spredaj ? 0.55 : -0.55]);
      B.valj(alu, null, d, x, rw + 0.1, z + s * 0.08, 0.012, 0.2, 'y', 6);   // cev centralnega polnjenja gum do pesta
    }

    /* podvozje: toge osi, vzmeti in po dva blažilnika na kolo, diferenciala, kardanski gredi, okvir (vidi se od spodaj in ob odtrganem kolesu) */
    for (const [x, y] of [[xf, 0.56], [xr, 0.62]]) {
      B.valj(okvir, null, null, x, y, 0, 0.075, zk * 2 - 0.4, 'z', 12);   // osna cev
      B.valj(lito, null, null, x, y - 0.08, 0, 0.2, 0.32, 'x', 16); B.valj(lito, null, null, x + (x > 0 ? -0.2 : 0.2), y - 0.06, 0, 0.09, 0.14, 'x', 12);   // diferencial in vrat
      for (const s of [-1, 1]) { const z = s * 0.86;
        B.valj(jeklo, null, null, x, y + 0.24, z, 0.11, 0.36, 'y', 14);   // vijačna vzmet
        if (fino) for (let i = 0; i < 6; i++) B.obroc(jeklo, null, null, x, y + 0.08 + i * 0.065, z, 0.11, 0.014, 'y', 14);
        for (const dx of [-0.2, 0.2]) { B.valj(rumeno, null, null, x + dx, y + 0.24, z, 0.04, 0.42, 'y', 10); B.valj(alu, null, null, x + dx, y + 0.5, z, 0.028, 0.18, 'y', 8); }   // blažilnika (ohišje in bat)
        B.valj(alu, null, null, x + 0.3, y + 0.34, z + s * 0.02, 0.05, 0.16, 'y', 10);   // zunanja posoda blažilnika
        B.valj(guma, null, null, x, y + 0.48, z, 0.06, 0.1, 'y', 10);   // gumijasti odbijač hoda
      }
      B.kvader(okvir, null, null, x + (x > 0 ? -0.35 : 0.35), y + 0.02, 0, 0.6, 0.05, 0.08);   // vzdolžna vodila osi
    }
    for (const [x2, y2] of [[xf - 0.2, 0.5], [xr + 0.2, 0.56]]) { const x1 = 1.4, y1 = 0.78, L = Math.hypot(x1 - x2, y1 - y2);   // kardanski gredi iz razdelilnika
      B.valj(jeklo, null, null, (x1 + x2) / 2, (y1 + y2) / 2, 0, 0.045, L, 'x', 10, );
      for (const [xa, ya] of [[x1, y1], [x2, y2]]) B.obroc(lito, null, null, xa, ya, 0, 0.055, 0.02, 'x', 10);
    }
    B.kvader(lito, null, null, 1.4, 0.82, 0, 0.36, 0.26, 0.34);   // razdelilnik pogona
    for (const s of [-1, 1]) B.kvader(okvir, null, null, -0.05, 0.94, s * 0.45, 6.0, 0.2, 0.08);   // vzdolžna nosilca okvirja
    if (fino) for (let i = 0; i < 18; i++) for (const s of [-1, 1]) B.valj(jeklo, null, null, -2.9 + i * 0.34, 0.94, s * 0.495, 0.012, 0.012, 'z', 6);   // kovice
    for (const x of [-2.4, -1.6, -0.3, 0.6, 2.4]) B.kvader(okvir, null, null, x, 0.94, 0, 0.08, 0.14, 0.82);   // prečke
    B.kvader(pesek, null, null, -0.05, 0.6, 0, 3.2, 0.012, 0.6, [0, 0, 0]);   // ščit pod motorjem in menjalnikom (zaprašen)

    /* motor pod pokrovom (cona 'spredaj', brez dela: vidi se, ko pokrova ni) */
    const mx = 2.0, my = 1.0;
    B.kvader(lito, 'spredaj', null, mx, my, 0, 1.2, 0.5, 0.42);   // blok šestvaljnika
    B.kvader(alu, 'spredaj', null, mx, my + 0.32, 0, 1.1, 0.14, 0.34);   // pokrov ventilov
    if (fino) for (let i = 0; i < 6; i++) B.valj(reza, 'spredaj', null, mx - 0.45 + i * 0.18, my + 0.41, 0, 0.022, 0.04, 'y', 8);   // vbrizgalniki
    B.kvader(lito, 'spredaj', null, mx - 0.78, my - 0.06, 0, 0.36, 0.42, 0.5);   // ohišje sklopke in menjalnik
    for (let i = 0; i < 6; i++) B.valj(baker, 'spredaj', null, mx - 0.45 + i * 0.18, my + 0.1, 0.27, 0.025, 0.12, 'z', 8);   // izpušni kolektor desno
    B.valj(baker, 'spredaj', null, mx, my + 0.1, 0.36, 0.045, 1.0, 'x', 10);
    B.valj(lito, 'spredaj', null, mx + 0.3, my + 0.42, 0.44, 0.1, 0.12, 'z', 14); B.valj(baker, 'spredaj', null, mx + 0.3, my + 0.42, 0.56, 0.09, 0.1, 'z', 14);   // turbo
    B.valj(plast, 'spredaj', null, mx - 0.1, my + 0.42, -0.4, 0.14, 0.5, 'x', 14);   // zračni filter levo
    B.valj(guma, 'spredaj', null, mx + 0.35, my + 0.42, -0.25, 0.05, 0.3, 'z', 8);   // sesalna cev do filtra
    B.kvader(alu, 'spredaj', null, 2.86, 1.25, 0, 0.08, 0.6, 1.1);   // hladilnik
    if (fino) for (let i = 0; i < 24; i++) B.kvader(reza, 'spredaj', null, 2.905, 1.25, -0.5 + i * 0.0435, 0.004, 0.56, 0.008);
    B.valj(plast, 'spredaj', null, 2.78, 1.25, 0, 0.26, 0.04, 'x', 16);   // ventilator
    B.kvader(plast, 'spredaj', null, 1.55, 1.45, -0.62, 0.3, 0.24, 0.2); for (const dz of [-0.06, 0.06]) B.valj(krom, 'spredaj', null, 1.55, 1.59, -0.62 + dz, 0.014, 0.03, 'y', 6);   // akumulator
    B.valj(plast, 'spredaj', null, 2.55, 1.42, 0.6, 0.06, 0.18, 'y', 10);   // posoda hladilne tekočine
    if (fino) for (let i = 0; i < 2; i++) B.valj(guma, 'spredaj', null, 2.45, 1.2, -0.12 + i * 0.24, 0.035, 0.5, 'x', 8);   // cevi do hladilnika

    /* notranjost kabine (vidi se skozi odprtino vrat): trije sedeži s pasovi, kletka, armatura, volan levo, navigacija, gasilni aparat */
    B.kvader(plast, null, null, 0.4, 1.34, 0, 1.5, 0.03, 2.2);   // pod
    B.kvader(plast, null, null, 1.02, 1.72, 0, 0.3, 0.24, 2.18);   // armaturna plošča
    if (fino) for (let i = 0; i < 10; i++) B.valj(rumeno, null, null, 0.88, 1.8, -0.2 + i * 0.05, 0.012, 0.02, 'x', 6);   // stikala
    B.kvader(reza, null, null, 0.9, 1.92, 0.1, 0.04, 0.2, 0.3, [0, 0, 0.3]); B.kvader(steklo, null, null, 0.885, 1.92, 0.1, 0.01, 0.17, 0.26, [0, 0, 0.3]);   // zaslon navigacije
    B.kos(reza, null, null, new THREE.TorusGeometry(0.24, 0.02, 6, seg).rotateY(Math.PI / 2), [0.82, 2.14, -0.56], [0, 0, -0.5]);   // volan (levo)
    B.valj(reza, null, null, 0.94, 2.02, -0.56, 0.03, 0.3, 'x', 8);
    for (const [x, z] of [[0.35, -0.56], [0.35, 0.56], [0.02, 0]]) {   // školjkasti sedeži
      B.kvader(tkanina, null, null, x + 0.05, 1.62, z, 0.48, 0.12, 0.48); B.kvader(tkanina, null, null, x - 0.2, 2.0, z, 0.1, 0.72, 0.48, [0, 0, 0.12]);
      if (fino) for (const b of [-1, 1]) B.kvader(tkanina, null, null, x - 0.16, 2.0, z + b * 0.25, 0.14, 0.66, 0.05, [0, 0, 0.12]);
      for (const b of [-0.12, 0.12]) B.kvader(pas, null, null, x - 0.14, 2.0, z + b, 0.012, 0.66, 0.05, [0, 0, 0.12]);   // naramnici pasu
      B.kvader(pas, null, null, x + 0.1, 1.7, z, 0.012, 0.05, 0.4);   // trebušni pas
      B.valj(krom, null, null, x - 0.02, 1.84, z, 0.04, 0.012, 'x', 10);   // zaponka
    }
    for (const x of [-0.28, 0.92]) for (const s of [-1, 1]) B.valj(alu, null, null, x, 2.12, s * 1.06, 0.035, 1.52, 'y', 10);   // kletka: stebri
    for (const s of [-1, 1]) B.valj(alu, null, null, 0.32, 2.86, s * 1.06, 0.035, 1.2, 'x', 10);   // vzdolžni cevi pod streho
    for (const x of [-0.28, 0.92]) B.valj(alu, null, null, x, 2.86, 0, 0.035, 2.12, 'z', 10);   // prečni loki
    B.valj(alu, null, null, -0.28, 2.1, 0, 0.03, 2.3, 'z', 10, ); B.kos(alu, null, null, new THREE.CylinderGeometry(0.03, 0.03, 2.3, 8).rotateX(Math.PI / 2), [-0.28, 2.1, 0], [0.58, 0, 0]);   // diagonala zadaj
    B.valj(rdece, null, null, -0.15, 1.62, 0.95, 0.06, 0.4, 'y', 10); B.valj(lito, null, null, -0.15, 1.85, 0.95, 0.03, 0.06, 'y', 8);   // gasilni aparat
    if (fino) { B.kvader(okvir, null, null, 0.5, 1.48, 0, 0.6, 0.18, 0.18); B.valj(krom, null, null, 0.55, 1.7, 0.18, 0.012, 0.3, 'y', 6); B.valj(reza, null, null, 0.55, 1.86, 0.18, 0.03, 0.04, 'y', 8); }   // tunel in ročica

    /* kabina zunaj: tesnila in kljuke vrat, stopnici, ogledali, brisalca, strešne luči */
    for (const s of [-1, 1]) { const c = sd2(s), z = s * 1.172, v = 'vrata-' + c;
      B.kvader(reza, c, v, 1.12, 1.82, z, 0.012, 0.86, 0.006); B.kvader(reza, c, v, 0.06, 1.82, z, 0.012, 0.86, 0.006); B.kvader(reza, c, v, 0.59, 1.38, z, 1.06, 0.012, 0.006);   // reže vrat
      if (fino) for (const y of [1.6, 2.0]) B.kvader(okvir, c, v, 1.1, y, z + s * 0.01, 0.06, 0.1, 0.02);   // tečaja
      B.kvader(krom, c, v, 0.2, 2.04, z + s * 0.012, 0.16, 0.03, 0.022);   // kljuka
      B.kvader(okvir, c, null, 0.72, 1.0, s * 1.1, 0.4, 0.03, 0.16); B.kvader(okvir, c, null, 0.72, 0.66, s * 1.1, 0.4, 0.03, 0.16);   // stopnici
      if (fino) for (const y of [0.66, 1.0]) for (let i = 0; i < 4; i++) B.kvader(pesek, c, null, 0.58 + i * 0.09, y + 0.018, s * 1.1, 0.04, 0.008, 0.14);   // nedrseče letve
      B.kvader(steklo, c, 'ogledalo-' + c, 1.122, 2.5, s * 1.43, 0.008, 0.38, 0.17);   // steklo ogledala
      B.kvader(steklo, c, 'ogledalo-' + c, 1.122, 2.22, s * 1.43, 0.008, 0.1, 0.17);   // izbočeno spodaj
      B.valj(alu, c, 'ogledalo-' + c, 1.16, 2.72, s * 1.3, 0.014, 0.28, 'z', 6);   // gornja opora
    }
    for (const z of [-0.5, 0.36]) { B.kos(reza, 'spredaj', null, new THREE.BoxGeometry(0.012, 0.74, 0.018), [1.196, 2.27, z], [Math.PI / 2 - 0.02, 0, 0]); B.valj(okvir, 'spredaj', null, 1.21, 2.25, z - 0.36, 0.02, 0.04, 'x', 8); }   // brisalca in osi
    for (let i = 0; i < 4; i++) { const z = -0.66 + i * 0.44;   // strešne luči: odsevnik in leča
      B.valj(odsev, 'streha', null, 1.0, 3.12, z, 0.1, 0.03, 'x', 14); B.valj(leca, 'streha', null, 1.02, 3.12, z, 0.1, 0.012, 'x', 14);
    }

    /* spredaj: žarometa z odsevnikoma in lečama, smernika, rešetka, kljuki */
    for (const s of [-1, 1]) { const c = sd2(s), z = s * 0.96, l = 'luc-spredaj-' + c;
      B.kvader(odsev, 'spredaj', l, 2.95, 1.36, z, 0.012, 0.13, 0.32);
      for (const dz of [-0.08, 0.08]) B.valj(krom, 'spredaj', l, 2.958, 1.36, z + dz, 0.045, 0.012, 'x', 12);   // dva projektorja v okvirju
      B.kvader(leca, 'spredaj', l, 2.962, 1.36, z, 0.008, 0.14, 0.33);
      B.kvader(oranzno, 'spredaj', null, 2.956, 1.2, s * 0.98, 0.01, 0.05, 0.1);   // smernik
      B.kvader(odsev, 'spredaj', 'odbijac-spredaj', 3.12, 0.93, s * 0.42, 0.06, 0.12, 0.05); B.valj(rdece, 'spredaj', 'odbijac-spredaj', 3.16, 0.93, s * 0.42, 0.05, 0.03, 'z', 12);   // vlečni kljuki
    }
    if (fino) for (let i = 0; i < 7; i++) B.kvader(reza, 'spredaj', null, 3.04, 1.33 + i * 0.065, 0, 0.012, 0.016, 1.14);   // letve rešetke
    for (let i = 0; i < 5; i++) B.kvader(okvir, 'spredaj', null, 3.035, 1.55, -0.48 + i * 0.24, 0.016, 0.58, 0.02);
    if (fino) for (const z of [-0.74, -0.3, 0.3, 0.74]) for (const y of [1.5, 1.9]) B.obroc(krom, 'spredaj', 'odbijac-spredaj', 3.1, y, z, 0.05, 0.012, 'y', 10);   // objemke zaščitne cevi

    /* servisni zaboj: tečaji lopute, kljuke omaric, prečke lestve, objemke rezervnih koles, rezervoarja s trakovi */
    for (const s of [-1, 1]) B.valj(alu, 'streha', null, -1.2 + s * 0.42, 2.81, -0.42, 0.02, 0.18, 'x', 8);   // tečaja lopute
    B.kvader(krom, 'streha', null, -1.2, 2.81, 0.42, 0.14, 0.02, 0.04);   // zapah lopute
    for (const s of [-1, 1]) { const c = sd2(s), z = s * 0.712;
      for (const x of [-2.7, -2.18]) { B.kvader(krom, c, null, x, 2.2, z + s * 0.01, 0.08, 0.03, 0.02); B.kvader(reza, c, null, x, 2.21, z + s * 0.004, 0.46, 0.8, 0.004); }   // kljuki in reže omaric
      if (fino) for (let i = 0; i < 4; i++) B.kvader(reza, c, null, -2.44, 1.95 + i * 0.16, z + s * 0.005, 0.38, 0.012, 0.004);   // zračne reže
      for (const dy of [-0.4, 0.4]) B.kvader(krom, c, null, -1.12, 1.88 + dy, s * 1.38, 0.04, 0.06, 0.14);   // objemki rezervnega kolesa
      B.valj(krom, c, null, -1.12, 1.88, s * 1.4, 0.06, 0.04, 'z', 10);   // osrednja matica nosilca
      B.kvader(okvir, null, null, -0.98, 0.7, s * 0.72, 0.04, 0.5, 0.46); B.kvader(okvir, null, null, -0.6, 0.7, s * 0.72, 0.04, 0.5, 0.46);   // trakova rezervoarja
      B.valj(lito, null, null, -0.98, 0.95, s * 0.88, 0.05, 0.04, 'y', 10);   // čep goriva
      if (fino) for (const dx of [-0.24, 0, 0.24]) B.kvader(pesek, c, null, -0.98 + dx, 0.5, s * 0.94, 0.2, 0.012, 0.012);   // nalepljen pesek na spodnjem robu
    }
    for (let i = 0; i < 6; i++) B.kvader(alu, 'zadaj', null, -3.16, 1.0 + i * 0.28, 0.64, 0.03, 0.025, 0.3);   // prečke lestve
    B.kvader(krom, 'zadaj', null, -3.112, 2.22, -0.38, 0.02, 0.18, 0.04);   // kljuka zadnjih vrat
    if (fino) for (const y of [1.84, 2.6]) B.kvader(okvir, 'zadaj', null, -3.108, y, 0.48, 0.02, 0.12, 0.05);   // tečaja

    /* zadaj: segmentne luči, odsevniki, vlečna kljuka, izpuh ob boku pod zabojem */
    for (const s of [-1, 1]) { const c = sd2(s), z = s * 0.73, l = 'luc-zadaj-' + c;
      for (let i = 0; i < 3; i++) B.kvader(rdLeca, 'zadaj', l, -3.112, 1.7 - i * 0.07, z, 0.01, 0.05, 0.18);
      B.kvader(oranzno, 'zadaj', l, -3.112, 1.5, z, 0.01, 0.05, 0.18);
      B.kvader(leca, 'zadaj', l, -3.112, 1.45, z, 0.01, 0.04, 0.18);   // vzvratna luč
      B.kvader(rdLeca, 'zadaj', 'odbijac-zadaj', -3.135, 0.93, s * 0.8, 0.008, 0.06, 0.14);
    }
    B.valj(jeklo, 'zadaj', 'odbijac-zadaj', -3.2, 0.8, 0, 0.045, 0.1, 'z', 12); B.kvader(lito, 'zadaj', 'odbijac-zadaj', -3.14, 0.8, 0, 0.12, 0.12, 0.2);   // vlečna kljuka
    B.valj(jeklo, null, null, 0.2, 0.86, 0.62, 0.11, 0.6, 'x', 14);   // lonec izpuha ob okvirju desno
    B.valj(jeklo, null, null, -1.5, 0.86, 0.62, 0.05, 2.3, 'x', 10);
    B.valj(baker, null, null, -2.7, 0.86, 0.62, 0.058, 0.12, 'x', 10);   // zakajen konec
    return B.konec();
  };
})();
