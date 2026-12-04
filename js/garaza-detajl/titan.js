/* Garaža: podrobni model avta titan (pogodba: docs/garaza-detajl.md; vzorec kolibri.js).
   Dirkalni vlačilec s kabino nad motorjem: vrstni šestvaljnik pod kabino, pogon zadaj, zračeni diski na vseh kolesih, spredaj listnate vzmeti,
   zadaj zračni mehovi, gola šasija za kabino s sedlom, dva pokončna izpuha, varnostna kletka in dva školjkasta sedeža z varnostnimi pasovi.
   Koordinate avta: x naprej, y gor, levo je −z (mere iz js/cars/titan.js: kabina 0,66–2,8, prednji modul do 2,95, nosilca šasije z ±0,45).
   Brez logotipov in napisov; nič črnega (gume, notranjost in reže temno sive). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.titan = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 20 : 10;
    const lk = ctx.car.look && ctx.car.look.body, xf = ph.a, xr = -ph.b, rw = ph.rw, zk = ph.wid / 2 - (lk && lk.wz != null ? lk.wz : 0.2);   // osi, sredina kolesa po širini
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), plast = B.mat('plast', 0x45494f, { sijaj: 12 }), tkanina = B.mat('tkanina', 0x4b5058),
      rdece = B.mat('rdece', 0xc23a2e, { sijaj: 40 }), leca = B.mat('leca', 0xeef4fa, { sijaj: 150, prosojno: 0.35 }), rdLeca = B.mat('rdLeca', 0xd0362c, { sijaj: 90, sveti: 0x2a0402 }),
      oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }), steklo = B.mat('steklo', 0xb9c8d6, { sijaj: 150 });
    // nizka kakovost: manj materialov (vsak material na cono in del je en klic risanja), podobni barvi se združita
    const m = (ime, barva, o, nado) => fino ? B.mat(ime, barva, o) : nado;
    const alu = m('alu', 0xc3c8cf, { sijaj: 90 }, jeklo), okvir = m('okvir', 0x5a5f66, { sijaj: 20 }, lito), guma = m('guma', 0x3b3e43, null, plast), reza = m('reza', 0x4a4e55, null, plast),
      krom = m('krom', 0xd9dde2, { sijaj: 120 }, jeklo), rumeno = m('rumeno', 0xd9a425, { sijaj: 40 }, oranzno), baker = m('baker', 0xb07a45, { sijaj: 50 }, lito),
      modro = m('modro', 0x3f6fb0, { sijaj: 20 }, tkanina), odsev = m('odsev', 0xe4e8ee, { sijaj: 140 }, jeklo);
    const sd2 = (s) => s < 0 ? 'levo' : 'desno';

    /* zavore na vseh štirih kolesih: zračeni disk, plavajoča čeljust z zračnim valjem, pesto (vidi se, ko kolesa ni) */
    for (let k = 0; k < 4; k++) { const spredaj = k < 2, s = k % 2 ? 1 : -1, x = spredaj ? xf : xr, z = s * (zk - 0.09), d = 'kolo-' + k;
      B.valj(jeklo, null, d, x, rw, z + s * 0.022, 0.215, 0.012, 'z', seg); B.valj(jeklo, null, d, x, rw, z - s * 0.022, 0.215, 0.012, 'z', seg);   // plošči diska
      B.valj(lito, null, d, x, rw, z, 0.2, 0.032, 'z', seg);   // rebra med njima
      if (fino) for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; B.kvader(lito, null, d, x + Math.cos(t) * 0.21, rw + Math.sin(t) * 0.21, z, 0.008, 0.02, 0.03, [0, 0, t]); }
      B.valj(lito, null, d, x, rw, z + s * 0.06, 0.13, 0.08, 'z', seg);   // pesto (klobuk diska in ležaj)
      B.valj(jeklo, null, d, x, rw, z + s * 0.105, 0.075, 0.02, 'z', 12);
      const cx = x + (spredaj ? -0.16 : 0.16), cy = rw + 0.1;   // čeljust za osjo zgoraj (spredaj zadaj, zadaj spredaj)
      B.kvader(alu, null, d, cx, cy, z, 0.13, 0.2, 0.11, [0, 0, spredaj ? 0.5 : -0.5]);
      B.kvader(lito, null, d, cx + (spredaj ? -0.06 : 0.06), cy + 0.03, z - s * 0.1, 0.1, 0.12, 0.1, [0, 0, spredaj ? 0.5 : -0.5]);   // nosilec proti osi
      B.valj(jeklo, null, d, cx + (spredaj ? -0.07 : 0.07), cy + 0.05, z - s * 0.17, 0.075, 0.13, 'z', 12);   // zračni zavorni valj
      if (fino) B.valj(rdece, null, d, cx + (spredaj ? -0.07 : 0.07), cy + 0.05, z - s * 0.24, 0.012, 0.03, 'z', 6);   // priključek cevi
    }

    /* prednja preklana: os, listnate vzmeti, blažilniki, krmilni drog (pod prednjim modulom; vidi se od spodaj in brez kolesa) */
    B.kvader(lito, 'spredaj', null, xf, rw - 0.02, 0, 0.1, 0.12, 1.66);   // os (I-profil)
    for (const s of [-1, 1]) { const z = s * 0.62;
      B.kvader(lito, 'spredaj', null, xf, rw + 0.04, s * 0.83, 0.12, 0.2, 0.08);   // pesto osi in krmilni čep
      for (let i = 0; i < 3; i++) { const L = 1.45 - i * 0.28, yy = rw + 0.1 + i * 0.03;   // paket listov, najdaljši zgoraj
        B.kvader(jeklo, 'spredaj', null, xf, yy + 0.06 - i * 0.06, z, L, 0.025, 0.08, [0, 0, 0]); }
      B.kvader(okvir, 'spredaj', null, xf, rw + 0.12, z, 0.16, 0.06, 0.12);   // objemki U na osi
      for (const e of [-1, 1]) { B.valj(lito, 'spredaj', null, xf + e * 0.74, rw + 0.2, z, 0.04, 0.1, 'z', 10); B.kvader(okvir, 'spredaj', null, xf + e * 0.74, rw + 0.28, s * 0.54, 0.08, 0.14, 0.12); }   // očesi in obešali na nosilcu
      B.kos(jeklo, 'spredaj', null, new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10), [xf - 0.22, rw + 0.22, s * 0.7], [s * 0.22, 0, 0.18]);   // blažilnik
      B.kos(rumeno, 'spredaj', null, new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10), [xf - 0.2, rw + 0.3, s * 0.68], [s * 0.22, 0, 0.18]);   // ohišje blažilnika
    }
    B.valj(jeklo, 'spredaj', null, xf - 0.22, rw + 0.02, 0, 0.025, 1.5, 'z', 8);   // prečni krmilni drog
    B.kos(jeklo, 'spredaj', null, new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), [xf - 0.1, rw + 0.2, -0.68], [Math.PI / 2, 0.15, 0]);   // vzdolžni krmilni drog do volanskega mehanizma

    /* motor pod kabino: vrstni šestvaljnik, turbo, hladilnik za masko (cona spredaj; vidi se, ko manjka odbijač ali vrata) */
    const mx = 1.85, my = 0.72;
    B.kvader(lito, 'spredaj', null, mx, my, 0, 1.1, 0.5, 0.56);   // blok
    B.kvader(alu, 'spredaj', null, mx, my + 0.31, 0, 1.0, 0.12, 0.42);   // pokrov ventilov
    if (fino) for (let i = 0; i < 6; i++) B.valj(reza, 'spredaj', null, mx - 0.42 + i * 0.168, my + 0.38, 0, 0.022, 0.03, 'y', 8);   // vbrizgalni vodi
    B.kvader(lito, 'spredaj', null, mx, my - 0.33, 0, 1.0, 0.16, 0.5);   // oljno korito
    B.kvader(lito, 'spredaj', null, mx - 0.68, my - 0.05, 0, 0.26, 0.5, 0.6);   // ohišje vztrajnika
    for (let i = 0; i < 6; i++) B.valj(baker, 'spredaj', null, mx - 0.42 + i * 0.168, my + 0.06, 0.32, 0.03, 0.1, 'z', 8);   // izpušni kolektor desno
    B.kvader(baker, 'spredaj', null, mx, my + 0.06, 0.38, 1.0, 0.07, 0.06);
    B.valj(lito, 'spredaj', null, mx - 0.25, my + 0.2, 0.46, 0.12, 0.13, 'z', 14); B.valj(baker, 'spredaj', null, mx - 0.25, my + 0.2, 0.38, 0.11, 0.08, 'z', 14);   // turbo
    B.valj(alu, 'spredaj', null, mx + 0.2, my + 0.2, -0.38, 0.06, 0.7, 'x', 10);   // polnilni vod na levi
    B.kvader(plast, 'spredaj', null, mx + 0.62, my + 0.05, 0, 0.12, 0.3, 0.5);   // jermenski pogon
    B.valj(alu, 'spredaj', null, mx + 0.69, my + 0.1, 0, 0.12, 0.03, 'x', 14);
    B.kvader(alu, 'spredaj', null, 2.66, 1.2, 0, 0.06, 0.66, 1.66);   // hladilnik za masko
    if (fino) for (let i = 0; i < 24; i++) B.kvader(reza, 'spredaj', null, 2.692, 1.2, -0.79 + i * 0.0687, 0.004, 0.62, 0.008);   // lamele
    B.kvader(alu, 'spredaj', null, 2.58, 1.2, 0, 0.05, 0.56, 1.5);   // hladilnik polnilnega zraka pred njim
    B.valj(plast, 'spredaj', null, 2.5, 1.2, 0, 0.3, 0.06, 'x', seg);   // ventilator

    /* kabina: tesnila vrat, ročaji za vstop, stopnice, brisalca, ogledali */
    for (const s of [-1, 1]) { const c = sd2(s), z = s * 1.244, v = 'vrata-' + c;
      B.kvader(guma, c, null, 0.99, 1.58, z, 0.012, 0.8, 0.006); B.kvader(guma, c, null, 2.5, 1.58, z, 0.012, 0.8, 0.006);   // tesnili ob robu vrat
      B.kvader(guma, c, null, 1.75, 1.165, z, 1.5, 0.012, 0.006);   // spodnji rob vrat
      B.kvader(krom, c, v, 1.12, 1.72, z + s * 0.02, 0.17, 0.03, 0.03); B.kvader(okvir, c, v, 1.12, 1.72, z + s * 0.004, 0.2, 0.06, 0.008);   // kljuka in njena školjka
      B.kvader(okvir, c, v, 2.3, 1.84, z + s * 0.004, 0.02, 0.02, 0.006);   // ključavnica
      B.valj(krom, c, null, 0.93, 1.55, s * 1.27, 0.018, 0.7, 'y', 8);   // ročaj za vstop za vrati
      for (const yy of [1.22, 1.88]) B.kvader(krom, c, null, 0.95, yy, s * 1.255, 0.05, 0.03, 0.04);
      for (const yy of [0.58, 0.86]) { B.kvader(alu, c, null, 0.9, yy + 0.022, s * 1.18, 0.25, 0.006, 0.11);   // nedrseča plošča stopnice
        if (fino) for (let i = 0; i < 6; i++) B.kvader(reza, c, null, 0.8 + i * 0.04, yy + 0.026, s * 1.18, 0.012, 0.004, 0.1); }
      B.kvader(oranzno, c, null, 2.62, 0.98, s * 1.242, 0.14, 0.05, 0.008);   // bočni smernik
      // ogledalo: ohišje iz osnovnega modela (2,56; 2,22; z ±1,42); dodano steklo zadaj, spodnje širokokotno, nosilca
      const o = 'ogledalo-' + c, oz = s * 1.42;
      B.kvader(steklo, c, o, 2.52, 2.28, oz, 0.006, 0.26, 0.15); B.kvader(steklo, c, o, 2.52, 2.08, oz, 0.006, 0.1, 0.15);
      B.kvader(okvir, c, o, 2.525, 2.175, oz, 0.012, 0.02, 0.17);   // prečka med zgornjim in spodnjim
      B.valj(jeklo, c, o, 2.56, 2.44, s * 1.33, 0.016, 0.18, 'z', 8); B.valj(jeklo, c, o, 2.56, 2.0, s * 1.33, 0.016, 0.18, 'z', 8);   // nosilca do vrat
    }
    for (const z of [-0.55, 0.45]) {   // brisalca: os, ročica, metlica z gumo (ob letvi osnovnega modela)
      B.valj(okvir, 'spredaj', null, 2.8, 2.0, z - 0.5, 0.03, 0.04, 'x', 10);
      B.kos(okvir, 'spredaj', null, new THREE.BoxGeometry(0.02, 0.02, 0.62), [2.81, 2.03, z - 0.2], [0, 0, 0]);
      B.kos(guma, 'spredaj', null, new THREE.BoxGeometry(0.012, 0.03, 0.95), [2.795, 2.045, z], [0, 0, 0.05]);
      B.valj(krom, 'spredaj', null, 2.815, 2.0, z - 0.3, 0.008, 0.02, 'x', 6);   // šoba za pranje
    }
    if (fino) for (const s of [-1, 1]) B.kvader(reza, 'spredaj', null, 2.807, 1.58, s * 0.96, 0.004, 0.66, 0.01);   // reži ob pokrovu maske

    /* žarometi na odbijaču: štirje, vsak z odsevnikom, žarnico in lečo (luc-spredaj-*: ugasnejo in izginejo z razbito lučjo) */
    for (const s of [-1, 1]) { const L = 'luc-spredaj-' + sd2(s);
      for (const zc of [0.94, 0.6]) { const z = s * zc;
        B.kvader(reza, 'spredaj', L, 2.958, 0.82, z, 0.008, 0.155, 0.305);   // tesnilo okvirja
        for (const e of [-1, 1]) { B.kos(odsev, 'spredaj', L, new THREE.CylinderGeometry(0.062, 0.03, 0.03, fino ? 16 : 8, 1, true).rotateZ(-Math.PI / 2), [2.97, 0.82, z + e * 0.07]);   // odsevna skleda
          B.valj(odsev, 'spredaj', L, 2.962, 0.82, z + e * 0.07, 0.012, 0.02, 'x', 8); }   // žarnica v sredini
        B.kvader(leca, 'spredaj', L, 2.988, 0.82, z, 0.006, 0.14, 0.29);   // leča
      }
      B.kvader(oranzno, 'spredaj', L, 2.962, 1.0, s * 0.94, 0.01, 0.07, 0.2);   // smernik nad zunanjim žarometom
    }
    for (const s of [-1, 1]) B.kvader(guma, 'spredaj', 'odbijac-spredaj', 2.9, 0.34, s * 0.6, 0.12, 0.02, 0.4);   // spojler iz gume pod odbijačem

    /* notranjost (skozi steklo vrat): tla, varnostna kletka, školjkasta sedeža s pasovi, armatura s stikali, volan, gasilnik */
    B.kvader(plast, null, null, 1.7, 1.2, 0, 1.9, 0.02, 2.2);   // tla kabine
    B.kvader(plast, null, null, 1.7, 1.32, 0, 1.3, 0.2, 0.46);   // tunel nad motorjem
    for (const x of [0.78, 2.36]) { for (const s of [-1, 1]) B.valj(rdece, null, null, x, 1.84, s * 1.08, 0.028, 1.24, 'y', 8);   // kletka: loka
      B.valj(rdece, null, null, x, 2.46, 0, 0.028, 2.16, 'z', 8); }
    for (const s of [-1, 1]) { B.valj(rdece, null, null, 1.57, 2.46, s * 1.08, 0.028, 1.58, 'x', 8); B.valj(rdece, null, null, 1.57, 1.45, s * 1.08, 0.028, 1.58, 'x', 8); }   // vzdolžne cevi (zgoraj in vrata)
    B.kos(rdece, null, null, new THREE.CylinderGeometry(0.028, 0.028, 2.4, 8), [0.8, 1.84, 0], [Math.PI / 2 - 0.47, 0, 0]);   // diagonala v zadnjem loku
    for (const s of [-1, 1]) { const z = s * 0.55;   // sedeža: školjka, bočni opori, vzglavnik, pet pasov
      B.kvader(tkanina, null, null, 1.95, 1.66, z, 0.5, 0.1, 0.5); B.kvader(tkanina, null, null, 1.68, 2.02, z, 0.1, 0.72, 0.5, [0, 0, 0.12]);
      for (const b of [-1, 1]) { B.kvader(tkanina, null, null, 1.78, 1.92, z + b * 0.25, 0.32, 0.5, 0.06, [0, 0, 0.12]); B.kvader(tkanina, null, null, 1.95, 1.74, z + b * 0.25, 0.46, 0.12, 0.06); }
      B.kvader(tkanina, null, null, 1.63, 2.4, z + 0.0, 0.1, 0.2, 0.36, [0, 0, 0.12]);
      for (const b of [-1, 1]) B.kvader(modro, null, null, 1.75, 2.0, z + b * 0.1, 0.012, 0.56, 0.05, [0, 0, 0.14]);   // ramenska pasova
      B.kvader(modro, null, null, 1.95, 1.75, z, 0.012, 0.05, 0.42, [0, 0, 0.5]);   // trebušni pas
      B.kvader(modro, null, null, 2.06, 1.72, z, 0.2, 0.012, 0.05);   // pas med nogama
      B.valj(krom, null, null, 1.84, 1.79, z, 0.04, 0.012, 'x', 12);   // zaklep
    }
    B.kvader(plast, null, null, 2.52, 1.72, 0, 0.3, 0.3, 2.1);   // armaturna plošča
    B.kvader(reza, null, null, 2.42, 1.92, -0.55, 0.12, 0.14, 0.5, [0, 0, -0.4]);   // ohišje merilnikov
    if (fino) for (let i = 0; i < 3; i++) B.valj(alu, null, null, 2.38, 1.95, -0.72 + i * 0.17, 0.045, 0.01, 'x', 12);   // merilniki
    B.kvader(reza, null, null, 2.38, 1.74, 0.05, 0.16, 0.3, 0.5, [0, 0, -0.3]);   // plošča stikal na sredini
    for (let i = 0; i < (fino ? 12 : 4); i++) { const r = i % 2, c = (i >> 1) % 6; B.valj(i % 3 ? alu : rumeno, null, null, 2.31, 1.68 + r * 0.12, -0.15 + c * 0.075, 0.012, 0.04, 'x', 6); }   // preklopna stikala
    B.valj(rdece, null, null, 2.31, 1.86, 0.25, 0.03, 0.03, 'x', 10);   // glavno stikalo
    B.obroc(reza, null, null, 2.3, 2.06, -0.55, 0.2, 0.018, 'y', seg); B.kos(reza, null, null, new THREE.BoxGeometry(0.4, 0.016, 0.04), [2.3, 2.06, -0.55]);   // volan, skoraj vodoraven
    B.kos(reza, null, null, new THREE.BoxGeometry(0.04, 0.016, 0.4), [2.3, 2.06, -0.55]); B.valj(reza, null, null, 2.38, 1.94, -0.55, 0.03, 0.26, 'y', 8);
    B.valj(krom, null, null, 2.15, 1.55, -0.18, 0.01, 0.3, 'y', 6); B.valj(reza, null, null, 2.15, 1.71, -0.18, 0.03, 0.04, 'y', 8);   // prestavna ročica
    B.valj(rdece, null, null, 1.5, 1.42, 0, 0.06, 0.34, 'x', 12);   // gasilnik na tunelu
    for (const s of [-1, 1]) B.kvader(plast, null, null, 1.75, 1.78, s * 1.18, 1.4, 0.7, 0.03);   // obloga vrat od znotraj

    /* izpuha za kabino: obroči objemk, luknjičast ščit, strešica (osnovni model: krom cev, siv ščit 1,7–2,45) */
    for (const s of [-1, 1]) { const c = sd2(s), z = s * 0.98;
      for (const yy of [1.66, 2.49, 1.1]) B.obroc(jeklo, c, null, 0.5, yy, z, 0.079, 0.01, 'y', 14);
      if (fino) for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) { const t = (i / 6 + (r % 2) / 12) * Math.PI * 2, rr = 0.09; B.kvader(reza, c, null, 0.5 + Math.cos(t) * rr, 1.8 + r * 0.11, z + Math.sin(t) * rr, 0.02, 0.025, 0.02, [0, -t, 0]); }   // luknje v ščitu
      B.kvader(okvir, c, null, 0.62, 2.2, z, 0.1, 0.12, 0.04);   // nosilec na kabini
      B.kos(jeklo, c, null, new THREE.CylinderGeometry(0.06, 0.082, 0.04, 12), [0.5, 3.02, z]);   // ustje
    }

    /* šasija za kabino: kovice na nosilcih, sedlo z ročico, gorivo s pokrovom, zračni rezervoarji s trakovi, zadnja preklana z mehovi */
    if (fino) for (const s of [-1, 1]) for (let i = 0; i < 24; i++) B.valj(jeklo, 'zadaj', null, 0.4 - i * 0.135, 0.68 + (i % 2) * 0.1, s * 0.497, 0.012, 0.01, 'z', 6);   // kovice
    for (const s of [-1, 1]) { B.kvader(okvir, 'zadaj', null, -1.8, 0.86, s * 0.42, 0.7, 0.08, 0.12);   // nosilni kotnik sedla
      B.kvader(lito, 'zadaj', null, -1.8, 0.9, s * 0.42, 0.18, 0.08, 0.16); }   // ležaja sedla
    B.kvader(jeklo, 'zadaj', null, -2.2, 0.96, -0.2, 0.42, 0.012, 0.04, [0, 0.22, 0]); B.kvader(jeklo, 'zadaj', null, -2.2, 0.96, 0.2, 0.42, 0.012, 0.04, [0, -0.22, 0]);   // klančini ob reži
    if (fino) for (let i = 0; i < 4; i++) B.obroc(reza, 'zadaj', null, -1.8, 0.962, 0, 0.18 + i * 0.1, 0.006, 'y', 24);   // mazalni utori
    B.kvader(lito, 'zadaj', null, -1.86, 0.93, 0, 0.16, 0.06, 0.18);   // čeljust zaklepa
    B.valj(krom, 'zadaj', null, -1.86, 0.9, 0.5, 0.014, 0.34, 'z', 6); B.valj(rdece, 'zadaj', null, -1.86, 0.9, 0.68, 0.03, 0.05, 'z', 8);   // ročica zaklepa
    for (const x of [-0.82, -0.42]) B.kvader(jeklo, 'zadaj', null, x, 0.9, 0, 0.04, 0.4, 0.64);   // trakova okrog rezervoarja za gorivo
    B.valj(alu, 'zadaj', null, -0.62, 1.1, 0.2, 0.06, 0.03, 'y', 12); B.valj(rdece, 'zadaj', null, -0.62, 1.12, 0.2, 0.03, 0.02, 'y', 8);   // polnilni priključek
    for (const s of [-1, 1]) { const c = sd2(s);
      for (const x of [0.1, -0.7]) B.obroc(jeklo, c, null, x, 0.72, s * 0.75, 0.115, 0.01, 'x', 14);   // trakova zračnega rezervoarja
      B.valj(jeklo, c, null, -0.15, 0.6, s * 0.75, 0.01, 0.04, 'y', 6);   // izpustni ventil
      B.valj(lito, 'zadaj', null, xr, rw, s * 0.8, 0.13, 0.14, 'z', 14);   // pesto zadnje osi
      for (const e of [-1, 1]) { B.valj(guma, 'zadaj', null, xr + e * 0.36, 0.8, s * 0.6, 0.13, 0.22, 'y', 14);   // zračna mehova pred in za osjo
        B.valj(lito, 'zadaj', null, xr + e * 0.36, 0.93, s * 0.6, 0.1, 0.03, 'y', 12); B.valj(lito, 'zadaj', null, xr + e * 0.36, 0.67, s * 0.6, 0.11, 0.04, 'y', 12); }
      B.kos(lito, 'zadaj', null, new THREE.BoxGeometry(1.2, 0.07, 0.1), [xr + 0.2, 0.55, s * 0.6], [0, 0, -0.05]);   // vzdolžna roka pod osjo
      B.kvader(okvir, 'zadaj', null, xr + 0.75, 0.6, s * 0.52, 0.14, 0.18, 0.08);   // obešalo roke na nosilcu
      B.kos(jeklo, 'zadaj', null, new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10), [xr + 0.2, 0.75, s * 0.75], [0, 0, 0.3]);   // blažilnik
      B.kos(rumeno, 'zadaj', null, new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10), [xr + 0.17, 0.83, s * 0.75], [0, 0, 0.3]);
      B.kvader(okvir, 'zadaj', null, xr, 0.98, s * 0.95, 0.5, 0.03, 0.04);   // nosilec blatnika
    }
    B.valj(lito, 'zadaj', null, xr, 0.38, 0, 0.2, 0.1, 'z', seg); B.kvader(jeklo, 'zadaj', null, xr, 0.42, 0, 0.5, 0.04, 0.04);   // pokrov diferenciala, kovice
    B.valj(jeklo, 'zadaj', null, xr + 0.3, 0.5, 0, 0.065, 0.1, 'x', 12);   // prirobnica kardana
    B.valj(jeklo, null, null, 0.4, 0.62, 0, 0.065, 0.08, 'x', 12);   // prirobnica na menjalniku

    /* zadaj: luči na letvi (rdeča, smerna, vzvratna) z odsevniki, odsevniki in vlečni kljuki na cevi */
    for (const s of [-1, 1]) { const L = 'luc-zadaj-' + sd2(s), z = s * 0.72;
      B.kvader(reza, 'zadaj', L, -2.928, 1.0, z, 0.008, 0.12, 0.34);   // okvir
      B.kvader(rdLeca, 'zadaj', L, -2.934, 1.0, z + s * 0.06, 0.008, 0.09, 0.18);   // rdeča
      B.kvader(oranzno, 'zadaj', L, -2.934, 1.0, z - s * 0.08, 0.008, 0.09, 0.08);   // smernik
      B.kvader(leca, 'zadaj', L, -2.934, 1.0, z - s * 0.15, 0.008, 0.09, 0.05);   // vzvratna
      if (fino) for (let i = 0; i < 4; i++) B.kvader(odsev, 'zadaj', L, -2.938, 1.0, z + s * (-0.02 + i * 0.045), 0.004, 0.08, 0.006);   // rebra leče
    }
    for (const s of [-1, 1]) { B.kvader(rdLeca, 'zadaj', null, -2.938, 0.86, s * 1.02, 0.008, 0.06, 0.16);   // trikotna odsevnika na letvi
      B.valj(rumeno, 'zadaj', 'odbijac-zadaj', -2.96, 0.72, s * 0.3, 0.04, 0.08, 'x', 10); }   // vlečni kljuki
    return B.konec();
  };
})();
