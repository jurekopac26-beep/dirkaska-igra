// Predmeti ob progi v slikah (naloga P11): the player's car driven from the road at a thing beside it, drawn by the game's own camera
// behind the car (chase), the same spot before and after a change (--root: another copy of the game, e.g. a worktree of the base).
//   node tools/trki/predmeti-slike.mjs pikes-miza                      one scenario, the working tree
//   node tools/trki/predmeti-slike.mjs pikes-miza --root ../osnova --ime prej
//   node tools/trki/predmeti-slike.mjs --seznam                        the scenarios
// Options: --out <folder> (out/predmeti) --ime <tag> (potem) --cv <n> (6: Realistična, the game's own) --velikost <W>x<H> (960x540, drawn at 2x)
// --casi <s,s,…> (the scenario's) --kmh <n> (the scenario's) --prosto (the road's own limits beside it lifted round the spot: the hill's soft
// stop, the rock line and how far off the road a car may go, so the car reaches a thing that stands past them; for the pictures only).
// A scenario: { proga, m (metres after the start), stran (1 right, -1 left, 0: the flatter side as the world picks it for Pikes' picnic ground),
// u, v (the target: metres along from there and out from the barrier line), zalet (metres of run-up), kmh, casi (seconds after the release) }.
// With vrsta (a kind of js/trki/predmeti.js, or its beginning) the target is the nearest such thing to that spot that is at most doseg (16) m from the road's middle.
// The car is set on a straight line at the target, zalet metres before it, and driven with the throttle that holds the speed; the numbers
// under each picture (speed, how far from the road's middle, damage) go to <out>/<scenario>-<tag>.json.
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame } from '../../tests/browser/lib.mjs';

