// Parkirani avti ob progi (P12): the world writes the parked cars' places down instead of building its simple cars (js/world.js parkedCar,
// opts.parked → out.parked), no browser. Pikes and Chapman: every place with its ground height, heading, kind and a paint that is not dark;
// the race makes a car of the game of each (js/trki/parkirani.js) and none stands on the road; the cars with gear built onto them (the
// marshals', the rescue van, the one at the charger) stay as they were; a frozen track and a world built without the option keep theirs.
//   node tests/parkirani-svet.test.js
// @run 150 s
// @run with ^js/trki/parkirani\.js$|^js/world\.js$|^js/world-(pikes|chapman|caracoles|mapileng|ngorongoro|monaco)[a-z-]*\.js$
'use strict';
const { coreSource } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');
let bad = 0, n = 0;
function check(name, ok, detail) { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }

const { Core: C, PA } = new Function('module', 'exports', 'require', coreSource() + '\n;return { Core, PA: typeof TRKI_PARKIRANI !== "undefined" ? TRKI_PARKIRANI : null };')({ exports: {} }, {}, require);
const verts = (scene) => { let v = 0; scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.attributes.position) v += o.geometry.attributes.position.count * (o.isInstancedMesh ? o.count : 1); }); return v; };

// (monaco: 131 since the car park at 2888–3059 m is gone — OSM has a square for walkers there, the car parks are under ground)
for (const [id, least] of [['pikes', 60], ['chapman', 20], ['mapileng', 6], ['ngorongoro', 6], ['monaco', 120]]) {
  const W = buildWorld(C, id, { parked: true, tier: 0 }), P = W.out.parked || [], T = W.T;
  check(`${id}: the world writes the parked cars' places down`, P.length >= least, `${P.length} places`);
  check(`${id}: each with its place, heading, kind and paint`, P.every(p => [p.x, p.y, p.z, p.rot].every(Number.isFinite) && p.kind >= 0 && p.kind <= 5 && p.col.length === 3));
  check(`${id}: no paint is black or very dark`, P.every(p => 0.3 * p.col[0] + 0.59 * p.col[1] + 0.11 * p.col[2] >= 0.29), P.filter(p => 0.3 * p.col[0] + 0.59 * p.col[1] + 0.11 * p.col[2] < 0.29).length + ' dark');
  const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === 'lev'), assist: 0, seed: 9, difficulty: 1, damage: 2, phys: 'nova' });
  const park = PA.nova(race, P), L = park ? park.list : [];
  check(`${id}: the race has a car of the game at each`, L.length > 0 && L.length <= P.length && L.length >= P.length - 4 && L.every(q => C.MODELS.includes(q.m)), `${L.length} cars of ${P.length} places`);
  const onRoad = L.filter(q => !q.never && Math.abs(q.d) - q.m.wid / 2 <= T.w - 0.2);   // (never: past the road's ends, the paddock and the summit, where no race car comes)
  check(`${id}: none a race car can reach stands on the asphalt`, onRoad.length === 0, onRoad.map(q => q.d.toFixed(1)).join(','));
  check(`${id}: none overlaps another`, L.every((a, i) => L.every((b, j) => j <= i || !PA.boxes(a.x, a.z, a.a, a.m.len, a.m.wid, b.x, b.z, b.a, b.m.len, b.m.wid, 0))));
  check(`${id}: none computes at the start`, park.act.length === 0 && L.every(q => !q.car));
  if (id === 'monaco') check(`${id}: the distant ones (the world's light cars) are the game's too and are never hit`, P.filter(p => p.far).length >= 50 && L.filter(q => q.never).length >= 50, `${P.filter(p => p.far).length} distant`);
  if (id === 'chapman') {
    const W0 = buildWorld(C, id, { tier: 0 }), v1 = verts(W.scene), v0 = verts(W0.scene);
    check(`${id}: without the option the world builds its simple cars as before`, !W0.out.parked && v0 > v1 + P.length * 100, `${v0 - v1} vertices of simple cars for ${P.length} places`);
  }
}
{
  const frozen = C.TRACKS.filter(d => d.test || d.pending), on = frozen.filter(d => PA.velja(d.id));
  check('no frozen track is one of them', frozen.length >= 5 && on.length === 0 && Object.keys(PA.BREZ).every(id => C.TRACKS.some(d => d.id === id)), `${frozen.length} frozen` + (on.length ? ': ' + on.map(d => d.id).join(',') : ''));
  check('every other track is', C.TRACKS.filter(d => !d.test && !d.pending && !PA.BREZ[d.id]).every(d => PA.velja(d.id)) && C.TRACKS.filter(d => PA.velja(d.id)).length >= 65, C.TRACKS.filter(d => PA.velja(d.id)).length + ' tracks');
  const W = buildWorld(C, 'jezero', { parked: true, tier: 0 });
  check('a frozen track\'s world builds its simple cars even when asked', !W.out.parked);
}
console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(bad ? 1 : 0);
