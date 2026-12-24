// The tracks' own English (js/lang/<id>.js, no browser): every track has its own file and every file its own track, each file registers
// itself under its id and loads before js/lang.js (index.html), no text is in two files (or in a file and js/lang.js again), every text of
// a file reaches the dictionary (Lang.EN) with its English, and the escape of every track (def.escTo) has its English (def.en.escTo or the
// dictionary). A new track writes its words to js/lang/<id>.js only (tools/proga-podatki.py makes the file), so PRs of two tracks never
// touch the same lines.
//   node tests/lang-proge.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');

const Lang = require(path.join(ROOT, 'js', 'lang.js'));
const C = loadCore();
const EN = Lang.EN, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const tracks = fs.readdirSync(path.join(ROOT, 'js', 'tracks')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).filter(id => id !== 'glave').sort();   // (glave: the tracks' heads in one file, not a track; tools/glave-prog.js)
// the frozen tracks (test: true or pending: true) wait to be deleted (CLAUDE.md, tests/testne-proge.test.js): their words stay in js/lang.js, no file
const frozen = tracks.filter(id => /\b(test|pending):\s*true\b/.test(read('js/tracks/' + id + '.js')));
// the hidden tracks (hidden: true, js/tracks/sola.js: on no list, started from their own screen) keep their English in def.en and Lang.EN, no file
const hidden = tracks.filter(id => /\bhidden:\s*true\b/.test(read('js/tracks/' + id + '.js')));
const files = fs.readdirSync(path.join(ROOT, 'js', 'lang')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();

// 1. one file per track, one track per file
{
  const noFile = tracks.filter(id => !frozen.includes(id) && !hidden.includes(id) && !files.includes(id)), noTrack = files.filter(id => !tracks.includes(id) || frozen.includes(id));
  check(`every track (${tracks.length - frozen.length - hidden.length}; not the ${frozen.length} frozen tracks nor the ${hidden.length} hidden) has its own js/lang/<id>.js`, !noFile.length, noFile.join(', '));
  check('every js/lang/<id>.js belongs to a track (js/tracks/<id>.js) that is not a frozen track', !noTrack.length, noTrack.join(', '));
  const ids = C.TRACKS.map(d => d.id), noDef = files.filter(id => !ids.includes(id));
  check('every file\'s id is the id of a track in Core.TRACKS', !noDef.length, noDef.join(', '));
}

// 2. each file registers itself (LangProge[id], in the browser and in a sandbox) and exports the same table to Node
{
  const wrong = [];
  for (const id of files) {
    const g = {}; vm.runInNewContext(read(`js/lang/${id}.js`), { window: g });
    const t = require(path.join(ROOT, 'js', 'lang', id + '.js'));
    const reg = g.LangProge || {};
    if (Object.keys(reg).join() !== id) wrong.push(id + ' (registers ' + (Object.keys(reg).join(', ') || 'nothing') + ')');
    else if (JSON.stringify(reg[id]) !== JSON.stringify(t)) wrong.push(id + ' (browser and Node differ)');
    for (const k in t) if (typeof t[k] !== 'string' || !t[k]) wrong.push(id + ': ' + k + ' (no English)');
  }
  check('each file registers only its own id (LangProge[id]) and exports the same table', !wrong.length, wrong.slice(0, 10).join(' | '));
}

// 3. index.html: every file linked once, before js/lang.js (which reads them); js/lang.js is linked once
{
  const html = read('index.html');
  const src = [...html.matchAll(/<script\b[^>]*\bsrc="([^"?#]+)[^"]*"/g)].map(m => m[1]);
  const at = src.indexOf('js/lang.js'), wrong = [];
  for (const id of files) { const i = src.indexOf(`js/lang/${id}.js`);
    if (i < 0) wrong.push(id + ' (not linked)'); else if (src.lastIndexOf(`js/lang/${id}.js`) !== i) wrong.push(id + ' (twice)'); else if (i > at) wrong.push(id + ' (after js/lang.js)'); }
  check('index.html links js/lang.js once', at >= 0 && src.lastIndexOf('js/lang.js') === at);
  check('index.html links every js/lang/<id>.js once, before js/lang.js', !wrong.length, wrong.slice(0, 10).join(' | '));
}

// 4. no text twice: not in two files, not in a file and in the dictionary of js/lang.js (the text keeps one English, in one place)
{
  const owner = {}, twice = [];
  for (const id of files) for (const k in require(path.join(ROOT, 'js', 'lang', id + '.js'))) { if (owner[k]) twice.push(`${k} (${owner[k]}, ${id})`); else owner[k] = id; }
  const src = read('js/lang.js'), body = src.slice(src.indexOf('const EN = {'), src.indexOf('const SAME')), shared = [];
  for (const m of body.matchAll(/^\s+'((?:[^'\\]|\\.)*)'\s*:/gm)) { const k = Function(`return '${m[1]}'`)(); if (owner[k]) shared.push(`${k} (${owner[k]})`); }
  check('no text in two track files', !twice.length, twice.slice(0, 10).join(' | '));
  check('no text of a track file in js/lang.js again', !shared.length, shared.slice(0, 10).join(' | '));
}

// 5. every text of a file is in the dictionary with the file's English; the files js/lang.js names (...P('id')) are its tracks
{
  const wrong = [];
  for (const id of files) { const t = require(path.join(ROOT, 'js', 'lang', id + '.js'));
    for (const k in t) if (!has(EN, k)) wrong.push(`${id}: ${k} (missing)`); else if (EN[k] !== t[k]) wrong.push(`${id}: ${k} (${EN[k]})`); }
  check('every text of every track file is in Lang.EN, with the file\'s English', !wrong.length, wrong.slice(0, 10).join(' | '));
  const named = [...read('js/lang.js').matchAll(/\.\.\.P\('([\w-]+)'\)/g)].map(m => m[1]), stray = named.filter(id => !files.includes(id));
  check('js/lang.js names only existing track files (...P(\'id\'))', !stray.length, stray.join(', '));
}

// 6. every track's escape (def.escTo: the target on the HUD and in the results) has its English: def.en.escTo, or the dictionary
{
  const miss = [];
  for (const d of C.TRACKS) if (d.escTo && !(d.en && d.en.escTo) && !has(EN, d.escTo)) miss.push(d.id + ': ' + d.escTo);
  check('every track\'s escape (def.escTo) has its English (def.en.escTo or Lang.EN)', !miss.length, miss.slice(0, 10).join(' | '));
  Lang.set('en'); const d = C.TRACKS.find(x => x.id === 'balea'), esc = d ? Lang.of(d, 'escTo') : '', pl = Lang.place('Lacul Bâlea'); Lang.set('sl');
  check('a track file in the game: Bâlea gives "To the lake" and "Bâlea Lake" in English', esc === 'To the lake' && pl === 'Bâlea Lake', esc + ' | ' + pl);
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
