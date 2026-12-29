// Whole races with the trams of Zürich on their way (js/tramvaj.js; docs/proge/zurich.md, »Tramvaji«), no browser: 16 seeds, 3 laps with one rival, the
// player driven as a rival is. Nobody may be held for good: everyone finishes, hardly stands still and is not put back at one place again and again; no
// tram goes out of sight before the eyes of a car, none goes across the road when a car can no longer stop before it, and the trams do get across.
// After a rescue the car's distance must still be its place on the road, and it must not stand in a tram, a car or the traffic.
//   node tests/tramvaj-dirka.test.js [seed,seed]     GAME_ROOT=<another checkout> node tests/tramvaj-dirka.test.js: the same on its game
// (59x5: seed 59 with five rivals; four seeds at once, each part a process of its own; some 90 s on 4 processors)
'use strict';
const path = require('path');
const { fork } = require('child_process');
const ROOT = process.env.GAME_ROOT || path.join(__dirname, '..');
const SEEDS = [5, 8, 17, 29, 37, 41, 59, 1, 2, 3, 4, 7, 11, 13, 19, 23, '59x5', '404x5'];
const LIMIT = 900;   // s of the race; a lap takes some 205 s

// two boxes on the ground (x, z, heading, length, width) into each other by more than 5 cm
function into(a, b) {
  for (const h of [a[2], a[2] + Math.PI / 2, b[2], b[2] + Math.PI / 2]) {
    const c = Math.cos(h), s = Math.sin(h), e = o => Math.abs(Math.cos(o[2] - h)) * o[3] / 2 + Math.abs(Math.sin(o[2] - h)) * o[4] / 2;
    if (Math.abs((a[0] - b[0]) * c + (a[1] - b[1]) * s) > e(a) + e(b) - 0.05) return false;
  }
  return true;
}

function drive(run, C, T, DT, seeded) {
  const [seed, ai] = String(run).split('x').map(Number);
  Math.random = seeded(3);
  const r = new C.Race(T, { numAI: ai || 1, playerGrid: 2, laps: 3, playerModel: C.MODELS[0], assist: 2, phys: 'cs', seed, difficulty: 1, damage: 2, traffic: true });
  if (r.start) r.start();
  const P = r.player, L = T.len, wrap = d => ((d % L) + L * 1.5) % L - L / 2, near = (a, b) => Math.abs(((a - b) % L + L * 1.5) % L - L / 2), A = r.cars.map(() => ({ st: 0, cur: 0, mx: 0, re: [], same: 0 }));
  const put = r.rescue.bind(r); r.rescue = (c, j) => { const a = A[r.cars.indexOf(c)], s = c.q.s; a.re.push([r.time, s]); a.same = Math.max(a.same, a.re.filter(q => r.time - q[0] < 60 && near(q[1], s) < 60).length); put(c, j);
    o.off = Math.max(o.off, Math.abs(wrap(c.dist - (c.q.s - T.startS)))); const b = [c.x, c.z, c.h, c.m.len, c.m.wid];
    // (a car or the traffic: only with a tram within 80 m; elsewhere it is the rescue of every other track)
    const by = N.trams.some(q => q.on && q.S.some(s => Math.hypot(s.x - b[0], s.z - b[1]) < 80)), tr = N.trams.some(q => q.on && q.S.some(s => into(b, [s.x, s.z, s.h, s.len, 2.4])));
    if (tr || by && (r.cars.some(k => k !== c && into(b, [k.x, k.z, k.h, k.m.len, k.m.wid])) || r.tf.veh.some(v => !v.tram && !v.off && into(b, [v.x, v.z, v.h, v.len, v.wid])))) o.hit++; };
  const N = r.tf.trams, was = new Map(), over = new Set(), o = { seed: run, off: 0, hit: 0, end: 0, gone: 0, late: 0, go: 0, tram: 0 }; let t = 0;
  while (t < LIMIT && !r.cars.every(c => c.finished)) {
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    P.digitalSteer = false; C.aiControl(P, r, DT); r.step(DT); t += DT;
    r.cars.forEach((c, k) => { const a = A[k]; if (c.finished || t < 8) return; if (c.speed < 1) { a.st += DT; a.cur += DT; a.mx = Math.max(a.mx, a.cur); } else if (c.speed > 6) a.cur = 0; });
    for (const c of r.cars) if (c.finished && !over.has(c)) { over.add(c); o.end = Math.max(o.end, Math.abs(wrap(c.q.s - T.startS)), Math.abs(c.dist - 3 * L)); }
    for (const q of N.trams) { const w = was.get(q) || { on: false, go: null }; o.tram = Math.max(o.tram, q.on ? q.stuck : 0);
      if (w.on && !q.on && q.S.some(s => r.cars.some(c => Math.hypot(c.x - s.x, c.z - s.z) < 55))) o.gone++;
      // it goes: every car on its way there must still be able to stop, 1.5 s after it is seen and at 8 m/s2
      if (q.go && q.go !== w.go) { o.go++; for (const c of r.cars) { const g = ((q.go.a - c.q.s) % L + L) % L, v = c.speed; if (!c.finished && v > 3 && g < L - q.go.w && g < v * 1.5 + v * v / 16) o.late++; } }
      was.set(q, { on: q.on, go: q.go }); }
  }
  o.t = r.cars.map(c => c.finished ? Math.round(c.finishTime) : 0); o.st = A.map(a => Math.round(a.st)); o.mx = A.map(a => Math.round(a.mx)); o.re = A.map(a => a.re.length); o.same = Math.max(...A.map(a => a.same));
  return o;
}

