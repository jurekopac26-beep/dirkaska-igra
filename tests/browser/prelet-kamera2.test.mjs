// The menu's camera 2 (the flyover, js/menu.js flyView, flyLabels, flyPreload) on a slow phone (the user's report, 22. 12. 2026: on some
// tracks the flyover stood still): the videos over a slow line, only their heads loaded before the play (as a phone on mobile data does),
// and the first play of each video refused. Each track's flyover must start by itself, from its first frame, with no seek on the way, and the
// neighbours' videos must not be asked for before the shown one plays.
//   node tests/browser/prelet-kamera2.test.mjs
import fs from 'node:fs';
import { Readable } from 'node:stream';
import { menuTest } from './menu-lib.mjs';

// the server's flyovers over one line of 2 Mbit/s with 300 ms to the first byte (this process serves them: lib.mjs serve)
const RATE = 250000, WAIT = 300, read = fs.createReadStream.bind(fs);
let slow = false, free = 0;
const broke = [], cut = new Map();   // (a flyover whose line breaks off for good: file → the bytes sent before it does; the next time it is asked for it comes whole)
fs.createReadStream = (file, o) => {
  const name = String(file).split(/[/\\]/).pop();
  if (cut.has(name)) {
    const n = cut.get(name), src = read(file, Object.assign({ highWaterMark: 16384 }, o)); cut.delete(name); broke.push(name);
    return Readable.from((async function* () { let k = 0; for await (const part of src) { if (k >= n) await new Promise(() => {}); k += part.length; yield part; } })());
  }
  if (!slow || !/fly-[^/\\]*\.webm$/.test(String(file))) return read(file, o);
  const src = read(file, Object.assign({ highWaterMark: 16384 }, o)), from = Date.now() + WAIT;
  return Readable.from((async function* () {
    for await (const part of src) { free = Math.max(free, Date.now(), from) + part.length / RATE * 1000; await new Promise(r => setTimeout(r, Math.max(0, free - Date.now()))); yield part; }
  })());
};

