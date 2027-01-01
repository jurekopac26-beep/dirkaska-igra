/* =====================================================================================================================================
   WORLD — Biķernieki, Latvija: the race day round the circuit (dan dirke), its own builder on js/world-bikernieki.js (the builder's hook
   LK.extra wrapped once more: laid out first, so the woods' trees and the crowds keep clear of it).
   What a race day at a permanent circuit in a Riga forest park looks like, by the sources (README.md, »Zasluge«; no photographs used):
     - the medical cover: an ambulance by the start and one at the hairpin, in the yellow of the state's emergency medical service (LSM
       2025: the state's ambulances are yellow; no lettering, no emblem drawn); a red fire-and-rescue tanker by the start (the state fire
       and rescue service's tankers are red: VUGD 2025);
     - the paddock behind the pits: one-colour canopies, the entrants' light vans and pick-ups beside them (a circuit's paddock rules: one
       place per entrant, the vehicles by their canopies); a few cones at its gate;
     - portable toilets behind the stands; bicycle racks by them (LSM 2016: the opening races of the rebuilt circuit, cyclists let in free);
     - few spectators: small groups at the outside of four corners on the dune slopes among the pines, behind galvanised crowd fences, and
       the marshals at their posts in orange (assumed: the colour of the marshals' kit is not in the sources);
     - not drawn: lettering, emblems, flags of events or sponsors, names; the numbers of people of a real race day (CLAUDE.md: as few as possible).
   Everything is static scenery in the builder's chunks (no new material, no new draw call), beyond the barriers: out of the cars' reach,
   nothing here collides. The people go into the builder's instanced crowd as staff. Own random stream (the builder's is not drawn from).
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.bikernieki;
  if (!LK || typeof LK.extra !== 'function') return;

  const WHITE = [0.93, 0.93, 0.9], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], ORANGE = [0.96, 0.44, 0.08], HIO = [1, 0.5, 0.08];
  const AMB = [0.97, 0.84, 0.12], RED = [0.78, 0.13, 0.11], TYRE = [0.22, 0.22, 0.23], GLASS = [0.32, 0.38, 0.44];
  const TENTS = [[0.92, 0.92, 0.9], [0.2, 0.4, 0.7], [0.62, 0.19, 0.22], [0.28, 0.5, 0.36], [0.9, 0.72, 0.22]];   // canopies: one colour each
  const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.86, 0.84, 0.8]];   // light paint only
  const WC = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5]], BIKES = [[0.2, 0.4, 0.75], [0.75, 0.2, 0.18], [0.85, 0.85, 0.82], [0.35, 0.6, 0.4], [0.9, 0.7, 0.2]];

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.dan = mine; return st; };

  function lay(o) {
    const { scen, exclPush, excluded, CR } = o, { T, box, cone, crAt, crowdPut, parkedCar, nrGround, nrNear, rng } = A;
    const P11 = A.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const R = rng(6173), st = { fences: 0, people: 0, marshals: 0, canopies: 0, vehicles: 0, wc: 0, racks: 0, cones: 0 };
    const pick = (a) => a[Math.floor(R() * a.length)];
    const L = T.len, S = (m) => ((T.startS + m) % L + L) % L;   // metres after the start line -> the track's s

    // a point ex metres beyond the barrier on 'side' (+1 right, -1 left) at m metres after the start
    const pt = (m, side, ex) => { const q = crAt(S(m)); if (!q) return null; const off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: nrGround(x, z), rot: Math.atan2(q.tz, q.tx), ox: q.nx * side, oz: q.nz * side }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = nrGround(x + r, z), b = nrGround(x - r, z), c = nrGround(x, z + r), d = nrGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const clear = (x, z, r) => { const n = nrNear(x, z); return (n.i < 0 || n.dd >= Math.min(r, 2) + 0.8) && !excluded(x, z) && !taken(x, z, r) && !(LK.byBuilding && LK.byBuilding(x, z, r)); };
    const free = (p, r, maxRough) => p && clear(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.6 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };   // (the trees and the builder's crowds kept clear of it at the end: keep())
    const spot = (ma, mb, side, exs, r, maxRough) => { for (let m = ma; m <= mb; m += 3) for (const ex of exs) { const p = pt(m, side, ex); if (free(p, r, maxRough)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));
    const man = (x, z, fx, fz, col, pose, near) => { if (near ? excluded(x, z) || nrNear(x, z).dd < 1 : !clear(x, z, 0.2)) return false; const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); if (ok) st.people++; return ok; };
    // which side is the outside of the corner at m: the side whose line through the corner is the longer
    const outside = (m) => { const len = (sd) => { const a = pt(m - 20, sd, 0), b = pt(m + 20, sd, 0); return a && b ? Math.hypot(b.x - a.x, b.z - a.z) : 0; }; return len(1) >= len(-1) ? 1 : -1; };
    const mAt = (x, z) => { const i = T.nearestIdx(x, z); return ((i * T.ds - T.startS) % L + L) % L; };

    /* ---- the pieces ---- */
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { const x = p.x + c * d, z = p.z + s * d; box(g, x, y, z, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, x, y, z, 0.08, 0.04, 0.7, p.rot, STEEL, null, true); }
      for (const d of [-0.6, 0, 0.6]) box(g, p.x + c * d, y + 0.18, p.z + s * d, 0.025, 0.87, 0.025, p.rot, STEEL, null, true);
      st.fences++;
    });   // P11
    const canopy = P11('sotor', (p, col, rot) => {   // a 3 x 3 m folding canopy: four legs, a roof of one colour, its valance   // P11
      const g = scen.get(p.x, p.z), y = lowY(p, 2), c = Math.cos(rot), s = Math.sin(rot);
      for (const [a, b] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + a * c - b * s, y, p.z + a * s + b * c, 0.05, 2.2, 0.05, rot, POLE, null, true);
      box(g, p.x, y + 2.0, p.z, 3.0, 0.2, 3.0, rot, col, col, true);
      cone(g, p.x, y + 2.2, p.z, 2.1, 0.55, 4, col, col, rot + Math.PI / 4);
      st.canopies++;
    });   // P11
    const tanker = (p, rot) => {   // the fire-and-rescue tanker: a red cab and body on a 2.5 m wide chassis, 8 m long
      const g = scen.get(p.x, p.z), y = lowY(p, 4), c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      box(g, p.x, y + 0.35, p.z, 7.8, 0.45, 2.3, rot, TYRE, TYRE, true);
      for (const d of [-2.6, -1.3, 2.6]) { const [x, z] = at(d); box(g, x, y, z, 1.0, 1.0, 2.45, rot, TYRE, TYRE, true); }
      { const [x, z] = at(2.8); box(g, x, y + 0.8, z, 2.2, 2.3, 2.5, rot, RED, WHITE, true); const [gx, gz] = at(3.92); box(g, gx, y + 1.9, gz, 0.04, 0.9, 2.2, rot, GLASS, GLASS, true); }
      { const [x, z] = at(-1.2); box(g, x, y + 0.8, z, 5.4, 2.4, 2.5, rot, RED, [0.7, 0.7, 0.72], true); }
      { const [x, z] = at(2.8); box(g, x, y + 3.1, z, 0.25, 0.14, 1.4, rot, [0.25, 0.4, 0.9], null, true); }   // (the blue light bar, off)
      st.vehicles++;
    };
    const ambulance = (p, rot) => {   // a yellow van (no lettering), its blue light bar
      const g = scen.get(p.x, p.z), y = lowY(p, 2.5);
      parkedCar(g, p.x, y, p.z, rot, AMB, 4, undefined, true);
      const c = Math.cos(rot), s = Math.sin(rot); box(g, p.x + c * 0.9, y + 2.0, p.z + s * 0.9, 0.22, 0.12, 1.2, rot, [0.25, 0.4, 0.9], null, true);
      st.vehicles++;
    };
    const toilet = P11('wc_kul', (x, z, rot, col) => { const g = scen.get(x, z), y = nrGround(x, z) - 0.05; box(g, x, y, z, 1.15, 2.25, 1.15, rot, col, WHITE, true); st.wc++; });   // P11
    const rack = (p, rot, n) => {   // a low steel rack and the bicycles in it, upright, across it
      const g = scen.get(p.x, p.z), y = p.y - 0.03, c = Math.cos(rot), s = Math.sin(rot), len = n * 0.75;
      box(g, p.x, y + 0.45, p.z, len, 0.04, 0.04, rot, STEEL, null, true);
      for (const d of [-len / 2, len / 2]) box(g, p.x + c * d, y, p.z + s * d, 0.04, 0.47, 0.04, rot, STEEL, null, true);
      for (let k = 0; k < n; k++) { if (R() < 0.25) continue; const d = -len / 2 + 0.37 + k * 0.75, x = p.x + c * d, z = p.z + s * d, col = pick(BIKES);
        box(g, x, y + 0.05, z, 0.04, 0.68, 1.7, rot, TYRE, TYRE, true);   // (the wheels, seen edge-on)
        box(g, x, y + 0.42, z, 0.05, 0.06, 1.0, rot, col, col, true); box(g, x, y + 0.48, z, 0.05, 0.42, 0.05, rot, col, col, true); }
      st.racks++;
    };
    const trafficCone = P11('stozec_kul', (x, z) => { const g = scen.get(x, z), y = nrGround(x, z) - 0.02; cone(g, x, y, z, 0.17, 0.7, 6, ORANGE, WHITE, 0); st.cones++; });   // P11

    const TURNS = (T.def.turns || []);
    /* ---- the corners: small groups of spectators behind crowd fences on the dune slopes, a marshal at each ---- */
    // the corners (the track's turns: apexes x, z): the hairpin, the left by the lake, the west corner, the north corner
    const GROUPS = [1, 5, 6, 7];
    for (const k of GROUPS) {
      const t = TURNS[k]; if (!t) continue;
      const m0 = mAt(t[0], t[1]), sd = outside(m0);
      let laid = 0, row = [];
      for (let m = m0 - 26; m <= m0 + 26 && laid < 8; m += 2.6) {
        const p = pt(m, sd, 4); if (!free(p, 1.4, 1.2)) { row = []; continue; }
        claim(p, 1.3); steelFence(p); laid++; row.push(p);
      }
      if (!row.length) continue;
      const n = 3 + Math.floor(R() * 4);   // (3-6 people: few, CLAUDE.md)
      for (let q = 0; q < n; q++) { const p = row[Math.floor(R() * row.length)], d = 0.9 + R() * 1.1, j = (R() - 0.5) * 2;
        man(p.x + p.ox * d + Math.cos(p.rot) * j, p.z + p.oz * d + Math.sin(p.rot) * j, -p.ox, -p.oz, pick(LK.shirts), R() < 0.15 ? 3 : 0, true); }
      for (const [dm, ex] of [[-34, 1.6], [-40, 2.4], [34, 1.6], [40, 2.4]]) { const ms = pt(m0 + dm, sd, ex); if (ms && clear(ms.x, ms.z, 0.3) && man(ms.x, ms.z, -ms.ox, -ms.oz, HIO, 0)) { st.marshals++; break; } }
    }
    // the other marshals' posts: at the right kink, before the lake, on the climb, before the straight (one each, at the barrier)
    for (const k of [0, 4, 8, 11]) { const t = TURNS[k]; if (!t) continue; const m1 = mAt(t[0], t[1]);
      for (const [dm, sd, ex] of [[-30, -1, 1.6], [-30, 1, 1.6], [-40, -1, 2.4], [-40, 1, 2.4], [-20, 1, 3]]) { const p = pt(m1 + dm, sd * -outside(m1), ex);
        if (p && clear(p.x, p.z, 0.3) && man(p.x, p.z, -p.ox, -p.oz, HIO, 0)) { st.marshals++; break; } } }

    /* ---- the rescue: an ambulance and the fire tanker by the start (right, opposite the pits), an ambulance at the hairpin ---- */
    { const p = spot(40, 120, 1, [6, 9, 12], 4.5, 0.8); if (p) tanker(p, p.rot); }
    { const p = spot(20, 110, 1, [6, 9, 12], 3, 0.8); if (p) ambulance(p, p.rot); }
    { const t = TURNS[1]; if (t) { const m0 = mAt(t[0], t[1]), sd = -outside(m0); const p = spot(m0 - 70, m0 - 20, sd, [5, 8, 11], 3, 0.8) || spot(m0 - 70, m0 - 20, -sd, [5, 8, 11], 3, 0.8); if (p) ambulance(p, p.rot); } }

    /* ---- the paddock behind the pits (left of the straight): canopies, each with its entrant's van or pick-up; cones at its gate ---- */
    let pads = 0;
    for (let m = -260; m <= -130 && pads < 6; m += 4) {
      const p = [18, 24, 38, 44, 50, 56].map(ex => pt(m, -1, ex + (pads % 2) * 3)).find(q => free(q, 2.2, 0.7)); if (!p) continue;   // (behind the stands where they stand: js/world-bikernieki-stavbe.js)
      const c = Math.cos(p.rot), s = Math.sin(p.rot), vx = p.x + c * 5, vz = p.z + s * 5, van = clear(vx, vz, 2.2) && rough(vx, vz, 2) < 0.7;
      claim(p, 2.2); canopy(p, pick(TENTS), p.rot);
      if (van) { parkedCar(scen.get(vx, vz), vx, nrGround(vx, vz), vz, p.rot, pick(CARS), R() < 0.5 ? 4 : 5); st.vehicles++; mine.push([vx, vz, 2.4]); }
      if (R() < 0.6) man(p.x - p.ox * 1.8, p.z - p.oz * 1.8, p.ox, p.oz, pick(LK.shirts));
      pads++; m += 6;
    }
    for (let m = -280; m <= -120 && !st.cones; m += 8) for (const ex of [10, 14, 36, 42]) { const p = pt(m, -1, ex);   // (a row of four at the paddock's gate)
      if (!p || st.cones) continue; const xs = [0, 1, 2, 3].map(k => [p.x + Math.cos(p.rot) * k * 1.6, p.z + Math.sin(p.rot) * k * 1.6]);
      if (xs.every(([x, z]) => clear(x, z, 0.3))) for (const [x, z] of xs) { trafficCone(x, z); mine.push([x, z, 0.3]); } }

    /* ---- behind the stands: portable toilets in a row, a bicycle rack by them ---- */
    for (const [ma, mb] of [[-330, -290], [372, 400]]) {
      const p = spot(ma, mb, -1, [8, 12, 16], 3.4, 0.5); if (!p) continue;
      const c = Math.cos(p.rot), s = Math.sin(p.rot), col = pick(WC);
      for (const d of [-2.5, -1.25, 0, 1.25, 2.5].slice(0, 3 + Math.floor(R() * 3))) toilet(p.x + c * d, p.z + s * d, p.rot + Math.PI, col);
      const b = spot(ma - 20, mb + 20, -1, [8, 12, 16], 3, 0.5); if (b) rack(b, b.rot, 4 + Math.floor(R() * 3));
    }
    for (const [x, z, r] of mine) { exclPush(x, z, r + 1); CR.avoid(x, z, r + 0.5); }   // keep(): the woods' trees and the builder's crowds clear of all of it
    return st;
  }
})();
