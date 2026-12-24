// A carbon bonnet from the garage is dark grey, not black (the user, 24. 12. 2026, card 454 »burja-hauba«, A: »karbonska hauba naj bo
// temno siva, svetlost ~21 od 100 namesto ~8, pri vseh avtih s karbonsko haubo«; CLAUDE.md: no black or very dark cars). On every vehicle
// with the mount `hauba`, the carbon options (9 karbonska, 10 z režami, 11 z zajemalko, 12 suha, 16 motošport): most of the part's area
// (its panel; not the louvres' black gaps or a scoop's mouth) no darker than 0.17 and no lighter than 0.30, on average around 0.21.
//   node tests/deli-hauba-karbon.test.js [vehicle id ...]
// @run with ^js/deli/spredaj\.js$|^js/cars/
'use strict';
const { loadCore } = require('./lib/core.js');
const { loadRender } = require('./lib/deli-geo.js');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const C = loadCore(), R = loadRender(C).Render, only = process.argv.slice(2);
const CARS = C.MODELS.filter(m => m.def && m.def.mounts && m.def.mounts.hauba && (!only.length || only.includes(m.id)));
const LO = 0.17, HI = 0.30, OPTS = [9, 10, 11, 12, 16];

const low = [], none = [], mean = [];
for (const M of CARS) for (const k of OPTS) {
  // (an old body has no kit: Render.oldDeli, without mounts.lupina Render.oldMountDeli, lays the fitted parts over it, the bonnet alone here, so all of that geometry is the part)
  const O = M.kit ? null : M.def.mounts.lupina ? R.oldDeli(M, { hauba: k }, 0xc0392b, true, true) : R.oldMountDeli(M, { hauba: k }, 0xc0392b), T = M.kit ? R.kitTry(M.id, null, { hauba: k }, false) : null;
  if (M.kit ? !T || T.status !== 'ok' : !O || !O.geo) { none.push(M.id + ' ' + k + ' ' + (T ? T.status : 'none')); continue; }
  const g = M.kit ? T.geo : O.geo, P = g.attributes.position.array, K = g.attributes.color.array; let all = 0, grey = 0, sum = 0;
  for (const [a, b] of M.kit ? (g.userData.deli || {}).hauba || [] : [[0, P.length / 3]]) for (let v = a; v < b; v += 3) { const o = v * 3;
    const ux = P[o + 3] - P[o], uy = P[o + 4] - P[o + 1], uz = P[o + 5] - P[o + 2], vx = P[o + 6] - P[o], vy = P[o + 7] - P[o + 1], vz = P[o + 8] - P[o + 2];
    const ar = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2, l = (Math.max(K[o], K[o + 1], K[o + 2]) + Math.min(K[o], K[o + 1], K[o + 2])) / 2;
    all += ar; if (l >= LO && l <= HI) { grey += ar; sum += ar * l; } }
  if (!all) { none.push(M.id + ' ' + k + ' no part'); continue; }
  if (grey / all < 0.6) low.push(`${M.id} ${k}: ${(grey / all * 100).toFixed(0)} %`);
  mean.push([M.id + ' ' + k, grey ? sum / grey : 0]);
}
check('vehicles with the mount hauba', CARS.length >= (only.length ? 1 : 50), CARS.length + ' vehicles');
check('every carbon bonnet builds', !none.length, none.slice(0, 6).join('; ') || CARS.length * OPTS.length + ' bonnets');
check(`a carbon bonnet is dark grey: at least 60 % of its area between ${LO} and ${HI}`, !low.length, low.slice(0, 8).join('; ') || 'all');
const off = mean.filter(([, v]) => v < 0.19 || v > 0.24), mm = mean.map(e => e[1]);
check('its grey around 0.21 on every vehicle (0.19 to 0.24)', mean.length > 0 && !off.length, off.slice(0, 6).map(([t, v]) => t + ': ' + v.toFixed(3)).join('; ') || `${Math.min(...mm).toFixed(3)} to ${Math.max(...mm).toFixed(3)}`);

console.log(bad ? `\nFAIL: ${bad} of ${n} checks` : `\nOK: all ${n} checks`);
process.exit(bad ? 1 : 0);
