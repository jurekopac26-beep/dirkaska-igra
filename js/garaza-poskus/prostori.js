/* PREDLOG (27. 12. 2026): the three rooms of the trial garage (js/garaza-poskus/jedro.js): what stands in them, their light and the
   camera's views. a: a bright studio; b: a workshop in the evening; c: outside, on the yard in front of the garage. */
const PROSTORI = (() => {
  'use strict';
  const T = THREE, V3 = T.Vector3;
  // a picture drawn on a canvas, as a texture
  const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const hex = (c) => new T.Color(c);
  // boxes and planes of one material joined into one mesh with colours on the points (one draw call)
  function joined(list, mat) {
    const pos = [], nor = [], col = [], c = new T.Color();
    for (const [geo, colour, m] of list) { let g = geo.index ? geo.toNonIndexed() : geo; if (m) g = g.clone().applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal; c.set(colour); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); } }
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

  return { a, b, c: a };
})();
