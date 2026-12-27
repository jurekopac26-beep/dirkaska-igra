/* PREDLOG (27. 12. 2026): the three rooms of the trial garage (js/garaza-poskus/jedro.js): what stands in them, their light and the
   camera's views. a: a bright studio; b: a workshop in the evening; c: outside, on the yard in front of the garage. */
const PROSTORI = (() => {
  'use strict';
  const T = THREE, V3 = T.Vector3;
  // a picture drawn on a canvas, as a texture
  const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const hex = (c) => new T.Color(c);
  // boxes and planes of one material joined into one mesh with colours on the points (one draw call)
  // (`sun`, its direction: the sunlight is baked into the colours, so the whole yard needs no lights)
  const SH = [0.6, 0.65, 0.74], SL = [1.07, 1.04, 0.98];
  function joined(list, mat, sun) {
    const pos = [], nor = [], col = [], c = new T.Color();
    for (const [geo, colour, m] of list) { let g = geo.index ? geo.toNonIndexed() : geo; if (m) g = g.clone().applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal; c.set(colour); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); const f = sun ? Math.max(0, n.getX(i) * sun.x + n.getY(i) * sun.y + n.getZ(i) * sun.z) * 1.15 : 0, q = Math.min(1, f); col.push(...(sun ? [c.r, c.g, c.b].map((v, j) => Math.min(1, v * (SH[j] + (SL[j] - SH[j]) * q))) : [c.r, c.g, c.b])); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return new T.Mesh(g, mat);
  }
  const at = (x, y, z, ry, rx, rz) => new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), new V3(1, 1, 1));
  const boxG = (w, h, d) => new T.BoxGeometry(w, h, d);
  // the backdrop: a tall round wall whose colours run from the floor's edge up (stops: [height 0..1, colour]), brighter behind the car
  function backdrop(P, r, h, stops, glow) {
    const g = new T.CylinderGeometry(r, r, h, 64, 24, true), p = g.attributes.position, col = [], c = new T.Color(), a = new T.Color(), b = new T.Color(), gl = glow && new T.Color(glow.barva);
    for (let i = 0; i < p.count; i++) { const k = p.getY(i) / h + 0.5; let q = 0; while (q < stops.length - 2 && k > stops[q + 1][0]) q++; const s0 = stops[q], s1 = stops[q + 1], f = Math.min(1, Math.max(0, (k - s0[0]) / (s1[0] - s0[0]))); c.copy(a.set(s0[1])).lerp(b.set(s1[1]), f * f * (3 - 2 * f));
      if (gl) { const an = Math.atan2(p.getX(i), p.getZ(i)), d = Math.atan2(Math.sin(an - glow.kot), Math.cos(an - glow.kot)) / glow.sir, e = (k - glow.vis) / glow.visS; c.lerp(gl, glow.moc * Math.exp(-(d * d + e * e))); }
      col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })); m.position.set(P.mid.x, h / 2, P.mid.z); return m;
  }

  /* ---------------- a: the bright studio ---------------- */
  function a(P) {
    const n = P.nose, yaw = n - 0.55, back = yaw + Math.PI, y1 = 3.25;
    P.add(backdrop(P, 17, 15, [[0, 0xe4e8ed], [0.1, 0xdde2e8], [0.4, 0xc6ced8], [1, 0xa9b4c1]], { barva: 0xffffff, kot: back, sir: 0.6, vis: 0.13, visS: 0.24, moc: 0.95 }));
    const tla = P.add(P.floor({ barva: 0xd9dee4, odsev: 0.62, mehko: 1.2, sirina: 44, zbledi: [5, 13.5, 0xe6eaef] }));
    // the ring of light over the car (the paint and the floor mirror it) on three thin wires
    const lamp = new T.MeshBasicMaterial({ color: 0xffffff, fog: false, side: T.DoubleSide }), g = new T.Group(); g.position.copy(P.mid); g.rotation.y = n;
    const halo = new T.Mesh(new T.RingGeometry(1.62, 1.98, 72).rotateX(Math.PI / 2).scale(0.92, 1, 1.18), lamp); halo.position.y = y1; g.add(halo);
    const rim = (r, h, y) => new T.CylinderGeometry(r, r, h, 72, 1, true).scale(0.92, 1, 1.18).translate(0, y, 0), wire = [];
    for (let i = 0; i < 3; i++) { const k = i * Math.PI * 2 / 3 + 0.5; wire.push([boxG(0.014, 9, 0.014), 0x9aa4b0, at(Math.sin(k) * 1.8 * 0.92, y1 + 4.55, Math.cos(k) * 1.8 * 1.18)]); }
    g.add(joined([[rim(2.0, 0.09, y1 + 0.04), 0xffffff], [rim(1.6, 0.09, y1 + 0.04), 0xb9c1cb], ...wire], new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }))); P.add(g);
    // (only the mirror's: two tall lights beside the car and a wide one above, never in the picture itself)
    const side = new T.Group(); side.position.copy(P.mid); side.rotation.y = n;
    for (const x of [-1, 1]) { const s = new T.Mesh(new T.PlaneGeometry(8, 1.7), lamp); s.position.set(x * 6.5, 2.5, 0); s.rotation.y = -x * Math.PI / 2; side.add(s); }
    const up = new T.Mesh(new T.PlaneGeometry(2.4, 6).rotateX(Math.PI / 2), lamp); up.position.y = 5; side.add(up); side.visible = false; P.add(side);
    // the turning plate, level with the floor: a thin joint and the ring of light round it
    const flat = (r0, r1, c, y, o) => { const m = new T.Mesh(new T.RingGeometry(r0, r1, 96).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, fog: false, transparent: o != null, opacity: o == null ? 1 : o, depthWrite: o == null })); m.position.set(P.mid.x, y, P.mid.z); return P.add(m); };
    flat(2.9, 2.965, 0x2f7dff, 0.012); flat(2.72, 2.735, 0x8d98a6, 0.011, 0.55); flat(2.965, 3.16, 0x7fb2ff, 0.010, 0.28);
    return { tla, ozadje: 0xe4e8ed, zaKocko: (on) => { side.visible = on; }, obris: [0.05, 0.42, 1.0], zatemni: 0.24, blizu: true, debel: 3.8, notri: 1, soj: 0.7, sojR: 9, vinjeta: 0.2, svetlost: 1.0, sij: 0.22,
      luci: { nebo: 0xffffff, tla: 0xc3c9d2, amb: 0.66, kljuc: 0xffffff, kljucM: 0.72, kljucSmer: [Math.sin(yaw - 0.5) * 0.7, 1.45, Math.cos(yaw - 0.5) * 0.7], polnilo: 0xeaf1ff, polniloM: 0.28, polniloSmer: [Math.sin(yaw + 0.7) * 6, 2.4, Math.cos(yaw + 0.7) * 6], rob: 0xffffff, robM: 0.35, robSmer: [Math.sin(back) * 6, 4, Math.cos(back) * 6], sencaR: 5, sencaMehko: 7 },
      pogled: { yaw, pitch: 0.2, fov: 42 } };
  }

  /* ---------------- b: the workshop in the evening ---------------- */
  // one piece of the wall, 8.6 x 3.9 m: dark brick, a tall window with the evening sky, a warm lamp
  const wallB = () => tex(1024, 464, (c, w, h) => {
    const m = w / 8.6, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1c22'); g.addColorStop(0.55, '#2a2726'); g.addColorStop(1, '#1d1a19'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, bw = 0.26 * m, bh = 0.09 * m;
    for (let r = 0; r * bh < h; r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw) { const k = rnd(); c.fillStyle = k > 0.5 ? `rgba(255,214,176,${(0.02 + 0.06 * (k - 0.5)).toFixed(3)})` : `rgba(0,0,0,${(0.05 + 0.24 * (0.5 - k)).toFixed(3)})`; c.fillRect(x + 1, r * bh + 1, bw - 2, bh - 2); }
    // the window
    const x0 = 0.75 * m, y0 = 0.62 * m, ww = 3.9 * m, wh = 1.95 * m, s = c.createLinearGradient(0, y0, 0, y0 + wh); s.addColorStop(0, '#1d3a6b'); s.addColorStop(0.5, '#4b6fae'); s.addColorStop(0.8, '#c78f86'); s.addColorStop(1, '#f2a865');
    c.fillStyle = '#0d0e11'; c.fillRect(x0 - 9, y0 - 9, ww + 18, wh + 18); c.fillStyle = s; c.fillRect(x0, y0, ww, wh);
    c.fillStyle = '#0d0e11'; for (let i = 1; i < 6; i++) c.fillRect(x0 + ww * i / 6 - 3, y0, 6, wh); for (let i = 1; i < 3; i++) c.fillRect(x0, y0 + wh * i / 3 - 3, ww, 6);
    c.fillStyle = '#3b3532'; c.fillRect(x0 - 14, y0 + wh + 9, ww + 28, 9);
    // the lamp and its light on the brick
    const lx = 6.75 * m, ly = 1.0 * m; c.globalCompositeOperation = 'lighter';
    const l = c.createRadialGradient(lx, ly + 0.25 * m, 4, lx, ly + 0.85 * m, 1.95 * m); l.addColorStop(0, 'rgba(255,186,104,.95)'); l.addColorStop(0.25, 'rgba(236,142,58,.52)'); l.addColorStop(0.6, 'rgba(150,76,24,.2)'); l.addColorStop(1, 'rgba(90,40,10,0)'); c.fillStyle = l; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#ffe2b0'; c.fillRect(lx - 0.2 * m, ly + 2, 0.4 * m, 7); c.fillStyle = '#0c0c0e'; c.beginPath(); c.moveTo(lx - 0.12 * m, ly - 0.2 * m); c.lineTo(lx + 0.12 * m, ly - 0.2 * m); c.lineTo(lx + 0.24 * m, ly + 2); c.lineTo(lx - 0.24 * m, ly + 2); c.fill();
  }, [2, 1]);
  function b(P) {
    const n = P.nose, yaw = n - 0.86, back = yaw + Math.PI, H = 3.9, R = 8.6, cx = P.mid.x, cz = P.mid.z;
    const wm = new T.MeshBasicMaterial({ map: wallB(), fog: false }), wg = [0, 1, 2, 3].map((i) => new T.PlaneGeometry(2 * R, H).applyMatrix4(at(Math.sin(i * Math.PI / 2) * -R, H / 2, Math.cos(i * Math.PI / 2) * -R, i * Math.PI / 2)));
    const pos = [], uv = [], ix = []; wg.forEach((g, i) => { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); ix.push(...[...g.index.array].map((k) => k + i * 4)); });
    const wall = new T.BufferGeometry(); wall.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wall.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); wall.setIndex(ix); const wo = new T.Mesh(wall, wm); wo.position.set(cx, 0, cz); P.add(wo);
    // the ceiling: dark, with beams across it
    const beams = [[new T.PlaneGeometry(2 * R, 2 * R).rotateX(Math.PI / 2), 0x15161a, at(0, H, 0)]]; for (let i = -3; i <= 3; i++) beams.push([boxG(0.16, 0.24, 2 * R), 0x24252b, at(i * 2.45, H - 0.12, 0)]); for (const z of [-1, 1]) beams.push([boxG(2 * R, 0.16, 0.16), 0x2e2a28, at(0, 0.08, z * (R - 0.08))]);
    const bo = joined(beams, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); bo.position.set(cx, 0, cz); P.add(bo);
    // the honeycomb of lights above the car: the floor and the paint mirror it
    const A = 0.98, y = 3.3, seen = new Set(), tubes = [];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const hx = A * 1.5 * i, hz = A * Math.sqrt(3) * (j + (i & 1 ? 0.5 : 0)); if (Math.hypot(hx / 4.6, hz / 3.9) > 1) continue;
      for (let k = 0; k < 6; k++) { const u = (k + 0.5) * Math.PI / 3, ex = hx + Math.cos(u) * A * Math.sqrt(3) / 2, ez = hz + Math.sin(u) * A * Math.sqrt(3) / 2, id = Math.round(ex * 20) + ',' + Math.round(ez * 20); if (seen.has(id)) continue; seen.add(id); tubes.push([boxG(0.05, 0.035, A - 0.08), 0xfff4e4, at(ex, y, ez, -u)]); } }
    const comb = joined(tubes, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); comb.position.set(cx, 0, cz); comb.rotation.y = n - Math.PI / 2; P.add(comb);
    const tla = P.add(P.floor({ barva: 0x23262c, odsev: 0.72, mehko: 0.45, visina: 0.05, najmanj: 0.5, sirina: 2 * R }));
    // (only the mirror's: long lights beside the car, so that its sides get a clean line of light)
    const lamp = new T.MeshBasicMaterial({ color: 0xffffff, fog: false, side: T.DoubleSide }), side = new T.Group(); side.position.copy(P.mid); side.rotation.y = n;
    for (const x of [-1, 1]) { const s = new T.Mesh(new T.PlaneGeometry(9, 0.55), lamp); s.position.set(x * 6, 2.3, 0); s.rotation.y = -x * Math.PI / 2; side.add(s); } side.visible = false; P.add(side);
    return { tla, ozadje: 0x15161a, zaKocko: (on) => { side.visible = on; }, obris: [1.0, 0.66, 0.12], zatemni: 0.66, zatemniAvto: 0.42, blizu: true, debel: 3.0, notri: 0, soj: 1.5, sojR: 26, vinjeta: 0.42, svetlost: 1.06, sij: 0.5,
      luci: { nebo: 0xdfe8ff, tla: 0x6b5140, amb: 0.42, kljuc: 0xfff6ea, kljucM: 0.95, kljucSmer: [Math.sin(yaw - 0.35) * 0.6, 1.5, Math.cos(yaw - 0.35) * 0.6], polnilo: 0xcfe0ff, polniloM: 0.34, polniloSmer: [Math.sin(yaw + 0.5) * 6, 1.6, Math.cos(yaw + 0.5) * 6], rob: 0xffa451, robM: 0.75, robSmer: [Math.sin(back - 0.5) * 6, 2.2, Math.cos(back - 0.5) * 6], sencaR: 4, sencaMehko: 5 },
      pogled: { yaw, pitch: 0.07, fov: 40 } };
  }

  /* ---------------- c: the yard in front of the house, by day ---------------- */
  const dice = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647;
  // slabs 80 x 40 cm with shifted joints: 3.2 m of them in the picture
  const slabs = () => tex(1024, 1024, (c, w) => { const r = dice(11), m = w / 3.2, bw = 0.8 * m, bh = 0.4 * m, tone = {}; c.fillStyle = '#a39b8d'; c.fillRect(0, 0, w, w);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const id = (i + 4) % 4 + ',' + j, k = tone[id] || (tone[id] = 0.93 + r() * 0.09), x = (i + (j & 1) * 0.5) * bw; c.fillStyle = 'rgb(' + [226, 219, 206].map((v) => Math.round(v * k)) + ')'; c.fillRect(x + 1.6, j * bh + 1.6, bw - 3.2, bh - 3.2);
      c.fillStyle = 'rgba(255,255,255,0.20)'; c.fillRect(x + 1.6, j * bh + 1.6, bw - 3.2, 2); }
    for (let i = 0; i < 5200; i++) { c.fillStyle = r() < 0.5 ? 'rgba(90,80,66,0.10)' : 'rgba(255,255,255,0.14)'; c.fillRect(r() * w, r() * w, 1 + r() * 3, 1 + r() * 3); } }, [40 / 3.2, 40 / 3.2]);
  const grass = () => tex(512, 512, (c, w) => { const r = dice(5); c.fillStyle = '#7fb350'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { c.fillStyle = ['rgba(98,150,60,0.55)', 'rgba(150,200,92,0.5)', 'rgba(120,176,74,0.6)'][Math.floor(r() * 3)]; c.fillRect(r() * w, r() * w, 1.5, 3 + r() * 6); } });
  // what lies in the shade on the ground (24 x 24 m): the foot of the house, and a tree's leaves near the viewer
  const shade = (W, z0, z1) => tex(1024, 1024, (c, w) => { const m = w / 24, X = (x) => (x + 12) * m, r = dice(23);
    const foot = (za, zb, x, d, a) => { const g = c.createLinearGradient(X(x), 0, X(x + d), 0); g.addColorStop(0, 'rgba(38,44,62,' + a + ')'); g.addColorStop(1, 'rgba(38,44,62,0)'); c.fillStyle = g; c.fillRect(X(x), X(za), d * m, (zb - za) * m); };
    foot(-9, z0, -W, 1.1, 0.42); foot(z1, 9, -W, 1.1, 0.42);
    const k = document.createElement('canvas'); k.width = k.height = w; const q = k.getContext('2d'); q.fillStyle = 'rgb(38,46,66)';
    const crown = (cx, cz, R, n) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.62) * R, s = (0.07 + r() * 0.1) * m, u = r() * 3.14; q.globalAlpha = 0.55 + 0.45 * r(); q.beginPath(); q.ellipse(X(cx + Math.cos(a) * d), X(cz + Math.sin(a) * d), s * 1.5, s * 0.8, u, 0, 7); q.fill(); } };
    crown(5.0, -2.1, 1.35, 520); crown(6.6, -3.2, 2.2, 1200); crown(7.6, -1.2, 1.9, 900); c.globalAlpha = 0.3; c.filter = 'blur(1.2px)'; c.drawImage(k, 0, 0); c.filter = 'none'; });
  // a bush or a tree's crown: a ball of flat faces, a little uneven
  function ball(r, seed, sy) { const g = new T.IcosahedronGeometry(r, 1).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.sin(x * 37.1 / r + y * 17.7 / r + z * 53.3 / r + seed) * 0.5 + 0.5, k = 0.86 + 0.24 * h; p.setXYZ(i, x * k, y * k * (sy || 1), z * k); } g.computeVertexNormals(); return g; }
  function c(P) {
    const n = P.nose, yaw = n - 0.42, front = n - 0.34, W = 7.8, H = 3.3, z0 = -2.7, z1 = 1.6, hh = 2.5, U = Math.PI / 2, sy = n - 1.2;
    const g = new T.Group(); g.position.copy(P.mid); g.rotation.y = front - U; P.add(g);          // (its +x: from the house towards the viewer)
    const sun = new V3(Math.sin(sy) * 0.78, 0.74, Math.cos(sy) * 0.78).normalize(), sl = sun.clone().applyAxisAngle(new V3(0, 1, 0), -g.rotation.y), r = dice(41);
    P.add(backdrop(P, 38, 30, [[0, 0xf1fafe], [0.2, 0xc9e8fb], [0.45, 0x8cc9f6], [1, 0x4a9cea]]));
    const tla = P.add(P.floor({ barva: 0xb7afa2, map: slabs(), odsev: 0, sirina: 80, spec: 0x000000 })); tla.rotation.y = g.rotation.y;
    const face = (za, zb, ya, yb, x) => new T.PlaneGeometry(zb - za, yb - ya).rotateY(U).translate(x, (ya + yb) / 2, (za + zb) / 2), flat = (xa, xb, za, zb, y) => new T.PlaneGeometry(xb - xa, zb - za).rotateX(-U).translate((xa + xb) / 2, y, (za + zb) / 2), box = (xa, xb, ya, yb, za, zb) => boxG(xb - xa, yb - ya, zb - za).translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2);
    const wall = 0xfffaf0, trim = 0x4d5661, L = [], Z = [];
    // the house: a white wall, a flat dark roof edge, the open garage with nothing in it
    L.push([face(-9, z0, 0, H, -W), wall], [face(z1, 9, 0, H, -W), wall], [face(z0, z1, hh, H, -W), wall], [box(-W - 0.2, -W + 0.42, H, H + 0.27, -9.2, 9.2), trim], [flat(-W - 9, -W - 0.2, -9.2, 9.2, H + 0.2), 0xb9bdc2]);
    const lamp = (z) => L.push([box(-W, -W + 0.13, 1.72, 2.06, z - 0.07, z + 0.07), trim]); lamp(z0 - 0.42); lamp(z1 + 0.42);
    for (let i = 0; i < 17; i++) { const z = -5.75 + i * 0.13; L.push([box(-W, -W + 0.07, 0.04, 2.5, z, z + 0.09), i % 3 ? 0xc08a58 : 0xb27c4c]); } L.push([box(-W + 0.07, -W + 0.12, 0.85, 1.75, -3.86, -3.81), 0xdfe4e8]);
    L.push([box(-W, -W + 0.05, 0.85, 2.35, 2.75, 5.3), trim]); 
    for (const [x, z, q] of [[-W + 0.5, z0 - 0.55, 0.36], [-W + 0.5, z1 + 0.55, 0.36]]) { L.push([box(x - 0.24, x + 0.24, 0, 0.46, z - 0.24, z + 0.24), 0x6a727c], [ball(q, z), 0x6fb04a, at(x, 0.74, z)]); }
    // kerbs, hedges, trees
    Z.push([flat(17, 24, -40, 40, 0.06), 0x9aa0a6]); for (const z of [-3.75, 3.65]) Z.push([box(z < 0 ? -W + 1.7 : -W, 15, 0, 0.07, z, z + 0.1), 0xe9e5dc]);
    const green = [0x5f9d43, 0x6fae4c, 0x7dbb57, 0x548f3d], hedge = (xa, za, xb, zb) => { const len = Math.hypot(xb - xa, zb - za), k = Math.round(len / 0.62); for (let i = 0; i <= k; i++) { const f = i / k; Z.push([ball(0.62, i * 1.7, 1.05), green[i % 4], at(xa + (xb - xa) * f, 0.5, za + (zb - za) * f, i)]); } };
    hedge(-W + 0.6, -10.2, 15, -10.2); hedge(-W + 0.6, 10.2, 15, 10.2); hedge(15, -10.2, 15, -4.4); hedge(15, 4.4, 15, 10.2);
    const tree = (x, z, h, w) => { Z.push([new T.CylinderGeometry(0.11, 0.17, h * 0.55, 6).translate(x, h * 0.27, z), 0x9a7550]); for (let i = 0; i < 4; i++) { const a = i * 2.1 + x, d = i ? w * 0.42 : 0; Z.push([ball(w * (i ? 0.62 : 0.78), x + i, 0.92), green[(i + Math.round(Math.abs(x + z))) % 4], at(x + Math.cos(a) * d, h * (i ? 0.66 : 0.82), z + Math.sin(a) * d)]); } };
    for (let i = 0; i < 9; i++) tree(-W - 10 - r() * 3, -11 + i * 2.7 + r(), 5 + r() * 2.4, 1.7 + r() * 0.7); for (let i = 0; i < 7; i++) { tree(-4 + i * 3.4 + r(), -12.6 - r() * 2, 4.6 + r() * 2, 1.6 + r() * 0.6); tree(-4 + i * 3.4 + r(), 12.6 + r() * 2, 4.6 + r() * 2, 1.6 + r() * 0.6); } for (let i = 0; i < 6; i++) tree(27 + r() * 3, -9 + i * 3.6, 5 + r() * 2, 1.8);
    const flatM = () => new T.MeshBasicMaterial({ vertexColors: true, fog: false }), house = joined(L, flatM(), sl); g.add(house); g.add(joined(Z, flatM(), sl));
    // (colours that are not the sun's: the shade under the roof edge, the inside of the garage with the sun just past its door, the window)
    const X = -W, D0 = -W - 5.2, IN = [[face(-9, 9, H - 0.62, H, X + 0.012), 0xc9c8c8], [flat(D0, X, z0, z1, 0.012), 0x9d9587], [flat(X - 1.5, X, z0, z1 - 0.9, 0.014), 0xf0e9db], [face(z0, z1, 0, hh, D0), 0xc3b8a4], [new T.PlaneGeometry(5.2, hh).translate((D0 + X) / 2, hh / 2, z0), 0xa79d8b], [new T.PlaneGeometry(5.2, hh).rotateY(Math.PI).translate((D0 + X) / 2, hh / 2, z1), 0xd0c6b2], [face(z0, z1, hh - 0.2, hh, X - 0.12), 0x8b929b], [face(z0 + 0.5, z1 - 0.5, 1.28, 1.36, D0 + 0.02), 0xfff3d2],
      [face(2.84, 3.98, 0.94, 2.26, X + 0.06), 0x7ea6c6], [face(4.07, 5.21, 0.94, 2.26, X + 0.06), 0x8fb6d4]];
    const inside = joined(IN, flatM()); g.add(inside);
    // lawns
    const lp = [], lu = []; for (const [xa, xb, za, zb] of [[-W + 1.7, 17, -40, -3.75], [-W, 17, 3.75, 40], [24, 40, -40, 40], [-40, -W - 6, -40, 40]]) { const q = flat(xa, xb, za, zb, 0.05).toNonIndexed(), a = q.attributes.position; for (let i = 0; i < a.count; i++) { lp.push(a.getX(i), a.getY(i), a.getZ(i)); lu.push(a.getX(i) / 2.4, a.getZ(i) / 2.4); } }
    const lg = new T.BufferGeometry(), lt = grass(); lt.wrapS = lt.wrapT = T.RepeatWrapping; lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(lu, 2)); g.add(new T.Mesh(lg, new T.MeshBasicMaterial({ map: lt, fog: false })));
    const sh = new T.Mesh(new T.PlaneGeometry(24, 24).rotateX(-U).translate(0, 0.075, 0), new T.MeshBasicMaterial({ map: shade(W, z0, z1), transparent: true, depthWrite: false, fog: false })); sh.renderOrder = 1; g.add(sh);
    // (from behind the house it would stand between the viewer and the car: not drawn then; the mirror under the car draws nothing)
    P.before.push(() => { const p = g.worldToLocal(P.G.camera.position.clone()); house.visible = inside.visible = p.x > -W + 1; }); P.D.REF.cam.layers.set(9);
    const v = (a, y, k) => [Math.sin(a) * k, y, Math.cos(a) * k];
    return { tla, ozadje: 0x8cc4f0, obris: [1, 1, 1], tancica: [0.92, 0.95, 0.98], zatemni: 0.55, blizu: true, debel: 4.4, notri: 0, soj: 0.6, sojR: 13, sojTemen: true, vinjeta: 0.08, svetlost: 1.0, sij: 0.12,
      luci: { nebo: 0xd8eaff, tla: 0xb9ab92, amb: 0.56, kljuc: 0xfff0d6, kljucM: 1.12, kljucSmer: [sun.x, sun.y, sun.z], polnilo: 0xe4f0ff, polniloM: 0.22, polniloSmer: v(yaw + 0.6, 2.4, 6), rob: 0xffffff, robM: 0.2, robSmer: v(yaw + Math.PI, 4, 6), sencaR: 3.4, sencaMehko: 1.6 },
      pogled: { yaw, pitch: 0.46, fov: 28 } };
  }

  return { a, b, c };
})();
