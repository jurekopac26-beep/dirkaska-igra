/* Garaža: osnova za podrobne modele in poškodbe iz dirke (samo garaza.html; dirka, js/cars/*.js in js/render.js ostanejo nespremenjeni).
   Pogodba za skupine: docs/garaza-detajl.md. Tu je:
   - nalagalnik js/garaza-detajl/<id>.js (samo za avte iz GarazaSeznam), ki model doda na obstoječi avto garaže,
   - splošen prikaz posnetka škode (udrtine po conah, manjkajoči deli in kolesa, razpoke stekla, ugasle luči),
   - gradnik za geometrijo, združeno po materialu (three r128 nima BufferGeometryUtils). */
(function () {
  'use strict';
  window.GarazaDetajl = window.GarazaDetajl || {};
  const CONE = ['spredaj', 'zadaj', 'levo', 'desno', 'streha'];
  // ime dela v posnetku -> del jedra (js/core.js partsOf); isto preslikavo v obratni smeri ima js/game.js (SK_DEL)
  const DEL = { 'odbijac-spredaj': 'bumperF', 'odbijac-zadaj': 'bumperR', 'pokrov-motorja': 'hood', 'pokrov-prtljaznika': 'trunk', 'blatnik-levo': 'fenderL', 'blatnik-desno': 'fenderR',
    'bok-levo': 'quarterL', 'bok-desno': 'quarterR', 'vrata-levo': 'doorL', 'vrata-desno': 'doorR', 'ogledalo-levo': 'mirrorL', 'ogledalo-desno': 'mirrorR', 'spojler': 'wing' };
  const LUC = { 'luc-spredaj-levo': ['FL', 'headL'], 'luc-spredaj-desno': ['FR', 'headR'], 'luc-zadaj-levo': ['RL', 'tailL'], 'luc-zadaj-desno': ['RR', 'tailR'] };
  // način prikaza (izbira Mateja, slike v PR): 'udrtine' samo udrtine in praske; 'deli' še manjkajoči deli in kolesa; 'steklo' še razpokano steklo in luči
  const NACINI = ['udrtine', 'deli', 'steklo'];
  let nacin = 'steklo';
  try { const q = /[?&]skoda=([a-z]+)/.exec(location.search), n = q && ({ a: 'udrtine', b: 'deli', c: 'steklo' }[q[1]] || q[1]); if (n && NACINI.indexOf(n) >= 0) nacin = n; } catch (_) {}

  /* ---------- nalagalnik ---------- */
  const cakajo = {};
  const ima = (id) => (window.GarazaSeznam || []).indexOf(id) >= 0;
  function nalozi(id, cb) {
    if (!ima(id)) { cb(null); return; }
    if (window.GarazaDetajl[id]) { cb(window.GarazaDetajl[id]); return; }
    if (cakajo[id]) { cakajo[id].push(cb); return; }
    cakajo[id] = [cb];
    const s = document.createElement('script'); s.src = 'js/garaza-detajl/' + id + '.js';
    s.onload = s.onerror = () => { const q = cakajo[id]; delete cakajo[id]; for (const f of q) f(window.GarazaDetajl[id] || null); };
    document.head.appendChild(s);
  }

  /* ---------- gradnik: kosi z isto barvo, cono in delom se združijo v eno mrežo ---------- */
  function zdruzi(THREE, geoms) {
    let n = 0; const L = geoms.map(g => g.index ? g.toNonIndexed() : g); for (const g of L) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const g of L) { if (!g.attributes.normal) g.computeVertexNormals(); P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    for (let i = 0; i < geoms.length; i++) { if (L[i] !== geoms[i]) L[i].dispose(); geoms[i].dispose(); }
    out.computeBoundingSphere(); return out;
  }
  // B = gradnik(THREE): B.mat(ime, barva, opts) določi material; B.kos(mat, cona, del, geometrija, [x, y, z], [rx, ry, rz]) doda kos;
  // bližnjice B.kvader, B.valj, B.krog; B.konec() vrne THREE.Group z eno mrežo na (material, cona, del)
  function gradnik(THREE) {
    const mats = {}, kupi = {}, m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v1 = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1);
    const B = {
      mat(ime, barva, o) { o = o || {}; const M = o.sijaj ? new THREE.MeshPhongMaterial({ color: barva, shininess: o.sijaj, specular: 0x666666 }) : new THREE.MeshLambertMaterial({ color: barva });
        if (o.prosojno != null) { M.transparent = true; M.opacity = o.prosojno; M.depthWrite = false; } if (o.sveti) M.emissive = new THREE.Color(o.sveti); if (o.obojestransko) M.side = THREE.DoubleSide;
        M.userData.own = true; mats[ime] = M; return ime; },
      kos(mat, cona, del, g, p, r) { p = p || [0, 0, 0]; r = r || [0, 0, 0];
        m4.compose(v1.set(p[0], p[1], p[2]), q.setFromEuler(e.set(r[0], r[1], r[2])), s1); g.applyMatrix4(m4);
        const k = mat + '|' + (cona || '') + '|' + (del || ''); (kupi[k] || (kupi[k] = [])).push(g); return B; },
      kvader(mat, cona, del, x, y, z, sx, sy, sz, r) { return B.kos(mat, cona, del, new THREE.BoxGeometry(sx, sy, sz), [x, y, z], r); },
      // valj z osjo vzdolž z (prečno na avto: kolesa, zavore), os: 'x' vzdolžno (izpuh), 'y' pokonci
      valj(mat, cona, del, x, y, z, r0, d, os, seg, r1) { const g = new THREE.CylinderGeometry(r1 == null ? r0 : r1, r0, d, seg || 16); if (os === 'x') g.rotateZ(Math.PI / 2); else if (os !== 'y') g.rotateX(Math.PI / 2); return B.kos(mat, cona, del, g, [x, y, z]); },
      obroc(mat, cona, del, x, y, z, r, cev, os, seg) { const g = new THREE.TorusGeometry(r, cev, 6, seg || 20); if (os === 'x') g.rotateY(Math.PI / 2); else if (os === 'y') g.rotateX(Math.PI / 2); return B.kos(mat, cona, del, g, [x, y, z]); },
      konec() { const G = new THREE.Group();
        for (const k in kupi) { const [mat, cona, del] = k.split('|'), me = new THREE.Mesh(zdruzi(THREE, kupi[k]), mats[mat]); if (cona) me.userData.cona = cona; if (del) me.userData.del = del; me.name = k; G.add(me); }
        // materiali so skupni mrežam enega avta: sprostijo se enkrat (odstrani)
        G.userData.mats = Object.keys(mats).map(k => mats[k]); return G; }
    };
    return B;
  }

  /* ---------- poškodbe ---------- */
  const fr = (x) => x - Math.floor(x), zr = (i, j, k) => fr(Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453);
  function sum(x, y, z) {   // gladek šum 0..1 (isti za isto mesto: sosednje ploskve ostanejo skupaj)
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const a = (di, dj, dk) => zr(i + di, j + dj, k + dk), l = (p, q, t) => p + (q - p) * t;
    return l(l(l(a(0, 0, 0), a(1, 0, 0), u), l(a(0, 1, 0), a(1, 1, 0), u), v), l(l(a(0, 0, 1), a(1, 0, 1), u), l(a(0, 1, 1), a(1, 1, 1), u), v), w);
  }
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  // premik točke (x, y, z) v koordinatah avta za posnetek s; K: meje karoserije (cv.kit). Vrne velikost premika.
  const _d = [0, 0, 0];
  function premik(x, y, z, c, K) {
    const L = K.front - K.rear, hw = K.sideZ || K.hw, n = sum(x * 5, y * 5, z * 5), n2 = sum(x * 9 + 7, y * 9 + 3, z * 9), lok = 0.35 + 0.65 * sum(x * 1.4 + 2, y * 1.1, z * 1.6 + 5);
    let dx = 0, dy = 0, dz = 0, a, w;
    if ((a = c.spredaj) > 0) { w = sm(1 - (K.front - x) / (L * (0.1 + 0.2 * a))) * lok; dx -= a * w * (0.07 + 0.2 * n); dy += a * w * (n2 - 0.45) * 0.1; dz -= a * w * z * 0.1; }
    if ((a = c.zadaj) > 0) { w = sm(1 - (x - K.rear) / (L * (0.1 + 0.2 * a))) * lok; dx += a * w * (0.07 + 0.2 * n); dy += a * w * (n2 - 0.45) * 0.1; dz -= a * w * z * 0.1; }
    if ((a = c.levo) > 0) { w = sm((-z - 0.5 * hw) / (0.5 * hw)) * lok; dz += a * w * (0.03 + 0.13 * n); dy += a * w * (n2 - 0.5) * 0.05; }
    if ((a = c.desno) > 0) { w = sm((z - 0.5 * hw) / (0.5 * hw)) * lok; dz -= a * w * (0.03 + 0.13 * n); dy += a * w * (n2 - 0.5) * 0.05; }
    if ((a = c.streha) > 0) { const y0 = K.hoodY + 0.1; w = sm((y - y0) / Math.max(0.1, K.top - y0)) * lok; dy -= a * w * (0.05 + 0.2 * n); }
    if (y + dy < K.bottom * 0.8) dy = Math.min(0, K.bottom * 0.8 - y);
    _d[0] = dx; _d[1] = dy; _d[2] = dz; return Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
  }
  // udrtine na eni geometriji (izhodišče shranjeno: brez posnetka je spet cela). rel: matrika mreže glede na avto ali null
  function udri(THREE, geo, c, K, rel, cona) {
    const P = geo.attributes.position, N = geo.attributes.normal, ud = geo.userData;
    if (!ud.gdP) { ud.gdP = P.array.slice(); ud.gdN = N ? N.array.slice() : null; }
    P.array.set(ud.gdP); if (N) N.array.set(ud.gdN);
    if (c) { const a = P.array, nn = N && N.array, v = new THREE.Vector3(), inv = rel ? new THREE.Matrix4().copy(rel).invert() : null;
      // del z oznako cone se udre samo za svojo cono (motor ne gre v kabino zaradi udarca v bok)
      const cc = cona ? { [cona]: c[cona] || 0 } : c;
      for (let i = 0; i < a.length; i += 3) {
        v.set(a[i], a[i + 1], a[i + 2]); if (rel) v.applyMatrix4(rel);
        const m = premik(v.x, v.y, v.z, cc, K); if (m < 1e-4) continue;
        const x = v.x, y = v.y, z = v.z; v.set(x + _d[0], y + _d[1], z + _d[2]); if (inv) v.applyMatrix4(inv); a[i] = v.x; a[i + 1] = v.y; a[i + 2] = v.z;
        if (nn) { const k = Math.min(1, m / 0.05) * 0.9, gx = sum(x * 13, y * 13, z * 13) - 0.5, gy = sum(x * 13 + 5, y * 13, z * 13) - 0.5, gz = sum(x * 13, y * 13 + 5, z * 13) - 0.5;
          let nx = nn[i] + gx * k, ny = nn[i + 1] + gy * k, nz = nn[i + 2] + gz * k; const l = Math.hypot(nx, ny, nz) || 1; nn[i] = nx / l; nn[i + 1] = ny / l; nn[i + 2] = nz / l; } } }
    P.needsUpdate = true; if (N) N.needsUpdate = true; geo.computeBoundingSphere(); if (geo.boundingBox) geo.computeBoundingBox();
  }
  // del osnovnega modela (območje oglišč v eni mreži) skrit: njegovi trikotniki se stisnejo v točko
  function stisni(geo, r) { if (!r) return; const a = geo.attributes.position.array;
    for (const q of [r.o, r.i]) if (q && q[1] > q[0]) { const x = a[q[0] * 3], y = a[q[0] * 3 + 1], z = a[q[0] * 3 + 2]; for (let i = q[0]; i < q[1]; i++) { a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; } } }
  // razpoke na šipi cone: žarki od zunaj zadenejo karoserijo nad pasom, črte ležijo na njej (zvezda in obroči okrog mesta udarca)
  function razpoke(THREE, cv, cona, a) {
    const K = cv.kit, v = cv.v, hw = K.hw + 1.5, y0 = K.hoodY + 0.06, y1 = K.top - 0.05, yc = y0 + (y1 - y0) * 0.55, xc = (K.front + K.rear) / 2 - 0.1, s = cona.length * 3.1;
    const O = new THREE.Vector3(), T = new THREE.Vector3(), D = new THREE.Vector3(), rc = new THREE.Raycaster(), pts = [];
    const side = cona === 'levo' ? -1 : cona === 'desno' ? 1 : 0, ends = cona === 'spredaj' ? 1 : cona === 'zadaj' ? -1 : 0; if (!side && !ends) return null;
    const c0 = (zr(s, 1, 2) - 0.5) * 0.5, c1 = (zr(s, 3, 4) - 0.5) * 0.12;
    const hit = (u, w) => {   // (u: vodoravno po šipi, w: navpično), v metrih od mesta udarca
      if (side) { O.set(xc + c0 + u, yc + c1 + w, side * hw); T.set(O.x, O.y, 0); } else { O.set(ends > 0 ? K.front + 1.5 : K.rear - 1.5, yc + c1 + w, c0 * 0.8 + u); T.set(xc, O.y, O.z); }
      cv.root.updateMatrixWorld(true); v.bodyG.localToWorld(O); v.bodyG.localToWorld(T); rc.set(O, D.copy(T).sub(O).normalize());
      const h = rc.intersectObject(v.body, false)[0]; if (!h) return null; const p = v.bodyG.worldToLocal(h.point.clone());
      if (p.y < y0 || p.y > y1) return null; if (side) p.z += side * 0.004; else p.x += ends * 0.004; p.y += 0.002; return p; };
    const C = hit(0, 0); if (!C) return null;
    const nS = 7 + Math.round(a * 6), R = [0.05, 0.12, 0.2 + 0.12 * a], prev = [];
    for (let j = 0; j < nS; j++) { const t = (j + zr(s, j, 9) * 0.6) / nS * Math.PI * 2; let last = C;
      for (let r = 0; r < R.length; r++) { const rr = R[r] * (0.8 + 0.4 * zr(s, j, r)), p = hit(Math.cos(t) * rr, Math.sin(t) * rr * 0.7); if (!p) break;
        pts.push(last.x, last.y, last.z, p.x, p.y, p.z); if (prev[r] && zr(s, j + 20, r) < 0.55 + 0.3 * a) pts.push(prev[r].x, prev[r].y, prev[r].z, p.x, p.y, p.z); prev[r] = p; last = p; } }
    if (!pts.length) return null;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const m = new THREE.LineBasicMaterial({ color: 0xe9eff3, transparent: true, opacity: 0.85 }); m.userData.own = true; m.clippingPlanes = [cv.clip];
    const l = new THREE.LineSegments(g, m); l.userData.cona = cona; l.renderOrder = 2; if (cv.gd && cv.gd.plast != null) l.layers.set(cv.gd.plast); return l;
  }
  const dirkaOf = (s) => s && typeof s === 'object' && s.dirka && typeof s.dirka === 'object' ? s.dirka : null;
  const NIC4 = () => [0, 0, 0, 0];
  // popravljeno (karoserija): škode ni več, umazanija z dirke ostane (null: ni ostalo nič); oprano: umazanije ni več, škoda ostane
  function popravljeno(s) { const d = dirkaOf(s); if (!d || !(d.k >= 0.005)) return null;
    return { dmg: 0, cona: {}, lost: [], kolesa: NIC4(), praske: 0, dirka: { k: d.k, blato: d.blato || 0, scr: 0, udarci: [], lost: [], luc: NIC4(), okna: NIC4(), wl: 0, roof: 0, dmg: 0, dz: NIC4(), cd: NIC4() } }; }
  function oprano(s) { const d = dirkaOf(s); if (!d) return s || null; if (prazen(s)) return null; return Object.assign({}, s, { dirka: Object.assign({}, d, { k: 0, blato: 0 }) }); }
  // (tudi najrahlejši udarec ali praska z dirke je škoda: Matej 24. 12. 2026, »vidijo tudi manjše praske, udrtine«)
  const prazen = (s) => !s || !(s.dmg > 0.005 || CONE.some(k => s.cona && s.cona[k] > 0.005) || (s.lost && s.lost.length) || (s.kolesa && s.kolesa.some(Boolean)) || s.praske > 0.005 ||
    (dirkaOf(s) && ((Array.isArray(s.dirka.udarci) && s.dirka.udarci.length > 0) || (Array.isArray(s.dirka.udarciP) && s.dirka.udarciP.length > 0) || s.dirka.scr > 0.005 ||
      (Array.isArray(s.dirka.sledi) && s.dirka.sledi.length > 0) || (Array.isArray(s.dirka.strgi) && Math.max(s.dirka.strgi[0], s.dirka.strgi[1]) >= 0.005))));   // (sledi, strgi: sledi udarcev in praske ob boku)
  // posnetek škode na avtu garaže (cv.spec.skoda; brez njega je avto cel)
  function uporabi(THREE, cv) {
    const gd = cv.gd; if (!gd) return; const v = cv.v, K = cv.kit, s = prazen(cv.spec.skoda) ? null : cv.spec.skoda, c = s && s.cona || null;
    // točno stanje z dirke (skoda.dirka, odločitev 4. 12.): osnovni model ga ponovi, kot ga je naredila dirka (Render.garageState); vse je vidno ne glede na način
    const d0 = dirkaOf(cv.spec.skoda), d = d0 && typeof Render !== 'undefined' && Render.garageState ? d0 : null, tocno = !!d || !!gd.dirka, vse = !!d && !!s;
    const lost = s && (vse || nacin !== 'udrtine') ? s.lost || [] : [], kol = s && (vse || nacin !== 'udrtine') ? s.kolesa || [] : [], stek = !!s && (vse || nacin === 'steklo');
    for (const l of gd.crte) { if (l.parent) l.parent.remove(l); l.geometry.dispose(); l.material.dispose(); } gd.crte = [];
    // osnovni model: udrtine, potem skriti deli
    const geo = v.body && v.body.geometry;
    const poS = cv.predSkodo && (s || d || gd.dirka || geo && geo.userData.gdP) ? cv.predSkodo() : null;   // (garaža: odprto se za hip zapre, nova mera šip in vrat šele po škodi, garage3d.js)
    if (geo && geo.attributes.position && geo.userData.gdP && d) udri(THREE, geo, null, K, null, null);
    const RS = typeof Render !== 'undefined' && Render.garageState ? Render.garageState : null;
    let ok = false;   // (ok: posnetek dirke je na avtu; če ga osnovni model ne zna ponoviti, ostane približek po conah)
    if (tocno && RS) { ok = RS(v, d, { m: cv.spec.M, color: cv.spec.color, num: cv.spec.num || 0, stripe: cv.spec.stripe !== false }) !== false && !!d; gd.dirka = !!d; }
    if (d && RS && v.dirtU) v.dirtU.value = umazanija(d, cv.spec.cond);   // (umazanija z dirke povsem enaka: umazanija)
    if (!ok && geo && geo.attributes.position && (s || geo.userData.gdP)) { udri(THREE, geo, c, K, null, null);
      const R = geo.userData.ranges || {};
      for (const ime of lost) { if (LUC[ime] || /^steklo-/.test(ime)) continue; stisni(geo, R[DEL[ime] || ime]); if (ime === 'spojler') stisni(geo, R.spoiler); }
      if (stek) for (const ime of lost) if (LUC[ime]) stisni(geo, R[LUC[ime][1]]); }
    if (poS) poS();
    for (let k = 0; k < cv.wheels.length; k++) { const o = cv.wheels[k].obj; if (!o) continue; if (kol[k]) { if (o.visible) { o.visible = false; gd.skrita[k] = true; } } else if (gd.skrita[k]) { o.visible = true; gd.skrita[k] = false; } }
    if (s && v.scrU && !d) v.scrU.value = Math.max(v.scrU.value, s.praske || 0);
    // podrobni model: po userData.cona in userData.del
    for (const root of gd.obj) { root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
      root.traverse(o => { if (!o.isMesh) return; const u = o.userData, del = u.del || '', kn = /^kolo-(\d)$/.exec(del);
        let skrit = lost.indexOf(del) >= 0 || !!(kn && kol[+kn[1]]); if (!stek && (LUC[del] || /^steklo-/.test(del))) skrit = false;
        o.visible = !skrit && !u.skrito; if (kn || !o.geometry.attributes.position || !(c || o.geometry.userData.gdP)) return;
        const rel = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), id = rel.elements.every((e, i) => Math.abs(e - (i % 5 ? 0 : 1)) < 1e-6);
        udri(THREE, o.geometry, c, K, id ? null : rel, u.cona || null); }); }
    // lastni prikaz avta (neobvezno): userData.skoda(stanje) na vrnjenem objektu, ob vsaki spremembi (dirka, Popravi, pranje)
    for (const root of gd.obj) if (typeof root.userData.skoda === 'function') { try { root.userData.skoda(stanje(cv.spec.skoda)); } catch (e) { if (window.console) console.warn('garaza-detajl ' + cv.M.id + ' skoda: ' + e.message); } }
    const zgorel = !!(vse && d && Array.isArray(d.char) && d.char[3] >= 0.6);   // (izgorel avto: stekla ni več v okvirjih, kot v dirki; brez razpok)
    // (točno stanje z dirke ima svoja stekla (Render.updateParts): narisane razpoke so samo za približek po conah, P1 1. 1. 2027)
    const brezS = !!(typeof Core !== 'undefined' && Core.panesOf && !Core.panesOf(cv.M).length);   // (vozilo brez stekla, Core.PANE: razpok ni kam risati; K219)
    if (stek && !ok && !zgorel && !brezS) for (const cona of ['spredaj', 'zadaj', 'levo', 'desno']) { const a = Math.max(c && c[cona] || 0, lost.indexOf('steklo-' + cona) >= 0 ? 0.7 : 0);
      if (a >= 0.45) { const l = razpoke(THREE, cv, cona, a); if (l) { v.bodyG.add(l); gd.crte.push(l); } } }
    gd.stanje = s || d ? { nacin: vse ? 'dirka' : nacin, udrtine: !!s, skriti: lost.slice(), kolesa: kol.map(Boolean), razpoke: gd.crte.length, udarci: d ? (d.udarci || []).length : 0, umazanija: d ? d.k : null } : null;
  }

  /* ---------- avto garaže ---------- */
  // dodaj(THREE, cv, { plast, kakovost, koNalozeno }): cv je avto garaže (js/garage3d.js makeCar). Najprej pokaže škodo na osnovnem modelu,
  // potem naloži podrobni model (če je v seznamu) in ga doda: deli 'kolo-N' ob kolesa (v.grp), vse drugo na karoserijo (v.bodyG)
  function dodaj(THREE, cv, o) {
    o = o || {}; cv.gd = { ziv: true, obj: [], crte: [], skrita: [], plast: o.plast, stanje: null, detajl: false };
    uporabi(THREE, cv);
    nalozi(cv.M.id, (fn) => {
      const gd = cv.gd; if (!fn || !gd || !gd.ziv) return; let G = null;
      try { G = fn(THREE, { car: definicija(cv.M.id) || cv.M, skoda: cv.spec.skoda || null, stanje: stanje(cv.spec.skoda), kakovost: o.kakovost || 'visoka', deli: cv.spec.deli || null }); } catch (e) { if (window.console) console.warn('garaza-detajl ' + cv.M.id + ': ' + e.message); return; }
      if (!G || !G.isObject3D) return;
      const W = new THREE.Group(); W.userData.mats = G.userData.mats; G.userData.mats = null;
      for (const ch of G.children.slice()) if (/^kolo-\d$/.test(ch.userData.del || '')) W.add(ch);
      const seen = new Set(W.userData.mats || []);
      for (const R of [G, W]) R.traverse(x => { if (x.material) { seen.add(x.material); if (o.plast != null) x.layers.set(o.plast); } });
      seen.forEach(m => { m.userData.own = true; if (!m.clippingPlanes || !m.clippingPlanes.length) m.clippingPlanes = [cv.clip]; });
      W.userData.mats = Array.from(seen); cv.v.bodyG.add(G); cv.v.grp.add(W); gd.obj = [G, W]; gd.detajl = true;
      gd.stevilke = stej(gd.obj);
      uporabi(THREE, cv); if (o.koNalozeno) o.koNalozeno(cv);
    });
  }
  // definicija avta iz js/cars/<id>.js (phys: a, b, rw, wid …), kot jo pozna jedro
  function definicija(id) { const L = typeof Core !== 'undefined' && Core.MODELS || []; for (let i = 0; i < L.length; i++) if (L[i] && L[i].id === id) return L[i]; return null; }
  function stej(L) { let klici = 0, oglisca = 0; for (const R of L) R.traverse(x => { if (x.isMesh || x.isLine) { klici++; oglisca += x.geometry.attributes.position.count; } }); return { klici, oglisca }; }
  function odstrani(cv) {
    const gd = cv && cv.gd; if (!gd) return; gd.ziv = false;
    for (const l of gd.crte) { if (l.parent) l.parent.remove(l); l.geometry.dispose(); l.material.dispose(); }
    for (const R of gd.obj) { R.traverse(x => { if (x.geometry) x.geometry.dispose(); }); for (const m of R.userData.mats || []) m.dispose(); if (R.parent) R.parent.remove(R); }
    gd.obj = []; gd.crte = []; cv.gd = null;
  }
  // nov posnetek (ali null: popravljeno) na avtu, ki stoji v garaži
  // umazanija v garaži povsem enaka kot na dirki (Matej 5. 12. 2026: »prenesi vse poškodbe in umazanije povsem enake«): s posnetkom dirke
  // njegova vrednost brez preračunavanja; brez posnetka (samo obraba iz cond) prah ceste kot doslej; opran: nič
  function umazanija(d, cond) { const cl = (x) => Math.max(0, Math.min(1, +x || 0)); return d ? cl(d.k) : (1 - cl(cond && Number.isFinite(+cond.clean) ? cond.clean : 1)) * 0.75; }
  // stanje avta za datoteko avta (ctx.stanje in klic userData.skoda): isto, kar kaže osnova, v eni obliki; brez posnetka je avto cel.
  // Samo branje (kopije): cel, dmg, cona, deli (vsi manjkajoči deli, tudi stekla in luči), manjka(ime), kolesa, praske, umazanija, blato, streha, udarci
  function stanje(s) {
    const d = dirkaOf(s), p = prazen(s), c = !p && s.cona || {}, n1 = (x) => Math.max(0, Math.min(1, +x || 0)), deli = p ? [] : (s.lost || []).slice();
    const cona = {}; for (const k of CONE) cona[k] = n1(c[k]);
    return { cel: p, dmg: p ? 0 : n1(s.dmg), cona, deli, manjka: (ime) => deli.indexOf(ime) >= 0, kolesa: [0, 1, 2, 3].map(k => !p && !!(s.kolesa && s.kolesa[k])),
      praske: p ? 0 : n1(d ? d.scr : s.praske), umazanija: d ? n1(d.k) : 0, blato: d ? n1(d.blato) : 0, saje: !p && d && Array.isArray(d.char) ? n1(d.char[3]) : 0, streha: p ? 0 : n1(d ? d.roof : c.streha),
      udarci: !p && d && Array.isArray(d.udarci) ? d.udarci.map(u => ({ lx: +u.lx || 0, lz: +u.lz || 0, amt: +u.amt || 0, streha: !!u.top })) : [] };
  }
  function skoda(THREE, cv, s) { if (!cv || !cv.gd) return; cv.spec.skoda = s || null; uporabi(THREE, cv); }
  window.GarazaOsnova = { CONE, DEL, NACINI, get nacin() { return nacin; }, set nacin(n) { if (NACINI.indexOf(n) >= 0) nacin = n; }, ima, nalozi, zdruzi, gradnik, dodaj, odstrani, skoda, uporabi, prazen, popravljeno, oprano, dirkaOf, stanje, stej, umazanija };
})();
