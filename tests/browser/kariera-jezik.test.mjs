// The career's windows (js/menu.js: every place's cards, an event's window, the car picker, the path's hub, the title's capsule) are English
// whatever the language setting (the user, 1. 1. 2027): the same to the letter in the Slovenian and the English game, no Slovenian word in them
// Run: node tests/browser/kariera-jezik.test.mjs   (SHOT=<folder>: pictures of the Slovenian game's windows)
// @run 60 s
import { serve, launch, openGame, checker, NAV_MS } from './lib.mjs';

const T = checker('kariera-jezik');
const srv = await serve();
const browser = await launch();
const MESTA = { circuit: 'kkrog', openroads: 'kcesta', rally: 'kkraj:rally', street: 'kkraj:street', truck: 'kkraj:truck', school: 'kkraj:school', raceweek: 'kkraj:raceweek', dealer: 'kkraj:dealer', airfield: 'kkraj:airfield' };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0 }, { width: 412, height: 915 }, { menu: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: NAV_MS });
  await ready();
  await page.evaluate(() => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 4200, cars: ['levs', 'kaze'], upg: {}, earned: 0, races: 3, wins: 1, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: Array(12).fill(100) } })));
  const press = async (a) => { await page.evaluate((a) => { const rt = document.getElementById('menu-host').shadowRoot, b = document.createElement('button'); b.dataset.act = a; rt.getElementById('mn').appendChild(b); b.click(); b.remove(); }, a); await page.waitForTimeout(300); };
  const html = (q) => page.evaluate((q) => { const k = document.getElementById('menu-host').shadowRoot.querySelector(q); return k ? k.innerHTML : ''; }, q);
  const okna = async (l) => {
    const jezik = async () => { await page.reload(); await ready(); await page.evaluate((l) => { __game.S.lang = l; Lang.set(l); Menu.refresh(); }, l); };
    await jezik();
    const o = { naslov: await html('.t-career') }, slika = async (k) => { if (process.env.SHOT && l === 'sl') await page.screenshot({ path: process.env.SHOT + '/' + k + '.png' }); };
    const prva = await page.evaluate(() => __game.kariera().krog.dogodki.find(e => e.kind !== 'pokal' && e.vrsta !== 'tt').id);
    for (const k in MESTA) { await press(MESTA[k]); o[k] = await html('.sheet'); await slika(k); }
    await press('kkrog'); await press('kkev:k-asia'); o.pokal = await html('.sheet'); await slika('pokal');
    await press('kkgo:' + prva); o.avti = await html('.sheet.kav'); await slika('avti');
    await jezik(); await page.evaluate(() => { window.MenuDolina = undefined; });   // (the hub: the path without the valley, e.g. no WebGL)
    await press('career'); await page.waitForTimeout(400); o.pot = await html('.kp-leg') && await html('#mn'); await slika('pot');
    return [await page.evaluate(() => Lang.cur), o];
  };
  const [l1, sl] = await okna('sl'), [l2, en] = await okna('en'), K = Object.keys(en);
  T.check('every window opened, in both languages', l1 === 'sl' && l2 === 'en' && K.every(k => en[k].length > 20 && sl[k].length > 20), K.map(k => k + ' ' + sl[k].length + '/' + en[k].length).join(' '));
  T.check('the windows the same in the Slovenian and the English game', K.every(k => sl[k] === en[k]),
    K.filter(k => sl[k] !== en[k]).map(k => { let i = 0; while (i < en[k].length && sl[k][i] === en[k][i]) i++; return k + ': ' + sl[k].slice(Math.max(0, i - 40), i + 60) + ' <> ' + en[k].slice(i, i + 60); }).join(' | '));
  const tuje = K.flatMap(k => (sl[k].replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*?(?:aria-label="([^"]*)")?[^>]*>/g, ' $1 ').match(/(?:izberi|nadaljuj|zaklenjen|znova|mešano|sončno|dežuje|dirk[aeio]\b|reli\b|pokal|stopnj|kariera|zvezdic|nazaj|zapri)\S*/gi) || []).map(x => k + ': ' + x));
  T.check('no Slovenian word in them', !tuje.length, tuje.slice(0, 8).join(' | '));
  const vejice = K.flatMap(k => (en[k].replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ').match(/\d+,\d{1,2} km/g) || []).map(x => k + ': ' + x));
  T.check('the kilometres with a decimal point', !vejice.length, vejice.slice(0, 8).join(' | '));
  T.check('no page errors', !errors.filter(e => !/^request failed: \S+\/assets\//.test(e)).length, errors.join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
