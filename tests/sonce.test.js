// The sun from the place, the date and the hour (js/render-sonce.js, Grafika AAA H3) and the height fog's numbers (js/render-megla.js, H4).
// The sun's position of every track that names its day (def.sonce) against another, independent calculation (the Astronomical Almanac's
// low-precision formulas: the mean longitude and anomaly, the ecliptic longitude, the obliquity, the sidereal time; the year 2026), within
// 1°; the day's light keeps its length, comes from the real azimuth and never from lower than MIN_EL; a track without def.sonce, a test and
// a pending track keep their light; the fog is off without def.megla and on test and pending tracks, its density 3.912 / visibility.
// The air's own blue (aerial perspective, js/render-megla.js): on live tracks only, the end of the fog still the horizon's colour.
//   node tests/sonce.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.join(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const FV = '#ifdef USE_FOG\n\tfogDepth = - mvPosition.z;\n#endif';
const lib = { basic: { uniforms: { fogColor: { value: 0 } } }, depth: { uniforms: {} } };
const ctx = vm.createContext({ Render: { ext: {}, buildWorld() {} }, World: { build: () => ({}) }, Math, Float32Array, WeakMap, isFinite,
  THREE: { ShaderChunk: { fog_vertex: FV, fog_pars_vertex: '', fog_pars_fragment: '', fog_fragment: '#ifdef USE_FOG\n\tfloat fogFactor = smoothstep( fogNear, fogFar, fogDepth );\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n#endif' }, ShaderLib: lib, UniformsLib: { fog: { fogColor: { value: 0 } } } } });
for (const f of ['render-sonce.js', 'render-megla.js', 'render-nebo.js']) vm.runInContext(fs.readFileSync(path.join(REPO, 'js', f), 'utf8'), ctx);
const S = ctx.Render.ext.sonce, M = ctx.Render.ext.megla, NB = ctx.Render.ext.nebo;

// the tracks' own days, read from their files (the line that names sonce and megla)
const defs = [];
for (const f of fs.readdirSync(path.join(REPO, 'js', 'tracks'))) {
  const m = /^\s*sonce: (\{[^}]*\}), megla: (\{[^}]*\})/m.exec(fs.readFileSync(path.join(REPO, 'js', 'tracks', f), 'utf8'));
  if (m) defs.push({ id: f.replace(/\.js$/, ''), sonce: vm.runInNewContext('(' + m[1] + ')'), megla: vm.runInNewContext('(' + m[2] + ')') });
}
check('tracks with def.sonce and def.megla found (Spa, Killar)', ['killar', 'spa'].every(id => defs.some(d => d.id === id)), defs.map(d => d.id).join(', '));

