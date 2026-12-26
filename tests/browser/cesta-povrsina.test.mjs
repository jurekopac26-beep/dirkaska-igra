// The road's surface (js/render-cesta.js, js/world-cesta.js; docs/realizem/cesta-povrsina.md): the grain, the cracks, the default wear of
// the tracks that have no row of their own in World.cesta.PROGE, and the film of water in the rain.
// Izoard (an open road with the wet look of js/world-dez.js): the wear, cracks, patches and the shoulder's edge, the dry grain and the
// puddles (one film of water, not two), as many meshes and vertices as the same world built without the wear; Zandvoort (a circuit without
// that look): the circuit's wear, this file's own film of water and its puddles, which change the picture in the rain and not on a dry day;
// the tile of the wear is one for all the tracks; Katu: the whole gravel road takes the gravel's grain and no asphalt wear, and the layer of
// wheel tracks, stones and potholes with the rain's water in them; Rastro: the concrete takes the concrete's grain and gets wet; the frozen tracks (Jezero,
// Toskana; Sogeri, which has a row in the table) and London are left as they were; in the winter (Katu) no drops' rings in the snowfall and
// no stones or water on the gravel packed with snow; the wear and the grain leave the placing of the points alone, or js/perf-mesta.js would
// draw such a mesh whole, not only the stretch in view; no shader that fails and no page errors.
// @run 60 s
// @run with ^js\/(render|world)-cesta\.js$
// @run with ^js\/world-(dez|rastro)\.js$
// @run with ^js\/render\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('the road\'s surface');
const srv = await serve(), browser = await launch();
const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
// a track's world built for the look alone (no race): what each of its materials took
const build = (id, brez) => page.evaluate(async ([id, brez]) => {
  const C = World.cesta, had = Object.prototype.hasOwnProperty.call(C.PROGE, id), keep = C.PROGE[id];
  if (typeof NaloziPodatke !== 'undefined' && !NaloziPodatke.nalozeno(id)) await NaloziPodatke.nalozi(id);
  if (brez) C.PROGE[id] = null;
  try {
    const t = new Core.Track(Core.TRACKS.find(d => d.id === id)), W = Render.buildWorld(t, 0.8, 0), A = W.asphaltMat;
    window.__t = t;
    const r = { cesta: W.cesta || null, meshes: 0, verts: 0, road: 0, paint: 0, cq: 0, cqLook: 0, both: 0, marks: 0, prod: 0, prodAt: 0, beton: null, raz: null, dirka: null, olje: null, key: null, dez: null }, seen = new Set();
    const U = W.cestaMat && W.cestaMat.userData.ceU;
    if (U) { r.raz = U.uCeX ? U.uCeX.value.x : null; r.dirka = U.uCeA.value.y; r.olje = U.uCeA.value.w; r.atlas = U.uCeR ? U.uCeR.value.uuid : null; }
    W.root.traverse(o => { if (!o.isMesh) return;
      r.meshes++; const P = o.geometry && o.geometry.attributes.position; r.verts += P ? P.count : 0; if (o.geometry && o.geometry.attributes.aCgS) r.prodAt++;
      for (const m of [].concat(o.material)) { if (!m) continue;
        const k = m.customProgramCacheKey ? String(m.customProgramCacheKey()) : '';
        if (m.userData.cesta === 'asfalt') { r.road++; if (!seen.has(m)) { r.key = k; r.dez = !!m.userData.dez; } } else if (m.userData.cesta === 'barva') r.paint++;
        if (seen.has(m)) continue; seen.add(m);
        if (/cq[a-z]*\|/.test(k)) r.cq++;
        if (m.userData.ceProd) { r.prod++; r.prodKey = k; r.prodTex = m.userData.ceProd.uCgM.value.uuid; }
        if (m.userData.cqLook) r.cqLook++;
        if (m.userData.dez && /cqs?\|/.test(k)) r.both++;   // (two films of water on one road)
        if (o.name === 'tyremarks' && m.userData.cqLook) r.marks++;
        if (m.userData.beton) r.beton = { look: !!m.userData.asLook, dez: !!m.userData.dez, key: k };
      } });
    r.phong = !!(A && A.isMeshPhongMaterial); r.mak = !!(A && A.userData.cqLook);
    return r;
  } finally { if (brez) { if (had) C.PROGE[id] = keep; else delete C.PROGE[id]; } }
}, [id, !!brez]);
// changes for diff(): no water standing on the road of the kind k (the puddles' own share; the film of water between them stays), and one
// number of the gravel layer's uniform `u` on every material of the world
const BREZ_LUZ = (k) => `const u = X.K.${k}.uT.value, w = u.w; u.w = 0; return () => { u.w = w; };`;
const PROD = (u, set) => `const S = new Set(); W.root.traverse(o => { for (const m of [].concat(o.material || [])) if (m.userData.ceProd) S.add(m.userData.ceProd.${u}); });
  const A = [...S].map(q => [q, q.value]); for (const q of S) { const v = q.value = q.value.clone(); ${set} } return () => { for (const [q, v] of A) q.value = v; };`;
