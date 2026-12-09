/* Bâlea, Romania: the race day beside the closed road (docs/proge/balea-dan-dirke.md). Its own builder, wrapped round the pass's own
   landmarks (PL_LOOK.balea.extra, js/world-balea.js), called by the shared world of the passes (js/world-prelaz.js) before its crowd is finished.
   As a closure of the Transfăgărășan is done there: the road shut below the start by a patrol car, red-and-white plastic barriers and cones;
   marshals in hi-vis at the hairpins, the start and the finish, each post with its extinguisher; the mountain rescue's 4x4 and an ambulance;
   red-and-white tape along the verges where people stand; straw bales on the outside of the hairpins; a few one-colour canopies and portable
   toilets on the car park at the lake. Three sizes (docs/vprasanja.md, card dd-balea): A modest, B medium (recommended), C full. No lettering, no
   emblems, no names; no more spectators than the pass's own. Everything is static scenery in the builder's chunks (no new material) and stands at
   or beyond the barrier line: nothing here collides, the driving is unchanged. The people go into the builder's instanced crowd as staff.
   On after »ok« (ON below), size C; ?dd=A, ?dd=B, ?dd=C or ?dd=0 (none) in the address still choose. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.balea) return;
  const API = World.api, { TAU, box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const ON = true;           // »ok« on the card dd-balea (9. 12.): on, the chosen size shows without the address (?dd=0: none)
  const RECOMMENDED = 'C';   // the chosen size (decision 9. 12.: C)
  const size = () => {
    let q = null; try { const m = /[?&]dd=([^&#]*)/.exec(location.search || ''); if (m) q = decodeURIComponent(m[1]).toUpperCase(); } catch (e) { q = null; }
    if (q === 'A' || q === 'B' || q === 'C') return q;
    if (q === '0') return null;
    return q != null || ON ? RECOMMENDED : null;
  };

  const L = API.PL_LOOK.balea, prev = L.extra;
  L.extra = (a) => { if (prev) prev(a); const z = size(); if (z && a.CR) dan(a, z); };

  function dan(K, Z) {
    const R = rng(15550), B = Z !== 'A', C = Z === 'C', PI = Math.PI, { scen, CR, sStart, sFin } = K;
    const sMax = (T.N - 3) * T.ds;
    const RED = [0.84, 0.12, 0.1], WHITE = [0.94, 0.94, 0.92], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.52, 0.54], STEEL = [0.66, 0.68, 0.7];
    const STRAW = [0.84, 0.72, 0.42], TYRE = [0.13, 0.13, 0.14], BLUE = [0.12, 0.3, 0.7], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.36, 0.64], [0.76, 0.2, 0.16], [0.86, 0.72, 0.22]];   // canopies: one colour each, no print
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.56, 0.46]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.72], [0.62, 0.72, 0.84]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = caGround, near = (x, z) => vrNear(x, z).dd, G = (x, z) => scen.get(x, z);

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return K.inLake(x, z); };   // a landmark (or the lake) is here
    const crK = new Set((CR.circ || []).map(e => e.x + ',' + e.z + ',' + e.r));   // the spectators' circles: the barrier line's things (tape, bales, cones) stand in front of them
    const line = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e) || crK.has(e.x + ',' + e.z + ',' + e.r)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return K.inLake(x, z); };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, maxRough) => near(p.x, p.z) >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.8 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    // the first free place for a thing of radius r between sa and sb on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { const st = sb >= sa ? 3 : -3; for (let s = sa; st > 0 ? s <= sb : s >= sb; s += st) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    // a free place round (cx, cz) within rad (the car park by the lake)
    const round = (cx, cz, rad, r, rot) => { for (let k = 0; k < 40; k++) { const a = R() * TAU, d = rad * Math.sqrt(R()), p = { x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d };
      p.y = gy(p.x, p.z); p.rot = rot; p.ox = Math.cos(rot + PI / 2); p.oz = Math.sin(rot + PI / 2); if (free(p, r, r + 4.5, 0.6)) return claim(p, r); } return null; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); };
    const extinguisher = (x, z) => { const g = G(x, z), y = gy(x, z); cyl(g, x, y - 0.02, z, 0.09, 0.6, 6, RED, lite(RED, 1.1)); };
    const marshal = (p, k) => { if (!man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0)) return; extinguisher(p.x + p.tx * 0.7, p.z + p.tz * 0.7); };   // a post: the marshal facing the road, the extinguisher by them
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const rw = (p, k, rot) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED, y = lowY(p, 0.7) - 0.03;   // a red-and-white plastic road barrier (water-filled), 1.2 m
      box(g, p.x, y, p.z, 1.2, 0.5 + p.y - y, 0.42, rot == null ? p.rot : rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.2, 0.32, 0.24, rot == null ? p.rot : rot, c, lite(c, 1.05), true); };
    const tape = (sa, sb, side, ex) => {   // red-and-white tape on thin posts at 0.9 m (its bands drawn span by span)
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (near(p.x, p.z) < 0.4 || line(p.x, p.z)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.05, 0.04, p.rot, POLE, null, true); K.hold(p.x, p.z, 0.1);
        if (a) for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, P = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h, a.z + (p.z - a.z) * t];
          dq(g, P(t0, 0.86), P(t1, 0.86), P(t1, 0.94), P(t0, 0.94), (k + j) % 2 ? WHITE : RED, [p.ox, p.oz]); }
        a = p; k++; }
    };
    const bale = (p, two) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.04, r = p.rot + (R() - 0.5) * 0.12;   // a straw bale, 1.2 x 0.5 x 0.45, one or two high
      box(g, p.x, y, p.z, 1.2, 0.45 + p.y - y, 0.5, r, STRAW, lite(STRAW, 1.08), true); if (two) box(g, p.x, p.y + 0.45, p.z, 1.2, 0.45, 0.5, r + (R() - 0.5) * 0.1, lite(STRAW, 0.96), lite(STRAW, 1.06), true); };
    const tyres = (p) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.02; for (let k = 0; k < 4; k++) cyl(g, p.x, y + k * 0.21, p.z, 0.32, 0.21, 7, TYRE, [0.2, 0.2, 0.21]); };   // a stack of old tyres
    const car = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const lightbar = (p, rot, y, col) => box(G(p.x, p.z), p.x, y, p.z, 0.22, 0.12, 1.2, rot, [0.88, 0.88, 0.9], col, true);
    const patrol = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.9, 0.9, 0.9], 0);   // a patrol car: white, a blue band, the blue lights; no lettering
      box(g, p.x, y + 0.5, p.z, 4.42, 0.14, 1.83, rot, BLUE, null, true); lightbar(p, rot, y + 1.32, [0.2, 0.36, 0.95]); };
    const rescue = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.82, 0.12, 0.1], 3);   // the mountain rescue's 4x4: red, a white band
      box(g, p.x, y + 0.66, p.z, 4.42, 0.14, 1.93, rot, WHITE, null, true); lightbar(p, rot, y + 1.5, [0.2, 0.36, 0.95]); };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.9], 4);   // an ambulance: white, a red band
      box(g, p.x, y + 0.78, p.z, 4.62, 0.16, 1.95, rot, RED, null, true); lightbar(p, rot, y + 1.84, [0.2, 0.36, 0.95]); };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
      box(g, p.x, p.y, p.z + 0.0, 1.8, 0.74, 0.7, p.rot, [0.9, 0.9, 0.9], null, true);   // a folding table under it
    };
    const toilet = (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // a portable toilet, door towards the road
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); };
    const steelFence = (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3; box(g, p.x + c * d, y + 0.2, p.z + s * d, 0.03, 0.86, 0.03, p.rot, STEEL, null, true); }
    };
    const scaffold = (p) => {   // a camera's scaffold, 2 x 2 x 3 m, a platform with a rail, the cameraman on it
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, top = p.y + 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, top - y + 1, 0.06, p.rot, STEEL, null, true);
      for (const h of [1, 2]) { box(g, p.x - s * 1, p.y + h, p.z + c * 1, 2, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x + s * 1, p.y + h, p.z - c * 1, 2, 0.05, 0.05, p.rot, STEEL, null, true); }
      box(g, p.x, top, p.z, 2.1, 0.08, 2.1, p.rot, [0.6, 0.5, 0.36], null, true); box(g, p.x, top + 0.95, p.z, 2.1, 0.05, 2.1, p.rot, STEEL, null, true);
      crowdPut(CR, p.x, top + 0.08, p.z, -p.ox, -p.oz, { col: [0.2, 0.24, 0.3], staff: true, pose: 5 }, 1);
    };

    /* ---- where: the start, the finish and the hairpins in the race (def.curves past the start) ---- */
    const hp = [];
    for (const [d] of T.def.curves || []) { const s = sStart + d; if (d < 40 || s > sFin - 30) continue; const i = T.idx(s), a = Math.max(0, i - 6), b = Math.min(T.N - 1, i + 6);
      const turn = Math.sign(T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b]) || 1; hp.push({ s, out: -turn }); }

    /* ---- the closure below the start: the patrol car, red-and-white barriers and cones across the end of the road ---- */
    {
      const s0 = 4, q = crAt(s0), rotX = Math.atan2(q.nz, q.nx);
      for (let o = -q.bl + 0.7, k = 0; o < q.br - 0.5; o += 1.25, k++) { const x = q.px + q.nx * o + q.tx * 1.4, z = q.pz + q.nz * o + q.tz * 1.4; rw({ x, z, y: gy(x, z), rot: rotX }, k, rotX); }
      const pc = spot(6, 40, 1, [2.6, 4], 2.6, 2.4, 1.1) || spot(6, 40, -1, [2.6, 4], 2.6, 2.4, 1.1);
      if (pc) { patrol(pc, pc.rot + 0.3); man(pc.x - pc.ox * 1.6 + pc.tx * 2.6, pc.z - pc.oz * 1.6 + pc.tz * 2.6, -pc.ox, -pc.oz, [0.16, 0.2, 0.32], 0); }
      for (let k = 0; k < 4; k++) { const x = q.px + q.nx * (k - 1.5) * 2.2 + q.tx * 4.5, z = q.pz + q.nz * (k - 1.5) * 2.2 + q.tz * 4.5; trafficCone({ x, z, y: gy(x, z), rot: 0 }); }
    }

    /* ---- marshals: the start, the finish, both sides of every hairpin (B: a post every ~350 m between) ---- */
    let nM = 0;
    const post = (sa, sb, side) => { const p = spot(sa, sb, side, [1.4, 2.2, 3.2], 0.8, 1.6, 1.4); if (p) marshal(p, nM++); };
    post(sStart - 14, sStart - 30, -1); post(sStart + 10, sStart + 26, 1);
    post(sFin - 10, sFin - 30, 1); post(sFin + 6, sFin + 20, -1);
    for (const h of hp) { post(h.s - 34, h.s - 50, h.out); post(h.s + 30, h.s + 46, -h.out); post(h.s - 2, h.s + 10, h.out); }
    if (B) for (let s = sStart + 180; s < sFin - 120; s += 350) { if (hp.some(h => Math.abs(h.s - s) < 90)) continue; post(s, s + 30, R() < 0.5 ? -1 : 1); }

    /* ---- the hairpins: cones on the apex's outside; B: straw bales along the outside, tape where people stand; C: tyre stacks at the exits ---- */
    for (const h of hp) {
      for (let k = -2; k <= 2; k++) { const p = pt(h.s + k * 4, h.out, 0.35); if (near(p.x, p.z) > 0.3 && !line(p.x, p.z)) trafficCone(p); }
      if (B) {
        for (let d = -18; d <= 18; d += 1.25) { const p = pt(h.s + d, h.out, 0.9); if (near(p.x, p.z) < 0.6 || line(p.x, p.z) || taken(p.x, p.z, 0.5)) continue; bale(p, Math.abs(d) < 8); K.hold(p.x, p.z, 0.6); }
        for (const sd of [-1, 1]) tape(h.s - 24, h.s + 24, sd, sd === h.out ? 1.8 : 1.2);
      }
      if (C) for (const d of [22, 25, 28]) { const p = pt(h.s + d, h.out, 0.9); if (near(p.x, p.z) > 0.6 && !line(p.x, p.z) && !taken(p.x, p.z, 0.4)) { tyres(p); K.hold(p.x, p.z, 0.4); } }
    }

    /* ---- the start: the ambulance and the rescue's 4x4 by the road behind the grid; B: tape along the verges; C: canopies and the service vans ---- */
    { const p = spot(sStart - 40, sStart - 120, -1, [3, 5, 8], 2.8, 2.6, 1.2) || spot(sStart - 40, sStart - 120, 1, [3, 5, 8], 2.8, 2.6, 1.2); if (p) ambulance(p, p.rot); }
    if (B) for (const sd of [-1, 1]) tape(sStart - 60, sStart + 60, sd, 1.1);
    if (C) {
      for (let k = 0; k < 3; k++) { const p = spot(sStart - 60 - k * 18, sStart - 150, k % 2 ? 1 : -1, [4.5, 7, 10], 2.2, 4, 0.9); if (p) canopy(p, pick(TENTS)); }
      for (let k = 0; k < 3; k++) { const p = spot(sStart - 70 - k * 20, sStart - 200, k % 2 ? -1 : 1, [3, 5, 8], 2.8, 2.6, 1.2); if (p) car(p, p.rot + (R() - 0.5) * 0.3, pick(CARS), R() < 0.6 ? 4 : 5); }
      for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const p = pt(sStart - 20 + k * 2.56, sd, 1.9); if (near(p.x, p.z) >= 0.3 && !line(p.x, p.z)) steelFence(p); }
      const h = hp[hp.length - 2]; if (h) { const p = spot(h.s - 6, h.s - 40, h.out, [6, 9, 12], 1.6, 5, 1.6); if (p) scaffold(p); }
    }

    /* ---- the finish and the car park at the lake: the rescue's 4x4 (A on); B: canopies and toilets; C: more of them, the steel fences at the line ---- */
    {
      const pf = K.padF, rot = pf ? Math.atan2(T.tz[pf.i], T.tx[pf.i]) : 0;
      const p = (pf && round(pf.x, pf.z, pf.r * 0.8, 2.8, rot)) || spot(sFin + 20, sFin + 80, 1, [3, 5, 8], 2.8, 2.6, 1.2) || spot(sFin + 20, sFin + 80, -1, [3, 5, 8], 2.8, 2.6, 1.2);
      if (p) { rescue(p, p.rot + 0.2); man(p.x + Math.cos(p.rot) * 3, p.z + Math.sin(p.rot) * 3, -p.ox, -p.oz, [0.82, 0.12, 0.1], 0); }
      if (B && pf) {
        for (let k = 0; k < (C ? 5 : 3); k++) { const c = round(pf.x, pf.z, pf.r, 2.2, rot + (k % 2) * PI / 2); if (c) canopy(c, k === 0 ? TENTS[0] : pick(TENTS)); }
        for (let k = 0; k < (C ? 4 : 2); k++) { const t = round(pf.x, pf.z, pf.r * 1.1, 0.8, rot); if (t) toilet(t, WC[k % 2]); }
      }
      if (B) for (const sd of [-1, 1]) tape(sFin - 50, sFin + 10, sd, 1.1);
      if (C) for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const q = pt(sFin - 30 + k * 2.56, sd, 1.9); if (near(q.x, q.z) >= 0.3 && !line(q.x, q.z)) steelFence(q); }
    }
  }
})();
