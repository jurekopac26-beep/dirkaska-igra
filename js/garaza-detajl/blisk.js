// Garaža, podrobni model: BLISK 30 (dirkalnik za veliko nagrado iz 30-ih z vrstnim osmovaljnikom in kompresorjem). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['blisk'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: brez luči in vrat; rebrasti bobni za žičnimi naperami, osrednje matice z ušesi, tornni blažilniki in listne vzmeti, usnjena jermena čez pokrov, zunanja prestavna ročica, kovičena pločevina.
(function () {
  'use strict';
  // ---- orodje (kot v skupini mali, dopolnjeno z lik in diskom; enako v vseh datotekah skupine super; vsaka datoteka je samostojna) ----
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
    // ravna ploskev (konveksen mnogokotnik iz točk Vector3), vidna z obeh strani
    function lik(t) {
      const c = t.reduce((a, b) => a.clone().add(b), V(0, 0, 0)).divideScalar(t.length), p = [];
      for (let i = 0; i < t.length; i++) { const a = t[i], b = t[(i + 1) % t.length]; p.push(c.x, c.y, c.z, a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, b.x, b.y, b.z, a.x, a.y, a.z); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); daj(g);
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
    return { st, hi, sk, cona, lost, brezKolesa, rez, bok, vrh, nastavi, kv, valj, obroc, krogla, trak, lik, crta, konec, V };
  }
  // kolesa: čeljust zavore (stoji, zato sedi ob disku nad osjo), matice, pokrovček pesta, ventil; pri odtrganem kolesu ostaneta pesto in čeljust
  // kolesa = [[x, y, z, r, wd], …] (spredaj levo, spredaj desno, zadaj levo, zadaj desno), o = { celjust: barva, matic, boben: zadaj boben }
  function kolesa(O, kol, o) {
    kol.forEach((w, i) => {
      const [x, y, z, r, wd] = w, sd = z < 0 ? -1 : 1, spredaj = i < 2, brez = !!O.brezKolesa[i];
      const C = { cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i }, zl = z + sd * (wd * 0.5 - 0.075);   // ravnina za naperami
      if (O.st >= 2 && !(o.boben && !spredaj)) {
        // prezračevani disk: dve plošči z režo in rebri vmes, zvonec v sredini (pri odtrganem kolesu ostane)
        const rd0 = r * (o.disk || 0.6), zd = zl - sd * 0.03;
        O.nastavi(Object.assign({ mat: 'kovina', col: [0.6, 0.6, 0.62] }, C));
        for (const dz of [-0.011, 0.011]) O.valj([x, y, zd + sd * (dz - 0.005)], [x, y, zd + sd * (dz + 0.005)], rd0, rd0, O.hi ? 24 : 12);
        O.nastavi({ col: [0.36, 0.36, 0.38] }); O.valj([x, y, zd - sd * 0.007], [x, y, zd + sd * 0.007], rd0 * 0.97, rd0 * 0.97, O.hi ? 24 : 12, true);
        O.nastavi({ col: [0.5, 0.5, 0.52] }); O.valj([x, y, zd + sd * 0.016], [x, y, zd + sd * 0.04], r * 0.3, r * 0.3, 14);
        if (O.st >= 3) { O.nastavi({ col: [0.3, 0.3, 0.32] }); for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283, rr = rd0 * (0.62 + 0.22 * (k % 3) / 2); O.valj([x + Math.cos(a) * rr, y + Math.sin(a) * rr, zd + sd * 0.0165], [x + Math.cos(a) * rr, y + Math.sin(a) * rr, zd + sd * 0.0175], 0.006, 0.006, 5); } }
      }
      if (!(o.boben && !spredaj)) {
        // čeljust: lok nad diskom, proti sredini avta
        O.nastavi(Object.assign({ mat: 'lak', col: o.celjust }, C));
        const rd = r * (spredaj ? 0.56 : 0.5), a0 = spredaj ? 2.2 : 0.95, n = O.hi ? 5 : 3, da = 0.62 / n;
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
      if (O.st >= 2) {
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

  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['blisk'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const KROM = KROM0, ALU = ALU0, USNJE = [0.42, 0.26, 0.15], JEKLO = [0.4, 0.41, 0.44], IZP = [0.46, 0.42, 0.38], MED = [0.72, 0.56, 0.3];

    // ---- kolesa: rebrasti bobni zavor za naperami (ostanejo pri odtrganem kolesu), osrednja matica z ušesi, tornni blažilnik ob osi ----
    [[1.3, 0.36, -0.6], [1.3, 0.36, 0.6], [-1.1, 0.36, -0.6], [-1.1, 0.36, 0.6]].forEach(([x, y, z], i) => {
      const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', brez = !!O.brezKolesa[i];
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.5, 0.5, 0.52] });
      O.valj([x, y, z - sd * 0.06], [x, y, z + sd * 0.02], 0.2, 0.2, O.hi ? 22 : 12);
      if (st >= 2) { O.nastavi({ col: [0.38, 0.38, 0.4] }); for (let k = 0; k < (O.hi ? 16 : 10); k++) { const a = k / (O.hi ? 16 : 10) * 6.283; O.kv(x + Math.cos(a) * 0.205, y + Math.sin(a) * 0.205, z - sd * 0.02, 0.016, 0.018, 0.075, [0, 0, a]); } }
      O.nastavi({ col: [0.62, 0.63, 0.66] }); O.valj([x, y, z + sd * 0.02], [x, y, z + sd * 0.05], 0.05, 0.045, 10);       // pesto
      if (!brez) {
        O.nastavi({ mat: 'kovina', cona: S, del: 'kolo-' + i, col: KROM });                                                      // osrednja matica z dvema ušesoma
        O.valj([x, y, z + sd * 0.06], [x, y, z + sd * 0.1], 0.046, 0.04, 6);
        O.kv(x, y, z + sd * 0.09, 0.024, 0.15, 0.022, [0, 0, i % 2 ? 0.3 : -0.3]);
        if (st >= 2) { O.nastavi({ col: [0.82, 0.62, 0.3] }); O.obroc([x, y, z + sd * 0.101], [0, 0, 1], 0.03, 0.004, 10); }
      }
      if (st >= 2) {                                                                                                            // tornni blažilnik: ročica od osi do okvirja
        O.nastavi({ mat: 'kovina', cona: S, del: null, col: JEKLO });
        const xb = x + (i < 2 ? -0.16 : 0.16);
        O.valj([xb, 0.37, sd * 0.47], [xb, 0.37, sd * 0.43], 0.055, 0.055, 12);
        O.nastavi({ col: [0.25, 0.24, 0.22] }); O.valj([xb, 0.37, sd * 0.485], [xb, 0.37, sd * 0.47], 0.04, 0.04, 6);
        O.nastavi({ col: JEKLO }); O.trak([V(xb, 0.37, sd * 0.49), V(x, 0.335, sd * 0.5)], 0.012, 0.008);
        O.nastavi({ col: [0.32, 0.33, 0.36] }); for (let k = 0; k < 4; k++) O.kv(x, i < 2 ? 0.25 + k * 0.014 : 0.26 + k * 0.014, sd * 0.27, 0.78 - k * 0.14, 0.008, 0.052);   // listi vzmeti
        O.nastavi({ col: [0.55, 0.56, 0.6] }); for (const dx of [-0.05, 0.05]) O.trak([V(x + dx, 0.31, sd * 0.25), V(x + dx, 0.31, sd * 0.29), V(x + dx, 0.23, sd * 0.29), V(x + dx, 0.23, sd * 0.25)], 0.006, 0.006);   // objemki
      }
    });
    if (st >= 2) {   // krmilni drog in sponski drog spredaj
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: JEKLO });
      O.valj([1.18, 0.33, -0.52], [1.18, 0.33, 0.52], 0.012, 0.012, 6);
      O.valj([1.24, 0.4, 0.5], [0.55, 0.46, 0.38], 0.013, 0.013, 6);
    }

    // ---- pokrov motorja: robovi rež, šarnirski trak po sredini, sponke ob straneh; usnjena jermena z zaponko (pri hudem udarcu spredaj odpeta) ----
    O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'pokrov-motorja', col: ALU });
    O.trak(O.crta(x => O.vrh(x, 0, 0.007), 0.43, 1.5, 4), 0.012, 0.004);
    if (st >= 2) for (let k = 0; k < (O.hi ? 18 : 9); k++) { const x = 0.45 + k * (1.04 / (O.hi ? 17 : 8)); O.valj(O.vrh(x, 0, 0.008), O.vrh(x, 0, 0.012), 0.005, 0.005, 5); }
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno';
      if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'pokrov-motorja', col: [0.12, 0.12, 0.13] });
        for (let i = 0; i < 10; i++) { const x = 0.58 + i * 0.0587 + 0.011; O.kv(x, 0.596, sd * (O.rez(x).w + 0.001), 0.018, 0.1, 0.003); }
        O.nastavi({ mat: 'kovina', col: KROM }); for (let i = 0; i < 10; i++) { const x = 0.58 + i * 0.0587 + 0.011; O.trak([O.bok(x - 0.012, 0.656, sd, 0.006), O.bok(x + 0.012, 0.656, sd, 0.006)], 0.005, 0.004); } }
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'pokrov-motorja', col: KROM }); for (const x of [0.55, 1.42]) O.kv(...O.bok(x, 0.66, sd, 0.008).toArray(), 0.04, 0.02, 0.008);   // sponke pokrova
    }
    { const odpeta = O.cona('spredaj') > 0.6;
      for (const xc of [0.74, 1.28]) {
        const r = O.rez(xc);
        O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'pokrov-motorja', col: KROM });
        O.trak([V(xc - 0.02, r.ybelt - 0.012, r.w + 0.014), V(xc + 0.02, r.ybelt - 0.012, r.w + 0.014), V(xc + 0.02, r.ybelt - 0.048, r.w + 0.014), V(xc - 0.02, r.ybelt - 0.048, r.w + 0.014), V(xc - 0.02, r.ybelt - 0.012, r.w + 0.014)], 0.005, 0.005);
        O.nastavi({ mat: 'mat', col: USNJE });
        if (odpeta) O.trak([V(xc, r.ybelt - 0.03, r.w + 0.016), V(xc + 0.03, r.ybelt - 0.14, r.w + 0.03), V(xc + 0.01, r.ybelt - 0.2, r.w + 0.04)], 0.03, 0.005);
        else O.kv(xc, r.ybelt - 0.085, r.w + 0.012, 0.03, 0.07, 0.006);
        if (st >= 2) { O.nastavi({ mat: 'mat', col: [0.3, 0.18, 0.1] }); for (const y of [r.yt - 0.03, r.ybelt + 0.04]) O.kv(xc, y, -(r.w + 0.009), 0.032, 0.012, 0.004); }
      } }

    // ---- maska hladilnika: kamnita mreža za letvami, vijaki okvirja, krilati čep s termometrom, ročica zagonske ročke spodaj ----
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.2, 0.2, 0.21] });
    { const cy = 0.575, X = (y) => 1.816 - (y - cy) * 0.1;
      for (let k = -4; k <= 4; k++) { const y = cy + k * 0.05, hz = 0.166 * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / 0.23, 2))) - 0.014; if (hz > 0.02) O.trak([V(X(y), y, -hz), V(X(y), y, hz)], 0.003, 0.003); }
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: KROM }); for (let k = 0; k < (O.hi ? 14 : 8); k++) { const a = k / (O.hi ? 14 : 8) * 6.283, y = cy + Math.sin(a) * 0.257; O.krogla(1.814 - (y - cy) * 0.1 + 0.004, y, Math.cos(a) * 0.187, 0.006); } }
      O.nastavi({ mat: 'kovina', col: KROM }); O.kv(1.73, 0.885, 0, 0.012, 0.012, 0.11); O.krogla(1.73, 0.885, -0.055, 0.012); O.krogla(1.73, 0.885, 0.055, 0.012);
      if (st >= 2) { O.nastavi({ mat: 'steklo', col: [0.85, 0.9, 0.92] }); O.valj([1.735, 0.9, 0], [1.735, 0.93, 0], 0.016, 0.016, 8); }
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: KROM }); O.valj([1.88, 0.33, 0], [1.75, 0.33, 0], 0.012, 0.012, 6); O.valj([1.89, 0.33, 0], [1.89, 0.37, 0], 0.01, 0.01, 6); }
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: [0.55, 0.12, 0.08] }); for (const sd of [-1, 1]) O.valj([1.72, 0.27, sd * 0.24], [1.72, 0.26, sd * 0.32], 0.02, 0.02, 6); }   // ročici za vleko

    // ---- vrstna osmica pod pokrovom: svečke s kabli, razdelilnik, rebrasti kompresor, uplinjač, oljni čep ----
    if (st >= 2) {
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: [0.88, 0.86, 0.8] });
      for (let k = 0; k < 8; k++) { const x = 0.58 + k * 0.105; O.valj([x, 0.56, 0.11], [x, 0.6, 0.13], 0.008, 0.008, 6); }
      O.nastavi({ mat: 'mat', col: [0.62, 0.12, 0.08] }); for (let k = 0; k < 8; k++) { const x = 0.58 + k * 0.105; O.trak([V(x, 0.6, 0.13), V(x + 0.02, 0.66, 0.1), V(1.36, 0.66, 0.06)], 0.005, 0.005); }
      O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.21] }); O.valj([1.36, 0.6, 0.06], [1.36, 0.68, 0.06], 0.035, 0.03, 10);
      O.nastavi({ mat: 'kovina', col: [0.6, 0.6, 0.62] }); for (let k = 0; k < 7; k++) O.obroc([1.45 - k * 0.03, 0.43, -0.13], [1, 0, 0], 0.085, 0.006, 12);
      O.nastavi({ mat: 'kovina', col: MED }); O.valj([1.2, 0.36, -0.15], [1.2, 0.47, -0.15], 0.035, 0.035, 10); O.valj([0.62, 0.66, -0.06], [0.62, 0.7, -0.06], 0.025, 0.025, 8);
      O.nastavi({ mat: 'kovina', col: KROM }); for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) O.krogla(0.6 + k * 0.15, 0.655, sd * 0.055 + sd * 0.035, 0.008);
      O.nastavi({ mat: 'kovina', col: IZP }); for (let k = 0; k < 8; k++) { const x = 0.56 + k * 0.105; O.valj([x, 0.5, 0.11], [x + 0.02, 0.51, 0.18], 0.017, 0.017, 6); }
    }

    // ---- izpuh: valovita gibka cev za zbiralnikom, objemke, rob megafona; pri udarcu zadaj ali desno povešen ----
    { const pov = Math.max(O.cona('zadaj'), O.cona('desno')) > 0.5 ? -0.03 : 0;
      O.nastavi({ mat: 'kovina', cona: 'desno', del: 'pipeR', col: [0.6, 0.56, 0.5] });
      for (let k = 0; k < (O.hi ? 9 : 5); k++) O.obroc([0.4 - k * 0.045, 0.395, 0.43], [1, 0, 0], 0.05, 0.006, O.hi ? 12 : 8);
      O.nastavi({ col: KROM }); for (const x of [-0.3, -0.9]) { const t = (0.45 - x) / 1.95, y = 0.395 - t * 0.02 + pov * (1 - x) / 2.5; O.obroc([x, y, 0.43 - t * 0.03], [1, 0, 0], 0.052, 0.008, 10); }
      O.nastavi({ mat: 'kovina', col: IZP }); O.obroc([-1.68, 0.385 + pov, 0.35], [-0.96, 0.05, -0.27], 0.074, 0.008, O.hi ? 16 : 10);
      if (st >= 2) { O.nastavi({ mat: 'mat', col: [0.16, 0.15, 0.14] }); O.valj([-1.66, 0.385 + pov, 0.355], [-1.69, 0.386 + pov, 0.347], 0.062, 0.062, 10); } }

    // ---- kabina: plošča z merilniki (obroči, kazalci), stikala, ročna črpalka goriva, zunanja prestavna in ročna zavora na desni, kovice ob robu ----
    if (st >= 2) {
      O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: KROM });
      for (const z of [-0.09, 0.09]) O.obroc([0.072, 0.815, z], [1, 0, 0], 0.036, 0.004, 14);
      O.nastavi({ mat: 'mat', col: [0.15, 0.15, 0.16] }); for (const z of [-0.09, 0.09]) O.kv(0.069, 0.825, z + 0.008, 0.002, 0.026, 0.003, [0.6, 0, 0]);
      O.nastavi({ mat: 'kovina', col: KROM }); for (const z of [-0.16, -0.02, 0.02]) O.valj([0.075, 0.78, z], [0.055, 0.78, z], 0.004, 0.003, 5);
      O.nastavi({ mat: 'kovina', col: MED }); O.valj([0.05, 0.6, 0.14], [0.05, 0.72, 0.14], 0.016, 0.016, 8); O.valj([0.05, 0.72, 0.14], [0.02, 0.76, 0.14], 0.005, 0.005, 5);
      O.nastavi({ mat: 'kovina', cona: 'desno', del: null, col: KROM });
      O.valj([-0.12, 0.42, 0.4], [-0.2, 0.86, 0.41], 0.01, 0.01, 6); O.krogla(-0.2, 0.87, 0.41, 0.022);
      O.valj([-0.3, 0.42, 0.4], [-0.26, 0.82, 0.41], 0.01, 0.01, 6); O.kv(-0.26, 0.83, 0.41, 0.014, 0.05, 0.016);
      O.nastavi({ mat: 'kovina', col: [0.35, 0.36, 0.38] }); O.kv(-0.2, 0.45, 0.39, 0.14, 0.02, 0.02); for (let k = 0; k < 6; k++) O.kv(-0.17 - k * 0.012, 0.48, 0.392, 0.004, 0.01, 0.006);
      O.nastavi({ mat: 'mat', cona: 'streha', col: [0.36, 0.2, 0.12] }); for (let k = 0; k < 3; k++) for (const z of [-0.1, 0, 0.1]) O.krogla(-0.36 + k * 0.1, 0.316, z, 0.01);
    }
    if (st >= 2) for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: ALU });
      for (let k = 0; k < (O.hi ? 14 : 7); k++) { const x = 0.4 - k * (1.1 / (O.hi ? 13 : 6)); O.krogla(...O.bok(x, O.rez(x).yb + 0.04, sd, 0.002).toArray(), 0.005); }
      O.nastavi({ cona: 'zadaj', del: 'pokrov-prtljaznika' }); for (let k = 0; k < (O.hi ? 8 : 4); k++) { const x = -0.8 - k * (0.8 / (O.hi ? 7 : 3)); O.krogla(...O.bok(x, O.rez(x).ybelt - 0.02, sd, 0.002).toArray(), 0.005); }
    }

    // ---- rep: jermen čez rep, krilati čep goriva, zračnik ----
    O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'pokrov-prtljaznika', col: USNJE });
    { const r = O.rez(-1.45); O.trak([V(-1.45, r.ybelt, -r.w - 0.008), V(-1.45, r.yt + 0.01, -r.wt - 0.006), V(-1.45, r.yt + r.cr + 0.009, 0), V(-1.45, r.yt + 0.01, r.wt + 0.006), V(-1.45, r.ybelt, r.w + 0.008)], 0.03, 0.004);
      O.nastavi({ mat: 'kovina', col: KROM }); O.kv(-1.45, r.ybelt - 0.005, r.w + 0.012, 0.04, 0.03, 0.006); }
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'pokrov-prtljaznika', col: MED }); O.kv(-1.28, 0.84, 0, 0.02, 0.02, 0.12); O.valj([-1.2, 0.81, 0.05], [-1.2, 0.85, 0.05], 0.006, 0.004, 5);

    // ---- zadaj: diferencial, gred, rezervoar (vidno skozi odprtine) ----
    if (st >= 2) { O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: [0.42, 0.42, 0.44] }); O.krogla(-1.1, 0.345, 0, 0.09);
      O.nastavi({ col: [0.3, 0.3, 0.32] }); O.valj([-1.02, 0.34, 0], [-0.3, 0.3, 0], 0.025, 0.025, 6); }
    return O.konec();
  };
})();
