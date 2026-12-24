// Promet JA (docs/promet-juzna-amerika.md): the traffic-only vehicles (js/promet/<id>.js, traffic: 'ja'). Registered apart (Core.PROMET):
// never among the cars (garage, menu, career, rivals); no black or very dark paint; on the South American open roads they drive among the
// traffic's cars (elsewhere never); hit, a vehicle becomes a full Car of its model and takes its damage (dents, parts off, a wheel torn off
// = a wreck); at most PM_FULL full Cars at once; the same seed, the same traffic.
//   node tests/promet.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const lum = (c) => (0.2126 * (c >> 16 & 255) + 0.7152 * (c >> 8 & 255) + 0.0722 * (c & 255)) / 255;

check('registered apart: Core.PROMET, none skipped, none among the cars (garage, menu, career, rivals)',
  C.PROMET.length >= 1 && C.PROMET_SKIPPED.length === 0 && C.PROMET.every(M => !C.MODELS.some(x => x.id === M.id) && !!C.PROMET_SETS[M.traffic] && !M.field),
  C.PROMET.map(M => M.id).join(', ') + (C.PROMET_SKIPPED.length ? '; skipped ' + JSON.stringify(C.PROMET_SKIPPED) : ''));
check('their paint: no black, no very dark', C.PROMET.every(M => M.colors.length && M.colors.every(c => lum(c) >= 0.22)));

const opts = (o) => Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }, o);
const race = (id, o) => { Math.random = seeded(3); const r = new C.Race(new C.Track(C.TRACKS.find(d => d.id === id)), opts(o)); r.start(); return r; };
const pmOf = (r) => r.tf ? r.tf.veh.filter(v => v.pm) : [];

const sa = ['caracoles', 'cusco', 'rastro', 'riohondo'].filter(id => C.TRACKS.some(d => d.id === id));
const got = sa.map(id => { const r = race(id); return [id, r.tf ? r.tf.veh.filter(v => v.kind === 0).length : -1, pmOf(r).length]; }).filter(g => g[1] >= 0);   // (a road without traffic left out)
check('on the South American open roads: the traffic\'s cars are theirs', got.length >= 2 && got.every(g => g[1] > 0 && g[2] === g[1]), got.map(g => g.join(' ')).join('; '));
// elsewhere: Vršič's road with a country in no region of PROMET_SETS (a made-up one: every real country gets a region in time, #1406)
const vd = C.TRACKS.find(d => d.id === 'vrsic'), nowhere = Object.assign({}, vd, { name: 'Vršič, Nikjer', en: Object.assign({}, vd.en, { name: 'Vrsic, Nowhere' }) });
Math.random = seeded(3); const vr = new C.Race(new C.Track(nowhere), opts()); vr.start();
check('elsewhere never (a country in no region)', C.prometKeys(nowhere).length === 0 && vr.tf && pmOf(vr).length === 0);

const a = race('cusco'), b = race('cusco');
check('the same seed, the same vehicles and colours', JSON.stringify(pmOf(a).map(v => [v.id, v.pm.id, v.pc])) === JSON.stringify(pmOf(b).map(v => [v.id, v.pm.id, v.pc])));
const v0 = pmOf(a)[0];
check('their length and width the model\'s', v0 && Math.abs(v0.len - v0.pm.len) < 1e-9 && Math.abs(v0.wid - v0.pm.wid) < 1e-9);

// hit: a full Car, damage where hit; the parts off become pieces on the road; hit hard enough, a wheel off and a wreck
{
  const r = race('cusco'), tf = r.tf, v = pmOf(r)[0], mx = v.x + Math.cos(v.h) * v.len * 0.5, mz = v.z + Math.sin(v.h) * v.len * 0.5;
  tf._dent(v, 3, mx, mz);
  check('a soft knock (under PM_IMP): nothing', !v.car && !v.dmg);
  tf._dent(v, 12, mx, mz);
  const c = v.car;
  check('a knock: a full Car of its model, damaged at the front', c && c.m === v.pm && c.dmg > 0 && (c.dz ? c.dz[0] > 0 : true), c ? `dmg ${c.dmg.toFixed(3)}` : '');
  const deb0 = r.debris ? r.debris.length : 0;
  for (let k = 0; k < 60 && !v.wreck; k++) tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8), tf._pmSync(v);
  check('hit hard again and again: a wheel off, a wreck', v.wreck === 1 && ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'].some(w => c.lost[w]), `dmg ${c.dmg.toFixed(2)}`);
  check('its parts off on the road as pieces', !r.debris || r.debris.length > deb0, r.debris ? `${deb0} -> ${r.debris.length}` : 'no debris list');
  const others = pmOf(r).filter(o => o !== v);
  for (const o of others) tf._dent(o, 12, o.x, o.z);
  check('at most PM_FULL full Cars at once', tf.pmCars.length <= C.PM.FULL && tf.pmCars.length >= Math.min(C.PM.FULL, others.length) && tf.pmCars.every(o => o.car), `${tf.pmCars.length} of ${others.length + 1} hit`);
  check('every one hit keeps its damage, with a full Car or without', others.every(o => o.dmg > 0), others.map(o => o.dmg.toFixed(2)).join(' '));
}
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
