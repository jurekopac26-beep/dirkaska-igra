// The stands' pools of light on the road in the evening and at night (js/render-vecer.js stands, no browser): the pools are drawn added
// to the road, so stands close together (tiers one behind another, stands end to end, round a bend) must not pile them into a white blot
// over the asphalt and its lines (the phone review 3, #1627: Batangas 588 m, Zandvoort 4236 m). A stand alone, and stands on both sides of
// the road, keep their pools exactly as they were (0.6 each, a pool every 16 m); tiers on the same spot light it once; rows that overlap
// are dimmed so that their light together is nowhere on the road much more than a single row's.
// A frozen track (pending: true) keeps its pools as they were (not changed without an explicit request).
//   node tests/vecer-krogi.test.js
// @run with ^js/render-vecer\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = process.env.GAME_ROOT ? path.resolve(process.env.GAME_ROOT) : path.resolve(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

// the module alone: Render.ext, Core.sstep and a THREE.Color (the dusk's, not used here) are all it needs
const box = { THREE: { Color: function () {} }, Render: { ext: {} }, Core: { sstep: (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); } } };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js', 'render-vecer.js'), 'utf8'), box);
const V = box.Render.ext.vecer;

// the pools' picture as js/render.js draws it (floodlights: lampTex's stops): the module's own copy must be the same
const src = fs.readFileSync(path.join(ROOT, 'js', 'render.js'), 'utf8'), mT = /lampTex = radialTex\((\[\[[^)]*\]\])\)/.exec(src);
const STOPS = mT ? JSON.parse(mT[1]) : null;
check('the pools\' picture is found in js/render.js (lampTex)', !!STOPS);
check('js/render-vecer.js reckons with the same picture', !!STOPS && fs.readFileSync(path.join(ROOT, 'js', 'render-vecer.js'), 'utf8').replace(/\s/g, '').includes('TEX=' + JSON.stringify(STOPS)));
const tex = (r) => { for (let k = 1; k < STOPS.length; k++) if (r <= STOPS[k][0]) return STOPS[k - 1][1] + (STOPS[k][1] - STOPS[k - 1][1]) * (r - STOPS[k - 1][0]) / (STOPS[k][0] - STOPS[k - 1][0]); return 0; };

// a road: straight along x (bend 0), or an arc of the radius bend (m); a sample every metre, W wide
function road(len, W, bend) {
  const T = { def: { id: 'x' }, w: W, px: [], pz: [], tx: [], tz: [], nx: [], nz: [] };
  for (let i = 0; i <= len; i++) {
    const a = bend ? i / bend : 0, x = bend ? bend * Math.sin(a) : i, z = bend ? bend * (1 - Math.cos(a)) : 0, tx = Math.cos(a), tz = Math.sin(a);
    T.px.push(x); T.pz.push(z); T.tx.push(tx); T.tz.push(tz); T.nx.push(-tz); T.nz.push(tx);
  }
  T.nearestIdx = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < T.px.length; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
  return T;
}
// a stand's back row of lamps (world.standLamps: x, y, z, nx, nz, roof) beside the road's samples from..to, off m from its middle (+ left)
function stand(T, from, to, off) { const L = []; for (let i = from; i <= to; i += 2) { const s = off >= 0 ? 1 : -1; L.push(T.px[i] + T.nx[i] * off, 6, T.pz[i] + T.nz[i] * off, -T.nx[i] * s, -T.nz[i] * s, 0); } return L; }
// the light of the pools added together at (x, z), in a single stand pool's own strength (1: the middle of one alone)
function light(T, pool, x, z) { let s = 0; for (const P of pool) { const i = P[0], dx = x - P[1], dz = z - P[2]; s += P[5] * tex(2 * Math.hypot((dx * T.tx[i] + dz * T.tz[i]) / P[3], (dx * T.nx[i] + dz * T.nz[i]) / P[4])); } return s / 0.6; }
// the brightest place of the road (every metre along, across it and a little past its edges)
function brightest(T, pool) { let m = 0; for (let i = 0; i < T.px.length; i++) for (let o = -0.7; o <= 0.701; o += 0.1) m = Math.max(m, light(T, pool, T.px[i] + T.nx[i] * o * T.w, T.pz[i] + T.nz[i] * o * T.w)); return m; }
const pools = (T, L) => V.stands({ standLamps: L }, T).pool;
const all06 = (p) => p.every(P => P[5] === 0.6), str = (p) => p.map(P => f3(P[5])).join(' ');

