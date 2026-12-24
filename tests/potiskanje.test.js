// Dolgo potiskanje avta z avtom (Trki C, #1627, izbor uporabnika na kartici trki-potiskanje-2312: »Naj se zavrti manj.«): v načinu
// trkov »Realistična« potiskani avto od ponovljenih sunkov istega avta dobi manj zasuka (js/trki/potisk.js, jedro POT v kCollide). En sam
// udarec, drugi načini trkov in stran brez js/trki/potisk.js ostanejo do zadnje števke enaki. Številke meritev:
// node tools/trki/potiskanje.js. Vožnjo brez dotika varuje še tests/brez-dotika.test.js.
//   node tests/potiskanje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const { table } = require('../tools/trki/potiskanje.js');

const nalozi = (src) => new Function('module', 'exports', 'require', src + '\n;return { C: Core, P: typeof TRKI_POTISK !== "undefined" ? TRKI_POTISK : null };')({ exports: {} }, {}, require);
const { C, P } = nalozi(coreSource());
// ista stran brez js/trki/potisk.js: trk kot prej
const brez = (() => { const srcs = pageScripts(path.join(ROOT, 'index.html')), k = srcs.findIndex(s => /(^|\/)core\.js$/.test(s));
  return nalozi(srcs.slice(0, k + 1).filter(s => !/(^|\/)trki\/potisk\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n')); })();

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const js = JSON.stringify, DT = 1 / 120;

// ---- modul: delež zasuka po času potiskanja, nov udarec, razmik, drug avto
check('modul je naložen pred jedrom (index.html)', !!P && typeof P.sunek === 'function' && typeof P.zasuk === 'function' && typeof P.korak === 'function');
check('garaza.html ga naloži pred jedrom', (() => { const s = pageScripts(path.join(ROOT, 'garaza.html')), i = s.findIndex(x => /trki\/potisk\.js$/.test(x)), k = s.findIndex(x => /(^|\/)core\.js$/.test(x)); return i >= 0 && i < k; })());
check('stran brez js/trki/potisk.js: jedro se naloži (varovalka typeof)', !!brez.C && brez.P === null);
{ const c = {}, a = {}, b = {}; let f = P.sunek(c, a, 4), t = 0, zadnji = 1, pada = f === 1, udarec = true;
  while (t < 0.5) { P.korak(c, DT); t += DT; f = P.sunek(c, a, 1); if (t < P.T_UDAR - 1e-9 && f !== 1) udarec = false; if (f > zadnji + 1e-12) pada = false; zadnji = f; }
  check('do T_UDAR cel zasuk (udarec), nato zvezno do NAJ', udarec && pada && Math.abs(f - P.NAJ) < 1e-9, `${P.T_UDAR} s, ${P.T_POLNO} s, ${P.NAJ}`);
  check('drug avto: njegov prvi sunek je cel, prvi par ostane omiljen', P.sunek(c, b, 1) === 1 && P.sunek(c, a, 1) < P.NAJ + 1e-9 && c.potN === 2);
  check('trši sunek od vseh v potiskanju je nov udarec (cel)', P.sunek(c, a, 4 * P.K_NOV) === 1 && P.sunek(c, a, 1) === 1);
  let n = 0; while (c.potN > 0 && n < 1000) { P.korak(c, DT); n++; }
  check('brez sunka je potiskanja konec po T_RAZMIK', Math.abs(n * DT - P.T_RAZMIK) < 0.02 && P.sunek(c, a, 1) === 1, (n * DT).toFixed(2) + ' s'); }
check('zasuk: isti smeri manj, zaviranje vrtenja celo, čez ničlo samo presežek', P.zasuk(1, 1, 0.25) === 0.25 && P.zasuk(1, -0.5, 0.25) === -0.5 && P.zasuk(1, -3, 0.25) === -1.5 && P.zasuk(0, 2, 1) === 2);
{ const c = require('./lib/handling.js')(C, 'cs').mkCar('kaze', { v: 60 }); c.potN = 2; c.place(0, 0, 0); check('place() pobriše štetje', c.potN === 0); }

// ---- Realistična (cv 6): potiskanje manj zavrti, en udarec enak
const T = (core, phys, o) => { core.setTest({ cv: 6 }); if (o && o.cv) core.setTest({ cv: o.cv }); return table(core, Object.assign({ phys, id: 'kaze', role: 'RP', vs: [60, 100, 160] }, o)); };
for (const phys of ['cs', 'nova']) {
  const po = T(C, phys), pr = T(brez.C, phys), ud = po.filter(r => !r.push), ok = (n) => Math.abs(n);
  check(`${phys}: en sam udarec do zadnje števke kot brez modula (${ud.length} vrstic)`, ud.length > 30 && ud.every(r => js(r) === js(pr.find(q => q.name === r.name))));
  const hudi = po.filter(r => r.push && ok(pr.find(q => q.name === r.name).kM) > 30 && r.place !== 'pocez');
  check(`${phys}: potiskanje, ki je avto zavrtelo nad 30°, ga zdaj vsaj 15 % manj (skupaj vsaj četrtino)`, hudi.length >= 2 && hudi.every(r => ok(r.kM) < 0.85 * ok(pr.find(q => q.name === r.name).kM)) && hudi.reduce((v, r) => v + ok(r.kM), 0) < 0.75 * hudi.reduce((v, r) => v + ok(pr.find(q => q.name === r.name).kM), 0), hudi.map(r => `${r.name.replace('-potisk', '')} ${ok(pr.find(q => q.name === r.name).kM).toFixed(0)} -> ${ok(r.kM).toFixed(0)}°`).join(', '));
  check(`${phys}: nobena vrstica ni za več kot 3° slabša`, po.every(r => ok(r.kM) < ok(pr.find(q => q.name === r.name).kM) + 3)); }

// ---- drugi načini trkov (cv 1–5): nič se ne spremeni
for (const cv of [1, 2, 3, 4, 5]) { const o = { cv, vs: [60], only: 'bok-zadaj' };
  check(`način trkov ${cv}: do zadnje števke kot brez modula`, ['cs', 'nova'].every(p => js(T(C, p, o)) === js(T(brez.C, p, o)))); }

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
