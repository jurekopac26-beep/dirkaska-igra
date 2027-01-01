// Drsenje ob ograji (Trki C4, #1627): v načinu trkov »Realistična« ograja avto, ki drsi ob njej, zavira po snovi (js/trki/drsenje.js,
// jedro OGDRS v wallCollide): beton bolj kot jeklo, sorazmerno pritisku nanjo, brez skoka ob prvem dotiku, brez lepljenja, enako pri
// 60 in 120 korakih na sekundo. Drugi načini trkov, vožnja brez dotika in stran brez js/trki/drsenje.js ostanejo do zadnje števke
// enaki. Številke meritev: node tools/trki/drsenje.js. Vožnjo brez dotika varuje še tests/brez-dotika.test.js.
// Speljevanje (pregled #2171): pri majhni hitrosti je trenje ob ograji tako kot v jedru, zato avto, ki stoji z nosom 10, 20 ali 30° v
// ograji, s polnim plinom odpelje skoraj tako kot brez modula; polno trenje snovi velja od V_POLNO m/s drsenja naprej, prehod je zvezen.
// Zasuk ob jeklu (Trki M4): jeklena ograja avto ob prvem dotiku in pri speljevanju poravna in spusti, v ustaljenem drsenju zavira kot prej.
//   node tests/drsenje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const SIM = require('./lib/sim.js');
const { ovinek, ravnina, speljevanje, daljni } = require('../tools/trki/drsenje.js');
const { trk } = require('../tools/trki/snovi.js');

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
// isti poskus z jeklom brez zasuka (zas, Trki M4): samo trenje, kot v C4
const brezZas = (fn) => { const t = S.tabela[JEKLO], z = t.zas; delete t.zas; try { return fn(); } finally { t.zas = z; } };
// isti poskus brez zasuka pri plazenju (plaz, K1862)
const brezPlaz = (fn) => { const z = S.plaz.zas; S.plaz.zas = 0; try { return fn(); } finally { S.plaz.zas = z; } };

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

// ---- modul: trenje po hitrosti drsenja dotikališča vzdolž ograje (speljevanje)
{ const c = {}; for (let i = 0; i < 60; i++) S.korak(c, true, 1 / 120);   // (poln delež trajanja)
  const t = S.tabela; let zvezno = true, raste = true, najv = 0, p = S.hitrost(0);
  for (let v = 0.01; v <= S.V_POLNO + 2; v += 0.01) { const u = S.hitrost(v); if (u < p) raste = false; najv = Math.max(najv, u - p); if (!(u >= 0 && u <= 1)) zvezno = false; p = u; }
  check('prehod po hitrosti: meji 0 < V_NIC < V_POLNO, pod V_NIC nič, od V_POLNO naprej vse, predznak hitrosti ni pomemben', S.V_NIC > 0 && S.V_POLNO > S.V_NIC && S.hitrost(0) === 0 && S.hitrost(S.V_NIC) === 0 && S.hitrost(S.V_POLNO) === 1 && S.hitrost(90) === 1 && S.hitrost(-90) === 1 && S.hitrost(-(S.V_NIC + S.V_POLNO) / 2) === S.hitrost((S.V_NIC + S.V_POLNO) / 2), `${S.V_NIC} / ${S.V_POLNO} m/s`);
  check('prehod po hitrosti je zvezen in ne pada (brez skoka: korak 0,01 m/s spremeni delež za manj kot 0,005)', zvezno && raste && najv < 0.005, f2(najv * 1000) + ' tisočink');
  check('trenje pri majhni hitrosti kot v jedru, pri veliki in brez podane hitrosti polno po snovi', [JEKLO, BETON, GUME].every(sn => S.mu(c, sn, MU0, 0) === MU0 && S.mu(c, sn, MU0, S.V_NIC) === MU0 && S.mu(c, sn, MU0, -S.V_POLNO) === t[sn].mu && S.mu(c, sn, MU0, 60) === t[sn].mu && S.mu(c, sn, MU0) === t[sn].mu && S.mu(c, sn, MU0, (S.V_NIC + S.V_POLNO) / 2) > MU0 && S.mu(c, sn, MU0, (S.V_NIC + S.V_POLNO) / 2) < t[sn].mu)); }

