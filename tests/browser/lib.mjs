// Shared helpers for the browser tests (Playwright + headless Chromium with software WebGL).
import { chromium, resolvePlaywright } from '../lib/playwright.mjs';   // (repo's node_modules, else NODE_PATH)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { createRequire } from 'node:module';

// the game folder under test: the repo itself, or another copy given in GAME_ROOT (e.g. an older version)
export const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
export const ROOT = process.env.GAME_ROOT ? path.resolve(process.env.GAME_ROOT) : REPO;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };

// a tiny static web server for the repo folder (like GitHub Pages: a folder address serves its index.html). setOffline(true)
// makes every request fail, as if the phone had no internet. setFail(fn) spoils only the requests fn(req) picks: fn returns
// true (the connection drops), an HTTP status such as 503 (the server has a problem) or 'hang' (no answer ever comes)
export function serve(root = ROOT) {
  return new Promise((resolve) => {
    let offline = false, fail = null;
    const hung = new Set();   // (requests left without an answer; they fail as soon as the setting changes)
    const settle = () => { for (const s of hung) s.destroy(); hung.clear(); };
    const server = http.createServer((req, res) => {
      const f = offline || (fail && fail(req));
      if (f === 'hang') { hung.add(req.socket); return; }
      if (typeof f === 'number') { res.writeHead(f); res.end('server problem'); return; }
      if (f) { req.socket.destroy(); return; }
      const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = path.join(root, p.endsWith('/') ? p + 'index.html' : p);
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      // (a video is asked for by ranges: without them the browser cannot seek in it, nor know its length)
      const size = fs.statSync(file).size, type = TYPES[path.extname(file)] || 'application/octet-stream', m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (req.method === 'HEAD') { res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size }); res.end(); return; }   // (a HEAD only needs the headers: a cheap existence check, no body)
      if (m && (m[1] || m[2])) {
        const a = m[1] ? +m[1] : Math.max(0, size - +m[2]), b = m[1] && m[2] ? Math.min(size - 1, +m[2]) : size - 1;
        if (a > b || a >= size) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); res.end(); return; }
        res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': b - a + 1 });
        fs.createReadStream(file, { start: a, end: b }).pipe(res);
        return;
      }
      res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ base: `http://127.0.0.1:${server.address().port}`, close: () => new Promise(r => { server.close(r); server.closeAllConnections(); }), setOffline: (v) => { settle(); offline = !!v; }, setFail: (fn) => { settle(); fail = fn || null; } }));
  });
}

// the Playwright (and so the Chromium) the references were made with: package.json's. Another one (e.g. a global install linked into
// node_modules) builds the worlds a little differently: V8's Math.sin, cos, atan2, exp, pow ... differ in the last bit between Chromium
// versions, and world.test.mjs then finds props and meshes changed though nothing did
export function pwNote() {
  try {
    const want = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf8')).devDependencies.playwright;
    const have = JSON.parse(fs.readFileSync(resolvePlaywright('playwright/package.json'), 'utf8')).version;
    return have === want ? '' : `Playwright ${have} is not the repo's ${want} (package.json; npm ci installs it): the references were made with its Chromium, whose Math differs in the last bit`;
  } catch (_) { return ''; }
}
let noted = false;
// every page's navigation (page.goto, reload) waits up to NAV_MS, as openGame below, not Playwright's own 30 s (12. 12. 2026, Stabilnost CI,
// docs/nestabilni-testi.md 14: 12 of 13 page.goto timeouts in CI from 11. 12. were garaza.html at 30 s, in denarnica, darktip, denar,
// garaza-dirka, two tests at once on a loaded machine; a page that never loads still fails, after 3 min); an explicit timeout still wins
export const NAV_MS = 180000;
// PROGA: the short circuit the tests race on when the track itself does not matter, chosen in one place, tests/lib/proga.js. In the page
// the same names work as on Node's side (page.evaluate(() => ... PROGA ...)): globals set before the game's scripts
export const { PROGA, DRUGA, RAVNA, SKRITA, progaDef, progaIme, progaRec } = createRequire(import.meta.url)('../lib/proga.js');
const inPage = [([id, two, rec]) => { window.PROGA = id; window.DRUGA = two; window.progaRec = () => rec; }, [PROGA, DRUGA, progaRec()]];
export async function launch(extraArgs = []) {
  if (!noted && (noted = true) && pwNote()) console.log('NOTE ' + pwNote());
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...extraArgs] });
  const newContext = browser.newContext.bind(browser), newPage = browser.newPage.bind(browser);
  browser.newContext = async (o) => { const ctx = await newContext(o); ctx.setDefaultNavigationTimeout(NAV_MS); await ctx.addInitScript(...inPage); return ctx; };
  browser.newPage = async (o) => { const page = await newPage(o); page.context().setDefaultNavigationTimeout(NAV_MS); await page.context().addInitScript(...inPage); return page; };
  return browser;
}

