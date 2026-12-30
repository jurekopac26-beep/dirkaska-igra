// The garage's tail lamps (zadnje_luci, js/deli/zadaj.js) stand clear of the body behind them, on EVERY vehicle with a mount for them:
// the lamp's glass is a flat sheet facing back; a body panel in its plane (or a hair behind it) flickers through it from afar, a panel
// behind it hides the lamp. Every option 1-16, Normalni and Visoki, every flat piece of the option in the lamps' parts (its glass, frame
// and details), sampled densely; along the car (x) through each sample the nearest surface of the rest of the shell:
//  - none behind the glass (further back than it) within 20 mm: the glass is not sunk in the body
//  - none in front of it nearer than MIN (1.4 mm; the options with a chrome frame sit 0.5 mm nearer than the others)
//  - the vehicles put right on 24. 12. 2026 (K190, B717: STROGO): the glass 4 mm proud, so none nearer than 3.4 mm
//  - and the 17 put right on 29. 12. 2026 (the traffic's cars of PROMET and the five old bodies), the same 3.4 mm
// The old bodies without a kit (js/deli/stara.js): the parts lie over the whole body, its own tail lamps still drawn (js/render.js, oldTail),
// so the rest is the body of the garage's car with its stock lamps, and every flat piece of the option counts (they have no lamps' parts).
//  - and OSA, VIDRA, VRAN, SLONMT, MERJASEC (K1270, 29. 12. 2026), the same 3.4 mm
// And the vehicles of TESNE (K1270; JEZEK, PANTER, OREL, KAMEN: K1289): every option wholly inside the lamps' room (the mount's shape, or its
// w x h), the rim, the round lamps and the lit parts too, both on Normalni and Visoki, each side; the option's calls of the kit (K.face, K.discX, K.tailLamp) are measured.
// Their lit round lamps (options 3, 4) one beside the other, none over another (K1289: KAMEN's were).
// A surface more than 20 mm behind the glass is another thing in front of the lamp (KAMEN's stakes), not the panel it sits on.
//   node tests/zadnje-luci-odmik.test.js [vehicle id ...]     (-v: every vehicle's smallest gap)
// @run fleet
// @run 150 s
// @run with ^js/cars/
// @run with ^js/deli/zadaj\.js$
// @run with ^js/deli\.js$
// @run with ^js/deli/stara\.js$
// @run with ^js/render\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const L = require('./lib/deli-geo.js');
const A = require('./lib/avto-cel.js');

const MIN = 0.0014, MIN4 = 0.0034, BACK = 0.02, FRONT = 0.06, STEP = 6;
const STROGO = ['kamen', 'sokol', 'kozorog', 'perun', 'predsednik', 'cisterna', 'titan', 'los4x4', 'jastreb', 'zrcalni', 'hrosc', 'levs', 'tornado',
  'miska', 'jezek', 'modras', 'lev', 'superkombi', 'levk', 'orel', 'zlatica',
  'kaze', 'rally', 'muscle', 'ev', 'truck', 'pmestni', 'pobli', 'pkompaktnix', 'pdruzinski', 'pkompaktni', 'pmalix', 'postri', 'pkupex', 'pterenec', 'pokrogli',
  'pelektricni', 'plimuzina',
  'osa', 'vidra', 'vran', 'slonmt', 'merjasec'];
const TESNE = ['zrcalni', 'osa', 'modras', 'predsednik', 'vran', 'los4x4', 'perun', 'slonmt', 'merjasec',
  'jezek', 'panter', 'orel', 'kamen'], ROB = 0.0002;   // (ROB: rounding)
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const args = process.argv.slice(2), VERB = args.includes('-v'), only = args.filter(a => a !== '-v');
const C = loadCore(), X = A.loadCars(C), R = X.Render;
const mm = (v) => (v * 1000).toFixed(1) + ' mm';

