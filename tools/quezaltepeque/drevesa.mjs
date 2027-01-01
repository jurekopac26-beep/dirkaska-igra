// Realizem H, Quezaltepeque: the trees among the scrub (js/world-quezaltepeque.js, qzTreeList and qzTrees) measured in the running game:
//  1. how many and how tall; the share of the scrub (OpenStreetMap's heath, lu.png 8) up to 60 m from the barrier under a canopy of 5 m and more, in the
//     map of canopy heights (chm.png) and in the game, the mean of a 10 m cell each, by 250 m of the lap, and point by point where a tree may stand;
//  2. how far behind the barrier every corner of them is, and whether one stands on a track, a service road or in a house;
//  3. how much of the road ahead (to 130 m) they hide from the camera behind the car, and how much the shrubs do, every --korak metres, landscape and portrait;
//  4. the mean colour of their crowns and of the shrubs over that of the grass, as the camera sees them (the satellite's: trees 0.70 0.88 0.83, shrubs 0.86 0.94 0.91).
//   node tools/quezaltepeque/drevesa.mjs [--korak 20] [--brez pogled,barva] [--season winter] [--root <another copy of the game>] [--json <file>]
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2), flag = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const root = path.resolve(flag('--root', path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..'))), korak = +flag('--korak', 20), brez = flag('--brez', '').split(','), season = flag('--season', 'summer');
const { serve, launch, openGame, startTrack } = await import(root + '/tests/browser/lib.mjs');
const srv = await serve(), browser = await launch(), f = (v, d = 2) => v == null ? '-' : (+v).toFixed(d);

// in the page: what both parts use (window.QM)
const skupno = () => {
  const g = window.__game, R = g.race, T = R.track, P = R.player, A = World.api, W = Render.world, sc = Render.scene;
  g.pause(); Render.setShot(null); let gl = null; sc.onBeforeRender = (r) => { gl = r; }; Render.frame(1 / 60, 1, P, 'chase', {}); sc.onBeforeRender = () => {};
  const draw = gl.render, les = [], listi = [], grmi = [];
  W.root.traverse((o) => { if (o.name === 'quezaltepeque drevesa') listi.push(o); else if (o.name === 'quezaltepeque drevesa les') les.push(o); else if (o.name === 'quezaltepeque grmovje') grmi.push(o); });
  const VS = 'varying vec2 vU; varying float vA; varying vec3 vW; varying vec3 vC;\n' +
    'void main() { vU = uv; vA = 1.0; vC = vec3(0.0);\n#ifdef USE_COLOR_ALPHA\nvA = color.a;\n#elif defined(USE_COLOR)\nvC = color;\n#endif\nvec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\np = modelMatrix * p; vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }';
  const mat = (fs, o = {}) => new THREE.ShaderMaterial(Object.assign({ vertexShader: VS, fragmentShader: 'varying vec2 vU; varying float vA; varying vec3 vW; varying vec3 vC; uniform sampler2D uT; void main() { ' + fs + ' }', side: THREE.DoubleSide }, o));
  const crno = mat('gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);'), kje = mat('gl_FragColor = vec4(vW, 1.0);');
  const maska = (o, b) => { const m = o.material, t = !!m.map; return mat((t ? 'if (texture2D(uT, vU).a * vA < ' + (m.alphaTest || 0.5).toFixed(3) + ') discard; ' : '') + 'gl_FragColor = vec4(0.0, 0.0, ' + b + ', 1.0);', { vertexColors: true, vertexAlphas: !!(o.geometry.attributes.color && o.geometry.attributes.color.itemSize === 4), uniforms: { uT: { value: t ? m.map : null } }, side: m.side }); };
  // the road as a strip of its own: every sample its colour (r, g: its number), 12 cm over the asphalt
  const p = [], c = [], N = T.N, w = T.w - 0.3;
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, y0 = T.hy[i] + 0.12, y1 = T.hy[j] + 0.12, A0 = [T.px[i] - T.nx[i] * w, y0, T.pz[i] - T.nz[i] * w], B0 = [T.px[i] + T.nx[i] * w, y0, T.pz[i] + T.nz[i] * w], A1 = [T.px[j] - T.nx[j] * w, y1, T.pz[j] - T.nz[j] * w], B1 = [T.px[j] + T.nx[j] * w, y1, T.pz[j] + T.nz[j] * w]; for (const v of [A0, A1, B0, B0, A1, B1]) { p.push(...v); c.push((i % 250 + 1) / 255, (Math.floor(i / 250) + 1) / 255, 0); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2));
  const trak = new THREE.Mesh(geo, mat('gl_FragColor = vec4(vC, 1.0);', { vertexColors: true })); trak.frustumCulled = false; trak.layers.set(6); sc.add(trak);
  const spada = (a, l) => { for (const o of a) o.layers.enable(l); }; spada(les, 5); spada(listi, 5); spada(grmi, 7);
  const postavi = (m) => {   // the car on the ideal line m metres after the start, the camera behind it (nothing drawn meanwhile)
    const s = (T.startS + m) % T.len, i = T.idx(s), off = T.rl ? T.rl[i] : 0; for (const q of R.cars) { q.vx = q.vz = q.w = 0; }
    P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
    gl.render = () => {}; Render.resetCam(); for (let k = 0; k < 4; k++) Render.frame(1 / 60, 1, P, 'chase', {}); gl.render = draw; return i;
  };
  const cam = Render.camera, z = { bg: sc.background, fog: sc.fog, auto: gl.autoClear };
  // passes over one another in a target: [what, the camera's layer, the material for all or null, clear first]
  const slikaj = (rt, koraki) => {
    const skrij = [], za = new Map(), M0 = cam.layers.mask, col = gl.getClearColor(new THREE.Color()).clone(), al = gl.getClearAlpha(), sh = gl.shadowMap.autoUpdate, ou = [];
    sc.traverse((o) => { if (o.visible && o !== trak && o.material && !Array.isArray(o.material) && (o.material.transparent || o.material.depthWrite === false || o.isPoints || o.isSprite)) { skrij.push(o); o.visible = false; } });
    sc.background = null; sc.fog = null; gl.autoClear = false; gl.shadowMap.autoUpdate = false; gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear();
    for (const k of koraki) {
      const vis = k.brez ? k.brez.filter(o => o.visible) : []; for (const o of vis) o.visible = false;
      if (k.m) for (const [a, b] of k.m) for (const o of a) { za.set(o, o.material); o.material = o.userData.qm || (o.userData.qm = maska(o, b)); }
      cam.layers.set(k.l); sc.overrideMaterial = k.vsi || null; draw.call(gl, sc, cam);
      for (const [o, m] of za) o.material = m; za.clear(); for (const o of vis) o.visible = true;
      if (k.beri) { const b = rt.texture.type === THREE.FloatType ? new Float32Array(rt.width * rt.height * 4) : new Uint8Array(rt.width * rt.height * 4); gl.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, b); ou.push(b); }
    }
    sc.overrideMaterial = null; cam.layers.mask = M0; for (const o of skrij) o.visible = true; sc.background = z.bg; sc.fog = z.fog; gl.autoClear = z.auto; gl.shadowMap.autoUpdate = sh; gl.setClearColor(col, al); gl.setRenderTarget(null); return ou;
  };
  window.QM = { g, R, T, P, A, W, gl, les, listi, grmi, crno, kje, postavi, slikaj };
};

