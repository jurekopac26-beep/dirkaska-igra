/* Envalira, Andora: the race day by the ice ring (World.ext.envaliraDan, called by evExtra in js/world-envalira.js before it returns).
   After the sources (README, Zasluge): the ice circuit's own snow banks are the barrier (no straw, no steel); spectators stand on the snow
   close behind the banks at the hairpins; races run into the night under the floodlights. Not in the sources and so kept plain: an orange
   plastic snow fence on thin posts behind the banks at the two hairpins (the kind the ski area uses), a few people behind it in ski
   jackets, marshals in orange by their posts, two recovery pick-ups with an orange beacon, a paddock of light vans with covered trailers
   and one-colour canopies in the large car park, portable toilets. No lettering, no emblems, no flags with signs. Everything is static
   scenery in evExtra's chunks (no new material, no new draw call) and stands beyond the snow banks (8.6 m from the ring's middle):
   out of the cars' reach, nothing here collides. Own random stream: evExtra's is not drawn from.
   EVD: the option (docs/vprasanja.md, Decisions 9. 12. 17.35: 'C', full): 'A' (orange fence and two rows at the hairpins), 'B' (red
   ski-area safety nets in place of the orange fence, a few more people along the straight), 'C' (full, in the code: the orange fence and
   two denser rows at the hairpins and along the straight), 'D' (no fences and no spectators: marshals, recovery, paddock). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cone, parkedCar, crowdPut, inPoly, rng } = API;
  const EVD = 'C';

  const WHITE = [0.93, 0.93, 0.92], ORANGE = [1, 0.23, 0.0], NET = [0.86, 0.12, 0.1], POLE = [0.52, 0.53, 0.55], STEEL = [0.66, 0.68, 0.7];
  const HIO = [1, 0.5, 0.08], BEACON = [1, 0.23, 0.0], SNOWTOP = [0.94, 0.95, 0.98];
  const JACKETS = [[0.84, 0.16, 0.14], [0.16, 0.4, 0.84], [0.95, 0.8, 0.16], [0.3, 0.68, 0.9], [0.9, 0.9, 0.9], [0.94, 0.5, 0.16], [0.48, 0.74, 0.36], [0.78, 0.3, 0.6]];
  const VANS = [[0.93, 0.93, 0.91], [0.76, 0.78, 0.8], [0.62, 0.74, 0.86], [0.86, 0.84, 0.78]];   // light paint only
  const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.3, 0.6, 0.85]];   // canopies: one colour each
  const TARP = [[0.56, 0.62, 0.7], [0.66, 0.7, 0.62], [0.7, 0.66, 0.6]], WC = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5]];
  // (the orange a red orange: js/render.js seasonCol snows hues 0.04-0.14 over as soil in Envalira's winter)
  const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

  World.ext.envaliraDan = function (K) {
    const { scen, CR, excluded, keep, gy, ringD, out, foot, inDem, parks, T } = K, R = rng(4417), N = T.N, ds = T.ds || 1, PI = Math.PI;
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const st = { fence: 0, fans: 0, marshals: 0, recov: 0, vans: 0, tents: 0, wc: 0, opt: EVD };
    const pick = (a) => a[Math.floor(R() * a.length)];
    const wrap = (i) => ((i % N) + N) % N;
    // a point d m from the ring's middle on its outside at sample i: position, ground, the ring's direction (rot), the outward unit (ox, oz)
    const at = (i, d) => { i = wrap(i); const sd = out(i), ox = T.nx[i] * sd, oz = T.nz[i] * sd, x = T.px[i] + ox * d, z = T.pz[i] + oz * d;
      return { x, z, y: gy(x, z), rot: Math.atan2(T.tz[i], T.tx[i]), tx: T.tx[i], tz: T.tz[i], ox, oz, i }; };
    const ok = (p, r) => inDem(p.x, p.z) && ringD(p.x, p.z) >= 9.4 + r && !excluded(p.x, p.z);
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // two faces of one flat quad
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, col, [m[0] + n[0], m[1], m[2] + n[1]]); };
    const man = (x, y, z, fx, fz, col, pose) => crowdPut(CR, x, y, z, fx, fz, { col, staff: true, pose }, 1);

    // the two hairpins: the corners that turn the most
    const pins = (T.corners || []).slice().sort((a, b) => b.angle - a.angle).slice(0, 2)
      .map((c) => { const n = wrap(c.i1 - c.i0) + 1; return { a: c.i0, n, mid: wrap(c.i0 + Math.floor(n / 2)) }; });

    // a fence behind the banks along samples a .. a+n at d m: orange plastic mesh 1.2 m (A) or a red net 1.8 m (B) on thin posts
    const fence = (a, n, d, net) => { const H = net ? 1.8 : 1.2, col = net ? NET : ORANGE, step = Math.max(1, Math.round(2.6 / ds)); let q = null;
      for (let k = 0; k <= n; k += step) { const p = at(a + k, d); if (!ok(p, 0.2)) { q = null; continue; }
        P11.trak(() => { const g = scen.get(p.x, p.z); box(g, p.x, p.y - 0.25, p.z, 0.05, H + 0.4, 0.05, p.rot, POLE, null, true);   // P11
        // (the mesh hangs between its posts: the top edge sags 6 cm in the middle, a paler band of doubled mesh runs along it, the lower part
        // stands in the drift; at either end the last field slopes down into the snow instead of stopping as a cut-off board)
        if (q && Math.hypot(p.x - q.x, p.z - q.z) < 4.5) {
          const m = [(p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2], o = [p.ox, p.oz], h0 = k <= step ? 0.3 : H, h1 = k + step > n ? 0.3 : H, hm = (h0 + h1) / 2 - 0.06, b = 0.14, lo = col.map((c, j) => c * 0.72 + [0.2, 0.17, 0.17][j]);
          for (const [s, hs, e, he] of [[[q.x, q.y, q.z], h0, m, hm], [m, hm, [p.x, p.y, p.z], h1]]) {
            dq(g, [s[0], s[1] + 0.06, s[2]], [e[0], e[1] + 0.06, e[2]], [e[0], e[1] + he - b, e[2]], [s[0], s[1] + hs - b, s[2]], lo, o);
            dq(g, [s[0], s[1] + hs - b, s[2]], [e[0], e[1] + he - b, e[2]], [e[0], e[1] + he, e[2]], [s[0], s[1] + hs, s[2]], col, o); } }
        });   // P11
        q = p; st.fence++; }
    };
    // spectators in one or two loose rows behind it, facing the ice; dens: the chance per 1.1 m
    const fans = (a, n, d, rows, dens) => { const step = Math.max(1, Math.round(1.1 / ds));
      for (let k = 0; k <= n; k += step) for (let r = 0; r < rows; r++) { if (R() > dens - r * 0.15) continue;
        const p = at(a + k, d + 0.9 + r * 1.1 + (R() - 0.5) * 0.3); if (!ok(p, 0.3)) continue;
        if (man(p.x, p.y - 0.05, p.z, -p.ox, -p.oz, pick(JACKETS), R() < 0.25 ? 3 : 0)) st.fans++; } };

    if (EVD !== 'D') for (const h of pins) { const a = h.a - Math.round(6 / ds), n = h.n + Math.round(12 / ds);
      fence(a, n, 10.0, EVD === 'B'); fans(a + 2, n - 4, 10.0, 2, EVD === 'A' ? 0.34 : 0.42); }
    if (EVD === 'B' || EVD === 'C') { const i = Math.round(20 / ds); fence(i, Math.round(18 / ds), 10.0, EVD === 'B'); fans(i + 1, Math.round(16 / ds), 10.0, EVD === 'C' ? 2 : 1, 0.4); }

    // the marshals: two in orange by each post (evExtra's huts at 0.22, 0.47, 0.72 of the lap, 12.5 m out), one more at each hairpin
    for (const f of [0.22, 0.47, 0.72]) for (const u of [-3.2, 3.4]) { const i = Math.round(f * N + u / ds), p = at(i, 10.6);
      if (ok(p, 0.3) && man(p.x, p.y - 0.05, p.z, -p.ox, -p.oz, HIO, 0)) st.marshals++; }
    for (const h of pins) { const p = at(h.mid - Math.round(9 / ds), 10.4); if (ok(p, 0.3) && man(p.x, p.y - 0.05, p.z, -p.ox, -p.oz, HIO, 0)) st.marshals++; }

    // two recovery pick-ups beyond the banks, facing along the ring, an orange beacon on the cab; a marshal beside each
    for (const f of [0.36, 0.86]) { let p = null; for (let t = 0; t < 8 && !p; t++) { const q = at(Math.round(f * N + t * 4 / ds), 14.5); if (ok(q, 3)) p = q; }
      if (!p) continue; const g = scen.get(p.x, p.z), y = foot(p.x, p.z, 5, 2, p.rot) + 0.02, c = Math.cos(p.rot), s = Math.sin(p.rot);
      parkedCar(g, p.x, y, p.z, p.rot, pick(VANS), 5);
      box(g, p.x + c * 0.2, y + 1.57, p.z + s * 0.2, 0.2, 0.13, 0.9, p.rot, BEACON, BEACON, true);
      box(g, p.x - c * 2.6, y + 0.5, p.z - s * 2.6, 0.14, 0.14, 0.9, p.rot, STEEL, null, true);   // (the tow bar at its back)
      keep(p.x, p.z, 3.4); st.recov++;
      const m = { x: p.x + p.ox * 2.2 + c * 1.5, z: p.z + p.oz * 2.2 + s * 1.5 }; if (man(m.x, gy(m.x, m.z) - 0.05, m.z, -p.ox, -p.oz, HIO, 0)) st.marshals++; }

    // the paddock in the large car park: light vans with covered trailers in rows, a few canopies, three toilets at its far edge
    const pk = (parks || []).filter((p) => p.length >= 3).sort((a, b) => b.length - a.length)[0];
    if (pk) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pk) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const inside = (x, z, r) => inPoly(pk, x, z) && inPoly(pk, x + r, z) && inPoly(pk, x - r, z) && inPoly(pk, x, z + r) && inPoly(pk, x, z - r);
      const fits = (x, z, r) => inDem(x, z) && inside(x, z, r) && ringD(x, z) > 13 + r && !excluded(x, z);
      const spots = []; for (let x = x0 + 4; x < x1 - 4; x += 9) for (let z = z0 + 4; z < z1 - 4; z += 9) if (fits(x, z, 4.6)) spots.push([x, z, ringD(x, z)]);
      spots.sort((a, b) => a[2] - b[2]);   // (nearest the ring first)
      const rot0 = (x, z) => Math.atan2(K.mz - z, K.mx - x) + PI / 2;   // (the vans across the line to the ring)
      let nv = 0, nt = 0, wc = null;
      for (const [x, z] of spots) {
        if (nv < 6) { const rot = rot0(x, z), c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z), vx = x + c * 2.6, vz = z + s * 2.6, y = foot(vx, vz, 5, 2, rot) + 0.02;
          parkedCar(g, vx, y, vz, rot, pick(VANS), 4);
          const tx = x - c * 2.4, tz = z - s * 2.4, ty = foot(tx, tz, 4, 2, rot), tc = pick(TARP);   // the trailer: a flat deck, a car under a tarp
          box(g, tx, ty + 0.35, tz, 4.0, 0.12, 1.9, rot, STEEL, STEEL, true); box(g, tx, ty, tz, 1.3, 0.36, 1.7, rot, POLE, null, true);
          box(g, tx, ty + 0.47, tz, 3.7, 0.55, 1.75, rot, tc, lite(tc, 1.08), true); box(g, tx - c * 0.2, ty + 1.02, tz - s * 0.2, 1.8, 0.4, 1.5, rot, tc, lite(tc, 1.12), true);
          keep(x, z, 5.2); nv++; st.vans++; continue; }
        if (nt < 3) { const rot = rot0(x, z), c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z), y = foot(x, z, 3, 3, rot) - 0.03, col = TENTS[nt % TENTS.length];
          for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, x + u * c - v * s, y, z + u * s + v * c, 0.06, 2.2, 0.06, rot, POLE, null, true);
          box(g, x, y + 2.1, z, 3.06, 0.3, 3.06, rot, col, null, true); cone(g, x, y + 2.4, z, 2.16, 0.8, 4, col, SNOWTOP, rot + PI / 4);
          for (let k = 0; k < 2; k++) { const u = (R() - 0.5) * 2, v = (R() - 0.5) * 2; if (man(x + u * c - v * s, y, z + u * s + v * c, Math.cos(R() * 6.3), Math.sin(R() * 6.3), pick(JACKETS), 0)) st.fans++; }
          keep(x, z, 2.4); nt++; st.tents++; continue; }
        wc = [x, z]; }
      if (wc) { const [x, z] = wc, rot = rot0(x, z), c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z);
        for (let k = 0; k < 3; k++) { const u = (k - 1) * 1.35, px = x + c * u, pz = z + s * u, y = gy(px, pz) - 0.03, col = WC[k % WC.length];
          box(g, px, y, pz, 1.15, 2.2, 1.15, rot, col, WHITE, true); st.wc++; }
        keep(x, z, 2.6); }
    }
    return st;
  };
})();
