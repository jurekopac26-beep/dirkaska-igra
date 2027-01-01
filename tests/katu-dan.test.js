// Katu-Jaryk: the race day (js/world-katu-dan.js, docs/proge/katu.md »Dan dirke«): the ambulance, the marshals, the sign 3.2 and the police car at
// both ends, the tape. In Node, with the game's track and a stand-in for World.api and for the world's builder: everything stands past the barrier
// line, clear of what the builder has already put there, and nothing carries letters.
//   node tests/katu-dan.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore, ROOT, pageScripts } = require('./lib/core.js');

const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'katu')), def = T.def, src = fs.readFileSync(path.join(ROOT, 'js/world-katu-dan.js'), 'utf8');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// metres past the barrier line of the nearest place of the road (below 0: on the road's side)
const past = (x, z) => { let m = 1e18; for (let i = 0; i < T.N; i++) { const dx = x - T.px[i], dz = z - T.pz[i], d = Math.hypot(dx, dz), side = dx * T.nx[i] + dz * T.nz[i] > 0 ? T.br[i] : T.bl[i]; if (d - side < m) m = d - side; } return m; };
const onSide = (s, side, ex) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
const hy = (x, z) => { let m = 1e18, k = 0; for (let i = 0; i < T.N; i++) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < m) { m = d; k = i; } } return T.hy[k]; };

// the builder's side: flat across, dry; `excl` with the side roads' corridors, as the world lays them (5.3 m), and one soft plot (a crowd's)
function run(source) {
  const put = [], people = [], boards = [], excl = [], soft = { x: 0, z: 0, r: 1e6 };
  for (const S of T.stubs) for (let t = S.tb; t < S.L; t += 3) { const p = T.stubPt(S.k, t, {}); excl.push({ x: p.x, z: p.z, r: 5.3 }); }
  const roads = excl.slice(); excl.push(soft);
  const World = { api: { sync: [], clamp: (v, a, b) => Math.min(b, Math.max(a, v)), box: (g, x, y, z) => put.push(['box', x, y, z]), cyl: (g, x, y, z) => put.push(['cyl', x, y, z]), parkedCar: (g, x, y, z) => put.push(['car', x, y, z]),
    crowdPut: (cr, x, y, z, fx, fz, o) => { people.push({ x, y, z, fx, fz, ...o }); return true; } }, ext: {} };
  new Function('World', source)(World); World.api.T = T; for (const f of World.api.sync) f();
  const st = World.ext.katuDan({ def, scen: { get: () => ({}) }, CR: { avoid() {} }, excl, crSoft: new Set([soft]), exclPush: (x, z, r) => { const e = { x, z, r }; excl.push(e); return e; }, onSide,
    bannerQ: (...a) => boards.push(a), ban2: {}, sStart: T.startS, gH: (x, z) => hy(x, z), near: past, riv: () => -100, slope: () => 0 });
  return { st, put, people, boards, roads };
}
const { st, put, people, boards, roads } = run(src);

const page = pageScripts(path.join(ROOT, 'index.html')), at = (f) => page.indexOf(f), world = fs.readFileSync(path.join(ROOT, 'js/world-katu.js'), 'utf8');
check('page: the file is loaded after the track\'s world', at('js/world-katu.js') >= 0 && at('js/world-katu-dan.js') > at('js/world-katu.js'));
check('hook: called before the spectators, who keep clear of it', world.indexOf('World.ext.katuDan(') > 0 && world.indexOf('World.ext.katuDan(') < world.indexOf('/* ---- spectators:'));
check('built: one ambulance, a police car and the sign 3.2 at both ends, tape', st.amb === 1 && st.police === 2 && st.signs === 2 && boards.length === 2 && st.tape > 0, JSON.stringify(st));
check('every place a number', put.length > 0 && put.every(p => p.slice(1).every(Number.isFinite)) && people.every(p => [p.x, p.y, p.z, p.fx, p.fz].every(Number.isFinite)), `${put.length} parts, ${people.length} marshals`);
{ const m = Math.min(...put.map(p => past(p[1], p[3])), ...people.map(p => past(p.x, p.z))); check('all of it past the barrier line', m > 0, `the nearest ${m.toFixed(2)} m past it`); }
{ const d = (x, z) => Math.min(...people.map(p => Math.hypot(p.x - x, p.z - z)));
  const mouths = T.stubs.map(S => { const p = T.stubPt(S.k, Math.max(S.tb + 4, S.tv[0] + 3, S.tv[1] + 3), {}); return d(p.x, p.z); });
  check('a marshal at every side road\'s mouth, none on it', mouths.every(v => v < 14) && people.every(p => roads.every(e => Math.hypot(p.x - e.x, p.z - e.z) >= e.r)), mouths.map(v => v.toFixed(1)).join(', ') + ' m');
  const hp = def.hairpins.map(([s]) => { const i = T.idx(T.startS + s - 55); return d(T.px[i], T.pz[i]); });
  check('marshals before every hairpin where the ground is level', hp.every(v => v < 45), hp.map(v => v.toFixed(0)).join(', ') + ' m'); }
check('the marshals count, all in the orange vest', st.marshals === people.length && people.every(p => p.staff && p.col.join() === '0.98,0.5,0.08'));
check('no letters on anything: the file draws no text', !/fillText|strokeText/.test(src));
{ const off = run(src.replace('DAN_DIRKE = true', 'DAN_DIRKE = false')); check('the switch: off, nothing is built', off.st === null && !off.put.length && !off.people.length && !off.boards.length); }

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
