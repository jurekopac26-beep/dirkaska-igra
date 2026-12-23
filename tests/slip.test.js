// The slipstream (Race opts.slip) and DRS at Suzuka (Core only, no browser). In the wake of a car ahead (3-25 m behind it along the road,
// within 1.2 m of its line, both at speed, not in the pit lane) a car has less air drag (c.tow 0..1, up to a quarter less, built up and died
// away over a second), so it is quicker down a straight than one alone. The AI holds the wake on a straight and pulls out of it in time for the braking: with the slipstream
// the rivals pass each other more often (the Red Bull Ring, its long climbs). Off (the default), in a time trial: no tow on any car, the
// race as before (the golden references). Suzuka: one DRS zone, down the start / finish straight (its corners by their names).
//   node tests/slip.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const track = (id) => new C.Track(C.TRACKS.find(d => d.id === id));
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x));

// 1. off by default, none in a time trial; on: every car with it
{
  const T = track('rbring');
  const off = new C.Race(T, { numAI: 3, playerGrid: 4, laps: 2, phys: 'cs', seed: 3 });
  const on = new C.Race(T, { numAI: 3, playerGrid: 4, laps: 2, phys: 'cs', seed: 3, slip: true });
  const tt = new C.Race(track('pikes'), { numAI: 0, playerGrid: 1, laps: 1, phys: 'cs', seed: 3, slip: true });
  check('off (the default) and in a time trial: no tow on any car; on: every car with it (none on the grid)',
    !off.slip && off.cars.every(c => c.tow === undefined) && !tt.slip && tt.cars.every(c => c.tow === undefined) && !!on.slip && on.cars.length === 4 && on.cars.every(c => c.tow === 0), '');
}

// 2. the wake: 8 m behind a car on a straight, in its line, both at 150 km/h: a strong tow; 2 m to the side, 30 m behind, slow, in the pit
// lane: none; the car ahead itself: none (the user, 4. 11. 2026: »avto dobi pospešek, ko je med gužvo avtomobilov«: the wake was 2.4 m wide and
// 40 m long, at once). It builds up over a second as the car gets into it and dies away the same way out of it
{
  const T = track('rbring');
  Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 1, playerGrid: 2, laps: 2, phys: 'cs', seed: 3, slip: true });
  r.start();
  while (r.state !== 'racing') r.step(DT);
  const P = r.player, A = r.cars.find(c => !c.isPlayer), s0 = T.startS + 400;
  const put = (c, s, d, v) => { const i = T.idx(s); c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]); c.vx = Math.cos(T.hd[i]) * v; c.vz = Math.sin(T.hd[i]) * v; c.q = T.query(c.x, c.z, i, c.q); };
  const tow = (sP, dP, vP, pit) => { put(A, s0, 0, 42); put(P, sP, dP, vP); P.inPit = !!pit; r._tow(); const t = { me: P.tow, ahead: A.tow }; P.inPit = false; return t; };
  const near = tow(s0 - 8, 0, 42), side = tow(s0 - 8, 2, 42), far = tow(s0 - 30, 0, 42), slow = tow(s0 - 8, 0, 12), pit = tow(s0 - 8, 0, 42, true);
  check('the wake: 8 m behind in its line a strong tow, the car ahead none; 2 m aside, 30 m back, slow or in the pit lane: none',
    near.me > 0.6 && near.ahead === 0 && side.me === 0 && far.me === 0 && slow.me === 0 && pit.me === 0,
    `8 m behind ${f2(near.me)} (ahead ${f2(near.ahead)}), aside ${f2(side.me)}, 30 m ${f2(far.me)}, slow ${f2(slow.me)}, pit lane ${f2(pit.me)}`);
  // step by step (r._tow(DT)): into the wake from none, then 3 m aside out of it
  put(A, s0, 0, 42); put(P, s0 - 8, 0, 42); P.tow = 0;
  const up = [], at = [0.25, 1, 2].map(t => Math.round(t / DT));
  for (let k = 1; k <= at[2]; k++) { r._tow(DT); if (at.includes(k)) up.push(P.tow / near.me); }
  put(P, s0 - 8, 3, 42); for (let k = 0; k < Math.round(1 / DT); k++) r._tow(DT);
  const down = P.tow / near.me;
  check('the wake builds up over a second (a quarter of it after 0.25 s, most of it after 2 s) and dies away the same way out of it',
    up[0] > 0.1 && up[0] < 0.4 && up[1] > 0.5 && up[1] < 0.8 && up[2] > 0.8 && up[2] <= 1 + 1e-9 && down > 0 && down < 0.5 * up[2],
    `of the full wake: ${up.map(f2).join(', ')} after 0.25, 1 and 2 s; a second out of it ${f2(down)}`);
}

