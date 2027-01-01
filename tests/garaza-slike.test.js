// The garage's ready-made small car pictures (assets/garaza/avti/<id>.webp, tools/garaza-slike.mjs), shown on its « » buttons at once:
//  - every vehicle that is not retired has its own, 160 x 72, no two the same, none left over; all together at most 250 KB
//   node tests/garaza-slike.test.js
// @run 5 s
// @run with ^assets/garaza/avti/
// @run with ^js/garage\.js$
// @run with ^js/cars/
// @run with ^garaza\.html$
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadCore, ROOT } = require('./lib/core.js');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`); };

// (a WebP's size: its first chunk, VP8X, VP8L or VP8)
function size(b) {
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const k = b.toString('latin1', 12, 16);
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (k === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  return k === 'VP8 ' ? [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff] : null;
}
const DIR = path.join(ROOT, 'assets', 'garaza', 'avti');
const ids = loadCore(path.join(ROOT, 'garaza.html')).MODELS.filter(M => !M.retired).map(M => M.id), files = fs.existsSync(DIR) ? fs.readdirSync(DIR) : [];
const none = ids.filter(id => !files.includes(id + '.webp')), over = files.filter(f => !ids.includes(f.replace(/\.webp$/, '')));
check(`every one of the ${ids.length} vehicles has its ready-made picture (node tools/garaza-slike.mjs)`, ids.length > 50 && !none.length, none.join(', '));
check('no picture left of a vehicle no longer there', !over.length, over.join(', '));
const read = files.map(f => [f, fs.readFileSync(path.join(DIR, f))]);
const wrong = read.filter(([, b]) => String(size(b)) !== '160,72').map(([f, b]) => f + ' ' + size(b));
check('each 160 x 72', !wrong.length, wrong.join(', '));
const seen = {}; for (const [f, b] of read) { const h = crypto.createHash('sha1').update(b).digest('hex'); (seen[h] = seen[h] || []).push(f); }
const same = Object.values(seen).filter(l => l.length > 1);
check('no two vehicles with the same picture', !same.length, JSON.stringify(same));
const kb = read.reduce((s, [, b]) => s + b.length, 0) / 1024;
check(`all together at most 250 KB (${kb.toFixed(0)})`, kb <= 250);
console.log(`${n - bad}/${n} garaza-slike`);
process.exit(bad ? 1 : 0);
