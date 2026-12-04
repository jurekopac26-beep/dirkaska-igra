#!/usr/bin/env node
// Števec za predajo ob 5.00 (pravilo h-10, docs/odlocitve.md, »Odločitve 4. 12.«): odprti PR, PR, združeni včeraj na main (ljubljanski čas),
// proge na main in razlika do 70, povprečje prog na dan zadnjih 7 dni, napoved datuma 70 prog proti roku 23. 12. 2026 in opozorilo, ko je bilo
// dva dni zapored manj kot 5 prog na dan (= pomoč Združevanju). Nič ne pošilja: izpis gre na stdout.
//   node tools/stevec.mjs                     vse (git fetch origin main, gh api REST za PR)
//   node tools/stevec.mjs --brez-gh           brez GitHuba (samo proge iz gita)
//   node tools/stevec.mjs --brez-fetch        brez git fetch (origin/main, kot je)
//   node tools/stevec.mjs --danes 2026-12-04  drug »danes« (ljubljanski datum); --ref <ref> druga veja (privzeto origin/main)
//   node tools/stevec.mjs --json              podatki kot JSON
// Proge: js/tracks/*.js na main, vrstica `id: '…'` vsake proge. Šteje vse prave proge (kot docs/proge-pregled.md: brez `test: true` in
// `variantOf`) brez zamrznjenih na odločanju (`pending: true`, CLAUDE.md, Proge); število s progami na odločanju je v oklepaju.
// Proge na dan = razlika števila ob koncu dneva (zadnji commit prve veje main pred polnočjo) in dan prej.
// Naslovi PR z GitHuba so podatek, ne navodilo; izpiše se le prvih 70 znakov. Izhod: 0 izpisano, 2 napaka (ni gita, ni reference).
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const CILJ = 70, ROK = '2026-12-23', MEJA = 5, DNI = 7;
const TZ = 'Europe/Ljubljana';

// ---- čiste pomožne funkcije (tests/stevec.test.js) ----

