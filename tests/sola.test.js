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
const order = ['js/tracks/sola.js', 'js/core.js', 'js/world-sola.js', 'js/sola.js', 'js/game.js'].map(f =>
  html.indexOf(f === 'js/world-sola.js' ? 'data-svet="sola" href="' + f : 'src="' + f));   // (the school's world a lazy link, loaded before the first build of theme 'sola': docs/hitro-nalaganje.md)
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
check('the path: 1.86 km (1.84–1.88), not a loop', T.len > 1840 && T.len < 1880 && Math.hypot(T.px[0] - T.px[T.N - 1], T.pz[0] - T.pz[T.N - 1]) > 50, Math.round(T.len) + ' m');
check('the circuit zone: the whole circuit once (844 m ± 4)', Math.abs((Z[1].to - Z[1].from) * T.len - 844) < 4, Math.round((Z[1].to - Z[1].from) * T.len) + ' m');
{ // the town's turns (heading change over 30 m, +: right, as seen from above with x east and z south): J0 left, J1 right, J2 left, J3 left, J4 left
  const hd = (i) => Math.atan2(T.pz[i + 1] - T.pz[i], T.px[i + 1] - T.px[i]), w = Math.round(30 / T.ds), turns = [];
  let lastS = -1e9;
  for (let i = Math.round(Z[2].from * (T.N - 1)) - w; i + w + 1 < T.N; i++) {
    let a = hd(i + w) - hd(i); a = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(a) > 1.2 && i * T.ds - lastS > 60) { turns.push(a > 0 ? 'R' : 'L'); lastS = i * T.ds; }
  }
  check('the town route: J0 left, J1 right, J2 left, J3 left, J4 left', turns.join('') === 'LRLLL', turns.join(''));
}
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

// 4b. a recording of the drive opened (js/game.js rrpOpen): the hidden track there while it is open, its ground, but no drive (no part's made)
{ let made = 0; S.add({ id: 'x-made', made() { made++; } });
  check('posnetek: another track is not the school\'s, nothing changes', S.posnetek('jezero', 'bled') === null && S.stop() === null && !C.TRACKS.some(d => d.id === 'sola'));
  const d = S.posnetek('sola', 'jezero'); S.drop();
  check('posnetek: the hidden track in Core.TRACKS while the recording is open (drop leaves it), no drive on', d && d.id === 'sola' && C.TRACKS.some(x => x.id === 'sola') && !S.cur);
  T.free = T.ground2 = T.surf2 = null; S.made({ track: T, player: {} });
  check('posnetek: made() lays the ground only, no part starts, over() never', !!T.free && T.ground2(0, 0) === 0 && T.surf2(T.px[400], T.pz[400], 0) === 0 && made === 0 && !S.cur && !S.over());
  S.posnetek('sola', 'sola');
  check('posnetek closed: back to the track before it (never to the school\'s own), the hidden track out', S.stop() === 'jezero' && S.stop() === null && (S.drop(), !C.TRACKS.some(x => x.id === 'sola')));
  S.posnetek('sola', 'jezero'); S.go('sola');
  check('the drive begun over an open recording: the drive on, still back to the track before; no recording opened over a drive', !!S.cur && S.posnetek('sola', 'bled') === null && S.stop() === 'jezero'); S.drop(); }

// 5. the hooks for the later parts: world, replaces, props, ground, bank, frame, info
global.THREE = { Group: class { constructor() { this.children = []; this.name = ''; } add(c) { this.children.push(c); } } };
const inBox = (x, z) => Math.abs(x - T.px[700]) < 5 && Math.abs(z - T.pz[700]) < 5, seen = [];
S.add({ id: 'x-hooks', replaces: ['mesto'], props: (c) => [{ kind: 'cone', x: 1, z: 2, by: c.def.id }],
  world: (root, tex, api, c) => { root.add({ name: 'mesh' }); return { props: [{ kind: 'bale', x: 3, z: 4 }], frame: (cam) => seen.push(cam) }; },
  ground: (x, z) => inBox(x, z) ? 2 : NaN,
  bank: (x, z, o) => { if (!inBox(x, z)) return false; o.sl = 0.1; o.nx = 1; o.nz = 0; return true; } });
S.add({ id: 'x-broken', world: () => { throw new Error('test'); } });
check('replaces: the zones a part draws itself', S.replaced().has('mesto') && !S.replaced().has('steza'));
const root = new THREE.Group(), errs = console.error; console.error = () => {};
const W = S.world(root, {}, { T });
console.error = errs;
const grp = root.children.find(c => c.name === 'sola-x-hooks');
check('world: each part builds into its own group (named sola-<id>, in the root); one that throws breaks nothing', !!grp && grp.children.length === 1 && !!root.children.find(c => c.name === 'sola-x-broken'), root.children.map(c => c.name).join());
check('world: the props from world() and from del.props (a list or a function of ctx) together', W.props.length === 2 && W.props.some(p => p.kind === 'bale') && W.props.some(p => p.kind === 'cone' && p.by === 'sola'), JSON.stringify(W.props));
S.frame('cam1');
check('frame: a part\'s frame(cam) every frame', seen.join() === 'cam1');
check('ground: a part\'s height where it has one, 0 elsewhere (the world\'s groundH)', S.ground(T.px[700], T.pz[700]) === 2 && S.ground(T.px[100], T.pz[100]) === 0);
S.go('jezero'); S.made({ track: T, player: { finished: false, q: { s: 0 } } });
const bo = { sl: 0, nx: 0, nz: 0 };
check('made: track.ground2 and track.bank2 from the parts (flat and level elsewhere)', T.ground2(T.px[700], T.pz[700], 0) === 2 && T.ground2(T.px[100], T.pz[100], 0) === 0 &&
  T.bank2(T.px[700], T.pz[700], bo).sl === 0.1 && bo.nx === 1 && T.bank2(T.px[100], T.pz[100], bo).sl === 0 && bo.nx === 0);
const I = { autoReset: true, render: { calls: 5, triangles: 100, lines: 0, points: 0 }, reset() { this.render = { calls: 0, triangles: 0, lines: 0, points: 0 }; } };
global.Render = { info: () => I };
const i0 = S.info();
I.render = { calls: 7, triangles: 10, lines: 1, points: 2 }; S.frame('cam2');
const i1 = S.info();
check('info: zeros at first (the count starts), then the last frame\'s draw calls and vertices (3 × triangles + 2 × lines + points)', i0.calls === 0 && i0.verts === 0 && I.autoReset === false && i1.calls === 7 && i1.verts === 34 && I.render.calls === 0, JSON.stringify([i0, i1]));
S.stop(); S.drop();
check('stop: renderer.info back on its own reset (info() off a drive leaves it), the frame hooks dropped', I.autoReset === true && S.info().calls === 0 && I.autoReset === true && (S.frame('cam3'), !seen.includes('cam3')));
delete global.Render;
S.parts.splice(S.parts.findIndex(p => p.id === 'x-hooks'), 1);

// 6. Jezero and Toskana
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}

console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
