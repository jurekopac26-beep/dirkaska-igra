// Garaža, podrobni model: LEV (relijski trivratni hatchback za svetovno prvenstvo). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['lev'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: zelo široki razširjeni blatniki z robovi, veliko krilo na petih vratih, zajemalka na strehi, štiri pomožne luči na pokrovu, prag spredaj, blatniki za vsakim kolesom.
(function () {
  'use strict';
  // ---- orodje (enako v vseh datotekah js/garaza-detajl/*.js skupin mali ter reli in teren; vsaka datoteka je samostojna) ----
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
    // deli po pogodbi (docs/garaza-detajl.md, »Oznake delov«): drugo ime dobi svoj pogodbeni del ali nobenega (motor, izpuh, brisalci … so pod ploščo ali nanjo pritrjeni)
    const PREIMENUJ = { 'blatnik-spredaj-levo': 'blatnik-levo', 'blatnik-spredaj-desno': 'blatnik-desno', 'blatnik-zadaj-levo': 'bok-levo', 'blatnik-zadaj-desno': 'bok-desno', prtljaznik: 'pokrov-prtljaznika', krilo: 'spojler', 'luci-pokrov': 'pokrov-motorja' };
    const pogodbeni = (d) => !d || /^kolo-\d$/.test(d) || /^(steklo|luc)-/.test(d) || d in GarazaOsnova.DEL ? d : PREIMENUJ[d] || null;
    function nastavi(o) { Object.assign(T, o); T.del = pogodbeni(T.del); return T; }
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
  // ---- dodatek skupine reli in teren (enak v datotekah gams, lev, zmaj, gozdar, hrosc, medved, pescenjak, tur) ----
  const SIVT = [0.2, 0.2, 0.21], GUMAT = [0.14, 0.14, 0.15], ALUT = [0.66, 0.67, 0.7], KROMT = [0.82, 0.83, 0.86];
  // prezračevani disk za platiščem: dve plošči, rebra med njima, luknje na tornem obroču; del 'kolo-N' (odpade s kolesom)
  function diski(O, kol, o) {
    if (O.st < 2) return;
    kol.forEach((w, i) => {
      const [x, y, z, r, wd] = w, sd = z < 0 ? -1 : 1, rd = r * (o && o.disk || 0.62), zl = z + sd * (wd * 0.5 - 0.1);
      O.nastavi({ mat: 'kovina', cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i, col: [0.58, 0.58, 0.6] });
      O.valj([x, y, zl - sd * 0.012], [x, y, zl], rd, rd, O.hi ? 24 : 12); O.valj([x, y, zl - sd * 0.034], [x, y, zl - sd * 0.022], rd, rd, O.hi ? 24 : 12);
      O.nastavi({ mat: 'mat', col: [0.3, 0.29, 0.28] }); const n = O.hi ? 18 : 9;
      for (let k = 0; k < n; k++) { const a = k / n * 6.283; O.kv(x + Math.cos(a) * rd * 0.78, y + Math.sin(a) * rd * 0.78, zl - sd * 0.017, rd * 0.4, 0.008, 0.012, [0, 0, a]); }
      if (O.hi) { O.nastavi({ mat: 'mat', col: [0.34, 0.34, 0.35] }); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + 0.1, q = 0.62 + (k % 3) * 0.1; O.valj([x + Math.cos(a) * rd * q, y + Math.sin(a) * rd * q, zl + sd * 0.001], [x + Math.cos(a) * rd * q, y + Math.sin(a) * rd * q, zl + sd * 0.003], 0.006, 0.006, 5); } }
      O.nastavi({ mat: 'kovina', col: [0.48, 0.48, 0.5] }); O.valj([x, y, zl - sd * 0.04], [x, y, zl + sd * 0.012], rd * 0.42, rd * 0.42, 14);   // klobuk diska
    });
  }
  // vzmetenje z dolgim hodom: vijačna vzmet okrog blažilnika, rezervoar, spodnja roka; za kolesom proti sredini avta
  function vzmetenje(O, kol, o) {
    if (O.st < 2) return;
    kol.forEach((w, i) => {
      const [x, y, z, r, wd] = w, sd = z < 0 ? -1 : 1, zi = z - sd * (wd * 0.5 + 0.08), h = r * (o.hod || 1.3), C = { cona: sd < 0 ? 'levo' : 'desno', del: null };
      const a = [x + 0.04, y - r * 0.1, zi], b = [x - 0.02, y + h, zi - sd * 0.12];
      O.nastavi(Object.assign({ mat: 'kovina', col: [0.6, 0.61, 0.64] }, C)); O.valj(a, b, 0.024, 0.02, 8);
      O.nastavi({ mat: 'lak', col: o.vzmet }); const n = O.hi ? 7 : 4;
      for (let k = 0; k < n; k++) { const t = 0.3 + k * 0.6 / (n - 1); O.obroc([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], [b[0] - a[0], b[1] - a[1], b[2] - a[2]], 0.05, 0.009, 10); }
      if (o.rezervoar) { O.nastavi({ mat: 'kovina', col: o.rezervoar }); O.valj([b[0] - 0.05, b[1] - 0.02, b[2]], [b[0] - 0.05, b[1] - h * 0.45, b[2]], 0.026, 0.026, 8); }
      O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); for (const dx of [0.14, -0.14]) O.valj([x, y - r * 0.32, zi], [x + dx, y - r * 0.26, z - sd * (wd * 0.5 + 0.5)], 0.02, 0.02, 6);
    });
  }
  // žaromet z odsevnikom (kovinski lijak), žarnico in lečo; os = smer svetlobe (±1 po x); kvadraten, če je dan h
  function zaromet(O, x, y, z, r, o) {
    o = o || {}; const d = o.naprej || 1;
    O.nastavi({ mat: 'kovina', cona: o.cona, del: o.del, col: [0.86, 0.87, 0.9] }); O.valj([x - d * 0.06, y, z], [x - d * 0.005, y, z], r * 0.35, r * 0.95, O.hi ? 16 : 8, true);
    okroglaLuc(O, x, y, z, r, o);
  }
  function pravLuc(O, x, y, z, w, h, o) {
    o = o || {}; const d = o.naprej || 1;
    O.nastavi({ mat: 'mat', cona: o.cona, del: o.del, col: o.ohisje || SIVT }); O.kv(x - d * 0.03, y, z, 0.05, h + 0.02, w + 0.02);
    O.nastavi({ mat: 'kovina', col: [0.86, 0.87, 0.9] }); const n = Math.max(1, Math.round(w / h));
    for (let k = 0; k < n; k++) O.valj([x - d * 0.03, y, z - w / 2 + (k + 0.5) * w / n], [x + d * 0.002, y, z - w / 2 + (k + 0.5) * w / n], h * 0.18, h * 0.44, O.hi ? 10 : 6, true);
    if (O.st >= 2) { O.nastavi({ mat: 'luc', col: o.zarnica || [1, 0.97, 0.88] }); for (let k = 0; k < n; k++) O.krogla(x - d * 0.012, y, z - w / 2 + (k + 0.5) * w / n, h * 0.12); }
    O.nastavi({ mat: 'steklo', col: o.poc ? [0.6, 0.6, 0.58] : (o.lec || [0.92, 0.96, 1]) }); O.kv(x + d * 0.006, y, z, 0.008, h, w);
    if (o.poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); const V = O.V, xx = x + d * 0.012; O.trak([V(xx, y - h * 0.4, z - w * 0.3), V(xx, y, z), V(xx, y + h * 0.4, z + w * 0.2)], 0.004, 0.003); }
  }
  // zadnja luč: rdeča leča z odsevnimi celicami, oranžen smernik, bela vzvratna
  function zadLuc(O, x, y, z, w, h, o) {
    o = o || {}; const d = -1, S = z < 0 ? 'levo' : 'desno';
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'luc-zadaj-' + S, col: [0.8, 0.8, 0.82] }); O.kv(x + 0.02, y, z, 0.03, h, w);
    O.nastavi({ mat: 'luc', col: [0.85, 0.1, 0.08] }); O.kv(x + d * 0.002, y + h * 0.18, z, 0.01, h * 0.62, w * 0.96);
    O.nastavi({ col: [0.95, 0.55, 0.1] }); O.kv(x + d * 0.002, y - h * 0.34, z - Math.sign(z) * w * 0.25, 0.01, h * 0.28, w * 0.46);
    O.nastavi({ col: [0.95, 0.95, 0.92] }); O.kv(x + d * 0.002, y - h * 0.34, z + Math.sign(z) * w * 0.25, 0.01, h * 0.28, w * 0.46);
    if (O.st >= 2) { O.nastavi({ mat: 'steklo', col: [0.95, 0.75, 0.72] }); O.kv(x + d * 0.008, y, z, 0.006, h, w); }
  }
  // brisalec: os, roka (dva dela), metlica z gumo; leži ob spodnjem robu vetrobranskega stekla (stekl(t, z) = točka na steklu)
  function brisalec(O, stekl, z0, dl, o) {
    const p0 = stekl(0.05, z0), p1 = stekl(0.11, z0 - dl), V = O.V;
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'brisalec', col: [0.24, 0.24, 0.26] }); O.valj([p0.x, p0.y - 0.005, p0.z], [p0.x, p0.y + 0.02, p0.z], 0.014, 0.012, 8);
    O.trak([V(p0.x, p0.y + 0.02, p0.z), V(p1.x, p1.y + 0.022, p1.z)], 0.014, 0.008);
    O.kv(p1.x, p1.y + 0.012, p1.z + dl * 0.05, 0.012, 0.012, dl * 0.95);
    O.nastavi({ col: GUMAT }); O.kv(p1.x + 0.002, p1.y + 0.004, p1.z + dl * 0.05, 0.006, 0.006, dl * 0.95);
  }
  // ročica brisalca do metlice osnovnega modela (js/cars, del wiperFront: a = spodnji konec metlice, b = zgornji): tu samo os in ročica, metlice ne podvajamo
  function rocica(O, a, b) {
    const V = O.V, p0 = [a[0] + 0.025, a[1] - 0.012, a[2]];
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'brisalec', col: [0.24, 0.24, 0.26] }); O.valj([p0[0], p0[1] - 0.005, p0[2]], [p0[0], p0[1] + 0.02, p0[2]], 0.014, 0.012, 8);
    O.trak([V(p0[0], p0[1] + 0.02, p0[2]), V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.012, (a[2] + b[2]) / 2)], 0.014, 0.008);
  }
  // blatnik za kolesom: plošča, kovinski nosilec, pri udarcu v bok zvit
  function blatnik(O, x, z, w, h, col) {
    const sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', zv = O.cona(S) > 0.5 ? 0.3 : 0;
    O.nastavi({ mat: 'mat', cona: S, del: 'blatnik-' + S, col: col || [0.82, 0.82, 0.84] }); O.kv(x, 0.07 + h / 2, z, 0.012, h, w, [zv, 0, 0]);
    O.nastavi({ mat: 'kovina', col: ALUT }); O.kv(x + 0.012, 0.07 + h - 0.02, z, 0.008, 0.03, w * 0.9);
  }
  // cevi kletke ali odbijača po točkah, kroglasti spoji
  function cevi(O, tocke, r, o) {
    o = o || {}; O.nastavi({ mat: o.mat || 'lak', cona: o.cona || 'streha', del: o.del || null, col: o.col || [0.75, 0.76, 0.78] });
    for (let i = 0; i + 1 < tocke.length; i++) O.valj(tocke[i], tocke[i + 1], r, r, O.hi ? 10 : 6);
    if (O.st >= 2) for (let i = 1; i + 1 < tocke.length; i++) O.krogla(tocke[i][0], tocke[i][1], tocke[i][2], r * 1.15);
  }
  // pasovi: štiritočkovni dirkalni pasovi s kovinsko zaponko
  function pasovi(O, x, y, z, col) {
    if (O.st < 2) return; const V = O.V;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: col || [0.85, 0.2, 0.15] });
    for (const s of [-1, 1]) { O.trak([V(x - 0.24, y + 0.62, z + s * 0.09), V(x - 0.1, y + 0.45, z + s * 0.08), V(x + 0.02, y + 0.16, z + s * 0.04)], 0.045, 0.006);
      O.trak([V(x - 0.05, y + 0.08, z + s * 0.2), V(x + 0.03, y + 0.14, z + s * 0.05)], 0.04, 0.006); }
    O.nastavi({ mat: 'kovina', col: KROMT }); O.valj([x + 0.04, y + 0.15, z], [x + 0.055, y + 0.15, z], 0.035, 0.035, 10);
  }
  // plošča stikal na sredinski konzoli: ohišje, vrsta preklopnikov s kapicami, rdeče varovano stikalo
  function stikala(O, x, y, z, n) {
    if (O.st < 2) return;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.24, 0.24, 0.26] }); O.kv(x, y, z, 0.03, 0.1, 0.05 * n + 0.04, [0, 0, 0.5]);
    O.nastavi({ mat: 'kovina', col: KROMT }); for (let k = 0; k < n; k++) O.valj([x - 0.012, y + 0.01, z - 0.025 * (n - 1) + k * 0.05], [x - 0.045, y + 0.025, z - 0.025 * (n - 1) + k * 0.05], 0.004, 0.004, 5);
    O.nastavi({ mat: 'lak', col: [0.85, 0.15, 0.1] }); O.kv(x - 0.02, y - 0.03, z, 0.02, 0.025, 0.04);
  }
  // rezervno kolo: guma, platišče, matice; c = središče, os = smer osi
  function rezerva(O, c, os, r, w, o) {
    o = o || {}; const V = O.V, n = V(os[0], os[1], os[2]).normalize(), a = V(c[0], c[1], c[2]);
    O.nastavi({ mat: 'mat', cona: o.cona || 'zadaj', del: o.del || 'rezerva', col: GUMAT }); O.valj(a.clone().addScaledVector(n, -w / 2), a.clone().addScaledVector(n, w / 2), r, r, O.hi ? 22 : 12);
    if (O.st >= 2) { for (let k = 0; k < (O.hi ? 18 : 8); k++) { const t = k / (O.hi ? 18 : 8) * 6.283; const u = Math.abs(n.y) > 0.9 ? V(Math.cos(t), 0, Math.sin(t)) : Math.abs(n.x) > 0.9 ? V(0, Math.cos(t), Math.sin(t)) : V(Math.cos(t), Math.sin(t), 0);
      const p = a.clone().addScaledVector(u, r); O.kv(p.x, p.y, p.z, Math.abs(n.x) > 0.9 ? w * 0.9 : 0.05, Math.abs(n.y) > 0.9 ? w * 0.9 : 0.05, Math.abs(n.z) > 0.9 ? w * 0.9 : 0.05); } }
    O.nastavi({ mat: 'kovina', col: o.platisce || [0.66, 0.67, 0.7] }); O.valj(a.clone().addScaledVector(n, w / 2 - 0.02), a.clone().addScaledVector(n, w / 2 + 0.004), r * 0.66, r * 0.6, O.hi ? 18 : 10);
    O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.52] }); O.valj(a.clone().addScaledVector(n, w / 2), a.clone().addScaledVector(n, w / 2 + 0.03), r * 0.16, r * 0.12, 10);
  }
  // vitel na odbijaču: boben z jeklenico, motor, kavelj
  function vitel(O, x, y, o) {
    if (O.st < 2) return; o = o || {};
    O.nastavi({ mat: 'lak', cona: 'spredaj', del: o.del || 'odbijac-spredaj', col: [0.3, 0.31, 0.33] }); O.valj([x, y, -0.3], [x, y, 0.3], 0.06, 0.06, 12);
    O.nastavi({ mat: 'kovina', col: [0.7, 0.7, 0.72] }); O.valj([x, y, -0.2], [x, y, 0.2], 0.065, 0.065, 14);
    O.nastavi({ mat: 'lak', col: o.col || [0.75, 0.2, 0.15] }); O.valj([x, y, 0.3], [x, y, 0.48], 0.07, 0.07, 12);
    O.nastavi({ mat: 'kovina', col: [0.55, 0.55, 0.58] }); O.kv(x + 0.08, y, 0, 0.03, 0.05, 0.18); O.obroc([x + 0.13, y - 0.02, 0], [0, 0, 1], 0.03, 0.008, 10);
  }
  // dihalka: cev ob stebričku z glavo nad streho
  function dihalka(O, tocke, r) {
    cevi(O, tocke, r, { mat: 'mat', cona: 'desno', del: 'dihalka', col: [0.26, 0.26, 0.28] });
    const t = tocke[tocke.length - 1]; O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); O.kv(t[0] + 0.05, t[1] + 0.02, t[2], 0.14, 0.09, r * 2.6);
    if (O.st >= 2) { O.nastavi({ col: [0.2, 0.2, 0.21] }); for (let k = 0; k < 4; k++) O.kv(t[0] + 0.122, t[1] - 0.01 + k * 0.018, t[2], 0.004, 0.008, r * 2.2); }
  }
  // svetlobni drog: ohišje, vrsta žarometov z odsevniki in lečami
  function lucDrog(O, x, y, z0, z1, n, o) {
    o = o || {}; const w = (z1 - z0) / n;
    O.nastavi({ mat: 'mat', cona: 'streha', del: o.del || 'luci-streha', col: o.ohisje || [0.26, 0.26, 0.28] }); O.kv(x - 0.03, y, (z0 + z1) / 2, 0.07, o.r ? o.r * 2.4 : 0.1, z1 - z0 + 0.02);
    for (let k = 0; k < n; k++) { const z = z0 + (k + 0.5) * w; zaromet(O, x + 0.01, y, z, o.r || Math.min(0.045, w * 0.42), { cona: 'streha', del: o.del || 'luci-streha', lec: o.lec }); }
  }
  // vzdolžni motor (vrstni ali V): blok, glave s pokrovi ventilov, sesalna cev, filter, alternator z jermenom, ventilator, akumulator, posoda
  function vzdMotor(O, x0, x1, y, o) {
    if (O.st < 2) return; const L = x1 - x0, cn = o.cona || 'spredaj', del = o.del === undefined ? 'motor' : o.del;
    O.nastavi({ mat: 'kovina', cona: cn, del, col: [0.5, 0.51, 0.53] }); O.kv(x0 + L / 2, y - 0.08, 0, L, 0.16, o.V ? 0.32 : 0.2);
    O.nastavi({ mat: 'lak', col: o.col });
    if (o.V) for (const s of [-1, 1]) O.kv(x0 + L / 2, y + 0.02, s * 0.15, L * 0.92, 0.06, 0.12, [s * 0.4, 0, 0]);
    else O.kv(x0 + L / 2, y + 0.03, 0, L * 0.92, 0.06, 0.16);
    O.nastavi({ mat: 'kovina', col: ALUT }); const n = o.n || 4;
    for (let k = 0; k < n; k++) { const xx = x0 + L * (k + 0.5) / n; O.valj([xx, y + 0.06, o.V ? 0 : -0.1], [xx, y + 0.12, o.V ? 0 : -0.22], 0.022, 0.022, 8); }
    O.valj([x0, y + 0.12, o.V ? 0 : -0.24], [x1, y + 0.12, o.V ? 0 : -0.24], 0.04, 0.04, 10);
    O.nastavi({ mat: 'mat', col: [0.22, 0.22, 0.24] }); O.valj([x1 + 0.04, y - 0.02, 0], [x1 + 0.08, y - 0.02, 0], 0.17, 0.17, O.hi ? 16 : 8);   // ventilator
    O.nastavi({ mat: 'kovina', col: [0.7, 0.7, 0.72] }); O.valj([x1 - 0.02, y + 0.03, 0.18], [x1 + 0.06, y + 0.03, 0.18], 0.05, 0.05, 10);   // alternator
    O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.21] }); O.trak([O.V(x1 + 0.03, y + 0.08, 0.18), O.V(x1 + 0.03, y - 0.12, 0), O.V(x1 + 0.03, y - 0.02, -0.06)], 0.022, 0.012);
    if (o.filter !== false) { O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.26] }); O.kv(x0 + L * 0.3, y + 0.12, 0.33, 0.28, 0.14, 0.2); }
    O.nastavi({ mat: 'mat', col: [0.26, 0.27, 0.3] }); O.kv(x1 - 0.05, y + 0.02, -0.42, 0.24, 0.17, 0.17);
    O.nastavi({ mat: 'kovina', col: [0.8, 0.6, 0.2] }); for (const z of [-0.37, -0.47]) O.valj([x1 - 0.05, y + 0.11, z], [x1 - 0.05, y + 0.13, z], 0.012, 0.012, 6);
    O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(x0 + 0.1, y + 0.05, 0.42, 0.14, 0.14, 0.12);
  }
  // vetrobransko steklo kot ploskev: stekl(t, z) od spodnjega roba (t = 0, x = xb) do zgornjega (t = 1, x = xt)
  function steklo(O, xb, xt) {
    const rb = O.rez(xb), rt = O.rez(xt);
    return (t, z) => O.V(xb + (xt - xb) * t, rb.yt + (rt.yt - rb.yt) * t + 0.012, z);
  }
  // skupno: tesnila okrog stekel, brisalca, ogledali z ohišjem, šivi vrat, kljuke
  function zunaj(O, o) {
    const V = O.V, st = O.st, s = steklo(O, o.xb, o.xt);
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'mat', cona: S, del: null, col: GUMAT });
      O.trak(O.crta(t => { const p = s(t, 0); return O.bok(p.x, p.y - 0.01, sd, 0.008); }, 0, 1, 5), 0.02);   // tesnilo ob stebričku A
      if (st >= 2) O.trak(O.crta(x => O.bok(x, O.rez(x).ybelt + 0.012, sd, 0.006), o.vrata[1], o.vrata[0], 6), 0.02);   // tesnilo ob pasni črti
      if (o.vrata) { siviVrat(O, o.vrata[0], o.vrata[1], o.prag || 0.4, o.vrhVrat || O.rez(o.vrata[1]).yt - 0.04);
        if (st >= 2) { O.nastavi({ mat: 'kovina', cona: S, del: 'vrata-' + S, col: o.kljuka || [0.6, 0.6, 0.62] }); const p = O.bok(o.vrata[1] + 0.16, O.rez(o.vrata[1]).ybelt - 0.06, sd, 0.012); O.kv(p.x, p.y, p.z, 0.13, 0.025, 0.02); } }
      if (o.ogledalo !== false) { const ox = o.ogledalo ? o.ogledalo[0] : o.xb - 0.12, oy = o.ogledalo ? o.ogledalo[1] : O.rez(o.xb - 0.12).ybelt + 0.09, p = O.bok(ox, oy, sd, 0);
        O.nastavi({ mat: 'mat', cona: S, del: 'ogledalo-' + S, col: o.ohisje || [0.32, 0.33, 0.35] }); O.kv(ox + 0.02, oy, p.z + sd * 0.1, 0.1, 0.11, 0.18); O.kv(ox + 0.03, oy - 0.04, p.z + sd * 0.03, 0.06, 0.025, 0.08);
        ogledalce(O, ox - 0.032, oy, p.z + sd * 0.1, 0.15, 0.085); }
    }
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: GUMAT });
    O.trak(O.crta(z => s(0, z), -O.rez(o.xb).wt * 0.95, O.rez(o.xb).wt * 0.95, 6), 0.022); O.trak(O.crta(z => s(1, z), -O.rez(o.xt).wt * 0.9, O.rez(o.xt).wt * 0.9, 6), 0.02);
    if (o.metlice) { for (const m of o.metlice) rocica(O, m[0], m[1]); }
    else if (o.brisalca !== false) { const w = O.rez(o.xb).wt; if (o.brisalca === 1) brisalec(O, s, w * 0.1, w * 0.9); else { brisalec(O, s, w * 0.75, w * 0.68); brisalec(O, s, -w * 0.05, w * 0.68); } }
  }
  // notranjost: sedeža s pasovi, volan, armatura z merilniki, stikala, ročica, ročna zavora, kletka (prečni lok in diagonala)
  function notri(O, o) {
    if (O.st < 2) return;
    for (const sd of [-1, 1]) { sedez(O, o.x, o.y, sd * o.z, { col: o.sedez || [0.3, 0.3, 0.33], col2: o.sedez2, skoljka: true, w: 0.48, h: 0.62 }); if (o.pasovi !== false) pasovi(O, o.x, o.y, sd * o.z, o.pas); }
    volan(O, o.volan[0], o.volan[1], -o.z, 0.17, { kraki: 3 });
    armatura(O, { x: o.volan[0] + 0.18, y: o.volan[1] - 0.04, z: -o.z, n: 2, r: 0.045, konz: [o.volan[0] - 0.36, o.y - 0.02, 0.9], roc: [o.volan[0] - 0.3, o.y + 0.06, 0.18], glava: o.glava || [0.85, 0.85, 0.82], ogl: o.ogl });
    stikala(O, o.volan[0] + 0.1, o.volan[1] - 0.18, 0.05, 6);
    if (o.rocna !== false) { O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: ALUT }); O.valj([o.x + 0.2, o.y + 0.02, 0], [o.x + 0.05, o.y + 0.42, 0], 0.012, 0.012, 6); O.nastavi({ mat: 'lak', col: [0.85, 0.2, 0.12] }); O.kv(o.x + 0.05, o.y + 0.45, 0, 0.05, 0.08, 0.035, [0, 0, 0.5]); }
    if (o.kletka) { const k = o.kletka, c = { col: o.kletkaCol || [0.78, 0.78, 0.8] };   // [x loka, y vrha, polširina]
      cevi(O, [[k[0], o.y - 0.1, -k[2]], [k[0], k[1], -k[2] * 0.92], [k[0], k[1], k[2] * 0.92], [k[0], o.y - 0.1, k[2]]], 0.022, c);
      cevi(O, [[k[0], k[1], -k[2] * 0.9], [k[0] - 0.1, o.y - 0.08, k[2] * 0.8]], 0.02, c);
      if (k[3] != null) for (const sd of [-1, 1]) cevi(O, [[k[0], k[1], sd * k[2] * 0.92], [k[3], k[1] - 0.04, sd * k[2] * 0.86], [k[3] + 0.3, o.y + 0.25, sd * k[2]]], 0.02, c);
    }
  }

  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['lev'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const RUM = [0.96, 0.78, 0.16], SIV = [0.22, 0.22, 0.24];
    const kol = [[1.22, 0.32, -0.773, 0.32, 0.239], [1.22, 0.32, 0.773, 0.32, 0.239], [-1.25, 0.32, -0.773, 0.32, 0.239], [-1.25, 0.32, 0.773, 0.32, 0.239]];
    kolesa(O, kol, { celjust: RUM, matic: 5, vzmet: RUM }); diski(O, kol, { disk: 0.62 }); vzmetenje(O, kol, { vzmet: RUM, hod: 1.2, rezervoar: [0.7, 0.7, 0.72] });
    zunaj(O, { metlice: [[[1.02, 0.99, -0.64], [0.96, 1.03, -0.12]], [[1.02, 0.99, -0.08], [0.96, 1.03, 0.44]]], xb: 0.95, xt: 0.3, vrata: [0.8, -0.45], prag: 0.34 });
    sivPokrova(O, 1.05, 1.9, O.rez(1.05).wt * 0.88, O.rez(1.9).wt * 0.8, 'spredaj', 'pokrov-motorja');
    // robovi razširjenih blatnikov (loki nad kolesi)
    for (const k of kol) { const sd = Math.sign(k[2]), S = sd < 0 ? 'levo' : 'desno', R = k[3] + 0.1;
      O.nastavi({ mat: 'mat', cona: S, del: (k[0] > 0 ? 'blatnik-spredaj-' : 'blatnik-zadaj-') + S, col: SIV });
      O.trak(O.crta(a => V(k[0] + R * Math.cos(a), k[1] + R * Math.sin(a), sd * (O.rez(k[0]).w + 0.015)), 0.15, Math.PI - 0.15, st >= 2 ? 12 : 6), 0.045, 0.02); }
    // žarometa z odsevniki, rešetka hladilnika, prag
    const pocena = O.cona('spredaj') > 0.5, pocL = pocena && O.cona('levo') >= O.cona('desno');
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno', poc = pocena && (sd < 0) === pocL;
      pravLuc(O, 1.955, 0.665, sd * 0.565, 0.26, 0.09, { cona: 'spredaj', del: 'luc-spredaj-' + S, poc });
      zadLuc(O, -1.99, 0.64, sd * 0.6, 0.2, 0.09); }
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.24, 0.24, 0.26] }); O.kv(1.99, 0.42, 0, 0.03, 0.16, 0.8);
    if (st >= 2) { O.nastavi({ col: [0.4, 0.4, 0.42] }); for (let k = 0; k < 4; k++) O.kv(2.005, 0.36 + k * 0.04, 0, 0.012, 0.012, 0.78); for (let k = 0; k < 8; k++) O.kv(2.005, 0.42, -0.35 + k * 0.1, 0.012, 0.15, 0.01); }
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.3, 0.3, 0.32] }); O.kv(2.02, 0.12, 0, 0.16, 0.025, 1.5);   // prag (splitter)
    // pomožne luči na pokrovu: nosilec in štiri okrogle luči z odsevniki
    { const p = O.vrh(1.7, 0, 0); O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'luci-pokrov', col: SIV }); O.kv(p.x - 0.02, p.y + 0.05, 0, 0.1, 0.1, 1.0, [0, 0, -0.15]);
      for (let k = 0; k < 4; k++) zaromet(O, p.x + 0.04, p.y + 0.06, -0.375 + k * 0.25, 0.075, { cona: 'spredaj', del: 'luci-pokrov', poc: pocena && k === (pocL ? 0 : 3) }); }
    // krilo na petih vratih s ploščama in nosilci, zajemalka na strehi
    { const y = O.rez(-1.38).yt + 0.07; O.nastavi({ mat: 'lak', cona: 'zadaj', del: 'krilo', col: [0.88, 0.88, 0.9] });
      O.kv(-1.86, y, 0, 0.34, 0.03, 1.56, [0, 0, 0.1]); if (st >= 2) O.kv(-1.72, y + 0.035, 0, 0.12, 0.02, 1.54, [0, 0, 0.28]);
      O.nastavi({ mat: 'mat', col: SIV }); for (const sd of [-1, 1]) { O.kv(-1.84, y + 0.01, sd * 0.79, 0.38, 0.1, 0.012); O.kv(-1.74, y - 0.06, sd * 0.35, 0.12, 0.1, 0.02, [0, 0, -0.5]); } }
    { const p = O.vrh(-0.15, 0, 0); O.nastavi({ mat: 'lak', cona: 'streha', del: 'zajemalka', col: [0.88, 0.88, 0.9] }); O.kv(p.x, p.y + 0.04, 0, 0.4, 0.08, 0.34, [0, 0, -0.05]);
      O.nastavi({ mat: 'mat', col: SIV }); O.kv(p.x + 0.19, p.y + 0.045, 0, 0.01, 0.06, 0.3); if (st >= 2) for (let k = 0; k < 3; k++) O.kv(p.x + 0.195, p.y + 0.025 + k * 0.018, 0, 0.004, 0.006, 0.28); }
    // zadek: difuzor z rebri, izpuh, blatniki za vsakim kolesom
    O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'odbijac-zadaj', col: [0.24, 0.24, 0.26] }); O.kv(-1.98, 0.3, 0, 0.04, 0.14, 1.1);
    if (st >= 2) { O.nastavi({ mat: 'mat', col: [0.22, 0.22, 0.24] }); for (const z of [-0.4, -0.13, 0.13, 0.4]) O.kv(-1.85, 0.14, z, 0.3, 0.09, 0.012); }
    izpuh(O, -2.04, 0.26, 0.48, 0.055, { col: [0.72, 0.6, 0.45], dus: [-1.62, 0.3, 0.25, 0.09, -0.3] });
    for (const sd of [-1, 1]) { blatnik(O, 0.84, sd * 0.77, 0.3, 0.2, RUM); blatnik(O, -1.64, sd * 0.77, 0.3, 0.22, RUM); }
    // motor (prečni turbo štirivaljnik), hladilnik, notranjost s kletko
    motor(O, 1.5, 0.6, { col: [0.32, 0.33, 0.36], turbo: true, zs: 0.56 }); zaOdbijacem(O, 1.9, -1.9, 0.4, 1.36, [0.06, 0.2, 0.9]);
    notri(O, { x: -0.3, y: 0.4, z: 0.35, volan: [0.4, 0.84], sedez: [0.3, 0.3, 0.33], sedez2: RUM, pas: RUM, kletka: [-0.68, 1.24, 0.68, 0.3], ogl: [0.22, 1.22] });
    return O.konec();
  };
})();