// open the game; settings: an object (merged over sound/commentary off and no qualifying: Start goes straight to the race), a raw JSON
// string, or null (a fresh profile)
// NEW VERSION · TEST 1 from the new menu's title (opts.menu): behind NEUPORABNO since 9. 11. 2026, the first bar of its sheet
export async function tapNewVersion(page) {
  const q = '#menu-host', nv = '.izb-nu [data-act="newver"]';
  await page.evaluate((q) => document.querySelector(q).shadowRoot.querySelector('[data-act="nu"]').click(), q);
  await page.waitForFunction(([q, nv]) => !!document.querySelector(q).shadowRoot.querySelector(nv), [q, nv], { timeout: 30000 });
  await page.evaluate(([q, nv]) => document.querySelector(q).shadowRoot.querySelector(nv).click(), [q, nv]);
}

export async function openGame(browser, address, settings = {}, viewport = { width: 480, height: 270 }, opts = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport, hasTouch: !!opts.touch }, opts.context));   // (opts.touch: a phone's touch screen, the pointer coarse as on a phone; opts.context: more of the context's options)
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  // (net::ERR_ABORTED is the browser's own cancel, no failure of the game or the server: a page reloaded while a script was still on its
  // way, a video read in pieces; a missing file is a 404 answer, not a failed request)
  page.on('requestfailed', r => { const why = (r.failure() || {}).errorText || ''; if (why !== 'net::ERR_ABORTED') errors.push('request failed: ' + r.url() + (why ? ' (' + why + ')' : '')); });
  // (the failures off unless a test asks for them: a cut tyre after a knock would change what the other tests see; the best moment's video
  // after a race too: it would play before the results)
  // (carDet normal: the cars as a phone draws them, whatever the test browser's pointer: Nastavitve · Detajli avtov picks Visoki on a computer;
  // damage Vklop and the old timing tower under the map, as the tests were written for: the game's defaults are Samo videz and the tower at the top;
  // the track PROGA, short and quick to load, where the game's own default is the first real track: a test that names no track races there (with the menu, opts.menu,
  // none is saved: the menu stands on a new player's track, js/game.js firstTrackId);
  // crV 0: the knocks the tests were written for, Nastavitve · Trki: Kot zdaj (the version Simulacija): since 12. 11. 2026 the game's default
  // is Realistično (crV 5), length normal: the laps the tests were written for (the default is Kratka), phys cs: Klasična (the game's default too), which a test asks for itself, as nova.test.mjs does; a fresh profile, settings null, has the game's defaults)
  const raw = settings === null ? null : typeof settings === 'string' ? settings : JSON.stringify(Object.assign({ sound: 0, comm: 0, quali: 0, faults: 0, hlv: 0, carDet: 'normal', damage: 2, tower: 2, track: opts.menu ? undefined : PROGA, crV: 0, dmgDet: 0, length: 'normal', phys: 'cs' }, settings));
  // (tdgp-noadapt: software WebGL is slow, so without it the game would lower the resolution and switch shadows off by itself; tdgp-tips:
  // the hints of the first pit stops all seen, so a test's stop shows only the stop's own toast, as on a phone that has stopped before;
  // opts.tips: none seen, as on a new phone (tests/browser/pits.test.mjs). A new hint's id goes in here too)
  // (tdgp-nostartcam: no camera before the start, the race's chase view and its 1.3 s intro as the tests were written for; opts.startCam: on)
  // (tdgp-nu1: the new menu's one-time move of a hidden track to the first real one done, so a test's hidden track stays the game's track)
  // (tdgp-defaults-v10: the one-time move to Odpadlo kolo Konec dirke done, so a test's wheelOver 0 stays its own; v7: Podrobnosti poškodb's, the same for dmgDet)
  // (tdgp-nosever: no winter by default on the tracks of the north (Sever v snegu, js/game.js seaSync), the one season of the settings on
  // every track as the tests were written for; opts.sever: as the game, tests/browser/sever.test.mjs)
  await page.addInitScript(([raw, adapt, sc, tips, sever]) => { if (!sever) localStorage.setItem('tdgp-nosever', '1'); localStorage.setItem('tdgp-defaults-v2', '1'); localStorage.setItem('tdgp-defaults-v3', '1'); localStorage.setItem('tdgp-defaults-v4', '1'); localStorage.setItem('tdgp-defaults-v5', '1'); localStorage.setItem('tdgp-defaults-v6', '1'); localStorage.setItem('tdgp-defaults-v7', '1'); localStorage.setItem('tdgp-defaults-v8', '1'); localStorage.setItem('tdgp-defaults-v10', '1'); localStorage.setItem('tdgp-nu1', '1'); if (!adapt) localStorage.setItem('tdgp-noadapt', '1'); if (!sc) localStorage.setItem('tdgp-nostartcam', '1'); if (raw !== null) localStorage.setItem('tdgp-settings', raw);
    if (!tips) localStorage.setItem('tdgp-tips', JSON.stringify({ in: 1, box: 1, out: 1 })); }, [raw, !!opts.adaptive, !!opts.startCam, !!opts.tips, !!opts.sever]);
  // (tdgp-zvok-told: the note that the game's sound is off already shown this visit, the tests race with it off; opts.sndNote: not yet)
  if (!opts.sndNote) await page.addInitScript(() => { try { sessionStorage.setItem('tdgp-zvok-told', '1'); } catch (_) { /* no storage */ } });
  // opts.seed: Math.random becomes a seeded generator. (The game still runs in real time, so this alone does not make a
  // run repeatable: a test that needs the same result every time also pauses the game and steps it itself.)
  if (opts.seed) await page.addInitScript((seed) => { let s = seed; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }, opts.seed);
  // (the old title and track screens, which most tests click through: the new menu, js/menu.js, has its own test, menu.test.mjs: opts.menu)
  if (!opts.menu) await page.addInitScript(() => { try { localStorage.setItem('tdgp-menu', 'old'); } catch (_) { /* no storage */ } });
  // (the missions on the tracks about to be deleted are not listed or started (js/missions.js, Core.IZBRIS); their own tests, opened with
  // ?misija=, still drive them while the tracks are here; opts.misijeIgre: as in the game, missions.test.mjs)
  if (!opts.misijeIgre) await page.addInitScript(() => { if (/[?&]misija=/.test(location.search)) document.addEventListener('DOMContentLoaded', () => { if (typeof Missions !== 'undefined') Missions.vse = true; }); });
  if (opts.init) await page.addInitScript(opts.init);   // (a test's own set-up, run before the game's scripts)
  const opening = watchOpening(page, errors);
  await opening.step('the page to load (goto)', () => page.goto(address, { timeout: NAV_MS }));   // (as long as the wait for the game below: Playwright's own 30 s are too short on a slow machine)
  await opening.step('window.__game', () => page.waitForFunction(() => window.__game, null, { timeout: 180000 }));
  opening.stop();
  return { ctx, page, errors };
}

