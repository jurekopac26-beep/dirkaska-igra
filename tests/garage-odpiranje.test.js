// @run with ^js/garage-odpiranje\.js$|^js/garage3d\.js$|^js/cars/|^js/render\.js$|^garaza\.html$
// Garaža: vsa vrata in vse šipe vsakega vozila (js/garage-odpiranje.js, 24. 12. 2026; docs/garaza-detajl.md, »Vrata in šipe«). Brez
// brskalnika, nad karoserijo iz Render.kitTry, za vsa vozila iz Core.MODELS (tudi vozila iz prometa, ki jih garaža ne kaže):
//  - popis: vsaka vrata se odprejo ali imajo zapisan razlog; vsaka šipa ima način (spust, odklop, z vrati) ali zapisan razlog
//  - vse steklo je razvrščeno: trikotniki šip in fiksnih stekel skupaj = vsi stekleni trikotniki v razponih, ki nosijo šipe
//  - spust in odklop premakneta samo svojo šipo in jo vrneta natanko; odklop: sprednji rob miruje, zadnji gre do ~6 cm navzven
//  - vsaka prava vrata (razpon door*, trunk, tailgate) imajo oglišča; navidezna vrata (GarOdp.virt) imajo čist rob, pokončen tečaj,
//    nosijo vse steklo svoje šipe in se ne prekrivajo z drugimi vrati
//  - kar ostane zaprto, je natanko to, kar je tu zapisano (ZAPRTA): sprememba modela se pokaže
//  - garaža kodo uporablja (garage3d.js: OPEN_KEY z door2, winOf -> GarOdp.panes, winSet -> GarOdp.pop, hinged z U.__vd), skripta je
//    v garaza.html pred garage3d.js; tabelo za dokument izpiše node tests/garage-odpiranje.test.js --tabela (test dokumenta ne bere)
//  - notranjost samo za garažo (GarOdp.NOTR, GarOdp.notr): pet vozil s prazno lupino dobi tla, armaturo, volan, sedeže in oblogo vrat;
//    vse je znotraj lupine, barve niso črne, obloga pripada vratom, ki jih vozilo res odpira; druga vozila je nimajo
//   node tests/garage-odpiranje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const L = require('./lib/deli-geo.js');
const G = require('../js/garage-odpiranje.js');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; if (!ok || !process.argv.includes('--tabela')) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const C = loadCore(), R = L.loadRender(C).Render, ROOT = path.join(__dirname, '..');
// (vozila z zadnjimi stranskimi vrati: vsaka se odprejo posebej in šipa v njih se spusti; DRSNA zdrsnejo nazaj; BREZ_STEKLA: polna vrata)
const ZADNJA = ['kozorog', 'merjasec', 'tur', 'mrozdirka', 'medved', 'vran', 'los4x4', 'superkombi', 'nosorogmt', 'zlatica', 'mrmot', 'predsednik', 'skobec',
  'pmestni', 'pobli', 'pkompaktnix', 'pdruzinski', 'pkompaktni', 'pmalix', 'pkupex', 'pterenec', 'pokrogli', 'pelektricni', 'plimuzina'];
const DRSNA = ['superkombi', 'nosorogmt', 'pdruzinski'], BREZ_STEKLA = ['nosorogmt'];
const area = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return 0.5 * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); };
const NAVIDEZNA = ['zlatica', 'mrmot'], PRAVA2 = ['predsednik', 'skobec', 'medved', 'kozorog'];   // (zadnja stranska vrata: cel kos lupine brez reza; svoj razpon modela)
const IME = { doorL: 'leva', doorR: 'desna', door2L: 'zadnja leva', door2R: 'zadnja desna', trunk: 'prtljažna', tailgate: 'zadnja' }, DVOKRILNA = ['lastovka'],   // (dvokrilna vrata spredaj desno: sprednje in zadnje krilo sta doorR in door2R)
  STRAN = (k) => k.replace(/^(\d)L$/, '$1 leva').replace(/^(\d)R$/, '$1 desna').replace(/^Z$/, 'zadnja'),
  imeV = (id, v) => v.pokrov ? (v.ime === 'MOT' ? 'pokrov motorja' : (/^PR/.test(v.ime) ? 'prtljažni prostor ' : 'spodnja omara ') + STRAN(v.ime.slice(2))) : v.roleta ? 'roleta ' + STRAN(v.ime.slice(2)) : DVOKRILNA.includes(id) ? ({ doorR: 'sprednje krilo desno', door2R: 'zadnje krilo desno' })[v.ime] : IME[v.ime];
