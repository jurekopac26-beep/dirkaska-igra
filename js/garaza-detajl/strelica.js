// Garaža, podrobni model: STRELICA (dirkalnik s cigarasto karoserijo, motor za voznikom). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['strelica'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: odprta kabina z usnjenim robom, lesen volan s tremi aluminijastimi kraki, gravirana armatura z velikim obratomerom, osrednje matice
// z ušesi, polni diski, usnjena jermena čez pokrov motorja, zaponke Dzus, mreža v ustih nosu, saje na koncih osmih izpušnih cevi.
(function () {
  'use strict';
  // ---- orodje (enako v vseh datotekah js/garaza-detajl/*.js; vsaka datoteka je samostojna) ----
  // Zbira geometrijo po ključu (material, cona, del) in jo na koncu združi: en klic risanja na ključ. Barve so v ogliščih.
  function orodje(THREE, ctx) {
    const sk = ctx.skoda || null, hi = ctx.kakovost !== 'nizka';
    let izb = 0; try { const q = /[?&]detajl=([123])/.exec(location.search); if (q) izb = +q[1]; } catch (_) {}   // ogled stopenj: garaza.html?detajl=1|2|3
    const st = hi ? (ctx.stopnja || izb || 2) : 1;                       // stopnja podrobnosti: 1 osnovna, 2 srednja, 3 polna
    const lost = (sk && sk.lost) || [], brezKolesa = (sk && sk.kolesa) || [];
    const cona = c => (sk && sk.cona && sk.cona[c]) || 0;
    // ctx.car je definicija avta (z look) ali model iz Core.MODELS (potem look poiščemo v VEHICLE_DEFS)
    const def = ctx.car.look ? ctx.car : (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).filter(d => d.id === ctx.car.id)[0];
    const secs = def.look.body.secs.map(s => s.slice()).sort((a, b) => a[0] - b[0]);
    const zbir = {}, T = { mat: 'mat', cona: 'streha', del: null, col: [0.5, 0.5, 0.5] };
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
    // prerez karoserije pri x (linearno med vrsticami look.body.secs): w, yb, ybelt, wt, yt, cr, tk
    function rez(x) {
      const n = secs.length; let i = 0; x = Math.max(secs[0][0], Math.min(secs[n - 1][0], x));
      while (i < n - 2 && x > secs[i + 1][0]) i++;
      const a = secs[i], b = secs[i + 1], t = (x - a[0]) / ((b[0] - a[0]) || 1), L = k => a[k] + (b[k] - a[k]) * t;
      const ta = a[8] == null ? 0.14 : a[8], tb = b[8] == null ? 0.14 : b[8];
      return { w: L(1), yb: L(2), ybelt: L(3), wt: L(4), yt: L(5), cr: L(6), tk: ta + (tb - ta) * t };
    }
    // točka na površini: bok(x, y, sd) na boku ali stebričku, vrh(x, z) na pokrovu, strehi
    function bok(x, y, sd, ven) {
      const r = rez(x), o = ven == null ? 0.004 : ven; let z;
      if (y <= r.ybelt) z = r.w; else z = r.w + (r.wt - r.w) * Math.min(1, (y - r.ybelt) / ((r.yt - r.ybelt) || 1));
      return V(x, y, sd * (z + o));
    }
    function vrh(x, z, ven) {
      const r = rez(x), a = Math.abs(z), k = Math.max(0, Math.min(1, (a - 0.38 * r.wt) / (0.62 * r.wt || 1)));
      return V(x, r.yt + r.cr * (1 - k) + (ven == null ? 0.004 : ven), z);
    }
    function nastavi(o) { Object.assign(T, o); return T; }
    function daj(geo, m) {
      const g = geo.index ? geo.toNonIndexed() : geo; if (m) g.applyMatrix4(m);
      const k = T.mat + '|' + T.cona + '|' + (T.del || ''), z = zbir[k] || (zbir[k] = { mat: T.mat, cona: T.cona, del: T.del, p: [], n: [], c: [] });
      const p = g.attributes.position.array, nn = g.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) { z.p.push(p[i], p[i + 1], p[i + 2]); z.n.push(nn[i], nn[i + 1], nn[i + 2]); z.c.push(T.col[0], T.col[1], T.col[2]); }
      geo.dispose(); if (g !== geo) g.dispose();
    }
    // kvader s središčem (x, y, z) in velikostjo (lx, ly, lz); rot = [rx, ry, rz] v radianih
    function kv(x, y, z, lx, ly, lz, rot) {
      const e = new THREE.Euler(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
      daj(new THREE.BoxGeometry(lx, ly, lz), M4.clone().compose(V(x, y, z), Q.clone().setFromEuler(e), V(1, 1, 1)));
    }
    // valj ali stožec med točkama a in b (Vector3 ali [x, y, z])
    function valj(a, b, r0, r1, n, odprt) {
      a = a.isVector3 ? a : V(a[0], a[1], a[2]); b = b.isVector3 ? b : V(b[0], b[1], b[2]);
      const d = b.clone().sub(a), l = d.length() || 1e-6, q = Q.clone().setFromUnitVectors(UP, d.clone().divideScalar(l));
      daj(new THREE.CylinderGeometry(r1 == null ? r0 : r1, r0, l, n || (hi ? 12 : 8), 1, !!odprt), M4.clone().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1)));
    }
    // obroč (torus) s središčem c in osjo os
    function obroc(c, os, R, r, n) {
      const q = Q.clone().setFromUnitVectors(V(0, 0, 1), V(os[0], os[1], os[2]).normalize());
      daj(new THREE.TorusGeometry(R, r, hi ? 6 : 4, n || (hi ? 20 : 12)), M4.clone().compose(c.isVector3 ? c : V(c[0], c[1], c[2]), q, V(1, 1, 1)));
    }
    function krogla(x, y, z, r, sx, sy, sz) { daj(new THREE.SphereGeometry(r, hi ? 10 : 6, hi ? 8 : 5), M4.clone().compose(V(x, y, z), Q.clone(), V(sx || 1, sy || 1, sz || 1))); }
    // trak po lomljeni črti točk (šivi panelov, tesnila): širina s, debelina d
    function trak(tocke, s, d) {
      for (let i = 0; i + 1 < tocke.length; i++) {
        const a = tocke[i], b = tocke[i + 1], dd = b.clone().sub(a), l = dd.length(); if (l < 1e-5) continue;
        const q = Q.clone().setFromUnitVectors(V(1, 0, 0), dd.divideScalar(l));
        daj(new THREE.BoxGeometry(l + s * 0.6, d || 0.006, s), M4.clone().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1)));
      }
    }
    const crta = (f, x0, x1, n) => { const t = []; for (let i = 0; i <= n; i++) t.push(f(x0 + (x1 - x0) * i / n)); return t; };
    // zaključek: en Mesh na ključ (material, cona, del); izgubljene dele in kolesa skrije osnova (GarazaOsnova.uporabi)
    function konec() {
      const grp = new THREE.Group(); grp.name = 'garaza-detajl:' + ctx.car.id;
      const MAT = {
        mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.05 }),
        kovina: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85 }),
        lak: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.25 }),
        steklo: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }),
        luc: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.1, emissive: 0xffffff, emissiveIntensity: 0.0 }),
      };
      for (const k in zbir) {
        const z = zbir[k];
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(z.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(z.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(z.c, 3));
        const m = new THREE.Mesh(g, MAT[z.mat]); m.name = (z.del || z.cona) + ':' + z.mat; m.userData.cona = z.cona; if (z.del) m.userData.del = z.del;
        m.castShadow = false; m.receiveShadow = true; if (z.mat === 'steklo') m.renderOrder = 2; grp.add(m);
      }
      grp.userData.stopnja = st; return grp;
    }
    return { st, hi, sk, cona, lost, brezKolesa, rez, bok, vrh, nastavi, kv, valj, obroc, krogla, trak, crta, konec, V };
  }
  const KROM = [0.82, 0.83, 0.86], ALU = [0.7, 0.7, 0.68], JEKLO = [0.7, 0.7, 0.72], SIV = [0.16, 0.16, 0.17], GUMA = [0.18, 0.18, 0.19];
  const USNJE = [0.5, 0.34, 0.22], ROB = [0.36, 0.23, 0.14], SAJE = [0.22, 0.2, 0.18];
  // kolesa na žice: polni disk z zavorno čeljustjo in nosilec kolesa (ostanejo tudi brez kolesa), na zunanji strani osrednja matica z ušesi
  // (del kolesa); pod njo ožlebljeno pesto, ki se vidi, ko kolo odpade
  function kolesa(O) {
    const KOL = [[1.25, 0.33, -0.66, 0.135], [1.25, 0.33, 0.66, 0.135], [-1.05, 0.33, -0.66, 0.175], [-1.05, 0.33, 0.66, 0.175]];
    KOL.forEach(([x, y, z, w], i) => {
      const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', zo = sd * (0.66 + w / 2), spredaj = i < 2;
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.56, 0.55, 0.53] }); O.valj([x, y, sd * 0.585], [x, y, sd * 0.605], 0.14, 0.14, O.hi ? 20 : 12);    // disk
      O.nastavi({ mat: 'lak', col: [0.62, 0.6, 0.55] }); const a = spredaj ? 2.4 : 0.75;   // čeljust (lita, nepobarvana), proti sredini avta
      O.kv(x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, sd * 0.595, 0.07, 0.05, 0.05, [0, 0, a]);
      O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.52] }); O.kv(x, y, sd * 0.565, 0.06, 0.18, 0.03);                                                      // nosilec
      O.valj([x, y, sd * 0.6], [x, y, zo - sd * 0.005], 0.032, 0.028, 10);                                                                                // pesto
      if (O.st >= 2) for (let k = 0; k < 6; k++) { const b = k / 6 * 6.283; O.kv(x + Math.cos(b) * 0.03, y + Math.sin(b) * 0.03, (sd * 0.6 + zo) / 2, 0.008, 0.008, Math.abs(zo) - 0.62); }
      O.nastavi({ mat: 'kovina', del: 'kolo-' + i, col: KROM });                                                                                          // osrednja matica z ušesi
      O.valj([x, y, zo - sd * 0.01], [x, y, zo + sd * 0.02], 0.045, 0.04, 8);
      for (const s of [-1, 1]) O.kv(x, y + s * 0.065, zo + sd * 0.012, 0.022, 0.06, 0.012, [0, 0, 0]);
      if (O.st >= 2) { O.nastavi({ col: [0.66, 0.66, 0.68] }); O.valj([x, y, zo + sd * 0.02], [x, y, zo + sd * 0.026], 0.025, 0.022, 8); }
    });
  }
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['strelica'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    kolesa(O);
    // ---- kabina: naslon in sedalo iz usnja, usnjen rob, armatura, volan, prestavna ročica, opora loka ----
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: USNJE });
    O.kv(-0.27, 0.42, 0, 0.05, 0.34, 0.38, [0, 0, 0.45]); O.kv(-0.08, 0.2, 0, 0.32, 0.05, 0.36);
    if (st >= 2) { O.nastavi({ col: [0.43, 0.29, 0.19] }); for (const s of [-1, 1]) O.kv(-0.25, 0.43, s * 0.2, 0.08, 0.3, 0.04, [0, 0, 0.45]);
      for (let k = 0; k < 4; k++) O.kv(-0.245 - k * 0.0, 0.32 + k * 0.07, 0, 0.056, 0.008, 0.34, [0, 0, 0.45]); }          // prešiti pasovi naslona
    O.nastavi({ col: ROB });
    for (const sd of [-1, 1]) O.trak(O.crta(x => { const r = O.rez(x); return V(x, r.yt + 0.006, sd * (r.wt + 0.004)); }, -0.33, 0.3, 8), 0.024, 0.016);
    O.trak(O.crta(z => O.vrh(-0.345, z, 0.006), -0.24, 0.24, 8), 0.024, 0.016);
    // armatura: gravirana aluminijasta plošča, velik obratomer na sredini, manjša merilnika ob strani, stikala
    O.nastavi({ mat: 'kovina', col: ALU }); O.kv(0.405, 0.545, 0, 0.012, 0.09, 0.44);
    O.nastavi({ mat: 'luc', col: [0.93, 0.92, 0.86] });
    O.valj([0.398, 0.565, 0], [0.396, 0.565, 0], 0.045, 0.045, 16); for (const s of [-1, 1]) O.valj([0.398, 0.55, s * 0.13], [0.396, 0.55, s * 0.13], 0.028, 0.028, 12);
    O.nastavi({ mat: 'kovina', col: KROM }); O.obroc([0.396, 0.565, 0], [1, 0, 0], 0.047, 0.005, 16); for (const s of [-1, 1]) O.obroc([0.396, 0.55, s * 0.13], [1, 0, 0], 0.03, 0.004, 12);
    if (st >= 2) {
      O.nastavi({ mat: 'mat', col: [0.85, 0.25, 0.12] }); O.kv(0.394, 0.575, 0.012, 0.003, 0.004, 0.035, [0.5, 0, 0]); for (const s of [-1, 1]) O.kv(0.394, 0.555, s * 0.13, 0.003, 0.003, 0.022, [0.8, 0, 0]);
      O.nastavi({ mat: 'kovina', col: KROM }); for (const zz of [-0.19, -0.075, 0.075, 0.19]) O.valj([0.399, 0.52, zz], [0.37, 0.528, zz], 0.004, 0.003, 5);
    }
    // lesen volan (obroč je na modelu): trije aluminijasti kraki, pesto in drog do pregrade
    const C = [0.27, 0.5, 0], u = [0.33, 0.944, 0], n = [0.944, -0.33, 0], pt = (a, b, c) => [C[0] + a * n[0] + b * u[0], C[1] + a * n[1] + b * u[1], C[2] + c];
    O.nastavi({ mat: 'kovina', col: ALU });
    for (const a of [0, Math.PI, -Math.PI / 2]) O.valj(pt(0.004, 0, 0), pt(0.004, Math.sin(a) * 0.132, Math.cos(a) * 0.132), 0.006, 0.006, 5);
    O.nastavi({ col: KROM }); O.valj(pt(-0.008, 0, 0), pt(0.03, 0, 0), 0.026, 0.022, 10);
    O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); O.valj(pt(0.03, 0, 0), [0.63, 0.375, 0], 0.016, 0.016, 6);
    // prestavna ročica na desni z vodilom
    O.nastavi({ mat: 'kovina', col: KROM }); O.valj([0.02, 0.3, 0.2], [-0.01, 0.56, 0.2], 0.007, 0.006, 6);
    O.nastavi({ mat: 'mat', col: [0.45, 0.27, 0.13] }); O.krogla(-0.012, 0.57, 0.2, 0.02);
    O.nastavi({ mat: 'kovina', col: ALU }); O.kv(0.02, 0.42, 0.205, 0.12, 0.008, 0.05);
    // opora za varnostnim lokom, do pokrova motorja; tesnilo ob vznožju vetrobrana
    O.nastavi({ mat: 'kovina', col: JEKLO }); O.valj([-0.385, 0.9, 0], O.vrh(-0.76, 0, -0.004), 0.013, 0.013, 8);
    O.nastavi({ mat: 'mat', col: GUMA });
    O.trak([[0.29, -0.258], [0.405, -0.215], [0.455, -0.13], [0.47, 0], [0.455, 0.13], [0.405, 0.215], [0.29, 0.258]].map(p => O.vrh(p[0], p[1], 0.006)), 0.018, 0.012);
    // ---- nos: šiv za nosnim pokrovom z zaponkami, mreža v ustih, pokrovček tanka na pregradi ----
    { const x = 1.195, r = O.rez(x), ring = [];
      for (let k = 0; k <= 6; k++) ring.push(O.bok(x, r.yb + 0.03 + (r.yt - r.yb - 0.03) * k / 6, -1, 0.006));
      for (let k = 1; k < 8; k++) ring.push(O.vrh(x, -r.wt + 2 * r.wt * k / 8, 0.006));
      for (let k = 6; k >= 0; k--) ring.push(O.bok(x, r.yb + 0.03 + (r.yt - r.yb - 0.03) * k / 6, 1, 0.006));
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: SIV }); O.trak(ring, 0.01, 0.008);
      O.nastavi({ mat: 'kovina', col: KROM });
      for (const sd of [-1, 1]) for (const y of [0.2, 0.33]) { const p = O.bok(x + 0.02, y, sd, 0.004); O.valj(p, [p.x, p.y, p.z + sd * 0.006], 0.011, 0.011, 8); }
      for (const z of [-0.1, 0.1]) { const p = O.vrh(x + 0.02, z, 0.0); O.valj(p, [p.x, p.y + 0.008, p.z], 0.011, 0.011, 8); } }
    { const yc = 0.3325, hw = 0.13, hh = 0.1, xm = 1.765; O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: [0.56, 0.56, 0.58] });
      const nk = st >= 2 ? 7 : 4;
      for (let k = 1; k < nk; k++) { const t = -1 + 2 * k / nk, l = Math.sqrt(1 - t * t);
        O.kv(xm, yc + t * hh, 0, 0.004, 0.004, 2 * hw * l); O.kv(xm, yc, t * hw, 0.004, 2 * hh * l, 0.004); } }
    { const p = O.vrh(0.66, 0, 0.006); O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: KROM });
      O.valj(p, [p.x, p.y + 0.02, 0], 0.04, 0.036, 12); O.kv(p.x - 0.03, p.y + 0.025, 0, 0.05, 0.01, 0.018, [0, 0, -0.2]); }
    // ---- pokrov motorja: šiva ob straneh in spredaj z zaponkami Dzus, dve usnjeni jermeni z zaponkama ----
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'mat', cona: S, del: null, col: SIV }); O.trak(O.crta(x => O.bok(x, O.rez(x).ybelt, sd, 0.006), -0.36, -1.55, 10), 0.01, 0.008);
      O.nastavi({ mat: 'kovina', col: KROM }); for (const x of [-0.5, -0.8, -1.1, -1.4]) { const p = O.bok(x, O.rez(x).ybelt + 0.025, sd, 0.004); O.valj(p, [p.x, p.y, p.z + sd * 0.006], 0.01, 0.01, 8); }
      if (st >= 3) { O.nastavi({ mat: 'kovina', col: [0.62, 0.62, 0.64] }); for (let x = -0.3; x <= 1.1; x += 0.1) { const p = O.bok(x, 0.22, sd, 0.002); O.krogla(p.x, p.y, p.z, 0.005, 1, 1, 0.5); } } }
    O.nastavi({ mat: 'mat', cona: 'zadaj', del: null, col: SIV }); O.trak(O.crta(z => O.vrh(-0.37, z, 0.006), -0.26, 0.26, 8), 0.01, 0.008);
    for (const x of [-0.95, -1.35]) { const r = O.rez(x), pts = [];
      pts.push(O.bok(x, r.ybelt, -1, 0.008), O.bok(x, (r.ybelt + r.yt) / 2, -1, 0.008));
      for (let k = 0; k <= 8; k++) pts.push(O.vrh(x, -r.wt + 2 * r.wt * k / 8, 0.008));
      pts.push(O.bok(x, (r.ybelt + r.yt) / 2, 1, 0.008), O.bok(x, r.ybelt, 1, 0.008));
      O.nastavi({ mat: 'mat', cona: 'zadaj', del: null, col: [0.42, 0.27, 0.16] }); O.trak(pts, 0.035, 0.006);
      const b = O.vrh(x, r.wt * 0.45, 0.012); O.nastavi({ mat: 'kovina', col: KROM }); O.kv(b.x, b.y, b.z, 0.045, 0.008, 0.04, [0, 0, 0]); }
    // ---- izpuh: saje na koncih osmih cevi, objemka čez cevi vsake strani ----
    for (const sd of [-1, 1]) {
      O.nastavi({ mat: 'mat', cona: 'zadaj', del: null, col: SAJE });
      for (let i = 0; i < 4; i++) { const x0 = -0.72 - 0.08 * i, zo = 0.3 - 0.035 * i; O.obroc([x0 - 0.31, 0.8 - 0.015 * i + 0.002, sd * zo], [-0.21, 1, 0], 0.025, 0.006, 12); }
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: JEKLO }); O.valj([-0.72 - 0.28, 0.66, sd * 0.3], [-0.72 - 0.24 - 0.28, 0.66, sd * 0.195], 0.007, 0.007, 6);
        for (let i = 0; i < 4; i++) O.obroc([-0.72 - 0.08 * i - 0.28, 0.66, sd * (0.3 - 0.035 * i)], [-0.62, 0.78, 0], 0.024, 0.005, 10); }
    }
    // ---- ogledali: stekli na hrbtni strani ohišij (del ogledala) ----
    for (const sd of [-1, 1]) ogledalce(O, 0.312, 0.56, sd * 0.37, 0.065, 0.045);
    // ---- obesa spredaj: stabilizator s povezavama, spone krmila ----
    if (st >= 2) for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.55, 0.56, 0.6] });
      O.valj([1.37, 0.24, 0], [1.37, 0.24, sd * 0.45], 0.01, 0.01, 6); O.valj([1.37, 0.24, sd * 0.45], [1.33, 0.27, sd * 0.5], 0.008, 0.008, 6);
      O.valj([1.15, 0.3, sd * 0.2], [1.15, 0.31, sd * 0.55], 0.009, 0.009, 6); }
    return O.konec();
  };
  // steklo ogledala na hrbtni strani ohišja; pri udarcu v bok počeno in zasukano
  function ogledalce(O, x, y, z, w, h) {
    const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', pov = O.cona(S) > 0.5, V = O.V;
    O.nastavi({ mat: 'kovina', cona: S, del: 'ogledalo-' + S, col: pov ? [0.5, 0.52, 0.55] : [0.74, 0.8, 0.86] }); O.kv(x, y, z, 0.006, h, w, pov ? [0, 0, 0.25] : null);
    if (pov) { O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.9] }); O.trak([V(x - 0.005, y - h * 0.35, z - w * 0.4), V(x - 0.005, y + h * 0.05, z), V(x - 0.005, y + h * 0.4, z + w * 0.3)], 0.005, 0.003); }
  }
})();
