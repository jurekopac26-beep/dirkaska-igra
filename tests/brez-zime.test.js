// The tracks where it never snows on the road (def.noWinter; docs/tropi-brez-zime.md, decided on 4. 12. 2026), without the browser. The menu, the race and the
// old winter times on such a track: tests/browser/menu.test.mjs.
// @run 5 s
// @run with ^js/tracks/[a-z0-9]+\.js$
// @run with ^js/missions/m\d+\.js$
// @run with ^js/lestvica\.js$
// Checked here:
// - the flag is on exactly the 21 tracks whose climate was confirmed at its source, and on none of the nine still waiting for theirs, of the six that keep
//   the winter on purpose, or of the frozen ones
// - no such track is one of the north (defSeason winter), and no mission that is driven in winter is on one
// - the friends' leaderboard (js/lestvica.js) has no winter keys for these tracks and does not send a winter time driven there before; every other key and
//   time as before
//   node tests/brez-zime.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');

const C = loadCore(), checks = [], ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail });
const BREZ = ['sepang', 'buriram', 'lombok', 'ella', 'sakhir', 'lusail', 'eljem', 'mombasa', 'chapman', 'luanda', 'isalo', 'chamarel', 'ujarras', 'portobelo',
  'quezaltepeque', 'aguascalientes', 'canaries', 'tapini', 'savusavu', 'koror', 'vaoala'];
const CAKA = ['batangas', 'livorno', 'pembrey', 'sacalobra', 'santoantao', 'portomoniz', 'riohondo', 'kanaba', 'ngorongoro'];   // (the source closed or silent)
const ZIMA = ['kildare', 'bathurst', 'rastro', 'cusco', 'ghoufi', 'mapileng'];   // (it does snow there: the winter stays)
const by = (id) => C.TRACKS.find(d => d.id === id), on = C.TRACKS.filter(d => d.noWinter), names = on.map(d => d.id);

ok(`the flag is on the ${BREZ.length} confirmed tracks and no other`, names.slice().sort().join() === BREZ.slice().sort().join(),
  'more: ' + names.filter(x => !BREZ.includes(x)).join(' ') + ' | missing: ' + BREZ.filter(x => !names.includes(x)).join(' '));
for (const [what, list] of [['waiting for a source', CAKA], ['with a winter on purpose', ZIMA]]) {
  const off = list.filter(id => !by(id) || by(id).noWinter);
  ok(`the ${list.length} tracks ${what}: in the game, without the flag`, !off.length, off.join(' '));
}
ok('no frozen track has the flag', !on.some(d => d.test || d.pending), on.filter(d => d.test || d.pending).map(d => d.id).join(' '));
ok('no track without winter is one of the north', !on.some(d => d.defSeason), on.filter(d => d.defSeason).map(d => d.id).join(' '));

{
  const dir = path.join(__dirname, '..', 'js', 'missions'), win = [], bad = [];
  for (const f of fs.readdirSync(dir).filter(f => /^m\d+\.js$/.test(f))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8'), m = /\btrack: '(\w+)'/.exec(src);
    if (!/season: 'winter'/.test(src)) continue;
    win.push(f); if (!m || names.includes(m[1])) bad.push(f + ' ' + (m ? m[1] : 'no track'));
  }
  ok(`the ${win.length} missions driven in winter: none on a track without it`, win.length >= 5 && !bad.length, bad.join(' '));
}

{
  const L = require('../js/lestvica.js'), win = (T) => [...T.keys()].filter(k => /-winter/.test(k)).sort();
  const T = L.keyTable(C.TRACKS), all = L.keyTable(C.TRACKS.map(d => Object.assign({}, d, { noWinter: false }))), gone = [...all.keys()].filter(k => !T.has(k));
  ok('the leaderboard: no winter key of a track without winter', !win(T).some(k => names.includes(T.get(k).id)) && names.every(id => gone.some(k => all.get(k).id === id)), gone.length + ' keys gone');
  ok('the leaderboard: only those winter keys are gone, every other key the same', gone.length > 0 && gone.every(k => all.get(k).win && names.includes(all.get(k).id)) && [...T.keys()].every(k => JSON.stringify(T.get(k)) === JSON.stringify(all.get(k)))
    && T.size + gone.length === all.size, `${T.size} + ${gone.length} of ${all.size}`);
  const rec = (t) => ({ bestTime: t, bestLap: t }), tracks = { 'sepang-tt-winter@cs': rec(150.5), 'sepang-tt-winter-wet@cs': rec(160.5), 'sepang-tt@cs': rec(140.5), 'sepang-tt-wet@cs': rec(145.5), 'vrsic-tt-winter@cs': rec(170.5) };
  const was = JSON.stringify(tracks), S = { seen: true, mine: {}, friends: {} }, own = L.ownTimes(S, tracks, T, { now: Date.UTC(2026, 11, 29) });
  ok('the leaderboard: the hidden winter times of Sepang not among the player\'s, its dry and wet ones and another track\'s winter one are', Object.keys(own.t).sort().join() === 'sepang-tt-wet@cs,sepang-tt@cs,vrsic-tt-winter@cs'
    && !Object.keys(S.mine).some(k => /sepang.*winter/.test(k)), Object.keys(own.t).join(' '));
  ok('the leaderboard: the records themselves untouched', JSON.stringify(tracks) === was);
}

let bad = 0;
console.log('== brez-zime');
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${!c.ok && c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
