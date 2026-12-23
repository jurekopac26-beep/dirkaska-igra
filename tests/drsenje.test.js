// Drsenje ob ograji (Trki C4, #1627): v načinu trkov »Realistična« ograja avto, ki drsi ob njej, zavira po snovi (js/trki/drsenje.js,
// jedro OGDRS v wallCollide): beton bolj kot jeklo, sorazmerno pritisku nanjo, brez skoka ob prvem dotiku, brez lepljenja, enako pri
// 60 in 120 korakih na sekundo. Drugi načini trkov, vožnja brez dotika in stran brez js/trki/drsenje.js ostanejo do zadnje števke
// enaki. Številke meritev: node tools/trki/drsenje.js. Vožnjo brez dotika varuje še tests/brez-dotika.test.js.
//   node tests/drsenje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const { ovinek, ravnina } = require('../tools/trki/drsenje.js');

const nalozi = (src) => new Function('module', 'exports', 'require', src + '\n;return { C: Core, S: typeof TRKI_DRSENJE !== "undefined" ? TRKI_DRSENJE : null };')({ exports: {} }, {}, require);
const { C, S } = nalozi(coreSource());
// ista stran brez js/trki/drsenje.js: jedro mora delati in dati naslon kot prej (trenje 0,25 za vse snovi)
const brez = (() => { const srcs = pageScripts(path.join(ROOT, 'index.html')), k = srcs.findIndex(s => /(^|\/)core\.js$/.test(s));
  return nalozi(srcs.slice(0, k + 1).filter(s => !/(^|\/)trki\/drsenje\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n')); })();

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const st = (r) => JSON.stringify(r.stanje), f1 = (v) => (v == null ? '-' : v.toFixed(1)), f2 = (v) => (v == null ? '-' : v.toFixed(2));
const JEKLO = 0, BETON = 1, GUME = 2, BALE = 3, LES = 4, MU0 = 0.25;
const rav = (core, sn, o) => ravnina(core, Object.assign({ sn, kmh: 150, cv: 6 }, o));

// ---- modul: tabela na enem mestu, katera snov kot katera, potek trenja s trajanjem dotika
check('modul je naložen pred jedrom (index.html)', !!S && typeof S.mu === 'function' && typeof S.korak === 'function' && typeof S.prag === 'function');
check('stran brez js/trki/drsenje.js: jedro se naloži (varovalka typeof)', !!brez.C && brez.S === null);
{ const t = S.tabela;
  check('tabela: jeklo, beton, gume', JSON.stringify(Object.keys(t).sort()) === '["0","1","2"]');
  check('vrsta: jeklo 0, beton 1, gume 2, bale kot gume, les kot jeklo, neznano beton', [0, 1, 2, 3, 4, -1, 9, undefined].map(S.vrsta).join() === '0,1,2,2,0,1,1,1');
  check('trenje: jedro 0,25 < jeklo < beton < gume <= 1', MU0 < t[0].mu && t[0].mu < t[1].mu && t[1].mu < t[2].mu && t[2].mu <= 1, `${t[0].mu} / ${t[1].mu} / ${t[2].mu}`);
  const c = {};
  check('prvi dotik: trenje in prag udarca kot v jedru (brez skoka)', S.mu(c, BETON, MU0) === MU0 && S.mu(c, GUME, MU0) === MU0 && S.prag(c) === 1 && S.delez(c) === 0);
  let raste = true, zadnji = MU0; for (let k = 0; k < 60; k++) { S.korak(c, true, 1 / 120); const m = S.mu(c, BETON, MU0); if (m < zadnji || m > t[1].mu + 1e-12) raste = false; zadnji = m; }
  check('trenje raste s trajanjem dotika in po T_POLNO doseže vrednost snovi', raste && c.ogrT === S.T_POLNO && S.mu(c, BETON, MU0) === t[1].mu && S.mu(c, JEKLO, MU0) === t[0].mu && S.mu(c, BALE, MU0) === t[2].mu && S.mu(c, LES, MU0) === t[0].mu && S.mu(c, 9, MU0) === t[1].mu);
  check('polno drsenje: prag udarca K_PRAG-krat višji', S.prag(c) === S.K_PRAG && S.K_PRAG >= 1 && S.K_PRAG <= 3);
  let n = 0; while (c.ogrT > 0 && n < 1000) { S.korak(c, false, 1 / 120); n++; }
  check('brez dotika se stanje izprazni v T_PUSTI', Math.abs(n / 120 - S.T_PUSTI) < 0.02 && c.ogrT === 0, f2(n / 120) + ' s');
  const a = {}, b = {}; for (let k = 0; k < 12; k++) S.korak(a, true, 1 / 120); for (let k = 0; k < 6; k++) S.korak(b, true, 1 / 60);
  check('stanje teče v sekundah: 12 korakov 1/120 = 6 korakov 1/60', Math.abs(a.ogrT - b.ogrT) < 1e-12 && Math.abs(a.ogrT - 0.1) < 1e-12);
  const d = {}; S.korak(d, true); check('brez podanega koraka: korak igre 1/120', Math.abs(d.ogrT - 1 / 120) < 1e-15); }

// ---- Realistična (cv 6), ravnina: nos 3 s rahlo v ograjo brez plina, nato 2 s stran
const N = {}, P = {};
for (const sn of [JEKLO, BETON, GUME, BALE, LES]) { N[sn] = rav(C, sn); P[sn] = rav(brez.C, sn); }
{ const j = N[JEKLO], b = N[BETON], g = N[GUME], p = P[BETON];
  check('vsak poskus drsi ob ograji (vsaj 2 s dotika)', [j, b, g, p].every(r => r.stik > 2), `${f2(b.stik)} s`);
  check('ograja zavira bolj kot prej, beton bolj kot jeklo, gume bolj kot beton', p.v3 > j.v3 + 2 && j.v3 > b.v3 + 1 && b.v3 > g.v3 + 1, `po 3 s od 150 km/h: prej ${f1(p.v3)}, jeklo ${f1(j.v3)}, beton ${f1(b.v3)}, gume ${f1(g.v3)} km/h`);
  check('bale do zadnje števke kot gume, les kot jeklo (OCENA, OGRAJE_DATA.kot)', st(N[BALE]) === st(g) && st(N[LES]) === st(j));
  check('brez modula: med drsenjem vse snovi do zadnje števke enake (naslon kot prej; snov tam loči samo udarec, C2)', [JEKLO, GUME, BALE, LES].every(sn => P[sn].v1 === p.v1 && P[sn].v2 === p.v2 && P[sn].v3 === p.v3 && P[sn].stik === p.stik));
  check('prvi dotik: korak dotika do zadnje števke kot brez modula (brez skoka hitrosti)', [JEKLO, BETON, GUME].every(sn => N[sn].prvi && JSON.stringify(N[sn].prvi) === JSON.stringify(P[sn].prvi)));
  check('hitrost v prvi sekundi pade zvezno (nič več kot 12 km/h pod stanjem brez modula)', [j, b, g].every(r => r.v1 <= p.v1 && p.v1 - r.v1 < 12), `po 1 s: prej ${f1(p.v1)}, gume ${f1(g.v1)} km/h`);
  check('brez lepljenja: po obratu volana avto ograjo zapusti v manj kot 0,5 s', [j, b, g].every(r => r.odhod != null && r.odhod < 0.5), `jeklo ${f2(j.odhod)}, beton ${f2(b.odhod)}, gume ${f2(g.odhod)} s`);
  check('ob ograji se ne ustavi in ne gre nazaj', [j, b, g].every(r => !r.nazaj && r.vMin > 60), `najmanj ${f1(g.vMin)} km/h`);
  check('po odhodu od ograje je stanje prazno', [j, b, g].every(r => r.t === 0 && r.imaStanje));
  check('nos se v ograjo ne obrne (največ 4°)', [j, b, g].every(r => r.kot < 4), `${f1(g.kot)}°`); }
// trenje je mu × pritisk: močnejši pritisk (večji kot nosu) zavira bolj, razlika med snovema raste; brez pritiska ni nič
{ const j2 = N[JEKLO], b2 = N[BETON], j5 = rav(C, JEKLO, { kot: 5 }), b5 = rav(C, BETON, { kot: 5 });
  check('več pritiska = več zaviranja (nos 5° proti 2°)', j5.v2 < j2.v2 - 2 && b5.v2 < b2.v2 - 2, `beton po 2 s: 2° ${f1(b2.v2)}, 5° ${f1(b5.v2)} km/h`);
  check('razlika beton : jeklo raste s pritiskom', j5.v2 - b5.v2 > j2.v2 - b2.v2, `2°: ${f1(j2.v2 - b2.v2)}, 5°: ${f1(j5.v2 - b5.v2)} km/h`);
  const n = rav(C, BETON, { kot: 0, odmik: 1.2 }), p = rav(brez.C, BETON, { kot: 0, odmik: 1.2 }), g = rav(C, GUME, { kot: 0, odmik: 1.2 });
  check('vožnja 1,2 m od ograje: brez dotika, brez stanja, do zadnje števke kot brez modula in pri vseh snoveh', n.stik === 0 && !n.imaStanje && st(n) === st(p) && st(n) === st(g)); }
// 60 in 120 korakov na sekundo
{ let ok = true, d = '';
  for (const sn of [JEKLO, BETON, GUME]) { const a = N[sn], b = rav(C, sn, { dt: 1 / 60 }); if (Math.abs(a.v3 - b.v3) > 1.5 || Math.abs(a.v1 - b.v1) > 1.5 || b.odhod == null || b.odhod > 0.5) ok = false; d += ` ${f1(a.v3)}/${f1(b.v3)}`; }
  check('60 in 120 korakov na sekundo: hitrost po 1 in 3 s na 1,5 km/h enaka', ok, 'po 3 s (120/60):' + d); }
// postavitev avta (place) stanje pobriše
{ const r = rav(C, BETON, { odmik: 0.05 }), c = r.avto; c.ogrT = 0.2; c.place(c.x, c.z, c.h); check('place() pobriše stanje drsenja', c.ogrT === 0); }

// ---- Realistična (cv 6), ovinek: vožnja po zunanji ograji (odstopanje 13)
{ const a60 = ovinek(C, { R: 60, sn: BETON, kaj: 'avtopilot' }), ap = ovinek(brez.C, { R: 60, sn: BETON, kaj: 'avtopilot' });
  check('avtopilot po cesti (brez dotika): do zadnje števke kot brez modula', a60.hit === 0 && a60.skupajS === ap.skupajS && a60.vMin === ap.vMin && a60.vOut === ap.vOut);
  const b = ovinek(C, { R: 60, sn: BETON, kaj: 'po ograji' }), j = ovinek(C, { R: 60, sn: JEKLO, kaj: 'po ograji' }), pb = ovinek(brez.C, { R: 60, sn: BETON, kaj: 'po ograji' }), pj = ovinek(brez.C, { R: 60, sn: JEKLO, kaj: 'po ograji' });
  check('R 60 m, beton: po ograji ne hitreje kot po cesti', b.skupajS >= a60.skupajS, `po ograji ${f2(b.skupajS)} s, po cesti ${f2(a60.skupajS)} s (prej ${f2(pb.skupajS)} s)`);
  check('R 60 m: po ograji vsaj 5 % počasneje kot prej (beton in jeklo)', b.skupajS > pb.skupajS * 1.05 && j.skupajS > pj.skupajS * 1.05, `jeklo ${f2(pj.skupajS)} -> ${f2(j.skupajS)} s`);
  check('R 60 m: avto pride skozi ovinek (ne obtiči)', b.ovinekS != null && j.ovinekS != null && b.vMin > 60 && j.vMin > 60, `najmanj beton ${f1(b.vMin)}, jeklo ${f1(j.vMin)} km/h`);
  const b30 = ovinek(C, { R: 30, sn: BETON, kaj: 'po ograji' }), p30 = ovinek(brez.C, { R: 30, sn: BETON, kaj: 'po ograji' });
  check('R 30 m, beton: po ograji počasneje kot prej in skozi ovinek', b30.skupajS > p30.skupajS && b30.ovinekS != null, `${f2(p30.skupajS)} -> ${f2(b30.skupajS)} s (odprto: še hitreje kot po cesti, udarci)`); }

// ---- drugi načini trkov (cv 1–5): nič se ne spremeni, snov ograje ne vpliva
for (const cv of [1, 2, 3, 4, 5]) {
  const r = [JEKLO, BETON, GUME].map(sn => rav(C, sn, { cv })), p = rav(brez.C, BETON, { cv });
  const o = [JEKLO, BETON].map(sn => ovinek(C, { R: 60, sn, kaj: 'po ograji', cv })), po = ovinek(brez.C, { R: 60, sn: BETON, kaj: 'po ograji', cv });
  const isti = r.every(x => st(x) === st(p) && !x.imaStanje) && o.every(x => x.skupajS === po.skupajS && x.vMin === po.vMin && x.vOut === po.vOut && x.hit === po.hit && x.sk === po.sk);
  check(`način trkov ${cv}: vse snovi do zadnje števke enake in enake jedru brez modula, brez stanja drsenja`, isti && r[0].stik > 0); }

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
