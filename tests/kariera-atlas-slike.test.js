// The career map's ready pictures (js/kariera-atlas-slike.js, assets/menu/atlas-*.webp; made by tools/atlas-slike.mjs): there, small enough
// for a phone's network, and of today's world: after a change of js/kariera-atlas-svet.js, -elementi.js or the map's camera and tones run
//   node tools/atlas-slike.mjs
// (else the map would show an old ground, and its still picture would jump as the world is drawn over it)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
(async () => {
  const { zig, IZ } = await import('../tools/atlas-slike.mjs');
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, IZ), 'utf8'), { window: w });
  const A = w.AtlasSlike, h = zig();
  for (const k of ['l', 'p']) for (const s of ['tla', 'slika']) {
    const [f, q] = A[k][s].split('?'), p = path.join(ROOT, f), kB = fs.existsSync(p) ? fs.statSync(p).size / 1024 : 0;
    check(`${f}: there, at most 400 kB`, kB > 10 && kB <= 400, Math.round(kB) + ' kB');
    check(`${f}: of today's world (else: node tools/atlas-slike.mjs)`, q === h, q + ' / ' + h);
  }
  check('both screens: the same places with a top', Object.keys(A.l.tops).length >= 9 && Object.keys(A.l.tops).sort().join() === Object.keys(A.p.tops).sort().join(), Object.keys(A.l.tops).join());
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), i = html.indexOf(IZ);
  check('index.html: loaded before the map', i > 0 && i < html.indexOf('js/kariera-atlas-zemljevid.js'));
  console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: all ${n} checks`); process.exit(bad ? 1 : 0);
})();
