/* Maketa »Šola vožnje«: prizorišče (veliko parkirišče in 300 m dirkalna steza).
   Samo koncept v slikah: kode igre ne spreminja, uporablja njen motor (Render.init) in njene avte (Render.garageCar).
   Osi: X vzhod, Z jug, Y gor. Smer avta a: naprej = (cos a, sin a) v ravnini (x, z). */
(function () {
  'use strict';
  const V3 = THREE.Vector3, PI = Math.PI;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const rnd = mulberry(20261218), rr = (a, b) => a + (b - a) * rnd(), pick = (A) => A[Math.floor(rnd() * A.length) % A.length];

  /* ---------------- tloris (isti podatki rišejo tudi mini-zemljevid) ---------------- */
  const BAY = 2.6, DEEP = 5, AW = 6.5;                       // parkirno mesto 2,6 × 5 m, vozni pas 6,5 m
  const AISLES = [-33, -16.5, 0, 16.5, 33];                  // vozni pasovi vzhod–zahod (z)
  const SEGS = [[-58, 20], [6, 17]];
  const LOT = { x0: -66, x1: 147, z0: -42, z1: 42 };
  const GATE = { x: 84, z: -43.2, w: 13 };
  const CL = { x: 84, z: 0, d: 19, rI: 5.2, r0: 5.9, r1: 11.0, n: 14 };   // deteljica: štirje okrogli listi okoli križišča
  const TLORIS = { BAY, DEEP, AW, AISLES, SEGS, LOT, CL, GATE };

  /* ---------------- zbiralnik geometrije (ena mreža na material) ---------------- */
  let MUTE = false;   // utišano dodajanje geometrije: predmet v koridorju šole izgine, zaporedje naključnih števil ostane enako
  class Batch {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
    add(geo, m, col) {
      if (MUTE) return;
      const g = geo.index ? (geo._ni || (geo._ni = geo.toNonIndexed())) : geo, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
      const nm = new THREE.Matrix3().getNormalMatrix(m), v = new V3(), c = col instanceof THREE.Color ? col : new THREE.Color(col);
      for (let k = 0; k < pos.count; k++) {
        v.fromBufferAttribute(pos, k).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(nor, k).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
        this.c.push(c.r, c.g, c.b); if (uv) this.u.push(uv.getX(k), uv.getY(k)); else this.u.push(0, 0);
      }
    }
    mesh(mat, cast, recv) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      const me = new THREE.Mesh(g, mat); me.castShadow = !!cast; me.receiveShadow = recv !== false; me.frustumCulled = false; return me;
    }
  }
  const G = {
    box: new THREE.BoxGeometry(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), ico: new THREE.IcosahedronGeometry(1, 1), ico0: new THREE.IcosahedronGeometry(1, 0),
    cyl: {}, cylG(seg, k) { const id = seg + '_' + k; return this.cyl[id] || (this.cyl[id] = new THREE.CylinderGeometry(k, 1, 1, seg)); }
  };
  { // listje: rahlo razgiban ikozaeder
    const p = G.ico.attributes.position, r2 = mulberry(7); const seen = {};
    for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(','); const s = seen[k] || (seen[k] = 0.84 + 0.3 * r2()); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); }
    G.ico.computeVertexNormals();
    if (window.Realizem) window.Realizem.leafIco(G.ico);   // gladko senčenje in oznaka listja za senčilnik
  }
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  function mat(x, y, z, sx, sy, sz, ry, rx, rz) { E.set(rx || 0, ry || 0, rz || 0, 'YXZ'); Q.setFromEuler(E); return M4.compose(new V3(x, y, z), Q, new V3(sx, sy, sz)).clone(); }
  const box = (b, x, y, z, sx, sy, sz, col, ry) => b.add(G.box, mat(x, y + sy / 2, z, sx, sy, sz, ry), col);          // y = spodnji rob
  const cyl = (b, x, y, z, r, h, col, seg, k) => b.add(G.cylG(seg || 10, k == null ? 1 : k), mat(x, y + h / 2, z, r, h, r), col);
  const blob = (b, x, y, z, rx, ry, rz, col, rot) => b.add(G.ico, mat(x, y, z, rx, ry, rz, rot || 0), col);
  const rect = (b, x, z, w, d, col, ry, y) => b.add(G.plane, mat(x, y == null ? 0.02 : y, z, w, 1, d, ry || 0), col);   // ploskev na tleh
  const tint = (hex, k) => { const c = new THREE.Color(hex); const h = {}; c.getHSL(h); c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l * k))); return c; };

  /* ---------------- teksture (lastne, brez besedil znamk) ---------------- */
  function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
  function texStraw() {
    return canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#d9b24c'; x.fillRect(0, 0, w, h); const r = mulberry(11);
      for (let i = 0; i < 2600; i++) { const px = r() * w, py = r() * h, l = 8 + r() * 26, a = (r() - 0.5) * 0.5; x.strokeStyle = ['#f1d478', '#c79a35', '#e7c35c', '#b58a2c', '#f6e09a'][i % 5]; x.globalAlpha = 0.55; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
      x.globalAlpha = 0.75; x.fillStyle = '#7a5a22'; x.fillRect(0, 70, w, 5); x.fillRect(0, 182, w, 5); x.globalAlpha = 1;
      x.strokeStyle = 'rgba(90,60,10,.55)'; x.lineWidth = 6; x.strokeRect(0, 0, w, h);
    });
  }
  function texFence() { return canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(214,220,226,.95)'; x.lineWidth = 3; for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } }, true); }
  function texChecker() { return canvasTex(64, 64, (x) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#f4f4f0' : '#26282c'; x.fillRect(i * 16, j * 16, 16, 16); } }, true); }
  function texNumbers() {   // atlas številk mest: 16 × 16 polj
    return canvasTex(2048, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 44px ApexMenu, Roboto, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let k = 0; k < 256; k++) x.fillText(String(k + 1), (k % 16 + 0.5) * 128, (Math.floor(k / 16) + 0.5) * 64 + 3); });
  }
  function texSign(kind, arg) {
    return canvasTex(256, 256, (x, w, h) => {
      const rr2 = (c, r) => { x.fillStyle = c; x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.fill(); };
      const txt = (t, c, s, dy) => { x.fillStyle = c; x.font = '900 ' + s + 'px ApexMenu, Roboto, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h / 2 + (dy || 8)); };
      const arrow = (ang) => { x.save(); x.translate(w / 2, h / 2); x.rotate(ang); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -88); x.lineTo(72, -8); x.lineTo(28, -8); x.lineTo(28, 88); x.lineTo(-28, 88); x.lineTo(-28, -8); x.lineTo(-72, -8); x.closePath(); x.fill(); x.restore(); };
      if (kind === 'P') { rr2('#1f6fd6', 34); x.lineWidth = 10; x.strokeStyle = '#fff'; x.strokeRect(14, 14, w - 28, h - 28); txt('P', '#fff', 190); }
      else if (kind === 'arrow') { rr2('#1f6fd6', 34); x.lineWidth = 10; x.strokeStyle = '#fff'; x.strokeRect(14, 14, w - 28, h - 28); arrow(arg); }
      else if (kind === 'limit') { x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#e02b2b'; x.lineWidth = 30; x.beginPath(); x.arc(128, 128, 106, 0, 7); x.stroke(); txt(arg, '#20242a', 120); }
      else if (kind === 'zebra') { rr2('#1f6fd6', 34); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(128, 30); x.lineTo(232, 222); x.lineTo(24, 222); x.closePath(); x.fill(); x.fillStyle = '#20242a'; x.beginPath(); x.arc(128, 98, 13, 0, 7); x.fill(); x.lineWidth = 13; x.lineCap = 'round'; x.strokeStyle = '#20242a'; x.beginPath(); x.moveTo(128, 116); x.lineTo(124, 160); x.lineTo(104, 200); x.moveTo(124, 160); x.lineTo(150, 198); x.moveTo(126, 128); x.lineTo(100, 150); x.moveTo(126, 128); x.lineTo(152, 146); x.stroke(); }
      else if (kind === 'sector') { rr2(arg[1], 40); x.lineWidth = 12; x.strokeStyle = '#fff'; x.strokeRect(16, 16, w - 32, h - 32); txt(arg[0], '#fff', 170); }
      else if (kind === 'dist') { rr2('#f4f4f0', 24); x.lineWidth = 12; x.strokeStyle = '#e02b2b'; x.strokeRect(10, 10, w - 20, h - 20); txt(arg, '#20242a', 110); }
      else if (kind === 'plug') { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(150, 22); x.lineTo(72, 140); x.lineTo(122, 140); x.lineTo(100, 234); x.lineTo(186, 108); x.lineTo(134, 108); x.closePath(); x.fill(); }
      else if (kind === 'chair') { x.clearRect(0, 0, w, h); x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 18; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.arc(118, 46, 18, 0, 7); x.fill(); x.beginPath(); x.moveTo(118, 78); x.lineTo(122, 142); x.lineTo(176, 142); x.lineTo(200, 206); x.moveTo(122, 106); x.lineTo(168, 106); x.stroke(); x.beginPath(); x.arc(112, 168, 56, 0.2, 5.0); x.stroke(); }
    });
  }
  function texGlow() { return canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }); }
  function texBadge(n, col) {   // lebdeča oznaka s številko lokacije
    return canvasTex(256, 256, (x) => {
      x.clearRect(0, 0, 256, 256); x.save(); x.translate(128, 128); x.rotate(PI / 4); x.fillStyle = '#0f2e34'; x.strokeStyle = col; x.lineWidth = 16; const s = 76, r = 22;
      x.beginPath(); x.moveTo(-s + r, -s); x.arcTo(s, -s, s, s, r); x.arcTo(s, s, -s, s, r); x.arcTo(-s, s, -s, -s, r); x.arcTo(-s, -s, s, -s, r); x.closePath(); x.fill(); x.stroke(); x.restore();
      x.fillStyle = '#fff'; x.font = '900 120px ApexMenu, Roboto, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 128, 136);
    });
  }

  /* ---------------- gradnja ---------------- */
  function texWear() {   // R: veliki madeži obrabe, G: drobno zrno
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = mulberry(99), id = x.createImageData(256, 256), d = id.data, B = [];
    for (let i = 0; i < 52; i++) B.push([r() * 256, r() * 256, 12 + r() * 44, 0.35 + r() * 0.65]);
    for (let py = 0; py < 256; py++) for (let px = 0; px < 256; px++) { let v = 0; for (const b of B) { let dx = Math.abs(px - b[0]), dy = Math.abs(py - b[1]); dx = Math.min(dx, 256 - dx); dy = Math.min(dy, 256 - dy); const q = (dx * dx + dy * dy) / (b[2] * b[2]); if (q < 1) v += b[3] * (1 - q) * (1 - q); } const k = (py * 256 + px) * 4; d[k] = Math.min(255, v * 190); d[k + 1] = r() * 255; d[k + 2] = 0; d[k + 3] = 255; }
    x.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  let WEAR = null;
  function wear(m, k, lo, hi) {   // stara, mestoma zbrisana talna barva (po svetovnih koordinatah)
    WEAR = WEAR || texWear(); m.transparent = true; m.depthWrite = false;
    m.onBeforeCompile = (sh) => { sh.uniforms.wearMap = { value: WEAR };
      sh.vertexShader = 'varying vec2 vWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = 'uniform sampler2D wearMap; varying vec2 vWp;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float wr = 0.55 * texture2D(wearMap, vWp / 23.0).r + 0.6 * texture2D(wearMap, vWp / 6.1 + 0.37).r + 0.3 * (texture2D(wearMap, vWp / 12.0).g - 0.5);\n diffuseColor.a *= 1.0 - ' + k.toFixed(2) + ' * smoothstep(' + lo.toFixed(2) + ', ' + hi.toFixed(2) + ', wr);\n diffuseColor.rgb *= 0.84 + 0.16 * (1.0 - clamp(wr, 0.0, 1.0));'); };
    return m;
  }
  function build(renderer) {
    const RZ = window.Realizem, RC = { mat, tint, blob };
    const scene = new THREE.Scene(); const LK = RZ.look; scene.background = new THREE.Color(LK.bg); scene.fog = new THREE.Fog(LK.fog[0], LK.fog[1], LK.fog[2]);   // rahla meglica že blizu (kamera vidi le do ~100 m)
    const T = Tex.all(renderer.capabilities.getMaxAnisotropy());
    const solid = new Batch(), paint = new Batch(), fill = new Batch(), straw = new Batch(), glass = new Batch(), skid = new Batch(), nums = new Batch();
    const signs = [];   // [tekstura, x, y, z, smer, velikost]
    const bays = [];    // prosta/zasedena mesta za parkirane avte
    const noPark = [];  // območja brez parkiranih avtov (pot igralca je že v voznih pasovih)
    const COL = { line: 0xf2f2ec, yellow: 0xf2c230, kerb: 0xbdb9ae, soil: 0x5d8f3c, trunk: 0x7a5a3c, pole: 0xa9afb6, steel: 0xcfd4d8, concrete: 0xc9c6bd, orange: 0xf36a1c, red: 0xd9342b, white: 0xf5f5f0 };
    const GREENS = [0x4f9a3a, 0x5fae42, 0x3f8a36, 0x74b84a, 0x4a9f55, 0x86bf4e];
    const TX = { straw: texStraw(), fence: texFence(), checker: texChecker(), nums: texNumbers(), glow: texGlow() };

    /* --- tla --- */
    function ground(x0, x1, z0, z1, map, col, y, rep) {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2), t = map.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / rep, (z1 - z0) / rep); t.anisotropy = 8;
      const m = new THREE.Mesh(g, RZ.surf(new THREE.MeshLambertMaterial({ map: t, color: col }), map === T.grass ? 'grass' : map === T.asphalt ? 'asphalt' : 'paving')); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m;
    }
    ground(-700, 900, -500, 500, T.grass, 0xffc8f0, -0.06, 14);
    ground(LOT.x0, LOT.x1, LOT.z0, LOT.z1, T.asphalt, 0xb4b8be, 0, 9);
    ground(-40, 132, 42, 52, T.paving, 0xe6e0d4, 0.03, 5);                                       // pločnik pred stavbo

    /* --- otoki, drevje, luči, stebrički, stožci --- */
    function tree(x, z, s, y0) {
      s = s || 1; y0 = y0 || 0; const g = pick(GREENS);
      const n = 3 + Math.floor(rnd() * 2), B = [];   // enako zaporedje naključnih števil kot prej; obliko določi vrsta (realizem.js)
      for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = i ? rr(0.5, 1.3) * s : 0, r = rr(1.5, 2.2) * s * (i ? 0.85 : 1), yy = rr(3.0, 4.3) * s, k = rr(0.9, 1.18), rot = rnd() * 6; B.push([x + Math.cos(a) * d, y0 + yy, z + Math.sin(a) * d, r, k, rot]); }
      RZ.tree(RC, solid, x, y0, z, s, g, B, false);
    }
    function shrub(x, z, s, y0, col) { const g = col || pick(GREENS); const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) { const r = rr(0.45, 0.8) * (s || 1); blob(solid, x + rr(-0.5, 0.5), (y0 || 0) + r * 0.55, z + rr(-0.5, 0.5), r, r * 0.75, r, tint(g, rr(0.85, 1.15)), rnd() * 6); } }
    function flowers(x, z, y0) { const c = pick([0xff6fa8, 0xffd23f, 0xff8a3c, 0xf2f2f2, 0xc66bff]); for (let i = 0; i < 5; i++) blob(solid, x + rr(-0.7, 0.7), (y0 || 0) + 0.22, z + rr(-0.7, 0.7), 0.24, 0.16, 0.24, c, rnd() * 6); }
    // prosti pas ob poti šole: predmet, ki bi segal vanj (Steza.CLR od sredine poti), se ne postavi
    const ST = window.Steza, dropped = [];
    const guard = (name, pts, fn) => { if (pts.every(q => ST.gap(q[0], q[1]) >= ST.CLR + (q[2] || 0))) return fn(); const was = MUTE, n = signs.length; MUTE = true; try { fn(); } finally { MUTE = was; signs.length = n; } dropped.push(name + ' ' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1)); };
    const rectPts = (x0, x1, z0, z1) => { const o = [], nx = Math.max(1, Math.ceil((x1 - x0) / 1)), nz = Math.max(1, Math.ceil((z1 - z0) / 1)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) o.push([x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz]); return o; };
    function lamp(x, z, ry, y0, two) { guard('svetilka', [[x, z, 0.5]], () => lamp0(x, z, ry, y0, two)); }
    const lampPos = [];
    function lamp0(x, z, ry, y0, two) {
      if (!MUTE && !y0) lampPos.push([x, z]);
      y0 = y0 || 0; cyl(solid, x, y0, z, 0.24, 0.6, COL.concrete, 8); cyl(solid, x, y0 + 0.6, z, 0.085, 8.2, COL.pole, 8, 0.7); cyl(solid, x, y0, z, 0.38, 0.07, 0x9aa0a6, 8); box(solid, x + 0.1, y0 + 0.95, z, 0.03, 0.42, 0.13, 0x8a9096); cyl(solid, x, y0 + 0.6, z, 0.125, 0.1, 0x8a9096, 8); cyl(solid, x, y0 + 8.72, z, 0.1, 0.24, COL.pole, 8);
      const c = Math.cos(ry || 0), s = Math.sin(ry || 0);
      for (const k of two === false ? [1] : [-1, 1]) { box(solid, x + c * k * 0.9, y0 + 8.7, z - s * k * 0.9, 1.8, 0.09, 0.09, COL.pole, ry); box(solid, x + c * k * 1.75, y0 + 8.62, z - s * k * 1.75, 0.95, 0.14, 0.42, 0xeef2f4, ry); box(solid, x + c * k * 1.78, y0 + 8.585, z - s * k * 1.78, 0.78, 0.04, 0.3, 0xfff3b8, ry); box(solid, x + c * k * 1.2, y0 + 8.62, z - s * k * 1.2, 0.2, 0.12, 0.2, 0xb9c0c6, ry); }
    }
    function bollard(x, z, col) { const c = col || COL.yellow; cyl(solid, x, 0, z, 0.19, 0.04, 0x8a9096, 10); cyl(solid, x, 0.04, z, 0.1, 0.84, c, 10); cyl(solid, x, 0.46, z, 0.105, 0.1, 0xf5f5f0, 10); cyl(solid, x, 0.68, z, 0.105, 0.1, 0xf5f5f0, 10); cyl(solid, x, 0.88, z, 0.1, 0.06, tint(c, 0.8), 10, 0.5); }
    function cone(x, z, s) { s = s || 1; box(solid, x, 0, z, 0.5 * s, 0.05 * s, 0.5 * s, COL.orange, rnd()); cyl(solid, x, 0.05 * s, z, 0.19 * s, 0.3 * s, COL.orange, 10, 0.68); cyl(solid, x, 0.35 * s, z, 0.13 * s, 0.2 * s, COL.white, 10, 0.62); cyl(solid, x, 0.55 * s, z, 0.08 * s, 0.23 * s, COL.orange, 10, 0.35); cyl(solid, x, 0.17 * s, z, 0.166 * s, 0.07 * s, COL.white, 10, 0.9); }
    function island(x0, x1, z0, z1, plant) { guard('otok', rectPts(x0, x1, z0, z1), () => island0(x0, x1, z0, z1, plant)); }
    function island0(x0, x1, z0, z1, plant) {   // dvignjen otok z robnikom, zaobljen na krajših stranicah
      const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongZ = d >= w, r = (alongZ ? w : d) / 2;
      if (alongZ) { box(solid, cx, 0, cz, w, 0.16, d - 2 * r, COL.kerb); box(solid, cx, 0, cz, w - 0.36, 0.19, d - 2 * r, COL.soil); for (const e of [z0 + r, z1 - r]) { cyl(solid, cx, 0, e, r, 0.16, COL.kerb, 18); cyl(solid, cx, 0, e, r - 0.18, 0.19, COL.soil, 18); } }
      else { box(solid, cx, 0, cz, w - 2 * r, 0.16, d, COL.kerb); box(solid, cx, 0, cz, w - 2 * r, 0.19, d - 0.36, COL.soil); for (const e of [x0 + r, x1 - r]) { cyl(solid, e, 0, cz, r, 0.16, COL.kerb, 18); cyl(solid, e, 0, cz, r - 0.18, 0.19, COL.soil, 18); } }
      if (plant === false) return;
      const L = Math.max(w, d), n = Math.max(1, Math.round(L / 3.2));
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5, px = alongZ ? cx : cx + t * (L - 1.6), pz = alongZ ? cz + t * (L - 1.6) : cz; const k = (i + (plant || 0)) % 3; if (k === 0 && L > 5) tree(px, pz, rr(0.8, 1.05), 0.19); else if (k === 1) shrub(px, pz, 1, 0.19); else { shrub(px, pz, 0.8, 0.19); flowers(px, pz, 0.19); } }
    }
    function sign(tex, x, z, dir, h, size) { if (ST.gap(x, z) < ST.CLR + size / 2) { dropped.push('znak ' + x + ',' + z); return; } cyl(solid, x, 0, z, 0.045, h + size / 2, COL.pole, 6); signs.push([tex, x, h, z, dir, size]); }
    function bumps(x, z, len, alongX) { const n = Math.round(len / 0.5); for (let i = 0; i < n; i++) { const t = -len / 2 + (i + 0.5) * 0.5, c = i % 2 ? 0xf2c230 : 0x3c4046; if (alongX) box(solid, x + t, 0, z, 0.5, 0.07, 0.42, c); else box(solid, x, 0, z + t, 0.42, 0.07, 0.5, c); } }
    function zebra(x, z, len, wid, alongX) { const n = Math.floor(len / 1.0); for (let i = 0; i < n; i++) { const t = -len / 2 + (i + 0.5) * (len / n); if (alongX) rect(paint, x + t, z, 0.5, wid, COL.line); else rect(paint, x, z + t, wid, 0.5, COL.line); } }
    function arrowPaint(x, z, dir, kind, col, y) {   // puščica na tleh: 'S' naravnost, 'L' levo, 'R' desno
      const s = new THREE.Shape();
      if (kind === 'S') { s.moveTo(-0.12, -1.6); s.lineTo(0.12, -1.6); s.lineTo(0.12, 0.5); s.lineTo(0.45, 0.5); s.lineTo(0, 1.6); s.lineTo(-0.45, 0.5); s.lineTo(-0.12, 0.5); }
      else { const k = kind === 'L' ? 1 : -1; s.moveTo(-0.12 * k, -1.6); s.lineTo(0.12 * k, -1.6); s.lineTo(0.12 * k, 0.75); s.lineTo(-0.55 * k, 0.75); s.lineTo(-0.55 * k, 1.05); s.lineTo(-1.5 * k, 0.6); s.lineTo(-0.55 * k, 0.15); s.lineTo(-0.55 * k, 0.5); s.lineTo(-0.12 * k, 0.5); }
      const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); g.rotateY(-PI / 2);   // oblika kaže po +X
      paint.add(g, mat(x, y || 0.02, z, 1.25, 1, 1.25, -dir), col || COL.line);
    }

    /* --- vrste parkirnih mest --- */
    let bayNo = 0;
    const WALK = { seg: 1, i: 7 }, EV = { seg: 1, row: -1, i0: 0, n: 6 }, TROL = [[0, 1, 9], [1, 1, 11], [0, -3, 5]];   // pešpot, polnilna mesta, nadstrešnice za vozičke [vrsta, stran, mesto]
    function bayRow(si, zLine, zHead, side, special) {   // zLine: rob ob voznem pasu, zHead: zadnji rob mesta
      const [x0, n] = SEGS[si]; const zc = (zLine + zHead) / 2, out = zLine > zHead ? 1 : -1;   // out: smer proti voznemu pasu
      for (let i = 0; i <= n; i++) rect(paint, x0 + i * BAY, zc, 0.12, DEEP, COL.line);
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * BAY; bayNo++;
        if (si === WALK.seg && i === WALK.i) { rect(fill, x, zc, BAY - 0.12, DEEP, 0x4f9fd8, 0, 0.012); for (let k = 0; k < 6; k++) rect(paint, x, zLine - out * (0.5 + k * 0.8), BAY - 0.7, 0.3, COL.line); continue; }
        const sp = special && special(i);
        if (sp === 'trolley') continue;
        if (sp === 'ev') { rect(fill, x, zc, BAY - 0.12, DEEP, 0x35b56f, 0, 0.012); signs.push(['plug', x, 0.03, zc + out * 0.9, 0, 1.3, true]); }
        if (sp === 'chair') { rect(fill, x, zc, BAY - 0.12, DEEP, 0x2f7fd8, 0, 0.012); signs.push(['chair', x, 0.03, zc + out * 0.5, out > 0 ? PI : 0, 1.6, true]); }
        // številka mesta ob voznem pasu, obrnjena proti vozniku v pasu
        const k = (bayNo - 1) % 256, u0 = (k % 16) / 16, v0 = 1 - (Math.floor(k / 16) + 1) / 16, g = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), uv = g.attributes.uv;
        for (let q = 0; q < 4; q++) uv.setXY(q, u0 + uv.getX(q) / 16, v0 + uv.getY(q) / 16);
        nums.add(g, mat(x, 0.022, zLine - out * 0.55, 1.5, 1, 0.75, out > 0 ? 0 : PI), 0xffffff);
        bays.push({ x, z: zc, a: out > 0 ? PI / 2 : -PI / 2, kind: sp || '', len: DEEP });
      }
      rect(paint, x0 + n * BAY / 2, zHead, n * BAY + 0.12, 0.12, COL.line);
    }
    for (let ai = 0; ai < AISLES.length; ai++) {
      const za = AISLES[ai];
      for (let si = 0; si < SEGS.length; si++) {
        const [x0, n] = SEGS[si], x1 = x0 + n * BAY;
        for (const side of [-1, 1]) {
          const zL = za + side * AW / 2, zH = zL + side * DEEP, rowId = ai * 2 + (side > 0 ? 1 : 0);
          bayRow(si, zL, zH, side, (i) => {
            if (ai === 2 && side === EV.row && si === EV.seg && i >= EV.i0 && i < EV.i0 + EV.n) return 'ev';
            if (ai === 4 && side === 1 && si === 1 && i >= 9 && i < 13) return 'chair';
            for (const t of TROL) if (t[0] === si && ((t[1] === 1 && ai === 2 && side === 1) || (t[1] === -3 && ai === 1 && side === -1)) && (i === t[2] || i === t[2] + 1)) return 'trolley';
            return '';
          });
        }
        // otoki na koncih dvojnih vrst (med sosednjima voznima pasovoma) in ob zunanjih vrstah
        if (ai < AISLES.length - 1) { const z0 = za + AW / 2, z1 = AISLES[ai + 1] - AW / 2; island(x0 - 2, x0, z0 + 0.1, z1 - 0.1, ai + si); island(x1, x1 + 2, z0 + 0.1, z1 - 0.1, ai + si + 1); lamp(x0 + n * BAY * 0.33, (z0 + z1) / 2, PI / 2); lamp(x0 + n * BAY * 0.72, (z0 + z1) / 2, PI / 2); }
      }
    }
    for (const si of [0, 1]) { const [x0, n] = SEGS[si], x1 = x0 + n * BAY; for (const s of [-1, 1]) { const zo = s * (33 + AW / 2); island(x0 - 2, x0, Math.min(zo, zo + s * DEEP) + 0.1, Math.max(zo, zo + s * DEEP) - 0.1, si); island(x1, x1 + 2, Math.min(zo, zo + s * DEEP) + 0.1, Math.max(zo, zo + s * DEEP) - 0.1, si + 1); } }
    // pešpot: prehodi čez vozne pasove pri mestu WALK
    { const x = SEGS[WALK.seg][0] + (WALK.i + 0.5) * BAY; for (const za of AISLES) zebra(x, za, AW - 0.6, BAY, false); for (const za of [-33, 0, 33]) { sign('zebra', x - 1.8, za - AW / 2 - 0.4, PI, 2.2, 0.8); sign('zebra', x + 1.8, za + AW / 2 + 0.4, 0, 2.2, 0.8); } }

    /* --- prečni vozni pas pri x = 0, robne ceste, puščice, ležeči policaji --- */
    for (let z = -40; z < 40; z += 3) rect(paint, 0, z + 0.75, 0.12, 1.5, COL.line);   // sredinska črta prečnega pasu
    for (let z = -40; z < 40; z += 3) rect(paint, -63, z + 0.75, 0.12, 1.5, COL.line);
    for (const [x, za] of [[-40, -33], [36, -16.5], [-22, 16.5], [30, 33], [-44, 0], [40, 0]]) bumps(x, za, AW, false);
    for (const za of AISLES) { rect(paint, -4.4, za, 0.4, AW, COL.line); rect(paint, 4.4, za, 0.4, AW, COL.line); }   // zaustavne črte
    sign(['limit', '10'], -5, -3.9, PI, 2.3, 0.85); sign('P', -61, -4.2, PI, 2.6, 1.0); sign(['arrow', 0], -5, 3.9, PI, 2.3, 0.85);

    /* --- deteljica: križišče s štirimi okroglimi listi --- */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const cx = CL.x + sx * CL.d, cz = CL.z + sz * CL.d;
      cyl(solid, cx, 0, cz, CL.rI, 0.16, COL.kerb, 28); cyl(solid, cx, 0, cz, CL.rI - 0.2, 0.2, COL.soil, 28);
      tree(cx, cz, 1.25, 0.2); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + 0.3; (k % 2 ? shrub : flowers)(cx + Math.cos(a) * 3.4, cz + Math.sin(a) * 3.4, 0.9, 0.2); if (k % 2 === 0) shrub(cx + Math.cos(a) * 3.4, cz + Math.sin(a) * 3.4, 0.7, 0.2); }
      lamp(cx + sx * 1.6, cz + sz * 1.6, PI / 4 * (sx * sz > 0 ? 1 : -1), 0.2);
      const ring = new THREE.RingGeometry(CL.r1 - 0.06, CL.r1 + 0.06, 64).rotateX(-PI / 2); paint.add(ring, mat(cx, 0.02, cz, 1, 1, 1), COL.line);
      for (let k = 0; k < CL.n; k++) {
        const a0 = k / CL.n * 6.283, a1 = (k + 0.5) / CL.n * 6.283, rm = (CL.r0 + CL.r1) / 2;
        rect(paint, cx + Math.cos(a0) * rm, cz + Math.sin(a0) * rm, CL.r1 - CL.r0, 0.12, COL.line, -a0);
        bayNo++; const kk = (bayNo - 1) % 256, u0 = (kk % 16) / 16, v0 = 1 - (Math.floor(kk / 16) + 1) / 16, g = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), uv = g.attributes.uv; for (let q = 0; q < 4; q++) uv.setXY(q, u0 + uv.getX(q) / 16, v0 + uv.getY(q) / 16);
        nums.add(g, mat(cx + Math.cos(a1) * (CL.r1 - 0.6), 0.022, cz + Math.sin(a1) * (CL.r1 - 0.6), 1.5, 1, 0.75, -a1 + PI / 2), 0xffffff);
        bays.push({ x: cx + Math.cos(a1) * (rm + 0.25), z: cz + Math.sin(a1) * (rm + 0.25), a: a1 + PI, kind: 'leaf', len: CL.r1 - CL.r0 });
      }
      for (let k = 0; k < 3; k++) { const a = (k + 0.25) / 3 * 6.283; bollard(cx + Math.cos(a) * (CL.rI + 0.35), cz + Math.sin(a) * (CL.rI + 0.35), 0xe4e7ea); }   // samo trije svetli količki (prej deset, pol rumenih)
    }
    { // sredina križišča: krožna oznaka in usmerjevalne črte
      const r1 = new THREE.RingGeometry(1.5, 1.75, 40).rotateX(-PI / 2); paint.add(r1, mat(CL.x, 0.02, CL.z, 1, 1, 1), COL.line);
      for (let k = 0; k < 4; k++) { const a = k * PI / 2; const dx = Math.cos(a), dz = Math.sin(a); rect(paint, CL.x + dx * 6.5, CL.z + dz * 6.5, 0.4, AW, COL.line, -a); for (let q = 0; q < 5; q++) rect(paint, CL.x + dx * (9 + q * 3), CL.z + dz * (9 + q * 3), 1.5, 0.12, COL.line, -a); }
      sign(['sector', ['A', '#e2552b']], 60, -4.4, PI, 3.2, 1.2); sign(['sector', ['B', '#2b9ae2']], 112, -4.5, 0, 3.2, 1.2); sign(['sector', ['C', '#39b54a']], 79.5, 31, -PI / 2, 3.2, 1.2); sign(['sector', ['D', '#c84fd8']], 77.4, -26.5, PI / 2, 3.2, 1.2);
    }

    /* --- polnilnice --- */
    { const [x0] = SEGS[EV.seg]; for (let i = 0; i < EV.n; i += 2) { const x = x0 + (EV.i0 + i + 1) * BAY, z = -AW / 2 - DEEP + 0.25; box(solid, x, 0, z, 0.7, 0.12, 0.5, COL.concrete); box(solid, x, 0.12, z, 0.42, 1.45, 0.3, 0xf2f4f6); box(solid, x, 1.57, z, 0.46, 0.12, 0.34, 0x25c9a0); box(solid, x, 0.95, z + 0.16, 0.26, 0.34, 0.03, 0x2b3a44); box(solid, x - 0.27, 0.7, z + 0.05, 0.1, 0.5, 0.14, 0x3a4650); box(solid, x + 0.27, 0.7, z + 0.05, 0.1, 0.5, 0.14, 0x3a4650); box(solid, x, 1.24, z + 0.16, 0.2, 0.1, 0.03, 0x7fe3ff); cyl(solid, x - 0.34, 0.12, z + 0.2, 0.025, 0.72, 0x2b3a44, 6); cyl(solid, x + 0.34, 0.12, z + 0.2, 0.025, 0.72, 0x2b3a44, 6); box(solid, x, 1.69, z, 0.62, 0.03, 0.52, 0xe8ecef); rect(fill, x - BAY / 2, z + 0.4 + DEEP / 2, BAY - 0.3, DEEP - 0.6, 0x6fd8a8); rect(fill, x + BAY / 2, z + 0.4 + DEEP / 2, BAY - 0.3, DEEP - 0.6, 0x6fd8a8); } sign(['arrow', -PI / 2], x0 - 1, -AW / 2 - 0.6, PI, 2.3, 0.8); }

    /* --- nadstrešnice z nakupovalnimi vozički, prosti vozički --- */
    function trolley(x, z, a, col) { const c = Math.cos(a), s = Math.sin(a); box(solid, x, 0.42, z, 0.86, 0.5, 0.52, COL.steel, -a); box(solid, x, 0.36, z, 0.8, 0.06, 0.46, 0x9aa1a8, -a); box(solid, x - c * 0.5, 0.98, z - s * 0.5, 0.07, 0.07, 0.56, col, -a); box(solid, x, 0.1, z, 0.9, 0.06, 0.4, 0x8a9198, -a); for (const [dx, dz] of [[-0.36, -0.2], [-0.36, 0.2], [0.36, -0.17], [0.36, 0.17]]) box(solid, x + c * dx - s * dz, 0, z + s * dx + c * dz, 0.11, 0.11, 0.04, 0x4a5058, -a); box(solid, x - c * 0.42, 0.9, z - s * 0.42, 0.04, 0.12, 0.5, COL.steel, -a); box(solid, x - c * 0.3, 0.62, z - s * 0.3, 0.03, 0.3, 0.44, tint(col, 1.1), -a); box(solid, x + c * 0.43, 0.5, z + s * 0.43, 0.03, 0.4, 0.44, 0xdfe3e6, -a); }
    const TCOL = [0xe23b3b, 0x2f8fe2, 0x35b56f, 0xf2a01e];
    function shelter(x, zc, out) {   // x: sredina dveh mest
      const w = 2 * BAY - 0.5, d = DEEP - 0.6; for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(solid, x + sx * w / 2, 0, zc + sz * d / 2, 0.06, 2.35, COL.pole, 6);
      box(glass, x, 2.35, zc, w + 0.5, 0.07, d + 0.5, 0x9fd4ee); box(solid, x, 2.3, zc - d / 2, w + 0.5, 0.1, 0.1, COL.pole); box(solid, x, 2.3, zc + d / 2, w + 0.5, 0.1, 0.1, COL.pole);
      box(solid, x - w / 2, 0.5, zc, 0.06, 0.06, d, COL.pole); box(solid, x + w / 2, 0.5, zc, 0.06, 0.06, d, COL.pole); box(solid, x, 0.5, zc, 0.06, 0.06, d, COL.pole);
      const col = pick(TCOL); for (const sx of [-0.5, 0.5]) { const n = sx < 0 ? 9 : 6; for (let k = 0; k < n; k++) trolley(x + sx * w / 2, zc - out * (d / 2 - 0.6 - k * 0.32), out > 0 ? -PI / 2 : PI / 2, col); }
      signs.push([['sector', ['', '#f2a01e']], x, 2.6, zc + out * (d / 2 + 0.3), out > 0 ? -PI / 2 : PI / 2, 0.01]);
    }
    for (const t of TROL) { const [x0] = SEGS[t[0]], x = x0 + (t[2] + 1) * BAY; if (t[1] === 1) shelter(x, AW / 2 + DEEP / 2, -1); else shelter(x, -16.5 - AW / 2 - DEEP / 2, 1); }
    for (const [x, z, a] of [[-33.5, 3.9, 0.4], [21.2, -3.6, 2.2], [-12.2, -12.9, 0.2], [101.8, -7.4, 0.9], [10.5, 23.4, 0.3], [-49, -20.6, 2.9], [59.8, -36.8, 1.2], [80, 38.6, 0.5], [-20, 40.3, 2.0]]) { const c = pick(TCOL); guard('voziček', [[x, z, 0.7]], () => trolley(x, z, a, c)); }

    /* --- zabojniki --- */
    function bin(x, z, a, col) { box(solid, x, 0.12, z, 1.25, 1.0, 0.95, col, a); box(solid, x, 1.12, z, 1.32, 0.12, 1.02, tint(col, 0.8), a); }
    function corral(x, z, alongX) { const cols = [0x35a85a, 0xf2c230, 0x2f8fe2, 0x35a85a, 0xb86a3a]; for (let i = 0; i < 5; i++) bin(alongX ? x + (i - 2) * 1.5 : x, alongX ? z : z + (i - 2) * 1.5, alongX ? 0 : PI / 2, cols[i]); const L = 8.2; if (alongX) { box(solid, x, 0, z - 0.9, L, 1.5, 0.1, 0xb58a5a); box(solid, x - L / 2, 0, z - 0.2, 0.1, 1.5, 1.5, 0xb58a5a); box(solid, x + L / 2, 0, z - 0.2, 0.1, 1.5, 1.5, 0xb58a5a); } else { box(solid, x - 0.9, 0, z, 0.1, 1.5, L, 0xb58a5a); box(solid, x - 0.2, 0, z - L / 2, 1.5, 1.5, 0.1, 0xb58a5a); box(solid, x - 0.2, 0, z + L / 2, 1.5, 1.5, 0.1, 0xb58a5a); } }
    function container(x, y, z, a, col) { box(solid, x, y, z, 6.06, 2.59, 2.44, col, a); const c = Math.cos(a), s = Math.sin(a); for (let k = -4; k <= 4; k++) box(solid, x + c * k * 0.62, y + 2.59, z - s * k * 0.62, 0.22, 0.06, 2.3, tint(col, 0.86), a); box(solid, x + c * 3.04, y + 0.2, z - s * 3.04, 0.06, 2.2, 2.2, tint(col, 0.78), a); }
    function skipBin(x, z, a, col) { box(solid, x, 0, z, 3.4, 1.25, 1.8, col, a); box(solid, x, 1.25, z, 3.1, 0.02, 1.5, 0x6b5a48, a); box(solid, x, 0.7, z, 3.7, 0.12, 2.0, tint(col, 0.8), a); }

    /* --- slama --- */
    const BL = 2.2, BW = 1.1, BH = 0.9;
    function bale(x, y, z, a) { const g = 0.92 + 0.14 * rnd(); straw.add(G.box, mat(x, y + BH / 2, z, BL, BH, BW, a), new THREE.Color(g, g, g)); }
    function strawStack(x, z, a) {   // kup: 3 + 2 + 1 bale, dve vrsti v dolžino
      const c = Math.cos(a), s = Math.sin(a), px = -s, pz = c;   // pravokotno na dolžino
      for (const l of [-0.56, 0.56]) { const ox = x + c * l * BL, oz = z + s * l * BL;
        for (let i = -1; i <= 1; i++) bale(ox + px * i * (BW + 0.04), 0, oz + pz * i * (BW + 0.04), -a + rr(-0.03, 0.03));
        for (const i of [-0.5, 0.5]) bale(ox + px * i * (BW + 0.04), BH, oz + pz * i * (BW + 0.04), -a + rr(-0.04, 0.04));
        bale(ox, BH * 2, oz, -a + rr(-0.05, 0.05)); }
    }
    function baleLine(x0, x1, z, gap) { for (let x = x0; x < x1; x += BL + (gap || 0.08)) bale(x + BL / 2, 0, z + rr(-0.05, 0.05), rr(-0.03, 0.03)); }

    const lights = [];

    /* --- ograje --- */
    const fenceMat = new THREE.MeshBasicMaterial({ map: TX.fence, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, color: 0xdfe5ea });
    const fenceG = { p: [], u: [] };   // vsa pletiva v eni mreži (en klic risanja)
    function fenceQ(x0, z0, x1, z1, y0, h) {   // samo pletivo: navpična ploskev od y0 do y0 + h
      const L = Math.hypot(x1 - x0, z1 - z0), U = L / 0.5, V = h / 0.5;
      fenceG.p.push(x0, y0, z0, x1, y0, z1, x1, y0 + h, z1, x0, y0, z0, x1, y0 + h, z1, x0, y0 + h, z0); fenceG.u.push(0, 0, U, 0, U, V, 0, 0, U, V, 0, V);
    }
    function fence(x0, z0, x1, z1, h) {
      h = h || 1.9; const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L / 3));
      for (let i = 0; i <= n; i++) cyl(solid, x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, 0.045, h, COL.pole, 6);
      box(solid, (x0 + x1) / 2, h - 0.05, (z0 + z1) / 2, L, 0.05, 0.05, COL.pole, -a);
      fenceQ(x0, z0, x1, z1, 0, h);
    }
    fence(LOT.x0 - 1.2, -43.2, GATE.x - GATE.w / 2 - 1.1, -43.2); fence(GATE.x + GATE.w / 2 + 1.1, -43.2, LOT.x1 + 1, -43.2); fence(LOT.x1 + 1, -43.2, LOT.x1 + 1, 43); fence(-67.2, -43.2, -67.2, 43);
    /* --- pot misij, steza, vrata, stožci, slama, tovorna mesta, zabojniki (steza.js) --- */
    const ctx = { scene, T, TX, G, Batch, solid, paint, fill, straw, glass, skid, signs, bays, lights, COL, GREENS, box, cyl, blob, rect, mat, tint, rnd, rr, pick, tree, shrub, flowers, lamp, bollard, cone, sign, fence, fenceQ, trolley, ground, TLORIS };
    const steza = window.Steza.build(ctx);
    if (/[?&]clr=1/.test(location.search)) {   // preverjanje prostega pasu (samo za razvoj): oglišča predmetov, ki segajo v koridor
      const bad = {}, near = {};
      for (const [nm, B] of [['solid', solid], ['straw', straw], ['glass', glass]]) for (let i = 0; i < B.p.length; i += 3) {
        const x = B.p[i], y = B.p[i + 1], z = B.p[i + 2]; if (y < 0.06 || y > 4.5 || x < -70 || x > 150 || z < -45 || z > 45) continue;
        const g = ST.gap(x, z); if (g >= ST.CLR || steza.conePts.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.75)) continue; const k = nm + ' ' + Math.round(x / 3) * 3 + ',' + Math.round(z / 3) * 3, o = g < ST.CW - 0.4 ? bad : near; o[k] = Math.min(o[k] == null ? 9 : o[k], +g.toFixed(2));
      }
      window.__clr = { dropped, bad, near: Object.keys(near).length };
    }
    window.Mesto.build(ctx);


    /* --- stavba na jugu (brez napisov), pločnik --- */
    { const x0 = -30, x1 = 124, zf = 53; box(solid, (x0 + x1) / 2, 0, zf + 16, x1 - x0, 8.5, 32, 0xe9e6de); box(solid, (x0 + x1) / 2, 8.5, zf + 16, x1 - x0 + 0.6, 0.5, 32.6, 0xcfd3d6); box(solid, (x0 + x1) / 2, 0.6, zf - 0.05, x1 - x0 - 8, 3.4, 0.2, 0x7fb4d6);
      box(solid, 46, 4.2, zf - 3, 40, 0.5, 6.4, 0xf2762a); for (const x of [28, 46, 64]) box(solid, x, 0, zf - 5.6, 0.4, 4.2, 0.4, 0xe6e9ec);
      for (const [x, c] of [[-14, 0x2f8fe2], [10, 0xf2c230], [82, 0x35b56f], [106, 0xe2552b]]) box(solid, x, 5.2, zf - 0.2, 12, 2.2, 0.3, c);   // barvne table brez besedila
      for (let x = x0 + 8; x < x1 - 4; x += 17) { box(solid, x, 9, zf + 9 + (x % 3) * 4, 3.2, 1.3, 2.4, 0xb9bfc5); box(solid, x + 6, 9, zf + 22, 2.2, 0.9, 2.2, 0xaab1b8); }
      for (let x = -36; x < 130; x += 12.6) bollard(x, 43.2, 0xd8dde2); for (let x = -30; x < 128; x += 13) { box(solid, x, 0.03, 47.5, 2.6, 0.5, 2.6, 0xb7aa98); if (Math.abs(x - 46) > 16) tree(x, 47.5, 0.8, 0.5); else shrub(x, 47.5, 1.2, 0.5); }
      sign('P', 4, 43.4, -PI / 2, 2.6, 1.0); }
    /* --- okolica: drevje in grmi zunaj ograj --- */
    for (let i = 0; i < 70; i++) { const x = rr(-290, 190), z = rnd() < 0.5 ? rr(-176, -140) : rr(92, 130); if (window.Steza.near(x, z, 16) || window.Mesto.zone(x, z)) continue; tree(x, z, rr(1.1, 1.7)); }
    for (let z = -40; z < 44; z += 9) { tree(154 + rr(0, 5), z, rr(1, 1.4)); tree(-74 - rr(0, 5), Math.max(z, -16), rr(1, 1.4)); }

    if (window.Realizem.predmeti) window.Realizem.predmeti(ctx, steza);   // dodatki po vzoru prog igre (predmeti.js), pred izdelavo mrež
    if (window.Drobno) window.Drobno.lot(ctx, { LOT, AISLES, AW, lamps: lampPos.filter(q => q[0] > LOT.x0 && q[0] < LOT.x1 && q[1] > LOT.z0 && q[1] < LOT.z1) });   // drobne podrobnosti parkirišča (drobno.js)
    if (window.Okolje) window.Okolje.build(ctx, steza);   // okolje ob stezi in robu parkirišča (okolje.js): lastne mreže po celicah
    /* --- mreže --- */
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(fenceG.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(fenceG.u, 2)); const m = new THREE.Mesh(g, fenceMat); m.frustumCulled = false; scene.add(m); }
    const solidMesh = solid.mesh(RZ.grain(new THREE.MeshLambertMaterial({ vertexColors: true })), true, true); scene.add(solidMesh);
    scene.add(fill.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), false, true));
    scene.add(skid.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), false, false));
    scene.add(paint.mesh(wear(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0.86, 0.24, 0.95), false, true));
    scene.add(nums.mesh(wear(new THREE.MeshBasicMaterial({ map: TX.nums, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 0.97, 0.3, 0.95), false, false));
    scene.add(straw.mesh(new THREE.MeshLambertMaterial({ map: TX.straw, vertexColors: true }), true, true));
    const glassMesh = glass.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false }), true, false); scene.add(glassMesh);
    // table in talni znaki
    const signTex = {};
    for (const s of signs) {
      const id = JSON.stringify(s[0]), k = Array.isArray(s[0]) ? s[0] : [s[0]]; const t = signTex[id] || (signTex[id] = texSign(k[0], k[1]));
      if (s[6]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s[5], s[5]).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(s[1], s[2], s[3]); m.rotation.y = s[4]; scene.add(m); continue; }
      if (s[5] < 0.1) continue;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(s[5], s[5]), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: k[0] === 'limit' })); m.position.set(s[1], s[2] + s[5] / 2, s[3]); m.rotation.set(-0.5, PI / 2 - s[4], 0, 'YXZ'); scene.add(m);   // nagnjene navzgor, da se berejo tudi iz pogleda za avtom
    }

    /* --- svetloba --- */
    const hemi = new THREE.HemisphereLight(LK.hemi[0], LK.hemi[1], LK.hemi[2]); scene.add(hemi);
    const sun = new THREE.DirectionalLight(LK.sun[0], LK.sun[1]); const SUN = new V3(-0.56, 0.66, 0.44).normalize();
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    const sc = sun.shadow.camera; sc.left = -75; sc.right = 75; sc.top = 75; sc.bottom = -75; sc.near = 10; sc.far = 400; scene.add(sun, sun.target);
    Render.garageLight(SUN, 0xfff0d2, LK.gar, 0xdfeeff);
    function aimSun(x, z) { sun.target.position.set(x, 0, z); sun.position.copy(SUN).multiplyScalar(200).add(sun.target.position); sun.target.updateMatrixWorld(); sc.updateProjectionMatrix(); }

    return { scene, TX, bays, lights, aimSun, tint, trolley: null, steza };
  }

  window.Scena = { build, TLORIS, mulberry, texGlow, texBadge };
})();
