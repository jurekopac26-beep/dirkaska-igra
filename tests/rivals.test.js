// The rivals' characters (Race opts.chars; Core only, no browser): every AI driver has its own (aggressive or careful, cool or nervous),
// the same in every race; the player's standing rival (opts.rival) a touch quicker. In whole races on autopilot: a careful driver waits
// behind for room to pass (hardly ever alongside in a corner), an aggressive one goes for it there too; an aggressive one with a car close
// behind covers the inside before a braking zone, a careful one never; the pressure of a car close behind makes a driver get a braking
// zone wrong now and then (the nervous ones more), only under pressure; a duel with the player (within 25 m for 15 s) and its end; all
// to the line, the race as quick as without the characters. Off (the default): none of it (the golden references hold the rest).
// Super težka: its rivals' own line (Track.fastLine) bends less than the racing line within the same limits; much quicker than težka on a
// circuit, a little up a hill (on no climb slower), the cars whole; on a road with a drop as težka, over the edge no more often; in traffic
// the speeds of the ordinary line wherever the traffic decides where it drives.
//   node tests/rivals.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DRUGA } = require('./lib/proga.js');   // a circuit as wide as Jezero was: on a narrower one even the careful drivers end up alongside
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const track = (id) => new C.Track(C.TRACKS.find(d => d.id === id));
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x));
const mk = (T, o) => { Math.random = seeded(o.rs || 11); const r = new C.Race(T, Object.assign({ numAI: 12, playerGrid: 7, laps: 3, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 5, difficulty: 1, damage: 1 }, o)); r.start(); return r; };
// a race to the end, the player on autopilot: per car the time alongside another in a corner, the defences, the mistakes (with the pressure
// then), the duel events
function run(r, sec) {
  const T = r.track, st = new Map(), ev = []; let t = 0;
  for (const c of r.cars) st.set(c, { cornerPass: 0, corner: 0, def: 0, mist: 0, pressAt: [] });
  while (t < sec && !r.cars.every(c => c.finished)) {
    C.aiControl(r.player, r, DT); r.step(DT); t += DT;
    for (const c of r.cars) {
      const s = st.get(c), ch = c.chr; if (!ch || r.state !== 'racing' || c.finished) continue;
      const vp = r.vprof, corner = vp[T.idx(c.q.s + 40)] < c.vl - 3;
      if (corner) { s.corner += DT; if (c.passing) s.cornerPass += DT; }
      if (ch.defT > 2.3 && !s.inDef) s.def++; s.inDef = ch.defT > 2.3;
    }
    if (r.chr) for (const e of r.chr.q.splice(0)) { ev.push({ k: e.k, c: e.c, t }); if (e.k === 'mistake') st.get(e.c).mist++; }   // (as the game takes them)
  }
  return { t, st, ev };
}

// 1. off: nothing; on: each driver its own character, the same in every race; the standing rival
{
  const T = track(DRUGA), off = mk(T, {}), a = mk(T, { chars: true }), b = mk(T, { chars: true, playerGrid: 13, aiOrder: [5, 2, 9, 0, 11, 1, 7, 3, 10, 4, 8, 6], rival: 2 });
  check('off (the default): no characters, no events', !off.chr && off.cars.every(c => !c.chr), '');
  const byName = (r) => Object.fromEntries(r.cars.filter(c => c.chr).map(c => [c.name, c.chr.agg + '/' + c.chr.err]));
  const A = byName(a), B = byName(b), names = Object.keys(A);
  check('on: every rival its own character (aggressive or careful, cool or nervous), the same driver the same in another race; the player none', names.length === 12 && names.every(k => A[k] === B[k]) && !a.player.chr && new Set(Object.values(A)).size >= 10 && a.cars.some(c => c.chr && c.chr.agg >= 0.8) && a.cars.some(c => c.chr && c.chr.agg <= 0.3),
    names.slice(0, 6).map(k => k + ' ' + A[k]).join(', '));
  const rv = b.cars.find(c => c.chr && c.chr.rival), same = a.cars.find(c => c.name === (rv && rv.name));
  check('the standing rival (opts.rival): that driver marked, a touch quicker than in a race without it', rv && rv.name === C.DRIVER_NAMES[2] && b.cars.filter(c => c.chr && c.chr.rival).length === 1 && Math.abs(rv.skill - same.skill - 0.012) < 1e-9, rv && rv.name);
}

