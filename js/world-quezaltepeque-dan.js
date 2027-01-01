/* Quezaltepeque, Salvador: the race day by the circuit (World.ext.quezaltepequeDan, called at the end of qzExtra in js/world-quezaltepeque.js,
   so only on this track). Behind the garages the paddock: one-colour canopies, the teams' pick-ups with open trailers and the race cars on
   them, stacks of tyres, generators; at the pit lane's way in and out cones, water-filled plastic barriers and marshals in hi-vis; an
   ambulance and a fire engine on standby behind the barrier; outside the first corner a short run of steel crowd fences with a few people
   and sun umbrellas behind it; the spectators' cars on the grass left of the main straight, where OSM has the car park. No lettering, no emblems, no names.
   Everything is static scenery in the builder's chunks (one material, no new draw call of its own) and stands beyond the barrier line,
   out of the cars' reach: nothing here collides; the trees and the builder's crowds keep clear of it (exclPush, CR.avoid). The people go
   into the builder's instanced crowd as staff. Own random stream: the builder's is not drawn from.
   The look (docs/vprasanja.md, »Quezaltepeque: dan dirke«): a, as by the sources (default); b, fuller; c, the bare minimum. ?qzdan=b|c
   in the address picks another for the pictures (tools/shot.mjs --q qzdan=b). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, cone, crAt, crowdPut, cyl, rng, nrGround, nrNear, nrSlope, pitRoadAt } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const OPT = (() => { try { const m = /[?&]qzdan=([abc])/.exec(location.search); return m ? m[1] : 'a'; } catch (e) { return 'a'; } })();

  World.ext = World.ext || {};
  World.ext.quezaltepequeDan = function (o) {
    const { scen, exclPush, excluded, CR } = o, R = rng(5153), L = T.len, PI = Math.PI, gy = nrGround, near = nrNear, slope = nrSlope;
    const full = OPT === 'b', bare = OPT === 'c', st = { opt: OPT, vozila: 0, sotori: 0, ljudje: 0, ograje: 0, stozci: 0 };
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], TYRE = [0.17, 0.17, 0.18];
    const HIO = [1, 0.5, 0.08], HIY = [0.95, 0.85, 0.1], RED = [0.8, 0.09, 0.07], GREY = [0.46, 0.48, 0.5];
    const TENTS = full ? [[0.92, 0.92, 0.9], [0.12, 0.34, 0.7], [0.8, 0.16, 0.14], [0.94, 0.76, 0.16], [0.2, 0.52, 0.34], [0.55, 0.57, 0.6]]
      : [[0.92, 0.92, 0.9], [0.8, 0.16, 0.14], [0.36, 0.37, 0.39], [0.92, 0.92, 0.9], [0.8, 0.16, 0.14]];   // canopies, one colour each: on the photos white, red and dark grey
    const RACE = [[0.92, 0.92, 0.9], [0.14, 0.4, 0.82], [0.86, 0.14, 0.12], [0.96, 0.74, 0.12], [0.94, 0.48, 0.1], [0.62, 0.74, 0.86]];   // the race cars: light and bright
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.86, 0.84, 0.8], [0.7, 0.36, 0.3], [0.66, 0.68, 0.7]];   // the spectators' and teams' cars: light paint only
    const SUN = [[0.9, 0.16, 0.12], [0.96, 0.8, 0.14], [0.16, 0.42, 0.86], [0.95, 0.95, 0.95], [0.18, 0.62, 0.34]];
    const FLAGS = [[0.0, 0.28, 0.67], [0.95, 0.95, 0.95], [0.96, 0.8, 0.14], [0.86, 0.14, 0.12]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const sAt = (d) => (((T.startS + d) % L) + L) % L;   // metres from the start line, round the loop

    // a point 'ex' beyond the barrier line on 'side' (+1 right, the pits' side) at d metres from the start line: position, ground, the road's
    // direction (rot) and the outward unit vector (ox, oz)
    const pt = (d, side, ex) => { const q = crAt(sAt(d)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, d, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), e = gy(x, z - r); return Math.max(a, b, c, e) - Math.min(a, b, c, e); };
    const hard = (x, z, r) => excluded(x, z) || pitRoadAt(x, z, r || 1.5);   // a building, a garage, a service road, a stand; the pit lane's junctions
    // free ground for a thing of radius r: off every leg of the circuit by dd, nothing there yet, level enough
    const free = (p, r, dd, maxRough) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z, r) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.6 : maxRough);
    const claim = (p, r, solid) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1); if (solid) CR.avoid(p.x, p.z, r + 0.3); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (da, db, side, exs, r, dd, solid, maxRough) => { for (let d = da; d <= db; d += 3) for (const ex of exs) { const p = pt(d, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r, solid); } return null; };
    const dq = (g, a, b, c, e, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // both faces of one flat quad (n: its normal, roughly)
      g.quadO(a, b, c, e, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, e, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, own) => { if (near(x, z).dd < 0.6 || (own ? pitRoadAt(x, z, 1) : hard(x, z, 1))) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose == null ? 0 : pose }, 1); if (ok) st.ljudje++; return ok; };
    const fan = (x, z, fx, fz) => man(x, z, fx, fz, pick(CR.shirts), R() < 0.15 ? 3 : R() < 0.55 ? 0 : 4);
    const marshal = (p, k) => { for (let e = 0; e < 14; e += 1.5) { const x = p.x + p.ox * e, z = p.z + p.oz * e; if (man(x, z, -p.ox, -p.oz, k % 2 ? HIY : HIO, 0)) return true; } return false; };
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); st.stozci++; });   // P11
    const plastic = P11('voda', (p, k) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); });   // water-filled barrier, red and white in turn   // P11
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const e of [-1.22, 1.22]) { box(g, p.x + c * e, y, p.z + s * e, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * e * 0.8, y, p.z + s * e * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const e = k * 0.3, x0 = p.x + c * (e - 0.02), z0 = p.z + s * (e - 0.02), x1 = p.x + c * (e + 0.02), z1 = p.z + s * (e + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
      st.ograje++;
    });   // P11
    const canopy = P11('sotor', (p, col, rot) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), rot + PI / 4); st.sotori++;
    });   // P11
    const feather = P11('zastava_kul', (p, col) => {   // feather flag, ~4 m, one colour, no lettering   // P11
      const g = G(p.x, p.z), y = p.y - 0.05, n = [p.ox, p.oz], P = (e, h) => [p.x + p.tx * e, y + h, p.z + p.tz * e];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      dq(g, P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2), col, n); dq(g, P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18), col, n);
    });   // P11
    const umbrella = P11('soncnik_kul', (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.04, 2.05, 0.04, 0, POLE, null, true); cone(g, p.x, p.y + 1.82, p.z, 1.15, 0.36, 8, col, lite(col, 1.12), 0); });   // P11
    const tyres = P11('gume', (x, z, rot, n) => {   // a stack of race tyres, n high   // P11
      const g = G(x, z), y = gy(x, z) - 0.02;
      for (let k = 0; k < n; k++) cyl(g, x, y + k * 0.25, z, 0.33, 0.24, 8, TYRE, k === n - 1 ? [0.24, 0.24, 0.25] : TYRE, 0.33);
    });   // P11
    const generator = P11('sod_kul', (x, z, rot) => { const g = G(x, z), y = gy(x, z) - 0.02; box(g, x, y, z, 0.95, 0.62, 0.6, rot, [0.9, 0.72, 0.16], GREY, true); box(g, x, y + 0.62, z, 0.7, 0.06, 0.4, rot, GREY, null, true); });   // P11
    const wheels = (g, x, y, z, rot, len, wid) => { const c = Math.cos(rot), s = Math.sin(rot); for (const a of [-len, len]) for (const b of [-wid, wid]) box(g, x + c * a - s * b, y, z + s * a + c * b, 0.8, 0.8, 0.3, rot, TYRE, null, true); };
    const trailer = (x, z, rot, col) => {   // an open car trailer, the race car on it, its drawbar forwards (along rot)
      const g = G(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot);
      wheels(g, x - c * 0.5, y - 0.05, z - s * 0.5, rot, 0.5, 0.95);
      box(g, x, y + 0.5, z, 5.4, 0.14, 2.05, rot, GREY, [0.38, 0.4, 0.42], true);
      box(g, x + c * 3.2, y + 0.42, z + s * 3.2, 1.2, 0.1, 0.12, rot, GREY, null, true);
      parkedCar(g, x - c * 0.1, y + 0.64, z - s * 0.1, rot, col, 1, undefined, true);
    };
    const team = (p, k) => {   // one team's place: the canopy, the pick-up and its trailer side by side, tyres and a generator under the edge
      const rot = p.rot, c = Math.cos(rot), s = Math.sin(rot), A = (u, v) => [p.x + c * u - s * v * p.side, p.z + s * u + c * v * p.side];   // u along the road, v outwards
      const tcol = TENTS[k % TENTS.length], rcol = RACE[(k * 2 + 1) % RACE.length];
      if (!bare) { const [x, z] = A(-3.4, 0); canopy({ x, z, y: gy(x, z) }, tcol, rot); if (full) { const [x2, z2] = A(-3.4, 3.1); canopy({ x: x2, z: z2, y: gy(x2, z2) }, tcol, rot); } }
      { const [x, z] = A(2.6, 2.2); trailer(x, z, rot + PI / 2 * p.side, rcol); CR.avoid(x, z, 3.2); }
      { const [x, z] = A(2.6, -3.6); const y = gy(x, z); parkedCar(G(x, z), x, y + 0.02, z, rot + PI / 2 * p.side, pick(CARS), R() < 0.7 ? 5 : 3); CR.avoid(x, z, 3); }
      for (let q = 0; q < (bare ? 2 : 4); q++) { const [x, z] = A(-5 + q * 0.75, -1.9); tyres(x, z, rot, 4); }
      { const [x, z] = A(-0.6, 1.4); generator(x, z, rot); }
      if (!bare) for (let q = 0; q < 2; q++) { const [x, z] = A(-3.9 + q * 1.3, 0.4 + q * 0.6); man(x, z, -p.ox, -p.oz, pick([[0.86, 0.86, 0.84], tcol, [0.24, 0.3, 0.46]]), 0, true); }
      st.vozila += 2;
    };
    const truck = (p, rot, kind) => {   // kind 0: the fire engine, red, a white band; 1: the ambulance, white, a red band; a light bar each
      const g = G(p.x, p.z), y = lowY(p, 2) + 0.02, c = Math.cos(rot), s = Math.sin(rot), A = (u) => [p.x + c * u, p.z + s * u];
      if (kind === 1) { parkedCar(g, p.x, y, p.z, rot, [0.94, 0.94, 0.92], 4, undefined, true); box(g, p.x, y + 0.82, p.z, 4.5, 0.18, 1.93, rot, RED, null, true); const [x, z] = A(0.9); box(g, x, y + 1.86, z, 0.22, 0.12, 1.2, rot, [0.9, 0.2, 0.18], [0.3, 0.45, 0.95], true); return; }
      wheels(g, p.x, y - 0.02, p.z, rot, 2.4, 0.95);
      { const [x, z] = A(2.65); box(g, x, y + 0.55, z, 1.9, 2.35, 2.4, rot, RED, lite(RED, 1.05), true); box(g, x + c * 0.55, y + 1.65, z + s * 0.55, 0.82, 0.8, 2.42, rot, [0.26, 0.3, 0.36], null, true); box(g, x, y + 2.9, z, 0.3, 0.14, 1.6, rot, [0.9, 0.2, 0.18], [0.3, 0.45, 0.95], true); }
      { const [x, z] = A(-1.0); box(g, x, y + 0.55, z, 5.2, 2.45, 2.45, rot, RED, [0.6, 0.6, 0.62], true); box(g, x, y + 1.35, z, 5.22, 0.2, 2.47, rot, WHITE, null, true); }
    };
    const chain = (da, db, side, ex) => {   // chain-link fence on green posts, 1.6 m (as along the circuit's pit wall and paths): the mesh as thin wires
      let a = null; const MESH = [0.6, 0.62, 0.62], GP = [0.22, 0.4, 0.28];
      for (let d = da; d <= db + 0.01; d += 2.5) { const p = pt(d, side, ex); if (near(p.x, p.z).dd < ex * 0.6 || hard(p.x, p.z, 1)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.06, 1.75, 0.06, p.rot, GP, null, true);
        if (a) { dq(g, [a.x, a.y + 1.6, a.z], [p.x, p.y + 1.6, p.z], [p.x, p.y + 1.64, p.z], [a.x, a.y + 1.64, a.z], MESH, [p.ox, p.oz]);
          for (let k = 1; k < 10; k++) { const t0 = k / 10, t1 = t0 + 0.008, X = (t) => a.x + (p.x - a.x) * t, Z = (t) => a.z + (p.z - a.z) * t, Y = (t) => a.y + (p.y - a.y) * t;
            dq(g, [X(t0), Y(t0) + 0.05, Z(t0)], [X(t1), Y(t1) + 0.05, Z(t1)], [X(t1), Y(t1) + 1.6, Z(t1)], [X(t0), Y(t0) + 1.6, Z(t0)], MESH, [p.ox, p.oz]); }
          st.ograje++; }
        a = p; }
    };
    const oldTyres = (p, n) => { for (let k = 0; k < n; k++) { const x = p.x + p.tx * k * 0.7, z = p.z + p.tz * k * 0.7; if (!hard(x, z, 0.8)) tyres(x, z, p.rot, 3 + (k & 1)); } };   // old tyres stacked as a marker
    const marker = (x, z) => { const g = G(x, z); cyl(g, x, gy(x, z) - 0.25, z, 0.32, 0.5, 8, TYRE, [0.24, 0.24, 0.25], 0.32); };   // a tyre half in the ground (the car park's rows)

    // the corners from the start line, in order: c.d its middle in metres from the start line, c.out the side of its outside
    const ds = T.ds, CN = (T.corners || []).map(c => { let d = (c.i0 + ((c.i1 - c.i0 + T.N) % T.N) / 2) * ds - T.startS; d = ((d % L) + L) % L; return { c, d, out: c.dir > 0 ? -1 : 1, a: c.i0 * ds - T.startS, b: c.i1 * ds - T.startS }; }).sort((a, b) => a.d - b.d);
    const P = T.def.pit || [13, -250, 180];   // (the pit lane: right of the main straight, its way in and out in metres from the start line)

    /* ---- the paddock behind the garages (the pits' side): the teams' places in one row, a lane in front of them ---- */
    {
      const n = bare ? 4 : full ? 9 : 6;
      let made = 0;
      for (let d = -84; d <= 84 && made < n; d += 3) {
        for (const ex of [34, 38, 42, 46]) { const p = pt(d, 1, ex); if (!free(p, 6.2, 24, 1.2)) continue; claim(p, 6.2, false); team(p, made); made++; d += 12; break; }
      }
      st.ekipe = made;
      const g = spot(-70, 70, 1, [30, 33], 0.6, 22, false, 1.5); if (g) marshal(g, 0);
    }

    /* ---- the pit lane's way in and out: cones along the barrier, plastic barriers, marshals ---- */
    for (const [d0, dir] of [[P[1], -1], [P[2], 1]]) {
      for (let k = 0; k < 6; k++) for (const ex of [0.9, 2, 3.5, 5, 7, 9]) { const p = pt(d0 + dir * (k * 4 - 6), 1, ex); if (near(p.x, p.z).dd >= 0.6 && !hard(p.x, p.z, 1)) { trafficCone(p); break; } }
      if (!bare) { const p = pt(d0 + dir * 16, 1, 1.8); if (near(p.x, p.z).dd >= 1 && !taken(p.x, p.z, 1.5)) { claim(p, 1.2, true); oldTyres(p, 3); } }
      if (full) for (let k = 0; k < 4; k++) { const p = pt(d0 + dir * (22 + k * 2.05), 1, 1.6); if (near(p.x, p.z).dd >= 0.9 && !hard(p.x, p.z, 1.2) && !taken(p.x, p.z, 1)) { claim(p, 1, true); plastic(p, k); } }
      for (let k = 0; k < 2; k++) marshal(pt(d0 + dir * (4 + k * 3), 1, 2.4 + k * 0.6), k);
    }

    /* ---- on standby: the fire engine and the ambulance behind the barrier, after the pits' way out and outside the first corner ---- */
    {
      const T1 = CN.find(c => c.d > 60) || CN[0];
      const f = full && spot(P[2] + 40, P[2] + 140, 1, [7, 9, 11, 13], 4.4, 6, true, 1.0) || (T1 && spot(T1.a - 60, T1.b + 30, T1.out, [8, 10, 12], 4.4, 6, true, 1.0));
      if (f) { truck(f, f.rot, 0); st.vozila++; marshal(pt(f.d + 4, f.side, 5), 1); }
      const a = T1 && (spot(T1.b + 10, T1.b + 80, T1.out, [7, 9, 11], 3, 5, true, 0.9) || spot(T1.a - 70, T1.a - 10, T1.out, [7, 9, 11], 3, 5, true, 0.9));
      if (a) { truck(a, a.rot + (R() < 0.5 ? PI : 0), 1); st.vozila++; }
      if (!bare) { const b = CN.length > 6 ? spot(CN[6].a - 50, CN[6].b + 50, CN[6].out, [8, 10, 12], 3, 5, true, 0.9) : null; if (b) { truck(b, b.rot, 1); st.vozila++; } }
    }

    /* ---- outside the first corner (and in b, the hairpin by the far stand): steel fences, a few people behind them, sun umbrellas ---- */
    if (!bare) {
      const spots = [CN.find(c => c.d > 60)];
      if (full) { const far = CN.filter(c => c.c.sev >= 2).sort((a, b) => Math.abs(a.d - 2420) - Math.abs(b.d - 2420))[0]; if (far && far !== spots[0]) spots.push(far); }
      for (const C of spots) {
        if (!C) continue;
        const ex = 3.2, n = full ? 14 : 10, d0 = C.d - n * 1.28;
        if (full) { for (let k = 0; k < n; k++) { const p = pt(d0 + k * 2.56, C.out, ex); if (near(p.x, p.z).dd >= 2.6 && !hard(p.x, p.z, 1.3) && slope(p.x, p.z) < 0.5) steelFence(p); } }
        else chain(d0, d0 + n * 2.56, C.out, ex);
        let people = 0; const want = full ? 22 : 12;
        for (let t = 0; t < want * 5 && people < want; t++) { const p = pt(d0 + R() * n * 2.56, C.out, ex + 1.1 + R() * 2.6); if (taken(p.x, p.z, 0.3) || slope(p.x, p.z) > 0.6) continue; if (fan(p.x, p.z, -p.ox, -p.oz)) people++; }
        for (let k = 0; k < (full ? 4 : 3); k++) { const p = spot(d0 + k * n * 0.8, d0 + (k + 1) * n * 0.8, C.out, [ex + 2.2, ex + 3.4], 0.4, 4, false, 0.8); if (p) umbrella(p, SUN[(k + (C === spots[0] ? 0 : 2)) % SUN.length]); }
        if (full) for (let k = 0; k < 4; k++) { const p = pt(d0 + 3 + k * n * 0.62, C.out, ex - 0.6); if (near(p.x, p.z).dd >= 2 && !hard(p.x, p.z, 1)) feather(p, FLAGS[k % FLAGS.length]); }
        marshal(pt(C.b + 6, C.out, 2.2), 0);
      }
    }

    /* ---- the spectators' cars left of the main straight, below the unpaved access road, around the point where OSM has the car park (n1543738870, amenity=parking, parking=surface: a point
       without an extent, so how many cars and how they stand is an assumption); two rows on the grass, nose to the road, every car tilted with the bank. (They used to stand at d 330-470, on what
       OSM maps as bare lava.) The second car park (n1543738889) lies behind the main grandstand, out of the camera's sight: no cars there. ---- */
    if (!bare) {
      const n = full ? 40 : 24, PK = [-124, 33], E = 1.5; let m = 0;   // PK: OSM's point, metres from the start line; the first row's distance from the road's axis
      const at = (d, o) => pt(d, -1, o - crAt(sAt(d)).bl);
      const lean = (g, p) => { const h = Object.create(g), gx = (gy(p.x + E, p.z) - gy(p.x - E, p.z)) / (2 * E), gz = (gy(p.x, p.z + E) - gy(p.x, p.z - E)) / (2 * E);
        const t = (q) => [q[0], q[1] + (q[0] - p.x) * gx + (q[2] - p.z) * gz, q[2]];   // a shear along the bank: all four wheels stand on it
        h.tri = (a, b, c, ...r) => g.tri(t(a), t(b), t(c), ...r); h.triN = (a, b, c, ...r) => g.triN(t(a), t(b), t(c), ...r); return h; };
      const W = full ? 14 : 12;   // cars in a row
      for (let r = 0; r < 4 && m < n; r++) for (let k = 0; k < W && m < n; k++) {
        const p = at(PK[0] + (k - (W - 1) / 2) * 2.9, PK[1] + r * 7.2); if (!free(p, 1.4, 10, 1.1)) continue; claim(p, 1.4, true);
        parkedCar(lean(G(p.x, p.z), p), p.x, p.y + 0.03, p.z, Math.atan2(-p.oz, -p.ox) + (R() - 0.5) * 0.12, pick(CARS), Math.floor(R() * 4)); m++;
      }
      st.parkirisce = m; st.vozila += m;
      const d0 = PK[0] - W * 1.45 - 1, d1 = PK[0] + W * 1.45 + 1, F0 = PK[1] - 4.2;   // the front: half-buried tyres, yellow tape between posts
      for (let d = d0; d <= d1; d += 6) { const p = at(d, F0); if (near(p.x, p.z).dd >= 9 && !hard(p.x, p.z, 1) && !taken(p.x, p.z, 0.6)) marker(p.x, p.z); }
      { let a = null; for (let d = d0; d <= d1 + 0.1; d += 4.5) { const p = at(d, F0); if (near(p.x, p.z).dd < 9 || hard(p.x, p.z, 1) || taken(p.x, p.z, 0.4)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.05, 0.7, 0.05, 0, POLE, null, true);
        if (a) dq(g, [a.x, a.y + 0.55, a.z], [p.x, p.y + 0.55, p.z], [p.x, p.y + 0.62, p.z], [a.x, a.y + 0.62, a.z], [0.96, 0.84, 0.12], [p.ox, p.oz]);
        a = p; } }
    }
    return st;
  };
})();
