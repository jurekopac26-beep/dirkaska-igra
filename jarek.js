// po jarku proti začetku brega (s 700-745, levo, obe smeri), vodi volan ob d 5..8,4: obtiči, vogal v bregu, nevidni stiki, vrnitve
const [, , R, id] = process.argv, rq = f => require(require('path').join(R, f)), lg = console.log; console.log = console.warn = () => {};
const C = rq('tests/lib/core.js').loadCore(), W = rq('tests/lib/svet.js').buildWorld(C, 'tapini', { podatki: true }), T = W.T, G = require('./tla.js')(W), DT = 1 / 120; console.log = lg; T.ovire('2'); C.setTest({ cv: 6 });
const sd = s => () => (s = s * 16807 % 2147483647) / 2147483647, M = C.MODELS.find(x => x.id === id), O = { n: 0, stik: 0, nevidno: 0, vrnjen: 0, stoji: 0, brezIzhoda: 0, globoko: 0, naj: 0 };
for (const rev of [0, 1]) for (let m = rev ? 736 : 700; m <= (rev ? 760 : 730); m += 5) for (const d0 of [5, 6, 7, 8]) for (const a of [0, 0.1, 0.25, 0.5]) for (const v of [6, 14, 24]) { Math.random = sd(77); O.n++;
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: M, assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
  const i = T.idx(T.startS + m), h = rev ? T.hd[i] + Math.PI + a : T.hd[i] - a, d = -d0; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
  let st = 0, put = 0, nv = 0, stk = 0, deep = 0; const n0 = P.offN || 0;
  for (let k = 0; k < 600; k++) { Math.random = sd(1000 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; P.hitWall = 0; r.step(DT); if ((P.offN || 0) > n0) { put = 1; break; }
    const c = Math.cos(P.h), s = Math.sin(P.h); let g = -9, over = 0; for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = P.x + c * x * M.len / 2 - s * y * M.wid / 2, Z = P.z + s * x * M.len / 2 + c * y * M.wid / 2, q = T.query(X, Z, P.q.i, {}), rk = T.rock[0][q.i]; if (rk > 0 && -q.d > rk - 0.25) { over = 1; deep = Math.max(deep, -q.d - rk); if (P.hitWall > 1) for (let dx = -0.8; dx <= 0.8; dx += 0.4) for (let dz = -0.8; dz <= 0.8; dz += 0.4) g = Math.max(g, G(X + dx, Z + dz) - P.roadY); } }
    if (over && P.hitWall > 1) { stk = 1; if (g < 0.45) nv = 1; } st = Math.hypot(P.vx, P.vz) < 0.4 ? st + 1 : 0; }
  if (put) O.vrnjen++; if (stk) O.stik++; if (nv) O.nevidno++; if (deep > 1.5) O.globoko++; O.naj = Math.max(O.naj, deep);
  if (!put && st > 180) { O.stoji++; const x0 = P.x, z0 = P.z; let ok = 0; for (const sm of [-1, 1, 0]) { for (let k = 0; k < 420 && !ok; k++) { P.inThr = sm ? 0 : 1; P.inBrk = sm ? 1 : 0; P.inSteer = sm; r.step(DT); if (Math.hypot(P.x - x0, P.z - z0) > 3 || (P.offN || 0) > n0) ok = 1; } } if (!ok) O.brezIzhoda++; } }
O.naj = +O.naj.toFixed(2); lg(R.split('/').pop(), id, JSON.stringify(O));
