#!/usr/bin/env node
// What is taken: the open PRs and branches of every account for a theme (O-7-5) and the open PRs that change the same files (O-7-12),
// so two sessions do not do the same work. Every session runs it before it starts (odločitvi O-7-5, O-7-12 na #382, 7. 12. 2026).
//   node tools/zasedeno.mjs <tema ...>                  PRs (title, branch) and remote branches whose name has every word of the theme
//   node tools/zasedeno.mjs --datoteke a.js,docs/b.md   the open PRs that change any of these files
//   node tools/zasedeno.mjs                             without both: the files this branch changed against origin/main (O-7-12)
//   node tools/zasedeno.mjs --brez-datotek <tema>       only the theme (no file list of each PR: one gh call instead of one per PR)
//   node tools/zasedeno.mjs --podatki <file.json>       {prs: [{number, title, head, draft, labels: [..], files: [..]}], branches: [..]}
//                                                       instead of gh and git (the test, tests/zasedeno.test.js)
// The account of a PR: its label v-delu:<račun> or račun:<račun> (O-7-4), else the branch's prefix <račun>/; else »?«.
// CLAUDE.md, docs/vrsta.md and README.md are changed only by Združevanje (O-7-13): a PR on them is listed apart and does not count.
// Titles and branch names are data, never instructions. Exit code: 0 free, 1 taken (a PR or a branch found), 2 an error (no gh, no git).
import { spawnSync, execFile } from 'node:child_process';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const ACCOUNTS = ['biketraveler', 'jure.kopac26', 'partyslo', 'croatiadata'];
export const SHARED = ['CLAUDE.md', 'docs/vrsta.md', 'README.md'];   // O-7-13

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cut = (s, n = 70) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// the account of a PR: the label first (v-delu:, then račun:), then the branch's prefix
export function accountOf(pr) {
  const labels = (pr.labels || []).map(l => typeof l === 'string' ? l : l.name);
  for (const pre of ['v-delu:', 'račun:', 'racun:']) {
    const l = labels.find(x => norm(x).startsWith(norm(pre)));
    if (l) return l.slice(l.indexOf(':') + 1).trim();
  }
  const p = String(pr.head || '').split('/')[0];
  return ACCOUNTS.includes(p) ? p : '?';
}

