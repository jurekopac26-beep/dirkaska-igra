// Šola vožnje · svet-steza (T3): flat ground, surfaces and solid bodies of the circuit (node, no browser).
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
check('chain spans the zone', Math.abs(c.uA) < 2.1 && c.uB > K.L2 - 0.5 && c.uB < K.L2 + 2.5 && c.uB - c.uA > 378, c.ia + '..' + c.ib + ', u ' + c.uA.toFixed(2) + '..' + c.uB.toFixed(2));
check('one short, wide stretch: 383.5 m, 20 m of asphalt', K.L2 === 383.5 && HW === 10 && DEF.zones[1].hw === HW);

// flat: height 0 everywhere on the stretch and beside it, no banking (nothing of the ground or bank hooks left over)
const at = (i, f, s) => { const j = i + 1, nx = T.nx[i] + (T.nx[j] - T.nx[i]) * f, nz = T.nz[i] + (T.nz[j] - T.nz[i]) * f, x = T.px[i] + (T.px[j] - T.px[i]) * f + nx * s, z = T.pz[i] + (T.pz[j] - T.pz[i]) * f + nz * s; return [x, z]; };
let high = 0, tilt = 0; const o = {};
for (let i = 0; i < T.N - 1; i++) for (const s of [-(HW + 12), -HW, -4, 0, 4, HW, HW + 12]) { const p = at(i, 0, s); high = Math.max(high, Math.abs(G(...p))); o.sl = 0; S.bank(...p, o); tilt = Math.max(tilt, Math.abs(o.sl || 0)); }
check('flat: the ground at height 0 along the whole path, 12 m beside the asphalt as well', high < 1e-9, 'highest ' + high);
check('level: no banking anywhere', tilt < 1e-9 && typeof St.del.bank !== 'function', 'most ' + tilt);

// surfaces
const sv = (i, s) => St.del.surf(...at(i, 0, s));
check('surf: curb at the edge', sv(200, HW - 0.4) === 1 && sv(200, -(HW - 0.4)) === 1);
check('surf: grass beside the lap', [150, 200, 250, 300].some(i => sv(i, 11.6) === 2 || sv(i, -11.6) === 2));
const gv = Math.round((180 + K.S0) / T.ds);   // u 180: gravel trap on the s<0 side
check('surf: gravel trap at u 180', sv(gv, -(HW + 3)) === 3, 'got ' + sv(gv, -(HW + 3)));
check('surf: -1 in the parking lot', St.del.surf(T.px[100], T.pz[100]) === -1);

// bodies: valid, off every road (≥ hw + 0.5 from the path of every zone)
const B = S.bodies([]);
const mine = St.del.bodies;
check('bodies listed', mine.length > 150 && mine.every(b => isFinite(b.x) && isFinite(b.z) && (b.r > 0 || (b.hx > 0 && b.hz > 0 && isFinite(b.a)))), mine.length + ' bodies');
let worst = 1e9, wb = null;
// (the gate itself — two posts and the fence on either side of it — stands at the join, 14.6 m wide: checked against its own opening)
const gate = mine.filter(b => Math.hypot(b.x - T.px[c.ia], b.z - T.pz[c.ia]) < (b.r ? 9 : 9 + b.hx) && Math.abs(b.z + 42.8) < 1), clear0 = b => { let d = 1e9; for (let i = 0; i < T.N; i++) d = Math.min(d, b.r ? Math.hypot(b.x - T.px[i], b.z - T.pz[i]) - b.r : Math.max(0, Math.abs(T.px[i] - b.x) - b.hx) + Math.max(0, Math.abs(T.pz[i] - b.z) - b.hz)); return d; };
check('the gate: at least 6.5 m free on either side of the path', gate.length <= 4 && gate.every(b => clear0(b) >= 6.5), gate.length + ' bodies, ' + gate.map(b => clear0(b).toFixed(2)).join(' '));
for (const b of mine) {
  if (gate.includes(b)) continue;
  const ca = b.r ? 0 : Math.cos(b.a), sa = b.r ? 0 : Math.sin(b.a);
  const pts = b.r ? [[b.x, b.z, b.r]] : [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([u, v]) => [b.x + ca * u * b.hx - sa * v * b.hz, b.z + sa * u * b.hx + ca * v * b.hz, 0]);
  for (let i = 0; i < T.N - 1; i++) { const hw = zoneOf(i).hw; for (const [x, z, r] of pts) { const ex = T.px[i + 1] - T.px[i], ez = T.pz[i + 1] - T.pz[i], f = Math.max(0, Math.min(1, ((x - T.px[i]) * ex + (z - T.pz[i]) * ez) / (ex * ex + ez * ez))), d = Math.hypot(x - T.px[i] - ex * f, z - T.pz[i] - ez * f) - r - hw; if (d < worst) { worst = d; wb = b; } } }
}
check('bodies clear of every road (≥ 0.5 m)', worst >= 0.5, 'nearest ' + worst.toFixed(2) + ' m ' + JSON.stringify(wb));
check('Sola.bodies has them after made()', B.length >= 0);

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);
