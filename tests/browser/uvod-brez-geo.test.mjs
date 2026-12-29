// The intro after a race on a track that js/geo.js has not (21 tracks have a map in js/intro-data.js and no place in geo.js): Full intro, the
// last race on Bathurst, now Pikes Peak. Before, the globe's start on the last race's map failed (»reading 'lat'«), so neither the globe nor
// the video ever started and the intro stood still until Skip. Now the globe comes from space, as with no last race; after a race on a
// track geo.js has, it still starts on that track's map.
//   node tests/browser/uvod-brez-geo.test.mjs
// @run 140 s
// @run with ^js/(menu|journey|geo|intro-data)\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('the intro after a track without its place in geo.js');
const srv = await serve();
const browser = await launch();
const intro = async (last) => {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { intro: 0, track: 'pikes', mode: 'tt', lastTrack: last }, { width: 412, height: 915 }, { menu: true });
  const click = (sel) => page.click(sel + ' >> visible=true');
  await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
  await click('[data-act="nu"]'); await click('.izb-sheet.nu [data-act="modes"]');
  await page.waitForFunction(() => { const d = Menu.debug(); return d.screen === 'title' && d.titleSub === 'single' && !document.getElementById('menu-host').shadowRoot.querySelector('.izb-sheet') && !MenuIzbor.nazaj.busy(); }, null, { timeout: 15000 });
  await click('[data-act="mode:trial"]'); await click('[data-act="race-single"]');
  await page.waitForFunction(() => document.getElementById('menu-host').shadowRoot.querySelector('.intro video'), null, { timeout: 120000 });
  // (the globe is under way once its journey is there; 20 s without it: it did not start)
  // (what the intro shows is read in the page, in the same step as the journey is seen: on a loaded machine the globe can have handed over
  // to the video by the time a second question from here arrives)
  const look = `(() => { const r = document.getElementById('menu-host').shadowRoot; return { globe: !!r.querySelector('.intro .jglobe'), map: !!r.querySelector('.intro .ixmap'), video: window.__ixDebug && __ixDebug.v.currentTime }; })()`;
  const seen = await page.waitForFunction(`window.__ixDebug && __ixDebug.J && __ixDebug.J.total > 0 && ${look}`, null, { timeout: 20000 }).then((h) => h.jsonValue(), () => null);
  const began = !!seen, st = seen || await page.evaluate(look);
  return { ctx, page, errors, began, st };
};
try {
  {
    const { ctx, page, errors, began, st } = await intro('bathurst');
    T.check('after Bathurst (not in geo.js): the globe starts, from space (no last map)', began && st.globe && !st.map, JSON.stringify({ began, st }));
    // (no Skip: the globe hands over to the video, and the race follows by itself)
    const video = await page.waitForFunction(() => __ixDebug.v.currentTime > 0.3, null, { timeout: 60000 }).then(() => true, () => false);
    T.check('then the helicopter\'s video starts by itself', video, JSON.stringify(await page.evaluate(() => ({ t: __ixDebug.v.currentTime, paused: __ixDebug.v.paused }))));
    const skip = await page.$('.intro [data-ix="skip"]'); if (skip) await skip.click().catch(() => {});   // (gone meanwhile: the intro ended by itself)
    const raced = await page.waitForFunction(() => __game.race && __game.race.track.def.id === 'pikes' && __game.phase === 'racing' && !document.getElementById('menu-host').shadowRoot.querySelector('.intro'), null, { timeout: 120000 }).then(() => true, () => false);
    T.check('Skip: the race on Pikes Peak runs', raced, JSON.stringify(await page.evaluate(() => ({ phase: __game.phase, id: __game.race && __game.race.track.def.id }))));
    T.check('no errors on the way', !errors.length, errors.slice(0, 3).join(' | '));
    // every track with a helicopter flight (so with the globe before its race) has its place: the same failure cannot come from the race's own track
    const none = await page.evaluate(() => Object.keys(INTRO).filter(id => INTRO[id].flight !== false && !GEO.tracks[id]));
    T.check('every track with a flight has its place in geo.js', !none.length, none.join(', '));
    await ctx.close();
  }
  {
    const { ctx, errors, began, st } = await intro('spa');
    T.check('after Spa (in geo.js): the globe still starts on Spa\'s map', began && st.globe && st.map, JSON.stringify({ began, st }));
    T.check('no errors after Spa', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
} finally {
  await browser.close(); await srv.close();
}
T.done();
