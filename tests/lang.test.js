// The English page (js/lang.js, no browser): every Slovenian text the game shows has its English, with the same {0} {1} ... slots.
// Checked: the first argument of every tr(...) in the scripts (each string in it: tr(a ? 'x' : 'y')), the tables the game reads through
// tr() (DRIVE_TXT, NET_ERR, ...), the texts that reach tr() through a variable (achievements, controls, statistics, career rewards ...), the texts and labels of index.html, the garage (js/garage.js, js/garage3d.js, its tables, garaza.html), the upgrades and the car credit (Core), the English of every track,
// championship and famous jump (def.en), the place names on the HUD, the helpers for numbers, money and places, and the fleet: the
// categories (Core.CATS) and the description of every vehicle (def.desc), both shown through tr(). Every voice speaks English in both
// languages (the engineer's row in the settings, the police radio given the English twin of its lines).
//   node tests/lang.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');

const Lang = require(path.join(ROOT, 'js', 'lang.js'));
const C = loadCore();
const EN = Lang.EN, has = (k) => Object.prototype.hasOwnProperty.call(EN, k);
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// a JS string literal at i (' or "): [its value, the index after it]
function strAt(src, i) {
  const q = src[i]; let j = i + 1, raw = '';
  while (j < src.length && src[j] !== q) { if (src[j] === '\\') { raw += src[j] + src[j + 1]; j += 2; } else raw += src[j++]; }
  return [Function('return ' + q + raw + q)(), j + 1];
}
// the source of a call's first argument: from after "tr(" to the first top-level "," or ")" (strings and brackets skipped)
function firstArg(src, i) {
  let d = 0, j = i;
  for (; j < src.length; j++) {
    const ch = src[j];
    if (ch === "'" || ch === '"') { j = strAt(src, j)[1] - 1; continue; }
    if (ch === '(' || ch === '[' || ch === '{') d++;
    else if (ch === ')' || ch === ']' || ch === '}') { if (d === 0) break; d--; }
    else if (ch === ',' && d === 0) break;
  }
  return src.slice(i, j);
}
// the string literals of a piece of code that are values (not the operands of a comparison: tr(S.x === 'rain' ? 'Dež' : 'Suho') gives Dež, Suho)
const literals = (code) => { const out = []; for (let i = 0; i < code.length; i++) if (code[i] === "'" || code[i] === '"') { const [v, e] = strAt(code, i);
  if (!/[=!]==?\s*$/.test(code.slice(0, i)) && !/^\s*[=!]==?/.test(code.slice(e))) out.push(v); i = e - 1; } return out; };
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => { let q = null; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if (c === '/' && l[i + 1] === '/') return l.slice(0, i); } return l; }).join('\n');

// 1. every tr(...) in the game's scripts: each string of its first argument is in the dictionary
const missing = [], keysUsed = new Set();
const ZB_FILES = ['js/zabava.js'].concat(fs.existsSync(path.join(ROOT, 'js', 'zabava')) ? fs.readdirSync(path.join(ROOT, 'js', 'zabava')).filter(f => f.endsWith('.js')).sort().map(f => 'js/zabava/' + f) : []);   // (Zabava: the novelties, docs/zabava.md)
for (const f of ['js/game.js', 'js/nvmenu.js', 'js/nvheli.js', 'js/nvschool.js', 'js/missions.js', 'js/garage.js', 'js/garage3d.js', 'js/neskoncna.js', 'js/najboljse.js'].concat(ZB_FILES)) {
  const src = noComments(read(f));
  for (const m of src.matchAll(/\btr\(/g)) for (const s of literals(firstArg(src, m.index + 3))) { if (s === '') continue; keysUsed.add(s); if (!has(s)) missing.push(s); }
}
check(`tr(): all ${keysUsed.size} texts of the game have their English`, !missing.length, missing.slice(0, 12).map(s => JSON.stringify(s)).join(' | '));

// 1b. every other script of the game that calls tr() (js/missions/*, js/denar.js, js/shramba.js, js/nvride.js, js/cars/*, the world files ...):
// found by walking js/ (vendor libraries, the dictionary itself, the error tool js/napake.js and the tester js/tester.js left out: they are
// Slovenian only or speak no text of the game)
{
  const done = new Set(['js/game.js', 'js/nvmenu.js', 'js/nvheli.js', 'js/nvschool.js', 'js/missions.js', 'js/garage.js', 'js/garage3d.js', 'js/neskoncna.js'].concat(ZB_FILES));
  const skip = new Set(['js/lang.js', 'js/napake.js', 'js/tester.js']), files = [], more = [], missing2 = [];
  const walkJs = (d) => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const rel = d + '/' + e.name;
    if (e.isDirectory()) { if (!/^(vendor|node_modules|data)$/.test(e.name)) walkJs(rel); } else if (e.name.endsWith('.js') && !skip.has(rel) && !done.has(rel)) files.push(rel); } };
  walkJs('js');
  for (const f of files.sort()) { const src = noComments(read(f)); let used = 0;
    for (const m of src.matchAll(/\btr\(/g)) for (const s of literals(firstArg(src, m.index + 3))) { if (s === '') continue; used++; keysUsed.add(s); if (!has(s) && !Lang.SAME.has(s)) missing2.push(f + ': ' + JSON.stringify(s)); }
    if (used) more.push(f); }
  check(`tr() in the other ${more.length} scripts of js/ (missions, money, storage, ...): every text has its English`, !missing2.length, missing2.slice(0, 10).join(' | '));
}