if (process.send) {
  const { loadCore } = require(path.join(ROOT, 'tests/lib/core.js')), { DT, seeded } = require(path.join(ROOT, 'tests/lib/sim.js'));
  const C = loadCore(), T = new C.Track(C.TRACKS.find(t => t.id === 'zurich'));
  process.on('message', (seed) => { if (seed === null) process.exit(0); process.send(drive(seed, C, T, DT, seeded)); });
} else {
  const left = process.argv[2] ? process.argv[2].split(',') : SEEDS.slice(), all = left.length, out = [];
  let bad = 0, n = 0; const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
  const done = () => {
    out.sort((a, b) => parseInt(a.seed) - parseInt(b.seed) || String(a.seed).length - String(b.seed).length); for (const o of out) console.log(`     seed ${o.seed}: finish ${o.t.map(x => x || 'none').join('/')} s, standing ${o.st.join('/')} s (longest ${o.mx.join('/')}), put back ${o.re.join('/')} (one place ${o.same}), trams across ${o.go}x, one held up for ${Math.round(o.tram)} s`);
    const top = f => { let m = out[0]; for (const o of out) if (f(o) > f(m)) m = o; return `most ${Math.round(f(m))}, seed ${m.seed}`; }, sum = f => out.reduce((a, o) => a + f(o), 0), big = a => Math.max(...a);
    const avg = sum(o => o.st.reduce((a, b) => a + b, 0)) / sum(o => o.st.length);
    check('every seed driven', out.length === all, `${out.length} of ${all}`); if (!out.length) return end();
    check('everyone finishes', out.every(o => o.t.every(x => x > 0)), out.filter(o => !o.t.every(x => x > 0)).map(o => 'seed ' + o.seed).join(', '));
    check('nobody stands for more than 60 s in all, nor 30 s at once', out.every(o => big(o.st) <= 60 && big(o.mx) <= 30), top(o => big(o.st)) + ' s; at once ' + top(o => big(o.mx)) + ' s');
    check('on average a car stands for less than 15 s of a race', avg < 15, avg.toFixed(1) + ' s');
    check('nobody is put back more than 10 times, nor 4 times at one place within a minute', out.every(o => big(o.re) <= 10 && o.same < 4), top(o => big(o.re)) + '; at one place ' + top(o => o.same));
    check('no tram goes out of sight before a car\'s eyes, none is held up for more than 2 min', sum(o => o.gone) === 0 && out.every(o => o.tram <= 120), top(o => o.tram) + ' s');
    check('no tram goes across the road before a car that can not stop any more', sum(o => o.late) === 0, sum(o => o.late) + ' of ' + sum(o => o.go));
    check('the trams get across the road (at least 20 times in every race)', out.every(o => o.go >= 20), 'least ' + Math.min(...out.map(o => o.go)));
    check('after a rescue the distance is the place on the road', out.every(o => o.off < 5), top(o => o.off) + ' m');
    check('the race ends at the finish line', out.every(o => o.end < 5), top(o => o.end) + ' m off');
    check('nobody is put back into a tram, nor near one into a car or the traffic', sum(o => o.hit) === 0, sum(o => o.hit) + ' of ' + sum(o => o.re.reduce((a, b) => a + b, 0)));
    end();
  };
  const end = () => { console.log(bad ? `\n${bad} of ${n} failed` : `\nall ${n} passed`); process.exit(bad ? 1 : 0); };
  let live = Math.min(4, Math.max(2, require('os').cpus().length), left.length);
  for (let k = live; k > 0; k--) {
    const p = fork(__filename, [], { env: process.env }), next = () => p.send(left.length ? left.shift() : null);
    p.on('message', (o) => { out.push(o); next(); }); p.on('exit', () => { if (--live === 0) done(); }); next();
  }
}
