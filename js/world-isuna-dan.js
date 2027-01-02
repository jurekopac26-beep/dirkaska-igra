/* =====================================================================================================================================
   WORLD — Isuna, Bhutan: the race day along the valley road (dan dirke), World.ext.isunaDan, called once by js/world-isuna.js's S.extra
   (after the chain bridge, before the builder's own crowds and trees: they keep clear of what is claimed here).
   Drawn (by the share of the race between the start line and the finish, so it follows the road wherever its start and finish are, behind
   the barrier line on whichever side has level ground):
     the service: white ambulances (red band, light bar) at the start, the middle and the finish, light police pick-ups with cones and orange
       and white water-filled barriers closing the side ground at the start and the finish, marshals in orange vests every ~380 m;
     option A, C: red and white tape and steel crowd fences in the start and finish zones, a gazebo with a table at each, a small table of
       water and fruit half way (the hydration point); option C also tape along the bridge and a few small groups watching.
   Options (MOZNOST below): 'A' the service and the start, finish and water point (recommended at first), 'B' the service only, 'C' as A and the tape (chosen 9. 12. 2026, the default)
     at the bridge, more gazebos and a few small groups of spectators.
   Sources (read 9. 12. 2026; no licensed photograph of a race day here was found, so nothing is copied from one): road races of about 100 km
     run on the highway between Thimphu and Paro, past Chuzom (bbs.bt; littlebhutan.com); volunteers in orange keeping the crowds at public
     events (dailybhutan.com); support vehicles kept off the course, little other traffic, water and food stations along the route (the
     public pages of the marathons in the valley).
   Assumed (no source for them): the colours of the ambulances (white, a red band) and of the police pick-ups (white, the dark band of the
     track's own police), the water-filled barriers, the crowd fences, the tape and the gazebos.
   Not drawn: banners, arches, any lettering, emblem, sponsor, event or name (docs: Pravna varnost); no camping, no car parks.
   Everything is static scenery in the builder's chunks (no new material), out of the cars' reach beyond the barrier line: nothing here
   collides; the driving is unchanged. Own random stream: the builder's is not drawn from.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cone, crowdPut, cyl, parkedCar, rng } = API;

  const MOZNOST = 'C';   // 'A' the service, start, finish and the water point (recommended at first), 'B' the service only, 'C' as A and more tape, gazebos, a few spectators (chosen 9. 12. 2026)

  World.ext.isunaDan = function (o) {
    const { scen, exclPush, excluded, CR } = o, T = API.T, vrGround = API.vrGround, vrNear = API.vrNear, vrSlope = API.vrSlope, vrStubAt = API.vrStubAt;
    if (!T || !vrGround || !vrNear) return null;
    const R = rng(6143), PI = Math.PI, N = T.N, st = { amb: 0, police: 0, marshal: 0, tent: 0, fence: 0, tape: 0, people: 0 };
    const sA = T.startS, sB = T.finishS, D = sB - sA, at = (f) => sA + f * D;   // (a share of the race to its distance along the road)
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.1, 0.08], BAND = [0.09, 0.09, 0.11], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7];
    const VEST = [1, 0.5, 0.08], CLOTH = [[0.92, 0.92, 0.9], [0.86, 0.52, 0.16], [0.74, 0.16, 0.12]], WOOD = [0.5, 0.36, 0.22], FRUIT = [0.9, 0.62, 0.1];
    const FANS = [[0.62, 0.22, 0.18], [0.86, 0.66, 0.2], [0.3, 0.42, 0.66], [0.92, 0.9, 0.86], [0.46, 0.3, 0.5]];   // the gho's and kira's checks: reds, yellows, blues
    const pick = (a) => a[Math.floor(R() * a.length)];

    // a point 'ex' metres beyond the barrier on 'side' (1 right, -1 left in the direction of the race) at s: position, ground, the road's
    // heading (rot), its direction (tx, tz) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { s = Math.max(1, Math.min(T.len - 1, s)); const i = Math.min(N - 1, T.idx(s)), off = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * off, z = T.pz[i] + T.nz[i] * off;
      return { x, z, y: vrGround(x, z), rot: Math.atan2(T.tz[i], T.tx[i]), tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, s, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = vrGround(x + r, z), b = vrGround(x - r, z), c = vrGround(x, z + r), d = vrGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // free ground for a thing of radius r: dd metres off every leg of the road beyond its barrier, off the side roads, nothing of the world's
    // own there (buildings, pulls, the bridge), none of ours, level enough
    const free = (p, r, dd) => vrNear(p.x, p.z).dd >= dd && !excluded(p.x, p.z) && !(vrStubAt && vrStubAt(p.x, p.z, r + 1)) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= 0.9 && (!vrSlope || vrSlope(p.x, p.z) < 0.28);
    const av = [];   // (the builder's crowds keep out of these: given to CR.avoid at the end)
    const claim = (p, r, rp) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1.5); av.push([p.x, p.z, rp == null ? r : rp]); return p; };
    const lowY = (p, r) => Math.min(p.y, vrGround(p.x + r, p.z), vrGround(p.x - r, p.z), vrGround(p.x, p.z + r), vrGround(p.x, p.z - r));
    // the first free place for a thing of radius r between sa and sb, on the side given (0: either, the right first), at the offsets exs
    const spot = (sa, sb, side, exs, r, dd) => { for (let s = sa; s <= sb; s += 3) for (const sd of side ? [side] : [1, -1]) for (const ex of exs) { const p = pt(s, sd, ex); if (free(p, r, dd)) return claim(p, r); } return null; };
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, vrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const ok = (p, dd) => vrNear(p.x, p.z).dd >= dd && !excluded(p.x, p.z) && !(vrStubAt && vrStubAt(p.x, p.z, 1));   // (a thin thing: a post, a cone)
    // (the crowd line: a tape or a fence between the barrier and the builder's own spectators at the start and the finish, who stand from 2.6 m
    // beyond it: inside their circles is free for it, nothing else of the world's is)
    const inCrowd = (x, z) => (CR.circ || []).some((e) => (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r);
    const okLine = (p) => vrNear(p.x, p.z).dd >= 1 && !(vrStubAt && vrStubAt(p.x, p.z, 1)) && !taken(p.x, p.z, 0.4) && (!excluded(p.x, p.z) || inCrowd(p.x, p.z));

    /* ---- the pieces ---- */
    const ours = (x, z) => mine.some((m) => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (m[2] + 1.6) ** 2);   // (inside our own keep-out, not the world's)
    const man = (x, z, fx, fz, col, staff) => { if (vrNear(x, z).dd < 1.5 || (excluded(x, z) && !ours(x, z)) || (vrStubAt && vrStubAt(x, z, 1))) return false;
      const k = crowdPut(CR, x, vrGround(x, z), z, fx, fz, { col, staff, pose: 0 }, 1); if (k) st.people++; return k; };
    const marshal = (p) => { if (man(p.x, p.z, -p.ox, -p.oz, VEST, true)) { st.marshal++; av.push([p.x, p.z, 1.2]); return true; } return false; };
    const lightBar = (g, x, y, z, rot, c2) => box(g, x, y, z, 0.24, 0.12, 1.2, rot, WHITE, c2, true);
    const ambulance = (p, rot) => {   // a white van, a red band along it, a light bar
      const g = G(p), y = lowY(p, 1.4) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x, y + 0.82, p.z, 4.52, 0.2, 1.94, rot, RED, null, true); lightBar(g, p.x + Math.cos(rot) * 0.6, y + 1.86, p.z + Math.sin(rot) * 0.6, rot, RED); st.amb++;
    };
    const police = (p, rot) => {   // a light pick-up: white, the police's dark band, a light bar on the cab
      const g = G(p), y = lowY(p, 1.4) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 5, undefined, true);
      box(g, p.x, y + 0.78, p.z, 4.75, 0.16, 1.9, rot, BAND, null, true); lightBar(g, p.x + Math.cos(rot) * 0.4, y + 1.62, p.z + Math.sin(rot) * 0.4, rot, [0.2, 0.4, 0.9]); st.police++;
    };
    const tCone = P11('stozec_kul', (p) => { if (!ok(p, 1.2)) return; const g = G(p); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const water = P11('voda', (p, k) => { if (!ok(p, 1.6)) return; const g = G(p), c = k % 2 ? WHITE : ORANGE; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, null, true); });   // P11
    const steelFence = P11('zapora', (p) => {   // a crowd fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) box(g, p.x + c * k * 0.3, y + 0.2, p.z + s * k * 0.3, 0.03, 0.86, 0.03, p.rot, STEEL, null, true);
      st.fence++;
    });   // P11
    // red and white tape on thin posts every 4 m from sa to sb at ex (the strips: short flat boxes in the two colours in turn)
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 4) { const p = pt(s, side, ex); if (!okLine(p)) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.15, 0.05, p.rot, WHITE, null, true);   // P11
        if (a && Math.hypot(p.x - a.x, p.z - a.z) < 6) { const dx = p.x - a.x, dz = p.z - a.z, len = Math.hypot(dx, dz), r = Math.atan2(dz, dx), y0 = (a.y + p.y) / 2 + 0.92;
          for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4; box(g, a.x + dx * t, y0, a.z + dz * t, len / 4, 0.07, 0.01, r, k % 2 ? WHITE : RED, null, true); } st.tape++; }
        });   // P11
        a = p; } };
    // a 3 x 3 m gazebo: four legs, the roof (a low four-sided cone), a table under it with water bottles (and fruit at the water point)
    const gazebo = P11('sotor', (p, food) => {   // P11
      const g = G(p), y = lowY(p, 1.6), c = Math.cos(p.rot), s = Math.sin(p.rot), col = pick(CLOTH);
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) box(g, p.x + c * u - s * v, y, p.z + s * u + c * v, 0.05, 2.15, 0.05, p.rot, STEEL, null, true);
      box(g, p.x, y + 2.05, p.z, 3.0, 0.22, 3.0, p.rot, col, null, true); cone(g, p.x, y + 2.27, p.z, 2.12, 0.62, 4, col, col, p.rot + PI / 4);
      box(g, p.x, y + 0.7, p.z, 1.8, 0.05, 0.7, p.rot, WHITE, null, true); box(g, p.x, y, p.z, 1.6, 0.7, 0.04, p.rot, STEEL, null, true);
      for (let k = 0; k < 5; k++) { const u = -0.7 + k * 0.35; cyl(g, p.x + c * u, y + 0.75, p.z + s * u, 0.04, 0.24, 5, [0.62, 0.8, 0.92], [0.2, 0.4, 0.8], 0); }
      if (food) box(g, p.x - s * 0.18, y + 0.75, p.z + c * 0.18, 0.5, 0.14, 0.3, p.rot, FRUIT, null, true);
      st.tent++;
    });   // P11
    const nose = (p) => Math.atan2(-p.oz, -p.ox) + (R() - 0.5) * 0.3;   // (a vehicle nose to the road: out in a moment)

    /* ---- the start and the finish: police closing the side ground, an ambulance, (A, C) tape, fences, a gazebo ---- */
    const zone = (s0, dir) => {   // dir: +1 the zone runs on after s0 (the start), -1 before it (the finish)
      const s1 = s0 + dir * 60, a = Math.min(s0, s1), b = Math.max(s0, s1);
      for (const sd of [1, -1]) {
        const g0 = s0 - dir * 18;   // (the closure before the start line, past the finish: the ground behind the barrier kept clear)
        for (let k = 0; k < 3; k++) water(pt(g0 + (k - 1) * 2.05, sd, 2.4), k);
        for (let k = 0; k < 3; k++) tCone(pt(g0 - dir * (5 + k * 2.5), sd, 2.1));
      }
      const pp = spot(Math.min(s0 - dir * 40, s0 - dir * 22), Math.max(s0 - dir * 40, s0 - dir * 22), 0, [6.5, 8.5], 2.6, 4); if (pp) { police(pp, pp.rot + (R() < 0.5 ? PI : 0)); marshal(pt(pp.s - 2, pp.side, 4.2)); }
      const pa = spot(a + 10, b + 30, 0, [6, 8, 10.5], 2.7, 4); if (pa) { ambulance(pa, nose(pa)); marshal(pt(pa.s + 3.5, pa.side, 3.6)); }
      if (MOZNOST === 'B') return;
      for (const sd of [1, -1]) {   // the tape along the zone, steel crowd fences by the line itself
        tape(a - 6, b + 6, sd, 1.5);
        for (let s = s0 - 14; s <= s0 + 14; s += 2.56) { const p = pt(s, sd, 2.0); if (okLine(p)) steelFence(p); }
      }
      const pg = spot(a + 4, b, 0, [7.5, 9.5], 2.4, 6); if (pg) { gazebo(pg, false); man(pg.x + pg.tx * 2.4, pg.z + pg.tz * 2.4, -pg.ox, -pg.oz, VEST, true); }
      if (MOZNOST === 'C') { const q = spot(a + 4, b, 0, [7.5, 9.5], 2.4, 6); if (q) gazebo(q, false); }
    };
    zone(sA, 1); zone(sB, -1);

    /* ---- along the road: an ambulance half way, the marshals, (A, C) the water point ---- */
    { const p = spot(at(0.48), at(0.62), 0, [6, 8, 10.5], 2.7, 4); if (p) { ambulance(p, nose(p)); marshal(pt(p.s + 3.5, p.side, 3.6)); } }
    for (let s = sA + 380, k = 0; s < sB - 200; s += 380, k++) {   // a marshal at the barrier every ~380 m, on the side with room (the inside of a bend first)
      for (const sd of k % 2 ? [-1, 1] : [1, -1]) { const p = pt(s + (R() - 0.5) * 30, sd, 2.6); if (!taken(p.x, p.z, 2) && marshal(p)) break; }
    }
    if (MOZNOST !== 'B') {
      const p = spot(at(0.42), at(0.56), 0, [6.5, 8.5], 2.4, 5);
      if (p) { gazebo(p, true); st.voda = Math.round(p.s); for (const u of [-1.8, 1.8]) man(p.x + p.tx * u + p.ox * 1.4, p.z + p.tz * u + p.oz * 1.4, -p.ox, -p.oz, VEST, true);
        for (let k = 0; k < 4; k++) tCone(pt(p.s - 6 + k * 4, p.side, 1.6)); }
    }

    /* ---- option C: the tape along the bridge's end of the road and a few small groups watching ---- */
    if (MOZNOST === 'C') {
      const m = o.out.marks && o.out.marks.Most, nb = m ? vrNear(m[0], m[1]) : null, sBr = nb && nb.i >= 0 ? nb.i * T.ds : at(0.55);
      for (const sd of [1, -1]) tape(sBr - 50, sBr + 50, sd, 1.5);
      for (const f of [0.22, 0.36, 0.7, 0.84]) {
        const p = spot(at(f), at(f + 0.06), 0, [4.5, 6], 2.2, 3.5); if (!p) continue;
        const n = 2 + Math.floor(R() * 3); for (let k = 0; k < n; k++) man(p.x + p.tx * (k - n / 2) * 0.9, p.z + p.tz * (k - n / 2) * 0.9, -p.ox, -p.oz, pick(FANS), false);
      }
    }
    for (const [x, z, r] of av) CR.avoid(x, z, r);
    return st;
  };
})();
