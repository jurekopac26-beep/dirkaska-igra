// @run with ^js/garage-odpiranje\.js$|^js/garage3d\.js$|^js/cars/|^js/render\.js$|^garaza\.html$
// Garaža: vsa vrata in vse šipe vsakega vozila (js/garage-odpiranje.js, 24. 12. 2026; docs/garaza-detajl.md, »Vrata in šipe«). Brez
// brskalnika, nad karoserijo iz Render.kitTry, za vsa vozila iz Core.MODELS (tudi vozila iz prometa, ki jih garaža ne kaže):
//  - popis: vsaka vrata se odprejo ali imajo zapisan razlog; vsaka šipa ima način (spust, odklop, dvig, z vrati) ali zapisan razlog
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
const NAVIDEZNA = ['zlatica', 'mrmot'], PRAVA2 = ['predsednik', 'skobec'];   // (zadnja stranska vrata: cel kos lupine brez reza; svoj razpon modela)
const IME = { doorL: 'leva', doorR: 'desna', door2L: 'zadnja leva', door2R: 'zadnja desna', trunk: 'prtljažna', tailgate: 'zadnja' };
const rows = [], glOf = (p, c, U) => { let k = 0; const Lr = []; for (const nm in U.ranges) { const r = U.ranges[nm]; if (!/^(body|door|quarter|fender|trunk|tailgate|screen|roof|cab)/.test(nm)) continue; for (const q of [r.o, r.i]) if (q && q[1] > q[0]) Lr.push(q); }
  for (let t = 0; t < p.length / 9; t++) if (G.isGl(c, t * 9) && G.isGl(c, t * 9 + 3) && G.isGl(c, t * 9 + 6) && Lr.some(q => t * 3 >= q[0] && t * 3 < q[1])) k++; return k; };
const stats = { vozil: 0, kit: 0, vrata: 0, zaprta: 0, spust: 0, odklop: 0, dvig: 0, fiksne: 0 }, DVIG = [];

