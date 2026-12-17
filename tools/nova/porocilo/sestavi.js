#!/usr/bin/env node
// Assembles docs/nova-v1/porocilo.md from predloga.md (same folder). Every measured number comes from
// docs/nova-v1/primerjava.json (or from the game's own data, read live): none is typed by hand.
//   <!--T:mode arg-->   the table helper's output (tabele.js mode arg)
//   <!--P:heading-->    a section of docs/nova-v1/primerjava.md (its body after the "## heading" line, up to the next "## ")
//   {{expr}}            a JS expression with the helpers below
const fs = require('fs'), { execFileSync } = require('child_process');
const ROOT = require('path').resolve(__dirname, '..', '..', '..'), HERE = __dirname;
process.chdir(ROOT);
const j = require(ROOT + '/docs/nova-v1/primerjava.json');
// the third state of the races: "brez" = the new model with the rivals still on the old profile (b285196, before Race._prof's own
// profile), compared with the same "prej" (docs/nova-v1/brez-profila/primerjava.json); its "prej" rows must be the very same
let JBc = null;
const JB = () => { if (JBc) return JBc; const b = require(ROOT + '/docs/nova-v1/brez-profila/primerjava.json'), s = (o) => JSON.stringify(o.dirkePovzetek.filter(x => x.razlicica === 'prej'));
  if (s(b) !== s(j)) throw new Error('brez-profila: dirke prej niso enake kot v primerjava.json'); return (JBc = b); };
// the fourth state: "brezIgr" = the branch before the player's own profile (d1ceff4: the rivals on their own profile, the player's
// aids on the race's; docs/nova-v1/brez-profila-igralca/primerjava.json, exported from surovo/*-d1ceff4), with the same "prej"
let JIc = null;
const JI = () => { if (JIc) return JIc; const b = require(ROOT + '/docs/nova-v1/brez-profila-igralca/primerjava.json'), s = (o) => JSON.stringify(o.dirkePovzetek.filter(x => x.razlicica === 'prej'));
  if (s(b) !== s(j)) throw new Error('brez-profila-igralca: dirke prej niso enake kot v primerjava.json'); return (JIc = b); };
const DJ = (w) => w === 'brez' ? JB() : w === 'brezIgr' ? JI() : j, DW = (w) => w === 'brez' || w === 'brezIgr' ? 'potem' : w;
const PMD = fs.readFileSync(ROOT + '/docs/nova-v1/primerjava.md', 'utf8').split('\n');
const X = require(ROOT + '/tools/nova/v1-meritve.js'), C = X.C;
const SIX = ['pico', 'kaze', 'vortex', 'tiger', 'formula', 'titan'];
const G = X.G || 9.81;

