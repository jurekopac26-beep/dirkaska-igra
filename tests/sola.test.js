// Šola vožnje · vožnja skozi šolo (T1: ogrodje), no browser: the hidden track 'sola' (js/tracks/sola.js) is on no list of tracks; its
// def (open, flat, three zones over the whole path); js/sola.js: the parts' registry, the zones, the card, the drive's start and stop
// with a stand-in for the game's bridge (the hidden track in Core.TRACKS only for the drive), the track hooks of a free map on a real
// Core.Track (the map's edge, flat ground, asphalt on the plates and grass off them, the solid bodies); Jezero and Toskana still there.
//   node tests/sola.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
const Lang = require(path.join(ROOT, 'js', 'lang.js'));
global.Lang = Lang;
const S = require(path.join(ROOT, 'js', 'sola.js'));

// 1. the hidden track: on no list
const ids = C.TRACKS.map(d => d.id);
check('sola is not in Core.TRACKS (nor in TRACK_DEFS: not on the menu, the career, a random choice, the tests over all tracks)', !ids.includes('sola'), ids.length + ' tracks');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const order = ['js/tracks/sola.js', 'js/core.js', 'js/world-sola.js', 'js/sola.js', 'js/game.js'].map(f => html.indexOf('src="' + f));
check('index.html loads the track before core.js, the world and js/sola.js before game.js', order.every(i => i >= 0) && order[0] < order[1] && order[3] < order[4], JSON.stringify(order));
const stubs = ['svet-parkirisce', 'svet-steza', 'svet-mesto', 'svet-okolje', 'vodenje', 'telesa', 'stebricki', 'naloge-parkirisce', 'tekmeci-steza', 'ulicna', 'hud', 'izid'];
check('the twelve parts (js/sola/*.js) are there and linked in index.html', stubs.every(s => fs.existsSync(path.join(ROOT, 'js', 'sola', s + '.js')) && html.includes('src="js/sola/' + s + '.js')), stubs.filter(s => !html.includes('js/sola/' + s)).join(', '));
check('css/sola.css linked', html.includes('href="css/sola.css'));
check('no track file other than sola is hidden', fs.readdirSync(path.join(ROOT, 'js', 'tracks')).filter(f => f !== 'sola.js' && /\bhidden:\s*true\b/.test(fs.readFileSync(path.join(ROOT, 'js', 'tracks', f), 'utf8'))).length === 0);

// 2. the def
const Z = DEF.zones || [];
check('the def: id sola, hidden, open (no laps), theme sola, made up (no test, no pending)', DEF.id === 'sola' && DEF.hidden === true && DEF.open === true && DEF.theme === 'sola' && !DEF.test && !DEF.pending);
check('three zones (parkirisce, steza, mesto) over the whole path, in order', Z.map(z => z.id).join() === 'parkirisce,steza,mesto' && Z[0].from === 0 && Z[2].to === 1 && Z[0].to === Z[1].from && Z[1].to === Z[2].from && Z.every(z => z.hw > 2), JSON.stringify(Z));
const T = new C.Track(DEF);
check('the path: 1.5–2.6 km, not a loop', T.len > 1500 && T.len < 2600 && Math.hypot(T.px[0] - T.px[T.N - 1], T.pz[0] - T.pz[T.N - 1]) > 50, Math.round(T.len) + ' m');
check('the English name', DEF.en && DEF.en.name === 'Driving school');

// 3. the registry and the zones
check('Sola.add: a part once, by its id', S.add({ id: 'x-test' }) && !S.add({ id: 'x-test' }) && !S.add({}) && !!S.parts.find(p => p.id === 'x-test'));
S.add({ id: 'x-en', en: { 'Preizkus šole (test)': 'School test' } });
check('Sola.add brings the part\'s English (Lang.add), a text already there stays', Lang.EN['Preizkus šole (test)'] === 'School test' && (Lang.add({ 'Vožnja skozi šolo': 'X' }), Lang.EN['Vožnja skozi šolo'] === 'Drive through the school'));
check('Sola.zone: the parking lot at the start, the circuit in the middle, the town at the end', S.zone(1, T).id === 'parkirisce' && S.zone(T.len * 0.4, T).id === 'steza' && S.zone(T.len * 0.9, T).id === 'mesto' && S.zone(T.len, T).id === 'mesto');
check('the card: its button sola-go, the English strings in js/lang.js', /data-act="sola-go"/.test(S.card()) && ['Vožnja skozi šolo', 'Ena vožnja brez krogov: parkirišče, dirkališče in mesto.', 'Parkirišče · steza · mesto', 'Vožnja skozi šolo je končana.'].every(k => Lang.EN[k]));

// 4. the drive with a stand-in bridge: go → the hidden track in Core.TRACKS; made → the hooks; stop/drop → out again
const log = [];
S.init({ start: (id) => log.push('start:' + id), act: (a) => log.push('act:' + a), msg: (t) => log.push('msg:' + t) });
check('no drive: stop() is null, made() leaves a track alone', S.stop() === null && (S.made({ track: T, player: {} }), !T.free));
S.go('jezero');
check('go: the hidden track in Core.TRACKS for the drive, the bridge starts sola', C.TRACKS.some(d => d.id === 'sola') && log.includes('start:sola') && !!S.cur, log.join());
const race = { track: T, player: { finished: false, q: { s: 0 } } };
S.add({ id: 'x-body', bodies: [{ x: T.px[100], z: T.pz[100], r: 0.5 }] });
S.made(race);
const out = [0, 0, 0];
check('made: a free map with the path\'s box as its edge', Array.isArray(T.free) && T.free.length === 4 && T.free[0] < T.px[0] && T.free[1] > T.px[0] && T.free[2] < T.pz[0] && T.free[3] > T.pz[0], JSON.stringify(T.free));
check('made: flat ground, no bank', T.ground2(T.px[300], T.pz[300], 0) === 0 && T.bank2(0, 0, { sl: 1, nx: 1, nz: 1 }).sl === 0);
const offX = T.px[500] + T.nx[500] * 15, offZ = T.pz[500] + T.nz[500] * 15;
check('made: asphalt on the path (each zone), grass well off it', [10, 400, 800].every(i => T.surf2(T.px[i], T.pz[i], 0) === 0) && T.surf2(offX, offZ, 0) === 2 && T.surf2(T.free[0] + 1, T.free[2] + 1, 0) === 2);
check('made: a part\'s solid body is a wall (normal out of it, depth), elsewhere none', T.wall2(T.px[100] + 0.2, T.pz[100], 0, out) && Math.abs(out[0] - 1) < 1e-6 && Math.abs(out[2] - 0.3) < 1e-6 && !T.wall2(T.px[400], T.pz[400], 0, out), JSON.stringify(out));
S.step(0.5, { q: { s: T.len * 0.5 } });
check('step: the drive\'s clock and the player\'s zone', S.ctx.t === 0.5 && S.ctx.zone.id === 'steza');
check('over: not before the end', S.over() === false);
race.player.finished = true;
check('over: at the end once (the message), then no more', S.over() === true && S.over() === false && log.some(l => /^msg:/.test(l)));
check('drop while driving: the track stays', (S.drop(), C.TRACKS.some(d => d.id === 'sola')));
check('stop: back to the track before (jezero), the drive off', S.stop() === 'jezero' && !S.cur);
S.drop();
check('drop: the hidden track out of Core.TRACKS again', !C.TRACKS.some(d => d.id === 'sola'));

// 5. Jezero and Toskana
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}

console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
