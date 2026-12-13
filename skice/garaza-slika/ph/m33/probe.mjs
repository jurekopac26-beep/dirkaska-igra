// Ogled prizora: seznam predmetov na vrhu omare in ob njej (za obnovo __scout).   node ph/m33/probe.mjs
import { openPh, W } from '../open_km.mjs';
const q = { proga: 'Jezero', pcm: -0.5, ttd: 1.4, cl: 'arc', c4: 1, dm: 'a', rr: 4.1, rs: 1.1, pcz: 1, zp: 1, zh: 6, zk: 0.8, zg: 1.3, zn: 0.132, zm: 0.055, zi: 0.14 };
const url = 'file://' + W + '/game_k28/garaza.html?' + Object.entries(q).map(([k, v]) => k + '=' + v).join('&');
const t0 = Date.now();
const { br, pg } = await openPh({ dsf: 1, url, scout: false });
pg.on('console', (m) => { if (m.type() === 'error') console.log('[page error]', m.text().slice(0, 200)); });
console.log('ready after', ((Date.now() - t0) / 1000).toFixed(1), 's');
const out = await pg.evaluate(() => {
  const T = THREE, sc = Garage3D.scene, res = { n: sc.children.length, list: [], time: null, gl: null };
  const gl = Garage3D.renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info');
  res.gl = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'n/a';
  res.webgl2 = Garage3D.renderer.capabilities.isWebGL2; res.post = Garage3D._dbg.post.on; res.dpr = devicePixelRatio;
  sc.updateMatrixWorld(true);
  sc.children.forEach((c, i) => {
    const b = new T.Box3().setFromObject(c); const e = { i, t: c.type, n: c.name || '', ro: c.renderOrder, v: c.visible ? 1 : 0, k: c.children.length };
    if (c.geometry && c.geometry.attributes.position) e.vc = c.geometry.attributes.position.count;
    if (c.material && c.material.uniforms) e.u = Object.keys(c.material.uniforms).join(',').slice(0, 60);
    if (c.material && c.material.map) e.map = 1;
    if (isFinite(b.min.x)) e.box = [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map(x => +x.toFixed(2));
    res.list.push(e);
  });
  sc.traverse(x => { if (x.isPoints && x.material.uniforms && x.material.uniforms.uT) res.time = x.material.uniforms.uT.value; });
  res.cur = Garage3D.cur ? { smokeT: Garage3D.cur.smokeT, shake: Garage3D.cur.shake, id: Garage3D.cur.spec && Garage3D.cur.spec.id } : null;
  res.idle = Garage3D.idle; res.shifted = Garage3D.shifted;
  return res;
});
console.log(JSON.stringify({ n: out.n, time: out.time, gl: out.gl, webgl2: out.webgl2, post: out.post, cur: out.cur, idle: out.idle, shifted: out.shifted }));
for (const e of out.list) console.log(JSON.stringify(e));
await br.close();