const rows = [], glOf = (p, c, U) => { let k = 0; const Lr = []; for (const nm in U.ranges) { const r = U.ranges[nm]; if (!/^(body|door|quarter|fender|trunk|tailgate|screen|roof|cab)/.test(nm)) continue; for (const q of [r.o, r.i]) if (q && q[1] > q[0]) Lr.push(q); }
  for (let t = 0; t < p.length / 9; t++) if (G.isGl(c, t * 9) && G.isGl(c, t * 9 + 3) && G.isGl(c, t * 9 + 6) && Lr.some(q => t * 3 >= q[0] && t * 3 < q[1])) k++; return k; };
const stats = { vozil: 0, kit: 0, vrata: 0, zaprta: 0, spust: 0, odklop: 0, fiksne: 0 }, ZVRATI = [], SLABO = [];

for (const M of C.MODELS) {
  const K = M.def ? R.kitTry(M.id, M.def.look) : null, geo = K && K.geo, U = geo && geo.userData, p = geo && geo.attributes.position.array, c = geo && geo.attributes.color.array;
  const P = G.popis(p || null, c || null, U ? U.ranges : null, M), errs = [];
  stats.vozil++;
  for (const v of P.vrata) { if (v.odpre) stats.vrata++; else { stats.zaprta++; if (!v.razlog) errs.push('vrata ' + v.ime + ' brez razloga'); } }
  for (const s of P.sipe) { if (!s.nacin && !s.razlog) errs.push('šipa ' + s.id + ' brez razloga'); if (s.nacin === 'spust') stats.spust++; else if (s.nacin === 'odklop') stats.odklop++; else stats.fiksne++; }
  if (!geo) {   // (stara karoserija iz enega kosa: razlog)
    if (!P.vrata.some(v => v.ime === 'vsa' && v.razlog === G.RAZLOG.stara)) errs.push('stara karoserija brez razloga');
  } else {
    stats.kit++;
    const W = G.sipeOf(p, c, U.ranges, M.id, K.tubs), F = W.fix, all = glOf(p, c, U); let got = F.W + F.R + F.RV + F.S + F.T + F.D + F.P + F.V; for (const k in W.s) got += W.s[k].v.length / 3;
    // (steklo v pokrovu ali zadnjih vratih gre z vrati: nima svojega gumba, popis ga ima kot »z vrati«)
    if (F.RV) { ZVRATI.push(M.id); if (P.sipe.filter(s => s.id === 'R' && s.nacin === 'z vrati').length !== 1) SLABO.push(M.id + ': R ni »z vrati«'); } for (const k in W.s) if (/^(trunk|tailgate)$/.test(k)) SLABO.push(M.id + ':' + k);
    // (bočno steklo v razponih brez šip (ogledalo) ni šipa; ozka stekla z normalo naprej v lupini gredo med W ali R)
    if (got !== all) errs.push(`steklo: razvrščenih ${got} od ${all} trikotnikov`);
    const seen = new Set(); for (const k in W.s) for (const i of W.s[k].v) { if (seen.has(i)) errs.push('oglišče v dveh šipah: ' + k); seen.add(i); }
    for (const k in W.s) { const S = W.s[k], q = Float32Array.from(p), h = 0.97 * (S.box[3] - S.box[2]), mine = new Set(S.v);
      if (S.pop) { G.pop(S, q, 1); let out = 0, fr = 0; for (let j = 0; j < S.v.length; j++) { const i = S.v[j] * 3, d = (q[i + 2] - p[i + 2]) * S.pop; if (p[i] < S.box[0] + 1e-4) out = Math.max(out, d); if (p[i] > S.box[1] - 1e-4) fr = Math.max(fr, Math.abs(d)); if (d < -1e-6) errs.push(k + ': odklop gre navznoter'); }
        if (!(out > 0.015 && out < 0.066)) errs.push(`${k}: zadnji rob ${(out * 100).toFixed(1)} cm`); if (fr > 1e-4) errs.push(k + ': sprednji rob se premakne');
        G.pop(S, q, 0); }
      else { for (let j = 0; j < S.v.length; j++) q[S.v[j] * 3 + 1] = S.y[j] - h; let lo = 1e9; for (const i of S.v) lo = Math.min(lo, p[i * 3 + 1] - q[i * 3 + 1]); if (!(lo > 0.1)) errs.push(`${k}: spust ${lo.toFixed(2)} m`);
        for (let j = 0; j < S.v.length; j++) q[S.v[j] * 3 + 1] = S.y[j]; }
      for (let i = 0; i < p.length; i++) if (q[i] !== p[i] && (Math.abs(q[i] - p[i]) > 1e-6 || !mine.has((i / 3) | 0))) { errs.push(k + ': po zapiranju ni na mestu'); break; } }
    for (const nm of ['doorL', 'doorR', 'door2L', 'door2R', 'trunk', 'tailgate']) { const r = U.ranges[nm]; if (r && !(r.o[1] > r.o[0])) errs.push(nm + ': prazen razpon'); }
    const VA = W.vd, X = W.cut, doors = ['doorL', 'doorR', 'door2L', 'door2R'].filter(nm => U.ranges[nm]).map(nm => [nm, U.ranges[nm]]);
    for (const nm in VA) { const r = VA[nm], runs = [r.o].concat(r.x), T = new Set(); for (const q of runs) for (let i = q[0]; i < q[1]; i++) T.add(i);
      if (r.rez) errs.push(nm + ': rob ni čist'); if (Math.abs(r.hinge[0][0] - r.hinge[1][0]) > 0.05 || !(r.hinge[1][1] - r.hinge[0][1] > 0.4)) errs.push(nm + ': tečaj ni pokončen');
      if (W.s[nm] && !W.s[nm].v.every(i => T.has(i))) errs.push(nm + ': steklo ni v vratih');
      for (const [dn, d] of doors) if (dn !== r.src) for (const q of runs) if (q[0] < d.o[1] && q[1] > d.o[0]) errs.push(nm + ': prekriva ' + dn);
      const s = G.sideOf(nm); for (const i of T) if (p[i * 3 + 2] * s < 0) { errs.push(nm + ': oglišče na drugi strani'); break; } }
    if (X) {   // (izrez: kosi natanko pokrijejo izvorne trikotnike; odprto = izvorni sesedeni, zaprto = natanko zdajšnja lupina)
      let slabi = 0; for (let j = 0; j < X.src.length; j++) { const o = X.src[j] * 9, A0 = area([p[o], p[o + 1], p[o + 2]], [p[o + 3], p[o + 4], p[o + 5]], [p[o + 6], p[o + 7], p[o + 8]]); let sum = 0;
        for (const i of X.by[j]) { const V = [0, 1, 2].map(q => [0, 1, 2].map(d => X.W[i * 9 + q * 3] * p[o + d] + X.W[i * 9 + q * 3 + 1] * p[o + 3 + d] + X.W[i * 9 + q * 3 + 2] * p[o + 6 + d])); sum += area(V[0], V[1], V[2]); }
        if (Math.abs(sum - A0) > 1e-5 + A0 * 1e-3) slabi++; }
      if (slabi) errs.push(`izrez: ${slabi} trikotnikov ni natanko pokritih`);
      const q = Float32Array.from(p), nq = Float32Array.from(geo.attributes.normal.array), n0 = Float32Array.from(nq), same = () => q.every((v, i) => v === p[i]) && nq.every((v, i) => v === n0[i]);
      for (const nm in VA) { const r = VA[nm]; if (!r.cut) continue; X.mov[nm] = () => {};
        if (!G.cutApply(X, q, nq, c, null, null)) errs.push(nm + ': izrez se ne vklopi'); if (!X.own.some(o => o === nm)) errs.push(nm + ': izrez brez kosov vrat');
        for (const t of X.src) if (q[t * 9 + 3] !== q[t * 9] || q[t * 9 + 7] !== q[t * 9 + 1]) { errs.push(nm + ': izvorni trikotnik ni skrit'); break; }
        X.mov[nm] = null; if (G.cutApply(X, q, nq, c, null, null) || !same()) errs.push(nm + ': po zapiranju lupina ni natanko enaka'); }
      // (LP, pokrov: navzven, na boku po z, zadaj po -x)
      for (const k of X.gks) { const S = W.s[k], D = S && S.pl, Y = [0, 0, 0], LP = D === 'loputa' || D === 'stopnica', E = LP ? (k === 'MOT' ? [0] : [2]) : [1, 2]; if (!S) { errs.push(k + ': rezana šipa brez zapisa'); continue; } S.a = 1; G.cutApply(X, q, nq, c, null, W);
        let lo = 0; for (let i = 0; i < X.T.length; i++) if (X.gk[i] === k) { const o = X.src[X.T[i]] * 9; for (let v = 0; v < 3; v++) for (const e of E) { let y = 0; for (let d = 0; d < 3; d++) y += X.W[i * 9 + v * 3 + d] * p[o + d * 3 + e]; const m = X.pos[i * 9 + v * 3 + e] - y;
            if (LP) { const u = e ? m * Math.sign(y) : -m; lo = Math.max(lo, u); Y[0] = Math.min(Y[0], u); }
            else if (e === 1) lo = Math.max(lo, D === 'gor' ? m : -m); else if (D === 'odklop') lo = Math.max(lo, m * Math.sign(y)), Y[0] = Math.min(Y[0], m * Math.sign(y)); } }
        if (Y[0] < (LP ? -0.06 : -0.02)) errs.push(`${k}: odklop gre navznoter (${Y[0].toFixed(3)})`);
        if (!(lo > (LP ? 0.35 : 0.1))) errs.push(`${k}: rezani del šipe se premakne ${lo.toFixed(2)} m`); S.a = 0; if (G.cutApply(X, q, nq, c, null, W) || !same()) errs.push(k + ': po dvigu šipe lupina ni natanko enaka'); } }
    if (ZADNJA.includes(M.id)) for (const nm of ['door2L', 'door2R']) { const r = VA[nm], S = W.s[nm];
      if (!PRAVA2.includes(M.id) && !(r && r.ok && r.n + r.nk > 0)) errs.push(nm + ': se ne odpre');
      if (r && (r.cut || r.slide) && !r.real && r.sg !== G.sideOf(nm)) errs.push(nm + ': smer odpiranja');
      if (DRSNA.includes(M.id) !== !!(r && r.slide > 0.5)) errs.push(nm + ': drsna ' + (r && r.slide));
      if (BREZ_STEKLA.includes(M.id) ? S : !(S && !S.pop && S.v.length / 3 + (S.nc || 0) > 0)) errs.push(nm + ': šipa v vratih ' + (S ? 'ni spust' : 'manjka')); }
    if (DVOKRILNA.includes(M.id) && !(VA.doorR && VA.door2R && VA.doorR.cut && VA.door2R.cut && VA.doorR.sg === -VA.door2R.sg && !VA.doorL)) errs.push('dvokrilna vrata: krili se odpreta narazen');
    if (!ZADNJA.includes(M.id) && (VA.door2L || U.ranges.door2L)) errs.push('zadnja vrata niso v seznamu ZADNJA');
    if (NAVIDEZNA.includes(M.id) && !(VA.door2L && VA.door2R)) errs.push('navidezna zadnja vrata se ne odprejo');
    if (PRAVA2.includes(M.id) && !(U.ranges.door2L && U.ranges.door2R && W.s.door2L && W.s.door2R)) errs.push('zadnja vrata ali njihove šipe manjkajo');
  }
  const shut = P.vrata.filter(v => !v.odpre && /^door2/.test(v.ime)), open2 = P.vrata.filter(v => v.odpre && /^door2/.test(v.ime));
  if (shut.length) errs.push('zaprta zadnja vrata: ' + shut.map(v => v.ime).join(', '));
  if (geo && ZADNJA.includes(M.id) && open2.length !== 2) errs.push('popis: zadnja vrata ' + open2.length + ' od 2');
  check(`${M.id}: vrata ${P.vrata.filter(v => v.odpre).map(v => v.ime).join(' ') || '-'}; šipe ${P.sipe.map(s => s.id + (s.nacin ? ':' + s.nacin : ':zaprta')).join(' ') || '-'}`, !errs.length, errs.slice(0, 4).join('; '));
  const od = P.vrata.filter(v => v.odpre).map(v => imeV(M.id, v) + (v.drsna ? ' (drsna)' : v.izrez ? ' (izrez)' : v.virt || /^door2/.test(v.ime) ? ' (novo)' : '')), za = P.vrata.filter(v => !v.odpre).map(v => (IME[v.ime] || v.ime) + ' [' + Object.keys(G.RAZLOG).find(k => G.RAZLOG[k] === v.razlog || 0) + ']');
  const sp = (nacin) => P.sipe.filter(s => s.nacin === nacin).map(s => s.id).join(' ') || '–', fx = P.sipe.filter(s => !s.nacin).map(s => s.id + (s.id === 'bočne' ? ' (ni)' : '')).join(' ') || '–';
  rows.push(`| ${M.id}${(M.def && M.def.traffic) ? ' (promet)' : M.retired ? ' (upokojen)' : ''} | ${od.join(', ') || '–'} | ${[...new Set(za.map(z => z.replace(/^zadnja (leva|desna)/, 'zadnji stranski').replace('[undefined]', '[ne]')))].join(', ') || '–'} | ${sp('spust')} | ${sp('odklop')} | ${sp('z vrati')} | ${fx} |`);
}
check('vozila: vsa iz Core.MODELS, tudi 12 iz prometa', stats.vozil === C.MODELS.length && C.MODELS.filter(m => m.def && m.def.traffic).length === 12, JSON.stringify(stats));
check('zadnje steklo gre z vrati pri vseh vozilih, tudi pri bočno obešenih zadnjih vratih (medved, vran, los4x4, pterenec)', !SLABO.length && ['medved', 'vran', 'los4x4', 'pterenec'].every(id => ZVRATI.includes(id)), JSON.stringify([SLABO, ZVRATI]));