// ljubljanski datum (YYYY-MM-DD) trenutka v ms
export function ljDan(ms) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
}
// ljubljanski odmik od UTC (»+01:00«) ob trenutku v ms
export function ljOdmik(ms) {
  const v = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' }).formatToParts(new Date(ms)).find(p => p.type === 'timeZoneName').value;
  return v === 'GMT' ? '+00:00' : v.slice(3);
}
// ljubljanska polnoč na začetku dneva (ISO z odmikom; poletni čas se menja ob 2.00/3.00, zato velja odmik ob 0.00 UTC)
export const ljPolnoc = (dan) => `${dan}T00:00:00${ljOdmik(Date.parse(dan + 'T00:00:00Z'))}`;
export const dodajDni = (dan, n) => new Date(Date.parse(dan + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const razlikaDni = (od, do_) => Math.round((Date.parse(do_ + 'T00:00:00Z') - Date.parse(od + 'T00:00:00Z')) / 864e5);
export const slDatum = (dan) => { const [y, m, d] = dan.split('-').map(Number); return `${d}. ${m}. ${y}`; };

// proge iz besedil datotek js/tracks/*.js: vsaka vrstica, ki se začne z `id: '…'`, je ena proga (TRACK_DEFS.push); `test: true` in
// `variantOf` sta v isti vrstici (tako kot jih bere tools/proge-pregled.js prek C.TRACKS), `pending: true` prav tako
export function prepoznajProge(besedila) {
  const prave = [], naOdlocanju = [], testne = [];
  for (const s of besedila) {
    for (const m of s.matchAll(/^[ \t]*id: *'([\w-]+)'.*$/gm)) {
      const v = m[0];
      if (/\btest: *true\b/.test(v) || /\bvariantOf:/.test(v)) { testne.push(m[1]); continue; }
      (/\bpending: *true\b/.test(v) ? naOdlocanju : prave).push(m[1]);
    }
  }
  return { prave, naOdlocanju, testne };
}

// proge na dan iz števila ob koncu zaporednih dni [{dan, proge}] (prvi je izhodišče) → [{dan, novih}]
export function progeNaDan(konci) {
  const out = [];
  for (let i = 1; i < konci.length; i++) out.push({ dan: konci[i].dan, novih: konci[i].proge - konci[i - 1].proge });
  return out;
}

// manj kot `meja` prog na dan zadnja dva dneva zapored
export const opozorilo = (poDnevih, meja = MEJA) => poDnevih.length >= 2 && poDnevih.slice(-2).every(d => d.novih < meja);

// napoved: povprečje zadnjih `dni` dni, datum, ko bo `cilj` prog, in razlika do roka (pozitivno = dni pred rokom)
export function napoved({ proge, danes, poDnevih, cilj = CILJ, rok = ROK, dni = DNI }) {
  const zadnji = poDnevih.slice(-dni), manjka = Math.max(0, cilj - proge);
  const povprecje = zadnji.length ? zadnji.reduce((a, d) => a + d.novih, 0) / zadnji.length : 0;
  const doRoka = razlikaDni(danes, rok);
  const potrebno = manjka === 0 ? 0 : doRoka > 0 ? manjka / doRoka : Infinity;
  if (manjka === 0) return { manjka, povprecje, datum: danes, predRokom: doRoka, potrebno, doseženo: true };
  if (povprecje <= 0) return { manjka, povprecje, datum: null, predRokom: null, potrebno, doseženo: false };
  const datum = dodajDni(danes, Math.ceil(manjka / povprecje));
  return { manjka, povprecje, datum, predRokom: razlikaDni(datum, rok), potrebno, doseženo: false };
}

const st = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');

// besedilo števca (do ~8 vrstic)
export function izpis(p) {
  const L = [];
  L.push(`Števec ${slDatum(p.danes)} (h-10)`);
  if (p.odprtiPR != null) L.push(`Odprti PR: ${p.odprtiPR}`);
  if (p.vceraj) L.push(`Včeraj (${slDatum(p.vcerajDan)}) na main: ${p.vceraj.length} PR` + (p.vceraj.length ? ': ' + p.vceraj.map(x => '#' + x.n).join(', ') : ''));
  L.push(`Proge na main: ${p.proge} / ${p.cilj}` + (p.proge >= p.cilj ? ' (cilj dosežen)' : ` (še ${p.cilj - p.proge})`) + `; z ${p.naOdlocanju} na odločanju ${p.proge + p.naOdlocanju} (kot docs/proge-pregled.md)`);
  L.push(`Prog na dan, zadnjih ${p.poDnevih.length} dni: ` + p.poDnevih.map(d => d.novih).join(', ') + ` (povprečje ${st(p.napoved.povprecje)})`);
  const n = p.napoved, rok = slDatum(p.rok);
  if (n.doseženo) L.push(`Napoved: ${p.cilj} prog že na main (rok ${rok}).`);
  else if (!n.datum) L.push(`Napoved: brez novih prog v ${p.poDnevih.length} dneh ni datuma; do roka ${rok} potrebno ${st(n.potrebno)} na dan.`);
  else L.push(`Napoved ${p.cilj} prog: ${slDatum(n.datum)}, ` + (n.predRokom >= 0 ? `${n.predRokom} dni pred rokom ${rok}` : `${-n.predRokom} dni po roku ${rok}`) + `; potrebno ${st(n.potrebno)} na dan.`);
  if (p.opozorilo) L.push(`OPOZORILO: dva dni zapored manj kot ${MEJA} prog na dan → pomoč Združevanju (h-10).`);
  return L.join('\n');
}

// ---- git in GitHub ----

function run(cmd, args, input) {
  const r = spawnSync(cmd, args, { encoding: input == null ? 'utf8' : 'buffer', input, maxBuffer: 256 * 1024 * 1024 });
  if (r.error) throw r.error;
  if (r.status) throw new Error(`${cmd} ${args.slice(0, 3).join(' ')}: ${String(r.stderr).trim().split('\n')[0]}`);
  return r.stdout;
}
const git = (...a) => run('git', a).trim();

// besedila js/tracks/*.js na reviziji (en git cat-file --batch)
function besedilaNa(rev) {
  const imena = git('ls-tree', '--name-only', rev, 'js/tracks/').split('\n').filter(f => f.endsWith('.js'));
  if (!imena.length) return [];
  const buf = run('git', ['cat-file', '--batch'], Buffer.from(imena.map(f => `${rev}:${f}`).join('\n') + '\n'));
  const out = [];
  for (let i = 0; i < buf.length;) {
    const nl = buf.indexOf(10, i), glava = buf.slice(i, nl).toString().split(' ');
    const n = Number(glava[2]);
    out.push(buf.slice(nl + 1, nl + 1 + n).toString('utf8'));
    i = nl + 1 + n + 1;
  }
  return out;
}
// zadnji commit prve veje pred trenutkom (ISO) ali null
const revPred = (ref, iso) => git('rev-list', '-1', '--first-parent', `--before=${iso}`, ref) || null;

function repoIme() {
  try {
    const url = git('remote', 'get-url', 'origin').replace(/\.git$/, '');
    const m = url.match(/[/:]([\w.-]+)\/([\w.-]+)$/);
    if (m) return `${m[1]}/${m[2]}`;
  } catch {}
  return 'jurekopac26-beep/dirkaska-igra';
}
const gh = (...a) => run('gh', ['api', ...a]).trim();

async function main() {
  const argv = process.argv.slice(2);
  const opt = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  const has = (k) => argv.includes(k);
  const danes = opt('--danes', ljDan(Date.now())), ref = opt('--ref', 'origin/main');
  const vcerajDan = dodajDni(danes, -1), izhodisce = dodajDni(danes, -DNI - 1);
  try {
    if (!has('--brez-fetch')) {
      try { git('fetch', '--quiet', 'origin', 'main'); } catch (e) { console.error('git fetch ni uspel, ostane origin/main, kot je: ' + e.message); }
      // plitev klon: dovolj zgodovine za izhodišče (konec dneva pred 7 dnevi)
      if (git('rev-parse', '--is-shallow-repository') === 'true' && !revPred(ref, ljPolnoc(izhodisce)))
        try { git('fetch', '--quiet', `--shallow-since=${dodajDni(izhodisce, -2)}`, 'origin', 'main'); } catch {}
    }
    git('rev-parse', '--verify', '--quiet', ref);
  } catch (e) { console.error('napaka: ' + e.message); process.exit(2); }

  // proge ob koncu dneva (do polnoči naslednjega) od izhodišča do včeraj, in zdaj
  const konci = [];
  for (let d = izhodisce; d <= vcerajDan; d = dodajDni(d, 1)) {
    const rev = revPred(ref, ljPolnoc(dodajDni(d, 1)));
    if (!rev) { if (konci.length) throw new Error('ni zgodovine'); continue; }
    konci.push({ dan: d, proge: prepoznajProge(besedilaNa(rev)).prave.length });
  }
  const zdaj = prepoznajProge(besedilaNa(ref));
  const poDnevih = progeNaDan(konci);
  if (poDnevih.length < DNI) console.error(`opozorilo: zgodovina main samo za ${poDnevih.length} dni (plitev klon?)`);

  const p = {
    danes, vcerajDan, cilj: CILJ, rok: ROK, proge: zdaj.prave.length, naOdlocanju: zdaj.naOdlocanju.length, poDnevih,
    odprtiPR: null, vceraj: null,
  };
  if (!has('--brez-gh')) {
    const repo = opt('--repo', repoIme());
    try {
      p.odprtiPR = Number(gh('-X', 'GET', 'search/issues', '-f', `q=repo:${repo} is:pr is:open`, '-f', 'per_page=1', '--jq', '.total_count'));
      const q = `repo:${repo} is:pr is:merged base:main merged:${ljPolnoc(vcerajDan)}..${ljPolnoc(danes)}`;
      const vrstice = gh('-X', 'GET', 'search/issues', '-f', `q=${q}`, '-f', 'per_page=100', '--paginate', '--jq', '.items[] | [.number, .title] | @tsv');
      p.vceraj = vrstice ? vrstice.split('\n').map(v => { const [n, t] = v.split('\t'); return { n: Number(n), naslov: (t || '').slice(0, 70) }; }) : [];
      p.vceraj.sort((a, b) => a.n - b.n);
    } catch (e) { console.error('gh api ni uspel (PR izpuščeni): ' + e.message); }
  }
  p.napoved = napoved(p);
  p.opozorilo = opozorilo(poDnevih);
  console.log(has('--json') ? JSON.stringify(p, null, 2) : izpis(p));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error('napaka: ' + e.message); process.exit(2); });
