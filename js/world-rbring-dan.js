/* Štajerska, Austria only: the race day beside the circuit (World.ext.rbringDan, called by buildRbring in js/world-rbring.js after the props,
   only for the theme 'rbring', not for Bathurst, Rio or Crystal Palace, which share that builder). The circuit has its stands, marshal huts,
   TV towers, recovery trucks, stalls and camps already; here only what stands there on top of them on a race day, by sources
   (docs/proge/rbring-raziskava.md, »Dan dirke«): marshals in orange overalls at the marshal posts with a fire extinguisher and sacks of oil
   binder, red fire engines and white ambulances with a red band behind the barrier at the turns without a recovery truck, and (option c)
   white-and-green flags over the spectators on the grass. No lettering, no emblems. Everything is static scenery in the builder's chunks
   (no new material, no new draw call) and stands behind the barrier line, out of the cars' reach: nothing here collides. The people go into
   the builder's instanced crowd as staff. Own random stream: the builder's is not drawn from.
   The option (Odločitve, docs/vprasanja.md): World.rbringDanOpt or the address's ?dan=a|b|c (screenshots: tools/shot.mjs --q dan=a);
   b, the one closest to the sources, by default. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cyl, parkedCar, crowdPut, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const OPT = () => { let o = World.rbringDanOpt; try { o = o || new URLSearchParams(location.search).get('dan'); } catch (_) { /* no address */ }
    return o === 'a' || o === 'c' ? o : 'b'; };

  World.ext.rbringDan = function (K) {
    const R = rng(6871), opt = OPT(), { def, ds, scen, CR, onSide, nrGround: gy, nrSlope, excluded, exclPush, posts, PSD, PD } = K;
    const ORANGE = [1, 0.45, 0.08], RED = [0.84, 0.08, 0.07], WHITE = [0.95, 0.95, 0.94], BAG = [0.9, 0.89, 0.84], POLE = [0.6, 0.6, 0.62];
    const DARK = [0.22, 0.23, 0.25], GLASS = [0.2, 0.24, 0.3], BLUE = [0.2, 0.4, 1.0], STRAW = [0.7, 0.58, 0.32];
    const st = { marshals: 0, kit: 0, vehicles: 0, flags: 0 };

    /* ---- the marshal posts: two marshals in orange each side of the hut, an extinguisher on its stand, sacks of oil binder and a broom ---- */
    for (const p of posts) {
      const { s, side } = p, i = T.idx(s), tx = T.tx[i], tz = T.tz[i], fx = -T.nx[i] * side, fz = -T.nz[i] * side, hd = T.hd[i];
      const at = (a, o) => { const [x, z] = onSide(s + a, side, o); return [x, z, gy(x, z)]; };
      const [hx, hz] = onSide(s, side, 2.4);   // (from the hut's middle along the road: its own 2.5 m keep-out circle stays clear)
      for (const a of [-3.2, 3.3]) { const x = hx + tx * a, z = hz + tz * a, y = gy(x, z); if (crowdPut(CR, x, y, z, fx + tx * (a > 0 ? -0.3 : 0.3), fz + tz * (a > 0 ? -0.3 : 0.3), { col: ORANGE, staff: true, pose: 0 }, 1)) st.marshals++; }
      { const [x, z, y] = at(-4.3, 2.0), g = scen.get(x, z);   // the extinguisher on its stand: a red bottle, a grey frame
        box(g, x, y - 0.05, z, 0.5, 0.08, 0.4, hd, POLE, null, true); box(g, x - fx * 0.2, y, z - fz * 0.2, 0.06, 1.0, 0.06, hd, POLE, null, true);
        cyl(g, x, y + 0.03, z, 0.13, 0.62, 6, RED, [0.15, 0.15, 0.16]); cyl(g, x, y + 0.65, z, 0.04, 0.1, 4, DARK, DARK); }
      { const [x, z, y] = at(4.4, 2.9), g = scen.get(x, z);   // three sacks of oil binder, the broom leaning on them
        for (let k = 0; k < 3; k++) box(g, x + tx * (k - 1) * 0.52, y - 0.04, z + tz * (k - 1) * 0.52, 0.48, 0.3 + R() * 0.06, 0.36, hd + (R() - 0.5) * 0.3, BAG, WHITE, true);
        box(g, x + fx * 0.3 + tx * 0.9, y - 0.02, z + fz * 0.3 + tz * 0.9, 0.08, 0.22, 0.42, hd, STRAW, null, true);
        box(g, x + fx * 0.3 + tx * 0.9, y + 0.15, z + fz * 0.3 + tz * 0.9, 0.04, 1.35, 0.04, hd, [0.55, 0.4, 0.24], null, true); }
      st.kit++;
    }

    /* ---- the fire brigade and the ambulances: behind the barrier after the turns that have no recovery truck (2, 6, 9) ---- */
    const fireTruck = (g, x, y, z, hd) => {   // a red fire engine: cab, crew room, body with its shutters, a white band, blue lights
      const c = Math.cos(hd), s = Math.sin(hd), P = (a) => [x + c * a, z + s * a];
      for (const a of [-2.4, -0.9, 2.5]) { const [px, pz] = P(a); box(g, px, y, pz, 1.0, 0.95, 2.3, hd, [0.14, 0.14, 0.15], null, true); }
      { const [px, pz] = P(2.4); box(g, px, y + 0.55, pz, 2.2, 2.4, 2.45, hd, RED, WHITE, true); const [gx, gz] = P(3.5); box(g, gx, y + 1.6, gz, 0.06, 0.9, 2.2, hd, GLASS, null, true);
        box(g, px, y + 2.95, pz, 0.35, 0.16, 1.6, hd, BLUE, BLUE, true); }
      { const [px, pz] = P(-1.4); box(g, px, y + 0.55, pz, 5.2, 2.55, 2.5, hd, RED, [0.7, 0.7, 0.72], true); box(g, px, y + 1.35, pz, 5.22, 0.18, 2.52, hd, WHITE, null, true);
        for (const q of [-1.7, 0, 1.7]) { const [qx, qz] = P(-1.4 + q); box(g, qx, y + 1.6, qz, 1.5, 1.3, 2.54, hd, [0.74, 0.74, 0.76], null, true); } }
    };
    const ambulance = (g, x, y, z, hd) => {   // a white ambulance van, a red band, blue lights on the roof
      parkedCar(g, x, y, z, hd, WHITE, 4, undefined, true);
      box(g, x, y + 0.78, z, 4.62, 0.2, 1.94, hd, RED, null, true); box(g, x, y + 1.86, z, 0.22, 0.13, 1.2, hd, BLUE, BLUE, true);
    };
    const free = (x, z, r) => !excluded(x, z) && nrSlope(x, z) < 0.3 && K.nrNear(x, z).dd > r;
    let nV = 0;
    if (opt !== 'a') [1, 5, 8].forEach((k) => {
      const tc = def.turns && def.turns[k]; if (!tc) return;
      const i0 = T.nearestIdx(tc[0], tc[1]), out = T.k[i0] > 0 ? -1 : 1;   // (the outside first; where its run-off and gravel keep it clear, the inside)
      for (const side of [out, -out]) for (const o of [6.5, 8, 10, 13, 16, 20]) for (let a = 40; a <= 130; a += 6) {
        const s = i0 * ds + a, i = T.idx(s); if (side === PSD && PD && T.pitAt(s)) continue;
        const hd = T.hd[i], c = Math.cos(hd), sn = Math.sin(hd), [x, z] = onSide(s, side, o), [x2, z2] = onSide(s - 9, side, o);
        if (!free(x, z, o - 1.5) || !free(x + c * 4, z + sn * 4, o - 1.5) || !free(x - c * 4, z - sn * 4, o - 1.5) || !free(x2, z2, o - 1.5)) continue;
        fireTruck(scen.get(x, z), x, gy(x, z) + 0.02, z, hd); ambulance(scen.get(x2, z2), x2, gy(x2, z2) + 0.02, z2, hd);
        exclPush(x - c * 4, z - sn * 4, 8); CR.avoid(x, z, 5); CR.avoid(x2, z2, 3.6); nV += 2;
        return;
      }
    });
    st.vehicles = nV;

    /* ---- option c: white-and-green flags on poles over the spectators on the grass (between the stalls) ---- */
    if (opt === 'c') for (const [a, b, sd] of def.ga || []) for (let d = a + 82; d < b - 30; d += 85) {
      const sd2 = sd, sAbs = (((T.startS + d) % T.len) + T.len) % T.len, i = T.idx(sAbs), [x, z] = onSide(sAbs, sd2, 26), y = gy(x, z);
      if (excluded(x, z) || nrSlope(x, z) > 0.5) continue;
      cyl(scen.get(x, z), x, y - 0.2, z, 0.06, 6.4, 5, POLE); API.flags.add(x, y + 6, z, T.hd[i], [[0.96, 0.96, 0.95], [0.1, 0.52, 0.24]], 1.8, 1.2);
      exclPush(x, z, 1.5); CR.avoid(x, z, 0.8); st.flags++;
    }
    return st;
  };
})();
