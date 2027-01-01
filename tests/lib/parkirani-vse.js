// Parkirani avti ob progi na vseh nezamrznjenih progah (P12): the shared body of tests/parkirani-vse-<k>.test.js. Each part builds its share of
// the tracks' worlds with opts.parked and checks the places the world writes down and the cars the race makes of them
// (js/trki/parkirani.js). The five tracks with their own checks (tests/parkirani-svet.test.js) are not built twice.
//   PROGE=kildare,zurich node tests/parkirani-vse-1.test.js   (only these, whatever the part)
'use strict';
const { coreSource } = require('./core.js');
const { buildWorld } = require('./svet.js');
const SVOJE = ['pikes', 'chapman', 'mapileng', 'ngorongoro', 'monaco'], DELOV = 4;

module.exports = function run(del) {
  let bad = 0, n = 0;
  const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); };
  const { Core: C, PA } = new Function('module', 'exports', 'require', coreSource() + '\n;return { Core, PA: typeof TRKI_PARKIRANI !== "undefined" ? TRKI_PARKIRANI : null };')({ exports: {} }, {}, require);
  const all = C.TRACKS.filter(d => PA.velja(d.id) && !SVOJE.includes(d.id)).map(d => d.id).sort();
  const only = (process.env.PROGE || '').split(',').filter(Boolean);
  const ids = only.length ? all.filter(id => only.includes(id)) : all.filter((id, i) => i % DELOV === del - 1);
  check('the tracks of this part', ids.length > 0 && (only.length > 0 || all.length >= 60), `${ids.length} of ${all.length}`);
  let cars = 0, withCars = 0;
  for (const id of ids) {
    const W = buildWorld(C, id, { parked: true, tier: 0 }), P = W.out.parked, T = W.T, why = [];
    if (!Array.isArray(P)) { check(`${id}: the world writes the parked cars' places down`, false, 'no list'); continue; }
    if (!P.every(p => [p.x, p.y, p.z, p.rot].every(Number.isFinite) && p.kind >= 0 && p.kind <= 5 && p.col.length === 3)) why.push('a place without its height, heading, kind or paint');
    const dark = P.filter(p => 0.3 * p.col[0] + 0.59 * p.col[1] + 0.11 * p.col[2] < 0.29).length; if (dark) why.push(dark + ' dark');
    const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === 'lev'), assist: 0, seed: 9, difficulty: 1, damage: 2, phys: 'nova' });
    const park = PA.nova(race, P), L = park ? park.list : [];
    if (P.length && (L.length > P.length || L.length < P.length - 4 || !L.every(q => C.MODELS.includes(q.m)))) why.push(`${L.length} cars of ${P.length} places`);
    const onRoad = L.filter(q => !q.never && Math.abs(q.d) - q.m.wid / 2 <= T.w - 0.2); if (onRoad.length) why.push('on the asphalt at d ' + onRoad.map(q => q.d.toFixed(1)).join(','));
    let over = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (PA.boxes(a.x, a.z, a.a, a.m.len, a.m.wid, b.x, b.z, b.a, b.m.len, b.m.wid, 0)) over++; }
    if (over) why.push(over + ' overlapping');
    if (park && (park.act.length || L.some(q => q.car))) why.push('one computes at the start');
    cars += L.length; if (L.length) withCars++;
    check(`${id}: the parked cars are the game's, beside the road, apart, asleep, none dark`, why.length === 0, why.length ? why.join('; ') : `${L.length} cars, ${L.filter(q => q.never).length} out of reach`);
  }
  if (!only.length) check('there are parked cars on this part\'s tracks', cars >= 20 && withCars >= 5, `${cars} cars on ${withCars} tracks`);
  console.log(bad ? `\n${bad} of ${n} FAILED` : `\nall ${n} passed`);
  process.exit(bad ? 1 : 0);
};