await menuTest('the camera 2 (flyover) on a slow line', async ({ T, open, ready, ev, click, real }) => {
  const { ctx, page, errors } = await open({ track: 'spa' }, { width: 360, height: 780 });
  await ready(page);
  await page.evaluate(() => {
    const V = window.__fly = { refused: 0, seeks: [], early: [] }, P = HTMLMediaElement.prototype, is = (v) => /fly-[^/]*\.webm$/.test(v.getAttribute('src') || '');
    // only the head of a video before it is played, whatever the page asks for
    const pre = Object.getOwnPropertyDescriptor(P, 'preload'), set = Element.prototype.setAttribute, html = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    Object.defineProperty(P, 'preload', { get: pre.get, set() { pre.set.call(this, 'metadata'); } });
    Element.prototype.setAttribute = function (k, v) { return set.call(this, k, k === 'preload' ? 'metadata' : v); };
    Object.defineProperty(Element.prototype, 'innerHTML', { get: html.get, set(h) { html.set.call(this, String(h).replaceAll('preload="auto"', 'preload="metadata"')); } });
    // the first play of each flyover refused
    const play = P.play;
    P.play = function () { if (is(this) && !this.__no) { this.__no = 1; V.refused++; return Promise.reject(new DOMException('refused by the test', 'AbortError')); } return play.call(this); };
    // a seek before a flyover plays (it would start the loading again), and a neighbour's video asked for before the shown one plays
    const time = Object.getOwnPropertyDescriptor(P, 'currentTime');
    Object.defineProperty(P, 'currentTime', { get: time.get, set(s) { if (is(this) && !this.__live && s > 0.05) V.seeks.push(this.getAttribute('src').slice(-20) + ' ' + s.toFixed(2)); time.set.call(this, s); } });
    const src = Object.getOwnPropertyDescriptor(P, 'src');
    Object.defineProperty(P, 'src', { get: src.get, set(u) { const v = document.getElementById('menu-host').shadowRoot.querySelector('#track-stage .dio.fly:not(.away) video'); if (/fly-/.test(u) && !(v && v.__live)) V.early.push(String(u).slice(-20)); src.set.call(this, u); } });
  });
  slow = true;
  await click(page, 'single'); await click(page, 'cam:2');
  const seen = [];
  for (let i = 0; i < 12 && seen.length < 5; i++) {
    if (i) await click(page, 'track:1');
    // (a track without a flyover is passed by; the view that fades out is still there for a moment)
    if (!await ev(page, 'const d = Menu.debug(); return !!root.querySelector(`#track-stage .dio.fly[data-route="${d.list[d.trackIdx]}"]`);')) continue;
    // (45 s: on a loaded machine the slow line and the decoding take longer; a flyover that stands still never gets there)
    const ok = await page.waitForFunction(() => { const v = document.getElementById('menu-host').shadowRoot.querySelector('#track-stage .dio.fly:not(.away) video'); return v && !v.paused && v.currentTime > 0.3; }, null, { timeout: 45000 }).then(() => true, () => false);
    const look = () => ev(page, 'const b = root.querySelector("#track-stage .dio.fly:not(.away)"), v = b && b.querySelector("video"), d = Menu.debug().run; return { ok: arg, id: b && b.dataset.route, t: v && +v.currentTime.toFixed(2), run: +d.t.toFixed(2), paused: v && v.paused };', ok);
    // (the graph's point catches up with the video within 5 s; one that runs apart from it stays apart)
    let s = await look(); for (let k = 0; ok && k < 20 && Math.abs(s.run - s.t) >= 0.5; k++) { await new Promise(r => setTimeout(r, 250)); s = await look(); }
    seen.push(s);
    if (!i) await page.evaluate(() => { window.__fly.seeks.length = 0; });   // (the first one goes on from the map's moment, camera 1 to 2: that seek is right)
  }
  const V = await page.evaluate(() => window.__fly);
  T.check('five tracks one after another: each flyover starts by itself though its first play was refused', V.refused >= 5 && seen.length === 5 && seen.every(s => s.ok && !s.paused), JSON.stringify({ seen, refused: V.refused }));
  T.check('a new track\'s flyover plays from its first frame: no seek into what is not loaded yet', !V.seeks.length, V.seeks.join(', '));
  T.check('the neighbours\' videos are asked for only once the shown one plays', !V.early.length, V.early.join(', '));
  T.check('the run (the graph\'s point) goes with the video', seen.every(s => Math.abs(s.run - s.t) < 0.5), JSON.stringify(seen));
  T.check('no page errors', !real(errors).length, real(errors).join(' | '));
  await ctx.close();
});

// (the user's report, 30. 12. 2026: Zürich's and Llogara's flyovers stood still, the others went)
await menuTest('the camera 2 (flyover) whose line breaks off', async ({ T, open, ready, ev, click, real }) => {
  slow = false;
  const { ctx, page, errors } = await open({ track: 'spa' }, { width: 844, height: 390 });
  await ready(page);
  cut.set('fly-spa.webm', 0);   // (nothing comes at all)
  await click(page, 'single'); await click(page, 'cam:2');
  const goes = () => page.waitForFunction(() => { const v = document.getElementById('menu-host').shadowRoot.querySelector('#track-stage .dio.fly:not(.away) video'); return v && !v.paused && v.currentTime > 0.3; }, null, { timeout: 45000 }).then(() => true, () => false);
  T.check('a flyover that never came is asked for anew and plays', await goes() && broke.includes('fly-spa.webm'), JSON.stringify(broke));
  await ev(page, 'root.querySelector("#track-stage .dio.fly:not(.away) video").pause();');
  await page.waitForTimeout(200);
  T.check('one the browser paused while it played goes on by itself', await goes());
  T.check('no page errors', !real(errors).length, real(errors).join(' | '));
  await ctx.close();
});