for (const M of C.MODELS) {
  const K = M.def ? R.kitTry(M.id, M.def.look) : null, geo = K && K.geo, U = geo && geo.userData, p = geo && geo.attributes.position.array, c = geo && geo.attributes.color.array;
  const P = G.popis(p || null, c || null, U ? U.ranges : null, M), errs = [];
  stats.vozil++;
  for (const v of P.vrata) { if (v.odpre) stats.vrata++; else { stats.zaprta++; if (!v.razlog) errs.push('vrata ' + v.ime + ' brez razloga'); } }
  for (const s of P.sipe) { if (!s.nacin && !s.razlog) errs.push('šipa ' + s.id + ' brez razloga'); if (s.nacin === 'spust') stats.spust++; else if (s.nacin === 'odklop') stats.odklop++; else if (s.nacin === 'dvig') { stats.dvig++; DVIG.push(M.id + ':' + s.kljuc + ':' + s.id); } else stats.fiksne++; }
  if (!geo) {   // (stara karoserija iz enega kosa: razlog)
    if (!P.vrata.some(v => v.ime === 'vsa' && v.razlog === G.RAZLOG.stara)) errs.push('stara karoserija brez razloga');
  } else {
    stats.kit++;
    const W = G.sipeOf(p, c, U.ranges, M.id, K.tubs), F = W.fix, all = glOf(p, c, U); let got = F.W + F.R + F.RV + F.S + F.T + F.D; for (const k in W.s) got += (W.s[k].ng || W.s[k].v.length) / 3;
    // (bočno steklo v razponih brez šip (ogledalo) ni šipa; ozka stekla z normalo naprej v lupini gredo med W ali R)
    if (got !== all) errs.push(`steklo: razvrščenih ${got} od ${all} trikotnikov`);
    const seen = new Set(); for (const k in W.s) for (const i of W.s[k].v) { if (seen.has(i)) errs.push('oglišče v dveh šipah: ' + k); seen.add(i); }
    for (const k in W.s) { const S = W.s[k], q = Float32Array.from(p), h = 0.97 * (S.box[3] - S.box[2]), mine = new Set(S.v);
      if (S.pop) { G.pop(S, q, 1); let out = 0, fr = 0; for (let j = 0; j < S.v.length; j++) { const i = S.v[j] * 3, d = (q[i + 2] - p[i + 2]) * S.pop; if (p[i] < S.box[0] + 1e-4) out = Math.max(out, d); if (p[i] > S.box[1] - 1e-4) fr = Math.max(fr, Math.abs(d)); if (d < -1e-6) errs.push(k + ': odklop gre navznoter'); }
        if (!(out > 0.015 && out < 0.066)) errs.push(`${k}: zadnji rob ${(out * 100).toFixed(1)} cm`); if (fr > 1e-4) errs.push(k + ': sprednji rob se premakne');
        G.pop(S, q, 0); }
      // (dvig: samo pri terencu z bočno obešenimi zadnjimi vrati; zgornji rob miruje, spodnji gre ven (nazaj) in gor; normale s steklom)
      else if (S.lift) { const r = U.ranges[k], nn = Float32Array.from(K.geo.attributes.normal.array), n0 = Float32Array.from(nn); if (!r || !r.hinge || Math.abs(r.hinge[1][1] - r.hinge[0][1]) < 0.4) errs.push(k + ': dvig stekla brez pokončnega tečaja vrat');
        // (pred steklom ne sme ostati nič, kar je pritrjeno na vrata: lestev čez steklo dvig zapre, tako steklo gre z vrati)
        if (r) { const B = S.box, mine = new Set(S.v); let blk = 0; for (let t = (r.o[0] / 3) | 0; t < r.o[1] / 3; t++) { if (mine.has(t * 3)) continue; let x0 = 9, y0 = 9, y1 = -9, z0 = 9, z1 = -9;
          for (let i = t * 9; i < t * 9 + 9; i += 3) { x0 = Math.min(x0, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); }
          if (x0 < B[0] - 0.01 && y1 > B[2] + 0.05 && y0 < B[3] - 0.05 && z1 > B[4] + 0.05 && z0 < B[5] - 0.05) blk++; }
          if (blk) errs.push(`${k}: pred steklom ostane ${blk} trikotnikov vrat (lestev čez steklo: dvig ni mogoč)`); }
        G.lift(S, q, 1, nn); let out = 0, up = 0, top = 0; for (let j = 0; j < S.ng; j++) { const i = S.v[j] * 3; if (p[i + 1] < S.box[2] + 1e-4) { out = Math.max(out, p[i] - q[i]); up = Math.max(up, q[i + 1] - p[i + 1]); } if (p[i + 1] > S.box[3] - 1e-4) top = Math.max(top, Math.abs(q[i] - p[i]), Math.abs(q[i + 1] - p[i + 1])); if (q[i + 2] !== p[i + 2]) errs.push(k + ': dvig premakne steklo vstran'); }
        if (!(out > 0.2 && up > 0.1)) errs.push(`${k}: dvig ${out.toFixed(2)} m nazaj, ${up.toFixed(2)} m gor`); if (top > 1e-4) errs.push(k + ': zgornji rob se premakne');
        for (const i of S.v) if (Math.abs(Math.hypot(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]) - Math.hypot(n0[i * 3], n0[i * 3 + 1], n0[i * 3 + 2])) > 1e-5) { errs.push(k + ': normala ni zasukana'); break; }
        G.lift(S, q, 0, nn); for (let i = 0; i < nn.length; i++) if (nn[i] !== n0[i]) { errs.push(k + ': normale po zapiranju niso na mestu'); break; }
        if (G.glassIx(k) !== 1) errs.push(k + ': razbito zadnje steklo se mora šteti kot zadnje (1)'); }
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
      for (const k of X.gks) { const S = W.s[k]; if (!S) { errs.push(k + ': rezana šipa brez zapisa'); continue; } S.a = 1; G.cutApply(X, q, nq, c, null, W);
        let lo = 0; for (let i = 0; i < X.T.length; i++) if (X.gk[i] === k) { const o = X.src[X.T[i]] * 9; let y = 0; for (let d = 0; d < 3; d++) y += X.W[i * 9 + d] * p[o + d * 3 + 1]; lo = Math.max(lo, y - X.pos[i * 9 + 1]); }
        if (!(lo > 0.1)) errs.push(`${k}: rezani del šipe se spusti ${lo.toFixed(2)} m`); S.a = 0; if (G.cutApply(X, q, nq, c, null, W) || !same()) errs.push(k + ': po dvigu šipe lupina ni natanko enaka'); } }
    if (ZADNJA.includes(M.id)) for (const nm of ['door2L', 'door2R']) { const r = VA[nm], S = W.s[nm];
      if (!PRAVA2.includes(M.id) && !(r && r.ok && r.n + r.nk > 0)) errs.push(nm + ': se ne odpre');
      if (r && (r.cut || r.slide) && !r.real && r.sg !== G.sideOf(nm)) errs.push(nm + ': smer odpiranja');
      if (DRSNA.includes(M.id) !== !!(r && r.slide > 0.5)) errs.push(nm + ': drsna ' + (r && r.slide));
      if (BREZ_STEKLA.includes(M.id) ? S : !(S && !S.pop && S.v.length / 3 + (S.nc || 0) > 0)) errs.push(nm + ': šipa v vratih ' + (S ? 'ni spust' : 'manjka')); }
    if (!ZADNJA.includes(M.id) && (VA.door2L || U.ranges.door2L)) errs.push('zadnja vrata niso v seznamu ZADNJA');
    if (NAVIDEZNA.includes(M.id) && !(VA.door2L && VA.door2R)) errs.push('navidezna zadnja vrata se ne odprejo');
    if (PRAVA2.includes(M.id) && !(U.ranges.door2L && U.ranges.door2R && W.s.door2L && W.s.door2R)) errs.push('zadnja vrata ali njihove šipe manjkajo');
  }
  const shut = P.vrata.filter(v => !v.odpre && /^door2/.test(v.ime)), open2 = P.vrata.filter(v => v.odpre && /^door2/.test(v.ime));
  if (shut.length) errs.push('zaprta zadnja vrata: ' + shut.map(v => v.ime).join(', '));
  if (geo && ZADNJA.includes(M.id) && open2.length !== 2) errs.push('popis: zadnja vrata ' + open2.length + ' od 2');
  check(`${M.id}: vrata ${P.vrata.filter(v => v.odpre).map(v => v.ime).join(' ') || '-'}; šipe ${P.sipe.map(s => s.id + (s.nacin ? ':' + s.nacin : ':zaprta')).join(' ') || '-'}`, !errs.length, errs.slice(0, 4).join('; '));
  const od = P.vrata.filter(v => v.odpre).map(v => IME[v.ime] + (v.drsna ? ' (drsna)' : v.izrez ? ' (izrez)' : v.virt || /^door2/.test(v.ime) ? ' (novo)' : '')), za = P.vrata.filter(v => !v.odpre).map(v => (IME[v.ime] || v.ime) + ' [' + Object.keys(G.RAZLOG).find(k => G.RAZLOG[k] === v.razlog || 0) + ']');
  const sp = (nacin) => P.sipe.filter(s => s.nacin === nacin).map(s => s.id).join(' ') || '–', fx = P.sipe.filter(s => !s.nacin).map(s => s.id + (s.id === 'bočne' ? ' (ni)' : '')).join(' ') || '–';
  rows.push(`| ${M.id}${(M.def && M.def.traffic) ? ' (promet)' : M.retired ? ' (upokojen)' : ''} | ${od.join(', ') || '–'} | ${[...new Set(za.map(z => z.replace(/^zadnja (leva|desna)/, 'zadnji stranski').replace('[undefined]', '[ne]')))].join(', ') || '–'} | ${sp('spust')} | ${sp('odklop')} | ${sp('dvig')} | ${sp('z vrati')} | ${fx} |`);
}
check('vozila: vsa iz Core.MODELS, tudi 12 iz prometa', stats.vozil === C.MODELS.length && C.MODELS.filter(m => m.def && m.def.traffic).length === 12, JSON.stringify(stats));
check('zadnje steklo se dvigne posebej samo pri terencu z bočno obešenimi zadnjimi vrati in prostim steklom (vran); z lestvijo ali rezervnim kolesom čez steklo (medved, los4x4, pterenec) in drugje gre z vrati', DVIG.sort().join(' ') === 'vran:tailgate:R', DVIG.join(' '));

