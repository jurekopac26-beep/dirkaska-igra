// Pikes Peak: the built ground beside the road against the height model's (tools/pikes/teren.py), per 200 m of the game's road:
// the mean ground 30 and 60 m left and right of the centreline, metres above the road; "obrnjen" where the real ground rises 60 m out
// and the game's falls, or the other way round (both by 5 m at least), as in the survey of docs/proge/pikes.md.
//   node tools/pikes/teren-igra.mjs <teren.json> [pikes|pikesg] [metres per row, 200]
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), id = process.argv[3] || 'pikes', step = +process.argv[4] || 200;
const { serve, launch, openGame } = await import(path.join(repo, 'tests/browser/lib.mjs'));
const srv = await serve(repo), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 640, height: 360 });
  await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  const rows = await page.evaluate(([D, step]) => {
    const T = window.__game.race.track, gy = World.ext.pikesTla, out = [], nk = D.dist.length;
    const real = (A, f, d) => { const g = f * (D.n - 1), k0 = Math.min(D.n - 2, Math.floor(g)), t = g - k0; let a = 0, da = 0;
      for (let m = 0; m < nk; m++) { const b = A[k0][m] * (1 - t) + A[k0 + 1][m] * t; if (d <= D.dist[m]) return a + (b - a) * (d - da) / (D.dist[m] - da); a = b; da = D.dist[m]; } return a; };
    for (let s0 = 0; s0 < T.finishS - T.startS; s0 += step) {
      const acc = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; let n = 0;
      for (let s = s0; s < Math.min(s0 + step, T.finishS - T.startS); s += 4) { const i = T.idx(T.startS + s), f = s / (T.finishS - T.startS); n++;
        [[-1, 30], [-1, 60], [1, 30], [1, 60]].forEach(([sg, d], q) => { acc[q] += gy(T.px[i] + T.nx[i] * sg * d, T.pz[i] + T.nz[i] * sg * d) - T.hy[i]; acc[4 + q] += real(sg < 0 ? D.L : D.R, f, d); });
        // another leg of the game's own road within 130 m on that side (more than 150 m of road away): its height is the ground there, whatever the model says
        for (let j = 0; j < T.N; j += 4) { if (Math.abs(j - i) * T.ds < 150) continue; const dx = T.px[j] - T.px[i], dz = T.pz[j] - T.pz[i], lat = dx * T.nx[i] + dz * T.nz[i], al = dx * T.tx[i] + dz * T.tz[i];
          if (Math.abs(al) < 30 && Math.abs(lat) < 130) { acc[lat < 0 ? 8 : 9]++; } } }
      out.push([s0].concat(acc.slice(0, 8).map(v => Math.round(v / n)), acc[8] > n ? 1 : 0, acc[9] > n ? 1 : 0));
    }
    return out;
  }, [D, step]);
  let flip = 0, leg = 0, err = 0;
  for (const r of rows) { const fl = (g, w) => (w >= 5 && g <= -5) || (w <= -5 && g >= 5), a = fl(r[2], r[6]), b = fl(r[4], r[8]); flip += a + b; leg += (a && r[9]) + (b && r[10]); err += Math.abs(r[2] - r[6]) + Math.abs(r[4] - r[8]);
    console.log(`${String(r[0]).padStart(4)}  igra L ${r[1]}/${r[2]}  D ${r[3]}/${r[4]}   model L ${r[5]}/${r[6]}  D ${r[7]}/${r[8]}${a ? '  LEVO OBRNJEN' + (r[9] ? ' (krak)' : '') : ''}${b ? '  DESNO OBRNJEN' + (r[10] ? ' (krak)' : '') : ''}`); }
  console.log(`obrnjenih strani ${flip} od ${rows.length * 2}, od tega ${leg} ob sosednjem kraku ceste; srednja razlika pri 60 m ${(err / rows.length / 2).toFixed(1)} m`);
  if (errors.length) console.log('errors', errors.slice(0, 3));
} finally { await browser.close(); await srv.close(); }
