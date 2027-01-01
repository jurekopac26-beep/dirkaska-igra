/* Portobelo only: the race day beside the coast road (World.ext.portobeloDan, called by the builder in js/world-portobelo.js after the crowds and
   before the trees, so the trees keep off what stands here). A road race on an open road in Panama is a closed public road: the police and the
   transit authority close it, so most of the race day is the closure itself (docs/proge/portobelo.md, »Dan dirke«): orange-and-white water-filled
   plastic barriers and cones across the mouth of every side road with a marshal or an officer by them, yellow warning tape (no words) along the
   house fronts of the old town, white pop-up canopies at the start and the finish, a police pick-up (white, a blue band, a light bar) and an
   ambulance (white, a red band) at each end, portable toilets, marshals in orange vests at the bends, and in the town a few people on white plastic
   chairs under umbrellas against the sun and the rain, with a shaved-ice cart and a food stall under a canopy. No lettering, no emblems.
   Three looks (World.pbDanMoznost, docs/vprasanja.md »Portobelo: dan dirke«): 'A' the closure only, 'B' the closure and the town,
   'C' (the default, the user's choice of 23. 12. 2026) as B with fenced spectator points by the fort and at the bends.
   Everything is static scenery in the builder's chunks (no new material, no new draw call of its own) and stands beyond the barrier line, on land
   (never on the bay), off the houses, the fort and the side roads' own ground except the closures: out of the cars' reach, nothing here collides.
   People go into the builder's instanced crowd (staff: shown on every device). Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, clamp, cone, crAt, crowdPut, cyl, nrGround, nrNear, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  World.ext.portobeloDan = function (K) {
    const M = String(World.pbDanMoznost || 'C').toUpperCase(), withTown = M !== 'A', withPoints = M === 'C';
    const R = rng(16840), { scen, CR, excluded, exclPush, seaD, inFort, vHisi, ustja, sStart, sFin } = K, PI = Math.PI;
    const sMax = (T.N - 3) * T.ds, gy = nrGround, dd = (x, z) => nrNear(x, z).dd;
    const WHITE = [0.94, 0.94, 0.92], ORANGE = [0.96, 0.42, 0.08], POLE = [0.55, 0.55, 0.56], STEEL = [0.68, 0.7, 0.72], TAPE = [0.98, 0.84, 0.1];
    const VEST = [1, 0.5, 0.08], VESTY = [0.92, 0.9, 0.16], COP = [0.24, 0.32, 0.52], MEDIC = [0.86, 0.86, 0.88];
    const BLUE = [0.12, 0.3, 0.68], RED = [0.84, 0.12, 0.1];
    const UMB = [[0.86, 0.16, 0.14], [0.16, 0.38, 0.78], [0.96, 0.8, 0.16], [0.2, 0.58, 0.36], [0.95, 0.95, 0.95], [0.94, 0.5, 0.16]];
    const CART = [[0.24, 0.62, 0.78], [0.94, 0.72, 0.2], [0.86, 0.3, 0.42]];
    const FOLK = [[0.92, 0.92, 0.9], [0.86, 0.3, 0.26], [0.3, 0.5, 0.78], [0.96, 0.8, 0.3], [0.4, 0.66, 0.46], [0.94, 0.6, 0.66], [0.6, 0.8, 0.86]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const st = { closures: 0, cones: 0, barriers: 0, tape: 0, canopies: 0, vehicles: 0, toilets: 0, chairs: 0, carts: 0, people: 0 };

    // a point 'ex' beyond the barrier line on 'side' at s (absolute): position, ground, the road's direction (rot) and the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)); if (!q) return null; const o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const land = (x, z, m) => seaD(x, z) < -(m || 1.5) && !inFort(x, z, 3);
    // free ground for a thing of radius r: beyond the barriers by dmin, on land, off the houses, the side roads and the fort, none of ours, level enough
    const free = (p, r, dmin, maxRough) => !!p && dd(p.x, p.z) >= dmin && land(p.x, p.z, r + 1) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.6 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dmin, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dmin, maxRough)) return claim(p, r); } return null; };
    const landSide = (s0, s1) => { let a = 0, b = 0; for (let s = s0; s <= s1; s += 8) { const p = pt(s, 1, 6), q = pt(s, -1, 6); if (p && land(p.x, p.z, 2)) a++; if (q && land(q.x, q.z, 2)) b++; } return a >= b ? 1 : -1; };
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // two faces of one flat quad (n: roughly its normal)
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, yUp) => { if (dd(x, z) < 0.5 || !land(x, z, 0.5) || vHisi(x, z, 0.3)) return false; const ok = crowdPut(CR, x, gy(x, z) + (yUp || 0), z, fx, fz, { col, staff: true, pose: pose == null ? 0 : pose }, 1); if (ok) st.people++; return ok; };
    const marshal = (p, k) => p && man(p.x, p.z, -p.ox, -p.oz, k % 3 === 2 ? VESTY : VEST, 0);
    const officer = (p) => p && man(p.x, p.z, -p.ox, -p.oz, COP, 0);
    const local = (x, z, fx, fz, sit) => man(x, z, fx, fz, pick(FOLK), sit ? 6 : R() < 0.5 ? 0 : 4);
    const trafficCone = P11('stozec_kul', (p) => { if (!p) return; const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.7, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.14, 6, WHITE, WHITE, 0.075); st.cones++; });   // P11
    // a water-filled plastic barrier, 1.8 m x 0.8 m, orange and white in turn; rot along its length
    const barrier = P11('zapora', (x, z, rot, k) => { const g = G(x, z), y = Math.min(gy(x, z), gy(x + Math.cos(rot) * 0.9, z + Math.sin(rot) * 0.9), gy(x - Math.cos(rot) * 0.9, z - Math.sin(rot) * 0.9)) - 0.03, c = k % 2 ? WHITE : ORANGE;   // P11
      box(g, x, y, z, 1.8, 0.5, 0.5, rot, c, null, true); box(g, x, y + 0.5, z, 1.8, 0.32, 0.3, rot, c, lite(c, 1.05), true); st.barriers++; });   // P11
    // yellow warning tape (no words) on thin stakes, 1 m up, from sa to sb at 'ex' beyond the barrier; broken where a stake would stand on a house, the sea or a side road
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3.2) { const p = pt(s, side, ex); if (!p || dd(p.x, p.z) < 0.3 || !land(p.x, p.z, 0.8) || excluded(p.x, p.z) || taken(p.x, p.z, 0.2)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.15, 0.04, p.rot, POLE, null, true);   // P11
        if (a && Math.hypot(p.x - a.x, p.z - a.z) < 4.5) { dq(g, [a.x, a.y + 0.96, a.z], [p.x, p.y + 0.96, p.z], [p.x, p.y + 1.04, p.z], [a.x, a.y + 1.04, a.z], TAPE, [p.ox, p.oz]); st.tape++; }
        });   // P11
        a = p; } };
    const canopy = P11('sotor', (p, col) => {   // a 3 m x 3 m pop-up canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.8, 4, col, lite(col, 1.08), p.rot + PI / 4); st.canopies++;
    });   // P11
    const table = P11('miza_zl', (p, col) => { const g = G(p.x, p.z); box(g, p.x - p.ox * 0.6, p.y - 0.02, p.z - p.oz * 0.6, 1.8, 0.76, 0.7, p.rot, col || WHITE, lite(col || WHITE, 1.04), true); });   // P11
    const chair = P11('stol_kul', (x, z, fx, fz) => { const g = G(x, z), y = gy(x, z) - 0.02, r = Math.atan2(fz, fx);   // a white plastic chair facing (fx, fz)   // P11
      box(g, x, y, z, 0.44, 0.44, 0.44, r, WHITE, null, true); box(g, x - fx * 0.21, y + 0.44, z - fz * 0.21, 0.05, 0.42, 0.44, r, WHITE, null, true); st.chairs++; });   // P11
    const umbrella = P11('soncnik_kul', (x, z, col) => { const g = G(x, z), y = gy(x, z); box(g, x, y - 0.05, z, 0.04, 2.05, 0.04, 0, POLE, null, true); cone(g, x, y + 1.82, z, 1.1, 0.36, 8, col, lite(col, 1.12), 0); });   // P11
    const toilet = P11('wc_kul', (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // portable toilet, the door to the road   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true); st.toilets++; });   // P11
    // the white roof of a service vehicle, over parkedCar()'s own (which is black on some places: its hash); u0..u1 along the car, h its height
    const roof = (g, p, y, rot, u0, u1, h, w) => { const u = (u0 + u1) / 2; box(g, p.x + Math.cos(rot) * u, y + h - 0.03, p.z + Math.sin(rot) * u, u1 - u0, 0.045, w, rot, [0.95, 0.95, 0.94], null, true); };
    const police = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z);   // the police pick-up: white, a blue band along its flanks, a light bar
      parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.92], 5, undefined, true); box(g, p.x, y + 0.74, p.z, 4.95, 0.18, 1.94, rot, BLUE, null, true); roof(g, p, y, rot, -0.32, 0.8, 1.58, 1.5);
      box(g, p.x + Math.cos(rot) * 0.3, y + 1.62, p.z + Math.sin(rot) * 0.3, 0.24, 0.12, 1.2, rot, [0.86, 0.2, 0.18], BLUE, true); st.vehicles++; };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z);   // the ambulance: a white van, a red band, a light bar
      parkedCar(g, p.x, y, p.z, rot, [0.95, 0.95, 0.94], 4, undefined, true); box(g, p.x, y + 0.78, p.z, 4.62, 0.2, 1.94, rot, RED, null, true); roof(g, p, y, rot, -2.26, 1.46, 1.83, 1.5);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.92, 0.92, 0.94], RED, true); st.vehicles++; };
    const cart = P11('miza_kul', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.8) - 0.02, c = pick(CART);   // a shaved-ice cart: a painted box on two wheels, an umbrella over it   // P11
      box(g, p.x, y + 0.35, p.z, 1.3, 0.62, 0.72, p.rot, c, WHITE, true); box(g, p.x, y + 0.97, p.z, 1.32, 0.06, 0.74, p.rot, STEEL, null, true);
      for (const sd of [-1, 1]) cyl(g, p.x + p.ox * 0.4 * sd, y, p.z + p.oz * 0.4 * sd, 0.3, 0.06, 8, [0.3, 0.3, 0.32], null, 0.3);
      umbrella(p.x + p.tx * 0.3, p.z + p.tz * 0.3, pick(UMB)); st.carts++; });   // P11

    /* ---- the groups ---- */
    // a few locals on chairs and standing under an umbrella, facing the road
    const sitters = (p, n) => { if (!p) return; umbrella(p.x, p.z, pick(UMB));
      for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * 0.75 + (R() - 0.5) * 0.15, x = p.x + p.tx * u - p.ox * 0.5, z = p.z + p.tz * u - p.oz * 0.5;
        if (k % 3 !== 2) { chair(x, z, -p.ox, -p.oz); local(x, z, -p.ox, -p.oz, true); } else local(x + p.ox * 0.4, z + p.oz * 0.4, -p.ox, -p.oz, false); } };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (p && dd(p.x, p.z) >= 0.3 && land(p.x, p.z, 0.4) && !excluded(p.x, p.z)) trafficCone(p); } };
    const toilets = (sa, n, side, ex) => { const c = pick([[0.24, 0.5, 0.72], [0.3, 0.58, 0.5]]); for (let k = 0; k < n; k++) { const p = pt(sa + k * 1.32, side, ex); if (free(p, 0.6, 1.5, 0.6)) { claim(p, 0.55); toilet(p, c); } } };
    const canopies = (sa, sb, side, n, cols) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [4.5, 6.5, 8.5], 2.3, 2.6, 0.7); if (!p) break; canopy(p, cols[k % cols.length]); if (withTown && k === 0) table(p, WHITE); s = p.s + 4.4; } };
    const vehicle = (sa, sb, side, f) => { for (const ex of [4.2, 6, 8]) for (let s = sa; s <= sb; s += 3) { const p = pt(s, side, ex); if (free(p, 2.6, 2.4, 0.8)) { claim(p, 2.6); f(p, p.rot + (R() < 0.5 ? PI : 0)); return true; } } return false; };
    // the closure of a side road: a row of barriers across its mouth a little in, cones before them, a marshal or an officer beside
    const closure = (a, b, side, k) => {
      const sm = (a + b) / 2, half = Math.max(2.5, (b - a) / 2 + 0.6), ex = 2.4 + (k % 2) * 0.6;
      for (let u = -half; u <= half + 0.01; u += 1.86) { const p = pt(sm + u, side, ex); if (!p || !land(p.x, p.z, 0.6) || vHisi(p.x, p.z, 0.4) || vHisi(p.x + p.tx * 0.9, p.z + p.tz * 0.9, 0.3) || vHisi(p.x - p.tx * 0.9, p.z - p.tz * 0.9, 0.3)) continue;   // (never into a house beside the mouth)
        barrier(p.x, p.z, p.rot, Math.round((u + half) / 1.86)); }
      for (const u of [-1.4, 1.4]) { const p = pt(sm + u, side, ex - 1.0); if (p && dd(p.x, p.z) >= 0.3 && land(p.x, p.z, 0.4) && !vHisi(p.x, p.z, 0.3)) trafficCone(p); }
      const q = pt(sm + half + 1.6, side, ex - 0.4); if (q && !excluded(q.x, q.z, true)) (k % 3 === 0 ? officer : marshal)(q, k);
      const c = pt(sm, side, ex); if (c) mine.push([c.x, c.z, half]); st.closures++;
    };

    const startLand = landSide(sStart - 90, sStart + 60), finLand = landSide(sFin - 60, Math.min(sMax, sFin + 40));

    /* ---- the start: canopies behind the walls on the land side, the police pick-up and the ambulance, toilets, marshals at the line ---- */
    canopies(sStart - 96, sStart - 20, startLand, withTown ? 3 : 2, [WHITE, BLUE, WHITE]);
    vehicle(sStart - 70, sStart - 20, startLand, police); vehicle(sStart + 20, sStart + 80, startLand, ambulance);
    toilets(sStart - 110, 2, startLand, 4.5);
    for (let k = 0; k < 3; k++) marshal(pt(sStart + 6 + k * 5, startLand, 1.9), k);

    /* ---- the side roads: every mouth closed (the ones past the start's and the finish's walls too) ---- */
    let kc = 0;
    for (const [a, b, side] of (ustja || [])) { if (a < sStart - 120 || b > sMax) continue; closure(a, b, side, kc++); }

    /* ---- the bends: marshals on the outside after the apex of the sharper ones (radius under 55 m), cones before ---- */
    {
      const ds = T.ds, H = (T.corners || []).filter(c => c.sev >= 2 && c.i0 * ds > sStart + 120 && c.i1 * ds < sFin - 80);
      H.forEach((c, k) => { const sa = c.i0 * ds, sb = c.i1 * ds, out = c.dir > 0 ? -1 : 1;
        if (k % 2 === 0) {
          const prost = (s) => [[0, 2.2], [1.4, 2.6]].every(([u, ex]) => { const a = pt(s + u, out, ex); return a && !vHisi(a.x, a.z, 0.8); });
          let sm = sb + 6; for (const u of [0, 3, -3, 6, 9, 12, 15, 18, 21, 24]) if (prost(sb + 6 + u)) { sm = sb + 6 + u; break; }   // (a house at the bend: the nearest free place along it)
          const p = pt(sm, out, 2.2), q = pt(sm + 1.4, out, 2.6); if (p && land(p.x, p.z, 1)) { marshal(p, k); if (withPoints) marshal(q, k + 1); conesRow(sa - 10, 3, out, 0.45, 2.4); } }
        if (withPoints && k % 3 === 1) { const ex = 2.4; tape(sa - 10, sb + 10, out, ex);
          for (let s = sa - 8; s < sb + 8; s += 1.2) { if (R() > 0.32) continue; const p = pt(s, out, ex + 0.9 + R() * 1.2); if (p && land(p.x, p.z, 1) && !excluded(p.x, p.z)) local(p.x, p.z, -p.ox, -p.oz, false); } }
      });
    }

    /* ---- the fort: tape along the slope below it, a marshal at each end; option C: a first-aid canopy ---- */
    for (const q of T.names || []) {
      if (q.n !== 'Trdnjava') continue; const s0 = sStart + q.d;
      for (const side of [-1, 1]) tape(s0 - 60, s0 + 70, side, 0.7);
      marshal(pt(s0 - 64, 1, 1.8), 0); marshal(pt(s0 + 74, -1, 1.8), 1);
      if (withPoints) canopies(s0 - 40, s0 + 60, landSide(s0 - 40, s0 + 60), 1, [WHITE]);
    }

    /* ---- the old town (Staro mesto to Šola): tape along the house fronts both sides; with the town: people on chairs under umbrellas, a
       shaved-ice cart, a food stall under a canopy, an officer at the church ---- */
    {
      const nm = (n, d) => { const q = (T.names || []).find(o => o.n === n); return sStart + (q ? q.d : d); };
      const t0 = nm('Staro mesto', 1820) - 20, t1 = nm('Šola', 2160) + 30;
      for (const side of [-1, 1]) tape(t0, t1, side, 0.55);
      if (withTown) {
        let ns = 0; for (let s = t0 + 8; s < t1 - 8 && ns < 6; s += 24 + R() * 18) { const side = ns % 2 ? -1 : 1; const p = spot(s, s + 12, side, [1.4, 2.0, 2.8], 1.3, 1.0, 0.45); if (p) { sitters(p, 2 + Math.floor(R() * 3)); ns++; } }
        for (let k = 0; k < 2; k++) { const p = spot(t0 + 30 + k * 130, t0 + 110 + k * 130, k ? -1 : 1, [1.6, 2.4, 3.2], 1.0, 1.1, 0.4); if (p) { cart(p); local(p.x + p.tx * 1.1, p.z + p.tz * 1.1, -p.ox, -p.oz, false); } }
        const f = spot(t0 + 60, t1 - 20, 1, [3.5, 5, 6.5], 2.3, 2.6, 0.6) || spot(t0 + 60, t1 - 20, -1, [3.5, 5, 6.5], 2.3, 2.6, 0.6);
        if (f) { canopy(f, pick([[0.2, 0.48, 0.74], [0.86, 0.24, 0.2], WHITE])); table(f, [0.92, 0.9, 0.84]); local(f.x - f.ox * 1.1, f.z - f.oz * 1.1, -f.ox, -f.oz, false); }
        const c = nm('Cerkev', 2030); officer(pt(c + 8, -1, 1.6)); marshal(pt(c - 30, 1, 1.6), 1);
      }
    }

    /* ---- the finish: canopies, the ambulance and the police pick-up past the line, toilets, marshals behind the line, cones at the end ---- */
    {
      const s1 = sFin, top = Math.min(sMax - 4, s1 + 90);
      canopies(s1 + 10, top, finLand, withTown ? 2 : 1, [WHITE, BLUE]);
      vehicle(s1 + 16, top, finLand, ambulance); vehicle(s1 + 20, top, -finLand, police) || vehicle(s1 + 30, top, finLand, police);
      toilets(Math.min(top, s1 + 40), 2, finLand, 4.5);
      for (let k = 0; k < 4; k++) marshal(pt(Math.min(sMax, s1 + 12 + (k % 2) * 1.6), k < 2 ? -finLand : finLand, 1.7 + (k >> 1) * 0.3), k);
      conesRow(s1 + 6, 3, 1, 0.4, 2.4); conesRow(s1 + 6, 3, -1, 0.4, 2.4);
    }
    return Object.assign(st, { moznost: M });
  };
})();
