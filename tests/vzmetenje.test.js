// The uneven ground beside the road and the cars' springs (js/vzmetenje.js) and the tracks left there (js/sledi-tal.js), without a browser:
// one height of the ground for the drawing and for the wheels, wheels that follow it, springs that settle, nothing moving on level asphalt, and
// a race that never notices any of it (the same race drawn with and without it: tests/browser/vzmetenje.test.mjs).
//   node tests/vzmetenje.test.js        PROGE=harju:grass,tapini:makadam node tests/vzmetenje.test.js   (part 5 on other tracks: what lies beside the road there)
// @run 250 s
// @run with ^js/(vzmetenje|sledi-tal)\.js$
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (detail === undefined ? '' : ': ' + detail)); };
const cm = (v) => (v * 100).toFixed(1) + ' cm', rms = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / Math.max(1, a.length)), most = (a) => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const src = (f) => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');

// ---- the module in a context of its own, with a Math.random that counts its calls: a race asks for chance in a fixed order, the drawing must not take any of it
let drawn = 0;
const alone = () => {
  const M = {}; for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = () => { drawn++; return 0.5; };
  const ctx = { Math: M, THREE: require(path.join(ROOT, 'js/vendor/three.r128.min.js')), Core: {}, performance: { now: () => 0 }, console };
  vm.createContext(ctx); vm.runInContext(src('vzmetenje.js') + '\n' + src('sledi-tal.js') + '\n;globalThis.V = Vzmetenje; globalThis.S = SlediTal;', ctx); return ctx;
};
const one = alone(), two = alone(), V = one.V;

// ---- 1. the height of the ground: a function of the place and of nothing else
{
  let same = true, round = 0, steep = 0; const hs = [[], [], []];
  for (const winter of [false, true]) {
    V.winter = two.V.winter = winter;
    for (let p = 0; p < 3; p++) for (let i = 0; i < 1500; i++) {
      const x = (i * 7.137) % 400 - 200, z = (i * 3.711) % 300 - 150, h = V.height(p, x, z);
      if (h !== two.V.height(p, x, z) || h !== V.height(p, x, z)) same = false;
      round = Math.max(round, Math.abs(h - V.height(p, x + V.TILE, z - 2 * V.TILE))); steep = Math.max(steep, Math.abs(V.height(p, x + 0.01, z) - h), Math.abs(V.height(p, x, z + 0.01) - h));
      if (!winter) hs[p].push(h);
    }
  }
  V.winter = two.V.winter = false;
  check('the height of the ground belongs to the place: the same from two loads and asked twice', same);
  check('it repeats without a seam', round < 1e-4, cm(round));
  check('no steps in it: 1 cm on it changes by less than 6 mm', steep < 0.006, cm(steep));
  const up = hs.map(a => Math.max(...a)), dn = hs.map(a => Math.min(...a)), r = hs.map(a => { const m = a.reduce((s, v) => s + v, 0) / a.length; return rms(a.map(v => v - m)); });
  check('grass, sand and earth are gently uneven, a few centimetres', r.every(v => v > 0.008 && v < 0.06), r.map(cm).join(', '));
  check('its crests are about at the drawn ground (a wheel does not float), its hollows at most 25 cm under it', up.every(v => v < 0.045) && dn.every(v => v > -0.25), up.map(cm) + ' | ' + dn.map(cm));
}