// 3. down a straight (a flat plane, flat out from 150 km/h for 12 s): in a full tow the car is quicker, by the air drag it saves
{
  const surf = 0, plane = { hasElev: false, def: {}, open: false,
    query(x, z, h, o) { o = o || {}; Object.assign(o, { i: 0, a: 0, s: x, d: z, tx: 1, tz: 0, nx: 0, nz: 1, x, z, bl: 1e9, br: 1e9 }); return o; },
    surface() { return surf; } };
  const run = (tow) => {
    const M = C.MODELS[0], c = new C.Car(M, { isPlayer: true, phys: 'cs', assist: 2 });
    c.place(0, 0, 0); c.locked = false; c.q = { i: 0, s: 0, d: 0, tx: 1, tz: 0, nx: 0, nz: 1 }; c.vx = 42; c.gear = M.gears.length - 1;
    for (let t = 0; t < 12; t += DT) { c.inThr = 1; c.inBrk = 0; c.inSteer = 0; c.tow = tow; c.step(DT, plane); }
    return c.speed * 3.6;
  };
  const alone = run(0), towed = run(1);
  check('down a straight: in a full tow faster than alone (a quarter less air drag: some 10 % more top speed)', towed > alone + 8 && towed < alone * 1.15,
    `after 12 s flat out ${f2(alone)} km/h alone, ${f2(towed)} km/h in the tow`);
}

// 4. the AI: with the slipstream the rivals pass each other more often (8 of them, 3 laps of rbring, Styria), all to the line, the winner no
// slower. 32 races and at least 1.1 times as often: how many passes a race has is mostly chance (10 a race, give or take 4). Measured 22. 12.
// 2026, seeds 1-32: 331 passes without the slipstream and 407 with it (1.23 times; before the ~100 knocks a car lasts 310 and 348,
// 1.12). The check had 1.3 times in four races before: drawn from these 32, four races met that only in 39 % of the draws (before the ~100: 29 %),
// and in 14 % with no effect of the slipstream at all; 32 races meet 1.1 times in 93 % of the draws, and in 13 % with no effect
{
  const T = track('rbring'), stat = (slip) => {
    let passes = 0, fin = 0, all = 0; const win = [];
    for (let sd = 1; sd <= 32; sd++) {
      Math.random = seeded(sd * 31);
      const r = new C.Race(T, { numAI: 8, noPlayer: true, laps: 3, assist: 2, phys: 'cs', seed: sd, difficulty: 1, slip });
      r.start();
      let t = 0, prev = null;
      while (t < 400 && !r.cars.every(c => c.finished)) {
        r.step(DT); t += DT;
        if (r.state !== 'racing' || t < 20 || Math.floor(t * 4) === Math.floor((t - DT) * 4)) continue;
        const o = r.cars.map(c => c.dist);
        if (prev) for (let i = 0; i < o.length; i++) for (let j = 0; j < o.length; j++) if (i !== j && prev[i] < prev[j] && o[i] > o[j] && !r.cars[i].inPit && !r.cars[j].inPit && !r.cars[i].finished && !r.cars[j].finished) passes++;
        prev = o;
      }
      for (const c of r.cars) { all++; if (c.finished) fin++; }
      win.push(Math.min(...r.cars.filter(c => c.finished).map(c => c.finishTime)));
    }
    return { passes, fin, all, win };
  };
  const off = stat(false), on = stat(true);
  const slower = on.win.map((w, i) => w - off.win[i]);
  check('the AI: with the slipstream the rivals pass each other more often (1.1 times or more in 32 races), all to the line, the winner no slower',
    on.passes >= 1.1 * off.passes && off.passes > 160 && on.fin === on.all && off.fin === off.all && slower.length === 32 && slower.every(x => x <= 0.5),
    `passes ${off.passes} without, ${on.passes} with; finished ${on.fin}/${on.all}; the winner at most ${f2(Math.max(...slower))} s slower with it`);
}

