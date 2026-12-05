/* =========================================================================
   WORLD — plastni rob ceste (realizem, »rob«): the layers between the asphalt's edge and the land, by the land along each side of the
   road: a gravel shoulder (bankina), then a mown strip (meadow, fields, orchards), a mown strip and the shrub line (scrub, the forest's
   edge), or a ditch (only where OSM has a waterway=ditch / drain along the road); nothing in the built-up parts (their kerbs and
   pavements are other builders'). The land is the track's own OSM land use and ESA WorldCover grids (tools/<id>/lu.png, lc.png),
   classed every 10 m by tools/rob/rob.py into js/world-rob-data.js (ROB_DATA). One mesh a track (+1 draw), vertex colours, laid on
   the world's own ground (out.groundH; at least the road's height there, its banking as Track.bankAt) between the road's edge and the barriers (T.bl / T.br); nothing driven on, no physics.
   Option c (Matej's choice, 5. 12. 2026: the layers of b and the shrubs) is built by default on the tracks a–k (by id) of ROB_DATA;
   the URL picks another for comparison, on every track of ROB_DATA (?rob=a|b|c: a: the shoulder only; b: the shoulder and the layer;
   c: as b, wider and taller, the shrub line ~1.1 m), or none (?rob=0).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || typeof ROB_DATA === 'undefined') return;
  let V = null; try { V = new URLSearchParams(location.search).get('rob'); } catch (e) { /* no URL */ }
  const ALL = V !== null; if (!ALL) V = 'c';   // (by default: c, on the tracks a–k only)
  const OPT = {   // bw: the shoulder; m: the mown strip; sw, sh: the shrub band's width and height; dw, dd: the ditch's width and depth
    a: { bw: 0.7, only: true },
    b: { bw: 0.6, m: 2.0, mg: 0.9, sw: 1.4, sh: 0.7, dw: 0.8, dd: 0.45 },
    c: { bw: 0.9, m: 3.0, mg: 1.2, sw: 2.0, sh: 1.1, dw: 1.1, dd: 0.6 },
  }[V];
  if (!OPT) return;
  const API = World.api;
  const GRAV = [0.56, 0.53, 0.47], MOWN = [0.44, 0.52, 0.27], GRASS = [0.38, 0.46, 0.24], SHRUB = [0.22, 0.32, 0.15], MUD = [0.3, 0.31, 0.21];
  const EARTH = [0.5, 0.44, 0.34], CONC = [0.62, 0.61, 0.58], ROCK = [0.46, 0.45, 0.43];   // makadam, beton, skala (the last two its own grey, a little of the land's)
  /* the layer's colour from the land's own (the terrain's vertex colour there): the mown strip a little lighter, the shrubs and the
     ditch's floor darker and (the shrubs) greener; the gravel its own */
  const mix = (A, g, f) => [A[0] * (1 - f) + g[0] * 0.72 * f, A[1] * (1 - f) + g[1] * 0.72 * f, A[2] * (1 - f) + g[2] * 0.72 * f];
  const tint = (K, g) => K === GRAV ? mix(K, g, 0.25) : K === CONC ? K : K === EARTH ? mix(K, g, 0.6) : K === ROCK ? mix(K, g, 0.3) : K === MOWN ? [g[0] * 0.8, g[1] * 0.8, g[2] * 0.7] : K === GRASS ? [g[0] * 0.72, g[1] * 0.72, g[2] * 0.68]
    : K === SHRUB ? [g[0] * 0.42, g[1] * 0.52, g[2] * 0.36] : [g[0] * 0.5, g[1] * 0.5, g[2] * 0.45];   // (the ground's texture darkens its vertex colours: ~0.72)
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  /* a class's profile: six columns out from the asphalt's edge, [offset m, lift m, colour] */
  function profile(c, o) {
    const b = o.bw, P = (a) => a;
    if (c === 'b' || (o.only && c !== '-')) { const w = c === 'b' ? b * 1.6 : b; return P([[0, 0, GRAV], [w, 0, GRAV], [w, 0, GRAV], [w, 0, GRAV], [w, 0, GRAV], [w, 0, GRAV]]); }
    if (c === 'p') { const e = b + 0.05 + o.m; return P([[0, 0, GRAV], [b, 0, GRAV], [b + 0.05, 0, MOWN], [e, 0, MOWN], [e, 0, MOWN], [e, 0, MOWN]]); }
    if (c === 'g') { const e = b + 0.05 + o.mg; return P([[0, 0, GRAV], [b, 0, GRAV], [b + 0.05, 0, MOWN], [e, 0, GRASS], [e + o.sw * 0.4, o.sh, SHRUB], [e + o.sw, o.sh * 0.7, SHRUB]]); }
    if (c === 'm') { const e = b * 1.8; return P([[0, 0, EARTH], [e, 0, EARTH], [e + 0.6, 0, EARTH], [e + 0.65, 0, GRASS], [e + 0.65 + o.mg, 0, GRASS], [e + 0.65 + o.mg, 0, GRASS]]); }   // makadam: a wide earth shoulder
    if (c === 'c') return P([[0, 0, CONC], [0.25, -0.07, CONC], [0.5, 0, CONC], [0.55, 0.02, CONC], [0.6, 0, GRASS], [0.6, 0, GRASS]]);   // beton: a gutter under the wall
    if (c === 'k') { const e = b * 0.7; return P([[0, 0, GRAV], [e, 0, GRAV], [e + 0.1, 0.15, ROCK], [e + 0.8, 0.3, ROCK], [e + 1.6, 0.22, ROCK], [e + 2.4, 0, ROCK]]); }   // skala: gravel, then rubble against the rock
    if (c === 'j') { const e = b + 0.3; return P([[0, 0, GRAV], [b, 0, GRAV], [e, 0, GRASS], [e + o.dw, -o.dd, MUD], [e + o.dw + 0.4, -o.dd, MUD], [e + 2 * o.dw + 0.4, 0, GRASS]]); }
    return null;
  }

  /* the terrain's own colour near (x, z): the vertex colours of the ground's meshes (out.ground: a mesh or a group of tiles) averaged in
     10 m cells, the next cells' when a cell has none; none at all: null (the layers then left out, the shoulder only) */
  function groundCol(out) {
    const G = out.ground, M = new Map(), v = new THREE.Vector3();
    if (G && G.isObject3D) { G.updateMatrixWorld(true); G.traverse(o => { const g = o.isMesh && o.geometry, P = g && g.attributes.position, C = g && g.attributes.color; if (!P || !C) return;
      for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld); const key = (Math.floor(v.x / 10) + 32768) * 65536 + Math.floor(v.z / 10) + 32768; let a = M.get(key); if (!a) M.set(key, a = [0, 0, 0, 0]); a[0] += C.getX(k); a[1] += C.getY(k); a[2] += C.getZ(k); a[3]++; } }); }
    if (!M.size) return null;
    return (x, z) => { const cx = Math.floor(x / 10) + 32768, cz = Math.floor(z / 10) + 32768;
      for (let r = 0; r <= 3; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; const a = M.get((cx + dx) * 65536 + cz + dz); if (a) return [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; }
      return null; };
  }

  function build(T, out, R) {
    const N = T.N, nk = R.L.length, XZ = R.xz, near = new Int32Array(N);
    // each sample of the track: the nearest point of the data (a window moving on from the last; farther than 25 m: no data, no layer)
    for (let i = 0, k0 = -1; i < N; i++) { let best = 1e18, bk = -1; const a = k0 < 0 ? 0 : Math.max(0, k0 - 4), b = k0 < 0 ? nk : Math.min(nk, k0 + 12);
      for (let k = a; k < b; k++) { const dx = XZ[2 * k] - T.px[i], dz = XZ[2 * k + 1] - T.pz[i], d = dx * dx + dz * dz; if (d < best) { best = d; bk = k; } }
      if (best > 625 && k0 >= 0) { k0 = -1; i--; continue; }   // (lost: search the whole line again)
      near[i] = best <= 625 ? bk : -1; if (best <= 625) k0 = bk; }
    /* the samples the mesh is built on (the data is per 10 m): one at most every ~6 m, and every one where the road turns by more than
       ~0.1 rad since the last kept (a hairpin keeps its curve: the chord never cuts into the asphalt by more than a few cm) */
    const I = [0];
    for (let i = 1, l = 0; i < N; i++) { const a = I[I.length - 1], ds = Math.hypot(T.px[i] - T.px[a], T.pz[i] - T.pz[a]), dt = Math.acos(Math.max(-1, Math.min(1, T.nx[i] * T.nx[a] + T.nz[i] * T.nz[a])));
      if (ds >= 6 || dt >= 0.1 || i === N - 1 || near[i] !== near[i - 1] && (near[i] < 0 || near[i - 1] < 0)) I.push(i); }
    const M = I.length;
    const GC = groundCol(out), COLS = 6, pos = new Float32Array(M * 2 * COLS * 3), col = new Float32Array(M * 2 * COLS * 3), idx = [], live = new Uint8Array(M * 2), OF = new Float32Array(M * 2 * COLS * 2);
    for (let sd = 0; sd < 2; sd++) {
      const S = sd ? R.R : R.L, sg = sd ? 1 : -1;
      for (let m = 0; m < M; m++) { const i = I[m];
        const k = near[i], w = T.wAt(i) + (T.walk ? T.walk[sd][i] : 0), bar = sd ? T.br[i] : T.bl[i];
        const gc = GC && GC(T.px[i] + T.nx[i] * sg * (w + 3), T.pz[i] + T.nz[i] * sg * (w + 3));
        let P = k < 0 ? null : profile(gc ? S[k] : (S[k] === '-' ? '-' : 'b'), gc ? OPT : { bw: OPT.bw, only: true }); const room = (bar > 0 && isFinite(bar) ? bar : 1e9) - w - 0.15;
        if (P && room < 0.3) P = null;
        const base = (sd * M + m) * COLS, q = hash(i, sd) - 0.5;
        live[sd * M + m] = P ? 1 : 0;
        for (let c = 0; c < COLS; c++) {
          const pc = P ? P[c] : [0, 0, GRAV], off = Math.min(pc[0], Math.max(0, room)), d = w + off;
          const x = T.px[i] + T.nx[i] * sg * d, z = T.pz[i] + T.nz[i] * sg * d;
          const bk = T.bank ? T.bank[i] : 0, yr = T.hy[i] - (bk > 0 ? bk * Math.max(-T.w, Math.min(T.w + 6, sg * d * T.bankSide[i])) : 0);
          const y = (c === 0 ? yr + 0.02 : Math.max(yr + 0.03, out.groundH(x, z) + 0.06)) + pc[1], v = (base + c) * 3;
          const K = tint(pc[2], (GC && GC(x, z)) || gc || [0.4, 0.48, 0.25]), t = 1 + q * (pc[2] === GRAV || pc[2] === CONC ? 0.08 : 0.12);
          OF[(base + c) * 2] = d; OF[(base + c) * 2 + 1] = pc[1];
          pos[v] = x; pos[v + 1] = y; pos[v + 2] = z; col[v] = K[0] * t; col[v + 1] = K[1] * t; col[v + 2] = K[2] * t;
        }
      }
      for (let m = 0; m < (T.open ? M - 1 : M); m++) {
        const n = (m + 1) % M; if (!live[sd * M + m] && !live[sd * M + n]) continue;
        const a = (sd * M + m) * COLS, b = (sd * M + n) * COLS;
        const flat = (e, c) => Math.abs(OF[(e + c + 1) * 2] - OF[(e + c) * 2]) < 1e-3 && Math.abs(OF[(e + c + 1) * 2 + 1] - OF[(e + c) * 2 + 1]) < 1e-3;
        for (let c = 0; c < COLS - 1; c++) if (flat(a, c) && flat(b, c)) continue; else if (sd) idx.push(a + c, b + c, a + c + 1, a + c + 1, b + c, b + c + 1); else idx.push(a + c, a + c + 1, b + c, a + c + 1, b + c + 1, b + c);
      }
    }
    if (!idx.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.name = 'robPlast';
    return mesh;
  }

  for (const id of Object.keys(ROB_DATA)) {
    if (!ALL && !/^[a-k]/.test(id)) continue;
    const orig = World.ext[id]; if (typeof orig !== 'function') continue;
    World.ext[id] = function (scene, tex, opts, api) {
      const out = orig.apply(this, arguments);
      try {
        const T = (api && api.T) || API.T;
        if (out && out.root && T && T.def && T.def.id === id && !T.def.test && !T.def.pending) {
          const mesh = build(T, out, ROB_DATA[id]); if (mesh) out.root.add(mesh);
        }
      } catch (e) { console.warn('rob', id, e); }
      return out;
    };
  }
})();
