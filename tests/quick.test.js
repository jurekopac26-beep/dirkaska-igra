// The quick entry's address (hitri vstop, Core.quickArgs; the game itself in tests/browser/quick.test.mjs): ?proga=<id>&nacin=<way>&t=<s>
// &vreme=suho|dez&avto=<id> read and checked against the tracks and the vehicles. Every track by its id; the ways in Slovene and as the
// code names them, only those the track has; t in seconds (a decimal comma too, up to an hour); the weather; a car by its id (a retired
// one's heir); what is not valid listed as written; no proga: nothing.
// &seme=<n>: the test mode's seed (repeatable races, sklop 16; the game: tests/browser/repro.test.mjs).
// &tekmeci=<n>&lod=0|1: the race's rivals (0-99, at most the track's own field) and the big field's LOD off (Nürburg's 100 cars against 22 or 1).
// &koraki=<4-10>: the steps a big field's frame may catch up (Core.LOD.fs for the visit).
// &proracun=<0-40>: the ms of steps a frame after which a lone player's race catches up no more past the cap (Core.LOD.fb; 0: the cap alone).
// &redko=0|1: 0, a big field's far cars close to another one all at the full rate, as till 29. 11. (Core.LOD.kn 1).
// &zatik=0|1: 0, the frame after a hitch catches up its steps as any other, as till 30. 11. (Core.LOD.hk 0; tests/zatik.test.js).
//   node tests/quick.test.js
'use strict';
const { loadCore } = require('./lib/core');
const Core = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const Q = Core.quickArgs, J = JSON.stringify;

