// @run with ^js/garage-odpiranje\.js$|^js/garage3d\.js$|^js/cars/|^js/render\.js$|^garaza\.html$|^docs/garaza-detajl\.md$
// Garaža: vsa vrata in vse šipe vsakega vozila (js/garage-odpiranje.js, 24. 12. 2026; docs/garaza-detajl.md, »Vrata in šipe«). Brez
// brskalnika, nad karoserijo iz Render.kitTry, za vsa vozila iz Core.MODELS (tudi vozila iz prometa, ki jih garaža ne kaže):
//  - popis: vsaka vrata se odprejo ali imajo zapisan razlog; vsaka šipa ima način (spust, odklop, z vrati) ali zapisan razlog
//  - vse steklo je razvrščeno: trikotniki šip in fiksnih stekel skupaj = vsi stekleni trikotniki v razponih, ki nosijo šipe
//  - spust in odklop premakneta samo svojo šipo in jo vrneta natanko; odklop: sprednji rob miruje, zadnji gre do ~6 cm navzven
//  - vsaka prava vrata (razpon door*, trunk, tailgate) imajo oglišča; navidezna vrata (GarOdp.virt) imajo čist rob, pokončen tečaj,
//    nosijo vse steklo svoje šipe in se ne prekrivajo z drugimi vrati
//  - kar ostane zaprto, je natanko to, kar je tu zapisano (ZAPRTA): sprememba modela se pokaže
//  - garaža kodo uporablja (garage3d.js: OPEN_KEY z door2, winOf -> GarOdp.panes, winSet -> GarOdp.pop, hinged z U.__vd), skripta je
//    v garaza.html pred garage3d.js, tabela v docs/garaza-detajl.md je enaka izpisu (node tests/garage-odpiranje.test.js --tabela)
//   node tests/garage-odpiranje.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const L = require('./lib/deli-geo.js');
const G = require('../js/garage-odpiranje.js');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; if (!ok || !process.argv.includes('--tabela')) console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const C = loadCore(), R = L.loadRender(C).Render, ROOT = path.join(__dirname, '..');
// (vrata, ki ostanejo zaprta, in zakaj: vozilo -> ključ razloga v GarOdp.RAZLOG)
const ZAPRTA = { kozorog: 'lupina', merjasec: 'lupina', tur: 'lupina', mrozdirka: 'lupina', medved: 'skupaj', vran: 'skupaj', los4x4: 'skupaj', superkombi: 'drsna', nosorogmt: 'drsna',
  pmestni: 'lupina', pobli: 'lupina', pkompaktnix: 'lupina', pdruzinski: 'drsna', pkompaktni: 'lupina', pmalix: 'lupina', pkupex: 'lupina', pterenec: 'lupina', pokrogli: 'lupina', pelektricni: 'lupina', plimuzina: 'lupina' };
const NAVIDEZNA = ['zlatica', 'mrmot'], PRAVA2 = ['predsednik', 'skobec'];   // (zadnja stranska vrata: izrezana iz lupine; svoj razpon modela)
const IME = { doorL: 'leva', doorR: 'desna', door2L: 'zadnja leva', door2R: 'zadnja desna', trunk: 'prtljažna', tailgate: 'zadnja' };
const rows = [], glOf = (p, c, U) => { let k = 0; const Lr = []; for (const nm in U.ranges) { const r = U.ranges[nm]; if (!/^(body|door|quarter|fender|trunk|tailgate|screen|roof|cab)/.test(nm)) continue; for (const q of [r.o, r.i]) if (q && q[1] > q[0]) Lr.push(q); }
  for (let t = 0; t < p.length / 9; t++) if (G.isGl(c, t * 9) && G.isGl(c, t * 9 + 3) && G.isGl(c, t * 9 + 6) && Lr.some(q => t * 3 >= q[0] && t * 3 < q[1])) k++; return k; };