const TAB = ['| Vozilo | Vrata se odprejo | Vrata zaprta [razlog] | Šipe: spust | Šipe: odklop | Šipe: dvig | Z vrati | Šipe zaprte |', '|---|---|---|---|---|---|---|---|'].concat(rows).join('\n');
if (process.argv.includes('--tabela')) console.log(TAB);
{ const PET = ['los4x4', 'mamut', 'mrozdirka', 'nosorogmt', 'slonmt'];
  check('notranjost za garažo: natanko pet vozil (' + PET.join(', ') + ')', Object.keys(G.NOTR).sort().join() === PET.join(), Object.keys(G.NOTR).join());
  check('notranjost za garažo: vozilo brez podatkov je nima (miska, kozorog)', G.notr('miska') === null && G.notr('kozorog') === null);
  for (const id of PET) { const M = C.MODELS.find(m => m.id === id), K = M && R.kitTry(M.id, M.def.look), geo = K && K.geo, D = G.notr(id); if (!geo || !D) { check(`${id}: notranjost se zgradi`, false); continue; }
    const p = geo.attributes.position.array, P = G.popis(p, geo.attributes.color.array, geo.userData.ranges, M), odp = P.vrata.filter(v => v.odpre && /^door/.test(v.ime)).map(v => v.ime).sort();
    let x0 = 1e9, x1 = -1e9, y1 = -1e9, zm = 0; for (let i = 0; i < p.length; i += 3) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y1 = Math.max(y1, p[i + 1]); zm = Math.max(zm, Math.abs(p[i + 2])); }
    let fin = D.pos.length === D.n * 3 && D.nor.length === D.n * 3 && D.col.length === D.n * 3 && D.own.length === D.n && D.n === D.tri * 3, ins = true, cmin = 9, nl = true, deg = 0;
    for (let i = 0; i < D.n * 3; i++) if (!isFinite(D.pos[i]) || !isFinite(D.nor[i]) || !isFinite(D.col[i])) fin = false;
    for (let i = 0; i < D.n; i++) { const x = D.pos[i * 3], y = D.pos[i * 3 + 1], z = D.pos[i * 3 + 2]; if (x < x0 || x > x1 || y > y1 || y < 0 || Math.abs(z) > zm) ins = false;
      cmin = Math.min(cmin, Math.max(D.col[i * 3], D.col[i * 3 + 1], D.col[i * 3 + 2])); if (Math.abs(Math.hypot(D.nor[i * 3], D.nor[i * 3 + 1], D.nor[i * 3 + 2]) - 1) > 1e-3) nl = false; }
    for (let t = 0; t < D.tri; t++) { const q = (k) => [D.pos[t * 9 + k * 3], D.pos[t * 9 + k * 3 + 1], D.pos[t * 9 + k * 3 + 2]]; if (area(q(0), q(1), q(2)) < 1e-7) deg++; }
    const own = [...new Set(D.own.filter(Boolean))].sort();
    check(`${id}: notranjost za garažo (${D.tri} trikotnikov): končne vrednosti, znotraj lupine, enotske normale, brez izrojenih`, fin && ins && nl && deg === 0 && D.tri > 300 && D.tri < 1200, JSON.stringify([fin, ins, nl, deg, D.tri]));
    check(`${id}: barve notranjosti niso črne (najtemnejša ${cmin.toFixed(2)})`, cmin >= 0.22, String(cmin));
    check(`${id}: obloga pripada natanko vratom, ki se odprejo (${odp.join(', ')})`, own.join() === odp.join(), own.join() + ' / ' + odp.join());
    const N = G.NOTR[id]; check(`${id}: sedež, volan in armatura so med tlemi in streho, volan pred sedežem`, N.sed.every(s => s[1] > N.fl && s[1] + s[5] < y1 + 0.05) && N.vol[0] > N.sed[0][0] && N.vol[0] < N.arm[1] && N.vol[1] < y1 && N.arm[2] >= N.fl, JSON.stringify([N.fl, y1])); } }
{ const src = fs.readFileSync(path.join(ROOT, 'js/garage3d.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'garaza.html'), 'utf8');
  check('garage3d.js: zadnja stranska vrata so vrata (OPEN_KEY door2L, door2R)', /OPEN_KEY = \{[^}]*door2L: 'car:door', door2R: 'car:door'/.test(src));
  check('garage3d.js: šipe zunaj vrat in navidezna vrata se najdejo v winOf (GarOdp.panes, GarOdp.virtAll)', /GarOdp\.panes\(W, p, c, R \|\| null, cv\.M && cv\.M\.id, U\)/.test(src) && /GarOdp\.virtAll\(/.test(src));
  check('garage3d.js: odklop v winSet (GarOdp.pop), razbita šipa in šipa odtrganih vrat se ne premikata (winTap)', /else if \(S\.pop\) GarOdp\.pop\(S, p, a\)/.test(src) && /winBroken\[GarOdp\.glassIx\(sd\)\] \|\| cur\.v\.kit && cur\.v\.kit\.dead && cur\.v\.kit\.dead\[sd\]\) return null/.test(src));
  check('garage3d.js: dvig zadnjega stekla v winSet in z odprtimi vrati v winIn (GarOdp.lift)', /else if \(S\.lift\) \{ GarOdp\.lift\(S, p, a, G\.attributes\.normal\.array\)/.test(src) && /if \(S\.lift\) return GarOdp\.lift\(S, pa, S\.a, /.test(src));
  check('garage3d.js: tečaj za navidezna vrata (U.__vd) in odtrgan del se ne odpre', /U\.__vd\) && U\.__vd\[name\] \|\| U\.ranges\[name\]/.test(src) && /dead\[R\.src \|\| name\]/.test(src));
  check('garage3d.js: izrez se riše v eni dodatni mreži samo, ko je kaj rezanega odprto (odpMesh, GarOdp.cutApply)', /function odpMesh\(cv\)/.test(src) && /GarOdp\.cutApply\(/.test(src) && /if \(R\.cut\) odpMesh\(cv\)/.test(src) && /if \(S\.cut && !Q\) odpMesh\(cv\)/.test(src));
  const a = html.indexOf('js/garage-odpiranje.js'), b = html.indexOf('js/garage3d.js'); check('garaza.html: js/garage-odpiranje.js pred js/garage3d.js', a > 0 && a < b);
  check('garage3d.js: notranjost je ena dodatna mreža brez sence, samo ob odprtih vratih (notrMesh, GarOdp.notr)', /function notrMesh\(cv, name, mv\)/.test(src) && /notrMesh\(cv, name, mv\);/.test(src) && /GarOdp\.notr\(cv\.M\.id\)/.test(src) && /castShadow = false/.test(src.slice(src.indexOf('function notrMesh'), src.indexOf('function notrMesh') + 2600)));
  for (const f of ['index.html', 'js/game.js', 'js/render.js']) { const t = fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : ''; check(`${f}: dirka kode za odpiranje ne naloži`, !/garage-odpiranje|GarOdp/.test(t)); } }

console.log(`\n${n - bad}/${n} ok`);
process.exit(bad ? 1 : 0);
