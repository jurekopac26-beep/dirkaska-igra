// Potiskanje, meritve (izbor uporabnika na kartici trki-potiskanje-2312: »Naj se zavrti manj. Potiskanje omilimo in znova izmerimo.«): how far
// one car turns another when it keeps pushing it (its nose against the other's flank or tail corner, the throttle and the steer held into it),
// and, for comparison, by one blow (the same touch, the pushing car off the throttle and steering away at once). The flat test plane
// (tests/lib/handling.js), the game's own steps and knock (Core.carCollide), Realistična (cv 6) unless --cv says otherwise.
//   node tools/trki/potiskanje.js                    the table, the classic physics
//   node tools/trki/potiskanje.js --phys nova        the new physics
//   node tools/trki/potiskanje.js --core <folder>    the same measure on another copy of the game (a git worktree: before and after)
//   node tools/trki/potiskanje.js --json | --cv <n> | --only <text> | --v 60,100,160 | --role RP|PR|RR | --car <id>
//   node tools/trki/potiskanje.js --trace bok-zadaj-60-6[-udarec]     one row step by step
// Places: rob-zadaj A's front corner on B's tail corner from behind (half a width to the side) | bok-zadaj, bok-sredina, bok-spredaj A's
// front corner on B's flank 0.35 of its length behind its middle, at it, ahead of it, closing sideways at 1, 4, 6 or 8 m/s (the number after the speed) | pocez A square into B's
// flank at its rear axle, B standing (only the lowest speed's third)
// Columns: kot, how far B has turned 1 s and 2 s after the touch and the most in 3 s (deg); w, its fastest turn (deg/s); vstran, how far it
// has gone sideways at 2 s (m); stik, how long the two were touching (s) and the longest single touch
'use strict';
const path = require('path');
const argv = process.argv.slice(2), arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const ROOT = path.resolve(arg('--core') || path.join(__dirname, '..', '..'));
const { loadCore } = require(path.join(ROOT, 'tests', 'lib', 'core.js'));
const handling = require(path.join(ROOT, 'tests', 'lib', 'handling.js'));
const DT = 1 / 120, D = 180 / Math.PI, SECS = 3, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PLACES = ['rob-zadaj', 'bok-zadaj', 'bok-sredina', 'bok-spredaj', 'pocez'], LX = { 'bok-zadaj': -0.35, 'bok-sredina': 0, 'bok-spredaj': 0.35 };

