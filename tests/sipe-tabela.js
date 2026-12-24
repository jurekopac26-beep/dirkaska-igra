// Tabela šip vseh vozil (#2098 K163): meritev za docs/sipe-tabela.md. Samo bere jedro (Core.PANE, panesOf, applyDamage), ničesar ne spreminja
// in ni test (tests/run.js ga ne zažene). Pravilo uporabnika: »ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem večjem trku še
// ena; vse šipe vozila so razbite, preden je vozilo uničeno in ni več vozno«.
//   node tests/sipe-tabela.js            (tabele v obliki Markdown)
//   node tests/sipe-tabela.js --json     (surove številke)
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');
const C = loadCore();
const GEN = C.PM.GEN, PM_WRECK = C.PM.WRECK, BIG = C.PANE.big + 0.2;
const car = (M) => { const c = new C.Car(M, { id: 1, phys: 'cs' }); c.dmgMode = 2; return c; };
const out = (c) => c.pane.out.reduce((s, v) => s + (v ? 1 : 0), 0);
const wheelOff = (c) => ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'].some(w => c.lost[w]);
// udarec k povprečnih udarcev tega vozila na mestu (u, w), deleža polovice dolžine in širine (kot tests/sipe-vsa-vozila.test.js)
const knock = (c, k, u, w) => C.applyDamage(c, k / C.hitsOf(c.m) / (c.m.dmgK || 1), u * c.m.len / 2, w * c.m.wid / 2);
const spots = (seed, m) => { const r = seeded(seed), L = []; for (let i = 0; i < m; i++) { const a = r() * Math.PI * 2; L.push([Math.cos(a) * 0.95, Math.sin(a) * 0.95]); } return L; };
const pct = (d) => Math.round(d * 100);
// vrsta enakih udarcev (k povprečnih) do uničenja (thr škode ali odtrgano kolo): šipe po vsakem udarcu
function row(M, k, S, thr) {
  const c = car(M), N = C.panesOf(M).length, seq = []; let allAt = -1, allDmg = -1, before = 0, i = 0, why = '';
  while (i < 3000) {
    before = out(c); const [u, w] = S[i % S.length]; knock(c, k, u, w); i++; const o = out(c);
    if (seq.length < 24) seq.push(o);
    const wr = wheelOff(c) ? 'kolo' : c.dmg >= thr ? 'škoda' : '';
    if (o >= N && allAt < 0 && !wr) { allAt = i; allDmg = c.dmg; }
    if (wr) { why = wr; break; }
  }
  return { seq, allAt, allDmg, wreckAt: i, wreckDmg: c.dmg, before, why, N, n: c.pane.n };
}
function measure(M, kind) {
  const thr = kind === 'igralec' ? 0.96 : PM_WRECK, PL = C.panesOf(M), N = PL.length;
  const A = row(M, BIG, spots(5, 400), thr), F = row(M, BIG, [[1, 0]], thr), H = row(M, 10, spots(5, 400), thr), X = row(M, 25, spots(5, 400), thr), X2 = row(M, 25, [[1, 0]], thr);
  // drobni udarci (0,5 povprečnega): škoda ob prvi in ob zadnji šipi
  const c = car(M), S2 = spots(9, 2000); let d1 = -1, dN = -1, k = 0;
  while (c.dmg < thr && k < 2000 && !wheelOff(c)) { knock(c, 0.5, S2[k][0], S2[k][1]); k++; const o = out(c); if (o > 0 && d1 < 0) d1 = c.dmg; if (o >= N && dN < 0) { dN = c.dmg; break; } }
  const step = (R) => R.seq.slice(0, R.allAt > 0 ? R.allAt : R.seq.length);
  const one = (R) => { const s = step(R); return s.every((v, j) => v === j + 1); };
  const atLeast = (R) => { const s = step(R); return s[0] >= 1 && s.every((v, j) => !j || v >= s[j - 1] + 1); };
  return { id: M.id, name: M.name, kind, N, own: !!M.panes, ids: PL.map(q => q.id).join(' '), thr, A, F, H, X, X2, d1, dN,
    first: A.seq[0], firstF: F.seq[0], one: one(A) && one(F), atLeast: atLeast(A) && atLeast(F) && atLeast(H) && atLeast(X),
    allBefore: [A, F, H, X, X2].map(R => R.allAt > 0 && R.allAt < R.wreckAt) };
}
const res = [];
for (const M of C.MODELS) res.push(measure(M, 'igralec'));
for (const M of C.PROMET || []) res.push(measure(M, 'promet'));
for (const p of Object.keys(GEN)) res.push(measure(GEN[p], 'promet-lupina'));
if (process.argv.includes('--json')) { console.log(JSON.stringify(res)); process.exit(0); }