// what an opening waits for, said when it fails (docs/nestabilni-testi.md 20: »Timeout 180000ms exceeded« and an empty log alone do not tell
// a missing file from a failed start or a page busy with its first frame). Kept on Node's side, as a busy page cannot answer: how far the
// load came, the requests still on their way, the errors and the moment the game set window.__game (told by the page's console.debug: the
// first frame after it can hold the page, and with it the wait, for long). From the page itself, when it answers in 10 s: the loading
// screen's message (a start that failed is said there) and whether it draws frames
const GAME_SET = '[openGame] __game set';
function watchOpening(page, errors) {
  const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s', on = [], seen = {}, open = new Map(); let n = 0;
  const listen = (ev, f) => { page.on(ev, f); on.push([ev, f]); };
  listen('domcontentloaded', () => { seen.dom = at(); }); listen('load', () => { seen.load = at(); });
  listen('console', m => { if (m.text() === GAME_SET) seen.game = at(); });
  listen('request', r => { n++; open.set(r, at()); }); listen('requestfinished', r => open.delete(r)); listen('requestfailed', r => open.delete(r));
  // (a setter that becomes an ordinary property with the first value, so the game and the tests see window.__game as without it)
  const ready = page.addInitScript((said) => Object.defineProperty(window, '__game', { configurable: true, enumerable: false, get: () => undefined,
    set: (v) => { Object.defineProperty(window, '__game', { configurable: true, enumerable: true, writable: true, value: v }); console.debug(said); } }), GAME_SET);
  const inPage = () => Promise.race([
    page.evaluate(() => new Promise((res) => {
      const ld = document.getElementById('loading'), msg = document.getElementById('ld-msg'), t = performance.now();
      const st = { readyState: document.readyState, visible: document.visibilityState, game: !!window.__game, loading: ld && msg && !ld.classList.contains('off') ? msg.textContent : '', frame: 'none in 1 s' };
      requestAnimationFrame(() => { st.frame = 'after ' + Math.round(performance.now() - t) + ' ms'; }); setTimeout(() => res(st), 1000);
    })),
    new Promise((res) => setTimeout(() => res('no answer in 10 s: the page is busy (a long script or the drawing)'), 10000))]).catch((e) => 'cannot be asked: ' + String(e.message || e).split('\n')[0]);
  const stop = () => { for (const [ev, f] of on) page.off(ev, f); };
  const step = async (what, wait) => {
    try { await ready; return await wait(); } catch (e) {
      const when = at(), left = [...open].map(([r, s]) => r.url() + ' (since ' + s + ')'), state = await inPage(); stop();
      throw new Error(`openGame: waited for ${what}, given up at ${when}: ${String(e.message || e).split('\n')[0]}
  the document: ${seen.dom || 'not parsed'}, load: ${seen.load || 'not yet'}, window.__game set by the game: ${seen.game || 'never'}
  the requests: ${n}, on their way: ${left.length ? left.slice(0, 8).join(', ') + (left.length > 8 ? ' and ' + (left.length - 8) + ' more' : '') : 'none'}
  the page: ${typeof state === 'string' ? state : JSON.stringify(state)}
  the errors: ${errors.length ? errors.slice(0, 8).join(' | ') : 'none'}`, { cause: e });
    }
  };
  return { step, stop };
}