// ---- 2. the springs
{
  const M = (cat, sway) => ({ cat, sway: sway || 1, wid: 1.8, a: 1.3, b: 1.3 });
  const racer = V.params(M('dirkalni')), sport = V.params(M('sportni')), rally = V.params(M('reli')), off = V.params(M('teren')), lorry = V.params(M('tovornjaki'));
  check('a racing car is the stiffest and has the shortest travel, an off-roader and a lorry are soft and long', racer.w > sport.w && sport.w > rally.w && rally.w > off.w && rally.w > lorry.w && racer.up < sport.up && sport.up < rally.up && rally.up < off.up && sport.up < lorry.up,
    [racer, sport, rally, off, lorry].map(p => (p.w / 2 / Math.PI).toFixed(1) + ' Hz ' + cm(p.up)).join(', '));
  // a step of 4 cm under all four wheels: the body's swings about its new height and how long until it stays within 2 mm of it
  const swing = (P, dt = 1 / 60) => { const S = { b: [0, 0, 0, 0], s: [0, 0, 0, 0], g: [0, 0, 0, 0] }, g = [0.04, 0.04, 0.04, 0.04]; let last = 0, side = 0, turns = 0, over = 0; for (let k = 1; k <= 6 / dt; k++) { V.step(S, P, g, dt); const e = S.b[0] - 0.04; over = Math.max(over, e); if (Math.abs(e) > 0.002) last = k * dt; if (Math.abs(e) > 0.0005 && Math.sign(e) !== side) { if (side) turns++; side = Math.sign(e); } } return { last, turns, over, end: Math.abs(S.b[0] - 0.04) }; };
  const all = [racer, sport, rally, off, lorry].map(P => swing(P));
  check('after a bump the body swings on and settles within a few swings', all.every(a => a.turns >= 1 && a.turns <= 8 && a.last > 0.1 && a.last < 2.6 && a.end < 1e-4), all.map(a => a.turns + '× ' + a.last.toFixed(2) + ' s').join(', '));
  const better = ['sportni', 'reli', 'teren', 'tovornjaki', undefined].map(c => [swing(V.params(M(c))), swing(V.params(M(c), { amortizerji: 16 })), swing(V.params(M(c), { amortizerji: 8, vzmeti: 16 }))]);
  check('better dampers and springs from the garage settle it sooner', better.every(([a, b, c]) => b.last < a.last && b.turns <= a.turns && c.last < a.last), better.map(b => b.map(a => a.last.toFixed(2)).join(' > ')).join(', '));
  const slow = [racer, off].map(P => [swing(P, 1 / 20).last, swing(P, 1 / 240).last]);
  check('the same at 20 and at 240 frames a second', slow.every(([a, b]) => Math.abs(a - b) < 0.12), slow.map(a => a.map(v => v.toFixed(2)).join(' / ')).join(', '));
  const S = { b: [0, 0, 0, 0], s: [0, 0, 0, 0], g: [0, 0, 0, 0] }; for (let k = 0; k < 300; k++) V.step(S, off, [0, 0, 0, 0], 1 / 60);
  check('on level ground nothing moves, to the bit', S.b.every(v => v === 0) && S.s.every(v => v === 0));
  let deep = 0; for (const P of [racer, off]) { const Q = { b: [0, 0, 0, 0], s: [0, 0, 0, 0], g: [0, 0, 0, 0] }; for (let k = 0; k < 400; k++) { const g = 0.16 * Math.sin(k * 0.5); V.step(Q, P, [g, -g, g, 0], 1 / 60); for (let j = 0; j < 4; j++) deep = Math.max(deep, Q.g[j] - Q.b[j] - P.up); } }
  check('a wheel never goes deeper into its arch than its travel', deep < 1e-9, cm(deep));
}

// ---- 3. what goes with the wheels in a body's mesh
{
  const HIGH = new Set(['goljat', 'mamut', 'nosorogmt', 'slonmt']);   // (their shaft runs 12 cm off the middle)
  let even = true, in01 = true, far = 0, some = 0;
  for (const id of ['srsen', 'hudournik', 'strelica', 'formula', 'goljat', 'mamut', 'nosorogmt', 'slonmt']) for (const front of [true, false]) for (let x = -0.9; x <= 0.9; x += 0.05) for (let y = 0; y < 2.2; y += 0.04) for (let z = 0.05; z < 1.2; z += 0.05) {
    const a = V.arm(id, front, 1.6, x, y, z), b = V.arm(id, front, 1.6, x, y, -z); if (!(a >= 0 && a <= 1)) in01 = false; if (a) some++;
    if (!HIGH.has(id) && Math.abs(a - b) > 1e-9) even = false; if (a && y > 2) far++;
  }
  check('axles, springs and wishbones are moved evenly left and right, and nothing above them', even && in01 && !far && some > 100, some + ' places');
  check('a car without visible arms has none moved', V.arm('kaze', true, 1.3, 0, 0.3, 0.6) === 0 && V.arm('bizon', false, 1.3, 0, 0.4, 0.5) === 0);
}

