// Šola vožnje · vodenje (T6), no browser: js/sola/vodenje.js on the real path of the hidden track 'sola' with a stand-in car that drives
// the centreline at a steady speed (never stops). Trial tasks only (V.zaporedje: never in the game): the rings go out and the next lights
// at once, only one lit at a time; a ring driven past is missed; arrows only ahead, all the way to the lit ring and on to the next; the sequence runs to its end and gives
// points, over() ends the drive; the 8 slots of the mock-up; the HUD's state; the geometry (real three.js): 6 draw calls at most.
//   node tests/sola-vodenje.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { PROGA } = require('./lib/proga.js');   // the plain test circuit, chosen in one place
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
const V = require(path.join(ROOT, 'js', 'sola', 'vodenje.js'));
const T = new C.Track(DEF);
S.init({ start: () => {}, act: () => {}, msg: () => {} });

check('registered once as the part vodenje (the API is the part: Sola.parts, SolaVodenje)', S.parts.filter(p => p.id === 'vodenje').length === 1 && S.parts.find(p => p.id === 'vodenje') === V && globalThis.SolaVodenje === V);
const P8 = V.privzete();
check('the 8 slots of the mock-up, in order along the path, each with a name, an instruction and its end', P8.length === 8 && P8.every((d, i) => d.st === i + 1 && d.ime && d.s1 > 0 && (d.navodilo || (d.navodila && d.navodila.length)) && (i === 0 || d.s1 > P8[i - 1].s1)) && P8[7].s1 < T.len, P8.map(d => d.s1).join());
check('the zones of the slots: 1–5 the parking lot, 6–7 the circuit, 8 the town (as on the path)', P8.every(d => S.zone(d.s1 - 1, T).id === d.zone), P8.map(d => d.zone + ':' + S.zone(d.s1 - 1, T).id).join());
const strings = [];
for (const d of P8) { strings.push(d.ime); for (const e of d.navodila || []) strings.push(e.txt); }
strings.push('Lokacija {0} dosežena', 'Naloga {0} opravljena', 'Krogi: {0}/{1}');
check('every Slovenian text has its English (del.en → Lang)', strings.every(s => Lang.EN[s]), strings.filter(s => !Lang.EN[s]).join(' | '));

// the drive: the stand-in car on the centreline (d to the right), v m/s, no stop; f(P, t) may steer it off
function drive(opts) {
  const o = Object.assign({ v: 12, dt: 1 / 30, s0: 0, d: () => 0, max: 400, until: null, world: null }, opts);
  S.stop(); S.go(PROGA);
  if (o.world) o.world();   // (the world is built at the track's load, before made())
  const P = { x: 0, z: 0, speed: o.v, q: { s: o.s0 }, finished: false };
  const place = (s) => { const f = Math.max(0, Math.min(T.N - 1, s / T.ds)), i = Math.min(T.N - 2, Math.floor(f)), u = f - i, dd = o.d(s);
    P.x = T.px[i] + (T.px[i + 1] - T.px[i]) * u + dd * T.nx[i]; P.z = T.pz[i] + (T.pz[i + 1] - T.pz[i]) * u + dd * T.nz[i]; P.q.s = (s + T.len) % T.len; };
  place(o.s0 < 0 ? o.s0 + T.len : o.s0);
  const race = { track: T, player: P };
  S.made(race);
  const log = { lit: [], arrows: 0, behind: 0, multi: 0, switches: [], speedMin: Infinity, over: false, states: [] };
  let s = o.s0, prevLit = S.ctx.state.vodenje.cilj, prevKey = prevLit && prevLit.x + ',' + prevLit.z;
  for (let t = 0; t < o.max; t += o.dt) {
    s += o.v * o.dt; place(s);
    S.step(o.dt, P);
    const st = S.ctx.state.vodenje, key = st.cilj && st.cilj.x + ',' + st.cilj.z;
    if (key !== prevKey) log.switches.push({ t, s, from: prevKey, to: key, gap: 0 });
    prevKey = key;
    const view = V._view();
    if (view.arr.length > log.arrows) log.arrows = view.arr.length;
    if (view.arr.some(a => a < V.s())) log.behind++;
    if (view.lit > 1) log.multi++;
    log.speedMin = Math.min(log.speedMin, P.speed);
    log.states.push(st.naloga);
    if (o.until && o.until(st, s)) break;
    if (S.over()) { log.over = true; break; }
    if (s > T.len - 1) break;
  }
  log.st = S.ctx.state.vodenje; log.P = P; log.s = s;
  return log;
}

