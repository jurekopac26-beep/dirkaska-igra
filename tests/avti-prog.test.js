// The newer road car of every track (CAR_OF in tests/lib/sim.js: the car set-up of golden.test.js, the /car race of races.test.js) is
// written down by the track's id: every track has exactly one, no entry is of a track that is gone, and every one is a car of the game.
// The same for the crash times by the track (CRASH_AT, CRASH_STEER): no entry of a track or a car that is gone.
// @run 2 s
// @run with ^js/tracks/
// @run with ^tests/lib/sim\.js$
//   node tests/avti-prog.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { NEW_CARS, CAR_OF, carOf, CRASH_AT, CRASH_STEER } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, wrong) => { n++; if (wrong.length) bad++; console.log(`${wrong.length ? 'FAIL' : 'OK  '} ${name}${wrong.length ? ' — ' + wrong.join(', ') : ''}`); };
const tracks = C.TRACKS.map(d => d.id), models = C.MODELS.map(m => m.id), listed = Object.values(CAR_OF).flat();

check('the cars of CAR_OF are the newer road cars', [...Object.keys(CAR_OF).filter(m => !NEW_CARS.includes(m) || !models.includes(m)), ...NEW_CARS.filter(m => !CAR_OF[m])]);
check(`every track has its car (${tracks.length} tracks)`, tracks.filter(id => !listed.includes(id)));
check('no track is listed twice', listed.filter((id, i) => listed.indexOf(id) !== i));
check('no entry of a track that is gone', listed.filter(id => !tracks.includes(id)));
let odd = null; try { odd = carOf('ni-te-proge'); } catch (e) { /* (as it should) */ }
check('carOf stops at a track without an entry', odd ? [odd] : []);
for (const [name, T] of Object.entries({ CRASH_AT, CRASH_STEER })) {
  check(`${name}: no entry of a track or a car that is gone`, Object.keys(T).filter(k => { const [id, m] = k.split('/'); return !tracks.includes(id) || (m && !models.includes(m)); }));
}

console.log(`${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
