// The one list of what the menu does with a frozen track (js/menu-data.js: MENU.ohranjene, MENU.stanje; Core.IZBRIS; the user, 24. 12.
// 2026): the kept tracks are shown and chosen as real ones though their files still say test or pending, the 36 about to be deleted only behind
// NEUPORABNO, every other track by its own flags; the flags themselves (the career, the cups, the race) untouched.
//   node tests/menu-stanje.test.js
// @run 5 s
// @run with ^js/tracks/|^js/(menu-data|menu|game)\.js$
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
global.window = global;
require(path.join(ROOT, 'js', 'menu-data.js'));
const M = global.MENU, KEEP = ['suzuka', 'rio', 'dades', 'hafit', 'kudowa', 'sogeri', 'ouninpohja', 'vrsic'], GONE = C.IZBRIS;
const by = (id) => C.TRACKS.find(d => d.id === id), flag = (d) => d.test ? 'test' : d.pending ? 'pending' : '';

const gone0 = KEEP.filter(id => !by(id));
check(`the kept tracks: the ${KEEP.length} the user keeps, each in the game`, JSON.stringify([...M.ohranjene].sort()) === JSON.stringify([...KEEP].sort()) && !gone0.length, gone0.join(', '));
check('a kept track may be unfrozen and stay on the list: a real one with its flags or without them', KEEP.every(id => [{ id, test: true }, { id, pending: true }, { id }].every(d => M.stanje(d) === '')) && M.stanje({ id: 'nova' }) === '');
check('shown as real ones: neither TEST nor PENDING', KEEP.every(id => M.stanje(by(id)) === ''));
const gone = GONE.filter(by);   // (deleted by #1756: then no longer in the game)
check(`the tracks about to be deleted (${GONE.length}, ${gone.length} still in the game): marked, hidden behind NEUPORABNO, none of them kept`, GONE.length === 36 && new Set(GONE).size === 36
  && C.TRACKS.every(d => !!d.izbris === GONE.includes(d.id)) && gone.every(id => M.stanje(by(id)) === 'test') && !GONE.some(id => KEEP.concat('jezero', 'toskana', 'london', 'monaco', 'koli').includes(id)));
const other = C.TRACKS.filter(d => !KEEP.includes(d.id) && !GONE.includes(d.id)), off = other.filter(d => M.stanje(d) !== flag(d)).map(d => d.id);
check(`every other track (${other.length}) by its own flags; Jezero and Toskana stay hidden`, !off.length && ['jezero', 'toskana'].every(id => !by(id) || M.stanje(by(id))), off.join(', '));
const game = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), menu = fs.readFileSync(path.join(ROOT, 'js', 'menu.js'), 'utf8');
check('the game and the menu ask the one list', /MENU\.stanje\(/.test(game) && /\.stanje\(/.test(menu));
check('the cups go by the flags themselves, and without a track about to be deleted or gone', /champHid = [^\n]*!d \|\| !!d\.test \|\| !!d\.pending \|\| !!d\.izbris/.test(game));

console.log(`\n${n - bad}/${n} passed`);
process.exit(bad ? 1 : 0);
