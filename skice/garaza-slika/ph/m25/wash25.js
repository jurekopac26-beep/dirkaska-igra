// ph/m25/wash25.js: message 26, the car-wash push button at the user's yellow dot, in the style and size of the SERVICE button (ph/m25/svc25.js):
// the same body (grey flange, navy pedestal, white collar, a dome cap with a white decal and the thin ring line), three variants of the cap:
//   v 1: cyan cap, a sponge with bubbles;  v 2: blue cap, a pressure washer's gun spraying;  v 3: white cap with a blue rim, a bucket with foam.
// The dot lies behind the chest's back edge (right of the blue colour well, under the ring's right edge): the button stands there on a navy
// post as high as the chest top (only its top shows over the chest), its word (opt.label, 'CAR WASH') lies on the chest top before it, as the
// game's word SERVICE lies before its button (the game's atlas style: italic 800 Roboto, #d6dde8, a 0.4 x 0.053 m quad, MeshBasicMaterial).
// A plain browser script, no modules: window.__wash = { build(opt) -> info, clear(), info(), probes(), st }
// build(opt), all optional: v (1), xc, zc (the chest frame's metres: x to the right, z toward the camera; 1.10, 4.875), scale (the plan's
// metres -> the world's, 0.2 / 0.21 x 1.06: SERVICE's, a little bigger, as it stands 0.5 m farther), ang ('auto': the decal's x axis level in the present camera), sy (the icon's stretch away
// from the camera, against the view's foreshortening; 1.2), post (true), postR (0.235), label ('CAR WASH'; '' = none), labelD (the word's
// centre before the button's centre, metres; 0.21 scale + 0.035), labelS (the word's size against the game's 0.4 x 0.053 m; 1), layer (1), cast (true), mat: { CAP, RIM, DEC, AL, NV, STL, POST } overrides.
(() => {
  const T = THREE;
  const PCG = { wc: -4.2992, H: 0.9715, R: 10 }, MFA = 0.3, MFZ = 0.2;
  const PCM = (window.__PCM != null ? window.__PCM : 0.05);
  // the chest's arc: (r, b) -> world; the chest frame: x_c = r sin b, z_c = wc + r cos b
  const shelfPt = (r, b, y = 0) => new T.Vector3(-Math.sin(MFA) * PCM + PCG.wc * Math.sin(MFA) + r * Math.sin(b + MFA), PCG.H + y, PCG.wc * Math.cos(MFA) + MFZ - Math.cos(MFA) * PCM + r * Math.cos(b + MFA));
  const SC0 = 0.2 / 0.21, SEG = 128;
  const KLR = 0.135, KLB = 0.135 * 0.18, KLY = 0.1;
  const klDomeY = (r) => KLY + KLB * Math.sqrt(Math.max(0, 1 - (r / KLR) * (r / KLR)));
  const RING = { r: 0.1265, w: 0.0075 };                     // the thin ring line of the SERVICE cap (KL.type 3)
  // the materials: as svc25.js (each albedo split into colour c x A and emissive e x A for the game's lights; nothing reaches the bloom)
  const MAT0 = {
    AL:  { color: 0x78818a, emissive: 0x25272a, specular: 0x0c0c0c, shininess: 30, reflectivity: 0 },   // the flange (SERVICE's)
    NV:  { color: 0x131e3f, emissive: 0x0d142b, specular: 0x212e47, shininess: 40, reflectivity: 0 },   // the pedestal (SERVICE's)
    STL: { color: 0x85868a, emissive: 0x4b4c4e, specular: 0x1a1a1a, shininess: 45, reflectivity: 0 },   // the collar (SERVICE's)
    POST: { color: 0x131e3f, emissive: 0x0d142b, specular: 0x10141c, shininess: 20, reflectivity: 0 },  // the post: the chest top's navy
  };
  const VAR = {
    1: { name: 'goba', CAP: { color: 0x0a546c, emissive: 0x094b60, specular: 0x383838, shininess: 58 }, DEC: { color: 0x999b9e, emissive: 0x4d4d4f, specular: 0x000000, shininess: 30 } },
    2: { name: 'pistola', CAP: { color: 0x112e6c, emissive: 0x0f2960, specular: 0x383838, shininess: 58 }, DEC: { color: 0x999b9e, emissive: 0x4d4d4f, specular: 0x000000, shininess: 30 } },
    3: { name: 'vedro', CAP: { color: 0x888d95, emissive: 0x4d5054, specular: 0x202020, shininess: 58 }, RIM: { color: 0x112e6c, emissive: 0x0f2960, specular: 0x383838, shininess: 58 },
         DEC: { color: 0x163b8b, emissive: 0x0b1d45, specular: 0x000000, shininess: 30 } },
  };
  const st = { root: null, body: [], decal: null, post: null, label: null, tex: [], env: null, opt: null, CEN: null, rb: null, last: null };
  const findEnv = () => { let e = null; Garage3D.scene.traverse(o => { const m = o.material; if (e || !m) return; for (const q of Array.isArray(m) ? m : [m]) if (q && q.envMap && q.envMap.isCubeTexture) { e = q.envMap; break; } }); return e; };
  const phong = (o) => { const p = Object.assign({}, o), rf = p.reflectivity || 0; delete p.reflectivity; if (st.env && rf > 0) Object.assign(p, { envMap: st.env, combine: T.MixOperation, reflectivity: rf }); return new T.MeshPhongMaterial(p); };
  const amCyl = (P, mat, r0, r1, h, y, seg = SEG) => { const m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), mat); m.position.y = y + h / 2; P.add(m); return m; };
  const _v = new T.Vector3();
  const phPx = (p) => { const c = Garage3D.camera, el = Garage3D.renderer.domElement; _v.copy(p).project(c); const k = 1080 / el.clientWidth; return [(_v.x + 1) / 2 * el.clientWidth * k, (1 - _v.y) / 2 * el.clientHeight * k, _v.z]; };
  const r2 = (v) => Math.round(v * 100) / 100;
  const box = (pts) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const p of pts) { const q = phPx(p); b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); } return b.map(r2); };
  const meshPts = (list) => { const out = []; for (const m of list) { m.updateWorldMatrix(true, false); const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) out.push(new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); } return out; };
  const capPt = (C, x, z, ang, sc) => { const c = Math.cos(ang), s = Math.sin(ang), r = Math.hypot(x, z); return new T.Vector3(C.x + sc * (x * c + z * s), C.y + sc * klDomeY(r), C.z + sc * (-x * s + z * c)); };
  // the decal's turn at which its x axis lies level in the present camera's picture (as svc25's solveAng)
  function solveAng(C, sc) { Garage3D.camera.updateMatrixWorld(); const f = (a) => phPx(capPt(C, 0.1, 0, a, sc))[1] - phPx(capPt(C, -0.1, 0, a, sc))[1];
    let lo = -0.3, hi = 0.9, flo = f(lo); if (flo * f(hi) > 0) return 0.3;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, fm = f(m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
    const a = (lo + hi) / 2; return phPx(capPt(C, 0.1, 0, a, sc))[0] > phPx(capPt(C, -0.1, 0, a, sc))[0] ? a : a + Math.PI; }

  // ---- the decals: white on opaque black, the decal's alpha map (as svc25's klCapTex); x to the right, y away from the camera, the plan's metres ----
  const capTex = (fn, N, sy) => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
    const s = N / (2 * KLR), map = (x, y) => [(x + KLR) * s, (KLR - y * sy) * s];
    const P = { s, map, sy,
      // a closed path of points [[x, y], ...] (the plan's metres, before the stretch)
      poly(pts) { g.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = map(x, y); if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.closePath(); },
      ell(x, y, rx, ry) { const [px, py] = map(x, y); g.beginPath(); g.ellipse(px, py, rx * s, ry * s * sy, 0, 0, Math.PI * 2); },
      // a rounded rectangle about (x, y), w x h, turned by a (radians, counter-clockwise in the drawing), corner radius rr
      rrect(x, y, w, h, rr, a = 0) { const out = [], c = Math.cos(a), si = Math.sin(a), n = 10, cs = [[w / 2 - rr, h / 2 - rr, 0], [-w / 2 + rr, h / 2 - rr, 1], [-w / 2 + rr, -h / 2 + rr, 2], [w / 2 - rr, -h / 2 + rr, 3]];
        for (const [cx, cy, q] of cs) for (let i = 0; i <= n; i++) { const t = (q + i / n) * Math.PI / 2, px = cx + rr * Math.cos(t), py = cy + rr * Math.sin(t); out.push([x + px * c - py * si, y + px * si + py * c]); }
        this.poly(out); },
      fill(col = '#fff') { g.fillStyle = col; g.fill(); },
      stroke(w, col = '#fff') { g.strokeStyle = col; g.lineWidth = w * s; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); },
      line(pts, w, col = '#fff') { g.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = map(x, y); if (i) g.lineTo(px, py); else g.moveTo(px, py); }); this.stroke(w, col); },
      g };
    fn(P);
    // the ring line (round on the cap: drawn without the stretch)
    g.strokeStyle = '#fff'; g.lineWidth = RING.w * s; g.beginPath(); g.arc(KLR * s, KLR * s, RING.r * s, 0, Math.PI * 2); g.stroke();
    const t = new T.CanvasTexture(c), r = Garage3D.renderer; t.anisotropy = r ? Math.min(16, r.capabilities.getMaxAnisotropy()) : 8; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; st.tex.push(t); return t; };
  const ICON = {
    // 1: a sponge (a rounded block, a little turned, its pores cut out) and three bubbles over its right end
    1: (P) => { const a = 0.17, cx = -0.022, cy = -0.03;
      P.rrect(cx, cy, 0.142, 0.07, 0.022, a); P.fill();
      const c = Math.cos(a), s = Math.sin(a), pore = (u, v, r) => { P.ell(cx + u * c - v * s, cy + u * s + v * c, r, r); P.fill('#000'); };
      pore(-0.042, 0.012, 0.0075); pore(-0.012, -0.012, 0.0065); pore(0.02, 0.013, 0.0075); pore(0.045, -0.01, 0.0055); pore(-0.03, -0.017, 0.005); pore(0.0, 0.017, 0.0045);
      // the bubbles: rings, each with a small glint
      const bub = (x, y, r) => { P.ell(x, y, r, r); P.stroke(0.0062); P.ell(x - r * 0.38, y + r * 0.38, r * 0.2, r * 0.2); P.fill(); };
      bub(0.058, 0.046, 0.026); bub(0.014, 0.066, 0.015); bub(0.088, 0.003, 0.012); },
    // 2: a pressure washer's gun (grip, body, trigger, lance, nozzle) spraying a fan of water to the right, with drops
    2: (P) => {
      P.rrect(-0.06, 0.012, 0.075, 0.032, 0.01, 0); P.fill();                                     // the body
      P.rrect(-0.077, -0.028, 0.026, 0.068, 0.009, -0.32); P.fill();                              // the grip, raked back
      P.poly([[-0.052, -0.004], [-0.04, -0.004], [-0.044, -0.03], [-0.052, -0.026]]); P.fill();   // the trigger
      P.rrect(-0.012, 0.016, 0.07, 0.011, 0.004, 0); P.fill();                                    // the lance
      P.rrect(0.026, 0.016, 0.016, 0.02, 0.004, 0); P.fill();                                     // the nozzle
      const ox = 0.036, oy = 0.016;
      for (const [d, L] of [[-0.42, 0.062], [-0.2, 0.072], [0, 0.076], [0.2, 0.072], [0.42, 0.062]]) P.line([[ox + 0.004, oy + 0.004 * Math.sin(d)], [ox + L * Math.cos(d), oy + L * Math.sin(d)]], 0.0062);
      for (const [x, y, r] of [[0.104, 0.05, 0.006], [0.112, 0.016, 0.0065], [0.104, -0.018, 0.006], [0.094, 0.068, 0.0045], [0.094, -0.036, 0.0045]]) { P.ell(x, y, r, r); P.fill(); } },
    // 3: a bucket (rim, ribs cut out, the handle) with a cloud of foam over it and two loose bubbles
    3: (P) => { const yt = 0.012, yb = -0.07, wt = 0.118, wb = 0.088;
      P.ell(0, yt + 0.01, 0.07, 0.07); P.stroke(0.008);                                          // the handle (behind the foam)
      const foam = [[-0.04, 0.03, 0.023], [-0.012, 0.043, 0.027], [0.022, 0.041, 0.025], [0.047, 0.027, 0.019], [-0.058, 0.019, 0.014], [0.002, 0.024, 0.024]];
      for (const [x, y, r] of foam) { P.ell(x, y, r + 0.005, r + 0.005); P.fill('#000'); }      // (a dark seam round the cloud: it stays apart from the handle)
      for (const [x, y, r] of foam) { P.ell(x, y, r, r); P.fill(); }
      P.poly([[-wt / 2 - 0.006, yt + 0.006], [wt / 2 + 0.006, yt + 0.006], [wt / 2 + 0.004, yt - 0.012], [-wt / 2 - 0.004, yt - 0.012]]); P.fill('#000');
      P.poly([[-wt / 2, yt], [wt / 2, yt], [wb / 2, yb], [-wb / 2, yb]]); P.fill();             // the pail
      P.rrect(0, yt + 0.001, wt + 0.012, 0.015, 0.006, 0); P.fill();                             // the rim
      P.poly([[-wt / 2 - 0.007, yt - 0.0075], [wt / 2 + 0.007, yt - 0.0075], [wt / 2 + 0.007, yt - 0.0115], [-wt / 2 - 0.007, yt - 0.0115]]); P.fill('#000');   // (the rim's lower seam)
      for (const f of [0.38, 0.68]) { const y = yt + (yb - yt) * f, w = wt + (wb - wt) * f; P.line([[-w / 2 + 0.012, y], [w / 2 - 0.012, y]], 0.0055, '#000'); }  // the ribs
      for (const [x, y, r] of [[0.066, 0.068, 0.0095], [-0.07, 0.06, 0.0075]]) { P.ell(x, y, r, r); P.stroke(0.005); } },
  };
  const capDecal = (P, tex, ang, mat) => { const g = new T.SphereGeometry(KLR + 0.0004, SEG, 32, 0, Math.PI * 2, 0, Math.PI / 2), pa = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pa.count; i++) uv.setXY(i, 0.5 + pa.getX(i) / (2 * KLR), 0.5 - pa.getZ(i) / (2 * KLR));
    const m = new T.Mesh(g, new T.MeshPhongMaterial(Object.assign({ alphaMap: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }, mat)));
    m.scale.y = KLB / KLR; m.position.y = KLY; m.rotation.y = ang; m.renderOrder = 2; P.add(m); return m; };
  // the word on the chest top before the button: the game's atlas look (lab(): italic 800 22 px Roboto, #d6dde8, a cell of 256 x 34 px on a 0.4 x 0.053 m quad)
  const labelTex = (txt) => { const K = 4, c = document.createElement('canvas'); c.width = 256 * K; c.height = 34 * K; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d6dde8'; g.font = `italic 800 ${22 * K}px Roboto, Arial, sans-serif`; g.fillText(txt, 128 * K, 18 * K, 248 * K);
    const t = new T.CanvasTexture(c), r = Garage3D.renderer; t.anisotropy = r ? Math.min(16, r.capabilities.getMaxAnisotropy()) : 8; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; st.tex.push(t); return t; };

  function clear() { if (st.root) { if (st.root.parent) st.root.parent.remove(st.root); st.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    for (const t of st.tex) t.dispose(); Object.assign(st, { root: null, body: [], decal: null, post: null, label: null, labelS: 1, tex: [], opt: null, CEN: null, rb: null, last: null }); }
  function build(opt = {}) {
    clear(); Garage3D.camera.updateMatrixWorld();
    const v = VAR[opt.v] ? opt.v : 1, V = VAR[v], sc = opt.scale || SC0 * 1.06, xc = opt.xc != null ? opt.xc : 1.10, zc = opt.zc != null ? opt.zc : 4.875;
    const r = Math.hypot(xc, zc - PCG.wc), b = Math.atan2(xc, zc - PCG.wc), C = shelfPt(r, b), sy = opt.sy || 1.2;
    const ang = typeof opt.ang === 'number' ? opt.ang : solveAng(C, sc);
    st.env = opt.env === false ? null : findEnv();
    const mo = opt.mat || {}, M = {}; for (const k of ['AL', 'NV', 'STL', 'POST']) M[k] = Object.assign({}, MAT0[k], mo[k] || {});
    M.CAP = Object.assign({ reflectivity: 0 }, V.CAP, mo.CAP || {}); M.RIM = Object.assign({ reflectivity: 0 }, V.RIM || V.CAP, mo.RIM || {}); M.DEC = Object.assign({}, V.DEC, mo.DEC || {});
    const R = new T.Group(); R.name = 'wash'; const P = new T.Group(); P.position.copy(C); P.scale.setScalar(sc); R.add(P);
    const AL = phong(M.AL), NV = phong(M.NV), STL = phong(M.STL), CAP = phong(M.CAP), RIM = phong(M.RIM);
    const flange = amCyl(P, AL, 0.2, 0.21, 0.02, 0), ped = amCyl(P, NV, 0.15, 0.17, 0.05, 0.02);
    const col = new T.Mesh(new T.TorusGeometry(0.15, 0.016, 32, SEG), STL); col.rotation.x = Math.PI / 2; col.position.y = 0.074; P.add(col);
    const foot = amCyl(P, RIM, 0.135, 0.14, 0.03, 0.07);
    const cap = new T.Mesh(new T.SphereGeometry(0.135, SEG, 32, 0, Math.PI * 2, 0, Math.PI / 2), CAP); cap.scale.y = 0.18; cap.position.y = 0.1; P.add(cap);
    const tex = capTex(ICON[v], opt.tex || 2048, sy);
    const dec = capDecal(P, tex, ang, Object.assign({ reflectivity: 0 }, M.DEC));
    st.body = [flange, ped, col, foot, cap]; st.decal = dec;
    for (const m of st.body) { m.castShadow = opt.cast !== false; m.receiveShadow = false; }
    dec.castShadow = false;
    // the post: from the floor to 3 mm under the chest top (where it runs into the chest the chest's own top wins: no z-fighting)
    if (opt.post !== false) { const pr = opt.postR || 0.235, h = PCG.H - 0.003, pm = new T.Mesh(new T.CylinderGeometry(pr, pr, h, SEG), phong(M.POST)); pm.position.set(C.x, h / 2, C.z); pm.castShadow = opt.cast !== false; R.add(pm); st.post = pm; }
    // the word before the button, lying on the chest top (3 mm over it), along the chest's arc
    const txt = opt.label == null ? 'CAR WASH' : opt.label;
    if (txt) { const d = opt.labelD != null ? opt.labelD : 0.21 * sc + 0.035, Lr = r + d, Lp = shelfPt(Lr, b, 0.003), t = b + MFA, LS = opt.labelS || 1, w = 0.4 * LS, h = 0.053 * LS;
      const g = new T.PlaneGeometry(w, h); const lm = new T.Mesh(g, new T.MeshBasicMaterial({ map: labelTex(txt), transparent: true, side: T.DoubleSide, color: new T.Color(1.05, 1.05, 1.05), polygonOffset: true, polygonOffsetFactor: -1 }));
      // the plane's +x along the arc (to the right), its +y away from the camera (the word's top toward the wall), lying flat
      const ri = new T.Vector3(Math.cos(t), 0, -Math.sin(t)), up = new T.Vector3(-Math.sin(t), 0, -Math.cos(t)), n = new T.Vector3().crossVectors(ri, up);
      lm.matrixAutoUpdate = false; lm.matrix.makeBasis(ri, up, n).setPosition(Lp); lm.renderOrder = 2; R.add(lm); st.label = lm; st.labelR = Lr; st.labelS = LS; }
    R.traverse(o => o.layers.set(opt.layer == null ? 1 : opt.layer));
    Garage3D.scene.add(R); R.updateMatrixWorld(true);
    st.root = R; st.CEN = C; st.rb = [r, b]; st.opt = Object.assign({}, opt, { v, scale: sc, ang, xc, zc, sy, label: txt });
    return info();
  }
  function info() { if (!st.root) return { built: false }; Garage3D.camera.updateMatrixWorld(); const sc = st.opt.scale, C = st.CEN;
    const o = { built: true, v: st.opt.v, name: VAR[st.opt.v].name, centre: C.toArray(), rb: st.rb, xc: st.opt.xc, zc: st.opt.zc, scale: sc, ang: st.opt.ang, sy: st.opt.sy,
      centrePx: phPx(C).slice(0, 2).map(r2), top: phPx(capPt(C, 0, 0, st.opt.ang, sc)).slice(0, 2).map(r2),
      bbox: box(meshPts(st.body.concat([st.decal]))), post: st.post ? box(meshPts([st.post])) : null, label: st.label ? { r: st.labelR, bbox: box([[-0.2, -0.0265], [0.2, -0.0265], [0.2, 0.0265], [-0.2, 0.0265]].map(([x, y]) => new T.Vector3(x * st.labelS, y * st.labelS, 0).applyMatrix4(st.label.matrixWorld))) } : null,
      chestBack: [-0.25, 0, 0.25].map(dx => phPx(shelfPt(9.3595, Math.atan2(st.opt.xc + dx, 9.3595), 0)).slice(0, 2).map(r2)),
      tris: st.root ? (() => { let n = 0; st.root.traverse(m => { if (m.isMesh) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return n; })() : 0 };
    st.last = o; return o; }
  function probes() { if (!st.root) return null; const sc = st.opt.scale, C = st.CEN, a = st.opt.ang, c = Math.cos(a), s = Math.sin(a);
    const Pp = (x, y, z) => phPx(new T.Vector3(C.x + sc * (x * c + z * s), C.y + sc * y, C.z + sc * (-x * s + z * c))).slice(0, 2).map(r2);
    return { cap_front: Pp(0, klDomeY(0.07), 0.07), cap_back: Pp(0, klDomeY(0.07), -0.07), cap_left: Pp(-0.1, klDomeY(0.1), 0), cap_right: Pp(0.1, klDomeY(0.1), 0), flange_front: Pp(0, 0.02, 0.21), flange_back: Pp(0, 0.02, -0.21) }; }
  window.__wash = { build, clear, info, probes, st, shelfPt, phPx, VAR };
})();