// the independent calculation: elevation and azimuth (degrees, from the north through the east)
const R = Math.PI / 180;
function almanac(s) {
  const [mo, d] = s.datum.split('-').map(Number), jd = Date.UTC(2026, mo - 1, d, 0, 0, 0) / 86400000 + 2440587.5 + (s.ura - s.tz) / 24, k = jd - 2451545;
  const L = 280.46 + 0.9856474 * k, g = (357.528 + 0.9856003 * k) * R, lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, eps = (23.439 - 4e-7 * k) * R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const H = (280.46061837 + 360.98564736629 * k + s.lon) * R - ra, phi = s.lat * R;
  const el = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(phi) - Math.cos(dec) * Math.cos(H) * Math.sin(phi));
  return { el: el / R, az: (az / R + 360) % 360 };
}
for (const d of defs) {
  const p = S.pos(d.sonce), a = almanac(d.sonce), dAz = Math.abs(((p.az - a.az + 540) % 360) - 180);
  check(`${d.id}: the sun within 1° of the independent calculation`, Math.abs(p.el - a.el) < 1 && dAz < 1, `elevation ${p.el.toFixed(2)}° / ${a.el.toFixed(2)}°, azimuth ${p.az.toFixed(2)}° / ${a.az.toFixed(2)}°`);
  check(`${d.id}: the sun is up at the track's hour, sets in the west and rises in the east`, p.el > 0 && p.dusk && p.dusk[0] < 0 && p.dawn[0] > 0);
  // the day's light: the length kept, the real azimuth, never lower than MIN_EL
  const col = { r: 1, g: 1, b: 1, setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; } };
  const D = { off: [-80, 96, 70], sunC: col }, K = { off: [-120, 30, 40] }, L0 = Math.hypot(...D.off), kh = Math.hypot(K.off[0], K.off[2]);
  S.apply(D, K, false, d, undefined);
  const pL = S.pos(d.sonce, NB.ura(d));   // (the light at the hour js/render-nebo.js sets: the late afternoon)
  const el = Math.asin(D.off[1] / Math.hypot(...D.off)) / R, az = (Math.atan2(D.off[0], -D.off[2]) / R + 360) % 360;
  check(`${d.id}: the day's light from the real azimuth, at the real height (at least ${S.MIN_EL}°), its length kept`,
    Math.abs(Math.hypot(...D.off) - L0) < 1e-6 && Math.abs(az - pL.az) < 1e-6 && Math.abs(el - Math.max(S.MIN_EL, pL.el)) < 1e-6, `elevation ${el.toFixed(2)}°, azimuth ${az.toFixed(2)}°`);
  check(`${d.id}: the dusk's light from where the sun sets, its height kept`, K.off[1] === 30 && Math.abs(Math.hypot(K.off[0], K.off[2]) - kh) < 1e-6 && K.off[0] < 0);
  // the fog's numbers
  const T = { def: d, len: 1000, elevAt: (s) => ({ y: 5 + s / 100 }) }, P = M.U.hzP;
  M.frame(T, [0, 3, 4], { r: 1, g: 0.9, b: 0.8 }, { color: { r: 0.5, g: 0.6, b: 0.7 } });
  check(`${d.id}: the fog on, its density 3.912 / visibility at the road's lowest point`, P[3] === 1 && Math.abs(P[0] - 3.912 / (d.megla.vid * 1000)) < 1e-9 && Math.abs(P[1] - 1 / d.megla.H) < 1e-9 && P[2] === 5, Array.from(P).join(', '));
  check(`${d.id}: the fog's share at most 60 %, none nearer than 30 m`, Math.abs(M.U.hzF[3] - 0.6) < 1e-6 && M.U.hzC[3] === 30 && Math.abs(Math.hypot(M.U.hzS[0], M.U.hzS[1], M.U.hzS[2]) - 1) < 1e-6);
  // the sky and the light of the hour (js/render-nebo.js): the options' hours, the season, the valley's layer, the zenith
  {
    const z = (def) => { const c = { r: 0.25, g: 0.49, b: 0.82 }; NB.zenith(c, def); return c; };
    const hB = NB.ura(d), pB = S.pos(d.sonce, hB), vB = NB.dol(d), zB = z(d);
    const off = [{ ...d, test: true }, { ...d, pending: true }, { id: 'x' }].every(x => NB.dol(x) === null && z(x).b === 0.82);
    check(`${d.id}: late afternoon (Matej's choice B): the sun ${NB.LOW_EL}° high in the west, later than the track's own hour`,
      Math.abs(pB.el - NB.LOW_EL) < 0.5 && pB.d[0] < 0 && hB > d.sonce.ura && NB.debug === undefined, `B ${hB.toFixed(2)}, the track's ${d.sonce.ura}`);
    check(`${d.id}: the season of its date`, NB.season(d) === 'summer' && NB.season({ sonce: { ...d.sonce, lat: -30 } }) === 'winter' && NB.season({ sonce: { ...d.sonce, datum: '10-05' } }) === 'autumn');
    check(`${d.id}: the valley's mist thicker than the afternoon's, the zenith deeper under the low sun; none on a test, a pending, a plain track`,
      vB.vid < 30 && vB.vid >= 14 && vB.H <= 150 && zB.r < 0.25 && zB.b <= 0.82 && off, `visibility ${vB.vid.toFixed(0)} km`);
    const T2 = { def: d, len: 1000, elevAt: () => ({ y: 0 }) }; M.frame(T2, [0, 3, 4], { r: 1, g: 1, b: 1 }, { color: { r: 0.5, g: 0.6, b: 0.7 } });
    check(`${d.id}: the valley's layer in the fog's numbers, 3.912 / its visibility`, Math.abs(M.U.hzN[0] - 3.912 / (vB.vid * 1000)) < 1e-9 && Math.abs(M.U.hzN[1] - 1 / vB.H) < 1e-9);
  }
  for (const [name, def] of [['a test track', { ...d, test: true }], ['a pending track', { ...d, pending: true }], ['a track without def.sonce and def.megla', { id: 'x' }]]) {
    const D2 = { off: [-80, 96, 70], sunC: { setRGB() { this.hit = 1; } } }, K2 = { off: [-120, 30, 40] };
    S.apply(D2, K2, false, def, undefined); M.frame({ def, len: 1000, elevAt: () => ({ y: 0 }) }, [0, 3, 4], col, { color: col });
    check(`${d.id} as ${name}: the light and the fog as they were`, D2.off.join() === '-80,96,70' && K2.off.join() === '-120,30,40' && !D2.sunC.hit && P[3] === 0);
  }
}
// a low sun: the shadow's light not under MIN_EL, the light warmer
{
  const s = { lat: 50.44, lon: 5.97, datum: '12-21', ura: 15, tz: 1 }, p = S.pos(s), c = { r: 1, g: 1, b: 1, setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; } }, D = { off: [-80, 96, 70], sunC: c };
  S.apply(D, { off: [-120, 30, 40] }, false, { sonce: s }, undefined);
  const el = Math.asin(D.off[1] / Math.hypot(...D.off)) / R;
  check('a low winter sun: the light from MIN_EL, warmer (less blue than red)', p.el < S.MIN_EL && Math.abs(el - S.MIN_EL) < 1e-6 && c.r === 1 && c.b < c.g && c.g < 1, `real elevation ${p.el.toFixed(1)}°, the light's ${el.toFixed(1)}°`);
}
// the shader chunk: the haze added to the fog's chunks once, the uniforms shared
check('the fog chunks carry the haze, its uniforms one shared value', /hzV/.test(ctx.THREE.ShaderChunk.fog_vertex) && /hzV\.a/.test(ctx.THREE.ShaderChunk.fog_fragment) && lib.basic.uniforms.hzP.value === M.U.hzP && ctx.THREE.UniformsLib.fog.hzP.value === M.U.hzP && !lib.depth.uniforms.hzP);

