// The country's flag on the garage's Izberi progo button (26. 12. 2026: the Slovenian arms were wrong, about 20 countries only; since 1. 1. 2027,
// P2, the flag stands whole before the button's words, beside Dirkaj):
//  1. every track's country has its flag there, the menu's own drawing (assets/flags)
//  2. on the button: the whole flag in its own proportions, clear of the words, inside the button, upright, lying down and on a computer
//  3. the Slovenian arms: on the white and the blue, none on the red; an unknown country and a missing file: the chequered flag
//   node tests/browser/garaza-zastave.test.mjs
// @run 30 s
// @run with ^js\/garage\.js$
// @run with ^css\/garage\.css$
// @run with ^assets\/flags\/
// @run with ^js\/tracks\/
import fs from 'node:fs';
import { serve, launch, checker } from './lib.mjs';

const T = checker('garaza-zastave'), ROOT = new URL('../../', import.meta.url), read = (f) => fs.readFileSync(new URL(f, ROOT), 'utf8');
const js = read('js/garage.js'), FLAGS = new Function(js.slice(js.indexOf('const FLAGS ='), js.indexOf('const CHECK =')) + ';return FLAGS')();
const names = Object.keys(FLAGS), svgs = Object.fromEntries(names.map(n => [n, read('assets/flags/' + FLAGS[n] + '.svg')]));
const lands = [...new Set(fs.readdirSync(new URL('js/tracks/', ROOT)).map(f => (/\bname: *(['"])(.*?)\1/.exec(read('js/tracks/' + f)) || [])[2]).filter(n => n && n.includes(', ')).map(n => n.split(', ').pop()))];   // (the oldest four have no country in the name)
{ const no = lands.filter(l => !FLAGS[l]); T.check(`every track's country (${lands.length}) has its flag on the button`, lands.length > 40 && !no.length, no.join(', ')); }

const srv = await serve(), browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage(), errors = []; page.setDefaultTimeout(180000);
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', guide: 1 })); });
  const open = async (q) => { await page.goto(srv.base + '/garaza.html' + q); await page.waitForFunction(() => window.__garage && document.getElementById('g-load').classList.contains('done') && document.querySelector('#g-track .fl')); };
  await open('?drzava=' + encodeURIComponent('Slovenija'));

  const slo = await page.evaluate(async (txt) => { const im = new Image(); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(txt))); await im.decode();
    const W = 1200, H = 200, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'); x.drawImage(im, 0, 0, W, H); const D = x.getImageData(0, 0, W, H).data, px = (u, y) => [0, 1, 2].map(i => D[(y * W + u) * 4 + i]);
    return { red: [...Array(60).keys()].every(q => { const a = px(300, 137 + q), b = px(1100, 137 + q); return a.every((v, j) => Math.abs(v - b[j]) < 12); }), arms: px(300, 66).join() !== px(1100, 66).join() || px(300, 90).join() !== px(1100, 90).join() }; }, svgs.Slovenija);
  T.check('Slovenia: the arms on the white and the blue, the red stripe clean', slo.red && slo.arms, JSON.stringify(slo));

  // 2. every flag on the button: whole, its own proportions, clear of the words
  const lay = async () => page.evaluate(async (N) => { const o = [], g = __garage, b = document.getElementById('g-track'); g.hold = true;
    for (const n of N) { g.S.flag = n; g.render(); const im = b.querySelector('img.fl'); if (im) await im.decode().catch(() => null);
      const B = b.getBoundingClientRect(), F = im && im.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(b.querySelector('span')); const W = t.getBoundingClientRect();
      o.push({ n, on: !!im && b.dataset.flag === n && im.naturalWidth > 0, rat: im ? Math.abs((F.width / F.height) / (im.naturalWidth / im.naturalHeight) - 1) : 9, h: F ? F.height : 0, in: !!F && F.left >= B.left + 3 && F.top >= B.top + 3 && F.bottom <= B.bottom - 3 && W.right <= B.right - 1 && W.bottom <= B.bottom, clear: !!F && (F.right <= W.left || F.bottom <= W.top + 2), w: W.width }); }
    return o; }, names);
  for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'lying down'], [1440, 900, 'a computer']]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300);
    const R = await lay(), bad = R.filter(q => !q.on || q.rat > 0.06 || q.h < 12 || !q.in || !q.clear);
    T.check(`${name}: every flag (${names.length}) whole before the words, in its own proportions, inside the button`, R.length === names.length && !bad.length, bad.slice(0, 4).map(q => JSON.stringify(q)).join(' ')); }

  // 3. no country, one not known, a file that doesn't come: the chequered flag
  const chk = (n) => page.evaluate(async (n) => { const b = document.getElementById('g-track'); __garage.S.flag = n; __garage.render(); for (let t = 0; t < 300 && !b.querySelector('svg.fl'); t++) await new Promise(r => setTimeout(r, 10)); return !!b.querySelector('svg.fl') && !b.querySelector('img'); }, n);
  const c = [await chk(''), await chk('Atlantida')]; await page.route('**/assets/flags/japan.svg*', r => r.abort());
  await open('?drzava=' + encodeURIComponent('Japonska')); c.push(await page.waitForSelector('#g-track svg.fl', { timeout: 10000 }).then(() => true, () => false));
  T.check('no country, one not known, a file that doesn\'t come: the chequered flag', c.every(Boolean), c.join());
  await open('?drzava=Atlantida'); T.check('the game\'s unknown country: the chequered flag', await page.evaluate(() => __garage.S.flag === '' && !!document.querySelector('#g-track svg.fl')));
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done ? T.done() : process.exit(T.bad ? 1 : 0);
