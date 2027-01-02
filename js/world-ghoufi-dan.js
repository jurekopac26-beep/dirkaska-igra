/* Ghoufi, the race day beside the road (World.ext.ghoufiDan, called by the track's own builder js/world-ghoufi.js at the end of its extra(),
   before the scenery's chunks are drawn and the crowd is finished). Only this track: its own random stream, its own places (the start on the tourist road
   235 m past its turning off the RN 31, the viewpoint, the lay-bys, the finish). The road closed for a race as roads are closed in Algeria
   (docs/proge/ghoufi-dan-dirke.md): a patrol car of the gendarmerie (light, a green band) and concrete blocks at both ends (the road ends at both: the RN 31
   behind the start, the dead end past the finish), red-and-white tape on thin posts where people stand, marshals in orange vests with a fire extinguisher at their posts, an ambulance of
   the civil protection at the start, at the viewpoint and at the finish, a few one-colour canopies for the timekeepers. No lettering, no emblems,
   as few spectators as possible (the builder's own start, finish and bends keep theirs). Everything is static scenery in the builder's chunks
   (no new material, no new draw call) and stands beyond the barrier line: out of the cars' reach, nothing here collides. The people go into
   the builder's instanced crowd as staff.
   Three options (docs/vprasanja.md, dd-ghoufi): A modest (the closures, the marshals' posts, the ambulances), B middle (A, the tape, a marshal
   at every bend, the canopies at the start and the finish), C full (B, more canopies, toilets, the crews' cars, a few
   spectators at the viewpoint). GD_DEF is the user's choice (23. 12. 2026: C, before it B); ?dan=A|B|C shows one for the pictures, ?dan=0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrGround, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const GD_ON = true, GD_DEF = 'C';
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return GD_ON ? GD_DEF : null;
  };

  World.ext.ghoufiDan = function (ctx) {
    const O = option(); World.ext.ghoufiDan.last = { option: O, people: 0, things: 0 }; if (!O) return 0;
    const B = O !== 'A', C = O === 'C', R = rng(31031), { scen, CR, excluded, exclPush, pulls } = ctx, PI = Math.PI;
    const sStart = T.startS, sFin = T.finishS != null ? T.finishS : T.len - 40, sMax = (T.N - 3) * T.ds, gy = vrGround, near = (x, z) => vrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.13, 0.11], CONC = [0.74, 0.71, 0.64], POLE = [0.56, 0.56, 0.58];
    const HIO = [1, 0.5, 0.08], HIY = [0.95, 0.86, 0.12], GEND = [0.2, 0.42, 0.3], GEND2 = [0.88, 0.88, 0.86], PCIV = [0.86, 0.2, 0.14];
    const TENTS = [[0.92, 0.92, 0.9], [0.16, 0.32, 0.66], [0.94, 0.66, 0.12]];   // canopies: one colour each
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.84, 0.8, 0.68], [0.86, 0.84, 0.8], [0.8, 0.62, 0.5]];   // light paint only
    const FANS = [[0.92, 0.92, 0.9], [0.55, 0.6, 0.66], [0.72, 0.62, 0.48], [0.36, 0.42, 0.56], [0.6, 0.3, 0.26]];   // (plain everyday clothes)
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    let nPeople = 0, nThings = 0;

    // a point 'ex' beyond the barrier line on 'side' at s: the ground, the road's height there (hy), the road's direction and the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), hy: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const own = [];   // own footprints [x, z, r]
    const taken = (x, z, r) => { for (const m of own) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // by the road: off every other leg, off everything the builder put down (the village, the viewpoint, the side roads, the signs, the crowd),
    // on ground near the road's height (not over the canyon's drop, not up the cut)
    const byRoad = (p, dd, tol) => near(p.x, p.z) >= dd && !excluded(p.x, p.z) && Math.abs(p.y - p.hy) < (tol || 1.6);
    const free = (p, r, dd, mr) => byRoad(p, dd, 2.2) && !excluded(p.x + p.ox * r, p.z + p.oz * r) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.7 : mr);
    const claim = (p, r) => { own.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); nThings++; return p; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 2.5) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, staff, pose) => { if (near(x, z) < 0.5) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff, pose: pose || 0 }, 1); if (ok) { nPeople++; own.push([x, z, 0.4]); } return ok; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, k % 3 === 2 ? HIY : HIO, true, 0);
    const fan = (p) => man(p.x, p.z, -p.ox, -p.oz, pick(FANS), false, R() < 0.5 ? 0 : 4);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, POLE, null, true); });   // P11
    // a concrete block (the plain kind at the closures; 'band': the red and white painted one on the edge of the road)
    const block = P11('trdno', (p, band) => { const g = G(p), y = lowY(p, 1) - 0.05;   // P11
      if (!band) { box(g, p.x, y, p.z, 2.0, 0.66, 0.62, p.rot, CONC, lite(CONC, 1.06), true); return; }
      for (let k = 0; k < 4; k++) { const d = (k - 1.5) * 0.5; box(g, p.x + p.tx * d, y, p.z + p.tz * d, 0.5, 0.66, 0.62, p.rot, k % 2 ? RED : WHITE, null, true); } });   // P11
    // red and white tape at ~1 m on thin steel posts every 3 m, broken where a post would stand off the ground, on another leg or on a placed thing
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!byRoad(p, 0.4, 1.3)) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.04, 1.2, 0.04, p.rot, POLE, null, true);   // P11
        if (a) for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, L = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u], c = k % 2 ? WHITE : RED;
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 + p.ox, p.y + 0.95, (a.z + p.z) / 2 + p.oz]);
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 - p.ox, p.y + 0.95, (a.z + p.z) / 2 - p.oz]); }
        });   // P11
        a = p; } };
    const canopy = P11('sotor', (p, col) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // 3 m x 3 m, four legs, a table under it   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.05, 2.12 + p.y - y, 0.05, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.05, p.z, 3.04, 0.26, 3.04, p.rot, col, null, true); cone(g, p.x, p.y + 2.31, p.z, 2.15, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4);
      box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.7, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + c * d, p.y - 0.02, p.z + s * d, 0.05, 0.74, 0.6, p.rot, POLE, null, true); });   // P11
    // the gendarmerie's patrol car (the national roads outside the towns are theirs): light, a green band along its sides, the light bar (blue).
    // (Assumed: no licensed source found gives the livery; docs/proge/ghoufi-dan-dirke.md)
    const gendarme = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, p.x, y, p.z, rot, GEND2, 2, undefined, true); box(g, p.x, y + 0.52, p.z, 4.42, 0.15, 1.83, rot, GEND, null, true);
      box(g, p.x - c * 0.87, y + 1.32, p.z - s * 0.87, 2.3, 0.03, 1.38, rot, GEND2, null, true);   // (the roof light: the stock car's may be black)
      box(g, p.x - c * 0.25, y + 1.34, p.z - s * 0.25, 0.2, 0.11, 1.15, rot, [0.2, 0.36, 0.8], [0.3, 0.5, 1], true); };
    // the ambulance of the civil protection: a white van, a red band, a light bar
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true); const c = Math.cos(rot), s = Math.sin(rot);
      box(g, p.x - c * 0.4, y + 1.83, p.z - s * 0.4, 3.7, 0.03, 1.48, rot, WHITE, null, true);   // (the roof white)
      box(g, p.x, y + 0.82, p.z, 4.62, 0.2, 1.93, rot, PCIV, null, true); box(g, p.x, y + 1.86, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.4, 0.5, 1], true); };
    const toilet = P11('wc_kul', (p, col) => { const g = G(p), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.24, 0.1, 1.24, r, WHITE, null, true); });   // P11
    const along = (p, flip) => p.rot + (flip ? PI : 0);

    /* ---- groups ---- */
    const post = (s, side, k, ext) => { const p = pt(s, side, 1.8); if (!byRoad(p, 1, 1.6) || taken(p.x, p.z, 0.5)) return false; marshal(p, k); if (ext) { const q = pt(s + 1, side, 1.3); if (byRoad(q, 0.6, 1.4) && !taken(q.x, q.z, 0.2)) { extinguisher(q); own.push([q.x, q.z, 0.2]); } } return true; };
    const blocks = (s, n, side, ex, band) => { for (let k = 0; k < n; k++) { const p = pt(s + k * 2.2, side, ex); if (byRoad(p, 0.5, 1.4) && !taken(p.x, p.z, 0.9)) { claim(p, 1); block(p, band); } } };
    const vehicle = (sa, sb, side, kind) => { const p = spot(sa, sb, side, [3.6, 5, 6.5], 2.6, 2.6, 0.9); if (!p) return false;
      if (kind === 'gend') gendarme(p, along(p, R() < 0.5)); else if (kind === 'amb') ambulance(p, along(p, false)); else parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, along(p, R() < 0.4), pick(CARS), kind === 'bus' ? 4 : Math.floor(R() * 6)); return true; };
    const either = (sa, sb, sd, kind) => vehicle(sa, sb, sd, kind) || vehicle(sa, sb, -sd, kind);
    const tents = (sa, sb, side, n, k0) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [5, 6.5, 8], 2.3, 3.2, 0.8); if (!p) return; canopy(p, TENTS[(k0 + k) % TENTS.length]); s = p.s + 4; } };
    const toilets = (sa, sb, side, n) => { const p0 = spot(sa, sb, side, [4, 5.5], 0.8 * n, 2.4, 0.6); if (!p0) return; const c = [0.26, 0.5, 0.72];   // (a row of n, 1.3 m apart)
      for (let k = 0; k < n; k++) { const p = pt(p0.s + (k - (n - 1) / 2) * 1.3, side, p0.ex); if (byRoad(p, 2, 2.2)) toilet(p, c); } };
    const group = (sa, sb, side, n) => { for (let k = 0; k < n * 4 && n > 0; k++) { const p = pt(sa + R() * (sb - sa), side, 2.4 + R() * 2.2); if (!byRoad(p, 1.8, 1.4) || taken(p.x, p.z, 0.5)) continue; if (fan(p)) n--; } };

    // which side of the road is level beside it from sa to sb (the canyon falls away on the other)
    const level = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += Math.abs(p.y - p.hy) + rough(p.x, p.z, 2) + (near(p.x, p.z) < ex * 0.6 ? 6 : 0); b += Math.abs(q.y - q.hy) + rough(q.x, q.z, 2) + (near(q.x, q.z) < ex * 0.6 ? 6 : 0); } return a <= b ? 1 : -1; };
    const at = (name) => { const q = (T.names || []).find(n => n.n === name); return q ? sStart + q.d : null; };

    /* ---- the start (the RN 31's junction 235 m behind it): the road closed behind the grid, the ambulance, the timekeepers' canopies ---- */
    {
      const s0 = sStart, sd = level(s0 + 10, s0 + 70, 5), sb = Math.max(4, s0 - 60);
      blocks(sb, 2, sd, 0.6, false); blocks(sb, 2, -sd, 0.6, false); vehicle(sb + 4, s0 - 20, sd, 'gend') || vehicle(4, s0 - 20, -sd, 'gend');
      either(s0 + 72, s0 + 130, sd, 'amb'); post(s0 + 4, -sd, 0, true); post(s0 + 6, sd, 1, false); post(s0 + 100, -sd, 2, false);
      if (B) { for (const side of [-1, 1]) tape(s0 - 30, s0 + 70, side, 1.0); tents(s0 + 64, s0 + 100, sd, 2, 0); blocks(s0 + 132, 3, -sd, 0.5, true); }
      if (C) { tents(s0 + 64, s0 + 110, -sd, 1, 2); toilets(s0 + 110, s0 + 160, sd, 2); for (let k = 0; k < 3; k++) vehicle(s0 + 140 + k * 10, s0 + 200, sd, 'car'); }
    }

    /* ---- the bends (def.bends: [metres after the start, altitude, 1 right / -1 left, degrees]): a marshal where the road straightens, on the
       level side ---- */
    {
      const BE = (T.def.bends || []).map(b => ({ s: sStart + b[0], dir: b[2], deg: b[3] })).filter(b => b.s > sStart + 60 && b.s < sFin - 40);
      BE.forEach((h, k) => {
        const sa = h.s + (k % 2 ? -34 : 20), sd = level(sa, sa + 16, 2), p = spot(sa, sa + 16, sd, [1.6, 2.4], 0.5, 1, 0.8);
        if (p && (k === 0 || B)) { marshal(p, k); const q = pt(p.s + 1.2, sd, p.ex - 0.5); if (byRoad(q, 0.6, 1.4) && !taken(q.x, q.z, 0.2)) extinguisher(q); if (B) tape(p.s - 9, p.s + 9, sd, 1.0); }
      });
    }

    /* ---- the viewpoint over the village (the Balcon): the ambulance in the lay-by before it, a marshal either side, the tape on the rim's side ---- */
    {
      const s0 = at('Balcon de Ghoufi');
      if (s0 != null) {
        either(s0 - 120, s0 - 50, 1, 'amb'); post(s0 - 40, 1, 0, true); post(s0 + 40, -1, 1, false);
        if (B) { tape(s0 - 30, s0 + 30, level(s0 - 30, s0 + 30, 1.2), 1.2); }
        if (C) { const sd = level(s0 - 70, s0 - 30, 3); tape(s0 - 70, s0 - 34, sd, 1.4); group(s0 - 68, s0 - 36, sd, 6); }
      }
    }

    /* ---- the lay-bys (def.pulls, the builder's level pads): the crews' cars (C) and, at the far one, an ambulance (B) ---- */
    {
      const pk = (pad, kind) => { const i = pad.i, dx = pad.x - T.px[i], dz = pad.z - T.pz[i], sd = dx * T.nx[i] + dz * T.nz[i] > 0 ? 1 : -1, s = i * T.ds;
        return vehicle(s - pad.r * 0.6, s + pad.r * 0.6, sd, kind); };
      (pulls || []).forEach((pad, k) => { if (B && k === 0) pk(pad, 'amb'); if (C) { pk(pad, 'car'); pk(pad, 'car'); } });
    }

    /* ---- the finish: marshals at the line, the ambulance, the road closed beyond the cars' park ---- */
    {
      const s1 = sFin, sd = level(s1 - 40, s1 + 40, 4), e = Math.min(sMax, s1 + 150);
      post(s1 + 6, sd, 0, true); post(s1 + 8, -sd, 1, false); post(s1 - 40, -sd, 2, false);
      either(Math.min(sMax - 30, s1 + 20), e, -sd, 'amb');
      vehicle(Math.max(s1 + 30, sMax - 50), sMax, sd, 'gend') || vehicle(Math.max(s1 + 30, sMax - 50), sMax, -sd, 'gend');
      blocks(Math.min(sMax - 6, s1 + 120), 2, sd, 0.6, false); blocks(Math.min(sMax - 6, s1 + 120), 2, -sd, 0.6, false);
      if (B) { for (const side of [-1, 1]) tape(s1 - 50, s1 + 10, side, 1.0); tents(s1 + 12, s1 + 50, -sd, 2, 1); }
      if (C) { tents(s1 + 40, s1 + 80, -sd, 1, 2); toilets(s1 + 50, e, -sd, 2); for (let k = 0; k < 3; k++) vehicle(s1 + 60 + k * 10, e, sd, 'car'); }
    }
    World.ext.ghoufiDan.last = { option: O, people: nPeople, things: nThings };   // (what the last build put down: for the pictures and the tests)
    ctx.out.ghoufiDan = World.ext.ghoufiDan.last;
    return nThings;
  };
})();
