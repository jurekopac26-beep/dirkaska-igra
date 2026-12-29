// The race is heard on a phone (popravek 22. 12.: Android, no sound in any race, while the garage and the menu, each with an audio context
// of its own, played). A phone's screen, touch and autoplay rule, real taps only (through CDP without a user gesture lent to the page, which
// Playwright's evaluate lends): from the menu into the race, the context runs, both gains on the way out are open, a signal comes out, and
// nothing was built anew without need. Then the ways the race's sound can die that nothing repaired before: the race's own gain left at 0,
// the main gain left at 0, the context stuck (suspended, every resume refused, as Android does while the audio is taken): heard again by
// itself. Paused, a stuck context is left alone. What is heard is measured at the context's exit, not asked of the game.
//   node tests/browser/zvok-telefon.test.mjs   (GAME_ROOT=<another checkout>: the same on another version)
import { createRequire } from 'node:module';
import { serve, launch, openGame, checker } from './lib.mjs';
const { devices } = createRequire(import.meta.url)('playwright');

const T = checker('the race is heard on a phone');
const srv = await serve();
const browser = await launch(['--autoplay-policy=user-gesture-required']);
const { defaultBrowserType: _, ...phone } = devices['Pixel 7 landscape'];
// every context: its exit measured, its gains in the order they were made (js/sfx.js create: main, commentator's, the race's)
const init = () => {
  const connect = AudioNode.prototype.connect, gain = BaseAudioContext.prototype.createGain, AC = window.AudioContext, all = window.__audio = [];
  window.AudioContext = class extends AC { constructor(o) { super(o); const an = this.createAnalyser(); an.fftSize = 32768; connect.call(an, super.destination); all.push({ c: this, an, g: [] }); } };
  const of = (c) => all.find(r => r.c === c);
  AudioNode.prototype.connect = function (d, ...a) { const r = of(this.context); return connect.call(this, r && d === this.context.destination ? r.an : d, ...a); };
  BaseAudioContext.prototype.createGain = function () { const g = gain.call(this), r = of(this); if (r) r.g.push(g); return g; };
  // the game's sound now: Sfx's own context, whichever it is
  window.__heard = () => {
    const c = window.Sfx && Sfx.audio(), r = c && of(c); if (!r) return { state: 'none', rms: 0, main: 0, race: 0, made: 0 };
    const f = new Float32Array(32768); r.an.getFloatTimeDomainData(f); let s = 0; for (const x of f) s += x * x;
    return { state: c.state, rms: +Math.sqrt(s / f.length).toFixed(4), main: +r.g[0].gain.value.toFixed(2), race: +r.g[2].gain.value.toFixed(2), n: all.indexOf(r) };
  };
};
try {
  // (Chapman's Peak: an open road starts at once; a circuit has the race weekend's sheet before it, a third tap)
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', shadows: 0, camera: 'chase', track: 'chapman', lastTrack: 'chapman', mode: 'race', sound: 1, intro: 0 }, undefined, { menu: true, context: phone, init });
  const cdp = await ctx.newCDPSession(page), wait = (ms) => new Promise(r => setTimeout(r, ms));
  const ev = async (x) => { const r = await cdp.send('Runtime.evaluate', { expression: x, userGesture: false, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const until = async (x, ms) => { for (const t = Date.now(); Date.now() - t < ms; await wait(200)) if (await ev(`!!(${x})`)) return true; return false; };
  const heard = () => ev('__heard()');
  const OK = (h) => h.state === 'running' && h.main > 0.1 && h.race > 0.5 && h.rms > 0.001;
  const sounds = async (ms) => { let h; for (const t = Date.now(); Date.now() - t < ms; await wait(300)) if (OK(h = await heard())) return h; return h; };
  const btn = (act) => `[...document.getElementById('menu-host').shadowRoot.querySelectorAll('[data-act="${act}"]')].find(e => e.offsetParent)`;
  const tap = async (act) => {
    if (!await until(`window.Menu && Menu.ready && document.getElementById('menu-host') && ${btn(act)}`, 60000)) throw new Error('no button ' + act);
    await wait(700);   // (the page's slide in)
    const [x, y] = await ev(`(() => { const r = ${btn(act)}.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await wait(60);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await tap('single'); await tap('race-single');
  T.check('two taps in the menu: in the race', await until(`__game.race && __game.screen === 'none'`, 120000));
  await ev('void (__game.autoDrive = true)');
  const h0 = await sounds(20000);
  T.check('in the race: the context runs, both gains open, a signal at its exit', OK(h0), JSON.stringify(h0));
  const n0 = h0.n; await wait(8000);
  const h1 = await heard();
  T.check('8 s on: still heard, the same context (not built anew without need)', OK(h1) && h1.n === n0, JSON.stringify(h1));

  const cut = (i) => ev(`(() => { const c = Sfx.audio(), g = __audio.find(r => r.c === c).g[${i}].gain; g.cancelScheduledValues(0); g.setValueAtTime(0, c.currentTime); })()`);
  for (const [i, name] of [[2, 'the race\'s own gain'], [0, 'the main gain']]) {
    await cut(i); await wait(300); const h = await sounds(12000);
    T.check(name + ' left at 0: heard again by itself', OK(h) && h.n === n0, JSON.stringify(h));
  }

  const stick = () => ev(`(() => { const c = Sfx.audio(); c.resume = () => Promise.reject(new DOMException('taken', 'InvalidStateError')); AudioContext.prototype.suspend.call(c); })()`);
  await stick(); await until(`Sfx.audio().state !== 'running'`, 5000);
  const h2 = await sounds(25000);
  T.check('the context stuck, every resume refused: heard again from a new one', OK(h2) && h2.n > n0, JSON.stringify(h2));
  T.check('the dead context closed', await until(`__audio[${n0}].c.state === 'closed'`, 5000));
  await wait(4000); const h3 = await heard();
  T.check('4 s on: the new one still heard', OK(h3) && h3.n === h2.n, JSON.stringify(h3));

  await ev('__game.pause()'); await stick(); await wait(6000);
  const h4 = await heard();
  T.check('paused: a stuck context left alone', h4.n === h2.n && h4.state === 'suspended', JSON.stringify(h4));
  await ev('__game.resume()');
  const h5 = await sounds(25000);
  T.check('the race on again: heard', OK(h5), JSON.stringify(h5));
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
