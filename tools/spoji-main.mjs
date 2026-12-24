#!/usr/bin/env node
// Merges main (or another branch) into the current branch and resolves the mechanical conflicts by itself, so a session does not
// spend its time and tokens on them (docs/varcevanje.md, C):
//   node tools/spoji-main.mjs                       git fetch origin main, then merge origin/main
//   node tools/spoji-main.mjs origin/<branch>       merge another branch (the train: each pull request's branch in turn)
//   node tools/spoji-main.mjs <ref> --no-fetch      without git fetch (tests, no network)
// Resolved by itself: the pages (index.html, garaza.html) by node tools/stamp.js --merge (it merges each page again without the stamps
// an older branch still carries, and keeps both sides' new links where both added some at the same place, e.g. two new tracks); the
// texts and lists hunk by hunk (the diff3 conflict style gives the common base of both sides; *.md, tests/run.js, js/lang.js (a track's own texts: js/lang/<id>.js); in other
// files only what git itself would take):
//   1. a finer three-way merge than git's: lines one side put next to lines the other side changed are no conflict, and when both
//      sides put lines at the same place both are kept (ours first, a line both put once; in a .md by its sections, paragraphs,
//      lists and tables, with their blank lines and separator rows; in a .js file not when both put the same key); the same lines changed differently on both sides stay a conflict;
//   2. a one-line list of strings (the test lists in tests/run.js): what the other side added or removed is applied to ours.
// A resolved .js file must pass `node --check`, or it stays a conflict. The stamps: the repository's pages carry none (the publish step
// adds them), so node tools/stamp.js --strip takes off those an older branch brought without a conflict, then --check (a link to a
// missing file is printed). When nothing is left: git add, git commit --no-edit (the merge commit; after a merge without conflicts the
// stamps' change goes into it too).
// Generated files are made again instead of merged by hand: README »Zasluge« (from docs/zasluge/*.md by tools/zasluge.mjs, after every
// merge; a README.md conflict inside »Zasluge« is no conflict, only the frozen tracks' block in it is merged as text, and put back when
// one side has lost it; a line an older branch still put into README »Zasluge« goes into docs/zasluge/), js/lang.js pair by pair (both sides put a 'sl': 'en' pair on the same
// line: both kept; the same key changed differently on both sides stays a conflict; a track's texts are in js/lang/<id>.js), the
// stamps by stamp.js as above.
// What is left is listed (file, line of each hunk) and the merge stays open: resolve it, then node tools/stamp.js --strip and --check,
// git add, git commit --no-edit. Exit code: 0 merged (or already up to date), 1 conflicts left, 2 an error (e.g. uncommitted changes).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const noFetch = args.includes('--no-fetch');
const ref = args.find(a => !a.startsWith('--')) || 'origin/main';

const PAGES = ['index.html', 'garaza.html'];   // (their conflicts: node tools/stamp.js --merge)
const UNION = /\.md$|^tests\/run\.js$|^js\/lang\.js$/;
const LISTS = /^tests\/run\.js$/;
const LANG = /^js\/lang\.js$/;     // (its lines: many 'sl': 'en' pairs each; merged pair by pair)

const git = (argv) => {
  const r = spawnSync('git', argv, { encoding: 'utf8', maxBuffer: 256 << 20 });
  // (no status: git did not run or a signal ended it; that is a failure too, not a 0)
  return { code: r.status === null ? 255 : r.status, out: (r.stdout || '').replace(/\s+$/, ''), err: (r.stderr || '').trim() };
};
const die = (msg) => { console.error('spoji-main: ' + msg); process.exit(2); };
const add = (files) => { const r = git(['add', '--', ...files]); if (r.code) die('git add: ' + (r.err || r.out)); };

const top = git(['rev-parse', '--show-toplevel']);
if (top.code) die('to ni git repozitorij');
const ROOT = top.out;
process.chdir(ROOT);
if (git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']).code === 0) die('spoj je že odprt: končaj ga (git commit) ali prekliči (git merge --abort)');
if (git(['status', '--porcelain', '--untracked-files=no']).out) die('neshranjene spremembe: najprej commit ali stash');
if (!noFetch && ref.startsWith('origin/')) {
  const f = git(['fetch', '-q', 'origin', ref.slice('origin/'.length)]);
  if (f.code) die(`git fetch ${ref}: ${f.err}`);
}

const before = git(['rev-parse', 'HEAD']).out;
const theirs = git(['rev-parse', '-q', '--verify', ref + '^{commit}']).out;
const merge = git(['-c', 'merge.conflictStyle=diff3', 'merge', '--no-edit', ref]);
const conflicts = () => git(['diff', '--name-only', '--diff-filter=U']).out.split('\n').filter(Boolean);
const unmerged0 = conflicts();

// the stamps after the merge: tools/stamp.js of the merged tree (or, without one, of this tool's repository); the pages' stamps an older
// branch brought are taken off (--strip), the pages' conflicts merged (--merge)
const STAMP_JS = [path.join(ROOT, 'tools', 'stamp.js'), path.join(TOOLS, 'stamp.js')].find(f => fs.existsSync(f));
const runStamp = (...a) => spawnSync(process.execPath, [STAMP_JS, ...a], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GAME_ROOT: ROOT } });
const PAGES_HERE = () => PAGES.filter(f => fs.existsSync(path.join(ROOT, f)));
const stamp = () => {
  if (!STAMP_JS) die('ni tools/stamp.js');
  const r = runStamp('--strip');
  if (r.status !== 0) die('node tools/stamp.js --strip: ' + ((r.stdout || '') + (r.stderr || '')).trim());
  return PAGES_HERE().filter(f => git(['diff', '--quiet', '--', f]).code === 1);
};
const stamped = (files) => (!files.length ? '' : '; žigi odstranjeni iz ' + files.join(', '));
// the links after the merge: only a problem is printed, e.g. a link to a file the other side deleted
const checkLinks = () => {
  const r = runStamp('--check');
  if (r.status !== 0) console.log('Pozor, node tools/stamp.js --check:\n' + ((r.stdout || '') + (r.stderr || '')).trim());
};

