// ph/m31/wash31.js: message 31 (three versions of the vacuum, each with a tool for cleaning the car from the outside beside the vacuuming),
// from ph/m30/wash30.js, which is unchanged but for vacuum(G, M, o) taking opt.ext:
//   ext 'a': a window squeegee (streak-free glass) in a cup holster; 'b': a spray gun with its lance in a holder, its hose into the drum;
//   'c': a polisher with a foam pad (scratches) in a collar holder, its cable into the drum's socket. hA (degrees from the front toward the
//   right) and hR (from the drum's axis, the plan's metres) move the holder; bladeL: the squeegee's blade. info() adds ext, extBbox, extTris.
// m30's own words:
// ph/m30/wash30.js: message 30 ("all devices directly on the floor, no plinth"), from ph/m29/wash29.js. By default (floor) there is no plinth
// and no post: the device stands on the garage floor (y = 0) at F, where the camera's ray through the old plinth's centre C meets the floor,
// scaled by kd = |F - cam| / |C - cam| so that it keeps its place and size in the picture; it is on layer 0 (devLayer), so the floor's mirror
// image shows it as it shows the car. The word stays on the chest top where it was. floor: false, plinth: true, post: true give m29 back.
// m29's own words, the devices unchanged:
// ph/m29/wash29.js: message 29, three car-cleaning devices in the place of the car-wash button (ph/m25/wash25.js), each a small 3D model
// standing on the button's plinth (the grey flange and the navy pedestal, the SERVICE button's base) on the navy post at the chest top:
//   v 1: a pressure washer (upright body on two wheels, the handle, the hose reel at the front, the gun with its lance in the side holder);
//   v 2: a wet/dry vacuum cleaner (a steel drum on casters, the blue motor head with its carry handle, the ribbed hose, the wand and floor nozzle);
//   v 3: a car-wash brush (a vertical brush of blue and white flaps hanging from a post and an arm, its motor on top).
// Generic shapes and colours: no brand, no logo, no maker's colour scheme. The word (opt.label, 'CAR WASH') lies on the chest top before it, as in wash25.
// A plain browser script, no modules: window.__wash = { build(opt) -> info, clear(), info(), probes(), st, shelfPt, phPx, VAR }
// build(opt), all optional: v (1), xc, zc (1.10, 4.875), scale (the plinth's: 0.2 / 0.21 x 1.06), yaw (the device's turn about the vertical,
// radians; default the chest arc's normal at the plinth, b + 0.3), dsc (the device's own size factor; 1), post (true), postR (0.235),
// label ('CAR WASH'), labelD, labelS (1), layer (1), cast (true), mat: { <key>: {a, c, e, spec, sh} } overrides of the device materials.
// m30: floor (true), fx, fz (F's x and z instead of the ray's), fk (a factor on kd), plinth (false), post (false), devLayer (0 on the floor, else layer).
(() => {
  const T = THREE;
  const PCG = { wc: -4.2992, H: 0.9715, R: 10 }, MFA = 0.3, MFZ = 0.2;
  const PCM = (window.__PCM != null ? window.__PCM : 0.05);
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
    add(G, lathe([[0, 0.05], [0.106, 0.05], [0.112, 0.056], [0.114, 0.066], [0.122, 0.25], [0.125, 0.256], [0.125, 0.262], [0.118, 0.262]], 128, [6]), STE);    // the drum
    for (const y of [0.115, 0.195]) add(G, new T.TorusGeometry(0.1165 + (y - 0.066) / 0.184 * 0.008, 0.0028, 10, 128), STE, 0, y, 0, Math.PI / 2, 0, 0);       // its pressed rings
    add(G, lathe([[0.121, 0.256], [0.13, 0.258], [0.131, 0.27], [0.127, 0.272]], 128, [1, 2]), GRA);                                                             // the head's seat
    add(G, lathe([[0.127, 0.27], [0.131, 0.282], [0.129, 0.298], [0.12, 0.312], [0.1, 0.324], [0.07, 0.332], [0.035, 0.335], [0, 0.336]], 128), BLU);            // the motor head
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
      ringGap: (() => { const d = +(new URLSearchParams(location.search).get('ttd') || 0), cx = Math.sin(0.3) * d, cz = Math.cos(0.3) * d, k3 = x => Math.round(x * 1000) / 1000; let a = 1e9, lo = 1e9;   // m30: the device's least distance from the turntable's centre (garage3d.js:24), all points and those under 0.15 m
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
  window.__wash = { build, clear, info, probes, st, shelfPt, phPx, VAR };
})();
