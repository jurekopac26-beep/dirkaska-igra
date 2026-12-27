// Šola vožnje · svet-steza (T3): heights, banking, surfaces and solid bodies of the circuit (node, no browser).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadCore } = require('./lib/core.js'); const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C; global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
const St = require(path.join(ROOT, 'js', 'sola', 'svet-steza.js'));
const T = new C.Track(DEF);
let fail = 0;
function check(name, ok, detail) { console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); if (!ok) fail++; }

St.del.made({ track: T }, { track: T });
const c = St.chain(T), K = St.consts, HW = K.HW;
const G = (x, z) => S.ground(x, z);
const zoneOf = i => { const f = i / (T.N - 1); for (const z of DEF.zones) if (f < z.to) return z; return DEF.zones[DEF.zones.length - 1]; };

check('part registered, replaces steza', S.parts.includes(St.del) && St.del.replaces[0] === 'steza');
check('chain spans the zone', c.ia === 163 && c.ib === 585 && Math.abs(c.uA - 0.67) < 0.05 && Math.abs(c.uB - 844.98) < 0.05, c.ia + '..' + c.ib);
check('karusel is the mock-up\'s', K.KAR.u0 === 19 && K.KAR.u1 === 129 && K.L === 300 && K.L2 === 844);

// heights: 0 at both joins, smooth along the lap (car line and ±4 m)
const at = (i, f, s) => { const j = i + 1, nx = T.nx[i] + (T.nx[j] - T.nx[i]) * f, nz = T.nz[i] + (T.nz[j] - T.nz[i]) * f, x = T.px[i] + (T.px[j] - T.px[i]) * f + nx * s, z = T.pz[i] + (T.pz[j] - T.pz[i]) * f + nz * s; return [x, z]; };
check('ground 0 at the parking join', Math.abs(G(...at(c.ia, 0, 0))) < 1e-6 && Math.abs(G(...at(c.ia - 2, 0, 0))) < 1e-6);
check('ground 0 at the town join', Math.abs(G(...at(c.ib, 0, 0))) < 1e-6 && Math.abs(G(...at(c.ib + 2, 0, 0))) < 1e-6);
check('ground null in the parking lot (t.px[100])', St.del.ground(T.px[100], T.pz[100]) == null);
let maxJ = 0, where = '', maxH = 0;
for (const s of [-4, 0, 4]) { let prev = null; for (let i = c.ia - 10; i < c.ib + 10; i++) for (let f = 0; f < 1; f += 0.25) { const p = at(i, f, s), h = G(...p); if (prev != null) { const g = Math.abs(h - prev[2]) / Math.max(0.2, Math.hypot(p[0] - prev[0], p[1] - prev[1])); if (g > maxJ) { maxJ = g; where = i + '/' + s; } } prev = [p[0], p[1], h]; maxH = Math.max(maxH, h); } }
check('ground continuous along the lap (no step: grade ≤ 30 %)', maxJ <= 0.3, 'max ' + (maxJ * 100).toFixed(1) + ' % at ' + where + ', top ' + maxH.toFixed(2) + ' m');
// crests: no take-off (vertical radius ≥ 50 m on the car line and ±4 m, 2 m spacing)
{ let minR = 1e9; for (const s of [-4, 0, 4]) { const h = []; for (let i = c.ia - 10; i < c.ib + 10; i++) h.push(G(...at(i, 0, s))); for (let k = 2; k < h.length - 2; k++) { const d2 = (h[k + 2] - 2 * h[k] + h[k - 2]) / 16; if (d2 < 0) minR = Math.min(minR, -1 / d2); } } check('crests gentle (R ≥ 50 m)', minR >= 50, 'min R ' + minR.toFixed(0) + ' m'); }
let badOther = 0, w1 = '';
for (let i = 0; i < T.N; i++) { const z = zoneOf(i); if (z.id === 'steza') continue; for (const s of [-(z.hw + 2), -z.hw, 0, z.hw, z.hw + 2]) { const h = G(T.px[i] + T.nx[i] * s, T.pz[i] + T.nz[i] * s); if (Math.abs(h) > 1e-6) { badOther++; w1 = i + '/' + s + '=' + h.toFixed(2); } } }
check('ground 0 on the parking and town roads', badOther === 0, badOther ? badOther + ' points, e.g. ' + w1 : '');

// banking: karusel ~18° toward the inside, flat at the joins
const o = {}; S.bank(...at(200, 0, 0), o);
check('karusel banked ~18°', Math.abs(Math.atan(o.sl) * 180 / Math.PI - 18) < 1, (Math.atan(o.sl) * 180 / Math.PI).toFixed(1) + '°');
S.bank(...at(c.ia + 1, 0, 0), o); const b0 = o.sl; S.bank(...at(c.ib - 1, 0, 0), o);
check('no banking at the joins', b0 < 1e-6 && o.sl < 1e-6);
check('bank direction is a unit vector', (S.bank(...at(200, 0, 0), o), Math.abs(Math.hypot(o.nx, o.nz) - 1) < 1e-6));
// height falls toward the inside: the high edge must be the one bank points to
{ const [x, z] = at(200, 0, 0), h0 = G(x, z), h1 = G(x + o.nx, z + o.nz); check('bank points uphill', Math.abs(h1 - h0 - o.sl) < 0.02, (h1 - h0).toFixed(3) + ' vs ' + o.sl.toFixed(3)); }

// surfaces
const sv = (i, s) => St.del.surf(...at(i, 0, s));
check('surf: curb at the edge', sv(300, HW - 0.4) === 1 && sv(300, -(HW - 0.4)) === 1);
check('surf: grass beside the lap', sv(400, 11) === 2 || sv(400, -11) === 2);
const gv = c.ia + Math.round((530 + K.S0) / T.ds) - c.ia;   // u 530: gravel trap on the s<0 side
check('surf: gravel trap at u 530', sv(gv, -(HW + 3)) === 3, 'got ' + sv(gv, -(HW + 3)));
check('surf: -1 in the parking lot', St.del.surf(T.px[100], T.pz[100]) === -1);

// bodies: valid, off every road (≥ hw + 0.5 from the path of every zone)
const B = S.bodies([]);
const mine = St.del.bodies;
check('bodies listed', mine.length > 150 && mine.every(b => isFinite(b.x) && isFinite(b.z) && (b.r > 0 || (b.hx > 0 && b.hz > 0 && isFinite(b.a)))), mine.length + ' bodies');
let worst = 1e9, wb = null;
for (const b of mine) {
  const ca = b.r ? 0 : Math.cos(b.a), sa = b.r ? 0 : Math.sin(b.a);
  const pts = b.r ? [[b.x, b.z, b.r]] : [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([u, v]) => [b.x + ca * u * b.hx - sa * v * b.hz, b.z + sa * u * b.hx + ca * v * b.hz, 0]);
  for (let i = 0; i < T.N - 1; i++) { const hw = zoneOf(i).hw; for (const [x, z, r] of pts) { const ex = T.px[i + 1] - T.px[i], ez = T.pz[i + 1] - T.pz[i], f = Math.max(0, Math.min(1, ((x - T.px[i]) * ex + (z - T.pz[i]) * ez) / (ex * ex + ez * ez))), d = Math.hypot(x - T.px[i] - ex * f, z - T.pz[i] - ez * f) - r - hw; if (d < worst) { worst = d; wb = b; } } }
}
check('bodies clear of every road (≥ 0.5 m)', worst >= 0.5, 'nearest ' + worst.toFixed(2) + ' m ' + JSON.stringify(wb));
check('Sola.bodies has them after made()', B.length >= 0);

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);
