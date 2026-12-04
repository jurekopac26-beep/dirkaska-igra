/* The hedges and the walls beside the tracks, from OpenStreetMap (the user's choice of 4. 12. 2026, »realizem-zivice: vse«; docs/realizem.md:
   only what the sources show). The rows are js/data/zivice.js (tools/cesta/zivice.py): the ways with barrier=hedge, barrier=wall and
   barrier=dry_stone_wall within 60 m of a track's centre line and off its road, laid on the game's line by a fit of the map's roads.
   Drawn: each row as straight pieces of at most 4 m, one instance of a unit shape each, one InstancedMesh (one draw call, one material) per
   kind and area of 250 m (the areas out of the camera's view are not drawn): a hedge, a dry stone wall, a wall, a brick wall, a concrete wall. Each piece stands on o.groundH at its middle and reaches
   down past the lower of its two ends (a slope does not lift it off the ground); its colour varies a little per piece (a seeded hash, no
   random draw: a seeded race runs as before). No collision: the rows are beyond the road's edge (1.5 m; 4 m on a circuit), where the cars
   have the game's own verges and barriers.
   Assumed (OSM gives the line and the kind, rarely more): the height where OSM has none (height=, 0.3-4 m, is used where it is given) and
   the thickness: a hedge 1.5 m high and 0.9 m thick, a dry stone wall 1.0 by 0.6, a wall 1.2 by 0.35, a brick wall 1.6 by 0.25, a concrete
   wall 1.4 by 0.25; the colours (a hedge's green, a field stone's grey-brown, a brick's red, a concrete's grey).
   Not drawn: the tracks without a place on the Earth (Bathurst, Killarney, Pikes Peak G), the tracks frozen (test: true, pending: true; no
   rows), a track whose map does not lie on its line (tools/cesta/zivice.py says which), fences, noise barriers, retaining walls.
   The look, for the user's choice (?zivice= in the address): 1 (the default) plain pieces; 2 shaped: a hedge's top rounded and its sides a
   little uneven, a wall with a coping on top; 3 as 2 with the height uneven along a row (a clipped hedge, a wall's stones); 0 none (for the
   images before and after).
   Data: (c) OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«). */
