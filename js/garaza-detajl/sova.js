/* Garaža: podrobni model avta sova (pogodba: docs/garaza-detajl.md; vzorec kolibri.js, mroz.js).
   Dirkalna barchetta iz 50-ih: cevni lestvični okvir, vrstni šestvaljnik spredaj (uplinjači in izpušni kolektor na isti, levi strani),
   spredaj dvojna prečna vodila z vijačno vzmetjo in ročičnim blažilnikom, zadaj toga prema na listnatih vzmeteh; žična kolesa s centralno
   matico na ušesih in rebrasti bobnasti zavori (zavore na diske so na dirkalnikih te dobe šele prihajale). Odprta kabina: volan z lesenim
   obročem, okrogli merilniki, preklopniki na ploskvi, ročna zavora ob sedežu, medenični pas. Brez brisalcev (nizek vetrobran pred voznikom
   jih nima); usnjeni jermeni čez pokrov motorja, rezervno kolo v repu. Koordinate avta: x naprej, y gor, levo je −z; mere iz ctx.car. */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.sova = function (THREE, ctx) {
    const B = GarazaOsnova.gradnik(THREE), ph = ctx.car.phys || ctx.car, fino = ctx.kakovost !== 'nizka', seg = fino ? 24 : 12;
    const xf = ph.a, xr = -ph.b, rw = ph.rw, zk = ph.wid / 2 - 0.145;   // osi; sredina kolesa po širini (0.72)
    const jeklo = B.mat('jeklo', 0x9097a0, { sijaj: 60 }), lito = B.mat('lito', 0x7a7f86, { sijaj: 25 }), alu = B.mat('alu', 0xc4c9cf, { sijaj: 90 }),
      krom = B.mat('krom', 0xe4e8ee, { sijaj: 140 }), usnje = B.mat('usnje', 0x9a5a36, { sijaj: 30 }), les = B.mat('les', 0xa8743e, { sijaj: 70 }),
      plast = B.mat('plast', 0x52565c, { sijaj: 10 }), reza = B.mat('reza', 0x40444a), baker = B.mat('baker', 0xb8763e, { sijaj: 80 }),
      stevec = B.mat('stevec', 0xece4cc, { sijaj: 60, sveti: 0x1a1810 }), pas = B.mat('pas', 0x8a8070),
      svetla = B.mat('svetla', 0xf2f0e4, { sijaj: 130, sveti: 0x4a4838 }), odsevnik = B.mat('odsevnik', 0xc8362c, { sijaj: 90, sveti: 0x300400 }),
      steklo = B.mat('steklo', 0xc8d4dc, { sijaj: 130, prosojno: 0.45 });
    // palica med točkama p in q (cevi, napere, kolektor)
    const V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    const palica = (m, c, d, p, q, r, n) => { V.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const L = V.length(), g = new THREE.CylinderGeometry(r, r, L, n || 6);
      g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, V.normalize()))); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); return B.kos(m, c, d, g); };

    /* kolesa (del 'kolo-N'): žice v dveh ravninah (prepleteno od pesta do platišča), centralna matica z ušesoma, rebrasti zavorni boben */
    for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1, x = k < 2 ? xf : xr, z = s * zk, d = 'kolo-' + k, rp = 0.2, n = fino ? 36 : 16;
      for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, t2 = t + (i % 2 ? 0.35 : -0.35), zi = z + s * (i % 3 === 0 ? 0.035 : -0.03);
        palica(jeklo, null, d, [x + Math.cos(t) * 0.05, rw + Math.sin(t) * 0.05, zi], [x + Math.cos(t2) * rp, rw + Math.sin(t2) * rp, z + s * 0.005], 0.0035, 4); }
      B.valj(krom, null, d, x, rw, z + s * 0.02, 0.055, 0.09, 'z', 12);   // pesto (pod žicami)
      B.valj(krom, null, d, x, rw, z + s * 0.07, 0.04, 0.03, 'z', 8);   // centralna matica
      B.kvader(krom, null, d, x, rw, z + s * 0.08, 0.2, 0.03, 0.016, [0, 0, 0.3]);   // ušesi za kladivo
      B.valj(lito, null, d, x, rw, z - s * 0.04, 0.15, 0.05, 'z', seg);   // zavorni boben
      if (fino) for (let i = 0; i < 4; i++) B.obroc(lito, null, d, x, rw, z - s * (0.022 + i * 0.012), 0.153, 0.005, 'z', seg);   // hladilna rebra
      B.valj(jeklo, null, d, x, rw, z - s * 0.072, 0.145, 0.008, 'z', seg);   // ščitna plošča zavore
    }

    /* okvir in vzmetenje: dve glavni cevi, prečke; spredaj prečna vodila, vzmet, ročični blažilnik; zadaj prema na listnatih vzmeteh */
    for (const s of [-1, 1]) { const c = s < 0 ? 'levo' : 'desno', zv = s * 0.4;
      palica(jeklo, c, null, [xf + 0.45, 0.2, zv], [xr - 0.5, 0.22, zv], 0.035, 8);   // glavna cev okvirja
      for (const y of [rw - 0.1, rw + 0.1]) for (const dx of [-0.14, 0.14]) palica(jeklo, c, null, [xf + dx, y, s * 0.36], [xf, y, s * (zk - 0.12)], 0.016);   // prečni vodili
      B.valj(lito, c, null, xf - 0.02, rw + 0.07, s * 0.46, 0.035, 0.2, 'y', 8);   // vijačna vzmet (jedro) …
      if (fino) for (let i = 0; i < 4; i++) B.obroc(jeklo, c, null, xf - 0.02, rw + i * 0.045, s * 0.46, 0.05, 0.007, 'y', 10);   // … in njeni zavoji
      B.kvader(lito, c, null, xf + 0.02, rw + 0.2, s * 0.43, 0.1, 0.08, 0.08);   // ročični blažilnik na okvirju
      for (let i = 0; i < 5; i++) B.kvader(jeklo, c, null, xr, rw - 0.05 + i * 0.012, s * 0.55, 1.0 - i * 0.16, 0.01, 0.06);   // listnata vzmet (pet listov)
      palica(jeklo, c, null, [xr + 0.5, rw - 0.05, s * 0.55], [xr + 0.55, rw + 0.05, s * 0.55], 0.02); palica(jeklo, c, null, [xr - 0.5, rw - 0.05, s * 0.55], [xr - 0.56, rw - 0.12, s * 0.55], 0.012);   // nosilec in uhelj vzmeti
      B.kvader(lito, c, null, xr + 0.12, rw + 0.14, s * 0.5, 0.1, 0.08, 0.08);   // zadnji ročični blažilnik
      B.kvader(reza, c, null, 0.25, 0.5, s * 0.812, 0.006, 0.6, 0.004); B.kvader(reza, c, null, -0.57, 0.5, s * 0.812, 0.006, 0.6, 0.004);   // reži vrat
    }
    for (const x of [xf + 0.3, xf - 0.35, 0.0, xr + 0.35]) palica(jeklo, 'spredaj', null, [x, 0.2, -0.4], [x, 0.2, 0.4], 0.028, 8);   // prečke okvirja
    B.kvader(lito, 'zadaj', null, xr, rw, 0, 0.09, 0.09, 2 * zk - 0.16);   // ohišje preme
    B.valj(lito, 'zadaj', null, xr, rw, 0, 0.13, 0.16, 'x', 14); B.valj(lito, 'zadaj', null, xr + 0.12, rw, 0, 0.05, 0.12, 'x', 8);   // diferencial in vrat kardana
    palica(jeklo, 'zadaj', null, [xr + 0.17, rw, 0], [0.4, 0.26, 0], 0.03, 8);   // kardanska gred
    B.valj(lito, 'spredaj', null, 0.25, 0.27, 0, 0.1, 0.36, 'x', 12);   // menjalnik (pod tunelom)

    /* motorni prostor (brez dela: viden, ko manjka pokrov): pokrov odmične gredi, uplinjači z lijaki, kolektor 6-v-2-v-1, hladilnik */
    B.kvader(alu, 'spredaj', null, 0.85, 0.53, 0, 0.74, 0.05, 0.22);   // pokrov ventilov (polirano lito aluminij)
    if (fino) for (let i = 0; i < 6; i++) B.kvader(alu, 'spredaj', null, 0.55 + i * 0.12, 0.565, 0, 0.012, 0.012, 0.2);   // rebra na pokrovu
    for (let i = 0; i < 6; i++) B.valj(alu, 'spredaj', null, 0.55 + i * 0.12, 0.575, 0.08, 0.014, 0.03, 'y', 8);   // matice pokrova
    for (const x of [0.62, 0.85, 1.08]) { B.kvader(alu, 'spredaj', null, x, 0.5, -0.2, 0.16, 0.08, 0.08);   // uplinjač z dvema grloma
      for (const dx of [-0.04, 0.04]) B.valj(krom, 'spredaj', null, x + dx, 0.6, -0.26, 0.03, 0.08, 'y', 10, 0.04);   // lijaka
      B.valj(alu, 'spredaj', null, x, 0.54, -0.13, 0.025, 0.05, 'y', 8); }   // plovna komora
    palica(jeklo, 'spredaj', null, [0.55, 0.5, -0.12], [1.15, 0.5, -0.12], 0.006, 4);   // drog plina
    for (let i = 0; i < 6; i++) { const x = 0.52 + i * 0.13, xs = i < 3 ? 0.7 : 0.96;   // izpušne cevi: trije v enega, nato oba v eno
      palica(jeklo, 'levo', null, [x, 0.36, -0.2], [x, 0.3, -0.38], 0.02); palica(jeklo, 'levo', null, [x, 0.3, -0.38], [xs, 0.2, -0.52], 0.02); }
    palica(jeklo, 'levo', null, [0.7, 0.2, -0.52], [0.4, 0.2, -0.72], 0.032, 8); palica(jeklo, 'levo', null, [0.96, 0.2, -0.52], [0.4, 0.2, -0.72], 0.032, 8);
    B.kos(alu, 'levo', null, new THREE.CylinderGeometry(0.055, 0.055, 0.6, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.atan2(0.1, 0.8)), [0.0, 0.215, -0.79]);   // toplotni ščit nad izpuhom (preluknjan)
    if (fino) for (let i = 0; i < 10; i++) B.valj(reza, 'levo', null, -0.24 + i * 0.05, 0.27, -0.765 - i * 0.006, 0.008, 0.004, 'y', 6);
    B.valj(alu, 'levo', null, -0.47, 0.2, -0.845, 0.045, 0.08, 'x', 12);   // konec izpušne cevi
    B.kvader(lito, 'spredaj', null, 0.85, 0.26, 0.2, 0.5, 0.1, 0.04);   // zaganjač in dinamo na desni
    B.valj(lito, 'spredaj', null, 1.12, 0.42, 0.2, 0.05, 0.14, 'x', 10);
    B.valj(lito, 'spredaj', null, 0.62, 0.36, 0.24, 0.045, 0.12, 'y', 10);   // oljni filter
    B.valj(lito, 'spredaj', null, 1.28, 0.38, 0, 0.06, 0.04, 'x', 12);   // jermenica
    if (fino) for (let i = 0; i < 4; i++) B.kvader(jeklo, 'spredaj', null, 1.36, 0.42, 0, 0.012, 0.3, 0.03, [i * Math.PI / 4, 0, 0]);   // ventilator
    B.kvader(baker, 'spredaj', null, 1.8, 0.4, 0, 0.06, 0.32, 0.66);   // hladilnik (bakreno satje)
    if (fino) for (let i = 0; i < 12; i++) B.kvader(lito, 'spredaj', null, 1.77, 0.4, -0.3 + i * 0.055, 0.004, 0.3, 0.004);
    B.kvader(baker, 'spredaj', null, 1.8, 0.6, 0, 0.08, 0.06, 0.6); B.valj(krom, 'spredaj', null, 1.8, 0.65, 0.18, 0.03, 0.03, 'y', 10);   // zgornji rezervoar in čep
    palica(plast, 'spredaj', null, [1.76, 0.56, -0.05], [1.2, 0.52, 0], 0.028, 8); palica(plast, 'spredaj', null, [1.76, 0.24, 0.05], [1.3, 0.3, 0.06], 0.028, 8);   // gumijasti cevi
    B.kvader(lito, 'spredaj', null, 1.0, 0.22, 0.42, 0.22, 0.18, 0.16); B.valj(krom, 'spredaj', null, 0.95, 0.32, 0.42, 0.012, 0.02, 'y', 6);   // akumulator in sponka
    for (const s of [-1, 1]) palica(baker, 'spredaj', null, [0.5, 0.55, s * 0.06], [0.12, 0.62, s * 0.3], 0.006, 4);   // bakrene cevke merilnikov do ploskve

    /* rešetka v ovalnih ustih (del odbijača): satje iz pokončnih in vodoravnih letvic, obrobljeno s krom obročem */
    const mx = 1.975, my = 0.415, ma = 0.33, mb = 0.12;
    for (let i = -7; i <= 7; i++) { const z = i * ma / 7.5, h = 2 * mb * Math.sqrt(Math.max(0, 1 - (z / ma) ** 2)); if (h > 0.02) B.kvader(krom, 'spredaj', 'odbijac-spredaj', mx, my, z, 0.04, h, 0.006); }
    for (let i = -3; i <= 3; i++) { const y = i * mb / 3.5, w = 2 * ma * Math.sqrt(Math.max(0, 1 - (y / mb) ** 2)); if (w > 0.02) B.kvader(krom, 'spredaj', 'odbijac-spredaj', mx, my + y, 0, 0.04, 0.006, w); }
    { const g = new THREE.TorusGeometry(1, 0.012, 6, 32); g.scale(1, 1, 1); g.rotateY(Math.PI / 2); g.scale(1, mb, ma); B.kos(krom, 'spredaj', 'odbijac-spredaj', g, [mx + 0.01, my, 0]); }
    for (const s of [-1, 1]) B.valj(jeklo, 'spredaj', 'odbijac-spredaj', 1.94, 0.24, s * 0.3, 0.025, 0.12, 'x', 8);   // vlečni oči pod nosom

    /* luči: spredaj krom obroč, globok odsevnik in steklo z vzorcem; zadaj krom obroba, rdeče steklo in odsevni gumb */
    for (const s of [-1, 1]) { const st = s < 0 ? 'levo' : 'desno', c = s < 0 ? 'levo' : 'desno', dl = 'luc-spredaj-' + st, dz = 'luc-zadaj-' + st;
      B.obroc(krom, 'spredaj', dl, 1.89, 0.645, s * 0.54, 0.092, 0.01, 'x', seg);   // obroč
      B.valj(krom, 'spredaj', dl, 1.85, 0.645, s * 0.54, 0.085, 0.07, 'x', seg, 0.04);   // odsevnik (paraboloid, poenostavljen v stožec)
      B.valj(svetla, 'spredaj', dl, 1.888, 0.645, s * 0.54, 0.085, 0.006, 'x', seg);   // steklo
      if (fino) for (let i = -3; i <= 3; i++) B.kvader(krom, 'spredaj', dl, 1.892, 0.645, s * 0.54 + i * 0.022, 0.003, 0.15 * Math.sqrt(1 - (i / 3.6) ** 2), 0.003);   // prelomni rebri stekla
      B.valj(svetla, 'spredaj', dl, 1.87, 0.645, s * 0.54, 0.016, 0.03, 'x', 8);   // žarnica
      B.obroc(krom, 'zadaj', dz, -1.99, 0.56, s * 0.42, 0.082, 0.009, 'x', seg);
      B.valj(odsevnik, 'zadaj', dz, -1.992, 0.56, s * 0.42, 0.075, 0.012, 'x', seg);
      B.valj(odsevnik, 'zadaj', dz, -1.998, 0.56, s * 0.42, 0.03, 0.006, 'x', 12);   // odsevni gumb v sredini
      /* ogledalo na nosilcu vetrobrana: steklo */
      B.valj(steklo, c, 'ogledalo-' + st, 0.1, 0.945, s * 0.675, 0.022, 0.004, 'x', 12);
      /* vrata: usnjena obloga z žepom, pašček za odpiranje od znotraj (na dirkalnikih ni zunanje kljuke), usnjen rob kabine */
      B.kvader(usnje, c, 'vrata-' + st, -0.16, 0.56, s * 0.73, 0.76, 0.34, 0.012);
      B.kvader(usnje, c, 'vrata-' + st, -0.2, 0.47, s * 0.725, 0.5, 0.1, 0.02);   // žep
      B.kvader(usnje, c, 'vrata-' + st, 0.0, 0.73, s * 0.72, 0.16, 0.02, 0.008);   // pašček
      B.kos(usnje, c, 'vrata-' + st, new THREE.CylinderGeometry(0.018, 0.018, 0.82, 8).rotateZ(Math.PI / 2), [-0.16, 0.81, s * 0.75]);   // obroba vrat (svaljek)
      /* zračniki za sprednjimi kolesi: letvice */
      for (let i = 0; i < 4; i++) B.kvader(krom, c, 'blatnik-' + st, 0.68 + i * 0.033, 0.52, s * 0.835, 0.006, 0.16, 0.012);
    }
    B.kos(usnje, 'streha', null, new THREE.CylinderGeometry(0.018, 0.018, 1.38, 8).rotateX(Math.PI / 2), [-0.7, 0.835, 0]);   // usnjena obroba kabine zadaj
    B.kos(usnje, 'streha', null, new THREE.CylinderGeometry(0.018, 0.018, 1.3, 8).rotateX(Math.PI / 2), [0.17, 0.81, 0]);   // in spredaj pod vetrobranom

    /* pokrov motorja: usnjena jermena s kovinskima zaponkama; vetrobran: krom nosilci in gumijasto tesnilo */
    for (const z of [-0.36, 0.36]) { B.kvader(usnje, 'spredaj', 'pokrov-motorja', 1.4, 0.83, z, 0.035, 0.012, 0.5, [0.35, 0, 0]); B.kvader(krom, 'spredaj', 'pokrov-motorja', 1.4, 0.84, z * 0.75, 0.05, 0.012, 0.04); }
    for (const s of [-1, 1]) for (const zz of [0.25, 0.62]) palica(krom, 'spredaj', 'steklo-spredaj', [0.26, 0.82, s * zz], [0.2, 0.9, s * zz * 0.97], 0.008);   // nosilci vetrobrana
    palica(krom, 'spredaj', 'steklo-spredaj', [0.258, 0.832, -0.64], [0.258, 0.832, 0.64], 0.009);   // krom letev ob vznožju

    /* kabina (cona streha): ploskev z merilniki, volan z lesenim obročem, prestavna ročica, ročna zavora, pedala, sedež, pas */
    B.kvader(alu, 'streha', null, -0.025, 0.62, -0.05, 0.008, 0.17, 1.0);   // obrnjena aluminijasta plošča ploskve
    for (const [z, r] of [[-0.42, 0.055], [-0.22, 0.055], [-0.32, 0.03], [0.0, 0.03], [0.09, 0.03]]) {   // obrati, hitrost; olje; voda, gorivo
      B.obroc(krom, 'streha', null, -0.03, 0.64, z, r + 0.004, 0.006, 'x', 16); B.valj(stevec, 'streha', null, -0.03, 0.64, z, r, 0.006, 'x', 16);
      B.kvader(krom, 'streha', null, -0.035, 0.64 + r * 0.3, z + r * 0.4, 0.003, r * 0.8, 0.004, [0.9, 0, 0]); }   // kazalec
    for (let i = 0; i < 5; i++) { B.valj(krom, 'streha', null, -0.035, 0.57, 0.18 + i * 0.05, 0.006, 0.03, 'x', 6); B.kvader(alu, 'streha', null, -0.05, 0.57, 0.18 + i * 0.05, 0.02, 0.004, 0.004); }   // preklopniki
    B.valj(stevec, 'streha', null, -0.035, 0.57, 0.45, 0.008, 0.01, 'x', 8);   // kontrolna lučka polnjenja
    palica(krom, 'streha', null, [0.05, 0.66, -0.32], [-0.08, 0.76, -0.32], 0.016, 8);   // volanski drog
    { const g = new THREE.TorusGeometry(0.19, 0.014, 8, seg * 2).rotateY(Math.PI / 2).rotateZ(-0.6); B.kos(les, 'streha', null, g, [-0.1, 0.78, -0.32]); }   // leseni obroč
    for (let i = 0; i < 3; i++) { const t = i / 3 * Math.PI * 2 + Math.PI / 2, ry = Math.sin(t) * 0.17, rz = Math.cos(t) * 0.17;
      palica(alu, 'streha', null, [-0.085, 0.77, -0.32], [-0.1 - ry * Math.sin(0.6), 0.78 + ry * Math.cos(0.6), -0.32 + rz], 0.008, 4); }   // tri preluknjane napere
    palica(krom, 'streha', null, [0.05, 0.2, -0.05], [-0.05, 0.42, -0.05], 0.01); B.valj(les, 'streha', null, -0.05, 0.44, -0.05, 0.025, 0.04, 'y', 10);   // prestavna ročica z leseno glavo
    palica(krom, 'streha', null, [-0.3, 0.18, -0.06], [-0.18, 0.32, -0.06], 0.009); B.kvader(krom, 'streha', null, -0.3, 0.19, -0.06, 0.12, 0.03, 0.02);   // ročna zavora (»fly-off«)
    for (const [z, h] of [[-0.42, 0.1], [-0.33, 0.1], [-0.25, 0.08]]) { palica(alu, 'streha', null, [0.32, 0.26, z], [0.26, 0.18 + h * 0.4, z], 0.008); B.kvader(alu, 'streha', null, 0.25, 0.18 + h * 0.4, z, 0.01, 0.06, 0.05, [0, 0, 0.4]); }   // sklopka, zavora, plin
    B.kvader(usnje, 'streha', null, -0.36, 0.3, -0.32, 0.46, 0.04, 0.42);   // sedalo
    for (const s of [-1, 1]) B.kvader(usnje, 'streha', null, -0.38, 0.38, -0.32 + s * 0.2, 0.42, 0.12, 0.04);   // stranska opora
    B.kvader(usnje, 'streha', null, -0.6, 0.55, -0.32, 0.05, 0.42, 0.4, [0, 0, 0.2]);   // naslon (prešit)
    if (fino) for (let i = 0; i < 4; i++) B.kvader(plast, 'streha', null, -0.575, 0.42 + i * 0.09, -0.32, 0.004, 0.006, 0.38, [0, 0, 0.2]);   // šivi
    for (const s of [-1, 1]) { palica(pas, 'streha', null, [-0.52, 0.27, -0.32 + s * 0.22], [-0.3, 0.42, -0.32 + s * 0.15], 0.02); }   // medenični pas (dvotočkovni)
    B.kvader(krom, 'streha', null, -0.3, 0.43, -0.32, 0.06, 0.05, 0.02);   // zaponka pasu
    B.kvader(plast, 'streha', null, -0.15, 0.17, -0.3, 0.8, 0.01, 0.5);   // gumijasta podloga na tleh
    B.kvader(plast, 'streha', null, -0.15, 0.26, 0, 0.9, 0.16, 0.18);   // tunel menjalnika (prekrit)

    /* rep: hitri čep goriva s tečajem, pod pokrovom prtljažnika rezervoar in rezervno žično kolo */
    B.valj(krom, 'zadaj', null, -1.52, 0.92, 0.36, 0.085, 0.02, 'y', seg); B.kvader(krom, 'zadaj', null, -1.52, 0.935, 0.36, 0.14, 0.015, 0.03);   // pokrov čepa in ročica
    B.kvader(krom, 'zadaj', null, -1.44, 0.92, 0.36, 0.03, 0.02, 0.06);   // tečaj
    B.kvader(alu, 'zadaj', null, -1.6, 0.55, 0, 0.5, 0.28, 0.9);   // rezervoar goriva (aluminij)
    palica(alu, 'zadaj', null, [-1.52, 0.69, 0.36], [-1.52, 0.9, 0.36], 0.04, 10);   // vrat rezervoarja
    for (const s of [-1, 1]) B.kvader(jeklo, 'zadaj', null, -1.6, 0.4, s * 0.38, 0.6, 0.02, 0.04);   // jermena rezervoarja
    B.obroc(plast, 'zadaj', null, -1.15, 0.5, 0, 0.27, 0.06, 'y', seg);   // rezervno kolo leže
    B.valj(krom, 'zadaj', null, -1.15, 0.5, 0, 0.2, 0.04, 'y', seg); if (fino) for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; palica(jeklo, 'zadaj', null, [-1.15 + Math.cos(t) * 0.05, 0.52, Math.sin(t) * 0.05], [-1.15 + Math.cos(t + 0.3) * 0.2, 0.5, Math.sin(t + 0.3) * 0.2], 0.0035, 4); }
    return B.konec();
  };
})();
