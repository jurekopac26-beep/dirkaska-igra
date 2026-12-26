// The flyovers of all the tracks the menu shows, by one command that goes on after a stop: camera 1 (the map from above, on which the point
// runs) and camera 2 (the video, each with the one camera of kamera.json). It draws what is missing or old, puts it into the game (assets/maps/
// top-, wide-, isle-, fly-<id>, js/routes.js) and writes down after every track how it was made (posneto.json: karte, proge), so the next
// call, in another session too, goes on with the next one.
//   cd maketa-menija/orodja
//   node preleti.mjs                      draws the tracks that have no map or no video, one with another camera than kamera.json, one of an
//                                         older course of the track (another length, or its line lies elsewhere by more than 30 m),
//                                         or none yet of the round now on
//   node preleti.mjs --vse                a new round: every map and video again (when the game's graphics have changed); a round that was
//                                         stopped goes on (this or the plain command), a new one starts only when the last one is done.
//                                         The rounds of the two cameras are counted apart (--vse --samo 1: all the maps, no video)
//   node preleti.mjs spa,batangas         only these tracks, if they need it (--znova: even if they do not)
//   node preleti.mjs --kaj                only says what it would draw, and how long it would take
//   node preleti.mjs --popis              only writes the table of docs/preleti-menija.md
//   node preleti.mjs --teren              only makes the real land the videos need (raw/geo), draws none
//                                         (--vse --teren: that of every track; it starts no round)
//   --samo 1                              only camera 1 (the maps), --samo 2 only camera 2 (the videos)
//   --hkrati 2                            so many tracks at once (default 2), each video by PARALLEL browsers (default 3)
//   --zamrznjene monaco,suzuka            puts these too into the game. The files of a frozen test track (tests/golden/testne-proge.json) change
//                                         only on the user's word for that very track; without it what is drawn for it stays in raw/maps.
//
// What it needs it makes itself, in raw/ (not in git): the tracks' lines (geo_tracks.mjs), the real land round them (geo_far.py, geo_lc.py: the
// heights and the land cover from the open data the README names) at the places of lege.json, the borrowed trees (heli.mjs EXPORT). A new
// track of the menu needs its rows first: maps.json, isle.json, flyovers.json, lege.json and MENU.wideMaps, routeMaps (README, steps 6 to 8).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const HERE = path.dirname(new URL(import.meta.url).pathname), GAME = path.join(HERE, '..', '..'), RAW = path.join(HERE, 'raw'), GEO = path.join(RAW, 'geo'), MAPS = path.join(RAW, 'maps'), LOG = path.join(RAW, 'log');
const read = (f) => fs.readFileSync(f, 'utf8'), json = (f) => JSON.parse(read(f)), here = (f) => path.join(HERE, f), game = (f) => path.join(GAME, f), has = (f) => fs.existsSync(f);
const args = process.argv.slice(2), flag = (n) => args.includes('--' + n), value = (n) => { const i = args.indexOf('--' + n); return i < 0 ? '' : args[i + 1] || ''; };
const taken = ['hkrati', 'zamrznjene', 'samo'].map(n => args.indexOf('--' + n) + 1).filter(i => i > 0), ONLY = args.filter((a, i) => !a.startsWith('--') && !taken.includes(i)).flatMap(a => a.split(',')).filter(Boolean);
const CAMERA = json(here('kamera.json')), BOOK = Object.assign({ karte: {} }, json(here('posneto.json'))), PLACES = has(here('lege.json')) ? json(here('lege.json')) : {};
const GUARD = new Set(json(game('tests/golden/testne-proge.json')).proge), ALLOWED = new Set(value('zamrznjene').split(',').filter(Boolean));
const KEYS = ['up', 'back', 'ahead', 'speed'];

