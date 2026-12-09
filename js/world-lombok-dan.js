/* Lombok, Indonesia: the race day beside the circuit (World.ext.lombokDan, called once from lbExtra in js/world-lombok.js, which the shared
   builder js/world-rbring.js calls as LK.extra: after the marshal posts, the TV towers and the recovery trucks, before the crowds and the trees).
   After the public race descriptions: some 300 local marshals in orange, white first-aid canopies, ambulances, the many permitted food
   vendors inside the circuit under canopies, large car and scooter parks, grassy general-admission banks with sun umbrellas; Seger hill
   (by the beach, Turns 9 to 11) is closed on race weekends: nobody there. No lettering, no emblems, no names. Everything is static scenery in
   the builder's chunks (no new material, no new draw call) and stands beyond the barrier line: out of the cars' reach, nothing here collides.
   The people go into the builder's instanced crowd as staff. Own random stream: the builder's is not drawn from.
   Three variants for the decision (docs/slike/lombok-dan-dirke/): A the staff only, B A with vendors, parks and a few spectator groups,
   C B with a fuller festival area. ?lbdan=A|B|C picks one for the pictures (temporary, until the choice). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, cone, cyl, crowdPut, nrGround, nrNear, nrSlope, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const VAR = (() => { try { const v = (new URLSearchParams(location.search).get('lbdan') || '').toUpperCase(); return 'ABC'.includes(v) && v ? v : 'B'; } catch (e) { return 'B'; } })();

  World.ext.lombokDan = function (o) {
    const { scen, exclPush, excluded, CR } = o, R = rng(4417), PI = Math.PI, ds = T.ds, turns = T.def.turns || [];
    const WHITE = [0.94, 0.94, 0.92], ORANGE = [0.97, 0.47, 0.1], HIO = [1, 0.5, 0.1], RED = [0.84, 0.1, 0.1], POLE = [0.52, 0.53, 0.55], STEEL = [0.66, 0.68, 0.7];
    const DARK = [0.22, 0.23, 0.25], WOOD = [0.56, 0.42, 0.28];
    const TENTS = [[0.93, 0.93, 0.9], [0.84, 0.12, 0.14], [0.94, 0.78, 0.18], [0.16, 0.46, 0.7], [0.22, 0.58, 0.4], [0.95, 0.55, 0.16]];   // one colour each
    const FLAGS = [[0.86, 0.1, 0.14], [0.96, 0.96, 0.94], [0.96, 0.8, 0.14], [0.14, 0.44, 0.78], [0.2, 0.6, 0.36], [1, 0.52, 0.1]];
    const CARS = [[0.92, 0.92, 0.9], [0.76, 0.78, 0.8], [0.84, 0.82, 0.74], [0.64, 0.76, 0.88], [0.88, 0.86, 0.82], [0.72, 0.82, 0.72]];   // light paint only
    const SCOOT = [[0.9, 0.9, 0.88], [0.84, 0.16, 0.16], [0.2, 0.42, 0.76], [0.72, 0.74, 0.78], [0.94, 0.76, 0.2], [0.86, 0.5, 0.6]];
    const SHIRTS = [[0.84, 0.08, 0.12], [0.95, 0.95, 0.93], [0.16, 0.2, 0.36], [0.42, 0.44, 0.48], [0.97, 0.8, 0.14], [0.12, 0.42, 0.62], [0.92, 0.92, 0.9], [0.18, 0.5, 0.3]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const st = { v: VAR, marshals: 0, canopies: 0, vans: 0, scooters: 0, cars: 0, fans: 0, at: [] };

    // a point 'ex' beyond the barrier on 'side' at s: position, ground, heading, the road's direction and the outward unit vector
    const pt = (s, side, ex) => { const i = T.idx(s), d = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * d, z = T.pz[i] + T.nz[i] * d;
      return { x, z, y: nrGround(x, z), rot: T.hd[i], tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, s, side }; };
    const pitSide = (s, side) => side < 0 && T.def.pit && (T.pitAt(s) || T.pitAt(s + 30) || T.pitAt(s - 30));
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = nrGround(x + r, z), b = nrGround(x - r, z), c = nrGround(x, z + r), d = nrGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // free ground of radius r: off every leg of the road by dd, no landmark, none of ours, not the pit side, level enough
    const free = (p, r, dd, mr) => !pitSide(p.s, p.side) && nrNear(p.x, p.z).dd >= dd && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.7 : mr);
    const claim = (p, r, hard) => { mine.push([p.x, p.z, r]); if (hard) { exclPush(p.x, p.z, r); CR.avoid(p.x, p.z, r * 0.8); } return p; };
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r, true); } return null; };
    const turnS = (k) => { const t = turns[k]; return t ? T.nearestIdx(t[0], t[1]) * ds : null; };
    const outSide = (k) => { const t = turns[k]; return T.k[T.nearestIdx(t[0], t[1])] > 0 ? -1 : 1; };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (nrNear(x, z).dd < 0.6) return false; return crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); };
    const marshal = (p) => { if (man(p.x, p.z, -p.ox, -p.oz, HIO, 0)) st.marshals++; };
    const fan = (x, z, fx, fz, sit) => { if (!excluded(x, z) && man(x, z, fx, fz, pick(SHIRTS), sit ? 6 : R() < 0.5 ? 0 : 4)) st.fans++; };
    const extinguisher = (p) => { const g = scen.get(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.11, 0.62, 6, RED, lite(RED, 1.1), 0); box(g, p.x, p.y + 0.6, p.z, 0.08, 0.1, 0.08, p.rot, DARK, null, true); };
    const trafficCone = (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const plastic = (p, k) => { const g = scen.get(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); };   // water-filled barrier, red and white in turn
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); st.canopies++;
    };
    const stall = (p, col) => {   // a vendor under a canopy: the counter, a cool box, a grill cart
      canopy(p, col); const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), fx = -p.ox * 0.9, fz = -p.oz * 0.9;
      box(g, p.x + fx, p.y - 0.02, p.z + fz, 2.6, 0.92, 0.6, p.rot, WOOD, lite(WOOD, 1.15), true);
      box(g, p.x - fx + c * 0.8, p.y - 0.02, p.z - fz + s * 0.8, 0.62, 0.38, 0.4, p.rot, pick([[0.2, 0.42, 0.76], [0.86, 0.2, 0.16], WHITE]), WHITE, true);
      box(g, p.x - fx - c * 0.7, p.y - 0.02, p.z - fz - s * 0.7, 0.9, 0.85, 0.5, p.rot, STEEL, DARK, true);
      if (R() < 0.8) man(p.x - fx * 0.2, p.z - fz * 0.2, -p.ox, -p.oz, pick(SHIRTS), 0);
    };
    const feather = (p, col) => {   // a feather flag, ~4 m, one colour, no lettering
      const g = scen.get(p.x, p.z), y = p.y - 0.05, P = (d, h) => [p.x + p.tx * d, y + h, p.z + p.tz * d], m = (a, c) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      for (const [a, b, c, d] of [[P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2)], [P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18)]]) {
        const q = m(a, c); g.quadO(a, b, c, d, col, [q[0] - p.ox, q[1], q[2] - p.oz]); g.quadO(a, b, c, d, lite(col, 0.86), [q[0] + p.ox, q[1], q[2] + p.oz]); }
    };
    const umbrella = (p, col) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.04, 2.05, 0.04, 0, POLE, null, true); cone(g, p.x, p.y + 1.82, p.z, 1.15, 0.36, 8, col, lite(col, 1.12), 0); };
    const ambulance = (p, rot) => {   // white van, a red band, a light bar
      const y = lowY(p, 1.2) + 0.02, g = scen.get(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.85, 0.12, 0.1], true); box(g, p.x, y + 0.82, p.z, 4.5, 0.18, 1.93, rot, RED, null, true); st.vans++;
    };
    const scooter = (x, z, rot, col) => {   // a parked two-wheeler: wheels, the floor, the seat, the front shield and handlebar
      const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot);
      for (const d of [-0.62, 0.62]) cyl(g, x + c * d, y, z + s * d, 0.2, 0.1, 6, DARK, DARK, 0);
      box(g, x, y + 0.22, z, 1.2, 0.12, 0.3, rot, lite(col, 0.8), null, true); box(g, x - c * 0.3, y + 0.3, z - s * 0.3, 0.62, 0.42, 0.34, rot, col, DARK, true);
      box(g, x + c * 0.5, y + 0.28, z + s * 0.5, 0.14, 0.62, 0.36, rot, col, null, true); box(g, x + c * 0.52, y + 0.92, z + s * 0.52, 0.06, 0.05, 0.6, rot, DARK, null, true); st.scooters++;
    };
    const steelFence = (p) => {   // crowd fence, 2.5 m x 1.1 m of galvanised tube
      const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) box(g, p.x + c * k * 0.3, y + 0.2, p.z + s * k * 0.3, 0.03, 0.86, 0.03, p.rot, STEEL, null, true);
    };

    /* ---- groups ---- */
    // a marshal point after a corner: two (or three) marshals, the extinguisher, cones; every other one a white canopy; some water barriers
    const post = (k, n) => {
      const s0 = turnS(k); if (s0 == null) return; const side = outSide(k);
      for (let s = s0 + 35; s <= s0 + 120; s += 5) { const p = pt(s, side, 2.6); if (!free(p, 2, 2.2, 0.9)) continue;
        for (let m = 0; m < n; m++) marshal(pt(s + (m - (n - 1) / 2) * 1.6, side, 1.7 + (m % 2) * 0.5));
        extinguisher(pt(s + 2.4, side, 1.4)); trafficCone(pt(s - 2.6, side, 1.2)); trafficCone(pt(s - 3.6, side, 1.2));
        if (k % 2 === 0) { const q = pt(s, side, 6.2); if (free(q, 2.2, 5, 0.8)) canopy(claim(q, 2.2, true), WHITE); }
        if (k % 3 === 1) for (let j = 0; j < 3; j++) plastic(pt(s + 6 + j * 2.05, side, 1.6), j);
        claim(p, 2, true); st.at.push(['post', k, Math.round(s - T.startS)]); return; }
    };
    const medical = (k) => {   // an ambulance parked nose out after a corner, a canopy beside it
      const s0 = turnS(k); if (s0 == null) return; const side = outSide(k), p = spot(s0 + 80, s0 + 200, side, [7, 9.5, 12, 15], 3, 6, 1.1); if (!p) return;
      ambulance(p, p.rot + (R() < 0.5 ? PI : 0)); const q = pt(p.s + 6, side, 7.5); if (free(q, 2.2, 6, 0.8)) canopy(claim(q, 2.2, true), WHITE);
      marshal(pt(p.s + 3, side, 4.5)); st.at.push(['med', k, Math.round(p.s - T.startS)]);
    };
    // vendors in a row along the road at ex, facing it, people strolling in front
    const vendors = (sa, sb, side, ex, n) => { let m = 0;
      for (let s = sa; s <= sb && m < n; s += 3.6) { const p = pt(s, side, ex); if (!free(p, 1.8, ex - 2, 0.8)) continue; stall(p, TENTS[m % TENTS.length]); claim(p, 1.8, true); m++; s += 0.4; }
      for (let j = 0; j < m * 2; j++) { const p = pt(sa + R() * (sb - sa), side, ex - 3 - R() * 2.5); if (!taken(p.x, p.z, 0.4)) fan(p.x, p.z, p.tx * (R() < 0.5 ? 1 : -1), p.tz * (R() < 0.5 ? 1 : -1), false); }
      if (m) st.at.push(['vend', Math.round(sa - T.startS), m]); return m; };
    // scooters in tight rows, nose to the road, every row a metre and a half deeper
    const scooterPark = (sa, len, side, ex, rows) => { let m = 0;
      for (let r = 0; r < rows; r++) for (let s = sa; s <= sa + len; s += 0.85) { const p = pt(s, side, ex + r * 2.4); if (R() < 0.12 || !free(p, 0.5, ex - 1, 0.5)) continue; mine.push([p.x, p.z, 0.35]);
        scooter(p.x, p.z, Math.atan2(-p.oz, -p.ox) + (R() - 0.5) * 0.2, pick(SCOOT)); m++; }
      if (m) { const p = pt(sa + len / 2, side, ex + rows * 1.2); exclPush(p.x, p.z, Math.max(len / 2, rows * 1.4)); st.at.push(['scoot', Math.round(sa - T.startS), m]); } return m; };
    const carPark = (sa, len, side, ex, rows) => { let m = 0;
      for (let r = 0; r < rows; r++) for (let s = sa; s <= sa + len; s += 2.7) { const p = pt(s, side, ex + r * 6); if (R() < 0.15 || !free(p, 1.4, ex - 2, 0.6)) continue; claim(p, 1.4, false); exclPush(p.x, p.z, 2.6); CR.avoid(p.x, p.z, 2.4);
        parkedCar(scen.get(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, Math.atan2(-p.oz, -p.ox) + (r % 2 ? PI : 0), pick(CARS), R() < 0.3 ? 5 : R() < 0.5 ? 3 : 1); m++; st.cars++; }
      if (m) st.at.push(['cars', Math.round(sa - T.startS), m]); return m; };
    // a grassy bank behind a crowd fence: groups standing and sitting, sun umbrellas
    const bank = (k, len, groups) => {
      const s0 = turnS(k); if (s0 == null) return; const side = outSide(k), sa = s0 - len / 2; let fences = 0;
      for (let s = sa; s <= sa + len; s += 2.56) { const p = pt(s, side, 3.4); if (nrNear(p.x, p.z).dd < 3 || excluded(p.x, p.z) || pitSide(s, side)) continue; steelFence(p); fences++; }
      if (!fences) return; let n = 0;
      for (let t = 0; t < groups * 6 && n < groups; t++) { const p = pt(sa + R() * len, side, 5.5 + R() * 9); if (!free(p, 1.4, 4.5, 1.4) || nrSlope(p.x, p.z) > 0.6) continue; claim(p, 1.2, false); n++;
        const m = 3 + Math.floor(R() * 4); for (let q = 0; q < m; q++) { const a = R() * TAU, d = 0.5 + R() * 1.1; fan(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, -p.ox, -p.oz, R() < 0.55); }
        if (R() < 0.6) umbrella(p, pick(FLAGS)); }
      st.at.push(['bank', k, Math.round(s0 - T.startS)]);
    };
    const flagsRow = (sa, sb, side, ex, step) => { for (let s = sa, k = 0; s <= sb; s += step, k++) { const p = pt(s, side, ex); if (nrNear(p.x, p.z).dd >= 0.8 && !excluded(p.x, p.z) && !taken(p.x, p.z, 0.3) && !pitSide(s, side)) feather(p, FLAGS[k % FLAGS.length]); } };

    /* ---- the day ---- */
    const SEGER = [8, 9, 10];   // Turns 9 to 11: under the closed hill, staff only
    turns.forEach((t, k) => post(k, SEGER.includes(k) || k % 4 === 0 ? 2 : 3));
    for (const k of [4, 12]) medical(k);
    if (VAR !== 'A') {
      const S = T.startS;
      vendors(S + 1760, S + 1860, 1, 9, VAR === 'C' ? 10 : 6);   // the long run between the stands: food under canopies
      scooterPark(S + 1900, VAR === 'C' ? 70 : 46, 1, 10, VAR === 'C' ? 4 : 3);
      carPark(S + 1990, 60, 1, 12, 2);
      for (const k of [1, 6, 15]) bank(k, 50, VAR === 'C' ? 7 : 4);
    }
    if (VAR === 'C') {
      const S = T.startS;
      vendors(S + 820, S + 900, -1, 9, 8); flagsRow(S + 800, S + 920, -1, 3.2, 9); flagsRow(S + 1750, S + 1880, 1, 3.2, 9);
      scooterPark(S + 930, 50, -1, 10, 3);
      for (const k of [3, 13]) bank(k, 44, 5);
    }
    return st;
  };
})();
