/* =====================================================================================================================================
   WORLD — Štajerska, Avstrija: the places beside the road within 60 m (docs/proge/rbring-raziskava.md), on the shared circuit builder
   (js/world-rbring.js: Styria's look's LK.extra wrapped; what is here is laid out first, so the trees and the crowds keep clear of it).
   Drawn, from OpenStreetMap (main API, 2026-11-28; metres, origin = the start line, x east, z south, js/geo.js's frame):
     the pond w144379693 (natural=water, 41 m from the track by Turn 2) as still water on its whole outline, in banks of its own (K424: the drawn
       ground cut down to it or banked up round it, LK.after);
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
  // (K424: the crown closer by was still seven smooth balls with a hard edge, nearly black underneath. Now five uneven clumps, lit from below by
  // the meadow, and over them the sprays of leaves: single leaning faces that stand out of the crown, so its edge is ragged and its light broken)
  const LISTJE = 210;
  const KROSNJA = [[-0.01, 0.69, 0, 0.27, 1.05, 0.72, 1.3], [0.13, 0.57, 0.07, 0.2, 0.92, 0.7, 1.24], [-0.14, 0.56, 0.06, 0.195, 0.92, 0.7, 1.24], [0.02, 0.54, -0.15, 0.195, 0.92, 0.68, 1.22],
    [0.1, 0.81, -0.05, 0.155, 0.95, 0.8, 1.38]];   // (the crown's clumps: x, y, z, radius, height, darkest, lightest)
  function krosnja(b, R, col, dalec) {   // (dalec: the lighter crown's faces are put there, K1299)
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k], K = [];
    const clump = (x, y, z, r, sy, cc, lo, hi, cut) => {
      const M = A.ICO1, ph = R() * 6.28, id = [], inn = [x, y, z]; K.push([x, y, z, r, sy, cc, lo, hi]);
      for (const v of M.V) {
        const e = Math.sin(v[0] * 5.3 + ph) * Math.sin(v[1] * 4.7 + ph * 1.7) * Math.sin(v[2] * 5.9 - ph), u = R() - 0.5, k = 0.97 + 0.16 * e + u * 0.3, t = v[1] * 0.5 + 0.5, nx = v[0] + (R() - 0.5) * 0.8, ny = v[1] / sy + 0.4 + (R() - 0.5) * 0.6, nz = v[2] + (R() - 0.5) * 0.8;
        const g = (lo + (hi - lo) * t * t) * (1 + 0.2 * e + 0.6 * u), l = Math.hypot(nx, ny, nz) || 1;
        id.push(b.v(x + v[0] * r * k, y + v[1] * r * sy * k, z + v[2] * r * k, nx / l, ny / l, nz / l, [cc[0] * g * (1 + 0.1 * t), cc[1] * g, cc[2] * g * (1 - 0.18 * t)]));
      }
      const skrit = (i) => { const p = i * 3; return KROSNJA.some(k => k[0] !== x && Math.hypot(b.P[p] - k[0], (b.P[p + 1] - k[1]) / k[4], b.P[p + 2] - k[2]) < k[3] * 0.8); };   // (K1299: a face deep in another clump is never seen: not drawn)
      for (const f of M.F) if (M.V[f[0]][1] + M.V[f[1]][1] + M.V[f[2]][1] >= cut * 3 && !f.every(k => skrit(id[k]))) b.t(id[f[0]], id[f[1]], id[f[2]], inn);
      if (dalec) { const m = id.slice(0, 12).map(k => { const p = k * 3, v = [0, 1, 2].map(q => inn[q] + (b.P[p + q] - inn[q]) * 1.08); return b.v(v[0], v[1], v[2], b.N[p], b.N[p + 1], b.N[p + 2], [b.C[p], b.C[p + 1], b.C[p + 2]]); });
        const n = b.I.length; for (const f of A.ICO_F) if (!f.every(k => skrit(id[k]))) b.t(m[f[0]], m[f[1]], m[f[2]], inn); dalec.push(...b.I.splice(n)); }
    };
    KROSNJA.forEach(([x, y, z, r, sy, lo, hi], k) => clump(x, y, z, r, sy, sh(col, 0.95 + R() * 0.12), lo, hi, k ? -0.4 : -0.6));
    for (let q = 0, n = 0; n < LISTJE && q < 900; q++) {   // a spray on the surface of a clump where no other clump covers it
      const c = K[Math.floor(R() * K.length)], y = R() * 1.45 - 0.45, a = R() * 6.2832, h = Math.sqrt(Math.max(0, 1 - y * y)), d = [Math.cos(a) * h, y, Math.sin(a) * h], rr = 0.97 + R() * 0.05, w = 0.026 + R() * 0.02, u = R() * 6.2832, lean = 0.1 + R() * 0.5;
      const P = [c[0] + d[0] * c[3] * rr, c[1] + d[1] * c[3] * c[4] * rr, c[2] + d[2] * c[3] * rr];
      if (K.some(k => k !== c && Math.hypot(P[0] - k[0], (P[1] - k[1]) / k[4], P[2] - k[2]) < k[3] * 0.95)) continue;
      const m = Math.hypot(d[0], d[2]) || 1, e1 = [-d[2] / m, 0, d[0] / m], e2 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]], t = y * 0.5 + 0.5, g = (c[6] + (c[7] - c[6]) * t * t) * (0.84 + R() * 0.34);
      const id = [0, 2.3, 3.98].map((v, k) => { const l = k ? w * 0.8 : w * 1.35, o = k ? -0.016 : w * lean, x = Math.cos(u + v) * l, z = Math.sin(u + v) * l, ny = d[1] + 0.45, s = Math.hypot(d[0], ny, d[2]), gg = k ? g * 0.86 : g * 1.12;
        return b.v(P[0] + e1[0] * x + e2[0] * z + d[0] * o, P[1] + e1[1] * x + e2[1] * z + d[1] * o, P[2] + e1[2] * x + e2[2] * z + d[2] * o, d[0] / s, ny / s, d[2] / s, [c[5][0] * gg * (1 + 0.1 * t), c[5][1] * gg, c[5][2] * gg * (1 - 0.18 * t)]); });
      b.t(id[0], id[1], id[2], [c[0], c[1], c[2]]); n++;
    }
  }
  LK.drevesa = function (kind) {
    if (kind > 1 || !A.AB || !A.aTrunk || !A.ICO1) return A.nrTreeGeo(kind);
    const b = new A.AB(), R = seeded(7300 + kind), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const tier = (x, y0, z, r, h, n, lo, hi, rot) => {
      const tip = b.v(x, y0 + h, z, 0, 1, 0, hi), inn = [x, y0 + h * 0.3, z], id = [];
      for (let k = 0; k < n; k++) { const out = k % 2 === 0, a = rot + (k + (R() - 0.5) * 0.4) / n * 6.2832, q = r * (out ? 0.94 + R() * 0.12 : 0.66 + R() * 0.08), c = Math.cos(a), s = Math.sin(a), u = out ? 1.25 : 0.62;
        id.push(b.v(x + c * q, y0 + (out ? -0.012 : 0.03), z + s * q, c * 0.72, 0.69, s * 0.72, sh(lo, u))); }
      for (let k = 0; k < n; k++) b.t(id[k], id[(k + 1) % n], tip, inn);
    };
    if (kind === 0) {
      const sp = [0.1, 0.22, 0.14], tip = [0.17, 0.33, 0.2]; A.aTrunk(b, 0, -0.02, 0, 0.032, 0.32, 5, [0.3, 0.22, 0.15]);
      [[0.09, 0.3, 0.3], [0.23, 0.255, 0.28], [0.38, 0.205, 0.26], [0.53, 0.15, 0.25], [0.69, 0.09, 0.31]].forEach(([y, r, h], k) => tier((R() - 0.5) * 0.03, y, (R() - 0.5) * 0.03, r, h, k < 3 ? 12 : 8, sh(sp, 0.62 + k * 0.08), sh(tip, 1.05 + k * 0.06), R() * 6.28));
    } else {
      A.aTrunk(b, 0, -0.02, 0, 0.04, 0.8, 5, [0.42, 0.4, 0.36]); krosnja(b, R, [0.2, 0.35, 0.13]);
    }
    return b.geometry();
  };

  // (K1299: a leafy beech is 1539 corners, and in the wood by Turn 8 its shadow alone took 245k. From SREDNJA up it is cast by a copy of its
  // own, the trunk and the same five clumps, coarser and without the single leaves: World's shadow copies (IChunks.addTo's loAll), only their
  // shape changed here. NIZKA keeps its own copies; the spruces, light already, cast their own shape as before)
  let senca = null;
  function lahkaSenca() {
    const b = new A.AB(), V = A.ICO1.V.slice(0, 12), one = [1, 1, 1];
    A.aTrunk(b, 0, -0.02, 0, 0.04, 0.8, 5, one);
    for (const [x, y, z, r, sy] of KROSNJA) { const k = r * 0.93, id = V.map(v => b.v(x + v[0] * k, y + v[1] * k * sy, z + v[2] * k, v[0], v[1], v[2], one)); for (const f of A.ICO_F) b.t(id[f[0]], id[f[1]], id[f[2]], [x, y, z]); }   // (0.93: just inside the leafy crown, else it would lie in its own shadow)
    return b.geometry();
  }
  // (K1299: and the crown itself: a chunk whose nearest beech is over DALEC from the camera draws the coarser clumps and a part of the leaves. One index
  // holds both, [coarse clumps][trunk][leaves, the first part][the other leaves][fine clumps], and the draw range picks one: not a draw more)
  const DALEC = 55, LISTJE_D = 70;
  let bukev = null;   // (each build's own: the hue is multiplied into it)
  function bukevLod() {
    const b = new A.AB(), d = []; A.aTrunk(b, 0, -0.02, 0, 0.04, 0.8, 5, [0.42, 0.4, 0.36]); const n0 = b.I.length;
    krosnja(b, seeded(7301), [0.2, 0.35, 0.13], d); const n1 = b.I.length - LISTJE * 3, I = b.I;
    b.I = d.concat(I.slice(0, n0), I.slice(n1), I.slice(n0, n1));
    return { g: b.geometry(), blizu: [d.length, I.length], dalec: [0, d.length + n0 + LISTJE_D * 3] };
  }
  function lodBukve(m) {
    const g = m.geometry, a = m.instanceMatrix.array, X = bukev, x0 = m.position.x, z0 = m.position.z; for (const k of ['position', 'normal', 'color']) g.setAttribute(k, X.g.attributes[k]); g.setIndex(X.g.index); g.setDrawRange(X.blizu[0], X.blizu[1]);
    m.onBeforeRender = (r, s, cam) => { const e = cam.matrixWorld.elements, x = e[12] - x0, z = e[14] - z0; let q = 1e12; for (let k = 12; k < a.length; k += 16) q = Math.min(q, (a[k] - x) * (a[k] - x) + (a[k + 2] - z) * (a[k + 2] - z));
      const R = q > DALEC * DALEC ? X.dalec : X.blizu; g.setDrawRange(R[0], R[1]); };
  }
  LK.sencaDreves = function (t, kind, root, tier, lt) {   // (lt: the measured hue's multiplier, World.rastje.listje: on the green corners, as it puts it on the unit trees)
    if (tier < 1 || kind !== 1 || !A.AB || !A.ICO_F) return false;
    const n0 = root.children.length; t.addTo(root, true, true); senca = senca || A.ownRnd(lahkaSenca); bukev = A.ownRnd(bukevLod);
    if (lt) { const c = bukev.g.attributes.color.array; for (let k = 0; k < c.length; k += 3) if (c[k + 1] > c[k]) for (let e = 0; e < 3; e++) c[k + e] *= lt[e]; }
    for (const m of root.children.slice(n0)) if (m.isInstancedMesh && m.visible) lodBukve(m);
    for (const m of root.children.slice(n0)) if (m.isInstancedMesh && m.castShadow && !m.visible) { m.geometry.setAttribute('position', senca.attributes.position); m.geometry.setAttribute('normal', senca.attributes.normal); m.geometry.setIndex(senca.index); }
    return true;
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

  /* The seventh round (K1288), on Styria alone (a track that borrows its look keeps its own):
       pasOdmik  the green band drawn in front of the asphalt it lies 6 mm over (it broke up along Turns 6, 7 and 10),
       roCuts    the wide run-offs cut across every 7 m, so on the slope their triangles run as the band's do,
       robKonec  a kerb's ends run down to the road over 4 m instead of a blunt cut,
       prodKonec the 2024 gravel strips' ends drawn to a point over 9 m, past the strip that Core knows,
       prodTex   their gravel: grains of many sizes over 7.5 m (the shared picture repeats every 2.5 m: from the camera a pattern of waves),
       apron     the boxes' apron as grey weathered concrete, 10 m slab by slab (it was cream) */
  const moj = (name, v) => Object.defineProperty(LK, name, { configurable: true, enumerable: true, get: () => A.THEME === 'rbring' ? v : undefined });
  moj('pasOdmik', true); moj('roCuts', 7); moj('robKonec', 4); moj('prodKonec', 9);
  moj('prodTex', function () {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = seeded(7288);
    x.fillStyle = '#8b8983'; x.fillRect(0, 0, S, S);
    const krog = (px, py, r, f) => { x.fillStyle = f; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (px + ox < -r || px + ox > S + r || py + oy < -r || py + oy > S + r) continue; x.beginPath(); x.arc(px + ox, py + oy, r, 0, 6.2832); x.fill(); } };
    for (let k = 0; k < 90; k++) krog(R() * S, R() * S, 18 + R() * 46, R() < 0.5 ? 'rgba(70,66,58,0.05)' : 'rgba(205,200,188,0.05)');   // (damp and dry patches)
    for (let k = 0; k < 9000; k++) { const px = R() * S, py = R() * S, r = 0.7 + R() * R() * 2.6, v = 104 + Math.floor(R() * 96); krog(px + 0.5, py + 0.6, r, 'rgba(42,39,34,0.4)'); krog(px, py, r, 'rgb(' + v + ',' + (v - 2) + ',' + (v - 7) + ')'); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3, 1 / 3); t.anisotropy = 8; return t;   // (the builder's figures are metres / 2.5)
  });
  moj('apron', (q) => { const h = (k) => { const s = Math.sin((Math.floor(q / 10) * 3 + k) * 12.9898) * 43758.5453, v = 0.93 + (s - Math.floor(s)) * 0.14; return [0.41 * v, 0.41 * v, 0.4 * v]; }, a = h(0), b = h(1); return [a, b, b, a]; });

  // (K358: the ground as drawn never above the asphalt. The terrain's cells are 8 m wide: at the hairpin's inside edge (1265 m) a corner of
  // one came 6 cm through the road, a green wedge on it; and the verge's rows (its mown bands), lifted onto the rising ground, came through the
  // run-offs. So under the road and the run-offs the cells' corners are let down by what is missing, and those rows under the run-off with
  // them; heights drawn only: Core's ground, the asphalt and its ends stay)
  const baseA = LK.after;
  LK.after = function (o) {
    if (baseA) baseA.call(this, o);
    if (A.THEME === 'rbring') { try { LK.podAsfaltSt = podAsfalt(o.root, o.gMat); } catch (e) { console.error('rbring-kraj (tla):', e); }
      try { LK.vodeSt = vode(o.root, o.grp || o.root, o.gMat); } catch (e) { console.error('rbring-kraj (vode):', e); } }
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

  /* K424: the water in the ground. The terrain's cells are 8 m wide, so the pond's flat sheet was swallowed by the drawn ground on the side of
     the track and floated over it on the other, and the brooks were a smooth bright ribbon with a ruled edge. Now the cells round the pond are
     drawn on a 1 m net: cut down to the water's edge where the ground is higher, banked up to it where it is lower, the bed under it; the cells'
     own faces there left out, the same heights and colours on the net's rim. The brooks' banks are the ground's own material and colour at
     their outer edge, soil at the water. Heights drawn only, all of it outside the fences: Core's ground stays, and so do nrGround and the trees */
  let GLAD = 0, TEX = null, OBRIS = null, SMER = 1;
  const crta = (P) => { const pts = []; for (let k = 0; k + 3 < P.length; k += 2) { const ax = P[k], az = P[k + 1], dx = P[k + 2] - ax, dz = P[k + 3] - az, l = Math.hypot(dx, dz) || 1, n = Math.max(1, Math.ceil(l / 2)); for (let q = k ? 1 : 0; q <= n; q++) pts.push([ax + dx * q / n, az + dz * q / n]); } return pts; };   // the line every 2 m or less
  const zgladi = (pts, w, krog) => pts.map((p, k) => { const n = pts.length, m = krog ? w : Math.min(w, k, n - 1 - k); let x = 0, z = 0; for (let q = -m; q <= m; q++) { const r = pts[(k + q + n) % n]; x += r[0]; z += r[1]; } return [x / (2 * m + 1), z / (2 * m + 1)]; });
  const sum = (x, z) => A.NR && A.NR.n3 ? A.NR.n3(x * 2.6 + 31, z * 2.6 - 17) - 0.5 : 0;   // (smooth noise, -0.5 .. 0.5)
  function obris() {   // the pond's outline eased over ~4 m, its corners gone (OpenStreetMap's eleven points)
    if (OBRIS) return OBRIS;
    const c = crta(POND.concat(POND.slice(0, 2))); c.pop(); OBRIS = zgladi(c, 1, true);
    let ar = 0; OBRIS.forEach((p, k) => { const q = OBRIS[(k + 1) % OBRIS.length]; ar += p[0] * q[1] - q[0] * p[1]; }); SMER = ar > 0 ? 1 : -1; return OBRIS;
  }
  function ribD(x, z) {   // metres from the pond's outline, negative in the water
    if (Math.abs(x + 674) > 40 || Math.abs(z + 422) > 45) return 40;
    const S = obris(); let c = false, d = 1e9;
    for (let k = 0, n = S.length, j = n - 1; k < n; j = k++) { const [xi, zi] = S[k], [xj, zj] = S[j], dx = xj - xi, dz = zj - zi, t = Math.max(0, Math.min(1, ((x - xi) * dx + (z - zi) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - xi - t * dx, z - zi - t * dz)); if ((zi > z) !== (zj > z) && x < dx * (z - zi) / dz + xi) c = !c; }
    return c ? -d : d;
  }
  const breg = (x, z) => { const y = A.nrGround(x, z), d = ribD(x, z); if (d > 12) return y; if (d <= 0) return GLAD - Math.min(0.7, 0.05 - d * 0.4); const r = GLAD + 0.05 + Math.min(d, 0.5) * 0.3; return Math.max(r - Math.max(0, d - 0.5) * 0.45, Math.min(y, r + Math.max(0, d - 0.3) * 0.75)); };
  const tlaP = (x, z) => { if (ribD(x, z) > 12) return A.nrGround(x, z); const G = A.NR.G, fx = x - G.x0, fz = z - G.z0, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, h = (a, b) => breg(G.x0 + a, G.z0 + b); if (u + v <= 1) { const a = h(i, j); return a + u * (h(i + 1, j) - a) + v * (h(i, j + 1) - a); } const d = h(i + 1, j + 1); return d + (1 - u) * (h(i, j + 1) - d) + (1 - v) * (h(i + 1, j) - d); };   // the ground as drawn there
  function vode(root, grp, gMat) {
    const { NRC, NR, nrGround, nrGCol } = A, G = NR.G, S = obris(), st = { celic: 0, voda: 0, breg: 0 }, sstep = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    const B = { p: [], n: [], c: [], u: [], i: [] }, V = { p: [], c: [], i: [] };
    const bv = (x, y, z, n, c) => { B.p.push(x, y, z); B.n.push(n[0], n[1], n[2]); B.c.push(c[0], c[1], c[2]); B.u.push(x / 14, -z / 14); return B.p.length / 3 - 1; };
    const zemlja = (c, t, k) => { const m = [c[0] * 0.62 + 0.02, c[1] * 0.46, c[2] * 0.5]; return [0, 1, 2].map(q => (c[q] + (m[q] - c[q]) * t) * k); };   // the bare wet soil at the water
    // the cells whose ground the pond changes
    const cel = new Set(), i0 = Math.floor((-700 - G.x0) / NRC), i1 = Math.ceil((-645 - G.x0) / NRC), j0 = Math.floor((-455 - G.z0) / NRC), j1 = Math.ceil((-388 - G.z0) / NRC);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { let da = false; for (let b = 0; b <= NRC && !da; b++) for (let a = 0; a <= NRC && !da; a++) { const x = G.x0 + i * NRC + a, z = G.z0 + j * NRC + b; da = Math.abs(breg(x, z) - nrGround(x, z)) > 1e-6; } if (da) cel.add(i + ',' + j); }
    const nor = new Map();
    grp.traverse((m) => {   // their own faces left out
      const g = m.geometry, p = g && m.material === gMat && g.attributes.position, ix = g && g.index; if (!p || !ix) return;
      const n = Math.round(Math.sqrt(p.count)); if (n * n !== p.count || n < 3 || Math.abs(p.getX(1) - p.getX(0) - NRC) > 1e-3 || p.getZ(1) !== p.getZ(0)) return;
      const a0 = Math.round((p.getX(0) - G.x0) / NRC), b0 = Math.round((p.getZ(0) - G.z0) / NRC); let spr = false;
      for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const k = b * n + a, N = g.attributes.normal; if (a0 + a >= i0 && a0 + a <= i1 && b0 + b >= j0 && b0 + b <= j1) nor.set((a0 + a) + ',' + (b0 + b), [N.getX(k) / N.getY(k), N.getZ(k) / N.getY(k)]);
        if (a < n - 1 && b < n - 1 && cel.has((a0 + a) + ',' + (b0 + b))) { const q = (b * (n - 1) + a) * 6; for (let e = 0; e < 6; e++) ix.setX(q + e, 0); spr = true; st.celic++; } }
      if (spr) ix.needsUpdate = true;
    });
    if (st.celic !== cel.size) throw new Error('celice ribnika ' + st.celic + ' / ' + cel.size);
    const vz = new Map(), del = (x, z) => breg(x, z) - nrGround(x, z);
    const vzl = (a, b) => { const q = a + ',' + b; if (vz.has(q)) return vz.get(q);
      const x = G.x0 + a, z = G.z0 + b, i = Math.min(Math.floor(a / NRC), i1 - 1), j = Math.min(Math.floor(b / NRC), j1 - 1), u = a / NRC - i, v = b / NRC - j, N = (e, f) => nor.get((i + e) + ',' + (j + f)) || [0, 0], w = [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]];
      let nx = 0, nz = 0; for (const [e, f, k] of w) { const n = N(e, f); nx += n[0] * k; nz += n[1] * k; } nx -= (del(x + 0.5, z) - del(x - 0.5, z)); nz -= (del(x, z + 0.5) - del(x, z - 0.5)); const l = Math.hypot(nx, 1, nz), d = ribD(x, z), t = 1 - sstep(0.2, 1.7 + 1.2 * sum(x, z), d);
      const c = bv(x, breg(x, z), z, [nx / l, 1 / l, nz / l], zemlja(nrGCol(x, z), t * 0.9, d < 0 ? 0.6 : 1)); vz.set(q, c); return c; };
    for (const q of cel) { const [i, j] = q.split(',').map(Number); for (let b = 0; b < NRC; b++) for (let a = 0; a < NRC; a++) { const x = i * NRC + a, z = j * NRC + b, P = vzl(x, z), Q = vzl(x + 1, z), C = vzl(x, z + 1), D = vzl(x + 1, z + 1); B.i.push(P, C, Q, Q, C, D); } }
    // the pond's water: rings from its edge (a little into the bank) to its middle, darker as it deepens
    const wv = (x, y, z, c) => { V.p.push(x, y, z); V.c.push(c[0], c[1], c[2]); return V.p.length / 3 - 1; };
    { const n = S.length; let cx = 0, cz = 0; for (const p of S) { cx += p[0] / n; cz += p[1] / n; }
      const RI = [[1.03, PLIT], [0.93, [0.2, 0.25, 0.18]], [0.75, GLOB], [0.4, GLOB]], id = RI.map(([f, c]) => S.map(p => wv(cx + (p[0] - cx) * f, GLAD, cz + (p[1] - cz) * f, c))), m = wv(cx, GLAD, cz, GLOB);
      const tr = (a, b, c) => { if (SMER > 0) V.i.push(a, c, b); else V.i.push(a, b, c); };
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; for (let r = 0; r < 3; r++) { tr(id[r][k], id[r][j], id[r + 1][j]); tr(id[r][k], id[r + 1][j], id[r + 1][k]); } tr(id[3][k], id[3][j], m); } st.voda = 1; }
    // the brooks: a row every 2 m along the eased line; the bank's outer edge is the ground's own colour, its inner one bare soil, the water dark
    const TT = TM, out2 = (x, z) => { if (!TT || !NEAR) return true; const n = NEAR(x, z); return n.i < 0 || Math.abs(n.lat) > (n.lat > 0 ? TT.br[n.i] : TT.bl[n.i]) + 2.5; };
    for (const P of POTOKI) {
      const L = zgladi(crta(P), 3, false), line = []; L.forEach((p, k) => { line.push(p); if (k + 1 < L.length) line.push([(p[0] + L[k + 1][0]) / 2, (p[1] + L[k + 1][1]) / 2]); }); let pb = null, pw = null;
      for (let k = 0; k < line.length; k++) {
        const [x, z] = line[k], a = line[Math.max(0, k - 1)], b = line[Math.min(line.length - 1, k + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, vx = -(b[1] - a[1]) / dl, vz2 = (b[0] - a[0]) / dl, d = ribD(x, z);
        if (d < -0.6 || !out2(x, z)) { pb = pw = null; continue; }
        const s1 = sum(x * 3, z * 3), s2 = sum(x * 3 + 50, z * 3), wL = 0.42 + 0.4 * sum(x, z) + 0.35 * s1, wR = 0.42 + 0.4 * sum(x, z) + 0.35 * s2, l1 = 0.7 + 1.1 * s1, l2 = 0.7 + 1.1 * s2, OFF = [-wL - 0.35 - l1, -wL - 0.16, -wL + 0.1, wR - 0.1, wR + 0.16, wR + 0.35 + l2];
        const at = (f) => [x + vx * f, z + vz2 * f], up = [0, 1, 0], yb = OFF.map((f) => { const [px, pz] = at(f); return tlaP(px, pz); });
        const rb = d < 0.4 ? null : OFF.map((f, e) => { const [px, pz] = at(f), t = [0, 0.55, 1, 1, 0.55, 0][e], y = yb[e] + [0.012, 0.1, 0.03, 0.03, 0.1, 0.012][e]; return bv(px, y, pz, up, zemlja(nrGCol(px, pz), t, [1, 0.85, 0.6, 0.6, 0.85, 1][e])); });
        const yw = Math.max(GLAD * (d < 3 ? 1 : 0), (yb[2] + yb[3]) / 2 + 0.045), rw = [[-wL, ROBW], [(wR - wL) / 2, WAT], [wR, ROBW]].map(([f, c]) => { const [px, pz] = at(f); return wv(px, Math.max(yw - 0.02, tlaP(px, pz) + 0.045), pz, c); });
        const pas = (I, p, r) => { for (let e = 0; e + 1 < r.length; e++) I.push(p[e], p[e + 1], r[e + 1], p[e], r[e + 1], r[e]); };
        if (pb && rb) pas(B.i, pb, rb); if (pw) pas(V.i, pw, rw); pb = rb; pw = rw;
      }
    }
    const mesh = (D, mat, ime) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(D.c, 3)); if (D.n) g.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3)); if (D.u) g.setAttribute('uv', new THREE.Float32BufferAttribute(D.u, 2)); g.setIndex(D.i); if (!D.n) g.computeVertexNormals(); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.name = ime; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); return m; };
    mesh(B, gMat, 'rbring-bregovi'); st.breg = B.i.length / 3;
    const wm = A.waterMat && TEX && TEX.water ? A.waterMat(TEX, { plain: true, vc: true, amp: 0.25, len: 0.35 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
    Object.assign(wm, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); mesh(V, wm, 'rbring-voda');
    return st;
  }
  const PLIT = [0.27, 0.29, 0.19], GLOB = [0.1, 0.17, 0.15], ROBW = [0.16, 0.18, 0.12], WAT = [0.12, 0.18, 0.16];   // the water: over the mud by the shore, deep, and the brooks'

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

    // the pond: its level a little under the mean ground of its shore; the water and its banks are drawn in LK.after (vode below)
    {
      const n = POND.length / 2; let cx = 0, cz = 0, gy = 0, gmin = 1e9;
      for (let k = 0; k < n; k++) { const x = POND[2 * k], z = POND[2 * k + 1], y = nrGround(x, z); cx += x / n; cz += z / n; gy += y / n; gmin = Math.min(gmin, y); }
      GLAD = Math.max(gmin, gy - 0.25) + 0.04; TEX = o.tex;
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
      cyl(g, tx, ty - 0.2, tz, 0.32, 6.4, 7, [0.38, 0.31, 0.24]);
      // (K424: its crown of leaves, the beeches' (krosnja below), in place of two balls of twenty flat faces)
      if (A.AB && A.ICO1) { const b = new A.AB(); krosnja(b, R, [0.24, 0.38, 0.16]); const H = 11, W = 11.5, q = (k) => [tx + b.P[3 * k] * W, ty + b.P[3 * k + 1] * H, tz + b.P[3 * k + 2] * W], n = (k) => [b.N[3 * k], b.N[3 * k + 1], b.N[3 * k + 2]], c = (k) => [b.C[3 * k], b.C[3 * k + 1], b.C[3 * k + 2]];
        for (let k = 0; k < b.I.length; k += 3) { const [i, j, l] = [b.I[k], b.I[k + 1], b.I[k + 2]], P = q(i), Q = q(j), S = q(l), ux = Q[0] - P[0], uy = Q[1] - P[1], uz = Q[2] - P[2], vx = S[0] - P[0], vy = S[1] - P[1], vz = S[2] - P[2];
          g.triON(P, Q, S, n(i), n(j), n(l), [P[0] - (uy * vz - uz * vy), P[1] - (uz * vx - ux * vz), P[2] - (ux * vy - uy * vx)], c(i), c(j), c(l)); } }   // (the face keeps the side it had)
      else ico(g, tx, ty + 7.0, tz, 3.6, 1.05, [0.33, 0.47, 0.22], R, 0.25);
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
      // (the water and the banks: LK.after, vode below; here what the crowds keep clear of, and the grass that hangs over the banks, unmown)
      const R = seeded(424);
      for (const P of POTOKI) {
        const pts = crta(P), line = zgladi(pts, 3, false);
        for (let k = 0; k < pts.length; k++) {
          if (!inPond(pts[k][0], pts[k][1]) && out2(pts[k][0], pts[k][1])) CR.avoid(pts[k][0], pts[k][1], 2.2);   // (nobody stands in the water: the crowds' own circles, no exclusion for the scenery)
          const [x, z] = line[k], a = line[Math.max(0, k - 1)], b = line[Math.min(line.length - 1, k + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { const f = s * (0.75 + R() * 0.6), u = (R() - 0.5) * 2, h = 0.3 + R() * 0.35, m = R(), px = x - (b[1] - a[1]) / dl * f + (b[0] - a[0]) / dl * u, pz = z + (b[0] - a[0]) / dl * f + (b[1] - a[1]) / dl * u; if (R() < 0.35 || !out2(px, pz)) { R(); continue; }
            if (ribD(px, pz) < 0.2) { R(); continue; } LK.sop(scen.get(px, pz), px, tlaP(px, pz), pz, 0.5, h, [0.2 + 0.1 * m, 0.33 + 0.07 * m, 0.13 + 0.03 * m], R); }
        }
        st.potoki++;
      }
      const S = obris();   // and round the pond
      for (let k = 0; k < S.length; k++) for (let q = 0; q < 2; q++) { const p = S[k], n = S[(k + 1) % S.length], t = R(), f = 0.25 + R() * 0.8, dl = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, m = R(), h = 0.35 + R() * 0.45; if (R() < 0.3) { R(); continue; }
        const px = p[0] + (n[0] - p[0]) * t + SMER * (n[1] - p[1]) / dl * f, pz = p[1] + (n[1] - p[1]) * t - SMER * (n[0] - p[0]) / dl * f; LK.sop(scen.get(px, pz), px, tlaP(px, pz), pz, 0.6, h, [0.2 + 0.12 * m, 0.33 + 0.07 * m, 0.13 + 0.03 * m], R); }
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