const f = (x, d = 2) => x == null || Number.isNaN(x) ? '—' : typeof x === 'boolean' ? (x ? 'da' : 'ne') : typeof x === 'string' ? x : x.toFixed(d).replace('.', ',').replace(/^-/, '−');
const sg = (x, d = 2) => x == null ? '—' : (x > 0 ? '+' : '') + f(x, d);
const need = (r, what) => { if (r == null) throw new Error('ni podatka: ' + what); return r; };
const rng = (xs, d) => { const a = Math.min(...xs), b = Math.max(...xs); return a < 0 ? f(a, d) + ' do ' + f(b, d) : f(a, d) + '–' + f(b, d); };
// measurements (meritve): one car, one key
const M = (v, k) => need(j.meritve.find(m => m.vozilo === v && m.kljuc === k), v + ' ' + k);
const val = (v, k, fld) => { const x = M(v, k)[fld]; if (x === undefined) throw new Error('ni polja ' + fld + ' pri ' + v + ' ' + k); return x; };
const V = (v, k, fld = 'potem', d = 2) => f(val(v, k, fld), d);
const PP = (v, k, d = 2) => V(v, k, 'prej', d) + ' → ' + V(v, k, 'potem', d);
const PC = (v, k) => sg(need(M(v, k).razlikaPct, v + ' ' + k + ' %'), 1) + ' %';
const R = (k, fld = 'potem', d = 2, cars = SIX) => rng(cars.map(v => val(v, k, fld)), d);
const N = (v, k, fld = 'potem') => val(v, k, fld);   // the raw number (for arithmetic in the text)
// laps (krogiPovzetek): vz the start of the drive's label ('profil igre', 'najboljši čist profil', ... + motnja)
const KR = (v, p, vz, drv = 'avtopilot') => need(j.krogiPovzetek.find(k => k.voznik === drv && k.proga === p && k.vozilo === v && k.vozba.startsWith(vz) && (/motnja/.test(vz) || !/motnja/.test(k.vozba))), [v, p, vz, drv].join(' '));
const K = (v, p, vz, fld = 'povprecje', d = 3, w = 'potem', drv) => f(need(KR(v, p, vz, drv)[w], w)[fld], d);
const KP = (v, p, vz, drv) => sg(KR(v, p, vz, drv).razlikaPovprecjePct, 1) + ' %';
const KRng = (vz, fld = 'razlikaPovprecjePct', d = 1, drv = 'avtopilot', cars = SIX) => rng([].concat(...['jezero', 'toskana'].map(p => cars.map(v => KR(v, p, vz, drv)[fld]))), d);
// races (dirkePovzetek)
const DI = (v, p, va, w = 'potem') => need(DJ(w).dirkePovzetek.find(x => x.razlicica === DW(w) && x.vozilo === v && x.proga === p && x.varianta === va), [v, p, va, w].join(' '));
const D = (v, p, va, fld, w = 'potem', d = 2) => f(DI(v, p, va, w)[fld], d);
const DP = (v, p, va, w = 'potem') => sg(DI(v, p, va, w).razlikaIgralecAiPct, 1) + ' %';
const DRng = (va, fld = 'razlikaIgralecAiPct', w = 'potem', d = 1, cars = SIX) => rng([].concat(...['jezero', 'toskana'].map(p => cars.map(v => DI(v, p, va, w)[fld]))), d);
const DSum = (va, fld, w = 'potem', cars = SIX) => [].concat(...['jezero', 'toskana'].map(p => cars.map(v => DI(v, p, va, w)[fld]))).reduce((a, b) => a + b, 0);
const DAll = (va, w = 'potem', cars = SIX) => [].concat(...['jezero', 'toskana'].map(p => cars.map(v => DI(v, p, va, w))));
// a sum over the 12 races of a version in the three states: prej → brez → potem
const S3 = (va, fld, d = 0) => ['prej', 'brez', 'potem'].map(w => f(DSum(va, fld, w), d)).join(' → ');
// a count with the Slovenian noun form (0 zavrtenj, 1 zavrtenje, 2 zavrtenji, 3 zavrtenja)
const ZAV = (n) => f(n, 0) + ' ' + (n % 100 === 1 ? 'zavrtenje' : n % 100 === 2 ? 'zavrtenji' : n % 100 === 3 || n % 100 === 4 ? 'zavrtenja' : 'zavrtenj');
// the same in four states: prej → brez → brezIgr (before the player's own profile) → potem
const S4 = (va, fld, d = 0) => ['prej', 'brez', 'brezIgr', 'potem'].map(w => f(DSum(va, fld, w), d)).join(' → ');
// the races where the rivals' order by difficulty holds (lahka slower than osnova, osnova slower than tezka: their flying laps)
const TEZ = (w = 'potem') => { const L = DAll('lahka', w), T = DAll('tezka', w); return DAll('osnova', w).filter((x, i) => L[i].aiLetece > x.aiLetece && x.aiLetece > T[i].aiLetece).length; };
// the rivals' skill (their share of the profile) over all races of a version
const SKR = (va = 'osnova', w = 'potem', d = 2) => rng(DJ(w).dirke.filter(x => x.razlicica === DW(w) && x.varianta === va && !x.igralec && x.spretnost != null).map(x => x.spretnost), d);
const GUM = (va = 'osnova', w = 'potem', d = 2) => { const r = DJ(w).dirke.filter(x => x.razlicica === DW(w) && x.varianta === va && !x.igralec && x.gumicaMin != null); return f(Math.min(...r.map(x => x.gumicaMin)), d) + '–' + f(Math.max(...r.map(x => x.gumicaMax)), d); };
// lap summaries: a range of a field of prej/potem over the six cars and both tracks
const KN = (vz, w = 'potem', fld = 'odklon', d = 3, drv = 'avtopilot', cars = SIX) => rng([].concat(...['jezero', 'toskana'].map(p => cars.map(v => KR(v, p, vz, drv)[w][fld]))), d);
const KC = (vz, w = 'potem', drv = 'avtopilot', cars = SIX) => [].concat(...['jezero', 'toskana'].map(p => cars.map(v => KR(v, p, vz, drv)[w].cistLeteci))).filter(Boolean).length;
// drift (drsenjePovzetek): sl 'obicajen' | 'drsec', st 'nizka' | 'srednja' | 'visoka'
const DRr = (v, sl, st) => need(j.drsenjePovzetek.find(x => x.vozilo === v && x.slog === sl && x.stopnja === st), [v, sl, st].join(' '));
const DR = (v, sl, st, fld, w = 'potem', d = 1) => f(need(DRr(v, sl, st)[w], w)[fld], d);
const DR3 = (v, sl, fld, w = 'potem', d = 1) => ['nizka', 'srednja', 'visoka'].map(st => DR(v, sl, st, fld, w, d)).join(' / ');
const DRR = (sl, st, fld, w = 'potem', d = 1, cars = SIX) => rng(cars.map(v => DRr(v, sl, st)[w][fld]), d);
// surfaces (podlage)
const POr = (v, pom, pod) => need(j.podlage.find(x => x.vozilo === v && x.pomoc === pom && x.podlaga === pod), [v, pom, pod].join(' '));
const PO = (v, pom, pod, fld, d = 2) => f(POr(v, pom, pod)[fld], d);
const POR = (pom, pod, fld, d = 2, cars = SIX) => rng(cars.map(v => POr(v, pom, pod)[fld]), d);
// fleet
const FLn = () => j.flota.length;
const FLR = (fld, w = 'potem', d = 2) => rng(j.flota.filter(x => x[w + fld] != null).map(x => x[w + fld]), d);
const FLE = () => j.flota.filter(x => x.napaka).length;
// the game's own data, read live: the car (MODELS), its grip number (ARC), the class numbers the new model gives it (Car.nv1.c)
const MOD = (v) => need(C.MODELS.find(m => m.id === v), 'model ' + v);
const CLc = {};
const CL = (v) => { if (CLc[v]) return CLc[v]; const c = X.mkCar(v, { assist: 2 }); X.step(c, X.ALL(0), {}); return (CLc[v] = need(c.nv1 && c.nv1.c, 'nv1.c ' + v)); };
const KEY = { road: 'cestni', sport: 'športni', semi: 'cestni s polslick gumami', gt: 'GT (slick)', formula: 'formula (slick + podtlak)', classic: 'klasika', offroad: 'terenski', truck: 'tovornjak' };
// the AI's profile: Race._prof asks for CSK.aiLatA x ARC amax / 1.8 across (before the rival's own skill); over the new car's peak at 100 km/h
const PRg = (v) => C.CSK.aiLatA * (C.ARC[v] || C.ARC.kaze).amax / 1.8 / G;
const PR = (v, d = 2) => f(PRg(v) / val(v, 'bocni100', 'potem'), d);
const PRR = (d = 2, cars = SIX) => rng(cars.map(v => PRg(v) / val(v, 'bocni100', 'potem')), d);
// the floor a nominal power puts under a time from v1 to v2 km/h with no drag at all (a calculation, not a measurement): m (v2^2 - v1^2) / 2P
const TB = (v, a, b, k = 1, d = 2) => { const m = MOD(v); return f(m.mass * ((b / 3.6) ** 2 - (a / 3.6) ** 2) / (2 * k * m.kw * 1000), d); };
// 0-100 km/h floor of an AWD car: the tyres' grip along (mu kx g) until the power per kg takes over (a calculation)
const T100 = (v, k = 1, d = 2) => { const c = CL(v), m = MOD(v), a = c.mu * c.kx * G, p = k * m.kw * 1000 / m.mass, V0 = 100 / 3.6, vs = Math.min(V0, p / a);
  return f(vs / a + (V0 * V0 - vs * vs) / (2 * p), d); };
const AT = (v, d = 1) => { const c = CL(v); return f(c.mu * c.kx * G, d); };