const SC = {
  'pikes-miza': { proga: 'pikes', m: 1002.5, stran: 0, u: 0, v: 3.6, zalet: 26, kmh: 60, casi: [1.2, 1.6, 1.9, 2.4, 3.2] },
  'pikes-zar': { proga: 'pikes', m: 1005.2, stran: 0, u: 0, v: 2.3, zalet: 24, kmh: 50, casi: [1.2, 1.7, 2.1, 3.0] },
  'pikes-kos': { proga: 'pikes', m: 992, stran: 0, u: 0, v: 2.3, zalet: 24, kmh: 50, casi: [1.2, 1.7, 2.1, 3.0] },
  'pikes-nadstresek': { proga: 'pikes', m: 1019, stran: 0, u: -3.5, v: 4.2, zalet: 26, kmh: 70, casi: [1.0, 1.4, 1.8, 2.6] },
  'pikes-tabla': { proga: 'pikes', m: 970, vrsta: 'tabla', zalet: 24, kmh: 60, casi: [1.0, 1.5, 1.9, 2.8] },
  'pikes-drevesce': { proga: 'pikes', m: 1500, vrsta: 'drevesce', zalet: 24, kmh: 60, casi: [1.0, 1.5, 1.9, 2.8] },
  'pikes-drevesce-pocasi': { proga: 'pikes', m: 1500, vrsta: 'drevesce_4', zalet: 14, kmh: 6, casi: [2.0, 6.0, 9.0] },
  'pikes-drevo': { proga: 'pikes', m: 1500, vrsta: 'trdno', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },
  'chapman-miza': { proga: 'chapman', m: 4044, vrsta: 'miza_kul', zalet: 22, kmh: 45, casi: [1.0, 1.6, 2.0, 3.0] },
  'chapman-klop': { proga: 'chapman', m: 4050, vrsta: 'klop_kul', zalet: 22, kmh: 45, casi: [1.0, 1.6, 2.0, 3.0] },
  'chapman-kos': { proga: 'chapman', m: 4270, vrsta: 'kos_', zalet: 22, kmh: 45, casi: [1.0, 1.6, 2.0, 3.0] },
  'chapman-znak': { proga: 'chapman', m: 162, vrsta: 'tabla_1', zalet: 24, kmh: 60, casi: [1.0, 1.5, 1.9, 2.8] },
  'chapman-tabla': { proga: 'chapman', m: 2846, vrsta: 'tabla_s', zalet: 24, kmh: 60, casi: [1.0, 1.5, 1.9, 2.8] },
  'chapman-hisa': { proga: 'chapman', m: 1898, vrsta: 'trdno', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },
  'hakone-drevo': { proga: 'hakone', m: 9522, vrsta: 'trdno', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },   // (a big tree of the general forest: the car stops)
  'ngorongoro-drevo': { proga: 'ngorongoro', m: 2561, vrsta: 'trdno', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },   // (a thick tree 12 m from the road: with --prosto, as with driving off the road)
  'ujarras-drevo': { proga: 'ujarras', m: 2000, vrsta: 'trdno', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },   // (a tree the track's own world plants: with --prosto, as with driving off the road)
  'ngorongoro-drevesce': { proga: 'ngorongoro', m: 1077, vrsta: 'drevesce', zalet: 24, kmh: 50, casi: [1.0, 1.6, 2.1, 3.0] },   // (a small tree of the world's own planting, one of an instanced lot)
  'savusavu-drevo': { proga: 'savusavu', m: 2461, vrsta: 'trdno', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },   // (a big tree whose trunk and boughs are one piece: with --prosto)
  'medeu-drevesce': { proga: 'medeu', m: 518, vrsta: 'drevesce', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },   // (a small tree of the general forest, 12 m from the road)
  'killar-znak': { proga: 'killar', m: 466, vrsta: 'tabla_1', zalet: 22, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },
  'ella-trak': { proga: 'ella', m: 35, vrsta: 'trak_kul', zalet: 22, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },
  'ella-gume': { proga: 'ella', m: 1000, vrsta: 'gume_kul', zalet: 22, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },
  'ella-stozec': { proga: 'ella', m: 1010, vrsta: 'stozec_kul', zalet: 22, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },
  'ella-zapora': { proga: 'ella', m: 2000, vrsta: 'zapora_kul', zalet: 22, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] },
  'ella-sotor': { proga: 'ella', m: 4400, vrsta: 'sotor_kul', zalet: 24, kmh: 50, casi: [1.0, 1.5, 1.9, 2.8] }
};

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
if (A.includes('--seznam') || !A.length) { for (const k in SC) console.log(k, JSON.stringify(SC[k])); process.exit(0); }
const name = A[0], S = Object.assign({}, SC[name]);
if (!SC[name]) { console.error('no such scenario: ' + name); process.exit(1); }
const root = path.resolve(opt('root', REPO)), out = path.resolve(opt('out', path.join(REPO, 'out', 'predmeti'))), tag = opt('ime', 'potem'), cv = +opt('cv', 6);
const [VW, VH] = opt('velikost', '960x540').split('x').map(Number);
if (opt('casi')) S.casi = opt('casi').split(',').map(Number);
if (opt('kmh')) S.kmh = +opt('kmh');
if (opt('m')) S.m = +opt('m');   // --m <metres>: the scenario at another place of the road (with --cilj)
S.prosto = A.includes('--prosto');
if (opt('cilj')) S.xz = opt('cilj').split(',').map(Number);   // --cilj x,z: the target's place itself (from the json of another run), for the pictures of the tree before the change

