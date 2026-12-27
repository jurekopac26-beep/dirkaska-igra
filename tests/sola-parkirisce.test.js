// Šola vožnje · T2: the parking lot's world (js/sola/svet-parkirisce.js), no browser: the plan (bays, islands, lamps, parked cars) from
// the real path, nothing solid in the free band round it (CLR), light car colours only, the solid bodies, the surface (grass on the
// islands and round the lot, asphalt in the lot, -1 past the parking zone), the zone replaced; Jezero and Toskana still there.
//   node tests/sola-parkirisce.test.js
// @run with ^js/sola/vozila\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const ROOT = path.resolve(__dirname, '..');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const C = loadCore();
const DEF = new Function(fs.readFileSync(path.join(ROOT, 'js', 'tracks', 'sola.js'), 'utf8') + '\n;return SOLA_DEF;')();
global.SOLA_DEF = DEF; global.Core = C;
global.Lang = require(path.join(ROOT, 'js', 'lang.js'));
const S = require(path.join(ROOT, 'js', 'sola.js'));
global.Sola = S;
require(path.join(ROOT, 'js', 'sola', 'vozila.js'));   // (the vehicles: before the worlds)
require(path.join(ROOT, 'js', 'sola', 'svet-parkirisce.js'));
const P = S.ctx.parts['svet-parkirisce'];
check('the part is registered and replaces the zone parkirisce', !!P && Array.isArray(P.replaces) && P.replaces.includes('parkirisce'));
const T = new C.Track(DEF);
const L = P.layout(T);
check('the plan: bays, islands, lamps, parked cars and trucks, the fence', L.bays.length > 400 && L.islands.length >= 10 && L.lamps.length >= 10 && L.cars.length > 150 && L.trucks.length >= 5 && L.fence.length === 4,
  `bays ${L.bays.length}, islands ${L.islands.length}, lamps ${L.lamps.length}, cars ${L.cars.length}, trucks ${L.trucks.length}`);
// the free band: no car corner, lamp or island point closer than CLR to the parking path
const near = [];
for (const c of L.cars) { const cs = Math.cos(c.a), sn = Math.sin(c.a);
  for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = c.x + cs * u * c.L / 2 - sn * v * c.W / 2, z = c.z + sn * u * c.L / 2 + cs * v * c.W / 2; if (L.gap(x, z) < P.CLR - 1e-6) near.push(['car', x, z]); } }
for (const l of L.lamps) if (L.gap(l.x, l.z) < P.CLR) near.push(['lamp', l.x, l.z]);
for (const s of L.islands) for (const [x, z] of [[s.x0, s.z0], [s.x1, s.z1], [s.x0, s.z1], [s.x1, s.z0]]) if (L.gap(x, z) < P.CLR) near.push(['island', x, z]);
check('nothing solid in the free band (' + P.CLR + ' m round the path)', near.length === 0, near.slice(0, 3).map(q => q.join(' ')).join('; '));
const dark = L.cars.concat(L.trucks).filter(c => { const r = (c.col >> 16) & 255, gg = (c.col >> 8) & 255, b = c.col & 255; return 0.2126 * r + 0.7152 * gg + 0.0722 * b < 70; });
check('light car colours only (no black or very dark)', dark.length === 0 && P.COLS.every(h => Math.max((h >> 16) & 255, (h >> 8) & 255, h & 255) > 150), dark.length + ' dark');
const nums = L.bays.filter(b => b.num).map(b => b.num);
check('bay numbers 1–240 (no words but numbers and STOP)', nums.every(k => k >= 1 && k <= 240));
// bodies
P.made({ track: T });
const B = P.bodies;
const okB = B.every(b => isFinite(b.x) && isFinite(b.z) && ((b.r > 0) || (b.hx > 0 && b.hz > 0 && isFinite(b.a))));
check('the bodies: every car and truck, the lamps, the fence, the gate, the building; all well formed', okB && B.length >= L.cars.length + L.trucks.length + L.lamps.length + 5, B.length + ' bodies');
const p0 = { x: T.px[0], z: T.pz[0] };
check('no body on the start', !B.some(b => b.r ? Math.hypot(p0.x - b.x, p0.z - b.z) < b.r + 1 : Math.abs(p0.x - b.x) < b.hx && Math.abs(p0.z - b.z) < b.hz && b.a === 0));
// the surface
const isl = L.islands[0], cx = (isl.x0 + isl.x1) / 2, cz = (isl.z0 + isl.z1) / 2;
check('surf: grass on an island', P.surf(cx, cz) === 2, String(P.surf(cx, cz)));
const r0 = L.rounds[0];
check('surf: grass on a round island of the cloverleaf', !r0 || P.surf(r0.x, r0.z) === 2);
check('surf: asphalt on the path in the lot and in an aisle', P.surf(T.px[20], T.pz[20]) === 0 && P.surf(-40, 0) === 0, P.surf(T.px[20], T.pz[20]) + ' ' + P.surf(-40, 0));
check('surf: grass past the lot\'s edge (west)', P.surf(-72, 0) === 2, String(P.surf(-72, 0)));
check('surf: asphalt on the approach road to the gate', P.surf(T.px[150], T.pz[150]) === 0, String(P.surf(T.px[150], T.pz[150])));
const iS = Math.round((DEF.zones[0].to + 0.06) * (T.N - 1));
check('surf: -1 on the circuit (not this part\'s)', P.surf(T.px[iS], T.pz[iS]) === -1 && P.surf(400, 400) === -1);
check('Sola.surf follows the part on the lot', S.surf ? S.surf(cx, cz) === 2 : true);
// the shared path is unchanged, the frozen tracks still there
check('the path: 1854 m', Math.abs(T.len - 1854.7) < 2, Math.round(T.len) + ' m');
const ids = C.TRACKS.map(d => d.id);
check('Jezero and Toskana still on the list', ids.includes('jezero') && ids.includes('toskana'));
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
