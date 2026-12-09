// Garaža, podrobni model: LISICA (lahek odprt dvosed z vrstnim štirivaljnikom spredaj in pogonom zadaj). Samo za garažo (garaza.html).
// Pogodba (#1162): GarazaDetajl['lisica'](THREE, ctx) vrne Object3D v lokalnih koordinatah avta (x naprej, y gor, z bočno, −z levo), ki se doda
// na obstoječi garažni model. ctx = { car, skoda, kakovost }. Vsak Mesh ima userData.cona in po potrebi userData.del.
// Značaj: dvignjena pojavna žarometa, nasmejana ovalna usta, lok za varnost s podlogo, ovalni zadnji luči z dvema okroglima lečama, ena cev desno.
(function () {
  'use strict';
  // ---- orodje (kot v skupini mali (kuna.js), tu privzeta polna stopnja; vsaka datoteka je samostojna) ----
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
  // ---- dodatna orodja skupine športni (enaka v vseh njenih datotekah) ----
  const GUMA0 = [0.14, 0.14, 0.15], TEMNO0 = [0.2, 0.2, 0.22];
  const strani = f => { for (const sd of [-1, 1]) f(sd, sd < 0 ? 'levo' : 'desno'); };
  // platišča in zavore: kol = [[x, r, z, wd, rimK, dish], …] (spredaj levo, desno, zadaj levo, desno); obstoječe platišče ima posodo
  // na globini dish pod zunanjo ploskvijo in napere nad njo, zato disk, zvon in čeljust ležijo tik nad posodo in se vidijo med naperami.
  // o = { celjust, disk, rob, matic, vzmet, reze, vijaki, pogon: 'spredaj' | 'zadaj' | 'vsi', boben }
  function platisca(O, kol, o) {
    kol.forEach((w, i) => {
      const [x, r, z, wd, rimK, dish] = w, y = r, sd = z < 0 ? -1 : 1, S = sd < 0 ? 'levo' : 'desno', spredaj = i < 2, brez = !!O.brezKolesa[i];
      const zo = z + sd * wd / 2, zd = zo - sd * dish, rr = r * rimK, P = (rad, a, dz) => [x + Math.cos(a) * rad, y + Math.sin(a) * rad, zd + sd * dz];
      // zavora (ostane ob odtrganem kolesu): disk z zvonom, utori, rebra med ploščama, čeljust z dvema deloma in vijaki
      O.nastavi({ mat: 'kovina', cona: S, del: null, col: o.disk || [0.56, 0.56, 0.58] });
      O.valj([x, y, zd + sd * 0.0012], [x, y, zd + sd * 0.0042], rr * 0.86, rr * 0.86, O.hi ? 28 : 14);
      O.nastavi({ col: [0.44, 0.44, 0.46] }); O.valj([x, y, zd + sd * 0.004], [x, y, zd + sd * 0.0075], rr * 0.42, rr * 0.38, O.hi ? 18 : 10);
      if (O.st >= 3) {
        O.nastavi({ mat: 'mat', col: TEMNO0 });
        const nu = o.reze || 8; for (let k = 0; k < nu; k++) { const a = k / nu * 6.283 + 0.2, p = P(rr * 0.66, a, 0.0046); O.kv(p[0], p[1], p[2], rr * 0.26, 0.006, 0.0012, [0, 0, a + 1.25]); }
        for (let k = 0; k < 30; k++) { const a = k / 30 * 6.283, p = P(rr * 0.86, a, 0.0027); O.kv(p[0], p[1], p[2], 0.006, 0.012, 0.0034, [0, 0, a]); }
      }
      if (!(o.boben && !spredaj)) {
        const a0 = spredaj ? 2.3 : 0.8, rc = rr * 0.72, deb = Math.min(0.03, Math.max(0.009, dish * 0.42)), n = O.hi ? 7 : 4, da = 0.82 / n;
        O.nastavi({ mat: 'lak', col: o.celjust || [0.85, 0.15, 0.1] });
        for (let k = 0; k < n; k++) { const a = a0 - 0.41 + da * (k + 0.5), p = P(rc, a, 0.0045 + deb / 2); O.kv(p[0], p[1], p[2], rc * da * 1.1, rr * 0.3, deb, [0, 0, a - Math.PI / 2]); }
        if (O.st >= 2) {
          O.nastavi({ mat: 'kovina', col: [0.74, 0.74, 0.76] });
          for (const q of [-0.3, 0, 0.3]) { const a = a0 + q, p0 = P(rc + rr * 0.06, a, 0.0045 + deb), p1 = P(rc + rr * 0.06, a, 0.0075 + deb); O.valj(p0, p1, 0.007, 0.007, 6); }
          O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); const p0 = P(rc - rr * 0.12, a0 - 0.5, 0.004), p1 = P(rc + rr * 0.3, a0 - 0.55, 0.002); O.valj(p0, p1, 0.004, 0.004, 5);   // cev zavorne tekočine
        }
      }
      // pesto, ko kolo odpade: prirobnica in goli vijaki
      if (brez) { O.nastavi({ mat: 'kovina', col: [0.62, 0.63, 0.66] }); O.valj([x, y, zd - sd * 0.03], [x, y, zd + sd * 0.02], rr * 0.3, rr * 0.28, 12);
        const nm = o.matic || 5; for (let k = 0; k < nm; k++) { const a = k / nm * 6.283; O.valj(P(rr * 0.2, a, 0.02), P(rr * 0.2, a, 0.05), 0.006, 0.006, 5); } }
      // platišče (s kolesom odpade): rob s stopnico, vijaki roba, matice, pokrovček, ventil
      O.nastavi({ mat: 'kovina', cona: S, del: 'kolo-' + i, col: o.rob || [0.82, 0.83, 0.86] });
      O.obroc([x, y, zo + sd * 0.001], [0, 0, 1], rr * 1.0, r * 0.016, O.hi ? 36 : 18);
      if (O.st >= 2) { O.nastavi({ col: [0.6, 0.61, 0.64] }); O.obroc([x, y, zd + sd * Math.min(0.01, dish * 0.3)], [0, 0, 1], rr * 0.9, r * 0.008, O.hi ? 30 : 16); }
      if (O.st >= 3 && o.vijaki) { O.nastavi({ col: [0.88, 0.88, 0.9] }); for (let k = 0; k < o.vijaki; k++) { const a = k / o.vijaki * 6.283, px = x + Math.cos(a) * rr * 0.97, py = y + Math.sin(a) * rr * 0.97; O.valj([px, py, zo], [px, py, zo + sd * 0.006], 0.0045, 0.004, 5); } }
      const nm = o.matic || 5, zm = zd + sd * Math.min(0.02, dish * 0.5);
      O.nastavi({ col: o.matice || [0.7, 0.71, 0.74] });
      for (let k = 0; k < nm; k++) { const a = k / nm * 6.283 + 0.62, px = x + Math.cos(a) * rr * 0.27, py = y + Math.sin(a) * rr * 0.27; O.valj([px, py, zm - sd * 0.01], [px, py, zm + sd * 0.012], 0.012, 0.011, 6); }
      O.nastavi({ col: o.pokrov || [0.75, 0.76, 0.79] }); O.valj([x, y, zm - sd * 0.008], [x, y, zm + sd * 0.016], rr * 0.15, rr * 0.12, 14);
      O.nastavi({ mat: 'mat', col: [0.26, 0.26, 0.28] }); { const av = -1.15; O.valj([x + Math.cos(av) * rr * 0.97, y + Math.sin(av) * rr * 0.97, zo - sd * 0.004], [x + Math.cos(av) * rr * 0.94, y + Math.sin(av) * rr * 0.94, zo + sd * 0.016], 0.005, 0.004, 5); }
      // obesa (znotraj kolesa): blažilnik z vzmetjo, gornji nosilec, dve vodili, pogonska gred
      if (O.st >= 2) {
        const zi = z - sd * (wd / 2 + 0.07);
        O.nastavi({ mat: 'kovina', cona: S, del: null, col: [0.58, 0.59, 0.62] }); O.valj([x, y - r * 0.2, zi], [x - 0.02, y + r * 1.15, zi - sd * 0.06], 0.022, 0.02, 8);
        O.nastavi({ mat: 'lak', col: o.vzmet || [0.85, 0.2, 0.15] });
        for (let k = 0; k < 6; k++) { const t = 0.3 + k * 0.1; O.obroc([x - 0.02 * t, y - r * 0.2 + r * 1.35 * t, zi - sd * 0.06 * t], [0.02, 1, -sd * 0.05], 0.048, 0.008, 10); }
        O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] });
        for (const q of [[-r * 0.45, 0.42], [r * 0.6, 0.36]]) { O.valj([x, y + q[0], zi], [x + 0.14, y + q[0] + 0.02, z - sd * q[1]], 0.014, 0.014, 6); O.valj([x, y + q[0], zi], [x - 0.14, y + q[0] + 0.02, z - sd * q[1]], 0.014, 0.014, 6); }
        const pog = o.pogon || 'zadaj';
        if (pog === 'vsi' || (pog === 'spredaj') === spredaj) { O.nastavi({ mat: 'kovina', col: [0.5, 0.5, 0.52] }); O.valj([x, y, zi], [x, y - 0.03, sd * 0.2], 0.022, 0.022, 8);
          O.nastavi({ mat: 'mat', col: GUMA0 }); O.valj([x, y, zi], [x, y - 0.006, zi - sd * 0.09], 0.045, 0.03, 10); }
      }
    });
  }
  // točka na lokalni ravnini luči: središče c, smer naprej a (0 = +x, π = −x), u vzdolž širine, v navzgor, n naprej
  const ravnina = (c, a) => (u, v, n) => [c[0] + Math.cos(a) * n - Math.sin(a) * u, c[1] + v, c[2] + Math.sin(a) * n + Math.cos(a) * u];
  // pravokotna luč: ohišje, odbojnik, projektorji (zarnice), dnevni trak, leča; o.poc = počena
  function pravLuc(O, x, y, z, h, w, o) {
    const a = o.a == null ? 0 : o.a, R = ravnina([x, y, z], a), rot = [0, -a, 0], n = o.zarnice == null ? 2 : o.zarnice;
    O.nastavi({ mat: 'mat', cona: o.cona, del: o.del, col: o.ohisje || [0.24, 0.24, 0.26] }); { const p = R(0, 0, -0.022); O.kv(p[0], p[1], p[2], 0.03, h, w, rot); }
    O.nastavi({ mat: 'kovina', col: o.odboj || [0.86, 0.87, 0.9] }); { const p = R(0, 0, -0.006); O.kv(p[0], p[1], p[2], 0.004, h * 0.88, w * 0.96, rot); }
    if (O.st >= 2) for (let k = 0; k < n; k++) {
      const u = (n === 1 ? 0 : (k / (n - 1) - 0.5) * w * 0.62) + (o.zamik || 0), rb = Math.min(h * 0.36, w / (n * 2.6));
      O.nastavi({ mat: 'kovina', col: [0.7, 0.71, 0.74] }); O.obroc(R(u, 0, -0.002), [Math.cos(a), 0, Math.sin(a)], rb, rb * 0.16, 12);
      O.nastavi({ mat: 'luc', col: o.poc ? [0.4, 0.4, 0.38] : (o.zarnica || [1, 0.98, 0.92]) }); { const p = R(u, 0, 0.0); O.krogla(p[0], p[1], p[2], rb * 0.62); }
    }
    if (O.st >= 2 && o.dnevna) { O.nastavi({ mat: 'luc', col: o.poc ? [0.45, 0.45, 0.43] : o.dnevna }); const p = R(0, h * 0.36, -0.001); O.kv(p[0], p[1], p[2], 0.006, h * 0.12, w * 0.9, rot); }
    O.nastavi({ mat: 'steklo', col: o.poc ? [0.62, 0.62, 0.6] : (o.lec || [0.92, 0.96, 1]) }); { const p = R(0, 0, 0.005); O.kv(p[0], p[1], p[2], 0.004, h * 1.04, w * 1.02, rot); }
    if (o.poc) { O.nastavi({ mat: 'mat', col: [0.9, 0.9, 0.88] }); const T = (u, v) => O.V.apply(null, R(u * w, v * h, 0.009));
      O.trak([T(-0.4, -0.4), T(-0.05, 0.05), T(0.1, -0.1), T(0.42, 0.38)], 0.005, 0.003); O.trak([T(-0.05, 0.05), T(0.05, 0.45)], 0.005, 0.003); }
  }
  // tesnilo ob spodnjem robu bočnih stekel (od x0 do x1)
  function tesnilo(O, x0, x1, sd, cona, del) { O.nastavi({ mat: 'mat', cona: cona, del: del, col: GUMA0 }); O.trak(O.crta(x => O.bok(x, O.rez(x).ybelt + 0.012, sd, 0.006), x0, x1, 10), 0.02); }
  // kljuka vrat z vdolbino
  function kljuka(O, x, y, sd, o) {
    o = o || {}; const S = sd < 0 ? 'levo' : 'desno', p = O.bok(x, y, sd, 0.002);
    O.nastavi({ mat: 'mat', cona: S, del: o.del === undefined ? 'vrata-' + S : o.del, col: TEMNO0 }); O.kv(p.x, p.y, p.z, 0.16, 0.05, 0.008);
    O.nastavi({ mat: o.mat || 'kovina', col: o.col || [0.8, 0.81, 0.84] }); O.kv(p.x, p.y + 0.006, p.z + sd * 0.007, 0.13, 0.018, 0.012);
  }
  // metlica brisalca: pesto, ročica, metlica vzdolž spodnjega roba vetrobranskega stekla
  function brisalec(O, x, y, z, dolz, smer, nag) {
    O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'brisalci', col: [0.22, 0.22, 0.24] }); nag = nag || 0.12;
    O.valj([x, y - 0.01, z], [x, y + 0.016, z], 0.016, 0.014, 8);
    const kon = [x + dolz * nag, y + 0.012 + dolz * nag * 0.5, z + smer * dolz];
    O.valj([x, y + 0.016, z], kon, 0.006, 0.005, 5);
    O.nastavi({ col: [0.18, 0.18, 0.19] }); O.valj([kon[0] - 0.01, kon[1] + 0.004, kon[2] - smer * dolz * 0.92], [kon[0] + 0.006, kon[1] + 0.008, kon[2] + smer * 0.02], 0.007, 0.006, 5);
  }
  // varnostni pasovi: tritočkovni (ramenski in trebušni) ali dirkalni (dva ramenska, trebušni, mednožni)
  function pasovi(O, x, y, z, o) {
    const sd = z < 0 ? -1 : 1, c = o.col || [0.75, 0.2, 0.15], V = O.V;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: c });
    if (o.dirkalni) {
      for (const q of [-1, 1]) O.trak([V(x - 0.42, y + 0.62, z + q * 0.09), V(x - 0.24, y + 0.5, z + q * 0.08), V(x - 0.1, y + 0.2, z + q * 0.06), V(x + 0.02, y + 0.09, z + q * 0.03)], 0.05, 0.006);
      O.trak([V(x - 0.15, y + 0.1, z - 0.2), V(x + 0.02, y + 0.09, z), V(x - 0.15, y + 0.1, z + 0.2)], 0.05, 0.006);
      O.trak([V(x + 0.18, y + 0.06, z), V(x + 0.02, y + 0.09, z)], 0.045, 0.006);
      O.nastavi({ mat: 'kovina', col: [0.8, 0.81, 0.84] }); O.valj([x + 0.03, y + 0.09, z], [x + 0.045, y + 0.1, z], 0.04, 0.04, 12);
    } else {
      O.trak([V(x - 0.33, y + 0.6, z + sd * 0.2), V(x - 0.18, y + 0.42, z + sd * 0.07), V(x - 0.06, y + 0.2, z - sd * 0.08), V(x + 0.0, y + 0.1, z - sd * 0.2)], 0.045, 0.005);
      O.trak([V(x - 0.02, y + 0.1, z + sd * 0.22), V(x + 0.04, y + 0.12, z), V(x + 0.0, y + 0.1, z - sd * 0.2)], 0.045, 0.005);
      O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.kv(x + 0.0, y + 0.12, z - sd * 0.21, 0.05, 0.03, 0.02);
      O.nastavi({ mat: 'mat', col: [0.28, 0.28, 0.3] }); O.kv(x - 0.33, y + 0.62, z + sd * 0.22, 0.04, 0.05, 0.03);
    }
  }
  // vrsta stikal na plošči: plošča, preklopniki, lučke nad njimi; os = 'z' (vodoravno prečno) ali 'x'
  function stikala(O, x, y, z, n, o) {
    o = o || {}; const dz = o.razmik || 0.035, nag = o.nag || 0.5, c = O.V;
    O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: o.plosca || [0.26, 0.26, 0.28] }); O.kv(x, y, z, 0.01, 0.06, dz * n + 0.02, [0, 0, nag]);
    for (let k = 0; k < n; k++) { const zz = z + (k - (n - 1) / 2) * dz;
      O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.valj([x - 0.004, y - 0.006, zz], [x - 0.026, y - 0.012, zz], 0.004, 0.003, 5);
      O.nastavi({ mat: 'luc', col: (o.lucke || [[0.95, 0.3, 0.15], [0.3, 0.9, 0.35], [0.95, 0.8, 0.2]])[k % 3] }); O.krogla(x - 0.008, y + 0.02, zz, 0.005); }
  }
  // stopalke: plin, zavora, sklopka
  function pedala(O, x, y, z, n) {
    for (let k = 0; k < (n || 3); k++) { const zz = z + (k - 1) * 0.085;
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.3, 0.3, 0.32] }); O.valj([x + 0.12, y + 0.24, zz], [x, y + 0.05, zz], 0.008, 0.008, 5);
      O.nastavi({ mat: 'kovina', col: [0.72, 0.73, 0.76] }); O.kv(x - 0.005, y + 0.05, zz, 0.012, k === 0 ? 0.11 : 0.06, 0.055, [0, 0, -0.35]); }
  }
  // gasilni aparat na nosilcu
  function gasilnik(O, x, y, z, os) {
    os = os || [1, 0, 0]; const L = 0.34, a = [x - os[0] * L / 2, y - os[1] * L / 2, z - os[2] * L / 2], b = [x + os[0] * L / 2, y + os[1] * L / 2, z + os[2] * L / 2];
    O.nastavi({ mat: 'lak', cona: 'streha', del: null, col: [0.86, 0.14, 0.1] }); O.valj(a, b, 0.05, 0.05, 12);
    O.nastavi({ mat: 'kovina', col: [0.8, 0.81, 0.84] }); O.valj(b, [b[0] + os[0] * 0.05, b[1] + os[1] * 0.05 + 0.01, b[2] + os[2] * 0.05], 0.02, 0.016, 8);
    O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); for (const t of [0.25, 0.75]) O.obroc([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], os, 0.053, 0.006, 12);
  }
  // mreža maske: okvir in diagonalni prečki (satovje) v ravnini x; cona/del kot odbijač
  function mreza(O, x, y, z, h, w, o) {
    const n = o.n || 10, d = o.naprej || 1, V = O.V;
    O.nastavi({ mat: 'kovina', cona: o.cona, del: o.del, col: o.okvir || [0.55, 0.56, 0.6] });
    O.trak([V(x, y - h / 2, z - w / 2), V(x, y - h / 2, z + w / 2), V(x, y + h / 2, z + w / 2), V(x, y + h / 2, z - w / 2), V(x, y - h / 2, z - w / 2)], 0.012, 0.012);
    O.nastavi({ mat: 'mat', col: o.col || [0.24, 0.24, 0.26] }); const xx = x - d * 0.006;
    const st = h / n, lo = z - w / 2, hi = z + w / 2;
    for (const sg of [-1, 1]) for (let c = -w / 2 - h / 2; c <= w / 2 + h / 2; c += st) {
      // diagonala pod 45°: z = z0 + c + sg·v za v od −h/2 do h/2, odrezana na širino maske
      let v0 = -h / 2, v1 = h / 2; const zz = v => z + c + sg * v;
      const vz = q => (q - z - c) * sg;   // v pri danem z
      const a0 = vz(lo), a1 = vz(hi); v0 = Math.max(v0, Math.min(a0, a1)); v1 = Math.min(v1, Math.max(a0, a1));
      if (v1 - v0 < 0.01) continue;
      O.trak([V(xx, y + v0, zz(v0)), V(xx, y + v1, zz(v1))], 0.007, 0.01);
    }
  }
  // lamele (odprtina z rebri) na boku: od x0 do x1, n reber med y0 in y1
  function lamele(O, x0, x1, y0, y1, n, sd, cona, del, o) {
    o = o || {}; O.nastavi({ mat: 'mat', cona: cona, del: del, col: o.temno || TEMNO0 });
    O.trak([O.bok(x0, y0, sd, 0.003), O.bok(x1, y0, sd, 0.003), O.bok(x1, y1, sd, 0.003), O.bok(x0, y1, sd, 0.003), O.bok(x0, y0, sd, 0.003)], 0.012, 0.006);
    O.nastavi({ mat: o.mat || 'kovina', col: o.col || [0.5, 0.51, 0.54] });
    for (let k = 1; k < n; k++) { const yy = y0 + (y1 - y0) * k / n; O.trak([O.bok(x0 + 0.01, yy, sd, 0.006), O.bok(x1 - 0.01, yy, sd, 0.006)], 0.01, 0.012); }
  }
  // vzdolžni motor V (n valjev na vrsto): pokrova ventilov z rebri, tuljave, sesalni zbiralnik, cevi, dušilna loputa, filter,
  // opornica med blažilnikoma, posodice; o = { col, n, kor, raz, cona, filter: [x, z], opornica: [x, z], turbo }
  function motorV(O, x, y, o) {
    if (O.st < 2) return; const n = o.n || 4, kor = o.kor || 0.11, L = n * kor, raz = o.raz || 0.2, C = { cona: o.cona || 'spredaj', del: 'motor' };
    for (const sd of [-1, 1]) {
      O.nastavi(Object.assign({ mat: 'lak', col: o.col }, C)); O.kv(x, y, sd * raz, L + 0.04, 0.06, 0.16, [sd * 0.45, 0, 0]);
      if (O.st >= 3) { O.nastavi({ col: o.col.map(v => Math.min(1, v * 1.2 + 0.05)) }); for (let k = 0; k < 5; k++) O.kv(x - L / 2 + 0.06 + k * (L - 0.12) / 4, y + 0.035, sd * raz, 0.012, 0.012, 0.14, [sd * 0.45, 0, 0]); }
      O.nastavi({ mat: 'mat', col: [0.28, 0.28, 0.3] });
      for (let k = 0; k < n; k++) { const xx = x - L / 2 + kor * (k + 0.5); O.kv(xx, y + 0.06, sd * (raz - 0.07), 0.04, 0.04, 0.04); }
      O.nastavi({ mat: 'kovina', col: [0.64, 0.65, 0.68] });
      for (let k = 0; k < n; k++) { const xx = x - L / 2 + kor * (k + 0.5); O.valj([xx, y + 0.12, sd * 0.05], [xx, y + 0.05, sd * (raz - 0.1)], 0.022, 0.022, 8); }
    }
    O.nastavi(Object.assign({ mat: 'kovina', col: o.zbir || [0.66, 0.67, 0.7] }, C)); O.kv(x, y + 0.13, 0, L * 0.9, 0.07, 0.14);
    O.valj([x + L * 0.45, y + 0.13, 0], [x + L * 0.45 + 0.08, y + 0.13, 0], 0.045, 0.045, 12);
    if (o.filter) { O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.33] }); O.valj([x + L * 0.45 + 0.08, y + 0.13, 0], [o.filter[0], y + 0.1, o.filter[1]], 0.04, 0.04, 8);
      O.nastavi({ mat: 'lak', col: o.col }); O.kv(o.filter[0], y + 0.08, o.filter[1], 0.22, 0.1, 0.24); }
    if (o.opornica) { O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.valj([o.opornica[0], y + 0.24, -o.opornica[1]], [o.opornica[0], y + 0.24, o.opornica[1]], 0.016, 0.016, 8);
      for (const sd of [-1, 1]) O.valj([o.opornica[0], y + 0.2, sd * o.opornica[1]], [o.opornica[0], y + 0.26, sd * o.opornica[1]], 0.04, 0.04, 10); }
    O.nastavi({ mat: 'mat', col: [0.88, 0.86, 0.78] }); O.kv(x + L / 2 + 0.12, y + 0.06, raz + 0.2, 0.12, 0.12, 0.1);
    O.nastavi({ col: [0.95, 0.8, 0.1] }); O.valj([x + L / 2 + 0.12, y + 0.12, raz + 0.2], [x + L / 2 + 0.12, y + 0.14, raz + 0.2], 0.022, 0.022, 8);
    O.valj([x - L / 2, y + 0.06, -raz], [x - L / 2 + 0.02, y + 0.15, -raz - 0.03], 0.006, 0.006, 5);
    if (o.turbo) { O.nastavi({ mat: 'kovina', col: [0.62, 0.6, 0.58] }); for (const sd of [-1, 1]) { O.valj([x - L / 2 - 0.05, y - 0.02, sd * (raz + 0.1)], [x - L / 2 - 0.05, y - 0.02, sd * (raz + 0.18)], 0.07, 0.07, 12); } }
  }
  // vzdolžna vžigalna vrsta s parom filtrov (bokser zadaj): ohišje ventilatorja, alternator, zbiralnika, filtra, tuljava
  function motorBokser(O, x, y, o) {
    if (O.st < 2) return; const C = { cona: o.cona || 'zadaj', del: 'motor' };
    O.nastavi(Object.assign({ mat: 'lak', col: o.col }, C)); O.kv(x + 0.12, y + 0.12, 0, 0.22, 0.2, 0.46);
    O.nastavi({ mat: 'kovina', col: [0.62, 0.63, 0.66] }); O.valj([x + 0.24, y + 0.16, 0], [x + 0.3, y + 0.16, 0], 0.15, 0.15, 18);
    O.nastavi({ col: [0.72, 0.73, 0.76] }); O.valj([x + 0.3, y + 0.16, 0], [x + 0.34, y + 0.16, 0], 0.05, 0.05, 12);
    O.nastavi({ mat: 'mat', col: [0.3, 0.3, 0.32] }); O.obroc([x + 0.32, y + 0.06, 0], [1, 0, 0], 0.09, 0.008, 16);
    for (const sd of [-1, 1]) {
      O.nastavi({ mat: 'kovina', col: [0.6, 0.61, 0.64] }); O.kv(x - 0.12, y + 0.04, sd * 0.3, 0.42, 0.08, 0.12);
      for (let k = 0; k < 3; k++) O.valj([x - 0.27 + k * 0.15, y + 0.06, sd * 0.28], [x - 0.27 + k * 0.15, y + 0.16, sd * 0.14], 0.02, 0.02, 8);
      O.nastavi({ mat: 'lak', col: o.filter || [0.3, 0.32, 0.36] }); O.valj([x - 0.14, y + 0.2, sd * 0.14], [x - 0.14, y + 0.25, sd * 0.14], 0.11, 0.11, 16);
    }
    O.nastavi({ mat: 'mat', col: [0.88, 0.86, 0.78] }); O.kv(x - 0.36, y + 0.12, 0.3, 0.1, 0.12, 0.1);
    O.nastavi({ col: [0.95, 0.8, 0.1] }); O.valj([x - 0.36, y + 0.18, 0.3], [x - 0.36, y + 0.2, 0.3], 0.02, 0.02, 8);
  }
  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl['lisica'] = function (THREE, ctx) {
    const O = orodje(THREE, ctx), V = O.V, st = O.st, SIV = SIV0;
    platisca(O, [[1.16, 0.3, -0.72, 0.19, 0.64, 0.024], [1.16, 0.3, 0.72, 0.19, 0.64, 0.024], [-1.11, 0.3, -0.72, 0.19, 0.64, 0.024], [-1.11, 0.3, 0.72, 0.19, 0.64, 0.024]],
      { celjust: [0.62, 0.63, 0.66], rob: [0.74, 0.75, 0.78], matic: 4, vijaki: 0, vzmet: [0.78, 0.66, 0.2], pogon: 'zadaj', reze: 7 });

    // ---- šivi: kratka vrata, tesnilo, kljuka, stranske luči, šiva odbijačev ----
    strani((sd, S) => {
      O.nastavi({ mat: 'mat', cona: S, del: 'vrata-' + S, col: SIV });
      O.trak(O.crta(y => O.bok(0.55, y, sd), 0.31, 0.66, 5), 0.01); O.trak(O.crta(y => O.bok(-0.5, y, sd), 0.31, 0.66, 5), 0.01);
      O.trak([O.bok(-0.5, 0.31, sd), O.bok(0.55, 0.31, sd)], 0.01);
      if (st >= 2) {
        tesnilo(O, 0.53, -0.48, sd, S, 'vrata-' + S);
        O.nastavi({ mat: 'luc', cona: S, del: null, col: [1, 0.55, 0.08] }); O.kv(1.69, 0.445, sd * (O.rez(1.69).w + 0.004), 0.09, 0.024, 0.01);
        O.nastavi({ col: [1, 0.2, 0.15] }); O.kv(-1.72, 0.55, sd * (O.rez(-1.72).w + 0.004), 0.08, 0.022, 0.01);
      }
      O.nastavi({ mat: 'mat', cona: 'spredaj', del: 'odbijac-spredaj', col: SIV }); O.trak(O.crta(y => O.bok(1.82, y, sd), 0.26, 0.5, 3), 0.01);
      O.nastavi({ cona: 'zadaj', del: 'odbijac-zadaj' }); O.trak(O.crta(y => O.bok(-1.81, y, sd), 0.26, 0.5, 3), 0.01);
    });
    // pokrov motorja, pokrov prtljažnika z zamaškom goriva na palubi
    sivPokrova(O, 0.58, 1.9, 0.6, 0.5, 'spredaj', 'pokrov-motorja');
    sivPokrova(O, -1.9, -1.12, 0.62, 0.66, 'zadaj', 'pokrov-prtljaznika');
    if (st >= 2) { O.nastavi({ mat: 'kovina', cona: 'desno', del: null, col: [0.62, 0.63, 0.66] }); O.obroc([-1.0, O.vrh(-1.0, 0.6).y + 0.006, 0.6], [0, 1, 0], 0.05, 0.007, 16); }

    // ---- spredaj: leči v dvignjenih pojavnih žarometih, mreža v ovalnih ustih, smerniki, hladilnik za odbijačem ----
    const pocena = O.cona('spredaj') > 0.5, pocL = pocena && O.cona('levo') >= O.cona('desno');
    strani((sd, S) => pravLuc(O, 1.672, 0.728, sd * 0.63, 0.08, 0.22, { cona: 'spredaj', del: 'luc-spredaj-' + S, zarnice: 1, poc: pocena && (sd < 0) === pocL }));
    mreza(O, 1.987, 0.322, 0, 0.07, 0.5, { cona: 'spredaj', del: 'odbijac-spredaj', n: 7, okvir: [0.4, 0.41, 0.44] });
    if (st >= 2) { O.nastavi({ mat: 'luc', cona: 'spredaj', del: 'odbijac-spredaj', col: [1, 0.6, 0.1] }); strani(sd => O.kv(1.962, 0.38, sd * 0.6, 0.01, 0.05, 0.08, [0, sd * 0.5, 0])); }
    zaOdbijacem(O, 1.78, -1.78, 0.3, 1.1, [0.02, 0.26, 0.6]);
    for (const z of [-0.42, 0.06]) brisalec(O, 0.6, 0.85, z, 0.46, 1, 0.08);
    strani(sd => ogledalce(O, 0.381, 0.8, sd * 0.9, 0.04, 0.06));
    // okvir vetrobrana: rob stekla in gumijasti pas
    if (st >= 2) { O.nastavi({ mat: 'kovina', cona: 'streha', del: null, col: [0.4, 0.41, 0.44] }); O.trak([V(0.135, 1.165, -0.6), V(0.135, 1.165, 0.6)], 0.008, 0.012);
      O.nastavi({ mat: 'mat', cona: 'streha', col: [0.62, 0.63, 0.66] }); O.valj([0.4, 0.95, 0], [0.42, 0.97, 0], 0.03, 0.03, 10); }

    // ---- lok za varnost: podloga, pritrdilni ploščici; mehka streha zložena za njim (zapenke) ----
    if (st >= 2) {
      O.nastavi({ mat: 'mat', cona: 'streha', del: null, col: [0.36, 0.34, 0.33] }); O.valj([-0.845, 1.2, -0.3], [-0.845, 1.2, 0.3], 0.042, 0.042, 12);
      O.nastavi({ mat: 'kovina', col: [0.66, 0.67, 0.7] }); strani(sd => O.kv(-0.82, 0.848, sd * 0.56, 0.1, 0.008, 0.08));
      O.nastavi({ mat: 'kovina', col: KROM0 }); for (const z of [-0.36, 0, 0.36]) O.kv(-1.02, 0.93, z, 0.04, 0.012, 0.05);
    }

    // ---- zadaj: dve okrogli leči v vsaki ovalni luči, rdeč trak, okvir tablice, ena cev z dušilcem ----
    const pocZ = O.cona('zadaj') > 0.5, pZL = O.cona('levo') >= O.cona('desno');
    strani((sd, S) => { for (const s2 of [-1, 1]) okroglaLuc(O, -1.984, 0.66, sd * 0.4 + s2 * 0.085, 0.044, { naprej: -1, cona: 'zadaj', del: 'luc-zadaj-' + S, obroc: [0.55, 0.56, 0.6], zarnica: s2 * sd > 0 ? [1, 0.6, 0.1] : [1, 0.35, 0.28], lec: s2 * sd > 0 ? [1, 0.55, 0.1] : [0.92, 0.18, 0.14], poc: pocZ && (sd < 0) === pZL }); });
    if (st >= 2) { O.nastavi({ mat: 'kovina', cona: 'zadaj', del: null, col: [0.62, 0.63, 0.66] }); O.trak([V(-1.976, 0.32, -0.21), V(-1.976, 0.32, 0.21), V(-1.976, 0.43, 0.21), V(-1.976, 0.43, -0.21), V(-1.976, 0.32, -0.21)], 0.007, 0.005); }
    izpuh(O, -2.0, 0.25, 0.42, 0.036, { dus: [-1.55, 0.3, 0.2, 0.085, -0.4] });

    // ---- motor: vrstni štirivaljnik vzdolžno, pokrov odmične gredi, sesalni zbiralnik desno, filter, akumulator ----
    if (st >= 2) {
      const C = { cona: 'spredaj', del: 'motor' }, x = 0.95, y = 0.58;
      O.nastavi(Object.assign({ mat: 'lak', col: [0.62, 0.62, 0.66] }, C)); O.kv(x, y, 0, 0.52, 0.06, 0.2);
      O.nastavi({ mat: 'mat', col: [0.28, 0.28, 0.3] }); for (let k = 0; k < 4; k++) O.kv(x - 0.18 + k * 0.12, y + 0.05, 0, 0.03, 0.03, 0.03);
      O.nastavi({ mat: 'kovina', col: ALU0 }); for (let k = 0; k < 4; k++) O.valj([x - 0.18 + k * 0.12, y - 0.02, 0.1], [x - 0.18 + k * 0.12, y + 0.02, 0.22], 0.022, 0.022, 8);
      O.valj([x - 0.25, y + 0.02, 0.24], [x + 0.25, y + 0.02, 0.24], 0.045, 0.045, 10);
      O.nastavi({ mat: 'mat', col: [0.24, 0.24, 0.26] }); O.valj([x + 0.25, y + 0.02, 0.24], [x + 0.42, y, 0.3], 0.04, 0.04, 8); O.kv(x + 0.5, y - 0.02, 0.32, 0.18, 0.1, 0.2);
      O.nastavi({ mat: 'mat', col: [0.86, 0.86, 0.8] }); O.kv(x - 0.2, y - 0.04, -0.32, 0.14, 0.14, 0.12);
      O.nastavi({ col: [0.95, 0.8, 0.1] }); O.valj([x + 0.24, y + 0.03, -0.08], [x + 0.24, y + 0.06, -0.08], 0.02, 0.02, 8);
      O.nastavi({ mat: 'kovina', col: [0.78, 0.79, 0.82] }); O.valj([0.72, 0.8, -0.5], [0.72, 0.8, 0.5], 0.014, 0.014, 8);
    }

    // ---- notranjost: dva sedeža (usnje), merilniki, konzola, ročica, stikala, pasova, stopalke ----
    if (st >= 2) {
      const USN = [0.5, 0.39, 0.27], USN2 = [0.62, 0.5, 0.36];
      strani(sd => sedez(O, -0.3, 0.37, sd * 0.33, { col: USN, col2: USN2, w: 0.44, h: 0.56, nag: -0.3 }));
      armatura(O, { x: 0.2, y: 0.72, z: -0.33, n: 2, r: 0.04, konz: [0.0, 0.42, 0.5], roc: [-0.02, 0.48, 0.12], ogl: [0.14, 1.08], col: [0.24, 0.23, 0.24] });
      stikala(O, 0.24, 0.66, 0.05, 3);
      if (st >= 3) { strani(sd => pasovi(O, -0.3, 0.37, sd * 0.33, { col: [0.5, 0.5, 0.53] })); pedala(O, 0.5, 0.24, -0.33); }
    }
    return O.konec();
  };
})();
