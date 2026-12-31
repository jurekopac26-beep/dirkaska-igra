// A car behind a drawn rail has the road's height, so where the ground falls away there it hangs in the air until the 10 m rule puts it back (def.unfenced,
// js/core.js Race._offRoad; found on Bâlea and Hakone, 31. 12. 2026: up to 38 m up). Such stretches are in def.railDrops: put back on the road at once.
// 0.7 m: below that the ground is an ordinary verge beside the road, no gap under the car.
// Used by tests/balea.test.js and tests/hakone.test.js.
//   lebdenjeTests({ C, T, def, groundH, check, seeded, DT })   groundH: the drawn ground's height (tests/lib/svet.js buildWorld().out.groundH)
'use strict';

function lebdenjeTests({ C, T, def, groundH, check, seeded, DT }) {
  const orig = Math.random, line = (k, i) => (k ? T.br : T.bl)[i], rail = (k, i) => T.rock[k][i] > 0 && T.rock[k][i] < line(k, i) + 0.5;
  const after = (i) => Math.round(((i * T.ds - T.startS) % T.len + T.len) % T.len), name = (m, side) => `${Math.round(m)}${side > 0 ? 'R' : 'L'}`;

  // the list against the drawn ground: more than 1 m below the road anywhere behind the rail (up to 10.5 m from the road's edge, where the 10 m rule takes over, and 3.5 m behind a rail that stands further out)
  const miss = []; let bare = 0, deep = 0;
  for (const k of [0, 1]) for (let i = 0; i < T.N; i++) {
    if (!rail(k, i)) { if (T.fallAt[k][i]) bare++; continue; }
    const sd = k ? 1 : -1; let up = 0;
    for (let e = 0.3; e <= 13; e += 0.7) {
      const d = sd * (line(k, i) + e), x = T.px[i] + T.nx[i] * d, z = T.pz[i] + T.nz[i] * d, q = T.query(x, z, i, {});
      if (q.k >= 0 || Math.abs(q.d - d) > 1 || Math.abs(q.d) - T.w > Math.max(10.5, line(k, i) - T.w + 3.5)) continue;   // (a side road, or nearer to another stretch of this one)
      up = Math.max(up, T.hy[i] - groundH(x, z));
    }
    if (up > 1) { deep++; if (!T.fallAt[k][i]) miss.push(`${name(after(i), sd)} ${up.toFixed(1)} m`); }
  }
  check('behind a drawn rail or railing a car is put back at once wherever the drawn ground is more than 1 m below the road, and only behind one (def.railDrops, Track.fallAt)',
    deep > 0 && !miss.length && !bare && T.unf[2] === 1, `${deep} places, ${miss.length} left out${miss.length ? ': ' + miss.slice(0, 5).join(', ') : ''}, ${bare} with no rail`);

  // rides: every stretch, both ways: set down behind the rail each ~40 m, and driven in behind it from 12 m before its end
  const ride = (m, side, dir, mid) => {
    const i = T.idx(((T.startS + m) % T.len + T.len) % T.len), d = side * (line(side > 0 ? 1 : 0, i) + 1.5), h = T.hd[i] + (dir > 0 ? 0 : Math.PI), v = 12;
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    const e = { m, side, mid, over: 0, up: 0, fall: false, put: 0, on: true };
    for (let k = 0; k < 480 && !P.offN && !P.fall; k++) {
      Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break;
      const q = P.q, sk = q.d > 0 ? 1 : 0; if (q.k >= 0 || !(Math.abs(q.d) > line(sk, q.i)) || !rail(sk, q.i)) continue;
      const up = P.y - groundH(P.x, P.z); if (up > 0.7) e.over += DT; e.up = Math.max(e.up, up);
    }
    Math.random = orig; e.fall = !!P.fall; e.put = P.offN || 0; if (e.put) { const q = T.query(P.x, P.z, P.q.i, {}); e.on = Math.abs(q.d) < T.w; } return e;
  };
  const rides = [];
  for (const [a, b, side] of def.railDrops) for (const dir of [1, -1]) {
    const n = Math.max(1, Math.round((b - a) / 40)); for (let j = 0; j < n; j++) rides.push(ride(a + (b - a) * (j + 0.5) / n, side, dir, true));
    rides.push(ride(dir > 0 ? a - 12 : b + 12, side, dir, false));
  }
  const air = rides.filter(e => e.over > 0.1 || e.up > 1).sort((x, y) => y.up - x.up), bad = rides.filter(e => e.fall || !e.on || (e.mid && !e.put));
  check('no car hangs in the air behind a rail: over 0.7 m up for 0.1 s at most, never over 1 m; put back on the road, none falls', !air.length && !bad.length,
    `${rides.length} rides, ${air.length} in the air${air.length ? `, the worst at ${name(air[0].m, air[0].side)}: ${air[0].up.toFixed(1)} m up, ${air[0].over.toFixed(1)} s` : ''}${bad.length ? `, ${bad.length} not put back or fallen, first ${name(bad[0].m, bad[0].side)}` : ''}`);
}

module.exports = { lebdenjeTests };
