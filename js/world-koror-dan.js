/* Koror, Palau: the race day beside the closed road (docs/proge/koror.md, »Dan dirke«). Its own builder, wrapped round the track's own
   landmarks (PL_LOOK.koror.extra, js/world-koror.js), called by the shared world of the passes (js/world-prelaz.js) before its crowd is finished.
   As a road is shut for an event in Palau (its notices: the lane shut with cones, the police directing on foot, a police car by the side;
   the fire and rescue service's ambulance, a high-roofed van): the main road shut below the start and past the finish, the side road
   with cones; marshals in hi-vis at the start, the finish and the sharper bends, on dry land only; the ambulance behind the grid;
   B: tape along the verges at the start and the finish, a few one-colour canopies and umbrellas against the sun and the showers, coolers;
   C: striped barricades and drums at the closures (the US pattern), the fire truck, the steel fences at the lines, portable toilets, a camera's scaffold and the service vehicles by the finish. Nothing on the bridge or the
   causeways (a wall, a rail and the lagoon right behind them) and nothing in the sea. No lettering, no emblems, no names; no more spectators
   than the track's own. Everything is static scenery in the builder's chunks (no new material) at or beyond the barrier line: nothing here
   collides, the driving is unchanged; the people go into the builder's instanced crowd as staff. Three sizes (docs/vprasanja.md, card
   dd-koror): A modest, B medium (the closest to how Palau's own road events are run), C full (on by default: chosen on the card, 9. 12.); ?dd=A, ?dd=B, ?dd=C, ?dd=0
   in the address override it. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.koror) return;
  const API = World.api, { TAU, box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const ON = true;           // on by default (the size below); »ok« on the card dd-koror picks another size, or none
  const RECOMMENDED = 'C';   // the size shown when it is on (C: chosen on the card dd-koror, 9. 12.)
  const size = () => {
    let q = null; try { const m = /[?&]dd=([^&#]*)/.exec(location.search || ''); if (m) q = decodeURIComponent(m[1]).toUpperCase(); } catch (e) { q = null; }
    if (q === 'A' || q === 'B' || q === 'C') return q;
    if (q === '0') return null;
    return q != null || ON ? RECOMMENDED : null;
  };

  const L = API.PL_LOOK.koror, prev = L.extra;
  L.extra = function (a) { if (prev) prev.call(this, a); if (!T || !T.def || T.def.id !== 'koror') return; const z = size(); if (z && a.CR) dan(a, z); };

  function dan(K, Z) {
    const R = rng(15551), B = Z !== 'A', C = Z === 'C', PI = Math.PI, { scen, CR, sStart, sFin } = K;
    const SEA = K.P && K.P.sea != null ? K.P.sea : 0, sMax = (T.N - 3) * T.ds;
    const BR = (T.def.bridges || []).map(b => [b[0] - 40, b[1] + 40]);   // the bridge and its approaches: nothing beside them
    const WHITE = [0.94, 0.94, 0.92], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.52, 0.54], STEEL = [0.66, 0.68, 0.7];
    const RED = [0.84, 0.12, 0.1], BLUE = [0.12, 0.3, 0.7], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const TENTS = [[0.92, 0.92, 0.9], [0.2, 0.42, 0.7], [0.86, 0.22, 0.16], [0.2, 0.55, 0.52]];   // canopies and umbrellas: one colour each, no print
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.56, 0.46]];
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.72], [0.62, 0.72, 0.84]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = caGround, near = (x, z) => vrNear(x, z).dd, G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const onBridge = (s) => BR.some(b => s > b[0] && s < b[1]);

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const wet = (x, z) => K.inLake(x, z) || gy(x, z) < SEA + 0.9;   // the lagoon and its muddy rim
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return wet(x, z); };   // a landmark, a house or the sea is here
    const crK = new Set((CR.circ || []).map(e => e.x + ',' + e.z + ',' + e.r));   // the spectators' circles: the barrier line's things (tape, cones) stand in front of them
    const line = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e) || crK.has(e.x + ',' + e.z + ',' + e.r)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return wet(x, z); };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd, maxRough) => !onBridge(p.s == null ? -1 : p.s) && near(p.x, p.z) >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.8 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const ok = (p, dd) => !onBridge(p.s) && near(p.x, p.z) >= dd && !line(p.x, p.z) && !taken(p.x, p.z, 0.3);   // a small thing at the barrier line
    // the first free place for a thing of radius r between sa and sb on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { const st = sb >= sa ? 3 : -3; for (let s = sa; st > 0 ? s <= sb : s >= sb; s += st) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5 || wet(x, z)) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, pose == null ? { col, staff: true } : { col, staff: true, pose }, 1); };
    const umbrella = P11('soncnik_kul', (x, z, col) => { const g = G(x, z), y = gy(x, z); cyl(g, x, y, z, 0.025, 2.05, 4, POLE, POLE); cone(g, x, y + 1.78, z, 1.05, 0.42, 8, col, lite(col, 1.1), 0); });   // a large umbrella against the sun or the shower   // P11
    const marshal = (p, k) => { if (!man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0)) return;
      if (B && k % 3 === 1) umbrella(p.x + p.tx * 0.25 + p.ox * 0.3, p.z + p.tz * 0.25 + p.oz * 0.3, pick(TENTS)); };   // a post: the marshal facing the road, some under an umbrella
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0);   // P11
      cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // the US pattern: orange, a white band   // P11
    const drum = P11('sod_kul', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.3);   // a channelizing drum: orange, white bands, a black foot   // P11
      cyl(g, p.x, y, p.z, 0.36, 0.08, 8, [0.16, 0.16, 0.17], [0.2, 0.2, 0.21]);
      for (let k = 0; k < 4; k++) cyl(g, p.x, y + 0.08 + k * 0.22, p.z, 0.29 - k * 0.012, 0.22, 8, k % 2 ? WHITE : ORANGE, k === 3 ? ORANGE : null); });   // P11
    const barricade = P11('zapora', (p, rot) => {   // a striped barricade (the US type III): two posts, three rails in orange and white, 2.4 m   // P11
      const g = G(p.x, p.z), r = rot == null ? p.rot : rot, c = Math.cos(r), s = Math.sin(r), y = lowY(p, 1.2) - 0.03;
      for (const d of [-1.05, 1.05]) { const x = p.x + c * d, z = p.z + s * d; box(g, x, y, z, 0.08, 1.55 + p.y - y, 0.08, r, WHITE, null, true); box(g, x, y, z, 0.12, 0.06, 0.7, r, [0.3, 0.3, 0.32], null, true); }
      for (const h of [0.55, 0.95, 1.35]) for (let k = 0; k < 4; k++) { const d = -0.9 + k * 0.6; box(g, p.x + c * d, p.y + h, p.z + s * d, 0.6, 0.2, 0.04, r, k % 2 ? WHITE : ORANGE, null, true); }
    });   // P11
    const tape = (sa, sb, side, ex) => {   // plain red-and-white tape on thin posts at 0.9 m (its bands drawn span by span)
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!ok(p, 0.4)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.05, 0.04, p.rot, POLE, null, true); K.hold(p.x, p.z, 0.1);   // P11
        if (a) for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, P = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h, a.z + (p.z - a.z) * t];
          dq(g, P(t0, 0.86), P(t1, 0.86), P(t1, 0.94), P(t0, 0.94), (k + j) % 2 ? WHITE : RED, [p.ox, p.oz]); }
        });   // P11
        a = p; k++; }
    };
    const lightbar = (g, p, rot, y, len) => { const c = Math.cos(rot), s = Math.sin(rot), h = (len || 1.2) / 4;   // red and blue, the US pattern
      box(g, p.x - s * h, y, p.z + c * h, 0.22, 0.12, h * 2, rot, [0.88, 0.88, 0.9], RED, true); box(g, p.x + s * h, y, p.z - c * h, 0.22, 0.12, h * 2, rot, [0.88, 0.88, 0.9], [0.2, 0.36, 0.95], true); };
    const police = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.92, 0.92, 0.9], 0, undefined, true);   // the police car: a saloon (as on the island's photos), white, a blue band, the light bar; no lettering
      box(g, p.x, y + 0.5, p.z, 4.42, 0.13, 1.83, rot, BLUE, null, true); lightbar(g, p, rot, y + 1.32, 1.2); };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.9], 4, undefined, true);   // the ambulance: white, a red band
      box(g, p.x, y + 0.78, p.z, 4.62, 0.16, 1.95, rot, RED, null, true); lightbar(g, p, rot, y + 1.84, 1.2); };
    const fireTruck = (p, rot) => { const y = lowY(p, 1.6) + 0.02, g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot);   // the fire service's small truck: red, a white band, a cab and a box
      box(g, p.x + c * 1.9, y + 0.35, p.z + s * 1.9, 1.9, 1.75, 2.2, rot, RED, lite(RED, 1.1), true); box(g, p.x - c * 0.9, y + 0.35, p.z - s * 0.9, 3.7, 2.1, 2.3, rot, RED, lite(RED, 1.08), true);
      box(g, p.x - c * 0.9, y + 1.2, p.z - s * 0.9, 3.72, 0.16, 2.32, rot, WHITE, null, true); box(g, p.x + c * 2.55, y + 1.3, p.z + s * 2.55, 0.06, 0.6, 1.9, rot, [0.3, 0.38, 0.46], null, true);
      for (const d of [2, -2]) for (const w of [-1, 1]) box(g, p.x + c * d - s * w * 1.05, y, p.z + s * d + c * w * 1.05, 0.9, 0.9, 0.3, rot, [0.1, 0.1, 0.11], null, true);
      lightbar(g, { x: p.x + c * 2.2, z: p.z + s * 2.2 }, rot, y + 2.16, 1.4); };
    const car = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs, a folding table and a cooler under it   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
      box(g, p.x, p.y, p.z, 1.8, 0.74, 0.7, p.rot, [0.9, 0.9, 0.9], null, true);
      box(g, p.x + c * 1.1 - s * 0.9, p.y, p.z + s * 1.1 + c * 0.9, 0.6, 0.42, 0.4, p.rot, [0.2, 0.44, 0.76], WHITE, true);   // the cooler
    });   // P11
    const toilet = P11('wc_kul', (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // a portable toilet, door towards the road   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); });   // P11
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3; box(g, p.x + c * d, y + 0.2, p.z + s * d, 0.03, 0.86, 0.03, p.rot, STEEL, null, true); }
    });   // P11
    const scaffold = P11('trdno', (p) => {   // a camera's scaffold, 2 x 2 x 3 m, a platform with a rail, the cameraman on it   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, top = p.y + 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, top - y + 1, 0.06, p.rot, STEEL, null, true);
      for (const h of [1, 2]) { box(g, p.x - s * 1, p.y + h, p.z + c * 1, 2, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x + s * 1, p.y + h, p.z - c * 1, 2, 0.05, 0.05, p.rot, STEEL, null, true); }
      box(g, p.x, top, p.z, 2.1, 0.08, 2.1, p.rot, [0.6, 0.5, 0.36], null, true); box(g, p.x, top + 0.95, p.z, 2.1, 0.05, 2.1, p.rot, STEEL, null, true);
      crowdPut(CR, p.x, top + 0.08, p.z, -p.ox, -p.oz, { col: [0.24, 0.3, 0.4], staff: true, pose: 5 }, 1);
    });   // P11
    // a closure across the road at s (as Palau's own notices: the lane shut with cones, the police on foot and their car by the side);
    // C: striped barricades from barrier to barrier and drums as well (the US pattern; not in Palau's sources)
    const closure = (s0, toward, ps) => {
      const q = crAt(clamp(s0, 2, sMax)), rotX = Math.atan2(q.nz, q.nx);
      for (let o = -q.bl + 0.6; o < q.br - 0.4; o += 1.6) { const x = q.px + q.nx * o + q.tx * toward * 3, z = q.pz + q.nz * o + q.tz * toward * 3; trafficCone({ x, z, y: gy(x, z), rot: 0 }); }
      if (C) { for (let o = -q.bl + 1.3; o < q.br - 1.1; o += 2.5) { const x = q.px + q.nx * o, z = q.pz + q.nz * o; barricade({ x, z, y: gy(x, z) }, rotX); }
        for (const o of [-q.bl + 0.5, q.br - 0.5]) { const x = q.px + q.nx * o + q.tx * toward * 6, z = q.pz + q.nz * o + q.tz * toward * 6; drum({ x, z, y: gy(x, z), rot: 0 }); } }
      for (const sd of [1, -1]) { const o = sd * ((sd > 0 ? q.br : q.bl) + 0.8), x = q.px + q.nx * o + q.tx * toward * 4, z = q.pz + q.nz * o + q.tz * toward * 4; if (man(x, z, -q.nx * sd, -q.nz * sd, HIY, 0)) break; }   // the officer directing on foot (a hi-vis vest)
      const pc = spot(ps[0], ps[1], 1, [2.6, 4], 2.8, 2.4, 1.1) || spot(ps[0], ps[1], -1, [2.6, 4], 2.8, 2.4, 1.1);
      if (pc) { police(pc, pc.rot + 0.25); man(pc.x - pc.ox * 1.6 + pc.tx * 2.8, pc.z - pc.oz * 1.6 + pc.tz * 2.8, -pc.ox, -pc.oz, [0.2, 0.26, 0.4], 0); }
    };

    /* ---- where: the bends past the start (the track's own corners), on dry land beside the hill's road ---- */
    const hp = [];
    for (const c of T.corners || []) { const s = (c.i0 + c.i1) / 2 * T.ds; if (c.sev < 2 || s < sStart + 40 || s > sFin - 30 || onBridge(s)) continue;
      const i = Math.round((c.i0 + c.i1) / 2), a = Math.max(0, i - 6), b = Math.min(T.N - 1, i + 6);
      const turn = Math.sign(T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b]) || 1; if (!hp.some(h => Math.abs(h.s - s) < 80)) hp.push({ s, out: -turn }); }

    /* ---- the closures: below the start (the road behind the grid) and past the finish (the road on into the town), the latter past the
       cars' slots after the line (Race: up to T.len - 20, ~170 m past it here), so no car pulls up in it or drives through its cones ---- */
    closure(4, 1, [6, 40]);
    { const s1 = Math.min(T.len - 9, sMax); if (s1 > sFin + 60) closure(s1, -1, [s1 - 30, s1 - 4]); }
    for (const sr of T.def.stranske || []) {   // the side road: shut where it meets the track (cones; B: a marshal; C: a barricade)
      const s = sr[0] + sStart, side = sr[1], pts = sr[6]; if (!pts || pts.length < 4 || onBridge(s)) continue;
      const x0 = pts[0], z0 = pts[1], dx = pts[2] - x0, dz = pts[3] - z0, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
      const x = x0 + ux * 4, z = z0 + uz * 4; if (wet(x, z) || near(x, z) < 0.5) continue;
      if (C) barricade({ x, z, y: gy(x, z) }, Math.atan2(uz, ux) + PI / 2);
      for (const w of [-1.4, 0, 1.4]) { const cx = x0 + ux * 2 - uz * w, cz = z0 + uz * 2 + ux * w; if (!wet(cx, cz) && near(cx, cz) >= 0.3) trafficCone({ x: cx, z: cz, y: gy(cx, cz), rot: 0 }); }
      if (B) man(x + ux * 1.5 - uz * 1.6, z + uz * 1.5 + ux * 1.6, -ux, -uz, HIY, 0); void side;
    }

    /* ---- marshals: the start, the finish, the sharper bends (B: a post every ~400 m on dry land between) ---- */
    let nM = 0;
    const post = (sa, sb, side) => { const p = spot(sa, sb, side, [1.4, 2.2, 3.2], 0.8, 1.6, 1.4); if (p) marshal(p, nM++); };
    post(sStart - 14, sStart - 30, -1); post(sStart + 10, sStart + 26, 1);
    post(sFin - 10, sFin - 30, 1); post(sFin + 6, sFin + 20, -1);
    for (const h of hp) { post(h.s - 30, h.s - 46, h.out); post(h.s + 26, h.s + 42, -h.out); }
    if (B) for (let s = sStart + 200; s < sFin - 120; s += 400) { if (hp.some(h => Math.abs(h.s - s) < 90)) continue; post(s, s + 40, R() < 0.5 ? -1 : 1); }

    /* ---- the bends: cones on the outside of the apex (C: a drum either side) ---- */
    for (const h of hp) {
      for (let k = -2; k <= 2; k++) { const p = pt(h.s + k * 4, h.out, 0.35); if (ok(p, 0.3)) trafficCone(p); }
      if (C) for (const d of [-12, 12]) { const p = pt(h.s + d, h.out, 0.6); if (ok(p, 0.4)) { drum(p); K.hold(p.x, p.z, 0.4); } }
    }

    /* ---- the start: the ambulance behind the grid; B: tape along the verges, canopies; C: the fire truck, the steel fences, the scaffold ---- */
    { const p = spot(sStart - 30, sStart - 140, -1, [3, 5, 8], 2.8, 2.6, 1.2) || spot(sStart - 30, sStart - 140, 1, [3, 5, 8], 2.8, 2.6, 1.2); if (p) ambulance(p, p.rot); }
    if (B) {
      for (const sd of [-1, 1]) tape(sStart - 50, sStart + 50, sd, 1.1);
      for (let k = 0; k < (C ? 3 : 2); k++) { const p = spot(sStart - 40 - k * 16, sStart - 150, k % 2 ? 1 : -1, [4.5, 7, 10], 2.2, 4, 0.9); if (p) canopy(p, k === 0 ? TENTS[0] : pick(TENTS)); }
    }
    if (C) {
      const f = spot(sStart - 60, sStart - 180, 1, [3.5, 6, 9], 3.4, 2.8, 1.2) || spot(sStart - 60, sStart - 180, -1, [3.5, 6, 9], 3.4, 2.8, 1.2); if (f) fireTruck(f, f.rot);
      for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const p = pt(sStart - 20 + k * 2.56, sd, 1.9); if (ok(p, 0.3)) steelFence(p); }
      const h = hp[hp.length - 1]; if (h) { const p = spot(h.s - 6, h.s - 40, h.out, [6, 9, 12], 1.6, 5, 1.6); if (p) scaffold(p); }
    }

    /* ---- the finish in the town: the ambulance's second crew (the rescue pick-up); B: tape, canopies; C: toilets, the service vans, the fences ---- */
    { const p = spot(sFin + 12, sFin + 60, 1, [3, 5, 8], 2.8, 2.6, 1.2) || spot(sFin + 12, sFin + 60, -1, [3, 5, 8], 2.8, 2.6, 1.2);
      if (p) { ambulance(p, p.rot + 0.15); man(p.x + Math.cos(p.rot) * 3, p.z + Math.sin(p.rot) * 3, -p.ox, -p.oz, [0.86, 0.86, 0.84], 0); } }
    if (B) {
      for (const sd of [-1, 1]) tape(sFin - 50, sFin + 10, sd, 1.1);
      for (let k = 0; k < (C ? 4 : 2); k++) { const p = spot(sFin - 20 + k * 14, sFin + 70, k % 2 ? -1 : 1, [4.5, 7, 10], 2.2, 4, 0.9); if (p) canopy(p, pick(TENTS)); }
    }
    if (C) {
      for (let k = 0; k < 2; k++) { const t = spot(sFin + 20 + k * 6, sFin + 70, -1, [3, 5, 7], 0.8, 2.5, 0.6); if (t) toilet(t, WC[k % 2]); }
      for (let k = 0; k < 3; k++) { const p = spot(sFin + 18 + k * 12, sFin + 70, k % 2 ? -1 : 1, [3, 5, 8], 2.8, 2.6, 1.2); if (p) car(p, p.rot + (R() - 0.5) * 0.3, pick(CARS), R() < 0.6 ? 4 : 5); }
      for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const q = pt(sFin - 30 + k * 2.56, sd, 1.9); if (ok(q, 0.3)) steelFence(q); }
    }
  }
})();
