// The flyovers of all the tracks the menu shows (its camera 2), each with the one camera of kamera.json, by one command that goes on after a
// stop: it draws what is missing, puts it into the game (assets/maps/fly-<id>.webm|webp, js/routes.js) and writes down how each was made
// (posneto.json) after every track, so the next call, in another session too, goes on with the next one.
//
//   node preleti.mjs                      draws the tracks that have no flyover, one with another camera than kamera.json, one of an older
//                                         course of the track (its length changed), or none yet of the round now on
//   node preleti.mjs --vse                a new round: every flyover again (when the game's graphics have changed); a round that was stopped
//                                         goes on (this or the plain command), a new one starts only when the last one is done
//   node preleti.mjs spa,batangas         only these tracks, if they need it (--znova: even if they do not)
//   node preleti.mjs --kaj                only says what it would draw, and how long it would take
//   node preleti.mjs --popis              only writes the table of docs/preleti-menija.md
//   node preleti.mjs --teren              only makes the real land the flyovers need (raw/geo), draws none
//   --hkrati 2                            so many tracks at once (default 2), each by PARALLEL browsers (default 3)
//   --zamrznjene monaco,suzuka            puts these too into the game. The files of a frozen test track (tests/golden/testne-proge.json) change
//                                         only on the user's word for that very track; without it their video stays in raw/maps.
//
// What it needs it makes itself, in raw/ (not in git): the tracks' lines (geo_tracks.mjs), the real land round them (geo_far.py, geo_lc.py: the
// heights and the land cover from the open data the README names) at the places of lege.json, the borrowed trees (heli.mjs EXPORT). A track the
// menu's map (camera 1: js/routes.js) does not have yet is left out: the README's steps 6 and 7 first.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const HERE = path.dirname(new URL(import.meta.url).pathname), GAME = path.join(HERE, '..', '..'), RAW = path.join(HERE, 'raw'), GEO = path.join(RAW, 'geo'), MAPS = path.join(RAW, 'maps'), LOG = path.join(RAW, 'log');
const read = (f) => fs.readFileSync(f, 'utf8'), json = (f) => JSON.parse(read(f)), here = (f) => path.join(HERE, f), game = (f) => path.join(GAME, f), has = (f) => fs.existsSync(f);
const args = process.argv.slice(2), flag = (n) => args.includes('--' + n), value = (n) => { const i = args.indexOf('--' + n); return i < 0 ? '' : args[i + 1] || ''; };
const taken = ['hkrati', 'zamrznjene'].map(n => args.indexOf('--' + n) + 1).filter(i => i > 0), ONLY = args.filter((a, i) => !a.startsWith('--') && !taken.includes(i)).flatMap(a => a.split(',')).filter(Boolean);
const CAMERA = json(here('kamera.json')), BOOK = json(here('posneto.json')), PLACES = has(here('lege.json')) ? json(here('lege.json')) : {};
const GUARD = new Set(json(game('tests/golden/testne-proge.json')).proge), ALLOWED = new Set(value('zamrznjene').split(',').filter(Boolean));
const KEYS = ['up', 'back', 'ahead', 'speed'];