// (lastovka je v garaži pomanjšan model, Render.garageK: plošče se režejo v istem merilu; brez merila bi reze zgrešile vozilo)
{ const M = C.MODELS.find(m => m.id === 'lastovka'), k = R.garageK(M), geo = R.kitTry(M.id, M.def.look).geo, p1 = geo.attributes.position.array, c = geo.attributes.color.array, U = geo.userData.ranges;
  const ob = (P) => P.vrata.filter(v => v.odpre).map(v => v.ime + (v.izrez ? '+' : '')).sort().join() + '|' + P.sipe.map(s => s.id + ':' + s.nacin).sort().join();
  const A = ob(G.popis(p1, c, U, M)), B = ob(G.popis(Float32Array.from(p1, x => x * k), c, U, M, null, k));
  check(`lastovka v merilu garaže (${k.toFixed(2)}): ista vrata in šipe kot v naravni velikosti`, k < 0.6 && A === B && /door2R\+,doorR\+/.test(A), A + ' // ' + B); }

/* Pokrovi lastovke in gasilca (24. 12., pregled), v naravni velikosti in v merilu garaže: odprt pokrov ostane ob svojem robu (zunanji
   rob ob tečaju se premakne za manj kot 1,5 cm, prosti rob za velikost pokrova); kar je v isti ravnini kot izrezani trikotnik (pasovi,
   črte), je v isti mreži; dno, stene in notranja stran pokrova ne gledajo iz boka */