// the raw files (docs/nova-v1/surovo/<name>.json.gz), read as they are
const zlib = require('zlib');
const RAWc = {};
const RAW = (n) => RAWc[n] || (RAWc[n] = JSON.parse(zlib.gunzipSync(fs.readFileSync(ROOT + '/docs/nova-v1/surovo/' + n + '.json.gz')).toString('utf8')));
// the rivals' runs (tools/nova/v1-tekmeci.js; surovo/tekmeci-<n>.json.gz): veja (this branch), brez (b285196), brezVar (this branch with
// the edit "brez": Race._prof's block off), main (38626f2). TS a version's damage and knocks, TPZ a check of tests/nova.test.js over
// the seeds, TKR the lap check, PF a group of the profile's shares (g: novi | stariPolje | stariSplosni | stariPoljeNaNovem | ...;
// s: vsi | polje | brezPolja; k: b60 | b100 | b160 | z100 | ...)
const TK = (n) => RAW('tekmeci-' + n);
const TS = (n, va = 'osnova') => need(need(TK(n).povzetek.dirke, 'dirke ' + n)[va], 'tekmeci ' + n + ' ' + va);
const TPZ = (n, p, fz, va = '-') => need(need(TK(n).povzetek.preizkus, 'preizkus ' + n).find(x => x.proga === p && x.fizika === fz && x.varianta === va), ['preizkus', n, p, fz, va].join(' '));
const TKR = (n, fz, va = '-') => need(need(TK(n).povzetek.krog, 'krog ' + n).find(x => x.fizika === fz && x.varianta === va), ['krog', n, fz, va].join(' '));
const PF = (g, s, k) => need(need(need(need(TK('veja').povzetek.profil, 'profil').skupine[g], 'skupina ' + g)[s], g + ' ' + s)[k], [g, s, k].join(' '));
// a share's line: mean (min id – max id)
const PFL = (g, s, k, d = 3) => { const x = PF(g, s, k); return f(x.povp, d) + ' (' + f(x.min, d) + ' ' + x.minId + ' – ' + f(x.max, d) + ' ' + x.maxId + ')'; };
// one model's row of the profile part (v1-tekmeci, vrstice.profil)
const PV = (id) => need(TK('veja').vrstice.profil.find(x => x.id === id), 'profil ' + id);
// the rivals of the measured races (the AI rows of primerjava.json "dirke"), by model: in whose races they drive, how many per race, the
// profile they had (a race without a field: the race's general one; a field or one-make race: the model's own) and have now (nv1Prof),
// against the model's limit at 100 km/h (the old and the new model) and the shares of it (v1-tekmeci, part "profil")
const TEK = () => { const A = j.dirke.filter(x => x.razlicica === 'potem' && !x.igralec), mods = [], by = {};
  for (const x of A) { if (!mods.includes(x.model)) mods.push(x.model); const b = by[x.model] = by[x.model] || { pl: new Set(), kind: new Set(), per: new Set() }; b.pl.add(x.vozilo);
    const pm = need(C.MODELS.find(m => m.id === x.vozilo), 'model ' + x.vozilo); b.kind.add(pm.oneMake ? 'en model' : pm.field ? 'polje' : 'splošni'); }
  for (const m of mods) for (const v of by[m].pl) for (const p of ['jezero', 'toskana']) for (const va of ['osnova']) by[m].per.add(A.filter(x => x.model === m && x.vozilo === v && x.proga === p && x.varianta === va).length);
  return ['| tekmec | v dirkah z (na dirko) | dosedanji profil | ovinki, osnova profila (g): prej → potem | meja pri 100 km/h (g): dosedanji / novi model | delež meje pri 100 km/h: prej / brez / potem | zavore, profil (g): prej → potem | delež zaustavitve 100–0: prej / brez / potem |',
    '|---|---|---|---|---|---|---|---|'].concat(mods.map(m => { const b = by[m]; if (b.kind.size !== 1 || b.per.size !== 1) throw new Error('tekmec ' + m + ': ' + [...b.kind] + ' / ' + [...b.per]);
    const kind = [...b.kind][0], o = kind === 'splošni' ? 'stariSplosni' : 'stariPolje', x = PV(m), P = x.profili, d = x.delez;
    return '| ' + m + ' | ' + [...b.pl].join(', ') + ' (' + [...b.per][0] + ') | ' + kind + ' | ' + f(P[o].lat / G) + ' → ' + f(P.novi.lat / G) + ' | ' + f(x.starModel.b100) + ' / ' + f(x.novModel.b100) + ' | ' +
      [d[o].b100, d[o + 'NaNovem'].b100, d.novi.b100].map(y => f(y)).join(' / ') + ' | ' + f(P[o].br / G) + ' → ' + f(P.novi.br / G) + ' | ' + [d[o].z100, d[o + 'NaNovem'].z100, d.novi.z100].map(y => f(y)).join(' / ') + ' |'; })).join('\n'); };
// the three states of the races (prej = main, brez = the branch before Race._prof's own profile, potem = the branch)
const W3 = ['prej', 'brez', 'potem'], VARS = ['osnova', 'lahka', 'tezka', 'spredaj', 'tipke', 'cistIgralec', 'cistIgralecSpredaj', 'profilVseh'];
const TRK = (p) => p === 'jezero' ? 'Jezero' : 'Toskana';
// the variants: the gap player/AI (its range over the 12 races) and the AI's counters summed over them, prej → brez → potem
const V3T = () => ['| različica | razlika igralec/AI (%): prej; brez; potem | stiki z zidom | trki med avti | s zunaj | zavrtenja | odstopi | reševanja | tekmeci v cilju (od) |', '|---|---|---|---|---|---|---|---|---|']
  .concat(VARS.map(va => '| ' + va + ' | ' + W3.map(w => DRng(va, 'razlikaIgralecAiPct', w)).join('; ') + ' | ' + ['aiZid', 'aiTrkiAvti', 'aiIzven4s', 'aiZavrtel', 'aiOdstopi', 'aiResitve', 'aiKoncalo'].map(fl => S3(va, fl)).join(' | ') +
    ' (' + W3.map(w => DSum(va, 'tekmecev', w)).filter((x, i, a) => a.indexOf(x) === i).map(x => f(x, 0)).join(' / ') + ') |')).join('\n');
// one variant per car and track: the player's and the AI's mean flying laps, the gap, the player's place, the AI at the finish
const D3T = (va = 'osnova') => ['| vozilo | proga | igralec / AI (s): prej | brez | potem | razlika igralec/AI: prej → brez → potem | mesto igralca | tekmeci v cilju |', '|---|---|---|---|---|---|---|---|']
  .concat([].concat(...['jezero', 'toskana'].map(p => SIX.map(v => { const X3 = W3.map(w => DI(v, p, va, w));
    return '| ' + v + ' | ' + TRK(p) + ' | ' + X3.map(x => f(x.igralecLetece) + ' / ' + f(x.aiLetece)).join(' | ') + ' | ' + X3.map(x => sg(x.razlikaIgralecAiPct, 1) + ' %').join(' → ') + ' | ' +
      X3.map(x => f(x.igralecMesto, 0)).join(' → ') + ' | ' + X3.map(x => f(x.aiKoncalo, 0) + '/' + f(x.tekmecev, 0)).join(' → ') + ' |'; })))).join('\n');
// the rivals' damage and the contacts (v1-tekmeci, parts skoda and dotiki; prej = main, brez = b285196, potem = the branch), one variant
const SK3 = (va = 'osnova') => { const X3 = [['prej', 'main'], ['brez', 'brez'], ['potem', 'veja']].map(([w, n]) => TS(n, va));
  const row = (lab, fn) => '| ' + lab + ' | ' + X3.map(fn).join(' | ') + ' |', A = (o) => f(o.AI) + ' / ' + f(o.zid);
  return ['| ' + va + ' (12 dirk) | prej | brez | potem |', '|---|---|---|---|',
    row('tekmeci: škoda, povprečje na tekmeca (%)', x => f(x.skoda.tekmeci.povprecjePct)),
    row('tekmeci: od tega od igralca / drugih tekmecev / zidu (%)', x => f(x.skoda.tekmeci.pripisPct.igralec) + ' / ' + A(x.skoda.tekmeci.pripisPct)),
    row('tekmeci: največ na enem tekmecu (%); nad 10 %', x => f(x.skoda.tekmeci.najvecPct, 0) + '; ' + f(x.skoda.tekmeci.nad10, 0) + ' od ' + f(x.skoda.tekmeci.n, 0)),
    row('igralec: škoda, povprečje na dirko (%)', x => f(x.skoda.igralec.povprecjePct)),
    row('igralec: od tega od tekmecev / zidu (%)', x => A(x.skoda.igralec.pripisPct)),
    row('dotiki: dogodki pri tekmecih (stik dveh tekmecev je dogodek pri obeh); v 1. krogu', x => f(x.dotiki.n, 0) + '; ' + f(x.dotiki.krog1, 0))].join('\n'); };