// 2. whole races: passing, defending, mistakes, duels
{
  const T = track(DRUGA), R = [];
  for (const rs of [11, 23, 37]) { const r = mk(T, { chars: true, rs, difficulty: 2 }); R.push({ r, o: run(r, 500) }); }
  const cars = R.flatMap(x => x.r.cars.filter(c => c.chr).map(c => ({ c, s: x.o.st.get(c) })));
  const share = (f) => { const L = cars.filter(f); const a = L.reduce((q, x) => q + x.s.cornerPass, 0), b = L.reduce((q, x) => q + x.s.corner, 0); return b ? a / b : 0; };
  const careful = share(x => x.c.chr.agg < 0.4), aggr = share(x => x.c.chr.agg >= 0.7);
  check('passing: the careful drivers seldom go alongside into a corner (only when much quicker), the aggressive ones three times as often', aggr > careful * 3 && careful < 0.08, `alongside in the corners: careful ${f2(careful * 100)} %, aggressive ${f2(aggr * 100)} % of the time`);
  const defA = cars.filter(x => x.c.chr.agg >= 0.5).reduce((q, x) => q + x.s.def, 0), defC = cars.filter(x => x.c.chr.agg < 0.5).reduce((q, x) => q + x.s.def, 0);
  check('defending: with a car close behind before a braking zone the aggressive ones cover the inside, the careful ones hardly ever (in a duel with the player)', defA >= 5 && defC * 10 <= defA, `covered the inside ${defA} times (aggressive), ${defC} (careful)`);
  // the mistakes in 24 races, 4 to 9 a race (over the three races above it was at most 24, 8 a race: hardly more than the mean, and the number is
  // mostly chance). Measured 22. 12. 2026 in 120 races: 7.1 a race, give or take 2.2 (before the ~100 knocks a car lasts 7.9): three races met
  // the old limit in 76 % of the draws (before 58 %), 24 races meet this one in 99 %; with 1.4 times the mistakes 6 % (the old one 14 %)
  const M = R.map(x => x.o.ev); for (let rs = 41; rs <= 61; rs++) M.push(run(mk(T, { chars: true, rs, difficulty: 2 }), 500).ev);
  const mis = M.flatMap(ev => ev.filter(e => e.k === 'mistake')), nerv = mis.filter(e => e.c.chr.err >= 0.5).length, cool = mis.filter(e => e.c.chr.err < 0.25).length, per = mis.length / M.length;
  check('mistakes under pressure: now and then (a few a race) a driver with someone right behind gets a braking zone wrong, the nervous ones more than the cool ones', M.length === 24 && per >= 4 && per <= 9 && nerv > 1.5 * cool, `${f2(per)} mistakes a race in ${M.length} races: ${nerv} by the nervous, ${cool} by the cool`);
  const du = R.flatMap(x => x.o.ev.filter(e => e.k === 'duel')), de = R.flatMap(x => x.o.ev.filter(e => e.k === 'duelEnd'));
  check('a duel with the player (within 25 m for 15 s, not in the start\'s crowd) and its end, each duel ended once', du.length >= 1 && de.length === du.length && du.every(e => e.t > 40), `${du.length} duels (${du.map(e => e.c.name + ' at ' + f2(e.t) + ' s').join(', ')}), ${de.length} ended`);
  check('all to the line in every race', R.every(x => x.r.cars.every(c => c.finished)), R.map(x => f2(x.o.t) + ' s').join(', '));
  // the pace: the same as without the characters (the winner within 2 %)
  const r0 = mk(T, { rs: 11, difficulty: 2 }), o0 = run(r0, 500), w = (r) => Math.min(...r.cars.map(c => c.finishTime || Infinity));
  check('the race as quick as without the characters (the winner within 2 %)', Math.abs(w(R[0].r) / w(r0) - 1) < 0.02, `${f2(w(R[0].r))} s vs ${f2(w(r0))} s`);
}

// 3. super težka in a field of drift coupés (ŠAKAL D, the liveliest tail of all): no slower than on težka and no more off the road, on a circuit (Spa, 1 lap)
{
  const T = track('spa'), M = C.MODELS.find(m => m.id === 'sakal'), S = [51, 52, 53, 54], res = {};
  for (const d of [2, 3]) {
    const o = res[d] = { win: 0, off: 0, fin: 0 };
    for (const s of S) {
      const r = mk(T, { rs: 100 + s, seed: s, numAI: 9, playerGrid: 10, laps: 1, playerModel: M, difficulty: d, damage: 2, chars: true }), A = r.cars.filter(c => !c.isPlayer), out = new Map();
      for (let t = 0; t < 260 && !A.every(c => c.finished); t += DT) {
        C.aiControl(r.player, r, DT); r.step(DT);
        for (const c of A) if (!c.finished && Math.abs(c.q.d) > T.wAt(c.q.i) + 0.2) { const k = (out.get(c) || 0) + DT; out.set(c, k); if (k < 10) o.off += DT; }   // (a car's first 10 s off the road: one stuck there counts no more)
      }
      const F = A.filter(c => c.finished).map(c => c.finishTime); o.win += Math.min(...F) / S.length; o.fin += F.length;
    }
  }
  const h = res[2], u = res[3], tx = (o) => `${f2(o.win)} s, off the road ${f2(o.off)} s, ${o.fin} in`;
  check('super težka, a field of drift coupés: the winner quicker than on težka, no more off the road, as many to the line', u.win < h.win && u.off <= h.off + 20 && u.fin >= h.fin - 1, `težka ${tx(h)}; super težka ${tx(u)}`);
}