// ---- Realistična (cv 6), speljevanje: avto stoji z nosom 10, 20 ali 30° v ograji, poln plin, brez volana (pregled #2171: prej je obstal)
for (const kot of [10, 20, 30]) {
  const p = speljevanje(brez.C, { sn: BETON, kot }), r = brezPlaz(() => [JEKLO, BETON, GUME].map(sn => brezZas(() => speljevanje(C, { sn, kot }))));
  // jeklo v klasični fiziki od Trki M4, vsaka ograja v obeh fizikah od K1862: prej je pod 30° avto ob betonu in gumah obstal, v novi fiziki povsod
  for (const phys of ['cs', 'nova']) { const q = phys === 'cs' ? p : speljevanje(brez.C, { sn: BETON, kot, phys }), z = [JEKLO, BETON, GUME].map(sn => speljevanje(C, { sn, kot, phys }));
    const vec = phys === 'cs' ? (kot > 10 ? 3 : 1.1) : { 10: 1.03, 20: 1.8, 30: 10 }[kot];
    check(`speljevanje, nos ${kot}° v ograji, ${phys}: jeklo, beton in gume avto poravnajo, zato odpelje prej kot po jedru (Trki M4, K1862)`, z.every(x => !x.nan && x.stik > 2 && x.pot[4] > q.pot[4] * vec && x.pot[10] > q.pot[10]), `pot po 4 s ${z.map(x => f1(x.pot[4])).join(' / ')} : ${f1(q.pot[4])} m, po 10 s ${z.map(x => f1(x.pot[10])).join(' / ')} : ${f1(q.pot[10])} m`); }
  check(`speljevanje, nos ${kot}° v ograji: samo trenje (brez zasuka pri jeklu in plazenju) po 10 s vsaj 95 % poti brez modula, ob ograji, brez NaN`,
    p.stik > 2 && p.pot[10] > 20 && r.every(x => !x.nan && x.stik > 2 && x.pot[10] >= 0.95 * p.pot[10] && x.pot[10] <= p.pot[10] + 0.5 && x.kmh[10] >= 0.9 * p.kmh[10] && x.pot[4] >= 0.9 * p.pot[4]),
    `po 10 s: brez ${f1(p.pot[10])} m, jeklo ${f1(r[0].pot[10])}, beton ${f1(r[1].pot[10])}, gume ${f1(r[2].pot[10])} m (${f1(r[2].kmh[10])} km/h)`); }
// strmo v ograjo plazenje ne spelje: avto kot prej obstane, voznik zapelje vzvratno (samodejnega sproščanja ni)
for (const phys of ['cs', 'nova']) { const v = (kot) => { const o = { sn: BETON, kot, kmh: 80, phys, s: 6 }, a = speljevanje(C, o), b = brezPlaz(() => speljevanje(C, o)); return [a.pot[6], b.pot[6]]; }, r = [60, 75, 90].map(v);
  check(`80 km/h, 60–90° v beton s polnim plinom, ${phys}: po 6 s stoji na istem mestu kot brez zasuka pri plazenju`, r.every(([a, b]) => Math.abs(a) < 3 && Math.abs(a - b) < 0.3), r.map(([a, b]) => `${f2(b)} -> ${f2(a)} m`).join(', ')); }
{ const p = speljevanje(brez.C, { sn: GUME, kot: 20, vzvratno: true }), g = speljevanje(C, { sn: GUME, kot: 20, vzvratno: true }), a = speljevanje(brez.C, { sn: GUME, kot: 20, dt: 1 / 60 }), b = speljevanje(C, { sn: GUME, kot: 20, dt: 1 / 60 });
  check('speljevanje vzvratno (zadek 20° v gumah): vsaj 95 % poti brez modula', p.pot[10] > 20 && g.pot[10] >= 0.95 * p.pot[10], `${f1(g.pot[10])} : ${f1(p.pot[10])} m`);
  // (jedro samo pri 60 korakih na sekundo iz tega položaja spelje drugače kot pri 120; zato primerjava z jedrom pri istem koraku)
  check('speljevanje pri 60 korakih na sekundo (nos 20° v gumah): vsaj 95 % poti brez modula pri istem koraku', a.pot[10] > 20 && b.pot[10] >= 0.95 * a.pot[10], `${f1(b.pot[10])} : ${f1(a.pot[10])} m`); }
