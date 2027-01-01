/* =====================================================================================================================================
   WORLD — Termas de Río Hondo, Argentina: the race day round the circuit (dan dirke), World.ext.riohondoDan, called once by
   js/world-riohondo.js's LK.extra (rhExtra) after its service roads and the lake, before the builder's crowds and trees (they keep clear).
   Drawn (by the distance s along the lap from the start line, behind the barrier line on the side given):
     the service: white ambulances (red band, light bar) behind the barrier at the big corners, a red fire engine at the slow right
       (Turn 5's braking), light police pick-ups with cones and orange and white water-filled barriers closing the ground behind the barrier
       to the public (the straights' far sides), a marshal in hi-vis at each;
     the fans' camping inside the circuit (option A, C): tents, gazebos with a table, grills, flags (World's campLot, the car parks' own
       camp), light pick-ups and cars parked beside them, a steel crowd fence and red and white tape between it and the track, a few people.
   Options (MOZNOST below): 'A' the service and three small camps inside the circuit, 'B' the service only, 'C' the service
     and a big camp: camps along the whole back straight and the inside of Turns 4 to 5, motorhomes among them.
   Sources (read 9. 12. 2026; no licensed photograph of a race day here was found, so nothing is copied from one): fans' camping zones
     inside the circuit at the big national race weekends (elliberal.com.ar, 2026-05, »zonas de acampe«); a provincial camp site and a
     fan zone at the motorcycle round (motogp.com, rectaprincipal.com.ar 2016, autodromotermas.com); a site of about 150 ha, more than
     60 000 spectators, parking for 25 000 cars, a free car park in the general sector (es.wikipedia.org, argentinaviajera.com.ar,
     nuevodiarioweb.com.ar); the police fire crew stationed at the circuit (bomberosra.org.ar 2021); the medical plan: 7 ambulances on and
     off the track, 2 at the medical centre, 2 helicopters (msptucuman.gov.ar); the provincial police's fleet mostly mid-size pick-ups
     (sde.gob.ar 2025); fans at Argentine circuits camp with tents, flags, gazebos and the grill (elterritorio.com.ar 2025).
   Assumed (no source for them): the colours of the ambulances (white, a red band), of the fire engine (red, a white band) and of the police
     pick-ups (white, a blue band), the marshals' hi-vis (yellow and orange), the water-filled barriers, the crowd fences and the tape.
   Not drawn: the helicopters, the medical centre, the fan zone's stage, any lettering, emblem, sponsor or name (docs: Pravna varnost).
   Everything is static scenery in the builder's chunks (no new material, no new draw call where a chunk is already drawn), out of the
   cars' reach beyond the barrier line: nothing here collides; the driving is unchanged. Own random stream: the builder's is not drawn from.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, campLot, cone, crAt, crowdPut, cyl, nrGround, nrNear, nrSlope, parkedCar, rng } = API;

  const MOZNOST = 'C';   // default C (Matej, 9. 12.): 'A' the service and three small camps, 'B' the service only, 'C' the service and a big camp

  // the camp's cloths after a summer in this sun: the shared camp's full colours (js/world.js campLot) a third of the way to their own grey, a little lighter; white and grey as they were
  const sonce = (c) => { const l = 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2], m = Math.max(...c), q = m > 0 ? (m - Math.min(...c)) / m : 0, k = 0.5 * Math.min(1, q * 1.6); return c.map((v) => v + (l * 1.12 + 0.04 - v) * k); };
  if (API.rbLook && API.rbLook.riohondo) API.rbLook.riohondo.sonce = sonce;   // (js/world-riohondo-realizem.js: the tents' seams by the same colours)

  const LAK = [[0.96, 0.93, 0.84], [0.84, 0.86, 0.87], [0.93, 0.86, 0.72], [0.78, 0.86, 0.92], [1, 1, 0.98], [0.8, 0.88, 0.8], [0.9, 0.78, 0.68]];   // the vans' paints over the shared white

  World.ext.riohondoDan = function (o) {
    const { scen, exclPush, excluded, CR } = o, R = rng(5207), T = API.T, L = T.len, PI = Math.PI, st = { amb: 0, fire: 0, police: 0, camp: 0, cars: 0, people: 0 };
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.1, 0.08], BLUE = [0.16, 0.34, 0.74], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7];
    const DARK = [0.2, 0.21, 0.23], GLASS = [0.24, 0.3, 0.36], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.86, 0.84, 0.8], [0.78, 0.66, 0.5]];   // light paint only
    const FANS = [[0.46, 0.7, 0.9], [0.95, 0.95, 0.95], [0.46, 0.7, 0.9], [0.86, 0.3, 0.2], [0.3, 0.42, 0.66], [0.9, 0.78, 0.3]];   // shirts: the national sky blue and white first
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
    // (clr: also clear of the builder's small things, its photographers behind the barrier first of all: they stand before we are called, so our keep-out does not move them)
    const clear = (p, r) => !CR.avoidL.some((a) => (p.x - a[0]) ** 2 + (p.z - a[1]) ** 2 < (r + a[2]) ** 2);
    const spot = (sa, sb, side, exs, r, dd, clr) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd) && (!clr || clear(p, r))) return claim(p, r); } return null; };
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    const ljudje = o.rhLjudje = [], tabor = o.rhTabor = [];   // (where our people and the camp's things stand: their soft shadows, js/world-riohondo-realizem.js)
    /* ---- the pieces ---- */
    const ours = (x, z) => mine.some((m) => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (m[2] + 1.6) ** 2);   // (inside our own keep-out, not the world's)
    const man = (x, z, fx, fz, col, pose) => { if (nrNear(x, z).dd < 1.5 || (excluded(x, z) && !ours(x, z))) return false; const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col, staff: true, pose }, 1); if (ok) { st.people++; ljudje.push([x, z]); } return ok; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0);
    const lightBar = (g, x, y, z, rot, c2) => box(g, x, y, z, 0.24, 0.12, 1.2, rot, WHITE, c2, true);
    // the shared parked car paints about one roof in five black (by the place's hash): a service vehicle's roof stays white, a thin cap (lx: its middle along the car)
    const roofCap = (g, p, y, rot, lx, len) => box(g, p.x + Math.cos(rot) * lx, y, p.z + Math.sin(rot) * lx, len, 0.04, 1.46, rot, WHITE, null, true);
    const ambulance = (p, rot) => {   // a white van, a red band along it, a light bar
      const g = G(p), y = lowY(p, 1.4) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true); roofCap(g, p, y + 1.81, rot, -0.4, 3.7);
      box(g, p.x, y + 0.82, p.z, 4.52, 0.2, 1.94, rot, RED, null, true); lightBar(g, p.x + Math.cos(rot) * 0.6, y + 1.86, p.z + Math.sin(rot) * 0.6, rot, RED); st.amb++;
    };
    const police = (p, rot) => {   // a light pick-up: white, a blue band, a light bar on the cab
      const g = G(p), y = lowY(p, 1.4) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 5, undefined, true); roofCap(g, p, y + 1.56, rot, 0.24, 1.08);
      box(g, p.x, y + 0.78, p.z, 4.75, 0.16, 1.9, rot, BLUE, null, true); lightBar(g, p.x + Math.cos(rot) * 0.4, y + 1.62, p.z + Math.sin(rot) * 0.4, rot, BLUE); st.police++;
    };
    const fireEngine = (p, rot) => {   // a red fire engine: a cab, the body with its lockers, a white band, a light bar, the wheels
      const g = G(p), y = lowY(p, 2.5) + 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.4, -1.1, 2.3]) { const [x, z] = at(d); box(g, x, y, z, 1.0, 1.0, 2.36, rot, DARK, null, true); }
      { const [x, z] = at(-0.9); box(g, x, y + 0.75, z, 5.2, 2.35, 2.4, rot, RED, [0.7, 0.08, 0.06], true); box(g, x, y + 1.4, z, 5.22, 0.22, 2.42, rot, WHITE, null, true); }
      { const [x, z] = at(2.55); box(g, x, y + 0.75, z, 2.1, 2.05, 2.36, rot, RED, null, true); box(g, x + c * 0.5, y + 1.85, z + s * 0.5, 1.12, 0.75, 2.38, rot, GLASS, null, true); box(g, x + c * 1.06, y + 1.0, z + s * 1.06, 0.06, 0.2, 2.38, rot, WHITE, null, true);
        lightBar(g, x - c * 0.2, y + 2.82, z - s * 0.2, rot, RED); }
      st.fire++;
    };
    const tCone = P11('stozec_kul', (p) => { const g = G(p); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const water = P11('voda', (p, k) => { const g = G(p), c = k % 2 ? WHITE : ORANGE; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, null, true); });   // a water-filled barrier, orange and white in turn   // P11
    // a face toward the track only (the chase camera is always on the track's side; the far side is never seen): a vertical quad w wide, from
    // y0 to y1, centred d metres along the road from p and 'f' metres nearer the track than p (f keeps the rails before the bars: no z-fight)
    const face = (g, p, d, f, w, y0, y1, col) => { const c = Math.cos(p.rot), s = Math.sin(p.rot), cx = p.x + c * d - p.ox * f, cz = p.z + s * d - p.oz * f, hx = c * w / 2, hz = s * w / 2;
      g.quadO([cx - hx, y0, cz - hz], [cx + hx, y0, cz + hz], [cx + hx, y1, cz + hz], [cx - hx, y1, cz - hz], col, [cx + p.ox, (y0 + y1) / 2, cz + p.oz]); };
    const steelFence = P11('zapora', (p) => {   // a crowd fence: 2.5 m x 1.1 m of galvanised tube on two feet (the track's faces: ~80 vertices, not ~470 of boxes)   // P11
      const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      face(g, p, 0, 0.03, 2.5, y + 1.05, y + 1.1, STEEL); face(g, p, 0, 0.03, 2.5, y + 0.18, y + 0.23, STEEL);
      for (const d of [-1.22, 1.22]) { face(g, p, d, 0.04, 0.05, y, y + 1.1, STEEL);
        const fx = p.x + c * d * 0.8, fz = p.z + s * d * 0.8, a = 0.03, b = 0.3;   // the foot: its top
        g.quadO([fx - c * a - p.ox * b, y + 0.05, fz - s * a - p.oz * b], [fx + c * a - p.ox * b, y + 0.05, fz + s * a - p.oz * b], [fx + c * a + p.ox * b, y + 0.05, fz + s * a + p.oz * b], [fx - c * a + p.ox * b, y + 0.05, fz - s * a + p.oz * b], STEEL, [fx, y - 1, fz]); }
      for (let k = -3; k <= 3; k++) face(g, p, k * 0.3, 0, 0.03, y + 0.2, y + 1.06, STEEL);
    });   // P11
    // red and white tape on thin posts every 4 m from sa to sb at ex (the strips: short flat faces toward the track in the two colours in turn)
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 4) { const p = pt(s, side, ex); if (nrNear(p.x, p.z).dd < 1 || excluded(p.x, p.z)) { a = null; continue; }
        P11.trak(() => { const g = G(p); face(g, p, 0, 0.01, 0.05, p.y - 0.1, p.y + 1.05, WHITE);   // P11
        if (a) { const dx = p.x - a.x, dz = p.z - a.z, len = Math.hypot(dx, dz), y0 = (a.y + p.y) / 2 + 0.92, m = { x: (a.x + p.x) / 2, z: (a.z + p.z) / 2, rot: Math.atan2(dz, dx), ox: p.ox, oz: p.oz };
          for (let k = 0; k < 4; k++) face(g, m, ((k + 0.5) / 4 - 0.5) * len, 0.02, len / 4, y0, y0 + 0.07, k % 2 ? WHITE : RED); }
        });   // P11
        a = p; } };
    const car = (p, rot, kind) => { parkedCar(G(p), p.x, lowY(p, 1.3) + 0.02, p.z, rot, pick(CARS), kind); st.cars++; };

    /* ---- the service: by s, the side, and what (amb: an ambulance, fire: the fire engine, gate: police, cones, barriers) ---- */
    const SERVICE = [
      [440, 1, 'amb'], [1010, 1, 'amb'], [2150, 1, 'amb'], [2965, 1, 'fire'], [3000, 1, 'amb'], [3440, -1, 'amb'], [4420, 1, 'amb'],   // inside the big corners
      [640, 1, 'gate'], [1700, -1, 'gate'], [2620, -1, 'gate'], [3780, -1, 'gate']   // the ground behind the barrier closed to the public
    ];
    for (const [s, side, what] of SERVICE) {
      if (what === 'gate') {
        for (let k = 0; k < 4; k++) water(pt(s - 3.1 + k * 2.05, side, 2.6), k);
        for (let k = 0; k < 3; k++) tCone(pt(s - 8 - k * 2.5, side, 2.3));
        const p = spot(s + 4, s + 22, side, [6.5, 8.5], 2.6, 4); if (p) { police(p, p.rot + (R() < 0.5 ? PI : 0)); marshal(pt(p.s - 2, side, 4.4), 1); }
        claim(pt(s, side, 2.6), 4.5, 3);
        continue;
      }
      const p = spot(s - 12, s + 24, side, [6, 8, 10.5], what === 'fire' ? 4.5 : 2.7, 4, what === 'fire'); if (!p) continue;
      const rot = Math.atan2(-p.oz, -p.ox) + (R() - 0.5) * 0.3;   // nose to the track: out in a moment
      if (what === 'fire') fireEngine(p, rot); else ambulance(p, rot);
      marshal(pt(p.s + 3.5, side, 3.6), 0);
    }

    /* ---- the fans' camping inside the circuit (the right of the race): campLot's camp and fans' cells, cars beside them ---- */
    if (MOZNOST !== 'B') {
      const big = MOZNOST === 'C';
      const CAMPS = big ? [[1340, 220], [1600, 300], [1960, 120], [2380, 260], [2700, 160], [3800, 120]] : [[1460, 64], [1760, 64], [2560, 48]];   // s, length along the track
      for (const [s0, len] of CAMPS) {
        const sd = 1, e0 = 7;   // (inside the circuit; the tape 3 m behind the barrier, the fence 4.5 m)
        tape(s0 - 8, s0 + len + 8, sd, 3);
        for (let s = s0; s <= s0 + len; s += 2.56) { const p = pt(s, sd, 4.5); if (nrNear(p.x, p.z).dd >= 3 && !excluded(p.x, p.z)) steelFence(p); }
        let n = 0;
        for (let s = s0 + 8; s <= s0 + len - 4; s += 16) for (const ex of big ? [e0 + 7, e0 + 23] : [e0 + 7]) {
          const p = pt(s, sd, ex); if (!free(p, 7.5, 9)) continue;
          const kind = big && ex > e0 + 10 && R() < 0.6 ? 'avtodomi' : R() < 0.7 ? 'kamp' : 'navijaci';
          { const kosi = [], g = G(p), c0 = g.C.length; campLot(g, (x, z) => { kosi.push([x, z]); return nrGround(x, z); }, p.x, p.z, p.rot, kind, Math.floor(s));
            for (let k = c0, e = g.A ? 4 : 3; k < g.C.length; k += e) { const c = sonce([g.C[k], g.C[k + 1], g.C[k + 2]]); g.C[k] = c[0]; g.C[k + 1] = c[1]; g.C[k + 2] = c[2]; }
            // the vans: not one white row, each its own paint (cream, sand, pale grey, pale blue and green, a white one gone yellow), by where it stands
            if (kind === 'avtodomi') for (let k = c0, e = g.A ? 4 : 3, q = c0; k < g.C.length; k += e) { q = k / e * 3; let b = 0, bd = 1e9; for (let v = 0; v < 4 && v < kosi.length; v++) { const d = Math.hypot(kosi[v][0] - g.P[q], kosi[v][1] - g.P[q + 2]); if (d < bd) { bd = d; b = v; } }
              const c = [g.C[k], g.C[k + 1], g.C[k + 2]]; if (Math.min(...c) < 0.7 || Math.max(...c) - Math.min(...c) > 0.12) continue; const f = LAK[(b * 5 + Math.floor(Math.abs(kosi[b][0] * 3 + kosi[b][1] * 7))) % LAK.length]; g.C[k] *= f[0]; g.C[k + 1] *= f[1]; g.C[k + 2] *= f[2]; }
            tabor.push({ x: p.x, z: p.z, rot: p.rot, kind, kosi, h: Math.floor(s) }); }   // (it asks for the ground under each of its things, in its own order)
          claim(p, 7.5, 7); n++; st.camp++;
          if (R() < 0.45) { const q = pt(s + (R() - 0.5) * 8, sd, e0 + 0.6), nm = 2;   // two between the camp and the fence, watching
            for (let k = 0; k < nm; k++) man(q.x + q.tx * (k - nm / 2) * 0.9, q.z + q.tz * (k - nm / 2) * 0.9, -q.ox, -q.oz, pick(FANS), 0); }
        }
        if (!n) continue;
        for (let s = s0 + 4, m = 0; s <= s0 + len && m < (big ? len / 14 : 3); s += 7.5) {   // the cars and pick-ups parked along the camp, nose to the fence
          const p = pt(s, sd, e0 + (big ? 15 : 15.5)); if (!free(p, 2.6, 9)) continue; claim(p, 2.6, 2.4);
          car(p, Math.atan2(-p.oz, -p.ox) + (R() - 0.5) * 0.25, R() < 0.55 ? 5 : R() < 0.5 ? 3 : 0); m++; }
        marshal(pt(s0 + len / 2, sd, 3.8), 1);
      }
    }
    for (const [x, z, r] of av) CR.avoid(x, z, r);
    return st;
  };
})();