// 5. Suzuka: one DRS zone down the start / finish straight (detection before the last chicane, open from after the Final Curve to the braking
// for the First Curve); in a race the flap opens there for a car within a second of another (from the second lap on)
{
  const d = C.TRACKS.find(x => x.id === 'suzuka'), T = new C.Track(d), L = T.len;
  const at = (name) => { const e = d.names.find(x => x[0] === name); return ((T.nearestIdx(e[1], e[2]) * T.ds - T.startS) % L + L) % L; };
  const Z = T.drs && T.drs[0];
  check('Suzuka: one DRS zone, detected before the last chicane, open after the Final Curve, closed before the First Curve',
    !!Z && T.drs.length === 1 && Z.det < at('Šikana') && Z.det > at('130R') && Z.act > at('Zadnji ovinek') && Z.end < at('Prvi ovinek') && Z.end > 200,
    Z ? `detection ${f2(Z.det)} m, open ${f2(Z.act)} m, closed ${f2(Z.end)} m (chicane ${f2(at('Šikana'))}, Final Curve ${f2(at('Zadnji ovinek'))}, First Curve ${f2(at('Prvi ovinek'))}; the lap ${f2(L)} m)` : 'none');
  Math.random = seeded(7);
  const r = new C.Race(T, { numAI: 12, playerGrid: 7, laps: 2, playerModel: C.MODELS[0], assist: 2, phys: 'cs', seed: 7, difficulty: 1, slip: true });
  r.start();
  const P = r.player, opened = new Set(); let t = 0;
  while (t < 400 && !r.cars.every(c => c.finished)) { C.aiControl(P, r, DT); r.step(DT); t += DT; P.hitCar = P.hitWall = 0; for (const c of r.cars) if (c.drs) opened.add(c.name); }
  check('a race at Suzuka: the flap opens down the straight for cars close behind another', opened.size >= 2, `${opened.size} cars opened it: ${[...opened].join(', ')}`);
}

// 6. only flat out (opts.slip 2; the user, 24. 11. 2026, table #382, comment 7122047800): the wake works only with the throttle all the
// way down and off the brake, for every car by its own throttle; lifted or braking in the wake: the tow dies away over a second as out
// of it, back on the throttle it builds up again. opts.slip true or 1: as before, whatever the pedals
{
  const T = track('rbring'), s0 = T.startS + 400;
  const mk = (slip) => { Math.random = seeded(3); const r = new C.Race(T, { numAI: 1, playerGrid: 2, laps: 2, phys: 'cs', seed: 3, slip }); r.start(); while (r.state !== 'racing') r.step(DT); return r; };
  const put = (c, s, d, v) => { const i = T.idx(s); c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i]); c.vx = Math.cos(T.hd[i]) * v; c.vz = Math.sin(T.hd[i]) * v; c.q = T.query(c.x, c.z, i, c.q); };
  const at = (r, c, thr, brk) => { const A = r.cars.find(o => o !== c); put(A, s0, 0, 42); put(c, s0 - 8, 0, 42); c.inThr = thr; c.inBrk = brk; r._tow(); return c.tow; };
  const r2 = mk(2), r1 = mk(1), P = r2.player, A = r2.cars.find(c => !c.isPlayer);
  const full = at(r2, P, 1, 0), lift = at(r2, P, 0, 0), part = at(r2, P, 0.6, 0), brake = at(r2, P, 0, 1), both = at(r2, P, 1, 0.5);
  const aiFull = at(r2, A, 1, 0), aiLift = at(r2, A, 0.5, 0), on = [at(r1, r1.player, 1, 0), at(r1, r1.player, 0, 0), at(r1, r1.player, 0, 1)];
  check('only flat out: a strong tow with the throttle all the way down; lifted, on part throttle, braking, on both pedals: none; a rival the same, by its own throttle',
    !!r2.slip && r2.slip.full && full > 0.6 && lift === 0 && part === 0 && brake === 0 && both === 0 && aiFull > 0.6 && aiLift === 0,
    `flat out ${f2(full)}, lifted ${f2(lift)}, 60 % ${f2(part)}, braking ${f2(brake)}, both ${f2(both)}; a rival flat out ${f2(aiFull)}, on half throttle ${f2(aiLift)}`);
  check('on (opts.slip 1 or true): the tow whatever the pedals, as before', !r1.slip.full && on.every(x => Math.abs(x - full) < 1e-9), on.map(f2).join(', '));
  put(A, s0, 0, 42); put(P, s0 - 8, 0, 42); P.inThr = 1; P.inBrk = 0; P.tow = 0;
  const N = Math.round(2 / DT), q = Math.round(0.25 / DT); let up = 0, dn = 0, back = 0;
  for (let k = 0; k < N; k++) r2._tow(DT); up = P.tow / full;
  P.inThr = 0; for (let k = 0; k < q; k++) r2._tow(DT); dn = P.tow / full;
  P.inThr = 1; for (let k = 0; k < q; k++) r2._tow(DT); back = P.tow / full;
  check('only flat out: the tow built up over a second, a lift takes it away step by step (most of it still there after 0.25 s), back on the throttle it builds again',
    up > 0.8 && dn > 0.5 * up && dn < 0.9 * up && back > dn && back < up, `of the full wake: ${f2(up)} after 2 s, ${f2(dn)} 0.25 s into a lift, ${f2(back)} 0.25 s back on the throttle`);
}

