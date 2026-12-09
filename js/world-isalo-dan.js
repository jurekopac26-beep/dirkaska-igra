/* Isalo, Madagaskar: the race day beside the RN7 (World.ext.isaloDan, called by the builder in js/world-isalo.js after its few spectators).
   No photo of a race on this road was found (docs/proge/isalo.md, »Dan dirke«): the look is put together from what the Malagasy reports say
   of their road stages (marquees, raised stands and metal barriers at the start and the finish and on the town stages; on the open road the
   crowd held back by red and white tape on stakes; gendarmes at the closures; white pick-ups and an ambulance) and from the place itself:
   the plain by Ranohira is nearly empty, so a few small groups, not a continuous crowd. Umbrellas against the sun, a stall with a table
   under a cloth, motorbikes left behind the crowd. No lettering, no emblems, no names.
   Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands beyond the barrier line and the
   earth bank (out of the cars' reach, nothing here collides); the spots it takes are pushed into the builder's exclusion, so no tree or
   rock is planted on them. Marshals and gendarmes go into the builder's instanced crowd as staff (shown on every device); the spectators
   are ordinary figures (fewFans keeps them few where the device asks).
   Three looks for the choice on the page Odločitve (docs/vprasanja.md): 'a' (default, the closest to the sources: tape and stakes, metal
   fences only at the start and the finish), 'b' (organised: metal fences at the Queen's bend too, more canopies, camera scaffolds), 'c'
   (sparse: officials and vehicles only, tape at the bend). Until the choice is made, ?isalodan=b or c in the address shows the others.
   Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const look = () => { try { const v = new URLSearchParams(location.search).get('isalodan'); return v === 'b' || v === 'c' ? v : 'a'; } catch (e) { return 'a'; } };

  World.ext.isaloDan = function (K, fn) {
    const R = API.rng(4417), { scen, CR, sStart, sFin, dFin, excluded, exclPush, naSR } = K, gy = fn.gy, near = fn.near, slope = fn.slope;
    const MOZ = look(), sMax = (K.N - 3) * T.ds, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], RED = [0.84, 0.12, 0.1], STAKE = [0.56, 0.42, 0.28], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.22, 0.22, 0.24];
    const HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08], GEND = [0.36, 0.44, 0.56];   // hi-vis vests; the gendarmes' blue-grey
    const TENTS = [[0.92, 0.92, 0.9], [0.24, 0.44, 0.74], [0.92, 0.92, 0.9], [0.78, 0.22, 0.16]];   // marquees: white or blue mostly
    const UMB = [[0.86, 0.2, 0.16], [0.2, 0.42, 0.78], [0.95, 0.78, 0.18], [0.92, 0.92, 0.9], [0.2, 0.56, 0.36]];
    const SHIRT = [[0.92, 0.9, 0.84], [0.82, 0.3, 0.22], [0.3, 0.46, 0.7], [0.88, 0.74, 0.3], [0.56, 0.62, 0.4], [0.74, 0.5, 0.36], [0.9, 0.56, 0.6], [0.5, 0.66, 0.72]];
    const CARS = [[0.93, 0.93, 0.91], [0.9, 0.9, 0.88], [0.8, 0.8, 0.78], [0.86, 0.8, 0.68]];   // white pick-ups, light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const dS = (s) => s - sStart, atD = (d) => sStart + d;
    // how far beyond the barrier the open ground starts: the white walls at the start and the finish (to bar + 0.5), the earth bank elsewhere (to bar + 2.4)
    const walls = (s) => { const d = dS(s); return d < 140 || (d > dFin - 100 && d < dFin + 60); };
    const ex0 = (s) => (walls(s) ? 1.0 : 2.9);

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => excluded(x, z) || naSR(x, z);   // a rock, the Queen, a banner's mast, a side road's mouth, or ours
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, maxRough) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.5); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const dq = (g, a, b, c, d, col, n, cols) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]], null, cols); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]], null, cols); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, staff) => { if (near(x, z).dd < 1 || hard(x, z)) return false; const o = { col }; if (staff) o.staff = true; if (pose != null) o.pose = pose; return crowdPut(CR, x, gy(x, z), z, fx, fz, o, 1); };
    const fan = (x, z, fx, fz) => man(x, z, fx, fz, pick(SHIRT), R() < 0.1 ? 3 : R() < 0.55 ? 0 : 4, false);
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0, true);
    const gendarme = (p) => man(p.x, p.z, -p.ox, -p.oz, GEND, 0, true);
    // red and white tape on wooden stakes, about a metre high (the stakes every 3 m; a gap where a stake would stand on rock or in a side road)
    const tape = (sa, sb, side, ex) => { let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3, k++) { const p = pt(s, side, ex); if (near(p.x, p.z).dd < ex - 0.6 || hard(p.x, p.z)) { a = null; continue; }
        const g = G(p.x, p.z), lean = (R() - 0.5) * 0.05; box(g, p.x, p.y - 0.15, p.z, 0.06, 1.2 + lean, 0.06, p.rot + R(), STAKE, null, true);
        if (a) { const c = k % 2 ? RED : WHITE, h = 0.95; dq(g, [a.x, a.y + h - 0.06, a.z], [p.x, p.y + h - 0.06, p.z], [p.x, p.y + h + 0.06, p.z], [a.x, a.y + h + 0.06, a.z], c, [p.ox, p.oz]);
          dq(g, [a.x, a.y + h - 0.36, a.z], [p.x, p.y + h - 0.36, p.z], [p.x, p.y + h - 0.29, p.z], [a.x, a.y + h - 0.29, a.z], k % 2 ? WHITE : RED, [p.ox, p.oz]); }
        a = p; CR.avoid(p.x, p.z, 0.4); }
    };
    const steelFence = (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
      CR.avoid(p.x, p.z, 1.3);
    };
    const steelRow = (sa, sb, side, ex) => { for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (near(p.x, p.z).dd >= ex - 0.5 && !hard(p.x, p.z)) steelFence(p); } };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, HIO, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, HIO, HIO, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (near(p.x, p.z).dd >= ex - 0.5 && !hard(p.x, p.z)) trafficCone(p); } };
    const canopy = (p, col) => {   // 3 m x 3 m marquee in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
      CR.block(p.x, p.z, 3.2, 3.2, p.rot);
    };
    const table = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 0.8); box(g, p.x, y + 0.72, p.z, 1.6, 0.06, 0.75, rot, [0.6, 0.46, 0.32], null, true);
      for (const [u, v] of [[-0.7, -0.3], [0.7, -0.3], [0.7, 0.3], [-0.7, 0.3]]) box(g, p.x + u * Math.cos(rot) - v * Math.sin(rot), y, p.z + u * Math.sin(rot) + v * Math.cos(rot), 0.05, 0.74 + p.y - y, 0.05, rot, [0.5, 0.38, 0.26], null, true); };
    const stall = (p) => {   // a roadside stall: a table under a cloth on four poles, baskets on it
      const g = G(p.x, p.z), rot = p.rot, c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 1.2), cl = pick([[0.86, 0.6, 0.24], [0.3, 0.5, 0.66], [0.78, 0.3, 0.2]]);
      table(p, rot);
      for (const [u, v] of [[-1.1, -0.8], [1.1, -0.8], [1.1, 0.8], [-1.1, 0.8]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.05, 2.05 + p.y - y, 0.05, rot, STAKE, null, true);
      box(g, p.x, p.y + 2.0, p.z, 2.4, 0.04, 1.8, rot, cl, null, false);
      for (let k = -1; k <= 1; k++) cyl(g, p.x + c * k * 0.5, p.y + 0.75, p.z + s * k * 0.5, 0.2, 0.16, 6, [0.7, 0.56, 0.32], k ? [0.9, 0.62, 0.16] : [0.5, 0.66, 0.24], 0.16);
      CR.block(p.x, p.z, 2.4, 1.8, rot);
    };
    const umbrella = (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.04, 2.05, 0.04, 0, POLE, null, true); cone(g, p.x, p.y + 1.82, p.z, 1.1, 0.34, 8, col, lite(col, 1.12), 0); CR.avoid(p.x, p.z, 0.25); };
    const motorbike = (p, rot) => {   // a small motorbike on its stand, light paint
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = p.y, col = pick([[0.8, 0.2, 0.16], [0.84, 0.84, 0.82], [0.3, 0.46, 0.72]]);
      for (const d of [-0.62, 0.62]) cyl(g, p.x + c * d, y, p.z + s * d, 0.3, 0.08, 8, DARK, DARK, 0.3);   // (the wheels, flat discs standing on the ground as a sketch)
      box(g, p.x, y + 0.32, p.z, 1.3, 0.28, 0.26, rot, col, null, true); box(g, p.x - c * 0.2, y + 0.6, p.z - s * 0.2, 0.62, 0.12, 0.28, rot, DARK, null, true);
      box(g, p.x + c * 0.58, y + 0.55, p.z + s * 0.58, 0.08, 0.5, 0.08, rot, POLE, null, true); box(g, p.x + c * 0.58, y + 1.02, p.z + s * 0.58, 0.06, 0.05, 0.66, rot, POLE, null, true);
    };
    const car = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const pickup = (p, rot) => car(p, rot, pick(CARS), R() < 0.7 ? 5 : 3);
    const ambulance = (p, rot) => {   // a white ambulance: a red band, a light bar
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.94, 0.94, 0.92], 4);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); box(g, p.x, y + 0.82, p.z, 4.52, 0.18, 1.94, rot, RED, null, true);
    };
    const scaffold = (p) => {   // a camera scaffold: a 3 m deck with a rail, the camera on its stand, its operator
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, H = 3 + p.y - y;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, [0.56, 0.47, 0.34], null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, DARK, null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.3, 0.31, 0.34], null, true);
      crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1);
    };

    /* ---- groups ---- */
    // a small group behind the tape (or the fence) at 'ex', facing the road; a few under umbrellas
    const group = (sa, sb, side, ex, dens) => { let n = 0;
      for (let s = sa; s < sb; s += 1.1) for (let r = 0; r < 2; r++) { if (R() > dens - r * 0.18) continue;
        const p = pt(s + (R() - 0.5) * 0.5, side, ex + 0.7 + r * 1.0 + (R() - 0.5) * 0.3); if (taken(p.x, p.z, 0.3) || slope(p.x, p.z) > 0.7) continue; if (fan(p.x, p.z, -p.ox, -p.oz)) n++; }
      for (let s = sa + 4; s < sb - 2; s += 9 + R() * 6) { if (R() < 0.45) continue; const p = pt(s, side, ex + 2.4 + R() * 0.8); if (free(p, 1.2, ex + 1.5, 1.2)) { claim(p, 1.1); umbrella(p, pick(UMB)); } }
      return n; };
    const vehicles = (sa, n, side, ex, amb) => { let m = 0;
      for (let s = sa, k = 0; k < n * 4 && m < n; k++, s += 6.4) { const p = pt(s, side, ex); if (!free(p, 2.4, ex - 1, 0.9)) continue; claim(p, 2.4);
        const rot = p.rot + (R() < 0.3 ? PI : 0); if (amb === m) ambulance(p, rot); else pickup(p, rot); m++; }
      return m; };
    const bikes = (sa, sb, side, ex, n) => { for (let k = 0, m = 0; k < n * 4 && m < n; k++) { const p = pt(sa + R() * (sb - sa), side, ex + R() * 2); if (!free(p, 1, ex - 1, 0.6)) continue; claim(p, 0.9); motorbike(p, p.rot + PI / 2 + (R() - 0.5) * 0.6); m++; } };
    // the closure at a side road: a gendarme and a marshal, cones across the mouth's edge
    const closure = (s, side) => { const ex = ex0(s) + 0.4; conesRow(s - 4, 3, side, ex, 4); gendarme(pt(s + 7, side, ex + 0.6)); marshal(pt(s + 9, side, ex + 0.9), 0); };

    let nFans = 0;
    const tapeLook = MOZ !== 'c';

    /* ---- the start: the metal fences along the walls' crowd, two marquees and the officials' vehicles behind, marshals at the line ---- */
    {
      const s0 = sStart;
      for (const side of [-1, 1]) {
        if (MOZ !== 'c') steelRow(s0 + 14, s0 + 56, side, 1.6);
        conesRow(s0 - 12, 4, side, 0.6, 3);
      }
      const sd = R() < 0.5 ? 1 : -1;
      for (let k = 0, s = s0 + 60; k < (MOZ === 'b' ? 4 : 2); k++) { const p = spot(s, s + 14, sd, [4.5, 6.5, 8.5], 2.3, 3.2, 0.8); if (p) { canopy(p, TENTS[k % TENTS.length]); s = p.s + 4.6; } }
      if (MOZ !== 'c') { const t = spot(s0 + 30, s0 + 56, sd, [3.2, 4.4], 1.2, 2.5, 0.6); if (t) table(t, t.rot); }
      vehicles(s0 + 64, 3, -sd, 4.2, 1);
      for (let k = 0; k < 3; k++) marshal(pt(s0 + 6 + k * 4, sd, 1.4), k);
      gendarme(pt(s0 + 24, -sd, 1.5)); gendarme(pt(s0 + 26, -sd, 1.9));
      if (MOZ === 'b') { const sc = spot(s0 + 90, s0 + 130, -sd, [4.5, 6.5, 8.5], 1.6, 3, 1.2); if (sc) scaffold(sc); }
    }

    /* ---- the plain: a few small groups behind tape where the road can be seen (on the rises, at the gully, at the top of the climb) ---- */
    if (MOZ !== 'c') {
      const pts = MOZ === 'b' ? [[330, 1], [460, -1], [1000, 1], [1200, -1], [1450, 1], [2600, -1], [3300, 1], [4000, -1]] : [[460, -1], [1200, 1], [2600, -1], [3500, 1]];
      for (const [d, side0] of pts) { if (d > dFin - 160) continue;
        const s = atD(d), side = near(pt(s, side0, 4).x, pt(s, side0, 4).z).dd < 3 ? -side0 : side0, ex = ex0(s) + 0.3, len = MOZ === 'b' ? 46 : 30;
        tape(s - len / 2, s + len / 2, side, ex); nFans += group(s - len / 2 + 2, s + len / 2 - 2, side, ex, MOZ === 'b' ? 0.42 : 0.32);
        bikes(s - len / 2, s + len / 2, side, ex + 5, MOZ === 'b' ? 3 : 2); marshal(pt(s + len / 2 + 3, side, ex + 0.4), d & 1);
      }
    }

    /* ---- the side roads: closed, a gendarme at each ---- */
    for (const d of [700, 3778]) if (d < dFin - 120) closure(atD(d) + 14, 1), closure(atD(d) + 14, -1);

    /* ---- the Queen's bend (the only sharp one, 1916–1938 m): tape round its outside, marshals before and after it, a group by the rock
       (the builder's own crowd stands there already: few more) ---- */
    {
      const sm = atD(1927), a = pt(sm - 22, 1, 0), b = pt(sm + 22, 1, 0), q = crAt(sm), mx = (a.x + b.x) / 2 - q.px, mz = (a.z + b.z) / 2 - q.pz;
      const out = mx * q.nx + mz * q.nz > 0 ? -1 : 1, ex = ex0(sm) + 0.4;
      if (MOZ === 'b') { steelRow(sm - 30, sm + 30, out, ex); steelRow(sm - 26, sm + 20, -out, ex); }
      else { tape(sm - 36, sm + 36, out, ex); if (MOZ === 'a') tape(sm - 30, sm + 18, -out, ex); }
      if (MOZ !== 'c') { nFans += group(sm - 30, sm + 30, out, ex, MOZ === 'b' ? 0.45 : 0.32); bikes(sm - 40, sm + 40, out, ex + 6, 2); }
      marshal(pt(sm - 48, out, ex + 0.3), 0); marshal(pt(sm + 44, out, ex + 0.3), 1); gendarme(pt(sm + 47, out, ex + 0.6));
      const st = MOZ === 'c' ? null : spot(sm + 40, sm + 80, out, [ex + 3.5, ex + 5], 1.4, ex + 2, 0.6); if (st) { stall(st); man(st.x - st.ox * 1.3, st.z - st.oz * 1.3, st.ox, st.oz, pick(SHIRT), 0, false); }
      if (MOZ === 'b') { const sc = spot(sm - 60, sm - 20, out, [ex + 4, ex + 6], 1.6, ex + 2, 1.2); if (sc) scaffold(sc); }
    }

    /* ---- the finish: fences by the line's walls, marshals behind it, the ambulance and the vehicles, a marquee, a stall ---- */
    {
      const s1 = sFin, sd = R() < 0.5 ? 1 : -1, sEnd = Math.min(sMax - 4, s1 + 58);
      for (const side of [-1, 1]) { if (MOZ !== 'c') steelRow(s1 + 14, Math.min(sEnd, s1 + 48), side, 1.6); conesRow(s1 + 4, 3, side, 0.6, 3); }
      for (let k = 0; k < 4; k++) marshal(pt(Math.min(sEnd, s1 + 10 + k * 2.2), -sd, 1.4 + (k % 2) * 0.8), k);
      gendarme(pt(Math.min(sEnd, s1 + 20), sd, 1.5));
      const p = spot(s1 - 70, s1 - 30, sd, [4.5, 6.5, 8.5], 2.3, 3.2, 0.8); if (p) canopy(p, TENTS[1]);
      if (MOZ === 'b') { const p2 = spot(s1 - 60, s1 - 20, -sd, [4.5, 6.5, 8.5], 2.3, 3.2, 0.8); if (p2) canopy(p2, TENTS[0]); }
      vehicles(s1 - 80, 3, sd, 4.2, 0);
      if (MOZ !== 'c') { const st = spot(s1 - 50, s1 - 20, -sd, [3.6, 5], 1.4, 2.6, 0.6); if (st) stall(st); bikes(s1 - 60, s1 - 25, -sd, 4, 2); }
      if (MOZ === 'b') { const sc = spot(s1 - 30, s1 - 6, -sd, [5.5, 7.5], 1.6, 3, 1.2); if (sc) scaffold(sc); }
    }
    return { look: MOZ, fans: nFans, spots: mine.length };
  };
})();
