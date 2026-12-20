// The intro's sounds let go (the 22. 11. review): each intro makes its music and its rotor through Web Audio (js/menu.js make), and once
// the intro is over (Skip, its end, another intro) their nodes come off the context and their files are let go; before, the context kept
// every intro's two elements and their nodes for good. Three intros one after the other (Pikes Peak's short intro, the sound on): the
// nodes still on the context stay at none after each, the elements without their files.
//   node tests/browser/menu-zvok.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('the intro\'s sounds let go');
const srv = await serve();
const browser = await launch();
// (before the game's scripts: every media element source and the gain it feeds counted, on while connected, off once disconnected)
const init = () => {
  // (and the page's own beat: every gap of its main thread over half a second and its long tasks, for a tap that does not end)
  const B = window.__beat = { last: performance.now(), gaps: [], long: [] };
  setInterval(() => { const t = performance.now(); if (t - B.last > 500) B.gaps.push([Math.round(B.last), Math.round(t - B.last)]); B.last = t; }, 100);
  B.taps = [];   // (every press, release and click the page receives, and on what: whether a tap that does not end reached the menu at all)
  for (const ty of ['pointerdown', 'pointerup', 'click']) window.addEventListener(ty, (e) => { const t = e.composedPath()[0], d = t && t.closest && t.closest('[data-act]'); B.taps.push([ty, Math.round(performance.now()), t && t.tagName, d && d.dataset.act]); if (B.taps.length > 40) B.taps.shift(); }, true);
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 300) B.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch (_) { /* (no long tasks here) */ }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const L = window.__zv = { made: 0, on: new Set(), els: [] };
  const mes = AC.prototype.createMediaElementSource;
  AC.prototype.createMediaElementSource = function (el) { const n = mes.call(this, el); n.__zv = 1; L.made++; L.els.push(el); return n; };
  const con = AudioNode.prototype.connect, dis = AudioNode.prototype.disconnect;
  AudioNode.prototype.connect = function (...a) { if (this.__zv) { L.on.add(this); if (this.__zv === 1 && a[0] instanceof AudioNode) a[0].__zv = 2; } return con.apply(this, a); };   // (the gain an element's source feeds: counted too)
  AudioNode.prototype.disconnect = function (...a) { L.on.delete(this); return dis.apply(this, a); };
};
try {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { intro: 1, quali: 0, sound: 1, music: 1, track: 'pikes', mode: 'tt', lastTrack: 'pikes' }, { width: 412, height: 915 }, { menu: true, init });
  // (a tap that does not end: what the page still answers, its beat and where its scripts spent the time (the profiler, from the tap's
  // start), on stderr, so the CI's log says where it stood: the runner shows a failed test's stderr)
  const cdp = await ctx.newCDPSession(page);
  const within = (p, ms, what) => Promise.race([p, new Promise(f => setTimeout(() => f(what + ': no answer in ' + ms / 1000 + ' s'), ms))]).catch(e => what + ': ' + e.message);
  const where = () => within(page.evaluate(() => ({ menu: Menu.debug && (({ screen, titleSub, mode }) => ({ screen, titleSub, mode }))(Menu.debug()), back: MenuIzbor.nazaj.busy(), sheet: !!document.getElementById('menu-host').shadowRoot.querySelector('.izb-sheet'),
    hist: history.length, url: location.href, now: Math.round(performance.now()), beat: window.__beat && { since: Math.round(performance.now() - __beat.last), gaps: __beat.gaps.slice(-12), long: __beat.long.slice(-12), taps: __beat.taps.slice(-8) } })), 5000, 'the page');
  const top = (profile) => {
    if (!profile || !profile.nodes) return profile;
    const byId = new Map(profile.nodes.map(n => [n.id, n])), up = new Map(), incl = new Map();
    for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
    const nm = (n) => (n.callFrame.functionName || '(anon)') + ' ' + n.callFrame.url.split('/').pop() + ':' + (n.callFrame.lineNumber + 1);
    profile.samples.forEach((id, i) => { const d = profile.timeDeltas[i] || 0, seen = new Set(); for (let x = id; x != null; x = up.get(x)) { const k = nm(byId.get(x)); if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + d); } } });
    return [...incl].filter(([k]) => !/^\((root|idle)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => Math.round(v / 1000) + ' ms ' + k);
  };
  await within(cdp.send('Profiler.enable').then(() => cdp.send('Profiler.setSamplingInterval', { interval: 1000 })), 5000, 'profiler');
  const tap = async (sel, k) => {
    const t0 = Date.now(), prof = await within(cdp.send('Profiler.start').then(() => true), 5000, 'profiler');
    try { await page.click(sel); } catch (e) {
      // (each on one line beginning with FAIL: the test runner's quiet mode, as on GitHub, keeps only those and the last 15 lines, tests/run.js)
      console.error(`FAIL diag: round ${k + 1}: ${sel} not done in ${Date.now() - t0} ms ` + JSON.stringify(await where()));
      if (prof === true) console.error('FAIL diag: its scripts since the tap began: ' + [].concat(top(await within(cdp.send('Profiler.stop').then(r => r.profile), 15000, 'profiler'))).join(' | '));
      throw e;
    }
    if (prof === true) await within(cdp.send('Profiler.stop'), 5000, 'profiler');
  };
  const click = (act, k) => tap(`[data-act="${act}"] >> visible=true`, k);
  await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
  const has = await page.evaluate(() => !!window.__zv);
  if (!has) T.check('Web Audio in this browser (skipped: none here)', true, 'no AudioContext');
  else {
    const rounds = [];
    for (let k = 0; k < 3; k++) {
      // (the modes behind NEUPORABNO since 14. 12. 2026; the next tap once the sheet is gone and its step is out of the history: the tap on a
      // mode while the browser's step back, history.go, js/menu-izbor.js NAZAJ, was still on its way: the one change on this path when the
      // test began to stall on GitHub's slow machine, after the tap on a mode)
      await click('nu', k); await tap('.izb-sheet.nu [data-act="modes"]', k);
      await page.waitForFunction(() => { const d = Menu.debug(); return d.screen === 'title' && d.titleSub === 'single' && !document.getElementById('menu-host').shadowRoot.querySelector('.izb-sheet') && !MenuIzbor.nazaj.busy(); }, null, { timeout: 15000 });
      await click('mode:trial', k);
      await click('race-single', k);
      await page.waitForFunction(() => { const r = document.getElementById('menu-host').shadowRoot; return r.querySelector('.intro video') && window.__zv.made > 0; }, null, { timeout: 90000 });
      const during = await page.evaluate(() => window.__zv.on.size);
      await page.waitForTimeout(500);
      await page.click('.intro [data-ix="skip"]');
      await page.waitForFunction(() => window.__game.race && window.__game.race.track.def.id === 'pikes', null, { timeout: 120000 });
      await page.waitForTimeout(900);   // (Skip's fade: half a second)
      rounds.push(await page.evaluate((d) => { const L = window.__zv; return { made: L.made, during: d, on: L.on.size, files: L.els.filter(e => e.getAttribute('src')).length }; }, during));
      await page.evaluate(() => __game.onAction('to-title')); await page.waitForTimeout(500);
    }
    T.check('each intro: its music and rotor on the context while it plays', rounds.every(r => r.during >= 2), JSON.stringify(rounds));
    T.check('after each intro: none of its nodes left on the context, no element holding its file', rounds.every(r => r.on === 0 && r.files === 0), JSON.stringify(rounds));
  }
  T.check('no page errors', !errors.filter(e => !/^request failed: \S+\/assets\//.test(e)).length, errors.join(' | '));
  await ctx.close();
} finally { await browser.close(); await srv.close(); }
T.done();
