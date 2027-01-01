// Promet po pasovih, več vozil, brez motoristov (P24; js/core.js Traffic, def.traffic.pas in .mix v js/tracks/<id>.js). Na vsaki progi s
// prometom: motorista ni nobenega, na kilometer ceste je vsaj toliko vozil, kot jih piše spodaj (prej okoli 7, zdaj okoli 11). Kjer so črte na
// cesti drugačne od ene sredinske (def.traffic.pas: [m za štartom, sredina pasu v desno, v levo], delež polovice ceste), vozila vozijo po
// teh pasovih, nasprotni smeri se ne prekrivata; drugod nobeno vozilo ne vozi čez sredino ceste. Promet sam, brez dirkačev, 40 s.
//   node tests/promet-pasovi.test.js
// @run 15 s
// @run with ^js\/(core|promet-voznja|tramvaj)\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const dirka = (d, T) => { Math.random = seeded(3); return new C.Race(T, { numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }); };
const sam = (r) => { const R0 = Object.create(r); Object.defineProperty(R0, 'cars', { value: [] }); Object.defineProperty(R0, 'pol', { value: null }); r.tf.race = R0; return r.tf; };   // (kot da dirkačev in policije na cesti ni)
const vozilo = (v) => !v.tram && v.kind !== 4;
const REDKI = { luanda: 6.5, ngorongoro: 6.5 };   // (vozil na km; drugod vsaj 9)
const VOZNJA = ['zurich', 'london', 'luanda', 'caracoles', 'kotor', 'mapileng', 'savusavu', 'vaoala'];   // (prve štiri s svojimi pasovi)

const motor = [], mesan = [], redko = [], vse = [], K = new Map();
for (const d of C.TRACKS) {
  if (d.test || d.pending) continue;
  const m = d.traffic && d.traffic.mix; if (m && m[3]) mesan.push(d.id); if (m && Math.abs(m.reduce((a, b) => a + b, 0) - 1) > 0.011) mesan.push(d.id + ' vsota');
  if (!d.open && !d.ringTf) continue;
  const T = new C.Track(d), r = dirka(d, T); if (!r.tf) continue;
  const V = r.tf.veh.filter(vozilo), km = (r.tf.s1 - r.tf.s0) / 1000; vse.push(d.id);
  if (V.some(v => v.kind === 3)) motor.push(d.id);
  if (V.length / km < (REDKI[d.id] || 9)) redko.push(`${d.id} ${(V.length / km).toFixed(1)}`);
  if (VOZNJA.includes(d.id)) K.set(d.id, [d, T, r]);
}
check('motorista ni na nobeni progi', vse.length >= 30 && !motor.length, motor.join(', ') || `${vse.length} prog`);
check('def.traffic.mix: brez deleža motoristov, vsota 1', !mesan.length, mesan.join(', '));
check('vozil na kilometer je dovolj', !redko.length, redko.join(', '));

for (const id of VOZNJA) {
  const [d, T, r] = K.get(id) || []; if (!d) { check(`${id}: proga s prometom`, false); continue; }
  const pas = d.traffic && d.traffic.pas, tf = sam(r); let c = 0, cez = 0, mimo = 0, dot = 0, naj = 9;
  if (pas) {
    const red = pas.every((p, i) => p.length === 3 && p[0] >= 0 && (!i || p[0] > pas[i - 1][0]) && p[1] <= 0.95 && p[2] >= -0.95);
    const noter = pas.filter(p => { const w = T.wS(T.startS + p[0]); return (p[1] - p[2]) * w < 2.3 || (1 - p[1]) * w < 0.9 || (1 + p[2]) * w < 0.9; }).map(p => p[0]);
    check(`${id}: pasovi po vrsti, nasprotna vsaj 2,3 m narazen, do roba vsaj 0,9 m`, red && !noter.length, noter.join(', '));
  }
  for (let i = 0; i < 60 * 40; i++) {
    tf.step(1 / 60); if (i % 30) continue;
    const V = tf.veh.filter(v => !v.off && !v.hid);
    for (const v of V) if (vozilo(v) && v.st === 0 && v.v > 2) {
      c++; const sm = v.ln || v.dir * tf.sd, g = v.d * sm - v.wid / 2; naj = Math.min(naj, g); if (g < 0) cez++;
      // (do pasu iz podatkov, 40 m naprej in nazaj: med odsekoma z različnima pasovoma je lahko kjerkoli vmes, pas se premika zvezno; vozilo, ki gre okoli ovire ali kolesarja, ni všteto)
      if (pas && !v.pass) { const j = sm > 0 ? 1 : 2, w = T.wS(v.s); let lo = 99, hi = -99; for (let x = -40; x <= 40; x += 8) { const m = v.s + x - T.startS, q = pas.reduce((a, p) => p[0] <= m ? p : a, pas[0])[j] * w; lo = Math.min(lo, q); hi = Math.max(hi, q); } if (v.d < lo - 0.9 || v.d > hi + 0.9) mimo++; }
    }
    for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) { const p = V[a], q = V[b]; if (p.dir !== q.dir && Math.abs(p.s - q.s) < (p.len + q.len) / 2 && Math.abs(p.d - q.d) < (p.wid + q.wid) / 2 - 0.05) dot++; }
  }
  if (pas) check(`${id}: vozila vozijo po svojem pasu`, c > 500 && mimo <= 0.02 * c, `${mimo} od ${c} drugje`);
  check(`${id}: skoraj nihče čez sredino ceste`, c > 500 && cez <= 0.005 * c, `${cez} od ${c}, najbližje ${naj.toFixed(2)} m`);
  check(`${id}: nasprotni smeri se ne dotakneta`, !dot, `${dot}`);
}
console.log(`\n${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
