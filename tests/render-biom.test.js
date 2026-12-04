// The sky and the haze by the track's biome (js/render-biom.js, Realizem rastje A): the track files and js/render-biom.js run as index.html
// runs them (in its order); every track the table names is on main, real and not frozen; a frozen track (test: true, pending: true) and a
// track the table does not name keep their look as it was; a look's own zenith and haze stay its own; only the copied default's sun and
// shade change; Koli's winter sun stands 14.3° up in the south (noon in mid-February at 63.1° N).
//   node tests/render-biom.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.join(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const tracks = [...html.matchAll(/<script src="js\/tracks\/([\w-]+)\.js"><\/script>/g)].map(m => m[1]);
const iB = html.indexOf('js/render-biom.js'), iR = html.indexOf('<script src="js/render.js"'), iT = html.lastIndexOf('js/tracks/');
check('index.html loads js/render-biom.js after the track files and before js/render.js', iB > iT && iB < iR);

const run = (withBiom) => {
  const ctx = vm.createContext({ Math, JSON });
  for (const t of tracks) vm.runInContext(fs.readFileSync(path.join(REPO, 'js', 'tracks', t + '.js'), 'utf8'), ctx, { filename: t + '.js' });
  const before = JSON.parse(JSON.stringify(vm.runInContext('TRACK_DEFS', ctx).map(d => [d.id, d.look || null, !!(d.test || d.pending)])));
  if (withBiom) vm.runInContext(fs.readFileSync(path.join(REPO, 'js', 'render-biom.js'), 'utf8'), ctx);
  return { before, after: vm.runInContext('TRACK_DEFS', ctx), RB: vm.runInContext('typeof RENDER_BIOM !== "undefined" ? RENDER_BIOM : null', ctx) };
};
const { before, after, RB } = run(true);
const was = new Map(before.map(e => [e[0], e]));
check('RENDER_BIOM is there', !!RB);

for (const id of Object.keys(RB.OF)) {
  const d = after.find(q => q.id === id), w = was.get(id);
  check(`${id}: on main, real, not frozen, with a look`, !!d && !w[2] && !!w[1]);
  if (!d || !w[1]) continue;
  const L = d.look, L0 = w[1], b = RB.B[RB.OF[id]];
  check(`${id}: the zenith its own or the biome's`, L0.skyTop != null ? L.skyTop === L0.skyTop && L.skyK === L0.skyK : L.skyTop === b.skyTop && L.skyK === b.skyK);
  check(`${id}: the haze its own or the biome's`, L0.haze != null ? L.haze === L0.haze : b.haze == null ? L.haze == null : L.haze === b.haze);
  const dflt = L0.sky === 0xb4cff0 && L0.sun === 0xfff2dc;
  check(`${id}: the sun and the shade ${dflt ? 'the biome\'s (the copied default before)' : 'its own'}`, dflt && b.sun != null ? L.sun === b.sun && L.sky === b.sky : L.sun === L0.sun && L.sky === L0.sky);
  const keep = ['fog', 'sunI', 'gnd', 'hemiI', 'tint', 'sat', 'split'].every(k => JSON.stringify(L[k]) === JSON.stringify(L0[k]));
  check(`${id}: the horizon (fog), the ground light, the grade unchanged`, keep);
}
// every other track: its look as it was (the frozen ones above all)
const other = after.filter(d => !RB.OF[d.id] || was.get(d.id)[2]);
const same = other.filter(d => JSON.stringify(d.look || null) === JSON.stringify(was.get(d.id)[1]));
check(`the ${other.length} other tracks (frozen ones too) keep their look`, same.length === other.length, other.filter(d => !same.includes(d)).map(d => d.id).join(', '));

// Koli: noon, mid-February (declination -12.6°), 63.1° N: 90 - 63.1 - 12.6 = 14.3° up, due south (+z)
const K = after.find(d => d.id === 'koli').look, el = Math.atan2(K.sunOff[1], Math.hypot(K.sunOff[0], K.sunOff[2])) * 180 / Math.PI;
check('koli: the winter sun 14.3° up (±0.5°), due south', Math.abs(el - 14.3) < 0.5 && K.sunOff[0] === 0 && K.sunOff[2] > 0, el.toFixed(2) + '°');

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
