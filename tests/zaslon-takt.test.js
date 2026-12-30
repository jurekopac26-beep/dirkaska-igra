// Kapica sličic na zaslonih nad 60 Hz (js/game.js, vsync in okvir): takt se med krogom ne sme preklapljati, tudi ko slika kdaj traja dlje od enega
// intervala zaslona (120 Hz: 8,3 ms) in ko je zaslon med dvema mnogokratnikoma (165 Hz). Navidezni zaslon, brez brskalnika; docs/zatikanje-dirkalisca.md.
//   node tests/zaslon-takt.test.js [game.js]   (s potjo do druge različice za primerjavo; izpiše tabelo)
'use strict';
const fs = require('fs');
const path = require('path');

let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const src = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const a = src.indexOf('const vs = { t: 0'), b = src.indexOf('function frame(now) {', a);
check('vsync najden v js/game.js', a > 0 && b > a);
check('pogoj kapice v frame() je tak, kot ga posnema test', src.includes('if (hzCap && vs.k > 1 && now - last < (vs.k - 0.5) * vs.ms) { vs.spare = true; return; }'));

// zaslon hz: povratni klic ob vsakem osvežitvenem času (čas ±raztros ms), po daljši sliki ob prvem naslednjem; delo(naključno, čas) v ms
function zaslon(hz, delo, raztros = 0.15, sek = 60) {
  const { vs, vsync } = new Function(src.slice(a, b) + '; return { vs, vsync };')();
  const T = 1000 / hz; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let t = 0, last = 0, n = 0, busy = 0, menjav = 0, k = vs.k; const d = [];
  while (t < sek * 1000) {
    const now = t + (r() - 0.5) * 2 * raztros; vsync(now);
    if (vs.k !== k) { if (t > 3000) menjav++; k = vs.k; }
    if (vs.k > 1 && now - last < (vs.k - 0.5) * vs.ms) { vs.spare = true; busy = 0.1; }
    else { vs.spare = false; if (t > 3000) { d.push(t - n); } last = now; n = t; busy = delo(r, t); }
    t = Math.ceil((t + busy + 0.01) / T) * T;
  }
  d.sort((x, y) => x - y); const q = (p) => +d[Math.floor(p * (d.length - 1))].toFixed(1);
  return { k: vs.k, menjav, fps: Math.round(d.length / (sek - 3)), p1: q(0.01), p50: q(0.5), p99: q(0.99) };
}
const krog = (od, ko) => (r, t) => (od + (ko - od) * (0.5 - 0.5 * Math.cos(t / 1000 * 1.7))) * (0.85 + 0.3 * r());   // (mesta kroga: lažja in težja)

for (const [hz, k, fps] of [[60, 1, 60], [75, 1, 75], [100, 1, 100], [120, 2, 60], [144, 2, 72], [160, 3, 53], [165, 3, 55], [200, 3, 67], [240, 4, 60]]) {
  const l = zaslon(hz, krog(2, 4));
  check(`${hz} Hz, lahke slike: vsaka ${k}., ${fps} na sekundo`, l.k === k && l.menjav === 0 && Math.abs(l.fps - fps) <= 1 && l.p1 === l.p99, JSON.stringify(l));
  if (hz < 120) continue;
  const m = zaslon(hz, krog(4, 11));   // (na 120 Hz mnoge daljše od intervala 8,3 ms, vse krajše od dveh)
  check(`${hz} Hz, slike 4–11 ms: takt enak ves krog`, m.k === k && m.menjav === 0 && m.p1 === m.p99, JSON.stringify(m));
}
// Zasloni okoli meje kapice z neenakomernimi klici (pregled 30. 12.: 100 Hz ±0,5 ms 49 menjav na minuto in 88 sličic, 105 Hz ±0,3 ms 13): k ostane.
for (const [hz, raztros, k, fps] of [[100, 0.5, 1, 100], [100, 1, 1, 100], [102, 0.5, 1, 102], [105, 0.3, 2, 53], [105, 0.5, 2, 53], [120, 0.5, 2, 60], [144, 0.5, 2, 72], [165, 0.5, 3, 55], [240, 0.5, 4, 60]]) {
  const l = zaslon(hz, krog(2, 4), raztros);
  check(`${hz} Hz ±${raztros} ms: vsaka ${k}., brez menjav`, l.k === k && l.menjav === 0 && Math.abs(l.fps - fps) <= 1, JSON.stringify(l));
}
{ const z = zaslon(120, krog(12, 14)); check('120 Hz, slike 12–14 ms: vsaka narisana, brez preklapljanja', z.menjav === 0 && z.fps === 60, JSON.stringify(z)); }

console.log(bad ? `\n${bad} napak` : '\nvse v redu');
process.exit(bad ? 1 : 0);