// ---- 4. the tracks' picture: nothing at its two sides, a furrow in the middle, no seam along it
{
  const D = one.S.paint(), W = 128, H = 32, at = (k, i, j, c) => D[((k * H + j) * W + i) * 4 + c] / 127.5 - 1; let side = 0, seam = 0, mid = [];
  for (let k = 0; k < 5; k++) { let m = 0; for (let i = 0; i < W; i++) { for (let c = 0; c < 4; c++) side = Math.max(side, Math.abs(at(k, i, 0, c)), Math.abs(at(k, i, H - 1, c))); for (let j = 13; j < 19; j++) m += at(k, i, j, 1); } mid.push(m / W / 6); for (let j = 0; j < H; j++) for (let c = 0; c < 3; c++) seam += Math.abs(at(k, 0, j, c) - at(k, W - 1, j, c)) / H / 3 / 5; }
  check('a track fades out at both its sides', side < 0.03, side.toFixed(3)); check('its two ends fit together', seam < 0.05, seam.toFixed(3));
  check('grass, sand, snow and dry ground go darker in the furrow, gravel lighter', mid[1] < -0.1 && mid[2] > 0.1 && mid[3] < -0.05 && mid[0] < -0.02 && mid[4] < -0.02, mid.map(v => v.toFixed(2)).join(', '));
  check('no chance taken from the race by any of it (Math.random)', drawn === 0, drawn + ' calls');
}