const T = road(300, 11, 0);
const one = pools(T, stand(T, 100, 160, 18)), base = brightest(T, one);
check('a stand alone: a pool every 16 m, each exactly as before (0.6)', one.length === 4 && all06(one) && one.every((P, k) => P[0] === 100 + 16 * k && P[3] === 28.8 && Math.abs(P[4] - 11 * 2.6) < 1e-9), `${one.length}: ${str(one)}`);
check('its row is nowhere brighter than a pool\'s middle (the pools meet at their faint edges)', base > 0.9 && base <= 1, f3(base));

// three tiers one behind another (the same stretch of the road): once, not three times
const tiers = pools(T, [...stand(T, 100, 160, 18), ...stand(T, 100, 160, 24), ...stand(T, 100, 160, 30)]);
check('three tiers one behind another light the road once (as a stand alone)', tiers.length === one.length && all06(tiers) && Math.abs(brightest(T, tiers) - base) < 1e-9, `${tiers.length}: ${str(tiers)}, brightest ${f3(brightest(T, tiers))}`);
const near = pools(T, [...stand(T, 100, 160, 18), ...stand(T, 103, 163, 24)]);
check('a tier a few metres along: its pools are the first tier\'s', near.length === one.length && all06(near), `${near.length}: ${str(near)}`);

// stands on both sides of the road: two rows, as before
const both = pools(T, [...stand(T, 100, 160, 18), ...stand(T, 100, 160, -18)]);
check('stands on both sides of the road: both rows exactly as before', both.length === 8 && all06(both), `${both.length}: ${str(both)}`);

// a second stand's row between the first one's pools (half a step, a third of a step along): dimmed, the road no blot (CAP 1.25 of a
// pool's middle where the module looks, the pools' middles and halfway between them; a little more allowed between those places)
const LIMIT = 1.3;
for (const d of [8, 5, 11]) {
  const two = pools(T, [...stand(T, 100, 160, 18), ...stand(T, 100 + d, 160 + d, 26)]), m = brightest(T, two);
  const raw = two.map(P => P.slice(0, 5).concat(0.6)), m0 = brightest(T, raw);
  check(`a second row ${d} m along: dimmed, the road nowhere brighter than ${LIMIT} of a pool's middle (before ${f3(m0)})`, two.length === 8 && two.every(P => P[5] <= 0.6 && P[5] > 0.25) && two.some(P => P[5] < 0.6) && m < LIMIT && m0 > 1.5, `${str(two)}; brightest ${f3(m)} (one row ${f3(base)})`);
}

// four stands round a bend (radius 60 m), each a little along from the last: no blot, and no pool put out
const B = road(260, 12, 60);
const bend = pools(B, [...stand(B, 60, 120, 20), ...stand(B, 66, 126, 27), ...stand(B, 71, 131, 34), ...stand(B, 77, 137, 41)]);
const rawB = bend.map(P => P.slice(0, 5).concat(0.6)), bOne = brightest(B, pools(B, stand(B, 60, 120, 20)));
check('four stands round a bend: no blot (before ' + f3(brightest(B, rawB)) + ' of a pool\'s middle)', bend.length > 4 && bend.every(P => P[5] <= 0.6 && P[5] > 0.15) && brightest(B, bend) < LIMIT && brightest(B, rawB) > 1.5 && bOne <= 1, `${bend.length}: ${str(bend)}; brightest ${f3(brightest(B, bend))} (one row ${f3(bOne)})`);

// a test track has no stands' lamps at all (as before)
const Tt = road(300, 11, 0); Tt.def.test = true;
check('a test track: no pools of the stands', pools(Tt, stand(Tt, 100, 160, 18)).length === 0);

// a frozen track (pending: on decision) is not to change without an explicit request: its pools as they were, piled up too
const Tp = road(300, 11, 0); Tp.def.pending = true;
const pT = pools(Tp, [...stand(Tp, 100, 160, 18), ...stand(Tp, 100, 160, 24), ...stand(Tp, 100, 160, 30)]);
check('a frozen track (pending): three tiers keep their three pools on each spot, as before', pT.length === 12 && all06(pT) && pT.every((P, k) => P[0] === one[k % 4][0] && P[1] === one[k % 4][1] && P[2] === one[k % 4][2]), `${pT.length}: ${str(pT)}`);
const pR = pools(Tp, [...stand(Tp, 100, 160, 18), ...stand(Tp, 108, 168, 26)]);
check('a frozen track (pending): a second row 8 m along is not dimmed, as before', pR.length === 8 && all06(pR), `${pR.length}: ${str(pR)}`);

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
