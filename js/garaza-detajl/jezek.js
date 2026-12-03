// Garaža, podrobni model: JEŽEK E (retro moderni električni mestni hatchback). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['jezek'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: LED pasova čez nos in rep, zaprta maska s satastim vzorcem in modro letvijo, ročaja v ravnini, vrata za polnjenje z obročem stanja, aerodinamični pokrovi platišč, steklena streha, pretvornik in oranžni kabli pod pokrovom.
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
      const zf = z + sd * (wd * 0.5 - 0.022), rm = r * 0.17, nm = o.brezMatic ? 0 : (o.matic || 5);
      O.nastavi(Object.assign({ mat: 'kovina', col: [0.62, 0.63, 0.66] }, C));
      if (brez) { O.valj([x, y, zl - sd * 0.05], [x, y, zl + sd * 0.03], r * 0.2, r * 0.17, 12); }
      for (let k = 0; k < nm; k++) {
        const a = k / nm * 6.283 + 0.3, px = x + Math.cos(a) * rm, py = y + Math.sin(a) * rm;
        if (brez) O.valj([px, py, zl + sd * 0.03], [px, py, zl + sd * 0.075], 0.007, 0.007, 5);
        else O.valj([px, py, zf - sd * 0.01], [px, py, zf + sd * 0.012], 0.014, 0.012, 6);
      }
      if (!brez && O.st >= 2 && !o.brezMatic) {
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
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'izpuh', col: o.col || KROM0 }); O.obroc([x, y + pov, z], [1, 0, 0], r, r * 0.16, O.hi ? 14 : 8);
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
    O.nastavi({ mat: 'lak', cona: 'spredaj', del: 'motor', col: o.col }); O.kv(x, y, 0.02, 0.2, 0.05, kor * n);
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
  window.GarazaDetajl['jezek'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const KROM = KROM0, ALU = ALU0, MODRA = [0.12, 0.62, 0.86], VN = [0.86, 0.32, 0.08], TEMNA = [0.16, 0.16, 0.17];
    const KOL = [[1.26, 0.31, -0.778, 0.31, 0.205], [1.26, 0.31, 0.778, 0.31, 0.205], [-1.28, 0.31, -0.778, 0.31, 0.205], [-1.28, 0.31, 0.778, 0.31, 0.205]];
    kolesa(O, KOL, { celjust: [0.2, 0.55, 0.8], matic: 4, disk: 0.6, boben: true, vzmet: [0.32, 0.32, 0.34] });
    // aerodinamični pokrov platišča: gladek obroč z režami za hlajenje in modrim središčem (gre s kolesom)
    if (st >= 2) KOL.forEach(([x, y, z, r, wd], i) => {
      if (O.brezKolesa[i]) return; const sd = z < 0 ? -1 : 1, zf = z + sd * (wd * 0.5 - 0.004);
      O.nastavi({ mat: 'mat', cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i, col: [0.22, 0.22, 0.24] });
      for (let k = 0; k < (O.hi ? 10 : 6); k++) { const a = k / (O.hi ? 10 : 6) * 6.283; O.kv(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, zf, r * 0.18, 0.014, 0.006, [0, 0, a + 1.2]); }
      O.nastavi({ mat: 'lak', col: MODRA }); O.obroc([x, y, zf], [0, 0, 1], r * 0.2, 0.006, 14);
    });

    // ---- šivi: vrata, kratek pokrov, peta vrata; ročaja v ravnini (izskočita pri dotiku) ----
    siviVrat(O, 0.886, -0.336, 0.32, 0.955);
    sivPokrova(O, 1.115, 1.846, 0.68, 0.6, 'spredaj', 'pokrov-motorja');
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: [0.2, 0.2, 0.22] }); { const p = O.bok(-0.2, 0.86, sd, 0.003); O.kv(p.x, p.y, p.z, 0.2, 0.034, 0.006); }
      O.nastavi({ mat: 'kovina', col: KROM }); { const p = O.bok(-0.2, 0.86, sd, 0.006); O.kv(p.x, p.y, p.z, 0.18, 0.018, 0.006); }
      if (st >= 2) { O.nastavi({ mat: 'luc', col: [0.85, 0.92, 1] }); const p = O.bok(-0.29, 0.86, sd, 0.008); O.kv(p.x, p.y, p.z, 0.012, 0.006, 0.003); }   // tipalo
      // smernik na boku (LED trak)
      O.nastavi({ mat: 'luc', cona: S, del: 'blatnik-' + S, col: [0.95, 0.6, 0.12] }); { const p = O.bok(1.0, 0.72, sd, 0.003); O.kv(p.x, p.y, p.z, 0.07, 0.012, 0.004); }
      // kamera pod ogledalom
      O.nastavi({ mat: 'mat', cona: S, del: 'ogledalo-' + S, col: TEMNA }); O.valj([0.97, 0.96, sd * 0.97], [0.97, 0.94, sd * 0.97], 0.012, 0.01, 8);
      ogledalce(O, 0.91, 1.02, sd * 0.955, 0.1, 0.07);
    }
    // vrata za polnjenje na desnem zadnjem boku: loputa, pod njo vtičnica z modrim obročem stanja
    { const odp = O.cona('desno') > 0.6;
      O.nastavi({ mat: 'mat', cona: 'desno', del: 'bok-desno', col: [0.2, 0.2, 0.22] }); O.obroc(O.bok(-1.62, 0.68, 1, 0.002), [0, 0, 1], 0.052, 0.004, 16);
      if (st >= 2) { O.nastavi({ mat: 'mat', col: TEMNA }); O.valj(O.bok(-1.62, 0.68, 1, -0.02), O.bok(-1.62, 0.68, 1, -0.004), 0.04, 0.04, 14); O.nastavi({ mat: 'luc', col: MODRA }); O.obroc(O.bok(-1.62, 0.68, 1, -0.006), [0, 0, 1], 0.036, 0.003, 14);
        O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); for (const [dy, dx] of [[0.012, -0.012], [0.012, 0.012], [-0.012, 0], [0.0, -0.022], [0, 0.022]]) O.valj(O.bok(-1.62 + dx, 0.68 + dy, 1, -0.012), O.bok(-1.62 + dx, 0.68 + dy, 1, -0.006), 0.005, 0.005, 6); }
      if (odp) { O.nastavi({ mat: 'lak', col: [0.7, 0.72, 0.75] }); const p = O.bok(-1.58, 0.68, 1, 0.04); O.kv(p.x, p.y, p.z, 0.1, 0.1, 0.006, [0, 0.9, 0]); } }

    // ---- nos: LED pasova čez nos (počita pri hudem trku), zaprta plošča maske s satasto teksturo, smerniki v odbijaču, kamera, senzorji ----
    const pocena = O.cona('spredaj') > 0.5, pocL = pocena && O.cona('levo') >= O.cona('desno');
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno', poc = pocena && (sd < 0) === pocL;
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'luc-spredaj-' + S, col: [0.18, 0.18, 0.2] }); O.kv(1.986, 0.7, sd * 0.31, 0.008, 0.07, 0.64);
      O.nastavi({ mat: 'luc', col: poc ? [0.4, 0.4, 0.38] : [0.96, 0.98, 1] }); O.kv(1.99, 0.7, sd * 0.31, 0.006, 0.02, 0.6);
      if (st >= 2) { O.nastavi({ mat: 'luc', col: poc ? [0.35, 0.35, 0.33] : [1, 1, 0.95] }); for (let k = 0; k < (O.hi ? 4 : 2); k++) O.valj([1.982, 0.675, sd * (0.12 + k * 0.1)], [1.99, 0.675, sd * (0.12 + k * 0.1)], 0.016, 0.016, 10); }
      if (poc) { O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.9] }); O.trak([V(1.995, 0.73, sd * 0.05), V(1.995, 0.7, sd * 0.25), V(1.995, 0.68, sd * 0.4), V(1.995, 0.71, sd * 0.55)], 0.004, 0.003); O.trak([V(1.995, 0.7, sd * 0.25), V(1.995, 0.665, sd * 0.3)], 0.004, 0.003); }
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.3, 0.3, 0.32] }); O.kv(1.982, 0.44, sd * 0.6, 0.008, 0.05, 0.13);
      O.nastavi({ mat: 'luc', col: [0.95, 0.6, 0.12] }); O.kv(1.986, 0.44, sd * 0.6, 0.004, 0.03, 0.11);
      if (st >= 2) { O.nastavi({ mat: 'lak', col: [0.5, 0.5, 0.52] }); for (const z of [0.2, 0.45]) O.valj([1.985, 0.4, sd * z], [1.99, 0.4, sd * z], 0.012, 0.012, 8); }   // parkirna senzorja
    }
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.22, 0.22, 0.24] }); O.kv(1.985, 0.572, 0, 0.008, 0.15, 0.9);
    if (st >= 2) { O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.33] }); for (let k = 0; k < (O.hi ? 15 : 8); k++) for (let j = 0; j < 3; j++) { const z = -0.42 + (k + (j % 2) * 0.5) * (0.84 / (O.hi ? 15 : 8)); if (Math.abs(z) < 0.43) O.kv(1.99, 0.53 + j * 0.04, z, 0.004, 0.02, 0.03, [0.785, 0, 0]); } }
    O.nastavi({ mat: 'lak', col: MODRA }); O.kv(1.992, 0.572, 0, 0.006, 0.02, 0.2);   // modra sredinska letev (kot pokrovčki koles)
    if (st >= 2) { O.nastavi({ mat: 'mat', col: TEMNA }); O.valj([1.982, 0.37, 0], [1.99, 0.37, 0], 0.018, 0.018, 10); O.nastavi({ mat: 'steklo', col: [0.3, 0.35, 0.45] }); O.valj([1.99, 0.37, 0], [1.993, 0.37, 0], 0.01, 0.01, 8); }
    zaOdbijacem(O, 1.86, -1.84, 0.42, 1.2, [0.04, 0.26, 0.9]);

    // ---- zadaj: LED pas čez peta vrata, okrasna letev, smerniki in meglenka v odbijaču, kamera, brisalec zadnjega stekla, spojler s tretjo zavorno lučjo ----
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'luc-zadaj-' + S, col: [0.2, 0.06, 0.06].map(v => Math.max(v, 0.13)) }); O.kv(-1.97, 0.76, sd * 0.31, 0.008, 0.15, 0.64);
      O.nastavi({ mat: 'luc', col: [0.9, 0.12, 0.1] }); for (const dy of [-0.05, 0, 0.05]) O.kv(-1.976, 0.76 + dy, sd * 0.31, 0.004, 0.012, 0.6);
      if (st >= 2) { O.nastavi({ mat: 'luc', col: [0.95, 0.95, 0.92] }); O.kv(-1.976, 0.76, sd * 0.55, 0.004, 0.06, 0.06); }
      O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'odbijac-zadaj', col: sd < 0 ? [0.9, 0.12, 0.1] : [0.95, 0.95, 0.92] }); O.kv(-1.975, 0.51, sd * 0.45, 0.006, 0.03, 0.12);
    }
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'pokrov-prtljaznika', col: ALU }); O.kv(-1.975, 0.585, 0, 0.008, 0.05, 1.1);
    if (st >= 2) { O.nastavi({ mat: 'mat', col: TEMNA }); O.valj([-1.97, 0.6, 0], [-1.982, 0.6, 0], 0.014, 0.014, 8);
      O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.21] }); O.valj([-1.93, 1.03, 0], [-1.955, 1.03, 0], 0.014, 0.012, 8); O.trak([V(-1.95, 1.03, 0), V(-1.88, 1.2, 0.3)], 0.006, 0.006); O.trak([V(-1.92, 1.1, 0.12), V(-1.86, 1.25, 0.42)], 0.008, 0.006); }
    O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'spojler', col: [0.9, 0.12, 0.1] }); O.kv(-1.73, 1.36, 0, 0.01, 0.012, 0.3);
    // tablica: vdolbina, lučka
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: KROM }); for (const z of [-0.2, 0.2]) O.krogla(-1.976, 0.48, z, 0.007);

    // ---- brisalca vetrobrana (skrita pod robom pokrova) ----
    const zvit = O.cona('spredaj') > 0.7 ? 0.05 : 0;
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'brisalci', col: [0.17, 0.17, 0.18] });
    for (const z of [-0.5, 0.05]) { O.valj([1.06, 0.95, z], [1.06, 0.975, z], 0.012, 0.01, 8); O.trak([V(1.05, 0.97, z), V(0.8, 1.06 + zvit, z + 0.38)], 0.006, 0.006); }

    // ---- steklena streha: tanki prečni nosilci, senčilo; strešna letvica ----
    if (st >= 2) { O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: [0.6, 0.6, 0.63] }); for (const x of [-0.9, -0.2]) { const a = O.vrh(x, -0.62, 0.004), b = O.vrh(x, 0.62, 0.004); O.trak([a, O.vrh(x, 0, 0.004), b], 0.03, 0.006); } }

    // ---- notranjost: dvobarvna sedeža, zaslona na plošči, ploščat volan, vrtljivi izbirnik vožnje, lebdeča konzola ----
    if (st >= 2) {
      for (const sd of [-1, 1]) sedez(O, -0.2, 0.42, sd * 0.36, { col: [0.82, 0.8, 0.74], col2: [0.24, 0.3, 0.38], w: 0.46, h: 0.62 });
      sedez(O, -1.1, 0.44, 0, { col: [0.82, 0.8, 0.74], col2: [0.24, 0.3, 0.38], w: 1.2, h: 0.55 });
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.82, 0.8, 0.74] }); O.kv(0.66, 0.78, 0, 0.18, 0.08, 1.4);
      O.nastavi({ mat: 'lak', col: [0.24, 0.3, 0.38] }); O.kv(0.62, 0.74, 0, 0.04, 0.03, 1.4);
      O.nastavi({ mat: 'steklo', col: [0.18, 0.2, 0.24] }); O.kv(0.58, 0.88, -0.36, 0.01, 0.1, 0.24, [0, 0, 0.2]); O.kv(0.62, 0.86, 0.02, 0.01, 0.13, 0.26, [0, 0, 0.25]);
      O.nastavi({ mat: 'luc', col: [0.3, 0.6, 0.85] }); O.kv(0.575, 0.88, -0.36, 0.004, 0.08, 0.21, [0, 0, 0.2]); O.kv(0.615, 0.86, 0.02, 0.004, 0.11, 0.23, [0, 0, 0.25]);
      volan(O, 0.42, 0.86, -0.36, 0.17, { kraki: 2, col: [0.2, 0.2, 0.22], sred: [0.82, 0.8, 0.74] });
      O.nastavi({ mat: 'mat', col: [0.24, 0.3, 0.38] }); O.kv(0.3, 0.55, 0, 0.5, 0.04, 0.2);
      O.nastavi({ mat: 'kovina', col: ALU }); O.valj([0.4, 0.58, 0], [0.4, 0.61, 0], 0.03, 0.03, 14); O.nastavi({ mat: 'luc', col: MODRA }); O.obroc([0.4, 0.61, 0], [0, 1, 0], 0.03, 0.003, 14);
    }

    // ---- pod pokrovom (električni pogon): pretvornik nad motorjem, oranžni visokonapetostni kabli, posodi hladila in zavor, 12-voltni akumulator ----
    if (st >= 2) {
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'motor', col: ALU }); O.kv(1.45, 0.62, 0, 0.42, 0.12, 0.6);
      for (let k = 0; k < (O.hi ? 7 : 4); k++) O.kv(1.45, 0.685, -0.25 + k * (0.5 / (O.hi ? 6 : 3)), 0.38, 0.012, 0.008);
      O.nastavi({ mat: 'lak', col: [0.3, 0.3, 0.33] }); O.valj([1.5, 0.42, -0.3], [1.5, 0.42, 0.3], 0.13, 0.13, O.hi ? 18 : 10);
      O.nastavi({ mat: 'mat', col: VN }); for (const z of [-0.12, 0, 0.12]) O.trak([V(1.24, 0.6, z), V(1.18, 0.5, z * 1.3), V(1.1, 0.3, z * 1.5)], 0.016, 0.016);
      O.trak([V(1.62, 0.62, 0.22), V(1.62, 0.5, 0.3)], 0.014, 0.014);
      O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.82] }); O.kv(1.3, 0.66, 0.5, 0.12, 0.12, 0.1); O.nastavi({ mat: 'lak', col: [0.95, 0.45, 0.6] }); O.valj([1.3, 0.72, 0.5], [1.3, 0.75, 0.5], 0.025, 0.025, 8);
      O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(1.25, 0.66, -0.55, 0.08, 0.1, 0.08); O.nastavi({ mat: 'lak', col: [0.95, 0.8, 0.1] }); O.valj([1.25, 0.71, -0.55], [1.25, 0.73, -0.55], 0.02, 0.02, 8);
      O.nastavi({ mat: 'mat', col: TEMNA }); O.kv(1.63, 0.5, 0.42, 0.18, 0.14, 0.12);
    }
    return O.konec();
  };
})();
