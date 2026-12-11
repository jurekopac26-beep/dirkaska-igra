// The traffic's vehicles for a look (»zdaj in potem«, CLAUDE.md, Grafika): the endless drive on Bathurst, paused, the game's chase camera
// (zoom 1.2); for each vehicle (the city car, the saloon, the SUV, the van, the coach, the truck) three of it round the player's car, the
// rest of the traffic hidden: one straight ahead seen from behind, one on the right facing the camera, one across the road further on
// (its side). The game's own still (Render.snapshot, no HUD), cut to the vehicles. One picture per vehicle: <out>/<vehicle>-<tag>.webp (1600 x 900).
//   node tools/promet-slike.mjs --tag potem [--out docs/slike/promet] [mestni limuzina terenec kombi avtobus tovornjak]
//   GAME_ROOT=<an older checkout> node tools/promet-slike.mjs --tag zdaj      (the same pictures of another state of the game)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO, serve, launch, openGame } from '../tests/browser/lib.mjs';

const args = process.argv.slice(2), flag = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const tag = flag('--tag', 'potem'), OUT = path.resolve(REPO, flag('--out', 'docs/slike/promet'));
// kind, p (the figures, js/core.js TFK: 5 a truck), the shape of a car (updateRoad: floor(col * 7.3) % 3), the paint's place in its list
const VEH = { mestni: [0, 0, 0, 3, 4.3, 1.8], limuzina: [0, 0, 1, 2, 4.3, 1.8], terenec: [0, 0, 2, 4, 4.3, 1.8], kombi: [1, 1, -1, 5, 5.3, 2.0], avtobus: [2, 2, -1, 0, 11.8, 2.5], tovornjak: [2, 5, -1, 1, 16.5, 2.55] };   // (and its length and width, TFK)
const NPAL = { 0: 16, 1: 7, 2: 3, 5: 8 };   // (RD_CAR, RD_VAN, RD_BUS, RD_TRUCK: their lengths, js/render.js)
const ids = args.length ? args : Object.keys(VEH);
fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=bathurst&nacin=neskoncno', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, difficulty: 1, weather: 'dry' }, { width: 800, height: 450 },
    { menu: true, seed: 11, context: { deviceScaleFactor: 2 } });
  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
  await page.addStyleTag({ content: '#hud, #touch, .touch, #h-msg { display: none !important; }' });
  await page.evaluate(() => { const g = window.__game; g.pause(); for (let i = 0; i < 20 && g.phase !== 'racing'; i++) g.sim(1, true); g.sim(0.5, true); });
  for (const id of ids) {
    const [kind, p, shape, ci, len, wid] = VEH[id];
    const info = await page.evaluate(([kind, p, shape, ci, n, L, W]) => {
      const g = window.__game, r = g.race, tf = r.tf, P = r.player;
      // the colour's number: the shape wanted (a car's) and the paint wanted
      let col = (ci + 0.5) / n;
      if (kind === 0) for (let u = 0.0005; u < 1; u += 0.001) if (Math.floor(u * 7.3) % 3 === shape && Math.min(n - 1, Math.floor(((u * 13.7) % 1) * n)) === ci) { col = u; break; }
      for (const v of tf.veh) v.off = true;
      const three = tf.veh.slice(0, 3), ps = tf._cs(P);
      const ch = Math.cos(P.h), sh = Math.sin(P.h), put = (v, fwd, right, turn) => {
        v.kind = kind; v.p = p; v.col = col; v.st = 0; v.off = false; v.brake = false; v.ind = 0; v.yl = 0; v.len = L; v.wid = W;
        v.s = ps + fwd; v.d = 0; tf._pose(v, 0); v.hid = 0;
        v.x = P.x + ch * fwd - sh * right; v.z = P.z + sh * fwd + ch * right; v.h = P.h + turn; if (Math.abs(turn) > 2) v.dir = -v.dir; };
      put(three[0], L / 2 + 5, 0.3, 0); put(three[1], L / 2 + 3.5, 4.2, Math.PI); put(three[2], L + 14 + (L > 8 ? 6 : 0), 3, Math.PI / 2);
      Render.resetCam(); for (let i = 0; i < 12; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});
      // the game's own still (Render.snapshot: the chase camera, no HUD), cut to the three vehicles and the player's car, 1600 x 900
      const c = Render.snapshot(P, 'chase', 2400), cam = Render.camera, pts = [];
      for (const o of three.concat([P])) for (const [dx, dy] of [[-1, 0], [1, 0], [0, 0], [0, 1]]) {
        const hl = (o.len || 4.4) / 2 + 0.6, q = new THREE.Vector3(o.x + Math.cos(o.h) * hl * dx, (o.y || 0) + (o === P ? 1.2 : 3.6) * dy, o.z + Math.sin(o.h) * hl * dx).project(cam);
        pts.push([(q.x * 0.5 + 0.5) * c.width, (0.5 - q.y * 0.5) * c.height]); }
      let x0 = Math.min(...pts.map(q => q[0])) - 40, x1 = Math.max(...pts.map(q => q[0])) + 40, y0 = Math.min(...pts.map(q => q[1])) - 30, y1 = Math.max(...pts.map(q => q[1])) + 30;
      let w = Math.max(x1 - x0, (y1 - y0) * 16 / 9, 640), h = w * 9 / 16; if (w > c.width) { w = c.width; h = w * 9 / 16; }
      const cx = Math.max(w / 2, Math.min(c.width - w / 2, (x0 + x1) / 2)), cy = Math.max(h / 2, Math.min(c.height - h / 2, (y0 + y1) / 2));
      const out = document.createElement('canvas'); out.width = 1600; out.height = 900; out.getContext('2d').drawImage(c, cx - w / 2, cy - h / 2, w, h, 0, 0, 1600, 900);
      return { drawn: Render.roadInfo().veh, len: L, cut: +(c.width / w).toFixed(2), png: out.toDataURL('image/png') };
    }, [kind, p, shape, ci, NPAL[p], len, wid]);
    const png = path.join(OUT, `${id}-${tag}.png`), webp = path.join(OUT, `${id}-${tag}.webp`);
    fs.writeFileSync(png, Buffer.from(info.png.split(',')[1], 'base64')); delete info.png;
    try { execFileSync('convert', [png, '-quality', '84', webp]); fs.unlinkSync(png); } catch (_) { /* no ImageMagick: the PNG stays */ }
    console.log(id, JSON.stringify(info));
  }
  if (errors.length) console.log('errors on the page:', errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
