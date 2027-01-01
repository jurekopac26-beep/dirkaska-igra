/* Kågeröd, Sweden: the race day of a club meeting round the circuit (chained to API.rbLook.kagerod.extra, which the builder in
   js/world-rbring.js calls before its crowds and trees, so these places are kept clear of both). What the builder already draws stays
   (the marshal posts, the TV towers, the recovery truck and the medical car, the pit building and its paddock, the grandstands and their
   crowds); this adds what the sources name for a Swedish race meeting (docs/proge/kagerod.md, »Dan dirke«):
   - at each post the kit of the federation's marshal guide (fire extinguishers, the clean-up agent with its brush) and the two boards
     the racing rules ask every post to show for the safety car (one white, one yellow; drawn without their letters), two marshals in
     full-cover overalls;
   - the ambulance as the health board's regulation paints it: yellow, green rectangles along the sides, the red-orange band front and
     rear; the medic in green (the colour of healthcare at a Swedish incident site);
   - the teams' corner, on the lower paddock's asphalt (on the grass where there is none): each team's van, open trailer and canopy, the race car on a tarpaulin,
     an extinguisher at the way in to each place; a red and yellow road screen and cones at the corner's way in;
   - small groups of spectators with folding chairs behind red and white tape on the hill.
   No lettering, no emblems, no names. Everything is static scenery in the builder's chunks (no new material, no new draw call) and
   stands beyond the barrier line: out of the cars' reach, nothing here collides. The people go into the builder's instanced crowd as
   staff. Own random stream.
   The options for the decision card (docs/vprasanja.md): ?kgdan=a (only what the rules ask: the posts' kit, the marshals, the ambulance),
   b (the default: a club meeting, with the teams' corner and three small groups on the hill), c (the full meeting: more teams with
   their tents beside the places, the scrutineering canopy, six larger groups and their cars on the grass). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, L = (API.rbLook || {}).kagerod; if (!L) return;
  const { TAU, box, parkedCar, cone, crowdPut, cyl, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const opt = () => { try { const m = /[?&]kgdan=([abc])/.exec(location.search); return m ? m[1] : 'b'; } catch (e) { return 'b'; } };
  const base = L.extra;
  L.extra = function (ctx) {
    const r = (base ? base.call(this, ctx) : null) || {};
    try { r.danDirke = dan(ctx, opt()); } catch (e) { console.error('kagerod-dan:', e); }
    if (L.padKeep) L.padKeep();   // (the lower paddock, once the teams stand on it: js/world-kagerod-obcestje.js)
    return r;
  };

  function dan(ctx, moz) {
    const { scen, exclPush, excluded, CR, naCesti } = ctx, gy = API.nrGround, nrNear = API.nrNear, slope = API.nrSlope, lc = API.nrLC;
    if (!T || !gy || !nrNear || !CR) return null;
    const R = rng(9811), N = T.len, sStart = T.startS, PI = Math.PI, st = { moznost: moz, redarji: 0, gasilniki: 0, resevalci: 0, ekipe: 0, clani: 0, gledalci: 0, stozci: 0, table: 0, ponjave: 0, zapore: 0, sotori: 0 };
    const sAt = (d) => (((sStart + d) % N) + N) % N;
    const ORANGE = [1, 0.47, 0.1], WHITE = [0.93, 0.93, 0.9], RED = [0.82, 0.1, 0.08], POLE = [0.55, 0.56, 0.58], DARK = [0.22, 0.23, 0.25];
    const AMB = [0.97, 0.84, 0.08], AMG = [0.08, 0.55, 0.26], FLUO = [1, 0.36, 0.12], XR = [0.86, 0.12, 0.1], XY = [0.98, 0.82, 0.1], TARP = [0.3, 0.46, 0.7];
    const RACE = [[0.88, 0.2, 0.15], [0.95, 0.8, 0.15], [0.22, 0.46, 0.86], [0.94, 0.94, 0.9], [0.2, 0.64, 0.4], [0.96, 0.52, 0.12]];   // (the race cars: bright paint, none dark)
    const VANS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.62, 0.72, 0.84], [0.84, 0.82, 0.76], [0.72, 0.18, 0.14], [0.3, 0.48, 0.78]];   // (light or coloured: no black)
    const TENTS = [[0.92, 0.92, 0.9], [0.2, 0.42, 0.74], [0.8, 0.2, 0.16], [0.24, 0.56, 0.36], [0.94, 0.76, 0.2], [0.55, 0.58, 0.62]];
    const CREW = [[0.2, 0.36, 0.7], [0.78, 0.2, 0.16], [0.86, 0.86, 0.84], [0.3, 0.5, 0.36], [0.55, 0.58, 0.62]];
    const SHIRT = L.shirts || [[0.3, 0.42, 0.7], [0.85, 0.85, 0.82], [0.4, 0.55, 0.35], [0.75, 0.3, 0.25]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's heading (rot) and the outward unit vector
    const pt = (s, side, ex) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: gy(x, z), rot: T.hd[i], tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, s, side }; };
    const at = (p, u, v) => { const x = p.x + p.tx * u + p.ox * v, z = p.z + p.tz * u + p.oz * v; return { x, z, y: gy(x, z), rot: p.rot, tx: p.tx, tz: p.tz, ox: p.ox, oz: p.oz, s: p.s, side: p.side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const pitSide = (s, side) => { const pd = T.def.pit; return !!pd && side === (pd[0] < 0 ? -1 : 1) && !!T.pitAt(s); };
    // free ground for a thing of radius r: behind every leg's barrier by dd, off what the build keeps clear, off the side roads, none of ours, level enough
    const free = (p, r, dd, maxRough) => { const q = nrNear(p.x, p.z); return !(q.i >= 0 && q.dd < dd) && !excluded(p.x, p.z) && !(naCesti && naCesti(p.x, p.z, r)) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= maxRough; };
    const claim = (p, r, cr) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.5); if (cr !== 0) CR.avoid(p.x, p.z, cr || r); return p; };
    const onPad = (p) => (L.onPad ? L.onPad(p.x, p.z) : -1);   // (how far inside the lower paddock's asphalt: js/world-kagerod-obcestje.js)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const face = (fx, fz) => Math.atan2(fz, fx);

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { const q = nrNear(x, z); if (q.i >= 0 && q.dd < 0.6) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); };
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p.x, p.z);   // a red powder extinguisher on a short white stand, the hose's black head on top   // P11
      box(g, p.x, p.y - 0.05, p.z, 0.34, 0.08, 0.34, p.rot, WHITE, null, true); cyl(g, p.x, p.y + 0.03, p.z, 0.09, 0.56, 7, RED, lite(RED, 1.1));
      cyl(g, p.x, p.y + 0.59, p.z, 0.035, 0.08, 5, DARK, DARK); });   // P11
    const absorbent = P11('sod_kul', (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.03, p.z, 0.22, 0.48, 8, WHITE, [0.2, 0.42, 0.76]);   // a bin of oil absorbent, its blue lid, a broom against it   // P11
      box(g, p.x + p.tx * 0.32, p.y - 0.02, p.z + p.tz * 0.32, 0.04, 1.3, 0.04, p.rot, [0.62, 0.48, 0.3], null, true); box(g, p.x + p.tx * 0.32, p.y - 0.02, p.z + p.tz * 0.32, 0.36, 0.1, 0.08, p.rot, DARK, null, true); });   // P11
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.02, p.z, 0.34, 0.04, 0.34, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.02, p.z, 0.14, 0.62, 6, ORANGE, ORANGE, 0);   // P11
      cyl(g, p.x, p.y + 0.3, p.z, 0.09, 0.12, 6, WHITE, WHITE, 0.075); st.stozci++; });   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.26, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.34, p.z, 2.16, 0.7, 4, col, lite(col, 1.12), p.rot + PI / 4);
    });   // P11
    const trailer = (p, rot, load) => {   // an open car trailer: a grey deck on one axle, its drawbar; now and then the race car on it under a grey cover
      const g = G(p.x, p.z), y = lowY(p, 2.4) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      box(g, p.x, y + 0.5, p.z, 4.3, 0.12, 2.0, rot, [0.6, 0.62, 0.64], [0.48, 0.5, 0.52], true);
      for (const sd of [-1, 1]) box(g, p.x - s * sd * 1.08, y, p.z + c * sd * 1.08, 0.62, 0.62, 0.2, rot, DARK, null, true);
      box(g, p.x + c * 2.7, y + 0.44, p.z + s * 2.7, 1.3, 0.08, 0.1, rot, [0.6, 0.62, 0.64], null, true); box(g, p.x + c * 3.3, y, p.z + s * 3.3, 0.06, 0.48, 0.06, rot, DARK, null, true);
      if (load) parkedCar(g, p.x, y + 0.56, p.z, rot, [0.6, 0.63, 0.66], 1);
    };
    const toolChest = (p) => { const c = pick([RED, [0.2, 0.36, 0.7], [0.6, 0.62, 0.64]]); box(G(p.x, p.z), p.x, p.y - 0.02, p.z, 0.75, 1.0, 0.5, p.rot, c, lite(c, 1.1), true); };
    const tyres = P11('gume', (p) => { const g = G(p.x, p.z); for (let k = 0; k < 4; k++) cyl(g, p.x, p.y - 0.02 + k * 0.24, p.z, 0.32, 0.24, 8, [0.12, 0.12, 0.13], [0.2, 0.2, 0.21], 0.32); });   // P11
    const ambulance = (p, rot) => {   // yellow, green rectangles along both sides in two rows, the red-orange band front and rear, the blue light bar
      const g = G(p.x, p.z), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, AMB, 4);
      for (let k = 0; k < 8; k++) for (const sd of [-1, 1]) for (const row of [0, 1]) {
        const u = -2.05 + (k + 0.5) * 0.5, x = p.x + c * u - s * sd * 0.965, z = p.z + s * u + c * sd * 0.965;
        box(g, x, y + 0.5 + row * 0.27, z, 0.5, 0.27, 0.02, rot, (k + row) % 2 ? AMB : AMG, null, true); }
      for (const [u, yy, w] of [[-2.31, 0.66, 1.6], [2.31, 0.5, 1.5]]) box(g, p.x + c * u, y + yy, p.z + s * u, 0.03, 0.16, w, rot, FLUO, null, true);   // (the red-orange band front and rear)
      box(g, p.x - c * 0.6, y + 1.84, p.z - s * 0.6, 0.22, 0.13, 1.25, rot, WHITE, [0.25, 0.42, 0.95], true);
      st.resevalci++;
    };
    const chair = P11('stol_kul', (x, z, rot, col) => { const g = G(x, z), y = gy(x, z); box(g, x, y + 0.36, z, 0.48, 0.05, 0.44, rot, col, null, true);   // a folding chair   // P11
      for (const [u, v] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) box(g, x + Math.cos(rot) * u - Math.sin(rot) * v, y, z + Math.sin(rot) * u + Math.cos(rot) * v, 0.03, 0.38, 0.03, rot, POLE, null, true); });   // P11
    const board = P11('tabla_1', (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.0, 0.04, p.rot, POLE, null, true); box(g, p.x - p.ox * 0.03, p.y + 0.86, p.z - p.oz * 0.03, 0.5, 0.42, 0.03, p.rot, col, null, true); st.table++; });   // a board on a stake, its face to the road (no letters)   // P11
    const screen = (p, ang) => { const g = G(p.x, p.z), c = Math.cos(ang), s = Math.sin(ang), y = lowY(p, 0.8) - 0.03;   // the road screen for a closed way: red and yellow stripes on two legs
      for (const u of [-0.72, 0.72]) box(g, p.x + c * u, y, p.z + s * u, 0.05, 0.75 + p.y - y, 0.05, ang, POLE, null, true);
      for (let k = 0; k < 8; k++) box(g, p.x + c * (-0.7 + k * 0.2), p.y + 0.72, p.z + s * (-0.7 + k * 0.2), 0.2, 0.26, 0.04, ang, k % 2 ? XY : XR, null, true);
      st.zapore++; };
    const tarp = (p, rot) => { const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => { const x = p.x + c * u - s * v, z = p.z + s * u + c * v; return [x, gy(x, z) + (onPad(p) > 0 ? 0.13 : 0.06), z]; };   // a tarpaulin under the race car, laid on the ground
      for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { const u0 = -2.5 + a * 1.25, v0 = -1.3 + b * 1.3; g.quadO(P(u0, v0), P(u0 + 1.25, v0), P(u0 + 1.25, v0 + 1.3), P(u0, v0 + 1.3), TARP, [p.x, p.y - 3, p.z]); }
      st.ponjave++; };
    const tent = P11('sotor', (p, col) => { const g = G(p.x, p.z); cone(g, p.x, lowY(p, 1.2) - 0.02, p.z, 1.55, 1.3, 4, col, lite(col, 1.15), p.rot + PI / 4); st.sotori++; });   // a small tent beside a team's place   // P11
    // red and white tape on thin posts along the barrier line at 'ex' (the spectators stand behind it)
    const tape = (sa, sb, side, ex) => { let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex), q = nrNear(p.x, p.z); if ((q.i >= 0 && q.dd < ex * 0.5) || excluded(p.x, p.z)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.15, 0.04, p.rot, WHITE, null, true);   // P11
        if (a) { const n = 4; for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, x0 = a.x + (p.x - a.x) * t0, z0 = a.z + (p.z - a.z) * t0, x1 = a.x + (p.x - a.x) * t1, z1 = a.z + (p.z - a.z) * t1;
          const y0 = a.y + (p.y - a.y) * t0 + 0.95, y1 = a.y + (p.y - a.y) * t1 + 0.95, col = (k++ % 2) ? WHITE : RED;
          g.quadO([x0, y0, z0], [x1, y1, z1], [x1, y1 + 0.07, z1], [x0, y0 + 0.07, z0], col, [(x0 + x1) / 2 - p.ox, (y0 + y1) / 2, (z0 + z1) / 2 - p.oz]);
          g.quadO([x0, y0, z0], [x1, y1, z1], [x1, y1 + 0.07, z1], [x0, y0 + 0.07, z0], col, [(x0 + x1) / 2 + p.ox, (y0 + y1) / 2, (z0 + z1) / 2 + p.oz]); } }
        });   // P11
        a = p; }
    };

    /* ---- the marshal posts: the builder's huts (js/world-rbring.js: every 360 m from 200 m, the side with more room in turn) ---- */
    const roomSide = (s) => { let l = 0, r = 0; for (let d = -30; d <= 30; d += 6) { const i = T.idx(s + d); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    for (let d = 200, k = 0; d < N - 480; d += 360, k++) {
      const s = sAt(d), side = k % 2 ? roomSide(s) : -roomSide(s), hut = pt(s, side, 2.4);
      if (pitSide(s, side)) continue;
      // (beside the hut, so not asked off the ground the build keeps clear round it: that is the hut's own; where the build leaves the hut out (a side road at 560 m), the post stays an open flag point)
      const near = (p, dd) => { const q = nrNear(p.x, p.z); return !(q.i >= 0 && q.dd < dd) && !(naCesti && naCesti(p.x, p.z, 0.4)) && !taken(p.x, p.z, 0.35) && rough(p.x, p.z, 0.3) <= 0.6; };
      for (const u of [3.5, 4.1]) { const e = at(hut, u, -0.3); if (near(e, 0.8)) { claim(e, 0.2); extinguisher(e); st.gasilniki++; } }   // (extinguishers: in the plural in the guide)
      [[2.3, WHITE], [2.95, XY]].forEach(([u, col]) => { const q = at(hut, u, 0.3); if (near(q, 0.8)) { claim(q, 0.2); board(q, col); } });   // (the safety car's boards)
      const b = at(hut, 3.8, 0.6); if (near(b, 0.8)) { claim(b, 0.35); absorbent(b); }
      for (const tries of [[[4.6, -1.2], [4.8, -0.4], [5.2, 0.6], [4.4, 1.8], [6.2, 1.0]], [[-3.3, -1.1], [-3.9, -0.6], [-3.4, 0.4], [-4.6, -0.9], [-3.0, 1.6], [-5.5, 1.2], [5.9, -1.3], [6.5, -0.5], [7.1, 0.4]]])   // (two at a post; where the far side is taken, both on the near one)
        for (const [u, v] of tries) { const m = at(hut, u, v); if (man(m.x, m.z, -m.ox, -m.oz, ORANGE, 0)) { st.redarji++; break; } }
    }

    /* ---- the ambulance: at the first corner, on level ground with room to drive out ---- */
    { let p = null;
      for (let d = 260; d < 560 && !p; d += 4) for (const side of [-1, 1]) for (const ex of [5, 8, 11]) { if (p) break; const q = pt(sAt(d), side, ex);
        if (!pitSide(q.s, side) && free(q, 3.2, 3.5, 0.5) && slope(q.x, q.z) < 0.12) p = claim(q, 3.2, 2); }
      if (p) { st.resevalec = Math.round((((p.s - sStart) % N) + N) % N); ambulance(p, p.rot); const m = at(p, -1.2, -1.9); if (man(m.x, m.z, -m.ox, -m.oz, [0.2, 0.55, 0.3], 0)) st.redarji++; }
    }
    if (moz === 'a') return st;

    /* ---- the club teams' corner on the lower paddock: vans, open trailers, canopies, the crews; cones at the way in ---- */
    { const cand = [];
      for (let d = 0; d < N; d += 6) for (const side of [-1, 1]) for (const ex of [9, 16, 23]) { const q = pt(sAt(d), side, ex);
        if (pitSide(q.s, side) || (lc && lc(q.x, q.z) !== 0 && onPad(q) < 5) || slope(q.x, q.z) > 0.1 || !free(q, 5, 7, 0.6)) continue; cand.push([d, side, ex]); }
      let best = null, bn = 0;   // the 90 m window on one side with the most room, on the lower paddock's asphalt before the grass
      for (const [d0, s0] of cand) { let n = 0; for (const [d, side, ex] of cand) if (side === s0 && d >= d0 && d < d0 + 90) n += onPad(pt(sAt(d), side, ex)) > 5 ? 3 : 1; if (n > bn) { bn = n; best = [d0, s0]; } }
      if (best && bn >= 6) {
        const [d0, side] = best, units = moz === 'c' ? 8 : 6; st.depo = d0;
        for (const [d, sd, ex] of cand) { if (st.ekipe >= units) break; if (sd !== side || d < d0 || d >= d0 + 90) continue;
          const p = pt(sAt(d), side, ex); if (!free(p, 5, 7, 0.6)) continue;
          const rot = p.rot + (R() < 0.5 ? 0 : PI), sg = R() < 0.5 ? 1 : -1, vp = at(p, 0, -1.6), tp = at(p, 0, 1.6), cp = at(p, 0, 4.6), rc = at(p, 4.2 * sg, 4.6), tn = at(p, -4.2 * sg, 5.2);
          const okC = free(cp, 1.6, 7, 0.6), onTarp = okC && free(rc, 2.5, 7, 0.5), okT = okC && moz === 'c' && free(tn, 1.5, 7, 0.5);   // (asked before the place is taken as a whole)
          claim(p, 5, 0); CR.avoid(vp.x, vp.z, 2.5); CR.avoid(tp.x, tp.z, 2.4); st.ekipe++;
          parkedCar(G(vp.x, vp.z), vp.x, lowY(vp, 2.3) + 0.02, vp.z, rot, pick(VANS), 4);
          trailer(tp, rot + (R() < 0.5 ? 0 : PI), R() < 0.4 && !onTarp);
          if (okC) { claim(cp, 1.6, 0); canopy(cp, pick(TENTS)); const tc = at(cp, -0.9 * sg, 0.6), e = at(cp, -1.75 * sg, -1.3); toolChest(tc); CR.avoid(tc.x, tc.z, 0.6);
            extinguisher(e); CR.avoid(e.x, e.z, 0.3); st.gasilniki++;   // (one at the way in to each place)
            if (onTarp) { claim(rc, 2.5); tarp(rc, p.rot); parkedCar(G(rc.x, rc.z), rc.x, lowY(rc, 2) + 0.08, rc.z, p.rot + (R() < 0.5 ? 0 : PI), pick(RACE), 1); }   // (the race car on its tarpaulin)
            if (okT) { claim(tn, 1.5); tent(tn, pick(TENTS)); }
            if (R() < 0.6) { const ty = at(cp, 1.0 * sg, 0.9); tyres(ty); CR.avoid(ty.x, ty.z, 0.45); }
            const crew = pick(CREW); for (let q = 0, m = 0, n = (moz === 'c' ? 2 : 1) + Math.floor(R() * 2); q < n * 5 && m < n; q++) { const a = R() * TAU, r = 0.6 + R() * 0.9; if (man(cp.x + Math.cos(a) * r, cp.z + Math.sin(a) * r, Math.cos(a + PI), Math.sin(a + PI), crew, R() < 0.3 ? 4 : 0)) { m++; st.clani++; } } }   // (the crews, not spectators)
        }
        { let n = 0; for (let d = d0 - 8; d < d0 + 60 && n < 2; d += 1) for (const ex of [4.2, 5.4, 3.4]) { const p = pt(sAt(d), side, ex); if (free(p, 0.9, 2.6, 0.5)) { claim(p, 0.9); screen(p, face(p.ox, p.oz)); n++; d += 1.2; break; } } }   // the way in: closed to traffic with two road screens
        if (moz === 'c') {   // the scrutineering place: two white canopies in a row, a table, a lane of cones, one official
          for (const [d, sd, ex] of cand) { if (sd !== side || d < d0 || d >= d0 + 96) continue; const p = pt(sAt(d), side, ex); if (!free(p, 3.6, 7, 0.5)) continue; claim(p, 3.6); st.pregled = d;
            for (const u of [-1.55, 1.55]) canopy(at(p, u, 0), WHITE); const tb = at(p, 0, 1.0); box(G(tb.x, tb.z), tb.x, tb.y - 0.02, tb.z, 1.6, 0.74, 0.7, p.rot, WHITE, [0.8, 0.8, 0.78], true);
            for (const u of [-3, -1, 1, 3]) trafficCone(at(p, u, -2.4)); const m = at(p, 0.4, 1.9); if (man(m.x, m.z, -m.ox, -m.oz, [0.86, 0.86, 0.84], 0)) st.clani++; break; }
        }
        for (let d = d0 - 12, n = 0; d < d0 + 90 && n < 5; d += 1.6) for (const ex of [5, 4, 6.5]) { const p = pt(sAt(d), side, ex); if (free(p, 0.3, 1.5, 0.5)) { claim(p, 0.3); trafficCone(p); n++; break; } }
      }
    }

    /* ---- small groups of spectators with folding chairs behind red and white tape on the hill, at the slower corners ---- */
    { const cs = (T.corners || []).filter(c => c.sev >= 2).map(c => ({ s: ((c.i0 + c.i1) / 2) * T.ds, dir: c.dir })), want = moz === 'c' ? 6 : 3, per = moz === 'c' ? [9, 14] : [4, 6];
      const done = [];
      for (const c of cs) { if (done.length >= want) break; if (done.some(s => Math.abs(s - c.s) < 120)) continue;
        for (const side of [-c.dir, c.dir]) {   // (the outside first)
          const p = pt(c.s, side, 4.5); if (pitSide(p.s, side) || (lc && lc(p.x, p.z) === 1) || slope(p.x, p.z) > 0.45 || !free(p, 4, 3.5, 1.6)) continue;
          claim(p, 1); done.push(c.s); tape(c.s - 15, c.s + 15, side, 2.4);
          const n = per[0] + Math.floor(R() * (per[1] - per[0] + 1));
          for (let q = 0, m = 0; q < n * 4 && m < n; q++) { const u = (R() - 0.5) * 22, v = 1.6 + R() * 3.2, h = at(p, u, v - 2.1);
            const qn = nrNear(h.x, h.z); if ((qn.i >= 0 && qn.dd < 3.4) || excluded(h.x, h.z) || taken(h.x, h.z, 0.5) || slope(h.x, h.z) > 0.5) continue;
            const sit = R() < 0.55; if (!man(h.x, h.z, -h.ox, -h.oz, pick(SHIRT), sit ? 6 : R() < 0.5 ? 0 : 4)) continue; m++; st.gledalci++;
            if (sit) chair(h.x, h.z, face(-h.ox, -h.oz) + PI / 2, pick(TENTS)); mine.push([h.x, h.z, 0.45]); }
          break; }
      }
      st.skupine = done.map(s => Math.round((((s - sStart) % N) + N) % N));
      if (moz === 'c') {   // their cars on the grass behind the hill: a loose row, light paint only
        let m = 0; for (const s of done) for (let k = 0; k < 10 && m < 6 * done.length; k++) { const p = pt(s + (k - 5) * 3.4, -1, 14 + R() * 4), q = pt(s + (k - 5) * 3.4, 1, 14 + R() * 4);
          for (const c of [p, q]) if ((!lc || lc(c.x, c.z) === 0) && slope(c.x, c.z) < 0.15 && free(c, 2.3, 10, 0.6)) { claim(c, 2.3); parkedCar(G(c.x, c.z), c.x, lowY(c, 2.2) + 0.02, c.z, c.rot + PI / 2 + (R() - 0.5) * 0.3, pick(VANS), Math.floor(R() * 4)); m++; } }
        st.avti = m;
      }
    }
    return st;
  }
})();
