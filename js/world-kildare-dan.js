/* =====================================================================================================================================
   WORLD — Kildare, Ireland: the race day round the rallycross circuit (dan dirke), World.ext.kildareDan, called once by js/world-kildare.js's
   look (kdExtra) inside the builder's LK.extra, before the builder's crowds and trees (they keep clear of everything here).
   Drawn (by the distance s along the lap from the start line, behind the barrier line on the side given, so it follows the lap if the
   track is changed):
     the service: two ambulances behind the barrier (inside the double right on the gravel after the start, inside the gravel straight), a
       rescue unit (a 4x4 pick-up with its kit) inside the south straight, a marshal in an orange tabard at each corner with an extinguisher
       beside him, the spectators' gate behind the finish straight closed with water-filled barriers and cones, two marshals at it;
     the spectators' banks (option A, C): a steel crowd fence and red and white tape between it and the track on the outside of the gravel
       right after the start, of the west hairpin and of the north hairpin, a few people at each (as few as possible: docs);
     the paddock and the car park (option C): the drivers' vans, motorhomes and car trailers with awnings inside the gravel straight, and a
       spectators' car park in the field outside the south straight.
   Options (MOZNOST below, default C, ?kddan=A|B|C in the address overrides it for the pictures): 'A' the service and three spectators' banks
     (recommended), 'B' the service only, 'C' A with the paddock and the car park.
   Sources (read 9. 12. 2026; no licensed photograph of a race day here was found, so nothing is copied from one): the national authority's
     yearbook 2024, the rallycross circuit's safety requirements (Appendix 105: a fence round the circuit and the paddock that spectators
     cannot sit on with their legs inside, perimeter banks near vertical on the track's side, the gates from the main entrance and the
     paddock manned all the meeting and closed in practice, a rescue unit with the kit of Appendix 108, »desirable to have two ambulances«)
     and the rallycross rules (Appendix 82); the championship's rounds run here since 1982 (en.wikipedia.org, Irish Rallycross
     Championship); orange overalls and tabards the marshals' colour on the neighbouring island's circuits (motorsportuk.org); spectators
     kept at a growing distance from the track and the marshals' posts out of the line of a car leaving it (FIA, temporary venue guidelines).
   Assumed (no source for them): the marshals' orange here, the colours of the ambulances (yellow, a green band), of the rescue unit (red,
     a white band), the water-filled barriers, the tape, the paddock's vans and awnings and where the paddock and the car park are.
   Not drawn: the race control, the medical centre, flags, a commentary box, any lettering, emblem, sponsor or name (docs: Pravna varnost).
   Everything is static scenery in the builder's chunks (no new material, no new draw call where a chunk is already drawn), out of the
   cars' reach beyond the barrier line: nothing here collides; the driving is unchanged. Own random stream: the builder's is not drawn from.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, campLot, cone, crAt, crowdPut, cyl, nrGround, nrNear, nrSlope, parkedCar, rng } = API;

  // 'A' the service and three spectators' banks (recommended), 'B' the service only, 'C' A with the paddock and the car park
  const MOZNOST = (typeof location !== 'undefined' && (/[?&]kddan=([ABC])/.exec(location.search || '') || [])[1]) || 'C';

  World.ext.kildareDan = function (o) {
    const { scen, exclPush, excluded, CR } = o, R = rng(7311), T = API.T, L = T.len, PI = Math.PI, st = { amb: 0, rescue: 0, marshals: 0, banks: 0, paddock: 0, motor: 0, cars: 0, people: 0 };
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.1, 0.08], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], DARK = [0.2, 0.21, 0.23];
    const AMB = [0.93, 0.86, 0.2], AMB2 = [0.1, 0.55, 0.3], HIO = [1, 0.5, 0.08];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.86, 0.84, 0.8], [0.78, 0.66, 0.5], [0.7, 0.24, 0.2]];   // light paint only
    const FANS = [[0.09, 0.61, 0.38], [0.95, 0.95, 0.95], [1.0, 0.53, 0.24], [0.62, 0.74, 0.86], [0.86, 0.3, 0.2], [0.9, 0.78, 0.3]];   // jackets: the flag's green, white and orange first
    const AWN = [[0.92, 0.92, 0.9], [0.3, 0.44, 0.72], [0.86, 0.3, 0.2], [0.95, 0.8, 0.3], [0.62, 0.74, 0.86]];
    const pick = (a) => a[Math.floor(R() * a.length)];

    // a point 'ex' metres beyond the barrier line on 'side' (1 right, -1 left in the direction of the race) at s: position, ground, the road's
    // heading (rot), its direction (tx, tz) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { s = ((s % L) + L) % L; const q = crAt(s), off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: nrGround(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = nrGround(x + r, z), b = nrGround(x - r, z), c = nrGround(x, z + r), d = nrGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // free ground for a thing of radius r: dd metres off every leg of the road beyond its barrier, nothing of the world's own there, none of
    // ours, level enough
    const free = (p, r, dd) => nrNear(p.x, p.z).dd >= dd && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= 0.8 && nrSlope(p.x, p.z) < 0.2;
    const av = [];   // (the builder's crowds keep out of these: given to CR.avoid at the end, after our own people)
    const claim = (p, r, rp) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1.5); av.push([p.x, p.z, rp == null ? r : rp]); return p; };
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));
    // the first free place for a thing of radius r between sa and sb on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd)) return claim(p, r); } return null; };
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const noseIn = (p) => Math.atan2(-p.oz, -p.ox) + (R() - 0.5) * 0.3;   // nose to the track: out in a moment

    /* ---- the pieces ---- */
    const ours = (x, z) => mine.some((m) => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (m[2] + 1.6) ** 2);   // (inside our own keep-out, not the world's)
    const man = (x, z, fx, fz, col, pose) => { if (nrNear(x, z).dd < 1.5 || (excluded(x, z) && !ours(x, z))) return false; const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col, staff: true, pose }, 1); if (ok) st.people++; return ok; };
    const lightBar = (g, x, y, z, rot, c2) => box(g, x, y, z, 0.24, 0.12, 1.2, rot, WHITE, c2, true);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.1, 0.62, 6, RED, DARK); });   // P11
    const marshal = (p) => { if (!man(p.x, p.z, -p.ox, -p.oz, HIO, 0)) return false; extinguisher(pt(p.s + 0.9, p.side, (p.ex || 3) + 0.2)); st.marshals++; return true; };
    const ambulance = (p, rot) => {   // a yellow van, a green band along it, a light bar
      const g = G(p), y = lowY(p, 1.4) + 0.02; parkedCar(g, p.x, y, p.z, rot, AMB, 4, undefined, true);
      box(g, p.x, y + 0.82, p.z, 4.52, 0.2, 1.94, rot, AMB2, null, true); lightBar(g, p.x + Math.cos(rot) * 0.6, y + 1.86, p.z + Math.sin(rot) * 0.6, rot, [0.2, 0.4, 0.9]); st.amb++;
    };
    const rescue = (p, rot) => {   // the rescue unit: a red 4x4 pick-up, a white band, a light bar on the cab, the kit's lockers on the bed
      const g = G(p), y = lowY(p, 1.4) + 0.02, c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, RED, 5, undefined, true);
      box(g, p.x, y + 0.78, p.z, 4.75, 0.16, 1.9, rot, WHITE, null, true); lightBar(g, p.x + c * 0.4, y + 1.62, p.z + s * 0.4, rot, [1, 0.6, 0.1]);
      box(g, p.x - c * 1.5, y + 0.9, p.z - s * 1.5, 1.5, 0.7, 1.7, rot, [0.78, 0.8, 0.82], null, true); st.rescue++;
    };
    const tCone = P11('stozec_kul', (p) => { const g = G(p); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const water = P11('voda', (p, k) => { const g = G(p), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, null, true); });   // a water-filled barrier, red and white in turn   // P11
    const steelFence = P11('zapora', (p) => {   // a crowd fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) box(g, p.x + c * k * 0.3, y + 0.2, p.z + s * k * 0.3, 0.03, 0.86, 0.03, p.rot, STEEL, null, true);
    });   // P11
    // red and white tape on thin posts every 4 m from sa to sb at ex (the strips: short flat boxes in the two colours in turn)
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 4) { const p = pt(s, side, ex); if (nrNear(p.x, p.z).dd < 1 || excluded(p.x, p.z)) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.15, 0.05, p.rot, WHITE, null, true);   // P11
        if (a) { const dx = p.x - a.x, dz = p.z - a.z, len = Math.hypot(dx, dz), r = Math.atan2(dz, dx), y0 = (a.y + p.y) / 2 + 0.92;
          for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4; box(g, a.x + dx * t, y0, a.z + dz * t, len / 4, 0.07, 0.01, r, k % 2 ? WHITE : RED, null, true); } }
        });   // P11
        a = p; } };
    const car = (p, rot, kind, far) => { parkedCar(G(p), p.x, lowY(p, 1.3) + 0.02, p.z, rot, pick(CARS), kind, far); st.cars++; };   // (far: the light form, without bumpers and lamps)
    // a team's pitch in the paddock: a van, an open car trailer beside it and an awning (four posts, a flat roof) between them
    const pitch = (p) => {
      const g = G(p), y = lowY(p, 4) + 0.02, rot = p.rot, c = Math.cos(rot), s = Math.sin(rot), at = (a, b) => [p.x + a * c - b * s, p.z + a * s + b * c];
      { const [x, z] = at(0, -3.2); parkedCar(g, x, y, z, rot, pick(CARS), 4, true); }
      { const [x, z] = at(-0.5, 3.2); box(g, x, y + 0.42, z, 4.6, 0.12, 2.0, rot, STEEL, null, true); box(g, x + c * 2.9, y + 0.42, z + s * 2.9, 1.4, 0.08, 0.1, rot, STEEL, null, true);
        for (const d of [-0.4, 0.4]) { const [wx, wz] = at(-0.5 + d, 3.2); box(g, wx, y, wz, 0.56, 0.56, 2.1, rot, DARK, null, true); } }
      const col = pick(AWN);
      for (const a of [-1.8, 1.8]) for (const b of [-1.6, 1.6]) { const [x, z] = at(a, b); box(g, x, y, z, 0.06, 2.3, 0.06, rot, STEEL, null, true); }
      { const [x, z] = at(0, 0); box(g, x, y + 2.3, z, 3.8, 0.08, 3.4, rot, col, null, true); box(g, x, y, z, 3.2, 0.03, 2.6, rot, [0.4, 0.42, 0.44], null, true); }
      st.paddock++;
    };

    /* ---- the service: by s, the side and what (amb: an ambulance, rescue: the rescue unit) ---- */
    const SERVICE = [[150, 1, 'amb'], [690, 1, 'amb'], [330, 1, 'rescue']];
    for (const [s, side, what] of SERVICE) {
      const p = spot(s - 15, s + 30, side, [6, 8, 10.5], 2.8, 4); if (!p) continue;
      if (what === 'rescue') rescue(p, noseIn(p)); else ambulance(p, noseIn(p));
    }
    // a marshal's post at each corner: one in orange 3 m behind the barrier on the outside, an extinguisher beside him
    for (const [s, side] of [[100, -1], [236, 1], [444, -1], [504, -1], [580, 1], [852, -1], [10, 1]]) {
      for (let k = 0; k < 4; k++) { const p = pt(s + k * 3, side, 3); p.ex = 3; if (marshal(p)) { claim(p, 1.4, 1.2); break; } }
    }
    // the spectators' gate behind the finish straight: water-filled barriers across the way in, cones, two marshals; closed in practice
    { const s = 1090, side = -1;
      for (let k = 0; k < 4; k++) water(pt(s - 3.1 + k * 2.05, side, 5), k);
      for (let k = 0; k < 3; k++) tCone(pt(s - 8 - k * 2.5, side, 4.6));
      for (const d of [-5, 5]) { const p = pt(s + d, side, 6.8); p.ex = 6.8; man(p.x, p.z, p.ox, p.oz, HIO, 0); }
      claim(pt(s, side, 5), 5, 4); }

    /* ---- the spectators' banks (outside the corners): tape 3 m behind the barrier, the crowd fence 4.5 m, a few people behind it ---- */
    if (MOZNOST !== 'B') {
      for (const [s0, len] of [[92, 56], [416, 44], [826, 52]]) {
        const sd = -1; tape(s0 - 6, s0 + len + 6, sd, 3); let n = 0;
        for (let s = s0; s <= s0 + len; s += 2.56) { const p = pt(s, sd, 4.5); if (nrNear(p.x, p.z).dd >= 3 && !excluded(p.x, p.z)) { steelFence(p); n++; } }
        if (!n) continue; st.banks++;
        for (let s = s0 + 6; s <= s0 + len - 4; s += 13) if (R() < 0.6) { const q = pt(s + (R() - 0.5) * 6, sd, 5.6), nm = 1 + (R() < 0.5);
          for (let k = 0; k < nm; k++) man(q.x + q.tx * (k - nm / 2) * 0.9, q.z + q.tz * (k - nm / 2) * 0.9, -q.ox, -q.oz, pick(FANS), 0); }
        claim(pt(s0 + len / 2, sd, 5), 2, 2);
      }
    }

    /* ---- the paddock inside the gravel straight and the car park in the field outside the south straight (option C) ---- */
    if (MOZNOST === 'C') {
      for (let s = 610; s <= 790; s += 9) for (const ex of [16, 28, 40, 52]) { const p = pt(s, 1, ex); if (!free(p, 5, 8)) continue; claim(p, 5, 4.5); pitch(p); }
      for (let s = 610, k = 0; s <= 790; s += 30, k++) for (const ex of [42, 64]) { const p = pt(s, 1, ex); if (!free(p, 7.5, 20)) continue; claim(p, 7.5, 7); campLot(G(p), nrGround, p.x, p.z, p.rot, 'avtodomi', 900 + k); st.motor++; }
      for (let s = 250; s <= 390; s += 3.2) for (const ex of [24, 32, 40]) { const p = pt(s, -1, ex); if (R() < 0.25 || !free(p, 1.6, 18)) continue; claim(p, 1.6, 1.6);
        car(p, Math.atan2(-p.oz, -p.ox) + (ex === 32 ? PI : 0) + (R() - 0.5) * 0.2, R() < 0.4 ? 3 : R() < 0.5 ? 0 : 1, ex > 36); }
    }
    for (const [x, z, r] of av) CR.avoid(x, z, r);
    return st;
  };
})();
