/* Sakhir, Bahrajn: the race day beside the circuit (World.ext.sakhirDan, called by skExtra in js/world-sakhir.js after the buildings).
   As the reports of the race weekends describe it (sources: docs/proge/sakhir.md, »Dan dirke«): the volunteer marshals in orange overalls at
   every post (fire, recovery and medical crews among them), red fire extinguishers by the posts, white shade canopies against the desert
   sun, red fire-and-rescue pick-ups and a fire tender behind the big corners, white ambulances with a red band, the medical helicopter on
   its pad before Turn 11 (OSM), red and white water-filled barriers and cones by the service gates. Very few spectators (option C: twenty by five canopies behind Turn 1). No
   lettering, no emblems. Everything is static scenery in the builder's chunks (no new material, no new draw call), beyond the barrier
   line and clear of the builder's own posts, towers and trucks (excluded): out of the cars' reach, nothing here collides. The people go
   into the builder's instanced crowd as staff. Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cone, crowdPut, cyl, nrGround, nrNear, nrSlope, parkedCar, rng } = API;

  World.ext.sakhirDan = function (o, opt) {
    const T = API.T, def = T.def, L = T.len, ds = T.ds, R = rng(9811), PI = Math.PI, { scen, exclPush, CR, excluded } = o;
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const V = (opt && opt.v) || 'B', more = V !== 'A', fans = V === 'C';   // (the options shown in #1625: A the marshals only, B as it is, C more)
    const st = { marshals: 0, canopies: 0, fire: 0, amb: 0, heli: 0, water: 0, cones: 0, fans: 0, at: [] };   // (at: where the vehicles and the helicopter stand, for the pictures)
    const WHITE = [0.96, 0.96, 0.95], RED = [0.84, 0.1, 0.1], ORANGE = [0.97, 0.47, 0.08], POLE = [0.62, 0.63, 0.66], GLASS = [0.2, 0.26, 0.33], PAD = [0.5, 0.5, 0.52];
    const PD = def.pit, PSD = PD && PD[0] < 0 ? -1 : 1, sAt = (d) => (((T.startS + d) % L) + L) % L;
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

    // a point 'ex' beyond the barrier line on 'side' at s, 'along' metres along the road: position, ground, heading, outward unit vector
    const pt = (s, side, ex, along) => { const i = T.idx(s), oo = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), a = along || 0;
      const x = T.px[i] + T.nx[i] * oo + T.tx[i] * a, z = T.pz[i] + T.nz[i] * oo + T.tz[i] * a;
      return { x, z, y: nrGround(x, z), rot: T.hd[i], ox: T.nx[i] * side, oz: T.nz[i] * side, tx: T.tx[i], tz: T.tz[i], i }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    // free ground for a thing of radius r: off the road and the run-offs (dd), none of the builder's scenery, none of ours, flat enough
    const free = (p, r, dd) => { const q = nrNear(p.x, p.z); return q.dd >= (dd || 2) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && nrSlope(p.x, p.z) < 0.25; };
    const claim = (p, r, cr) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1); CR.avoid(p.x, p.z, cr == null ? r : cr); return p; };
    const spot = (s, side, exs, alongs, r, dd) => { for (const ex of exs) for (const a of alongs) { const p = pt(s, side, ex, a); if (free(p, r, dd)) return claim(p, r); } return null; };

    /* ---- the pieces ---- */
    const marshal = (x, z, fx, fz) => { if (nrNear(x, z).dd < 0.6) return false; const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col: ORANGE, staff: true, pose: 0 }, 1); if (ok) st.marshals++; return ok; };
    const extinguisher = P11('gasilnik_kul', (x, z) => { const g = scen.get(x, z), y = nrGround(x, z); cyl(g, x, y - 0.02, z, 0.1, 0.56, 6, RED, lite(RED, 0.8)); box(g, x, y + 0.54, z, 0.05, 0.08, 0.05, 0, [0.15, 0.15, 0.16]); });   // P11
    const canopy = P11('sotor', (p) => {   // a white shade canopy, 3 m x 3 m, on four legs   // P11
      const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.05;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.2, 0.06, p.rot, POLE, null, true);
      box(g, p.x, y + 2.15, p.z, 3.06, 0.26, 3.06, p.rot, WHITE, null, true); cone(g, p.x, y + 2.41, p.z, 2.16, 0.7, 4, WHITE, lite(WHITE, 1.02), p.rot + PI / 4); st.canopies++;
    });   // P11
    const firePickup = (p, rot) => {   // fire and rescue: a red pick-up, white band, light bar, the extinguishers on its bed
      const g = scen.get(p.x, p.z), y = p.y + 0.02, c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, RED, 5, undefined, true);
      box(g, p.x, y + 0.74, p.z, 4.92, 0.12, 1.93, rot, WHITE, null, true); box(g, p.x + c * 0.5, y + 1.66, p.z + s * 0.5, 0.22, 0.12, 1.2, rot, [0.9, 0.9, 0.92], [0.95, 0.25, 0.15], true);
      for (const d of [-0.3, 0.3]) cyl(g, p.x - c * 1.5 - s * d, y + 0.9, p.z - s * 1.5 + c * d, 0.13, 0.7, 6, RED, lite(RED, 0.8)); st.fire++; st.at.push(['fire', Math.round(p.x), Math.round(p.z)]);
    };
    const fireTender = (p, rot) => {   // the fire tender: a red cab and body, a white band, a roll-up locker line, the light bar
      const g = scen.get(p.x, p.z), y = p.y, c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.4, -0.9, 2.3]) { const [x, z] = at(d); box(g, x, y, z, 0.95, 0.95, 2.4, rot, [0.12, 0.12, 0.13], null, true); }
      { const [x, z] = at(2.6); box(g, x, y + 0.5, z, 1.9, 2.4, 2.45, rot, RED, lite(RED, 1.05), true); box(g, x + c * 0.7, y + 1.75, z + s * 0.7, 0.55, 0.8, 2.3, rot, GLASS, null, true);
        box(g, x, y + 2.9, z, 0.3, 0.15, 1.6, rot, [0.9, 0.9, 0.92], [0.95, 0.25, 0.15], true); }
      { const [x, z] = at(-1.0); box(g, x, y + 0.6, z, 5.2, 2.5, 2.5, rot, RED, lite(RED, 1.05), true); box(g, x, y + 1.4, z, 5.22, 0.2, 2.52, rot, WHITE, null, true);
        box(g, x, y + 1.75, z, 5.0, 1.1, 2.53, rot, lite(RED, 0.82), null, true); }
      st.fire++; st.at.push(['tender', Math.round(p.x), Math.round(p.z)]);
    };
    const ambulance = (p, rot) => {   // a white van with a red band and a light bar
      const g = scen.get(p.x, p.z), y = p.y + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x, y + 0.95, p.z, 4.62, 0.2, 1.93, rot, RED, null, true); box(g, p.x, y + 2.0, p.z, 0.24, 0.12, 1.2, rot, [0.92, 0.92, 0.94], [0.2, 0.4, 1.0], true); st.amb++; st.at.push(['amb', Math.round(p.x), Math.round(p.z)]);
    };
    const water = P11('voda', (p, k) => { const g = scen.get(p.x, p.z), cc = k % 2 ? WHITE : RED; box(g, p.x, p.y - 0.04, p.z, 1.96, 0.55, 0.5, p.rot, cc, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, cc, lite(cc, 1.05), true); st.water++; });   // P11
    const tcone = P11('stozec_kul', (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); st.cones++; });   // P11
    const pad = (x, y, z, rot, b) => {   // a helipad: a round of concrete with a white rim and an H (y: its top's ground, b: how far down its side goes)
      const g = scen.get(x, z), c = Math.cos(rot), s = Math.sin(rot), at = (d, w) => [x + c * d - s * (w || 0), z + s * d + c * (w || 0)];
      cyl(g, x, y - b, z, 9.1, b + 0.06, 20, [0.95, 0.95, 0.94], WHITE); cyl(g, x, y - b, z, 8.5, b + 0.09, 20, PAD, PAD);
      for (const [a, b, l, w] of [[0, -2.2, 0.9, 6], [0, 2.2, 0.9, 6], [0, 0, 3.5, 0.9]]) { const [px, pz] = at(a, b); box(g, px, y + 0.06, pz, w, 0.04, l, rot, WHITE, null, true); }   // the pad's H
    };
    const helicopter = P11('trdno', (x, y, z, rot) => {   // the medical helicopter (its pad: pad): white, a red band, dark glass, skids, the rotor at rest   // P11
      const g = scen.get(x, z), c = Math.cos(rot), s = Math.sin(rot), at = (d, w) => [x + c * d - s * (w || 0), z + s * d + c * (w || 0)];
      for (const w of [-1.1, 1.1]) { const [px, pz] = at(0.4, w); box(g, px, y + 0.09, pz, 3.6, 0.1, 0.12, rot, [0.3, 0.31, 0.34], null, true); }
      { const [px, pz] = at(0.5); box(g, px, y + 0.5, pz, 4.2, 1.7, 2.0, rot, WHITE, WHITE, true); box(g, px, y + 1.05, pz, 4.22, 0.35, 2.02, rot, RED, null, true);
        const [gx, gz] = at(2.2); box(g, gx, y + 0.75, gz, 0.6, 1.0, 1.7, rot, GLASS, null, true); }
      { const [px, pz] = at(-3.4); box(g, px, y + 1.5, pz, 4.4, 0.45, 0.45, rot, WHITE, null, true); const [fx, fz] = at(-5.4); box(g, fx, y + 1.5, fz, 0.6, 1.2, 0.12, rot, RED, null, true); }
      { const [px, pz] = at(0.3); cyl(g, px, y + 2.2, pz, 0.12, 0.35, 6, [0.3, 0.31, 0.34], [0.3, 0.31, 0.34]);
        for (const a of [0.4, 0.4 + PI / 2]) box(g, px, y + 2.55, pz, 10.5, 0.05, 0.28, rot + a, [0.3, 0.31, 0.34], null, true); }
      st.heli++; st.at.push(['heli', Math.round(x), Math.round(z)]);
    });   // P11

    /* ---- the marshal posts (the builder's: every 360 m, js/world-rbring.js): the crew, the extinguishers, the shade canopy ---- */
    const roomSide = (s) => { let l = 0, r = 0; for (let d = -30; d <= 30; d += 6) { const i = T.idx(s + d); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    for (let d = 200, k = 0; d < L - 480; d += 360, k++) {
      const s = sAt(d), side = k % 2 ? roomSide(s) : -roomSide(s), post = pt(s, side, 2.4);
      if (side === PSD && PD && T.pitAt(s)) continue;
      const fx = -post.ox, fz = -post.oz; st.at.push(['post', Math.round(post.x), Math.round(post.z)]);
      for (const [a, ex] of [[-3.4, 1.5], [3.6, 1.4], [-4.4, 2.6]]) { const q = pt(s, side, ex, a); marshal(q.x, q.z, fx, fz); }
      for (const a of [-3.0, 3.1]) { const q = pt(s, side, 0.7, a); if (nrNear(q.x, q.z).dd >= 0.4) extinguisher(q.x, q.z); }
      if (more) { const c = spot(s, side, [4.6, 6, 9, 11], [7, -7.5, 9], 2.2, 3); if (c) { canopy(c); if (R() < 0.7) marshal(c.x + c.tx * 0.6, c.z + c.tz * 0.6, fx, fz); } }
    }
    if (!more) return st;

    /* ---- the big corners (sev 3): a fire and rescue pick-up after the apex; the fire tender at the first and the last ---- */
    const big = (T.corners || []).filter((c) => c.sev >= 3);
    big.forEach((c, k) => {
      const i1 = c.i1 < c.i0 ? c.i1 + T.N : c.i1, s = ((c.i0 + i1) / 2) * ds + 45, side = c.dir > 0 ? -1 : 1;
      if (side === PSD && PD && T.pitAt(s % L)) return;
      const p = spot(s % L, side, [7, 9.5, 12], [0, 8, -8], 3.2, 3); if (!p) return;
      const rot = p.rot + (R() < 0.5 ? PI : 0);
      if (k === 0 || k === big.length - 1) fireTender(p, rot); else firePickup(p, rot);
      const m = pt(s % L, side, 4.2, 4.5); marshal(m.x, m.z, -p.ox, -p.oz);
    });

    /* ---- the ambulances: two by Turn 1, one by Turn 4 and one by Turn 10; red and white water barriers and cones by their gates ---- */
    (def.turns || []).forEach(([x0, z0], k) => {
      const n = k === 0 ? 2 : k === 3 || k === 9 ? 1 : 0; if (!n) return;
      const i0 = T.nearestIdx(x0, z0), side = T.k[i0] > 0 ? 1 : -1, s = (i0 * ds + 110) % L;   // (the inside of the corner: the run-offs are outside)
      for (let j = 0; j < n; j++) { const p = spot((s + j * 9) % L, side, [9, 12, 15, 17.5, 20], [0, 6, -6], 3.0, 3); if (!p) continue; ambulance(p, p.rot + (j ? PI : 0));
        for (let w = 0; w < 4; w++) { const q = pt((s + j * 9) % L, side, 2.2, -5 + w * 2.05); if (!excluded(q.x, q.z) && nrNear(q.x, q.z).dd >= 0.5) water(q, w); } }
      for (let w = 0; w < 3; w++) { const q = pt(s, side, 1.1, 6 + w * 1.6); if (!excluded(q.x, q.z) && nrNear(q.x, q.z).dd >= 0.3) tcone(q); }
    });

    /* ---- the medical helicopter on one of the two helipads right of the straight before Turn 11 (OSM aeroway=helipad: their centres in the
       game's metres, 3160 and 3185 m after the line, 65 m from the road); the other pad empty ---- */
    let heli = false;
    for (const [x, z] of [[121.9, 234.3], [121, 259.3]]) {
      const p = { x, z, y: nrGround(x, z) }; if (!free(p, 11, 12)) continue;
      let lo = p.y, hi = p.y; for (let q = 0; q < 24; q++) { const r = q < 12 ? 9.1 : 5, y = nrGround(x + Math.cos(q * PI / 6) * r, z + Math.sin(q * PI / 6) * r); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      if (hi - lo > 1.2) continue; p.y = hi + 0.05;   // (level: on the highest ground under it, its side down to the lowest)
      const i = T.nearestIdx(x, z), rot = T.hd[i] + 0.6;   // (nrNear's grid ends before the pads: its i is -1 there)
      claim(p, 11, 10.6); pad(x, p.y, z, rot, p.y - lo + 0.1); if (heli) continue;
      helicopter(x, p.y, z, rot); heli = true; const q = Math.hypot(T.px[i] - x, T.pz[i] - z), ox = (T.px[i] - x) / q, oz = (T.pz[i] - z) / q; marshal(x + ox * 12, z + oz * 12, -ox, -oz);
    }

    /* ---- C: a few more white canopies and people by the fan area behind Turn 1 ---- */
    if (fans && def.turns && def.turns[0]) {
      const i0 = T.nearestIdx(def.turns[0][0], def.turns[0][1]), side = T.k[i0] > 0 ? -1 : 1, s = (i0 * ds + 20) % L;
      for (let j = 0; j < 5; j++) { const p = spot((s + j * 5) % L, side, [22, 26, 30], [0], 2.2, 10); if (!p) continue; canopy(p);
        for (let q = 0; q < 4; q++) { const a = R() * PI * 2, r = 1 + R() * 2.5, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
          if (crowdPut(CR, x, nrGround(x, z), z, -p.ox, -p.oz, { staff: true }, 1)) st.fans++; } }
    }
    return st;
  };
})();