// the test pack of tests/nova.test.js (pack(): 12 rivals, 150 s) on both tracks: seed 0 is the test itself
const PZROWS = [['main', 'nova', '-', 'prej (main), nova fizika'], ['veja', 'nova', 'brez', 'brez (veja, lasten profil izklopljen), nova'], ['veja', 'nova', 'brezIgr', 'veja pred lastnim profilom igralca (različica brezIgr), nova'], ['veja', 'nova', '-', 'potem (veja), nova'], ['veja', 'cs', '-', 'veja, klasična'], ['main', 'cs', '-', 'main, klasična']];
const PZT = () => ['| proga | stanje | dotiki, seme 0 (test) | meja, seme 0 | dotiki, semena 1–6 | povprečje 0–6 | v meji | robnik tekmecev (%) | zdrsi nad 40° (največ) | vsi se premikajo | tekmeci na lastnem profilu |', '|---|---|---:|---:|---|---:|---|---:|---:|---|---|']
  .concat([].concat(...['spa', 'bathurst'].map(p => PZROWS.map(([n, fz, va, lab]) => { const x = TPZ(n, p, fz, va), d = x.dotiki.split(' '), m = x.meja ? x.meja.split(' ') : null, z = x.zdrsi.split(' ').map(Number), sm = x.semena.split(' ');
    if (sm[0] !== '0') throw new Error('preizkus brez semena 0: ' + [n, p, fz, va]);
    return '| ' + (p === 'spa' ? 'Spa' : 'Bathurst') + ' | ' + lab + ' | ' + d[0] + ' | ' + (m ? m[0].replace('.', ',') : '—') + ' | ' + d.slice(1).join(' ') + ' | ' + f(x.povp, 1) + ' | ' + (x.vMeji || '—') + ' | ' +
      f(x.robnikPct, 1) + ' | ' + f(Math.max(...z), 0) + ' | ' + (x.vsiPremika ? 'da' : 'ne') + ' | ' + x.lastniProfili.split(' ').filter((y, i, a) => a.indexOf(y) === i).join(', ') + ' |'; })))).join('\n');
// the lap of tests/nova.test.js (lap(): Bathurst alone, the 2nd lap; within 4 % of cs)
const KRT = () => ['| stanje | 1. krog (s) | 2. krog (s) | stiki z zidom | s zunaj (2. krog) | lasten profil | nova / klasična | v 4 % |', '|---|---:|---:|---:|---:|---|---:|---|']
  .concat([['main', 'nova', '-', 'prej (main), nova fizika'], ['veja', 'nova', 'brez', 'brez (veja, lasten profil izklopljen), nova'], ['veja', 'nova', 'brezIgr', 'veja pred lastnim profilom igralca (različica brezIgr), nova'], ['veja', 'nova', '-', 'potem (veja), nova'], ['veja', 'cs', '-', 'veja, klasična'], ['main', 'cs', '-', 'main, klasična']]
    .map(([n, fz, va, lab]) => { const x = TKR(n, fz, va); return '| ' + lab + ' | ' + f(x.krog1, 3) + ' | ' + f(x.krog2, 3) + ' | ' + f(x.zid, 0) + ' | ' + f(x.izvenS, 1) + ' | ' + (x.lastenProfil ? 'da' : 'ne') + ' | ' + (x.razmerje == null ? '—' : f(x.razmerje, 3)) + ' | ' + (x.ok == null ? '—' : x.ok ? 'da' : 'ne') + ' |'; })).join('\n');
// the knocks of a check of tests/nova.test.js (pack(): a knock at every car, the player too, so a contact of two cars is mostly two knocks)
// grouped into contacts: the events of one step whose cars name each other as partners (the same contact point) are one contact; mean per
// seed. Between two rivals 'nos+rep' = one's nose into the other's tail; with the player: its nose into a rival's tail, a rival's nose into
// its tail, else 'drugo'; a knock without a partner (no other car at that contact point) stands alone. The events must add up to the knocks.
const PZSc = {};
const PZS = (n, p, fz, va = '-') => { const key = [n, p, fz, va].join(' '); if (PZSc[key]) return PZSc[key];
  const X = need(TK(n).vrstice && TK(n).vrstice.preizkus, 'vrstice.preizkus ' + n).filter(x => x.proga === p && x.fizika === fz && x.varianta === va);
  if (!X.length) throw new Error('preizkus brez vrstic: ' + key);
  const o = { knocks: 0, contacts: 0, aiai: 0, rearEnd: 0, aiSide: 0, ply: 0, plRear: 0, aiIntoPl: 0, plSide: 0, lone: 0 }; let check = 0;
  for (const x of X) { const E = need(x.dogodki, 'dogodki ' + key); o.knocks += E.length; check += x.dotiki;
    const byT = new Map(); for (const e of E) { if (!byT.has(e.t)) byT.set(e.t, []); byT.get(e.t).push(e); }
    for (const G of byT.values()) { const used = new Set();
      for (const e of G) { if (used.has(e)) continue; used.add(e); o.contacts++;
        if (!e.partnerji.length) { o.lone++; continue; }
        const all = [e].concat(G.filter(q => q !== e && !used.has(q) && e.partnerji.includes(q.avto))); all.forEach(q => used.add(q));
        if (e.razred === 'igralec') { o.ply++; const a = all.find(q => q.igralec), b = all.find(q => !q.igralec);
          if (a && b && a.tocka === 'nos' && b.tocka === 'rep') o.plRear++; else if (a && b && a.tocka === 'rep' && b.tocka === 'nos') o.aiIntoPl++; else o.plSide++; }
        else { o.aiai++; if (all.map(q => q.tocka).sort().join('+') === 'nos+rep') o.rearEnd++; else o.aiSide++; } } } }
  if (o.knocks !== check) throw new Error('dogodki ' + o.knocks + ' != dotiki ' + check + ': ' + key);
  const r = { semen: X.length }; for (const k in o) r[k] = o[k] / X.length; return (PZSc[key] = r); };
const PZST = () => ['| proga | stanje | dotiki | stiki | med tekmeci: nos v rep; drugo | z igralcem: igralec v rep tekmeca; tekmec v rep igralca; drugo | brez drugega avta |', '|---|---|---:|---:|---|---|---:|']
  .concat([].concat(...['spa', 'bathurst'].map(p => PZROWS.map(([n, fz, va, lab]) => { const x = PZS(n, p, fz, va), t = TPZ(n, p, fz, va);
    if (x.semen !== 7 || Math.abs(x.knocks - t.povp) > 0.006) throw new Error('povprečje dotikov ' + [n, p, fz, va] + ': ' + x.knocks + ' / ' + t.povp + ', semen ' + x.semen);
    return '| ' + (p === 'spa' ? 'Spa' : 'Bathurst') + ' | ' + lab + ' | ' + f(x.knocks, 1) + ' | ' + f(x.contacts, 1) + ' | ' + f(x.aiai, 1) + ': ' + f(x.rearEnd, 1) + '; ' + f(x.aiSide, 1) + ' | ' +
      f(x.ply, 1) + ': ' + f(x.plRear, 1) + '; ' + f(x.aiIntoPl, 1) + '; ' + f(x.plSide, 1) + ' | ' + f(x.lone, 1) + ' |'; })))).join('\n');
// the change of a race's number between two states (%), e.g. the rivals' mean flying lap brez -> potem; DCHR its range over the cars of one track
const DCH = (v, p, va, fld = 'aiLetece', w1 = 'brez', w2 = 'potem') => { const a = need(DI(v, p, va, w1)[fld], v + ' ' + p + ' ' + va + ' ' + w1 + ' ' + fld), b = need(DI(v, p, va, w2)[fld], v + ' ' + p + ' ' + va + ' ' + w2 + ' ' + fld); return (b - a) / Math.abs(a) * 100; };
const DCHR = (p, cars, va = 'osnova', fld = 'aiLetece', w1 = 'brez', w2 = 'potem', d = 1) => rng(cars.map(v => DCH(v, p, va, fld, w1, w2)), d);
// a race without a field: the player's mean flying lap against the mean of the rivals of the player's own model (%; negative = the player faster)
const ISTI = (v, p, va = 'cistIgralec', w = 'potem') => { const R = DJ(w).dirke.filter(x => x.razlicica === DW(w) && x.varianta === va && x.vozilo === v && x.proga === p), P = need(R.find(x => x.igralec), 'igralec ' + [v, p, va, w]),
  A = R.filter(x => !x.igralec && x.model === v && x.letecePovp != null); if (!A.length) throw new Error('ni tekmecev istega avta: ' + [v, p, va, w]); const m = A.reduce((s, a) => s + a.letecePovp, 0) / A.length; return (P.letecePovp - m) / m * 100; };
