// The contact shade (js/render-stik.js, issue #2308): on a real track the soft picture under a car is the shade a car really makes, a little
// wider than it was, darker at dusk and at night than in full sun; only while the race's scene is drawn, with the same draw calls, triangles
// and shader programs, and only the ground round the car changes; on a frozen track (Jezero) and after the frame the old picture. And the
// trees a track builds without a shadow (Chapman) cast one near the road (js/render-senca.js plants), but on NIZKA and on a frozen track not.
//   node tests/browser/stik.test.mjs
import { serve, launch, openGame, checker, SKRITA } from './lib.mjs';

const T = checker('the contact shade under the cars (js/render-stik.js)');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'high', detail: 'low', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' };
const race = async (page, id, m) => {
  await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  await page.evaluate(async (m) => {
    const g = window.__game, R = g.race, Tr = R.track, P = R.player, raf = () => new Promise(r => requestAnimationFrame(r)); g.pause();
    const i = Tr.idx((Tr.startS + m) % Tr.len); P.place(Tr.px[i], Tr.pz[i], Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i];
    P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
    // (the others far behind the player: how long the race ran before the pause depends on the computer, and a rival in the picture has a contact shade of its own)
    R.cars.filter((c) => c !== P).forEach((c, k) => { const j = Tr.idx((Tr.startS + m - 300 - 15 * k + 2 * Tr.len) % Tr.len); c.place(Tr.px[j], Tr.pz[j], Tr.hd[j]); if (Tr.hasElev) c.y = c.py = Tr.hy[j]; c.q = Tr.query(c.x, c.z, j, c.q); c.sPrev = c.q.s; c.vx = c.vz = 0; });
    for (let k = 0; k < 60; k++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
    Render.resetCam(); for (let k = 0; k < 8; k++) { Render.frame(1 / 60, 1, P, 'chase', {}); await raf(); }
  }, m);
};
// a frame at the hour tod, with the contact shade (on 1) or with the old picture (on 0): the shared material while the scene is drawn and
// after it, the player's plane, the draw calls, triangles and programs, the picture's pixels, where the car stands in it
const frame = (page, tod, on) => page.evaluate(([tod, on]) => {
  const S = Render.ext.stik, g = window.__game, P = g.race.player, I = Render.info(), f0 = S.frame, t0 = S.fit; let mat = null, u = null;
  const val = () => mat && ({ tex: !!mat.map.isDataTexture, op: mat.opacity });
  Render.setAtmos({ season: 'summer', tod: tod === 'day' ? 'night' : 'day' }, true); Render.setAtmos({ season: 'summer', tod }, true);
  S.frame = (...a) => { mat = a[5]; if (on) f0(...a); u = val(); }; if (!on) S.fit = (b, d, ...a) => t0(b, null, ...a);
  Render.frame(0, 1, P, 'chase', {}); I.autoReset = false; I.reset(); Render.frame(0, 1, P, 'chase', {}); const calls = I.render.calls, tris = I.render.triangles; I.autoReset = true;
  const src = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); const px = Array.from(x.getImageData(0, 0, c.width, c.height).data);
  let b = null; Render.scene.traverse((o) => { if (!b && o.isMesh && o.material === mat && o.geometry.type === 'PlaneGeometry' && Math.hypot(o.matrixWorld.elements[12] - P.x, o.matrixWorld.elements[14] - P.z) < 1) b = o; });
  const at = new THREE.Vector3(P.x, P.y, P.z).project(Render.camera);
  S.frame = f0; S.fit = t0;
  return { u, after: val(), calls, tris, progs: I.programs.length, px, w: c.width, h: c.height, k: b && b.scale.toArray(), at: [(at.x + 1) / 2 * c.width, (1 - at.y) / 2 * c.height] };
}, [tod, on]);
// the pixels that differ: how many, how many of them became darker, how far from the car (in the picture's heights) the farthest is
const diff = (a, b) => {
  let n = 0, dark = 0, far = 0; const away = [];   // (away: where the first few far ones are, so that a failure says what else moved)
  for (let i = 0; i < a.px.length; i += 4) {
    const d = a.px[i] + a.px[i + 1] + a.px[i + 2] - b.px[i] - b.px[i + 1] - b.px[i + 2]; if (Math.abs(d) <= 6) continue;
    n++; if (d < 0) dark++; const p = i / 4, f = Math.hypot(p % a.w - a.at[0], Math.floor(p / a.w) - a.at[1]) / a.h; far = Math.max(far, f); if (f > 0.3 && away.length < 6) away.push([p % a.w, Math.floor(p / a.w), d]);
  }
  return { n, dark, far: +far.toFixed(3), ...(away.length ? { away } : {}) };
};
// what the scene is made of right now, kept in the page: which things show, where they are, the numbers in their materials, the camera.
// The second call says what is no longer the same as at the first one: nothing, when only the drawing itself (the shaders) is unsteady
const state = (page) => page.evaluate(() => {
  const now = new Map(), num = (v) => typeof v === 'number' || typeof v === 'boolean' ? String(v) : v && v.isTexture ? 't' + v.id + '.' + v.version : v && v.elements ? Array.from(v.elements).join() : v && v.isColor ? v.getHex() + '' : v && v.toArray && !v.isObject3D ? v.toArray().join() : Array.isArray(v) || ArrayBuffer.isView(v) ? Array.from(v).slice(0, 64).map(num).join() : '';
  const sum = (a) => { let h = 0; for (let i = 0; i < a.array.length; i++) h = (Math.imul(h, 31) + Math.round(a.array[i] * 1e4)) | 0; return h; };   // (the numbers themselves: some buffers go to the card every frame, unchanged)
  Render.scene.traverse((o) => { const k = (o.name || o.type) + '#' + o.id; now.set(k + ' visible', String(o.visible)); now.set(k + ' matrix', num(o.matrixWorld)); if (o.isInstancedMesh) now.set(k + ' instances', o.count + ' ' + sum(o.instanceMatrix)); if (o.isLight) now.set(k + ' light', o.intensity + ' ' + num(o.color));
    if (o.geometry) { now.set(k + ' geometry', o.geometry.id + ' ' + o.geometry.drawRange.start + ' ' + o.geometry.drawRange.count + ' ' + Object.values(o.geometry.attributes).map((a) => a.array ? sum(a) : '').join()); }
    for (const m of o.material ? [].concat(o.material) : []) { now.set(k + ' material', m.id + ' ' + m.version + ' ' + m.opacity + ' ' + num(m.color) + ' ' + num(m.map)); for (const [n, u] of Object.entries(m.uniforms || {})) now.set(k + ' uniform ' + n, num(u && u.value)); } });
  now.set('camera', num(Render.camera.matrixWorld) + ' ' + num(Render.camera.projectionMatrix));
  const was = window.__state, out = []; window.__state = now; if (!was) return null;
  for (const [k, v] of now) if (was.get(k) !== v) out.push(k); for (const k of was.keys()) if (!now.has(k)) out.push(k + ' gone'); return { n: out.length, first: out.slice(0, 12) };
});
// two pictures that should be the same to the bit: how many pixels are not, by how much at most and where (top), in which box, the first few [x, y, by how much]
const moved = (a, c) => {
  let n = 0, max = 0, top = null; const box = [1e9, 1e9, -1, -1], first = [];
  for (let i = 0; i < a.px.length; i += 4) {
    const d = Math.max(Math.abs(a.px[i] - c.px[i]), Math.abs(a.px[i + 1] - c.px[i + 1]), Math.abs(a.px[i + 2] - c.px[i + 2]), Math.abs(a.px[i + 3] - c.px[i + 3])); if (!d) continue;
    const x = i / 4 % a.w, y = Math.floor(i / 4 / a.w); n++; if (d > max) { max = d; top = [x, y, d]; } box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); if (first.length < 8) first.push([x, y, d]);
  }
  return { size: a.w === c.w && a.h === c.h, n, max, top, box, first };
};
// what stands at a pixel of the picture, the nearest first: its name, how far (m), its material and the shader it was given
const what = (page, at, w, h) => page.evaluate(([at, w, h]) => at.map(([x, y]) => {
  try {
    const R = new THREE.Raycaster(), out = []; R.setFromCamera({ x: (x + 0.5) / w * 2 - 1, y: 1 - (y + 0.5) / h * 2 }, Render.camera);
    for (const t of R.intersectObject(Render.scene, true)) { let o = t.object, v = true; for (let q = o; q; q = q.parent) v = v && q.visible; if (!v) continue; const m = [].concat(o.material)[0]; out.push([o.name || o.type + '#' + o.id, +t.distance.toFixed(1), m.type, String(m.customProgramCacheKey()).slice(0, 60)]); if (out.length === 4) break; }
    return [x, y, out];
  } catch (e) { return [x, y, String(e).slice(0, 80)]; }
}), [at, w, h]);
// what the card is told in one frame: every number, buffer, picture and draw, in order. Two frames told the same that still look different: then the
// drawing itself is unsteady (a shader reads what nobody wrote); a difference names the number that moved, also one that no material shows
const told = (page) => page.evaluate(() => {
  const P = WebGL2RenderingContext.prototype, was = [], log = [], names = new Map(), ids = new Map(); let prog = 0;
  for (const p of Render.info().programs) { ids.set(p.program, p.name + ' ' + String(p.cacheKey).slice(-40)); const walk = (u, at) => { if (u.addr) names.set(u.addr, at + u.id); if (u.seq) u.seq.forEach((v) => walk(v, at + u.id + '.')); }; p.getUniforms().seq.forEach((u) => walk(u, '')); }
  const h = (a) => { if (a == null) return '-'; if (a instanceof WebGLUniformLocation) return names.get(a) || '?'; if (typeof a !== 'object') return String(a); if (a.length !== undefined || a.byteLength !== undefined) { if (a.length <= 16) return Array.from(a).join(); let x = 7; const v = ArrayBuffer.isView(a) ? new Uint8Array(a.buffer, a.byteOffset, a.byteLength) : a instanceof ArrayBuffer ? new Uint8Array(a) : a; for (let i = 0; i < v.length; i++) x = (Math.imul(x, 31) + v[i]) | 0; return 'h' + x + '/' + v.length; } return a.constructor.name; };
  for (const k of Object.getOwnPropertyNames(P)) {
    if (!/^(useProgram|uniform[1-4]|uniformMatrix|buffer(Sub)?Data|tex(Sub)?Image|draw|viewport|blend|depth|clear|enable|disable|cull|colorMask|vertexAttrib[1-4]|bindFramebuffer|generateMipmap)/.test(k)) continue;
    const f = Object.getOwnPropertyDescriptor(P, k).value; if (typeof f !== 'function') continue; was.push([k, f]); P[k] = function (...a) { if (k === 'useProgram') prog = ids.get(a[0]) || '?'; log.push(prog + ' | ' + k + ' ' + a.map(h).join(' ')); return f.apply(this, a); };
  }
  try { Render.frame(0, 1, window.__game.race.player, 'chase', {}); } finally { for (const [k, f] of was) P[k] = f; }
  const w = window.__told, out = []; window.__told = log; if (!w) return null; let n = 0;
  for (let i = 0; i < Math.max(w.length, log.length); i++) if (w[i] !== log[i]) { n++; if (out.length < 6) out.push([String(w[i]).slice(0, 150), String(log[i]).slice(-90)]); }
  return { calls: [w.length, log.length], n, first: out };
});
// and which shader it is: two pictures again without everything drawn with one of them; as many pixels unlike as before: not that one
const without = async (page, tod, keys) => {
  const out = {};
  for (const key of keys) {
    await page.evaluate((key) => { window.__hid = []; Render.scene.traverse((o) => { if (o.isMesh && o.visible && key && String([].concat(o.material)[0].customProgramCacheKey()).includes(key)) { o.visible = false; window.__hid.push(o); } }); }, key);
    const a = await frame(page, tod, 1), c = await frame(page, tod, 1), m = moved(a, c); out[key || 'nothing'] = [await page.evaluate(() => { for (const o of window.__hid) o.visible = true; return window.__hid.length; }), m.n, m.max, m.top];
  }
  return out;
};
// the picture with the shade, without it and with it again, until the first and the third are the same to the bit: what differs between
// the first two is then the shade alone, not something of the scene that came late or moved meanwhile (docs/nestabilni-testi.md, 36).
// When they never are, the last item says where the pictures differ, in this pair and in the next one, what of the scene changed between, what stands there,
// what the card was told and without which shader the pictures are alike
const pair = async (page, tod) => {
  for (let k = 1, a = await frame(page, tod, 1); ; k++) {
    const b = await frame(page, tod, 0), c = await frame(page, tod, 1), same = a.px.length === c.px.length && a.px.every((v, i) => v === c.px[i]);
    if (same) return [a, b, same, k];
    if (k === 8) { await page.evaluate(() => { window.__state = null; }); await state(page); const e = await frame(page, tod, 1), s = await state(page), m = moved(a, c); return [a, b, same, k, { moved: [m, moved(c, e)], scene: s, what: await what(page, [m.top, ...m.first.slice(0, 3)].filter(Boolean), a.w, a.h), told: [await told(page), await told(page)][1], without: await without(page, tod, ['', 'ouCutK3', 'k3WetVerge', 'pkGround2k3']) }]; }
    a = c;
  }
};
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 640, height: 300 }, { seed: 11 });
  // 1. a real track by day and by night: the new picture while the scene is drawn, the old one after it, the ground round the car darker
  await race(page, 'chapman', 1200);
  await frame(page, 'day', 0);   // (once for nothing: both pictures below then have the same past, day after night)
  const [d1, d0, still, tries, why] = await pair(page, 'day'), n1 = await frame(page, 'night', 1), e1 = await frame(page, 'dusk', 1), q = diff(d1, d0);
  const n = JSON.stringify([d1.u, d1.after, d0.u, d1.k, d0.k, d1.calls, d0.calls, d1.tris, d0.tris, d1.progs, d0.progs, q]);
  T.check('Chapman: the car\'s contact shade while the scene is drawn, the old picture after it', d1.u.tex && !d1.after.tex && !d0.u.tex && Math.abs(d1.after.op - 0.8) < 1e-9, n);
  T.check('Chapman: its plane wider than the old one, by the car\'s own size', d1.k && Math.abs(d1.k[0] - 1.43 / 1.25) < 1e-6 && Math.abs(d1.k[2] - 2.03 / 1.45) < 1e-6 && d0.k && d0.k[0] === 1 && d0.k[2] === 1, n);
  T.check('Chapman: the same draw calls, triangles and shader programs', d1.calls === d0.calls && d1.tris === d0.tris && d1.progs === d0.progs, n);
  T.check('Chapman, day: the ground round the car darker, nothing else changed', still && q.n > 40 && q.dark > q.n * 0.7 && q.far < 0.35, JSON.stringify([q, still, tries, why]));
  T.check('Chapman: weaker in full sun than at dusk and at night', d1.u.op >= 0.8 && d1.u.op < 0.95 && e1.u.op > 0.98 && n1.u.op > 0.98, JSON.stringify([d1.u, e1.u, n1.u]));
  // 1b. Trees that a track builds without a shadow (Chapman): on SREDNJA and VISOKA the chunks with a tree near the road cast (this page is NIZKA: the
  // rule asked for tier 0, for a frozen track, then for tier 2, and the picture drawn), the low shrubs stay as they are.
  // A plant drawn as a flat picture casts through a copy of the builder's shape that only the shadow pass draws
  // (its pines stand in the ravines only, since its slopes are fynbos: the car before the grove ahead of the start, none of them is in the picture at 1200 m)
  await race(page, 'chapman', 5110); await frame(page, 'day', 0);
  const tr = await page.evaluate(() => {
    const S = Render.ext.senca, W = Render.world, def = window.__game.race.track.def, all = []; W.root.traverse((o) => { if (o.isInstancedMesh && o.userData.th) all.push(o); });
    // (whatever the track itself asks for: here none of them casts, nor do their coarse copies)
    W.shadowLo = (W.shadowLo || []).filter(([m, o]) => !o.userData.th || (m.castShadow = m.visible = false)); for (const o of all) { o.castShadow = false; o.customDepthMaterial = undefined; }
    const by = window.__by = (o) => { const p = W.shadowLo.find(([, of]) => of === o); return p ? p[0] : o; }, cast = () => all.filter((o) => by(o).castShadow).length, r = { all: all.length, n0: S.plants(W, def, 0), c0: cast(), n1: S.plants(W, { id: 'chapman', test: true }, 2), c1: cast(), n2: S.plants(W, def, 2), c2: cast() };
    const L = all.filter((o) => by(o).castShadow), leaf = (o) => { const d = by(o).customDepthMaterial; return !!d && d.customProgramCacheKey() === 'senca-leaf'; }, top = (o) => { const p = (o.userData.tb || o.geometry).attributes.position, e = o.instanceMatrix.array; let h = 0, m = 0; for (let i = 0; i < p.count; i++) h = Math.max(h, p.getY(i)); for (let j = 0; j < o.count; j++) m = Math.max(m, h * Math.hypot(e[j * 16 + 4], e[j * 16 + 5], e[j * 16 + 6])); return m; };
    r.low = +Math.min(...L.map(top)).toFixed(2); r.leaf = L.every(leaf); window.__trees = L;
    const o = L[0], c = o.geometry, q = World.api.ownRnd(() => new THREE.PlaneGeometry(1, 1)); q.boundingSphere = c.boundingSphere;
    W.shadowLo = W.shadowLo.filter(([, of]) => of !== o); o.castShadow = false; o.customDepthMaterial = undefined; o.geometry = q; S.plants(W, def, 2); const m = by(o);
    r.pic = m !== o && !o.castShadow && m.castShadow && !m.visible && m.count === o.count && m.instanceMatrix === o.instanceMatrix && m.geometry.attributes.position === o.userData.tb.attributes.position && leaf(o) && cast() === r.c2; return r;
  });
  const s1 = await frame(page, 'day', 1); const hid = await page.evaluate(() => { const L = window.__trees.map(window.__by), v = L.filter((m) => m !== window.__trees[0] && !window.__trees.includes(m)).every((m) => !m.visible); for (const m of L) { m.castShadow = false; m.customDepthMaterial = undefined; } return v; }); const s0 = await frame(page, 'day', 1), sd = diff(s1, s0), sn = JSON.stringify([tr, s1.calls, s0.calls, s1.tris, s0.tris, sd]);
  T.check('Chapman: its trees near the road cast above NIZKA only, its shrubs as before', tr.n0 === 0 && tr.c0 === 0 && tr.n1 === 0 && tr.c1 === 0 && tr.c2 > 15 && tr.n2 === tr.c2 && tr.c2 < tr.all * 0.6 && tr.low >= 3 && tr.leaf, sn);
  T.check('Chapman: their shadows on the ground, for a few draw calls', sd.n > 100 && sd.dark > sd.n * 0.95 && s1.calls > s0.calls && s1.calls - s0.calls <= 12 && s1.tris - s0.tris < 40000, sn);
  T.check('Chapman: a tree drawn as a flat picture casts the builder\'s shape, a copy that only the shadow pass draws', tr.pic && hid, sn);
  // 2. a trailer's plane does not lie round its own zero: made wider it stays under the trailer
  const f = await page.evaluate(() => {
    const D = { len: 12, wid: 2.5, f: 1 }, m = new THREE.Mesh(new THREE.PlaneGeometry(D.len * 1.06, D.wid * 1.3)), box = () => { m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m); return [b.min.x, b.max.x].map((v) => +v.toFixed(4)); };
    m.geometry.rotateX(-Math.PI / 2); m.geometry.translate(D.f - D.len / 2, 0, 0); const def = window.__game.race.track.def, a = box();
    Render.ext.stik.fit(m, def, 1.06, 1.3, D.f - D.len / 2); const b = box(); Render.ext.stik.fit(m, null, 1.06, 1.3, D.f - D.len / 2); return [a, b, box()];
  });
  T.check('a trailer\'s plane grows round its own middle, and goes back', Math.abs(f[1][0] + f[1][1] - f[0][0] - f[0][1]) < 1e-3 && Math.abs(f[1][1] - f[1][0] - 12 * 1.43) < 1e-3 && f[2][0] === f[0][0] && f[2][1] === f[0][1], JSON.stringify(f));

  // 3. Jezero (frozen): the old picture and size, the same to the bit
  await race(page, SKRITA, 600);
  const [j1, j0, jStill, , jWhy] = await pair(page, 'day'), j = diff(j1, j0);
  T.check('Jezero (frozen): the car\'s soft picture as it always was', !j1.u.tex && Math.abs(j1.u.op - 0.8) < 1e-9 && j1.k && j1.k[0] === 1 && j1.k[2] === 1 && j.n === 0 && jStill, JSON.stringify([j1.u, j1.k, j, jStill, jWhy]));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
