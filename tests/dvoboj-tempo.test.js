// The duel's rival fights to the finish (K1664; Core BOJ, Race opts.boj; js/game.js gives it to a race with one rival: the career's duels and
// the race in the traffic). Monaco (one lap) and Mã Pí Lèng, with the traffic and without it, on lahka, srednja and težka: behind a quick
// player (the autopilot in an upgraded car) the rival crosses the line within a few seconds, much nearer than without the option, without
// more damage; on lahka a slow player still has the rival beside it at the finish. Super težka, a field of rivals and every race without the option stay as they were.
//   node tests/dvoboj-tempo.test.js [--tabela] [--only=monaco,1]   (--tabela: only the table of docs/dvoboj-tempo.md; --only: a track, 1 with the traffic, 0 without)
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');
const { DT, seeded, withRandom } = require('./lib/sim.js');

const C = loadCore();
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const UPG = { motor: 3, gume: 3, zavore: 3, aero: 3 };
const QUICK = { monaco: ['formula', 0.92], mapileng: ['rally', 1.1], rbring: ['rally', 1.05] }, QUICK0 = ['rally', 1.05];   // (the player's car and pace: in the traffic about the user's times, 92 s and 86 s)
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const tracks = {};
const opts = (o) => Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS.find(m => m.id === 'rally'), assist: 2, phys: 'cs', damage: 2, chars: true, slip: true, flags: true, tt: false }, o);

function duel(tid, tf, diff, boj, seed, model, pace, upg) {
  return withRandom(3, () => {
    const T = tracks[tid] || (tracks[tid] = new C.Track(C.TRACKS.find(d => d.id === tid)));
    const r = new C.Race(T, opts({ traffic: tf, difficulty: diff, boj: boj || undefined, seed, playerModel: C.MODELS.find(m => m.id === model), playerUpg: upg ? UPG : {} }));
    r.start();
    const P = r.player, A = r.cars.find(c => c !== P); P.skill = pace;
    for (let k = 1, t = 0; t < 240 && !(P.finished && A.finished); k++, t += DT) {
      Math.random = seeded(seed * 7919 + k); C.aiControl(P, r, DT); r.step(DT);
      if (P.stuckT > 3) r.rescue(P);
    }
    return { p: P.finished ? P.finishTime : NaN, a: A.finished ? A.finishTime : NaN, dmg: A.dmg || 0 };
  });
}
const set = (tid, tf, diff, boj, slow) => { const [m, v] = slow ? ['rally', 0.8] : tf ? QUICK[tid] : QUICK0;
  const L = (tf ? [11, 12, 13, 14, 15] : [11]).map(s => duel(tid, tf, diff, boj, s, m, v, !slow));
  return { p: med(L.map(x => x.p)), a: med(L.map(x => x.a)), g: med(L.map(x => x.a - x.p)), dmg: Math.max(...L.map(x => x.dmg)), all: L.every(x => Number.isFinite(x.a - x.p)), wins: L.filter(x => x.p < x.a).length, n: L.length }; };

const NAME = ['lahka', 'srednja', 'težka', 'super težka'], f1 = (x) => x.toFixed(1);
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7), CASES = [['monaco', true], ['monaco', false], ['mapileng', true], ['mapileng', false], ['rbring', false]].filter(([t, f]) => !only || only === t + ',' + (+f));

if (process.argv.includes('--tabela')) {
  for (const [tid, tf] of CASES) for (const d of [0, 1, 2, 3]) {
    const a = set(tid, tf, d, false), b = set(tid, tf, d, true);
    console.log(`| ${C.TRACKS.find(x => x.id === tid).name}${tf ? ', promet' : ''} | ${NAME[d]} | ${f1(a.p)} | ${f1(a.a)} | ${f1(a.g)} | ${f1(b.p)} | ${f1(b.a)} | ${f1(b.g)} |`);
  }
  process.exit(0);
}

// 1. the gap at the finish behind a quick player: at most lim s (the median of five seeds with the traffic)
const LIM = { 'monaco,1': 4, 'monaco,0': 5.5, 'mapileng,1': 5, 'mapileng,0': 3 };
for (const [tid, tf] of CASES) { const lim = LIM[tid + ',' + (+tf)]; if (!lim) continue;
  for (const d of [0, 1, 2]) {
    const b = set(tid, tf, d, true);
    check(`${tid}${tf ? ' (traffic)' : ''}, ${NAME[d]}: the rival is within ${lim} s of a quick player at the finish`, b.all && Math.abs(b.g) <= lim, `player ${f1(b.p)} s, rival ${f1(b.a)} s, gap ${f1(b.g)} s`);
    check(`${tid}${tf ? ' (traffic)' : ''}, ${NAME[d]}: at the higher pace the rival does not wreck its car`, b.dmg < 0.3, `damage at most ${b.dmg.toFixed(2)}`);
    if (d === 0) { const a = set(tid, tf, d, false); check(`${tid}${tf ? ' (traffic)' : ''}, lahka: at least 6 s nearer than without the option`, a.g - b.g >= 6, `${f1(a.g)} s -> ${f1(b.g)} s`); }
  }
  if (tf) { const s = set(tid, tf, 0, true, true); check(`${tid} (traffic), lahka: a slow player is not left behind (within 2 s)`, s.all && s.g > -2, `gap ${f1(s.g)} s, won ${s.wins} of ${s.n}`); }
}

// 2. who gets it: one rival only, not super težka, not without the option; the game asks for it in a duel
{
  const T = tracks.monaco || new C.Track(C.TRACKS.find(d => d.id === 'monaco')), mk = (o) => new C.Race(T, opts(Object.assign({ seed: 11, difficulty: 0 }, o))).cars.filter(c => !c.isPlayer);
  const same = (o) => { const a = mk(o), b = mk(Object.assign({ boj: true }, o)); return a.every((c, i) => c.skill === b[i].skill && c.skCap === b[i].skCap && !b[i].boj); };
  check('one rival with the option: its own pace', !!mk({ boj: true })[0].boj && !mk({})[0].boj);
  check('a field of rivals and super težka: as without the option', same({ numAI: 12, playerGrid: 12 }) && same({ difficulty: 3 }));
  const g = fs.readFileSync(path.join(ROOT || path.resolve(__dirname, '..'), 'js/game.js'), 'utf8');
  check('js/game.js: the option in a race with one rival, in the traffic or in the career', /boj: !solo && nAI === 1 && \(duel \|\| cr >= 0\) \|\| undefined/.test(g));
}
console.log(bad ? `${bad} FAILED` : 'dvoboj-tempo: OK');
process.exit(bad ? 1 : 0);
