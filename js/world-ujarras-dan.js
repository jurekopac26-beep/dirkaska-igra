/* Ujarrás, Costa Rica: the race day beside the road (World.ext.ujarrasDan, called from the gore world's extra in js/world-ujarras.js).
   No race has run on this road (Ruta 224); Costa Rica's rallies run on farm gravel with controlled spectator zones. So the day is laid out
   as the FIA rally safety guidelines (2024) lay out a closed stage: green tape on stakes round the spectator places, red-and-white tape and
   orange cones across each side road with a marshal, marshals in orange tabards (the medics in white), a white ambulance with an orange
   band (Commons »Ambulancia01.jpg«, CC BY-SA 2.5), a red fire engine at the start (Commons »Costa Rican fire engine«, CC BY-SA 4.0),
   light pick-ups, one-colour canopies and umbrellas against sun and rain. No lettering, no emblems, no names. Spectators: only the few at
   the tape of the two big bends and the lookout; the start, the finish and the checkpoints keep the builder's own crowds.
   Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands beyond the barrier line (a side
   road's closure on the side road itself, at least 8 m off the centre line): out of the cars' reach, nothing here collides. The people go
   into the builder's instanced crowd as staff (shown on every device, see crowdLayer in js/world.js). Own random stream.
   Options (docs/vprasanja.md, Odločitve): World.ext.ujarrasDan.moznost = 'A' tape as the FIA scheme (default, closest to the sources),
   'B' steel crowd fences at the start and the finish and tyres round the tight bends, 'C' only the closures, the marshals and the vehicles. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const dan = function (ctx) {
    if (!T || T.def.id !== 'ujarras') return;
    // ?dan=B in the address (tools/shot.mjs --q dan=B) shows another option for the decision's pictures
    const q = typeof location !== 'undefined' && /[?&]dan=([ABC])\b/.exec(location.search || ''), want = q ? q[1] : dan.moznost;
    const M = want === 'B' || want === 'C' ? want : 'A';
    const R = rng(22401), { scen, excluded, CR } = ctx, gy = API.vrGround, near = (x, z) => API.vrNear(x, z).dd, slope = API.vrSlope;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], RED = [0.84, 0.1, 0.08];
    const STAKE = [0.52, 0.4, 0.26], GREEN = [0.16, 0.64, 0.3], TYRE = [0.17, 0.17, 0.18], HIO = [1, 0.5, 0.08], MED = [0.94, 0.94, 0.92];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.2, 0.55, 0.36]];   // canopies: one colour each
    const SHADE = [[0.16, 0.42, 0.86], [0.9, 0.16, 0.12], [0.96, 0.8, 0.14], [0.95, 0.95, 0.95], [0.18, 0.62, 0.34]];   // umbrellas
    const SHIRT = [[0.85, 0.85, 0.82], [0.2, 0.36, 0.66], [0.72, 0.2, 0.18], [0.86, 0.72, 0.3], [0.36, 0.56, 0.42], [0.6, 0.62, 0.66]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86], [0.86, 0.84, 0.8]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    let nObj = 0, nStaff = 0, nFan = 0;

    // a point 'ex' beyond the barrier line on 'side' at s (min: at least this far off the centre line)
    const pt = (s, side, ex, min) => { const q = crAt(clamp(s, 2, sMax)), o = side * Math.max((side > 0 ? q.br : q.bl) + ex, min || 0), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const stub = (x, z, m) => !!(API.vrStubAt && API.vrStubAt(x, z, m));
    // free ground for a thing of radius r: off every leg of the road by dd, off the side roads, no landmark nor crowd, none of ours, level enough
    const free = (p, r, dd, maxRough) => near(p.x, p.z) >= dd && !excluded(p.x, p.z) && !stub(p.x, p.z, r + 0.5) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const ok = (p, dd) => near(p.x, p.z) >= dd && !excluded(p.x, p.z) && !stub(p.x, p.z, 0.3);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex);
      a += rough(p.x, p.z, 2.5) + (excluded(p.x, p.z) || stub(p.x, p.z, 2) ? 4 : 0); b += rough(q.x, q.z, 2.5) + (excluded(q.x, q.z) || stub(q.x, q.z, 2) ? 4 : 0); } return a <= b ? 1 : -1; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, staff) => { if (near(x, z) < 0.5 || excluded(x, z)) return false;
      const k = crowdPut(CR, x, gy(x, z), z, fx, fz, staff ? { col, staff: true, pose } : { col, pose }, 1); if (k) { if (staff) nStaff++; else nFan++; } return k; };
    const marshal = (p, med) => man(p.x, p.z, -p.ox, -p.oz, med === 'med' ? MED : HIO, 0, true);   // orange tabards; the medics in white
    const fan = (p) => man(p.x, p.z, -p.ox - p.tx * (R() - 0.5) * 0.6, -p.oz - p.tz * (R() - 0.5) * 0.6, pick(SHIRT), R() < 0.15 ? 3 : R() < 0.5 ? 0 : 4, false);
    // green tape on wooden stakes round a spectator place (no print on it), 0.95 m, a stake every 3 m; a gap where a side road or a landmark is
    const span = (g, a, p, col, n) => dq(g, [a.x, a.y + 0.92, a.z], [p.x, p.y + 0.92, p.z], [p.x, p.y + 0.99, p.z], [a.x, a.y + 0.99, a.z], col, n);
    const stake = (p) => { box(G(p.x, p.z), p.x, p.y - 0.15, p.z, 0.06, 1.2, 0.06, p.rot, STAKE, null, true); nObj++; };
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!ok(p, 0.4)) { a = null; continue; }
        stake(p); if (a && Math.hypot(p.x - a.x, p.z - a.z) < 4.5) span(G(p.x, p.z), a, p, GREEN, [p.ox, p.oz]);
        a = p; }
    };
    const steelFence = (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
      nObj++;
    };
    const steel = (sa, sb, side, ex) => { for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (ok(p, 0.3)) steelFence(p); } };
    const line = (sa, sb, side, ex, fence) => M === 'C' ? null : M === 'B' && fence ? steel(sa, sb, side, ex) : tape(sa, sb, side, ex);
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0);
      cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.085); nObj++; };
    const tyres = (p, n) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.03;   // a stack of old tyres, the top one painted white
      for (let k = 0; k < n; k++) cyl(g, p.x, y + k * 0.24, p.z, 0.34, 0.24, 8, k === n - 1 ? WHITE : TYRE, k === n - 1 ? WHITE : lite(TYRE, 1.3), 0.33); nObj++; };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); nObj++;
    };
    const umbrella = (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.04, 2.05, 0.04, 0, POLE, null, true); cone(g, p.x, p.y + 1.82, p.z, 1.15, 0.36, 8, col, lite(col, 1.12), 0); nObj++; };
    const car = (p, rot, col, kind) => { parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind); nObj++; };
    const rescue = (p, rot) => {   // the ambulance: a white van, an orange band, a light bar
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4);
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
    const vehicles = (sa, n, side, ex, red) => { let m = 0;
      for (let s = sa, k = 0; k < n * 4 && m < n; k++, s += 6.2) { const p = pt(s, side, ex); if (!free(p, 2.3, 2.6, 0.95)) continue; claim(p, 2.3);
        const rot = p.rot + (R() < 0.3 ? PI : 0); if (red === m) rescue(p, rot); else car(p, rot, pick(CARS), R() < 0.7 ? 5 : 3); m++; }
      return m; };
    const fans = (sa, sb, side, ex, n) => { for (let k = 0, t = 0; k < n * 5 && t < n; k++) { const p = pt(sa + R() * (sb - sa), side, ex + R() * 1.4);
      if (taken(p.x, p.z, 0.3) || slope(p.x, p.z) > 0.6 || rough(p.x, p.z, 0.4) > 0.5) continue; if (fan(p)) { claim(p, 0.35); t++; } } };

    /* ---- the side roads: cones across the mouth on the side road itself, a marshal beside them, at some a pick-up behind ---- */
    for (const r of T.def.sideRoads || []) {
      const s = sStart + r[0], side = r[1], ang = Math.max(25, Math.min(155, r[2] || 90)) * PI / 180, half = (r[7] || 2.75) / Math.sin(ang) + 0.6;
      if (s < 4 || s > sMax - 4) continue;
      const q = crAt(s), off = Math.max((side > 0 ? q.br : q.bl) + 0.6, 8.5), lean = Math.cos(ang) * (off - 3.3);   // (the mouth slides along the road with the angle)
      for (let d = -half; d <= half + 0.01; d += 1.4) { const p = pt(s + lean + d, side, 0, off); if (near(p.x, p.z) > 0.2) trafficCone(p); }
      if (M !== 'C') { const a = pt(s + lean - half - 0.6, side, 0, off + 1.2), b = pt(s + lean + half + 0.6, side, 0, off + 1.2), n = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 1.2));   // red-and-white tape across, behind the cones
        stake(a); stake(b); let o = a; for (let k = 1; k <= n; k++) { const f = k / n, x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, q = { x, z, y: a.y + (b.y - a.y) * f - 0.12 * Math.sin(f * PI) };
          span(G(x, z), o, q, k % 2 ? RED : WHITE, [a.ox, a.oz]); o = q; } }
      const m = pt(s + lean + half + 1.6, side, 0.8, off + 0.5); if (ok(m, 0.5)) marshal(m);
      if (M !== 'C' || r[0] % 3 === 0) { const c = pt(s + lean - half - 4, side, 2.5, off + 2); if (free(c, 2.3, 2.4, 1.1)) { claim(c, 2.3); car(c, c.rot, pick(CARS), 5); } }
    }

    /* ---- the start ---- */
    {
      const s0 = sStart, sd = calmer(s0 - 50, s0 - 8, 6);
      for (const side of [-1, 1]) line(s0 - 40, s0 + 70, side, 1.0, true);
      for (let k = 0, s = s0 - 50; k < 3; k++) { const p = spot(s, s + 10, sd, [5.5, 7.5, 9.5], 2.3, 3, 0.8); if (p) { canopy(p, TENTS[k % TENTS.length]); s = p.s + 4.6; } }
      vehicles(s0 - 44, 3, -sd, 5, 1);
      { const f = spot(s0 - 70, s0 - 20, -sd, [6, 8, 10], 4.2, 3, 1.2); if (f) fireEngine(f, f.rot); }
      for (let k = 0; k < 3; k++) marshal(pt(s0 - 6 + k * 5, sd, 1.9));
      marshal(pt(s0 - 30, -sd, 2.4), 'med');
      for (let k = 0; k < 4; k++) trafficCone(pt(s0 - 16 + k * 3, -sd, 0.4));
    }

    /* ---- the bends: tyres round the outside of the tight ones, marshals after them; tape and a few people at the two big ones ---- */
    {
      const ds = T.ds, bigs = (T.def.bends || []).filter(b => b[3] > 100).map(b => sStart + b[0]);
      const H = T.corners.filter(c => c.sev >= 3 && c.i0 * ds > sStart + 60 && c.i1 * ds < sFin - 60);
      for (const c of H) {
        const sa = c.i0 * ds, sb = c.i1 * ds, out = c.dir > 0 ? -1 : 1;
        if (M === 'B') for (let s = sa - 6; s <= sb + 6; s += 2.4) { const p = pt(s, out, 0.75); if (ok(p, 0.4) && !taken(p.x, p.z, 0.4)) { claim(p, 0.4); tyres(p, 3); } }
        marshal(pt(sb + 8, out, 2.2)); if (M !== 'C') { const u = pt(sb + 9.2, out, 2.6); if (ok(u, 1)) umbrella(u, SHADE[0]); }
      }
      for (const sm of bigs) {
        const out = (() => { let o = 1; for (const c of T.corners) if (Math.abs((c.i0 + c.i1) / 2 * ds - sm) < 40) o = c.dir > 0 ? -1 : 1; return o; })();
        line(sm - 26, sm + 26, out, 1.4); if (M !== 'C') { fans(sm - 22, sm + 22, out, 2.3, 9); const u = spot(sm - 20, sm + 20, out, [4, 5.5], 1.2, 2.6, 0.9); if (u) umbrella(u, pick(SHADE)); }
        marshal(pt(sm + 30, out, 1.8));
      }
    }

    /* ---- the lookout (the inside of the left-hander at about 1.85 km): tape along its edge, a few people, a marshal ---- */
    {
      let sL = -1, bd = 1e9; const L = [-1113.1, -192.8];
      for (let s = sStart; s < sFin; s += 4) { const q = crAt(s), d = Math.hypot(q.px - L[0], q.pz - L[1]); if (d < bd) { bd = d; sL = s; } }
      if (sL > 0 && bd < 40) { const q = crAt(sL), side = (L[0] - q.px) * q.nx + (L[1] - q.pz) * q.nz > 0 ? 1 : -1;
        line(sL - 24, sL + 24, side, 0.9); if (M !== 'C') fans(sL - 18, sL + 18, side, 1.9, 6); marshal(pt(sL - 26, side, 1.8)); }
    }

    /* ---- the finish: tape, marshals behind the line, the rescue van and pick-ups after it, two canopies ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 8, Math.min(sMax, s1 + 50), 6);
      for (const side of [-1, 1]) line(s1 - 70, s1 + 24, side, 1.0, true);
      for (let k = 0; k < 5; k++) marshal(pt(Math.min(sMax, s1 + 14 + (k % 3) * 1.6), -sd, 1.8 + Math.floor(k / 3) * 1.2 + R() * 0.3), k === 4 ? 'med' : 0);
      for (let k = 0, s = s1 + 14; k < 2; k++) { const p = spot(s, Math.min(sMax, s + 16), sd, [5.5, 7.5, 9.5], 2.3, 3, 0.9); if (p) { canopy(p, TENTS[k ? 0 : 1]); s = p.s + 4.6; } }
      vehicles(Math.min(sMax, s1 + 12), M === 'C' ? 2 : 3, -sd, 5.5, 0);
      for (const side of [-1, 1]) for (let k = 0; k < 3; k++) trafficCone(pt(Math.min(sMax, s1 + 8 + k * 2.4), side, 0.35));
    }
    ctx.out.ujarrasDan = dan.last = { moznost: M, obj: nObj, staff: nStaff, fans: nFan };   // (read by the tests and tools/obremenitev.mjs's notes)
  };
  dan.moznost = 'A';
  World.ext.ujarrasDan = dan;
})();