// README »Zasluge«, made again from docs/zasluge/*.md (tools/zasluge.mjs of the merged tree, or of this tool's repository)
const ZAS_JS = [path.join(ROOT, 'tools', 'zasluge.mjs'), path.join(TOOLS, 'zasluge.mjs')].find(f => fs.existsSync(f));
const ZAS = ZAS_JS ? await import(pathToFileURL(ZAS_JS).href) : null;
const ZAS_DIR = path.join(ROOT, 'docs', 'zasluge');
const zasOn = () => !!ZAS && fs.existsSync(ZAS_DIR);
const show = (rev, f) => { const r = git(['show', rev + ':' + f]); return r.code ? null : r.out + '\n'; };
const zasCut = (t) => { const m = /(^|\n)## Zasluge[^\n]*(\n|$)/.exec(t); return m ? m.index + m[1].length : -1; };
const zasLines = (t) => { const i = t == null ? -1 : zasCut(t); return i < 0 ? [] : t.slice(i).split('\n').filter(l => l.startsWith('- ')); };
// a side without docs/zasluge (a branch from before it) put its credits into README »Zasluge«: its new and removed lines go to
// docs/zasluge (a new line into the file of the track it names, else after the line before it, else splosno.md)
function zasMigrate() {
  const base = theirs && git(['merge-base', before, theirs]).out;
  if (!base) return [];
  const files = new Map();   // name -> lines
  for (const f of fs.readdirSync(ZAS_DIR).filter(f => f.endsWith('.md'))) files.set(f.slice(0, -3), fs.readFileSync(path.join(ZAS_DIR, f), 'utf8').split('\n').filter(l => l.trim()));
  const where = (l) => [...files].find(([, ls]) => ls.includes(l));
  const touched = new Set(), baseL = zasLines(show(base, 'README.md'));
  for (const side of [before, theirs]) {
    if (git(['ls-tree', '-d', side, 'docs/zasluge']).out) continue;   // (its README »Zasluge« is made from its docs/zasluge)
    const sideL = zasLines(show(side, 'README.md'));
    for (const l of baseL.filter(x => !sideL.includes(x))) { const w = where(l); if (w) { w[1].splice(w[1].indexOf(l), 1); touched.add(w[0]); } }
    sideL.forEach((l, k) => {
      if (baseL.includes(l) || where(l)) return;
      const m = /js\/tracks\/([a-z0-9]+)\.js|docs\/proge\/([a-z0-9]+)[.-]|js\/world-([a-z0-9]+)[.-]|js\/lang\/([a-z0-9]+)\.js/.exec(l);
      const id = m && (m[1] || m[2] || m[3] || m[4]);
      let prev = null;
      for (let q = k - 1; q >= 0 && !prev; q--) prev = where(sideL[q]) ? sideL[q] : null;
      const pw = prev && where(prev);
      const name = id && (files.has(id) || fs.existsSync(path.join(ROOT, 'js', 'tracks', id + '.js'))) ? id : pw ? pw[0] : 'splosno';
      if (!files.has(name)) files.set(name, []);
      const ls = files.get(name), at = pw && pw[0] === name ? ls.indexOf(prev) + 1 : ls.length;
      ls.splice(at, 0, l);
      touched.add(name);
    });
  }
  for (const n of touched) fs.writeFileSync(path.join(ZAS_DIR, n + '.md'), files.get(n).join('\n') + (files.get(n).length ? '\n' : ''));
  return [...touched].map(n => 'docs/zasluge/' + n + '.md');
}
// The frozen tracks' block of README »Zasluge« is in no other file, so when one side has lost it (an older tool dropped it) and README.md
// merges without a conflict, git takes the loss: the other side's block is put back, before »Zasluge« is made again and also while other
// conflicts (e.g. in a .js file) keep the merge open. A side that also deleted tracks since the common ancestor may have taken the block
// out on purpose: then only a warning (frozenOnPurpose(); also for a conflicted README.md, readmeMerge() below). Returns the files it changed
let frozenTold = false;   // (one warning is enough)
const FROZEN_BACK = 'Pozor: ena stran je izgubila blok zamrznjenih prog; blok zamrznjenih prog vrnjen v README.md.';
const frozenOnPurpose = (lost) => {
  const base = git(['merge-base', before, theirs]).out;
  const gone = base ? git(['diff', '--name-only', '--no-renames', '--diff-filter=D', base, lost, '--', 'js/tracks/*.js']).out.split('\n').filter(Boolean) : [];
  if (gone.length && !frozenTold) console.log(`Pozor: stran brez bloka zamrznjenih prog je brisala proge (${gone.join(', ')}); blok ni vrnjen v README.md, preveri ga ročno.`);
  if (gone.length) frozenTold = true;
  return gone.length > 0;
};
const keepFrozen = () => {
  const file = path.join(ROOT, 'README.md');
  if (!ZAS || !ZAS.frozen || !fs.existsSync(file)) return [];
  const text = fs.readFileSync(file, 'utf8');
  if (ZAS.frozen(text)) return [];
  const ours = ZAS.frozen(show(before, 'README.md') || ''), other = ZAS.frozen(show(theirs, 'README.md') || ''), block = ours || other;
  if (!block) return [];
  const lost = !ours ? before : !other ? theirs : null;
  if (lost && frozenOnPurpose(lost)) return [];
  fs.writeFileSync(file, text.replace(/\n*$/, '\n') + block);
  console.log(FROZEN_BACK);
  return ['README.md'];
};
// after the merge: the old side's credits moved, README »Zasluge« made again; returns the files it changed
const zasluge = () => {
  if (!zasOn()) return [];
  const moved = zasMigrate();
  const r = ZAS.run(ROOT);
  return r.changed ? [...moved, 'README.md'] : moved;
};
const made = (files) => (!files.length ? '' : '; znova ustvarjeno: ' + files.join(', '));

if (merge.code !== 0 && unmerged0.length === 0) die(`git merge ${ref}: ${merge.err || merge.out}`);

if (unmerged0.length === 0) {
  const after = git(['rev-parse', 'HEAD']).out;
  if (git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']).code === 0) die(`git merge ${ref} ni naredil commita (nastavitev --no-commit?): spoj je odprt, končaj ga ali prekliči (git merge --abort)`);
  if (after === before && git(['merge-base', '--is-ancestor', theirs, before]).code) die(`git merge ${ref} ni spojil ničesar (nastavitev --squash?): preveri git status`);
  if (after === before) { console.log(`Ni česa spojiti: ${ref} je že v veji.`); process.exit(0); }
  // our own merge commit takes the changes below; after a fast-forward (commits that are already on the other branch) a new commit
  const isMerge = after !== theirs;
  const restamped = stamp(), back = isMerge ? keepFrozen() : [], zas = zasluge();
  if (restamped.length || back.length || zas.length) {
    add([...restamped, ...back, ...zas]);
    const c = isMerge ? git(['commit', '-q', '--amend', '--no-edit']) : git(['commit', '-q', '-m', 'Brez žigov po spoju ' + ref]);
    if (c.code) die('git commit: ' + c.err);
  }
  console.log(`Spojeno brez sporov (${ref})` + stamped(restamped) + made(zas) + '.');
  checkLinks();
  process.exit(0);
}

// ---------------- resolving a conflicted file, hunk by hunk
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const keyOf = (s) => { const m = /^\s*(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*))\s*:/.exec(s); return m ? (m[1] || m[2] || m[3]) : null; };

// a one-line list of strings, e.g.   node: ['a.test.js', 'b.test.js'],
const LIST = /^(\s*[\w$'"-]+\s*:\s*\[)(.*)(\]\s*,?\s*)$/;
const STR = /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g;
const items = (s) => (s.replace(STR, '').replace(/[\s,]/g, '') === '' ? s.match(STR) || [] : null);
function mergeList(o, b, t) {
  const mo = LIST.exec(o), mb = LIST.exec(b), mt = LIST.exec(t);
  if (!mo || !mb || !mt || mo[1] !== mb[1] || mt[1] !== mb[1]) return null;
  const io = items(mo[2]), ib = items(mb[2]), it = items(mt[2]);
  if (!io || !ib || !it) return null;
  const removed = ib.filter(x => !it.includes(x)), added = it.filter(x => !ib.includes(x) && !io.includes(x));
  const res = io.filter(x => !removed.includes(x));
  for (const x of added) {   // where the other side put it: after the nearest item before it that the list has (the order can matter)
    let at = 0;
    for (let q = it.indexOf(x) - 1; q >= 0; q--) { const p = res.indexOf(it[q]); if (p >= 0) { at = p + 1; break; } }
    res.splice(at, 0, x);
  }
  return mo[1] + res.join(', ') + mo[3];
}

// a dictionary line of js/lang.js:   'sl': 'en', 'sl2': 'en2',   (the whole line, or null)
const PAIR = /\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*(,?)/y;
function pairs(s) {
  const ind = /^\s*/.exec(s)[0], list = [];
  let at = ind.length, comma = '';
  while (at < s.length && s.slice(at).trim()) {
    PAIR.lastIndex = at;
    const m = PAIR.exec(s);
    if (!m || (!m[3] && s.slice(PAIR.lastIndex).trim())) return null;
    list.push({ k: m[1], v: m[2] }); comma = m[3]; at = PAIR.lastIndex;
  }
  return list.length ? { ind, list, comma } : null;
}
// both sides changed the same dictionary line: what the other side added, removed or changed is applied to ours, unless ours
// changed the same key too (then null: a conflict)
function mergePairs(o, b, t) {
  const po = pairs(o), pb = pairs(b), pt = pairs(t);
  if (!po || !pb || !pt) return null;
  const get = (p, k) => { const x = p.list.find(y => y.k === k); return x ? x.v : undefined; };
  const res = po.list.map(x => ({ ...x }));
  for (const x of pb.list) if (get(pt, x.k) === undefined) {   // theirs removed it
    const i = res.findIndex(y => y.k === x.k);
    if (i >= 0) { if (res[i].v !== x.v) return null; res.splice(i, 1); }
  }
  for (const x of pt.list) {
    const vb = get(pb, x.k), vo = get(po, x.k);
    if (vb === x.v) continue;
    if (vb === undefined && vo === undefined) {   // theirs added it: after the nearest pair before it that ours has
      let at = 0;
      for (let q = pt.list.indexOf(x) - 1; q >= 0; q--) { const p = res.findIndex(y => y.k === pt.list[q].k); if (p >= 0) { at = p + 1; break; } }
      res.splice(at, 0, { ...x });
    } else if (vo === x.v) continue;
    else if (vo === vb && vo !== undefined) res.find(y => y.k === x.k).v = x.v;   // theirs changed it, ours did not
    else return null;
  }
  return po.ind + res.map(x => x.k + ': ' + x.v).join(', ') + (res.length ? po.comma : '');
}
const lineMerge = (file, o, b, t) => (LISTS.test(file) ? mergeList(o, b, t) : LANG.test(file) ? mergePairs(o, b, t) : null);

function line3(file, o, b, t) {
  if (o === t || t === b) return o;
  if (o === b) return t;
  return lineMerge(file, o, b, t);
}

// ---- a .md where both sides added lines at the same place: put together by its structure (sections, paragraphs, lists, tables, code),
// not line by line, so blank lines, tables' separator rows and the order of each side stay. What only theirs has goes after ours (or
// before the next part both have); the same part is there once: a section with the same heading and a table with the same header (at the
// same place in the section) take both sides' contents, so their heading or header is not doubled
const isBlank = (l) => l.trim() === '';
const isHead = (l) => /^#{1,6}\s/.test(l);
const isRow = (l) => /^\s*\|/.test(l);
const isSep = (l) => l !== undefined && l.includes('|') && /^\s*\|?(\s*:?-+:?\s*\|)*\s*(:?-+:?\s*)?$/.test(l);
const isItem = (l) => /^\s*([-*+]|\d+[.)])\s/.test(l);
const isTable = (ls, i) => isRow(ls[i]) && !isSep(ls[i]) && isSep(ls[i + 1]);
const indent = (l) => /^\s*/.exec(l)[0].length;
// for each line the open code fence after it (null outside code)
function fences(ls) {
  let f = null;
  return ls.map(l => {
    const m = /^\s*(`{3,}|~{3,})(.*)$/.exec(l);
    if (m && !f) f = m[1]; else if (m && m[1][0] === f[0] && m[1].length >= f.length && isBlank(m[2])) f = null;
    return f;
  });
}
const inFence = (ls) => ls.length > 0 && fences(ls)[ls.length - 1] !== null;
const cutBlank = (ls) => { let n = ls.length; while (n && isBlank(ls[n - 1])) n--; return n; };

// lines without headings: blocks { pre: blank lines before it, kind, lines } and the blank lines at the end
function mdBlocks(ls) {
  const F = fences(ls), blocks = [];
  let i = 0, pre = 0;
  while (i < ls.length) {
    if (isBlank(ls[i])) { pre++; i++; continue; }
    const s = i, kind = F[i] ? 'code' : isTable(ls, i) ? 'table' : isRow(ls[i]) ? 'rows' : isItem(ls[i]) ? 'list' : 'text';
    const ind = indent(ls[i]);
    for (i++; i < ls.length; i++) {
      if (F[i - 1]) continue;   // (inside code, its last line too)
      if (kind === 'code') break;
      if (kind === 'table' || kind === 'rows') { if (!isRow(ls[i]) || (i > s + 1 && isTable(ls, i))) break; continue; }
      if (isBlank(ls[i])) {
        let j = i;
        while (j < ls.length && isBlank(ls[j])) j++;
        if (kind !== 'list' || j >= ls.length || !(isItem(ls[j]) || indent(ls[j]) > ind)) break;
        i = j;   // (a list goes on after a blank line)
        continue;
      }
      if (kind === 'list' && indent(ls[i]) > ind) continue;
      if (F[i] || isTable(ls, i) || (kind === 'text' && /^\s*([-*+]|1[.)])\s/.test(ls[i]))) break;
    }
    blocks.push({ pre, kind, lines: ls.slice(s, i) });
    pre = 0;
  }
  return { blocks, tail: pre };
}

// ours with what only theirs has (marked add): before the next unit both have, at the end after ours (or where last() says).
// find(u, k, from): the unit of ours that is theirs' u (from: the one the previous unit of theirs was, null none), or null
function weave(O, T, find, join, last) {
  const res = O.slice(), used = new Set();
  let cur = 0, wait = [], from = null;
  T.forEach((u, k) => {
    const m = find(u, k, from, used);
    from = m;
    if (!m) { wait.push(u); return; }
    used.add(m);
    join(m, u);
    const at = res.indexOf(m);
    if (at < cur) return;
    res.splice(at, 0, ...wait.map(w => ({ ...w, add: true })));
    cur = at + wait.length + 1;
    wait = [];
  });
  for (const w of wait) { const at = last ? last(res, w, cur) : res.length; res.splice(at, 0, { ...w, add: true }); cur = Math.max(cur, at + 1); }
  return res;
}
const mdLines = (o, t) => {
  const O = o.map(l => ({ l }));
  return weave(O, t.map(l => ({ l })), (u, k, from, used) => O.find(x => x.l === u.l && !used.has(x)) || null, () => {}).map(x => x.l);
};

function mdItems(ls) {
  const F = fences(ls), ind = indent(ls[0]), list = [];
  ls.forEach((l, i) => { if (!i || (!F[i - 1] && isItem(l) && indent(l) <= ind)) list.push([]); list[list.length - 1].push(l); });
  let pre = 0;
  return list.map(x => { const n = cutBlank(x), it = { pre, lines: x.slice(0, n) }; pre = x.length - n; return it; });
}
function mdList(o, t) {
  const O = mdItems(o), T = mdItems(t), loose = [...O, ...T].some(x => x.pre);
  const find = (u, k, from, used) => O.find(x => x.lines[0] === u.lines[0] && !used.has(x)) || null;
  const res = weave(O, T, find, (m, u) => { if (!same(m.lines, u.lines)) m.lines = [m.lines[0], ...mdUnion(m.lines.slice(1), u.lines.slice(1), true)]; });
  return res.flatMap((x, i) => [...Array(!i ? 0 : loose && (x.add || res[i - 1].add) ? Math.max(1, x.pre) : x.pre).fill(''), ...x.lines]);
}

// the text above the first heading; on: it goes on right after a line of text (a row more of a table, an item more of a list)
function mdBody(o, t, on) {
  const O = mdBlocks(o), T = mdBlocks(t);
  if (!o.some(isBlank) && !t.some(isBlank)) on = true;
  const cells = (l) => l.split('|').map(x => x.trim()).join('|');
  const lead = (x) => on && !x.pre;
  const fits = (m, u, first) => m.kind === u.kind && (!first || lead(m) === lead(u)) && (
    m.kind === 'table' ? cells(m.lines[0]) === cells(u.lines[0]) : m.kind === 'rows' || m.kind === 'list' ? true :
      m.kind === 'code' ? same(m.lines, u.lines) : m.lines[0] === u.lines[0] || (first && lead(u)));
  const find = (u, k, from, used) => {
    const next = k ? from && O.blocks[O.blocks.indexOf(from) + 1] : O.blocks[0];   // (the same place: the first, or after the same block)
    if (next && !used.has(next) && fits(next, u, !k)) return next;
    return (u.kind === 'text' || u.kind === 'code') && O.blocks.find(x => !used.has(x) && x.kind === u.kind && same(x.lines, u.lines)) || null;
  };
  const join = (m, u) => {
    if (same(m.lines, u.lines)) return;
    m.lines = m.kind === 'table' ? [...m.lines.slice(0, 2), ...mdLines(m.lines.slice(2), u.lines.slice(2))] : m.kind === 'list' ? mdList(m.lines, u.lines) : mdLines(m.lines, u.lines);
  };
  const [o0, t0] = [O.blocks[0], T.blocks[0]], first = o0 && t0 ? Math.min(o0.pre, t0.pre) : 0;
  const res = weave(O.blocks, T.blocks, find, join, (r, w) => (w !== t0 || !lead(w) || !r.length ? r.length : r[0].pre || w.kind === 'rows' ? 0 : 1));
  const out = [];
  res.forEach((x, i) => {
    const near = i && (x.add || res[i - 1].add), goes = x.add && x.lines === (t0 && t0.lines) && lead(x);
    out.push(...Array(!i ? Math.max(x.pre, first) : near && !goes ? Math.max(1, x.pre) : x.pre).fill(''), ...x.lines);
  });
  return [...out, ...Array(Math.max(O.tail, T.tail)).fill('')];
}

function mdSections(ls) {
  const F = fences(ls), at = ls.map((l, i) => (!(i && F[i - 1]) && !F[i] && isHead(l) ? i : -1)).filter(i => i >= 0), list = [];
  for (const i of at) {
    const level = /^#+/.exec(ls[i])[0].length, p = list[list.length - 1];
    if (!p || level <= p.level) list.push({ level, from: i, to: ls.length });
    if (p && level <= p.level) p.to = i;
  }
  return { above: ls.slice(0, at.length ? at[0] : ls.length), list: list.map(x => ({ level: x.level, lines: ls.slice(x.from, x.to) })) };
}
function mdUnion(o, t, on) {
  if (same(o, t) || !t.length) return o;
  if (!o.length) return t;
  const O = mdSections(o), T = mdSections(t), airy = o.some(isBlank) || t.some(isBlank);
  const find = (u, k, from, used) => O.list.find(x => !used.has(x) && x.lines[0] === u.lines[0]) || null;
  const res = weave(O.list, T.list, find, (m, u) => { m.lines = [m.lines[0], ...mdUnion(m.lines.slice(1), u.lines.slice(1), false)]; },
    (r, w, cur) => { const i = r.findIndex((x, q) => q >= cur && x.level < w.level); return i < 0 ? r.length : i; });   // (a part of the section above)
  const out = O.above.length || T.above.length ? mdBody(O.above, T.above, on) : [];
  res.forEach((x, i) => {
    if (airy && out.length && !isBlank(out[out.length - 1]) && (x.add || !i || res[i - 1].add)) out.push('');
    out.push(...x.lines);
  });
  return out;
}
// (before: the merged text above)
function unionMd(o, t, before) {
  if (inFence(before) || inFence(o) || inFence(t)) return same(o, t) ? o : o.concat(t);   // inside code: no structure to go by, both whole
  const l = before[before.length - 1];
  return mdUnion(o, t, l !== undefined && !isBlank(l) && !isHead(l));
}

// both sides only added lines: ours, then what theirs added and ours did not
function union(file, o, t, before) {
  if (/\.md$/.test(file)) return unionMd(o, t, before);
  const mine = new Set(o), extra = t.filter(x => !mine.has(x));
  if (/\.js$/.test(file)) {
    const keys = new Set(o.map(keyOf).filter(Boolean));
    if (extra.some(x => keys.has(keyOf(x)))) return null;   // the same key added on both sides: not mechanical
  }
  return o.concat(extra);
}

// one side's changes against the base (a longest common subsequence of the normalized lines): hunks { s, e, lines } (base[s..e)
// replaced by lines; s === e: lines put before base[s]) and, for every base line the side kept, its text there
function changes(b, x, norm) {
  const n = b.length, m = x.length;
  if (n * m > 4e6) return null;
  const nb = b.map(norm), nx = x.map(norm), L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = nb[i] === nx[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const hunks = [], kept = new Array(n).fill(null);
  let i = 0, j = 0, h = null;
  while (i < n || j < m) {
    if (i < n && j < m && nb[i] === nx[j]) { if (h) { h.e = i; hunks.push(h); h = null; } kept[i++] = x[j++]; continue; }
    if (!h) h = { s: i, e: i, lines: [] };
    if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) h.lines.push(x[j++]); else i++;
  }
  if (h) { h.e = i; hunks.push(h); }
  return { hunks, kept };
}

// a .md: lines put before and after a blank line or a separator row of the base are one piece the comparison cut at a line like any other
// (its own blank line taken for the base's): one hunk again, when the piece starts or ends with such a line too
function whole(H, b) {
  for (let k = 0; k + 1 < H.hunks.length;) {
    const x = H.hunks[k], y = H.hunks[k + 1], l = b[x.s];
    if (x.e === x.s && y.e === y.s && y.s === x.s + 1 && (isBlank(l) || isSep(l))) {
      const all = [...x.lines, l, ...y.lines];
      if (all[0] === l) { H.hunks.splice(k, 2, { s: y.s, e: y.s, lines: all.slice(1) }); continue; }
      if (all[all.length - 1] === l) { H.hunks.splice(k, 2, { s: x.s, e: x.s, lines: all.slice(0, -1) }); continue; }
    }
    k++;
  }
}

// a three-way merge of a texts' or lists' hunk, finer than git's: a line put next to a line the other side changed, or both sides
// adding lines at the same place (kept both, ours first), is not a conflict; changing the same lines differently still is
function merge3(file, o, b, t, norm, before) {
  const A = changes(b, o, norm), B = changes(b, t, norm);
  if (!A || !B) return null;
  if (/\.md$/.test(file)) for (const H of [A, B]) whole(H, b);
  for (const x of A.hunks) for (const y of B.hunks) {
    const xr = x.e > x.s, yr = y.e > y.s;
    if (xr && yr && x.s === y.s && x.e === x.s + 1 && y.e === x.e && x.lines.length === 1 && y.lines.length === 1 && (LISTS.test(file) || LANG.test(file))) {
      const m = lineMerge(file, x.lines[0], b[x.s], y.lines[0]);   // the same list or dictionary line changed on both sides
      if (m !== null) { x.lines = [m]; y.lines = [m]; }
    }
    if (xr && yr && x.s < y.e && y.s < x.e && !(x.s === y.s && x.e === y.e && same(x.lines.map(norm), y.lines.map(norm)))) return null;
    if ((!xr && yr && y.s < x.s && x.s < y.e) || (xr && !yr && x.s < y.s && y.s < x.e)) return null;
  }
  const n = b.length, out = [];
  const put = (H, i) => H.hunks.find(h => h.s === i && h.e === i), repl = (H, i) => H.hunks.find(h => h.s === i && h.e > i);
  for (let i = 0; i <= n;) {
    const pa = put(A, i), pb = put(B, i);
    if (pa && pb) { const u = union(file, pa.lines, pb.lines, [...before, ...out]); if (!u) return null; out.push(...u); }
    else if (pa || pb) out.push(...(pa || pb).lines);
    if (i === n) break;
    const r = repl(A, i) || repl(B, i);
    if (r) { out.push(...r.lines); i = r.e; continue; }
    out.push(A.kept[i] !== null ? A.kept[i] : B.kept[i]);
    i++;
  }
  return out;
}

function resolveHunk(file, o, b, t, before) {
  if (same(o, t) || same(t, b)) return o;
  if (same(o, b)) return t;
  if (!UNION.test(file)) return null;   // code and data: only what git itself would take
  if (o.length === b.length && t.length === b.length) {
    const r = o.map((x, i) => line3(file, x, b[i], t[i]));
    if (r.every(x => x !== null)) return r;
  }
  return merge3(file, o, b, t, (x) => x, before);
}

// a file with diff3 conflict markers: the resolved text and the hunks left (their first lines in the new text)
function resolveFile(file, text) {
  const lines = text.split('\n'), out = [], left = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('<<<<<<<')) { out.push(lines[i]); continue; }
    const hunk = { o: [], b: [], t: [], raw: [lines[i]] };
    let part = 'o', bad = false, j = i + 1;
    for (; j < lines.length; j++) {
      const s = lines[j];
      hunk.raw.push(s);
      if (s.startsWith('>>>>>>>')) break;
      if (s.startsWith('|||||||')) { if (part !== 'o') bad = true; part = 'b'; continue; }
      if (s === '=======') { if (part !== 'b') bad = true; part = 't'; continue; }
      if (s.startsWith('<<<<<<<')) bad = true;
      hunk[part].push(s);
    }
    if (j >= lines.length || part !== 't') bad = true;
    const r = bad ? null : resolveHunk(file, hunk.o, hunk.b, hunk.t, out);
    if (r) out.push(...r); else { left.push(out.length + 1); out.push(...hunk.raw); }
    i = j;
  }
  return { text: out.join('\n'), left };
}

const resolved = [], leftovers = [];
// the pages first: stamp.js --merge (it git adds a page that has no conflict left; a page it leaves marked is a real conflict, below)
if (unmerged0.some(f => PAGES.includes(f))) {
  if (!STAMP_JS) die('ni tools/stamp.js');
  runStamp('--merge');
  const still = conflicts();
  resolved.push(...unmerged0.filter(f => PAGES.includes(f) && !still.includes(f)));
}
// README.md with docs/zasluge: the three sides without »Zasluge« merged again (git merge-file), then as any text; »Zasluge« is made
// again after the merge (zasluge()), so a conflict there is none. The frozen tracks' block of »Zasluge« is only in README.md (not in
// docs/zasluge), so it is merged the same way by itself and put back; a side without the block (a branch from before it, or one that
// lost it) takes the other side's with a warning, unless it also deleted tracks (frozenOnPurpose()): a credit never goes away silently
function mergeText(o, b, t) {
  const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'spoji-'));
  const f = (n, s) => { const p = path.join(tmp, n); fs.writeFileSync(p, s); return p; };
  const r = spawnSync('git', ['merge-file', '-p', '--diff3', '-L', 'HEAD', '-L', 'osnova', '-L', ref, f('o', o), f('b', b), f('t', t)], { encoding: 'utf8', maxBuffer: 256 << 20 });
  fs.rmSync(tmp, { recursive: true, force: true });
  return r.status < 0 || r.status == null || r.status > 127 ? null : r.stdout;
}
function readmeMerge() {
  const [b, o, t] = [1, 2, 3].map(n => show(':' + n, 'README.md') || '');
  const above = (s) => { const i = zasCut(s); return i < 0 ? s : s.slice(0, i); };
  const pre = mergeText(above(o), above(b), above(t));
  const [fb, fo, ft] = [b, o, t].map(s => (ZAS.frozen ? ZAS.frozen(s) : ''));
  let block = fo && ft ? mergeText(fo, fb, ft) : fo || ft;
  if (pre === null || block === null) return null;
  if (fb && block && !(fo && ft)) {
    if (frozenOnPurpose(fo ? theirs : before)) block = ''; else console.log(FROZEN_BACK);
  }
  const r = resolveFile('README.md', pre), z = resolveFile('README.md', block);
  const head = r.text.replace(/\n*$/, '\n\n') + '## Zasluge\n' + (block ? '\n' : '');
  const k = head.split('\n').length - 1;
  return { text: head + z.text, left: [...r.left, ...z.left.map(l => l + k)] };
}
const order = (list) => list.filter(f => f !== 'README.md').concat(list.filter(f => f === 'README.md'));   // README after docs/zasluge
for (const file of order(conflicts())) {
  const stages = new Set(git(['ls-files', '-u', '--', file]).out.split('\n').map(l => l.split(/\s+/)[2]));
  const full = path.join(ROOT, file);
  if (!(stages.has('1') && stages.has('2') && stages.has('3')) || !fs.existsSync(full)) {
    leftovers.push({ file, why: 'brez skupne osnove ali izbrisana na eni strani' });
    continue;
  }
  if (file === 'README.md' && zasOn()) {
    const r = readmeMerge();
    if (r !== null) {
      fs.writeFileSync(path.join(ROOT, file), r.text);
      if (r.left.length) leftovers.push({ file, lines: r.left });
      else if (leftovers.some(l => l.file.startsWith('docs/zasluge/'))) leftovers.push({ file, why: 'po rešitvi docs/zasluge poženi node tools/zasluge.mjs' });
      else { add([file]); resolved.push(file); }
      continue;
    }
  }
  const text = fs.readFileSync(full, 'utf8');
  if (text.includes('\0')) { leftovers.push({ file, why: 'binarna datoteka' }); continue; }
  if (!/^<{7}/m.test(text)) { leftovers.push({ file, why: 'spor brez oznak (v datoteki je samo naša stran)' }); continue; }
  const r = resolveFile(file, text);
  if (r.left.length === 0 && /\.(m?js)$/.test(file)) {
    fs.writeFileSync(full, r.text);
    if (spawnSync(process.execPath, ['--check', full]).status !== 0) {
      fs.writeFileSync(full, text);
      leftovers.push({ file, why: 'po samodejni rešitvi ni veljaven JS', lines: resolveFile(file, text).left });
      continue;
    }
  }
  if (r.text !== text) fs.writeFileSync(full, r.text);
  if (r.left.length) leftovers.push({ file, lines: r.left });
  else { add([file]); resolved.push(file); }
}

if (leftovers.length === 0) {
  const restamped = stamp(), back = keepFrozen(), zas = zasluge();
  if (restamped.length || back.length || zas.length) add([...restamped, ...back, ...zas]);
  const c = git(['commit', '-q', '--no-edit']);
  if (c.code) die('git commit: ' + (c.err || c.out));
  console.log(`Spojeno (${ref}); samodejno rešeni spori: ${resolved.join(', ')}` + stamped(restamped) + made(zas) + '.');
  checkLinks();
  process.exit(0);
}

// the merge stays open: the resolved pages lose their stamps already (taking them off is always right)
const stripped = stamp().filter(f => !leftovers.some(l => l.file === f));
if (stripped.length) add([...stripped]);
// the frozen tracks' block now, not only after the last conflict is resolved
if (!leftovers.some(l => l.file === 'README.md') && keepFrozen().length) add(['README.md']);
// »Zasluge« too, when docs/zasluge and README.md are resolved
if (!leftovers.some(l => l.file === 'README.md' || l.file.startsWith('docs/zasluge/'))) { const z = zasluge(); if (z.length) add([...z]); }
console.log(`Spoj ${ref} je odprt.` + (resolved.length ? ` Samodejno rešeno: ${resolved.join(', ')}.` : '') + (stripped.length ? ` Žigi odstranjeni iz ${stripped.join(', ')}.` : ''));
console.log('Ostalo za ročno rešitev:');
const plural = (k, one, two, few, many) => (k % 100 === 1 ? one : k % 100 === 2 ? two : k % 100 === 3 || k % 100 === 4 ? few : many);
const GENERATED = [
  [/^tests\/golden\/(sim|races|world)\.json$/, 'main ima golden po progah: node tools/golden-pretvori.js prenese spremembe veje v tests/golden/proge/'],
  [/^tests\/golden\//, 'referenco ustvari znova z orodji (npm run golden:update ali ožje)'],
  [/^js\/menu-data\.js$/, 'podatke menija ustvari znova z orodji, ki jih izdelajo (imenovana v komentarjih datoteke)'],
  [/^js\/routes\.js$/, 'ustvari znova z routes.py'],
  [/^js\/lang\.js$/, 'isti ključ spremenjen na obeh straneh: izberi prevod (besedila proge so v js/lang/<id>.js)'],
  [/^docs\/zasluge\//, 'nato node tools/zasluge.mjs in git add README.md'],
  [/^(assets|maketa-menija)\/.*\.json$|^maketa-menija\/outlines\.js$/, 'generirani podatki: ustvari jih znova z orodjem (docs/kazalo.md)'],
];
for (const l of leftovers) {
  const k = l.lines ? l.lines.length : 0;
  const where = k ? ` (${k} ${plural(k, 'del', 'dela', 'deli', 'delov')}, ${plural(k, 'vrstica', 'vrstici', 'vrstice', 'vrstice')} ${l.lines.join(', ')})` : '';
  const g = GENERATED.find(([re]) => re.test(l.file));
  console.log(`  ${l.file}${where}${l.why ? ': ' + l.why : ''}${g ? ' — ' + g[1] : ''}`);
}
console.log('Nato: node tools/stamp.js --strip in --check, node tools/zasluge.mjs, git add <datoteke>, git commit --no-edit (ali git merge --abort).');
process.exit(1);