// ---- what the menu shows, and what each of its tracks has ----
const { loadCore } = require(game('tests/lib/core.js'));
const C = loadCore(); global.window = global; require(game('js/menu-data.js'));
const routes = () => JSON.parse(read(game('js/routes.js')).match(/window\.ROUTES = (\{.*\});?\s*$/s)[1]);
let ROUTES = routes();
const TRACKS = C.TRACKS.filter(d => !d.variantOf && !d.hidden && global.MENU.stanje(d) === '').map(d => {
  const t = new C.Track(d), run = d.open ? t.raceLen : t.len, line = [];   // (line: the road that is raced, a point every ~10 m from the start)
  for (let k = 0, n = Math.ceil(run / 10); k <= n; k++) { const i = Math.round((t.startS + run * k / n) / t.ds), j = d.open ? Math.min(i, t.N - 1) : i % t.N; line.push([t.px[j], t.pz[j]]); }
  return { id: d.id, name: d.name, m: Math.round(run), frozen: d.test ? 'test' : d.pending ? 'pending' : '', line };
});
const older = (made, now) => Math.abs(made - now) > 30;
// how far (m) the road on a track's map lies from the game's road at its worst point (the length alone does not tell a bend made anew): the map's
// pixels are put onto the game's road by a turn, a scale and a shift, first by the share of the way, then by the nearest points
function off(t) {
  const R = ((ROUTES[t.id] || {}).top || {}).route, L = t.line; if (!R) return 0;
  const n = R.length, way = [0]; for (let i = 1; i < n; i++) way.push(way[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
  const mid = (P, j) => P.reduce((sum, p) => sum + p[j], 0) / n, u = mid(R, 0), v = mid(R, 1);
  let to = way.map(w => L[Math.round(w / way[n - 1] * (L.length - 1))]), worst = 0;
  for (let k = 0; k < 12; k++) {
    const x = mid(to, 0), z = mid(to, 1); let a = 0, b = 0, q = 0;
    R.forEach(([p, r], i) => { a += (p - u) * (to[i][0] - x) + (r - v) * (to[i][1] - z); b += (p - u) * (to[i][1] - z) - (r - v) * (to[i][0] - x); q += (p - u) ** 2 + (r - v) ** 2; });
    a /= q; b /= q; worst = 0;
    to = R.map(([p, r]) => {
      const X = x + a * (p - u) - b * (r - v), Z = z + b * (p - u) + a * (r - v); let near = Infinity, at;
      for (let i = 1; i < L.length; i++) {
        const [c, e] = L[i - 1], dx = L[i][0] - c, dz = L[i][1] - e, m = Math.min(1, Math.max(0, ((X - c) * dx + (Z - e) * dz) / (dx * dx + dz * dz || 1))), far = Math.hypot(c + dx * m - X, e + dz * m - Z);
        if (far < near) { near = far; at = [c + dx * m, e + dz * m]; }
      }
      worst = Math.max(worst, near); return at;
    });
  }
  return worst;
}
const oldMap = (t) => older(ROUTES[t.id].len, t.m) || off(t) > 30;
const map1 = (id) => !!ROUTES[id] && (global.MENU.wideMaps[id] !== undefined ? ['wide-', 'isle-'] : ['top-']).every(p => has(game('assets/maps/' + p + id + '.webp')));
// what a track's row in flyovers.json may set (its names, heights, season, file size; never the camera)
const ROW = ['places', 'alt', 'kbps', 'season', 'keepWide'];
const fly2 = (id) => !!(ROUTES[id] && ROUTES[id].fly) && ['webm', 'webp'].every(e => has(game('assets/maps/fly-' + id + '.' + e)));
// why a track's flyover has to be drawn ('': it need not be)
function why(t) {
  const b = BOOK.proge[t.id];
  if (!fly2(t.id) || !b) return 'nima';
  if (KEYS.some(k => b[k] !== CAMERA[k]) || b.loop === 0 || b.start) return 'kamera';   // (start: the first seconds from nearer)
  if (older(b.m, t.m) || b.stara) return 'proga';   // (stara: shot on the course of a map that has been drawn anew since)
  return (b.krog || 0) < BOOK.krog[2] ? 'krog' : '';
}
const WHY = { nima: 'nima videa', kamera: 'video ima svojo kamero', proga: 'video kaže staro progo', krog: 'nov krog', zahteva: 'na zahtevo' };
// and why its map (the maps of before this command have no row in BOOK.karte: they are of the round 0)
function why1(t) {
  if (!map1(t.id)) return 'nima';
  if (oldMap(t)) return 'proga';
  return ((BOOK.karte[t.id] || {}).krog || 0) < BOOK.krog[1] ? 'krog' : '';
}
const WHY1 = { nima: 'nima zemljevida', proga: 'zemljevid kaže staro progo', krog: 'nov krog', zahteva: 'na zahtevo' };
const DO = (n) => !value('samo') || +value('samo') === n;
const save = () => {
  const rows = (o) => '{\n' + Object.keys(o).sort().map(k => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(o[k])).join(',\n') + '\n }';
  fs.writeFileSync(here('posneto.json'), '{\n "krog": ' + JSON.stringify(BOOK.krog) + ',\n "odprt": ' + JSON.stringify(BOOK.odprt) + ',\n "opombe": ' + rows(BOOK.opombe || {}) + ',\n "prej": ' + rows(BOOK.prej) + ',\n "karte": ' + rows(BOOK.karte) + ',\n "proge": ' + rows(BOOK.proge) + '\n}\n');
};

// ---- the table of docs/preleti-menija.md ----
// (how far the camera was from the point and how high over it, from how large the point is in the old videos, `tocka`: a glow 90 m wide in the
// world, its radius in the picture 45 m · f / depth; the videos made now draw the point as large everywhere and keep to kamera.json)
const F = 216 / Math.tan(CAMERA.fov * Math.PI / 360), depth = (c) => (c.back * (c.ahead + c.back) + c.up * c.up) / Math.hypot(c.ahead + c.back, c.up);
const num = (x, d = 0) => x.toFixed(d).replace('.', ',');
function table() {
  const out = ['| Proga | `id` | Dolžina | Kamera 1 | Kamera 2 | Nastavitev | Višina | Razdalja | Hitrost | Točka | Prej (26. 12. 2026) | Opomba |', '|---|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const t of [...TRACKS].sort((a, b) => a.id < b.id ? -1 : 1)) {
    const b = BOOK.proge[t.id], p = BOOK.prej[t.id], r = ROUTES[t.id], w = why(t), one = map1(t.id), two = fly2(t.id) && b, set = (c) => c.up + '/' + c.back + '/' + c.ahead;
    const far = two && (b.tocka ? 45 * F / b.tocka : depth(b)), high = two && (b.tocka ? far * b.up / depth(b) : b.up);
    const notes = [t.frozen ? 'zamrznjena (`' + t.frozen + '`)' : '', w ? WHY[w] + (w === 'proga' ? ' (' + num(b.m / 1000, 1) + ' km)' : '') : '', (BOOK.opombe || {})[t.id] || ''].filter(Boolean);
    out.push('| ' + [t.name, '`' + t.id + '`', num(t.m / 1000, 1) + ' km', !one ? '**ne**' : oldMap(t) ? 'stara (' + num(r.len / 1000, 1) + ' km)' : 'da', !two ? '**ne**' : older(b.m, t.m) || b.stara ? 'stara (' + num(b.m / 1000, 1) + ' km)' : 'da',
      two ? set(b) : '', two ? num(high) + ' m' : '', two ? num(far) + ' m' : '', two ? b.speed + ' m/s' : '', two ? num(b.tocka || CAMERA.dot * 432) + ' px' : '',
      p ? set(p) + ', ' + p.speed + ' m/s, ' + num(p.tocka) + ' px' + (older(p.m, t.m) ? ', ' + num(p.m / 1000, 1) + ' km' : '') : 'brez obeh kamer', notes.join('; ')].join(' | ') + ' |');
  }
  return out.join('\n');
}
function writeTable() {
  const f = game('docs/preleti-menija.md'), A = '<!-- popis:začetek -->', B = '<!-- popis:konec -->', s = has(f) ? read(f) : A + '\n' + B + '\n', a = s.indexOf(A), b = s.indexOf(B);
  if (a < 0 || b < a) throw new Error('docs/preleti-menija.md nima oznak ' + A + ' in ' + B);
  const n = TRACKS.length, c1 = TRACKS.filter(t => map1(t.id)).length, c2 = TRACKS.filter(t => fly2(t.id)).length, bad = TRACKS.filter(t => why(t)).length, old = TRACKS.filter(t => BOOK.proge[t.id] && BOOK.proge[t.id].tocka).length;
  const head = `Prog v meniju: **${n}**. Kamero 1 jih ima **${c1}**, kamero 2 **${c2}**. Za izris (manjka, svoja kamera, stara proga ali nov krog): **${bad}**. S točko po starem (velikost odvisna od razdalje): ${old}.`;
  fs.writeFileSync(f, s.slice(0, a + A.length) + '\n' + head + '\n\n' + table() + '\n' + s.slice(b));
  console.log('popis:', n, 'prog, kamera 1', c1, ', kamera 2', c2, ', za izris', bad);
}

// ---- running the other tools ----
const env = (o) => Object.assign({}, process.env, { GAME }, o), kids = new Set();
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { for (const k of kids) k.kill(s); console.log('\nustavljeno; isti ukaz nadaljuje'); process.exit(130); });
const run = (name, cmd, a, o = {}) => new Promise((res) => {
  for (const d of [LOG, MAPS]) fs.mkdirSync(d, { recursive: true });
  const f = path.join(LOG, name + '.log'), fd = fs.openSync(f, 'w'), k = spawn(cmd, a, { cwd: HERE, env: env(o), stdio: ['ignore', fd, fd] });
  kids.add(k); k.on('close', (code) => { kids.delete(k); fs.closeSync(fd); if (code) console.log('NAPAKA', name, '(koda', code + '):', read(f).trim().split('\n').slice(-2).join(' | ').slice(0, 400), '->', path.relative(GAME, f)); res(code === 0); });
});
const node = (name, a, o) => run(name, process.execPath, a, o), py = (name, a, o) => run(name, 'python3', a, o);
const pool = async (n, list, f) => { const q = [...list]; await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await f(q.shift()); })); };
const sha = (...x) => { const h = crypto.createHash('sha1'); for (const s of x) h.update(typeof s === 'string' ? s : JSON.stringify(s) || '-'); return h.digest('hex').slice(0, 16); };
const code = (...f) => f.map(x => read(here(x))).join('\n');
// (the game's own code draws the frames: the frames of a track stopped halfway go on only if it has not changed)
const gameCode = () => { const h = crypto.createHash('sha1'); for (const f of fs.readdirSync(game('js')).sort()) if (f.endsWith('.js') && !['routes.js', 'menu.js', 'menu-data.js', 'lang.js'].includes(f)) h.update(read(game('js/' + f))); return h.digest('hex').slice(0, 16); };
const stamp = (f, s) => has(f) && read(f) === s;