// the winner of a race: 'igralec' or the rival's model
const ZMAG = (v, p, va = 'cistIgralec', w = 'potem') => { const x = need(DJ(w).dirke.find(x => x.razlicica === DW(w) && x.varianta === va && x.vozilo === v && x.proga === p && x.mestoCilj === 1), 'zmagovalec ' + [v, p, va, w]); return x.igralec ? 'igralec' : x.model; };
// the rivals' contacts of one state and variant split by the other car (v1-tekmeci, part dotiki: the events of its 12 races; kind 'AI' = another
// rival, 'igralec' = the player, else all); the classes as the tool's (from behind: |lat| < 1.4 m and the other car ahead; at the side: |lat| >= 1.4 m;
// braking: the rival's brake > 0.05); the speed difference's quantiles as the tool's, rounded once (the tool rounds them to 0.01 first)
// the rivals' contacts, by contact: a contact of two rivals is an event at each of them (the same race and t, ja and oi swapped; checked to agree),
// a contact with the player one event (the player is no rival). Representative event: lat, gap (> 0: the other car ahead), brk (its own), obrk (the other's), dv.
const DOT = (n, va) => { const R = need(TK(n).vrstice.dirke, 'dirke ' + n).filter(x => x.razlicica === va); if (R.length !== 12) throw new Error('dotiki ' + n + ' ' + va + ': ' + R.length + ' dirk');
  const fin = Number.isFinite, o = { list: [], ev: 0, pari: 0, samotni: 0, k1: 0, vzd: 0, strani: 0, nej: 0, zadZav: 0, sprZav: 0, dv: [], pl: { n: 0, k1: 0, tekVIgr: 0, igrVTek: 0, strani: 0, nej: 0, tekZav: 0, igrZav: 0, dv: [] }, brezPartnerja: 0 };
  const cls = (e, T) => { if (!fin(e.lat) || !fin(e.gap) || !fin(e.dv) || !fin(e.razdalja)) throw new Error('dotiki ' + n + ' ' + va + ': nekončen razmik ali hitrost'); T.dv.push(e.dv);
    if (Math.abs(e.lat) >= 1.4) return 'strani'; if (Math.abs(Math.abs(e.gap) - Math.sqrt(Math.max(0, e.razdalja * e.razdalja - e.lat * e.lat))) > 3) return 'nejasno'; if (e.gap === 0) throw new Error('dotiki ' + n + ' ' + va + ': vzdolžni razmik 0'); return e.gap > 0 ? 'zadaj' : 'spredaj'; };
  for (const r of R) { const E = need(r.dotiki, 'dotiki ' + n + ' ' + va).dogodki; o.ev += E.length; o.brezPartnerja += E.filter(e => e.o == null).length;
    for (const e of E.filter(e => e.oIgralec === true)) { const P = o.pl, c = cls(e, P); P.n++; if (e.lap <= 1) P.k1++;
      if (c === 'strani') P.strani++; else if (c === 'nejasno') P.nej++; else if (c === 'zadaj') { P.tekVIgr++; if (e.brk > 0.05) P.tekZav++; } else { P.igrVTek++; if (e.obrk > 0.05) P.igrZav++; } }
    const ai = E.filter(e => e.oIgralec === false), used = new Set();
    ai.forEach((e, i) => { if (used.has(i)) return; used.add(i); const k = ai.findIndex((x, m) => !used.has(m) && x.t === e.t && x.ja === e.oi && x.oi === e.ja), x = k >= 0 ? ai[k] : null;
      if (x) { used.add(k); o.pari++; if (Math.abs(Math.abs(x.lat) - Math.abs(e.lat)) > 0.051 || Math.abs(x.gap + e.gap) > 0.051 || x.brk !== e.obrk || x.obrk !== e.brk || Math.abs(x.dv - e.dv) > 0.051)
        throw new Error('dotiki ' + n + ' ' + va + ': dogodka para se ne ujemata (t ' + e.t + ')'); } else o.samotni++;
      if (Math.min(e.lap, x ? x.lap : e.lap) <= 1) o.k1++;
      o.list.push({ vozilo: r.vozilo, proga: r.proga, t: e.t, lap: Math.min(e.lap, x ? x.lap : e.lap), dv: e.dv, a: e.me, b: e.o });
      const c = cls(e, o); if (c === 'strani') o.strani++; else if (c === 'nejasno') o.nej++; else { o.vzd++; if ((c === 'zadaj' ? e.brk : e.obrk) > 0.05) o.zadZav++; if ((c === 'zadaj' ? e.obrk : e.brk) > 0.05) o.sprZav++; } }); }
  if (2 * o.pari + o.samotni + o.pl.n + o.brezPartnerja !== o.ev || o.ev !== TS(n, va).dotiki.n)
    throw new Error('dotiki ' + n + ' ' + va + ': ' + o.pari + ' parov, ' + o.samotni + ' samotnih, ' + o.pl.n + ' z igralcem, ' + o.brezPartnerja + ' brez partnerja; dogodkov ' + o.ev + ' / ' + TS(n, va).dotiki.n);
  const q = (a, p) => { a = a.slice().sort((u, v) => u - v); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : null; };
  return Object.assign(o, { stiki: o.pari + o.samotni, p50: q(o.dv, 0.5), p90: q(o.dv, 0.9), pl50: q(o.pl.dv, 0.5), pl90: q(o.pl.dv, 0.9) }); };
// SKF: rivals with full damage (1) at the finish of the 12 races of a variant; RQ: the races of v1-tekmeci against the rows of a measurement (every value of R, as cmpR)
const SKF = (n, va = 'osnova') => need(TK(n).vrstice.dirke, 'dirke ' + n).filter(x => x.razlicica === va).reduce((a, r) => a + need(r.skoda, 'skoda ' + n).poAvtu.filter(c => !c.igralec && c.konec >= 1 - 1e-9).length, 0);
const RQ = (n, b) => { const B = RAW(b), rows = [].concat(B.ai || [], B.aiVec || [], (B.vrstice && B.vrstice.ai) || []), skip = /trajanje|stenski|^ms$|cas[A-Z]?$/; let N = 0, same = 0, miss = 0, diff = 0;
  const cmp = (x, y) => { if (x === y || (typeof x === 'number' && typeof y === 'number' && Number.isNaN(x) && Number.isNaN(y))) return 0;
    if (x && y && typeof x === 'object' && typeof y === 'object') return [...new Set(Object.keys(x).concat(Object.keys(y)))].reduce((a, k) => a + (skip.test(k) && k !== 'casSim' ? 0 : cmp(x[k], y[k])), 0); return 1; };
  for (const x of need(TK(n).vrstice.dirke, 'dirke ' + n)) { if (x.ni) continue; N++; const y = rows.find(r => r.vozilo === x.vozilo && r.proga === x.proga && r.razlicica === x.razlicica); if (!y) { miss++; continue; }
    const d = cmp(Object.assign({ razlicica: x.razlicica }, x.R), y); diff += d; if (!d) same++; }
  if (!N || !rows.length) throw new Error('RQ ' + n + ' / ' + b + ': ' + N + ' dirk, ' + rows.length + ' vrstic');
  return { n: N, same, miss, diff }; };
