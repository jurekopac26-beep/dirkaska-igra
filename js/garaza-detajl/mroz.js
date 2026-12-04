/* Garaža: podrobni model avta mroz (pogodba: docs/garaza-detajl.md; vzorec kolibri.js).
   Električni pickup z dvojno kabino: en motor na vsaki osi (pogon 4x4), baterija v podu med osema, spredaj prtljažnik namesto motorja,
   neodvisno vzmetenje spredaj (dvojna prečna vodila), zadaj toga prema z vzmetnima nogama; zračeni diski na vseh štirih kolesih,
   po šest kolesnih matic (kot pri polnih pickupih). Volan levo, pet sedežev, odprt keson z ojačanim podom in kljukami za vezanje.
   Koordinate avta: x naprej, y gor, levo je −z; mere iz ctx.car (a, b, rw, wid). Brez logotipov in napisov; nič črnega. */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.mroz = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 24 : 12;
    const xf = ph.a, xr = -ph.b, rw = ph.rw, zk = ph.wid / 2 - 0.17, hw = ph.wid / 2 - 0.02;   // osi, sredina kolesa po širini, bok
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), alu = B.mat('alu', 0xc3c8cf, { sijaj: 90 }),
      tkanina = B.mat('tkanina', 0x4e535b), plast = B.mat('plast', 0x464a50, { sijaj: 12 }),
      reza = B.mat('reza', 0x3e4248), led = B.mat('led', 0xeef2f8, { sijaj: 120, sveti: 0x5a6068 }), odsevnik = B.mat('odsevnik', 0xc8362c, { sijaj: 80, sveti: 0x300400 }),
      oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }),
      pas = B.mat('pas', 0x5a5f66), zaslon = B.mat('zaslon', 0x2e3a48, { sijaj: 110, sveti: 0x10202c }),
      steklo = B.mat('steklo', 0xb8c8d4, { sijaj: 120, prosojno: 0.35 });

    /* kolesa: zračeni disk (dve plošči, rebra), klobuk, plavajoča čeljust z dvema batoma, šest matic (del 'kolo-N') */
    for (let k = 0; k < 4; k++) { const spredaj = k < 2, s = k % 2 ? 1 : -1, x = spredaj ? xf : xr, z = s * (zk - 0.06), d = 'kolo-' + k, rd = spredaj ? 0.19 : 0.18;
      B.valj(jeklo, null, d, x, rw, z, rd, 0.01, 'z', seg); B.valj(jeklo, null, d, x, rw, z - s * 0.024, rd, 0.01, 'z', seg);
      B.valj(lito, null, d, x, rw, z - s * 0.012, rd - 0.012, 0.014, 'z', seg);   // rebra med ploščama
      if (fino) for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; B.valj(lito, null, d, x + Math.cos(t) * (rd - 0.04), rw + Math.sin(t) * (rd - 0.04), z + s * 0.006, 0.006, 0.004, 'z', 6); }   // izvrtine
      B.valj(lito, null, d, x, rw, z + s * 0.022, 0.085, 0.036, 'z', seg);   // klobuk diska
      const ca = spredaj ? -0.45 : 0.45;   // čeljust: spredaj za osjo, zadaj pred njo
      B.kvader(lito, null, d, x + Math.sin(ca) * -(rd - 0.03), rw + Math.cos(ca) * (rd - 0.03), z - s * 0.012, 0.07, 0.15, 0.07, [0, 0, ca]);   // plavajoča čeljust (lita, nepobarvana)
      B.kvader(lito, null, d, x + Math.sin(ca) * -(rd - 0.06), rw + Math.cos(ca) * (rd - 0.06), z - s * 0.05, 0.05, 0.12, 0.03, [0, 0, ca]);   // nosilec čeljusti
      for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; B.valj(alu, null, d, x + Math.cos(t) * 0.066, rw + Math.sin(t) * 0.066, z + s * 0.05, 0.011, 0.022, 'z', 6); }   // kolesne matice
      B.valj(alu, null, d, x, rw, z + s * 0.05, 0.03, 0.02, 'z', 10);   // pokrovček pesta
    }

    /* vzmetenje (pod blatniki): spredaj dvojna prečna vodila in vzmetna noga, zadaj prema s pogonom in dve vzmetni nogi */
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno';
      for (const y of [rw - 0.12, rw + 0.16]) {   // spodnje in zgornje vodilo (trikotno: dve roki)
        const z0 = s * 0.42, z1 = s * (zk - 0.12);
        for (const dx of [-0.16, 0.16]) B.kos(jeklo, c, null, new THREE.CylinderGeometry(0.022, 0.022, Math.hypot(z1 - z0, dx) + 0.02, 8).rotateX(Math.PI / 2).rotateY(Math.atan2(dx, z1 - z0) * -1), [xf + dx / 2, y, (z0 + z1) / 2]);
      }
      B.valj(lito, c, null, xf - 0.06, rw + 0.28, s * (zk - 0.2), 0.045, 0.42, 'y', 10);   // vzmetna noga (blažilnik)
      B.obroc(alu, c, null, xf - 0.06, rw + 0.24, s * (zk - 0.2), 0.065, 0.009, 'y', 12); B.obroc(alu, c, null, xf - 0.06, rw + 0.32, s * (zk - 0.2), 0.065, 0.009, 'y', 12);   // vzmet (zavoja)
      B.valj(jeklo, c, null, xf, rw, s * (zk - 0.32), 0.028, 0.5, 'z', 8);   // pogonska gred spredaj
      B.valj(lito, c, null, xr + 0.08, rw + 0.26, s * (zk - 0.22), 0.045, 0.4, 'y', 10);   // zadnja vzmetna noga
      B.obroc(alu, c, null, xr + 0.08, rw + 0.2, s * (zk - 0.22), 0.07, 0.009, 'y', 12); B.obroc(alu, c, null, xr + 0.08, rw + 0.29, s * (zk - 0.22), 0.07, 0.009, 'y', 12);
      B.valj(jeklo, c, null, xr + 0.45, rw - 0.06, s * 0.6, 0.02, 0.9, 'x', 8);   // zadnja vzdolžna roka
      B.kvader(reza, c, null, 0.75, 0.7, s * (hw + 0.005), 1.48, 0.006, 0.004);   // reža pod vrati
      B.kvader(reza, c, null, 1.5, 0.98, s * (hw + 0.005), 0.006, 0.6, 0.004); B.kvader(reza, c, null, 0.0, 0.98, s * (hw + 0.005), 0.006, 0.6, 0.004);   // reži ob vratih
      B.kvader(reza, c, null, 1.65, 0.96, s * (hw + 0.004), 0.006, 0.52, 0.004);   // rob blatnika
      B.kvader(oranzno, c, null, 2.4, 0.97, s * (hw + 0.004), 0.12, 0.022, 0.008);   // bočni smernik na blatniku
      B.kvader(reza, c, null, -1.86, 1.0, s * (hw + 0.004), 2.12, 0.006, 0.004);   // stik boka kesona
      B.kvader(plast, c, null, -0.76, 0.98, s * (hw + 0.004), 0.06, 0.5, 0.004);   // tesnilo med kabino in kesonom
      B.kvader(alu, c, null, 0.0, 0.6, s * (hw - 0.03), 2.6, 0.04, 0.03);   // zaščita praga ob bateriji
      if (s > 0) { B.kvader(reza, c, null, -2.0, 1.12, s * (hw + 0.004), 0.12, 0.08, 0.004); B.kvader(alu, c, null, -2.0, 1.12, s * (hw + 0.006), 0.04, 0.03, 0.004); }   // loputa vtičnice za polnjenje (desno zadaj)
    }
    B.kvader(jeklo, 'zadaj', null, xr, rw, 0, 0.12, 0.12, 2 * (zk - 0.12));   // ohišje preme
    B.valj(lito, 'zadaj', null, xr, rw + 0.02, 0, 0.17, 0.32, 'z', 16);   // zadnji motor s prenosom ob premi
    B.kvader(lito, 'zadaj', null, xr + 0.18, rw + 0.1, 0, 0.18, 0.14, 0.34);   // razsmernik zadnjega motorja
    B.kvader(lito, 'zadaj', null, xr + 0.18, rw + 0.18, 0.1, 0.06, 0.03, 0.08);   // visokonapetostni priključek
    B.valj(oranzno, 'desno', null, xr + 0.6, rw + 0.12, 0.12, 0.018, 0.7, 'x', 8);   // visokonapetostna kabla do baterije (oranžen ovoj po predpisih)
    B.valj(oranzno, 'levo', null, xf - 0.6, rw + 0.14, -0.12, 0.018, 0.7, 'x', 8);

    /* baterija v podu (med osema) in zaščitna plošča pod njo */
    B.kvader(alu, 'streha', null, 0.0, 0.47, 0, 2.7, 0.025, 1.6);
    if (fino) for (let i = 0; i < 9; i++) B.kvader(reza, 'streha', null, -1.2 + i * 0.3, 0.462, 0, 0.012, 0.012, 1.56);   // rebra zaščite

    /* sprednji prtljažnik in motor pod njim (pod pokrovom: brez oznake dela) */
    const fx = 2.2;
    B.kvader(plast, 'spredaj', null, fx, 0.92, 0, 0.6, 0.02, 1.3); B.kvader(plast, 'spredaj', null, fx + 0.3, 1.0, 0, 0.02, 0.16, 1.3); B.kvader(plast, 'spredaj', null, fx - 0.3, 1.0, 0, 0.02, 0.16, 1.3);   // kad prtljažnika
    for (const s of [-1, 1]) { B.kvader(plast, 'spredaj', null, fx, 1.0, s * 0.65, 0.6, 0.16, 0.02); B.valj(alu, 'spredaj', null, fx + 0.22, 1.0, s * 0.55, 0.012, 0.03, 'y', 8); }   // stranici in kljuki
    B.kvader(plast, 'spredaj', null, fx, 1.08, 0, 0.66, 0.012, 1.38);   // tesnilo okoli odprtine
    B.valj(lito, 'spredaj', null, xf + 0.05, 0.62, 0, 0.17, 0.36, 'z', 18);   // sprednji motor (prečno, ob osi)
    B.kvader(lito, 'spredaj', null, xf + 0.05, 0.62, 0.3, 0.3, 0.28, 0.22);   // reduktor z diferencialom
    B.kvader(alu, 'spredaj', null, xf + 0.15, 0.82, -0.18, 0.34, 0.1, 0.4);   // razsmernik na motorju
    B.kvader(alu, 'spredaj', null, 2.78, 0.66, 0, 0.04, 0.34, 1.1);   // hladilnik (baterija, motorja, klima) za spodnjo odprtino
    if (fino) for (let i = 0; i < 20; i++) B.kvader(reza, 'spredaj', null, 2.80, 0.66, -0.52 + i * 0.055, 0.003, 0.32, 0.006);
    B.valj(plast, 'spredaj', null, 2.74, 0.66, -0.25, 0.14, 0.03, 'x', 16); B.valj(plast, 'spredaj', null, 2.74, 0.66, 0.25, 0.14, 0.03, 'x', 16);   // ventilatorja
    B.valj(plast, 'spredaj', null, 2.55, 0.88, 0.5, 0.05, 0.12, 'y', 10); B.valj(plast, 'spredaj', null, 2.55, 0.88, -0.5, 0.04, 0.1, 'y', 10);   // posodi hladilne in pralne tekočine
    B.kvader(plast, 'spredaj', null, 1.85, 0.85, -0.5, 0.2, 0.16, 0.14); B.valj(alu, 'spredaj', null, 1.82, 0.935, -0.46, 0.01, 0.02, 'y', 6);   // 12-voltni akumulator
    for (const s of [-1, 1]) B.valj(lito, 'spredaj', null, xf - 0.06, rw + 0.52, s * (zk - 0.2), 0.06, 0.04, 'y', 10);   // vrhova vzmetnih nog
    B.kvader(jeklo, 'spredaj', 'odbijac-spredaj', 2.93, 0.5, 0, 0.04, 0.04, 1.6);   // nosilec odbijača
    for (const s of [-1, 1]) B.kvader(jeklo, 'spredaj', 'odbijac-spredaj', 2.97, 0.47, s * 0.45, 0.06, 0.05, 0.08);   // vlečni kljuki spredaj
    if (fino) for (let i = 0; i < 6; i++) B.kvader(reza, 'spredaj', 'odbijac-spredaj', 2.975, 0.66, -0.3 + i * 0.12, 0.006, 0.08, 0.012);   // rešetka spodnje odprtine

    /* luči: svetlobni pas čez nos (diode) in tanka žarometa z odsevnikom in lečo */
    if (fino) for (let i = 0; i < 40; i++) B.kvader(led, 'spredaj', null, 2.905, 0.93, -0.6 + i * 0.03, 0.004, 0.012, 0.016);
    for (const s of [-1, 1]) { const d = 'luc-spredaj-' + (s < 0 ? 'levo' : 'desno');
      B.kvader(led, 'spredaj', d, 2.885, 0.93, s * 0.72, 0.012, 0.045, 0.24);   // odsevnik
      for (let i = 0; i < 4; i++) B.valj(led, 'spredaj', d, 2.9, 0.93, s * (0.63 + i * 0.06), 0.016, 0.012, 'x', 10);   // projektorske leče
      const dz = 'luc-zadaj-' + (s < 0 ? 'levo' : 'desno');
      B.kvader(odsevnik, 'zadaj', dz, -3.006, 1.08, s * 0.88, 0.006, 0.12, 0.08);
      if (fino) for (let i = 0; i < 4; i++) B.kvader(odsevnik, 'zadaj', dz, -3.009, 1.04 + i * 0.026, s * 0.88, 0.003, 0.004, 0.07);   // optika leče
    }

    /* keson: rebrast pod, kljuke za vezanje, notranja stran stranic in vrat, tečaji in zatiča vrat */
    B.kvader(plast, 'zadaj', null, -1.86, 0.66, 0, 2.12, 0.02, 1.86);
    for (let i = 0; i < 7; i++) B.kvader(plast, 'zadaj', null, -1.86, 0.68, -0.78 + i * 0.26, 2.1, 0.02, 0.05);
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno';
      for (const x of [-0.95, -2.75]) B.obroc(alu, c, null, x, 0.9, s * 0.92, 0.03, 0.006, 'x', 10);   // kljuke za vezanje
      B.kvader(plast, c, null, -1.86, 1.0, s * 0.95, 2.1, 0.62, 0.02);   // notranja stran boka
      B.kvader(lito, c, null, -1.86, 0.84, s * 0.94, 0.5, 0.24, 0.08);   // ohišje kolesa v kesonu
      B.valj(jeklo, 'zadaj', 'odbijac-zadaj', -2.98, 0.7, s * 0.88, 0.02, 0.06, 'z', 8);   // tečaja vrat kesona
      B.kvader(alu, 'zadaj', null, -2.95, 1.28, s * 0.96, 0.04, 0.03, 0.03);   // zatiča
    }
    B.kvader(plast, 'zadaj', null, -2.95, 0.98, 0, 0.02, 0.6, 1.88);   // notranja stran vrat kesona
    B.kvader(alu, 'zadaj', null, -3.01, 1.22, 0, 0.012, 0.04, 0.22);   // ročaj vrat kesona
    B.kvader(jeklo, 'zadaj', 'odbijac-zadaj', -2.97, 0.5, 0, 0.12, 0.08, 0.1); B.kvader(jeklo, 'zadaj', 'odbijac-zadaj', -3.02, 0.5, 0, 0.04, 0.06, 0.06);   // (v obrisu dirkalnega avta)   // sprejemnik vlečne kljuke
    B.kvader(jeklo, 'zadaj', 'odbijac-zadaj', -3.03, 0.62, 0, 0.04, 0.04, 0.3);   // stopnica v odbijaču

    /* kabina: armatura z zaslonom, volan, pedala, sedeži s pasovi, sredinska konzola s stikali */
    const ix = 0.95;
    B.kvader(plast, 'streha', null, ix + 0.2, 1.22, 0, 0.42, 0.14, 1.86);   // armaturna plošča
    B.kvader(tkanina, 'streha', null, ix + 0.38, 1.3, 0, 0.32, 0.03, 1.8);   // vrh armature
    B.kvader(zaslon, 'streha', null, ix - 0.02, 1.36, -0.42, 0.012, 0.11, 0.3, [0, 0, -0.2]);   // merilnik za volanom
    B.kvader(zaslon, 'streha', null, ix - 0.03, 1.3, 0.0, 0.012, 0.26, 0.4, [0, 0, -0.25]);   // osrednji zaslon
    B.kvader(plast, 'streha', null, 0.35, 0.94, 0, 1.0, 0.16, 0.26);   // sredinska konzola
    if (fino) for (let i = 0; i < 6; i++) B.kvader(alu, 'streha', null, ix - 0.05, 1.13, -0.15 + i * 0.06, 0.02, 0.018, 0.04, [0, 0, -0.3]);   // stikala pod zaslonom
    for (let i = 0; i < 2; i++) B.valj(alu, 'streha', null, 0.6 + i * 0.12, 1.03, 0.06, 0.02, 0.015, 'y', 10);   // vrtljiva gumba na konzoli
    B.kos(plast, 'streha', null, new THREE.TorusGeometry(0.19, 0.018, 8, seg).rotateY(Math.PI / 2), [ix - 0.25, 1.22, -0.42], [0, 0, -0.42]);   // volan (levo)
    B.kvader(plast, 'streha', null, ix - 0.25, 1.22, -0.42, 0.03, 0.06, 0.34, [0, 0, -0.42]); B.valj(plast, 'streha', null, ix - 0.13, 1.16, -0.42, 0.025, 0.24, 'x', 10);   // prečka in drog
    if (fino) for (const zz of [-0.5, -0.34]) B.kvader(alu, 'streha', null, ix - 0.26, 1.22, zz, 0.012, 0.03, 0.03, [0, 0, -0.42]);   // stikala na volanu
    for (const [zz, w] of [[-0.48, 0.05], [-0.34, 0.09]]) B.kvader(alu, 'streha', null, ix + 0.05, 0.72, zz, 0.03, 0.1, w, [0, 0, 0.5]);   // pedala (pospeševanje, zavora)
    const sedez = (x, z, sir) => {
      B.kvader(tkanina, 'streha', null, x, 0.78, z, 0.5, 0.12, sir); B.kvader(tkanina, 'streha', null, x - 0.27, 1.12, z, 0.12, 0.62, sir, [0, 0, 0.14]);
      for (const b of [-1, 1]) B.kvader(tkanina, 'streha', null, x - 0.24, 1.1, z + b * (sir / 2 - 0.03), 0.14, 0.56, 0.06, [0, 0, 0.14]);   // bočni opori
      B.kvader(tkanina, 'streha', null, x - 0.33, 1.52, z, 0.1, 0.16, 0.26, [0, 0, 0.14]);   // vzglavnik
    };
    for (const s of [-1, 1]) { sedez(0.3, s * 0.42, 0.52);
      B.kos(pas, 'streha', null, new THREE.BoxGeometry(0.008, 0.72, 0.05), [-0.08, 1.15, s * (0.42 + 0.14)], [-s * 0.55, 0, 0.12]);   // diagonalni del pasu
      B.kvader(pas, 'streha', null, 0.08, 0.9, s * 0.42, 0.5, 0.008, 0.05, [0, 0, -0.1]);   // trebušni del
      B.kvader(alu, 'streha', null, 0.06, 0.88, s * 0.18, 0.05, 0.02, 0.03);   // zaponka
      B.kvader(plast, 'streha', null, -0.5, 1.64, s * 0.86, 0.04, 0.06, 0.03);   // pritrdišče pasu na stebričku
    }
    B.kvader(tkanina, 'streha', null, -0.4, 0.76, 0, 0.48, 0.12, 1.66); B.kvader(tkanina, 'streha', null, -0.65, 1.1, 0, 0.12, 0.62, 1.66, [0, 0, 0.1]);   // zadnja klop
    for (let i = 0; i < 3; i++) { B.kvader(tkanina, 'streha', null, -0.7, 1.5, -0.55 + i * 0.55, 0.1, 0.14, 0.24); B.kvader(pas, 'streha', null, -0.62, 1.2, -0.55 + i * 0.55 + 0.1, 0.008, 0.6, 0.05, [0.5, 0, 0]); }
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno', v = 'vrata-' + c;   // vrata od znotraj (ob vratih: izginejo z njimi)
      B.kvader(plast, c, v, 0.75, 1.0, s * (hw - 0.06), 1.4, 0.4, 0.03);   // obloga
      B.kvader(alu, c, v, 0.95, 1.12, s * (hw - 0.08), 0.12, 0.025, 0.02);   // notranja kljuka
      B.kvader(alu, c, v, 0.25, 1.2, s * (hw + 0.012), 0.16, 0.024, 0.008);   // ploska zunanja kljuka
      B.kvader(plast, c, v, 0.75, 1.27, s * (hw - 0.01), 1.46, 0.02, 0.03);   // tesnilo okna
      B.kvader(steklo, c, 'ogledalo-' + c, 1.47, 1.36, s * 1.06, 0.01, 0.1, 0.17);   // steklo ogledala
      B.kvader(plast, c, 'ogledalo-' + c, 1.47, 1.29, s * 0.99, 0.06, 0.03, 0.08);   // podnožje
      B.kvader(oranzno, c, 'ogledalo-' + c, 1.43, 1.32, s * 1.11, 0.02, 0.012, 0.09);   // smernik v ogledalu
    }

    /* streha in vetrobransko steklo: tesnila, brisalca, nosilca prtljage, tretja zavorna luč, kamera kesona */
    const vx0 = 1.63, vy0 = 1.31, vx1 = 0.92, vy1 = 1.9, ang = Math.atan2(vy1 - vy0, vx1 - vx0);
    for (const s of [-1, 1]) {
      B.kos(plast, 'spredaj', null, new THREE.BoxGeometry(Math.hypot(vx1 - vx0, vy1 - vy0), 0.02, 0.02), [(vx0 + vx1) / 2, (vy0 + vy1) / 2, s * 0.9], [0, 0, ang]);   // tesnilo ob stebričku A
      B.kos(reza, 'spredaj', null, new THREE.BoxGeometry(0.62, 0.012, 0.012), [vx0 - 0.04, vy0 + 0.03, s * 0.35], [0, s * 0.18, 0]);   // metlica brisalca
      B.kvader(reza, 'spredaj', null, vx0 + 0.02, vy0 + 0.02, s * 0.62, 0.04, 0.03, 0.03);   // os brisalca
    }
    B.kvader(plast, 'spredaj', null, vx0 + 0.04, vy0 - 0.01, 0, 0.1, 0.01, 1.9);   // rešetka pod vetrobranskim steklom
    if (fino) for (let i = 0; i < 24; i++) B.kvader(reza, 'spredaj', null, vx0 + 0.04, vy0 - 0.004, -0.92 + i * 0.08, 0.08, 0.004, 0.01);
    B.kvader(odsevnik, 'zadaj', null, -0.76, 1.84, 0, 0.02, 0.03, 0.4);   // tretja zavorna luč nad zadnjim oknom
    B.kvader(plast, 'zadaj', null, -0.76, 1.79, 0.26, 0.04, 0.04, 0.05);   // kamera za keson
    B.kvader(plast, 'zadaj', null, -0.78, 1.55, 0, 0.02, 0.48, 1.6);   // tesnilo zadnjega okna
    for (const s of [-1, 1]) for (const x of [-0.5, 0.55]) B.kvader(lito, 'streha', null, x, 1.95, s * 0.78, 0.06, 0.04, 0.06);   // nosilca strešnih letev
    B.kvader(plast, 'streha', null, 0.1, 1.86, 0, 1.4, 0.01, 1.7);   // strop
    B.kvader(plast, 'streha', null, 0.85, 1.82, -0.25, 0.04, 0.08, 0.2); B.kvader(plast, 'streha', null, 0.85, 1.82, 0.25, 0.04, 0.08, 0.2);   // senčnika
    B.kvader(plast, 'streha', null, 0.88, 1.78, 0, 0.06, 0.05, 0.1); B.kvader(plast, 'streha', null, 0.86, 1.77, 0, 0.01, 0.04, 0.2);   // notranje ogledalo
    return B.konec();
  };
})();
