/* Šola vožnje – drobne podrobnosti tal in sten (samo maketa za slike).
   Dve snovi za tla: neprosojna (pokrovi, rešetke, kocke uvozov, betonski trakovi) in množilna prevleka, ki tla samo potemni
   (stiki plošč in robnikov, zalite razpoke, kolesnice, oljni madeži, umazanija). Vse so ravne ploskve tik nad tlemi, brez trdnih predmetov.
   Mesto (mesto.js) jih zbira po kosih ulic in križišč (izločanje izven pogleda), parkirišče ima eno svojo mrežo.
   Lasten generator naključnih števil: obstoječe razporeditve se ne premaknejo. */
(function () {
  'use strict';
  const PI = Math.PI, D = { tris: 0 };
  let mF = null, mD = null;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  D.mulberry = mulberry;
  function mats() {
    if (mF) return;
    mF = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    mD = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.MultiplyBlending, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  }
  const MC = {};
  D.mul = m => { const k = Math.round(m * 200); return MC[k] || (MC[k] = new THREE.Color(k / 200, k / 200, k / 200)); };   // faktor potemnitve tal (1 = brez spremembe)
  D.pair = B => ({ f: new B(), d: new B() });
  D.mesh = (scene, gp, M) => {
    mats();
    for (const [b, m, ro] of [[gp.f, mF, 0], [gp.d, mD, 1]]) if (b.p.length) {
      const me = b.mesh(m, false, m === mF); me.frustumCulled = true; me.geometry.computeBoundingSphere(); me.renderOrder = ro; scene.add(me);
      D.tris += b.p.length / 9; if (M) M.tris += b.p.length / 9;
    }
  };
  /* talni mnogokotnik (pahljača) */
  D.q = (b, pts, col, y) => {
    const cc = col instanceof THREE.Color ? col : new THREE.Color(col);
    for (let i = 1; i + 1 < pts.length; i++) { const A = pts[0]; let B = pts[i], C = pts[i + 1]; if ((B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) < 0) { const t = B; B = C; C = t; }
      for (const q of [A, B, C]) { b.p.push(q[0], y, q[1]); b.n.push(0, 1, 0); b.c.push(cc.r, cc.g, cc.b); b.u.push(0, 0); } }
  };
  /* lomljena črta širine w */
  D.line = (b, pts, w, col, y) => {
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], e = pts[i + 1], dx = e[0] - a[0], dz = e[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-4) continue;
      const nx = -dz / l * w / 2, nz = dx / l * w / 2, ex = dx / l * w * 0.3, ez = dz / l * w * 0.3;
      D.q(b, [[a[0] - ex + nx, a[1] - ez + nz], [e[0] + ex + nx, e[1] + ez + nz], [e[0] + ex - nx, e[1] + ez - nz], [a[0] - ex - nx, a[1] - ez - nz]], col, y); }
  };
  /* pravokotnik s središčem (x, z), dolžino l vzdolž smeri a in širino w */
  D.rc = (b, x, z, l, w, a, col, y) => { const c = Math.cos(a), s = Math.sin(a), hx = c * l / 2, hz = s * l / 2, wx = -s * w / 2, wz = c * w / 2;
    D.q(b, [[x - hx - wx, z - hz - wz], [x + hx - wx, z + hz - wz], [x + hx + wx, z + hz + wz], [x - hx + wx, z - hz + wz]], col, y); };
  /* nepravilen madež: zunanji obris in temnejše jedro */
  D.blot = (b, x, z, r, m, R, y) => {
    for (const [k, mm] of [[1, m], [0.5, m * 0.9]]) { const pts = [], n = 9, f = R() * 6; for (let i = 0; i < n; i++) { const a = f + i / n * 2 * PI, rr = r * k * (0.7 + 0.5 * R()); pts.push([x + Math.cos(a) * rr, z + Math.sin(a) * rr * 0.8]); }
      const cc = D.mul(mm); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; D.q(b, [[x, z], p, q], cc, y + (k < 1 ? 0.001 : 0)); } }
  };
  /* vijugasta razpoka od (x, z) v smeri a, dolžine l */
  D.crack = (b, x, z, a, l, R, col, y, ok) => {
    const pts = [[x, z]]; let th = a;
    for (let s = 0; s < l; s += 0.7) { th += (R() - 0.5) * 0.9; th += (a - th) * 0.25; x += Math.cos(th) * 0.7; z += Math.sin(th) * 0.7; if (ok && !ok(x, z)) break; pts.push([x, z]); }
    D.line(b, pts, 0.055, col, y);
  };
  /* pokrov jaška (kvadraten ali okrogel) z okvirjem */
  D.cover = (gp, x, z, a, s, round, y) => {
    if (round) { for (const [r, col, dy] of [[s * 0.62, 0x8d9094, 0], [s * 0.5, 0x5d6165, 0.003]]) { const pts = []; for (let i = 0; i < 12; i++) pts.push([x + Math.cos(i / 12 * 2 * PI) * r, z + Math.sin(i / 12 * 2 * PI) * r]); D.q(gp.f, pts, col, y + dy); } }
    else { D.rc(gp.f, x, z, s * 1.2, s * 1.2, a, 0x8d9094, y); D.rc(gp.f, x, z, s, s, a, 0x62666a, y + 0.003); }
    D.rc(gp.d, x, z, s * 0.9, 0.035, a, D.mul(0.68), y + 0.006); D.rc(gp.d, x, z, 0.035, s * 0.9, a, D.mul(0.68), y + 0.006);
  };
  /* cestni požiralnik: okvir, reže, vlažen kolobar */
  D.gully = (gp, x, z, a, y, halo) => {
    D.rc(gp.f, x, z, 0.62, 0.5, a, 0x858a8f, y); D.rc(gp.f, x, z, 0.5, 0.38, a, 0x3f4348, y + 0.003);
    const c = Math.cos(a), s = Math.sin(a); for (let i = -2; i <= 2; i++) D.rc(gp.f, x + c * i * 0.1, z + s * i * 0.1, 0.035, 0.36, a, 0x8d9297, y + 0.005);
    if (halo) { const pts = []; for (let i = 0; i < 10; i++) pts.push([x + Math.cos(i / 10 * 2 * PI) * halo, z + Math.sin(i / 10 * 2 * PI) * halo * 0.8]); D.q(gp.d, pts, D.mul(0.9), y + 0.001); }
  };

  /* ---- parkirišče: madeži in sledi v parkirnih mestih, kolesnice v voznih pasovih, zaplate, zalite razpoke, požiralniki, odvodni kanal, podstavki svetilk, stena stavbe ---- */
  D.lot = function (c, o) {
    mats();
    const R = mulberry(64553), q = (a, b) => a + (b - a) * R(), gp = D.pair(c.Batch), { LOT, AISLES, AW } = o, Y = 0.027, mul = D.mul;
    for (const b of c.bays) {
      const r = R(), r1 = R(), r2 = R(), r3 = R(), dx = Math.cos(b.a), dz = Math.sin(b.a), len = b.len || 5;
      if (r3 < 0.62) for (const s of [-0.78, 0.78]) D.rc(gp.d, b.x - dz * s + dx * 0.2, b.z + dx * s + dz * 0.2, len * 0.72, 0.26, b.a, mul(0.93), Y);          // sledi koles
      if (r < 0.46) { const al = (r1 - 0.25) * 1.9, la = (r2 - 0.5) * 0.5; D.blot(gp.d, b.x + dx * al - dz * la, b.z + dz * al + dx * la, 0.2 + 0.32 * r3, 0.8, R, Y + 0.001); }   // oljni madež
    }
    const inLot = (x, z) => x > LOT.x0 + 1.5 && x < LOT.x1 - 1.5 && z > LOT.z0 + 1.5 && z < LOT.z1 - 1.5;
    for (const z of AISLES) for (const e of [-2.35, -0.85, 0.85, 2.35]) D.rc(gp.d, (LOT.x0 + 60 + 4) / 2, z + e, 60 - LOT.x0 - 4, 0.5, 0, mul(0.945), Y);        // kolesnice v voznih pasovih
    for (const x of [0, -63]) for (const e of [-2.35, -0.85, 0.85, 2.35]) D.rc(gp.d, x + e, 0, LOT.z1 - LOT.z0 - 3, 0.5, PI / 2, mul(0.955), Y);
    for (let i = 0; i < 34; i++) {                                                                // zaplate novejšega asfalta z zalitim robom
      const x = q(LOT.x0 + 5, LOT.x1 - 6), z = q(LOT.z0 + 4, LOT.z1 - 4), l = q(1.6, 5.5), w = q(0.9, 2.6), a = R() < 0.5 ? 0 : PI / 2, cs = Math.cos(a), sn = Math.sin(a);
      D.rc(gp.d, x, z, l, w, a, mul(q(0.86, 0.93)), Y);
      const C = [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2], [-l / 2, -w / 2]].map(p => [x + p[0] * cs - p[1] * sn, z + p[0] * sn + p[1] * cs]);
      if (i % 3) D.line(gp.d, C, 0.06, mul(0.66), Y + 0.001);
    }
    for (let i = 0; i < 80; i++) D.crack(gp.d, q(LOT.x0 + 3, LOT.x1 - 8), q(LOT.z0 + 3, LOT.z1 - 3), R() < 0.6 ? q(-0.3, 0.3) : PI / 2 + q(-0.3, 0.3), q(3, 10), R, mul(0.64), Y + 0.002, inLot);   // zalite razpoke
    for (const z of AISLES) for (const x of [-46, -22, 22, 44]) D.gully(gp, x + q(-1, 1), z + AW / 2 - 0.35, 0, 0.014, 1.2);                                            // požiralniki ob robu voznega pasu
    D.rc(gp.f, 46, LOT.z1 - 0.6, 166, 0.3, 0, 0xaaa69c, 0.014); D.rc(gp.f, 46, LOT.z1 - 0.6, 166, 0.07, 0, 0x3f4348, 0.018);                                           // odvodni kanal pred pločnikom
    for (let x = -36; x < 128; x += 2) D.rc(gp.d, x, LOT.z1 - 0.6, 0.03, 0.3, 0, mul(0.7), 0.021);
    for (const [x0, x1, z0, z1] of [[LOT.x0, LOT.x1, LOT.z0, LOT.z0 + 0.9], [LOT.x0, LOT.x1, LOT.z1 - 0.45, LOT.z1], [LOT.x0, LOT.x0 + 0.9, LOT.z0, LOT.z1], [LOT.x1 - 0.9, LOT.x1, LOT.z0, LOT.z1]])
      D.q(gp.d, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], mul(0.9), Y);                                                                                              // umazan rob ploščadi
    for (const [x, z] of o.lamps || []) { const pts = []; for (let i = 0; i < 10; i++) pts.push([x + Math.cos(i / 10 * 2 * PI) * 0.95, z + Math.sin(i / 10 * 2 * PI) * 0.95]); D.q(gp.d, pts, mul(0.9), Y); D.rc(gp.f, x, z, 0.9, 0.9, 0, 0xb3afa5, 0.012); }   // betonski temelj in umazan kolobar ob svetilki
    D.mesh(c.scene, gp, null); D.lotTris = D.tris;

    /* stena stavbe na jugu: podstavek, stiki plošč, okvirji steklene stene, vhoda, žlebovi, dostavna vrata (vse brez napisov) */
    const { box, solid } = c, RZ = window.Realizem, x0 = -30, x1 = 124, zf = 53;
    RZ.tag(solid, 7, 0, () => box(solid, (x0 + x1) / 2, 0, zf - 0.08, x1 - x0 + 0.1, 0.55, 0.16, 0xa8a49a));
    for (let x = x0 + 7; x < x1 - 1; x += 7) box(solid, x, 4.15, zf - 0.03, 0.07, 4.3, 0.06, 0xbdb9b0);                    // stiki fasadnih plošč
    box(solid, (x0 + x1) / 2, 7.0, zf - 0.03, x1 - x0, 0.06, 0.06, 0xbdb9b0); box(solid, (x0 + x1) / 2, 8.3, zf - 0.06, x1 - x0 + 0.2, 0.22, 0.12, 0xb9bec3);
    for (let x = x0 + 4; x <= x1 - 4; x += 3.65) box(solid, x, 0.6, zf - 0.17, 0.09, 3.4, 0.08, 0xeef1f3);                 // pokončni profili steklene stene
    for (const y of [0.6, 2.3, 3.95]) box(solid, (x0 + x1) / 2, y, zf - 0.17, x1 - x0 - 8, 0.09, 0.08, 0xeef1f3);
    for (const x of [40, 52]) { box(solid, x, 0.03, zf - 0.2, 3.3, 2.9, 0.1, 0xe6e9ec); RZ.tag(solid, 5, 0, () => box(solid, x, 0.12, zf - 0.24, 3.0, 2.6, 0.08, 0x6fa3c4)); box(solid, x, 0.12, zf - 0.27, 0.07, 2.6, 0.06, 0xe6e9ec); box(solid, x, 0.03, zf - 1.3, 3.2, 0.02, 2.0, 0x6b665f); }   // vhoda s predpražnikom
    for (const x of [x0 + 0.5, 12, 80, x1 - 0.5]) { box(solid, x, 0.3, zf - 0.12, 0.13, 8.1, 0.13, 0x8a9096); box(solid, x, 8.3, zf - 0.14, 0.3, 0.2, 0.2, 0x8a9096); }   // žlebovi
    RZ.tag(solid, 8, 0, () => box(solid, 114, 0.03, zf - 0.14, 5.2, 4.0, 0.1, 0xc9ced3)); box(solid, 114, 4.03, zf - 0.16, 5.6, 0.2, 0.14, 0x9aa0a6); for (const s of [-1, 1]) box(solid, 114 + s * 2.7, 0.03, zf - 0.16, 0.2, 4.0, 0.14, 0x9aa0a6);   // dostavna vrata
  };
  window.Drobno = D;
})();