const seznam = async () => {   // 1 and 2
  const { T, A, W, les, listi } = window.QM, L = W.qzTrees || [], o = {}, q = (a, k) => a.length ? a[Math.min(a.length - 1, Math.floor(k * a.length))] : null;
  const h = L.map(t => t.h).sort((a, b) => a - b); o.n = L.length; o.h = [0.05, 0.25, 0.5, 0.75, 0.95, 1].map(k => q(h, k)); o.oblike = [0, 1, 2, 3].map(k => L.filter(t => t.sh === k).length); o.vsaj5 = L.filter(t => t.h >= 5).length;
  let min = 99, minT = 99, on = 0; for (const m of [...les, ...listi]) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const n = A.nrNear(p.getX(i), p.getZ(i)); if (n.i < 0) continue; if (n.dd < min) min = n.dd; if (n.dd <= 0) on++; } } for (const t of L) if (t.dd < minT) minT = t.dd;
  o.dd = min; o.ddDebla = minT; o.predOgrajo = on; o.tri = [...les, ...listi].reduce((a, m) => a + m.geometry.index.count / 3, 0); o.mrez = les.length + listi.length;
  // the tracks and the service roads (their meshes' triangles) and the houses
  const tr = []; W.root.traverse((m) => { if (!/^quezaltepeque (kart|dirt|paved|service)/.test(m.name || '')) return; const p = m.geometry.attributes.position, x = m.geometry.index, n = x ? x.count : p.count, at = (k) => { const i = x ? x.getX(k) : k; return [p.getX(i), p.getZ(i)]; }; for (let k = 0; k < n; k += 3) tr.push([at(k), at(k + 1), at(k + 2)]); });
  const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); }, sg = (x, z, a, b) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
  o.steze = { deblo: 0, krosnja: 0, tri: tr.length }; for (const t of L) { let d = 99; for (const [a, b, c] of tr) { if (Math.abs(a[0] - t.x) > 40 || Math.abs(a[1] - t.z) > 40) continue; const s = [sg(t.x, t.z, a, b), sg(t.x, t.z, b, c), sg(t.x, t.z, c, a)]; d = Math.min(d, s.every(v => v >= 0) || s.every(v => v <= 0) ? 0 : Math.min(seg(t.x, t.z, a, b), seg(t.x, t.z, b, c), seg(t.x, t.z, c, a))); } if (d < 0.4) o.steze.deblo++; if (d < t.r * 0.8) o.steze.krosnja++; }
  const B = (T.def.sk || {}).bld || []; o.hise = 0; for (let k = 0; k < B.length; k += 6) { const [x, z, l, w, deg] = B.slice(k, k + 5), r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); for (const t of L) { const a = (t.x - x) * c + (t.z - z) * s, b = -(t.x - x) * s + (t.z - z) * c; if (Math.abs(a) < l / 2 + 1 && Math.abs(b) < w / 2 + 1) o.hise++; } }
  // the share of 5 m and more, cell by cell
  const png = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, i.width, i.height).data; return { w: i.width, h: i.height, at: (a, b) => d[4 * (b * i.width + a)] }; };
  const chm = await png('/tools/quezaltepeque/chm.png'), lu = await png('/tools/quezaltepeque/lu.png'), kos = new Map(); for (const t of L) { const k = Math.floor(t.x / 10) + ',' + Math.floor(t.z / 10); (kos.get(k) || kos.set(k, []).get(k)).push(t); }
  const krosnja = (x, z) => { let m = 0; const a = Math.floor(x / 10), b = Math.floor(z / 10); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of kos.get((a + i) + ',' + (b + j)) || []) { const d = Math.hypot(t.x - x, t.z - z) / t.r; if (d < 1) m = Math.max(m, t.h * (1 - 0.35 * d * d)); } return m; };
  const S = Array.from({ length: 13 }, () => [0, 0, 0, 0]), G = Array.from({ length: 6 }, () => [0, 0, 0, 0]), pari = [], V = [0, 0, 0]; let pod = 0, tock = 0;
  for (let b = 0; b < chm.h; b++) for (let a = 0; a < chm.w; a++) {
    if (lu.at(a, b) !== 8) continue; const x = -710 + 10 * a + 5 - 227.79, z = -950 + 10 * b + 5 + 125.73, n = A.nrNear(x, z); if (n.i < 0 || n.dd > 60 || n.dd < 0) continue;
    const ni = n.i, nd = n.dd, c = chm.at(a, b); let s = 0; for (let i = 0; i < 25; i++) { const px = x - 4 + 2 * (i % 5), pz = z - 4 + 2 * Math.floor(i / 5), v = krosnja(px, pz), e = A.nrNear(px, pz); s += v; tock++; if (v >= 5) pod++; if (e.i >= 0 && e.dd > 2.5) { V[0]++; if (c >= 5) V[1]++; if (v >= 5) V[2]++; } } s /= 25;
    const k = Math.min(12, Math.floor((((ni * T.ds - T.startS) % T.len + T.len) % T.len) / 250)); for (const q of [S[k], G[Math.min(5, Math.floor(nd / 10))]]) { q[0]++; if (c >= 5) q[1]++; if (s >= 5) q[2]++; q[3] += s; } pari.push([c, s]);
  }
  o.celic = pari.length; o.podatki5 = S.reduce((a, s) => a + s[1], 0) / pari.length; o.igra5 = S.reduce((a, s) => a + s[2], 0) / pari.length; o.povrsina5 = pod / tock; o.kjer = [V[1] / V[0], V[2] / V[0]]; [o.po250, o.po10] = [S, G].map(q => q.map(s => s[0] ? [Math.round(100 * s[1] / s[0]), Math.round(100 * s[2] / s[0])].join('/') : '-'));
  const mc = pari.reduce((a, p) => a + p[0], 0) / pari.length, ms = pari.reduce((a, p) => a + p[1], 0) / pari.length; let xy = 0, xx = 0, yy = 0; for (const [c, s] of pari) { xy += (c - mc) * (s - ms); xx += (c - mc) ** 2; yy += (s - ms) ** 2; } o.povpr = [mc, ms]; o.kor = xy / Math.sqrt(xx * yy); return o;
};

