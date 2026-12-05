/* =========================================================================
   WORLD — the layered road edge by the land beside it (Realizem, plastni rob ceste: docs/realizem.md, »Plastni rob ceste«).
   On an open road (def.open) of a real track the ground does not run green from the asphalt's edge: a strip of gravel (the shoulder,
   bankina), on wooded land a ditch (jarek) dark with damp soil and fallen leaves and the edge of the woods with bushes (grmovje) behind
   it, on grass and fields a mown strip (pokošen pas) lighter than the meadow beyond it, by the houses only the shoulder, on rock and bare
   land a shoulder of crushed stone. What the land is comes from the track's own data, as tools/proga/proga.py wrote it (def.lc: ESA
   WorldCover 2021 with OpenStreetMap's lakes and the slope; classes 0 grass and fields, 1 forest, 2 shrubs, 3 built-up, 4 rock,
   5 water, 6 snow, 7 bare), 16 m cells: nothing is invented where the track has no such data (those tracks are listed in the doc).
   On by default as the user chose it (5. 12., option C: the shoulder, the mown strip, the ditch and the bushes); ?rob=0 turns it off,
   ?rob=a (the shoulder and the mown strip) and ?rob=b (also the ditch) to compare; frozen tracks (test, pending) and closed circuits stay as they are.
   Cost: the strips one mesh (one draw call), the bushes another (one draw call); the vertices counted in o.robInfo. Nothing is driven
   on: the strips lie on the ground (the world's groundH) outside the asphalt, on the verge only (Track.surface 2, 3 or 5: grass, the gravel beside an open road, makadam), inside the barriers.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined') return;
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  // Matej's choice of 5. 12. (Odločitve, v2-rob-l-z): C, the layers and the bushes, on by default; ?rob=0 off, ?rob=a|b the lighter ones to compare
  const mode = () => { try { const m = /[?&]rob=([0abc])\b/.exec(location.search); return m ? (m[1] === '0' ? null : m[1]) : 'c'; } catch (e) { return 'c'; } };
  const hh = (a, b) => { const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return t - Math.floor(t); };
  // def.lc's run-length code (as World's nrPrep reads it)
  function decode(L) {
    const lc = new Uint8Array(L.nx * L.nz);
    for (let p = 0, k = 0; k < lc.length;) {
      const v = A64.indexOf(L.rle[p++]); let n = (v & 15) + 1;
      if ((v & 15) === 15) { let e; do { e = A64.indexOf(L.rle[p++]); n += e; } while (e === 63); }
      lc.fill(v >> 4, k, Math.min(lc.length, k + n)); k += n;
    }
    return (x, z) => { const i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? -1 : lc[j * L.nx + i]; };
  }
  /* the layers by land class: [from, to] metres outside the asphalt's edge, colour (RGB 0-1); g: bushes [from, to, every m, colour] */
  const GRAVEL = [0.56, 0.54, 0.5], STONE = [0.66, 0.64, 0.6], MOWN = [0.4, 0.52, 0.24], DRY = [0.6, 0.58, 0.38], DITCH = [0.3, 0.27, 0.2];
  const TYPE = {
    0: { name: 'travnik', bank: [0, 0.6, GRAVEL], mown: [0.6, 2.8, MOWN] },
    1: { name: 'gozd', bank: [0, 0.5, GRAVEL], ditch: [0.5, 1.7, DITCH], g: [2.2, 4.5, 2.6, [0.16, 0.26, 0.1]] },
    2: { name: 'grmovje', bank: [0, 0.5, GRAVEL], mown: [0.5, 1.4, DRY], g: [1.8, 4.0, 1.9, [0.3, 0.34, 0.16]] },
    3: { name: 'naselje', bank: [0, 0.4, [0.6, 0.59, 0.57]] },
    4: { name: 'skala', bank: [0, 0.8, STONE] },
    7: { name: 'golo', bank: [0, 0.8, STONE] },
  };
  function build(o, T, m) {
    const def = T.def, info = { mode: m, n: 0, verts: 0, bushes: 0, by: {} };
    o.robInfo = info;
    if (!def || !/^[l-z]/.test(def.id || '') || def.test || def.pending || !def.open || !def.lc || !o.root) return info;   // (the tracks L–Ž only: the others have their own task)
    const lcAt = decode(def.lc), gH = o.groundH, q = {}, step = 3;
    const P = [], C = [], I = [];   // the strips: positions, colours, indices
    const BP = [], BC = [];         // the bushes (non-indexed triangles)
    const wAt = (i) => (T.wAt ? T.wAt(i) : T.w);
    const bridge = (s) => (def.bridges || []).some(b => s >= b[0] - 4 && s <= b[1] + 4);
    // one row of quads along a side: the points at d0 and d1 from the centre line at the stations s, s + step (one segment)
    const pt = (i, side, d) => { const x = T.px[i] + T.nx[i] * d * side, z = T.pz[i] + T.nz[i] * d * side; return [x, (gH ? gH(x, z) : T.hy ? T.hy[i] : 0) + 0.035, z]; };
    const onGrass = (x, z, i) => { const s = T.surface(T.query(x, z, i, q)); return s === 2 || s === 3 || s === 5; };   // (beside an open road the verge is driven as gravel, 3, or makadam, 5)
    const quad = (a, b, c, d, col, k) => {
      const n = P.length / 3;
      for (const p of [a, b, c, d]) { P.push(p[0], p[1], p[2]); const v = 0.92 + 0.16 * hh(p[0] * 0.7 + k, p[2] * 0.7); C.push(col[0] * v, col[1] * v, col[2] * v); }
      I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
    };
    const bush = (x, y, z, r, h, col, seed) => {   // a low clump: an octahedron squashed, its top lighter
      const v = [[x - r, y, z], [x + r, y, z], [x, y, z - r], [x, y, z + r]], top = [x + (seed - 0.5) * r * 0.3, y + h, z], bot = [x, y - 0.1, z];
      const ring = [v[0], v[2], v[1], v[3]], lt = [col[0] * 1.25, col[1] * 1.25, col[2] * 1.2];
      for (let k = 0; k < 4; k++) { const p = ring[k], q2 = ring[(k + 1) % 4];
        for (const t of [top, q2, p]) { BP.push(t[0], t[1], t[2]); const c = t === top ? lt : col; BC.push(c[0], c[1], c[2]); }
        for (const t of [bot, p, q2]) { BP.push(t[0], t[1], t[2]); BC.push(col[0] * 0.7, col[1] * 0.7, col[2] * 0.7); } }
    };
    for (let s = 0; s + step < T.len; s += step) {
      if (bridge(s) || bridge(s + step)) continue;
      const i = T.idx(s), j = T.idx(s + step);
      for (const side of [-1, 1]) {
        const w = wAt(i), mid = pt(i, side, w + 3), cls = lcAt(mid[0], mid[2]), ty = TYPE[cls];
        if (!ty) continue;
        const bar = T.br ? (side > 0 ? T.br[i] : (T.bl ? T.bl[i] : 99)) : 99, lim = bar - w - 0.3;
        if (!onGrass(mid[0], mid[2], i) && !onGrass(pt(i, side, w + 1)[0], pt(i, side, w + 1)[2], i)) continue;
        info.by[ty.name] = (info.by[ty.name] || 0) + step;   // (metres of the side by the land)
        const rows = [ty.bank];
        if (ty.mown) rows.push(ty.mown);
        if (ty.ditch && m !== 'a') rows.push(ty.ditch);
        for (const r of rows) {
          const d0 = Math.min(r[0], lim), d1 = Math.min(r[1], lim); if (d1 - d0 < 0.15) continue;
          const wj = wAt(j);
          quad(pt(i, side, w + d0), pt(j, side, wj + d0), pt(i, side, w + d1), pt(j, side, wj + d1), r[2], r[0]);
        }
        if (ty.g && m === 'c') {
          const g = ty.g, every = g[2];
          if (hh(s * 0.37, side * 11.3) < step / every) {
            const d = g[0] + (g[1] - g[0]) * hh(s, side * 3.1);
            if (d < lim) { const p = pt(i, side, w + d), u = hh(p[0], p[2]);
              if (onGrass(p[0], p[2], i)) { bush(p[0], p[1] - 0.05, p[2], 0.6 + 0.6 * u, 0.5 + 0.7 * hh(p[2], p[0]), g[3].map(c => c * (0.85 + 0.3 * u)), u); info.bushes++; } }
          }
        }
      }
    }
    const grp = new THREE.Group(); grp.name = 'rob'; o.root.add(grp);
    if (I.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      geo.setIndex(I); geo.computeVertexNormals();
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const me = new THREE.Mesh(geo, mat); me.receiveShadow = true; me.matrixAutoUpdate = false; me.updateMatrix(); grp.add(me);
      info.n++; info.verts += P.length / 3;
    }
    if (BP.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(BC, 3));
      geo.computeVertexNormals();
      const me = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); me.castShadow = false; me.receiveShadow = true;
      me.matrixAutoUpdate = false; me.updateMatrix(); grp.add(me); info.n++; info.verts += BP.length / 3;
    }
    return info;
  }
  World.rob = (o, T) => { const m = mode(); return m ? build(o, T, m) : null; };
  World.rob.build = build; World.rob.TYPE = TYPE; World.rob.decode = decode;
})();
