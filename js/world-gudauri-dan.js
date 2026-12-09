/* =========================================================================
   WORLD — Gudauri, Gruzija: the race day beside the road (docs/proge/gudauri-dan-dirke.md), on top of the pass's own world (js/world-prelaz.js,
   PL_LOOK.gudauri; its hook LK.extra wrapped after the roadside's, js/world-gudauri-obcestje.js, whose work is done first). The road closed for
   a hill climb as such days are set up: the closure at the bottom and at the gallery's end (concrete blocks, water-filled barriers, cones, a patrol
   car), red and white tape on thin posts in front of the crowd the pass already has at the start, the finish and the hairpins, marshals in
   hi-vis, the flag marshal at the line; for B and C round straw bales and tyre stacks round the hairpins, canopies, an ambulance, pick-ups and
   portable toilets at the start and the finish, marshal posts along the road; for C a camera scaffold, a fenced viewing place at the bend over the
   valley and more posts. No lettering, no emblems, no names. Graphics only, into the scenery's chunks (no draw call of its own), at or beyond the
   barrier line and nothing knockable; the people go into the pass's instanced crowd as staff. The driving and the physics untouched.
   Behind a switch (the user's »ok« first, docs/vprasanja.md dd-gudauri): VKLOP true (the user's »ok«, C) shows C on main; ?dandirke=A|B|C|0 overrides it
   for the pictures. The world is built before the mode is known, so the day shows in every mode of the card (as Pikes Peak's).
   Own random stream: the pass's is not drawn from.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, LK = API.PL_LOOK.gudauri;
  if (!LK) return;
  const { TAU, box, cyl, cone, parkedCar, crowdPut, caGround, vrNear, rng, clamp } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const VKLOP = true;       // the user's »ok« (#1627, 9. 12.): C, the day shows on main
  const PRIVZETO = 'C';     // the chosen option (A modest, B medium, C full): C
  const izbira = () => { let q = null; try { q = new URLSearchParams(location.search).get('dandirke'); } catch (_) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return VKLOP ? PRIVZETO : null; };

  const baseX = LK.extra;
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; const m = T && o.CR ? izbira() : null; if (m) o.out.gudauriDan = dan(o, m); return r; };

  function dan(o, M) {
    const { scen, CR, excluded } = o, B = M !== 'A', C = M === 'C', R = rng(5177), PI = Math.PI;
    const sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds, st = { m: M, n: 0, ppl: 0 };
    const WHITE = [0.93, 0.93, 0.9], RED = [0.84, 0.12, 0.1], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.52, 0.52, 0.54];
    const CONC = [0.66, 0.65, 0.62], STRAW = [0.8, 0.69, 0.42], TYRE = [0.17, 0.17, 0.18], DARK = [0.22, 0.23, 0.25], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
    const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.4, 0.72], [0.8, 0.2, 0.16], [0.92, 0.9, 0.86]], CARS = [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.72]];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = caGround, dd = (x, z) => vrNear(x, z).dd, G = (x, z) => scen.get(x, z);

    // a point 'ex' beyond the barrier line on 'side' (+1 right) at s: position, ground, the road's direction and the outward unit vector
    const pt = (s, side, ex) => { const f = clamp(s, 2, sMax) / T.ds, i = Math.min(T.N - 2, Math.floor(f)), t = f - i, j = i + 1, L = (a) => a[i] + (a[j] - a[i]) * t;
      const nx = L(T.nx), nz = L(T.nz), o = side * ((side > 0 ? L(T.br) : L(T.bl)) + ex), x = L(T.px) + nx * o, z = L(T.pz) + nz * o, tx = L(T.tx), tz = L(T.tz);
      return { x, z, y: gy(x, z), rot: Math.atan2(tz, tx), tx, tz, ox: nx * side, oz: nz * side, s, side }; };
    const mine = [], taken = (x, z, r) => mine.some(m => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2);
    const rough = (x, z, r) => { const a = [gy(x + r, z), gy(x - r, z), gy(x, z + r), gy(x, z - r)]; return Math.max(...a) - Math.min(...a); };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const free = (p, r, d0, mr) => dd(p.x, p.z) >= d0 && !excluded(p.x, p.z, 1) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= mr;
    const spot = (sa, sb, side, exs, r, d0, mr) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, d0, mr)) { mine.push([p.x, p.z, r]); return p; } } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += rough(p.x, p.z, 2.5) + (dd(p.x, p.z) < ex * 0.6 ? 5 : 0); b += rough(q.x, q.z, 2.5) + (dd(q.x, q.z) < ex * 0.6 ? 5 : 0); } return a <= b ? 1 : -1; };
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // two faces of one flat quad (n: roughly its normal)
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); st.n++; };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (dd(x, z) < 0.5) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1); if (ok) st.ppl++; return ok; };
    const marshal = (p, k, pose) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, pose);
    const tape = (sa, sb, side, ex) => {   // red and white tape on thin posts, ~1 m, spans of 2.2 m in turn red and white
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 2.2, k++) { const p = pt(s, side, ex); if (dd(p.x, p.z) < 0.4 || excluded(p.x, p.z, 2)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.15, 0.04, p.rot, POLE, null, true); st.n++;
        if (a) dq(g, [a.x, a.y + 0.92, a.z], [p.x, p.y + 0.92, p.z], [p.x, p.y + 1.02, p.z], [a.x, a.y + 1.02, a.z], k % 2 ? RED : WHITE, [p.ox, p.oz]);
        a = p; }
    };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); st.n++; };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (dd(p.x, p.z) >= 0.25) trafficCone(p); } };
    const plastic = (p, k) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); st.n++; };   // water-filled barrier, red and white in turn
    const block = (p) => { box(G(p.x, p.z), p.x, lowY(p, 0.8) - 0.05, p.z, 1.9, 0.82, 0.62, p.rot, CONC, lite(CONC, 1.06), true); st.n++; };
    const bale = (p) => { const g = G(p.x, p.z), y = lowY(p, 0.7) - 0.05, r = 0.7 + R() * 0.06; cyl(g, p.x, y, p.z, r, 1.2 + p.y - y, 8, STRAW, lite(STRAW, 1.1), r); st.n++; };   // a round bale on its end
    const tyres = (p, n) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.03; for (let k = 0; k < n; k++) cyl(g, p.x, y + k * 0.24, p.z, 0.33, 0.24, 8, TYRE, k === n - 1 ? WHITE : TYRE, 0.33); st.n++; };   // a stack, the top one painted white
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); st.n++;
    };
    const toilet = (p, col) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);   // portable toilet, door towards the road
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true); st.n++; };
    const bar = (g, x, y, z, rot, a, b) => { box(g, x, y, z, 0.2, 0.13, 0.6, rot, a, a, true); box(g, x, y, z, 0.2, 0.13, 0.6, rot + 0, b, b, true); };
    const police = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z), c = Math.cos(rot + PI / 2), s = Math.sin(rot + PI / 2);   // white, a blue band, the light bar blue and red
      parkedCar(g, p.x, y, p.z, rot, [0.94, 0.94, 0.93], 3); box(g, p.x, y + 0.62, p.z, 4.42, 0.2, 1.86, rot, [0.12, 0.28, 0.66], null, true);
      bar(g, p.x + c * 0.32, y + 1.5, p.z + s * 0.32, rot, [0.16, 0.34, 0.95], [0.16, 0.34, 0.95]); bar(g, p.x - c * 0.32, y + 1.5, p.z - s * 0.32, rot, [0.92, 0.14, 0.12], [0.92, 0.14, 0.12]); st.n++; };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z);   // a white van, a red band, a light bar
      parkedCar(g, p.x, y, p.z, rot, [0.95, 0.95, 0.94], 4); box(g, p.x, y + 0.82, p.z, 4.5, 0.18, 1.93, rot, [0.84, 0.12, 0.1], null, true);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); st.n++; };
    const pickup = (p, rot) => { parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, CARS[Math.floor(R() * CARS.length)], R() < 0.7 ? 5 : 3); st.n++; };
    const scaffold = (p) => {   // a camera scaffold: a 3 m deck with a rail, the camera on its stand, its operator
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, H = 3 + p.y - y;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, [0.56, 0.47, 0.34], null, true); box(g, p.x, y + H * 0.5, p.z, 2.07, 0.06, 2.07, p.rot, STEEL, null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, DARK, null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.3, 0.31, 0.34], null, true);
      if (crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1)) st.ppl++; st.n++;
    };
    const steelFence = (p) => {   // a crowd fence: 2.5 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3; box(g, p.x + c * d, y + 0.2, p.z + s * d, 0.03, 0.86, 0.03, p.rot, STEEL, null, true); } st.n++;
    };
    const vehicles = (sa, sb, n, side, ex, kinds) => { let m = 0;   // in a row parallel to the road; kinds[m]: 'p' police, 'a' ambulance, else a pick-up
      for (let s = sa; s <= sb && m < n; s += 3) { const p = pt(s, side, ex); if (!free(p, 2.4, 2.6, 0.95)) continue; mine.push([p.x, p.z, 2.4]);
        const rot = p.rot + (R() < 0.3 ? PI : 0), k = kinds[m] || ''; if (k === 'p') police(p, p.rot); else if (k === 'a') ambulance(p, rot); else pickup(p, rot); m++; s += 3.4; }
      return m; };
    const toilets = (sa, sb, n, side, ex) => { const c = [0.24, 0.5, 0.7]; let m = 0; for (let s = sa; s <= sb && m < n; s += 1.3) { const p = pt(s, side, ex); if (free(p, 0.6, 1.5, 0.6)) { mine.push([p.x, p.z, 0.55]); toilet(p, c); m++; } } };
    const canopies = (sa, sb, n, side, k0) => { for (let k = 0, s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [5.5, 7.5, 9.5], 2.3, 3, 0.9); if (!p) break; canopy(p, TENTS[(k0 + k) % TENTS.length]); s = p.s + 4.6; } };
    // the outside of the road's bend at s: -1 left, +1 right (the chord's middle lies inside)
    const outside = (s) => { const a = pt(s - 18, 1, 0), b = pt(s + 18, 1, 0), p = pt(s, 1, 0), mx = (a.x + b.x) / 2 - p.x, mz = (a.z + b.z) / 2 - p.z; return mx * p.ox + mz * p.oz > 0 ? -1 : 1; };

    /* ---- the closures: at the bottom before the start and at the road's end by the gallery: blocks, barriers, cones, the patrol car, marshals ---- */
    const sLo = Math.max(4, sStart - 90), sHi = Math.min(sMax - 4, sFin + Math.max(30, Math.min(120, sMax - sFin - 10)));
    for (const [s0, dir] of [[sLo, 1], [sHi, -1]]) {
      for (const side of [-1, 1]) { for (let k = 0; k < 2; k++) block(pt(s0 + dir * k * 2.0, side, 0.55)); for (let k = 0; k < 3; k++) plastic(pt(s0 + dir * (4.5 + k * 2.05), side, 0.5), k); }
      conesRow(s0 + dir * 12, 4, 1, 0.3, dir * 2.4); conesRow(s0 + dir * 12, 4, -1, 0.3, dir * 2.4);
      const sd = calmer(s0 - 10, s0 + 20, 4); vehicles(Math.min(s0, s0 + dir * 30), Math.max(s0, s0 + dir * 30), 1, sd, 3.4, ['p']);
      marshal(pt(s0 + dir * 3, sd, 1.4), 0); marshal(pt(s0 + dir * 4.5, -sd, 1.4), 1);
    }

    /* ---- the start: tape in front of the crowd, cones on the line before it, marshals; B: canopies, the ambulance, pick-ups, toilets; C: flags, a scaffold ---- */
    {
      const s0 = sStart;
      for (const side of [-1, 1]) tape(s0 - 66, s0 + 70, side, 1.95);
      for (let k = 0; k < 3; k++) marshal(pt(s0 - 4 + k * 4, k % 2 ? 1 : -1, 1.4), k);
      conesRow(s0 - 26, 4, 1, 0.3, 3); conesRow(s0 - 26, 4, -1, 0.3, 3);
      if (B) {
        const before = s0 - 72 - sLo > 30, sa = before ? sLo + 16 : s0 + 74, sb = before ? s0 - 74 : s0 + 130, sd = calmer(sa, sb, 6);
        canopies(sa, sb, 3, sd, 0); if (!vehicles(sa, sb, 3, -sd, 4.2, ['a'])) vehicles(sa, sb, 3, sd, 12.5, ['a']); toilets(sa, sb, 2, sd, 4);
        for (let k = 0; k < 3; k++) marshal(pt(sa + 4 + k * 1.6, -sd, 1.5 + (k % 2) * 0.8), k);
      }
      if (C) { const sd = calmer(s0 + 20, s0 + 60, 9), p = spot(s0 + 20, s0 + 60, sd, [8, 10, 12], 1.6, 6, 1.2); if (p) scaffold(p); }
    }

    /* ---- the hairpins (def.curves): a marshal pair after each; B: straw bales round the outside, tyre stacks at the inner apex, tape in front of the crowd;
       C: more of it and a scaffold at the second ---- */
    {
      const cv = (T.def && T.def.curves) || [];
      cv.forEach(([d], k) => {
        const sm = sStart + d, out = outside(sm);
        marshal(pt(sm + 26, out, 1.6), 0, 5); marshal(pt(sm + 27.5, out, 2.3), 1); conesRow(sm + 24, 3, out, 0.3, 2.2);
        if (!B) return;
        for (let s = sm - 16; s <= sm + 16; s += 1.6) { const p = pt(s, out, 0.95); if (dd(p.x, p.z) >= 0.5 && !taken(p.x, p.z, 0.5)) bale(p); }
        for (let q = -1; q <= 1; q++) { const p = pt(sm + q * 1.4, -out, 0.65); if (dd(p.x, p.z) >= 0.3) tyres(p, 4); }
        tape(sm - 24, sm + 24, out, 2.0); tape(sm - 20, sm + 20, -out, 2.0);
        if (C) { for (let s = sm - 32; s <= sm - 18; s += 1.6) { const p = pt(s, out, 0.95); if (dd(p.x, p.z) >= 0.5) bale(p); }
          if (k === 1) { const p = spot(sm - 40, sm + 40, out, [9, 11, 13], 1.6, 6, 1.3); if (p) scaffold(p); } }
      });
    }

    /* ---- B, C: marshal posts along the road (a marshal with a flag and one more, a white post), every ~600 m (C: ~350 m) ---- */
    if (B) {
      const step = C ? 350 : 600;
      for (let s = sStart + 300; s < sFin - 150; s += step) {
        if ((T.def.curves || []).some(([d]) => Math.abs(sStart + d - s) < 60)) continue;
        const sd = calmer(s, s + 12, 2), p = pt(s, sd, 1.5); if (excluded(p.x, p.z, 1)) continue;
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.2, p.z, 0.1, 1.5, 0.1, p.rot, WHITE, RED, true); st.n++;
        marshal(pt(s + 1.2, sd, 1.4), 0, 5); marshal(pt(s + 2.4, sd, 1.9), 1);
      }
    }

    /* ---- C: a fenced viewing place at the bend over the valley (~3,250 m): steel fences, a few people, a canopy ---- */
    if (C) {
      const s0 = sStart + 3230, sd = calmer(s0, s0 + 40, 4);
      for (let k = 0; k < 14; k++) { const p = pt(s0 + k * 2.56, sd, 1.6); if (dd(p.x, p.z) >= 1.2 && !excluded(p.x, p.z, 1)) steelFence(p); }
      for (let k = 0; k < 16; k++) { const p = pt(s0 + 2 + R() * 32, sd, 2.6 + R() * 2.2); if (!excluded(p.x, p.z, 1) && rough(p.x, p.z, 0.5) < 0.6 && man(p.x, p.z, -p.ox, -p.oz, LK.fans[Math.floor(R() * LK.fans.length)], R() < 0.15 ? 5 : 0)) st.ppl += 0; }
      canopies(s0 + 4, s0 + 40, 1, sd, 1); marshal(pt(s0 - 3, sd, 1.4), 0); marshal(pt(s0 + 38, sd, 1.4), 1);
    }

    /* ---- the finish: the flag marshal on blocks at the line, tape before it, marshals after it; B: canopies, the ambulance, the patrol car, toilets;
       C: a scaffold before the line ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 8, Math.min(sMax, s1 + 50), 6);
      for (const side of [-1, 1]) tape(s1 - 66, s1 + 10, side, 1.95);
      const b = pt(s1 + 3, 1, 0.75); block(b); block(pt(s1 + 5, 1, 0.75));
      if (crowdPut(CR, b.x, lowY(b, 0.8) + 0.77, b.z, -b.ox * 0.6 - b.tx * 0.8, -b.oz * 0.6 - b.tz * 0.8, { col: HIY, staff: true, pose: 5 }, 1)) st.ppl++;
      for (let k = 0; k < 4; k++) marshal(pt(Math.min(sMax, s1 + 16 + k * 1.6), -sd, 1.5 + (k % 2) * 0.9), k);
      if (B) { const e = Math.min(sMax - 4, sHi - 14); canopies(s1 + 14, e, 2, sd, 2); if (!vehicles(s1 + 12, e, 3, -sd, 4.4, ['a', 'p'])) vehicles(s1 + 12, e, 3, sd, 12.5, ['a', 'p']); toilets(s1 + 20, e, 2, sd, 4); }
      if (C) { const p = spot(s1 - 40, s1 - 8, -sd, [7, 9, 11], 1.6, 6, 1.3); if (p) scaffold(p); }
    }
    void TAU;
    return st;
  }
})();