// the air's own blue (aerial perspective): on live tracks only, less of it in dusty air and in the rain; the share per channel ends at the
// horizon's colour (f = 1: nothing seen less far) and grows with the distance; the far views of a live world take it, those of a test world not
{
  const T = (def) => ({ def, len: 1000, elevAt: () => ({ y: 0 }) }), sun = { r: 1, g: 1, b: 1 }, air = { color: { r: 0.8, g: 0.86, b: 0.9 } }, dust = { color: { r: 0.9, g: 0.84, b: 0.76 } };
  const at = (def, fog, rain, root) => { M.frame(T(def), [0, 3, 4], sun, fog, false, rain, root); return Array.from(M.U.hzR); };
  const day = at({ id: 'x' }, air, 0), gulf = at({ id: 'x' }, dust, 0), wet = at({ id: 'x' }, air, 1), off = [at({ id: 'x', test: true }, air, 0), at({ id: 'x', pending: true }, air, 0), at({ id: 'koli' }, air, 0), at({ id: 'london' }, air, 0)];
  check('the air\'s blue: red less, blue more on a live track, 0 on a test and a pending one, on Koli and London', day[0] < 0 && day[2] > 0 && off.every(v => v.every(x => x === 0)), day.map(x => x.toFixed(2)).join(' '));
  check('the air\'s blue: weaker in dusty air and in the rain, none of it lost', gulf[2] > 0 && gulf[2] < day[2] * 0.75 && wet[2] > 0 && wet[2] < day[2] * 0.5, `day ${day[2].toFixed(2)}, dust ${gulf[2].toFixed(2)}, rain ${wet[2].toFixed(2)}`);
  const FF = ctx.THREE.ShaderChunk.fog_fragment, m = /fogColor, (\( .* \)) \);/.exec(FF), f = m && new Function('fogFactor', 'hzR', 'return ' + m[1]);
  let ok = !!f, grows = ok; for (const b of [...M.AIR, ...M.FAR]) { ok = ok && f(0, b) === 0 && f(1, b) === 1 && f(0.37, 0) === 0.37; for (let i = 0; i < 100; i++) grows = grows && f((i + 1) / 100, b) > f(i / 100, b); }
  check('the fog\'s share per channel: 0 near, the horizon\'s whole colour at the end, growing between; without the blue the old one', ok && grows, m && m[1]);
  const far = () => ({ geometry: { attributes: { aHz: {} } }, material: { onBeforeCompile() { }, customProgramCacheKey: () => 'k' } });
  const frag = (o) => { const sh = { uniforms: {}, fragmentShader: 'uniform vec3 uHz;\ngl_FragColor.rgb = mix( gl_FragColor.rgb, uHz, vHz );' }; o.material.onBeforeCompile(sh); return sh; };
  const a = far(), b = far(), root = { children: [{}, a] }, root2 = { children: [b] }; at({ id: 'x' }, air, 0, root); at({ id: 'x' }, air, 0, root); at({ id: 'x', test: true }, air, 0, root2);
  const A = frag(a), B = frag(b);
  check('a far view of a live world takes the blue once, one of a test world stays as it was', A.uniforms.hzQ.value === M.Q && (A.fragmentShader.match(/hzQ/g) || []).length === 2 && a.material.customProgramCacheKey() === 'k|zrak'
    && !B.uniforms.hzQ && B.fragmentShader.includes('uHz, vHz )') && b.material.customProgramCacheKey() === 'k');
}

