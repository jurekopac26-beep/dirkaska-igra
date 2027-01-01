// Realizem 15 (partyslo a): Kanaba, Uganda – the one way OpenStreetMap maps within 60 m of the road that no other builder draws.
// Drawn: highway=path surface=unpaved w1281978708, past the finish, as an earth strip laid on the ground, as far as 60 m from the road.
// Not drawn here (each way is drawn once; tests/kanaba.test.js, 9): w841185883, w1249344224, w1249344227, w1281978710, w1281978712, w1281978714
// and w1284644179 are js/world-kanaba-obcestje.js's, w1249344225 and w1280824562 are def.sideRoads (js/tracks/kanaba.js). Until 21. 12. 2026 they
// lay here as well, a second strip of another width and colour 0.1 m over the ground, through the first.
// Kept open: the road, its verges and barriers (no strip until 0.8 m beyond them).
// Not drawn again: the 27 buildings (def.bld), the land cover, the streams and the lakes (js/world-prelaz.js already draws them).
// Not drawn at all: the shops, the hotel, the money agent and the camp site (no names or signs), the viewpoint (no structure in OSM), the
// wetland's edge (1 % of it within 60 m).
// Assumed: the width (1.2 m: OSM has no width=), the colour of the earth: the red-brown of the pass's own shoulder and cuttings (PL_LOOK.kanaba
// in js/world-prelaz.js), matched to them on screen.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«); OSM's ways moved by the track's own alignment (0.16 m, -0.17 m).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || !World.ext.kanaba) return;
  const A = World.api, { Chunks, rng, vary } = A;
  const ROADS = [   // [width m, colour, [[x, z], ...]] (x east, z south; m from the start)
    [1.2, 1, [[-2253.7, -881.1], [-2245.4, -889.9], [-2242.4, -902.4], [-2238.2, -913.7], [-2217.9, -929.1], [-2206.0, -930.9], [-2191.1, -950.4]]]   // w1281978708
  ];
  const COL = [[0.46, 0.29, 0.19], [0.4, 0.26, 0.17]];   // the side road's packed earth, the path's (darker: worn, not graded)
  function add(out) {
    if (!out || !out.root || !out.matV || !A.vrNear || typeof out.groundH !== 'function') return;
    const ch = new Chunks(512), R = rng(15515), gh = out.groundH;
    // the ground's own normal: the strips shade as the slope they lie on (no flat, sunlit plank of their own)
    const nrm = (x, z) => { const e = 1.5, hx = gh(x + e, z) - gh(x - e, z), hz = gh(x, z + e) - gh(x, z - e), L = Math.hypot(hx, 2 * e, hz); return [-hx / L, 2 * e / L, -hz / L]; };
    const ok = (x, z) => { const n = A.vrNear(x, z); return n.i >= 0 && n.d <= 60 && n.dd >= 0.8; };   // within 60 m of the road, clear of its barriers
    let segs = 0;
    for (const [w, ci, P] of ROADS) {
      for (let k = 0; k + 1 < P.length; k++) {
        const [ax, az] = P[k], [bx, bz] = P[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.5) continue;
        const ux = (bx - ax) / L, uz = (bz - az) / L, px = -uz * w / 2, pz = ux * w / 2, n = Math.max(1, Math.ceil(L / 2));
        for (let j = 0; j < n; j++) {
          const t0 = j / n, t1 = (j + 1) / n, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1;
          if (!ok(x0, z0) || !ok(x1, z1) || !ok((x0 + x1) / 2 + px, (z0 + z1) / 2 + pz) || !ok((x0 + x1) / 2 - px, (z0 + z1) / 2 - pz)) continue;
          const at = (x, z) => [x, gh(x, z) + 0.1, z];   // (on the terrain's own surface, a little above it: no flicker)
          const c = vary(COL[ci], R, 0.03), c2 = vary(COL[ci], R, 0.03), n0 = nrm(x0, z0), n1 = nrm(x1, z1), a = at(x0 - px, z0 - pz);
          ch.get(x0, z0).quadON(a, at(x0 + px, z0 + pz), at(x1 + px, z1 + pz), at(x1 - px, z1 - pz), n0, n0, n1, n1, [(x0 + x1) / 2, a[1] - 5, (z0 + z1) / 2], c, c, c2, c2);
          segs++;
        }
      }
    }
    if (segs) ch.addTo(out.root, out.matV, false, true);
  }
  const base = World.ext.kanaba;
  World.ext.kanaba = (...a) => { const out = base(...a); add(out); return out; };
})();
