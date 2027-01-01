/* Mã Pí Lèng, the race day beside the road QL4C (World.ext.mapilengDan, called by the road's builder after the spectators, before the plants
   and the rocks: KR.mapileng.dan in js/world-mapileng.js). The road
   closed for the race as roads are closed for races in Vietnam (docs/proge/mapileng-dan-dirke.md): the traffic police at both ends (a white
   patrol car, its officers' motorbikes), a line of plastic water-filled barriers across the road, cones, red-and-white tape on thin posts where
   people stand, marshals in high-visibility vests with a fire extinguisher at their posts, an ambulance at the start, by the memorial and at
   the finish, a few one-colour canopies for the timekeepers and the crews, the local people's motorbikes parked off the road where they watch.
   No lettering, no emblems, as few spectators as possible. Everything is placed by its distance along the road (from the start, the hairpins
   of def.curves, the memorial and the viewpoints of T.names, the finish), so it follows the road wherever its ends lie (the longer road of
   #1681 included). Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands beyond the barrier
   line: out of the cars' reach, nothing here collides. The people go into the builder's instanced crowd as staff. Own random stream.
   Three options (docs/vprasanja.md, dd-mapileng): A modest (the closures, the marshals' posts, the ambulances), B middle (A, the tape, a
   marshal at every hairpin, the canopies at the start and the finish, the police's motorbikes), C full (B, more canopies, toilets, the
   people's motorbikes in rows and a few small groups of spectators at the memorial and the viewpoints). On, C by default (decided 11. 12.,
   MD_ON, MD_DEF); ?dan=A|B|C shows one for the pictures, ?dan=0 none. The colours of the barriers, the cones, the tape, the vests and the
   ambulance are not confirmed by the sources (docs/proge/mapileng-dan-dirke.md); the police's are. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const MD_ON = true, MD_DEF = 'C';   // odločitev: dan dirke = C (polno), privzeto vklopljeno
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return MD_ON ? MD_DEF : null;
  };

  World.ext.mapilengDan = function (K) {
    const O = option(); if (!O) return 0;
    const B = O !== 'A', C = O === 'C', R = rng(40411), { scen, excl, crSoft, exclPush, sStart, sFin } = K, PI = Math.PI;
    const sMax = (T.N - 3) * T.ds, gy = caGround, near = (x, z) => vrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.13, 0.11], POLE = [0.56, 0.56, 0.58], HIO = [1, 0.5, 0.08], HIY = [0.86, 0.95, 0.16];
    const PYEL = [0.93, 0.78, 0.16], PBLUE = [0.14, 0.3, 0.7], TYRE = [0.12, 0.12, 0.13], DARK = [0.3, 0.31, 0.33];
    const WB = [[0.92, 0.42, 0.1], [0.93, 0.93, 0.9]];   // the water-filled barriers: orange and white, one after the other
    const TENTS = [[0.93, 0.93, 0.9], [0.18, 0.36, 0.7], [0.84, 0.2, 0.15], [0.95, 0.74, 0.14]];   // canopies: one colour each
    const BIKES = [[0.84, 0.18, 0.15], [0.2, 0.36, 0.72], [0.9, 0.9, 0.88], [0.72, 0.74, 0.76], [0.92, 0.66, 0.16], [0.58, 0.2, 0.42]];   // the people's motorbikes: no black ones
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    let nPeople = 0, nThings = 0;

    // a point 'ex' beyond the barrier line on 'side' at s: the ground, the road's height there (hy), the road's direction and the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), hy: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const landmark = (x, z) => { for (const e of excl) { if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    const own = K.CR.own = [];   // own footprints [x, z, r] (js/world-mapileng.js keeps its rocks off them)
    const taken = (x, z, r) => { for (const m of own) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // by the road: off every other leg, no landmark, on ground near the road's height (not over the drop below the parapet, not up the cut)
    const byRoad = (p, dd, tol) => near(p.x, p.z) >= dd && !landmark(p.x, p.z) && Math.abs(p.y - p.hy) < (tol || 1.6);
    const free = (p, r, dd, mr) => byRoad(p, dd, 2.2) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.7 : mr);
    const claim = (p, r) => { own.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); nThings++; return p; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 2.5) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; const ok = crowdPut(K.CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) nPeople++; return ok; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, k % 3 === 2 ? HIY : HIO, 0);
    const officer = (p) => man(p.x, p.z, -p.ox, -p.oz, PYEL, 0);
    const fan = (p) => man(p.x, p.z, -p.ox, -p.oz, pick(K.fans), R() < 0.15 ? 6 : R() < 0.5 ? 0 : 4);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, POLE, null, true); });   // P11
    // a plastic water-filled barrier, 1.2 m along the road, 0.8 m high, wider at the foot (orange and white in turn)
    const barrier = P11('voda', (p, k) => { const g = G(p), y = lowY(p, 0.7) - 0.04, col = WB[k % 2];   // P11
      box(g, p.x, y, p.z, 1.2, 0.5 + p.y - y, 0.55, p.rot, col, null, true); box(g, p.x, p.y + 0.5, p.z, 1.12, 0.3, 0.36, p.rot, col, lite(col, 1.06), true); });   // P11
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p); box(g, p.x, p.y - 0.02, p.z, 0.36, 0.04, 0.36, p.rot, HIO, null, true); cone(g, p.x, p.y + 0.02, p.z, 0.14, 0.66, 6, HIO, WHITE, 0); });   // P11
    // red and white tape at ~1 m on thin steel posts every 3 m, broken where a post would stand off the ground or on another leg
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!byRoad(p, 0.4, 1.3)) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.04, 1.2, 0.04, p.rot, POLE, null, true);   // P11
        if (a) for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, L = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u], c = k % 2 ? WHITE : RED;
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 + p.ox, p.y + 0.95, (a.z + p.z) / 2 + p.oz]);
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 - p.ox, p.y + 0.95, (a.z + p.z) / 2 - p.oz]); }
        });   // P11
        a = p; } };
    const canopy = P11('sotor', (p, col) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // 3 m x 3 m, four legs, a table under it   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.05, 2.12 + p.y - y, 0.05, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.05, p.z, 3.04, 0.26, 3.04, p.rot, col, null, true); cone(g, p.x, p.y + 2.31, p.z, 2.15, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4);
      box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.7, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + c * d, p.y - 0.02, p.z + s * d, 0.05, 0.74, 0.6, p.rot, POLE, null, true); });   // P11
    // the traffic police's patrol car: white, blue stripes along its sides (no lettering), the light bar (blue and red)
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, p.x, y, p.z, rot, WHITE, 0, undefined, true); box(g, p.x, y + 0.52, p.z, 4.42, 0.1, 1.83, rot, PBLUE, null, true); box(g, p.x, y + 0.36, p.z, 4.42, 0.06, 1.83, rot, PBLUE, null, true);
      box(g, p.x - c * 0.6, y + 1.22, p.z - s * 0.6, 2.0, 0.03, 1.36, rot, WHITE, null, true);   // (the roof white: the stock car's may be black)
      box(g, p.x - c * 0.4 + s * 0.3, y + 1.24, p.z - s * 0.4 - c * 0.3, 0.2, 0.11, 0.55, rot, PBLUE, [0.3, 0.5, 1], true);
      box(g, p.x - c * 0.4 - s * 0.3, y + 1.24, p.z - s * 0.4 + c * 0.3, 0.2, 0.11, 0.55, rot, RED, [1, 0.35, 0.3], true); };
    // the ambulance: a white van, a red band, a light bar
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true); const c = Math.cos(rot), s = Math.sin(rot);
      box(g, p.x - c * 0.4, y + 1.83, p.z - s * 0.4, 3.7, 0.03, 1.48, rot, WHITE, null, true);   // (the roof white)
      box(g, p.x, y + 0.82, p.z, 4.62, 0.2, 1.93, rot, RED, null, true); box(g, p.x, y + 1.86, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.4, 0.5, 1], true); };
    // a motorbike on its stand (an underbone or a scooter, as most on the plateau's roads): two wheels, the body, the seat, the bars; col the paint
    const moto = (x, z, rot, col) => { const g = scen.get(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot), at = (d) => [x + c * d, z + s * d];
      for (const d of [-0.62, 0.62]) { const [wx, wz] = at(d); box(g, wx, y, wz, 0.52, 0.52, 0.1, rot, TYRE, null, true); }
      box(g, x, y + 0.3, z, 1.1, 0.34, 0.26, rot, col, lite(col, 1.08), true); const [sx, sz] = at(-0.18); box(g, sx, y + 0.64, sz, 0.62, 0.1, 0.26, rot, DARK, null, true);
      const [hx, hz] = at(0.5); box(g, hx, y + 0.5, hz, 0.12, 0.5, 0.14, rot, col, null, true); box(g, hx, y + 0.98, hz, 0.06, 0.04, 0.62, rot, DARK, null, true); };
    const toilet = P11('wc_kul', (p, col) => { const g = G(p), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.24, 0.1, 1.24, r, WHITE, null, true); });   // P11
    const along = (p, flip) => p.rot + (flip ? PI : 0);

    /* ---- groups ---- */
    const post = (s, side, k, ext) => { const p = pt(s, side, 1.8); if (!byRoad(p, 1, 1.6)) return; marshal(p, k); if (ext) { const q = pt(s + 1, side, 1.3); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } };
    // the closure: the barriers in a line on the verge on both sides where the road is shut (beyond the run-up and the cars' park: off the cars' road), cones before them
    const closure = (s, n) => { for (const side of [-1, 1]) for (let k = 0; k < n; k++) { const p = pt(s + k * 1.25, side, 0.5); if (byRoad(p, 0.4, 1.4) && !taken(p.x, p.z, 0.6)) { claim(p, 0.65); barrier(p, k); } }
      for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const p = pt(s - 6 - k * 3, side, 0.25); if (byRoad(p, 0.3, 1.2)) trafficCone(p); } };
    const vehicle = (sa, sb, side, kind) => { const p = spot(sa, sb, side, [3.6, 5, 6.5], 2.6, 2.6, 0.9); if (!p) return false;
      if (kind === 'police') police(p, along(p, R() < 0.5)); else ambulance(p, along(p, false)); return true; };
    // the traffic police's motorbikes beside their car, an officer by them (B, C)
    const patrol = (sa, sb, side) => { const p = spot(sa, sb, side, [2.6, 3.6, 4.6], 1.6, 2, 0.6); if (!p) return; for (const d of [-0.7, 0.7]) moto(p.x + p.tx * d * 1.2, p.z + p.tz * d * 1.2, p.rot + PI / 2 + 0.2, WHITE); const q = pt(p.s + 2.4, side, Math.max(1.6, p.ex - 1)); if (byRoad(q, 1, 1.5)) officer(q); };
    const tents = (sa, sb, side, n, k0) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [5, 6.5, 8], 2.3, 3.2, 0.8); if (!p) return; canopy(p, TENTS[(k0 + k) % TENTS.length]); s = p.s + 4; } };
    const toilets = (sa, sb, side, n) => { const p0 = spot(sa, sb, side, [4, 5.5], 0.8 * n, 2.4, 0.6); if (!p0) return; const c = pick([[0.26, 0.5, 0.72], [0.3, 0.58, 0.5]]);   // (a row of n, 1.3 m apart)
      for (let k = 0; k < n; k++) { const p = pt(p0.s + (k - (n - 1) / 2) * 1.3, side, p0.ex); if (byRoad(p, 2, 2.2)) toilet(p, c); } };
    // the people's motorbikes parked in a row off the road, side by side, ~0.9 m apart (C)
    const bikes = (sa, sb, side, n) => { for (let k = 0, s = sa; k < n && s <= sb; s += 0.9) { const p = pt(s, side, 3.2 + R() * 0.6); if (!byRoad(p, 2.4, 1.2) || taken(p.x, p.z, 0.7) || rough(p.x, p.z, 1) > 0.5) continue; moto(p.x, p.z, p.rot + PI / 2 + (R() - 0.5) * 0.3, pick(BIKES)); own.push([p.x, p.z, 0.45]); k++; nThings++; } };
    const group = (sa, sb, side, n) => { for (let k = 0; k < n * 4 && n > 0; k++) { const p = pt(sa + R() * (sb - sa), side, 2.4 + R() * 2.2); if (!byRoad(p, 1.8, 1.4) || taken(p.x, p.z, 0.4)) continue; if (fan(p)) n--; } };

    // which side of the road is level beside it from sa to sb (the slope falls away on the other)
    const level = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += Math.abs(p.y - p.hy) + rough(p.x, p.z, 2) + (near(p.x, p.z) < ex * 0.6 ? 6 : 0); b += Math.abs(q.y - q.hy) + rough(q.x, q.z, 2) + (near(q.x, q.z) < ex * 0.6 ? 6 : 0); } return a <= b ? 1 : -1; };

    /* ---- the start, below the climb on the plateau: the road closed behind the grid (the police, the barriers), the ambulance, the timekeepers' canopies ---- */
    {
      const s0 = sStart, sd = level(s0 - 70, s0 - 10, 5), sc = Math.max(8, s0 - 200);
      closure(sc, 3); vehicle(sc + 4, sc + 30, sd, 'police');
      vehicle(s0 + 30, s0 + 80, sd, 'amb') || vehicle(s0 + 30, s0 + 80, -sd, 'amb'); post(s0 + 4, -sd, 0, true); post(s0 + 6, sd, 1, false);
      if (B) { for (const side of [-1, 1]) tape(s0 - 30, s0 + 60, side, 1.0); tents(s0 + 8, s0 + 34, sd, 2, 0); patrol(sc + 10, sc + 50, -sd); }
      if (C) { tents(s0 + 10, s0 + 40, -sd, 2, 2); toilets(s0 - 120, s0 - 60, sd, 3); bikes(s0 - 60, s0 - 20, -sd, 12); group(s0 - 40, s0 - 10, -sd, 4); }
    }

    /* ---- the hairpins (def.curves: [metres after the start, altitude, 1 right / -1 left]): a marshal where the road straightens on the level side ---- */
    {
      const HP = (T.def.curves || []).map(h => ({ s: sStart + h[0], out: -h[2] })).filter(h => h.s > sStart + 60 && h.s < sFin - 30);
      HP.forEach((h, k) => {
        const sa = h.s + (k % 2 ? -34 : 18), sd = level(sa, sa + 16, 2), p = spot(sa, sa + 16, sd, [1.6, 2.4], 0.5, 1, 0.8);
        if (p && (k % 2 === 0 || B)) { marshal(p, k); if (B) { const q = pt(p.s + 1.2, sd, p.ex - 0.5); if (byRoad(q, 0.6, 1.4)) extinguisher(q); tape(p.s - 9, p.s + 9, sd, 1.0); } }
        if (C && k === 1) post(h.s - 26, -sd, k + 1, false);
      });
    }

    /* ---- the memorial at the top of the climb (the place's own visitors already by it): the service point, its ambulance, the tape before it ---- */
    {
      const q = (T.names || []).find(n => n.n.startsWith('Spomenik'));
      if (q) { const s0 = sStart + q.d;
        if (s0 < sFin - 20) { post(s0 - 40, 1, 0, true); post(s0 - 36, -1, 1, false); }
        if (B && s0 < sFin - 60) { vehicle(s0 + 20, Math.min(sFin - 30, s0 + 80), 1, 'amb') || vehicle(s0 + 20, Math.min(sFin - 30, s0 + 80), -1, 'amb'); tape(s0 - 60, s0 - 30, -1, 1.2); }
        if (C) { tape(s0 - 70, s0 - 40, 1, 1.2); group(s0 - 68, s0 - 42, 1, 6); bikes(s0 - 110, s0 - 70, 1, 10); } }
    }

    /* ---- the viewpoints along the road (T.names 'Razgledišče…', past the memorial on the longer road): a marshal, C a few people and their motorbikes ---- */
    (T.names || []).filter(n => n.n.startsWith('Razgled')).forEach((n, k) => { const s0 = sStart + n.d; if (s0 > sFin - 40) return;
      post(s0 - 20, k % 2 ? 1 : -1, k, B); if (C) { const sd = level(s0 - 40, s0 - 10, 3); group(s0 - 40, s0 - 12, sd, 4); bikes(s0 - 70, s0 - 42, sd, 8); } });

    /* ---- the finish over the crest: marshals at the line, the ambulance, the road closed beyond the cars' park ---- */
    {
      const s1 = sFin, sd = K.padF ? K.padF.sd : 1, e = Math.min(sMax, s1 + 150), sc = Math.min(sMax - 6, s1 + 130);
      post(s1 + 6, sd, 0, true); post(s1 + 8, -sd, 1, false); post(s1 - 40, -sd, 2, false);
      vehicle(Math.min(sMax - 30, s1 + 30), e, -sd, 'amb') || vehicle(Math.min(sMax - 30, s1 + 30), e, sd, 'amb');
      closure(sc, 3); vehicle(Math.max(s1 + 40, sc - 30), sMax, sd, 'police') || vehicle(Math.max(s1 + 40, sc - 30), sMax, -sd, 'police');
      if (B) { for (const side of [-1, 1]) tape(s1 - 50, s1 + 10, side, 1.0); tents(s1 + 12, s1 + 40, -sd, 2, 1); patrol(Math.max(s1 + 40, sc - 40), sMax, -sd); }
      if (C) { tents(s1 + 40, s1 + 70, -sd, 1, 3); toilets(s1 + 50, e, -sd, 2); bikes(s1 - 90, s1 - 55, sd, 10); group(s1 - 80, s1 - 56, sd, 5); }
    }
    World.ext.mapilengDan.last = { option: O, people: nPeople, things: nThings };   // (what the last build put down: for the pictures and the tests)
    return nThings;
  };
})();