// ---- what the menu shows, and what each of its tracks has ----
const { loadCore } = require(game('tests/lib/core.js'));
const C = loadCore(); global.window = global; require(game('js/menu-data.js'));
const routes = () => JSON.parse(read(game('js/routes.js')).match(/window\.ROUTES = (\{.*\});?\s*$/s)[1]);
let ROUTES = routes();
const TRACKS = C.TRACKS.filter(d => !d.variantOf && global.MENU.stanje(d) === '').map(d => { const t = new C.Track(d); return { id: d.id, name: d.name, m: Math.round(d.open ? t.raceLen : t.len), frozen: d.test ? 'test' : d.pending ? 'pending' : '' }; });
const older = (made, now) => Math.abs(made - now) > Math.max(60, now * 0.02);
const map1 = (id) => !!ROUTES[id] && (global.MENU.wideMaps[id] !== undefined ? ['wide-', 'isle-'] : ['top-']).every(p => has(game('assets/maps/' + p + id + '.webp')));
const fly2 = (id) => !!(ROUTES[id] && ROUTES[id].fly) && ['webm', 'webp'].every(e => has(game('assets/maps/fly-' + id + '.' + e)));
// why a track's flyover has to be drawn ('': it need not be)
function why(t) {
  const b = BOOK.proge[t.id];
  if (!fly2(t.id) || !b) return 'nima';
  if (KEYS.some(k => b[k] !== CAMERA[k]) || b.loop === 0) return 'kamera';
  if (older(b.m, t.m)) return 'proga';
  return (b.krog || 0) < BOOK.krog ? 'krog' : '';
}
const WHY = { nima: 'nima preleta', kamera: 'prelet ima svojo kamero', proga: 'prelet kaže staro progo', krog: 'nov krog' };
const save = () => {
  const rows = (o) => '{\n' + Object.keys(o).sort().map(k => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(o[k])).join(',\n') + '\n }';
  fs.writeFileSync(here('posneto.json'), '{\n "krog": ' + BOOK.krog + ',\n "opombe": ' + rows(BOOK.opombe || {}) + ',\n "prej": ' + rows(BOOK.prej) + ',\n "proge": ' + rows(BOOK.proge) + '\n}\n');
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
    out.push('| ' + [t.name, '`' + t.id + '`', num(t.m / 1000, 1) + ' km', !one ? '**ne**' : older(r.len, t.m) ? 'stara (' + num(r.len / 1000, 1) + ' km)' : 'da', !two ? '**ne**' : older(b.m, t.m) ? 'stara (' + num(b.m / 1000, 1) + ' km)' : 'da',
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
  fs.mkdirSync(LOG, { recursive: true });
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
async function land(list) {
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
  const todo = list.filter(t => !(stamp(mark(t), sig(t)) && has(path.join(GEO, t.id + '-far.json')) && has(path.join(GEO, t.id + '-far-lc.png')))), bad = [];
  let k = 0;
  await pool(4, todo, async (t) => {
    const t0 = Date.now(), ok = await py('far-' + t.id, ['geo_far.py', t.id]) && await py('lc-' + t.id, ['geo_lc.py', t.id]);
    if (ok) fs.writeFileSync(mark(t), sig(t)); else bad.push(t.id);
    console.log('teren', t.id, ok ? 'v redu' : 'NI USPEL', Math.round((Date.now() - t0) / 1000) + ' s', '(' + ++k + '/' + todo.length + ')');
  });
  const H = json(here('heli.json')), lend = [...new Set(list.map(t => ((H[t.id] || {}).plantO || {}).borrow).filter(Boolean).map(b => path.basename(b, '.json').replace('kinds-', '')))];   // (borrow is a file: raw/geo/kinds-<id>.json)
  for (const b of lend) if (!has(path.join(GEO, 'kinds-' + b + '.json')) && !await node('kinds-' + b, ['heli.mjs', b], { EXPORT: 1, PREVIEW: 1, AT: 0 })) throw new Error('heli.mjs EXPORT ' + b);
  return bad;
}

let turn = Promise.resolve();   // (js/routes.js and posneto.json are written by one track at a time)
async function fly(t, H) {
  const t0 = Date.now(), dir = path.join(MAPS, 'fly-' + t.id), row = json(here('flyovers.json')).find(r => r[0] === t.id), mark = path.join(dir, 'preleti.sig');
  if (!row) { console.log('NAPAKA', t.id, 'nima vrstice v flyovers.json'); return false; }
  const far = path.join(GEO, t.id + '-far.sig'), sig = sha(CAMERA, row, H.code, read(path.join(GEO, t.id + '-track.json')), has(far) ? read(far) : '', String(BOOK.krog), code('drone_page.js', 'drones.json', 'heli.json'));
  if (has(dir) && !stamp(mark, sig)) fs.rmSync(dir, { recursive: true });   // (frames of another camera, track, round or game)
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(mark, sig);
  let ok = false;
  for (let i = 0; i < 3 && !ok; i++) ok = await node('fly-' + t.id, ['flyover.mjs', 'flyovers.json', t.id], { PARALLEL: process.env.PARALLEL || '3' });   // (a browser that fell leaves frames out: the next try draws only those)
  if (!ok) return false;
  const s = Math.round((Date.now() - t0) / 1000), video = path.join(MAPS, 'fly-' + t.id + '.webm'), kb = Math.round(fs.statSync(video).size / 1024), info = json(path.join(MAPS, 'fly-' + t.id + '.json')), size = info.frames.length;
  if (GUARD.has(t.id) && !ALLOWED.has(t.id)) { console.log(t.id, 'je zamrznjena testna proga: video je v', path.relative(GAME, video) + ', v igro ga da --zamrznjene', t.id, '(samo po izrecni prošnji uporabnika)'); return null; }
  await (turn = turn.then(async () => {
    if (!(ok = await py('routes-' + t.id, ['routes.py', GAME, t.id, '--fly']))) return;
    BOOK.proge[t.id] = Object.assign({ krog: BOOK.krog }, Object.fromEntries(KEYS.map(k => [k, CAMERA[k]])), { loop: 1, m: t.m, slik: size, kb, s, sha: crypto.createHash('sha1').update(fs.readFileSync(game('assets/maps/fly-' + t.id + '.webm'))).digest('hex').slice(0, 12) });
    save();
  }));
  if (ok) fs.rmSync(dir, { recursive: true });
  return ok && { s, kb, size };
}

// ---- the command ----
const pace = () => { const m = Object.values(BOOK.proge).filter(b => b.s && b.slik); return m.length ? m.reduce((a, b) => a + b.s, 0) / m.reduce((a, b) => a + b.slik, 0) : 0.26; };   // (seconds a frame, joining included; one track at a time: measured on Ujarrás)
const unknown = ONLY.filter(id => !TRACKS.some(t => t.id === id));
if (unknown.length) { console.log('ni v meniju:', unknown.join(' ')); process.exit(1); }
if (flag('popis')) { writeTable(); process.exit(0); }
if (flag('vse') && !flag('kaj') && TRACKS.every(t => !fly2(t.id) || (BOOK.proge[t.id] || {}).krog >= BOOK.krog)) { BOOK.krog++; save(); console.log('nov krog', BOOK.krog); }
const list = TRACKS.filter(t => (!ONLY.length || ONLY.includes(t.id)) && (flag('znova') || flag('teren') && ONLY.length || (flag('vse') && flag('kaj')) || why(t))), noMap = list.filter(t => !ROUTES[t.id]);
const todo = flag('teren') ? list : list.filter(t => ROUTES[t.id]).sort((a, b) => a.m - b.m), frames = todo.reduce((a, t) => a + Math.round(t.m / CAMERA.speed * 30), 0), rate = pace(), at = Math.max(1, +value('hkrati') || 2);
console.log('krog', BOOK.krog + ', kamera', KEYS.map(k => CAMERA[k]).join('/') + ':', todo.length, 'prog,', frames, 'sličic, približno', Math.round(frames * rate / 60), 'min izrisa');
if (noMap.length && !flag('teren')) console.log('brez zemljevida (kamera 1, najprej README koraka 6 in 7):', noMap.map(t => t.id).join(' '));
if (flag('kaj')) { for (const t of todo) console.log(' ', t.id.padEnd(15), String(t.m).padStart(6), 'm ', WHY[why(t)] || (flag('vse') ? WHY.krog : 'na zahtevo'), GUARD.has(t.id) ? '(zamrznjena)' : ''); process.exit(0); }
if (!todo.length) { writeTable(); process.exit(0); }
tools();
const badLand = await land(todo);
if (flag('teren')) { console.log(badLand.length ? 'teren ni uspel: ' + badLand.join(' ') : 'teren je narejen'); process.exit(badLand.length ? 1 : 0); }
const H = { code: gameCode() }, bad = [...badLand], kept = []; let k = 0, sum = 0;
await pool(at, todo.filter(t => !badLand.includes(t.id)), async (t) => {
  const r = await fly(t, H); k++;
  if (r) { sum += r.kb; console.log('prelet', t.id, r.size, 'sličic', r.s + ' s', r.kb + ' KB', '(' + k + '/' + todo.length + ')'); } else (r === null ? kept : bad).push(t.id);
});
ROUTES = routes();
for (const [n, f] of [['menu-lens', 'tools/menu-lens.js'], ['stamp', 'tools/stamp.js']]) if (!await node(n, [game(f)])) bad.push(n);
writeTable();
console.log('narejeno', todo.length - bad.length - kept.length, 'prog,', num(sum / 1024, 1), 'MB' + (kept.length ? '; zamrznjene, ne v igri: ' + kept.join(' ') : '') + (bad.length ? '; NI USPELO: ' + bad.join(' ') + ' (isti ukaz poskusi znova samo te)' : ''));
process.exit(bad.length ? 1 : 0);
