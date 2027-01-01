// Mehki stik avto–avto v fiziki Nova (Trki M5, js/trki/stik.js, jedro kSoft v js/core.js; izrecna prošnja uporabnika 29. 12. 2026:
// »avtomobili se nenaravno odbijajo, ko se zaletim v njih … da bodo čim bolj realistični«). Primeri so dotiki z uporabnikovega
// posnetka (tools/trki/posnetek.js: hitrosti, koti, prekrivanje) in ostali cilji: porivanje, čelni, T-trk, različne mase, gneča. Vsak
// primer teče z osmih mest znotraj koraka fizike. Velja samo v načinu trkov »Realistična«; Klasična, drugi načini in splet ostanejo.
// Priklopniki (cisterna, cestni vlak z dvema): njihova telesa se v Novi trčijo enako mehko, v Klasični kot doslej.
// Zadnji del: nagib karoserije za sunkom (samo slika; TRKI_STIK.nagib, vsoti stkX in stkZ v jedru, render.js crashLean).
//   node tests/mehki-stik.test.js            (tabela meritev: node tools/trki/posnetek.js)
// @run 15 s
// @run with ^js/core\.js$|^js/trki/(stik|potisk|celo)\.js$|^tools/trki/(posnetek|pripet)\.js$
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
check('odboj po normali: lahki in srednji dotiki do 0,25, močni (nad 40 km/h) do 0,1', par.every(m => m.eMax <= (m.vn[0] > 40 ? 0.1 : 0.25)), 'največ ' + naj(par, m => m.eMax));
check('stik je razlit čez več korakov: najmanj 0,08 s in noben korak nad 40 % (čelni 50 %) spremembe hitrosti', par.every(m => m.touch >= 0.08 && m.stepShare <= (m.n.startsWith('celni') ? 50 : 40)), 'največji korak ' + naj(par, m => m.stepShare) + ' %, s sunki ' + naj(par.map(m => P[m.n]), m => m.stepShare) + ' %');
{ const L = T.CASES.map(cs => [cs.n, obrati(C, R, cs)]), slab = L.filter(x => x[1] > 1), N = zStk(C, 0, () => ['bok-19', 'bok-31', 'drgnjenje-12', 'gneca-5'].map(n => obrati(C, R, primer(n))));
  check('med dotikom največ en viden obrat smeri vrtenja (nad 20 °/s, prvih 0,6 s)', !slab.length, izjema(!slab.length, slab.map(x => x.join(' ')).join(', ')));
  check('nadzor: s sunki v enem koraku je obratov več (meja loči prej in zdaj)', Math.max(...N) >= 2, N.join(' ')); }
{ const L = par.filter(m => m.grp === 'lahek'), ok = L.every(m => m.car.every(c => c.wEnd <= 30));
  check('po lahkem dotiku (10–25 km/h) je vrtilna hitrost avtov pod 30 °/s', ok, 'največ ' + naj(L, m => Math.max(...m.car.map(c => c.wEnd))) + ' °/s');
  const sunkov = (Q) => Math.max(...L.map(m => Q[m.n].touchesMax));
  check('lahki dotiki: naslon, ne niz sunkov', sunkov(M) <= 7 && sunkov(P) > 25, `največ ${sunkov(M)} ločenih sunkov v dotiku, prej ${sunkov(P)}`); }
{ const L = par.filter(m => m.rec), v = (Q, f) => L.reduce((s, m) => s + f(Q[m.n]), 0) / L.length, hr = (m) => Math.max(...m.car.map(c => Math.max(-c.hr20[0], c.hr20[1])));
  check('dotiki s posnetka: vidno vrtenje v povprečju vsaj za tretjino manjše kot s sunki', v(M, hr) < 0.67 * v(P, hr), `${v(P, hr).toFixed(0)} -> ${v(M, hr).toFixed(0)} °/s`);
  // zadek-bok-41: nos zdrsne mimo vogala, ki se odpira; pri malo drugačni hitrosti, zamiku in kotu je ta številka 2 do 12 (prejšnji stik 3 do 19)
  check('dotiki s posnetka: 0,3 s po dotiku se avta ne razmikata in ne silita več skupaj (−5 do 7 km/h; ob odprtem vogalu do 12)', L.every(m => m.vn[2] > -5 && m.vn[2] < (m.n === 'zadek-bok-41' ? 12 : 7)), L.map(m => m.vn[2].toFixed(0)).join(' ')); }
// škatli avtov se prekrivata za zmečkano pločevino obeh (ta ostane zmečkana: core.js, kRec); vr = koliko sta drug v drugem čez njo
// vrsta osmih avtov: na koncu toliko kot pri prejšnjem stiku (6 cm); podrobno jo z ograjo in gnečo preveri tests/kup-avtov.test.js
check('prekrivanje čez zmečkano pločevino: med mečkanjem do 30 cm, na koncu največ 3 cm (vrsta osmih 6)', vsi.every(m => m.vrMax <= 30 && m.vrEnd <= (m.n.startsWith('kolona') ? 6 : 3)), 'največ ' + naj(vsi, m => m.vrMax) + ' cm, na koncu ' + naj(vsi, m => m.vrEnd) + ' cm');
check('škatli avtov: ob strani in od zadaj do 40 cm, čelni in T-trk do 1 m', vsi.every(m => m.ovMax <= (m.grp === 'mocan' ? 100 : 40)), 'največ ' + naj(vsi, m => m.ovMax) + ' cm');
check('T-trk 70 km/h: nos in bok ostaneta zmečkana, avta se zagozdita in se ne razrineta (škatli po 2 s še vsaj 40 cm druga v drugi)', M['t-trk-70'].ovEnd >= 40 && M['t-trk-70'].ovEnd <= M['t-trk-70'].ovMax, `${M['t-trk-70'].ovMax.toFixed(0)} -> ${M['t-trk-70'].ovEnd.toFixed(0)} cm`);
check('ena poškodba na udarec (karoserija jo dobi ob dotiku, naslon je ne ponavlja)', par.every(m => m.blows.every(b => b <= 1)) && ['zadek-50', 'celni-60', 't-trk-70'].every(n => M[n].blows.every(b => b === 1)) && M.porivanje.blows.every(b => b === 0));
// nos, zasukan za kakšno stopinjo, se boka dotakne najprej z enim vogalom, korak za njim še z drugim (največja globina tam preskoči): do 29. 12. se je tak trk štel dvakrat
{ const zasukan = (v, st) => ({ n: `t-trk-${v}-zasuk-${st}`, grp: 'mocan', mk: (Rg, p) => { const V = v / 3.6, a = st * Math.PI / 180, m = Rg.H.mkCar('sovadirka', { v: 0 }).m;
    return { cars: [Rg.car('sovadirka', -((m.wid + m.len + m.wid * Math.sin(a)) / 2 + 0.3 + p * V * T.DT), 0, a, V, true), Rg.car('sovadirka', 0, 0, Math.PI / 2, 0, false)], I: [(t) => ({ thr: t == null ? 'hold' : 0 }), () => ({ thr: 0 })] }; } });
  const L = []; for (const v of [90, 120]) for (const st of [0.5, 2, 5]) { const cs = zasukan(v, st), n = [0, 0]; for (let k = 0; k < 8; k++) T.run(C, R, cs, k / 8, 6, 0.6).blows.forEach((b, i) => { n[i] = Math.max(n[i], b); }); L.push([v + '/' + st, n.join('+')]); }
  const slab = L.filter(x => x[1] !== '1+1'); check('T-trk 90 in 120 km/h z malo zasukanim nosom: vogal, ki se dotakne korak za prvim, ni nov udarec', !slab.length, izjema(!slab.length, slab.map(x => x.join(' ')).join(', '))); }