// ST0: the two knocks between a KAZE RS and a VORTEX 4WD just after the start in Toscana: the same in the three races of the mixed field and in both
// variants, the same brez, none prej (checked here, else the build stops)
const ST0 = () => { const L = (n, va) => DOT(n, va).list.filter(x => x.proga === 'toskana' && x.t < 3), key = (x) => [x.vozilo, x.t, x.dv, x.lap, [x.a, x.b].sort().join('/')].join(' ');
  const A = L('veja', 'osnova'), K = A.map(key).sort().join('|');
  if (A.length !== 6 || new Set(A.map(x => x.vozilo)).size !== 3 || new Set(A.map(x => x.t)).size !== 2 || new Set(A.map(x => x.dv)).size !== 2 || A.some(x => x.lap !== 0 || [x.a, x.b].sort().join('/') !== 'kaze/vortex' || ['pico', 'kaze', 'vortex'].indexOf(x.vozilo) < 0) || ['pico', 'kaze', 'vortex'].some(v => A.filter(x => x.vozilo === v).length !== 2 || new Set(A.filter(x => x.vozilo === v).map(x => x.t)).size !== 2)) throw new Error('ST0 veja osnova');
  for (const [n, va] of [['veja', 'cistIgralec'], ['brez', 'osnova'], ['brez', 'cistIgralec']]) if (L(n, va).map(key).sort().join('|') !== K) throw new Error('ST0 ' + n + ' ' + va);
  if (L('main', 'osnova').length || L('main', 'cistIgralec').length) throw new Error('ST0 main');
  const s = A.slice().sort((u, v) => u.t - v.t); return { t1: s[0].t, dv1: s[0].dv, t2: s[5].t, dv2: s[5].dv }; };
const DOTT = (va = 'osnova') => { const X3 = [['prej', 'main'], ['brez', 'brez'], ['potem', 'veja']].map(([w, n]) => DOT(n, va));
  const row = (lab, fn) => '| ' + lab + ' | ' + X3.map(fn).join(' | ') + ' |', z = (x) => f(x, 0), dv = (a, b) => f(a, 1) + ' / ' + f(b, 1);
  return ['| ' + va + ': stiki v 12 dirkah | prej | brez | potem |', '|---|---|---|---|',
    row('stiki med tekmeci (od tega zabeleženi samo pri enem od obeh)', o => z(o.stiki) + ' (' + z(o.samotni) + ')'),
    row('od tega v 1. krogu', o => z(o.k1)),
    row('vzdolžno / ob strani / vrstni red ni jasen', o => z(o.vzd) + ' / ' + z(o.strani) + ' / ' + z(o.nej)),
    row('vzdolžno: zadnji je zaviral / sprednji je zaviral', o => z(o.zadZav) + ' / ' + z(o.sprZav)),
    row('razlika hitrosti, mediana / 90. centil (km/h)', o => dv(o.p50, o.p90)),
    row('stiki tekmecev z igralcem (od tega v 1. krogu)', o => z(o.pl.n) + ' (' + z(o.pl.k1) + ')'),
    row('tekmec v igralca od zadaj / igralec v tekmeca od zadaj / ob strani / vrstni red ni jasen', o => z(o.pl.tekVIgr) + ' / ' + z(o.pl.igrVTek) + ' / ' + z(o.pl.strani) + ' / ' + z(o.pl.nej)),
    row('od zadaj: zadnji je zaviral (tekmec; igralec)', o => z(o.pl.tekZav) + '; ' + z(o.pl.igrZav)),
    row('razlika hitrosti, mediana / 90. centil (km/h)', o => dv(o.pl50, o.pl90))].join('\n'); };
// a surface's share of the asphalt's side acceleration at 60 km/h (Srednja): 'najG' the best 0.5 s, 'najG2s' the best 2 s, 'polnVolanG4s' the last 4 s at full lock, 'polnVolanG' its last 0.5 s
const SHn = (v, pod, fld = 'najG2s', w = 'potem') => { const p = need(RAW('A-' + w).ravnina[v].podlage, 'podlage ' + v), a = need(p.asfalt.bocni[fld], v + ' asfalt ' + fld), b = need(p[pod].bocni[fld], v + ' ' + pod + ' ' + fld); return b / a; };
const SH = (v, pod, fld = 'najG2s', w = 'potem', d = 2) => f(SHn(v, pod, fld, w), d);
const SHR = (pod, fld = 'najG2s', w = 'potem', d = 2, cars = SIX) => rng(cars.map(v => SHn(v, pod, fld, w)), d);
// the table's side-grip number for a surface (CSSURF, read live; slicks lose more on loose ground)
const COEFn = (v, sf) => { const m = MOD(v); return sf === 1 ? C.CSSURF[1].lat * C.NVK.kerbLat : C.CSSURF[sf].lat * (m.loose ? 1 - (1 - m.loose) * C.NVK.slick : 1); };
const COEF = (v, sf, d = 2) => f(COEFn(v, sf), d);
const COR = (sf, d = 2, cars = SIX) => rng(cars.map(v => COEFn(v, sf)), d);
const SURF = (sf, fld, d = 2) => f(need(C.CSSURF[sf][fld], 'CSSURF ' + sf + ' ' + fld), d);
// parity: the same car as the player's and as a rival's (A-<w>.enakost), the largest difference over the six cars
const EQ = (w = 'potem') => { const e = RAW('A-' + w).enakost; let g = 0, b = 0, a = 0, t = 0;
  for (const v of SIX) { const p = need(e[v], 'enakost ' + v).igralec, q = e[v].tekmec;
    for (const k of ['60', '100', '160']) g = Math.max(g, Math.abs(p.bocni[k].najG - q.bocni[k].najG));
    b = Math.max(b, Math.abs(p.zavora100M - q.zavora100M)); a = Math.max(a, Math.abs(p.pospesek100S - q.pospesek100S)); t = Math.max(t, Math.abs(p.najHitrostKmh - q.najHitrostKmh)); }
  return { g, b, a, t }; };

// the new model's own tables, read from the source as it is (js/core.js), and where things are in it (line numbers)
const CORE = fs.readFileSync(ROOT + '/js/core.js', 'utf8');
const lit = (name, end) => { const s = 'const ' + name + ' = ', i = CORE.indexOf(s); if (i < 0) throw new Error('ni ' + name);
  const k = CORE.indexOf('\n  ' + end + ';', i); if (k < 0) throw new Error('ni konca ' + name); return new Function('return ' + CORE.slice(i + s.length, k + 4))(); };
