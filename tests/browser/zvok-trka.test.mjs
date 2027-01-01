// The sound of a knock (popravek 29. 12.: the crashes as real as possible, »Trki M5«): js/core.js and js/sfx.js alone, no race, the knocks
// rendered offline (Sfx.probe({ knock })). It tells how hard (a light touch, a knock, a heavy crash: louder and longer), what was hit (a
// steel rail rings on, concrete does not, a tree knocks) and how heavy the car is (a lorry lower); never clipping, no louder than the old
// sound's peak; after a dead context the rubbing is heard in the new one. Only for a car in the physics Nova with the knocks Realistična:
// without them the old sound (its low falling tone).
//   node tests/browser/zvok-trka.test.mjs
// @run 10 s
// @run with ^js/sfx\.js$
import fs from 'node:fs';
import path from 'node:path';
import { launch, checker, ROOT } from './lib.mjs';

const T = checker('the sound of a knock: how hard, on what, how heavy');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const browser = await launch();
try {
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.setContent('<html></html>'); await page.addScriptTag({ content: read('js/core.js') });
  const { K, old, zvok } = await page.evaluate(async (src) => {
    const made = { osc: 0, buf: 0 }, SR = 22050; let ac, now = 0;
    window.AudioContext = function () { ac = new OfflineAudioContext(2, 44100, 44100); Object.defineProperty(ac, 'state', { get: () => 'running' }); Object.defineProperty(ac, 'currentTime', { get: () => now });
      for (const [f, k] of [['createOscillator', 'osc'], ['createBufferSource', 'buf']]) { const g = ac[f].bind(ac); ac[f] = () => { made[k]++; return g(); }; } return ac; };
    (0, eval)(src); const S = window.Sfx; for (const r = S.prepare(); !r.next().done;); S.setRunning(true); S.setEnabled(true);
    const P = { m: Core.MODELS[0], rpm: 3000, speed: 20, inThr: 0, x: 0, z: 0, vx: 0, vz: 0, ws: [0, 0, 0, 0], latR: 0, spin: 0, shiftT: 0, inBrk: 0, inHand: 0, lost: [], gear: 1, locked: false }; S.update(null, P, null, 0);
    // the peak, the loudness over the first 0.3 s (dB), how long it is heard (over a tenth of its loudest 20 ms), its centre (Hz, zero crossings)
    const say = (d) => { let pk = 0, e = 0, z = 0; const n = Math.round(0.3 * SR), f = Math.round(0.02 * SR), E = []; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i]));
      for (let i = 1; i < n; i++) { e += d[i] * d[i]; if (d[i] * d[i - 1] < 0) z++; } for (let i = 0; i + f < d.length; i += f) { let s = 0; for (let k = i; k < i + f; k++) s += d[k] * d[k]; E.push(Math.sqrt(s / f)); }
      const m = Math.max(...E); let last = 0; E.forEach((v, i) => { if (v > m * 0.1) last = i; }); return { pk, db: 10 * Math.log10(e / n), dur: (last + 1) * 0.02, z }; };
    const K = {}; for (const [n, a] of Object.entries({ v3: [3, -1, 1300], v7: [7, -1, 1300], v12: [12, -1, 1300], v25: [25, -1, 1300], rail: [7, 0, 1300], wall: [7, 1, 1300], tree: [7, 4, 1300], lorry: [12, -1, 20000] })) K[n] = say(await S.probe({ knock: a }));
    // which sound a knock plays: the old one has the falling tone (an oscillator), the new one only the prepared ones
    const run = (cv, how) => { Core.TX.cv = cv; now += 1; made.osc = made.buf = 0; S.crash(12, how); return Object.assign({}, made); }, how = { c: P, k: 'car', mat: -1, m: 1300 };
    const old = { nova: run(6, how), klasicna: run(6, null), v5: run(5, how), v1: run(1, how) };
    // the context dead (its clock stands) and a new one in its place, whose clock starts from none (watch, rebuild): the loops started
    // before a touch, while the car rubs on another for 0.1 s, and in the second after it, in the old context and in the new one
    let ms = performance.now(); performance.now = () => ms; Core.TX.cv = 6; Object.assign(P, { phys: 'nova', fxWall: 0, fxHit: 0, contactX: 0, contactZ: 0 });
    const race = { cars: [P], track: { def: {}, startS: 0 }, rain: 0 }, frame = (f) => { now += 1 / 60; P.fxCar = f; S.update(race, P, null, 1 / 60); };
    const rub = (f, n) => { made.buf = 0; for (let i = 0; i < n; i++) frame(f); return made.buf; }, thrice = () => [rub(0, 3), rub(5, 6), rub(0, 60)].join(' ');
    now = 300; const pred = thrice(), c0 = S.audio();
    for (let i = 0; i < 12 && S.audio() === c0; i++) { ms += 1100; S.update(race, P, null, 1 / 60); }
    now = 0; const nov = S.audio() !== c0, potem = thrice();
    return { K, old, zvok: { nov, pred, potem } };
  }, read('js/sfx.js'));
  const s = (n) => `${n}: ${K[n].db.toFixed(1)} dB, ${K[n].dur.toFixed(2)} s, peak ${K[n].pk.toFixed(2)}`, all = Object.keys(K).map(s).join('; '); console.log('  ' + all);
  T.check('the harder the louder (3, 7, 12 m/s), from 12 on no more', K.v7.db > K.v3.db + 4 && K.v12.db > K.v7.db + 4 && Math.abs(K.v25.db - K.v12.db) < 2, all);
  T.check('and the longer: a light touch a tick, a heavy crash goes on folding', K.v3.dur < 0.15 && K.v7.dur > K.v3.dur && K.v12.dur > 0.25 && K.v25.dur < 0.9, all);
  T.check('a steel rail rings on, concrete does not, a tree is shorter than the rail', K.rail.dur > K.wall.dur + 0.1 && K.tree.dur < K.rail.dur, all);
  T.check('a lorry lower than a car', K.lorry.z < K.v12.z * 0.95, `${K.lorry.z} and ${K.v12.z} zero crossings`);
  T.check('never clipping', Object.values(K).every(k => Number.isFinite(k.pk) && k.pk > 0.05 && k.pk < 0.95), all);
  T.check('the new sound in the physics Nova with the knocks Realistična', old.nova.osc === 0 && old.nova.buf >= 1, JSON.stringify(old));
  T.check('without them the old one: Klasična, the knocks of versions 1 and 5', [old.klasicna, old.v5, old.v1].every(o => o.osc === 1 && o.buf === 1), JSON.stringify(old));
  T.check('a dead context and a new one in its place: a car rubbing on another heard in it as in the old', zvok.nov && zvok.pred === '0 1 0' && zvok.potem === '0 1 0', JSON.stringify(zvok));
  T.check('no errors', !errors.length, errors.join('; '));
} finally { await browser.close(); }
T.done();