// ---- porivanje, zagozditev, mase, gneča
{ const r = T.run(C, R, primer('porivanje'), 0.3, 6, 2, 2), v = r.rows.map(x => x[2]), pol = v.slice(v.length >> 1);
  check('porivanje od zadaj: avta ostaneta skupaj brez poskakovanja', M.porivanje.touch > 1.95 && Math.max(...pol.map(Math.abs)) < 0.6 && M.porivanje.car[1].dv > 2, `${M.porivanje.touch.toFixed(2)} s v dotiku, razlika hitrosti do ${Math.max(...pol.map(Math.abs)).toFixed(2)} km/h`); }
check('čelni in T-trk: avta se zagozdita (po 0,3 s največ 6 km/h narazen, prej do 32)', ['celni-60', 'celni-60-zamik', 't-trk-70', 't-trk-70-vozi'].every(n => M[n].vn[2] > -6), ['celni-60', 'celni-60-zamik', 't-trk-70', 't-trk-70-vozi'].map(n => (-M[n].vn[2]).toFixed(0)).join(' ') + ' km/h');
{ const [a, b] = M['cisterna-60'].car.map(c => c.dv), [d, t] = M['dirkalnik-v-tovornjak'].car.map(c => c.dv);
  check('različne mase: cisterna in tovornjak se komaj premakneta, lažji avto dobi večino sunka', a > 20 * b && b > 0 && d > 3 * t && t > 0, `${a.toFixed(0)} : ${b.toFixed(1)} km/h; ${d.toFixed(0)} : ${t.toFixed(1)}`); }
{ const L = ['gneca-3', 'gneca-5'], w = (Q, n) => Math.max(...Q[n].car.map(c => Math.max(-c.hr20[0], c.hr20[1])));
  check('gneča 3 in 5 avtov: brez prehajanja drug skozi drugega in brez tresenja', L.every(n => M[n].ovMax < 35 && M[n].vrEnd < 3 && w(M, n) < 40), L.map(n => `${n}: ${M[n].ovMax.toFixed(0)}/${M[n].vrEnd.toFixed(0)} cm, vrtenje ${w(P, n).toFixed(0)} -> ${w(M, n).toFixed(0)} °/s`).join('; ')); }

// ---- naključni pari: katera koli modela brez priklopnika, katera koli hitrost in kot (isto seme da iste pare; tabela: posnetek.js --pari 1500)
{ const V = T.pairs(C, R, 6, 160, 7), L = T.pairs(C, R, 6, 160, 7, true), A = V.concat(L), [PV, PL] = zStk(C, 0, () => [T.pairs(C, R, 6, 160, 7), T.pairs(C, R, 6, 160, 7, true)]);
  const najv = (f) => Math.max(...A.map(f)), hr = (m) => Math.max(...m.car.map(c => Math.max(-c.hr20[0], c.hr20[1]))), sred = (Q) => Q.map(hr).sort((a, b) => a - b)[Q.length >> 1];
  check('naključni pari: številke končne, energija nikoli nad začetno, gibalna količina ostane', A.length > 100 && A.every(m => !m.nan && m.over < 1e-3 && m.mom < 1e-6), `${V.length} in ${L.length} lahkih dotikov`);
  check('naključni pari: nihče ne gre skozi drugega (škatli do 1,2 m; čez zmečkano pločevino po 1,6 s do 30 cm, pri 9 od 10 do 3 cm)', A.every(m => m.ovMax <= 120 && m.vrEnd <= 30) && A.filter(m => m.vrEnd <= 3).length >= 0.9 * A.length, `${najv(m => m.ovMax).toFixed(0)} in ${najv(m => m.vrEnd).toFixed(0)} cm, do 3 cm ${A.filter(m => m.vrEnd <= 3).length} od ${A.length}`);
  check('naključni pari: vidno vrtenje v sredini vsaj za tretjino manjše kot s sunki, pri vseh in pri lahkih', PV.length === V.length && sred(V) < 0.67 * sred(PV) && sred(L) < 0.67 * sred(PL), `${sred(PV).toFixed(0)} -> ${sred(V).toFixed(0)}, lahki ${sred(PL).toFixed(0)} -> ${sred(L).toFixed(0)} °/s`); }

