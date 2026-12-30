// The race silent while the garage plays (uporabnik, 22. 12.: »zvok v dirki ne dela«, after #1793 and #1865): the pattern Nastavitve · Zvok:
// Izklop gives, kept from an earlier visit; the garage has a switch of its own. The race must say so and turn the sound on with one tap. On a phone's
// screen, real touches only (through CDP, no user gesture lent to the page), what is heard measured at the audio context's exit.
//   node tests/browser/zvok-izklopljen.test.mjs   (GAME_ROOT=<another checkout>: the same on another version)
import { createRequire } from 'node:module';
import { serve, launch, openGame, checker } from './lib.mjs';
const { devices } = createRequire(import.meta.url)('playwright');

const T = checker('the race says that its sound is off, a tap turns it on');
const srv = await serve();
const browser = await launch(['--autoplay-policy=user-gesture-required']);
const { defaultBrowserType: _, ...phone } = devices['Pixel 7 landscape'];
const init = () => {
  const connect = AudioNode.prototype.connect, AC = window.AudioContext, all = [];
  window.AudioContext = class extends AC { constructor(o) { super(o); const an = this.createAnalyser(); an.fftSize = 32768; connect.call(an, super.destination); all.push({ c: this, an }); } };
  AudioNode.prototype.connect = function (d, ...a) { const r = all.find(x => x.c === this.context); return connect.call(this, r && d === this.context.destination ? r.an : d, ...a); };
  window.__heard = () => {
    const c = window.Sfx && Sfx.audio(), r = c && all.find(x => x.c === c); if (!r) return { state: 'none', rms: 0 };
    const f = new Float32Array(32768); r.an.getFloatTimeDomainData(f); let s = 0; for (const x of f) s += x * x;
    return { state: c.state, rms: +Math.sqrt(s / f.length).toFixed(4) };
  };
  // (every text the toast had, as it came)
  window.__toasts = []; document.addEventListener('DOMContentLoaded', () => new MutationObserver(() => __toasts.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true }));
};
const NOTE = /Zvok igre je izklopljen/;

async function race(sound) {
  // (Chapman's Peak: an open road starts at once; a circuit has the race weekend's sheet before it, a third tap)
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', shadows: 0, camera: 'chase', track: 'chapman', lastTrack: 'chapman', mode: 'race', sound, intro: 0 }, undefined, { menu: true, context: phone, init, sndNote: true });
  const cdp = await ctx.newCDPSession(page), wait = (ms) => new Promise(r => setTimeout(r, ms));
  const ev = async (x) => { const r = await cdp.send('Runtime.evaluate', { expression: x, userGesture: false, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const until = async (x, ms) => { for (const t = Date.now(); Date.now() - t < ms; await wait(100)) if (await ev(`!!(${x})`)) return true; return false; };
  const touch = async (el) => {
    const [x, y] = await ev(`(() => { const r = ${el}.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await wait(60);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  for (const act of ['single', 'race-single']) {
    const b = `[...document.getElementById('menu-host').shadowRoot.querySelectorAll('[data-act="${act}"]')].find(e => e.offsetParent)`;
    if (!await until(`window.Menu && Menu.ready && document.getElementById('menu-host') && ${b}`, 60000)) throw new Error('no button ' + act);
    await wait(700); await touch(b);   // (the page's slide in)
  }
  if (!await until(`__game.race && __game.screen === 'none'`, 120000)) throw new Error('no race');
  await ev('void (__game.autoDrive = true)');
  const heard = async (ms) => { let h; for (const t = Date.now(); Date.now() - t < ms; await wait(300)) { h = await ev('__heard()'); if (h.state === 'running' && h.rms > 0.001) return h; } return h; };
  return { ctx, page, errors, ev, until, touch, heard, wait };
}
const up = `(() => { const t = document.getElementById('toast'); return t.classList.contains('show') && !t.classList.contains('wait') && ${NOTE}.test(t.textContent); })()`;

try {
  {
    const g = await race(0);
    T.check('Zvok: Izklop kept from before: the race says its sound is off', await g.until(up, 40000), JSON.stringify(await g.ev('__toasts')));
    const h0 = await g.ev('__heard()');
    T.check('until the tap: silent, the player\'s choice kept', h0.rms < 0.0005 && await g.ev(`JSON.parse(localStorage.getItem('tdgp-settings')).sound === 0`), JSON.stringify(h0));
    if (process.env.SLIKA) await g.page.screenshot({ path: process.env.SLIKA });
    const at = await g.ev(`(() => { const t = document.getElementById('toast'), r = t.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { hit: e && e.id, in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, h: Math.round(r.height), w: Math.round(r.width) }; })()`);
    T.check('the note is in the screen, nothing over it, large enough for a finger', at.hit === 'toast' && at.in && at.h >= 32 && at.w >= 60, JSON.stringify(at));
    await g.touch(`document.getElementById('toast')`);
    const h1 = await g.heard(15000);
    T.check('one tap on it: the race is heard', h1.state === 'running' && h1.rms > 0.001, JSON.stringify(h1));
    T.check('the sound stays on for the next visit, the race goes on', await g.ev(`JSON.parse(localStorage.getItem('tdgp-settings')).sound === 1 && !!__game.race && __game.screen === 'none'`));
    T.check('the toast no longer takes taps', await g.until(`getComputedStyle(document.getElementById('toast')).pointerEvents === 'none'`, 8000));
    T.check('no page errors', g.errors.length === 0, g.errors.slice(0, 3).join(' | '));
    await g.ctx.close();
  }
  {
    const g = await race(1), h = await g.heard(20000);
    await g.wait(4000);
    T.check('Zvok: Vklop: heard, no note', h.state === 'running' && h.rms > 0.001 && !(await g.ev('__toasts')).some(t => NOTE.test(t)), JSON.stringify([h, await g.ev('__toasts')]));
    T.check('no page errors (Vklop)', g.errors.length === 0, g.errors.slice(0, 3).join(' | '));
    await g.ctx.close();
  }
} finally { await browser.close(); srv.close(); }
T.done();
