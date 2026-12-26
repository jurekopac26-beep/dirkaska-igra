// What a knock throws up and leaves behind, by what was hit and how fast (js/render.js: barMat, KNOCK, knockFx, rubWall, Skids.wall, sparks):
// the functions themselves, taken out of render.js, on stand-in pools. Steel, concrete, tyres, bales, timber (a tree too) and another car each give their own
// dust and bits, more the faster the knock; off tyres, bales and timber no spark flies and nothing metal is left; bales leave straw, concrete
// its crumbs, steel thin strips on the road; car to car each throws its own paint; a rub leaves one unbroken scrape as long as the slide on the
// barrier's face, in the skid marks' own buffer and never in a time trial's log. No new Math.random, nothing written into the race's car.
//   node tests/snovi-trka.test.js
// @run with ^js\/render\.js$
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js'), Core = loadCore(), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'render.js'), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('js/render.js: not found: ' + a); return src.slice(i, j); };
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${x ? ' · ' + x : ''}`); };
const code = cut('  function barMat(c) {', '  /* ---------------- the pit stop\'s camera'), skidsSrc = cut('  class Skids {', '  /* ---------------- the marks of the last time trial runs');
class Attr { constructor(a) { this.array = a; this.updateRange = { offset: 0, count: -1 }; } setUsage() { return this; } }
class Obj { constructor() { this.userData = {}; } setAttribute() {} setIndex() {} setDrawRange(a, n) { this.n = n; } }
const THREE = { Color: class { constructor(h) { this.h = h; } }, BufferAttribute: Attr, BufferGeometry: Obj, Sphere: Obj, Vector3: Obj, MeshBasicMaterial: Obj, Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; this.userData = {}; } } };
let rnd = 0; const M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = () => { rnd++; return 0.5; };
const T = { px: [0], pz: [0], nx: [0], nz: [1], def: {}, ogr: [0], ogl: [0], snov(q, s) { const v = (s > 0 ? this.ogr : this.ogl)[q.a]; return v < 0 ? 1 : v; } };
const mk = new Function('Core', 'THREE', 'Math', 'curTrack', 'MK_LOG', `const clamp = Core.clamp; let world = null, wetW = 0, todK = 0, seed = 7; const rRnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const colArr = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; const dust = [], fire = [], laid = [];
const pool = (L) => ({ mute: false, emit(...a) { if (!this.mute) L.push(a); } }), particles = pool(dust), sparkP = pool(fire), xShards = (n, x, y, z, out, vx, vz, col, sl, lg) => laid.push({ n, x, z, out: out.slice(), col, lg });
${skidsSrc}
const skids = new Skids(400); ${code}
return { barMat, hitMat, KNOCK, knockFx, rubWall, sparks, skids, dust, fire, laid, sparkP, wet: (w) => { wetW = w; }, world: (w) => { world = w; }, tod: (k) => { todK = k; } };`);
const R = mk(Core, THREE, M, T, 100);
const car = (o) => Object.assign({ color: 0xc02030, x: 0, z: 3, vx: 20, vz: 0, speed: 20, roadY: 0, fxWall: 0, fxCar: 0, fxQ: 0, wallX: 1, wallZ: 5, contactX: 1, contactZ: 4, q: { a: 0, i: 0, k: -1, d: 4, t: 0 } }, o);
const knock = (mt, w, o) => { R.dust.length = R.laid.length = 0; const c = Object.freeze(car(Object.assign({ fxWall: mt === 5 ? 0 : w, fxCar: mt === 5 ? w : 0 }, o))); R.knockFx({}, c, mt); return { dust: R.dust.slice(), laid: R.laid.slice() }; };
const bits = (L) => L.filter(p => p[8] < 0.25), puffs = (L) => L.filter(p => p[8] >= 0.25), mean = (L, k) => L.reduce((s, p) => s + p[k], 0) / (L.length || 1);
const IME = ['steel', 'concrete', 'tyres', 'bales', 'timber', 'car'];

// 1. what stands on the line: the core's own answer, the world's without its data, nothing (-1), a side road and the open world concrete
{
  const c = car(), S = [0, 1, 2, 3, 4].map(k => { T.ogr = [k]; return R.barMat(c); }); T.ogr = [2]; T.ogl = [3];
  ok('the barrier\'s material is the core\'s own answer', S.join() === '0,1,2,3,4' && R.barMat(car({ q: { a: 0, i: 0, k: -1, d: -4, t: 0 } })) === 3, S.join(' '));
  R.world({ barKind: () => -1 }); const n = R.barMat(c); R.world({ barKind: () => 0 }); T.ogr = T.ogl = null; const w = R.barMat(c); R.world(null);
  ok('nothing on the line -1, without data the world\'s answer, else concrete', n === -1 && w === 0 && R.barMat(c) === 1 && R.barMat(car({ q: { a: 0, i: 0, k: 2, d: 4 } })) === 1);
  T.ogr = [0]; T.ogl = [0];
}
// 1b. a tree or a post in front of the barrier (Track.ovr): what it is made of itself, and what flies off it flies towards the car
{
  const cv = Core.TX.cv, at = (r, t, o) => { T.ovr = new Map([[0, [{ x: 1, z: 5 + r, r, t }]]]); return R.hitMat(car(Object.assign({ fxWall: 10 }, o))); };
  Core.TX.cv = 6; const a = [at(0.3, true), at(0.06, false), at(0.39, false), at(0.3, true, { wallX: 3 }), at(0.3, true, { fxWall: 0 })], own = (at(0.3, true), knock(4, 20, { x: 4, z: 5 }).laid[0].out);
  T.ovr = null; const off = knock(4, 20, { x: 4, z: 5 }).laid[0].out; Core.TX.cv = 5; const old = at(0.3, true); Core.TX.cv = cv; T.ovr = null;
  ok('a trunk is timber, a thin post steel, a thick one concrete; beside it, without a knock and in the older crashes the barrier\'s own', a.join() === '4,0,1,0,0' && old === 0, `${a} ${old}`);
  ok('off a trunk the splinters fly towards the car, off a barrier towards the road', own[0] > 0.99 && Math.abs(own[1]) < 0.01 && off[1] === -1, `${own} ${off}`);
}
// 2. every material its own dust and bits, more the faster the knock
{
  const F = IME.map((n, k) => knock(k, 14)), S = IME.map((n, k) => knock(k, 5));
  ok('a faster knock throws up more, whatever was hit', F.every((f, k) => f.dust.length > S[k].dust.length * 1.5), IME.map((n, k) => `${n} ${S[k].dust.length}->${F[k].dust.length}`).join(', '));
  const L = F.map(f => mean(puffs(f.dust), 9)); ok('concrete gives the palest dust, tyres the darkest', L[1] === Math.max(L[0], L[1], L[2], L[4], L[5]) && L[2] === Math.min(...L), L.map((x, k) => `${IME[k]} ${x.toFixed(2)}`).join(', '));
  const st = bits(F[3].dust); ok('bales: light straw that hangs in the air, none of the car\'s paint', st.length > 20 && st.every(p => p[9] > p[11] * 1.6 && p[10] > p[11] * 1.4 && p[13] < 4), `${st.length} pieces`);
  const own = bits(knock(5, 14, { color: 0x2040c0 }).dust); ok('car to car: each throws its own paint', bits(F[5].dust).every(p => p[9] > p[11] * 2) && own.every(p => p[11] > p[9] * 2) && own.length > 10, `${own.length} pieces`);
  R.wet(1); const wet = puffs(knock(1, 14).dust).length; R.wet(0); ok('in the rain less dust', wet < puffs(F[1].dust).length * 0.6, `${puffs(F[1].dust).length} -> ${wet}`);
}
// 3. what stays on the road
{
  const L = IME.map((n, k) => knock(k, 20).laid[0]), none = IME.map((n, k) => knock(k, 4).laid.length);
  ok('concrete its lumps, steel strips, bales straw, timber splinters; tyres and another car nothing of their own', L[0] && L[0].lg > 1 && L[1] && !L[1].lg && !L[2] && L[3] && L[4] && L[4].lg > 1 && !L[5], L.map((x, k) => `${IME[k]} ${x ? x.n : 0}`).join(', '));
  ok('steel and concrete leave as many pieces at every speed', [9, 12, 16, 20, 30, 50].every(w => knock(0, w).laid[0].n === knock(1, w).laid[0].n));
  ok('a slow knock leaves nothing on the road', none.every(x => !x)); ok('on the road\'s side of the barrier', L[1].out[1] < -0.9 && L[1].z < 5);
  T.def.test = true; const f = IME.some((n, k) => knock(k, 20).laid.length); T.def.test = false; ok('nothing laid on a frozen track', !f);
}
// 4. the sparks: as many random numbers as ever, no bright flash asked for in the new look
{
  rnd = 0; R.fire.length = 0; R.sparks(0, 0, 10, 0); const a = [rnd, R.fire.length]; rnd = 0; R.fire.length = 0; R.sparks(0, 0, 10, 0, false); const b = [rnd, R.fire.length];
  rnd = 0; R.fire.length = 0; R.sparkP.mute = true; R.sparks(0, 0, 10, 0, false); R.sparkP.mute = false; ok('without the flash one spark fewer, muted none, the random numbers the same', a[0] === b[0] && rnd === a[0] && a[1] === b[1] + 1 && !R.fire.length, `${a} ${b}`);
  const E = cut('    // sparks\n    const kn = ', '    // (P4, Realistična: a hard knock'); ok('the new look asks for no flash and mutes the sparks off tyres, bales and timber', /sparks\(c\.wallX, c\.wallZ, c\.fxWall, yb, !kn\)/.test(E) && /hm > 1\) sparkP\.mute = true/.test(E) && /yb, !kn && /.test(E));
}
// 5. the scrape along a barrier: one unbroken stripe as long as the slide, upright, on the car's side, not logged
{
  const S = R.skids, run = (mt, o) => { S.clear(); S.log = []; const f = {}, v = Object.assign({}, o), c = Object.freeze(car({ isPlayer: true })); for (let x = 0; x <= 30.001; x += 20 / 60) R.rubWall(v, c, f, x, 4.975, 0.5, mt, true); const p = S.pos, L = []; for (let i = 0; i < S.n; i++) L.push([p[i * 12], p[i * 12 + 6], p[i * 12 + 1], p[i * 12 + 4], p[i * 12 + 2], p[i * 12 + 3]]); return L; };
  const C = run(1), A = C.filter((q, i) => i % 2 === 1), len = A[A.length - 1][1] - A[0][0]; let gaps = 0; for (let i = 1; i < A.length; i++) if (Math.abs(A[i][0] - A[i - 1][1]) > 1e-5) gaps++;
  ok('the scrape is unbroken and as long as the slide', len > 29 && !gaps, `${len.toFixed(1)} m of 30, ${S.n} marks`); ok('upright on the barrier, at a car\'s side height', C.every(q => q[0] === q[5] && q[2] >= 0.5 + 0.29 && q[3] <= 0.5 + 0.79 && q[3] > q[2] && Math.abs(q[4] - 4.975) < 1e-5));
  { run(1); const q = S.col, A0 = [], A1 = []; for (let i = 1; i < S.n; i += 2) { A0.push(q[i * 16 + 3]); A1.push(q[i * 16 + 11]); } ok('now more, now less paint, without a step between the marks, faint at its start', A0[0] === 0 && A0.every((a, i) => !i || a === A1[i - 1]) && Math.max(...A1) <= 0.8 && Math.max(...A1) - Math.min(...A1) > 0.15, `${Math.min(...A1).toFixed(2)} .. ${Math.max(...A1).toFixed(2)}`); }
  ok('never in a time trial\'s log', !S.log.length); const st = run(0); ok('a rail takes it on its beam only', st.length && st.every(q => q[2] > 0.5 + 0.45)); ok('none on tyres, bales, where nothing stands or in a view\'s first frame', !run(2).length && !run(3).length && !run(-1).length && !run(1, { fresh: true }).length);
  { const red = (k) => { R.tod(k); run(1); R.tod(0); return S.col[16]; }, d = red(0), n = red(1); ok('at night the paint on the barrier does not glow (the marks are unlit)', d > 0.6 && n < d * 0.35 && n > 0, `${d.toFixed(2)} by day, ${n.toFixed(2)} at night`); }
  S.clear(); const f = {}, c = car({ isPlayer: true }); R.rubWall({}, c, f, 0, 5, 0, 1, true); R.rubWall({}, c, f, 4.4, 5, 0, 1, true); ok('no stripe from one corner of the car to the other', !S.n);
}
// 6. the text: no random numbers but the renderer's own, nothing written into the car
{
  const N = cut('  function barMat(c) {', '  function sparks(x'); ok('no Math.random, nothing written into the car', !/Math\.random/.test(N) && !/\bc\.[A-Za-z]+(\.[A-Za-z]+)*\s*(=[^=]|\+=|-=)/.test(N));
}
console.log(bad ? `\n${bad} FAILED` : '\nall ok'); process.exit(bad ? 1 : 0);
