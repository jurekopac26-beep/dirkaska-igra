// Garaža, podrobni model: KAMEN PUŠČAVA (puščavski relijski tovornjak s kabino za motorjem). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['kamen'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: kolesa z napihovanjem med vožnjo (vrtljivi ventil, cev), listnate vzmeti z dvojnimi blažilniki, zajemalnik zraka ob A-stebričku,
// gumijaste zaponke na pokrovu, vijaki na blatnikih, zakovičeno servisno ohišje, roadbook in zaslon za sovoznika, rezervoarja s trakovi.
(function () {
  'use strict';
  // ---- orodje (enako v vseh datotekah js/garaza-detajl/*.js skupine posebni; vsaka datoteka je samostojna) ----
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
  // kolesa: čeljust zavore (stoji, zato sedi ob disku nad osjo), matice, pokrovček pesta, ventil; pri odtrganem kolesu ostaneta pesto in čeljust
  // kolesa = [[x, y, z, r, wd], …] (spredaj levo, spredaj desno, zadaj levo, zadaj desno), o = { celjust: barva, matic, boben: zadaj boben }
  function kolesa(O, kol, o) {
    kol.forEach((w, i) => {
      const [x, y, z, r, wd] = w, sd = z < 0 ? -1 : 1, spredaj = i < 2, brez = !!O.brezKolesa[i];
      const C = { cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i }, zl = z + sd * (wd * 0.5 - 0.075);   // ravnina za naperami
      if (!(o.boben && !spredaj)) {
        // prezračevani disk: dve plošči, med njima rebra, luknjice na zunanji plošči; zvonec pesta
        const rdk = r * (o.disk || 0.62), dz = 0.026;
        O.nastavi(Object.assign({ mat: 'kovina', col: [0.58, 0.58, 0.6] }, C));
        O.valj([x, y, zl - sd * 0.03 - dz], [x, y, zl - sd * 0.03 - dz * 0.6], rdk, rdk, O.hi ? 28 : 14); O.valj([x, y, zl - sd * 0.03 + dz * 0.6], [x, y, zl - sd * 0.03 + dz], rdk, rdk, O.hi ? 28 : 14);
        if (O.st >= 2) { O.nastavi({ mat: 'mat', col: [0.36, 0.36, 0.38] }); const nr = O.hi ? 18 : 9; for (let k = 0; k < nr; k++) { const a = k / nr * 6.283; O.kv(x + Math.cos(a) * rdk * 0.72, y + Math.sin(a) * rdk * 0.72, zl - sd * 0.03, rdk * 0.5, 0.008, dz * 1.2, [0, 0, a]); }
          O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + 0.13, rr = rdk * (0.62 + 0.22 * (k % 2)); O.valj([x + Math.cos(a) * rr, y + Math.sin(a) * rr, zl - sd * 0.03 + sd * dz * 0.9], [x + Math.cos(a) * rr, y + Math.sin(a) * rr, zl - sd * 0.03 + sd * dz * 1.05], 0.008, 0.008, 5); }
          O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.53] }); O.valj([x, y, zl - sd * 0.03], [x, y, zl + sd * 0.01], rdk * 0.42, rdk * 0.36, 14); }
        // čeljust: lok nad diskom, proti sredini avta
        O.nastavi(Object.assign({ mat: 'lak', col: o.celjust }, C));
        const rd = r * (o.disk || 0.62) * (spredaj ? 0.92 : 0.84), a0 = spredaj ? 2.2 : 0.95, n = O.hi ? 5 : 3, da = 0.62 / n;
        for (let k = 0; k < n; k++) { const a = a0 - 0.31 + da * (k + 0.5); O.kv(x + Math.cos(a) * rd, y + Math.sin(a) * rd, zl - sd * 0.012, rd * da * 1.08, r * 0.2, 0.07, [0, 0, a - Math.PI / 2]); }
        if (O.st >= 2) { O.nastavi({ mat: 'kovina', col: [0.72, 0.72, 0.74] }); for (const q of [-0.2, 0.2]) { const a = a0 + q; O.valj([x + Math.cos(a) * rd, y + Math.sin(a) * rd, zl + sd * 0.02], [x + Math.cos(a) * rd, y + Math.sin(a) * rd, zl + sd * 0.03], 0.012, 0.012, 6); } }
      } else {
        // boben zadaj: plitev valj z rebri
        O.nastavi(Object.assign({ mat: 'kovina', col: [0.5, 0.5, 0.52] }, C)); O.valj([x, y, zl - sd * 0.06], [x, y, zl + sd * 0.012], r * 0.5, r * 0.5, O.hi ? 18 : 10);
        if (O.st >= 2) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; O.kv(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, zl - sd * 0.024, 0.012, 0.02, 0.06, [0, 0, a]); }
      }
      // pesto, matice (pri odtrganem kolesu ostanejo goli vijaki)
      const zf = z + sd * (wd * 0.5 - 0.022), rm = r * 0.17, nm = o.matic || 5;
      O.nastavi(Object.assign({ mat: 'kovina', col: [0.62, 0.63, 0.66] }, C));
      if (brez) { O.valj([x, y, zl - sd * 0.05], [x, y, zl + sd * 0.03], r * 0.2, r * 0.17, 12); }
      for (let k = 0; k < nm; k++) {
        const a = k / nm * 6.283 + 0.3, px = x + Math.cos(a) * rm, py = y + Math.sin(a) * rm;
        if (brez) O.valj([px, py, zl + sd * 0.03], [px, py, zl + sd * 0.075], 0.007, 0.007, 5);
        else O.valj([px, py, zf - sd * 0.01], [px, py, zf + sd * 0.012], 0.014, 0.012, 6);
      }
      if (!brez && O.st >= 2) {
        O.valj([x, y, zf - sd * 0.01], [x, y, zf + sd * 0.016], r * 0.085, r * 0.07, 10);                                  // pokrovček pesta
        O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.21] }); const av = -1.1; O.valj([x + Math.cos(av) * r * 0.6, y + Math.sin(av) * r * 0.6, zf - sd * 0.02], [x + Math.cos(av) * r * 0.57, y + Math.sin(av) * r * 0.57, zf + sd * 0.012], 0.006, 0.005, 5);   // ventil
      }
      if (O.st >= 3) {
        // vzmetna noga z vzmetjo in prečno vodilo (vidno pod blatnikom in ob dvignjenem avtu)
        const zi = z - sd * (wd * 0.5 + 0.1);
        O.nastavi(Object.assign({ mat: 'kovina', col: [0.55, 0.56, 0.6] }, C)); O.valj([x, y + 0.02, zi], [x - 0.02, y + r * 1.25, zi - sd * 0.05], 0.022, 0.018, 8);
        O.nastavi({ mat: 'lak', col: o.vzmet || [0.85, 0.75, 0.2] }); for (let k = 0; k < 5; k++) { const t = 0.35 + k * 0.12; O.obroc([x - 0.02 * t, y + 0.02 + (r * 1.25 - 0.02) * t, zi - sd * 0.05 * t], [0.02, 1, -sd * 0.04], 0.045, 0.008, 10); }
        O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.26] }); O.valj([x, y - r * 0.35, zi], [x + 0.05, y - r * 0.3, z - sd * 0.42], 0.016, 0.016, 6); O.valj([x, y - r * 0.35, zi], [x - 0.16, y - r * 0.3, z - sd * 0.42], 0.016, 0.016, 6);
      }
    });
  }
  // sedež: sedalo, naslon z bočnimi oporami, vzglavnik; školjka = dirkalni sedež z visokimi boki
  function sedez(O, x, y, z, o) {
    const c = o.col, c2 = o.col2 || c.map(v => v * 0.8), w = o.w || 0.46, h = o.h || 0.6, nag = o.nag == null ? -0.2 : o.nag;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: c });
    O.kv(x + 0.05, y, z, 0.46, 0.1, w * 0.78); O.kv(x - 0.2 - Math.sin(-nag) * h * 0.5, y + 0.04 + h * 0.5, z, 0.1, h, w * 0.74, [0, 0, nag]);
    O.nastavi({ col: c2 });
    for (const s of [-1, 1]) {
      O.kv(x + 0.05, y + 0.035, z + s * w * 0.44, 0.44, 0.13, w * 0.14);
      O.kv(x - 0.17 - Math.sin(-nag) * h * 0.45, y + 0.04 + h * 0.45, z + s * w * 0.42, 0.14, h * 0.82, w * 0.14, [0, 0, nag]);
    }
    const hx = x - 0.2 - Math.sin(-nag) * (h + 0.09), hy = y + 0.04 + h + 0.07;
    if (o.skoljka) { for (const s of [-1, 1]) O.kv(hx + 0.05, hy - 0.04, z + s * w * 0.3, 0.16, 0.2, 0.05, [0, 0, nag]); O.nastavi({ col: c }); O.kv(hx, hy - 0.03, z, 0.08, 0.22, w * 0.6, [0, 0, nag]); }
    else { O.nastavi({ col: c }); O.kv(hx, hy, z, 0.09, 0.16, w * 0.5, [0, 0, nag]); if (O.st >= 2) { O.nastavi({ mat: 'kovina', col: [0.7, 0.7, 0.72] }); for (const s of [-1, 1]) O.valj([hx + 0.01, hy - 0.16, z + s * 0.06], [hx, hy - 0.06, z + s * 0.06], 0.006, 0.006, 5); } }
    if (O.st >= 3) { O.nastavi({ mat: 'kovina', col: [0.45, 0.45, 0.48] }); for (const s of [-1, 1]) O.kv(x + 0.02, y - 0.075, z + s * w * 0.3, 0.5, 0.02, 0.03); }   // vodila
  }
  // volan z obročem, kraki in drogom; (x, y, z) je središče obroča
  function volan(O, x, y, z, r, o) {
    o = o || {}; const os = [-1, 0.32, 0];
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: o.col || [0.17, 0.17, 0.18] }); O.obroc([x, y, z], os, r, 0.016, O.hi ? 22 : 12);
    const kot = o.kraki === 2 ? [0, Math.PI] : o.kraki === 4 ? [0.35, Math.PI - 0.35, -0.6, Math.PI + 0.6] : [0, Math.PI, -Math.PI / 2];
    for (const a of kot) O.valj([x, y, z], [x + Math.sin(a) * r * 0.32, y + Math.sin(a) * r * 0.95, z + Math.cos(a) * r], 0.012, 0.01, 5);
    O.nastavi({ col: o.sred || [0.25, 0.25, 0.27] }); O.valj([x - 0.005, y, z], [x + 0.03, y - 0.01, z], r * 0.3, r * 0.3, 10);
    O.nastavi({ mat: 'mat', col: [0.22, 0.22, 0.24] }); O.valj([x + 0.03, y - 0.01, z], [x + 0.3, y - 0.1, z], 0.022, 0.022, 6);
  }
  const SIV0 = [0.16, 0.16, 0.17], KROM0 = [0.82, 0.83, 0.86], ALU0 = [0.66, 0.67, 0.7];
  // šivi vrat na boku (sprednji in zadnji rob, prag)
  function siviVrat(O, xf, xr, y0, yTop) {
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: SIV0 });
      for (const x of [xf, xr]) O.trak(O.crta(y => O.bok(x, y, sd), y0, yTop, 7), 0.012);
      O.trak([O.bok(xr, y0, sd), O.bok(xf, y0, sd)], 0.012); }
  }
  // šiv pokrova na zgornji ploskvi: pravokotnik od x0 do x1, polširina z0 pri x0 in z1 pri x1
  function sivPokrova(O, x0, x1, z0, z1, cona, del) {
    O.nastavi({ mat: 'mat', cona: cona, del: del, col: SIV0 }); const zp = x => z0 + (z1 - z0) * (x - x0) / (x1 - x0);
    for (const sd of [-1, 1]) O.trak(O.crta(x => O.vrh(x, sd * zp(x)), x0, x1, 6), 0.012);
    O.trak(O.crta(z => O.vrh(x0, z), -z0, z0, 6), 0.012); O.trak(O.crta(z => O.vrh(x1, z), -z1, z1, 6), 0.012);
  }
  // okrogla luč: kroman obroč, žarnica, prozorna leča; poc = počena in motna
  function okroglaLuc(O, x, y, z, r, o) {
    const d = o.naprej || 1, V = O.V;
    O.nastavi({ mat: 'kovina', cona: o.cona, del: o.del, col: o.obroc || KROM0 }); O.obroc([x, y, z], [1, 0, 0], r, r * 0.14, O.hi ? 16 : 10);
    if (O.st >= 2) { O.nastavi({ mat: 'luc', col: o.poc ? [0.35, 0.35, 0.33] : (o.zarnica || [1, 0.98, 0.9]) }); O.krogla(x + d * 0.004, y, z, r * 0.3, 0.6, 1, 1); }
    O.nastavi({ mat: 'steklo', col: o.poc ? [0.6, 0.6, 0.58] : (o.lec || [0.92, 0.96, 1]) }); O.valj([x, y, z], [x + d * 0.01, y, z], r * 0.92, r * 0.78, O.hi ? 14 : 8);
    if (o.poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); const xx = x + d * 0.014;
      O.trak([V(xx, y - r * 0.7, z - r * 0.5), V(xx, y, z + r * 0.1), V(xx, y + r * 0.2, z - r * 0.3), V(xx, y + r * 0.75, z + r * 0.4)], 0.005, 0.003); O.trak([V(xx, y, z + r * 0.1), V(xx, y - r * 0.2, z + r * 0.7)], 0.005, 0.003); }
  }
  // steklo ogledala na hrbtni strani ohišja; pri udarcu v bok počeno in zasukano
  function ogledalce(O, x, y, z, w, h) {
    const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', pov = O.cona(S) > 0.5, V = O.V;
    O.nastavi({ mat: 'kovina', cona: S, del: 'ogledalo-' + S, col: pov ? [0.5, 0.52, 0.55] : [0.74, 0.8, 0.86] }); O.kv(x, y, z, 0.006, h, w, pov ? [0, 0, 0.25] : null);
    if (pov) { O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.9] }); O.trak([V(x - 0.005, y - h * 0.35, z - w * 0.4), V(x - 0.005, y + h * 0.05, z), V(x - 0.005, y + h * 0.4, z + w * 0.3)], 0.005, 0.003); }
  }
  // izpušna cev: kroman zavihek, sajasta notranjost, dušilec in cev pod dnom; pri udarcu zadaj povešena
  function izpuh(O, x, y, z, r, o) {
    o = o || {}; const pov = O.cona('zadaj') > 0.5 ? -0.05 : 0;
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: z < 0 ? 'pipeL' : 'pipeR', col: o.col || KROM0 }); O.obroc([x, y + pov, z], [1, 0, 0], r, r * 0.16, O.hi ? 14 : 8);
    O.nastavi({ mat: 'mat', col: [0.2, 0.19, 0.18] }); O.valj([x + 0.12, y + pov * 0.5, z], [x + 0.008, y + pov, z], r * 0.8, r * 0.8, O.hi ? 12 : 8);
    if (O.st >= 2 && o.dus) { const d = o.dus;   // [x, z, polovica dolžine, polmer, x konca cevi]
      O.nastavi({ mat: 'kovina', col: ALU0 }); O.valj([x + 0.12, y, z], [d[0], y - 0.02, d[1]], r * 0.7, r * 0.7, 8);
      O.valj([d[0], y - 0.02, d[1] - d[2]], [d[0], y - 0.02, d[1] + d[2]], d[3], d[3], 12); O.valj([d[0], y - 0.04, d[1]], [d[4], y - 0.05, d[1] * 0.4], r * 0.6, r * 0.6, 8); }
  }
  // za odbijačema: prečna nosilca, spredaj hladilnik z lamelami (vidno, ko odbijač odpade)
  function zaOdbijacem(O, xF, xR, y, w, hlad) {
    if (O.st < 2) return;
    if (xF != null) { O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: [0.5, 0.51, 0.54] }); O.kv(xF, y, 0, 0.06, 0.09, w);
      for (const sd of [-1, 1]) O.kv(xF - 0.11, y, sd * w * 0.38, 0.2, 0.07, 0.07);
      if (hlad) { O.nastavi({ mat: 'kovina', col: ALU0 }); O.kv(xF - 0.08, y + hlad[0], 0, 0.035, hlad[1], hlad[2]);
        O.nastavi({ mat: 'mat', col: [0.3, 0.31, 0.33] }); const n = O.hi ? 8 : 4; for (let k = 0; k < n; k++) O.kv(xF - 0.06, y + hlad[0] - hlad[1] * 0.42 + k * hlad[1] * 0.84 / (n - 1), 0, 0.006, 0.006, hlad[2] - 0.02); } }
    if (xR != null) { O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: [0.5, 0.51, 0.54] }); O.kv(xR, y, 0, 0.05, 0.09, w); }
  }
  // prečni vrstni motor pod pokrovom: pokrov ventilov, sesalne cevi, zbiralnik, filter, akumulator, posoda, palica, pokrov olja
  function motor(O, x, y, o) {
    if (O.st < 2) return; const n = o.n || 4, zs = o.zs || 0.56, kor = 0.14;
    O.nastavi({ mat: 'lak', cona: 'spredaj', del: null, col: o.col }); O.kv(x, y, 0.02, 0.2, 0.05, kor * n);
    O.nastavi({ mat: 'kovina', col: ALU0 });
    for (let k = 0; k < n; k++) { const z = 0.02 - kor * (n - 1) / 2 + k * kor; O.valj([x - 0.11, y, z], [x - 0.25, y + 0.05, z], 0.024, 0.024, 8); O.valj([x, y + 0.025, z], [x, y + 0.04, z], 0.018, 0.018, 6); }
    O.valj([x - 0.27, y + 0.05, -kor * n / 2 - 0.02], [x - 0.27, y + 0.05, kor * n / 2 + 0.02], 0.05, 0.05, 10);
    O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] });
    if (o.filter === 'stozec') { O.valj([x - 0.27, y + 0.05, -kor * n / 2 - 0.02], [x - 0.2, y + 0.04, -zs + 0.12], 0.035, 0.035, 8); O.nastavi({ mat: 'lak', col: o.col }); O.valj([x - 0.2, y + 0.04, -zs + 0.12], [x - 0.12, y + 0.03, -zs - 0.02], 0.05, 0.075, 12); }
    else { O.kv(x - 0.15, y + 0.02, -zs, 0.3, 0.14, 0.2); O.valj([x - 0.25, y + 0.05, -kor * n / 2], [x - 0.17, y + 0.04, -zs + 0.1], 0.035, 0.035, 8); }
    O.nastavi({ mat: 'mat', col: [0.26, 0.27, 0.3] }); O.kv(x - 0.35, y, zs, 0.24, 0.17, 0.17);
    O.nastavi({ mat: 'kovina', col: [0.8, 0.6, 0.2] }); for (const z of [zs - 0.05, zs + 0.05]) O.valj([x - 0.35, y + 0.09, z], [x - 0.35, y + 0.11, z], 0.012, 0.012, 6);
    O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(x + 0.17, y + 0.02, zs + 0.02, 0.14, 0.14, 0.12);
    O.nastavi({ col: [0.95, 0.8, 0.1] }); O.valj([x + 0.1, y, -0.2], [x + 0.12, y + 0.1, -0.22], 0.006, 0.006, 5); O.obroc([x + 0.12, y + 0.11, -0.22], [1, 0, 0], 0.012, 0.004, 8);
    O.nastavi({ mat: 'mat', col: [0.18, 0.18, 0.19] }); O.valj([x, y + 0.025, 0.26], [x, y + 0.045, 0.26], 0.03, 0.03, 8);
    if (o.turbo) { O.nastavi({ mat: 'kovina', col: [0.6, 0.6, 0.62] }); O.valj([x + 0.16, y - 0.04, -0.3], [x + 0.16, y - 0.04, -0.2], 0.075, 0.075, 12); O.valj([x + 0.16, y - 0.04, -0.2], [x + 0.16, y - 0.04, -0.14], 0.05, 0.04, 10);
      O.nastavi({ col: ALU0 }); O.valj([x + 0.16, y + 0.02, -0.25], [x - 0.2, y + 0.09, -0.36], 0.03, 0.03, 8); }
  }
  // armatura: nadstrešek, okrogli merilniki (obrnjeni nazaj), sredinska konzola, prestavna ročica, ročna zavora, vzvratno ogledalo
  function armatura(O, o) {
    if (O.st < 2) return; const x = o.x, y = o.y, z = o.z;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: o.col || [0.2, 0.2, 0.22] }); if (!o.brezStrehe) O.kv(x + 0.07, y + 0.01, z, 0.16, 0.1, 0.1 + 0.12 * o.n, [0, 0, 0.25]);
    O.nastavi({ mat: 'luc', col: o.stev || [0.92, 0.92, 0.86] }); for (let k = 0; k < o.n; k++) { const zz = z + (k - (o.n - 1) / 2) * 0.125, r = o.r || 0.05; O.valj([x, y, zz], [x - 0.01, y + 0.002, zz], r, r, 12); }
    if (O.st >= 2) { O.nastavi({ mat: 'mat', col: [0.85, 0.3, 0.1] }); for (let k = 0; k < o.n; k++) { const zz = z + (k - (o.n - 1) / 2) * 0.125; O.kv(x - 0.012, y + 0.012, zz + 0.01, 0.004, 0.035, 0.005, [0.6, 0, 0]); } }
    if (o.konz) { O.nastavi({ mat: 'mat', col: o.col || [0.22, 0.22, 0.24] }); O.kv(o.konz[0], o.konz[1], 0, o.konz[2], 0.16, 0.16); }
    if (o.roc) { O.nastavi({ mat: 'kovina', col: ALU0 }); O.valj([o.roc[0], o.roc[1], 0], [o.roc[0] - 0.04, o.roc[1] + o.roc[2], 0], 0.01, 0.01, 6); O.nastavi({ mat: 'mat', col: o.glava || [0.86, 0.86, 0.84] }); O.krogla(o.roc[0] - 0.04, o.roc[1] + o.roc[2] + 0.01, 0, 0.026);
      O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] }); O.kv(o.roc[0] - 0.32, o.roc[1] + 0.04, 0.02, 0.24, 0.03, 0.03, [0, 0, 0.3]); }
    if (o.ogl) { O.nastavi({ mat: 'kovina', col: [0.74, 0.8, 0.86] }); O.kv(o.ogl[0], o.ogl[1], 0, 0.012, 0.05, 0.2); }
  }
  // ---- dodatna orodja skupine posebni (tovornjaki, terenci, limuzina) ----
  // pravokotna luč: okvir, odsevnik (svetla školjka), žarnica, leča z rebri; poc = počena in motna
  function pravLuc(O, x, y, z, w, h, o) {
    const d = o.naprej || 1, V = O.V, xs = x + d * 0.004;
    O.nastavi({ mat: 'mat', cona: o.cona, del: o.del, col: o.okvir || [0.24, 0.24, 0.26] }); O.trak([V(x, y - h / 2, z - w / 2), V(x, y - h / 2, z + w / 2), V(x, y + h / 2, z + w / 2), V(x, y + h / 2, z - w / 2), V(x, y - h / 2, z - w / 2)], 0.018, 0.016);
    if (O.st >= 2) { O.nastavi({ mat: 'kovina', col: [0.86, 0.87, 0.9] }); const n = o.n || 1; for (let k = 0; k < n; k++) { const zz = z - w / 2 + w * (k + 0.5) / n, rr = Math.min(w / n, h) * 0.42;
        O.valj([x - d * 0.03, y, zz], [x, y, zz], rr * 0.35, rr, O.hi ? 14 : 8, true); O.nastavi({ mat: 'luc', col: o.poc ? [0.35, 0.35, 0.33] : (o.zarnica || [1, 0.97, 0.88]) }); O.krogla(x - d * 0.018, y, zz, rr * 0.28); O.nastavi({ mat: 'kovina', col: [0.86, 0.87, 0.9] }); } }
    O.nastavi({ mat: 'steklo', col: o.poc ? [0.6, 0.6, 0.58] : (o.lec || [0.92, 0.96, 1]) }); O.kv(xs, y, z, 0.008, h * 0.92, w * 0.95);
    if (O.st >= 2 && !o.poc) { O.nastavi({ mat: 'steklo', col: o.lec || [0.86, 0.9, 0.95] }); const nr = Math.max(2, Math.round(w / 0.05)); for (let k = 1; k < nr; k++) O.kv(xs + d * 0.004, y, z - w / 2 + w * k / nr, 0.004, h * 0.85, 0.004); }
    if (o.poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); const xx = xs + d * 0.006;
      O.trak([V(xx, y - h * 0.4, z - w * 0.4), V(xx, y, z + w * 0.05), V(xx, y + h * 0.1, z - w * 0.2), V(xx, y + h * 0.42, z + w * 0.35)], 0.005, 0.003); O.trak([V(xx, y, z + w * 0.05), V(xx, y - h * 0.3, z + w * 0.4)], 0.005, 0.003); }
  }
  // brisalec: os, ročica, metlica z gumo; a = os (Vector3), b0/b1 = konca metlice
  function brisalec(O, a, b0, b1, cona) {
    const V = O.V; O.nastavi({ mat: 'mat', cona: cona || 'spredaj', del: cona === 'zadaj' ? 'wiperRear' : 'wiperFront', col: [0.17, 0.17, 0.18] });
    O.valj(a, a.clone().add(V(0, 0.025, 0)), 0.016, 0.014, 8); const m = b0.clone().add(b1).multiplyScalar(0.5);
    O.trak([a.clone().add(V(0, 0.014, 0)), m], 0.014, 0.009); O.trak([b0, b1], 0.018, 0.012);
    if (O.st >= 2) { O.nastavi({ col: [0.13, 0.13, 0.14] }); O.trak([b0.clone().add(V(0, -0.008, 0)), b1.clone().add(V(0, -0.008, 0))], 0.006, 0.006); }
  }
  // veliko ogledalo na ročici (tovornjak): ohišje, steklo, dve ročici v kabino; pri udarcu v bok zvito in počeno
  function ogledaloRoka(O, x, y, z, w, h, z0, o) {
    o = o || {}; const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', pov = O.cona(S) > 0.5, V = O.V, rz = pov ? 0.22 : 0;
    O.nastavi({ mat: 'lak', cona: S, del: 'ogledalo-' + S, col: o.col || [0.3, 0.3, 0.32] }); O.kv(x + 0.04, y, z, 0.08, h, w, [0, 0, rz]);
    O.nastavi({ mat: 'kovina', col: o.roka || [0.55, 0.56, 0.6] }); for (const dy of [-h * 0.38, h * 0.38]) O.valj([x + 0.02, y + dy, z - sd * w * 0.4], [x - 0.08, y + dy * 0.6 - 0.04, z0], 0.014, 0.014, 6);
    O.nastavi({ mat: 'kovina', col: pov ? [0.5, 0.52, 0.55] : [0.74, 0.8, 0.86] }); O.kv(x - 0.004, y, z, 0.006, h * 0.9, w * 0.88, [0, 0, rz]);
    if (o.spodnje) { O.kv(x - 0.004, y - h * 0.5 - o.spodnje * 0.6, z, 0.006, o.spodnje, w * 0.8); }
    if (pov) { O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.9] }); O.trak([V(x - 0.01, y - h * 0.35, z - w * 0.3), V(x - 0.01, y + h * 0.05, z), V(x - 0.01, y + h * 0.4, z + w * 0.3)], 0.006, 0.003); }
  }
  // listnata vzmet ali vijačna vzmet z blažilnikom ob kolesu; tip 'list' za toga prema
  function vzmetenje(O, x, y, z, r, o) {
    if (O.st < 2) return; const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', zi = z;
    O.nastavi({ mat: 'kovina', cona: S, del: null, col: o.col || [0.5, 0.51, 0.54] });
    if (o.tip === 'list') { const L = o.L || 1.2; for (let k = 0; k < (O.hi ? 5 : 3); k++) O.kv(x, y + r * 0.42 + k * 0.024, zi, L * (1 - k * 0.12), 0.018, 0.08, [0, 0, 0]);
      O.valj([x - L / 2, y + r * 0.42, zi - 0.05], [x - L / 2, y + r * 0.42, zi + 0.05], 0.03, 0.03, 8); O.valj([x + L / 2, y + r * 0.42, zi - 0.05], [x + L / 2, y + r * 0.42, zi + 0.05], 0.03, 0.03, 8); }
    else { O.nastavi({ mat: 'lak', col: o.vzmet || [0.85, 0.75, 0.2] }); const h = o.h || r * 1.1, n = O.hi ? 7 : 4; for (let k = 0; k < n; k++) O.obroc([x + 0.05, y + r * 0.25 + h * (k + 0.5) / n, zi], [0, 1, 0], o.R || 0.08, 0.012, 12); }
    O.nastavi({ mat: 'kovina', col: [0.66, 0.67, 0.7] }); O.valj([x - 0.08, y + 0.04, zi], [x - 0.1, y + r * 0.25 + (o.h || r * 1.1), zi], 0.03, 0.022, 8);   // blažilnik
    O.nastavi({ mat: 'lak', col: o.blaz || [0.85, 0.2, 0.15] }); O.valj([x - 0.08, y + r * 0.15, zi], [x - 0.085, y + r * 0.5, zi], 0.04, 0.04, 10);
  }
  // pas: trak od rame do bokov, zaponka; na st >= 2
  function pas(O, x, y, z, h, o) {
    if (O.st < 2) return; o = o || {}; const V = O.V;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: o.col || [0.55, 0.56, 0.6] });
    O.trak([V(x - 0.14, y + h, z - (o.s || 0.18)), V(x - 0.02, y + h * 0.45, z), V(x + 0.02, y + 0.04, z + (o.s || 0.18))], 0.05, 0.006);
    O.trak([V(x + 0.02, y + 0.04, z - 0.2), V(x + 0.02, y + 0.04, z + 0.2)], 0.05, 0.006);
    O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.kv(x + 0.02, y + 0.05, z + (o.s || 0.18), 0.05, 0.03, 0.04);
  }
  // plošča stikal: plošča, vrsta stikal z barvnimi konicami, lučke
  function stikala(O, x, y, z, w, o) {
    if (O.st < 2) return; o = o || {}; const n = o.n || 6;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: o.col || [0.24, 0.24, 0.26] }); O.kv(x, y, z, 0.015, 0.09, w, [0, 0, o.nag || 0.4]);
    for (let k = 0; k < n; k++) { const zz = z - w * 0.42 + w * 0.84 * k / (n - 1);
      O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.valj([x - 0.008, y, zz], [x - 0.04, y + 0.012, zz], 0.005, 0.004, 5);
      O.nastavi({ mat: 'luc', col: k % 3 === 0 ? [0.95, 0.25, 0.15] : k % 3 === 1 ? [0.3, 0.85, 0.35] : [0.98, 0.8, 0.2] }); O.krogla(x - 0.008, y + 0.03, zz, 0.007); }
  }
  // rešetka z lamelami (vodoravne), okvir: (x, yc, zc) središče, w × h
  function resetka(O, x, yc, zc, w, h, o) {
    o = o || {}; const n = o.n || Math.max(3, Math.round(h / 0.06)), d = o.naprej || 1;
    O.nastavi({ mat: o.matO || 'kovina', cona: o.cona || 'spredaj', del: o.del || null, col: o.okvir || [0.82, 0.83, 0.86] });
    O.trak([O.V(x, yc - h / 2, zc - w / 2), O.V(x, yc - h / 2, zc + w / 2), O.V(x, yc + h / 2, zc + w / 2), O.V(x, yc + h / 2, zc - w / 2), O.V(x, yc - h / 2, zc - w / 2)], o.ok || 0.03, 0.02);
    O.nastavi({ mat: o.matL || 'kovina', col: o.lamela || [0.55, 0.56, 0.6] });
    for (let k = 1; k < n; k++) O.kv(x + d * 0.004, yc - h / 2 + h * k / n, zc, 0.03, 0.012, w - 0.02, [0, 0, -d * 0.5]);
    if (o.navp) for (let k = 1; k < o.navp; k++) O.kv(x + d * 0.006, yc, zc - w / 2 + w * k / o.navp, 0.02, h - 0.02, 0.012);
    O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] }); O.kv(x - d * 0.05, yc, zc, 0.012, h * 0.96, w * 0.96);   // za rešetko
  }
  // vrstni dizelski motor (tovornjak, terenec): blok, pokrov ventilov, brizgalke, turbo, hladilnik spredaj, jermen
  function dizel(O, x, y, o) {
    if (O.st < 2) return; const n = o.n || 6, kor = o.kor || 0.14, L = kor * n, ox = o.vzdolz !== false;
    O.nastavi({ mat: 'lak', cona: o.cona || 'spredaj', del: null, col: o.col || [0.55, 0.6, 0.66] }); O.kv(x, y, 0, L, 0.42, 0.42);
    O.nastavi({ mat: 'lak', col: o.ventili || [0.78, 0.14, 0.12] }); O.kv(x, y + 0.24, 0, L * 0.96, 0.07, 0.3);
    O.nastavi({ mat: 'kovina', col: [0.72, 0.73, 0.76] }); for (let k = 0; k < n; k++) { const xx = x - L / 2 + kor * (k + 0.5); O.valj([xx, y + 0.27, 0.06], [xx, y + 0.31, 0.06], 0.014, 0.014, 6); O.valj([xx, y + 0.1, -0.22], [xx, y + 0.04, -0.34], 0.026, 0.026, 8); }
    O.valj([x - L / 2, y + 0.04, -0.34], [x + L / 2, y + 0.04, -0.34], 0.04, 0.04, 10);   // izpušni zbiralnik
    O.nastavi({ mat: 'kovina', col: [0.62, 0.62, 0.65] }); O.valj([x + L / 2 - 0.1, y + 0.12, -0.42], [x + L / 2 - 0.1, y + 0.12, -0.28], 0.11, 0.11, 14); O.valj([x + L / 2 - 0.1, y + 0.12, -0.28], [x + L / 2 - 0.1, y + 0.12, -0.2], 0.07, 0.06, 10);   // turbo
    O.nastavi({ mat: 'kovina', col: [0.66, 0.67, 0.7] }); O.valj([x + L / 2 - 0.1, y + 0.2, -0.42], [x + L / 2 + 0.2, y + 0.3, -0.3], 0.05, 0.05, 8);
    O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] }); O.obroc([x + L / 2 + 0.03, y, 0], [1, 0, 0], 0.14, 0.012, 16); O.obroc([x + L / 2 + 0.03, y - 0.1, 0.1], [1, 0, 0], 0.07, 0.01, 12);   // jermen, jermenici
    O.nastavi({ mat: 'kovina', col: [0.55, 0.56, 0.6] }); O.valj([x + L / 2 + 0.01, y, 0], [x + L / 2 + 0.05, y, 0], 0.15, 0.15, 16);   // dušilec vibracij
    O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(x - L / 2 + 0.1, y + 0.2, 0.3, 0.16, 0.16, 0.12);   // posoda
    if (o.hlad) { const hx = o.hlad[0]; O.nastavi({ mat: 'kovina', col: [0.66, 0.67, 0.7] }); O.kv(hx, y + o.hlad[1], 0, 0.06, o.hlad[2], o.hlad[3]);
      O.nastavi({ mat: 'mat', col: [0.32, 0.33, 0.35] }); const nl = O.hi ? 14 : 6; for (let k = 0; k < nl; k++) O.kv(hx + 0.035, y + o.hlad[1] - o.hlad[2] * 0.45 + o.hlad[2] * 0.9 * k / (nl - 1), 0, 0.006, 0.008, o.hlad[3] - 0.03);
      O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.26] }); O.valj([hx - 0.04, y + o.hlad[1], 0], [hx - 0.1, y + o.hlad[1], 0], o.hlad[2] * 0.42, o.hlad[2] * 0.42, 16, true); }
  }
  // V-motor (limuzina, vran): dve glavi pod kotom, sesalni zbiralnik, filter, razdelilec ali tuljave
  function vmotor(O, x, y, o) {
    if (O.st < 2) return; const L = o.L || 0.62, n = o.n || 4;
    O.nastavi({ mat: 'lak', cona: o.cona || 'spredaj', del: null, col: o.col || [0.55, 0.6, 0.66] }); O.kv(x, y - 0.06, 0, L, 0.3, 0.36);
    for (const sd of [-1, 1]) { O.nastavi({ mat: 'lak', col: o.ventili || o.col || [0.55, 0.6, 0.66] }); O.kv(x, y + 0.1, sd * 0.24, L * 0.95, 0.07, 0.16, [sd * 0.5, 0, 0]);
      O.nastavi({ mat: 'kovina', col: [0.62, 0.62, 0.65] }); for (let k = 0; k < n; k++) { const xx = x - L / 2 + L * (k + 0.5) / n; O.valj([xx, y - 0.02, sd * 0.3], [xx, y - 0.1, sd * 0.42], 0.022, 0.022, 6); }
      O.valj([x - L / 2, y - 0.1, sd * 0.42], [x + L / 2, y - 0.12, sd * 0.42], 0.03, 0.03, 8);
      O.nastavi({ mat: 'mat', col: [0.86, 0.85, 0.8] }); for (let k = 0; k < n; k++) { const xx = x - L / 2 + L * (k + 0.5) / n; O.valj([xx, y + 0.12, sd * 0.32], [xx, y + 0.04, sd * 0.48], 0.007, 0.007, 5); } }
    O.nastavi({ mat: 'kovina', col: [0.66, 0.67, 0.7] }); O.kv(x, y + 0.13, 0, L * 0.8, 0.08, 0.2);
    if (o.filter !== false) { O.nastavi({ mat: o.filterMat || 'kovina', col: o.filterCol || [0.8, 0.81, 0.84] }); O.valj([x, y + 0.17, 0], [x, y + 0.24, 0], 0.2, 0.2, O.hi ? 20 : 12); O.nastavi({ mat: 'kovina', col: [0.7, 0.7, 0.72] }); O.valj([x, y + 0.24, 0], [x, y + 0.27, 0], 0.025, 0.025, 6); }
    O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] }); O.obroc([x + L / 2 + 0.04, y - 0.05, 0], [1, 0, 0], 0.11, 0.01, 14);
  }

  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['kamen'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const GUMA = [0.14, 0.14, 0.15], ALU = [0.7, 0.71, 0.74], OKV = [0.24, 0.24, 0.26], ORA = [0.9, 0.5, 0.12], JEK = [0.5, 0.51, 0.54];
    const FX = 2.0, RX = -2.2, R = 0.65, zk = 1.25 - 0.21;
    kolesa(O, [[FX, R, -zk, R, 0.42], [FX, R, zk, R, 0.42], [RX, R, -zk, R, 0.42], [RX, R, zk, R, 0.42]], { celjust: [0.86, 0.36, 0.14], matic: 8, disk: 0.5 });
    // napihovanje med vožnjo: vrtljivi ventil na pestu (gre s kolesom), cev do blatnika
    [[FX, -zk], [FX, zk], [RX, -zk], [RX, zk]].forEach(([x, z], i) => { const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', zf = z + sd * 0.215;
      if (!O.brezKolesa[i]) { O.nastavi({ mat: 'kovina', cona: S, del: 'kolo-' + i, col: ALU }); O.valj([x, R, zf], [x, R, zf + sd * 0.06], 0.045, 0.035, 10);
        O.nastavi({ mat: 'lak', col: [0.86, 0.2, 0.15] }); O.valj([x, R, zf + sd * 0.06], [x, R, zf + sd * 0.075], 0.03, 0.03, 8); }
      if (st >= 2) { O.nastavi({ mat: 'mat', cona: S, del: null, col: [0.2, 0.2, 0.21] }); O.trak([V(x, R + 0.02, zf + sd * 0.07), V(x - 0.08, R + 0.3, zf + sd * 0.04), V(x - 0.25, R + 0.62, sd * 1.1)], 0.012); } });
    // listnate vzmeti z dvojnimi blažilniki, omejilni trakovi; vijaki na loku blatnikov
    for (const X of [FX, RX]) for (const sd of [-1, 1]) { vzmetenje(O, X, 0.62, sd * 0.62, R, { tip: 'list', L: 1.4, blaz: ORA });
      if (st >= 2) { const S = sd < 0 ? 'levo' : 'desno'; O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.66, 0.67, 0.7] }); O.valj([X + 0.14, 0.7, sd * 0.66], [X + 0.18, 1.12, sd * 0.66], 0.032, 0.024, 8);
        O.nastavi({ mat: 'lak', col: ORA }); O.valj([X + 0.14, 0.76, sd * 0.66], [X + 0.15, 0.96, sd * 0.66], 0.042, 0.042, 10);
        O.nastavi({ mat: 'mat', col: [0.86, 0.75, 0.2] }); O.kv(X - 0.22, 0.95, sd * 0.6, 0.05, 0.34, 0.012); } }
    if (st >= 2) for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno'; O.nastavi({ mat: 'kovina', cona: S, del: null, col: JEK });
      for (let k = 0; k <= 6; k++) { const a = 0.72 + (Math.PI - 1.44) * k / 6; O.valj([FX + Math.cos(a) * 0.805, R + Math.sin(a) * 0.805, sd * 1.255], [FX + Math.cos(a) * 0.805, R + Math.sin(a) * 0.805, sd * 1.275], 0.014, 0.014, 6); }
      for (let k = 0; k <= 6; k++) { const a = 0.5 + (Math.PI - 0.6) * k / 6; O.valj([RX + Math.cos(a) * 0.75, R + Math.sin(a) * 0.75, sd * 1.255], [RX + Math.cos(a) * 0.75, R + Math.sin(a) * 0.75, sd * 1.275], 0.014, 0.014, 6); }
      for (let k = 0; k < 14; k++) O.valj([-2.8 + k * 0.42, 0.98, sd * 0.5], [-2.8 + k * 0.42, 0.98, sd * 0.515], 0.016, 0.016, 6); }   // vijaki na vzdolžnikih

    // ---- kabina: tesnila okna in vrat, prag, tesnilo vetrobrana, brisalca, ogledali ----
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: GUMA });
      O.trak([O.bok(0.08, 2.21, sd, 0.008), O.bok(1.1, 2.21, sd, 0.008)], 0.018);
      O.trak(O.crta(x => O.bok(x, 1.38, sd, 0.006), 0.08, 1.1, 4), 0.012); O.trak(O.crta(y => O.bok(1.115, y, sd, 0.006), 1.38, 2.2, 4), 0.012);
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: ALU }); for (let k = 0; k < 8; k++) { const p = O.bok(0.12 + k * 0.135, 1.42, sd, 0.012); O.krogla(p.x, p.y, p.z, 0.01); } } }
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: GUMA });
    O.trak([V(1.19, 2.23, -1.06), V(1.19, 2.23, 1.06)], 0.018); O.trak([V(0.975, 2.97, -1.04), V(0.975, 2.97, 1.04)], 0.016);
    for (const sd of [-1, 1]) O.trak([V(1.19, 2.23, sd * 1.07), V(0.975, 2.97, sd * 1.05)], 0.016);
    for (const z of [-0.5, 0.36]) brisalec(O, V(1.205, 2.235, z - 0.36), V(1.2, 2.25, z - 0.32), V(1.188, 2.3, z + 0.34));
    for (const sd of [-1, 1]) ogledalce(O, 1.12, 2.5, sd * 1.43, 0.17, 0.38);
    // ---- zajemalnik zraka ob desnem A-stebričku: cev, objemke, glava z rešetko ----
    O.nastavi({ mat: 'mat', cona: 'desno', del: null, col: OKV });
    O.trak([V(1.32, 1.7, 1.21), V(1.24, 2.1, 1.22), V(1.12, 2.55, 1.19), V(1.0, 2.98, 1.14), V(0.98, 3.12, 1.12)], 0.06);
    O.kv(1.04, 3.16, 1.12, 0.2, 0.12, 0.14);
    if (st >= 2) { O.nastavi({ mat: 'kovina', col: ALU }); for (const t of [[1.25, 2.05, 1.22], [1.1, 2.6, 1.185], [1.0, 2.95, 1.145]]) O.obroc(t, [0.1, 1, -0.02], 0.066, 0.01, 12);
      O.nastavi({ mat: 'mat', col: [0.34, 0.35, 0.37] }); for (let k = 0; k < 4; k++) O.kv(1.142, 3.12 + k * 0.025, 1.12, 0.004, 0.006, 0.12); }
    // ---- streha: štirje žarometi z odsevniki in lečami, obroba ----
    for (const z of [-0.66, -0.22, 0.22, 0.66]) okroglaLuc(O, 0.962, 3.18, z, 0.082, { cona: 'streha', del: null, obroc: [0.6, 0.61, 0.64] });
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: GUMA }); O.trak([V(-0.36, 3.0, -1.08), V(0.95, 3.0, -1.08)], 0.012); O.trak([V(-0.36, 3.0, 1.08), V(0.95, 3.0, 1.08)], 0.012);
    // ---- nagibni sprednji del: gumijaste zaponke na pokrovu, šiv ob blatnikih in steni kabine, rebra stranskih odprtin ----
    { const D = 'pokrov-motorja';
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: D, col: [0.3, 0.3, 0.32] });
      for (const sd of [-1, 1]) { O.trak([V(1.24, 1.665, sd * 0.82), V(2.9, 1.62, sd * 0.82)], 0.01); for (const x of [1.7, 2.6]) { O.kv(x, 1.84, sd * 0.81, 0.05, 0.22, 0.016); O.kv(x, 1.96, sd * 0.81, 0.09, 0.03, 0.02); } }
      O.trak([V(1.23, 2.07, -0.74), V(1.23, 2.07, 0.74)], 0.012);
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: ALU }); for (const sd of [-1, 1]) for (const x of [1.7, 2.6]) O.valj([x, 1.72, sd * 0.81], [x, 1.72, sd * 0.83], 0.018, 0.018, 6);
        O.nastavi({ mat: 'kovina', col: JEK }); for (const sd of [-1, 1]) O.valj([2.95, 1.13, sd * 1.0], [2.95, 1.17, sd * 1.0], 0.04, 0.04, 10); } }   // tečaja nagibanja
    // ---- nos: rešetka za varovalom, žarometa z odsevniki, kovinska zaščita pod motorjem, vijaki odbijača, zvari varovala ----
    resetka(O, 3.04, 1.55, 0, 1.18, 0.54, { n: 6, okvir: [0.3, 0.31, 0.33], lamela: [0.45, 0.46, 0.49], del: 'pokrov-motorja' });
    const poc = O.cona('spredaj') > 0.5, pocL = O.cona('levo') >= O.cona('desno');
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno'; pravLuc(O, 2.958, 1.36, sd * 0.96, 0.34, 0.15, { cona: 'spredaj', del: 'luc-spredaj-' + S, n: 2, poc: poc && (sd < 0) === pocL, okvir: [0.22, 0.22, 0.24] }); }
    if (st >= 2) { O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: JEK }); O.kv(2.72, 0.74, 0, 0.62, 0.02, 1.1); O.nastavi({ col: ALU }); for (const x of [2.5, 2.92]) for (const z of [-0.45, 0, 0.45]) O.valj([x, 0.728, z], [x, 0.72, z], 0.016, 0.016, 6); }
    { O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'odbijac-spredaj', col: ALU }); for (const z of [-1.0, -0.6, 0.6, 1.0]) for (const y of [0.78, 0.94]) O.valj([3.12, y, z], [3.13, y, z], 0.018, 0.018, 6);
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: [0.58, 0.59, 0.61] }); for (const z of [-0.74, -0.3, 0.3, 0.74]) for (const y of [1.5, 1.9]) O.krogla(3.1, y, z, 0.048); } }
    zaOdbijacem(O, 2.88, -2.96, 0.86, 1.9, null);
    // ---- servisno ohišje: zakovice, tečaji in zapahi omaric, zaponke trakov za lestvi, tečaji in ročaj loputi, zadnja vrata ----
    if (st >= 2) for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: ALU }); for (let k = 0; k < 16; k++) { O.krogla(-3.04 + k * 0.165, 1.46, sd * 0.905, 0.009); O.krogla(-3.04 + k * 0.165, 2.74, sd * 0.905, 0.009); }
      O.nastavi({ mat: 'kovina', col: JEK }); O.kv(-2.44, 2.63, sd * 0.91, 1.0, 0.03, 0.02); for (const x of [-2.78, -2.1]) O.kv(x, 2.32, sd * 0.95, 0.06, 0.05, 0.02);
      for (const x of [-2.6, -2.12]) O.kv(x, 1.92, sd * 0.928, 0.05, 0.02, 0.02); }
    O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: JEK }); O.kv(-1.6, 2.86, 0, 0.04, 0.03, 0.6); O.nastavi({ col: ALU }); O.valj([-0.86, 2.87, -0.15], [-0.86, 2.87, 0.15], 0.012, 0.012, 6);
    { O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'pokrov-prtljaznika', col: GUMA }); O.trak([V(-3.106, 1.74, -0.5), V(-3.106, 1.74, 0.5), V(-3.106, 2.7, 0.5), V(-3.106, 2.7, -0.5), V(-3.106, 1.74, -0.5)], 0.012);
      O.nastavi({ mat: 'kovina', col: JEK }); for (const y of [1.88, 2.56]) for (const sd of [-1, 1]) O.kv(-3.11, y, sd * 0.49, 0.02, 0.1, 0.05);
      O.nastavi({ mat: 'kovina', col: ALU }); O.valj([-3.115, 2.12, 0.04], [-3.115, 2.32, 0.04], 0.012, 0.012, 6); }
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      for (const [dy, c] of [[0.05, [0.92, 0.14, 0.1]], [-0.05, [0.95, 0.94, 0.9]]]) { O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'luc-zadaj-' + S, col: c }); O.kv(-3.112, 1.68 + dy, sd * 0.73, 0.004, 0.035, 0.14); }
      O.nastavi({ mat: 'steklo', cona: 'zadaj', del: 'luc-zadaj-' + S, col: [1, 0.45, 0.4] }); if (st >= 2) for (let k = 0; k < 4; k++) O.kv(-3.115, 1.6 + k * 0.05, sd * 0.73, 0.003, 0.006, 0.15); }
    { O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'odbijac-zadaj', col: ALU }); for (const z of [-0.85, -0.4, 0.4, 0.85]) O.valj([-3.13, 0.84, z], [-3.14, 0.84, z], 0.016, 0.016, 6); }
    izpuh(O, -3.0, 0.72, 0.62, 0.07, { col: [0.62, 0.62, 0.64] });
    // ---- rezervoarja: trakova, čepa; stopnice: rebra ----
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno'; O.nastavi({ mat: 'kovina', cona: S, del: null, col: JEK });
      for (const x of [-1.28, -0.68]) O.kv(x, 0.7, sd * 0.72, 0.04, 0.47, 0.44);
      O.nastavi({ mat: 'kovina', col: ALU }); O.valj([-0.8, 0.925, sd * 0.78], [-0.8, 0.96, sd * 0.78], 0.06, 0.06, 12);
      if (st >= 2) { O.nastavi({ mat: 'mat', col: [0.86, 0.2, 0.15] }); O.valj([-0.8, 0.96, sd * 0.78], [-0.8, 0.975, sd * 0.78], 0.04, 0.04, 10);
        O.nastavi({ mat: 'kovina', col: [0.6, 0.61, 0.64] }); for (const y of [0.685, 1.025]) for (let k = 0; k < 5; k++) O.kv(0.5 + k * 0.11, y + 0.003, sd * 1.08, 0.02, 0.006, 0.2); } }
    // ---- motor: vrstni dizel, hladilnik; notranjost: pasovi, volan, merilniki, stikala, roadbook, zaslon, gasilni aparat ----
    dizel(O, 1.95, 1.04, { n: 6, kor: 0.19, col: [0.5, 0.56, 0.62], ventili: [0.78, 0.2, 0.14], hlad: [2.78, 0.22, 0.56, 1.2] });
    if (st >= 2) {
      for (const z of [-0.56, 0.56, 0]) pas(O, z ? 0.3 : -0.03, 1.84, z, 0.7, { col: [0.86, 0.36, 0.14] });
      volan(O, 0.8, 2.16, -0.56, 0.22, { kraki: 3 });
      armatura(O, { x: 0.98, y: 2.05, z: -0.56, n: 3, r: 0.04 });
      stikala(O, 0.98, 1.98, 0, 0.5, { n: 8 });
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.26, 0.26, 0.28] }); O.kv(0.94, 2.14, 0.52, 0.04, 0.2, 0.3, [0, 0, 0.3]); O.kv(0.9, 2.02, 0.58, 0.12, 0.1, 0.2);
      O.nastavi({ mat: 'luc', col: [0.45, 0.65, 0.9] }); O.kv(0.918, 2.145, 0.52, 0.004, 0.16, 0.26, [0, 0, 0.3]);
      O.nastavi({ mat: 'mat', col: [0.9, 0.88, 0.8] }); O.kv(0.84, 2.03, 0.58, 0.004, 0.08, 0.16, [0, 0, 1.2]);
      O.nastavi({ mat: 'lak', col: [0.85, 0.15, 0.12] }); O.valj([-0.2, 1.4, 0.75], [-0.2, 1.76, 0.75], 0.055, 0.055, 12);
    }
    return O.konec();
  };
})();
