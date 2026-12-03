// Garaža, podrobni model: TIGER (dirkalni GT z motorjem spredaj, voznik levo). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['tiger'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: dirkalna oprema GT: veliki prezračevani diski z rdečimi čeljustmi, osrednje matice, štiritočkovni pasovi, volan s hitrim snemanjem,
// zaslon in lučke za prestavljanje, stikalna plošča, mreža na voznikovem oknu, sesalni zbiralnik V8 in opornik blažilnikov pod pokrovom,
// zatiči pokrova, LED trakovi v lučeh, mreža v maski in dovodih zraka za zavore, opore spojlerja, saje v izpuhih.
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
  const ALU = [0.72, 0.72, 0.7], JEKLO = [0.62, 0.62, 0.64], GUMA = [0.2, 0.2, 0.21], OGLJIK = [0.24, 0.24, 0.26], SAJE = [0.22, 0.2, 0.18];
  const RDECA = [0.82, 0.12, 0.1], REZA = [0.3, 0.07, 0.07], PAS = [0.25, 0.42, 0.82], ZLATO = [0.86, 0.7, 0.32];
  // kolesa: prezračevan disk z utori, rdeča čeljust, nosilec in pesto (ostanejo tudi brez kolesa); osrednja matica z varovalom je del kolesa
  function kolesa(O) {
    const KOL = [[1.3, 0.34, -0.835, 0.3], [1.3, 0.34, 0.835, 0.3], [-1.4, 0.34, -0.835, 0.33], [-1.4, 0.34, 0.835, 0.33]];
    KOL.forEach(([x, y, z, w], i) => {
      const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', zo = sd * (0.835 + w / 2 - 0.03), spredaj = i < 2, R = spredaj ? 0.185 : 0.175;
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.58, 0.57, 0.56] }); O.valj([x, y, sd * 0.735], [x, y, sd * 0.775], R, R, O.hi ? 24 : 12);   // disk
      O.nastavi({ mat: 'mat', col: [0.4, 0.38, 0.37] }); O.obroc([x, y, sd * 0.776], [0, 0, 1], R * 0.55, 0.012, 16);                                       // zvon diska
      if (O.st >= 2) { O.nastavi({ mat: 'mat', col: [0.36, 0.35, 0.35] });
        for (let k = 0; k < 12; k++) { const b = k / 12 * 6.283; O.kv(x + Math.cos(b) * R * 0.78, y + Math.sin(b) * R * 0.78, sd * 0.777, 0.07, 0.006, 0.004, [0, 0, b + 0.5]); } }   // utori
      O.nastavi({ mat: 'lak', col: RDECA }); const a = spredaj ? 2.2 : 0.9;                                                                                   // čeljust
      O.kv(x + Math.cos(a) * (R - 0.02), y + Math.sin(a) * (R - 0.02), sd * 0.755, 0.15, 0.07, 0.075, [0, 0, a + Math.PI / 2]);
      O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.52] }); O.kv(x, y, sd * 0.715, 0.08, 0.22, 0.03);                                                     // nosilec
      O.valj([x, y, sd * 0.775], [x, y, zo - sd * 0.01], 0.042, 0.038, 10);                                                                              // pesto
      if (O.st >= 3) { O.nastavi({ mat: 'kovina', col: JEKLO }); for (const [dy, dx] of [[-0.12, 0.16], [0.13, 0.12]]) for (const s of [-1, 1])
        O.valj([x + s * dx, y + dy, sd * 0.38], [x, y + dy * 0.8, sd * 0.7], 0.012, 0.012, 6); }                                                          // prečni roki
      O.nastavi({ mat: 'kovina', del: 'kolo-' + i, col: ZLATO });                                                                                         // osrednja matica
      O.valj([x, y, zo - sd * 0.02], [x, y, zo + sd * 0.025], 0.06, 0.055, 6);
      O.nastavi({ col: ALU }); O.valj([x, y, zo + sd * 0.02], [x, y, zo + sd * 0.04], 0.024, 0.02, 8);
      if (O.st >= 2) O.obroc([x, y + 0.035, zo + sd * 0.035], [1, 0, 0], 0.018, 0.0035, 10);                                                              // varovalo
    });
  }
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['tiger'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    kolesa(O);
    // ---- kabina: pasovi, volan, armatura, stikala, mreža na oknu ----
    const zv = -0.36;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: PAS });
    for (const s of [-1, 1]) {
      O.trak([V(-1.43, 0.95, zv + s * 0.1), V(-1.25, 0.82, zv + s * 0.09), V(-1.05, 0.55, zv + s * 0.05), V(-0.97, 0.43, zv + s * 0.02)], 0.045, 0.006);   // ramenska
      O.trak([V(-1.06, 0.36, zv + s * 0.23), V(-1.0, 0.41, zv + s * 0.12), V(-0.96, 0.43, zv + s * 0.03)], 0.045, 0.006);                               // trebušna
    }
    O.trak([V(-1.08, 0.35, zv), V(-0.96, 0.42, zv)], 0.04, 0.006);                                                                                      // med nogama
    O.nastavi({ mat: 'kovina', col: ALU }); O.valj([-0.965, 0.43, zv], [-0.95, 0.44, zv], 0.035, 0.035, 12);                                          // zaponka
    if (st >= 2) { for (const s of [-1, 1]) { O.kv(-1.25, 0.82, zv + s * 0.09, 0.03, 0.012, 0.05, [0, 0, -0.6]); O.kv(-1.02, 0.42, zv + s * 0.12, 0.03, 0.01, 0.05); } }   // nastavljala
    // volan: hitro snemanje, obročki in ročici za prestavljanje
    O.valj([-0.53, 0.72, zv], [-0.46, 0.695, zv], 0.03, 0.028, 10);
    O.nastavi({ col: [0.82, 0.22, 0.18] }); O.obroc([-0.5, 0.71, zv], [1, -0.33, 0], 0.033, 0.006, 12);
    O.nastavi({ col: ALU }); for (const s of [-1, 1]) O.kv(-0.525, 0.76, zv + s * 0.115, 0.012, 0.08, 0.03, [0.25 * s, 0, 0]);
    O.nastavi({ mat: 'luc', col: [0.35, 0.8, 0.95] }); O.kv(-0.567, 0.765, zv, 0.006, 0.045, 0.085);                                                    // zaslon na volanu
    // pokrov instrumentov z zaslonom in lučkami za prestavljanje
    O.nastavi({ mat: 'mat', col: OGLJIK }); O.kv(-0.5, 0.665, zv, 0.16, 0.07, 0.24);
    O.nastavi({ mat: 'luc', col: [0.3, 0.55, 0.9] }); O.kv(-0.583, 0.665, zv, 0.006, 0.05, 0.17);
    for (let k = 0; k < 7; k++) { O.nastavi({ col: k < 3 ? [0.3, 0.9, 0.35] : k < 5 ? [0.95, 0.8, 0.2] : [0.95, 0.2, 0.15] }); O.kv(-0.566, 0.712, zv - 0.09 + k * 0.03, 0.012, 0.014, 0.02); }
    // stikalna plošča na sredini armature
    O.nastavi({ mat: 'mat', col: OGLJIK }); O.kv(-0.588, 0.53, -0.02, 0.012, 0.15, 0.32);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {
      const y = 0.565 - r * 0.07, z = -0.15 + k * 0.052;
      O.nastavi({ mat: 'kovina', col: ALU }); O.kv(-0.6, y, z, 0.02, 0.006, 0.006, [0, 0, 0.35]);
      O.nastavi({ mat: 'luc', col: [[0.95, 0.2, 0.15], [0.3, 0.85, 0.35], [0.95, 0.8, 0.2]][(k + r) % 3] }); O.kv(-0.596, y - 0.022, z, 0.004, 0.008, 0.014);
    }
    O.nastavi({ mat: 'lak', col: RDECA }); O.kv(-0.597, 0.47, 0.12, 0.012, 0.04, 0.04);                                                                 // glavno stikalo
    // mreža na voznikovem oknu (pripeta na kletko)
    O.nastavi({ mat: 'mat', cona: 'levo', col: [0.3, 0.3, 0.33] }); const nz = -0.6, nx0 = -0.88, nx1 = -0.36, ny0 = 0.92, ny1 = 1.07;
    O.trak([V(nx0, ny0, nz), V(nx1, ny0, nz), V(nx1, ny1, nz), V(nx0, ny1, nz), V(nx0, ny0, nz)], 0.02, 0.008);
    O.nastavi({ col: [0.36, 0.36, 0.4] });
    for (let k = 1; k < (st >= 2 ? 9 : 5); k++) { const x = nx0 + (nx1 - nx0) * k / (st >= 2 ? 9 : 5); O.trak([V(x, ny0, nz), V(x, ny1, nz)], 0.008, 0.004); }
    for (let k = 1; k < 4; k++) { const y = ny0 + (ny1 - ny0) * k / 4; O.trak([V(nx0, y, nz), V(nx1, y, nz)], 0.008, 0.004); }
    // ---- motorni prostor (pod pokrovom): zbiralnik, pokrova odmičnih gredi, cevi, posoda, opornik ----
    O.nastavi({ mat: 'lak', cona: 'spredaj', col: [0.58, 0.58, 0.6] }); O.kv(0.72, 0.755, 0, 0.62, 0.07, 0.24);
    O.nastavi({ col: [0.72, 0.16, 0.13] }); for (const s of [-1, 1]) O.kv(0.72, 0.735, s * 0.23, 0.66, 0.04, 0.12, [s * 0.35, 0, 0]);
    if (st >= 2) { O.nastavi({ mat: 'kovina', col: ALU }); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) O.valj([0.5 + k * 0.15, 0.79, s * 0.05], [0.5 + k * 0.15, 0.83, s * 0.06], 0.026, 0.032, 10, true); }   // trobente
    O.nastavi({ mat: 'mat', col: [0.26, 0.26, 0.28] });
    for (const s of [-1, 1]) O.valj([2.05, 0.55, s * 0.3], [1.1, 0.62, s * 0.18], 0.028, 0.028, 8);                                                       // cevi hladilnika
    O.valj([1.0, 0.76, -0.12], [0.6, 0.6, -0.42], 0.045, 0.06, 10);                                                                                      // sesalna cev
    O.nastavi({ mat: 'kovina', col: ALU }); O.valj([1.62, 0.5, 0.55], [1.62, 0.7, 0.55], 0.06, 0.06, 12);                                              // posoda za odzračevanje
    O.valj([1.3, 0.79, -0.66], [1.3, 0.79, 0.66], 0.018, 0.018, 8);                                                                                      // opornik
    for (const s of [-1, 1]) O.valj([1.3, 0.74, s * 0.66], [1.3, 0.8, s * 0.66], 0.05, 0.05, 10);
    // ---- šivi in tesnila ----
    const sh = (pts, d) => { O.nastavi({ mat: 'mat', del: d, col: REZA }); O.trak(pts, 0.008, 0.004); };
    for (const s of [-1, 1]) {
      const S = s < 0 ? 'levo' : 'desno', dV = 'vrata-' + S;
      O.nastavi({ cona: S });
      for (const x of [0.25, -0.92]) sh(O.crta(y => O.bok(x, y, s), 0.35, 0.86, 5), dV);
      sh(O.crta(x => O.bok(x, 0.35, s), -0.92, 0.25, 4), dV);
      O.nastavi({ mat: 'mat', del: dV, col: GUMA }); O.trak(O.crta(x => O.bok(x, 0.88, s, 0.006), -0.9, 0.22, 4), 0.012, 0.008);                         // tesnilo okna
      O.nastavi({ cona: 'spredaj' }); sh(O.crta(x => O.vrh(x, s * 0.6), 0.08, 2.02, 8), 'pokrov-motorja');
      O.nastavi({ cona: 'zadaj' }); sh(O.crta(x => O.vrh(x, s * 0.6), -2.28, -1.9, 2), 'pokrov-prtljaznika');
      // zatiča pokrova
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'pokrov-motorja', col: ALU }); const p = O.vrh(1.9, s * 0.45, 0);
      O.valj(p, V(p.x, p.y + 0.025, p.z), 0.014, 0.012, 8); if (st >= 2) O.obroc(V(p.x, p.y + 0.03, p.z), [0, 0, 1], 0.02, 0.004, 10);
    }
    O.nastavi({ cona: 'spredaj' }); sh(O.crta(z => O.vrh(0.08, z), -0.6, 0.6, 6), 'pokrov-motorja'); sh(O.crta(z => O.vrh(2.02, z), -0.6, 0.6, 6), 'pokrov-motorja');
    O.nastavi({ cona: 'zadaj' }); sh(O.crta(z => O.vrh(-1.9, z), -0.6, 0.6, 6), 'pokrov-prtljaznika');
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: GUMA }); O.trak(O.crta(z => O.vrh(0.06, z, 0.006), -0.66, 0.66, 8), 0.02, 0.01);          // tesnilo vetrobrana
    // brisalec: os in guma
    O.nastavi({ mat: 'kovina', col: [0.4, 0.4, 0.42] }); O.valj([0.04, 0.925, -0.52], [0.04, 0.955, -0.52], 0.022, 0.018, 8);
    O.nastavi({ mat: 'mat', col: GUMA }); O.trak([V(0.035, 0.945, -0.48), V(0.0, 0.958, 0.2)], 0.012, 0.012);
    // ---- luči ----
    for (const s of [-1, 1]) {
      const S = s < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'luc', cona: 'spredaj', del: 'luc-spredaj-' + S, col: [0.95, 0.97, 1.0] }); O.kv(2.343, 0.525, s * 0.66, 0.006, 0.012, 0.26);
      O.nastavi({ col: [0.78, 0.84, 0.92] }); for (const k of [-1, 0, 1]) O.krogla(2.34, 0.49, s * (0.66 + k * 0.08), 0.018, 0.4, 1, 1);
      O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'luc-zadaj-' + S, col: [0.95, 0.16, 0.12] });
      for (let k = 0; k < 6; k++) O.kv(-2.36, 0.865, s * (0.44 + k * 0.065), 0.006, 0.026, 0.05);
    }
    O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'odbijac-zadaj', col: [0.95, 0.2, 0.15] });                                                             // luč za dež
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) O.kv(-2.356, 0.45 + r * 0.02, -0.03 + k * 0.02, 0.006, 0.012, 0.012);
    // ---- mreže v maski in dovodih za zavore, opore spojlerja ----
    const mreza = (x, yc, zc, hw, hh, n) => { for (let k = 0; k <= n; k++) { const t = -1 + 2 * k / n;
      O.trak([V(x, yc - hh, zc + t * hw - hh), V(x, yc + hh, zc + t * hw + hh)], 0.006, 0.006); O.trak([V(x, yc - hh, zc + t * hw + hh), V(x, yc + hh, zc + t * hw - hh)], 0.006, 0.006); } };
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.34, 0.34, 0.36] });
    mreza(2.326, 0.31, 0, 0.42, 0.09, st >= 2 ? 14 : 8); for (const s of [-1, 1]) mreza(2.326, 0.28, s * 0.74, 0.08, 0.05, 4);
    O.nastavi({ mat: 'kovina', col: ALU }); for (const s of [-1, 1]) for (const z of [0.3, 0.75]) O.valj([2.22, 0.155, s * z], [2.26, 0.3, s * z], 0.009, 0.009, 6);
    // ---- izpuh, ogledali ----
    for (const s of [-1, 1]) {
      O.nastavi({ mat: 'mat', cona: 'zadaj', del: null, col: SAJE }); O.obroc([-2.372, 0.25, s * 0.84], [1, 0, 0], 0.036, 0.007, 14);
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: [0.48, 0.42, 0.6] }); O.obroc([-2.3, 0.25, s * 0.84], [1, 0, 0], 0.047, 0.006, 14); }              // modrikast obroček od vročine
      const S = s < 0 ? 'levo' : 'desno', pov = O.cona(S) > 0.5;
      O.nastavi({ mat: 'kovina', cona: S, del: 'ogledalo-' + S, col: pov ? [0.5, 0.52, 0.55] : [0.74, 0.8, 0.86] }); O.kv(-0.09, 0.95, s * 1.0, 0.004, 0.045, 0.1, pov ? [0.2, 0, 0] : null);
    }
    return O.konec();
  };
})();