const NV1 = lit('NV1', '}'), NV1A = lit('NV1A', ']');
need(NV1.cls && NV1.cls.road && NV1.cls.road.mu && NV1.drv && NV1.drv.FF && NV1.slide && NV1.slide.lv && NV1.slide.lv.length === 3, 'NV1 razbran');
need(NV1A.length === 3 && NV1A[0].x0 && NV1A[2].cs, 'NV1A razbran');
const LN = (s) => { const i = CORE.indexOf(s); if (i < 0) throw new Error('ni v js/core.js: ' + s); if (CORE.indexOf(s, i + 1) >= 0) throw new Error('dvakrat v js/core.js: ' + s); return CORE.slice(0, i).split('\n').length; };
const T1 = fs.readFileSync(ROOT + '/tests/nova1.test.js', 'utf8');
const BAND = new Function('return ' + need(T1.match(/const BAND = (\{[^\n]*\});/), 'BAND v nova1.test.js')[1])();
const deg = (r, d = 1) => f(r * 180 / Math.PI, d);
const span = (a, d = 2) => f(a[0], d) + '–' + f(a[1], d);
const CLS_ORDER = ['road', 'sport', 'semi', 'gt', 'formula', 'classic', 'offroad', 'truck'];
// the classes: the side-grip band the class must reach on the flat (tests/nova1.test.js BAND), the grip number's span and the tyre's numbers
const CLS = () => ['| razred | cilj bočno (g) | ARC amax (razpon) | oprijem mu (razpon) | vrh kota zdrsa spredaj / zadaj | drsni delež | n | tau (s) | sig (m) | h privzeta (m) | kx |',
  '|---|---|---|---|---|---|---|---|---|---|---|'].concat(CLS_ORDER.map(k => { const c = need(NV1.cls[k], 'razred ' + k), b = need(BAND[k], 'BAND ' + k);
  return '| ' + KEY[k] + ' (`' + k + '`) | ' + span(b) + ' | ' + span(c.am) + ' | ' + span(c.mu) + ' | ' + f(c.aF, 1) + '° / ' + f(c.aR, 1) + '° | ' + f(c.tail) + ' | ' + f(c.n) + ' | ' + f(c.tau) + ' | ' + f(c.sig) + ' | ' + f(c.h) + ' | ' + f(c.kx) + ' |'; })).join('\n');
const DRV = () => ['| pogon | zadaj / spredaj oprijem (balR) | delež prečne togosti spredaj (rs) |', '|---|---|---|'].concat(Object.keys(NV1.drv).map(k => '| ' + k + ' | ' + f(NV1.drv[k].balR) + ' | ' + f(NV1.drv[k].rs) + ' |'))
  .concat(['| tovornjak (razred) | ' + f(NV1.cls.truck.balR) + ' | ' + f(NV1.cls.truck.rs) + ' |']).join('\n');
const LVN = ['Nizka', 'Srednja', 'Visoka'];
// the drift assist's levels (NV1A) and the sliding style's (NV1.slide)
const ASSIST = () => { const r = (lab, fn) => '| ' + lab + ' | ' + NV1A.map(fn).join(' | ') + ' |';
  return ['| | ' + LVN.join(' | ') + ' |', '|---|---|---|---|',
    r('protikrmiljenje', (a, i) => a.cs != null ? 'samodejno, delež ' + f(a.cs) : '„roke“: zdrs do ' + deg(a.x0) + '° pusti, nato ojačanje ' + f(a.G) + ' (s pedalom) / ' + f(a.Gf) + ' (brez), v ' + f(a.tg, 1) + ' s'),
    r('sledenje zasuku (yf)', a => f(a.yf)),
    r('poln volan sme vprašati (rr, del meje zadka)', a => f(a.rr)),
    r('sprednja kolesa čez vrh kota (fx, v vrhovih)', a => f(a.fx)),
    r('pomoč stabilnosti: dovoljen zdrs čez ustaljenega', a => deg(a.att) + '°'),
    r('pomoč stabilnosti: navor (k / največ kM, rad/s²)', a => f(a.k, 0) + ' / ' + f(a.kM, 1)),
    r('nadzor zdrsa koles v ovinku (tc / tcB, v vrhovih zdrsa)', a => f(a.tc) + ' / ' + f(a.tcB)),
    r('nadzor zdrsa koles naravnost (tc0 / tcB0)', a => a.tc0 != null ? f(a.tc0) + ' / ' + f(a.tcB0) : 'kot v ovinku'),
    r('bočni zdrs šteje proti nadzoru (ty)', a => f(a.ty, 1)),
    r('ABS: spust / vrnitev tlaka (v vrhovih zdrsa)', a => f(a.absR) + ' / ' + f(a.absA)),
    r('ABS: hitrost spusta / vrnitve (1/s), najmanj tlaka', a => f(a.absDn, 0) + ' / ' + f(a.absUp, 0) + ', ' + f(a.absMin))].join('\n'); };
const SLIDE = () => ['| Drseč | ' + LVN.join(' | ') + ' |', '|---|---|---|---|',
  '| zdrs, ki ga „roke“ pustijo | ' + NV1.slide.lv.map(l => deg(l.x0, 0) + '°').join(' | ') + ' |',
  '| ojačanje protikrmiljenja | ' + NV1.slide.lv.map(l => f(l.G)).join(' | ') + ' |',
  '| pomoč stabilnosti: dovoljen zdrs čez ustaljenega | ' + NV1.slide.lv.map(l => deg(l.att, 0) + '°').join(' | ') + ' |',
  '| zdrs vzdolž na prečni zdrs, ki ga nadzor pusti (kd) | ' + NV1.slide.lv.map(l => f(l.kd)).join(' | ') + ' |'].join('\n');
// the six cars: the game's numbers (MODELS) and the ones the new model gives them (Car.nv1.c, read from a car made as the game makes it)
const CARS = () => ['| vozilo | kategorija igre | pogon | masa (kg) | moč (kW) | razred | oprijem mu | vrh kota spredaj / zadaj | višina težišča (m) | zavore spredaj | prečna togost spredaj | oprijem zadaj / spredaj |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|'].concat(SIX.map(v => { const m = MOD(v), c = CL(v);
  return '| ' + v + ' | ' + m.cat + ' | ' + m.drive + ' | ' + m.mass + ' | ' + m.kw + ' | ' + KEY[c.key] + ' | ' + f(c.mu, 3) + ' | ' + deg(c.aF) + '° / ' + deg(c.aR) + '° | ' + f(c.h) + ' | ' + f(c.bias * 100, 0) + ' % | ' + f(c.rs * 100, 0) + ' % | ' + f(c.balR) + ' |'; })).join('\n');

function section(h) {
  const i = PMD.findIndex(l => l.startsWith('## ' + h));
  if (i < 0) throw new Error('ni razdelka: ' + h);
  let k = i + 1; while (k < PMD.length && !PMD[k].startsWith('## ')) k++;
  return PMD.slice(i + 1, k).join('\n').replace(/^\n+|\n+$/g, '');
}
// the data rows of an export (docs/nova-v1/<name>, its header line not counted)
const CSVN = (n) => fs.readFileSync(ROOT + '/docs/nova-v1/' + n, 'utf8').trim().split('\n').length - 1;
// every manoeuvre run of the drift export (docs/nova-v1/drsenje.csv) as objects (no field there holds a comma)
let DRSc = null;
const DRS = () => { if (DRSc) return DRSc; const L = fs.readFileSync(ROOT + '/docs/nova-v1/drsenje.csv', 'utf8').trim().split('\n'), h = L[0].split(',');
  return (DRSc = L.slice(1).map(l => { const c = l.split(','), o = {}; if (c.length !== h.length) throw new Error('drsenje.csv: ' + c.length + ' polj'); h.forEach((k, i) => { o[k] = c[i]; }); return o; })); };
