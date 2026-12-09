/* Garaža: podrobni model avta kolibri (vzorec za druge avte; pogodba: docs/garaza-detajl.md).
   Mali japonski hot hatch iz 90-ih: prečni trivaljnik s turbom spredaj, pogon spredaj, spredaj diski, zadaj bobni, štirje sedeži, volan levo.
   Koordinate avta: x naprej, y gor, levo je −z. Mere iz definicije avta (ctx.car, kot jo pozna jedro): medosje a + b, polmer kolesa rw, širina wid.
   Brez logotipov in napisov; nič črnega (gume in notranjost temno sive). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.kolibri = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 20 : 10;
    const xf = ph.a, xr = -ph.b, rw = ph.rw, zk = ph.wid / 2 - 0.0925;   // osi in sredina kolesa po širini
    const jeklo = B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito = B.mat('lito', 0x6d7278, { sijaj: 25 }), alu = B.mat('alu', 0xc3c8cf, { sijaj: 90 }), guma = B.mat('guma', 0x3b3e43),
      tkanina = B.mat('tkanina', 0x4b5058), plast = B.mat('plast', 0x45494f, { sijaj: 12 }), rdece = B.mat('rdece', 0xb5332b, { sijaj: 40 }), baker = B.mat('baker', 0xb07a45, { sijaj: 50 }),
      reza = B.mat('reza', 0x4a4e55), oranzno = B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }), odsevnik = B.mat('odsevnik', 0xc8362c, { sijaj: 80, sveti: 0x300400 }),
      krom = B.mat('krom', 0xd9dde2, { sijaj: 120 });

    /* zavore: spredaj zračeni diski s čeljustjo, zadaj bobni (del 'kolo-N': skrije se z odtrganim kolesom) */
    for (let k = 0; k < 4; k++) { const spredaj = k < 2, s = k % 2 ? 1 : -1, x = spredaj ? xf : xr, z = s * (zk - 0.045), d = 'kolo-' + k;
      if (spredaj) {
        B.valj(jeklo, null, d, x, rw, z, 0.118, 0.008, 'z', seg); B.valj(jeklo, null, d, x, rw, z - s * 0.014, 0.118, 0.008, 'z', seg);   // dve plošči diska
        B.valj(lito, null, d, x, rw, z - s * 0.007, 0.105, 0.008, 'z', seg);   // rebra med njima
        B.valj(lito, null, d, x, rw, z + s * 0.012, 0.062, 0.03, 'z', seg);   // klobuk diska
        B.kvader(rdece, null, d, x - 0.095, rw + 0.035, z - s * 0.007, 0.05, 0.11, 0.052, [0, 0, -0.35]);   // čeljust zadaj zgoraj
      } else {
        B.valj(lito, null, d, x, rw, z - s * 0.01, 0.092, 0.05, 'z', seg);   // boben
        if (fino) for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; B.kvader(lito, null, d, x + Math.cos(t) * 0.094, rw + Math.sin(t) * 0.094, z - s * 0.01, 0.006, 0.012, 0.044, [0, 0, t + Math.PI / 2]); }   // hladilna rebra
      }
      for (let i = 0; i < 4; i++) { const t = i / 4 * Math.PI * 2 + 0.4; B.valj(krom, null, d, x + Math.cos(t) * 0.05, rw + Math.sin(t) * 0.05, z + s * 0.03, 0.007, 0.012, 'z', 6); }   // kolesne matice
    }

    /* motorni prostor (pod pokrovom: brez oznake dela, vidi se, ko pokrova ni) */
    const mx = xf + 0.08, my = 0.56;
    B.kvader(lito, 'spredaj', null, mx, my, -0.06, 0.26, 0.26, 0.46);   // blok trivaljnika, prečno
    B.kvader(alu, 'spredaj', null, mx, my + 0.16, -0.06, 0.2, 0.06, 0.44);   // pokrov ventilov
    for (let i = 0; i < 3; i++) B.valj(reza, 'spredaj', null, mx, my + 0.195, -0.2 + i * 0.14, 0.016, 0.012, 'y', 8);   // tuljave
    B.kvader(lito, 'spredaj', null, mx, my - 0.06, 0.27, 0.24, 0.22, 0.2);   // menjalnik ob motorju
    B.valj(lito, 'spredaj', null, mx - 0.19, my + 0.04, 0.02, 0.055, 0.07, 'z', 12); B.valj(baker, 'spredaj', null, mx - 0.19, my + 0.04, -0.05, 0.05, 0.06, 'z', 12);   // turbo: kompresor in turbina
    for (let i = 0; i < 3; i++) B.valj(baker, 'spredaj', null, mx - 0.13, my + 0.02, -0.2 + i * 0.14, 0.014, 0.1, 'x', 6);   // izpušni kolektor
    B.kvader(alu, 'spredaj', null, mx + 0.02, my + 0.235, 0.02, 0.2, 0.045, 0.3);   // hladilnik polnilnega zraka nad motorjem
    if (fino) for (let i = 0; i < 9; i++) B.kvader(reza, 'spredaj', null, mx + 0.02, my + 0.259, -0.11 + i * 0.0325, 0.19, 0.003, 0.006);
    B.kvader(plast, 'spredaj', null, mx + 0.02, my + 0.12, 0.3, 0.18, 0.12, 0.16);   // zračni filter
    B.kvader(plast, 'spredaj', null, mx - 0.05, my + 0.08, -0.4, 0.17, 0.15, 0.12); B.valj(krom, 'spredaj', null, mx - 0.09, my + 0.165, -0.4, 0.01, 0.02, 'y', 6); B.valj(krom, 'spredaj', null, mx - 0.01, my + 0.165, -0.4, 0.01, 0.02, 'y', 6);   // akumulator s poloma
    B.kvader(alu, 'spredaj', null, xf + 0.37, 0.52, 0, 0.03, 0.3, 0.6);   // hladilnik vode
    if (fino) for (let i = 0; i < 14; i++) B.kvader(reza, 'spredaj', null, xf + 0.387, 0.52, -0.28 + i * 0.043, 0.002, 0.28, 0.006);
    B.valj(plast, 'spredaj', null, xf + 0.34, 0.52, 0.05, 0.11, 0.02, 'x', 14);   // ventilator
    B.valj(plast, 'spredaj', null, mx - 0.1, my + 0.2, 0.36, 0.035, 0.07, 'y', 10);   // posoda hladilne tekočine
    for (const s of [-1, 1]) B.valj(lito, 'spredaj', null, xf, my + 0.17, s * 0.5, 0.045, 0.03, 'y', 10);   // vrhova vzmetnih nog

    /* notranjost (vidi se skozi odprtino vrat, ko jih ni): armatura in pod s streho, sedeža s svojim bokom */
    const NS = 'streha';
    B.kvader(plast, NS, null, -0.3, 0.3, 0, 1.75, 0.02, 1.16);   // pod
    B.kvader(plast, NS, null, 0.62, 0.74, 0, 0.2, 0.16, 1.2);   // armaturna plošča
    B.kvader(reza, NS, null, 0.55, 0.8, -0.32, 0.06, 0.07, 0.26);   // ohišje merilnikov
    for (let i = 0; i < 3; i++) B.valj(alu, NS, null, 0.522, 0.8, -0.4 + i * 0.08, 0.026, 0.006, 'x', 14);   // obroči merilnikov
    B.kvader(plast, NS, null, 0.1, 0.38, 0, 0.7, 0.14, 0.14);   // sredinska konzola
    for (let i = 0; i < 4; i++) B.kvader(alu, NS, null, 0.515, 0.7, -0.09 + i * 0.06, 0.012, 0.018, 0.03);   // stikala na sredini armature
    for (let i = 0; i < 3; i++) B.valj(alu, NS, null, 0.52, 0.645, -0.06 + i * 0.06, 0.016, 0.014, 'x', 10);   // gumbi gretja
    for (const s of [-1, 1]) B.kvader(reza, NS, null, 0.535, 0.76, s * 0.5, 0.02, 0.05, 0.08);   // zračnika ob straneh
    B.valj(krom, NS, null, 0.18, 0.5, 0, 0.008, 0.14, 'y', 6); B.valj(reza, NS, null, 0.18, 0.58, 0, 0.022, 0.03, 'y', 8);   // prestavna ročica
    B.kvader(reza, NS, null, -0.05, 0.47, 0, 0.16, 0.03, 0.04, [0, 0, 0.25]);   // ročna zavora
    B.kos(reza, NS, null, new THREE.TorusGeometry(0.165, 0.014, 6, seg).rotateY(Math.PI / 2), [0.44, 0.82, -0.32], [0, 0, -0.38]);   // volan (levo)
    B.kvader(reza, NS, null, 0.445, 0.82, -0.32, 0.02, 0.05, 0.3, [0, 0, -0.38]); B.valj(reza, NS, null, 0.52, 0.79, -0.32, 0.02, 0.16, 'x', 8);   // prečka in drog volana
    for (let i = 0; i < 3; i++) B.kvader(alu, NS, null, 0.6, 0.38, -0.42 + i * 0.1, 0.05, 0.012, 0.05, [0, 0, 0.5]);   // stopalke
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno', z = s * 0.32;   // sprednja sedeža: sedalo, naslon z bočnima oporama, vzglavnik, pas
      B.kvader(tkanina, c, null, 0.02, 0.44, z, 0.46, 0.1, 0.44); B.kvader(tkanina, c, null, -0.24, 0.72, z, 0.1, 0.52, 0.42, [0, 0, 0.16]);
      for (const b of [-1, 1]) { B.kvader(rdece, c, null, 0.02, 0.48, z + b * 0.2, 0.42, 0.1, 0.05); B.kvader(rdece, c, null, -0.215, 0.7, z + b * 0.2, 0.09, 0.42, 0.05, [0, 0, 0.16]); }
      B.kvader(tkanina, c, null, -0.3, 1.04, z, 0.08, 0.14, 0.22, [0, 0, 0.16]);
      B.kos(reza, c, null, new THREE.BoxGeometry(0.004, 0.62, 0.045), [-0.17, 0.73, z + s * 0.1], [0.62 * s, 0, 0.16]);   // trotočkovni pas čez naslon
      B.kvader(alu, c, null, 0.02, 0.5, z - s * 0.24, 0.04, 0.03, 0.02);   // zaponka pasu
    }
    B.kvader(tkanina, NS, null, -0.72, 0.44, 0, 0.4, 0.1, 1.06); B.kvader(tkanina, NS, null, -0.95, 0.7, 0, 0.1, 0.46, 1.06, [0, 0, 0.2]);   // zadnja klop
    B.kvader(plast, NS, null, -1.28, 0.62, 0, 0.5, 0.02, 1.08);   // polica prtljažnika
    B.kvader(plast, NS, null, 0.25, 1.12, 0, 0.05, 0.05, 0.16);   // notranje ogledalo

    /* vzmetenje: vijačne vzmeti in blažilniki ob kolesih (ostanejo, ko kolo odpade) */
    for (let k = 0; k < 4; k++) { const sp = k < 2, s = k % 2 ? 1 : -1, x = sp ? xf : xr, c = s < 0 ? 'levo' : 'desno', zv = s * (zk - 0.2);
      B.valj(jeklo, c, null, x, rw + 0.2, zv, 0.014, 0.34, 'y', 8);   // blažilnik
      if (fino) for (let i = 0; i < 6; i++) B.kos(rdece, c, null, new THREE.TorusGeometry(0.05, 0.007, 5, 12).rotateX(Math.PI / 2), [x, rw + 0.1 + i * 0.035, zv]);   // vzmet
      B.kvader(lito, c, null, x, rw - 0.02, s * (zk - 0.35), 0.06, 0.03, 0.34);   // spodnja roka
    }

    /* brisalca: metlici ima že osnovni model (ležita na steklu, x 0,86–0,815); tu samo osi na pregradni steni in ročici do sredine metlic.
       Volan levo: osi na levem koncu vsake metlice, konici v mirovanju kažeta v desno. */
    for (const z0 of [-0.3, 0.22]) { const zs = z0 - 0.22;
      B.valj(reza, 'spredaj', null, 0.885, 0.93, zs, 0.014, 0.03, 'y', 8);   // os
      B.kvader(reza, 'spredaj', null, 0.861, 0.946, zs + 0.11, 0.008, 0.006, 0.225, [0, -0.213, 0]);   // ročica
    }

    /* izpuh: ena cev zadaj desno, lonec pod zadkom */
    B.valj(jeklo, 'zadaj', null, xr - 0.2, 0.24, 0.1, 0.08, 0.36, 'z', 12); B.valj(jeklo, 'zadaj', null, xr - 0.46, 0.235, 0.36, 0.024, 0.2, 'x', 10); B.valj(krom, 'zadaj', null, xr - 0.555, 0.235, 0.36, 0.03, 0.05, 'x', 12);

    /* reže med ploščami in kljuke (tanke temno sive letve tik nad pločevino) */
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno', z = s * 0.738, v = 'vrata-' + c;
      B.kvader(reza, c, null, 0.78, 0.62, z, 0.008, 0.46, 0.004); B.kvader(reza, c, null, -0.2, 0.62, z, 0.008, 0.46, 0.004);   // sprednji in zadnji rob vrat
      B.kvader(reza, c, null, 0.29, 0.39, z, 0.98, 0.008, 0.004);   // spodnji rob
      B.kvader(krom, c, v, -0.08, 0.79, z + s * 0.006, 0.1, 0.022, 0.012);   // kljuka
      B.kvader(oranzno, c, null, 0.98, 0.66, z + s * 0.002, 0.05, 0.024, 0.008);   // bočni smernik
      B.kvader(reza, c, null, -0.62, 0.86, z - s * 0.012, 0.09, 0.012, 0.004);   // loputa za gorivo (desno) / rob zadnjega boka
    }
    /* zadaj: odsevnika v odbijaču */
    for (const s of [-1, 1]) B.kvader(odsevnik, 'zadaj', 'odbijac-zadaj', xr - 0.545, 0.4, s * 0.5, 0.006, 0.03, 0.12);
    return B.konec();
  };
})();