// 2. the tables the game turns with tr(TABLE[k]): every text in them
{
  const src = noComments(read('js/game.js')), miss = [];
  const tableSrc = (name) => { const m = new RegExp('\\b' + name + ' = (?=[\\[{\'])').exec(src); if (!m) return null; let i = m.index + m[0].length; const open = src[i];
    if (open === "'") return src.slice(i, strAt(src, i)[1]);
    let d = 0, j = i; for (; j < src.length; j++) { const ch = src[j]; if (ch === "'" || ch === '"') { j = strAt(src, j)[1] - 1; continue; } if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch) && --d === 0) break; } return src.slice(i, j + 1); };
  const T = { DRIVE_TXT: 0, CTRL_HELP: 0, CTRL_HELP_CS: 0, CTRL_NAME: 0, CAR_DESC: 0, MODE_NAME: 0, MEDAL: 0, UPG_TXT: 0, RP_CAM: 0, DIFF_NAME: 0, NET_ERR: 0, W: 0, G: 0, NEED_TXT: 0, CMP_WORD: 0, PIT_CMP_NAME: 0 };
  for (const k in T) {
    const s = tableSrc(k); if (!s) { miss.push('(no table ' + k + ')'); continue; }
    const v = Function('return ' + s)(), all = typeof v === 'string' ? [v] : Object.values(v);
    for (const x of all) if (typeof x === 'string' && !has(x) && !Lang.SAME.has(x)) miss.push(k + ': ' + x);
  }
  const ph = Function('return ' + tableSrc('PH_FILT'))();   // (the photo filters: their names)
  for (const f of ph) if (!has(f[0])) miss.push('PH_FILT: ' + f[0]);
  const stat = /const rows = \[\['Moč', 'power'\][^\n]*/.exec(src);
  for (const s of literals(stat ? stat[0] : '')) if (!['power', 'grip', 'weight', 'drift'].includes(s) && !has(s) && !Lang.SAME.has(s)) miss.push('statRows: ' + s);
  check('tables read through tr() (drive, controls, cars, modes, medals, upgrades, cameras, filters, difficulty, network errors, set-up): all in English', !miss.length, miss.slice(0, 10).join(' | '));

  // 2b. the other texts that reach tr() through a variable (tr(a[1]), tr(k), tr(what), tr(e) ...), which check 1 cannot see: the achievements
  // (ACH: name, task), the controls' keys and buttons (CTL_KEYS, CTL_PAD), the flying start, the challenge's time of day and season, the pit
  // board's tyre (STOP_TY), the rows of the statistics and of the police file (rows = [[...]], rows.push([...])), the rivals' character
  // (chrWords), the career's rewards (careerPay's second argument; 'Nagrada' + ' (z najhitrejšim krogom)' as one text) and the water's
  // message (js/nvwater.js, shown through tr(e)); a text without a word (S, 300 km/h, ', ') stays as it is
  const miss2 = [], need = (where, s) => { if (s && /[A-Za-zČŠŽčšž]{3}/.test(s) && !has(s) && !Lang.SAME.has(s)) miss2.push(where + ': ' + s); };
  const ach = tableSrc('ACH'); if (!ach) miss2.push('(no table ACH)'); else for (const r of Function('return ' + ach)()) { need('ACH', r[1]); need('ACH', r[2]); }
  for (const k of ['CTL_KEYS', 'CTL_PAD']) { const t = tableSrc(k); if (!t) miss2.push('(no table ' + k + ')'); else for (const r of Function('return ' + t)()) need(k, r[1]); }
  for (const k of ['FLY_TXT', 'CHAL_TOD', 'CHAL_SEASON', 'STOP_TY']) { const t = tableSrc(k); if (!t) miss2.push('(no table ' + k + ')'); else for (const x of Object.values(Function('return ' + t)())) need(k, x); }
  let nRows = 0;
  for (const m of src.matchAll(/\brows(?: = |\.push\()(?=\[)/g)) { let i = m.index + m[0].length, d = 0, j = i;
    for (; j < src.length; j++) { const ch = src[j]; if (ch === "'" || ch === '"') { j = strAt(src, j)[1] - 1; continue; } if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch) && --d < 0) break; }
    for (const r of src.slice(i, j).matchAll(/\[\s*(?=')/g)) { nRows++; need('rows', strAt(src.slice(i, j), r.index + r[0].length)[0]); } }
  if (nRows < 25) miss2.push('(only ' + nRows + ' rows of the statistics and the police file found)');
  const chr = /const chrWords = [^\n]*/.exec(src); if (!chr) miss2.push('(no chrWords)'); else for (const s of literals(chr[0])) need('chrWords', s);
  let nPay = 0;
  for (const m of src.matchAll(/\bcareerPay\(/g)) { if (/function\s+$|careerPay: \(sum, what\) => $/.test(src.slice(m.index - 30, m.index + 10).replace(/careerPay\($/, ''))) continue;
    const a0 = firstArg(src, m.index + 10), at = m.index + 10 + a0.length; if (src[at] !== ',') continue;
    const arg = firstArg(src, at + 1); if (/^\s*what\s*$/.test(arg)) continue;
    const ls = literals(arg.replace(/\btr\([^)]*\)/g, '')); nPay++;
    ls.forEach((s, q) => { if (has(s) || Lang.SAME.has(s)) return; if (q && has(ls[q - 1] + s)) return; need('careerPay', s); });
    if (/'\s*\+\s*\(/.test(arg)) for (let q = 1; q < ls.length; q++) if (ls[q]) need('careerPay', ls[q - 1] + ls[q]); }
  if (nPay < 4) miss2.push('(only ' + nPay + ' calls of careerPay found)');
  const wat = noComments(read('js/nvwater.js')), wm = [...wat.matchAll(/return '([^']+)'/g)].map(x => x[1]);
  if (!wm.length || !/NVWater\.step\([^)]*\);\s*if \(e\) showMsg\(tr\(e\)/.test(src)) miss2.push('(js/nvwater.js: no message, or game.js no longer shows it through tr(e))');
  for (const s of wm) need('nvwater', s);
  check(`texts reaching tr() through a variable (achievements, controls, flying start, challenge, statistics and police file rows (${nRows}), rivals, career rewards (${nPay}), water): all in English`, !miss2.length, miss2.slice(0, 10).join(' | '));
}

// 3. index.html: every text and label (aria-label, placeholder, title) the page shows before the game writes over it
{
  const html = read('index.html'), body = html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const dec = (t) => t.replace(/&#(\d+);/g, (m, c) => String.fromCodePoint(+c)).replace(/&times;/g, '×').replace(/&middot;/g, '·').replace(/&minus;/g, '−').replace(/&amp;/g, '&');
  const PLACEHOLDER = new Set(['KROG 1/3', 'Jezero Ring · 3 krogi · 21 nasprotnikov', 'KAZE RS', 'FR', '10.000 🪙', '1×', '−', '+']);   // (written over by the game at once)
  const miss = [];
  for (const m of body.matchAll(/>([^<>]+)</g)) { const t = dec(m[1]).replace(/\s+/g, ' ').trim(); if (t && /[A-Za-zČŠŽčšž]/.test(t) && !has(t) && !Lang.SAME.has(t) && !PLACEHOLDER.has(t)) miss.push(t); }
  for (const m of body.matchAll(/\b(aria-label|placeholder|title)="([^"]+)"/g)) { const t = dec(m[2]); if (!has(t) && !Lang.SAME.has(t)) miss.push('@' + m[1] + ' ' + t); }
  check('index.html: every text and label has its English', !miss.length, miss.slice(0, 12).join(' | '));
  check('index.html: the settings have the language switch (Slovenščina / English) and js/lang.js loads before the game', /data-set="lang"[^>]*><button data-v="sl">Slovenščina<\/button><button data-v="en">English<\/button>/.test(html) &&
    html.indexOf('js/lang.js') > 0 && html.indexOf('js/lang.js') < html.indexOf('js/game.js'));
}

// 3b. the garage (garaza.html, js/garage.js): the page's texts and labels, the tables the garage reads through tr()
{
  const html = read('garaza.html'), body = html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const dec = (t) => t.replace(/&#(\d+);/g, (m, c) => String.fromCodePoint(+c)).replace(/&middot;/g, '·').replace(/&amp;/g, '&');
  const PLACEHOLDER = new Set(['PICO TURBO', 'LEV S', 'FF', '0', 'TVOJ AVTO', 'Izberi', 'EN']);   // (written over by the garage at once)
  const miss = [];
  for (const m of body.matchAll(/>([^<>]+)</g)) { const t = dec(m[1]).replace(/\s+/g, ' ').trim(); if (t && /[A-Za-zČŠŽčšž]/.test(t) && !has(t) && !Lang.SAME.has(t) && !PLACEHOLDER.has(t)) miss.push(t); }
  for (const m of body.matchAll(/\b(aria-label|placeholder|title)="([^"]+)"/g)) { const t = dec(m[2]); if (!has(t) && !Lang.SAME.has(t)) miss.push('@' + m[1] + ' ' + t); }
  const src = noComments(read('js/garage.js'));
  const tableSrc = (name) => { const m = new RegExp('\\b' + name + ' = (?=[\\[{])').exec(src); if (!m) return null; let i = m.index + m[0].length, d = 0, j = i;
    for (; j < src.length; j++) { const ch = src[j]; if (ch === "'" || ch === '"') { j = strAt(src, j)[1] - 1; continue; } if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch) && --d === 0) break; } return src.slice(i, j + 1); };
  for (const k of ['COLORS', 'GUIDE', 'STG', 'SAY']) {   // (the colours, the guide, a show's bar: its stages and its sentences)
    const t = tableSrc(k); if (!t) { miss.push('(no table ' + k + ')'); continue; }
    for (const s of literals(t)) if (/[a-zčšž]{2}/.test(s) && !/^(power|grip|weight|drift|clean|body|engine|motor|gume|zavore|aero|paint)$/.test(s) && !has(s) && !Lang.SAME.has(s)) miss.push(k + ': ' + s);
  }
  const klik = noComments(read('js/garage-klik.js')), sk = /const SK = (\[[\s\S]*?\]\]);/.exec(klik), groups = sk ? [...sk[1].matchAll(/\['[a-z]+', '([^']+)', \[/g)].map((m) => m[1]) : [];   // (a tap on the car: the groups of its menu)
  if (groups.length < 5) miss.push('(no groups in js/garage-klik.js)');
  for (const s of groups) if (!has(s) && !Lang.SAME.has(s)) miss.push('SK: ' + s);
  check('the garage: every text and label of garaza.html and of its tables has its English', !miss.length, miss.slice(0, 14).join(' | '));
}

// 4. the same slots in both languages; English with no Slovenian letters; no text twice in the dictionary (the second would win unseen)
{
  // (the dictionary of js/lang.js and the tracks' own tables, js/lang/<id>.js, together)
  const src = read('js/lang.js'), seen = new Set(), twice = [];
  const body = [src.slice(src.indexOf('const EN = {'), src.indexOf('const SAME'))].concat(fs.readdirSync(path.join(ROOT, 'js', 'lang')).filter(f => f.endsWith('.js'))
    .map(f => { const t = read('js/lang/' + f); return t.slice(t.indexOf('const t = {'), t.indexOf('\n  };')); })).join('\n');
  for (let i = 0; i < body.length; i++) if (body[i] === "'") { const [v, e] = strAt(body, i); if (/^\s*:/.test(body.slice(e))) { if (seen.has(v)) twice.push(v); seen.add(v); } i = e - 1; }
  check('the dictionary: no text twice', !twice.length && seen.size === Object.keys(EN).length, twice.join(' | ') + ' (' + seen.size + ' / ' + Object.keys(EN).length + ')');
  const slots = (s) => (s.match(/\{\d+\}/g) || []).sort().join(), wrong = [], sl = [];
  for (const k in EN) { if (slots(k) !== slots(EN[k])) wrong.push(k); if (/[čšžČŠŽ]/.test(EN[k]) && !/Jezik/.test(EN[k])) sl.push(EN[k]); }
  check(`all ${Object.keys(EN).length} entries: the same {0} {1} slots in the English`, !wrong.length, wrong.slice(0, 6).join(' | '));
  check('English: no Slovenian letters (č, š, ž)', !sl.length, sl.slice(0, 6).join(' | '));
}

// 5. Core: the upgrades (names and levels), the car credit; every track, championship and famous jump has its English (def.en)
{
  const miss = [];
  for (const u of C.UPG) for (const s of [u.name].concat(u.lv)) if (!has(s) && !Lang.SAME.has(s)) miss.push('upgrade ' + s);
  for (const m of C.MODELS) if (m.credit && !has(m.credit)) miss.push('credit ' + m.id);
  const SAME_NAME = new Set(['Jezero Ring', 'Riviera', 'Pikes Peak', 'Ouninpohja', 'Vršič', 'Nordschleife', 'Spa-Francorchamps', 'Suzuka']);
  for (const d of C.TRACKS) { if (!d.en || !d.en.desc) miss.push('track desc ' + d.id); if (!(d.en && d.en.name) && !SAME_NAME.has(d.name)) miss.push('track name ' + d.id);
    if (d.jumpRec && !(d.jumpRec.en && d.jumpRec.en.name && d.jumpRec.en.beat)) miss.push('jump ' + d.id); }
  for (const c of C.CHAMPS) { if (!c.en || !c.en.desc) miss.push('championship desc ' + c.id); if (!(c.en && c.en.name) && !SAME_NAME.has(c.name)) miss.push('championship name ' + c.id); }
  check('Core: upgrades, credit, tracks, championships and jumps in English', !miss.length, miss.join(' | '));
  const sl = [];
  for (const d of C.TRACKS) if (d.en && /[čšžČŠŽ]/.test((d.en.desc || '').replace(/Vršič/g, '') + (d.en.name || '').replace(/Vršič/g, ''))) sl.push(d.id);
  check('Core: the English descriptions have no Slovenian letters (but the name Vršič)', !sl.length, sl.join(', '));
  // every real track (not the frozen test and pending ones) has an English name and description of its own: not empty, not the Slovenian
  // text again (the names that read the same in both languages are listed above)
  const realBad = [];
  for (const d of C.TRACKS) { if (d.test || d.pending) continue; const e = d.en || {};
    if (!e.name || !e.desc) { realBad.push(d.id + ' (missing)'); continue; }
    if (e.desc === d.desc || /^\s*$/.test(e.desc)) realBad.push(d.id + ' (desc = Slovenian)');
    if (e.name === d.name && !SAME_NAME.has(d.name) && d.name.split(', ')[1] && /[čšžČŠŽ]|Slovenij|Hrvaška|Avstrija|Nemčija|Italija|Švica|Francija|Španija|Finska|Norveška|Švedska|Danska|Nizozemska|Madžarska|Češka|Poljska|Grčija|Turčija|Maroko|Tunizija|Egipt|Japonska|Kitajska|Južna Koreja|Tajska|Malezija|Filipini|Avstralija|Nova Zelandija|Kanada|Brazilija|Čile|Mehika|Kolumbija|Kenija|Tanzanija|Rusija|Ukrajina|Slovaška|Črna gora|Islandija|Irska|Anglija|Velika Britanija|Združene države|Kostarika|Gvatemala/.test(d.name.split(', ')[1])) realBad.push(d.id + ' (name = Slovenian)'); }
  check('every real track has its own English name and description (frozen test and pending tracks skipped)', !realBad.length, realBad.slice(0, 10).join(' | '));
}

// 6. the helpers in both languages: tr() with its slots, of(), numbers, money, places, the place names on the HUD
{
  Lang.set('sl');
  const d = C.TRACKS.find(x => x.id === 'izoard'), v = C.TRACKS.find(x => x.id === 'vrsic');
  const sl = [Lang.tr('Proga: {0}', 'X'), Lang.of(d, 'name'), Lang.thou(3048), Lang.dec('1.9'), Lang.eur(12300), Lang.ord(3), Lang.place('Serpentina 4 · 1.060 m'), Lang.tr('neznano')].join('|');
  Lang.set('en');
  const en = [Lang.tr('Proga: {0}', 'X'), Lang.of(d, 'name'), Lang.thou(3048), Lang.dec('1.9'), Lang.eur(12300), Lang.ord(3), Lang.place('Serpentina 4 · 1.060 m'), Lang.tr('neznano')].join('|');
  const ords = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111].map(Lang.ord).join(' ');
  const pl = ['Ruski križ', 'Zavoj 3', 'Serpentina 8 · Ruska kapelica', 'Eau Rouge', 'Velika lasnica'].map(Lang.place).join(', ');
  Lang.set('sl');
  check('Slovenian: the texts as written, 3.048, 1,9, 12.300 🪙 (the money in coins, no €), 3., the place names as they are', sl === 'Proga: X|Izoard, Francija|3.048|1,9|12.300\u00a0🪙|3.|Serpentina 4 · 1.060 m|neznano', sl);
  check('English: Track: X, Izoard, France, 3,048, 1.9, 12,300 🪙, 3rd, Hairpin 4 · 1,060 m, an unknown text as it is', en === 'Track: X|Izoard, France|3,048|1.9|12,300\u00a0🪙|3rd|Hairpin 4 · 1,060 m|neznano', en);
  check('English places: 1st 2nd 3rd 4th 11th 12th 13th 21st 22nd 23rd 101st 111th', ords === '1st 2nd 3rd 4th 11th 12th 13th 21st 22nd 23rd 101st 111th', ords);
  check('English place names on the HUD: Russian Cross, Turn 3, Hairpin 8 · Russian Chapel, Eau Rouge, Grand Hairpin', pl === 'Russian Cross, Turn 3, Hairpin 8 · Russian Chapel, Eau Rouge, Grand Hairpin', pl);
  check('Vršič: "Vršič, Slovenija" in Slovenian, "Vršič, Slovenia" in English; its description is English', Lang.of(v, 'name') === 'Vršič, Slovenija' && v.en.name === 'Vršič, Slovenia' && /^The road over the Vršič pass/.test(v.en.desc));
}

// 7. the fleet (js/cars): the car screen, the garage and the strip show the category's name (Core.CATS) and the vehicle's description
// (def.desc) through tr(): each has its English, a short one (at most 100 characters); the names of the vehicles stay as they are (none of
// them a text of the dictionary, which would turn it on the page)
{
  const miss = [], long = [], kit = C.MODELS.filter(M => M.kit && !M.retired);
  for (const c of C.CATS) if (!has(c.name)) miss.push('category ' + c.id + ': ' + c.name);
  for (const M of kit) { const d = M.def && M.def.desc; if (!d || !has(d)) miss.push('description ' + M.id); else if (EN[d].length > 100) long.push(M.id + ' ' + EN[d].length); }
  const names = C.MODELS.filter(M => has(M.name)).map(M => M.id);
  check(`the fleet: the ${C.CATS.length} categories and the descriptions of the ${kit.length} vehicles in English (at most 100 characters), the names of the vehicles as they are`,
    C.CATS.length === 10 && kit.length >= 33 && !miss.length && !long.length && !names.length, miss.concat(long, names.map(id => 'name ' + id)).slice(0, 10).join(' | '));
  Lang.set('en');
  const k = C.MODELS.find(M => M.id === 'miska'), line = [Lang.tr(C.CATS.find(c => c.id === k.cat).name), Lang.tr(k.def.desc)].join(' | ');
  Lang.set('sl');
  check('the fleet in English: Small cars | A tiny Italian city car ... (the MIŠKA)', /^Small cars \| A tiny Italian city car/.test(line), line);
}

// 8. every voice speaks English whatever the page's language (only what is written follows it): the engineer's row in the settings (Glas
// inženirja), his shout at the hand-back and the settings' line about the voices in English; the police radio's voice given the line's
// English twin (game.js rdSay: its English call sign and line), never the Slovenian caption
{
  const src = noComments(read('js/game.js')), html = read('index.html');
  const row = /<span class="rlbl">Glas inženirja<\/span><div class="seg" data-set="engV">/.test(html), def = /\bengV: 1\b/.test(src);
  const words = EN['Glas inženirja'] === 'Engineer voice' && EN['Gremo, gremo, gremo!'] === 'Go, go, go!' && /every voice speaks English/.test(EN[' · vsi glasovi govorijo angleško (tudi policijski radio)'] || '');
  const say = /const rdSay = \(C\) => C\.cen \? C\.cen \+ ', ' \+ C\.en : C\.en;/.test(src) && /\bsay = rdSay\(C\);/.test(src) && /C\.item = Comm\.radio\(say, \{ who: C\.who, u: C\.u \}\);/.test(src);
  const slSaid = /rdSpeech|enOnly|C\.csl/.test(src);
  check('the voices in English in both languages: the settings\' row Glas inženirja (Engineer voice, on by default), "Go, go, go!", "every voice speaks English"; the police radio says the English twin (rdSay), no Slovenian speech',
    row && def && words && say && !slSaid, JSON.stringify({ row, def, words, say, slSaid }));
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
