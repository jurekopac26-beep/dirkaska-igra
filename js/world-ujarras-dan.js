/* Ujarrás, Costa Rica: the race day beside the road (World.ext.ujarrasDan, called from the gore world's extra in js/world-ujarras.js).
   No motor race has run on this road (Ruta 224); the research (docs/proge/ujarras.md, »Dan dirke«; README.md, Zasluge) found how a road
   is closed in Costa Rica and what the hill climb rules ask for:
   - the closures: the traffic police close the side roads about an hour before the first car (the national rally's notices). The devices
     are those of the Central American manual of uniform traffic control devices (SIECA): orange cones with white bands, barricades of
     boards striped orange and white at 45 degrees, orange drums with white bands. The officers wear a light blue shirt (the uniform's
     regulation). The builder already stands a row of cones across each mouth (they can be knocked over); here a barricade on each verge
     beside that row and an officer;
   - the marshal posts (FIA International Sporting Code, Appendix H, hill climbs): each in sight of the one before and the one after, so
     one at every bend and one about every 200 m between them; marshals in orange;
   - the rescue: a white ambulance with an orange band (Commons »Ambulancia01.jpg«, CC BY-SA 2.5), its crew in red (the Red Cross's
     uniform in the country's news), and a red fire engine (Commons »Costa Rican fire engine«, CC BY-SA 4.0) at the start, a second
     ambulance past the finish;
   - the spectators: the rally lets them stand only in a few marked places; the FIA rally safety guidelines mark those with green tape and
     the forbidden ground (the outside of a bend) with red and white tape. Only the lookout (Mirador de Ujarrás) gets a few people of its
     own; the start, the finish and the checkpoints keep the builder's crowds.
   No lettering, no emblems, no names; the vehicles in light paint. Everything is static scenery in the builder's chunks (no new material,
   no new draw call) beyond the barrier line, at a side road beyond its verge: out of the cars' reach, nothing here collides. The people
   go into the builder's instanced crowd as staff (shown on every device, see crowdLayer in js/world.js). Own random stream.
   Options (docs/vprasanja.md, Odločitve; World.ext.ujarrasDan.moznost, or ?dan=A in the address):
   'A' what the sources name: the closures, the marshal posts, the rescue vehicles, the cones, the start and the finish;
   'B' (closest to the sources) A + the spectators' places in green tape and the forbidden outsides of the two big bends in red
       and white, a few people at the lookout, canopies at the start and the finish, a plain light pick-up at four closures, drums; a blue light bar on
       that pick-up's roof (the user's choice, 24. 12. 2026: ujarras-vozilo B; the sources do not give the police vehicles' look);
   'C' (default, the user's choice, 23. 12. 2026) B + what is usual at such a race but has no source for this road: steel crowd fences at the start and the finish (for the tape),
       tyres round the outside of the tight bends, umbrellas and fire extinguishers at the posts, a first aid canopy and a recovery pick-up
       at the lookout, two portable cabins at the start. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext) return;
  const API = World.api, { box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const dan = function (ctx) {
    if (!T || T.def.id !== 'ujarras') return;
    // ?dan=A in the address (tools/shot.mjs --q dan=A) shows another option for the decision's pictures
    const q = typeof location !== 'undefined' && /[?&]dan=([ABC])\b/.exec(location.search || ''), want = q ? q[1] : dan.moznost;
    const M = want === 'A' || want === 'B' ? want : 'C', B = M !== 'A', C = M === 'C';
    const R = rng(22401), { scen, excluded, CR } = ctx, gy = API.vrGround, near = (x, z) => API.vrNear(x, z).dd, slope = API.vrSlope;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], RED = [0.84, 0.1, 0.08], BLUE = [0.07, 0.26, 0.92];
    const STAKE = [0.52, 0.4, 0.26], GREEN = [0.16, 0.64, 0.3], TYRE = [0.17, 0.17, 0.18], HIO = [1, 0.5, 0.08];
    const CELESTE = [0.52, 0.74, 0.93], CRUZ = [0.86, 0.13, 0.11];   // the traffic police's light blue shirt; the ambulance crew's red
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.2, 0.55, 0.36]];   // canopies: one colour each
    const SEAT = [0.24, 0.3, 0.27], shade = [];   // (shade: the plants keep clear of the umbrellas; added to `mine` last, the day's own things stand as before)
    const SHADE = [[0.16, 0.42, 0.86], [0.96, 0.8, 0.14], [0.95, 0.95, 0.95], [0.18, 0.62, 0.34]];   // umbrellas
    const SHIRT = [[0.85, 0.85, 0.82], [0.2, 0.36, 0.66], [0.72, 0.2, 0.18], [0.86, 0.72, 0.3], [0.36, 0.56, 0.42], [0.6, 0.62, 0.66]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.86, 0.84, 0.8]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    let nObj = 0, nStaff = 0, nFan = 0, nClosed = 0, nPost = 0, nLight = 0;

    // a point 'ex' beyond the barrier line on 'side' at s (min: at least this far off the centre line)
    const pt = (s, side, ex, min) => { const q = crAt(clamp(s, 2, sMax)), o = side * Math.max((side > 0 ? q.br : q.bl) + ex, min || 0), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    // a point of side road S: t along it from its mouth, u across it (as Track.stubCones: u < 0 left going in); ox, oz: out of it on u's side
    const sp = (S, t, u) => { const p = T.stubPt(S.k, t, {}), x = p.x - p.tz * u, z = p.z + p.tx * u, sd = u < 0 ? -1 : 1;
      return { x, z, y: gy(x, z), rot: p.h, tx: p.tx, tz: p.tz, ox: -p.tz * sd, oz: p.tx * sd }; };
    const mine = World.ext.ujarrasDan.mine = [];   // own footprints: [x, z, r]; the plants (js/world-ujarras-obcestje.js) keep clear of them
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // Vía 416 (OSM way 374904051), drawn by world-ujarras-obcestje.js, leaves the road before the grid: nothing of the day stands on it
    const v416 = (x, z, m) => z > 0 && z < 134 && Math.abs(x - 73.7 - (z - 15.1) * 0.1227) < 3.4 + m;
    const stub = (x, z, m) => v416(x, z, m) || !!(API.vrStubAt && API.vrStubAt(x, z, m));
    // free ground for a thing of radius r: off every leg of the road by dd, off the side roads, no landmark nor crowd, none of ours, level enough
    const free = (p, r, dd, maxRough) => near(p.x, p.z) >= dd && !excluded(p.x, p.z) && !stub(p.x, p.z, r + 0.5) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const ok = (p, dd) => near(p.x, p.z) >= dd && !excluded(p.x, p.z) && !stub(p.x, p.z, 0.3);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const crowd = (x, z, m) => { for (const e of CR.circ) if ((x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + m) ** 2) return true; return false; };   // one of the builder's groups of spectators within m
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex);
      a += rough(p.x, p.z, 2.5) + (excluded(p.x, p.z) || stub(p.x, p.z, 2) ? 4 : 0); b += rough(q.x, q.z, 2.5) + (excluded(q.x, q.z) || stub(q.x, q.z, 2) ? 4 : 0); } return a <= b ? 1 : -1; };
    const closer = (s) => { const q = crAt(clamp(s, 2, sMax)); return q.br <= q.bl ? 1 : -1; };   // the side whose barrier line is nearer the asphalt
    // two faces of one flat quad (n: roughly its normal, the brighter face's)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    // (any: beside a side road, whose own exclusion keeps the trees off it; a marshal may stand before one of the builder's groups)
    const man = (x, z, fx, fz, col, pose, staff, any) => { if (near(x, z) < 0.5 || (!any && excluded(x, z) && !(staff && crowd(x, z, 1.5)))) return false;
      const k = crowdPut(CR, x, gy(x, z), z, fx, fz, staff ? { col, staff: true, pose } : { col, pose }, 1); if (k) { if (staff) nStaff++; else nFan++; } return k; };
    const marshal = (p, col, any) => man(p.x, p.z, -p.ox, -p.oz, col || HIO, 0, true, any);   // orange; the ambulance crews in red
    const fan = (p) => man(p.x, p.z, -p.ox - p.tx * (R() - 0.5) * 0.6, -p.oz - p.tz * (R() - 0.5) * 0.6, pick(SHIRT), R() < 0.15 ? 3 : R() < 0.5 ? 0 : 4, false);
    // tape on wooden stakes (no print on it), 0.95 m, a stake every 3 m; a gap where a side road or a landmark is; never twice along the
    // same ground. Green round a spectators' place; rw: red and white in short lengths along forbidden ground, green where one of the
    // builder's groups stands behind it (the organiser's marked place)
    const span = (g, a, p, col, n) => dq(g, [a.x, a.y + 0.9, a.z], [p.x, p.y + 0.9, p.z], [p.x, p.y + 0.99, p.z], [a.x, a.y + 0.99, a.z], col, n);
    const stake = P11('trak', (p) => { box(G(p.x, p.z), p.x, p.y - 0.15, p.z, 0.06, 1.2, 0.06, p.rot, STAKE, null, true); nObj++; });   // P11
    const taped = new Set();
    const tape = (sa, sb, side, ex, rw) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex), key = side + ':' + Math.round(s / 3), by = crowd(p.x, p.z, 1);
        if (taped.has(key) || near(p.x, p.z) < 0.4 || stub(p.x, p.z, 0.3) || (excluded(p.x, p.z) && !by)) { a = null; continue; }
        P11.trak(() => { taped.add(key); stake(p);   // P11
        if (a && Math.hypot(p.x - a.x, p.z - a.z) < 4.5) { const g = G(p.x, p.z), red = rw && !crowd(p.x, p.z, 5), n = red ? 4 : 1; let o = a;
          for (let k = 1; k <= n; k++) { const f = k / n, e = { x: a.x + (p.x - a.x) * f, y: a.y + (p.y - a.y) * f, z: a.z + (p.z - a.z) * f }; span(g, o, e, red ? (k % 2 ? RED : WHITE) : GREEN, [p.ox, p.oz]); o = e; } }
        });   // P11
        a = p; }
    };
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.04, p.z, 2.5, 0.06, 0.06, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.06, 0.06, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.06, 1.1, 0.06, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = p.x + c * (d - 0.025), z0 = p.z + s * (d - 0.025), x1 = p.x + c * (d + 0.025), z1 = p.z + s * (d + 0.025);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
      nObj++;
    });   // P11
    const steel = (sa, sb, side, ex) => { for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (near(p.x, p.z) >= 0.3 && !stub(p.x, p.z, 0.3) && (!excluded(p.x, p.z) || crowd(p.x, p.z, 1))) steelFence(p); } };
    const line = (sa, sb, side, ex, fence) => !B ? null : C && fence ? steel(sa, sb, side, ex) : tape(sa, sb, side, ex);   // a spectators' place: none in A, tape in B, at the start and the finish steel fences in C
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0);   // P11
      cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.085); nObj++; });   // P11
    const drum = P11('sod_kul', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.3) - 0.02;   // an orange drum with two white bands   // P11
      cyl(g, p.x, y, p.z, 0.3, 0.98, 8, ORANGE, lite(ORANGE, 1.08), 0.26); for (const h of [0.42, 0.68]) cyl(g, p.x, y + h, p.z, 0.3, 0.12, 8, WHITE, WHITE, 0.29); nObj++; });   // P11
    // a barricade as the region's manual draws it: three boards striped orange and white at 45 degrees on two white posts with feet. It
    // stands across p's direction (p.tx, p.tz), its bright face against it (towards the road)
    const barricade = P11('zapora', (p, W) => {   // P11
      const g = G(p.x, p.z), ax = -p.tz, az = p.tx, y = lowY(p, W / 2) - 0.02, w = 0.3, h = 0.2, at = (a, yy) => [p.x + ax * a, y + yy, p.z + az * a];
      for (const d of [-W / 2 + 0.14, W / 2 - 0.14]) { box(g, p.x + ax * d, y, p.z + az * d, 0.07, 1.62, 0.07, p.rot, WHITE, null, true); box(g, p.x + ax * d, y, p.z + az * d, 0.8, 0.06, 0.09, p.rot, WHITE, null, true); }
      for (const yc of [0.58, 0.96, 1.34]) for (let k = -1; k * w < W; k++) { const a0 = clamp(k * w, 0, W) - W / 2, a1 = clamp((k + 1) * w, 0, W) - W / 2, b0 = clamp(k * w + h, 0, W) - W / 2, b1 = clamp((k + 1) * w + h, 0, W) - W / 2;
        if (a1 - a0 + b1 - b0 < 0.02) continue;
        dq(g, at(a0, yc), at(a1, yc), at(b1, yc + h), at(b0, yc + h), k & 1 ? WHITE : ORANGE, [-p.tx * 0.5, -p.tz * 0.5]); }
      nObj++;
    });   // P11
    const tyres = P11('gume', (p, n) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.03;   // a stack of old tyres, the top one painted white   // P11
      for (let k = 0; k < n; k++) cyl(g, p.x, y + k * 0.24, p.z, 0.34, 0.24, 8, k === n - 1 ? WHITE : TYRE, k === n - 1 ? WHITE : lite(TYRE, 1.3), 0.33); nObj++; });   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); nObj++;
    });   // P11
    const umbrella = P11('soncnik_kul', (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.05, 2.3, 0.05, 0, POLE, null, true);   // P11
      const R0 = 1.0, y0 = p.y + 1.98, y1 = p.y + 2.44, alt = col[0] > 0.9 && col[2] > 0.9 ? [0.74, 0.16, 0.12] : [0.95, 0.95, 0.93], v = (k) => [p.x + Math.cos(k * PI / 4) * R0, y0, p.z + Math.sin(k * PI / 4) * R0], top = [p.x, y1, p.z];   // eight panels in two colours, a short valance
      for (let k = 0; k < 8; k++) { const a = v(k), b = v(k + 1), q = k & 1 ? alt : col; g.triO(a, b, top, q, [p.x, y0 - 1, p.z]); dq(g, [a[0], y0 - 0.14, a[2]], [b[0], y0 - 0.14, b[2]], b, a, lite(q, 0.86), [(a[0] + b[0]) / 2 - p.x, (a[2] + b[2]) / 2 - p.z]); }
      const c = Math.cos(p.rot), s = Math.sin(p.rot), at = (u, w) => [p.x + c * u - s * w, p.z + s * u + c * w], ch = at(-0.62, 0.1), bx = at(0.6, 0.25), sy = gy(ch[0], ch[1]), by = gy(bx[0], bx[1]), bk = at(-0.62, 0.1 + 0.24);   // a folding chair and a cool box in its shade
      box(g, ch[0], sy + 0.4, ch[1], 0.46, 0.05, 0.44, p.rot, SEAT); box(g, bk[0], sy + 0.42, bk[1], 0.46, 0.5, 0.05, p.rot, SEAT); for (const e of [-0.2, 0.2]) { const l = at(-0.62 + e, 0.1); box(g, l[0], sy - 0.03, l[1], 0.04, 0.44, 0.4, p.rot, POLE, null, true); }
      box(g, bx[0], by - 0.03, bx[1], 0.5, 0.33, 0.34, p.rot, [0.2, 0.42, 0.62], [0.93, 0.93, 0.9]); shade.push([p.x, p.z, 1.15]); nObj++; });   // P11
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.5, 6, RED, lite(RED, 1.1), 0.08); cyl(g, p.x, p.y + 0.48, p.z, 0.04, 0.1, 5, TYRE, TYRE, 0.03); nObj++; });   // P11
    const cabin = P11('trdno', (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.7) - 0.02;   // a portable cabin: one light colour, a white roof   // P11
      box(g, p.x, y, p.z, 1.15, 2.2, 1.15, p.rot, col, lite(col, 1.08), true); box(g, p.x, y + 2.2, p.z, 1.25, 0.1, 1.25, p.rot, WHITE, null, true); nObj++; });   // P11
    const car = (p, rot, col, kind, stay) => { parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind, undefined, stay); nObj++; };
    // a blue light bar across the roof of a pick-up (parkedCar's kind 5: its roof is 1.58 m up, from 0.3 m behind its middle to 0.78 m
    // before it) on a grey foot; no lettering
    const blueLight = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 1.2) + 0.02 + 1.58, x = p.x + Math.cos(rot) * 0.24, z = p.z + Math.sin(rot) * 0.24;
      box(g, x, y, z, 0.2, 0.05, 1.0, rot, POLE, null, true); box(g, x, y + 0.05, z, 0.28, 0.14, 1.2, rot, BLUE, lite(BLUE, 1.25), true); nLight++; };
    const rescue = (p, rot) => {   // the ambulance: a white van, an orange band, a red and white light bar
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], RED, true); box(g, p.x, y + 0.78, p.z, 4.5, 0.2, 1.93, rot, HIO, null, true); nObj++;
    };
    const fireEngine = (p, rot) => {   // a red fire engine: the cab, the body with its shutters, a white band, a light bar, dark wheels
      const g = G(p.x, p.z), y = lowY(p, 3.5) + 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.4, -1.1, 2.4]) { const [x, z] = at(d); box(g, x, y, z, 1.0, 1.0, 2.36, rot, TYRE, null, true); }
      { const [x, z] = at(-0.7); box(g, x, y + 0.75, z, 5.2, 2.35, 2.4, rot, RED, lite(RED, 1.1), true); box(g, x, y + 1.15, z, 5.22, 0.16, 2.42, rot, WHITE, null, true);
        for (const d of [-1.6, 0, 1.6]) { const [u, v] = [x + c * d, z + s * d]; box(g, u, y + 1.35, v, 1.3, 1.5, 2.43, rot, lite(RED, 0.8), null, true); } }
      { const [x, z] = at(2.75); box(g, x, y + 0.75, z, 1.9, 2.0, 2.4, rot, RED, lite(RED, 1.1), true); box(g, x + c * 0.55, y + 1.85, z + s * 0.55, 0.8, 0.7, 2.3, rot, [0.24, 0.3, 0.36], null, true);
        box(g, x, y + 2.78, z, 0.3, 0.14, 1.6, rot, [0.9, 0.9, 0.92], [0.95, 0.2, 0.1], true); }
      nObj++;
    };
    // n vehicles in a row beyond the barrier from sa on: the ambulance (with its crew of two in red) as number 'red', light pick-ups else
    const vehicles = (sa, n, side, ex, red) => { let m = 0;
      for (let s = sa, k = 0; k < n * 4 && m < n; k++, s += 6.2) { const p = pt(s, side, ex); if (!free(p, 2.3, 2.6, 0.95)) continue; claim(p, 2.3);
        const rot = p.rot + (R() < 0.3 ? PI : 0);
        if (red === m) { rescue(p, rot); for (const d of [-1.1, 0.9]) { const c = pt(s + d, side, ex - 1.7); marshal(c, CRUZ); } } else car(p, rot, pick(CARS), R() < 0.7 ? 5 : 3);
        m++; }
      return m; };
    const fans = (sa, sb, side, ex, n) => { for (let k = 0, t = 0; k < n * 5 && t < n; k++) { const p = pt(sa + R() * (sb - sa), side, ex + R() * 1.4);
      if (taken(p.x, p.z, 0.3) || slope(p.x, p.z) > 0.6 || rough(p.x, p.z, 0.4) > 0.5) continue; if (fan(p)) { claim(p, 0.35); t++; } } };

    /* ---- the side roads: beside the builder's row of cones a striped barricade on each verge and an officer in light blue; B: drums,
       at every other one a plain light pick-up on the verge behind ---- */
    for (const S of T.stubs || []) {
      const tc = clamp(Math.max(S.tb + 2.5, S.tv[0] + 1.5, S.tv[1] + 1.5), 0, S.L - 4);   // the row of cones (Track.stubCones)
      const edge = (t, sd) => T.stubHw(S, t, sd) + S.lim;   // the cars' reach on that side
      let put = 0;
      for (const sd of [-1, 1]) { const p = sp(S, tc + 0.9, sd * (edge(tc + 0.9, sd) + 1.3)); if (near(p.x, p.z) < 1.2) continue; barricade(p, 1.7); claim(p, 1); put++;
        if (B) { const d = sp(S, tc - 0.5, sd * (edge(tc - 0.5, sd) + 0.75)); if (near(d.x, d.z) >= 0.6) drum(d); } }
      const first = S.side > 0 ? -1 : 1;   // the officer on the corner the cars come to first
      officer: for (const sd of [first, -first]) for (const dt of [2.2, 3.4, 4.6]) { const p = sp(S, tc + dt, sd * (edge(tc + dt, sd) + 0.55)); if (taken(p.x, p.z, 0.3)) continue;
        if (man(p.x, p.z, -p.tx, -p.tz, CELESTE, 0, true, true)) { claim(p, 0.35); break officer; } }
      if (B && S.k % 2 === 0) for (const sd of [-first, first]) { const p = sp(S, tc + 8.5, sd * (edge(tc + 8.5, sd) + 1.5));
        if (near(p.x, p.z) < 2.4 || stub(p.x, p.z, 1.1) || taken(p.x, p.z, 2.3) || rough(p.x, p.z, 2) > 1.2) continue; claim(p, 2.3); car(p, p.rot + PI, CARS[0], 5, true); blueLight(p, p.rot + PI); break; }
      if (put) nClosed++;
    }

    /* ---- the marshal posts: at every bend (inside it, past its end; two at the tight ones) and about every 200 m between them, each
       in sight of the next; C: an umbrella and a fire extinguisher ---- */
    {
      const ds = T.ds, at = [];   // [s, side, tight]
      const lookS = (() => { let sL = -1, bd = 1e9; const L = [-1113.1, -192.8];   // the lookout: on the inside of the left-hander at about 1.85 km
        for (let s = sStart; s < sFin; s += 4) { const q = crAt(s), d = Math.hypot(q.px - L[0], q.pz - L[1]); if (d < bd) { bd = d; sL = s; } }
        if (sL < 0 || bd > 40) return null; const q = crAt(sL); return { s: sL, side: (L[0] - q.px) * q.nx + (L[1] - q.pz) * q.nz > 0 ? 1 : -1 }; })();
      for (const c of T.corners) { const s = c.i1 * ds + 6; if (c.sev < 2 || s < sStart + 60 || s > sFin - 60) continue; if (at.length && s - at[at.length - 1][0] < 60) continue; at.push([s, c.dir > 0 ? 1 : -1, c.sev >= 3]); }
      const ends = [[sStart + 8, 0]].concat(at, [[sFin - 8, 0]]), all = at.slice();
      for (let k = 1; k < ends.length; k++) { const a = ends[k - 1][0], b = ends[k][0], n = Math.ceil((b - a) / 230); for (let e = 1; e < n; e++) { const s = a + (b - a) * e / n; all.push([s, closer(s), false]); } }
      for (const [s, side, tight] of all) { let p = null;
        for (const d of [0, 4, -4, 8, -8, 12]) { const c = pt(s + d, side, 1.7); if (ok(c, 0.5) && !taken(c.x, c.z, 0.5) && marshal(c)) { p = claim(c, 0.4); break; } }
        if (!p) continue; nPost++;
        if (tight) { const c = pt(p.s + 1.3, side, 2.4); if (ok(c, 0.5)) marshal(c); }
        if (C) { const u = pt(p.s - 1.2, side, 2.5); if (ok(u, 1)) umbrella(u, SHADE[nPost % SHADE.length]); const e = pt(p.s + 0.7, side, 1.2); if (ok(e, 0.4)) extinguisher(e); }
      }
      // C: tyres round the outside of the tight bends
      if (C) for (const c of T.corners) { const sa = c.i0 * ds, sb = c.i1 * ds, out = c.dir > 0 ? -1 : 1; if (c.sev < 3 || sa < sStart + 60 || sb > sFin - 60) continue;
        for (let s = sa - 6; s <= sb + 6; s += 2.4) { const p = pt(s, out, 0.75); if (ok(p, 0.4) && !taken(p.x, p.z, 0.4)) { claim(p, 0.4); tyres(p, 3); } } }
      // B: the outside of the tight bends is forbidden ground, red and white tape along it (green where the builder's group stands, well
      // back behind the guardrail of the two big bends); green tape before the groups at the checkpoints
      if (B) { for (const c of T.corners) { const sa = c.i0 * ds, sb = c.i1 * ds; if (c.sev >= 3 && sa > sStart + 60 && sb < sFin - 60) tape(sa - 6, sb + 6, c.dir > 0 ? -1 : 1, C ? 1.9 : 1.2, true); }
        for (const s0 of T.cpS) { const i = T.idx(s0); tape(s0 - 22, s0 + 18, T.br[i] > T.bl[i] ? 1 : -1, 0.9); } }
      // the lookout: a post in every option; B: green tape along its edge and a few people; C: a first aid canopy and a recovery pick-up
      if (lookS) { const { s: sL, side } = lookS;
        { const p = pt(sL - 26, side, 1.8); if (ok(p, 0.5) && marshal(p)) nPost++; }
        line(sL - 24, sL + 24, side, 0.9); if (B) fans(sL - 18, sL + 18, side, 1.9, 6);
        if (C) { const t = spot(sL - 30, sL + 30, side, [5, 6.5, 8], 2.3, 3, 0.9); if (t) { canopy(t, TENTS[0]); marshal(pt(t.s + 2.4, side, 3.4), CRUZ); }
          const v = spot(sL - 40, sL + 40, side, [5, 7, 9], 2.3, 2.6, 1.0); if (v) car(v, v.rot, CARS[1], 5); } }
    }

    /* ---- the start: the marshals at the line, the ambulance with its crew, the fire engine and a pick-up beside the grid, cones;
       B: tape along the spectators' places, two canopies, a second pick-up; C: steel fences for the tape, a third canopy, two cabins ---- */
    {
      const s0 = sStart, sd = calmer(s0 - 50, s0 - 8, 6);
      for (const side of [-1, 1]) line(s0 - 40, s0 + 70, side, 2.2, true);
      for (let k = 0, s = s0 - 50; k < (C ? 3 : B ? 2 : 0); k++) { const p = spot(s, s + 10, sd, [5.5, 7.5, 9.5], 2.3, 3, 0.8); if (p) { canopy(p, TENTS[k % TENTS.length]); s = p.s + 4.6; } }
      if (C) for (let k = 0, s = s0 - 64; k < 2; k++) { const p = spot(s, s + 12, sd, [5.5, 7.5, 9.5], 0.9, 3, 0.6); if (p) { cabin(p, k ? [0.6, 0.74, 0.82] : [0.66, 0.8, 0.72]); s = p.s + 1.5; } }
      vehicles(s0 - 44, B ? 3 : 2, -sd, 5, 0);
      { const f = spot(s0 - 70, s0 - 20, -sd, [6, 8, 10], 4.2, 3, 1.2); if (f) fireEngine(f, f.rot); }
      for (let k = 0; k < 3; k++) marshal(pt(s0 - 6 + k * 5, sd, 1.3), null, true);   // (before the tape, on the road's side of it)
      for (let k = 0; k < 4; k++) trafficCone(pt(s0 - 16 + k * 3, -sd, 0.4));
    }

    /* ---- the finish: the marshals behind the line, the second ambulance with its crew and a pick-up past it, cones where the cars slow;
       B: tape, a canopy, a second pick-up; C: steel fences for the tape, a second canopy ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 8, Math.min(sMax, s1 + 50), 6);
      for (const side of [-1, 1]) line(s1 - 70, s1 + 24, side, 2.2, true);
      for (let k = 0; k < 3; k++) marshal(pt(Math.min(sMax, s1 + 14 + k * 2.2), -sd, 1.3), null, true);
      for (let k = 0, s = s1 + 14; k < (C ? 2 : B ? 1 : 0); k++) { const p = spot(s, Math.min(sMax, s + 16), sd, [5.5, 7.5, 9.5], 2.3, 3, 0.9); if (p) { canopy(p, TENTS[k ? 0 : 1]); s = p.s + 4.6; } }
      vehicles(Math.min(sMax, s1 + 12), B ? 3 : 2, -sd, 5.5, 0);
      for (const side of [-1, 1]) for (let k = 0; k < 3; k++) trafficCone(pt(Math.min(sMax, s1 + 8 + k * 2.4), side, 0.35));
    }
    mine.push(...shade);
    ctx.out.ujarrasDan = dan.last = { moznost: M, obj: nObj, staff: nStaff, fans: nFan, zapore: nClosed, luci: nLight, postaje: nPost };   // (read by the tools)
  };
  dan.moznost = 'C';
  World.ext.ujarrasDan = dan;
})();
