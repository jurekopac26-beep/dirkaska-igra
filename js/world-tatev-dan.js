/* Tatev, the race day beside the road H-46 (World.ext.tatevDan, called by buildKratke in js/world-kratke.js after the spectators, before the
   plants and the rocks: KR.tatev.dan). The road closed for a hill climb as such roads are closed in Armenia (docs/proge/tatev-dan-dirke.md):
   a patrol car of the police and grey concrete blocks at both ends, red-and-white tape on thin posts where people stand, marshals in orange vests with a fire extinguisher at their posts, an ambulance at the start, at the rock
   bridge and at the finish, a few one-colour canopies for the timekeepers and the crews. No lettering, no emblems, as few spectators as
   possible. Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands beyond the barrier line: out
   of the cars' reach, nothing here collides. The people go into the builder's instanced crowd as staff. Own random stream.
   Three options (docs/vprasanja.md, dd-tatev): A modest (the closures, the marshals' posts, the ambulances), B middle (A, the tape, a marshal
   at every hairpin, the canopies at the start and the finish), C full (B, more canopies, toilets, the crews' and the spectators' cars and a
   few small groups of spectators at four hairpins). Off on main until the »ok« (TD_ON); ?dan=A|B|C shows one for the pictures, ?dan=0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const TD_ON = false, TD_DEF = 'B';   // (the recommended option, shown once TD_ON is true: after the »ok«)
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return TD_ON ? TD_DEF : null;
  };

  World.ext.tatevDan = function (K) {
    const O = option(); if (!O) return 0;
    const B = O !== 'A', C = O === 'C', R = rng(46046), { scen, CR, excl, crSoft, exclPush, sStart, sFin } = K, PI = Math.PI;
    const sMax = (T.N - 3) * T.ds, gy = caGround, near = (x, z) => vrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.13, 0.11], CONC = [0.68, 0.67, 0.63], POLE = [0.56, 0.56, 0.58];
    const HIO = [1, 0.5, 0.08], HIY = [0.95, 0.86, 0.12], PBLUE = [0.12, 0.3, 0.72], WOOD = [0.6, 0.5, 0.36];
    const TENTS = [[0.92, 0.92, 0.9], [0.16, 0.32, 0.66], [0.8, 0.18, 0.14], [0.94, 0.66, 0.12]];   // canopies: one colour each
    const CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.84, 0.8, 0.68], [0.64, 0.74, 0.86], [0.86, 0.84, 0.8], [0.8, 0.62, 0.5]];   // light paint only
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    let nPeople = 0, nThings = 0;

    // a point 'ex' beyond the barrier line on 'side' at s: the ground, the road's height there (hy), the road's direction and the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), hy: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const landmark = (x, z) => { for (const e of excl) { if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    const own = [];   // own footprints [x, z, r]
    const taken = (x, z, r) => { for (const m of own) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // by the road: off every other leg, no landmark, on ground near the road's height (not over the gorge's drop, not up the cut)
    const byRoad = (p, dd, tol) => near(p.x, p.z) >= dd && !landmark(p.x, p.z) && Math.abs(p.y - p.hy) < (tol || 1.6);
    const free = (p, r, dd, mr) => byRoad(p, dd, 2.2) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.7 : mr);
    const claim = (p, r) => { own.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); nThings++; return p; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 2.5) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const G = (p) => scen.get(p.x, p.z);

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) nPeople++; return ok; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, k % 3 === 2 ? HIY : HIO, 0);
    const fan = (p) => man(p.x, p.z, -p.ox, -p.oz, pick(K.fans), R() < 0.15 ? 6 : R() < 0.5 ? 0 : 4);
    const extinguisher = (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, POLE, null, true); };
    // a concrete block (the plain grey kind at the closures; 'band': the red and white painted one on the edge of the road)
    const block = (p, band) => { const g = G(p), y = lowY(p, 1) - 0.05;
      if (!band) { box(g, p.x, y, p.z, 2.0, 0.66, 0.62, p.rot, CONC, lite(CONC, 1.06), true); return; }
      for (let k = 0; k < 4; k++) { const d = (k - 1.5) * 0.5; box(g, p.x + p.tx * d, y, p.z + p.tz * d, 0.5, 0.66, 0.62, p.rot, k % 2 ? RED : WHITE, null, true); } };
    // red and white tape at ~1 m on thin steel posts every 3 m, broken where a post would stand off the ground or on another leg
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!byRoad(p, 0.4, 1.3)) { a = null; continue; }
        const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.04, 1.2, 0.04, p.rot, POLE, null, true);
        if (a) for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, L = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u], c = k % 2 ? WHITE : RED;
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 + p.ox, p.y + 0.95, (a.z + p.z) / 2 + p.oz]);
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 - p.ox, p.y + 0.95, (a.z + p.z) / 2 - p.oz]); }
        a = p; } };
    const canopy = (p, col) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // 3 m x 3 m, four legs, a table under it
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.05, 2.12 + p.y - y, 0.05, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.05, p.z, 3.04, 0.26, 3.04, p.rot, col, null, true); cone(g, p.x, p.y + 2.31, p.z, 2.15, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4);
      box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.7, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + c * d, p.y - 0.02, p.z + s * d, 0.05, 0.74, 0.6, p.rot, POLE, null, true); };
    // the patrol car: white, a blue band along its sides, the light bar (blue and red)
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, p.x, y, p.z, rot, WHITE, 2); box(g, p.x, y + 0.52, p.z, 4.42, 0.15, 1.83, rot, PBLUE, null, true);
      box(g, p.x - c * 0.87, y + 1.32, p.z - s * 0.87, 2.3, 0.03, 1.38, rot, WHITE, null, true);   // (the roof white: the stock car's may be black)
      box(g, p.x - c * 0.25 + s * 0.3, y + 1.34, p.z - s * 0.25 - c * 0.3, 0.2, 0.11, 0.55, rot, PBLUE, [0.3, 0.5, 1], true);
      box(g, p.x - c * 0.25 - s * 0.3, y + 1.34, p.z - s * 0.25 + c * 0.3, 0.2, 0.11, 0.55, rot, RED, [1, 0.35, 0.3], true); };
    // the ambulance: a white van, a red band, a light bar
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4); const c = Math.cos(rot), s = Math.sin(rot);
      box(g, p.x - c * 0.4, y + 1.83, p.z - s * 0.4, 3.7, 0.03, 1.48, rot, WHITE, null, true);   // (the roof white)
      box(g, p.x, y + 0.82, p.z, 4.62, 0.2, 1.93, rot, RED, null, true); box(g, p.x, y + 1.86, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.4, 0.5, 1], true); };
    const toilet = (p, col) => { const g = G(p), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.24, 0.1, 1.24, r, WHITE, null, true); };
    const along = (p, flip) => p.rot + (flip ? PI : 0);

    /* ---- groups ---- */
    const post = (s, side, k, ext) => { const p = pt(s, side, 1.8); if (!byRoad(p, 1, 1.6)) return; marshal(p, k); if (ext) { const q = pt(s + 1, side, 1.3); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } };
    const blocks = (s, n, side, ex, band) => { for (let k = 0; k < n; k++) { const p = pt(s + k * 2.2, side, ex); if (byRoad(p, 0.5, 1.4) && !taken(p.x, p.z, 0.9)) { claim(p, 1); block(p, band); } } };
    const vehicle = (sa, sb, side, kind) => { const p = spot(sa, sb, side, [3.6, 5, 6.5], 2.6, 2.6, 0.9); if (!p) return false;
      if (kind === 'police') police(p, along(p, R() < 0.5)); else if (kind === 'amb') ambulance(p, along(p, false)); else parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, along(p, R() < 0.4), pick(CARS), kind === 'bus' ? 4 : Math.floor(R() * 6)); return true; };
    const tents = (sa, sb, side, n, k0) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [5, 6.5, 8], 2.3, 3.2, 0.8); if (!p) return; canopy(p, TENTS[(k0 + k) % TENTS.length]); s = p.s + 4; } };
    const toilets = (sa, sb, side, n) => { const p0 = spot(sa, sb, side, [4, 5.5], 0.8 * n, 2.4, 0.6); if (!p0) return; const c = pick([[0.26, 0.5, 0.72], [0.3, 0.58, 0.5]]);   // (a row of n, 1.3 m apart)
      for (let k = 0; k < n; k++) { const p = pt(p0.s + (k - (n - 1) / 2) * 1.3, side, p0.ex); if (byRoad(p, 2, 2.2)) toilet(p, c); } };
    const group = (sa, sb, side, n) => { for (let k = 0; k < n * 4 && n > 0; k++) { const p = pt(sa + R() * (sb - sa), side, 2.4 + R() * 2.2); if (!byRoad(p, 1.8, 1.4) || taken(p.x, p.z, 0.4)) continue; if (fan(p)) n--; } };

    // which side of the road is level beside it from sa to sb (the gorge falls away on the other)
    const level = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += Math.abs(p.y - p.hy) + rough(p.x, p.z, 2) + (near(p.x, p.z) < ex * 0.6 ? 6 : 0); b += Math.abs(q.y - q.hy) + rough(q.x, q.z, 2) + (near(q.x, q.z) < ex * 0.6 ? 6 : 0); } return a <= b ? 1 : -1; };

    /* ---- the start, on the edge of the plateau: the road closed behind the grid, the ambulance, the timekeepers' canopies ---- */
    {
      const s0 = sStart, sd = level(s0 - 70, s0 - 10, 5);
      blocks(s0 - 92, 2, sd, 0.6, false); blocks(s0 - 92, 2, -sd, 0.6, false); vehicle(s0 - 86, s0 - 70, sd, 'police');
      vehicle(s0 + 36, s0 + 80, sd, 'amb'); post(s0 + 4, -sd, 0, true); post(s0 + 6, sd, 1, false); post(s0 + 90, -sd, 2, false);
      if (B) { for (const side of [-1, 1]) tape(s0 - 30, s0 + 70, side, 1.0); tents(s0 + 8, s0 + 34, sd, 3, 0); blocks(s0 + 74, 3, -sd, 0.5, true); }
      if (C) { tents(s0 + 10, s0 + 40, -sd, 2, 3); toilets(s0 - 120, s0 - 90, sd, 3); for (let k = 0; k < 5; k++) vehicle(s0 - 150 + k * 12, s0 - 96, sd, k === 2 ? 'bus' : 'car'); vehicle(s0 - 140, s0 - 100, -sd, 'car'); }
    }

    /* ---- the hairpins (def.hairpins: [metres after the start, altitude, 1 right / -1 left, leg]): the outside is the turn's other side ---- */
    {
      const HP = (T.def.hairpins || []).map(h => ({ s: sStart + h[0], out: -h[2] })).filter(h => h.s > sStart + 120 && h.s < sFin - 60);
      const crowd = new Set(C ? [3, 6, 11, 15] : []);   // (C: a few spectators at four of them, behind the tape)
      // (on the apex the barrier stands out on the parapet over the drop: the posts where the road straightens, on the level side)
      HP.forEach((h, k) => {
        const sa = h.s + (k % 2 ? -38 : 22), sd = level(sa, sa + 16, 2), p = spot(sa, sa + 16, sd, [1.6, 2.4], 0.5, 1, 0.8);
        if (p && (k % 2 === 0 || B)) { marshal(p, k); if (B) { const q = pt(p.s + 1.2, sd, p.ex - 0.5); if (byRoad(q, 0.6, 1.4)) extinguisher(q); tape(p.s - 9, p.s + 9, sd, 1.0); } }
        if (C && k % 3 === 0) post(h.s + (k % 2 ? 26 : -30), -sd, k + 1, false);
        if (crowd.has(k)) { tape(h.s - 50, h.s - 22, sd, 1.4); group(h.s - 48, h.s - 24, sd, 7); }
      });
    }

    /* ---- the rock bridge (the bottom of the gorge): the service point, its ambulance; the tape where the place's few spectators stand ---- */
    {
      const q = (T.names || []).find(n => n.n.startsWith('Hudičev'));
      if (q) { const s0 = sStart + q.d;
        vehicle(s0 + 40, s0 + 90, 1, 'amb') || vehicle(s0 + 40, s0 + 90, -1, 'amb'); post(s0 - 30, 1, 0, true); post(s0 + 30, -1, 1, true);
        if (!B) vehicle(s0 - 80, s0 - 40, 1, 'police') || vehicle(s0 - 80, s0 - 40, -1, 'police');
        if (B) { tape(s0 - 28, s0 + 12, -1, 1.2); tape(s0 - 20, s0 + 20, 1, 1.0); vehicle(s0 - 80, s0 - 40, 1, 'police') || vehicle(s0 - 80, s0 - 40, -1, 'police'); }
        if (C) { tents(s0 + 30, s0 + 80, 1, 1, 1); toilets(s0 + 50, s0 + 110, 1, 2); } }
    }

    /* ---- the finish below the village: marshals at the line, the ambulance, the road closed beyond the cars' park ---- */
    {
      const s1 = sFin, sd = K.padF ? K.padF.sd : 1, e = Math.min(sMax, s1 + 150);
      post(s1 + 6, sd, 0, true); post(s1 + 8, -sd, 1, false); post(s1 - 40, -sd, 2, false);
      vehicle(Math.min(sMax - 30, s1 + 30), e, -sd, 'amb') || vehicle(Math.min(sMax - 30, s1 + 30), e, sd, 'amb');
      vehicle(Math.max(s1 + 40, sMax - 40), sMax, sd, 'police') || vehicle(Math.max(s1 + 40, sMax - 40), sMax, -sd, 'police');
      blocks(Math.min(sMax - 6, s1 + 120), 2, sd, 0.6, false); blocks(Math.min(sMax - 6, s1 + 120), 2, -sd, 0.6, false);
      if (B) { for (const side of [-1, 1]) tape(s1 - 50, s1 + 10, side, 1.0); tents(s1 + 12, s1 + 40, -sd, 2, 1); }
      if (C) { tents(s1 + 40, s1 + 70, -sd, 1, 2); toilets(s1 + 50, e, -sd, 2); for (let k = 0; k < 3; k++) vehicle(s1 + 60 + k * 10, e, -sd, 'car'); }
    }
    World.ext.tatevDan.last = { option: O, people: nPeople, things: nThings };   // (what the last build put down: for the pictures and the tests)
    return nThings;
  };
})();
