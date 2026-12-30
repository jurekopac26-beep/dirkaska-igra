// The menus without building every track (docs/meni-prog.md): the old track list, the cups and the new menu's facts of a track read their
// numbers from MENU.mere (tests/menu-lens.test.js holds them to the game's tracks); the cards' little maps are drawn from an outline.
//   1. the list and the cups build no track but the one the game has loaded; the cards in sight get their little map, the far ones wait
//      until the list is scrolled to them; a click on a card keeps the maps in sight (drawn in the same frame, no blank card)
//   2. the outline of every track is Core.Track's to the bit (the centre line, the normals, the start, the checkpoints, the finish)
//   3. the cards' text is the same as with every track built
//   node tests/browser/meni-prog.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('meni-prog');
const srv = await serve(), browser = await launch();
try {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { sound: 0 }, { width: 900, height: 412 });
  await page.evaluate(() => {
    window.blank = (el) => { const cv = el.querySelector('canvas'), a = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < a.length; i += 4) if (a[i]) return false; return true; };
    window.inSight = (el) => { const L = document.getElementById('track-list').getBoundingClientRect(), r = el.getBoundingClientRect(); return r.right > L.left && r.left < L.right && r.bottom > L.top && r.top < L.bottom; };
    window.cards = () => [...document.querySelectorAll('#track-list .track-card')];
  });
  const start = await page.evaluate(() => __game.built());
  const drawn = () => page.waitForFunction(() => { const v = cards().filter(inSight); return v.length > 0 && v.every(el => !blank(el)); }, null, { timeout: 20000 }).then(() => true, () => false);
  await page.evaluate(() => __game.onAction('to-track'));
  const seen = await drawn();
  const a = await page.evaluate(() => ({ n: cards().length, sight: cards().filter(inSight).length, far: cards().slice(-10).filter(blank).length, built: __game.built() }));
  T.check('the track list: every card in sight has its little map, no track built for it', seen && a.n > 100 && a.sight > 0 && a.built.join() === start.join(), JSON.stringify({ ...a, start }));
  T.check('the cards at the end of the list wait for theirs until they are scrolled to', a.far === 10, String(a.far));
  await page.evaluate(() => { cards().pop().scrollIntoView(); });
  T.check('scrolled to the end: the cards there have their maps', await drawn() && await page.evaluate(() => !blank(cards().pop())), '');
  // a click builds the list anew: the maps in sight are back in the next frame
  const kl = await page.evaluate(async () => {
    const el = cards().filter(inSight).pop(), id = el.dataset.track; el.click();
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
    const v = cards().filter(inSight); return { id, sel: __game.S.track, sight: v.length, blank: v.filter(blank).map(e => e.dataset.track) };
  });
  T.check('a click on a card: chosen, no card in sight blank in the next frame', kl.sel === kl.id && kl.sight > 0 && !kl.blank.length, JSON.stringify(kl));
  await page.evaluate(() => __game.onAction('to-champ'));
  const c = await page.evaluate(() => ({ txt: [...document.querySelectorAll('#ch-body .ch-card .tmeta')].map(e => e.textContent), built: __game.built() }));
  T.check('the cups: their lengths without a track built', c.txt.length > 0 && c.txt.every(t => /[1-9]\d* km/.test(t)) && c.built.join() === start.join(), JSON.stringify(c));

  // 2. (in the page: the browser's own arithmetic)
  const bad = await page.evaluate((start) => {
    const out = [], same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    for (const d of Core.TRACKS) {
      if (start.includes(d.id)) continue;
      const O = __game.outlineOf(d.id), R = new Core.Track(d), M = __game.mereOf(d.id);
      for (const k of ['N', 'ds', 'len', 'open', 'startIdx', 'finishIdx']) if (!Object.is(O[k], R[k])) out.push(d.id + ' ' + k);
      for (const k of ['px', 'pz', 'nx', 'nz', 'cpS']) if (!same(O[k], R[k])) out.push(d.id + ' ' + k);
      if (O.cross.map(c => Math.round(c.up)).join() !== R.cross.map(c => Math.round(c.up)).join()) out.push(d.id + ' cross');
      if (O.cpS.some(s => O.idx(s) !== R.idx(s))) out.push(d.id + ' idx');
      if (M.corners !== R.corners.length || M.cps !== R.cpS.length || Math.abs(M.len - R.len) > 0.01 || Math.abs(M.raceLen - R.raceLen) > 0.01) out.push(d.id + ' mere');
    }
    return { n: Core.TRACKS.length, out, built: __game.built() };
  }, start);
  T.check(`the outline of every track (${bad.n}) is the game's road to the bit, none built in the game for it`, bad.n > 100 && !bad.out.length && bad.built.join() === start.join(), bad.out.slice(0, 12).join(', '));

  // 3. the same list with the table away: every track built, as before
  const txt = await page.evaluate(() => {
    const read = () => cards().map(e => e.querySelector('.tmeta').textContent), cup = () => [...document.querySelectorAll('#ch-body .tmeta')].map(e => e.textContent);
    __game.onAction('to-track'); const a = read(); __game.onAction('to-champ'); const p = cup();
    MENU.mere = null; __game.onAction('to-track'); const b = read(); __game.onAction('to-champ');
    return { n: a.length, diff: a.map((t, i) => t === b[i] ? null : t + ' | ' + b[i]).filter(Boolean), cups: p.join() === cup().join(), built: __game.built().length };
  });
  T.check('the cards and the cups say the same as with every track built', txt.n > 100 && !txt.diff.length && txt.cups && txt.built > 100, JSON.stringify(txt).slice(0, 400));
  T.check('no page errors', !errors.length, errors.join(' | '));
  await ctx.close();
} finally { await browser.close(); await srv.close(); }
T.done();