const pogled = ([korak, w, h]) => {   // 3
  const { T, les, listi, grmi, crno, postavi, slikaj } = window.QM; Render.resize(); const rt = new THREE.WebGLRenderTarget(w, h), out = [], dr = [...les, ...listi];
  for (let m = 0; m < T.len; m += korak) {
    const i0 = postavi(m), [a, b] = slikaj(rt, [{ l: 0, vsi: crno, brez: [...dr, ...grmi] }, { l: 6, beri: 1 }, { l: 5, m: [[dr, '1.0']] }, { l: 7, m: [[grmi, '0.5']], beri: 1 }]), n = Array.from({ length: 27 }, () => [0, 0, 0]);
    for (let k = 0; k < a.length; k += 4) if (a[k] && a[k + 1]) { const i = a[k] - 1 + 250 * (a[k + 1] - 1), s = ((i - i0 + T.N) % T.N) * T.ds; if (s > 130) continue; const c = Math.floor(s / 5); n[c][0]++; if (b[k + 2] > 200) n[c][1]++; else if (b[k + 2] > 100) n[c][2]++; }
    const del = (p, q, v) => { let x = 0, y = 0; for (let k = p; k < q; k++) { x += n[k][0]; y += n[k][v]; } return x ? y / x : 0; }; let L0 = 0, L1 = 0; for (let k = 0; k < 26; k++) { if (!n[k][0]) { if (k > 1) break; continue; } L0 = (k + 1) * 5; } for (let k = 0; k * 5 < L0; k++) { if (n[k][0] && n[k][1] + n[k][2] > 0.6 * n[k][0]) break; L1 = (k + 1) * 5; }
    out.push({ m, b: del(0, 12, 1), d: del(12, 27, 1), gb: del(0, 12, 2), gd: del(12, 27, 2), L0, L1 });
  }
  return out;
};

