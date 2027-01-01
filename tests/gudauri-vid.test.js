// Gudauri above NIZKA draws only the plants and the far mountains that are in the picture (js/world-gudauri.js: vidno, obroc; task P6: under 900 thousand
// vertices). With the track's own world, built in Node, along the road and from a low and a high camera: every birch, mat and bush whose middle is in the
// picture stands in the lists, in the level of its distance (both levels where they change), also while the lists are a few metres old; the plants that
// throw a shadow into the picture are in the shadow's list; the lighter crowns keep the whole ones' size; no triangle of the far mountains that looks at
// the camera is missing; the sum stays small; a new season's colours come through; on NIZKA nothing of this is made.
// @run 25 s
// @run with ^js/world-prelaz\.js$
//   node tests/gudauri-vid.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore(); let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const { T, scene, out, THREE } = buildWorld(C, 'gudauri', { tier: 2 }), cam = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 40000), sun = new THREE.DirectionalLight();
scene.add(sun, sun.target); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 });
const D = new THREE.Vector3(Math.sin(236 * Math.PI / 180) * 0.74, 0.67, -Math.cos(236 * Math.PI / 180) * 0.74).normalize();
const F = new THREE.Frustum(), PV = new THREE.Matrix4(), M = new THREE.Matrix4(), v = new THREE.Vector3(), key = (x, z) => Math.fround(x).toFixed(2) + '|' + Math.fround(z).toFixed(2);
const GAME = [25.5, 24.7, -0.589], LOW = [9, 5, -0.1];   // how far behind the car, how high over it, the look's fall: the game's camera (chase), and a low one that sees up to the horizon
function look(m, [back, up, fall]) {   // the camera for a car at m metres
  const i = Math.min(T.N - 1, Math.max(0, Math.round(m / T.ds))), h = Math.sqrt(1 - fall * fall);
  cam.position.set(T.px[i] - T.tx[i] * back, T.hy[i] + up, T.pz[i] - T.tz[i] * back); cam.lookAt(cam.position.x + T.tx[i] * h, cam.position.y + fall, cam.position.z + T.tz[i] * h); cam.updateMatrixWorld(true);
  sun.target.position.set(T.px[i], T.hy[i], T.pz[i]); sun.position.copy(sun.target.position).addScaledVector(D, 200); sun.updateMatrixWorld(true); sun.target.updateMatrixWorld(true);
  out.dyn.afterCam(cam, null); F.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, M.copy(cam.matrixWorld).invert()));
}
const len = T.N * T.ds; look(900, GAME);
const V = out.gudauriVid, Q = V && V.Q, FAR = out.dyn.irFar;
check('the lists are made with the first picture: three shapes, three levels and the shadows each, the chunks off the camera', !!V && Q.length === 3 && Q.every(q => q.lv.length === 3 && q.sh && q.src.length > 20 && q.src.every(o => o.layers.mask === 1 << V.VID.plast)),
  V && Q.map(q => `${q.src.reduce((s, o) => s + o.count, 0)} in ${q.src.length}`).join(', '));

const plants = Q.map(q => { const L = []; for (const o of q.src) { const e = o.instanceMatrix.array, p = o.position; for (let i = 0; i < o.count; i++) L.push([e[i * 16 + 12] + p.x, e[i * 16 + 13] + p.y + q.cy * e[i * 16 + 5], e[i * 16 + 14] + p.z, o, i, e[i * 16 + 5]]); } return L; });
const has = (im) => { const s = new Set(), a = im.instanceMatrix.array; for (let i = 0; i < im.count; i++) s.add(key(a[i * 16 + 12], a[i * 16 + 14])); return s; };
const idx = (im) => im.count * (im.geometry.index || im.geometry.attributes.position).count;
let lost = 0, seen = 0, lostS = 0, seenS = 0, most = 0, mostAt = 0, whole = 0;
function places() {   // what this picture must have
  Q.forEach((q, k) => { const lv = q.lv.map(has), sh = has(q.sh);
    for (const [x, y, z, o, i, s] of plants[k]) { const dh = Math.hypot(x - cam.position.x, z - cam.position.z), K = key(x, z);
      if (F.containsPoint(v.set(x, y, z))) { seen++; V.VID.pas.forEach((w, l) => { if (dh > w[0] && (!w[2] || dh < w[3]) && !lv[l].has(K)) lost++; }); }
      const t = q.cy * s / D.y; v.set(x - D.x * t, y - q.cy * s, z - D.z * t);   // (the middle's shadow on the ground at its foot)
      if (Math.hypot(x - sun.target.position.x, z - sun.target.position.z) < 45 && F.containsPoint(v)) { seenS++; if (!sh.has(K)) lostS++; } } });
}
for (const q of Q) for (const o of q.src) whole += idx(o);
for (let k = 0; k < 40; k++) { const m = 20 + k * (len - 140) / 39; for (const c of [GAME, LOW]) { look(m, c); places(); } }
const sums = []; for (let m = 10; m < len - 60; m += 20) { look(m, GAME); const s = Q.reduce((a, q) => a + [...q.lv, q.sh].reduce((b, im) => b + idx(im), 0), 0); sums.push([s, m]); if (s > most) { most = s; mostAt = m; } }
if (process.env.NAJVEC) console.log(sums.sort((a, b) => b[0] - a[0]).slice(0, +process.env.NAJVEC).map(x => `${x[1]} m ${Math.round(x[0] / 1e3)}`).join(', '));
check('every plant in the picture is drawn, in the level of its distance, 40 places, a low and a high camera', !lost && seen > 5000, `${lost} lost of ${seen}`);
check('every plant whose shadow falls into the picture is in the shadow\'s list', !lostS && seenS > 100, `${lostS} lost of ${seenS}`);
check('the plants of a picture of the game\'s camera with their shadows: under 400 thousand vertices, a seventh of the whole', most < 400e3 && most < whole / 7, `at most ${Math.round(most / 1e3)} thousand at ${mostAt} m, the whole ${Math.round(whole / 1e3)} thousand`);

