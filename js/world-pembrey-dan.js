/* =====================================================================================================================================
   WORLD — Pembrey, Wales: the race day (dan dirke), its own builder on js/world-pembrey.js (the builder's hook LK.extra wrapped once more,
   after js/world-pembrey-obcestje.js: what is here is laid out first, so the gorse, the trees and the crowds keep clear of it).
   A club race meeting on the old airfield, as a UK circuit has it on the day (the UK governing body's guidance for marshals; the marshal's work:
   Wikipedia, »Motorsport marshal«, CC BY-SA): the marshals in orange overalls at their posts round the lap (two or three at each: at the
   four huts of OpenStreetMap and at the corners without one), a flag board and red extinguishers at each post, the intervention cars
   (a red rescue car, a white medical car) waiting by the pit exit and at the far hairpin; in the paddock the club racers' vans, with a
   car trailer behind most, an awning or a one-colour canopy beside them; the assembly area by the pit entry (cones and steel fences);
   orange mesh in front of the spectators' grass by the start. No lettering, no emblems, no names (of the circuit, its clubs, its
   races, its people, its sponsors). Every piece is static scenery in the builder's chunks (no new material, no new draw call) and
   stands beyond the barrier line: out of the cars' reach, nothing here collides; the people go into the builder's instanced crowd as
   staff. Own random stream (the builder's is not drawn from).
   PE_DAN: false switches all of it off. Its level (the user's choice, VPRAŠANJE P993 in #1625): 'a' the marshals and the rescue cars
   only, 'b' and the paddock, the assembly area, the mesh, 'c' (the default, the decision of 9. 12.) and a few spectators inside two hairpins with their cars, more
   canopies; ?dan=a|b|c|0 in the address overrides it (the screenshots of the choice).
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.pembrey;
  if (!LK || typeof LK.extra !== 'function') return;

  const PE_DAN = true;   // the race day on or off (one flag)
  const LEVEL = (() => { let q = null; try { q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('dan') : null; } catch (e) { q = null; }
    return q && /^[abc0]$/.test(q) ? q : 'c'; })();
  if (!PE_DAN || LEVEL === '0') return;
  const LV = LEVEL === 'a' ? 1 : LEVEL === 'b' ? 2 : 3;

  // the paddock and the car park beside it (OpenStreetMap's outlines, the same as js/world-pembrey-obcestje.js's PADS)
  const PADDOCK = [52.1,71.7,34.4,81.7,-41.2,210.7,35.8,272.3,30.4,277.4,31.2,282.3,73.9,307.1,80.1,308.7,87.1,306.8,87.4,295.5,90.3,289.1,214.6,274.3,241.2,221,225.6,211.7,203.6,204.5,185.4,199.9,167.6,196.6,162.3,193.8,154.1,184.6,171.2,157.7,136.4,139.7,135,129.6,143.5,116.4,108.6,106.7];
  const CARPARK = [173.1,67.7,210.9,90.6,250.1,31.2,210.3,8.9];
  const poly = (a) => { const P = []; for (let k = 0; k + 1 < a.length; k += 2) P.push([a[k], a[k + 1]]); return P; };

  const base = LK.extra;
  LK.extra = function (o) { o.senca = []; const mine = lay(o);   // (o.senca: the shade under each piece, drawn by js/world-pembrey-obcestje.js)
    const st = base(o) || {}; st.dan = mine; return st; };

  function lay(o) {
    const { scen, exclPush, excluded, CR } = o, T = A.T, { TAU, box, cone, cyl, parkedCar, crAt, crowdPut, nrGround, nrNear, inPoly, polyDist, rng, clamp } = A;
    const R = rng(9931), PI = Math.PI, st = { marshals: 0, posts: 0, vans: 0, canopies: 0, cones: 0, fences: 0, mesh: 0, fans: 0, cars: 0 };
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.22, 0.23, 0.25];
    const HIO = [1, 0.48, 0.08], RED = [0.84, 0.08, 0.07], YEL = [0.97, 0.84, 0.1];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.2, 0.55, 0.36], [0.92, 0.74, 0.2], [0.55, 0.58, 0.62]];   // canopies: one colour each
    const VANS = [[0.93, 0.93, 0.91], [0.82, 0.83, 0.85], [0.7, 0.72, 0.75], [0.62, 0.72, 0.84], [0.86, 0.84, 0.78], [0.78, 0.2, 0.16], [0.24, 0.42, 0.7]];   // light or bright paint only
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.7, 0.8, 0.7], [0.86, 0.5, 0.3]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const shade = (x, z, rl, rw, rot, h, a) => o.senca.push([x, z, rl, rw, rot, h, a]);
    const G = (x, z) => scen.get(x, z), gy = (x, z) => nrGround(x, z);
    const P11 = A.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const past = (x, z) => { const n = nrNear(x, z); return n.i < 0 ? 1e9 : n.dd; };   // (how far past the barriers: the road's own ground below 0)
    const bld = []; { const b = (T.def.sk || {}).bld || []; for (let k = 0; k < b.length; k += 7) bld.push([b[k], b[k + 1], Math.hypot(b[k + 2], b[k + 3]) / 2 + 1.2]); }
    const mine = [], taken = (x, z, r) => mine.some(m => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) || bld.some(m => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2);
    const claim = (x, z, r) => { mine.push([x, z, r]); exclPush(x, z, r + 0.6); CR.avoid(x, z, r); };
    const ok = (x, z, r, dd) => past(x, z) >= dd && !taken(x, z, r) && !(excluded && excluded(x, z));
    const lowY = (x, z, r) => Math.min(gy(x, z), gy(x + r, z), gy(x - r, z), gy(x, z + r), gy(x, z - r));
    const onLink = (x, z, m) => !!LK.link && LK.link(x, z, m);   // (on the tarmac of the circuit's other loops, or within m of it: nobody stands, parks or fences there)
    const L = T.len;
    // a point ex beyond the barrier line on side at s (the track frame: crAt), with the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(((s % L) + L) % L), off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    // the outside of the bend at s0: the side with the wider run-off (the gravel round the outside), measured over the corner
    const outside = (s0) => { let a = 0; for (let d = -20; d <= 40; d += 4) { const q = crAt(((s0 + d) % L + L) % L); a += q.br - q.bl; } return a > 0 ? 1 : -1; };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (past(x, z) < 0.4 || onLink(x, z, 0.4)) return false; const put = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose }, 1); if (put) shade(x, z, 0.36, 0.36, 0, 1.8, 0.75); return put; };
    const extinguisher = P11('gasilnik_kul', (x, z) => { const g = G(x, z), y = gy(x, z) - 0.02; cyl(g, x, y, z, 0.1, 0.62, 6, RED, lite(RED, 1.1)); box(g, x, y + 0.62, z, 0.05, 0.1, 0.05, 0, DARK, null, true); shade(x, z, 0.24, 0.24, 0, 0.6, 0.7); });   // P11
    const flagBoard = P11('tabla_1', (p) => {   // the post's board on two legs: the flags hung on it, yellow, white, red and green, blue (no lettering)   // P11
      shade(p.x, p.z, 0.95, 0.24, p.rot, 1.2, 0.6);
      const g = G(p.x, p.z), y = p.y - 0.05, c = Math.cos(p.rot), s = Math.sin(p.rot);
      for (const d of [-0.6, 0.6]) box(g, p.x + c * d, y, p.z + s * d, 0.06, 1.35, 0.06, p.rot, POLE, null, true);
      box(g, p.x, y + 0.75, p.z, 1.4, 0.62, 0.05, p.rot, WHITE, null, true);
      [YEL, [0.95, 0.95, 0.95], [0.18, 0.6, 0.32], [0.16, 0.36, 0.84]].forEach((col, k) => box(g, p.x + c * (-0.48 + k * 0.32), y + 0.8, p.z + s * (-0.48 + k * 0.32), 0.24, 0.5, 0.08, p.rot, col, null, true));
    });   // P11
    const post = (s, side, ex, n) => {   // a marshals' post: two or three in orange, facing the road, one with the yellow flag; the board, two extinguishers
      let p = null; for (const e of [ex, ex + 1.5, ex + 3, ex - 0.8]) { const q = pt(s, side, e); if (ok(q.x, q.z, 1.2, 0.6) && !onLink(q.x, q.z, 1)) { p = q; break; } }
      if (!p) return false;
      flagBoard(p); claim(p.x, p.z, 1);
      for (let k = 0; k < n; k++) { const d = (k - (n - 1) / 2) * 1.3 + 1.6, x = p.x + p.tx * d + p.ox * (0.6 + R() * 0.5), z = p.z + p.tz * d + p.oz * (0.6 + R() * 0.5);
        if (man(x, z, -p.ox + p.tx * (R() - 0.5) * 0.6, -p.oz + p.tz * (R() - 0.5) * 0.6, HIO, k === 0 ? 5 : 0)) st.marshals++; }
      extinguisher(p.x - p.tx * 1.1 + p.ox * 0.3, p.z - p.tz * 1.1 + p.oz * 0.3); extinguisher(p.x - p.tx * 1.4 + p.ox * 0.5, p.z - p.tz * 1.4 + p.oz * 0.5);
      st.posts++; return true;
    };
    const rescue = (x, z, rot, col, band) => {   // an intervention car: an estate in red (rescue) or white (medical), a light bar, a band
      const y = lowY(x, z, 1.2) + 0.02, g = G(x, z); parkedCar(g, x, y, z, rot, col, 3, undefined, true);
      box(g, x, y + 1.58, z, 0.22, 0.12, 1.2, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.95], true); box(g, x, y + 0.66, z, 4.5, 0.16, 1.93, rot, band, null, true);
      claim(x, z, 2.6);
    };
    const canopy = P11('sotor', (x, z, rot, col, w, d) => {   // a canopy on four legs, one colour   // P11
      const g = G(x, z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(x, z, Math.max(w, d) / 2) - 0.03, top = gy(x, z) + 2.1;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const a = u * (w / 2 - 0.05), b = v * (d / 2 - 0.05); box(g, x + a * c - b * s, y, z + a * s + b * c, 0.06, top - y, 0.06, rot, POLE, null, true); }
      box(g, x, top, z, w, 0.25, d, rot, col, null, true); cone(g, x, top + 0.25, z, Math.hypot(w, d) / 2 * 0.98, 0.7, 4, col, lite(col, 1.12), rot + PI / 4);
      shade(x, z, w * 0.52, d * 0.52, rot, 2.1, 0.5); st.canopies++;
    });   // P11
    const trailer = (x, z, rot, col) => {   // an open car trailer: the deck on two axles, the drawbar; a covered race car on it now and then
      const g = G(x, z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(x, z, 2.2);
      for (const d of [-0.45, 0.45]) box(g, x + c * d, y, z + s * d, 0.62, 0.62, 2.0, rot, DARK, null, true); shade(x, z, 2.7, 1.3, rot, 0.4, 0.75);
      box(g, x, y + 0.55, z, 4.6, 0.12, 2.0, rot, STEEL, lite(STEEL, 0.9), true); box(g, x + c * 2.9, y + 0.4, z + s * 2.9, 1.4, 0.1, 0.12, rot, STEEL, null, true);
      if (col) { const k = R(); if (k < 0.5) parkedCar(g, x, y + 0.67, z, rot, col, 0, undefined, true); else box(g, x, y + 0.67, z, 3.9, 1.0, 1.75, rot, [0.6, 0.62, 0.66], [0.66, 0.68, 0.72], true); }
    };
    const van = (x, z, rot, col) => {   // a high van: the body, the cab's window band, the wheels
      const g = G(x, z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(x, z, 2.6) + 0.02;
      for (const d of [-1.6, 1.6]) box(g, x + c * d, y, z + s * d, 0.7, 0.68, 2.02, rot, DARK, null, true); shade(x, z, 3.4, 1.5, rot, 0.8, 0.85);
      box(g, x - c * 0.3, y + 0.35, z - s * 0.3, 4.6, 2.2, 2.0, rot, col, lite(col, 1.05), true);
      box(g, x + c * 2.35, y + 0.35, z + s * 2.35, 0.9, 1.3, 1.96, rot, col, null, true); box(g, x + c * 2.0, y + 1.65, z + s * 2.0, 0.5, 0.55, 2.02, rot, [0.24, 0.3, 0.36], null, true);
      st.vans++;
    };
    const trafficCone = P11('stozec_kul', (x, z) => { const g = G(x, z), y = gy(x, z); box(g, x, y, z, 0.34, 0.04, 0.34, 0, ORANGE, null, true); cone(g, x, y + 0.03, z, 0.14, 0.64, 6, ORANGE, ORANGE, 0); cyl(g, x, y + 0.28, z, 0.095, 0.12, 6, WHITE, WHITE, 0.07); shade(x, z, 0.27, 0.27, 0, 0.5, 0.6); st.cones++; });   // P11
    const steelFence = P11('zapora', (x, z, rot) => {   // 2.5 m of galvanised crowd fence on two feet   // P11
      const g = G(x, z), c = Math.cos(rot), s = Math.sin(rot), y = gy(x, z) - 0.03;
      box(g, x, y + 1.05, z, 2.5, 0.05, 0.05, rot, STEEL, null, true); box(g, x, y + 0.18, z, 2.5, 0.05, 0.05, rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, x + c * d, y, z + s * d, 0.05, 1.1, 0.05, rot, STEEL, null, true); box(g, x + c * d * 0.8, y, z + s * d * 0.8, 0.06, 0.05, 0.6, rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) box(g, x + c * k * 0.3, y + 0.2, z + s * k * 0.3, 0.03, 0.86, 0.03, rot, STEEL, null, true);
      st.fences++;
    });   // P11
    const meshFence = (sa, sb, side, ex) => {   // orange plastic mesh on thin posts, 1.2 m (the spectators' line)
      const free = (p) => !(past(p.x, p.z) < 0.4 || taken(p.x, p.z, 0.3) || (excluded && excluded(p.x, p.z)) || onLink(p.x, p.z, 0.3));
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 2.6) { const p = pt(s, side, ex); if (!free(p) || (!a && !(s + 2.6 <= sb + 0.01 && free(pt(s + 2.6, side, ex))))) { a = null; continue; }   P11.trak(() => { // (nor a post by itself)   // P11
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.35, 0.05, p.rot, POLE, null, true);
        if (a) { const n = [a.x - p.ox * 4, a.y + 0.6, a.z - p.oz * 4]; g.quadO([a.x, a.y + 0.08, a.z], [p.x, p.y + 0.08, p.z], [p.x, p.y + 1.2, p.z], [a.x, a.y + 1.2, a.z], ORANGE, n);
          g.quadO([a.x, a.y + 0.08, a.z], [p.x, p.y + 0.08, p.z], [p.x, p.y + 1.2, p.z], [a.x, a.y + 1.2, a.z], lite(ORANGE, 0.85), [a.x + p.ox * 4, a.y + 0.6, a.z + p.oz * 4]); st.mesh++; }
        });   // P11
        a = p; }
    };

    /* ---- the marshals' posts: at the four huts (OSM), at each corner without one (on its outside, past the apex) ---- */
    const huts = []; { const b = (T.def.sk || {}).bld || []; for (let k = 0; k < b.length; k += 7) if (b[k + 6] === 4) huts.push([b[k], b[k + 1]]); }
    const done = [];
    for (const [hx, hz] of huts) {
      const n = nrNear(hx, hz); if (n.i < 0) continue;
      const s = n.i * T.ds, q = crAt(s), side = ((hx - q.px) * q.nx + (hz - q.pz) * q.nz) > 0 ? 1 : -1;
      const p = pt(s + 4, side, 0); let ex = Math.max(1.2, Math.hypot(hx - p.x, hz - p.z) * 0.55);
      if (ex > 9) ex = 2.2;   // (a hut far back: its post at the fence)
      if (post(s + 5, side, ex, 2)) done.push(s);
    }
    const TURNS = [374, 507, 665, 905, 1170, 1372, 1430, 1805, 2045, 2120];
    for (const s0 of TURNS) {
      if (done.some(s => Math.abs(((s - s0 + L * 1.5) % L) - L / 2) < 60)) continue;
      if (post(s0 + 22, outside(s0), 2.2, R() < 0.4 ? 3 : 2)) done.push(s0);
    }
    // the start line: a marshal on each side by the gantry (the builder's pole), the flag one on the pit wall's side
    { const p = pt(6, -1, 1.6); if (man(p.x, p.z, -p.ox, -p.oz, HIO, 0)) st.marshals++; }

    /* ---- the intervention cars: red rescue and white medical at the pit exit, a red one at the far hairpin ---- */
    {
      const pit = T.def.pit, PSD = pit && pit[0] < 0 ? -1 : 1, se = pit ? pit[2] + 30 : 180;
      for (const [d, col, band] of [[0, RED, WHITE], [7, WHITE, [0.95, 0.75, 0.1]]]) {
        for (const ex of [6, 9, 12, 15, 18, 21, 24]) { const p = pt(se + d, PSD, ex); if (ok(p.x, p.z, 2.6, 3) && !onLink(p.x, p.z, 2.4) && !(LK.sand && LK.sand(p.x, p.z, 2.8))) {   // (nor on the sand between the links)
          rescue(p.x, p.z, p.rot, col, band); break; } }
      }
      const s5 = 1372, sd = outside(s5); for (let s = s5 - 30; s > s5 - 90; s -= 6) { const p = pt(s, sd, 8); if (ok(p.x, p.z, 2.6, 4) && !onLink(p.x, p.z, 2.4)) { rescue(p.x, p.z, p.rot + PI, RED, WHITE); break; } }
    }
    if (LV < 2) return st;

    /* ---- the paddock: the club racers' vans with a trailer behind, an awning or a canopy beside, a few people at work ---- */
    {
      const P = poly(PADDOCK), lots = [];
      for (let x = -36; x < 240; x += 13) for (let z = 76; z < 306; z += 11) {
        const px = x + (R() - 0.5) * 3, pz = z + (R() - 0.5) * 3;
        if (!inPoly(P, px, pz) || polyDist(P, px, pz) < 5 || past(px, pz) < 8) continue;
        lots.push([px, pz]);
      }
      let n = 0;
      for (const [x, z] of lots) {
        if (n >= (LV > 2 ? 26 : 18) || R() < 0.1 || !ok(x, z, 5.5, 8) || (LK.lawn && LK.lawn(x, z, 6))) continue;   // (off the paddock's lawns)
        const rot = (R() < 0.5 ? 0 : PI / 2) + 0.42 + (R() - 0.5) * 0.12, c = Math.cos(rot), s = Math.sin(rot), col = pick(VANS);   // (the rows on the paddock's long axis)
        van(x + c * 2.6, z + s * 2.6, rot, col); trailer(x - c * 3.4, z - s * 3.4, rot, R() < 0.6 ? pick(CARS) : null);
        const ax = x - s * 3.1, az = z + c * 3.1;
        if (R() < 0.75) canopy(ax, az, rot, R() < 0.4 ? col : pick(TENTS), 3, 3);
        for (let k = 0, m = R() < 0.5 ? 1 : 2; k < m; k++) { const a = R() * TAU; if (man(ax + Math.cos(a) * 1.2, az + Math.sin(a) * 1.2, -s, c, pick([[0.2, 0.3, 0.55], [0.85, 0.85, 0.85], [0.6, 0.12, 0.12], [0.3, 0.32, 0.36]]), 0)) st.fans++; }
        claim(x, z, 5.5); n++;
      }
    }

    /* ---- the assembly area by the pit entry: a lane of cones, steel fences along it, a marshal ---- */
    {
      const pit = T.def.pit, PSD = pit && pit[0] < 0 ? -1 : 1, s0 = pit ? pit[1] + 18 : -170;
      for (let k = 0; k < 9; k++) { const p = pt(s0 + k * 2.6, PSD, 9); if (ok(p.x, p.z, 1.3, 6)) { steelFence(p.x, p.z, p.rot); claim(p.x, p.z, 1.2); } }
      for (let k = 0; k < 8; k++) for (const ex of [14, 20]) { const p = pt(s0 + k * 3, PSD, ex); if (ok(p.x, p.z, 0.3, 10)) { trafficCone(p.x, p.z); claim(p.x, p.z, 0.3); } }
      { const p = pt(s0 + 26, PSD, 12); if (man(p.x, p.z, -p.tx, -p.tz, HIO, 0)) st.marshals++; }
    }

    /* ---- orange mesh in front of the spectators' grass by the start (the builder's stands on the left) ---- */
    meshFence(-30, 120, -1, 2.4);

    if (LV < 3) return st;
    /* ---- (c) a few spectators on the grass inside the hairpins (the outside is the run-off), their cars behind them, a food canopy ---- */
    for (const s0 of [507, 1372]) {
      const side = -outside(s0); meshFence(s0 - 20, s0 + 30, side, 3);
      for (let s = s0 - 16; s < s0 + 26; s += 1.6) { if (R() < 0.45) continue; const p = pt(s + (R() - 0.5) * 0.5, side, 4.2 + R() * 1.4); if (man(p.x, p.z, -p.ox, -p.oz, pick(LK.shirts), R() < 0.15 ? 3 : 0)) st.fans++; }
      for (let k = 0, s = s0 - 14; k < 5; k++, s += 7) { const p = pt(s, side, 13); if (!ok(p.x, p.z, 2.4, 10)) continue; if (onLink(p.x, p.z, 2.4)) { R(); continue; } parkedCar(G(p.x, p.z), p.x, lowY(p.x, p.z, 1.2) + 0.02, p.z, p.rot + PI / 2, pick(CARS)); claim(p.x, p.z, 2.4); st.cars++; }
      const p = pt(s0 + 34, side, 9); if (ok(p.x, p.z, 2.2, 6)) if (onLink(p.x, p.z, 2.2)) R(); else { canopy(p.x, p.z, p.rot, pick(TENTS), 3, 3); claim(p.x, p.z, 2.2); }
    }
    { const P = poly(CARPARK); let n = 0;   // the car park: the visitors' cars in rows
      for (let x = 176; x < 250 && n < 26; x += 5) for (let z = 12; z < 90 && n < 26; z += 6.5) { if (!inPoly(P, x, z) || polyDist(P, x, z) < 3 || R() < 0.4 || !ok(x, z, 2.2, 6)) continue;
        parkedCar(G(x, z), x, lowY(x, z, 1.2) + 0.02, z, PI / 2 + (R() < 0.5 ? 0 : PI), pick(CARS)); claim(x, z, 2.2); n++; st.cars++; } }
    return st;
  }
})();
