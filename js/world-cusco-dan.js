/* Cusco, Peru: the race day beside the road (World.ext.cuscoDan, called from the extra of the gore world in js/world-cusco.js; draws on
   the track 'cusco' only). No public photo or video of a race on this road was found; the road is really closed round the fortress
   on the festival of the sun (24. 6.): police across the roads, no fences, people on the grass slopes. Option A is that closure
   as a hill climb in Peru would add to it (sources: README.md, »Zasluge«; the national manual of traffic control devices, ch. 5):
     police pick-ups (white, a dark band, a blue light bar) below the start and beyond the finish (the junction with the main road),
     police in green with yellow-green vests, a barricade of orange and white bands on two trestles, orange cones with white bands at
     the closures and the side-road mouths, a white ambulance van with a red band and a red fire van at the start, one white canopy
     (the timing). No lettering, no emblems, no names, no sponsors.
   Three versions for the decision (World.cuscoDan.opt, the address's cuscodan=A|B|C for the screenshots):
     A  the police closure only; no spectators of its own;
     B  (default, decided 9. 12.) a rally stage: A, yellow tape on wooden stakes round the hairpins, marshals in orange vests, steel crowd fences and white and
        blue canopies at the start and the finish, portable toilets, two small groups of spectators on the slopes above the road;
     C  a local feast: B with more canopies in colours, food stalls under umbrellas by the start and somewhat more spectators.
   Everything is static scenery in the builder's 130 m chunks (no new material, no new draw call) and stands at or beyond the barrier
   line: out of the cars' reach, nothing here collides; the driving does not change. The people go into the builder's instanced crowd
   as staff. Own random stream (the builder's is not drawn from). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng, vrGround, vrNear, vrSlope, vrStubAt } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const CFG = World.cuscoDan = World.cuscoDan || { opt: 'B' };
  try { const q = new URLSearchParams(location.search).get('cuscodan'); if (q && /^[ABC]$/.test(q)) CFG.opt = q; } catch (_) { /* no address */ }

  World.ext.cuscoDan = function (ctx) {
    if (!T || !T.def || (T.def.id && T.def.id !== 'cusco')) return;
    const opt = CFG.opt === 'A' || CFG.opt === 'C' ? CFG.opt : 'B', B = opt !== 'A', C = opt === 'C';
    const R = rng(4471), { scen, CR, excluded } = ctx, gy = vrGround, near = vrNear, slope = vrSlope;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], RED = [0.82, 0.12, 0.1], YEL = [0.96, 0.82, 0.12], ORANGE = [0.96, 0.44, 0.08], STAKE = [0.5, 0.38, 0.24];
    const POLE = [0.5, 0.5, 0.52], STEEL = [0.66, 0.68, 0.7], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08], POLICE = [0.9, 0.91, 0.9], PVEST = [0.74, 0.9, 0.24], BAND = [0.3, 0.33, 0.37];
    const TENTS = C ? [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.92, 0.74, 0.2]] : [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72]];   // canopies: one colour each (white and blue; colours at a feast)
    const UMB = [[0.2, 0.42, 0.78], [0.9, 0.3, 0.16], [0.95, 0.8, 0.2], [0.24, 0.6, 0.4]];
    const WC = [0.24, 0.5, 0.7];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => excluded(x, z) || vrStubAt(x, z, 0.6);   // a building, a car park, a crowd circle, a side road
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, maxRough) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += rough(p.x, p.z, 2.5) + (near(p.x, p.z).dd < ex * 0.6 || hard(p.x, p.z) ? 5 : 0); b += rough(q.x, q.z, 2.5) + (near(q.x, q.z).dd < ex * 0.6 || hard(q.x, q.z) ? 5 : 0); } return a <= b ? 1 : -1; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z).dd < 0.5 || hard(x, z)) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, col ? (pose == null ? { col, staff: true } : { col, staff: true, pose }) : { staff: true, pose }, 1); };
    const fan = (x, z, fx, fz) => man(x, z, fx, fz, null, R() < 0.15 ? 3 : R() < 0.55 ? 0 : 4);
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0);
    const cop = (p) => man(p.x, p.z, -p.ox, -p.oz, PVEST, 0);   // a policeman: the green uniform under a yellow-green vest (the crowd has one colour per person)
    // plain yellow warning tape on wooden stakes, about 0.9 m up; it breaks where something else is
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3.2) { const p = pt(s, side, ex); if (near(p.x, p.z).dd < 0.4 || hard(p.x, p.z) || slope(p.x, p.z) > 1.1) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.15, p.z, 0.05, 1.12, 0.05, p.rot, STAKE, null, true);   // P11
        if (a && Math.hypot(p.x - a.x, p.z - a.z) < 5) dq(g, [a.x, a.y + 0.86, a.z], [p.x, p.y + 0.86, p.z], [p.x, p.y + 0.93, p.z], [a.x, a.y + 0.93, a.z], YEL, [p.ox, p.oz]);
        });   // P11
        a = p; }
    };
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (near(p.x, p.z).dd >= 0.3) trafficCone(p); } };
    // a barricade of orange and white bands on two trestles, across the verge beyond the barrier line on 'side' (the closed road's mouth)
    const boom = P11('zapora', (p, len) => { const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, len / 2) - 0.03;   // P11
      for (const d of [-len / 2 + 0.3, len / 2 - 0.3]) { const x = p.x + c * d, z = p.z + s * d; box(g, x, y, z, 0.08, 1.0 + p.y - y, 0.7, p.rot, STEEL, null, true); box(g, x, y, z, 0.3, 0.05, 0.8, p.rot, STEEL, null, true); }
      const n = Math.max(3, Math.round(len / 0.6)); for (let k = 0; k < n; k++) { const d = -len / 2 + (k + 0.5) * len / n; box(g, p.x + c * d, p.y + 0.95, p.z + s * d, len / n, 0.2, 0.06, p.rot, k % 2 ? WHITE : ORANGE, null, true); }
    });   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
    });   // P11
    const table = P11('miza_zl', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.75, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + Math.cos(p.rot) * d, p.y - 0.03, p.z + Math.sin(p.rot) * d, 0.05, 0.76, 0.6, p.rot, POLE, null, true); });   // P11
    const umbrella = P11('soncnik_kul', (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.04, 2.05, 0.04, 0, POLE, null, true); cone(g, p.x, p.y + 1.82, p.z, 1.2, 0.38, 8, col, lite(col, 1.12), 0); });   // P11
    const toilet = P11('wc_kul', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, WC, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(WC, 1.25), null, true); });   // P11
    const lightBar = (g, p, y, rot, len) => box(g, p.x, y, p.z, 0.22, 0.13, len, rot, [0.86, 0.2, 0.18], [0.3, 0.45, 0.9], true);
    const police = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, POLICE, 5, undefined, true); box(g, p.x, y + 1.72, p.z, 0.22, 0.12, 1.1, rot, [0.2, 0.36, 0.9], [0.3, 0.5, 1], true);
      box(g, p.x, y + 0.55, p.z, 2.4, 0.42, 1.93, rot, BAND, null, true); };   // white pick-up, a dark band on the doors, a blue light bar
    const ambulance = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true); lightBar(g, p, y + 1.84, rot, 1.2);
      box(g, p.x, y + 0.78, p.z, 4.65, 0.16, 1.95, rot, RED, null, true); };
    const fire = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, RED, 4, undefined, true); lightBar(g, p, y + 1.84, rot, 1.2);
      box(g, p.x, y + 0.6, p.z, 4.65, 0.08, 1.95, rot, [0.92, 0.9, 0.6], null, true); };   // the firemen's red van, a pale reflective band
    const fence = P11('zapora', (p) => {   // a steel crowd fence, 2.2 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.2, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.2, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.07, 1.07]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.28, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); } });   // P11
    const fences = (sa, n, side, ex) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * 2.26, side, ex); if (near(p.x, p.z).dd >= 0.3 && !hard(p.x, p.z) && slope(p.x, p.z) < 0.6) fence(p); } };
    const uphill = (s, ex) => (pt(s, 1, ex).y >= pt(s, -1, ex).y ? 1 : -1);   // the side whose ground is higher (the people stand on the slope above the road)
    const vehicle = (sa, sb, side, exs, fn) => { const p = spot(sa, sb, side, exs, 2.6, 2.4, 1.0); if (!p) return null; fn(p, p.rot + (R() < 0.5 ? PI : 0)); return p; };
    // spectators standing in a row or two behind the tape at 'ex', facing the road
    const rowsOf = (sa, sb, side, ex, rows, dens) => { let n = 0;
      for (let s = sa; s < sb; s += 1.1) for (let r = 0; r < rows; r++) { if (R() > dens - r * 0.12) continue;
        const p = pt(s + (R() - 0.5) * 0.4, side, ex + r * 1.1 + (R() - 0.5) * 0.3); if (hard(p.x, p.z) || taken(p.x, p.z, 0.3) || slope(p.x, p.z) > 0.75) continue; if (fan(p.x, p.z, -p.ox, -p.oz)) n++; }
      return n; };

    /* ---- the start: the closure below it, the officials' canopies, the ambulance ---- */
    {
      const s0 = sStart, sd = calmer(s0 - 50, s0 - 8, 5), sb = Math.max(6, s0 - 62);
      // the closed road below the start: the boom on the side of the lane, a police pick-up nose to the road, cones across the verge
      boom(pt(sb, -sd, 0.9), 3.2);
      vehicle(sb - 8, sb + 10, sd, [3.5, 5, 7], police);
      conesRow(sb + 2, 4, 1, 0.35, 2.6); conesRow(sb + 2, 4, -1, 0.35, 2.6);
      cop(pt(sb + 1, sd, 1.6)); cop(pt(sb + 3, -sd, 2.2));
      vehicle(s0 - 44, s0 - 12, sd, [4, 6, 8], ambulance);
      vehicle(s0 - 40, s0 - 6, -sd, [4, 6, 8], fire);
      if (B) { fences(s0 - 10, 8, 1, 0.6); fences(s0 - 10, 8, -1, 0.6); }
      const nT = C ? 4 : B ? 2 : 1;
      for (let k = 0, s = s0 - 30; k < nT; k++) { const p = spot(s, s + 14, sd, [5, 7, 9], 2.3, 3, 0.8); if (p) { canopy(p, TENTS[k % TENTS.length]); if (k === 0) table(pt(p.s, sd, 2.2)); s = p.s + 4.6; } }
      if (B) for (let k = 0; k < 2; k++) { const p = pt(s0 - 52 - k * 1.35, -sd, 4.5); if (free(p, 0.6, 1.5, 0.6)) { claim(p, 0.55); toilet(p); } }
      for (let k = 0; k < 3; k++) { const p = pt(s0 - 4 + k * 4, sd, 1.9); if (B) marshal(p, k); else if (k !== 1) cop(p); }
      if (C) for (let k = 0; k < 3; k++) { const p = spot(s0 - 70 + k * 8, s0 - 60 + k * 8, -sd, [3, 4.5], 1.3, 2, 0.6); if (p) { umbrella(p, UMB[k % UMB.length]); table(pt(p.s + 0.8, -sd, 2)); } }
    }

    /* ---- the side-road mouths: a cone or two and a marshal ---- */
    {
      let last = -1e9;
      for (let s = sStart + 20; s < sFin - 20; s += 3) for (const side of [-1, 1]) { if (s - last < 40) continue;
        const p = pt(s, side, 1.2); if (!vrStubAt(p.x, p.z, 0.8)) continue; last = s;
        const a = pt(s - 5, side, 0.6), b = pt(s + 5, side, 0.6); if (!hard(a.x, a.z)) trafficCone(a); if (!hard(b.x, b.z)) trafficCone(b);
        const m = pt(s + 7, side, 1.8); if (B) marshal(m, (s / 3) | 0); else cop(m); }
    }

    /* ---- the hairpins (B, C): tape round the outside, a marshal past the exit; a small group of spectators on the slope above two of them ---- */
    if (B) {
      const ds = T.ds, H = T.corners.filter(c => c.sev >= 3 && c.i0 * ds > sStart + 60 && c.i1 * ds < sFin - 40);
      const big = new Set(); { const by = H.map((c, k) => [c.angle, k]).sort((a, b) => b[0] - a[0]); for (const [, k] of by.slice(0, C ? 3 : 2)) big.add(k); }
      H.forEach((c, k) => {
        const sa = c.i0 * ds, sb = c.i1 * ds, out = c.dir > 0 ? -1 : 1;
        tape(sa - 10, sb + 10, out, 1.0);
        if (k % 2 === 0 || big.has(k)) marshal(pt(sb + 8, out, 2.0), k);
        if (!big.has(k)) return;
        const up = uphill((sa + sb) / 2, 6); tape(sa - 6, sb + 6, up, 2.4); rowsOf(sa - 2, sb + 2, up, 3.6, C ? 2 : 1, C ? 0.42 : 0.28);
      });
    }

    /* ---- the finish: the closure at the junction beyond it, the ambulance, a canopy, the marshals ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 6, Math.min(sMax, s1 + 60), 5), se = Math.min(sMax - 6, s1 + 120);
      boom(pt(se, -sd, 0.9), 3.2); vehicle(se - 16, se + 4, sd, [3.5, 5, 7], police); vehicle(se - 30, se - 10, -sd, [3.5, 5, 7], police);
      conesRow(se - 8, 4, 1, 0.35, 2.6); conesRow(se - 8, 4, -1, 0.35, 2.6);
      vehicle(s1 + 18, s1 + 60, sd, [4, 6, 8], ambulance);
      const p = spot(s1 + 8, s1 + 40, -sd, [5, 7, 9], 2.3, 3, 0.9); if (p) canopy(p, TENTS[0]);
      if (C) { const q = spot(s1 + 30, s1 + 70, -sd, [5, 7, 9], 2.3, 3, 0.9); if (q) canopy(q, TENTS[2]); }
      for (let k = 0; k < (B ? 4 : 2); k++) { const p = pt(Math.min(sMax, s1 + 10 + k * 1.6), sd, 1.8 + (k % 2) * 0.9); if (B) marshal(p, k); else cop(p); }
      cop(pt(se - 2, -sd, 1.6)); cop(pt(se + 1, sd, 1.8));
      if (B) { fences(s1 - 20, 8, 1, 0.6); fences(s1 - 20, 8, -1, 0.6); tape(s1 - 40, s1 - 22, 1, 1.0); tape(s1 - 40, s1 - 22, -1, 1.0); }
    }
  };
})();