// 7. the default as it was (the choice of 6. 12. 2026, card zavetrje-0612: the third choice is one more in Nastavitve, the default stays):
// the game's default is 1 (Vklop), the game hands the race true for it and 2 only for the third choice; a race with opts.slip 1 is the
// race with opts.slip true step for step, bit for bit (no car flat out or not: the pedals are not looked at), only opts.slip 2 differs
{
  const fs = require('fs'), path = require('path'), rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const game = rd('js/game.js'), html = rd('index.html'), lang = rd('js/lang.js');
  const seg = (html.match(/data-set="slip">(.*?)<\/div>/) || [])[1] || '', btn = [...seg.matchAll(/<button data-v="(\d)">([^<]*)<\/button>/g)].map(m => m[1] + ' ' + m[2]);
  check('Nastavitve: Zavetrje with Izklop / Vklop / Samo s polnim plinom, the default Vklop (1); the game gives the race true for it, 2 only for the third; the words in js/lang.js',
    /const DEF = \{[^\n]*\bslip: 1,/.test(game) && game.includes('slip: !solo && (+S.slip === 2 ? 2 : !!S.slip)') && btn.join('|') === '0 Izklop|1 Vklop|2 Samo s polnim plinom' && lang.includes("'Samo s polnim plinom': 'Full throttle only'"),
    btn.join(' | '));
  const T = track('rbring'), H = require('crypto');
  const run = (slip) => {
    Math.random = seeded(5 * 31);
    const r = new C.Race(T, { numAI: 8, noPlayer: true, laps: 3, assist: 2, phys: 'cs', seed: 5, difficulty: 1, slip }), h = H.createHash('sha256'), b = Buffer.alloc(8 * 7);
    r.start();
    for (let t = 0; t < 60; t += DT) { r.step(DT); for (const c of r.cars) { [c.x, c.z, c.vx, c.vz, c.hd, c.tow || 0, c.dist].forEach((v, i) => b.writeDoubleLE(+v || 0, i * 8)); h.update(b); } }
    return { h: h.digest('hex').slice(0, 16), full: !!(r.slip && r.slip.full) };
  };
  const a = run(true), b1 = run(1), b2 = run(2);
  check('the default as before: 60 s of a race of 8 with opts.slip 1 the same as with true, bit for bit; only flat out (2) another race',
    a.h === b1.h && !a.full && !b1.full && b2.full && b2.h !== a.h, `true ${a.h}, 1 ${b1.h}, 2 ${b2.h}`);
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
