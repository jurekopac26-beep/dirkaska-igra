// The winter records of the tracks that lost their winter (def.noWinter, docs/tropi-brez-zime.md) cleared out of the player's saved game (Shramba.brezZime,
// js/shramba.js, called by js/game.js before it reads the records), without the browser: a store of our own.
// @run 5 s
// @run with ^js/(shramba|game)\.js$
// @run with ^js/tracks/[a-z0-9]+\.js$
// Checked here:
// - only the winter time trials of these tracks (with their boards) and their ghosts go; the dry, the rain and the race records, every other track's, and
//   every other key stay the same to the last character: money, the career, the achievements, the counts, the settings, the missions' records
// - by name, whatever the flags say: the nine tracks added on 29. 12. 2026 lose only their winter times, the six that keep the winter lose nothing
// - a second start writes nothing; a save with nothing of the kind is not written at all; an old save (no physics in the key) works
// - a broken save is left exactly as it is, without an error; a storage that refuses to write too
// - an old copy put back and an old profile's keys are cleared at the next start; neither leaderboard writes the times back into the records
//   node tests/brez-zime-izbris.test.js
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const Shramba = require('../js/shramba.js'), Lestvica = require('../js/lestvica.js'), { loadCore } = require('./lib/core.js');
const C = loadCore(), checks = [], ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail }), J = JSON.stringify;

// a localStorage that counts its writes (deny: refuses them)
function store(o, deny) {
  const m = new Map(Object.entries(o)); let w = 0;
  return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem(k, v) { if (deny) throw Object.assign(new Error('denied'), { name: 'SecurityError' }); w++; m.set(k, String(v)); }, removeItem(k) { if (m.delete(k)) w++; },
    get writes() { return w; }, all: () => Object.fromEntries(m) };
}
const run = (S) => { Shramba.use(S); const n = Shramba.brezZime(C.TRACKS); Shramba.use(null); return n; };
const T = (t) => ({ bestTime: t, bestSplits: [t / 2, t], board: [{ name: 'Miha', car: 'Taifun', carId: 'taifun', time: t, splits: [t / 2, t], date: 1764000000000, upg: null }] });
const NW = C.TRACKS.filter(d => d.noWinter), base = (d) => d.recId || d.id;

// every track's records as the game keys them: the race, the dry and wet time trials (stay), the winter ones (go on a track without winter)
const stay = {}, gone = {}, ghStay = {}, ghGone = {};
for (const d of C.TRACKS) {
  const b = base(d), tt = d.timeTrial ? b : b + '-tt';
  if (!d.timeTrial) stay[b + '@cs'] = { bestLap: 91.25, bestRace: 300.125, bestPos: 1 };
  for (const p of ['cs', 'nova']) for (const wet of ['', '-wet']) {
    stay[tt + wet + '@' + p] = T(101.375); ghStay['tdgp-ghost-' + tt + wet + '@' + p] = '{"v":1}';
    (d.noWinter ? gone : stay)[tt + '-winter' + wet + '@' + p] = T(120.0625); (d.noWinter ? ghGone : ghStay)['tdgp-ghost-' + tt + '-winter' + wet + '@' + p] = '{"v":2}';
  }
}
stay['sepang-traffic@cs'] = { bestRace: 200.5 }; gone['sepang-tt_5-winter@cs'] = T(500.5); ghGone['tdgp-ghost-sepang-tt_5-winter@cs'] = '{}'; gone['ella-tt-winter'] = T(130.5);   // (other laps; an old save's key, no physics)
const mix = {}, A = Object.keys(stay), B = Object.keys(gone);   // (the two kinds mixed, the order of the rest kept)
A.forEach((k, i) => { mix[k] = stay[k]; if (B[i]) mix[B[i]] = gone[B[i]]; });
const REST = { 'tdgp-career': '{"money":123456,"cars":["taifun"],"upg":{}}', 'tdgp-stats': '{"races":9,"tt":7,"gold":3,"goldT":{"sepang":1},"ach":{"zima":1},"tracks":{"sepang":4}}',
  'tdgp-settings': '{"season":"winter","track":"sepang"}', 'tdgp-fghost-sepang': '{"n":"Ana"}', 'tdgp-pklegend-c4-taifun': '{}', 'tdgp-lp': '{"on":1}', 'tdgp-lp-me': '{"seen":true,"mine":{"sepang-tt-winter@cs":[120063,0,null]}}',
  'tdgp-sl': '{"ok":1}', 'tdgp-sl-vrsta': '[]', 'rra-misije': '{"17":{"stars":3}}', 'drugo': 'x' };
