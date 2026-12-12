// Garaža, podrobni model: JASTREB (zaprt fastback kupe iz 60-ih z vzdolžno šestvaljnico spredaj, volan desno). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['jastreb'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: žična platišča z osrednjo matico, žarometi pod steklenima kupolama, ovalna usta z mrežo, grba in zračniki pokrova, trije brisalci, polirani motor s tremi uplinjači, stekleno prtljažno okno.
(function () {
  'use strict';
  // ---- orodje (kot pri skupini mali, privzeta stopnja 3; vsaka datoteka je samostojna) ----
  // Zbira geometrijo po ključu (material, cona, del) in jo na koncu združi: en klic risanja na ključ. Barve so v ogliščih.
  function orodje(THREE, ctx) {
    const sk = ctx.skoda || null, hi = ctx.kakovost !== 'nizka';
    let izb = 0; try { const q = /[?&]detajl=([123])/.exec(location.search); if (q) izb = +q[1]; } catch (_) {}   // ogled stopenj: garaza.html?detajl=1|2|3
    const st = hi ? (ctx.stopnja || izb || 3) : 1;                       // stopnja podrobnosti: 1 osnovna, 2 srednja, 3 polna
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


  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['jastreb'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const GUMA = [0.2, 0.2, 0.21], KROM = KROM0, ALU = ALU0, LES = [0.5, 0.32, 0.17], USNJE = [0.55, 0.38, 0.24];
    const K = [[1.33, 0.33, -0.73], [1.33, 0.33, 0.73], [-1.11, 0.33, -0.73], [-1.11, 0.33, 0.73]];
    kolesa(O, K.map(k => k.concat([0.33, 0.18])), { celjust: [0.62, 0.63, 0.66], matic: 6, vzmet: [0.86, 0.87, 0.9] });
    // osrednja matica s tremi krilci (žična platišča)
    K.forEach(([x, y, z], i) => {
      if (O.brezKolesa[i]) return; const sd = z < 0 ? -1 : 1, zf = z + sd * 0.085;
      O.nastavi({ mat: 'kovina', cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i, col: KROM }); O.valj([x, y, zf - sd * 0.01], [x, y, zf + sd * 0.035], 0.048, 0.036, 10);
      if (st >= 2) for (let k = 0; k < 3; k++) { const a = 0.4 + k * 2.094; O.kv(x + Math.cos(a) * 0.058, y + Math.sin(a) * 0.058, zf + sd * 0.022, 0.07, 0.018, 0.014, [0, 0, a]); }
      if (st >= 3) { O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.obroc([x, y, zf - sd * 0.02], [0, 0, 1], 0.27, 0.007, 22); }   // zunanji venec napere
    });

    // ---- šivi: vrata, dolg pokrov motorja (tečaj spredaj), vrata prtljažnika; kljuke, loputa goriva ----
    siviVrat(O, 0.36, -0.62, 0.34, 0.72);
    sivPokrova(O, 0.42, 1.9, 0.5, 0.36, 'spredaj', 'pokrov-motorja');
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'kovina', cona: S, del: 'vrata-' + S, col: KROM }); const p = O.bok(-0.42, 0.68, sd, 0.006); O.kv(p.x, p.y, p.z, 0.1, 0.016, 0.014);   // vgrajena kljuka s tipko
      if (st >= 2) { O.valj(O.bok(-0.36, 0.68, sd, 0.004), O.bok(-0.36, 0.68, sd, 0.016), 0.008, 0.008, 6);
        O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.6, 0.61, 0.64] }); for (let k = 0; k < 3; k++) { const q = O.bok(0.62 + k * 0.05, 0.52, sd, 0.004); O.kv(q.x, q.y, q.z, 0.012, 0.09, 0.01, [0, 0, -0.2]); } }   // škrge za sprednjim kolesom
    }
    if (st >= 2) { const p = O.bok(-1.55, 0.74, 1, 0.003); O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: KROM }); O.valj(p, p.clone().add(V(0, 0, 0.012)), 0.045, 0.042, 14); }   // zamašek goriva desno zadaj
    // grba pokrova: šiv ob robu
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'pokrov-motorja', col: SIV0 });
      for (const sd of [-1, 1]) O.trak(O.crta(x => O.vrh(x, sd * (0.12 + (x - 0.5) * 0.02), 0.03), 0.5, 1.7, 6), 0.01); }
    // tečaja pokrova spredaj (pokrov se odpira naprej)
    if (st >= 2) for (const sd of [-1, 1]) { O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: [0.55, 0.56, 0.6] }); O.valj([2.0, 0.5, sd * 0.42], [2.0, 0.5, sd * 0.36], 0.018, 0.018, 8); }

    // ---- spredaj: žarometi pod steklenima kupolama (odsevnik, žarnica), smerniki, ovalna usta z mrežo in prečko ----
    const pocena = O.cona('spredaj') > 0.5, pocL = pocena && O.cona('levo') >= O.cona('desno');
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno', poc = pocena && (sd < 0) === pocL, z = sd * 0.49, D = { cona: 'spredaj', del: 'luc-spredaj-' + S };
      O.nastavi(Object.assign({ mat: 'kovina', col: [0.88, 0.89, 0.9] }, D)); O.valj([1.93, 0.59, z], [1.99, 0.59, z], 0.03, 0.075, 14, true);   // odsevnik v jami
      O.nastavi({ mat: 'luc', col: poc ? [0.35, 0.35, 0.33] : [1, 0.98, 0.9] }); O.krogla(1.975, 0.59, z, 0.024);
      O.nastavi({ mat: 'kovina', col: KROM }); O.obroc([1.995, 0.59, z], [1, 0, 0.0], 0.078, 0.008, 16);
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: KROM }); O.trak([V(1.86, 0.665, z * 0.92), V(2.0, 0.64, z * 1.02), V(2.11, 0.59, z)], 0.008, 0.006); }   // kromani okvir kupole
      if (poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); O.trak([V(2.02, 0.55, z - 0.04), V(2.05, 0.6, z + 0.01), V(2.03, 0.64, z - 0.03)], 0.005, 0.003); }
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: KROM }); O.obroc([2.14, 0.455, sd * 0.51], [1, 0, 0.3 * sd], 0.026, 0.005, 12);
      O.nastavi({ mat: 'luc', col: [1, 0.58, 0.12] }); O.valj([2.136, 0.455, sd * 0.51], [2.148, 0.455, sd * 0.51], 0.024, 0.02, 10);
    }
    { const oval = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; oval.push(V(2.236, 0.43 + Math.sin(a) * 0.094, -Math.cos(a) * 0.268)); }
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'odbijac-spredaj', col: KROM }); O.trak(oval, 0.012, 0.01);
      if (st >= 2) { O.nastavi({ mat: 'kovina', col: [0.42, 0.43, 0.46] });
        for (let k = -8; k <= 8; k++) { const zz = k * 0.03, h = 0.088 * Math.sqrt(Math.max(0, 1 - (zz / 0.265) ** 2)); O.kv(2.215, 0.43, zz, 0.006, 2 * h, 0.005); }
        for (let k = -3; k <= 3; k++) { const yy = k * 0.024, w = 0.26 * Math.sqrt(Math.max(0, 1 - (yy / 0.092) ** 2)); O.kv(2.215, 0.43 + yy, 0, 0.006, 0.005, 2 * w); } } }
    zaOdbijacem(O, 2.02, null, 0.42, 0.9, [0, 0.22, 0.56]);
    // gumijasta konca kromanih rezil ob ustih, odsevnika zadaj
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: GUMA }); for (const sd of [-1, 1]) O.valj([2.11, 0.365, sd * 0.45], [2.13, 0.365, sd * 0.45], 0.02, 0.02, 8); }

    // ---- zadaj: okrogli luči (odsevnik, rdeča leča z obročem), luč tablice, dvojni izpuh ----
    const pocZ = O.cona('zadaj') > 0.5;
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno', z = sd * 0.37;
      O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'luc-zadaj-' + S, col: KROM }); O.obroc([-2.232, 0.545, z], [1, 0, 0], 0.1, 0.009, 18);
      O.nastavi({ mat: 'kovina', col: [0.85, 0.85, 0.87] }); O.valj([-2.19, 0.545, z], [-2.226, 0.545, z], 0.03, 0.09, 14, true);
      O.nastavi({ mat: 'luc', col: pocZ && sd > 0 ? [0.4, 0.12, 0.1] : [0.92, 0.12, 0.1] }); O.valj([-2.232, 0.545, z], [-2.242, 0.545, z], 0.088, 0.06, 14);
      if (st >= 2) { O.nastavi({ mat: 'luc', col: [1, 0.58, 0.12] }); O.valj([-2.236, 0.545, z], [-2.246, 0.545, z], 0.032, 0.028, 10); }   // smernik v sredini
      if (pocZ && sd > 0) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); O.trak([V(-2.248, 0.49, z - 0.05), V(-2.248, 0.55, z), V(-2.248, 0.6, z + 0.04)], 0.005, 0.003); }
      if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'odbijac-zadaj', col: GUMA }); O.valj([-2.245, 0.44, sd * 0.2], [-2.262, 0.44, sd * 0.2], 0.02, 0.02, 8); }
    }
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'plate', col: KROM }); O.kv(-2.232, 0.53, 0, 0.026, 0.018, 0.12); O.nastavi({ mat: 'luc', col: [0.98, 0.96, 0.9] }); O.kv(-2.236, 0.52, 0, 0.01, 0.006, 0.09);
    for (const z of [-0.07, 0.07]) izpuh(O, -2.25, 0.25, z, 0.028, { dus: [-1.7, z * 3, 0.16, 0.06, -0.9] });
    // vrata prtljažnika (steklena): tesnilo, tečaja na strehi, ključavnica
    O.nastavi({ mat: 'mat', cona: 'zadaj', del: null, col: GUMA });
    { const T = (x, sd) => O.vrh(x, sd * 0.5, 0.004); O.trak([T(-1.5, -1), T(-0.73, -1)], 0.012, 0.008); O.trak([T(-1.5, 1), T(-0.73, 1)], 0.012, 0.008); O.trak(O.crta(z => O.vrh(-1.5, z, 0.004), -0.5, 0.5, 6), 0.012, 0.008); }
    if (st >= 2) { O.nastavi({ mat: 'kovina', col: KROM }); for (const sd of [-1, 1]) { const p = O.vrh(-0.72, sd * 0.35, 0.006); O.kv(p.x, p.y, p.z, 0.06, 0.016, 0.03); }
      const q = O.vrh(-1.53, 0, 0.004); O.valj(q, q.clone().add(V(-0.012, 0.006, 0)), 0.016, 0.014, 10); }

    // ---- vetrobran: tesnilo, trije brisalci, notranje ogledalo; stekla ogledal ----
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: GUMA }); O.trak([V(0.36, 0.838, -0.6), V(0.36, 0.838, 0.6)], 0.014, 0.01);
    const pocS = O.cona('spredaj') > 0.7 || O.cona('streha') > 0.6;
    if (pocS) { O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.9] }); O.trak([V(0.22, 0.95, -0.4), V(0.14, 1.02, -0.28), V(0.15, 1.01, -0.14), V(0.05, 1.08, 0.0)], 0.005, 0.003); O.trak([V(0.14, 1.02, -0.28), V(0.2, 0.97, -0.16)], 0.005, 0.003); }
    const zvit = O.cona('spredaj') > 0.7 ? 0.05 : 0;
    for (const z0 of [-0.42, -0.08, 0.26]) { const a = V(0.39, 0.85, z0), m = V(0.32, 0.9 + zvit, z0 - 0.06), b0 = V(0.335, 0.88 + zvit, z0 - 0.2), b1 = V(0.3, 0.91 + zvit * 0.5, z0 + 0.06);
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'wiperFront', col: KROM }); O.valj(a, a.clone().add(V(0, 0.02, 0)), 0.012, 0.01, 8); O.trak([a.clone().add(V(0, 0.014, 0)), m], 0.009, 0.006);
      O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.26] }); O.trak([b0, b1], 0.012, 0.01); }
    for (const sd of [-1, 1]) ogledalce(O, 0.165, 0.955, sd * 0.745, 0.08, 0.05);

    // ---- motorni prostor: vzdolžna šestvaljnica (polirana pokrova odmičnih gredi, trije uplinjači z lijaki, kolektor), hladilnik, akumulator ----
    if (st >= 2) {
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: KROM });
      for (const sd of [-1, 1]) { O.kv(0.86, 0.56, sd * 0.1, 0.78, 0.06, 0.12, [sd * 0.3, 0, 0]); if (st >= 3) for (let k = 0; k < 6; k++) O.valj([0.56 + k * 0.12, 0.6, sd * 0.1], [0.56 + k * 0.12, 0.605, sd * 0.1], 0.016, 0.016, 8); }
      O.nastavi({ mat: 'kovina', col: ALU }); for (let k = 0; k < 3; k++) { const x = 0.6 + k * 0.26;
        O.valj([x, 0.5, -0.2], [x, 0.5, -0.32], 0.045, 0.045, 10); O.valj([x, 0.5, -0.32], [x, 0.5, -0.4], 0.04, 0.055, 10, true); }   // uplinjači z lijaki
      O.nastavi({ mat: 'mat', col: [0.62, 0.58, 0.52] }); for (let k = 0; k < 6; k++) O.trak([V(0.52 + k * 0.13, 0.48, 0.22), V(0.55 + k * 0.13, 0.4, 0.3), V(0.62 + k * 0.12, 0.3, 0.34)], 0.03, 0.03);   // izpušni kolektor
      if (st >= 3) { O.nastavi({ mat: 'mat', col: [0.86, 0.3, 0.16] }); for (let k = 0; k < 6; k++) O.trak([V(0.46, 0.62, 0.02), V(0.56 + k * 0.12, 0.64, 0.02), V(0.56 + k * 0.12, 0.6, 0)], 0.007, 0.007); }
      O.nastavi({ mat: 'mat', col: [0.22, 0.22, 0.24] }); O.valj([0.44, 0.52, 0.02], [0.44, 0.62, 0.02], 0.035, 0.04, 10);   // razdelilnik
      O.nastavi({ mat: 'kovina', col: [0.6, 0.6, 0.62] }); O.valj([1.3, 0.38, 0], [1.33, 0.38, 0], 0.08, 0.08, 14);
      O.nastavi({ mat: 'mat', col: [0.4, 0.4, 0.42] }); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; O.kv(1.4, 0.42 + Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0.01, 0.06, 0.14, [a, 0, 0]); }
      O.nastavi({ mat: 'kovina', col: ALU }); O.kv(1.92, 0.42, 0, 0.04, 0.26, 0.66); O.valj([1.88, 0.58, 0.2], [1.88, 0.64, 0.2], 0.025, 0.025, 8);   // hladilnik s čepom
      O.nastavi({ mat: 'mat', col: [0.26, 0.26, 0.28] }); O.trak([V(1.3, 0.56, 0), V(1.6, 0.56, 0), V(1.9, 0.5, 0)], 0.04, 0.04);
      O.nastavi({ mat: 'mat', col: [0.28, 0.29, 0.31] }); O.kv(0.56, 0.52, 0.42, 0.2, 0.16, 0.14);
      O.nastavi({ mat: 'kovina', col: ALU }); for (const z of [-0.46, -0.36]) O.valj([0.44, 0.62, z], [0.54, 0.62, z], 0.03, 0.03, 10);   // zavorna valja
    }

    // ---- kabina (volan desno): leseni volan na osnovi, merilniki in stikala, ročica, pasovi, usnjeni sedeži ----
    if (st >= 2) {
      const merilnik = (z, y, r) => { O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: KROM }); O.obroc([0.095, y, z], [1, 0, 0], r, 0.006, 16);
        O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.26] }); O.valj([0.1, y, z], [0.096, y, z], r, r, 14);
        O.nastavi({ mat: 'luc', col: [0.95, 0.95, 0.9] }); O.kv(0.093, y + r * 0.3, z - r * 0.25, 0.003, r * 0.7, 0.006, [0.7, 0, 0]); };
      merilnik(0.24, 0.6, 0.06); merilnik(0.42, 0.6, 0.06); for (const z of [-0.06, 0.04, 0.14]) merilnik(z, 0.6, 0.032);
      O.nastavi({ mat: 'kovina', col: KROM }); for (let k = 0; k < 7; k++) O.valj([0.1, 0.52, -0.2 + k * 0.05], [0.07, 0.53, -0.2 + k * 0.05], 0.005, 0.004, 5);   // stikala
      O.nastavi({ mat: 'mat', col: LES }); O.kv(0.104, 0.6, -0.3, 0.006, 0.08, 0.36);   // lesena letev pred sopotnikom
      O.nastavi({ mat: 'kovina', col: KROM }); O.valj([-0.2, 0.42, 0], [-0.24, 0.62, 0], 0.009, 0.008, 6); O.nastavi({ mat: 'mat', col: LES }); O.krogla(-0.245, 0.64, 0, 0.026);
      O.nastavi({ mat: 'mat', col: USNJE }); O.kv(-0.45, 0.46, -0.06, 0.2, 0.06, 0.06);
      if (st >= 3) { const PAS = [0.6, 0.5, 0.28];
        for (const sd of [-1, 1]) { const zs = sd * 0.33; O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: PAS });
          O.trak([V(-0.7, 1.08, sd * 0.68), V(-0.62, 0.9, zs + sd * 0.12), V(-0.48, 0.62, zs - sd * 0.08), V(-0.42, 0.42, zs - sd * 0.2)], 0.045, 0.008);   // trotočkovni pas
          O.nastavi({ mat: 'kovina', col: KROM }); O.kv(-0.42, 0.44, zs - sd * 0.2, 0.04, 0.03, 0.03); }
        O.nastavi({ mat: 'kovina', col: ALU }); for (const [z, h] of [[0.42, 0.1], [0.32, 0.12], [0.22, 0.12]]) O.kv(0.12, 0.38 + h / 2, z, 0.012, h, 0.05, [0, 0, 0.4]);   // pedala desno
      }
    }
    return O.konec();
  };
})();
