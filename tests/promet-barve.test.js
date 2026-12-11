// The traffic's colours (js/render.js, RD_CAR, RD_CAR2 … RD_BIKE): no black and no very dark vehicles (CLAUDE.md, »Barve avtov«), every colour at
// least LUMA_MIN in Rec.601 luma (0-255); and the kinds of traffic vehicles all have their colours (the box truck too, js/core.js TFK[6]).
//   node tests/promet-barve.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'render.js'), 'utf8');
const LUMA_MIN = 80;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const luma = (c) => 0.299 * (c >> 16 & 255) + 0.587 * (c >> 8 & 255) + 0.114 * (c & 255);
for (const name of ['RD_CAR', 'RD_CAR2', 'RD_VAN', 'RD_TRUCK', 'RD_BOX', 'RD_BUS', 'RD_MOTO', 'RD_BIKE']) {
  const m = src.match(new RegExp(`\\b${name}\\s*=\\s*\\[([^\\]]*)\\]`));
  check(`${name} is there`, !!m);
  if (!m) continue;
  const cols = (m[1].match(/0x[0-9a-fA-F]{6}/g) || []).map(h => parseInt(h, 16));
  check(`${name} has colours`, cols.length >= 3, `${cols.length}`);
  const dark = cols.filter(c => luma(c) < LUMA_MIN).map(c => '0x' + c.toString(16).padStart(6, '0') + ' (' + luma(c).toFixed(0) + ')');
  check(`${name}: none dark (luma >= ${LUMA_MIN})`, dark.length === 0, dark.join(', '));
}
check('the box truck is drawn (rdBoxTruckGeo, V.box)', /function rdBoxTruckGeo\b/.test(src) && /\bV\.box\b/.test(src));
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
