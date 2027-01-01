/* Trebević: the race day beside the road (World.ext.trebevicDan, called once by LOOK.extra in js/world-trebevic.js).
   There is no public picture of a car race or of a closure on this road (Dolovi, Vidikovac, Draguljac); what stands here is how a hill
   climb in Bosnia and Herzegovina looks on its day, by the national club's hill-climb rules and the published pictures of the climbs in the
   country: the road closed below the start with red-and-white plastic barriers and a police car, red-and-white tape on stakes where people
   must not stand, square straw bales round the outside of the hairpins and stacked tyres where the road runs at trees or rock, marshal posts
   (a marshal in an orange vest with a yellow flag, a red extinguisher on the ground), one-colour canopies and the timing hut at the start,
   the ambulance and the fire engine below the start, a tow truck and a second ambulance above the finish, and very few people watching.
   No lettering, no emblems, no names. Static scenery in the builder's chunks (no new material, no new draw call), all of it at or beyond
   the barrier line: out of the cars' reach, nothing here collides; driving is not touched. Own random stream.
   MOZNOST: 'A' the least (tape, bales, marshals, one canopy, the police at the closure), 'B' adds the tyres, the
   plastic barriers, the rescue vehicles, more canopies and a taped spectator place at Vidikovac with a few people, 'C' adds a few small
   tents and people on the meadows of the ridge and their cars. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, caGround, clamp, cone, cyl, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const MOZNOST = 'A';   // default A (the user's decision, 22. 12.; C before, 9. 12.); 'A', 'B' or 'C': docs/slike/trebevic-dan-dirke/

  World.ext.trebevicDan = function ({ scen, excluded, out, roadDist, marks }) {
    const M = MOZNOST === 'A' ? 1 : MOZNOST === 'C' ? 3 : 2, R = rng(5207), PI = Math.PI;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.px.length - 3) * T.ds;
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.12, 0.1], STRAW = [0.84, 0.74, 0.44], STRAW2 = [0.9, 0.82, 0.54], TYRE = [0.14, 0.14, 0.15], STAKE = [0.56, 0.44, 0.3];
    const ORANGE = [0.98, 0.46, 0.08], YELLOW = [0.97, 0.84, 0.12], JEANS = [0.22, 0.28, 0.4], SKIN = [0.86, 0.68, 0.54], POLE = [0.52, 0.52, 0.54], BLUE = [0.12, 0.3, 0.7];
    const TENTS = [[0.92, 0.92, 0.9], [0.18, 0.38, 0.7], [0.8, 0.16, 0.14]];   // canopies: one colour each, no print
    const SHIRTS = [[0.84, 0.16, 0.14], [0.2, 0.36, 0.66], [0.95, 0.95, 0.94], [0.3, 0.56, 0.36], [0.95, 0.78, 0.2], [0.55, 0.62, 0.7], [0.7, 0.36, 0.5]];
    const CARS = [[0.9, 0.9, 0.88], [0.66, 0.68, 0.7], [0.78, 0.74, 0.64], [0.36, 0.56, 0.74], [0.66, 0.16, 0.14]];   // (no black or very dark cars)
    const DOMES = [[0.36, 0.52, 0.4], [0.82, 0.5, 0.2], [0.3, 0.46, 0.66], [0.72, 0.7, 0.5]];
    const pick = (a) => a[Math.floor(R() * a.length)], lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const view = marks.find(m => m[0] === 'view');
    const st = { tape: 0, bales: 0, tyres: 0, marshals: 0, canopies: 0, vehicles: 0, barriers: 0, people: 0, tents: 0 };

    // a point ex metres beyond the barrier line on side (+1 the right) at s (from the road's first point): place, ground, heading, outward unit vector
    const pt = (s, side, ex) => { s = clamp(s, 2, sMax); const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: caGround(x, z), rot: T.hd[i], tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, off: bar + ex, s, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = caGround(x + r, z), b = caGround(x - r, z), c = caGround(x, z + r), d = caGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const lowY = (p, r) => Math.min(p.y, caGround(p.x + r, p.z), caGround(p.x - r, p.z), caGround(p.x, p.z + r), caGround(p.x, p.z - r));
    // the road's own leg is the nearest (not the next leg of a hairpin), no landmark or the builder's furniture, none of ours, level enough
    const clear = (p, r) => roadDist(p.x, p.z) >= Math.min(p.off - 1.5, p.off * 0.85) + r * 0.5 && !excluded(p.x, p.z) && !taken(p.x, p.z, r);   // (a little slack inside a bend)
    const free = (p, r, maxRough) => clear(p, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.8 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    for (const m of ((API.PL_LOOK || {}).trebevic || {}).obMesta || []) mine.push(m);   // (the roadside's benches, guideposts, shelters and the like: js/world-trebevic-obcestje.js)
    for (const m of marks) if (m[0] === 'bridge') mine.push([T.px[m[5]], T.pz[m[5]], Math.max(T.br[m[5]], T.bl[m[5]]) + 5]);   // (the footbridge's piers)
    const spot = (sa, sb, side, exs, r, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, maxRough)) return claim(p, r); } return null; };
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, caGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    // two faces of one flat quad (n: roughly its normal, x and z)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const person = (p, fx, fz, shirt, legs) => {   // a standing figure: legs, the body, the head (about 1.75 m), facing (fx, fz)
      const g = G(p), r = Math.atan2(fz, fx), y = p.y - 0.03, n0 = g.P.length / 3;
      box(g, p.x, y, p.z, 0.24, 0.84, 0.36, r, legs || JEANS, null, true); box(g, p.x, y + 0.82, p.z, 0.28, 0.62, 0.46, r, shirt, null, true);
      box(g, p.x, y + 1.46, p.z, 0.2, 0.24, 0.2, r, SKIN, lite(SKIN, 0.7), true); claim(p, 0.4); API.begMark(g, n0, p.x, p.y, p.z, Math.atan2(fx, fz));
    };
    const marshal = (p) => {   // a marshal: the orange vest, a yellow flag furled on its stick, the red extinguisher at the feet
      const fx = -p.ox, fz = -p.oz; person(p, fx, fz, ORANGE); st.marshals++;
      const g = G(p), hx = p.x + p.tx * 0.32, hz = p.z + p.tz * 0.32, hy = caGround(hx, hz);
      box(g, hx, hy + 0.55, hz, 0.03, 1.0, 0.03, p.rot, POLE, null, true); box(g, hx, hy + 1.18, hz, 0.04, 0.34, 0.12, p.rot, YELLOW, null, true); { const m = g.beg[g.beg.length - 1]; if (G(p) === g) m[1] = g.P.length / 3 - m[0]; }   // (the flag goes with its marshal)
      const ex = p.x - p.tx * 0.45 + p.ox * 0.2, ez = p.z - p.tz * 0.45 + p.oz * 0.2; cyl(g, ex, caGround(ex, ez) - 0.02, ez, 0.09, 0.52, 6, RED, RED);
    };
    // red-and-white tape on wooden stakes, 1 m up, the stripes half a metre each
    const tape = (sa, sb, side, ex) => {
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex);
        if (!clear(p, 0.1) || p.y < T.hy[T.idx(s)] - 4) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.05, 1.2, 0.05, p.rot, STAKE, null, true);   // P11
        if (a) for (let k = 0; k < 6; k++) { const u0 = k / 6, u1 = (k + 1) / 6, L = (u) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u, a.z + (p.z - a.z) * u];
          const A = L(u0), B = L(u1); dq(g, [A[0], A[1] + 0.92, A[2]], [B[0], B[1] + 0.92, B[2]], [B[0], B[1] + 1.0, B[2]], [A[0], A[1] + 1.0, A[2]], k % 2 ? WHITE : RED, [p.ox, p.oz]); }
        });   // P11
        a = p; st.tape++; }
    };
    const bale = P11('bala', (p, up) => { const g = G(p), y = lowY(p, 0.6) - 0.04 + (up ? 0.44 : 0), r = p.rot + (R() - 0.5) * 0.12, c = R() < 0.5 ? STRAW : STRAW2;   // a small square bale, 1.0 x 0.45 x 0.5   // P11
      box(g, p.x, y, p.z, 1.0, 0.46 + (up ? 0 : p.y - lowY(p, 0.6)), 0.5, r, c, lite(c, 1.06), true); st.bales++; });   // P11
    const tyres = P11('gume', (p, n) => { const g = G(p), y = lowY(p, 0.35) - 0.03;   // a stack of n car tyres, bolted together   // P11
      cyl(g, p.x, y, p.z, 0.33, 0.21 * n + p.y - y, 8, TYRE, [0.1, 0.1, 0.11], 0.33); st.tyres++; });   // P11
    const plastic = P11('voda', (p, k) => { const g = G(p), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.9, 0.82 + p.y - lowY(p, 0.8), 0.45, p.rot, c, lite(c, 1.04), true); st.barriers++; });   // water-filled, red and white in turn   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.24, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.32, p.z, 2.16, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4); st.canopies++;
    });   // P11
    const table = P11('miza_zl', (p) => { const g = G(p); box(g, p.x, p.y - 0.02, p.z, 1.6, 0.74, 0.7, p.rot, WHITE, WHITE, true); });   // P11
    const hut = P11('trdno', (p) => {   // the timing hut: a white box on blocks, its window towards the road   // P11
      const g = G(p), y = lowY(p, 1.2) - 0.05, r = p.rot; box(g, p.x, y, p.z, 2.2, 2.4 + p.y - y, 1.9, r, WHITE, lite(WHITE, 0.96), true);
      box(g, p.x - p.ox * 0.96, p.y + 1.15, p.z - p.oz * 0.96, 1.6, 0.6, 0.04, r, [0.3, 0.38, 0.46], null, true);
      box(g, p.x, p.y + 2.4, p.z, 2.4, 0.1, 2.1, r, [0.6, 0.6, 0.62], null, true);
    });   // P11
    const lights = (g, x, y, z, rot, col) => box(g, x, y, z, 0.22, 0.12, 1.1, rot, [0.9, 0.9, 0.92], col, true);
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02;   // white with a blue band, the blue light bar
      parkedCar(g, p.x, y, p.z, rot, WHITE, 0, undefined, true); box(g, p.x, y + 0.62, p.z, 4.42, 0.16, 1.82, rot, BLUE, null, true); lights(g, p.x, y + 1.44, p.z, rot, [0.25, 0.4, 0.95]); st.vehicles++; };
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02;   // a white van, a red band, the blue light bar
      parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true); box(g, p.x, y + 0.74, p.z, 4.62, 0.18, 1.93, rot, RED, null, true); lights(g, p.x, y + 1.84, p.z, rot, [0.25, 0.4, 0.95]); st.vehicles++; };
    const truck = (p, rot, col, flat) => {   // the fire engine (red, a closed body) or the tow truck (orange, a flat bed): cab ahead, +x along rot
      const g = G(p), y = lowY(p, 3) + 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.2, 2.3]) { const [x, z] = at(d); box(g, x, y, z, 1.0, 1.0, 2.36, rot, TYRE, null, true); }
      { const [x, z] = at(2.5); box(g, x, y + 0.55, z, 1.9, 2.25, 2.4, rot, col, lite(col, 1.08), true); box(g, x + c * 0.96, y + 1.7, z + s * 0.96, 0.04, 0.8, 2.1, rot, [0.24, 0.3, 0.36], null, true); lights(g, x, y + 2.8, z, rot, flat ? [0.98, 0.6, 0.1] : [0.25, 0.4, 0.95]); }
      { const [x, z] = at(-1.0); if (flat) { box(g, x, y + 0.75, z, 5.0, 0.3, 2.4, rot, [0.55, 0.56, 0.58], null, true); box(g, x - c * 1.2, y + 1.05, z - s * 1.2, 0.3, 0.9, 0.3, rot, col, null, true); }
        else { box(g, x, y + 0.55, z, 5.0, 2.45, 2.42, rot, col, lite(col, 1.05), true); box(g, x, y + 1.2, z, 5.03, 0.12, 2.45, rot, WHITE, null, true); } }
      st.vehicles++;
    };
    const car = (p, rot) => { parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, rot, pick(CARS)); st.vehicles++; };
    const dome = P11('sotor', (p, col) => { const g = G(p), y = lowY(p, 1.2) - 0.05, r = 1.0 + R() * 0.4;   // a small tent   // P11
      cyl(g, p.x, y, p.z, r, r * 0.5 + p.y - y, 6, col, lite(col, 1.08), r * 0.7); cone(g, p.x, p.y + r * 0.5, p.z, r * 0.7, r * 0.32, 6, lite(col, 1.08), lite(col, 1.16), 0); st.tents++; });   // P11

    /* ---- the groups ---- */
    const leveller = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += rough(p.x, p.z, 2) + (clear(p, 2) ? 0 : 4); b += rough(q.x, q.z, 2) + (clear(q, 2) ? 0 : 4); } return a <= b ? 1 : -1; };
    const nose = (p) => Math.atan2(-p.oz, -p.ox);   // a vehicle's heading facing the road
    const people = (sa, sb, side, exs, n, step) => { let m = 0;   // a few people standing apart, facing the road
      for (let s = sa; s <= sb && m < n; s += step) { const p = pt(s + (R() - 0.5) * 1.2, side, pick(exs)); if (!free(p, 0.6, 0.7)) continue; person(p, -p.ox + (R() - 0.5) * 0.5, -p.oz + (R() - 0.5) * 0.5, pick(SHIRTS)); st.people++; m++; } };

    // the closure below the start: red-and-white barriers across the road's first metres beyond the barrier line, the police car beside them
    {
      for (const side of [-1, 1]) for (let k = 0; k < (M >= 2 ? 3 : 0); k++) { const p = pt(6, side, 0.5 + k * 1.95); if (clear(p, 0.4)) plastic({ ...p, rot: p.rot + PI / 2 }, k + (side > 0 ? 1 : 0)); }
      const sd = leveller(10, 40, 4), p = spot(12, 40, sd, [3.5, 5], 2.6, 1.0); if (p) police(p, p.rot + PI);
    }

    // the start: tape both sides past the line, the timing hut at the line, canopies and the rescue vehicles below it on the leveller side
    {
      for (const side of [-1, 1]) tape(sStart - 30, sStart + 70, side, 1.2);
      const sd = leveller(sStart - 70, sStart - 12, 6);
      const h = spot(sStart - 14, sStart + 2, sd, [3.4, 4.4], 1.6, 1.0); if (h) { hut(h); const t = pt(h.s - 3, sd, 2.4); if (free(t, 0.9, 0.6)) { claim(t, 0.9); table(t); } }
      const nTent = M >= 2 ? 3 : 1;
      for (let k = 0, s = sStart - 54; k < nTent; k++) { const p = spot(s, s + 12, sd, [5.5, 7.5, 9.5], 2.3, 0.9); if (p) { canopy(p, TENTS[k % TENTS.length]); s = p.s + 4.4; } }
      if (M >= 2) { const a = spot(sStart - 90, sStart - 50, -sd, [3.5, 5, 6.5], 2.6, 1.0); if (a) ambulance(a, a.rot);
        const f = spot(sStart - 130, sStart - 80, -sd, [4, 5.5, 7], 4.2, 1.2); if (f) truck(f, f.rot, [0.8, 0.1, 0.08], false); }
      for (let k = 0; k < 2; k++) { const p = pt(sStart + 8 + k * 30, k ? -sd : sd, 2.2); if (free(p, 0.6, 0.9)) marshal(p); }
    }

    // the hairpins: straw bales along the outside (two high in the tightest), stacked tyres at their exits, a marshal before each
    const tight = (T.corners || []).filter(c => c.sev >= (M >= 2 ? 2 : 3) && c.i0 * T.ds > sStart + 60 && c.i1 * T.ds < sFin - 40);
    for (const c of tight) {
      const out_ = -c.dir, s0 = c.i0 * T.ds - 8, s1 = (c.i1 < c.i0 ? c.i1 + T.px.length : c.i1) * T.ds + 8;
      const mid = (s0 + s1) / 2, half = Math.min((s1 - s0) / 2, c.sev >= 3 ? 9 : 5);   // bales only round the apex, where a car runs wide
      for (let s = mid - half; s <= mid + half; s += 1.15) { const p = pt(s, out_, 1.6); if (!clear(p, 0.5) || p.y < T.hy[T.idx(s)] - 3) continue; claim(p, 0.45); bale(p, false); if (c.sev >= 3 && R() < 0.7) bale(p, true); }
      if (M >= 2) for (let k = 0; k < 3; k++) { const p = pt(s1 + 2 + k * 0.7, out_, 2.6 + (k % 2) * 0.66); if (clear(p, 0.35)) { claim(p, 0.35); tyres(p, 4 + (k % 2)); } }
      const m = spot(s0 - 30, s0 - 12, out_, [3.2, 4.2], 0.6, 0.8); if (m) marshal(m);
    }

    // the marshal posts along the rest of the road, about every 450 m, a short run of tape at each
    for (let s = sStart + 300, k = 0; s < sFin - 200; s += 450, k++) {
      if (tight.some(c => Math.abs(c.i0 * T.ds - s) < 70)) continue;
      const sd = k % 2 ? 1 : -1, p = spot(s, s + 24, sd, [2.6, 3.4], 0.6, 0.8) || spot(s, s + 24, -sd, [2.6, 3.4], 0.6, 0.8);
      if (!p) continue; marshal(p); if (M >= 2) tape(p.s - 12, p.s + 12, p.side, 1.1);
    }

    // Vidikovac: a taped place for watching beside the lay-by, a few people behind the tape (B, C)
    if (M >= 2 && view) {
      const [, , , , sd, iv] = view, sv = iv * T.ds;
      for (const d of [-1, 1]) { tape(sv + d * 12, sv + d * 34, sd, 1.4); people(Math.min(sv + d * 13, sv + d * 33), Math.max(sv + d * 13, sv + d * 33), sd, [2.4, 3.2], M >= 3 ? 7 : 4, 2.6); }
    }

    // the finish: tape both sides, the tow truck and a second ambulance above the line, a canopy (B, C)
    {
      for (const side of [-1, 1]) tape(sFin - 50, sFin + 6, side, 1.2);
      const sd = leveller(sFin + 14, sFin + 90, 5);
      if (M >= 2) { const t = spot(sFin + 18, sFin + 100, sd, [4, 5.5, 7], 4.2, 1.2); if (t) truck(t, t.rot, [0.98, 0.56, 0.12], true);
        const a = spot(sFin + 18, sFin + 100, sd, [3.5, 5, 6.5], 2.6, 1.0); if (a) ambulance(a, a.rot + PI);
        const c = spot(sFin - 40, sFin - 14, sd, [5, 7], 2.3, 0.9); if (c) canopy(c, TENTS[0]); }
      const m = pt(sFin - 20, -sd, 2.2); if (free(m, 0.6, 0.9)) marshal(m);
    }

    // C: small camps on the meadows just past Vidikovac and on the ridge before the finish, people about them, their cars nose to the road
    if (M >= 3) for (const [sa, sv] of [[view ? view[5] * T.ds + 36 : sFin - 900, view && view[4]], [sFin - 420, 0]]) {
      const sd = sv || leveller(sa, sa + 60, 9);
      for (let k = 0, t = 0; k < 24 && t < 3; k++) { const p = pt(sa + R() * 60, sd, 7 + R() * 9); if (!free(p, 1.6, 1.3)) continue; claim(p, 1.6); dome(p, pick(DOMES)); t++; }
      people(sa, sa + 60, sd, [2.4, 3.4, 4.6], 7, 4);
      for (let k = 0, n = 0; k < 10 && n < 2; k++) { const p = pt(sa + 4 + k * 6, -sd, 4); if (!free(p, 2.4, 0.9)) continue; claim(p, 2.4); car(p, nose(p)); n++; }
    }

    out.trebevicDan = st;   // (what was built: the tests)
  };
})();