// ---- ponovljivost, vrstni red, meje
const dva = (cs, p, o) => js(T.run(C, R, cs, p, 6, 1.5)) === js(T.run(C, R, cs, p, 6, 1.5));
check('ponovitev da isti izid do zadnje števke', ['bok-31', 'zadek-bok-41', 'gneca-5'].every(n => dva(primer(n), 0.35)));
{ // isti trk, avta v obrnjenem vrstnem redu: kdo je »a« in kdo »b«, ne sme biti vidno
  const zam = (cs) => ({ n: cs.n, mk: (R, p) => { const s = cs.mk(R, p); return { cars: [s.cars[1], s.cars[0]], I: [s.I[1], s.I[0]] }; } });
  const w = (x, k) => x.car[k].w, sprem = (a, b, k, l) => Math.max(Math.abs(a.car[k].dv - b.car[l].dv), Math.abs(w(a, k)[0] - w(b, l)[0]), Math.abs(w(a, k)[1] - w(b, l)[1]));
  const L = ['bok-zadaj-20', 'bok-27', 'zadek-50', 't-trk-70-vozi', 'celni-60-zamik', 'cisterna-60'].map(n => { const a = T.run(C, R, primer(n), 0.2, 6, 0.5), b = T.run(C, R, zam(primer(n)), 0.2, 6, 0.5); return Math.max(sprem(a, b, 0, 1), sprem(a, b, 1, 0)); });
  check('vrstni red avtov ni pomemben (hitrosti in vrtenje)', Math.max(...L) < 0.01, L.map(x => x.toFixed(4)).join(' ') + ' km/h, °/s');
  const z = T.run(C, R, primer('celni-60-zamik'), 0.2, 6, 0.5); check('enaka avta se v zamaknjenem čelnem trku zavrtita enako', sprem(z, z, 0, 1) < 0.05, `${w(z, 0)[0].toFixed(1)} in ${w(z, 1)[0].toFixed(1)} °/s`); }
{ const Rc = T.rig(C, 'cs'), Rbc = T.rig(brez.C, 'cs'), Rb = T.rig(brez.C, 'nova'), L = ['bok-31', 'zadek-bok-41', 'gneca-3'].map(primer);
  check('Klasična: do zadnje števke kot brez modula', L.every(cs => js(T.run(C, Rc, cs, 0.4, 6, 1.5)) === js(T.run(brez.C, Rbc, cs, 0.4, 6, 1.5))));
  for (const cv of [1, 2, 3, 4, 5]) check(`način trkov ${cv}: Nova in Klasična do zadnje števke kot brez modula`, L.every(cs => js(T.run(C, R, cs, 0.4, cv, 1)) === js(T.run(brez.C, Rb, cs, 0.4, cv, 1)) && js(T.run(C, Rc, cs, 0.4, cv, 1)) === js(T.run(brez.C, Rbc, cs, 0.4, cv, 1)))); }
{ const c = R.H.mkCar('sovadirka', { v: 100 }); c.stkN = 2; c.nvKs = 5; c.place(0, 0, 0); check('place() pobriše stik', c.stkN === 0 && c.nvKs === 0); }
{ // mehki dotik, medtem ko avto še zanaša sunek v zid (nvKt teče, nvKs še nikoli zapisan)
  let A = null; T.run(C, R, { n: 'po-zidu', mk: (q, p) => { const s = primer('zadek-50').mk(q, p); A = s.cars; return { cars: A, I: s.I.map((f, k) => (t) => { if (t == null) A[k].nvKt = 0.3; return f(t); }) }; } }, 0.3, 6, 0.1);
  check('dotik takoj po sunku v zid: hitrost udarca je številka', A.every(c => c.nvKs > 5), A.map(c => (+c.nvKs).toFixed(1)).join(' in ') + ' m/s'); }
{ // bok, zmečkan na dveh mestih (trka pri 70 km/h, 36 % dolžine pred sredino in za njo), nato se tretji avto s hitrostjo hoje dotakne boka: v vdrtini gre
  // do zmečkane pločevine, sredi med njima in ob strani ga ustavi cela (core.js kRec, kZl)
  const bok = (s3) => { let naj = 0, kon = 0; const ID = 'sovadirka';
    T.run(C, R, { n: 'dve-vdrtini', secs: 4, mk: (q) => {
      const B = q.car(ID, 0, 0, Math.PI / 2, 0, false), M = B.m, V = [70, 70, 8], pot = [-0.36, 0.36, s3], A = V.map((_, j) => q.car(ID, -40 - 20 * j, 40, 0, 0, false)); let k = -1, n = 0;
      const stoj = (c, x, z, h, v) => { c.place(x, z, h); c.vx = v; c.vz = c.r = 0; };
      return { cars: [B, ...A], I: [() => {
        const t = n++ / 120; if (t >= (k + 1) * 1.2 && k < 2) { if (k >= 0) stoj(A[k], -200, 40 * k, 0, 0); k++; stoj(B, 0, 0, Math.PI / 2, 0); stoj(A[k], -(M.wid / 2 + M.len / 2 + 0.3), pot[k] * M.len, 0, V[k] / 3.6); }
        if (k === 2) { const o = T.boxOv(A[2], B); kon = o ? o.pen * 100 : 0; naj = Math.max(naj, kon); } return { thr: 0 }; }, ...A.map(() => () => ({ thr: 0 }))] }; } }, 0, 6, 4.4);
    return [naj, kon]; };
  const sr = bok(0), vd = bok(-0.36);
  check('zmečkan bok: cela pločevina med dvema vdrtinama drži (počasen avto do 8 cm), v vdrtini gre avto globlje (nad 15 cm)', sr[0] > 0 && sr[0] <= 8 && vd[0] > 15 && vd[1] > 15, `sredina ${sr.map(x => x.toFixed(0)).join('/')} cm, vdrtina ${vd.map(x => x.toFixed(0)).join('/')} cm`);
}
{ // togi karoseriji dirkalnikov (formula, LM): stisnjene pločevine ni, zato zlezeta druga v drugo manj kot običajna avta (D_TOG)
  const togi = (id, v, w, h) => ({ n: 'togi', mk: (q, p) => { const A = q.car(id, 0, 0, 0, v / 3.6, true), L = h ? (A.m.len + A.m.wid) / 2 : A.m.len, g = (t) => ({ thr: t == null ? 'hold' : 0 });
    return { cars: [A, q.car(id, L + 0.3 + p * (v - w) / 3.6 * DT, h ? 0 : 0.1 * A.m.wid, h, w / 3.6, false)], I: [g, g] }; } });
  const L = ['formula', 'lm'].flatMap(id => [[180, 85, 0], [80, 0, Math.PI / 2]].map(o => { const r = [0, 1, 2, 3, 4, 5, 6, 7].map(k => T.run(C, R, togi(id, ...o), k / 8, 6, 2)); return [Math.max(...r.map(x => x.ovMax)), Math.max(...r.map(x => x.ovEnd)), r.every(x => x.hit)]; }));
  check('dirkalnika (formula, LM) od zadaj pri 95 km/h razlike in v bok pri 80: med trkom do 25 cm drug v drugem, na koncu nič', L.every(x => x[2] && x[0] < 25 && x[1] < 3), L.map(x => `${x[0].toFixed(1)} → ${x[1].toFixed(1)}`).join(', ') + ' cm'); }