function tools() {
  const need = { PIL: 'pillow', numpy: 'numpy', scipy: 'scipy', rasterio: 'rasterio' }, miss = Object.keys(need).filter(m => spawnSync('python3', ['-c', 'import ' + m]).status !== 0);
  if (miss.length) {
    console.log('nameščam za Python:', miss.map(m => need[m]).join(' '));
    if (spawnSync('python3', ['-m', 'pip', 'install', '--quiet', '--only-binary=:all:', ...miss.map(m => need[m])], { stdio: 'inherit' }).status !== 0) throw new Error('pip install ni uspel');
  }
  const ff = process.env.FFMPEG || 'ffmpeg', e = spawnSync(ff, ['-hide_banner', '-encoders'], { encoding: 'utf8' });
  if (!/libvpx-vp9/.test(e.stdout || '')) throw new Error('ffmpeg z libvpx-vp9 manjka (apt-get install -y ffmpeg, ali env FFMPEG)');
}

// the real land round the tracks (raw/geo/<id>-far.json, -far-lc.png), made again only when the track, its place on the Earth or the tools changed
async function land(list, far) {
  const lost = list.filter(t => !PLACES[t.id]);
  if (lost.length) throw new Error('brez lege na Zemlji (lege.json): ' + lost.map(t => t.id).join(' '));
  fs.mkdirSync(GEO, { recursive: true });
  if (!has(path.join(GEO, 'src', 'bmng.jpg')) && !await py('geo_data', ['geo_data.py'])) throw new Error('geo_data.py');
  if (!await node('geo_tracks', ['geo_tracks.mjs', list.map(t => t.id).join(',')])) throw new Error('geo_tracks.mjs');
  const f = path.join(GEO, 'places.json'), P = has(f) ? json(f) : { tracks: {} }; P.tracks = P.tracks || {};
  const m = path.join(GEO, 'match.json'), M = has(m) ? json(m) : {};
  for (const t of list) { const p = PLACES[t.id]; M[t.id] = { kind: p.kind, lat0: p.lat0, lon0: p.lon0, rot: p.rot, offset: p.offset }; P.tracks[t.id] = Object.assign({}, P.tracks[t.id], M[t.id]); }
  fs.writeFileSync(f, JSON.stringify(P)); fs.writeFileSync(m, JSON.stringify(M));
  const made = code('geo_far.py', 'geo_lc.py', 'geo_paint.py', 'geo_lib.py'), sig = (t) => sha(made, PLACES[t.id], read(path.join(GEO, t.id + '-track.json'))), mark = (t) => path.join(GEO, t.id + '-far.sig');
  const todo = far.filter(t => !(stamp(mark(t), sig(t)) && has(path.join(GEO, t.id + '-far.json')) && has(path.join(GEO, t.id + '-far-lc.png')))), bad = [];
  let k = 0;
  await pool(4, todo, async (t) => {
    const t0 = Date.now(), ok = await py('far-' + t.id, ['geo_far.py', t.id]) && await py('lc-' + t.id, ['geo_lc.py', t.id]);
    if (ok) fs.writeFileSync(mark(t), sig(t)); else bad.push(t.id);
    console.log('teren', t.id, ok ? 'v redu' : 'NI USPEL', Math.round((Date.now() - t0) / 1000) + ' s', '(' + ++k + '/' + todo.length + ')');
  });
  const H = json(here('heli.json')), lend = [...new Set(far.map(t => ((H[t.id] || {}).plantO || {}).borrow).filter(Boolean).map(b => path.basename(b, '.json').replace('kinds-', '')))];   // (borrow is a file: raw/geo/kinds-<id>.json)
  for (const b of lend) if (!has(path.join(GEO, 'kinds-' + b + '.json')) && !await node('kinds-' + b, ['heli.mjs', b], { EXPORT: 1, PREVIEW: 1, AT: 0 })) throw new Error('heli.mjs EXPORT ' + b);
  return bad;
}

