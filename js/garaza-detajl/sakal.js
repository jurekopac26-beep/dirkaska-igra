/* Garaža, podrobni model (visoka raven): sakal — kupe za drsenje, široki blatniki, veliko krilo, vzdolžni vrstni šestvaljnik s turbinskim polnilnikom, pogon zadaj.
   Pogodba: docs/garaza-detajl.md (del = ime dela, ki ob trku odpade; kolo-N gre v skupino kolesa). Značaj: drift, bronasta platišča, hidravlična ročna zavora, kletka, školjke s pasovi. */
(function () {
  'use strict';
  // ---- orodje (enako kot v skupini mali, #1512; vsaka datoteka je samostojna) ----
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
  // ---- dodatki skupine športni 2: prezračevani diski, ozke luči z odsevnikom, tesnilo stekla, brisalca, kletka, pasovi, stikala ----
  // prezračevani disk za naperami: dve tarni plošči z rebri med njima, zvon v sredini, utori na tarni ploskvi; pri odtrganem kolesu ostane
  function diski(O, kol, o) {
    o = o || {};
    kol.forEach((w, i) => {
      const [x, y, z, r, wd] = w, sd = z < 0 ? -1 : 1, rd = r * (i < 2 ? (o.rF || 0.66) : (o.rR || 0.6)), zl = z + sd * (wd * 0.5 - 0.075);
      O.nastavi({ mat: 'kovina', cona: sd < 0 ? 'levo' : 'desno', del: 'kolo-' + i, col: [0.6, 0.6, 0.62] });
      const n = O.hi ? 24 : 14, d = 0.011, rz = 0.011;   // debelina plošče, reža z rebri
      O.valj([x, y, zl - sd * (rz + 2 * d)], [x, y, zl - sd * (rz + d)], rd, rd, n);
      O.valj([x, y, zl - sd * d], [x, y, zl], rd, rd, n);
      O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); O.valj([x, y, zl - sd * (rz + d)], [x, y, zl - sd * d], rd * 0.97, rd * 0.97, n, true);   // reža (temnejša notranjost)
      if (O.st >= 2) {
        O.nastavi({ mat: 'kovina', col: [0.52, 0.52, 0.54] }); const nr = O.hi ? 18 : 10;
        for (let k = 0; k < nr; k++) { const a = k / nr * 6.283; O.kv(x + Math.cos(a) * rd * 0.995, y + Math.sin(a) * rd * 0.995, zl - sd * (rz / 2 + d), 0.006, rd * 0.42, rz, [0, 0, a + Math.PI / 2]); }
        O.nastavi({ mat: 'mat', col: [0.4, 0.4, 0.42] }); const nu = o.utori || 6;   // utori na zunanji tarni ploskvi
        for (let k = 0; k < nu; k++) { const a = k / nu * 6.283 + 0.2, rm = rd * 0.78; O.kv(x + Math.cos(a) * rm, y + Math.sin(a) * rm, zl + sd * 0.0015, 0.004, rd * 0.3, 0.003, [0, 0, a + 0.5]); }
      }
      O.nastavi({ mat: 'kovina', col: o.zvon || [0.66, 0.67, 0.7] }); O.valj([x, y, zl - sd * 0.004], [x, y, zl + sd * 0.03], rd * 0.5, rd * 0.46, O.hi ? 16 : 10);   // zvon
    });
  }
  // ozka luč: odsevnik (svetla kovina), pas svetil LED, prozorna ali obarvana leča, tesnilo okoli; poc = počena, svetila ugasnjena
  // (x, y, z) središče leče, w širina (z), h višina; d = +1 spredaj, −1 zadaj
  function ozkaLuc(O, x, y, z, w, h, o) {
    const d = o.d || 1, V = O.V, n = o.n || 5, poc = !!o.poc;
    O.nastavi({ mat: 'mat', cona: o.cona, del: o.del, col: [0.22, 0.22, 0.24] }); O.kv(x - d * 0.012, y, z, 0.012, h + 0.016, w + 0.016);     // tesnilo in ohišje
    O.nastavi({ mat: 'kovina', col: [0.86, 0.87, 0.9] }); O.kv(x - d * 0.006, y, z, 0.006, h - 0.004, w - 0.006);                            // odsevnik
    if (O.st >= 2) { O.nastavi({ mat: 'luc', col: poc ? [0.35, 0.35, 0.33] : (o.svetilo || [1, 0.98, 0.92]) });
      for (let k = 0; k < n; k++) O.kv(x - d * 0.002, y + (o.pas ? h * 0.25 : 0), z + (k - (n - 1) / 2) * (w * 0.9 / n), 0.004, o.pas ? h * 0.25 : h * 0.5, w * 0.9 / n * 0.7);
      if (o.pas) { O.nastavi({ col: poc ? [0.35, 0.35, 0.33] : (o.pas === true ? [1, 0.98, 0.92] : o.pas) }); O.kv(x - d * 0.002, y - h * 0.28, z, 0.004, h * 0.12, w * 0.92); } }
    O.nastavi({ mat: 'steklo', col: poc ? [0.6, 0.6, 0.58] : (o.lec || [0.92, 0.96, 1]) }); O.kv(x + d * 0.002, y, z, 0.006, h, w);
    if (poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); const xx = x + d * 0.007;
      O.trak([V(xx, y - h * 0.45, z - w * 0.35), V(xx, y + h * 0.1, z - w * 0.1), V(xx, y - h * 0.05, z + w * 0.12), V(xx, y + h * 0.45, z + w * 0.3)], 0.005, 0.003); O.trak([V(xx, y + h * 0.1, z - w * 0.1), V(xx, y + h * 0.45, z - w * 0.25)], 0.005, 0.003); }
  }
  // gumijasto tesnilo okoli vetrobranskega (x0 vznožje, x1 vrh) ali zadnjega stekla
  function tesniloStekla(O, x0, x1, cona, del, k) {
    k = k || 0.96; const zr = x => O.rez(x).wt * k;
    O.nastavi({ mat: 'mat', cona: cona, del: del, col: [0.2, 0.2, 0.21] });
    O.trak(O.crta(z => O.vrh(x0, z, 0.006), -zr(x0), zr(x0), 8), 0.018); O.trak(O.crta(z => O.vrh(x1, z, 0.006), -zr(x1), zr(x1), 8), 0.018);
    for (const sd of [-1, 1]) O.trak(O.crta(x => O.vrh(x, sd * zr(x), 0.006), Math.min(x0, x1), Math.max(x0, x1), 5), 0.018);
  }
  // brisalca na vznožju vetrobranskega stekla: os, ročica in metlica ležijo na steklu; osi pri z (zs), metlica dolga l proti +z
  function brisalca(O, x, zs, l) {
    if (O.st < 2) return;
    for (const z0 of zs) {
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: [0.2, 0.2, 0.22] });
      const p = O.vrh(x + 0.03, z0, 0); O.valj([p.x, p.y - 0.01, p.z], [p.x, p.y + 0.016, p.z], 0.014, 0.011, 8);
      O.trak(O.crta(t => O.vrh(x + 0.03 - 0.05 * t, z0 + l * 0.55 * t, 0.016), 0, 1, 3), 0.014, 0.008);               // ročica
      O.nastavi({ col: [0.17, 0.17, 0.18] }); O.trak(O.crta(t => O.vrh(x - 0.02 - 0.03 * t, z0 + l * (0.05 + 0.95 * t), 0.008), 0, 1, 5), 0.012, 0.012);   // metlica
    }
  }
  // varnostna kletka: cevi [[a, b], …]; pritrdilne plošče na tleh
  function kletka(O, cevi, col, r) {
    if (O.st < 2) return;
    O.nastavi({ mat: 'lak', cona: 'streha', del: null, col: col }); for (const [a, b] of cevi) O.valj(a, b, r || 0.02, r || 0.02, 8);
    if (O.st >= 3) { O.nastavi({ mat: 'kovina', col: [0.6, 0.6, 0.62] }); for (const [a] of cevi) if (a[1] < 0.4) O.kv(a[0], a[1] - 0.01, a[2], 0.1, 0.008, 0.1); }
  }
  // štiritočkovni pasovi na sedežu (x, y, z kot pri sedez), h višina naslona, nag naklon; zaponka v sredini
  function pasovi(O, x, y, z, h, nag, col) {
    if (O.st < 2) return; const V = O.V, tx = x - 0.2 - Math.sin(-nag) * h + 0.06, ty = y + 0.04 + h;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: col });
    for (const s of [-1, 1]) {
      O.trak([V(tx, ty, z + s * 0.08), V(tx + 0.06, ty - h * 0.45, z + s * 0.07), V(x + 0.02, y + 0.14, z + s * 0.035)], 0.045, 0.006);   // ramenska
      O.trak([V(x - 0.1, y + 0.08, z + s * 0.22), V(x + 0.0, y + 0.12, z + s * 0.12), V(x + 0.03, y + 0.14, z + s * 0.035)], 0.045, 0.006);   // trebušna
    }
    O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.valj([x + 0.035, y + 0.14, z], [x + 0.05, y + 0.145, z], 0.035, 0.035, 12);   // zaponka
    for (const s of [-1, 1]) O.kv(tx + 0.04, ty - h * 0.3, z + s * 0.07, 0.01, 0.03, 0.05, [0, 0, nag]);                                       // nastavka
  }
  // plošča s stikali: osnova, vrsta preklopnikov s kapicami, opozorilne lučke; (x, y, z) središče, n stikal, nag naklon plošče
  function stikala(O, x, y, z, n, nag, o) {
    if (O.st < 2) return; o = o || {}; const sp = 0.035, w = n * sp + 0.03;
    O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: o.plosca || [0.5, 0.51, 0.54] }); O.kv(x, y, z, 0.012, 0.09, w, [0, 0, nag]);
    for (let k = 0; k < n; k++) { const zz = z + (k - (n - 1) / 2) * sp;
      O.nastavi({ mat: 'kovina', col: [0.82, 0.83, 0.86] }); O.valj([x - 0.006, y - 0.01, zz], [x - 0.04, y + 0.0, zz], 0.004, 0.004, 5);
      O.nastavi({ mat: 'mat', col: (o.kape || [[0.85, 0.2, 0.12], [0.95, 0.8, 0.15], [0.3, 0.5, 0.85]])[k % 3] }); O.kv(x - 0.01, y - 0.03, zz, 0.01, 0.014, 0.022);
      if (O.st >= 3) { O.nastavi({ mat: 'luc', col: [0.4, 0.85, 0.35] }); O.krogla(x - 0.008, y + 0.032, zz, 0.005); } }
  }

  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['sakal'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const SIV = [0.16, 0.16, 0.17], GUMA = [0.13, 0.13, 0.14], ALU = [0.66, 0.67, 0.7], BRON = [0.62, 0.48, 0.26], MODRA = [0.2, 0.42, 0.85], RUMENA = [0.95, 0.78, 0.15], TEMNA = [0.22, 0.22, 0.24];
    // kolesa (osi 1.26 / −1.32, polmer 0.34, široka zadaj): prezračevani diski z bronastim zvonom, modre čeljusti, rumene vzmeti
    const kol = [[1.26, 0.34, -0.855, 0.34, 0.27], [1.26, 0.34, 0.855, 0.34, 0.27], [-1.32, 0.34, -0.845, 0.34, 0.29], [-1.32, 0.34, 0.845, 0.34, 0.29]];
    diski(O, kol, { rF: 0.68, rR: 0.6, utori: 8, zvon: BRON });
    kolesa(O, kol, { celjust: MODRA, matic: 5, vzmet: RUMENA });
    // reže: vrata, dolgi pokrov motorja, pokrov prtljažnika, odbijača; tesnila ob pasu in okoli stekel
    siviVrat(O, 0.86, -0.86, 0.4, 0.88);
    sivPokrova(O, 0.94, 2.04, O.rez(0.94).wt * 0.97, O.rez(2.04).wt * 0.88, 'spredaj', 'pokrov-motorja');
    O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'pokrov-prtljaznika', col: SIV });
    for (const sd of [-1, 1]) O.trak(O.crta(x => O.vrh(x, sd * O.rez(x).wt * 0.95), -2.18, -1.86, 3), 0.012);
    O.trak(O.crta(z => O.vrh(-1.86, z), -0.68, 0.68, 6), 0.012);
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      if (st >= 2) { O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: GUMA }); O.trak(O.crta(x => O.bok(x, O.rez(x).ybelt + 0.012, sd, 0.006), -0.86, 0.86, 6), 0.02); }
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: SIV }); O.trak(O.crta(y => O.bok(1.8, y, sd), 0.28, 0.6, 3), 0.01);
      O.nastavi({ cona: 'zadaj', del: 'odbijac-zadaj' }); O.trak(O.crta(y => O.bok(-1.9, y, sd), 0.3, 0.64, 3), 0.01); }
    tesniloStekla(O, 0.9, 0.12, 'spredaj', null); tesniloStekla(O, -1.84, -0.98, 'zadaj', null, 0.94);
    brisalca(O, 0.88, [-0.62, -0.04], 0.5);
    // pokrov motorja: lamele čez temno odprtino v sredini (vroč zrak iz prostora za motor), štirje zatiči
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'pokrov-motorja', col: TEMNA });
      for (let k = 0; k < 9; k++) { const p = O.vrh(1.16 + k * 0.048, 0, 0.007); O.kv(p.x, p.y, p.z, 0.016, 0.008, 0.56, [0, 0, 0.35]); }
      O.nastavi({ mat: 'kovina', col: ALU }); for (const x of [1.0, 1.96]) for (const sd of [-1, 1]) { const p = O.vrh(x, sd * 0.5, 0.0); O.valj([p.x, p.y - 0.01, p.z], [p.x, p.y + 0.02, p.z], 0.012, 0.01, 8); O.obroc([p.x - 0.02, p.y + 0.006, p.z], [0, 1, 0], 0.022, 0.004, 10); } }
    // žarometa: ozka, z odsevnikom, pasom LED in dnevno črto; pri hudem trku spredaj eden počen
    const pocena = O.cona('spredaj') > 0.5, pocL = pocena && O.cona('levo') >= O.cona('desno');
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno', poc = pocena && (sd < 0) === pocL;
      ozkaLuc(O, 2.25, 0.5, sd * 0.6, 0.32, 0.058, { d: 1, cona: 'spredaj', del: 'luc-spredaj-' + S, poc, pas: true });
      ogledalce(O, 0.62, 0.93, sd * 0.99, 0.13, 0.065); }
    // maska: mreža za lamelami (satje), okvirja vogalnih odprtin, vlečna trakova
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.3, 0.3, 0.32] });
      for (let k = -10; k <= 10; k++) O.kv(2.236, 0.32, k * 0.058, 0.006, 0.18, 0.006);
      for (let k = 0; k < 3; k++) O.kv(2.236, 0.25 + k * 0.07, 0, 0.006, 0.006, 1.2);
      O.nastavi({ mat: 'kovina', col: [0.5, 0.51, 0.54] }); for (const sd of [-1, 1]) { O.trak([V(2.24, 0.24, sd * 0.66), V(2.24, 0.36, sd * 0.66), V(2.235, 0.36, sd * 0.82), V(2.22, 0.24, sd * 0.84), V(2.24, 0.24, sd * 0.66)], 0.008, 0.008); } }
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: [0.95, 0.45, 0.1] }); O.obroc([2.25, 0.2, 0.5], [0, 0, 1], 0.04, 0.009, 10);
    O.nastavi({ cona: 'zadaj', del: 'odbijac-zadaj' }); O.obroc([-2.27, 0.26, 0.62], [0, 0, 1], 0.04, 0.009, 10);
    // zadnji luči: rdeča leča, svetila LED, oranžni pas smernika; dežna luč
    const pocZ = O.cona('zadaj') > 0.5, pocZL = pocZ && O.cona('levo') >= O.cona('desno');
    for (const sd of [-1, 1]) { const S = sd < 0 ? 'levo' : 'desno';
      ozkaLuc(O, -2.275, 0.78, sd * 0.6, 0.32, 0.058, { d: -1, cona: 'zadaj', del: 'luc-zadaj-' + S, poc: pocZ && (sd < 0) === pocZL, lec: [0.88, 0.25, 0.22], svetilo: [0.95, 0.16, 0.1], pas: [1, 0.6, 0.15], n: 6 }); }
    O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'odbijac-zadaj', col: [0.95, 0.16, 0.1] }); O.kv(-2.272, 0.42, -0.62, 0.008, 0.05, 0.07);
    // veliko krilo: zavihek na zadnjem robu, vijaki nosilcev, rob končnih plošč
    O.nastavi({ mat: 'lak', cona: 'zadaj', del: 'spojler', col: TEMNA }); O.kv(-2.344, 1.225, 0, 0.006, 0.03, 1.78);
    if (st >= 2) { O.nastavi({ mat: 'kovina', col: ALU });
      for (const sd of [-1, 1]) { for (const x of [-2.08, -2.18]) O.valj([x, 1.176, sd * 0.42], [x, 1.196, sd * 0.42], 0.009, 0.009, 6);
        O.trak([V(-1.94, 1.29, sd * 0.918), V(-2.39, 1.29, sd * 0.918)], 0.01, 0.006); } }
    // izpuh: debela cev na desni strani difuzorja, dušilec počez pod zadnjim delom
    izpuh(O, -2.3, 0.3, 0.38, 0.06, { col: [0.62, 0.56, 0.68], dus: [-1.8, 0.1, 0.3, 0.1, -0.6] });
    // motor: vzdolžni vrstni šestvaljnik s turbinskim polnilnikom; pokrov ventilov, šest sesalnih cevi, zbiralnik, hladilnik polnilnega zraka
    if (st >= 2) { const xm = 1.35, ym = 0.72, kor = 0.11;
      O.nastavi({ mat: 'lak', cona: 'spredaj', del: 'motor', col: [0.8, 0.2, 0.14] }); O.kv(xm, ym, 0.05, kor * 6, 0.05, 0.2);
      O.nastavi({ mat: 'kovina', col: ALU });
      for (let k = 0; k < 6; k++) { const x = xm - kor * 2.5 + k * kor; O.valj([x, ym, -0.07], [x, ym + 0.04, -0.22], 0.024, 0.024, 8); O.valj([x, ym + 0.025, 0.05], [x, ym + 0.04, 0.05], 0.018, 0.018, 6); }
      O.valj([xm - kor * 3.2, ym + 0.05, -0.25], [xm + kor * 3.2, ym + 0.05, -0.25], 0.05, 0.05, 10);
      O.nastavi({ mat: 'kovina', col: [0.6, 0.6, 0.62] }); O.valj([xm - 0.1, ym - 0.08, 0.3], [xm - 0.1, ym - 0.08, 0.4], 0.075, 0.075, 12); O.valj([xm - 0.1, ym - 0.08, 0.4], [xm - 0.1, ym - 0.08, 0.46], 0.05, 0.04, 10);
      O.nastavi({ col: ALU }); O.valj([xm - 0.1, ym - 0.02, 0.35], [xm + 0.5, ym - 0.06, 0.4], 0.032, 0.032, 8); O.valj([xm + 0.5, ym - 0.06, -0.4], [xm + 0.5, ym - 0.06, 0.4], 0.032, 0.032, 8); O.valj([xm + 0.5, ym - 0.06, -0.4], [xm + kor * 3.2, ym + 0.05, -0.25], 0.032, 0.032, 8);
      O.nastavi({ mat: 'mat', col: [0.26, 0.27, 0.3] }); O.kv(xm - 0.36, ym - 0.02, -0.5, 0.17, 0.17, 0.24);
      O.nastavi({ mat: 'kovina', col: [0.8, 0.6, 0.2] }); for (const z of [-0.55, -0.45]) O.valj([xm - 0.36, ym + 0.07, z], [xm - 0.36, ym + 0.09, z], 0.012, 0.012, 6);
      O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(xm + 0.32, ym, 0.52, 0.14, 0.14, 0.12);
      O.nastavi({ col: [0.95, 0.8, 0.1] }); O.valj([xm + 0.2, ym, 0.12], [xm + 0.22, ym + 0.1, 0.14], 0.006, 0.006, 5); O.obroc([xm + 0.22, ym + 0.11, 0.14], [1, 0, 0], 0.012, 0.004, 8);
      for (const sd of [-1, 1]) { O.nastavi({ mat: 'kovina', col: [0.55, 0.56, 0.6] }); O.valj([1.26, 0.74, sd * 0.62], [1.26, 0.78, sd * 0.62], 0.07, 0.06, 10); }
      O.nastavi({ mat: 'lak', col: MODRA }); O.valj([1.26, 0.8, -0.62], [1.26, 0.8, 0.62], 0.018, 0.018, 8); }
    zaOdbijacem(O, 2.12, -2.12, 0.36, 1.5, [0.0, 0.2, 1.1]);
    // kabina: školjkasta sedeža s štiritočkovnimi pasovi, kletka, volan, merilnika, ročica, hidravlična ročna zavora (drift), stikala, gasilnik
    if (st >= 2) {
      for (const sd of [-1, 1]) { sedez(O, -0.48, 0.42, sd * 0.38, { col: [0.27, 0.27, 0.3], col2: [0.36, 0.36, 0.4], skoljka: true, w: 0.48, h: 0.72 }); pasovi(O, -0.48, 0.42, sd * 0.38, 0.72, -0.2, MODRA); }
      volan(O, 0.24, 0.82, -0.38, 0.165, { kraki: 3, sred: [0.3, 0.3, 0.33] });
      armatura(O, { x: 0.52, y: 0.78, z: -0.38, n: 2, r: 0.05, konz: [0.16, 0.42, 0.66], roc: [0.08, 0.5, 0.16], glava: [0.8, 0.8, 0.78], ogl: [0.12, 1.14] });
      stikala(O, 0.52, 0.62, 0.06, 6, 0.3);
      O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: ALU }); O.valj([-0.1, 0.46, -0.12], [0.0, 0.9, -0.13], 0.011, 0.011, 6); O.valj([-0.12, 0.46, -0.11], [-0.12, 0.5, -0.11], 0.03, 0.03, 10);
      O.nastavi({ mat: 'mat', col: MODRA }); O.valj([-0.01, 0.84, -0.13], [0.01, 0.94, -0.13], 0.018, 0.018, 8);
      O.nastavi({ mat: 'lak', col: [0.82, 0.16, 0.12] }); O.valj([0.2, 0.34, 0.38], [-0.1, 0.34, 0.38], 0.055, 0.055, 12);
      const ZK = [0.88, 0.88, 0.86];
      kletka(O, [
        [[-0.9, 0.32, -0.7], [-0.9, 1.12, -0.54]], [[-0.9, 0.32, 0.7], [-0.9, 1.12, 0.54]], [[-0.9, 1.12, -0.54], [-0.9, 1.12, 0.54]], [[-0.9, 0.34, -0.68], [-0.9, 1.1, 0.52]],
        [[0.56, 0.34, -0.72], [0.14, 1.14, -0.56]], [[0.56, 0.34, 0.72], [0.14, 1.14, 0.56]], [[0.14, 1.14, -0.56], [-0.9, 1.12, -0.54]], [[0.14, 1.14, 0.56], [-0.9, 1.12, 0.54]],
        [[0.48, 0.42, -0.74], [-0.9, 0.76, -0.72]], [[0.48, 0.76, -0.74], [-0.9, 0.4, -0.72]], [[0.48, 0.42, 0.74], [-0.9, 0.76, 0.72]], [[0.48, 0.76, 0.74], [-0.9, 0.4, 0.72]],
        [[-0.9, 1.12, -0.54], [-1.66, 0.5, -0.6]], [[-0.9, 1.12, 0.54], [-1.66, 0.5, 0.6]], [[0.4, 0.68, -0.72], [0.4, 0.68, 0.72]]], ZK, 0.02);
    }
    return O.konec();
  };
})();