const full = { ...REST, ...ghStay, ...ghGone, 'tdgp-records': J({ tracks: mix, champ: { titles: 2 }, bestLap: 88.5 }) };
const want = { ...REST, ...ghStay, 'tdgp-records': J({ tracks: stay, champ: { titles: 2 }, bestLap: 88.5 }) };
const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]);

{
  const S = store(full), n = run(S), d = diff(S.all(), want);
  ok(`the winter records of the ${NW.length} tracks without winter gone, everything else the same to the last character`, NW.length > 0 && n === B.length && !d.length, `${n} of ${B.length}; ` + d.slice(0, 5).join(' '));
  const w = S.writes, n2 = run(S);
  ok('a second start: nothing to do, nothing written', n2 === 0 && S.writes === w && !diff(S.all(), want).length, `${n2}, ${S.writes - w} writes`);
}
{
  // by name: the records' keys written out (recId), not built from the flags
  const nine = ['batangas', 'livorno', 'pembrey', 'sacalobra2', 'santoantao2', 'portomoniz', 'riohondo', 'kanaba2', 'ngorongoro'], six = ['kildare2', 'bathurst2', 'rastro2', 'cusco', 'ghoufi2', 'mapileng2'];
  const real = nine.concat(six).filter(b => !C.TRACKS.some(d => base(d) === b)), tr = {}, left = {}, gh = {}, ghLeft = {}, put = (k, v, g, keep) => { tr[k] = v; gh['tdgp-ghost-' + k] = g; if (keep) { left[k] = v; ghLeft['tdgp-ghost-' + k] = g; } };
  for (const b of nine.concat(six, 'vrsic')) {
    put(b + '@cs', { bestLap: 95.5, bestPos: 1 }, 'r', true); put(b + '-tt@cs', T(100.5), 's', true); put(b + '-tt-wet@cs', T(110.5), 'd', true); put(b + '-traffic@cs', { bestRace: 210.5 }, 't', true);
    put(b + '-tt-winter@cs', T(120.5), 'z', !nine.includes(b)); put(b + '-tt-winter-wet@nova', T(130.5), 'n', !nine.includes(b));
  }
  const S = store({ ...REST, ...gh, 'tdgp-records': J({ tracks: tr }) }), n = run(S), all = S.all(), d = diff(all, { ...REST, ...ghLeft, 'tdgp-records': J({ tracks: left }) }), T1 = JSON.parse(all['tdgp-records']).tracks;
  ok('the nine tracks of 29. 12.: only their winter and snow times gone, the dry, the rain, the race and the traffic ones the same', !real.length && n === 18 && !d.length && nine.every(b => T1[b + '-tt@cs'] && T1[b + '-tt-wet@cs'] && !T1[b + '-tt-winter@cs'] && !T1[b + '-tt-winter-wet@nova']), `${n}; ${real.concat(d).slice(0, 5).join(' ')}`);
  ok('Kildare, Bathurst, Rastro, Cusco, Ghoufi, Mã Pí Lèng and Vršič: the winter and the snow times and their ghosts stay', six.concat('vrsic').every(b => J(T1[b + '-tt-winter@cs']) === J(T(120.5)) && J(T1[b + '-tt-winter-wet@nova']) === J(T(130.5)) && all['tdgp-ghost-' + b + '-tt-winter@cs'] === 'z'));
  ok('the career, the achievements, the counts and the settings the same to the last character', Object.keys(REST).every(k => all[k] === REST[k]));
}
{
  const S = store(want); ok('a save without such records: not written', run(S) === 0 && S.writes === 0);
  const E = store({}); ok('a new player\'s empty storage: nothing written', run(E) === 0 && E.writes === 0);
  const O = { 'tdgp-records': '{ "bestLap": 80.10, "bestRace": 250 }' }, o = store(O); ok('a very old save (no tracks in it): as it was', run(o) === 0 && !o.writes && !diff(o.all(), O).length);
  const L = store({ 'tdgp-records': '{"tracks":{"sepang":{"bestLap":95.5},"sepang-tt-winter":{"bestTime":120.5},"spa-tt-winter":{"bestTime":150.5}}}' });
  ok('an old save, no physics in its keys: only the winter one of these tracks gone', run(L) === 1 && L.getItem('tdgp-records') === '{"tracks":{"sepang":{"bestLap":95.5},"spa-tt-winter":{"bestTime":150.5}}}', L.getItem('tdgp-records'));
}
{
  const G = { 'tdgp-ghost-sepang-tt-winter@cs': '{}' }, off = [];
  for (const v of ['', '{', '{"tracks":{"sepang-tt-winter@cs":{"bestTime":1', 'null', '7', '"a"', '[]', '{"tracks":null}', '{"tracks":[1]}', '{"tracks":"x"}']) {
    const F = { ...G, 'tdgp-records': v }, S = store(F); let n = -1; try { n = run(S); } catch (e) { off.push(v + ' ' + e.message); continue; }
    if (n || S.writes || diff(S.all(), F).length) off.push(v);
  }
  ok('a broken save: left exactly as it is, no error', !off.length, off.join(' | '));
  const D = store(full, true); let n = -1; try { n = run(D); } catch (_) { }
  ok('a storage that refuses to write: no error, nothing lost', n === 0 && !diff(D.all(), full).length, String(n));
  Shramba.use(null); ok('no storage at all, no tracks: no error', Shramba.brezZime(C.TRACKS) === 0 && Shramba.brezZime(null) === 0);
}
{
  // a copy of the game made before the clearing, put back after it; and an old profile file (js/game.js profImport writes its keys and reloads)
  const S = store(full); Shramba.use(S); const copy = Shramba.collect(); run(S);
  Shramba.use(S); const back = Shramba.apply(copy), again = /sepang-tt-winter@cs/.test(S.getItem('tdgp-records')); run(S);
  ok('an old copy put back: cleared again at the next start, the rest as in the copy', back && again && !diff(S.all(), want).length, diff(S.all(), want).slice(0, 5).join(' '));
  // the friends' leaderboard keeps the player's own times beside: read again after the clearing, it neither shows nor writes back the winter ones
  const tracks = JSON.parse(want['tdgp-records']).tracks, was = J(tracks), me = JSON.parse(REST['tdgp-lp-me']), own = Lestvica.ownTimes(me, tracks, Lestvica.keyTable(C.TRACKS), {});
  ok('the friends\' leaderboard: the records as they were, no winter time of these tracks among those sent', J(tracks) === was && Object.keys(own.t).length > 0 && !Object.keys(own.t).some(k => k in gone));
  const src = ['lestvica.js', 'svet.js'].filter(f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').includes('tdgp-records'));
  ok('neither leaderboard touches the records\' key', !src.length, src.join(' '));
}
{
  const g = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), a = g.indexOf('Shramba.brezZime(Core.TRACKS)'), b = g.indexOf("records = JSON.parse(localStorage.getItem('tdgp-records')");
  ok('the game clears them before it reads the records', a > 0 && b > a, `${a} ${b}`);
}

let bad = 0;
console.log('== brez-zime-izbris');
for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${!c.ok && c.detail ? ' — ' + c.detail : ''}`); }
console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
process.exitCode = bad ? 1 : 0;