const barva = ([mesta, w, h]) => {   // 4
  const { P, A, les, listi, grmi, crno, kje, postavi, slikaj } = window.QM; Render.resize(); const rt = new THREE.WebGLRenderTarget(w, h), rf = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType }), S = { d: [0, 0, 0, 0], dT: [0, 0, 0, 0], g: [0, 0, 0, 0], t: [0, 0, 0, 0] }, na = [], sv = [];
  const dr = [...les, ...listi];
  for (const m of mesta) {
    postavi(m); const s = Render.snapshot(P, 'chase', Math.max(w, h)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(s, 0, 0, w, h); const D = x.getImageData(0, 0, w, h).data;
    const [b] = slikaj(rt, [{ l: 0, vsi: crno, brez: [...dr, ...grmi] }, { l: 5, m: [[dr, '1.0']] }, { l: 7, m: [[grmi, '0.5']], beri: 1 }]), [p] = slikaj(rf, [{ l: 0, vsi: kje, beri: 1 }]), z = { d: [0, 0, 0, 0], t: [0, 0, 0, 0] };
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const k = 4 * (j * w + i), q = 4 * ((h - 1 - j) * w + i), v = b[k + 2]; let y = null;
      if (v > 200) { if (b[k - 2] > 200 && b[k + 6] > 200) y = 'd'; } else if (v > 100) y = 'g'; else if ((i + j) % 3 === 0 && p[k + 3]) { const X = p[k], Z = p[k + 2], n = A.nrNear(X, Z); if (n.i >= 0 && n.dd > 8 && n.dd < 60 && Math.abs(p[k + 1] - A.nrGround(X, Z)) < 0.3 && A.nrLC(X, Z) === 0) y = 't'; }
      if (!y) continue; for (const a of y === 'g' ? [S.g] : [S[y], z[y]]) { a[0] += D[q]; a[1] += D[q + 1]; a[2] += D[q + 2]; a[3]++; } if (y === 'd') sv.push(0.3 * D[q] + 0.59 * D[q + 1] + 0.11 * D[q + 2]);
    }
    const pv = (a) => a[3] > 200 ? a.slice(0, 3).map(v => Math.round(v / a[3])) : null; na.push([m, pv(z.d), pv(z.t), z.d[3]]);
  }
  sv.sort((a, b) => a - b); const pv = (a) => a[3] ? a.slice(0, 3).map(v => v / a[3]) : null; return { d: pv(S.d), g: pv(S.g), t: pv(S.t), na, sv: [0.02, 0.1, 0.5, 0.9, 0.98].map(k => sv[Math.floor(k * sv.length)]) };
};