function rig(C, phys, id) {
  const H = handling(C, phys), thr = new Map();
  const put = (c, x, z, h, v) => { const M = c.m; c.place(x, z, h); c.vx = v * Math.cos(h); c.vz = v * Math.sin(h);
    for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
    if (!thr.has(v)) { let q = 0; if (v > 1) { const e = H.mkCar(id, { v: v * 3.6 }); for (let i = 0; i < 360; i++) H.step(e, { thr: 'hold' }); q = e._thrI; } thr.set(v, q); }
    c._vT = v; c._thrI = thr.get(v); };
  const drive = (c, st, t) => { c.inSteer = st; c.inBrk = 0;
    if (t === 'hold') { const e = c._vT - c.speed; c._thrI = clamp(c._thrI + e * 0.8 * DT, 0, 1); c.inThr = clamp(c._thrI + 0.35 * e, 0, 1); } else c.inThr = t;
    const r = c.isPlayer ? 16 : 10; c.steer += clamp(c.inSteer - c.steer, -r * DT, r * DT); c.step(DT, H.plane); };
  return { H, put, drive };
}
// one row: o { place, kmh, vc, push (true: goes on pushing), role, id, ph (0-1, the first touch that share of a step later) }
function run(C, R, o) {
  const V = o.kmh / 3.6, A = R.H.mkCar(o.id, { v: 0 }), B = R.H.mkCar(o.id, { v: 0 }), M = A.m, L = M.len, W = M.wid;
  A.isPlayer = o.role[0] === 'P'; B.isPlayer = o.role[1] === 'P'; A.noReverse = B.noReverse = true;
  if (o.place === 'pocez') { R.put(B, 0, 0, Math.PI / 2, 0); R.put(A, -(W / 2 + L / 2 + 0.1 + o.ph * V / 3 * DT), -M.b, 0, V / 3); }
  else if (o.place === 'rob-zadaj') { R.put(B, 0, 0, 0, V); R.put(A, -(L + 0.05 + o.ph * 2 * DT), -W * 0.5, 0, V + 2); A._vT = V + 8; }
  else { const vc = o.vc || 1, al = Math.asin(vc / V), lx = LX[o.place] * L, gap = 0.05 + o.ph * vc * DT, tc = gap / vc;
    const cx = lx - V * (Math.cos(al) - 1) * tc, cz = -W / 2 - gap;
    R.put(B, 0, 0, 0, V); R.put(A, cx - (L / 2 * Math.cos(al) - W / 2 * Math.sin(al)), cz - (L / 2 * Math.sin(al) + W / 2 * Math.cos(al)), al, V); }
  const stand = o.place === 'pocez'; B.grid = 1; A.grid = 0;
  let gone = false, th = null, tch = 0, run1 = 0, runM = 0, w = 0, kM = 0, zT = 0, k1 = 0, k2 = 0, z2 = 0, turn = 0, hp = B.h; const tr = [];
  for (let i = 0; i < 120 * (SECS + 2); i++) {
    const t = th == null ? null : (i - th) * DT; if (t != null && t > SECS) break;
    const st = t == null ? 0 : o.push ? (stand || o.place === 'rob-zadaj' ? (o.place === 'rob-zadaj' ? clamp(0.10 - 1.5 * A.h, -0.3, 0.3) : 0) : clamp(1.5 * (B.h + 0.2 - A.h), -0.3, 0.3)) : clamp(-0.15 - 2 * (A.h + 0.05), -0.3, 0.3);
    R.drive(A, st, t == null ? 'hold' : o.push ? 'hold' : 0); R.drive(B, 0, stand ? 0 : 'hold');
    if (t != null && !o.push && t > 0.1) gone = true;   // (one blow: the two no longer touch)
    const w0 = B.w, vx0 = B.vx, vz0 = B.vz, ax = A.x, az = A.z; if (!gone) C.carCollide(A, B);
    const hit = A.x !== ax || A.z !== az || B.w !== w0 || B.vx !== vx0 || B.vz !== vz0;
    if (hit) { if (th == null) { th = i; zT = B.z; } tch++; run1++; runM = Math.max(runM, run1); } else run1 = 0;
    let dh = B.h - hp; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); hp = B.h; turn += dh;
    if (th != null) { const n = i - th, a = turn * D; w = Math.max(w, Math.abs(B.w) * D); if (Math.abs(a) > Math.abs(kM)) kM = a;
      const s = stand ? B.x : B.z - zT; if (n === 120) k1 = a; if (n === 240) { k2 = a; z2 = s; }
      if (o.trace && n % 6 === 0) tr.push(`${(n * DT).toFixed(2)} s  kot ${a.toFixed(1)}  w ${(B.w * D).toFixed(0)}  xgl ${(B.xgl || 0).toFixed(2)}  csKc ${(B.csKc || 0).toFixed(3)}  v ${(B.speed * 3.6).toFixed(0)}  A: kot ${(A.h * D).toFixed(1)} v ${(A.speed * 3.6).toFixed(0)}  stik ${hit ? 1 : 0}${o.after ? o.after(A, B) : ''}`); }
  }
  return { touched: th != null, k1, k2, kM, w, z2, tch: tch * DT, runM: runM * DT, tr };
}
const VC = { 'bok-zadaj': [1, 4, 6, 8], 'bok-sredina': [1, 6, 8], 'bok-spredaj': [1, 6, 8] };   // (how fast the two close sideways, m/s)
const PH = [0, 0.25, 0.5, 0.75];
function table(C, o) {   // (every row the mean of four runs, the first touch a quarter of a step later each)
  const R = rig(C, o.phys, o.id), out = [];
  for (const place of PLACES) for (const kmh of o.vs) for (const vc of VC[place] || [0]) for (const push of [true, false]) {
    const name = `${place}-${kmh}-${vc ? vc + '-' : ''}${push ? 'potisk' : 'udarec'}`; if (o.only && !name.includes(o.only)) continue;
    const r = PH.map(ph => run(C, R, { place, kmh, vc, push, role: o.role, id: o.id, ph })), q = (k) => r.reduce((s, x) => s + x[k], 0) / r.length;
    out.push({ name, place, kmh, vc, push, k1: q('k1'), k2: q('k2'), kM: q('kM'), w: q('w'), z2: q('z2'), tch: q('tch'), runM: q('runM'), n: r.filter(x => x.touched).length });
  }
  return out;
}
module.exports = { rig, run, table, PLACES };
if (require.main === module) {
  const C = loadCore(), o = { phys: arg('--phys') || 'cs', id: arg('--car') || 'kaze', role: arg('--role') || 'RP', vs: (arg('--v') || '60,100,160').split(',').map(Number), only: arg('--only') };
  C.setTest({ cv: arg('--cv') ? +arg('--cv') : 6 });
  const tr = arg('--trace');
  if (tr) { const m = /^(.*?)-(\d+)(?:-(\d+))?(-udarec)?$/.exec(tr); console.log(run(C, rig(C, o.phys, o.id), { place: m[1], kmh: +m[2], vc: +m[3] || 0, push: !m[4], role: o.role, id: o.id, ph: 0, trace: 1 }).tr.join('\n')); process.exit(0); }
  const T = table(C, o); if (argv.includes('--json')) { console.log(JSON.stringify(T)); process.exit(0); }
  console.log(`fizika ${o.phys}, avto ${o.id}, vlogi ${o.role}, trki ${C.KV_IDS[C.TX.cv]}\n${'vrstica'.padEnd(28)}  kot 1 s  kot 2 s  največ    w °/s  vstran 2 s  stik  najdlje`);
  for (const r of T) console.log(r.name.padEnd(28) + [r.k1, r.k2, r.kM, r.w].map(x => x.toFixed(0).padStart(9)).join('') + r.z2.toFixed(1).padStart(10) + r.tch.toFixed(2).padStart(9) + r.runM.toFixed(2).padStart(7) + (r.n < 4 ? '  dotikov ' + r.n : ''));
}
