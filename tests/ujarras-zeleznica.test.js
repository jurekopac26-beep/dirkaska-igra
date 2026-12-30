// Ujarrás: js/world-ujarras-zeleznica.js (the old railway's level crossing, the cemetery) lies where OpenStreetMap has it on
// the track, and its answers (World.ujarrasPrehod.moznost) keep the ground free only for what they draw. No browser: the file on a stub World.
//   node tests/ujarras-zeleznica.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const C = loadCore(), def = C.TRACKS.find(d => d.id === 'ujarras'), T = new C.Track(def), src = fs.readFileSync(path.join(ROOT, 'js', 'world-ujarras-zeleznica.js'), 'utf8');
const near = (x, z) => { let i = 0, d = 1e9; for (let k = 0; k < T.N; k++) { const e = Math.hypot(T.px[k] - x, T.pz[k] - z); if (e < d) { d = e; i = k; } } return { i, d }; };
const load = (search) => {
  const inner = () => 'base', W = { api: { T, clamp: (v, a, b) => Math.min(b, Math.max(a, v)) }, gore: { build: () => 'built' }, ext: { ujarras: inner } };
  vm.runInNewContext(src, { World: W, location: { search }, Math, console });
  const P = []; W.ujarrasPrehod.keepOut((x, z, r) => P.push([x, z, r])); return { W, P, inner };
};
const A = load(''), B = load('?prehod=2'), D = load('?prehod=3');
check('options: 1 by default, 2 and 3 from the address; the world of the track is wrapped', A.W.ujarrasPrehod.moznost === 1 && B.W.ujarrasPrehod.moznost === 2 && D.W.ujarrasPrehod.moznost === 3
  && typeof A.W.ext.ujarras === 'function' && A.W.ext.ujarras !== A.inner);
check('kept free: the most with the cemetery, less with the crossing alone, nothing with neither', A.P.length > B.P.length && B.P.length > 0 && D.P.length === 0, `${A.P.length} > ${B.P.length} > ${D.P.length} points`);
// what option 2 adds to option 3 is the railway: once across the road, away from it on both sides
const rail = B.P.slice(D.P.length).map(p => { const n = near(p[0], p[1]); return { d: n.d, s: (n.i - T.startIdx) / (T.finishIdx - T.startIdx) * T.raceLen, side: Math.sign((p[0] - T.px[n.i]) * T.nx[n.i] + (p[1] - T.pz[n.i]) * T.nz[n.i]) }; });
const c = rail.reduce((a, r) => r.d < a.d ? r : a);
check('the crossing: the railway meets the middle of the road between the start and the finish and goes on both sides', c.d < 1.6 && c.s > 0 && c.s < T.raceLen && rail.some(r => r.side > 0 && r.d > 8) && rail.some(r => r.side < 0 && r.d > 8), `${Math.round(c.s)} m from the start`);
// what option 1 adds is the cemetery: beside the crossing, off the asphalt, within 60 m of the road
const cem = A.P.slice(B.P.length).map(p => near(p[0], p[1]).d), m = Math.min(...cem);
check('the cemetery: off the asphalt and within 60 m of the road', cem.length > 100 && m > T.w + 1 && m < 60, `${m.toFixed(1)} m from the middle of the road`);
// the buildings of the houses' data (def.bld) inside the cemetery's outline are its vaults, not houses: js/world-gore.js gets them as "own" (24. 12. 2026)
const own = (search, style) => { let S = null; const W = { api: { T, clamp: (v, a, b) => Math.min(b, Math.max(a, v)) }, gore: { build: (s, t, o, st) => { S = st; return {}; } }, ext: {} };
  W.ext.ujarras = (s, t, o) => W.gore.build(s, t, o, style); vm.runInNewContext(src, { World: W, location: { search }, Math, console }); W.ext.ujarras({}, {}, {}); return S; };
const cnt = (S) => def.bld.filter(b => S.ownHouse(b[0], b[1])).length, v = [cnt(own('', {})), cnt(own('?prehod=2', {})), cnt(own('?prehod=3', {}))];
check('the cemetery: the ten buildings inside its outline are drawn as vaults, not as houses; without the cemetery none is', v.join() === '10,0,0', v.join(' / '));
check('the style\'s own ownHouse still counts', cnt(own('', { ownHouse: () => true })) === def.bld.length);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), at = (f) => html.indexOf(`js/${f}.js`);
check('index.html: after js/world-ujarras.js and js/world-ujarras-obcestje.js', at('world-ujarras') > 0 && at('world-ujarras-obcestje') > at('world-ujarras') && at('world-ujarras-zeleznica') > at('world-ujarras-obcestje'));
console.log(bad ? `${bad} FAILED` : 'all OK'); process.exit(bad ? 1 : 0);