// ---- priklopnik (cisterna in cestni vlak z dvema cisternama): njegova karoserija se trči mehko kot avto. Dotike priklopnikov vodi
// dirka (Race._tlStep), zato tu teče dirka za silo brez zidov; telesa v vrsti: vlačilec, cisterna, druga cisterna, za njimi avto
{ const deli = (c) => [c, c.tl, c.tl && c.tl.next].filter(Boolean), hitro = (c, v, vz) => { for (const b of deli(c)) { b.vx = v / 3.6; b.vz = vz || 0; } return c; };
  const vozi = (core, phys, stk, mk, secs, pred) => zStk(core, stk, () => {
    const rg = T.rig(core, phys), log = core.HITS.log, r0 = Math.random; Math.random = () => 0.5; core.setTest({ cv: 6 });
    const cars = mk(rg), B = cars.flatMap(deli), st = { cars, track: Object.assign({}, rg.H.plane, { free: [-1e6, 1e6, -1e6, 1e6] }) };
    const q = { B, dv: B.map(() => []), w: B.map(() => 0), udarci: B.map(() => 0), nad: 0, ov: 0, ovK: 0, mehko: 0, sled: [] }; let vsota = 0;
    const E = () => B.reduce((e, b) => e + 0.5 * b.m.mass * (b.vx * b.vx + b.vz * b.vz) + 0.5 * b.I * b.w * b.w, 0);
    core.HITS.log = (c) => { q.udarci[B.indexOf(c)]++; };
    try { for (let k = 0; k < secs / DT; k++) {
      for (const c of cars) rg.H.step(c, { st: 0, thr: 0, brk: 0 });
      if (pred) pred(k, cars, B);
      const e = E(), v = B.map(b => [b.vx, b.vz]);
      for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) core.carCollide(cars[i], cars[j]);
      core.Race.prototype._tlStep.call(st, DT, false);
      vsota += E() - e; q.nad = Math.max(q.nad, vsota); q.ovK = 0;
      B.forEach((b, i) => { q.dv[i].push(Math.hypot(b.vx - v[i][0], b.vz - v[i][1])); q.w[i] = Math.max(q.w[i], Math.abs(b.w) * 57.3); if (b.stkN > 0) q.mehko++; });
      cars.forEach((a, i) => cars.slice(i + 1).forEach(b => deli(a).forEach(x => deli(b).forEach(y => { q.ovK = Math.max(q.ovK, core.kVrz(x, y)); })))); q.ov = Math.max(q.ov, q.ovK);
      q.sled.push(B.map(b => [b.x, b.z, b.h, b.vx, b.vz, b.w]));
    } } finally { core.HITS.log = log; core.setTest(null); Math.random = r0; }
    q.stk = B.map(b => b.stkN || 0); q.nan = !q.sled.every(L => L.every(b => b.every(Number.isFinite)));
    q.korak = q.dv.map(L => Math.max(...L) / (L.reduce((a, x) => a + x, 0) || 1)); q.korakov = q.dv.map(L => L.filter(x => x > 0.01).length); return q; });
  const zadnji = (t) => t.tl.next || t.tl, zadaj = (id, vt, v, dz) => (g) => { const t = hitro(g.car(id, 0, 0, 0, 0, false), vt), B = zadnji(t); return [t, g.car('sovadirka', B.x - B.m.len / 2 - 2.6, dz, 0, v / 3.6, true)]; };
  const vBok = (id, v) => (g) => { const t = g.car(id, 0, 0, 0, 0, false), B = zadnji(t); return [t, g.car('sovadirka', B.x, B.z - B.m.wid / 2 - 2.6, Math.PI / 2, v / 3.6, true)]; };
  const dva = (g) => { const t = hitro(g.car('cisterna', 0, 0, 0, 0, false), 60); return [t, hitro(g.car('cisterna', 0, t.m.wid + 1.6, -0.2, 0, false), 60)]; };
  // vzporedni, 5 cm narazen, druga vsa (vlačilec in cisterna) 2,5 m/s proti prvi: priklopnika se sama pritisneta drug ob drugega
  const obSebi = (g) => { const t = hitro(g.car('cisterna', 0, 0, 0, 0, false), 60); return [t, hitro(g.car('cisterna', 0, t.m.wid + 0.05, 0, 0, false), 60, -2.5)]; };
  const P = [['od zadaj 80 v 40', zadaj('cisterna', 40, 80, 0.2)], ['od zadaj z zamikom', zadaj('cisterna', 40, 80, 1.3)], ['v bok 60', vBok('cisterna', 60)], ['v bok 120', vBok('cisterna', 120)],
    ['druga cisterna od zadaj', zadaj('zrcalni', 40, 80, 0.2)], ['druga cisterna v bok', vBok('zrcalni', 60)]].map(([n, mk]) => ({ n, zdaj: vozi(C, 'nova', 1, mk, 1.2), prej: vozi(C, 'nova', 0, mk, 1.2) }));
  const avto = (q) => q.B.length - 1, tl = (q) => q.B.length - 2, naj = (f) => Math.max(...P.map(f)), naj0 = (f) => Math.min(...P.map(f));
  check('priklopnik: trk avta se razlije čez vsaj 0,08 s, največji korak do 45 % (s sunkom vsaj 85 %)', P.every(p => p.zdaj.korakov[avto(p.zdaj)] >= 10 && p.zdaj.korak[avto(p.zdaj)] <= 0.45 && p.prej.korak[avto(p.prej)] >= 0.85),
    `${P.map(p => p.zdaj.korakov[avto(p.zdaj)]).join(' ')} korakov, do ${(100 * naj(p => p.zdaj.korak[avto(p.zdaj)])).toFixed(0)} % (prej od ${(100 * naj0(p => p.prej.korak[avto(p.prej)])).toFixed(0)} %)`);
  check('priklopnik: energija vseh teles od začetka dotika nikoli ne zraste, vse številke končne', P.every(p => p.zdaj.nad < 1e-3 && !p.zdaj.nan), `največ ${naj(p => p.zdaj.nad).toFixed(3)} J`);
  check('priklopnik: prekrivanje čez zmečkano pločevino do 60 cm, po 1,2 s največ 3 cm', P.every(p => p.zdaj.ov <= 0.6 && p.zdaj.ovK <= 0.03), `${(100 * naj(p => p.zdaj.ov)).toFixed(0)} in ${(100 * naj(p => p.zdaj.ovK)).toFixed(0)} cm`);
  const zas = P.filter(p => /zadaj/.test(p.n)); check('priklopnik: po trku od zadaj ga ne vrže v zasuk (avto do 40 °/s, s sunkom nad 130 °/s)', zas.every(p => Math.max(p.zdaj.w[avto(p.zdaj)], p.zdaj.w[tl(p.zdaj)]) <= 40 && p.prej.w[avto(p.prej)] >= 130),
    zas.map(p => `${p.prej.w[avto(p.prej)].toFixed(0)} → ${p.zdaj.w[avto(p.zdaj)].toFixed(0)}`).join(', ') + ' °/s');
  check('priklopnik: ena poškodba na udarec, stik po ločitvi ugasne', P.every(p => p.zdaj.udarci[avto(p.zdaj)] === 1 && p.zdaj.udarci[tl(p.zdaj)] === 1 && p.zdaj.stk.every(n => n === 0) && p.zdaj.mehko >= 10));
  // drugi udarec v isti priklopnik (avto se po 1 s vrne z isto hitrostjo) je nov udarec: ura njegovega stika teče v tlStep
  const dvakrat = vozi(C, 'nova', 1, zadaj('cisterna', 40, 80, 0.2), 2.2, (k, cars, B) => { if (k === 120) { const c = cars[1], b = B[1]; c.x = b.x - Math.cos(b.h) * (b.m.len / 2 + 2.6); c.z = b.z - Math.sin(b.h) * (b.m.len / 2 + 2.6); c.h = c.nvAr = b.h; c.vx = 80 / 3.6 * Math.cos(b.h); c.vz = 80 / 3.6 * Math.sin(b.h); c.w = 0; if (c.nvWo != null) c.nvWo = 0; } });
  check('priklopnik: drugi trk po 1 s je nov udarec', dvakrat.udarci[1] === 2 && dvakrat.udarci[2] === 2, `${dvakrat.udarci.slice(1).join(' in ')} poškodbi`);
  { const n1 = vozi(C, 'nova', 1, dva, 1.5), n2 = vozi(C, 'nova', 1, obSebi, 1);
    check('dve cisterni ob sebi: v Novi se naslonita mehko', n1.mehko > 20 && n2.mehko > 20 && Math.max(n1.nad, n2.nad) < 1e-3 && Math.max(n1.ov, n2.ov) < 0.3, `${n1.mehko} in ${n2.mehko} korakov, ${(100 * Math.max(n1.ov, n2.ov)).toFixed(0)} cm`);
    const kl = (mk, stk, s, pred) => vozi(C, 'cs', stk, mk, s, pred), isto = [dva, obSebi, zadaj('cisterna', 40, 80, 0.2)].map(mk => { const a = kl(mk, 1, 1), b = kl(mk, 0, 1); return a.mehko === 0 && js(a.sled) === js(b.sled) && Math.max(...a.dv[1]) > 0.01; });
    check('priklopniki v Klasični: do zadnje števke kot s sunkom v enem koraku', isto.every(Boolean), isto.join(' '));
    const vsili = kl(obSebi, 1, 1, (k, cars) => { for (const c of cars) c.tl.nv.on = true; }); check('  kontrola: priklopnika z oznako Nove bi se v istem prizoru naslonila mehko', vsili.mehko > 0 && js(vsili.sled) !== js(kl(obSebi, 0, 1).sled)); }
  { const t = R.car('zrcalni', 0, 0, 0, 0, false); t.tl.stkN = 1; t.tl.next.stkN = 2; t.place(0, 0, 0); check('place() pobriše stik priklopnikov', t.tl.stkN === 0 && t.tl.next.stkN === 0); } }

