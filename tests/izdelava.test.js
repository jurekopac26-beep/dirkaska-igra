// The tracks' completion (js/izdelava.js, the user, 14. 12. 2026): the one source of the per cent the track screen's row shows where the
// player's rating stood. Every id is a track of the game (js/tracks/<id>.js), each once, its number one of the scale's; none on a frozen
// track (test: true or pending: true: going to be deleted). A track still being finished on its branch may stand there before main has it.
//   node tests/izdelava.test.js
'use strict';
const fs = require('fs'), path = require('path');
const I = require('../js/izdelava.js');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const SOON = ['elcastano'];   // (a started track being finished, the rules of 13. 12.: on main once its PR is in)
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'izdelava.js'), 'utf8');
const blk = (name) => src.slice(src.indexOf('const ' + name + ' = {'), src.indexOf('};', src.indexOf('const ' + name + ' = {')));
const ids = [...blk('BY').matchAll(/^\s*\d+: '([^']*)'/gm)].flatMap(m => m[1].split(/\s+/)).filter(Boolean);
const P = I.all(), dir = path.join(__dirname, '..', 'js', 'tracks');
check('each track once', ids.length === new Set(ids).size && ids.length === Object.keys(P).length, ids.length + ' ids, ' + Object.keys(P).length + ' tracks');
const none = ids.filter(id => !fs.existsSync(path.join(dir, id + '.js')) && SOON.indexOf(id) < 0);
check('every id a track of the game (js/tracks/<id>.js)', !none.length, none.join(' '));
const frozen = ids.filter(id => fs.existsSync(path.join(dir, id + '.js')) && /\b(test|pending): *true/.test(fs.readFileSync(path.join(dir, id + '.js'), 'utf8')));
// (Zürich: rated ahead, while #1757 brings it to main; the menu shows a dash on any frozen track, js/menu.js: the coordination, 14. 12. 2026)
// (Stavrovouni: main's rating of 14. 12., from SOON above; its track file still says pending: true, until the user takes it off)
const AHEAD = ['zurich', 'stavrovouni'];
check('none on a frozen track (but those rated ahead)', frozen.every(id => AHEAD.includes(id)), frozen.join(' '));
const odd = Object.entries(P).filter(([, v]) => !(Number.isInteger(v) && v >= 0 && v <= 100));
check('a whole per cent, 0 to 100', !odd.length, JSON.stringify(odd));
check('Pikes Peak 90, a track not rated: none (a dash in the row)', I.of('pikes') === 90 && I.of('jezero') === null && I.of('nope') === null);
// the cars (the user, 14. 12. 2026): each a model of the game (js/core.js, js/cars/), each once, a whole per cent; KOLIBRI 90, a car not rated: none
const cids = [...blk('CARS').matchAll(/^\s*\d+: '([^']*)'/gm)].flatMap(m => m[1].split(/\s+/)).filter(Boolean), C = I.cars();
const models = new Set([fs.readFileSync(path.join(__dirname, '..', 'js', 'core.js'), 'utf8'), ...fs.readdirSync(path.join(__dirname, '..', 'js', 'cars')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(__dirname, '..', 'js', 'cars', f), 'utf8'))].flatMap(t => [...t.matchAll(/\bid: *'([a-z0-9_]+)', *name: *'/g)].map(m => m[1])));
check('the cars: each once', cids.length === new Set(cids).size && cids.length === Object.keys(C).length, cids.length + ' ids');
const nocar = cids.filter(id => !models.has(id));
check('the cars: every id a model of the game', !nocar.length, nocar.join(' '));
check('the cars: a whole per cent, 0 to 100', Object.values(C).every(v => Number.isInteger(v) && v >= 0 && v <= 100));
check('the cars: KOLIBRI 90, BURJA R7 10, a car not rated: none', I.car('kolibri') === 90 && I.car('rally') === 10 && I.car('ev') === null && I.car('nope') === null);
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
