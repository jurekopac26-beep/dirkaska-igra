/* =========================================================================
   WORLD — Sakhir, Bahrajn (theme 'sakhir'): the circuit in the desert of the south of the island of Bahrain by Sakhir, its own parts on the
   shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.sakhir) goes on API.rbLook;
   World.ext.sakhir builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (Del 3, A16), the track: docs/proge/sakhir.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.pad, LK.ground, LK.fl, LK.colMod): the desert round the circuit (the ground's
   colours: pale sand and darker grit in patches, the watered lawns green, the car parks grey; the grass picture's blades and flowers taken
   out of the sand in the ground's shader: skGround), its plants (date palms, the young trees planted on the circuit's sand, the desert's
   shrubs: skTreeGeo; the palms OpenStreetMap maps along the roads: def.sk.trees), the grandstands where OpenStreetMap has them (def.sk.stands:
   tiers, a seated crowd, white tent roofs, their names: place names), the building behind the pit garages (def.sk.pitb), the round tower
   by Turn 1 (def.sk.tower: generic, no likeness), the floodlight masts round the circuit (def.sk.mast), the service roads and the asphalt of
   the circuit's other layouts and its drag strip (def.sk.svc, def.sk.alt: OpenStreetMap) as plain asphalt on the ground, the ponds in the
   infield (def.sk.lakes), the gravel bed in the run-off of Turn 4 (def.sk.prod: skProd, for the look only), the buildings by the circuit (def.sk.bld), the flat horizon of the desert (def.far: Riverside's rsFar), the
   flag of Bahrain (World.flagMesh: look.serr), red turn numbers. Only place names on its boards (no names of the circuit, its stands, its
   tower, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, IChunks, NRC, RB, TAU, addShore, box, clamp, cyl, inPoly, lerp, mergeBands, nrDem, nrDist, nrGH, nrGround, nrLCf, nrNear, polyDist, puff, rng, shoreBand, sstep, tuftGeo, tuftWindMat, waterMat, waterline } = API;
  // the text boards: place names (the place and the country, the start line's, the capital, the towns round the circuit, the grandstands'
  // names: def.sk.stands), the DRS boards
  const SK_BAN = [['SAKHIR', '#ce1126', '#fff', '#fff'], ['BAHRAIN', '#ce1126', '#fff', '#fff'], ['START · FINISH', '#16181c', '#fff', '#ce1126'], ['MANAMA', '#1c1d22', '#fff', '#ce1126'],
    ['AWALI', '#8a6a44', '#fff', '#fff'], ['ZALLAQ', '#1c1d22', '#fff', '#fff'], ['RIFFA', '#8a6a44', '#fff', '#ce1126'], ['ISA TOWN', '#1c1d22', '#fff', '#ce1126'],
    ['HAMAD TOWN', '#8a6a44', '#fff', '#fff'], ['MUHARRAQ', '#1c1d22', '#fff', '#fff'], ['DRS', '#101114', '#fff', '#39c84a']];
  const SK_AT = { num: 0, brake: 15, ban: 18, rbr: 18, spielberg: 19 };   // atlas cells: the 15 turn numbers, the braking boards, the banners
  const SK_SHIRTS = [[0.95, 0.95, 0.93], [0.92, 0.92, 0.9], [0.81, 0.08, 0.15], [0.13, 0.13, 0.15], [0.97, 0.97, 0.95], [0.42, 0.44, 0.48], [0.16, 0.2, 0.36], [0.88, 0.86, 0.8],
    [0.95, 0.52, 0.1], [0.2, 0.42, 0.78], [0.62, 0.55, 0.45], [0.75, 0.1, 0.14]];   // the fans' shirts in the spring: lots of white, red, black and grey, navy, beige, a few orange and blue
  const RED = [0.81, 0.07, 0.15], WHITE = [0.97, 0.97, 0.97];
  const BH = { serr: [WHITE, RED, 0.24, 0.38, 5] };   // the flag of Bahrain: white at the pole, five white points into the red (World.flagMesh: look.serr)

  // ---- the plants (unit height 1, instanced; LK.woods): 0 a date palm (a trunk of old leaf bases, a crown of stiff grey-green fronds
  //      arching out, the dead ones hanging under it), 1 a young tree planted on the sand (a thin trunk, a small round crown), 2 a dwarf shrub of the
  //      desert (low, grey-green, in a small mound of blown sand); far from the road (k >= 3) plainer. The fronds are thin: both their faces drawn (the material's, not twice the triangles) ----
  // the close middle of a near shrub: eight faces hidden among its twigs (a puff's twenty stood there; thousands of shrubs, each drawn into the
  // shadows too). It takes a puff's twelve random numbers, so the twigs stand where they were
  function sredica(g, y, r, h, col, R) {
    const k = [...Array(12)].map(() => 1 + (R() - 0.5) * 0.4), E = [0, 1, 2, 3].map(q => { const a = q * Math.PI / 2 + 0.4; return [Math.cos(a) * r * k[q], y, Math.sin(a) * r * k[q]]; });
    const T = [0, y + h * k[4], 0], B = [0, y - h * k[5], 0], c = (v) => col.map(x => x * v), n = E.map(e => { const l = Math.hypot(e[0], 0.05, e[2]); return [e[0] / l, 0.05 / l, e[2] / l]; }), inn = [0, y, 0];
    for (let q = 0; q < 4; q++) { const p = (q + 1) % 4; g.triON(T, E[q], E[p], [0, 1, 0], n[q], n[p], inn, c(1.05), c(0.75), c(0.75)); g.triON(B, E[q], E[p], [0, -1, 0], n[q], n[p], inn, c(0.6), c(0.75), c(0.75)); }
  }
  const SK_VET = [0.834, 0.552];   // (down the wind: the same way as the ground's drifts, skGround)
  function skTreeGeo(kind, far) {
    const g = new GB(), R = rng(7311 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const tr = [0.72, 0.63, 0.51], trD = [0.61, 0.53, 0.42], lean = 0.035, seg = far ? 1 : 5;
      for (let k = 0; k < seg; k++) { const y0 = 0.84 * k / seg; const r0 = 0.036 - 0.009 * k / seg + (!far && !k ? 0.009 : 0), sv = far ? 1 : 0.88 + 0.2 * R();
        cyl(g, lean * y0, y0 - 0.02, 0, r0 * (far ? 1 : 0.86), 0.84 / seg + 0.02, far ? 3 : 5, (k % 2 ? trD : tr).map(v => v * sv), null, far ? 0.028 : (0.036 - 0.009 * (k + 1) / seg) * 1.16); }   // (near: rings standing out at their tops, the stubs of the old fronds)
      const top = [lean * 0.84, 0.86, 0], FR = [0.45, 0.51, 0.36], FRB = [0.35, 0.41, 0.29], FRD = [0.4, 0.46, 0.32], DEAD = [0.62, 0.52, 0.36], DEADB = [0.5, 0.42, 0.3];
      const NF = far ? 13 : 27;   // (a full crown of narrow fronds; the material draws both their faces: LK.woods.obe)
      for (let k = 0; k < NF; k++) {   // a frond: from the crown out, up and over in an arc (the upper ones steeper), narrow at its foot, widest a third of the way out, to a thin tip
        const t = (k + 0.5) / NF, a = k * 2.39996 + R() * 0.25, up = lerp(1.05, -0.5, t) + (R() - 0.5) * 0.15, L = 0.42 + R() * 0.1, ca = Math.cos(a), sa = Math.sin(a), wd = far ? 0.045 : 0.027;
        const at = (q, side) => { const w = side * wd * (1 - 0.35 * q), h = (up * 1.4 * L + 0.3) * q - (up * 0.95 * L + 0.45) * q * q; return [top[0] + ca * L * q - sa * w, top[1] + h - side * 0.012, top[2] + sa * L * q + ca * w]; };
        const c = k % 3 === 0 ? FR : k % 3 === 1 ? FRD : FRB, tip = at(1, 0);
        if (far) { const l = at(0.52, -1), r = at(0.52, 1); g.tri(top, r, l, c); g.tri(l, r, tip, c); continue; }
        const l = at(0.32, -1), r = at(0.46, 1), l2 = at(0.74, -1); g.tri(top, r, l, c); g.tri(l, r, l2, c); g.tri(l2, r, tip, c);   // (three bends in three triangles)
      }
      if (!far) for (let k = 0; k < 6; k++) {   // the dead fronds, dry and brown, hanging under the crown
        const a = k / 6 * TAU + 0.5, ca = Math.cos(a), sa = Math.sin(a), b = [top[0] + ca * 0.03, top[1] - 0.03, top[2] + sa * 0.03], tip = [top[0] + ca * 0.14, top[1] - 0.3, top[2] + sa * 0.14], w = [-sa * 0.05, 0, ca * 0.05];
        const l = [b[0] - w[0], b[1], b[2] - w[2]], r = [b[0] + w[0], b[1], b[2] + w[2]]; g.tri(l, r, tip, k % 2 ? DEAD : DEADB);
      }
    } else if (kind === 1) {
      const BR = [0.44, 0.38, 0.3], LF = [[0.34, 0.46, 0.24], [0.28, 0.4, 0.2], [0.4, 0.5, 0.28]];
      cyl(g, 0, -0.02, 0, 0.032, 0.5, far ? 3 : 4, BR, null, 0.02);
      if (far) { puff(g, 0.07, 0.7, 0.03, 0.3, 0.66, LF[0], R, 0.42, 0.6, 1.1, false); puff(g, -0.15, 0.58, -0.08, 0.23, 0.62, LF[1], R, 0.42, 0.6, 1.05, false); }
      else {   // (a low spreading crown of soft clumps of several sizes, none standing out as a ball of its own)
        const cl = [[0.04, 0.76, 0.02, 0.21, 0.7], [0.25, 0.61, 0.07, 0.17, 0.6], [-0.22, 0.66, -0.1, 0.19, 0.58], [0.05, 0.57, -0.24, 0.15, 0.62], [-0.11, 0.54, 0.23, 0.17, 0.58]];
        cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 3], R, 0.46, 0.55, 1.12, q < 3));
      }
    } else if (World.api.LOD.tier < 2) {   // (in low detail: a lighter one)
      if (!far) sredica(g, 0.34, 0.2, 0.3, [0.43, 0.42, 0.32], R);   // (two twigs in five dry, straw-coloured; the close middle of it; and stiff twigs with small grey-green leaves standing out all round)
      const nv = far ? 9 : 20;
      for (let k = 0; k < nv; k++) {
        const a = k * 2.4 + R() * 0.5, e = 0.25 + 1.15 * Math.sqrt((k + 0.5) / nv) * (0.8 + R() * 0.3), c = Math.cos(a), t = Math.sin(a), o = Math.sin(e), u = Math.cos(e), l = 0.42 + R() * 0.2, w = (0.095 + R() * 0.06) * (far ? 1.7 : 1), v = 0.85 + R() * 0.4;
        const q = [c * o * l, 0.36 + u * l * 1.25, t * o * l], b = [c * o * 0.12, 0.34, t * o * 0.12], suh = k % 5 === 1 || k % 5 === 3, C1 = suh ? [0.74 * v, 0.63 * v, 0.45 * v] : [0.56 * v, 0.57 * v, 0.44 * v], C0 = suh ? [0.5, 0.41, 0.29] : [0.41, 0.41, 0.31], N = [c * o, 0.5 + u, t * o];
        g.triON(q, [b[0] - t * w, b[1], b[2] + c * w], [b[0] + t * w, b[1], b[2] - c * w], N, N, N, [0, -9, 0], C1, C0, C0);
      }
      // the sand the wind has heaped up round it: a low mound, drawn out down the wind, its foot under the ground
      const n = far ? 5 : 9, SA = [0.77, 0.695, 0.585], top = [0.05, 0.42, 0.05], ed = [];
      for (let k = 0; k < n; k++) { const a = k / n * TAU, c = Math.cos(a), s = Math.sin(a), r = (0.68 + 0.3 * Math.max(0, (c + s) * 0.707)) * (0.9 + R() * 0.2); ed.push([[c * r, -0.3, s * r], [c * 0.5, 0.87, s * 0.5]]); }
      for (let k = 0; k < n; k++) { const [a, na] = ed[k], [b, nb] = ed[(k + 1) % n]; g.triON(top, a, b, [0, 1, 0], na, nb, [0, -9, 0], SA, SA, SA); }
    } else {
      // the commonest dwarf shrub of Bahrain's desert (Tetraena qatarensis): a low cushion of many short twigs, grey-green, straw-coloured where they
      // have dried; near, with its small thick leaves
      const ZE = [0.53, 0.53, 0.4], SU = [0.7, 0.6, 0.43], LE = [0.33, 0.3, 0.22], NG = far ? 5 : 9, inn = [0, -9, 0];
      for (let q = 0; q < NG; q++) {   // (its bunches of twigs: some green, some dry, sand showing between the outer ones)
        const a = q * 2.39996 + R() * 0.5, d = (far ? 0.46 : 0.42) * Math.sqrt((q + 0.2) / NG) * (0.85 + R() * 0.35), x = Math.cos(a) * d, z = Math.sin(a) * d, r = (far ? 0.25 : 0.22) + R() * 0.07, h = (far ? 0.42 : 0.28) + R() * 0.14 + 0.45 * (0.5 - d), y = 0.34 - 0.5 * d, C = q % 4 === 2 ? SU : ZE, v = 0.72 + R() * 0.3, n = far ? 4 : 5;
        const E = [...Array(n)].map((_, k) => { const b = (k + R() * 0.6) / n * TAU, m = r * (0.8 + R() * 0.4); return [x + Math.cos(b) * m, y - (far ? 0.1 : 0.34), z + Math.sin(b) * m]; }), T = [x * 1.1, y + h, z * 1.1], NO = (P) => { const e = [P[0] - x + x * 0.6, 0.12, P[2] - z + z * 0.6], l = Math.hypot(...e); return e.map(w => w / l); };
        for (let k = 0; k < n; k++) { const P = E[k], Q = E[(k + 1) % n]; g.triON(T, P, Q, [x, 0.8, z], NO(P), NO(Q), inn, C.map(w => w * v), LE, LE); }
        if (!far) for (let k = 0; k < 4; k++) {   // (its leaves: short and thick, light and dark ones mixed, the lowest hanging over the bunch's foot)
          const b = k * 2.4 + R() * 1.2, e = 0.3 + (k + R()) / 4 * 1.3, c = Math.cos(b), t = Math.sin(b), o = Math.sin(e), u = Math.cos(e), l = 0.1 + R() * 0.09, w = 0.05 + R() * 0.034, g0 = [x + c * o * r * 0.75, y - 0.16 + (h + 0.1) * u, z + t * o * r * 0.75], N = [c * o + x, 0.35 + u, t * o + z], vl = 0.78 + R() * 0.4, cl = (R() < 0.2 ? SU : C).map(f => f * vl);
          g.triON([g0[0] + c * o * l, g0[1] + (u + 0.15) * l * 1.6, g0[2] + t * o * l], [g0[0] - t * w, g0[1], g0[2] + c * w], [g0[0] + t * w, g0[1], g0[2] - c * w], N, N, N, inn, cl, cl.map(f => f * 0.7), cl.map(f => f * 0.7));
        }
      }
      // the sand the wind has heaped up round it (a nabkha): a low mound, its tail drawn out down the wind (SK_VET; skPoVetru turns every one of them so), its foot under the ground
      const n = far ? 7 : 12, SA = [0.75, 0.665, 0.525], top = [0.1 * SK_VET[0], 0.3, 0.1 * SK_VET[1]], ed = [], a0 = Math.atan2(SK_VET[1], SK_VET[0]);
      for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, c = Math.cos(a), s = Math.sin(a), z = Math.pow(Math.max(0, c * SK_VET[0] + s * SK_VET[1]), 4), r = (0.7 + 1.05 * z) * (0.92 + R() * 0.16); ed.push([[c * r, lerp(-0.22, -0.08, z), s * r], [c * 0.4, 0.9, s * 0.4]]); }
      for (let k = 0; k < n; k++) { const [a, na] = ed[k], [b, nb] = ed[(k + 1) % n]; g.triON(top, a, b, [0, 1, 0], na, nb, [0, -9, 0], SA, SA, SA); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); if (kind === 2 && World.api.LOD.tier > 1) geo.attributes.position.skVet = true; return geo;   // (the mark on the attribute: the builder's chunks share it, not the geometry)
  }
  // the shrubs' instances turned so that their mounds' tails lie down the wind, each a little its own way (the builder turns every plant at random)
  function skPoVetru(root) {
    const M = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let n = 0;
    root.traverse(m => {
      if (!m.isInstancedMesh || !m.geometry.attributes.position.skVet) return;
      for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); M.decompose(p, q, s); const e = Math.sin(p.x * 12.9898 + p.z * 78.233) * 43758.5453; m.setMatrixAt(i, M.compose(p, q.setFromAxisAngle(Y, (e - Math.floor(e) - 0.5) * 0.7), s)); n++; }
      m.instanceMatrix.needsUpdate = true;
    });
    return n;
  }
  // on the land cover (0 the circuit's own sand, 1 the lawns and the gardens, 2 the open desert, 3 the car parks and the buildings): the
  // lawns palms with a few young trees and shrubs; the circuit's sand its young trees and shrubs, a palm here and there; the open desert
  // a shrub now and then; palms and young trees by the car parks
  const SK_WOODS = {
    n: 3, obe: true, geo: (k) => skTreeGeo(k % 3, k >= 3), cr: [0.18, 0.34, 0.24], p: [0.02, 0.2, 0.004, 0.012],
    pick(cl, R, far) {
      const r = R(), r2 = R(), r3 = R();
      const sp = cl === 1 ? (r < 0.7 ? 0 : 1) : cl === 0 ? (r < 0.2 ? 0 : r < 0.6 ? 1 : 2) : cl === 2 ? (r < 0.85 ? 2 : 1) : r < 0.6 ? 0 : 1;
      let h = sp === 0 ? 7 + r2 * 6 : sp === 1 ? 3.5 + r2 * 3.5 : 0.45 + r2 * 0.6; if (far) h *= 1.05;
      return [sp, h, h * (sp === 0 ? 0.85 + r3 * 0.25 : sp === 1 ? 0.9 + r3 * 0.3 : 2.3 + r3 * 0.9)];
    },
    at: () => skGrmi(),
  };
  // the desert's dwarf shrubs (salt and drought plants, as Bahrain's desert has: the kind and its sand mounds from the literature, how many
  // stand here an estimate): in loose groups where the ground holds a little water, on the circuit's own sand and the open desert, up to 130 m
  // from the road; none inside the barriers, on a strip of asphalt or by a wall. Their own random numbers, after the woods': every tree stays where it was
  function skGrmi() {
    const R = rng(7363), P = API.NR, out = [], sk = API.T.def.sk || {}, G = 5.2, W = skTrakovi(sk), done = new Set(), T = API.T, dI = Math.max(1, Math.floor(3.6 / T.ds));
    for (let i = 0; i < T.N; i += dI) for (let a = -130; a <= 130; a += G * 0.7) {
      const kx = Math.round((T.px[i] + T.nx[i] * a) / G), kz = Math.round((T.pz[i] + T.nz[i] * a) / G), key = kx * 65536 + kz; if (done.has(key)) continue; done.add(key);
      const r1 = R(), r2 = R(), r3 = R(), x = (kx + (R() - 0.5) * 0.9) * G, z = (kz + (R() - 0.5) * 0.9) * G;
      const n = P.n1(x * 1.1 + 830, z * 1.1 - 210), p = sstep(0.42, 0.66, n) * 0.5 + 0.05; if (r1 > p) continue;
      if (nrLCf(x, z, 0) + nrLCf(x, z, 2) < 0.92) continue;
      const q = nrNear(x, z); if (q.i >= 0 && (q.dd < 3 || skLat(x, z, q.i) < 2.2)) continue;
      if (skDrugi(W, null, x, z) < 1.6) continue;
      const h = 0.34 + r2 * r2 * 0.85; out.push([x, z, 2, h, h * (2 + r3 * 1.7)]);
    }
    return out;
  }
  const skTrakovi = (sk) => { const W = []; for (const [S, hw] of [[sk.svc || [], 2.5], [sk.alt || [], 9]]) for (let k = 0; k < S.length;) { const n = Math.abs(S[k]), p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); W.push({ p, HW: hw }); k += 1 + n * 2; } return W; };   // (the strips of asphalt on the ground: the service roads, the other layouts)

  // the ground's shader (LK.ground; in place of World's grassLook, which leaves a material it finds marked): where the vertex colours
  // are green (the watered lawns) grassLook's lighter and darker patches and clumps, its loud green toned down; elsewhere sand: the grass
  // picture's blades and flowers taken out (a little of its light and dark kept: grain), patches tens of metres across, ripples across
  // the wind and grains near the camera (world-space noise: no texture, no extra draw)
  // (uSkMok: how wet the ground is, 0..1 (race.water, World.ext.sakhir below); skMok: sand in that wet: darker and browner, unevenly, as it soaks and drains)
  const SK_MOK = { value: 0 };
  // (uSkNoc: the night, 0 till dusk .. 1: the grains and pebbles, about a pixel wide from the camera behind the car, fainter then: the masts light them evenly
  // from all sides, and in that light they shimmered as the car drove)
  const SK_NOC = { value: 0 }, skNoc = (brez = 0) => sstep(0.5, 0.9, typeof Render !== 'undefined' && Render.show ? Render.show.todK : brez);
  const SK_GLSL = [
    'varying vec2 vSkW; varying float vSkD; uniform vec3 uSkAvg; uniform float uSkMok, uSkNoc;',
    'float skHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }',   // (no sine: steady on phones' GPUs)
    'float skNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(skHash(i), skHash(i + vec2(1.0, 0.0)), u.x), mix(skHash(i + vec2(0.0, 1.0)), skHash(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'vec3 skMok(vec3 c) { return uSkMok <= 0.0 ? c : c * mix(vec3(1.0), vec3(0.76, 0.71, 0.63) * (0.88 + 0.24 * skNoise(vSkW * 0.12 + 47.0)), uSkMok); }'].join('\n');
  let skAvg = [0.35, 0.49, 0.22];
  // the sand's vertex colour at (x, z): pale beige sand (desert dust with limestone, not a beach's yellow), darker grit, paler drifts (own: how much of it is the circuit's own sand: graded, more
  // even; raw: without the small noise v, which colMod lays over all its classes)
  const skPesek = (P, x, z, own = 1, raw = 0) => {
    const n1 = P.n5(x * 0.5 + 300, z * 0.5 - 120), n3 = P.n1(x * 0.35 + 510, z * 0.35 + 90), v = raw ? 1 : 0.95 + 0.1 * P.n3(x * 1.3 - 70, z * 1.3 + 40);
    const grit = sstep(0.45, 0.75, n3) * lerp(0.75, 0.35, own), drift = sstep(0.55, 0.85, n1) * (1 - grit);
    return [[2.24, 1.82, 2.46], [1.45, 1.14, 1.61], [2.74, 2.16, 3.14]].map(([s, g, d]) => lerp(lerp(s, g, grit), d, drift) * v);
  };
  // the colour of the wind's sand (skPesek's middle one) over the grass picture's average, for the shaders (once skAvg is known)
  const SK_PESEK = [2.24, 1.45, 2.74], skPes = () => SK_PESEK.map((v, k) => (v * skAvg[k] * 0.98).toFixed(3)).join(', ');
  const SK_UTR = 0.86;
  function skGround(m) {
    const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22]; skAvg = avg;
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uSkAvg = { value: new THREE.Vector3(avg[0], avg[1], avg[2]) }; sh.uniforms.uSkMok = SK_MOK; sh.uniforms.uSkNoc = SK_NOC;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSkW; varying float vSkD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvSkW = (modelMatrix * vec4(transformed, 1.0)).xz; vSkD = -mvPosition.z;');
      // (skVz: how much of the drawn relief, js/vzmetenje.js's sand waves (its uVzK, on the same place's own light and shade), shows here: next to none on the lawns and the car parks, which are
      // level, and on the sand in patches some tens of metres across, the rest of it graded smooth. In low detail there is no relief, the word is not used then)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nfloat skVz = 1.0;\n#define uVzK (uVzK * skVz)\n' + SK_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 base = vColor * uSkAvg;   // (the colour the vertex colours mean: over the grass picture's average)
          float utr = 1.0 - smoothstep(1.11, 1.17, vColor.b / max(vColor.r, 0.01));   // (the packed sand between the road and the barriers: LK.verge gives it less blue, SK_UTR, taken back here)
          base.b /= mix(1.0, ${SK_UTR.toFixed(2)}, utr);
          float gz = clamp((base.g - max(base.r, base.b)) * 8.0, 0.0, 1.0), zr = 1.0 - 0.75 * uSkNoc, near = (1.0 - smoothstep(60.0, 150.0, vSkD)) * mix(1.0, zr, 0.5);
          float n1 = skNoise(vSkW * 0.03) * 0.6 + skNoise(vSkW * 0.09 + 11.3) * 0.4, n2 = skNoise(vSkW * 0.6 + 3.7) * 0.6 + skNoise(vSkW * 1.9 + 9.1) * 0.4;
          float par = smoothstep(0.3, 0.7, smoothstep(0.8, 0.93, base.b / max(base.r, 0.01)) + (n2 - 0.5) * 0.7 + (skNoise(vSkW * 0.22 + 63.0) - 0.5) * 0.5) * step(0.78, base.b / max(base.r, 0.01)) * (1.0 - gz);   // (the car parks: a grey of their own among the sands)
          float gg = smoothstep(0.2, 0.8, gz + (n2 - 0.5) * 0.4);   // (a lawn ends on the sand along a ragged line, not in a wide smear of the two colours)
          vec3 pes = vec3(SK_PES); base = mix(base, pes * dot(base, vec3(0.3, 0.59, 0.11)) / dot(pes, vec3(0.3, 0.59, 0.11)), (1.0 - gg) * min(1.0, gz * 3.0));   // (the sand's hue at the ground's own brightness: no pale ring round a lawn)
          base = mix(base, pes * dot(base, vec3(0.3, 0.59, 0.11)) / dot(pes, vec3(0.3, 0.59, 0.11)), (1.0 - gg) * (1.0 - par) * smoothstep(0.76, 0.84, base.b / max(base.r, 0.01)));   // (a car park's edge: the asphalt ends ragged under the sand, no wide smear of grey)
          vec3 gc = diffuseColor.rgb;
          gc *= mix(1.0, 0.86 + 0.28 * n1, gg); gc *= 1.0 + gg * (n2 - 0.5) * 0.2 * near;
          float L = dot(gc, vec3(0.3, 0.59, 0.11)); gc = mix(gc, mix(vec3(L), gc, 0.42) * vec3(1.1, 0.94, 0.86), gg * 0.86);
          float sn = skNoise(vSkW * 0.055 + 51.0) * 0.55 + skNoise(vSkW * 0.37 + 17.0) * 0.45, suh = smoothstep(0.42, 0.74, sn); gc = mix(gc, vec3(L) * vec3(1.27, 1.12, 0.78), suh * 0.64 * gg);
          gc = mix(gc, pes * diffuse * 0.8, gg * 0.6 * smoothstep(0.62, 0.8, skNoise(vSkW * 0.19 + 7.0) * 0.55 + n2 * 0.45));   // (bare spots, the sand showing through)
          gc *= 1.0 - 0.2 * gg * smoothstep(0.5, 0.75, skNoise(vSkW * 0.13 + 87.0)) * (1.0 - suh);   // (straw where the sprinklers do not reach)
          float tl = dot(texelColor.rgb, vec3(0.3, 0.59, 0.11)) / dot(uSkAvg, vec3(0.3, 0.59, 0.11));
          float rip = skNoise(vec2(dot(vSkW, vec2(0.83, 0.55)) * 1.4, dot(vSkW, vec2(-0.55, 0.83)) * 0.22));
          float near2 = (1.0 - smoothstep(25.0, 80.0, vSkD)) * zr, near3 = (1.0 - smoothstep(10.0, 32.0, vSkD)) * zr, pel = smoothstep(0.68, 0.86, skNoise(vSkW * 4.7 + 17.0));   // (pale grains near the camera)
          vec2 wp = vSkW + (vec2(skNoise(vSkW * 0.9 + 5.0), skNoise(vSkW * 0.9 + 31.0)) - 0.5) * 1.6;   // (the patches' edges ragged)
          float gv = smoothstep(0.5, 0.8, skNoise(wp * 0.16 + 41.0) * 0.6 + skNoise(wp * 0.55 + 7.7) * 0.4), dr = smoothstep(0.55, 0.85, skNoise(wp * 0.11 + 73.0) * 0.7 + skNoise(wp * 0.42 + 23.0) * 0.3) * (1.0 - gv);   // (gravel lying in the sand, paler drifts: soft edges, a few metres across)
          float fg = skNoise(vSkW * 9.3 + 3.1) * near2 * 0.5 + skNoise(vSkW * 21.0 + 13.0) * near3 * 0.5, st = smoothstep(0.7, 0.9, skNoise(vSkW * 7.3 + 29.0)) * near2 * (0.25 + gv) * (1.0 - utr);   // (the grain; single darker pebbles, more in the gravel)
          vec3 sc = diffuse * base * (0.93 + 0.14 * n1) * (1.0 + ((n2 - 0.5) * 0.12 + (rip - 0.5) * 0.08) * near) * (1.0 + pel * 0.05 * near2) * mix(1.0, tl, 0.16 * zr);
          float gvd = 1.0 - smoothstep(110.0, 260.0, vSkD);
          sc *= mix(vec3(1.0), vec3(0.87, 0.85, 0.84), gv * gvd) * (1.0 + dr * 0.06 * gvd) * (1.0 + (fg - 0.25 * (near2 + near3)) * 0.3) * (1.0 - st * 0.22);
          // the packed sand by the road (bonded against the wind): one even tone, a shade darker, a crust worn through in small spots to the loose, paler sand
          if (utr > 0.0) {
            float kr = smoothstep(0.6, 0.72, skNoise(wp * 0.8 + 57.0) * 0.55 + skNoise(vSkW * 3.1 + 7.0) * 0.45) * near;
            sc = mix(sc, diffuse * base * vec3(0.905, 0.895, 0.885) * (0.95 + 0.1 * n1) * (1.0 + (n2 - 0.5) * 0.07 * near) * (1.0 + (fg - 0.25 * (near2 + near3)) * 0.42) * (1.0 + 0.09 * kr), utr);
            // (the binder sprayed over it holds the grains in heavier, darker clumps; between them, along the wind, the loose sand lies bare and pale)
            float ve = skNoise(vec2(dot(wp, vec2(0.83, 0.55)) * 0.34, dot(wp, vec2(-0.55, 0.83)) * 0.09) + 19.0) * 0.55 + skNoise(wp * 0.7 + 83.0) * 0.25 + skNoise(vSkW * 2.6 + 33.0) * 0.2, da = 1.0 - smoothstep(70.0, 190.0, vSkD);
            sc *= mix(vec3(1.0), mix(vec3(0.88, 0.868, 0.855), vec3(1.06, 1.055, 1.04), smoothstep(0.3, 0.68, ve)), utr * da * (1.0 - 0.6 * uSkMok));
          }
          // the shallow washes of the gravel plain: where the rare rain runs off, ribbons of fine pale sand a few metres wide winding through it, gravel left along their banks
          float su = (1.0 - gg) * (1.0 - par) * (1.0 - utr) * (1.0 - smoothstep(160.0, 380.0, vSkD));
          if (su > 0.0) {
            vec2 sp = vSkW * 0.016 + (vec2(skNoise(vSkW * 0.035 + 5.0), skNoise(vSkW * 0.035 + 61.0)) - 0.5) * 0.9;
            float gr = abs(skNoise(sp + 307.0) - 0.5) + (n2 - 0.5) * 0.035, st2 = smoothstep(0.35, 0.6, skNoise(vSkW * 0.011 + 401.0)) * su;
            float dno = 1.0 - smoothstep(0.03, 0.045, gr), breg = smoothstep(0.03, 0.05, gr) * (1.0 - smoothstep(0.06, 0.12, gr));
            sc *= mix(vec3(1.0), vec3(1.1, 1.085, 1.05), dno * st2) * mix(vec3(1.0), vec3(0.87, 0.86, 0.85), breg * st2 * (0.6 + 0.8 * n2));
          }
          // the stones of the limestone plain: single flat ones 5-22 cm across, each in its own cell of the ground, close together in the gravelly patches, lit from the sun's side
          float kam = (1.0 - gg) * (1.0 - par) * (1.0 - utr) * (1.0 - smoothstep(38.0, 75.0, vSkD));
          if (kam > 0.0) {
            vec2 sm = vec2(0.6, 0.8);
            #if NUM_DIR_LIGHTS > 0
              sm = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xz + 1e-4);
            #endif
            float gos = 0.05 + 0.5 * smoothstep(0.42, 0.72, skNoise(wp * 0.07 + 111.0) * 0.55 + skNoise(wp * 0.31 + 19.0) * 0.45);
            for (int k = 0; k < 2; k++) {
              float cl = k == 0 ? 0.62 : 0.34; vec2 q = vSkW / cl + float(k) * 31.7, ce = floor(q); float h = skHash(ce + 3.0);
              if (h > gos) continue;
              float h2 = skHash(ce + 71.0), h3 = skHash(ce + 137.0), ra = 0.07 + 0.11 * h2 * h2, mv = vSkD * 0.0011 / cl + 0.02; vec2 d = fract(q) - 0.5 - (vec2(h2, h3) - 0.5) * 0.5;
              float an = h3 * 6.2832, e = length(vec2(dot(d, vec2(cos(an), sin(an))), dot(d, vec2(-sin(an), cos(an))) * 1.5)) + (skNoise(q * 6.0) - 0.5) * 0.07;
              float se = length(d + sm * ra * 0.5), ka = 1.0 - smoothstep(ra - mv, ra + mv, e), sen = (1.0 - smoothstep(ra * 0.8, ra * 1.15 + mv, se)) * (1.0 - ka);
              sc *= 1.0 - 0.32 * sen * kam * (1.0 - 0.7 * uSkMok);
              sc = mix(sc, diffuse * base * mix(vec3(0.72, 0.75, 0.8), vec3(1.13, 1.16, 1.2), skHash(ce + 211.0)) * (1.0 + 0.12 * clamp(dot(d, sm) / ra, -1.0, 1.0)), ka * kam * 0.85);
            }
          }
          // the limestone itself, where the wind keeps the sand thin: low pale plates, their cracks filled with sand, their ragged rim breaking up under it
          float apn = (1.0 - gg) * (1.0 - par) * (1.0 - utr) * (1.0 - smoothstep(170.0, 420.0, vSkD));
          if (apn > 0.0) {
            float am = skNoise(wp * 0.021 + 211.0) * 0.62 + skNoise(wp * 0.075 + 163.0) * 0.38 + (n2 - 0.5) * 0.09, pl = smoothstep(0.53, 0.575, am) * apn;
            if (pl > 0.0) {
              vec2 q = vec2(dot(vSkW, vec2(0.83, 0.55)) / 3.4, dot(vSkW, vec2(-0.55, 0.83)) / 1.9) + (vec2(skNoise(vSkW * 0.9 + 3.0), skNoise(vSkW * 0.9 + 47.0)) - 0.5) * 0.8 + (vec2(skNoise(vSkW * 3.7 + 13.0), skNoise(vSkW * 3.7 + 29.0)) - 0.5) * 0.22, ce = floor(q), id = ce; float f1 = 9.0, f2 = 9.0;
              if (vSkD < 95.0) for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) {
                vec2 c = ce + vec2(float(i), float(j)), d = c + vec2(skHash(c + 7.0), skHash(c + 91.0)) - q; float e = dot(d, d);
                if (e < f1) { f2 = f1; f1 = e; id = c; } else if (e < f2) f2 = e;
              }
              float bz = 1.0 - smoothstep(45.0, 95.0, vSkD), sir = 0.13 * n2 * n2 + 0.0008 * vSkD, ro = sqrt(f2) - sqrt(f1);
              float raz = (1.0 - smoothstep(sir, sir + 0.07, ro)) * bz, pok = smoothstep(0.36, 0.6, skNoise(wp * 0.23 + 197.0) * 0.6 + skNoise(wp * 0.9 + 83.0) * 0.4);   // (raz: the cracks; pok: sand blown over the plates)
              vec3 ap = diffuse * dot(base, vec3(0.3, 0.59, 0.11)) * vec3(1.09, 1.05, 0.97) * (1.0 + (skHash(id + 5.0) - 0.5) * 0.1 * bz) * (0.94 + 0.12 * n1) * (1.0 + (n2 - 0.5) * 0.16 * near) * (1.0 + (fg - 0.25 * (near2 + near3)) * 0.22);
              ap = mix(ap, sc * 0.8, raz * 0.6 * smoothstep(0.3, 0.6, skNoise(vSkW * 0.55 + 141.0)));
              sc = mix(sc, ap, pl * (1.0 - 0.92 * pok) * 0.85);
            }
          }
          if (par > 0.0) {   // (old asphalt: resurfaced in large pieces, bleached and worn in patches, the wind's sand lying across it in long drifts)
            float vet = skNoise(vec2(dot(vSkW, vec2(-0.55, 0.83)) * 0.38 + n2 * 0.7, dot(vSkW, vec2(0.83, 0.55)) * 0.07 + n1 * 1.2));
            vec3 pa = diffuse * base * (0.82 + 0.34 * n1) * (1.0 - 0.14 * smoothstep(0.55, 0.62, skNoise(wp * 0.075 + 131.0))) * (0.9 + 0.2 * n2) * (1.0 + (fg - 0.25 * (near2 + near3)) * 0.42);
            pa = mix(pa, diffuse * pes * (0.94 + 0.12 * n2), smoothstep(0.42, 0.85, vet * 0.45 + n1 * 0.55) * (0.3 + 0.35 * n2));
            sc = mix(sc, pa, par);
          }
          // the rain: the sand dark and brown, shallow pools standing in its hollows (the packed ground lets little through), a dark damp rim round them
          sc = mix(skMok(sc), sc * mix(1.0, 0.72, uSkMok), par);
          if (uSkMok > 0.0) {
            float lu = skNoise(wp * 0.085 + 151.0) * 0.62 + skNoise(wp * 0.33 + 67.0) * 0.38, lk = uSkMok * (1.0 - gg) * (1.0 - utr);
            sc *= 1.0 - 0.2 * lk * smoothstep(0.62, 0.75, lu);
            sc = mix(sc, vec3(0.4, 0.42, 0.44) * (0.92 + 0.16 * n1), lk * 0.6 * smoothstep(0.755, 0.79, lu));
          }
          skVz = mix(mix(0.05, 0.42, smoothstep(0.6, 0.78, skNoise(wp * 0.05 + 91.0) * 0.6 + skNoise(wp * 0.17 + 13.0) * 0.4)) * (0.6 + 0.8 * n2) * (1.0 - 0.9 * par) * (1.0 - 0.9 * utr) * (1.0 - 0.6 * uSkMok), 0.05, smoothstep(0.0, 0.12, gz));
          diffuseColor.rgb = mix(sc, gc, gg);
        }`.replace(/SK_PES/g, skPes()));
    };
    m.customProgramCacheKey = () => 'skGround';
    m.needsUpdate = true;
  }
  // the colour a side road's strip fades into at its end (LK.stranskaBarva; World.cesta.stranske's strips are on a clone of the asphalt's
  // material): the ground's vertex colours mean a colour over the grass picture's average (skGround), the strip's over the asphalt's
  // (js/tex.js: about 0.40, 0.41, 0.43; the end takes 1.2 times the colour it is given), so the sand shows as sand there, not lilac
  const SK_ASF = [0.40 * 1.2, 0.41 * 1.2, 0.43 * 1.2];
  const skStranska = (x, z, g) => { const c = g(x, z); return [c[0] * skAvg[0] / SK_ASF[0], c[1] * skAvg[1] / SK_ASF[1], c[2] * skAvg[2] / SK_ASF[2]]; };

  // the ways on the ground (def.sk.svc: OSM's highway=service, 5 m wide; def.sk.alt: the asphalt of the circuit's other layouts, 13 m wide,
  // the drag strip (a negative count) 18 m): plain asphalt on the terrain, its two edges every 4 m, 8 cm over it and drawn over it; the
  // service roads not inside the barriers (the run-offs are the builder's), their edge drawn in to 0.5 m from a barrier close by (left out where
  // less than 3.5 m of the 5 would be left), the other layouts up to 1.5 m from
  // the barriers (they end at them, closed off); the trees and the people off them
  // how far past the barrier on its side of the road a point is (negative: inside it, in the run-off; i: the road's nearest index)
  const skLat = (x, z, i) => { const T = API.T, lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(lat) - (lat > 0 ? T.br[i] : T.bl[i]); };
  // (laid in cells of SK_WAY m, the cells in one mesh in the order of the track nearest them, so the stretch js/perf-mesta.js draws of
  // it (the triangles from the first in view to the last) is shorter; a strip going from one cell into the next starts there again from
  // its last row: the same triangles, one draw as before)
  const SK_WAY = 128, SK_FADE = 9, SK_SVC = [0.98, 0.95, 0.89];   // (SK_SVC: the service roads' asphalt, also of their strips through the gates: LK.dovoz)
  // the ground's vertex colour c as the eye sees it on average: over the grass picture's average, the green toned down as skGround does it
  const skVidna = (c) => {
    const b = c.map((v, k) => v * skAvg[k]), gz = clamp((b[1] - Math.max(b[0], b[2])) * 8, 0, 1), gg = sstep(0.2, 0.8, gz), L = b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11, ps = Math.min(1, gz * 3), pes = SK_PESEK.map((v, k) => v * skAvg[k]), pL = pes[0] * 0.3 + pes[1] * 0.59 + pes[2] * 0.11;
    return b.map((v, k) => lerp(lerp(v, pes[k] * L / pL, (1 - gg) * ps), lerp(v, lerp(L, v, 0.5) * [1.08, 0.93, 0.86][k], gg * 0.8), gg));   // (gg twice: the tone-down, and its share against the sand)
  };
  // a strip's colour where it runs out: the ground's own, sand or lawn (skVidna, the strip's over the asphalt's average); straight from the
  // look's colMod: the ground's cached vertex colours (nrGCol) wait for the trees' shade
  const skTla = (x, z) => { const c = [0, 0, 0]; API.NR.colMod(x, z, c); const v = skVidna(c); return [v[0] / 0.4, v[1] / 0.41, v[2] / 0.43]; };
  // the distance from (x, z) to the nearest other strip's edge (own: the strip's own points, left out)
  const skDrugi = (L, own, x, z, o) => { let d = 1e9; for (const w of L) { if (w.p === own) continue; const P = w.pts || w.p; for (let q = 0; q + 1 < P.length; q++) {
    if (w.why && (w.why[q] === 1 || w.why[q + 1] === 1)) continue;   // (not where it is itself left out at the barriers)
    const [ax, az] = P[q], [bx, bz] = P[q + 1], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1), e = Math.hypot(ax + ex * t - x, az + ez * t - z) - w.HW; if (e < d) { d = e; if (o) o.col = w.col; } } } return d; };
  // sand blown over the service roads: ragged along both edges, thin drifts and dust across (the ground's sand colour). skRob: how far in from
  // the strip's left and right edge a vertex lies, m (an edge that runs inside another strip or a side road counts as far in: no sand there)
  function skNanos(m) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uSkMok = SK_MOK; sh.uniforms.uSkNoc = SK_NOC;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 skRob; attribute vec3 skTl; varying vec2 vSkW; varying float vSkD; varying vec2 vSkR; varying vec3 vSkT;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvSkW = (modelMatrix * vec4(transformed, 1.0)).xz; vSkD = -mvPosition.z; vSkR = skRob; vSkT = skTl;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSkR; varying vec3 vSkT;\n' + SK_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          float rob = min(vSkR.x, vSkR.y), n1 = skNoise(vSkW * 0.35 + 3.0), n2 = skNoise(vSkW * 1.7 + 9.0), n3 = skNoise(vSkW * 0.08 + 21.0);
          // (how far in the sand reaches: from a bare 0.4 m to 2.8 m, over some 10-25 m of the road, each side its own; thinning out evenly, the fine noise only in the thin of it)
          // (on a lawn or a car park less than half of that: no pale sand band between the road and the grass; the other layouts' wide asphalt, no longer driven on, twice as far)
          float sirok = 1.0 - smoothstep(0.01, 0.05, vColor.r - vColor.b), tr = max(smoothstep(0.0, 0.05, vSkT.g - max(vSkT.r, vSkT.b)), smoothstep(0.84, 0.91, vSkT.b / max(vSkT.r, 0.01)));   // (sirok: that asphalt, by its cooler grey)
          float p = 0.0, rmx = 2.8 + 3.4 * sirok;
          if (rob < rmx) { float sr = step(vSkR.x, vSkR.y) * 37.0, sir = 0.4 + 2.4 * smoothstep(0.28, 0.66, skNoise(vSkW * 0.05 + 5.0 + sr) * 0.65 + skNoise(vSkW * 0.14 + 31.0 + sr) * 0.35); sir *= (1.0 - 0.65 * tr) * (1.0 + 1.2 * sirok); p = 1.0 - clamp(rob / sir, 0.0, 1.0); }   // (further in there is none: not worked out there)
          float s = 0.95 * clamp(p * p * (1.6 - 0.6 * p) + (n1 * 0.4 + n2 * 0.6 - 0.5) * 1.3 * p * (1.0 - p), 0.0, 1.0), tl = 0.75 * (1.0 - smoothstep(0.15, 0.9, rob));   // (at the very edge the ground's own colour there, so a lawn or dark grit has no bright rim)
          s = max(s, smoothstep(0.66, 0.9, n3 * 0.55 + n1 * 0.3 + n2 * 0.15) * 0.45);
          s = max(s, 0.05 + 0.13 * n1);
          float dn = mix(1.0, 0.9 + 0.2 * skNoise(vSkW * 9.3), 1.0 - smoothstep(20.0, 70.0, vSkD));
          diffuseColor.rgb *= 1.0 + ((skNoise(vSkW * 11.0 + 3.0) - 0.5) * 0.26 + (n2 - 0.5) * 0.14) * (1.0 - smoothstep(18.0, 65.0, vSkD));   // (the stone in the worn asphalt)
          // (the other layouts' wide asphalt: laid in three strips, their joints, bleached and worn patches, sand in long drifts down the wind)
          if (sirok > 0.0) {
            float u = vUv.x * 4.0 / 4.33, w = vUv.y * 4.0 / 60.0 + skHash(vec2(floor(u), 7.0)), dj = min(abs(fract(u + 0.5) - 0.5) * 4.33, abs(fract(w + 0.5) - 0.5) * 60.0), sw = 0.03 + 0.0012 * vSkD;
            float vet = skNoise(vec2(dot(vSkW, vec2(-0.55, 0.83)) * 0.45 + n2 * 0.7, dot(vSkW, vec2(0.83, 0.55)) * 0.07 + n1 * 0.8));
            vec3 a = diffuseColor.rgb * (0.92 + 0.14 * skHash(vec2(floor(u), floor(w)))) * (0.96 + 0.32 * n3) * vec3(1.05, 1.02, 0.96) * (1.0 - 0.12 * smoothstep(0.55, 0.75, n1));
            a *= 1.0 - 0.24 * (1.0 - smoothstep(sw * 0.5, sw * 1.6, dj)) * (1.0 - smoothstep(35.0, 120.0, vSkD));
            diffuseColor.rgb = mix(diffuseColor.rgb, a, sirok); s = max(s, sirok * smoothstep(0.42, 0.84, vet * 0.45 + n3 * 0.2 + n1 * 0.35) * (0.3 + 0.35 * n2));
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, skMok(mix(vec3(SK_PES), vSkT, tl)) * dn, s);
        }`.replace('SK_PES', skPes()));
    };
    m.customProgramCacheKey = () => 'skNanos';
  }
  function skWays({ root, exclPush, CR, naCesti }, ways, tex, st) {
    const na = (p) => !!naCesti && naCesti(p[0], p[1], -1.8);   // (on a side road's asphalt: World.cesta's, def.stranske)
    const rbs = new Map(), rbAt = (x, z) => { const k = Math.floor(x / SK_WAY) + ',' + Math.floor(z / SK_WAY); let rb = rbs.get(k); if (!rb) rbs.set(k, rb = new RB(true)); return rb; };
    const L = [];
    for (const [S, hw, gap, col] of ways) for (let k = 0; k < S.length;) {
      const n0 = S[k], n = Math.abs(n0), HW = n0 < 0 ? hw[1] : hw[0], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); k += 1 + n * 2;
      if (n > 1) L.push({ p, HW, gap, col });
    }
    const rob = (x, z) => { const q = nrNear(x, z); return q.i < 0 ? 1e9 : Math.min(q.dd, skLat(x, z, q.i)); };   // (the same, also inside it: negative)
    const past = (x, z) => { const q = nrNear(x, z); return q.i < 0 ? 1e9 : q.dd; };   // (metres past the barrier)
    for (const w of L) {   // (first which points of every way are drawn: an end meets only what is there)
      const { p, HW, gap } = w;
      const n = p.length, pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]);
      const M = pts.length, on = naCesti ? pts.map(na) : null, al = [0]; for (let q = 1; q < M; q++) al.push(al[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
      // why a point is left out: 1 the barriers (the service roads not inside the run-offs' barriers), 2 the side road drawn there already (one step over its end, no gap), 0 kept
      const why = pts.map(([x, z], q) => { const nn = nrNear(x, z); if (nn.i >= 0 && (gap > 3 ? Math.min(nn.dd, skLat(x, z, nn.i)) < 1.5 : nn.dd < gap)) return 1;
        return gap < 3 && on && on[q] && on[Math.max(0, q - 1)] && on[Math.min(M - 1, q + 1)] ? 2 : 0; });   // (a service road goes on over the side roads' strips: the same OSM way, in one width)
      w.pts = pts; w.why = why; w.al = al; w.on = on;
    }
    for (const { p, HW, gap, col, pts, why, al, on } of L) {
      const M = pts.length;
      for (let q0 = 0; q0 < M; q0++) {
        if (why[q0]) continue; let q1 = q0; while (q1 + 1 < M && !why[q1 + 1]) q1++;   // (a run: q0 .. q1)
        if (q1 === q0) continue;   // (one point alone: no strip)
        // its ends: into another strip or a side road as they are; a wide one at the barriers to them on both edges; a closed ring has none; the others fade into the sand, asphalt at a gravel way (or gravel at an asphalt one) into its colour
        const oc = [null, null], end = (q, w, j) => { const o = {}; if (w !== 2 && !ring && skDrugi(L, p, pts[q][0], pts[q][1], o) < 2 && o.col !== col) { oc[j] = o.col; return 1; } return end0(q, w); }, ring = q0 === 0 && q1 === M - 1 && Math.hypot(pts[0][0] - pts[q1][0], pts[0][1] - pts[q1][1]) < 1, end0 = (q, w) => (w === 2 || ring || skDrugi(L, p, pts[q][0], pts[q][1]) < 2 || (on && on[q]) ? 0 : w === 1 && gap < 3 ? 2 : 1), e0 = end(q0, q0 ? why[q0 - 1] : 0, 0), e1 = end(q1, q1 + 1 < M ? why[q1 + 1] : 0, 1), len = al[q1] - al[q0], fd = Math.min(SK_FADE, len / 2);
        // (a service road that meets the strip through a gate: down to the strip's 3.5 m over the last SK_FADE m)
        const nar = (e, q) => (gap > 3 && on && on[e] && why[e === q0 ? q0 - 1 : q1 + 1] === 1 ? Math.max(0, 1 - Math.abs(al[q] - al[e]) / fd) : 0);
        let prev = -1, prb = null, pRow = null;
        const lay = (x, z, dx, dz, along, f, ext, to, wd = HW, up = 0) => {   // (one row across; f: how much of the sand's colour; ext: +-1 to the barrier along the way's direction)
          const nx = -dz, nz = dx, row = [-wd, wd].map(o => { let px = x + nx * o, pz = z + nz * o;
            if (ext) for (let g = 0; g < 24 && past(px, pz) > 1; g++) { px += dx * ext; pz += dz * ext; }
            if (gap > 3) for (let g = 0; g < 12 && rob(px, pz) < 0.5; g++) { px += (x - px) * 0.12; pz += (z - pz) * 0.12; }   // (a service road close along the barrier: narrower there, not broken off)
            if (gap < 3) for (let g = 0; g < 12 && past(px, pz) < 0.6; g++) { px += (x - px) * 0.12; pz += (z - pz) * 0.12; }   // (an edge that would lie inside the barrier: back to it)
            return [px, nrGround(px, pz) + 0.08 + up - (to ? 0 : 0.05 * f), pz]; });   // (left to right in the way's direction: (nx, nz) its right)
          let hrb = 0; if (gap > 3) for (const k of [0.25, 0.5, 0.75]) for (const a of [-2, 0, 2]) hrb = Math.max(hrb, nrGround(lerp(row[0][0], row[1][0], k) + dx * a, lerp(row[0][2], row[1][2], k) + dz * a) + 0.03 - lerp(row[0][1], row[1][1], k)); if (hrb < 0.5) { row[0][1] += hrb; row[1][1] += hrb; }   // (over a ridge of the ground between its edges and rows: the sand came through)
          const c = row.map(e => { if (f <= 0) return col; const t = to || skTla(e[0], e[2]); return [lerp(col[0], t[0], f), lerp(col[1], t[1], f), lerp(col[2], t[2], f)]; });
          const rb = rbAt(x, z), uv = row.map((e, j) => [j * wd / 2, along / 4]);
          const cv = row.map(e => na([e[0], e[2]]) || skDrugi(L, p, e[0], e[2]) < 0.1), sr = [cv[0] ? 6 : 0, cv[1] ? 6 : 2 * wd, cv[0] ? 6 : 2 * wd, cv[1] ? 6 : 0];   // (skNanos)
          const tl = row.map(e => { const t = skTla(e[0], e[2]); return [t[0] * 0.4, t[1] * 0.41, t[2] * 0.43]; });   // (the ground's own colour at both edges: skNanos)
          const pusti = (w, t) => { (rb.Q || (rb.Q = [])).push(...w); (rb.K || (rb.K = [])).push(...t[0], ...t[1]); };
          if (prev >= 0 && rb !== prb) { prev = rb.row(pRow[0], pRow[2], pRow[1]); pusti(pRow[3], pRow[4]); }   // (into the next piece: its last row again, there)
          const r = rb.row(row, c, uv); pusti(sr, tl);
          if (prev >= 0) rb.link(prev, r, 0, 1); prev = r; prb = rb; pRow = [row, uv, c, sr, tl];
        };
        for (let q = q0; q <= q1; q++) {
          const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(M - 1, q + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / dl, dz = (b[1] - a[1]) / dl;
          const f = Math.max(e0 === 1 ? 1 - (al[q] - al[q0]) / fd : 0, e1 === 1 ? 1 - (al[q1] - al[q]) / fd : 0, 0);
          if (q === q0 && e0 === 2) lay(x, z, dx, dz, al[q] - 2, 0, -1);
          lay(x, z, dx, dz, al[q], f * f * (3 - 2 * f), 0, al[q] - al[q0] < al[q1] - al[q] ? oc[0] : oc[1], HW - (HW - 1.75) * Math.max(nar(q0, q), nar(q1, q)), gap > 3 && on && on[q] ? 0.04 : 0);
          if (q === q1 && e1 === 2) lay(x, z, dx, dz, al[q] + 2, 0, 1);
          const nn = nrNear(x, z); exclPush(x, z, HW + 1.5); if (q % 2 === 0 && nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, HW + 0.5);   // (every point: every other one left holes a palm or a canopy stood in)
          st.road += 4;
        }
        q0 = q1;
      }
    }
    const mat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    skNanos(mat);
    const one = new RB(true), Q = [], K = [], at = (k) => { const [i, j] = k.split(',').map(Number), q = nrNear((i + 0.5) * SK_WAY, (j + 0.5) * SK_WAY); return q.i < 0 ? 1e9 : q.i; };
    for (const [, rb] of [...rbs].map(([k, rb]) => [at(k), rb]).sort((a, b) => a[0] - b[0])) {
      const b = one.n; one.P.push(...rb.P); one.C.push(...rb.C); one.U.push(...rb.U); Q.push(...rb.Q); K.push(...rb.K); for (const i of rb.I) one.I.push(i + b); one.n += rb.n; }
    if (!one.empty) { const g = one.geometry(); g.setAttribute('skRob', new THREE.Float32BufferAttribute(Q, 2)); g.setAttribute('skTl', new THREE.Float32BufferAttribute(K, 3)); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'sakhir ways'; root.add(m); }
  }

  // the run-offs' asphalt (the shared builder's own mesh; here only its look): laid in strips 4.2 m wide along the lap, their joints and slightly
  // different tones, a cross joint every 70 m (each strip's in its own place), worn patches, and the wind's sand: thin streaks lying on it, thicker towards the barrier.
  // skPas: metres past the road's edge, metres to the barrier, metres along the lap, metres to the asphalt's own outer edge (where it runs out it narrows to
  // nothing across the sand: ragged there under the blown sand, no cut line)
  function skIzletne(out, tex) {
    const T = API.T, N = T.N, by = new Map(), mats = new Set();
    out.root.traverse(o => {
      const m = o.isMesh && o.material; if (!m || Array.isArray(m) || m.map !== tex.asphalt || !m.vertexColors || m.polygonOffset || m === out.asphaltMat || o.name || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return;
      if (!by.has(m)) by.set(m, []); by.get(m).push(o);
    });
    const nV = (l) => l.reduce((a, o) => a + o.geometry.attributes.position.count, 0), naj = [...by.values()].sort((a, b) => nV(b) - nV(a))[0] || [];   // (the largest of them: the others are the side roads' strips through the gates)
    const rob = [new Float32Array(N), new Float32Array(N)];   // (the asphalt's outer edge at each sample of the road, left and right)
    for (const o of naj) {
      const m = o.material, P = o.geometry.attributes.position, A = new Float32Array(P.count * 4), I = o.userData.skI = new Int32Array(P.count);
      for (let v = 0; v < P.count; v++) {
        const x = P.getX(v), z = P.getZ(v), i0 = T.nearestIdx(x, z); let i = i0, e = 1e9;
        for (let q = -10; q <= 10; q++) { const j = (i0 + q + N) % N, d = Math.abs((x - T.px[j]) * T.tx[j] + (z - T.pz[j]) * T.tz[j]) + 0.02 * Math.abs(q); if (d < e) { e = d; i = j; } }   // (its own cross-section: straight out from a sample of the road)
        const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], a = Math.abs(lat), h = lat > 0 ? 1 : 0; A[v * 4] = a - T.w; A[v * 4 + 1] = (h ? T.br[i] : T.bl[i]) - a; A[v * 4 + 2] = i * T.ds; A[v * 4 + 3] = a; I[v] = i * 2 + h; rob[h][i] = Math.max(rob[h][i], a);
      }
      o.geometry.setAttribute('skPas', new THREE.BufferAttribute(A, 4)); o.name = 'sakhir izletne'; mats.add(m);
    }
    for (const o of naj) { const A = o.geometry.attributes.skPas.array, I = o.userData.skI; for (let v = 0; v < I.length; v++) A[v * 4 + 3] = rob[I[v] & 1][I[v] >> 1] - A[v * 4 + 3]; delete o.userData.skI; }
    for (const m of mats) {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uSkMok = SK_MOK; sh.uniforms.uSkNoc = SK_NOC;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 skPas; varying vec2 vSkW; varying float vSkD; varying vec4 vSkP;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvSkW = (modelMatrix * vec4(transformed, 1.0)).xz; vSkD = -mvPosition.z; vSkP = skPas;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSkP;\n' + SK_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          float pu = vSkP.x / 4.2 + 0.5, ps = vSkP.z / 70.0 + skHash(vec2(floor(pu), 3.0)), n1 = skNoise(vSkW * 0.21 + 5.0), n2 = skNoise(vSkW * 1.3 + 19.0), n3 = skNoise(vSkW * 0.05 + 37.0), bl = 1.0 - smoothstep(35.0, 120.0, vSkD);
          float ds = abs(fract(pu + 0.5) - 0.5) * 4.2, dp = abs(fract(ps + 0.5) - 0.5) * 70.0, sw = 0.03 + 0.0012 * vSkD;   // (the joints: metres to the nearest)
          float st = max(1.0 - smoothstep(sw * 0.5, sw * 1.5, ds), 1.0 - smoothstep(sw, sw * 2.0, dp)) * bl * (0.25 + 0.75 * smoothstep(0.35, 0.65, n1 * 0.6 + n3 * 0.4)) * (0.6 + 0.4 * n2);   // (in places filled with dust, hardly seen)
          vec3 c = diffuseColor.rgb * (0.955 + 0.09 * skHash(vec2(floor(pu), floor(ps)))) * (0.93 + 0.14 * n3) * (1.0 - 0.1 * smoothstep(0.55, 0.8, n1 * 0.7 + n2 * 0.3));
          c *= 1.0 - st * 0.22; c *= 1.0 + (skNoise(vSkW * 11.0 + 3.0) - 0.5) * 0.2 * (1.0 - smoothstep(18.0, 65.0, vSkD));
          float vet = skNoise(vec2(dot(vSkW, vec2(-0.55, 0.83)) * 1.15 + (n1 + n2) * 1.6, dot(vSkW, vec2(0.83, 0.55)) * 0.16 + n2 * 0.5));   // (streaks down the wind: the shamal, from the north-west)
          float s = (1.0 - smoothstep(0.7, 2.2 + 4.5 * n1, vSkP.y + (n2 - 0.5) * 1.2)) * 0.8;
          s = max(s, smoothstep(0.52, 0.72, vet * 0.35 + n1 * 0.3 + n3 * 0.35) * (0.16 + 0.26 * n2) * smoothstep(1.5, 9.0, vSkP.x));
          float rb = 1.0 - smoothstep(0.35, 1.4 + 3.2 * n1, vSkP.w * (0.55 + 0.9 * n2)); s = max(s, rb);
          diffuseColor.rgb = mix(c, skMok(vec3(SK_PES)) * (0.93 + 0.12 * n2) * (1.0 + 0.05 * rb), s);
        }`.replace('SK_PES', skPes()));
      };
      m.customProgramCacheKey = () => 'skIzletne'; m.needsUpdate = true;
    }
    // the side roads' strips through the gates (World.cesta.stranske's, the smaller of the asphalts found above): the dust and the thin drifts of the service roads they
    // go on into (skNanos), so the one does not change its colour at the other
    for (const [m, l] of by) if (l !== naj) {
      // (skRb: metres to the strip's left and right edge: World.cesta.stranske lays it in rows of five, from edge to edge; sand blown in over both, ragged, as on the service roads)
      for (const o of l) {
        const P = o.geometry.attributes.position, A = new Float32Array(P.count * 2).fill(9);
        if (P.count % 5 === 0) for (let v = 0; v < P.count; v++) { const a = v - v % 5, x = P.getX(v), z = P.getZ(v); A[v * 2] = Math.hypot(x - P.getX(a), z - P.getZ(a)); A[v * 2 + 1] = Math.hypot(x - P.getX(a + 4), z - P.getZ(a + 4)); }
        o.geometry.setAttribute('skRb', new THREE.BufferAttribute(A, 2));
      }
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uSkMok = SK_MOK; sh.uniforms.uSkNoc = SK_NOC;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 skRb; varying vec2 vSkRb; varying vec2 vSkW; varying float vSkD;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvSkW = (modelMatrix * vec4(transformed, 1.0)).xz; vSkD = -mvPosition.z; vSkRb = skRb;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSkRb;\n' + SK_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          float n1 = skNoise(vSkW * 0.35 + 3.0), n2 = skNoise(vSkW * 1.7 + 9.0), n3 = skNoise(vSkW * 0.08 + 21.0);
          float s = max(smoothstep(0.66, 0.9, n3 * 0.55 + n1 * 0.3 + n2 * 0.15) * 0.45, 0.05 + 0.13 * n1 + 0.16 * smoothstep(0.45, 0.8, n1 * 0.5 + n2 * 0.5)), rob = min(vSkRb.x, vSkRb.y);
          s = max(s, 0.95 * (1.0 - smoothstep(0.1, 0.5 + 2.2 * n1 * n1 + 0.5 * n3, rob + (n2 - 0.5) * 0.7)));
          diffuseColor.rgb = mix(diffuseColor.rgb, skMok(vec3(SK_PES)) * (0.9 + 0.08 * n2), s);   // (the tone of the packed sand beside it)
        }`.replace('SK_PES', skPes()));
      };
      m.customProgramCacheKey = () => 'skVrata'; m.needsUpdate = true;
    }
    skRame(out, by, naj);
  }

  // the sand banked against the strips through the gates (World.cesta.stranske's shoulders, a hand's breadth high, part of the ground's meshes): lit as the level
  // ground beside them, so the shoulder in the shade is no thin dark line drawn along the strip's edge (only the normals)
  function skRame(out, by, naj) {
    const H = new Map(), C = 1.5, key = (a, b) => a * 100003 + b, K = (v) => Math.floor(v / C);
    for (const [, l] of by) if (l !== naj) for (const o of l) {
      const P = o.geometry.attributes.position, A = o.geometry.attributes.skRb; if (!A || P.count % 5) continue;
      for (let v = 0; v < P.count; v++) if (v % 5 === 0 || v % 5 === 4) { const k = key(K(P.getX(v)), K(P.getZ(v))); if (!H.has(k)) H.set(k, []); H.get(k).push(P.getX(v), P.getZ(v)); }
    }
    let n = 0; if (!H.size) return n;
    out.root.traverse(o => {
      if (!o.isMesh || Array.isArray(o.material) || !o.material.userData.grassLook) return;
      const P = o.geometry.attributes.position, N = o.geometry.attributes.normal; if (!N) return;
      let ch = false;
      for (let v = 0; v < P.count; v++) {
        const x = P.getX(v), z = P.getZ(v), a = K(x), b = K(z); let ok = false;
        for (let i = -1; i <= 1 && !ok; i++) for (let j = -1; j <= 1 && !ok; j++) { const L = H.get(key(a + i, b + j)); if (L) for (let q = 0; q < L.length; q += 2) if ((L[q] - x) ** 2 + (L[q + 1] - z) ** 2 < C * C) { ok = true; break; } }
        if (ok) { N.setXYZ(v, 0, 1, 0); ch = true; n++; }
      }
      if (ch) N.needsUpdate = true;
    });
    return n;
  }

  // the traces of the cars on the shared builder's kerbs, painted ground and road edge (only their look). The kerbs: dark rubber in strips along
  // the lap, most of it on the inner half and in the stretches where the cars run over them, a thin joint between the blocks, sand on the low
  // outer lip. The paint (the green band, the names on the run-offs): worn through to the asphalt in small patches (the white lines, painted anew more often, much less), dust.
  // The road: the wind's sand on its outermost metre, in patches (skRob1: metres from the middle of the road; 0 on every other mesh of that material);
  // in the rain (render.js darkens the material's own colour, `diffuse`) less of it and darker
  function skSledi(out, tex) {
    const T = API.T, one = new Map(), ima = (m) => m && !Array.isArray(m) && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile;
    const patch = (m, key, decl, code, vtx = '') => {
      if (!ima(m)) return;
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uSkMok = SK_MOK; sh.uniforms.uSkNoc = SK_NOC;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSkW; varying float vSkD;' + (vtx ? 'attribute float skRob1; varying float vSkO;' : ''))
          .replace('#include <project_vertex>', '#include <project_vertex>\nvSkW = (modelMatrix * vec4(transformed, 1.0)).xz; vSkD = -mvPosition.z;' + vtx);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + decl + SK_GLSL).replace('#include <color_fragment>', '#include <color_fragment>\n{' + code.replace(/SK_PES/g, skPes()) + '}');
      };
      m.customProgramCacheKey = () => key; m.needsUpdate = true;
    };
    const barva = `float n1 = skNoise(vSkW * 0.19 + 11.0), n2 = skNoise(vSkW * 1.7 + 23.0), n3 = skNoise(vSkW * 5.3 + 41.0), n4 = skNoise(vSkW * 14.0 + 5.0), bl = 1.0 - smoothstep(25.0, 80.0, vSkD);
      float w = n2 * 0.4 + n3 * 0.35 + n4 * 0.25 + (n1 - 0.5) * 0.22, obr = mix(smoothstep(0.5, 0.8, w) * 0.5, smoothstep(0.62, 0.67, w), bl);
      vec3 c = mix(diffuseColor.rgb * (0.9 + 0.16 * n3), vec3(0.27, 0.27, 0.28), obr * mix(0.7, 0.3, smoothstep(0.4, 0.7, min(diffuseColor.r, diffuseColor.b))));
      diffuseColor.rgb = mix(c, vec3(SK_PES), smoothstep(0.5, 0.75, n1 * 0.5 + n3 * 0.3 + n4 * 0.2) * 0.22);`;
    // (none where the pit lane, its way in or out runs along the road: asphalt there, no sand beside it)
    const PS = T.def.pit && T.def.pit[0] < 0 ? -1 : 1, B = new Map(), boks = (i) => { let v = B.get(i); if (v === undefined) { const s = i * T.ds, p = T.pitAt(s); B.set(i, v = p ? !!p.gap : T.pitLead(s) >= 0); } return v; };
    out.root.traverse(o => {
      const m = o.isMesh && o.material; if (!m || Array.isArray(m)) return;
      const g = o.geometry; if (!g || !g.attributes.position) return;
      if (m === out.asphaltMat) {
        const P = g.attributes.position, A = new Float32Array(P.count);
        for (let v = 0; v < P.count; v++) { const x = P.getX(v), z = P.getZ(v), i = T.nearestIdx(x, z), l = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], a = Math.abs(l); A[v] = a <= T.w + 0.1 && !(l * PS > 0 && boks(i)) ? a : 0; }
        g.setAttribute('skRob1', new THREE.BufferAttribute(A, 1));
      } else if (m.map && m.map === tex.curb && m.vertexColors) one.set(m, 'rob');
      else if (m.map && m.polygonOffset && m.polygonOffsetFactor === -1 && m.polygonOffsetUnits === -2 && !m.vertexColors && !m.transparent) one.set(m, 'ime');
    });
    for (const [m, k] of one) {
      if (k === 'rob') patch(m, 'skRobnik', '', `
        float bl = 1.0 - smoothstep(30.0, 110.0, vSkD), s = vUv.y * 2.0, cona = smoothstep(0.3, 0.7, skNoise(vec2(s * 0.045, 7.0)));
        float pr = skNoise(vec2(vUv.x * 9.0, s * 0.16 + 3.0)) * 0.6 + skNoise(vec2(vUv.x * 23.0, s * 0.5)) * 0.4;
        float gu = smoothstep(0.42, 0.74, pr) * (0.25 + 0.75 * cona) * (1.0 - 0.65 * vUv.x);
        vec3 c = mix(diffuseColor.rgb, vec3(0.075), gu * 0.62) * (0.9 + 0.14 * skNoise(vSkW * 0.8));
        c *= 1.0 - (1.0 - smoothstep(0.015, 0.05, abs(fract(s + 0.5) - 0.5))) * 0.35 * bl;
        float p = smoothstep(0.62, 1.05, vUv.x + (skNoise(vSkW * 1.7 + 9.0) - 0.5) * 0.6) * 0.6 + smoothstep(0.5, 0.85, skNoise(vSkW * 0.31 + 71.0)) * 0.22;
        diffuseColor.rgb = mix(c, vec3(SK_PES) * diffuse, clamp(p, 0.0, 0.7));`);
      else patch(m, 'skBarva', '', barva);
    }
    patch(out.asphaltMat, 'skCesta', 'varying float vSkO;\n', `
      if (vSkO > HW - 2.5) {   // (the sand never reaches further in: the rest of the road is left alone, most of the picture)
      float n1 = skNoise(vSkW * 0.13 + 3.0), n2 = skNoise(vSkW * 0.9 + 29.0), d = HW - vSkO, sir = 0.35 + 1.9 * n1 * n1;
      float p = (1.0 - smoothstep(sir * 0.35, sir, d + (n2 - 0.5) * 0.5)) * (0.3 + 0.5 * n1) * (0.8 + 0.4 * skNoise(vSkW * 7.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(SK_PES) * diffuse * diffuse, clamp(p, 0.0, 0.65) * mix(0.55, 1.0, smoothstep(0.7, 1.0, diffuse.r))); }`.replace(/HW/g, T.w.toFixed(3)), ' vSkO = skRob1;');
  }

  // the barriers' and the painted band's own look (the shared builder's plain vertex colours; only their look, no geometry, no draw more).
  // The concrete walls: blocks 4 m long, each its own shade, the joints between them, stains run down from the top, rubber where cars have brushed
  // along, the wind's sand up their foot; the steel rails: a lapped joint every 4 m, dust, some rust at the joints. skZid: metres along the lap,
  // metres over the road (told apart by their colour: the concrete a little yellow, the steel a little blue)
  // the sand the wind has heaped up along the foot of those walls: a solid wall stops the sand mostly on the side the wind comes from (the shamal, from the
  // north-west: SK_VET), a low ramp up to some 1.1 m there, a lower one in its lee; higher and lower along the wall, none on a lawn, a road or in the run-offs. How
  // high and where: an estimate. On the ground's own material and vertex colours, so its sand, ripples, rain and night are the ground's; its edge runs in under the ground;
  // ao: the soft shade at the wall's foot (js/world.js: aoWorld), which lies on the ground under it
  function skZameti(out, plosce) {
    let mat = null; out.root.traverse(o => { if (!mat && o.isMesh && !Array.isArray(o.material) && o.material.customProgramCacheKey() === 'skGround') mat = o.material; }); if (!mat) return;
    const P = API.NR, SV = [2.46, 1.61, 3.14].map((v, k) => v * [1.04, 1.04, 0.98][k]), W = skTrakovi(API.T.def.sk || {}), by = new Map(), PR = [[0, 1], [0.14, 0.9], [0.34, 0.55], [0.6, 0.2], [0.82, 0.05], [1, 0]], np = PR.length, kon = new Map(); let n = 0;
    const klj = (x, z) => Math.round(x) + ',' + Math.round(z), F = [];
    for (const [A, v, nx, nz] of plosce) {
      const tx = -nz, tz = nx; let lo = 1e9, hi = -1e9, d = 0; for (let q = v; q < v + 6; q++) { const t = A.getX(q) * tx + A.getZ(q) * tz; lo = Math.min(lo, t); hi = Math.max(hi, t); d += (A.getX(q) * nx + A.getZ(q) * nz) / 6; }
      if (hi - lo < 1) continue; let y0 = -1e9, y1 = -1e9; for (let q = v; q < v + 6; q++) { const t = A.getX(q) * tx + A.getZ(q) * tz; if (t < (lo + hi) / 2) y0 = Math.max(y0, A.getY(q)); else y1 = Math.max(y1, A.getY(q)); }
      F.push([nx, nz, tx, tz, lo, hi, d, y0, y1]); for (const t of [lo, hi]) { const k = klj(tx * t + nx * (d - 0.1), tz * t + nz * (d - 0.1)); kon.set(k, (kon.get(k) || 0) + 1); }
    }
    const sam = (x, z) => { let k = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) k += kon.get((Math.round(x) + a) + ',' + (Math.round(z) + b)) || 0; return k < 3; };   // (a wall's end: its two faces only)
    skZidovi(out, F);
    for (const [nx, nz, tx, tz, lo, hi, d] of F) {
      const s0 = sam(tx * lo + nx * d, tz * lo + nz * d), s1 = sam(tx * hi + nx * d, tz * hi + nz * d);
      const e = -(nx * SK_VET[0] + nz * SK_VET[1]), moc = e > 0 ? 0.4 + 0.6 * e : 0.4 - 0.1 * e, R = [], ns = 3; let naj = 0;
      for (let k = 0; k <= ns; k++) {
        const t = lerp(lo, hi, k / ns), x = tx * t + nx * d, z = tz * t + nz * d, s = sstep(0.3, 0.68, P.n1(x * 2.1 + 170, z * 2.1 - 60) * 0.65 + P.n1(x * 7 - 40, z * 7 + 220) * 0.35) * ((k === 0 && s0) || (k === ns && s1) ? 0 : (k === 1 && s0) || (k === ns - 1 && s1) ? 0.6 : 1);
        let w = moc * (1.2 + 3.8 * s); const h = moc * s * 1.15, xo = x + nx * w, zo = z + nz * w, q = nrNear(xo, zo);
        if (nrLCf(xo, zo, 0) + nrLCf(xo, zo, 2) < 0.8 || (q.i >= 0 && skLat(xo, zo, q.i) < 0.6)) w = 0; else w = Math.min(w, skDrugi(W, null, x, z) - 0.2);
        if (w < 0.5) w = 0; R.push([x, z, w, w ? Math.min(h, w * 0.36) : 0]); naj = Math.max(naj, R[k][3]);
      }
      if (naj < 0.06) continue;
      const key = Math.floor(R[0][0] / 256) + ',' + Math.floor(R[0][1] / 256); let g = by.get(key); if (!g) by.set(key, g = { p: [], c: [], u: [], i: [] });
      const v0 = g.p.length / 3, c = [0, 0, 0];
      for (const [x, z, w, h] of R) for (const [a, b] of PR) {
        const X = x + nx * (w * a - (a ? 0 : 0.05)), Z = z + nz * (w * a - (a ? 0 : 0.05)); g.p.push(X, nrGround(X, Z) + h * b + (h ? lerp(0.05, -0.05, a) : -0.25), Z); P.colMod(X, Z, c); for (let k = 0; k < 3; k++) c[k] = lerp(c[k], SV[k], 0.75 * Math.min(1, h * 2.5) * Math.min(1, (1 - a) * 2.2));   // (SV: fine, sorted, freshly blown sand, paler than the gravelly ground: skPesek's drifts)
        const ao = 1 - 0.32 * Math.pow(Math.max(0, 1 - w * a / 1.6), 1.5); g.c.push(c[0] * ao, c[1] * ao, c[2] * ao); g.u.push(X / 14, -Z / 14);   // (as the ground: nrTileGeo)
      }
      for (let k = 0; k < ns; k++) for (let q = 0; q < np - 1; q++) { if (!R[k][3] && !R[k + 1][3]) continue; const a = v0 + k * np + q; g.i.push(a, a + np, a + 1, a + 1, a + np, a + np + 1); }
      n++;
    }
    for (const g of by.values()) {
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); G.setIndex(g.i); G.computeVertexNormals();
      const m = new THREE.Mesh(G, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noAO = true; m.userData.zamet = n; out.root.add(m);
    }
  }
  // those walls as they are put up from precast parts: a concrete post at every joint of the 4 m panels, standing out 9 cm on both sides, and a coping along the top
  // (the wall itself is OpenStreetMap's, its parts an estimate); F: the panels' faces [normal, tangent, from, to along it, out, the top at both ends], each its own side
  function skZidovi(out, F) {
    const by = new Map(), PS = SK_PESEK.map((v, k) => v * skAvg[k] * 0.9), BT = [0.76, 0.76, 0.74];
    for (const [nx, nz, tx, tz, lo, hi, d, y0, y1] of F) {
      const cx = tx * lo + nx * d, cz = tz * lo + nz * d, key = Math.floor(cx / 256) + ',' + Math.floor(cz / 256); let g = by.get(key); if (!g) by.set(key, g = { p: [], c: [], n: [], i: [] });
      const Q = (t, o, y) => [tx * t + nx * (d + o), y, tz * t + nz * (d + o)], kv = (P, N, C) => { const b = g.p.length / 3; for (let k = 0; k < 4; k++) { g.p.push(...P[k]); g.n.push(...N); g.c.push(...C[k < 2 ? 0 : 1]); } g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      const e = Math.sin(Math.round(cx) * 12.9898 + Math.round(cz) * 78.233) * 43758.5453, sv = 0.9 + 0.16 * (e - Math.floor(e)), vz = [nx, 0, nz], gor = [0, 1, 0], k = BT.map(v => v * sv), kz = BT.map(v => v * sv * 0.82), ps = PS.map((v, q) => lerp(k[q], v, 0.75));
      const O = 0.07, V = 0.17, ho = -0.14;   // (the coping: out, its lip's height, in to the wall's middle)
      kv([Q(hi, O, y1 - V + 0.05), Q(lo, O, y0 - V + 0.05), Q(lo, O, y0 + 0.05), Q(hi, O, y1 + 0.05)], vz, [kz, k.map(v => v * 1.08)]);
      kv([Q(hi, O, y1 + 0.05), Q(lo, O, y0 + 0.05), Q(lo, ho, y0 + 0.05), Q(hi, ho, y1 + 0.05)], gor, [k.map(v => v * 1.14), k.map(v => v * 1.14)]);
      for (const [t, y] of [[lo + 0.13, y0], [hi - 0.13, y1]]) {   // (half a post at each end of the panel: with the next one's half it is a whole one)
        const a = t - 0.13, b = t + 0.13, f = y - 2.15, w = y + 0.11, S = 0.11;
        kv([Q(b, S, f), Q(a, S, f), Q(a, S, w), Q(b, S, w)], vz, [ps, k]);
        const l = t < (lo + hi) / 2; if (l) kv([Q(b, -0.02, f), Q(b, S, f), Q(b, S, w), Q(b, -0.02, w)], [tx, 0, tz], [ps, k]); else kv([Q(a, S, f), Q(a, -0.02, f), Q(a, -0.02, w), Q(a, S, w)], [-tx, 0, -tz], [ps, k]);
        kv([Q(b, S, w), Q(a, S, w), Q(a, ho, w), Q(b, ho, w)], gor, [k.map(v => v * 1.1), k.map(v => v * 1.1)]);
      }
    }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const g of by.values()) {
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); G.setIndex(g.i);
      const m = new THREE.Mesh(G, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noAO = true; m.userData.zidovi = F.length; out.root.add(m);
    }
  }
  function skOgraje(out) {
    const T = API.T, zid = new Set(), crte = new Set(), pr = THREE.Material.prototype.onBeforeCompile;
    const vzdolz = (o, lat) => {
      const P = o.geometry.attributes.position, A = new Float32Array(P.count * 2); let lo = 1e9, hi = -1e9;
      for (let v = 0; v < P.count; v++) {
        const x = P.getX(v), z = P.getZ(v), i = T.nearestIdx(x, z), dx = x - T.px[i], dz = z - T.pz[i], s = i * T.ds + clamp(dx * T.tx[i] + dz * T.tz[i], -T.ds, T.ds);
        A[v * 2] = s; A[v * 2 + 1] = lat ? Math.abs(dx * T.nx[i] + dz * T.nz[i]) : P.getY(v) - T.hy[i]; if (s < lo) lo = s; if (s > hi) hi = s;
      }
      if (hi - lo > T.len / 2) for (let v = 0; v < A.length; v += 2) if (A[v] < T.len / 2) A[v] += T.len;   // (across the lap's seam)
      o.geometry.setAttribute('skZid', new THREE.BufferAttribute(A, 2));
    };
    // the green band's ends: metres along the lap to the nearest of them (99: far, or a white line), so it wears away there instead of ending in a point
    const konci = (L) => {
      const N = T.N, ima = [new Uint8Array(N), new Uint8Array(N)], I = [];
      for (const o of L) { const P = o.geometry.attributes.position, C = o.geometry.attributes.color, J = new Int32Array(P.count).fill(-1); I.push(J);
        for (let v = 0; v < P.count; v++) { if (C.getY(v) - Math.max(C.getX(v), C.getZ(v)) < 0.05) continue; const x = P.getX(v), z = P.getZ(v), i = T.nearestIdx(x, z), h = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? 1 : 0; ima[h][i] = 1; J[v] = i * 2 + h; } }
      const d = ima.map(m => { const D = new Float32Array(N).fill(99); for (let q = 0; q < 2 * N; q++) { const i = q % N, a = N - 1 - i; D[i] = m[i] ? Math.min(D[i], D[(i - 1 + N) % N] + T.ds) : 0; D[a] = m[a] ? Math.min(D[a], D[(a + 1) % N] + T.ds) : 0; } return D; });
      L.forEach((o, q) => { const J = I[q], A = new Float32Array(J.length); for (let v = 0; v < J.length; v++) A[v] = J[v] < 0 ? 99 : d[J[v] & 1][J[v] >> 1]; o.geometry.setAttribute('skKon', new THREE.BufferAttribute(A, 1)); });
    };
    const pasovi = [];
    out.root.traverse(o => {
      const m = o.isMesh && !o.isInstancedMesh && o.material; if (!m || Array.isArray(m) || !m.isMeshLambertMaterial || m.map || !m.vertexColors || m.transparent || m.onBeforeCompile !== pr) return;
      if (m.userData.crte) { crte.add(m); vzdolz(o, 1); pasovi.push(o); } else if (m.side === THREE.DoubleSide && o.castShadow && o.parent === out.root) { zid.add(m); vzdolz(o, 0); }
    });
    konci(pasovi);
    // the plain concrete walls OpenStreetMap maps behind the barriers (js/world-realizem13.js, in the scenery's own chunks, a panel each 4 m):
    // each panel its own shade, a little darker along the top, the sand's colour up its foot; vertex colours only
    const plosce = [];
    const BET = [0.76, 0.76, 0.74], P0 = SK_PESEK.map((v, k) => v * skAvg[k] * 0.9);
    out.root.traverse(o => {
      const m = o.isMesh && !o.isInstancedMesh && o.material; if (!m || Array.isArray(m) || !m.isMeshLambertMaterial || m.map || !m.vertexColors || m.transparent || m.side !== THREE.FrontSide || o.geometry.index) return;
      const P = o.geometry.attributes.position, C = o.geometry.attributes.color, N = o.geometry.attributes.normal, bet = (v) => Math.abs(C.getX(v) - BET[0]) < 0.004 && Math.abs(C.getY(v) - BET[1]) < 0.004 && Math.abs(C.getZ(v) - BET[2]) < 0.004; let n = 0;
      const isti = (a, b) => Math.abs(P.getX(a) - P.getX(b)) + Math.abs(P.getY(a) - P.getY(b)) + Math.abs(P.getZ(a) - P.getZ(b)) < 0.002;
      const par = (v) => { if (N.getX(v) * N.getX(v + 3) + N.getY(v) * N.getY(v + 3) + N.getZ(v) * N.getZ(v + 3) < 0.999) return false; let n = 0; for (let a = v; a < v + 3; a++) for (let b = v + 3; b < v + 6; b++) if (isti(a, b)) n++; return n === 2; };   // (the two triangles of one face)
      for (let v = 0; v + 5 < P.count; v += 3) {
        if (!bet(v) || !par(v)) continue;
        let lo = 1e9, hi = -1e9, x = 0, z = 0, k = 0; while (k < 6 && bet(v + k)) { const y = P.getY(v + k); if (y < lo) lo = y; if (y > hi) hi = y; x += P.getX(v + k) / 6; z += P.getZ(v + k) / 6; k++; }
        if (k < 6) continue; if (hi - lo < 1.6 || hi - lo > 4) { v += 3; continue; }   // (a panel's top or bottom: past the whole of it, else the next faces are taken half and half, light and dark triangles)
        const h = Math.sin(Math.round(x) * 12.9898 + Math.round(z) * 78.233) * 43758.5453, sv = 0.8 + 0.2 * (h - Math.floor(h));
        plosce.push([P, v, N.getX(v), N.getZ(v)]);
        for (let q = v; q < v + 6; q++) { const t = (P.getY(q) - lo) / (hi - lo), f = t < 0.5 ? 0.75 : 0, w = sv * (t < 0.5 ? 1 : 0.94); C.setXYZ(q, ...BET.map((c, i) => lerp(c * w, P0[i], f))); }
        v += 3; n++;
      }
      if (n) C.needsUpdate = true;
    });
    skZameti(out, plosce);
    const patch = (m, key, code, kon) => {
      m.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 skZid; varying vec2 vSkW; varying float vSkD; varying vec2 vSkZ;' + (kon ? ' attribute float skKon; varying float vSkK;' : ''))
          .replace('#include <project_vertex>', '#include <project_vertex>\nvSkW = (modelMatrix * vec4(transformed, 1.0)).xz; vSkD = -mvPosition.z; vSkZ = skZid;' + (kon ? ' vSkK = skKon;' : ''));
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSkZ;' + (kon ? ' varying float vSkK;' : '') + '\n' + SK_GLSL).replace('#include <color_fragment>', '#include <color_fragment>\n{' + code.replace(/SK_PES/g, skPes()) + '}');
      };
      m.customProgramCacheKey = () => key; m.needsUpdate = true;
    };
    for (const m of zid) patch(m, 'skZid', `
      float s = vSkZ.x, h = vSkZ.y, k = floor(s / 4.0), bl = 1.0 - smoothstep(40.0, 140.0, vSkD), dj = abs(fract(s / 4.0 + 0.5) - 0.5) * 4.0, sw = 0.025 + 0.0011 * vSkD;
      float bet = step(diffuseColor.b, diffuseColor.r), n1 = skNoise(vec2(s * 0.21, 3.0)), n2 = skNoise(vec2(s * 1.6, h * 1.3 + 9.0)), n3 = skNoise(vec2(s * 6.1, h * 5.0 + 21.0)), sp = (1.0 - smoothstep(sw, sw * 1.8, dj)) * bl;
      vec3 c = diffuseColor.rgb, pes = vec3(SK_PES);
      vec3 b = c * (0.84 + 0.18 * skHash(vec2(k, 5.0))) * (0.9 + 0.12 * n2 + 0.08 * n3);
      float cur = smoothstep(0.45, 0.8, skNoise(vec2(s * 2.7, 31.0 + h * 0.25)) * 0.65 + skNoise(vec2(s * 0.5, 47.0)) * 0.35) * smoothstep(0.1, 1.05, h);
      b *= mix(vec3(1.0), vec3(0.72, 0.68, 0.62), cur * 0.75 * mix(0.6, 1.0, bl));
      float gu = smoothstep(0.62, 0.76, skNoise(vec2(s * 0.09, 63.0)) * 0.6 + skNoise(vec2(s * 0.45, h * 7.0 + 71.0)) * 0.4) * (1.0 - smoothstep(0.25, 0.5, abs(h - 0.5)));
      b = mix(b, vec3(0.13), gu * 0.45);
      b *= 1.0 - sp * 0.5;
      b = mix(b, pes * 0.92, (1.0 - smoothstep(0.1, 0.2 + 0.55 * n1, h + (n2 - 0.5) * 0.25)) * 0.8);
      float pr = 0.12 + 0.3 * n1 * n2; vec3 j = mix(c * (0.92 + 0.1 * skHash(vec2(k, 11.0))), pes * dot(c, vec3(0.33)) * 1.25, pr);
      j = mix(j, vec3(0.4, 0.27, 0.18), (1.0 - smoothstep(0.05, 0.5, dj)) * smoothstep(0.5, 0.8, skHash(vec2(k, 17.0)) * 0.6 + n3 * 0.4) * 0.5);
      j *= 1.0 - sp * 0.4;
      diffuseColor.rgb = mix(j, b, bet);`);
    // the paint: the green band bleached and worn unevenly along the lap, tyre marks along it, dust; the white lines a little (the same wear, much less)
    for (const m of crte) patch(m, 'skPas', `
      vec3 c = diffuseColor.rgb; float s = vSkZ.x, l = vSkZ.y, zel = smoothstep(0.03, 0.12, c.g - max(c.r, c.b)), bl = 1.0 - smoothstep(25.0, 90.0, vSkD);
      float n1 = skNoise(vec2(s * 0.045, 3.0)), n2 = skNoise(vec2(s * 0.3, l * 1.6 + 11.0)), n3 = skNoise(vSkW * 5.3 + 41.0), n4 = skNoise(vSkW * 14.0 + 5.0), L = dot(c, vec3(0.3, 0.59, 0.11));
      if (vSkK < 26.0 && n2 * 0.5 + n3 * 0.3 + n4 * 0.2 > (vSkK - 3.0) / 24.0 + 0.1) discard;   // (worn away towards its ends: the asphalt and the sand under it show)
      vec3 z = mix(c, vec3(L) * vec3(1.02, 1.04, 0.92), 0.12 + 0.3 * n1) * (0.84 + 0.2 * n2 + 0.08 * n3);
      float w = n2 * 0.4 + n3 * 0.35 + n4 * 0.25 + (n1 - 0.5) * 0.3, obr = mix(smoothstep(0.45, 0.8, w) * 0.5, smoothstep(0.57, 0.64, w), bl);
      z = mix(z, vec3(0.29, 0.29, 0.3), obr * 0.7);
      float gu = smoothstep(0.55, 0.8, skNoise(vec2(l * 4.5 + n1 * 3.0, s * 0.05 + 19.0))) * smoothstep(0.35, 0.65, skNoise(vec2(s * 0.03, 51.0)));
      z = mix(z, vec3(0.1), gu * 0.5);
      z = mix(z, vec3(SK_PES), 0.05 + smoothstep(0.45, 0.8, n1 * 0.45 + n2 * 0.35 + n3 * 0.2) * 0.28);
      vec3 b = mix(c * (0.93 + 0.1 * n3), vec3(0.3), mix(smoothstep(0.55, 0.85, w) * 0.4, smoothstep(0.66, 0.71, w), bl) * 0.35); b = mix(b, vec3(SK_PES), 0.12 * n1);
      diffuseColor.rgb = mix(b, z, zel);`, true);
  }

  // the ponds (def.sk.lakes: [name, x, z, ...]) per build: the outline, its box, the water's level: a little under the ground round its
  // shore (the lowest quarter of the terrain model there), under the road by it (0.9 m below the road within 40 m) (as Buriram's pond)
  const skPolys = (arr, k0) => (arr || []).map(a => {
    const p = []; for (let k = k0; k + 1 < a.length; k += 2) p.push([a[k], a[k + 1]]);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return { p, b: [x0, x1, z0, z1] };
  });
  let SKL = [];
  function skLakes() {
    const T = API.T, out = [];
    for (const { p: poly, b } of skPolys((T.def.sk || {}).lakes, 1)) {
      const [x0, x1, z0, z1] = b, hs = poly.map(([x, z]) => nrDem(x, z)).sort((u, v) => u - v); let lvl = hs[Math.floor(hs.length / 4)] - 0.3;
      for (let i = 0; i < T.N; i++) { const x = T.px[i], z = T.pz[i]; if (x > x0 - 50 && x < x1 + 50 && z > z0 - 50 && z < z1 + 50 && polyDist(poly, x, z) < 40) lvl = Math.min(lvl, T.hy[i] - 0.9); }
      out.push({ poly, b, lvl });
    }
    return out;
  }
  // LK.pad (the builder's ground round the circuit, before it is built): the ponds' beds dug and the land kept above the water, both on one
  // even slope through the shore (0.1 m per metre from the outline), the bed shelving on to 1.5 m, the land back to its own height within
  // 10 m; not inside the barriers, fully only 6 m past them
  function skPad(pad0) {
    SKL = skLakes();
    const NRN = API.NRN;
    return (x, z, h) => {   // (NRN: the nearest road sample of the point being built, its offset and its distance past the barriers: js/world.js nrH)
      h = pad0(x, z, h);
      for (const L of SKL) {
        const b = L.b; if (x < b[0] - 8 || x > b[1] + 8 || z < b[2] - 8 || z > b[3] + 8) continue;
        const d = polyDist(L.poly, x, z), f = sstep(1, 6, NRN.dd);
        if (inPoly(L.poly, x, z)) return lerp(h, Math.min(h, L.lvl - Math.min(1.5, 0.1 * d + 0.02 * d * d)), f);
        if (d < 10) { const t = L.lvl + 0.1 * d; return lerp(h, lerp(t, Math.max(h, t), sstep(0, 10, d)), f); }
      }
      return h;
    };
  }
  // the water: flat at each pond's level (World's waterMat: still water, wavelets, the sky mirrored), a shore band round it; reeds in
  // stretches along its margin (World's wind-swayed tufts, within 90 m of the road, none within 3 m past the barriers); nothing stands in it
  function skWater({ root, tex, exclPush, excluded, CR, out }, st) {
    if (!SKL.length) return;
    const G = API.NR.G, gw = new GB(true), wc = [1, 1, 1], bands = [], gi = (v, o, n) => clamp(Math.floor((v - o) / NRC), 0, n - 1), R = rng(7333), P = API.NR;
    const tu = new IChunks(tuftGeo(false), tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), 512);
    for (const L of SKL) {
      const y = L.lvl, Q = (p) => [p[0], y, p[1]], uv = (p) => [p[0] / 16, -p[1] / 16];
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(L.poly.map(p => new THREE.Vector2(p[0], p[1])), [])) {
        const A = L.poly[a], B = L.poly[b], C = L.poly[c]; gw.triO(Q(A), Q(B), Q(C), wc, [A[0], y - 5, A[1]], wc, wc, uv(A), uv(B), uv(C)); }
      const [x0, x1, z0, z1] = L.b;
      for (let z = z0 + 6; z < z1; z += 12) for (let x = x0 + 6; x < x1; x += 12) if (inPoly(L.poly, x, z) && polyDist(L.poly, x, z) > 4) { exclPush(x, z, 9); CR.avoid(x, z, 8); }   // (no tree, nobody in it)
      for (const [x, z] of L.poly) exclPush(x, z, 2);
      const wl = waterline(nrGH, G.x0, G.z0, NRC, gi(x0 - 14, G.x0, G.nx), gi(x1 + 22, G.x0, G.nx), gi(z0 - 14, G.z0, G.nz), gi(z1 + 22, G.z0, G.nz), y);   // (where the terrain meets the water)
      const sd = (x, z) => { const d = polyDist(L.poly, x, z); return Math.min(inPoly(L.poly, x, z) ? d : -d, wl(x, z)); };
      bands.push(shoreBand(x0 - 6, z0 - 6, x1 + 6, z1 + 6, y + 0.015, sd, 16));
      const n = L.poly.length;   // the reeds at the waterline, in stretches with gaps
      for (let k = 0; k < n; k++) {
        const [ax, az] = L.poly[k], [bx, bz] = L.poly[(k + 1) % n], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        for (let t = R() * 3; t < len; t += 2.5 + R() * 3) {
          if (P.n1(lerp(ax, bx, t / len) * 2, lerp(az, bz, t / len) * 2) < 0.42) continue;
          const u = t / len, o = (R() - 0.3) * 3, x = lerp(ax, bx, u) - (bz - az) / len * o, z = lerp(az, bz, u) + (bx - ax) / len * o, q = nrNear(x, z);
          if ((q.i >= 0 && q.dd < 3) || excluded(x, z)) continue;
          const cv = 0.9 + R() * 0.2, s = 0.9 + R() * 0.6; tu.add(x, nrGround(x, z) - 0.05, z, R() * TAU, s * (1 + R() * 0.3), s * (1.1 + R() * 0.5), [0.5 * cv, 0.56 * cv, 0.3 * cv]); st.reeds++;
        }
      }
      st.lakes++;
    }
    const WO = { len: 0.9, amp: 0.5, refl: 0.55, land: 0.8, shal: 0.65, lap: 0.4, surf: 0 }, wm = new THREE.Mesh(gw.geometry(), waterMat(tex, Object.assign({ color: 0x4f7c7a }, WO)));   // (a green-blue: a pond in the sand)
    wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); wm.name = 'sakhir ponds'; root.add(wm); out.dyn.water = tex.water;
    addShore(root, mergeBands(bands), wm.material, WO);
    tu.addTo(root, false);
  }

  // the names of the grandstands (def.sk.stands' last field: place names) for their boards: 8 cells of 512 x 64 px, one under another,
  // white on Bahrain's red
  function skNameTex(names) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    names.forEach((t, k) => {
      const y0 = k * 64; x.fillStyle = '#ce1126'; x.fillRect(0, y0, 512, 64); x.fillStyle = '#fff'; x.fillRect(0, y0 + 2, 512, 3); x.fillRect(0, y0 + 59, 512, 3);
      x.font = '40px "Russo One", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, y0 + 33, 488);
    });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // the grandstands where OpenStreetMap has them (def.sk.stands: [x, z, length, width, angle (deg), rows, front, roof (% of the depth from the
  // back), name]): straight blocks on their outlines, the tiers rising from the front (the side facing the road) to the back wall; the
  // crowd on every tier (one strip each along the whole stand); white tent roofs over the back part (modules of about 13 m, each pulled
  // up to its peak), on masts at the back and the front; the stand's name on a board under the roof's front edge, facing the road; the
  // flags of Bahrain on poles along the main stand's roof
  function skStands({ root, scen, exclPush, CR, out }, st, crowd) {
    const S = (API.T.def.sk || {}).stands || []; if (!S.length) return;
    const DEP = 0.95, RISE = 0.6, W1 = [1, 1, 1], TC = [[0.86, 0.84, 0.8], [0.7, 0.69, 0.66], [0.78, 0.77, 0.74]], TENT = [0.97, 0.97, 0.96], TENTU = [0.78, 0.78, 0.77], STL = [0.86, 0.87, 0.9];
    const cg = new GB(true), ng = new GB(true), WROT = Math.atan2(API.RB_WIND[1], API.RB_WIND[0]), FR = rng(7339);
    S.forEach(([x, z, L, W, deg, rows, front, roofP], si) => {
      const a = deg * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), nx = -uz * front, nz = ux * front, hL = L / 2;   // (u along it, n towards the road)
      const Q = (b, y, t) => [x + nx * (W / 2 - 0.3 - b) + ux * t, y, z + nz * (W / 2 - 0.3 - b) + uz * t];   // (b metres back from its front, t along it from its middle)
      // its base over the highest ground its lower tiers stand on (the front ones were 0.6-1.2 m under it), its walls down to the lowest round it
      let gy = -Infinity, lo = Infinity; const back = rows * DEP;
      for (let t = -4; t <= 4; t++) for (let b = 0; b <= rows; b++) { const p = Q(b * DEP, 0, t / 4 * hL), h = nrGround(p[0], p[2]); gy = Math.max(gy, h - Math.max(0, b - 1) * RISE); lo = Math.min(lo, h); }
      gy += 0.05; const base = Math.min(lo, gy) - 0.4;
      const top = gy + 0.55 + (rows - 1) * RISE, prof = [[-0.3, base]];
      for (let k = 0; k < rows; k++) { const y = gy + 0.55 + k * RISE; prof.push([k * DEP, y], [(k + 1) * DEP, y]); }
      prof.push([back, top + 1.2], [back + 0.35, top + 1.2], [back + 0.35, base]);
      const g = scen.get(x, z), n = prof.length;
      for (let e = 0; e + 1 < n; e++) {   // the concrete: the front, riser and tread per tier, the back wall; each face looks out of the stand
        const [b0, y0] = prof[e], [b1, y1] = prof[e + 1], up = Math.abs(y1 - y0) < 0.05, bm = (b0 + b1) / 2, ym = (y0 + y1) / 2;
        const ins = up ? Q(bm, ym - 1, 0) : e >= n - 3 ? Q(bm - 1, ym, 0) : Q(bm + 1, ym, 0);   // (treads: below; risers: behind; the back wall: in front)
        g.quadO(Q(b0, y0, -hL), Q(b1, y1, -hL), Q(b1, y1, hL), Q(b0, y0, hL), up ? TC[0] : e >= n - 3 ? TC[1] : TC[2], ins);
      }
      for (const t of [-hL, hL]) {   // the end walls: strips from the profile down to the ground
        const ins = Q(back / 2, gy + 3, t * 0.9);
        for (let e = 0; e + 2 < n; e++) { const [b0, y0] = prof[e], [b1, y1] = prof[e + 1]; if (Math.abs(b1 - b0) < 0.01) continue;
          g.quadO(Q(b0, y0, t), Q(b1, y1, t), Q(b1, base, t), Q(b0, base, t), TC[1], ins); }
      }
      for (let k = 0; k < rows; k++) {   // the crowd on the treads (a strip along each tier)
        const y = gy + 0.57 + k * RISE, v = (k * 0.11) % 1;
        cg.quadUp(Q(k * DEP, y, -hL), Q((k + 1) * DEP, y, -hL), Q((k + 1) * DEP, y, hL), Q(k * DEP, y, hL), [W1, W1, W1, W1], [[0, v], [0, v + 0.1], [L / 12, v + 0.1], [L / 12, v]]);
      }
      // the tent roof: from the front (all of the main stand) or over the back part, its edges 4.3 m over the top tier, a peak in each module
      const r0 = roofP >= 100 ? -1.5 : back * (1 - roofP / 100), r1 = back + 1.2, hE = top + 4.3, NM = Math.max(1, Math.round(L / 13)), lm = L / NM, pk = Math.min(lm, r1 - r0) * 0.32;
      const tierY = (b) => (b < 0 ? gy : gy + 0.55 + Math.min(rows - 1, Math.floor(b / DEP)) * RISE);
      for (let m = 0; m < NM; m++) {
        const t0 = -hL + m * lm, t1 = t0 + lm, F0 = Q(r0, hE, t0), F1 = Q(r0, hE, t1), B1 = Q(r1, hE, t1), B0 = Q(r1, hE, t0), Pk = Q((r0 + r1) / 2, hE + pk, (t0 + t1) / 2);
        const up = [Pk[0], Pk[1] - 8, Pk[2]], dn = [Pk[0], Pk[1] + 30, Pk[2]];
        for (const [p, q] of [[F0, F1], [F1, B1], [B1, B0], [B0, F0]]) { g.triO(p, q, Pk, TENT, up); g.triO(p, q, Pk, TENTU, dn); }
        for (const [b, yb] of [[r1, base], [r0, tierY(r0) - 0.1]]) { const c = Q(b, 0, t0); box(g, c[0], yb, c[2], 0.45, hE + 0.6 - yb, 0.45, a, STL, null, true); }   // (the masts: at the back from the ground, at the front from the tier under it)
      }
      for (const [b, yb] of [[r1, base], [r0, tierY(r0) - 0.1]]) { const c = Q(b, 0, hL); box(g, c[0], yb, c[2], 0.45, hE + 0.6 - yb, 0.45, a, STL, null, true); }
      {   // the stand's name under the roof's front edge, facing the road (the reader's right: looking at the stand from the road)
        const Wd = Math.min(24, L * 0.7), H = Wd / 8, rx = nz, rz = -nx, C = Q(r0 - 0.15, 0, 0), y0 = hE - 0.4 - H, v0 = 1 - (si + 1) / 8, v1 = 1 - si / 8;
        const A = [C[0] - rx * Wd / 2, y0, C[2] - rz * Wd / 2], B = [C[0] + rx * Wd / 2, y0, C[2] + rz * Wd / 2], Cc = [B[0], y0 + H, B[2]], D = [A[0], y0 + H, A[2]];
        ng.quadO(A, B, Cc, D, W1, Q(r0 + 1, y0 + H / 2, 0), [[0, v0], [1, v0], [1, v1], [0, v1]]);
      }
      if (si === 0) for (let m = 0; m <= NM; m += 2) {   // the flags of Bahrain on poles along the main stand's roof, over its front edge
        const c = Q(r0, 0, -hL + m * lm); cyl(g, c[0], hE - 0.2, c[2], 0.06, 4.2, 5, [0.88, 0.88, 0.9]);
        API.flags.add(c[0], hE + 3.95, c[2], WROT + (FR() - 0.5) * 0.3, BH, 2.2, 1.35);
      }
      for (let t = -hL; t <= hL + 0.1; t += 10) { const c = Q(back / 2, 0, Math.min(t, hL)); exclPush(c[0], c[2], W / 2 + 4); CR.exclAdd(c[0], c[2], W / 2 + 2); }
      for (let t = -hL + 10; t < hL; t += 20) { const c = Q(back / 2, 0, t); crowd.push(c[0], c[2], 0.8); }   // (for the crowd's sound)
      st.stands++;
    });
    const tx = API.rbCrowdTex(false), cm = new THREE.Mesh(cg.geometry(), API.crowdUV(new THREE.MeshLambertMaterial({ map: tx, vertexColors: true }), 1, 0.11, 0.1));
    cm.matrixAutoUpdate = false; cm.updateMatrix(); cm.name = 'sakhir grandstand crowd'; root.add(cm);
    const nt = skNameTex(S.map(s => s[8])), nm = new THREE.Mesh(ng.geometry(), new THREE.MeshLambertMaterial({ map: nt }));
    nm.matrixAutoUpdate = false; nm.updateMatrix(); nm.name = 'sakhir grandstand names'; root.add(nm);
    if (out.ownTex) out.ownTex.push(tx, nt);
  }

  // the floodlight masts round the circuit (def.sk.mast: OSM, [x, z, ...]): a tapered galvanised pole 24 m high, a frame of lamps on top
  // turned to the track; in the scenery's chunks (no draws of their own); none inside the barriers
  function skMasts({ scen, exclPush, CR }, st) {
    const M = (API.T.def.sk || {}).mast || [], T = API.T, col = [0.68, 0.69, 0.7], lamp = [0.93, 0.93, 0.88];
    for (let k = 0; k + 1 < M.length; k += 2) {
      let x = M[k], z = M[k + 1]; const q = nrNear(x, z); if (q.i < 0 || q.dd < 1) continue;
      const past = skLat(x, z, q.i); if (past < 2.5) { const sg = (x - T.px[q.i]) * T.nx[q.i] + (z - T.pz[q.i]) * T.nz[q.i] >= 0 ? 1 : -1; x += T.nx[q.i] * sg * (2.5 - past); z += T.nz[q.i] * sg * (2.5 - past); }   // (in a wide run-off of the game: behind its barrier)
      const y = nrGround(x, z) - 0.2, g = scen.get(x, z); let fx = T.px[q.i] - x, fz = T.pz[q.i] - z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
      const rot = Math.atan2(fx, -fz);   // (the frame's width across the way it looks)
      cyl(g, x, y, z, 0.3, 24.2, 6, col, col, 0.17);
      box(g, x + fx * 0.35, y + 22.4, z + fz * 0.35, 3.4, 2.1, 0.45, rot, col, col);
      box(g, x + fx * 0.6, y + 22.55, z + fz * 0.6, 3.1, 1.8, 0.08, rot, lamp, lamp, true);
      st.tops.push([x + fx * 0.9, y + 22.55, z + fz * 0.9]);   // (the lamps' place: the night's light comes from here)
      exclPush(x, z, 2); CR.avoid(x, z, 1); st.masts++;
    }
  }

  // the street lamps along the service roads (def.sk.lamp: OSM highway=street_lamp within 60 m, [x, z, ...]): a galvanised pole, an arm and a
  // flat head over the road; in the scenery's chunks. OSM has no height and no other public source was found: LAMP_H is an estimate, the
  // usual height by a service road. One that OSM has on the road's ribbon stands at its edge; none inside the barriers
  const LAMP_H = 8;
  function skLamps({ scen, exclPush, CR }, st) {
    const sk = API.T.def.sk || {}, M = sk.lamp || [], S = sk.svc || [], T = API.T, col = [0.8, 0.81, 0.81], head = [0.93, 0.93, 0.89], R = [];
    for (let k = 0; k < S.length;) { const n = Math.abs(S[k]); for (let q = 0; q + 1 < n; q++) R.push(S.slice(k + 1 + q * 2, k + 5 + q * 2)); k += 1 + n * 2; }
    for (let k = 0; k + 1 < M.length; k += 2) {
      let x = M[k], z = M[k + 1], bd = 1e9, fx = 0, fz = 0, tx = 1, tz = 0;
      for (const [a, b, c, d] of R) {   // (the nearest service road: fx, fz from the lamp to it, tx, tz along it)
        const L = Math.hypot(c - a, d - b) || 1, u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L / L)), px = a + (c - a) * u - x, pz = b + (d - b) * u - z, e = Math.hypot(px, pz);
        if (e < bd) { bd = e; fx = px; fz = pz; tx = (c - a) / L; tz = (d - b) / L; }
      }
      if (bd > 25) { const i = T.nearestIdx(x, z); fx = T.px[i] - x; fz = T.pz[i] - z; }   // (no road by it: towards the track)
      if (bd < 0.2) { fx = -tz; fz = tx; }
      const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl; if (bd < 3) { x -= fx * (3 - bd); z -= fz * (3 - bd); }
      const q = nrNear(x, z); if (q.i < 0 || q.dd < 1 || skLat(x, z, q.i) < 1.5) continue;
      const y = nrGround(x, z) - 0.2, g = scen.get(x, z), rot = Math.atan2(fz, fx);
      cyl(g, x, y, z, 0.09, LAMP_H + 0.2, 5, col, col, 0.05);
      box(g, x + fx * 0.6, y + LAMP_H + 0.1, z + fz * 0.6, 1.3, 0.07, 0.07, rot, col, null, true);
      box(g, x + fx * 1.45, y + LAMP_H + 0.06, z + fz * 1.45, 0.7, 0.13, 0.28, rot, head, col, true);
      exclPush(x, z, 1); CR.avoid(x, z, 0.6); st.lamps++;
    }
  }

  // the round tower by Turn 1 (def.sk.tower: [x, z, radius, height]; generic): a white drum, the upper floors wider, glazed between white
  // bands, a flat roof
  function skTower({ scen, exclPush, CR }, st) {
    const t = (API.T.def.sk || {}).tower; if (!t) return;
    const [x, z, r, h] = t, y = nrGround(x, z) - 0.5, g = scen.get(x, z), W = [0.93, 0.92, 0.9], GL = [0.26, 0.33, 0.4];
    cyl(g, x, y, z, r * 0.62, h * 0.6 + 0.5, 16, W, W);
    for (let k = 0; k < 3; k++) { const y0 = y + 0.5 + h * (0.6 + k * 0.13); cyl(g, x, y0, z, r * (0.96 + k * 0.02), h * 0.1, 16, GL, GL); cyl(g, x, y0 + h * 0.1, z, r * (1 + k * 0.02), h * 0.03, 16, W, W); }
    cyl(g, x, y + 0.5 + h * 0.99, z, r * 0.5, h * 0.04, 12, W, W);
    exclPush(x, z, r + 5); CR.avoid(x, z, r + 2); st.tower = 1;
  }

  // the horizon (def.far, Riverside's rsFar): the desert's low ridges and plains in the dry haze
  const skFarCol = (h, d) => {
    const c = h < 30 ? [0.72, 0.62, 0.47] : h < 60 ? [0.66, 0.57, 0.44] : [0.6, 0.52, 0.41], f = (1 - Math.exp(-d / 9000)) * 0.9;
    return c.map((v, k) => lerp(v, [0.89, 0.85, 0.79][k], f));
  };

  // LK.extra: the ways, the ponds, the grandstands, the building behind the pits, the tower, the masts, the buildings by the circuit (OSM
  // outlines as boxes: white or sand render, flat grey roofs), the palms OSM maps, the horizon; before the crowds and the trees, which keep
  // clear of them
  const SK_CROWD = [];
  // the windows and the doors on the buildings' faces (flat, 4 cm out; OSM has only the outlines: their places are an estimate): a row of
  // dark panes on every floor of 3.6 m, a door or, on the sheds over 500 m2, roller gates in the middle of the long faces; those over
  // 60 m from the road the long faces alone; none on the huts under 12 m2
  function skOkna(g, x, y, z, L, W, rot, h) {
    if (L * W < 12) return;
    const c = Math.cos(rot), s = Math.sin(rot), GL = [0.22, 0.28, 0.33], DR = [0.42, 0.4, 0.37], RG = [0.68, 0.69, 0.7], big = L * W > 500, far = nrDist(x, z) > 60, lng = L >= W;
    for (const [len, dep, ax, lg] of [[L, W, 0, lng], [W, L, 1, !lng]]) for (const sd of [-1, 1]) {
      if (far && !lg) continue;
      const o = sd * (dep / 2 + 0.04), Q = (t, v) => { const a = ax ? o : t, b = ax ? t : o; return [x + a * c - b * s, y + v, z + a * s + b * c]; }, ins = [x, y + h / 2, z];
      const pane = (t, w, v0, v1, col) => { const lo = col === GL ? [0.4, 0.42, 0.42] : col, hi = col === GL ? [0.15, 0.19, 0.23] : col; g.quadO(Q(t - w / 2, v0), Q(t + w / 2, v0), Q(t + w / 2, v1), Q(t - w / 2, v1), col, ins, null, [lo, lo, hi, hi]); };   // (the glass: the bright sand in its lower part, the lintel's shade above)
      const gate = big && lg, dw = gate ? 4 : 1.1, dh = Math.min(gate ? 4.2 : 2.2, h - 0.4), nD = gate ? Math.max(1, Math.floor(len / 24)) : lg ? 1 : 0, doors = [];
      for (let k = 0; k < nD; k++) { const t = len * ((k + 0.5) / nD - 0.5); doors.push(t); pane(t, dw, 0.02, dh, gate ? RG : DR); }
      const nF = Math.max(1, Math.min(3, Math.floor(h / 3.6))), bay = big ? 6 : 3.2, nW = Math.max(1, Math.floor((len - 1) / bay)), ww = Math.min(big ? 3.4 : 1.5, len * 0.5);
      for (let f = 0; f < nF; f++) for (let k = 0; k < nW; k++) {
        const t = (k + 0.5 - nW / 2) * bay, v0 = f * h / nF + (h < 3.5 ? 1.2 : 1.1), v1 = Math.min(v0 + 1.3, (f + 1) * h / nF - 0.35);
        if (v1 - v0 < 0.4 || (v0 < dh && doors.some(d => Math.abs(d - t) < (dw + ww) / 2 + 0.2))) continue;
        pane(t, ww, v0, v1, GL);
      }
      if (!far && lg && h >= 3) for (let f = 0; f < nF; f++) {   // (a shade slab over each row of windows, as on the desert's houses)
        const v = Math.min(f * h / nF + 2.55, (f + 1) * h / nF - 0.3), a0 = -len / 2 + 0.3, a1 = len / 2 - 0.3, S = (t, e, w) => { const q = sd * (dep / 2 + e), a = ax ? q : t, b = ax ? t : q; return [x + a * c - b * s, y + w, z + a * s + b * c]; };
        if (f === 0 && v < dh) continue;
        g.quadO(S(a0, 0, v + 0.14), S(a1, 0, v + 0.14), S(a1, 0.6, v + 0.12), S(a0, 0.6, v + 0.12), [0.9, 0.87, 0.8], ins); g.quadO(S(a0, 0.6, v), S(a1, 0.6, v), S(a1, 0.6, v + 0.12), S(a0, 0.6, v + 0.12), [0.93, 0.9, 0.84], ins);
        g.quadO(S(a0, 0.05, v - 0.4), S(a1, 0.05, v - 0.4), S(a1, 0.05, v), S(a0, 0.05, v), null, ins, null, [[0.62, 0.58, 0.51], [0.62, 0.58, 0.51], [0.45, 0.42, 0.38], [0.45, 0.42, 0.38]]);   // (its shade on the wall)
      }
    }
  }
  // a building: its walls dusty at the foot (the sand the wind throws against them), a parapet standing out round the flat roof, on the larger
  // ones by the road the cooling units on it (their places an estimate: hash of the place, so that nothing else moves)
  function skHisa(g, x, y, z, L, W, rot, h, wall, roof) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (a, b, v) => [x + a * c - b * s, y + v, z + a * s + b * c], ins = [x, y + h / 2, z], ft = [wall[0] * 0.8, wall[1] * 0.73, wall[2] * 0.62], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * L / 2, b * W / 2]), m = Math.min(1.3, h * 0.35);
    for (let q = 0; q < 4; q++) { const [a0, b0] = C[q], [a1, b1] = C[(q + 1) % 4];
      g.quadO(P(a0, b0, -0.4), P(a1, b1, -0.4), P(a1, b1, m), P(a0, b0, m), null, ins, null, [ft, ft, wall, wall]); g.quadO(P(a0, b0, m), P(a1, b1, m), P(a1, b1, h), P(a0, b0, h), wall, ins); }
    if (L * W < 12 || h < 2.6) { g.quadO(P(...C[0], h), P(...C[1], h), P(...C[2], h), P(...C[3], h), roof, ins); return; }
    box(g, x, y + h - 0.12, z, L + 0.24, 0.42, W + 0.24, rot, wall.map(v => Math.min(0.97, v * 1.05)), roof);
    if (L * W < 60 || nrDist(x, z) > 110) return;
    const r = rng(Math.abs(Math.round(x * 13 + z * 7)) + 1), n = Math.min(4, 1 + Math.floor(L * W / 220));
    for (let k = 0; k < n; k++) { const u = ((k + 0.25 + 0.5 * r()) / n - 0.5) * (L - 3), v = (r() - 0.5) * Math.max(0, W - 3.4), p = P(u, v, h + 0.3), hh = 0.9 + 0.6 * r(); box(g, p[0], p[1], p[2], 1.7 + r(), hh, 1.3, rot, [0.72, 0.72, 0.7], [0.55, 0.56, 0.57], true); }
  }
  // the gravel bed in a run-off (def.sk.prod: [[x, z, ...]], OSM natural=shingle; the user's choice sakhir-prod B, 23. 12. 2026): the part of
  // its outline between the green band past the kerb and 0.7 m before the barrier, as a sheet of grey pebbles just over the run-off's
  // asphalt, its ends running out to a point. For the look only: the track's model is as it was (Core: the run-off drives as asphalt)
  function skProd({ root, out }, st) {
    const T = API.T, N = T.N, gb = new GB(true), col = [1.02, 0.98, 0.9], edge = [0.86, 0.82, 0.74], uv = (p) => [p[0] / 2.5, -p[2] / 2.5];
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    for (const { p, b } of skPolys((T.def.sk || {}).prod, 0)) for (const side of [-1, 1]) {
      const bar = side > 0 ? T.br : T.bl, flag = side > 0 ? T.gravR : T.gravL, row = new Array(N).fill(null);
      for (let i = 0; i < N; i++) {
        if (!flag[i] || T.px[i] < b[0] - 80 || T.px[i] > b[1] + 80 || T.pz[i] < b[2] - 80 || T.pz[i] > b[3] + 80) continue;
        const inn = T.w + T.curbW + 2.6, outr = bar[i] - 0.7, ins = (o) => inPoly(p, T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o); let o0 = -1, o1 = -1;
        for (let o = inn; o <= outr + 1e-6; o += 0.5) if (ins(o)) { if (o0 < 0) o0 = o; o1 = o; }
        if (o0 < 0) continue;
        if (o0 > inn) { let lo = o0 - 0.5, hi = o0; for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (ins(m)) hi = m; else lo = m; } o0 = hi; }
        if (o1 < outr - 0.5) { let lo = o1, hi = o1 + 0.5; for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (ins(m)) lo = m; else hi = m; } o1 = lo; } else o1 = outr;
        if (o1 - o0 > 0.3) row[i] = [o0, o1];
      }
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, a = row[i], c = row[j]; if (!a && !c) continue;
        const A = a || [(c[0] + c[1]) / 2, (c[0] + c[1]) / 2], C = c || [(a[0] + a[1]) / 2, (a[0] + a[1]) / 2];   // (an end: to a point)
        const P0 = Pt(i, side * A[0], 0.04), P1 = Pt(i, side * A[1], 0.04), P2 = Pt(j, side * C[1], 0.04), P3 = Pt(j, side * C[0], 0.04);
        const m0 = Math.min(0.9, (A[1] - A[0]) / 3), m1 = Math.min(0.9, (C[1] - C[0]) / 3), Q0 = Pt(i, side * (A[0] + m0), 0.04), Q3 = Pt(j, side * (C[0] + m1), 0.04);   // (the edge by the asphalt a little darker: dust and rubber)
        gb.quadUp(P0, Q0, Q3, P3, [edge, col, col, edge], [uv(P0), uv(Q0), uv(Q3), uv(P3)]);
        gb.quadUp(Q0, P1, P2, Q3, [col, col, col, col], [uv(Q0), uv(P1), uv(P2), uv(Q3)]); st.prod += 2;
      }
    }
    if (gb.empty) return;
    const t = API.rbGravelTex(); out.ownTex.push(t);
    const m = new THREE.Mesh(gb.geometry(), new THREE.MeshLambertMaterial({ map: t, vertexColors: true })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'sakhir prod'; root.add(m);
    if ((T.def.sk || {}).prodVal === 0) m.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#define uVzK (uVzK * 0.0)'); };   // (def.sk.prodVal 0: the pebbles lie level, without the wind's sand waves of js/vzmetenje.js)
  }
  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  function skExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR, root, out, tex } = o, sk = API.T.def.sk || {}, R = rng(7349), st = { road: 0, lakes: 0, reeds: 0, prod: 0, stands: 0, masts: 0, lamps: 0, tower: 0, buildings: 0, palms: 0, far: 0 };
    SK_CROWD.length = 0;
    // the camels only in the open desert past the circuit's own ground (land cover 2) and off every strip of asphalt: none in the infield, the paddock or the car parks
    { const W = skTrakovi(sk);
      out.lifeAvoid = (x, z, r) => { for (let q = 0; q < 8; q++) if (API.nrLC(x + Math.cos(q * TAU / 8) * r, z + Math.sin(q * TAU / 8) * r) !== 2) return true; return API.nrLC(x, z) !== 2 || skDrugi(W, null, x, z) < r + 3; }; }
    skWays(o, [[sk.svc || [], [2.5, 2.5], 4, SK_SVC], [sk.alt || [], [6.5, 9], 1.5, [0.8, 0.8, 0.82]]], tex, st);
    skWater(o, st);
    skProd(o, st);
    skStands(o, st, SK_CROWD);
    if (sk.pitb) {   // the building behind the pit garages: white, the upper floors glazed towards the pits, a flat roof
      const [x, z, L, W, deg, h] = sk.pitb, a = deg * Math.PI / 180; let y = 1e9;
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (p * L * Math.cos(a) - q * W * Math.sin(a)) / 2, z + (p * L * Math.sin(a) + q * W * Math.cos(a)) / 2));
      const g = scen.get(x, z); box(g, x, y - 0.4, z, L, h + 0.4, W, a, [0.93, 0.92, 0.89], [0.62, 0.63, 0.65], true);
      // two glazed floors over the garages, a white floor slab standing out over each (its shade on the glass), a roof edge
      for (const [v, t] of [[0.46, 0.18], [0.72, 0.18]]) box(g, x, y + h * v, z, L + 0.3, h * t, W + 0.3, a, [0.24, 0.31, 0.38], [0.62, 0.63, 0.65], true);
      for (const [v, t, d] of [[0.41, 0.03, 2.6], [0.67, 0.03, 2.6], [0.97, 0.05, 3.4]]) box(g, x, y + h * v, z, L + 0.6, h * t, W + d, a, [0.95, 0.94, 0.91], [0.84, 0.82, 0.77], true);
      for (let t = -L / 2; t <= L / 2; t += 12) { const px = x + Math.cos(a) * t, pz = z + Math.sin(a) * t; exclPush(px, pz, W / 2 + 3); CR.avoid(px, pz, W / 2 + 1); }
    }
    {   // the shut garages (the shared builder's plain shutters, js/world-rbring.js: LK.pitBox, every 10 m, their front 18 m past the pit wall): roller doors, two to a garage, a post between, the slats' lines
      const T = API.T, [q0, q1, sd] = API.rbLook.sakhir.pitBox, ekipe = new Set((out.pitBoxes || []).map(b => Math.round((b.s - T.startS + T.len) % T.len)));
      for (let q = q0; q < q1; q += 10) {
        if (ekipe.has(Math.round((q + 5 + T.len) % T.len))) continue;
        const s = (T.startS + q + 5 + T.len) % T.len, i = T.idx(s), f = (sd > 0 ? T.br[i] : T.bl[i]) + 18 - 0.03, dt = s - i * T.ds, g = scen.get(T.px[i] + sd * T.nx[i] * (f - 8), T.pz[i] + sd * T.nz[i] * (f - 8));   // (the chunk of the ground before the doors: the shared builder drops what is asked for at a garage itself)
        const at = (e, y) => [T.px[i] + sd * T.nx[i] * f + T.tx[i] * (e + dt), T.hy[i] + y, T.pz[i] + sd * T.nz[i] * f + T.tz[i] * (e + dt)], ins = [T.px[i] + sd * T.nx[i] * (f + 4), T.hy[i] + 1.8, T.pz[i] + sd * T.nz[i] * (f + 4)];
        const kv = (a, b, y0, y1, c) => g.quadO(at(a, y0), at(b, y0), at(b, y1), at(a, y1), c, ins);
        kv(-0.3, 0.3, 0, 3.6, [0.9, 0.9, 0.88]); for (const y of [0.55, 1.25, 1.95, 2.65]) { kv(-4.6, -0.3, y, y + 0.09, [0.5, 0.52, 0.55]); kv(0.3, 4.6, y, y + 0.09, [0.5, 0.52, 0.55]); }
      }
    }
    skTower(o, st);
    st.tops = []; skMasts(o, st);
    // the night race's light from the circuit's own masts (Render's floodlights: none of the game's 9 m poles here): 126 masts
    // all round light the whole circuit evenly, a white band along the road and its run-offs (band), no separate spots; the rest: def.look.night
    if (st.tops.length) { out.floodMasts = st.tops; out.floodLook = { col: 0xfff2dc, glow: [1, 0.95, 0.84, 0.6], size: 12, off: 0, band: [110, 64], get k() { return 1.05 - 0.85 * skNoc(1); } }; }   // (k: the band's strength, read again at every change of the time of day: at dusk full, the lit track standing out of the twilight; at night, when the sky's and the ground's light (def.look.night) carries it, faint, so that the sand does not burn out)
    delete st.tops;
    skLamps(o, st);
    const b6 = sk.bld || [], WALL = [[0.94, 0.93, 0.9], [0.9, 0.85, 0.74], [0.86, 0.8, 0.68]], ROOF = [[0.6, 0.61, 0.63], [0.72, 0.7, 0.66]];
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9, inRun = false;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cx = x + (a * L * c - b * W * s) / 2, cz = z + (a * L * s + b * W * c) / 2, q = nrNear(cx, cz);
        y = Math.min(y, nrGround(cx, cz)); if (q.i >= 0 && skLat(cx, cz, q.i) < 1) inRun = true;
      }
      if (inRun) continue;   // (the few huts OSM has where the game's run-offs are wider than the real ones' edges: not inside the barriers)
      if (h < 0) {   // (an open roof or a carport: a thin slab on posts)
        const g = scen.get(x, z), nx = Math.max(1, Math.round(L / 8)), top = nrGround(x, z) - h; box(g, x, top - 0.25, z, L, 0.25, W, rot, ROOF[1], ROOF[0], true);
        for (let a = 0; a <= nx; a++) for (const b of [-1, 1]) { const u = (a / nx - 0.5) * (L - 0.6), v = b * (W / 2 - 0.3), px = x + u * c - v * s, pz = z + u * s + v * c; cyl(g, px, y - 0.4, pz, 0.09, top - y + 0.2, 5, [0.5, 0.51, 0.52]); }
        const nk = Math.max(1, Math.ceil(L / W)), rk = Math.hypot(L / nk, W) / 2;   // (kept clear along its length, not in one circle: OSM's palms beside a long roof stay)
        for (let a = 0; a < nk; a++) { const u = ((a + 0.5) / nk - 0.5) * L, px = x + u * c, pz = z + u * s; exclPush(px, pz, rk + 2); CR.avoid(px, pz, rk + 1); }
        st.buildings++; continue;
      }
      skHisa(scen.get(x, z), x, y, z, L, W, rot, h, WALL[Math.floor(R() * 3)], ROOF[Math.floor(R() * 2)]);
      skOkna(scen.get(x, z), x, y, z, L, W, rot, h);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    if (World.ext.sakhirDan) {   // the race day beside the circuit: js/world-sakhir-dan.js (before the palms, which keep clear of it)
      out.dan = World.ext.sakhirDan(o, { v: 'C' });   // option C of #1625, Matej's choice 9. 12. (A: marshals only, B: without the tents behind Turn 1)
    }
    {   // the palms OSM maps along the roads, the car parks and the buildings (def.sk.trees): date palms 8-12 m, not by the barriers
      const t2 = sk.trees || [], pm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), pc = new IChunks(skTreeGeo(0, false), pm, 384), pf = new IChunks(skTreeGeo(0, true), pm, 384);
      for (let k = 0; k + 1 < t2.length; k += 2) {
        const x = t2[k], z = t2[k + 1], q = nrNear(x, z); if ((q.i >= 0 && (q.dd < 2.5 || skLat(x, z, q.i) < 1.5)) || o.excluded(x, z)) continue;   // (none in the run-offs)
        const h = 8 + R() * 4, cv = 0.9 + R() * 0.2; (nrDist(x, z) > 42 ? pf : pc).add(x, nrGround(x, z) - 0.1, z, R() * TAU, h * (0.85 + R() * 0.2), h, [cv, cv, cv]); exclPush(x, z, 2.5); st.palms++;
      }
      pc.addTo(root, true); pf.addTo(root, true);   // (more than 42 m from the road the plainer palm, a fifth of the triangles: at 70 m the rows by the stands alone went past the 900 thousand vertices in high detail)
    }
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, API.T.def.far, 'summer', 6, skFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    return st;
  }

  // a fans' lot (campLot, 16 m across) clear of the service roads (def.sk.svc) and the buildings (def.sk.bld), which are laid after the lots
  // (nor past the last lot there was before this check, (-120, -408): the lots left out are not made up for further south, by the pits)
  function skParcela(x, z) {
    if (z > -407 || (z > -409 && x > -119)) return false;
    const sk = API.T.def.sk || {}, S = sk.svc || [], B = sk.bld || [];
    for (let k = 0; k < S.length;) {
      const n = Math.abs(S[k]);
      for (let q = 0; q + 1 < n; q++) { const i = k + 1 + q * 2, ax = S[i], az = S[i + 1], ex = S[i + 2] - ax, ez = S[i + 3] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1); if (Math.hypot(ax + ex * t - x, az + ez * t - z) < 11) return false; }
      k += 1 + n * 2;
    }
    for (let k = 0; k < B.length; k += 6) {
      const a = B[k + 4] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - B[k], dz = z - B[k + 1], u = Math.abs(dx * c + dz * s) - B[k + 2] / 2, v = Math.abs(dz * c - dx * s) - B[k + 3] / 2;
      if (Math.hypot(Math.max(u, 0), Math.max(v, 0)) < 9) return false;
    }
    return true;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    sakhir: { ban: SK_BAN, at: SK_AT, nums: 15, numC: ['#ce1126', '#fff', '#fff'], shirts: SK_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.7, 1.2, 2.3], gravel: false, noVid: true,
      // where OSM has the circuit's wall (barrier=wall) within 4 m of the game's barrier: concrete (gaps up to 40 m closed); its debris fence there
      // without a wall: netS. [from, to (m after the start line), side (1 right)]
      wallS: [[1488, 1634, 1], [1810, 1846, 1], [2122, 2464, 1], [2556, 3266, 1], [3982, 4672, 1], [4886, 4950, 1], [718, 796, -1], [1048, 1344, -1], [1398, 1434, -1], [2038, 2072, -1], [2232, 2418, -1], [2708, 3242, -1], [3446, 3612, -1], [4262, 4732, -1]],
      netS: [[996, 1322, 1]],
      pitBox: [-210, 180, 1], mow: 0.001, pasGladek: 10, krpaTon: 0.68, vg: [1.95, 1.36, 2.5],   // (the pit garages on the right of the main straight; the verges inside the barriers sand, no mowing stripes)
      woods: SK_WOODS, extra: skExtra, pad: skPad, ground: skGround, stranskaBarva: skStranska, dovoz: SK_SVC, lane: true, fl: { bh: BH }, ck: 2,   // (ck: chunks twice as big: fewer draws where much of the circuit is in view)
      flags: { stand: [{ bh: 0.8, tm: 0.2 }, { bh: 0.7, tm: 0.2, rb: 0.1 }], ga: { bh: 0.8, tm: 0.2 }, camp: { bh: 0.85, tm: 0.15 }, pole: 'bh', podium: 'bh' },
      lotOk: skParcela,   // (no fans' lot across the service roads or against a building)
      postMv: { 1280: [0, 7.6], 4520: [0, 7.6] },   // (two marshals' huts across the service road along the barrier there: OSM has the road where they stood)
      vid: [], poles: [-150, 160, -1], runoff: ['SAKHIR', 'BAHRAIN', 'MANAMA'], straight: [-120, 120, -1],
      farm: { wall: [0.93, 0.9, 0.84], roof: [0.62, 0.6, 0.56], end: [0.9, 0.87, 0.8], barn: [0.75, 0.68, 0.56], barnRoof: [0.6, 0.6, 0.6], barnEnd: [0.72, 0.65, 0.54] },
      tvSkip: [1, 2, 4, 5, 6, 11, 14], recov: [0, 3, 7, 9, 13], photo: [0, 3, 7, 9, 13], jets: [RED, WHITE, RED],   // (TV towers at the big corners, not at the kinks and the second parts of the double corners)
      // the strip between the kerb and the barrier in the sand's own colours (skPesek), the same patches as the desert behind it: no edge of another colour there
      verge: (cols, pr, nb, i, side) => { const T = API.T, vg = [1.95, 1.36, 2.5]; for (let k = 0; k <= nb + 1; k++) { const o = side * pr[k][0], c = skPesek(API.NR, T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o);
        if (k <= nb) c[2] *= SK_UTR; cols[k] = k <= nb ? c : c.map((v, q) => (v + 2 * cols[k][q] - vg[q]) / 2); } },   // (SK_UTR: marked as packed for skGround)
      // the run-offs' asphalt: paler and sandier towards the barrier (the wind's sand, no tyre sweeps it there), its tone in broad patches along the lap
      roTon: (i, side, out) => { const P = API.NR, T = API.T, n = P.n1(T.px[i] * 0.9 + side * 60 + 17, T.pz[i] * 0.9 - 43), t = 0.95 + 0.12 * n, d = out * (0.35 + 0.65 * n); return [t * (1 + 0.5 * d), t * (1 + 0.36 * d), t * (1 + 0.14 * d)]; },
      grn: [0.21, 0.47, 0.29],   // (the band's green faded by the sun)
      colMod: (P) => {   // the desert in the spring: pale sand, darker grit and stones in patches, paler drifts; the watered lawns green, round the ponds too; the car parks dusty grey
        const PO = skPolys((API.T.def.sk || {}).lakes, 1);
        const wet = (x, z) => { let w = 0; for (const { p, b } of PO) { if (x < b[0] - 12 || x > b[1] + 12 || z < b[2] - 12 || z > b[3] + 12) continue; w = Math.max(w, inPoly(p, x, z) ? 1 : sstep(12, 2, polyDist(p, x, z))); } return w; };
        return (x, z, c) => {
          const lw = sstep(0.3, 0.65, nrLCf(x, z, 1)), pv = sstep(0.3, 0.65, nrLCf(x, z, 3)), sa = Math.max(0, 1 - lw - pv), own = nrLCf(x, z, 0);   // (the lawns' and car parks' edges sharp: watered in the sand)
          const n1 = P.n5(x * 0.5 + 300, z * 0.5 - 120), n2 = P.n3(x * 1.3 - 70, z * 1.3 + 40), v = 0.95 + 0.1 * n2, [r, g, b] = skPesek(P, x, z, own, 1);
          const w = PO.length ? wet(x, z) : 0, lwn = Math.max(lw, w * 0.85), sa2 = sa * (1 - w * 0.85), lv = 0.95 + 0.1 * n1;
          c[0] = (r * sa2 + 0.92 * lwn * lv + 1.55 * pv) * v; c[1] = (g * sa2 + 1.06 * lwn * lv + 1.08 * pv) * v; c[2] = (b * sa2 + 0.8 * lwn * lv + 2.3 * pv) * v;
          const s = sa2 + lwn + pv; if (s > 0) { c[0] /= s; c[1] /= s; c[2] /= s; }
        };
      } },
  });
  World.keep('NR', 'sakhir');   // (its grids kept between its builds; World.build frees the others')
  World.ext.sakhir = (scene, tex, opts) => API.extThen(World.ext.rbring(scene, tex, opts), (out) => {   // (the shared builder: js/world-rbring.js, a generator; its grandstands' crowds are this world's own: their sound added)
    // the soft shade at the foot of the walls (js/world.js: aoWorld, added after this build): its picture is uploaded upside down (flipY), so
    // the dark edge lies out on the sand, as a step in the ground, and the foot is clear. Turned round on this track's own strips, once,
    // before the first frame, as js/world-kagerod.js does (nothing to do once the shared picture is put right)
    if (out) { const d = out.dyn, e0 = d.ext; let done = false; d.ext = (t, car, cam, race) => {
      if (!done) { done = true; out.root.traverse(m => { if (m.name !== 'ao' || !m.material.map || !m.material.map.flipY) return; const u = m.geometry.attributes.uv; for (let k = 1; k < u.array.length; k += 2) u.array[k] = 1 - u.array[k]; u.needsUpdate = true; }); }
      if (e0) e0(t, car, cam, race); }; }
    // how wet the sand is (SK_MOK): the water on the road, with the rain and for a while after it
    if (out) { const e0 = out.dyn.ext; SK_MOK.value = SK_NOC.value = 0; out.dyn.ext = (t, car, cam, race) => { if (e0) e0(t, car, cam, race); SK_NOC.value = race ? skNoc() : 0; SK_MOK.value = race ? clamp(+(race.water != null ? race.water : race.rain) || 0, 0, 1) : 0; }; }
    if (out) { skIzletne(out, tex); skSledi(out, tex); skOgraje(out); }
    // Bahrain at 26° N, by the sea: no snow and no autumn leaves. As built in every season, in winter the rain (js/render.js: snowy()), as js/world-lombok.js; without it the
    // season's colours for grass and leaves fell on the sand: orange in autumn, pink and yellow in winter, and the worn edge of the road was lost in them
    if (out) { out.noSnow = true; out.ownSeason = true; }
    if (out && SK_CROWD.length) out.crowdPts = Float32Array.from([...(out.crowdPts || []), ...SK_CROWD]);
    return out;
  });
  // the main grandstand's seats (the user's choice, question 670, option C): its blocks between the stairs dark red and white by turns, every
  // row of a block in one colour; the other stands keep theirs. The seats come only at the end of the build (World.peopleSteps, js/world-ljudje.js:
  // standBuild cuts a stand into equal blocks of about 15 m), so they are painted there, before the first frame: only this stand's own vertices
  const SEDEZ = [[0.64, 0.12, 0.11], [0.84, 0.84, 0.82]];
  function skSedezi(root) {
    const S = ((API.T.def.sk || {}).stands || [])[0]; if (!S) return 0;
    const [x, z, L, W, deg, rows, front] = S, a = deg * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), nx = -uz * front, nz = ux * front, nB = Math.max(1, Math.round(L / 15));
    let n = 0;
    root.traverse(m => {
      if (m.name !== 'standSteps' || !m.geometry.attributes.aSeat) return;
      const P = m.geometry.attributes.position.array, A = m.geometry.attributes.aSeat, C = m.geometry.attributes.color, Q = A.array, K = C.array; let ch = false;
      for (let v = 0; v < P.length; v += 9) {   // (a triangle at a time, by its middle)
        const mx = (P[v] + P[v + 3] + P[v + 6]) / 3 - x, mz = (P[v + 2] + P[v + 5] + P[v + 8]) / 3 - z, t = mx * ux + mz * uz, b = W / 2 - 0.3 - (mx * nx + mz * nz);
        if (Math.abs(t) > L / 2 || b < -0.1 || b > rows * 0.95 + 0.1) continue;
        if (Q[v] + Q[v + 1] + Q[v + 2] > 0) { const c = SEDEZ[Math.min(nB - 1, Math.floor((t / L + 0.5) * nB)) % 2]; for (let k = 0; k < 9; k++) Q[v + k] = c[k % 3]; n++; ch = true; }
        else if (b < 0.02 && K[v] - K[v + 2] > 0.1 && Math.abs(P[v + 1] - P[v + 4]) + Math.abs(P[v + 1] - P[v + 7]) > 0.1) { for (let k = 0; k < 9; k++) K[v + k] = SEDEZ[1][k % 3] * 0.62; ch = true; }   // (the front under the first row, in the stand's colour, darker)
      }
      if (ch) { A.needsUpdate = true; C.needsUpdate = true; }
    });
    return n;
  }
  // fewer draws and vertices for the same picture (the busiest places were over ~300 draws and ~900 thousand vertices in high detail): the thin
  // layers on the ground (the road's lines, the run-offs' green band, the escape ways' asphalt, the shade at the walls' foot) — a few
  // hundred vertices a piece — joined where it pays; and the still scenery and the barriers throw their shadows from copies in small
  // cells (SK_SEN m) drawn into the shadow map alone (o.shadowLo, as NIZKA's plants): the sun's box is 160 m wide, their own cells 512 m
  // (the meshes of one material within SK_C m, the plants and stones of one shape within SK_BOX m are one; a shadow's triangles thinner than SK_TAN m, less than
  // a dot of its map, are left out)
  function skManjKlicev(o) {
    const niz = World.api.LOD.tier < 2;   // (the lower details have draws to spare and count their vertices: joined as little as before)
    const SK_C = niz ? 450 : 700, SK_KL = niz ? 3000 : 6500, SK_NV = 20000, SK_ST = niz ? 3000 : 8000, SK_RA = niz ? 24000 : 40000, SK_RK = niz ? 14000 : 24000, SK_LJ = 25, SK_SEN = 160, SK_BOX = 80, SK_TAN = 0.02, SK_POT = 800, SK_PX = 300, SK_PZ = 100, SK_ROB = 260;
    const root = o.root, st = { spojenih: 0, vMreze: 0, senc: 0 }, drz = new Set((o.cull || []).map(c => c.m).concat(...(o.shadowLo || [])));
    const enota = new THREE.Matrix4(), L0 = [];   // (L0: the meshes of the world's own still groups: unnamed, not moved)
    const zbral = (p) => { for (const c of p.children) { if (c.isMesh) L0.push(c); else if (c.type === 'Group' && !c.name && c.visible) { c.updateMatrix(); if (c.matrix.equals(enota)) zbral(c); } } };
    zbral(root);
    const mir = (m) => m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && !!m.parent && !Array.isArray(m.material) && !m.children.length && !m.matrixAutoUpdate && m.visible && m.frustumCulled && m.layers.mask === 1 && !drz.has(m) && !m.customDepthMaterial && m.onBeforeRender === THREE.Object3D.prototype.onBeforeRender;
    const skupaj = (L) => {   // one mesh of the meshes L (the same material, attributes and flags)
      const a = L[0], g = new THREE.BufferGeometry(), nv = L.reduce((n, m) => n + m.geometry.attributes.position.count, 0), ix = L.some(m => !!m.geometry.index);
      for (const k in a.geometry.attributes) { const s = a.geometry.attributes[k].itemSize, A0 = a.geometry.attributes[k], F = new A0.array.constructor(nv * s); let q = 0; for (const m of L) { F.set(m.geometry.attributes[k].array, q); q += m.geometry.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(F, s, A0.normalized)); }
      if (ix) { const I = []; let q = 0; for (const m of L) { const J = m.geometry.index && m.geometry.index.array, nj = J ? J.length : m.geometry.attributes.position.count; for (let k = 0; k < nj; k++) I.push((J ? J[k] : k) + q); q += m.geometry.attributes.position.count; } g.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); }
      g.computeBoundingSphere();
      const n = new THREE.Mesh(g, a.material); n.name = a.name; n.receiveShadow = a.receiveShadow; n.renderOrder = a.renderOrder; Object.assign(n.userData, a.userData); n.matrixAutoUpdate = false; root.add(n);
      for (const m of L) { m.parent.remove(m); m.geometry.dispose(); } st.spojenih += L.length; st.vMreze++; return n;
    };
    // joined two by two, the best gain first, while the draws spared outweigh the vertices drawn for nothing: a piece is in view about as often as
    // its radius and c0 m more are long, a draw is worth SK_KL vertices (the crowd of 22 cars is short of draws, not of vertices)
    const pari = (K, c0, naj, kl) => {   // (K: { L: its pieces, n: vertices, s: the ball round it }; naj: the widest ball's radius; kl: a draw's worth)
      const cena = (n, r) => ((kl || SK_KL) + n) * (r + c0), zveza = (a, b) => { const d = a.s.center.distanceTo(b.s.center), R = Math.max(a.s.radius, b.s.radius, (d + a.s.radius + b.s.radius) / 2); return R > (naj || 1e9) ? 0 : cena(a.n, a.s.radius) + cena(b.n, b.s.radius) - cena(a.n + b.n, R); };
      for (;;) {
        let g = 0, A = -1, B = -1; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const q = zveza(K[i], K[j]); if (q > g) { g = q; A = i; B = j; } }
        if (A < 0) return K; const a = K[A], b = K[B], d = a.s.center.distanceTo(b.s.center), R = (d + a.s.radius + b.s.radius) / 2;
        if (R > a.s.radius && R > b.s.radius) { a.s.center.lerp(b.s.center, (R - a.s.radius) / d); a.s.radius = R; } else if (b.s.radius > a.s.radius) a.s.copy(b.s);
        a.L.push(...b.L); a.n += b.n; K.splice(B, 1);
      }
    };
    // the boxes round a mesh's triangles, one for each cell of SK_VC m
    const SK_VC = 48, SK_VP = 2, celice = (m) => {
      const P = m.geometry.attributes.position.array, I = m.geometry.index && m.geometry.index.array, n = I ? I.length : P.length / 3, K = new Map(); 
      for (let q = 0; q < n; q += 3) {
        const a = (I ? I[q] : q) * 3, b = (I ? I[q + 1] : q + 1) * 3, c = (I ? I[q + 2] : q + 2) * 3, k = Math.floor((P[a] + P[b] + P[c]) / 3 / SK_VC) * 4096 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / SK_VC);
        let B = K.get(k); if (!B) K.set(k, B = new THREE.Box3()); for (const j of [a, b, c]) { const x = P[j], y = P[j + 1], z = P[j + 2]; if (x < B.min.x) B.min.x = x; if (y < B.min.y) B.min.y = y; if (z < B.min.z) B.min.z = z; if (x > B.max.x) B.max.x = x; if (y > B.max.y) B.max.y = y; if (z > B.max.z) B.max.z = z; }
      }
      return [...K.values()].map(b => b.expandByScalar(SK_VP));
    };
    const C = new Map(), lo = o.shadowLo || (o.shadowLo = []);
    for (const m of L0) {
      if (!mir(m) || !m.castShadow || m.name === 'people' || m.name === 'standSteps' || !m.matrix.equals(enota) || m.material.transparent || m.material.alphaTest > 0 || m.material.shadowSide != null) continue;
      const P = m.geometry.attributes.position.array, I = m.geometry.index && m.geometry.index.array, n = I ? I.length : P.length / 3;
      for (let q = 0; q < n; q += 3) {
        const a = (I ? I[q] : q) * 3, b = (I ? I[q + 1] : q + 1) * 3, c = (I ? I[q + 2] : q + 2) * 3, k = m.material.side + ',' + Math.floor((P[a] + P[b] + P[c]) / 3 / SK_SEN) + ',' + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / SK_SEN);
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], n2 = (uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2;
        if (n2 < SK_TAN * SK_TAN * Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (vx - ux) ** 2 + (vy - uy) ** 2 + (vz - uz) ** 2)) continue;   // (thinner than the shadow map's own dot: only a flicker in it)
        let L = C.get(k); if (!L) C.set(k, L = []); L.push(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2]);
      }
      m.castShadow = false;
    }
    // (the cells of a side joined as the meshes below, where it pays within the sun's box: SK_BOX, half its width)
    const sm = {}, Q = new Map();
    for (const [k, L] of C) { const side = +k.split(',')[0], b = new THREE.Box3().setFromArray(L); let K = Q.get(side); if (!K) Q.set(side, K = []); K.push({ L: [L], n: L.length / 3, s: b.getBoundingSphere(new THREE.Sphere()) }); }
    for (const [side, K] of Q) for (const e of pari(K, SK_BOX, 0, 40000)) {
      const F = new Float32Array(e.n * 3); let q = 0; for (const L of e.L) { F.set(L, q); q += L.length; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, sm[side] || (sm[side] = new THREE.MeshBasicMaterial({ side }))); m.name = 'senca'; m.userData.noVz = true; m.castShadow = true; m.visible = false; m.matrixAutoUpdate = false; root.add(m); g.computeBoundingBox(); const vb = celice(m); lo.push([m, { visible: true, userData: { vb, vbw: vb } }]); st.senc++;   // (vb: only where one of its cells' boxes is in the sun's: Render's boxesIn)
    }
    // (after the shadows: the barriers and the still scenery throw none of their own any more, so they are joined too)
    const S = new Map();
    for (const m of L0) {
      if (!mir(m) || m.castShadow || !m.matrix.equals(enota)) continue; const A = m.geometry.attributes, nv = A.position.count;
      if (nv > SK_NV || (m.name === 'roadwear' && o.cullFog) || m.name === 'people' || m.name === 'standSteps' || (m.material.transparent && m.name && m.name !== 'ao' && m.name !== 'roadwear') || Object.values(A).some(a => !a.isBufferAttribute)) continue;
      m.geometry.computeBoundingSphere();
      const k = [m.material.uuid, m.name, m.renderOrder, m.receiveShadow, Object.keys(A).sort().map(a => a + A[a].itemSize + A[a].normalized + A[a].array.constructor.name), Object.entries(m.userData).filter(e => e[0] !== 'src').map(e => e[0] + (typeof e[1] === 'object' ? '' : e[1]))].join();
      let L = S.get(k); if (!L) S.set(k, L = []); L.push(m);
    }
    for (const L of S.values()) for (const k of !niz && L[0].name === 'roadwear' ? [] : pari(L.map(m => ({ L: [m], n: m.geometry.attributes.position.count, s: m.geometry.boundingSphere.clone() })), SK_C)) if (k.L.length > 1) skupaj(k.L);   // (the road's wear is left in its pieces: joined it spared one or two draws and cost up to 68 thousand vertices)
    // the service ways, one mesh of all the circuit's (33 thousand vertices drawn from anywhere): an index for each cell of SK_POT m, the same vertices
    const W = L0.find(m => m.name === 'sakhir ways' && m.parent && m.geometry.index);
    if (W) {
      const P = W.geometry.attributes.position.array, I = W.geometry.index.array, K = new Map(); for (let q = 0; q < I.length; q += 3) { const k = Math.round((P[I[q] * 3] - SK_PX) / SK_POT) + ',' + Math.round((P[I[q] * 3 + 2] - SK_PZ) / SK_POT); let L = K.get(k); if (!L) K.set(k, L = []); L.push(I[q], I[q + 1], I[q + 2]); }
      for (const L of K.values()) {
        const g = new THREE.BufferGeometry(); for (const k in W.geometry.attributes) g.setAttribute(k, W.geometry.attributes[k]); g.setIndex(W.geometry.index.array instanceof Uint32Array ? new THREE.Uint32BufferAttribute(L, 1) : new THREE.Uint16BufferAttribute(L, 1));
        const b = new THREE.Box3(), v = new THREE.Vector3(); for (const i of L) b.expandByPoint(v.fromArray(P, i * 3)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere());
        const n = new THREE.Mesh(g, W.material); n.name = W.name; n.receiveShadow = W.receiveShadow; n.renderOrder = W.renderOrder; Object.assign(n.userData, W.userData); n.matrixAutoUpdate = false; root.add(n);
      }
      W.parent.remove(W);
    }
    // the patches of grit and blown sand beside the road (js/world-chase-bt37.js, -bt62.js: 'rob', some two hundred vertices in a cell of 64 m), a
    // draw each: joined to SK_ROB m, drawn as there only while nearer than 140 m
    const Z = []; for (const g of root.children) if (g.type === 'Group' && !g.name && g.children.length && g.children.every(m => m.isMesh && m.name === 'rob' && !m.castShadow && !m.geometry.index)) { g.updateMatrix(); if (g.matrix.equals(enota)) Z.push(...g.children.filter(m => m.material === g.children[0].material)); }
    for (const mat of new Set(Z.map(m => m.material))) for (const k of pari(Z.filter(m => m.material === mat && m.matrix.equals(enota)).map(m => ({ L: [m], n: m.geometry.attributes.position.count, s: m.geometry.boundingSphere.clone() })), 250, SK_ROB)) if (k.L.length > 1) {
      const n = skupaj(k.L), geo = n.geometry, c = geo.boundingSphere.center.clone(), f2 = (140 + geo.boundingSphere.radius) ** 2; n.onBeforeRender = (r, sc, cam) => { geo.setDrawRange(0, cam.position.distanceToSquared(c) > f2 ? 0 : Infinity); };
    }
    // the plants and stones: many cells hold one or two of a kind; those of the same shape, material and shadow joined the same way
    const R = new Map(), dvoj = new Set([].concat(...lo)), cull = o.cull || [], m4 = new THREE.Matrix4();
    for (const m of root.children) {
      const u = m.userData, g = m.geometry; if (!m.isInstancedMesh || m.name || !u.vb || dvoj.has(m) || m.children.length || m.matrixAutoUpdate || !m.visible || m.layers.mask !== 1 || m.material.transparent || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || cull.filter(c => c.m === m).length !== 1 || !g.boundingSphere || Object.values(g.attributes).some(a => a.isInstancedBufferAttribute)) continue;
      const k = [m.material.uuid, m.customDepthMaterial ? m.customDepthMaterial.uuid : '', m.castShadow, m.receiveShadow, m.renderOrder, !!m.instanceColor, !!m.instanceColor && !!m.instanceColor.noSeason, !!g.index].join(); let L = R.get(g.attributes.position); if (!L) R.set(g.attributes.position, L = []);
      let e = L.find(q => q.k === k && q.u.tb === u.tb && q.u.th === u.th); if (!e) L.push(e = { k, u, M: [] }); e.M.push(m);
    }
    for (const e of [].concat(...R.values())) for (const q of pari(e.M.map(m => ({ L: [m], n: m.count * (m.geometry.index || m.geometry.attributes.position).count, s: m.geometry.boundingSphere.clone().applyMatrix4(m.matrix) })), SK_BOX)) {
      if (q.L.length < 2) continue;
      const a = q.L[0], g = new THREE.BufferGeometry(); for (const k in a.geometry.attributes) g.setAttribute(k, a.geometry.attributes[k]); if (a.geometry.index) g.setIndex(a.geometry.index); Object.assign(g.userData, a.geometry.userData);
      const c = q.s.center, n = new THREE.InstancedMesh(g, a.material, q.L.reduce((v, m) => v + m.count, 0)), C = a.instanceColor && new Float32Array(n.count * 3), vb = [];
      n.position.set(c.x, 0, c.z); n.updateMatrix(); const nazaj = n.matrix.clone().invert(); let i = 0;
      for (const m of q.L) {
        const T = nazaj.clone().multiply(m.matrix); if (C) C.set(m.instanceColor.array.subarray(0, m.count * 3), i * 3);
        for (let j = 0; j < m.count; j++) n.setMatrixAt(i++, m4.fromArray(m.instanceMatrix.array, j * 16).premultiply(T)); vb.push(...m.userData.vb.map(b => b.clone().applyMatrix4(T)));
      }
      if (C) { n.instanceColor = new THREE.InstancedBufferAttribute(C, 3); if (a.instanceColor.noSeason) n.instanceColor.noSeason = true; }
      g.boundingSphere = q.s.clone().applyMatrix4(nazaj); Object.assign(n.userData, a.userData, { vb }); delete n.userData.vbw; delete n.userData.ov;
      n.castShadow = a.castShadow; n.receiveShadow = a.receiveShadow; n.renderOrder = a.renderOrder; n.frustumCulled = a.frustumCulled; n.customDepthMaterial = a.customDepthMaterial; n.matrixAutoUpdate = false; root.add(n);
      cull[cull.findIndex(v => v.m === a)] = { m: n, x: c.x, z: c.z, r: q.s.radius };
      for (const m of q.L) { root.remove(m); m.dispose(); const j = cull.findIndex(v => v.m === m); if (j >= 0) cull.splice(j, 1); } st.rastlin = (st.rastlin || 0) + q.L.length;
    }
    // the stands' steps (js/world-ljudje.js: a mesh for each cell, all of one material), a stand's cells seen together: joined with a draw worth SK_ST
    // vertices; in their place on the list of the far ones, with their own ball (the lower details hide them as before, a stand at a time)
    const stop = root.children.filter(m => m.name === 'standSteps' && m.isMesh && !m.matrixAutoUpdate && m.visible && m.matrix.equals(enota) && cull.filter(c => c.m === m).length === 1);
    for (const k of pari(stop.map(m => ({ L: [m], n: m.geometry.attributes.position.count, s: m.geometry.boundingSphere.clone() })), SK_BOX, 0, SK_ST)) if (k.L.length > 1) {
      const st0 = new Set(k.L), n = skupaj(k.L), b = n.geometry.boundingSphere; for (let j = cull.length - 1; j >= 0; j--) if (st0.has(cull[j].m)) cull.splice(j, 1);
      cull.push({ m: n, x: b.center.x, z: b.center.z, r: b.radius });
    }
    // the single plants and stones of a few shapes (a draw each for one to fifty of them): those of one material and shadow within SK_BOX m written out
    // into one plain mesh, their colours in its vertices
    const M1 = new Map(), v3 = new THREE.Vector3(), n3 = new THREE.Matrix3();
    for (const m of root.children) {
      const g = m.geometry, A = g && g.attributes; if (!m.isInstancedMesh || m.name || !m.userData.vb || m.userData.tb || m.userData.th || dvoj.has(m) || m.customDepthMaterial || m.children.length || m.matrixAutoUpdate || !m.visible || m.layers.mask !== 1 || m.material.transparent || !m.instanceColor || m.instanceColor.noSeason || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || Object.keys(A).sort().join() !== 'color,normal,position' || A.color.itemSize !== 3 || A.color.normalized || cull.filter(c => c.m === m).length !== 1) continue;
      const nv = m.count * (g.index || A.position).count; if (nv > SK_RA) continue;
      const k = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder].join(); let L = M1.get(k); if (!L) M1.set(k, L = []); L.push({ L: [m], n: nv, s: g.boundingSphere.clone().applyMatrix4(m.matrix) });
    }
    for (const K of M1.values()) for (const e of pari(K, SK_BOX, 0, SK_RK)) {
      if (e.L.length < 2) continue;
      const a = e.L[0], F = [0, 1, 2].map(() => new Float32Array(e.n * 3)), vb = []; let q = 0;
      for (const m of e.L) {
        const A = m.geometry.attributes, I = m.geometry.index && m.geometry.index.array, n = I ? I.length : A.position.count, C = m.instanceColor.array;
        for (let j = 0; j < m.count; j++) { m4.fromArray(m.instanceMatrix.array, j * 16).premultiply(m.matrix); n3.getNormalMatrix(m4);
          for (let i = 0; i < n; i++, q += 3) { const u = I ? I[i] : i; v3.fromBufferAttribute(A.position, u).applyMatrix4(m4).toArray(F[0], q); v3.fromBufferAttribute(A.normal, u).applyMatrix3(n3).normalize().toArray(F[1], q); for (let c = 0; c < 3; c++) F[2][q + c] = A.color.array[u * 3 + c] * C[j * 3 + c]; } }
        vb.push(...m.userData.vb.map(b => b.clone().applyMatrix4(m.matrix)));
      }
      const g = new THREE.BufferGeometry(); ['position', 'normal', 'color'].forEach((k, i) => g.setAttribute(k, new THREE.BufferAttribute(F[i], 3))); g.boundingSphere = e.s.clone();
      const n = new THREE.Mesh(g, a.material); n.castShadow = a.castShadow; n.receiveShadow = a.receiveShadow; n.renderOrder = a.renderOrder; n.matrixAutoUpdate = false; Object.assign(n.userData, a.userData, { vb }); delete n.userData.vbw; delete n.userData.ov; root.add(n);
      const st0 = new Set(e.L); for (let j = cull.length - 1; j >= 0; j--) if (st0.has(cull[j].m)) cull.splice(j, 1);
      cull.push({ m: n, x: e.s.center.x, z: e.s.center.z, r: e.s.radius }); for (const m of e.L) { root.remove(m); m.dispose(); } st.zapisanih = (st.zapisanih || 0) + e.L.length;
    }
    // the still meshes that lie in a few places all round the circuit (the marks, the names, the fences, the walls, the stands' steps: a ball of
    // half the circuit round each, so drawn from anywhere): a box round their triangles in each cell of SK_VC m (userData.vb), on the list of
    // those that Render draws only where one of their boxes is in the view (world.cull, as the plants' chunks); r: never for their distance.
    // Not those moved by their shader (the flags) or built anew in the race. SK_VP: spare metres
    const vCull = new Set(cull.map(c => c.m)), senceV = new Set([].concat(...lo)), okolje = [];
    root.updateMatrixWorld(true);
    root.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || senceV.has(m) || m.userData.vb || !m.visible || !m.frustumCulled || m.children.length || m.layers.mask !== 1 || m.matrixAutoUpdate || m.name === 'flags' || m.material.isShaderMaterial || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || !m.matrixWorld.equals(enota)) return;
      const A = m.geometry.attributes.position; if (!A || !A.isBufferAttribute || A.usage !== THREE.StaticDrawUsage) return; okolje.push(m);
    });
    for (const m of okolje) {
      const vb = celice(m); if (!vb.length) continue;
      m.userData.vb = m.userData.vbw = vb; st.skatel = (st.skatel || 0) + vb.length;
      if (!vCull.has(m)) cull.push({ m, x: 0, z: 0, r: Infinity });
    }
    if (!o.cull) o.cull = cull;
    // the fly-past's smoke (js/world-rbring.js: three ribbons built anew every frame, no ball of their own): no draw while none of it is in the view
    const kF = new THREE.Frustum(), kM = new THREE.Matrix4(), kB = new THREE.Box3(), kV = new THREE.Vector3();
    root.traverse(m => {
      if (m.name !== 'jet smoke' || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return; const g = m.geometry; let n0 = -1;
      m.onBeforeRender = (rr, sc, cam) => {
        const n = g.drawRange.count, P = g.attributes.position.array; if (!(n > 0 && n < Infinity)) return;
        kB.makeEmpty(); for (let k = 0, e = (n / 6 + 1) * 6; k < e; k += 3) kB.expandByPoint(kV.fromArray(P, k));
        kF.setFromProjectionMatrix(kM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if (!kF.intersectsBox(kB)) { n0 = n; g.setDrawRange(0, 0); }
      };
      m.onAfterRender = () => { if (n0 >= 0) { g.setDrawRange(0, n0); n0 = -1; } };
    });
    // the people farther than SK_LJ m throw no shadow: the sun's disc (half a degree) blurs a person's on the seats, and it cost a draw a stand
    const lj = []; root.traverse(m => { if (m.name === 'people' && m.isMesh && m.castShadow && m.geometry.boundingSphere) lj.push(m); });
    if (lj.length && o.dyn) { const e0 = o.dyn.ext; o.dyn.ext = (t, car, cam, race) => { if (e0) e0(t, car, cam, race); const K = cam && cam.position ? cam : Render.camera; if (K && K.position) for (const m of lj) { const b = m.geometry.boundingSphere; m.castShadow = K.position.distanceTo(b.center) < b.radius + SK_LJ; } }; }
    if (o.st) o.st.manjKlicev = st;
    return st;
  }
  // the pit crews (js/render.js, setupCrew: 76 men, a mesh for each part of the body, never culled): within ~270 m of the pit lane all of them were drawn
  // whole, also those behind the camera, and again into the shadow map. For the time of each picture a mesh gets lists of its own with only the parts
  // that the camera sees and that are at least SK_EPX px across there, and those near enough to throw a shadow into the view; after it the crew's own
  // lists are back, untouched (as js/world-aguascalientes.js, agEkipe; hung on the scene once, let go when the track's world is taken off it)
  const SK_EPX = 1.5, SK_ESE = 45, skEF = new THREE.Frustum(), skEM = new THREE.Matrix4(), skEV = new THREE.Vector2(), skEob = new WeakSet(); let skEsvet = null;
  const skEvidi = (F, x, y, z, r) => { for (const p of F.planes) { const n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < -r) return false; } return true; };
  // the still meshes of one material drawn as one (VISOKA only): the pieces of the stands' steps, the road's wear, the lamps' pools of light ... lie all round
  // the circuit and several of each are in view: a draw each. Their vertices are kept once, in one set of buffers for all the pieces of a kind; before
  // each picture of the race's camera the triangles of the pieces in view are listed in the kind's one index (written anew only when other pieces
  // come into view) and drawn with one draw: the same triangles, none for nothing. Any other camera (the big screen's) draws the pieces themselves.
  // L: the pieces; oce: what the kind's mesh hangs on
  // Each piece's list is kept in cells of SK_KOS m (a piece laid over others, see-through, whole: its order counts), each with its box: only the cells in view are listed
  const SK_KOS = 90, skKosi = (I, P, celo) => {
    const M = new Map(), O = []; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, k = celo ? 0 : Math.floor(P[a] / SK_KOS) + '/' + Math.floor(P[a + 2] / SK_KOS); let q = M.get(k); if (!q) M.set(k, q = []); q.push(I[t], I[t + 1], I[t + 2]); }
    for (const q of M.values()) { const b = new THREE.Box3(), v = new THREE.Vector3(); for (const i of q) b.expandByPoint(v.fromArray(P, i * 3)); O.push({ I: new I.constructor(q), b: b.expandByScalar(2), v: false, je: false }); }   // (2 m: the wind's cloth, as in js/render.js, stillList)
    return O;
  };
  function skSkupina(L, oce) {
    const a = L[0].geometry.attributes, A = {}, nv = L.reduce((n, m) => n + m.geometry.attributes.position.count, 0), K = [], big = nv > 65535 ? Uint32Array : Uint16Array; let v0 = 0, ni = 0;
    for (const k in a) { const F = new a[k].array.constructor(nv * a[k].itemSize); let q = 0; for (const m of L) { const B = m.geometry.attributes[k].array; F.set(B, q); q += B.length; } A[k] = new THREE.BufferAttribute(F, a[k].itemSize, a[k].normalized); if (a[k].noSeason) A[k].noSeason = true; }
    for (const m of L) {
      const g0 = m.geometry, n = g0.attributes.position.count, J = g0.index && g0.index.array, I = new big(J ? J.length : n); for (let i = 0; i < I.length; i++) I[i] = (J ? J[i] : i) + v0;
      const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(new THREE.BufferAttribute(I, 1));
      if (!g0.boundingSphere) g0.computeBoundingSphere(); g.boundingSphere = g0.boundingSphere.clone(); if (g0.boundingBox) g.boundingBox = g0.boundingBox.clone(); Object.assign(g.userData, g0.userData);
      m.geometry = g; g0.dispose(); K.push({ m, C: skKosi(I, A.position.array, m.material.transparent), kaze: false }); v0 += n; ni += I.length;
    }
    const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); const ix = new THREE.BufferAttribute(new big(ni), 1); ix.setUsage(THREE.DynamicDrawUsage); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const n = new THREE.Mesh(g, L[0].material); n.name = 'skupina'; n.receiveShadow = L[0].receiveShadow; n.renderOrder = L[0].renderOrder; n.frustumCulled = false; n.matrixAutoUpdate = false; n.visible = false; Object.assign(n.userData, { noAO: true }); oce.add(n);
    return { n, K, ix };
  }
  const skKaze = (p) => { for (; p; p = p.parent) if (!p.visible) return false; return true; };
  // (the kinds in a world: its still, opaque or laid meshes that throw no shadow and are not moved, coloured or cut by anything of their own)
  function skSkupine(root) {
    const by = new Map(), S = [], nic = THREE.Object3D.prototype, E = new THREE.Matrix4(); root.updateMatrixWorld(true);
    root.traverse(m => {
      const t = m.material, g = m.geometry; if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || Array.isArray(t) || t.isShaderMaterial || m.castShadow || m.children.length || m.name === 'flags' || m.name === 'people' || m.name === 'senca' || !m.frustumCulled || m.matrixAutoUpdate || m.layers.mask !== 1 || m.customDepthMaterial || m.onBeforeRender !== nic.onBeforeRender || m.onAfterRender !== nic.onAfterRender || !m.matrixWorld.equals(E)) return;
      if (g.groups.length || Object.keys(g.morphAttributes).length || g.drawRange.start || g.drawRange.count !== Infinity || Object.values(g.attributes).some(a => !a.isBufferAttribute || a.isInstancedBufferAttribute || a.usage !== THREE.StaticDrawUsage) || (g.index && g.index.usage !== THREE.StaticDrawUsage)) return;
      if (t.transparent && m.name !== 'roadwear') return;
      const k = [t.uuid, m.renderOrder, m.receiveShadow, Object.keys(g.attributes).sort().map(a => a + g.attributes[a].itemSize + g.attributes[a].normalized + g.attributes[a].array.constructor.name)].join(); let L = by.get(k); if (!L) by.set(k, L = []); L.push(m);
    });
    for (const L of by.values()) if (L.length > 1 && new Set(L.map(m => m.geometry)).size === L.length && new Set(L.map(m => m.geometry.attributes.position)).size === L.length) S.push(skSkupina(L, root));
    const w = Render.world, Z = new Set(S.flatMap(s => s.K.map(p => p.m))); if (w && w.still) w.still = w.still.filter(e => !Z.has(e.m));   // (js/render.js, stillList: its entry kept each piece's old points in memory; it passes over a mesh with other points than listed)
    return S;
  }
  function skEkipe(root) {
    const scene = root.parent; if (!scene || !scene.isScene) return false;
    skEsvet = root; if (skEob.has(scene)) return true; skEob.add(scene);
    const R = new WeakMap(), pre = scene.onBeforeRender, post = scene.onAfterRender, nazaj = []; let grp = null, luci = null;   // (luci: the lamps' pools of light, js/render.js, floodPools: a kind too, made with the evening)
    const vrni = () => { while (nazaj.length) nazaj.pop()(); };
    const seznami = (im, kam) => {   // (a part's radius round its joint; its own lists, one for the race's camera (kam 0), one for any other: the matrices, the colours, and what its geometry carries for each man, on a
      // geometry of its own: three.js sends a geometry's lists to the graphics card once in a picture, and the big screen's is drawn in the same one)
      const g0 = im.geometry, Q = R.get(im) || []; if (!Q.length) R.set(im, Q); let q = Q[kam]; if (q) return q; const g = new THREE.BufferGeometry(), G = g.attributes, p = g0.attributes.position; q = Q[kam] = { r: 0, L: [], g, g0 };
      for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere;
      for (let i = 0; i < p.count; i++) q.r = Math.max(q.r, Math.hypot(p.getX(i), p.getY(i), p.getZ(i)));
      const dodaj = (o, k) => { const a = o[k], n = new THREE.InstancedBufferAttribute(new a.array.constructor(a.array.length), a.itemSize, a.normalized, a.meshPerAttribute); n.setUsage(THREE.DynamicDrawUsage); if (a.noSeason) n.noSeason = true; q.L.push({ o, k, n }); };
      dodaj(im, 'instanceMatrix'); if (im.instanceColor) dodaj(im, 'instanceColor'); for (const k in G) if (G[k].isInstancedBufferAttribute) { dodaj(G, k); const l = q.L[q.L.length - 1]; l.src = l.o[k]; G[k] = l.n; }
      const proc = () => { g0.removeEventListener('dispose', proc); q.L.forEach((l, i) => { G['_' + i] = l.n; }); g.dispose(); R.delete(im); }; g0.addEventListener('dispose', proc);   // (the crew is let go, js/render.js: these lists with it, from the graphics card too)
      return q;
    };
    const izberi = (im, fs, c, px, kam) => {
      const q = seznami(im, kam), A = im.instanceMatrix.array, n = im.count; let k = 0;
      for (let i = 0; i < n; i++) {
        const o = i * 16, e = Math.max(Math.hypot(A[o], A[o + 1], A[o + 2]), Math.hypot(A[o + 4], A[o + 5], A[o + 6]), Math.hypot(A[o + 8], A[o + 9], A[o + 10])) * q.r; if (!e) continue;   // (none stands there)
        const x = A[o + 12], y = A[o + 13], z = A[o + 14], d = Math.hypot(x - c.x, y - c.y, z - c.z);
        if (!(e * px > d * SK_EPX && skEvidi(skEF, x, y, z, e + 0.2)) && !(fs && im.castShadow && d < SK_ESE && skEvidi(fs, x, y, z, e + 0.2))) continue;
        for (const l of q.L) { const w = l.n.itemSize, S = (l.src || l.o[l.k]).array, D = l.n.array; for (let t = 0; t < w; t++) D[k * w + t] = S[i * w + t]; } k++;
      }
      const old = q.L.map(l => l.o[l.k]), vis = im.visible;
      for (const l of q.L) { l.o[l.k] = l.n; l.n.updateRange.count = k * l.n.itemSize; if (k) l.n.needsUpdate = true; } im.count = k; im.geometry = q.g; if (!k) im.visible = false;
      nazaj.push(() => { q.L.forEach((l, i) => { l.o[l.k] = old[i]; }); im.count = n; im.geometry = q.g0; im.visible = vis; });
    };
    const skupi = (S) => {
      let nov = false, n = 0; for (const p of S.K) { const z = skKaze(p.m); if (z !== p.kaze) { p.kaze = z; nov = true; } for (const c of p.C) { c.v = z && skEF.intersectsBox(c.b); if (c.v) { n += c.I.length; if (!c.je) nov = true; } } }
      const D = S.n.geometry.drawRange; if (nov || D.count > n * 1.12) {   // (written anew when a cell comes into view, or when too many of those listed have gone out of it: not in every picture)
        let q = 0; for (const p of S.K) for (const c of p.C) { c.je = c.v; if (c.v) { S.ix.array.set(c.I, q); q += c.I.length; } } S.ix.updateRange.count = q; if (q) S.ix.needsUpdate = true; S.n.geometry.setDrawRange(0, q); }
      const H = S.K.filter(p => p.m.visible); for (const p of H) p.m.visible = false; S.n.visible = n > 0;
      nazaj.push(() => { for (const p of H) p.m.visible = true; S.n.visible = false; });
    };
    const proc = () => { if (luci) { scene.remove(luci.n); luci.n.geometry.dispose(); luci = null; } };
    scene.onBeforeRender = function (r, sc, cam) {
      vrni(); if (skEsvet && skEsvet.parent !== scene) { skEsvet = null; grp = null; proc(); }
      if (skEsvet && skEsvet.userData.skSkupine && cam === Render.camera) {
        skEF.setFromProjectionMatrix(skEM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        for (const S of skEsvet.userData.skSkupine) skupi(S);
        if (luci && luci.K[0].m.parent !== scene) proc();
        if (!luci) { const p = scene.children.find(o => o.name === 'floodPools'); if (p && p.isMesh && !p.isInstancedMesh && p.children.length && p.children.every(c => c.isMesh && c.material === p.material && !c.children.length)) luci = skSkupina([p, ...p.children], scene); }
        if (luci) skupi(luci);
      }
      if (skEsvet) {
        if (!grp || grp.parent !== scene) grp = scene.children.find(o => o.isGroup && o.children.some(c => c.isInstancedMesh && c.geometry.attributes.crewSkin)) || null;
        if (grp && grp.visible) {
          const sm = r.shadowMap, t = r.getRenderTarget(), h = t ? t.height : r.getDrawingBufferSize(skEV).y; let fs = null;
          skEF.setFromProjectionMatrix(skEM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
          if (sm.enabled && (sm.autoUpdate || sm.needsUpdate)) for (const o of scene.children) if (o.isDirectionalLight && o.castShadow && o.visible) { o.shadow.updateMatrices(o); fs = o.shadow.getFrustum(); }
          for (const im of grp.children) if (im.isInstancedMesh && im.visible && im.count) izberi(im, fs, cam.position, cam.projectionMatrix.elements[5] * h, cam === Render.camera ? 0 : 1);
        }
      }
      return pre.apply(this, arguments);
    };
    scene.onAfterRender = function () { vrni(); return post.apply(this, arguments); };
    return true;
  }
  if (World.peopleSteps) {   // (as js/world-bikernieki.js does for its stands' roofs)
    const base = World.peopleSteps;
    World.peopleSteps = function* (o) {
      const r = yield* base.call(this, o), T = World.api && World.api.T;
      if (o && o.root && T && T.def && T.def.id === 'sakhir') { const n = skSedezi(o.root); const g = skPoVetru(o.root); if (o.st) o.st.grmi = g; if (o.st) o.st.sedezi = n; World.api.ownRnd(() => skManjKlicev(o));
        if (o.dyn) { const e0 = o.dyn.ext; let ob = false; o.dyn.ext = (t, car, cam, race) => { if (e0) e0(t, car, cam, race); if (!ob && (ob = skEkipe(o.root)) && World.api.LOD.tier > 1) o.root.userData.skSkupine = skSkupine(o.root); }; } }   // (ownRnd: no seeded draws taken for the new objects' names)
      return r;
    };
  }
})();