// 1. the trial sequence: three rings on the parking lot, then a row of rings, then 'go to s' and a task of its own (done, score)
let started = [], stepped = 0;
V.zaporedje([
  { id: 'p-trije', ime: 'Trije krogi', navodilo: 'Skozi tri kroge.', s1: 60, krogi: [{ s: 20 }, { s: 40, d: 1 }, { s: 60, d: -1 }], start: () => started.push('p-trije') },
  { id: 'p-vrsta', ime: 'Vrsta', navodilo: 'Vrsta krogov.', s1: 140, krogi: (ctx, VV) => VV.poPoti(90, 140, 25), start: () => started.push('p-vrsta') },
  { id: 'p-svoja', ime: 'Svoja', navodilo: 'Do konca.', s1: 300, puscice: 'pot', start: (ctx, VV) => { started.push('p-svoja'); VV.do(260, 4); },
    step: () => { stepped++; }, done: (ctx, VV) => VV.s() > 280, score: (ctx, VV) => ({ pts: 7, max: 9, txt: 'svoja' }) },
]);
let L = drive({});
check('trial: the sequence runs from start to end (each task started once, in order)', started.join() === 'p-trije,p-vrsta,p-svoja' && L.st.konec === true && L.over, started.join() + ' konec=' + L.st.konec);
check('trial: over() ends the drive after the last task', L.over && L.s < 300, Math.round(L.s) + ' m');
check('trial: points (10 a ring: 3 + 3 rings, then the task\'s own score 7 of 9)', L.st.tocke === 30 + 30 + 7 && L.st.max === 30 + 30 + 9, L.st.tocke + '/' + L.st.max);
check('trial: the tasks done, in order, with their points', L.st.opravljene.map(d => d.id + ':' + d.pts + '/' + d.max).join() === 'p-trije:30/30,p-vrsta:30/30,p-svoja:7/9', JSON.stringify(L.st.opravljene.map(d => [d.id, d.pts, d.max])));
check('trial: the task\'s step ran while it ran', stepped > 10, stepped + ' steps');
check('trial: the car never stopped (its speed untouched)', L.speedMin === 12, String(L.speedMin));
check('trial: each ring reached lights the next at once (the same step: never a step with no target between), 7 switches, only the last to none', L.switches.length === 7 && L.switches.slice(0, 6).every(w => w.to) && !L.switches[6].to, L.switches.map(w => Math.round(w.s) + (w.to ? '' : '·none')).join());
check('trial: one lit ring at a time, always', L.multi === 0);
check('trial: the rings reached, counted over the drive (lokacija)', L.st.lokacija === 7, String(L.st.lokacija));
check('trial: at most 24 arrows, never behind the car', L.arrows <= 24 && L.arrows >= 3 && L.behind === 0, 'max ' + L.arrows + ', behind ' + L.behind);
check('trial: the grey outlines of the rings passed (one each)', V._view().grey === 7, String(V._view().grey));

// 2. the HUD's state (T12) while a task runs
V.zaporedje([{ id: 'p-a', ime: 'A', navodila: [{ s: 0, txt: 'Prvo.', ico: 'S' }, { s: 30, txt: 'Drugo.', ico: 'L' }], s1: 80, krogi: [{ s: 50 }, { s: 80 }] }]);
L = drive({ until: (st, s) => s > 35 });
const st = L.st;
check('HUD: the state\'s shape (naloga, n, ime, navodilo, ico, napredek, tocke, cas, cilj {x, z, r}, razdalja, krog, krogov, opravljene, sporocilo, konec)',
  st.naloga === 1 && st.n === 1 && st.ime === 'A' && st.navodilo === 'Drugo.' && st.ico === 'L' && st.napredek === 0 && st.tocke === 0 && st.cas > 2.5 &&
  st.cilj && Math.abs(st.cilj.x - T.px[25]) < 0.5 && st.cilj.r === 3.3 && st.razdalja > 10 && st.razdalja < 17 && st.krog === 0 && st.krogov === 2 && Array.isArray(st.opravljene) && st.konec === false, JSON.stringify(st));
L = drive({ until: (st, s) => s > 52 });
check('HUD: a ring reached: its progress, points, the toast (»Lokacija 1 dosežena«), the next ring the target', L.st.napredek === 0.5 && L.st.tocke === 10 && L.st.sporocilo && L.st.sporocilo.txt === 'Lokacija 1 dosežena' && L.st.krog === 1, JSON.stringify([L.st.napredek, L.st.tocke, L.st.sporocilo, L.st.krog]));

