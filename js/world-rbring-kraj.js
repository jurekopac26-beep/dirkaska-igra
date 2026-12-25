/* =====================================================================================================================================
   WORLD — Štajerska, Avstrija: the places beside the road within 60 m (docs/proge/rbring-raziskava.md), on the shared circuit builder
   (js/world-rbring.js: Styria's look's LK.extra wrapped; what is here is laid out first, so the trees and the crowds keep clear of it).
   Drawn, from OpenStreetMap (main API, 2026-11-28; metres, origin = the start line, x east, z south, js/geo.js's frame):
     the pond w144379693 (natural=water, 41 m from the track by Turn 2) as a flat water surface on its outline;
     the wayside shrine n7705622037 (historic=wayside_shrine, catholic; 34 m from the track before Turn 6) as the region's plastered
       pillar shrine under a small gabled roof, a niche towards the road, and the broadleaf tree beside it n7705622039 (natural=tree);
     the stream culverts' mouths (tunnel=yes / culvert: the Spielbergbach w144379682 out of the pond, two brooks w144379659, w144379662,
       the Schönbergbach w144540676) as concrete headwalls with the pipe's dark mouth;
     the underpasses' and the service tunnels' entrances (tunnel=yes, layer -1: the public road w118320673 under the start straight,
       2 lanes, maxheight 4; the road w118196515 under the last straight; the service ways w380480377 at Turn 2 and w380480405 before
       Turn 9), each end outside the fences: a concrete parapet over the opening, the two side walls of the ramp and the road going
       down into the dark (the user's choice, card "podvoz" option 1, 2026-12-23).
     the open brooks (waterway=stream without tunnel, main API 2026-12-23, tools/rbring/potoki.py: the Spielbergbach w144379675,
       w144379677 into and out of the pond, w144719752; the Schönbergbach w144540666; the brooks w144379669, w144379683, w144719745)
       as a narrow band of water between two darker banks on the ground, up to 75 m from the road, outside the fences only.
   Assumed (OSM has no sizes): the shrine 0.8 m square and 2.6 m high, white render, a grey shingle roof; the tree 11 m; the headwalls
     2.8 m wide, 0.4 m over the ground; the underpasses as wide as the roads that come to them (5.5 m and 3.8 m), the ramps 12 m long,
     the parapets 0.9 m (the ground model has no cutting: the ramp is the road darkening to black at the opening). The brooks 1.1 m of water
     and 0.65 m of bank on each side (OSM has no widths; the ground model has no bed: they lie on the meadow). Only on Styria (API.THEME 'rbring': the tracks that borrow its look keep theirs).
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.rbring;
  if (!LK) return;

  const POND = [-685.9, -434.4, -672.2, -440.7, -671.3, -438.6, -665.7, -426, -664.2, -422.2, -661.2, -409.2, -664.3, -402.9, -672.1, -404, -681.9, -410.5, -684.5, -417.5, -686, -430.5];
  const SHRINE = [-284.3, -520.3], TREE = [-284.3, -521.8], ROAD = [-290.9, -487.2];   // (the road's nearest point: the niche faces it)
  const MOUTHS = [[-642.9, -430.3, -568.5, -400.1], [-728.6, -540.2, -712.9, -604.1], [-723.8, -683.7, -724.6, -759.2], [-356.3, -695, -352.9, -635.6]];   // the mouth, the next point inside
  // the open brooks' lines (tools/rbring/potoki.py; OpenStreetMap, ODbL): w144379669, w144379675, w144379677, w144379683, w144540666, w144719745, w144719752
  const POTOKI = [[-724.3, -683.7, -705, -649.5, -713.2, -604.1], [-417.7, -179.2, -414.6, -171.7, -405.5, -167.9, -388.1, -151.8], [-692.1, -433.7, -686, -430.5, -665.7, -426, -642.9, -430.4], [-728.7, -540.1, -738, -517.4, -736.2, -493.2, -737.5, -473.9], [-356, -729.2, -357.9, -709.6, -357.6, -696], [-730.1, -782.5, -725.2, -759.3], [-710.2, -439.9, -699.4, -435.9]];
  // the underpasses' ends: the mouth, the next point outwards of the road that comes to it (js/world-rbring-obcestje.js's WAYS), that road's width
  const PODVOZI = [[-236.4, 45.6, -239.6, 30.3, 5.5], [-226.4, 81.5, -223.3, 91, 5.5], [-68, -402.4, -68.1, -407.5, 5.5], [-62.7, -324.7, -59.8, -278.4, 5.5],
    [-648.8, -523.7, -641.5, -528.4, 3.8], [-681.7, -488.7, -687.5, -482.5, 3.8], [326.6, -336, 314.5, -326.7, 3.8], [358.1, -371.5, 371.9, -383.9, 3.8]];

  const inPond = (x, z) => { let c = false; for (let k = 0, n = POND.length / 2, j = n - 1; k < n; j = k++) { const xi = POND[2 * k], zi = POND[2 * k + 1], xj = POND[2 * j], zj = POND[2 * j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };

  // No tree in the water (two stood in the Schönbergbach, 1048 and 1052 m on the left, one on the pond's north end, 924 m on the left).
  // An exclusion in the builder is asked before a tree's numbers are drawn, so one for the water reshuffled every tree after it, and a
  // tree fewer in the woods moves the glades of World.life (it counts the trees round each spot it tries). So the trees are taken out
  // last, after World.peopleSteps (the last to read the woods, finish in js/world.js), the way World.life cuts a glade: the instance scaled
  // to nothing and its record dropped; on Styria alone. In the water: within 1.2 m of a brook's line (the water and its banks) or
  // inside the pond's outline. The same for the trees on the public roads beyond ~70 m (LK.ceste of js/world-rbring-obcestje.js: x, z,
  // half width, every 4 m) and on the ways round the circuit (LK.poti: their whole lines, also where a way is not drawn), with 1.4 m of verge.
  const inWater = (x, z) => { if (inPond(x, z)) return true;
    for (const P of POTOKI) for (let k = 0; k + 3 < P.length; k += 2) { const dx = P[k + 2] - P[k], dz = P[k + 3] - P[k + 1], t = Math.max(0, Math.min(1, ((x - P[k]) * dx + (z - P[k + 1]) * dz) / (dx * dx + dz * dz || 1)));
      if (Math.hypot(x - P[k] - t * dx, z - P[k + 1] - t * dz) < 1.2) return true; }
    return false; };
  const onRoad = () => {   // (a hash of 16 m cells: the woods have thousands of trees)
    const H = new Map(), C = (LK.ceste || []).concat(LK.poti ? LK.poti() : []);
    for (let k = 0; k < C.length; k += 3) { const key = Math.floor(C[k] / 16) + ',' + Math.floor(C[k + 1] / 16); let L = H.get(key); if (!L) H.set(key, L = []); L.push(k); }
    return (x, z) => { const i = Math.floor(x / 16), j = Math.floor(z / 16);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const k of H.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(x - C[k], z - C[k + 1]) < C[k + 2] + 1.4) return true;
      return false; };
  };
  // (World.peopleSteps: the build calls it itself, in slices, and World.people runs it too)
  if (World.peopleSteps && World.woods) {
    const base1 = World.peopleSteps, ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
    World.peopleSteps = function* (o) {
      const r = yield* base1.call(this, o), T = World.api && World.api.T;
      if (o && o.root && T && T.def && T.def.id === 'rbring') { const W = World.woods(o), road = onRoad();
        for (const L of W.trees.values()) for (let q = 0; q < L.length; q += 4) { const im = L[q + 3]; if (!im || !(inWater(L[q], L[q + 1]) || road(L[q], L[q + 1]))) continue;
          im.setMatrixAt(L[q + 2], ZERO); im.instanceMatrix.needsUpdate = true; L[q + 3] = null; } }
      return r;
    };
  }

  /* The near trees (docs/proge/rbring-raziskava.md: spruce and beech): the camera behind the car passes them at 15-70 m, and there the
     spruce of three hexagonal tiers and the beech of two balls showed their edges. Styria's own near models, look A (docs/drevesa-a.md): a
     spruce of five drooping tiers, each turned and a little off the trunk's middle, a beech whose crown is four clumps of uneven size grown
     into one. The same height (1), the same reach, so the instances, the places and every random draw stay; the far ones are the shared ones */
  // (K358: a spruce's tier with drooping twigs, every other corner of its rim drawn in and up, the twigs' tips lighter than the gaps between
  // them; a beech's clump on the finer sphere (42 corners), its surface uneven in lumps with the light on them, so close by no large flat faces)
  LK.drevesa = function (kind) {
    if (kind > 1 || !A.AB || !A.aTrunk || !A.ICO1) return A.nrTreeGeo(kind);
    const b = new A.AB(), R = seeded(7300 + kind), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const tier = (x, y0, z, r, h, n, lo, hi, rot) => {
      const tip = b.v(x, y0 + h, z, 0, 1, 0, hi), inn = [x, y0 + h * 0.3, z], id = [];
      for (let k = 0; k < n; k++) { const out = k % 2 === 0, a = rot + (k + (R() - 0.5) * 0.4) / n * 6.2832, q = r * (out ? 0.94 + R() * 0.12 : 0.66 + R() * 0.08), c = Math.cos(a), s = Math.sin(a), u = out ? 1.25 : 0.62;
        id.push(b.v(x + c * q, y0 + (out ? -0.012 : 0.03), z + s * q, c * 0.72, 0.69, s * 0.72, sh(lo, u))); }
      for (let k = 0; k < n; k++) b.t(id[k], id[(k + 1) % n], tip, inn);
    };
    const clump = (x, y, z, r, sy, col, lo, hi, cut) => {
      const M = A.ICO1, ph = R() * 6.28, id = [], inn = [x, y, z];
      for (const v of M.V) {
        const e = Math.sin(v[0] * 5.3 + ph) * Math.sin(v[1] * 4.7 + ph * 1.7) * Math.sin(v[2] * 5.9 - ph), u = R() - 0.5, k = 1 + 0.14 * e + u * 0.26, t = v[1] * 0.5 + 0.5, nx = v[0] + (R() - 0.5) * 0.7, ny = v[1] / sy + 0.25 + (R() - 0.5) * 0.5, nz = v[2] + (R() - 0.5) * 0.7;
        const g = (lo + (hi - lo) * t * t) * (1 + 0.2 * e + 0.55 * u), l = Math.hypot(nx, ny, nz) || 1;
        id.push(b.v(x + v[0] * r * k, y + v[1] * r * sy * k, z + v[2] * r * k, nx / l, ny / l, nz / l, [col[0] * g * (1 + 0.1 * t), col[1] * g, col[2] * g * (1 - 0.18 * t)]));
      }
      for (const f of M.F) if (cut == null || M.V[f[0]][1] + M.V[f[1]][1] + M.V[f[2]][1] >= cut * 3) b.t(id[f[0]], id[f[1]], id[f[2]], inn);
    };
    if (kind === 0) {
      const sp = [0.1, 0.22, 0.14], tip = [0.17, 0.33, 0.2]; A.aTrunk(b, 0, -0.02, 0, 0.032, 0.32, 5, [0.3, 0.22, 0.15]);
      [[0.09, 0.3, 0.3], [0.23, 0.255, 0.28], [0.38, 0.205, 0.26], [0.53, 0.15, 0.25], [0.69, 0.09, 0.31]].forEach(([y, r, h], k) => tier((R() - 0.5) * 0.03, y, (R() - 0.5) * 0.03, r, h, k < 3 ? 12 : 8, sh(sp, 0.62 + k * 0.08), sh(tip, 1.05 + k * 0.06), R() * 6.28));
    } else {
      const be = [0.2, 0.35, 0.13]; A.aTrunk(b, 0, -0.02, 0, 0.04, 0.8, 5, [0.42, 0.4, 0.36]);
      [[-0.01, 0.67, 0, 0.27, 1.05, 0.62, 1.32], [0.11, 0.58, 0.06, 0.215, 0.95, 0.6, 1.26], [-0.12, 0.57, 0.05, 0.21, 0.95, 0.6, 1.25], [0.02, 0.55, -0.12, 0.21, 0.95, 0.58, 1.24],
        [0.14, 0.77, -0.07, 0.15, 0.9, 0.72, 1.42], [-0.13, 0.8, -0.03, 0.15, 0.9, 0.68, 1.36], [0.0, 0.79, 0.16, 0.145, 0.9, 0.74, 1.4]].forEach(([x, y, z, r, sy, lo, hi], k) => clump(x, y, z, r, sy, sh(be, 0.95 + R() * 0.12), lo, hi, k ? -0.35 : -0.6));
    }
    return b.geometry();
  };

  // (K358: the unmown grass of the meadows and the fences' foot, js/world-chase-bt17.js and -bt48.js: three slim leaning blades from one
  // root instead of a dark five-sided pyramid; lit as the ground they stand on, their foot in its colour. One draw of R, as the tuft it replaces)
  LK.sop = function (g, x, y, z, w, h, col, R) {
    const a0 = R() * 6.2832, lo = [col[0] * 0.86, col[1] * 0.88, col[2] * 0.84], hi = [col[0] * 1.06, col[1] * 1.06, col[2] * 1.02], N = [0, 1, 0];
    for (let k = 0; k < 3; k++) {
      const a = a0 + k * 2.1 + Math.sin(a0 * 7 + k * 5) * 0.4, c = Math.cos(a), s = Math.sin(a), b = w * 0.24, e = h * (0.72 + 0.28 * Math.sin(a0 * 3 + k * 2.4)), px = x + c * w * 0.2, pz = z + s * w * 0.2, Y = y - 0.08;
      const T = [px + c * w * 0.62, Y + e, pz + s * w * 0.62], P = [0, 1, 2].map(q => { const u = a + q * 2.0944; return [px + Math.cos(u) * b, Y, pz + Math.sin(u) * b]; }), inn = [px + c * w * 0.15, Y + e * 0.25, pz + s * w * 0.15];
      for (let q = 0; q < 3; q++) g.triON(P[q], T, P[(q + 1) % 3], N, N, N, inn, lo, hi, lo);
    }
  };

  // (K358: no scrap of a kerb under 10 m drawn, single metres of paint standing by themselves; the drawing only, on Styria alone)
  Object.defineProperty(LK, 'kerbMin', { configurable: true, enumerable: true, get: () => A.THEME === 'rbring' ? 10 : 0 });

  // (K358: the ground as drawn never above the asphalt. The terrain's cells are 8 m wide: at the hairpin's inside edge (1265 m) a corner of
  // one came 6 cm through the road, a green wedge on it; and the verge's row by the barrier, lifted onto the rising ground, came through the
  // run-offs. So under the road and the run-offs the cells' corners are let down by what is missing, and that row under the run-off with
  // them; heights drawn only: Core's ground, the asphalt and its ends stay)
  const baseA = LK.after;
  LK.after = function (o) {
    if (baseA) baseA.call(this, o);
    if (A.THEME === 'rbring') { try { LK.podAsfaltSt = podAsfalt(o.root, o.gMat); } catch (e) { console.error('rbring-kraj (tla):', e); } }
  };
  function podAsfalt(root, gMat) {
    const T = TM, N = T.N, w = T.w, C = A.NRC, st = { celic: 0, roba: 0, najvec: 0 }, H = new Map(), key = (i, j) => i * 100003 + j, robovi = [];
    let x0 = null, z0 = null;
    root.traverse((m) => {
      if (m.material !== gMat) return;   // (the ground and the verges)
      const p = m.geometry && m.geometry.attributes.position; if (!p) return;
      const n = Math.round(Math.sqrt(p.count)), mreza = n * n === p.count && n > 2 && Math.abs(p.getX(1) - p.getX(0) - C) < 1e-3 && Math.abs(p.getZ(n) - p.getZ(0) - C) < 1e-3 && p.getZ(1) === p.getZ(0);
      if (!mreza) { robovi.push(p); return; }
      if (x0 === null) { x0 = p.getX(0); z0 = p.getZ(0); }
      for (let k = 0; k < p.count; k++) { const q = key(Math.round((p.getX(k) - x0) / C), Math.round((p.getZ(k) - z0) / C)); let L = H.get(q); if (!L) H.set(q, L = { y: p.getY(k), v: [] }); L.v.push(p, k); }
    });
    if (x0 === null) return st;
    const bk = (i, q) => A.nrBankY ? A.nrBankY(i, q) : 0, flag = (i, s) => (s > 0 ? T.gravR : T.gravL)[(i + N) % N], bar = (i, s) => s > 0 ? T.br[i] : T.bl[i], low = new Set();
    const pod = (i, q, d) => {   // the terrain under the point q m beside the sample i at least d m below the road's plane
      const x = T.px[i] + T.nx[i] * q, z = T.pz[i] + T.nz[i] * q, y = T.hy[i] + bk(i, q) - d, fx = (x - x0) / C, fz = (z - z0) / C, a = Math.floor(fx), b = Math.floor(fz), u = fx - a, v = fz - b;
      const V = u + v < 1 ? [H.get(key(a, b)), H.get(key(a + 1, b)), H.get(key(a, b + 1))] : [H.get(key(a + 1, b + 1)), H.get(key(a, b + 1)), H.get(key(a + 1, b))], W = u + v < 1 ? [1 - u - v, u, v] : [u + v - 1, 1 - u, 1 - v];
      if (!V[0] || !V[1] || !V[2]) return;
      const e = V[0].y * W[0] + V[1].y * W[1] + V[2].y * W[2] - y; if (e <= 0) return;
      const ww = W[0] * W[0] + W[1] * W[1] + W[2] * W[2];
      for (let k = 0; k < 3; k++) { const dy = e * W[k] / ww; if (dy > 1e-4) { V[k].y -= dy; V[k].d = (V[k].d || 0) + dy; low.add(V[k]); st.najvec = Math.max(st.najvec, V[k].d); } }
    };
    for (let i = 0; i < N; i++) {
      for (let k = -4; k <= 4; k++) pod(i, w * k / 4, 0.08);
      for (const s of [-1, 1]) { pod(i, s * (w + 0.8), 0.08); if (flag(i, s)) for (let q = w + 2; q < bar(i, s) - 0.5; q += 2) pod(i, s * q, 0.1); }
    }
    for (const L of low) for (let k = 0; k < L.v.length; k += 2) { L.v[k].setY(L.v[k + 1], L.y); L.v[k].needsUpdate = true; }
    st.celic = low.size;
    // the verge's rows under a run-off (rbVerge and its mown bands: every 3 m from 1.2 m past the road's edge, the last 0.4 m inside the barrier)
    const vrsta = new Map(), kk = (x, z) => Math.round(x * 20) + ',' + Math.round(z * 20);
    for (let i = 0; i < N; i++) for (const s of [-1, 1]) if (flag(i, s) && flag(i - 1, s) && flag(i + 1, s)) {
      const q2 = Math.max(w + 1.8, bar(i, s) - 0.4), Q = [q2]; for (let b = 1; b <= 6 && w + 1.2 + b * 3 < q2; b++) Q.push(w + 1.2 + b * 3);
      for (const q of Q) { const x = T.px[i] + T.nx[i] * s * q, z = T.pz[i] + T.nz[i] * s * q, y = T.hy[i] + bk(i, s * q) - 0.03;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) vrsta.set((Math.round(x * 20) + a) + ',' + (Math.round(z * 20) + b), y); } }
    for (const p of robovi) for (let k = 0; k < p.count; k++) { const y = vrsta.get(kk(p.getX(k), p.getZ(k))); if (y != null && p.getY(k) > y && p.getY(k) < y + 1.5) { p.setY(k, y); p.needsUpdate = true; st.roba++; } }
    return st;
  }

  LK.podvozi = PODVOZI;   // (js/world-rbring-obcestje.js darkens the roads' last metres to them)
  const base = LK.extra;
  LK.extra = function (o) {
    let mine = null;
    if (A.THEME === 'rbring') { try { mine = lay(o); } catch (e) { console.error('rbring-kraj:', e); } }
    const st = base ? base.call(this, o) : null;
    if (mine) { const r = st || {}; r.kraj = mine; return r; }
    return st;
  };
  // (LK.build runs first: the track's model and its nearest-sample lookup, for what must stay outside the fences)
  let TM = null, NEAR = null;
  const base0 = LK.build;
  LK.build = function (o) { TM = o.T; NEAR = o.nrNear; if (base0) return base0.call(this, o); };

  function seeded(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function lay(o) {
    const { root, scen, exclPush, CR } = o, { box, cyl, gable, ico, nrGround } = A;
    const st = { pond: 0, shrine: 0, tree: 0, mouths: 0, podvozi: 0, potoki: 0 };

    // the pond: a fan from its middle, a little under the mean ground of its shore
    {
      const n = POND.length / 2; let cx = 0, cz = 0, gy = 0, gmin = 1e9;
      for (let k = 0; k < n; k++) { const x = POND[2 * k], z = POND[2 * k + 1], y = nrGround(x, z); cx += x / n; cz += z / n; gy += y / n; gmin = Math.min(gmin, y); }
      // (K358: the water darker by its shore, where the bank and its grass are mirrored, and round it the bank: wet earth, then the taller dark grass on it)
      const y = Math.max(gmin, gy - 0.25) + 0.04, pos = [cx, y, cz], VODA = [0.37, 0.53, 0.57], PLIT = [0.2, 0.31, 0.3], col = [...VODA], idx = [], RING = [[0.72, 0, VODA], [1, 0, PLIT], [1, 0.05, [0.22, 0.2, 0.13]], [0.5, 0.06, [0.24, 0.33, 0.15]], [1.7, 0.03, [0.3, 0.4, 0.19]]];
      // (the shoreline in steps of a metre: the bank follows the ground under it, a long edge of the map's polygon would sink into it)
      const OB = [];
      for (let k = 0; k < n; k++) { const j = (k + 1) % n, ax = POND[2 * k], az = POND[2 * k + 1], bx = POND[2 * j] - ax, bz = POND[2 * j + 1] - az, m = Math.max(1, Math.round(Math.hypot(bx, bz))); for (let a = 0; a < m; a++) OB.push(ax + bx * a / m, az + bz * a / m); }
      const nb = OB.length / 2;
      for (let e = 0; e < 5; e++) for (let k = 0; k < nb; k++) {
        const dx = OB[2 * k] - cx, dz = OB[2 * k + 1] - cz, l = Math.hypot(dx, dz) || 1, f = e < 3 ? RING[e][0] : 1 + (RING[e][0] + (e === 4 ? 0.7 * Math.sin(k * 0.8) : 0)) / l, x = cx + dx * f, z = cz + dz * f;
        pos.push(x, e < 2 ? y : Math.max(e < 4 ? y + 0.02 : -1e9, nrGround(x, z) + RING[e][1]), z); col.push(...RING[e][2]);
      }
      for (let k = 0; k < nb; k++) { const j = (k + 1) % nb; idx.push(0, 1 + j, 1 + k); for (let e = 0; e < 4; e++) { const a = 1 + e * nb + k, b = 1 + e * nb + j; idx.push(a, b, a + nb, b, b + nb, a + nb); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      { const nn = new Float32Array(pos.length); for (let k = 1; k < nn.length; k += 3) nn[k] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); }
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      m.name = 'rbring-ribnik'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m);
      exclPush(cx, cz, 16); CR.avoid(cx, cz, 16); st.pond = 1;
    }

    // the wayside shrine and its tree
    {
      const [x, z] = SHRINE, y = nrGround(x, z), rot = Math.atan2(ROAD[1] - z, ROAD[0] - x), ux = Math.cos(rot), uz = Math.sin(rot), g = scen.get(x, z);
      box(g, x, y - 0.3, z, 1.0, 0.45, 1.0, rot, [0.62, 0.6, 0.56]);                                // the stone footing
      box(g, x, y + 0.15, z, 0.8, 2.0, 0.8, rot, [0.93, 0.92, 0.88], [0.9, 0.89, 0.85]);          // the plastered pillar
      box(g, x + ux * 0.38, y + 1.25, z + uz * 0.38, 0.06, 0.7, 0.46, rot, [0.24, 0.3, 0.42]);     // the niche, its painted back
      gable(g, x, y + 2.15, z, 1.1, 1.1, 0.55, rot, [0.36, 0.36, 0.38], [0.88, 0.87, 0.83]);       // the little roof
      exclPush(x, z, 3); CR.avoid(x, z, 3); st.shrine = 1;
      const [tx, tz] = TREE, ty = nrGround(tx, tz), R = seeded(2407);
      cyl(g, tx, ty - 0.2, tz, 0.32, 4.6, 7, [0.38, 0.31, 0.24]);
      ico(g, tx, ty + 7.0, tz, 3.6, 1.05, [0.33, 0.47, 0.22], R, 0.25);
      ico(g, tx + 1.4, ty + 8.6, tz - 0.8, 2.6, 0.95, [0.37, 0.5, 0.24], R, 0.25);
      exclPush(tx, tz, 4); st.tree = 1;
    }

    // the culverts' mouths: a headwall across the stream, the pipe's dark mouth on its face
    for (const [x, z, ix, iz] of MOUTHS) {
      const rot = Math.atan2(iz - z, ix - x) + Math.PI / 2, y = nrGround(x, z), g = scen.get(x, z), dl = Math.hypot(ix - x, iz - z) || 1, fx = (x - ix) / dl, fz = (z - iz) / dl;
      box(g, x, y - 1.2, z, 2.8, 1.6, 0.35, rot, [0.66, 0.65, 0.62]);   // (its top 0.4 m over the meadow: the brook's bed is not in the ground model)
      box(g, x + fx * 0.19, y - 0.5, z + fz * 0.19, 0.8, 0.75, 0.04, rot, [0.16, 0.17, 0.17]);
      exclPush(x, z, 3); st.mouths++;
    }

    // the open brooks: a row every 2 m along each line, the water between two banks, each point on the ground under it (not in the pond, whose
    // outline the Spielbergbach's line crosses, nor inside the fences). No exclusion for the
    // trees and the scrub: the brooks run through the scrub that OSM maps along them, and an exclusion here would reshuffle the scenery's draws
    // (the trees that would stand in the water itself are taken out at the end: inWater above)
    {
      const TT = TM, out2 = (x, z) => { if (!TT || !NEAR) return true; const n = NEAR(x, z); return n.i < 0 || Math.abs(n.lat) > (n.lat > 0 ? TT.br[n.i] : TT.bl[n.i]) + 2.5; };
      // The line OSM draws has corners; the water does not. So the points the crowds keep clear of (CR.avoid) stay on that line, and the brook is
      // drawn along the line eased over ~6 m, its bed now wider and now narrower, its banks uneven, the water dark: a meadow brook a metre wide
      // lies in the shade of its own banks. Drawing only
      const pos = [], col = [], idx = [], BANK = [0.27, 0.35, 0.17], BANK2 = [0.2, 0.24, 0.13], ROBW = [0.17, 0.25, 0.23], WAT = [0.24, 0.35, 0.36], nz = A.NR && A.NR.n3;
      const sum = (x, z) => nz ? nz(x * 2.6 + 31, z * 2.6 - 17) - 0.5 : 0, COL = [BANK, BANK2, ROBW, WAT, ROBW, BANK2, BANK], NC = COL.length;
      for (const P of POTOKI) {
        const pts = [];   // the line every 2 m or less, with its direction
        for (let k = 0; k + 3 < P.length; k += 2) { const ax = P[k], az = P[k + 1], dx = P[k + 2] - ax, dz = P[k + 3] - az, l = Math.hypot(dx, dz) || 1, n = Math.max(1, Math.ceil(l / 2)); for (let q = k ? 1 : 0; q <= n; q++) pts.push([ax + dx * q / n, az + dz * q / n]); }
        const line = pts.map((p, k) => { const m = Math.min(3, k, pts.length - 1 - k); let x = 0, z = 0; for (let q = -m; q <= m; q++) { x += pts[k + q][0]; z += pts[k + q][1]; } return [x / (2 * m + 1), z / (2 * m + 1)]; });
        let prev = -1;
        for (let k = 0; k < pts.length; k++) {
          if (!inPond(pts[k][0], pts[k][1]) && out2(pts[k][0], pts[k][1])) CR.avoid(pts[k][0], pts[k][1], 2.2);   // (nobody stands in the water: the crowds' own circles, no exclusion for the scenery)
          const [x, z] = line[k], a = line[Math.max(0, k - 1)], b = line[Math.min(pts.length - 1, k + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, vx = -(b[1] - a[1]) / dl, vz = (b[0] - a[0]) / dl;
          if (inPond(x, z) || !out2(x, z)) { prev = -1; continue; }
          const w = 0.45 + 0.4 * sum(x, z), l1 = 0.5 + 0.9 * sum(x + 90, z), l2 = 0.5 + 0.9 * sum(x, z + 90), OFF = [-w - 0.45 - l1, -w - 0.12, -w, 0, w, w + 0.12, w + 0.45 + l2];
          const r0 = pos.length / 3;
          for (let e = 0; e < NC; e++) { const px = x + vx * OFF[e], pz = z + vz * OFF[e]; pos.push(px, nrGround(px, pz) + (e === 0 || e === NC - 1 ? 0.02 : 0.07), pz); col.push(COL[e][0], COL[e][1], COL[e][2]); }
          if (prev >= 0) for (let e = 0; e < NC - 1; e++) {
            const A0 = prev + e, B0 = prev + e + 1, C0 = r0 + e + 1, D0 = r0 + e, ux = pos[3 * B0] - pos[3 * A0], uz = pos[3 * B0 + 2] - pos[3 * A0 + 2], wx = pos[3 * D0] - pos[3 * A0], wz = pos[3 * D0 + 2] - pos[3 * A0 + 2];
            if (uz * wx - ux * wz > 0) idx.push(A0, B0, C0, A0, C0, D0); else idx.push(A0, C0, B0, A0, D0, C0);   // (facing up)
          }
          prev = r0;
        }
        st.potoki++;
      }
      if (idx.length) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
        m.name = 'rbring-potoki'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m);
      }
    }

    // the underpasses' entrances: the parapet across over the opening, the ramp's two walls (lower towards their outer ends) and the
    // road between them darkening to black at the opening. Nothing of it inside the fences (a piece that would be is left out).
    const T = TM, CON = [0.7, 0.69, 0.66], CON_T = [0.76, 0.75, 0.72], L = 12;
    const zunaj = (x, z, m) => { if (!T || !NEAR) return false; const n = NEAR(x, z); if (n.i < 0) return true; return Math.abs(n.lat) > (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) + m; };
    for (const [x, z, ox, oz, W] of PODVOZI) {
      const dl = Math.hypot(ox - x, oz - z) || 1, ux = (ox - x) / dl, uz = (oz - z) / dl, vx = -uz, vz = ux, rot = Math.atan2(uz, ux);
      if (!zunaj(x, z, 1.5)) continue;
      const g = scen.get(x, z), y0 = nrGround(x, z);
      box(g, x - ux * 0.2, y0 - 0.5, z - uz * 0.2, 0.4, 1.5, W + 1.0, rot, CON, CON_T);              // the parapet over the opening
      box(g, x + ux * 0.03, y0 - 0.5, z + uz * 0.03, 0.06, 1.1, W, rot, [0.02, 0.02, 0.025]);         // the opening's shade under it
      // the ramp's walls: one wall a side, its top running down with the ramp to a hand's height at the outer end, as poured concrete does,
      // not in steps; a metre a piece, so it follows the ground; darker towards the opening, where the light does not reach
      const vrh = (a) => 0.95 - 0.7 * Math.pow(a / L, 1.6), zid = (a, f, h) => { const px = x + ux * a + vx * f, pz = z + uz * a + vz * f; return [px, nrGround(px, pz) + h, pz]; };
      for (const sd of [-1, 1]) for (let k = 0; k < L; k++) {
        const fi = sd * (W / 2), fo = sd * (W / 2 + 0.3), m = zid(k + 0.5, sd * (W / 2 + 0.15), 0); if (!zunaj(m[0], m[2], 1.2)) continue;
        const inn = [m[0], m[1] - 0.4, m[2]], h0 = vrh(k), h1 = vrh(k + 1), t = 0.45 + 0.55 * Math.min(1, k / 7), ci = CON.map(v => v * t * 0.92), ct = CON_T.map(v => v * (0.8 + 0.2 * t));
        g.quadO(zid(k, fi, -0.6), zid(k + 1, fi, -0.6), zid(k + 1, fi, h1), zid(k, fi, h0), ci, inn);
        g.quadO(zid(k, fo, -0.6), zid(k + 1, fo, -0.6), zid(k + 1, fo, h1), zid(k, fo, h0), CON, inn);
        g.quadO(zid(k, fi, h0), zid(k + 1, fi, h1), zid(k + 1, fo, h1), zid(k, fo, h0), ct, inn);
        if (k === L - 1) g.quadO(zid(L, fi, -0.6), zid(L, fo, -0.6), zid(L, fo, h1), zid(L, fi, h1), CON, inn);
      }
      // the road going down into the dark: on the ground (over the road's own tarmac, which is 0.1 m over it), a metre a row
      const at = (a, f) => { const px = x + ux * a + vx * f, pz = z + uz * a + vz * f; return [px, nrGround(px, pz) + 0.15, pz]; };
      for (let k = 0; k < L; k++) {
        const c = 0.05 + 0.3 * Math.pow(k / (L - 1), 1.2), col = [c, c, c * 1.04];
        if (!zunaj(x + ux * (k + 0.5), z + uz * (k + 0.5), 1.2 + W / 2)) continue;
        for (const f of [-W / 2, 0]) { const p = at(k, f), q = at(k + 1, f), r = at(k + 1, f + W / 2), t = at(k, f + W / 2); g.quadO(p, q, r, t, col, [p[0], p[1] - 5, p[2]]); }
      }
      exclPush(x + ux * 6, z + uz * 6, 9); CR.avoid(x + ux * 6, z + uz * 6, 9); st.podvozi++;
    }
    return st;
  }
})();