// ---- 5. on real tracks: the drawn ground, and a car driven over it
const C = loadCore();
for (const [id, kinds] of (process.env.PROGE ? process.env.PROGE.split(',').map(x => x.split(':')) : [['spa', 'grass'], ['kagerod', 'sand'], ['katu', 'grass'], ['pikesg', 'makadam'], ['kildare', 'grass'], ['krasnahorka', 'makadam']])) {
  const t0 = Date.now(), { T, scene, THREE, ctx } = buildWorld(C, id), G = vm.runInContext(src('vzmetenje.js') + '\n;Vzmetenje', ctx, { filename: 'vzmetenje.js' }), q = {}, b = {}, pl = {}, ds = T.len / T.N;
  scene.updateMatrixWorld && scene.updateMatrixWorld();
  for (const _ of G.ground({ root: scene }, T, false)) ;
  const half = (i, sd) => (T.wa ? T.wa[i] : T.w), plane = (Q) => T.yAt(Q) + (T.bank ? T.bankAt(Q.s, Q.d, b).dy : 0);
  const spot = (s, d) => { const f = ((s / ds) % T.N + T.N) % T.N, i = Math.floor(f), j = (i + 1) % T.N, t = f - i, dh = Math.atan2(Math.sin(T.hd[j] - T.hd[i]), Math.cos(T.hd[j] - T.hd[i])); const x = T.px[i] + (T.px[j] - T.px[i]) * t, z = T.pz[i] + (T.pz[j] - T.pz[i]) * t, nx = T.nx[i] + (T.nx[j] - T.nx[i]) * t, nz = T.nz[i] + (T.nz[j] - T.nz[i]) * t; return { i, x: x + nx * d, z: z + nz * d, h: T.hd[i] + dh * t }; };

  // by the physics: is the road gravel at a sample (def.surf: some roads change from asphalt to gravel and back); can a car get to a place (the barriers)
  const loose = Array.from({ length: T.N }, (_, i) => { T.query(T.px[i], T.pz[i], i, q); const c = T.surface(q); return c === 5 || c === 6; }), gravel = loose.every(Boolean), changes = loose.map((v, i) => i).filter(i => i > 3 && i < T.N - 6 && loose[i] !== loose[i + 1]);
  const inside = (Q) => Math.abs(Q.d) + 0.25 <= (Q.d > 0 ? Q.br : Q.bl), relief = (P, x, z) => (P.p < 0 ? 0 : P.k * (G.height(P.p, x, z) - (P.p === 1 ? G.SINK.sand : P.p === 2 ? G.SINK.soil : G.winter ? G.SINK.snow : G.SINK.grass)) + (P.r > 0 ? P.r * (G.height(2, x, z) - G.SINK.soil) : 0));

  // (a see-through layer, tinted grass that thins out to nothing at its rim, counts by its opacity: at a rim nobody sees the ground is the grass under it)
  // the drawn ground as the module knows it against every triangle of the world's meshes, and a wheel standing on it, however deep or high beside the road that ground lies
  const pts = []; for (let i = 5; i < T.N - 5; i += Math.max(1, Math.round(40 / ds))) for (const sg of [1, -1]) for (const o of [0.7, 1.5, 3, 5]) { const p = spot(i * ds, sg * (half(i) + (T.curbW || 0) + o)); T.query(p.x, p.z, i, q); const P = G.place(T, q, pl); if ((P.p < 0 && P.code !== 4) || !inside(q) || Math.abs(Math.abs(q.d) - half(q.a) - (T.curbW || 0) - o) > 0.4) continue; const y = plane(q); pts.push({ x: p.x, z: p.z, y, o, r: relief(P, p.x, p.z), mine: G.top(T, p.x, p.z, y), hard: G.hard, w: G.under(T, { q: { a: q.a } }, 0, p.x, p.z), best: null, name: '', thin: [] }); }
  const CG = 6, cells = new Map(), key = (a, c) => (a + 32768) * 65536 + c + 32768; for (const p of pts) { const k = key(Math.floor(p.x / CG), Math.floor(p.z / CG)); (cells.get(k) || cells.set(k, []).get(k)).push(p); }
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry || !o.geometry.attributes.position || o.userData.noVz || (o.material && o.material.userData && o.material.userData.noVz)) return; const e = o.matrixWorld.elements;   // (noVz: tufts and stones, no ground to the module either)
    if (e[0] !== 1 || e[5] !== 1 || e[10] !== 1) return;
    const A = o.geometry.attributes.position, P = A.array, w = A.itemSize, ix = o.geometry.index && o.geometry.index.array, m = (ix ? ix.length : A.count) / 3, K = o.geometry.attributes.color, see = K && K.itemSize === 4 && o.material.transparent && o.material.vertexColors, al = (n) => K.getW(n) / (K.normalized && K.array instanceof Uint8Array ? 255 : K.normalized ? 65535 : 1);   // (r128: getW as stored)
    for (let t = 0; t < m; t++) {
      const i0 = (ix ? ix[t * 3] : t * 3) * w, i1 = (ix ? ix[t * 3 + 1] : t * 3 + 1) * w, i2 = (ix ? ix[t * 3 + 2] : t * 3 + 2) * w, ax = P[i0] + e[12], az = P[i0 + 2] + e[14], bx = P[i1] + e[12], bz = P[i1 + 2] + e[14], cx = P[i2] + e[12], cz = P[i2 + 2] + e[14];
      const x0 = Math.floor(Math.min(ax, bx, cx) / CG), x1 = Math.floor(Math.max(ax, bx, cx) / CG), z0 = Math.floor(Math.min(az, bz, cz) / CG), z1 = Math.floor(Math.max(az, bz, cz) / CG); if ((x1 - x0 + 1) * (z1 - z0 + 1) > 2500) continue;
      for (let u = x0; u <= x1; u++) for (let v = z0; v <= z1; v++) for (const p of cells.get(key(u, v)) || []) {
        const wa = (bx - p.x) * (cz - p.z) - (cx - p.x) * (bz - p.z), wb = (cx - p.x) * (az - p.z) - (ax - p.x) * (cz - p.z), wc = (ax - p.x) * (bz - p.z) - (bx - p.x) * (az - p.z), S = wa + wb + wc; if (!S || (S > 0 ? wa < 0 || wb < 0 || wc < 0 : wa > 0 || wb > 0 || wc > 0)) continue;
        const y = (P[i0 + 1] * wa + P[i1 + 1] * wb + P[i2 + 1] * wc) / S + e[13] - p.y; if (!(y > -0.9 && y < 0.55)) continue;
        const k = see ? (al(i0 / w) * wa + al(i1 / w) * wb + al(i2 / w) * wc) / S : 1; if (k < 1) { p.thin.push([k, y]); continue; }
        if (p.best === null || y > p.best) { p.best = y; p.name = o.name; }
      }
    }
  });
  for (const p of pts) if (p.best !== null) p.best += Math.max(0, ...p.thin.map(([k, y]) => k * (y - p.best)));
  const known = pts.filter(p => p.mine !== null && p.best !== null), off = known.filter(p => Math.abs(p.mine - p.best) > 0.02);
  check(`${id}: the ground under a wheel is the drawn ground (${kinds})`, known.length > pts.length * 0.75 && off.length <= known.length * 0.08, `${known.length} of ${pts.length} places, ${off.length} more than 2 cm off, the rest ${cm(rms(known.filter(p => !off.includes(p)).map(p => p.mine - p.best)))}`);

  const wrong = known.filter(p => Math.abs(p.w - (p.hard ? 0 : p.r) - p.best) > 0.02);
  check(`${id}: a wheel stands on that ground wherever a car can get to`, wrong.length <= known.length * 0.08, `the ground lies ${cm(Math.min(...known.map(p => p.best)))} … ${cm(Math.max(...known.map(p => p.best)))} from the plane driven on, ${wrong.length} more than 2 cm off`);

  // across the road's edge: the relief starts from nothing at the asphalt and grows without a step (a gravel road has a little of it on the road itself), also from one kind of ground into another and into paving
  // (on a bend the game's own query can jump to another sample of the road: such neighbours are not compared)
  let jump = 0, edge = 0, rows = 0; for (let i = 5; i < T.N - 5; i += Math.max(1, Math.round(25 / ds))) for (const sg of [1, -1]) { let last = null; rows++; for (let o = -0.4; o < 3; o += 0.02) { const p = spot(i * ds, sg * (half(i) + o)); T.query(p.x, p.z, i, q); const P = G.place(T, q, pl), r = relief(P, p.x, p.z), at = q.a + q.t; if (P.p >= 0 && P.e < 0.02 && !loose[i]) edge = Math.max(edge, Math.abs(r)); if (last && Math.abs(at - last.at) * ds < 0.05) jump = Math.max(jump, Math.abs(r - last.r)); last = { r, at }; } }
  check(`${id}: from the ${gravel ? 'gravel road' : 'asphalt'} into the relief without a step`, edge < 0.012 && jump < 0.012, `${gravel ? '' : `at the asphalt's edge ${cm(edge)}, `}in 2 cm at most ${cm(jump)}, ${rows} places`);
  if (changes.length) {   // along the road, where it changes from asphalt to gravel or back: on it, at its edge and beside it
    let step = 0; for (const i of changes) for (const sg of [1, -1]) for (const o of [-half(i), -0.3, 0.05, 0.3, 1.5]) { let last = null; for (let s = (i - 2) * ds; s < (i + 4) * ds; s += 0.02) { const p = spot(s, sg * (half(i) + o)); T.query(p.x, p.z, p.i, q); const P = G.place(T, q, pl), r = relief(P, p.x, p.z), at = q.a + q.t; if (last && Math.abs(at - last.at) * ds < 0.05) step = Math.max(step, Math.abs(r - last.r)); last = { r, at }; } }
    check(`${id}: where the road changes from asphalt to gravel and back there is no step either`, step < 0.012, `in 2 cm at most ${cm(step)}, ${changes.length} changes`);
  }

  // the mown grass of a circuit (one with pits, or nring and sosnova without them) is flat to the eye and nearly so to the wheels; rough grass is drawn as deep as the wheels feel it
  const mown = kinds === 'grass' && (!!T.def.pit || id === 'nring' || id === 'sosnova'); if (kinds === 'grass') { let seen = 0, flat = 0, felt = 0; for (let i = 5; i < T.N - 5; i += 7) for (const sg of [1, -1]) { const p = spot(i * ds, sg * (half(i) + (T.curbW || 0) + 3)); T.query(p.x, p.z, i, q); const P = G.place(T, q, pl); if (P.p !== 0 || P.k < 0.01) continue; const k = P.k, D = G.place(T, q, {}, true).k; seen++; if (D === 0) flat++; felt = Math.max(felt, k); }
    check(`${id}: ${mown ? 'its mown grass is drawn flat, the wheels feel a quarter of the relief' : 'its rough grass is drawn with its relief'}`, seen > 20 && (mown ? flat === seen && felt > 0.1 && felt < 0.3 : flat === 0), `${flat} of ${seen} places flat, the wheels feel up to ${felt.toFixed(2)}`); }

  // a car of three kinds driven beside the road at 14 m/s (where its ground is all there: on mown grass that is a quarter), then back on the asphalt. Nothing of it or of the track is written to
  const wheel = (x, y, z) => ({ position: { x, y, z }, userData: {} }), locked = (o) => new Proxy(o, { set(t, k) { throw new Error('written: ' + String(k)); } });
  const best = (() => { let L = null; for (let i = 5; i < T.N - 5; i += Math.max(1, Math.round(10 / ds))) for (const sg of [1, -1]) { let ok = 0; for (let m = 0; m <= 70; m += 5) { const j = (i + Math.round(m / ds)) % T.N, p = spot(j * ds, sg * (half(j) + (T.curbW || 0) + 2.6)); T.query(p.x, p.z, j, q); const P = G.place(T, q, pl), y = plane(q), t = G.top(T, p.x, p.z, y); if ((kinds === 'sand' ? P.p === 1 : kinds === 'grass' ? P.p === 0 : P.p === 2) && P.k > (mown ? 0.225 : 0.9) && t !== null && !G.hard && inside(q) && Math.abs(Math.abs(q.d) - half(q.a) - (T.curbW || 0) - 2.6) < 0.4) ok++; } if (!gravel) for (let m = 105; m <= 152; m += 3) if (loose[(i + Math.round(m / ds)) % T.N]) ok = 0; if (!L || ok > L.ok) L = { ok, i, sg }; } return L; })();
  let from = 0; while (loose.slice(from, from + Math.ceil(68 / ds)).some(Boolean)) from++;
  for (const cat of ['dirkalni', 'reli', 'teren']) {
    const M = { cat, sway: cat === 'teren' ? 1.4 : 1, a: 1.35, b: 1.35, wid: 1.85, rw: 0.33, id: 'x' }, tw = M.wid * 0.43, W = [wheel(M.a, M.rw, -tw), wheel(M.a, M.rw, tw), wheel(-M.b, M.rw, -tw), wheel(-M.b, M.rw, tw)];
    const v = { wf: [W[0], W[1]], wr: [W[2], W[3]], wm: [], bodyG: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } }, body: null, vzw: null, kit: null, wheelOff: null, vz: null };
    const state = { m: locked(M), wq: null, q: {}, air: false, roadY: 0, y: 0, nvY: 0, nvP: 0, nvR: 0 }, c = locked(state), gap = [], lift = [], tilt = [], calm = []; let wrote = '';
    const drive = (s, d, dt, list) => {
      const p = spot(s, d); T.query(p.x, p.z, p.i, state.q); const y = plane(state.q); state.y = state.roadY = y; v.bodyG.position.y = 0; v.bodyG.rotation.x = v.bodyG.rotation.z = 0;
      try { G.car(v, c, T, p.x, y, p.z, p.h, dt, false); } catch (e) { wrote = e.message; }
      const ch = Math.cos(p.h), sh = Math.sin(p.h); if (!list) return;
      for (const w of W) { const lx = w.position.x, lz = w.position.z, x = p.x + lx * ch - lz * sh, z = p.z + lx * sh + lz * ch; T.query(x, z, p.i, q); const P = G.place(T, q, pl), Y = plane(q), t = G.top(T, x, z, Y); if (P.p < 0 || t === null || G.hard) continue; gap.push(w.position.y - M.rw - (t + P.k * G.height(P.p, x, z))); lift.push(w.position.y - M.rw - v.bodyG.position.y); }
      tilt.push(v.bodyG.rotation.x, v.bodyG.rotation.z);
    };
    let s = best.i * ds; const sg = best.sg, side = (S) => sg * (half(Math.floor(((S / ds) % T.N + T.N) % T.N)) + (T.curbW || 0) + 2.6);
    drive(s, side(s), 1 / 60); for (let k = 0; k < 280; k++) { s += 14 / 60; drive(s, side(s), 1 / 60, k > 30); }
    for (let k = 0; k < 60; k++) { s += 14 / 60; drive(s, side(s) * (1 - k / 60), 1 / 60); }
    for (let k = 0; k < 300; k++) { s += 14 / 60; drive(s, 0, 1 / 60); if (k > 200) calm.push(...W.map(w => w.position.y - M.rw), v.bodyG.position.y, v.bodyG.rotation.x, v.bodyG.rotation.z); }
    check(`${id}, ${cat}: nothing written to the car`, !wrote, wrote || undefined);
    check(`${id}, ${cat}: every wheel stays on the ground, neither over it nor through it`, gap.length > 400 && gap.every(g => g < 0.05 && g > -0.10) && rms(gap) < 0.05, `${gap.length} wheels, ${cm(Math.min(...gap))} … ${cm(Math.max(...gap))}`);
    check(`${id}, ${cat}: the wheels move in the body and the body leans`, rms(lift) > (cat === 'dirkalni' || mown ? 0.004 : 0.012) && (!mown || rms(lift) < 0.02) && most(tilt) > 0.008 && most(tilt) < 0.16, `wheel ${cm(rms(lift))}, lean up to ${(most(tilt) * 57.3).toFixed(1)}°`);
    if (gravel) { check(`${id}, ${cat}: on the gravel road the wheels work less than beside it`, most(calm) > 0.002 && most(calm) < 0.06, cm(most(calm))); continue; }
    check(`${id}, ${cat}: back on the asphalt it comes to rest`, most(calm) < 0.001, cm(most(calm)));
    const v2 = { ...v, wf: [wheel(M.a, M.rw, -tw), wheel(M.a, M.rw, tw)], wr: [wheel(-M.b, M.rw, -tw), wheel(-M.b, M.rw, tw)], bodyG: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } }, vz: null };
    let moved = 0; for (let k = 0; k < 200; k++) { const p = spot(from * ds + 3 + k * 0.3, 0); T.query(p.x, p.z, p.i, state.q); state.y = state.roadY = plane(state.q); v2.bodyG.position.y = 0; v2.bodyG.rotation.x = v2.bodyG.rotation.z = 0; G.car(v2, c, T, p.x, state.y, p.z, p.h, 1 / 60, false); for (const w of [...v2.wf, ...v2.wr]) moved = Math.max(moved, Math.abs(w.position.y - M.rw)); moved = Math.max(moved, Math.abs(v2.bodyG.position.y), Math.abs(v2.bodyG.rotation.x), Math.abs(v2.bodyG.rotation.z)); }
    check(`${id}, ${cat}: on the asphalt from the start nothing moves, to the bit`, moved === 0, moved || undefined);
  }
  // a world with ground of its own (the driving school, the new map: Track.free) is left as it is
  { const free = Object.create(T, { free: { value: [0, 1, 0, 1] } }), p = spot(best.i * ds, best.sg * (half(best.i) + (T.curbW || 0) + 2.6)), W = [0, 1, 2, 3].map(k => wheel(k < 2 ? 1.35 : -1.35, 0.33, k & 1 ? 0.8 : -0.8)), v = { wf: [W[0], W[1]], wr: [W[2], W[3]], wm: [], bodyG: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } }, vz: null };
    G.car(v, { m: { cat: 'reli', a: 1.35, b: 1.35, wid: 1.85, rw: 0.33 }, q: {} }, free, p.x, 0, p.z, p.h, 1 / 60, false); for (const _ of G.ground({ root: scene }, free, false)) ;
    check(`${id}: a free world keeps its own ground`, G.G === null && v.vz === null && W.every(w => w.position.y === 0.33) && v.bodyG.position.y === 0); }
  console.log(`     (${id}: ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}

// ---- 6. the tracks not to be changed: the frozen ones (test, pending), Koli and London
{
  const { ctx } = buildWorld(C, 'spa'), G = vm.runInContext(src('vzmetenje.js') + '\n;Vzmetenje', ctx, { filename: 'vzmetenje.js' }), ap = (def) => G.apart({ def });
  check('a frozen track, Koli and London keep the look they had', ap({ id: 'x', test: true }) && ap({ id: 'x', pending: true }) && ap({ id: 'koli' }) && ap({ id: 'london' }) && !ap({ id: 'spa' }));
}

console.log(bad ? `${bad} of ${n} checks FAILED` : `All ${n} checks passed`);
process.exit(bad ? 1 : 0);