// start a race on a track through the menus (like a player would); resolves once the race runs on that track. mode: a way to drive
// it, tapped on the card's switch (a track with def.modes: 'race', 'tt', 'traffic', 'police'), else the one the settings have
// not started: the error says what the game was doing (the track of the race, the screen, the loading, the page's errors since the click)
export async function startTrack(page, id, mode) {
  const er = [], on = (e) => er.push(String(e && e.message || e).slice(0, 200)); page.on('pageerror', on);
  try { return await startTrackIn(page, id, mode); }
  catch (e) { throw new Error(e.message.split('\n')[0] + (er.length ? ' | page errors: ' + er.slice(0, 3).join(' ; ') : ' | no page errors'), { cause: e }); }
  finally { page.off('pageerror', on); }
}
function startTrackIn(page, id, mode) {
  return page.evaluate(async ([id, mode]) => {
    const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(250);
    const card = document.querySelector(`[data-track="${id}"]`); if (!card) throw new Error('no track card ' + id);
    card.click(); await wait(150);
    if (mode) { const b = document.querySelector(`[data-track="${id}"] [data-set="mode"] [data-v="${mode}"]`); if (!b) throw new Error('no way ' + mode + ' on ' + id); b.click(); await wait(150); }
    g.onAction('start');
    for (let k = 0; k < 1200 && !(g.race && g.race.track.def.id === id); k++) await wait(100);
    if (!(g.race && g.race.track.def.id === id)) {
      const ld = document.getElementById('loading'), msg = document.getElementById('ld-msg'); let set = null; try { set = JSON.parse(localStorage.getItem('tdgp-settings') || '{}').track; } catch (_) { }
      throw new Error('race did not start on ' + id + ' ' + JSON.stringify({ race: g.race && g.race.track.def.id, screen: g.screen, phase: g.phase, chosen: set, loading: !!ld && !ld.classList.contains('off'), msg: msg && msg.textContent, lost: !!(window.Render && Render.renderer && Render.renderer.getContext && Render.renderer.getContext().isContextLost()) }));
    }
    await wait(300);
    return true;
  }, [id, mode]);
}

