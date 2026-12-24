/* Aguascalientes, the race day round the oval (World.ext.aguascalientesDan, called by agBuild in js/world-aguascalientes.js after its stands,
   towers, tunnel and halls; this track only). As on a race day at a Mexican oval: the teams' haulers in the infield paddock behind the pit
   fence, their backs to the pits, an awning and a canopy beside each, a crew member or two; the safety cars parked in the infield (a white
   ambulance with a red band, a red fire engine, an orange civil-protection pick-up, each with its light bar) by the pit exit and at the
   far end; the infield road course shut where it meets the oval (a row of water-filled barriers, cones); on the outside between the
   open stand and the main grandstand and past its end the food canopies, portable toilets and steel crowd fences; marshals in hi-vis
   behind the inner wall at the four corners. No lettering, no emblems, no names. Everything is static scenery in the builder's chunks
   (no new material, no new draw call) and stands at or beyond the barrier line, off the pads and the landmarks (excluded): out of the
   cars' reach, nothing here collides. The people go into the builder's instanced crowd as staff. Own random stream.
   AG_DAN: 1 all of it (the default: option 1, chosen on the decision page 14. 12.), 2 only the safety cars, the closures and the marshals (B, 9. 12.), 0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, parkedCar, cone, cyl, crowdPut, nrNear, rng } = API;
  const AG_DAN = 1;

  World.ext.aguascalientesDan = function (K) {
    if (!AG_DAN) return;
    const { T, def, atSf, sAt, nrGround: gy, scen, exclPush, excluded, CR, crowdPts } = K, R = rng(1859), PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.2, 0.21, 0.23];
    const GLASS = [0.26, 0.32, 0.38], RED = [0.84, 0.12, 0.1], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08], LBLUE = [0.3, 0.45, 0.9];
    const HAUL = [[0.93, 0.93, 0.9], [0.74, 0.76, 0.78], [0.62, 0.74, 0.86], [0.86, 0.82, 0.7], [0.8, 0.84, 0.82], [0.9, 0.88, 0.84], [0.7, 0.78, 0.9]];   // haulers: light paint only
    const TENT = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.2, 0.55, 0.36], [0.92, 0.74, 0.2], [0.04, 0.42, 0.28]];                 // canopies: one colour each
    const CREW = [[0.9, 0.9, 0.9], [0.2, 0.4, 0.75], [0.8, 0.22, 0.18], [0.25, 0.55, 0.4], [0.92, 0.72, 0.2]];
    const WCOL = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5], [0.56, 0.6, 0.64]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z), L = T.len, PSD = -1;   // (the pits and the infield on the left: def.pit[0] < 0)

    // a place at d metres after the start line, o metres from the centre line (+ right, the outside here): position, ground, the frame there
    const at = (d, o) => { const s = sAt(d), [x, z, , i] = atSf(s, o); return { x, z, y: gy(x, z), i, s, tx: T.tx[i], tz: T.tz[i], nx: T.nx[i], nz: T.nz[i], rot: Math.atan2(T.tz[i], T.tx[i]) }; };
    const bar = (d, side) => { const i = T.idx(sAt(d)); return side > 0 ? T.br[i] : T.bl[i]; };   // the barrier's offset on a side
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const clear = (x, z, r) => !excluded(x, z) && nrNear(x, z).dd > r + 1.5 && !taken(x, z, r);
    const keep = (x, z, r) => { mine.push([x, z, r]); exclPush(x, z, r + 1); CR.exclAdd(x, z, r); };   // (no trees or crowds of the shared builder over it)
    const lowY = (x, z, r) => Math.min(gy(x, z), gy(x + r, z), gy(x - r, z), gy(x, z + r), gy(x, z - r));
    // a rigid thing at (x, z) turned to rot: local (u along, v across) -> world
    const frame = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return (u, v) => [x + u * c - v * s, z + u * s + v * c]; };
    // its footprint (length l, width w) free? sampled along its length
    const fits = (x, z, rot, l, w) => { const F = frame(x, z, rot), r = w / 2 + 0.5; for (let u = -l / 2; u <= l / 2 + 0.01; u += Math.max(1, l / 4)) { const [px, pz] = F(u, 0); if (!clear(px, pz, r)) return false; } return true; };
    const claim = (x, z, rot, l, w) => { const F = frame(x, z, rot); for (let u = -l / 2; u <= l / 2 + 0.01; u += Math.max(1, l / 4)) { const [px, pz] = F(u, 0); keep(px, pz, w / 2 + 0.5); } };
    const staff = (x, z, fx, fz, col, pose) => crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose == null ? 0 : pose }, 1);

    /* ---- the pieces ---- */
    const lightBar = (g, x, y, z, rot, w) => { box(g, x, y, z, 0.24, 0.12, w, rot, [0.9, 0.9, 0.92], RED, true); const F = frame(x, z, rot), [bx, bz] = F(0, w * 0.3); box(g, bx, y + 0.01, bz, 0.22, 0.12, w * 0.32, rot, LBLUE, LBLUE, true); };
    // a team's hauler: a box trailer on its tandem axles, the tractor's cab ahead of it; front +u along rot, (x, z) the middle
    const hauler = (x, z, rot, col) => {
      const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 3) + 0.02, cab = lite(col, 1.04), side = lite(col, 0.9);
      { const [cx, cz] = F(-1.6, 0); box(g, cx, y + 1.15, cz, 13.6, 2.95, 2.55, rot, side, col); }   // the trailer
      { const [cx, cz] = F(-1.6, 0); box(g, cx, y + 1.0, cz, 13.4, 0.16, 2.5, rot, lite(col, 0.75), null, true); }   // its chassis rail
      for (const u of [-7.3, -6.1, 3.6, 5.3]) { const [wx, wz] = F(u, 0); box(g, wx, y, wz, 1.0, 1.0, 2.5, rot, DARK, DARK, true); }   // the wheels
      { const [cx, cz] = F(5.6, 0); box(g, cx, y + 0.55, cz, 3.0, 1.0, 2.5, rot, lite(col, 0.8), null, true); }   // the tractor's frame under the trailer's nose
      { const [cx, cz] = F(7.0, 0); box(g, cx, y + 0.95, cz, 2.3, 2.6, 2.5, rot, cab, lite(cab, 1.05)); box(g, cx + Math.cos(rot) * 1.16, y + 2.15, cz + Math.sin(rot) * 1.16, 0.06, 1.05, 2.2, rot, GLASS, null, true); }   // the cab, its windscreen
      { const [cx, cz] = F(8.4, 0); box(g, cx, y + 0.6, cz, 0.6, 1.0, 2.45, rot, lite(col, 0.85), null, true); }   // the bonnet's nose
    };
    // the hauler's awning: a flat roof off its side on two poles, v on the side
    const awning = (x, z, rot, v) => { const g = G(x, z), F = frame(x, z, rot), y = gy(x, z), s = Math.sign(v);
      { const [ax, az] = F(-2, v); box(g, ax, y + 3.3, az, 9.5, 0.1, 3.2, rot, WHITE, WHITE); }
      for (const u of [-6.6, 2.6]) { const [px, pz] = F(u, v + s * 1.5); box(g, px, y - 0.05, pz, 0.06, 3.4, 0.06, rot, POLE, null, true); } };
    const canopy = (x, z, rot, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 1.5) - 0.03, top = gy(x, z);
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) { const [px, pz] = F(u, v); box(g, px, y, pz, 0.06, 2.15 + top - y, 0.06, rot, POLE, null, true); }
      box(g, x, top + 2.08, z, 3.06, 0.3, 3.06, rot, col, null, true); cone(g, x, top + 2.38, z, 2.16, 0.85, 4, col, lite(col, 1.12), rot + PI / 4);
    };
    const toilet = (x, z, rot, col) => { const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 0.6) - 0.03, t = gy(x, z);   // a portable toilet, its door at +u
      box(g, x, y, z, 1.15, 2.2 + t - y, 1.15, rot, col, null, true); box(g, x, t + 2.2, z, 1.26, 0.1, 1.26, rot, WHITE, null, true);
      const [dx, dz] = F(0.58, 0); box(g, dx, t + 0.12, dz, 0.04, 1.85, 0.72, rot, lite(col, 1.25), null, true); };
    const steelFence = (x, z, rot) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(x, z), F = frame(x, z, rot), y = gy(x, z) - 0.03;
      box(g, x, y + 1.05, z, 2.5, 0.05, 0.05, rot, STEEL, null, true); box(g, x, y + 0.18, z, 2.5, 0.05, 0.05, rot, STEEL, null, true);
      for (const u of [-1.22, 1.22]) { const [px, pz] = F(u, 0); box(g, px, y, pz, 0.05, 1.1, 0.05, rot, STEEL, null, true); const [fx, fz] = F(u * 0.8, 0); box(g, fx, y, fz, 0.06, 0.05, 0.6, rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const [px, pz] = F(k * 0.3, 0); box(g, px, y + 0.2, pz, 0.03, 0.86, 0.03, rot, STEEL, null, true); }
    };
    const waterBarrier = (x, z, rot, k) => { const g = G(x, z), c = k % 2 ? WHITE : ORANGE, y = lowY(x, z, 0.9) - 0.03, t = gy(x, z);   // water-filled, orange and white in turn
      box(g, x, y, z, 1.96, 0.55 + t - y, 0.5, rot, c, null, true); box(g, x, t + 0.5, z, 1.96, 0.3, 0.3, rot, c, lite(c, 1.05), true); };
    const trafficCone = (x, z) => { const g = G(x, z), y = gy(x, z); box(g, x, y, z, 0.36, 0.04, 0.36, 0, ORANGE, null, true); cone(g, x, y + 0.03, z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, x, y + 0.3, z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const ambulance = (x, z, rot) => { const g = G(x, z), y = lowY(x, z, 2.4) + 0.02, F = frame(x, z, rot);   // white, a red band, the light bar
      parkedCar(g, x, y, z, rot, WHITE, 4); box(g, x, y + 0.95, z, 4.62, 0.2, 1.84, rot, RED, null, true); const [lx, lz] = F(1.2, 0); lightBar(g, lx, y + 1.95, lz, rot, 1.3); };
    const fireTruck = (x, z, rot) => { const g = G(x, z), y = lowY(x, z, 3.5) + 0.02, F = frame(x, z, rot);   // red, the lockers' silver doors, a white band, the light bar
      for (const u of [-2.4, -1.1, 2.6]) { const [wx, wz] = F(u, 0); box(g, wx, y, wz, 1.05, 1.05, 2.45, rot, DARK, DARK, true); }
      { const [bx, bz] = F(-1.1, 0); box(g, bx, y + 0.75, bz, 5.2, 2.35, 2.5, rot, RED, lite(RED, 1.1)); box(g, bx, y + 1.0, bz, 4.6, 1.4, 2.54, rot, [0.72, 0.74, 0.76], null, true); box(g, bx, y + 2.4, bz, 5.0, 0.18, 2.52, rot, WHITE, null, true); }
      { const [cx, cz] = F(2.75, 0); box(g, cx, y + 0.75, cz, 2.4, 2.25, 2.5, rot, RED, lite(RED, 1.1)); const [wx, wz] = F(3.96, 0); box(g, wx, y + 1.8, wz, 0.06, 0.95, 2.2, rot, GLASS, null, true);
        const [lx, lz] = F(2.6, 0); lightBar(g, lx, y + 3.0, lz, rot, 2.0); }
    };
    const civil = (x, z, rot) => { const g = G(x, z), y = lowY(x, z, 2.4) + 0.02, F = frame(x, z, rot), [lx, lz] = F(0.35, 0);   // the civil protection's orange pick-up, its light bar
      parkedCar(g, x, y, z, rot, [0.95, 0.5, 0.12], 5); box(g, lx, y + 1.62, lz, 0.24, 0.12, 1.3, rot, [0.9, 0.9, 0.92], ORANGE, true); };

    const full = AG_DAN === 1;
    let people = 0;

    /* ---- the infield paddock: a hauler per crew behind the pit fence, backs to the pits ---- */
    if (full && def.pit) {
      const [q0, q1] = def.pitRow || [-110, 10];
      for (let d = q0 - 70, k = 0; d <= q1 + 110; d += 17, k++) {
        const fence = bar(d, PSD) + 18;   // (the pit fence: js/world-rbring.js, LK.pitFence)
        for (const back of [fence + 14, fence + 18, fence + 22]) {
          const p0 = at(d, PSD * back), p1 = at(d, PSD * (back + 17)), mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, rot = Math.atan2(p1.z - p0.z, p1.x - p0.x);
          if (!fits(mx, mz, rot, 18, 2.8)) continue;
          const v = 3.1 * (k % 2 ? 1 : -1), F = frame(mx, mz, rot), [ax, az] = F(-2, v * 1.1);
          if (!clear(ax, az, 1.6)) continue;
          claim(mx, mz, rot, 18, 2.8); keep(ax, az, 1.8);
          hauler(mx, mz, rot, HAUL[k % HAUL.length]); awning(mx, mz, rot, v);
          const [cx, cz] = F(-9.5, v * 1.3); if (clear(cx, cz, 1.8)) { keep(cx, cz, 1.8); canopy(cx, cz, rot, TENT[k % TENT.length]); }
          const tc = CREW[k % CREW.length];
          { const [px, pz] = F(-3 + R() * 2, v * 1.2); if (staff(px, pz, -Math.cos(rot), -Math.sin(rot), tc, 0)) people++; }
          if (R() < 0.5) { const [px, pz] = F(-8.5, v * 0.7); if (staff(px, pz, Math.sin(rot) * -Math.sign(v), Math.cos(rot) * Math.sign(v), tc, 3)) people++; }
          crowdPts.push(mx, mz, 0.2);
          break;
        }
      }
    }

    /* ---- the safety cars: by the pit exit, in the infield, and at the far end inside Turn 3 ---- */
    const park = (d0, d1, offs, list) => {   // the vehicles in a row along the track at the first free offset, heading with the traffic
      for (const o of offs) { const a = at(d0, PSD * o), b = at(d1, PSD * o); if (!a || !b) continue;
        const rot = Math.atan2(b.z - a.z, b.x - a.x), n = list.length, pts = [];
        for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; if (!fits(x, z, rot, 7.5, 2.6)) { pts.length = 0; break; } pts.push([x, z]); }
        if (pts.length !== n) continue;
        pts.forEach(([x, z], j) => { claim(x, z, rot, 7.5, 2.6); list[j](x, z, rot); });
        const [x, z] = pts[0], c = Math.cos(rot), s = Math.sin(rot);
        for (const [u, v, col] of [[-4.5, 1.8, HIO], [-4.8, -1.6, WHITE]]) if (staff(x + u * c - v * s, z + u * s + v * c, -PSD * T.nx[T.idx(sAt(d0))], -PSD * T.nz[T.idx(sAt(d0))], col, 0)) people++;
        return true; }
      return false;
    };
    park(185, 215, [32, 38, 44, 50, 58], [ambulance, fireTruck, civil]);   // past the pit exit, inside the run to Turn 1
    park(870, 890, [26, 32, 38, 46], [ambulance, civil]);                   // inside Turn 3, the far end

    /* ---- the infield road course shut where it meets the oval: water barriers across it, cones before them ---- */
    for (const [ov, p] of (def.pads || [])) {
      if (ov) continue;
      for (const end of [0, 1]) {
        const n = p.length / 2, idx = (j) => end ? n - 1 - j : j, X = (j) => p[idx(j) * 2], Z = (j) => p[idx(j) * 2 + 1];
        const n0 = nrNear(X(0), Z(0)), e = n0.i, lat = n0.lat;
        if (e < 0 || Math.abs(lat) > T.bl[e] + 14) continue;   // (this end does not meet the oval)
        // walk in along the pad until it is 5 m past the inner wall
        let x = X(0), z = Z(0), dx = 0, dz = 0, ok = false;
        for (let j = 0, walked = 0; j + 1 < n && walked < 40; j++) {
          const ax = X(j), az = Z(j), bx = X(j + 1), bz = Z(j + 1), l = Math.hypot(bx - ax, bz - az) || 1;
          for (let t = 0; t <= l; t += 1, walked += 1) { x = ax + (bx - ax) * t / l; z = az + (bz - az) * t / l; dx = (bx - ax) / l; dz = (bz - az) / l;
            const nn = nrNear(x, z), i = nn.i, la = nn.lat; if (i >= 0 && Math.abs(la) > (la > 0 ? T.br[i] : T.bl[i]) + 5) { ok = true; break; } }
          if (ok) break;
        }
        if (!ok || taken(x, z, 4)) continue;
        const hw = 5, rot = Math.atan2(dx, -dz);   // (across the pad)
        for (let k = 0, u = -hw + 0.98; u < hw; u += 1.98, k++) { const bx = x - dz * u, bz = z + dx * u; waterBarrier(bx, bz, rot, k); }
        for (const u of [-2.5, 0, 2.5]) trafficCone(x + dx * 3 - dz * u, z + dz * 3 + dx * u);
        mine.push([x, z, hw + 1]);
      }
    }

    /* ---- the outside: food canopies, toilets and a steel crowd fence between the open stand and the grandstand, and past the grandstand's end ---- */
    if (full) {
      const yard = (d0, d1, oF) => {   // a fence along the track at oF, the canopies behind it, a row of toilets at the far end
        let nC = 0;
        for (let d = d0; d <= d1; d += 2.56) { const p = at(d, oF); if (clear(p.x, p.z, 1.4)) { keep(p.x, p.z, 1.3); steelFence(p.x, p.z, p.rot); } }
        for (let d = d0 + 2, k = 0; d <= d1 - 2; d += 4.2, k++) { const p = at(d, oF + 4.5); if (!clear(p.x, p.z, 2)) continue; keep(p.x, p.z, 2); canopy(p.x, p.z, p.rot, pick(TENT)); nC++;
          if (R() < 0.6 && staff(p.x + p.nx * 0.6, p.z + p.nz * 0.6, -p.nx, -p.nz, pick(CREW), 0)) people++; }
        for (let d = d1 + 3, k = 0; k < 4; d += 1.4, k++) { const p = at(d, oF + 4.5); if (!clear(p.x, p.z, 0.8)) continue; keep(p.x, p.z, 0.8); toilet(p.x, p.z, Math.atan2(-p.nz, -p.nx), WCOL[k % 2 ? 0 : 1]); }
        if (nC) { const c = at((d0 + d1) / 2, oF + 4); crowdPts.push(c.x, c.z, 0.4); }
      };
      yard(1253 - L, 1271 - L, 16);   // between the open stand and the grandstand
      yard(240, 262, 18);             // past the grandstand's end
    }

    /* ---- marshals in hi-vis behind the inner wall at the corners, and at the pit's ends ---- */
    {
      let k = 0;
      for (const [tx, tz] of (def.turns || [])) {
        const i = nrNear(tx, tz).i; if (i < 0) continue; const d = ((i * T.ds - sAt(0)) % L + L) % L, p = at(d, PSD * (bar(d, PSD) + 2.6));
        if (!excluded(p.x, p.z) && staff(p.x, p.z, -PSD * p.nx, -PSD * p.nz, k++ % 2 ? HIO : HIY, 0)) people++;
      }
      for (const d of [def.pit ? def.pit[1] - 10 : null, def.pit ? def.pit[2] + 12 : null]) { if (d == null) continue;
        const p = at(d, PSD * (bar(d, PSD) + 2.6)); if (!excluded(p.x, p.z) && staff(p.x, p.z, -PSD * p.nx, -PSD * p.nz, HIY, 0)) people++; }
    }
    return people;
  };
})();