(function () {
  if (typeof World === 'undefined' || !World.cesta || typeof THREE === 'undefined') return;
  const root = typeof window !== 'undefined' ? window : globalThis;
  const LOOK = (() => { try { const v = new URLSearchParams(location.search).get('zivice'); return v === '0' ? 0 : v === '2' ? 2 : v === '3' ? 3 : 1; } catch (_) { return 1; } })();
  //            height, thickness, colour,   colour spread
  const KIND = [[1.5, 0.9, 0x3d5a2c, 0.16], [1.0, 0.6, 0x857d6e, 0.12], [1.2, 0.35, 0x958f83, 0.08], [1.6, 0.25, 0x8e4f3c, 0.08], [1.4, 0.25, 0xa3a097, 0.05]];
  const SEG = 4, MAX = 6000, AREA = 250;   // (a piece's longest; the pieces on a track at most; the side of an area drawn as one (m))

  // the unit shapes (1 long on x, 1 high from y 0, 1 thick on z), per kind and look
  const GEO = new Map();
  function shape(kind) {
    const k = kind + ':' + LOOK; let g = GEO.get(k); if (g) return g;
    if (LOOK === 1) { g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); }
    else if (kind === 0) {   // a hedge: a prism of 8 sides, its top half rounded, a little wider at the foot
      const sh = new THREE.Shape(), P = [[-0.5, 0], [0.5, 0], [0.5, 0.55], [0.42, 0.8], [0.25, 0.95], [0, 1], [-0.25, 0.95], [-0.42, 0.8], [-0.5, 0.55]];
      sh.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) sh.lineTo(P[i][0], P[i][1]);
      g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2);   // (the profile across, the length on x)
      g = g.toNonIndexed(); g.computeVertexNormals();
    } else {                 // a wall with a coping: the body and a cap 10 % wider, the top 12 %
      const a = new THREE.BoxGeometry(1, 0.88, 1); a.translate(0, 0.44, 0);
      const b = new THREE.BoxGeometry(1, 0.12, 1.1); b.translate(0, 0.94, 0);
      g = merge([a, b]);
    }
    GEO.set(k, g); return g;
  }
  function merge(L) {
    const pos = [], nor = [], idx = []; let base = 0;
    for (const g of L) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
      for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base); base += p.count; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  }
  const hash = (a, b) => { let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

  function build(o, T) {
    const D = root.ZIVICE, rows = D && T && T.def && D[T.def.id];
    if (!rows || !rows.length || LOOK === 0 || !o || !o.root || typeof o.groundH !== 'function' || T.def.test || T.def.pending) return;
    const per = KIND.map(() => []);   // [x, y, z, yaw, length, height, thickness, shade]
    let n = 0;
    for (const [kind, h0, P] of rows) {
      const K = KIND[kind]; if (!K) continue; const H = h0 > 0 ? h0 : K[0];
      for (let i = 0; i + 3 < P.length && n < MAX; i += 2) {
        const ax = P[i], az = P[i + 1], bx = P[i + 2], bz = P[i + 3], L = Math.hypot(bx - ax, bz - az); if (L < 0.2) continue;
        const m = Math.max(1, Math.ceil(L / SEG)), yaw = -Math.atan2(bz - az, bx - ax);
        for (let j = 0; j < m && n < MAX; j++, n++) {
          const x0 = ax + (bx - ax) * j / m, z0 = az + (bz - az) * j / m, x1 = ax + (bx - ax) * (j + 1) / m, z1 = az + (bz - az) * (j + 1) / m;
          const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, ym = o.groundH(xm, zm), lo = Math.min(o.groundH(x0, z0), o.groundH(x1, z1), ym) - 0.15;
          const r = hash(Math.round(xm * 4), Math.round(zm * 4)), hh = LOOK === 3 ? H * (0.9 + 0.2 * r) : H;
          per[kind].push([xm, lo, zm, yaw, L / m + (kind === 0 ? 0.15 : 0.02), hh + (ym - lo), K[1] * (LOOK >= 2 && kind === 0 ? 0.9 + 0.2 * hash(Math.round(zm * 4), Math.round(xm * 4)) : 1), r]);
        }
      }
    }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
    let meshes = 0;
    per.forEach((L, kind) => {
      if (!L.length) return; const K = KIND[kind], base = shape(kind);
      const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      // one mesh per area of AREA metres, its own bounding sphere on a shape that shares the unit shape's buffers: the camera's frustum
      // leaves out the areas behind and beside it (r128 culls an instanced mesh by its shape's sphere, which the unit shape's would be)
      const cell = new Map();
      for (const e of L) { const k = Math.floor(e[0] / AREA) + ',' + Math.floor(e[2] / AREA); let c = cell.get(k); if (!c) cell.set(k, c = []); c.push(e); }
      for (const A of cell.values()) {
        const g = new THREE.BufferGeometry(); for (const a in base.attributes) g.setAttribute(a, base.attributes[a]); if (base.index) g.setIndex(base.index);
        const im = new THREE.InstancedMesh(g, mat, A.length); im.name = 'zivice' + kind;
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        A.forEach((e, i) => {
          Q.setFromAxisAngle(Y, e[3]); V.set(e[0], e[1], e[2]); S.set(e[4], e[5], e[6]); M.compose(V, Q, S); im.setMatrixAt(i, M);
          C.setHex(K[2]); const f = 1 + K[3] * (e[7] * 2 - 1); C.r *= f; C.g *= f * (kind === 0 ? 1 + 0.06 * (e[7] - 0.5) : 1); C.b *= f; im.setColorAt(i, C);
          x0 = Math.min(x0, e[0]); x1 = Math.max(x1, e[0]); y0 = Math.min(y0, e[1]); y1 = Math.max(y1, e[1] + e[5]); z0 = Math.min(z0, e[2]); z1 = Math.max(z1, e[2]);
        });
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + SEG);
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.receiveShadow = true; o.root.add(im); meshes++;
      }
    });
    o.zivice = n; o.ziviceMeshes = meshes;
  }

  const prev = World.cesta.finish;
  World.cesta.finish = function (o, tex, T) { const r = prev.apply(this, arguments); try { build(o, T); } catch (e) { if (typeof console !== 'undefined') console.warn('zivice', e); } return r; };
  World.zivice = { build, KIND, LOOK };
})();