// PROGE=seoul,spa: only these of the real tracks (GitHub's short round of a pull request that changes only tracks; tests/lib/sim.js)
export const { izbrane, najmanj } = createRequire(import.meta.url)('../lib/sim.js');
// the list of tracks shown in the track menu, without the test tracks (test: true: frozen until they are deleted before Google Play,
// nothing is checked on them: CLAUDE.md »Testne proge«), only those of PROGE when it is given; all: every card of the menu, the test tracks too
export async function trackIds(page, all = false) {
  const ids = await page.evaluate(async (all) => {
    const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms));
    g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(350);
    const test = new Set(Core.TRACKS.filter(d => d.test).map(d => d.id));
    return [...new Set([...document.querySelectorAll('[data-track]')].map(e => e.dataset.track))].filter(id => all || !test.has(id));
  }, all);
  return all ? ids : izbrane(ids);
}

// run the race for `sec` seconds of game time on autopilot, rendering a frame after every simulated second
export function simulate(page, sec) {
  return page.evaluate(async (sec) => {
    const g = window.__game; let nan = false;
    for (let i = 0; i < sec; i++) {
      g.sim(1, true); await new Promise(r => requestAnimationFrame(r));
      for (const c of g.race.cars) if (!Number.isFinite(c.x) || !Number.isFinite(c.z) || !Number.isFinite(c.speed)) nan = true;
    }
    return nan;
  }, sec);
}

// drive the race to the line on autopilot and wait for the results screen. The game paused and stepped here, at most max × 2 s of game
// time; the player's car stuck or the wrong way round for over 3 s is put back on the road after each 2 s, like a player tapping Na progo
// (never in the pit lane, where it would undo the stop): the autopilot has no reverse gear and the race rescues only the rivals, so a knock
// (Trki med avti, Simulacija) can leave the player's car against the barrier for good (in CI: hlvid, lang, pits, shramba). Not over by
// then: the game runs on for the rest of the wait. No results: the error says where the car is
export async function driveToResults(page, { max = 300, timeout = 180000 } = {}) {
  const ph = await page.evaluate((max) => {
    const g = window.__game; g.pause();
    for (let k = 0; k < max && g.phase !== 'done'; k++) { g.sim(2, true); const P = g.race && g.race.player; if (P && !P.inPit && !P.finished && (P.stuckT > 3 || P.wrongT > 3)) g.race.rescue(P); }
    if (g.phase === 'done') return 'done';   // (the results screen is up: a resume would close it)
    g.resume(); const P = g.race && g.race.player;
    return g.phase + (P ? ' ' + JSON.stringify({ t: +g.race.time.toFixed(1), lap: P.lap, s: Math.round(P.q.s), v: +P.speed.toFixed(1), stuck: +(P.stuckT || 0).toFixed(1), wrong: +(P.wrongT || 0).toFixed(1), dmg: +(P.dmg || 0).toFixed(2), inPit: !!P.inPit }) : '');
  }, max);
  try { await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout }); } catch (e) { throw new Error(`no results after the race on autopilot (${ph}): ${e.message}`); }
}

// a small check list that prints OK/FAIL lines and sets the exit code
// (on GitHub a failed check also as an annotation, ::error: the check run's annotations name it, readable where the job's log is not)
const ghErr = (title, msg) => { if (process.env.GITHUB_ACTIONS) console.log(`::error title=${String(title).replace(/[\r\n:,%]/g, ' ')}::${String(msg).slice(0, 900).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`); };
export function checker(title) {
  let bad = 0, n = 0;
  console.log('== ' + title);
  return {
    check(name, ok, detail = '') { n++; if (!ok) { bad++; ghErr(title, `FAIL ${name}${detail ? ' — ' + detail : ''}`); } console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); return ok; },
    done() { console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`); process.exitCode = bad ? 1 : 0; return bad; },
  };
}