check('no proga: nothing (also an empty address, other parameters only)', Q('') === null && Q('?') === null && Q('?t=3&vreme=dez') === null && Q('?menu=old') === null);
{
  const miss = Core.TRACKS.filter(d => { const q = Q('?proga=' + d.id); return !q || q.track !== d.id || q.bad.length; }).map(d => d.id);
  check(`every track by its id (${Core.TRACKS.length})`, !miss.length, miss.join(', '));
}
{
  const q = Q('?proga=bathurst');
  check('?proga=bathurst: the track, nothing else asked', J(q) === J({ track: 'bathurst', mode: null, t: null, weather: null, car: null, seed: null, rivals: null, lod: null, steps: null, budget: null, sparse: null, hitch: null, bad: [] }), J(q));
  check('the id in capitals and with spaces: the track', Q('?proga=%20Spa%20').track === 'spa');
}
{
  const ways = [['dirka', 'race'], ['race', 'race'], ['kronometer', 'tt'], ['tt', 'tt'], ['promet', 'traffic'], ['traffic', 'traffic'], ['policija', 'police'], ['police', 'police']];
  const got = ways.map(([w, m]) => [w, Q('?proga=vrsic&nacin=' + w).mode === m]);
  check('the ways on Vršič: in Slovene and as the code names them', got.every(g => g[1]), got.filter(g => !g[1]).map(g => g[0]).join(', '));
  check('a track without ways: only its own (Bathurst a race or its time trial, every circuit has one since 23. 11. 2026, not the police; a frozen one, Bang Saen, its race alone; Pikes Peak a time trial or a race)', Q('?proga=bathurst&nacin=dirka').mode === 'race' && Q('?proga=bathurst&nacin=tt').mode === 'tt' && Q('?proga=bathurst&nacin=policija').bad.join() === 'nacin=policija' && Q('?proga=bangsaen&nacin=tt').mode === null && Q('?proga=bangsaen&nacin=tt').bad.join() === 'nacin=tt' && Q('?proga=pikes&nacin=kronometer').mode === 'tt' && Q('?proga=moki&nacin=policija').mode === null);
}
{
  const ts = [['20', 20], ['12.5', 12.5], ['12,5', 12.5], ['0', 0], ['3600', 3600]].map(([s, v]) => [s, Q('?proga=spa&t=' + s).t === v]);
  const no = ['-1', '3601', 'abc', '', '1e9'].map(s => [s, Q('?proga=spa&t=' + encodeURIComponent(s))]).filter(([s, q]) => q.t !== null || q.bad.join() !== 't=' + s);
  check('t: seconds, a decimal point or comma, 0 to 3600; anything else not valid', ts.every(g => g[1]) && !no.length, ts.filter(g => !g[1]).map(g => g[0]).concat(no.map(g => g[0])).join(', '));
}
check('vreme: suho, dez (dež): dry, rain', Q('?proga=spa&vreme=suho').weather === 'dry' && Q('?proga=spa&vreme=dez').weather === 'rain' && Q('?proga=spa&vreme=de%C5%BE').weather === 'rain' && Q('?proga=spa&vreme=DEZ').weather === 'rain' && Q('?proga=spa&vreme=sneg').weather === null);
{
  const miss = Core.MODELS.filter(m => !m.retired && Q('?proga=spa&avto=' + m.id).car !== m.id).map(m => m.id);
  const ret = Core.MODELS.filter(m => m.retired).map(m => [m.id, Q('?proga=spa&avto=' + m.id).car, Core.heirOf(m).id]);
  check('avto: every vehicle by its id, a retired one\'s heir', !miss.length && ret.every(r => r[1] === r[2]), miss.join(', ') + ' ' + J(ret));
}
{
  const ok = [['5', 5], ['1', 1], [' 42 ', 42], ['2147483647', 2147483647]].map(([v, x]) => [v, Q('?proga=spa&seme=' + encodeURIComponent(v)).seed === x]);
  const no = ['0', '-3', '2.5', 'abc', '', '2147483648'].map(v => [v, Q('?proga=spa&seme=' + encodeURIComponent(v))]).filter(([v, q]) => q.seed !== null || q.bad.join() !== 'seme=' + v);
  check('seme: the test mode\'s seed, a whole number from 1 (to 2^31 - 1); anything else not valid', ok.every(g => g[1]) && !no.length, ok.filter(g => !g[1]).map(g => g[0]).concat(no.map(g => g[0])).join(', '));
}
{
  const ok = [['21', 21], ['0', 0], [' 99 ', 99], ['5', 5]].map(([v, x]) => [v, Q('?proga=nring&tekmeci=' + encodeURIComponent(v)).rivals === x]);
  const no = ['100', '-1', '2.5', 'abc', ''].map(v => [v, Q('?proga=nring&tekmeci=' + encodeURIComponent(v))]).filter(([v, q]) => q.rivals !== null || q.bad.join() !== 'tekmeci=' + v);
  check('tekmeci: the race\'s rivals, a whole number 0 to 99; anything else not valid', ok.every(g => g[1]) && !no.length, ok.filter(g => !g[1]).map(g => g[0]).concat(no.map(g => g[0])).join(', '));
  const l0 = Q('?proga=nring&lod=0'), l1 = Q('?proga=nring&lod=1'), lx = Q('?proga=nring&lod=da');
  check('lod: 0 (a big field all at the full rate) or 1; anything else not valid', l0.lod === 0 && l1.lod === 1 && lx.lod === null && lx.bad.join() === 'lod=da', J([l0.lod, l1.lod, lx.bad]));
  const k4 = Q('?proga=spa&koraki=4'), k10 = Q('?proga=spa&koraki=10'), k3 = Q('?proga=spa&koraki=3'), k11 = Q('?proga=spa&koraki=11'), kx = Q('?proga=spa&koraki=6.5');
  check('koraki: the steps a big field\'s frame may catch up, a whole number 4 to 10; anything else not valid', k4.steps === 4 && k10.steps === 10 && k3.steps === null && k3.bad.join() === 'koraki=3' && k11.steps === null && k11.bad.join() === 'koraki=11' && kx.steps === null && kx.bad.join() === 'koraki=6.5', J([k4.steps, k10.steps, k3.bad, k11.bad, kx.bad]));
  const b0 = Q('?proga=spa&proracun=0'), b40 = Q('?proga=spa&proracun=40'), b41 = Q('?proga=spa&proracun=41'), bx = Q('?proga=spa&proracun=2.5'), by = Q('?proga=spa&proracun=abc');
  check('proracun: the ms of steps a frame after which no more are caught up past the cap, a whole number 0 to 40; anything else not valid', b0.budget === 0 && b40.budget === 40 && b41.budget === null && b41.bad.join() === 'proracun=41' && bx.budget === null && bx.bad.join() === 'proracun=2.5' && by.budget === null && by.bad.join() === 'proracun=abc' && Q('?proga=spa').budget === null, J([b0.budget, b40.budget, b41.bad, bx.bad, by.bad]));
  const m0 = Q('?proga=spa&redko=0'), m1 = Q('?proga=spa&redko=1'), mx = Q('?proga=spa&redko=2'), my = Q('?proga=spa&redko=ne');
  check('redko: 0 (a big field\'s far cars close to another one all at the full rate) or 1; anything else not valid', m0.sparse === 0 && m1.sparse === 1 && mx.sparse === null && mx.bad.join() === 'redko=2' && my.sparse === null && my.bad.join() === 'redko=ne' && Q('?proga=spa').sparse === null, J([m0.sparse, m1.sparse, mx.bad, my.bad]));
  const z0 = Q('?proga=spa&zatik=0'), z1 = Q('?proga=spa&zatik=1'), zx = Q('?proga=spa&zatik=2');
  check('zatik: 0 (the frame after a hitch catches up as any other) or 1; anything else not valid', z0.hitch === 0 && z1.hitch === 1 && zx.hitch === null && zx.bad.join() === 'zatik=2' && Q('?proga=spa').hitch === null, J([z0.hitch, z1.hitch, zx.bad]));
}
{
  const q = Q('?proga=nikjer&nacin=letenje&t=-3&vreme=sneg&avto=letalo');
  check('what is not valid: listed as written, in order; the rest null', J(q) === J({ track: null, mode: null, t: null, weather: null, car: null, seed: null, rivals: null, lod: null, steps: null, budget: null, sparse: null, hitch: null, bad: ['proga=nikjer', 'nacin=letenje', 't=-3', 'vreme=sneg', 'avto=letalo'] }), J(q));
  const all = Q('?proga=vrsic&nacin=promet&t=20&vreme=dez&avto=bizon');
  check('all at once: ?proga=vrsic&nacin=promet&t=20&vreme=dez&avto=bizon', J(all) === J({ track: 'vrsic', mode: 'traffic', t: 20, weather: 'rain', car: 'bizon', seed: null, rivals: null, lod: null, steps: null, budget: null, sparse: null, hitch: null, bad: [] }), J(all));
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
