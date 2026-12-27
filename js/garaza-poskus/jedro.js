/* PREDLOG (27. 12. 2026): three looks of the garage (garaza-poskus.html?razlicica=a|b|c), a trial only: the game's garage is not touched.
   This file: what the three share: the old room put away, the trial's own room, light, view and reflections, the tap on the car, the
   parts with their pictures and prices, the preview on the car and the buying. All of it through window.__garage and Garage3D. */
const POSKUS = {};
(function wait() {
  'use strict';
  // (window.__garage and the car come while the garage starts)
  if (!(window.__garage && Garage3D.ready && Garage3D.cur && Garage3D.cur.root && Garage3D.cur.root.parent && document.readyState !== 'loading')) { setTimeout(wait, 40); return; }
  const G = Garage3D, W = window.__garage, T = THREE, D = G._dbg, S = W.S, EL = GarageShop.EL, $ = (id) => document.getElementById(id);
  const V = document.documentElement.dataset.poskus || 'a';
  const P = Object.assign(POSKUS, { V, G, W, T, D, S, EL, before: [], after: [], room: null, home: null, ready: false });
  const car = () => S.cars[S.car], nm = (p) => Lang.L ? Lang.L(p) : p[0];
  P.car = car; P.nm = nm;

  /* ---------------- the old room put away ---------------- */
  // (one unseen group for everything that is not the car, a light or the trial's: also what the garage adds later (its shows' tools))
  const old = new T.Group(); old.name = 'stara-garaza'; old.visible = false;
  const mine = new Set([old]);
  const table = () => G.cur && G.cur.root && G.cur.root.parent;
  P.add = (o) => { mine.add(o); G.scene.add(o); return o; };
  function sweep() {
    const sc = G.scene, tt = table(), ch = sc.children;
    for (let i = ch.length - 1; i >= 0; i--) { const o = ch[i]; if (mine.has(o) || o === tt || o.isLight || o.userData.luc) continue; old.add(o); }
  }
  P.old = old; P.table = table;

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
    if (rest[1]) { rest[1].color.set(o.rob); rest[1].intensity = o.robM; if (o.robSmer) rest[1].position.set(...o.robSmer); }
    // (the glint in the paint: today it comes from the hall's sunny right door; here from the room's own light, `blesk` its strength, `bleskSmer` its side)
    const gl = Render.garageLight, d = new T.Vector3(...(o.bleskSmer || o.kljucSmer)), q = (o.blesk == null ? 0.15 : o.blesk) / 0.3; Render.garageLight = (x, c, k, e) => gl(d, o.bleskBarva || o.kljuc, k * q, e); Render.garageLight(null, 0, 0.3, 0xffffff);
  }

  /* ---------------- the floor with the car's mirror ---------------- */
  // (the garage draws the room mirrored each frame (REF); o: { barva, map, sirina, odsev 0..1, mehko, visina: how fast it fades with height, najmanj: how much of it is seen from above, zbledi: [r0, r1, colour] })
  P.floor = (o) => {
    const R = D.REF, m = new T.MeshPhongMaterial({ color: o.barva, map: o.map || null, shininess: o.sijaj || 12, specular: new T.Color(o.spec || 0x080808) });
    const far = new T.Color(o.zbledi ? o.zbledi[2] : 0), u = { uTexM: { value: R.tm }, uRefl: { get value() { return (R.gt || R.rt).texture; } }, uK: { value: o.odsev }, uSoft: { value: o.mehko || 1 }, uHm: { value: new T.Vector2(o.visina == null ? 0.55 : o.visina, o.najmanj == null ? 0.22 : o.najmanj) },
      uFar: { value: new T.Vector4(far.r, far.g, far.b, 0) }, uRad: { value: new T.Vector4(P.mid.x, P.mid.z, o.zbledi ? o.zbledi[0] : 1e3, o.zbledi ? o.zbledi[1] : 2e3) } };
    m.userData.u = u; if (!o.odsev) { const f = new T.Mesh(new T.PlaneGeometry(o.sirina || 60, o.sirina || 60).rotateX(-Math.PI / 2), m); f.receiveShadow = true; f.position.set(P.mid.x, 0, P.mid.z); return f; }   // (no mirror: a plain floor)
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTexM; varying vec4 vRf; varying vec3 vWp;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wpR = modelMatrix * vec4(transformed, 1.0); vWp = wpR.xyz; vRf = uTexM * wpR;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRefl; uniform float uK, uSoft; uniform vec2 uHm; uniform vec4 uFar, uRad; varying vec4 vRf; varying vec3 vWp;')
        .replace('#include <tonemapping_fragment>', `{
          vec2 ru = vRf.xy / vRf.w; vec4 r0 = texture2D(uRefl, ru); float hh = 25.0 * r0.a * r0.a; vec3 rc = r0.rgb; float wS = 1.0;
          float rad = (0.0025 + 0.02 * min(1.0, hh * 0.8)) * uSoft; vec2 asp = vec2(1.0, 0.45);
          for (int i = 0; i < 10; i++) { float fi = float(i) + 0.5, an = 2.39996 * fi, rr = sqrt(fi / 10.0) * rad; vec4 s1 = texture2D(uRefl, ru + vec2(cos(an), sin(an)) * rr * asp); rc += s1.rgb; hh += 25.0 * s1.a * s1.a; wS += 1.0; }
          rc /= wS; hh /= wS; vec3 vd = normalize(cameraPosition - vWp); float fr = uHm.y + (1.0 - uHm.y) * pow(1.0 - clamp(vd.y, 0.0, 1.0), 3.0);
          float k = uK * fr * exp(-uHm.x * hh); gl_FragColor.rgb = mix(gl_FragColor.rgb, rc, clamp(k, 0.0, 1.0));
          float d = distance(vWp.xz, uRad.xy); gl_FragColor.rgb = mix(gl_FragColor.rgb, uFar.rgb, smoothstep(uRad.z, uRad.w, d));
        }\n#include <tonemapping_fragment>`);
    };
    m.customProgramCacheKey = () => 'poskus-tla';
    const f = new T.Mesh(new T.PlaneGeometry(o.sirina || 60, o.sirina || 60).rotateX(-Math.PI / 2), m); f.receiveShadow = true; f.position.set(P.mid.x, 0, P.mid.z); return f;
  };

  /* ---------------- the car's reflections: the trial's room drawn into the garage's cube ---------------- */
  P.cube = () => {
    const rts = window.__kocke || [], ms = G.cur && G.cur.mats ? [...G.cur.mats.values()] : [], rt = rts.find(r => ms.some(m => m && m.envMap === r.texture)) || rts[0]; if (!rt) return false;
    const cc = new T.CubeCamera(0.2, 300, rt), tt = table(); cc.position.set(P.mid.x, 0.9, P.mid.z); G.scene.add(cc); cc.updateMatrixWorld(true);
    const u = P.tla && P.tla.material.userData.u, k = u && u.uK.value; if (u) u.uK.value = 0; if (tt) tt.visible = false; if (P.room.zaKocko) P.room.zaKocko(true);
    cc.update(G.renderer, G.scene); if (P.room.zaKocko) P.room.zaKocko(false); if (tt) tt.visible = true; if (u) u.uK.value = k; G.scene.remove(cc); return true;
  };

  /* ---------------- the view: the trial's own (what the garage writes into its rig is ignored), the car always set into a free part of the screen ---------------- */
  const KEYS = ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz', 'fov'], ez = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, AR = 0.95;
  const view = {}, eye = new T.PerspectiveCamera(), _p = new T.Vector3(), _d = new T.Vector3(), _x = new T.Vector3(), _y = new T.Vector3(); let homeD = 7.5, goal = null, tw = null;
  const scr = () => { const c = G.renderer.domElement; return [c.clientWidth, c.clientHeight]; };
  function takeView() {
    const rig = D.rig, us = D.user, c = G.camera, need = (f) => { const [w, h] = scr(); return 3.5 / (Math.tan(f * Math.PI / 360) * Math.max(w / h, AR)); };
    const d = c.position.distanceTo(_p.set(rig.tx, rig.ty, rig.tz)) / (rig.dist * us.zoom); if (d > 1.001) homeD = need(rig.fov) / d;
    for (const k of KEYS) { view[k] = rig[k]; Object.defineProperty(rig, k, { get: k === 'dist' ? () => view.dist / Math.max(1, need(view.fov) / homeD) : () => view[k], set() {}, enumerable: true, configurable: true }); }
    G.shift(0, 1); G.shift = G.fitShift = G.drop = () => {};
  }
  // (the car's box in the room; the box round a point)
  P.carBox = () => { const b = D.carBox(), t = table().position; return new T.Box3(new T.Vector3(t.x + b.x0, 0, t.z - b.hw), new T.Vector3(t.x + b.x1, b.top, t.z + b.hw)); };
  P.boxAt = (p, r) => new T.Box3().setFromCenterAndSize(p, new T.Vector3(2 * r, 2 * r, 2 * r));
  // where the camera must stand (at v's yaw, pitch and fov) for the box to fill the rectangle [x0, y0, x1, y1] of the screen (px)
  function solve(v) {
    const [W, H] = scr(), a = W / H, q = v.rect, b = v.box || P.carBox(), t = Math.tan(v.fov * Math.PI / 360) * (a < AR ? AR / a : 1); eye.fov = Math.atan(t) * 360 / Math.PI; eye.aspect = a; eye.updateProjectionMatrix();
    const o = b.getCenter(new T.Vector3()), cp = Math.cos(v.pitch); let d = 8; _d.set(Math.sin(v.yaw) * cp, Math.sin(v.pitch), Math.cos(v.yaw) * cp);
    for (let i = 0; i < 12; i++) {
      eye.position.copy(o).addScaledVector(_d, d); eye.lookAt(o); eye.updateMatrixWorld(true); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) { _p.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).project(eye); const x = (_p.x + 1) / 2 * W, y = (1 - _p.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const m = 2 * d * t / H; _x.setFromMatrixColumn(eye.matrixWorld, 0); _y.setFromMatrixColumn(eye.matrixWorld, 1);
      o.addScaledVector(_x, ((x0 + x1) / 2 - (q[0] + q[2]) / 2) * m).addScaledVector(_y, ((q[1] + q[3]) / 2 - (y0 + y1) / 2) * m); d *= Math.min(1.6, Math.max(0.6, Math.max((x1 - x0) / (q[2] - q[0]), (y1 - y0) / (q[3] - q[1]))));
    }
    return { yaw: v.yaw, pitch: v.pitch, fov: v.fov, dist: d, tx: o.x, ty: o.y, tz: o.z };
  }
  // the camera goes to v ({ yaw, pitch, fov, box, rect }; what is not said stays as in the room's own view) in s seconds
  P.look = (v, s, then) => {
    const us = D.user; view.yaw += us.yaw; us.yaw = 0; us.vy = 0; goal = Object.assign({}, P.home, v); view.yaw = goal.yaw + Math.atan2(Math.sin(view.yaw - goal.yaw), Math.cos(view.yaw - goal.yaw));
    const to = solve(goal); if (!s) { Object.assign(view, to); tw = null; if (then) then(); G.redraw(); return; }
    tw = { a: Object.assign({}, view), b: to, t: 0, s, then }; G.redraw();
  };
  P.goal = () => goal; P.view = view;
  P.before.push((dt) => {
    const us = D.user; if (tw) { us.yaw = 0; us.vy = 0; const w = tw; w.t = Math.min(1, w.t + dt / w.s); const k = ez(w.t); for (const f of KEYS) view[f] = w.a[f] + (w.b[f] - w.a[f]) * k; if (w.t >= 1) { tw = null; if (w.then) w.then(); } G.redraw(); return; }
    if (us.yaw && goal) { goal.yaw += us.yaw; us.yaw = 0; Object.assign(view, solve(goal)); }   // (turned with a finger: the car still fills its place)
  });
  P.moving = () => !!tw;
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
  P.owns = (el, k) => k === 0 || el === 'barva' || !!(car().have && car().have[el] && car().have[el].includes(k)) || has(el) === k;
  P.options = (el) => { if (el === 'barva') return BARVE.map((b, k) => ({ k, ime: b[1], cena: 0, barva: '#' + b[0].toString(16).padStart(6, '0') })); const o = [{ k: 0, ime: 'Serijsko', cena: 0 }]; EL[el].c.forEach((tab, t) => tab[1].forEach((x, j) => o.push({ k: t * 4 + j + 1, t, j, vrsta: nm(tab[0]), ime: nm(x[0]), cena: W.price(el, t, j) }))); return o; };
  const pics = new Map();
  // (the car's own part: the garage draws it only for a car without a kit, from the whole car; a kit's stock part asked the same way)
  const serijski = (M) => { let x = 0; return new Proxy(M, { get: (t, p) => p === 'kit' && !x++ ? false : t[p] }); };
  // the part's picture, kept by car, part and colour: the garage's own drawer of pictures; the drawn ones (risbe.js) where it has none; a
  // kit's stock wheel on its own rim (as the nuts' picture has it)
  const NA_KOLESU = ['platisca', 'celjusti', 'zavore', 'matice', 'dim_gum', 'vzmeti', 'amortizerji', 'stabilizatorji'];
  P.pic = (el, k, cb) => {
    if (k && RISBE[el]) { cb(RISBE[el]((k - 1) >> 2, (k - 1) & 3, G.cur.spec.color)); return; }
    if (!k && G.cur.M.kit && NA_KOLESU.includes(el)) { el = 'matice'; k = 1; }
    const cv = G.cur, key = S.car + '|' + el + '|' + k + '|' + cv.spec.color, q = pics.get(key); if (q && q.u) { cb(q.u); return; } if (q) { q.w.push(cb); return; }
    const it = { u: null, w: [cb] }; pics.set(key, it);
    try { G.work(G.partThumbG(k ? cv.M : serijski(cv.M), el, k, cv.spec.color), 1, (u) => { it.u = u; it.w.forEach(f => f(u)); it.w = []; }); } catch (e) { pics.delete(key); }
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
  const krog = (k, i) => { const m = krogi[i] || (krogi[i] = new T.Mesh(KROG, NIC)), r = G.cur.root; m.raycast = () => {}; m.visible = true; m.scale.set(k.r, k.r, k.r * k.n.z); m.position.copy(r.worldToLocal(k.p.clone().addScaledVector(k.n, 0.004))); r.add(m); return m; };
  P.mark = (el, on, x) => { for (const m of krogi) if (m) m.visible = false; if (!on) { G.markOff(); G.redraw(); return; } const keys = ['car:el:' + el], cv = G.cur, all = cv.wheels, kol = P.points().kolesa;
    // (close to a wheel, `blizu`: the far ones, seen under the car, are not outlined)
    if (all && (KAZE[el] || el) === 'platisca') cv.wheels = all.map((w, i) => P.room.blizu && kol[i].p.z < P.mid.z ? null : Object.assign({}, w, { obj: krog(kol[i], i) })).filter(Boolean);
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
  G.frame = function (dt, nd) { if (P.ready) { sweep(); for (const h of P.before) h(dt); } const r = f0.call(G, dt, nd); if (P.ready) for (const h of P.after) h(dt); return r; };
  // (the garage's bluish film over a marked part is not drawn: the new part shows its own colour)
  P.before.push(() => { const r = G.cur && G.cur.root; if (r) r.traverse((o) => { if (o.renderOrder === 1e6 && o.userData.lit === true && o.material && o.material.visible) o.material.visible = false; }); });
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
    takeView(); const tt = table(); P.mid = new T.Vector3(tt.position.x, 0, tt.position.z); P.nose = nose(); P.room = PROSTORI[V](P); P.home = Object.assign({ rect: (() => { const [w, h] = scr(); return [w * 0.04, h * 0.28, w * 0.96, h * 0.62]; })() }, P.room.pogled); P.tla = P.room.tla || null;
    for (const l of G.scene.children) if (l.target) l.target.userData.luc = 1;
    for (const x of tt.children.slice()) if (x !== G.cur.root) old.add(x);   // (the garage's dark turning plate)
    (window.__materiali || []).forEach(marking); window.__naMaterial = marking;
    sweep(); lights(P.room.luci); G.scene.background = new T.Color(P.room.ozadje); G.scene.fog = P.room.megla || null;
    const po = D.post; if (po && po.vol && po.vol.k) po.vol.k.set(0, 0); const u = po && po.comp && po.comp.uniforms;
    if (u) { if (P.room.vinjeta != null) { po.comp.fragmentShader = po.comp.fragmentShader.replace('1.0 - 0.44 * dot(q, q)', '1.0 - ' + P.room.vinjeta.toFixed(3) + ' * dot(q, q)'); po.comp.needsUpdate = true; }
      if (P.room.svetlost) { let v = 1; Object.defineProperty(u.uExpo, 'value', { get: () => P.room.svetlost, set: (x) => { v = x; } }); } if (P.room.sij != null) u.uBloom.value = P.room.sij; }
    P.ready = true; P.look(P.home, 0); P.cube(); G.redraw(); MENI[V](P); document.documentElement.classList.add('poskus-on');
  }
  start();
})();