// the rubber's highlight (N8) follows the world last built, however it is built: the real js/render.js takes the world by World.build, both in
// one piece (Render.buildWorld) and in steps (Render.buildWorldSteps, the game's way since #2309), so here a build is one call of World.build
{
  const src = fs.readFileSync(path.join(REPO, 'js', 'render.js'), 'utf8'), at = src.indexOf('function* buildWorldSteps('), nx = src.indexOf('\n  function ', at);
  check('js/render.js builds in steps through World.build', at > 0 && /\bWorld\.build\(scene, track,/.test(src.slice(at, nx)));
  const scene = { add() { } }, W = ctx.World, sun = { def: defs[0] }, plain = { def: { id: 'x' } }, test = { def: { ...defs[0], test: true } };
  const spec = () => { const c = { setRGB(r) { this.r = r; } }; const o = { name: 'rubberline', userData: { m: { specular: c } } }; scene.add(o); scene.add(o); c.setRGB(1, 1, 1); return c.r; };   // (added twice: the factor once)
  const got = [plain, sun, sun, plain, test, sun].map(t => { W.build(scene, t); return spec(); });
  check('the rubber\'s highlight: SPEC_K once on a real-sun track, whole on any other, whichever came before', got.join() === [1, S.SPEC_K, S.SPEC_K, 1, 1, S.SPEC_K].join(), got.join(', '));
}

console.log(`\n${bad ? 'FAILED' : 'PASSED'}: ${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
