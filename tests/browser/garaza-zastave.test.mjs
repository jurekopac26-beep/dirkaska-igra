// The country's flag on the garage's wide IZBERI PROGO button (26. 12. 2026: the Slovenian arms were wrong, about 20 countries only):
//  1. every track's country has its flag there, the menu's own drawing (assets/flags)
//  2. where a flag is stretched it has plain stripes (no emblem, cross, star or slanted edge at the place; four flags have slanted edges all the way)
//  3. on the button: the flag from edge to edge, every other part in its own proportions, no gap or seam between the parts
//  4. the Slovenian arms: on the white and the blue, none on the red; an unknown country and a missing file: the chequered flag
//   node tests/browser/garaza-zastave.test.mjs
// @run 30 s
// @run with ^js\/garage\.js$
// @run with ^css\/garage\.css$
// @run with ^assets\/flags\/
// @run with ^js\/tracks\/
import fs from 'node:fs';
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-zastave'), ROOT = new URL('../../', import.meta.url), read = (f) => fs.readFileSync(new URL(f, ROOT), 'utf8');
const js = read('js/garage.js'), FLAGS = new Function(js.slice(js.indexOf('const MID ='), js.indexOf('const CHECK =')) + ';return FLAGS')();
const names = Object.keys(FLAGS), svgs = Object.fromEntries(names.map(n => [n, read('assets/flags/' + FLAGS[n][0] + '.svg')]));
const lands = [...new Set(fs.readdirSync(new URL('js/tracks/', ROOT)).map(f => (/\bname: *(['"])(.*?)\1/.exec(read('js/tracks/' + f)) || [])[2]).filter(n => n && n.includes(', ')).map(n => n.split(', ').pop()))];   // (the oldest four have no country in the name)
{ const no = lands.filter(l => !FLAGS[l]); T.check(`every track's country (${lands.length}) has its flag on the button`, lands.length > 40 && !no.length, no.join(', ')); }

const SLANT = ['Butan', 'Jamajka', 'Papua Nova Gvineja', 'Tanzanija'];   // (a diagonal from corner to corner: no plain column but at the edges)
const srv = await serve(), browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage(), errors = []; page.setDefaultTimeout(180000);
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', guide: 1 })); });
  const open = async (q) => { await page.goto(srv.base + '/garaza.html' + q); await page.waitForFunction(() => window.__garage && document.getElementById('g-load').classList.contains('done') && document.querySelector('#g-track .w, #g-track svg.fl')); };
  await open('?drzava=' + encodeURIComponent('Slovenija'));

  // 2. the flag's column at each place against those beside it (0.25 % of the width: the sliver; 2 % of the rows may differ, a triangle's corner), and the Slovenian red stripe
  const P = await page.evaluate(async (L) => { const o = {};
    for (const [n, txt, at] of L) { const im = new Image(); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(txt))); await im.decode();
      const W = 1200, H = 200, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'); x.drawImage(im, 0, 0, W, H); const D = x.getImageData(0, 0, W, H).data, px = (u, y) => [0, 1, 2].map(i => D[(y * W + u) * 4 + i]);
      const bad = []; for (let i = 0; i < at.length; i += 2) { const c = Math.min(W - 4, Math.max(3, Math.round(at[i] * W))); let m = 0; for (let y = 0; y < H; y++) { const a = px(c - 3, y), b = px(c + 3, y); if (a.some((v, j) => Math.abs(v - b[j]) > 24)) m++; } if (m > 4) bad.push(at[i].toFixed(3) + ': ' + m); }
      const slo = n === 'Slovenija' ? { red: [...Array(60).keys()].every(q => { const a = px(300, 137 + q), b = px(1100, 137 + q); return a.every((v, j) => Math.abs(v - b[j]) < 12); }), arms: px(300, 66).join() !== px(1100, 66).join() || px(300, 90).join() !== px(1100, 90).join() } : null;
      o[n] = { bad, slo }; } return o; }, names.map(n => [n, svgs[n], FLAGS[n][1] || [1, 1]]));
  { const no = names.filter(n => P[n].bad.length && !SLANT.includes(n)); T.check(`where a flag is stretched it has plain stripes (${names.length} flags)`, !no.length, no.map(n => n + ' ' + P[n].bad.join(', ')).join('; ')); }
  { const q = P.Slovenija.slo; T.check('Slovenia: the arms on the white and the blue, the red stripe clean', q.red && q.arms, JSON.stringify(q)); }

  // 3. every flag on the button, upright and lying down: its parts and the slivers one after another over the whole button (the slivers reach a pixel under their neighbours: no seam)
  const lay = async () => page.evaluate(async (N) => { const o = [], g = __garage, b = document.getElementById('g-track'); g.hold = true;
    for (const n of N) { g.S.flag = n; g.render(); for (let t = 0; t < 200 && !(b.dataset.flag === n && b.querySelector('.w')); t++) await new Promise(r => setTimeout(r, 10));
      const fl = b.querySelector('.fl'), B = b.getBoundingClientRect(), cs = getComputedStyle(b), bl = parseFloat(cs.borderLeftWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0;
      const K = [...fl.children].map(e => e.getBoundingClientRect()); let gap = 0, rat = 0, sum = 0; K.forEach((r, i) => { if (i) gap = Math.max(gap, r.left - K[i - 1].right); });
      for (const e of fl.querySelectorAll('.w')) { const v = e.getAttribute('viewBox').split(' ').map(Number), r = e.getBoundingClientRect(); rat = Math.max(rat, Math.abs((r.width / r.height) / (v[2] / v[3]) - 1)); sum += r.width; }
      o.push({ n, gap, rat, whole: sum, l: K[0].left - B.left - bl, r: B.right - br - K[K.length - 1].right, t: Math.max(...K.map(r => r.top)) - B.top - bt, b: B.bottom - bb - Math.min(...K.map(r => r.bottom)), w: B.width }); }
    return o; }, names);
  for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'lying down']]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300);
    const R = await lay(), bad = R.filter(q => q.gap > 0.05 || q.l > 0.05 || q.r > 0.05 || q.t > 0.6 || q.b > 0.6), odd = R.filter(q => q.rat > 0.02), cut = R.filter(q => q.whole > q.w + 1.5);
    T.check(`${name}: every flag fills the button, its parts edge to edge`, R.length === names.length && !bad.length, bad.slice(0, 4).map(q => JSON.stringify(q)).join(' '));
    T.check(`${name}: nothing but the plain slivers is stretched, no flag wider than the button`, !odd.length && !cut.length, [...odd, ...cut].slice(0, 4).map(q => JSON.stringify(q)).join(' ')); }

  // 4. no country, one not known, a file that doesn't come: the chequered flag
  const chk = (n) => page.evaluate(async (n) => { const b = document.getElementById('g-track'); __garage.S.flag = n; __garage.render(); for (let t = 0; t < 300 && !b.querySelector('svg.fl'); t++) await new Promise(r => setTimeout(r, 10)); return !!b.querySelector('svg.fl') && !b.querySelector('.w'); }, n);
  const c = [await chk(''), await chk('Atlantida')]; await page.route('**/assets/flags/japan.svg*', r => r.abort()); c.push(await chk('Japonska'));
  T.check('no country, one not known, a file that doesn\'t come: the chequered flag', c.every(Boolean), c.join());
  await open('?drzava=Atlantida'); T.check('the game\'s unknown country: the chequered flag', await page.evaluate(() => __garage.S.flag === '' && !!document.querySelector('#g-track svg.fl')));
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done ? T.done() : process.exit(T.bad ? 1 : 0);
