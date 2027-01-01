// The snow patches on the road (P8, card 83; js/sneg-krpe.js, Core.snkrpPlan): in a race in the snow the road of a patch is white, the cars'
// tracks are pressed into it and stay until the end of the race; a new race starts on fresh snow; a race in the rain or the sun has none.
//   node tests/browser/sneg-krpe.test.mjs          (SLIKE=<folder>: the pictures too)
// @run 60 s
// @run with ^js\/(render|sneg-krpe)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';
import { writeFileSync } from 'node:fs';

const T = checker('zasnežene krpe na cesti in sledi v njih'), SL = process.env.SLIKE, IDS = (process.env.PROGE || 'sosnova').split(',');
const srv = await serve(), browser = await launch(), W = SL ? 1280 : 480, H = SL ? 720 : 270;
const save = async (name, url) => { if (SL && url) writeFileSync(`${SL}/${name}.jpg`, Buffer.from(url.split(',')[1], 'base64')); };
// the car put at a patch (m before its first full row), the frame's road seen from behind it
const look = (page, W) => page.evaluate((W) => {
  const g = __game, r = g.race, t = r.track, P = r.player, S = r.snp || Core.snkrpPlan(t); g.pause();
  const run = S.runs.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a), i = Math.round(run[0] + (run[1] - run[0]) * 0.3);
  P.place(t.px[i], t.pz[i], t.hd[i]); if (t.hasElev) P.y = P.py = t.hy[i]; P.q = t.query(P.x, P.z, i, P.q); Render.resetCam();
  for (let n = 0; n < 3; n++) Render.frame(1 / 60, 1, P, 'chase', {});
  const s = Render.snapshot(P, 'chase', W), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = s.width; c.height = s.height; x.drawImage(s, 0, 0);
  // the road just ahead of the car: the strip above its roof, in the middle of the picture
  const d = x.getImageData(c.width * 0.44, c.height * 0.44, c.width * 0.12, c.height * 0.05).data; let m = 0; for (let q = 0; q < d.length; q += 4) m += (d[q] + d[q + 1] + d[q + 2]) / 3;
  const I = window.SnegKrpe && SnegKrpe.info;
  return { lum: +(m / (d.length / 4)).toFixed(1), on: !!r.snp, info: I ? { pieces: I.pieces, marks: I.marks, visible: I.visible } : null, calls: Render.info ? Render.info.calls : 0, i, url: c.toDataURL('image/jpeg', 0.9) };
}, W);
// the car drives through the longest patch, every frame drawn; what is left in the pictures
const drive = (page, off) => page.evaluate((off) => {
  const g = __game, r = g.race, t = r.track, P = r.player, run = r.snp.runs.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a);
  const dark = () => { let n = 0; for (const p of SnegKrpe.info.P) for (let q = 0; q < p.px.length; q += 4) if (p.px[q] < 200) n++; return n; };
  const before = dark();
  for (let s = run[0] * t.ds - 6; s < run[1] * t.ds; s += 0.6) { const f = s / t.ds, i = Math.floor(f), u = f - i, L = (a) => a[i] + (a[i + 1] - a[i]) * u, d = off + 0.5 * Math.sin(s / 17);
    P.place(L(t.px) + L(t.nx) * d, L(t.pz) + L(t.nz) * d, t.hd[i]); P.q = t.query(P.x, P.z, i, P.q); SnegKrpe.step(r, Render.scene); }
  return { before, after: dark(), marks: SnegKrpe.info.marks };
}, off);
const wait = (page, n) => page.evaluate((n) => { const r = __game.race; for (let k = 0; k < n; k++) SnegKrpe.step(r, Render.scene); let m = 0; for (const p of SnegKrpe.info.P) for (let q = 0; q < p.px.length; q += 4) if (p.px[q] < 200) m++; return m; }, n);
const open = async (id, weather, season) => { const o = await openGame(browser, srv.base + '/index.html', { detail: 'low', quality: 'normal', shadows: 1, camera: 'chase', weather, season, tod: 'day', mode: 'tt' }, { width: W, height: H }, { seed: 11 }); await startTrack(o.page, id); return o; };
try {
  for (const id of IDS) {
    const dry = await open(id, 'dry', 'winter'), a = await look(dry.page, W); await save(id + '-zima-brez-padavin', a.url); await dry.page.close();
    const { page, errors } = await open(id, 'rain', 'winter'), b = await look(page, W); await save(id + '-sneg-svez', b.url);
    console.log('  ' + id, JSON.stringify({ dry: { ...a, url: 0 }, snow: { ...b, url: 0 } }));
    T.check(id + ': no patches in a dry winter race', !a.on && !a.info);
    T.check(id + ': the patch is there and white in the snow', b.on && b.info && b.info.visible && b.info.pieces > 0 && b.lum > a.lum + 25, `${a.lum} -> ${b.lum}`);
    const d = await drive(page, 0.4), d2 = await drive(page, -1.1), c = await look(page, W); await save(id + '-sneg-sledi', c.url);
    T.check(id + ': the wheels leave tracks', d.after > d.before + 500 && d2.after > d.after, `${d.before} -> ${d.after} -> ${d2.after} dark texels`);
    const w = await wait(page, 20000); T.check(id + ': the tracks stay (20,000 frames later)', w >= d2.after, String(w));
    const n = await page.evaluate(() => { const r = __game.race; SnegKrpe.attach(r, Render.scene); let m = 0; for (const p of SnegKrpe.info.P) for (let q = 0; q < p.px.length; q += 4) if (p.px[q] < 200) m++; const P = SnegKrpe.info.pieces; SnegKrpe.attach(null, Render.scene); const gone = !SnegKrpe.info && !Render.scene.getObjectByName('sneg-krpe'); SnegKrpe.step(r, Render.scene); return { m, P, gone, late: SnegKrpe.info ? SnegKrpe.info.pieces : 0 }; });
    T.check(id + ': a new race starts on fresh snow, nothing left of the old one', n.m < 50 && n.gone, JSON.stringify(n));
    T.check(id + ': the snow that comes during a winter race brings them too', n.late === n.P, String(n.late));
    T.check(id + ': no page errors', !errors.length && !dry.errors.length, errors.concat(dry.errors).slice(0, 3).join(' | ')); await page.close();
  }
} finally { await browser.close(); await srv.close(); }
T.done();
