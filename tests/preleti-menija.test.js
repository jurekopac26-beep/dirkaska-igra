// Every track the menu shows has both flyovers: camera 1 (the map from above, the point running along it) and camera 2 (the video), and
// all the videos are shot by one and the same camera (the user, 26. 12. 2026: »naredi da imajo vse proge prelete kamera1 in kamera2 …
// narejeni na vseh progah iz enake visine«): maketa-menija/orodja/kamera.json, no track with a height, a distance or a speed of its own.
// What is missing or shot otherwise is drawn by one command: cd maketa-menija/orodja && node preleti.mjs (docs/preleti-menija.md).
//   node tests/preleti-menija.test.js
// @run 5 s
// @run with ^js/tracks/|^js/(menu-data|menu|routes|intro-data|game)\.js$|^assets/maps/|^maketa-menija/orodja/(kamera|flyovers|posneto)\.json$
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');

// Not done yet: they wait for the user's answer (the height of the one camera; may the frozen ones be drawn). A track that is done must
// leave the list, the test says which, so the list only gets shorter; empty = every track of the menu has both.
const WAITS = {
  map: ['rio', 'sogeri'],
  video: ['dades', 'hafit', 'kudowa', 'london', 'rio', 'sipka', 'sogeri', 'zurich'],
  camera: ['aguascalientes', 'caracoles', 'eljem', 'monaco', 'ouninpohja', 'sosnova', 'suzuka', 'ujarras', 'vrsic'],
  course: ['eljem', 'killar', 'mapileng', 'savusavu', 'ujarras'],   // (the track was made anew: its map is of the new course, its video still of the old one)
  dot: 70,   // (how many videos still have the old point, larger where the camera was nearer: all are drawn anew after the rounds of graphics, January 2027)
};

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const file = (...p) => path.join(ROOT, ...p), read = (...p) => fs.readFileSync(file(...p), 'utf8'), json = (...p) => JSON.parse(read(...p));
const map = (f) => file('assets', 'maps', f), has = (f) => fs.existsSync(map(f));
const C = loadCore();
global.window = global;
for (const f of ['menu-data', 'routes', 'intro-data']) require(file('js', f + '.js'));
const M = global.MENU, R = global.ROUTES, TOOLS = ['maketa-menija', 'orodja'];
const camera = json(...TOOLS, 'kamera.json'), rows = new Map(json(...TOOLS, 'flyovers.json')), made = json(...TOOLS, 'posneto.json').proge;
const ids = C.TRACKS.filter(d => !d.variantOf && !d.hidden && M.stanje(d) === '').map(d => d.id);

// `wrong(id)` says what is wrong with a track, '' when all is well; a track on the list `waits` must still be wrong.
const every = (name, waits, list, wrong) => {
  const w = list.map(id => [id, wrong(id)]), out = w.filter(([id, x]) => x && !waits.includes(id)), done = waits.filter(id => !w.some(([i, x]) => i === id && x));
  check(`${name}: ${w.filter(([, x]) => !x).length} of ${list.length}${waits.length ? `, ${waits.length} wait` : ''}`, !out.length && !done.length,
    [out.map(([id, x]) => `${id}: ${x}`).join('; '), done.length && `take off the list WAITS: ${done.join(', ')}`].filter(Boolean).join('; '));
};

every('camera 1, the map from above, dry and rain', WAITS.map, ids, (id) => {
  if (!R[id] || !(R[id].len > 0) || !R[id].top) return 'not in js/routes.js';
  return (M.wideMaps[id] !== undefined ? ['wide-', 'isle-'] : ['top-']).flatMap(p => [p + id + '.webp', p + id + '-rain.webp']).filter(f => !has(f)).map(f => 'no ' + f).join(', ');
});
every('camera 2, the video, its first picture and its frames', WAITS.video, ids, (id) =>
  [...['webm', 'webp'].map(e => `fly-${id}.${e}`).filter(f => !has(f)), ...(R[id] && R[id].fly && R[id].fly.frames.length ? [] : ['frames in js/routes.js'])].map(x => 'no ' + x).join(', '));

