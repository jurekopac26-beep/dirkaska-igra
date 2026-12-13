// window.__mon: two desk monitors standing on the plan chest's top, built inside the game's own scene (its lights, its shadow map,
// its cube map, its post pass). Frames as in geom.py: a root at O turned by yaw (x right, y up, z to the viewer), in it a group at
// (0, gap, 0) leaning back by tilt (the slab's coordinates: the front face at z = 0, the bottom edge at y = 0).
window.__mon = (function () {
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
    c.getContext('2d').drawImage(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.anisotropy = Math.min(o.aniso || 16, Garage3D.renderer.capabilities.getMaxAnisotropy());
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  function one(m, img, o) {
    const M = st.M;
    const root = new THREE.Group(); root.position.set(m.O[0], m.O[1], m.O[2]); root.rotation.y = m.yaw;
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
  return { build, clear, matte, lit, show, decals, st };
})();