const stats = { vozil: 0, kit: 0, vrata: 0, zaprta: 0, spust: 0, odklop: 0, fiksne: 0 };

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
    const W = G.sipeOf(p, c, U.ranges, M.id), F = W.fix, all = glOf(p, c, U); let got = F.W + F.R + F.RV + F.S + F.T + F.D; for (const k in W.s) got += W.s[k].v.length / 3;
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
    const VA = G.virtAll(M.id, { ranges: U.ranges }, p), doors = ['doorL', 'doorR', 'door2L', 'door2R'].filter(nm => U.ranges[nm]).map(nm => [nm, U.ranges[nm]]);
    for (const nm in VA) { const r = VA[nm], runs = [r.o].concat(r.x), T = new Set(); for (const q of runs) for (let i = q[0]; i < q[1]; i++) T.add(i);
      if (r.rez) errs.push(nm + ': rob ni čist'); if (Math.abs(r.hinge[0][0] - r.hinge[1][0]) > 0.05 || !(r.hinge[1][1] - r.hinge[0][1] > 0.4)) errs.push(nm + ': tečaj ni pokončen');
      if (W.s[nm] && !W.s[nm].v.every(i => T.has(i))) errs.push(nm + ': steklo ni v vratih');
      for (const [dn, d] of doors) if (dn !== r.src) for (const q of runs) if (q[0] < d.o[1] && q[1] > d.o[0]) errs.push(nm + ': prekriva ' + dn);
      const s = G.sideOf(nm); for (const i of T) if (p[i * 3 + 2] * s < 0) { errs.push(nm + ': oglišče na drugi strani'); break; } }
    if (NAVIDEZNA.includes(M.id) && !(VA.door2L && VA.door2R)) errs.push('navidezna zadnja vrata se ne odprejo');
    if (PRAVA2.includes(M.id) && !(U.ranges.door2L && U.ranges.door2R && W.s.door2L && W.s.door2R)) errs.push('zadnja vrata ali njihove šipe manjkajo');
  }
  const shut = P.vrata.filter(v => !v.odpre && /^door2/.test(v.ime)), want = ZAPRTA[M.id];
  if (want ? !(shut.length === 2 && shut.every(v => v.razlog === G.RAZLOG[want])) : shut.length) errs.push('zaprta zadnja vrata: ' + (shut.map(v => v.ime).join(', ') || 'nobena') + ', zapisano: ' + (want || 'nobena'));
  check(`${M.id}: vrata ${P.vrata.filter(v => v.odpre).map(v => v.ime).join(' ') || '-'}; šipe ${P.sipe.map(s => s.id + (s.nacin ? ':' + s.nacin : ':zaprta')).join(' ') || '-'}`, !errs.length, errs.slice(0, 4).join('; '));
  const od = P.vrata.filter(v => v.odpre).map(v => IME[v.ime] + (v.virt || /^door2/.test(v.ime) ? ' (novo)' : '')), za = P.vrata.filter(v => !v.odpre).map(v => (IME[v.ime] || v.ime) + ' [' + Object.keys(G.RAZLOG).find(k => G.RAZLOG[k] === v.razlog || 0) + ']');
  const sp = (nacin) => P.sipe.filter(s => s.nacin === nacin).map(s => s.id).join(' ') || '–', fx = P.sipe.filter(s => !s.nacin).map(s => s.id + (s.id === 'bočne' ? ' (ni)' : '')).join(' ') || '–';
  rows.push(`| ${M.id}${(M.def && M.def.traffic) ? ' (promet)' : M.retired ? ' (upokojen)' : ''} | ${od.join(', ') || '–'} | ${[...new Set(za.map(z => z.replace(/^zadnja (leva|desna)/, 'zadnji stranski').replace('[undefined]', '[ne]')))].join(', ') || '–'} | ${sp('spust')} | ${sp('odklop')} | ${sp('z vrati')} | ${fx} |`);
}
check('vozila: vsa iz Core.MODELS, tudi 12 iz prometa', stats.vozil === C.MODELS.length && C.MODELS.filter(m => m.def && m.def.traffic).length === 12, JSON.stringify(stats));

const TAB = ['| Vozilo | Vrata se odprejo | Vrata zaprta [razlog] | Šipe: spust | Šipe: odklop | Z vrati | Šipe zaprte |', '|---|---|---|---|---|---|---|'].concat(rows).join('\n');
if (process.argv.includes('--tabela')) console.log(TAB);
{ const src = fs.readFileSync(path.join(ROOT, 'js/garage3d.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'garaza.html'), 'utf8'), doc = fs.readFileSync(path.join(ROOT, 'docs/garaza-detajl.md'), 'utf8');
  check('garage3d.js: zadnja stranska vrata so vrata (OPEN_KEY door2L, door2R)', /OPEN_KEY = \{[^}]*door2L: 'car:door', door2R: 'car:door'/.test(src));
  check('garage3d.js: šipe zunaj vrat in navidezna vrata se najdejo v winOf (GarOdp.panes, GarOdp.virtAll)', /GarOdp\.panes\(W, p, c, R \|\| null, cv\.M && cv\.M\.id\)/.test(src) && /GarOdp\.virtAll\(/.test(src));
  check('garage3d.js: odklop v winSet (GarOdp.pop), razbita šipa se ne premika (winTap)', /else if \(S\.pop\) GarOdp\.pop\(S, p, a\)/.test(src) && /winBroken\[GarOdp\.glassIx\(sd\)\]\) return null/.test(src));
  check('garage3d.js: tečaj za navidezna vrata (U.__vd) in odtrgan del se ne odpre', /U\.__vd && U\.__vd\[name\] \|\| U\.ranges\[name\]/.test(src) && /dead\[R\.src \|\| name\]/.test(src));
  const a = html.indexOf('js/garage-odpiranje.js'), b = html.indexOf('js/garage3d.js'); check('garaza.html: js/garage-odpiranje.js pred js/garage3d.js', a > 0 && a < b);
  const miss = rows.filter(r => !doc.includes(r)); check('docs/garaza-detajl.md: tabela »Vrata in šipe« je enaka izpisu (--tabela)', !miss.length, miss.slice(0, 3).join(' // '));
  for (const f of ['index.html', 'js/game.js', 'js/render.js']) { const t = fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : ''; check(`${f}: dirka kode za odpiranje ne naloži`, !/garage-odpiranje|GarOdp/.test(t)); } }

console.log(`\n${n - bad}/${n} ok`);
process.exit(bad ? 1 : 0);
