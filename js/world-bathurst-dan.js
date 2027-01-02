/* Bathurst only: what stands beside the circuit on race day on top of what the shared builder (js/world-rbring.js) already puts there
   (marshal huts, camera towers, the recovery truck and medical car at Turns 1, 4 and 16, stalls and toilets on the spectator grass, the
   screens, the campgrounds). Sources (the Wikipedia article on the circuit, CC BY-SA; README.md, »Zasluge«): the national flag-signalling rules (at least three marshals at a
   flag point: two with flags, one on the radio; orange or white overalls), the reports of recovery trucks waiting at the corners, the
   spectator fencing along the top of the mountain, the overhead cable camera of about 650 m from outside the last corner to Turn 1, the
   big screen with stalls at the chicane. No lettering, no emblems, no names. Everything is static scenery in the builder's chunks (no new
   material, no new draw call) and stands at or beyond the barrier line: out of the cars' reach, nothing here collides; the people join
   the builder's crowd as staff (hi-vis orange). (The fencing along the top of the mountain the builder has already: its debris fences behind the
   walls.) Nothing random: the builder's own random stream is not drawn from.
   Options for the decision card (docs/vprasanja.md, »bathurst-dan-dirke«): window.BT_DAN_MOZ or ?btdan= 'A' (default, the sources only),
   'B' (A without the cable camera and its masts), 'C' (only the people and the vehicles: no cable camera, no screen). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, crowdPut, cyl } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const build = (ctx) => {
    const { scen, excluded, exclPush, CR } = ctx, gy = API.nrGround, near = API.nrNear, slope = API.nrSlope;
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    if (!T || !T.def || T.def.id !== 'bathurst' || !gy || !near) return null;
    const q = typeof window !== 'undefined' ? (window.BT_DAN_MOZ || new URLSearchParams(window.location.search).get('btdan') || '') : '', MOZ = /^[ABC]$/.test(q) ? q : 'A';   // (?btdan=B: tools/shot.mjs --q)
    const def = T.def, L = T.len, ds = T.ds, PI = Math.PI, st = { moz: MOZ, marshals: 0, trucks: [], cam: 0, screen: 0 }, dOf = (q) => Math.round((((q.s - T.startS) % L) + L) % L);   // (st: where each went, metres after the start)
    const sAt = (d) => (((T.startS + d) % L) + L) % L, PD = def.pit, PSD = PD && PD[0] < 0 ? -1 : 1, pitSide = (s, side) => !!PD && side === PSD && !!T.pitAt(s);
    const WHITE = [0.94, 0.94, 0.92], STEEL = [0.66, 0.68, 0.7], GREY = [0.42, 0.43, 0.46], AMBER = [1, 0.62, 0.08], HIO = [1, 0.5, 0.08];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { s = ((s % L) + L) % L; const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(T.tz[i], T.tx[i]), tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, s, side }; };
    const past = (x, z) => { const q = near(x, z); return q.i >= 0 ? q.dd : 1e9; };   // how far beyond the nearest barrier (every leg of the road)
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const free = (p, r, dd, maxRough) => past(p.x, p.z) >= dd && !excluded(p.x, p.z) && rough(p.x, p.z, r) <= maxRough;
    const keep = (p, r) => { exclPush(p.x, p.z, r); if (CR && CR.avoid) CR.avoid(p.x, p.z, r * 0.7); };   // the crowds and the trees keep clear
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // both faces of one flat quad (n: roughly its normal)
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };
    const man = (x, z, fx, fz) => { if (past(x, z) < 0.4) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col: HIO, staff: true, pose: 0 }, 1); if (ok !== false) st.marshals++; return ok; };

    /* ---- the flag points: three marshals at each of the builder's huts (two at the barrier with the flags, one by the hut on the radio) ---- */
    {
      const roomSide = (s) => { let l = 0, r = 0; for (let d = -30; d <= 30; d += 6) { const i = T.idx(s + d); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };   // (as the builder picks the hut's side)
      for (let d = 200, k = 0; d < L - 480; d += 360, k++) {
        const s0 = sAt(d), side = k % 2 ? roomSide(s0) : -roomSide(s0), mv = (((API.rbLook || {}).bathurst || {}).postMv || {})[d], s = mv ? sAt(d + mv[0]) : s0; if (pitSide(s, side)) continue;   // (postMv: the hut the builder moved)
        const h = pt(s, side, mv ? mv[1] : 2.4); if (!excluded(h.x, h.z)) continue;   // (no hut was built here: the builder keeps 5 m round each one clear)
        for (const a of [-3.2, -4.4]) { const p = pt(s + a, side, 0.85); man(p.x, p.z, -p.ox, -p.oz); }
        const c = pt(s - 1.9, side, 1.0); man(c.x - h.tx * 0.6, c.z - h.tz * 0.6, h.tx, h.tz);
      }
    }

    /* ---- recovery trucks waiting behind the barrier after the corners the builder leaves without one (a tilt tray: cab, flat tray,
       amber beacons; no paint scheme in the sources: white cab, grey tray), two marshals by each ---- */
    const truck = (p) => {
      const g = scen.get(p.x, p.z), y = lowY(p, 2.5) + 0.02, r = p.rot + (p.side > 0 ? PI : 0), c = Math.cos(r), sn = Math.sin(r), at = (d, o) => [p.x + c * d - sn * o, p.z + sn * d + c * o];
      for (const d of [-2.6, -1.2, 2.6]) for (const o of [-0.95, 0.95]) { const [x, z] = at(d, o); cyl(g, x, y, z, 0.48, 0.32, 8, [0.26, 0.27, 0.29], [0.34, 0.35, 0.37]); }   // (wheels: upright stubs)
      { const [x, z] = at(2.75, 0); box(g, x, y + 0.45, z, 2.0, 2.4, 2.4, r, WHITE, lite(WHITE, 1.02), true); box(g, x + c * 0.55, y + 1.75, z + sn * 0.55, 0.92, 0.75, 2.42, r, [0.3, 0.36, 0.42], null, true);
        box(g, x - c * 0.3, y + 2.85, z - sn * 0.3, 0.3, 0.16, 1.5, r, AMBER, null, true); }
      { const [x, z] = at(-1.1, 0); box(g, x, y + 0.5, z, 1.4, 0.55, 2.2, r, GREY, null, true); box(g, x - c * 0.6, y + 1.05, z - sn * 0.6, 5.6, 0.16, 2.45, r, GREY, lite(GREY, 1.12), true);
        box(g, x + c * 2.2, y + 1.2, z + sn * 2.2, 0.16, 0.9, 2.45, r, GREY, null, true); }
      keep({ x: p.x, z: p.z }, 7); st.trucks.push(dOf(p));
      const m = pt(p.s + 5.5, p.side, 1.1); man(m.x, m.z, -m.ox, -m.oz); const m2 = pt(p.s + 6.6, p.side, 1.5); man(m2.x, m2.z, -m2.ox, -m2.oz);
    };
    {
      const have = new Set(((API.rbLook || {}).bathurst || {}).recov || []);
      for (const k of [1, 6, 14, 17]) {   // Turns 2, 7, 15 and 18 (the top of the climb, the top of the mountain, the last of the mountain corners, the last corner)
        const tc = (def.turns || [])[k]; if (!tc || have.has(k)) continue;
        const i0 = T.nearestIdx(tc[0], tc[1]), side = T.k[i0] > 0 ? -1 : 1; let done = false;
        for (let a = 22; a <= 110 && !done; a += 4) for (const sd of [side, -side]) { if (done) break; const s = i0 * ds + a; if (pitSide(s, sd)) continue;
          for (const ex of [4.5, 6.5, 8.5]) { const p = pt(s, sd, ex); if (free(p, 4, 3.2, 0.9) && slope(p.x, p.z) < 0.3) { truck(p); done = true; break; } } }
      }
    }

    /* ---- the overhead cable camera: a lattice mast outside the last corner and one outside Turn 1, the cable between them (~25 m up,
       sagging), the camera's carriage a third of the way along ---- */
    const mast = P11('trdno', (p, H) => {   // P11
      const g = scen.get(p.x, p.z), y = lowY(p, 1.2) - 0.2, c = Math.cos(p.rot), sn = Math.sin(p.rot), Hh = H + p.y - y;
      for (const [u, v] of [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]) box(g, p.x + u * c - v * sn, y, p.z + u * sn + v * c, 0.14, Hh, 0.14, p.rot, STEEL, null, true);
      for (let h = 2.5; h < Hh; h += 2.5) for (const [u, v, w, dd] of [[0, -0.7, 1.5, 0.07], [0, 0.7, 1.5, 0.07], [0.7, 0, 0.07, 1.5], [-0.7, 0, 0.07, 1.5]]) box(g, p.x + u * c - v * sn, y + h, p.z + u * sn + v * c, w, 0.07, dd, p.rot, STEEL, null, true);
      box(g, p.x, y + Hh, p.z, 1.8, 0.5, 1.8, p.rot, GREY, null, true); keep(p, 4);
    });   // P11
    if (MOZ === 'A') {
      const t0 = (def.turns || [])[0], t1 = (def.turns || [])[17];
      if (t0 && t1) {
        const i0 = T.nearestIdx(t0[0], t0[1]), i1 = T.nearestIdx(t1[0], t1[1]), sd0 = T.k[i0] > 0 ? -1 : 1, sd1 = T.k[i1] > 0 ? -1 : 1;
        const spotM = (i, sd) => { for (const ex of [14, 18, 22, 26, 30]) for (const a of [0, -8, 8, -16, 16]) { const p = pt(i * ds + a, sd, ex); if (free(p, 3, 10, 1.6) && !pitSide(p.s, sd)) return p; } return null; };
        const A = spotM(i1, sd1), B = spotM(i0, sd0), H = 26;
        if (A && B && Math.hypot(B.x - A.x, B.z - A.z) > 300 && Math.hypot(B.x - A.x, B.z - A.z) < 900) {
          mast(A, H); mast(B, H);
          const ya = lowY(A, 1.2) - 0.2 + (H + A.y - (lowY(A, 1.2) - 0.2)) + 0.5, yb = lowY(B, 1.2) - 0.2 + (H + B.y - (lowY(B, 1.2) - 0.2)) + 0.5, len = Math.hypot(B.x - A.x, B.z - A.z), n = Math.ceil(len / 8);
          const ux = (B.x - A.x) / len, uz = (B.z - A.z) / len, sag = len * 0.006, P = (t) => [A.x + (B.x - A.x) * t, ya + (yb - ya) * t - 4 * sag * t * (1 - t), A.z + (B.z - A.z) * t];
          for (let q = 0; q < n; q++) { const a = P(q / n), b = P((q + 1) / n), w = 0.035;   // the cable: a thin vertical ribbon and a flat one, segment by segment
            const g = scen.get((a[0] + b[0]) / 2, (a[2] + b[2]) / 2);
            dq(g, [a[0], a[1] - w, a[2]], [b[0], b[1] - w, b[2]], [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]], [0.3, 0.31, 0.33], [-uz, ux]);
            g.quadO([a[0] + uz * w, a[1], a[2] - ux * w], [b[0] + uz * w, b[1], b[2] - ux * w], [b[0] - uz * w, b[1], b[2] + ux * w], [a[0] - uz * w, a[1], a[2] + ux * w], [0.36, 0.37, 0.4], [(a[0] + b[0]) / 2, a[1] - 3, (a[2] + b[2]) / 2]); }
          const c = P(0.35), gc = scen.get(c[0], c[2]), r = Math.atan2(uz, ux);   // the carriage and the camera under it
          box(gc, c[0], c[1] - 0.55, c[2], 1.4, 0.5, 0.7, r, [0.88, 0.88, 0.86], null); box(gc, c[0], c[1] - 1.2, c[2], 0.55, 0.6, 0.55, r, [0.3, 0.31, 0.34], null);
          st.cam = [dOf(A), dOf(B)];
        }
      }
    }

    /* ---- the big screen at the chicane, behind the spectators on the grass: a screen on a trailer frame, facing the track, nothing on it ---- */
    if (MOZ !== 'C') {
      const ga = (def.ga || []).find(([a]) => a >= 5000);
      if (ga) for (let d = (ga[0] + ga[1]) / 2, k = 0; k < 12; k++, d += (k % 2 ? 1 : -1) * k * 9) {
        const s = sAt(d), p = pt(s, ga[2], 30); if (!free(p, 5, 24, 1.4)) continue;
        const g = scen.get(p.x, p.z), y = lowY(p, 3) - 0.1, fr = Math.atan2(-p.oz, -p.ox) + PI / 2, c = Math.cos(fr), sn = Math.sin(fr);
        box(g, p.x, y, p.z, 6.2, 1.1, 2.4, fr, GREY, null, true);
        for (const u of [-2.6, 2.6]) box(g, p.x + c * u, y + 1.1, p.z + sn * u, 0.25, 5.2, 0.25, fr, STEEL, null, true);
        box(g, p.x, y + 3.2, p.z, 6.4, 3.6, 0.35, fr, [0.32, 0.34, 0.38], null);
        box(g, p.x - p.ox * 0.19, y + 3.4, p.z - p.oz * 0.19, 6.0, 3.2, 0.02, fr, [0.36, 0.5, 0.66], null, true);
        keep(p, 8); st.screen = dOf(p); break;
      }
    }
    API.btDanStats = st; return st;
  };

  // chained after the look's own extra (and whatever else is chained on it), as js/world-realizem-bt.js does
  const L = (API.rbLook || {}).bathurst; if (!L) return; const base = L.extra;
  L.extra = function (ctx) { const r = (base ? base.call(this, ctx) : null) || {};
    try { r.btDan = build(ctx); } catch (e) { console.error('bathurst-dan:', e); } return r; };
})();
