// WORLD — Koror, Palau: the bridge over the channel (docs/proge/koror.md, »Most čez kanal«)
// The road crosses the channel between Babeldaob and Koror on OpenStreetMap's way 23035099 (bridge=yes, 425 m, asphalt, two lanes, lit=yes):
// 247–672 m after the start line. The shared world of the passes draws a sea bridge as a green embankment between walls; here its grassy
// verges, their stones and the jagged green slopes past the rail go, and the bridge itself is drawn.
// Known: a hybrid extradosed box-girder bridge of concrete and steel, three spans of 82 + 247 + 82 m, stay cables from two pylons, opened in
//   2002 (Structurae; Wikipedia, CC BY-SA 4.0; J-STAGE, Proceedings of the PC Symposium 18: the figures only, no picture or drawing used).
//   OpenStreetMap's coastline crosses the way 97 and 325 m from its northern end: both pylons (89 and 336 m) stand at the water's edge.
// Assumed and said so in the pull request: the pylons a pair of plain columns at the deck's edges, 27 m above the deck, 2 × 3 m; two planes
//   of nine cables each way; the girder 3.2 m deep; the paved strip beside the lanes (the game's road and its verges are wider than the
//   real deck); a concrete kerb under the steel rail; the lamp posts' places (OSM: lit=yes only); the colours.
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
  const PYLC = [0.9, 0.85, 0.8], CONC = [0.7, 0.69, 0.65], CONCT = [0.8, 0.79, 0.75], DECK = [0.5, 0.5, 0.485], JOINT = [0.33, 0.33, 0.32], CABLE = [0.88, 0.88, 0.86], STEEL = [0.66, 0.68, 0.7], LENS = [0.95, 0.94, 0.86];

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
    const bar = (s, side) => { const i = T.idx(T.startS + s); return side > 0 ? T.br[i] : T.bl[i]; };
    const n = Math.round((S1 - S0) / 4.11), ds = (S1 - S0) / n;
    for (const side of [-1, 1]) {
      for (let j = 0; j < n; j++) {
        const s0 = S0 + j * ds, s1 = s0 + ds, B = bar(s0, side), p0 = at(s0, side * B, 0), g = deck.get(p0[0], p0[2]);
        const v = 0.95 + 0.1 * rpHash(j, 91 + side), cl = DECK.map(c => c * v), up = (sa, sb, a, b, y, c) => g.quadUp(at(sa, side * a, y), at(sb, side * a, y), at(sb, side * b, y), at(sa, side * b, y), [c, c, c, c]);
        up(s0, s1, T.w + 0.02, B + 0.06, 0.05, cl);                                            // the paved strip over the shared verge
        if (j % 5 === 0) up(s0, s0 + 0.12, T.w + 0.02, B + 0.06, 0.065, JOINT);                // a joint of the segments
        beam(s0, s1, side * (B + 0.02), side * (B + 0.6), -0.1, 0.4, CONC.map(c => c * v), CONCT.map(c => c * v), j === 0 || j === n - 1);   // the kerb under the rail
        beam(s0, s1, side * (B + 0.45), side * (B + 0.6), -DEEP, -0.1, CONC.map(c => c * v * 0.92), CONC, j === 0 || j === n - 1);           // the girder's outer face
      }
      for (const s of PYL) {
        const B = bar(s, side), i = T.idx(T.startS + s), a = side * (B + 0.95), b = side * (B + 2.95), foot = P.sea - 2.4 - T.hy[i];
        beam(s - 1.5, s + 1.5, a, b, foot, TOP, PYLC, CONCT, true);
        beam(s - 3.2, s + 3.2, side * (B + 0.62), side * (B + 4.2), foot, P.sea + 1.4 - T.hy[i], CONC, CONCT, true);   // its footing at the waterline
        for (const dir of [-1, 1]) for (let c = 0; c < NC; c++) {   // the cables: a fan from the deck's edge to the upper part of the column
          const sA = s + dir * (C0 + c * CD), sB = s + dir * 1.4, o = side * (B + 0.8), oB = side * (B + 1.5), yB = TOP - 1.2 - (NC - 1 - c) * 1.15, r = 0.09;
          const A = at(sA, o, 0.1), D = at(sB, oB, yB), m = at((sA + sB) / 2, (o + oB) / 2, 0); m[1] = (A[1] + D[1]) / 2;
          const g = chunk(at((sA * 2 + sB) / 3, o, 0)), A1 = at(sA, o - r, 0.1), A2 = at(sA, o + r, 0.1), D1 = at(sB, oB - r, yB), D2 = at(sB, oB + r, yB), up = (p, h) => [p[0], p[1] + h, p[2]];
          const a0 = up(A, 1.7 * r), d0 = up(D, 1.7 * r);
          g.quadO(A1, D1, d0, a0, CABLE, m); g.quadO(A2, D2, d0, a0, CABLE, m); g.quadO(A1, D1, D2, A2, CABLE.map(x => x * 0.7), m);
          beam(sA - 0.5, sA + 0.5, side * (B + 0.6), side * (B + 1.05), -0.5, 0.25, CONC, CONCT, true);   // its anchorage
        }
      }
    }
    deck.addTo(root, new THREE.MeshLambertMaterial({ vertexColors: true }), false, true);
    let lamps = 0;
    for (let s = S0 + LAMP / 2, e = 0; s < S1; s += LAMP, e++) {   // the lamp posts behind the rail
      const side = e % 2 ? 1 : -1, B = bar(s, side), o = B + 0.42;
      if (PYL.some(p => Math.abs(p - s) < 4)) continue;
      beam(s - 0.08, s + 0.08, side * (o - 0.08), side * (o + 0.08), 0.4, 8.6, STEEL, STEEL, true);
      beam(s - 0.05, s + 0.05, side * (o - 2.4), side * o, 8.5, 8.6, STEEL, STEEL, true);
      beam(s - 0.14, s + 0.14, side * (o - 3.0), side * (o - 2.3), 8.44, 8.6, LENS, STEEL, true);
      lamps++; if (L.luci) L.luci.push([s, side * (o - 2.65), T.hy[T.idx(T.startS + s)] + 8.42]);   // (their light in the evening: js/world-koror-obala.js, night)
    }
    out.most = { s0: S0, s1: S1, piloni: PYL.slice(), zatege: 4 * 2 * NC, luci: lamps };
  };
})();
