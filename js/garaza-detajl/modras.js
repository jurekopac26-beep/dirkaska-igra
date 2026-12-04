// Garaža, podrobni model: MODRAS V10 (superšportnik z V10 na sredini in pogonom na vsa štiri kolesa). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['modras'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: puščičasta žarometa na pobočju nosu, šesterokotni zajemi z mrežo, V10 pod steklom (rdeči pokrovi, deset tuljav), šesterokotne zadnje luči, štiri šesterokotne cevi, rumene čeljusti.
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
  window.GarazaDetajl['modras'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const SIV = SIV0, GUMA = [0.13, 0.13, 0.14], KROM = KROM0, ALU = ALU0, RDE = [0.76, 0.09, 0.06], MREZA = [0.2, 0.2, 0.21], PAS = [0.44, 0.1, 0.07];
    kolesa(O, [[1.36, 0.33, -0.83, 0.33, 0.25], [1.36, 0.33, 0.83, 0.33, 0.25], [-1.26, 0.33, -0.83, 0.33, 0.25], [-1.26, 0.33, 0.83, 0.33, 0.25]], { celjust: [0.95, 0.78, 0.12], matic: 5, disk: 0.68, vzmet: [0.95, 0.78, 0.12] });

    // ---- šivi: vrata (brez kljuke na površju: skrita v reži nad šesterokotnim zajemom), pokrov spredaj, stekleni pokrov motorja ----
    siviVrat(O, 0.88, -0.38, 0.32, 0.76);
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno';
      if (st >= 2) {
        O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: GUMA }); O.trak(O.crta(x => O.bok(x, O.rez(x).ybelt + 0.01, sd, 0.006), -0.38, 0.88, 6), 0.018);
        O.nastavi({ col: [0.2, 0.2, 0.21] }); O.kv(-0.3, 0.72, sd * 0.936, 0.13, 0.024, 0.01);                            // reža kljuke
        // mreža v bočnem šesterokotnem zajemu za vrati (zajem zraka za hladilnik motorja): štiri vodoravne letve
        O.nastavi({ mat: 'mat', cona: S, del: 'bok-' + S, col: MREZA });
        for (const y of [0.44, 0.5, 0.6, 0.66, 0.72]) { const x0 = -0.5 - Math.abs(y - 0.55) * 0.3, x1 = -0.83 + Math.abs(y - 0.55) * 0.2; O.trak([O.bok(x0, y, sd, -0.004), O.bok(x1, y, sd, -0.004)], 0.008, 0.008); }
      }
      // šiv prednjega in zadnjega odbijača na boku
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: SIV }); O.trak(O.crta(y => O.bok(1.86 + (y - 0.2) * 0.25, y, sd), 0.2, 0.5, 3), 0.01);
      O.nastavi({ cona: 'zadaj', del: 'odbijac-zadaj' }); O.trak(O.crta(y => O.bok(-1.86, y, sd), 0.2, 0.62, 3), 0.01);
    }
    sivPokrova(O, 0.92, 2.08, 0.66, 0.5, 'spredaj', 'pokrov-motorja');
    O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'pokrov-prtljaznika', col: SIV });
    for (const x of [-1.8, -1.87, -1.94, -2.01]) { const p = O.vrh(x, 0, 0.016); O.trak([V(x, p.y, -0.7), V(x, p.y, 0.7)], 0.012, 0.004); }   // tesnili letev zračnika
    if (st >= 2) {
      // tesnilo okoli steklenega pokrova (zgoraj pritrjen na tečaj pri x −0.8) in dva plinska blažilnika
      O.nastavi({ col: GUMA }); for (const sd of [-1, 1]) O.trak([O.vrh(-0.79, sd * 0.61, 0.012), O.vrh(-1.26, sd * 0.69, 0.012), O.vrh(-1.76, sd * 0.75, 0.012)], 0.014, 0.006);
      O.trak(O.crta(z => O.vrh(-1.76, z, 0.012), -0.75, 0.75, 6), 0.014, 0.006);
    }

    // ---- V10 pod steklom: rdeča pokrova odmičnih gredi, po pet vžigalnih tuljav, sesalni zbiralnik, dušilni loputi, izpušna kolektorja ----
    if (st >= 2) {
      const yB = O.rez(-1.24).yt - 0.05;
      O.nastavi({ mat: 'lak', cona: 'zadaj', del: null, col: RDE });
      for (const sd of [-1, 1]) O.kv(-1.24, yB - 0.05, sd * 0.2, 0.82, 0.05, 0.12, [sd * 0.3, 0, 0]);
      O.nastavi({ mat: 'mat', col: [0.17, 0.17, 0.18] });
      for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = -1.56 + i * 0.16; O.kv(x, yB - 0.015, sd * 0.2, 0.05, 0.03, 0.05); O.valj([x, yB, sd * 0.2], [x, yB + 0.012, sd * 0.27], 0.006, 0.006, 5); }
      O.nastavi({ mat: 'kovina', col: ALU });
      O.kv(-1.26, yB - 0.03, 0, 0.66, 0.06, 0.13);                                                                          // sesalni zbiralnik
      for (let i = 0; i < 5; i++) O.kv(-1.5 + i * 0.12, yB + 0.003, 0, 0.012, 0.012, 0.14);                                // rebra zbiralnika
      for (const sd of [-1, 1]) O.valj([-0.86, yB - 0.03, sd * 0.05], [-0.8, yB - 0.035, sd * 0.05], 0.042, 0.042, 12);       // dušilni loputi
      O.nastavi({ mat: 'kovina', col: [0.45, 0.4, 0.36] });
      for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = -1.56 + i * 0.16; O.valj([x, yB - 0.1, sd * 0.28], [x - 0.04, yB - 0.18, sd * 0.36], 0.018, 0.018, 6); }
      O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(-0.92, yB - 0.06, 0.4, 0.1, 0.1, 0.1); O.nastavi({ col: [0.95, 0.8, 0.1] }); O.valj([-1.0, yB - 0.08, -0.36], [-1.0, yB, -0.36], 0.008, 0.008, 5);
      if (st >= 3) { O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] }); for (const sd of [-1, 1]) O.valj([-0.9, yB - 0.04, sd * 0.3], [-0.9, yB - 0.18, sd * 0.62], 0.05, 0.05, 10); }   // dovoda zraka iz bočnih zajemov
    }

    // ---- luči ----
    const pocena = O.cona('spredaj') > 0.5, pocL = pocena && O.cona('levo') >= O.cona('desno'), gor = [0.6, 0.8, 0];
    const hx = (sd, z) => [2.225 - (z - 0.38) * 0.38, z];                       // os črnega ohišja žarometa na pobočju nosu
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno', poc = pocena && (sd < 0) === pocL;
      // žaromet: obroba ohišja, dva projektorja z odsevnikom in lečo, puščica dnevne luči (pri hudem trku spredaj počena)
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'luc-spredaj-' + S, col: [0.3, 0.3, 0.32] });
      O.trak([[2.225, 0.38], [2.165, 0.775], [2.102, 0.778], [2.096, 0.72], [2.175, 0.35], [2.225, 0.38]].map(([x, z]) => O.vrh(x, sd * z, 0.008)), 0.008, 0.006);
      for (const z of [0.45, 0.58]) {
        const [x] = hx(sd, z), p = O.vrh(x - 0.03, sd * z, 0.004);
        O.nastavi({ mat: 'kovina', col: ALU }); O.obroc(p, gor, 0.026, 0.006, 12);
        if (st >= 2) { O.nastavi({ col: [0.78, 0.8, 0.84] }); O.valj(p.clone().sub(V(0.012, 0.016, 0)), p, 0.024, 0.016, 12, true); }
        O.nastavi({ mat: 'luc', col: poc ? [0.35, 0.35, 0.33] : [1, 0.98, 0.92] }); O.krogla(p.x, p.y + 0.002, p.z, 0.017, 1, 0.5, 1);
      }
      O.nastavi({ mat: 'luc', col: poc ? [0.4, 0.4, 0.38] : [0.94, 0.96, 1] });
      O.trak([O.vrh(2.196, sd * 0.535, 0.012), O.vrh(2.113, sd * 0.726, 0.012)], 0.01, 0.004);
      O.nastavi({ mat: 'steklo', col: poc ? [0.6, 0.6, 0.58] : [0.92, 0.96, 1] });
      O.lik([[2.222, 0.385], [2.163, 0.77], [2.104, 0.773], [2.099, 0.722], [2.176, 0.357]].map(([x, z]) => O.vrh(x, sd * z, 0.016)));
      if (poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); O.trak([O.vrh(2.2, sd * 0.42, 0.02), O.vrh(2.16, sd * 0.53, 0.02), O.vrh(2.15, sd * 0.6, 0.02), O.vrh(2.12, sd * 0.7, 0.02)], 0.005, 0.003); }
      // sprednja šesterokotna zajema: mreža za letvijo, hladilnika za njima (pogon na vsa štiri kolesa: hladilnika ob straneh)
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: MREZA });
      for (const y of [0.17, 0.2, 0.28, 0.305]) O.trak([V(2.258, y, sd * (0.34 + Math.abs(y - 0.24) * 0.6)), V(2.258, y, sd * (0.78 - Math.abs(y - 0.24) * 0.8))], 0.006, 0.006);
      for (let k = 0; k < 6; k++) { const z = 0.4 + k * 0.065; O.trak([V(2.257, 0.15, sd * z), V(2.257, 0.32, sd * z)], 0.005, 0.006); }
      if (st >= 2) { O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: ALU }); O.kv(2.12, 0.24, sd * 0.56, 0.035, 0.18, 0.4, [0, sd * 0.35, 0]); }
      // zadnji šesterokotni luči: obroba, dve šesterokotni luči z odsevnikom in lečo
      O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'luc-zadaj-' + S, col: [0.3, 0.3, 0.32] });
      O.trak([[0.36, 0.848], [0.4, 0.922], [0.77, 0.925], [0.832, 0.85], [0.79, 0.772], [0.4, 0.768], [0.36, 0.848]].map(([z, y]) => V(-2.268, y, sd * z)), 0.008, 0.006);
      for (const [z, r] of [[0.69, 0.075], [0.52, 0.06]]) {
        O.nastavi({ mat: 'kovina', col: [0.6, 0.6, 0.63] }); O.valj([-2.262, 0.849, sd * z], [-2.24, 0.849, sd * z], r, r * 0.7, 6, true);
        O.nastavi({ mat: 'luc', col: [0.9, 0.12, 0.1] }); O.obroc([-2.266, 0.849, sd * z], [1, 0, 0], r * 0.78, 0.008, 6);
        if (st >= 2) { O.nastavi({ mat: 'luc', col: z > 0.6 ? [0.95, 0.9, 0.85] : [1, 0.55, 0.08] }); O.krogla(-2.262, 0.849, sd * z, r * 0.3, 0.5, 1, 1); }
      }
      // odsevnik v zadnjem odbijaču
      if (st >= 2) { O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'odbijac-zadaj', col: [0.85, 0.1, 0.08] }); O.kv(-2.27, 0.3, sd * 0.72, 0.01, 0.025, 0.1); }
    }
    // sredinski sprednji zajem: letvice
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: MREZA }); for (const y of [0.135, 0.16]) O.trak([V(2.258, y, -0.22), V(2.258, y, 0.22)], 0.006, 0.006);
    // tretja zavorna luč pod krilom (na pokrovu nad mrežo)
    O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'pokrov-prtljaznika', col: [0.85, 0.1, 0.08] }); O.kv(-2.262, 0.76, 0, 0.01, 0.012, 0.46);

    // ---- krilo: letev na dveh nosilcih, vijaki, rob nalepljen na zaključni plošči ----
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'spojler', col: [0.22, 0.22, 0.23] });
    for (const sd of [-1, 1]) { O.valj([-2.16, 0.9, sd * 0.6], [-2.16, 1.02, sd * 0.6], 0.016, 0.016, 8); if (st >= 2) { O.nastavi({ col: KROM }); for (const dx of [-0.04, 0.04]) O.valj([-2.16 + dx, 0.996, sd * 0.585], [-2.16 + dx, 0.996, sd * 0.615], 0.008, 0.008, 6); O.nastavi({ col: [0.22, 0.22, 0.23] }); } }
    if (st >= 2) { O.nastavi({ mat: 'mat', col: [0.18, 0.18, 0.19] }); O.trak([V(-2.31, 1.06, -0.85), V(-2.31, 1.06, 0.85)], 0.006, 0.008); }   // zadnji rob (Gurneyjev zavihek)

    // ---- brisalec (eden), ogledali, antena v zadnjem steklu ni ----
    const zvit = O.cona('spredaj') > 0.7 ? 0.09 : 0;
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'wiperFront', col: [0.15, 0.15, 0.16] });
    { const a = O.vrh(0.93, -0.42, 0.012), m = O.vrh(0.84, -0.12, 0.02 + zvit), b0 = O.vrh(0.87, -0.5, 0.014 + zvit), b1 = O.vrh(0.76, 0.32, 0.014 + zvit * 0.4);
      O.valj(a, a.clone().add(V(0, 0.02, 0)), 0.014, 0.012, 8); O.trak([a.clone().add(V(0, 0.012, 0)), m], 0.012, 0.008); O.trak([b0, b1], 0.016, 0.012);
      if (st >= 2) { O.nastavi({ col: [0.25, 0.25, 0.27] }); O.trak([b0.clone().add(V(0, -0.006, 0)), b1.clone().add(V(0, -0.006, 0))], 0.006, 0.006); } }
    for (const sd of [-1, 1]) ogledalce(O, 0.612, 0.85, sd * 0.94, 0.13, 0.07);

    // ---- izpuh: dva para šesterokotnih cevi v svetlih okvirjih, dušilec za odbijačem ----
    for (const z of [-0.31, -0.17, 0.17, 0.31]) izpuh(O, -2.31, 0.4, z, 0.05, { col: [0.72, 0.73, 0.76] });
    if (st >= 2) { const pov = O.cona('zadaj') > 0.5 ? -0.04 : 0; O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: ALU });   // (dušilec pod odbijačem: brez dela)
      O.valj([-2.13, 0.4 + pov, -0.5], [-2.13, 0.4 + pov, 0.5], 0.11, 0.11, 14); for (const sd of [-1, 1]) O.valj([-2.13, 0.36, sd * 0.4], [-1.6, 0.4, sd * 0.32], 0.035, 0.035, 8); }

    // ---- za odbijačema: prečna nosilca; spredaj prtljažna kad in akumulator ----
    zaOdbijacem(O, 2.14, -2.18, 0.28, 1.4, null);
    if (st >= 2) {
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: [0.22, 0.22, 0.23] }); O.kv(1.5, 0.36, 0, 0.9, 0.02, 0.9); for (const sd of [-1, 1]) O.kv(1.5, 0.46, sd * 0.45, 0.9, 0.2, 0.02); O.kv(1.06, 0.46, 0, 0.02, 0.2, 0.9); O.kv(1.95, 0.46, 0, 0.02, 0.2, 0.9);
      O.nastavi({ col: [0.26, 0.27, 0.3] }); O.kv(1.75, 0.3, -0.38, 0.2, 0.16, 0.16); O.nastavi({ mat: 'kovina', col: [0.8, 0.6, 0.2] }); for (const z of [-0.42, -0.34]) O.valj([1.75, 0.38, z], [1.75, 0.4, z], 0.01, 0.01, 6);
    }

    // ---- notranjost: školjkasta sedeža z rdečimi pasovi, volan, digitalni merilnik, stikala na konzoli s pokrovčkom zaganjalnika ----
    if (st >= 2) {
      for (const sd of [-1, 1]) sedez(O, -0.22, 0.33, sd * 0.35, { col: [0.22, 0.22, 0.24], col2: PAS, skoljka: true, w: 0.46, h: 0.6, nag: -0.4 });
      volan(O, 0.34, 0.66, -0.35, 0.17, { kraki: 3, sred: [0.25, 0.25, 0.27] });
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.2, 0.2, 0.22] }); O.kv(0.56, 0.7, -0.35, 0.14, 0.08, 0.32, [0, 0, 0.25]);
      O.nastavi({ mat: 'luc', col: [0.5, 0.7, 0.9] }); O.kv(0.5, 0.67, -0.35, 0.006, 0.08, 0.26, [0, 0, 0.3]);                   // zaslon merilnikov
      O.nastavi({ mat: 'mat', col: [0.22, 0.22, 0.24] }); O.kv(0.2, 0.42, 0, 0.8, 0.18, 0.2); O.kv(0.5, 0.52, 0, 0.18, 0.2, 0.22, [0, 0, -0.5]);   // konzola
      O.nastavi({ mat: 'kovina', col: ALU }); for (let k = 0; k < 6; k++) O.kv(0.44, 0.55, -0.075 + k * 0.03, 0.03, 0.006, 0.012, [0, 0, -0.5]);  // stikala
      O.nastavi({ mat: 'lak', col: RDE }); O.kv(0.4, 0.5, 0, 0.04, 0.01, 0.04, [0, 0, -0.5]);                                       // rdeči pokrovček zaganjalnika
      O.nastavi({ mat: 'kovina', col: ALU }); for (const sd of [-1, 1]) O.kv(0.3, 0.6, -0.35 + sd * 0.12, 0.012, 0.1, 0.03);      // obvolanski ročici menjalnika
      for (const sd of [-1, 1]) { O.nastavi({ mat: 'mat', col: PAS }); O.kv(-0.34, 0.62, sd * 0.35 - 0.1, 0.012, 0.5, 0.045, [0, 0, -0.4]); O.kv(-0.08, 0.42, sd * 0.35, 0.36, 0.012, 0.045, [0, 0, 0.3]);   // pasova
        O.nastavi({ mat: 'kovina', col: ALU }); O.kv(-0.08, 0.42, sd * (0.35 + 0.18), 0.04, 0.03, 0.02); }
      O.nastavi({ mat: 'kovina', col: [0.74, 0.8, 0.86] }); O.kv(0.62, 1.08, 0, 0.012, 0.05, 0.2);
      if (st >= 3) {
        O.nastavi({ mat: 'kovina', col: ALU }); for (const [z, h] of [[-0.44, 0.1], [-0.35, 0.12], [-0.26, 0.12]]) O.kv(0.86, 0.3 + h / 2, z, 0.012, h, 0.05, [0, 0, 0.4]);
        O.nastavi({ mat: 'lak', col: RDE }); O.valj([0.5, 0.26, 0.3], [0.5, 0.48, 0.3], 0.045, 0.045, 10);
      }
    }
    // zamašek rezervoarja (desno zadaj na boku)
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'desno', del: 'bok-desno', col: SIV }); O.obroc([-1.95, 0.75, 0.947], [0, 0, 1], 0.045, 0.004, 14); }
    return O.konec();
  };
})();