// ---- nagib karoserije ob trku (samo slika: jedro sešteva, kar so avtu dali sunki, stkX in stkZ; render.js crashLean jih poda TRKI_STIK.nagib)
{ const sledi = (cs, cv, rg, o) => { let A = null; const L = [];
    T.run(C, rg || R, { n: cs.n, mk: (q, p) => { const s = cs.mk(q, p); A = s.cars; return { cars: A, I: s.I.map((f, k) => { L[k] = []; return (t) => { const c = A[k]; if (t != null || !L[k].length) L[k].push([c.stkX || 0, c.stkZ || 0, c.h]); return f(t); }; }) }; } }, 0.3, cv, o || 1.5);
    return { A, L }; };
  // nagib pri toliko slikah na sekundo: [r, p] v stopinjah (r > 0 streha na +stran, p > 0 nos gor)
  const slike = (L, hz, sw = 1) => { const N = { r: 0, rw: 0, p: 0, pw: 0 }, n = 120 / hz, out = []; let P = L[0];
    for (let i = n; i < L.length; i += n) { const q = L[i], x = q[0] - P[0], z = q[1] - P[1], c = Math.cos(q[2]), s = Math.sin(q[2]); S.nagib(N, x * c + z * s, z * c - x * s, 1 / hz, sw); out.push([N.R * 57.3, N.P * 57.3]); P = q; } return out; };
  const vrh = (O, k) => O.reduce((m, x) => Math.abs(x[k]) > Math.abs(m) ? x[k] : m, 0), bok = (L) => { const q = L[L.length - 1], h = L[1][2]; return q[1] * Math.cos(h) - q[0] * Math.sin(h); };
  const Z = sledi(primer('zadek-50'), 6), T70 = sledi(primer('t-trk-70'), 6), LB = sledi(primer('bok-27'), 6), zO = Z.L.map(l => slike(l, 60)), tO = slike(T70.L[1], 60), lO = LB.L.map(l => slike(l, 60));
  check('nagib: kar sunki dajo enemu, vzamejo drugemu', Z.A[0].stkX < -3 && Math.hypot(Z.A[0].m.mass * Z.A[0].stkX + Z.A[1].m.mass * Z.A[1].stkX, Z.A[0].m.mass * Z.A[0].stkZ + Z.A[1].m.mass * Z.A[1].stkZ) < 40, `${Z.A.map(c => c.stkX.toFixed(2)).join(' in ')} m/s`);
  check('nagib: trk od zadaj, zadetemu gre nos gor, tistemu, ki zadene, dol', vrh(zO[1], 1) > 1 && vrh(zO[0], 1) < -1, zO.map(o => vrh(o, 1).toFixed(1)).join(' in ') + '°');
  check('nagib: trk v bok, streha gre proti tistemu, ki zadene (karoserija zaostane za sunkom)', Math.abs(vrh(tO, 0)) > 1 && vrh(tO, 0) * bok(T70.L[1]) < 0 && lO.every((o, k) => vrh(o, 0) * bok(LB.L[k]) < 0), [tO, ...lO].map(o => vrh(o, 0).toFixed(1)).join(', ') + '°');
  const vse = T.CASES.filter(cs => cs.grp !== 'gneca').flatMap(cs => sledi(cs, 6).L), meja = (sw) => vse.every(l => slike(l, 60, sw).every(x => Math.abs(x[0]) <= S.NR * 57.31 * sw && Math.abs(x[1]) <= S.NP * 57.31 * sw));
  check('nagib: v vseh primerih v mejah karoserije, tudi pri mehkem tovornjaku', meja(1) && meja(1.6));
  { const l = Z.L[1], k = slike(l, 60), do1 = k.slice(66).every(x => Math.abs(x[1]) < 0.1 * vrh(k, 1)); check('nagib: karoserija se umiri v približno sekundi', do1, k.filter((_, i) => i % 6 === 5).slice(0, 14).map(x => x[1].toFixed(1)).join(' ')); }
  { const v = [30, 60, 120].map(hz => [vrh(slike(Z.L[1], hz), 1), vrh(slike(T70.L[1], hz), 0)]), ok = [0, 1].every(j => v.every(x => Math.abs(x[j] / v[2][j] - 1) < 0.15)); check('nagib: enak pri 30, 60 in 120 slikah na sekundo', ok, v.map(x => x.map(y => y.toFixed(2)).join('/')).join(', ') + '°'); }
  const nic = (A) => A.every(c => c.stkX === undefined && c.stkZ === undefined), Rc = T.rig(C, 'cs'), D = ['zadek-50', 'bok-27'].map(primer);
  check('nagib: Klasična, načini 1–5 in sunek v enem koraku ga nimajo', D.every(cs => nic(sledi(cs, 6, Rc, 0.5).A) && [1, 2, 3, 4, 5].every(cv => nic(sledi(cs, cv, R, 0.5).A)) && nic(zStk(C, 0, () => sledi(cs, 6, R, 0.5).A)))); }

// ---- avto med drugim avtom in ograjo: cela dirka na ravnini z ograjo (core.js kPins in kMir; tabela: node tools/trki/pripet.js)
{ const O = require('../tools/trki/pripet.js'), Ro = O.rig(C, 'nova'), mer = (n) => O.measure(C, Ro, O.CASES.find(c => c.n === n), 6), cm = (L, f) => L.map(x => f(x).toFixed(0)).join(' ');
  const imena = ['pritisk-100', 'pritisk-60', 'trije-ob-steni', 'tovornjak-ob-steni', 'nos-v-steno-60', 'bok-ob-steni-70'], Q = imena.map(mer), L = Q.slice(0, 4), L0 = zStk(C, 0, () => imena.slice(0, 4).map(mer));
  check('ob ograji: nihče ne gre skoznjo, energija brez plina ne zraste, številke končne', Q.every(x => x.hit && !x.nan && x.og < 1 && (x.eng || x.E < 100.1)), 'največ ' + Math.max(...Q.map(x => x.og)).toFixed(1) + ' cm');
  check('ob ograji: pritisnjena avta sta čez zmečkano pločevino drug v drugem do 7 cm (s sunki več kot dvakrat toliko), na koncu nič', L.every((x, i) => x.vr <= 7 && x.vrE < 1 && L0[i].vr > 2 * x.vr), `${cm(L0, x => x.vr)} -> ${cm(L, x => x.vr)} cm`);
  check('ob ograji: stisnjeni avto ne niha (največ 2 obrata vrtenja nad 15 °/s), v enem koraku ga ne prestavi za več kot 3 cm', Q.every(x => x.obr <= 2 && x.skok <= 3), `${cm(Q, x => x.obr)}; ${Q.map(x => x.skok.toFixed(1)).join(' ')} cm`); }

