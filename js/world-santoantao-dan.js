/* Santo Antão, the race day beside the cobbled road EN1-SA-01 (World.ext.santoantaoDan, called once by buildSantoAntao in js/world-santoantao.js
   after the spectators, before the plants and the rocks). The road closed as a national road is closed there for a sporting event
   (docs/proge/santoantao-dan-dirke.md): a white patrol car of the police with the blue band of the track's own police (def.police) and grey
   concrete blocks at both ends, red-and-white tape on thin posts where people stand, marshals in orange vests with a fire extinguisher at their
   posts, an ambulance at the start, at the top of the ridge and at the finish, a few one-colour canopies for the timekeepers and the crews,
   and (C) the island's white minibuses and the spectators' pick-ups parked beyond the closures. No lettering, no emblems, as few spectators as
   possible. Everything is placed by the distance along the road (sStart, def.curves, T.names), so it follows the road when it changes; static
   scenery in the builder's chunks (no new material, no new draw call), beyond the barrier line: out of the cars' reach, nothing here
   collides, the driving is unchanged. The people go into the builder's instanced crowd as staff. Own random stream.
   Three options (docs/vprasanja.md, dd-santoantao): A modest (the closures, a marshal at every other hairpin, the ambulances), B middle (A, the
   tape, a marshal at every hairpin and on the saddle, the canopies at the start and the finish), C full (B, more canopies, the minibuses and
   pick-ups beyond the closures, small groups of spectators at two more hairpins). On since the »ok« of 9. 12. (C; SD_ON); ?dan=A|B|C shows one for
   the pictures, ?dan=0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const SD_ON = true, SD_DEF = 'C';   // (Matej's choice of 9. 12., #1626: C full)
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return SD_ON ? SD_DEF : null;
  };

  World.ext.santoantaoDan = function (K) {
    const O = option(); if (!O) return 0;
    const B = O !== 'A', C = O === 'C', R = rng(11701), { scen, CR, excl, crSoft, exclPush, sStart, sFin } = K, PI = Math.PI;
    const sMax = (T.N - 3) * T.ds, gy = caGround, near = (x, z) => vrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.13, 0.11], CONC = [0.68, 0.67, 0.63], POLE = [0.56, 0.56, 0.58];
    const HIO = [1, 0.5, 0.08], HIY = [0.95, 0.86, 0.12], PBLUE = [0.13, 0.25, 0.54];   // (PBLUE: def.police.band, #20408a)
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
    // by the road: off every other leg, no landmark, on ground near the road's height (not over the ridge's drops, not up a cut)
    const byRoad = (p, dd, tol) => near(p.x, p.z) >= dd && !landmark(p.x, p.z) && Math.abs(p.y - p.hy) < (tol || 1.6);
    const free = (p, r, dd, mr) => byRoad(p, dd, 2.2) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.7 : mr);
    const claim = (p, r) => { own.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); nThings++; return p; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 2.5) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) nPeople++; return ok; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, k % 3 === 2 ? HIY : HIO, 0);
    const fan = (p) => man(p.x, p.z, -p.ox, -p.oz, pick(K.fans), R() < 0.15 ? 6 : R() < 0.5 ? 0 : 4);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, POLE, null, true); });   // P11
    const block = P11('trdno', (p) => { const g = G(p), y = lowY(p, 1) - 0.05; box(g, p.x, y, p.z, 2.0, 0.66, 0.62, p.rot, CONC, lite(CONC, 1.06), true); });   // a plain grey concrete block   // P11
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
    // the patrol car: white, the blue band along its sides (as the run from the police paints it), the light bar (blue)
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, p.x, y, p.z, rot, WHITE, 2, undefined, true); box(g, p.x, y + 0.52, p.z, 4.42, 0.15, 1.83, rot, PBLUE, null, true);
      box(g, p.x - c * 0.87, y + 1.32, p.z - s * 0.87, 2.3, 0.03, 1.38, rot, WHITE, null, true);   // (the roof white: the stock car's may be dark)
      box(g, p.x - c * 0.25, y + 1.34, p.z - s * 0.25, 0.2, 0.11, 1.1, rot, PBLUE, [0.3, 0.5, 1], true); };
    // the ambulance: a white van, a red band, a light bar
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02; parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true); const c = Math.cos(rot), s = Math.sin(rot);
      box(g, p.x - c * 0.4, y + 1.83, p.z - s * 0.4, 3.7, 0.03, 1.48, rot, WHITE, null, true);   // (the roof white)
      box(g, p.x, y + 0.82, p.z, 4.62, 0.2, 1.93, rot, RED, null, true); box(g, p.x, y + 1.86, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.4, 0.5, 1], true); };
    const along = (p, flip) => p.rot + (flip ? PI : 0);

    /* ---- groups ---- */
    const post = (s, side, k, ext) => { const p = pt(s, side, 1.8); if (!byRoad(p, 1, 1.6)) return false; marshal(p, k); if (ext) { const q = pt(s + 1, side, 1.3); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } return true; };
    const blocks = (s, n, side, ex) => { for (let k = 0; k < n; k++) { const p = pt(s + k * 2.2, side, ex); if (byRoad(p, 0.5, 1.4) && !taken(p.x, p.z, 0.9)) { claim(p, 1); block(p); } } };
    // kind: police, amb, bus (the island's white minibus), pickup (the spectators', light paint), car
    const vehicle = (sa, sb, side, kind) => { const lay = kind === 'bus' || kind === 'pickup', p = spot(sa, sb, side, lay ? [3.6, 5, 6.5, 8, 10] : [3.6, 5, 6.5], 2.6, 2.6, lay ? 1.2 : 0.9); if (!p) return false;
      if (kind === 'police') police(p, along(p, R() < 0.5)); else if (kind === 'amb') ambulance(p, along(p, false));
      else if (kind === 'bus') parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, along(p, R() < 0.4), WHITE, 4);
      else parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, along(p, R() < 0.4), pick(CARS), kind === 'pickup' ? 5 : Math.floor(R() * 4)); return true; };
    const either = (sa, sb, side, kind) => vehicle(sa, sb, side, kind) || vehicle(sa, sb, -side, kind);
    const tents = (sa, sb, side, n, k0) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [5, 6.5, 8], 2.3, 3.2, 0.8); if (!p) return; canopy(p, TENTS[(k0 + k) % TENTS.length]); s = p.s + 4; } };
    const group = (sa, sb, side, n) => { for (let k = 0; k < n * 4 && n > 0; k++) { const p = pt(sa + R() * (sb - sa), side, 2.4 + R() * 2.2); if (!byRoad(p, 1.8, 1.4) || taken(p.x, p.z, 0.4)) continue; if (fan(p)) n--; } };

    // which side of the road is level beside it from sa to sb (the slopes fall away on the other)
    const level = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += Math.abs(p.y - p.hy) + rough(p.x, p.z, 2) + (near(p.x, p.z) < ex * 0.6 ? 6 : 0); b += Math.abs(q.y - q.hy) + rough(q.x, q.z, 2) + (near(q.x, q.z) < ex * 0.6 ? 6 : 0); } return a <= b ? 1 : -1; };
    const named = (pre) => { const q = (T.names || []).find(n => n.n.startsWith(pre)); return q ? sStart + q.d : null; };

    /* ---- the start, at the south end of the ridge: the road closed behind the grid, the ambulance, the timekeepers' canopies ---- */
    {
      const s0 = sStart, sd = level(s0 - 70, s0 - 10, 5);
      blocks(s0 - 92, 2, sd, 0.6); blocks(s0 - 92, 2, -sd, 0.6); either(s0 - 86, s0 - 66, sd, 'police');
      either(s0 + 30, s0 + 80, sd, 'amb'); post(s0 + 4, -sd, 0, true); post(s0 + 6, sd, 1, false);
      if (B) { for (const side of [-1, 1]) tape(s0 - 30, s0 + 60, side, 1.0); tents(s0 + 8, s0 + 34, sd, 2, 0); }
      if (C) { tents(s0 + 10, s0 + 40, -sd, 1, 2); for (let k = 0; k < 5; k++) either(Math.max(12, s0 - 190 + k * 12), s0 - 98, sd, k % 2 ? 'pickup' : 'bus'); }
    }

    /* ---- the Delgadim saddle (the knife edge): a marshal where it is level enough beside it; B: the tape where its few spectators stand ---- */
    {
      const s0 = named('Delgadim');
      if (s0 != null) { post(s0 - 20, 1, 0, true) || post(s0 - 20, -1, 0, true); if (B) { post(s0 + 30, -1, 1, false); tape(s0 + 10, s0 + 54, -1, 1.2); } }
    }

    /* ---- the top of the ridge: the service point between the start and the hairpins, its ambulance ---- */
    {
      const s0 = named('Vrh grebena');
      if (s0 != null) { either(s0 + 20, s0 + 90, 1, 'amb'); post(s0 + 10, 1, 2, true) || post(s0 + 10, -1, 2, true); }
    }

    /* ---- the hairpins (def.curves: [metres after the start, altitude, 1 right / -1 left]): the builder's spectators stand inside the second and
       the fifth (its run on the side of the turn), C adds a few inside the third and the sixth ---- */
    {
      const HP = (T.def.curves || []).map(h => ({ s: sStart + h[0], in: h[2] })).filter(h => h.s > sStart + 120 && h.s < sFin - 40);
      HP.forEach((h, k) => {
        const sa = h.s + (k % 2 ? -36 : 20), sd = level(sa, sa + 16, 2), p = spot(sa, sa + 16, sd, [1.6, 2.4], 0.5, 1, 0.8);
        if (p && (k % 2 === 0 || B)) { marshal(p, k); if (B) { const q = pt(p.s + 1.2, sd, p.ex - 0.5); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } }
        if (B && (k === 1 || k === 4)) tape(h.s - 16, h.s + 16, h.in, 1.0);   // (in front of the builder's spectators)
        if (C && (k === 2 || k === 5)) { tape(h.s - 18, h.s + 14, h.in, 1.3); group(h.s - 16, h.s + 12, h.in, 6); }
      });
    }

    /* ---- the finish above Ribeira Grande: marshals at the line, the ambulance, the road closed beyond the cars' park ---- */
    {
      const s1 = sFin, sd = K.padF ? K.padF.sd : 1, e = Math.min(sMax, s1 + 200);
      post(s1 + 6, sd, 0, true); post(s1 + 8, -sd, 1, false); post(s1 - 40, -sd, 2, false);
      either(Math.min(sMax - 30, s1 + 30), e, -sd, 'amb');
      either(Math.max(s1 + 60, sMax - 50), sMax, sd, 'police');
      blocks(Math.min(sMax - 6, s1 + 150), 2, sd, 0.6); blocks(Math.min(sMax - 6, s1 + 150), 2, -sd, 0.6);
      if (B) { for (const side of [-1, 1]) tape(s1 - 50, s1 + 10, side, 1.0); tents(s1 + 12, s1 + 40, -sd, 2, 1); }
      if (C) { tents(s1 + 40, s1 + 70, -sd, 1, 3); for (let k = 0; k < 4; k++) vehicle(s1 + 90 + k * 10, e, -sd, k % 2 ? 'pickup' : 'bus'); }
    }
    World.ext.santoantaoDan.last = { option: O, people: nPeople, things: nThings };   // (what the last build put down: for the pictures and the tests)
    return nThings;
  };
})();