// the lists a few metres old: a drive in steps of 0.7 m through both the places with most plants
{ const l0 = lost, s0 = seen; let made = 0, at = -1; for (const m0 of [860, 4340]) for (let s = 0; s < 120; s++) { look(m0 + s * 0.7, GAME); const u = Q.reduce((a, q) => a + q.lv[0].instanceMatrix.version, 0); if (u !== at) { made++; at = u; } if (s % 3 === 0) places(); }
  check('a drive: nothing missing with the lists up to 3 m old, and they are not made for every picture', lost === l0 && seen - s0 > 3000 && made > 10 && made < 120, `${lost - l0} lost of ${seen - s0}, made ${made} times in 240 pictures`); }

// the lighter crowns: the same outline, seen from eight sides a little from above (their area on a grid of a fortieth of the crown)
{ const area = (g, r) => { const a = g.attributes.position, I = g.index, W = 40, out = []; for (let s = 0; s < 8; s++) { const c = Math.cos(s * 0.785), d = Math.sin(s * 0.785), B = new Uint8Array(W * W), q = [];
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); q.push([((x * c + z * d) / r + 1) * W / 2, ((y * 0.85 + (x * d - z * c) * 0.53) / r + 0.4) * W / 2]); }
      for (let t = 0; t < I.count; t += 3) { const [p, u, v] = [0, 1, 2].map(k => q[I.getX(t + k)]), f = (u[0] - p[0]) * (v[1] - p[1]) - (v[0] - p[0]) * (u[1] - p[1]); if (!f) continue;
        for (let y = Math.max(0, Math.floor(Math.min(p[1], u[1], v[1]))); y < Math.min(W, Math.max(p[1], u[1], v[1])); y++) for (let x = Math.max(0, Math.floor(Math.min(p[0], u[0], v[0]))); x < Math.min(W, Math.max(p[0], u[0], v[0])); x++) {
          const X = x + 0.5, Y = y + 0.5, e = ((u[0] - X) * (v[1] - Y) - (v[0] - X) * (u[1] - Y)) / f, h = ((v[0] - X) * (p[1] - Y) - (p[0] - X) * (v[1] - Y)) / f; if (e >= 0 && h >= 0 && e + h <= 1) B[y * W + x] = 1; } }
      out.push(B.reduce((m, n) => m + n, 0)); } return out; };
  const L = Q.map(q => { const r = q.r * 1.15, A = area(q.lv[0].geometry, r); return [q.lv[1], q.lv[2], q.sh].map(im => { const b = area(im.geometry, r); return b.map((x, i) => x / A[i] - 1); }); }), mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
  check('the lighter crowns have the whole ones\' outline: the area within 6 % on average, 20 % from any side', L.flat().every(x => Math.abs(mean(x)) < 0.06 && x.every(y => Math.abs(y) < 0.2)),
    L.map((k, i) => `${['birch', 'mat', 'bush'][i]} ${k.map(x => (100 * mean(x)).toFixed(0) + ' (' + (100 * Math.min(...x)).toFixed(0) + '..' + (100 * Math.max(...x)).toFixed(0) + ')').join(', ')} %`).join('; ') + '; triangles ' + Q.map(q => [...q.lv, q.sh].map(im => im.geometry.index.count / 3).join('/')).join(', ')); }

