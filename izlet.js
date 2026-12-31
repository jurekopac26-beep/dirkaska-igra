// node izlet.js ROOT model N seed cv -> JSON povzetek. Naključni izleti: obe smeri vožnje, obe strani, kot 5-90°, 3-28 m/s, naključen volan
const path = require('path'), [, , R, model, Ns, seed, cv] = process.argv, rq = f => require(path.join(R, f));
const lg = console.log; console.log = console.warn = () => {};
const C = rq('tests/lib/core.js').loadCore(), { buildWorld } = rq('tests/lib/svet.js'), W = buildWorld(C, 'tapini', { podatki: true }), T = W.T, G = require('./tla.js')(W), DT = 1 / 120;
console.log = lg; C.setTest({ cv: +cv }); T.ovire && T.ovire('2');
let s0 = +seed; const rnd = () => (s0 = s0 * 16807 % 2147483647) / 2147483647, M = C.MODELS.find(m => m.id === model), sd3 = s => () => (s = s * 16807 % 2147483647) / 2147483647, MR = Math.random;
const sum = { model, cv: +cv, n: 0, izven: 0, visi: 0, visiMax: 0, tici: 0, ticiMax: 0, vogalMax: 0, vogal1: 0, obtici: 0, zataknjen: 0, preboj: 0, nevidna: 0, dreves: 0, hrib: 0, vrnjen: 0, padec: 0, najdlje: 0, nan: 0, poVrnitvi: 0 }, pr = {};
const ex = (k, o) => { (pr[k] = pr[k] || []).length < 4 && pr[k].push(o); };
for (let j = 0; j < +Ns; j++) {
  const rev = j & 1, side = j & 2 ? 1 : -1, m = 5 + rnd() * (T.len - T.startS - 25), a = 0.09 + rnd() * 1.48, v = 3 + rnd() * 25, st = (rnd() - 0.5) * (rnd() < 0.5 ? 0 : 1.2), thr = 0.3 + rnd() * 0.7;
  Math.random = sd3(77 + j); const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: M, assist: j % 3 ? 2 : 0, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
  const i = T.idx(T.startS + m), h = rev ? T.hd[i] + Math.PI - side * a : T.hd[i] + side * a, d = side * rnd() * (T.w - 1.5);
  P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
  let hv = 0, hvM = 0, hvT = 0, bu = 0, buT = 0, buM = 0, vo = 0, far = 0, slow = 0, slowM = 0, off = 0, inv = null, dr = 0, hr = 0, beyond = 0, fall = 0, put = 0; const I = { m: +m.toFixed(0), rev, side, a: +a.toFixed(2), v: +v.toFixed(1) };
  for (let k = 0; k < 720; k++) { Math.random = sd3(1000 + k); const n0 = P.offN || 0, vx0 = P.vx, vz0 = P.vz; P.inThr = thr; P.inBrk = 0; P.inSteer = st; P.hitWall = 0; r.step(DT);
    if (P.fall) fall = 1; if (!isFinite(P.x + P.y + P.z)) { sum.nan++; break; }
    if ((P.offN || 0) > n0) { put = 1; if (Math.abs(T.query(P.x, P.z, P.q.i, {}).d) > T.w) sum.poVrnitvi++; break; }
    const q = P.q, o = Math.abs(q.d), sg = q.d > 0 ? 1 : 0; if (o > far) far = o;
    const ch = Math.cos(P.h), sh = Math.sin(P.h), L = M.len / 2, B = M.wid / 2; let cm = -9, near = -9, out = 0;
    const g = G(P.x, P.z), e = P.roadY - g;
    if (o > T.w) { off = 1; if (e > 1.3) { hv += DT; hvM = Math.max(hvM, e); } else hv = 0; if (-e > 0.9) { bu += DT; buM = Math.max(buM, -e); } else bu = 0; hvT = Math.max(hvT, hv); buT = Math.max(buT, bu); }
    if (o + L > T.w) for (const [x, y] of [[L, B], [L, -B], [-L, B], [-L, -B]]) { const X = P.x + ch * x - sh * y, Z = P.z + sh * x + ch * y; if (Math.abs(T.query(X, Z, q.i, {}).d) > T.w) { cm = Math.max(cm, G(X, Z) - P.roadY); } }
    vo = Math.max(vo, cm);
    const dv = Math.hypot(P.vx - vx0, P.vz - vz0);
    if (P.hitWall > 1 && T.query(P.x, P.z, q.i, {}).s > 2 && q.s < T.len - 6) { // ob trku: ali je pri avtu viden breg ali deblo?
      let best = -9; for (const [x, y] of [[L, B], [L, -B], [-L, B], [-L, -B], [L, 0], [-L, 0]]) for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) best = Math.max(best, G(P.x + ch * x - sh * y + dx, P.z + sh * x + ch * y + dz) - P.roadY);
      let tr = 0; for (const LL of T.ovr ? T.ovr.values() : []) for (const t of LL) if (Math.hypot(t.x - P.x, t.z - P.z) < L + 1.5) { tr = 1; break; }
      if (tr) dr = 1; if (best >= 0.45) hr = 1; if (!tr && best < 0.45 && !inv) inv = { ...I, s: +(q.s - T.startS).toFixed(0), o: +o.toFixed(1), udar: +P.hitWall.toFixed(1), tla: +best.toFixed(2) }; }
    if (T.rock && T.rock[sg][q.i] > 0 && o > T.rock[sg][q.i] + 0.6) beyond = Math.max(beyond, o - T.rock[sg][q.i]);
    const sp = Math.hypot(P.vx, P.vz); if (o > T.w && sp < 0.4) slow += DT; else slow = 0; slowM = Math.max(slowM, slow); }
  // obtičal: po 6 s stoji zunaj ceste; ali ga vzvratna vožnja reši?
  if (!put && slowM > 1.5 && Math.abs(P.q.d) > T.w) { sum.obtici++; const x0 = P.x, z0 = P.z; let ok = 0; for (let k = 0; k < 600 && !ok; k++) { P.inThr = 0; P.inBrk = 1; P.inSteer = 0; const n0 = P.offN || 0; r.step(DT); if (Math.hypot(P.x - x0, P.z - z0) > 2.5 || (P.offN || 0) > n0) ok = 1; } if (!ok) { sum.zataknjen++; ex('zataknjen', { ...I, o: +P.q.d.toFixed(1), t: +(G(P.x, P.z) - P.roadY).toFixed(2) }); } }
  sum.n++; sum.izven += off; sum.vrnjen += put; sum.padec += fall; sum.dreves += dr; sum.hrib += hr; sum.najdlje = Math.max(sum.najdlje, far);
  if (hvT >= 0.05) { sum.visi++; ex('visi', { ...I, max: +hvM.toFixed(1), t: +hvT.toFixed(2) }); } sum.visiMax = Math.max(sum.visiMax, hvM);
  if (buT >= 0.05) { sum.tici++; ex('tici', { ...I, max: +buM.toFixed(1), t: +buT.toFixed(2) }); } sum.ticiMax = Math.max(sum.ticiMax, buM); sum.vogalMax = Math.max(sum.vogalMax, vo); if (vo > 1.5) sum.vogal1++;
  if (beyond > 0) { sum.preboj++; ex('preboj', { ...I, m2: +beyond.toFixed(2) }); } if (inv) { sum.nevidna++; ex('nevidna', inv); }
}
Math.random = MR; for (const k in sum) if (typeof sum[k] === 'number') sum[k] = +sum[k].toFixed(2); lg(JSON.stringify({ sum, pr }));