// 4. super težka's line and its pace (docs/ai-po-tvoji-liniji.md, »Super težka«): a circuit (Silkeborg) and a climb (Medeu), one lap, 8 cars
{
  // the bending of a line along the track: the sum of its curvature squared and its tightest bend (1/m), over 8 samples
  const bend = (T, rl) => {
    const x = (j) => T.px[j] + T.nx[j] * rl[j], z = (j) => T.pz[j] + T.nz[j] * rl[j]; let sum = 0, max = 0;
    for (let i = 8; i < T.N - 8; i++) {
      const a = i - 4, b = i + 4, u = x(i) - x(a), v = z(i) - z(a), p = x(b) - x(a), q = z(b) - z(a), k = 2 * (u * q - v * p) / Math.max(1e-6, Math.hypot(u, v) * Math.hypot(x(b) - x(i), z(b) - z(i)) * Math.hypot(p, q));
      sum += k * k; max = Math.max(max, Math.abs(k));
    }
    return { sum, max };
  };
  const field = (T, d, phys) => {   // (the rivals alone: their times to the line, the quickest first, and the worst damage)
    const r = mk(T, { numAI: 7, playerGrid: 8, laps: 1, difficulty: d, damage: 2, chars: true, noPlayer: true, phys }), A = r.cars.filter(c => !c.isPlayer), at = new Map();
    for (let t = 0; t < 300 && at.size < A.length; t += DT) { r.step(DT); for (const c of A) if (!at.has(c) && (c.finished || T.open && c.q.s >= T.finishS - 1)) at.set(c, c.finishTime || r.time); }
    return { r, A, t: [...at.values()].sort((a, b) => a - b), dmg: Math.max(...A.map(c => c.damage || 0)) };
  };
  for (const id of ['silkeborg', 'medeu']) {
    const T = track(id), rl = Float32Array.from(T.rl), rk = Float32Array.from(T.rk), F = T.fastLine(1), a = bend(T, T.rl), b = bend(T, F.rl);
    let out = 0; for (let i = 0; i < T.N; i++) out = Math.max(out, Math.abs(F.rl[i]) - (T.wAt(i) - 1.7));
    check(`${id}: super težka's line bends less than the racing line (which stays as it was), within the same limits`,
      b.sum < a.sum * 0.75 && b.max < a.max && out < 1e-4 && T.fastLine(1) === F && rl.every((v, i) => v === T.rl[i]) && rk.every((v, i) => v === T.rk[i]),
      `bending ${a.sum.toFixed(3)} -> ${b.sum.toFixed(3)}, the tightest ${a.max.toFixed(3)} -> ${b.max.toFixed(3)} 1/m, over the limit ${out.toFixed(3)} m`);
    for (const phys of ['cs', 'nova']) {
      const h = field(T, 2, phys), u = field(T, 3, phys), g = [0, 2].map(k => 100 * (1 - u.t[k] / h.t[k])), up = id === 'medeu';
      check(`${id} (${phys}): super težka's rivals ${up ? 'up a hill only a little' : 'much'} quicker than težka's (the winner, the third), all to the line, the cars whole`,
        u.t.length === 7 && h.t.length === 7 && g.every(x => up ? x > 0.3 && x < 5 : x > 5) && u.dmg < 0.2 && u.A.every(c => c.uRl === u.r.fast.rl) && !h.r.fast && h.A.every(c => !c.uRl),
        `${f2(h.t[0])} -> ${f2(u.t[0])} s (${f2(g[0])} %), the third ${f2(h.t[2])} -> ${f2(u.t[2])} s (${f2(g[1])} %), damage ${h.dmg.toFixed(3)} -> ${u.dmg.toFixed(3)}`);
    }
  }
  // on a climb with little braking a line of longer way wins nothing back: the share of it a climb gets must not make super težka slower than težka (Hafit, Koli, Ujarras)
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  for (const id of ['hafit', 'koli', 'ujarras']) {
    const T = track(id);
    for (const phys of ['cs', 'nova']) {
      const h = field(T, 2, phys), u = field(T, 3, phys), g = [[h.t[0], u.t[0]], [h.t[2], u.t[2]], [mean(h.t), mean(u.t)]].map(([a, b]) => 100 * (1 - b / a));
      check(`${id} (${phys}): up the hill super težka's rivals no slower than težka's (the winner, the third, all seven), the cars whole`,
        u.t.length === 7 && h.t.length === 7 && g.every(x => x > 0 && x < 5) && u.dmg < 0.2, `quicker by ${g.map(f2).join(', ')} %; the winner ${f2(h.t[0])} -> ${f2(u.t[0])} s, damage ${u.dmg.toFixed(3)}`);
    }
  }
}

