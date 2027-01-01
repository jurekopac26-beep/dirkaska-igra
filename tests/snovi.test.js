// Odziv ograje po snovi (Trki C2, #1627): v načinu trkov »Realistična« se jeklo, beton in gume ob udarcu odzovejo različno
// (js/trki/snovi.js, jedro wallR); beton je mera in ostane do zadnje števke tak kot prej, naslon na ograjo, drugi načini trkov in stran
// brez js/trki/snovi.js prav tako. Številke meritev: node tools/trki/snovi.js. Vožnjo brez dotika varuje tests/brez-dotika.test.js.
//   node tests/snovi.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const SIM = require('./lib/sim.js');
const { trk } = require('../tools/trki/snovi.js');

const nalozi = (src) => new Function('module', 'exports', 'require', src + '\n;return { C: Core, S: typeof TRKI_SNOVI !== "undefined" ? TRKI_SNOVI : null };')({ exports: {} }, {}, require);
const { C, S } = nalozi(coreSource());
// ista stran brez js/trki/snovi.js (maketa-delov nalaga jedro brez novih modulov): jedro mora delati in dati povsod beton
const brez = (() => { const srcs = pageScripts(path.join(ROOT, 'index.html')), k = srcs.findIndex(s => /(^|\/)core\.js$/.test(s));
  return nalozi(srcs.slice(0, k + 1).filter(s => !/(^|\/)trki\/snovi\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n')); })();

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const en = (core, cv, sn, th, kmh, side) => { Math.random = SIM.seeded(20261223); core.setTest({ cv }); return trk(core, sn, th, kmh, side || 1, 'rally'); };
const st = (r) => JSON.stringify(r.stanje), f1 = (v) => (v == null ? '-' : v.toFixed(1));
const JEKLO = 0, BETON = 1, GUME = 2, BALE = 3, LES = 4;

// ---- modul: tabela, katera snov kot katera, beton je KC.wall sam
check('modul je naložen pred jedrom (index.html)', !!S && typeof S.odziv === 'function' && typeof S.skoda === 'function');
check('stran brez js/trki/snovi.js: jedro se naloži (varovalka typeof)', !!brez.C && brez.S === null);
{ const W = { v0: 1.5, e0: 0.36, e1: 0.05, eV: 4.5, eT: 0.5, mu: 0.35, arm: 0.55, armC: 0.5, eC: 0.2, face: 0.06, cr0: 0.03, cr1: 0.5 };
  check('tabela ima samo jeklo in gume (beton je mera brez vnosa)', JSON.stringify(Object.keys(S.tabela).sort()) === '["0","2"]');
  check('vrsta: jeklo 0, beton 1, gume 2, bale kot gume, les kot jeklo, neznano beton', [0, 1, 2, 3, 4, -1, 9, undefined].map(S.vrsta).join() === '0,1,2,2,0,1,1,1');
  check('beton in neznana snov: isti predmet KC.wall (nič kopij, nič novih številk)', S.odziv(BETON, W) === W && S.odziv(-1, W) === W && S.odziv(9, W) === W);
  const j = S.odziv(JEKLO, W), g = S.odziv(GUME, W);
  check('jeklo in gume: kopija, KC.wall ostane nedotaknjen', j !== W && g !== W && j !== g && JSON.stringify(W) === '{"v0":1.5,"e0":0.36,"e1":0.05,"eV":4.5,"eT":0.5,"mu":0.35,"arm":0.55,"armC":0.5,"eC":0.2,"face":0.06,"cr0":0.03,"cr1":0.5}');
  check('kopija menja samo e0, e1, eC, mu, face, cr1 (prag v0, eV, eT, arm, armC, cr0 so od jedra)', ['v0', 'eV', 'eT', 'arm', 'armC', 'cr0'].every(k => j[k] === W[k] && g[k] === W[k]) && Object.keys(j).sort().join() === Object.keys(W).sort().join());
  check('kopija se ne dela ob vsakem dotiku; nov KC.wall = nove kopije', S.odziv(JEKLO, W) === j && S.odziv(LES, W) === j && S.odziv(BALE, W) === g && S.odziv(JEKLO, Object.assign({}, W)) !== j);
  check('gume: odboj hitrega pravokotnega udarca 0,1–0,2 (FIA 8861-2000, FIA 3501-2017, SAE 983061)', S.tabela[2].e1 >= 0.1 && S.tabela[2].e1 <= 0.2, String(S.tabela[2].e1));
  check('odboj nikjer nad 1, trenje nad 0', [0, 2].every(k => { const t = S.tabela[k]; return t.e0 > 0 && t.e0 < 1 && t.e1 > 0 && t.e1 < 1 && t.mu > 0 && t.face > 0 && t.cr1 > 0; }));
  check('škoda: beton 1, gume < jeklo < 1, bale kot gume, les kot jeklo', S.skoda(BETON) === 1 && S.skoda(9) === 1 && S.skoda(GUME) < S.skoda(JEKLO) && S.skoda(JEKLO) < 1 && S.skoda(BALE) === S.skoda(GUME) && S.skoda(LES) === S.skoda(JEKLO)); }

// ---- Realistična (cv 6): tri snovi, trije koti
const R = {};
for (const th of [15, 45, 90]) for (const sn of [JEKLO, BETON, GUME, BALE, LES]) R[th + ':' + sn] = en(C, 6, sn, th, 100);
{ const zadel = Object.values(R).every(r => !r.miss && r.hit > 1.5);
  check('vsak poskus zadene ograjo nad pragom udarca', zadel);
  for (const th of [15, 45, 90]) { const j = R[th + ':0'], b = R[th + ':1'], g = R[th + ':2'];
    check(`${th}°: jeklo, beton in gume dajo tri različne izide`, st(j) !== st(b) && st(g) !== st(b) && st(j) !== st(g), `v 1 s po udarcu: beton ${f1(b.v1)}, jeklo ${f1(j.v1)}, gume ${f1(g.v1)} km/h`);
    check(`${th}°: bale do zadnje števke kot gume, les kot jeklo (OCENA, OGRAJE_DATA.kot)`, st(R[th + ':3']) === st(g) && st(R[th + ':4']) === st(j));
    check(`${th}°: škoda beton > jeklo > gume`, b.sk > j.sk && j.sk > g.sk, `${f1(b.sk)} / ${f1(j.sk)} / ${f1(g.sk)} %`);
    check(`${th}°: ograja ne doda energije`, [j, b, g].every(r => r.eDod <= 1e-9), [j, b, g].map(r => r.eDod.toExponential(1)).join(' ')); }
  const g90 = R['90:2'], b90 = R['90:1'], j90 = R['90:0'];
  check('90°: od gum se avto odbije z 10–20 % hitrosti (vir: odboj 0,1–0,2), od betona z manj', g90.ost >= 0.10 && g90.ost <= 0.20 && b90.ost < g90.ost && j90.ost > b90.ost && j90.ost < g90.ost, `beton ${(b90.ost * 100).toFixed(0)}, jeklo ${(j90.ost * 100).toFixed(0)}, gume ${(g90.ost * 100).toFixed(0)} %`);
  // naravnost v ograjo po virih (docs/trki-realizem.md): odbojna hitrost 3–7 km/h pri 50 in 3–10 km/h pri 100 km/h, pri 12 km/h odboj 0,15–0,35 (K1628; K1589 je pri vseh hitrostih padel pod to);
  // meri se 1 s po udarcu, zato spodaj 0,2 km/h manj: toliko do takrat vzame kotaljenje
  const cel = [[JEKLO, 12], [BETON, 12], [JEKLO, 50], [BETON, 50], [JEKLO, 100], [BETON, 100]].map(([sn, kmh]) => ({ kmh, v: en(C, 6, sn, 90, kmh).ost * kmh }));
  check('90°: odbojna hitrost po virih pri 12, 50 in 100 km/h', cel.every(x => x.kmh === 12 ? x.v >= 0.15 * 12 && x.v <= 0.35 * 12 : x.v >= 2.8 && x.v <= (x.kmh === 50 ? 7 : 10)), cel.map(x => x.v.toFixed(1)).join(' / ') + ' km/h (jeklo / beton)');
  check('15°: beton avto spusti naprej najhitreje, gume ga najbolj ustavijo', R['15:1'].v1 > R['15:0'].v1 && R['15:0'].v1 > R['15:2'].v1, `${f1(R['15:1'].v1)} / ${f1(R['15:0'].v1)} / ${f1(R['15:2'].v1)} km/h`);
  check('45°: v gumah avto obtiči (pod 5 km/h sekundo po udarcu)', R['45:2'].v1 < 5, f1(R['45:2'].v1) + ' km/h'); }
{ const j20 = en(C, 6, JEKLO, 20, 100), j25 = en(C, 6, JEKLO, 25, 100), b20 = en(C, 6, BETON, 20, 100), b25 = en(C, 6, BETON, 25, 100);
  check('jeklo 20–25° pri 100 km/h: ostane 45–75 % hitrosti (OCENA 45–70 %), manj kot ob betonu', [j20, j25].every(r => r.v1 / r.v0 >= 0.45 && r.v1 / r.v0 <= 0.75) && j20.v1 < b20.v1 && j25.v1 < b25.v1,
    `jeklo ${(j20.v1 / j20.v0 * 100).toFixed(0)} in ${(j25.v1 / j25.v0 * 100).toFixed(0)} %, beton ${(b20.v1 / b20.v0 * 100).toFixed(0)} in ${(b25.v1 / b25.v0 * 100).toFixed(0)} %`); }

// ---- beton je stara pot: stran brez modula da za vsako snov isto, in to je enako betonu z modulom
for (const th of [15, 45, 90]) { const b = st(R[th + ':1']), stari = [JEKLO, BETON, GUME].map(sn => st(en(brez.C, 6, sn, th, 100)));
  check(`${th}°: beton do zadnje števke kot jedro brez modula (vse snovi tam enake)`, stari.every(s => s === b)); }
{ const neznana = st(en(C, 6, 9, 45, 100)), brezPodatka = st(en(C, 6, -1, 45, 100));
  check('neznana snov in »ni ograje« (-1): beton', neznana === st(R['45:1']) && brezPodatka === st(R['45:1'])); }

// ---- uvoz v bokse in izvoz iz njih: kjer ograjo odmakne pas ob progi (wallCollide: Track.pitLead) ali boksi (Track.pitAt), je zid boksov, torej beton
{ const slabe = []; let prog = 0, mest = 0;
  for (const d of C.TRACKS) { if (!d.pit || d.test || d.pending) continue;
    const T = new C.Track(d), desno = d.pit[0] > 0, W = desno ? T.br : T.bl; let n = 0;
    for (let i = 0; i < T.N; i++) { const s = i * T.ds, u = T.pitLead(s), p = u > 0 ? null : T.pitAt(s), rob = u > 0 ? T.w + 0.7 + 7 * u : p ? p.lout : 0;
      if (rob <= W[i]) continue; n++;
      if (T.snov({ k: -1, a: i, t: 0 }, desno ? 1 : -1) !== BETON) { slabe.push(d.id + ' ' + i); } }
    if (n) { prog++; mest += n; } }
  check('uvoz in izvoz iz boksov ter boksi: odmaknjena ograja je povsod beton', prog > 0 && !slabe.length, slabe.slice(0, 5).join(', ') || `${prog} prog, ${mest} vzorcev`); }

// ---- leva in desna ograja enako
for (const sn of [JEKLO, GUME]) { const d = R['45:' + sn], l = en(C, 6, sn, 45, 100, -1);
  const blizu = Math.abs(d.v1 - l.v1) < 0.05 && Math.abs(d.sk - l.sk) < 0.01 && Math.abs(d.zas - l.zas) < 0.1 && Math.abs(d.hit - l.hit) < 1e-6;
  check(`${sn === JEKLO ? 'jeklo' : 'gume'}: leva ograja zrcalno kot desna`, blizu, `v1 ${d.v1.toFixed(3)} / ${l.v1.toFixed(3)}, zasuk ${d.zas.toFixed(2)} / ${l.zas.toFixed(2)}`); }

// ---- naslon (pod pragom udarca): js/trki/snovi.js ga ne pozna; snov tam loči samo trenje drsenja (Trki C4, js/trki/drsenje.js,
// tests/drsenje.test.js), zato tu jedro brez tega modula
{ const srcs = pageScripts(path.join(ROOT, 'index.html')), k = srcs.findIndex(s => /(^|\/)core\.js$/.test(s));
  const D = nalozi(srcs.slice(0, k + 1).filter(s => !/(^|\/)trki\/drsenje\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n'));
  const n = [JEKLO, BETON, GUME].map(sn => en(D.C, 6, sn, 2, 30)), z = [JEKLO, BETON, GUME].map(sn => en(C, 6, sn, 2, 30));
  check('naslon na ograjo pod pragom udarca (brez modula drsenja): vse snovi do zadnje števke enake', !n[1].miss && n[1].hit < 1.5 && st(n[0]) === st(n[1]) && st(n[2]) === st(n[1]), `udarec ${n[1].hit.toFixed(2)} m/s`);
  check('naslon z modulom drsenja: isti prvi dotik (udarec do zadnje števke enak), snovi se ločijo šele s trenjem', z.every(r => !r.miss && r.hit === n[1].hit) && st(z[0]) !== st(z[1]) && st(z[2]) !== st(z[1])); }

// ---- drugi načini trkov ne poznajo snovi
for (const cv of [1, 2, 3, 4, 5]) { const r = [15, 90].map(th => [JEKLO, BETON, GUME].map(sn => st(en(C, cv, sn, th, 100))));
  const isti = r.every(x => x[0] === x[1] && x[2] === x[1]), kotBrez = [15, 90].every((th, i) => st(en(brez.C, cv, BETON, th, 100)) === r[i][1]);
  check(`način trkov ${cv}: vse snovi do zadnje števke enake in enake jedru brez modula`, isti && kotBrez); }

// ---- odprta proga (def.unfenced, K1862): rob drži črta def.rock, dva zapisa na ploščo, v decimetrih od sredine ceste. Kjer ta črta stoji na
// narisani ograji (ozki del ovala: 4,5 m), je to ograja in odgovori s svojo snovjo, do zadnje števke kot na ograjeni progi; skala dlje zunaj je beton
{ const od = (dm, tanka) => ({ unfenced: tanka ? [11.5, 0.3, 1] : [10, 0.3], rock: [1, -1].map(sd => [sd, 100, new Array(500).fill(dm)]) });
  const unf = (core, cv, sn, th, dm, tanka, side) => { Math.random = SIM.seeded(20261223); core.setTest({ cv }); return trk(core, sn, th, 100, side || 1, 'rally', od(dm, tanka)); };
  for (const sn of [JEKLO, BETON, GUME]) { const o = [15, 45, 90].map(th => [unf(C, 6, sn, th, 45, true), unf(C, 6, sn, th, 45, false), R[th + ':' + sn]]);
    check(`odprta proga, ${['jeklo', 'beton', 'gume'][sn]} na črti ograje: do zadnje števke kot ograjena (tanka in debela črta)`, o.every(([a, b, z]) => !a.miss && !z.miss && st(a) === st(z) && st(b) === st(z)),
      o.map(([a, , z]) => `${f1(a.v1)} / ${f1(z.v1)} km/h`).join(', ')); }
  const L = [JEKLO, GUME, BETON].map(sn => unf(C, 6, sn, 45, 45, true, -1)), D = [JEKLO, GUME, BETON].map(sn => unf(C, 6, sn, 45, 45, true, 1));
  check('odprta proga: leva stran kot desna, snovi se ločijo', L.every((l, i) => Math.abs(l.v1 - D[i].v1) < 0.05 && Math.abs(l.sk - D[i].sk) < 0.01) && L[0].sk < L[2].sk && L[1].sk < L[0].sk, L.map(l => l.sk.toFixed(2)).join(' / '));
  const s = [15, 45, 90].map(th => [JEKLO, BETON, GUME].map(sn => unf(C, 6, sn, th, 75, true)));
  check('odprta proga: skala 3 m za ograjo je beton, ne glede na snov ograje pred njo', s.every(x => !x[1].miss && st(x[0]) === st(x[1]) && st(x[2]) === st(x[1])));
  const e = [15, 90].map(th => [JEKLO, BETON, GUME].map(sn => st(unf(C, 1, sn, th, 45, true))));
  check('odprta proga, način trkov 1: vse snovi do zadnje števke enake', e.every(x => x[0] === x[1] && x[2] === x[1])); }

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
