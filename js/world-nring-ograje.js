/* Nürburg (nring): what the map has behind the rails (def.catch, def.gates, def.zid; OpenStreetMap), called by the builder in js/world-nring.js:
   the long catch fences, the gates on the service roads and the concrete walls at Breidscheid. Static scenery in the builder's own chunks (no new
   material, no new draw call), all of it beyond the barrier line: nothing here collides and nothing moves the line. No draws from the builder's
   random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const STEEL = [0.6, 0.61, 0.64], GREY = [0.6, 0.61, 0.6], RED = [0.78, 0.16, 0.13], WHITE = [0.93, 0.92, 0.9], CONC = [0.66, 0.65, 0.61], CONCT = [0.78, 0.77, 0.73];

  // a point moved outward until it is at least dd beyond the barrier line
  const out = (near, x, z, dd) => { for (let k = 0; k < 12; k++) { const n = near(x, z); if (n.i < 0 || n.dd >= dd) break;
    const lat = (x - T.px[n.i]) * T.nx[n.i] + (z - T.pz[n.i]) * T.nz[n.i], s = (lat < 0 ? -1 : 1) * (dd - n.dd + 0.05); x += T.nx[n.i] * s; z += T.nz[n.i] * s; } return [x, z]; };

  World.ext.nringVrata = function (K) {
    const { scen, CR, gy, near, slope, exclPush } = K; let n = 0;
    for (const [mx, mz, hd, kind] of T.def.gates || []) {
      const hb = hd + Math.PI / 2, c = Math.cos(hb), s = Math.sin(hb), H = 2.3; let gx = mx, gz = mz;
      for (let k = 0; k < 4; k++) for (const u of [-H - 0.9, H]) { const x = gx + c * u, z = gz + s * u, p = out(near, x, z, 1.2); gx += p[0] - x; gz += p[1] - z; }   // (the whole gate beyond the line)
      if (slope(gx, gz) > 0.7) continue;
      const g = scen.get(gx, gz), ends = [-H, H].map(u => [gx + c * u, gz + s * u]), ye = ends.map(([x, z]) => gy(x, z)), y = Math.max(ye[0], ye[1], gy(gx, gz));
      if (kind === 0) {   // a lift gate: its boom down, striped red and white, the housing and the counterweight on one post
        ends.forEach(([x, z], k) => box(g, x, ye[k] - 0.3, z, 0.2, y + 1.3 - ye[k], 0.2, hb, GREY, GREY, true));
        box(g, ends[0][0], y + 0.95, ends[0][1], 0.45, 0.35, 0.35, hb, GREY, GREY);
        for (let k = 0; k < 6; k++) { const u = -2.1 + (k + 0.5) * 0.7, col = k % 2 ? WHITE : RED; box(g, gx + c * u, y + 1.05, gz + s * u, 0.7, 0.1, 0.1, hb, col, col); }
        box(g, ends[0][0] - c * 0.55, y + 1.0, ends[0][1] - s * 0.55, 0.6, 0.2, 0.2, hb, GREY, GREY);
      } else {   // a gate of two leaves, shut: tubes and uprights between two posts
        ends.forEach(([x, z], k) => box(g, x, ye[k] - 0.3, z, 0.16, y + 1.75 - ye[k], 0.16, hb, STEEL, STEEL, true));
        for (const f of [-1, 1]) { const at = (u) => [gx + c * u * f, gz + s * u * f], [x, z] = at(1.14);
          for (const h of [0.2, 0.75, 1.3]) box(g, x, y + h, z, 2.1, 0.06, 0.05, hb, STEEL, STEEL);
          for (const u of [0.12, 1.14, 2.14]) { const q = at(u); box(g, q[0], y + 0.2, q[1], 0.06, 1.14, 0.05, hb, STEEL, STEEL, true); } }
      }
      exclPush(gx, gz, 2.8); CR.avoid(gx, gz, 2.5); n++;
    }
    for (const L of T.def.zid || []) {   // a concrete wall, 1 m over the higher side of the ground, on its line or pushed out behind the rails
      const q = [];
      for (let k = 0; k + 3 < L.length; k += 2) { const m = Math.max(1, Math.round(Math.hypot(L[k + 2] - L[k], L[k + 3] - L[k + 1]) / 4));
        for (let j = k ? 1 : 0; j <= m; j++) q.push(out(near, L[k] + (L[k + 2] - L[k]) * j / m, L[k + 1] + (L[k + 3] - L[k + 1]) * j / m, 0.9)); }
      for (let m = 0; m + 1 < q.length; m++) { const [ax, az] = q[m], [bx, bz] = q[m + 1], l = Math.hypot(bx - ax, bz - az), cx = (ax + bx) / 2, cz = (az + bz) / 2; if (l < 0.2 || near(cx, cz).dd < 0.6) continue;
        const a = gy(ax, az), b = gy(bx, bz), y0 = Math.min(a, b);
        box(scen.get(cx, cz), cx, y0 - 0.3, cz, l + 0.06, Math.max(a, b) - y0 + 1.3, 0.3, Math.atan2(bz - az, bx - ax), CONC, CONCT, true); exclPush(cx, cz, 1.6); }
      n++;
    }
    return { n };
  };

  /* the chain link from the rails up to 3 m, in panels of two samples (~4 m), a post of two faces (to the road and to the car coming) every third;
     where the builder's own fences stand (in front of the crowds), at a side road's mouth, on the bridges and at the T13 walls there is none */
  World.ext.nringCatch = function (K) {
    const { scen, fenceC, fence, kind, rez, sStart, bank } = K, N = T.N, W = [1, 1, 1], LO = 0.7, HI = 3.0; let m = 0;
    for (const [d0, d1, side] of T.def.catch || []) {
      const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl, i0 = T.idx((sStart + d0) % T.len), n = Math.round((d1 - d0) / T.ds);
      const Q = (i, y, e) => { const o = side * (bar[i] + 0.55 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y + bank(i, o), T.pz[i] + T.nz[i] * o]; };
      const free = (i) => !fence[si][i] && !kind(i) && !(rez && rez[si][i] & 1);
      for (let k = 0; k + 2 <= n; k += 2) {
        const i = (i0 + k) % N, h = (i + 1) % N, j = (i + 2) % N; if (!free(i) || !free(h) || !free(j)) continue;
        const a = Q(i, LO), ins = Q(i, 1, 3), u0 = k * T.ds / 2.5, u1 = (k + 2) * T.ds / 2.5, v = (HI - LO) / 2.5;
        fenceC.get(a[0], a[2]).quadO(a, Q(j, LO), Q(j, HI), Q(i, HI), W, ins, [[u0, 0], [u1, 0], [u1, v], [u0, v]]); m += 2 * T.ds;
        if (k % 6 === 0) { const g = scen.get(a[0], a[2]), tx = T.tx[i] * 0.05, tz = T.tz[i] * 0.05, off = (p, f) => [p[0] + tx * f, p[1], p[2] + tz * f];
          const b = Q(i, -0.2, 0.02), t = Q(i, HI + 0.1, 0.02), b2 = Q(i, -0.2, 0.12), t2 = Q(i, HI + 0.1, 0.12);
          g.quadO(off(b, -1), off(b, 1), off(t, 1), off(t, -1), STEEL, ins);
          g.quadO(off(b, -1), off(b2, -1), off(t2, -1), off(t, -1), STEEL, [b[0] + tx * 40, b[1] + 1, b[2] + tz * 40]); }
      }
    }
    return { m };
  };
})();
