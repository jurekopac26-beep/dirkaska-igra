// Slike šip prometnih vozil (K213): kamera za avtom, cel avto in avto po 1, 2 in vseh večjih trkih (Core.PANE).
//   node tools/trki/sipe-promet-slike.mjs id,id,… --out mapa
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';
const args = process.argv.slice(2), oi = args.indexOf('--out'), OUT = path.resolve(oi >= 0 ? args.splice(oi, 2)[1] : 'test-results/sipe-slike');
const ids = args[0].split(','), files = fs.readdirSync(path.join(GAME, 'js', 'promet')).filter(f => f.endsWith('.js'));
fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(GAME), browser = await launch();
try {
  for (const id of ids) { try {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry', carDet: 'high' }, { width: 960, height: 540 }, { seed: 7 });
    await page.evaluate(async ({ files, id }) => { for (const f of files) await new Promise(ok => { const sc = document.createElement('script'); sc.src = 'js/promet/' + f; sc.async = false; sc.onload = sc.onerror = ok; document.head.appendChild(sc); }); Core.prometAdd(); if (Render.prometBodies) Render.prometBodies();
      const M = Core.PROMET.find(m => m.id === id) || Core.MODELS.find(m => m.id === id); if (Core.MODELS.indexOf(M) < 0) Core.MODELS.push(M); const g = window.__game; g.S.car = Core.MODELS.indexOf(M); g.S.camera = 'chase'; }, { files, id });
    await startTrack(page, 'jezero');
    const res = await page.evaluate(async () => {
      const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), R = g.race, P = R.player, M = P.m, hl = M.len / 2, hw = M.wid / 2, W = 1920;
      g.pause(); for (let k = 0; k < 12 && (R.state !== 'racing' || R.time < 5); k++) { g.sim(1, true); await raf(); }
      for (let k = 0; k < 8; k++) { g.resume(); await raf(); g.pause(); }
      const still = (sec) => { for (let i = 0; i < sec * 120; i++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); } };
      const settle = (n) => { for (let k = 0; k < n; k++) { still(1 / 60); Render.frame(1 / 60, 1, P, 'chase', {}); } };
      const hide = () => { for (const c of R.cars) if (c !== P) { const v = Render.viewOf(c); if (v) v.grp.visible = false; } };
      const inset = () => { hide(); const c = Render.snapshot(P, 'chase', W);
        const p = new THREE.Vector3(P.x, (P.y || 0) + 0.7, P.z).project(Render.camera), cx = (p.x * 0.5 + 0.5) * c.width, cy = (0.5 - p.y * 0.5) * c.height, w = c.width * 0.2, h = w * 9 / 16;
        const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0);
        x.drawImage(c, cx - w / 2, cy - h / 2, w, h, c.width - w * 2.4 - 10, 10, w * 2.4, h * 2.4); x.strokeStyle = '#ffd640'; x.lineWidth = 3; x.strokeRect(c.width - w * 2.4 - 10, 10, w * 2.4, h * 2.4);
        return o; };
      const at = (f, r, y) => { const ch = Math.cos(P.h), sh = Math.sin(P.h); return [P.x + ch * f - sh * r, (P.y || 0) + y, P.z + sh * f + ch * r]; };
      const near = () => { hide(); const cp = at(-hl - 3.4, -hw - 2.3, 2.1), ct = at(0, 0, 0.8); Render.setShot({ px: cp[0], py: cp[1], pz: cp[2], tx: ct[0], ty: ct[1], tz: ct[2], fov: 36, fogD: 90, near: 0.2 }); const c = Render.snapshot(P, 'chase', 1280), o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); Render.setShot(null); return o; };   // (za avtom, levo zadaj, od blizu)
      const T0 = performance.now(); P.vx = 0; P.vz = 0; P.w = 0; still(0.5); R.repairCar(P); settle(30);
      const PL = Core.panesOf(M), nOut = () => P.pane.out.reduce((s, v) => s + (v ? 1 : 0), 0), names = () => PL.filter((q, i) => P.pane.out[i]).map(q => q.id).join(' ') || 'nobena';
      const big = (u, w) => Core.applyDamage(P, (Core.PANE.big + 0.2) / Core.hitsOf(M) / (M.dmgK || 1), u * hl, w * hw);
      const out = [], take = (label) => { settle(24); out.push({ label: label + ' · razbite: ' + names() + ' (' + nOut() + '/' + PL.length + ') · poškodbe ' + Math.round(P.dmg * 100) + ' %', c: inset(), d: near() }); };
      take('cel');
      big(-1, 0); take('1 večji trk (zadaj)');
      const sl = PL.filter(q => q.lz < 0).sort((a, b) => a.lx - b.lx)[0]; big(sl ? sl.lx : -0.5, -1); take('2 večja trka (zadaj, levo zadaj)');
      let n = 2; const seq = [[-0.2, 1], [0.1, -1], [1, 0], [0.1, 1], [-0.6, 1], [-0.6, -1]]; while (nOut() < PL.length && n < 12) { const s = seq[(n - 2) % seq.length]; big(s[0], s[1]); n++; }
      take(n + ' večjih trkov: vse šipe');
      const tw = 640, th = 360, c = document.createElement('canvas'); c.width = tw * 2; c.height = 4 * (th + 26); const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
      out.forEach((o, i) => { const X = 0, Y = i * (th + 26); x.drawImage(o.c, X, Y + 26, tw, th); x.drawImage(o.d, tw, Y + 26, tw, th); x.fillStyle = '#e8eef4'; x.font = 'bold 13px sans-serif'; x.fillText(M.name + ' · ' + o.label, X + 6, Y + 19); });
      return { ms: Math.round(performance.now() - T0), sheet: c.toDataURL('image/webp', 0.72), labels: out.map(o => o.label), n, all: nOut() === PL.length, dmg: P.dmg, wheel: ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'].some(w => P.lost[w]) };
    });
    fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(res.sheet.split(',')[1], 'base64'));
    console.log(id, res.ms + ' ms', res.labels.join(' | '), res.all ? '' : 'NISO VSE', res.wheel ? 'KOLO' : '', errors.length ? 'NAPAKE: ' + errors.slice(0, 2).join(' ; ') : '');
    await page.close();
  } catch (e) { console.log(id, 'NI SLIKE: ' + String(e && e.message).split('\n')[0]); for (const c of browser.contexts()) for (const p of c.pages()) await p.close().catch(() => { }); } }
} finally { await browser.close(); srv.close(); }