const del = async (vp, fn) => { const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, season }); await startTrack(page, 'quezaltepeque'); await page.setViewportSize(vp); await page.evaluate(skupno); const r = await fn(page); if (errors.length) console.log('NAPAKE', errors.slice(0, 3).map(e => String(e).slice(0, 300))); await ctx.close(); return r; };
const LEZ = { width: 844, height: 390 }, POK = { width: 390, height: 844 }, J = {};
try {
  const [a, b] = await Promise.all([
    del(LEZ, async (p) => { const o = { s: await p.evaluate(seznam) }; if (!brez.includes('barva')) o.b = await p.evaluate(barva, [[180, 330, 520, 640, 760, 860, 2560, 2720, 2800, 2900], 640, 296]); if (!brez.includes('pogled')) o.p = await p.evaluate(pogled, [korak, 422, 195]); return o; }),
    brez.includes('pogled') ? null : del(POK, (p) => p.evaluate(pogled, [korak, 195, 422]))]);
  const s = a.s; Object.assign(J, { s, barva: a.b, lezece: a.p, pokonci: b });
  console.log(`dreves ${s.n} (vsaj 5 m: ${s.vsaj5}), oblike ${s.oblike.join('/')}, visine 5/25/50/75/95/100 %: ${s.h.map(v => f(v, 1)).join(' ')} m, trikotnikov ${s.tri}, mrez ${s.mrez}`);
  console.log(`grmicevje do 60 m od ograje, ${s.celic} celic po 10 m: krosnje >= 5 m podatki ${f(100 * s.podatki5, 1)} %, igra ${f(100 * s.igra5, 1)} % (tock pod krosnjo >= 5 m ${f(100 * s.povrsina5, 1)} %; vsaj 2,5 m za ograjo, kjer drevo sme stati: podatki ${f(100 * s.kjer[0], 1)} %, igra ${f(100 * s.kjer[1], 1)} %), povprecje ${f(s.povpr[0], 1)} / ${f(s.povpr[1], 1)} m, korelacija ${f(s.kor)}`);
  console.log(`po 250 m kroga (podatki/igra): ${s.po250.join(' ')}; po 10 m za ograjo: ${s.po10.join(' ')}`);
  console.log(`${s.dd > 0 ? 'ok' : 'NAPAKA'} najmanj za ograjo: oglisce ${f(s.dd)} m, deblo ${f(s.ddDebla)} m, oglisc pred ograjo ${s.predOgrajo}; na stezah in dovozih debel ${s.steze.deblo}, krosenj nad njimi ${s.steze.krosnja}; v hisah ${s.hise}`);
  for (const [ime, p] of [['lezece', a.p], ['pokonci', b]]) if (p) { const v = (q) => q.b + q.gb + 0.5 * (q.d + q.gd), t = p.slice().sort((x, y) => v(y) - v(x)).slice(0, 8), av = (k) => p.reduce((q, v) => q + v[k], 0) / p.length; console.log(`pogled ${ime}, ${p.length} mest: drevesa zakrijejo cesto do 60 m ${f(100 * av('b'), 2)} %, 60-130 m ${f(100 * av('d'), 2)} %; grmi ${f(100 * av('gb'), 2)} %, ${f(100 * av('gd'), 2)} %; najslabse (m: % do 60, % dlje z grmi, vidna dolzina brez > z): ${t.map(v => `${v.m}: ${f(100 * (v.b + v.gb), 1)} ${f(100 * (v.d + v.gd), 1)} ${v.L0}>${v.L1}`).join(', ')}`); }
  if (a.b) { const B = a.b, c = (v) => v ? v.map(x => Math.round(x)).join(' ') : '-', r = (v) => v && B.t ? v.map((x, k) => f(x / B.t[k])).join(' ') : '-'; console.log(`barva: krosnje ${c(B.d)} (na trato ${r(B.d)}), grmovje ${c(B.g)} (${r(B.g)}), trata ${c(B.t)}; svetlost krosenj 2/10/50/90/98 %: ${c(B.sv)}`); console.log('po mestih (krosnje | trata): ' + B.na.map(n => `${n[0]}: ${n[1] ? n[1].join(' ') : '-'} | ${n[2] ? n[2].join(' ') : '-'}`).join('; ')); }
  if (flag('--json', null)) fs.writeFileSync(flag('--json'), JSON.stringify(J));
  if (!(s.dd > 0) || s.steze.deblo || s.hise) process.exitCode = 1;
} finally { await browser.close(); srv.close && srv.close(); }
