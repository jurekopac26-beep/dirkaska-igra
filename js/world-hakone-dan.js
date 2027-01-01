/* Hakone, the race day on the closed lap round Hakone (World.ext.hakoneDan.build, called once by buildHakone in js/world-hakone.js after
   the start's gantry and the towns, before the spectators: what it claims the crowd, the trees and the plants keep clear of). The roads
   closed for a day of racing as Japan closes its roads (docs/proge/hakone-dan-dirke.md): every side road shut a few metres in, past the
   main road's fence line, with a row of red cones joined by red-and-white cone bars and an A-frame barricade behind them, a guard in a
   reflective vest behind every other one and a white police motorcycle with its red lamp at some (the police that close the course of
   the road relay on national road 1); white ambulances (a high-roof van, a red band, the red light bar; no emblem) at the start, at
   Miyanoshita, at the summit, at Moto-Hakone and at Hatajuku; one red fire engine at the start; the marshals' posts in orange tabards
   with an extinguisher before the hairpins, about one every 1.5 km. No lettering, no emblems, as few spectators as possible. All
   static, in the builder's chunks (no new material, no new draw call), beyond the barrier line: nothing here collides. The people go
   into the builder's crowd as staff; own random stream. Placed by the distance along the track (the named places of js/tracks/hakone.js,
   T.corners, the side roads' mouths), so it follows the road when another change moves it.
   Three options (docs/vprasanja.md, dd-hakone): A (recommended) the closures and the services, and the spectator areas where the
   builder's few groups stand (Ōhiradai, the summit, the Seven Bends, Sanmaibashi) fenced with red-and-white tape on posts, a portable
   toilet behind each and a few one-person folding chairs (Rally Japan's leaflets: no tarps or tents for taking places, one-person chairs
   allowed, toilets marked); B only the closures and the services; C as A, and four more small taped areas (Kowakidani, Ashinoyu,
   Moto-Hakone, Hatajuku) with a few spectators, and the park and ride by the summit (light cars in a row, the shuttle bus). Off until the
   »ok« (HD_ON); ?dan=A|B|C shows one for the pictures, ?dan=0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrGround, vrNear, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const HD_ON = true, HD_DEF = 'C';   // (the full option C, default after the »ok«)
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return HD_ON ? HD_DEF : null;
  };
  World.ext.hakoneDan = { last: null, build };

  function build(K) {
    const O = option(); World.ext.hakoneDan.last = null; if (!O || !T || !K || !K.CR || !K.exclPush) return 0;
    const A = O !== 'B', C = O === 'C', R = rng(5171), { scen, CR, exclPush, excluded, onBr, sStart, at } = K, PI = Math.PI, L = T.len;
    const krogi = K.krogi || [], ustja = K.ustja || [], railD = K.railD || (() => 1e9);
    const gy = vrGround, near = (x, z) => { const n = vrNear(x, z); return n.i >= 0 ? n.dd : 99; }, wet = (x, z) => vrWater(x, z).e > -2;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.13, 0.11], CONE = [0.88, 0.2, 0.1], STEEL = [0.62, 0.63, 0.65], RUBBER = [0.24, 0.24, 0.25];
    const HIO = [1, 0.5, 0.08], HIG = [0.78, 0.9, 0.2], LAMP = [1, 0.3, 0.25], LOO = [0.55, 0.72, 0.86], FIRE = [0.8, 0.1, 0.08];
    const CARS = [[0.92, 0.92, 0.9], [0.86, 0.86, 0.84], [0.74, 0.76, 0.78], [0.84, 0.8, 0.68], [0.7, 0.78, 0.86]];   // light paint only (CLAUDE.md)
    const CHAIRS = [[0.2, 0.42, 0.7], [0.3, 0.55, 0.36], [0.85, 0.5, 0.12], [0.62, 0.62, 0.64]];
    const FANS = [[0.86, 0.14, 0.12], [0.96, 0.82, 0.2], [0.16, 0.36, 0.78], [0.95, 0.95, 0.95], [0.2, 0.6, 0.3], [1, 0.55, 0.1]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const wrap = (s) => ((s % L) + L) % L;
    let nPeople = 0, nThings = 0, nClosed = 0; const dClosed = [];

    // a point 'ex' beyond the barrier line on 'side' at s (the ground there, the road's height hy, its direction, the outward unit vector)
    const pt = (s, side, ex) => { s = wrap(s); const q = crAt(s), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), hy: q.hy, i: q.i, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const own = [];
    const taken = (x, z, r) => { for (const m of own) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // by the road: off the other legs of the hairpins, off the bridges, the houses, the railway's bed and the water, on ground near the road's
    // height (not down the bank, not up the cutting)
    const byRoad = (p, dd, tol) => !onBr[p.i] && near(p.x, p.z) >= dd && !excluded(p.x, p.z) && railD(p.x, p.z) > 3 && !wet(p.x, p.z) && Math.abs(p.y - p.hy) < (tol || 1.6);
    const free = (p, r, dd, mr) => byRoad(p, dd, 1.8) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.6 : mr);
    const claim = (p, r) => { own.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); nThings++; return p; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 2.5) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const along = (p, flip) => p.rot + (flip ? PI : 0);
    const named = (n) => { const q = (T.names || []).find(o => o.n === n); return q ? at(q.d) : null; };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, fan) => { if (near(x, z) < 0.6) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, fan ? { col, pose: pose || 0 } : { col, staff: true, pose: pose || 0 }, 1); if (ok) nPeople++; return ok; };
    const marshal = (p) => man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, HIO, 0);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, STEEL, null, true); });   // P11
    // the red traffic cone of Japan's roadworks: a square rubber foot, the cone, a white reflective band
    const tCone = P11('stozec_kul', (g, x, y, z) => { box(g, x, y, z, 0.38, 0.04, 0.38, 0, RUBBER, null, true); cone(g, x, y + 0.04, z, 0.15, 0.68, 6, CONE, lite(CONE, 1.1), 0);   // P11
      cyl(g, x, y + 0.36, z, 0.096, 0.12, 6, WHITE, WHITE, 0.08); });   // P11
    // a cone bar from one cone's top to the next: red and white blocks
    const coneBar = (g, a, b, y) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), r = Math.atan2(dz, dx), n = Math.max(2, Math.round(l / 0.4));
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; box(g, a[0] + dx * t, y, a[1] + dz * t, l / n, 0.06, 0.06, r, k % 2 ? WHITE : RED, null, true); } };
    // the A-frame barricade: two A legs, two boards in red and white blocks
    const aFrame = P11('zapora', (g, x, y, z, r) => { const c = Math.cos(r), s = Math.sin(r);   // P11
      for (const d of [-0.55, 0.55]) box(g, x + c * d, y, z + s * d, 0.05, 0.95, 0.45, r, STEEL, null, true);
      for (const h of [0.5, 0.78]) for (let k = 0; k < 4; k++) { const d = (k - 1.5) * 0.3; box(g, x + c * d, y + h, z + s * d, 0.3, 0.16, 0.04, r, k % 2 ? WHITE : RED, null, true); } });   // P11
    // the police motorcycle: white, its two wheels, the fairing, the red lamp over the front
    const motorbike = (g, x, y, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot);
      for (const d of [-0.72, 0.72]) box(g, x + c * d, y, z + s * d, 0.62, 0.62, 0.12, rot, RUBBER, null, false);
      box(g, x, y + 0.36, z, 1.3, 0.22, 0.2, rot, STEEL, null, true); box(g, x + c * 0.45, y + 0.5, z + s * 0.45, 0.5, 0.5, 0.56, rot, WHITE, lite(WHITE, 1.04), true);
      box(g, x - c * 0.25, y + 0.62, z - s * 0.25, 0.75, 0.12, 0.3, rot, [0.3, 0.3, 0.32], null, true); box(g, x - c * 0.62, y + 0.45, z - s * 0.62, 0.42, 0.36, 0.5, rot, WHITE, null, true);
      box(g, x + c * 0.62, y + 1.0, z + s * 0.62, 0.12, 0.12, 0.12, rot, LAMP, LAMP, true); };
    // the ambulance: a white high-roof van, a red band, the red light bar; no emblem
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x - c * 0.4, y + 1.83, p.z - s * 0.4, 3.7, 0.22, 1.6, rot, WHITE, null, true);
      box(g, p.x, y + 0.82, p.z, 4.62, 0.2, 1.93, rot, RED, null, true); box(g, p.x + c * 1.2, y + 2.05, p.z + s * 1.2, 0.24, 0.13, 1.25, rot, [0.9, 0.9, 0.92], LAMP, true); };
    // the fire engine: a red cab and body, the white ladder over it, the red light bar
    const fireEngine = (p, rot) => { const g = G(p), y = lowY(p, 1.6) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      for (const d of [-2.2, 1.9]) for (const e of [-0.95, 0.95]) box(g, p.x + c * d - s * e, y, p.z + s * d + c * e, 0.9, 0.9, 0.3, rot, RUBBER, null, false);
      box(g, p.x + c * 2.2, y + 0.45, p.z + s * 2.2, 1.6, 2.0, 2.2, rot, FIRE, lite(FIRE, 1.05), true); box(g, p.x + c * 2.75, y + 1.5, p.z + s * 2.75, 0.5, 0.7, 2.05, rot, [0.5, 0.6, 0.68], null, true);
      box(g, p.x - c * 1.0, y + 0.45, p.z - s * 1.0, 4.8, 2.2, 2.3, rot, FIRE, lite(FIRE, 1.05), true); box(g, p.x - c * 1.0, y + 1.25, p.z - s * 1.0, 4.82, 0.12, 2.32, rot, WHITE, null, true);
      for (const e of [-0.45, 0.45]) box(g, p.x - c * 0.8 - s * e, y + 2.7, p.z - s * 0.8 + c * e, 5.4, 0.08, 0.08, rot, WHITE, null, true);
      for (let k = 0; k < 9; k++) box(g, p.x - c * (3.3 - k * 0.62), y + 2.7, p.z - s * (3.3 - k * 0.62), 0.05, 0.06, 0.9, rot, WHITE, null, true);
      box(g, p.x + c * 2.4, y + 2.45, p.z + s * 2.4, 0.26, 0.13, 1.6, rot, [0.9, 0.9, 0.92], LAMP, true); };
    // the shuttle bus of the park and ride: a cream body, the windows' band, the wheels (no lettering)
    const bus = (p, rot) => { const g = G(p), y = lowY(p, 2.5) + 0.02, c = Math.cos(rot), s = Math.sin(rot), body = [0.9, 0.88, 0.8];
      for (const d of [-3.4, 3.2]) for (const e of [-1.05, 1.05]) box(g, p.x + c * d - s * e, y, p.z + s * d + c * e, 0.95, 0.95, 0.3, rot, RUBBER, null, false);
      box(g, p.x, y + 0.4, p.z, 10.5, 2.6, 2.45, rot, body, lite(body, 1.03), true); box(g, p.x, y + 1.7, p.z, 10.52, 0.95, 2.47, rot, [0.42, 0.52, 0.6], null, true);
      box(g, p.x, y + 1.1, p.z, 10.54, 0.18, 2.49, rot, [0.2, 0.46, 0.66], null, true); };
    // a portable toilet: a light blue cabin, the white roof
    const loo = P11('wc_kul', (p) => { const g = G(p), y = lowY(p, 0.7) - 0.03, r = Math.atan2(-p.oz, -p.ox); box(g, p.x, y, p.z, 1.15, 2.25 + p.y - y, 1.15, r, LOO, null, true); box(g, p.x, p.y + 2.22, p.z, 1.25, 0.12, 1.25, r, WHITE, null, true); });   // P11
    // a one-person folding chair: the seat, the back, the legs
    const chair = P11('stol_kul', (p, col) => { const g = G(p), r = Math.atan2(-p.oz, -p.ox), c = Math.cos(r), s = Math.sin(r);   // P11
      box(g, p.x, p.y + 0.4, p.z, 0.45, 0.04, 0.45, r, col, null, true); box(g, p.x - c * 0.22, p.y + 0.42, p.z - s * 0.22, 0.04, 0.42, 0.45, r, col, null, true);
      for (const d of [-0.18, 0.18]) box(g, p.x - s * d, p.y - 0.02, p.z + c * d, 0.42, 0.42, 0.03, r, STEEL, null, true); });   // P11
    // red and white tape at ~1 m on thin white posts every 3 m, broken where a post would stand off the ground, in the water or on another leg
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!byRoad(p, 0.6, 1.3) || taken(p.x, p.z, 0.2)) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.05, 1.2, 0.05, p.rot, WHITE, null, true);   // P11
        if (a) for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, P = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u], c = k % 2 ? WHITE : RED;
          g.quadO(P(t0, 0.93), P(t1, 0.93), P(t1, 1.0), P(t0, 1.0), c, [(a.x + p.x) / 2 + p.ox, p.y + 0.95, (a.z + p.z) / 2 + p.oz]);
          g.quadO(P(t0, 0.93), P(t1, 0.93), P(t1, 1.0), P(t0, 1.0), c, [(a.x + p.x) / 2 - p.ox, p.y + 0.95, (a.z + p.z) / 2 - p.oz]); }
        });   // P11
        a = p; } };

    /* ---- groups ---- */
    const post = (s, side, ext) => { const p = spot(s, s + 12, side, [1.6, 2.2], 0.5, 1, 0.8) || spot(s, s + 12, -side, [1.6, 2.2], 0.5, 1, 0.8); if (!p) return false;
      marshal(p); if (ext) { const q = pt(p.s + 1.1, p.side, p.ex - 0.4); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } return true; };
    const vehicle = (sa, sb, side, kind) => { const big = kind === 'fire' || kind === 'bus', p = spot(sa, sb, side, big ? [4.5, 6, 7.5] : [3.6, 5, 6.5], big ? 5.6 : 2.8, 2.6, big ? 0.8 : 0.9); if (!p) return false;
      if (kind === 'amb') ambulance(p, along(p, false)); else if (kind === 'fire') fireEngine(p, along(p, false)); else if (kind === 'bus') bus(p, along(p, false));
      else parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, along(p, R() < 0.4), pick(CARS), 2 + Math.floor(R() * 2)); return true; };
    const either = (sa, sb, side, kind) => vehicle(sa, sb, side, kind) || vehicle(sa, sb, -side, kind);
    // a spectator area: the tape along the barrier on the side where it stands level, the toilet behind it, a few chairs; with fans > 0 a few people
    const area = (s0, len, fans, loos) => {
      let side = 1, best = 1e9;
      for (const sd of [-1, 1]) { let b = 0; for (let s = s0 - len / 2; s <= s0 + len / 2; s += 6) { const p = pt(s, sd, 2.5); b += Math.abs(p.y - p.hy) + rough(p.x, p.z, 1.5) + (byRoad(p, 1.5, 1.4) ? 0 : 3); } if (b < best) { best = b; side = sd; } }
      tape(s0 - len / 2, s0 + len / 2, side, 1.2);
      for (let k = 0; k < loos; k++) { const p = spot(s0 - len / 2 + k * 10, s0 + len / 2 + 30, side, [6.5, 8, 9.5], 0.9, 5, 0.6); if (p) loo(p); }
      for (let k = 0, s = s0 - len / 2 + 4; k < 3 && s < s0 + len / 2; k++, s += len / 3) { const p = spot(s, s + 8, side, [2.4, 3], 0.35, 1.8, 0.4); if (p) chair(p, pick(CHAIRS)); }
      for (let k = 0, n = fans; k < n * 5 && n > 0; k++) { const p = pt(s0 + (R() - 0.5) * len, side, 2.4 + R() * 2.2); if (!byRoad(p, 1.8, 1.3) || taken(p.x, p.z, 0.4)) continue;
        if (man(p.x, p.z, -p.ox, -p.oz, pick(FANS), R() < 0.3 ? 6 : 0, true)) n--; }
      return side;
    };

    /* ---- the side roads: each shut a few metres in, past the fence line; a guard behind every other, a police motorcycle at every fifth ---- */
    {
      const km = krogi.map(k => ({ x: k[0], z: k[1], r: k[2] }));
      ustja.forEach((u, k) => {
        const sm = wrap((u[0] + u[1]) / 2), side = u[2], m = pt(sm, side, 0);
        let c = null, cd = 1e9;   // (the side road's circle nearest 6 m from the mouth, on the far side of the main road's edge, not on another leg)
        for (const e of km) { const d = Math.hypot(e.x - m.x, e.z - m.z); if (d < 3 || d > 16) continue; const q = vrNear(e.x, e.z);
          if (q.dd < 2.5 || Math.abs(((q.i - m.i + T.N * 1.5) % T.N) - T.N / 2) > 12 || wet(e.x, e.z)) continue; if (Math.abs(d - 6) < cd) { cd = Math.abs(d - 6); c = e; } }
        if (!c) return;
        const ux = (c.x - m.x) / Math.hypot(c.x - m.x, c.z - m.z), uz = (c.z - m.z) / Math.hypot(c.x - m.x, c.z - m.z), vx = -uz, vz = ux, hw = Math.max(1.4, c.r - 1.8), g = scen.get(c.x, c.z);
        const n = Math.max(2, Math.round((2 * hw - 0.6) / 1.5) + 1), cs = [];
        for (let j = 0; j < n; j++) { const o = -hw + 0.3 + (2 * hw - 0.6) * j / (n - 1), x = c.x + vx * o, z = c.z + vz * o; if (near(x, z) < 1.5) continue; const y = gy(x, z) + 0.06; tCone(g, x, y, z); cs.push([x, z, y]); }
        for (let j = 1; j < cs.length; j++) coneBar(g, cs[j - 1], cs[j], Math.max(cs[j - 1][2], cs[j][2]) + 0.6);
        { const x = c.x + ux * 1.2, z = c.z + uz * 1.2; aFrame(g, x, gy(x, z) + 0.04, z, Math.atan2(vz, vx)); }
        exclPush(c.x, c.z, hw + 0.5); own.push([c.x, c.z, hw]); nThings++; nClosed++; dClosed.push(Math.round(wrap(sm - sStart)));
        if (k % 2 === 0) { const x = c.x + ux * 2.6 + vx * (hw - 0.6), z = c.z + uz * 2.6 + vz * (hw - 0.6); man(x, z, -ux, -uz, HIG, 0); }
        if (k % 5 === 2) { const x = c.x + ux * 3.2 - vx * (hw - 0.7), z = c.z + uz * 3.2 - vz * (hw - 0.7); if (near(x, z) > 2) { motorbike(g, x, gy(x, z) + 0.04, z, Math.atan2(vz, vx) + 0.3); nThings++; } }
      });
    }

    /* ---- the start in Yumoto: the ambulance and the fire engine past the line, a marshal either side; the ambulances along the lap ---- */
    either(sStart + 40, sStart + 200, 1, 'amb'); either(sStart + 60, sStart + 260, -1, 'fire');
    post(sStart + 10, 1, true); post(sStart + 14, -1, false);
    for (const [nm, off] of [['Miyanoshita', 30], ['Vrh · 874 m', 40], ['Moto-Hakone', 30], ['Hatajuku', 20]]) { const s = named(nm); if (s != null) either(s + off, s + off + 260, 1, 'amb'); }

    /* ---- the marshals' posts before the hairpins, about one every 1.5 km ---- */
    {
      let last = -1e9;
      const CN = (T.corners || []).filter(c => c.sev >= 3).map(c => wrap(c.s0 - sStart)).sort((a, b) => a - b);
      for (const d of CN) { if (d < 300 || d > L - 200 || d - last < 1500) continue; if (post(at(d - 28), (d % 2 < 1) ? 1 : -1, true)) last = d; }
    }

    /* ---- the spectator areas (A, C): where the builder's few groups stand; with C four more small ones, a few people at each ---- */
    if (A) {
      for (const [nm, off, len] of [['Ōhiradai', 0, 50], ['Vrh · 874 m', 0, 50], ['Sedem ovinkov', 60, 80], ['Sanmaibashi', 0, 40]]) { const s = named(nm); if (s != null) area(wrap(s + off), len + 10, 0, 1); }
    }
    if (C) {
      for (const [nm, off] of [['Kowakidani', 40], ['Ashinoyu', 20], ['Moto-Hakone', 80], ['Hatajuku', 60]]) { const s = named(nm); if (s != null) area(wrap(s + off), 30, 4, 1); }
      // the park and ride by the summit: light cars in a row off the road, the shuttle bus waiting
      const s = named('Vrh · 874 m');
      if (s != null) { either(s + 80, s + 400, -1, 'bus'); for (let k = 0, q = s + 90; k < 7 && q < s + 500; k++) { if (!vehicle(q, q + 40, -1, 'car')) q += 30; else q = own[own.length - 1] ? q + 8 : q + 40; } }
    }

    World.ext.hakoneDan.last = { option: O, people: nPeople, things: nThings, closed: nClosed, at: dClosed };   // (what the last build put down: for the pictures and the tests)
    return nThings;
  }
})();
