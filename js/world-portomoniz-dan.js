/* Porto Moniz, Portugal: the race day on the closed road down from Santa to the town by the sea (docs/proge/portomoniz-dan-dirke.md). Its own
   builder, wrapped round the track's own landmarks (PL_LOOK.portomoniz.extra: js/world-portomoniz.js, js/world-portomoniz-obcestje.js), called by
   the shared world of the passes (js/world-prelaz.js) before its crowd is finished. What the sources show: the road is closed for a day every
   autumn for the island's regional hill climb (run uphill from the town to Santa, 1 + 4 runs, under the international hill-climb safety guidelines), and
   on Madeira only the national police polices the roads. So: at both ends of the road the police (a patrol car, red-and-white plastic barriers and
   cones on the shoulders, behind the barrier line: the field parks past the finish), marshals in orange hi-vis at the start, the finish and the hairpins, each post with its extinguisher; the yellow ambulance behind the
   start, the fire brigade's red vehicle down in the town. B: red-and-white tape where people stand (the start,
   the two viewpoints, the town), a post every ~350 m, stacks of old tyres on the outside of the hairpins, a white canopy and toilets behind the start,
   steel fences along the town's last 20 m. C: more of it: straw bales in front of the tyres, the fire brigade's truck at the upper viewpoint, a
   camera's scaffold above the last hairpins, the service vans behind the start. Three sizes (docs/vprasanja.md, card dd-portomoniz; the user's choice: C, all of it). No lettering,
   no emblems, no names; no spectators beyond the track's own. Everything is static scenery in the builder's chunks (no new material) and stands
   beyond the barrier line, out of a car's reach: nothing here collides, the driving is unchanged. The people go into the builder's instanced crowd as staff. On by
   default (?dd=A, ?dd=B, ?dd=C pick one, ?dd=0 turns it off). Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.portomoniz) return;
  const API = World.api, { TAU, box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const DEF = 'C';   // the user's choice on the card dd-portomoniz: C, all of it
  const size = () => {
    let q = null; try { const m = /[?&]dd=([^&#]*)/.exec(location.search || ''); if (m) q = decodeURIComponent(m[1]).toUpperCase(); } catch (e) { q = null; }
    if (q === 'A' || q === 'B' || q === 'C') return q;
    if (q === '0') return null;
    return DEF;
  };

  const L = API.PL_LOOK.portomoniz, prev = L.extra;
  L.extra = function (a) { const r = prev ? prev.call(this, a) : undefined; const z = size(); if (z && a && a.CR && a.excl && a.exclPush) { const st = dan(a, z); if (a.out) a.out.portomonizDan = st; } return r; };

  function dan(K, Z) {
    const R = rng(32861), B = Z !== 'A', C = Z === 'C', PI = Math.PI, { scen, CR } = K;
    const sStart = K.sStart != null ? K.sStart : T.startS, sFin = K.sFin != null ? K.sFin : T.finishS, sMax = (T.N - 3) * T.ds;
    const st = { size: Z, marshals: 0, cones: 0, barriers: 0, tyres: 0, bales: 0, tape: 0, vehicles: 0, canopies: 0, toilets: 0, fences: 0, scaffold: 0 };
    const RED = [0.84, 0.12, 0.1], WHITE = [0.94, 0.94, 0.92], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.52, 0.54], STEEL = [0.66, 0.68, 0.7];
    const STRAW = [0.84, 0.72, 0.42], TYRE = [0.13, 0.13, 0.14], BLUE = [0.12, 0.3, 0.7], HIO = [1, 0.5, 0.08], AMB = [0.98, 0.84, 0.12];
    const SHADE = [[0.92, 0.9, 0.84], [0.2, 0.42, 0.7], [0.86, 0.3, 0.2]];   // canopies: one colour each, no print
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.56, 0.46]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.72], [0.62, 0.72, 0.84]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = caGround, near = (x, z) => vrNear(x, z).dd, G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const crK = new Set((CR.circ || []).map(e => e.x + ',' + e.z + ',' + e.r));   // the spectators' circles: the barrier line's things stand in front of them
    const soft = K.crSoft || new Set(), inLake = K.inLake || (() => false);
    const inX = (x, z, skipCrowd) => { for (const e of K.excl) { if (soft.has(e) || (skipCrowd && crK.has(e.x + ',' + e.z + ',' + e.r))) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return inLake(x, z); };
    const hard = (x, z) => inX(x, z, false), line = (x, z) => inX(x, z, true);   // a landmark here (hard: also the spectators' places)
    const hold = (x, z, r) => { if (K.hold) K.hold(x, z, r); };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, maxRough) => near(p.x, p.z) >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.8 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { const sp = sb >= sa ? 3 : -3; for (let s = sa; sp > 0 ? s <= sb : s >= sb; s += sp) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const spot2 = (sa, sb, exs, r, dd, maxRough, first) => spot(sa, sb, first || 1, exs, r, dd, maxRough) || spot(sa, sb, -(first || 1), exs, r, dd, maxRough);
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); if (ok) st.marshals++; return ok; };
    const extinguisher = P11('gasilnik_kul', (x, z) => cyl(G(x, z), x, gy(x, z) - 0.02, z, 0.09, 0.6, 6, RED, lite(RED, 1.1)));   // P11
    const marshal = (p) => { if (man(p.x, p.z, -p.ox, -p.oz, HIO, 0)) extinguisher(p.x + p.tx * 0.7, p.z + p.tz * 0.7); };   // a post: the marshal facing the road, the extinguisher by them
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 5, ORANGE, lite(ORANGE, 1.1), 0); st.cones++; });   // P11
    const rw = P11('voda', (p, k, rot) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED, y = lowY(p, 0.7) - 0.03;   // a red-and-white plastic road barrier (water-filled), 1.2 m   // P11
      box(g, p.x, y, p.z, 1.2, 0.5 + p.y - y, 0.42, rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.2, 0.32, 0.24, rot, c, lite(c, 1.05), true); st.barriers++; });   // P11
    const tape = (sa, sb, side, ex) => {   // red-and-white tape on thin posts at 0.9 m
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (near(p.x, p.z) < 0.4 || line(p.x, p.z)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.05, 0.04, p.rot, POLE, null, true); hold(p.x, p.z, 0.1);   // P11
        if (a) { for (let j = 0; j < 2; j++) { const t0 = j / 2, t1 = (j + 1) / 2, P = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h, a.z + (p.z - a.z) * t];
          dq(g, P(t0, 0.86), P(t1, 0.86), P(t1, 0.94), P(t0, 0.94), (k + j) % 2 ? WHITE : RED, [p.ox, p.oz]); } st.tape += 3; }
        });   // P11
        a = p; k++; }
    };
    const tyres = P11('gume', (p, n) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.02; for (let k = 0; k < n; k++) cyl(g, p.x, y + k * 0.21, p.z, 0.32, 0.21, 6, TYRE, [0.2, 0.2, 0.21]); st.tyres++; });   // a stack of old tyres   // P11
    const bale = P11('bala', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.04; box(g, p.x, y, p.z, 1.2, 0.45 + p.y - y, 0.5, p.rot + (R() - 0.5) * 0.12, STRAW, lite(STRAW, 1.08), true); st.bales++; });   // P11
    const car = (p, rot, col, kind) => { parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind); st.vehicles++; };
    const lightbar = (p, rot, y) => box(G(p.x, p.z), p.x, y, p.z, 0.22, 0.12, 1.2, rot, [0.88, 0.88, 0.9], [0.2, 0.36, 0.95], true);
    const police = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.92], 0, undefined, true);   // the patrol car: white, a blue band, blue lights; no lettering
      box(g, p.x, y + 0.56, p.z, 4.3, 0.14, 1.86, rot, BLUE, null, true); lightbar(p, rot, y + 1.36); st.vehicles++; };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, AMB, 4, undefined, true);   // the ambulance: yellow, a red band, blue lights
      box(g, p.x, y + 0.78, p.z, 4.62, 0.16, 1.95, rot, RED, null, true); lightbar(p, rot, y + 1.84); st.vehicles++; };
    const brigade = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, RED, 3, undefined, true);   // the fire brigade's red 4x4, a white band
      box(g, p.x, y + 0.66, p.z, 4.42, 0.14, 1.93, rot, WHITE, null, true); lightbar(p, rot, y + 1.5); st.vehicles++; };
    const fireTruck = (p, rot) => {   // the fire brigade's truck: red, a cab and a tank body, 7.5 x 2.4 m, on six wheels
      const g = G(p.x, p.z), y = lowY(p, 3) - 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [p.x + u * c - v * s, p.z + u * s + v * c];
      const cab = at(2.6, 0), body = at(-1, 0); box(g, cab[0], y + 0.55, cab[1], 1.9, 1.95, 2.4, rot, RED, lite(RED, 1.1), true);
      box(g, cab[0] + c * 0.5, y + 1.6, cab[1] + s * 0.5, 0.9, 0.6, 2.2, rot, [0.55, 0.65, 0.72], null, true);   // the windscreen
      box(g, body[0], y + 0.55, body[1], 5.1, 2.25, 2.45, rot, RED, lite(RED, 1.08), true); box(g, body[0], y + 1.45, body[1], 5.12, 0.12, 2.47, rot, WHITE, null, true);
      box(g, cab[0], y + 2.5, cab[1], 0.22, 0.12, 1.2, rot + PI / 2, [0.88, 0.88, 0.9], [0.2, 0.36, 0.95], true);
      for (const u of [2.6, -0.6, -2.4]) for (const v of [-1.1, 1.1]) { const w = at(u, v); box(g, w[0], y, w[1], 0.95, 0.95, 0.34, rot, TYRE, null, true); }
      st.vehicles++;
    };
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs, a folding table under it   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
      box(g, p.x, p.y, p.z, 1.8, 0.74, 0.7, p.rot, [0.9, 0.9, 0.9], null, true); st.canopies++;
    });   // P11
    const toilet = P11('wc_kul', (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = p.rot;   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); st.toilets++; });   // P11
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -1; k <= 1; k++) { const d = k * 0.6; box(g, p.x + c * d, y + 0.2, p.z + s * d, 0.03, 0.86, 0.03, p.rot, STEEL, null, true); }
      hold(p.x, p.z, 1.3); st.fences++;
    });   // P11
    const scaffold = P11('trdno', (p) => {   // a camera's scaffold, 2 x 2 x 3 m, a platform with a rail, the cameraman on it   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, top = p.y + 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, top - y + 1, 0.06, p.rot, STEEL, null, true);
      for (const h of [1, 2]) { box(g, p.x - s, p.y + h, p.z + c, 2, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x + s, p.y + h, p.z - c, 2, 0.05, 0.05, p.rot, STEEL, null, true); }
      box(g, p.x, top, p.z, 2.1, 0.08, 2.1, p.rot, [0.6, 0.5, 0.36], null, true); box(g, p.x, top + 0.95, p.z, 2.1, 0.05, 2.1, p.rot, STEEL, null, true);
      crowdPut(CR, p.x, top + 0.08, p.z, -p.ox, -p.oz, { col: [0.3, 0.36, 0.46], staff: true, pose: 5 }, 1); st.scaffold++;
    });   // P11
    // the closed road's end at s: a row of red-and-white barriers out from the barrier line on both shoulders, cones beside them, the patrol car (dir:
    // the way the closed road lies). Nothing across the asphalt: the grid stands above the start and the field parks past the finish
    const closure = (s0, dir, sa, sb) => {
      for (const sd of [-1, 1]) {
        for (let k = 0; k < 3; k++) { const p = pt(s0, sd, 0.95 + k * 1.25); if (near(p.x, p.z) < 0.7 || line(p.x, p.z) || rough(p.x, p.z, 0.6) > 1.2) break; rw(p, k, p.rot + PI / 2); hold(p.x, p.z, 0.7); }
        for (let k = 1; k <= 3; k++) { const p = pt(s0 + dir * k * 2.5, sd, 0.4); if (near(p.x, p.z) > 0.3 && !line(p.x, p.z)) trafficCone(p); }
      }
      const pc = spot2(sa, sb, [2.6, 4], 2.6, 2.4, 1.1);
      if (pc) { police(pc, pc.rot + 0.3 * dir); man(pc.x - pc.ox * 1.6 + pc.tx * 2.6, pc.z - pc.oz * 1.6 + pc.tz * 2.6, -pc.ox, -pc.oz, [0.14, 0.2, 0.36], 0); }
    };

    /* ---- where: the eight hairpins (def.curves, metres after the start), turned by the road itself; the two viewpoints (docs/proge/portomoniz.md) ---- */
    const hp = [];
    for (const [d] of T.def.curves || []) { const s = sStart + d; if (d < 40 || s > sFin - 30) continue; const i = T.idx(s), a = Math.max(0, i - 6), b = Math.min(T.N - 1, i + 6);
      const turn = Math.sign(T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b]) || 1; hp.push({ s, out: -turn }); }
    const VIEWS = [1684, 2693].map(d => sStart + d).filter(s => s < sFin - 40);

    /* ---- the closures: above the start (the road from Santa) and in the town beyond the finish ---- */
    if (sStart > 60) closure(Math.max(4, sStart - 55), 1, Math.max(6, sStart - 50), Math.max(20, sStart - 25));
    if (sFin + 120 < sMax) closure(sFin + 110, -1, sFin + 100, sFin + 60);

    /* ---- marshals: the start, the finish, both sides of every hairpin (B: a post every ~350 m between) ---- */
    const post = (sa, sb, side) => { const p = spot(sa, sb, side, [1.4, 2.2, 3.2], 0.8, 1.6, 1.4); if (p) marshal(p); };
    post(sStart - 14, sStart - 30, -1); post(sStart + 10, sStart + 26, 1);
    post(sFin - 10, sFin - 30, 1); post(sFin + 6, sFin + 20, -1);
    for (const h of hp) { post(h.s - 30, h.s - 46, h.out); post(h.s + 26, h.s + 42, -h.out); }
    if (B) for (let s = sStart + 180; s < sFin - 120; s += 350) { if (hp.some(h => Math.abs(h.s - s) < 90)) continue; post(s, s + 30, R() < 0.5 ? -1 : 1); }

    /* ---- the hairpins: cones on the apex's outside; B: old tyres along the outside; C: straw bales in front of them ---- */
    for (const h of hp) {
      for (let k = -2; k <= 2; k++) { const p = pt(h.s + k * 4, h.out, 0.35); if (near(p.x, p.z) > 0.3 && !line(p.x, p.z)) trafficCone(p); }
      if (B) for (let d = -7; d <= 7; d += 0.7) { const p = pt(h.s + d, h.out, 1.5); if (near(p.x, p.z) < 0.9 || line(p.x, p.z) || taken(p.x, p.z, 0.3)) continue;
        tyres(p, Math.abs(d) < 3 ? 2 : 1); hold(p.x, p.z, 0.35); }
      if (C) for (let d = -8; d <= 8; d += 1.25) { const p = pt(h.s + d, h.out, 0.75); if (near(p.x, p.z) < 0.5 || line(p.x, p.z) || taken(p.x, p.z, 0.5)) continue; bale(p); hold(p.x, p.z, 0.6); }
    }

    /* ---- the start above Santa: the ambulance behind the grid; B: tape, a canopy and toilets; C: the service vans ---- */
    { const p = spot2(sStart - 20, sStart - 70, [3, 5, 8], 2.8, 2.6, 1.2, -1) || spot2(sStart + 30, sStart + 90, [3, 5, 8], 2.8, 2.6, 1.2, -1); if (p) ambulance(p, p.rot); }
    if (B) {
      for (const sd of [-1, 1]) tape(sStart - 30, sStart + 50, sd, 1.1);
      const c = spot2(sStart + 20, sStart + 120, [4, 6, 9], 2.2, 3.4, 1.0); if (c) canopy(c, SHADE[0]);   // (white, the timing's table under it)
      for (let k = 0; k < 2; k++) { const t = spot2(sStart + 30 + k * 6, sStart + 140, [3.5, 5, 7], 0.8, 2.6, 0.8, -1); if (t) toilet(t, WC[k % 2]); }
    }
    if (C) for (let k = 0; k < 3; k++) { const p = spot2(sStart + 40 + k * 18, sStart + 200, [3, 5, 8], 2.8, 2.6, 1.2, k % 2 ? 1 : -1); if (p) car(p, p.rot + (R() - 0.5) * 0.3, pick(CARS), R() < 0.6 ? 4 : 5); }

    /* ---- the viewpoints (B: tape where people stop); C: the fire brigade's truck by the upper one, the camera's scaffold above the last hairpins ---- */
    if (B) for (const sv of VIEWS) for (const sd of [-1, 1]) tape(sv - 25, sv + 45, sd, 1.4);
    if (C && VIEWS.length) { const p = spot2(VIEWS[0] - 60, VIEWS[0] + 80, [4, 6, 9], 4.2, 3.6, 1.0); if (p) { fireTruck(p, p.rot); man(p.x + p.tx * 4.6, p.z + p.tz * 4.6, -p.ox, -p.oz, [0.3, 0.3, 0.34], 0); } }
    if (C) { const h = hp[hp.length - 2] || hp[hp.length - 1]; if (h) { const p = spot(h.s - 6, h.s - 40, h.out, [6, 9, 12], 1.6, 5, 1.6) || spot(h.s + 6, h.s + 40, -h.out, [6, 9, 12], 1.6, 5, 1.6); if (p) scaffold(p); } }

    /* ---- the finish in the town: the fire brigade's 4x4 beyond the line (A on); B: tape and steel fences on the last 20 m ---- */
    { const p = spot2(sFin + 20, sFin + 90, [3, 5, 8], 2.8, 2.6, 1.2) || spot2(sFin - 40, sFin - 90, [3, 5, 8], 2.8, 2.6, 1.2);
      if (p) { brigade(p, p.rot + 0.2); man(p.x + Math.cos(p.rot) * 3, p.z + Math.sin(p.rot) * 3, -p.ox, -p.oz, [0.3, 0.3, 0.34], 0); } }
    if (B) {
      for (const sd of [-1, 1]) tape(sFin - 60, sFin - 30, sd, 1.1);
      for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const q = pt(sFin - 20 + k * 2.56, sd, 1.9); if (near(q.x, q.z) >= 0.3 && !line(q.x, q.z) && !taken(q.x, q.z, 1)) steelFence(q); }
    }
    return st;
  }
})();