// the far mountains
{ const g = FAR.mesh.geometry, P = FAR.P0; let miss = 0, had = 0, share = 0, c = 0, W = null; cam.position.set(0, 9000, 0); cam.updateMatrixWorld(true); out.dyn.afterCam(cam, null); W = g.index; const I = W.array, N = W.count, all = g.drawRange.count === Infinity;
  const up = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), E = new THREE.Vector3(), Z = new THREE.Vector3();
  for (let k = 0; k < 12; k++) { look(60 + k * (len - 200) / 11, k % 2 ? GAME : LOW); const S = new Set(), J = g.index.array, e = g.drawRange.count; for (let i = 0; i < e; i += 3) S.add(J[i] + ',' + J[i + 1] + ',' + J[i + 2]); share += e / N; c++;
    for (let t = 0; t < N; t += 3) { A.fromArray(P, I[t] * 3); B.fromArray(P, I[t + 1] * 3); E.fromArray(P, I[t + 2] * 3); Z.copy(A).add(B).add(E).multiplyScalar(1 / 3); up.copy(Z).sub(cam.position); if (!F.containsPoint(v.copy(cam.position).addScaledVector(up, Math.min(1, 2500 / up.length())))) continue;
      B.sub(A); E.sub(A); B.cross(E); if (B.dot(up) >= 0) continue; had++; if (!S.has(I[t] + ',' + I[t + 1] + ',' + I[t + 2])) miss++; } }
  check('the far mountains: no triangle that looks at the camera missing, less than half of them sent; away from the road the whole ring', !miss && had > 2000 && share / c < 0.5 && all, `${miss} missing of ${had}, ${(100 * share / c).toFixed(0)} % of ${Math.round(N / 1e3)} thousand sent`); }

// a new season paints the chunks: the lists take the colours over
{ look(900, LOW); const q = Q[2], o = q.src.find(s => { const a = has(q.lv[0]), e = s.instanceMatrix.array; for (let i = 0; i < s.count; i++) if (a.has(key(e[i * 16 + 12] + s.position.x, e[i * 16 + 14] + s.position.z))) return true; return false; });
  for (let i = 0; i < o.count * 3; i++) o.instanceColor.array[i] = 0.123; o.instanceColor.needsUpdate = true; out.dyn.afterCam(cam, null); let k = 0; const a = q.lv[0].instanceColor.array; for (let i = 0; i < q.lv[0].count; i++) if (Math.abs(a[i * 3] - 0.123) < 1e-6) k++;
  check('a new season\'s colours come through with the next picture', k > 0, `${k} plants`); }

// the side roads and the petrol station's ground wear the track's own surface (js/world-gudauri.js: ulice; task P18)
{ const S = [], D = T.def.stranske; let tl = null, bad = 0; out.root.traverse(m => { if (m.isMesh && m.userData.stranska) S.push(m); if (m.isMesh && m.userData.tlak) tl = m; });
  for (const m of tl ? S.concat(tl) : S) { const a = m.geometry.attributes; if (!a.gdC || !a.gdO || !a.color.noSeason || a.gdC.count !== a.position.count || a.gdC.array.some(v => !isFinite(v))) bad++; }
  check('the side roads and the petrol station\'s ground: every street of the track found, every sheet dressed, all in one material', out.gudauriRob.ulice === D.length && S.length > 0 && !!tl && !bad && tl.material === S[0].material,
    `${out.gudauriRob.ulice} of ${D.length} streets in ${S.length} sheets, ${bad} bare, the station ${tl ? tl.geometry.index.count / 3 : 0} triangles`); }

// NIZKA: as it was
{ const W = buildWorld(C, 'gudauri', { tier: 0 }); let off = 0; W.out.root.traverse(m => { if (!(m.layers.mask & 1)) off++; }); const c = new W.THREE.PerspectiveCamera(46, 16 / 9, 0.1, 40000); c.position.set(W.T.px[200], W.T.hy[200] + 6, W.T.pz[200]); c.updateMatrixWorld(true); if (W.out.dyn.afterCam) W.out.dyn.afterCam(c, null);
  let pools = 0; W.out.root.traverse(m => { if (/^gudauriKrosnje/.test(m.name)) pools++; }); check('NIZKA: no lists, nothing off the camera, the far ring whole', !W.out.gudauriVid && !off && !pools && (!W.out.dyn.irFar || W.out.dyn.irFar.mesh.geometry.drawRange.count === Infinity), `${off} off, ${pools} lists`); }

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
