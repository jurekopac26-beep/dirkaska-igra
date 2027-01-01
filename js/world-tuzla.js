/* =========================================================================
   WORLD — Tuzla, Turčija (theme 'tuzla'): the circuit on the hills above Tuzla on the Asian side of Istanbul, its own parts on the shared
   builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.tuzla) goes on API.rbLook;
   World.ext.tuzla builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A12), the track: docs/proge/tuzla.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.build, LK.fl, LK.colMod): the trees of the dry hills by the Sea of Marmara
   (umbrella pines, Turkish red pines, the oaks and the bushes of the maquis: tzTreeGeo), the hills' grass burnt golden by the summer and the
   circuit's watered lawns green by the track, the roads round the circuit whole up to their ends or joins (TZ_WAYS: OpenStreetMap) as
   plain asphalt or bare earth on the ground, the big road round its north side with its lines, the short link across the infield and the drift course (TZ_LINK, TZ_DRIFT: OpenStreetMap), the buildings by the circuit
   (def.sk.bld) and 60-200 m off (TZ_BLD2: OpenStreetMap), the horizon out to 50 km (def.far: the sea, the town, the hills), the Turkish
   flag among the fans' flags (World.flagMesh's emblems, look.sym), red
   turn numbers. Only place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, NRC, NRT, RB, box, clamp, lerp, nrGH, nrGround, nrLCf, nrLump, nrNear, nrTileOn, parkedCar, rng, sstep } = API, TAU = Math.PI * 2;
  // the text boards: place names (the town, the city, the country, the villages and the district round the circuit, the region, the province
  // next door), the grandstands' names (def.stands), the start line's, the DRS boards
  const TZ_BAN = [['TUZLA', '#c8102e', '#fff', '#fff'], ['İSTANBUL', '#16213e', '#fff', '#c8102e'], ['BAŞLANGIÇ · BİTİŞ', '#16181c', '#fff', '#c8102e'], ['TÜRKİYE', '#c8102e', '#fff', '#fff'],
    ['AKFIRAT', '#16213e', '#fff', '#fff'], ['ANADOLU', '#1f5a8c', '#fff', '#fff'], ['MARMARA', '#1f5a8c', '#fff', '#c8102e'], ['KOCAELİ', '#16213e', '#fff', '#c8102e'],
    ['ORHANLI', '#2b4a2e', '#fff', '#fff'], ['DRS', '#101114', '#fff', '#39c84a']];
  const TZ_AT = { num: 0, brake: 14, ban: 17, rbr: 17, spielberg: 18 };   // atlas cells: the 14 turn numbers, the braking boards, the banners
  const TZ_SHIRTS = [[0.86, 0.1, 0.14], [0.95, 0.95, 0.93], [0.78, 0.08, 0.12], [0.14, 0.16, 0.3], [0.13, 0.13, 0.15], [0.4, 0.42, 0.46], [0.98, 0.82, 0.12], [0.2, 0.32, 0.62],
    [0.92, 0.92, 0.9], [0.55, 0.42, 0.3], [0.2, 0.46, 0.3], [0.86, 0.12, 0.16]];   // the fans' shirts at the end of the summer: lots of red and white, navy, black and grey, a few yellow, blue and green
  // the Turkish flag: red, the white crescent and star (World.flagMesh's emblems, look.sym), in the flag's height G: the crescent between the
  // circles of 0.25 G round 0.5 G from the pole and of 0.2 G round 0.5625 G, the star of 0.125 G round 0.8208 G, a point to the pole
  const TR = ((r, w) => Object.assign([r], { sym: [['moon', w, 0.5, 0.5, 0.25, 0.0625, 0.2], ['star', w, 0.8208, 0.5, 0.125, 0.0477, 5, Math.PI]] }))([0.86, 0.06, 0.1], [0.97, 0.97, 0.96]);

  // ---- the trees (unit height 1, instanced; LK.woods): 0 an umbrella pine (a bare trunk that forks high up into a few limbs, over them a wide
  //      flat dome of dense clumps, dark underneath), 1 a Turkish red pine (a long trunk, orange high up, an open uneven crown of light green
  //      clumps in storeys), 2 an oak of the maquis (a short trunk, a round dark olive crown of clumps; squat: a bush); far from the road
  //      (k >= 3) plainer; the soft crowns of Drevesa A (docs/drevesa-a.md: API.aPuff, API.aTrunk), so their faces do not show as facets ----
  function tzTreeGeo(kind, far) {
    const b = new API.AB(); if (!far) { tzOb = { fan: [], ring: [], puff: [], mid: new API.AB() }; tzOb.mid.P = b.P; }   // (mid: the plainer faces on the same vertices, for the trees far from the camera: tzSenceV)
    const R = rng(9031 + kind * 7 + (far ? 1 : 0)), { aPuff, aTrunk } = API;
    if (kind === 0) {
      const BK = [0.42, 0.32, 0.25], P = [0.23, 0.36, 0.17];
      aTrunk(b, 0, -0.02, 0, 0.028, far ? 0.78 : 0.66, far ? 3 : 4, BK, far ? 0 : 0.02);
      if (!far) for (let k = 0; k < 3; k++) {   // the limbs: from the fork out to the crown's underside
        if (!k) tzOb.mid.I.push(...b.I);
        const a = 0.5 + k * TAU / 3, c = Math.cos(a), s = Math.sin(a), r = 0.24, y0 = 0.6, y1 = 0.79, w = 0.013, inn = [c * r / 2, (y0 + y1) / 2, s * r / 2];
        const p = [b.v(-s * w, y0, c * w, -s, 0, c, BK), b.v(s * w, y0, -c * w, s, 0, -c, BK), b.v(0, y0 - 0.03, 0, -c, -0.5, -s, BK), b.v(c * r, y1, s * r, c, 0, s, BK)];
        b.t(p[0], p[1], p[3], inn); b.t(p[1], p[2], p[3], inn); b.t(p[2], p[0], p[3], inn);
      }
      const SO = [[b.I.length, [0, 0.85, 0]]], SM = far ? null : [[tzOb.mid.I.length, [0, 0.85, 0]]];   // (the crown's solids: where each one's faces begin, a point inside it)
      tzDome(b, 0.8, far ? 0.44 : 0.4, 0.17, far ? 7 : 14, P, R);
      if (!far) for (let k = 0; k < 9; k++) {   // rounded lobes: seven over the dome's rim (no straight edge of it left), two on top
        const o = k < 7, a = o ? (k + 0.3 * R()) / 7 * TAU : k * 3.3, r = o ? 0.3 + R() * 0.05 : 0.12;
        const x = Math.cos(a) * r, y = o ? 0.84 + R() * 0.02 : 0.9, z = Math.sin(a) * r; SO.push([b.I.length, [x, y, z]]); SM.push([tzOb.mid.I.length, [x, y, z]]);
        tzOb.ring.push([x, z, o ? 0.15 : 0.17]);
        tzClump(b, x, y, z, o ? 0.15 + R() * 0.03 : 0.17, 0.52, P, R, 0.62, 1.32);
      }
      if (!far) { tzSkrite(b, SO); tzSkrite(tzOb.mid, SM); }
    } else if (kind === 1) {
      const P = [0.28, 0.39, 0.18];
      aTrunk(b, 0, -0.02, 0, 0.022, 0.44, 3, [0.36, 0.3, 0.25], 0.018); aTrunk(b, 0, 0.4, 0, 0.018, 0.5, 3, [0.64, 0.42, 0.25]);
      if (far) { aPuff(b, 0.03, 0.84, 0, 0.18, 0.75, P, R, 0.3, 0.55, 1.3); aPuff(b, -0.05, 0.64, 0.02, 0.18, 0.55, P, R, 0.3, 0.5, 1.15); }
      else { tzOb.mid.I.push(...b.I);   // sixteen boughs up the trunk's top half, a golden angle apart, shorter towards the tip, a ragged tuft of needles on each, one on the tip
        for (let k = 0; k < 16; k++) {
          const t = k / 15, a = 0.6 + k * 2.4, y = 0.5 + 0.41 * t + (R() - 0.5) * 0.04, d = (0.21 - 0.16 * t * t) * (0.65 + 0.5 * R()), c = Math.cos(a), s = Math.sin(a);
          tzBough(b, y - 0.05, c * d, y, s * d, 0.009, [0.5, 0.35, 0.23]);
          tzTuft(b, c * d, y, s * d, 0.128 - 0.043 * t, 0.046, 6, P, R, 0.85 + 0.35 * t);
        }
        tzTuft(b, 0, 0.94, 0, 0.08, 0.06, 6, P, R, 1.2);
      }
    } else {
      const P = [0.25, 0.31, 0.16];
      if (!far) { aTrunk(b, 0, -0.02, 0, 0.05, 0.36, 3, [0.33, 0.28, 0.23]); tzOb.mid.I.push(...b.I); }
      if (far) aPuff(b, 0, 0.4, 0, 0.42, 1.06, P, R, 0.34, 0.5, 1.28);   // (down to the ground as the near one's low boughs: a crown on a bare stem stood on the hills like a mushroom)
      else { tzClump(b, -0.05, 0.56, 0, 0.36, 0.8, P, R, 0.5, 1.28); const i0 = b.I.length; aPuff(b, 0.22, 0.32, 0.14, 0.26, 0.85, P, R, 0.45, 0.5, 1.2, -0.4); aPuff(b, -0.14, 0.28, -0.24, 0.24, 0.85, P, R, 0.45, 0.5, 1.15, -0.4);
        tzOb.mid.I.push(...b.I.slice(i0)); tzOb.puff.push([-0.05, 0.56, 0, 0.36, 0.8], [0.22, 0.32, 0.14, 0.26, 0.85], [-0.14, 0.28, -0.24, 0.24, 0.85]); }   // (the low ones to the ground: the kermes oak's bush branches from its foot)
    }
    const g = b.geometry(); if (!far) { API.ownRnd(() => tzBliz.push([g, tzSencaGeo(kind, tzOb), tzOb.mid.I])); tzOb = null; }
    return g;
  }
  // the faces that no one can see left out (K1026): those of a crown's solids (SO: [its first index, a point it is seen whole from], to the end
  // of b) that lie wholly inside another one of them, by ten points of each face. The picture stays the same
  function tzSkrite(b, SO) {
    const P = b.P, I = b.I, W = [[0.9, 0.05, 0.05], [0.05, 0.9, 0.05], [0.05, 0.05, 0.9], [0.48, 0.48, 0.04], [0.04, 0.48, 0.48], [0.48, 0.04, 0.48], [0.34, 0.33, 0.33], [0.66, 0.17, 0.17], [0.17, 0.66, 0.17], [0.17, 0.17, 0.66]];
    const S = SO.map(([a, c], k) => ({ a, z: k + 1 < SO.length ? SO[k + 1][0] : I.length, c, r: 0 }));
    for (const s of S) for (let q = s.a; q < s.z; q++) s.r = Math.max(s.r, Math.hypot(P[I[q] * 3] - s.c[0], P[I[q] * 3 + 1] - s.c[1], P[I[q] * 3 + 2] - s.c[2]));
    const in1 = (s, p) => { const d = [p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]]; if (Math.hypot(...d) > s.r) return false;   // (from its middle through p: p is inside where the skin is further out)
      for (let q = s.a; q < s.z; q += 3) { const v = [0, 1, 2].map(k => [P[I[q + k] * 3] - s.c[0], P[I[q + k] * 3 + 1] - s.c[1], P[I[q + k] * 3 + 2] - s.c[2]]);
        const e = v[1].map((x, k) => x - v[0][k]), f = v[2].map((x, k) => x - v[0][k]), hx = d[1] * f[2] - d[2] * f[1], hy = d[2] * f[0] - d[0] * f[2], hz = d[0] * f[1] - d[1] * f[0], g = e[0] * hx + e[1] * hy + e[2] * hz; if (Math.abs(g) < 1e-12) continue;
        const u = -(v[0][0] * hx + v[0][1] * hy + v[0][2] * hz) / g; if (u < 0 || u > 1) continue;
        const kx = v[0][2] * e[1] - v[0][1] * e[2], ky = v[0][0] * e[2] - v[0][2] * e[0], kz = v[0][1] * e[0] - v[0][0] * e[1], w = (d[0] * kx + d[1] * ky + d[2] * kz) / g; if (w < 0 || u + w > 1) continue;
        const t = (f[0] * kx + f[1] * ky + f[2] * kz) / g; if (t > 0) return t > 1.001; }
      return false; };
    const out = I.slice(0, S[0].a);
    for (const s of S) for (let q = s.a; q < s.z; q += 3) {
      const skrita = W.every(w => { const p = [0, 1, 2].map(k => P[I[q] * 3 + k] * w[0] + P[I[q + 1] * 3 + k] * w[1] + P[I[q + 2] * 3 + k] * w[2]); return S.some(o => o !== s && in1(o, p)); });
      if (!skrita) out.push(I[q], I[q + 1], I[q + 2]);
    }
    b.I = out;
  }
  // a clump of leaves with a finer, ragged outline (an icosphere, 42 vertices, 80 faces; aPuff's shading, each vertex a little lighter or darker)
  let tzIco = null;
  function tzClump(b, cx, cy, cz, r, sy, col, R, lo, hi) {
    if (!tzIco) {
      const G = new THREE.IcosahedronGeometry(1, 1).attributes.position, V = [], F = [], at = new Map();
      for (let k = 0; k < G.count; k++) { const v = [G.getX(k), G.getY(k), G.getZ(k)], q = v.map(x => Math.round(x * 1e3)).join(); if (!at.has(q)) { at.set(q, V.length); V.push(v); } F.push(at.get(q)); }
      const C = [], g0 = new THREE.IcosahedronGeometry(1, 0).attributes.position; for (let k = 0; k < g0.count; k++) C.push(at.get([g0.getX(k), g0.getY(k), g0.getZ(k)].map(x => Math.round(x * 1e3)).join()));   // (C: the same clump in 20 faces, on 12 of its vertices)
      tzIco = { V, F, C };
    }
    const inn = [cx, cy, cz], id = tzIco.V.map(v => {
      const k = 0.84 + 0.32 * R(), t = v[1] * 0.5 + 0.5, m = (lo + (hi - lo) * t * t) * (0.86 + 0.28 * R()), ny = v[1] / sy + 0.25, l = Math.hypot(v[0], ny, v[2]) || 1;
      return b.v(cx + v[0] * r * k, cy + v[1] * r * sy * k, cz + v[2] * r * k, v[0] / l, ny / l, v[2] / l, [col[0] * m * (1 + 0.1 * t), col[1] * m, col[2] * m * (1 - 0.18 * t)]);
    });
    for (let k = 0; k < tzIco.F.length; k += 3) b.t(id[tzIco.F[k]], id[tzIco.F[k + 1]], id[tzIco.F[k + 2]], inn);
    if (tzOb) for (let k = 0; k < tzIco.C.length; k += 3) tzOb.mid.t(id[tzIco.C[k]], id[tzIco.C[k + 1]], id[tzIco.C[k + 2]], inn);
  }
  // a bough from the trunk (0, y0, 0) out to (x, y, z), w half its thickness at the trunk
  function tzBough(b, y0, x, y, z, w, col) {
    const l = Math.hypot(x, z) || 1, c = x / l, s = z / l, inn = [x / 2, (y0 + y) / 2, z / 2];
    const p = [b.v(-s * w, y0, c * w, -s, 0.3, c, col), b.v(s * w, y0, -c * w, s, 0.3, -c, col), b.v(0, y0 - w * 1.6, 0, 0, -1, 0, col), b.v(x, y, z, c, 0, s, col)];
    b.t(p[0], p[1], p[3], inn); b.t(p[1], p[2], p[3], inn); b.t(p[2], p[0], p[3], inn);
  }
  // a tuft of needles: a shallow cushion of radius r and height h with n uneven points round it (3n faces), lit on top, dark in the notches and underneath (the notches shallow: from the chase camera deep ones read as a big maple leaf)
  function tzTuft(b, cx, cy, cz, r, h, n, col, R, lit) {
    const sh = (k, t) => [col[0] * k * lit * (1 + 0.1 * t), col[1] * k * lit, col[2] * k * lit * (1 - 0.18 * t)], up = [], un = [], P6 = [], inn = [cx, cy + h * 0.2, cz], a0 = R() * TAU;
    for (let k = 0; k < 2 * n; k++) {
      const a = a0 + (k + (R() - 0.5) * 0.5) / (2 * n) * TAU, c = Math.cos(a), s = Math.sin(a), out = !(k & 1), q = r * (out ? 0.86 + 0.3 * R() : 0.72 + 0.16 * R()), y = cy + h * (out ? R() * 0.9 - 0.7 : 0.35);
      if (out) P6.push([cx + c * q, y + h * 0.4, cz + s * q]);
      up.push(b.v(cx + c * q, y, cz + s * q, c * 0.7, 0.71, s * 0.7, sh(out ? 0.98 : 0.8, 0.5))); if (out) un.push(b.v(cx + c * q, y, cz + s * q, c * 0.5, -0.86, s * 0.5, sh(0.5, 0)));
    }
    if (tzOb) tzOb.fan.push(P6);
    const top = b.v(cx, cy + h, cz, 0, 1, 0, sh(1.28, 1)), bot = b.v(cx, cy - h * 0.3, cz, 0, -1, 0, sh(0.4, 0));
    for (let k = 0; k < 2 * n; k++) b.t(up[k], up[(k + 1) % (2 * n)], top, inn);
    for (let k = 0; k < n; k++) b.t(un[k], un[(k + 1) % n], bot, inn);   // (the dark underside from point to point: its notches, all but the same dark, cost as much again)
    if (tzOb) { const M = tzOb.mid; for (let k = 0; k < n; k++) M.t(up[2 * k], up[(2 * k + 2) % (2 * n)], top, inn); for (let k = 1; k + 1 < n; k++) M.t(un[0], un[k], un[k + 1], [cx, cy + h, cz]); }
  }
  // the umbrella pine's crown: a flat dome of radius r and height h over its rim at y, n round, its rim wavy; the underside a shallow dark cone
  function tzDome(b, y, r, h, n, col, R) {
    const sh = (k, t) => [col[0] * k * (1 + 0.1 * t), col[1] * k, col[2] * k * (1 - 0.18 * t)], rim = [], mid = [], und = [], RIM = [], inn = [0, y + h * 0.3, 0];
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU, c = Math.cos(a), s = Math.sin(a), q = r * (0.9 + 0.2 * R()), m = r * (0.56 + 0.12 * R()), dy = h * (R() - 0.5) * 0.3;
      RIM.push([c * q, y + dy, s * q]);
      rim.push(b.v(c * q, y + dy, s * q, c * 0.86, 0.5, s * 0.86, sh(0.74, 0.3))); mid.push(b.v(c * m, y + h * 0.76 + dy, s * m, c * 0.42, 0.9, s * 0.42, sh(1.12, 0.8)));
      und.push(b.v(c * q, y + dy, s * q, c * 0.4, -0.9, s * 0.4, sh(0.46, 0)));
    }
    if (tzOb) tzOb.rim = RIM;
    const top = b.v(0, y + h, 0, 0, 1, 0, sh(1.24, 1)), bot = b.v(0, y - h * 0.25, 0, 0, -1, 0, sh(0.4, 0));
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.t(rim[k], rim[j], mid[j], inn); b.t(rim[k], mid[j], mid[k], inn); b.t(mid[k], mid[j], top, inn); b.t(und[k], und[j], bot, inn); if (tzOb) { const M = tzOb.mid; M.t(rim[k], rim[j], top, inn); M.t(und[k], und[j], bot, inn); } }
  }
  /* what the near trees cost (K1026), each up to 550 faces, drawn twice (the picture, the shadow map) and as far as the eye sees:
     - their shadows are cast by a plain shape in place of the tree itself, with the same outline from the same draws (tzOb, noted down as the
       tree is made): the umbrella pine's crown one flat lens round its dome and lobes, every tuft of needles a six-pointed leaf, the oak round
       puffs; the same trunk; one layer of faces to the sun. Drawn into the shadow map alone, beside NIZKA's (out.shadowLo, js/render.js);
     - the trees that stand over TZ_ROB m from the road (the chase camera is hardly ever nearer than ~40 m to them), and a whole tile that begins over TZ_MID m from the
       camera, draw the plainer faces (tzOb.mid) on the same vertices: the same crowns, the lobes of 20 faces in place of 80, a leaf's
       notches filled in.
     NIZKA has its own shadow copies, keeps them and the trees as they are. */
  const TZ_MID = 90, TZ_ROB = 50, _c = new THREE.Vector3();
  let tzOb = null, tzPot = null; const tzBliz = [];   // (tzPot: the track, for tzSenceV)
  function tzSencaGeo(kind, O) {
    const b = new API.AB(), K = [0, 0, 0], v = (p) => b.v(p[0], p[1], p[2], 0, 1, 0, K);
    if (kind === 0) API.aTrunk(b, 0, -0.02, 0, 0.028, 0.84, 3, K, 0.012); else if (kind === 1) API.aTrunk(b, 0, -0.02, 0, 0.022, 0.92, 3, K, 0.012); else API.aTrunk(b, 0, -0.02, 0, 0.05, 0.36, 3, K);
    for (const L of O.fan) { const id = L.map(v); for (let k = 1; k + 1 < id.length; k++) b.I.push(id[0], id[k], id[k + 1], id[0], id[k + 1], id[k]); }   // (a flat leaf: both its sides)
    if (O.rim) { const n = 28, id = [], up = v([0, 0.98, 0]), un = v([0, 0.76, 0]), c0 = [0, 0.84, 0];   // the crown from above: the furthest of the dome's rim and the lobes, n round
      for (let k = 0; k < n; k++) { const a = k / n * TAU, c = Math.cos(a), s = Math.sin(a), q = O.rim[k >> 1]; let r = Math.hypot(q[0], q[2]);
        for (const [x, z, l] of O.ring) { const d = x * c + z * s, h = l * l - x * x - z * z + d * d; if (d > 0 && h > 0) r = Math.max(r, d + Math.sqrt(h)); }
        id.push(v([c * r, 0.84, s * r])); }
      for (let k = 0; k < n; k++) { b.t(id[k], id[(k + 1) % n], up, c0); b.t(id[k], id[(k + 1) % n], un, c0); } }
    for (const q of O.puff) API.aPuff(b, ...q, K, () => 0.5, 0, 1, 1);
    const g = b.geometry(), G = new THREE.BufferGeometry(); G.setAttribute('position', g.attributes.position); G.setIndex(g.index); return G;
  }
  function tzSence(out) {   // (World hands the list of the stand-ins out only after this builder, finish() in js/world.js: ours are added the moment it does)
    Object.defineProperty(out, 'shadowLo', TZ_SENCE);
  }
  const TZ_SENCE = { configurable: true, enumerable: true, get() { return undefined; },   // (an accessor that holds nothing of the world: docs/nestabilni-testi.md, 51)
    set(L) { Object.defineProperty(this, 'shadowLo', { configurable: true, enumerable: true, writable: true, value: L }); if (L) tzSenceV(this.root, L); } };
  function tzSenceV(root, L) {
    const has = new Set(L.map(e => e[1])), at = new Map(tzBliz.map((e) => [e[0].attributes.position, e])), all = []; tzBliz.length = 0; const T = tzPot || API.T; tzPot = null;
    root.traverse(o => { if (o.isInstancedMesh && o.castShadow && !has.has(o) && at.has(o.geometry.attributes.position)) all.push(o); });
    if (all.length) API.ownRnd(() => { const mat = new THREE.MeshBasicMaterial(), IX = new Map(), P = new THREE.Vector3();
      for (const o of all) { const e = at.get(o.geometry.attributes.position), s = e[1], g = new THREE.BufferGeometry(); g.setAttribute('position', s.attributes.position); g.setIndex(s.index); g.boundingSphere = o.geometry.boundingSphere;
        const m = new THREE.InstancedMesh(g, mat, o.count); m.instanceMatrix = o.instanceMatrix; m.position.copy(o.position); m.updateMatrix(); m.matrixAutoUpdate = false; m.frustumCulled = m.castShadow = true; m.receiveShadow = m.visible = false;
        o.castShadow = false; o.parent.add(m); L.push([m, o]);
        const n = e[0].index.count, S = o.geometry.boundingSphere; let ix = IX.get(e); if (!ix) IX.set(e, ix = new THREE.BufferAttribute(Uint16Array.from([...e[0].index.array, ...e[2]]), 1));
        o.geometry.setIndex(ix); const nn = tzLoci(o, T); o.geometry.setDrawRange(nn ? 0 : n, nn ? n : e[2].length);
        if (nn && nn < o.count) { const h = new THREE.BufferGeometry(), k = o.count - nn; for (const a in o.geometry.attributes) h.setAttribute(a, o.geometry.attributes[a]); h.setIndex(ix); h.setDrawRange(n, e[2].length); h.boundingSphere = S;
          const d = new THREE.InstancedMesh(h, o.material, k); d.instanceMatrix.array.set(o.instanceMatrix.array.subarray(nn * 16)); if (o.instanceColor) d.instanceColor = new THREE.InstancedBufferAttribute(o.instanceColor.array.slice(nn * 3), 3);
          d.matrixAutoUpdate = false; d.frustumCulled = d.receiveShadow = true; d.castShadow = false; d.name = 'drevje dlje'; o.add(d); o.count = nn; }   // (the tile's child: seen when the tile is)
        if (!nn) continue;
        o.onBeforeRender = (r, sc, cam, G) => { const far = P.setFromMatrixPosition(cam.matrixWorld).distanceTo(_c.copy(S.center).add(o.position)) - S.radius > TZ_MID; G.setDrawRange(far ? n : 0, far ? e[2].length : n); }; } });
  }
  function tzLoci(o, T) {   // puts the tile's trees near the road first, returns how many they are
    const M = o.instanceMatrix.array, C = o.instanceColor && o.instanceColor.array, A = [], B = [], x0 = o.position.x, z0 = o.position.z, R2 = TZ_ROB * TZ_ROB;
    for (let k = 0; k < o.count; k++) { const x = M[k * 16 + 12] + x0, z = M[k * 16 + 14] + z0; let near = false; for (let i = 0; i < T.N && !near; i += 4) near = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2 < R2; (near ? A : B).push(k); }
    const O = A.concat(B), M0 = M.slice(), C0 = C && C.slice(); O.forEach((k, t) => { M.set(M0.subarray(k * 16, k * 16 + 16), t * 16); if (C) C.set(C0.subarray(k * 3, k * 3 + 3), t * 3); });
    return A.length;
  }
  // on the land cover (0 the dry grass, 1 the groves, 2 the maquis, 3 the car parks and the town): the groves red pines in blocks of their
  // own (the noise), umbrella pines and oaks among them; the maquis bushes, a pine here and there; lone umbrella pines, pines and oaks on the
  // open hills and by the buildings
  const TZ_WOODS = {
    n: 3, geo: (k) => tzTreeGeo(k % 3, k >= 3), cr: [0.42, 0.26, 0.4], p: [0.006, 0.8, 0.6, 0.004],
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(), r3 = R(); let sp;
      if (cl === 1) sp = r < 0.15 ? 2 : API.NR.n1(x * 0.5 + 410, z * 0.5 - 230) < 0.45 ? 1 : 0;
      else if (cl === 2) sp = r < 0.85 ? 2 : 1;
      else sp = r < 0.45 ? 0 : r < 0.65 ? 1 : 2;
      const bush = sp === 2 && (cl === 2 || r3 < 0.5);
      let h = sp === 0 ? 9 + r2 * 6 : sp === 1 ? 12 + r2 * 7 : bush ? 1.6 + r2 * 1.8 : 6 + r2 * 4; if (far) h *= 1.06;
      return [sp, h, h * (sp === 0 ? 0.85 + r3 * 0.2 : sp === 1 ? 0.55 + r3 * 0.2 : bush ? 1.25 + r3 * 0.35 : 0.85 + r3 * 0.25)];
    },
  };

  // the circuit's own asphalt off the track (OpenStreetMap's highway=raceway: only the lines, no widths): the short link across the infield
  // (described there as for the shorter races: from the left of the track at 1,715 m to its right at 3,480 m), 12 m wide (the least for a
  // circuit's road), white edge lines; the drift course (sport=drifting), a closed loop of 364 m 74-164 m right of the track at 2,300 m,
  // 10 m wide (its hairpin's legs one asphalt wedge for ~37 m from the apex); x east, z south (m), as the track's
  const TZ_LINK = [559.3, -819.4, 531.5, -829.1, 521.5, -831.6, 514.4, -831.9, 507.2, -830.5, 499.9, -828.3, 490.4, -824.2, 479.4, -820.0, 467.6, -816.1, 455.1, -812.9,
    438.9, -810.4, 424.9, -809.7, 410.3, -810.8, 396.4, -813.5, 385.1, -816.7, 376.7, -819.5, 368.4, -823.4, 359.2, -828.2, 352.6, -832.2, 346.8, -836.8, 332.8, -848.9,
    326.5, -853.7, 318.9, -858.0, 310.1, -861.0, 301.0, -862.8, 291.9, -863.6, 280.8, -863.5, 272.2, -862.0, 264.9, -859.1, 258.1, -853.9, 254.4, -849.5, 250.6, -842.3, 243.9, -828.9];
  const TZ_DRIFT = [914.6, -801.5, 902.1, -831.4, 879.0, -849.3, 871.6, -850.7, 863.9, -849.8, 858.2, -846.4, 851.3, -839.0, 849.4, -831.7, 853.2, -825.5, 920.0, -764.2,
    926.5, -762.3, 938.9, -767.5, 947.7, -778.9, 952.5, -788.9, 956.8, -797.0, 958.7, -804.1, 958.9, -811.5, 956.8, -818.6, 948.9, -826.9, 939.9, -835.7, 929.8, -839.5,
    923.4, -841.4, 916.7, -840.0, 913.1, -833.6, 911.4, -826.9];
  const TZ_LW = 6, TZ_DW = 5;   // (half-widths)
  // the smaller buildings 60-200 m from the road (OpenStreetMap's building=yes, as def.sk.bld's within 60 m: [x, z, length, width, deg, height])
  const TZ_BLD2 = [-26.5, -440.5, 19.3, 12.8, -21, 5.5, 900.8, -868.0, 18.9, 11.8, -10, 5.5, -592.7, 18.8, 18.7, 12.1, 11, 5.5, 715.9, -311.4, 19.3, 12.4, 7, 5.5,
    155.1, -1045.3, 19.3, 12.8, -18, 5.5, 945.1, -709.6, 17.5, 12.4, 42, 5.5, 814.3, -1288.6, 100.0, 18.5, 10, 7.5, 75.5, -173.2, 41.9, 16.6, -11, 7.5,
    724.1, -1299.6, 17.6, 11.4, -9, 5.5, 353.8, -64.8, 19.0, 12.1, 78, 5.5, 361.8, -110.1, 35.5, 25.7, 53, 7.5, 380.9, -115.7, 21.2, 9.0, 52, 5.5,
    560.0, -214.0, 15.5, 5.3, 52, 3.2, 572.2, -203.2, 15.0, 11.6, 52, 5.5];
  // a way's points every ~4 m (a closed one back to its first)
  function tzPts(P, closed) {
    const p = []; for (let k = 0; k < P.length; k += 2) p.push([P[k], P[k + 1]]); if (closed) p.push(p[0]);
    const pts = []; for (let q = 0; q + 1 < p.length; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
    pts.push(p[p.length - 1]); return pts;
  }

  // LK.build: before the shared builder's marshal posts, TV towers, recovery trucks, photographers and car-park lots (each kept off what is
  // already kept clear): the link and the drift course (5 m past their edges: no trees, no huts; the people off them by the track), the
  // buildings by the circuit and 60-200 m off (11 m round one by the car parks' land cover: a lot's tents and cars reach ~10 m from where it
  // stands; 2 m round the others: the trees up to their walls; the people off them)
  function tzKeep({ def, exclPush, CR }) {
    for (const [P, hw, cl] of [[TZ_LINK, TZ_LW, false], [TZ_DRIFT, TZ_DW, true]]) {
      const pts = tzPts(P, cl);
      for (let q = 0; q < pts.length; q += 2) { const [x, z] = pts[q], nn = nrNear(x, z); exclPush(x, z, hw + 5); if (nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, hw + 0.5); }
    }
    for (const B of [(def.sk || {}).bld || [], TZ_BLD2]) for (let k = 0; k < B.length; k += 6) {
      const [x, z, L, W, deg] = B.slice(k, k + 5), rot = deg * Math.PI / 180, n = Math.ceil(L / W), R = Math.hypot(L, W) / 2;   // (a long hall: a row of circles along it)
      let lot = false; for (let a = -R - 16; a <= R + 16 && !lot; a += 8) for (let b = -R - 16; b <= R + 16 && !lot; b += 8) lot = nrLCf(x + a, z + b, 3) > 0;   // (a lot stands on a car-park cell's centre: the share round it over 0 within a cell of it)
      for (let j = 0; j < n; j++) { const t = -L / 2 + L * (j + 0.5) / n; exclPush(x + Math.cos(rot) * t, z + Math.sin(rot) * t, Math.hypot(L / n, W) / 2 + (lot ? 11 : 2)); }
      CR.avoid(x, z, R + 1);
    }
    for (const P of TZ_PARK) {   // the car parks' surfaces (tzPark): no trees and none of the builder's lots on them (circles on a 10 m grid)
      const X = P.map(p => p[0]), Z = P.map(p => p[1]);
      for (let x = Math.min(...X) + 5; x < Math.max(...X); x += 10) for (let z = Math.min(...Z) + 5; z < Math.max(...Z); z += 10) if (tzIn(P, x, z)) exclPush(x, z, 7.5);
    }
  }

  // the roads round the circuit as in OpenStreetMap (2026-11-23, its main API), whole: the service roads (highway=service, the car parks'
  // aisles among them), the lanes and the residential streets they join (unclassified, residential) and the farm tracks (highway=track),
  // followed from those by the track along their joins up to 400 m from it (past that out of sight behind the hills), so that none ends
  // where OSM does not end it (the user's wish in the PR, 23. 11.); the tunnels under the track left out; [kind, x, z, ...]: 0 a service
  // road, 1 a lane or a street (asphalt), 2 a track or an unpaved way; x east, z south (m), as the track's.
  // 3 (2026-12-22): the road round the circuit's north side, 92 m from the track at its nearest (4.88 km): highway=primary, its two one-way
  // carriageways (w1547970570 with w179048510, w295742113; w410060028 with w1547970568, w1547970605), the street they are on the east end
  // (w1547970569, w179047665), the roundabout (junction=roundabout, w1289587612 to w1558581954) and its way south (w179048498, w695894071);
  // cut 400-500 m from the track (it goes on)
  const TZ_WAYS = [
    [0, 32.4, -986.3, 42, -985.3],
    [0, 23.2, -987.3, 32.4, -986.3],
    [2, 1201.8, -1370.9, 1173.9, -1343.9, 1156.3, -1297.6, 1152.5, -1275.5, 1156.9, -1149.4, 1167.8, -984, 1185.4, -770.6, 1185.9, -756.1, 1182.7, -740.9,
      1156.5, -638.2, 1110.6, -470.6, 1066.2, -315.2],
    [0, 494.8, -121.5, 490.9, -125, 373.9, -281.2],
    [0, 529.5, -272.7, 434.4, -200.4, 348.3, -132.5],
    [0, 327.2, -250.1, 391.9, -166.9, 442.1, -99.3],
    [0, 392.5, -286.7, 449.7, -212, 500.5, -143],
    [0, 358.7, -268.7, 420, -189, 469.6, -122.3],
    [0, 342, -261.2, 406.9, -178.7, 455.9, -110],
    [0, 314.3, -242, 428.1, -91.9],
    [0, 365.2, -145.8, 298.9, -233.2],
    [0, 350.9, -134.5, 285.4, -221.3],
    [0, 410.9, -290, 514.8, -151.5],
    [0, 529, -163.1, 475.9, -231.9, 427.4, -297.4],
    [0, 444.6, -300.3, 490.4, -243, 542, -174.3],
    [0, 553.6, -185.9, 503.4, -252.9, 463.7, -303.8],
    [0, 484, -308.9, 516.7, -263, 568, -193.8],
    [1, 1066.2, -315.2, 1071.3, -296.2],
    [0, -682.5, 187.7, -697.9, 174.6],
    [0, -49.5, 163.2, -41.2, 199.1, -62.8, 208.7, -88.2, 214.5],
    [0, -787.6, 312.9, -772.6, 297.1, -738.1, 264.3, -704.2, 236.6],
    [0, -749.6, 193.7, -780.1, 251.5, -802.5, 291.3],
    [2, -149.7, -911.5, -80.2, -856.7],
    [2, -22.4, -934.5, -47.7, -975.2, -55.2, -985.1, -61.7, -992],
    [2, -61.7, -992, -153.2, -1063.6],
    [0, 1030.1, -323.5, 1034.6, -336.4, 1035.7, -344.9, 1035, -361.3, 1030.9, -376, 1023.9, -393.5],
    [0, 607.9, -358.9, 597.2, -234.3, 608.3, -214.6, 612.8, -210.4, 621.6, -207.2],
    [0, 597.2, -234.3, 588.9, -199.4, 587.8, -195.7, 585.3, -191.6, 549.2, -162.8, 386, -38.8, 359.3, -19.3, 326, 1.8, 292.6, 20.7, 125.9, 109.9, 109.7, 116.6,
      69, 126.9, 1.3, 142.7, -168.6, 175.6, -200.2, 177.6, -213.7, 177.1, -276, 167.4, -379, 157.1, -450.8, 157.1, -502.3, 164.7, -563.7, 176.9, -620.7, 193.1,
      -638.9, 196.7, -657.2, 196.6, -672.9, 192.7, -682.5, 187.7],
    [0, -704.2, 236.6, -618.9, 200.4, -559.9, 185.5, -473.6, 167, -448.5, 163.5, -416.6, 161.8, -391.7, 162.6, -341.9, 166.4, -276, 174.8, -232.4, 183, -211.2,
      184.8, -193.4, 185.1, -167, 183.9, -95, 172.6, 55.4, 141.5, 107.3, 126.3, 121.2, 120.5, 197.5, 79.4, 318.6, 13.1, 351.5, -6.3, 385, -29.6, 579.1, -174.4,
      611.4, -199.1, 697.6, -267.2, 761.7, -309.4, 809.1, -324.8, 942.4, -350.8, 972.6, -358.9, 992.5, -369.2, 1006.6, -378.9, 1019.7, -389.6, 1029.6, -398.7,
      1052.1, -424.2, 1067, -447.6, 1086, -495.3, 1097.9, -566, 1113.7, -634.3, 1132.7, -778.8, 1143.1, -915.1, 1136.8, -1067.6, 1118.2, -1135.1, 1069.5,
      -1216.9, 1023.8, -1262.4, 949.8, -1307.4],
    [0, -422.9, -260.3, -430.1, -245.2, -429.6, -232.1],
    [0, -429.6, -232.1, -412.4, -201.5, -407.7, -190.2],
    [0, -284.8, -18.8, -286, -38.7, -296.8, -115.6, -290.6, -145.7, -197.9, -166.9, 21.6, -211.9, 88, -219.1, 103.2, -233.4, 109.7, -264.5, 128, -308.2, 155,
      -346.8, 174.3, -368.5, 195.3, -401.2, 209.3, -446.2, 216.3, -462.9, 235.1, -465.1, 258.7, -458.4, 288.5, -453, 334, -454.3, 430.2, -460.6, 475.1, -466.6,
      560.7, -480.3, 567.6, -480.3, 575, -479.3, 581.9, -476.8, 594.9, -469.2, 599.9, -465.2, 605.9, -458.4, 610.8, -449.7, 612.7, -441.6, 612, -433],
    [0, -767.4, 227.2, -774.7, 248.6, -775.6, 260.1, -768.8, 268.4, -760.2, 271.1, -750.9, 270.7, -738.1, 264.3],
    [0, -697.9, 174.6, -704.4, 169.3, -711.4, 168.1, -721.5, 168.8, -728.5, 172.5, -749.6, 193.7],
    [0, -704.2, 236.6, -684.8, 219.6, -677.5, 204.3, -677.9, 198.4, -682.5, 187.7],
    [0, -697.9, 174.6, -710.2, 155.6, -713.1, 147, -714.9, 135.8, -703, 53.6, -685.2, -24.7, -645.2, -92.1, -579.6, -157, -470.4, -226.2, -443.1, -236.2,
      -429.6, -232.1],
    [0, 670.5, -304, 658.5, -295.1, 654.4, -290.6, 652.9, -284.4, 655.6, -276.7, 664.2, -259.7, 663, -254.4, 658, -243.4, 642.5, -231.5, 612.8, -210.4],
    [0, -279.1, 30.9, -226.8, 24.5, 115.3, -44.1, 125.2, -49.2, 168.3, -62.4, 176.2, -67.5, 185, -78.1, 187.8, -91.1, 186.9, -108.6, 181.3, -130.9, 170.2,
      -163.2, 158.5, -188.2, 153, -205.8, 151.6, -218.7, 153.4, -236.3, 165.5, -270.1, 174.8, -290, 186.9, -309.9, 194.3, -318.7, 311.3, -387.6, 331.7, -401,
      345.7, -408.9, 404.4, -419.8, 498.2, -438.9, 581, -430.1, 661, -419.2, 670.9, -418.7, 681.3, -424.1, 689, -432.3, 692.8, -450.9, 694, -467.8, 673.1,
      -591.8, 673.7, -598.9, 693.4, -606, 756.5, -608.2, 822.3, -591.8, 828.9, -594.6, 832.2, -598.4, 834.3, -611, 831, -625.2, 825.6, -637.2, 815.7, -652.5,
      785.5, -678.7, 768.5, -687.4, 543.1, -796.7, 527.8, -798.3, 515.7, -794.5, 450.5, -787.4, 426.9, -787.4, 383.6, -791.8, 361.6, -792.3, 336.4, -796.7,
      299.1, -806, 279.9, -805.4, 273.3, -800.5, 264, -790.7, 237.7, -733.9, 100, -318.2, -350.2, -166.8, -360.6, -161.4, -372.7, -152.6, -508.7, -81.6,
      -514.7, -72.9, -510.4, -63.6, -499.4, -61.4, -421, -62.5, -413.8, -57.6, -413.8, -45.6, -425.9, 41.9, -425.3, 50.6, -417.8, 56.2, -407.8, 57.1, -279.1,
      30.9, -284.8, -18.8],
    [2, -181.7, -811.8, -91, -849.8, -80.2, -856.7],
    [2, -80.2, -856.7, -75.7, -861.1, -10, -952.1, 4.2, -971, 11.8, -978.2, 23.2, -987.3, 32.8, -998.1, 44.7, -1018.8, 59.2, -1053.2, 106.2, -1185.7, 117.9,
      -1213.1, 123.8, -1222.1, 135.5, -1236.4, 151.3, -1253.7, 187, -1288.5, 225.2, -1332.2, 253.1, -1365.3, 270.6, -1393.5, 276.9, -1406, 288.3, -1439.3,
      304.7, -1471.1],
    [2, 1142.7, -1436.2, 1141.6, -1400, 1148.4, -1382.8, 1164.5, -1355.9, 1173.9, -1343.9],
    [0, 950, -283.8, 1001.5, -302.4, 1008.9, -305.9, 1015.2, -310.4, 1026.3, -321, 1034.9, -325.7, 1039.9, -326.4, 1048.6, -325.3, 1057.3, -322.3, 1066.2,
      -315.2],
    [0, 1066.2, -315.2, 1049.6, -389.6],
    [0, 1023.9, -393.5, 1038.4, -395.4, 1044.9, -393.2, 1049.6, -389.6, 1050.3, -409.4, 1052.1, -424.2],
    [0, 42, -985.3, 91.2, -980.2],
    [2, -120.9, -888.8, -112.3, -905.6, -106.1, -915.5, -70.9, -964, -63.7, -980.6, -61.7, -992],
    [0, -250, 76.4, 150.5, -3.3, 299.2, -35.1, 312.3, -38.7, 314.1, -40.9, 315.6, -45, 315.4, -49.5, 313.1, -63.8, 310.1, -73.2, 306.4, -82.2, 298.7, -95.1,
      288.5, -109.6, 261, -145.5, 254.7, -154.3, 251.1, -160.5, 246, -171.9, 233.5, -207.9, 231.9, -216.4, 231.9, -223, 232.9, -228.9, 234.8, -234, 238.6,
      -239.1, 263.5, -265.1, 289.5, -288.2, 320, -307.2, 345.1, -319.6, 374.2, -332.3, 398.6, -340.1, 438.5, -350.1, 475.1, -358.1, 494.7, -361.1, 510.7,
      -362.1, 531.7, -360.2, 537.6, -360.8, 551, -363.5, 571.8, -364.9, 593, -365.1, 613.7, -363.3, 749.7, -346.3, 754.3, -346.7, 756.8, -348.6, 760.1, -354.1,
      768.4, -371.1, 776.7, -396.6, 780, -412.3, 782, -427.1, 782.8, -444.4, 781.4, -461.8, 781.4, -473.6, 782.4, -480.8, 785.7, -489.6, 789.8, -497.3, 794.8,
      -503.7, 802.2, -509.6, 809.5, -514.1, 815, -516.2, 822.9, -518.2, 832.9, -518.6, 846.1, -517, 858, -517, 867.9, -519, 874.2, -521.1, 882.8, -527, 892.7,
      -536.4, 902.1, -548, 910.3, -560.7, 915.3, -571.1, 919, -584, 920.6, -598.7, 920.8, -612, 919, -626.9, 915.1, -642.4, 909.4, -658.2, 899.9, -675.8,
      889.5, -690.1, 872, -708, 847.8, -729.7, 812.6, -754.8, 788.1, -770.6, 763.3, -785.3, 688.4, -813.5, 577.9, -853.1, 494.5, -880.9, 485.1, -886.3, 479.4,
      -891.6, 475.5, -898.3, 473.1, -906.9, 472.1, -916.3, 472.7, -921.2, 476.1, -928.1, 480.6, -933.2, 486.7, -936.7, 494.7, -939.8, 503.4, -942, 512.2,
      -942.9, 526.4, -941.6, 623.9, -923.4, 655.8, -916.1, 743.6, -890.3, 757.8, -886.9, 770, -885, 853.5, -878.9, 876.5, -878.1, 889.9, -878.5, 903.3, -881.6,
      917.2, -886.7, 926.5, -891.6, 935.3, -898.1, 945.1, -907.1, 953.8, -916.7, 961.5, -929.6, 969.1, -945.5, 976.8, -964.9, 980.7, -979.6, 983.1, -991.5,
      985.8, -1011.3, 986.8, -1030.3, 987, -1043.4, 986.2, -1055.7, 983.9, -1074.7, 981.6, -1086.1, 980.1, -1093.7, 975, -1109.8, 966.8, -1129.2, 956.5,
      -1149.1, 948.1, -1162.1, 940.4, -1172.1, 929, -1183.4, 902.1, -1204.7, 887.5, -1214.3, 871.8, -1222.8, 853.5, -1231.4, 834.9, -1238.6, 810.1, -1246.1,
      783.1, -1251.5, 772.7, -1251.9, 726.1, -1250.4, 711, -1249, 685.4, -1244.1, 662.6, -1238.8, 637.3, -1230, 571.6, -1200.6, 528, -1180.3, 462.3, -1151.5,
      308.6, -1087.3, 136.3, -1026.8, 132.6, -1025, 130.3, -1022.4, 129.9, -1019.5, 135.7, -987.8, 137.7, -980.9, 141.1, -974.7, 143.4, -971.7, 173.3, -959.2,
      186.5, -951.6, 191.4, -947.2, 210.5, -923.9, 215.2, -915.7, 217.7, -909.5, 218.9, -902.4, 218.7, -886.9, 200.2, -815.3, 192, -755, 189.2, -742.2, 184.5,
      -726.2, 116.3, -509.8, 112.9, -501, 109.4, -494.1, 94.1, -469.4, 86.6, -459.8, 76.6, -450.1, 68.3, -443, 57.5, -435, 46.3, -427.9, -126.1, -334.7,
      -332.3, -226.2, -385.4, -196.8, -461.5, -156.7, -545.3, -110.5, -645.5, -56.2, -648.9, -53.7, -650.6, -51.1, -649.8, -44.7, -644.5, -31.6, -638.2, -20.6,
      -634.1, -15.9, -629.4, -12.5, -617.2, -7.9, -581.8, 1.2, -547, 6.5, -530.9, 7.2, -522.8, 9, -516.9, 11.7, -511.1, 15.7, -505.9, 20.9, -503.6, 25.8,
      -502.4, 30.9, -502.8, 37, -506.8, 54.9, -507.2, 64.5, -506, 75.4, -503.8, 86.7, -500.9, 95.8, -496.9, 104.4, -491.8, 112.2, -486.6, 118.3, -478.3, 125.9,
      -469.6, 131.5, -462, 135.4, -453.5, 138.4, -443.1, 140.4, -431.6, 140.9, -420.8, 139.3, -411.1, 136.9, -401.7, 133.5, -327.9, 101, -306.5, 93.5, -250,
      76.4],
    [0, 949.8, -1307.4, 877.1, -1321.3, 817, -1325.8, 774.5, -1322.7, 677.4, -1307.8, 550.5, -1266, 452.9, -1222.8, 326.3, -1171, 208.6, -1123.8, 159.8,
      -1101.8, 125.5, -1070.7, 102.9, -1037.9, 94.7, -1007, 91.2, -980.2, 88.5, -946.1, 78.1, -886.3, 66.3, -832.3, 22.5, -716.7, -14.5, -645.6, -50.2, -584.9,
      -115.2, -491.7, -201.1, -407.6, -287.8, -339.7, -402.5, -271.3, -516.8, -209.6, -558.8, -182.2, -595.8, -152.5, -642.8, -104.8, -678.9, -57.1, -699.7,
      -15.7, -704.7, 18.5, -721.8, 118.4, -737.6, 169.7, -749.6, 193.7],
    [0, -378.6, -139, -356.9, -97.2, -342.9, -52.2, -337.9, -28.3, -327.5, -19.3, -312.2, -17.1, -292.7, -17.1, -284.8, -18.8],
    [0, 542.6, -361.8, 545.8, -304.7, 548.2, -293.5, 552.9, -283.7, 556.9, -278.5, 562.5, -273.7, 571.8, -268.6, 580.7, -265.8, 599.6, -262.5],
    [3, 1361, -424.5, 1118.6, -311.2, 1072.8, -290.5],
    [3, 1118.6, -311.2, 1104.2, -306.2, 1071.2, -296.2, 1058.8, -292.4, 924.9, -248.8, 754.2, -186.8, 665.2, -154.4, 564, -108.9, 496.7, -76.5,
      446.9, -53.5, 392.7, -12.6, 353.5, 15.7, -3.7, 210.1, -12.5, 214.5, -57.6, 239.2, -79, 248.4, -100.2, 252.9, -120.6, 254.5, -140.6, 252.1,
      -170.4, 243.2, -227.6, 215.1, -266.5, 197.1, -283.2, 191, -309.1, 186.6],
    [3, -317.7, 185.4, -385.5, 180, -414, 179.6, -443, 182.3, -567.2, 209.8, -626.2, 229, -705.7, 275.8, -758.7, 321.4, -835.9, 395.1],
    [3, -816.1, 387.5, -758.3, 333, -653, 255.7, -608.3, 234.1, -546.3, 216, -439.6, 192.8, -423.4, 191.8, -405.5, 193.9, -390.4, 197.1, -377.9, 201.8,
      -363.8, 209.4, -352.3, 216.9, -335.3, 228.5],
    [3, -292.6, 221.6, -271.3, 215.2, -262.8, 214.6, -254.4, 215.8, -203.4, 240.2, -167.7, 255.1, -141.5, 263.6, -113.6, 266.6, -83, 261.8,
      -47.6, 248.1, 38, 199.4, 160.2, 133.6, 298.9, 56.2, 354, 27.4, 393, 0.6, 403.7, -6.8, 455.6, -46.4, 517.9, -76.5, 601.9, -117.5, 683.2, -153,
      897.3, -224.9, 1022.8, -269.9, 1048.5, -279.5, 1072.8, -290.5],
    [3, -317.7, 185.4, -326.2, 187.3, -333.6, 191.9, -338.7, 198.2, -341.6, 205.8, -342, 213.9, -339.7, 221.8, -335.2, 228.5, -328.7, 233.4,
      -321, 236.1, -312.8, 236.2, -306.2, 234.6, -295.6, 228.6, -292.4, 221.6, -291, 213.5, -291.7, 204.8, -295.2, 196.8, -301.2, 190.5, -309, 186.6,
      -317.7, 185.4],
    [3, -328.7, 233.4, -317, 264, -310.8, 283.2, -307.6, 301.5, -292.7, 385.6, -285.3, 452],
    [3, -271.5, 457.2, -278.2, 398.7, -284.6, 359.1, -294.8, 299.2, -296.1, 291.1, -299.1, 269.2, -299.2, 245.6, -297.5, 234.5, -295.6, 228.6]
  ];

  // the roads round the circuit (TZ_WAYS: OSM): the service roads plain asphalt 5 m wide, the lanes and the streets 6 m, the big road's
  // carriageways 7.5 m (OSM has no width: two lanes; white edge lines and a broken line between the lanes, in the link's lines' mesh, not
  // where another of its ways joins it), on the ground, three
  // points across every 4 m (the terrain under it), 8 cm over it and drawn over it; the tracks 3.5 m of bare earth, paler between the ruts
  // (their own mesh, no picture); not inside the barriers nor within 4 m past them (the run-offs are the
  // builder's), the trees and the people off them. In the same mesh the link and the drift course (TZ_LINK, TZ_DRIFT: five points across,
  // 10 cm over the ground, the circuit's darker asphalt; the link not within 1.5 m past the barriers: behind the track's, as its gates),
  // the drift course rising 4 cm along its loop (its hairpin's legs, one over the other near the apex, never in the same place); the
  // link's white edge lines in their own mesh (3 cm over its asphalt and drawn over it)
  // (tzGroundY: the ground as drawn: nrGround's 8 m cells on the full tiles, 32 m cells on the coarse outer ring's, nrTileOn; there the two
  // differ by up to 25 cm and the big road would go under)
  function tzGroundY(x, z) {
    const G = API.NR.G, gx = (x - G.x0) / NRC, gz = (z - G.z0) / NRC, ti = Math.floor(gx / NRT), tj = Math.floor(gz / NRT);
    if (nrTileOn(ti, tj) !== 2) return nrGround(x, z);
    const i = Math.floor(gx / 4) * 4, j = Math.floor(gz / 4) * 4, u = gx / 4 - i / 4, v = gz / 4 - j / 4, b = nrGH(i + 4, j), c = nrGH(i, j + 4);   // (nrTileGeo's two triangles, st = 4)
    if (u + v <= 1) { const a = nrGH(i, j); return a + u * (b - a) + v * (c - a); }
    const d = nrGH(i + 4, j + 4); return d + (1 - u) * (c - d) + (1 - v) * (b - d);
  }
  // the height of the shared builder's verge just past the barrier (rbVerge in js/world-rbring.js, to 3.2 m from it), -1e9 elsewhere
  function tzVergeY(x, z) {
    const T = API.T, nn = nrNear(x, z), i = nn.i, lat = nn.lat; if (i < 0) return -1e9;
    const sd = lat > 0 ? 1 : -1, bar = sd > 0 ? T.br[i] : T.bl[i], e = Math.abs(lat) - bar; if (e < 0 || e > 3.2) return -1e9;
    const h = (o, low) => Math.max(low, nrGround(T.px[i] + T.nx[i] * sd * (bar + o), T.pz[i] + T.nz[i] * sd * (bar + o)) + 0.06 - T.hy[i]), a = h(0.8, -0.16);
    return T.hy[i] + (e < 0.8 ? Math.max(a, h(-0.4, -0.1)) : lerp(a, h(3.2, -99), (e - 0.8) / 2.4));
  }
  // the widest part [from, to] (m across, -hw..hw) of a road's row at (x, z), its right (nx, nz), that lies 0.3 m or more past the barrier
  function tzPast(x, z, nx, nz, hw) {
    let a0 = 0, a1 = 0, b0 = 0, on = false;
    for (let k = 0; k <= hw * 8; k++) { const o = -hw + k / 4, nn = nrNear(x + nx * o, z + nz * o), ok = nn.i < 0 || nn.dd >= 0.3; if (ok && !on) b0 = o; if (ok && o - b0 > a1 - a0) { a0 = b0; a1 = o; } on = ok; }
    return [a0, a1];
  }
  /* The service roads' surface (OSM: highway=service, surface=asphalt where it is given; no source for its state): narrow old asphalt on the dry
     hills, not the circuit's own. A plain grey ribbon before. Paler and warmer than the track, patched and worn: two wheel paths swept
     clean, the dust and the dry grit between them and toward the edges, cracks across every 9 m or so and one along, a mended piece here
     and there; the edge crumbled by up to 0.3 m (never wider than the way was). Generic wear, none of it surveyed. The big road, the link and the
     drift pad (tzRd.w = 1) keep their straight edges (their painted lines lie by them) and take the wear at a third. In the road's own
     frame (tzRd: metres from the left edge, the width, metres along): no extra draw, no extra vertices. */
  // (tzRd.w = 1.5: no wear at all: where a way crosses the asphalt before the garages, one surface with it (tzApron), no dusty strip over the boxes)
  const tzApron = (nn) => { const T = API.T, s = (nn.i * T.ds - T.startS + T.len) % T.len; return nn.i >= 0 && nn.lat < 0 && nn.dd < 45 && (s > T.len - 275 || s < 105); };
  function tzRoadLook(mat) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      prev.call(mat, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tzRd; varying vec4 vTzRd; varying vec2 vTzRw;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvTzRd = tzRd; vTzRw = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vTzRd; varying vec2 vTzRw;\n' + TZ_FN + '\n' + TZ_LINE).replace('#include <color_fragment>', `#include <color_fragment>
        {
          float dE = min(vTzRd.x, vTzRd.y - vTzRd.x), dX = abs(vTzRd.x - 0.5 * vTzRd.y), dS = vTzRd.z, dW = max(0.0, 1.0 - 0.67 * vTzRd.w);   // (to the nearer edge, from the middle, along, how worn)
          float dAx = fwidth(vTzRd.x), dAs = fwidth(vTzRd.z), dNr = 1.0 - smoothstep(0.1, 0.35, max(dAx, dAs));
          if (dW > 0.0) {   // (a road not worn at all is left as it is)
          float n1 = tzNoise(vTzRw * 0.09 + 41.0), n2 = tzNoise(vTzRw * 0.6 + 7.0), n3 = tzNoise(vTzRw * 2.7);
          float crumb = (0.05 + 0.25 * n2 * n3 * 1.6) * dNr;
          if (vTzRd.w < 0.5 && dE < crumb) discard;
          vec3 rC = mix(vec3(1.12, 1.09, 1.03), vec3(1.34, 1.29, 1.19), n1);   // (aged: paler, warmer, in patches of ~10 m)
          rC *= 0.95 + 0.1 * n2;
          float cell = floor(dS / 23.0), ch = tzHash(vec2(cell * 1.7, vTzRd.y * 3.1)), cu = dS - cell * 23.0, cw = 1.6 + 5.0 * tzHash(vec2(cell, 5.0)), c0 = 4.0 + 10.0 * tzHash(vec2(cell, 9.0));
          float half_ = step(0.5, tzHash(vec2(cell, 3.0))) > 0.5 ? 1.0 : -1.0, wob = (n3 - 0.5) * 0.24, pe = max(0.09, dAs), inP = step(ch, 0.2) * smoothstep(c0 - pe, c0 + pe, cu + wob) * (1.0 - smoothstep(c0 + cw - pe, c0 + cw + pe, cu - wob)) * smoothstep(0.3, 0.48, dE + wob) * smoothstep(-0.09, 0.09, half_ * (vTzRd.x - 0.5 * vTzRd.y) + wob);
          rC = mix(rC, vec3(0.98, 0.97, 0.95) * (0.95 + 0.1 * n2), inP * (0.5 + 0.25 * tzHash(vec2(cell, 37.0))));   // (a mended piece: newer, a little darker, on one side, its edges crumbled, each of its own age)
          float ck = floor(dS / 9.0), cp = 9.0 * ck + 1.5 + 6.0 * tzHash(vec2(ck, 17.0)) + (tzNoise(vec2(vTzRd.x * 1.6, ck * 3.0)) - 0.5) * 1.4;
          float crk = tzLine(abs(dS - cp), 0.03, dAs) * step(tzHash(vec2(ck, 29.0)), 0.6), lng = tzLine(abs(vTzRd.x - 0.5 * vTzRd.y - 0.12 + (tzNoise(vec2(dS * 0.35, 3.0)) - 0.5) * 0.7), 0.025, dAx) * smoothstep(0.45, 0.6, tzNoise(vec2(dS * 0.045, 71.0)));
          rC *= 1.0 - 0.38 * max(crk, lng) * (1.0 - inP);
          float path = 1.0 - smoothstep(0.25, 0.7, abs(dX - 0.8));
          float dust = max((1.0 - smoothstep(0.05, 0.95, dE + (n2 - 0.5) * 0.9)) * (0.55 + 0.45 * n3), 0.42 * (1.0 - path) * smoothstep(0.35, 0.8, n1 * 0.55 + n2 * 0.45));
          diffuseColor.rgb *= mix(vec3(1.0), rC, dW) * (1.0 - 0.07 * path * dW);
          diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * vec3(1.62, 1.36, 0.92), clamp(dust, 0.0, 1.0) * 0.55 * dW);   // (dust the hills' own straw brown)
          }
        }`);
    };
    mat.customProgramCacheKey = () => 'tzRoad';
    mat.extensions = { derivatives: true };
    return mat;
  }
  API.tzRoadLook = tzRoadLook;   // (the pieces of these roads at the underpasses, js/world-realizem15-tuzla.js: the same surface)
  function tzRoads({ root, tex, exclPush, CR }, st) {
    const T = API.T, rb = new RB(true), rF = [], eb = new RB(true), col = [0.9, 0.9, 0.92], EA = [0.6, 0.47, 0.34], EM = [0.7, 0.57, 0.42];
    const lb = new RB(), LC = [0.94, 0.94, 0.9], BIG = TZ_WAYS.filter(W => W[0] === 3).map(W => tzPts(W.slice(1), false));
    for (const W of TZ_WAYS) {
      const kind = W[0], HW = [2.5, 3, 1.75, 3.75][kind], B = kind === 2 ? eb : rb, C = kind === 2 ? [EA, EM, EA] : [col, col, col];
      const pts = tzPts(W.slice(1), false), ring = W[1] === W[W.length - 2] && W[2] === W[W.length - 1], me = kind === 3 ? BIG.findIndex(P => P[0][0] === W[1] && P[0][1] === W[2] && P.length === pts.length) : -1;
      const rows = [];
      let along = 0, lp = -1;
      const inner = W[1] === -279.1 && W[2] === 30.9, cut = inner ? 1.5 : 4;   // (a way's edge no nearer the barrier than this; the inner road of OSM's w498098082 runs 17 m from the centre line at 4.42-4.61 km, whole: 1.5 m; only at 3.80-3.90 km on the left, where OSM's line crosses the game's wider run-off, its asphalt runs up to the barrier's foot (`foot`), the user's choice)
      const out = W[1] === -250 && W[2] === 76.4;   // (OSM's w691670621, the road round the outside: past the main grandstand, 5040 m - 148 m on the right, its centre line 4-6 m past the barrier: 1.5 m there too, the user's choice)
      for (let q = 0; q < pts.length; q++) {
        const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const nn = nrNear(x, z), sn = (nn.i * T.ds - T.startS + T.len) % T.len, lim = out && nn.lat > 0 && (sn > 5010 || sn < 150) ? 1.5 : cut, foot = inner && nn.lat < 0 && sn > 3800 && sn < 3900;
        const nx = -dz / dl, nz = dx / dl; let a0 = -HW, a1 = HW;
        if (nn.i >= 0 && nn.dd < lim + HW) { if (foot) [a0, a1] = tzPast(x, z, nx, nz, HW); if (!foot || a1 - a0 < 0.75) { rows.push(null); lp = -1; continue; } }
        const row = [a0, (a0 + a1) / 2, a1].map(o => { const px = x + nx * o, pz = z + nz * o; return [px, (foot ? Math.max(tzGroundY(px, pz), tzVergeY(px, pz)) : tzGroundY(px, pz)) + 0.08, pz]; });   // (left to right in the way's direction: (nx, nz) its right)
        rows.push({ row, along, fr: [0, (a1 - a0) / 2, a1 - a0].map(o => [o, a1 - a0, along, tzApron(nn) ? 1.5 : kind === 3 ? 1 : 0]) });
        if (kind === 3) {   // (its lines: 3 cm over the asphalt; none on another of its ways)
          if (BIG.some((P, k) => k !== me && P.some(p => Math.hypot(p[0] - x, p[1] - z) < 2 * HW))) lp = -1;
          else {
            const ln = [-3.5, -3.35, -0.08, 0.08, 3.35, 3.5].map(o => { const t = Math.abs(o) / HW; return [x + nx * o, lerp(row[1][1], row[o < 0 ? 0 : 2][1], t) + 0.03, z + nz * o]; });
            const l = lb.row(ln, [LC, LC, LC, LC, LC, LC]); if (lp >= 0) { lb.link(lp, l, 0, 1); lb.link(lp, l, 4, 5); if (!ring && q % 3 === 0) lb.link(lp, l, 2, 3); } lp = l;
          }
        }
        if (q % 2 === 0) { exclPush(x, z, HW + 1.5); if (nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, HW + 0.5); }
        st[kind === 2 ? 'track' : 'road'] += 4;
      }
      // the rows kept: from one kept row the next is the farthest (up to 24 m on) that the straight surface between them leaves within 3 cm
      // of every 4 m row between (its three points: the ground and the way's line), so a straight way over even ground takes few rows and a
      // bend or a hump all it has (the 8 cm lift never under the ground); the big road keeps every row: its lines lie 3 cm over it, a row every 4 m
      const fits = (i, j) => { for (let k = i + 1; k < j; k++) { const t = (rows[k].along - rows[i].along) / (rows[j].along - rows[i].along || 1);
        for (let c = 0; c < 3; c++) for (let d = 0; d < 3; d++) if (Math.abs(lerp(rows[i].row[c][d], rows[j].row[c][d], t) - rows[k].row[c][d]) > 0.03) return false; } return true; };
      let prev = -1;
      for (let q = 0; q < rows.length;) {
        if (!rows[q]) { prev = -1; q++; continue; }
        const R = rows[q], r = B.row(R.row, C, R.row.map((e, j) => [j * HW / 4, R.along / 4]));
        if (B === rb) for (const f of R.fr) rF.push(...f);
        if (prev >= 0) B.link(prev, r, 0, 2); prev = r;
        let j = q + 1; while (kind !== 3 && rows[j] && j + 1 < rows.length && rows[j + 1] && rows[j + 1].along - R.along <= 24 && fits(q, j + 1)) j++;   // (a row left out next to the track ends the strip: nothing is measured across it)
        q = j;
      }
    }
    if (!eb.empty) { const m = new THREE.Mesh(eb.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'tuzla tracks'; root.add(m); }
    const CE = [0.8, 0.8, 0.82], ED = [0.84, 0.84, 0.86];
    for (const [P, hw, cl] of [[TZ_LINK, TZ_LW, false], [TZ_DRIFT, TZ_DW, true]]) {
      const pts = tzPts(P, cl), n = pts.length, O = [-hw, -hw / 2, 0, hw / 2, hw], LO = [-(hw - 0.2), -(hw - 0.5), hw - 0.5, hw - 0.2];
      let prev = -1, lp = -1, along = 0, pL = false, pR = false;
      for (let q = 0; q < n; q++) {
        const [x, z] = pts[q], a = pts[q ? q - 1 : cl ? n - 2 : 0], b = pts[q < n - 1 ? q + 1 : cl ? 1 : q], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const nx = -dz / dl, nz = dx / dl, up = 0.1 + (cl ? 0.04 * q / (n - 1) : 0);
        // (the link meets the track at a slant: a row by the barrier keeps the part of its width past it, so the asphalt runs up to the barrier's foot, not cut square short of it)
        const [a0, a1] = cl ? [-hw, hw] : tzPast(x, z, nx, nz, hw);
        const wd = a1 - a0, U = O.map((o, k) => a0 + wd * k / 4);
        const row = U.map(o => { const px = x + nx * o, pz = z + nz * o; return [px, Math.max(nrGround(px, pz), tzVergeY(px, pz)) + up, pz]; });
        if (cl ? row.some(p => { const nn = nrNear(p[0], p[2]); return nn.i >= 0 && nn.dd < 1.5; }) : wd < 0.75) { prev = lp = -1; continue; }
        const r = rb.row(row, [ED, CE, CE, CE, ED], U.map(o => [(o + hw) / 8, along / 8]));
        for (const o of U) rF.push(o - a0, wd, along, 1);
        if (prev >= 0) rb.link(prev, r, 0, 4); prev = r;
        if (!cl) {   // (on the asphalt between its points across)
          const ln = LO.map(o => { const j = clamp(Math.floor((o - a0) / (wd / 4)), 0, 3), t = clamp((o - U[j]) / (wd / 4), 0, 1); return [x + nx * o, lerp(row[j][1], row[j + 1][1], t) + 0.03, z + nz * o]; });
          const l = lb.row(ln, [LC, LC, LC, LC]), eL = a0 < 0.3 - hw, eR = a1 > hw - 0.3; if (lp >= 0) { if (eL && pL) lb.link(lp, l, 0, 1); if (eR && pR) lb.link(lp, l, 2, 3); } lp = l; pL = eL; pR = eR;   // (an edge's line only where the row keeps that edge)
        }
        st[cl ? 'drift' : 'link'] += 4;
      }
    }
    if (!lb.empty) { const m = new THREE.Mesh(lb.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'tuzla link lines'; root.add(m); }
    if (rb.empty) return;
    const g = rb.geometry(); g.setAttribute('tzRd', new THREE.Float32BufferAttribute(rF, 4));
    const m = new THREE.Mesh(g, tzRoadLook(new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'tuzla service roads'; root.add(m);
  }

  // A building by the circuit. OSM holds its outline only (building=yes: no height, no roof, no use) and its height is the track data's
  // estimate by its footprint (tools/tuzla/build.py): what its walls and its roof carry is plain and generic, none of it surveyed
  // (docs/proge/tuzla.md), none of it a sign or a name. A darker plinth; windows in a row on the long walls and on the short ones, a door on
  // a long wall (panes and leaf a hand's width proud of the wall, the panes lighter toward their tops: the sky in them); then by its kind:
  //   0 a flat roof behind a parapet (its outer, top and inner faces), an air conditioner or two and a hatch on it; two rows of windows
  //     where it is tall enough for two storeys;
  //   1 a low hipped roof of tiles (18 degrees at most, the building's height its ridge's) over a 0.45 m eave with its fascia, in courses
  //     from the eave to the ridge, a shade lighter and darker in turn (seen from above: the rows), the eave's the darkest;
  //   2 a big hall: cladding, a band of glazing under the eaves of both long walls, roller doors along one, a ridged roof of metal sheets
  //     at 6 degrees (sheets 2.4 m wide, lighter and darker in turn, a rooflight in every fourth).
  // Hashed from where it stands (the world's random stream untouched); in the scenery's chunk (no draw of its own; ~300-450 vertices, the 100 m hall ~1000)
  const TZ_PANE = [[0.15, 0.19, 0.25], [0.31, 0.39, 0.49]], TZ_DOOR = [0.4, 0.36, 0.31], TZ_ROLL = [0.61, 0.65, 0.7], TZ_UNIT = [[0.76, 0.77, 0.78], [0.62, 0.64, 0.66]], TZ_LITE = [0.74, 0.79, 0.8];
  function tzBld(g, x, y, z, L, W, rot, h, wc, rc, kind) {
    if (W > L) return tzBld(g, x, y, z, W, L, rot + Math.PI / 2, h, wc, rc, kind);   // (the long side along local x)
    const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [x + lx * c - lz * s, y + ly, z + lx * s + lz * c], sc = (cl, k) => [cl[0] * k, cl[1] * k, cl[2] * k];
    const H = rng((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663) ^ 4421), a = L / 2, b = W / 2, inn = [x, y + h / 2, z], PR = 0.07;
    // a pane on a wall: sd -1 / 1 the long walls (local z), -2 / 2 the short ones (local x); u along the wall, from y0 to y1 over the ground
    const pane = (sd, u, w, y0, y1, c0, c1, pr) => { const Q = Math.abs(sd) === 1 ? (uu, yy) => P(uu, yy, sd * (b + pr)) : (uu, yy) => P(sd / 2 * (a + pr), yy, uu);
      g.quadO(Q(u - w / 2, y0), Q(u + w / 2, y0), Q(u + w / 2, y1), Q(u - w / 2, y1), c0, inn, null, [c0, c0, c1, c1]); };
    const rise = kind === 1 ? Math.min((b + 0.45) * 0.325, h * 0.4) : kind === 2 ? (b + 0.3) * 0.105 : 0.42, he = h - rise;   // (the walls' top: the eave, the flat roof's deck)
    box(g, x, y - 0.4, z, L + 0.1, 0.95, W + 0.1, rot, sc(wc, 0.7), null, true);   // the plinth
    box(g, x, y - 0.4, z, L, he + 0.4, W, rot, wc, kind ? wc : rc, true);
    if (kind === 2) {
      // the hall: bays of ~4.8 m; glazing under the eave, a roller door in every third bay of one long wall (the first by its hash)
      const nb = Math.max(2, Math.round((L - 1.2) / 4.8)), bw = (L - 1.2) / nb, d0 = Math.floor(H() * 3);
      for (let k = 0; k < nb; k++) { const u = -a + 0.6 + bw * (k + 0.5);
        for (const sd of [-1, 1]) pane(sd, u, bw - 0.7, he - 1.7, he - 0.6, TZ_PANE[0], TZ_PANE[1], PR);
        if (k % 3 === d0 && bw > 4.2) pane(1, u, 3.7, 0.1, Math.min(4.3, he - 2.1), sc(TZ_ROLL, 0.86), TZ_ROLL, PR + 0.03); }
      // its roof: the gables' triangles flush with the short walls, the sheets from the eaves to the ridge
      const ae = a + 0.3, be = b + 0.3, ns = Math.max(2, Math.round(2 * ae / 2.4)), sw = 2 * ae / ns, top = [x, y + he - 3, z];
      for (const sd of [-1, 1]) g.triO(P(sd * a, he, -b), P(sd * a, he, b), P(sd * a, h, 0), wc, inn);
      for (let k = 0; k < ns; k++) for (const sd of [-1, 1]) { const u0 = -ae + sw * k, u1 = u0 + sw, f = (k % 2 ? 0.95 : 1.04) * (0.97 + 0.06 * H());
        g.quadO(P(u0, he - 0.03, sd * be), P(u1, he - 0.03, sd * be), P(u1, h, 0), P(u0, h, 0), sc(rc, f), top);
        if (k % 4 === 1) { const e = (t) => [he - 0.03 + (h - he + 0.03) * t + 0.05, sd * be * (1 - t)], [y0, z0] = e(0.22), [y1, z1] = e(0.8);
          g.quadO(P(u0 + 0.35, y0, z0), P(u1 - 0.35, y0, z0), P(u1 - 0.35, y1, z1), P(u0 + 0.35, y1, z1), TZ_LITE, top); } }
      return;
    }
    // the windows: every ~3.1 m along the long walls, ~3.4 m along the short ones; a door in place of one on a long wall's ground floor
    const rows = kind === 0 && he > 4.6 ? 2 : 1, st = he / rows, wy = Math.min(1.25, st - 0.95 - 0.3), nl = Math.max(1, Math.floor((L - 1.6) / 3.1)), ns = Math.floor((W - 1.6) / 3.4), dk = Math.floor(H() * nl), ds = H() < 0.5 ? -1 : 1;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < nl; k++) for (const sd of [-1, 1]) { const u = -a + 0.8 + (L - 1.6) / nl * (k + 0.5);
        if (!r && k === dk && sd === ds) pane(sd, u, 1.15, 0.12, Math.min(2.2, he - 0.25), sc(TZ_DOOR, 0.85), TZ_DOOR, PR + 0.03);
        else if (wy > 0.45) pane(sd, u, 1.45, r * st + 0.95, r * st + 0.95 + wy, TZ_PANE[0], TZ_PANE[1], PR); }
      if (wy > 0.45) for (let k = 0; k < ns; k++) for (const sd of [-2, 2]) pane(sd, -b + 0.8 + (W - 1.6) / ns * (k + 0.5), 1.3, r * st + 0.95, r * st + 0.95 + wy, TZ_PANE[0], TZ_PANE[1], PR);
    }
    if (kind === 1) {
      // the hipped roof: the eave's rectangle shrinking to the ridge, a course at a time; the fascia under the eave
      const ae = a + 0.45, be = b + 0.45, n = Math.max(2, Math.min(5, Math.round(Math.hypot(be, rise) / 1.1))), low = [x, y + he - 3, z], fc = sc(wc, 0.62);
      const R4 = (t, dy) => { const u = ae - be * t, v = be * (1 - t), yy = he + rise * t + (dy || 0); return [P(-u, yy, -v), P(u, yy, -v), P(u, yy, v), P(-u, yy, v)]; };
      const F0 = R4(0, -0.18), F1 = R4(0); for (let e = 0; e < 4; e++) g.quadO(F0[e], F0[(e + 1) % 4], F1[(e + 1) % 4], F1[e], fc, inn);
      for (let k = 0; k < n; k++) { const A = R4(k / n), B = R4((k + 1) / n), f = k === 0 ? 0.84 : k === n - 1 ? 0.9 : k % 2 ? 0.94 : 1.03;
        for (let e = 0; e < 4; e++) { const cb = sc(rc, f * (e % 2 ? 0.96 : 1) * (e > 1 ? 1.03 : 1));
          if (k === n - 1 && e % 2) g.triO(A[e], A[(e + 1) % 4], B[e], cb, low);   // (a hip's last course: a triangle up to the ridge's end)
          else g.quadO(A[e], A[(e + 1) % 4], B[(e + 1) % 4], B[e], cb, low); } }
      return;
    }
    // the flat roof: the parapet round the deck (the walls carried up 0.42 m, a paler coping, the inner face in its own shade), what stands on it
    const pw = 0.26, C4 = [[-a, -b], [a, -b], [a, b], [-a, b]], I4 = C4.map(([u, v]) => [u - Math.sign(u) * pw, v - Math.sign(v) * pw]), up = [x, y + he - 3, z], mid = [x, y + h + 3, z];
    for (let e = 0; e < 4; e++) { const [u0, v0] = C4[e], [u1, v1] = C4[(e + 1) % 4], [i0, j0] = I4[e], [i1, j1] = I4[(e + 1) % 4];
      g.quadO(P(u0, he, v0), P(u1, he, v1), P(u1, h, v1), P(u0, h, v0), wc, inn);
      g.quadO(P(u0, h, v0), P(u1, h, v1), P(i1, h, j1), P(i0, h, j0), sc(wc, 1.04), up);
      g.quadO(P(i0, he, j0), P(i1, he, j1), P(i1, h, j1), P(i0, h, j0), sc(wc, 0.8), [(P(u0, h, v0)[0] + P(u1, h, v1)[0]) / 2 * 2 - mid[0], mid[1], (P(u0, h, v0)[2] + P(u1, h, v1)[2]) / 2 * 2 - mid[2]]); }
    const units = L > 8 && W > 6 ? 1 + Math.floor(H() * 2) : 0;
    for (let k = 0; k < units; k++) { const q = P((H() - 0.5) * (L - 4.5), he, (H() - 0.5) * (W - 4.5)); box(g, q[0], q[1], q[2], 0.95, 0.62, 0.72, rot + (H() < 0.5 ? 0 : Math.PI / 2), TZ_UNIT[0], TZ_UNIT[1], true); }
    if (units) { const q = P((H() < 0.5 ? -1 : 1) * (a - 1.6), he, (H() - 0.5) * (W - 3.5)); box(g, q[0], q[1], q[2], 0.95, 0.28, 0.95, rot, sc(TZ_UNIT[1], 0.92), TZ_UNIT[1], true); }
  }

  // the dry hills' own low growth past the barriers, ~8-55 m off (the land cover's dry grass and maquis, as the trees': def.lc, ESA
  // WorldCover; the lawns by the track watered and mown, the builder's tufts on them): on the dry grass straw tussocks, a tall dry stalk with
  // its spent seed head here and there, a low dark bush now and then; in the maquis mostly the bushes. Generic, none of it a surveyed plant:
  // the end of the summer's colours (the look: early September), as the ground's straw (colMod). Off the roads, the buildings, the lots and
  // every leg of the track (nrNear: beyond any barrier); in the scenery's chunks (no draw of its own), hashed (rng 9041: the world's stream
  // untouched); both faces of a blade, lit as the ground under it (its normals up)
  const TZ_UP = [0, 1, 0];
  function tzTussock(g, x, y, z, h, R) {   // 5 blades leaning out from a 0.12 m foot, darker straw at the foot, pale at the tips (30 vertices)
    const k = 0.9 + 0.2 * R(), base = [0.5 * k, 0.43 * k, 0.26 * k], tip = [0.86 * k, 0.76 * k, 0.5 * k], a0 = R() * 6.283;
    for (let b = 0; b < 5; b++) {
      const a = a0 + b * 1.2566 + (R() - 0.5) * 0.5, ca = Math.cos(a), sa = Math.sin(a), w = 0.09 * h + 0.03, lean = (0.35 + 0.3 * R()) * h, hh = h * (0.75 + 0.35 * R());
      const p = [x + ca * 0.12 - sa * w, y, z + sa * 0.12 + ca * w], q = [x + ca * 0.12 + sa * w, y, z + sa * 0.12 - ca * w], t = [x + ca * (0.12 + lean), y + hh, z + sa * (0.12 + lean)];
      g.triN(p, q, t, TZ_UP, TZ_UP, TZ_UP, base, base, tip); g.triN(q, p, t, TZ_UP, TZ_UP, TZ_UP, base, base, tip);
    }
  }
  function tzStalk(g, x, y, z, h, R) {   // a tall dry stalk, two thin crossed blades, its spent seed head a flat brown fan on top (39 vertices)
    const st = [0.62, 0.53, 0.34], hd = [0.46, 0.36, 0.22], hd2 = [0.6, 0.49, 0.31], a0 = R() * 3.14, w = 0.025, tx = (R() - 0.5) * 0.2, tz = (R() - 0.5) * 0.2, top = [x + tx, y + h, z + tz];
    for (const a of [a0, a0 + 1.571]) {
      const c = Math.cos(a) * w, s = Math.sin(a) * w, p = [x - c, y, z - s], q = [x + c, y, z + s];
      g.triN(p, q, top, TZ_UP, TZ_UP, TZ_UP, st); g.triN(q, p, top, TZ_UP, TZ_UP, TZ_UP, st);
    }
    const r = 0.14 + 0.1 * R(), c0 = [top[0], top[1] + 0.05, top[2]];
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * 6.283, b = (k + 1) / 9 * 6.283;
      g.triN(c0, [top[0] + Math.cos(b) * r, top[1], top[2] + Math.sin(b) * r], [top[0] + Math.cos(a) * r, top[1], top[2] + Math.sin(a) * r], TZ_UP, TZ_UP, TZ_UP, hd2, hd, hd);
    }
  }
  function tzVeg({ scen, excluded }, st) {
    const T = API.T, L = T.len, R = rng(9041), q = { i: -1 };
    let n = [0, 0, 0];
    for (let s = 0; s < L; s += 3.2) for (const side of [-1, 1]) for (let t = 0; t < 1; t++) {
      const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], u = R(), d = bar + 8 + 48 * Math.pow(u, 1.4);
      const x = T.px[i] + T.nx[i] * d * side + (R() - 0.5) * 2.4, z = T.pz[i] + T.nz[i] * d * side + (R() - 0.5) * 2.4, r1 = R(), r2 = R(), r3 = R();
      const dry = nrLCf(x, z, 0), mq = nrLCf(x, z, 2);
      if (r1 > (dry + mq) * (1 - 0.35 * u)) continue;
      const nn = nrNear(x, z), dd = nn.i >= 0 ? nn.dd : 99; if (r1 > (dry + mq) * sstep(6, 20, dd)) continue;   // (off the watered lawn by every leg: on the straw, as colMod's)
      if (excluded(x, z) || tzApron(nn)) continue;   // (nor on the asphalt before the garages)
      const y = nrGround(x, z) - 0.03, g = scen.get(x, z);
      if (r2 < mq / (dry + mq + 1e-6) * 0.8 || r2 < 0.2) {   // a low bush of the maquis: one or two soft lumps, dark olive
        const h = 0.7 + 0.8 * r3, v = (r3 * 7.31) % 1, c = [0.23 + 0.07 * v, 0.28 + 0.045 * v, 0.14 + 0.05 * v];   // (from dark olive to the dusty grey-green of the thyme and the burnet)
        nrLump(g, x, y + h * 0.2, z, h * 0.8, 0.8, c, R, 0.62);   // (a cushion: its widest at the ground, uneven: no smooth ball)
        if (r3 > 0.5) nrLump(g, x + 0.6 * h, y + h * 0.12, z - 0.35 * h, h * 0.55, 0.75, [c[0] * 1.12, c[1] * 1.08, c[2] * 1.04], R, 0.6);
        n[2]++;
      } else if (r2 < 0.36) { tzStalk(g, x, y, z, 1.1 + 0.8 * r3, R); n[1]++; }
      else { tzTussock(g, x, y, z, 0.85 + 0.6 * r3, R); n[0]++; }
    }
    st.tussocks = n[0]; st.stalks = n[1]; st.bushes = n[2];
  }

  // the three car parks by the circuit (OSM amenity=parking, corners [x, z]): w316361267 on the right of Turns 1-3 (47,800 m2, 50-256 m
  // off), w1118611036 behind the roofed stand (2,600 m2), w1592828639 on the left after Turn 1 (3,050 m2). What they are paved with, their
  // bays' lines and how full they are on a race day: unknown; a plain dusty grey surface laid on the ground as drawn (cut along the
  // terrain's own triangles, 5 cm over them, under the service roads), no lines, and a few cars: TZ_CARS [x, z, the car's heading in
  // degrees], by the aisles OSM draws in the big one (the service roads of TZ_WAYS; 5.6 m from an aisle's middle, nose to it) and in one
  // short row along an edge of the two small ones; plain colours, none black or very dark, no makes
  const TZ_PARK = [
    [[268.6, -230.9], [267.6, -224.2], [270.4, -216.5], [277.7, -205.5], [337.2, -120.7], [369.8, -143.1], [395.1, -109.7], [366, -85.5], [389.1, -52.9], [400.5, -58.1],
      [489.6, -125.1], [584.6, -196.6], [573.7, -212.6], [581.7, -219.2], [500.1, -324.4], [445.1, -312.9], [395.7, -301.4], [354.4, -284.8], [302.8, -255.1]],
    [[257.3, -23], [267.1, 23.8], [300.2, 6], [333.6, -11.8], [316.9, -37.7], [282.8, -28.8]],
    [[157.4, -73], [140.9, -61.2], [121.6, -56.1], [107.5, -132], [116.9, -136.6], [120.3, -136.1], [123.7, -136.6], [126.8, -138.2], [129.1, -140.5], [130.8, -143.7],
      [131.4, -147.1], [130.8, -150.6], [142, -153]]];
  const TZ_CARS = [334.6, -231.5, 142, 336.2, -229.4, 142, 339.5, -225.1, 142, 341.2, -223.0, 142, 448.8, -159.6, -37, 450.5, -157.4, -37, 452.1, -155.3, -37,
    453.7, -153.1, -37, 455.3, -150.9, -37, 344.3, -193.2, 143, 345.9, -191.0, 143, 349.2, -186.7, 143, 350.8, -184.6, 143, 330.0, -152.9, 143, 328.4, -155.1, 143,
    326.7, -157.2, 143, 325.1, -159.4, 143, 323.5, -161.5, 143, 511.8, -194.5, -38, 510.2, -196.7, -38, 506.9, -201.0, -38, 505.2, -203.1, -38, 488.8, -262.5, 142,
    487.2, -264.6, 142, 485.5, -266.7, 142, 483.9, -268.9, 142, 482.2, -271.0, 142, 280.1, 10.0, -118, 282.5, 8.7, -118, 284.9, 7.4, -118, 289.6, 4.9, -118,
    123.5, -78.8, -11, 123.0, -81.5, -11, 122.5, -84.1, -11, 122.0, -86.8, -11, 121.5, -89.4, -11];
  const tzCr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const tzIn = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function tzEar(P) {   // a simple polygon into triangles (ears cut off one by one; either winding)
    const V = P.map((_, i) => i), T = [], sg = P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0) > 0 ? 1 : -1;
    for (let guard = 0; V.length > 3 && guard < 400; guard++) {
      let cut = false;
      for (let i = 0; i < V.length && !cut; i++) {
        const a = P[V[(i + V.length - 1) % V.length]], b = P[V[i]], c = P[V[(i + 1) % V.length]];
        if (tzCr(a, b, c) * sg <= 0) continue;   // (a reflex corner: no ear)
        if (V.some(v => { const p = P[v]; return p !== a && p !== b && p !== c && tzCr(a, b, p) * sg >= 0 && tzCr(b, c, p) * sg >= 0 && tzCr(c, a, p) * sg >= 0; })) continue;
        T.push([a, b, c]); V.splice(i, 1); cut = true;
      }
      if (!cut) break;
    }
    if (V.length === 3) T.push(V.map(v => P[v]));
    return T;
  }
  function tzClip(S, C) {   // the convex polygon S inside the convex polygon C
    const o = tzCr(C[0], C[1], C[2]) > 0 ? 1 : -1;
    let out = S;
    for (let i = 0; i < C.length && out.length; i++) {
      const a = C[i], b = C[(i + 1) % C.length], inp = out; out = [];
      for (let j = 0; j < inp.length; j++) {
        const p = inp[j], q = inp[(j + 1) % inp.length], dp = tzCr(a, b, p) * o, dq = tzCr(a, b, q) * o;
        if (dp >= 0) out.push(p);
        if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
    }
    return out;
  }
  function tzPark({ root, scen, tex }, st) {
    const G = API.NR.G, gb = new GB(true), col = [1.5, 1.46, 1.4], R = rng(4471), up = 0.05;
    const CC = [[0.88, 0.88, 0.86], [0.7, 0.72, 0.74], [0.8, 0.77, 0.7], [0.72, 0.2, 0.16], [0.26, 0.42, 0.64], [0.92, 0.92, 0.9], [0.56, 0.58, 0.61], [0.78, 0.62, 0.22]];
    for (const P of TZ_PARK) for (const E of tzEar(P)) {
      const X = E.map(p => p[0]), Z = E.map(p => p[1]);
      for (let j = Math.floor((Math.min(...Z) - G.z0) / NRC); j <= Math.floor((Math.max(...Z) - G.z0) / NRC); j++) for (let i = Math.floor((Math.min(...X) - G.x0) / NRC); i <= Math.floor((Math.max(...X) - G.x0) / NRC); i++) {
        const x = G.x0 + i * NRC, z = G.z0 + j * NRC;
        for (const C of [[[x, z], [x + NRC, z], [x, z + NRC]], [[x + NRC, z + NRC], [x, z + NRC], [x + NRC, z]]]) {   // (the terrain's two triangles of the cell: tzGround)
          const Q = tzClip(E, C); if (Q.length < 3) continue;
          const m = [C[0][0] / 3 + C[1][0] / 3 + C[2][0] / 3, C[0][1] / 3 + C[1][1] / 3 + C[2][1] / 3], e = 1e-4;   // (each corner's height on this triangle's own plane: pulled a hair towards its middle)
          const V = Q.map(p => [p[0], tzGroundY(p[0] + (m[0] - p[0]) * e, p[1] + (m[1] - p[1]) * e) + up, p[1]]);
          for (let k = 1; k + 1 < V.length; k++) { if (Math.abs(tzCr(Q[0], Q[k], Q[k + 1])) < 0.02) continue;
            gb.triUp(V[0], V[k], V[k + 1], [col, col, col], [V[0], V[k], V[k + 1]].map(v => [v[0] / 4, v[2] / 4])); st.park++; }
        }
      }
    }
    if (!gb.empty) { const m = new THREE.Mesh(gb.geometry(), new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'tuzla car parks'; root.add(m); }
    for (let k = 0; k < TZ_CARS.length; k += 3) {
      const x = TZ_CARS[k], z = TZ_CARS[k + 1], rot = TZ_CARS[k + 2] * Math.PI / 180 + (R() < 0.3 ? Math.PI : 0);   // (three in ten backed in)
      parkedCar(scen.get(x, z), x, tzGroundY(x, z) + up, z, rot, CC[Math.floor(R() * CC.length)], Math.floor(R() * 4)); st.cars++;
    }
  }

  // the horizon (def.far, Riverside's rsFar; tools/tuzla/ozadje.py): what each ring's piece is (F.c: 0 the land, 1 the town, 2 the water):
  // the Sea of Marmara's and the reservoirs' grey-blue, the town's pale walls and terracotta roofs in blocks (a piece lighter or darker by its
  // direction), the dry golden hills by the coast, the wooded hills to the north and across the gulf; in the warm haze of the distance.
  // From the circuit (in the hills, ~130 m above the sea) the sea stays just under the coast's roofs (1-3 mrad); higher cameras see it
  function tzFarCol(F) {
    const cl = atob(F.c), NA = F.na, hs = (k, a) => { const v = Math.sin(k * 127.1 + a * 311.7) * 43758.5453; return v - Math.floor(v); };
    return (h, d, a) => {
      const k = Math.max(0, F.r.indexOf(d)), t = cl.charCodeAt(k * NA + (a % NA)), v = hs(k, a);
      let c = t === 2 ? [0.4, 0.52, 0.6] : t === 1 ? (v < 0.3 ? [0.7, 0.5, 0.4] : [0.86 - 0.12 * v, 0.82 - 0.12 * v, 0.76 - 0.1 * v])
        : h < 120 ? [0.56, 0.52, 0.34] : h < 300 ? [0.44, 0.44, 0.28] : [0.31, 0.36, 0.23];
      if (t === 0 && h >= 100 && h < 140) { const u = (h - 100) / 40; c = c.map((x, i) => lerp([0.56, 0.52, 0.34][i], x, u)); }
      const f = (1 - Math.exp(-d / 20000)) * 0.86;   // (the haze off the sea)
      return c.map((x, i) => lerp(x, [0.82, 0.85, 0.88][i], f));
    };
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
  // LK.extra: the service roads, the link, the drift course, the buildings by the circuit and 60-200 m off (OSM outlines: white or cream
  // render, grey cladding on the big halls; their roofs grey and flat or of terracotta tiles: tzBld), the horizon; before the crowds and the
  // trees (the buildings kept clear in tzKeep)
  function tzExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, root, out } = o, sk = API.T.def.sk || {}, R = rng(9037), st = { road: 0, track: 0, link: 0, drift: 0, buildings: 0, runoff: 0, far: 0, park: 0, cars: 0 };
    tzRunoff(o, st);   // (before the service roads: of the meshes under the root so far)
    out.paveFine = 2.5;   // (the paving in front of the stands in cells of 2.5 m on the ground: at 4,570-4,610 m and 5,035-5,055 m the lawn came through it, js/world-ljudje.js)
    tzRoads(o, st);
    tzPark(o, st);
    if (World.ext.tuzlaDan) st.dan = World.ext.tuzlaDan(o);   // the race day: js/world-tuzla-dan.js
    const b6 = sk.bld || [], WALL = [[0.93, 0.91, 0.86], [0.9, 0.85, 0.74], [0.84, 0.82, 0.78], [0.72, 0.73, 0.75]], ROOF = [[0.36, 0.37, 0.39], [0.62, 0.32, 0.22], [0.48, 0.49, 0.5]];
    for (const B of [b6, TZ_BLD2]) for (let k = 0; k < B.length; k += 6) {
      const [x, z, L, W, deg, h] = B.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const wc = h > 6 ? WALL[3] : WALL[Math.floor(R() * 3)], ri = h > 6 ? 0 : Math.floor(R() * 3);   // (the colours as they were drawn for the boxes)
      tzBld(scen.get(x, z), x, y, z, L, W, rot, h, wc, ROOF[ri], h > 6 ? 2 : ri === 1 ? 1 : 0);
      st.buildings++;
    }
    tzVeg(o, st);   // (after the buildings: they and the roads are kept clear already, tzKeep)
    const F = API.T.def.far;
    if (F && API.rsFar) { out.dyn.far = API.rsFar(root, F, 'summer', 6, tzFarCol(F)); st.far = 1; }   // (World.update: no car, back where it was built)
    tzLate = [o, st]; tzPot = o.T;
    return st;
  }
  let tzLate = null;   // (what tzSoftRob needs once every other file's `extra` has run: World.ext.tuzla, below)

  /* the worn edge along the asphalt and the uncut grass at the fence's foot (js/world-chase-bt59.js, shared with Lombok): there they are solid
     quads, and from behind the car they lay on the lawn as olive boards with sawn-off ends. Here, once every group's `extra` has run, the same
     triangles get an opacity per corner in place of the solid colour: full by the asphalt (or the fence), none on the lawn's side, thinned out
     over ~3 m at a length's ends. No triangle, no draw more. The group is known by its count: bt59 reports how many quads it laid (out.robBt59) */
  function tzSoftRob({ root, out }, st) {
    const B = out.robBt59, want = B ? (B.rob + B.ograja) * 6 : 0; if (!want) return;
    const grp = root.children.find(g => g.isGroup && g.children.length && g.children.every(m => m.name === 'rob' && m.geometry && !m.geometry.index) && g.children.reduce((n, m) => n + m.geometry.attributes.position.count, 0) === want);
    if (!grp) return;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    for (const m of grp.children) {
      const P = m.geometry.attributes.position, C = m.geometry.attributes.color, n = P.count, A = new Float32Array(n * 4), Q = [];
      const key = (k) => P.getX(k).toFixed(3) + ',' + P.getZ(k).toFixed(3);
      for (let q = 0; q < n; q += 6) {   // quadUp(before in, before out, now out, now in): (a, b, c) and (a, c, d), either one perhaps turned over
        const K = [0, 1, 2, 3, 4, 5].map(k => key(q + k)), c = K[1] === K[4] || K[1] === K[5] ? 1 : 2, c2 = K[4] === K[c] ? 4 : 5;
        Q.push({ q, role: [0, 1, 2, 3, 4, 5].map(k => k % 3 === 0 ? 0 : k < 3 ? (k === c ? 2 : 1) : k === c2 ? 2 : 3), from: K[0], to: K[9 - c2] });   // (role: 0 before in, 1 before out, 2 now out, 3 now in)
      }
      for (let a = 0; a < Q.length;) {   // a length: the quads that follow on from one another
        let b = a + 1; while (b < Q.length && Q[b].from === Q[b - 1].to) b++;
        const len = b - a, env = (k) => Math.min(1, Math.min(k, len - k) / 2);
        for (let k = a; k < b; k++) { const { q, role } = Q[k], dust = C.getZ(q) > 0.33;   // (its inner side the pale dust: the asphalt's edge; the lawn's green: the fence's foot)
          for (let v = 0; v < 6; v++) { const r = role[v], inner = r === 0 || r === 3, e = env(k - a + (r > 1 ? 1 : 0)); A.set([C.getX(q + v), C.getY(q + v), C.getZ(q + v), inner === dust ? 0.8 * e : 0], (q + v) * 4); } }
        a = b;
      }
      const I = []; for (let v = 0; v < n; v += 3) if (A[v * 4 + 3] || A[v * 4 + 7] || A[v * 4 + 11]) I.push(v, v + 1, v + 2);   // (a face clear at all three corners: not drawn)
      m.geometry.setIndex(I); m.geometry.setAttribute('color', new THREE.BufferAttribute(A, 4)); m.material = mat; m.castShadow = false;
    }
    st.softRob = want / 6;
  }

  // the shaders' hash and noise (the run-offs', the ground's)
  const TZ_FN = [
    'float tzHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }',   // (no sine: steady on phones' GPUs)
    // the same four tzHash values, mixed: what the corners share (two columns, two rows) worked out once (K1169)
    'float tzNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); vec4 q = fract(vec4(i, i + 1.0) * vec2(0.1031, 0.1030).xyxy), g = q + 33.33;',
    '  vec4 x = q.xzxz, y = q.yyww, d = x * g.yyww + y * g.xzxz, a = x + d, h = fract((a + (y + d)) * a); vec2 m = mix(h.xz, h.yw, u.x); return mix(m.x, m.y, u.y); }'].join('\n');

  /* ---- the paved run-offs: their own surface on the shared builder's one run-off material ----
     The circuit's run-offs are wide sheets of asphalt, and the chase camera fills the frame with them at every other corner. A sheet that
     size is laid by a paver in lanes along the track, each lane in a day's lengths: lanes 5.2 m wide in lengths of 58-88 m, staggered from
     lane to lane, each length its own shade (the mix, its age), a sealed joint between two of them (a thin dark line, spread over the
     pixel it falls in: no shimmer further out), the paver's faint streaks along the lane; the dust and the dry grit the wind leaves along
     the outer edge by the barrier; here and there the two dark lines of a car that ran wide and came back. All of it generic wear, none of it
     surveyed: OSM holds the run-offs' outlines at most (docs/proge/tuzla.md). No paint (the builder's green band and the words lie on top).
     The builder's quads carry the track's own frame in one more attribute (tzRo: metres across from the centreline, negative on the left;
     metres along; metres to the sheet's outer and inner edges): no extra draw, no extra vertices. The renderer's asphalt sheen and the rain
     chain on this material's shader after it (render.js, asphaltLook): only the colour changes here. */
  const TZ_LINE = 'float tzLine(float d, float hw, float aw) { aw = max(aw, 1e-4); return clamp((hw + 0.5 * aw - d) / aw, 0.0, min(1.0, 2.0 * hw / aw)); }';
  const TZ_RO_GLSL = [
    'varying vec4 vTzRo; varying vec2 vTzRw; varying float vTzRe;', TZ_FN,
    // a line's cover of the pixel: d metres from its middle, hw its half width, aw the pixel's width across it
    TZ_LINE,
    // the marks of a car that ran wide: one per 110 m and side at most, a shallow arc out from the track's edge and back (s along, sd the side, di from the inner edge, aw the pixel)
    'float tzMark(float s, float sd, float di, float aw, float fk) {',
    '  float sb = s + fk * 47.0, b = floor(sb / 110.0), u = sb - b * 110.0; vec2 hs = vec2(b * 3.17 + sd * 41.0 + fk * 7.0, b * 1.31 + 5.0 + fk * 3.0);',
    '  if (tzHash(hs) > 0.62) return 0.0;',   // (no mark on this length: the rest, four hashes and a noise twice in every pixel of the sheet, only where one lies)
    '  float len = 40.0 + 45.0 * tzHash(hs + 19.7), t = (u - (110.0 - len) * tzHash(hs + 43.1)) / len, amp = len * (0.03 + 0.05 * tzHash(hs + 71.3));',
    '  if (t <= 0.0 || t >= 1.0) return 0.0;',
    '  float dd = abs(abs(di - (amp * 4.0 * t * (1.0 - t) - 0.5)) - 0.8);   // (the two wheels 1.6 m apart)',
    '  if (dd >= 0.11 + 0.5 * max(aw, 1e-4)) return 0.0;',   // (tzLine is 0 there)
    '  return smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.7, 1.0, t)) * tzLine(dd, 0.11, aw) * (0.5 + 0.5 * tzNoise(vec2(u * 0.9, b * 13.0 + fk * 5.0)));',
    '}'].join('\n');
  /* the painted strips: Sentinel-2 L2A (5. and 13. 9. 2024, 11. and 14. 8. 2025, 6. 8. 2026; 10 m pixels) shows blue along the outside of
     these run-offs in all five pictures (blue over red 1.1-1.5, on bare asphalt 0.8) and no green on any (1.3 m of green paint would show:
     green over the mean of red and blue is 0.94-1.0). So the builder's green band goes and the blue strips come: TZ_BLUE [side, from, to]
     in m along the track (two more, left at 785-960 and 4240-4420 m, lie where the game has no run-off: left out); ~3 m wide and (0.05, 0.2, 0.26) in reflectance, from the excess over the asphalt on both sides */
  const TZ_BLUE = [[-1, 240, 340], [-1, 3850, 4100], [1, 185, 275], [1, 2480, 2900], [1, 3240, 3315]];
  function tzNoGreen(root) {   // (the band's meshes: nothing but its one colour in them)
    const g = [0.22, 0.55, 0.32]; let n = 0;
    for (const m of root.children.slice()) {
      const C = m.isMesh && m.geometry.attributes.color, U = m.geometry && m.geometry.attributes.uv; if (!C || U || !C.count) continue;
      let ok = true; for (let i = 0; ok && i < C.count; i++) ok = Math.abs(C.getX(i) - g[0]) < 0.004 && Math.abs(C.getY(i) - g[1]) < 0.004 && Math.abs(C.getZ(i) - g[2]) < 0.004;
      if (ok) { root.remove(m); m.geometry.dispose(); n++; }
    }
    return n;
  }
  function tzRunoff({ root, tex, out }, st) {
    const T = API.T, N = T.N, w = T.w, eps = 0.004;
    st.greenOff = tzNoGreen(root);
    let mat = null;   // the run-offs' material: the asphalt's picture, neither the road's own nor a layer laid over it; told by its first vertex (the builder's colour, its 8 m picture)
    for (const m of root.children) {
      const mm = m.material; if (!m.isMesh || !mm || !mm.isMeshLambertMaterial || mm.map !== tex.asphalt || mm === out.asphaltMat || mm.polygonOffset) continue;
      const { color: C, uv: U, position: P } = m.geometry.attributes; if (!C || !U || !P || !P.count || P.count % 6) continue;
      if (Math.abs(C.getX(0) - 1.02) < eps && Math.abs(C.getZ(0) - 1.04) < eps && Math.abs(U.getX(0) - P.getX(0) / 8) < 0.01 && Math.abs(U.getY(0) + P.getZ(0) / 8) < 0.01) { mat = mm; break; }
    }
    if (!mat) return;
    const lat = (p, i) => (p[0] - T.px[i]) * T.nx[i] + (p[2] - T.pz[i]) * T.nz[i], gap = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]), same = (p, q) => p[0] === q[0] && p[1] === q[1] && p[2] === q[2];
    const across = (p) => {   // the sample a point of the sheet's inner edge lies across from
      let bi = 0, bs = 1e9;
      for (let i = 0; i < N; i++) { const dx = p[0] - T.px[i], dz = p[2] - T.pz[i], al = dx * T.tx[i] + dz * T.tz[i], e = Math.max(0, Math.abs(dx * T.nx[i] + dz * T.nz[i]) - w - 4), q = al * al + e * e; if (q < bs) { bs = q; bi = i; } }
      return bi;
    };
    const paved = [new Uint8Array(N), new Uint8Array(N)], ends = [];   // (where a sheet begins and ends along the track: per side the samples with a quad on; each mesh's quads)
    for (const m of root.children) {
      if (m.material !== mat) continue;
      const P = m.geometry.attributes.position.array, n = P.length / 3, A = new Float32Array(n * 4), E = new Float32Array(n).fill(20), Q = []; ends.push([m, E, Q]);
      for (let q = 0; q < n; q += 6) {   // a quad of the builder's: (a, b, c) and (a, c, d), either one perhaps turned over: a and b across from sample i (inner, outer), c and d from i + 1 (outer, inner)
        const v = [0, 1, 2, 3, 4, 5].map(k => [P[(q + k) * 3], P[(q + k) * 3 + 1], P[(q + k) * 3 + 2]]), set = (k, x, s, o, i) => A.set([x, s, o, i], (q + k) * 4);
        const c1 = same(v[1], v[4]) || same(v[1], v[5]) ? 1 : same(v[2], v[4]) || same(v[2], v[5]) ? 2 : 0;
        if (!c1 || !same(v[0], v[3])) { for (let k = 0; k < 6; k++) set(k, 2.6, 20, 99, 99); st.runoffOdd = (st.runoffOdd || 0) + 1; continue; }   // (not the builder's quad: plain, no joints, no dust)
        const b1 = 3 - c1, c2 = same(v[4], v[c1]) ? 4 : 5, d2 = 9 - c2, i = across(v[0]), j = (i + 1) % N, sd = lat(v[0], i) < 0 ? -1 : 1, wi = gap(v[0], v[b1]), wj = gap(v[d2], v[c1]);
        const la = Math.abs(lat(v[0], i)), lb = Math.abs(lat(v[b1], i)), lc = Math.abs(lat(v[c1], j)), ld = Math.abs(lat(v[d2], j)), s0 = i * T.ds, s1 = s0 + T.ds;
        set(0, sd * la, s0, wi, 0); set(3, sd * la, s0, wi, 0); set(b1, sd * lb, s0, 0, wi); set(c1, sd * lc, s1, 0, wj); set(c2, sd * lc, s1, 0, wj); set(d2, sd * ld, s1, wj, 0);
        paved[sd < 0 ? 0 : 1][i] = 1; Q.push([q, i, sd < 0 ? 0 : 1, c1, c2, d2]);
        st.runoff++;
      }
      m.geometry.setAttribute('tzRo', new THREE.BufferAttribute(A, 4));
    }
    // metres along from a node to the sheet's nearer end (to 20 m)
    const endAt = (h, i) => { let a = 0, b = 0; while (a * T.ds < 20 && paved[h][(i - 1 - a + N * 2) % N]) a++; while (b * T.ds < 20 && paved[h][(i + b) % N]) b++; return Math.min(20, a * T.ds, b * T.ds); };
    for (const [m, E, Q] of ends) {
      for (const [q, i, h, c1, c2, d2] of Q) { const e0 = endAt(h, i), e1 = endAt(h, (i + 1) % N); for (let k = 0; k < 6; k++) E[q + k] = k === c1 || k === c2 || k === d2 ? e1 : e0; }
      m.geometry.setAttribute('tzRe', new THREE.BufferAttribute(E, 1));
    }
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      prev.call(mat, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tzRo; attribute float tzRe; varying vec4 vTzRo; varying vec2 vTzRw; varying float vTzRe;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvTzRo = tzRo; vTzRe = tzRe; vTzRw = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + TZ_RO_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          float rSd = step(0.0, vTzRo.x), rL = abs(vTzRo.x), rS = vTzRo.y, rAl = fwidth(vTzRo.x), rAs = fwidth(vTzRo.y), rAi = fwidth(vTzRo.w);
          float rLn = floor(rL / 5.2), rLf = rL - rLn * 5.2;   // the lane, the metres across it
          float rLen = 58.0 + 30.0 * tzHash(vec2(rLn * 7.13 + rSd * 31.7, 11.0)), rSo = rS + 90.0 * tzHash(vec2(rLn * 3.31 + rSd * 17.9, 23.0)), rB = floor(rSo / rLen), rBf = rSo - rB * rLen;   // the lane's lengths, staggered
          float rT1 = tzHash(vec2(rB * 1.37 + rLn * 17.0, rLn * 5.11 + rSd * 9.0 + 2.0)), rT2 = tzHash(vec2(rB * 2.11 + 5.0, rLn * 3.7 + rSd * 13.0 + 7.0));
          vec3 rC = (0.93 + 0.12 * rT1) * mix(vec3(0.98, 1.0, 1.025), vec3(1.03, 1.0, 0.965), rT2);   // a length's shade: darker and bluer the newer, paler and warmer the older
          rC *= 1.0 + (tzNoise(vec2(rL * 2.1 + rB * 7.0, rSo * 0.035 + rLn * 3.0)) - 0.5) * 0.06 * clamp(0.3 / max(rAl, 1e-4), 0.0, 1.0);   // the paver's streaks along the lane
          float rN = tzNoise(vTzRw * 0.31), rN2 = tzNoise(vTzRw * 0.071 + 13.0);
          rC *= 0.96 + 0.08 * rN2;   // (the sheet's own patches, 14 m)
          float rJ = max(tzLine(min(rLf, 5.2 - rLf), 0.035, rAl), tzLine(min(rBf, rLen - rBf), 0.035, rAs));   // the sealed joints: between two lanes, across a lane at a length's end
          rC *= 1.0 - 0.4 * rJ;
          rC *= 1.0 - 0.3 * max(tzMark(rS, rSd, vTzRo.w, rAi, 0.0), tzMark(rS, rSd, vTzRo.w, rAi, 1.0));
          float rDu = (1.0 - smoothstep(0.5, 9.0, vTzRo.z)) * (0.2 + 0.8 * rN) * (0.45 + 0.55 * rN2) + (1.0 - smoothstep(0.0, 1.4, vTzRo.z)) * 0.5;
          rDu = max(rDu, (1.0 - smoothstep(0.0, 5.5, vTzRe + (rN - 0.5) * 5.0)) * (0.45 + 0.55 * rN2));   // (and over a sheet's two ends, where nobody drives: no clean cut of new grey across the lawn)   // dust and grit toward the outer edge, a strip of it along the edge itself
          diffuseColor.rgb *= rC * vec3(1.29, 1.27, 1.2) * mix(vec3(1.0), vec3(1.18, 1.12, 1.0), clamp(rDu, 0.0, 1.0) * 0.55);   // (1.3: paler than the track, ~1.5 times its reflectance in Sentinel-2)
          float rBb = clamp((1.5 - abs(rL - ${(w + 2.8).toFixed(2)})) / max(rAl, 0.02) + 0.5, 0.0, 1.0);   // the blue strips (TZ_BLUE), by the distance from the track, not from the sheet's edge: straight past a kerb's end
          if (rBb > 0.0) {   // (their noises only where they lie)
          float rBl = 0.0, rBe = (tzNoise(vTzRw * vec2(1.3)) - 0.5) * 5.0;   // (worn away over the last metres, unevenly)
          ${TZ_BLUE.map(([sd, a, b]) => `rBl = max(rBl, ${sd > 0 ? 'rSd' : '(1.0 - rSd)'} * smoothstep(${(a - 1).toFixed(1)}, ${(a + 5).toFixed(1)}, rS + rBe) * (1.0 - smoothstep(${(b - 5).toFixed(1)}, ${(b + 1).toFixed(1)}, rS - rBe)));`).join('\n          ')}
          rBl *= rBb;
          float rWr = clamp(0.55 * smoothstep(0.45, 0.85, tzNoise(vTzRw * 0.23 + 71.0)) + 0.25 * rN + 0.3 * tzNoise(vTzRw * 1.9) + 0.25 * tzNoise(vTzRw * vec2(7.0)) * clamp(0.1 / max(rAi, 1e-4), 0.0, 1.0), 0.0, 0.9);   // (worn: the asphalt through the paint, in places of ~4 m most of it)
          float rLu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.47, 0.6) * (0.55 + 1.1 * rLu), rBl * (1.0 - 0.6 * rWr));
          }
        }`);
    };
    mat.customProgramCacheKey = () => 'tzRunoff';
    mat.extensions = { derivatives: true };   // (fwidth: WebGL 1 needs the extension)
    mat.needsUpdate = true;
  }

  /* ---- the ground (LK.ground): Tuzla's own, in place of World's grassLook (which leaves alone a material it finds marked) ----
     The chase camera looks down at the ground 5-80 m ahead: what counts there is the grain. One tileable 256 px detail picture, read in world
     space at two scales (2.3 m: the stalks and the grit under the car; 9 m: the same further out, bent by the patches' noise so that the tile
     does not show): r the grain (dry stalks lying every way, the gaps between them), g and b the relief's slope (clods, tussocks, stones: lit
     on the sun's side, dark on the far side, none in shadow), a the stones. No extra draw, no extra vertices: the shared builder's one ground
     material (the terrain's tiles, the mown verges). */
  let tzTier = 2;   // (the graphics tier the world is built at: World.ext.tuzla, below)
  let tzGPix = null, tzGMean = 0.5;
  function tzTex() {
    const S = 256;
    if (!tzGPix) {
      const R = rng(9041), A = new Float32Array(S * S), H = new Float32Array(S * S), B = new Float32Array(S * S);
      const pn = (cells, seed) => { const r = rng(seed), g = new Float32Array(cells * cells); for (let k = 0; k < g.length; k++) g[k] = r();   // (value noise that wraps: tileable)
        return (u, v) => { const fx = u * cells, fz = v * cells, i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b), i0 = i % cells, j0 = j % cells, i1 = (i0 + 1) % cells, j1 = (j0 + 1) % cells;
          return lerp(lerp(g[j0 * cells + i0], g[j0 * cells + i1], sa), lerp(g[j1 * cells + i0], g[j1 * cells + i1], sa), sb); }; };
      const n1 = pn(5, 9042), n2 = pn(13, 9043), n3 = pn(37, 9044), n4 = pn(90, 9045);
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, u = i / S, v = j / S;
        A[k] = 0.5 + (n3(u, v) - 0.5) * 0.16 + (n4(u, v) - 0.5) * 0.14 + (R() - 0.5) * 0.1;
        H[k] = n1(u, v) * 6 + n2(u, v) * 4 + n3(u, v) * 1.6 + n4(u, v) * 0.5; }   // (the heights in texels: the clods)
      const at = (u, v) => (((v % S) + S) % S) * S + ((u % S) + S) % S;   // (wrapped at the edges)
      const dot = (px, py, w) => { const i = Math.floor(px), j = Math.floor(py), a = px - i, b = py - j;   // a soft point of a stalk: the grain, and a little height where it is a pale one
        for (const [di, dj, q] of [[0, 0, (1 - a) * (1 - b)], [1, 0, a * (1 - b)], [0, 1, (1 - a) * b], [1, 1, a * b]]) { const k = at(i + di, j + dj); A[k] += w * q; if (w > 0) H[k] += w * q * 1.3; } };
      for (const [n, len, w] of [[1500, 26, 0.2], [1300, 20, -0.17], [260, 34, 0.34], [240, 12, -0.3]])   // the dry stalks: pale ones lying every way, the dark gaps between them
        for (let k = 0; k < n; k++) { let x = R() * S, y = R() * S, a = R() * Math.PI * 2; const l = len * (0.45 + R() * 0.9), bend = (R() - 0.5) * 0.05, ww = w * (0.6 + R() * 0.8) * 0.7;
          for (let t = 0; t < l; t += 0.7) { a += bend; x += Math.cos(a) * 0.7; y += Math.sin(a) * 0.7; dot(x, y, ww); } }
      const mound = (px, py, rr, ht, stone) => {   // a tussock or a clod (a soft mound, paler on its top), or a stone (a dome, in the stones' channel, its own even tone)
        const tone = 0.46 + R() * 0.12;
        for (let v = Math.floor(py - rr - 1); v <= Math.ceil(py + rr + 1); v++) for (let u = Math.floor(px - rr - 1); u <= Math.ceil(px + rr + 1); u++) {
          const q = Math.hypot(u + 0.5 - px, v + 0.5 - py) / rr; if (q >= 1) continue;
          const k = at(u, v), dm = stone ? Math.sqrt(1 - q * q) : (1 - q * q) ** 2; H[k] += ht * dm;
          if (stone) { const cov = clamp((1 - q) * rr, 0, 1); B[k] = Math.max(B[k], cov); A[k] = lerp(A[k], tone, cov); } else A[k] += (dm - 0.3) * 0.1; } };
      for (let k = 0; k < 260; k++) { const rr = 2.5 + R() * 4.5; mound(R() * S, R() * S, rr, rr * (0.2 + R() * 0.25), false); }   // tussocks and clods
      for (let k = 0; k < 14; k++) { const rr = 1.6 + R() * 2; mound(R() * S, R() * S, rr, rr * 0.8, true); }   // stones
      for (let k = 0; k < 90; k++) { const rr = 0.7 + R() * 0.7; mound(R() * S, R() * S, rr, rr * 0.8, true); }   // grit
      const d = new Uint8Array(S * S * 4); let sum = 0;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, o = k * 4, gx = (H[at(i + 1, j)] - H[at(i - 1, j)]) * 0.5, gz = (H[at(i, j + 1)] - H[at(i, j - 1)]) * 0.5;   // (the slope along the picture's u and v: the world's x and z)
        d[o] = Math.round(clamp(A[k], 0, 1) * 255); d[o + 1] = Math.round(clamp(0.5 + gx * 0.5, 0, 1) * 255); d[o + 2] = Math.round(clamp(0.5 + gz * 0.5, 0, 1) * 255); d[o + 3] = Math.round(B[k] * 255); sum += d[o]; }
      tzGPix = d; tzGMean = sum / (S * S) / 255;
    }
    const t = new THREE.DataTexture(tzGPix, S, S, THREE.RGBAFormat);   // (a DataTexture: a canvas would premultiply the stones' alpha into the other channels; its rows are the picture's v as they are)
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    /* the ground reads it twice a pixel, half of what its own look costs. Below VISOKA from the nearer of its smaller copies alone instead of a mix of two (K1169);
       the four reads along the slant stay on NIZKA too: with two, a line between sharp and blurred ground ran ahead of the car (K1205) */
    if (tzTier < 2) t.minFilter = THREE.LinearMipmapNearestFilter;
    return t;
  }
  const TZ_GLSL = 'varying vec2 vTzW; varying float vTzD; uniform vec3 uTzAvg; uniform sampler2D uTzT; uniform float uNat; uniform float uPat; uniform float uTzZ;\n' + TZ_FN;
  function tzGround(m, ownTex) {
    const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22], t = ownTex(tzTex()), mean = tzGMean.toFixed(3), nat = (API.T && API.T.def && API.T.def.grassNat) || 0;
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTzAvg = { value: new THREE.Vector3(avg[0], avg[1], avg[2]) }; sh.uniforms.uTzT = { value: t }; sh.uniforms.uNat = { value: nat }; sh.uniforms.uPat = m.userData.uPat || (m.userData.uPat = { value: 1 });
      sh.uniforms.uTzZ = { get value() { const U = m.userData; return U.snowMap && m.map === U.snowMap ? 1 : 0; } };   // (1: winter, js/render.js laid its picture of snow on this material; read at every draw)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTzW; varying float vTzD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvTzW = (modelMatrix * vec4(transformed, 1.0)).xz; vTzD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + TZ_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        float tzE = 0.0;
        {
          const vec3 LUM = vec3(0.3, 0.59, 0.11);
          vec3 base = vColor * uTzAvg, gc = diffuseColor.rgb;   // (base: the colour the vertex colours mean, over the grass picture's average)
          float gg = clamp((base.g - max(base.r, base.b)) * 8.0, 0.0, 1.0), near = (1.0 - smoothstep(30.0, 90.0, vTzD)) * uPat, mid = (1.0 - smoothstep(110.0, 300.0, vTzD)) * uPat;
          float n1 = tzNoise(vTzW * 0.025) * 0.65 + tzNoise(vTzW * 0.07 + 13.1) * 0.35, n2 = tzNoise(vTzW * 0.045 + 57.3);
          vec2 uC = vTzW * 0.11 + (vec2(n1, n2) - 0.5) * 0.35 + vec2(0.61, 0.17), uD = vTzW * 0.43 + vec2(0.23, 0.71);
          vec4 tC = texture2D(uTzT, uC), tD = texture2D(uTzT, uD);
          float grain = (tD.r - ${mean}) * near, grainC = (tC.r - ${mean}) * mid;
          if (gg > 0.0) {   // the mown lawns (green vertex colours): grassLook's lighter, darker and drier patches, its clumps and its tone; the blades' grain on top
            gc *= mix(1.0, 0.84 + 0.3 * n1, gg * uPat);
            gc = mix(gc, gc * vec3(1.12, 1.04, 0.7), gg * smoothstep(0.62, 0.95, n2) * 0.6 * uPat);
            if (vTzD < 160.0) { float cl = tzNoise(vTzW * 0.55 + 3.7) * 0.6 + tzNoise(vTzW * 1.7 + 9.1) * 0.4;   // (nothing left of them further out)
              gc *= 1.0 + gg * (cl - 0.5) * 0.22 * (1.0 - smoothstep(70.0, 160.0, vTzD)); }
            if (uNat > 0.0) { float L = dot(gc, LUM); gc = mix(gc, mix(vec3(L), gc, 0.72) * vec3(1.04, 0.96, 0.86), gg * uNat); }
            gc *= 1.0 + grain * vec3(0.44, 0.5, 0.3) + grainC * 0.22;
          }
          vec3 dry = gc;
          if (gg < 1.0) {   // the dry hills: paler and deeper patches tens of metres across, soil where the grass is thin, pale stones on it, the stalks
            float n3 = tzNoise(vTzW * 0.19 + 21.7) * 0.6 + tzNoise(vTzW * 0.53 + 5.3) * 0.4;
            float tl = dot(texelColor.rgb, LUM) / dot(uTzAvg, LUM), bare = smoothstep(0.54, 0.72, n3 * 0.62 + n2 * 0.3 + grainC * 0.5) * uPat;
            dry = diffuse * base * mix(1.0, 0.9 + 0.2 * n1, uPat); float dl = dot(dry, LUM);
            dry = mix(dry, dl * vec3(1.08, 0.9, 0.7) * 0.82, bare * 0.7);
            dry = mix(dry, dl * vec3(1.2, 1.17, 1.08), max(tD.a * near, tC.a * mid * 0.8) * (0.2 + 0.8 * bare) * 0.85);
            dry *= mix(1.0, tl, 0.3) * (1.0 + grain * vec3(0.62, 0.6, 0.42) * mix(1.0, 0.6, bare) + grainC * vec3(0.34, 0.33, 0.24));
          }
          diffuseColor.rgb = mix(mix(dry, gc, gg), diffuseColor.rgb, uTzZ);   // (snow: as the season made it; the average of the grass under it turned it pink)
          #if NUM_DIR_LIGHTS > 0
            vec3 tzL = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; float tzOl = length(tzL.xz);   // (the sun's direction in the world)
            vec2 tzS = ((tD.gb - 0.502) * near + (tC.gb - 0.502) * mid * 0.8) * 2.0;   // (the relief's slope along the world's x and z)
            tzE = -dot(tzS, tzL.xz / max(tzOl, 1e-3)) * min(tzOl / max(tzL.y, 0.2), 2.5) * mix(1.0, 0.45, gg);
          #endif
        }`)
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + tzE, 0.45, 1.6 );');
    };
    m.customProgramCacheKey = () => 'tzGroundN';   // (N: the lawn toned as grassLook's natural grass; the look's test counts it)
    m.needsUpdate = true;
  }

  /* the paved strips in front of the stands (js/world-ljudje.js: from a stand's front at most 14 m toward the barrier, 7 cm over the
     ground): the soft patches of »zaplate 1« are not laid there, they would show through the paving (cells of 2 m, 3 m round a strip) */
  let tzTlakT = null, tzTlakG = null;
  const tzTlak = (x, z) => { const T = API.T; if (!T || !T.br || !T.def) return false;
    if (tzTlakT !== T) { tzTlakT = T; tzTlakG = new Set();
      for (const [sa, sb, side, , , , , , front] of T.def.stands || []) for (let s = sa - 4; s <= sb + 4; s++) { const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], f = front || bar + 2.6;
        for (let o = Math.max(bar + 1, f - 14) - 3; o <= f + 3; o++) tzTlakG.add(Math.floor((T.px[i] + T.nx[i] * o * side) / 2) + ',' + Math.floor((T.pz[i] + T.nz[i] * o * side) / 2)); } }
    return tzTlakG.has(Math.floor(x / 2) + ',' + Math.floor(z / 2)); };
  /* the narrow strip between the end of the pit building (`pitBox`) and the service road, ~24 m to the left of the main straight, 110-130 m past
     the start: watered lawn as by the track (colMod), 0-1. By the distance from the barrier alone the shared ground's hay and field tones (from
     5 m) and the straw (from 6 m) came into it, so it stood yellow beside the green lawn. Only this strip: the rest of the paddock is no lawn (OSM:
     the building w295742112, the car park w1592828639; ESA WorldCover: built-up). From the straight's own line (a: along it from the start, o: to
     its left), e: colMod's uneven edge, m */
  const tzBoksi = (x, z, e) => { const T = API.T; if (!T || !T.tx) return 0;
    const i = T.idx(T.startS), dx = x - T.px[i], dz = z - T.pz[i], a = dx * T.tx[i] + dz * T.tz[i] + e, o = -(dx * T.nx[i] + dz * T.nz[i]) + e * 0.5;
    return a < 70 || a > 155 || o < 0 || o > 48 ? 0 : sstep(70, 90, a) * sstep(155, 132, a) * sstep(48, 34, o); };
  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    tuzla: { tablaZad: true, ban: TZ_BAN, at: TZ_AT, nums: 14, numC: ['#c8102e', '#fff', '#fff'], shirts: TZ_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.1, 1.02, 0.84], gravel: false, noVid: true,
      pitBox: [-260, 90, -1], mow: 0.7, zaplate: 1, tlak: tzTlak,   // (zaplate: 1: the user's choice on #1627, the patches on the grass smaller and soft-edged, no tufts or cushions: js/world-chase-bt6.js, -bt45.js, -bt85.js)   // (the pit building on the left of the main straight, its garages from the pit entry's end to Turn 1's brakes; fainter mowing stripes; no farms on the circuit's hills)
      // (lotOk: none of the builder's own car lots on the right at 3,460-3,940 m, where OSM has no car park; the three real ones: tzPark; nor on the wide bare and paved ground east of the circuit, whose use no source gives)
      woods: TZ_WOODS, extra: tzExtra, build: tzKeep, ground: tzGround, lotOk: (x, z) => !(x > 16 && x < 176 && z > -880 && z < -480) && !(x > 816 && z > -1410 && z < -370), lane: true, fl: { tr: TR }, ck: 2, tableEnkrat: true,   // (ck: chunks twice as big: fewer draws where much of the circuit is in view)
      flags: { stand: [{ tr: 0.8, tm: 0.2 }, { tr: 0.7, tm: 0.2, rb: 0.1 }], ga: { tr: 0.75, tm: 0.25 }, camp: { tr: 0.85, tm: 0.15 }, pole: 'tr', podium: 'tr' },
      vid: [], poles: [-240, 120, 1], runoff: ['TUZLA', 'İSTANBUL', 'TÜRKİYE'], straight: [-300, 130, 1],
      farm: { wall: [0.93, 0.9, 0.84], roof: [0.62, 0.32, 0.22], end: [0.9, 0.87, 0.8], barn: [0.55, 0.45, 0.35], barnRoof: [0.62, 0.32, 0.22], barnEnd: [0.52, 0.42, 0.32] },
      tvSkip: [2, 4, 5, 10, 12], recov: [0, 7, 11], tvAt: { 0: [30, 102] }, photo: [0, 3, 7, 8, 11], jets: [[0.86, 0.06, 0.1], [0.97, 0.97, 0.97], [0.86, 0.06, 0.1]],   // (TV towers at the big corners, not at the kinks and the second parts of the double corners; tvAt: Turn 1's recovery truck 32 m further on: at the shared 70 m the bend put the medical car behind it into the fence)
      colMod: (P) => (x, z, c, dd) => {   // Istanbul at the end of the summer: the hills' grass burnt golden, in paler and browner patches; the circuit's watered lawns green by the track; the maquis dark olive
        const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.94 + (n - 0.5) * 0.18 + (m - 0.5) * 0.1;
        const bx = tzBoksi(x, z, (n - 0.5) * 14); if (bx > 0) { c[0] = lerp(c[0], Math.min(c[0], c[1] * 0.94), bx); c[2] = lerp(c[2], Math.min(c[2], c[1] * 0.92), bx); }   // (the strip by the pit building: no hay meadow, no field of the shared ground in it; the verge's own green, js/world.js nrCol)
        const fm = nrLCf(x, z, 0), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(2, 16, (dd == null ? 99 : dd) + (n - 0.5) * 6) * (1 - bx), v = 0.92 + 0.12 * m;   // (far: the watered green fades into the straw over 2-16 m past the barrier (dd), the line between them uneven: the user's choice, tuzla-trata-2512 B)   // (the lawns by the track watered: green)
        c[0] *= k; c[1] *= k; c[2] *= k * 0.96;
        const dry = (0.9 + 0.1 * sstep(0.35, 0.7, P.n3(x * 0.7 + 90, z * 0.7 - 40))) * (fm + sc) * far;   // (the open hills and the ground between the maquis' bushes)
        if (dry > 0) { const q = sstep(0.2, 0.85, P.n1(x * 1.5 - 210, z * 1.5 + 75));   // (straw, paler and browner in patches: over the olive grass picture)
          c[0] = lerp(c[0], lerp(1.34, 1.66, q) * v, dry); c[1] = lerp(c[1], lerp(0.86, 1.08, q) * v, dry); c[2] = lerp(c[2], lerp(1.42, 1.9, q) * v, dry); }
        if (sc > 0) { const t = sc * 0.72 * far; c[0] = lerp(c[0], 1.02 * v, t); c[1] = lerp(c[1], 0.86 * v, t); c[2] = lerp(c[2], 0.82 * v, t); }   // (the maquis' ground darker, olive brown)
        if (se > 0) { const t = se * 0.85 * far; c[0] = lerp(c[0], 1.8 * v, t); c[1] = lerp(c[1], 1.24 * v, t); c[2] = lerp(c[2], 2.4 * v, t); }   // (the big car parks round the circuit: paved, dusty grey)
      } },
  });
  World.keep('NR', 'tuzla');   // (its grids kept between its builds; World.build frees the others')
  /* the ground is drawn after the other solid things (K1026): its shader is over half the frame, and drawn before the trees, the roads and the
     stands it was worked out for every pixel they then cover. The same picture; under every see-through layer still (those come after all solid ones) */
  function tzTlaZadnja(root) { root.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => m.customProgramCacheKey && String(m.customProgramCacheKey()).includes('tzGroundN'))) o.renderOrder = 0.2; }); }
  World.ext.tuzla = (scene, tex, opts) => { tzTier = opts && opts.tier != null ? opts.tier : 2; return API.extThen(World.ext.rbring(scene, tex, opts), (o) => { if (tzLate) tzSoftRob(tzLate[0], tzLate[1]); tzLate = null; tzSence(o); tzTlaZadnja(o.root); return o; }); };   // (the shared builder: js/world-rbring.js; then the soft edges, the trees' shadows, the ground's turn)
})();
