// WORLD — Koror, Palau: the bridge over the channel (docs/proge/koror.md, »Most čez kanal«)
// The road crosses the channel between Babeldaob and Koror on OpenStreetMap's way 23035099 (bridge=yes, 425 m, asphalt, two lanes, lit=yes):
// 247–672 m after the start line. The shared world of the passes draws a sea bridge as a green embankment between walls; here its grassy
// verges, their stones and the jagged green slopes past the rail go, and the bridge itself is drawn.
// Known: a hybrid extradosed box-girder bridge of concrete and steel, three spans of 82 + 247 + 82 m, stay cables from two pylons, opened in
//   2002 (Structurae; Wikipedia, CC BY-SA 4.0; J-STAGE, Proceedings of the PC Symposium 18: the figures only, no picture or drawing used).
//   OpenStreetMap's coastline crosses the way 97 and 325 m from its northern end: both pylons (89 and 336 m) stand at the water's edge.
// Seen on a photograph of the bridge from the shore (Wikimedia Commons, »Japan-Palau Friendship Bridge 1.JPG«, 2011, public domain; looked at
//   only, nothing copied from it): each pylon's two columns joined by a cross-beam a little below their tops; dark cables in pairs with clamps
//   along them; grey, weathered concrete with dark streaks and an overgrown edge; a light grey steel railing of posts and level rails outside
//   the kerb; light grey lamp posts bent over the road; a thin mast on a column.
// Assumed and said so in the pull request: the columns 27 m above the deck, 2 × 3 m; nine pairs of cables each way; the girder 3.2 m deep; the
//   paved strip beside the lanes (the game's road and its verges are wider than the real deck); the lamp posts' places (OSM: lit=yes only).
// Left as it was: below the girder the shared world's wall still closes the side down to the water (seen only from outside the road).
// Hooked by wrapping PL_LOOK.koror.pre (the ground under the deck down to the channel's floor, the shore under the side spans; nothing
// grows on the deck) and .extra (the drawing, into the scenery's chunks; only the paved strip has a mesh of its own, a draw call or two). The road, its height, the barriers, the kind of
// the barrier (steel rail) and the driving are untouched. The bridge's own name, plaques and flags are not drawn.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.koror) return;
  const API = World.api, L = API.PL_LOOK.koror;
  const { rpHash } = API;

  const S0 = 254.5, S1 = 665.5, SIDE = 82;                 // the structure's ends (411 m, centred on OSM's way), its side spans; metres after the start line
  const PYL = [S0 + SIDE, S1 - SIDE], WATER = [344, 572];  // the pylons; the channel between OSM's shores
  const TOP = 27, NC = 9, C0 = 20, CD = 7;                 // the pylon above the deck; the cables a side, the first anchor and their spacing on the deck
  const DEEP = 3.2;                                        // the girder
  const LAMP = 41.1;                                       // the lamp posts, on alternate sides
  const PYLC = [0.7, 0.68, 0.63], CONC = [0.64, 0.63, 0.585], CONCT = [0.7, 0.69, 0.64], MOSS = [0.17, 0.18, 0.14], DECK = [0.5, 0.5, 0.485], JOINT = [0.33, 0.33, 0.32], CABLE = [0.15, 0.155, 0.16], STEEL = [0.68, 0.7, 0.71], LENS = [0.95, 0.94, 0.86];

  // the point at s (metres after the start line), o to the right of the centre line, y over the road
  function frame(T) {
    return (s, o, y) => {
      const f = (T.startS + s) / T.ds, i = Math.floor(f), j = i + 1, t = f - i, m = (a) => a[i] + (a[j] - a[i]) * t;
      return [m(T.px) + m(T.nx) * o, m(T.hy) + y, m(T.pz) + m(T.nz) * o];
    };
  }

  const pre0 = L.pre;
  L.pre = function (k) {
    if (pre0) pre0.call(this, k);
    const T = API.T, { P, exclPush } = k; if (P.sea === null) return;
    const at = frame(T);
    for (let s = S0 + 14; s <= S1 - 14; s += 8) {
      const p = at(s, 0, 0), sea = s > WATER[0] + 6 && s < WATER[1] - 6;
      P.pads.push({ x: p[0], z: p[2], r: 14, b: 5, h: P.sea + (sea ? -2.2 : 0.7) });
    }
    for (let s = S0; s <= S1; s += 6) for (const o of [-8, 0, 8]) { const p = at(s, o, 0); exclPush(p[0], p[2], 6); }
  };

  const extra0 = L.extra;
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    const T = API.T, { scen, out, P, root } = k; if (P.sea === null) return;
    const at = frame(T), chunk = (p) => scen.get(p[0], p[2]);
    const deck = new API.Chunks(256);   // the paved strip in a mesh of its own: the scenery's material fades out between the camera and the car, and the ground under the strip showed through
    // a beam's four long faces and its ends between s0 and s1: across from a to b (metres from the centre line), from y0 to y1 over the road
    const beam = (s0, s1, a, b, y0, y1, col, top, ends) => {
      const g = chunk(at(s0, a, 0)), q = (s, o, y) => at(s, o, y), mid = at((s0 + s1) / 2, (a + b) / 2, (y0 + y1) / 2);
      g.quadO(q(s0, a, y0), q(s1, a, y0), q(s1, a, y1), q(s0, a, y1), col, mid);
      g.quadO(q(s0, b, y0), q(s1, b, y0), q(s1, b, y1), q(s0, b, y1), col, mid);
      g.quadO(q(s0, a, y1), q(s1, a, y1), q(s1, b, y1), q(s0, b, y1), top, mid);
      if (ends) for (const s of [s0, s1]) g.quadO(q(s, a, y0), q(s, b, y0), q(s, b, y1), q(s, a, y1), col, mid);
    };
    const fine = !(API.LOD && API.LOD.tier === 0);
    const wires = fine ? null : new API.Chunks(1024);   // NIZKA: a cable is thinner than a dot of its shadow map, and the shadows came out as rows of dashes on the road: there the cables throw none
    const mix = (c, d, f) => c.map((x, i) => x + (d[i] - x) * f);
    // a straight member between two points given as (s, o, y): `m` flat faces around it
    const limb = (p, q, r, col, m, to) => {
      const A = at(p[0], p[1], p[2]), D = at(q[0], q[1], q[2]), ax = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], l = Math.hypot(ax[0], ax[1], ax[2]) || 1, u = ax.map(x => x / l);
      const e = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      let v = cr(u, e); const vl = Math.hypot(v[0], v[1], v[2]); v = v.map(x => x / vl); const w = cr(u, v), mid = A.map((x, i) => (x + D[i]) / 2), g = to ? to.get(mid[0], mid[2]) : chunk(mid);
      const ring = (c, i) => { const h = i / m * Math.PI * 2 + 0.6, ch = Math.cos(h) * r, sh = Math.sin(h) * r; return [c[0] + v[0] * ch + w[0] * sh, c[1] + v[1] * ch + w[1] * sh, c[2] + v[2] * ch + w[2] * sh]; };
      for (let i = 0; i < m; i++) g.quadO(ring(A, i), ring(D, i), ring(D, i + 1), ring(A, i + 1), col, mid);
    };
    // a column of old concrete: its faces in strips, darker in streaks that run down from the top and from the deck's level
    const column = (s0, s1, a, b, foot, seed) => {
      const mid = at((s0 + s1) / 2, (a + b) / 2, 0), g = chunk(mid), hs = [foot, -0.4, 4.5, 9.5, 14.5, 19, 23, TOP], N = fine ? 4 : 1;
      const C4 = [[s0, a], [s1, a], [s1, b], [s0, b]];
      for (let f = 0; f < 4; f++) for (let e = 0; e < N; e++) {
        const P0 = C4[f], P1 = C4[(f + 1) % 4], pt = (u) => [P0[0] + (P1[0] - P0[0]) * u, P0[1] + (P1[1] - P0[1]) * u];
        const shade = (i, h) => { const k0 = f * 4 + i, st = rpHash(k0 % 16, seed), top = Math.max(0, 1 - (TOP - hs[h]) / (6 + 15 * st)), pour = 0.93 + 0.12 * rpHash(h + f * 9, seed + 5); return mix(PYLC, MOSS, Math.min(0.8, top * (0.25 + 0.6 * st) + 0.1 * rpHash(k0 + h * 17, seed + 9))).map(x => x * pour); };
        for (let h = 0; h < hs.length - 1; h++) {
          const p = pt(e / N), q = pt((e + 1) / N), y0 = hs[h], y1 = hs[h + 1], m = [mid[0], mid[1] + (y0 + y1) / 2, mid[2]];
          g.quadO(at(p[0], p[1], y0), at(q[0], q[1], y0), at(q[0], q[1], y1), at(p[0], p[1], y1), PYLC, m, null, [shade(e, h), shade(e + 1, h), shade(e + 1, h + 1), shade(e, h + 1)]);
        }
      }
      g.quadUp(at(s0, a, TOP), at(s1, a, TOP), at(s1, b, TOP), at(s0, b, TOP), [CONC, CONC, CONC, CONC]);
    };
    const bar = (s, side) => { const i = T.idx(T.startS + s); return side > 0 ? T.br[i] : T.bl[i]; };
    const n = Math.round((S1 - S0) / 4.11), ds = (S1 - S0) / n;
    for (const side of [-1, 1]) {
      for (let j = 0; j < n; j++) {
        const s0 = S0 + j * ds, s1 = s0 + ds, B = bar(s0, side), p0 = at(s0, side * B, 0), g = deck.get(p0[0], p0[2]);
        const v = 0.95 + 0.1 * rpHash(j, 91 + side), cl = DECK.map(c => c * v), up = (sa, sb, a, b, y, c) => g.quadUp(at(sa, side * a, y), at(sb, side * a, y), at(sb, side * b, y), at(sa, side * b, y), [c, c, c, c]);
        if (!fine) up(s0, s1, T.w + 0.02, B + 0.06, 0.05, cl);                                 // the paved strip over the shared verge
        else {   // stained: washed-in dirt along the lanes and the kerb, darker patches between them
          const E = [0, 0.16, 0.5, 0.82, 1], W = [0.42, 0.12, 0.08, 0.16, 0.6], oa = T.w + 0.02, ow = B + 0.04 - T.w, H = 3;
          const spot = (i, u) => mix(cl, MOSS, W[u] * (0.25 + 0.75 * rpHash(i * 5 + u, 33 + side)) + 0.3 * Math.pow(rpHash(i * 5 + u, 47 + side), 5));
          for (let h = 0; h < H; h++) for (let u = 0; u < 4; u++) {
            const q0 = j * H + h, sa = s0 + ds * h / H, sb = s0 + ds * (h + 1) / H, x0 = side * (oa + ow * E[u]), x1 = side * (oa + ow * E[u + 1]);
            g.quadUp(at(sa, x0, 0.05), at(sb, x0, 0.05), at(sb, x1, 0.05), at(sa, x1, 0.05), [spot(q0, u), spot(q0 + 1, u), spot(q0 + 1, u + 1), spot(q0, u + 1)]);
          }
        }
        if (j % 5 === 0) up(s0, s0 + 0.12, T.w + 0.02, B + 0.06, 0.065, JOINT);                // a joint of the segments
        const K = fine ? 3 : 1, dirt = (q) => 0.12 + 0.7 * Math.pow(rpHash(q, 61 + side), 1.6), gk = chunk(p0);   // the kerb under the rail: dark growth along its top, streaks down its face
        for (let e = 0; e < K; e++) {
          const sa = s0 + ds * e / K, sb = s0 + ds * (e + 1) / K, q0 = j * K + e, da = dirt(q0), db = dirt(q0 + 1), i0 = side * (B + 0.02), i1 = side * (B + 0.6), cv = CONC.map(c => c * v), ct = CONCT.map(c => c * v), m = at((sa + sb) / 2, side * (B + 0.3), 0.1);
          gk.quadO(at(sa, i0, -0.1), at(sb, i0, -0.1), at(sb, i0, 0.4), at(sa, i0, 0.4), cv, m, null, [mix(cv, MOSS, 0.35), mix(cv, MOSS, 0.35), mix(cv, MOSS, db * 0.75), mix(cv, MOSS, da * 0.75)]);
          gk.quadO(at(sa, i0, 0.4), at(sb, i0, 0.4), at(sb, i1, 0.4), at(sa, i1, 0.4), ct, m, null, [mix(ct, MOSS, da * 0.5), mix(ct, MOSS, db * 0.5), mix(ct, MOSS, Math.min(0.95, db + 0.3)), mix(ct, MOSS, Math.min(0.95, da + 0.3))]);
        }
        // the steel railing outside the kerb: two posts a piece, level rails
        for (const f of [0.25, 0.75]) beam(s0 + ds * f - 0.045, s0 + ds * f + 0.045, side * (B + 0.44), side * (B + 0.53), 0.4, 1.5, STEEL, STEEL, true);
        for (const [y, h] of fine ? [[0.55, 0.04], [0.78, 0.035], [1.0, 0.035], [1.22, 0.035], [1.43, 0.08]] : [[0.75, 0.04], [1.1, 0.04], [1.43, 0.08]]) {
          const m = at((s0 + s1) / 2, side * (B + 0.6), y - 0.2);
          gk.quadO(at(s0, side * (B + 0.45), y), at(s1, side * (B + 0.45), y), at(s1, side * (B + 0.45), y + h), at(s0, side * (B + 0.45), y + h), STEEL, m);
          gk.quadO(at(s0, side * (B + 0.45), y + h), at(s1, side * (B + 0.45), y + h), at(s1, side * (B + 0.51), y + h), at(s0, side * (B + 0.51), y + h), STEEL, m);
        }
        beam(s0, s1, side * (B + 0.45), side * (B + 0.6), -DEEP, -0.1, CONC.map(c => c * v * 0.92), CONC, j === 0 || j === n - 1);           // the girder's outer face
      }
      for (const s of PYL) {
        const B = bar(s, side), i = T.idx(T.startS + s), a = side * (B + 0.95), b = side * (B + 2.95), foot = P.sea - 2.4 - T.hy[i];
        column(s - 1.5, s + 1.5, a, b, foot, 700 + Math.round(s) + side);
        beam(s - 3.2, s + 3.2, side * (B + 0.62), side * (B + 4.2), foot, P.sea + 1.4 - T.hy[i], CONC, CONCT, true);   // its footing at the waterline
        for (const dir of [-1, 1]) for (let c = 0; c < NC; c++) {   // the cables: a fan from the deck's edge to the upper part of the column
          const sA = s + dir * (C0 + c * CD), sB = s + dir * 1.4, o = side * (B + 0.8), oB = side * (B + 1.5), yB = TOP - 1.2 - (NC - 1 - c) * 1.15, r = 0.07;
          for (const d of [-0.17, 0.17]) limb([sA, o + d, 0.1], [sB, oB + d, yB], r, CABLE, 3, wires);   // a pair, as on the photograph
          if (fine) for (let e = 1, m = Math.floor(Math.abs(sA - sB) / 11); e <= m; e++) {   // the clamps that hold the pair together
            const f = e / (m + 1), y = 0.1 + (yB - 0.1) * f, sm = sA + (sB - sA) * f, om = o + (oB - o) * f; limb([sm, om - 0.3, y], [sm, om + 0.3, y], 0.13, CABLE, 4);
          }
          beam(sA - 0.5, sA + 0.5, side * (B + 0.6), side * (B + 1.05), -0.5, 0.25, CONC, CONCT, true);   // its anchorage
        }
      }
    }
    for (const s of PYL) {   // the cross-beam between a pylon's columns, and the mast on one of them
      const a = -(bar(s, -1) + 1), b = bar(s, 1) + 1, y0 = TOP - 4.8, y1 = TOP - 2.6, g = chunk(at(s, a, 0)), m = at(s, (a + b) / 2, (y0 + y1) / 2), N = 8;
      for (let e = 0; e < N; e++) {
        const o0 = a + (b - a) * e / N, o1 = a + (b - a) * (e + 1) / N, d = (q) => 0.12 + 0.55 * rpHash(q, Math.round(s)), lo = PYLC.map(x => x * 0.96), ct = [lo, lo, mix(lo, MOSS, d(e + 1)), mix(lo, MOSS, d(e))];
        for (const f of [s - 1, s + 1]) g.quadO(at(f, o0, y0), at(f, o1, y0), at(f, o1, y1), at(f, o0, y1), PYLC, m, null, ct);
        g.quadO(at(s - 1, o0, y0), at(s + 1, o0, y0), at(s + 1, o1, y0), at(s - 1, o1, y0), PYLC.map(x => x * 0.8), m);
        g.quadO(at(s - 1, o0, y1), at(s + 1, o0, y1), at(s + 1, o1, y1), at(s - 1, o1, y1), CONC, m);
      }
      limb([s, b + 0.9, TOP], [s, b + 0.9, TOP + 3.4], 0.06, STEEL, 3);
    }
    // the strip's concrete up close: grain, wet and dirty patches, the cast slabs' edges every 2 m, hairline cracks, and the rusty runs from the rail's posts (a shader's work: nothing more to draw)
    const beton = new THREE.MeshLambertMaterial({ vertexColors: true });
    if (fine) {
      const A = at(S0, 0, 0), B = at(S1, 0, 0), l = Math.hypot(B[0] - A[0], B[2] - A[2]), n5 = (v) => v.toFixed(5), U = 'vec2( ' + n5((B[0] - A[0]) / l) + ', ' + n5((B[2] - A[2]) / l) + ' )';   // (the bridge is straight: along it and across it)
      beton.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>', 'varying vec3 vMp;',
          'vec3 k5C() { return - vec3( dot( viewMatrix[ 0 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 1 ].xyz, viewMatrix[ 3 ].xyz ), dot( viewMatrix[ 2 ].xyz, viewMatrix[ 3 ].xyz ) ); }',   // (the camera: a Lambert material gets no cameraPosition)
          'float mH( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }',
          'float mN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mH( i ), mH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( mH( i + vec2( 0.0, 1.0 ) ), mH( i + 1.0 ), f.x ), f.y ); }'].join('\n'))
          .replace('#include <color_fragment>', ['#include <color_fragment>',
            '{ vec2 u = ' + U + ', q = vMp.xz - vec2( ' + n5(A[0]) + ', ' + n5(A[2]) + ' ), p = vec2( dot( q, u ), dot( q, vec2( -u.y, u.x ) ) ); float d = length( vMp - k5C() ), n = 1.0 - smoothstep( 25.0, 70.0, d ), n2 = 1.0 - smoothstep( 8.0, 26.0, d );',
            '  float a = mN( p * vec2( 0.55, 1.5 ) ), b = mN( p * vec2( 1.7, 3.6 ) + 9.0 ), e = mN( p * 9.0 + 4.0 ), j = abs( fract( p.x / 2.055 ) - 0.5 ) * 2.055, s = mH( vec2( floor( p.x / 2.055 + 0.5 ), step( 0.0, p.y ) ) );',
            '  vec3 c = diffuseColor.rgb * ( 0.9 + 0.13 * s ) * ( 0.78 + 0.42 * mix( 0.5, 0.6 * a + 0.4 * b, 0.4 + 0.6 * n ) );',
            '  c = mix( c, vec3( 0.2, 0.205, 0.17 ), 0.42 * smoothstep( 0.42, 0.86, 0.5 * a + 0.3 * b + 0.2 * e ) );',
            '  c *= mix( 1.0, 0.86 + 0.28 * e, n2 ) * ( 1.0 - 0.45 * n * smoothstep( 0.035, 0.01, 1.0275 - j ) );',
            '  float k = abs( mN( p * vec2( 0.8, 1.3 ) + 0.5 * b + 40.0 ) - 0.5 ); c *= 1.0 - 0.4 * n2 * smoothstep( 0.012, 0.003, k ) * step( 0.45, a );',
            '  diffuseColor.rgb = c; }'].join('\n'));
      };
      beton.customProgramCacheKey = () => 'kororPlocnik' + U + n5(A[0]) + n5(A[2]);
    }
    deck.addTo(root, beton, false, true); if (wires) wires.addTo(root, k.matV, false, false);
    let lamps = 0;
    for (let s = S0 + LAMP / 2, e = 0; s < S1; s += LAMP, e++) {   // the lamp posts behind the rail
      const side = e % 2 ? 1 : -1, B = bar(s, side), o = B + 0.42;
      if (PYL.some(p => Math.abs(p - s) < 4)) continue;
      for (const [a, ya, b, yb, r] of [[0, 0.4, 0, 6.3, 0.1], [0, 6.3, 0.4, 7.6, 0.08], [0.4, 7.6, 1.2, 8.3, 0.07], [1.2, 8.3, 2.4, 8.53, 0.06]]) limb([s, side * (o - a), ya], [s, side * (o - b), yb], r, STEEL, 5);   // bent over the road
      beam(s - 0.14, s + 0.14, side * (o - 3.0), side * (o - 2.3), 8.44, 8.6, LENS, STEEL, true);
      lamps++; if (L.luci) L.luci.push([s, side * (o - 2.65), at(s, side * (o - 2.65), 8.42), true]);   // (their light in the evening: js/world-koror-obala.js, night)
    }
    out.most = { s0: S0, s1: S1, piloni: PYL.slice(), zatege: 4 * 2 * NC, luci: lamps };
  };
})();