let turn = Promise.resolve();   // (js/routes.js and posneto.json are written by one track at a time)
const inTurn = (f) => (turn = turn.then(f, f)), WAITS = (t) => GUARD.has(t.id) && !ALLOWED.has(t.id);

// ---- camera 1: the map from above ----
// the game's picture of the whole track, dry and in the rain (top-), and its island without made-up land (isle-), into raw/maps
const ROWS = { 'maps.json': json(here('maps.json')), 'isle.json': json(here('isle.json')) };
// The seconds a drawing takes, over an interruption too: they stand in a file next to it, renewed every few seconds (`go`: a drawing begun earlier goes on).
const took = (f) => has(f) ? +read(f) || 0 : 0;
async function timed(f, go, work) {
  const was = go ? took(f) : 0, t0 = Date.now(), put = () => fs.writeFileSync(f, String(Math.round(was + (Date.now() - t0) / 1000))), tick = setInterval(put, 3000);
  try { return await work(); } finally { clearInterval(tick); put(); }
}
async function drawMap(t, H) {
  const time = path.join(MAPS, 'top-' + t.id + '.s'), rows = Object.values(ROWS).map(R => R.find(r => r[0] === t.id)), mark = path.join(MAPS, 'top-' + t.id + '.sig');
  if (rows.some(r => !r)) { console.log('NAPAKA', t.id, 'nima vrstice v maps.json in isle.json (README, korak 6)'); return false; }
  const files = ['top-*.png', 'top-*.json', 'top-*-rain.png', 'isle-*.png', 'isle-*.json', 'isle-*-rain.png'].map(f => path.join(MAPS, f.replace('*', t.id)));
  const sig = sha(rows, H.code, read(path.join(GEO, t.id + '-track.json')), String(BOOK.krog[1]), code('routemap.mjs', 'routemap_page.js'));
  if (stamp(mark, sig) && files.every(has)) return { s: took(time) };
  for (const f of files) fs.rmSync(f, { force: true });   // (what is there after the drawing was drawn now)
  if (!await timed(time, false, async () => { for (const f of Object.keys(ROWS)) if (!await node(f.replace('.json', '-') + t.id, ['routemap.mjs', f, t.id])) return false; return true; })) return false;
  const miss = files.filter(f => !has(f));
  if (miss.length) { console.log('NAPAKA', t.id, 'ni narisano:', miss.map(f => path.basename(f)).join(' ')); return false; }
  fs.writeFileSync(mark, sig);
  return { s: took(time) };
}
// and into the game: its route, places and heights (js/routes.js) and top-, then the painted land round the island (wide-, isle-)
async function putMap(t, drawn) {
  const t0 = Date.now(), wide = global.MENU.wideMaps[t.id] !== undefined;
  await inTurn(() => {
    const b = BOOK.proge[t.id];
    if (b && map1(t.id) && oldMap(t) && !older(b.m, ROUTES[t.id].len)) b.stara = true;   // (the video is as old as this map)
    BOOK.karte[t.id] = { krog: -1 }; save();   // (stopped from here on: the next call does the map again)
  });
  if (!await inTurn(async () => await py('routes-' + t.id, ['routes.py', GAME, t.id]) && await py('intro-' + t.id, ['intro_data.py', GAME, t.id, '--top']))) return false;   // (and where it lies on the Earth)
  if (wide && !(await py('wide-' + t.id, ['wide_map.py', t.id, '--write']) && await py('detail-' + t.id, ['wide_detail.py', t.id, '--write']))) return false;
  const kb = Math.round((wide ? ['wide-', 'isle-'] : ['top-']).flatMap(p => [p + t.id, p + t.id + '-rain']).reduce((a, f) => a + fs.statSync(game('assets/maps/' + f + '.webp')).size, 0) / 1024), s = drawn.s + Math.round((Date.now() - t0) / 1000);
  await inTurn(() => { BOOK.karte[t.id] = { krog: BOOK.krog[1], m: t.m, kb, s }; save(); });
  return { s, kb };
}