const yn = (b) => b ? 'da' : '**NE**';
const cell = (R) => R.allAt > 0 && R.allAt < R.wreckAt ? `da (${R.allAt}. udarec, ${pct(R.allDmg)} %)` : `**ne** (${R.before}/${R.N} pred ${R.wreckAt}. udarcem, ${R.why})`;
const line = (r, label) => `| ${label} | ${r.N}${r.own ? '' : '*'} | ${r.ids} | ${r.first} / ${r.firstF} | ${yn(r.one)} | ${r.A.allAt} / ${r.F.allAt} | ${pct(r.A.allDmg)} % / ${pct(r.F.allDmg)} % | ${cell(r.H)} | ${cell(r.X)} | ${cell(r.X2)} | ${r.d1 < 0 ? '-' : pct(r.d1) + ' %'} → ${r.dN < 0 ? '-' : pct(r.dN) + ' %'} |`;
const HEAD = '| Vozilo | Šip | Seznam | Po 1. večjem trku (okrog / v nos) | Vsak naslednji natanko +1 | Udarcev do vseh (okrog / v nos) | Škoda, ko so vse razbite | Hudi trki (10): vse pred uničenjem | Zelo hudi (25), okrog | Zelo hudi (25), v nos | Drobni udarci: prva → zadnja šipa |\n|---|---|---|---|---|---|---|---|---|---|---|';
const sec = (title, L, lab) => { console.log(`\n### ${title}\n\n${HEAD}`); for (const r of L) console.log(line(r, lab(r))); };
sec('Igralčeva vozila (uničeno: 96 % škode ali odtrgano kolo)', res.filter(r => r.kind === 'igralec'), r => `${r.name} (\`${r.id}\`)`);
sec('Promet: kombi, avtobus, vlačilec, dostavni tovornjak (lupine PM_GEN; uničeno: 75 % ali odtrgano kolo)', res.filter(r => r.kind === 'promet-lupina'), r => `${r.name} (\`${r.id}\`)`);
// prometni avti (Core.PROMET): enaki izidi skupaj
{ const G = new Map(); for (const r of res.filter(r => r.kind === 'promet')) { const key = line(r, ''); if (!G.has(key)) G.set(key, []); G.get(key).push(r); }
  console.log(`\n### Promet: avti z lastnim modelom (Core.PROMET, ${res.filter(r => r.kind === 'promet').length}; uničeno: 75 % ali odtrgano kolo)\n\n${HEAD}`);
  for (const [, L] of G) console.log(line(L[0], `${L.length} vozil: ${L.slice(0, 6).map(r => '`' + r.id + '`').join(', ')}${L.length > 6 ? ' …' : ''}`)); }
// povzetek
{ const bad = (f) => res.filter(f).map(r => r.id);
  const P = (t, L) => console.log(`- ${t}: ${L.length}${L.length ? ' (' + L.slice(0, 40).join(', ') + (L.length > 40 ? ' …' : '') + ')' : ''}`);
  console.log('\n### Povzetek meritve\n'); console.log(`- vozil: ${res.length} (igralčevih ${C.MODELS.length}, prometnih avtov ${(C.PROMET || []).length}, prometnih lupin ${Object.keys(GEN).length})`);
  P('prvi večji trk ne razbije nobene šipe', bad(r => !(r.first >= 1 && r.firstF >= 1)));
  P('naslednji večji trk ne razbije vsaj še ene', bad(r => !r.atLeast));
  P('večji trki (3,2): niso vse razbite pred uničenjem', bad(r => !r.allBefore[0] || !r.allBefore[1]));
  P('hudi trki (10): zadnje šipe počijo šele z udarcem, ki vozilo uniči', bad(r => !r.allBefore[2]));
  P('zelo hudi trki (25), okrog: zadnje šipe šele z udarcem, ki vozilo uniči', bad(r => !r.allBefore[3]));
  P('zelo hudi trki (25), v nos: zadnje šipe šele z udarcem, ki vozilo uniči', bad(r => !r.allBefore[4]));
  P('brez lastnega seznama šip (štiri stare skupine, *)', bad(r => !r.own)); }
