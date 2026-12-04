// Garaža, podrobni model: KUNA S (vroča kombilimuzina s pogonom spredaj). Samo za garažo (garaza.html); dirka ga ne naloži.
// Pogodba (#1162): GarazaDetajl['kuna'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: rumene čeljusti, pet matic, zatiča pokrova, dvojni okrogli zadnji luči s kromanima obročema, velika sredinska cev, školjkasta sedeža.
(function () {
  'use strict';
  // ---- orodje (enako v vseh datotekah js/garaza-detajl/*.js skupine mali; vsaka datoteka je samostojna) ----
  // Zbira geometrijo po ključu (material, cona, del) in jo na koncu združi: en klic risanja na ključ. Barve so v ogliščih.
  function orodje(THREE, ctx) {
    const sk = ctx.skoda || null, hi = ctx.kakovost !== 'nizka';
    let izb = 0; try { const q = /[?&]detajl=([1234])/.exec(location.search); if (q) izb = +q[1]; } catch (_) {}   // ogled stopenj: garaza.html?detajl=1|2|3|4
    const st = hi ? (ctx.stopnja || izb || 4) : 2;                       // stopnja: 1 osnovna, 2 srednja (nizka), 3 polna, 4 visoka (privzeta)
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
        mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.05, side: THREE.DoubleSide }),
        kovina: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide }),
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
    // vrtenina: profil [[polmer, višina], …] okrog osi os skozi c (po želji samo lok f0 … f0 + fl)
    function vrt(prof, c, os, n, f0, fl) {
      const q = Q.clone().setFromUnitVectors(UP, V(os[0], os[1], os[2]).normalize());
      daj(new THREE.LatheGeometry(prof.map(t => new THREE.Vector2(t[0], t[1])), n || 24, f0 || 0, fl == null ? Math.PI * 2 : fl), M4.clone().compose(c.isVector3 ? c : V(c[0], c[1], c[2]), q, V(1, 1, 1)));
    }
    // cev po gladki krivulji skozi točke (cevi, kabli, pasovi, stabilizator, izpuh)
    function cev(tocke, r, n) { daj(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tocke.map(t => t.isVector3 ? t : V(t[0], t[1], t[2]))), n || tocke.length * 6, r, hi ? 6 : 4, false)); }
    return { st, hi, sk, cona, lost, brezKolesa, rez, bok, vrh, nastavi, kv, valj, obroc, vrt, cev, krogla, trak, crta, konec, V };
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

  // ---- visoka kakovost (stopnja 4, privzeta v garaži): okno skozi platišče (disk z luknjami ali utori, zvon, čeljust), profil platišča,
  // obloge blatnikov, pogonske gredi z manšetami, stabilizatorja, zavorne cevi; odsevniki s fresnelovimi lečami; mrežica; tesnila stekel
  // in kapni žleb; tritočkovni pasovi z zaponkami, sredinska konzola s stikali, gumbi in zračniki, notranje obloge vrat; motorni prostor
  // (požarna stena, servo z glavnim valjem, posode, varovalke, cevi hladilnika, kabelski snop); izpuh pod podom s katalizatorjem in obešali
  function visoka(O, p) {
    if (O.st < 4) return;
    const V = O.V, PI = Math.PI, TEM = [0.19, 0.19, 0.2], SIV = [0.27, 0.27, 0.29], JEK = [0.6, 0.61, 0.63], GUMA = [0.15, 0.15, 0.16];
    const pog = p.pog || 'spredaj';
    p.kol.forEach((w, i) => {
      const [x, y, z, r, wd] = w, sd = z < 0 ? -1 : 1, spredaj = i < 2, brez = !!O.brezKolesa[i], S = sd < 0 ? 'levo' : 'desno';
      const C = { cona: S, del: 'kolo-' + i }, os = [0, 0, sd], rr = r * (p.rimK || 0.64), zd = z + sd * (wd / 2 - (p.dish || 0.024)), zo = z + sd * wd / 2;
      const boben = p.boben && !spredaj, R = r * (boben ? 0.5 : 0.55), Ri = r * 0.3, a0 = spredaj ? 2.2 : 0.95;
      if (!brez) {
        // okno skozi platišče: globina do korita, disk, zvon; spredaj in zadaj svoj disk
        O.nastavi(Object.assign({ mat: 'mat', col: TEM }, C)); O.vrt([[R, 0], [rr * 0.93, 0]], [x, y, zd + sd * 0.0015], os, 30);
        O.nastavi({ mat: 'kovina', col: boben ? [0.48, 0.48, 0.5] : [0.62, 0.62, 0.64] }); O.vrt([[Ri, 0], [R, 0]], [x, y, zd + sd * 0.002], os, 30);
        O.nastavi({ col: [0.72, 0.72, 0.74] }); O.vrt([[r * 0.12, 0.005], [Ri * 0.9, 0.005], [Ri, 0.001]], [x, y, zd + sd * 0.002], os, 20);
        const tip = boben ? 'boben' : spredaj ? (p.disk || 'vrtan') : (p.diskZ || 'gladek');
        O.nastavi({ mat: 'mat', col: TEM });
        if (tip === 'vrtan') for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI, q = R * (0.66 + 0.11 * (k % 3)), hx = x + Math.cos(a) * q, hy = y + Math.sin(a) * q; O.valj([hx, hy, zd + sd * 0.002], [hx, hy, zd + sd * 0.0032], 0.0055, 0.0055, 6); }
        if (tip === 'utor') for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI, q = (R + Ri) / 2; O.kv(x + Math.cos(a) * q, y + Math.sin(a) * q, zd + sd * 0.0026, (R - Ri) * 0.85, 0.005, 0.0012, [0, 0, a + 0.55]); }
        if (tip === 'boben') for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI, q = R * 0.96; O.kv(x + Math.cos(a) * q, y + Math.sin(a) * q, zd + sd * 0.0026, 0.01, r * 0.08, 0.002, [0, 0, a]); }
        O.obroc([x, y, zd + sd * 0.0025], os, R, 0.0022, 30);                                                           // rob diska (reže med vencema)
        if (!boben) {   // čeljust v oknu: telo z zaobljenima koncema, napis ne (brez znamk)
          const rd = r * (spredaj ? 0.56 : 0.5), cx = x + Math.cos(a0) * rd, cy = y + Math.sin(a0) * rd, L = r * (spredaj ? 0.34 : 0.26);
          O.nastavi({ mat: 'lak', col: p.celjust }); O.kv(cx, cy, zd + sd * 0.006, L, r * 0.15, 0.007, [0, 0, a0 - PI / 2]);
          for (const s of [-1, 1]) { const b = a0 + s * L / 2 / rd; O.valj([x + Math.cos(b) * rd, y + Math.sin(b) * rd, zd + sd * 0.0025], [x + Math.cos(b) * rd, y + Math.sin(b) * rd, zd + sd * 0.0095], r * 0.075, r * 0.075, 10); }
        }
        // profil platišča: zaobljena prirobnica in stopnica korita
        O.nastavi({ mat: 'kovina', col: p.rim }); O.obroc([x, y, zo + sd * 0.006], os, rr * 1.04, 0.0065, 36); O.obroc([x, y, zd + sd * 0.004], os, rr * 0.93, 0.0045, 36);
      }
      // obloga blatnika, zavorna cev, pogonska gred z manšetami (ostanejo na avtu tudi brez kolesa)
      O.nastavi({ mat: 'mat', cona: S, del: null, col: TEM }); O.vrt([[r * 1.14, -wd / 2 - 0.08], [r * 1.14, wd / 2 - 0.02]], [x, y, z], os, 16, 0, PI);
      O.nastavi({ col: GUMA }); O.cev([[x + Math.cos(a0) * r * 0.4, y + Math.sin(a0) * r * 0.4, z - sd * (wd / 2 - 0.05)], [x - 0.02, y + r * 0.8, z - sd * (wd / 2 + 0.05)], [x - 0.06, y + r * 1.15, z - sd * (wd / 2 + 0.16)]], 0.006);
      if (pog === 'vsi' || (pog === 'spredaj') === spredaj) {
        const zi = z - sd * (wd / 2 + 0.02), zs = sd * 0.16;
        O.nastavi({ mat: 'kovina', col: JEK }); O.valj([x, y, zi], [x, y - 0.01, zs], 0.016, 0.016, 8);
        O.nastavi({ mat: 'mat', col: GUMA }); for (const [za, zb] of [[zi, zi - sd * 0.08], [zs + sd * 0.08, zs]]) O.valj([x, y, za], [x, y - 0.005, zb], 0.045, 0.024, 10);
      }
    });
    // stabilizatorja pred prednjo in za zadnjo premo
    for (const [j, dx, c] of [[0, -0.13, 'spredaj'], [2, 0.14, 'zadaj']]) {
      const [x, y, z] = p.kol[j], a = Math.abs(z) - 0.2;
      O.nastavi({ mat: 'lak', cona: c, del: null, col: SIV }); O.cev([[x - 0.02, y - 0.02, -a], [x + dx, y - 0.1, -a + 0.12], [x + dx, y - 0.1, a - 0.12], [x - 0.02, y - 0.02, a]], 0.011);
    }
    // luči: odsevnik (plitva skleda), žarnica, fresnelovi obroči leče in kupola stekla
    (p.luci || []).forEach(([x, y, z, r, s, col]) => {
      const c = s > 0 ? 'spredaj' : 'zadaj', del = 'luc-' + c + '-' + (z < 0 ? 'levo' : 'desno'), os = [s, 0, 0];
      O.nastavi({ mat: 'kovina', cona: c, del, col: [0.86, 0.87, 0.9] }); O.vrt([[r * 0.18, 0.002], [r * 0.55, 0.004], [r * 0.85, 0.008], [r, 0.012], [r * 1.06, 0.012]], [x, y, z], os, 24);
      O.nastavi({ mat: 'luc', col: col || [1, 0.97, 0.85] }); O.krogla(x + s * 0.008, y, z, r * 0.16);
      O.nastavi({ mat: 'steklo', col: [0.92, 0.94, 0.96] }); for (const q of [0.38, 0.62, 0.86]) O.obroc([x + s * 0.013, y, z], os, r * q, 0.0022, 24);
      O.vrt([[0, 0.02], [r * 0.5, 0.018], [r * 0.9, 0.014], [r, 0.012]], [x, y, z], os, 24);
    });
    // mrežica v odprtini: satje ali letve, za njo temno ozadje
    if (p.res) {
      const g = p.res, h = g.y1 - g.y0, nag = g.nag || 0;
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: g.del || null, col: TEM }); O.kv(g.x - 0.012, (g.y0 + g.y1) / 2, 0, 0.004, h, g.z * 2);
      O.nastavi({ col: g.col || SIV });
      if (g.tip === 'letve') for (let k = 0; k * 0.024 < h - 0.01; k++) { const yy = g.y0 + 0.012 + k * 0.024; O.kv(g.x + (yy - g.y0) * nag, yy, 0, 0.012, 0.006, g.z * 2, [0, 0, -0.5]); }
      else { const q = 0.017, dz = q * 1.75, dy = q * 1.52; for (let ry = 0; g.y0 + q + ry * dy <= g.y1 - q * 0.6; ry++) for (let zz = -g.z + q + (ry % 2) * dz / 2; zz <= g.z - q * 0.8; zz += dz) { const yy = g.y0 + q + ry * dy, xx = g.x + (yy - g.y0) * nag; O.valj([xx - 0.006, yy, zz], [xx + 0.006, yy, zz], q, q, 6, true); } }
    }
    // tesnila vetrobrana in zadnjega stekla, kapni žleb nad vrati
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: GUMA });
    for (const [xb, xt] of [p.ws, p.zs].filter(Boolean)) {
      const rb = O.rez(xb), rt = O.rez(xt), wb = rb.wt * 0.86, wt = rt.wt * 0.84;
      O.trak(O.crta(zz => O.vrh(xb, zz, 0.006), -wb, wb, 10), 0.018); O.trak(O.crta(zz => O.vrh(xt, zz, 0.006), -wt, wt, 10), 0.018);
      for (const sd of [-1, 1]) O.trak(O.crta(t => O.bok(xb + (xt - xb) * t, rb.ybelt + (rt.yt - rb.ybelt) * t, sd, 0.008), 0, 1, 6), 0.016);
    }
    if (p.ws && p.zs) for (const sd of [-1, 1]) { O.nastavi({ col: p.zleb || GUMA }); O.trak(O.crta(x => O.bok(x, O.rez(x).yt - 0.012, sd, 0.01), p.zs[1] + 0.05, p.ws[1] - 0.03, 12), 0.012); }
    // tritočkovni pasovi: od stebrička čez prsi do zaponke, medenični del, zaponka na sredinski strani
    (p.sed || []).forEach(([x, y, z]) => {
      const sd = z < 0 ? -1 : 1, zv = z + sd * 0.21, zn = z - sd * 0.2;
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: p.pas || [0.3, 0.32, 0.36] });
      O.cev([[x - 0.34, y + 0.78, zv], [x - 0.18, y + 0.58, z + sd * 0.12], [x - 0.08, y + 0.3, z - sd * 0.06], [x - 0.06, y + 0.12, zn]], 0.01);
      O.cev([[x - 0.2, y + 0.1, zv], [x - 0.1, y + 0.15, z], [x - 0.06, y + 0.12, zn]], 0.01);
      O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.kv(x - 0.06, y + 0.11, zn, 0.05, 0.03, 0.018); O.kv(x - 0.34, y + 0.78, zv, 0.03, 0.05, 0.012);
      O.nastavi({ mat: 'mat', col: SIV }); O.valj([x - 0.08, y + 0.08, zn - sd * 0.01], [x - 0.12, y - 0.02, zn - sd * 0.02], 0.014, 0.014, 6);
    });
    // sredinska konzola: plošča, dva zračnika z letvicami, stikala, gumbi, rdeče stikalo za smernike
    if (p.stik) {
      const [x, y] = p.stik;
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: SIV }); O.kv(x, y - 0.08, 0, 0.03, 0.26, 0.2, [0, 0, -0.35]);
      const na = (dy, dz, lx, ly, lz) => O.kv(x + 0.016 + (0.08 - dy) * 0.35, y - 0.08 + dy, dz, lx, ly, lz, [0, 0, -0.35]);
      O.nastavi({ col: TEM }); for (const dz of [-0.055, 0.055]) { na(0.08, dz, 0.006, 0.055, 0.075); }
      O.nastavi({ col: [0.5, 0.51, 0.54] }); for (const dz of [-0.055, 0.055]) for (const dy of [0.065, 0.08, 0.095]) na(dy, dz, 0.01, 0.004, 0.07);
      for (let k = 0; k < 5; k++) na(0.025, -0.08 + k * 0.04, 0.012, 0.018, 0.026);
      O.nastavi({ mat: 'kovina', col: [0.7, 0.71, 0.74] }); for (const dz of [-0.06, 0, 0.06]) { const dy = -0.04; O.valj([x + 0.016 + (0.08 - dy) * 0.35, y - 0.08 + dy, dz], [x + 0.035 + (0.08 - dy) * 0.35, y - 0.08 + dy, dz], 0.017, 0.015, 12); }
      O.nastavi({ mat: 'luc', col: [0.9, 0.2, 0.15] }); na(0.12, 0, 0.012, 0.016, 0.028);
    }
    // notranje obloge vrat: naslon za roko, kljuka, stikalo stekla, mrežica zvočnika
    if (p.vr) for (const sd of [-1, 1]) {
      const [xf, xr, y] = p.vr, S = sd < 0 ? 'levo' : 'desno', xm = (xf + xr) / 2, zi = sd * (O.rez(xm).w - 0.06);
      O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: SIV }); O.kv(xm, y, zi - sd * 0.03, (xf - xr) * 0.55, 0.03, 0.06); O.kv(xm, y + 0.12, zi, (xf - xr) * 0.8, 0.012, 0.012);
      O.nastavi({ col: [0.48, 0.49, 0.52] }); O.kv(xm + 0.1, y + 0.018, zi - sd * 0.04, 0.05, 0.006, 0.025);
      O.nastavi({ mat: 'kovina', col: [0.76, 0.77, 0.8] }); O.kv(xf - 0.12, y + 0.08, zi - sd * 0.008, 0.07, 0.016, 0.012);
      O.nastavi({ mat: 'mat', col: TEM }); O.obroc([xf - 0.1, y - 0.16, zi - sd * 0.004], [0, 0, 1], 0.055, 0.006, 18);
    }
    // motorni prostor: požarna stena, servo in glavni valj, posode, varovalke, cevi hladilnika, kabelski snop
    if (p.mp) {
      const m = p.mp, ld = -1;   // volan levo (−z)
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: null, col: [0.42, 0.42, 0.44] }); O.kv(m.x0, m.y - 0.04, 0, 0.02, 0.2, m.w * 2);
      O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.53] }); O.valj([m.x0 + 0.01, m.y, ld * m.w * 0.62], [m.x0 + 0.09, m.y, ld * m.w * 0.62], 0.095, 0.095, 18);
      O.valj([m.x0 + 0.09, m.y, ld * m.w * 0.62], [m.x0 + 0.2, m.y, ld * m.w * 0.62], 0.022, 0.02, 10);
      O.nastavi({ mat: 'mat', col: [0.86, 0.84, 0.66] }); O.kv(m.x0 + 0.15, m.y + 0.04, ld * m.w * 0.62, 0.06, 0.04, 0.05);
      O.nastavi({ col: [0.82, 0.83, 0.85] }); O.kv(m.x1 - 0.08, m.y, ld * m.w * 0.8, 0.12, 0.1, 0.1);   // posoda pralnika
      O.nastavi({ col: SIV }); O.kv(m.x0 + 0.14, m.y + 0.02, -ld * m.w * 0.72, 0.16, 0.06, 0.1);
      O.nastavi({ col: GUMA }); O.cev([[m.x1 - 0.02, m.y + 0.02, m.w * 0.35], [m.x1 - 0.12, m.y + 0.06, m.w * 0.3], [m.xm + 0.1, m.y + 0.03, m.w * 0.15]], 0.017);
      O.cev([[m.x1 - 0.02, m.y - 0.15, -m.w * 0.35], [m.x1 - 0.15, m.y - 0.13, -m.w * 0.25], [m.xm + 0.08, m.y - 0.08, -m.w * 0.1]], 0.017);
      O.nastavi({ col: [0.36, 0.36, 0.38] }); O.cev([[m.x0 + 0.03, m.y + 0.07, -m.w * 0.85], [m.x0 + 0.04, m.y + 0.08, 0], [m.x0 + 0.05, m.y + 0.07, m.w * 0.6], [m.x0 + 0.1, m.y + 0.04, -ld * m.w * 0.72]], 0.009);
    }
    // izpuh pod podom: cev, katalizator, srednji lonec, gumijasta obešala
    (p.izp || []).forEach(([x, y, z]) => {
      const t = [[x + 0.12, y, z], [x + 0.5, y - 0.03, z * 0.7], [x + 1.1, y - 0.06, z * 0.25], [x + 2.0, y - 0.07, 0], [x + 2.5, y - 0.04, 0]];
      O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: JEK }); O.cev(t, 0.024, 24);
      O.valj([x + 1.75, y - 0.07, 0.02], [x + 2.1, y - 0.07, 0.01], 0.065, 0.065, 14); O.valj([x + 1.1, y - 0.06, z * 0.25], [x + 1.4, y - 0.065, z * 0.15], 0.07, 0.07, 14);
      O.nastavi({ mat: 'mat', col: GUMA }); for (const k of [1, 2]) O.valj([t[k][0], t[k][1] + 0.025, t[k][2]], [t[k][0], t[k][1] + 0.08, t[k][2]], 0.012, 0.012, 6);
    });
  }
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['kuna'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st;
    const SIV = [0.16, 0.16, 0.17], GUMA = [0.13, 0.13, 0.14], KROM = [0.82, 0.83, 0.86], ALU = [0.66, 0.67, 0.7];
    kolesa(O, [[1.04, 0.32, -0.802, 0.32, 0.239], [1.04, 0.32, 0.802, 0.32, 0.239], [-1.56, 0.32, -0.802, 0.32, 0.239], [-1.56, 0.32, 0.802, 0.32, 0.239]], { celjust: [0.95, 0.78, 0.12], matic: 5, vzmet: [0.9, 0.2, 0.15] });

    // ---- šivi panelov ----
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno';
      O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: SIV });
      for (const x of [0.64, -0.68]) O.trak(O.crta(y => O.bok(x + (x > 0 && y > 0.86 ? -(y - 0.86) * 1.45 : 0), y, sd), 0.42, x > 0 ? 1.24 : 1.27, 8), 0.012);
      O.trak([O.bok(-0.68, 0.42, sd), O.bok(0.64, 0.42, sd)], 0.012);
      if (st >= 2) {
        // tesnilo ob spodnjem robu stekel, kljuka z vdolbino, pokrov rezervoarja (desno), bočni smernik
        O.nastavi({ col: GUMA }); O.trak(O.crta(x => O.bok(x, O.rez(x).ybelt + 0.012, sd, 0.006), -1.9, 0.9, 10), 0.02);
        O.nastavi({ col: [0.2, 0.2, 0.21] }); O.kv(-0.38, 0.8, sd * 0.905, 0.15, 0.05, 0.012);
        O.nastavi({ mat: 'kovina', col: KROM }); O.kv(-0.38, 0.806, sd * 0.914, 0.12, 0.018, 0.012);
        O.nastavi({ mat: 'luc', cona: S, del: null, col: [1, 0.55, 0.08] }); O.kv(1.36, 0.66, sd * (O.rez(1.36).w + 0.004), 0.07, 0.022, 0.01);
      }
      // šiv prednjega in zadnjega odbijača na boku
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: SIV }); O.trak(O.crta(y => O.bok(1.7 + (y - 0.44) * 0.3, y, sd), 0.44, 0.6, 2), 0.01);
      O.nastavi({ cona: 'zadaj', del: 'odbijac-zadaj' }); O.trak(O.crta(y => O.bok(-2.02, y, sd), 0.46, 0.6, 2), 0.01);
    }
    if (st >= 2) { O.nastavi({ mat: 'mat', cona: 'desno', del: null, col: SIV }); O.trak([O.bok(-1.78, 0.66, 1), O.bok(-1.64, 0.66, 1), O.bok(-1.64, 0.78, 1), O.bok(-1.78, 0.78, 1), O.bok(-1.78, 0.66, 1)], 0.008); }
    // pokrov motorja: šiv ob blatnikih, pod vetrobranom in nad nosom; varnostna zatiča
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'pokrov-motorja', col: SIV });
    const zp = x => 0.75 - (x - 0.98) * 0.13;
    for (const sd of [-1, 1]) O.trak(O.crta(x => O.vrh(x, sd * zp(x)), 0.98, 1.9, 6), 0.012);
    O.trak(O.crta(z => O.vrh(0.98, z), -zp(0.98), zp(0.98), 8), 0.012); O.trak(O.crta(z => O.vrh(1.9, z), -zp(1.9), zp(1.9), 8), 0.012);
    if (st >= 2) for (const sd of [-1, 1]) { const p = O.vrh(1.74, sd * 0.57, 0.002); O.nastavi({ mat: 'kovina', col: KROM }); O.valj(p, p.clone().add(V(0, 0.012, 0)), 0.03, 0.03, 10); O.valj(p, p.clone().add(V(0, 0.03, 0)), 0.006, 0.006, 5); }
    // prtljažna vrata: šiv ob steklu in čez zadek
    O.nastavi({ mat: 'mat', cona: 'zadaj', del: 'pokrov-prtljaznika', col: SIV });
    for (const sd of [-1, 1]) O.trak(O.crta(x => O.vrh(x, sd * O.rez(x).wt * 0.97), -2.2, -1.22, 4), 0.012);
    O.trak(O.crta(z => O.vrh(-1.22, z), -0.58, 0.58, 6), 0.012);
    O.trak([V(-2.29, 0.66, -0.74), V(-2.29, 0.66, 0.74)], 0.012);

    // ---- luči ----
    const pocena = O.cona('spredaj') > 0.5, pocL = pocena && O.cona('levo') >= O.cona('desno');
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno', poc = pocena && (sd < 0) === pocL;
      // žaromet: okvir, dve projektorski leči, prozorno steklo (pri hudem trku spredaj počeno in motno)
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: 'luc-spredaj-' + S, col: KROM });
      O.trak([V(2.006, 0.515, sd * 0.4), V(2.006, 0.515, sd * 0.72), V(2.006, 0.585, sd * 0.72), V(2.006, 0.585, sd * 0.4), V(2.006, 0.515, sd * 0.4)], 0.01, 0.01);
      if (st >= 2) for (const z of [0.47, 0.63]) { O.nastavi({ mat: 'kovina', col: ALU }); O.obroc([2.008, 0.55, sd * z], [1, 0, 0], 0.024, 0.006, 12); O.nastavi({ mat: 'luc', col: poc ? [0.35, 0.35, 0.33] : [1, 0.98, 0.9] }); O.krogla(2.0, 0.55, sd * z, 0.02, 0.6, 1, 1); }
      O.nastavi({ mat: 'steklo', col: poc ? [0.6, 0.6, 0.58] : [0.92, 0.96, 1] }); O.kv(2.014, 0.55, sd * 0.56, 0.006, 0.062, 0.31);
      if (poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); O.trak([V(2.019, 0.522, sd * 0.44), V(2.019, 0.556, sd * 0.52), V(2.019, 0.54, sd * 0.6), V(2.019, 0.58, sd * 0.69)], 0.005, 0.003); O.trak([V(2.019, 0.556, sd * 0.52), V(2.019, 0.582, sd * 0.47)], 0.005, 0.003); }
      // smernik v odbijaču
      O.nastavi({ mat: 'luc', cona: 'spredaj', del: 'odbijac-spredaj', col: [1, 0.55, 0.08] }); O.kv(1.992, 0.34, sd * 0.7, 0.012, 0.03, 0.1, [0, -sd * 0.25, 0]);
      // zadnji dvojni okrogli luči: kromana obroča, leča s stopnico
      for (const z of [0.42, 0.6]) {
        O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'luc-zadaj-' + S, col: KROM }); O.obroc([-2.29, 0.8, sd * z], [1, 0, 0], 0.064, 0.008, 16);
        if (st >= 2) { O.nastavi({ mat: 'luc', col: z < 0.5 ? [0.95, 0.9, 0.85] : [0.9, 0.12, 0.1] }); O.valj([-2.288, 0.8, sd * z], [-2.3, 0.8, sd * z], 0.026, 0.02, 10); }
      }
      // odsevnik v zadnjem odbijaču
      if (st >= 2) { O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'odbijac-zadaj', col: [0.85, 0.1, 0.08] }); O.kv(-2.284, 0.4, sd * 0.66, 0.01, 0.03, 0.12); }
    }
    // tretja zavorna luč pod robom strehe
    O.nastavi({ mat: 'luc', cona: 'zadaj', del: 'pokrov-prtljaznika', col: [0.85, 0.1, 0.08] }); { const p = O.vrh(-1.3, 0, 0.006); O.kv(p.x, p.y, 0, 0.03, 0.012, 0.3, [0, 0, 0.3]); }

    // ---- brisalca, ogledali, antena ----
    const zvit = O.cona('spredaj') > 0.7 ? 0.09 : 0;
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'brisalci', col: [0.15, 0.15, 0.16] });
    for (const z0 of [-0.52, 0.02]) {
      const a = O.vrh(0.96, z0 + 0.42, 0.012), m = O.vrh(0.86, z0 + 0.24, 0.02 + zvit), b0 = O.vrh(0.88, z0, 0.014 + zvit), b1 = O.vrh(0.84, z0 + 0.48, 0.014 + zvit * 0.4);
      O.valj(a, a.clone().add(V(0, 0.02, 0)), 0.014, 0.012, 8); O.trak([a.clone().add(V(0, 0.012, 0)), m], 0.012, 0.008); O.trak([b0, b1], 0.016, 0.012);
    }
    for (const sd of [-1, 1]) {
      const S = sd < 0 ? 'levo' : 'desno', pov = O.cona(S) > 0.5;
      O.nastavi({ mat: 'kovina', cona: S, del: 'ogledalo-' + S, col: pov ? [0.5, 0.52, 0.55] : [0.74, 0.8, 0.86] }); O.kv(0.554, 0.95, sd * 0.925, 0.006, 0.07, 0.13, pov ? [0, 0, 0.25] : null);
      if (pov) { O.nastavi({ mat: 'mat', col: [0.92, 0.92, 0.9] }); O.trak([V(0.549, 0.925, sd * 0.875), V(0.549, 0.955, sd * 0.93), V(0.549, 0.98, sd * 0.96)], 0.005, 0.003); }
    }
    if (st >= 2) { const p = O.vrh(-0.95, 0, 0); O.nastavi({ mat: 'mat', cona: 'streha', del: 'antena', col: [0.18, 0.18, 0.19] }); O.valj(p, p.clone().add(V(0, 0.015, 0)), 0.022, 0.016, 8); O.valj(p, p.clone().add(V(-0.1, 0.16, 0)), 0.005, 0.003, 5); }

    // ---- izpuh: sredinska velika cev z zavihkom, dušilec in cev pod dnom ----
    const pov = O.cona('zadaj') > 0.5 ? -0.05 : 0;
    O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'izpuh', col: KROM }); O.obroc([-2.335, 0.28 + pov, 0], [1, 0, 0], 0.07, 0.009, 18);
    O.nastavi({ mat: 'mat', col: [0.2, 0.19, 0.18] }); O.valj([-2.2, 0.28 + pov * 0.5, 0], [-2.325, 0.28 + pov, 0], 0.058, 0.058, 14);
    if (st >= 2) {
      O.nastavi({ mat: 'kovina', col: ALU }); O.valj([-2.2, 0.28, 0], [-1.95, 0.24, 0], 0.045, 0.045, 10);
      O.valj([-1.95, 0.24, -0.16], [-1.95, 0.24, 0.16], 0.085, 0.085, 12); O.valj([-1.95, 0.22, -0.1], [-0.2, 0.2, -0.1], 0.028, 0.028, 8);
      if (st >= 3) { O.valj([-0.9, 0.2, -0.1], [-0.55, 0.2, -0.1], 0.06, 0.06, 10); O.valj([-0.2, 0.2, -0.1], [1.0, 0.24, -0.05], 0.028, 0.028, 8); O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.26] }); O.kv(-1.25, 0.27, 0.25, 0.5, 0.12, 0.6); }
    }

    // ---- za odbijačem: prečni nosilec in hladilnik (vidno, ko odbijač odpade) ----
    if (st >= 2) {
      O.nastavi({ mat: 'kovina', cona: 'spredaj', del: null, col: [0.5, 0.51, 0.54] }); O.kv(1.87, 0.42, 0, 0.06, 0.09, 1.3);
      for (const sd of [-1, 1]) O.kv(1.76, 0.42, sd * 0.5, 0.2, 0.07, 0.07);
      O.nastavi({ mat: 'kovina', col: ALU }); O.kv(1.79, 0.5, 0, 0.035, 0.3, 0.74);
      O.nastavi({ mat: 'mat', col: [0.3, 0.31, 0.33] }); for (let k = 0; k < (O.hi ? 9 : 4); k++) O.kv(1.81, 0.37 + k * 0.032, 0, 0.006, 0.006, 0.72);
      O.nastavi({ mat: 'mat', cona: 'zadaj', col: [0.5, 0.51, 0.54] }); O.kv(-2.18, 0.42, 0, 0.05, 0.09, 1.3);
    }

    // ---- motor pod pokrovom ----
    if (st >= 2) {
      O.nastavi({ mat: 'lak', cona: 'spredaj', del: 'motor', col: [0.78, 0.14, 0.12] }); O.kv(1.45, 0.6, 0.02, 0.2, 0.05, 0.56);          // pokrov ventilov
      O.nastavi({ mat: 'kovina', col: ALU });
      for (let k = 0; k < 4; k++) { const z = -0.19 + k * 0.14; O.valj([1.34, 0.6, z], [1.2, 0.66, z], 0.024, 0.024, 8); O.valj([1.45, 0.625, z], [1.45, 0.64, z], 0.018, 0.018, 6); }
      O.valj([1.18, 0.66, -0.3], [1.18, 0.66, 0.3], 0.05, 0.05, 10);                                                                       // sesalni zbiralnik
      O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] }); O.kv(1.3, 0.62, -0.56, 0.3, 0.14, 0.2); O.valj([1.2, 0.66, -0.3], [1.28, 0.64, -0.46], 0.035, 0.035, 8);   // zračni filter
      O.nastavi({ col: [0.26, 0.27, 0.3] }); O.kv(1.1, 0.6, 0.56, 0.24, 0.17, 0.17);                                                       // akumulator
      O.nastavi({ mat: 'kovina', col: [0.8, 0.6, 0.2] }); for (const z of [0.51, 0.61]) O.valj([1.1, 0.69, z], [1.1, 0.71, z], 0.012, 0.012, 6);
      O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(1.62, 0.62, 0.58, 0.14, 0.14, 0.12);                                          // posoda hladilne tekočine
      O.nastavi({ col: [0.95, 0.8, 0.1] }); O.valj([1.55, 0.6, -0.2], [1.57, 0.7, -0.22], 0.006, 0.006, 5); O.obroc([1.57, 0.71, -0.22], [1, 0, 0], 0.012, 0.004, 8);   // merilna palica
      O.nastavi({ mat: 'mat', col: [0.18, 0.18, 0.19] }); O.valj([1.45, 0.625, 0.26], [1.45, 0.645, 0.26], 0.03, 0.03, 8);                 // pokrov olja
      for (const sd of [-1, 1]) { O.nastavi({ mat: 'kovina', col: [0.55, 0.56, 0.6] }); O.valj([1.04, 0.7, sd * 0.6], [1.04, 0.73, sd * 0.6], 0.07, 0.06, 10); }
      if (st >= 3) { O.nastavi({ mat: 'lak', col: [0.78, 0.14, 0.12] }); O.valj([1.04, 0.745, -0.6], [1.04, 0.745, 0.6], 0.016, 0.016, 8);   // prečka med nogama
        O.nastavi({ mat: 'mat', col: [0.17, 0.17, 0.18] }); O.valj([1.6, 0.56, 0.2], [1.78, 0.6, 0.3], 0.025, 0.025, 6); O.valj([1.6, 0.4, -0.2], [1.78, 0.4, -0.3], 0.025, 0.025, 6); }
    }

    // ---- notranjost: školjkasta sedeža, volan, merilniki, prestavna ročica; pri polni stopnji kletka in pasovi ----
    if (st >= 2) {
      for (const sd of [-1, 1]) sedez(O, -0.3, 0.42, sd * 0.38, { col: [0.24, 0.24, 0.26], col2: [0.72, 0.16, 0.14], skoljka: true, w: 0.48, h: 0.62 });
      volan(O, 0.36, 0.86, -0.38, 0.165, { kraki: 3, sred: [0.75, 0.16, 0.14] });
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.2, 0.2, 0.22] }); O.kv(0.62, 0.84, -0.38, 0.16, 0.1, 0.34, [0, 0, 0.25]);   // nadstrešek merilnikov
      O.nastavi({ mat: 'luc', col: [0.92, 0.92, 0.86] }); for (const z of [-0.46, -0.3]) O.valj([0.55, 0.84, z], [0.54, 0.842, z], 0.05, 0.05, 12);
      O.nastavi({ mat: 'mat', col: [0.22, 0.22, 0.24] }); O.kv(0.1, 0.42, 0, 0.9, 0.16, 0.16);                                              // sredinska konzola
      O.nastavi({ mat: 'kovina', col: ALU }); O.valj([0.12, 0.5, 0], [0.08, 0.68, 0], 0.01, 0.01, 6); O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.84] }); O.krogla(0.08, 0.69, 0, 0.026);
      O.nastavi({ mat: 'mat', col: [0.2, 0.2, 0.22] }); O.kv(-0.22, 0.53, 0.02, 0.24, 0.03, 0.03, [0, 0, 0.3]);                              // ročna zavora
      O.nastavi({ mat: 'kovina', col: [0.74, 0.8, 0.86] }); O.kv(0.3, 1.2, 0, 0.012, 0.05, 0.2);                                             // vzvratno ogledalo
      if (st >= 3) {
        O.nastavi({ mat: 'lak', cona: 'streha', del: null, col: [0.9, 0.9, 0.88] });                                                          // varnostna kletka
        for (const sd of [-1, 1]) { O.valj([-0.72, 0.3, sd * 0.78], [-0.72, 1.24, sd * 0.56], 0.022, 0.022, 8); O.valj([-0.72, 1.24, sd * 0.56], [0.12, 1.22, sd * 0.56], 0.022, 0.022, 8); O.valj([0.12, 1.22, sd * 0.56], [0.86, 0.32, sd * 0.8], 0.022, 0.022, 8); O.valj([-0.72, 1.24, sd * 0.56], [-1.6, 0.6, sd * 0.6], 0.02, 0.02, 8); O.valj([-0.7, 0.44, sd * 0.8], [0.8, 0.5, sd * 0.82], 0.02, 0.02, 8); }
        O.valj([-0.72, 1.24, -0.56], [-0.72, 1.24, 0.56], 0.022, 0.022, 8); O.valj([-0.72, 0.36, -0.76], [-0.72, 1.24, 0.56], 0.02, 0.02, 8); O.valj([0.12, 1.22, -0.56], [0.12, 1.22, 0.56], 0.02, 0.02, 8);
        O.nastavi({ mat: 'mat', col: [0.8, 0.16, 0.14] }); for (const sd of [-1, 1]) for (const dz of [-0.09, 0.09]) O.kv(-0.47, 0.82, sd * 0.38 + dz, 0.012, 0.5, 0.045, [0, 0, -0.2]);   // pasovi
        O.nastavi({ mat: 'kovina', col: ALU }); for (const [z, h] of [[-0.48, 0.1], [-0.38, 0.12], [-0.27, 0.12]]) O.kv(0.78, 0.36 + h / 2, z, 0.012, h, 0.05, [0, 0, 0.4]);              // pedala
        O.nastavi({ mat: 'lak', col: [0.8, 0.16, 0.14] }); O.valj([0.4, 0.34, 0.36], [0.4, 0.62, 0.36], 0.05, 0.05, 10);                    // gasilni aparat
      }
    }
    // krilo: vijaki na nosilcih
    if (st >= 3) { O.nastavi({ mat: 'kovina', cona: 'zadaj', del: 'spojler', col: KROM }); for (const sd of [-1, 1]) for (const dx of [-0.05, 0.05]) O.valj([-2.02 + dx, 1.02, sd * 0.5 - 0.02], [-2.02 + dx, 1.02, sd * 0.5 + 0.02], 0.01, 0.01, 6); }
    // visoka: vrtani diski spredaj, satasta mrežica v odbijaču, projektorja z odsevnikoma, okrogli zadnji luči, brez tritočkovnih pasov (ima dirkalne)
    visoka(O, { kol: [[1.04, 0.32, -0.802, 0.32, 0.239], [1.04, 0.32, 0.802, 0.32, 0.239], [-1.56, 0.32, -0.802, 0.32, 0.239], [-1.56, 0.32, 0.802, 0.32, 0.239]],
      rim: [0.78, 0.62, 0.28], celjust: [0.95, 0.78, 0.12], disk: 'vrtan', diskZ: 'gladek', pog: 'spredaj',
      luci: [[2.008, 0.55, -0.47, 0.036, 1], [2.008, 0.55, -0.63, 0.036, 1], [2.008, 0.55, 0.47, 0.036, 1], [2.008, 0.55, 0.63, 0.036, 1],
        [-2.292, 0.8, -0.42, 0.055, -1, [0.9, 0.15, 0.12]], [-2.292, 0.8, -0.6, 0.055, -1, [0.9, 0.15, 0.12]], [-2.292, 0.8, 0.42, 0.055, -1, [0.9, 0.15, 0.12]], [-2.292, 0.8, 0.6, 0.055, -1, [0.9, 0.15, 0.12]]],
      res: { x: 2.03, y0: 0.32, y1: 0.46, z: 0.44, tip: 'sat', del: 'odbijac-spredaj' },
      ws: [0.95, 0.1], zs: [-2.2, -1.2], stik: [0.5, 0.74], vr: [0.6, -0.6, 0.62],
      mp: { x0: 0.98, x1: 1.79, xm: 1.45, y: 0.62, w: 0.62 }, izp: [[-2.2, 0.22, 0]] });
    return O.konec();
  };
})();