// pri hitrosti (nad V_POLNO) ostane učinek snovi: tudi pri 60 km/h ograja zavira po snovi
{ const r = [JEKLO, BETON, GUME].map(sn => rav(C, sn, { kmh: 60 })), p = rav(brez.C, BETON, { kmh: 60 });
  check('60 km/h ob ograji: zavira bolj kot prej, beton bolj kot jeklo, gume bolj kot beton', p.v3 > r[0].v3 + 1 && r[0].v3 > r[1].v3 + 0.5 && r[1].v3 > r[2].v3 + 0.5, `po 3 s: prej ${f1(p.v3)}, jeklo ${f1(r[0].v3)}, beton ${f1(r[1].v3)}, gume ${f1(r[2].v3)} km/h`); }
// veliko polje: oddaljen tekmec se računa vsak k-ti korak (Race._lodPlan); stanje drsenja teče s časom, ki ga njegov korak pokrije
{ const d = daljni(C), k = d.koraki;
  check('oddaljen tekmec (veliko polje, redkejši korak): stanje drsenja raste s časom, ki ga korak pokrije', d.redki > 3 && k.length > 3 && k.some(x => x[1] > 1.5 / 120) && k.every(x => Math.abs(x[0] - x[1]) < 1e-9 || x[0] < x[1]) && k.filter(x => Math.abs(x[0] - x[1]) < 1e-9).length >= k.length - 1,
    `${d.avtov} avtov, ${k.length} korakov ob ograji, najdaljši ${f2(Math.max(...k.map(x => x[1])) * 120)} koraka igre`); }

