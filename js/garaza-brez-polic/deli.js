/* PREDLOG (garaza-brez-polic.html): deli na avtu – kaj je pod prstom, obris dela, slike, cene, poskus na avtu in nakup.
   Vse gre skozi pravo garažo (js/garage3d.js, js/garage.js): denar, vgrajeni deli in shranjevanje so njeni. */
const POSKUS = {};
(function wait() {
  'use strict';
  // (window.__garage and the car come while the garage starts)
  if (!(window.__garage && Garage3D.ready && Garage3D.cur && Garage3D.cur.root && Garage3D.cur.root.parent && document.readyState !== 'loading')) { setTimeout(wait, 40); return; }
  const G = Garage3D, W = window.__garage, T = THREE, D = G._dbg, S = W.S, EL = GarageShop.EL, $ = (id) => document.getElementById(id);
  const V = document.documentElement.dataset.brezpolic || '1', B = window.BREZPOLIC;
  const P = Object.assign(POSKUS, { V, G, W, T, D, S, EL, before: [], after: [], room: null, home: null, ready: false });
  const car = () => S.cars[S.car], nm = (p) => Lang.L ? Lang.L(p) : p[0];
  P.car = car; P.nm = nm;
  const table = () => G.cur && G.cur.root && G.cur.root.parent;
  P.table = table; P.add = (o) => { G.scene.add(o); return o; };

  /* ---------------- the light ---------------- */
  // the garage's four lights set for the trial's room (o: { nebo, tla, amb, kljuc, kljucM, kljucSmer, polnilo, polniloM, rob, robM })
  function lights(o) {
    const L = G.scene.children.filter(x => x.isLight), hemi = L.find(x => x.isHemisphereLight), key = D.keyLight, rest = L.filter(x => x.isDirectionalLight && x !== key);
    hemi.color.set(o.nebo); hemi.groundColor.set(o.tla); hemi.intensity = o.amb;
    key.color.set(o.kljuc); key.intensity = o.kljucM; key.target.userData.luc = 1;
    const c = P.mid; key.target.position.copy(c); key.position.set(o.kljucSmer[0], o.kljucSmer[1], o.kljucSmer[2]).normalize().multiplyScalar(14).add(c);
    const sc = key.shadow.camera, r = o.sencaR || 6; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 2; sc.far = 30; sc.updateProjectionMatrix(); key.shadow.radius = o.sencaMehko || 4;
    // (the fill is a half-dome from its side, not a lamp: it brightens the car's flank and leaves no white spot on the nose's round corner)
    if (rest[0]) { rest[0].intensity = 0; rest[0].visible = false; }
    const fill = new T.HemisphereLight(o.polnilo, 0x000000, o.polniloM * 0.7); fill.position.set(...(o.polniloSmer || [0, 1, 0])); G.scene.add(fill);
    // (and it goes round with the camera: the car is as clear from behind as from the front)
    P.before.push(() => { const p = G.camera.position, a = Math.atan2(p.x - c.x, p.z - c.z) + 0.5; fill.position.set(Math.sin(a) * 6, 1.6, Math.cos(a) * 6); });
    if (rest[1]) { rest[1].color.set(o.rob); rest[1].intensity = o.robM; if (o.robSmer) rest[1].position.set(...o.robSmer); }
    // (the glint in the paint: today it comes from the hall's sunny right door; here from the room's own light, `blesk` its strength, `bleskSmer` its side)
    const gl = Render.garageLight, d = new T.Vector3(...(o.bleskSmer || o.kljucSmer)), q = (o.blesk == null ? 0.15 : o.blesk) / 0.3; Render.garageLight = (x, c, k, e) => gl(d, o.bleskBarva || o.kljuc, k * q, e); Render.garageLight(null, 0, 0.3, 0xffffff);
  }

  /* ---------------- the car's reflections: the trial's room drawn into the garage's cube ---------------- */
  P.cube = () => {
    const rts = window.__kocke || [], ms = G.cur && G.cur.mats ? [...G.cur.mats.values()] : [], rt = rts.find(r => ms.some(m => m && m.envMap === r.texture)) || rts[0]; if (!rt) return false;
    const cc = new T.CubeCamera(0.2, 300, rt), tt = table(); cc.position.set(P.mid.x, 0.9, P.mid.z); G.scene.add(cc); cc.updateMatrixWorld(true);
    const u = P.tla && P.tla.material.userData.u, k = u && u.uK.value; if (u) u.uK.value = 0; if (tt) tt.visible = false; if (P.room.zaKocko) P.room.zaKocko(true);
    cc.update(G.renderer, G.scene); if (P.room.zaKocko) P.room.zaKocko(false); if (tt) tt.visible = true; if (u) u.uK.value = k; G.scene.remove(cc); return true;
  };

  // (avtov okvir in velikost slike; kamera je v kamera.js)
  const _d = new T.Vector3(), scr = () => { const c = G.renderer.domElement; return [c.clientWidth, c.clientHeight]; };
  P.carBox = () => B.K.avto(); P.moving = () => B.K.gre();
  const _v = new T.Vector3();
  P.scr = scr;
  P.toScreen = (p) => { const c = G.renderer.domElement; _v.copy(p).project(G.camera); return [(_v.x * 0.5 + 0.5) * c.clientWidth, (0.5 - _v.y * 0.5) * c.clientHeight, _v.z]; };

  /* ---------------- the points of the parts on the car (the pins): a ray down or from the side onto the car's own shape ---------------- */
  const _r = new T.Raycaster(), box = new T.Box3();
  P.points = () => {
    const cv = G.cur, g = cv.v.grp, o = {}; cv.root.updateMatrixWorld(true); const b = P.carBox(), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
    const ms = []; g.traverseVisible(m => { if (m.isMesh && m.geometry && m.geometry.attributes.position) ms.push(m); });   // (no sprites: their ray needs the camera)
    const ray = (x, y, z, dx, dy, dz) => { _r.set(new T.Vector3(x, y, z), new T.Vector3(dx, dy, dz)); const h = _r.intersectObjects(ms, false)[0]; return h ? h.point.clone() : null; };
    const pt = (p, x, y, z, nx, ny, nz) => ({ p: p || new T.Vector3(x, y, z), n: new T.Vector3(nx, ny, nz).normalize() }), X = (k) => c.x + k * s.x;
    const top = (k, z) => pt(ray(X(k), b.max.y + 3, c.z + (z || 0) * s.z, 0, -1, 0), X(k), b.max.y, c.z, 0, 1, 0);
    const side = (k, h, q) => pt(ray(X(k), b.max.y * h, c.z + q * 4, 0, 0, -q), X(k), b.max.y * h, c.z + q * s.z / 2, 0, 0, q);
    o.hauba = top(0.3); o.streha = top(-0.1); o.prtljaznik = top(-0.42); o.krilo = top(-0.47);
    for (const [k, q] of [['D', 1], ['L', -1]]) { o['vrata' + k] = side(0, 0.5, q); o['steklo' + k] = side(-0.02, 0.84, q); o['prag' + k] = side(0, 0.2, q); }
    o.spredaj = pt(ray(b.max.x + 4, b.max.y * 0.4, c.z, -1, 0, 0), b.max.x, b.max.y * 0.4, c.z, 1, 0, 0); o.zadaj = pt(ray(b.min.x - 4, b.max.y * 0.45, c.z, 1, 0, 0), b.min.x, b.max.y * 0.45, c.z, -1, 0, 0);
    o.lucD = pt(ray(b.max.x + 4, b.max.y * 0.5, c.z + s.z * 0.34, -1, 0, 0), b.max.x, b.max.y * 0.5, c.z + s.z * 0.34, 1, 0, 0.15); o.lucL = pt(ray(b.max.x + 4, b.max.y * 0.5, c.z - s.z * 0.34, -1, 0, 0), b.max.x, b.max.y * 0.5, c.z - s.z * 0.34, 1, 0, -0.15);
    o.kolesa = cv.wheels.map(w => { const q = Math.sign(w.z) || 1; return { p: g.localToWorld(new T.Vector3(w.x, w.y, w.z + q * (w.wd || 0.2) / 2)), n: new T.Vector3(0, 0, q), spredaj: w.x > 0, r: w.r }; });
    // (where the hardest hit landed: the name »repair« hangs there)
    const ud = cv.spec.skoda && cv.spec.skoda.dirka && cv.spec.skoda.dirka.udarci;
    if (ud && ud.length) { const u = ud.reduce((a, e) => e.amt > a.amt ? e : a), q = g.localToWorld(new T.Vector3(u.lz, b.max.y * 0.42, u.lx)), bok = Math.abs(u.lz) < 0.34 * s.x, k = Math.sign(bok ? u.lx : u.lz) || 1;
      o.skoda = bok ? pt(ray(q.x, q.y, c.z + k * 4, 0, 0, -k), q.x, q.y, q.z, 0, 0, k) : pt(ray(c.x + k * 5, q.y, q.z, -k, 0, 0), q.x, q.y, q.z, k, 0, 0); }
    o.box = b; return o;
  };
  // is the point turned to the camera (and by how much)
  P.faces = (q) => _d.copy(G.camera.position).sub(q.p).normalize().dot(q.n);

  /* ---------------- the parts: names, options, prices, pictures ---------------- */
  const deli = (parts) => { const o = {}; for (const e in parts) o[e] = parts[e][0] * 4 + parts[e][1] + 1; return o; };
  // (the paint: the garage's sixteen colours, free, as it has them; its number is the colour's)
  const BARVE = [[0xd81f2a, 'Rdeča'], [0xf5f5f0, 'Bela'], [0x1c5fd6, 'Modra'], [0xf2c230, 'Rumena'], [0x5c6168, 'Grafitna'], [0x2fa84f, 'Zelena'], [0xff7a1a, 'Oranžna'], [0x8e3bd6, 'Vijolična'],
    [0xb8bcc2, 'Srebrna'], [0x7d8288, 'Siva'], [0x4a78b5, 'Srednje modra'], [0xa83248, 'Bordo'], [0x1fb5b0, 'Turkizna'], [0xf06aa8, 'Roza'], [0xa6d62b, 'Limeta'], [0xb07a3c, 'Bronasta']];
  const has = (el) => { if (el === 'barva') return car().color; const v = car().parts[el]; return v ? v[0] * 4 + v[1] + 1 : 0; };   // (0: as it came from the factory)
  P.has = has; P.ime = (el) => nm(EL[el].n); P.eur = (n) => Lang.eur ? Lang.eur(n) : n + ' 🪙'; P.num = (n) => Lang.thou ? Lang.thou(n) : String(n);
  // številke avta, ki jih danes kažejo zasloni na sprednji polici (isti izračun kot js/garage-videz.js, numsOf): hitrost, oprijem, moč, masa
  P.stevilke = () => {
    const M = G.cur && G.cur.M; if (!M) return []; const A = Core.ARC && (Core.ARC[M.id] || Core.ARC.kaze), g = M.gears && M.gears.length ? Math.min(...M.gears) : 0;
    const v = g && M.final > 0 && M.redline > 0 && M.rw > 0 ? M.redline / (g * M.final) * Math.PI / 30 * M.rw * 3.6 : 0, o = A ? 10 * (6.5 + 17 * (A.amax * (1 + (M.aero || 0) * 1111) - 1.72)) : 50;
    return [[Math.round(v), 'km/h'], [Math.max(1, Math.min(100, Math.round(o))), 'oprijem'], [Math.round(M.kw || 0), 'kW'], [Math.round(M.mass || 0), 'kg']];
  };
  P.owns = (el, k) => k === 0 || el === 'barva' || !!(car().have && car().have[el] && car().have[el].includes(k)) || has(el) === k;
  P.options = (el) => { if (el === 'barva') return BARVE.map((b, k) => ({ k, ime: b[1], cena: 0, barva: '#' + b[0].toString(16).padStart(6, '0') })); const o = [{ k: 0, ime: 'Serijsko', cena: 0 }]; EL[el].c.forEach((tab, t) => tab[1].forEach((x, j) => o.push({ k: t * 4 + j + 1, t, j, vrsta: nm(tab[0]), ime: nm(x[0]), cena: W.price(el, t, j) }))); return o; };
  const pics = new Map();
  // (the car's own part: the garage draws it only for a car without a kit, from the whole car; a kit's stock part asked the same way)
  const serijski = (M) => { let x = 0; return new Proxy(M, { get: (t, p) => p === 'kit' && !x++ ? false : t[p] }); };
  // the part's picture, kept by car, part and colour: the garage's own drawer of pictures; the drawn ones (risbe.js) where it has none; a
  // kit's stock wheel on its own rim (as the nuts' picture has it)
  const NA_KOLESU = ['platisca', 'celjusti', 'zavore', 'matice', 'dim_gum', 'vzmeti', 'amortizerji', 'stabilizatorji'];
  P.pic = (el, k, cb, vrsta) => {
    if (k && RISBE[el]) { cb(RISBE[el]((k - 1) >> 2, (k - 1) & 3, G.cur.spec.color)); return; }
    if (!k && G.cur.M.kit && NA_KOLESU.includes(el)) { el = 'matice'; k = 1; }
    const cv = G.cur, key = S.car + '|' + el + '|' + k + '|' + cv.spec.color, q = pics.get(key); if (q && q.u) { cb(q.u); return; } if (q) { q.w.push(cb); return; }
    const it = { u: null, w: [cb] }; pics.set(key, it);
    try { G.work(G.partThumbG(k ? cv.M : serijski(cv.M), el, k, cv.spec.color), vrsta || 1, (u) => { it.u = u; it.w.forEach(f => f(u)); it.w = []; }); } catch (e) { pics.delete(key); }
  };

  /* ---------------- the preview on the car and the buying ---------------- */
  let shown = null;   // ({ el, k }: what the car wears now for show)
  P.shown = () => shown;
  P.preview = (el, k, then) => {
    const c = car(), sp = Object.assign({}, G.cur.spec), pr = Object.assign({}, c.parts); if (el === 'barva') sp.color = BARVE[k][0]; else if (k) pr[el] = [(k - 1) >> 2, (k - 1) & 3]; else delete pr[el];
    sp.deli = deli(pr); sp.upg = W.levels(pr); shown = k === has(el) ? null : { el, k }; G.partsPreview(shown ? sp : null, el, then); G.redraw();
  };
  P.unpreview = () => { if (!shown) return; shown = null; G.partsPreview(null); G.redraw(); };
  P.price = (el, k) => P.owns(el, k) ? 0 : W.price(el, (k - 1) >> 2, (k - 1) & 3);
  // bought (or put on, if owned) through the garage's own menu: the money, the parts and what is saved are the game's
  P.buy = (el, k) => {
    const p = P.price(el, k); if (p > S.money) return false; W.longFit = false; shown = null;
    if (el === 'barva') { W.paintNow(k); return true; } if (!k) { W.fit(el, null); return true; }
    W.openMenu({ el, sel: [(k - 1) >> 2, (k - 1) & 3] }); if (!W.menu) return false; W.buyMenu(); if (W.menu) { W.closeMenu(); return false; } return true;
  };

  /* ---------------- the tap on the car ---------------- */
  const PART = { 'car:win': 'zatemnitev', 'car:wheel': 'platisca', 'car:hood': 'hauba', 'car:door': 'vrata', 'car:trunk': 'prtljaznik' };
  // a tap opens the big thing under the finger: the whole wheel, the pane, the panel; the small things on it are the chips beside it
  const MALI = { gume: 1, celjusti: 1, zavore: 1, dim_gum: 1, matice: 1, amortizerji: 1, vzmeti: 1, nalepke: 1, zamasek: 1, luc_pod_avtom: 1, stabilizatorji: 1, auspuh: 1 }, zarek = new T.Raycaster();
  const steklo = (x, y) => {   // (the panes are part of the body's mesh: told by their dark vertex colour, above the belt line)
    const [w, h] = scr(), ms = []; zarek.setFromCamera(new T.Vector2(x / w * 2 - 1, 1 - y / h * 2), G.camera); G.cur.root.traverse((o) => { if (o.isMesh && o.visible && (o.layers.mask & 1) && o.renderOrder !== 1e6 && o.geometry.attributes.color) ms.push(o); });
    const q = zarek.intersectObjects(ms, false)[0]; if (!q || !q.face) return false; const c = q.object.geometry.attributes.color, i = q.face.a, b = P.carBox();
    return q.point.y > b.min.y + (b.max.y - b.min.y) * 0.58 && c.getX(i) * 0.3 + c.getY(i) * 0.6 + c.getZ(i) * 0.1 < 0.17; };
  // (a finger just beside the car: the nearest part within 24 px)
  const zadetek = (x, y) => { for (const r of [0, 12, 24]) for (let i = 0; i < (r ? 8 : 1); i++) { const a = x + r * Math.cos(i * Math.PI / 4), b = y + r * Math.sin(i * Math.PI / 4), h = G.pick(a, b); if (h && h.kind === 'car') return [h, a, b]; } return null; };
  P.partAt = (x, y) => { const z = zadetek(x, y); if (!z) return null; const h = z[0]; x = z[1]; y = z[2]; let el = h.el || PART[h.key]; const yes = (e) => EL[e] && W.shows(e, S.car);
    if (!el && steklo(x, y)) el = 'zatemnitev';
    if (MALI[el]) { const k = P.points().kolesa.find((k) => { const a = P.toScreen(k.p), u = P.toScreen(k.p.clone().add(new T.Vector3(0, k.r, 0))); return P.faces(k) > 0 && Math.hypot(a[0] - x, a[1] - y) < 1.35 * Math.hypot(a[0] - u[0], a[1] - u[1]); });
      el = k ? 'platisca' : el === 'auspuh' && P.faces(P.points().zadaj) > 0.1 ? el : el === 'stabilizatorji' || el === 'luc_pod_avtom' ? 'aero' : 'barva'; }
    return el && yes(el) ? { el, part: h.el === el || PART[h.key] === el ? h.part : null, lamp: h.lamp } : { el: 'barva', part: null }; };
  const KAZE = {}; for (const e of ['gume', 'zavore', 'celjusti', 'matice', 'dim_gum', 'vzmeti', 'amortizerji', 'stabilizatorji', 'lovilci_blata']) KAZE[e] = 'platisca'; for (const e of ['filter_zraka', 'turbo', 'cip', 'akumulator', 'zamasek']) KAZE[e] = 'hauba';   // (what sits in the wheel or under the bonnet: the wheel, the bonnet is outlined)
  // (a wheel is outlined by its face, a round disc that itself draws nothing: the tyre's inner side, seen under the car's edge, put a step in the ring; its middle stands out, so the hub does not make a hole in it)
  const KROG = new T.CircleGeometry(1, 56); KROG.attributes.position.setZ(0, 0.36); const NIC = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), krogi = [];
  const krog = (k, i) => { const m = krogi[i] || (krogi[i] = new T.Mesh(KROG, NIC)), r = G.cur.root; m.raycast = () => {}; m.visible = m.userData.on = true; m.scale.set(k.r, k.r, k.r * k.n.z); m.position.copy(r.worldToLocal(k.p.clone().addScaledVector(k.n, 0.004))); r.add(m); return m; };
  // (a disc whose face looks away from the camera is hidden; also while the player turns the camera)
  const v0 = new T.Vector3(), v1 = new T.Vector3(); const vidna = () => { let d = false; for (const m of krogi) if (m && m.userData.on) { m.updateWorldMatrix(true, false); v0.set(0, 0, 0).applyMatrix4(m.matrixWorld); v1.set(0, 0, 1).applyMatrix4(m.matrixWorld).sub(v0); const v = v1.dot(v0.multiplyScalar(-1).add(G.camera.position)) > 0; if (m.visible !== v) { m.visible = v; d = true; } } if (d) G.redraw(); };
  P.before.push(vidna);
  P.mark = (el, on, x) => { for (const m of krogi) if (m) m.visible = m.userData.on = false; if (!on) { G.markOff(); G.redraw(); return; } const keys = ['car:el:' + el], cv = G.cur, all = cv.wheels, kol = P.points().kolesa;
    // (the wheels on the car's far side, seen under it, are not outlined: vidna)
    if (all && (KAZE[el] || el) === 'platisca') { cv.wheels = all.map((w, i) => Object.assign({}, w, { obj: krog(kol[i], i) })); vidna(); }
    G.mark('car:el', keys, true, Object.assign({ el: KAZE[el] || el, part: null }, el === 'zatemnitev' ? { part: 'doorR', win: true } : null, x)); G.redraw(); cv.wheels = all; };   // (the panes: the door's own glass, on the side all the views show)
  // the middle of a small part (a mirror, a lamp) on the side of the car that is seen, null for a big one: the garage marks the part, its
  // shapes are measured (on: it is marked already, the mark stays)
  const sred = new Map();
  P.middle = (el, on, side) => {
    if (KAZE[el] || el === 'barva') return null; const z = side || (G.camera.position.z > P.mid.z ? 1 : -1), key = S.car + '|' + el + '|' + z; if (sred.has(key)) return sred.get(key);
    if (!on) P.mark(el, true); const r = G.cur.root, b = new T.Box3(), v = new T.Vector3(); r.updateMatrixWorld(true);
    r.traverse((o) => { if (o.renderOrder !== 1e6 || o.userData.lit !== true || !o.geometry) return; const A = o.geometry.attributes.position, I = o.geometry.index, d = o.geometry.drawRange, e = Math.min(d.start + d.count, I ? I.count : A.count);
      for (let i = d.start; i < e; i++) { v.fromBufferAttribute(A, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld); if ((v.z - P.mid.z) * z > 0.1) b.expandByPoint(v); } });
    if (!on) P.mark(null, false); b.getSize(v); const m = b.isEmpty() || Math.max(v.x, v.y, v.z) > 0.9 ? null : b.getCenter(new T.Vector3()); sred.set(key, m); return m;
  };

  /* ---------------- start ---------------- */
  // (where the car's nose points in the room: the views are said from it)
  const nose = () => { const d = new T.Vector3(); G.cur.root.updateMatrixWorld(true); d.setFromMatrixColumn(G.cur.v.grp.matrixWorld, 0); return Math.atan2(d.x, d.z); };
  const f0 = G.frame;
  G.frame = function (dt, nd) { if (P.ready) { for (const h of P.before) h(dt); } const r = f0.call(G, dt, nd); if (P.ready) for (const h of P.after) h(dt); return r; };
  // (the garage's bluish film over a marked part is not drawn: the new part shows its own colour)
  P.before.push(() => { const r = G.cur && G.cur.root; if (r && !P.room.danes) r.traverse((o) => { if (o.renderOrder === 1e6 && o.userData.lit === true && o.material && o.material.visible) o.material.visible = false; }); });
  // the marked part in the look's own way (js/garage3d.js, obrisPass): the ring's colour and width, its glow, the thin white line inside it,
  // how dark the rest of the picture gets
  function marking(m) {
    const f = m.fragmentShader; if (!f || f.indexOf('gl = (1.0 - m) * (1.0 - b) * g') < 0) return; const r = P.room, n = (x) => Number(x).toFixed(3);
    m.fragmentShader = f.replace(/v = 0\.\d+ \*/, 'v = ' + n(r.zatemni) + ' *').replace('vec3(0.18, 0.63, 0.97)', 'vec3(' + r.obris.map(n).join(', ') + ')').replace('p(d * 2.9)', 'p(d * ' + n(r.debel || 2.9) + ')')
      .replace('g / 12.0 * 0.55', (r.sojR > 12 ? 'pow(g / 12.0, 1.6) * ' : 'g / 12.0 * ') + n(r.soj == null ? 0.55 : r.soj)).replace('p(d * 7.0)', r.sojR > 12 ? '0.5 * (p(d * ' + n(r.sojR) + ') + p(d * ' + n(r.sojR * 0.5) + '))' : 'p(d * ' + n(r.sojR || 7) + ')').replace('float w = m *', 'float w = ' + n(r.notri == null ? 1 : r.notri) + ' * m *')
      .replace('(1.0 - min(1.0, r * 2.0));', '(1.0 - min(1.0, r * 2.0)) + ' + n(r.zatemniAvto || 0) + ' * min(1.0, r * 2.0) * (1.0 - m);')
      // (a thin gap inside the part, the part on nearly every side of it: no ring, no glow; `tancica`: the room behind a light veil instead of a dark one)
      .replace('smoothstep(0.85, 0.95, f / 12.0)', 'smoothstep(0.7, 0.82, f / 12.0)').replace('gl = (1.0 - m) *', 'gl = (1.0 - smoothstep(0.7, 0.82, f / 12.0)) * (1.0 - m) *')
      .replace('vec4(c * o,', r.sojTemen ? 'vec4(c * max(w, bl),' : 'vec4(c * o,').replace(/vec4\((c \* (?:o|max\(w, bl\))),/, r.tancica ? 'vec4($1 + vec3(' + r.tancica.map(n).join(', ') + ') * v * (1.0 - o),' : 'vec4($1,'); m.needsUpdate = true;
  }
  function start() {
    const tt = table(); P.mid = new T.Vector3(tt.position.x, 0, tt.position.z); P.nose = nose(); P.tt = tt;
    G.shift(0, 1); G.shift = G.drop = () => {};   // (slika se za stari meni ne premika)
    P.room = B.soba(P); if (!P.room.danes) { (window.__materiali || []).forEach(marking); window.__naMaterial = marking; }
    if (P.room.luci) lights(P.room.luci); if (P.room.ozadje != null) G.scene.background = new T.Color(P.room.ozadje);
    // (zadnji prehod slike: vinjeta, svetlost in sij različice)
    const po = D.post; if (po && po.vol && po.vol.k) po.vol.k.set(0, 0); const u = po && po.comp && po.comp.uniforms;
    if (u) {
      if (P.room.vinjeta != null) { po.comp.fragmentShader = po.comp.fragmentShader.replace('1.0 - 0.44 * dot(q, q)', '1.0 - ' + P.room.vinjeta.toFixed(2) + ' * dot(q, q)'); po.comp.needsUpdate = true; }
      if (P.room.svetlost) Object.defineProperty(u.uExpo, 'value', { get: () => P.room.svetlost, set() {}, configurable: true });
      if (P.room.sij != null && u.uBloom) Object.defineProperty(u.uBloom, 'value', { get: () => P.room.sij, set() {}, configurable: true });
    }
    ogrej(); P.ready = true; B.K.glej(null, 0); P.cube(); G.redraw(); P.meni = MENI(P); document.documentElement.classList.add('bp-je');
  }
  // no stutter at the change of a car: today's garage builds the two neighbours ahead, but their shaders are made only at the tap (one long
  // frame). Here a car built ahead is drawn once, as soon as the garage stands still, by a camera of its own into the garage's own buffer (never shown)
  function ogrej() {
    const topli = new WeakSet(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200), c = new T.Vector3(), d = new T.Vector3(); let mir = 0;
    P.after.push((dt) => {
      const n = B.n, R = n.renderer; mir = G.busy || P.moving() || n.user.drag || Math.abs(n.user.vy) > 0.02 ? 0 : mir + dt;
      const e = mir > 0.35 && n.AHEAD.L.find((x) => !topli.has(x.cv)); if (!e || !n.cur) return;
      topli.add(e.cv); mir = 0; const r = e.cv.root, on = n.cur.root.visible;
      n.camera.getWorldDirection(d); c.set(0, 0.6, 0).applyMatrix4(n.tt.matrixWorld); cam.position.copy(c).addScaledVector(d, -16); cam.lookAt(c); cam.layers.mask = n.camera.layers.mask; cam.updateMatrixWorld();
      n.cur.root.visible = false; n.tt.add(r); R.shadowMap.needsUpdate = false;
      try { R.compile(n.scene, n.camera); if (n.POST.on && n.POST.rt) R.setRenderTarget(n.POST.rt); R.render(n.scene, cam); } finally { R.setRenderTarget(null); n.tt.remove(r); n.cur.root.visible = on; }
      P.ogreti = (P.ogreti || 0) + 1;
    });
  }
  start();
})();