for (const id of ['lastovka', 'gasilec']) { const M = C.MODELS.find(m => m.id === id), geo = R.kitTry(M.id, M.def.look).geo, p1 = geo.attributes.position.array, c = geo.attributes.color.array, U = geo.userData.ranges;
  for (const k of [1, R.garageK(M)].filter((v, i, a) => a.indexOf(v) === i)) { const p = k === 1 ? p1 : Float32Array.from(p1, x => x * k), W = G.sipeOf(p, c, U, id, null, k), sl = [], im = [], zr = []; let X = null, rob = 0;
    for (const D of G.VOZ[id].plosce) { if (!/^(loputa|stopnica)$/.test(D.vrsta)) continue; const S = W.s[D.k]; im.push(D.k); if (!S || !S.cut || !S.mv) { sl.push(D.k + ' ni izreza'); continue; } X = S.cut;
      const V = []; for (let i = 0; i < X.T.length; i++) if (X.gk[i] === D.k) { const o = X.src[X.T[i]] * 9; for (let q = 0; q < 3; q++) V.push([0, 1, 2].map(d => X.W[i * 9 + q * 3] * p[o + d] + X.W[i * 9 + q * 3 + 1] * p[o + 3 + d] + X.W[i * 9 + q * 3 + 2] * p[o + 6 + d])); }
      const st = D.vrsta === 'stopnica', Y = V.map(v => v[1]), yt = D.y[st ? 0 : 1] * k, yp = st ? Math.max(...Y) : Math.min(...Y), ven = (v) => D.s ? v[2] * D.s : -v[0], mv = S.mv(1), pot = (y) => { const E = V.filter(v => Math.abs(v[1] - y) < 0.002 * k), m = Math.max(...E.map(ven)); return Math.max(0, ...E.filter(v => ven(v) > m - 0.003 * k).map(v => { const q = v.slice(); mv(q, 0, false); return Math.hypot(q[0] - v[0], q[1] - v[1], q[2] - v[2]) / k; })) * (E.length ? 1 : NaN); };
      const r0 = pot(yt), r1 = pot(yp), h = Math.abs(yt - yp) / k; rob = Math.max(rob, r0); if (!(r0 < 0.015) || !(r1 > h * 1.2 && r1 < h * 1.8)) sl.push(D.k + ' ' + r0.toFixed(3) + ' ' + r1.toFixed(3)); }
    check(`${id} (merilo ${k.toFixed(2)}): odprt pokrov ostane ob svojem robu (${im.join(', ')}; največ ${(rob * 100).toFixed(1)} cm)`, im.length > 3 && !sl.length, sl.join('; '));
    // (ravnine izrezanih trikotnikov; vsak trikotnik lupine v kateri od njih mora biti v izrezu)
    const rez = new Set(); X.T.forEach((j, i) => { if (X.gk[i] || X.own[i]) rez.add(X.src[j]); }); const rv = [], rav = (t) => { const o = t * 9, u = [0, 1, 2].map(d => p[o + 3 + d] - p[o + d]), w = [0, 1, 2].map(d => p[o + 6 + d] - p[o + d]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m); return l < 1e-7 ? null : [m[0] / l, m[1] / l, m[2] / l, (m[0] * p[o] + m[1] * p[o + 1] + m[2] * p[o + 2]) / l]; };
    const naR = (m, t, tol) => { for (let o = t * 9; o < t * 9 + 9; o += 3) if (Math.abs(m[0] * p[o] + m[1] * p[o + 1] + m[2] * p[o + 2] - m[3]) > tol) return false; return true; };
    for (const t of rez) { const m = rav(t); if (m && !rv.some(q => naR(q, t, 0.0004))) rv.push(m); } let cel = 0;
    for (const r of [U.body.o, U.body.i]) if (r) for (let t = r[0] / 3; t < r[1] / 3; t++) if (!rez.has(t) && rv.some(m => naR(m, t, 0.001))) { cel++; if (!X.ix.has(t)) zr.push(t); }
    check(`${id} (merilo ${k.toFixed(2)}): ploskve v ravnini izreza so v isti mreži (${cel} celih trikotnikov ob ${rez.size} izrezanih)`, cel > 0 && !zr.length, zr.length + ' zunaj izreza: ' + zr.slice(0, 5).join()); }
  if (id === 'lastovka') { const D = G.notr(id), N = G.NOTR[id], B = []; let nv = 0, naj = -1; for (const r of [U.body.o, U.body.i]) if (r) for (let o = r[0] * 3; o < r[1] * 3; o += 9) B.push(o);
    // (|z| boka na (x, y): najbolj zunanja ploskev lupine na premici vzdolž z)
    const bok = (x, y, s) => { let m = 0; for (const o of B) { const x0 = p1[o], y0 = p1[o + 1], ax = p1[o + 3] - x0, ay = p1[o + 4] - y0, bx = p1[o + 6] - x0, by = p1[o + 7] - y0, d = ax * by - ay * bx; if (Math.abs(d) < 1e-9) continue; const u = ((x - x0) * by - (y - y0) * bx) / d, w = (ax * (y - y0) - ay * (x - x0)) / d; if (u < 0 || w < 0 || u + w > 1) continue; m = Math.max(m, s * (p1[o + 2] + u * (p1[o + 5] - p1[o + 2]) + w * (p1[o + 8] - p1[o + 2]))); } return m; };
    for (let i = 0; i < D.n; i++) { const x = D.pos[i * 3], y = D.pos[i * 3 + 1], z = D.pos[i * 3 + 2], b = N.boks.find(q => x > q[0] - 0.001 && x < q[1] + 0.001); if (!b || Math.abs(z) < 1.1) continue; nv++; naj = Math.max(naj, Math.abs(z) - bok(Math.min(b[1] - 0.01, Math.max(b[0] + 0.01, x)), y, Math.sign(z))); }
    check(`lastovka: dno, stene in notranja stran pokrovov prtljažnih prostorov ne gledajo iz boka (${nv} oglišč, najbolj zunaj ${(naj * 100).toFixed(1)} cm)`, nv > 100 && naj < 0.003, String(naj)); } }