// ---- avto sam v trdo ograjo (core.js zNov, zDaj; ravnina z ograjo iz tools/trki/pripet.js, avto brez vnosov; tabela kotov: node tools/trki/zid.js)
{ const O = require('../tools/trki/pripet.js'), SM = require('./lib/sim.js'), ro = {};
  const zid = (kot, kmh, o = {}) => zStk(C, o.stk != null ? o.stk : 1, () => {
    const R0 = Math.random, f = o.phys || 'nova', a = kot / 57.2958; Math.random = SM.seeded(64); C.setTest({ cv: o.cv || 6, ...(o.zk != null ? { zk: o.zk } : {}) });
    try {
      const Ro = ro[f] || (ro[f] = O.rig(C, f)), id = o.id || 'rally', m = Ro.model(id), L = [];
      const { r, cars: [c] } = Ro.race([{ id, s: 0, d: Ro.W - 0.3 - m.len / 2 * Math.sin(a) - m.wid / 2 * Math.cos(a), th: a, v: kmh / 3.6 }]);
      const cez = () => { const p = [c.x, c.z]; let q = -1e9; c.corners.forEach((k) => { c.x = p[0] + k[0] * Math.cos(c.h) - k[1] * Math.sin(c.h); c.z = p[1] + k[0] * Math.sin(c.h) + k[1] * Math.cos(c.h); q = Math.max(q, Ro.off(c) - Ro.W); }); c.x = p[0]; c.z = p[1]; return q; };
      for (let i = 0, t = 0; i < 240 + 120 * (o.secs || 1) && t < 120 * (o.secs || 1); i++) { c.inSteer = c.inBrk = c.inHand = 0; c.inThr = o.plin && t ? 1 : 0; r.step(DT); if (t || !Number.isNaN(c.wallX)) { t++; L.push([c.x, c.z, c.h, c.vx, c.vz, c.w, c.dmg, Ro.vn(c), cez(), -Ro.room(c)]); } }
      const n = L.findIndex(q => q[7] <= 0), e = L[L.length - 1];
      return { L, n, tc: n / 120 * 1000, v1: L[0][7] * 3.6, vn: Math.min(...L.slice(n, n + 24).map(q => q[7])) * 3.6, v: Math.hypot(e[3], e[4]) * 3.6, w: Math.max(...L.map(q => Math.abs(q[5]))) * 57.3, dmg: e[6] * 100, box: Math.max(...L.map(q => q[8])) * 100, ploc: Math.max(...L.map(q => q[9])) * 100 };
    } finally { Math.random = R0; C.setTest(null); } });
  const ZL = [[90, 60], [90, 100], [90, 150], [60, 90], [30, 60], [30, 120], [15, 90]], Q = ZL.map(z => zid(...z)), Q0 = ZL.map(z => zid(...z, { stk: 0 })), cl = (L, f, d = 0) => L.map(x => f(x).toFixed(d)).join(' ');
  check('stena: naravnost pločevina popušča 0,05–0,15 s (s sunki do dva koraka), odboj do 0,1', Q.slice(0, 3).every((x, k) => x.tc >= 50 && x.tc <= 150 && Q0[k].tc < 20 && -x.vn <= 0.1 * ZL[k][1]), `${cl(Q0.slice(0, 3), x => x.tc)} -> ${cl(Q.slice(0, 3), x => x.tc)} ms, nazaj ${cl(Q.slice(0, 3), x => -x.vn, 1)} km/h`);
  check('stena: hitrost po trku in škoda kot s sunkom v enem koraku, vrtenje nikoli hitrejše', Q.every((x, k) => Math.abs(x.v - Q0[k].v) < 1 && Math.abs(x.dmg - Q0[k].dmg) < 0.3 && x.w <= Q0[k].w + 1), `${cl(Q0, x => x.v)} -> ${cl(Q, x => x.v)} km/h; ${cl(Q0, x => x.w)} -> ${cl(Q, x => x.w)} °/s`);
  check('stena: čez črto ograje gre okvir samo za zmečkano pločevino (naravnost 30–60 cm), ta največ 5 cm, na koncu nič', Q.every(x => x.ploc <= 5 && x.L[x.L.length - 1][9] < 0.005) && Q.slice(0, 3).every(x => x.box > 30 && x.box < 60), `okvir ${cl(Q, x => x.box)} cm, pločevina ${cl(Q, x => x.ploc, 1)} cm`);
  { const V = [], tocno = (o) => [[90, 100], [30, 120]].every(z => js(zid(...z, o).L) === js(zid(...z, { ...o, stk: 0 }).L)); for (const o of [{ phys: 'cs' }, ...[1, 2, 3, 4, 5].map(cv => ({ cv })), { zk: 0 }]) if (!tocno(o)) V.push(js(o));
    check('stena: Klasična, načini 1–5 in »Podrobnosti poškodb: Preproste« do zadnje števke kot s sunkom v enem koraku', V.length === 0, V.join(' ')); }
  { const W = [], mx = [0, 0]; for (const id of ['rally', 'miska', 'mravlja', 'hudournik', 'cisterna', 'goljat', 'zrcalni']) for (const z of [[90, 120], [60, 90], [15, 120]]) { const x = zid(...z, { id, plin: 1, secs: 2.5 }), e = x.L[x.L.length - 1];
      mx[0] = Math.max(mx[0], x.ploc); mx[1] = Math.max(mx[1], x.box); if (x.L.some(q => q.some(y => !Number.isFinite(y))) || x.ploc > 12 || x.box > 75 || e[9] > 0.02) W.push(`${id} ${z.join('/')}: ${x.ploc.toFixed(1)} cm`); }
    check('stena: lahki, težki in priklopniki s polnim plinom po trku ne gredo skoznjo, številke končne', W.length === 0, W.join('; ') || `okvir do ${mx[1].toFixed(0)} cm, pločevina do ${mx[0].toFixed(0)} cm`); }
  // 120 naključnih trkov (vsi avti brez priklopnikov in motorjev, ukrivljen volan, plin, zavore, vrtenje): kolikor avto v enem koraku prestavi ograja, brez poti, ki jo naredi hitrost
  { const Ro = O.rig(C, 'nova'), rnd = SM.seeded(4), avti = C.MODELS.filter(m => !m.semi && m.body !== 'moto').map(m => m.id), L = [], R0 = Math.random; Math.random = SM.seeded(9); C.setTest({ cv: 6 });
    try { for (let n = 0; n < 120; n++) {
      const m = Ro.model(avti[Math.floor(rnd() * avti.length)]), va = (8 + 42 * rnd()) / 57.2958, th = va + (rnd() * 2 - 1) * 30 / 57.2958, v = (60 + 120 * rnd()) / 3.6, w = (rnd() * 2 - 1) * 2;
      const vnos = [rnd() < 0.5 ? rnd() * 2 - 1 : 0, rnd() < 0.3 ? 1 : 0, rnd() < 0.3 ? 1 : 0, rnd() < 0.1 ? 1 : 0], ext = m.len / 2 * Math.abs(Math.sin(th)) + m.wid / 2 * Math.abs(Math.cos(th));
      const { r, cars: [c] } = Ro.race([{ id: m.id, s: 0, d: Ro.W - 0.4 - ext, th, v: 0 }]), i = Ro.T.idx(c.q.s), tx = Math.cos(Ro.hd), tz = Math.sin(Ro.hd), nx = Ro.T.nx[i], nz = Ro.T.nz[i], x = { id: m.id, t: 0, j: 0 };
      c.vx = (tx * Math.cos(va) + nx * Math.sin(va)) * v; c.vz = (tz * Math.cos(va) + nz * Math.sin(va)) * v; c.w = w;
      for (let k = 0; k < 260 && x.t < 170; k++) { [c.inSteer, c.inBrk, c.inThr, c.inHand] = vnos; const o0 = Ro.off(c), v0 = Ro.vn(c); r.step(DT); if (x.t || !Number.isNaN(c.wallX)) x.t++; x.j = Math.max(x.j, o0 - Ro.off(c) - Math.max(0, -v0, -Ro.vn(c)) * DT); }
      L.push(x); } } finally { Math.random = R0; C.setTest(null); }
    const V = L.filter(x => !(x.t && x.j < 0.12)), e = L.reduce((a, b) => (b.j > a.j ? b : a));
    check('stena: v 120 naključnih trkih ograja avta v enem koraku nikoli ne prestavi za več kot 12 cm', V.length === 0, `največ ${(e.j * 100).toFixed(1)} cm (${e.id})${V.length ? '; ' + V.length + ' čez mejo' : ''}`); }
  // sredi mečkanja: reševanje avta, pavza s »Preproste«, policija, promet in splet
  { const rob = (c, Ro) => { const x = c.x, z = c.z; let q = -1e9; for (const k of c.corners) { c.x = x + k[0] * Math.cos(c.h) - k[1] * Math.sin(c.h); c.z = z + k[0] * Math.sin(c.h) + k[1] * Math.cos(c.h); q = Math.max(q, Ro.off(c) - Ro.W); } c.x = x; c.z = z; return q; };
    const sredi = (o) => zStk(C, o.stk != null ? o.stk : 1, () => { const R0 = Math.random; Math.random = SM.seeded(64); C.setTest({ cv: 6 });
      try { const Ro = O.rig(C, 'nova'), m = Ro.model(o.id || 'gad'), { r, cars: [c] } = Ro.race([{ id: m.id, s: 0, d: Ro.W - 0.3 - m.len / 2, th: Math.PI / 2, v: (o.kmh || 100) / 3.6 }]), L = []; let t = 0;
        const rr = o.race ? Object.create(r, Object.fromEntries(Object.entries(o.race).map(([k, value]) => [k, { value }]))) : null; if (o.ck) c.ck = { m: c.m.mass + 90, gl: 0, glT: 1 };
        for (let k = 0; k < 400 && t < (o.n || 60); k++) { c.inSteer = c.inBrk = c.inHand = 0; c.inThr = o.plin && t > o.po ? o.plin : 0; if (rr || o.ck) { c.step(DT, Ro.T); C.wallCollide(c, Ro.T, true, rr || r, DT); } else r.step(DT);
          if (t || !Number.isNaN(c.wallX)) t++; if (t === o.po) { o.naredi(c, Ro); L.length = 0; } if (t) L.push([c.x, c.z, c.h, c.vx, c.vz, c.w, rob(c, Ro), c.dmg]); }
        return L; } finally { Math.random = R0; C.setTest(null); } });
    const na = (c, Ro, d, v) => { const i = Ro.T.idx(c.q.s), nx = Ro.T.nx[i], nz = Ro.T.nz[i]; c.place(Ro.T.px[i] + nx * d, Ro.T.pz[i] + nz * d, Math.atan2(nz, nx)); c.vx = nx * v; c.vz = nz * v; };
    const R1 = [2, 4, 8].map(po => { const L = sredi({ po, n: 60 + po, naredi: (c, Ro) => na(c, Ro, Ro.W - 4, 0) }); return Math.max(...L.map(q => Math.hypot(q[0] - L[0][0], q[1] - L[0][1]))) * 100; });
    check('stena: avto, ki ga reševanje postavi drugam sredi mečkanja, tam miruje', R1.every(x => x < 0.5), R1.map(x => x.toFixed(1)).join(' ') + ' cm');
    const P1 = ['gad', 'panter', 'truck'].map(id => { const L = sredi({ id, po: 120, n: 420, plin: 0.5, naredi: (c, Ro) => { C.setTest({ cv: 6, zk: 0 }); na(c, Ro, Ro.W - 5, 8 / 3.6); } }); return [Math.max(...L.map(q => q[6])) * 100, L[L.length - 1][6] * 100]; });
    check('stena: ko igralec v pavzi izbere »Preproste«, se zmečkan nos ustavi na črti ograje', P1.every(x => x[0] < 5 && x[1] < 2), P1.map(x => x.map(y => y.toFixed(1)).join('/')).join(' ') + ' cm');
    const S1 = [['policija', { ck: true }], ['promet', { race: { tf: {} } }], ['splet', { race: { remotes: [1] } }]].filter(([, o]) => { const L = sredi(o); return !(L.length > 50 && L.every(q => q.every(Number.isFinite))) || js(L) !== js(sredi({ ...o, stk: 0 })); }).map(q => q[0]), mehko = js(sredi({ race: {} })) !== js(sredi({ race: {}, stk: 0 }));
    check('stena: pri policiji, v prometu in prek spleta je trk v ograjo do zadnje števke s sunkom v enem koraku, škoda tudi', S1.length === 0 && mehko, S1.join(', '));
    // nos, zmečkan v tekmeca (mehki stik je tudi tam), nato ograja: v enem koraku ga ta ne pozna (zk 0: zmečkana pločevina ne velja), sicer trči po njej (core.js wallR)
    const zmeckan = (zk, o) => zStk(C, 1, () => { const R0 = Math.random; Math.random = SM.seeded(64); C.setTest({ cv: 6 });
      try { const Ro = O.rig(C, 'nova'), { r, cars: [c] } = Ro.race([{ id: 'gad', s: 0, d: 0, th: 0, v: 25 }, { id: 'truck', s: 9, d: 1.2, th: Math.PI, v: 5 }]), rr = Object.create(r, Object.fromEntries(Object.entries(o.race || {}).map(([k, value]) => [k, { value }]))), L = [];
        for (let k = 0; k < 90; k++) r.step(DT); const n = c.corners.filter((q, j) => C.kZk(c, j, -Math.cos(c.h), -Math.sin(c.h)) > 0.05).length; if (o.ck) c.ck = { m: c.m.mass + 90, gl: 0, glT: 1 }; C.setTest({ cv: 6, zk });
        let t = 0; for (const kot of [-0.5, -0.1, 0.1, 0.5]) { na(c, Ro, Ro.W - 4, 0); c.h += kot; c.vx = Math.cos(c.h) * 14; c.vz = Math.sin(c.h) * 14; c.w = 0;
          for (let k = 0; k < 60; k++) { c.inSteer = c.inBrk = c.inHand = c.inThr = 0; c.step(DT, Ro.T); C.wallCollide(c, Ro.T, true, rr, DT); L.push([c.x, c.z, c.h, c.vx, c.vz, c.w, c.dmg]); } if (Math.hypot(c.vx, c.vz) < 7) t++; }
        return { n, t, L: js(L) }; } finally { Math.random = R0; C.setTest(null); } });
    const Z1 = [['policija', { ck: true }], ['promet', { race: { tf: {} } }], ['splet', { race: { remotes: [1] } }], ['dirka', {}]].map(([ime, o]) => { const x = zmeckan(1, o), y = zmeckan(0, o); return [ime, x.n > 0 && x.t === 4, x.L === y.L]; });
    check('stena: v prometu, prek spleta in pri policiji trk v ograjo ne pozna pločevine, zmečkane v tekmeca, v dirki jo', Z1.every(q => q[1] && q[2] === (q[0] !== 'dirka')), Z1.map(q => `${q[0]} ${q[1] ? (q[2] ? 'enako' : 'drugače') : 'ni zmečkan'}`).join(', ')); }
  // cena udarca po istem pogoju (Core.knockK): z ograjo v enem koraku po HITS.rawN1 (tabela 2. stopnje), z mehkim stikom po HITS.rawN; ko prijatelj ali promet odide, spet po njej
  { const H = C.HITS; C.setTest({ cv: 6 });
    try { const Ro = O.rig(C, 'nova'), V = []; for (const id of ['gad', 'truck', 'kaze']) {
        const { r, cars: [c] } = Ro.race([{ id, s: 0, d: 0, th: 0, v: 0 }]), rr = Object.create(r, { tf: { value: null, writable: true }, remotes: { value: [], writable: true } }), M = c.m;
        const surov = () => { C.wallCollide(c, Ro.T, true, rr, DT); return 1 / (C.knockK(c) * C.hitsOf(M) * (M.dmgK || 1)); }, W = [1 / (C.knockK(c) * C.hitsOf(M) * (M.dmgK || 1)), surov()];
        rr.tf = {}; W.push(surov()); rr.tf = null; W.push(surov()); rr.remotes = [1]; W.push(surov()); rr.remotes = []; W.push(surov()); c.ckT = true; W.push(surov());
        V.push([id, W.every((x, k) => Math.abs(x / (k % 2 && k < 6 || !k ? H.rawN : H.rawN1)[id] - 1) < 1e-9), H.rawN[id], H.rawN1[id]]); }
      check('stena: v prometu, prek spleta in pri policiji avto izgublja po tabeli 2. stopnje (HITS.rawN1), sicer po novi (HITS.rawN)', V.every(q => q[1] && q[3] < q[2]) && C.rawOf({ id: 'ni-ga' }, true, true) === 0.0625 && H.avgN1 === 0.0625, V.map(q => `${q[0]} ${q[3]} / ${q[2]}`).join(', '));
    } finally { C.setTest(null); } }
  // cela dirka prek spleta (Kotor, igralec in dva prijatelja, neroden voznik): do zadnje števke kot s sunkom v enem koraku; s ceno po novi tabeli bi bila druga
  { const H = C.HITS, T = new C.Track(C.TRACKS.find(d => d.id === 'kotor')), splet = (stk, tab) => zStk(C, stk, () => { const R0 = Math.random, r1 = H.rawN1, rnd = SM.seeded(4242), L = []; let n = 0; Math.random = SM.seeded(77); C.setTest({ cv: 6 }); if (tab) H.rawN1 = tab; H.log = (c, a) => { if (a > 0) n++; };
      try { const prij = (id, m, num) => ({ id, model: C.MODELS[m], num, name: id, grid: num }), race = new C.Race(T, { numAI: 0, playerGrid: 3, laps: 9, playerModel: C.MODELS.find(m => m.id === 'truck'), assist: 2, phys: 'nova', seed: 11, difficulty: 1, damage: 2, remote: [prij('h', 1, 1), prij('g1', 10, 2)] }), P = race.player; race.start();
        let t1 = 5, t2 = 0, st = 1; for (let k = 1; k <= 3000; k++) { const t = k * DT; if (t >= t1 && !t2) { t2 = t + 0.5 + rnd() * 0.7; st = rnd() < 0.5 ? -1 : 1; }
          P.digitalSteer = false; C.aiControl(P, race, DT); if (t2 && t < t2) { P.inSteer = st; P.digitalSteer = true; P.inThr = 1; P.inBrk = 0; } else if (t2) { t1 = t + 1 + rnd(); t2 = 0; }
          race.step(DT); L.push([P.x, P.z, P.h, P.vx, P.vz, P.w, P.dmg]); }
        return { L: js(L), n, dmg: P.dmg, rem: race.remotes.length }; } finally { Math.random = R0; H.rawN1 = r1; H.log = null; C.setTest(null); } });
    const A = splet(1), B = splet(0), D = splet(1, H.rawN);
    check('splet: cela dirka s prijateljema (vožnja, trki, škoda) do zadnje števke kot s sunkom v enem koraku', A.L === B.L && A.n > 3 && A.dmg > 0.1 && A.rem === 2 && D.dmg < A.dmg * 0.97, `${A.n} udarcev, škoda ${(A.dmg * 100).toFixed(1)} % (po novi tabeli ${(D.dmg * 100).toFixed(1)} %)`); }
}

