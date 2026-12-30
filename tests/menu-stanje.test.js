// The one list of what the menu does with a frozen track (js/menu-data.js: MENU.ohranjene, MENU.stanje; the user, 24. 12.
// 2026): the kept tracks are shown and chosen as real ones though their files still say test or pending, every other track by its own flags,
// the 36 deleted on 30. 12. 2026 no longer in the game, in no list; the flags themselves (the career, the cups, the race) untouched.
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
const M = global.MENU, KEEP = ['suzuka', 'rio', 'dades', 'hafit', 'kudowa', 'sogeri', 'ouninpohja', 'vrsic'];
const GONE = 'baldy bangsaen beartooth bigsur cpalace detroit espinazo furka giza gora gozd greatalpine grom haivan harju hotham irishtown iroha longford longyearbyen marrakesh maunakea medvode moki monterey mountbuller mulholland newcastle palomar riverside riviera sani toronto townsville troisrivieres uncompahgre'.split(' ');
const by = (id) => C.TRACKS.find(d => d.id === id), flag = (d) => d.test ? 'test' : d.pending ? 'pending' : '';

const gone0 = KEEP.filter(id => !by(id));
check(`the kept tracks: the ${KEEP.length} the user keeps, each in the game`, JSON.stringify([...M.ohranjene].sort()) === JSON.stringify([...KEEP].sort()) && !gone0.length, gone0.join(', '));
check('a kept track may be unfrozen and stay on the list: a real one with its flags or without them', KEEP.every(id => [{ id, test: true }, { id, pending: true }, { id }].every(d => M.stanje(d) === '')) && M.stanje({ id: 'nova' }) === '');
check('shown as real ones: neither TEST nor PENDING', KEEP.every(id => M.stanje(by(id)) === ''));
const back = GONE.filter(id => by(id) || fs.existsSync(path.join(ROOT, 'js', 'tracks', id + '.js')));
check(`the ${GONE.length} deleted tracks: not in the game, no file of theirs, none of them kept`, GONE.length === 36 && new Set(GONE).size === 36 && !back.length
  && !GONE.some(id => KEEP.concat('jezero', 'toskana', 'london', 'monaco', 'koli').includes(id)), back.join(', '));
const row = ['corners', 'lens', 'shapes', 'ncorners', 'mere'].flatMap(k => (Array.isArray(M[k]) ? M[k] : Object.keys(M[k] || {})).filter(id => !by(id)).map(id => k + ': ' + id));
check('the menu\'s tables have rows only of the game\'s tracks', !row.length, row.join(', '));
const other = C.TRACKS.filter(d => !KEEP.includes(d.id)), off = other.filter(d => M.stanje(d) !== flag(d)).map(d => d.id);
check(`every other track (${other.length}) by its own flags; Jezero and Toskana stay hidden`, !off.length && ['jezero', 'toskana'].every(id => by(id) && M.stanje(by(id))), off.join(', '));
const game = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), menu = fs.readFileSync(path.join(ROOT, 'js', 'menu.js'), 'utf8');
check('the game and the menu ask the one list', /MENU\.stanje\(/.test(game) && /\.stanje\(/.test(menu));
check('the cups go by the flags themselves, and without a track that is gone', /champHid = [^\n]*!d \|\| !!d\.test \|\| !!d\.pending/.test(game));

console.log(`\n${n - bad}/${n} passed`);
process.exit(bad ? 1 : 0);
