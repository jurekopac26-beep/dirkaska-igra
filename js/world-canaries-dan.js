/* Canaries, Saint Lucia: the race day beside the road (UKAZ 15.55; drawn on the track 'canaries' only, by wrapping its look's pre and extra
   in js/world-canaries.js; the shared pass builder js/world-prelaz.js unchanged for every other road).
   No race has been held on this road (docs/proge/canaries-raziskava.md, »Dan dirke«): the day is drawn as the region's road rallies close a
   public road (Barbados' stages: caution tape on stakes along the spectators' edge and across the side tracks, marshals in orange vests at
   their posts with a yellow flag, a few one-colour canopies, cones; for the high-risk points the FIA's safety guidelines: straw bales or
   water-filled barriers on the outside of the hairpin), and as the island's police close a road (a white police car with a blue light bar
   and a red and white barrier at each end of the closed stretch). The roadside itself stays as it is. No lettering, no emblems, no
   spectators added (the shared builder's few stay). The variants (?dan=a|b|c, docs/slike/canaries-dan-dirke/; b by default, the decision
   of 9. 12., #1621; a the closest to the sources): a: tape, marshals, canopies, cones, bales on the hairpin's outside, the police at the ends; b: the police closure
   only (cones, cars, barriers, officers at the two ends); c: as a, the hairpin's outside lined with water-filled barriers instead of bales.
   Static scenery in the builder's chunks (no new material, no new draw call), at or beyond the barrier line: nothing here collides.
   The people go into the builder's instanced crowd as staff (shown on every device). Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.canaries) return;
  const API = World.api, { box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const LOOK = API.PL_LOOK.canaries, pre0 = LOOK.pre, extra0 = LOOK.extra;
  // Privzeto b (Matejeva odločitev 9. 12. 17.35, #1621: dan dirke »vse na B«); ?dan=a ali ?dan=c za drugi možnosti.
  const VAR = (() => { try { const v = new URLSearchParams(location.search).get('dan'); return v === 'a' || v === 'c' ? v : 'b'; } catch (_) { return 'b'; } })();

  const WHITE = [0.94, 0.94, 0.92], RED = [0.86, 0.12, 0.1], ORANGE = [0.96, 0.46, 0.08], YEL = [0.97, 0.84, 0.12], POLE = [0.55, 0.55, 0.56];
  const STRAW = [0.86, 0.76, 0.46], BLUE = [0.16, 0.34, 0.8], HIO = [1, 0.5, 0.08], HIY = [0.95, 0.85, 0.1], STAKE = [0.5, 0.38, 0.24];
  const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
  const near = (x, z) => vrNear(x, z).dd;

  // the places (track metres from the road's start): the two villages (Canaries, Anse La Verdue), the start and the finish, the hairpin
  let S = null;
  const plan = () => {
    const sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds, hp = (T.def && T.def.curves || []).map(([d]) => sStart + d);
    return { sStart, sFin, sMax, hp, vill: [[Math.max(20, sStart - 120), 330], [2560, 2860]],
      ends: [Math.max(14, sStart - 110), Math.min(sMax - 10, sFin + 140)] };
  };
  // a point 'ex' beyond the barrier line on 'side' at s: position, the road's direction (rot), the outward unit vector
  const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, S.sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
    return { x, z, y: caGround(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
  // the outside of a bend at s: the side whose point 8 m out lies farther from every leg of the road
  const outside = (s) => near(pt(s, 1, 8).x, pt(s, 1, 8).z) >= near(pt(s, -1, 8).x, pt(s, -1, 8).z) ? 1 : -1;

  /* ---- before the terrain: room for the canopies and the police cars (the trees keep off them) ---- */
  let rooms = [];
  LOOK.pre = function (k) {
    const houses = k.blds.slice();   // (the houses' footprints, before js/world-canaries.js takes them)
    if (pre0) pre0.call(this, k);
    S = plan(); rooms = [];
    const clear = (p, r) => near(p.x, p.z) >= r + 0.6 && !houses.some(b => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(b.L, b.W) / 2 + r + 1);
    const room = (sa, sb, r, kind, side0) => { for (let s = sa; s <= sb; s += 3) for (const side of side0 ? [side0] : [1, -1]) for (const ex of [r + 1.2, r + 2.5, r + 4]) {
      const p = pt(s, side, ex); if (clear(p, r)) { p.kind = kind; p.r = r; rooms.push(p); k.exclPush(p.x, p.z, r + 0.8); return p; } } return null; };
    if (VAR !== 'b') { room(S.sStart - 40, S.sStart + 40, 2.3, 'canopy'); room(S.sFin + 10, S.sFin + 70, 2.3, 'canopy'); room(2660, 2780, 2.3, 'canopy'); }
    for (const s of S.ends) room(s - 12, s + 30, 3, 'police');
  };

  LOOK.extra = function (k) {
    if (extra0) extra0.call(this, k);
    const { scen, out, CR } = k, R = rng(5609), st = { tape: 0, stakes: 0, marshals: 0, canopies: 0, cones: 0, bales: 0, water: 0, police: 0, officers: 0, barriers: 0 };
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, caGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const mine = [];
    const taken = (x, z, r) => mine.some(m => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2);
    const ok = (p, r, dd) => near(p.x, p.z) >= dd && !taken(p.x, p.z, r) && !(k.excluded && k.excluded(p.x, p.z, 1) && !rooms.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + 1));
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, caGround(p.x + r, p.z), caGround(p.x - r, p.z), caGround(p.x, p.z + r), caGround(p.x, p.z - r));
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (p, col) => CR && crowdPut(CR, p.x, p.y, p.z, -p.ox, -p.oz, { col, staff: true, pose: 0 }, 1);
    const tape = (sa, sb, side, ex) => {   // red and white caution tape (75 mm) at ~1 m on wooden stakes every 3 m
      let a = null, n = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (near(p.x, p.z) < 0.4 || taken(p.x, p.z, 0.2)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.12, 0.05, p.rot, STAKE, null, true); st.stakes++;   // P11
        if (a) { dq(g, [a.x, a.y + 0.94, a.z], [p.x, p.y + 0.94, p.z], [p.x, p.y + 1.015, p.z], [a.x, a.y + 1.015, a.z], n++ % 2 ? WHITE : RED, [p.ox, p.oz]); st.tape++; }
        });   // P11
        a = p; }
    };
    const flag = (p) => { const g = G(p.x, p.z), x = p.x + p.tx * 0.45, z = p.z + p.tz * 0.45, y = caGround(x, z);   // the marshal's yellow flag on its stick, held low
      box(g, x, y + 0.55, z, 0.025, 0.9, 0.025, p.rot, POLE, null, true); dq(g, [x, y + 1.0, z], [x + p.tx * 0.6, y + 1.0, z + p.tz * 0.6], [x + p.tx * 0.6, y + 1.42, z + p.tz * 0.6], [x, y + 1.42, z], YEL, [p.ox, p.oz]); };
    const marshal = (s, side) => { for (const d of [0, 6, -6]) for (const ex of [1.8, 2.6, 3.4]) { const p = pt(s + d, side, ex); if (!ok(p, 0.6, 1.2)) continue; if (man(p, HIO)) { claim(p, 0.6); flag(p); st.marshals++; return true; } } return false; };
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); st.cones++; });   // P11
    const cones = (sa, sb, side, ex, step) => { for (let s = sa; s <= sb; s += step) { const p = pt(s, side, ex); if (ok(p, 0.3, 0.3)) trafficCone(claim(p, 0.3)); } };
    const bale = P11('bala', (p) => { box(G(p.x, p.z), p.x, lowY(p, 0.6) - 0.04, p.z, 1.2, 0.72, 0.6, p.rot + (R() - 0.5) * 0.1, STRAW, lite(STRAW, 1.08), true); st.bales++; });   // a straw bale, 1.2 m   // P11
    const water = P11('voda', (p, k2) => { const g = G(p.x, p.z), c = k2 % 2 ? WHITE : ORANGE; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); st.water++; });   // water-filled barrier   // P11
    const lineOut = (sa, sb, side, ex, step, put) => { let n = 0; for (let s = sa; s <= sb; s += step) { const p = pt(s, side, ex); if (ok(p, step * 0.45, 0.2)) { put(claim(p, step * 0.45), n++); } } };
    const canopy = P11('sotor', (p, col) => {   // a 3 m x 3 m canopy in one colour on four legs, a table under it   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + Math.PI / 4);
      box(g, p.x, p.y + 0.7, p.z, 1.8, 0.05, 0.75, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + c * d, y, p.z + s * d, 0.05, 0.72 + p.y - y, 0.6, p.rot, POLE, null, true);
      claim(p, 2.2); st.canopies++;
    });   // P11
    const barrier = P11('zapora', (p) => {   // the police's portable barrier: a red and white striped board on two trestles, across the closed side   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot);
      for (const d of [-1.1, 1.1]) box(g, p.x + c * d, p.y - 0.05, p.z + s * d, 0.08, 1.0, 0.5, p.rot, WHITE, null, true);
      for (let k2 = 0; k2 < 6; k2++) { const d = -1.35 + k2 * 0.45; box(g, p.x + c * (d + 0.225), p.y + 0.72, p.z + s * (d + 0.225), 0.45, 0.24, 0.05, p.rot, k2 % 2 ? WHITE : RED, null, true); }
      claim(p, 1.5); st.barriers++;
    });   // P11
    const police = (p) => {   // a white police car with a blue light bar, along the road, an officer by it
      const g = G(p.x, p.z), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, p.rot, WHITE, 0, undefined, true);
      box(g, p.x - p.tx * 0.2, y + 1.4, p.z - p.tz * 0.2, 0.22, 0.1, 1.3, p.rot, [0.9, 0.9, 0.92], [0.25, 0.4, 0.95], true);
      claim(p, 2.6); st.police++;
    };

    /* ---- the two ends of the closed stretch: the police (every variant) ---- */
    for (const r of rooms) if (r.kind === 'police') {
      police(r);
      const dir = r.s < S.sStart ? 1 : -1, near1 = (ds, r1, d1) => { for (const d of ds) for (const ex of [0.9, 1.6, 2.4]) { const q = pt(r.s + dir * d, r.side, ex); if (ok(q, r1, d1)) return q; } return null; };
      const b = near1([7, 9, 11, -7], 1.4, 0.5); if (b) barrier(b);
      cones(r.s - 6, r.s + 6, -r.side, 0.5, 3);
      const o = near1([4, 5, -4, -5], 0.6, 0.6); if (o && man(o, HIY)) { claim(o, 0.6); st.officers++; }
    }
    if (VAR !== 'b') {
      /* ---- the start and the finish: canopies, cones along the edge, marshals ---- */
      const TENT = [[0.92, 0.92, 0.9], [0.2, 0.42, 0.74], [0.92, 0.92, 0.9]];
      rooms.filter(r => r.kind === 'canopy').forEach((r, k2) => canopy(r, TENT[k2 % TENT.length]));
      for (const sd of [-1, 1]) { cones(S.sStart - 40, S.sStart + 40, sd, 0.4, 8); cones(S.sFin - 40, S.sFin + 30, sd, 0.4, 8); }
      for (const [s, sd] of [[S.sStart + 12, 1], [S.sStart + 12, -1], [S.sFin - 12, 1], [S.sFin - 12, -1]]) marshal(s, sd);
      /* ---- the tape: along the villages, the start and the finish (the spectators' edge), round the hairpin ---- */
      for (const sd of [-1, 1]) {
        for (const [a, b] of S.vill) tape(a, b, sd, 1.1);
        tape(S.sFin - 70, Math.min(S.sMax - 12, S.sFin + 60), sd, 1.1);
        for (const h of S.hp) tape(h - 34, h + 34, sd, 1.1 + (outside(h) === sd ? 2.2 : 0));
      }
      /* ---- the hairpin's outside: bales (a) or water-filled barriers (c), a marshal on the inside ---- */
      for (const h of S.hp) { const so = outside(h);
        if (VAR === 'c') lineOut(h - 26, h + 26, so, 0.6, 2.0, water); else lineOut(h - 24, h + 24, so, 0.6, 1.25, bale);
        marshal(h - 30, -so); marshal(h + 30, -so); }
      /* ---- the marshal posts: every ~400 m, the side in turn, and at the checkpoints ---- */
      let sd = 1; for (let s = S.sStart + 380; s < S.sFin - 200; s += 400 + R() * 60) { if (S.hp.some(h => Math.abs(h - s) < 60)) continue; marshal(s, sd); sd = -sd; }
      for (const s of T.cpS || []) marshal(s + 8, (T.br[T.idx(s)] > T.bl[T.idx(s)]) ? 1 : -1);
    } else {
      /* ---- b: the police closure only: cones lining the first and the last metres, an officer at the start and the finish ---- */
      for (const sd of [-1, 1]) { cones(S.sStart - 30, S.sStart + 10, sd, 0.4, 6); cones(S.sFin - 10, S.sFin + 30, sd, 0.4, 6); }
      for (const s of [S.sStart + 6, S.sFin - 6]) { const p = pt(s, 1, 1.8); if (ok(p, 0.6, 1.2) && man(p, HIY)) { claim(p, 0.6); st.officers++; } }
    }
    st.variant = VAR; st.rooms = rooms.map(r => [r.kind, Math.round(r.s), r.side]); st.hp = S.hp.map(h => [Math.round(h), outside(h)]);
    out.canariesDan = st;   // (what was put: the tests)
  };
})();
