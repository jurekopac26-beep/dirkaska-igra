/* PREDLOG (garaza-brez-polic.html): kamera. Avto je vedno cel v prostem delu slike med gumbi (tak, kot so zdaj); vsaka različica ima svoj pogled.
   Garaža sama svoje kamere ne prestavlja več sem in tja: ob njenih prikazih (montaža, servis) se naša mehko umakne njeni. */
(() => {
  'use strict';
  const B = window.BREZPOLIC, K = B.K = { okna: {}, stanje: 'zaprt' }, KEYS = ['yaw', 'pitch', 'fov', 'dist', 'tx', 'ty', 'tz', 'ox', 'oy'], AR = 0.95;
  const ez = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let T, eye, _p, _d, _x, _y, prost = null, cilj = null, tw = null, zdaj = null; const pogled = {};
  const init = () => { if (T) return; T = THREE; eye = new T.PerspectiveCamera(); _p = new T.Vector3(); _d = new T.Vector3(); _x = new T.Vector3(); _y = new T.Vector3(); };
  // avtov okvir v prostoru (na mizi), okvir okrog točke
  K.avto = () => { const G = Garage3D, b = G.cur ? G._dbg.carBox() : { x0: -2.2, x1: 2.2, hw: 0.95, top: 1.25 }, t = B.n.tt.position; return new T.Box3(new T.Vector3(t.x + b.x0, 0, t.z - b.hw), new T.Vector3(t.x + b.x1, b.top, t.z + b.hw)); };
  K.okrog = (p, r) => new T.Box3().setFromCenterAndSize(p, new T.Vector3(2 * r, 2 * r, 2 * r));
  // kje stoji kamera (yaw, pitch, fov), da okvir b napolni pravokotnik slike q [x0, y0, x1, y1] (px): okvir je na sredini pogleda,
  // na svoje mesto ga da zamik slike (ox, oy) – kamera ob odprtem meniju ostane na svoji višini
  function resi(v) {
    const { W, H } = B.n, a = W / H, q = v.rect, b = v.box || K.avto(), t = Math.tan(v.fov * Math.PI / 360) * (a < AR ? AR / a : 1); eye.fov = Math.atan(t) * 360 / Math.PI; eye.aspect = a; eye.updateProjectionMatrix();
    const o = b.getCenter(new T.Vector3()), cp = Math.cos(v.pitch); let d = 8; _d.set(Math.sin(v.yaw) * cp, Math.sin(v.pitch), Math.cos(v.yaw) * cp);
    for (let i = 0; i < 14; i++) {
      eye.position.copy(o).addScaledVector(_d, d); eye.lookAt(o); eye.updateMatrixWorld(true); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) { _p.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).project(eye); const x = (_p.x + 1) / 2 * W, y = (1 - _p.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const m = 2 * d * t / H; _x.setFromMatrixColumn(eye.matrixWorld, 0); _y.setFromMatrixColumn(eye.matrixWorld, 1);
      o.addScaledVector(_x, ((x0 + x1) / 2 - W / 2) * m).addScaledVector(_y, (H / 2 - (y0 + y1) / 2) * m); d *= clamp(Math.max((x1 - x0) / (q[2] - q[0]), (y1 - y0) / (q[3] - q[1])), 0.6, 1.6);
    }
    return { yaw: v.yaw, pitch: v.pitch, fov: v.fov, dist: d, tx: o.x, ty: o.y, tz: o.z, ox: W / 2 - (q[0] + q[2]) / 2, oy: H / 2 - (q[1] + q[3]) / 2 };
  }
  // osnovni pogled različice; prosti del slike med gumbi zgoraj in spodaj (garage.js: fitShift)
  K.dom = () => Object.assign({}, B.POGLED, { rect: K.rect('zaprt') });
  K.rect = (ime) => { const { W, H } = B.n, p = prost || { top: 0.2 * H, bottom: 0.82 * H }; return (B.OKNA || ((n, W, H, p) => [0.05 * W, p.top + 10, 0.95 * W, p.bottom - 10]))(ime, W, H, p); };
  K.prost = () => prost;
  K.glej = (v, s, potem) => {
    init(); cilj = Object.assign(K.dom(), v || {}); const u = B.n.user; pogled.yaw += u.yaw; u.yaw = 0; u.vy = 0; pogled.yaw = cilj.yaw + Math.atan2(Math.sin(pogled.yaw - cilj.yaw), Math.cos(pogled.yaw - cilj.yaw));
    const b = resi(cilj); if (!s || pogled.dist == null) { Object.assign(pogled, b); tw = null; if (potem) potem(); if (Garage3D.redraw) Garage3D.redraw(); return; }
    tw = { a: Object.assign({}, pogled), b, t: 0, s, potem }; Garage3D.redraw();
  };
  K.cilj = () => cilj; K.gre = () => !!tw; K.pogled = pogled;
  // garage.js: gumbi so na novih mestih (nov zaslon)
  B.okvir = (top, bottom) => {
    init(); prost = { top, bottom }; const S = B.n.SHIFT; S.zm = 1; S.free = 1; S.y = 0; S.short = 0;
    if (cilj && cilj.ime) cilj.rect = K.rect(cilj.ime); else cilj = K.dom(); pogled.yaw = cilj.yaw; Object.assign(pogled, resi(cilj)); tw = null; kamera(0, B.n.camera);
  };
  // vsaka slika: kamera na svoje mesto (kliče jo garaža v svoji placeCamera)
  function kamera(dt, c) {
    if (!cilj || !T) return false; const u = B.n.user, { W, H } = B.n;
    if (!u.drag) { u.yaw += u.vy * dt; u.vy *= Math.exp(-dt * 3); }
    if (tw) { u.yaw = 0; u.vy = 0; const w = tw; w.t = Math.min(1, w.t + dt / w.s); const k = ez(w.t); for (const f of KEYS) pogled[f] = w.a[f] + (w.b[f] - w.a[f]) * k; if (w.t >= 1) { tw = null; if (w.potem) w.potem(); } if (Garage3D.redraw) Garage3D.redraw(); }
    else if (u.yaw) { cilj.yaw += u.yaw; u.yaw = 0; Object.assign(pogled, resi(cilj)); }   // (zasuk s prstom: avto še vedno cel na svojem mestu)
    const v = pogled, a = W / H, t = Math.tan(v.fov * Math.PI / 360) * (a < AR ? AR / a : 1), cp = Math.cos(v.pitch);
    c.fov = Math.atan(t) * 360 / Math.PI; c.aspect = a; if (Math.abs(v.ox) + Math.abs(v.oy) > 0.5) c.setViewOffset(W, H, v.ox, v.oy, W, H); else { if (c.view) c.clearViewOffset(); c.updateProjectionMatrix(); }
    c.position.set(v.tx + Math.sin(v.yaw) * cp * v.dist, Math.max(0.18, v.ty + Math.sin(v.pitch) * v.dist), v.tz + Math.cos(v.yaw) * cp * v.dist); c.lookAt(v.tx, v.ty, v.tz);
    return true;
  }
  B.kamera = kamera;
})();
