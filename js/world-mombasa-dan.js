/* Mombasa, Kenya: the race day beside the closed avenue and the shore road (docs/proge/mombasa-dan-dirke.md). Its own builder, called by
   js/world-mombasa.js after its few spectators and before its trees (so the trees keep off what stands here).
   As a closure of Mombasa's streets is done (the police announce it, traffic police and marshals direct at the junctions): the road shut at
   both its ends by red-and-white water-filled barriers, cones and a white patrol car with a blue band; traffic police (white shirts, a
   reflective vest) at the roundabout and at the side streets by the start and the finish; marshals in hi-vis at the start, the finish and
   under the fortress, each post with its extinguisher; an ambulance behind the start. The side streets' mouths closed a few metres in by a
   row of water barriers. A few one-colour canopies and portable toilets on the open ground behind the start. Three sizes (docs/vprasanja.md,
   card dd-mombasa): A modest, B medium (recommended), C full. No lettering, no emblems, no names; no new spectators (staff only). All
   static scenery in the builder's chunks (no new material), at or beyond the barrier line: nothing here collides, the driving is unchanged.
   Nothing on the sea (the shore road's sea side), nothing in the fortress. Off until »ok« (ON below): until then only with ?dd=A, ?dd=B or
   ?dd=C (?dd=1: the recommended one) in the address. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  World.ext = World.ext || {};
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const ON = true;           // »ok« on the card dd-mombasa (the decision of 9. 12.: C); ?dd=0 turns it off, ?dd=A|B|C shows the others
  const RECOMMENDED = 'C';   // the size shown when it is on
  const size = () => {
    let q = null; try { const m = /[?&]dd=([^&#]*)/.exec(location.search || ''); if (m) q = decodeURIComponent(m[1]).toUpperCase(); } catch (e) { q = null; }
    if (q === 'A' || q === 'B' || q === 'C') return q;
    if (q === '0') return null;
    return q != null || ON ? RECOMMENDED : null;
  };

  World.ext.mombasaDan = (K) => { T = API.T || T; const z = size(); if (z && K && K.CR) return dan(K, z); return 0; };

  function dan(K, Z) {
    const R = rng(15551), B = Z !== 'A', C = Z === 'C', PI = Math.PI, { scen, CR, sAt, dFin } = K;
    const N = T.N, sMax = (N - 2) * T.ds;
    const RED = [0.84, 0.12, 0.1], WHITE = [0.94, 0.94, 0.92], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.52, 0.54], STEEL = [0.66, 0.68, 0.7];
    const BLUE = [0.12, 0.28, 0.62], HIY = [0.86, 0.92, 0.18], HIO = [1, 0.5, 0.08], POL = [0.95, 0.95, 0.93];   // POL: the traffic police's white shirt
    const TENTS = [[0.92, 0.92, 0.9], [0.2, 0.42, 0.66], [0.82, 0.24, 0.16], [0.9, 0.74, 0.24]];   // canopies: one colour each, no print
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.56, 0.46]];
    const CARS = [[0.92, 0.92, 0.9], [0.76, 0.78, 0.8], [0.84, 0.8, 0.7]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = K.nrGround, near = (x, z) => K.nrNear(x, z).dd, G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    let nP = 0, nI = 0;   // people put, items built (for out.stats)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)); if (!q) return null; const o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const land = (x, z, m) => K.seaD(x, z) < -(m == null ? 2 : m) && !K.inFort(x, z, 3);
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // free: on land, off the houses and the start's banner (excluded), off the side streets (unless sr), off own things, flat enough
    const free = (p, r, dd, sr) => !!p && near(p.x, p.z) >= dd && land(p.x, p.z, r + 1) && !K.excluded(p.x, p.z, true) && (sr || !K.inSR(p.x, p.z, r)) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= 0.7;
    const claim = (p, r, who) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r); if (!who && CR.avoid) CR.avoid(p.x, p.z, r); return p; };   // (who: a person stands there, the crowd's own spacing keeps the rest off)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    // the first free place for a thing of radius r between d0 and d1 (metres from the start) on 'side', tried at the offsets exs
    const spot = (d0, d1, side, exs, r, dd, who) => { const st = d1 >= d0 ? 3 : -3; for (let d = d0; st > 0 ? d <= d1 : d >= d1; d += st) for (const ex of exs) { const p = pt(sAt(d), side, ex); if (free(p, r, dd) && (!who || canStand(p))) return claim(p, r, who); } return null; };
    const canStand = (p) => { const L = CR.sp && CR.sp.get(Math.floor(p.x / 0.8) + ',' + Math.floor(p.z / 0.8)); return !L || !L.length; };   // (no one of the crowd on that very spot)

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5 || !land(x, z, 1)) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) nP++; return ok; };
    const extinguisher = P11('gasilnik_kul', (x, z) => { cyl(G(x, z), x, gy(x, z) - 0.02, z, 0.09, 0.6, 6, RED, lite(RED, 1.1)); });   // P11
    const post = (p, col) => { if (!p || !man(p.x, p.z, -p.ox, -p.oz, col, 0)) return; extinguisher(p.x + p.tx * 0.7, p.z + p.tz * 0.7); nI++; };   // a marshal facing the road, the extinguisher by them
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); nI++; });   // P11
    const rw = P11('voda', (p, k, rot) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED, y = lowY(p, 0.7) - 0.03, r = rot == null ? p.rot : rot;   // a red-and-white plastic road barrier (water-filled), 1.2 m   // P11
      box(g, p.x, y, p.z, 1.2, 0.5 + p.y - y, 0.42, r, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.2, 0.32, 0.24, r, c, lite(c, 1.05), true); nI++; });   // P11
    const lightbar = (x, y, z, rot) => box(G(x, z), x, y, z, 0.22, 0.12, 1.2, rot, [0.88, 0.88, 0.9], BLUE, true);
    const patrol = (p, rot) => {   // the police: a white saloon with a blue band along its flanks and a blue light bar, no lettering
      const g = G(p.x, p.z), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 0, undefined, true);
      box(g, p.x, y + 0.5, p.z, 4.42, 0.14, 1.83, rot, BLUE, BLUE, true); lightbar(p.x, y + 1.43, p.z, rot); nI++; };
    const ambulance = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 1.4) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);   // a white van with a red band
      box(g, p.x, y + 0.72, p.z, 4.9, 0.16, 1.98, rot, RED, RED, true); box(G(p.x, p.z), p.x, y + 2.02, p.z, 0.22, 0.12, 1.3, rot, [0.88, 0.88, 0.9], RED, true); nI++; };
    const canopy = P11('sotor', (p, col, sz) => {   // a one-colour 3 x 3 m (or 3 x 4.5) pop-up canopy: four legs, a flat roof with a valance, a table under it   // P11
      const g = G(p.x, p.z), y = lowY(p, 1.6), a = sz || 3, b = 3, ca = Math.cos(p.rot), sa = Math.sin(p.rot);
      for (const [u, v] of [[a / 2, b / 2], [a / 2, -b / 2], [-a / 2, b / 2], [-a / 2, -b / 2]]) { const x = p.x + ca * u - sa * v, z = p.z + sa * u + ca * v; box(g, x, y, z, 0.05, 2.25 + p.y - y, 0.05, p.rot, POLE, null, true); }
      box(g, p.x, p.y + 2.25, p.z, a, 0.22, b, p.rot, col, lite(col, 1.06), true); box(g, p.x, p.y + 2.47, p.z, a * 0.7, 0.3, b * 0.7, p.rot, lite(col, 0.94), lite(col, 1.1), true);
      box(g, p.x, y, p.z, a * 0.6, 0.76 + p.y - y, 0.7, p.rot, [0.9, 0.9, 0.88], null, true); nI++; });   // P11
    const toilet = P11('wc_kul', (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.7); box(g, p.x, y, p.z, 1.1, 2.3 + p.y - y, 1.1, p.rot, col, lite(col, 1.15), true); nI++; });   // P11
    const scaffold = P11('trdno', (p) => {   // a camera's scaffold: four tubes, a deck at 2.6 m with a rail, the camera operator on it   // P11
      const g = G(p.x, p.z), y = lowY(p, 1.2), ca = Math.cos(p.rot), sa = Math.sin(p.rot);
      for (const [u, v] of [[0.9, 0.9], [0.9, -0.9], [-0.9, 0.9], [-0.9, -0.9]]) { const x = p.x + ca * u - sa * v, z = p.z + sa * u + ca * v; box(g, x, y, z, 0.06, 3.6 + p.y - y, 0.06, p.rot, STEEL, null, true); }
      box(g, p.x, p.y + 2.5, p.z, 2, 0.1, 2, p.rot, [0.6, 0.5, 0.36], null, true); box(g, p.x, p.y + 3.5, p.z, 2, 0.05, 2.02, p.rot, STEEL, null, true);
      if (crowdPut(CR, p.x, p.y + 2.6, p.z, -p.ox, -p.oz, { col: [0.3, 0.32, 0.36], staff: true, pose: 3 }, 1)) nP++; CR.avoid && CR.avoid(p.x, p.z, 1.2); nI++; });   // P11
    const tape = (d0, d1, side, ex) => {   // red-and-white tape on thin posts at 0.9 m (its bands drawn span by span)
      let a = null, k = 0;
      for (let d = d0; d <= d1 + 0.01; d += 3) { const p = pt(sAt(d), side, ex); if (!p || near(p.x, p.z) < 0.3 || !land(p.x, p.z, 0.5) || K.inSR(p.x, p.z, 0.3) || K.excluded(p.x, p.z, true)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.05, 0.04, p.rot, POLE, null, true);   // P11
        if (a) { const dx = p.x - a.x, dz = p.z - a.z, l = Math.hypot(dx, dz); if (l < 4.5) box(g, (a.x + p.x) / 2, (a.y + p.y) / 2 + 0.86, (a.z + p.z) / 2, l, 0.08, 0.012, Math.atan2(dz, dx), k % 2 ? WHITE : RED, null, true); }
        });   // P11
        a = p; k++; }
      nI++;
    };

    /* ---- 1. the road shut at its two ends: beyond Core's end wall a row of water barriers across, a patrol car, cones; a policeman ---- */
    for (const [i, dir] of [[0, -1], [N - 1, 1]]) {
      const tx = T.tx[i] * dir, tz = T.tz[i] * dir, nx = T.nx[i], nz = T.nz[i], rot = Math.atan2(T.tz[i], T.tx[i]);
      const at = (along, o) => { const x = T.px[i] + tx * along + nx * o, z = T.pz[i] + tz * along + nz * o; return { x, z, y: gy(x, z), rot, tx, tz, ox: -tx, oz: -tz }; };
      let k = 0; for (let o = -T.bl[i] + 0.6; o <= T.br[i] - 0.6; o += 1.25) { const p = at(6, o); if (land(p.x, p.z, 1)) rw(p, k++, rot + PI / 2); }
      const pc = at(12, T.br[i] * 0.35); if (land(pc.x, pc.z, 3)) patrol(pc, rot + 0.5);
      for (const o of [-2.5, 0, 2.5]) { const p = at(3.6, o); if (land(p.x, p.z, 1)) trafficCone(p); }
      const pm = at(3, -(T.bl[i] + 1.4)); man(pm.x, pm.z, -nx, -nz, POL, 0);   // (beside the barrier line, facing the closed road)
      if (C) { const pv = at(13, -T.bl[i] * 0.45); if (land(pv.x, pv.z, 3)) patrol(pv, rot - 0.4); }
    }

    /* ---- 2. traffic police and marshals ---- */
    const named = (n, dflt) => { const q = (T.names || []).find(o => o.n === n); return q ? q.d : dflt; };
    const dRb = named('Krožišče', 265), dFt = named('Trdnjava', 1130);
    // the roundabout: two traffic policemen, one each side
    for (const side of [-1, 1]) post(spot(dRb - 20 * side, dRb + 20 * side, side, [1.2, 2.2], 0.5, 0.8, 1), POL);
    // the side streets nearest the start and the finish: a policeman at each mouth (the mouths' own closures below)
    const ust = (K.SC && K.SC.ustja ? K.SC.ustja : []).map(([a, b, side]) => ({ a: a - T.startS, b: b - T.startS, side })).filter(u => u.b > -110 && u.a < (T.len - T.startS) - 4);
    const nearEnd = (d) => ust.filter(u => Math.abs((u.a + u.b) / 2 - d) < 260).sort((p, q) => Math.abs((p.a + p.b) / 2 - d) - Math.abs((q.a + q.b) / 2 - d))[0];
    for (const u of [nearEnd(0), nearEnd(dFin)]) if (u) post(spot(u.b + 1, u.b + 8, u.side, [0.9, 1.6], 0.5, 0.6, 1), POL);
    // marshals: the start, the finish, under the fortress (A); every ~300 m (B), ~150 m (C), the sides alternating
    let mk = 0;
    for (const d of [20, dFin - 25, dFt]) for (const side of [-1, 1]) post(spot(d, d + 24, side, [1.4, 2.4, 3.4], 0.5, 1, 1), mk++ % 2 ? HIO : HIY);
    if (B) { const st = C ? 150 : 300; for (let d = st, s = 1; d < dFin - 40; d += st, s = -s) if (Math.abs(d - dFt) > 60 && Math.abs(d - dRb) > 40) post(spot(d, d + 30, s, [1.2, 2.2, 3.2], 0.5, 0.8, 1), mk++ % 2 ? HIO : HIY); }
    // the ambulance behind the start, on land
    for (const side of [-1, 1]) { const p = spot(-25, -90, side, [5, 7, 9], 3, 3.5); if (p) { ambulance(p, p.rot); break; } }

    /* ---- 3. the side streets shut (B, C): a row of water barriers across each mouth 3 m beyond the fence line, a policeman at every other;
           cones in front of them (C) ---- */
    if (B) {
      let ku = 0;
      for (const u of ust) {
        if (u.b < -100 || u.a > T.len - T.startS - 6) continue;
        let k = 0, first = null;
        for (let d = u.a - 0.6; d <= u.b + 0.6; d += 1.25) { const p = pt(sAt(d), u.side, 3.2); if (!p || !land(p.x, p.z, 1) || K.inFort(p.x, p.z, 4)) continue; if (!K.inSR(p.x, p.z, 0.6)) continue; rw(p, k++, p.rot); first = first || p; }
        if (!first) continue;
        if (C) for (let d = u.a + 1; d <= u.b - 1; d += 2.5) { const p = pt(sAt(d), u.side, 1.4); if (p && land(p.x, p.z, 1) && K.inSR(p.x, p.z, 0.3)) trafficCone(p); }
        if (ku++ % 2 === 0) { const p = pt(sAt(u.b + 1.6), u.side, 3.6); if (p) man(p.x, p.z, -p.ox, -p.oz, POL, 0); }
      }
    }

    /* ---- 4. tape where people stand without the catch fence: the roundabout (B) and under the fortress (C, the crowd there) ---- */
    if (B) for (const side of [-1, 1]) tape(dRb - 28, dRb + 28, side, 0.75);
    if (C) for (const side of [-1, 1]) tape(dFt - 40, dFt + 50, side, 0.6);

    /* ---- 5. behind the start: canopies and toilets (B: two canopies, two toilets; C: four canopies, service vans, a canopy at the finish too) ---- */
    if (B) {
      const nC = C ? 4 : 2; let nc = 0, nw = 0;
      for (const side of [-1, 1]) {
        for (let d = -30; d >= -100 && nc < (side < 0 ? nC / 2 : nC); d -= 7) { const p = pt(sAt(d), side, 6 + R() * 4); if (free(p, 2.6, 4.5)) { claim(p, 2.6); canopy(p, pick(TENTS)); nc++; } }
        for (let d = -45; d >= -100; d -= 4) { if (nw >= 2) break; const p = pt(sAt(d), side, 5); if (free(p, 0.9, 4)) { claim(p, 0.9); toilet(p, WC[nw % 2]); nw++; } }
      }
      if (C) {
        for (const side of [-1, 1]) { const p = spot(dFin + 15, dFin + 60, side, [6, 8, 10], 2.6, 4.5); if (p) { canopy(p, pick(TENTS)); break; } }
        let nv = 0; for (const [d0, d1] of [[-40, -100], [dFin + 20, dFin + 80]]) for (const side of [-1, 1]) { if (nv >= 3) break; const p = spot(d0, d1, side, [6, 8, 10], 3, 4.5); if (p) { parkedCar(G(p.x, p.z), p.x, lowY(p, 1.4) + 0.02, p.z, p.rot, pick(CARS), 4); nv++; nI++; } }
        // a camera's scaffold above the crowd under the fortress
        for (const side of [-1, 1]) { const p = spot(dFt - 30, dFt + 30, side, [5, 6.5, 8], 1.6, 4.5, 1); if (p) { scaffold(p); break; } }
      }
    }
    return { size: Z, people: nP, items: nI };
  }
})();
