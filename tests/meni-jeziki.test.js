// The menu and the languages of every real track (no browser, under a second; O-2-22): every track on the menu (not the frozen test and
// pending ones, variants as pikesg among them) has its two pictures (assets/tracks/<id>.webp and <id>-rain.webp, real WebP files) and its
// texts in every language of js/lang.js (Slovenian and English): its name and description, and every other text another track has in
// English (en.escTo: the escape's goal on the result screen, Lang.of(track.def, 'escTo') in js/game.js ...). Red on a new track's pull
// request already: the short round runs it for js/tracks/, js/lang.js and assets/tracks/ (tests/run.js RELATED). The tracks that fall short
// on main today are listed in IZJEME with a note; an exception no longer needed is an error too (take it off the list).
//   node tests/meni-jeziki.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// the tracks on main today without a text (track.key) in English: shown in Slovenian on the English page (2. 12. 2026)
const IZJEME = {
  'seoul.escTo': 'brez en.escTo (»V mesto«)',
  'savusavu.escTo': 'brez en.escTo (»Do Savusavuja«)',
  'vaoala.escTo': 'brez en.escTo (»Do Tiapapate«)',
  'trebevic.escTo': 'brez en.escTo (»Mimo Draguljca«)',
  'chamarel.escTo': 'brez en.escTo (»Do Plaine Champagne«)',
  'tatev.escTo': 'brez en.escTo (»Do Tateva«)',
};

// a track's English texts. Today the track's own def.en (js/tracks/<id>.js); when they move to files of their own (js/lang/<id>.js, the
// session »Jezik po progah«), only this function changes
const anglescina = (d) => d.en || {};

const real = C.TRACKS.filter(d => !d.test && !d.pending);
const txt = (v) => typeof v === 'string' && v.trim() !== '';

// 1. the menu's pictures: both there, each a WebP file (RIFF ... WEBP), not empty
{
  const miss = [];
  for (const d of real) for (const f of [d.id + '.webp', d.id + '-rain.webp']) {
    const p = path.join(ROOT, 'assets', 'tracks', f);
    if (!fs.existsSync(p)) { miss.push(f + ' (missing)'); continue; }
    const b = fs.readFileSync(p);
    if (b.length < 1024 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') miss.push(f + ' (not a WebP picture)');
  }
  check(`the menu's pictures of the ${real.length} real tracks: assets/tracks/<id>.webp and <id>-rain.webp, WebP`, real.length >= 60 && !miss.length, miss.slice(0, 12).join(' | '));
}

// 2. the texts in both languages: the keys any real track has in English (name, desc and the others), each where the track has it in Slovenian
const keys = new Set(['name', 'desc']);
for (const d of real) for (const k of Object.keys(anglescina(d))) if (txt(anglescina(d)[k])) keys.add(k);
{
  const miss = [], used = new Set();
  for (const d of real) {
    const en = anglescina(d);
    for (const k of keys) {
      if (k === 'name' || k === 'desc') { if (!txt(d[k])) miss.push(d.id + '.' + k + ' (no Slovenian)'); }
      else if (!txt(d[k])) continue;   // (a text the track does not have: no escape, ...)
      let why = null;
      if (!txt(en[k])) why = 'no en.' + k;
      else if (k === 'desc' && en.desc === d.desc) why = 'en.desc = Slovenian';
      const id = d.id + '.' + k;
      if (!why) continue;
      if (IZJEME[id]) { used.add(id); continue; }
      miss.push(id + ' (' + why + ')');
    }
  }
  check(`every real track's texts in Slovenian and English: ${[...keys].join(', ')} (the exceptions in IZJEME: ${Object.keys(IZJEME).length})`, !miss.length, miss.slice(0, 12).join(' | '));
  const stale = Object.keys(IZJEME).filter(id => !used.has(id));
  check('IZJEME: every exception still needed (a track put right comes off the list)', !stale.length, stale.join(', '));
}

// 3. the English page shows them: Lang.of in English gives the English texts, in Slovenian the Slovenian
{
  const Lang = require(path.join(ROOT, 'js', 'lang.js')), wrong = [];
  try {
    for (const d of real) for (const k of keys) {
      if (!txt(d[k]) || IZJEME[d.id + '.' + k]) continue;
      Lang.set('en'); const e = Lang.of(d, k); Lang.set('sl'); const s = Lang.of(d, k);
      if (e !== anglescina(d)[k] || s !== d[k]) wrong.push(d.id + '.' + k);
    }
  } finally { Lang.set('sl'); }
  check('Lang.of: the English page shows the English text, the Slovenian page the Slovenian', !wrong.length, wrong.slice(0, 10).join(' | '));
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