// two pictures of one frame, the second after a change (code, run in the page), and how many of their pixels differ
const diff = (i0, wet, code, lim = 9) => page.evaluate(([i0, wet, code, lim]) => {
  const t = window.__t, i = Math.floor(t.N * i0), px = t.px[i], pz = t.pz[i], c = Render.camera, y = t.hasElev ? t.hy[i] : 0;
  const size = [480, 270], cv = document.createElement('canvas'); cv.width = size[0]; cv.height = size[1];
  // (a renderer of its own: the game's is not reachable from outside, and there is no race here)
  const gl = window.__gl || (window.__gl = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), preserveDrawingBuffer: true })); gl.setPixelRatio(1); gl.setSize(size[0], size[1], false);
  const cx = cv.getContext('2d', { willReadFrequently: true });
  c.position.set(px - t.tx[i] * 7, y + 2.6, pz - t.tz[i] * 7); c.lookAt(px + t.tx[i] * 14, y + 0.4, pz + t.tz[i] * 14); c.updateMatrixWorld(true);
  const X = Render.ext.cesta, step = () => X.step(wet, wet, 100, new THREE.Color(0.55, 0.6, 0.66), 1, (o) => o.setRGB(0.42, 0.5, 0.6), new THREE.Vector3(0.3, 0.8, 0.5));
  const shot = (set) => { step(); const undo = set && set(Render.world, X); gl.render(Render.scene, c); undo && undo(); cx.drawImage(gl.domElement, 0, 0, size[0], size[1]); return cx.getImageData(0, 0, size[0], size[1]).data; };
  const cmp = (a, b) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > lim) n++; return n; };
  shot(); shot(); const a = shot(), b = shot(), d = shot(new Function('W', 'X', code)), e = shot();   // (the change after the step: the step sets the frame's wetness anew)
  return { same: cmp(a, b), changed: cmp(a, d), back: cmp(a, e), of: size[0] * size[1] };
}, [i0, wet, code, lim]);
// how the programs with the wear and with the grain place their points, from the position to gl_Position, against three.js's own of that kind
const places = () => page.evaluate(() => {
  const A = 'vec3 transformed = vec3( position );', Z = 'gl_Position = projectionMatrix * mvPosition;', gl = window.__gl.getContext(), r = { wear: 0, grain: 0, other: [] };
  const inc = (s) => s.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (m, n) => inc(THREE.ShaderChunk[n]));
  const part = (s) => { const a = s.indexOf(A), z = s.indexOf(Z); return a < 0 || z < a ? null : s.slice(a, z).replace(/\s+/g, ''); };
  const stock = {}; for (const k of ['Lambert', 'Phong', 'Standard']) stock['Mesh' + k + 'Material'] = part(inc(THREE.ShaderLib[k.toLowerCase()].vertexShader));
  for (const p of window.__gl.info.programs) for (const s of gl.getAttachedShaders(p.program) || []) {
    if (gl.getShaderParameter(s, gl.SHADER_TYPE) !== gl.VERTEX_SHADER) continue;
    const t = gl.getShaderSource(s), w = /varying vec2 vCe;/.test(t), g = /varying vec3 vCqN;/.test(t), q = part(t);
    if (w) r.wear++; if (g) r.grain++; if ((w || g) && (q === null || q !== stock[p.name])) r.other.push(p.name + (w ? ' wear' : '') + (g ? ' grain' : ''));
  }
  return r;
});
const bad = () => page.evaluate(() => ((window.__gl && window.__gl.info.programs) || []).filter(p => p.diagnostics && !p.diagnostics.runnable).map(p => p.name).join(' '));

