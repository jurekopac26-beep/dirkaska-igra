// The snow patches on the road, drawn (P8, card 83; docs/dez-sneg.md, »Zasnežene krpe«). Where they lie and their grip: Core.snkrpPlan (js/core.js,
// Race.snp: only in a race in the snow, winter with rain); here the white of them and the cars' tracks in it, which stay for the whole race.
//  - a strip of mesh over the road along each patch, in pieces of ROWS rows (only the ones in view are drawn), each with a picture of its own
//    (RGBA: the snow's shade and how much of the road it hides; ROW m along the road a row, about 0.08 m across it a texel)
//  - every wheel on the ground presses its track into the picture (step, every drawn frame, all the cars, also the ones out of view): grey packed
//    snow, darker with each pass, a light edge beside it; nothing ever clears it. A new race (attachRace: also a restart) starts on fresh snow.
//    Only the pieces a wheel touched are sent to the card again, each at most every EVERY-th frame
// Nothing is made on a race without patches. Render calls attach(race, scene) and step(race, scene).
(function (root) {
  'use strict';
  const ROWS = 256, ROW = 0.25, EVERY = 3, OVER = 0.25, LIFT = 0.045;   // (OVER: the snow reaches this far past the road's edge, m; LIFT: over the road, m)
  const SNOW = [250, 252, 255], PACK = 0.8, LOW = 104, HALF = 0.13, JUMP = 12;   // (PACK: what a pass leaves of the shade; LOW: the darkest, 0..255; HALF: half a tyre's track, m; JUMP: a longer step in a frame is no driving, m)
  let G = null;   // the patches of the race drawn: { race, S, grp, P: pieces, at: row by row's piece, last: the cars' wheels }
  const hash = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // the road at s metres: between two samples
  function spot(T, s, o) { const f = s / T.ds, i = Math.min(T.N - 2, Math.floor(f)), t = f - i, L = (a) => a[i] + (a[i + 1] - a[i]) * t; o.x = L(T.px); o.z = L(T.pz); o.nx = L(T.nx); o.nz = L(T.nz); o.y = T.hasElev && T.hy ? L(T.hy) : 0; o.w = T.wAt(i) + (T.wAt(i + 1) - T.wAt(i)) * t; return o; }
  function picture(T, S, s0, cols, half) {   // fresh snow: a little uneven, its ends ragged, its edges along the road too
    const a = new Uint8Array(ROWS * cols * 4), o = {};
    for (let r = 0; r < ROWS; r++) {
      const s = s0 + r * ROW, f = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f))), t = f - i, k = S.k[i] + (S.k[i + 1] - S.k[i]) * t; spot(T, Math.min(s, (T.N - 2) * T.ds), o);
      for (let c = 0; c < cols; c++) {
        const d = ((c + 0.5) / cols * 2 - 1) * half, big = noise(s * 0.5 + 31, d * 0.5 + 77), mid = noise(s * 1.7 + 9, d * 2.3 + 5), fine = hash(r + Math.round(s0) * 7, c);
        const lit = 0.88 + 0.08 * big + 0.05 * mid + 0.03 * (fine - 0.5), q = (r * cols + c) * 4;
        a[q] = Math.min(255, SNOW[0] * lit); a[q + 1] = Math.min(255, SNOW[1] * lit); a[q + 2] = Math.min(255, SNOW[2] * (lit + 0.01));
        const end = sm(0, 0.25, k * 1.25 - 0.55 * (0.65 * big + 0.35 * mid)), edge = 1 - sm(o.w - 0.15, o.w + OVER, Math.abs(d) + 0.25 * (mid - 0.5));
        a[q + 3] = Math.round(255 * 0.97 * end * edge);
      }
    }
    return a;
  }
  function build(race, scene) {
    const THREE = root.THREE, T = race.track, S = race.snp, grp = new THREE.Group(), P = [], bk = { dy: 0, sl: 0 }, o = {}; grp.name = 'sneg-krpe'; grp.matrixAutoUpdate = false;
    const len = ROWS * ROW, VX = 7, end = (T.N - 2) * T.ds;
    for (const [i0, i1] of S.runs) for (let s0 = i0 * T.ds; s0 < Math.min(end, i1 * T.ds); s0 += len - ROW) {   // (a row shared with the next piece: no seam)
      const s1 = Math.min(end, i1 * T.ds, s0 + len - ROW), n = Math.max(1, Math.ceil((s1 - s0) / Math.max(1, T.ds))); let half = 0; if (s1 - s0 < 0.5) break;
      for (let j = 0; j <= n; j++) half = Math.max(half, spot(T, s0 + (s1 - s0) * j / n, o).w + OVER);
      const cols = half > 6 ? 256 : 128, pos = [], nor = [], uv = [], idx = [];
      for (let j = 0; j <= n; j++) {
        const s = s0 + (s1 - s0) * j / n; spot(T, s, o);
        for (let v = 0; v < VX; v++) {
          const u = v / (VX - 1), d = (u * 2 - 1) * half; let y = o.y + LIFT; if (T.bank) y += T.bankAt(s, Math.max(-o.w, Math.min(o.w, d)), bk).dy;
          pos.push(o.x + o.nx * d, y, o.z + o.nz * d); nor.push(0, 1, 0); uv.push(u, ((s - s0) / ROW + 0.5) / ROWS);
          if (j < n && v < VX - 1) { const a = j * VX + v, c = a + VX; idx.push(a, a + 1, c, a + 1, c + 1, c); }
        }
      }
      const g = new THREE.BufferGeometry(), A = (k, a, z) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); A('position', pos, 3); A('normal', nor, 3); A('uv', uv, 2); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
      const px = picture(T, S, s0, cols, half), t = new THREE.DataTexture(px, cols, ROWS, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
      m.name = 'sneg-krpe'; m.receiveShadow = true; m.renderOrder = 2.5; m.matrixAutoUpdate = false; grp.add(m); P.push({ s0, s1, half, cols, px, t, dirty: false, sent: 0 });
    }
    scene.add(grp); return { race, S, grp, P, last: new Map(), n: 0, marks: 0 };
  }
  function drop() { if (!G) return; if (G.grp.parent) G.grp.parent.remove(G.grp); for (const m of G.grp.children) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } G = null; }
  // a wheel's track between two rows of a piece, the last one in (r0 not, r1 in), its middle going from d0 to d1
  function press(p, r0, r1, d0, d1) {
    const n = Math.abs(r1 - r0), w = HALF / (2 * p.half) * p.cols;
    for (let j = 1; j <= n; j++) {
      const r = r0 + (r1 > r0 ? j : -j); if (r < 0 || r >= ROWS) continue;
      const x = (d0 + (d1 - d0) * j / n + p.half) / (2 * p.half) * p.cols - 0.5;
      for (let c = Math.max(0, Math.ceil(x - w - 1.5)); c <= Math.min(p.cols - 1, x + w + 1.5); c++) {
        const q = (r * p.cols + c) * 4, e = Math.abs(c - x), a = p.px;
        if (e <= w + 0.5) { const f = 1 - (1 - PACK) * Math.min(1, w + 0.5 - e + 0.25) * (0.85 + 0.3 * hash(r, c)); if (a[q] > LOW) { a[q] *= f; a[q + 1] *= f * 1.002; a[q + 2] *= f * 1.012; } }
        else if (a[q] > 205) { a[q] = a[q + 1] = 255; a[q + 2] = 255; }   // (the snow pushed up beside it)
      }
      G.marks++;
    }
    p.dirty = true;
  }
  const _w = [];
  function wheels(c) { const M = c.m, tw = M.wid * 0.43, ch = Math.cos(c.h), sh = Math.sin(c.h); let n = 0; for (const lx of [-M.b, M.a]) for (const lz of [-tw, tw]) { _w[n++] = c.x + ch * lx - sh * lz; _w[n++] = c.z + sh * lx + ch * lz; } return _w; }
  function tread(c, T, S) {
    const s = c.q.i * T.ds; let near = false; for (const r of S.runs) if (s > r[0] * T.ds - 12 && s < r[1] * T.ds + 12) { near = true; break; }
    if (!near || c.air || c.inPit || !c.m) { G.last.delete(c); return; }
    const W = wheels(c); let L = G.last.get(c), fresh = !L; if (!L) G.last.set(c, L = new Float64Array(8));
    for (let k = 0; k < 4; k++) {
      const x = W[k * 2], z = W[k * 2 + 1]; let i = c.q.i, a = 0, d = 0;   // along the road and across it: by the nearest sample
      for (let g = 0; g < 3; g++) { const X = x - T.px[i], Z = z - T.pz[i]; a = X * T.tx[i] + Z * T.tz[i]; d = X * T.nx[i] + Z * T.nz[i]; const j = Math.max(0, Math.min(T.N - 1, i + Math.round(a / T.ds))); if (j === i) break; i = j; }
      const sw = i * T.ds + a, s0 = L[k * 2], d0 = L[k * 2 + 1];
      if (fresh || Math.abs(sw - s0) > JUMP || Math.abs(d - d0) > JUMP / 2) { L[k * 2] = sw; L[k * 2 + 1] = d; continue; }
      if (Math.abs(sw - s0) < ROW) continue;   // (the next row not reached yet)
      for (const p of G.P) {
        if (Math.max(sw, s0) < p.s0 - ROW || Math.min(sw, s0) > p.s1 + 2 * ROW) continue;
        const r0 = Math.floor((s0 - p.s0) / ROW), r1 = Math.floor((sw - p.s0) / ROW); if (r0 !== r1 && Math.min(Math.abs(d), Math.abs(d0)) < p.half + 0.3) press(p, r0, r1, d0, d);
      }
      L[k * 2] = sw; L[k * 2 + 1] = d;
    }
  }
  function attach(race, scene) { drop(); if (race && race.snp && root.THREE && scene) G = build(race, scene); }
  function step(race, scene) {
    if (!G && race && race.snp) attach(race, scene);   // (the snow came during a winter race that began dry)
    if (!G || G.race !== race) return;
    if (G.grp.parent !== scene) scene.add(G.grp);   // (the world built again under the same race: the tracks stay)
    G.grp.visible = !!race.snp; if (!race.snp) return;
    G.n++; for (const c of race.cars) if (c.q && !c.out) tread(c, race.track, G.S);
    for (const p of G.P) if (p.dirty && G.n - p.sent >= EVERY) { p.t.needsUpdate = true; p.dirty = false; p.sent = G.n; }
  }
  const api = { attach, step, drop, get info() { return G ? { pieces: G.P.length, marks: G.marks, visible: G.grp.visible, P: G.P, runs: G.S.runs } : null; } };   // (info: the tests)
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SnegKrpe = api;
})(typeof window !== 'undefined' ? window : this);
