/* WORLD — Furka: the race day beside the road (docs/proge/furka-dan-dirke.md), on top of the shared world of the passes (js/world-prelaz.js,
   PL_LOOK.furka; its extra hook wrapped, after js/world-furka-obcestje.js). Furka's own builder, not a shared one: what a closed Swiss pass
   road on a hill-climb day would show, from the public rules (docs/proge/furka-dan-dirke.md, »Viri«): the closure at both ends with the
   red-and-white barrier of SSV Art. 80 and the general driving ban (SSV 2.01, a white disc in a red ring), opened aside so the grid and the
   cars pass; orange cones with a white band; straw bales round the outside of the seven hairpins (a hill climb's padding); marshal posts in
   orange with an extinguisher in sight of each other (at most ~200 m apart); red-and-white laths in front of the spectators the shared world
   already puts at the hairpins (the safety corridor delimited); at the start and the finish a rescue van, a timing hut, one-colour canopies,
   portable toilets, the organisers' light cars and the Swiss flag. No camps, no new spectators (only staff), no lettering, no emblems, no names.
   Three options (A modest, B medium, C full), chosen by the URL's ?furkadan=A|B|C (0: none); with no choice the chosen one
   (PRIPOROCENO below, VKLOP on). Graphics only, into the scenery's chunks (vertex colours, no new material, no new draw call), all at or past
   the barrier line: out of the cars' reach, nothing collides; the driving and the physics untouched. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.furka) return;
  const API = World.api, LK = API.PL_LOOK.furka;
  const { box, cyl, cone, parkedCar, crowdPut, rng, clamp, caGround, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const PRIPOROCENO = 'C', VKLOP = true;    // (the chosen option: C, the user's decision of 9. 12. 18.00 for all race days; docs/vprasanja.md, dd-furka)
  const choice = () => { let q = null; try { q = new URLSearchParams(location.search).get('furkadan'); } catch (e) { q = null; }
    q = q ? String(q).toUpperCase() : null; return q === 'A' || q === 'B' || q === 'C' ? q : q === '0' ? null : VKLOP ? PRIPOROCENO : null; };
  const OPT = {
    A: { posts: 0, laths: 0, paddock: 0, flags: 0, cam: false, moreBales: false },    // closures, bales at the hairpins, a marshal each, the rescue van
    B: { posts: 400, laths: 1, paddock: 1, flags: 2, cam: false, moreBales: false },  // + marshal posts, laths on the outside, start and finish areas
    C: { posts: 200, laths: 2, paddock: 2, flags: 4, cam: true, moreBales: true },    // + posts in sight (~200 m), laths both sides, a camera scaffold
  };

  const WHITE = [0.93, 0.93, 0.91], RED = [0.8, 0.1, 0.09], ORANGE = [0.97, 0.45, 0.08], STRAW = [0.86, 0.75, 0.45], STRAW2 = [0.8, 0.69, 0.4],
    STEEL = [0.64, 0.66, 0.68], POLE = [0.55, 0.56, 0.58], DARK = [0.26, 0.27, 0.3], HIO = [1, 0.48, 0.08], HIY = [0.95, 0.85, 0.12], BLUE = [0.2, 0.4, 0.86],
    GLASS = [0.3, 0.36, 0.42], WOOD = [0.56, 0.47, 0.34];
  const TENTS = [[0.9, 0.9, 0.88], [0.78, 0.16, 0.13], [0.3, 0.5, 0.72]];   // canopies: one colour each, no print
  const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.84, 0.82, 0.74], [0.64, 0.74, 0.84]];   // light paint only
  const WC = [0.3, 0.52, 0.64];
  const PI = Math.PI;
  const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

  const base = LK.extra;
  LK.extra = function (o) {
    const r0 = base ? base.call(this, o) : undefined;
    if (!T) T = API.T; const opt = choice(); if (!T || !opt || !o || !o.scen || !o.CR) return r0;
    const C = OPT[opt], { scen, excluded, CR } = o, R = rng(4917), def = T.def || {}, sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds;
    const gy = caGround, slope = API.caSlope || (() => 0), cnt = { opt, bales: 0, posts: 0, laths: 0, staff: 0, vehicles: 0, flags: 0 };

    /* ---- places ---- */
    // a point 'ex' beyond the barrier line on 'side' at s (interpolated): position, ground, the road's heading (rot), the outward unit vector
    const pt = (s, side, ex) => { const f = clamp(s, 2, sMax) / T.ds, i = clamp(Math.floor(f), 0, T.N - 2), t = f - i, j = i + 1, L = (a) => a[i] + (a[j] - a[i]) * t;
      const nx = L(T.nx), nz = L(T.nz), tx = L(T.tx), tz = L(T.tz), off = side * ((side > 0 ? L(T.br) : L(T.bl)) + ex), x = L(T.px) + nx * off, z = L(T.pz) + nz * off;
      return { x, z, y: gy(x, z), rot: Math.atan2(tz, tx), tx, tz, ox: nx * side, oz: nz * side, s, side }; };
    // off every leg of the road: past the nearest leg's barrier by m
    const offRoad = (x, z, m) => { const n = vrNear(x, z); if (!n || n.i < 0) return true; const b = n.lat >= 0 ? T.br[n.i] : T.bl[n.i]; return Math.abs(n.lat) >= b + m; };
    const mine = [];
    const taken = (x, z, r) => { for (const q of mine) if ((x - q[0]) ** 2 + (z - q[1]) ** 2 < (r + q[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // the landmarks (the milestone, the viewpoint, the hotel, the guidepost, the stops) and their surroundings kept clear
    const marks = [[def.milestone, 10], [def.lookout, 14]].filter(([m]) => m).map(([m, w]) => [sStart + m[0], m[1], w]);
    const nearMark = (p) => marks.some(([s, sd, w]) => sd === p.side && Math.abs(p.s - s) < w);
    const free = (p, r, m, maxRough) => offRoad(p.x, p.z, m) && !nearMark(p) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, m, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, m, maxRough)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex);
      a += rough(p.x, p.z, 2.5) + (offRoad(p.x, p.z, 2) ? 0 : 5) + (excluded(p.x, p.z) ? 2 : 0); b += rough(q.x, q.z, 2.5) + (offRoad(q.x, q.z, 2) ? 0 : 5) + (excluded(q.x, q.z) ? 2 : 0); }
      return a <= b ? 1 : -1; };
    const G = (x, z) => scen.get(x, z);
    // the two faces of a flat quad (n: its normal on the ground plane)
    const dq = (g, a, b, c, d, col, n, cols) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]], null, cols); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]], null, cols); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, yUp) => { if (!offRoad(x, z, 0.3)) return false; const ok = crowdPut(CR, x, gy(x, z) + (yUp || 0), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) cnt.staff++; return ok; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 3 === 2 ? HIY : HIO, 0);   // the marshals in orange, an official in yellow
    const bale = (p, k) => {   // a big square straw bale, ~2.4 x 1.2 x 0.9 m, its long side along the road
      if (!offRoad(p.x, p.z, 0.25)) return; const g = G(p.x, p.z), y = lowY(p, 1.2) - 0.05, c = k % 3 === 1 ? STRAW2 : STRAW;
      box(g, p.x, y, p.z, 2.35, 0.95 + p.y - y, 1.15, p.rot + (R() - 0.5) * 0.08, c, lite(c, 1.08), true); cnt.bales++; };
    const coneAt = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.02, p.z, 0.38, 0.05, 0.38, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.16, 0.72, 6, ORANGE, ORANGE, 0);
      cyl(g, p.x, p.y + 0.34, p.z, 0.1, 0.12, 6, WHITE, WHITE, 0.08); };
    // the red-and-white barrier of SSV Art. 80: a lath of 3 m in 0.5 m stripes on two trestles, 1 m high
    const lath = (p, rot) => { const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = p.y - 0.03;
      for (let k = 0; k < 6; k++) { const d = -1.25 + k * 0.5; box(g, p.x + c * d, y + 0.88, p.z + s * d, 0.5, 0.2, 0.05, rot, k % 2 ? WHITE : RED, null, true); }
      for (const d of [-1.3, 1.3]) { const x = p.x + c * d, z = p.z + s * d; box(g, x, y, z, 0.06, 0.95, 0.06, rot, WHITE, null, true); box(g, x, y, z, 0.06, 0.06, 0.62, rot, RED, null, true); }
      cnt.laths++; };
    // a row of laths end to end; on a hairpin's inner side the offset line folds at the apex, so each lath lies along that line's own chord
    // (not the road's heading) and keeps a lath's length from the last one: where the line folds, laths are left out instead of crossing
    const lathRow = (sa, sb, side, ex) => { let last = null;
      for (let s = sa; s <= sb; s += 0.8) { const p = pt(s, side, ex); if (last && (p.x - last.x) ** 2 + (p.z - last.z) ** 2 < 3.0 ** 2) continue;
        const a = pt(s - 1.5, side, ex), b = pt(s + 1.5, side, ex), dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz < 1.6 ** 2) continue;
        if (offRoad(p.x, p.z, 0.2) && !nearMark(p) && !taken(p.x, p.z, 0.4)) { lath(p, Math.atan2(dz, dx)); last = p; } } };
    // a disc sign on a post (the general driving ban, SSV 2.01: a white disc in a red ring), facing f
    const disc = (g, cx, cy, cz, fx, fz, rO, rI) => { const ux = fz, uz = -fx, n = 12, P = (a, r, e) => [cx + ux * Math.cos(a) * r + fx * e, cy + Math.sin(a) * r, cz + uz * Math.cos(a) * r + fz * e];
      for (const e of [1, -1]) { const out = [cx + fx * e * 2, cy, cz + fz * e * 2], ee = 0.012 * e;
        for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI;
          g.quadO(P(a, rI, ee), P(b, rI, ee), P(b, rO, ee), P(a, rO, ee), e > 0 ? RED : DARK, out); g.triO([cx + fx * ee, cy, cz + fz * ee], P(a, rI, ee), P(b, rI, ee), e > 0 ? WHITE : DARK, out); } } };
    const banSign = (p, fx, fz) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.07, 2.05, 0.07, p.rot, POLE, null, true); disc(g, p.x, p.y + 1.6, p.z, fx, fz, 0.42, 0.32); };
    // the closure opened aside: two laths along the barrier line, the ban sign, cones, marshals (fx, fz: where the closed road is entered from)
    const closure = (s, fx, fz, dir) => { for (const sd of [-1, 1]) { lath(pt(s, sd, 0.35), pt(s, sd, 0.35).rot); { const q = pt(s + dir * 3.2, sd, 0.35); lath(q, q.rot); } }
      const sg = pt(s - dir * 1.5, 1, 0.9); banSign(sg, fx, fz); for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) coneAt(pt(s - dir * (5 + k * 3), sd, 0));
      marshal(pt(s + dir * 2, -1, 1.6), 0); marshal(pt(s + dir * 3.5, -1, 2.1), 1); };
    const extinguisher = (x, z) => { const g = G(x, z), y = gy(x, z); cyl(g, x, y - 0.02, z, 0.13, 0.62, 6, RED, lite(RED, 1.1), 0.13); box(g, x, y + 0.6, z, 0.05, 0.08, 0.05, 0, DARK, null, true); };
    // a marshal post: the marshal, an extinguisher, a white board on a post (no number), facing the cars coming up
    const post = (p, k) => { const g = G(p.x, p.z); box(g, p.x + p.tx * 0.8, p.y - 0.1, p.z + p.tz * 0.8, 0.06, 1.75, 0.06, p.rot, POLE, null, true);
      box(g, p.x + p.tx * 0.8, p.y + 1.25, p.z + p.tz * 0.8, 0.04, 0.45, 0.6, p.rot, WHITE, null, true);
      extinguisher(p.x - p.tx * 0.6 + p.ox * 0.3, p.z - p.tz * 0.6 + p.oz * 0.3); marshal(p, k); cnt.posts++; };
    const canopy = (p, col) => { const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.8, 4, col, lite(col, 1.12), p.rot + PI / 4);
      CR.block(p.x, p.z, 3.2, 3.2, p.rot); };
    const toilet = (p) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, WC, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(WC, 1.25), null, true); CR.block(p.x, p.z, 1.3, 1.3, r); };
    const car = (p, rot, col, kind) => { parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind); CR.block(p.x, p.z, 4.8, 2.1, rot); cnt.vehicles++; };
    const rescue = (p, rot) => {   // the rescue van: white, a red band, a blue light bar
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.94, 0.94, 0.92], 4);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, BLUE, lite(BLUE, 1.2), true); box(g, p.x, y + 0.8, p.z, 4.62, 0.22, 1.93, rot, RED, null, true);
      CR.block(p.x, p.z, 4.9, 2.1, rot); cnt.vehicles++; };
    const hut = (p) => {   // the timing hut: a small white cabin, its window to the road
      const g = G(p.x, p.z), y = lowY(p, 1.4) - 0.05, r = p.rot; box(g, p.x, y, p.z, 2.4, 2.5 + p.y - y, 2.2, r, WHITE, [0.82, 0.83, 0.82], true);
      box(g, p.x - p.ox * 1.11, p.y + 1.2, p.z - p.oz * 1.11, 1.6, 0.7, 0.03, r, GLASS, null, true); CR.block(p.x, p.z, 2.6, 2.4, r); };
    // the Swiss flag on a pole: a red square, the white cross, both faces
    const flag = (p) => { const g = G(p.x, p.z), y = p.y - 0.05, H = 5.2, Wf = 1.3, tx = p.tx, tz = p.tz, nx = p.ox, nz = p.oz;
      box(g, p.x, y, p.z, 0.06, H + 0.1, 0.06, p.rot, POLE, null, true);
      const Q = (u0, u1, v0, v1, e) => [[p.x + tx * u0 + nx * e, y + v0, p.z + tz * u0 + nz * e], [p.x + tx * u1 + nx * e, y + v0, p.z + tz * u1 + nz * e],
        [p.x + tx * u1 + nx * e, y + v1, p.z + tz * u1 + nz * e], [p.x + tx * u0 + nx * e, y + v1, p.z + tz * u0 + nz * e]];
      const top = H - 0.05, bot = top - Wf, u0 = 0.05, u1 = u0 + Wf, cu = (u0 + u1) / 2, cv = (top + bot) / 2, a = Wf * 0.1, b = Wf * 0.3;   // (the cross: arms 1/6 wide, 1/6 longer than wide)
      for (const e of [-1, 1]) { const out = [p.x + tx * cu + nx * e * 3, y + cv, p.z + tz * cu + nz * e * 3];
        g.quadO(...Q(u0, u1, bot, top, 0.01 * e), RED, out); g.quadO(...Q(cu - a, cu + a, cv - b, cv + b, 0.02 * e), WHITE, out); g.quadO(...Q(cu - b, cu + b, cv - a, cv + a, 0.02 * e), WHITE, out); }
      cnt.flags++; };
    const scaffold = (p) => {   // a camera scaffold: a 3 m deck with a rail, the camera, its operator
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, H = 3 + p.y - y;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, WOOD, null, true); box(g, p.x, y + H * 0.5, p.z, 2.07, 0.06, 2.07, p.rot, STEEL, null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, DARK, null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.34, 0.35, 0.38], null, true);
      crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.42, 0.6], staff: true, pose: 0 }, 1); CR.block(p.x, p.z, 2.4, 2.4, p.rot); cnt.staff++; };
    const vehicles = (sa, n, side, ex, red) => { let m = 0;
      for (let s = sa, k = 0; k < n * 3 && m < n; k++, s += 6.2) { const p = pt(s, side, ex); if (!free(p, 2.4, 2.6, 0.95)) continue; claim(p, 2.4);
        const rot = p.rot + (R() < 0.3 ? PI : 0); if (red === m) rescue(p, rot); else car(p, rot, CARS[(m + k) % CARS.length], R() < 0.5 ? 4 : 2); m++; }
      return m; };

    /* ---- the hairpins (def.curves, from the start): straw bales round the outside, three at the inner apex; a marshal; laths before the crowd ---- */
    const corner = (sm) => { let best = null, bd = 1e9; for (const c of T.corners || []) { const a = c.i0 * T.ds, b = c.i1 * T.ds, d = sm < a ? a - sm : sm > b ? sm - b : 0; if (d < bd) { bd = d; best = c; } }
      return best && bd < 25 ? best : null; };
    const hair = (def.curves || []).map(([d]) => { const sm = sStart + d, c = corner(sm), i = T.idx(sm);
      const dir = c ? c.dir : Math.sign(T.k ? T.k[i] : 1) || 1; return { sa: c ? Math.min(c.i0 * T.ds, sm - 12) : sm - 18, sb: c ? Math.max(c.i1 * T.ds, sm + 12) : sm + 18, sm, out: dir > 0 ? -1 : 1 }; });
    hair.forEach((h, k) => {
      for (let s = h.sa - 6, q = 0; s <= h.sb + 6; s += 2.45, q++) bale(pt(s, h.out, 0.75), q);
      for (let q = -1; q <= 1; q++) { const p = pt(h.sm + q * 2.45, -h.out, 0.75); if (!excluded(p.x, p.z)) bale(p, q); }
      // a marshal at each hairpin: past its end, or before it where a landmark's surroundings are kept clear (never inside them)
      for (const s of [h.sb + 9, h.sb + 14, h.sb + 19, h.sa - 9, h.sa - 14]) { const m = pt(s, h.out, 2.0); if (!excluded(m.x, m.z)) { marshal(m, k); break; } }
      if (C.laths) { lathRow(h.sm - 20, h.sm + 20, h.out, 1.55); if (C.laths > 1) lathRow(h.sm - 20, h.sm + 20, -h.out, 1.45); }
      if (C.laths) coneAt(pt(h.sa - 10, h.out, 0));
    });
    if (C.moreBales) for (const c of T.corners || []) { const sa = c.i0 * T.ds, sb = c.i1 * T.ds; if (c.sev < 2 || sa < sStart + 40 || sb > sFin - 40 || hair.some((h) => sb > h.sa - 30 && sa < h.sb + 30)) continue;
      const out = c.dir > 0 ? -1 : 1; for (let s = sa, q = 0; s <= sb; s += 2.45, q++) bale(pt(s, out, 0.75), q); }

    /* ---- the start: the closure just past the start line (»za štartom«, docs/proge/furka-dan-dirke.md; opened aside), the start's area behind the grid ---- */
    {
      const s0 = sStart;
      closure(s0 + 14, -pt(s0, 1, 0).tx, -pt(s0, 1, 0).tz, 1);   // (past the line: where the road is entered from below, the barriers opened)
      if (C.paddock) {
        const sd = calmer(s0 - 50, s0 - 6, 6);
        for (let k = 0, s = s0 - 50; k < C.paddock; k++) { const p = spot(s, s + 20, sd, [5.5, 7.5, 9.5], 2.3, 3, 0.8); if (p) { canopy(p, TENTS[k % TENTS.length]); s = p.s + 5; } }
        vehicles(s0 - 46, C.paddock + 1, -sd, 5, 0);
        for (let k = 0; k < C.paddock * 2; k++) { const p = spot(s0 - 64 - k * 1.4, s0 - 56 - k * 1.4, sd, [4.2, 5.4], 0.6, 1.5, 0.6); if (p) toilet(p); }
        for (let k = 0; k < C.flags; k++) { const p = spot(s0 + 4 + k * 6, s0 + 10 + k * 6, k % 2 ? 1 : -1, [1.6, 2.2, 2.9, 3.6], 0.4, 1.2, 1.5); if (p) flag(p); }
        marshal(pt(s0 - 4, sd, 1.8), 2);
      }
    }

    /* ---- marshal posts along the road (C.posts m apart; in sight of each other at ~200 m), on the calmer side ---- */
    if (C.posts) for (let s = sStart + C.posts * 0.6, k = 0; s < sFin - 80; s += C.posts, k++) {
      if (hair.some((h) => Math.abs(s - h.sm) < 45)) continue; const sd = calmer(s, s + 30, 2.5), p = spot(s, s + 30, sd, [1.7, 2.3, 3.0], 0.9, 1.4, 1.0) || spot(s, s + 30, -sd, [1.7, 2.3, 3.0], 0.9, 1.4, 1.0); if (p) post(p, k); }

    /* ---- the finish: the rescue van, the timing hut, marshals past the line, the closure towards the pass ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 8, Math.min(sMax, s1 + 50), 6);
      vehicles(Math.min(sMax, s1 + 20), 1 + (C.paddock ? 1 : 0), sd, 5.5, 0);
      for (let k = 0; k < 3; k++) marshal(pt(Math.min(sMax, s1 + 12 + k * 1.6), -sd, 1.8 + (k % 2) * 0.6), k);
      if (C.paddock) { const h = spot(s1 - 8, s1 + 6, -sd, [2.5, 3.5, 4.5], 1.6, 2, 1.2); if (h) hut(h);
        const p = spot(s1 + 26, Math.min(sMax, s1 + 46), -sd, [5.5, 7.5], 2.3, 3, 0.9); if (p) canopy(p, TENTS[C.paddock > 1 ? 1 : 0]);
        for (let k = 0; k < C.flags; k++) { const f = spot(s1 - 14 + k * 5, s1 - 10 + k * 5, k % 2 ? sd : -sd, [1.6, 2.2, 2.9, 3.6], 0.4, 1.2, 1.5); if (f) flag(f); } }
      const se = Math.min(sMax - 4, s1 + 150), e = pt(se, 1, 0); closure(se, e.tx, e.tz, -1);   // (before the concrete blocks at ~190 m: from the pass the road is closed)
      for (let k = 0; k < 4; k++) for (const s2 of [-1, 1]) coneAt(pt(s1 + 6 + k * 2.6, s2, 0));
    }

    /* ---- C: the camera scaffold above the third hairpin ---- */
    if (C.cam && hair[2]) { const h = hair[2], p = spot(h.sb + 14, h.sb + 50, h.out, [6, 8, 10], 1.6, 3, 1.3); if (p) scaffold(p); }

    o.out.furkaDan = cnt;
    return r0;
  };
})();