try {
  console.log('-- Izoard, an open road that takes the default wear');
  const plain = await build('izoard', true), iz = await build('izoard');
  T.check('built without the wear nothing takes it', plain.cesta === null && plain.road === 0 && plain.paint === 0, JSON.stringify(plain).slice(0, 260));
  T.check('by default the road and its lines take it: an open road\'s, with the oil strip and the cracks', !!iz.cesta && iz.cesta.id === 'izoard' && iz.road > 0 && iz.paint > 0 && iz.dirka === 0 && iz.olje > 0 && iz.raz > 0, JSON.stringify(iz).slice(0, 320));
  T.check('no mesh and no vertex more than without it', iz.meshes === plain.meshes && iz.verts === plain.verts, `${iz.meshes}/${plain.meshes} meshes, ${iz.verts}/${plain.verts} vertices`);
  T.check('the wet look is js/world-dez.js\'s: here only the dry grain, and the puddles, one film of water on every material', iz.dez === true && /cqp\|/.test(iz.key) && iz.both === 0, `${iz.key} both ${iz.both}`.slice(0, 200));
  T.check('the shoulders\' gravel and the tyre marks take their grain', iz.cqLook > 1 && iz.marks > 0, `${iz.cqLook} materials, ${iz.marks} of the marks`);
  const dRaz = await diff(0.4, 0, 'const u = W.cestaMat.userData.ceU.uCeX.value, x = u.x; u.x = 0; return () => { u.x = x; };');
  T.check('the cracks are in the picture, and the same frame twice is the same picture', dRaz.same === 0 && dRaz.changed > 20 && dRaz.back === 0, JSON.stringify(dRaz));
  const dZap = await diff(0.4, 0, 'const u = W.cestaMat.userData.ceU.uCeX.value, x = u.w; u.w = 0; return () => { u.w = x; };');
  T.check('and the patches with their dark rims', dZap.same === 0 && dZap.changed > 200 && dZap.back === 0, JSON.stringify(dZap));
  const luzaIz = await diff(0.4, 1, BREZ_LUZ('cesta')), suhaIz = await diff(0.4, 0, BREZ_LUZ('cesta'));
  T.check('in the rain puddles stand on it, on a dry day none', luzaIz.same === 0 && luzaIz.changed > 200 && luzaIz.back === 0 && suhaIz.changed === 0, JSON.stringify([luzaIz, suhaIz]));
  const dZrno = await diff(0.4, 0, 'const u = X.K.cesta.uK.value, x = u.x; u.x = 0; return () => { u.x = x; };');
  T.check('the grain is in the picture', dZrno.same === 0 && dZrno.changed > 1000 && dZrno.back === 0, JSON.stringify(dZrno));
  const pl = await places();
  T.check('the points are placed as three.js places them (js/perf-mesta.js draws only the part in view of such a mesh)', pl.wear > 0 && pl.grain > 0 && pl.other.length === 0, JSON.stringify(pl));

  console.log('-- Zandvoort, a circuit with this file\'s own film of water');
  const za = await build('zandvoort');
  T.check('the circuit\'s wear by default: no oil strip', !!za.cesta && za.road > 0 && za.dirka === 1 && za.olje === 0, JSON.stringify(za).slice(0, 320));
  T.check('its own film of water, once', za.dez === false && /cq\|/.test(za.key) && za.both === 0, String(za.key).slice(0, 200));
  const film = 'const u = X.K.dirka.uK.value, x = u.w; u.w = 0; return () => { u.w = x; };', wet = await diff(0.3, 1, film), dry = await diff(0.3, 0, film);
  T.check('in the rain the film of water shows', wet.same === 0 && wet.changed > 2000 && wet.back === 0, JSON.stringify(wet));
  T.check('and on a dry day there is none', dry.changed === 0, JSON.stringify(dry));

  T.check('the wear\'s tile is made once, for every track', !!iz.atlas && iz.atlas === za.atlas, `${iz.atlas} ${za.atlas}`);
  const luzaZa = await diff(0.3, 1, BREZ_LUZ('dirka'));
  T.check('and puddles, too', luzaZa.same === 0 && luzaZa.changed > 100 && luzaZa.back === 0, JSON.stringify(luzaZa));

  console.log('-- gravel and concrete');
  const ka = await build('katu');
  T.check('Katu: the wheels\' tracks, the stones and the potholes on every piece of the road', ka.prod > 0 && ka.prodAt > 20 && /cestaProd/.test(ka.prodKey), JSON.stringify(ka).slice(0, 420));
  const jame = await diff(0.5, 0, PROD('uCgK', 'v.x = 0;')), kol = await diff(0.5, 0, PROD('uCgT', 'v.w = 0;')), luzaKa = await diff(0.5, 1, PROD('uCeV', 'v.x = 0;'), 45), suhaKa = await diff(0.5, 0, PROD('uCeV', 'v.x = 0;'));
  T.check('they are in the picture: the potholes, and the whole layer', jame.same === 0 && jame.changed > 50 && jame.back === 0 && kol.changed > 2000 && kol.back === 0, JSON.stringify([jame, kol]));
  T.check('in the rain the water stands in them, on a dry day it does not', luzaKa.same === 0 && luzaKa.changed > 200 && luzaKa.back === 0 && suhaKa.changed === 0, JSON.stringify([luzaKa, suhaKa]));
  T.check('Katu: the whole gravel road takes the gravel\'s grain, no asphalt wear', ka.phong && ka.mak && ka.cesta === null, JSON.stringify(ka).slice(0, 320));
  const ra = await build('rastro');
  T.check('Rastro: the concrete is concrete and gets wet with the road', !!ra.beton && ra.beton.look && ra.beton.dez && /cq[dp]\|/.test(ra.beton.key), JSON.stringify(ra.beton));

  console.log('-- the frozen tracks');
  for (const id of ['jezero', 'toskana', 'sogeri', 'london']) {
    const r = await build(id);
    T.check(id + ': none of the new grain, film, cracks or gravel layer', r.cq === 0 && r.cqLook === 0 && r.raz === null && r.prod === 0 && r.prodAt === 0, JSON.stringify(r).slice(0, 320));
  }
  const p = await bad();
  T.check('every shader compiled', p === '', p);

  console.log('-- winter: the rain falls as snow (a race on Katu in the rain, its world built in the winter)');
  // (a page of its own: openGame writes the settings anew at every load)
  const z = await openGame(browser, srv.base + '/index.html?proga=katu&t=0.5&vreme=dez', { quality: 'normal', detail: 'low', camera: 'chase', season: 'winter' }, { width: 480, height: 270 });
  await z.page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 120000 });
  // what the layer is told in the frames drawn now: the water on the road, the rain, the gravel's grain and its pools
  const now = (sea) => z.page.evaluate(async (sea) => {
    if (sea) Render.setAtmos({ season: sea, tod: 'day' });
    for (let k = 0; k < 3; k++) await new Promise(r => requestAnimationFrame(r));
    const X = Render.ext.cesta, m = Render.world.asphaltMat, G = X.K.prod;
    return { season: Render.world.seasonKey, look: !!m.userData.cqLook, snow: !!m.userData.snowMap && m.map === m.userData.snowMap, w: X.U.P.value.x, r: X.U.P.value.y, grain: G.uK.value.x, film: G.uK.value.w, pool: G.uT.value.w, full: [G.grain, G.film, G.pool] };
  }, sea);
  const zi = await now(null), po = await now('summer');
  T.check('no drops\' rings in the falling snow, no stones and no water on a gravel road packed with snow', zi.season === 'winter' && zi.snow && zi.w > 0.5 && zi.r === 0 && zi.grain === 0 && zi.film === 0 && zi.pool === 0, JSON.stringify(zi));
  T.check('and the same world turned to summer has them all', po.season === 'summer' && !po.snow && po.look && po.r > 0.5 && po.grain === po.full[0] && po.film === po.full[1] && po.pool === po.full[2], JSON.stringify(po));
  errors.push(...z.errors);
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