// an old body's option as L.optionGeo gives a kit's: { P, part, rest } (the triangles over the body, then the body's and its stock lamps')
const stare = new Map(), RED = 0xc0392b;
function oldGeo(M, k, hi) {
  let B = stare.get(M.id);
  if (!B) { B = [].concat(...A.meshes(R.garageCar(M, RED, '7', true, {}, false)).map(s => Array.from(s.P))); stare.set(M.id, B); }
  const r = R.oldDeli(M, { zadnje_luci: k }, RED, true, !hi); if (!r || !r.geo) return { status: 'none' };
  const g = r.geo, G = g.attributes.position.array, at = g.userData.deli.zadnje_luci || [], part = [], rest = [], nG = G.length / 9;
  for (const [a, b] of at) for (let v = a; v < b; v += 3) part.push(v / 3);
  const P = new Float32Array(G.length + B.length); P.set(G); P.set(B, G.length); for (let t = nG; t < P.length / 9; t++) rest.push(t);
  g.dispose(); if (r.tail) r.tail.dispose();
  return { status: 'ok', P, part, rest, outerN: nG, U: { ranges: {} } };
}

// the smallest gap between the option's flat pieces in the lamps' parts and the rest of the shell: { gap, at, k } (gap < 0: sunk)
function gapOf(M, m, k, hi) {
  const O = M.kit ? L.optionGeo(R, M.id, { zadnje_luci: k }, 'zadnje_luci', hi) : oldGeo(M, k, hi); if (O.status !== 'ok') return { status: O.status };
  const P = O.P, rg = O.U.ranges, hosts = m.hosts || [];
  const inHost = (t) => { const v = t * 3; return hosts.some(q => { const r = rg[q]; return r && ((v >= r.o[0] && v < r.o[1]) || (v >= r.i[0] && v < r.i[1])); }); };
  // the rest of the shell near the lamps, by side
  const x0 = m.x - 0.02 - 0.02 - FRONT, x1 = m.x + FRONT, near = [];
  for (const r of O.rest) { const q = r * 9, xa = Math.min(P[q], P[q + 3], P[q + 6]), xb = Math.max(P[q], P[q + 3], P[q + 6]); if (xb >= x0 && xa <= x1) near.push(q); }
  let gap = Infinity, at = null, flat = 0;
  for (const t of O.part) { if (t >= O.outerN || (hosts.length && !inHost(t))) continue;
    const o = t * 9, a = [P[o], P[o + 1], P[o + 2]], b = [P[o + 3], P[o + 4], P[o + 5]], c = [P[o + 6], P[o + 7], P[o + 8]];
    if (Math.abs(a[0] - b[0]) > 1e-5 || Math.abs(a[0] - c[0]) > 1e-5) continue; flat++;
    for (let i = 0; i <= STEP; i++) for (let j = 0; j <= STEP - i; j++) {
      const u = (i + 0.02) / (STEP + 0.06), w = (j + 0.02) / (STEP + 0.06), v = 1 - u - w, y = a[1] * v + b[1] * u + c[1] * w, z = a[2] * v + b[2] * u + c[2] * w, x = a[0];
      for (const q of near) { const A1 = P[q + 1], A2 = P[q + 2], B1 = P[q + 4] - A1, B2 = P[q + 5] - A2, C1 = P[q + 7] - A1, C2 = P[q + 8] - A2, d = B1 * C2 - C1 * B2; if (Math.abs(d) < 1e-12) continue;
        const s = ((y - A1) * C2 - C1 * (z - A2)) / d, e = (B1 * (z - A2) - (y - A1) * B2) / d; if (s < 0 || e < 0 || s + e > 1) continue;
        const g = P[q] + s * (P[q + 3] - P[q]) + e * (P[q + 6] - P[q]) - x;   // (> 0: the body in front of the glass, the glass proud of it)
        if (g >= -BACK && g <= FRONT && g < gap) { gap = g; at = [x, y, z]; } } } }
  return { status: 'ok', gap, at, flat };
}

