/* Nürburg (nring): the race day beside the circuit (World.ext.nringDan, called by the builder in js/world-nring.js before the forest, so the
   trees keep off what stands here). What the circuit has on a race day by the public rules and descriptions (DMSB track-safety rules: every
   marshal post staffed by two or more marshals in orange overalls, flags at the post; recovery trucks and rescue vehicles stationed round the
   lap; the access roads closed): it adds no spectators (the builder has its crowds), only staff and things.
     1 (A) the service: a marshal with the flag at every marshal post (the second in the hut), a red extinguisher beside it; recovery trucks, rescue vans and
           fire engines waiting behind the rails at intervals round the lap
     2 (B) and the closures: across every access road (World.cesta's mouths) a red and white barrier on feet, cones and a marshal's car
     3 (C) and the camps at the big places: mobile site fences between the crowd and the camp, a row of portable toilets, a canopy
   One switch: NRING_DAN (0 = none of it). For the pictures of the choices the address's ?nringdan=<0-3> overrides it (tools/shot.mjs --q).
   Everything is static scenery in the builder's chunks (no new material, no new draw call), out at the barrier line or beyond: nothing here
   collides. No lettering, no emblems. Its own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cone, cyl, crowdPut, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const NRING_DAN = 3;

  World.ext.nringDan = function (K) {
    let lvl = NRING_DAN;
    try { const m = /[?&]nringdan=(\d)/.exec(location.search); if (m) lvl = +m[1]; } catch (e) { /* (no address: the tests' builds) */ }
    if (!lvl) return { n: 0 };
    const R = rng(9851), { scen, CR, gy, near, slope, excluded, exclPush, posts, ustja, FANS, sAt, roomSide } = K, N = T.N, PI = Math.PI;
    const WHITE = [0.94, 0.94, 0.92], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.2, 0.21, 0.23], CONC = [0.66, 0.65, 0.62];
    const ORANGE = [1, 0.46, 0.08], RED = [0.84, 0.1, 0.08], AMBER = [1, 0.66, 0.1], BLUE = [0.25, 0.4, 0.95];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const g0 = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    let n = 0;

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot, tx, tz) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const i = T.idx(((s % T.len) + T.len) % T.len), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(T.tz[i], T.tx[i]), tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, s, side, i }; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const free = (p, r, dd, mr) => near(p.x, p.z).dd >= dd && !excluded(p.x, p.z) && rough(p.x, p.z, r) <= mr && slope(p.x, p.z) <= 0.5;
    // the first free place for a thing of radius r between sa and sb on 'side', at the offsets exs; claimed (the trees and the later pieces keep off)
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) { exclPush(p.x, p.z, r + 0.6); return p; } } return null; };
    const dq = (g, a, b, c, d, col, nn) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // two faces of one flat quad
      g.quadO(a, b, c, d, col, [m[0] - nn[0], m[1], m[2] - nn[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + nn[0], m[1], m[2] + nn[1]]); };
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z).dd < 0.6) return false; n++; return crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose }, 1); };

    /* ---- the pieces ---- */
    const extinguisher = P11('gasilnik_kul', (x, z) => { const g = g0(x, z), y = gy(x, z); cyl(g, x, y - 0.02, z, 0.11, 0.62, 6, RED, lite(RED, 1.1)); cyl(g, x, y + 0.6, z, 0.035, 0.1, 4, DARK, DARK); });   // P11
    const lightBar = (g, x, y, z, rot) => box(g, x, y, z, 0.24, 0.12, 1.2, rot, AMBER, lite(AMBER, 1.1), true);
    const recovery = (p, rot) => {   // a recovery truck: a light cab, a tilting flatbed, an amber light bar
      const g = g0(p.x, p.z), y = lowY(p, 3) + 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d];
      for (const d of [-2.4, -1.2, 2.2]) { const [x, z] = at(d); box(g, x, y, z, 0.95, 0.95, 2.3, rot, DARK, null, true); }
      { const [x, z] = at(2.2); box(g, x, y + 0.6, z, 2.0, 2.0, 2.35, rot, WHITE, lite(WHITE, 1.02), true); box(g, x + c * 0.62, y + 1.65, z + s * 0.62, 0.8, 0.75, 2.37, rot, [0.24, 0.3, 0.36], null, true); lightBar(g, x, y + 2.6, z, rot); }
      { const [x, z] = at(-1.2); box(g, x, y + 0.95, z, 5.4, 0.22, 2.45, rot, [0.62, 0.64, 0.66], lite(STEEL, 1.05), true); box(g, x, y + 0.6, z, 5.2, 0.36, 1.1, rot, DARK, null, true); }
      { const [x, z] = at(0.95); box(g, x, y + 1.15, z, 0.18, 0.9, 2.3, rot, ORANGE, null, true); }   // (the headboard behind the cab)
    };
    const rescue = (p, rot) => {   // a rescue van: white, a red band, a blue light bar
      const g = g0(p.x, p.z), y = lowY(p, 2.5) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x, y + 0.8, p.z, 4.62, 0.22, 1.94, rot, RED, null, true); box(g, p.x, y + 1.86, p.z, 0.24, 0.12, 1.2, rot, BLUE, lite(BLUE, 1.2), true);
    };
    const fire = (p, rot) => {   // a fire engine: red, white roof, a blue light bar
      const g = g0(p.x, p.z), y = lowY(p, 3) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      for (const d of [-1.9, 1.9]) box(g, p.x + c * d, y, p.z + s * d, 1.0, 1.0, 2.3, rot, DARK, null, true);
      box(g, p.x - c * 0.5, y + 0.55, p.z - s * 0.5, 5.0, 2.4, 2.45, rot, RED, [0.9, 0.9, 0.88], true);
      box(g, p.x + c * 2.6, y + 0.55, p.z + s * 2.6, 1.6, 2.1, 2.4, rot, RED, lite(RED, 1.1), true); box(g, p.x + c * 3.05, y + 1.65, p.z + s * 3.05, 0.75, 0.75, 2.42, rot, [0.24, 0.3, 0.36], null, true);
      box(g, p.x + c * 2.6, y + 2.66, p.z + s * 2.6, 0.24, 0.12, 1.2, rot, BLUE, lite(BLUE, 1.2), true);
    };
    const trafficCone = P11('stozec_kul', (x, z) => { const g = g0(x, z), y = gy(x, z); box(g, x, y, z, 0.36, 0.04, 0.36, 0, ORANGE, null, true); cone(g, x, y + 0.03, z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, x, y + 0.3, z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const barrier = P11('zapora', (x, z, rot, L) => {   // a red and white barrier on two feet: a striped board 1 m up, an amber lamp at each end   // P11
      const g = g0(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot), nb = Math.max(2, Math.round(L / 0.5));
      for (const d of [-L / 2 + 0.15, L / 2 - 0.15]) { box(g, x + c * d, y - 0.05, z + s * d, 0.06, 1.15, 0.06, rot, WHITE, null, true); box(g, x + c * d, y - 0.02, z + s * d, 0.12, 0.08, 0.75, rot, DARK, null, true);
        box(g, x + c * d, y + 1.15, z + s * d, 0.16, 0.16, 0.16, rot, AMBER, lite(AMBER, 1.1), true); }
      for (let k = 0; k < nb; k++) { const d = -L / 2 + (k + 0.5) * L / nb; box(g, x + c * d, y + 0.84, z + s * d, L / nb, 0.24, 0.05, rot, k % 2 ? WHITE : RED, null, true); }
    });   // P11
    const siteFence = P11('zapora', (p) => {   // a mobile site fence: 3.5 m x 2 m of galvanised mesh in a tube frame, on two concrete feet   // P11
      const g = g0(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03, A = (d, h) => [p.x + c * d, y + h, p.z + s * d];
      for (const d of [-1.72, 1.72]) { box(g, p.x + c * d, y + 0.12, p.z + s * d, 0.05, 1.95, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d, y - 0.05, p.z + s * d, 0.6, 0.17, 0.22, p.rot, CONC, lite(CONC, 1.06), true); }
      box(g, p.x, y + 2.05, p.z, 3.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.15, p.z, 3.5, 0.05, 0.05, p.rot, STEEL, null, true);
      dq(g, A(-1.7, 0.18), A(1.7, 0.18), A(1.7, 2.04), A(-1.7, 2.04), [0.74, 0.76, 0.76], [p.ox, p.oz]);
    });   // P11
    const toilet = P11('wc_kul', (p, col) => { const g = g0(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // a portable toilet, door towards the road   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true); });   // P11
    const canopy = P11('sotor', (p, col) => { const g = g0(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // a 3 m canopy in one colour   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); });   // P11

    /* ---- A: the flag marshal at every post, an extinguisher beside it ---- */
    for (const q of posts) {
      const p = pt(q.s, q.side, 0.9), f = q.side;   // between the rails and the hut, facing the road
      man(p.x + p.tx * 1.1, p.z + p.tz * 1.1, -p.ox, -p.oz, ORANGE, 5);   // (the flag pose; the post's second marshal is in the hut, unseen: the
      void f;                                                             //  track's people stay under tests/browser/ljudje.test.mjs's 600)
      extinguisher(p.x - p.tx * 1.6 + p.ox * 0.3, p.z - p.tz * 1.6 + p.oz * 0.3);
    }
    // the vehicles waiting behind the rails, every ~2.3 km, recovery truck and a rescue van or a fire engine in turn, nose to the road at a slant
    for (let d = 1150, k = 0; d < T.len - 600; d += 2300, k++) {
      const s0 = sAt(d), sd = -roomSide(s0) || 1;   // (the side with less room is the outer verge's: the room side is for the crowds)
      for (const side of [sd, -sd]) {
        const a = spot(s0, s0 + 120, side, [5.5, 7.5, 9.5], 3.4, 4, 1.2); if (!a) continue;
        recovery(a, a.rot + (R() < 0.5 ? 0 : PI)); n++;
        const b = spot(a.s + 9, a.s + 60, side, [5.5, 7.5, 9.5], 3.2, 4, 1.2); if (b) { (k % 2 ? fire : rescue)(b, b.rot); n++; }
        man(a.x - a.ox * 3.2 + a.tx * 3, a.z - a.oz * 3.2 + a.tz * 3, -a.ox, -a.oz, ORANGE, 0);
        break;
      }
    }

    /* ---- B: the access roads closed: a barrier across the mouth a few metres in, two cones, a marshal's car ---- */
    if (lvl >= 2 && ustja) for (const u of ustja) {
      const sm = (u[0] + u[1]) / 2, side = u[2], i = T.idx(((sm % T.len) + T.len) % T.len), L = Math.max(3, u[1] - u[0] - 1);
      const b = pt(sm, side, 3.2); barrier(b.x, b.z, b.rot, Math.min(L, 6)); n++;
      for (const d of [-L / 2 - 0.2, L / 2 + 0.2]) { const c = pt(sm + d, side, 1.4); if (near(c.x, c.z).dd >= 0.5) trafficCone(c.x, c.z); }
      const c = pt(sm, side, 8.5); if (near(c.x, c.z).dd >= 4 && rough(c.x, c.z, 2) < 1) { const g = g0(c.x, c.z), y = lowY(c, 2) + 0.02, rot = Math.atan2(c.oz, c.ox);
        parkedCar(g, c.x, y, c.z, rot, WHITE, 3, undefined, true); box(g, c.x, y + 1.38, c.z, 0.2, 0.1, 1.0, rot, AMBER, lite(AMBER, 1.1), true); n++; }
      man(b.x + b.tx * (Math.min(L, 6) / 2 + 0.8), b.z + b.tz * (Math.min(L, 6) / 2 + 0.8), -b.ox, -b.oz, ORANGE, 0); void i;
    }

    /* ---- C: the camps at the big places: site fences between the crowd and the tents, portable toilets, a canopy ---- */
    if (lvl >= 3) for (const q of T.names) {
      const wgt = FANS[q.n] || 0; if (wgt < 2) continue;
      const sm = sAt(q.d), side = roomSide(sm), half = 18 + wgt * 12, ex = 2.4 + wgt * 1.2 + 2.2;
      for (let s = sm - half; s < sm + half; s += 3.55) { const p = pt(s, side, ex); if (near(p.x, p.z).dd >= ex - 0.5 && slope(p.x, p.z) <= 0.6) { siteFence(p); n++; } }
      const wc = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5]][wgt % 2];
      const t = spot(sm + half + 4, sm + half + 40, side, [4, 6, 8], 2.4, 3, 0.8);
      if (t) for (let k = -1; k <= 1; k++) { const x = t.x + t.tx * k * 1.32, z = t.z + t.tz * k * 1.32; toilet({ ...t, x, z, y: gy(x, z) }, wc); n++; }   // (side by side on the free place itself, behind the rails)
      const c = spot(sm - half - 34, sm - half - 4, side, [5, 7, 9], 2.3, 3, 0.8); if (c) { canopy(c, [[0.2, 0.42, 0.72], [0.9, 0.9, 0.88], [0.78, 0.2, 0.16]][wgt % 3]); n++; }
    }
    void N;
    return { n };
  };
})();
