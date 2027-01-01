/* Krásna Hôrka, Slovaška: the race day beside the road (World.ext.krasnahorkaDan, called from S.extra in js/world-krasnahorka.js after the
   castle and its surroundings). After the safety rules of hill climbs in the region (the Czech Autoklub's safety standard, the FIA's
   guidelines for hill climbs): pressed straw bales on the outside of the hairpins, red-white tape where the people stand, marshal posts
   (a marshal in hi-vis, a red extinguisher, two cones), every side road closed with a red-white barrier behind its gate and a marshal at
   the junction under the castle (Odbočka k hradu), at the start a few canopies, an ambulance, a fire engine and portable toilets, at the
   finish bales, a marshal's canopy and the ambulance. As few spectators as possible (the builder already has its own at the start, the
   finish and the hairpins). No lettering, no numbers, no emblems. Everything is static scenery in the builder's chunks (no new material,
   no new draw call) and stands at or beyond the barrier line, or behind a side road's gate: nothing here collides by itself; the tyre walls near the road hold a car through def.rock (tools/krasnahorka-ovire.mjs).
   The people go into the builder's crowd as staff. Own random stream: the builder's is not drawn from.
   VAR: 'A' (bales, tape, marshals: the sources), 'B' (tyre walls and orange mesh instead of the bales), 'C' (only tape, marshals, cones
   and the closures); the game runs B. The decision card: docs/vprasanja.md, »Krásna Hôrka: dan dirke«. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  // B: the user's choice (9. 12. 2026, 17.35, #1621); ?dan=A|C only for the options' pictures (tools/shot.mjs --q dan=A)
  const VAR = (() => { try { const v = new URLSearchParams(location.search).get('dan'); return v === 'A' || v === 'C' ? v : 'B'; } catch (e) { return 'B'; } })();

  World.ext.krasnahorkaDan = function (ctx) {
    const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng } = API, T = API.T;
    const R = rng(4242), scen = ctx.scen, gy = ctx.out.groundH, CR = ctx.CR, PI = Math.PI;
    const sStart = T.startS, sFin = T.finishS, sMax = T.len - 2, d2s = (d) => sStart + d;
    const near = (x, z) => API.vrNear(x, z);
    const WHITE = [0.93, 0.93, 0.9], RED = [0.84, 0.1, 0.1], STRAW = [0.8, 0.68, 0.35], STRAW2 = [0.74, 0.62, 0.32], ORANGE = [0.98, 0.45, 0.06];
    const POLE = [0.52, 0.52, 0.5], WOOD = [0.5, 0.38, 0.26], TYRE = [0.17, 0.17, 0.18], HIO = [1, 0.47, 0.04], HIY = [0.95, 0.85, 0.1];
    const TENT = [[0.92, 0.92, 0.95], [0.15, 0.35, 0.7]], CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7], [0.62, 0.74, 0.86]];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot), the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => ctx.excluded(x, z) || !!API.vrStubAt(x, z, 1);   // the castle, a building, a side road's corridor
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const folk = (x, z, r) => { for (let a = Math.floor((x - r) / 0.8); a <= Math.floor((x + r) / 0.8); a++) for (let b = Math.floor((z - r) / 0.8); b <= Math.floor((z + r) / 0.8); b++) {   // the builder's people within r
      const L = CR.sp.get(a + ',' + b); if (L) for (let k = 0; k < L.length; k += 2) if ((x - L[k]) ** 2 + (z - L[k + 1]) ** 2 < r * r) return true; } return false; };
    const free = (p, r, dd, maxRough) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && !folk(p.x, p.z, r + 0.4) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex);
      a += rough(p.x, p.z, 2.5) + (hard(p.x, p.z) ? 5 : 0); b += rough(q.x, q.z, 2.5) + (hard(q.x, q.z) ? 5 : 0); } return a <= b ? 1 : -1; };
    // the outside of the bend at s (the side its centre is not on)
    const outside = (s) => { const a = crAt(clamp(s - 10, 2, sMax)), b = crAt(clamp(s + 10, 2, sMax)), q = crAt(clamp(s, 2, sMax));
      return ((b.tx - a.tx) * q.nx + (b.tz - a.tz) * q.nz) > 0 ? -1 : 1; };
    const ok = (p, dd) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z);
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => near(x, z).dd >= 0.5 && !hard(x, z) && crowdPut(CR, x, gy(x, z), z, fx, fz, col ? { col, staff: true, pose } : { pose }, 1);   // (col null: a spectator)
    const bale = P11('bala', (p, up) => {   // a big pressed straw bale (2.2 x 1.2 x 0.9 m), along the road   // P11
      const g = G(p.x, p.z), y = lowY(p, 1.1) - 0.05, r = p.rot + (R() - 0.5) * 0.12, c = R() < 0.5 ? STRAW : STRAW2;
      box(g, p.x, y, p.z, 2.2, 0.92 + p.y - y, 1.15, r, c, lite(c, 1.08), true);
      if (up) box(g, p.x + p.tx * 0.5, p.y + 0.9, p.z + p.tz * 0.5, 2.2, 0.9, 1.15, r + (R() - 0.5) * 0.1, c, lite(c, 1.1), true); });   // P11
    const tyres = P11('gume', (p) => {   // a wall of old tyres, three high, bound together   // P11
      const g = G(p.x, p.z), y = lowY(p, 0.8) - 0.04, c = Math.cos(p.rot), s = Math.sin(p.rot);
      for (let k = -1; k <= 1; k++) for (let h = 0; h < 3; h++) cyl(g, p.x + c * k * 0.66, y + h * 0.24, p.z + s * k * 0.66, 0.33, 0.24 + (h ? 0 : p.y - y), 7, TYRE, lite(TYRE, 1.25), 0.33); });   // P11
    const tape = (sa, sb, side, ex) => {   // red-white tape on thin posts, ~1 m high: a post every 3 m, the tape's stripes red and white in turn
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!ok(p, 0.4)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.15, 0.04, p.rot, WOOD, null, true);   // P11
        if (a) { const m = [(a.x + p.x) / 2, (a.y + p.y) / 2, (a.z + p.z) / 2], h0 = 0.93, h1 = 1.0;
          dq(g, [a.x, a.y + h0, a.z], [m[0], m[1] + h0, m[2]], [m[0], m[1] + h1, m[2]], [a.x, a.y + h1, a.z], k % 2 ? WHITE : RED, [p.ox, p.oz]);
          dq(g, [m[0], m[1] + h0, m[2]], [p.x, p.y + h0, p.z], [p.x, p.y + h1, p.z], [m[0], m[1] + h1, m[2]], k % 2 ? RED : WHITE, [p.ox, p.oz]); k++; }
        });   // P11
        a = p; }
    };
    const mesh = (sa, sb, side, ex) => {   // orange plastic mesh on thin posts, 1.2 m
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 2.6) { const p = pt(s, side, ex); if (!ok(p, 0.4)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.35, 0.05, p.rot, POLE, null, true);   // P11
        if (a) dq(g, [a.x, a.y + 0.08, a.z], [p.x, p.y + 0.08, p.z], [p.x, p.y + 1.2, p.z], [a.x, a.y + 1.2, a.z], ORANGE, [p.ox, p.oz]);
        });   // P11
        a = p; }
    };
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.1, 0.55, 7, RED, RED); cyl(g, p.x, p.y + 0.53, p.z, 0.035, 0.08, 5, [0.2, 0.2, 0.2], [0.2, 0.2, 0.2]); });   // P11
    // a marshal post: the marshal in hi-vis facing the road, the flag marshal beside, the red extinguisher, two cones
    const post = (s, side, k) => { const p = pt(s, side, 1.8); if (!ok(p, 1.2) || taken(p.x, p.z, 1.5)) return false; claim(p, 1.6);
      man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIY : HIO, 0); const f = pt(s + 1.4, side, 1.5); man(f.x, f.z, -f.ox, -f.oz, HIO, 5);
      const e = pt(s - 1.1, side, 1.4); if (ok(e, 0.6)) extinguisher(e);
      for (const d of [-3.2, 3.4]) { const c = pt(s + d, side, 0.45); if (ok(c, 0.3)) trafficCone(c); }
      return true; };
    // the red-white bar of a road closure on two feet, across a width w centred at (x, z) with the bar along (ux, uz)
    const closure = P11('zapora', (x, z, ux, uz, w) => { const g = G(x, z), y = gy(x, z) - 0.05, rot = Math.atan2(uz, ux), n = Math.max(3, Math.round(w / 0.6));   // P11
      for (const e of [-w / 2, w / 2]) { const fx = x + ux * e, fz = z + uz * e, fy = gy(fx, fz) - 0.05; box(g, fx, fy, fz, 0.1, 1.05 + y - fy, 0.1, rot, WHITE, null, true); box(g, fx, fy, fz, 0.5, 0.08, 0.6, rot, [0.3, 0.3, 0.3], null, true); }
      for (let k = 0; k < n; k++) { const e = -w / 2 + (k + 0.5) * w / n; box(g, x + ux * e, y + 0.85, z + uz * e, w / n + 0.005, 0.2, 0.07, rot, k % 2 ? WHITE : RED, null, true); } });   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); });   // P11
    const toilet = P11('wc_kul', (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true); });   // P11
    // the ambulance: a yellow van with a green band and a blue light bar; the fire engine: red, a white band, a blue light bar (no lettering)
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.84, 0.12], 4, undefined, true);
      box(g, p.x, y + 0.78, p.z, 4.5, 0.18, 1.93, rot, [0.12, 0.55, 0.26], null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); };
    const fireEngine = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 2.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot), F = [0.78, 0.08, 0.08];
      for (const d of [-1.9, 1.9]) box(g, p.x + c * d, y, p.z + s * d, 0.95, 0.95, 2.3, rot, TYRE, null, true);
      box(g, p.x - c * 0.8, y + 0.55, p.z - s * 0.8, 4.6, 2.3, 2.4, rot, F, lite(F, 1.1), true); box(g, p.x + c * 2.35, y + 0.55, p.z + s * 2.35, 1.7, 2.0, 2.35, rot, F, F, true);
      box(g, p.x + c * 2.75, y + 1.55, p.z + s * 2.75, 0.9, 0.7, 2.37, rot, [0.24, 0.3, 0.36], null, true);
      box(g, p.x - c * 0.8, y + 1.3, p.z - s * 0.8, 4.63, 0.16, 2.43, rot, WHITE, null, true); box(g, p.x + c * 2.4, y + 2.58, p.z + s * 2.4, 0.22, 0.13, 1.3, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); };
    const car = (p, rot) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, CARS[Math.floor(R() * CARS.length)], R() < 0.6 ? 5 : 3);
    const along = (p, ang) => ang ? Math.atan2(-p.oz, -p.ox) : p.rot + (R() < 0.3 ? PI : 0);

    /* ---- the hairpins: bales (B: tyres and orange mesh) round the outside, tape on the inside where the builder's people stand ---- */
    const BENDS = (T.def.bends || []).filter(b => b[3] > 100);
    for (const [d, , , deg] of BENDS) { const s0 = d2s(d), out = outside(s0), L = deg > 140 ? 22 : 16;
      if (VAR === 'A') { for (let s = s0 - L; s <= s0 + L; s += 2.3) { const p = pt(s, out, 0.75); if (ok(p, 0.5) && !taken(p.x, p.z, 0.8)) bale(p, Math.abs(s - s0) < L * 0.45); } }
      else if (VAR === 'B') { for (let s = s0 - L; s <= s0 + L; s += 2.0) { const p = pt(s, out, 0.55); if (ok(p, 0.4) && !taken(p.x, p.z, 0.8)) tyres(p); } mesh(s0 - L - 6, s0 + L + 6, out, 2.6); }
      tape(s0 - L - 8, s0 + L + 8, -out, 1.0); }

    /* ---- the viewpoint (Vyhliadka): the one spectator place on the way, behind tape on the open side, a handful of people ---- */
    { const s0 = d2s(731), sd = calmer(s0 - 30, s0 + 30, 3);
      tape(s0 - 30, s0 + 30, sd, 1.0); if (VAR === 'B') mesh(s0 - 30, s0 + 30, -sd, 1.0);
      for (let k = 0, n = 0; k < 30 && n < 7; k++) { const p = pt(s0 - 24 + R() * 48, sd, 2.0 + R() * 2.5); if (!ok(p, 1.6) || API.vrSlope(p.x, p.z) > 0.6) continue;
        if (man(p.x, p.z, -p.ox, -p.oz, null, R() < 0.3 ? 6 : 0)) n++; } }

    /* ---- the marshal posts: about every 350 m, on the calmer side ---- */
    { let k = 0; for (const d of [140, 470, 820, 1160, 1530, 1900, 2240, 2600, 2960, 3260]) { const s0 = d2s(d); if (s0 > sFin - 20) break;
      const sd = calmer(s0 - 8, s0 + 8, 2); for (const t of [0, 6, -6, 12, -12]) if (post(s0 + t, sd, k) || post(s0 + t, -sd, k)) { k++; break; } } }

    /* ---- every side road closed: a red-white barrier just behind its gate (the cars turn round there); a marshal and a car at the junction
       under the castle (Odbočka k hradu) ---- */
    if (T.stubs) { const sJ = d2s(2543);
      for (let k = 0; k < T.stubs.length; k++) { const S = T.stubs[k], t = Math.min(S.L + 0.9, S.Lend), q = T.stubPt(k, t), w = Math.min(2 * S.hw + 0.4, 7.5);
        closure(q.x, q.z, -q.tz, q.tx, w);
        if (Math.abs(S.s0 - sJ) < 120) { const e = T.stubPt(k, t + 1.2); man(e.x - q.tz * (w / 2 + 0.8), e.z + q.tx * (w / 2 + 0.8), -q.tx, -q.tz, HIO, 0); } }
      const side = calmer(sJ - 30, sJ + 30, 5), p = spot(sJ - 40, sJ + 40, side, [4.5, 6.5, 8.5], 2.4, 3, 0.9); if (p) car(p, along(p, 0)); }

    /* ---- the start: the service place before the line (canopies, the ambulance, the fire engine, toilets), cones, two marshals ---- */
    { const s0 = sStart, sa = Math.max(4, s0 - 90), sd = calmer(sa, s0 - 6, 6);
      if (VAR !== 'C') for (let k = 0, s = sa; k < 2; k++) { const p = spot(s, s0 - 6, sd, [5.5, 7.5, 9.5], 2.3, 3, 0.8); if (!p) break; canopy(p, TENT[k]); s = p.s + 4.6; }
      { const p = spot(sa, s0 + 30, -sd, [4.5, 6.5, 8.5], 2.6, 3, 0.9) || spot(sa, s0 + 30, sd, [6, 8, 10], 2.6, 3, 0.9); if (p) ambulance(p, along(p, 0)); }
      if (VAR !== 'C') { const p = spot(sa, s0 - 40, -sd, [5, 7, 9], 3.4, 3.5, 1.1) || spot(sa, s0 + 30, -sd, [5, 7, 9], 3.4, 3.5, 0.9) || spot(sa, s0 + 30, sd, [6.5, 8.5, 10.5], 3.4, 3.5, 0.9); if (p) fireEngine(p, along(p, 0)); }
      if (VAR !== 'C') for (let k = 0; k < 2; k++) { const p = spot(sa, s0 - 6, sd, [4, 5.4], 0.6, 1.5, 0.6); if (p) toilet(p, [0.24, 0.5, 0.7]); }
      for (let k = 0; k < 4; k++) { const c = pt(s0 + 6 + k * 3.2, k % 2 ? 1 : -1, 0.4); if (ok(c, 0.3)) trafficCone(c); }
      for (const [d, side] of [[-4, sd], [9, -sd]]) { const p = pt(s0 + d, side, 1.6); if (ok(p, 1)) man(p.x, p.z, -p.ox, -p.oz, HIO, 0); } }

    /* ---- the finish: bales (B: tyres) on the outside of the run-out, the marshals' canopy, the ambulance, tape ---- */
    { const s0 = sFin, sb = Math.min(sMax - 2, s0 + 60), sd = calmer(s0 - 40, sb, 5);
      if (VAR !== 'C') for (let s = s0 + 12; s <= sb; s += 2.3) { const side = outside(s), p = pt(s, side, VAR === 'B' ? 0.55 : 0.75); if (ok(p, 0.5) && !taken(p.x, p.z, 0.8)) { if (VAR === 'B') tyres(p); else bale(p, false); } }
      tape(s0 - 50, s0 - 4, sd, 1.0); tape(s0 - 50, s0 - 4, -sd, 1.0);
      if (VAR !== 'C') { const p = spot(s0 - 40, s0 + 10, sd, [4, 6, 8], 2.3, 3, 0.9); if (p) { canopy(p, TENT[0]); man(p.x, p.z, -p.ox, -p.oz, HIY, 6); } }
      { const p = spot(s0 - 60, sb, -sd, [4.5, 6.5, 8.5], 2.6, 3, 0.9) || spot(s0 - 60, sb, sd, [5, 7, 9], 2.6, 3, 0.9); if (p) ambulance(p, along(p, 0)); }
      { const p = pt(s0 + 3, sd, 1.5); if (ok(p, 1)) man(p.x, p.z, -p.ox, -p.oz, HIO, 5); } }
  };
})();
