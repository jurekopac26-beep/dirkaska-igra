/* =========================================================================
   WORLD — Izoard, France: the race day beside the closed D902 (docs/proge/izoard-dan-dirke.md), on top of the shared world of the passes
   (js/world-prelaz.js, PL_LOOK.izoard; its hooks pre and extra wrapped, after js/world-izoard-obcestje.js). The French practice of a road
   closed for a hill climb, from public texts (the prefectures' sheets after the federation's safety rules, the road-sign instruction's part 8):
   red tape (rubalise) where the public may not stand (the outside of the hairpins), green mesh where it may, round straw bales nearest the barrier on the outside of
   the hairpins, marshal posts (a red vest, a yellow flag on its stake, an extinguisher, a white board without letters), cones and closure
   barriers in red and white bands (K5a, K2), a yellow blank closure board, a white ambulance with a red band, a red fire van, white canopies at
   the start and at the col; in C a few motorhomes in the lay-bys under the col. No lettering, emblems, names or brands. Few people.
   Graphics only, into the scenery's chunks (no new material, no new draw call); everything stands beyond the barrier line and nothing collides;
   the driving, physics and def.hills untouched. Own random stream (the builder's is not drawn from).
   The user's choice (docs/vprasanja.md, dd-izoard): A modest, B medium, C full. Until the »ok« DD_OK is false and main shows none of it;
   the address's ?dd=A|B|C (or 0) shows one for the pictures (tools/shot.mjs --q dd=B).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.izoard) return;
  const API = World.api, LK = API.PL_LOOK.izoard;
  const { box, cyl, cone, caGround, crowdPut, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const DD_OK = false, DD_PRIVZETO = 'B';   // (after the user's »ok«: DD_OK true and DD_PRIVZETO the chosen one)
  function option() {
    let q = null;
    try { if (typeof location !== 'undefined' && location.search) q = new URLSearchParams(location.search).get('dd'); } catch (e) { q = null; }
    if (q != null) { q = String(q).toUpperCase(); return q === 'A' || q === 'B' || q === 'C' ? q : null; }
    return DD_OK ? DD_PRIVZETO : null;
  }

  const RED = [0.84, 0.12, 0.1], WHITE = [0.94, 0.94, 0.92], GREEN = [0.16, 0.56, 0.26], STRAW = [0.86, 0.74, 0.44], STRAW_T = [0.78, 0.66, 0.38];
  const POLE = [0.52, 0.52, 0.54], STEEL = [0.66, 0.68, 0.7], YELLOW = [0.98, 0.84, 0.1], VEST = [0.86, 0.14, 0.12], STEWARD = [0.96, 0.84, 0.12];
  const BOARD = [0.92, 0.92, 0.9], CANOPY = [0.95, 0.95, 0.94], VANS = [[0.93, 0.93, 0.91], [0.86, 0.84, 0.78], [0.9, 0.9, 0.88]];
  const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

  // a point 'ex' beyond the barrier on 'side' at s: position, the road's direction, the outward unit vector
  const pt = (s, side, ex) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
    return { x, z, i, s, side, rot: Math.atan2(T.tz[i], T.tx[i]), tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side }; };
  // the outside of a hairpin at s (the side away from its centre)
  const outside = (s) => { const a = T.idx(s - 14), b = T.idx(s + 14), i = T.idx(s), mx = (T.px[a] + T.px[b]) / 2 - T.px[i], mz = (T.pz[a] + T.pz[b]) / 2 - T.pz[i];
    return mx * T.nx[i] + mz * T.nz[i] > 0 ? -1 : 1; };
  const hitB = (blds, x, z, r) => (blds || []).some((b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * c + dz * s) < b.L / 2 + r && Math.abs(-dx * s + dz * c) < b.W / 2 + r; });

  /* ---- the plan, made in pre (before the trees and the crowd, so that both keep off it) ---- */
  let plan = null;
  function makePlan(opt, blds, others, exclPush) {
    const R = rng(4391), sS = T.startS, sF = T.finishS, cur = (T.def && T.def.curves) || [], taken = others.slice();
    const free = (p, r, dd) => { const n = vrNear(p.x, p.z); if (n.i >= 0 && n.dd < dd) return false; if (hitB(blds, p.x, p.z, r)) return false;
      for (const m of taken) if ((p.x - m[0]) ** 2 + (p.z - m[1]) ** 2 < (r + m[2]) ** 2) return false; return true; };
    const claim = (p, r) => { taken.push([p.x, p.z, r]); exclPush(p.x, p.z, r); return p; };
    const spot = (sa, sb, sides, exs, r, dd) => { for (let s = sa; s <= sb; s += 3) for (const sd of sides) for (const ex of exs) { const p = pt(s, sd, ex); if (free(p, r, dd)) return claim(p, r); } return null; };
    const P = { opt, tape: [], mesh: [], bales: [], posts: [], cones: [], k2: [], boards: [], tents: [], vans: [], homes: [] };
    const lineOK = (s, sd, ex) => { const p = pt(s, sd, ex), n = vrNear(p.x, p.z); return !(n.i >= 0 && n.dd < ex * 0.5) && !hitB(blds, p.x, p.z, 0.3); };
    const line = (arr, sa, sb, sd, ex, step) => { let run = null; for (let s = sa; s <= sb + 0.01; s += step) { if (!lineOK(s, sd, ex)) { if (run && run.length > 1) arr.push(run); run = null; continue; }
      const p = pt(s, sd, ex); (run || (run = [])).push(p); taken.push([p.x, p.z, 0.35]); } if (run && run.length > 1) arr.push(run); };
    const wide = opt !== 'A', full = opt === 'C';

    cur.forEach(([d], k) => {
      const s0 = sS + d, out = outside(s0);
      // round bales first, nearest the barrier (on the outside of the hairpin, as before the walls and drops), the tape further out behind them
      if (wide || k % 3 === 0) { let n = 0; for (let s = s0 - 9; s <= s0 + 9 && n < (wide ? 6 : 4); s += 2.6) { const p = pt(s, out, 1.1); if (free(p, 0.66, 0.6)) { P.bales.push(claim(p, 0.66)); n++; } } }
      line(P.tape, s0 - 18, s0 + 18, out, 2.3, 2.4);   // the forbidden zone: the outside of every hairpin
      if (wide) line(P.mesh, s0 - 14, s0 + 14, -out, 1.3, 2.4);   // the public's zone: the inside, in front of its rows
      if (wide || k % 3 === 1) { const p = spot(s0 - 40, s0 - 22, [-out], [1.4, 2.4], 0.9, 1.0); if (p) P.posts.push(p); }   // a marshal post before the hairpin
    });
    (T.cpS || []).forEach((s0) => { const p = spot(s0 + 12, s0 + 30, [1, -1], [1.4, 2.4], 0.9, 1.0); if (p) P.posts.push(p); });

    // the closures: below the start and at the col, on the side; the K2 bar, the K5a cones, the yellow board
    for (const [s0, sd] of [[sS - 34, 1], [sS - 34, -1], [sF + 26, 1]]) {
      const p = spot(s0 - 6, s0 + 6, [sd], [0.9, 1.6], 1.6, 0.6); if (!p) continue; P.k2.push(p);
      if (wide) { const b = spot(s0 - 14, s0 - 6, [sd], [0.8, 1.4], 0.5, 0.5); if (b) P.boards.push(b); }
      for (let c = 0; c < (wide ? 5 : 3); c++) { const q = pt(s0 + 3 + c * 2.2, sd, 0.5); if (free(q, 0.25, 0.3)) P.cones.push(claim(q, 0.25)); }
    }
    if (wide) {   // the canopies, the ambulance and the fire van: at the start and at the col
      for (const [sa, sb] of [[sS - 70, sS - 30], [sF - 60, sF - 22]]) {
        for (let t = 0; t < 2; t++) { const p = spot(sa, sb, [1, -1], [3, 5, 7], 2.3, 2.0); if (p) P.tents.push(p); }
        const a = spot(sa, sb, [1, -1], [3, 4.5, 6], 3.0, 1.8); if (a) P.vans.push([a, 'amb']);
        const f = spot(sa, sb, [1, -1], [3, 4.5, 6], 3.0, 1.8); if (f) P.vans.push([f, 'fire']);
      }
    }
    if (full) {   // motorhomes in the lay-bys of the open slopes under the col (as on the big days of the pass), a few people by them
      for (let s = sS + 3400; s < sF - 150 && P.homes.length < 9; s += 120 + R() * 60) { const p = spot(s, s + 50, R() < 0.5 ? [1, -1] : [-1, 1], [3.5, 5, 7], 3.6, 2.2); if (p) P.homes.push(p); }
      const b = spot(sF + 4, sF + 20, [1, -1], [1.0, 2.0], 0.6, 0.6); if (b) P.boards.push(b);
    }
    return P;
  }

  const basePre = LK.pre, base = LK.extra;
  LK.pre = function (o) {
    const others = [], ep = o.exclPush, o2 = Object.assign({}, o, { exclPush: (x, z, r) => { others.push([x, z, r]); return ep(x, z, r); } });
    const r = basePre ? basePre.call(this, o2) : undefined;
    if (!T) T = API.T; plan = null; const opt = option(); if (!T || !opt) return r;
    if (T.def && T.def.obelisk) others.push([T.def.obelisk[0], T.def.obelisk[1], 5]);
    plan = makePlan(opt, o.blds, others, ep);
    return r;
  };
  LK.extra = function (o) {
    const r = base ? base.call(this, o) : undefined;
    if (!plan || !T) return r;
    const st = lay(o, plan); plan = null;
    if (o.out) o.out.izoardDan = st;
    return r;
  };

  /* ---- the pieces ---- */
  function lay({ scen, CR }, P) {
    const R = rng(4392), st = { opt: P.opt, tape: 0, mesh: 0, bales: 0, posts: 0, people: 0, cones: 0, k2: 0, boards: 0, tents: 0, vans: 0, homes: 0 };
    const gy = (x, z) => caGround(x, z), G = (p) => scen.get(p.x, p.z);
    const lowY = (p, r) => Math.min(gy(p.x, p.z), gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const rough = (p, r) => { const a = [gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r)]; return Math.max(...a) - Math.min(...a); };
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };
    const man = (x, z, fx, fz, col) => { if (!CR || !crowdPut) return; if (crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: 0 }, 1)) st.people++; };

    // a line of stakes with red tape (forbidden) or green mesh (the public's zone) between them
    const fence = (run, mesh) => { let a = null, k = 0;
      for (const p of run) { const g = G(p), y = gy(p.x, p.z); box(g, p.x, y - 0.1, p.z, 0.05, mesh ? 1.25 : 1.1, 0.05, p.rot, POLE, null, true);
        if (a) { if (mesh) dq(g, [a.x, a.y + 0.05, a.z], [p.x, y + 0.05, p.z], [p.x, y + 1.1, p.z], [a.x, a.y + 1.1, a.z], GREEN, [p.ox, p.oz]);
          else for (const h of [0.55, 0.9]) dq(g, [a.x, a.y + h, a.z], [p.x, y + h, p.z], [p.x, y + h + 0.1, p.z], [a.x, a.y + h + 0.1, a.z], (k + (h > 0.6 ? 1 : 0)) % 2 ? WHITE : RED, [p.ox, p.oz]); }
        a = { x: p.x, z: p.z, y }; k++; } };
    for (const r of P.tape) { fence(r, false); st.tape += r.length; }
    for (const r of P.mesh) { fence(r, true); st.mesh += r.length; }

    for (const p of P.bales) { if (rough(p, 0.6) > 1.4) continue; const g = G(p), y = lowY(p, 0.6) - 0.06;   // a round straw bale, 1.2 m, on end
      cyl(g, p.x, y, p.z, 0.62, 1.25, 8, STRAW, STRAW_T, 0.62); st.bales++; }

    for (const p of P.posts) {   // a marshal post: a white board on two legs, the yellow flag on its stake, a red extinguisher, one or two marshals in red
      const g = G(p), y = gy(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), at = (u, v) => [p.x + c * u + p.ox * v, p.z + s * u + p.oz * v];
      { const [bx, bz] = at(0, 0.5); for (const u of [-0.45, 0.45]) box(g, bx + c * u, gy(bx, bz) - 0.1, bz + s * u, 0.05, 1.5, 0.05, p.rot, POLE, null, true);
        box(g, bx, gy(bx, bz) + 0.75, bz, 1.0, 0.6, 0.03, p.rot, BOARD, null, true); }
      { const [fx, fz] = at(1.1, 0.2), fy = gy(fx, fz); box(g, fx, fy - 0.05, fz, 0.03, 1.6, 0.03, p.rot, POLE, null, true);
        dq(g, [fx, fy + 1.05, fz], [fx + c * 0.6, fy + 1.05, fz + s * 0.6], [fx + c * 0.6, fy + 1.5, fz + s * 0.6], [fx, fy + 1.5, fz], YELLOW, [p.ox, p.oz]); }
      { const [ex, ez] = at(-0.9, 0.1); cyl(g, ex, gy(ex, ez) - 0.02, ez, 0.11, 0.6, 6, RED, lite(RED, 0.8), 0.11); }
      { const [mx, mz] = at(0.3, -0.25); man(mx, mz, -p.ox, -p.oz, VEST); }
      if (P.opt !== 'A') { const [mx, mz] = at(-0.5, -0.1); man(mx, mz, -p.ox + c * 0.5, -p.oz + s * 0.5, VEST); }
      st.posts++;
    }

    for (const p of P.cones) { const g = G(p), y = gy(p.x, p.z);   // K5a: red with white bands
      box(g, p.x, y, p.z, 0.34, 0.04, 0.34, p.rot, RED, null, true); cone(g, p.x, y + 0.03, p.z, 0.15, 0.7, 6, RED, RED, 0);
      cyl(g, p.x, y + 0.26, p.z, 0.105, 0.1, 6, WHITE, WHITE, 0.085); cyl(g, p.x, y + 0.46, p.z, 0.07, 0.08, 6, WHITE, WHITE, 0.055); st.cones++; }

    for (const p of P.k2) {   // K2: a bar in red and white bands on two trestles, set aside on the verge (the road behind it closed)
      const g = G(p), y = gy(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot);
      for (const u of [-1.3, 1.3]) box(g, p.x + c * u, lowY(p, 0.4) - 0.05, p.z + s * u, 0.08, 1.0, 0.5, p.rot, WHITE, null, true);
      for (let j = 0; j < 6; j++) { const u = -1.5 + j * 0.5 + 0.25; box(g, p.x + c * u, y + 0.75, p.z + s * u, 0.5, 0.2, 0.05, p.rot, j % 2 ? WHITE : RED, null, true); }
      st.k2++;
    }
    for (const p of P.boards) {   // a yellow closure board without letters (KC1's shape), on its post
      const g = G(p), y = gy(p.x, p.z); box(g, p.x, y - 0.1, p.z, 0.06, 2.0, 0.06, p.rot, POLE, null, true);
      box(g, p.x, y + 1.25, p.z, 0.05, 0.6, 1.1, p.rot, YELLOW, null, true); st.boards++; }

    for (const p of P.tents) { if (rough(p, 2) > 1.2) continue;   // a white canopy, 3 x 3 m
      const g = G(p), y = lowY(p, 1.5) - 0.03, c = Math.cos(p.rot), s = Math.sin(p.rot), top = gy(p.x, p.z) + 2.1;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, top - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, top, p.z, 3.06, 0.28, 3.06, p.rot, CANOPY, null, true); cone(g, p.x, top + 0.28, p.z, 2.16, 0.8, 4, CANOPY, WHITE, p.rot + Math.PI / 4);
      if (R() < 0.6) { const [mx, mz] = [p.x - p.ox * 1.0, p.z - p.oz * 1.0]; man(mx, mz, -p.ox, -p.oz, STEWARD); }
      st.tents++; }

    for (const [p, kind] of P.vans) { if (rough(p, 2.4) > 1.4) continue;   // the ambulance (white, a red band) and the fire van (red, a white band)
      const g = G(p), y = lowY(p, 1.2) + 0.02, amb = kind === 'amb', col = amb ? [0.94, 0.94, 0.93] : [0.8, 0.1, 0.08], band = amb ? RED : WHITE;
      parkedCar(g, p.x, y, p.z, p.rot, col, 4); box(g, p.x, y + 0.82, p.z, 4.52, 0.14, 1.94, p.rot, band, null, true);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.12, 1.1, p.rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); st.vans++; }

    for (const p of P.homes) { if (rough(p, 3) > 1.6) continue;   // a white motorhome, a deck chair and one person by it
      const g = G(p), y = lowY(p, 2.5) + 0.02, rot = p.rot, c = Math.cos(rot), s = Math.sin(rot), at = (d) => [p.x + c * d, p.z + s * d], col = VANS[Math.floor(R() * VANS.length)];
      for (const d of [-2.1, 2.3]) { const [x, z] = at(d); box(g, x, y, z, 0.8, 0.8, 2.3, rot, [0.24, 0.25, 0.27], null, true); }
      { const [x, z] = at(-0.6); box(g, x, y + 0.5, z, 5.6, 2.45, 2.3, rot, col, lite(col, 1.04), true); box(g, x, y + 1.15, z, 5.63, 0.18, 2.33, rot, [0.5, 0.56, 0.6], null, true); }
      { const [x, z] = at(2.95); box(g, x, y + 0.5, z, 1.5, 1.55, 2.2, rot, col, null, true); box(g, x + c * 0.3, y + 1.45, z + s * 0.3, 0.95, 0.55, 2.22, rot, [0.36, 0.42, 0.48], null, true); }
      const px = p.x - p.ox * 2.0, pz = p.z - p.oz * 2.0; if (R() < 0.7) man(px, pz, -p.ox, -p.oz, [[0.2, 0.4, 0.7], [0.85, 0.3, 0.2], [0.3, 0.55, 0.35]][Math.floor(R() * 3)]);
      st.homes++; }
    return st;
  }
})();
