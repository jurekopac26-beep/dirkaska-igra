/* =========================================================================
   GARAGE LOOK — the confirmed look of the garage (14. 12. 2026, skice/garaza-slika, out_ph/final_m33, drawers' tilt 20.63°), built
   into the game's own scene (js/garage3d.js) once it is ready:
   - the cabinet's top without the maquettes, their stands, lamps, padlock and tags (Garage3D.hideFront: they stay things to tap);
     of the game's words only SERVICE stays, moved along the arc with the button;
   - two desk monitors on the cabinet's top with the car's screens (assets/garaza/zaslon-levo.webp, zaslon-desno-<pogon>.webp: still pictures);
   - the plan's red SERVICE push button (where the game's own button was, a little to the left);
   - the vacuum cleaner on the floor beside the cabinet, without the words CAR WASH.
   Three.js r128 (window.THREE), a plain script loaded after js/garage3d.js. window.GarageVidez: { ready, svc, wash, mon, scout }.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Garage3D === 'undefined' || typeof THREE === 'undefined') return;
  const PCM_ = -0.5, SVCB = 0.09739, SVCR = -0.0756, TTD = 1.4;             // (the cabinet's offset toward the car, the button's angle on the arc, the turntable's offset: as GQ() in js/garage3d.js)
  const ARC = { cx: -1.12274, cz: -3.42952 };               // (the cabinet top's arc centre, for the word SERVICE)
  // (19. 12., »Večji avto in zasloni«: each 1.1 times as big (k), apart by as much along their row)
  const MONS = [{ O: [1.0299986503218754 + 0.006, 0.9715, 6.1912428963859515 - 0.0019] }, { O: [1.824924337448944 + 0.081, 0.9715, 5.945343565611712 - 0.0251] }].map((m) => Object.assign({
    k: 1.1, yaw: 0.3, Wd: 0.7827075548353752, H: 0.4412297793346422, gap: 0.09870789963323279, tilt: 20.6, Ds: 0.022221981052108444, bezel: 0.014814654034738963,
    bezel_b: 0.019752872046318617, asp: 1.8518518518518519, sh_side: 0.04320940760132198, sh_top: 0.007407327017369482, sh_bot: 0.06172772514474568,
    Dr: 0.04444396210421689, sh_bv: 0.019752872046318617, base_w: 0.2978980015485427, base_d: 0.21073845364416174, base_h: 0.012,
    base_z: -0.0521722213158588, base_r: 0.0370366350868474 }, m));
  // the screens' pictures: [left, right] for the style (3D or classic, koordinacija 15. 12.) and the drive (the right screen's driven tyres
  // green: zadaj, spredaj, vsi; the car's M.drive: AWD all four, FF the front, FR / MR / RR the rear)
  const DRV = { AWD: 'vsi', FF: 'spredaj' };
  const drvOf = () => { const c = Garage3D.cur; return (c && c.M && DRV[c.M.drive]) || 'zadaj'; };
  const SCREEN = (i, classic, drv) => 'assets/garaza/zaslon-' + (i ? 'desno' : 'levo') + (classic ? '-klasicno' : '') + (i ? '-' + drv : '') + '.webp';
  const SCREENS = () => [0, 1].map((i) => SCREEN(i, false, drvOf()));
  const GV = { ready: false };
  const __scout = (function () {
    const H = 0.9715;                                   // višina vrha omare (PC.H)
    const st = { sprites: null, lock: null, signs: null };
  
    function shelf() {
      const ch = Garage3D.scene.children, o = {};
      o.signs = ch.find((c) => c.isMesh && c.renderOrder === 2 && c.material.map && c.geometry.attributes.position.count === 54);
      o.sprites = ch.filter((c) => c.isSprite);
      const p = o.sprites[0] ? o.sprites[0].position : null;
      o.chest = ch.find((c) => {
        if (!c.isMesh || !c.geometry.attributes.gloss || !c.castShadow) return false;
        c.geometry.computeBoundingBox(); const b = c.geometry.boundingBox;
        return b.max.y > H + 0.05 && b.max.y < 2 && (!p || (p.x > b.min.x && p.x < b.max.x && p.z > b.min.z && p.z < b.max.z));
      });
      const i = ch.indexOf(o.signs);
      // (vrstni red v igri: napisi, barvni krožniki, lučke, trije sprajti, ključavnica, tablica dvigala)
      o.glow = ch.slice(i + 1, i + 4).find((c) => c.isMesh && c.material.type === 'MeshBasicMaterial' && c.material.vertexColors && !c.material.map);
      const j = o.sprites.length ? ch.indexOf(o.sprites[o.sprites.length - 1]) : -1;
      o.lock = j >= 0 && ch[j + 1] && ch[j + 1].isMesh && ch[j + 1].material.type === 'MeshLambertMaterial' ? ch[j + 1] : null;
      return o;
    }
  
    // (trikotniki, ki jih test(ymin, ymax, cx, cz) izbere, se zložijo v točko daleč spodaj; prvotne lege ostanejo v userData.P0)
    function _cut(mesh, test) {
      const g = mesh.geometry, a = g.attributes.position, P = a.array, ix = g.index ? g.index.array : null, n = ix ? ix.length : a.count;
      if (!mesh.userData.P0) mesh.userData.P0 = P.slice();
      const hit = [];
      for (let t = 0; t < n; t += 3) {
        const v = ix ? [ix[t], ix[t + 1], ix[t + 2]] : [t, t + 1, t + 2];
        const y = v.map((k) => P[k * 3 + 1]), cx = (P[v[0] * 3] + P[v[1] * 3] + P[v[2] * 3]) / 3, cz = (P[v[0] * 3 + 2] + P[v[1] * 3 + 2] + P[v[2] * 3 + 2]) / 3;
        if (test(Math.min(y[0], y[1], y[2]), Math.max(y[0], y[1], y[2]), cx, cz)) hit.push(v);
      }
      for (const v of hit) for (const k of v) { P[k * 3] = 0; P[k * 3 + 1] = -50; P[k * 3 + 2] = 0; }
      a.needsUpdate = true;
      return hit.length;
    }
  
    function hideShelf(keepBtn) {
      const S = shelf(), o = { keepBtn: !!keepBtn };
      // gumb SERVICE igre: zadnja reža vrha; njegovo središče je težišče zadnjega napisa (oglišča 48..53), pomaknjeno ni treba: polmer 0.3 m
      let bx = null, bz = null;
      if (keepBtn && S.signs) { const A = S.signs.geometry.attributes.position; bx = 0; bz = 0; for (let k = 48; k < 54; k++) { bx += A.getX(k) / 6; bz += A.getZ(k) / 6; } }
      const near = (cx, cz) => bx != null && Math.hypot(cx - bx, cz - bz) < 0.3;
      if (S.chest) o.chest = _cut(S.chest, (y0, y1, cx, cz) => y0 > H - 1e-3 && y1 > H + 1e-3 && !near(cx, cz));
      if (S.glow) o.glow = _cut(S.glow, (y0, y1, cx, cz) => y0 > H - 1e-3 && !near(cx, cz));
      if (S.signs) { if (st.signs == null) st.signs = { v: S.signs.visible, r: [S.signs.geometry.drawRange.start, S.signs.geometry.drawRange.count] };
        if (keepBtn) { S.signs.visible = true; S.signs.geometry.setDrawRange(48, 6); } else S.signs.visible = false; o.signs = 1; }
      if (!st.sprites) st.sprites = S.sprites.map((s) => ({ s, v: s.visible, sc: s.scale.clone() }));
      S.sprites.forEach((s) => { s.visible = false; s.scale.set(0, 0, 0); }); o.sprites = S.sprites.length;
      if (S.lock) { if (st.lock == null) st.lock = S.lock.visible; o.lock = S.lock.visible ? 1 : 0; S.lock.visible = false; }
      return o;
    }
  
    function restoreShelf() {
      const S = shelf();
      for (const m of [S.chest, S.glow]) if (m && m.userData.P0) { m.geometry.attributes.position.array.set(m.userData.P0); m.geometry.attributes.position.needsUpdate = true; delete m.userData.P0; }
      if (S.signs && st.signs) { S.signs.visible = st.signs.v; S.signs.geometry.setDrawRange(st.signs.r[0], st.signs.r[1]); st.signs = null; }
      if (st.sprites) { st.sprites.forEach((e) => { e.s.visible = e.v; e.s.scale.copy(e.sc); }); st.sprites = null; }
      if (S.lock && st.lock != null) { S.lock.visible = st.lock; st.lock = null; }
    }
  
    return { shelf, hideShelf, restoreShelf, _cut, st };
  })();

  // window.__mon: two desk monitors standing on the plan chest's top, built inside the game's own scene (its lights, its shadow map,
  // its cube map, its post pass). Frames as in geom.py: a root at O turned by yaw (x right, y up, z to the viewer), in it a group at
  // (0, gap, 0) leaning back by tilt (the slab's coordinates: the front face at z = 0, the bottom edge at y = 0).
  const __mon = (function () {
    const CX = -1.285276, CZ = -3.954967, SHELF_Y = 0.9715;   // moved 0.050 m toward the car (message 18)
    const st = { roots: [], hard: [], screens: [], decals: [], M: null, matte: null, keep: new Map() };
  
    function rrShape(w, h, r) {
      const s = new THREE.Shape(), x = w / 2, y = h / 2;
      s.moveTo(-x + r, -y);
      s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
      s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
      s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
      s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
      return s;
    }
    // a rounded box w x h (in x, y), d deep (z from 0 to d), corner radius r, its edges rounded by b (sideways) and bt (in depth)
    function prism(w, h, d, r, b, bt, seg) {
      const g = new THREE.ExtrudeGeometry(rrShape(w - 2 * b, h - 2 * b, Math.max(r - b, 0.0005)),
        { depth: d - 2 * bt, bevelEnabled: true, bevelThickness: bt, bevelSize: b, bevelSegments: seg || 3, curveSegments: 10, steps: 1 });
      g.translate(0, 0, bt); return g;
    }
    function findEnv() {
      let e = null;
      Garage3D.scene.traverse(x => { const m = x.material; if (e || !m) return; for (const k of Array.isArray(m) ? m : [m]) if (k && k.envMap) { e = k.envMap; break; } });
      return e;
    }
    function add(parent, geo, mat, list) {
      const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = false; m.layers.set(1); parent.add(m); (list || st.hard).push(m); return m;
    }
    function texOf(img, o) {
      const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
      c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0);
      const t = new THREE.CanvasTexture(c); t.anisotropy = Math.min(o.aniso || 16, Garage3D.renderer.capabilities.getMaxAnisotropy());
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
    }
    function one(m, img, o) {
      const M = st.M;
      const root = new THREE.Group(); root.position.set(m.O[0], m.O[1], m.O[2]); root.rotation.y = m.yaw; root.scale.setScalar(m.k || 1);   // (19. 12., »Večji avto in zasloni«: about 10 % bigger)
      const tilt = new THREE.Group(); tilt.position.set(0, m.gap, 0); tilt.rotation.x = -m.tilt * Math.PI / 180; root.add(tilt);
      const a = m.tilt * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      const sw = m.Wd - 2 * m.bezel, sh = sw / m.asp, y1 = m.H - m.bezel, y0 = y1 - sh;
      // the panel: a thin slab, its front the bezel round the screen
      let g = prism(m.Wd, m.H, m.Ds, 0.008, 0.002, 0.002); g.translate(0, m.H / 2, -m.Ds); add(tilt, g, M.shell);
      // the housing's back: a smaller, well rounded box behind it
      const ws = m.Wd - 2 * m.sh_side, hs = m.H - m.sh_top - m.sh_bot, ds = m.Dr + 0.014;
      g = prism(ws, hs, ds, 0.03, m.sh_bv, 0.012, 4); g.translate(0, m.sh_bot + hs / 2, -m.Ds - m.Dr); add(tilt, g, M.back);
      // the neck: down the panel's back into the base plate
      const nw = o.neck_w || 0.07, nd = 0.03, nz = -0.019, ytop = 0.11;
      const ybot = (0.004 - m.gap - (nz + nd / 2) * sa) / ca - 0.002;   // (its front bottom edge ~4 mm over the shelf: inside the plate)
      g = prism(nw, nd, ytop - ybot, 0.006, 0.0015, 0.0015); g.rotateX(-Math.PI / 2); g.translate(0, ybot, nz); add(tilt, g, M.stand);
      // the base: a flat plate with round corners, lying on the shelf
      g = prism(m.base_w, m.base_d, m.base_h, m.base_r, 0.0025, 0.0025); g.rotateX(-Math.PI / 2); g.translate(0, 0, m.base_z); add(root, g, M.stand);
      // the screen
      const tex = texOf(img, o);
      const sm = new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      sm.color.setRGB(o.gain, o.gain, o.gain);
      if (o.glass > 0 && st.env) { sm.envMap = st.env; sm.combine = THREE.AddOperation; sm.reflectivity = o.glass; }
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), sm); pm.position.set(0, y0 + sh / 2, 0.0004); pm.castShadow = false; pm.receiveShadow = false; pm.layers.set(1);
      tilt.add(pm); st.screens.push(pm);
      Garage3D.scene.add(root); st.roots.push(root);
      return { sw, sh, y0, y1, ybot };
    }
    function build(mons, imgs, opt) {
      const o = Object.assign({ gain: 1.25, glass: 0, aniso: 16, shell: 0x0c0d10, shellSpec: 0x4a4a4a, shellShine: 38, shellRefl: 0.14,
        back: 0x0b0c0e, stand: 0x15171b, standSpec: 0x555555, standShine: 30, standRefl: 0.12 }, opt || {});
      clear(); st.env = findEnv();
      const ph = (c, s, sh, rf) => new THREE.MeshPhongMaterial({ color: c, specular: s, shininess: sh, envMap: st.env, combine: THREE.MixOperation, reflectivity: st.env ? rf : 0 });
      st.M = { shell: ph(o.shell, o.shellSpec, o.shellShine, o.shellRefl), back: ph(o.back, o.shellSpec, o.shellShine, o.shellRefl), stand: ph(o.stand, o.standSpec, o.standShine, o.standRefl) };
      const info = mons.map((m, i) => one(m, imgs[i], o));
      return { env: !!st.env, aniso: st.screens[0].material.map.anisotropy, info, meshes: st.hard.length };
    }
    function clear() {
      for (const r of st.roots) Garage3D.scene.remove(r);
      for (const d of st.decals) Garage3D.scene.remove(d);
      st.roots = []; st.hard = []; st.screens = []; st.decals = []; st.keep.clear();
    }
    // every part of the monitors one flat unlit colour (for the cover's two passes); lit(): back to the real materials
    function matte(hex) {
      const mm = new THREE.MeshBasicMaterial({ color: hex });
      for (const m of st.hard.concat(st.screens)) { if (!st.keep.has(m)) st.keep.set(m, m.material); m.material = mm; }
    }
    function lit() { for (const [m, k] of st.keep) m.material = k; st.keep.clear(); }
    function show(v) { for (const r of st.roots) r.visible = v; for (const d of st.decals) d.visible = v; }
    // the screens' style: 3D or »classic«, both screens together (koordinacija 15. 12.: a tap anywhere on the left or the right screen
    // switches both, a second tap back), and the right screen's picture for the car's drive (changed with the car). Every picture loaded
    // once (by its url, the built 3D ones kept as built), its sampling as the built 3D picture's
    const texs = new Map();
    function texAt(u, t3) {
      let t = texs.get(u); if (t) return t;
      t = new THREE.Texture(); const im = new Image(); t.image = im;
      im.onload = () => { t.needsUpdate = true; Garage3D.redraw(); }; im.src = u;
      for (const k of ['flipY', 'anisotropy', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'generateMipmaps']) t[k] = t3[k];
      if ('colorSpace' in t3) t.colorSpace = t3.colorSpace; if ('encoding' in t3) t.encoding = t3.encoding;
      t.repeat.copy(t3.repeat); t.offset.copy(t3.offset);
      texs.set(u, t); return t;
    }
    // (C15, 15. 12.: the numbers per car. The pictures carry one car's numbers; each screen is drawn on its own canvas: the picture, the
    // number boxes covered row by row with the box's own colour, then the car's numbers and bars. Left: speed (km/h, its rev limit in the
    // top gear) and grip (0-100), right: power (kW) and mass (kg). Boxes in the pictures' pixels, 1600 x 864, measured)
    const thou = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    function numsOf(M) {
      if (!M) return null; const C = typeof Core !== "undefined" ? Core : {}, a = C.ARC && (C.ARC[M.id] || C.ARC.kaze);
      const g = Array.isArray(M.gears) && M.gears.length ? Math.min.apply(null, M.gears) : 0;
      const v = g && M.final > 0 && M.redline > 0 && M.rw > 0 ? M.redline / (g * M.final) * Math.PI / 30 * M.rw * 3.6 : 0;
      const gr = a ? Math.max(1, Math.min(100, Math.round(10 * (6.5 + 17 * (a.amax * (1 + (M.aero || 0) * 1111) - 1.72))))) : 50;
      return [[{ t: String(Math.round(v)), u: 'km/h', f: v / 320 }, { t: String(gr), u: '', f: gr / 100 }],
        [{ t: thou(M.kw || 0), u: 'kW', f: (M.kw || 0) / 600 }, { t: thou(M.mass || 0), u: 'kg', f: (M.mass || 0) / 6000 }]];
    }
    const cvs = [];
    // (P847, 16. 12.: each car its own picture on the screens. The pictures carry one car (a blue one); over their upper part (above the
    // number boxes, PIC rows) the screen's own ground is drawn (dark, a grid), then the car on the table as the game draws it (its shape,
    // its colour; Garage3D.carCanvas: once per car, both views in one go, kept for the last cars), left from its side with the wind over
    // its own outline and the rings under its wheels, right from above with its driven wheels green. No new geometry: all in the screen's
    // canvas. Classic: the same car as a blue outline picture)
    const PIC = 540, CW = 1600, UW = 600, CARS = new Map(), LV = { yaw: 0.6, high: 0.45, dist: 0.85, fit: 0.74 };
    const carKeyOf = (c) => Garage3D.carKey(c.spec) + '|' + drvOf();
    // (24. 12. 2026, the garage stuttering: called from watch() (step) the two pictures are drawn in two frames, the car built for them
    // kept between (PEND); the screens change once both are there, as before)
    let PEND = null;
    function carPics(step) {
      const c = Garage3D.cur; if (!c || !c.spec || !Garage3D.carCanvas) return null;
      const key = carKeyOf(c);
      if (PEND && PEND.key !== key) { PEND.job.stop(); PEND = null; }   // (another car: the one kept let go at once, also while the cars change)
      let e = CARS.get(key); if (e) return e;
      if ((!step && Garage3D.thumbed) || Garage3D.swapping || Garage3D.turning) return null;   // (one car's picture a frame: the next frame, watch(); P864: not while the cars change; 24. 12.: nor while the finger turns the car)
      // (P848, 16. 12.: by the plan. Left: from before its nose and above (yaw, high), near (dist: the nose bigger), as big as the picture
      // takes. Right: its underbody from straight below, the nose up, what drives it green (under: the car's drive))
      const SIDE = { yaw: LV.yaw, high: LV.high, dist: LV.dist, fit: LV.fit, bare: true, pts: true }, UNDER = { w: UW / 2, h: PIC / 2, under: drvOf(), fit: 0.95, bare: true, pts: true };
      const make = function* () {
        const side = yield* Garage3D.carCanvasG(c.spec, CW / 2, PIC / 2, Object.assign({ more: [UNDER] }, SIDE));
        const q = { key: Garage3D.carKey(c.spec), side, top: side.more[0] }; side.more = null; q.sent = key; sendCar(key, q); CARS.set(key, q);
        while (CARS.size > 3) CARS.delete(CARS.keys().next().value); return q; };
      // (step: in steps between the frames (24. 12.: no frame with a whole car in it), null till they are there; with the tests' clock standing at once)
      if (step) { if (!PEND || PEND.job.done) { const job = Garage3D.work(make(), 2); PEND = { key, job }; if (job.done) { PEND = null; return job.v; } } return null; }
      if (PEND) { const j = PEND.job; PEND = null; return j.run(); }
      return Garage3D.work(make(), 2).run();
    }
    // What is painted on a screen (25. 12. 2026): one function without a word from outside it, so that a worker can be made of its own text
    // (screenW): the same picture is painted there, off the page's thread, and here only when there is no worker or all is asked for at
    // once. canvas(w, h): a new canvas; drv, tyre: the car's drive and its tyres' name
    function painter(canvas) {
    const PIC = 540, CW = 1600;
    const NB = {   // per style: the boxes' x ranges, the number's left x, its top (the label's row above it), baseline, font px; the bar's rows
      0: { bx: [[20, 786], [812, 1574]], nx: [48, 834], top: 612, clear: 634, base: 782, px: 230, ux: 66, bar: [805, 822], bxr: [[48, 766], [832, 1552]] },
      1: { bx: [[20, 790], [808, 1576]], nx: [70, 856], top: 640, clear: 640, base: 772, px: 200, ux: 58, bar: [798, 809], bxr: [[60, 756], [848, 1540]] } };
    const lite = (c) => { const m = /(\d+),\s*(\d+),\s*(\d+)/.exec(c); if (!m) return c; const t = 0.45; return 'rgb(' + [m[1], m[2], m[3]].map(v => Math.round(+v + (255 - v) * t)).join(',') + ')'; };
    const MK = [1430, 8, 150, 96];
    // the car's outline from above along the picture: for each column the first row with the car in it (-1: none)
    function ridge(c) {
      const W = c.width, H = c.height, d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, n = 100, out = [];
      for (let k = 0; k <= n; k++) { const X = Math.min(W - 1, Math.round(k * (W - 1) / n)); let y = -1; for (let Y = 0; Y < H; Y += 2) if (d[(Y * W + X) * 4 + 3] > 90) { y = Y; break; } out.push(y); }
      return out;
    }
    function tinted(c, col) { const t = canvas(c.width, c.height), g = t.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, t.width, t.height); return t; }
    // (19. 12., »Desni zaslon kot na planu«: from the rear wheels a green line to a dot and the tyres the car has, POTOVALNE when stock)
    function tyreTag(g, c, ws, ox, SU, col, tyre) {
      const rear = ws.filter(w => !w.front), r = rear.length ? rear : ws; if (!r.length) return;
      const X0 = CW / 2 + (Math.max(...r.map(w => ox + w.x + Math.max(9, w.r * w.wd / 2))) - CW / 2) * SU + 14, Y = 4 + (r.reduce((t, w) => t + w.y, 0) / r.length) * SU, XD = 1090;
      const t = tyre.toUpperCase(); let f = 70; g.font = 'italic 800 ' + f + 'px system-ui, sans-serif';
      while (g.measureText(t).width > CW - 40 - (XD + 34) && f > 30) { f -= 2; g.font = 'italic 800 ' + f + 'px system-ui, sans-serif'; }
      g.save(); g.strokeStyle = col; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 14; g.lineWidth = 5; g.beginPath(); g.moveTo(X0, Y); g.lineTo(XD, Y); g.stroke();
      g.beginPath(); g.arc(XD, Y, 11, 0, Math.PI * 2); g.fill(); g.textBaseline = 'middle'; g.fillText(t, XD + 34, Y + 2); g.restore();
    }
    // (24. 12.: in steps. What is drawn on a canvas is only written down, all of it drawn when it is first needed: the glows, together
    // ~110 ms on a phone. CUT has it drawn there and then, a yield after it lets a frame in between)
    const CUT = (g) => { g.getImageData(0, 0, 1, 1); };
    function* own(x, i, k, mk, car, drv, tyre) {
      const L = canvas(CW, PIC), g = L.getContext('2d', { willReadFrequently: true }), c = i ? car.top : car.side;
      const bg = g.createLinearGradient(0, 0, 0, PIC); bg.addColorStop(0, k ? '#060b1a' : '#010305'); bg.addColorStop(1, k ? '#0a1730' : '#0e1b31'); g.fillStyle = bg; g.fillRect(0, 0, CW, PIC);   // (19. 12., točka 6: 3D dark as on the plan, zaslon-*.webp)
      // (P848: by the plan. Right: a bright grid running away up the picture, the car's underbody upright in the middle; left: the floor's
      // grid to the horizon, the rings on the floor round each wheel as the picture sees them (the car's own shot gives them))
      const ox = i ? (CW - c.width) / 2 : 0, cw = c.width, ch = c.height;
      g.strokeStyle = 'rgba(70,150,240,' + (i ? 0.5 : k ? 0.22 : 0.32) + ')'; g.lineWidth = 2; g.beginPath();
      if (i) { for (let n = -12; n <= 12; n++) { g.moveTo(CW / 2 + n * 74, 0); g.lineTo(CW / 2 + n * 92, PIC); } for (let n = 0; n < 9; n++) { const Y = 14 + (PIC - 14) * Math.pow(n / 8, 1.12); g.moveTo(0, Y); g.lineTo(CW, Y); } }
      else { const hz = 150; for (let n = -14; n <= 14; n++) { g.moveTo(CW / 2 + n * 60, hz); g.lineTo(CW / 2 + n * 330, PIC); } for (let n = 0; n < 9; n++) { const Y = hz + (PIC - hz) * Math.pow(n / 8, 1.8); g.moveTo(0, Y); g.lineTo(CW, Y); } }
      g.stroke();
      const GREEN = '#7dff3a', ws = c.wheels || [], SU = i && !k ? 1.16 : 1;
      if (SU !== 1) { g.save(); g.translate(CW / 2, 4); g.scale(SU, SU); g.translate(-CW / 2, 0); }   // (19. 12., »Desni zaslon kot na planu«: its underbody bigger)
      const ring = (w, col, a) => { if (!w.ring) return; g.save(); g.shadowColor = col; g.shadowBlur = 26; g.strokeStyle = col; g.fillStyle = col; g.lineJoin = 'round';
        const path = (m) => { g.beginPath(); w.ring.forEach((q, n) => { const X = w.x + (q[0] - w.x) * m, Y = w.y + (q[1] - w.y) * m; n ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
        g.globalAlpha = a * (k ? 0.16 : 0.3); path(1.5); g.fill(); g.globalAlpha = a; g.lineWidth = k ? 9 : 12; path(1.5); g.stroke(); g.lineWidth = 4; g.globalAlpha = a * 0.8; path(1.1); g.stroke(); g.restore(); };
      if (!i && k) for (const w of ws) { ring(w, '#3df0c0', 0.95); CUT(g); yield; }   // (the grip: under each wheel)
      if (!i && !k) for (const w of ws) { ring(w, GREEN, 1); CUT(g); yield; }   // (3D, 19. 12. po planu: a glowing green ring round each wheel)
      if (i) {   // (from below: the light of what drives it on the ground round it)
        const on = ws.filter(w => drv === 'vsi' || (drv === 'spredaj') === w.front); g.save(); g.fillStyle = GREEN; g.shadowColor = GREEN; g.shadowBlur = 44; g.globalAlpha = 0.6;
        for (const w of on) { const hh = w.r, hw = Math.max(9, w.r * w.wd / 2); g.fillRect(ox + w.x - hw, w.y - hh, hw * 2, hh * 2); }
        g.restore(); }
      CUT(g); yield;
      if (k) {   // (classic: an outline picture of this car)
        const t = tinted(c, '#49b8ff'); g.save(); g.globalAlpha = 0.9; g.shadowColor = '#49c8ff'; g.shadowBlur = 10;
        for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) g.drawImage(t, ox + dx, dy, cw, ch); g.restore();
        g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.82; g.drawImage(t, ox, 0, cw, ch); g.restore();
        g.save(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = bg; g.fillRect(0, 0, CW, PIC); g.restore();
        g.save(); g.globalAlpha = i ? 0.55 : 0.3; g.drawImage(c, ox, 0, cw, ch); g.restore();
      } else {   // (3D, 19. 12. po planu, zaslon-*.webp: the car in its own colours and shading; left its mirror faintly on the floor, right its driven wheels green)
        if (!i && ws.length) { const fl = Math.max(...ws.map(w => w.y + w.r)); g.save(); g.beginPath(); g.rect(0, fl, CW, PIC - fl); g.clip(); g.globalAlpha = 0.28;
          g.translate(0, 2 * fl); g.scale(1, -1); g.drawImage(c, ox, 0, cw, ch); g.restore(); }
        g.drawImage(c, ox, 0, cw, ch);
        if (i) { const on = ws.filter(w => drv === 'vsi' || (drv === 'spredaj') === w.front); g.save(); g.fillStyle = GREEN; g.shadowColor = GREEN; g.shadowBlur = 24;
          for (const w of on) { const hh = w.r, hw = Math.max(9, w.r * w.wd / 2); g.beginPath(); g.roundRect(ox + w.x - hw, w.y - hh, hw * 2, hh * 2, Math.min(hw, 8)); g.fill(); } g.restore(); }
      }
      CUT(g); yield;
      if (i && k) {   // (the green once more over it, soft: it glows)
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28; g.filter = 'blur(7px)'; g.drawImage(c, ox, 0, cw, ch); g.restore();
      } else if (!i) {   // (from its side: the wind over its own outline, from its front (right) to behind it)
        const rd = ridge(c), n = rd.length - 1, sy = PIC / c.height, env = [];
        for (let q = 0; q <= n; q++) env.push(rd[q] < 0 ? PIC : rd[q] * sy);
        for (let q = n - 1; q >= 0; q--) env[q] = Math.min(env[q], env[q + 1] + 5);    // (behind it the air comes down slowly)
        for (let q = 1; q <= n; q++) env[q] = Math.min(env[q], env[q - 1] + 16);       // (before it it rises quickly)
        const avg = (a, h) => a.map((_, q) => { let t = 0, m = 0; for (let j = -h; j <= h; j++) { const wg = h + 1 - Math.abs(j); t += a[Math.max(0, Math.min(n, q + j))] * wg; m += wg; } return t / m; });
        // (19. 12., točka 6 »veter«, po planu zaslon-levo.webp: twelve lines across the whole picture, from high on the left down to the
        // right; the upper six ride over its roof, the lower six run along its side through it, fainter over the car)
        g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = '#7fd0ff'; g.shadowBlur = 16;
        for (let l = 0; l < 12; l++) { const up = l < 6, a0 = 20 + (l * 7 % 12) * 26, a1 = 110 + (l * 5 % 12) * 28, off = up ? 10 + (5 - l) * 20 : 0, wob = (l * 37 % 11) / 11, ys = [];
          for (let q = 0; q <= n; q++) { const t = q / n, b = a0 + (a1 - a0) * t + Math.sin(t * (3 + wob * 3) + l * 1.3) * (10 + wob * 16);
            ys.push(Math.max(8, Math.min(PIC - 12, up ? Math.min(b, env[q] - off) : b))); }
          const sm = avg(ys, 5 + (l % 6));
          g.globalAlpha = up ? 1 : 0.55; g.strokeStyle = 'rgba(' + (l % 3 ? '150,215,255' : '235,246,255') + ',' + (0.9 - (l % 6) * 0.08) + ')'; g.lineWidth = l % 3 ? 5 : 8; g.beginPath();
          for (let q = 0; q <= n; q++) { const X = q * CW / n; q ? g.lineTo(X, sm[q]) : g.moveTo(X, sm[q]); }
          g.stroke(); if (l % 2) { CUT(g); yield; } }
        g.restore();
      }
      if (SU !== 1) { g.restore(); tyreTag(g, c, ws, ox, SU, GREEN, tyre); }
      // (the picture's own 3D mark stays; the lower edge runs into the picture's ground)
      g.globalCompositeOperation = 'destination-out'; const fd = g.createLinearGradient(0, PIC - 8, 0, PIC); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = fd; g.fillRect(0, PIC - 8, CW, 8);
      if (!i && k) { const bx = 1498, by = 67, rg = g.createRadialGradient(bx, by, 60, bx, by, 110); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(bx - 110, 0, 220, by + 110); }
      CUT(g); yield; x.drawImage(L, 0, 0);
      if (!i && !k) { const m = canvas(mk.width, mk.height), q = m.getContext('2d', { willReadFrequently: true }); q.scale(m.width / MK[2], m.height / MK[3]); q.beginPath(); q.roundRect(1436 - MK[0], 18 - MK[1], 132, 78, 39); q.fill();
        q.globalCompositeOperation = 'source-in'; q.drawImage(mk, 0, 0, MK[2], MK[3]); x.drawImage(m, ...MK); }   // (19. 12.: the plan's own 3D mark; cut round on a canvas of its own: a worker's clip has hard edges)
    }
    function mark(x, sx, sy) { const [X, Y, w, h] = MK, d = x.getImageData(Math.round(X * sx), Math.round(Y * sy), Math.round(w * sx), Math.round(h * sy)), c = canvas(d.width, d.height); c.getContext('2d', { willReadFrequently: true }).putImageData(d, 0, 0); return c; }
    function* numbers(x, i, k, nums, sx, sy) {
      const B = NB[k];
      const px = (X, Y) => { const d = x.getImageData(Math.round(X * sx), Math.round(Y * sy), 1, 1).data; return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'; };
      for (const [b, n] of nums.entries()) { yield;
        const [x0, x1] = B.bx[b], c0 = x0 + 14, lab = Math.min(x1 - 40, B.nx[b] + 400);
        const [r0, r1] = B.bxr[b], ym = (B.bar[0] + B.bar[1]) >> 1, tr = px(r1 - 6, ym), fl = px(r0 + 6, ym), bh = B.bar[1] - B.bar[0] + 1;
        // (its column of pixels read once, not a pixel a row; a picture of another height: by the row, as its rows overlap)
        const Y0 = Math.round(B.top * sy), one = sy === Math.round(sy) ? x.getImageData(Math.round(c0 * sx), Y0, 1, Math.round((B.bar[1] + 8) * sy) - Y0).data : null;
        const at = (y) => { if (!one) return px(c0, y); const q = (Math.round(y * sy) - Y0) * 4; return 'rgb(' + one[q] + ',' + one[q + 1] + ',' + one[q + 2] + ')'; };
        for (let y = B.top; y < B.bar[1] + 8; y++) { x.fillStyle = at(y); x.fillRect(c0, y, (y < B.clear ? lab : x1 - 20) - c0, 1); }
        x.fillStyle = tr; x.fillRect(r0, B.bar[0], r1 - r0, bh);
        const fx = r0 + (r1 - r0) * Math.max(0.02, Math.min(1, n.f));
        if (k) { x.fillStyle = fl; x.fillRect(r0, B.bar[0], fx - r0, bh); }
        else { const ge = x.createLinearGradient(r0, 0, fx, 0), hi = lite(fl); ge.addColorStop(0, fl); ge.addColorStop(1, hi); x.fillStyle = ge; x.fillRect(r0, B.bar[0], fx - r0, bh);   // (3D, po planu: lighter to its end,
          x.fillStyle = '#00163a'; for (let j = 1; j < 4; j++) x.fillRect(Math.round(r0 + (r1 - r0) * j / 4) - 2, B.bar[0], 4, bh); }                                                // four segments)
        x.fillStyle = '#fff'; x.fillRect(fx - 3, B.bar[0] - 4, 6, bh + 8);
        CUT(x); yield;
        const room = x1 - 30 - B.nx[b], ux = B.ux, wt = 800; let f = B.px;   // (19. 12., po planu: as big and bold as the plan's)
        const fit = () => { x.font = 'italic ' + wt + ' ' + f + 'px system-ui, sans-serif'; const w = x.measureText(n.t).width; x.font = 'italic 700 ' + ux + 'px system-ui, sans-serif';
          return Math.max(w + (n.u ? 18 + x.measureText(n.u).width : 0), !k && !b ? w * room / 470 : 0); };   // (3D, the first box: under its icon no wider than 470)
        while (fit() > room && f > 80) f -= 10;
        x.fillStyle = '#f4f7fb'; x.font = 'italic ' + wt + ' ' + f + 'px system-ui, sans-serif'; x.fillText(n.t, B.nx[b], B.base);
        if (n.u) { const w = x.measureText(n.t).width; x.font = 'italic 700 ' + ux + 'px system-ui, sans-serif'; x.fillText(n.u, B.nx[b] + w + 18, B.base); }
        CUT(x);
      }
    }
    // (x: the canvas with the plan's picture on it, W x H; the plan's 3D mark copied from it before the car goes over it)
    return function* (x, W, H, i, k, nums, car, drv, tyre) {
      const sx = W / 1600, sy = H / 864; CUT(x); yield;
      x.save(); try { x.scale(sx, sy); if (car) { yield* own(x, i, k, i || k ? null : mark(x, sx, sy), car, drv, tyre); CUT(x); yield; } yield* numbers(x, i, k, nums, sx, sy); } finally { x.restore(); }   // (finally: let go halfway, watch())
    };
    }
    const paintHere = painter((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
    // The screens' painter in a worker (25. 12. 2026: leafing through the cars, a canvas read back on the page's thread stood for up to 800 ms
    // on a slow machine, however little was drawn on it): it is given the pictures' files (img, by url) and the cars' pixels (car, rows from
    // the bottom up, the last 4 kept), and sends back a painted screen's pixels; null: it could not, painted here
    let scrW = null, scrN = 0; const scrs = new Map(), sent = new Map(); let mute = false;
    function screenJob() {
      const PAINT = painter((w, h) => new OffscreenCanvas(w, h)), IMG = new Map(), CAR = new Map();
      const pic = ({ px, w, h, wheels }) => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), r = w * 4; for (let y = 0; y < h; y++) d.data.set(px.subarray((h - 1 - y) * r, (h - y) * r), y * r); x.putImageData(d, 0, 0); c.wheels = wheels; return c; };
      onmessage = async ({ data: q }) => {
        if (q.img) { IMG.set(q.url, q.img); return; }
        if (q.side) { CAR.delete(q.key); CAR.set(q.key, { side: pic(q.side), top: pic(q.top) }); while (CAR.size > 4) CAR.delete(CAR.keys().next().value); return; }
        try {
          const b = await createImageBitmap(IMG.get(q.url)), car = q.key ? CAR.get(q.key) : null; if (b.width !== q.W || b.height !== q.H || (q.key && !car)) throw 0;
          const x = new OffscreenCanvas(q.W, q.H).getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); b.close();
          for (const _ of PAINT(x, q.W, q.H, q.i, q.k, q.nums, car, q.drv, q.tyre)); const px = x.getImageData(0, 0, q.W, q.H).data.buffer; postMessage([q.n, px], [px]);
        } catch (_) { postMessage([q.n, null]); }
      };
    }
    function screenW() {
      if (scrW !== null) return scrW; scrW = false;
      try { if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap || !window.fetch) return scrW;
        const u = URL.createObjectURL(new Blob([painter + '\n(' + screenJob + ')()'], { type: 'text/javascript' })); scrW = new Worker(u); URL.revokeObjectURL(u);
        scrW.onmessage = (e) => { mute = false; const f = scrs.get(e.data[0]); scrs.delete(e.data[0]); if (f) f(e.data[1]); };
        scrW.onerror = () => { scrW = false; for (const f of scrs.values()) f(null); scrs.clear(); };
      } catch (_) { scrW = false; }
      return scrW;
    }
    // (its picture's file sent to the worker once; sent: 1 on its way, 0 on its way for over 3 s: not waited for any more, 2 there; it did
    // not come: forgotten, asked for again the next time)
    function sendPic(url) { if (sent.has(url)) return; sent.set(url, 1); const late = setTimeout(() => { sent.set(url, 0); }, 3000); fetch(url).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(img => { if (scrW) scrW.postMessage({ url, img }); sent.set(url, 2); }).catch(() => { sent.delete(url); }).then(() => { clearTimeout(late); }); }
    function sendCar(key, q) { const P = [q.side, q.top].map(c => { const px = c.px; c.px = null; return px && { px, w: c.width, h: c.height, wheels: c.wheels }; }); if (P[0] && P[1] && screenW()) scrW.postMessage({ key, side: P[0], top: P[1] }, [P[0].px.buffer, P[1].px.buffer]); }
    // (a screen painted: its canvas kept, not made anew; px: its pixels, put on it a strip a step)
    function* paint(i, im, nums, car) {
      const k = st.classic ? 1 : 0, W = im.naturalWidth || im.width || 1600, H = im.naturalHeight || im.height || 864, url = SCREEN(i, st.classic, st.drv), tyre = tyreName();
      const cv = cvs[i] || (cvs[i] = document.createElement('canvas')); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const x = cv.getContext('2d', { willReadFrequently: true }); let px = null;
      if (!Garage3D.atOnce && screenW() && !mute) {
        sendPic(url); while (sent.get(url) === 1 && !Garage3D.atOnce) yield 2;
        if (sent.get(url) === 2 && scrW && !Garage3D.atOnce) { const n = ++scrN; let there = false; const late = setTimeout(() => { there = mute = true; }, 3000);   // (no answer in 3 s: painted here, one that comes later is dropped; mute: not asked again until it says something)
          try { scrs.set(n, (b) => { px = b; there = true; }); scrW.postMessage({ n, url, W, H, i, k, nums: nums[i], key: car ? car.sent : null, drv: st.drv, tyre }); while (!there && !Garage3D.atOnce) yield 2; } finally { clearTimeout(late); scrs.delete(n); } }
      }
      if (px) { for (let y = 0; y < H; y += 144) { const h = Math.min(144, H - y); x.putImageData(new ImageData(new Uint8ClampedArray(px, y * W * 4, h * W * 4), W, h), 0, y); yield; } return { cv, px }; }
      x.clearRect(0, 0, W, H); x.drawImage(im, 0, 0); yield* paintHere(x, W, H, i, k, nums[i], car, st.drv, tyre); return { cv, px };
    }
    function tyreName() {
      const c = Garage3D.cur, n = c && c.spec && c.spec.deli && c.spec.deli.gume, en = typeof Lang !== 'undefined' && Lang.cur === 'en' ? 1 : 0, E = window.GarageShop && GarageShop.EL.gume;
      if (n && E) { const t = E.c[Math.floor((n - 1) / 4)], o = t && t[1][(n - 1) % 4]; if (o) return o[0][en]; }
      const d = typeof DELI_DATA !== 'undefined' && DELI_DATA.elementi.find(e => e.id === 'gume'), sr = d && d.serijsko;
      return sr ? (en ? sr.ime_en : sr.ime) : (en ? 'Touring' : 'Potovalne');
    }
    let AP = null;   // (the screens being painted in steps, watch())
    function apply() { if (AP) { AP.stop(); AP = null; } const M = Garage3D.cur && Garage3D.cur.M; Garage3D.work(applyG(M ? carPics() : null), 2).run(); }
    // (a screen after another, each sent to the graphics in a frame of its own)
    function* applyG(car) {
      const d = drvOf(), c = Garage3D.cur, M = c && c.M, nums = numsOf(M); st.nums = nums; st.drv = d; st.carId = M ? M.id : null;
      for (const [i, pm] of st.screens.entries()) { const t3 = pm.userData.map3d, t = texAt(SCREEN(i, st.classic, d), t3);
        let m = t;
        const ready = (im) => !!im && (im.complete !== undefined ? im.complete && im.naturalWidth > 0 : im.width > 0);   // (a picture loaded, or the built one: a canvas or bitmap)
        if (nums && ready(t.image)) {
          const ct = pm.userData.numTex || (pm.userData.numTex = new THREE.CanvasTexture(document.createElement('canvas')));
          for (const k of ['flipY', 'anisotropy', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'generateMipmaps']) ct[k] = t3[k];
          if ('colorSpace' in t3) ct.colorSpace = t3.colorSpace; if ('encoding' in t3) ct.encoding = t3.encoding;
          ct.repeat.copy(t3.repeat); ct.offset.copy(t3.offset);
          const { cv, px } = yield* paint(i, t.image, nums, car); ct.image = cv; ct.src = t; m = ct; yield* Garage3D.texG(ct, cv, cv.getContext('2d'), px);   // (src: the picture under the numbers, for the test)
        } else if (nums && t.image && t.image.addEventListener && !ready(t.image)) { t.image.addEventListener('load', () => { if (window.__garage && __garage.hold) apply(); else st.again = true; }, { once: true });
          if (pm.material.map === pm.userData.numTex) m = pm.material.map; }   // (still loading: the last picture stays; there: painted again, watch())
        if (pm.material.map !== m) { pm.material.map = m; pm.material.needsUpdate = true; }
        Garage3D.redraw(); yield; }
      st.carKey = car ? car.key : null; st.own = !!car;
    }
    function setClassic(v) { st.classic = !!v; apply(); return st.classic; }
    // (the car changed: its drive and id checked every frame, the pictures changed or redrawn only when it is another; the numbers also while
    // the finger turns the car: the old car's never stay beside the new one, their car's pictures wait)
    function watch() { const c = Garage3D.cur, id = c && c.M ? c.M.id : null, key = c && c.spec && Garage3D.carKey ? Garage3D.carKey(c.spec) : null;
      const go = (car) => { const w = Garage3D.work(applyG(car), car ? 2 : 0.5, () => { st.carKey = car ? car.key : null; }); w.key = key; w.id = id; w.drv = drvOf(); w.car = !!car; AP = w.done ? null : w; };
      if (AP && (AP.done || AP.id !== id || AP.drv !== drvOf() || (AP.car && AP.key !== key))) { AP.stop(); AP = null; }
      if (!st.screens.length || AP) { /* being painted */ }
      else if (st.again && id === st.carId && drvOf() === st.drv) { st.again = false; go(st.own ? carPics(true) || null : null); }   // (a picture of the screens' loaded)
      else if (drvOf() !== st.drv || id !== st.carId) go(null);   // (another car: its numbers first, its pictures once they are there)
      else if (key !== st.carKey) { if (!c.M) go(null); else { const e = carPics(true); if (e && !Garage3D.swapping && !Garage3D.turning) go(e); } }   // (carPics first: it lets another car's go)
      requestAnimationFrame(watch); }
    const _rc = new THREE.Raycaster(), _v2 = new THREE.Vector2();
    // a tap at (x, y) css px on the canvas: on a monitor (its screen, bezel, housing, neck or base)?
    function hit(x, y) {
      if (!st.roots.length || !st.roots[0].visible) return false; const el = Garage3D.renderer.domElement;
      _v2.set(x / el.clientWidth * 2 - 1, 1 - y / el.clientHeight * 2); Garage3D.camera.updateMatrixWorld(); _rc.setFromCamera(_v2, Garage3D.camera); _rc.layers.enableAll();
      return _rc.intersectObjects(st.roots, true).length > 0;
    }
    function f32(b64) { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Float32Array(u.buffer); }
    // the shelf top's decals on a polar grid (nr radii r0..r1, nb angles b0..b1): ao multiplies what is under it, glow is added to it
    function decals(d) {
      for (const x of st.decals) Garage3D.scene.remove(x); st.decals = [];
      const n = d.nr * d.nb, pos = new Float32Array(n * 3), idx = new Uint32Array((d.nr - 1) * (d.nb - 1) * 6);
      for (let i = 0; i < d.nr; i++) { const r = d.r0 + (d.r1 - d.r0) * i / (d.nr - 1);
        for (let j = 0; j < d.nb; j++) { const b = d.b0 + (d.b1 - d.b0) * j / (d.nb - 1), k = (i * d.nb + j) * 3;
          pos[k] = CX + r * Math.sin(b + 0.3); pos[k + 1] = SHELF_Y + 0.0006; pos[k + 2] = CZ + r * Math.cos(b + 0.3); } }
      let q = 0;
      for (let i = 0; i < d.nr - 1; i++) for (let j = 0; j < d.nb - 1; j++) { const a = i * d.nb + j, b = a + 1, c = a + d.nb, e = c + 1;
        idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = e; }
      const mk = (col, blend, order) => {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: blend, transparent: true, depthWrite: false, side: THREE.DoubleSide,
          polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
        m.layers.set(1); m.renderOrder = order; m.frustumCulled = false; Garage3D.scene.add(m); st.decals.push(m); return m;
      };
      if (d.ao) mk(f32(d.ao), THREE.MultiplyBlending, 5);
      if (d.glow) mk(f32(d.glow), THREE.AdditiveBlending, 6);
      return st.decals.length;
    }
    // (the built 3D pictures kept by their urls; the other style's pictures for this drive loaded with them; the drive watched)
    const preload = (urls) => { st.drv = drvOf(); st.screens.forEach((pm, i) => { const t3 = pm.userData.map3d = pm.material.map; texs.set(urls[i], t3);
      texAt(SCREEN(i, true, st.drv), t3); }); if (!st.watch) { st.watch = true; requestAnimationFrame(watch); } };
    return { build, clear, matte, lit, show, decals, setClassic, hit, preload, st };
  })();

  ((out) => {
    const T = THREE;
    // ---- the game's shelf, from js/garage3d.js: PC, pcP(r, b, y) = [r sin b, y, PC.wc + r cos b], MF = M4(0, 0, 0.2, 0, 0.3, 0), slot(4) ----
    const PCG = { slot: 9.737, a4: SVCB, wc: -4.2992, H: 0.9715, R: 10 }, MFA = 0.3, MFZ = 0.2;   // (the button's place along the shelf)
    const PCM = PCM_; //   // message 18: the cabinet moved PCM metres toward the car (the game: MFC = M4(-sin(0.3) PCM, 0, 0.2 - cos(0.3) PCM, 0, 0.3, 0))
    const shelfPt = (r, b, y = 0) => new T.Vector3(-Math.sin(MFA) * PCM + PCG.wc * Math.sin(MFA) + r * Math.sin(b + MFA), PCG.H + y, PCG.wc * Math.cos(MFA) + MFZ - Math.cos(MFA) * PCM + r * Math.cos(b + MFA));
    const CEN = shelfPt(PCG.slot + SVCR, PCG.a4);                                                   // the game's button centre on the shelf top: slot(4)
    const RAD = new T.Vector3(Math.sin(PCG.a4 + MFA), 0, Math.cos(PCG.a4 + MFA));            // out of the wall, toward the shelf's front edge
    const TNG = new T.Vector3(Math.cos(PCG.a4 + MFA), 0, -Math.sin(PCG.a4 + MFA));           // along the shelf (to the right on the screen)
    const GAME_R = 0.2;                 // the radius of the game's foot (cylA(..., 0.2, 0.04, ...))
    const SC0 = 0.2 / 0.21;             // the plan flange's bottom radius 0.21 -> the game foot's 0.20
    const ANG0 = 0.3;                   // the decal's turn about the vertical: the wrench's axis horizontal on the phone screen (= the frozen camera's yaw; solveAng() gives 0.3 there)
    const SEG = 128;                    // round the axis (the plan: 48); at twice the phone's resolution a chord's sag is under 0.1 px
  
    // ---- ported from the plan (kl_kljuc.patch): the cap's shape, the wrench's outline, the cap's drawing and decal ----
    const KLR = 0.135, KLB = 0.135 * 0.18, KLY = 0.1;
    const klDomeY = (r) => KLY + KLB * Math.sqrt(Math.max(0, 1 - (r / KLR) * (r / KLR)));
    const klWrenchPts = (L, ends, o = {}) => { const rh = L * (o.rh || 0.18), w = L * (o.w || 0.15), sh = rh * (o.sh || 0.44), ec = rh * (o.ec || 0.2), a0 = Math.asin(w / 2 / rh), as = Math.asin(sh / rh), xc = L / 2 - rh, step = o.step || 0.003;
      const arc = (out, cx, cy, r, t0, t1, n) => { for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
      const head = (kind) => { const p = [];
        if (kind === 'ring') arc(p, 0, 0, rh, -(Math.PI - a0), Math.PI - a0, 40);
        else { arc(p, 0, 0, rh, -(Math.PI - a0), -as, 22); const xo = rh * Math.cos(as), n = Math.max(1, Math.ceil((xo - ec) / step)); for (let i = 1; i <= n; i++) p.push([xo + (ec - xo) * i / n, -sh]);
          arc(p, ec, 0, sh, -Math.PI / 2, -Math.PI * 1.5, 18); for (let i = 1; i <= n; i++) p.push([ec + (xo - ec) * i / n, sh]); arc(p, 0, 0, rh, as, Math.PI - a0, 22); }
        return p; };
      const xa = -xc + rh * Math.cos(a0), xb = xc - rh * Math.cos(a0), ns = Math.max(1, Math.ceil((xb - xa) / step)), out = [];
      for (let i = 0; i < ns; i++) out.push([xa + (xb - xa) * i / ns, -w / 2]);
      head(ends[1]).forEach(([x, y]) => out.push([xc + x, y]));
      for (let i = 1; i < ns; i++) out.push([xb + (xa - xb) * i / ns, w / 2]);
      head(ends[0]).reverse().forEach(([x, y]) => out.push([-xc - x, y]));
      const holes = []; [[0, -xc], [1, xc]].forEach(([k, cx]) => { if (ends[k] !== 'ring') return; const h = []; arc(h, cx, 0, rh * (o.hole || 0.5), 0, -Math.PI * 2, 28); h.pop(); holes.push(h); });
      for (let i = out.length - 1; i > 0; i--) { const a = out[i], b = out[i - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) out.splice(i, 1); }
      return { outer: out, holes, rh, w }; };
    const klPath = (g, W, map) => { g.beginPath(); [W.outer].concat(W.holes).forEach(pl => { pl.forEach(([x, y], i) => { const [px, py] = map(x, y); if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.closePath(); }); };
    const klFill = (g, W, map, col) => { g.fillStyle = col; klPath(g, W, map); g.fill('evenodd'); };
    // the plan's klCapTex: a square canvas over the cap (x to the right, y up = away from the camera), fn(g, map, px per metre).
    // HERE the drawing is white on opaque black and serves as the decal's ALPHA map (the decal's colour is the material's plain white):
    // with the plan's "white on transparent" colour map the filtered edge texels mix toward transparent black = a dark fringe.
    const klCapTex = (fn, N) => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#000000'; g.fillRect(0, 0, N, N);
      const map = (x, y) => [(x + KLR) / (2 * KLR) * N, (KLR - y) / (2 * KLR) * N]; fn(g, map, N / (2 * KLR));
      const t = new T.CanvasTexture(c), r = Garage3D.renderer; t.anisotropy = r ? Math.min(16, r.capabilities.getMaxAnisotropy()) : 8; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; return t; };
    const WR3 = { L: 0.224, ends: ['ring', 'open'], o: { rh: 0.165, w: 0.135 }, ringR: 0.1265, ringW: 0.0075 };        // KL.type 3: the big wrench with the thin ring line
    const klCapDecal = (P, tex, ang, mat) => { const g = new T.SphereGeometry(KLR + 0.0004, SEG, 12, 0, Math.PI * 2, 0, Math.PI / 2), pa = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < pa.count; i++) uv.setXY(i, 0.5 + pa.getX(i) / (2 * KLR), 0.5 - pa.getZ(i) / (2 * KLR));
      const m = new T.Mesh(g, new T.MeshPhongMaterial(Object.assign({ alphaMap: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }, mat)));
      m.scale.y = KLB / KLR; m.position.y = KLY; m.rotation.y = ang; m.renderOrder = 2; P.add(m); return m; };
    // the plan's amCyl: r0 at the top, r1 at the bottom, h high, standing on y
    const amCyl = (P, mat, r0, r1, h, y, seg = SEG) => { const m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), mat); m.position.y = y + h / 2; P.add(m); return m; };
  
    // ---- materials: plain MeshPhong (as mon.js), tuned for the game's lights by material parameters only (colour, emissive, specular, shininess) ----
    // The plan's values (AL 0x949eaa / spec 0x7a828c / 70, NV 0x1c2c5e / 0x34446c / 70, STL 0xaab2bc / 0xdddddd / 120, RD 0xd8202a / 0x666666 / 90 /
    // emissive 0x2a0204, white decal) blow out under the game's lights: an upward face gets about 1.5 x its colour from the hemisphere + key light,
    // a face toward the camera 0.66 x, and everything above 1.2 feeds the game's bloom (a glow far outside the button). The game's own materials
    // are lit flatter by private room-light shader chunks that plain Phong does not get. So each albedo A is split into colour = c x A and
    // emissive = e x A: a face up shows about (1.5 c + e) A, a face toward the camera (0.66 c + e) A. Albedos: flange (0.655, 0.70, 0.753),
    // pedestal (0.119, 0.187, 0.40), collar (0.84, 0.85, 0.87), cap 0xd8202a, decal (0.968, 0.978, 1.0); the whites land on the game's own white
    // (display about 230 at this place of the picture, as the game's white ring and its word SERVICE), nothing reaches the bloom's threshold.
    const MAT0 = {
      AL:  { color: 0x78818a, emissive: 0x25272a, specular: 0x0c0c0c, shininess: 30, reflectivity: 0 },   // the base flange: light grey (c 0.72, e 0.22)
      NV:  { color: 0x131e3f, emissive: 0x0d142b, specular: 0x212e47, shininess: 40, reflectivity: 0 },   // the pedestal: navy with a mild sheen (c 0.62, e 0.42)
      STL: { color: 0x85868a, emissive: 0x4b4c4e, specular: 0x1a1a1a, shininess: 45, reflectivity: 0 },   // the collar ring: near white (c 0.62, e 0.35)
      // the cap: glossy red (c 0.48, e 0.43). The specular gives the soft highlight of the user's crop at the cap's upper left (the game's back
      // light; display peak G about 190, as in the crop; grey 0x575757 / 40 gave only 122). Its red part is kept low: with a grey specular of this
      // strength the highlight passes the bloom's threshold and glows outside the button. The game's key light (nearly behind the camera) puts its
      // own glint on the narrow red rim before the ring line, at the front; the game's present button has the same highlight at its front.
      RD:  { color: 0x680f14, emissive: 0x5d0e12, specular: 0x4a8c8c, shininess: 58, reflectivity: 0 },
      DEC: { color: 0x999b9e, emissive: 0x4d4d4f, specular: 0x000000, shininess: 30 },                    // the wrench and the ring line: white (c 0.62, e 0.31)
      // the optional label plate (opt.plate); its print (navy, white, gold) is the material's map and emissive map, these greys weigh it
      PLT: { color: 0x75787d, emissive: 0x575757, specular: 0x000000, shininess: 30 },                    // the flat plate (a face up: about 1.03 x its print)
      PFC: { color: 0x91959c, emissive: 0x666666, specular: 0x000000, shininess: 30 },                    // the prism plate's name face (60 degrees steep: about 1.03 x)
      PGD: { color: 0x8c701c, emissive: 0x614e13, specular: 0x222222, shininess: 30 },                    // the prism plate's gold ridge and back foot
    };
    const st = { root: null, meshes: [], body: [], decal: null, plate: [], tex: [], env: null, keep: new Map(), flat: [], cut: null, opt: null, last: null };
    const findEnv = () => { let e = null; Garage3D.scene.traverse(o => { const m = o.material; if (e || !m) return; for (const q of Array.isArray(m) ? m : [m]) if (q && q.envMap && q.envMap.isCubeTexture) { e = q.envMap; break; } }); return e; };
    const phong = (o) => { const p = Object.assign({}, o), rf = p.reflectivity || 0; delete p.reflectivity; if (st.env && rf > 0) Object.assign(p, { envMap: st.env, combine: T.MixOperation, reflectivity: rf }); return new T.MeshPhongMaterial(p); };
  
    // ---- the camera's picture: CSS px on the canvas, and phone px (the picture 1080 wide) ----
    const _v = new T.Vector3();
    const cssPx = (p) => { const c = Garage3D.camera, el = Garage3D.renderer.domElement; _v.copy(p).project(c); return [(_v.x + 1) / 2 * el.clientWidth, (1 - _v.y) / 2 * el.clientHeight, _v.z]; };
    const phPx = (p) => { const el = Garage3D.renderer.domElement, k = 1080 / el.clientWidth, q = cssPx(p); return [q[0] * k, q[1] * k, q[2]]; };
    const r2 = (v) => Math.round(v * 100) / 100;
    // a point of the cap's surface (decal frame: x along the wrench, y up, -z = the canvas's up) -> world
    const capPt = (x, z, ang, sc) => { const c = Math.cos(ang), s = Math.sin(ang), r = Math.hypot(x, z); return new T.Vector3(CEN.x + sc * (x * c + z * s), CEN.y + sc * klDomeY(r), CEN.z + sc * (-x * s + z * c)); };
    const wrenchEnds = (ang, sc) => { const a = phPx(capPt(-WR3.L / 2, 0, ang, sc)), b = phPx(capPt(WR3.L / 2, 0, ang, sc)); return { ring: [a[0], a[1]], jaw: [b[0], b[1]], dy: b[1] - a[1], dx: b[0] - a[0] }; };
    // the turn at which the wrench's axis is horizontal in the present camera's picture, the ring end at the left
    function solveAng(sc = SC0) { Garage3D.camera.updateMatrixWorld(); let lo = ANG0 - 0.6, hi = ANG0 + 0.6; const f = (a) => wrenchEnds(a, sc).dy; let flo = f(lo), fhi = f(hi); if (flo * fhi > 0) return null;
      for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, fm = f(m); if (flo * fm <= 0) { hi = m; fhi = fm; } else { lo = m; flo = fm; } } const a = (lo + hi) / 2; return wrenchEnds(a, sc).dx > 0 ? a : null; }
    const box = (pts) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const p of pts) { const q = phPx(p); b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); } return b.map(r2); };
    const meshPts = (list) => { const out = []; for (const m of list) { m.updateWorldMatrix(true, false); const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) out.push(new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); } return out; };
    const circle = (r, y, n = 720) => { const out = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; out.push(new T.Vector3(CEN.x + r * Math.cos(t), CEN.y + y, CEN.z + r * Math.sin(t))); } return out; };
  
    // ---- the game's own meshes on the shelf ----
    function shelf() {
      if (__scout && __scout.shelf) { const S = __scout.shelf(); if (S.chest && S.signs) return S; }
      const ch = Garage3D.scene.children, o = {};
      o.signs = ch.find(c => c.isMesh && c.renderOrder === 2 && c.material.map && c.geometry.attributes.position.count === 54);
      o.chest = ch.find(c => { if (!c.isMesh || !c.geometry.attributes.gloss || !c.castShadow) return false; if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); const b = c.geometry.boundingBox; return CEN.x > b.min.x && CEN.x < b.max.x && CEN.z > b.min.z && CEN.z < b.max.z && b.max.y > CEN.y && b.min.y < CEN.y; });
      return o;
    }
    // the triangles of the game's button in the chest mesh: standing over the shelf top, within 0.26 m of the slot (nothing else is there within 0.6 m)
    const gameTris = (P, ix, n) => { const H = PCG.H, id = (k) => ix ? ix.array[k] : k, out = [];
      for (let t = 0; t < n; t++) { const i = [id(t * 3), id(t * 3 + 1), id(t * 3 + 2)]; let cx = 0, cz = 0, y0 = 1e9, y1 = -1e9;
        for (const j of i) { cx += P[j * 3] / 3; cz += P[j * 3 + 2] / 3; y0 = Math.min(y0, P[j * 3 + 1]); y1 = Math.max(y1, P[j * 3 + 1]); }
        if (y0 > H - 1e-3 && y1 > H + 1e-3 && Math.hypot(cx - CEN.x, cz - CEN.z) < 0.26) out.push(i); }
      return out; };
    // Removes ONLY the game's present button (its triangles collapsed to a point far below, as __scout._cut does) and, with keepLabel === false,
    // also the game's word SERVICE (the signs' last quad, by the draw range). Undo: restoreGame(), or __scout.restoreShelf().
    function hideGame(keepLabel = true) {
      const S = shelf(), out = { tris: 0, label: 'kept' }; if (!S.chest) return { err: 'no chest mesh' };
      const a = S.chest.geometry.attributes.position, P = a.array, ix = S.chest.geometry.index;
      if (!S.chest.userData.P0) S.chest.userData.P0 = P.slice();                               // (what __scout.restoreShelf() puts back)
      const tr = gameTris(P, ix, (ix ? ix.count : a.count) / 3);
      if (tr.length) { if (!st.cut) st.cut = { mesh: S.chest, v: new Map() };
        for (const i of tr) for (const j of i) { if (!st.cut.v.has(j)) st.cut.v.set(j, [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]]); }
        for (const i of tr) for (const j of i) { P[j * 3] = 0; P[j * 3 + 1] = -50; P[j * 3 + 2] = 0; }
        a.needsUpdate = true; }
      out.tris = tr.length;
      if (keepLabel === false && S.signs) { const g = S.signs.geometry, d = g.drawRange; if (!st.signs) st.signs = { mesh: S.signs, start: d.start, count: d.count };
        if (d.start >= 48) g.setDrawRange(48, 0); else g.setDrawRange(d.start, Math.min(d.count, 48 - d.start)); out.label = 'hidden'; }
      return out;
    }
    function restoreGame() { let n = 0;
      if (st.cut) { const a = st.cut.mesh.geometry.attributes.position, P = a.array; st.cut.v.forEach((p, j) => { P[j * 3] = p[0]; P[j * 3 + 1] = p[1]; P[j * 3 + 2] = p[2]; n++; }); a.needsUpdate = true; st.cut = null; }
      if (st.signs) { st.signs.mesh.geometry.setDrawRange(st.signs.start, st.signs.count); st.signs = null; }
      return { verts: n }; }
    // the game's button as it stands (or stood) in the chest mesh: its picture box, its foot's centre
    function gameInfo() { const S = shelf(); if (!S.chest) return null; const a = S.chest.geometry.attributes.position, ix = S.chest.geometry.index, P = S.chest.userData.P0 || a.array, tr = gameTris(P, ix, (ix ? ix.count : a.count) / 3);
      if (!tr.length) return { tris: 0 }; const pts = [], foot = [0, 0, 0];
      for (const i of tr) for (const j of i) { const p = new T.Vector3(P[j * 3], P[j * 3 + 1], P[j * 3 + 2]); pts.push(p); if (p.y < PCG.H + 0.041 && Math.hypot(p.x - CEN.x, p.z - CEN.z) > 0.19) { foot[0] += p.x; foot[1] += p.z; foot[2]++; } }
      return { tris: tr.length, bbox: box(pts), footCentre: foot[2] ? [foot[0] / foot[2], foot[1] / foot[2]] : null, top: Math.max(...pts.map(p => p.y)) - PCG.H }; }
  
    // ---- the button ----
    function clear() { if (st.keep.size) lit(); if (st.root) { if (st.root.parent) st.root.parent.remove(st.root); st.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      for (const t of st.tex) t.dispose(); Object.assign(st, { root: null, meshes: [], body: [], decal: null, plate: [], pinfo: null, tex: [], opt: null, last: null }); }
    function build(opt = {}) {
      clear(); Garage3D.camera.updateMatrixWorld();
      const sc = opt.scale || SC0, ang = opt.ang === 'auto' ? solveAng(sc) : (typeof opt.ang === 'number' ? opt.ang : ANG0), seg = opt.seg || SEG;
      st.env = opt.env === false ? null : findEnv();
      const mo = opt.mat || {}, M = {}; for (const k in MAT0) M[k] = Object.assign({}, MAT0[k], mo[k] || {});
      const R = new T.Group(); R.name = 'svc'; const P = new T.Group(); P.position.copy(CEN); P.scale.setScalar(sc); R.add(P);      // (R: the root in the world's metres; P: the button in the plan's)
      // the plan's body (amPart, v === 1): flange, pedestal, collar, the cap's foot, the cap
      const AL = phong(M.AL), NV = phong(M.NV), STL = phong(M.STL), RD = phong(M.RD);
      const flange = amCyl(P, AL, 0.2, 0.21, 0.02, 0, seg), ped = amCyl(P, NV, 0.15, 0.17, 0.05, 0.02, seg);
      const col = new T.Mesh(new T.TorusGeometry(0.15, 0.016, 12, seg), STL); col.rotation.x = Math.PI / 2; col.position.y = 0.074; P.add(col);
      const foot = amCyl(P, RD, 0.135, 0.14, 0.03, 0.07, seg);
      const cap = new T.Mesh(new T.SphereGeometry(0.135, seg, 12, 0, Math.PI * 2, 0, Math.PI / 2), RD); cap.scale.y = 0.18; cap.position.y = 0.1; P.add(cap);
      // KL.type 3: the big flat wrench (ring end at -x, open jaw at +x) and the thin ring line, white
      const Wp = klWrenchPts(WR3.L, WR3.ends, WR3.o);
      const tex = klCapTex((g, map, s) => { klFill(g, Wp, map, '#ffffff'); const [cx, cy] = map(0, 0); g.strokeStyle = '#ffffff'; g.lineWidth = WR3.ringW * s; g.beginPath(); g.arc(cx, cy, WR3.ringR * s, 0, Math.PI * 2); g.stroke(); }, opt.tex || 2048);
      st.tex.push(tex);
      const dec = klCapDecal(P, tex, ang, Object.assign({}, M.DEC, st.env && M.DEC.reflectivity > 0 ? { envMap: st.env, combine: T.MixOperation } : { reflectivity: 0 }));
      st.body = [flange, ped, col, foot, cap]; st.decal = dec; st.meshes = st.body.concat([dec]);
      for (const m of st.body) { m.castShadow = opt.cast !== false; m.receiveShadow = !!opt.recv; }
      dec.castShadow = false; dec.receiveShadow = !!opt.recv;
      st.pinfo = null; if (opt.plate) plate(R, opt, sc, M);
      R.traverse(o => o.layers.set(opt.layer == null ? 1 : opt.layer));      // layer 1: only the main camera draws it (not the floor's mirror, not the cube map); it still casts
      Garage3D.scene.add(R); R.updateMatrixWorld(true);
      st.root = R; st.opt = Object.assign({}, opt, { scale: sc, ang }); st.mats = M;
      return info();
    }
    // ---- the optional label plate in front of the button (opt.plate); use it with hideGame(false): it lies where the game's word SERVICE is ----
    // 'plan': the plan's own label of this button, the one in the user's crop (the base scene's pdTag + hNameTex), in the plan's own size: a
    //   flat navy plate 0.30 x 0.032 m, 3 mm thick, lying on the top 24.4 cm before the button's centre (1.8 cm before the flange), along the
    //   top's front edge; white 'SERVICE' (900 72 px on a row of 96, base line 75), a gold line of 9 px under it. In the button's scale. The
    //   game's camera looks at the shelf flatter (39 degrees) than the plan's (49): the letters come out only about 4.7 phone px high.
    // true / 'flat': the same plate laid out for the phone picture, as it LOOKS in the user's crop: the plate's depth x opt.plateD (1.55: on the
    //   screen 0.073 of the flange's width, as in the crop), the print 900 80 px on the row of 96 (capitals about 7.3 phone px, the game's own
    //   word has 7.2), 0.8 cm before the flange, its front edge 1.9 cm behind the top's front edge; the width stays 0.30 m.
    // opt.plateK (1) makes a flat plate larger about its back edge. opt.plateAt says where along the shelf a plate lies (always parallel to the
    //   top's front edge): 'radial' = straight before the button, where the game's word SERVICE is (on the phone 34 px right of the button's
    //   centre line; 'plan' and 'np3' by default); 'screen' = centred under the button in the frozen phone frame, as in the crop (true / 'flat'
    //   by default); 'auto' = the same, solved in the present camera; a number = the shelf angle itself.
    // 'np3': the plan's decided name plate of the rack (odlocitve.md: NP.type 3; np_regal_np.patch): a navy "toblerone" prism, the name on its
    //   front slope (60 degrees steep), gold lines at the slope's foot and top, a gold ridge and back foot. Here in the world's metres: the
    //   face 3.4 cm (opt.plateH), its front foot 1.3 cm behind the top's front edge (opt.plateFront = its radius; where the game's word ends):
    //   low enough to hide nothing of the button from the frozen camera. Under the game's key light neither plate throws a shadow on the top.
    const PFONT = 'Roboto, Arial, sans-serif';
    const PLD = 1.55;                   // true / 'flat': the plate's depth, times the plan's 0.032 m
    const PLU = 0.0743;                 // 'screen': the ground direction (its angle from +z) from the button's centre along which a plate lies centred under the button in the frozen phone frame (solvePlate() gives it there; the radial direction is a4 + 0.3 = 0.4074)
    const ARC = shelfPt(0, 0);          // the centre of the shelf's arc
    // the shelf angle of the point where the ray from the button's centre in the ground direction beta meets the radius rm
    const plateB = (beta, rm) => { const ux = Math.sin(beta), uz = Math.cos(beta), ex = CEN.x - ARC.x, ez = CEN.z - ARC.z, eu = ex * ux + ez * uz, s = -eu + Math.sqrt(eu * eu + rm * rm - PCG.slot * PCG.slot);
      return Math.atan2(ex + s * ux, ez + s * uz) - MFA; };
    const plateCorners = (b, r0, r1, hw) => { const t = b + MFA, c = shelfPt((r0 + r1) / 2, b), out = [];
      for (const dr of [(r0 - r1) / 2, (r1 - r0) / 2]) for (const s of [-hw, hw]) out.push(new T.Vector3(c.x + s * Math.cos(t) + dr * Math.sin(t), c.y, c.z - s * Math.sin(t) + dr * Math.cos(t))); return out; };
    const xMid = (pts) => { let a = 1e9, b = -1e9; for (const p of pts) { const x = phPx(p)[0]; if (x < a) a = x; if (x > b) b = x; } return (a + b) / 2; };
    // where a plate (between the radii r0 and r1, half as wide as hw) lies centred under the button's footprint in the PRESENT camera's picture:
    // { beta: the ground direction from the button's centre, b: the plate's shelf angle }; null if there is no such place near the button
    function solvePlate(sc = SC0, r0 = PCG.slot + (0.2185 + 0) * SC0, r1 = PCG.slot + (0.2185 + 0.032 * PLD) * SC0, hw = 0.15 * SC0) { Garage3D.camera.updateMatrixWorld();
      const cx = xMid(circle(sc * 0.21, 0)), rm = (r0 + r1) / 2, f = (be) => xMid(plateCorners(plateB(be, rm), r0, r1, hw)) - cx;
      let lo = PLU - 0.5, hi = PLU + 0.5, flo = f(lo), fhi = f(hi); if (!(flo * fhi <= 0)) return null;
      for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, fm = f(m); if (flo * fm <= 0) { hi = m; fhi = fm; } else { lo = m; flo = fm; } }
      const be = (lo + hi) / 2; return { beta: be, b: plateB(be, rm) }; }
    const plateTex = (Wd, Hd, draw) => { const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); g.scale(c.width / Wd, c.height / Hd); draw(g);
      const t = new T.CanvasTexture(c), r = Garage3D.renderer; t.anisotropy = r ? Math.min(16, r.capabilities.getMaxAnisotropy()) : 8; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; st.tex.push(t); return t; };
    function plate(R, opt, sc, M) {
      const kind = opt.plate === 'np3' ? 'np3' : opt.plate === 'plan' ? 'plan' : 'flat', txt = opt.plateText || 'SERVICE', Q = new T.Group(), H = 96, list = [];
      const text = (g, font, x, base, squeeze) => { g.fillStyle = '#ffffff'; g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.save(); g.translate(x, base); g.scale(squeeze, 1); g.fillText(txt, 0, 0); g.restore(); };
      let r0, r1, ra, w, top, more = {};                                      // (Q's local +x: along the shelf, to the right on the screen; local +z: toward the top's front edge)
      if (kind !== 'np3') {
        const plan = kind === 'plan', k = opt.plateK || 1, D = plan ? 1 : (opt.plateD || PLD), d = 0.032 * sc * D * k, t = 0.003 * sc, at = (plan ? 0.228 : 0.2185) * sc + d / 2,
          Wd = Math.round(H * 0.30 / (0.032 * D)), ln = 9, pad = 6, fpx = plan ? 72 : 80, base = H - ln - (plan ? 12 : 10), font = `900 ${fpx}px ` + PFONT; w = 0.30 * sc * k;
        const tex = plateTex(Wd, H, (g) => { g.fillStyle = '#16245a'; g.fillRect(0, 0, Wd, H); g.fillStyle = '#ffd23f'; g.fillRect(0, H - ln, Wd, ln);
          g.font = font; const avail = Wd - 2 * pad; text(g, font, pad + avail / 2, base, Math.min(1, avail / g.measureText(txt).width)); });
        const geo = new T.BoxGeometry(w, t, d), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) if (i < 8 || i > 11) uv.setXY(i, 3 / Wd, 1 - 40 / H);      // (all faces but the top: a navy texel)
        const m = new T.Mesh(geo, phong(Object.assign({ map: tex, emissiveMap: tex }, M.PLT))); m.position.y = t / 2; Q.add(m); list.push(m);
        ra = PCG.slot + at; r0 = ra - d / 2; r1 = ra + d / 2; top = t; more = { depth: d, depth_factor: D * k, font_px: fpx, row_px: H, gold_line_px: ln, gap_to_flange: at - d / 2 - 0.21 * sc };
      } else {
        const h = opt.plateH || 0.034, Hh = h * Math.sqrt(3) / 2, rf = opt.plateFront || PCG.R - 0.001, cap = Math.round(0.50 * H), fs = Math.round(cap / 0.729), ln = 6, base = Math.round(ln + (H - 2 * ln) / 2 + cap / 2), font = `900 ${fs}px ` + PFONT;
        const mg = document.createElement('canvas').getContext('2d'); mg.font = font; const Wd = Math.ceil(mg.measureText(txt).width + 2 * 0.18 * H) + 0.16 * H; w = h * Wd / H;
        const tex = plateTex(Wd, H, (g) => { g.fillStyle = '#16245a'; g.fillRect(0, 0, Wd, H); g.fillStyle = '#ffd23f'; g.fillRect(0, H - ln, Wd, ln); g.fillRect(0, 0, Wd, ln); text(g, font, Wd / 2, base, 1); });
        // the prism (front foot at z 0, ridge at -h/2, back foot at -h): the front slope carries the print, the back slope and the two ends a navy texel
        const x0 = -w / 2, x1 = w / 2, A0 = [x0, 0, 0], A1 = [x1, 0, 0], B0 = [x0, Hh, -h / 2], B1 = [x1, Hh, -h / 2], C0 = [x0, 0, -h], C1 = [x1, 0, -h], nv = [3 / Wd, 0.5];
        const tri = (pos, uvs, pts, uv) => pts.forEach((p, i) => { pos.push(p[0], p[1], p[2]); const q = uv[i] || uv[0]; uvs.push(q[0], q[1]); });
        const mesh = (fill, mat) => { const pos = [], uvs = []; fill(pos, uvs); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
          const m = new T.Mesh(g, mat); Q.add(m); list.push(m); return m; };
        mesh((p, u) => { tri(p, u, [A0, A1, B1], [[0, 0], [1, 0], [1, 1]]); tri(p, u, [A0, B1, B0], [[0, 0], [1, 1], [0, 1]]); tri(p, u, [C1, C0, B0], [nv]); tri(p, u, [C1, B0, B1], [nv]); tri(p, u, [A0, B0, C0], [nv]); tri(p, u, [A1, C1, B1], [nv]); },
          phong(Object.assign({ map: tex, emissiveMap: tex }, M.PFC)));
        // the gold ridge (the plan: 5 % of the face each side of the ridge, 2 mm over it) and the gold back foot
        const y5 = 0.05 * h, e = 0.001, G0 = [x0 - e, Hh - y5 * 1.7, -h / 2 + y5], G1 = [x1 + e, Hh - y5 * 1.7, -h / 2 + y5], T0 = [x0 - e, Hh + 0.002, -h / 2], T1 = [x1 + e, Hh + 0.002, -h / 2], K0 = [x0 - e, Hh - y5 * 1.7, -h / 2 - y5], K1 = [x1 + e, Hh - y5 * 1.7, -h / 2 - y5];
        const gold = phong(Object.assign({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, M.PGD)), z = [[0, 0]];
        mesh((p, u) => { tri(p, u, [G0, G1, T1], z); tri(p, u, [G0, T1, T0], z); tri(p, u, [K1, K0, T0], z); tri(p, u, [K1, T0, T1], z); tri(p, u, [G0, T0, K0], z); tri(p, u, [G1, K1, T1], z); }, gold);
        const bf = new T.Mesh(new T.BoxGeometry(w + 2 * e, y5, y5 * 1.2 + e), gold); bf.position.set(0, y5 / 2, -h + (y5 * 1.2 - e) / 2); Q.add(bf); list.push(bf);
        ra = rf; r0 = rf - h; r1 = rf; top = Hh + 0.002;
      }
      // where along the shelf (opt.plateAt), always parallel to the top's front edge
      const pAt = opt.plateAt == null ? (kind === 'flat' ? 'screen' : 'radial') : opt.plateAt, sol = solvePlate(sc, r0, r1, w / 2);
      const b = typeof pAt === 'number' ? pAt : pAt === 'auto' ? (sol ? sol.b : PCG.a4) : pAt === 'screen' ? plateB(PLU, (r0 + r1) / 2) : PCG.a4;
      Q.rotation.y = b + MFA; Q.position.copy(shelfPt(ra, b));
      for (const m of list) { m.castShadow = opt.cast !== false; m.receiveShadow = !!opt.recv; }
      R.add(Q); st.plate = list; st.meshes = st.meshes.concat(list);
      st.pinfo = Object.assign({ kind, text: txt, width: w, height: top, r_back: r0, r_front: r1, r_front_at_ends: Math.hypot(r1, w / 2), shelf_edge_r: PCG.R + 0.012, font_roboto: !!(document.fonts && document.fonts.check('900 72px Roboto')),
        at: pAt, b, b_radial: PCG.a4, b_centred_in_this_camera: sol ? sol.b : null, beta_centred_in_this_camera: sol ? sol.beta : null, beta_screen: PLU }, more);
    }
    function info() { if (!st.root) return { built: false, centre: CEN.toArray(), game: gameInfo() };
      Garage3D.camera.updateMatrixWorld(); const sc = st.opt.scale, ang = st.opt.ang, we = wrenchEnds(ang, sc), el = Garage3D.renderer.domElement;
      const o = { built: true, centre: CEN.toArray(), scale: sc, ang, meshes: st.meshes.length, tris: st.meshes.reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0),
        height: sc * (KLY + KLB), baseR: sc * 0.21, env: !!st.env, layer: st.meshes[0].layers.mask,
        bbox: box(meshPts(st.body.concat([st.decal]))), bboxBody: box(meshPts(st.body)), plate: st.pinfo ? Object.assign({ bbox: box(meshPts(st.plate)) }, st.pinfo) : null, base: box(circle(sc * 0.21, 0)), gameFoot: box(circle(GAME_R, 0)), centrePx: phPx(CEN).slice(0, 2).map(r2),
        wrench: { ring: we.ring.map(r2), jaw: we.jaw.map(r2), dy: we.dy, ringSide: we.dx > 0 ? 'left' : 'right' },
        frontEdge: { foot: phPx(shelfPt(PCG.slot + GAME_R, PCG.a4)).slice(0, 2).map(r2), wordInner: phPx(shelfPt(PCG.slot + 0.235 - 0.0265, PCG.a4)).slice(0, 2).map(r2), shelfR: phPx(shelfPt(PCG.R, PCG.a4)).slice(0, 2).map(r2) },
        canvas: [el.clientWidth, el.clientHeight, el.width, el.height], mats: st.mats, game: gameInfo() };
      st.last = o; return o; }
    // ONE flat unlit colour over every pixel of the button; the decal keeps its alpha map (flat over flat: nothing shows, nothing is hidden, nothing added)
    function matte(hex) { for (const m of st.flat) m.dispose(); st.flat = [];
      const flat = new T.MeshBasicMaterial({ color: hex, fog: false }); st.flat.push(flat);
      for (const m of st.meshes) { if (!st.keep.has(m)) st.keep.set(m, m.material);
        if (m === st.decal) { const d = new T.MeshBasicMaterial({ color: hex, fog: false, alphaMap: st.keep.get(m).alphaMap, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); st.flat.push(d); m.material = d; }
        else m.material = flat; } }
    function lit() { st.keep.forEach((mat, m) => { m.material = mat; }); st.keep.clear(); for (const m of st.flat) m.dispose(); st.flat = []; }
    function show(v) { if (st.root) st.root.visible = v !== false; }
    // named points of the button's surface in phone px (for measuring the renders); the decal's frame: x along the wrench (to the right on
    // the screen), z toward the camera, y up, in the plan's metres
    function probes() { if (!st.root) return null; Garage3D.camera.updateMatrixWorld(); const sc = st.opt.scale, ang = st.opt.ang, c = Math.cos(ang), s = Math.sin(ang);
      const P = (x, y, z) => phPx(new T.Vector3(CEN.x + sc * (x * c + z * s), CEN.y + sc * y, CEN.z + sc * (-x * s + z * c))).slice(0, 2).map(r2), cap = (x, z) => P(x, klDomeY(Math.hypot(x, z)), z);
      return { red_front: cap(0, 0.07), red_back: cap(0, -0.07), red_hl: cap(-0.0824, -0.0676), red_right: cap(0.06, 0.06), hole: cap(-0.075, 0), white: cap(0.02, 0), white_head: cap(-0.075, 0.028),
        line_front: cap(0, 0.1265), line_back: cap(0, -0.1265), line_fl: cap(-0.0894, 0.0894), rim_front: cap(0.02, 0.1305), foot_front: P(0, 0.085, 0.1375),
        collar_top: P(0, 0.09, 0.15), collar_front: P(0, 0.082, 0.1639), collar_hl: P(0.028, 0.0833, 0.1596), collar_left: P(-0.1639, 0.082, 0), collar_right: P(0.1639, 0.082, 0),
        ped_front: P(0, 0.038, 0.1628), ped_fl: P(-0.115, 0.038, 0.115), ped_fr: P(0.115, 0.038, 0.115),
        flange_top_front: P(0, 0.02, 0.186), flange_top_left: P(-0.186, 0.02, 0), flange_top_right: P(0.186, 0.02, 0), flange_side_front: P(0, 0.01, 0.205), flange_side_fl: P(-0.145, 0.01, 0.145), flange_side_fr: P(0.145, 0.01, 0.145),
        shelf_left: P(-0.26, 0, 0), shelf_bl: P(-0.2, 0, -0.17), shelf_front: P(0, 0, 0.225), centre: P(0, 0, 0) }; }
  
    out.svc = { build, clear, matte, lit, show, hideGame, restoreGame, info, probes, solveAng, solvePlate, gameInfo, st, CEN, RAD, TNG, phPx, shelfPt, MAT0 };
  })(GV);

  ((out) => {
    const T = THREE;
    const PCG = { wc: -4.2992, H: 0.9715, R: 10 }, MFA = 0.3, MFZ = 0.2;
    const PCM = PCM_;
    const shelfPt = (r, b, y = 0) => new T.Vector3(-Math.sin(MFA) * PCM + PCG.wc * Math.sin(MFA) + r * Math.sin(b + MFA), PCG.H + y, PCG.wc * Math.cos(MFA) + MFZ - Math.cos(MFA) * PCM + r * Math.cos(b + MFA));
    const SC0 = 0.2 / 0.21, SEG = 128, PED = 0.07;             // PED: the pedestal's top over the chest top (the plan's metres)
    const MAT0 = {
      AL:  { color: 0x78818a, emissive: 0x25272a, specular: 0x0c0c0c, shininess: 30, reflectivity: 0 },   // the flange (SERVICE's)
      NV:  { color: 0x131e3f, emissive: 0x0d142b, specular: 0x212e47, shininess: 40, reflectivity: 0 },   // the pedestal (SERVICE's)
      POST: { color: 0x131e3f, emissive: 0x0d142b, specular: 0x10141c, shininess: 20, reflectivity: 0 },  // the post: the chest top's navy
    };
    // the devices' materials: albedo a split into colour c x a and emissive e x a (svc25's rule for the game's lights: a face up shows about
    // (1.5 c + e) a, a face toward the camera (0.66 c + e) a; nothing may reach the bloom)
    const ALB = {
      BLU: { a: [0.11, 0.33, 0.70], c: 0.62, e: 0.36, spec: 0x1c222c, sh: 50 },      // the blue plastic (the washer's body, the vacuum's head, the brush's flaps)
      LBL: { a: [0.42, 0.66, 0.92], c: 0.58, e: 0.34, spec: 0x141414, sh: 40 },      // light blue flaps
      GRA: { a: [0.165, 0.17, 0.18], c: 0.62, e: 0.38, spec: 0x161616, sh: 40 },     // graphite plastic
      RUB: { a: [0.07, 0.07, 0.075], c: 0.60, e: 0.40, spec: 0x1e1e1e, sh: 34 },     // black rubber (hoses, tyres)
      LGR: { a: [0.80, 0.82, 0.84], c: 0.55, e: 0.32, spec: 0x101010, sh: 30 },      // light grey plastic
      FRM: { a: [0.34, 0.35, 0.37], c: 0.55, e: 0.32, spec: 0x101010, sh: 30 },      // dark steel frame of the brush stand
      WHT: { a: [0.86, 0.88, 0.90], c: 0.55, e: 0.33, spec: 0x0c0c0c, sh: 30 },      // white flaps
      STE: { a: [0.68, 0.70, 0.73], c: 0.52, e: 0.30, spec: 0x3c3c3c, sh: 70 },      // brushed steel (the drum, the lance, the wand)
    };
    const VAR = { 1: { name: 'cistilnik', dsc: 0.78 }, 2: { name: 'sesalnik', dsc: 0.83 }, 3: { name: 'krtaca', dsc: 1 } };
    const st = { root: null, body: [], devMeshes: [], extMeshes: [], dev: null, post: null, label: null, tex: [], env: null, opt: null, CEN: null, F: null, kd: 1, rb: null, last: null, mats: {} };
    const findEnv = () => { let e = null; Garage3D.scene.traverse(o => { const m = o.material; if (e || !m) return; for (const q of Array.isArray(m) ? m : [m]) if (q && q.envMap && q.envMap.isCubeTexture) { e = q.envMap; break; } }); return e; };
    const phong = (o) => { const p = Object.assign({}, o), rf = p.reflectivity || 0; delete p.reflectivity; if (st.env && rf > 0) Object.assign(p, { envMap: st.env, combine: T.MixOperation, reflectivity: rf }); return new T.MeshPhongMaterial(p); };
    const amCyl = (P, mat, r0, r1, h, y, seg = SEG) => { const m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), mat); m.position.y = y + h / 2; P.add(m); return m; };
    const _v = new T.Vector3();
    const phPx = (p) => { const c = Garage3D.camera, el = Garage3D.renderer.domElement; _v.copy(p).project(c); const k = 1080 / el.clientWidth; return [(_v.x + 1) / 2 * el.clientWidth * k, (1 - _v.y) / 2 * el.clientHeight * k, _v.z]; };
    const r2 = (v) => Math.round(v * 100) / 100;
    const box = (pts) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const p of pts) { const q = phPx(p); b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); } return b.map(r2); };
    const meshPts = (list) => { const out = []; for (const m of list) { m.updateWorldMatrix(true, false); const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) out.push(new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); } return out; };
  
    // ---- geometry: the device's frame has x to its right, y up, z to its front, the pedestal's top at y = 0 (the plan's metres) ----
    // a geometry builder with explicit normals; each triangle is wound to agree with its vertices' normals (front faces outward)
    const GB = () => { const pos = [], nor = [], idx = []; let n = 0;
      return { v(p, q) { pos.push(p[0], p[1], p[2]); const l = Math.hypot(q[0], q[1], q[2]) || 1; nor.push(q[0] / l, q[1] / l, q[2] / l); return n++; },
        tri(a, b, c) { const A = 3 * a, B = 3 * b, C = 3 * c, ux = pos[B] - pos[A], uy = pos[B + 1] - pos[A + 1], uz = pos[B + 2] - pos[A + 2], wx = pos[C] - pos[A], wy = pos[C + 1] - pos[A + 1], wz = pos[C + 2] - pos[A + 2];
          const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx, nx = nor[A] + nor[B] + nor[C], ny = nor[A + 1] + nor[B + 1] + nor[C + 1], nz = nor[A + 2] + nor[B + 2] + nor[C + 2];
          if (fx * nx + fy * ny + fz * nz < 0) idx.push(a, c, b); else idx.push(a, b, c); },
        quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); },
        geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g; } }; };
    // a rounded rectangle's outline (half sizes hw, hd, corner radius rr), each point [x, z, nx, nz]
    const rrOutline = (hw, hd, rr, nc) => { const out = [], cs = [[hw - rr, hd - rr, 0], [-hw + rr, hd - rr, 1], [-hw + rr, -hd + rr, 2], [hw - rr, -hd + rr, 3]];
      for (const [cx, cz, q] of cs) for (let i = 0; i <= nc; i++) { const t = (q + i / nc) * Math.PI / 2, nx = Math.cos(t), nz = Math.sin(t); out.push([cx + rr * nx, cz + rr * nz, nx, nz]); } return out; };
    // a box w (x) x h (y) x d (z), its bottom on y = 0, centred in x and z, the corners in plan rounded by r, the top and bottom edges by bv; smooth normals
    const rbox = (w, h, d, r, bv, nc = 8, nb = 5) => { const B = GB(); bv = Math.max(0, Math.min(bv, h / 2 - 1e-5, w / 2 - 1e-5, d / 2 - 1e-5));
      const hw = w / 2 - bv, hd = d / 2 - bv, rr = Math.max(0, Math.min(r - bv, hw, hd)), O = rrOutline(hw, hd, rr, nc), prof = [];
      for (let j = 0; j <= nb; j++) { const f = -Math.PI / 2 + j / nb * Math.PI / 2; prof.push([Math.cos(f), bv + bv * Math.sin(f), Math.sin(f)]); }
      for (let j = 0; j <= nb; j++) { const f = j / nb * Math.PI / 2; prof.push([Math.cos(f), h - bv + bv * Math.sin(f), Math.sin(f)]); }
      const rows = prof.map(([c, y, s]) => O.map(([x, z, nx, nz]) => B.v([x + nx * bv * c, y, z + nz * bv * c], [nx * c, s, nz * c])));
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < O.length; i++) { const i2 = (i + 1) % O.length; B.quad(rows[j][i], rows[j][i2], rows[j + 1][i2], rows[j + 1][i]); }
      for (const [y, ny] of [[h, 1], [0, -1]]) { const c = B.v([0, y, 0], [0, ny, 0]), ring = O.map(([x, z]) => B.v([x, y, z], [0, ny, 0])); for (let i = 0; i < ring.length; i++) B.tri(c, ring[i], ring[(i + 1) % ring.length]); }
      return B.geo(); };
    // a body of revolution about y from the profile [[r, y], ...] (bottom to top); smooth normals except at the profile points listed in hard
    const lathe = (pts, seg = 96, hard = []) => { const B = GB(), n = pts.length, sn = [];
      for (let i = 0; i < n - 1; i++) { const dr = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], L = Math.hypot(dr, dy) || 1; sn.push([dy / L, -dr / L]); }
      const vn = (i, side) => { if (i === 0) return sn[0]; if (i === n - 1) return sn[n - 2]; if (hard.includes(i)) return side > 0 ? sn[i] : sn[i - 1]; const a = sn[i - 1], b = sn[i]; return [a[0] + b[0], a[1] + b[1]]; };
      const ring = (r, y, q) => { const out = []; for (let k = 0; k <= seg; k++) { const t = k / seg * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); out.push(B.v([r * s, y, r * c], [q[0] * s, q[1], q[0] * c])); } return out; };
      for (let i = 0; i < n - 1; i++) { const A = ring(pts[i][0], pts[i][1], vn(i, 1)), C = ring(pts[i + 1][0], pts[i + 1][1], vn(i + 1, -1)); for (let k = 0; k < seg; k++) B.quad(A[k], A[k + 1], C[k + 1], C[k]); }
      return B.geo(); };
    // a tube along a curve; ribs { pitch, amp } make it a ribbed hose (the radius r (1 + amp cos(2 pi s / pitch)), s along its length)
    const tube = (curve, n, rad, rs = 16, ribs = null) => { const B = GB(), fr = curve.computeFrenetFrames(n, false), L = curve.getLength(), rings = [];
      for (let i = 0; i <= n; i++) { const u = i / n, P = curve.getPointAt(u), Tn = fr.tangents[i], N = fr.normals[i], Bn = fr.binormals[i], s = u * L, w = ribs ? 2 * Math.PI / ribs.pitch : 0;
        const r = ribs ? rad * (1 + ribs.amp * Math.cos(w * s)) : rad, dr = ribs ? -rad * ribs.amp * w * Math.sin(w * s) : 0, row = [];
        for (let k = 0; k <= rs; k++) { const t = k / rs * Math.PI * 2, c = Math.cos(t), si = Math.sin(t), d = [N.x * c + Bn.x * si, N.y * c + Bn.y * si, N.z * c + Bn.z * si];
          row.push(B.v([P.x + d[0] * r, P.y + d[1] * r, P.z + d[2] * r], [d[0] - Tn.x * dr, d[1] - Tn.y * dr, d[2] - Tn.z * dr])); }
        rings.push(row); }
      for (let i = 0; i < n; i++) for (let k = 0; k < rs; k++) B.quad(rings[i][k], rings[i][k + 1], rings[i + 1][k + 1], rings[i + 1][k]);
      return B.geo(); };
    const V3 = (x, y, z) => new T.Vector3(x, y, z);
    const crv = (pts, tension = 0.5) => new T.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'catmullrom', tension);
    // a cylinder between two points (radius r0 at a, r1 at b)
    const cylAB = (G, mat, a, b, r0, r1 = r0, seg = 32) => { const A = V3(...a), Bv = V3(...b), d = Bv.clone().sub(A), L = d.length(), m = new T.Mesh(new T.CylinderGeometry(r1, r0, L, seg), mat);
      m.position.copy(A).add(Bv).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); G.add(m); return m; };
    const add = (G, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); G.add(m); return m; };
    // a little deterministic noise (the brush's flaps)
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  
    // ---- v 1: the pressure washer (about 0.24 wide, 0.19 deep, 0.44 high with the handle) ----
    function washer(G, M) {
      const BLU = M.BLU, GRA = M.GRA, RUB = M.RUB, LGR = M.LGR, STE = M.STE;
      add(G, rbox(0.236, 0.07, 0.19, 0.046, 0.012), GRA, 0, 0.012, 0);                    // the chassis (the dark lower tray)
      add(G, rbox(0.222, 0.215, 0.178, 0.042, 0.026), BLU, 0, 0.07, 0);                   // the body
      add(G, rbox(0.204, 0.022, 0.158, 0.036, 0.009), LGR, 0, 0.276, 0);                  // the top cover
      add(G, rbox(0.11, 0.004, 0.06, 0.02, 0.002), GRA, -0.02, 0.297, -0.012);            // the accessory tray in the cover
      add(G, new T.CylinderGeometry(0.021, 0.022, 0.014, 40), GRA, 0.058, 0.305, 0.044);  // the pressure knob
      add(G, rbox(0.006, 0.005, 0.03, 0.002, 0.002), LGR, 0.058, 0.312, 0.048);           //   its pointer
      add(G, rbox(0.1, 0.02, 0.036, 0.01, 0.005), GRA, 0, 0, 0.058);                      // the front foot
      for (const s of [-1, 1]) {                                                           // the two wheels at the back (half in the chassis)
        const x = s * 0.122, wy = 0.055, wz = -0.05;
        add(G, lathe([[0.03, -0.013], [0.047, -0.013], [0.053, -0.009], [0.055, 0], [0.053, 0.009], [0.047, 0.013], [0.03, 0.013]], 64), RUB, x, wy, wz, 0, 0, Math.PI / 2);
        add(G, new T.CylinderGeometry(0.031, 0.031, 0.024, 40), LGR, x + 0.002 * s, wy, wz, 0, 0, Math.PI / 2);
        add(G, new T.CylinderGeometry(0.011, 0.011, 0.028, 24), GRA, x + 0.004 * s, wy, wz, 0, 0, Math.PI / 2);
      }
      // the handle: a bent tube out of the cover's back corners, its grip across the top
      const hz = -0.072, hx = 0.082, hy0 = 0.29, hy1 = 0.38, rc = 0.026;
      const hp = new T.CurvePath();
      hp.add(new T.LineCurve3(V3(-hx, hy0, hz), V3(-hx, hy1 - rc, hz)));
      hp.add(new T.QuadraticBezierCurve3(V3(-hx, hy1 - rc, hz), V3(-hx, hy1, hz), V3(-hx + rc, hy1, hz)));
      hp.add(new T.LineCurve3(V3(-hx + rc, hy1, hz), V3(hx - rc, hy1, hz)));
      hp.add(new T.QuadraticBezierCurve3(V3(hx - rc, hy1, hz), V3(hx, hy1, hz), V3(hx, hy1 - rc, hz)));
      hp.add(new T.LineCurve3(V3(hx, hy1 - rc, hz), V3(hx, hy0, hz)));
      add(G, tube(hp, 120, 0.0105, 14), GRA);
      add(G, new T.CylinderGeometry(0.0145, 0.0145, 0.1, 24), RUB, 0, hy1, hz, 0, 0, Math.PI / 2);          // the grip
      for (const s of [-1, 1]) add(G, new T.CylinderGeometry(0.0165, 0.0175, 0.012, 24), LGR, s * hx, 0.301, hz);   // the collars
      // the hose reel at the front (its axis along z): back plate, the drum, the wound black hose, the spoked front rim, the crank
      const rz0 = 0.089, ry = 0.165;
      add(G, new T.CylinderGeometry(0.071, 0.071, 0.007, 64), LGR, 0, ry, rz0 + 0.0035, Math.PI / 2, 0, 0);
      add(G, new T.CylinderGeometry(0.038, 0.038, 0.046, 48), GRA, 0, ry, rz0 + 0.03, Math.PI / 2, 0, 0);
      for (const [R, z] of [[0.052, 0.101], [0.054, 0.1175], [0.053, 0.134], [0.044, 0.109], [0.045, 0.126]]) add(G, new T.TorusGeometry(R, 0.0088, 12, 72), RUB, 0, ry, z);
      add(G, new T.TorusGeometry(0.066, 0.0055, 10, 80), LGR, 0, ry, 0.146);
      for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3 + 0.5; add(G, rbox(0.008, 0.06, 0.006, 0.003, 0.002), LGR, -Math.sin(a) * 0.006, ry + Math.cos(a) * 0.006, 0.143, 0, 0, a); }   // the spokes
      add(G, new T.CylinderGeometry(0.018, 0.018, 0.012, 32), LGR, 0, ry, 0.148, Math.PI / 2, 0, 0);
      const ca = 0.6, cr = 0.042;                                                                             // the crank: an arm and its knob
      add(G, rbox(0.012, cr, 0.008, 0.005, 0.003), GRA, 0, ry, 0.156, 0, 0, -ca);
      add(G, new T.CylinderGeometry(0.0085, 0.0085, 0.026, 20), GRA, Math.sin(ca) * cr, ry + Math.cos(ca) * cr, 0.168, Math.PI / 2, 0, 0);
      // the gun in the holder on the left side, the lance pointing up, the nozzle on top
      const gx = -0.132, gz = 0.026;
      add(G, rbox(0.03, 0.03, 0.03, 0.006, 0.004), GRA, -0.119, 0.24, gz);                 // the lance clip
      add(G, rbox(0.032, 0.088, 0.046, 0.013, 0.008), GRA, gx, 0.094, gz);                 // the gun's body
      { const m = add(G, rbox(0.027, 0.03, 0.078, 0.011, 0.008), GRA, gx, 0.087, gz - 0.044); m.rotation.x = -0.22; }   // the grip, going back
      add(G, rbox(0.014, 0.013, 0.034, 0.004, 0.003), BLU, gx, 0.119, gz - 0.034);         // the trigger
      cylAB(G, STE, [gx, 0.18, gz], [gx, 0.345, gz], 0.0064);                               // the lance
      add(G, new T.CylinderGeometry(0.0105, 0.0115, 0.03, 24), GRA, gx, 0.36, gz);         // the nozzle
      add(G, new T.CylinderGeometry(0.0105, 0.0105, 0.008, 24), BLU, gx, 0.379, gz);        //   its tip
      // the high-pressure hose: off the reel's wound pack, down round the left front corner, up to the grip's end
      add(G, tube(crv([[-0.03, ry - 0.047, 0.128], [-0.075, ry - 0.075, 0.14], [-0.122, 0.07, 0.112], [-0.15, 0.06, 0.06], [-0.155, 0.072, 0.0], [-0.146, 0.082, -0.05], [gx, 0.09, gz - 0.08]]), 100, 0.0072, 12), RUB);
    }
  
    // ---- v 2: the wet/dry vacuum (a drum 0.24 across, 0.40 high with the handle) ----
    function vacuum(G, M, o) {
      const BLU = M.BLU, GRA = M.GRA, RUB = M.RUB, LGR = M.LGR, STE = M.STE;
      add(G, lathe([[0, 0.024], [0.118, 0.024], [0.126, 0.03], [0.127, 0.044], [0.12, 0.05], [0, 0.05]], 96, [1, 4]), GRA);   // the caster base
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, x = Math.sin(a) * 0.098, z = Math.cos(a) * 0.098;   // the casters
        add(G, rbox(0.022, 0.016, 0.026, 0.006, 0.004), GRA, x, 0.016, z, 0, a, 0);
        add(G, new T.CylinderGeometry(0.0145, 0.0145, 0.012, 24), RUB, x + Math.cos(a) * 0.0, 0.0145, z, 0, a, Math.PI / 2); }
      add(G, lathe([[0, 0.05], [0.106, 0.05], [0.112, 0.056], [0.114, 0.066], [0.122, 0.25], [0.125, 0.256], [0.125, 0.262], [0.118, 0.262]], 72, [6]), STE);    // the drum
      for (const y of [0.115, 0.195]) add(G, new T.TorusGeometry(0.1165 + (y - 0.066) / 0.184 * 0.008, 0.0028, 10, 72), STE, 0, y, 0, Math.PI / 2, 0, 0);       // its pressed rings
      add(G, lathe([[0.121, 0.256], [0.13, 0.258], [0.131, 0.27], [0.127, 0.272]], 72, [1, 2]), GRA);                                                             // the head's seat
      add(G, lathe([[0.127, 0.27], [0.131, 0.282], [0.129, 0.298], [0.12, 0.312], [0.1, 0.324], [0.07, 0.332], [0.035, 0.335], [0, 0.336]], 72), BLU);            // the motor head
      for (const s of [-1, 1]) add(G, rbox(0.016, 0.042, 0.036, 0.006, 0.005), GRA, s * 0.13, 0.244, 0);                                                         // the latches
      // the carry handle across the top
      add(G, tube(crv([[-0.07, 0.322, 0], [-0.066, 0.36, 0], [-0.04, 0.383, 0], [0, 0.387, 0], [0.04, 0.383, 0], [0.066, 0.36, 0], [0.07, 0.322, 0]]), 80, 0.0115, 14), GRA);
      for (const s of [-1, 1]) add(G, rbox(0.03, 0.016, 0.026, 0.008, 0.005), GRA, s * 0.07, 0.318, 0);
      add(G, rbox(0.032, 0.012, 0.02, 0.005, 0.004), LGR, 0.052, 0.326, 0.062, -0.12, 0, 0);   // the switch
      // the inlet at the drum's front and the hose's cuff
      add(G, new T.CylinderGeometry(0.029, 0.029, 0.034, 40), GRA, 0, 0.19, 0.133, Math.PI / 2, 0, 0);
      add(G, new T.CylinderGeometry(0.0255, 0.0255, 0.03, 40), GRA, 0, 0.19, 0.162, Math.PI / 2, 0, 0);
      // the wand leaning on the drum's left side, the floor nozzle on the pedestal at its foot, the bent handle at its top
      const wb = [-0.104, 0.03, 0.098], wt = [-0.158, 0.318, -0.036];
      cylAB(G, STE, wb, wt, 0.0115);
      { const a = Math.atan2(wb[0], wb[2]); add(G, rbox(0.1, 0.022, 0.032, 0.012, 0.006), GRA, wb[0] * 1.02, 0.0, wb[2] * 1.02, 0, a, 0); }   // the floor nozzle (along the drum)
      add(G, rbox(0.03, 0.026, 0.03, 0.01, 0.006), GRA, wb[0], 0.014, wb[2]);                  // its neck
      const ax = V3(wt[0] - wb[0], wt[1] - wb[1], wt[2] - wb[2]).normalize(), P0 = V3(...wt), P1 = P0.clone().addScaledVector(ax, 0.055), P2 = V3(-0.166, 0.382, 0.012);
      add(G, tube(new T.QuadraticBezierCurve3(P0, P1, P2), 40, 0.0125, 14), STE);
      add(G, new T.CylinderGeometry(0.0175, 0.0175, 0.028, 28), GRA, 0, 0, 0).position.copy(P2);
      { const m = G.children[G.children.length - 1], d = P2.clone().sub(P1).normalize(); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d); m.position.addScaledVector(d, 0.006); }
      // the ribbed hose: out of the handle's end forward and down, round the front left, into the drum's inlet
      const hd = P2.clone().sub(P1).normalize(), H0 = P2.clone().addScaledVector(hd, 0.02);
      add(G, tube(crv([[H0.x, H0.y, H0.z], [H0.x + 0.002, H0.y - 0.012, H0.z + 0.045], [-0.15, 0.3, 0.12], [-0.09, 0.235, 0.185], [-0.025, 0.2, 0.19], [0, 0.19, 0.172]]), 140, 0.0205, 16, { pitch: 0.011, amp: 0.1 }), RUB);
  
      if (o && o.ext && EXT[o.ext]) { const n0 = G.children.length; EXT[o.ext](G, M, o); st.extMeshes = []; G.children.slice(n0).forEach(c => c.traverse(m => { if (m.isMesh) st.extMeshes.push(m); })); }
    }
  
    // ---- m31: the vacuum's exterior tool, in a holder on the drum's right front: hA degrees from the front toward the right, its axis hR from
    // the drum's axis. EU: the plan's direction across the view (seen at full length); EF: toward the camera (its horizontal part).
    const EXTD = { a: { hA: 45, hR: 0.146 }, b: { hA: 40, hR: 0.146 }, c: { hA: 50, hR: 0.16 } };
    const EU = [0.902, 0, 0.432], EF = [-0.432, 0, 0.902], RU = -Math.atan2(EU[2], EU[0]);
    const extFrame = (o, k) => { const d = EXTD[k], a = (o.hA != null ? o.hA : d.hA) * Math.PI / 180, R = o.hR != null ? o.hR : d.hR, n = [Math.sin(a), 0, Math.cos(a)];
      return { a, R, n, hx: R * n[0], hz: R * n[2] }; };
    const pol = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];                       // a point r from the drum's axis, a radians right of the front
    const drumR = (y) => 0.114 + (Math.min(0.25, Math.max(0.066, y)) - 0.066) / 0.184 * 0.008;
    // a holder's bracket: a thin plate on the drum and an arm out to r1 (from the axis), ht high round y, w wide
    const bracket = (G, M, a, y, r1, ht = 0.012, w = 0.026) => { const r0 = drumR(y), L = r1 - r0 + 0.002, s = Math.sin(a), c = Math.cos(a), rp = r0 + 0.0022, rc = r0 - 0.001 + L / 2;
      add(G, rbox(w + 0.012, ht + 0.016, 0.006, 0.003, 0.002), M.GRA, rp * s, y - (ht + 0.016) / 2, rp * c, 0, a, 0);
      add(G, rbox(w, ht, L, 0.004, 0.003), M.GRA, rc * s, y - ht / 2, rc * c, 0, a, 0); };
    // an open cup (a holster) about the vertical through (x, z), from y0 to y1, outer radius ro
    const cup = (G, M, x, z, y0, y1, ro) => add(G, lathe([[0, y0], [ro - 0.003, y0], [ro, y0 + 0.003], [ro, y1 - 0.002], [ro - 0.002, y1], [ro - 0.004, y1 - 0.002], [ro - 0.004, y0 + 0.006], [0, y0 + 0.006]], 48, [1, 3, 5, 6]), M.GRA, x, 0, z);
    // a socket on the drum (where a hose or a cable goes in) at angle a, height y
    const socket = (G, M, a, y, r = 0.011) => { const r0 = drumR(y), s = Math.sin(a), c = Math.cos(a);
      add(G, rbox(0.03, 0.03, 0.008, 0.006, 0.002), M.GRA, (r0 + 0.002) * s, y - 0.015, (r0 + 0.002) * c, 0, a, 0);
      const m = add(G, new T.CylinderGeometry(r, r, 0.016, 24), M.GRA, (r0 + 0.012) * s, y, (r0 + 0.012) * c); m.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(s, 0, c)); };
    const EXT = {
      // A: a window squeegee: the blue handle in the cup, the black grip, the clamp, the steel channel across the top with its rubber blade
      a(G, M, o) { const { a, R, hx, hz } = extFrame(o, 'a'), ro = 0.019, L = o.bladeL || 0.14;
        cup(G, M, hx, hz, 0.13, 0.25, ro);
        for (const y of [0.236, 0.16]) bracket(G, M, a, y, R - ro + 0.002, 0.012, 0.022);
        add(G, lathe([[0, 0.145], [0.0085, 0.145], [0.0095, 0.15], [0.0095, 0.378], [0, 0.378]], 32, [1, 3]), M.BLU, hx, 0, hz);                    // the handle
        add(G, lathe([[0.0094, 0.26], [0.0118, 0.263], [0.0123, 0.272], [0.0123, 0.345], [0.0118, 0.353], [0.0094, 0.356]], 32), M.RUB, hx, 0, hz);   // the grip
        add(G, rbox(0.034, 0.02, 0.018, 0.006, 0.004), M.GRA, hx, 0.373, hz, 0, RU, 0);                                                                // the clamp
        add(G, rbox(L, 0.014, 0.011, 0.003, 0.002), M.STE, hx, 0.39, hz, 0, RU, 0);                                                                    // the channel
        add(G, rbox(L - 0.004, 0.016, 0.0034, 0.0012, 0.001), M.RUB, hx, 0.398, hz, 0, RU, 0);                                                         // the blade
        for (const s of [-1, 1]) { const d = s * (L / 2 - 0.002); add(G, rbox(0.008, 0.022, 0.015, 0.003, 0.002), M.GRA, hx + d * EU[0], 0.386, hz + d * EU[2], 0, RU, 0); }   // the end clips
      },
      // B: a spray gun: the body on a shelf, the grip going out, the trigger, the lance up in a clip, the nozzle; its hose round into the drum
      b(G, M, o) { const { a, R, n, hx, hz } = extFrame(o, 'b');
        const GG = new T.Group(); GG.position.set(hx, 0, hz); GG.rotation.y = Math.atan2(-n[0], -n[2]); G.add(GG);
        add(GG, rbox(0.03, 0.085, 0.042, 0.012, 0.008), M.GRA, 0, 0.1, 0);                                     // the body
        { const m = add(GG, rbox(0.026, 0.03, 0.074, 0.011, 0.008), M.GRA, 0, 0.096, -0.044); m.rotation.x = -0.22; }   // the grip, going out
        add(GG, rbox(0.013, 0.013, 0.03, 0.004, 0.003), M.BLU, 0, 0.128, -0.03);                               // the trigger
        add(GG, rbox(0.006, 0.026, 0.05, 0.003, 0.002), M.GRA, 0, 0.096, -0.028);                              // the trigger guard
        cylAB(GG, M.STE, [0, 0.18, 0], [0, 0.44, 0], 0.0062);                                                   // the lance
        add(GG, new T.CylinderGeometry(0.0105, 0.0115, 0.03, 24), M.GRA, 0, 0.455, 0);                          // the nozzle
        add(GG, new T.CylinderGeometry(0.0105, 0.0105, 0.008, 24), M.BLU, 0, 0.474, 0);                         //   its tip
        bracket(G, M, a, 0.1, R + 0.012, 0.008, 0.032);                                                         // the shelf under the body
        bracket(G, M, a, 0.236, R - 0.004, 0.01, 0.018);                                                        // the lance's clip
        add(G, new T.TorusGeometry(0.0096, 0.0032, 10, 32), M.GRA, hx, 0.236, hz, Math.PI / 2, 0, 0);
        const dg = Math.PI / 180, ge = pol(R + 0.08, a, 0.103), h = o.hoseA != null ? o.hoseA * dg : 57 * dg;
        add(G, tube(crv([ge, pol(R + 0.094, a + 1.5 * dg, 0.094), pol(R + 0.09, a + 8 * dg, 0.078), pol(R + 0.07, a + 20 * dg, 0.068), pol(R + 0.035, a + 34 * dg, 0.07), pol(0.15, a + h - 6 * dg, 0.085), pol(0.132, a + h, 0.092)]), 90, 0.0072, 12), M.RUB);
        socket(G, M, a + h, 0.092);
      },
      // C: a polisher standing in a collar: the motor body, the blue grip band, the gear head on top, the foam pad toward the camera; the cable
      c(G, M, o) { const { a, R, hx, hz } = extFrame(o, 'c');
        const PG = new T.Group(); PG.position.set(hx, 0, hz); PG.rotation.y = Math.atan2(EF[0], EF[2]); G.add(PG);
        add(PG, lathe([[0, 0.16], [0.012, 0.16], [0.016, 0.165], [0.019, 0.19], [0.022, 0.215], [0.024, 0.3], [0.023, 0.322], [0, 0.322]], 48, [1, 6]), M.GRA);   // the motor body
        add(PG, lathe([[0.0222, 0.224], [0.0255, 0.228], [0.0255, 0.287], [0.0239, 0.291]], 48), M.BLU);                                                     // the grip band
        add(PG, lathe([[0.0055, 0.134], [0.0075, 0.136], [0.0095, 0.15], [0.0125, 0.162]], 24), M.RUB);                                                       // the tail's strain relief
        for (let k = 0; k < 4; k++) add(PG, rbox(0.003, 0.03, 0.009, 0.001, 0.001), M.RUB, (k - 1.5) * 0.008, 0.296, 0.0222);                                  // the vents
        add(PG, rbox(0.054, 0.046, 0.05, 0.016, 0.01), M.GRA, 0, 0.318, 0);                                                                                    // the gear head
        add(PG, new T.CylinderGeometry(0.012, 0.012, 0.012, 24), M.STE, 0, 0.341, 0.031, Math.PI / 2, 0, 0);                                                   // the spindle
        add(PG, new T.CylinderGeometry(0.038, 0.038, 0.007, 48), M.GRA, 0, 0.341, 0.0385, Math.PI / 2, 0, 0);                                                  // the backing plate
        add(PG, lathe([[0, 0], [0.04, 0], [0.046, 0.003], [0.048, 0.008], [0.047, 0.016], [0.043, 0.02], [0, 0.021]], 64), M.WHT, 0, 0.341, 0.042, Math.PI / 2, 0, 0);   // the foam pad
        bracket(G, M, a, 0.205, R - 0.0235, 0.012, 0.022); add(G, new T.TorusGeometry(0.0235, 0.0028, 10, 40), M.GRA, hx, 0.205, hz, Math.PI / 2, 0, 0);       // the collar
        const dg = Math.PI / 180, h = o.cableA != null ? o.cableA * dg : 40 * dg;
        add(G, tube(crv([[hx, 0.136, hz], pol(R + 0.004, a + 1 * dg, 0.105), pol(R + 0.012, a + 6 * dg, 0.078), pol(R + 0.004, a + 16 * dg, 0.066), pol(0.145, a + 28 * dg, 0.072), pol(0.13, a + h, 0.09)]), 80, 0.0045, 10), M.RUB);
        socket(G, M, a + h, 0.09, 0.008);
      },
    };
  
    // ---- v 3: the car-wash brush (a brush 0.24 across hanging from a post and an arm, 0.45 high) ----
    function brush(G, M, o) {
      const BLU = M.BLU, WHT = M.WHT, GRA = M.GRA, LGR = M.LGR, FRM = M.FRM;
      // the frame stands at the brush's right as the camera sees it: u is that direction in the device's frame, ru turns a box's x onto it
      const ux = 0.902, uz = 0.432, ru = -Math.atan2(uz, ux), at = (s, y) => [ux * s, y, uz * s];
      const sP = 0.115, sB = -0.03, yA = 0.308, tA = 0.03;                                   // the post and the brush's axis along u; the arm's bottom and thickness
      const [px, , pz] = at(sP, 0), [bx, , bz] = at(sB, 0);
      add(G, rbox(0.058, 0.014, 0.05, 0.01, 0.004), GRA, px, 0, pz, 0, ru, 0);                                  // the post's foot
      add(G, rbox(0.034, yA + tA - 0.012, 0.034, 0.008, 0.004), FRM, px, 0.012, pz, 0, ru, 0);                  // the post
      { const s0 = sB - 0.045, s1 = sP + 0.017, c = at((s0 + s1) / 2, yA); add(G, rbox(s1 - s0, tA, 0.034, 0.008, 0.004), FRM, c[0], yA, c[2], 0, ru, 0); }   // the arm across over the brush
      add(G, rbox(0.044, 0.01, 0.044, 0.01, 0.004), GRA, px, yA + tA, pz, 0, ru, 0);                            // the post's cap
      // the motor hanging under the arm's end, the hub plate, the shaft, the dark core between the strips
      const y0 = 0.03, y1 = 0.268, r0 = 0.022, r1 = 0.08;
      add(G, lathe([[0, 0.27], [0.034, 0.27], [0.04, 0.276], [0.041, 0.3], [0.037, yA], [0, yA]], 64, [1, 2, 3, 4]), BLU, bx, 0, bz);
      add(G, new T.CylinderGeometry(0.046, 0.046, 0.007, 48), LGR, bx, y1 + 0.0035, bz);
      add(G, new T.CylinderGeometry(0.012, 0.012, y1 - y0 + 0.024, 24), GRA, bx, (y0 + y1) / 2 - 0.006, bz);
      add(G, new T.CylinderGeometry(0.05, 0.05, y1 - y0 - 0.01, 64), M.BLD, bx, (y0 + y1) / 2, bz);
      // the strips: tiers of soft strips swept back about the shaft, in blue and white sectors
      const tiers = o.tiers || 12, nS = o.flaps || 64, cols = [BLU, WHT], B = cols.map(() => GB()), hT = (y1 - y0) / tiers, sweep = 0.5, sec = o.sector || 8;
      for (let j = 0; j < tiers; j++) for (let k = 0; k < nS; k++) {
        const id = j * 1000 + k, th = (k + 0.5 * (j % 2) + 0.2 * (hash(id) - 0.5)) / nS * Math.PI * 2, ro = r1 + 0.006 * (hash(id + 7) - 0.5), yc = y0 + (j + 0.5) * hT, hh = hT * 0.8, dd = 0.004 + 0.003 * hash(id + 3), tl = 0.14 * (hash(id + 11) - 0.5);
        const pi = [Math.sin(th) * r0, 0, Math.cos(th) * r0], po = [Math.sin(th + sweep) * ro, 0, Math.cos(th + sweep) * ro];
        const hz = [po[0] - pi[0], 0, po[2] - pi[2]], hl = Math.hypot(hz[0], hz[2]); hz[0] /= hl; hz[2] /= hl;
        const tg = [hz[2], 0, -hz[0]], w = [tg[0] * Math.sin(tl), Math.cos(tl), tg[2] * Math.sin(tl)], nn = [hz[1] * w[2] - hz[2] * w[1], hz[2] * w[0] - hz[0] * w[2], hz[0] * w[1] - hz[1] * w[0]];
        const b = B[Math.floor(k / sec) % cols.length], P = (p, s, dy) => [p[0] + bx + w[0] * hh * s, yc + w[1] * hh * s - dy, p[2] + bz + w[2] * hh * s];
        const a0 = b.v(P(pi, -1, 0), nn), a1 = b.v(P(pi, 1, 0), nn), a2 = b.v(P(po, 1, dd), nn), a3 = b.v(P(po, -1, dd), nn); b.quad(a0, a1, a2, a3);
      }
      B.forEach((b, i) => { const m = new T.Mesh(b.geo(), cols[i].userData.ds); G.add(m); });
    }
  
    function clear() { if (st.root) { if (st.root.parent) st.root.parent.remove(st.root); st.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      for (const t of st.tex) t.dispose(); for (const k in st.mats) { const m = st.mats[k]; m.dispose(); if (m.userData.ds) m.userData.ds.dispose(); }
      Object.assign(st, { root: null, body: [], devMeshes: [], extMeshes: [], dev: null, post: null, label: null, labelS: 1, tex: [], opt: null, CEN: null, F: null, kd: 1, rb: null, last: null, mats: {} }); }
    const labelTex = (txt) => { const K = 4, c = document.createElement('canvas'); c.width = 256 * K; c.height = 34 * K; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d6dde8'; g.font = `italic 800 ${22 * K}px Roboto, Arial, sans-serif`; g.fillText(txt, 128 * K, 18 * K, 248 * K);
      const t = new T.CanvasTexture(c), r = Garage3D.renderer; t.anisotropy = r ? Math.min(16, r.capabilities.getMaxAnisotropy()) : 8; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; st.tex.push(t); return t; };
    function build(opt = {}) {
      clear(); Garage3D.camera.updateMatrixWorld();
      const v = VAR[opt.v] ? opt.v : 1, sc = opt.scale || SC0 * 1.06, xc = opt.xc != null ? opt.xc : 1.10, zc = opt.zc != null ? opt.zc : 4.875;
      const r = Math.hypot(xc, zc - PCG.wc), b = Math.atan2(xc, zc - PCG.wc), C = shelfPt(r, b), yaw = typeof opt.yaw === 'number' ? opt.yaw : b + MFA, dsc = opt.dsc || VAR[VAR[opt.v] ? opt.v : 1].dsc || 1;
      st.env = opt.env === false ? null : findEnv();
      const mo = opt.mat || {}, M = {}; for (const k of ['AL', 'NV', 'POST']) M[k] = Object.assign({}, MAT0[k], mo[k] || {});
      const DM = {};
      for (const k of Object.keys(ALB)) { const d = Object.assign({}, ALB[k], mo[k] || {}), [ar, ag, ab] = d.a, base = { color: new T.Color(ar * d.c, ag * d.c, ab * d.c), emissive: new T.Color(ar * d.e, ag * d.e, ab * d.e), specular: d.spec, shininess: d.sh, reflectivity: 0 };
        DM[k] = phong(base); DM[k].userData.ds = phong(Object.assign({}, base, { side: T.DoubleSide })); st.mats[k] = DM[k]; }
      { const d = Object.assign({}, ALB.BLU, mo.BLD || {}), k = d.dark || 0.45, [ar, ag, ab] = d.a; DM.BLD = phong({ color: new T.Color(ar * d.c * k, ag * d.c * k, ab * d.c * k), emissive: new T.Color(ar * d.e * k, ag * d.e * k, ab * d.e * k), specular: 0x000000, shininess: 10, reflectivity: 0 }); st.mats.BLD = DM.BLD; }
      const R = new T.Group(); R.name = 'wash';
      // m30: on the floor at F (the camera's ray through C meets y = 0), kd keeps the device's size in the picture; floor: false keeps it on C
      const floor = opt.floor !== false, plinth = opt.plinth === true, cam = Garage3D.camera.getWorldPosition(new T.Vector3());
      let F = C.clone(), kd = 1;
      if (floor) { const d = C.clone().sub(cam), t = -cam.y / d.y; F = cam.clone().addScaledVector(d, t); if (opt.fx != null) F.x = opt.fx; if (opt.fz != null) F.z = opt.fz; F.y = 0;
        kd = F.distanceTo(cam) / C.distanceTo(cam) * (opt.fk || 1); }
      const P = new T.Group(); P.position.copy(F); P.scale.setScalar(sc * kd); R.add(P);
      const pl = plinth ? (() => { const AL = phong(M.AL), NV = phong(M.NV); return [amCyl(P, AL, 0.2, 0.21, 0.02, 0), amCyl(P, NV, 0.15, 0.17, 0.05, 0.02)]; })() : [];
      const D = new T.Group(); D.name = 'device'; D.position.y = plinth ? PED : 0; D.rotation.y = yaw; D.scale.setScalar(dsc); P.add(D);
      ({ 1: washer, 2: vacuum, 3: brush })[v](D, DM, opt);
      // (N14: the device's parts of one material drawn as one mesh: about 40 draws less in the garage's first view; the exterior tool's parts
      // apart, so that its own measure (extMeshes, extBbox) stays its own)
      { const ext = new Set(st.extMeshes), all = []; D.updateMatrixWorld(true); D.traverse(o => { if (o.isMesh) all.push(o); });
        const inv = new T.Matrix4().copy(D.matrixWorld).invert(), groups = new Map(), mx = new T.Matrix4(), v = new T.Vector3(), nm = new T.Matrix3();
        for (const m of all) { if (m.material.map || !m.geometry.attributes.normal) continue; const k = (ext.has(m) ? 'e' : 'd') + m.material.uuid; if (!groups.has(k)) groups.set(k, { mat: m.material, ext: ext.has(m), list: [] }); groups.get(k).list.push(m); }
        const merged = new Set(), extNew = [];
        for (const g of groups.values()) { if (g.list.length < 2) { if (g.ext) extNew.push(g.list[0]); continue; }
          const pos = [], nor = [];
          for (const m of g.list) { mx.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(mx); const flip = mx.determinant() < 0, G0 = m.geometry, P0 = G0.attributes.position, N0 = G0.attributes.normal, ix = G0.index, n = ix ? ix.count : P0.count;
            for (let t = 0; t < n; t += 3) for (const q of (flip ? [0, 2, 1] : [0, 1, 2])) { const i = ix ? ix.getX(t + q) : t + q;
              v.fromBufferAttribute(P0, i).applyMatrix4(mx); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N0, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); }
            merged.add(m); }
          const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
          const mm = new T.Mesh(geo, g.mat); D.add(mm); if (g.ext) extNew.push(mm); }
        for (const m of merged) { m.parent.remove(m); m.geometry.dispose(); }
        if (st.extMeshes.length) st.extMeshes = extNew.concat(st.extMeshes.filter(m => !merged.has(m) && !extNew.includes(m))); }
      st.devMeshes = []; D.traverse(o => { if (o.isMesh) st.devMeshes.push(o); });
      st.body = pl.concat(st.devMeshes);
      for (const m of st.body) { m.castShadow = opt.cast !== false; m.receiveShadow = false; }
      if (opt.post === true) { const pr = opt.postR || 0.235, h = PCG.H - 0.003, pm = new T.Mesh(new T.CylinderGeometry(pr, pr, h, SEG), phong(M.POST)); pm.position.set(C.x, h / 2, C.z); pm.castShadow = opt.cast !== false; R.add(pm); st.post = pm; }
      const txt = opt.label == null ? 'CAR WASH' : opt.label;
      if (txt) { const d = opt.labelD != null ? opt.labelD : 0.21 * sc + 0.035, Lr = r + d, Lp = shelfPt(Lr, b, 0.003), t = b + MFA, LS = opt.labelS || 1, w = 0.4 * LS, h = 0.053 * LS;
        const g = new T.PlaneGeometry(w, h); const lm = new T.Mesh(g, new T.MeshBasicMaterial({ map: labelTex(txt), transparent: true, side: T.DoubleSide, color: new T.Color(1.05, 1.05, 1.05), polygonOffset: true, polygonOffsetFactor: -1 }));
        const ri = new T.Vector3(Math.cos(t), 0, -Math.sin(t)), up = new T.Vector3(-Math.sin(t), 0, -Math.cos(t)), n = new T.Vector3().crossVectors(ri, up);
        lm.matrixAutoUpdate = false; lm.matrix.makeBasis(ri, up, n).setPosition(Lp); lm.renderOrder = 2; R.add(lm); st.label = lm; st.labelR = Lr; st.labelS = LS; }
      const lay = opt.layer == null ? 1 : opt.layer, dLay = opt.devLayer != null ? opt.devLayer : (floor ? 0 : lay);
      R.traverse(o => o.layers.set(lay)); P.traverse(o => o.layers.set(dLay));   // (layer 0: the floor's mirror camera draws it too; 1 is the game's NOREFL)
      Garage3D.scene.add(R); R.updateMatrixWorld(true);
      st.root = R; st.dev = D; st.CEN = C; st.F = F; st.kd = kd; st.rb = [r, b]; st.opt = Object.assign({}, opt, { v, scale: sc, yaw, dsc, xc, zc, label: txt, floor, plinth, kd, devLayer: dLay });
      return info();
    }
    function info() { if (!st.root) return { built: false }; Garage3D.camera.updateMatrixWorld(); const C = st.CEN, pts = meshPts(st.body), px = pts.map(p => phPx(p));
      let top = px[0]; for (const q of px) if (q[1] < top[1]) top = q;
      const devPts = meshPts(st.devMeshes), devPx = devPts.map(p => phPx(p)); let low = devPx[0]; for (const q of devPx) if (q[1] > low[1]) low = q;
      const o = { built: true, v: st.opt.v, name: VAR[st.opt.v].name, centre: C.toArray(), rb: st.rb, xc: st.opt.xc, zc: st.opt.zc, scale: st.opt.scale, yaw: st.opt.yaw, dsc: st.opt.dsc,
        floor: st.opt.floor, plinth: st.opt.plinth, devLayer: st.opt.devLayer, foot: st.F.toArray().map(x => Math.round(x * 1e5) / 1e5), footPx: phPx(st.F).slice(0, 2).map(r2), kd: Math.round(st.kd * 1e5) / 1e5,
        devLow: low.slice(0, 2).map(r2),
        ringGap: (() => { const d = TTD, cx = Math.sin(0.3) * d, cz = Math.cos(0.3) * d, k3 = x => Math.round(x * 1000) / 1000; let a = 1e9, lo = 1e9;   // m30: the device's least distance from the turntable's centre (garage3d.js:24), all points and those under 0.15 m
          for (const p of devPts) { const h = Math.hypot(p.x - cx, p.z - cz); if (h < a) a = h; if (p.y < 0.15 && h < lo) lo = h; } return { ttd: [k3(cx), k3(cz)], minAll: k3(a), minLow: k3(lo) }; })(),
        centrePx: phPx(C).slice(0, 2).map(r2), top: top.slice(0, 2).map(r2), bbox: box(pts), devBbox: box(devPts), post: st.post ? box(meshPts([st.post])) : null,
        label: st.label ? { r: st.labelR, bbox: box([[-0.2, -0.0265], [0.2, -0.0265], [0.2, 0.0265], [-0.2, 0.0265]].map(([x, y]) => new T.Vector3(x * st.labelS, y * st.labelS, 0).applyMatrix4(st.label.matrixWorld))) } : null,
        chestBack: [-0.25, 0, 0.25].map(dx => phPx(shelfPt(9.3595, Math.atan2(st.opt.xc + dx, 9.3595), 0)).slice(0, 2).map(r2)),
        ext: st.opt.ext || null, extBbox: st.extMeshes.length ? box(meshPts(st.extMeshes)) : null, extMeshes: st.extMeshes.length,
        extTris: st.extMeshes.reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0),
        meshes: st.body.length, tris: (() => { let n = 0; st.root.traverse(m => { if (m.isMesh) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return n; })() };
      st.last = o; return o; }
    // points of the device (its own frame) in the picture, for the colour checks
    const PROBE = {
      1: { body_front: [0, 0.2, 0.09], body_left: [-0.112, 0.2, 0.02], cover_top: [0.03, 0.288, -0.04], hose_reel: [0.0, 0.219, 0.12], reel_rim: [0.06, 0.2, 0.146], grip: [0, 0.428, -0.072], lance: [-0.132, 0.3, 0.026], wheel: [-0.146, 0.05, -0.048] },
      2: { drum_front: [0, 0.12, 0.118], drum_left: [-0.118, 0.15, 0], head_top: [0.02, 0.334, -0.02], head_front: [0, 0.3, 0.12], handle: [0, 0.387, 0], hose: [-0.085, 0.235, 0.205], wand: [-0.125, 0.174, 0.03], nozzle: [-0.1, 0.022, 0.096] },
      3: { brush_front: [-0.061, 0.15, 0.057], brush_left: [-0.097, 0.15, -0.047], brush_top: [-0.027, 0.272, -0.013], motor: [-0.044, 0.29, 0.023], arm_top: [0.0325, 0.338, 0.0156], post: [0.096, 0.2, 0.065] },
    };
    const PROBE_EXT = (o) => { const f = extFrame(o, o.ext), dg = Math.PI / 180, at = (r, da, y, du = 0, df = 0) => { const q = pol(r, f.a + da * dg, y); return [q[0] + du * EU[0] + df * EF[0], y, q[2] + du * EU[2] + df * EF[2]]; };
      if (o.ext === 'a') return { x_blade: at(f.R, 0, 0.409, 0.03, 0.0017), x_channel: at(f.R, 0, 0.397, -0.03, 0.0055), x_clamp: at(f.R, 0, 0.384, 0, 0.009), x_grip: at(f.R, 0, 0.31, 0, 0.0123), x_handle: at(f.R, 0, 0.365, 0, 0.0095), x_cup: at(f.R, 0, 0.2, 0, 0.019) };
      if (o.ext === 'b') return { x_lance: at(f.R, 0, 0.33, 0, 0.0062), x_nozzle: at(f.R, 0, 0.455, 0, 0.011), x_tip: at(f.R, 0, 0.474, 0, 0.0105), x_gun: at(f.R, 0, 0.15, 0, 0.01), x_trigger: at(f.R + 0.03, 0, 0.135), x_hose: at(f.R + 0.09, 8, 0.078) };
      if (o.ext === 'c') return { x_pad_face: at(f.R, 0, 0.341, 0, 0.0635), x_pad_rim: at(f.R, 0, 0.386, 0, 0.055), x_head: at(f.R, 0, 0.36, -0.015, 0), x_band: at(f.R, 0, 0.26, 0, 0.0255), x_body: at(f.R, 0, 0.185, 0, 0.017), x_cable: at(f.R + 0.012, 6, 0.078) };
      return {}; };
    function probes() { if (!st.root) return null; st.dev.updateWorldMatrix(true, false); const o = {};
      const pr = Object.assign({}, PROBE[st.opt.v], st.opt.v === 2 && st.opt.ext ? PROBE_EXT(st.opt) : {});
      for (const [k, p] of Object.entries(pr)) o[k] = phPx(st.dev.localToWorld(V3(...p))).slice(0, 2).map(r2);
      if (st.opt.plinth) { const F = st.F, s = st.opt.scale * st.kd; o.flange_front = phPx(F.clone().add(V3(0, 0.02 * s, 0.21 * s))).slice(0, 2).map(r2); } return o; }
    out.wash = { build, clear, info, probes, st, shelfPt, phPx, VAR };
  })(GV);

  // the word SERVICE (the signs' last quad, vertices 48..53) turned about the arc's centre with the button: by SVCB - 0.1074
  function moveLabel(signs) {
    const g = signs.geometry, P = g.attributes.position, M = signs.matrixWorld, Mi = M.clone().invert(), V = new THREE.Vector3();
    const db = SVCB - 0.1074, c = Math.cos(db), s = Math.sin(db); const ru = [Math.sin(SVCB + 0.3), Math.cos(SVCB + 0.3)];   // (and SVCR along the button's radius, as the button)
    for (let i = 48; i < 54; i++) { V.fromBufferAttribute(P, i).applyMatrix4(M); const dx = V.x - ARC.cx, dz = V.z - ARC.cz;
      V.x = ARC.cx + dx * c + dz * s + ru[0] * SVCR; V.z = ARC.cz - dx * s + dz * c + ru[1] * SVCR; V.applyMatrix4(Mi); P.setXYZ(i, V.x, V.y, V.z); }
    P.needsUpdate = true; g.computeBoundingSphere();
  }
  // Base A: what is behind and above the back shelves (walls, ceiling, beams, lamps, sky, the buildings outside) one flat, unlit colour (17,25,50);
  // the shelves, the wings on them, the lift's pillar, the floor and the ground stay as they are. Chosen by where a thing is, not by its index:
  // high up (from 1 m, wider than 2 m: not the sign on the lift), very big (the sky, the box outside) or a wall at the room's edge (the back wall behind the shelves, the front and side walls).
  const BASE = new THREE.Color(17 / 255, 25 / 255, 50 / 255);       // (the renderer's output is linear: this is the pixel itself; opacity 0 on an opaque
  // material: alpha 0 in the room's target, so the picture's last pass (js/garage3d.js) leaves these pixels as drawn, without its grading and vignette)
  function baseA(keep) {
    const sc = Garage3D.scene, mat = new THREE.MeshBasicMaterial({ color: BASE, opacity: 0 }), B = new THREE.Box3(), out = [];
    sc.background = BASE.clone();
    sc.children.forEach((c, i) => {
      if (keep.has(c) || c.isLight || c.isCamera || !c.visible) return;
      B.setFromObject(c); if (B.isEmpty()) return;
      const dx = B.max.x - B.min.x, dy = B.max.y - B.min.y, dz = B.max.z - B.min.z;
      if (dy < 0.05 && B.max.y < 0.05) return;                                      // (the floor and the ground outside)
      const high = B.min.y >= 1.0 && Math.max(dx, dz) > 2, big = Math.max(dx, dz) > 20, wall = dy > 3.5 && (B.min.z < -4.8 || B.max.z > 7 || B.min.x < -8.5 || B.max.x > 8.5);
      if (!(high || big || wall)) return;
      c.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isSprite) || !o.material || o.userData.poster) return;   // (P848: the track's poster on the back wall stays a picture)
        const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
        if (o.isMesh) { if (!m0.transparent) o.material = mat; } else o.visible = false; });   // (see-through ones (the chamber's glass): as they are; opaque they would hide the wings behind them)
      out.push(i);
    });
    return out;
  }
  // under the cabinet: its foot fades softly (a strip on its front, 0.3 m high) into (17,25,50), and the floor in front of it, down to the screen's
  // bottom, goes from (17,25,50) to (7,9,17); in 3D, so it moves with the picture. The cabinet's front is an arc about ARC of radius FR.
  const FR = 10.0, FADE = [17, 25, 50], FLOOR = [7, 9, 17];
  function fade() {
    const sc = Garage3D.scene, cam = Garage3D.camera; cam.updateMatrixWorld();
    const ang = (x, z) => Math.atan2(x - ARC.cx, z - ARC.cz), cab = sc.children.find((c) => c.isMesh && c.geometry && (() => { const b = new THREE.Box3().setFromObject(c);
      return b.max.y > 0.9 && b.max.y < 1.1 && b.max.z > 6 && b.min.x < 0 && b.max.x > 3; })());
    let b0 = 0.06, b1 = 0.53; if (cab) { const B = new THREE.Box3().setFromObject(cab); b0 = ang(B.min.x, B.max.z) - 0.01; b1 = ang(B.max.x, B.max.z) + 0.01; }
    const nb = 48, col = (a, b, t) => a.map((v, i) => (v + (b[i] - v) * Math.min(Math.max(t, 0), 1)) / 255);
    // the floor: rings from FR outwards; the colour by where a point lands on the screen (from the cabinet's foot to the screen's bottom)
    const ys = (x, z) => { const v = new THREE.Vector3(x, 0, z).project(cam); return (1 - v.y) / 2; };
    const bm = (b0 + b1) / 2, y0 = ys(ARC.cx + FR * Math.sin(bm), ARC.cz + FR * Math.cos(bm));
    const rs = []; for (let r = FR; r < FR + 6; r += 0.1) rs.push(r);
    const mk = (pos, colr, a, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colr, a ? 4 : 3)); g.setIndex(idx); return g; };
    const grid = (n0, P, C, a) => { const pos = [], colr = [], idx = [];
      for (let i = 0; i < n0; i++) for (let j = 0; j <= nb; j++) { const b = b0 + (b1 - b0) * j / nb, p = P(i, b); pos.push(p[0], p[1], p[2]); colr.push(...C(i, p)); }
      for (let i = 0; i < n0 - 1; i++) for (let j = 0; j < nb; j++) { const q = i * (nb + 1) + j, w = q + nb + 1; idx.push(q, w, q + 1, q + 1, w, w + 1); }
      return mk(pos, colr, a, idx); };
    const fl = grid(rs.length, (i, b) => [ARC.cx + rs[i] * Math.sin(b), 0.003, ARC.cz + rs[i] * Math.cos(b)],
      (i, p) => col(FADE, FLOOR, y0 < 1 ? (ys(p[0], p[2]) - y0) / (1 - y0) : 0));
    const fm = new THREE.Mesh(fl, new THREE.MeshBasicMaterial({ vertexColors: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    // the strip on the cabinet's foot: opaque at the floor, clear at the plinth's top (N15: the drawers' fronts over it stay clear, the
    // dark under them ends on the cabinet's own curved foot, no flat band over the lower row)
    const hs = [0, 0.03, 0.075], st = grid(hs.length, (i, b) => [ARC.cx + (FR + 0.004) * Math.sin(b), hs[i], ARC.cz + (FR + 0.004) * Math.cos(b)],
      (i) => FADE.map((v) => v / 255).concat(i < 2 ? 1 : 0), true);
    const sm = new THREE.Mesh(st, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }));   // (its alpha takes the target's down: no grading where it is solid)
    fm.name = 'videz-tla'; sm.name = 'videz-noga'; fm.frustumCulled = sm.frustumCulled = false; sm.renderOrder = 8;
    sc.add(fm, sm); return { b0, b1, y0, cab: !!cab };
  }
  function build() {
    if (GV.ready) return;
    GV.ready = true;
    const keep = new Set(Garage3D.scene.children.filter((c) => /^(svc|wash|n27)$/.test(c.name)));   // (n27: what is seen through the open front wall, as it is)
    GV.base = [];   // (user 18. 12. 2026: walls, ceiling and lamps as on main, no navy base A; baseA() stays for reference)
    Garage3D.hideFront(true);
    __scout.hideShelf(false);
    const S = __scout.shelf();
    if (S.signs) { S.signs.visible = true; S.signs.updateMatrixWorld(true); S.signs.geometry.setDrawRange(48, 6); moveLabel(S.signs); }
    GV.svc.build({ ang: 0.3 });
    GV.wash.build({ v: 2, dsc: 1.66, labelS: 1.2, fx: 2.7777, fz: 3.6218, ext: 'a', label: '' });
    // (after garage.js's start, window.__garage set at its end: the picture as it is placed; built in steps, startSoon, that is frames later)
    const placed = () => { if (!window.__garage) { requestAnimationFrame(placed); return; } GV.fade = fade(); Garage3D.redraw(); };
    requestAnimationFrame(placed);
    Garage3D.redraw();
    const urls = SCREENS();
    Promise.all(urls.map((u) => { const im = new Image(); im.src = u; return im.decode().then(() => im); }))
      .then((imgs) => { __mon.build(MONS, imgs, { shellRefl: 0.24, neck_w: 0.0805 }); __mon.preload(urls); __mon.setClassic(!!__mon.st.classic); })
      .catch(() => { });
  }
  GV.mon = __mon; GV.scout = __scout;
  // a tap on a monitor: both screens 3D <-> classic (the car in front of it keeps its tap); garage.js gets a hit with nothing to open
  GV.classic = () => !!__mon.st.classic;
  const pick0 = Garage3D.pick;
  Garage3D.pick = function (x, y) {
    const h = pick0.apply(this, arguments); if (h && h.kind === 'car') return h;   // (the car in front first)
    if (h && h.kind === 'mq') { const b = Garage3D.box(h.key);   // a maquette (hidden, still a thing to tap) over a screen: only the middle third of its box is its own
      if (!b || (Math.abs(x - b.x - b.w / 2) < b.w / 6 && Math.abs(y - b.y - b.h / 2) < b.h / 6)) return h; }
    if (__mon.hit(x, y)) return { key: 'zaslon', kind: 'zaslon' };   // (only asked here: the tap itself switches the screens, garage.js onTap; a question that repainted both screens made every scan of the picture slow)
    return h;
  };
  const initG0 = Garage3D.initG;   // (in steps, js/garage.js startSoon: the look its own step, on the graphics card (yield 1); init: all at once)
  Garage3D.initG = function* (canvas) { yield* initG0(canvas); yield 1; if (Garage3D.ready) build(); };
  Garage3D.init = function (canvas) { for (const _ of Garage3D.initG(canvas)); };
  window.GarageVidez = GV;
})();
