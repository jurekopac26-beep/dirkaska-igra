// Slike motorjev vozil v garaži (docs/motorji.md), prej in potem, z odprto in zaprto haubo; en ukaz za eno ali več vozil:
//   node tools/motor-slike.mjs <id> [id …] [--mapa mapa] [--samo potem]        (--vsi: vsa vozila v garaži)
// Za vsako vozilo nastane <id>.jpg: levo prej, desno potem; vrste: odprta hauba poševno, od strani (nizko), od zgoraj, zaprta hauba, zaprta z vrisanimi
// deli (kar se tu vidi skozi pločevino, štrli), poleg tega pa še posamezne slike <id>-prej-odprta.jpg, <id>-potem-odprta.jpg …
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..'), arg = process.argv.slice(2);
const opc = (n) => { const i = arg.indexOf('--' + n); return i < 0 ? null : arg.splice(i, 2)[1]; };
const OUT = path.resolve(opc('mapa') || path.join(ROOT, 'test-results', 'motorji')), samo = opc('samo'), vsi = arg.includes('--vsi'); let ids = arg.filter(a => !a.startsWith('--'));
if (!ids.length && !vsi) { console.error('node tools/motor-slike.mjs <id> [id …] [--mapa mapa] [--samo prej|potem]  (ali --vsi)'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(ROOT), browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 640, height: 440 }, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage();
  page.on('pageerror', e => { console.error('NAPAKA na strani: ' + e); process.exitCode = 1; }); page.on('console', m => { if (/garaza-motor/.test(m.text())) { console.error(m.text()); process.exitCode = 1; } });
  await page.addInitScript(() => { localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'free', car: 'lisica', lang: 'sl', sound: false, demo: false, guide: 1, flag: '' })); });
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 300000, polling: 200 });
  const red = await page.evaluate(() => { __garage.hold = true; return __garage.ORDER; });
  if (vsi) ids = red; for (const id of ids) if (!red.includes(id)) { console.error(id + ': ni v garaži (glej js/garaza-motor/seznam.js)'); process.exitCode = 1; }
  for (const id of ids.filter(i => red.includes(i))) {
    const r = await page.evaluate(async ({ id, samo }) => {
      const G = Garage3D, g = __garage, M = Core.MODELS.find(m => m.id === id), W = 1280, H = 880, slike = {}; let opis = '';
      await new Promise(ok => GarazaMotor.nalozi(id, ok));
      const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 60), c0 = g.S.cars[id], cist = Object.fromEntries(Object.keys(c0.cond).map(k => [k, 1]));
      const snap = (b, d, t, r) => { const R = G.renderer, tg = new THREE.Vector3(...t).applyMatrix4(b.matrixWorld), q = b.getWorldQuaternion(new THREE.Quaternion()); cam.position.copy(tg).add(new THREE.Vector3(...d).applyQuaternion(q).normalize().multiplyScalar(r)); cam.lookAt(tg); cam.updateMatrixWorld(true); R.setRenderTarget(null); R.render(G.scene, cam); return R.domElement.toDataURL('image/jpeg', 0.88); };
      for (const kdaj of ['prej', 'potem']) { if (samo && samo !== kdaj) continue;
        GarazaMotor.vklop = kdaj === 'potem';
        G.show({ M, color: g.COLORS[c0.color][0], stripe: true, upg: {}, deli: null, cond: cist, wreck: null, num: 0, skoda: null }); g.advance(0.3);
        const cv = G.cur, b = cv.v.body, geo = b.geometry, U = geo.userData, Q = U.ranges && (U.ranges.hood || U.ranges.cover), A = geo.attributes.position, bb = new THREE.Box3(), v = new THREE.Vector3();
        const sred = () => { const c = new THREE.Vector3(); let n = 0; if (Q) for (let i = Q.o[0]; i < Q.o[1]; i++) { c.add(v.fromBufferAttribute(A, i)); n++; } return n ? c.divideScalar(n) : c.set(M.a || 1.3, 0.7, 0); };
        const c = sred(); if (Q) for (let i = Q.o[0]; i < Q.o[1]; i++) bb.expandByPoint(v.fromBufferAttribute(A, i)); const vel = Q ? Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) : 1.3, t = [c.x, c.y - 0.05, 0], sg0 = Math.sign(c.x) || 1;
        G.openPart('hood'); g.advance(1.6); cv.root.updateMatrixWorld(true);
        const dx = Q ? sred().x - c.x : 0, sg = Math.abs(dx) > 0.05 ? -Math.sign(dx) : sg0;   // (kamera na strani, kjer se hauba odpre)
        slike[kdaj + '-odprta'] = snap(b, sg === sg0 ? [sg, 0.95, 0.75] : [sg * 0.12, 1.15, 1.1], t, vel * 1.2 + 1.5);   // (tečaj na nosu: z boka, sicer kabina zakrije motor)
        slike[kdaj + '-zgoraj'] = snap(b, [sg * 0.62, 1.25, 0.02], t, vel * 1.1 + 1.2);
        slike[kdaj + '-strani'] = snap(b, [sg * 0.7, 0.38, 1], t, vel * 1.2 + 1.7);   // (nizko: pod deli in za masko ne sme biti reže)
        let d = null, kosov = 0; G.scene.traverse(m => { if (!d && (m.userData.bayEl || m.userData.bayDec)) { d = m; while (d.parent && d.parent !== b.parent) d = d.parent; } });
        const kop = d && d.clone(true); if (kop) { const ven = []; kop.traverse(m => { if (m.userData.hull) ven.push(m); else if (m.isMesh) { m.visible = true; kosov++; } }); for (const m of ven) m.parent.remove(m); }
        G.openPart(null); g.advance(1.6); cv.root.updateMatrixWorld(true);
        slike[kdaj + '-zaprta'] = snap(b, [sg0, 0.55, 0.8], t, vel * 1.3 + 2.2);
        if (kop) { b.parent.add(kop); kop.updateMatrixWorld(true); } slike[kdaj + '-vrisano'] = snap(b, [sg0, 0.55, 0.8], t, vel * 1.3 + 2.2); if (kop) b.parent.remove(kop);
        if (kdaj === 'potem') opis = (typeof GarazaMotorji[id] === 'function' ? 'svoj motor' : 'samodejni motor') + ', ' + kosov + ' mrež'; }
      GarazaMotor.vklop = true;
      // zbirna slika
      const vr = [['odprta', 'hauba odprta'], ['strani', 'od strani'], ['zgoraj', 'od zgoraj'], ['zaprta', 'hauba zaprta'], ['vrisano', 'zaprta, deli vrisani']], st = ['prej', 'potem'].filter(k => slike[k + '-odprta']), w = 640, h = 440, K = document.createElement('canvas'); K.width = w * st.length; K.height = h * vr.length; const X = K.getContext('2d'); X.font = '600 22px sans-serif';
      for (let i = 0; i < st.length; i++) for (let j = 0; j < vr.length; j++) { const im = new Image(); im.src = slike[st[i] + '-' + vr[j][0]]; await im.decode(); X.drawImage(im, i * w, j * h, w, h); const nap = st[i].toUpperCase() + ': ' + vr[j][1]; X.fillStyle = 'rgba(10,14,20,.65)'; X.fillRect(i * w, j * h, X.measureText(nap).width + 24, 34); X.fillStyle = '#fff'; X.fillText(nap, i * w + 12, j * h + 25); }
      return { slike, zbir: K.toDataURL('image/jpeg', 0.86), opis };
    }, { id, samo });
    const pisi = (f, u) => fs.writeFileSync(path.join(OUT, f), Buffer.from(u.split(',')[1], 'base64'));
    for (const k in r.slike) pisi(id + '-' + k + '.jpg', r.slike[k]); pisi(id + '.jpg', r.zbir); console.log(id + ': ' + r.opis + ' → ' + path.relative(process.cwd(), path.join(OUT, id + '.jpg')));
  }
} finally { await browser.close(); srv.close(); }
