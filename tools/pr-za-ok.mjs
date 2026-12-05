// Seznam pripravljenih PR za Matejev »ok« ob 5.00 (predlog 7 5. 12.): kratek markdown — številka, naslov, veja, zelen/rdeč, konflikt.
// Samo bere: gh api REST (tools/gh-rest.mjs). Pripravljen = odprt in ne osnutek.
//   node tools/pr-za-ok.mjs                 vsi pripravljeni PR
//   node tools/pr-za-ok.mjs 1498 1325       samo ti (tudi osnutki)
//   node tools/pr-za-ok.mjs --dry-run       samo pokaže klice (brez omrežja)
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ghApi, ghList, repoSlug } from './gh-rest.mjs';

// stanje kroga po check-runs glave PR: rdeč (padel, preklican, čas), teče, zelen, ni kroga
export function krog(runs) {
  if (!runs.length) return 'ni kroga';
  if (runs.some(r => r.status === 'completed' && ['failure', 'cancelled', 'timed_out', 'action_required', 'startup_failure'].includes(r.conclusion))) return 'rdeč';
  if (runs.some(r => r.status !== 'completed')) return 'teče';
  return 'zelen';
}
export const konflikt = (pr) => pr.mergeable === false || pr.mergeable_state === 'dirty' ? 'konflikt' : pr.mergeable === true ? 'brez konflikta' : 'konflikt ?';
const ZNAK = { 'zelen': '🟢', 'rdeč': '🔴', 'teče': '🟡', 'ni kroga': '⚪' };

export function vrstica(pr, stanje) {
  const naslov = pr.title.length > 80 ? pr.title.slice(0, 79) + '…' : pr.title;
  return `- ${ZNAK[stanje] || ''} #${pr.number} ${naslov} — \`${pr.head.ref}\` — ${stanje}, ${konflikt(pr)}${pr.draft ? ' (osnutek)' : ''}`;
}

export function povzetek(rows) {
  const n = (s) => rows.filter(r => r.stanje === s).length, k = rows.filter(r => konflikt(r.pr) === 'konflikt').length;
  const zaOk = rows.filter(r => r.stanje === 'zelen' && konflikt(r.pr) === 'brez konflikta').length;
  return `**PR za »ok«: ${rows.length}** — zelenih ${n('zelen')}, rdečih ${n('rdeč')}, teče ${n('teče')}, brez kroga ${n('ni kroga')}; konfliktov ${k}; zelenih brez konflikta ${zaOk}.`;
}

function main(argv) {
  const slug = repoSlug(), nums = argv.filter(a => /^#?\d+$/.test(a)).map(a => Number(a.replace('#', '')));
  if (argv.includes('--dry-run')) {
    console.log(`pr-za-ok (dry-run): repo ${slug}, ${nums.length ? 'PR ' + nums.join(', ') : 'vsi odprti, ne osnutki'}`);
    if (!nums.length) console.log(`  gh api repos/${slug}/pulls?state=open&per_page=100&page=N`);
    console.log(`  za vsak PR: gh api repos/${slug}/pulls/<n> (mergeable), gh api repos/${slug}/commits/<sha>/check-runs`);
    return 0;
  }
  const list = nums.length ? nums : ghList(`repos/${slug}/pulls?state=open`).filter(p => !p.draft).map(p => p.number).sort((a, b) => a - b);
  const rows = list.map(n => {
    const pr = ghApi(`repos/${slug}/pulls/${n}`);
    return { pr, stanje: krog(ghList(`repos/${slug}/commits/${pr.head.sha}/check-runs`, 'check_runs')) };
  });
  console.log(povzetek(rows));
  console.log('');
  for (const r of rows) console.log(vrstica(r.pr, r.stanje));
  if (rows.some(r => r.pr.mergeable == null)) console.log('\n_konflikt ?: GitHub še računa; ponovi čez minuto._');
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error('pr-za-ok: ' + e.message); process.exitCode = 2; }
}