// ---- del na cesti: avto ga povozi (Core.debShove) ----
// lezi: odpadli del pri miru pred avtom (Race.spawnDebris, nato postavljen na cesto); drugi: čez isti del zapelje še en avto
{ const SM = require('./lib/sim.js');
  // ravna cesta (oval s 1600 m ravninama)
  const T0 = []; for (let x = 0; x <= 1600; x += 100) T0.push([x, 0]); for (let k = 1; k < 12; k++) T0.push([1600 + 220 * Math.sin(k / 12 * Math.PI), 220 - 220 * Math.cos(k / 12 * Math.PI)]);
  for (let x = 1600; x >= 0; x -= 100) T0.push([x, 440]); for (let k = 1; k < 12; k++) T0.push([-220 * Math.sin(k / 12 * Math.PI), 220 + 220 * Math.cos(k / 12 * Math.PI)]);
  const proga = new C.Track({ id: 'stik-ravnina', name: 'Ravnina, Preizkus', halfWidth: 6, points: T0, startX: 50 });
  let i0 = 0; for (let i = 0, m = 1e9; i < proga.n; i++) { const e = Math.hypot(proga.px[i] - 600, proga.pz[i]); if (e < m) { m = e; i0 = i; } }
  const povozi = (del, phys, cv, off) => { const R0 = Math.random; Math.random = SM.seeded(64); C.setTest({ cv });
    try {
      const race = new C.Race(proga, { numAI: 0, playerGrid: 1, laps: 9, playerModel: C.MODELS.find(m => m.id === 'rally'), assist: 2, seed: 9, difficulty: 1, damage: 2, phys }), c = race.player; race.start();
      const h = proga.hd[i0], hx = Math.cos(h), hz = Math.sin(h), tla = (x, z) => proga.yAt(proga.query(x, z, i0, {})), v = 120 / 3.6; let d = null;
      const avto = (x, z) => { c.place(x - hx * 9 + hz * off, z - hz * 9 - hx * off, h); c.y = c.py = c.roadY = tla(c.x, c.z); c.vx = hx * v; c.vz = hz * v; };
      avto(proga.px[i0], proga.pz[i0]); race.spawnDebris(c, del); d = race.debris[race.debris.length - 1]; d.by = null; d.byT = 0; d.q = null;
      d.x = proga.px[i0]; d.z = proga.pz[i0]; d.y = tla(d.x, d.z) + d.h * 0.5 + 0.02; d.vx = d.vy = d.vz = d.wx = d.wy = d.wz = d.rx = d.rz = 0; d.ground = d.rest = true;
      return [0, 1].map(() => { const x0 = d.x, z0 = d.z; avto(x0, z0); let up = 0, n = 0; for (let k = 0; k < 300; k++) { c.hitDebris = 0; race.step(DT); if (c.hitDebris) n++; up = Math.max(up, d.y - tla(d.x, d.z)); }
        return { m: Math.hypot(d.x - x0, d.z - z0), v: Math.hypot(c.vx, c.vz) * 3.6, up, n, r: !!d.rest }; });
    } finally { Math.random = R0; C.setTest(null); } };
  const DEL = ['hood', 'mirrorL', 'bumperF', 'wheelFL'], N = DEL.map(n => povozi(n, 'nova', 6, 0.4)), K = DEL.map(n => povozi(n, 'cs', 6, 0.4)), P = DEL.map(n => povozi(n, 'nova', 5, 0.4));
  const pot = (L) => L.map(x => x.map(y => y.m.toFixed(1)).join('+')).join(' ');
  check('del na cesti: povožen se v Novi premakne 1–6 m in ostane na tleh, tudi pod drugim avtom; težji manj', N.every(x => x.every(y => y.m > 0.8 && y.m < 6 && y.n > 0 && y.up < 0.6 && y.r)) && N[1][0].m > N[0][0].m * 1.5, pot(N) + ' m');
  check('del na cesti: v Klasični in z načinom trkov 5 obleži, kjer je; avto izgubi enako', K.every(x => x.every(y => y.m < 0.05)) && P.every(x => x.every(y => y.m < 0.05)) && N.every((x, k) => Math.abs(x[0].v - P[k][0].v) < 0.1), `${pot(K)} | ${pot(P)} m; ${N.map(x => x[0].v.toFixed(1)).join(' ')} | ${P.map(x => x[0].v.toFixed(1)).join(' ')} km/h`);
}

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
