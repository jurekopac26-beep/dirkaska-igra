/* Kanaba, the race day on the road over the Kanaba gap (PL_LOOK.kanaba.extra, wrapped: called by buildPrelaz in js/world-prelaz.js after the
   track's own landmarks, js/world-kanaba.js, before the crowd is finished). The road closed for a day of racing as Uganda's roads are closed
   (docs/proge/kanaba-dan-dirke.md): at both ends the white pickup of the police with its blue band and light bar, red-and-white steel trestles
   across the shoulders and painted oil drums; marshals in orange and yellow vests with a fire extinguisher at their posts; red-and-white tape
   on stakes of eucalyptus where people may stand; a white ambulance van with a red band (no emblem) at the start, in the village and at the
   finish; the safety car of the caravan (a pickup with two loudspeaker horns on a frame over its cab) waiting at the start; plain one-colour
   canopies for the timekeepers. No lettering, no emblems, as few spectators as possible. All static, in the builder's chunks (no new
   material, no new draw call), beyond the barrier line: nothing here collides. The people go into the builder's crowd as staff; own random
   stream. Three options (docs/vprasanja.md, dd-kanaba): A modest (the closures, the marshals' posts, the ambulances), B middle (A, the tape at
   the start, the finish, the viewpoint and the village, a marshal at each tight bend, the canopies, the safety car), C full (B, the crews'
   minibuses, boda-bodas parked by the village, more canopies and a few small groups behind the tape). On since the »ok« of 9. 12. 2026 (KD_ON, C);
   ?dan=A|B|C shows one for the pictures, ?dan=0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kanaba) return;
  const API = World.api, { box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  const LOOK = API.PL_LOOK.kanaba;
  let T; API.sync.push(() => { ({ T } = API); });

  const KD_ON = true, KD_DEF = 'C';   // (the »ok« of 9. 12. 2026: C, full)
  const option = () => {
    let q = null; try { if (typeof location !== 'undefined') q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return KD_ON ? KD_DEF : null;
  };
  World.ext.kanabaDan = { last: null, posts: null };

  function build(K) {
    const O = option(); World.ext.kanabaDan.last = null; if (!O || !K.CR || !K.exclPush) return 0;
    const B = O !== 'A', C = O === 'C', R = rng(2343), { scen, CR, excl, crSoft, exclPush, sStart, sFin } = K, PI = Math.PI;
    const sMax = (T.N - 3) * T.ds, gy = caGround, near = (x, z) => vrNear(x, z).dd;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.13, 0.11], STEEL = [0.56, 0.56, 0.58], EUC = [0.62, 0.5, 0.38];
    const HIO = [1, 0.5, 0.08], HIY = [0.95, 0.86, 0.12], PBLUE = [0.12, 0.3, 0.72], DRUM = [[0.8, 0.16, 0.12], [0.9, 0.9, 0.88]];
    const TENTS = [[0.9, 0.9, 0.88], [0.16, 0.34, 0.66], [0.94, 0.66, 0.12], [0.2, 0.5, 0.34]];   // canopies: one colour each, no print
    const CARS = [[0.92, 0.92, 0.9], [0.86, 0.86, 0.84], [0.74, 0.76, 0.78], [0.84, 0.8, 0.68]];   // light paint only (CLAUDE.md)
    const BODA = [[0.7, 0.14, 0.12], [0.16, 0.3, 0.62], [0.74, 0.74, 0.76], [0.2, 0.48, 0.3]];   // the motorcycles' tanks and panels
    const fans = LOOK.fans || [WHITE];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    let nPeople = 0, nThings = 0;

    // a point 'ex' beyond the barrier line on 'side' at s (the ground there, the road's height hy, its direction, the outward unit vector)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), hy: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    // (a landmark's circle: a house, a kiosk, the viewpoint, the terraces' plots; the crowd's soft circles do not count)
    const landmark = (x, z) => { for (const e of excl) { if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    const own = [];
    const taken = (x, z, r) => { for (const m of own) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // by the road: off the other legs of the serpentines, no landmark, on ground near the road's height (not down the bank, not up the cut)
    const byRoad = (p, dd, tol) => near(p.x, p.z) >= dd && !landmark(p.x, p.z) && Math.abs(p.y - p.hy) < (tol || 1.6);
    const free = (p, r, dd, mr) => byRoad(p, dd, 2.0) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.7 : mr);
    const claim = (p, r) => { own.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); nThings++; return p; };
    // (the shelf over a cut bank lies over the ground: js/world-kanaba-obcestje.js, topAt; what is set down on the ground there would stand half buried in it)
    const buried = (p, r) => { if (!LOOK.topAt) return false; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (LOOK.topAt(p.x + a, p.z + b) - gy(p.x + a, p.z + b) > 0.12) return true; return false; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 2.5) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr) && !buried(p, r)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const G = (p) => scen.get(p.x, p.z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const along = (p, flip) => p.rot + (flip ? PI : 0);
    // which side is the level one from sa to sb (the slope falls to the valley on the other, or the cutting rises)
    const level = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex);
      a += Math.abs(p.y - p.hy) + rough(p.x, p.z, 2) + (near(p.x, p.z) < ex * 0.6 ? 6 : 0); b += Math.abs(q.y - q.hy) + rough(q.x, q.z, 2) + (near(q.x, q.z) < ex * 0.6 ? 6 : 0); }
      return a <= b ? 1 : -1; };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z) < 0.5) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) nPeople++; return ok; };
    const marshal = (p, k) => man(p.x, p.z, -p.ox + p.tx * 0.3, -p.oz + p.tz * 0.3, k % 3 === 2 ? HIY : HIO, 0);
    const fan = (p) => man(p.x, p.z, -p.ox, -p.oz, pick(fans), R() < 0.2 ? 6 : R() < 0.5 ? 0 : 4);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, lite(RED, 1.1)); box(g, p.x, p.y + 0.53, p.z, 0.08, 0.08, 0.08, p.rot, STEEL, null, true); });   // P11
    // a steel trestle across the shoulder: two A legs, a plank painted in red and white blocks at ~0.9 m
    const trestle = P11('zapora', (p) => { const g = G(p), y = lowY(p, 1) - 0.04, r = p.rot + PI / 2, c = Math.cos(r), s = Math.sin(r);   // P11
      for (const d of [-0.9, 0.9]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 0.92 + p.y - y, 0.5, r, STEEL, null, true); }
      for (let k = 0; k < 4; k++) { const d = (k - 1.5) * 0.5; box(g, p.x + c * d, p.y + 0.78, p.z + s * d, 0.5, 0.2, 0.05, r, k % 2 ? WHITE : RED, null, true); } });   // P11
    // an oil drum painted red, or white with a red ring
    const drum = P11('sod_kul', (p, k) => { const g = G(p), y = lowY(p, 0.35) - 0.02, c = DRUM[k % 2]; cyl(g, p.x, y, p.z, 0.29, 0.88 + p.y - y, 8, c, lite(c, 1.06));   // P11
      if (k % 2) cyl(g, p.x, p.y + 0.5, p.z, 0.3, 0.16, 8, RED, RED); });   // P11
    // red and white tape at ~1 m on stakes of eucalyptus every 3 m, broken where a stake would stand off the ground or on another leg
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!byRoad(p, 0.4, 1.3)) { a = null; continue; }
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.06, 1.22, 0.06, p.rot, EUC, null, true);   // P11
        if (a) for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, L = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u], c = k % 2 ? WHITE : RED;
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 + p.ox, p.y + 0.95, (a.z + p.z) / 2 + p.oz]);
          g.quadO(L(t0, 0.93), L(t1, 0.93), L(t1, 1.0), L(t0, 1.0), c, [(a.x + p.x) / 2 - p.ox, p.y + 0.95, (a.z + p.z) / 2 - p.oz]); }
        });   // P11
        a = p; } };
    // the same tape across a side road's mouth, where no rail stands on the barrier line (the rally's rules tape the junctions: docs/proge/kanaba-dan-dirke.md),
    // just beyond that line, so one sees where the driving ends: the stakes beside the side road, none on it, two lines of tape over it in one span
    const mouthTape = (sr, sa, sb) => { const q = sr[10] || [], side = sr[1], onIt = (p) => { for (let k = 0; k < q.length; k += 3) if (Math.hypot(p.x - q[k], p.z - q[k + 1]) < 3.6) return true; return false; }; let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, 0.5); if (near(p.x, p.z) < 0.3 || Math.abs(p.y - p.hy) > 1.3) { a = null; continue; } if (onIt(p)) continue;
        P11.trak(() => { const g = G(p); box(g, p.x, p.y - 0.15, p.z, 0.06, 1.22, 0.06, p.rot, EUC, null, true);   // P11
        if (a) { const n = 2 * Math.max(2, Math.round(Math.hypot(p.x - a.x, p.z - a.z) / 1.5)); for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, L = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u], c = k % 2 ? WHITE : RED;
          for (const h of [0.45, 0.92]) for (const o of [1, -1]) g.quadO(L(t0, h), L(t1, h), L(t1, h + 0.1), L(t0, h + 0.1), c, [(a.x + p.x) / 2 + o * p.ox, p.y + 0.95, (a.z + p.z) / 2 + o * p.oz]); } }
        });   // P11
        a = p; } };
    // a canopy 3 m x 3 m with a flat top (no print), four legs, a table under it
    const canopy = P11('sotor', (p, col) => { const g = G(p), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.05, 2.12 + p.y - y, 0.05, p.rot, STEEL, null, true);
      box(g, p.x, p.y + 2.05, p.z, 3.04, 0.22, 3.04, p.rot, col, null, true); cone(g, p.x, p.y + 2.27, p.z, 2.15, 0.5, 4, col, lite(col, 1.1), p.rot + PI / 4);
      box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.7, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + c * d, p.y - 0.02, p.z + s * d, 0.05, 0.74, 0.6, p.rot, STEEL, null, true); });   // P11
    // the police pickup: white, a blue band along its sides, the light bar over the cab (blue and red)
    const police = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, p.x, y, p.z, rot, WHITE, 5); box(g, p.x, y + 0.6, p.z, 5.0, 0.14, 1.9, rot, PBLUE, null, true);
      box(g, p.x + c * 0.5 + s * 0.3, y + 1.86, p.z + s * 0.5 - c * 0.3, 0.2, 0.11, 0.55, rot, PBLUE, [0.3, 0.5, 1], true);
      box(g, p.x + c * 0.5 - s * 0.3, y + 1.86, p.z + s * 0.5 + c * 0.3, 0.2, 0.11, 0.55, rot, RED, [1, 0.35, 0.3], true); };
    // the ambulance: a white van, a red band, a light bar; no emblem
    const ambulance = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, WHITE, 4);
      box(g, p.x - c * 0.4, y + 1.83, p.z - s * 0.4, 3.7, 0.03, 1.48, rot, WHITE, null, true);
      box(g, p.x, y + 0.82, p.z, 4.62, 0.2, 1.93, rot, RED, null, true); box(g, p.x, y + 1.86, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.4, 0.5, 1], true); };
    // the caravan's safety car: a light pickup, a frame over the cab with two loudspeaker horns and an orange beacon
    const caravan = (p, rot) => { const g = G(p), y = lowY(p, 1.2) + 0.02, c = Math.cos(rot), s = Math.sin(rot), col = [0.9, 0.88, 0.82];
      parkedCar(g, p.x, y, p.z, rot, col, 5); box(g, p.x + c * 0.5, y + 1.84, p.z + s * 0.5, 0.08, 0.08, 1.5, rot, STEEL, null, true);
      for (const d of [-0.42, 0.42]) { const hx = p.x + c * 0.62 - s * d, hz = p.z + s * 0.62 + c * d;
        box(g, hx, y + 1.9, hz, 0.42, 0.2, 0.2, rot, [0.86, 0.86, 0.84], null, false); box(g, hx + c * 0.24, y + 1.86, hz + s * 0.24, 0.06, 0.3, 0.3, rot, [0.7, 0.7, 0.7], null, false); }
      box(g, p.x + c * 0.3, y + 1.9, p.z + s * 0.3, 0.16, 0.12, 0.16, rot, HIO, [1, 0.7, 0.2], true); };
    // a boda-boda on its stand: two wheels, the frame, the tank, the long seat, the handlebar (boxes only)
    const boda = (p, rot, col) => { const g = G(p), y = lowY(p, 0.6), c = Math.cos(rot), s = Math.sin(rot), tyre = [0.2, 0.2, 0.21];
      for (const d of [-0.66, 0.66]) box(g, p.x + c * d, y, p.z + s * d, 0.6, 0.6, 0.1, rot, tyre, null, false);
      box(g, p.x, y + 0.36, p.z, 1.2, 0.2, 0.16, rot, STEEL, null, true); box(g, p.x + c * 0.25, y + 0.56, p.z + s * 0.25, 0.42, 0.2, 0.28, rot, col, lite(col, 1.1), true);
      box(g, p.x - c * 0.3, y + 0.62, p.z - s * 0.3, 0.8, 0.1, 0.26, rot, [0.24, 0.22, 0.2], null, true); box(g, p.x + c * 0.55, y + 0.9, p.z + s * 0.55, 0.05, 0.05, 0.7, rot, STEEL, null, true); };

    /* ---- groups ---- */
    const post = (s, side, k, ext) => { const p = pt(s, side, 1.8); if (!byRoad(p, 1, 1.6)) return; marshal(p, k); if (ext) { const q = pt(s + 1, side, 1.3); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } };
    // the closure: a trestle on each shoulder, a drum on either side of it
    const closure = (s, k) => { for (const side of [-1, 1]) { const p = pt(s, side, 0.5); if (byRoad(p, 0.5, 1.4) && !taken(p.x, p.z, 1)) { claim(p, 1); trestle(p); }
      for (const d of [-1.6, 1.6]) { const q = pt(s + d, side, 0.4); if (byRoad(q, 0.4, 1.4) && !taken(q.x, q.z, 0.35)) { claim(q, 0.35); drum(q, k++); } } } };
    const vehicle = (sa, sb, side, kind) => { const p = spot(sa, sb, side, [3.6, 5, 6.5], 2.8, 2.6, 0.9); if (!p) return false;
      if (kind === 'police') police(p, along(p, R() < 0.5)); else if (kind === 'amb') ambulance(p, along(p, false)); else if (kind === 'caravan') caravan(p, along(p, false));
      else parkedCar(G(p), p.x, lowY(p, 1.2) + 0.02, p.z, along(p, R() < 0.4), pick(CARS), kind === 'bus' ? 4 : 2 + Math.floor(R() * 2)); return true; };
    const either = (sa, sb, side, kind) => vehicle(sa, sb, side, kind) || vehicle(sa, sb, -side, kind);
    const tents = (sa, sb, side, n, k0) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [5, 6.5, 8], 2.3, 3.2, 0.8); if (!p) return; canopy(p, TENTS[(k0 + k) % TENTS.length]); s = p.s + 4; } };
    const bodas = (sa, sb, side, n) => { const p0 = spot(sa, sb, side, [3.2, 4.4], 0.6 * n, 2.4, 0.6); if (!p0) return;   // (a row of n, side by side, 0.9 m apart)
      for (let k = 0; k < n; k++) { const p = pt(p0.s + (k - (n - 1) / 2) * 0.9, side, p0.ex); if (byRoad(p, 2, 2)) boda(p, Math.atan2(-p.oz, -p.ox) + (R() - 0.5) * 0.3, pick(BODA)); } };
    const group = (sa, sb, side, n) => { for (let k = 0; k < n * 4 && n > 0; k++) { const p = pt(sa + R() * (sb - sa), side, 2.4 + R() * 2.2); if (!byRoad(p, 1.8, 1.4) || taken(p.x, p.z, 0.4)) continue; if (fan(p)) n--; } };
    const at = (pre) => { const q = (T.names || []).find(n => n.n.startsWith(pre)); return q ? sStart + q.d : null; };

    /* ---- the start, in the Echuya forest: the road closed behind the cars, the ambulance, the safety car, the timekeepers' canopies ---- */
    {
      const s0 = sStart, sd = level(s0 - 70, s0 - 10, 5);
      closure(Math.max(6, s0 - 95), 0); either(s0 - 90, s0 - 66, sd, 'police');
      either(s0 + 36, s0 + 90, sd, 'amb'); post(s0 + 4, -sd, 0, true); post(s0 + 6, sd, 1, false); post(s0 + 95, -sd, 2, false);
      if (B) { for (const side of [-1, 1]) tape(s0 - 30, s0 + 66, side, 1.0); tents(s0 + 8, s0 + 34, sd, 2, 0); either(s0 - 60, s0 - 30, -sd, 'caravan'); }
      if (C) { tents(s0 + 12, s0 + 44, -sd, 2, 2); for (let k = 0; k < 3; k++) vehicle(s0 - 150 + k * 14, s0 - 100, sd, k === 1 ? 'car' : 'bus'); }
    }

    /* ---- the tight bends (sev 2 and 3): a marshal on the level side before each, with B; with A every other hairpin of the serpentines ---- */
    {
      const CN = (T.corners || []).filter(c => c.s0 > sStart + 140 && c.s0 < sFin - 80 && c.sev >= (B ? 2 : 3));
      CN.forEach((c, k) => { if (!B && k % 2) return;
        const sa = c.s0 - 26, sd = level(sa, sa + 14, 2), p = spot(sa, sa + 14, sd, [1.6, 2.4], 0.5, 1, 0.8);
        if (p) { marshal(p, k); if (B) { const q = pt(p.s + 1.2, sd, p.ex - 0.5); if (byRoad(q, 0.6, 1.4)) extinguisher(q); } } });
    }

    /* ---- the viewpoint over the gap and the village: the tape on both sides, the village's ambulance; with C the boda-bodas, a few people ---- */
    {
      const sv = at('Razgled'), sk = at('Vas Kanaba'), sp = at('Prelaz');
      if (sk != null) { either(sk + 30, sk + 90, 1, 'amb'); post(sk - 20, 1, 0, true); post(sk + 20, -1, 1, true); }
      if (sp != null && B) { post(sp - 10, -1, 2, false); }
      if (B && sv != null) { tape(sv - 24, sv + 24, -1, 1.2); tape(sv - 18, sv + 18, 1, 1.0); }
      if (B && sk != null) { tape(sk - 30, sk + 18, -1, 1.2); tape(sk - 24, sk + 24, 1, 1.0); }
      if (C && sk != null) { bodas(sk + 30, sk + 80, -1, 4); bodas(sk - 80, sk - 40, 1, 3); group(sk - 26, sk + 14, -1, 5); }
      if (C && sv != null) group(sv - 20, sv + 20, -1, 4);
      if (C) { const s1 = at('Serpentina'); if (s1 != null) { tape(s1 - 40, s1 - 16, level(s1 - 40, s1 - 16, 2), 1.4); } }
    }

    /* ---- the side road's mouth at 4700 m, right: the rails end before it and begin after it ---- */
    if (B) for (const sr of T.def.sideRoads || []) if (sr[1] > 0 && Math.abs(sr[0] - 4700) < 5) mouthTape(sr, sStart + 4680, sStart + 4710);   // (from 4680 m: its first stake stands behind the rail's end, no gap between them)

    /* ---- the finish: marshals at the line, the ambulance, the road closed beyond the cars' park ---- */
    {
      const s1 = sFin, sd = K.padF && K.padF.sd ? K.padF.sd : 1, e = Math.min(sMax, s1 + 150);
      post(s1 + 6, sd, 0, true); post(s1 + 8, -sd, 1, false); post(s1 - 40, -sd, 2, false);
      either(Math.min(sMax - 30, s1 + 30), e, -sd, 'amb');
      either(Math.max(s1 + 40, sMax - 40), sMax, sd, 'police'); closure(Math.min(sMax - 6, s1 + 120), 1);
      if (B) { for (const side of [-1, 1]) tape(s1 - 50, s1 + 10, side, 1.0); tents(s1 + 12, s1 + 40, -sd, 2, 1); }
      if (C) { tents(s1 + 40, s1 + 70, -sd, 1, 3); for (let k = 0; k < 2; k++) vehicle(s1 + 60 + k * 10, e, -sd, 'bus'); }
    }
    World.ext.kanabaDan.last = { option: O, people: nPeople, things: nThings };   // (what the last build put down: for the pictures and the tests)
    return nThings;
  }

  /* ---- no race day (?dan=0): the side road's mouth at 4700 m, right, has no tape, so a row of posts shows where the driving ends (the user's choice of
     23. 12. 2026, card kanaba-ustje-f2-2312: as at the junctions of the other tracks, js/world-cesta.js predmeti): on the barrier's line across the gap
     in the rails (0.3 m beyond it, as there), a post every ~1.5 m, half a gap from the rails' ends, each on the surface one sees under it; a dark foot, an
     orange body with two white bands, no inscriptions. Drawn into the scenery's chunks: no draw call of its own, nothing knockable, the limit of the
     driving as it was. Whether anything stands there in the real place is not in the sources ---- */
  function mouthPosts(K) {
    World.ext.kanabaDan.posts = null; const out = K.out, sr = (T.def.sideRoads || []).find((r) => r[1] > 0 && Math.abs(r[0] - 4700) < 5);
    if (!sr || !out || !out.barKind || !K.scen) return 0;
    const side = sr[1], ic = T.idx(K.sStart + sr[0]), open = (i) => i > 1 && i < T.N - 2 && out.barKind(i, side) < 0;
    let a = ic, b = ic; if (!open(ic)) return 0;
    while (ic - a < 20 && open(a - 1)) a--; while (b - ic < 20 && open(b + 1)) b++;
    // (the line from the last sample with a rail to the first with one again)
    const LN = [], S = [0], Q = {}; for (let f = a - 1; f <= b + 1 + 1e-6; f += 0.25) { const i = Math.floor(f), t = f - i, j = Math.min(T.N - 1, i + 1), o = side * (T.br[i] + (T.br[j] - T.br[i]) * t + 0.3);
      LN.push([T.px[i] + (T.px[j] - T.px[i]) * t + (T.nx[i] + (T.nx[j] - T.nx[i]) * t) * o, T.pz[i] + (T.pz[j] - T.pz[i]) * t + (T.nz[i] + (T.nz[j] - T.nz[i]) * t) * o, i]); }
    for (let k = 1; k < LN.length; k++) S[k] = S[k - 1] + Math.hypot(LN[k][0] - LN[k - 1][0], LN[k][1] - LN[k - 1][1]);
    const len = S[S.length - 1], n = Math.max(2, Math.round(len / 1.5)), OR = [0.96, 0.4, 0.06], WH = [0.94, 0.94, 0.91], DK = [0.14, 0.14, 0.15];
    const POST = [[0.4, OR], [0.12, WH], [0.12, OR], [0.12, WH], [0.2, OR]], at = [];
    for (let k = 0, m = 1; k < n; k++) { const s = len * (k + 0.5) / n; while (m < S.length - 1 && S[m] < s) m++;
      const t = S[m] > S[m - 1] ? (s - S[m - 1]) / (S[m] - S[m - 1]) : 0, x = LN[m - 1][0] + (LN[m][0] - LN[m - 1][0]) * t, z = LN[m - 1][1] + (LN[m][1] - LN[m - 1][1]) * t;
      let y0 = caGround(x, z); if (T.query && T.yAt) { const q = T.query(x, z, LN[m][2], Q); if (q && q.k >= 0) y0 = Math.max(y0, T.yAt(q)); }   // (on the side road: its own surface)
      const g = K.scen.get(x, z); let y = y0 + 0.04; cyl(g, x, y0 - 0.04, z, 0.2, 0.08, 6, DK, DK);
      for (let j = 0; j < POST.length; j++) { cyl(g, x, y, z, 0.1, POST[j][0], 6, POST[j][1], j === POST.length - 1 ? OR : null); y += POST[j][0]; }
      at.push(+x.toFixed(2), +y0.toFixed(2), +z.toFixed(2)); }
    World.ext.kanabaDan.posts = { n, from: +(a * T.ds - K.sStart).toFixed(0), to: +(b * T.ds - K.sStart).toFixed(0), len: +len.toFixed(1), at };   // (for the pictures and the tests)
    return n;
  }

  const prev = LOOK.extra;
  LOOK.extra = (o) => { if (prev) prev(o); if (T) { build(o); if (!option()) mouthPosts(o); else World.ext.kanabaDan.posts = null; } };
})();

/* The last of the track's own hooks (docs/proge/kanaba.md, »Videz«): the shared roadside passes that chain this look after the track's files
   (js/world-chase-bt7.js, -bt40, -bt78: ribs of limestone karst, cones of grass, soft round patches) find no free place here: the verge, the ground
   and the plants by this road are the track's own. The test of a free place comes back in the last wrapper in js/world-kanaba.js. */
(function () {
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kanaba) return;
  const LK = World.api.PL_LOOK.kanaba, all = LK.extra;
  LK.extra = function (o) { const r = all ? all.call(this, o) : undefined; if (o && o.excluded) { o.prosto = o.excluded; o.excluded = () => true; } return r; };
})();
