// Kariera Atlas, the map (js/kariera-atlas-svet.js, -elementi.js, -zemljevid.js; PR #1572, docs/kariera-atlas.md): the data and the world
// without a browser (three.js r128 in Node, no WebGL):
//   1. the places: 19, unique, inside the plan's picture; every capsule on a place, the dioramas on places
//   2. the stages (stopnje) of the path as the map shows them: the four stage capsules on stages 2..5, the thresholds rising from 0
//   3. unlocking (odklepanje): new: stage 1 open, the rest locked; the stars of stage 2's threshold open it, one star less does not
//   4. the categories: every real track one of the four, a rally track makes an event RALLY, each category has events on the path
//   5. the roads (poti): the mountain roads end at their huts, the highways cross the picture, the roundabouts (krožišča, Matej 5. 12.)
//   6. the build: no error, every position finite, the limits (at most 25 draw calls, 250 thousand drawn vertices,
//      120 thousand in the geometries, each once: the user's decision 18. 12., A)
//   7. the close view (step 3, js/kariera-atlas-blizu.js): each in NEAR (the lots and AIRFIELD, TRUCK DEPOT) built alone, finite, in its limits, the camera filling the free part
//      of the screen; none for the huts
// (the picture in a real page, its errors and the renderer's own count: tests/browser/kariera-atlas.test.mjs)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore } = require('./lib/core.js');
const C = loadCore();
const K = require('../js/kariera.js');