// ---- camera 2: the video ----
async function drawFly(t, H) {
  const name = path.join(MAPS, 'fly-' + t.id), time = name + '.s', row = json(here('flyovers.json')).find(r => r[0] === t.id), mark = path.join(name, 'preleti.sig'), done = name + '.sig';
  if (!row) { console.log('NAPAKA', t.id, 'nima vrstice v flyovers.json (README, korak 8)'); return false; }
  const own = Object.keys(row[1] || {}).filter(k => !ROW.includes(k));
  if (own.length) { console.log('NAPAKA', t.id, 'ima v flyovers.json svoje nastavitve (' + own.join(' ') + '): dovoljene so ' + ROW.join(', ') + ', kamera je ena za vse proge (kamera.json)'); return false; }
  const far = path.join(GEO, t.id + '-far.sig'), sig = sha(CAMERA, row, H.code, read(path.join(GEO, t.id + '-track.json')), has(far) ? read(far) : '', String(BOOK.krog[2]), code('drone_page.js', 'drones.json', 'heli.json'));
  if (!(stamp(done, sig) && ['.webm', '.json', '-poster.jpg'].every(e => has(name + e)))) {
    const go = stamp(mark, sig);
    if (has(name) && !go) fs.rmSync(name, { recursive: true });   // (frames of another camera, track, round or game)
    fs.rmSync(done, { force: true }); fs.mkdirSync(name, { recursive: true }); fs.writeFileSync(mark, sig);
    const ok = await timed(time, go, async () => { for (let i = 0; i < 3; i++) if (await node('fly-' + t.id, ['flyover.mjs', 'flyovers.json', t.id], { PARALLEL: process.env.PARALLEL || '3' })) return true; return false; });   // (a browser that fell leaves frames out: the next try draws only those)
    if (!ok) return false;
    fs.writeFileSync(done, sig); fs.rmSync(name, { recursive: true });
  }
  return { s: took(time), kb: Math.round(fs.statSync(name + '.webm').size / 1024), slik: json(name + '.json').frames.length };
}
const putFly = (t, drawn) => inTurn(async () => {
  if (!await py('routes-fly-' + t.id, ['routes.py', GAME, t.id, '--fly'])) return false;
  BOOK.proge[t.id] = Object.assign({ krog: BOOK.krog[2] }, Object.fromEntries(KEYS.map(k => [k, CAMERA[k]])), { loop: 1, m: t.m, slik: drawn.slik, kb: drawn.kb, s: drawn.s, sha: crypto.createHash('sha1').update(fs.readFileSync(game('assets/maps/fly-' + t.id + '.webm'))).digest('hex').slice(0, 12) });
  save();
  return drawn;
});

