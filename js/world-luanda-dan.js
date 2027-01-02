/* =====================================================================================================================================
   WORLD — Luanda, Angola: the race day on the closed seafront road (dan dirke), World.ext.luandaDan, called once by js/world-luanda.js
   after its buildings, start banners and flags, before its spectators and trees (they keep clear of what is put down here).
   Drawn (by the distance along the road from the start line, from the finish, or from a named place of T.names, so it follows the road when
   it is lengthened, #1689), behind the barrier line on the land side only (never on the promenade's sea wall, never in a side road):
     the service (all options): the police's white SUV with a blue band and a light bar at the road's closures (behind the start, beyond the
       finish, at the roundabout and on the Marginal), a white ambulance van with a red band at the start, under the hill, at the fortress
       and at the finish, marshals in orange and yellow vests at their posts with a fire extinguisher;
     B (recommended): A, white canopies for the timekeepers and the crews just past the start line, a red fire engine across from them,
       orange and white water-filled barriers and the police's motorbikes at the roundabout, red and white tape where people may stand,
       a marshal's post every ~350 m between;
     C: B, temporary steel bleachers by the bay and on the Marginal with a few seated spectators behind a steel crowd fence (as the city's
       carnival puts them along the Marginal), vendors' umbrellas.
   Sources (read 9. 12. 2026; no licensed photograph of a race day here was found, so nothing is copied from one; docs/proge/luanda-dan-dirke.md):
     the 1960s street circuit round the fortress with the Marginal as its straight (racingarchives.org, racingsportscars.com); Luanda closes
     the city's roads for the street runs on the Marginal (angop.ao 2024, allafrica.com 2024); temporary bleachers along the Marginal for the
     carnival, room for about 10 000 people on the new Marginal (verangola.net 2025, sanjuandailystar.com); the police's patrol SUVs (2020)
     and patrol motorbikes (verangola.net 2025), the police's flag light and dark blue (flagspot.net); a motor show in the city in an
     improvised space »with security« (verangola.net 2018).
   Assumed (no source for them): the colours of the police SUVs (white, a blue band) and of the ambulances (white, a red band), the fire
     engine, the marshals' vests, the water-filled barriers, the canopies, the tape and the bleachers' shape (generic street-race practice).
   Not drawn: any lettering, emblem, sponsor or name (docs: Pravna varnost), the 1960s straw bales.
   Everything is static scenery in the builder's chunks (no new material, no new draw call where a chunk is already drawn), out of the
   cars' reach beyond the barrier line: nothing here collides; the driving is unchanged. The people go into the builder's crowd as staff
   (the spectators of C as fans). Own random stream: the builder's is not drawn from.
   On by default as C (LD_ON, after the »ok«); ?dan=A|B|C shows one for the pictures, ?dan=0 none.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, nrGround, nrNear, nrSlope, parkedCar, rng } = API;

  const LD_ON = true, LD_DEF = 'C';   // (the full option C, default after the »ok«)
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return LD_ON ? LD_DEF : null;
  };

  World.ext.luandaDan = function (o) {
    const O = option(); if (!O) return null;
    const { T, scen, exclPush, excluded, inSR, seaD, inFort, CR, sStart, sFin } = o, B = O !== 'A', C = O === 'C', R = rng(7311), PI = Math.PI;
    const st = { option: O, police: 0, amb: 0, fire: 0, bikes: 0, canopies: 0, bleachers: 0, staff: 0, fans: 0, where: [] };   // (where: [what, metres from the start line] of the vehicles, canopies and bleachers)
    const sMax = (T.N - 3) * T.ds;
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.12, 0.1], PBLUE = [0.12, 0.3, 0.72], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.64, 0.66, 0.68];
    const DARK = [0.22, 0.22, 0.24], GLASS = [0.26, 0.32, 0.38], HIO = [1, 0.5, 0.08], HIY = [0.95, 0.86, 0.12];
    const FANS = [[0.84, 0.16, 0.14], [0.95, 0.95, 0.93], [0.95, 0.76, 0.16], [0.36, 0.56, 0.82], [0.9, 0.5, 0.3], [0.5, 0.7, 0.4]];
    const UMB = [[0.9, 0.2, 0.16], [0.95, 0.78, 0.2], [0.94, 0.94, 0.92], [0.2, 0.44, 0.74]];   // the vendors' umbrellas: one colour each, no print
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const pick = (a) => a[Math.floor(R() * a.length)];

    // a point 'ex' metres beyond the barrier line on 'side' (1 right, -1 left in the direction of the race) at s (an open road: clamped)
    const pt = (s, side, ex) => { s = clamp(s, 2, sMax); const q = crAt(s), off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: nrGround(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const ours = (x, z) => mine.some((m) => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (m[2] + 1.6) ** 2);
    const rough = (x, z, r) => { const a = nrGround(x + r, z), b = nrGround(x - r, z), c = nrGround(x, z + r), d = nrGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // dry land, out of the side roads and the fortress, off every leg of the road by dd beyond its barrier
    const land = (x, z, r) => seaD(x, z) < -2 - r && !inSR(x, z, r) && !inFort(x, z, r + 2);
    const free = (p, r, dd) => nrNear(p.x, p.z).dd >= dd && land(p.x, p.z, r) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= 0.8 && nrSlope(p.x, p.z) < 0.22;
    const av = [];   // (the builder's crowds keep out of these: given to CR.avoid at the end, after our own people)
    const claim = (p, r, rp) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1.2); av.push([p.x, p.z, rp == null ? r : rp]); return p; };
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));
    // the first free place for a thing of radius r between sa and sb on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd)) return claim(p, r); } return null; };
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    // the land side at s: the side whose ground beyond the barrier is farther from the sea (the promenade's sea wall stays bare)
    const landSide = (s) => { const a = pt(s, 1, 4), b = pt(s, -1, 4); return seaD(a.x, a.z) <= seaD(b.x, b.z) ? 1 : -1; };
    const at = (name) => { const q = (T.names || []).find((n) => n.n === name); return q ? sStart + q.d : null; };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, fan) => { if (nrNear(x, z).dd < 1.2 || !land(x, z, 0) || (excluded(x, z) && !ours(x, z))) return false;
      const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col, staff: !fan, pose: pose || 0 }, 1); if (ok) st[fan ? 'fans' : 'staff']++; return ok; };
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, STEEL, null, true); });   // P11
    const post = (s, side, k, ext) => { const p = pt(s, side, 1.8); if (!man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, k % 3 === 2 ? HIY : HIO, 0)) return false;
      if (ext) { const q = pt(s + 1, side, 1.4); if (nrNear(q.x, q.z).dd >= 0.8 && land(q.x, q.z, 0) && !excluded(q.x, q.z)) extinguisher(q); } return true; };
    // the police's SUV: white, a blue band along its sides, the light bar over the cab (blue and red); no emblem, no lettering
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.3) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, p.x, y, p.z, rot, WHITE, 3, undefined, true); box(g, p.x, y + 0.62, p.z, 4.42, 0.14, 1.92, rot, PBLUE, null, true);
      box(g, p.x - c * 0.1 + s * 0.3, y + 1.62, p.z - s * 0.1 - c * 0.3, 0.2, 0.11, 0.55, rot, PBLUE, [0.3, 0.5, 1], true);
      box(g, p.x - c * 0.1 - s * 0.3, y + 1.62, p.z - s * 0.1 + c * 0.3, 0.2, 0.11, 0.55, rot, RED, [1, 0.35, 0.3], true); st.police++; };
    // the ambulance: a white van, a red band, a light bar; no emblem
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.3) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x, y + 0.82, p.z, 4.62, 0.2, 1.93, rot, RED, null, true); box(g, p.x, y + 1.86, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [1, 0.4, 0.35], true); st.amb++; };
    const fireEngine = (p, rot) => {   // a red fire engine: a cab, the body with its lockers, a white band, a light bar, the wheels
      const g = G(p), y = lowY(p, 2.5) + 0.02, c = Math.cos(rot), s = Math.sin(rot), atd = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.4, -1.1, 2.3]) { const [x, z] = atd(d); box(g, x, y, z, 1.0, 1.0, 2.36, rot, DARK, null, true); }
      { const [x, z] = atd(-0.9); box(g, x, y + 0.75, z, 5.2, 2.35, 2.4, rot, RED, [0.7, 0.08, 0.06], true); box(g, x, y + 1.4, z, 5.22, 0.22, 2.42, rot, WHITE, null, true); }
      { const [x, z] = atd(2.55); box(g, x, y + 0.75, z, 2.1, 2.05, 2.36, rot, RED, null, true); box(g, x + c * 0.5, y + 1.85, z + s * 0.5, 1.12, 0.75, 2.38, rot, GLASS, null, true);
        box(g, x - c * 0.2, y + 2.82, z - s * 0.2, 0.24, 0.12, 1.2, rot, WHITE, RED, true); }
      st.fire++; };
    // the police's patrol motorbike: white, a blue panel, on its stand
    const motorbike = (p, rot) => { const g = G(p), y = lowY(p, 0.6), c = Math.cos(rot), s = Math.sin(rot), tyre = [0.2, 0.2, 0.21];
      for (const d of [-0.68, 0.68]) box(g, p.x + c * d, y, p.z + s * d, 0.62, 0.62, 0.12, rot, tyre, null, false);
      box(g, p.x, y + 0.38, p.z, 1.24, 0.22, 0.2, rot, STEEL, null, true); box(g, p.x + c * 0.25, y + 0.58, p.z + s * 0.25, 0.5, 0.26, 0.4, rot, WHITE, WHITE, true);
      box(g, p.x + c * 0.25, y + 0.62, p.z + s * 0.25, 0.52, 0.1, 0.42, rot, PBLUE, null, true); box(g, p.x - c * 0.32, y + 0.66, p.z - s * 0.32, 0.8, 0.1, 0.3, rot, DARK, null, true);
      box(g, p.x + c * 0.6, y + 0.92, p.z + s * 0.6, 0.05, 0.05, 0.72, rot, STEEL, null, true); st.bikes++; };
    const water = P11('voda', (p, k) => { const g = G(p), c = k % 2 ? WHITE : ORANGE; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, null, true); });   // P11
    // red and white tape on thin posts every 4 m from sa to sb at ex (the strips: short flat boxes in the two colours in turn)
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 4) { const p = pt(s, side, ex); if (nrNear(p.x, p.z).dd < 0.8 || !land(p.x, p.z, 0) || (excluded(p.x, p.z) && !ours(p.x, p.z))) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.15, 0.05, p.rot, WHITE, null, true);   // P11
        if (a) { const dx = p.x - a.x, dz = p.z - a.z, len = Math.hypot(dx, dz), r = Math.atan2(dz, dx), y0 = (a.y + p.y) / 2 + 0.92;
          if (len < 6) for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4; box(g, a.x + dx * t, y0, a.z + dz * t, len / 4, 0.07, 0.01, r, k % 2 ? WHITE : RED, null, true); } }
        });   // P11
        a = p; } };
    // a white canopy: four legs, the flat roof and its low pyramid, a trestle table under it
    const canopy = P11('sotor', (p) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03, col = WHITE;   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.05, 2.12 + p.y - y, 0.05, p.rot, STEEL, null, true);
      box(g, p.x, p.y + 2.05, p.z, 3.04, 0.22, 3.04, p.rot, col, null, true); cone(g, p.x, p.y + 2.27, p.z, 2.15, 0.5, 4, col, lite(col, 1.04), p.rot + PI / 4);
      box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.7, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + c * d, p.y - 0.02, p.z + s * d, 0.05, 0.74, 0.6, p.rot, STEEL, null, true);
      st.canopies++; st.where.push(['canopy', Math.round(p.s - sStart)]); });   // P11
    // a vendor's umbrella over a cool box
    const umbrella = P11('soncnik_kul', (p) => { const g = G(p), col = pick(UMB); cyl(g, p.x, p.y - 0.05, p.z, 0.03, 2.1, 5, STEEL, STEEL);   // P11
      cone(g, p.x, p.y + 1.85, p.z, 1.15, 0.45, 8, col, lite(col, 1.08), R() * PI); box(g, p.x + 0.4, p.y - 0.02, p.z, 0.6, 0.42, 0.4, p.rot, [0.3, 0.5, 0.8], WHITE, true); });   // P11
    // a steel crowd fence: 2.5 m of galvanised tube on two feet
    const steelFence = P11('zapora', (p) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;   // P11
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true);
      for (let k = -3; k <= 3; k++) box(g, p.x + c * k * 0.3, y + 0.2, p.z + s * k * 0.3, 0.03, 0.86, 0.03, p.rot, STEEL, null, true); });   // P11
    // a temporary bleacher of steel, 'len' long, four rows rising away from the road, a few seated on it (C only)
    const bleacher = P11('trdno', (p, len, nSit) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, len / 2) - 0.05, rows = 4, dep = 0.8, rise = 0.45;   // P11
      for (let r = 0; r < rows; r++) { const o = r * dep, x = p.x + p.ox * o, z = p.z + p.oz * o, h = (r + 1) * rise + p.y - y;
        box(g, x, y, z, len, h, dep, p.rot, [0.5, 0.52, 0.55], STEEL, true); box(g, x, y + h, z, len, 0.06, 0.32, p.rot, [0.78, 0.8, 0.82], null, true); }
      for (const d of [-len / 2, len / 2]) { const x = p.x + c * d + p.ox * (rows - 1) * dep, z = p.z + s * d + p.oz * (rows - 1) * dep; box(g, x, y, z, 0.06, rows * rise + 1.1 + p.y - y, 0.06, p.rot, STEEL, null, true); }
      { const x = p.x + p.ox * ((rows - 1) * dep + 0.38), z = p.z + p.oz * ((rows - 1) * dep + 0.38); box(g, x, y + rows * rise + 1.0 + p.y - y, z, len, 0.05, 0.05, p.rot, STEEL, null, true); }
      for (let k = 0; k < nSit; k++) { const r = Math.floor(R() * rows), d = (R() - 0.5) * (len - 1), o = r * dep + 0.1, x = p.x + c * d + p.ox * o, z = p.z + s * d + p.oz * o;
        if (crowdPut(CR, x, y + (r + 1) * rise + p.y - y + 0.02, z, -p.ox, -p.oz, { col: pick(FANS), pose: 6 }, r)) st.fans++; }
      st.bleachers++; st.where.push(['bleacher', Math.round(p.s - sStart)]); });   // P11

    const vehicle = (sa, sb, side, kind) => { const r = kind === 'fire' ? 3.4 : 2.8, p = spot(sa, sb, side, [3.6, 5, 6.5, 8.5], r, 3); if (!p) return null;
      const rot = p.rot + (R() < 0.5 ? PI : 0);   // (parked along the road)
      if (kind === 'police') police(p, rot); else if (kind === 'amb') ambulance(p, rot); else fireEngine(p, rot);
      st.where.push([kind, Math.round(p.s - sStart)]);
      return p; };
    // on the land side first, then the other where it is land too
    const either = (sa, sb, kind, side0) => { const sd = side0 || landSide((sa + sb) / 2); return vehicle(sa, sb, sd, kind) || vehicle(sa, sb, -sd, kind); };
    const crew = (p, k) => { if (!p) return; const q = pt(p.s + 3.2, p.side, Math.max(1.8, p.ex - 1.6)); man(q.x, q.z, -q.ox, -q.oz, k % 2 ? HIY : HIO, 0); };
    const canopies = (sa, sb, side, n) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [6, 7.5, 9.5], 2.3, 4); if (!p) return; canopy(p); s = p.s + 4; } };
    const gate = (s, side) => {   // water-filled barriers, the police's motorbikes and a marshal: the ground behind the barrier closed to the public
      let n = 0; for (let k = 0; k < 4; k++) { const p = pt(s - 3.1 + k * 2.05, side, 2.6); if (nrNear(p.x, p.z).dd >= 2 && land(p.x, p.z, 1) && !excluded(p.x, p.z) && !taken(p.x, p.z, 1)) { water(p, k); n++; } }
      if (!n) return; claim(pt(s, side, 2.6), 4.2, 3);
      for (let k = 0; k < 2; k++) { const p = spot(s + 5 + k * 2, s + 20, side, [4.2, 5.4], 0.9, 3); if (p) motorbike(p, p.rot + PI / 2); }
      post(s - 6, side, 1, false); };

    /* ---- the start: the road closed behind the grid, the ambulance, the marshals at the line; with B the timekeepers' and crews' canopies
       and the fire engine just past the line ---- */
    const s0 = sStart, sd0 = landSide(s0 - 30);
    either(s0 - 95, s0 - 55, 'police', sd0); crew(either(s0 + 70, s0 + 130, 'amb', sd0), 0);
    post(s0 + 5, sd0, 0, true); post(s0 + 7, -sd0, 1, true); post(s0 + 140, sd0, 2, false);
    if (B) { canopies(s0 + 14, s0 + 60, sd0, 3); crew(either(s0 + 40, s0 + 100, 'fire', -sd0), 1); tape(s0 + 12, s0 + 70, sd0, 1.0); tape(s0 + 12, s0 + 70, -sd0, 1.0); }

    /* ---- along the road: by the named places (they move with the road), with B a post every ~350 m between ---- */
    const places = [['Pod gričem', 'amb'], ['Obroč pod gričem', 'police'], ['Trdnjava', 'amb'], ['Ob zalivu', null], ['Marginal', 'police']];
    let k = 0;
    for (const [name, what] of places) { const s = at(name); if (s == null || s < s0 + 150 || s > sFin - 100) continue; const sd = landSide(s);
      if (what) crew(either(s - 30, s + 30, what, sd), k);
      post(s - 12, sd, k++, true);
      if (B && name === 'Obroč pod gričem') gate(s + 40, sd);
      if (B && (name === 'Trdnjava' || name === 'Ob zalivu')) tape(s - 40, s + 40, sd, 1.2);
    }
    if (B) for (let s = s0 + 350; s < sFin - 150; s += 350) { const sd = landSide(s); post(s, sd, k++, (k % 2) === 0); }

    /* ---- C: the bleachers by the bay and on the Marginal (land side, behind a steel crowd fence), vendors' umbrellas ---- */
    if (C) for (const name of ['Ob zalivu', 'Marginal']) { const s = at(name); if (s == null || s > sFin - 60) continue;
      for (let n = 0, sa = s - 60; n < 2 && sa < s + 80; n++) { const sd = landSide(sa + 20), p = spot(sa, s + 80, sd, [3.2, 4.2], 7.5, 3); if (!p) break;
        claim(pt(p.s + 0, sd, p.ex + 1.6), 7.5, 7.5); bleacher(p, 12, 14);
        for (let d = -6; d <= 6; d += 2.56) { const f = pt(p.s + d, sd, p.ex - 1.2); if (nrNear(f.x, f.z).dd >= 1.4 && land(f.x, f.z, 0)) steelFence(f); }
        const u = spot(p.s + 10, p.s + 30, sd, [3.5, 5], 1.4, 3); if (u) { umbrella(u); man(u.x - u.ox * 0.8, u.z - u.oz * 0.8, -u.ox, -u.oz, pick(FANS), 0, true); }
        sa = p.s + 20; } }

    /* ---- the finish: the marshals at the line, the ambulance, the police beyond the cars' park ---- */
    const sF = sFin, sdF = landSide(sF + 20);
    post(sF + 6, sdF, 0, true); post(sF + 8, -sdF, 1, false); post(sF - 40, -sdF, 2, false);
    crew(either(Math.min(sMax - 40, sF + 25), Math.min(sMax - 5, sF + 90), 'amb', sdF), 1);
    either(Math.min(sMax - 30, sF + 70), sMax - 4, 'police', -sdF);
    if (B) { tape(sF - 50, sF + 10, sdF, 1.0); tape(sF - 50, sF + 10, -sdF, 1.0); }

    for (const [x, z, r] of av) CR.avoid(x, z, r);
    World.ext.luandaDan.last = st;   // (what the last build put down: for the pictures and the tests)
    return st;
  };
})();
