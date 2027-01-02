/* Tuzla: the race day (World.ext.tuzlaDan, called once from tzExtra in js/world-tuzla.js, before the crowds and the trees keep clear of it).
   From the sources (docs/proge/tuzla.md, OpenStreetMap): the shuttle buses' stops on the service roads outside the circuit, named after the
   stands, the open areas and the car parks ("Açık Alan" 1-3: the general-admission areas on the grassy hills outside Turn 8 and on the
   climb between Turns 2 and 3, where the fans bring their own chairs; "Fan Zone": ~70 m from the start, ~140 m out, behind the main stand),
   the helipads by the paddock. The usual race-day
   kit of a circuit where the sources say nothing (marked so in docs/proge/tuzla.md): marshals in orange overalls with fire extinguishers by
   the posts, an ambulance and a fire engine behind the barrier, grey steel crowd fences, white canopies, portable toilets, feather flags in
   the country's red and white. No lettering, no emblems, no marks of any make.
   Three versions to choose from (?tzdan=A|B|C, the user's choice, docs/slike/tuzla-dan-dirke/; C when none is given: race day = C):
     A  the service: marshal teams by the posts, ambulances and fire engines behind the barrier
     B  A and the fans on the grassy hills (Turn 8, Turns 2-3): groups on folding chairs and blankets, sunshades, a steel fence in front,
        a canopy and portable toilets at the back
     C  B and the fan zone behind the main stand where OSM has it (canopies, food stalls, toilets, feather flags; hidden from the road)
   (No shuttle buses: OSM has 16 of their stops 113-286 m out on the circuit's outer service roads (w179047662, w730457171) and 6 on the
    main road north of it (189-303 m out); js/world-tuzla.js draws both from OSM (tzRoads). The sources do not say where the coaches
    stand or what they look like, so none is drawn.)
   Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands beyond every barrier (nrNear's dd):
   out of the cars' reach, nothing here collides. The people go into the builder's instanced crowd (the marshals as staff, the fans not:
   a small device leaves them out). Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl, nrGround, nrNear, rng } = API;

  const VER = (() => { try { const v = (new URLSearchParams(location.search).get('tzdan') || '').toUpperCase(); if (v === 'A' || v === 'B' || v === 'C') return v; } catch (_) { } return 'C'; })();

  World.ext.tuzlaDan = function (o) {
    const T = API.T, def = T.def, L = T.len, R = rng(9431), { scen, exclPush, excluded, CR } = o, naCesti = o.naCesti || (() => false);
    const st = { ver: VER, marshals: 0, vehicles: 0, canopies: 0, toilets: 0, fences: 0, fans: 0 };
    const PI = Math.PI, sAt = (d) => (((T.startS + d) % L) + L) % L;
    const WHITE = [0.94, 0.94, 0.92], STEEL = [0.66, 0.68, 0.7], POLE = [0.52, 0.52, 0.54], TYRE = [0.2, 0.2, 0.22], GLASS = [0.26, 0.32, 0.38];
    const ORANGE = [1, 0.48, 0.08], RED = [0.84, 0.08, 0.1], TRRED = [0.78, 0.04, 0.12], BLUE = [0.16, 0.38, 0.8];
    const CHAIR = [[0.18, 0.4, 0.75], [0.8, 0.2, 0.16], [0.24, 0.55, 0.36], [0.9, 0.72, 0.2], [0.6, 0.62, 0.66]];
    const SHADE = [[0.95, 0.95, 0.93], [0.8, 0.16, 0.14], [0.2, 0.44, 0.74], [0.95, 0.8, 0.2]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

    // a point 'ex' beyond the barrier on 'side' at lap distance d (from the start line): position, ground, the road's direction (rot), outwards (ox, oz)
    const pt = (d, side, ex) => { const s = sAt(d), q = crAt(s), off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: nrGround(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, d, side, i: q.i }; };
    const beyond = (x, z) => nrNear(x, z).dd;   // metres beyond the nearest barrier of any part of the lap (0 inside one)
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = nrGround(x + r, z), b = nrGround(x - r, z), c = nrGround(x, z + r), e = nrGround(x, z - r); return Math.max(a, b, c, e) - Math.min(a, b, c, e); };
    const free = (p, r, dd, maxRough) => beyond(p.x, p.z) >= dd && !excluded(p.x, p.z) && !naCesti(p.x, p.z, r) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= maxRough;
    const claim = (p, r, keep) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1); if (keep) CR.avoid(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));
    // the first free place of radius r from lap distance da to db on 'side', at the offsets exs
    const spot = (da, db, side, exs, r, dd, maxRough) => { for (let d = da; d <= db; d += 3) for (const ex of exs) { const p = pt(d, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r, true); } return null; };
    const outside = (d) => { const i = T.idx(sAt(d)); return T.k[i] > 0 ? -1 : 1; };   // the outside of the bend at d (as the builder's TV towers)
    const g0 = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const at = (p, rot, u, v) => { const c = Math.cos(rot), s = Math.sin(rot); return [p.x + c * u - s * v, p.z + s * u + c * v]; };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, opt, yUp) => { if (beyond(x, z) < 0.6) return false; const ok = crowdPut(CR, x, nrGround(x, z) + (yUp || 0), z, fx, fz, opt, 1); return ok; };
    const marshal = (x, z, fx, fz, k) => { if (man(x, z, fx, fz, { col: k % 3 === 2 ? WHITE : ORANGE, staff: true, pose: 0 })) st.marshals++; };
    const extinguisher = P11('gasilnik_kul', (x, z) => { const y = nrGround(x, z), g = scen.get(x, z); cyl(g, x, y - 0.02, z, 0.09, 0.58, 6, RED, RED); box(g, x, y + 0.56, z, 0.08, 0.1, 0.08, 0, TYRE, null, true); });   // P11
    const wheels = (g, p, rot, y, xs, hw) => { for (const u of xs) for (const v of [-hw, hw]) { const [x, z] = at(p, rot, u, v); box(g, x, y, z, 0.9, 0.9, 0.3, rot, TYRE, null, true); } };
    const ambulance = (p, rot) => {   // a white van, a red band, the blue light bar
      const y = lowY(p, 1.2) + 0.02, g = g0(p); parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x, y + 0.78, p.z, 4.62, 0.2, 1.94, rot, RED, null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.25, 0.4, 1.0], true); st.vehicles++;
    };
    const fireEngine = (p, rot) => {   // red: the cab, the body with grey lockers, a white band, the light bar
      const g = g0(p), y = lowY(p, 3) + 0.02; wheels(g, p, rot, y, [-2.1, 2.4], 1.05);
      { const [x, z] = at(p, rot, 2.55, 0); box(g, x, y + 0.45, z, 1.9, 2.35, 2.45, rot, RED, lite(RED, 1.1), true); const [wx, wz] = at(p, rot, 3.36, 0); box(g, wx, y + 1.65, wz, 0.3, 0.8, 2.2, rot, GLASS, null, true); }
      { const [x, z] = at(p, rot, -0.85, 0); box(g, x, y + 0.45, z, 4.9, 2.55, 2.5, rot, RED, [0.7, 0.7, 0.72], true); box(g, x, y + 1.0, z, 4.0, 1.3, 2.53, rot, [0.72, 0.73, 0.76], null, true); box(g, x, y + 0.62, z, 4.92, 0.14, 2.52, rot, WHITE, null, true); }
      { const [x, z] = at(p, rot, 2.7, 0); box(g, x, y + 2.8, z, 0.24, 0.13, 1.5, rot, [0.9, 0.9, 0.92], [0.25, 0.4, 1.0], true); }
      st.vehicles++;
    };
    const canopy = P11('sotor', (p, col, sz) => {   // a canopy in one colour on four legs, sz m square   // P11
      const g = g0(p), h = sz / 2 - 0.05, y = lowY(p, h) - 0.03;
      for (const [u, v] of [[-h, -h], [h, -h], [h, h], [-h, h]]) { const [x, z] = at(p, p.rot, u, v); box(g, x, y, z, 0.06, 2.2 + p.y - y, 0.06, p.rot, POLE, null, true); }
      box(g, p.x, p.y + 2.1, p.z, sz + 0.06, 0.28, sz + 0.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, sz * 0.72, sz * 0.27, 4, col, lite(col, 1.08), p.rot + PI / 4); st.canopies++;
    });   // P11
    const stall = P11('trdno', (p) => {   // a food stall: a white booth, its counter and awning towards the road (plain, no lettering)   // P11
      const g = g0(p), r = p.rot, y = lowY(p, 2) - 0.05; box(g, p.x, y, p.z, 4.0, 2.7 + p.y - y, 2.4, r, WHITE, [0.86, 0.86, 0.84], true);
      box(g, p.x - p.ox * 1.3, p.y, p.z - p.oz * 1.3, 3.8, 1.05, 0.35, r, TRRED, null, true); box(g, p.x - p.ox * 1.6, p.y + 2.45, p.z - p.oz * 1.6, 4.3, 0.1, 1.3, r, TRRED, WHITE, true);
    });   // P11
    const toilet = P11('wc_kul', (p, col) => { const g = g0(p), r = Math.atan2(-p.oz, -p.ox), y = lowY(p, 0.6) - 0.03; box(g, p.x, y, p.z, 1.15, 2.25 + p.y - y, 1.15, r, col, WHITE, true); st.toilets++; });   // P11
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = g0(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) box(g, p.x + c * k * 0.3, y + 0.2, p.z + s * k * 0.3, 0.035, 0.86, 0.035, p.rot, STEEL, null, true);
      st.fences++;
    });   // P11
    const steelRow = (da, db, side, ex) => { for (let d = da; d <= db; d += 2.56) { const p = pt(d, side, ex); if (beyond(p.x, p.z) >= 0.8 && !excluded(p.x, p.z) && !naCesti(p.x, p.z, 1) && !taken(p.x, p.z, 0.4)) steelFence(p); } };
    const feather = P11('zastava_kul', (p, col) => {   // a feather flag, ~4 m, one colour   // P11
      const g = g0(p), y = p.y - 0.05, P = (u, h) => [p.x + p.tx * u, y + h, p.z + p.tz * u], n = [p.ox, p.oz];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      for (const sgn of [1, -1]) { const m = [p.x + p.tx * 0.4 - n[0] * sgn, y + 2.4, p.z + p.tz * 0.4 - n[1] * sgn], cc = sgn > 0 ? col : lite(col, 0.86);
        g.quadO(P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2), cc, m); g.quadO(P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18), cc, m); }
    });   // P11
    const chair = P11('stol_kul', (x, z, rot, col) => { const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot);   // a folding chair: the seat, the back   // P11
      box(g, x, y + 0.36, z, 0.48, 0.06, 0.46, rot, col, null, true); box(g, x - c * 0.22, y + 0.36, z - s * 0.22, 0.05, 0.5, 0.46, rot, col, null, true);
      box(g, x, y - 0.02, z, 0.44, 0.38, 0.04, rot, POLE, null, true); });   // P11
    const shade = P11('soncnik_kul', (x, z, col) => { const g = scen.get(x, z), y = nrGround(x, z); box(g, x, y - 0.05, z, 0.04, 2.0, 0.04, 0, POLE, null, true); cone(g, x, y + 1.78, z, 1.2, 0.36, 8, col, lite(col, 1.1), 0); });   // P11
    const blanket = (x, z, rot, col) => box(scen.get(x, z), x, nrGround(x, z) - 0.02, z, 1.8, 0.05, 1.4, rot, col, null, true);

    /* ---- A: the service ---- */
    // marshal teams: two more people in overalls and two extinguishers beside each of the builder's posts (the same places: js/world-rbring.js)
    const PD = def.pit, PSD = PD && PD[0] < 0 ? -1 : 1;
    const roomSide = (s) => { let l = 0, r = 0; for (let d = -30; d <= 30; d += 6) { const i = T.idx(s + d); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    for (let d = 200, k = 0; d < L - 480; d += 360, k++) {
      const s = sAt(d), side = k % 2 ? roomSide(s) : -roomSide(s); if (side === PSD && PD && T.pitAt(s)) continue;
      const p = pt(d, side, 2.4); if (beyond(p.x, p.z) < 1.5) continue;
      for (const [u, w, q] of [[-2.8, 0.6, 0], [-3.7, 1.4, 1]]) { const x = p.x + p.tx * u + p.ox * w, z = p.z + p.tz * u + p.oz * w; marshal(x, z, -p.ox, -p.oz, k + q); }
      for (const u of [2.6, 3.1]) extinguisher(p.x + p.tx * u - p.ox * 0.3, p.z + p.tz * u - p.oz * 0.3);
    }
    // ambulances and fire engines: in the run-off of Turn 1 (by the paddock's helipads, OSM) and of the long left Turn 8 and the fast Turn 12, parked along the road
    for (const [da, db] of [[260, 330], [2420, 2520], [4690, 4760]]) {
      const sd = outside((da + db) / 2), a = spot(da, db, sd, [6, 8, 10], 3, 4, 0.9); if (a) ambulance(a, a.rot + (R() < 0.5 ? PI : 0));
      const f = spot(da + 12, db + 30, sd, [7, 9, 11], 4.2, 4.5, 0.9); if (f) fireEngine(f, f.rot);
    }

    /* ---- B: the fans on the grassy hills (the general-admission areas, OSM's "Açık Alan" stops beyond them on the stands' side: the hill
       outside Turn 8, the climb from Turn 2 to Turn 3) ---- */
    if (VER !== 'A') {
      for (const [da, db, groups] of [[2560, 2840, 22], [760, 930, 12]]) {
        const sd = 1; steelRow(da, db, sd, 2.2);
        for (let k = 0, t = 0; k < groups * 6 && t < groups; k++) {
          const p = pt(da + R() * (db - da), sd, 5 + R() * 22); if (!free(p, 1.7, 4.5, 1.4)) continue; claim(p, 1.7, false); t++;
          const n = 2 + Math.floor(R() * 4), ch = pick(CHAIR), seat = R() < 0.7;
          if (!seat) blanket(p.x, p.z, p.rot + (R() - 0.5), pick(SHADE));
          for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * 0.85, x = p.x + p.tx * u, z = p.z + p.tz * u;
            if (seat) chair(x - p.ox * 0.12, z - p.oz * 0.12, Math.atan2(-p.oz, -p.ox) + PI, ch);
            if (man(x, z, -p.ox, -p.oz, seat ? { pose: 6 } : { pose: R() < 0.5 ? 6 : 0 }, seat ? 0.4 : 0)) st.fans++; }
          if (R() < 0.45) shade(p.x + p.ox * 1.1, p.z + p.oz * 1.1, pick(SHADE));
        }
        { const p = spot(da + 30, db, sd, [30, 34, 38], 2.2, 26, 0.9); if (p) canopy(p, WHITE, 3); }
        { const p = spot(da + 60, db, sd, [32, 36, 40], 3.4, 28, 0.8); if (p) for (let k = -1.5; k <= 1.5; k++) { const q = { x: p.x + p.tx * k * 1.3, z: p.z + p.tz * k * 1.3, ox: p.ox, oz: p.oz }; q.y = nrGround(q.x, q.z); toilet(q, BLUE); } }
      }
    }

    /* ---- C: the fan zone behind the main stand, where OSM has its stop (~70 m from the start, ~140 m from the road) ---- */
    if (VER === 'C') {
      const sd = 1, d0 = 10, d1 = 130, exs = [92, 100, 108, 116];
      let d = d0; for (let k = 0; k < 6; k++) { const p = spot(d, d1, sd, exs, 2.4, 40, 0.8); if (!p) break; canopy(p, k % 3 === 2 ? TRRED : WHITE, 4); d = p.d + 3; }
      d = d0 + 10; for (let k = 0; k < 3; k++) { const p = spot(d, d1, sd, [84, 88], 2.6, 40, 0.7); if (!p) break; stall(p); d = p.d + 6; }
      { const p = spot(d0 + 40, d1, sd, [122, 126], 4.2, 40, 0.6); if (p) for (let k = -2; k <= 2; k++) { const q = { x: p.x + p.tx * k * 1.3, z: p.z + p.tz * k * 1.3, ox: p.ox, oz: p.oz }; q.y = nrGround(q.x, q.z); toilet(q, BLUE); } }
      for (let e = d0, k = 0; e <= d1; e += 14, k++) { const p = pt(e, sd, 80); if (beyond(p.x, p.z) >= 40 && !excluded(p.x, p.z) && !taken(p.x, p.z, 0.4)) feather(p, k % 2 ? WHITE : TRRED); }
      for (let k = 0; k < 30; k++) { const p = pt(d0 + R() * (d1 - d0), sd, 82 + R() * 40); if (free(p, 0.3, 40, 1.2)) { const a = R() * TAU; if (man(p.x, p.z, Math.cos(a), Math.sin(a), { pose: R() < 0.5 ? 0 : 4 })) st.fans++; } }
    }
    World.ext.tuzlaDan.last = st;   // (for the tests and the load measurement)
    return st;
  };
})();