// how far option k reaches over the lamps' room (m; < 0: inside): { over, n, lap } (n: the pieces measured on both sides; lap: how far a lit
// round lamp reaches over another, m)
function cezOkvir(M, m, k, hi) {
  const s = m.s || 1, S = m.shape || [[-m.w / 2 * s, -m.h / 2 * s], [m.w / 2 * s, -m.h / 2 * s], [m.w / 2 * s, m.h / 2 * s], [-m.w / 2 * s, m.h / 2 * s]];
  const area = S.reduce((a, p, i) => { const q = S[(i + 1) % 4]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), sg = Math.sign(area), kosov = { L: 0, R: 0 }, okrogle = []; let over = -Infinity, lap = -Infinity;
  const see = (y, z) => { const u = Math.abs(z) - m.zc, v = y - m.yc; for (let i = 0; i < 4; i++) { const a = S[i], b = S[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    over = Math.max(over, sg * ((u - a[0]) * (b[1] - a[1]) - (v - a[1]) * (b[0] - a[0])) / l); } };
  const krog = (y, z, r) => { for (let i = 0; i < 48; i++) see(y + r * Math.sin(i * Math.PI / 24), z + r * Math.cos(i * Math.PI / 24)); }, kos = (z) => { kosov[z < 0 ? 'L' : 'R']++; };
  const K = { hi, fitted: {}, part: (p, f) => f(), rect() {},   // (K.rect: the band across the tail, on the tailgate)
    face: (P) => { kos(P[0][2]); for (const p of P) see(p[1], p[2]); }, discX: (x, y, z, r) => { kos(z); krog(y, z, r); },
    tailLamp: (x, y, z, w, h, o) => { kos(z); if (o.pts) for (const p of o.pts) see(y + p[1], z + p[0]); else if (o.round) { krog(y, z, w / 2); for (const q of okrogle) lap = Math.max(lap, (w + q[2]) / 2 - Math.hypot(y - q[0], z - q[1])); okrogle.push([y, z, w]); } else for (const a of [-1, 1]) for (const b of [-1, 1]) see(y + a * h / 2, z + b * w / 2); } };
  X.DELI.build(K, 'zadnje_luci', k, m, M);
  return { over, lap, n: Math.min(kosov.L, kosov.R) };
}

const vozila = C.MODELS.filter(M => M.def && M.def.mounts && M.def.mounts.zadnje_luci && (!only.length || only.includes(M.id)));
check('vehicles with a mount for the tail lamps', vozila.length > (only.length ? 0 : 50), vozila.length + (only.length ? '' : ' of ' + C.MODELS.length));
const brez = [];
for (const M of vozila) { const m = M.def.mounts.zadnje_luci, lim = STROGO.includes(M.id) ? MIN4 : MIN; let worst = Infinity, w = null, none = 0; const fails = [];
  for (const hi of !M.kit || (M.def.look && M.def.look.hi) ? [false, true] : [false]) for (let k = 1; k <= 16; k++) { const G = gapOf(M, m, k, hi);
    if (G.status !== 'ok') { fails.push(k + (hi ? ' Visoki' : '') + ' ' + G.status); continue; }
    if (!G.flat) { none++; continue; }
    if (G.gap < worst) { worst = G.gap; w = [k, hi, G.at]; }
    if (G.gap < lim) fails.push(k + (hi ? ' Visoki' : '') + ' ' + mm(G.gap) + ' at ' + G.at.map(v => v.toFixed(3)).join(', ')); }
  if (none) brez.push(M.id + ' ' + none);
  const d = fails.length ? fails.slice(0, 4).join('; ') + (fails.length > 4 ? ' … ' + fails.length : '') : worst === Infinity ? 'no panel behind' : 'smallest ' + mm(worst) + ' (option ' + w[0] + ')';
  if (fails.length || VERB) check(M.id + ': the glass clear of the body by ' + mm(lim), !fails.length, d); else { n++; }
}
for (const M of vozila.filter(M => TESNE.includes(M.id))) { const fails = []; let worst = -Infinity;
  for (const hi of [false, true]) for (let k = 1; k <= 16; k++) { const G = cezOkvir(M, M.def.mounts.zadnje_luci, k, hi); worst = Math.max(worst, G.over);
    if (!G.n || !(G.over <= ROB)) fails.push(k + (hi ? ' Visoki' : '') + ' ' + (G.n ? mm(G.over) : 'nothing drawn'));
    if (G.lap > 0) fails.push(k + (hi ? ' Visoki' : '') + ' round lamps over one another by ' + mm(G.lap)); }
  check(M.id + ': every option inside the lamps\' room', !fails.length, fails.length ? fails.slice(0, 6).join('; ') + (fails.length > 6 ? ' … ' + fails.length : '') : 'over its edge by at most ' + mm(Math.max(0, worst))); }
if (!only.length) check('the vehicles of TESNE and STROGO are there', [...TESNE, ...STROGO].every(id => vozila.some(M => M.id === id)));
check('every option has its glass in the lamps\' parts', !brez.length, brez.join(', '));
console.log(`\n${n - bad}/${n} checks passed (${vozila.length} vehicles)`);
process.exit(bad ? 1 : 0);