function run(o) {
  const g = window.__game, R = g.race, T = R.track, P = R.player, STEP = 1 / 120, gl = document.querySelector('canvas');
  g.pause(); Render.resize();
  if (R.flyOn) R.flyOn = false;
  const s0 = T.open ? Math.min(T.startS + o.m, T.finishS - 1) : T.startS + o.m, i0 = T.idx(((s0 % T.len) + T.len) % T.len);
  const tx = Math.cos(T.hd[i0]), tz = Math.sin(T.hd[i0]), nx = T.nx[i0], nz = T.nz[i0];
  let side = o.stran;
  if (!side && !o.xz) { const gy = R.propTla || (T.def.id === 'pikes' ? World.api.pkGround : () => T.hy[i0]), f = (sd) => { const b = (sd > 0 ? T.br[i0] : T.bl[i0]) + 14; return Math.abs(gy(T.px[i0] + nx * sd * b, T.pz[i0] + nz * sd * b) - T.hy[i0]); }; side = f(1) <= f(-1) ? 1 : -1; }
  let bar = side > 0 ? T.br[i0] : T.bl[i0], X = T.px[i0] + tx * o.u + nx * side * (bar + o.v), Z = T.pz[i0] + tz * o.u + nz * side * (bar + o.v), cilj = null;
  if (o.xz) { X = o.xz[0]; Z = o.xz[1]; const q = T.query(X, Z, -1, {}); o.u = (X - T.px[i0]) * tx + (Z - T.pz[i0]) * tz; side = q.d > 0 ? 1 : -1; bar = side > 0 ? T.br[i0] : T.bl[i0]; cilj = { x: X, z: Z, d: q.d, i: q.i, kind: 'mesto', r: 0, kos: 0 }; }
  else if (o.vrsta) {   // the nearest thing of that kind within reach of the road (the solid ones: Race.trdni)
    const L = [], seen = new Set(), lim = o.doseg || 16;
    if (o.vrsta === 'trdno') { if (R.trdni) for (const l of R.trdni.values()) for (const q of l) if (!q.b && !seen.has(q)) { seen.add(q); L.push(q); } }
    else for (const b of R.props) if (!b.dead && b.kind.indexOf(o.vrsta) === 0) L.push(b);
    let best = 1e9;
    for (const b of L) { const q = T.query(b.x, b.z, -1, {}), d = Math.hypot(b.x - T.px[i0], b.z - T.pz[i0]); if (Math.abs(q.d) <= lim && d < best) { best = d; cilj = { x: b.x, z: b.z, d: q.d, i: q.i, kind: b.kind || 'trdno', r: b.mid || 0, kos: b.kos ? b.kos.length / 3 : 0 }; } }
    if (!cilj) return { napaka: 'no ' + o.vrsta + ' within ' + lim + ' m of the road', vrste: L.length };
    X = cilj.x; Z = cilj.z; o.u = (X - T.px[i0]) * tx + (Z - T.pz[i0]) * tz; side = cilj.d > 0 ? 1 : -1; bar = side > 0 ? T.br[i0] : T.bl[i0];
  }
  // the run-up: from the road's middle, zalet metres back along the road, straight at the target
  const ax = T.px[i0] + tx * (o.u - o.zalet), az = T.pz[i0] + tz * (o.u - o.zalet), L = Math.hypot(X - ax, Z - az), dx = (X - ax) / L, dz = (Z - az) / L, v = o.kmh / 3.6;
  const meje = {};
  if (o.prosto) { const n = Math.ceil(80 / T.ds);
    for (let d = -n; d <= n; d++) { const k = ((i0 + d) % T.N + T.N) % T.N;
      if (T.hill) for (const si of [0, 1]) if (T.hill.on[si][k]) { T.hill.on[si][k] = 0; meje.hrib = (meje.hrib || 0) + 1; }
      if (T.rock) for (const si of [0, 1]) if (T.rock[si][k] > 0) { T.rock[si][k] = 0; meje.skala = (meje.skala || 0) + 1; }
      if (T.fallAt) for (const si of [0, 1]) if (T.fallAt[si] && T.fallAt[si][k]) { T.fallAt[si][k] = 0; meje.padec = (meje.padec || 0) + 1; } }
    if (T.unf) { meje.doseg = T.unf[0]; T.unf = [60].concat(Array.prototype.slice.call(T.unf, 1)); } }
  const inp = { thr: 0.35, brk: 0, st: 0 };
  const one = () => g.sim(STEP, false, inp.st, inp.thr, inp.brk);
  const draw = (dt) => Render.frame(dt, 1, P, 'chase', {});
  const nums = () => { const q = T.query(P.x, P.z, P.q ? P.q.i : i0, {}); return { kmh: +(Math.hypot(P.vx, P.vz) * 3.6).toFixed(1), od_sredine: +q.d.toFixed(2), do_cilja: +Math.hypot(P.x - X, P.z - Z).toFixed(2), y: +(P.y || 0).toFixed(2), skoda: typeof P.dmg === 'number' ? +P.dmg.toFixed(3) : null, predmetov: R.props ? R.props.length : 0, budnih: R.props ? R.props.filter(b => !b.sleep && !b.dead).length : 0 }; };
  const set = () => { P.x = ax; P.z = az; P.h = Math.atan2(dz, dx); P.vx = dx * v; P.vz = dz * v; if ('yawRate' in P) P.yawRate = 0; if ('w' in P) P.w = 0; };
  // settle: the car held on its line for a moment (the camera comes round behind it), then released
  for (let k = 0; k < 90; k++) { set(); one(); if (k % 6 === 5) draw(6 * STEP); }
  set();
  const frames = [], want = o.casi.map(t => Math.round(t / STEP)), last = want[want.length - 1]; let drawn = 0;
  for (let k = 1; k <= last; k++) {
    const sp = Math.hypot(P.vx, P.vz); inp.thr = sp < v ? 0.7 : 0.1; inp.st = 0;
    one();
    if (want.indexOf(k) >= 0) { draw((k - drawn) * STEP); drawn = k; const c = document.createElement('canvas'); c.width = gl.width; c.height = gl.height; c.getContext('2d').drawImage(gl, 0, 0); frames.push(Object.assign({ t: +(k * STEP).toFixed(2), src: c.toDataURL('image/png') }, nums())); }
    else if (k - drawn >= 4) { draw((k - drawn) * STEP); drawn = k; }
  }
  const vrste = {}; for (const b of R.props || []) vrste[b.kind] = (vrste[b.kind] || 0) + 1;
  let trdnih = 0; if (R.trdni) { const seen = new Set(); for (const l of R.trdni.values()) for (const q of l) seen.add(q); trdnih = seen.size; }
  const kosi = (R.props || []).filter(b => b.kosR).map(b => ({ kind: b.kind, najdenih: b.kosR.reduce((s, r) => s + r.I.length, 0), od: b.kos.length / 3, mrez: b.kosR.length, premik: +Math.hypot(b.x - b.home[0], b.y - b.home[1], b.z - b.home[2]).toFixed(2), nagib: +(2 * Math.acos(Math.min(1, Math.abs(b.qy * b.home[3] + b.qw * b.home[4]))) * 57.3).toFixed(0),
    inst: b.kosR.filter(r => r.im).map(r => +Math.hypot(r.im.instanceMatrix.array[16 * r.k + 12] - r.M0.elements[12], r.im.instanceMatrix.array[16 * r.k + 13] - r.M0.elements[13], r.im.instanceMatrix.array[16 * r.k + 14] - r.M0.elements[14]).toFixed(2)) }));   // (premik, nagib: how far the piece is from where it stood and how much it has turned; inst: how far each of its drawn instances has moved)
  return { cilj_predmet: cilj, vrste, trdnih, kosi, frames, stran: side, cilj: [+X.toFixed(2), +Z.toFixed(2)], sirina: +(2 * T.w).toFixed(2), ograja: +bar.toFixed(2), cv: Core.TX.cv, meje, predmetov: R.props ? R.props.length : 0, budnih: R.props ? R.props.filter(b => !b.sleep && !b.dead).length : 0, info: Render.info ? Render.info() : null };
}

