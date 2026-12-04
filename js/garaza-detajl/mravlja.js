// Garaža, podrobni model: MRAVLJA (dirkalni kart, dvotaktnik ob sedežu). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['mravlja'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo). ctx = { car, skoda, kakovost }.
// Značaj: kot v resnici brez luči, brisalcev, ogledal, pasov in vzmeti (okvir je vzmetenje), zavora samo na zadnji osi; pesta s tremi maticami,
// rebra valja, svečka, uplinjač z dovodi, veriga z zobniki, zračni disk z zatiči, rešetka hladilnika, stikalo za izklop in prikazovalnik na volanu.
(function () {
  'use strict';
  // ---- orodje (kot v skupini mali, dopolnjeno za skupino dirkalni; vsaka datoteka je samostojna) ----
  // Zbira geometrijo po ključu (material, cona, del) in jo na koncu združi: en klic risanja na ključ. Barve so v ogliščih.
  function orodje(THREE, ctx) {
    const sk = ctx.skoda || null, hi = ctx.kakovost !== 'nizka';
    let izb = 0; try { const q = /[?&]detajl=([123])/.exec(location.search); if (q) izb = +q[1]; } catch (_) {}   // ogled stopenj: garaza.html?detajl=1|2|3
    const st = hi ? (ctx.stopnja || izb || 3) : 1;                       // stopnja podrobnosti: 1 osnovna, 2 srednja, 3 polna
    const lost = (sk && sk.lost) || [], brezKolesa = (sk && sk.kolesa) || [];
    const cona = c => (sk && sk.cona && sk.cona[c]) || 0;
    // ctx.car je definicija avta (z look) ali model iz Core.MODELS (potem look poiščemo v VEHICLE_DEFS)
    const def = ctx.car.look ? ctx.car : (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).filter(d => d.id === ctx.car.id)[0];
    const secs = (def.look.body.secs || [[-1, 0.4, 0.1, 0.3, 0.3, 0.4, 0], [1, 0.4, 0.1, 0.3, 0.3, 0.4, 0]]).map(s => s.slice()).sort((a, b) => a[0] - b[0]);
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
      if (O.st >= 3 && o.vzmet !== false) {
        // vzmetna noga z vzmetjo in prečno vodilo (vidno pod blatnikom in ob dvignjenem avtu)
        const zi = z - sd * (wd * 0.5 + 0.1), vh = o.vzmetH || 1.25;
        O.nastavi(Object.assign({ mat: 'kovina', col: [0.55, 0.56, 0.6] }, C)); O.valj([x, y + 0.02, zi], [x - 0.02, y + r * vh, zi - sd * 0.05], 0.022, 0.018, 8);
        O.nastavi({ mat: 'lak', col: o.vzmet || [0.85, 0.75, 0.2] }); for (let k = 0; k < 5; k++) { const t = 0.35 + k * 0.12; O.obroc([x - 0.02 * t, y + 0.02 + (r * vh - 0.02) * t, zi - sd * 0.05 * t], [0.02, 1, -sd * 0.04], 0.045, 0.008, 10); }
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
    O.nastavi({ mat: 'lak', cona: o.cona || 'spredaj', del: 'motor', col: o.col }); O.kv(x, y, 0.02, 0.2, 0.05, kor * n);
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

  // ---- dodatki skupine dirkalni ----
  // ventilirani disk: dve plošči z rebri vmes (vidni skozi platišče), na kolesu (del kolo-N); kol kot pri kolesa()
  function diski(O, kol, o) {
    o = o || {};
    kol.forEach((w, i) => {
      const [x, y, z, r, wd] = w, sd = z < 0 ? -1 : 1, C = { cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i };
      const zl = z + sd * (wd * 0.5 - 0.075) - sd * 0.03, rd = r * (o.k || 0.62), t = 0.011, n = O.hi ? 22 : 12;
      O.nastavi(Object.assign({ mat: 'kovina', col: o.col || [0.56, 0.55, 0.54] }, C));
      O.valj([x, y, zl - sd * 0.018], [x, y, zl - sd * (0.018 - t)], rd, rd, n); O.valj([x, y, zl + sd * 0.007], [x, y, zl + sd * (0.007 + t)], rd, rd, n);
      if (O.st >= 2) { O.nastavi({ mat: 'mat', col: [0.32, 0.31, 0.3] }); const nr = O.hi ? 18 : 8;
        for (let k = 0; k < nr; k++) { const a = k / nr * 6.283; O.kv(x + Math.cos(a) * rd * 0.72, y + Math.sin(a) * rd * 0.72, zl - sd * 0.0045, rd * 0.5, 0.008, 0.014, [0, 0, a]); }
        O.nastavi({ mat: 'kovina', col: [0.7, 0.7, 0.72] }); O.valj([x, y, zl - sd * 0.03], [x, y, zl + sd * 0.03], rd * 0.42, rd * 0.42, 12); }   // zvon diska
    });
  }
  // pet-točkovni varnostni pas na sedežu (x, y, z = sredina sedala; h višina naslona); barva traku
  function pas(O, x, y, z, h, col) {
    if (O.st < 2) return; const V = O.V, ry = y + 0.06, sx = x - 0.2 - 0.12 * h;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: col });
    for (const s of [-1, 1]) { O.trak([V(sx - 0.04, y + h + 0.02, z + s * 0.1), V(sx + 0.06, y + h * 0.72, z + s * 0.1), V(x + 0.02, ry + 0.2, z + s * 0.06), V(x + 0.1, ry + 0.05, z + s * 0.015)], 0.045, 0.006);
      O.trak([V(x - 0.14, ry - 0.02, z + s * 0.2), V(x - 0.02, ry + 0.05, z + s * 0.12), V(x + 0.1, ry + 0.05, z + s * 0.02)], 0.045, 0.006); }
    O.trak([V(x + 0.24, y + 0.02, z), V(x + 0.18, ry + 0.03, z), V(x + 0.11, ry + 0.05, z)], 0.045, 0.006);
    O.nastavi({ mat: 'kovina', col: [0.78, 0.78, 0.8] }); O.valj([x + 0.105, ry + 0.035, z], [x + 0.115, ry + 0.07, z], 0.035, 0.035, 12);
    for (const s of [-1, 1]) O.kv(sx + 0.04, y + h * 0.8, z + s * 0.1, 0.01, 0.03, 0.05);
  }
  // plošča s stikali: ohišje, preklopna stikala, lučke in rdeč gumb za izklop
  function stikala(O, x, y, z, w, n, nag) {
    if (O.st < 2) return; nag = nag || 0.5;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.24, 0.24, 0.26] }); O.kv(x, y, z, 0.02, 0.1, w, [0, 0, nag]);
    for (let k = 0; k < n; k++) { const zz = z - w * 0.4 + k * w * 0.8 / Math.max(1, n - 1);
      O.nastavi({ mat: 'kovina', col: [0.8, 0.8, 0.82] }); O.valj([x - 0.008, y + 0.015, zz], [x - 0.035, y + 0.03, zz], 0.004, 0.004, 5);
      O.nastavi({ mat: 'luc', col: k % 3 === 0 ? [0.9, 0.25, 0.15] : k % 3 === 1 ? [0.3, 0.85, 0.3] : [0.95, 0.75, 0.2] }); O.krogla(x - 0.01, y - 0.025, zz, 0.006); }
    O.nastavi({ mat: 'lak', col: [0.85, 0.12, 0.1] }); O.valj([x - 0.008, y, z + w * 0.5 + 0.03], [x - 0.03, y + 0.01, z + w * 0.5 + 0.03], 0.018, 0.018, 10);
  }
  // varnostna kletka iz cevi: seznam parov točk; cona streha
  function kletka(O, pari, r, col) {
    if (O.st < 2) return; O.nastavi({ mat: 'lak', cona: 'streha', del: null, col: col || [0.72, 0.72, 0.74] });
    for (const [a, b] of pari) O.valj(a, b, r || 0.02, r || 0.02, 8);
  }
  // zadnje krilo: profil (dve plasti), stranici, nosilca; del spojler. o = { x, y, w (polovični razpon), c (tetiva), kot, ste: [[x, z, y0]…], strh: višina stranic, col }
  function krilo(O, o) {
    const c = o.c, kot = o.kot || 0.12, col = o.col, s2 = col.map(v => v * 0.85);
    O.nastavi({ mat: 'lak', cona: 'zadaj', del: 'spojler', col: col });
    O.kv(o.x, o.y, 0, c, 0.03, o.w * 2, [0, 0, kot]); O.nastavi({ col: s2 }); O.kv(o.x + c * 0.05, o.y + 0.012, 0, c * 0.9, 0.012, o.w * 2 - 0.01, [0, 0, kot]);
    if (O.st >= 2 && o.gurney !== false) { O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); O.kv(o.x - c * 0.5 * Math.cos(kot), o.y + c * 0.5 * Math.sin(kot) + 0.02, 0, 0.006, 0.035, o.w * 2); }
    O.nastavi({ mat: 'lak', col: s2 }); for (const sd of [-1, 1]) O.kv(o.x - 0.02, o.y + (o.strh || 0.2) * 0.15, sd * (o.w + 0.006), c * 1.15, o.strh || 0.2, 0.012);
    O.nastavi({ mat: 'kovina', col: [0.6, 0.61, 0.64] });
    for (const [sx, sz, y0, labod] of o.ste) { if (labod) { O.valj([sx - 0.1, y0, sz], [sx - 0.04, o.y + 0.12, sz], 0.016, 0.016, 6); O.valj([sx - 0.04, o.y + 0.12, sz], [sx + 0.06, o.y + 0.04, sz], 0.014, 0.014, 6); }
      else O.kv(sx, (y0 + o.y) / 2, sz, 0.12, o.y - y0, 0.014); }
  }
  // brisalec: ročica od osi p0 do konca p1 in metlica; cona spredaj (na steklu)
  function brisalec(O, p0, p1) {
    if (O.st < 2) return; const V = O.V;
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: [0.2, 0.2, 0.22] }); O.valj(p0, p1, 0.007, 0.006, 5);
    const d = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize();
    O.trak([V(p1[0] - d.x * 0.25, p1[1] - d.y * 0.25 + 0.01, p1[2] - d.z * 0.25), V(p1[0] + d.x * 0.25, p1[1] + d.y * 0.25 + 0.01, p1[2] + d.z * 0.25)], 0.014, 0.012);
    O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.52] }); O.valj([p0[0], p0[1] - 0.01, p0[2]], [p0[0], p0[1] + 0.02, p0[2]], 0.016, 0.014, 8);
  }
  // reflektor žarometa: srebrna skleda za lečo (luč s steklom nariše okroglaLuc ali kv)
  function reflektor(O, x, y, z, r, o) {
    if (O.st < 2) return; O.nastavi({ mat: 'kovina', cona: 'spredaj', del: o.del, col: [0.88, 0.88, 0.9] }); O.valj([x - r * 0.8, y, z], [x - 0.004, y, z], r * 0.25, r * 0.95, O.hi ? 14 : 8, null);
  }
  // mreža (rešetka) v pravokotniku: središče (x, y, z), velikost v ravnini y-z, n palic v vsaki smeri
  function mreza(O, x, y, z, h, w, n, cona, del, col) {
    O.nastavi({ mat: 'mat', cona: cona, del: del || null, col: col || [0.22, 0.22, 0.24] });
    for (let k = 0; k <= n; k++) { O.kv(x, y - h / 2 + k * h / n, z, 0.008, 0.006, w); }
    const m = Math.round(n * w / h); for (let k = 0; k <= m; k++) O.kv(x, y, z - w / 2 + k * w / m, 0.008, h, 0.006);
  }
  // zaprt dirkalnik (skupni del skupine dirkalni): kolesa z diski, šivi vrat in pokrovov, tesnila, kletka, kabina, brisalci, ogledala, žarometi z reflektorji, izpuh
  // p = { kol, kolo: {…}, ws: [xSpodaj, ySpodaj, xZgoraj, yStreha], xb (glavni lok), hw (notranja polširina), wid, vrata: [xf, xr], pokrov: [x0, x1, cona, del], prtljaznik: [x0, x1, cona, del],
  //       voz: [x, y, z], luci: [[x, y, z, r]…], izpuh: [[x, y, z, r]…], motor: {…} ali null, odb: [xF, xR, y, w, hlad], barva, pas }
  function zaprt(O, p) {
    const st = O.st, V = O.V, SIV = [0.16, 0.16, 0.17], GUMA = [0.14, 0.14, 0.15];
    kolesa(O, p.kol, p.kolo); diski(O, p.kol);
    const [xs, ys, xz, yr] = p.ws, xb = p.xb, hw = p.hw, wd = p.wid / 2;
    siviVrat(O, p.vrata[0], p.vrata[1], 0.4, Math.min(ys, 0.95));
    if (p.pokrov) sivPokrova(O, p.pokrov[0], p.pokrov[1], O.rez(p.pokrov[0]).wt * 0.9, O.rez(p.pokrov[1]).wt * 0.85, p.pokrov[2], p.pokrov[3]);
    if (p.prtljaznik) sivPokrova(O, p.prtljaznik[0], p.prtljaznik[1], O.rez(p.prtljaznik[0]).wt * 0.85, O.rez(p.prtljaznik[1]).wt * 0.9, p.prtljaznik[2], p.prtljaznik[3]);
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      // tesnilo okna na pasu vrat, ogledalo (ohišje v barvi avta, steklo nazaj), hitre zaponke pokrova
      if (st >= 2) { O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: GUMA }); O.trak(O.crta(x => O.bok(x, O.rez(x).ybelt + 0.012, sd, 0.006), p.vrata[1], p.vrata[0], 6), 0.02); }
      const mx = xs - 0.12, my = ys + 0.08, mz = sd * (wd + 0.06);
      if (p.ogl !== false) { O.nastavi({ mat: 'lak', cona: S, del: 'ogledalo-' + S, col: p.barva }); O.kv(mx + 0.03, my, mz, 0.12, 0.08, 0.15); O.kv(mx + 0.05, my - 0.03, sd * (wd - 0.01), 0.08, 0.03, 0.1);
        ogledalce(O, mx - 0.033, my, mz, 0.13, 0.065); }
      if (p.pokrov && st >= 2) { O.nastavi({ mat: 'kovina', cona: p.pokrov[2], del: p.pokrov[3], col: [0.8, 0.8, 0.82] }); const x = (p.pokrov[0] * 0.3 + p.pokrov[1] * 0.7), q = O.vrh(x, sd * O.rez(x).wt * 0.7, 0.003); O.valj([q.x, q.y - 0.004, q.z], [q.x, q.y + 0.004, q.z], 0.022, 0.022, 10); O.kv(q.x, q.y + 0.005, q.z, 0.03, 0.004, 0.006); }
    }
    // tesnilo okrog vetrobrana, brisalca
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: GUMA }); O.trak(O.crta(z => O.vrh(xs - 0.01, z, 0.004), -hw, hw, 8), 0.02, 0.008);
      for (const z0 of p.brisalci || [-0.42, 0.18]) brisalec(O, [xs - 0.03, ys + 0.02, z0], [xs - 0.06, ys + 0.05, z0 + 0.5]); }
    // žarometi: reflektor, žarnica, leča (pri hudem trku spredaj počena)
    const poc = O.cona('spredaj') > 0.5;
    for (const [x, y, z, r] of p.luci || []) { const del = 'luc-spredaj-' + (z < 0 ? 'levo' : 'desno'); reflektor(O, x - 0.01, y, z, r, { del: del }); okroglaLuc(O, x, y, z, r, { cona: 'spredaj', del: del, poc: poc }); }
    for (const [x, y, z, r] of p.izpuh || []) izpuh(O, x, y, z, r, { col: [0.72, 0.64, 0.55] });
    if (p.odb) zaOdbijacem(O, p.odb[0], p.odb[1], p.odb[2], p.odb[3], p.odb[4]);
    if (p.motor) motor(O, p.motor.x, p.motor.y, p.motor);
    if (st < 2) return;
    // varnostna kletka: A-stebra, strešna loka, glavni lok z diagonalo, vratne prečke (X) na obeh straneh, zadnji opori
    const yf = 0.36, yt = yr - 0.07, pari = [];
    for (const sd of [-1, 1]) { const z = sd * hw;
      pari.push([[xs - 0.05, yf + 0.1, z], [xs - 0.1, ys, z]], [[xs - 0.1, ys, z], [xz - 0.05, yt, z]], [[xz - 0.05, yt, z], [xb, yt, z]], [[xb, yt, z], [xb, yf, z]],
        [[xb, yt, z], [xb - 0.75, yf + 0.25, z * 0.85]], [[xs - 0.1, yf + 0.15, z], [xb, 0.75, z]], [[xs - 0.1, 0.75, z], [xb, yf + 0.15, z]]); }
    pari.push([[xb, yt, -hw], [xb, yt, hw]], [[xb, yt, -hw], [xb, yf + 0.05, hw]], [[xz - 0.05, yt, -hw], [xz - 0.05, yt, hw]], [[xs - 0.1, ys - 0.05, -hw], [xs - 0.1, ys - 0.05, hw]]);
    kletka(O, pari, 0.02, [0.78, 0.78, 0.8]);
    // kabina: dirkalni sedež s pasom, volan, plošča z merilniki in stikali, gasilni aparat, mreža na voznikovem oknu
    const [vx, vy, vz] = p.voz;
    sedez(O, vx, vy, vz, { col: [0.28, 0.28, 0.31], col2: p.sedez2 || [0.22, 0.22, 0.25], skoljka: true, w: 0.46, h: 0.62 }); pas(O, vx, vy, vz, 0.62, p.pas || [0.85, 0.3, 0.15]);
    const wx = vx + 0.58, wy = vy + 0.42; volan(O, wx, wy, vz, 0.16, { kraki: 3 });
    armatura(O, { x: wx + 0.2, y: wy - 0.02, z: vz, n: 3, r: 0.035, konz: [vx + 0.35, vy + 0.05, 0.7], roc: [vx + 0.4, vy + 0.12, 0.22], glava: [0.86, 0.86, 0.84] });
    stikala(O, wx + 0.12, wy - 0.12, 0.05, 0.3, 6);
    O.nastavi({ mat: 'lak', cona: 'streha', del: null, col: [0.85, 0.15, 0.12] }); O.valj([vx + 0.3, vy - 0.02, -vz], [vx - 0.05, vy - 0.02, -vz], 0.06, 0.06, 12);
    if (p.mreza === false) return;
    O.nastavi({ mat: 'mat', cona: vz < 0 ? 'levo' : 'desno', del: 'vrata-' + (vz < 0 ? 'levo' : 'desno'), col: [0.24, 0.24, 0.26] }); const zm = Math.sign(vz) * (wd - 0.08);
    for (let k = 0; k <= 5; k++) { const x = vx - 0.15 + k * 0.13; O.kv(x, (O.rez(x).ybelt + yt) / 2, zm, 0.008, yt - O.rez(x).ybelt - 0.08, 0.008); }
    for (let k = 0; k <= 3; k++) { const y = O.rez(vx).ybelt + 0.05 + k * 0.08; O.kv(vx + 0.18, y, zm, 0.66, 0.008, 0.008); }
  }
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['mravlja'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), st = O.st;
    const kol = [[0.53, 0.14, -0.575, 0.14, 0.13], [0.53, 0.14, 0.575, 0.14, 0.13], [-0.52, 0.14, -0.575, 0.14, 0.2], [-0.52, 0.14, 0.575, 0.14, 0.2]];
    // pesta: tri matice, pokrovček, ventil (brez čeljusti: kart nima zavor na kolesih)
    kol.forEach(([x, y, z, r, wd], i) => {
      const sd = z < 0 ? -1 : 1, zf = z + sd * (wd * 0.5 - 0.02), brez = !!O.brezKolesa[i];
      O.nastavi({ mat: 'kovina', cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i, col: [0.66, 0.67, 0.7] });
      if (brez) O.valj([x, y, zf - sd * 0.08], [x, y, zf], 0.035, 0.03, 12);
      for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283 + 0.5, px = x + Math.cos(a) * 0.03, py = y + Math.sin(a) * 0.03; O.valj([px, py, zf - sd * 0.01], [px, py, zf + sd * 0.012], 0.009, 0.008, 6); }
      if (!brez && st >= 2) { O.valj([x, y, zf - sd * 0.01], [x, y, zf + sd * 0.016], 0.016, 0.013, 10);
        O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.25] }); O.valj([x + 0.05, y - 0.07, zf - sd * 0.02], [x + 0.048, y - 0.067, zf + sd * 0.012], 0.005, 0.004, 5); }
    });
    // zadnji disk: zračni kanali med ploščama, pritrdilni zatiči, vijaka čeljusti
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: [0.56, 0.57, 0.6] });
    O.valj([-0.52, 0.14, -0.222], [-0.52, 0.14, -0.21], 0.085, 0.085, O.hi ? 18 : 10);
    if (st >= 2) { O.nastavi({ col: [0.38, 0.39, 0.41] }); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; O.kv(-0.52 + Math.cos(a) * 0.065, 0.14 + Math.sin(a) * 0.065, -0.205, 0.03, 0.006, 0.012, [0, 0, a]); }
      O.nastavi({ col: [0.7, 0.7, 0.73] }); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; O.valj([-0.52 + Math.cos(a) * 0.035, 0.14 + Math.sin(a) * 0.035, -0.228], [-0.52 + Math.cos(a) * 0.035, 0.14 + Math.sin(a) * 0.035, -0.19], 0.006, 0.006, 6); }
      for (const dx of [-0.022, 0.022]) O.valj([-0.52 + dx, 0.235, -0.235], [-0.52 + dx, 0.235, -0.175], 0.006, 0.006, 6); }
    // veriga od motornega zobnika do zobnika na osi
    O.nastavi({ mat: 'kovina', cona: 'zadaj', col: [0.6, 0.6, 0.62] });
    O.valj([-0.2, 0.1, 0.315], [-0.2, 0.1, 0.33], 0.026, 0.026, 10);
    if (st >= 2) { O.nastavi({ col: [0.44, 0.44, 0.46] }); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; O.kv(-0.52 + Math.cos(a) * 0.072, 0.14 + Math.sin(a) * 0.072, 0.312, 0.008, 0.008, 0.012, [0, 0, a]); } }
    O.nastavi({ col: [0.5, 0.5, 0.52] });
    for (const [a, b] of [[[-0.2, 0.126, 0.322], [-0.52, 0.212, 0.322]], [[-0.2, 0.074, 0.322], [-0.52, 0.068, 0.322]]]) O.trak([new THREE.Vector3(...a), new THREE.Vector3(...b)], 0.012, 0.008);
    // dvotaktnik: hladilna rebra valja, svečka s kapico, dovodi zraka v dušilnik, gorivna cev od rezervoarja
    O.nastavi({ mat: 'kovina', cona: 'desno', col: [0.74, 0.75, 0.77] });
    for (let k = 0; k < (st >= 2 ? 6 : 3); k++) { const t = 0.12 + k * 0.15, x = -0.19 + 0.03 * t, y = 0.17 + 0.14 * t; O.valj([x, y, 0.37], [x + 0.003, y + 0.009, 0.37], 0.078, 0.078, O.hi ? 14 : 8); }
    if (st >= 2) { O.nastavi({ mat: 'kovina', col: [0.8, 0.8, 0.82] }); O.valj([-0.155, 0.345, 0.37], [-0.15, 0.375, 0.37], 0.008, 0.008, 6);
      O.nastavi({ mat: 'lak', col: [0.78, 0.22, 0.16] }); O.valj([-0.15, 0.37, 0.37], [-0.145, 0.41, 0.37], 0.014, 0.012, 8);
      O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); for (const dz of [-0.035, 0.035]) O.valj([0.05, 0.13, 0.34 + dz], [0.12, 0.13, 0.34 + dz], 0.018, 0.02, 8, true);
      O.nastavi({ mat: 'mat', col: [0.86, 0.6, 0.2] }); const h = [[0.36, 0.16, 0.06], [0.2, 0.15, 0.2], [0.06, 0.15, 0.3], [-0.06, 0.15, 0.33]].map(p => new THREE.Vector3(...p)); O.trak(h, 0.01, 0.01); }
    // rezervoar: čep
    O.nastavi({ mat: 'kovina', cona: 'spredaj', col: [0.7, 0.7, 0.72] }); O.valj([0.4, 0.16, 0], [0.4, 0.175, 0], 0.028, 0.026, 10);
    // krmilni drogovi od drogu volana do rokavcev
    O.nastavi({ mat: 'kovina', cona: 'spredaj', col: [0.68, 0.68, 0.7] });
    for (const s of [-1, 1]) { O.valj([0.43, 0.08, s * 0.02], [0.49, 0.13, s * 0.45], 0.007, 0.007, 6); if (st >= 2) O.krogla(0.49, 0.13, s * 0.45, 0.011); }
    // rešetka hladilnika (lamele na zunanji strani), opore sedeža do osi
    O.nastavi({ mat: 'kovina', cona: 'levo', col: [0.6, 0.6, 0.63] });
    for (let k = 0; k < (st >= 2 ? 12 : 5); k++) { const n = st >= 2 ? 12 : 5; O.kv(-0.215 + 0.27 * (k + 0.5) / n, 0.255, -0.441, 0.004, 0.22, 0.008); }
    O.nastavi({ mat: 'kovina', cona: 'zadaj', col: [0.66, 0.66, 0.69] });
    for (const s of [-1, 1]) O.valj([-0.48, 0.42, s * 0.14], [-0.52, 0.15, s * 0.4], 0.009, 0.009, 6);
    // na volanu prikazovalnik časov kroga, na drogu rdeče stikalo za izklop motorja
    O.nastavi({ mat: 'mat', cona: 'spredaj', col: [0.36, 0.37, 0.4] }); O.kv(0.105, 0.522, 0, 0.012, 0.06, 0.11, [0, 0, 2.18]);
    if (st >= 2) { O.nastavi({ mat: 'lak', col: [0.55, 0.75, 0.6] }); O.kv(0.1, 0.517, 0, 0.004, 0.04, 0.085, [0, 0, 2.18]); }
    O.nastavi({ mat: 'kovina', col: [0.72, 0.72, 0.74] }); O.kv(0.32, 0.215, 0.022, 0.03, 0.03, 0.025, [0, 0, 0.6]);
    O.nastavi({ mat: 'lak', col: [0.85, 0.15, 0.12] }); O.valj([0.32, 0.215, 0.034], [0.32, 0.215, 0.05], 0.011, 0.011, 8);
    // zadnji odbijač (bumperR, v škodi odbijac-zadaj): objemki na ceveh in vijaki skozi plastiko; izginejo z njim
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'odbijac-zadaj', col: [0.72, 0.73, 0.76] });
    for (const s of [-1, 1]) { O.valj([-0.84, 0.09, s * 0.3 - 0.02], [-0.84, 0.09, s * 0.3 + 0.02], 0.024, 0.024, O.hi ? 12 : 8);
      if (st >= 2) for (const z of [0.6, 0.675]) O.valj([-0.8, 0.05 + 0.16 * (z > 0.65 ? 0.8 : 1) - 0.004, s * z], [-0.8, 0.05 + 0.16 * (z > 0.65 ? 0.8 : 1) + 0.008, s * z], 0.011, 0.011, 8); }
    return O.konec();
  };
})();