// 4b. a road with a drop (def.drops: Killarney): the outside of a bend is the edge a car falls over, so there super težka drives the ordinary line with the ordinary braking,
// as težka: the rivals alone with four player's cars (their fields), two races each
{
  const T = track('killar'), F = new Map([2, 3].map(d => [d, { n: [], fin: 0, own: 0 }]));
  for (const id of ['lm', 'bizon', 'formula', 'ris']) for (const d of [2, 3]) {
    const o = F.get(d); let falls = 0;
    for (const s of [1, 2]) {
      const r = mk(T, { rs: s, seed: s, numAI: 8, playerGrid: 9, laps: 1, playerModel: C.MODELS.find(m => m.id === id), difficulty: d, damage: 2, chars: true, noPlayer: true }), A = r.cars.filter(c => !c.isPlayer), at = new Set();
      for (let t = 0; t < 300 && at.size < A.length; t += DT) { r.step(DT); for (const c of A) if (c.finished || c.q.s >= T.finishS - 1) at.add(c); }
      falls += A.reduce((a, c) => a + (c.falls || 0), 0); o.fin += at.size; if (r.fast || A.some(c => c.uRl)) o.own++;
    }
    o.n.push(falls);
  }
  const h = F.get(2), u = F.get(3), sum = (a) => a.reduce((s, x) => s + x, 0);
  check('killar: beside a drop super težka on the ordinary line, over the edge no more often than težka (lm, bizon, formula, ris), all to the line', u.own === 0 && sum(u.n) <= sum(h.n) + 3 && u.n.every((x, i) => x <= h.n[i] + 2) && u.fin === 64 && h.fin === 64,
    `falls težka ${h.n.join('/')}, super težka ${u.n.join('/')}; to the line ${h.fin} and ${u.fin} of 64`);
}

// 5. super težka in traffic (the mode »Promet«: one rival): the speeds of its own line hold on that line only. While the traffic leaves it a corridor to keep to or a car to
// follow, it drives no faster than along the ordinary racing line, about as on težka (Koror, the road empty and the corridor given by hand: without it, then with it)
{
  const T = track('koror'), race = (d, traffic) => mk(T, { numAI: 1, playerGrid: 2, laps: 1, difficulty: d, damage: 2, traffic }), ai = (r) => r.cars.find(c => !c.isPlayer);
  const drive = (d, held) => {   // (from 200 m on: how long well over the ordinary line's speed)
    const r = race(d, true), c = ai(r); let over = 0; r.tf.veh.length = 0; r.tf.step = () => {};
    r.tf.aiPlan = (_c, _v, out) => Object.assign(out, { lo: held ? -60 : -1e9, hi: held ? 60 : 1e9, fol: null, edge: 0 });
    for (let t = 0; t < 150 && !c.finished; t += DT) { r.step(DT); if (!c.finished && c.q.s > 200 && c.vl > 1.1 * r.vprof[c.q.i]) over += DT; }
    return { t: c.finishTime, over, dmg: c.damage || 0 };
  };
  const a = race(3, true), b = race(2, true), e = race(3, false), h = drive(2, true), F = drive(3, false), B = drive(3, true), tx = (o) => `${f2(o.t)} s (${f2(o.over)} s well over the ordinary line's speed)`;
  check('koror: the ordinary line\'s speeds at hand on super težka with traffic only', ai(a).vp0 === a.vprof && ai(a).vprof !== a.vprof && !ai(b).vp0 && !ai(e).vp0);
  check('koror: held to a corridor by the traffic super težka\'s rival is about as quick as težka\'s, on the open road much quicker', F.t < h.t * 0.95 && F.over > 10 && B.t > h.t * 0.98 && B.over < h.over + 3 && F.dmg < 0.05 && B.dmg < 0.05,
    `težka ${tx(h)}; super težka held ${tx(B)}, free ${tx(F)}`);
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