// 3. a ring missed: the car drives 7 m off the line past the first ring → it goes grey without points, the next one lights
V.zaporedje([{ id: 'p-mimo', ime: 'Mimo', navodilo: 'x', s1: 90, krogi: [{ s: 30 }, { s: 60 }, { s: 90 }] }]);
L = drive({ d: (s) => (s < 45 ? 7 : 0) });
check('miss: a ring driven past goes out (no points), the next lights; the task ends', L.st.konec && L.st.opravljene[0].pts === 20 && L.st.opravljene[0].max === 30, JSON.stringify(L.st.opravljene[0]));
V.zaporedje([{ id: 'p-cakaj', ime: 'Čakaj', navodilo: 'x', s1: 30, zgresi: false, krogi: [{ s: 30 }] }]);
L = drive({ d: () => 7, max: 8 });
check('miss: zgresi false: the ring stays lit until the car is in it', !L.st.konec && L.st.cilj && L.st.krog === 0);

// 4. the start behind the line (s near the path's end): the progress unwrapped, no jump
V.zaporedje([{ id: 'p-start', ime: 'Start', navodilo: 'x', s1: 20, krogi: [{ s: 20 }] }]);
L = drive({ s0: -12 });
check('start behind the line: the ring at 20 m reached on time, not missed', L.st.konec && L.st.opravljene[0].pts === 10, JSON.stringify(L.st.opravljene[0]));

// 5. rings at (x, z): their place on the path found; arrows 'ovinki' only before a sharp turn; false: none
V.zaporedje([{ id: 'p-xz', ime: 'XZ', navodilo: 'x', s1: 70, puscice: false, krogi: [{ x: T.px[35], z: T.pz[35] }] }]);
L = drive({});
check('rings at (x, z): reached; arrows off (false): none', L.st.opravljene[0].pts === 10 && L.arrows === 0);
V.zaporedje(null);
{
  // the real 8 slots: drive the whole path; every ring reached, 8 tasks done, at most 24 arrows, never behind; ovinki on the circuit
  L = drive({ v: 20, max: 200 });
  check('the 8 slots: the whole path in one go (no stop), 8 tasks done, all rings reached', L.st.konec && L.st.opravljene.length === 8 && L.st.opravljene.every(d => d.pts === d.max && d.max === 10) && L.st.tocke === 80, L.st.opravljene.map(d => d.st + ':' + d.pts).join() + ' at ' + Math.round(L.s) + ' m');
  check('the 8 slots: at most 24 arrows, never behind the car', L.arrows <= 24 && L.behind === 0, 'max ' + L.arrows);
  const seqSt = [...new Set(L.states)];
  check('the 8 slots: the HUD\'s naloga 1 → 8 in order', seqSt.join() === '1,2,3,4,5,6,7,8', seqSt.join());
}
// a theme's task in a slot (V.naloga) and back (V.odjavi)
V.naloga({ st: 3, id: 'naloge-parkirisce-test', ime: 'Test', navodilo: 'x', s1: 220, krogi: (c, VV) => VV.poPoti(140, 220, 40) });
L = drive({ v: 20, until: (st) => st.naloga === 4 });
check('V.naloga: a theme\'s task in its slot (3 rings in slot 3)', L.st.opravljene[2] && L.st.opravljene[2].id === 'naloge-parkirisce-test' && L.st.opravljene[2].max === 30, JSON.stringify(L.st.opravljene[2]));
V.odjavi(3);
// V.cilj(): the lit ring itself (the object V.krog returned), the same as the HUD's cilj every step; null once the drive is over
{
  let made = null, same = 0, steps = 0, bad = [];
  V.naloga({ st: 2, id: 'cilj-test', ime: 'Test', navodilo: 'x', s1: 83, start: (c, VV) => { VV.krogi([]); made = VV.krog(T.px[35], T.pz[35]); } });
  L = drive({ v: 20, until: (st) => { const r = V.cilj(); steps++; if (st.naloga === 2 && made && !made.ok && r !== made) bad.push(steps); if ((r && st.cilj && r.x === st.cilj.x && r.z === st.cilj.z) || (!r && !st.cilj)) same++; return st.naloga === 3; } });
  check('V.cilj(): the lit ring, the very object V.krog returned while it is lit, and the HUD\'s cilj every step', made && made.ok && !bad.length && same === steps, 'steps ' + steps + ', same ' + same + ', bad ' + bad.length + ', reached ' + (made && made.ok));
  V.odjavi(2);
}
// a task with a done() of its own that waits after its last ring (T10: the finish ring before the line): the next task's first ring
// lights at once (the HUD's cilj, V.cilj(), the ring on the ground), never a step with no target
{
  let gap = 0, none = 0, prevNext = 0;
  V.zaporedje([
    { id: 'p-caka', ime: 'Čaka', navodilo: 'x', s1: 60, krogi: [{ s: 40 }], done: () => V.s() > 70 },
    { id: 'p-naprej', ime: 'Naprej', navodilo: 'x', s1: 120, krogi: [{ s: 120, d: 1 }] },
  ]);
  L = drive({ v: 12, until: (st, s) => {
    if (st.naloga === 1 && s > 42 && s < 70) { gap++; const r = V.cilj(); if (!st.cilj || !r || st.krog !== -1 || Math.abs(r.s - 120) > 2 || V._view().lit !== 1) none++; }
    if (st.naloga === 2 && !prevNext) prevNext = st.cilj && st.krog === 0 ? 1 : -1;
    return st.konec; } });
  check('a task waiting after its last ring: the next task\'s ring lit at once (HUD, V.cilj, on the ground), then its own', gap > 20 && none === 0 && prevNext === 1 && L.st.opravljene.length === 2 && L.st.opravljene[1].pts === 10, 'gap steps ' + gap + ', without ' + none + ', next ' + prevNext);
  V.zaporedje(null);
}
L = drive({ v: 20, until: (st) => st.naloga === 4 });
check('V.odjavi: the default back', L.st.opravljene[2].id === 'm3');
S.stop();
check('stop: nothing lit, no arrows, no outlines', V._view().lit === 0 && V._view().arr.length === 0 && V._view().grey === 0);

