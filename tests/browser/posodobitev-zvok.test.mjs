// The game's update on a phone that has it saved (sw.js, the service worker), popravek/zvok-main-3: right after a publish the server can answer
// the new address of a script (its new stamp) with the old file for a moment. The service worker kept that old file under the new stamp for good:
// js/sfx.js from before the sound's repair, so no sound in any race, while the page said it was the newest. Now the contents are compared with the stamp:
// a wrong copy is never kept, and one kept earlier (by the old sw.js) is found and replaced, once the right file has arrived (without internet it stays in use). The page also asks for a newer sw.js at every visit (js/game.js).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO, ROOT, serve, launch, openGame, checker } from './lib.mjs';

const T = checker('an update never keeps an old script under the new stamp'), wait = (ms) => new Promise(r => setTimeout(r, ms));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rra-posodobitev-')), dir = path.join(tmp, 'dirkaska-igra'), sfx = path.join(dir, 'js', 'sfx.js');
const browser = await launch(); let srv = null;
try {
  fs.mkdirSync(dir);
  for (const f of ['index.html', 'manifest.webmanifest', 'sw.js']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  for (const d of ['css', 'js', 'icons', 'fonts', 'assets/flags']) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true });
  // publish: js/sfx.js with a mark of its version, the page stamped as the publish step does; returns the file's new address
  const code = fs.readFileSync(sfx, 'utf8');
  const publish = (n) => {
    fs.writeFileSync(sfx, code + `\nwindow.__sfxV = ${n};\n`);
    const ok = spawnSync(process.execPath, [path.join(REPO, 'tools', 'stamp.js')], { env: { ...process.env, GAME_ROOT: dir } }).status === 0;
    return ok && (fs.readFileSync(path.join(dir, 'index.html'), 'utf8').match(/js\/sfx\.js\?v=[0-9a-f]{8}/) || [])[0];
  };
  const v1 = publish(1);
  srv = await serve(tmp);
  const { page, errors } = await openGame(browser, srv.base + '/dirkaska-igra/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  // the page's saved copy of an address: the version its contents say (0: none)
  const saved = (u) => page.evaluate(async (u) => {
    for (const k of await caches.keys()) { const r = await (await caches.open(k)).match(new URL(u, location.href).href); if (r) return +(/__sfxV = (\d+)/.exec(await r.text()) || [0, -1])[1]; }
    return 0;
  }, u);
  const until = async (u, n) => { let v = null; for (let i = 0; i < 150; i++) { v = await saved(u); if (v === n) break; await wait(200); } return v; };
  const visit = async () => {
    await page.reload({ timeout: 60000 }); await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
    return page.evaluate(() => ({ v: window.__sfxV, src: document.querySelector('script[src*="js/sfx.js"]').getAttribute('src') }));
  };
  T.check('the first visit: version 1 of js/sfx.js runs and is saved', !!v1 && await page.evaluate(() => window.__sfxV) === 1 && await until(v1, 1) === 1, v1);
  // the page saved too (the end of the save), so that the next visits are those of a phone with the whole game kept
  await page.waitForFunction(async () => { for (const k of await caches.keys()) if (await (await caches.open(k)).match(new URL('./', location.href).href)) return true; return false; }, null, { timeout: 60000, polling: 300 });

  // published: the new page, but for a while the old contents at the script's new address
  const v2 = publish(2), now = fs.readFileSync(sfx);
  fs.writeFileSync(sfx, code + '\nwindow.__sfxV = 1;\n');
  let g = await visit(); await wait(4000);
  T.check('right after the publish (the new page, the old file at the new address): the old contents are not kept under the new stamp', g.src === v2 && await saved(v2) === 0, `${g.src}, runs ${g.v}, kept ${await saved(v2)}`);
  fs.writeFileSync(sfx, now);
  g = await visit();
  T.check('the next visit, the server right again: the new js/sfx.js runs', g.src === v2 && g.v === 2, JSON.stringify(g));
  T.check('and is saved', await until(v2, 2) === 2, String(await saved(v2)));

  // a phone whose saved copy is already wrong (kept by the old sw.js, without the check's mark)
  await page.evaluate(async ({ u, text }) => {
    for (const k of await caches.keys()) { const c = await caches.open(k), a = new URL(u, location.href).href; if (await c.match(a)) await c.put(a, new Response(text, { headers: { 'Content-Type': 'text/javascript' } })); }
  }, { u: v2, text: code + '\nwindow.__sfxV = 1;\n' });
  const bad = await saved(v2);
  // the wrong copy is all there is while the network gives no right one: it is used and kept (it was deleted first, and the game was left without the file)
  srv.setOffline(true); g = await visit();
  T.check('a wrong kept copy, without internet: still used, not removed', bad === 1 && g.src === v2 && g.v === 1 && await saved(v2) === 1, `runs ${g.v}, kept ${await saved(v2)}`);
  srv.setOffline(false); srv.setFail((req) => /\/js\/sfx\.js/.test(req.url) && 503); g = await visit();
  T.check('a wrong kept copy, the server without the file (503): still used, not removed', g.v === 1 && await saved(v2) === 1, `runs ${g.v}, kept ${await saved(v2)}`);
  srv.setFail(null); errors.length = 0;   // (the browser's own words about the 503 and the lost connection)
  g = await visit();
  T.check('an old file already kept under the new stamp: found at the next visit, the right one runs', bad === 1 && g.v === 2, `kept ${bad}, runs ${g.v}`);
  T.check('and is saved in its place', await until(v2, 2) === 2, String(await saved(v2)));

  // a newer sw.js published: it is in charge within the same visit (the browser's own check alone left the old one there for several visits)
  fs.appendFileSync(path.join(dir, 'sw.js'), "\nself.addEventListener('message', (e) => { if (e.data === 'v') e.ports[0].postMessage(2); });\n");
  await visit();
  const sw = () => page.evaluate(() => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = (e) => r(e.data); setTimeout(() => r(0), 500); if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('v', [c.port2]); }));
  let n = 0; for (let i = 0; i < 60 && !n; i++) { n = await sw(); if (!n) await wait(200); }
  T.check('a newer sw.js: in charge within the same visit', n === 2, String(n));

  srv.setOffline(true); g = await visit();
  T.check('without internet: the saved game starts, with the new js/sfx.js', g.src === v2 && g.v === 2, JSON.stringify(g));
  T.check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); if (srv) await srv.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
T.done();