const TAB = ['| Vozilo | Vrata se odprejo | Vrata zaprta [razlog] | Šipe: spust | Šipe: odklop | Z vrati | Šipe zaprte |', '|---|---|---|---|---|---|---|'].concat(rows).join('\n');
if (process.argv.includes('--tabela')) console.log(TAB);
{ const PET = ['los4x4', 'mamut', 'mrozdirka', 'nosorogmt', 'slonmt'];
  check('notranjost za garažo: natanko pet vozil (' + PET.join(', ') + ') omare gasilca in prostori lastovke', Object.keys(G.NOTR).sort().join() === PET.concat('gasilec', 'lastovka').sort().join(), Object.keys(G.NOTR).join());
  check('notranjost za garažo: vozilo brez podatkov je nima (miska, kozorog)', G.notr('miska') === null && G.notr('kozorog') === null);
  for (const id of PET.concat('gasilec', 'lastovka')) { const M = C.MODELS.find(m => m.id === id), K = M && R.kitTry(M.id, M.def.look), geo = K && K.geo, D = G.notr(id); if (!geo || !D) { check(`${id}: notranjost se zgradi`, false); continue; }
    const p = geo.attributes.position.array, P = G.popis(p, geo.attributes.color.array, geo.userData.ranges, M), odp = P.vrata.filter(v => v.odpre && /^door/.test(v.ime)).map(v => v.ime).sort();
    let x0 = 1e9, x1 = -1e9, y1 = -1e9, zm = 0; for (let i = 0; i < p.length; i += 3) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y1 = Math.max(y1, p[i + 1]); zm = Math.max(zm, Math.abs(p[i + 2])); }
    let fin = D.pos.length === D.n * 3 && D.nor.length === D.n * 3 && D.col.length === D.n * 3 && D.own.length === D.n && D.n === D.tri * 3, ins = true, cmin = 9, nl = true, deg = 0;
    for (let i = 0; i < D.n * 3; i++) if (!isFinite(D.pos[i]) || !isFinite(D.nor[i]) || !isFinite(D.col[i])) fin = false;
    for (let i = 0; i < D.n; i++) { const x = D.pos[i * 3], y = D.pos[i * 3 + 1], z = D.pos[i * 3 + 2]; if (x < x0 || x > x1 || y > y1 || y < 0 || Math.abs(z) > zm) ins = false;
      cmin = Math.min(cmin, Math.max(D.col[i * 3], D.col[i * 3 + 1], D.col[i * 3 + 2])); if (Math.abs(Math.hypot(D.nor[i * 3], D.nor[i * 3 + 1], D.nor[i * 3 + 2]) - 1) > 1e-3) nl = false; }
    for (let t = 0; t < D.tri; t++) { const q = (k) => [D.pos[t * 9 + k * 3], D.pos[t * 9 + k * 3 + 1], D.pos[t * 9 + k * 3 + 2]]; if (area(q(0), q(1), q(2)) < 1e-7) deg++; }
    const own = [...new Set(D.own.filter(Boolean))].sort();
    check(`${id}: notranjost za garažo (${D.tri} trikotnikov): končne vrednosti, znotraj lupine, enotske normale, brez izrojenih`, fin && ins && nl && deg === 0 && D.tri > 300 && D.tri < (id === 'gasilec' ? 1750 : 1200), JSON.stringify([fin, ins, nl, deg, D.tri]));
    check(`${id}: barve notranjosti niso črne (najtemnejša ${cmin.toFixed(2)})`, cmin >= 0.22, String(cmin));
    const po = P.vrata.filter(v => v.pokrov).map(v => v.ime).sort(), ro = P.vrata.filter(v => v.roleta).map(v => v.ime), O = G.NOTR[id];
    if (id === 'gasilec') { check('gasilec: šest rolet na bokih in ena zadaj, za vsako prostor s polico, police med dnom in stropom', ro.length === 7 && O.om.length * 2 + 1 === ro.length && ro.every(k => O.odp.test(k)) && O.pol.every(y => y > O.y[0] && y < O.y[1]), JSON.stringify([ro, O.y, O.pol]));
      check('gasilec: spodaj dve omari na bok, notranja stran pokrova gre s pokrovom', po.join() === 'OM1L,OM1R,OM2L,OM2R' && own.join() === po.join() && po.every(k => O.odp.test(k)), JSON.stringify([po, own])); continue; }
    if (id === 'lastovka') { check('lastovka: trije prtljažni prostori na bok in pokrov motorja zadaj, notranja stran pokrova gre s pokrovom', !ro.length && po.join() === 'MOT,PR1L,PR1R,PR2L,PR2R,PR3L,PR3R' && own.join() === po.join() && po.every(k => O.odp.test(k)), JSON.stringify([po, own]));
      const k = R.garageK(M), E = G.notr(id, k); check(`lastovka: notranjost v merilu garaže (${k.toFixed(2)})`, E.tri === D.tri && E.pos.every((v, i) => Math.abs(v - D.pos[i] * k) < 1e-5)); continue; }
    check(`${id}: obloga pripada natanko vratom, ki se odprejo (${odp.join(', ')})`, own.join() === odp.join(), own.join() + ' / ' + odp.join());
    const N = G.NOTR[id]; check(`${id}: sedež, volan in armatura so med tlemi in streho, volan pred sedežem`, N.sed.every(s => s[1] > N.fl && s[1] + s[5] < y1 + 0.05) && N.vol[0] > N.sed[0][0] && N.vol[0] < N.arm[1] && N.vol[1] < y1 && N.arm[2] >= N.fl, JSON.stringify([N.fl, y1])); } }
{ const src = fs.readFileSync(path.join(ROOT, 'js/garage3d.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'garaza.html'), 'utf8');
  check('garage3d.js: zadnja stranska vrata so vrata (OPEN_KEY door2L, door2R)', /OPEN_KEY = \{[^}]*door2L: 'car:door', door2R: 'car:door'/.test(src));
  check('garage3d.js: šipe zunaj vrat in navidezna vrata se najdejo v winOf (GarOdp.panes, GarOdp.virtAll)', /GarOdp\.panes\(W, p, c, R \|\| null, cv\.M && cv\.M\.id, U\)/.test(src) && /GarOdp\.virtAll\(/.test(src));
  check('garage3d.js: odklop v winSet (GarOdp.pop), razbita šipa in šipa odtrganih vrat se ne premikata (winTap)', /else if \(S\.pop\) GarOdp\.pop\(S, p, a\)/.test(src) && /winBroken\[GarOdp\.glassIx\(sd\)\] \|\| cur\.v\.kit && cur\.v\.kit\.dead && \(cur\.v\.kit\.dead\[sd\] \|\| cur\.v\.kit\.dead\[\(\(cur\.v\.body\.geometry\.userData\.__vd \|\| \{\}\)\[sd\] \|\| \{\}\)\.src\]\)\) return null/.test(src));
  check('garage3d.js: tečaj za navidezna vrata (U.__vd) in odtrgan del se ne odpre', /U\.__vd\) && U\.__vd\[name\] \|\| U\.ranges\[name\]/.test(src) && /dead\[R\.src \|\| name\]/.test(src));
  check('garage3d.js: izrez se riše v eni dodatni mreži samo, ko je kaj rezanega odprto (odpMesh, GarOdp.cutApply)', /function odpMesh\(cv\)/.test(src) && /GarOdp\.cutApply\(/.test(src) && /if \(R\.cut\) odpMesh\(cv\)/.test(src) && /if \(S\.cut && !Q\) odpMesh\(cv\)/.test(src));
  const a = html.indexOf('js/garage-odpiranje.js'), b = html.indexOf('js/garage3d.js'); check('garaza.html: js/garage-odpiranje.js pred js/garage3d.js', a > 0 && a < b);
  check('garage3d.js: notranjost je ena dodatna mreža brez sence, samo ob odprtih vratih (notrMesh, GarOdp.notr)', /function notrMesh\(cv, name, mv\)/.test(src) && /notrMesh\(cv, name, mv\);/.test(src) && /GarOdp\.notr\(cv\.M\.id, GK\(cv\.M\)\)/.test(src) && /castShadow = false/.test(src.slice(src.indexOf('function notrMesh'), src.indexOf('function notrMesh') + 2600)));
  for (const f of ['index.html', 'js/game.js', 'js/render.js']) { const t = fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : ''; check(`${f}: dirka kode za odpiranje ne naloži`, !/garage-odpiranje|GarOdp/.test(t)); } }

console.log(`\n${n - bad}/${n} ok`);
process.exit(bad ? 1 : 0);
