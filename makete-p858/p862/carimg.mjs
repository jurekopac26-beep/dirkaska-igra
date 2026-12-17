// v19t: 3D slike avtov izbirnika (node evimg.mjs <id> ...) (pravi model igre, Render.garageCar) v 7 barvah makete -> raw/ev-<j>.png (prosojno ozadje)
import { serve, launch, openGame } from '/tmp/claude-0/s/644076555207/scratchpad/gm/tests/browser/lib.mjs';
import fs from 'node:fs';
const srv = await serve('/tmp/claude-0/s/644076555207/scratchpad/gm'); const b = await launch();
const { page } = await openGame(b, srv.base + '/', {}, { width: 900, height: 560 });
const PC = ['#e8282c','#f2f4f7','#1f6ee0','#f4c81a','#2fbf4a','#f58a12','#9b3fd6'];
const IDS = process.argv.slice(2);
const out = await page.evaluate(([PC, IDS]) => { const R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(900, 560); R.setClearColor(0, 0);

  const res = [];
  for (const id of IDS) { const M = Core.MODELS.find(m => m.id === id); for (const c of PC) { const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xdfe9ff, 0x303848, 0.75)); const k = new THREE.DirectionalLight(0xfff2dd, 0.9); k.position.set(-6, 10, 7); sc.add(k); const r = new THREE.DirectionalLight(0x7fb8ff, 0.55); r.position.set(6, 4, -8); sc.add(r);
    const v = Render.garageCar(M, parseInt(c.slice(1), 16), 0, false); v.grp.position.set(0, 0, 0); v.grp.rotation.set(0, Math.PI + 0.75, 0); v.grp.traverse(o => { if (o.isMesh && o.material && o.material.map && o.material.transparent) o.visible = false; }); sc.add(v.grp); v.grp.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(v.grp), ce = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(22, 900 / 560, 0.3, 200); const d = Math.max(sz.x, sz.z) * 3.2; cam.position.set(ce.x, ce.y + d * 0.3, ce.z + d); cam.lookAt(ce);
    try { Render.garageLight && Render.garageLight(new THREE.Vector3(-6, 10, 7).normalize(), 0xfff2dd, 0.55, 0xffffff) } catch (e) {}
    R.render(sc, cam); res.push([id + '-' + PC.indexOf(c), R.domElement.toDataURL('image/png')]); } }
  return res; }, [PC, IDS]);
fs.mkdirSync('raw', { recursive: true }); out.forEach(([n, u]) => fs.writeFileSync(`raw/${n}.png`, Buffer.from(u.split(',')[1], 'base64')));
console.log('ok', out.length); await b.close(); srv.close && srv.close(); process.exit(0);
