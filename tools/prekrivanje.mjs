// Prekrivanje z odprtimi PR (predlog 5. 12.): katere odprte PR urejajo iste datoteke kot ta veja. Seja ga požene pred začetkom dela,
// da ne dela vzporedno z drugo sejo na istih datotekah. Samo bere: git diff in gh api REST (pulls, pulls/<n>/files; brez GraphQL).
//   node tools/prekrivanje.mjs <veja>                         datoteke veje: git diff origin/main...<veja> (veja se po potrebi pridobi)
//   node tools/prekrivanje.mjs --datoteke js/tracks/spa.js,docs/proge/spa.md   datoteke, ki jih šele nameravaš urejati
//   node tools/prekrivanje.mjs <veja> --dry-run               samo pokaže datoteke in klice
// Skupne datoteke (README.md, docs/*.md, tests/run.js, js/lang.js, …: ureja jih skoraj vsak PR, spori so navadno mehanski) so izpisane
// posebej in ne štejejo. Izhod: 0 brez prekrivanja, 1 prekrivanje, 2 napaka.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ghList, ghListMany, repoSlug } from './gh-rest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const git = (...a) => { const r = spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }); return r.status === 0 ? r.stdout.trim() : null; };

export const skupna = (f) => /^(README\.md|CLAUDE\.md|index\.html|sw\.js|package(-lock)?\.json|js\/lang\.js|js\/menu-data\.js|tests\/run\.js)$/.test(f) ||
  /^docs\/[^/]+\.md$/.test(f) || /^tests\/golden\//.test(f);

// prs: [{ number, title, ref, files: [..] }] → { prave: [{pr, files}], skupne: [{pr, files}] }, po številu skupnih datotek
export function prekrivanje(mine, prs) {
  const set = new Set(mine), prave = [], skupne = [];
  for (const pr of prs) {
    const both = pr.files.filter(f => set.has(f));
    if (!both.length) continue;
    const real = both.filter(f => !skupna(f));
    (real.length ? prave : skupne).push({ pr, files: real.length ? real : both });
  }
  const by = (a, b) => b.files.length - a.files.length || a.pr.number - b.pr.number;
  return { prave: prave.sort(by), skupne: skupne.sort(by) };
}

export function izpis(mine, { prave, skupne }, kaj) {
  const l = [`${kaj}: ${mine.length} datotek; prekrivanje z ${prave.length} odprtimi PR` + (skupne.length ? ` (+${skupne.length} samo v skupnih datotekah)` : '') + '.'];
  const fl = (fs) => fs.slice(0, 6).join(', ') + (fs.length > 6 ? ` (+${fs.length - 6})` : '');
  for (const { pr, files } of prave) l.push(`- #${pr.number} ${pr.title} (\`${pr.ref}\`): ${fl(files)}`);
  if (skupne.length) {
    const n = {};
    for (const { files } of skupne) for (const f of files) n[f] = (n[f] || 0) + 1;
    l.push(`Samo skupne datoteke (${skupne.length} PR): ` + Object.entries(n).sort((a, b) => b[1] - a[1]).map(([f, k]) => `${f} ${k} PR`).join(', ') + '.');
  }
  return l;
}

function refVeje(veja) {
  for (const r of ['origin/' + veja, veja]) if (git('rev-parse', '--verify', '-q', r + '^{commit}')) return r;
  if (git('fetch', '-q', 'origin', `${veja}:refs/remotes/origin/${veja}`) == null) return null;
  return 'origin/' + veja;
}

async function main(argv) {
  const a = [...argv], i = a.indexOf('--datoteke'), dat = i >= 0 ? a.splice(i, 2)[1] : null, dry = a.includes('--dry-run');
  const veja = a.find(x => !x.startsWith('--')), slug = repoSlug();
  if (!veja && !dat) { console.log('uporaba: node tools/prekrivanje.mjs <veja> | --datoteke a,b [--dry-run]'); return 2; }
  let mine;
  if (dat) mine = dat.split(',').map(s => s.trim()).filter(Boolean);
  else {
    const ref = refVeje(veja), base = git('rev-parse', '--verify', '-q', 'origin/main') ? 'origin/main' : 'main';
    if (!ref) { console.error('prekrivanje: veje ' + veja + ' ni'); return 2; }
    mine = (git('diff', '--name-only', base + '...' + ref) || '').split('\n').filter(Boolean);
  }
  const kaj = dat ? 'Datoteke' : 'Veja ' + veja;
  if (dry) {
    console.log(`prekrivanje (dry-run): ${kaj}: ${mine.join(', ') || '(nič)'}`);
    console.log(`  gh api repos/${slug}/pulls?state=open&per_page=100&page=N, za vsak PR repos/${slug}/pulls/<n>/files`);
    return 0;
  }
  if (!mine.length) { console.log(kaj + ': ni spremenjenih datotek.'); return 0; }
  const open = ghList(`repos/${slug}/pulls?state=open`).filter(p => !veja || p.head.ref !== veja);
  const files = await ghListMany(open.map(p => `repos/${slug}/pulls/${p.number}/files`));
  const prs = open.map((p, k) => ({ number: p.number, title: p.title, ref: p.head.ref, files: (files[k] || []).map(f => f.filename) }));
  const r = prekrivanje(mine, prs);
  for (const l of izpis(mine, r, kaj)) console.log(l);
  return r.prave.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then(c => { process.exitCode = c; }, e => { console.error('prekrivanje: ' + e.message); process.exitCode = 2; });
}