const srv = await serve(root), browser = await launch();
try {
  const set = { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer', damage: 1, crV: cv - 1 };
  const q = new URLSearchParams({ proga: S.proga, t: '0.5', tekmeci: '1', vreme: 'suho' });
  const { page, errors } = await openGame(browser, srv.base + '/index.html?' + q, set, { width: VW, height: VH }, { seed: 11, context: { deviceScaleFactor: 2 } });
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  const r = await page.evaluate(run, S);
  if (r.napaka) { console.error(r.napaka); process.exit(1); }
  fs.mkdirSync(out, { recursive: true });
  const rows = [];
  r.frames.forEach((f, i) => { const file = `${name}-${tag}-${i + 1}.png`; fs.writeFileSync(path.join(out, file), Buffer.from(f.src.split(',')[1], 'base64')); delete f.src; rows.push(Object.assign({ slika: file }, f)); });
  fs.writeFileSync(path.join(out, `${name}-${tag}.json`), JSON.stringify(Object.assign({ scenarij: name, S }, r, { frames: rows }), null, 1));
  for (const f of rows) console.log(JSON.stringify(f));
  console.log(JSON.stringify({ cilj: r.cilj_predmet, vrste: r.vrste, trdnih: r.trdnih, kosi: r.kosi, stran: r.stran, ograja: r.ograja, sirina: r.sirina, cv: r.cv, meje: r.meje, predmetov: r.predmetov, budnih: r.budnih, napake: errors.slice(0, 5) }));
} finally { await browser.close(); await srv.close(); }