// The globe puts a map on the Earth by its `top.fit` (js/intro-data.js): it must be of the map that is there now (its metres a pixel say so).
const X = global.INTRO, placed = ids.filter(id => R[id] && R[id].top && X[id] && X[id].top);
every('the map lies on the globe where it was drawn', [], placed, (id) => {
  const t = R[id].top, m = 1 / Math.hypot(...X[id].top.fit.slice(0, 2));
  return t.W === X[id].top.W && t.H === X[id].top.H && Math.abs(m / t.mpp - 1) < 0.01 ? '' : `the fit of another map (${m.toFixed(2)} m a pixel, the map ${t.mpp}): node preleti.mjs ${id} --samo 1 --znova`;
});

// One camera. What a video was shot with is written down by the command that drew it (posneto.json): its record must be of this very file.
const KEYS = ['up', 'back', 'ahead', 'speed'], shot = ids.filter(id => R[id] && R[id].fly && has(`fly-${id}.webm`));
every(`one camera for all the videos (${KEYS.map(k => k + ' ' + camera[k]).join(', ')})`, WAITS.camera, shot, (id) => {
  const b = made[id];
  if (!b) return 'not in posneto.json: draw it with preleti.mjs';
  if (Math.abs(b.kb - fs.statSync(map(`fly-${id}.webm`)).size / 1024) > 1 || b.slik !== R[id].fly.frames.length) return 'another video than the one written down: node preleti.mjs ' + id;
  return [...KEYS.filter(k => b[k] !== camera[k]).map(k => `${k} ${b[k]}`), b.start && 'a start of its own', b.loop === 0 && 'not a loop'].filter(Boolean).join(', ');
});
// And one point, as large in every picture (kamera.json: dot, of the picture's height); posneto.json says the size of an old one (tocka, px).
const old = shot.filter(id => made[id] && made[id].tocka).map(id => made[id].tocka);
check(`the point is as large in every video: ${shot.length - old.length} of ${shot.length}, ${WAITS.dot} wait`, old.length === WAITS.dot,
  old.length === WAITS.dot ? (old.length ? `the old ones ${Math.min(...old)} to ${Math.max(...old)} px, the new ${Math.round(camera.dot * 432)}` : '') : `now ${old.length} have the old one: write that into WAITS.dot`);
// The point on the map goes by the video's frames, so the video must be of the map's course; where it is not, the point runs by itself.
const menu = read('js', 'menu.js'), end = (r) => Math.round(r.fly.frames[r.fly.frames.length - 1][0]);
every('the video shows the course of the map', WAITS.course, shot, (id) =>
  Math.abs(end(R[id]) - R[id].len) > 30 ? `the video ends at ${end(R[id])} m, the map at ${Math.round(R[id].len)} m` : '');
const own = /const flySame = (.+);/.exec(menu), same = own && (0, eval)(own[1]);
const lost = same ? shot.filter(id => same(R[id]) === WAITS.course.includes(id)) : [];
check('the point on the map goes by the video only where it is of the same course (js/menu.js: flySame)', !!same && !lost.length, same ? lost.join(', ') : 'flySame not found');
// The same, measured on the video itself: at the one speed it runs the whole track of the map.
every('the video runs the whole map at the one speed', [], shot.filter(id => !WAITS.camera.includes(id) && !WAITS.course.includes(id)), (id) => {
  const f = R[id].fly, m = f.frames.length / f.fps * camera.speed, off = Math.abs(m - R[id].len);
  return off > Math.max(60, R[id].len * 0.02) ? `${Math.round(m)} m of video, ${Math.round(R[id].len)} m of map` : '';
});

const OWN = ['places', 'alt', 'kbps', 'season', 'keepWide'];   // (what a row may say: the places' names, their heights, the size of the file, the time of the year)
const extra = [...rows].map(([id, r]) => [id, Object.keys(r || {}).filter(k => !OWN.includes(k))]).filter(([, k]) => k.length), none = ids.filter(id => !rows.has(id));
check('flyovers.json: a row for every track of the menu, none with a camera of its own', !extra.length && !none.length, [extra.map(([id, k]) => `${id}: ${k.join(' ')}`).join('; '), none.length && 'no row: ' + none.join(', ')].filter(Boolean).join('; '));
const run = /const RUN = \{ v: (\d+)/.exec(menu);
check('the point on a map without a video runs at the speed of the videos (js/menu.js: RUN.v)', !!run && +run[1] === camera.speed, run ? run[1] + ' m/s' : 'RUN not found');

console.log(`${n - bad}/${n} passed`);
process.exit(bad ? 1 : 0);
