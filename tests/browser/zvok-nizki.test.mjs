// The vehicles' engines are low and full (popravek 27. 12.: »zvok kot pravi avti, bolj nizki toni«): the game's own sound rendered offline
// (an OfflineAudioContext in the place of the AudioContext, js/core.js and js/sfx.js alone, no race) for five kinds of vehicle, at idle and
// at full throttle near the top, in every tone of js/sfx.js (TON: A, B, C). Low enough: the spectrum's centre and the share under 500 Hz;
// never clipping: the peak under 0 dBFS; heard on a phone too, whose speaker plays nothing under ~300 Hz: enough left over 350 Hz.
//   node tests/browser/zvok-nizki.test.mjs
// @run 15 s
// @run with ^js/sfx\.js$
import fs from 'node:fs';
import path from 'node:path';
import { launch, checker, ROOT } from './lib.mjs';

const T = checker('the engines are low and never clip');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), LINE = /(const TON = )'([A-Z])'/;
// the model, the revs near the top, its speed there; at full throttle: the centre at most (Hz; before the change 484, 553, 1426, 163, 1382)
// and the share under 500 Hz at least (%; before 57, 47, 1, 97, 0)
const CARS = [
  ['car, 4 cylinders', { id: 'x', cat: 'mali', idle: 900, redline: 7000, sndP: { kind: 'i4', hz: 1, turbo: 0, loud: 1 } }, 6650, 40, 340, 85],
  ['V8', { id: 'muscle', idle: 750, redline: 6500 }, 6175, 40, 440, 80],
  ['formula', { id: 'formula', cat: 'dirkalni', idle: 4200, redline: 12000 }, 11400, 70, 880, 8],
  ['lorry', { id: 'titan', idle: 600, redline: 2800, sndP: { kind: 'diesel', hz: 1, turbo: 0.8, loud: 1.3 } }, 2660, 22, 155, 97],
  ['electric', { id: 'ev', idle: 0, redline: 16000, ev: true }, 9000, 45, 740, 0],
];
const browser = await launch();
try {
  const src = read('js/sfx.js'), ton = LINE.exec(src);
  T.check('one line of js/sfx.js chooses the tone', !!ton && 'ABC'.includes(ton[2]), ton && ton[2]);
  const one = async (ton) => {
    const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.setContent('<html></html>'); await page.addScriptTag({ content: read('js/core.js') });
    const rows = await page.evaluate(async ({ src, CARS }) => {
      const SR = 44100, N = 16384, out = [];
      const render = async (m, rpm, thr, speed) => {
        let ac; const n = SR; window.AudioContext = function () { ac = new OfflineAudioContext(2, n, SR); Object.defineProperty(ac, 'state', { get: () => 'running' }); return ac; };
        (0, eval)(src); const S = window.Sfx; for (const r = S.prepare(); !r.next().done;); S.setRunning(true); S.setEnabled(true);
        const P = { m, rpm, speed, inThr: thr, x: 0, z: 0, vx: 0, vz: 0, ws: [0, 0, 0, 0], latR: 0, spin: 0, shiftT: 0, inBrk: 0, inHand: 0, lost: [], gear: 1, locked: false };
        for (let t = 1 / 30; t < 0.98; t += 1 / 30) ac.suspend(Math.ceil(t * SR / 128) * 128 / SR).then(() => { S.update(null, P, null, 0); ac.resume(); });
        S.update(null, P, null, 0); const b = await ac.startRendering(); return [b.getChannelData(0), b.getChannelData(1)];
      };
      // the power in each bin of the last N samples (Hann window, FFT)
      const power = (d) => { const re = new Float64Array(N), im = new Float64Array(N), o = d.length - N; for (let i = 0; i < N; i++) re[i] = d[o + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
        for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
        for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, a = -Math.PI / h; for (let k = 0; k < h; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < N; i += len) { const q = i + h, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[i] - x; im[q] = im[i] - y; re[i] += x; im[i] += y; } } }
        return Array.from({ length: N / 2 }, (_, i) => re[i] * re[i] + im[i] * im[i]); };
      for (const [name, m, rpm, speed] of CARS) for (const full of [0, 1]) {
        const [L, R] = full ? await render(m, rpm, 1, speed) : await render(m, m.idle, 0, m.ev ? 3 : 0);
        let pk = 0, ss = 0; const d = L.map((x, i) => (x + R[i]) / 2); for (let i = 0; i < L.length; i++) { pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); ss += d[i] * d[i]; }
        const p = power(d); let all = 0, c = 0, low = 0, tel = 0; for (let i = 4; i < p.length; i++) { const f = i * SR / N; all += p[i]; c += p[i] * f; if (f < 500) low += p[i]; if (f > 350) tel += p[i]; }
        const rms = Math.sqrt(ss / d.length); out.push({ name, full, pk, rms, c: c / all, low: 100 * low / all, tel: 10 * Math.log10(tel / all * rms * rms) });
      }
      return out;
    }, { src: src.replace(LINE, `$1'${ton}'`), CARS });
    await page.close(); return { ton, rows, errors };
  };
  for (const { ton, rows, errors } of await Promise.all(['A', 'B', 'C'].map(one))) {
    const say = (r) => `${r.name}${r.full ? '' : ' idle'}: centre ${r.c.toFixed(0)} Hz, ${r.low.toFixed(0)} % under 500 Hz, peak ${(20 * Math.log10(r.pk)).toFixed(1)} dBFS, over 350 Hz ${r.tel.toFixed(0)} dB`;
    console.log(`  tone ${ton}: ${rows.map(say).join('\n          ')}`);
    const full = rows.filter(r => r.full), of = (r) => CARS.find(c => c[0] === r.name);
    T.check(`${ton}: low at full throttle (the centre, the share under 500 Hz)`, rows.length === 10 && full.every(r => r.c <= of(r)[4] && r.low >= of(r)[5]), full.map(say).join('; '));
    T.check(`${ton}: never clipping (the peak under 0 dBFS), always heard`, rows.every(r => Number.isFinite(r.pk) && r.pk < 1 && r.rms > 0.002), rows.map(say).join('; '));
    T.check(`${ton}: a phone's speaker has something to play (over 350 Hz; the electric one stands silent)`, rows.every(r => r.tel > (r.full ? -36 : of(r)[1].ev ? -Infinity : -60)), rows.map(say).join('; '));
    T.check(`${ton}: no errors`, !errors.length, errors.join('; '));
  }
} finally { await browser.close(); }
T.done();