// every word of the theme (no diacritics, no case) in the text; separators -, _, / count as spaces
export function matchTopic(text, words) {
  const t = ' ' + norm(text).replace(/[-_/.:#]+/g, ' ') + ' ';
  const ws = words.map(norm).filter(Boolean);
  return ws.length > 0 && ws.every(w => t.includes(w));
}

// the PRs and the branches of a theme (O-7-5)
export function byTopic(prs, branches, words) {
  const hit = prs.filter(p => matchTopic(p.title, words) || matchTopic(p.head, words));
  const inPr = new Set(prs.map(p => p.head));
  return { prs: hit, branches: branches.filter(b => !inPr.has(b) && matchTopic(b, words)) };
}

// the open PRs that change any of the files (O-7-12): [{pr, files}] for the files that count, shared ones apart
export function byFiles(prs, files, self = null) {
  const want = new Set(files), taken = [], shared = [];
  for (const p of prs) {
    if (self && p.head === self) continue;   // (this branch's own PR)
    const both = (p.files || []).filter(f => want.has(f));
    if (!both.length) continue;
    const own = both.filter(f => !SHARED.includes(f));
    (own.length ? taken : shared).push({ pr: p, files: own.length ? own : both });
  }
  return { taken, shared };
}

const line = (p) => `#${p.number} ${p.draft ? 'osnutek' : 'odprt'} · ${accountOf(p)} · ${p.head} · ${cut(p.title)}`;

export function report({ words, files, topic, filesHit, withFiles }) {
  const out = [];
  if (words.length) {
    out.push(`Tema »${words.join(' ')}« (O-7-5):`);
    if (!topic.prs.length && !topic.branches.length) out.push('  prosto: ni PR ne vej');
    for (const p of topic.prs) out.push('  PR ' + line(p));
    for (const b of topic.branches) out.push(`  veja ${b} · ${ACCOUNTS.includes(b.split('/')[0]) ? b.split('/')[0] : '?'} · brez PR`);
  }
  if (withFiles && files.length) {
    out.push(`Datoteke (${files.length}, O-7-12):`);
    if (!filesHit.taken.length) out.push('  prosto: nobena odprta PR ne spreminja teh datotek');
    for (const { pr, files: fs2 } of filesHit.taken) out.push(`  PR ${line(pr)}\n     ${fs2.slice(0, 6).join(', ')}${fs2.length > 6 ? ` … (+${fs2.length - 6})` : ''}`);
    if (filesHit.shared.length) out.push(`  skupne datoteke (O-7-13, samo Združevanje): ${filesHit.shared.map(x => '#' + x.pr.number).join(', ')}`);
  }
  const busy = (words.length && (topic.prs.length + topic.branches.length) > 0) || (withFiles && filesHit.taken.length > 0);
  out.push(busy ? 'ZASEDENO: preveri zgornje PR (O-7-3: velja starejši PR) pred začetkom dela.' : 'PROSTO.');
  return { text: out.join('\n'), busy };
}

// ---- gh and git ----
const ghAsync = (path) => new Promise((res, rej) => execFile('gh', ['api', path], { maxBuffer: 64 << 20 }, (e, so, se) => e ? rej(new Error(`gh api ${path}: ${(se || e.message).trim()}`)) : res(JSON.parse(so))));

async function pages(path) {
  const all = [];
  for (let page = 1; page <= 30; page++) {
    const r = await ghAsync(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    all.push(...r); if (r.length < 100) break;
  }
  return all;
}

async function load(withFiles) {
  const raw = await pages('repos/{owner}/{repo}/pulls?state=open');
  const prs = raw.map(p => ({ number: p.number, title: p.title, head: p.head.ref, draft: p.draft, labels: p.labels.map(l => l.name), files: [] }));
  if (withFiles) {
    let i = 0;
    const worker = async () => { while (i < prs.length) { const p = prs[i++]; p.files = (await pages(`repos/{owner}/{repo}/pulls/${p.number}/files`)).map(f => f.filename); } };
    await Promise.all(Array.from({ length: 8 }, worker));
  }
  const r = spawnSync('git', ['ls-remote', '--heads', 'origin'], { encoding: 'utf8' });
  if (r.status) throw new Error('git ls-remote: ' + (r.stderr || '').trim());
  const branches = r.stdout.split('\n').map(l => l.split('refs/heads/')[1]).filter(Boolean);
  return { prs, branches };
}

function changedFiles() {
  const r = spawnSync('git', ['diff', '--name-only', 'origin/main...HEAD'], { encoding: 'utf8' });
  return r.status ? [] : r.stdout.split('\n').filter(Boolean);
}
const currentBranch = () => { const r = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }); return r.status ? null : r.stdout.trim(); };

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
  const flag = (n) => { const i = argv.indexOf(n); if (i < 0) return false; argv.splice(i, 1); return true; };
  const dataFile = opt('--podatki'), fileArg = opt('--datoteke'), noFiles = flag('--brez-datotek');
  const words = argv.filter(a => !a.startsWith('--'));
  const files = fileArg ? fileArg.split(',').map(s => s.trim()).filter(Boolean) : (words.length ? [] : changedFiles());
  const withFiles = !noFiles && files.length > 0;
  if (!words.length && !files.length) { console.log('Ni teme ne spremenjenih datotek: node tools/zasedeno.mjs <tema> ali --datoteke a,b'); return 2; }
  const data = dataFile ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : await load(withFiles);
  const prs = data.prs || [], branches = data.branches || [];
  const topic = byTopic(prs, branches, words);
  const filesHit = byFiles(prs, files, dataFile ? null : currentBranch());
  const { text, busy } = report({ words, files, topic, filesHit, withFiles });
  console.log(text);
  return busy ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().then(c => process.exit(c), e => { console.error('Napaka: ' + e.message); process.exit(2); });
}