// a track whole: both are drawn first, then put into the game together (the point on the map runs by the video's frames). null: a guarded one
async function track(t, H) {
  const a = !t.w1 || await drawMap(t, H), b = !t.w2 || await drawFly(t, H);
  if (!a || !b) return false;
  if (WAITS(t)) { console.log(t.id, 'je zamrznjena testna proga: narisano je v', path.relative(GAME, MAPS) + ', v igro jo da --zamrznjene', t.id, '(samo po izrecni prošnji uporabnika)'); return null; }
  const m = t.w1 ? await putMap(t, a) : {}, v = m && t.w2 ? await putFly(t, b) : {};
  return m && v && { m, v };
}

// ---- the command ----
const mean = (book, by, or) => { const m = Object.values(book).filter(b => b.s && (!by || b[by])); return m.length ? m.reduce((a, b) => a + b.s, 0) / m.reduce((a, b) => a + (by ? b[by] : 1), 0) : or; };   // (seconds a frame, or a map, as measured; before the first one: Ujarrás at 263 m)
const unknown = ONLY.filter(id => !TRACKS.some(t => t.id === id));
if (unknown.length) { console.log('ni v meniju:', unknown.join(' ')); process.exit(1); }
if (flag('popis')) { writeTable(); process.exit(0); }
// --vse: a new round, every track of the menu anew. BOOK.krog counts the rounds of each camera, BOOK.odprt holds the cameras whose round is not
// done: while one is, --vse goes on with that round. Test tracks that wait for the user's word do not keep a round open.
if (flag('vse') && ONLY.length) { console.log('--vse nariše vse proge; samo izbrane znova: node preleti.mjs', ONLY.join(' '), '--znova'); process.exit(1); }
const CAMS = [1, 2].filter(DO), dry = flag('kaj') || flag('teren'), fresh = flag('vse') && !CAMS.some(c => BOOK.odprt.includes(c));
const finish = () => { BOOK.odprt = BOOK.odprt.filter(c => TRACKS.some(t => !WAITS(t) && ((BOOK[c === 1 ? 'karte' : 'proge'][t.id] || {}).krog || 0) < BOOK.krog[c])); save(); };
if (flag('vse') && !fresh) console.log('zadnji krog še ni končan: --vse nadaljuje tega, nov se začne za njim');
if (fresh && !dry) { for (const c of CAMS) { BOOK.krog[c]++; BOOK.odprt.push(c); } save(); console.log('nov krog'); }
const all = fresh && dry ? 'krog' : flag('znova') || (flag('teren') && ONLY.length > 0) ? 'zahteva' : '';
for (const t of TRACKS) { t.w1 = DO(1) && (why1(t) || all); t.w2 = DO(2) && (why(t) || all); }
const todo = TRACKS.filter(t => (!ONLY.length || ONLY.includes(t.id)) && (t.w1 || t.w2)).sort((a, b) => a.m - b.m), maps = todo.filter(t => t.w1), flies = todo.filter(t => t.w2), at = Math.max(1, +value('hkrati') || 2);
const frames = flies.reduce((a, t) => a + Math.round(t.m / CAMERA.speed * 30), 0), rest = (maps.length * mean(BOOK.karte, '', 70) + frames * mean(BOOK.proge, 'slik', 0.26 * at)) / at;
console.log('kamera', KEYS.map(k => CAMERA[k]).join('/') + ':', maps.length, 'zemljevidov (kamera 1, krog', BOOK.krog[1] + '),', flies.length, 'videov (kamera 2, krog', BOOK.krog[2] + ',', frames, 'sličic), približno', Math.round(rest / 60), 'min in teren');
if (flag('kaj')) { for (const t of todo) console.log(' ', t.id.padEnd(15), String(t.m).padStart(6), 'm ', [t.w1 && 'kamera 1: ' + WHY1[t.w1], t.w2 && 'kamera 2: ' + WHY[t.w2]].filter(Boolean).join('; '), WAITS(t) ? '(zamrznjena, čaka na uporabnika)' : ''); process.exit(0); }
if (!todo.length) { finish(); writeTable(); process.exit(0); }
tools();
const badLand = await land(todo, flag('teren') ? todo : flies);
if (flag('teren')) { console.log(badLand.length ? 'teren ni uspel: ' + badLand.join(' ') : 'teren je narejen'); process.exit(badLand.length ? 1 : 0); }
const H = { code: gameCode() }, bad = [...badLand], kept = []; let k = 0, ok = 0, sum = 0;
await pool(at, todo.filter(t => !badLand.includes(t.id)), async (t) => {
  const r = await track(t, H); k++;
  if (!r) { (r === null ? kept : bad).push(t.id); return; }
  ok++; sum += (r.m.kb || 0) + (r.v.kb || 0);
  console.log(t.id, [t.w1 && 'kamera 1: ' + r.m.s + ' s, ' + r.m.kb + ' KB', t.w2 && 'kamera 2: ' + r.v.slik + ' sličic, ' + r.v.s + ' s, ' + r.v.kb + ' KB'].filter(Boolean).join('; '), '(' + k + '/' + todo.length + ')');
});
ROUTES = routes();
for (const [n, f, ...a] of [['menu-lens', 'tools/menu-lens.js'], ['stamp', 'tools/stamp.js', '--check']]) if (!await node(n, [game(f), ...a])) bad.push(n);
finish();
writeTable();
console.log('narejeno', ok, 'prog,', num(sum / 1024, 1), 'MB' + (kept.length ? '; zamrznjene, ne v igri: ' + kept.join(' ') : '') + (bad.length ? '; NI USPELO: ' + bad.join(' ') + ' (isti ukaz poskusi znova samo te)' : ''));
process.exit(bad.length ? 1 : 0);
