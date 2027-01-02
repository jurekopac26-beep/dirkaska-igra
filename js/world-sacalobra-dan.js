/* Sa Calobra, Spain: the race day beside the road (docs/proge/sacalobra.md, »Dan dirke«), on the shared pass world's hook (js/world-prelaz.js:
   PL_LOOK.sacalobra.extra, after the cliffs of js/world-sacalobra.js). What a closed stage on the Ma-2141 shows, by the sources (the
   international rules for the control signs; the marshals' guidance on public safety): the road closed at both
   ends (a no-entry disc and a row of steel crowd fences beside the road), the control discs of 70 cm on posts (yellow: the zone begins, red: the
   control, beige: the zone ends; ~25 m apart; the yellow ~100 m before the flying finish, the stop ~200 m after it), red tape where the public
   may not stand (the outside of the hairpins, the run from the finish to the stop), marshals in orange hi-vis at the posts, the organiser's
   light car with its amber beacon. No lettering, no emblems, no names; no spectators added (the pass world's own crowds stay as they are).
   Everything stands beyond the barrier line (the stone parapets) and off every other leg of the road: nothing here collides. Static scenery in
   the builder's own chunks (no new material, no new draw call); the marshals go into the builder's instanced crowd as staff.
   Options (docs/vprasanja.md, card sacalobra-dan-dirke), index.html?…&dan=a|b|c: b (the default, chosen 14. 12.) a marshal post at every
   hairpin, with tape on the inside too; a the ends, the discs and a post at every other hairpin; c the ends and the discs only; 0 none (pictures). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.sacalobra) return;
  const API = World.api, { box, caGround, clamp, crAt, crowdPut, cyl, parkedCar, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const LOOK = API.PL_LOOK.sacalobra;
  const opt = () => { try { const v = new URLSearchParams(location.search).get('dan'); return v === 'a' || v === 'c' || v === '0' ? v : 'b'; } catch (_) { return 'b'; } };

  const RED = [0.86, 0.12, 0.1], YEL = [0.97, 0.8, 0.12], BEIGE = [0.86, 0.78, 0.6], WHITE = [0.94, 0.94, 0.92], INK = [0.16, 0.16, 0.17];
  const STEEL = [0.66, 0.68, 0.7], POLE = [0.56, 0.57, 0.58], TAPE = [0.9, 0.16, 0.12], AMBER = [1, 0.62, 0.1], HIO = [1, 0.5, 0.08];
  const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

  function build(ctx) {
    const { scen, excluded, CR } = ctx, mode = opt(), PI = Math.PI;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.N - 2) * T.ds, gy = caGround, near = (x, z) => vrNear(x, z).dd;
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const st = { mode, discs: 0, fences: 0, tapeM: 0, marshals: 0, cars: 0, at: [] };   // (at: [what, x, z] of the discs, for the pictures and the tests)
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's heading (rot), outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)); if (!q) return null; const o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    // free for a thing of radius r: off every leg of the road by dd, off the landmarks, off our own things, the ground not a cliff
    const ok = (p, r, dd) => { if (!p || near(p.x, p.z) < dd || excluded(p.x, p.z) || taken(p.x, p.z, r)) return false;
      const a = gy(p.x + r, p.z), b = gy(p.x - r, p.z), c = gy(p.x, p.z + r), d = gy(p.x, p.z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d) < 1.2 + r * 0.6; };
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const first = (s0, s1, side, exs, r, dd) => { for (let s = s0; s1 > s0 ? s <= s1 : s >= s1; s += s1 > s0 ? 2 : -2) for (const ex of exs) { const p = pt(s, side, ex); if (ok(p, r, dd)) return claim(p, r); } return null; };
    // a disc's place: on 'sd' if there is room, else across the road (at the start another leg of the road runs right beside one side)
    const spot = (s0, s1, sd, exs = [0.8, 1.2, 1.8, 2.6]) => first(s0, s1, sd, exs, 0.4, 0.5) || first(s0, s1, -sd, exs, 0.4, 0.5);
    // which side the road turns to at s: +1 towards +n (that side is the inside of the bend)
    const inside = (s) => { const a = crAt(clamp(s - 6, 2, sMax)), ax = a.tx, az = a.tz, b = crAt(clamp(s + 6, 2, sMax)); return (b.tx - ax) * b.nx + (b.tz - az) * b.nz > 0 ? 1 : -1; };

    /* ---- the pieces ---- */
    // a flat octagon (radius r) on a vertical plane facing the road both ways: centre c, u along the road
    const oct = (g, c, ux, uz, r, col, nx, nz) => { const P = []; for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * 2 * PI; P.push([c[0] + ux * Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + uz * Math.cos(a) * r]); }
      for (const f of [-1, 1]) { const ix = c[0] - nx * f, iz = c[2] - nz * f, o = f * 0.012; for (let k = 1; k < 7; k++) g.triO([P[0][0] + nx * o, P[0][1], P[0][2] + nz * o], [P[k][0] + nx * o, P[k][1], P[k][2] + nz * o], [P[k + 1][0] + nx * o, P[k + 1][1], P[k + 1][2] + nz * o], f > 0 ? col : lite(col, 0.82), [ix, c[1], iz]); } };
    // a control disc of 70 cm on a post, its face across the road (towards the coming cars); 'chq' the finish: a chequered square in a white disc
    const disc = P11('tabla_1', (p, col, chq) => { if (!p) return; const g = scen.get(p.x, p.z), h = 1.75, c = [p.x, p.y + h, p.z];   // P11
      box(g, p.x, p.y - 0.1, p.z, 0.06, h + 0.05, 0.06, p.rot, POLE, null, true);
      oct(g, c, p.ox, p.oz, 0.35, col, p.tx, p.tz);
      if (chq) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) { const u = (i - 1) * 0.15, v = (j - 1) * 0.15, cx = c[0] + p.ox * u, cz = c[2] + p.oz * u, cy = c[1] + v;
        for (const f of [-1, 1]) { const o = f * 0.02, A = (du, dv) => [cx + p.ox * du + p.tx * o, cy + dv, cz + p.oz * du + p.tz * o]; g.quadO(A(-0.075, -0.075), A(0.075, -0.075), A(0.075, 0.075), A(-0.075, 0.075), INK, [cx - p.tx * f, cy, cz - p.tz * f]); } }
      claim(p, 0.4); st.discs++; st.at.push([chq ? 'cilj' : col === YEL ? 'rumena' : col === RED ? 'rdeca' : 'bez', +p.x.toFixed(1), +p.z.toFixed(1)]); });   // P11
    // the no-entry disc where the road is shut (red ring, white bar), 60 cm, on a post
    const noEntry = P11('tabla_1', (p) => { if (!p) return; const g = scen.get(p.x, p.z), h = 1.9, c = [p.x, p.y + h, p.z];   // P11
      box(g, p.x, p.y - 0.1, p.z, 0.06, h + 0.05, 0.06, p.rot, POLE, null, true); oct(g, c, p.ox, p.oz, 0.3, RED, p.tx, p.tz);
      for (const f of [-1, 1]) { const o = f * 0.025, A = (du, dv) => [c[0] + p.ox * du + p.tx * o, c[1] + dv, c[2] + p.oz * du + p.tz * o]; g.quadO(A(-0.21, -0.05), A(0.21, -0.05), A(0.21, 0.05), A(-0.21, 0.05), WHITE, [c[0] - p.tx * f, c[1], c[2] - p.tz * f]); }
      claim(p, 0.4); st.discs++; st.at.push(['zaprto', +p.x.toFixed(1), +p.z.toFixed(1)]); });   // P11
    // a steel crowd fence, 2.5 m x 1.1 m of galvanised tube on two feet (the closure at the ends, out of the way beside the road)
    const fence = P11('zapora', (p) => { const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;   // P11
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) box(g, p.x + c * k * 0.3, y + 0.2, p.z + s * k * 0.3, 0.03, 0.86, 0.03, p.rot, STEEL, null, true);
      st.fences++; });   // P11
    const fenceRow = (sa, n, side, ex) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * 2.56, side, ex); if (ok(p, 1.2, 0.4)) { claim(p, 1.2); fence(p); } } };
    // red tape on thin stakes, ~0.9 m up (the public may not stand there)
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3.5) { const p = pt(s, side, ex); if (!p || near(p.x, p.z) < 0.4 || excluded(p.x, p.z)) { a = null; continue; }
        P11.trak(() => { const g = scen.get(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.08, 0.04, p.rot, POLE, null, true);   // P11
        if (a && Math.abs(a.y - p.y) < 2) { for (const f of [-1, 1]) g.quadO([a.x, a.y + 0.88, a.z], [p.x, p.y + 0.88, p.z], [p.x, p.y + 0.95, p.z], [a.x, a.y + 0.95, a.z], f > 0 ? TAPE : WHITE, [(a.x + p.x) / 2 - p.ox * f, a.y + 0.9, (a.z + p.z) / 2 - p.oz * f]); st.tapeM += 3.5; }
        });   // P11
        a = p; } };
    const marshal = (p) => { if (!p || !CR || near(p.x, p.z) < 0.5 || excluded(p.x, p.z)) return; if (crowdPut(CR, p.x, gy(p.x, p.z), p.z, -p.ox, -p.oz, { col: HIO, staff: true, pose: 0 }, 1)) { claim(p, 0.4); st.marshals++; } };
    // the organiser's light car with an amber beacon, parked off the road
    const car = (p) => { if (!p) return; const g = scen.get(p.x, p.z), y = Math.min(p.y, gy(p.x + 1.2, p.z), gy(p.x - 1.2, p.z), gy(p.x, p.z + 1.2), gy(p.x, p.z - 1.2)) + 0.02;
      parkedCar(g, p.x, y, p.z, p.rot, [0.9, 0.9, 0.88], 0, undefined, true); cyl(g, p.x, y + 1.48, p.z, 0.09, 0.12, 6, AMBER, lite(AMBER, 1.1), 0.09); st.cars++; };

    /* ---- the start: closed behind it (no-entry, fences, the car), the yellow, red and beige discs, two marshals ---- */
    {
      const s0 = sStart;
      for (const side of [-1, 1]) { noEntry(first(s0 - 90, s0 - 70, side, [0.8, 1.2], 0.4, 0.5)); fenceRow(s0 - 64, 4, side, 1.0); }
      const sd = inside(s0 + 25) > 0 ? -1 : 1;   // (the discs on the outer side of the first bend, where they are seen)
      disc(spot(s0 - 25, s0 - 15, sd), YEL);
      const r = spot(s0 - 2, s0 + 24, sd, [0.8, 1.2, 1.8, 2.6, 3.6, 4.8]); disc(r, RED);   // (the start's gantry, hut and crowd keep the line itself)
      const sr = r ? r.s : s0; disc(spot(sr + 22, sr + 40, sd), BEIGE);   // (~25 m after the red)
      marshal(pt(s0 + 3, sd, 1.6)); marshal(pt(s0 + 4.5, -sd, 1.6));
      car(first(s0 - 56, s0 - 30, -sd, [4, 5.5, 7], 2.4, 2.8));
    }

    /* ---- the hairpins (def.curves): a marshal post on the outside, red tape round it (a: every other hairpin; b: every one, and the inside's tape too) ---- */
    if (mode !== 'c') (T.def.curves || []).forEach(([d], k) => {
      if (mode === 'a' && k % 2) return;
      const sm = sStart + d, inn = inside(sm), out = -inn;
      tape(sm - 16, sm + 16, out, 0.7);
      marshal(first(sm + 18, sm + 30, out, [1.4, 1.9], 0.4, 0.6));
      if (mode === 'b') tape(sm - 12, sm + 12, inn, 0.6);
    });

    /* ---- the finish: the yellow ~100 m before, the chequered disc at the line, red tape to the stop ~200 m after, the red and beige discs, marshals ---- */
    {
      const s1 = sFin, sStop = Math.min(s1 + 200, sMax - 30), sd = inside(s1 - 40) > 0 ? -1 : 1;
      disc(spot(s1 - 100, s1 - 92, sd), YEL); disc(spot(s1 - 2, s1 + 14, sd), WHITE, true);
      if (sStop > s1 + 60) {
        for (const side of [-1, 1]) tape(s1 + 18, sStop - 4, side, 0.7);
        disc(spot(sStop - 25, sStop - 19, sd), YEL); disc(spot(sStop, sStop + 6, sd), RED);
        if (sStop + 25 < sMax - 2) disc(spot(sStop + 25, sStop + 30, sd), BEIGE);
        marshal(pt(sStop + 2, sd, 1.6)); marshal(pt(sStop + 3.5, sd, 2.4));
        for (const side of [-1, 1]) { noEntry(first(Math.min(sMax - 4, sStop + 40), Math.min(sMax - 2, sStop + 56), side, [0.8, 1.2], 0.4, 0.5)); }
      }
      marshal(pt(s1 + 8, -sd, 1.6));
    }
    return st;
  }

  const prev = LOOK.extra;
  LOOK.extra = function (ctx) {
    if (prev) prev(ctx);
    if (opt() !== '0') ctx.out.sacalobraDan = build(ctx);   // (dan=0: nothing, for the pictures' before)   // (what was built: Render.world.sacalobraDan in the page)
  };
})();
