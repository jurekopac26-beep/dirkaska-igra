// Garaža, podrobni model: TORNADO (ameriški dirkalnik za ovalne steze, V8 spredaj, voznik levo). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['tornado'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: preprost in robusten: jeklena platišča s petimi maticami, zavorni diski za pločevino, peto­točkovni pasovi, okrogli kazalci na
// armaturi, stikala v vrsti, gasilnik ob sedežu, opornica sredi vetrobrana, izpušni kolektorji V8 proti stranskima cevema in razdelilnik
// s kabli svečk, zatiči pokrova z vrvicami, mreža v ustih nosu, segmenti zadnjih luči, saje na stranskih ceveh.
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
  const ALU = [0.72, 0.72, 0.7], JEKLO = [0.62, 0.62, 0.64], GUMA = [0.2, 0.2, 0.21], SAJE = [0.22, 0.2, 0.18], TEMNA = [0.26, 0.26, 0.28];
  const RDECA = [0.8, 0.14, 0.1], REZA = [0.3, 0.07, 0.07], PAS = [0.9, 0.42, 0.12], KROM = [0.85, 0.86, 0.88];
  // kolesa: disk, čeljust, nosilec in pesto ostanejo tudi brez kolesa; pet matic je del kolesa
  function kolesa(O) {
    const KOL = [[1.4, 0.34, -0.85], [1.4, 0.34, 0.85], [-1.39, 0.34, -0.85], [-1.39, 0.34, 0.85]];
    KOL.forEach(([x, y, z], i) => {
      const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', zo = sd * (0.85 + 0.14 - 0.03), R = 0.175;
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.56, 0.55, 0.54] }); O.valj([x, y, sd * 0.75], [x, y, sd * 0.79], R, R, O.hi ? 24 : 12);
      O.nastavi({ mat: 'mat', col: [0.4, 0.38, 0.37] }); O.obroc([x, y, sd * 0.791], [0, 0, 1], R * 0.55, 0.012, 16);
      if (O.st >= 2) { O.nastavi({ mat: 'mat', col: [0.36, 0.35, 0.35] });
        for (let k = 0; k < 8; k++) { const b = k / 8 * 6.283; O.krogla(x + Math.cos(b) * R * 0.75, y + Math.sin(b) * R * 0.75, sd * 0.792, 0.008, 1, 1, 0.3); } }   // luknje
      O.nastavi({ mat: 'lak', col: [0.86, 0.62, 0.15] }); const a = (i < 2 ? 100 : 80) * Math.PI / 180;                                            // čeljust
      O.kv(x + Math.cos(a) * (R - 0.02), y + Math.sin(a) * (R - 0.02), sd * 0.77, 0.14, 0.065, 0.075, [0, 0, a + Math.PI / 2]);
      O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.52] }); O.kv(x, y, sd * 0.73, 0.08, 0.22, 0.03);
      O.valj([x, y, sd * 0.79], [x, y, zo - sd * 0.01], 0.05, 0.045, 10);
      if (O.st >= 3) { O.nastavi({ mat: 'kovina', col: JEKLO }); for (const [dy, dx] of [[-0.12, 0.16], [0.13, 0.12]]) for (const s of [-1, 1])
        O.valj([x + s * dx, y + dy, sd * 0.4], [x, y + dy * 0.8, sd * 0.71], 0.013, 0.013, 6); }
      O.nastavi({ mat: 'kovina', del: 'kolo-' + i, col: KROM });                                                                                   // pet matic
      for (let k = 0; k < 5; k++) { const b = k / 5 * 6.283 + 0.3; const py = y + Math.sin(b) * 0.075, px = x + Math.cos(b) * 0.075;
        O.valj([px, py, zo - sd * 0.005], [px, py, zo + sd * 0.03], 0.016, 0.014, 6); }
    });
  }
  function ogledalce(O, x, y, z, w, h) {
    const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', pov = O.cona(S) > 0.5, V = O.V;
    O.nastavi({ mat: 'kovina', cona: S, del: 'ogledalo-' + S, col: pov ? [0.5, 0.52, 0.55] : [0.74, 0.8, 0.86] }); O.kv(x, y, z, 0.006, h, w, pov ? [0, 0, 0.25] : null);
    if (pov) { O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.9] }); O.trak([V(x - 0.005, y - h * 0.35, z - w * 0.4), V(x - 0.005, y + h * 0.05, z), V(x - 0.005, y + h * 0.4, z + w * 0.3)], 0.005, 0.003); }
  }
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['tornado'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    kolesa(O);
    // ---- kabina: petotočkovni pasovi, volan, okrogli kazalci, stikala, gasilnik, opornica vetrobrana ----
    const zv = -0.3, dx = 0.43;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: PAS });
    for (const s of [-1, 1]) {
      O.trak([V(-0.99, 1.08, zv + s * 0.1), V(-0.82, 0.9, zv + s * 0.09), V(-0.62 + 0.0, 0.55, zv + s * 0.05), V(-0.54, 0.43, zv + s * 0.02)], 0.045, 0.006);
      O.trak([V(-1.06 + dx, 0.36, zv + s * 0.23), V(-1.0 + dx, 0.41, zv + s * 0.12), V(-0.96 + dx, 0.43, zv + s * 0.03)], 0.045, 0.006);
    }
    O.trak([V(-1.08 + dx, 0.35, zv), V(-0.96 + dx, 0.42, zv)], 0.04, 0.006);
    O.nastavi({ mat: 'kovina', col: ALU }); O.valj([-0.535, 0.43, zv], [-0.52, 0.44, zv], 0.04, 0.04, 12);
    if (st >= 2) for (const s of [-1, 1]) { O.kv(-0.82, 0.9, zv + s * 0.09, 0.03, 0.012, 0.05, [0, 0, -0.7]); O.kv(-0.59, 0.42, zv + s * 0.12, 0.03, 0.01, 0.05); }
    O.valj([0.05, 0.86, zv], [-0.02, 0.885, zv], 0.032, 0.03, 10);                                                                                   // pesto volana
    O.nastavi({ mat: 'lak', col: RDECA }); O.obroc([0.0, 0.875, zv], [1, -0.33, 0], 0.036, 0.007, 12);
    // okrogli kazalci v dveh vrstah pred voznikom, rdeči kazalci
    const G = [[0.66, -0.5], [0.66, -0.38], [0.66, -0.22], [0.66, -0.1], [0.575, -0.44], [0.575, -0.16]];
    for (const [y, z] of G) {
      O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.88] }); O.valj([0.284, y, z], [0.276, y, z], 0.045, 0.045, 14);
      O.nastavi({ mat: 'kovina', col: KROM }); O.obroc([0.275, y, z], [1, 0, 0], 0.046, 0.006, 14);
      O.nastavi({ mat: 'lak', col: RDECA }); O.kv(0.274, y + 0.012, z - 0.01, 0.003, 0.035, 0.005, [0.6, 0, 0]);
    }
    O.nastavi({ mat: 'luc', col: [0.95, 0.75, 0.2] }); for (let k = 0; k < 3; k++) O.kv(0.275, 0.72, -0.44 + k * 0.08, 0.004, 0.018, 0.03);   // opozorilne lučke
    // stikala v vrsti na sredini armature
    O.nastavi({ mat: 'mat', col: TEMNA }); O.kv(0.276, 0.56, 0.16, 0.01, 0.11, 0.36);
    for (let k = 0; k < 7; k++) { const z = 0.0 + k * 0.052;
      O.nastavi({ mat: 'kovina', col: ALU }); O.kv(0.266, 0.58, z, 0.022, 0.006, 0.006, [0, 0, -0.35]);
      O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.88] }); O.kv(0.27, 0.535, z, 0.003, 0.012, 0.038); }
    O.nastavi({ mat: 'lak', col: RDECA }); O.kv(0.272, 0.47, 0.3, 0.014, 0.045, 0.045);                                                             // glavno stikalo
    // gasilnik ob sedežu in opornica sredi vetrobrana
    O.nastavi({ mat: 'lak', col: RDECA }); O.valj([-0.3, 0.24, 0.05], [-0.72, 0.24, 0.05], 0.06, 0.06, 12);
    O.nastavi({ mat: 'kovina', col: ALU }); O.valj([-0.3, 0.24, 0.05], [-0.26, 0.24, 0.05], 0.045, 0.02, 10);
    for (const x of [-0.4, -0.62]) O.obroc([x, 0.24, 0.05], [1, 0, 0], 0.064, 0.008, 12);
    O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.8] }); O.valj([0.52, 0.9, 0], [-0.07, 1.235, 0], 0.014, 0.014, 6);
    // ---- motorni prostor (pod pokrovom): kolektorji proti stranskima cevema, razdelilnik in kabli svečk, cevi hladilnika ----
    O.nastavi({ mat: 'kovina', cona: 'spredaj', col: [0.6, 0.5, 0.42] });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = 1.3 + k * 0.16;
      O.trak([V(x, 0.42, s * 0.24), V(x, 0.36, s * 0.36), V(x - 0.04, 0.24, s * 0.44), V(x - 0.12, 0.18, s * 0.5)], 0.03, 0.03); }
    O.nastavi({ mat: 'mat', col: [0.75, 0.15, 0.12] }); O.valj([1.16, 0.55, 0], [1.16, 0.66, 0], 0.045, 0.04, 10);                                 // razdelilnik
    if (st >= 2) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = 1.3 + k * 0.16;
      O.trak([V(1.16, 0.65, s * 0.03), V((1.16 + x) / 2, 0.68, s * 0.15), V(x, 0.54, s * 0.24)], 0.008, 0.008); }
    O.nastavi({ mat: 'mat', col: TEMNA }); for (const s of [-1, 1]) O.valj([2.14, 0.4, s * 0.35], [1.85, 0.5, s * 0.15], 0.03, 0.03, 8);
    // ---- šivi ----
    const sh = (pts, d) => { O.nastavi({ mat: 'mat', del: d, col: REZA }); O.trak(pts, 0.008, 0.004); };
    for (const s of [-1, 1]) {
      const S = s < 0 ? 'levo' : 'desno', dV = 'vrata-' + S;
      O.nastavi({ cona: S });
      for (const x of [0.55, -0.56]) sh(O.crta(y => O.bok(x, y, s), 0.3, 0.86, 5), dV);
      sh(O.crta(x => O.bok(x, 0.3, s), -0.56, 0.55, 4), dV);
      O.nastavi({ cona: 'spredaj' }); sh(O.crta(x => O.vrh(x, s * 0.72), 0.62, 2.26, 8), 'pokrov-motorja');
      O.nastavi({ cona: 'zadaj' }); sh(O.crta(x => O.vrh(x, s * 0.75), -2.4, -1.68, 3), 'pokrov-prtljaznika');
      // zatiča pokrova z vrvicama (tovarniški ploščici ostaneta)
      for (const x of [0.75, 2.1]) { const p = O.vrh(x, s * 0.6, 0);
        O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'pokrov-motorja', col: KROM }); O.valj(p, V(p.x, p.y + 0.03, p.z), 0.012, 0.01, 8);
        O.nastavi({ mat: 'mat', col: [0.85, 0.2, 0.15] }); O.trak([V(p.x, p.y + 0.03, p.z), V(p.x - 0.05, p.y + 0.015, p.z - s * 0.03), V(p.x - 0.08, p.y + 0.005, p.z - s * 0.06)], 0.004, 0.004); }
    }
    O.nastavi({ cona: 'spredaj' }); sh(O.crta(z => O.vrh(0.62, z), -0.72, 0.72, 6), 'pokrov-motorja');
    O.nastavi({ cona: 'zadaj' }); sh(O.crta(z => O.vrh(-1.68, z), -0.75, 0.75, 6), 'pokrov-prtljaznika');
    // ---- luči: segmenti zadnjih luči ----
    for (const s of [-1, 1]) {
      const S = s < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'luc-zadaj-' + S, col: [0.95, 0.16, 0.12] });
      for (let k = 0; k < 5; k++) O.kv(-2.538, 0.8, s * (0.33 + k * 0.095), 0.006, 0.06, 0.075);
    }
    // ---- mreža v ustih nosu in v dovodih za zavore ----
    const mreza = (x, yc, zc, hw, hh, n) => { for (let k = 0; k <= n; k++) { const t = -1 + 2 * k / n;
      O.trak([V(x, yc - hh, zc + t * hw - hh), V(x, yc + hh, zc + t * hw + hh)], 0.006, 0.006); O.trak([V(x, yc - hh, zc + t * hw + hh), V(x, yc + hh, zc + t * hw - hh)], 0.006, 0.006); } };
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.36, 0.36, 0.38] });
    mreza(2.476, 0.45, 0, 0.2, 0.03, st >= 2 ? 10 : 6); for (const s of [-1, 1]) mreza(2.476, 0.32, s * 0.66, 0.05, 0.022, 3);
    // ---- stranski izpušni cevi (desno): saje in modrikasti obroček; ogledali ----
    for (const x of [-0.78, -0.88]) {
      O.nastavi({ mat: 'mat', cona: 'desno', del: null, col: SAJE }); O.obroc([x, 0.17, 1.007], [0, 0, 1], 0.034, 0.007, 14);
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: [0.48, 0.42, 0.6] }); O.obroc([x, 0.17, 0.97], [0, 0, 1], 0.044, 0.005, 14); }
    }
    for (const s of [-1, 1]) ogledalce(O, 0.343, 0.97, s * 0.975, 0.07, 0.05);
    return O.konec();
  };
})();
