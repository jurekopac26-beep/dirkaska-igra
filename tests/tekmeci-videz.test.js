// Single race (the user, 1. 1. 2027): »vsi avti na dirki so videti različni«: the rivals of the class' field (js/core.js classField) each have a
// colour and the garage's parts of their own (dressField, VIDEZI), the look alone.
//   1. for EVERY vehicle the player can drive, with 21 rivals: no two of a model with the same parts, no two of the same colour, none very
//      dark, none in the player's own colour; every part one its car takes; the player's own car untouched
//   2. NIZKA (videzLow): fewer bodies with parts, two of a model still told apart by parts or colour; the largest field's bodies bounded
//   3. the same look in qualifying (the rivals one by one) as in its race
//   4. the driving is not touched: the same race with the parts and without them goes the same, step by step
//   5. no parts in the fields of the career, the championships and the title demo
//   node tests/tekmeci-videz.test.js
// @run with ^js\/(core|game|deli)\.js$|^js\/deli\/|^js\/data\/deli\.js$|^js\/cars\/
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const { RAVNA } = require('./lib/proga.js');

// (Core with the garage's parts beside it, as on the page)
const ROOT = path.join(__dirname, '..'), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const parts = [...html.matchAll(/<script\b[^>]*\bsrc="(js\/(?:data\/deli|deli|deli\/[^"?#]+)\.js)/g)].map(m => m[1]);
const { C, DELI } = new Function('module', 'exports', 'require', coreSource() + '\n;' + parts.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;') + '\n;return { C: Core, DELI };')({ exports: {} }, {}, require);
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const T = new C.Track(C.TRACKS.find(d => d.id === RAVNA));
const ALL = C.MODELS.filter(m => !m.retired), model = (id) => C.MODELS.find(m => m.id === id), rnd = Math.random;
const race = (M, o) => { Math.random = seeded(61); return new C.Race(T, Object.assign({ numAI: 21, numSet: true, playerGrid: 999, laps: 2, playerModel: M, playerColor: 0xe0151b, seed: 61, difficulty: 1, damage: 0, phys: 'cs' }, o)); };
const key = (c) => DELI.key(c.deli || {}, c.m), rivals = (r) => r.cars.filter(c => c !== r.player), lum = (c) => 0.3 * (c >> 16) + 0.59 * (c >> 8 & 255) + 0.11 * (c & 255);
const COLORS = [0xe0151b, 0xf5f5f0, 0x2c59cf, 0xf2c230];

// 1. every vehicle's field
{
  const twins = [], cols = [], dark = [], mine = [], off = [], plain = [], own = [], few = [];
  ALL.forEach((M, i) => {
    const color = COLORS[i % COLORS.length], r = race(M, { fieldModel: C.classField(M), playerColor: color }), A = rivals(r), seen = new Set(), sc = new Set();
    for (const c of A) {
      const k = c.m.id + ' ' + key(c);
      if (seen.has(k)) twins.push(`${M.id}: ${k}`); seen.add(k);
      if (sc.has(c.color)) cols.push(`${M.id}: ${c.color.toString(16)}`); sc.add(c.color);
      if (lum(c.color) < 60) dark.push(`${M.id}: ${c.color.toString(16)}`);
      if (Math.hypot((c.color >> 16) - (color >> 16), (c.color >> 8 & 255) - (color >> 8 & 255), (c.color & 255) - (color & 255)) < 70) mine.push(`${M.id}: ${c.color.toString(16)}`);
      const d = DELI.clean(c.deli || {}, c.m); for (const id in c.deli || {}) if (d[id] !== c.deli[id]) off.push(`${c.m.id} ${id}`);
      if (!key(c)) plain.push(`${M.id}: ${c.m.id}`);
    }
    if (r.player.deli || r.player.color !== color) own.push(M.id);
  });
  check(`every vehicle (${ALL.length}): no two rivals of a model with the same parts`, !twins.length, twins.slice(0, 12).join(', '));
  check('… no two of the same colour', !cols.length, cols.slice(0, 12).join(', '));
  check('… none black or very dark', !dark.length, dark.slice(0, 12).join(', '));
  check('… none in the player\'s colour', !mine.length, mine.slice(0, 12).join(', '));
  check('… every part one its car takes', !off.length, [...new Set(off)].slice(0, 20).join(', '));
  check('… every rival with parts', !plain.length, [...new Set(plain)].slice(0, 20).join(', '));
  check('… the player\'s own car as it is', !own.length, own.join(', '));
  check('the sets: every rim a set\'s own, every option the garage has', new Set(C.VIDEZI.map(v => v.platisca)).size === C.VIDEZI.length && C.VIDEZI.every(v => Object.keys(v).every(id => id === 'sc' || (DELI.has(id) && v[id] >= 1 && v[id] <= 16))));
}

// 2. NIZKA, and the largest field
{
  const same = [], many = [];
  for (const M of ALL) for (const [N, low] of [[21, true], [21, false], [100, true], [100, false]]) {
    const A = rivals(race(M, { numAI: N, fieldModel: C.classField(M), videzLow: low })), seen = new Set(), b = new Set();
    for (const c of A) { const k = `${c.m.id} ${key(c)} ${c.color}`; if (seen.has(k)) same.push(`${M.id}/${N}: ${k}`); seen.add(k); if (key(c)) b.add(c.m.id + key(c)); }
    if (b.size > C.VIDEZ_MAX[low ? 0 : 1]) many.push(`${M.id}/${N}${low ? ' NIZKA' : ''}: ${b.size}`);
  }
  check('NIZKA and 100 rivals: two of a model differ by parts or colour', !same.length, same.slice(0, 8).join(', '));
  check(`… at most ${C.VIDEZ_MAX.join(' (NIZKA) and ')} bodies with parts`, !many.length, many.slice(0, 12).join(', '));
}

// 3. qualifying
{
  const M = model('panter'), F = C.classField(M), A = rivals(race(M, { numAI: 7, fieldModel: F })), by = (c) => `${c.m.id} ${c.color.toString(16)} ${key(c)}`;
  const Q = [0, 1, 2, 3, 4, 5, 6].map(k => race(M, { numAI: 7, aiOrder: [k], noPlayer: true, fieldModel: F, laps: 1 }).cars[0]);
  check('qualifying: each rival as in its race', A.map(by).sort().join() === Q.map(by).sort().join(), Q.map(by).join('; '));
}

// 4. the driving
{
  // (the same field without its mark (classField's razred): no parts)
  const run = (id, plain) => {
    const M = model(id), r = race(M, { numAI: 9, fieldModel: Object.assign(C.classField(M), plain ? { razred: false } : null), damage: 1 }), out = []; r.start();
    for (let k = 1; k < 40 / DT; k++) { Math.random = seeded(61000 + k); C.aiControl(r.player, r, DT); r.step(DT); if (k % 60 === 0) out.push(r.cars.map(c => [c.m.id, c.x, c.z, c.h, c.vx, c.vz, c.dmg].join()).join(';')); }
    return { s: out.join('|'), deli: r.cars.filter(c => c.deli).length };
  };
  for (const id of ['panter', 'kozorog']) { const a = run(id), b = run(id, true); check(`${id}: 40 s of a race with the parts and without them, the same to the last digit`, a.s === b.s && a.deli >= 8 && !b.deli, `${a.deli} with parts`); }
}

// 5. the other fields
{
  const M = model('kaze'), dressed = (o) => race(M, o).cars.filter(c => c.deli || c.stripeCol != null).length;
  check('no parts without the class\' field (career, championship, title demo)', !dressed({}) && !dressed({ fieldModel: model('lm') }));
  check('game.js: NIZKA asks for fewer', /videzLow: detailTier\(\) === 0/.test(fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8')));
}
Math.random = rnd;
console.log(bad ? `${bad} of ${n} failed` : `All ${n} checks passed.`);
process.exit(bad ? 1 : 0);
