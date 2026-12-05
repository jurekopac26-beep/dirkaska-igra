// Števec ob 5.00 (h-10, predlog 7 5. 12.): do 5 vrstic za predajo — odprti PR, včeraj na main, proge na main / 70 in napoved.
// Samo bere: gh api REST (tools/gh-rest.mjs) in git log / git show na origin/main (najprej git fetch origin main).
//   node tools/stevec.mjs                  izpis (ure ljubljanske; »včeraj« je včerajšnji dan po Ljubljani)
//   node tools/stevec.mjs --dry-run        samo pokaže, kaj bi bral (brez omrežja)
//   node tools/stevec.mjs --ref <ref> --danes 2026-12-05   druga veja ali drug »danes« (testi)
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ghList, repoSlug } from './gh-rest.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CILJ = 70, CILJ_DAN = '2026-12-23', TZ = 'Europe/Ljubljana';

const git = (...a) => { const r = spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20 }); return r.status === 0 ? r.stdout : null; };
export const dan = (ms) => new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(new Date(ms));  // YYYY-MM-DD po Ljubljani
const plusDni = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const slo = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd}. ${m}. ${y}`; };

// združitve na main (first-parent) po dnevih: [{ dan, pr|null, s }]
export function zdruzitve(log) {
  return log.split('\n').filter(Boolean).map(l => {
    const [ct, ...s] = l.split('\t'), subj = s.join('\t'), m = subj.match(/^Merge pull request #(\d+)/);
    return { dan: dan(Number(ct) * 1000), pr: m ? Number(m[1]) : null, s: subj };
  });
}

// prave proge na refu: datoteke js/tracks/*.js, brez testnih, zamrznjenih (pending) in različic (variantOf), kot tools/pregled-70-prog.js
export function proge(ref) {
  const { defs } = require('./pregled-70-prog.js');
  const files = (git('ls-tree', '--name-only', ref, 'js/tracks/') || '').split('\n').filter(f => f.endsWith('.js'));
  let n = 0;
  for (const f of files) for (const d of defs(git('show', ref + ':' + f) || '')) if (!d.test && !d.pending && !d.variantOf) n++;
  return n;
}

// napoved: dan, ko pri tempu na dan pridemo od »je« do »cilj« (null, če tempa ni)
export function napoved(danes, je, cilj, tempo) {
  if (je >= cilj) return danes;
  if (!(tempo > 0)) return null;
  return plusDni(danes, Math.ceil((cilj - je) / tempo));
}

// do 5 vrstic
export function vrstice({ danes, odprti, osnutki, vceraj, prog, prog14, zdr7 }) {
  const vc = plusDni(danes, -1), prs = vceraj.filter(z => z.pr).map(z => '#' + z.pr);
  const tempoP = (prog - prog14) / 14, tempoZ = zdr7 / 7, pripravljeni = odprti - osnutki;
  const nP = napoved(danes, prog, CILJ, tempoP), nZ = napoved(danes, 0, pripravljeni, tempoZ);
  const pozno = (d) => d && d > CILJ_DAN ? ' (po cilju ' + slo(CILJ_DAN) + ')' : '';
  return [
    `Odprti PR: ${odprti} (${pripravljeni} pripravljenih, ${osnutki} osnutkov).`,
    `Včeraj (${slo(vc)}) na main: ${vceraj.length} združitev` + (prs.length ? ` — ${prs.slice(0, 12).join(', ')}${prs.length > 12 ? ' …' : ''}.` : '.'),
    `Proge na main: ${prog} / ${CILJ} (v 14 dneh ${prog - prog14 >= 0 ? '+' : ''}${prog - prog14}).`,
    `Napoved: ${prog >= CILJ ? 'cilj prog dosežen' : nP ? `${CILJ} prog ~${slo(nP)}${pozno(nP)}` : `${CILJ} prog: ni tempa`}; ` +
      `vrsta pripravljenih PR prazna ~${nZ ? slo(nZ) + pozno(nZ) : '? (ni združitev v 7 dneh)'} (${tempoZ.toFixed(1)} združitev/dan).`,
  ];
}

function main(argv) {
  const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt('--ref', git('rev-parse', '--verify', '-q', 'origin/main') ? 'origin/main' : 'HEAD');
  const danes = opt('--danes', dan(Date.now())), slug = repoSlug();
  if (argv.includes('--dry-run')) {
    console.log(`stevec (dry-run): danes ${danes}, ref ${ref}, repo ${slug}`);
    console.log(`  gh api repos/${slug}/pulls?state=open&per_page=100&page=N`);
    console.log(`  git log --first-parent ${ref} (16 dni), git ls-tree/show ${ref}:js/tracks/ zdaj in pred 14 dnevi`);
    return 0;
  }
  const pulls = ghList(`repos/${slug}/pulls?state=open`);
  const zd = zdruzitve(git('log', '--first-parent', '--since=16.days', '--format=%ct%x09%s', ref) || '');
  const vc = plusDni(danes, -1), od7 = plusDni(danes, -7);
  const vceraj = zd.filter(z => z.dan === vc && z.pr);
  const zdr7 = zd.filter(z => z.pr && z.dan >= od7 && z.dan < danes).length;
  const pred14 = (git('rev-list', '-1', '--first-parent', '--before=' + plusDni(danes, -14) + 'T05:00:00+01:00', ref) || '').trim();
  const prog = proge(ref), prog14 = pred14 ? proge(pred14) : prog;
  for (const l of vrstice({ danes, odprti: pulls.length, osnutki: pulls.filter(p => p.draft).length, vceraj, prog, prog14, zdr7 })) console.log(l);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error('stevec: ' + e.message); process.exitCode = 2; }
}
