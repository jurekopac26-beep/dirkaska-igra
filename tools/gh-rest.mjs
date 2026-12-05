// GitHub REST through the gh CLI for the routine tools (tools/stevec.mjs, tools/pr-za-ok.mjs, tools/prekrivanje.mjs): only `gh api` REST
// (GraphQL and gh pr / gh issue are refused in the sessions), pages by per_page=100&page=N (--paginate can stop after the first page).
// Tests: GH_FIXTURE=<file.json> answers from a map { "<path without the query>": <JSON> } instead of the network (a list for a paged path).
import { execFile, spawnSync } from 'node:child_process';
import fs from 'node:fs';

// owner/name of the repository: GITHUB_REPOSITORY, else the origin remote's URL, else the project's own
export function repoSlug() {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  const r = spawnSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' });
  const m = /[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?\s*$/.exec(r.stdout || '');
  return m ? m[1] + '/' + m[2] : 'jurekopac26-beep/dirkaska-igra';
}

let fixture = null;
function fromFixture(p) {
  if (!fixture) fixture = JSON.parse(fs.readFileSync(process.env.GH_FIXTURE, 'utf8'));
  const key = p.split('?')[0];
  if (!(key in fixture)) throw new Error('GH_FIXTURE: no answer for ' + key);
  return fixture[key];
}

// one call; throws with gh's message on an error
export function ghApi(p) {
  if (process.env.GH_FIXTURE) return fromFixture(p);
  const r = spawnSync('gh', ['api', '-H', 'Accept: application/vnd.github+json', p], { encoding: 'utf8', maxBuffer: 256 << 20 });
  if (r.status !== 0) throw new Error('gh api ' + p + ': ' + ((r.stderr || '').trim().split('\n')[0] || 'exit ' + r.status));
  return JSON.parse(r.stdout || 'null');
}

// every page of a list (pick: the list inside an object answer, e.g. check-runs' check_runs)
export function ghList(p, pick = null, max = 30) {
  if (process.env.GH_FIXTURE) { const v = fromFixture(p); return pick ? v[pick] : v; }
  const out = [], sep = p.includes('?') ? '&' : '?';
  for (let page = 1; page <= max; page++) {
    const v = ghApi(p + sep + 'per_page=100&page=' + page), list = pick ? (v && v[pick]) || [] : v || [];
    out.push(...list);
    if (list.length < 100) break;
  }
  return out;
}

// the same, many at once (n calls at a time): for a call per open PR (tools/prekrivanje.mjs)
const ghApiAsync = (p) => process.env.GH_FIXTURE ? Promise.resolve().then(() => fromFixture(p)) : new Promise((res, rej) =>
  execFile('gh', ['api', '-H', 'Accept: application/vnd.github+json', p], { encoding: 'utf8', maxBuffer: 256 << 20 }, (e, out, err) =>
    e ? rej(new Error('gh api ' + p + ': ' + ((err || '').trim().split('\n')[0] || e.message))) : res(JSON.parse(out || 'null'))));
export async function ghListMany(paths, n = 8) {
  const out = new Array(paths.length);
  let next = 0;
  async function one(p) {
    if (process.env.GH_FIXTURE) return ghApiAsync(p);
    const all = [], sep = p.includes('?') ? '&' : '?';
    for (let page = 1; page <= 30; page++) { const v = await ghApiAsync(p + sep + 'per_page=100&page=' + page) || []; all.push(...v); if (v.length < 100) break; }
    return all;
  }
  await Promise.all(Array.from({ length: Math.min(n, paths.length) }, async () => { while (next < paths.length) { const i = next++; out[i] = await one(paths[i]); } }));
  return out;
}
