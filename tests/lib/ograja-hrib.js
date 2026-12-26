// The hills without a rail (the user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v hrib. Tako naredi za vse proge«;
// docs/proge/pikes.md, »Ograje v teren«), for the tracks with def.hillAt: Pikes Peak (as on the branch of Canaries, Izoard and Hakone, with longer hills). Where the ground rises right behind the rail there is no rail
// and no ditch drawn (js/world-pikes.js; the picture: tests/browser/world.test.mjs) and no wall at the barrier line: def.hills
// (tools/pikes-hribi.mjs; Track.hill), as Chapman's Peak's and Sa Calobra's. Driven into each (10/20/30 m/s, 10/30/60°): past the line and up
// the bank, never past the soft limit, no wall's knock and no damage, never rolled over, never under the ground, never thrown into the air; on
// along it to the hill's end, back down to the road, or held against the limit and backed out by itself.
'use strict';

// hillTests({ C, T, def, opts, check, seeded, DT }, [the length of the hills: left, right (m)])
function hillTests({ C, T, def, opts, check, seeded, DT }, want) {
  const H = T.hill, A = def.hillAt || [], f = (x, k) => x.toFixed(k == null ? 1 : k), len = (si) => H ? H.on[si].reduce((a, b) => a + b, 0) * T.ds : 0;
  const U = new C.Track(Object.assign({}, def, { hills: undefined, hillAt: undefined }));
  const inA = (i, sd) => { const m = i * T.ds - T.startS; return A.some(([a, b, s]) => s === sd && m > a - 2 * T.ds && m < b + 2 * T.ds); };
  check('hill: only where def.hillAt names it; the axis, the heights, the racing line and both barrier lines the same as without it',
    !!H && !U.hill && Math.abs(len(0) - want[0]) < 5 && Math.abs(len(1) - want[1]) < 5 && [0, 1].every(si => [...H.on[si].keys()].every(i => !H.on[si][i] || inA(i, si ? 1 : -1)))
    && ['px', 'pz', 'hd', 'hy', 'rl', 'bl', 'br'].every(k => T[k].length === U[k].length && T[k].every((v, i) => v === U[k][i])), H ? `left ${f(len(0), 0)} m, right ${f(len(1), 0)} m` : 'no hills');
  if (!H) return;
  const limAt = (si, q) => { const b = (q.a + 1) % T.N; return H.lim[si][q.a] + (H.lim[si][b] - H.lim[si][q.a]) * q.t; };
  const drive = (sR, side, deg, v, secs, far) => {
    const si = side > 0 ? 1 : 0, orig = Math.random; Math.random = seeded(7);
    const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player, i = T.idx(T.startS + sR), bar = side > 0 ? T.br[i] : T.bl[i], off = side * (bar - 2.5), h = T.hd[i] + side * deg * Math.PI / 180;
    P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, {}); P.sPrev = P.q.s; P.dist = sR; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; r.start();
    const q0 = {}, q2 = {}, win = []; let past = -9, over = -9, lift = 0, under = 0, back = null, rev = null, end = null, resc = null, tS = -1, wall = 0, dmg = 0, roll = 0, inHill = false, g10 = 0, lim = 0, lost = 0, slid = false, away = null;
    for (let t = 0; t < secs + 9 && !resc && back == null && end == null && rev == null; t += DT) {
      const on = tS >= 0 && slid && t - tS < 3; P.inThr = tS < 0 ? 0.3 : on ? 0.5 : 0; P.inBrk = tS < 0 || on ? 0 : 1; P.inSteer = on ? -side : 0; P.inHand = 0; r.step(DT);   // (tS: held against the limit, the driver backs out: the brake held is the reverse gear; along a long hill still rolling beside it: first steered back to the road)
      win.push([P.vx, P.vz]); if (win.length > 13) win.shift(); if (win.length === 13 && tS < 0) g10 = Math.max(g10, Math.hypot(win[12][0] - win[0][0], win[12][1] - win[0][1]) / (12 * DT) / 9.81);
      if (Math.abs(P.q.s - T.startS - sR) > far || !isFinite(P.x + P.z + P.y)) lost = 1;
      if (tS < 0 && (!H.on[si][P.q.i] || !H.on[si][(P.q.i + 3) % T.N])) { end = t; break; }   // (along the road to the hill's end: the barrier as elsewhere)
      if (tS < 0 && P.q.d * side < -1) { away = t; break; }   // (a long hill along a bend: the road turned away from it and the car, not steered, rolls on over to the other side: that side's rail is no part of this hill)
      T.query(P.px, P.pz, P.q.i, q0);   // (where the step read the ground: beside a steep hairpin the road's nearest point runs up to 1.6 m on in a step, 17 cm of height)
      const q = P.q, ry = T.elevAt(q0.s, {}).y + (T.relief ? T.bankAt(q0.s, q0.d, {}).dy : 0), ch = Math.cos(P.h), sh = Math.sin(P.h); lift = Math.max(lift, P.y - ry); under = Math.min(under, P.y - ry);
      let deep = -9; for (const [cx, cz] of P.corners) { const qq = T.query(P.x + cx * ch - cz * sh, P.z + cx * sh + cz * ch, q.i, q2); if (Math.sign(qq.d) !== side) continue;
        const o = Math.abs(qq.d) - (side > 0 ? qq.br : qq.bl), l = limAt(si, qq); deep = Math.max(deep, o); lim = Math.max(lim, l); if (o > 0) over = Math.max(over, o - l); }
      past = Math.max(past, deep); if (deep > 0) inHill = true;
      wall = Math.max(wall, P.hitWall || 0); dmg = Math.max(dmg, +P.dmg || 0, (P.dz || []).reduce((a, x) => a + (+x || 0), 0), (P.dents || []).length, P.flat ? 1 : 0); if (P.rl) roll = 1;
      if (inHill && lift > 0.3 && P.y - ry < 0.05 && deep < 0) back = t;
      if (tS < 0 && (P.stuckT > 1.5 || t >= secs)) { tS = t; slid = P.stuckT < 0.5; }
      if (tS >= 0 && deep < -0.5 && Math.abs(P.y - ry) < 0.05) rev = t - tS;
      if (tS >= 0 && t - tS > (slid ? 8 : 5)) resc = 1; }
    Math.random = orig; return { past, over, lift, under, back, rev, end, away, resc, wall, dmg, roll, g10, lim, lost };
  };
  const all = [];
  for (const [a, b, side] of A) for (const k of [0.3, 0.55]) for (const v of [10, 20, 30]) for (const deg of [10, 30, 60]) { const sR = Math.round(a + (b - a) * k); all.push(Object.assign(drive(sR, side, deg, v, 6, Math.max(80, b - a)), { sR, side, v, deg })); }
  const worst = (k) => all.reduce((a, x) => x[k] > a[k] ? x : a), say = (x) => `${x.sR} m ${x.side < 0 ? 'left' : 'right'}, ${x.v} m/s at ${x.deg}°`;
  if (process.env.HILL_LOG) console.log(all.map(x => `   ${say(x)}: past ${f(x.past, 2)} of ${f(x.lim, 2)} over ${f(x.over, 3)} lift ${f(x.lift, 2)} under ${f(x.under, 2)} g ${f(x.g10)} wall ${f(x.wall)} dmg ${f(x.dmg)} ${x.end != null ? 'end ' + f(x.end) : x.back != null ? 'back ' + f(x.back) : x.rev != null ? 'backed out in ' + f(x.rev) + ' s' : x.away != null ? 'over the road ' + f(x.away) : 'STUCK'}`).join('\n'));
  // (over: 0.1 m, not 0.05 as at Chapman's Peak: along Izoard's short hill the limit runs in to 0 within 20 m and a corner lags it by 8 cm)
  const deepOnes = A.map(([a, b, side]) => all.filter(x => x.side === side && x.sR > a && x.sR < b).reduce((m, x) => Math.max(m, x.past), -9));
  check(`hill: driven into each of ${A.length} (two places, 10/20/30 m/s, 10/30/60°) a car goes past the barrier line, never past the soft limit`,
    deepOnes.every(p => p > 0.1) && all.every(x => x.over < 0.1), `the most past the line, hill by hill: ${deepOnes.map(x => f(x, 2)).join(' ')} m; the most over the limit ${f(worst('over').over, 3)} m (${say(worst('over'))})`);
  check('hill: no wall there (no knock, no damage) and never rolled over', all.every(x => x.wall === 0 && x.dmg === 0 && !x.roll), `wall ${f(worst('wall').wall)} m/s (${say(worst('wall'))}), damage ${f(worst('dmg').dmg)}`);
  // (under: against the road's axis, on a gravel road with its own relief across (def.cross) against the relief's surface under the car, which the step reads too; on the plain road, without a hill, a car at 30 m/s is up to 4 cm lower there, by the verge up to 7 cm)
  check('hill: never under the ground, never thrown off it (at most 2 m above the road, the hill\'s cap), never lost', all.every(x => x.under > -0.1 && x.lift <= 2.05 && !x.lost),
    `the lowest ${f(all.reduce((a, x) => Math.min(a, x.under), 0), 2)} m, the highest ${f(worst('lift').lift, 2)} m (${say(worst('lift'))})`);
  const cap = (x) => x.deg === 60 ? x.v + 2 : 20;   // (a steep bank: head on it stops the car within its soft limit, about 1 g per m/s over 0.1 s; along it far less)
  check('hill: the stop no harder than a steep bank\'s (over 0.1 s at most 20 g at 10° and 30°, at 60° about 1 g per m/s)', all.every(x => x.g10 <= cap(x)), `the hardest ${f(worst('g10').g10)} g (${say(worst('g10'))}); at 10° and 30° ${f(all.filter(x => x.deg < 60).reduce((a, x) => Math.max(a, x.g10), 0))} g`);
  check('hill: never left stuck: along it to its end, back down on the road, or backed out by itself', all.every(x => x.end != null || x.back != null || x.rev != null || x.away != null),
    `to its end ${all.filter(x => x.end != null).length}, back down ${all.filter(x => x.back != null).length}, over to the other side in a bend ${all.filter(x => x.away != null).length}, backed out ${all.filter(x => x.rev != null).length} of ${all.length}`);
}

module.exports = { hillTests };
