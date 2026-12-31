// Slike šip po pravem dotiku (#2406 K1594, Core.paneHit): nalet od zadaj (oba avta), bočni trk, drgnjenje brez počene šipe. Trk naredi dirka
// sama (Race.step). Levo pred trkom, desno po njem; zgoraj kamera za avtom z izrezom, spodaj od blizu.
// bok-dotik: igralec z nosom rahlo (4 m/s) v bok drugega, bok-igralca: drugi v bok igralca (K1627: zadeta stranska šipa od blizu).
// dotik: 3,3 m/s; mocan: 16 m/s; *-tekmeca: isto med dvema tekmecema (kamera za zadnjim). --cv 6: Realistična (brez: Arkadna).
// --avto id: igralčev avto (brez: kaze, star model brez kabine); --komplet: drugi avto (in tekmec pred kamero) s kabino.
//   node tools/trki/sipe-dotik.mjs [nalet,bok,drgnjenje,dotik,mocan,bok-dotik,bok-igralca,nalet-tekmeca,bok-dotik-tekmeca] [--cv 6] [--avto kolibri --komplet] [--out mapa] [--ime po] [--root pot-do-druge-kopije-igre (slike »prej«)]
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const OUT = path.resolve(REPO, flag('--out') || 'test-results/sipe-dotik'), ime = flag('--ime') || 'po', root = flag('--root'), cv = +flag('--cv') || 0;
const avto = flag('--avto') || 'kaze', kom = args.includes('--komplet');
const SC = (args[0] || 'nalet,bok,drgnjenje').split(',');
const srv = await serve(root ? path.resolve(root) : GAME);
const browser = await launch();
try {
  for (const sc of SC) {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry', carDet: 'high' }, { width: 960, height: 540 }, { seed: 7 });
    await page.evaluate((id) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.camera = 'chase'; }, avto);
    await startTrack(page, 'jezero');
    const res = await page.evaluate(async ([sc0, cv, kom]) => {
      Core.setTest(cv ? { cv } : null); const sc = sc0.replace('-tekmeca', ''), rival = sc !== sc0;
      const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), R = g.race, W = 1920; let P = R.player;
      g.pause(); for (let k = 0; k < 12 && (R.state !== 'racing' || R.time < 5); k++) { g.sim(1, true); await raf(); }
      for (let k = 0; k < 8; k++) { g.resume(); await raf(); g.pause(); }
      if (rival) P = R.cars.find(c => c !== R.player && Core.panesOf(c.m).length >= 6 && (!kom || c.m.kit));
      const O = R.cars.find(c => c !== P && c !== R.player && Core.panesOf(c.m).length === 6 && (!kom || c.m.kit)) || R.cars.find(c => c !== P), T = R.track, N = T.px.length;
      R.cars.forEach((c, i) => { if (c !== P && c !== O) { c.place(T.px[(400 + i * 25) % N], T.pz[(400 + i * 25) % N], 0); c.vx = c.vz = c.w = 0; } });
      // the straightest 60 m of the track
      let i0 = 0, bs = 9; for (let i = 0; i < N - 45; i++) { let s = 0; for (let k = 0; k < 30; k++) s += Math.abs(Core.wrapPi(Math.atan2(T.tz[i + k + 1], T.tx[i + k + 1]) - Math.atan2(T.tz[i + k], T.tx[i + k]))); if (s < bs) { bs = s; i0 = i; } }
      i0 += 12; const h = Math.atan2(T.tz[i0], T.tx[i0]), ch = Math.cos(h), sh = Math.sin(h), X = T.px[i0], Z = T.pz[i0];
      const put = (c, f, r, dh, v) => { R.repairCar(c); c.place(X + ch * f - sh * r, Z + sh * f + ch * r, h + dh); c.vx = v * Math.cos(h + dh); c.vz = v * Math.sin(h + dh); c.w = 0; c.q = T.query(c.x, c.z, -1, c.q); };
      const LP = P.m.len, LO = O.m.len, wd = (P.m.wid + O.m.wid) / 2;
      const S = { nalet: () => { put(O, 0, 0, 0, 0); put(P, -(LP + LO) / 2 - 0.5, 0, 0, 7); }, bok: () => { put(O, 0, 0, Math.PI / 2, 0); put(P, -(LP + O.m.wid) / 2 - 0.5, 0, 0, 7); }, dotik: () => { put(O, 0, 0, 0, 0); put(P, -(LP + LO) / 2 - 0.3, 0, 0, 3.6); }, mocan: () => { put(O, 0, 0, 0, 0); put(P, -(LP + LO) / 2 - 0.5, 0, 0, 16); },
        'bok-dotik': () => { put(O, 0, 0, Math.PI / 2, 0); put(P, -(LP + O.m.wid) / 2 - 0.3, 0, 0, 4); }, 'bok-igralca': () => { put(P, 0, 0, Math.PI / 2, 0); put(O, -(LO + P.m.wid) / 2 - 0.3, 0, 0, 4); },
        drgnjenje: () => { put(O, 0, 0, 0, 12); put(P, -0.4, wd + 0.1, 0, 12); P.vx += 1.5 * sh; P.vz -= 1.5 * ch; } }[sc];
      const frame = (n) => { for (let k = 0; k < n; k++) Render.frame(1 / 60, 1, P, 'chase', {}); };
      let imp = 0; const drive = (sec, stop) => { for (let i = 0; i < sec * 120; i++) { for (const c of R.cars) { c.inThr = 0; c.inBrk = stop ? 1 : 0; c.inSteer = 0; if (stop || (c !== P && c !== O)) { c.vx = c.vz = c.w = 0; } }
        P.hitCar = 0; R.step(1 / 120); imp = Math.max(imp, P.hitCar || 0); if (i % 2) Render.frame(1 / 60, 1, P, 'chase', {}); } };
      const crop = () => { const c = Render.snapshot(P, 'chase', W), p = new THREE.Vector3((P.x + O.x) / 2, (P.y || 0) + 0.8, (P.z + O.z) / 2).project(Render.camera), cx = (p.x * 0.5 + 0.5) * c.width, cy = (0.5 - p.y * 0.5) * c.height, w = c.width * 0.2, hh = w * 9 / 16;
        const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0); x.drawImage(c, cx - w / 2, cy - hh / 2, w, hh, c.width - w * 2.2 - 12, 12, w * 2.2, hh * 2.2); x.strokeStyle = '#ffd640'; x.lineWidth = 4; x.strokeRect(c.width - w * 2.2 - 12, 12, w * 2.2, hh * 2.2); return o; };
      const shot = (f, r, y, tf, tr, fov) => { const at = (a, b, q) => [P.x + ch * a - sh * b, (P.y || 0) + q, P.z + sh * a + ch * b], a = at(f, r, y), b = at(tf, tr, 0.8);
        Render.setShot({ px: a[0], py: a[1], pz: a[2], tx: b[0], ty: b[1], tz: b[2], fov, fogD: 90, near: 0.2 }); const s = Render.snapshot(P, 'chase', W), o = document.createElement('canvas'); o.width = s.width; o.height = s.height; o.getContext('2d').drawImage(s, 0, 0); Render.setShot(null); return o; };
      const D = sc === 'bok-igralca' ? P : O, off = () => (D.x - P.x) * ch + (D.z - P.z) * sh, bokShot = (r, y, fov) => { const f = off(); return shot(f - 3.6, r, y, f - 0.8, 0.1, fov); };   // (the struck car's side, past the nose in it, from its left and its right)
      const close = () => sc.startsWith('bok-') ? [bokShot(-3.0, 1.9, 42), bokShot(3.0, 1.9, 42)] : sc === 'nalet' || sc === 'dotik' || sc === 'mocan' ? [shot(LP * 0.5 + 0.2, -3.2, 2.9, LP * 0.1, 0, 50), shot(LP * 0.35, -3.0, 2.8, LP * 0.85, 0.1, 50)] : sc === 'bok' ? [shot(LP * 0.5 + 0.2, -3.2, 2.9, LP * 0.1, 0, 50), shot(-0.5, -3.4, 2.4, LP * 0.5 + 1, 0, 45)] : [shot(6.5, -wd / 2, 2.6, 0, -wd / 2, 45), shot(-6.5, -wd / 2, 2.6, 0, -wd / 2, 45)];
      const names = (c) => Core.panesOf(c.m).filter((q, i) => c.pane.out[i]).map(q => q.id).join(' ') || 'nobena';
      const col = (t) => ({ t, s: `šipe igralca: ${names(P)} · drugega: ${names(O)} · poškodbe ${Math.round(P.dmg * 100)} / ${Math.round(O.dmg * 100)} %`, im: [crop(), ...close()] });
      S(); frame(90); const a = col('pred trkom'); imp = 0;
      drive(0.35); const v = imp; drive(1.2, true); const b = col(`po trku: ${(v * 3.6).toFixed(0)} km/h razlike`);
      const tw = 960, th = 540, c = document.createElement('canvas'); c.width = 2 * tw; c.height = 3 * th + 60; const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
      [a, b].forEach((q, i) => { q.im.forEach((m, r) => x.drawImage(m, i * tw, 60 + r * th, tw, th)); x.fillStyle = '#e8eef4'; x.font = 'bold 22px sans-serif'; x.fillText(sc0 + ' · ' + (cv ? 'Realistična' : 'Arkadna') + ' · ' + q.t, i * tw + 10, 26); x.font = '18px sans-serif'; x.fillText(q.s, i * tw + 10, 50); });
      return { sheet: c.toDataURL('image/webp', 0.88), l: [a.t, a.s, b.t, b.s], m: [P.m.id, O.m.id] };
    }, [sc, cv, kom]);
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, sc + '-' + ime + '.webp'), Buffer.from(res.sheet.split(',')[1], 'base64'));
    console.log(sc, ime, res.m.join('/'), res.l.join(' | '), errors.length ? 'NAPAKE: ' + errors.slice(0, 3).join(' ; ') : '');
    await page.close();
  }
} finally { await browser.close(); srv.close(); }