// kL of the best clean profile (the first number of "kL/kB"), the mean of both tracks
const KLv = (v, w = 'potem', drv = 'avtopilot') => ['jezero', 'toskana'].map(p => +need(KR(v, p, 'najboljši čist profil', drv)[w], w).profil.split('/')[0]).reduce((a, b) => a + b, 0) / 2;
// how far that mean kL lies from grip over plan (bocni100 after / PRg)
const KLd = (v) => Math.abs(KLv(v) - N(v, 'bocni100') / PRg(v));
// one holding run of the drift export (manoeuvre "drzanje"), a numeric field of it
const DZn = (v, sl, st, fld, w = 'potem', kmh = '70') => { const r = need(DRS().find(x => x.razlicica === w && x.vozilo === v && x.slog === sl && x.manever === 'drzanje' && x.kmh === kmh && x.stopnja === st), 'drzanje ' + [v, sl, st, w, kmh].join(' ')); if (r[fld] === '' || r[fld] == null) throw new Error('prazno ' + fld); return +r[fld]; };
const DZ = (v, sl, st, fld, w = 'potem', d = 1) => f(DZn(v, sl, st, fld, w), d);
const DZR = (sl, st, fld, w = 'potem', d = 1, cars = SIX) => rng(cars.map(v => DZn(v, sl, st, fld, w)), d);
// starts not caught, summed over the drift summary (optionally one level)
const UJ = (w = 'potem', st) => j.drsenjePovzetek.filter(x => !st || x.stopnja === st).reduce((a, x) => a + (+x[w].ujetoDelez.split('/')[1]) - (+x[w].ujetoDelez.split('/')[0]), 0);
// the flying start (tools/nova/v1-leteci.js): a variant's summary of a raw file, and its rows; the lap search on Bathurst
const LET = (n, v) => need(RAW(n).povzetek.find(x => x.varianta === v), 'leteci ' + n + ' ' + v), LETR = (n, v) => RAW(n).vrstice.filter(x => x.varianta === v);
const KI = () => RAW('krog-bathurst-iskanje');
// the side let-off of the ABS at Nizka (17. 12.): the brake-in-a-turn runs before (f20e81d) and after (surovo/abs-nizka-pred, -po;
// 9 cars, 80/130/160 km/h, 8 manoeuvres, 5 repeats, nova and cs at all three levels). AB the rows of one state (nova, Nizka, one
// manoeuvre), ABM a field's mean over them, ABP the stopping distance after / before per car and speed (the mean of the 5 repeats),
// ABK the controls: the rows outside nova + Nizka + a steering manoeuvre that are the very same before and after
const ABK_ = (o) => [o.phys, o.assist, o.id, o.kmh, o.man, o.rep].join('|');
const AB = (w, man, id, kmh) => RAW('abs-nizka-' + w).filter(o => o.phys === 'nova' && o.assist === 0 && o.man === man && (!id || o.id === id) && (!kmh || o.kmh === kmh));
const ABM = (w, man, fld, id, kmh) => { const r = need(AB(w, man, id, kmh).length ? AB(w, man, id, kmh) : null, 'abs ' + [w, man, id, kmh].join(' ')); return r.reduce((a, o) => a + o[fld], 0) / r.length; };
const ABP = (man) => { const ids = [...new Set(AB('po', man).map(o => o.id))], d = [];
  for (const id of ids) for (const kmh of [80, 130, 160]) d.push({ id, kmh, v: (ABM('po', man, 'stop', id, kmh) / ABM('pred', man, 'stop', id, kmh) - 1) * 100 });
  const mx = d.reduce((a, x) => x.v > a.v ? x : a), mn = d.reduce((a, x) => x.v < a.v ? x : a); return { povp: d.reduce((a, x) => a + x.v, 0) / d.length, mx, mn }; };
const ABK = (sel) => { const P = new Map(RAW('abs-nizka-pred').map(o => [ABK_(o), JSON.stringify(o)])); const r = RAW('abs-nizka-po').filter(sel);
  return { n: r.length, same: r.filter(o => P.get(ABK_(o)) === JSON.stringify(o)).length }; };
const ABS0 = (w) => RAW('abs-nizka-' + w).filter(o => o.spin).length, ABN = (w) => RAW('abs-nizka-' + w).length;
// the autopilot's laps at Nizka before / after the same change (tools/nova/v1-meritve.js --del krogi --stopnje 0; surovo/krogi-abs-nizka-*):
// KAB a lap row of one state, KAD its game-profile row's field after minus before over the cars of a track, KAS a field's sum
const KAB = (w, v, p) => need(RAW('krogi-abs-nizka-' + w).krogi.find(x => x.vozilo === v && x.proga === p), 'krogi abs ' + [w, v, p].join(' '));
const KAV = (p) => RAW('krogi-abs-nizka-pred').krogi.filter(x => x.proga === p).map(x => x.vozilo);
const KAD = (p, fld, sub = 'profilIgre') => KAV(p).map(v => KAB('po', v, p)[sub][fld] - KAB('pred', v, p)[sub][fld]);
const KAS = (w, ps, fld) => [].concat(...ps.map(p => KAV(p).map(v => KAB(w, v, p).profilIgre[fld]))).reduce((a, x) => a + x, 0);
const H = { KAB, KAV, KAD, KAS, AB, ABM, ABP, ABK, ABS0, ABN, LET, LETR, KI, j, JB, JI, C, SIX, G, f, sg, rng, M, V, PP, PC, R, N, KR, K, KP, KRng, DI, D, DP, DRng, DSum, DAll, S3, S4, ZAV, TEZ, SKR, GUM, TK, TS, TPZ, TKR, PF, PFL, PV, TEK, W3, VARS, TRK, V3T, D3T, SK3, PZT, PZS, PZST, KRT, KN, KC, FLE, DRr, DR, DR3, DRR, POr, PO, POR, FLn, FLR, MOD, CL, KEY, PRg, PR, PRR, TB, T100, AT, RAW, SHn, SH, SHR, COEFn, COEF, COR, SURF, EQ,
  NV1, NV1A, LN, BAND, deg, span, CLS, DRV, ASSIST, SLIDE, CARS, CSVN, DRS, KLv, KLd, DZn, DZ, DZR, UJ, DCH, DCHR, ISTI, ZMAG, DOT, DOTT, SKF, RQ, ST0, need };
const ev = (e) => new Function(...Object.keys(H), 'return (' + e + ');')(...Object.values(H));

const src = process.argv[2] || HERE + '/predloga.md', dst = process.argv[3] || ROOT + '/docs/nova-v1/porocilo.md';
let t = fs.readFileSync(src, 'utf8');
t = t.replace(/<!--T:(\S+?)(?: (\S+?))?-->/g, (_, m, a) => execFileSync('node', [HERE + '/tabele.js', m].concat(a ? [a] : []), { cwd: ROOT, encoding: 'utf8' }).replace(/^\n+|\n+$/g, ''));
t = t.replace(/<!--P:([^>]+?)-->/g, (_, h) => section(h));
t = t.replace(/\{\{([\s\S]+?)\}\}/g, (_, e) => { let r; try { r = ev(e); } catch (err) { throw new Error(err.message + " (izraz: " + e.slice(0, 160) + ")"); } if (r == null || r === '' || /undefined|NaN/.test(String(r))) throw new Error('prazno: ' + e); return String(r); });
const left = t.match(/\{\{|\}\}|<!--T:|<!--P:/);
if (left) throw new Error('ostanek predloge pri: ' + t.slice(Math.max(0, left.index - 80), left.index + 80));
fs.writeFileSync(dst, t.replace(/\n{3,}/g, '\n\n'));
process.stderr.write('zapisano ' + dst + ' (' + t.split('\n').length + ' vrstic)\n');
