// ph/m25/svc25.js: copy of ph/m18/svc_m.js; the cabinet offset PCM from window.__PCM (message 25: -0.5).
// The design plan's SERVICE push button (plan: popravki/kl_kljuc.patch, "KL.type 3" on the body of amPart(P, M, 'srv', 'srv', 1))
// as real geometry inside the game's own garage scene (three.js r128, page garaza.html). A plain browser script, no modules:
//   window.__svc = { build(opt) -> info, clear(), matte(hex), lit(), show(v), hideGame(keepLabel), restoreGame(), info(), solveAng(), solvePlate(), st }
// build(opt), all optional: scale, ang (a number, or 'auto' = solved in the present camera), seg, tex (the decal canvas's side), cast, recv,
// layer, env, mat: { AL | NV | STL | RD | DEC | PLT | PFC | PGD: { colour, emissive, specular, shininess } }, plate: true | 'flat' | 'plan' | 'np3'
// (the label plate, see plate() below; with it call hideGame(false)), plateAt, plateD, plateK, plateH, plateFront, plateText.
// Nothing here draws a frame, fires 'resize' or changes the pixel ratio: after build / clear / show / hideGame / restoreGame the
// game's shadow map is stale until Garage3D.resize(w, h, pr) (it sets shadowDirty = 2) and two or three Garage3D.frame(0).
(() => {
  const T = THREE;
  // ---- the game's shelf, from js/garage3d.js: PC, pcP(r, b, y) = [r sin b, y, PC.wc + r cos b], MF = M4(0, 0, 0.2, 0, 0.3, 0), slot(4) ----
  const PCG = { slot: 9.737, a4: (window.__SVCB != null ? window.__SVCB : 0.1074), wc: -4.2992, H: 0.9715, R: 10 }, MFA = 0.3, MFZ = 0.2;   // (m25: window.__SVCB moves the button along the shelf)
  const PCM = (window.__PCM != null ? window.__PCM : 0.05);   /* (M25 MOCKUP: ph/m25/svc25.js) */ //   // message 18: the cabinet moved PCM metres toward the car (the game: MFC = M4(-sin(0.3) PCM, 0, 0.2 - cos(0.3) PCM, 0, 0.3, 0))
  const shelfPt = (r, b, y = 0) => new T.Vector3(-Math.sin(MFA) * PCM + PCG.wc * Math.sin(MFA) + r * Math.sin(b + MFA), PCG.H + y, PCG.wc * Math.cos(MFA) + MFZ - Math.cos(MFA) * PCM + r * Math.cos(b + MFA));
  const CEN = shelfPt(PCG.slot, PCG.a4);                                                   // the game's button centre on the shelf top: slot(4)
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
  const klCapDecal = (P, tex, ang, mat) => { const g = new T.SphereGeometry(KLR + 0.0004, SEG, 32, 0, Math.PI * 2, 0, Math.PI / 2), pa = g.attributes.position, uv = g.attributes.uv;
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
    if (window.__scout && __scout.shelf) { const S = __scout.shelf(); if (S.chest && S.signs) return S; }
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
    const col = new T.Mesh(new T.TorusGeometry(0.15, 0.016, 32, seg), STL); col.rotation.x = Math.PI / 2; col.position.y = 0.074; P.add(col);
    const foot = amCyl(P, RD, 0.135, 0.14, 0.03, 0.07, seg);
    const cap = new T.Mesh(new T.SphereGeometry(0.135, seg, 32, 0, Math.PI * 2, 0, Math.PI / 2), RD); cap.scale.y = 0.18; cap.position.y = 0.1; P.add(cap);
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

  window.__svc = { build, clear, matte, lit, show, hideGame, restoreGame, info, probes, solveAng, solvePlate, gameInfo, st, CEN, RAD, TNG, phPx, shelfPt, MAT0 };
})();
