// Mehki stik avto–avto v fiziki Nova (Trki M5, js/trki/stik.js, jedro kSoft v js/core.js; izrecna prošnja uporabnika 29. 12. 2026:
// »avtomobili se nenaravno odbijajo, ko se zaletim v njih … da bodo čim bolj realistični«). Primeri so dotiki z uporabnikovega
// posnetka (tools/trki/posnetek.js: hitrosti, koti, prekrivanje) in ostali cilji: porivanje, čelni, T-trk, različne mase, gneča. Vsak
// primer teče z osmih mest znotraj koraka fizike. Velja samo v načinu trkov »Realistična«; Klasična, drugi načini in splet ostanejo.
//   node tests/mehki-stik.test.js            (tabela meritev: node tools/trki/posnetek.js)
// @run 15 s
// @run with ^js/core\.js$|^js/trki/(stik|potisk)\.js$|^tools/trki/posnetek\.js$
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const T = require('../tools/trki/posnetek.js');

const nalozi = (src) => new Function('module', 'exports', 'require', src + '\n;return { C: Core, S: typeof TRKI_STIK !== "undefined" ? TRKI_STIK : null };')({ exports: {} }, {}, require);
const { C, S } = nalozi(coreSource());
// ista stran brez js/trki/stik.js: trk kot prej (sunek v enem koraku)
const brez = (() => { const srcs = pageScripts(path.join(ROOT, 'index.html')), k = srcs.findIndex(s => /(^|\/)core\.js$/.test(s));
  return nalozi(srcs.slice(0, k + 1).filter(s => !/(^|\/)trki\/stik\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n')); })();

const checks = [], js = JSON.stringify, DT = T.DT;
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const zStk = (core, v, f) => { const K = core.KV.real, s = K.stk; K.stk = v; try { return f(); } finally { K.stk = s; } };
const R = T.rig(C, 'nova'), primer = (n) => T.CASES.find(c => c.n === n), cas = (cs) => cs.secs || (cs.n === 'drgnjenje-12' ? 4 : 2);
// največ vidnih obratov smeri vrtenja (nad 20 °/s, 20 slik na sekundo kot posnetek) v prvih 0,6 s dotika, vseh osem mest v koraku
const obrati = (core, rg, cs) => { let n = 0; for (let k = 0; k < 8; k++) { const r = T.run(core, rg, cs, k / 8, 6, cas(cs)); if (r.hit) for (const c of r.car) n = Math.max(n, T.reversals(c.L20.slice(0, 12), 20)); } return n; };

// ---- modul in stran brez njega
const vrstni = (f) => { const s = pageScripts(path.join(ROOT, f)), i = s.findIndex(x => /trki\/stik\.js$/.test(x)), k = s.findIndex(x => /(^|\/)core\.js$/.test(x)); return i >= 0 && k > i; };
check('index.html in garaza.html naložita js/trki/stik.js pred jedrom', !!S && vrstni('index.html') && vrstni('garaza.html'));
{ const Rb = T.rig(brez.C, 'nova'), L = ['bok-19', 'zadek-50', 'celni-60', 'gneca-5'].map(primer);
  check('stran brez modula: jedro se naloži in trk je do zadnje števke tisti s sunkom v enem koraku (stk 0)', brez.S === null && L.every(cs => [0, 0.4].every(p =>
    js(T.run(brez.C, Rb, cs, p, 6, 1.5)) === js(zStk(C, 0, () => T.run(C, R, cs, p, 6, 1.5)))))); }
check('odboj: 0,1–0,25 pri lahkih (10–25 km/h), 0–0,1 pri močnih trkih (nad 45 km/h), od 1 m/s naprej s hitrostjo nikoli ne raste', [10, 15, 20, 25].every(v => { const e = S.odboj(v / 3.6); return e >= 0.1 && e <= 0.25; }) &&
  [45, 60, 90, 150, 250].every(v => { const e = S.odboj(v / 3.6); return e >= 0 && e <= 0.1; }) && Array.from({ length: 60 }, (_, i) => S.odboj(i + 1) - S.odboj(i + 2)).every(d => d >= 0), [10, 25, 40, 100].map(v => S.odboj(v / 3.6).toFixed(2)).join(' '));

// ---- primeri s posnetka in ostali cilji
const M = {}, P = {}; for (const cs of T.CASES) { M[cs.n] = T.measure(C, R, cs, 6); P[cs.n] = zStk(C, 0, () => T.measure(C, R, cs, 6)); }
const vsi = Object.values(M), par = vsi.filter(m => m.grp !== 'gneca'), naj = (L, f) => { let k = null; for (const m of L) if (!k || f(m) > f(k)) k = m; return `${f(k).toFixed(f(k) < 1 ? 2 : 0)} (${k.n})`; };
const izjema = (ok, f) => ok ? '' : f;
check(`vseh ${vsi.length} primerov z vseh osmih mest v koraku: dotik je, nobene napačne številke`, vsi.every(m => m.hit === 8 && !m.nan));
check('energija stika nikoli ne zraste nad tisto ob dotiku, gibalna količina ostane', vsi.every(m => m.over < 1e-3 && m.mom < 1e-6), `največ ${Math.max(...vsi.map(m => m.over)).toFixed(1)} J, ${Math.max(...vsi.map(m => m.mom)).toExponential(0)} kg m/s`);
check('odboj po normali: lahki in srednji dotiki do 0,25, močni (nad 40 km/h) do 0,12', par.every(m => m.eMax <= (m.vn[0] > 40 ? 0.12 : 0.25)), 'največ ' + naj(par, m => m.eMax));
check('stik je razlit čez več korakov: najmanj 0,08 s in noben korak nad 40 % (čelni 50 %) spremembe hitrosti', par.every(m => m.touch >= 0.08 && m.stepShare <= (m.n.startsWith('celni') ? 50 : 40)), 'največji korak ' + naj(par, m => m.stepShare) + ' %, s sunki ' + naj(par.map(m => P[m.n]), m => m.stepShare) + ' %');
{ const L = T.CASES.map(cs => [cs.n, obrati(C, R, cs)]), slab = L.filter(x => x[1] > 1), N = zStk(C, 0, () => ['bok-19', 'bok-31', 'drgnjenje-12', 'gneca-5'].map(n => obrati(C, R, primer(n))));
  check('med dotikom največ en viden obrat smeri vrtenja', !slab.length, izjema(!slab.length, slab.map(x => x.join(' ')).join(', ')));
  check('nadzor: s sunki v enem koraku je obratov več (meja loči prej in zdaj)', Math.max(...N) >= 2, N.join(' ')); }
{ const L = par.filter(m => m.grp === 'lahek'), ok = L.every(m => m.car.every(c => c.wEnd <= 30));
  check('po lahkem dotiku (10–25 km/h) se avta ne vrtita več kot 30 °/s', ok, 'največ ' + naj(L, m => Math.max(...m.car.map(c => c.wEnd))) + ' °/s');
  const sunkov = (Q) => Math.max(...L.map(m => Q[m.n].touchesMax));
  check('lahki dotiki: naslon, ne niz sunkov', sunkov(M) <= 7 && sunkov(P) > 25, `največ ${sunkov(M)} ločenih sunkov v dotiku, prej ${sunkov(P)}`); }
{ const L = par.filter(m => m.rec), v = (Q, f) => L.reduce((s, m) => s + f(Q[m.n]), 0) / L.length, hr = (m) => Math.max(...m.car.map(c => Math.max(-c.hr20[0], c.hr20[1])));
  check('dotiki s posnetka: vidno vrtenje v povprečju vsaj za tretjino manjše kot s sunki', v(M, hr) < 0.67 * v(P, hr), `${v(P, hr).toFixed(0)} -> ${v(M, hr).toFixed(0)} °/s`);
  check('dotiki s posnetka: 0,3 s po dotiku se avta ne razmikata in ne silita več skupaj (−5 do 7 km/h)', L.every(m => m.vn[2] > -5 && m.vn[2] < 7), L.map(m => m.vn[2].toFixed(0)).join(' ')); }
check('prekrivanje: ob strani in od zadaj do 40 cm, čelni in T-trk do 60 cm, na koncu največ 10 cm', vsi.every(m => m.ovMax <= (m.grp === 'mocan' ? 60 : 40) && m.ovEnd <= 10), 'največ ' + naj(vsi, m => m.ovMax) + ' cm, na koncu ' + naj(vsi, m => m.ovEnd) + ' cm');
check('ena poškodba na udarec (karoserija jo dobi ob dotiku, naslon je ne ponavlja)', par.every(m => m.blows.every(b => b <= 1)) && ['zadek-50', 'celni-60', 't-trk-70'].every(n => M[n].blows.every(b => b === 1)) && M.porivanje.blows.every(b => b === 0));

// ---- porivanje, zagozditev, mase, gneča
{ const r = T.run(C, R, primer('porivanje'), 0.3, 6, 2, 2), v = r.rows.map(x => x[2]), pol = v.slice(v.length >> 1);
  check('porivanje od zadaj: avta ostaneta skupaj brez poskakovanja', M.porivanje.touch > 1.95 && Math.max(...pol.map(Math.abs)) < 0.6 && M.porivanje.car[1].dv > 2, `${M.porivanje.touch.toFixed(2)} s v dotiku, razlika hitrosti do ${Math.max(...pol.map(Math.abs)).toFixed(2)} km/h`); }
check('čelni in T-trk: avta se zagozdita (po 0,3 s največ 6 km/h narazen, prej do 32)', ['celni-60', 'celni-60-zamik', 't-trk-70', 't-trk-70-vozi'].every(n => M[n].vn[2] > -6), ['celni-60', 'celni-60-zamik', 't-trk-70', 't-trk-70-vozi'].map(n => (-M[n].vn[2]).toFixed(0)).join(' ') + ' km/h');
{ const [a, b] = M['cisterna-60'].car.map(c => c.dv), [d, t] = M['dirkalnik-v-tovornjak'].car.map(c => c.dv);
  check('različne mase: cisterna se komaj premakne, dirkalnik se odbije po masi', a > 20 * b && b > 0 && d > 0 && t > 0, `${a.toFixed(0)} : ${b.toFixed(1)} km/h; ${d.toFixed(0)} : ${t.toFixed(0)}`); }
{ const L = ['gneca-3', 'gneca-5'], w = (Q, n) => Math.max(...Q[n].car.map(c => Math.max(-c.hr20[0], c.hr20[1])));
  check('gneča 3 in 5 avtov: brez prehajanja drug skozi drugega in brez tresenja', L.every(n => M[n].ovMax < 35 && M[n].ovEnd < 6 && w(M, n) < 40), L.map(n => `${n}: ${M[n].ovMax.toFixed(0)}/${M[n].ovEnd.toFixed(0)} cm, vrtenje ${w(P, n).toFixed(0)} -> ${w(M, n).toFixed(0)} °/s`).join('; ')); }

// ---- ponovljivost, vrstni red, meje
const dva = (cs, p, o) => js(T.run(C, R, cs, p, 6, 1.5)) === js(T.run(C, R, cs, p, 6, 1.5));
check('ponovitev da isti izid do zadnje števke', ['bok-31', 'zadek-bok-41', 'gneca-5'].every(n => dva(primer(n), 0.35)));
{ // isti trk, avta v obrnjenem vrstnem redu: kdo je »a« in kdo »b«, ne sme biti vidno
  const zam = (cs) => ({ n: cs.n, mk: (R, p) => { const s = cs.mk(R, p); return { cars: [s.cars[1], s.cars[0]], I: [s.I[1], s.I[0]] }; } });
  const w = (x, k) => x.car[k].w, sprem = (a, b, k, l) => Math.max(Math.abs(a.car[k].dv - b.car[l].dv), Math.abs(w(a, k)[0] - w(b, l)[0]), Math.abs(w(a, k)[1] - w(b, l)[1]));
  const L = ['bok-zadaj-20', 'bok-27', 'zadek-50', 't-trk-70-vozi', 'celni-60-zamik', 'cisterna-60'].map(n => { const a = T.run(C, R, primer(n), 0.2, 6, 0.5), b = T.run(C, R, zam(primer(n)), 0.2, 6, 0.5); return Math.max(sprem(a, b, 0, 1), sprem(a, b, 1, 0)); });
  check('vrstni red avtov ni pomemben (hitrosti in vrtenje)', Math.max(...L) < 0.01, L.map(x => x.toFixed(4)).join(' ') + ' km/h, °/s');
  const z = T.run(C, R, primer('celni-60-zamik'), 0.2, 6, 0.5); check('enaka avta se v zamaknjenem čelnem trku zavrtita enako', sprem(z, z, 0, 1) < 0.01, `${w(z, 0)[0].toFixed(1)} in ${w(z, 1)[0].toFixed(1)} °/s`); }
{ const Rc = T.rig(C, 'cs'), Rbc = T.rig(brez.C, 'cs'), Rb = T.rig(brez.C, 'nova'), L = ['bok-31', 'zadek-bok-41', 'gneca-3'].map(primer);
  check('Klasična: do zadnje števke kot brez modula', L.every(cs => js(T.run(C, Rc, cs, 0.4, 6, 1.5)) === js(T.run(brez.C, Rbc, cs, 0.4, 6, 1.5))));
  for (const cv of [1, 2, 3, 4, 5]) check(`način trkov ${cv}: Nova in Klasična do zadnje števke kot brez modula`, L.every(cs => js(T.run(C, R, cs, 0.4, cv, 1)) === js(T.run(brez.C, Rb, cs, 0.4, cv, 1)) && js(T.run(C, Rc, cs, 0.4, cv, 1)) === js(T.run(brez.C, Rbc, cs, 0.4, cv, 1)))); }
{ const c = R.H.mkCar('sovadirka', { v: 100 }); c.stkN = 2; c.nvKs = 5; c.place(0, 0, 0); check('place() pobriše stik', c.stkN === 0 && c.nvKs === 0); }

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
