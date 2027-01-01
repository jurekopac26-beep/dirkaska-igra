/* Koli, the race day on the winter road up to Ylä-Koli (called by the track's own extra, js/world-koli.js, after its landmarks and before
   the roadside plants, World.ext.goreRob; Koli's own builder, nothing shared). The road closed for a day of racing as a Finnish winter stage
   is closed (docs/proge/koli-dan-dirke.md, README »Zasluge«): the road shut 30 minutes before, the people only where they are directed;
   at both ends the boom of a road barrier (Finnish sign I1: yellow and black stripes), swung aside on the shoulder, and the round no-entry
   sign C1 (a red ring on yellow, no symbol); the police car (white, the dark-blue panels, the greenish-yellow reflective areas, a blue light
   bar); the ambulance (a white van, the red reflective stripe, the band of green and yellow blocks); marshals in orange vests with a fire
   extinguisher; the yellow board of the control zone at the start and the red one of the stop beyond the finish; the radio points' blue
   boards, a yellow warning board ~100 m before each; at the hairpins the red tape of the no-go zones on the outside and an orange net where
   the few people may stand on the inside. No lettering, no emblems, as few spectators as possible. All static, in the builder's chunks (no
   new material, no new draw call), beyond the barrier line: nothing here collides. The people go into the builder's crowd as staff; own
   random stream. Three options (docs/vprasanja.md, dd-koli): A modest (the closures, the police, one ambulance, the control boards, the
   marshals at the start, the finish and the hairpins), B by the sources (A, the radio points, the no-go tape and the spectators' net at the
   hairpins with a handful of people, a canopy for the timekeepers at each end, the second ambulance), C full (B, the officials' cars at the
   start, a marshal at every tight bend and at the Jerontie turning, a few more people). On by default with C (the user's choice, 14. 12. 2026);
   ?dan=A|B|C shows one for the pictures, ?dan=0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;

  const KD_ON = true, KD_DEF = 'C';
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return KD_ON ? KD_DEF : null;
  };

  function build(ctx) {
    const { box, clamp, cone, cyl, crAt, crowdPut, parkedCar, rng, vrNear, vrGround, T } = API;
    const O = option(); World.ext.koliDan.last = null; if (!O || !T || !ctx || !ctx.CR || !ctx.exclPush || !crAt) return 0;
    const B = O !== 'A', C = O === 'C', R = rng(4517), { scen, CR, excluded, exclPush } = ctx, PI = Math.PI;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds, gy = vrGround, near = (x, z) => vrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.13, 0.11], STEEL = [0.56, 0.56, 0.58], POLE = [0.66, 0.67, 0.69], YEL = [0.97, 0.8, 0.08];
    const STRIPE = [0.14, 0.14, 0.15], HIO = [1, 0.5, 0.08], PBLUE = [0.12, 0.18, 0.44], FYEL = [0.8, 0.92, 0.16], GRN = [0.1, 0.56, 0.26];
    const RBLUE = [0.1, 0.32, 0.72], NET = [0.98, 0.46, 0.06];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.36, 0.66]];   // canopies: one colour each, no print
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.66, 0.12, 0.1], [0.84, 0.8, 0.68]];   // light paint only (CLAUDE.md)
    const WINTER = [[0.2, 0.36, 0.66], [0.74, 0.14, 0.12], [0.9, 0.9, 0.88], [0.3, 0.52, 0.34], [0.94, 0.66, 0.12]];   // winter coats
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    let nPeople = 0, nThings = 0;

    // a point 'ex' beyond the barrier line on 'side' at s (the ground there, the road's height hy, its direction, the outward unit vector)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), hy: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const own = [];
    const taken = (x, z, r) => { for (const m of own) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // by the road: off the other legs of the hairpins, off the landmarks (the crowd's soft circles do not count), near the road's height
    const byRoad = (p, dd, tol) => near(p.x, p.z) >= dd && !excluded(p.x, p.z, true) && Math.abs(p.y - p.hy) < (tol || 1.6);
    const free = (p, r, dd, mr) => byRoad(p, dd, 2.0) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.7 : mr);
    const claim = (p, r) => { own.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); nThings++; return p; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 2.5) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const along = (p, flip) => p.rot + (flip ? PI : 0);
    // a flat board (w x h, its centre at height yc) facing the oncoming cars (both faces), on its own post
    const board = P11('tabla_1', (p, w, h, yc, col, rim) => { const g = G(p);   // P11
      box(g, p.x, p.y - 0.1, p.z, 0.06, yc - h / 2 + 0.12 + 0.1, 0.06, p.rot, POLE, null, true);
      if (rim) box(g, p.x, p.y + yc - h / 2 - 0.05, p.z, w + 0.1, h + 0.1, 0.02, p.rot + PI / 2, rim, null, true);
      box(g, p.x, p.y + yc - h / 2, p.z, w, h, 0.04, p.rot + PI / 2, col, null, true); });   // P11
    // the round sign C1 on its post: a red ring, the yellow inside; eight sides, both faces
    const signC1 = P11('tabla_1', (p) => { const g = G(p), yc = p.y + 2.0, ux = Math.cos(p.rot + PI / 2), uz = Math.sin(p.rot + PI / 2);   // P11
      box(g, p.x, p.y - 0.1, p.z, 0.06, 2.1 - 0.3, 0.06, p.rot, POLE, null, true);
      const ring = (r0, r1, col, dt) => { for (let k = 0; k < 8; k++) { const a0 = k / 8 * 2 * PI + PI / 8, a1 = (k + 1) / 8 * 2 * PI + PI / 8;
        const P = (r, a) => [p.x + ux * Math.cos(a) * r - p.tx * dt, yc + Math.sin(a) * r, p.z + uz * Math.cos(a) * r - p.tz * dt];
        g.quadO(P(r0, a0), P(r1, a0), P(r1, a1), P(r0, a1), col, [p.x + p.tx * 2, yc, p.z + p.tz * 2]);
        g.quadO(P(r0, a0), P(r1, a0), P(r1, a1), P(r0, a1), col, [p.x - p.tx * 2, yc, p.z - p.tz * 2]); } };
      ring(0.26, 0.32, RED, 0); ring(0.001, 0.26, YEL, 0); });   // P11
    // the road barrier I1 swung aside: two posts and the boom along the shoulder in yellow and black blocks, clear of the ploughed snowbank
    // (up to ~1.7 m over the road: ctx.vergeY, js/world-gore.js), which would bury it from the ground up
    const bankTop = (p, d) => { const i = T.idx(clamp(p.s + d, 2, sMax)); return ctx.vergeY ? ctx.vergeY(i, p.side, (p.side > 0 ? T.br[i] : T.bl[i]) + p.ex) : p.y; };
    const boom = P11('zapora', (p) => { const g = G(p), y = lowY(p, 1) - 0.04, h = Math.max(p.y, bankTop(p, -2.1), bankTop(p, 0), bankTop(p, 2.1)), c = Math.cos(p.rot), s = Math.sin(p.rot);   // P11
      box(g, p.x - c * 2.1, y, p.z - s * 2.1, 0.14, 1.08 + h - y, 0.14, p.rot, POLE, null, true); box(g, p.x + c * 2.1, y, p.z + s * 2.1, 0.08, 0.92 + h - y, 0.08, p.rot, POLE, null, true);
      for (let k = 0; k < 6; k++) { const d = (k - 2.5) * 0.7; box(g, p.x + c * d, h + 0.92, p.z + s * d, 0.7, 0.12, 0.08, p.rot, k % 2 ? STRIPE : YEL, null, true); } });   // P11
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) nPeople++; return ok; };
    const marshal = (p) => man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, HIO, 0);
    const fan = (p) => man(p.x, p.z, -p.ox, -p.oz, pick(WINTER), R() < 0.5 ? 0 : 4);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, STEEL, null, true); });   // P11
    // a line of stakes every 3 m with a band between them: the red tape of a no-go zone (~1 m), or the spectators' orange net (1.2 m tall)
    const line = (sa, sb, side, ex, net) => { let a = null; const lo = net ? 0.1 : 0.92, hi = net ? 1.2 : 1.0, col = net ? NET : RED;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!byRoad(p, 0.4, 1.3)) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.05, hi + 0.22, 0.05, p.rot, POLE, null, true);   // P11
        if (a) { const L = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u], m = [(a.x + p.x) / 2, p.y + (lo + hi) / 2, (a.z + p.z) / 2];
          g.quadO(L(0, lo), L(1, lo), L(1, hi), L(0, hi), col, [m[0] + p.ox, m[1], m[2] + p.oz]); g.quadO(L(0, lo), L(1, lo), L(1, hi), L(0, hi), col, [m[0] - p.ox, m[1], m[2] - p.oz]); }
        });   // P11
        a = p; nThings++; } };
    // a canopy 3 m x 3 m with a flat top (no print), four legs, a table under it
    const canopy = P11('sotor', (p, col) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.05, 2.12 + p.y - y, 0.05, p.rot, STEEL, null, true);
      box(g, p.x, p.y + 2.05, p.z, 3.04, 0.22, 3.04, p.rot, col, null, true); cone(g, p.x, p.y + 2.27, p.z, 2.15, 0.5, 4, col, lite(col, 1.1), p.rot + PI / 4);
      box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.7, p.rot, WHITE, null, true); });   // P11
    // the police car: white, the dark-blue panel low along the sides, the greenish-yellow reflective band over it, the blue light bar
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02;
      parkedCar(g, p.x, y, p.z, rot, WHITE, 3, undefined, true); box(g, p.x, y + 0.38, p.z, 4.38, 0.26, 1.92, rot, PBLUE, null, true); box(g, p.x, y + 0.66, p.z, 4.36, 0.1, 1.93, rot, FYEL, null, true);
      box(g, p.x, y + 1.42, p.z, 0.22, 0.12, 1.1, rot, RBLUE, [0.4, 0.6, 1], true); };
    // the ambulance: a white van, the red reflective stripe, the band of green and yellow blocks under it, the blue light bar; no lettering
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x - c * 0.4, y + 1.83, p.z - s * 0.4, 3.7, 0.03, 1.48, rot, WHITE, null, true); box(g, p.x, y + 0.92, p.z, 4.62, 0.08, 1.93, rot, RED, null, true);
      for (let k = 0; k < 6; k++) { const d = (k - 2.5) * 0.76; box(g, p.x + c * d, y + 0.66, p.z + s * d, 0.76, 0.22, 1.935, rot, k % 2 ? YEL : GRN, null, true); }
      box(g, p.x + c * 0.9, y + 1.86, p.z + s * 0.9, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.4, 0.5, 1], true); };

    /* ---- groups ---- */
    const post = (s, side, ext) => { const p = pt(s, side, 1.8); if (!byRoad(p, 1, 1.6)) return false; if (!marshal(p)) return false; if (ext) { const q = pt(s + 1, side, 1.3); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } return true; };
    const postAny = (s, side, ext) => post(s, side, ext) || post(s + 4, side, ext) || post(s, -side, ext) || post(s - 4, -side, ext);
    // the closure: the boom swung aside on one shoulder, the C1 sign on the other
    const closure = (s, side) => { const p = spot(s - 8, s + 8, side, [0.6, 1.2, 2], 2.3, 0.6, 1.0); if (p) boom(p);
      const q = spot(s - 6, s + 6, -side, [0.5, 1, 1.6], 0.4, 0.5, 1.2); if (q) signC1(q); };
    const vehicle = (sa, sb, side, kind) => { const p = spot(sa, sb, side, [3.6, 5, 6.5], 2.8, 2.6, 0.9); if (!p) return false;
      if (kind === 'police') police(p, along(p, R() < 0.5)); else if (kind === 'amb') ambulance(p, along(p, false));
      else parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, along(p, R() < 0.4), pick(CARS), 2 + Math.floor(R() * 2)); return true; };
    const either = (sa, sb, side, kind) => vehicle(sa, sb, side, kind) || vehicle(sa, sb, -side, kind);
    const boardAt = (sa, sb, side, col, rim) => { const p = spot(sa, sb, side, [0.8, 1.4, 2.2], 0.4, 0.8, 1.2); if (p) board(p, 0.7, 0.7, 1.7, col, rim); return !!p; };
    const tent = (sa, sb, side, col) => { const p = spot(sa, sb, side, [5, 6.5, 8], 2.3, 3.2, 0.8); if (p) canopy(p, col); return !!p; };
    const group = (sa, sb, side, ex0, n) => { for (let k = 0; k < n * 5 && n > 0; k++) { const p = pt(sa + R() * (sb - sa), side, ex0 + R() * 1.8); if (!byRoad(p, 1.8, 1.4) || taken(p.x, p.z, 0.4)) continue; if (fan(p)) n--; } };
    const BN = (T.def && T.def.bends) || [];

    /* ---- the start, in Koli village: the road shut behind the last car of the grid (131 m before the line), where the road drawn
       begins (~188 m before it; the user's choice, 21. 12. 2026), the police, the ambulance, the control zone's yellow board, the timekeepers ---- */
    {
      const s0 = sStart;
      closure(Math.max(10, s0 - 200), 1); either(Math.max(6, s0 - 56), s0 - 20, -1, 'police');
      either(s0 + 30, s0 + 80, 1, 'amb'); boardAt(s0 - 24, s0 - 10, 1, YEL); postAny(s0 + 16, -1, true); postAny(s0 + 20, 1, false);   // (past the gantry's circle)
      if (B) tent(s0 + 8, s0 + 40, -1, TENTS[0]);
      if (C) { for (let k = 0; k < 3; k++) vehicle(s0 + 40 + k * 10, s0 + 120, -1, 'car'); group(s0 - 14, s0 + 4, -1, 2.6, 3); }
    }

    /* ---- the radio points (B): a blue board, a yellow warning board ~100 m before; a marshal at each ---- */
    if (B) for (const sr of [sStart + 1300, sStart + 2600]) { if (sr > sFin - 200) continue;
      if (boardAt(sr, sr + 30, 1, RBLUE, WHITE)) { boardAt(sr - 110, sr - 80, 1, YEL); postAny(sr + 3, 1, true); } }

    /* ---- the hairpins (over 100°): a marshal before each; with B the red tape of the no-go zone on the outside, the orange net and a few people
       on the inside; with C also every tight bend of the rest of the road and the Jerontie turning; the last hairpin is 41 m past the finish
       and has them too (the user's choice, 21. 12. 2026) ---- */
    {
      let k = 0;
      for (const [d, , dir, deg] of BN) { const sc = sStart + d; if (sc > sFin + 60) continue;
        if (deg > 100) { postAny(sc - 30, -dir, true);
          if (B) { line(sc - 18, sc + 18, dir, 1.0, false); if (k === 0) { line(sc - 26, sc - 8, -dir, 1.6, true); group(sc - 24, sc - 10, -dir, 2.4, C ? 8 : 4); }
            else if (C) { line(sc - 20, sc - 6, -dir, 1.6, true); group(sc - 18, sc - 8, -dir, 2.4, 5); } }
          k++; }
        else if (C) postAny(sc - 25, -dir, false); }
      if (C && T.names) { const j = T.names.find(n => n.n === 'Jerontie'); if (j) postAny(sStart + j.d, 1, true); }
    }

    /* ---- the finish at Ylä-Koli: marshals at the line, the ambulance, the red stop board, the road shut beyond ---- */
    {
      const s1 = sFin, e = Math.min(sMax, s1 + 140);
      postAny(s1 + 16, 1, true); postAny(s1 + 20, -1, false);
      boardAt(Math.min(sMax - 20, s1 + 30), Math.min(sMax - 8, s1 + 60), 1, RED);
      if (B) { either(Math.min(sMax - 30, s1 + 20), e, -1, 'amb'); tent(s1 + 10, s1 + 50, 1, TENTS[1]); }
      if (e > s1 + 70) closure(Math.min(sMax - 10, s1 + 110), -1);
    }
    const st = { option: O, people: nPeople, things: nThings };
    World.ext.koliDan.last = st; if (ctx.out) ctx.out.koliDan = st;   // (what the last build put down: for the pictures and the tests)
    return nThings;
  }

  World.ext = World.ext || {};
  World.ext.koliDan = { build, last: null, option };
})();