// ---- Realistična (cv 6), ravnina: nos 3 s rahlo v ograjo brez plina, nato 2 s stran
const N = {}, P = {};
for (const sn of [JEKLO, BETON, GUME, BALE, LES]) { N[sn] = rav(C, sn); P[sn] = rav(brez.C, sn); }
{ const j = N[JEKLO], b = N[BETON], g = N[GUME], p = P[BETON];
  check('vsak poskus drsi ob ograji (vsaj 2 s dotika)', [j, b, g, p].every(r => r.stik > 2), `${f2(b.stik)} s`);
  check('ograja zavira bolj kot prej, beton bolj kot jeklo, gume bolj kot beton', p.v3 > j.v3 + 2 && j.v3 > b.v3 + 1 && b.v3 > g.v3 + 1, `po 3 s od 150 km/h: prej ${f1(p.v3)}, jeklo ${f1(j.v3)}, beton ${f1(b.v3)}, gume ${f1(g.v3)} km/h`);
  check('bale do zadnje števke kot gume, les kot jeklo (OCENA, OGRAJE_DATA.kot)', st(N[BALE]) === st(g) && st(N[LES]) === st(j));
  check('brez modula: med drsenjem vse snovi do zadnje števke enake (naslon kot prej; snov tam loči samo udarec, C2)', [JEKLO, GUME, BALE, LES].every(sn => P[sn].v1 === p.v1 && P[sn].v2 === p.v2 && P[sn].v3 === p.v3 && P[sn].stik === p.stik));
  const jz = brezZas(() => rav(C, JEKLO));
  check('prvi dotik: korak dotika do zadnje števke kot brez modula (brez skoka hitrosti; jeklo brez zasuka)', [[jz, JEKLO], [b, BETON], [g, GUME]].every(([r, sn]) => r.prvi && JSON.stringify(r.prvi) === JSON.stringify(P[sn].prvi)));
  check('zasuk ob jeklu ustaljenega drsenja ne spremeni: od 150 km/h po 1, 2 in 3 s na 1 km/h enako', Math.abs(j.v1 - jz.v1) < 1 && Math.abs(j.v2 - jz.v2) < 1 && Math.abs(j.v3 - jz.v3) < 1, `po 3 s ${f1(j.v3)} : ${f1(jz.v3)} km/h`);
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

// ---- jeklo avto poravna in spusti (Trki M4, odstopanje 4): vogal, ki se nasloni, mu ob prvem dotiku in pri speljevanju da ves zasuk
{ const w = 0.3, c = {}, prvi = [0, 1, 2, 3, 4, -1, 9].map(sn => S.zasuk(c, sn, 30, w)).join(); let pada = true, p = 1;
  for (let k = 0; k < 60; k++) { S.korak(c, true, 1 / 120); const z = S.zasuk(c, JEKLO, 30, w); if (z > p || z < w - 1e-12) pada = false; p = z; }
  check('zasuk: ob prvem dotiku jeklo in les ves, druge snovi in neznana delež jedra; v ustaljenem drsenju povsod delež jedra, pri speljevanju spet ves', prvi === '1,0.3,0.3,0.3,1,0.3,0.3' && pada && Math.abs(p - w) < 1e-12 && S.zasuk(c, JEKLO, S.V_NIC, w) === 1 && S.zasuk(c, JEKLO, -S.V_NIC, w) === 1);
  const poln = (phys) => ({ phys, ogrT: S.T_POLNO });
  check('plazenje: po T_POLNO s dotika pod V_NIC m/s ves zasuk ob vsaki snovi v obeh fizikah; ob prvem dotiku in od V_POLNO naprej delež jedra do zadnje števke', ['cs', 'nova'].every(f => [BETON, GUME, BALE, -1].concat(f === 'nova' ? [JEKLO, LES] : []).every(sn =>
    [0, S.V_NIC, -S.V_NIC].every(v => S.zasuk(poln(f), sn, v, w) === 1 && S.zasuk({ phys: f }, sn, v, w) === w) && [S.V_POLNO, -S.V_POLNO, 60].every(v => S.zasuk(poln(f), sn, v, w) === w))));
  let sk = 0; for (const f of ['cs', 'nova']) for (let v = 0; v < 14; v += 0.01) sk = Math.max(sk, Math.abs(S.zasuk(poln(f), BETON, v + 0.01, w) - S.zasuk(poln(f), BETON, v, w)));
  check('plazenje: prehod do V_POLNO je zvezen (korak 0,01 m/s spremeni delež za manj kot 0,002)', sk > 0 && sk < 0.002, f2(sk * 1000) + ' tisočink');
  const trci = (cv, sn, th, kmh) => { Math.random = SIM.seeded(20261223); C.setTest({ cv }); return trk(C, sn, th, kmh || 100, 1, 'rally'); };
  const K = [15, 20, 25], z = K.map(th => trci(6, JEKLO, th)), b = brezZas(() => K.map(th => trci(6, JEKLO, th)));
  const opis = (r) => (r.izh == null ? 'ostane ob njej' : `${f1(r.izh)}° po ${f2(r.stik)} s`);
  check('jeklo, 15–25° pri 100 km/h: avto ograjo zapusti v 0,6 s, stran od nje', z.every(r => r.izh > 0.3 && r.izh < 20 && r.stik < 0.6), z.map(opis).join(', ') + '; brez zasuka: ' + b.map(opis).join(', '));
  check('jeklo, 15–25° pri 100 km/h: ostane 45–85 % hitrosti, z ograjo brez dodane energije', z.every(r => r.ost >= 0.45 && r.ost <= 0.85 && r.eDod <= 1e-9), z.map(r => (r.ost * 100).toFixed(0) + ' %').join(', '));
  const nova = (fn) => { const Race = C.Race; C.Race = class extends Race { constructor(t, o) { super(t, Object.assign({}, o, { phys: 'nova' })); } }; try { return fn(); } finally { C.Race = Race; } };
  const vsi = () => [1, 2, 3, 4, 5].map(cv => st(trci(cv, JEKLO, 20))).join() + nova(() => st(trci(6, JEKLO, 20)));
  check('jeklo: drugi načini trkov in nova fizika do zadnje števke kot brez zasuka', vsi() === brezZas(vsi)); }

// ---- drugi načini trkov (cv 1–5): nič se ne spremeni, snov ograje ne vpliva
for (const cv of [1, 2, 3, 4, 5]) {
  const r = [JEKLO, BETON, GUME].map(sn => rav(C, sn, { cv })), p = rav(brez.C, BETON, { cv });
  const o = [JEKLO, BETON].map(sn => ovinek(C, { R: 60, sn, kaj: 'po ograji', cv })), po = ovinek(brez.C, { R: 60, sn: BETON, kaj: 'po ograji', cv });
  const isti = r.every(x => st(x) === st(p) && !x.imaStanje) && o.every(x => x.skupajS === po.skupajS && x.vMin === po.vMin && x.vOut === po.vOut && x.hit === po.hit && x.sk === po.sk);
  check(`način trkov ${cv}: vse snovi do zadnje števke enake in enake jedru brez modula, brez stanja drsenja`, isti && r[0].stik > 0); }

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