// 6. the geometry with real three.js: the world hook into its own root, frame(): 6 draw calls at most, no textures, 4 arrows at most
{
  global.THREE = require(path.join(ROOT, 'js', 'vendor', 'three.r128.min.js'));
  const root = new THREE.Group();
  V.zaporedje([{ id: 'p-geo', ime: 'G', navodilo: 'x', s1: 60, krogi: [{ s: 20 }, { s: 60 }] }]);
  const Lg = drive({ until: (st, s) => s > 24, world: () => S.world(root, {}, { T }) });
  const grp = root.children.find(c => c.name === 'sola-vodenje');
  S.frame({});
  const meshes = []; grp.traverse(o => { if (o.isMesh) meshes.push(o); });
  const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const drawn = meshes.filter(m => visible(m) && (!m.isInstancedMesh || m.count > 0));
  check('geometry: 6 meshes in all (lit ring 3, outlines, arrows, their glow), no textures', meshes.length === 6 && meshes.every(m => !m.material.map), meshes.map(m => m.name + (m.isInstancedMesh ? '×' + m.count : '')).join());
  check('geometry: while driving, ≤ 6 draw calls (the lit ring, 1 grey outline, the arrows)', drawn.length <= 6 && drawn.length >= 5, drawn.map(m => m.name).join());
  const arr = meshes.find(m => m.name === 'vodenje-puscice'), grey = meshes.find(m => m.name === 'vodenje-sivi');
  check('geometry: at most 24 arrows drawn (the instanced count), the passed ring grey', arr.count <= 24 && arr.count >= 2 && grey.count === 1, arr.count + ' arrows, ' + grey.count + ' grey');
  const lit = grp.children.find(c => c.name === 'vodenje-krog'), want = Lg.st.cilj;
  check('geometry: the lit ring where the HUD\'s target is', lit.visible && Math.abs(lit.position.x - want.x) < 1e-6 && Math.abs(lit.position.z - want.z) < 1e-6);
  let verts = 0; for (const m of meshes) verts += m.geometry.attributes.position.count * (m.isInstancedMesh ? m.count || 0 : 1);
  check('geometry: few vertices (under 3000)', verts < 3000, verts + ' vertices');
  V.stop(); V.world(new THREE.Group(), {}, { T }).frame({});
  S.stop();
  V.zaporedje(null); delete global.THREE;
}

// 7. Jezero and Toskana
for (const id of ['jezero', 'toskana']) {
  const d = C.TRACKS.find(x => x.id === id), t = d && new C.Track(d);
  check(`${id} is a track and builds`, !!t && t.len > 500 && !t.free, t ? Math.round(t.len) + ' m' : 'missing');
}

console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks passed`);
setTimeout(() => process.exit(bad ? 1 : 0), 0);
