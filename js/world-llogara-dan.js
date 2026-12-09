/* Llogara, Albania: the race day on the closed old road over the pass (docs/proge/llogara-dan-dirke.md). Its own builder, wrapped round the
   pass's own landmarks (PL_LOOK.llogara.extra, js/world-llogara.js and js/world-realizem15-llogara.js), called by the shared world of the passes
   (js/world-prelaz.js) before its crowd is finished. No motor race is on record on this road; what is: the police closing the whole
   Vlorë–Himarë road for a cycling stage over the pass, and the country's hill climb (Kruja) run by the national club under the FIA's hill-climb
   safety guidelines. So: the road shut at both ends by the police's white 4x4 with a blue band and blue lights, red-and-white plastic barriers
   and cones; marshals in hi-vis at the start, the finish and every hairpin, each post with its extinguisher; an ambulance behind the start, the
   rescue's 4x4 at the paragliders' launch above the finish. B: walls of old tyres on the outside of the hairpins (the forest's four stacked ones and
   the open ones above the sea), red-and-white tape where people stand (the start, the pass, the finish), a post every ~350 m, and on the open
   south face, in the summer sun, a parasol over each post; two canopies and portable toilets by the launch. C: straw bales in front of the tyres
   at the open hairpins, steel fences at the start and the finish, a camera's scaffold at the last hairpin over the sea, the fire service's truck
   at the pass (the summer's forest fires), service vans behind the start. Three sizes (docs/vprasanja.md, card dd-llogara): A modest, B medium
   (recommended), C full. No lettering, no emblems, no names; no more spectators than the pass's own. Everything is static scenery in the
   builder's chunks (no new material) and stands at or beyond the barrier line: nothing here collides, the driving is unchanged. The people go
   into the builder's instanced crowd as staff. Off until »ok« (ON below): until then only with ?dd=A, ?dd=B or ?dd=C (?dd=1: the recommended
   one) in the address. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.llogara) return;
  const API = World.api, { TAU, box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const ON = false;          // after »ok« on the card dd-llogara: true (then the chosen size shows without the address)
  const RECOMMENDED = 'B';   // the size shown when it is on
  const size = () => {
    let q = null; try { const m = /[?&]dd=([^&#]*)/.exec(location.search || ''); if (m) q = decodeURIComponent(m[1]).toUpperCase(); } catch (e) { q = null; }
    if (q === 'A' || q === 'B' || q === 'C') return q;
    if (q === '0') return null;
    return q != null || ON ? RECOMMENDED : null;
  };

  const L = API.PL_LOOK.llogara, prev = L.extra;
  L.extra = function (a) { if (prev) prev.call(this, a); const z = size(); if (z && a && a.CR) dan(a, z); };

  function dan(K, Z) {
    const R = rng(15551), B = Z !== 'A', C = Z === 'C', PI = Math.PI, { scen, CR, sStart, sFin } = K;
    const sMax = (T.N - 3) * T.ds;
    const RED = [0.84, 0.12, 0.1], WHITE = [0.94, 0.94, 0.92], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.52, 0.54], STEEL = [0.66, 0.68, 0.7];
    const STRAW = [0.84, 0.72, 0.42], TYRE = [0.13, 0.13, 0.14], BLUE = [0.12, 0.3, 0.7], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const SHADE = [[0.92, 0.9, 0.84], [0.2, 0.42, 0.7], [0.86, 0.3, 0.2]];   // parasols and canopies: one colour each, no print
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.56, 0.46]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.72], [0.62, 0.72, 0.84]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = caGround, near = (x, z) => vrNear(x, z).dd, G = (x, z) => scen.get(x, z);
    const dS = (s) => s - sStart;   // the distance from the start, as the names of the track's places are given (docs/proge/llogara.md)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const crK = new Set((CR.circ || []).map(e => e.x + ',' + e.z + ',' + e.r));   // the spectators' circles: the barrier line's things stand in front of them
    const inX = (x, z, skipCrowd) => { for (const e of K.excl) { if (K.crSoft.has(e) || (skipCrowd && crK.has(e.x + ',' + e.z + ',' + e.r))) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return K.inLake(x, z); };
    const hard = (x, z) => inX(x, z, false), line = (x, z) => inX(x, z, true);   // a landmark here (hard: also the spectators' places)
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, maxRough) => near(p.x, p.z) >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.8 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { const st = sb >= sa ? 3 : -3; for (let s = sa; st > 0 ? s <= sb : s >= sb; s += st) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const spot2 = (sa, sb, exs, r, dd, maxRough, first) => spot(sa, sb, first || 1, exs, r, dd, maxRough) || spot(sa, sb, -(first || 1), exs, r, dd, maxRough);
    const round = (cx, cz, rad, r, rot) => { for (let k = 0; k < 40; k++) { const a = R() * TAU, d = rad * Math.sqrt(R()), p = { x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d };
      p.y = gy(p.x, p.z); p.rot = rot; p.ox = Math.cos(rot + PI / 2); p.oz = Math.sin(rot + PI / 2); p.tx = Math.cos(rot); p.tz = Math.sin(rot); if (free(p, r, r + 4.5, 0.6)) return claim(p, r); } return null; };
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };
    // the open south face: from the pass on the road runs above the sea without the forest (docs/proge/llogara.md)
    const open = (s) => dS(s) > 1700;

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); };
    const extinguisher = (x, z) => cyl(G(x, z), x, gy(x, z) - 0.02, z, 0.09, 0.6, 6, RED, lite(RED, 1.1));
    const parasol = (x, z, col) => { const g = G(x, z), y = gy(x, z); cyl(g, x, y - 0.05, z, 0.03, 2.3, 4, POLE, POLE); cone(g, x, y + 1.95, z, 1.15, 0.42, 8, col, lite(col, 1.1), 0); };
    const marshal = (p, k) => { if (!man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0)) return;   // a post: the marshal facing the road, the extinguisher by them;
      extinguisher(p.x + p.tx * 0.7, p.z + p.tz * 0.7);                                           // B: under a parasol on the open, sunny south face
      if (B && open(p.s)) parasol(p.x + p.ox * 0.5 - p.tx * 0.3, p.z + p.oz * 0.5 - p.tz * 0.3, SHADE[k % SHADE.length]); };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const rw = (p, k, rot) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED, y = lowY(p, 0.7) - 0.03;   // a red-and-white plastic road barrier (water-filled), 1.2 m
      box(g, p.x, y, p.z, 1.2, 0.5 + p.y - y, 0.42, rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.2, 0.32, 0.24, rot, c, lite(c, 1.05), true); };
    const tape = (sa, sb, side, ex) => {   // red-and-white tape on thin posts at 0.9 m
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (near(p.x, p.z) < 0.4 || line(p.x, p.z)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.05, 0.04, p.rot, POLE, null, true); K.hold(p.x, p.z, 0.1);
        if (a) for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, P = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h, a.z + (p.z - a.z) * t];
          dq(g, P(t0, 0.86), P(t1, 0.86), P(t1, 0.94), P(t0, 0.94), (k + j) % 2 ? WHITE : RED, [p.ox, p.oz]); }
        a = p; k++; }
    };
    const tyres = (p, n) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.02; for (let k = 0; k < n; k++) cyl(g, p.x, y + k * 0.21, p.z, 0.32, 0.21, 7, TYRE, [0.2, 0.2, 0.21]); };   // a stack of old tyres
    const bale = (p) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.04; box(g, p.x, y, p.z, 1.2, 0.45 + p.y - y, 0.5, p.rot + (R() - 0.5) * 0.12, STRAW, lite(STRAW, 1.08), true); };
    const car = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const lightbar = (p, rot, y) => box(G(p.x, p.z), p.x, y, p.z, 0.22, 0.12, 1.2, rot, [0.88, 0.88, 0.9], [0.2, 0.36, 0.95], true);
    const police = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.92], 3);   // the police's white 4x4, a blue band, blue lights; no lettering
      box(g, p.x, y + 0.66, p.z, 4.42, 0.14, 1.93, rot, BLUE, null, true); lightbar(p, rot, y + 1.5); };
    const rescue = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.82, 0.12, 0.1], 3);   // the rescue's 4x4: red, a white band
      box(g, p.x, y + 0.66, p.z, 4.42, 0.14, 1.93, rot, WHITE, null, true); lightbar(p, rot, y + 1.5); };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.9], 4);   // an ambulance: white, a red band
      box(g, p.x, y + 0.78, p.z, 4.62, 0.16, 1.95, rot, RED, null, true); lightbar(p, rot, y + 1.84); };
    const fireTruck = (p, rot) => {   // the fire service's truck: red, a cab and a tank body, 7.5 x 2.4 m, on six wheels
      const g = G(p.x, p.z), y = lowY(p, 3) - 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [p.x + u * c - v * s, p.z + u * s + v * c];
      const cab = at(2.6, 0), body = at(-1, 0); box(g, cab[0], y + 0.55, cab[1], 1.9, 1.95, 2.4, rot, RED, lite(RED, 1.1), true);
      box(g, cab[0] + c * 0.5, y + 1.6, cab[1] + s * 0.5, 0.9, 0.6, 2.2, rot, [0.55, 0.65, 0.72], null, true);   // the windscreen
      box(g, body[0], y + 0.55, body[1], 5.1, 2.25, 2.45, rot, RED, lite(RED, 1.08), true); box(g, body[0], y + 1.45, body[1], 5.12, 0.12, 2.47, rot, WHITE, null, true);
      box(g, cab[0], y + 2.5, cab[1], 0.22, 0.12, 1.2, rot + PI / 2, [0.88, 0.88, 0.9], [0.2, 0.36, 0.95], true);
      for (const u of [2.6, -0.6, -2.4]) for (const v of [-1.1, 1.1]) { const w = at(u, v); box(g, w[0], y, w[1], 0.95, 0.95, 0.34, rot, TYRE, null, true); }
    };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs, a folding table under it
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
      box(g, p.x, p.y, p.z, 1.8, 0.74, 0.7, p.rot, [0.9, 0.9, 0.9], null, true);
    };
    const toilet = (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = p.rot;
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
      for (const h of [1, 2]) { box(g, p.x - s, p.y + h, p.z + c, 2, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x + s, p.y + h, p.z - c, 2, 0.05, 0.05, p.rot, STEEL, null, true); }
      box(g, p.x, top, p.z, 2.1, 0.08, 2.1, p.rot, [0.6, 0.5, 0.36], null, true); box(g, p.x, top + 0.95, p.z, 2.1, 0.05, 2.1, p.rot, STEEL, null, true);
      crowdPut(CR, p.x, top + 0.08, p.z, -p.ox, -p.oz, { col: [0.3, 0.36, 0.46], staff: true, pose: 5 }, 1);
    };
    // the road shut across at s: a row of red-and-white barriers, cones before them, the police's 4x4 beside (dir: the way the closed road lies)
    const closure = (s0, dir, sa, sb) => {
      const q = crAt(clamp(s0, 2, sMax)), rotX = Math.atan2(q.nz, q.nx);
      for (let o = -q.bl + 0.7, k = 0; o < q.br - 0.5; o += 1.25, k++) { const x = q.px + q.nx * o, z = q.pz + q.nz * o; rw({ x, z, y: gy(x, z) }, k, rotX); }
      for (let k = 0; k < 4; k++) { const x = q.px + q.nx * (k - 1.5) * 2.2 - q.tx * dir * 3.2, z = q.pz + q.nz * (k - 1.5) * 2.2 - q.tz * dir * 3.2; trafficCone({ x, z, y: gy(x, z), rot: 0 }); }
      const pc = spot2(sa, sb, [2.6, 4], 2.6, 2.4, 1.1);
      if (pc) { police(pc, pc.rot + 0.3 * dir); man(pc.x - pc.ox * 1.6 + pc.tx * 2.6, pc.z - pc.oz * 1.6 + pc.tz * 2.6, -pc.ox, -pc.oz, [0.18, 0.26, 0.42], 0); }
    };

    /* ---- where: the hairpins in the race (def.curves past the start), turned by the road itself ---- */
    const hp = [];
    for (const [d] of T.def.curves || []) { const s = sStart + d; if (d < 40 || s > sFin - 30) continue; const i = T.idx(s), a = Math.max(0, i - 6), b = Math.min(T.N - 1, i + 6);
      const turn = Math.sign(T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b]) || 1; hp.push({ s, out: -turn }); }

    /* ---- the closures: below the start and beyond the finish (the whole road is shut, as for the cycling stage) ---- */
    closure(Math.max(4, sStart - 150), 1, Math.max(6, sStart - 140), Math.max(30, sStart - 100));
    if (sFin + 120 < sMax) closure(sFin + 110, -1, sFin + 100, sFin + 60);

    /* ---- marshals: the start, the finish, both sides of every hairpin (B: a post every ~350 m between) ---- */
    let nM = 0;
    const post = (sa, sb, side) => { const p = spot(sa, sb, side, [1.4, 2.2, 3.2], 0.8, 1.6, 1.4); if (p) marshal(p, nM++); };
    post(sStart - 14, sStart - 30, -1); post(sStart + 10, sStart + 26, 1);
    post(sFin - 10, sFin - 30, 1); post(sFin + 6, sFin + 20, -1);
    for (const h of hp) { post(h.s - 34, h.s - 50, h.out); post(h.s + 30, h.s + 46, -h.out); }
    if (B) for (let s = sStart + 180; s < sFin - 120; s += 350) { if (hp.some(h => Math.abs(h.s - s) < 90)) continue; post(s, s + 30, R() < 0.5 ? -1 : 1); }

    /* ---- the hairpins: cones on the apex's outside; B: a wall of old tyres along the outside; C: straw bales in front of it where the road is open ---- */
    for (const h of hp) {
      for (let k = -2; k <= 2; k++) { const p = pt(h.s + k * 4, h.out, 0.35); if (near(p.x, p.z) > 0.3 && !line(p.x, p.z)) trafficCone(p); }
      if (B) for (let d = -14; d <= 14; d += 0.7) { const p = pt(h.s + d, h.out, 1.5); if (near(p.x, p.z) < 0.9 || line(p.x, p.z) || taken(p.x, p.z, 0.3)) continue;
        tyres(p, Math.abs(d) < 7 ? 3 : 2); K.hold(p.x, p.z, 0.35); }
      if (C && open(h.s)) for (let d = -9; d <= 9; d += 1.25) { const p = pt(h.s + d, h.out, 0.75); if (near(p.x, p.z) < 0.5 || line(p.x, p.z) || taken(p.x, p.z, 0.5)) continue; bale(p); K.hold(p.x, p.z, 0.6); }
    }

    /* ---- the start: the ambulance by the road behind the grid; B: tape; C: steel fences and the service vans ---- */
    { const p = spot2(sStart - 40, sStart - 110, [3, 5, 8], 2.8, 2.6, 1.2, -1); if (p) ambulance(p, p.rot); }
    if (B) for (const sd of [-1, 1]) tape(sStart - 50, sStart + 50, sd, 1.1);
    if (C) {
      for (let k = 0; k < 3; k++) { const p = spot2(sStart - 60 - k * 16, sStart - 140, [3, 5, 8], 2.8, 2.6, 1.2, k % 2 ? 1 : -1); if (p) car(p, p.rot + (R() - 0.5) * 0.3, pick(CARS), R() < 0.6 ? 4 : 5); }
      for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const p = pt(sStart - 20 + k * 2.56, sd, 1.9); if (near(p.x, p.z) >= 0.3 && !line(p.x, p.z)) steelFence(p); }
    }

    /* ---- the pass (~1720 m) and the viewpoint: B: tape where people stop; C: the fire service's truck ---- */
    { const sP = sStart + 1720;
      if (sP < sFin - 60) {
        if (B) for (const sd of [-1, 1]) tape(sP - 30, sP + 140, sd, 1.4);
        if (C) { const p = spot2(sP - 20, sP + 120, [4, 6, 9], 4.2, 3.6, 1.0); if (p) { fireTruck(p, p.rot); man(p.x + p.tx * 4.6, p.z + p.tz * 4.6, -p.ox, -p.oz, [0.36, 0.3, 0.2], 0); } }
      } }

    /* ---- the last hairpin above the sea: C: the camera's scaffold on its outside ---- */
    if (C) { const h = hp[hp.length - 1]; if (h) { const p = spot(h.s - 6, h.s - 40, h.out, [6, 9, 12], 1.6, 5, 1.6) || spot(h.s + 6, h.s + 40, -h.out, [6, 9, 12], 1.6, 5, 1.6); if (p) scaffold(p); } }

    /* ---- the finish and the paragliders' launch above it: the rescue's 4x4 (A on); B: canopies and toilets, tape; C: steel fences at the line ---- */
    {
      const pf = K.padF, rot = pf ? Math.atan2(T.tz[pf.i], T.tx[pf.i]) : 0;
      const p = (pf && round(pf.x, pf.z, pf.r * 0.8, 2.8, rot)) || spot2(sFin + 20, sFin + 80, [3, 5, 8], 2.8, 2.6, 1.2);
      if (p) { rescue(p, p.rot + 0.2); man(p.x + Math.cos(p.rot) * 3, p.z + Math.sin(p.rot) * 3, -p.ox, -p.oz, [0.82, 0.12, 0.1], 0); }
      if (B && pf) {
        for (let k = 0; k < (C ? 4 : 2); k++) { const c = round(pf.x, pf.z, pf.r, 2.2, rot + (k % 2) * PI / 2); if (c) canopy(c, SHADE[k % SHADE.length]); }
        for (let k = 0; k < (C ? 3 : 2); k++) { const t = round(pf.x, pf.z, pf.r * 1.1, 0.8, rot); if (t) toilet(t, WC[k % 2]); }
      }
      if (B) for (const sd of [-1, 1]) tape(sFin - 50, sFin + 10, sd, 1.1);
      if (C) for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const q = pt(sFin - 30 + k * 2.56, sd, 1.9); if (near(q.x, q.z) >= 0.3 && !line(q.x, q.z)) steelFence(q); }
    }
  }
})();