let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const ROOT = path.join(__dirname, '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* ---- the three files in a page of their own: window, a 2D canvas that draws nothing, three.js ---- */
const noop = () => {};
const ctx2d = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const doc = {
  createElement: (tag) => tag === 'canvas' ? { width: 0, height: 0, style: {}, getContext: () => ctx2d, addEventListener: noop } : { style: {}, setAttribute: noop, appendChild: noop, addEventListener: noop, classList: { add: noop, remove: noop } },
  createElementNS: (ns, tag) => doc.createElement(tag), addEventListener: noop,
};
const sb = { console, Math, Date, JSON, Float32Array, Uint8Array, Uint16Array, Uint32Array, Int32Array, Uint8ClampedArray, ArrayBuffer, Map, Set, WeakMap, Proxy, Symbol, Object, Array, Number, String, Error, isFinite, parseFloat, parseInt,
  document: doc, performance: { now: () => 0 }, requestAnimationFrame: noop, addEventListener: noop, matchMedia: () => ({ matches: false }), devicePixelRatio: 1, navigator: { userAgent: 'node' }, self: null };
sb.window = sb; sb.self = sb; sb.globalThis = sb;
vm.createContext(sb);
vm.runInContext(src('js/vendor/three.r128.min.js'), sb, { filename: 'three.r128.min.js' });
const T3 = sb.THREE;
// (the roads of the world are the module's own: read here as the file has them, the file itself not changed)
const SV = 'js/kariera-atlas-svet.js', svSrc = src(SV);
const OWN = ['ROADS', 'LOOP', 'RAIL', 'RIVER'].filter(k => new RegExp('const ' + k + ' = ').test(svSrc));
vm.runInContext(src('js/kariera-atlas-elementi.js'), sb, { filename: 'kariera-atlas-elementi.js' });
const EXP = svSrc.lastIndexOf('window.AtlasSvet = {');
vm.runInContext(svSrc.slice(0, EXP) + 'window.AtlasSvet = { _own: { ' + OWN.join(', ') + ' },' + svSrc.slice(EXP + 'window.AtlasSvet = {'.length), sb, { filename: 'kariera-atlas-svet.js' });
vm.runInContext(src('js/kariera-atlas-zemljevid.js'), sb, { filename: 'kariera-atlas-zemljevid.js' });
const S = sb.AtlasSvet, E = sb.AtlasElementi, Z = sb.MenuAtlas;
check('the three modules load (AtlasSvet, AtlasElementi, MenuAtlas)', !!(T3 && S && E && Z), [!!T3, !!S, !!E, !!Z].join());

/* ---- 1. the places ---- */
const ids = S.PLACES.map(p => p.id);
check('9 places (30. 12.: POLICE off with its way; 17. 12.: the SNOW hut), each id once', ids.length === 9 && new Set(ids).size === 10 && !S.at('snow'), ids.join(','));
check('every place inside the plan\'s picture (1920 × 1080)', S.PLACES.every(p => p.u >= 0 && p.u <= 1920 && p.v >= 0 && p.v <= 1080), S.PLACES.filter(p => !(p.u >= 0 && p.u <= 1920 && p.v >= 0 && p.v <= 1080)).map(p => p.id).join());
check('every place has what is built there (k)', S.PLACES.every(p => typeof p.k === 'string' && p.k));
const near = []; for (let i = 0; i < S.PLACES.length; i++) for (let j = i + 1; j < S.PLACES.length; j++) { const a = S.PLACES[i], b = S.PLACES[j]; if (Math.hypot(a.u - b.u, a.v - b.v) < 60) near.push(a.id + '/' + b.id); }
check('no two places on top of each other (60 px apart in the plan)', !near.length, near.join());
check('at(id): the place, null for an unknown one', S.at('circuit') && S.at('circuit').id === 'circuit' && S.at('nikjer') === null);
const caps = Z.CAPS || [];
check('9 capsules (30. 12.), each on a place of the world', caps.length === 9 && caps.every(c => S.at(c.id)), caps.filter(c => !S.at(c.id)).map(c => c.id).join());
check('each capsule once; a name, an icon and its colour', new Set(caps.map(c => c.id)).size === caps.length && caps.every(c => c.name && c.i && /^#[0-9a-f]{6}$/i.test(c.c)));
check('the capsules\' names in English capitals, no comma (places only)', caps.every(c => c.name === c.name.toUpperCase() && !c.name.includes(',')));
const OFF = ['snow'];   // (v17b: dioramas kept in AtlasElementi but not on the map)
const ON = E.IDS.filter(id => !OFF.includes(id));
check('the dioramas (AtlasElementi.IDS, SNOW aside) each on a place', ON.length >= 9 && ON.every(id => S.at(id)), ON.filter(id => !S.at(id)).join(','));

/* ---- 2. the stages ---- */
const P = K.pot(C.TRACKS, C.CATS);
const novo = () => K.novo({ on: true, money: 0 });
let v = K.view(novo(), P, []);
const st = v.atlas.stopnje, stc = caps.filter(c => c.w === 'st');
check('the path has 5 stages, numbered 1..5', st.length === 5 && st.every((s, i) => s.n === i + 1), st.map(s => s.n).join());
check('no stage capsules (17. 12.: CLUB, NATIONAL, ELITE, ATLAS CUP off the map)', stc.length === 0, stc.map(c => c.id).join());
check('every stage\'s events reachable through a category capsule', st.every(s => s.dogodki.every(e => caps.some(c => c.w === 'kat' && c.id === S.kategorija(e, C.TRACKS)))));
check('the 9 places off the map (17. 12., POLICE 30. 12.)', ['police', 'airfield', 'trophies', 'train', 'guestcars', 'club', 'national', 'elite', 'atlascup'].every(id => !S.at(id) && !caps.some(c => c.id === id) && !E.IDS.includes(id) && !(E.NEAR || []).includes(id)));
const pr = v.atlas.pragovi;
check('the thresholds: one a stage, from 0, rising', pr.length === 5 && pr[0] === 0 && pr.every((x, i) => !i || x > pr[i - 1]), pr.join('/'));
check('the thresholds as Matej 9. 12. (9/20/33/46: the game\'s own, MenuAtlas.PRAGI null)', Z.PRAGI === null && K.PRAG.join('/') === '0/9/20/33/46', K.PRAG.join('/'));
check('the thresholds reachable: the last under the path\'s stars', pr[4] <= v.atlas.max && v.atlas.max === P.max, pr[4] + ' of ' + v.atlas.max);
check('each stage: its prag, max = 3 a event, events', st.every((s, i) => s.prag === pr[i] && s.max === s.dogodki.length * 3 && s.dogodki.length > 0), st.map(s => s.dogodki.length).join('/'));
check('the championships of the stages (Matej 5. 12.: 5/6/7)', Array.isArray(Z.PRVENSTVA) && Z.PRVENSTVA.join('/') === '5/6/7', String(Z.PRVENSTVA));
const evIds = st.flatMap(s => s.dogodki.map(e => e.id));
check('every event once on the map, in its own stage', new Set(evIds).size === evIds.length && st.every(s => s.dogodki.every(e => e.stopnja === s.n)));
check('every event: tracks, 3 coin steps rising, a kind the map names', st.every(s => s.dogodki.every(e => e.tracks.length && e.kovanci.length === 3 && e.kovanci[0] < e.kovanci[1] && e.kovanci[1] < e.kovanci[2] && e.kind)));

/* ---- 3. unlocking ---- */
check('new: stage 1 open, 2..5 locked, 0 stars', v.stopnja === 1 && st[0].odprta && st.slice(1).every(s => !s.odprta) && v.atlas.zvezdice === 0);
check('new: stage 1\'s events open (a class cup: with a car of its class), the others locked', st[0].dogodki.every(e => e.stanje === (e.vrsta === 'razred' ? 'zaklenjen' : 'odprt')) && st.slice(1).every(s => s.dogodki.every(e => e.stanje === 'zaklenjen')));
// stars by winning stage 1's events (best 1: their 3 stars) until the threshold of stage 2, and one star short of it
function zWins(stage, need) {
  const car = novo(); car.pot = Object.assign({}, car.pot, { pokali: {} });
  let z = 0;
  for (const e of st[stage - 1].dogodki) {   // the place giving the most stars that still fits (1st place: the most)
    if (z >= need) break;
    for (let best = 1; best <= 3; best++) { const g = K.zvezdice(e, best); if (g > 0 && z + g <= need) { car.pot.pokali[e.id] = best; z += g; break; } }
  }
  return { car, z };
}
let w = zWins(1, pr[1]);
v = K.view(w.car, P, []);
check('the stars of stage 2\'s threshold: stage 2 open, 3 still locked', w.z >= pr[1] && v.atlas.zvezdice === w.z && v.stopnja === 2 && v.atlas.stopnje[1].odprta && !v.atlas.stopnje[2].odprta, w.z + ' ★, stage ' + v.stopnja);
check('stage 2 open: its events open (class cups aside)', v.atlas.stopnje[1].dogodki.every(e => e.stanje === 'odprt' || e.vrsta === 'razred'));
check('the won events \'osvojen\' with their stars on the map', v.atlas.stopnje[0].dogodki.filter(e => w.car.pot.pokali[e.id]).every(e => e.stanje === 'osvojen' && e.zvezdice >= 1));
w = zWins(1, pr[1] - 1);
v = K.view(w.car, P, []);
check('one star short: stage 2 still locked', w.z < pr[1] && v.stopnja === 1 && !v.atlas.stopnje[1].odprta, w.z + ' ★');
check('a stage once open stays open (the save\'s stopnja)', K.view(Object.assign(novo(), { pot: Object.assign({}, novo().pot, { stopnja: 3 }) }), P, []).stopnja === 3);

/* ---- 4. the categories ---- */
check('four categories: circuit, street, openroads, rally', S.KAT.join() === 'circuit,street,openroads,rally');
const katc = caps.filter(c => c.w === 'kat');
check('the category capsules are the four', katc.map(c => c.id).sort().join() === [...S.KAT].sort().join(), katc.map(c => c.id).join());
const real = C.TRACKS.filter(d => !d.test && !d.pending);
check('every real track: one of the four', real.every(d => S.KAT.includes(S.vrstaProge(d))), real.filter(d => !S.KAT.includes(S.vrstaProge(d))).map(d => d.id).join());
check('no track: circuit', S.vrstaProge(null) === 'circuit' && S.kategorija(null, C.TRACKS) === 'circuit');
const rallyT = real.find(d => S.vrstaProge(d) === 'rally'), circT = real.find(d => S.vrstaProge(d) === 'circuit');
check('one rally track makes an event RALLY', rallyT && circT && S.kategorija({ tracks: [circT.id, circT.id, rallyT.id] }, C.TRACKS) === 'rally', rallyT && rallyT.id);
check('an open road (def.open) is OPEN ROADS, a gravel one RALLY', S.vrstaProge({ open: true }) === 'openroads' && S.vrstaProge({ open: true, roadSurface: 'makadam' }) === 'rally' && S.vrstaProge({ surf: [[0, 1, 'makadam']] }) === 'rally');
const all = v.atlas.stopnje.flatMap(s => s.dogodki), per = Object.fromEntries(S.KAT.map(k => [k, all.filter(e => S.kategorija(e, C.TRACKS) === k).length]));
check('each category capsule has events on the path', S.KAT.every(k => per[k] > 0), JSON.stringify(per));
check('the categories split the events (each event in one)', S.KAT.reduce((a, k) => a + per[k], 0) === all.length);

/* ---- 5. the roads ---- */
const own = S._own || {};
check('the world\'s roads read (ROADS, LOOP, RAIL)', Array.isArray(own.ROADS) && Array.isArray(own.LOOP) && Array.isArray(own.RAIL), OWN.join());
const R = own.ROADS || [];
const end = (r) => r.p[r.p.length - 1], d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const hw = R.filter(r => r.c === 'hw');
check('two highways across the picture (from beyond the left edge)', hw.length === 2 && hw.every(r => r.p[0][0] < 0 && r.p.length >= 8), hw.length);
check('every road: points as [u, v] numbers, a half width', R.every(r => r.p.length >= 2 && r.p.every(q => q.length === 2 && q.every(Number.isFinite)) && r.w > 0 && r.w <= 1.2));
for (const [id, c] of [['rally', 'gramoz']]) {
  const r = R.find(x => x.c === c), pl = S.at(id);
  check(`the gravel road ends at ${id.toUpperCase()}'s hut (within 20 px)`, r && pl && d2(end(r), [pl.u, pl.v]) < 20, r && pl && Math.round(d2(end(r), [pl.u, pl.v])) + ' px');
}
const ser = R.find(r => r.c !== 'hw' && pl2(r, 'openroads'));   // (by where it ends: its kind, c, may change)
function pl2(r, id) { const pl = S.at(id); return pl && d2(end(r), [pl.u, pl.v]) < 20; }
check('the serpentine ends at OPEN ROADS\' top, with hairpins (≥ 4 turns)', ser && turns(ser.p) >= 4, ser && turns(ser.p) + ' turns');
function turns(p) { let t = 0, sg = 0; for (let i = 1; i < p.length; i++) { const du = p[i][0] - p[i - 1][0]; if (Math.abs(du) < .5) continue; const s = Math.sign(du); if (sg && s !== sg) t++; sg = s; } return t; }   // (hairpins: the road turning back across, the points dense)
check('the loop: a closed track in front of CIRCUIT\'s stands (v21b)', own.LOOP && own.LOOP.length >= 8 && (() => { const u = own.LOOP.map(q => q[0]), v = own.LOOP.map(q => q[1]), a = S.at('circuit'); return Math.min(...u) < a.u && Math.max(...u) > a.u && Math.min(...v) > a.v && Math.min(...v) - a.v < 100; })());
check('roundabouts chosen (KRIZISCE \'krog\', Matej 5. 12.)', S.KRIZISCE === 'krog', S.KRIZISCE);

/* ---- 6. the build ---- */
const scene = new T3.Scene();
let out = null, err = null;
const warn = console.warn; let warns = 0; console.warn = (...a) => { warns++; warn('  (warn)', ...a); };
try { out = S.build(T3, scene); } catch (e) { err = e; }
console.warn = warn;
check('the world builds without an error or a warning', out && !err && !warns, err ? String(err.stack || err).split('\n').slice(0, 3).join(' | ') : warns + ' warnings');
if (out) {
  let calls = 0, verts = 0, nan = 0, meshes = [];
  scene.traverse(o => {
    if (!(o.isMesh || o.isPoints || o.isLine) || !o.visible) return;
    const m = Array.isArray(o.material) ? o.material.length : 1, g = o.geometry, p = g.attributes.position, k = o.isInstancedMesh ? o.count : 1;
    calls += m; verts += p.count * k; meshes.push(o);
    for (let i = 0; i < p.array.length; i++) if (!Number.isFinite(p.array[i])) { nan++; break; }
    if (o.isInstancedMesh) for (let i = 0; i < o.instanceMatrix.array.length; i++) if (!Number.isFinite(o.instanceMatrix.array[i])) { nan++; break; }
  });
  check('at most 25 draw calls', calls <= 25 && calls >= 1, calls + ' calls');
  check('at most 250 thousand vertices (the build\'s own count the same)', verts <= 250000 && verts === out.verts, verts + ' (build: ' + out.verts + ')');
  check('at most 120 thousand vertices in the geometries, each once (decision 18. 12., A)', Number.isFinite(out.geo) && out.geo > 0 && out.geo <= 120000, out.geo + ' in the geometries');
  check('every position and instance finite (no NaN)', !nan, nan + ' meshes with NaN');
  check('every mesh has its index inside its positions', meshes.every(o => { const ix = o.geometry.index, c = o.geometry.attributes.position.count; if (!ix) return true; let mx = 0; for (const i of ix.array) if (i > mx) mx = i; return mx < c; }));
  check('the dioramas built, one mesh, a top for each on the map', out.dio && out.dio.mesh && ON.every(id => out.dio.top[id] && Number.isFinite(out.dio.top[id].y)), out.dio && Object.keys(out.dio.top).length + ' tops');
  check('the map\'s bounds round the centre', out.bounds && out.bounds.x0 < 0 && out.bounds.x1 > 0 && out.bounds.z0 < 0 && out.bounds.z1 > 0);
  const hAt = out.hAt, onLand = S.PLACES.filter(p => { const q = S.toWorld(p.u, p.v); return q.every(Number.isFinite) && Math.abs(q[1] - hAt(q[0], q[2])) < .6; });
  check('every place stands on the land (toWorld on the height)', onLand.length === S.PLACES.length, S.PLACES.filter(p => !onLand.includes(p)).map(p => p.id).join());
  check('the places in the map\'s bounds (the drag reaches them)', S.PLACES.every(p => { const q = S.toWorld(p.u, p.v); return q[0] > out.bounds.x0 - 80 && q[0] < out.bounds.x1 + 80 && q[2] > out.bounds.z0 - 80 && q[2] < out.bounds.z1 + 80; }));
  // the roundabouts: a ring where a road (not a highway) ends at a highway, as the build makes them
  const W3 = (q) => S.toWorld(q[0], q[1]), H3 = hw.map(r => r.p.map(W3));
  let rings = 0;
  for (const r of R) if (r.c !== 'hw') for (const q of [r.p[0], end(r)]) { const p = W3(q); if (H3.some(L => L.some(h => Math.hypot(h[0] - p[0], h[2] - p[2]) < 6))) rings++; }
  check('roundabouts where the roads join the highways (v17b: ≥ 2)', rings >= 2, rings + ' joins');
  // a second build: the same world (no randomness from outside)
  const s2 = new T3.Scene(), o2 = S.build(T3, s2);
  check('a second build: the same vertices', o2.verts === out.verts, o2.verts + ' / ' + out.verts);
}

/* ---- 7. the close view (step 3): a tap on a place with a diorama shows it as its picture ---- */
vm.runInContext(src('js/kariera-atlas-blizu.js'), sb, { filename: 'kariera-atlas-blizu.js' });
const B = sb.AtlasBlizu, LOTS = E.lots().map(l => l.id), NEAR = E.NEAR || [];
check('the close view loads (AtlasBlizu.build)', !!(B && typeof B.build === 'function'));
if (B) {
  const huts = E.IDS.filter(id => !NEAR.includes(id)), only = NEAR.filter(id => !E.IDS.includes(id));
  check('no close view for the huts or an unknown place (null)', huts.length >= 1 && huts.every(id => B.build(T3, id) === null) && B.build(T3, 'nowhere') === null, huts.join());
  check('the close views (NEAR): each lot on the map (v17b: TRUCK DEPOT on the map too)', LOTS.every(id => NEAR.includes(id)) && LOTS.includes('truck') && !only.length, only.join());
  const W = 1920, H = 1080, box = { x0: 0, y0: 118, x1: 1450, y1: 1072 }, bw = box.x1 - box.x0, bh = box.y1 - box.y0, rows = [];
  for (const id of NEAR) {
    let nv = null, e = null;
    try { nv = B.build(T3, id); } catch (x) { e = x; }
    const r = { id, ok: !!nv && !e, err: e ? String(e.stack || e).split('\n').slice(0, 2).join(' | ') : '' };
    if (nv) {
      let meshes = 0, verts = 0, nan = 0, dio = null, sun = 0;
      nv.scene.traverse(o => {
        if (o.isDirectionalLight && o.castShadow) sun++;
        if (!o.isMesh || !o.visible) return;
        meshes++; const p = o.geometry.attributes.position; verts += p.count; if (!dio || p.count > dio.geometry.attributes.position.count) dio = o;
        for (let i = 0; i < p.array.length; i++) if (!Number.isFinite(p.array[i])) { nan++; break; }
      });
      nv.fit(W, H, box);
      const c = nv.cam, bb = (dio.geometry.computeBoundingBox(), dio.geometry.boundingBox), q = new T3.Vector3();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const sx of [bb.min.x, bb.max.x]) for (const sy of [bb.min.y, bb.max.y]) for (const sz of [bb.min.z, bb.max.z]) {
        q.set(sx, sy, sz).project(c); const px = (q.x + 1) * .5 * W, py = (1 - q.y) * .5 * H;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      Object.assign(r, { meshes, verts, own: nv.verts, prog: typeof nv.draw === 'function' && !!nv.opt && nv.opt.n >= 1 && nv.opt.n <= 100 && nv.frames() === 0, dioV: dio.geometry.attributes.position.count, nan, sun,
        cam: [c.position.x, c.position.y, c.position.z, ...c.projectionMatrix.elements].every(Number.isFinite),
        inBox: x0 >= box.x0 - W * .05 && x1 <= box.x1 + W * .05 && y0 >= box.y0 - H * .05 && y1 <= box.y1 + H * .05,
        fill: Math.max((x1 - x0) / bw, (y1 - y0) / bh) });
      try { nv.dispose(); } catch (x) { r.ok = false; r.err = 'dispose: ' + x; }
    }
    rows.push(r);
  }
  const bad7 = (f) => rows.filter(r => !f(r)).map(r => r.id + (r.err ? ' ' + r.err : '')).join() || '';
  check('each close view builds without an error (' + NEAR.length + ')', NEAR.length >= 8 && rows.every(r => r.ok), bad7(r => r.ok));
  // (light B, 13. 12.: the sun and the sky's direction each cast a shadow; the picture averaged over opt.n frames, 6 draw calls a frame, then 1)
  const okB = (r) => r.meshes === 2 && r.sun === 2 && r.prog;
  check('each close view: the diorama and the lawn (2 meshes), the sun and the sky casting shadows (6 draw calls a frame, at most 100 frames, then 1)', rows.every(okB), bad7(okB));
  check('each close view: every position finite, the camera finite', rows.every(r => r.nan === 0 && r.cam), bad7(r => r.nan === 0 && r.cam));
  check('each close view: its own count (verts) the diorama\'s, at most 60 thousand vertices', rows.every(r => r.own === r.dioV && r.verts <= 60000), rows.map(r => r.id + ':' + r.verts).join(' '));
  check('each close view: the camera fills the free part (inside it, at least 60 % of a side)', rows.every(r => r.inBox && r.fill >= .6), rows.filter(r => !(r.inBox && r.fill >= .6)).map(r => r.id + ':' + (r.fill || 0).toFixed(2) + (r.inBox ? '' : ' out')).join() || rows.map(r => r.fill.toFixed(2)).join(' '));
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
