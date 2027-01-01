// Pikes Peak on the historic gravel road (id 'pikesg', js/tracks/pikesg.js): the same road as 'pikes' (layout, heights, length, start and finish),
// only the surface is makadam, no kerbs, its own id (own records, ghosts and boards), shown on the Pikes Peak card as a choice, not as a card of its own.
// The whole race on autopilot is in tests/pikes.test.js; this test checks the track's definition and its surface.
//   node tests/pikesg.test.js
'use strict';
const { loadCore } = require('./lib/core.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const A = C.TRACKS.find(d => d.id === 'pikes'), G = C.TRACKS.find(d => d.id === 'pikesg');

// 1. the definition: a variant of the asphalt road with an id and names of its own, in both languages
check('definition: pikesg exists, a variant of pikes, road surface makadam', !!A && !!G && G.variantOf === 'pikes' && G.roadSurface === 'makadam' && A.roadSurface !== 'makadam');
check('definition: its own id and names (Slovenian and English), a description in both', G.id !== A.id && G.name !== A.name && /makadam/i.test(G.name) && !!G.desc && !!G.en && /gravel/i.test(G.en.name) && !!G.en.desc);
check('definition: the road itself the same as the asphalt one (an open road, a time trial, the same ways to drive it)',
  G.open === A.open && G.timeTrial === A.timeTrial && (G.modes || []).join(',') === (A.modes || []).join(',') && G.theme === A.theme && G.tracks === undefined);
check('definition: not frozen (no test / pending), not in the big championship', !G.test && !G.pending && !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('pikesg'));
check('definition: listed once, after the asphalt road (the other tracks keep their places)', C.TRACKS.filter(d => d.id === 'pikesg').length === 1 && C.TRACKS.indexOf(G) > C.TRACKS.indexOf(A));

// 2. the same road: length, start, finish and the heights
const TA = new C.Track(A), TG = new C.Track(G);
check('road: the same length, start and finish line as the asphalt road', Math.abs(TA.len - TG.len) < 1e-6 && Math.abs(TA.startS - TG.startS) < 1e-6 && Math.abs(TA.finishS - TG.finishS) < 1e-6,
  `${TG.len.toFixed(0)} m, start ${TG.startS.toFixed(0)}, finish ${TG.finishS.toFixed(0)}`);
{
  let dh = 0, dxz = 0;
  for (let i = 0; i < TA.N; i += 25) { dxz = Math.max(dxz, Math.hypot(TA.px[i] - TG.px[i], TA.pz[i] - TG.pz[i])); dh = Math.max(dh, Math.abs(TA.elevAt(i / TA.N * TA.len).y - TG.elevAt(i / TG.N * TG.len).y)); }
  check('road: the same line and heights (the ground plan and the climb unchanged)', TA.N === TG.N && dxz < 1e-6 && dh < 1e-6, `max plan diff ${dxz.toExponential(1)} m, height diff ${dh.toExponential(1)} m`);
}

// 3. the surface: makadam (5) on the road all the way, asphalt (0) on the other, no kerbs on the gravel
{
  const q = {}, at = (T, s, d) => { const i = T.idx(s); T.query(T.px[i], T.pz[i], i, q); return T.surface(q); };
  const cnt = (T) => { const c = {}; for (let s = T.startS + 10; s < T.finishS - 10; s += 40) { const v = at(T, s); c[v] = (c[v] || 0) + 1; } return c; };
  const cg = cnt(TG), ca = cnt(TA), tot = (c) => Object.values(c).reduce((a, b) => a + b, 0);
  check('surface: the gravel road is makadam (5) over most of its length, the asphalt road is not', (cg[5] || 0) > 0.8 * tot(cg) && !(ca[5] > 0.2 * tot(ca)), `gravel ${JSON.stringify(cg)}, asphalt ${JSON.stringify(ca)}`);
  const curbs = (T) => { let k = 0; for (let i = 0; i < T.N; i++) if (T.curb && T.curb[i]) k++; return k; };
  check('surface: no kerbs on the gravel road', curbs(TG) === 0, `${curbs(TG)} kerb samples`);
}

// 4. the commentator: every named place has the gravel road's own lines (a line under a name that is not on the road is never said)
{
  const same = (G.names || []).filter((p, k) => !p.say || JSON.stringify(p.say) === JSON.stringify(((A.names || [])[k] || {}).say)).map(p => p.n);
  check('commentator: every named place has lines of its own for the gravel road', (G.names || []).length > 0 && !same.length, same.join(', '));
}

// 5. the gravel's look (js/world-pikesg.js) changes lines of shared shaders: a line that was rewritten there would quietly stay as it is, and the road would be rough and blotchy again
{
  const fs = require('fs'), path = require('path'), src = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), own = src('world-pikesg.js');
  const a = own.indexOf('  const FLAT = '), b = own.indexOf('  const shade = '), { CALM, FINE } = new Function(own.slice(a, b) + '\nreturn { CALM, FINE };')();
  const gone = [...CALM.map(([s]) => ['world-cesta.js', s]), ...FINE.map(([s]) => ['world-pikes.js', s]), ['world-pikes.js', 'getShadowMask() * clamp( 1.0 + pkE'], ['world-pikes.js', 'pkSj = getShadowMask();'], ['world-pikes.js', 'BRDF_Diffuse_Lambert( diffuseColor.rgb ) * pkSj'], ['world-pikes.js', '*= 1.0 + pkK * vec3( 1.12, 1.0, 0.84 )'], ['vzmetenje.js', 'uVzK * ']].filter(([f, s]) => !src(f).includes(s));
  check('look: the lines of the shared shaders that the gravel road changes are still there', CALM.length === 5 && FINE.length === 1 && !gone.length, gone.map(([f, s]) => `${f}: ${s}`).join('; '));
  // …and that they are changed in the game too: the shared gravel layer is laid over the finished material at the end of the build, so its lines exist only after that (changed too early, every one of them quietly stays as it is)
  const c = own.indexOf('  const end = World.cesta'), d = own.indexOf('  const base = World.ext.pikesgDan;'), lay = (id) => {
    const m = { userData: { pgWet: 1 }, customProgramCacheKey: () => 'road', onBeforeCompile(sh) { sh.fragmentShader += '|road'; } }, root = { traverse(f) { f({ material: m }); f({}); } },
      World = { cesta: { finish() { const f = m.onBeforeCompile; m.userData.ceProd = 1; m.onBeforeCompile = (sh, g) => { f.call(m, sh, g); sh.fragmentShader += CALM.map(([s]) => '|' + s).join(''); }; return 7; } } };
    new Function('World', 'CALM', own.slice(c, d))(World, CALM); const r = World.cesta.finish({ root }, {}, { def: { id } }), sh = { fragmentShader: '' }; m.onBeforeCompile(sh, null); return { r, text: sh.fragmentShader, key: m.customProgramCacheKey() };
  }, mine = c > 0 && d > c ? lay('pikesg') : null, other = mine && lay('pikes');
  check('look: the gravel road\'s changes come after the shared layer is laid, and only on this road', !!mine && mine.r === 7 && other.r === 7 && CALM.every(([s, z]) => mine.text.includes(z) && other.text.includes('|' + s) && !other.text.includes(z)) && mine.key !== other.key, mine ? `${mine.key} / ${other.key}` : 'the step is gone');
  // the start, finish and checkpoint lines are drawn in the road's own surface: that needs the road's own position (metres along and across) in its shader, the checkpoints' strips marked as paint, and a place for every checkpoint
  const need = ['vRd = vec2( uv.x * 8.0 - 7.0, uv.y * 8.0 );', 'vPaint = paint;', "addM(gq, qMat)"].filter(s => !src('world-pikes.js').includes(s));
  check('look: the painted lines have what they are drawn from (the road\'s own metres, four places for the checkpoints)', !need.length && TG.cpS.length > 0 && TG.cpS.length <= 4, need.join('; ') + ` ${TG.cpS.length} checkpoints`);
  // the builder's flat lines go off the road's meshes as the world is built: the chequered strips whole, a checkpoint's white line (the last corners of its piece of road) off every attribute; the rest stays as it is
  const e = own.indexOf('  const strips = (ctx) =>'), f = own.indexOf('  const gr = World.ext.goreRob'), A = (size, v) => ({ itemSize: size, count: v.length / size, array: Float32Array.from(v), getX(i) { return this.array[i * size]; }, getY(i) { return this.array[i * size + 1]; }, getZ(i) { return this.array[i * size + 2]; } });
  const mesh = (pts, paint) => ({ isMesh: true, material: { map: {} }, geometry: { attributes: Object.assign({ position: A(3, pts.flat()) }, paint ? { paint: A(1, paint) } : {}), setAttribute(k, v) { this.attributes[k] = v; } } });
  const six = (x) => [[x, 0, 0], [x + 1, 0, 0], [x, 0, 1], [x, 0, 1], [x + 1, 0, 0], [x + 1, 0, 1]], road = mesh([...six(50), ...six(60)], [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]), plain = mesh([...six(50), ...six(60)], new Array(12).fill(0)), far = mesh(six(500)), kids = [mesh(six(0)), road, plain, far, mesh(six(99))], keep = plain.geometry.attributes.position;
  const root = { children: kids, remove(m) { kids.splice(kids.indexOf(m), 1); } }, THREE = { BufferAttribute: function (arr, size) { return A(size, Array.from(arr)); } };
  if (e > 0 && f > e) new Function('T', 'THREE', own.slice(e, f) + '\nreturn strips;')({ startIdx: 0, finishIdx: 1, px: [0, 99], pz: [0, 0], hy: [0, 0] }, THREE)({ root });
  check('look: the builder\'s flat lines are off the road, and nothing else with them', kids.length === 3 && kids[0] === road && kids[2] === far && ['position', 'paint'].every(k => road.geometry.attributes[k].count === 6) && plain.geometry.attributes.position === keep, `${kids.length} meshes, ${road.geometry.attributes.position.count} corners`);
  // a shader that moves its points takes its meshes out of the game's test of what is in the view (js/render.js, stillList): the whole road was drawn, on a phone too
  const mov = own.match(/\b(?:transformed|mvPosition|gl_Position)(?:\.\w+)?\s*[-+*\/]?=(?!=)[^;]*;/g) || [];
  check('look: no shader of the gravel road moves its points (the road out of the view is not drawn)', src('render.js').includes('const movSh = new WeakSet()') && !mov.length, mov.join(' '));
  // the dust: light by day, darker at night (no glow of its own; the colour is read at every puff)
  const D = G.dust || {}, had = globalThis.Render, at = (tod) => { globalThis.Render = { atmos: { tod } }; return Array.from(D.col || []); }, day = at('day'), night = at('night'); if (had === undefined) delete globalThis.Render; else globalThis.Render = had;
  check('look: the dust is the road\'s own (pale by day, darker at night)', D.rate > 0 && D.life > 0.6 && day.length === 3 && day.every(v => v > 0.6 && v <= 1) && night.every((v, i) => v > 0 && v < 0.8 * day[i]), `day ${day.map(v => v.toFixed(2))}, night ${night.map(v => v.toFixed(2))}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
