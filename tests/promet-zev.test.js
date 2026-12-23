// Promet ZEV (docs/promet-zev.md): the traffic-only vehicles of Western Europe's tracks (js/promet/*.js with traffic 'zev') registered
// apart (Core.PROMET), light paint, prices 0; on the region's open roads with traffic (Izoard, Furka) the traffic is theirs and only
// theirs; hit hard, one becomes a full Car of its model, a wreck with a wheel off. Run alone (node tests/promet-zev.test.js); the
// chase-view pictures: PROMET_SLIKE=dir in tests/browser/promet.test.mjs with the track changed locally (docs/promet-zev.md).
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const lum = (c) => (0.2126 * (c >> 16 & 255) + 0.7152 * (c >> 8 & 255) + 0.0722 * (c & 255)) / 255;
const opts = (o) => Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }, o);
const race = (id, o) => { Math.random = seeded(3); const r = new C.Race(new C.Track(C.TRACKS.find(d => d.id === id)), opts(o)); r.start(); return r; };
const pmOf = (r) => r.tf ? r.tf.veh.filter(v => v.pm) : [];

const zev = (C.PROMET || []).filter(m => m.traffic === 'zev');
check('Western Europe\'s vehicles registered (at least 1)', zev.length >= 1, zev.map(m => m.id).join(', '));
check('their names upper case, prices 0, none among the cars', zev.every(m => m.name === m.name.toUpperCase() && (m.def ? m.def.price : 0) === 0 && !C.MODELS.some(c => c.id === m.id)));
check('their paint light (no colour under 0.3 luminance)', zev.every(m => m.colors.every(c => lum(c) >= 0.3)), zev.map(m => m.id + ' ' + Math.min(...m.colors.map(lum)).toFixed(2)).join('; '));

const ids = new Set(zev.map(m => m.id));
const got = ['izoard', 'furka'].filter(id => C.TRACKS.some(d => d.id === id)).map(id => { const r = race(id), car = r.tf ? r.tf.veh.filter(v => v.kind === 0) : [];
  return [id, car.length, car.filter(v => v.pm && ids.has(v.pm.id)).length]; });
check('on Izoard and Furka the traffic\'s cars are Western Europe\'s', got.length === 2 && got.every(g => g[1] > 0 && g[2] === g[1]), got.map(g => g.join(' ')).join('; '));

{
  const r = race('izoard'), tf = r.tf, v = pmOf(r)[0];
  for (let k = 0; k < 60 && !v.wreck; k++) tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8), tf._pmSync(v);
  const c = v.car;
  check('hit hard again and again: a full Car of its model, a wheel off, a wreck', c && c.m === v.pm && v.wreck === 1 && ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'].some(w => c.lost[w]), c ? `${v.pm.id} dmg ${c.dmg.toFixed(2)}` : '');
}
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
