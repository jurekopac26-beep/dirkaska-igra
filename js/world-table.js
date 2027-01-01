// What stands at the start, at the checkpoints and at the finish (World.table).
//
// Until now every world drew the same thing there: two plain posts, a plain beam and a flat board (its `arch`), a
// circuit a beam with five cubes on it. Here the same places get what really stands there: a built frame with chords
// and lacing, joints, base plates and weights on the ground, a cloth or a panel with a hem, folds and bolts, lamps in
// their cases. The place on the track, the line, the clear width and height under it, the timing, the lights' order
// (out.dyn.lights) and everything a car can touch stay the world's own.
//
// A road (open, or a loop through a town): at the start a grey lattice portal, the five lamps in a case under its middle and START in large letters on a board over them;
// at a checkpoint two guyed poles behind the barriers with a yellow cloth on ropes between them, CP and the height above the sea on it; at the finish a red
// inflatable arch. A permanent circuit: a lattice bridge over the whole track, the lamps under it. Nothing is written on them but START, CILJ (FINISH in the
// English game) and CP.
//
// The builder of a world calls on() once (ring: true: a circuit) and frame() at each place; null: a track nobody edits any more, or
// one that keeps its own frames (KEEP), draws its old ones. finish() then makes one texture for the track and one mesh for each
// place (one draw call while it is in view), and a coarse copy that only casts the shadow. Everything is plumb and level as it is in
// reality, and stands on the drawn ground (O.top).
(() => {
  'use strict';
  if (typeof World === 'undefined' || typeof THREE === 'undefined') return;
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const KEEP = { koli: 1, london: 1 }, lang = () => typeof Lang !== 'undefined' && Lang.cur || 'sl', goal = () => typeof Lang !== 'undefined' && Lang.tr ? Lang.tr('CILJ') : 'CILJ';   // (the finish line's word in the game's language)

  const ALU = [0.74, 0.76, 0.79], ALU2 = [0.62, 0.64, 0.68], STEEL = [0.66, 0.68, 0.7], STEEL2 = [0.52, 0.54, 0.57], DARK = [0.085, 0.09, 0.1], DARK2 = [0.16, 0.165, 0.18],
    CONC = [0.62, 0.61, 0.58], CONC2 = [0.7, 0.69, 0.66], ROPE = [0.84, 0.82, 0.76], WHITE = [1, 1, 1], RED = [0.72, 0.1, 0.1], GLASS = [0.05, 0.03, 0.03];
  const WOOD = [0.5, 0.39, 0.26], CASE = [0.2, 0.215, 0.24], CASE2 = [0.3, 0.315, 0.34], SAND = [0.46, 0.47, 0.49], REDL = [0.78, 0.09, 0.11];   // the boards under a stay's foot, the lamps' case, the bags of ballast, the arch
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
    const box = (a, u, l, sa, su, sl, c, o = {}) => {   // bottom middle (a, u, l); o.rot about the upright axis, o.top the top's colour, o.bot with a bottom, o.bare without its face (-l), o.low the colour of the lower edge
      const cs = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0), p = (x, y, z) => [a + x * sa / 2 * cs + z * sl / 2 * sn, u + y * su, l - x * sa / 2 * sn + z * sl / 2 * cs], n = (x, z) => [x * cs + z * sn, 0, -x * sn + z * cs], lw = o.low || c;
      for (const [x, z] of o.bare ? [[1, 0], [-1, 0], [0, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = n(x, z), q = x ? [[x, -1], [x, 1]] : [[-1, z], [1, z]], v0 = vert(p(q[0][0], 0, q[0][1]), m, lw), v1 = vert(p(q[1][0], 0, q[1][1]), m, lw), v2 = vert(p(q[1][0], 1, q[1][1]), m, c), v3 = vert(p(q[0][0], 1, q[0][1]), m, c); tri(v0, v1, v2); tri(v0, v2, v3); }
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
  const INK = '#14161a', PAPER = '#f3f3ef', SRED = '#c4161f', AMB = '#f2b90f';
  const board = (g, W, H, c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.strokeStyle = '#f2f2ee'; g.lineWidth = 7; g.strokeRect(11, 11, W - 22, H - 22); };
  const PAINT = {
    // the portal's boards and the arch's band, white on red; a checkpoint's whole-coloured cloth, the small ones for the panels at the road's edge; the bridge's board in its circuit's colours
    start: (g, W, H, R) => { board(g, W, H, SRED); text(g, 'START', W / 2, H / 2, H * 0.68, W - 80, '#fff'); sheet(g, W, H, R, 0.8, W / 4); },
    arch: (g, W, H, R) => { g.fillStyle = '#c71820'; g.fillRect(0, 0, W, H); const s = H / 6; for (const x of [s * 0.5, W - 2.5 * s]) chequer(g, x, 0, 2, 6, s); text(g, goal(), W / 2, H * 0.517, H * 0.628, W - 7 * s, '#fff'); worn(g, W, H, R, 0.7, 0); },
    cp: (g, W, H, R, O, k) => { const t = (O.alts || [])[k], b = t ? W * 0.37 : W; g.fillStyle = AMB; g.fillRect(0, 0, W, H); g.fillStyle = INK; for (const y of [0, H - 11]) g.fillRect(0, y, W, 11); if (t) g.fillRect(b - 5, 24, 10, H - 48);
      text(g, 'CP' + (k + 1), b / 2, H / 2, H * 0.6, b - 60, INK); if (t) text(g, t, b + (W - b) / 2, H / 2, H * 0.55, W - b - 80, INK); worn(g, W, H, R, 1, 82); },
    low: (g, W, H, R, O, k) => { g.fillStyle = AMB; g.fillRect(0, 0, W, H); text(g, 'CP' + (k + 1), W / 2, H / 2, 46, W - 40, INK); worn(g, W, H, R, 1.2, 44); },
    gate: (g, W, H, R, O) => { let [, bg, fg, st] = O.name || ['', SRED, '#fff']; const n = parseInt(bg.slice(1), 16), s = H / 4; if ((n >> 16) + (n >> 8 & 255) + (n & 255) < 150) { bg = SRED; fg = '#fff'; } g.fillStyle = bg; g.fillRect(0, 0, W, H); if (st) { g.fillStyle = st; g.fillRect(0, H * 0.9, W, H * 0.1); }
      for (const x of [0, W - 4 * s]) chequer(g, x, 0, 4, 4, s); text(g, 'START · ' + goal(), W / 2, H * (st ? 0.46 : 0.5), H * 0.56, W - 8 * s - 60, fg); sheet(g, W, H, R, 1, 245); },
  };
  const atlas = (cells, O, lo) => {   // shelves of cells; whatever does not fit is made a little smaller
    const S = 2048, H = 1024, k = lo ? 0.5 : 1, c = document.createElement('canvas'), at = {}; c.width = S * k; c.height = H * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    let put, f = 1; for (;; f *= 0.94) { put = []; let x = 0, y = 0, h = 0, ok = true; for (const q of cells) { const w = Math.floor(q.W * q.q * f), e = Math.floor(q.H * q.q * f); if (x + w > S) { x = 0; y += h; h = 0; } if (y + e > H - 24) { ok = false; break; } put.push([x, y, w, e]); x += w; h = Math.max(h, e); } if (ok) break; }
    const draw = () => cells.forEach((q, n) => { const [x, y, w, h] = put[n]; g.save(); g.setTransform(k * w / q.W, 0, 0, k * h / q.H, x * k, y * k); g.beginPath(); g.rect(0, 0, q.W, q.H); g.clip(); q.paint(g, q.W, q.H, seeded(n + 3), O, q.k); g.restore(); });
    draw(); cells.forEach((q, n) => { const [x, y, w, h] = put[n]; at[q.key] = { u0: (x + 2) / S, u1: (x + w - 2) / S, v0: 1 - (y + h - 2) / H, v1: 1 - (y + 2) / H }; });
    const t = new THREE.CanvasTexture(c); t.anisotropy = lo ? 2 : 8; return { t, at, draw, wu: 0.5, wv: 8 / H };
  };

  // ---------------------------------------------------------------- the material: one for the whole track
  // aTb: 0 a plain part, up to 1 a board (never darker than uTbMin of its own colours: a printed cloth lets the light through, and it is lit at night),
  // 2..6 a start lamp (uTbLamp: the light each gives).
  // A board lies a centimetre or a few on the steel behind it, or on its own back, and a lamp on its case: beyond some 50 m less than the picture's 16-bit depth can tell, and the two
  // came through each other in stripes. So both are drawn a hair nearer where they face the eye (10 cm at 100 m), and farther where they turn their back to it
  const material = (tex, U) => {
    const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTb; uniform vec3 uTbLamp[5]; varying vec3 vTbEm; varying float vTbBd; varying float vTbUp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTbEm = aTb > 1.5 ? uTbLamp[int(aTb - 1.5)] : vec3(0.0); vTbBd = aTb < 1.5 ? aTb : 0.0; vTbUp = normal.y;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  if (aTb > 0.99) gl_Position.z += 8e-5 * gl_Position.w * sign(dot(transformedNormal, mvPosition.xyz));');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTbMin; uniform float uTbAlu; uniform float uTbWet; uniform float uTbSnow; varying vec3 vTbEm; varying float vTbBd; varying float vTbUp;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= 1.0 - 0.16 * uTbWet; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.98), uTbSnow * smoothstep(0.5 + 0.38 * vTbBd, 0.85 + 0.11 * vTbBd, vTbUp));')
        .replace('#include <envmap_fragment>', '  outgoingLight = max(outgoingLight, diffuseColor.rgb * max(uTbMin * vTbBd, uTbAlu)) + vTbEm;\n#include <envmap_fragment>'); };
    m.customProgramCacheKey = () => 'table'; return m;
  };

  // ---------------------------------------------------------------- the parts the looks share
  // over a drop right behind the barrier (no post reaches down a cliff) a frame stands on a steel shelf at the road's level: a deck on beams let into the road's edge, struts from the wall under it
  const DROP = -2.5, shelf = (g, E, sd, w = 2.1, drop = DROP) => {
    const b = E.bar(sd, 0); if (E.ring || E.edge[sd] || E.gr(sd * (b + 0.95), 0) > drop) return;
    const lo = E.lo, L = 2.4, off = (n, z) => { while (n < b + 3 && !E.clear(sd * n, z, -0.1)) n += 0.1; return n; }, br = (z) => off(Math.max(E.bar(sd, z - 0.2), E.bar(sd, z), E.bar(sd, z + 0.2)), z), a1 = Math.max(b + w, br(-L) + 0.95, br(L) + 0.95), y = clamp(E.gr(sd * (b - 0.15), 0), -0.35, -0.04); for (const z of [-1.6, 0, 1.6]) { const n = Math.min(a1 - 1, Math.max(off(E.bar(sd, z - 0.8), z - 0.8), off(E.bar(sd, z + 0.8), z + 0.8))); g.box(sd * (n + a1) / 2, y - 0.07, z, a1 - n, 0.07, 1.6, ALU2, { bot: true }); }   // three plates, each up to the barrier
    for (const z of lo ? [-1.7, 1.7] : [-2.2, 0, 2.2]) { const n = br(z); g.box(sd * (n + a1) / 2, y - 0.26, z, a1 - n, 0.19, 0.12, STEEL2, { bot: true }); g.tube([sd * (a1 - 0.15), y - 0.2, z], [sd * (n - 0.05), y - 0.2 - w, z], 0.06, STEEL2, 4); }
    if (!lo) { const x = sd * (a1 - 0.06); for (const z of [-L, 0, L]) g.tube([x, y - 0.05, z * 0.97], [x, y + 1.08, z * 0.97], 0.028, ALU2); for (const u of [0.55, 1.05]) { g.tube([x, y + u, -L], [x, y + u, L], 0.026, ALU2); for (const z of [-L, L]) g.tube([x, y + u, z * 0.97], [sd * (br(z) + 0.35), y + u, z * 0.97], 0.026, ALU2); } for (const z of [-L, L]) g.tube([sd * (br(z) + 0.35), y - 0.05, z * 0.97], [sd * (br(z) + 0.35), y + 1.08, z * 0.97], 0.028, ALU2); }   // its railing
    E.edge[sd] = { l: L, a0: b, a1, y };
  };
  const foot = (g, E, a, sa, sl, c = CONC) => { shelf(g, E, a < 0 ? -1 : 1);   // a base: the plate level on the highest corner of its ground, blocks down to the lowest; returns the plate's top
    let hi = -1e9, lo = 1e9; for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0, 0.5]) { const h = E.gr(a + x * sa, z * sl); hi = Math.max(hi, h); lo = Math.min(lo, h); }
    if (hi - lo > 0.05) { g.box(a, lo - 0.12, 0, sa * 0.82, hi - lo + 0.13, sl * 0.88, c, { low: [c[0] * 0.7, c[1] * 0.7, c[2] * 0.68] }); }
    else g.box(a, lo - 0.12, 0, sa * 0.8, hi - lo + 0.13, sl * 0.86, c);
    g.box(a, hi, 0, sa, 0.06, sl, ALU2); E.low = Math.min(E.low === undefined ? 1e9 : E.low, lo); return hi + 0.06;
  };
  const lampsAt = (g, E, u, l, r, step, deep) => { for (let k = 0; k < 5; k++) { const a = E.mid + (k - 2) * step; g.lamp(a, u, l, r, k, E.lo ? 8 : 14, deep); E.lamps.push([a, u, l - 0.1, k]); } };
  // a flat board by its corners as its reader sees them: lower left, lower right, upper right, upper left
  const pane = (g, A, B, C, D, n, cell) => { const a = g.vert(A, n, WHITE, cell.u0, cell.v0, 1), b = g.vert(B, n, WHITE, cell.u1, cell.v0, 1), c = g.vert(C, n, WHITE, cell.u1, cell.v1, 1), d = g.vert(D, n, WHITE, cell.u0, cell.v1, 1); g.tri(a, b, c); g.tri(a, c, d); };
  const chain = (g, at, n, r, c) => { let p = at(0); for (let k = 1; k <= n; k++) { const q = at(k / n); g.tube(p, q, r, c, 3); p = q; } };   // a rope along the curve at(0..1)
  // a photocell on its tripod, or the mirror across the road from it
  const tripod = (g, E, l, sd) => { const a = E.out(0, l, 0.44, sd), h = Math.max(1.0, E.gr(a, l) + 0.95); if (!E.clear(a, l, 0.3)) return; if (E.gr(a, l) < DROP) { g.tube([a, h, l], [a, -0.3, l], 0.04, ALU2, 4); g.tube([a, -0.24, l], [a - sd * 0.75, -0.24, l], 0.04, ALU2, 4); } else if (E.gr(a, l) < -1.2) g.tube([a, h, l], [a, E.min(a, l, 0.2) - 0.1, l], 0.04, ALU2, 4); else for (const f of [0.5, 2.6, 4.7]) { const x = a + Math.cos(f) * 0.38, z = l + Math.sin(f) * 0.38; g.tube([a, h, l], [x, E.gr(x, z) - 0.03, z], 0.022, ALU2, 3); }
    g.box(a, h - 0.02, l, 0.24, 0.2, 0.17, sd < 0 ? DARK2 : ALU, { bot: true }); g.box(a - sd * 0.13, h + 0.02, l, 0.02, 0.12, 0.11, sd < 0 ? RED : WHITE); };
  // a low cloth panel in a tube frame just behind the barrier, along the road from l0 to l1, facing it
  const low = (g, E, sd, l0, l1, cell) => {
    const a0 = E.out(0, l0, 0.34, sd), a1 = E.out(0, l1, 0.34, sd), h = 0.98, up0 = E.lo ? -0.06 : 0.1, y0 = E.gr(a0, l0) + up0, y1 = E.gr(a1, l1) + up0; if (Math.min(y0, y1) < -0.9 || ![0, 0.5, 1].every(t => E.clear(mix(a0, a1, t), mix(l0, l1, t), 0.05))) return;   // (behind a wall over a drop nobody would see it)
    const p = (l, y, d) => [mix(a0, a1, (l - l0) / (l1 - l0)) - sd * d, y, l], lf = sd > 0 ? [l1, y1] : [l0, y0], rt = sd > 0 ? [l0, y0] : [l1, y1];
    pane(g, p(lf[0], lf[1], 0.03), p(rt[0], rt[1], 0.03), p(rt[0], rt[1] + h, 0.03), p(lf[0], lf[1] + h, 0.03), [-sd, 0, 0], cell);
    if (E.lo) return; g.quad(p(l0, y0, -0.01), p(l1, y1, -0.01), p(l1, y1 + h, -0.01), p(l0, y0 + h, -0.01), [sd, 0, 0], CONC2);
    g.tube(p(l0, y0 + h, 0), p(l1, y1 + h, 0), 0.028, ALU2); g.tube(p(l0, y0, 0), p(l1, y1, 0), 0.028, ALU2); for (const [l, y] of [[l0, y0], [l1, y1]]) { g.tube(p(l, y - 0.14, 0), p(l, y + h, 0), 0.028, ALU2); g.tube(p(l, y - 0.06, 0.24), p(l, y - 0.06, -0.42), 0.028, ALU2); g.tube(p(l, y + h * 0.7, 0), p(l, y - 0.06, -0.42), 0.022, ALU2); }
  };
  // the start lamps in one dark panel, its lower edge at p, its face at zp
  const panel = (g, E, p, zp, w = 5.6, H = 1.12) => { const m = E.mid, x0 = m - w / 2, x1 = m + w / 2; g.box(m, p, zp + 0.13, w, H, 0.26, CASE, { bot: true, top: CASE2, bare: true }); for (const [u, v, c] of [[p, p + 0.05, ALU2], [p + 0.05, p + H - 0.05, CASE], [p + H - 0.05, p + H, ALU2]]) g.quad([x0, u, zp], [x1, u, zp], [x1, v, zp], [x0, v, zp], [0, 0, -1], c); lampsAt(g, E, p + H / 2, zp - 0.02, 0.35, 1.04, 0.15); };   // the lamps' case

  // the cloth over the road: its half-width, clear of the legs where the road is narrow
  const half = (E) => Math.min(6.4, -E.aL - 0.5, E.aR - 0.5);
  // ---------------------------------------------------------------- a checkpoint on a road: two round poles held by guy ropes, the cloth between them on ropes
  // a stay's peg: outwards (o), along the road where the ground falls away or rises there (a), else short ones: s, outwards, or t, along the road. The first that is clear
  // of every part of the road; none (-): the pole stands on its weights alone. STAY: where a building by the pole leaves room for that one only (tests/table.test.js looks for it);
  // two letters: the one before the line and the one after it (katu 1R: the arch's rope after the line would go through the timing hut)
  const STAY = { balea: { '5R': 'a' }, chamarel: { '2L': 'a', '4R': 't' }, izoard: { '2L': 'a-' }, katu: { '1R': 'a-', '3R': 't' }, sacalobra: { '2R': 'a' }, savusavu: { '5R': 'a' }, tapini: { '3L': 'a' }, vaoala: { '2R': 'a', '3R': 'a' } };
  const NEAR = { balea: '5R', canaries: '0L', hakone: '0R', kanaba: '1L 2L 4R', savusavu: '5R', sosnova: '0R', tianmen: '3L 4L', vaoala: '3R' };   // the pole close behind the barrier, before the eaves of a building, the foot of a cut bank or another part of the track
  // where the line itself is no place for the legs: l0 = metres on from the line, r = the tube's radius, aL, aR = the left and the right leg (an arch's: at least so far out)
  // (Zürich: the traffic lights of a crossing stand there; the Canaries: between two flags; Trebević: the line is in a bend, its inside is within a car's reach; Bathurst, Biķernieki, Kågeröd: the officials' desk and chairs right behind the barrier; Koror: spectators right behind the leg; Pembrey: the catch fence farther out than elsewhere)
  const SPOT = { zurich: { 0: { l0: -1.5 } }, canaries: { 1: { l0: -0.85, r: 0.8 } }, trebevic: { 1: { l0: 1.5, aL: -16, aR: 17.6 } }, bathurst: { 0: { aL: -12.1 } }, bikernieki: { 0: { aL: -10.6 } }, kagerod: { 0: { aR: 10.6 } }, koror: { 1: { r: 0.6 } }, pembrey: { 0: { aL: -12.9 } } };
  const near = (T, f, sd) => (NEAR[T.def.id] || '').split(' ').includes(f.k + (sd < 0 ? 'L' : 'R'));
  const stay = (E, sd, z) => { const h = (STAY[E.id] || {})[E.k + (sd < 0 ? 'L' : 'R')]; return h && h[z > 0 ? h.length - 1 : 0]; };
  const peg = (E, a, sd, z, b) => {
    if (E.edge[sd]) return [a + sd * 0.9, z * 2.1, E.edge[sd].y];
    const at = { o: () => [a + sd * 2.3, z * 1.8], a: () => [E.out(a + sd * 0.1, z * 3.4, 0.12), z * 3.4], s: () => [a + sd * 0.9, z * 1.2], t: () => [E.out(a + sd * 0.1, z * 2.2, 0.12), z * 2.2] };
    const y0 = E.gr(...at.o()), h = stay(E, sd, z);
    for (const c of h || (y0 > b + 1.2 || y0 < b - 2.6 || E.bank(sd) ? 'ats' : 'oast')) { if (c === '-') return null; const [x, w] = at[c](); if (E.clear(x, w, 0.1)) return [x, w, E.gr(x, w)]; }
    return null;
  };
  const cloth = (g, E) => {
    const lo = E.lo, L = E.aR - E.aL, S = clamp(0.03 * L, 0.45, 0.85), c0 = half(E), H = 2.2, hc = 4.38 + H + S, hp = hc + 0.16, dip = (a) => { const t = (a - E.aL) / L; return S * 4 * t * (1 - t); };
    for (const a of [E.aL, E.aR]) { const sd = a < 0 ? -1 : 1, b = foot(g, E, a, 0.66, 0.66);
      g.tube([a, b, 0], [a, hp, 0], 0.1, ALU, lo ? 5 : 8, 0.08); g.box(a, hp - 0.01, 0, 0.2, 0.05, 0.2, ALU2); if (!lo) g.tube([a, b, 0], [a, b + 0.55, 0], 0.15, STEEL2, 8);   // the pole in its socket
      for (const z of [-1, 1]) { g.box(a + sd * 0.04, b, z * 0.42, 0.52, 0.36, 0.34, CONC2, { rot: 0.1 * z * sd, low: CONC });
        const pg = peg(E, a, sd, z, b); if (!pg) continue; const [x, w, y] = pg;
        const d = [x - a, y - hp + 0.15, w]; g.tube([a, hp - 0.15, 0], [x, y, w], 0.02, ROPE, 3); if (lo) continue;
        g.box(x, y - 0.12, w, 0.08, 0.34, 0.08, STEEL2); for (const [s0, s1, c] of [[0.8, 0.86, RED], [0.86, 0.92, WHITE]]) g.tube([a + d[0] * s0, hp - 0.15 + d[1] * s0, d[2] * s0], [a + d[0] * s1, hp - 0.15 + d[1] * s1, d[2] * s1], 0.04, c, 3); } }
    const up = (h0) => (t) => { const a = mix(E.aL, E.aR, t); return [a, h0 - dip(a), 0]; }, u1 = hc - 0.05, u0 = u1 - H, sag = (s) => dip(mix(-c0, c0, s));
    chain(g, up(hc), lo ? 4 : 12, 0.022, ROPE);
    g.cloth(-c0, c0, u0, u1, 0, -1, E.cell, lo ? 6 : 28, lo ? 1 : 3, 0.12, E.i, sag); g.cloth(-c0, c0, u0, u1, 0.04, 1, E.cell, lo ? 6 : 28, 1, 0.12, E.i, sag);   // (its back: the same waves, or it comes through the front)
    for (const sd of [-1, 1]) { const a = sd < 0 ? E.aL : E.aR, y = u0 - dip(sd * c0); if (Math.abs(a) > c0 + 0.3) { g.tube([sd * c0, y + 0.03, 0], [a, y + 0.3, 0], 0.02, ROPE, 3); if (!lo) g.tube([sd * c0, y + H - 0.04, 0], [sd * c0, y + 0.03, 0], 0.03, ALU2, 4); } }
    const c = E.at['l' + E.k]; for (const sd of [-1, 1]) { for (const [l0, l1] of [[-3.1, -0.8], [0.8, 3.1]]) low(g, E, sd, l0, l1, c); if (!lo) tripod(g, E, 0, sd); }
    const m = dip(3); E.sh.push(['box', E.aL, 0, 0.17, hp], ['box', E.aR, 0, 0.17, hp], ['cloth', -c0, c0, u0 - m, u1 - m]);
  };
  cloth.cells = (f) => [{ key: f.k, W: Math.round(200 * half(f)), H: 220, q: 0.8, k: f.k - 2, paint: PAINT.cp }, { key: 'l' + f.k, W: 230, H: 98, q: 0.9, k: f.k - 2, paint: PAINT.low }];

  const X3 = [1, 0, 0], Y3 = [0, 1, 0], Z3 = [0, 0, 1];
  const plate = (g, a0, a1, u0, u1, zf, cell) => { g.cloth(a0, a1, u0, u1, zf, -1, cell, 1, 1, 0); g.box((a0 + a1) / 2, u0 - 0.02, zf + 0.05, a1 - a0 + 0.08, u1 - u0 + 0.04, 0.08, STEEL2, { top: STEEL, bot: true }); };   // the name on a metal board
  const ALL = [[0], [1], [2], [3]];
  // ---------------------------------------------------------------- a road's start: a grey lattice portal on weighted feet, the five lamps in a case before its beam, START on a long board over them
  const NAME = [4.4, 6.4, 8.6];   // that board: its half-width, its lower and its upper edge. Its letters are 1.5 m high, a little higher than on the cloth before: they are read from the far end of the grid
  const portal = (g, E) => {
    const W = 0.56, h = W / 2, y0 = 5.7, yT = y0 + W, lo = E.lo, c = STEEL, c2 = STEEL2;
    for (const a of [E.aL, E.aR]) { const sd = a < 0 ? -1 : 1, b = foot(g, E, a, 1.0, 1.7);
      g.truss([a, b, 0], Y3, yT - b, X3, Z3, W, W, 0.036, lo ? 1.9 : 0.86, lo ? [[2], [3]] : ALL, c, c2);
      for (const z of [-1, 1]) { g.box(a, b, z * (h + 0.32), 0.62, 0.46, 0.5, CONC2, { rot: 0.04 * z * sd, low: CONC, top: [0.74, 0.73, 0.7] });   // concrete weights on the plate
        if (lo) continue; const e = 2.0, x = E.out(a + sd * 0.1, z * e, 0.17), f = E.gr(x, z * e), m = E.min(x, z * e, 0.17); if (!E.clear(x, z * e, 0.17) || Math.abs(f - b) > 1.6) continue; g.tube([a + sd * 0.1, b + 2.15, z * h], [x, f + 0.05, z * e], 0.032, c2); g.box(x, m - 0.08, z * e, 0.34, f - m + 0.12, 0.34, WOOD); }   // stays along the road, their feet on boards
      if (!lo) for (let t = b + 2.4; t < yT - 1; t += 2.4) for (const x of [-1, 1]) for (const z of [-1, 1]) if (z < 0 || x === sd) g.tube([a + x * h, t - 0.09, z * h], [a + x * h, t + 0.09, z * h], 0.06, c2);   // the joints of its pieces
      g.box(a, yT - 0.02, 0, W + 0.1, 0.05, W + 0.1, c2); }
    const L = E.aR - E.aL - W, x0 = E.aL + h; g.truss([x0, y0 + h, 0], X3, L, Y3, Z3, W, W, 0.036, lo ? 1.9 : 0.86, lo ? [[0]] : [[0], [2], [3]], c, c2);
    if (!lo) for (let t = 2.6; t < L - 1; t += 2.6) for (const z of [-1, 1]) g.tube([x0 + t - 0.1, yT, z * h], [x0 + t + 0.1, yT, z * h], 0.062, c2);
    if (!lo) for (const a of [-2.4, -0.8, 0.8, 2.4]) for (const u of [5.73, 6.23]) g.tube([a, u, -h - 0.1], [a, u, -h + 0.05], 0.04, c2);
    const [w, n0, n1] = NAME, zp = -h - 0.1; panel(g, E, 5.42, -h - 0.34); plate(g, -w, w, n0, n1, zp, E.cell);
    for (const t of lo ? [-0.7, 0.7] : [-0.86, -0.29, 0.29, 0.86]) { const a = w * t; g.tube([a, y0 + 0.5, zp + 0.14], [a, n1 - 0.12, zp + 0.14], 0.045, c2, lo ? 3 : 5); g.tube([a, yT, h], [a, mix(n0, n1, 0.68), zp + 0.16], 0.03, c2, 3); }   // its posts on the beam, each with a stay
    if (!lo) for (const sd of [-1, 1]) tripod(g, E, -1.35, sd);
    E.sh.push(['box', E.aL, 0, 0.26, yT], ['box', E.aR, 0, 0.26, yT], ['cloth', -2.8, 2.8, 5.44, 6.5], ['cloth', -w, w, n0, n1], ['beam', E.aL, E.aR, y0 + 0.06, W - 0.12, 0.26]);
  };
  portal.cells = (f) => [{ key: f.k, W: 200 * NAME[0], H: 100 * (NAME[2] - NAME[1]), q: 1.3, paint: PAINT.start }];
  // ---------------------------------------------------------------- a road's finish: a red inflatable arch, a tube sewn of short pieces (a seam draws it in), its feet weighted and tied down
  const corner = (r) => Math.min(1.1, r + 0.35);   // the arch's cut corner: less of it on a thin tube, whose leg stands closer to the barrier (the free height there)
  const arch = (g, E) => {
    const lo = E.lo, r = E.r, ch = corner(r), u = 4.6 + r, aL = E.aL, aR = E.aR, q = E.cell, SK = 1.0824; for (const sd of [-1, 1]) { shelf(g, E, sd, 2 * r + 0.6, -1.2); if (!lo) tripod(g, E, -r - 0.65, sd); }
    const low1 = (a) => E.min(a, 0, r) - 0.15, bL = low1(aL), bR = low1(aR);
    const ring = [], put = (a, y, wa, wu, s, t, seam) => ring.push([a, y, wa, wu, s, t, seam]), leg = (a, b, sd, dn) => { const n = lo ? 1 : 4, y1 = u - ch; for (let j = 0; j <= 2 * n; j++) { if (lo && j === 1) continue; const f = dn ? 1 - j / (2 * n) : j / (2 * n); put(a, mix(b, y1, f), sd, 0, 1, undefined, !(j % 2)); } };
    leg(aL, bL, -1); ring[ring.length - 1].splice(2, 3, -Math.cos(Math.PI / 8), Math.sin(Math.PI / 8), SK); put(aL + ch, u, -Math.sin(Math.PI / 8), Math.cos(Math.PI / 8), SK, 0, true);
    const n = lo ? 1 : Math.round((aR - aL - 2 * ch) / 1.3); for (let j = 1; j < 2 * n; j++) { if (lo) continue; put(mix(aL + ch, aR - ch, j / (2 * n)), u, 0, 1, 1, j / (2 * n), !(j % 2)); }
    put(aR - ch, u, Math.sin(Math.PI / 8), Math.cos(Math.PI / 8), SK, 1, true); const k0 = ring.length; leg(aR, bR, 1, true); ring[k0].splice(2, 3, Math.cos(Math.PI / 8), Math.sin(Math.PI / 8), SK);
    const D = Math.PI / 180, FR = lo ? [-35, 27, 90] : [-35, -10, 15, 40, 65, 90], BK = FR.map(f => 180 - f).reverse(), LW = lo ? [215, 270, 325] : [215, 242, 270, 298, 325], tex = (ph, back) => mix(q.v0, q.v1, back ? (215 - ph) / 125 : (ph + 35) / 125);
    const at = (R, ph) => { const s = Math.sin(ph * D), c = -Math.cos(ph * D), rr = r * (R[6] && !lo ? 0.955 : 1); return [[R[0] + R[2] * s * rr * R[4], R[1] + R[3] * s * rr * R[4], c * rr], [R[2] * s, R[3] * s, c]]; };
    for (let j = 0; j + 1 < ring.length; j++) { const A = ring[j], B = ring[j + 1], beam = A[5] !== undefined && B[5] !== undefined;
      for (const [P, side] of [[FR, 0], [BK, 1], [LW, 2]]) for (let k = 0; k + 1 < P.length; k++) { const id = []; for (const [R, ph] of [[A, P[k]], [B, P[k]], [B, P[k + 1]], [A, P[k + 1]]]) { const [p, m] = at(R, ph), sh = (R[6] && !lo ? 0.8 : 1) * (side === 2 ? 0.7 : 1), w = beam && side < 2; id.push(g.vert(p, m, w ? [sh, sh, sh] : [REDL[0] * sh, REDL[1] * sh, REDL[2] * sh], w ? mix(q.u0, q.u1, side ? 1 - R[5] : R[5]) : undefined, w ? tex(ph, side) : undefined, w ? 0.95 : 0.7)); } g.tri(id[0], id[1], id[2]); g.tri(id[0], id[2], id[3]); } }
    for (const [a, sd] of [[aL, -1], [aR, 1]]) for (const z of [-1, 1]) { const d = z * (r + 0.17), m = E.min(a, d, 0.2); g.box(a, m - 0.05, d, 0.95 * r, E.gr(a, d) - m + 0.41, 0.4, SAND, { rot: 0.07 * z, top: [0.56, 0.57, 0.59] }); if (lo) continue;   // bags of ballast on the skirt, a rope to a peg
      const w = z * (E.edge[sd] ? 2.25 : 3.3), x = E.out(a, w, 0.12), y = E.gr(x, w); if (stay(E, sd, z) === '-' || !E.clear(x, w, 0.12)) continue; g.tube([a, 3.7, z * r * 0.97], [x, y, w], 0.022, ROPE, 3); g.box(x, y - 0.12, w, 0.08, 0.32, 0.08, STEEL2); g.box(a, 3.62, z * r * 0.98, 0.3, 0.2, 0.04, REDL); }
    if (!lo) { const z = r + 1, x = E.out(aR + 0.3, z, 0.31), y = E.gr(x, z); if (E.clear(x, z, 0.35)) { g.box(x, y, z, 0.62, 0.55, 0.5, [0.8, 0.62, 0.12], { top: [0.86, 0.7, 0.2] }); g.tube([x, y + 0.28, z - 0.2], [aR + 0.15, y + 0.3, r * 0.9], 0.13, CASE, 6); } }   // the blower
    E.low = Math.min(bL, bR); E.sh.push(['box', aL, 0, 1.8 * r, u], ['box', aR, 0, 1.8 * r, u], ['beam', aL + 0.6, aR - 0.6, u - 0.9 * r, 1.8 * r, 1.8 * r]);
  };
  arch.cells = (f) => { const W = Math.round((f.aR - f.aL - 2 * corner(f.r)) * 100); return [{ key: f.k, W, H: Math.round(218 * f.r), q: Math.min(0.85, 2040 / W), paint: PAINT.arch }]; };
  // ---------------------------------------------------------------- a circuit: a steel lattice bridge over the whole track, its board on it, the lamps under its middle
  const tower = (g, E, a, d, y1) => {   // one leg: a steel lattice on a concrete footing, or on the pit wall; slim where there is little room
    const sd = a < 0 ? -1 : 1, on = E.wall === sd, sl = E.near(sd), w = on || sl ? 0.44 : 0.8, e = sl ? 0.16 : 0.7, lo = E.lo, b = on ? -0.3 : Math.min(E.gr(a, 0), E.gr(a, -0.6), E.gr(a, 0.6)), f = on ? b : b + 0.34; E.low = Math.min(E.low === undefined ? 1e9 : E.low, b);
    if (!on) { g.box(a, b - 0.25, 0, w + e, 0.55, d + 0.74, CONC, { top: CONC2 }); g.box(a, b + 0.3, 0, w + Math.min(e, 0.25), 0.05, d + 0.34, STEEL2); }
    g.truss([a, f, 0], Y3, y1 - f, X3, Z3, w, d, 0.06, lo ? 2 : 1.05, lo ? [[2], [3]] : ALL, STEEL, STEEL2, 0.075);
  };
  const span = (f) => Math.min(6.5, f.aR - (f.mid || 0) - 0.7, (f.mid || 0) - f.aL - 0.7);   // half the bridge's board
  const bridge = (g, E) => {
    const y0 = 6.4, H = 1.34, D = 1.1, yT = y0 + H, lo = E.lo, x0 = E.aL, m = E.mid, c0 = span(E), zf = D / 2 + 0.08, p0 = y0 - 1.2, zp = -zf - 0.1; for (const a of [E.aL, E.aR]) tower(g, E, a, 0.96, yT);
    g.truss([x0, y0 + H / 2, 0], X3, E.aR - x0, Y3, Z3, H, D, 0.065, lo ? 2.4 : 1.2, lo ? [[0]] : [[0], [2], [3, m - c0 - x0, m + c0 - x0]], STEEL, STEEL2, 0.075); plate(g, m - c0, m + c0, y0 + 0.06, y0 + 1.28, -zf, E.cell);
    for (const a of [-2.2, 0, 2.2]) g.tube([m + a, y0 + 0.3, zp + 0.16], [m + a, p0 + 0.9, zp + 0.16], 0.045, STEEL2); panel(g, E, p0, zp);   // the lamps' case hangs under the board
    E.sh.push(['box', E.aL, 0, 0.4, yT], ['box', E.aR, 0, 0.4, yT], ['beam', E.aL, E.aR, y0 + 0.1, 1.1, 0.7]);
  };
  bridge.cells = (f) => { const W = Math.round(200 * span(f)); return [{ key: f.k, W, H: 122, q: Math.min(1.5, 2040 / W), paint: PAINT.gate }]; };

  const shade = (E) => {   // the coarse copy for the shadow alone: posts, the beam, the cloth
    const g = kit(E.F, 0, 0), b = E.low === undefined ? -0.4 : E.low;
    for (const s of E.sh) if (s[0] === 'box') g.box(s[1], b, s[2], s[3], s[4] - b, s[3], DARK, { bot: true }); else if (s[0] === 'beam') g.box((s[1] + s[2]) / 2, s[3], 0, s[2] - s[1], s[4], s[5], DARK, { bot: true }); else g.quad([s[1], s[3], s[5] || 0], [s[2], s[3], s[5] || 0], [s[2], s[4], s[5] || 0], [s[1], s[4], s[5] || 0], [0, 0, 1], DARK);
    return g.geo();
  };

  // how far out a car can get at row j: the barrier's line, on a bank without one the soft limit (T.hill) and the room the bank keeps before a thing (tools/*-hribi.mjs)
  const edgeAt = (T, j, sd) => { const h = T.hill, q = sd < 0 ? 0 : 1; return (sd < 0 ? T.bl[j] : T.br[j]) + (h && h.on[q][j] ? h.lim[q][j] + 0.62 : 0); };
  // a frame's own axes (a across, l along) against the road's rows: the drawn ground between two rows, the barrier's line
  const place = (T, i, l0 = 0) => { const ix = (j) => T.open ? clamp(j, 0, T.N - 1) : ((j % T.N) + T.N) % T.N, k0 = Math.floor(l0 / T.ds);   // at the track's point i, or l0 m on from it
    const F = { x: T.px[i] + T.tx[i] * l0, y: mix(T.hy[ix(i + k0)], T.hy[ix(i + k0 + 1)], l0 / T.ds - k0), z: T.pz[i] + T.tz[i] * l0, nx: T.nx[i], nz: T.nz[i], tx: T.tx[i], tz: T.tz[i] };
    const row = (j, a, l) => { const x = F.x + F.nx * a + F.tx * l - T.px[j], z = F.z + F.nz * a + F.tz * l - T.pz[j]; return [x * T.tx[j] + z * T.tz[j], x * T.nx[j] + z * T.nz[j]]; };
    const gr = (O, a, l) => { const sd = a < 0 ? -1 : 1; let k = Math.floor(l / T.ds); for (let n = 0; n < 6; n++) { if (row(ix(i + k), a, l)[0] < 0 && i + k > (T.open ? 0 : -1e9)) k--; else if (row(ix(i + k + 1), a, l)[0] >= 0 && i + k + 1 < (T.open ? T.N - 1 : 1e9)) k++; else break; }
      const p = ix(i + k), q = ix(i + k + 1), P = row(p, a, l), Q = row(q, a, l), t = clamp(P[0] / Math.max(1e-6, P[0] - Q[0]), 0, 1); return mix(O.top(p, sd, Math.max(0, P[1] * sd)), O.top(q, sd, Math.max(0, Q[1] * sd)), t) - F.y; };
    const line = [-1, 1].map(sd => { const r = [], K = Math.ceil(7 / T.ds) + 1; for (let k = -K; k <= K; k++) { const j = ix(i + k), b = sd * edgeAt(T, j, sd), x = T.px[j] + T.nx[j] * b - F.x, z = T.pz[j] + T.nz[j] * b - F.z; r.push([x * F.tx + z * F.tz, Math.abs(x * F.nx + z * F.nz)]); } return r; });
    const bar = (sd, l) => { const r = line[sd < 0 ? 0 : 1]; for (let k = 1; k < r.length; k++) if (l <= r[k][0] || k === r.length - 1) { const [p, q] = [r[k - 1], r[k]]; return mix(p[1], q[1], clamp((l - p[0]) / Math.max(1e-6, q[0] - p[0]), 0, 1)); } };
    // a, or as far out as a thing of half-size r (along the road: rl) has to stand at l to stay behind the barrier
    const out = (a, l, r, sd = a < 0 ? -1 : 1, rl = r) => { let m = 0; for (const z of [-rl, -rl / 2, 0, rl / 2, rl]) m = Math.max(m, bar(sd, l + z)); return sd * Math.max(Math.abs(a), m + r + (rl === r ? 0.08 : 0)); };
    // is a thing of half-size r at (a, l) off every part of the road, this one and any other at its height? (inside a hairpin the line above folds, and a neighbouring leg is not in it)
    const clear = (O, a, l, r) => { const x = F.x + F.nx * a + F.tx * l, z = F.z + F.nz * a + F.tz * l, h = gr(O, a, l), y = F.y + (h < DROP ? -0.3 : h);   // (over a drop: on its shelf)
      for (let j = 0; j < T.N; j++) { const dx = x - T.px[j], dz = z - T.pz[j]; if (dx * dx + dz * dz > 1600 || Math.abs(dx * T.tx[j] + dz * T.tz[j]) > T.ds * 0.75 || y - T.hy[j] > 3.6 || y - T.hy[j] < -1.5) continue; const n = dx * T.nx[j] + dz * T.nz[j]; if (Math.abs(n) < edgeAt(T, j, n < 0 ? -1 : 1) + r - 0.05) return false; } return true; };
    return { F, gr, bar, out, clear }; };

  // the world's builder asks once; null: this track keeps its old frames. O: { tier, ring, alts, name, top(i, side, d): the drawn ground, absolute;
  // or what it is made of: at(i, side, d) | vp (the verge's rows [d, height over the road]) and ground(x, z) beyond them }
  // a slope or the wall of another leg of the road right behind the barrier: no room for a board on that side
  const bank = (E, T, i, sd) => { const bar = sd < 0 ? T.bl[i] : T.br[i]; if (E.gr(sd * (bar + 1.6), 0.6) > 1.1 || E.gr(sd * (bar + 3.6), 0.6) > 1.6) return true;
    const o = sd * (bar + 2.4), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = T.hy[i] + 2;
    for (let j = 0; j < T.N; j++) { if (T.hy[j] < y || Math.abs(j - i) * T.ds < 40) continue; const dx = x - T.px[j], dz = z - T.pz[j], r = (dx * T.nx[j] + dz * T.nz[j] < 0 ? T.bl[j] : T.br[j]) + 2.4; if (dx * dx + dz * dz < r * r) return true; } return false; };

  const on = (out, T, O) => {
    const d = T.def || {}; if (!d.id || KEEP[d.id] || d.test || d.pending) return null;
    if (O.tier === undefined) O.tier = World.api.LOD.tier;
    if (!O.top) { const row = typeof O.vp === 'function' ? O.vp : O.vp && ((i, sd) => O.vp[sd > 0 ? 1 : 0][i]), H = (i, sd, d) => O.ground(T.px[i] + T.nx[i] * sd * d, T.pz[i] + T.nz[i] * sd * d);
      const at = O.at || (row ? (i, sd, d) => { const p = row(i, sd); for (let k = 1; k < p.length; k++) if (d <= p[k][0]) return mix(p[k - 1][1], p[k][1], clamp((d - p[k - 1][0]) / (p[k][0] - p[k - 1][0] || 1), 0, 1)); return -9; } : () => -9);
      O.top = (i, sd, d) => { const v = at(i, sd, d); return v > -8 ? T.hy[i] + v : H(i, sd, d); }; }
    const tb = { O, fr: [], frame: (k, i, opt) => { tb.fr.push(Object.assign({ k, i }, opt)); } }; return (out.table = tb);
  };

  const finish = (o, T) => {
    const tb = o.table; if (!tb || !tb.fr.length) return;
    const { O } = tb, lo = O.tier === 0, ring = !!O.ring, LOOK = { portal, arch, cloth, bridge }, cells = [];
    for (const f of tb.fr) { const own = (SPOT[T.def.id] || {})[f.k] || {}; if (own.l0) f.l0 = own.l0; let p = place(T, f.i, f.l0); f.look = ring ? 'bridge' : ['portal', 'arch'][f.k] || 'cloth';
      if (ring) { const pit = T.pitAt ? T.pitAt(f.i * T.ds) : null;   // each leg of the bridge right behind its own barrier and the fence on it where the world has it farther out; not in the pit lane, and on the pit wall where the world puts it there
        for (const [q, sd] of [['aL', -1], ['aR', 1]]) { if (own[q]) { f[q] = own[q]; continue; } const sl = near(T, f, sd), a = p.out(0, 0, sl ? 0.42 : 1.2, sd, 0.9); if (f.wall !== sd && Math.abs(a) < Math.abs(f[q]) && p.clear(O, a, 0, sl ? 0.4 : 0.7) && !(pit && pit.sd === sd && Math.abs(Math.abs(a) - pit.o) < 4.3)) f[q] = a; } }
      else if (f.look === 'arch') { const most = near(T, f, -1) || near(T, f, 1) ? 0.5 : own.r || f.r || 0.95;   // its tube as thick as there is room for on both sides (the caller's r: at most so much)
        let ok = false;
        for (const [r, e] of [[0.95, 0.7], [0.95, 0.1], [0.8, 0.7], [0.8, 0.1], [0.6, 0.1], [0.5, 0.1]]) { if (ok || r > most) continue; f.r = r; f.l0 = own.l0 || -r - 0.2; p = place(T, f.i, f.l0); ok = true;
          for (const [q, sd] of [['aL', -1], ['aR', 1]]) { f[q] = p.out(own[q] || 0, 0, r + e, sd, r + 0.4); if (!p.clear(O, f[q], 0, r) || (e > 0.5 && Math.abs(p.gr(O, f[q] + sd * r, 0)) > 0.7)) ok = false; } } }   // right before the line: on it stand the worlds' flag poles
      else for (const [q, sd] of [['aL', -1], ['aR', 1]]) { if (f[q] !== undefined) continue; for (const r of near(T, f, sd) ? [0.5] : [0.95, 0.7, 0.5]) { f[q] = p.out(0, 0, r, sd, Math.min(1.7, r * r * 2)); if (p.clear(O, f[q], 0, 0.35)) break; } }
      f.p = p;   // (once: a world may hang its own supports on it)
      cells.push(...LOOK[f.look].cells(f)); } cells.sort((p, q) => q.H * q.q - p.H * p.q);
    const A = atlas(cells, O, lo); o.ownTex.push(A.t); let said = lang();
    const lampC = [0, 1, 2, 3, 4].map(() => new THREE.Color(0x2a0606)), U = { uTbLamp: { value: lampC }, uTbMin: { value: 0.8 }, uTbAlu: { value: 0 }, uTbWet: { value: 0 }, uTbSnow: { value: 0 } }, mat = material(A.t, U), sm = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const LP = [], info = { ring, frames: 0, tris: 0, shadow: 0 };
    for (const f of tb.fr) { const i = f.i, F = f.p.F, edge = {}, gr = (a, l) => { const s = edge[a < 0 ? -1 : 1], d = Math.abs(a); return s && Math.abs(l) <= s.l && d >= s.a0 && d <= s.a1 ? s.y : f.p.gr(O, a, l); };
      const E = { F, i, k: f.k, lo, ring, r: f.r, aL: f.aL, aR: f.aR, wall: f.wall || 0, near: (sd) => near(T, f, sd), wd: f.wd, mid: f.mid || 0, cell: A.at[f.k], at: A.at, gr, min: (a, l, r) => { let m = 1e9; for (const x of [-r, 0, r]) for (const z of [-r, 0, r]) m = Math.min(m, gr(a + x, l + z)); return m; }, out: f.p.out, bar: f.p.bar, clear: (a, l, r) => f.p.clear(O, a, l, r), id: T.def.id, edge, lamps: [], sh: [] }; E.bank = (sd) => bank(E, T, i, sd);
      const g = kit(F, A.wu, A.wv); LOOK[f.look](g, E); const mesh = new THREE.Mesh(g.geo(), mat); f.mesh = mesh; f.low = E.low; mesh.matrixAutoUpdate = false; mesh.castShadow = false; mesh.receiveShadow = true; o.root.add(mesh);
      const s = new THREE.Mesh(shade(E), sm); s.castShadow = true; s.receiveShadow = false; s.visible = false; s.matrixAutoUpdate = false; o.root.add(s); if (o.shadowLo) o.shadowLo.push([s, mesh]);
      const W = (p) => ({ x: F.x + F.nx * p[0] + F.tx * p[2], y: F.y + p[1], z: F.z + F.nz * p[0] + F.tz * p[2] });
      for (const p of E.lamps) LP.push(Object.assign(W(p), { k: p[3], gy: F.y + 0.05 }));
      info.frames++; info.tris += g.tris(); info.shadow += s.geometry.index.count / 3; }
    if (LP.length) o.dyn.lights = lampC.map(c => ({ material: { color: c } }));   // (js/render.js sets their colours: the shader reads the same objects)
    const prev = o.nightK; o.nightK = (k) => { if (prev) prev(k); U.uTbMin.value = 0.8 - 0.06 * k; U.uTbAlu.value = Math.min(0.55, 1.4 * k); };
    // the lamps' glow and their long streaks on a wet road, called by js/render.js once a frame between its other lights
    tb.glow = (glows, streaks, wk, todK, cam) => { if (said !== lang()) { said = lang(); A.draw(); A.t.needsUpdate = true; } const cx = cam.vcx || 0, cz = cam.vcz || 0; U.uTbWet.value = wk || 0; U.uTbSnow.value = o.seasonKey === 'winter' && !o.noSnow ? 1 : 0;
      const near = (p, r) => { const x = p.x - cx, z = p.z - cz; return x * x + z * z < r * r; };
      for (const p of LP) { const c = lampC[p.k]; if (Math.max(c.r, c.g, c.b) < 0.5 || !near(p, 170)) continue; glows.add(p.x, p.y, p.z, 2.6, c.r, c.g, c.b, 0.34 + 0.4 * todK); if (wk) streaks.add(p.x, p.gy, p.z, c.r, c.g, c.b, 0.42 * wk, 0.9, 12, p.k * 0.13); } };
    o.tableInfo = info;
  };
  World.table = { on, finish };
})();
