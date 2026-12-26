// What stands at the start, at the checkpoints and at the finish (World.table).
//
// Until now every world drew the same thing there: two plain posts, a plain beam and a flat board (its `arch`), a
// circuit a beam with five cubes on it. Here the same places get what really stands there: a built frame with chords
// and lacing, joints, base plates and weights on the ground, a cloth or a panel with a hem, folds and bolts, lamps in
// their cases. The place on the track, the line, the clear width and height under it, the timing, the lights' order
// (out.dyn.lights) and everything a car can touch stay the world's own.
//
// Three looks to choose from, only when the page's address asks for one (?table=a, b or c); without it nothing here
// runs and every world draws its old frame:
//   a  an aluminium truss with a cloth hung on it (a circuit: a full-width steel lattice gantry with the name on it)
//   b  two guyed poles with the cloth on ropes between them (a circuit: an arm from one side, two lamps in a case)
//   c  a bare truss with the lamps at the start, boards beside the road at the checkpoints, an inflatable arch at the
//      finish (a circuit: one round tube on two lattice towers, five black cases on it)
//
// A track joins with one entry in KIND; its builder calls on() once and frame() at each place. finish() then makes one
// texture for the track and one mesh for each place (one draw call while it is in view), and a coarse copy that only
// casts the shadow. Everything is plumb and level as it is in reality, and stands on the drawn ground (O.top).
(() => {
  'use strict';
  if (typeof World === 'undefined' || typeof THREE === 'undefined') return;
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const mode = () => { try { const m = /[?&]table=([abc])\b/.exec(location.search); return m ? m[1] : null; } catch (e) { return null; } };

  // track -> the kind of place: 'gora' a mountain road, 'dolina' a valley road, 'steza' a permanent circuit
  const KIND = { izoard: 'gora', tatev: 'dolina', sepang: 'steza' };

  const ALU = [0.74, 0.76, 0.79], ALU2 = [0.62, 0.64, 0.68], STEEL = [0.66, 0.68, 0.7], STEEL2 = [0.52, 0.54, 0.57], DARK = [0.085, 0.09, 0.1], DARK2 = [0.16, 0.165, 0.18],
    CONC = [0.62, 0.61, 0.58], CONC2 = [0.7, 0.69, 0.66], WOOD = [0.5, 0.39, 0.26], ROPE = [0.84, 0.82, 0.76], WHITE = [1, 1, 1], RED = [0.72, 0.1, 0.1], GLASS = [0.05, 0.03, 0.03];
  const seeded = (s) => { let h = (s * 7919 + 17) % 2147483647; return () => (h = (h * 16807) % 2147483647) / 2147483647; };

  // ---------------------------------------------------------------- shapes
  // Local axes: a across the road (+ to the right), u up from the road's middle, l along the road (+ the way it is driven).
  const kit = (F, wu, wv) => {
    const P = [], N = [], U = [], C = [], K = [], X = [];
    const vert = (p, n, c, u, v, k) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2]); U.push(u === undefined ? wu : u, v === undefined ? wv : v); K.push(k || 0); return P.length / 3 - 1; };
    const tri = (i, j, k) => {   // wound to agree with its normals (a two-sided Lambert picks its light by the winding)
      const a = i * 3, b = j * 3, c = k * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const d = (uy * vz - uz * vy) * (N[a] + N[b] + N[c]) + (uz * vx - ux * vz) * (N[a + 1] + N[b + 1] + N[c + 1]) + (ux * vy - uy * vx) * (N[a + 2] + N[b + 2] + N[c + 2]);
      if (d >= 0) X.push(i, j, k); else X.push(i, k, j);
    };
    const quad = (p0, p1, p2, p3, n, c, k) => { const a = vert(p0, n, c, undefined, undefined, k), b = vert(p1, n, c, undefined, undefined, k), d = vert(p2, n, c, undefined, undefined, k), e = vert(p3, n, c, undefined, undefined, k); tri(a, b, d); tri(a, d, e); };
    const axes = (A, B) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(d[0], d[1], d[2]) || 1; d[0] /= L; d[1] /= L; d[2] /= L; return [d, L]; };
    const cross = (p, q) => { const r = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], m = Math.hypot(r[0], r[1], r[2]) || 1; return [r[0] / m, r[1] / m, r[2] / m]; };
    const tube = (A, B, r, c, n = 4, r2 = r, c2 = c) => {
      const [d] = axes(A, B), s = cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d), w = cross(d, s), id = [];
      for (let k = 0; k < n; k++) { const f = (k + 0.5) / n * TAU, x = Math.cos(f), y = Math.sin(f), m = [s[0] * x + w[0] * y, s[1] * x + w[1] * y, s[2] * x + w[2] * y];
        id.push(vert([A[0] + m[0] * r, A[1] + m[1] * r, A[2] + m[2] * r], m, c), vert([B[0] + m[0] * r2, B[1] + m[1] * r2, B[2] + m[2] * r2], m, c2)); }
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; tri(id[2 * k], id[2 * k + 1], id[2 * j + 1]); tri(id[2 * k], id[2 * j + 1], id[2 * j]); }
    };
    const strip = (A, B, w, n, c) => { const [d] = axes(A, B), s = cross(d, n), h = w / 2, o = (p, q) => [p[0] + s[0] * h * q, p[1] + s[1] * h * q, p[2] + s[2] * h * q]; quad(o(A, -1), o(B, -1), o(B, 1), o(A, 1), n, c); };   // a flat bar facing n
    const box = (a, u, l, sa, su, sl, c, o = {}) => {   // bottom middle (a, u, l); o.rot about the upright axis, o.top the top's colour, o.bot with a bottom, o.low the colour of the lower edge
      const cs = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0), p = (x, y, z) => [a + x * sa / 2 * cs + z * sl / 2 * sn, u + y * su, l - x * sa / 2 * sn + z * sl / 2 * cs], n = (x, z) => [x * cs + z * sn, 0, -x * sn + z * cs], lw = o.low || c;
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = n(x, z), q = x ? [[x, -1], [x, 1]] : [[-1, z], [1, z]], v0 = vert(p(q[0][0], 0, q[0][1]), m, lw), v1 = vert(p(q[1][0], 0, q[1][1]), m, lw), v2 = vert(p(q[1][0], 1, q[1][1]), m, c), v3 = vert(p(q[0][0], 1, q[0][1]), m, c); tri(v0, v1, v2); tri(v0, v2, v3); }
      if (!o.open) quad(p(-1, 1, -1), p(1, 1, -1), p(1, 1, 1), p(-1, 1, 1), [0, 1, 0], o.top || c);
      if (o.bot) quad(p(-1, 0, -1), p(1, 0, -1), p(1, 0, 1), p(-1, 0, 1), [0, -1, 0], c);
    };
    // a square lattice L long from the middle A along D; x, y its two cross axes; faces: which sides are laced, [side, from, to] (from..to left bare: behind a cloth)
    const truss = (A, D, L, x, y, w, w2, r, pitch, faces, c, c2, bar) => {
      const h = w / 2, h2 = w2 / 2, at = (t, sx, sy) => [A[0] + D[0] * t + x[0] * sx * h + y[0] * sy * h2, A[1] + D[1] * t + x[1] * sx * h + y[1] * sy * h2, A[2] + D[2] * t + x[2] * sx * h + y[2] * sy * h2];
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) tube(at(0, sx, sy), at(L, sx, sy), r, c);
      const n = Math.max(2, Math.round(L / pitch));
      for (const [side, b0, b1] of faces) { const q = side < 2 ? x : y, sg = side % 2 ? -1 : 1, m = [q[0] * sg, q[1] * sg, q[2] * sg];
        for (let k = 0; k < n; k++) { const t0 = L * k / n, t1 = L * (k + 1) / n, s = k % 2 ? 1 : -1; if (b1 !== undefined && t0 > b0 && t1 < b1) continue;
          strip(side < 2 ? at(t0, sg, s) : at(t0, s, sg), side < 2 ? at(t1, sg, -s) : at(t1, -s, sg), bar || 0.05, m, c2); } }
      return at;
    };
    // a cloth or a panel a0..a1 x u0..u1 standing across the road at l, the atlas's cell on it; dir -1 read by a car driving on, +1 from the other way
    const cloth = (a0, a1, u0, u1, l, dir, cell, nx, ny, wave, ph = 0, sag) => {
      const id = [], dz = (a, t) => wave * (0.3 + 0.7 * (1 - t)) * (Math.sin(a * 1.15 + ph) * 0.6 + Math.sin(a * 2.7 + ph * 2.3) * 0.4);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const s = i / nx, t = j / ny, a = mix(a0, a1, s), g = (dz(a + 0.02, t) - dz(a - 0.02, t)) * 60, q = Math.hypot(g, 1), e = dir < 0 ? s : 1 - s;
        id.push(vert([a, mix(u0, u1, t) - (sag ? sag(s) : 0), l + dz(a, t)], [-g * dir / q, 0, dir / q], WHITE, mix(cell.u0, cell.u1, e), mix(cell.v0, cell.v1, t), 1)); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = id[j * (nx + 1) + i], q = id[j * (nx + 1) + i + 1], r = id[(j + 1) * (nx + 1) + i + 1], s = id[(j + 1) * (nx + 1) + i]; tri(p, q, r); tri(p, r, s); }
    };
    // a round lamp looking back at the grid: the lens (its light the game's own colour: k), the case round it, a visor over it
    const lamp = (a, u, l, r, k, n, deep = 0.16) => {
      const c0 = vert([a, u, l], [0, 0, -1], GLASS, undefined, undefined, 2 + k), id = [], e = [0, 0, -1];
      for (let j = 0; j < n; j++) { const f = j / n * TAU; id.push(vert([a + Math.cos(f) * r, u + Math.sin(f) * r, l], e, GLASS, undefined, undefined, 2 + k)); }
      for (let j = 0; j < n; j++) tri(c0, id[j], id[(j + 1) % n]);
      const R = r * 1.09, h = n / 2; for (let j = 0; j < h; j++) { const f = j / h * Math.PI, g = (j + 1) / h * Math.PI, m = [Math.cos((f + g) / 2), Math.sin((f + g) / 2), 0], p = (t, z) => [a + Math.cos(t) * R, u + Math.sin(t) * R, l + z]; quad(p(f, 0.02), p(g, 0.02), p(g, -deep), p(f, -deep), m, DARK2); }
    };
    const geo = () => {   // into the world: the frame's middle on the road, plumb
      const n = P.length / 3, p = new Float32Array(n * 3), q = new Float32Array(n * 3), flip = F.nx * F.tz - F.nz * F.tx < 0;
      for (let i = 0; i < n * 3; i += 3) { p[i] = F.x + F.nx * P[i] + F.tx * P[i + 2]; p[i + 1] = F.y + P[i + 1]; p[i + 2] = F.z + F.nz * P[i] + F.tz * P[i + 2]; q[i] = F.nx * N[i] + F.tx * N[i + 2]; q[i + 1] = N[i + 1]; q[i + 2] = F.nz * N[i] + F.tz * N[i + 2]; }
      if (flip) for (let i = 0; i < X.length; i += 3) { const t = X[i + 1]; X[i + 1] = X[i + 2]; X[i + 2] = t; }
      const g = new THREE.BufferGeometry(), col = new THREE.BufferAttribute(new Float32Array(C), 3); col.noSeason = true;   // (no season recolours it: js/render.js, seasonWorld)
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setAttribute('color', col);
      g.setAttribute('aTb', new THREE.BufferAttribute(new Float32Array(K), 1)); g.setIndex(new THREE.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)(X), 1)); g.computeBoundingSphere(); return g;
    };
    return { tube, strip, box, truss, cloth, lamp, quad, vert, tri, geo, tris: () => X.length / 3 };
  };

  // ---------------------------------------------------------------- the texture: every board of the track in one picture, painted in centimetres
  const FACE = 'Arial, Helvetica, "Liberation Sans", sans-serif';
  const text = (g, t, x, y, cap, maxW, col, al = 'center') => {   // capitals `cap` high, their middle at y; too long a text is first narrowed, then made smaller
    let px = cap / 0.716; g.save(); g.font = `900 ${px}px ${FACE}`; let w = g.measureText(t).width, sx = 1; if (w > maxW) { sx = Math.max(0.78, maxW / w); if (w * sx > maxW) { const k = maxW / (w * sx); px *= k; cap *= k; g.font = `900 ${px}px ${FACE}`; } }
    g.translate(x, y + cap / 2); g.scale(sx, 1); g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(t, 0, 0); g.restore();
  };
  const chequer = (g, x, y, nx, ny, s, c0 = '#f4f4f2', c1 = '#141518') => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.fillStyle = (i + j) % 2 ? c0 : c1; g.fillRect(x + i * s, y + j * s, s + 0.5, s + 0.5); } };
  const worn = (g, W, H, R, k, eye) => {   // what the weather and the hanging do to a printed cloth: soft folds, creases from the eyelets, a hem, road dirt along the lower edge
    for (let n = 0; n < W / 42; n++) { const x = R() * W, b = 14 + 62 * R(), a = k * (0.04 + 0.09 * R()), q = g.createLinearGradient(x, 0, x + b, 0);
      q.addColorStop(0, 'rgba(18,22,34,0)'); q.addColorStop(0.55, `rgba(18,22,34,${a.toFixed(3)})`); q.addColorStop(0.72, `rgba(255,255,255,${(a * 0.8).toFixed(3)})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x, 0, b, H); }
    if (eye) for (let x = 22; x < W; x += eye) for (const top of [1, 0]) { const y = top ? 5 : H - 5; g.strokeStyle = `rgba(20,24,34,${0.13 * k})`; g.lineWidth = 2.4;
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * (16 + 26 * R()), top ? y + 26 + 40 * R() : y - 20 - 26 * R()); g.stroke(); }
      g.fillStyle = '#8d9298'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); g.fillStyle = '#23262b'; g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(20,24,34,0.22)'; g.lineWidth = 1.4; g.strokeRect(9, 9, W - 18, H - 18);
    const q = g.createLinearGradient(0, H * 0.62, 0, H); q.addColorStop(0, 'rgba(96,84,66,0)'); q.addColorStop(1, `rgba(96,84,66,${0.26 * k})`); g.fillStyle = q; g.fillRect(0, H * 0.62, W, H * 0.38);
    for (let n = 0; n < W / 60; n++) { g.fillStyle = `rgba(84,74,60,${(0.05 + 0.09 * R()).toFixed(3)})`; g.beginPath(); g.ellipse(R() * W, H - R() * H * 0.22, 5 + 16 * R(), 2 + 6 * R(), 0, 0, TAU); g.fill(); }
  };
  const sheet = (g, W, H, R, k, step) => {   // a painted metal panel: seams, bolts along its edges, rain marks from the upper edge
    for (let x = step; x < W - 20; x += step) { g.fillStyle = 'rgba(10,12,18,0.32)'; g.fillRect(x - 0.9, 0, 1.8, H); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x + 0.9, 0, 1, H); }
    for (let n = 0; n < W / 18; n++) { const x = R() * W, h = H * (0.2 + 0.6 * R()), q = g.createLinearGradient(0, 0, 0, h), a = k * (0.05 + 0.1 * R()); q.addColorStop(0, `rgba(52,46,38,${a.toFixed(3)})`); q.addColorStop(1, 'rgba(52,46,38,0)'); g.fillStyle = q; g.fillRect(x, 0, 1.5 + 5 * R(), h); }
    for (let x = 12; x < W; x += step / 3) for (const y of [5, H - 5]) { g.fillStyle = 'rgba(12,14,18,0.55)'; g.beginPath(); g.arc(x, y + 0.7, 2, 0, TAU); g.fill(); g.fillStyle = '#b9bdc2'; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(12,14,20,0.5)'; g.lineWidth = 1.6; g.strokeRect(0.8, 0.8, W - 1.6, H - 1.6);
  };
  const BLUE = '#17479b', INK = '#14161a', PAPER = '#f3f3ef', SRED = '#c4161f';
  const PAINT = {
    start: (g, W, H, R, O) => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); const s = H / 6; chequer(g, 0, 0, 3, 6, s); chequer(g, W - 3 * s, 0, 3, 6, s); text(g, O.words.start, W / 2, H / 2, H * 0.62, W - 6 * s - 50, SRED); worn(g, W, H, R, 1, 82); },
    finish: (g, W, H, R, O) => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); const s = H / 6; chequer(g, 0, 0, 6, 6, s); chequer(g, W - 6 * s, 0, 6, 6, s); text(g, O.words.finish, W / 2, H / 2, H * 0.62, W - 12 * s - 40, INK); worn(g, W, H, R, 1, 82); },
    cp: (g, W, H, R, O, k) => { const b = W * 0.385; g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.fillStyle = BLUE; g.fillRect(0, 0, b, H); g.fillStyle = '#e8b21c'; g.fillRect(b, 0, 12, H);
      text(g, O.words.cp ? O.words.cp(k) : 'CP' + (k + 1), b / 2, H / 2, H * 0.62, b - 50, '#fff'); text(g, O.alts[k], b + 12 + (W - b - 12) / 2, H / 2, H * 0.56, W - b - 72, INK); worn(g, W, H, R, 1, 82); },
    name: (g, W, H, R, O) => { const [t, bg, fg, st] = O.name; g.fillStyle = bg; g.fillRect(0, 0, W, H); if (st) { g.fillStyle = st; g.fillRect(0, H * 0.88, W, H * 0.12); } text(g, t, W / 2, H * (st ? 0.45 : 0.5), H * 0.6, W - 120, fg); sheet(g, W, H, R, 1, 245); },
  };
  const atlas = (cells, O, lo) => {   // shelves of cells; whatever does not fit is made a little smaller
    const S = 2048, H = 1024, k = lo ? 0.5 : 1, c = document.createElement('canvas'), at = {}; c.width = S * k; c.height = H * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    let put, f = 1; for (;; f *= 0.94) { put = []; let x = 0, y = 0, h = 0, ok = true; for (const q of cells) { const w = Math.floor(q.W * q.q * f), e = Math.floor(q.H * q.q * f); if (x + w > S) { x = 0; y += h; h = 0; } if (y + e > H - 24) { ok = false; break; } put.push([x, y, w, e]); x += w; h = Math.max(h, e); } if (ok) break; }
    cells.forEach((q, n) => { const [x, y, w, h] = put[n]; g.save(); g.setTransform(k * w / q.W, 0, 0, k * h / q.H, x * k, y * k); g.beginPath(); g.rect(0, 0, q.W, q.H); g.clip(); q.paint(g, q.W, q.H, seeded(n + 3), O, q.k); g.restore();
      at[q.key] = { u0: (x + 2) / S, u1: (x + w - 2) / S, v0: 1 - (y + h - 2) / H, v1: 1 - (y + 2) / H }; });
    const t = new THREE.CanvasTexture(c); t.anisotropy = lo ? 2 : 8; return { t, at, wu: 0.5, wv: 8 / H };
  };

  // ---------------------------------------------------------------- the material: one for the whole track
  // aTb: 0 a plain part, 1 a board (never darker than uTbMin of its own colours: a printed cloth lets the light through, and it is lit at night),
  // 2..6 a start lamp, 7 a floodlight's glass (uTbLamp: the light each gives)
  const material = (tex, U) => {
    const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTb; uniform vec3 uTbLamp[6]; varying vec3 vTbEm; varying float vTbBd; varying float vTbUp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTbEm = aTb > 1.5 ? uTbLamp[int(aTb - 1.5)] : vec3(0.0); vTbBd = (aTb > 0.5 && aTb < 1.5) ? 1.0 : 0.0; vTbUp = normal.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTbMin; uniform float uTbWet; uniform float uTbSnow; varying vec3 vTbEm; varying float vTbBd; varying float vTbUp;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= 1.0 - 0.16 * uTbWet; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.98), uTbSnow * smoothstep(0.5, 0.85, vTbUp));')
        .replace('#include <envmap_fragment>', '  outgoingLight = mix(outgoingLight, max(outgoingLight, diffuseColor.rgb * uTbMin), vTbBd) + vTbEm;\n#include <envmap_fragment>'); };
    m.customProgramCacheKey = () => 'table'; return m;
  };

  // ---------------------------------------------------------------- the parts the looks share
  const foot = (g, E, a, sa, sl, c = CONC) => {   // a base: the plate level on the highest corner of its ground, blocks down to the lowest; returns the plate's top
    let hi = -1e9, lo = 1e9; for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0, 0.5]) { const h = E.gr(a + x * sa, z * sl); hi = Math.max(hi, h); lo = Math.min(lo, h); }
    if (hi - lo > 0.05) { g.box(a, lo - 0.12, 0, sa * 0.82, hi - lo + 0.13, sl * 0.88, c, { low: [c[0] * 0.7, c[1] * 0.7, c[2] * 0.68] }); }
    else g.box(a, lo - 0.12, 0, sa * 0.8, hi - lo + 0.13, sl * 0.86, c);
    g.box(a, hi, 0, sa, 0.06, sl, ALU2); E.low = Math.min(E.low === undefined ? 1e9 : E.low, lo); return hi + 0.06;
  };
  const lampsAt = (g, E, u, l, r, step, deep) => { for (let k = 0; k < 5; k++) { const a = (k - 2) * step; g.lamp(a, u, l, r, k, E.lo ? 8 : 14, deep); E.lamps.push([a, u, l - 0.1, k]); } };
  const flood = (g, E, a, u, l) => { g.tube([a, u, l], [a, u + 0.22, l - 0.85], 0.03, ALU2, 3); g.box(a, u + 0.14, l - 0.95, 0.5, 0.16, 0.26, DARK2, { bot: true }); g.quad([a - 0.2, u + 0.13, l - 1.05], [a + 0.2, u + 0.13, l - 1.05], [a + 0.2, u + 0.13, l - 0.85], [a - 0.2, u + 0.13, l - 0.85], [0, -1, 0], GLASS, 7); E.fl.push([a, u + 0.1, l - 0.95]); };
  const ALL = [[0], [1], [2], [3]];

  const LOOK = {
    // ------------------------------------------------ a: an aluminium truss, the cloth hung on it
    a: (g, E) => {
      const wide = E.aR - E.aL > 24, W = wide ? 0.56 : 0.44, h = W / 2, y0 = 6.1, yT = y0 + W, lo = E.lo, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
      for (const a of [E.aL, E.aR]) { const sd = a < 0 ? -1 : 1, b = foot(g, E, a, 1.0, 1.7);
        g.truss([a, b, 0], Y, yT - b, X, Z, W, W, 0.036, lo ? 1.9 : 0.86, lo ? [[2], [3]] : ALL, ALU, ALU2);
        for (const z of [-1, 1]) { g.box(a, b, z * (h + 0.32), 0.62, 0.46, 0.5, CONC2, { rot: 0.04 * z * sd, low: CONC, top: [0.74, 0.73, 0.7] });   // concrete weights on the plate
          if (!lo) { const e = 2.0, f = E.gr(a, z * e); g.tube([a + sd * 0.1, b + 2.15, z * h], [a + sd * 0.1, f + 0.05, z * e], 0.032, ALU2); g.box(a + sd * 0.1, f - 0.08, z * e, 0.34, 0.12, 0.34, WOOD); } }   // stays along the road, their feet on boards
        if (!lo) for (let t = b + 2.4; t < yT - 1; t += 2.4) for (const x of [-1, 1]) for (const z of [-1, 1]) if (z < 0 || x === sd) g.tube([a + x * h, t - 0.09, z * h], [a + x * h, t + 0.09, z * h], 0.06, ALU2);   // the joints of its pieces
        g.box(a, yT - 0.02, 0, W + 0.1, 0.05, W + 0.1, ALU2); }
      const L = E.aR - E.aL - W, c0 = 6.4, x0 = E.aL + h; g.truss([x0, y0 + h, 0], X, L, Y, Z, W, W, 0.036, lo ? 1.9 : 0.86, lo ? [[0]] : [[0], [2], [3, -c0 - x0, c0 - x0]], ALU, ALU2);
      if (!lo) for (let t = 2.6; t < L - 1; t += 2.6) for (const z of [-1, 1]) g.tube([x0 + t - 0.1, yT, z * h], [x0 + t + 0.1, yT, z * h], 0.062, ALU2);
      const u0 = 4.32, u1 = yT - 0.04, zf = h + 0.07;
      g.cloth(-c0, c0, u0, u1, -zf, -1, E.cell, lo ? 6 : 28, lo ? 1 : 3, 0.07, E.i); g.cloth(-c0, c0, u0, u1, zf, 1, E.cell, lo ? 1 : 10, 1, 0.05, E.i + 2);
      g.tube([-c0 - 0.1, u0 + 0.02, -zf], [c0 + 0.1, u0 + 0.02, -zf], 0.035, ALU2, 4);   // the pole in the lower hem, tied to the towers
      if (!lo) for (const sd of [-1, 1]) { const a = sd < 0 ? E.aL + h : E.aR - h; if (Math.abs(a) > c0 + 0.4) g.strip([sd * c0, u0 + 0.03, -zf], [a, u0 + 0.25, -h], 0.03, [0, 0.3, -0.95], ROPE); }
      if (!lo && E.k) for (const a of [-4.3, 0, 4.3]) flood(g, E, a, yT, -h);
      if (E.k === 0) {   // the start lamps: a dark panel on the beam
        const p = yT + 0.16, zp = -0.34; for (const a of [-2.3, 0, 2.3]) for (const z of [-h, h]) g.tube([a, yT - 0.02, z], [a, p + 0.7, z < 0 ? zp + 0.1 : zp + 0.16], 0.035, ALU2);
        g.box(0, p, zp + 0.13, 5.5, 1.06, 0.26, DARK, { bot: true, top: DARK2 }); for (const [u, v] of [[p, p + 0.05], [p + 1.01, p + 1.06]]) g.quad([-2.75, u, zp - 0.004], [2.75, u, zp - 0.004], [2.75, v, zp - 0.004], [-2.75, v, zp - 0.004], [0, 0, -1], ALU2);
        lampsAt(g, E, p + 0.53, zp - 0.02, 0.35, 1.04, 0.15);
      }
      E.sh.push(['box', E.aL, 0, 0.26, yT - 0.0], ['box', E.aR, 0, 0.26, yT], ['beam', E.aL, E.aR, y0 + 0.06, W - 0.12, 0.26], ['cloth', -c0, c0, u0, u1]);
    },
  };
  // on a permanent circuit the same three letters mean its own three kinds
  const RING = {
    // ------------------------------------------------ a: a steel lattice gantry over the whole track, the name on it, the lamps under its middle
    a: (g, E) => {
      const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], y0 = 6.4, H = 1.34, D = 1.1, yT = y0 + H, lo = E.lo;
      for (const a of [E.aL, E.aR]) { const on = E.wall === (a < 0 ? -1 : 1), w = on ? 0.44 : 0.8, b = on ? -0.3 : Math.min(E.gr(a, 0), E.gr(a, -0.6), E.gr(a, 0.6));
        if (!on) { g.box(a, b - 0.25, 0, 1.5, 0.55, 1.7, CONC, { top: CONC2 }); g.box(a, b + 0.3, 0, 1.05, 0.05, 1.3, STEEL2); }
        const f = on ? b : b + 0.34; g.truss([a, f, 0], Y, yT - f, X, Z, w, 0.96, 0.06, lo ? 2 : 1.05, lo ? [[2], [3]] : ALL, STEEL, STEEL2, 0.075); }
      const x0 = E.aL, L = E.aR - E.aL, wd = E.wd, mid = E.mid, c0 = wd / 2 - 1;
      g.truss([x0, y0 + H / 2, 0], X, L, Y, Z, H, D, 0.065, lo ? 2.4 : 1.2, lo ? [[0]] : [[0], [2], [3, mid - c0 - x0, mid + c0 - x0]], STEEL, STEEL2, 0.075);
      const zf = D / 2 + 0.08, b0 = y0 + 0.06, b1 = b0 + 1.22;
      g.cloth(mid - c0, mid + c0, b0, b1, -zf, -1, E.cell, 1, 1, 0); g.box(mid, b0 - 0.02, -zf + 0.05, 2 * c0 + 0.08, 1.26, 0.08, STEEL2, { top: STEEL });
      const p0 = y0 - 1.2, zp = -zf - 0.1; for (const a of [-2.2, 0, 2.2]) g.tube([a, y0 + 0.3, zp + 0.16], [a, p0 + 0.9, zp + 0.16], 0.045, STEEL2);   // the panel hangs under the board
      g.box(0, p0, zp + 0.12, 5.2, 1.12, 0.22, DARK, { bot: true, top: DARK2 }); lampsAt(g, E, p0 + 0.56, zp, 0.36, 1.0, 0.15);
      E.sh.push(['box', E.aL, 0, 0.4, yT], ['box', E.aR, 0, 0.4, yT], ['beam', E.aL, E.aR, y0 + 0.1, 1.1, 0.7]);
    },
  };

  const shade = (E) => {   // the coarse copy for the shadow alone: posts, the beam, the cloth
    const g = kit(E.F, 0, 0), b = E.low === undefined ? -0.4 : E.low;
    for (const s of E.sh) if (s[0] === 'box') g.box(s[1], b, s[2], s[3], s[4] - b, s[3], DARK, { bot: true }); else if (s[0] === 'beam') g.box((s[1] + s[2]) / 2, s[3], 0, s[2] - s[1], s[4], s[5], DARK, { bot: true }); else g.quad([s[1], s[3], s[5] || 0], [s[2], s[3], s[5] || 0], [s[2], s[4], s[5] || 0], [s[1], s[4], s[5] || 0], [0, 0, 1], DARK);
    return g.geo();
  };

  // the world's builder asks once; null: this track keeps its old frames. O: { tier, words: { start, finish, cp }, alts, name, top(i, side, d): the drawn ground, absolute }
  const on = (out, T, O) => {
    const d = T.def || {}, m = mode(); if (!m || !KIND[d.id] || d.test || d.pending) return null;
    const tb = { m, kind: KIND[d.id], O, fr: [], frame: (k, i, opt) => { tb.fr.push(Object.assign({ k, i }, opt)); } }; return (out.table = tb);
  };

  const finish = (o, T) => {
    const tb = o.table; if (!tb || !tb.fr.length) return;
    const { O, m, kind } = tb, lo = O.tier === 0, ring = kind === 'steza', look = (ring ? RING : LOOK)[m] || (ring ? RING : LOOK).a;
    const cells = tb.fr.map(f => ring ? { key: f.k, W: (f.wd - 2) * 100, H: 122, q: 2048 / ((f.wd - 2) * 100), paint: PAINT.name } : { key: f.k, W: 1280, H: 220, q: 0.8, k: f.k - 2, paint: f.k === 0 ? PAINT.start : f.k === 1 ? PAINT.finish : PAINT.cp });
    const A = atlas(cells, O, lo); o.ownTex.push(A.t);
    const lampC = [0, 1, 2, 3, 4].map(() => new THREE.Color(0x2a0606)), U = { uTbLamp: { value: [...lampC, new THREE.Color(0, 0, 0)] }, uTbMin: { value: 0.8 }, uTbWet: { value: 0 }, uTbSnow: { value: 0 } }, mat = material(A.t, U), sm = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const LP = [], FP = [], info = { mode: m, kind, frames: 0, tris: 0, shadow: 0 };
    for (const f of tb.fr) { const i = f.i, F = { x: T.px[i], y: T.hy[i], z: T.pz[i], nx: T.nx[i], nz: T.nz[i], tx: T.tx[i], tz: T.tz[i] };
      const at = (l) => { const j = i + Math.round(l / T.ds); return T.open ? clamp(j, 0, T.N - 1) : ((j % T.N) + T.N) % T.N; };
      const E = { F, i, k: f.k, lo, ring, aL: f.aL === undefined ? -(T.bl[i] + 0.95) : f.aL, aR: f.aR === undefined ? T.br[i] + 0.95 : f.aR, wall: f.wall || 0, wd: f.wd, mid: f.mid || 0, cell: A.at[f.k], at: A.at, gr: (a, l) => O.top(at(l), a < 0 ? -1 : 1, Math.abs(a)) - F.y, lamps: [], fl: [], sh: [] };
      const g = kit(F, A.wu, A.wv); look(g, E); const mesh = new THREE.Mesh(g.geo(), mat); mesh.matrixAutoUpdate = false; mesh.castShadow = false; mesh.receiveShadow = true; o.root.add(mesh);
      const s = new THREE.Mesh(shade(E), sm); s.castShadow = true; s.receiveShadow = false; s.visible = false; s.matrixAutoUpdate = false; o.root.add(s); if (o.shadowLo) o.shadowLo.push([s, mesh]);
      const W = (p) => ({ x: F.x + F.nx * p[0] + F.tx * p[2], y: F.y + p[1], z: F.z + F.nz * p[0] + F.tz * p[2] });
      for (const p of E.lamps) LP.push(Object.assign(W(p), { k: p[3], gy: F.y + 0.05 })); for (const p of E.fl) FP.push(Object.assign(W(p), { gy: F.y + 0.05 }));
      info.frames++; info.tris += g.tris(); info.shadow += s.geometry.index.count / 3; }
    if (LP.length) o.dyn.lights = lampC.map(c => ({ material: { color: c } }));   // (js/render.js sets their colours: the shader reads the same objects)
    const prev = o.nightK; o.nightK = (k) => { if (prev) prev(k); U.uTbMin.value = 0.8 - 0.06 * k; U.uTbLamp.value[5].setRGB(k, 0.93 * k, 0.8 * k); };
    // the lamps' glow and their long streaks on a wet road, called by js/render.js once a frame between its other lights
    tb.glow = (glows, streaks, wk, todK, cam) => { const cx = cam.vcx || 0, cz = cam.vcz || 0; U.uTbWet.value = wk || 0; U.uTbSnow.value = o.seasonKey === 'winter' && !o.noSnow ? 1 : 0;
      const near = (p, r) => { const x = p.x - cx, z = p.z - cz; return x * x + z * z < r * r; };
      for (const p of LP) { const c = lampC[p.k]; if (Math.max(c.r, c.g, c.b) < 0.5 || !near(p, 170)) continue; glows.add(p.x, p.y, p.z, 2.6, c.r, c.g, c.b, 0.34 + 0.4 * todK); if (wk) streaks.add(p.x, p.gy, p.z, c.r, c.g, c.b, 0.42 * wk, 0.9, 12, p.k * 0.13); }
      if (todK > 0.05) for (const p of FP) if (near(p, 170)) { glows.add(p.x, p.y, p.z, 1.5, 1, 0.92, 0.76, 0.5 * todK); streaks.add(p.x, p.gy, p.z, 1, 0.92, 0.78, (wk ? 0.3 * wk : 0.05) * todK, 1.8, wk ? 9 : 5, p.x * 0.13); } };
    o.tableInfo = info;
  };
  World.table = { on, finish, KIND };
})();
