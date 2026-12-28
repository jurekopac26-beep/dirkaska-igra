/* PREDLOG (garaza-brez-polic.html): pohištvo ob straneh. Vsak kos je ena mreža (barve v ogliščih, luč sobe): en klic risanja. Brez napisov in znamk.
   Kos se gradi v svojih merah: x po dolžini, y navzgor, z od stene proti sobi; `postavi` ga prestavi v sobo. */
(() => {
  'use strict';
  const B = window.BREZPOLIC, T = THREE, M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
  class Kos {
    constructor() { this.p = []; this.n = []; this.c = []; }
    geo(g, barva, m) { const q = g.index ? g.toNonIndexed() : g, c = new T.Color(barva); q.applyMatrix4(m); const P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(c.r, c.g, c.b); } return this; }
    box(x0, y0, z0, x1, y1, z1, b, rz = 0) { return this.geo(new T.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), b, M4((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, rz)); }
    valj(x, y, z, r, h, b, os = 'y', seg = 14, r2 = r, odprt = false) { const g = new T.CylinderGeometry(r2, r, h, seg, 1, odprt); return this.geo(g, b, os === 'x' ? M4(x, y, z, 0, 0, Math.PI / 2) : os === 'z' ? M4(x, y, z, Math.PI / 2) : M4(x, y, z)); }
    krogla(x, y, z, r, b) { return this.geo(new T.SphereGeometry(r, 12, 8), b, M4(x, y, z)); }
    // kolo: guma s posnetima robovoma, platišče s petimi kraki
    kolo(x, y, z, R, w, os, plat = 0xb9c0c8) {
      const guma = 0x1d1f23, r = R * 0.66; this.valj(x, y, z, R, w * 0.72, guma, os, 22); const k = (d, a, b, c, s = 22) => this.valj(os === 'x' ? x + d : x, y, os === 'z' ? z + d : z, a, c, b, os, s);
      for (const s of [-1, 1]) { k(s * w * 0.43, R * 0.93, guma, w * 0.14); k(s * w * 0.501, r, 0x0f1012, w * 0.02); k(s * w * 0.512, r * 0.22, plat, w * 0.03, 10); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, m = new T.Matrix4(), g = new T.BoxGeometry(r * 0.2, r * 0.92, w * 0.03); g.translate(0, r * 0.5, 0); g.applyMatrix4(new T.Matrix4().makeRotationZ(a)); if (os === 'x') g.applyMatrix4(new T.Matrix4().makeRotationY(Math.PI / 2)); this.geo(g, plat, M4(os === 'x' ? x + s * w * 0.515 : x, y, os === 'z' ? z + s * w * 0.515 : z)); } }
      return this;
    }
    mreza() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g; }
  }
  let snov = null; const SNOV = () => snov || (snov = B.n.roomLit(new T.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: 0x2a2a2a }), 'bp-pohistvo'));
  // kos v sobo: m = M4(…)
  const postavi = (kos, m) => { const o = new T.Mesh(kos.mreza().applyMatrix4(m), SNOV()); o.matrixAutoUpdate = false; o.receiveShadow = false; o.name = 'bp'; B.n.scene.add(o); return o; };

  const JEKLO = 0x59636f, TEMNO = 0x353c45, MODRA = 0x2d63b8, RDECA = 0xc23a34, RUMENA = 0xe2ae2f, LES = 0xb88a55, SVETLO = 0xc3cad2;
  // regal s kolesi, zaboji in posodami; L dolžina
  const regal = (L) => {
    const k = new Kos(), D = 0.56, Y = [0.14, 0.92, 1.56, 2.12], n = Math.max(1, Math.round(L / 1.15));
    for (let i = 0; i <= n; i++) { const x = i * L / n; for (const z of [0.02, D - 0.02]) k.box(x - 0.028, 0, z - 0.028, x + 0.028, 2.3, z + 0.028, MODRA); if (i === 0 || i === n) for (const y of [0.5, 1.24, 1.84]) k.box(x - 0.012, y, 0.03, x + 0.012, y + 0.03, D - 0.03, MODRA); }
    for (const y of Y) { k.box(0, y - 0.03, 0.01, L, y, D - 0.01, JEKLO); k.box(0, y - 0.075, D - 0.03, L, y, D + 0.005, 0xd9782c); }
    const R = 0.335; for (let x = 0.2, i = 0; x < L - 0.12; x += 0.29, i++) k.kolo(x, Y[0] + R, D / 2 + 0.02, R, 0.25, 'x', [0xc9d0d8, 0xd2a13a, 0x8f98a3][i % 3]);
    const BAR = [MODRA, RDECA, RUMENA, 0x3d8f5a, 0xd8dde3, MODRA, RUMENA]; for (let x = 0.09, i = 0; x < L - 0.3; x += 0.37, i++) { const b = BAR[i % 7]; k.box(x, Y[1], 0.08, x + 0.31, Y[1] + 0.2 + (i % 3) * 0.05, D - 0.03, b); k.box(x + 0.02, Y[1] + 0.05, D - 0.032, x + 0.29, Y[1] + 0.11, D - 0.022, 0xe8ebef); }
    for (let x = 0.12, i = 0; x < L - 0.16; i++) { if (i % 4 === 3) { k.box(x - 0.04, Y[2], 0.1, x + 0.4, Y[2] + 0.3, D - 0.05, 0xb98d5c); x += 0.5; } else { k.valj(x + 0.06, Y[2] + 0.13, D / 2 + 0.06, 0.095, 0.26, [SVETLO, 0xd9782c, 0x3f7fc4][i % 3]); k.valj(x + 0.06, Y[2] + 0.14, D / 2 + 0.06, 0.097, 0.1, [RDECA, SVETLO, RUMENA][i % 3]); x += 0.23; } }
    for (let x = 0.1, i = 0; x < L - 0.5; x += 0.72, i++) k.box(x, Y[3], 0.06, x + 0.56, Y[3] + [0.3, 0.22, 0.36][i % 3], D - 0.06, [0xb98d5c, 0x37475a, 0xa87c4c][i % 3]);
    return k;
  };
  // orodje na plošči (x, y spodnji levi kot, w, h)
  const plosca = (k, x, y, w, h, z = 0.03) => {
    k.box(x, y, 0, x + w, y + h, z, 0x6a737e); k.box(x, y + h, 0, x + w, y + h + 0.04, z + 0.03, TEMNO); const zz = z + 0.022; let a = x + 0.12, i = 0;
    while (a < x + w - 0.12) { const t = i++ % 6, v = y + h - 0.1, dol = h * (0.42 + 0.07 * (i * 7 % 5)); if (t < 3) { k.box(a - 0.016, v - dol, z, a + 0.016, v, zz, SVETLO); k.valj(a, v, zz - 0.008, 0.042, 0.022, SVETLO, 'z', 6); k.valj(a, v - dol, zz - 0.008, 0.034, 0.022, SVETLO, 'z', 8); a += 0.115; } else if (t === 3) { k.valj(a, v - 0.09, z + 0.03, 0.026, 0.19, RDECA); k.valj(a, v - 0.3, z + 0.03, 0.009, 0.24, SVETLO); a += 0.1; k.valj(a, v - 0.08, z + 0.03, 0.026, 0.17, RUMENA); k.valj(a, v - 0.26, z + 0.03, 0.009, 0.2, SVETLO); a += 0.14; }
      else if (t === 4) { k.box(a - 0.02, v - 0.42, z, a + 0.02, v - 0.04, zz + 0.012, 0xb27a3f); k.box(a - 0.085, v - 0.07, z, a + 0.085, v + 0.0, zz + 0.04, 0x9aa3ad); a += 0.2; } else { k.valj(a + 0.09, v - 0.12, z + 0.02, 0.12, 0.03, 0x2b2f35, 'z', 18); k.valj(a + 0.09, v - 0.12, z + 0.03, 0.075, 0.03, RDECA, 'z', 14); a += 0.33; } }
    return k;
  };
  // dolga omara s predali, pult in plošča z orodjem nad njim
  const orodje = (L) => {
    const k = new Kos(), n = Math.max(1, Math.round(L / 0.95)), w = L / n, D = 0.6; for (let i = 0; i < n; i++) { const x = i * w + 0.012, X = (i + 1) * w - 0.012, b = i % 2 ? 0x2a59a6 : RDECA; k.box(x, 0.08, 0.03, X, 0.88, D - 0.02, b); let y = 0.13; for (const h of [0.21, 0.16, 0.12, 0.1, 0.09]) { k.box(x + 0.025, y, D - 0.02, X - 0.025, y + h - 0.016, D + 0.002, b); k.box(x + 0.09, y + h - 0.05, D + 0.002, X - 0.09, y + h - 0.03, D + 0.022, SVETLO); y += h; } for (const a of [x + 0.08, X - 0.08]) k.valj(a, 0.045, D - 0.1, 0.045, 0.04, 0x1b1d20, 'x', 10); }
    k.box(-0.01, 0.88, 0.02, L + 0.01, 0.935, D + 0.03, LES); k.box(-0.01, 0.89, D + 0.03, L + 0.01, 0.925, D + 0.036, 0x8f6638);
    // na pultu: primež, zaboj z orodjem, posode
    const p = 0.935; k.box(0.18, p, 0.32, 0.34, p + 0.05, 0.56, 0x3f7fc4); k.box(0.2, p + 0.05, 0.3, 0.32, p + 0.17, 0.4, 0x3f7fc4); k.box(0.2, p + 0.05, 0.47, 0.32, p + 0.17, 0.55, 0x3f7fc4); k.valj(0.26, p + 0.09, 0.6, 0.014, 0.16, SVETLO, 'z', 8);
    k.box(L * 0.42, p, 0.2, L * 0.42 + 0.46, p + 0.2, 0.44, RDECA); k.box(L * 0.42 + 0.02, p + 0.2, 0.21, L * 0.42 + 0.44, p + 0.23, 0.43, 0x8e2723); k.box(L * 0.42 + 0.13, p + 0.27, 0.31, L * 0.42 + 0.33, p + 0.29, 0.33, SVETLO); for (const a of [0.13, 0.31]) k.box(L * 0.42 + a, p + 0.22, 0.31, L * 0.42 + a + 0.02, p + 0.28, 0.33, SVETLO);
    [[0.72, 0x3f7fc4], [0.8, RUMENA], [0.87, SVETLO]].forEach(([a, b], i) => k.valj(L * a, p + 0.1 + i * 0.02, 0.24, 0.055, 0.2 + i * 0.04, b, 'y', 12));
    return plosca(k, 0.04, 1.2, L - 0.08, 1.02);
  };
  // delovna miza: pult, noge, spodnja polica, primež, zaboj, deli; ob njej stol in naslonjeno kolo
  const miza = (L) => {
    const k = new Kos(), D = 0.78, h = 0.9; k.box(0, h - 0.06, 0, L, h, D, LES); k.box(0, h - 0.12, 0.03, L, h - 0.06, D - 0.03, TEMNO); for (const x of [0.05, L - 0.12]) for (const z of [0.05, D - 0.12]) k.box(x, 0, z, x + 0.07, h - 0.1, z + 0.07, JEKLO); k.box(0.06, 0.2, 0.06, L - 0.06, 0.235, D - 0.08, JEKLO);
    k.box(0.16, 0.235, 0.14, 0.62, 0.52, D - 0.16, MODRA); k.box(0.72, 0.235, 0.16, 1.1, 0.46, D - 0.18, RUMENA); k.box(1.22, 0.235, 0.12, 1.8, 0.56, D - 0.14, 0xa87c4c);
    k.box(L - 0.72, h - 0.36, 0.06, L - 0.16, h - 0.12, D - 0.04, RDECA); for (const y of [h - 0.35, h - 0.235]) { k.box(L - 0.7, y, D - 0.04, L - 0.18, y + 0.1, D - 0.02, 0xd0463f); k.box(L - 0.56, y + 0.06, D - 0.02, L - 0.32, y + 0.075, D, SVETLO); }
    k.box(0.14, h, 0.46, 0.34, h + 0.06, D + 0.01, 0x3f7fc4); k.box(0.16, h + 0.06, 0.44, 0.32, h + 0.2, 0.55, 0x3f7fc4); k.box(0.16, h + 0.06, 0.64, 0.32, h + 0.2, 0.74, 0x3f7fc4); k.valj(0.24, h + 0.11, D + 0.05, 0.016, 0.2, SVETLO, 'z', 8);
    k.box(L * 0.62, h, 0.12, L * 0.62 + 0.5, h + 0.22, 0.38, RDECA); k.box(L * 0.62 + 0.02, h + 0.22, 0.13, L * 0.62 + 0.48, h + 0.25, 0.37, 0x8e2723); k.box(L * 0.62 + 0.14, h + 0.29, 0.24, L * 0.62 + 0.36, h + 0.31, 0.26, SVETLO); for (const a of [0.14, 0.34]) k.box(L * 0.62 + a, h + 0.24, 0.24, L * 0.62 + a + 0.02, h + 0.3, 0.26, SVETLO);
    k.valj(L * 0.4, h + 0.05, 0.44, 0.17, 0.1, 0xaab2bb, 'y', 20); k.valj(L * 0.4, h + 0.11, 0.44, 0.06, 0.04, 0x5b636c, 'y', 12); k.valj(L * 0.53, h + 0.09, 0.2, 0.05, 0.18, RUMENA); k.valj(L * 0.57, h + 0.11, 0.22, 0.045, 0.22, SVETLO); for (let i = 0; i < 4; i++) k.box(L * 0.5 + i * 0.07, h, 0.56, L * 0.5 + i * 0.07 + 0.024, h + 0.012, 0.72, SVETLO);
    plosca(k, 0.1, 1.28, L - 0.2, 0.86);
    // stol, kolesi
    k.valj(L * 0.48, 0.6, D + 0.48, 0.19, 0.07, 0xc23a34, 'y', 18); k.valj(L * 0.48, 0.32, D + 0.48, 0.025, 0.52, SVETLO, 'y', 8); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, g = new T.BoxGeometry(0.27, 0.03, 0.04); g.translate(0.135, 0, 0); g.applyMatrix4(new T.Matrix4().makeRotationY(a)); k.geo(g, SVETLO, M4(L * 0.48, 0.06, D + 0.48)); }
    k.kolo(L + 0.42, 0.335, 0.2, 0.335, 0.25, 'z'); k.kolo(L + 0.62, 0.335, 0.5, 0.335, 0.25, 'z', 0xd2a13a); return k;
  };

  /* ---------------- svetila: ohišje, svetla ploskev, sij ---------------- */
  let sijT = null; const sijSlika = () => { if (sijT) return sijT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.55)'); r.addColorStop(0.45, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return sijT = new T.CanvasTexture(c); };
  const sij = (x, y, z, w, h, barva, moc) => { const s = new T.Sprite(new T.SpriteMaterial({ map: sijSlika(), color: barva, blending: T.AdditiveBlending, transparent: true, opacity: moc, depthWrite: false })); s.position.set(x, y, z); s.scale.set(w, h, 1); s.name = 'bp-sij'; B.n.scene.add(s); return s; };
  const svetlo = (kos, barva, m) => { const o = new T.Mesh(kos.mreza().applyMatrix4(m), new T.MeshBasicMaterial({ vertexColors: true })); o.material.color.set(barva); o.matrixAutoUpdate = false; o.name = 'bp-luc'; B.n.scene.add(o); return o; };
  // stožec svetlobe pod visečo svetilko
  const stozec = (x, y, z, r, h, barva, moc) => { const g = new T.CylinderGeometry(0.16, r, h, 28, 1, true), o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { b: { value: new T.Color(barva) }, m: { value: moc } }, vertexShader: 'varying float vY; varying float vR; void main(){ vY = uv.y; vec3 n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.0); vR = abs(dot(n, normalize(-q.xyz))); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform vec3 b; uniform float m; varying float vY; varying float vR; void main(){ gl_FragColor = vec4(b, m * vY * vY * smoothstep(0.0, 0.9, vR)); }' })); o.position.set(x, y - h / 2, z); o.name = 'bp-stozec'; B.n.scene.add(o); return o; };
  B.K0S = { Kos, M4, postavi, regal, orodje, miza, sij, svetlo, stozec };
})();
