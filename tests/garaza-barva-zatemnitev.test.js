// The garage's colour and window tint are seen on the car (K224, 24. 12. 2026; no browser):
//  - the ZRCALNI VLAK's cab is in the player's paint (it was always black: a colour picked in the garage was saved and never seen):
//    its body has painted and striped vertices as the KAMEN's, and no near-black panel stands in for the paint
//  - every one of the 16 window tints changes the glass (DELI.look.TINT: the glass's colour moved or a mirror on it; the clear ceramic
//    film, 13, was a 0.12 of a near-glass colour and was seen on no car)
//  - the sky mixed into the glass is never more than all of it (K236: blue patches on the mirror film, 7)
//   node tests/garaza-barva-zatemnitev.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// ---- the render kit in a sandbox (as deli-barve.test.js) ----
const C = loadCore();
const THREE = require(path.join(ROOT, 'js/vendor/three.r128.min.js'));
const ctx = { THREE, Core: C, console, Math, JSON, Date, Map, Set, WeakMap, Float32Array, Uint32Array, Uint8Array, Uint16Array, Int16Array, Int8Array, Int32Array, Array, Object, Number, String, Error, isFinite, parseFloat, parseInt,
  atob: (b) => Buffer.from(b, 'base64').toString('binary'), performance: { now: () => 0 }, requestAnimationFrame() {},
  window: { innerWidth: 800, innerHeight: 450, addEventListener() {} }, document: { createElement: () => ({ getContext: () => null, width: 0, height: 0 }) } };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['js/data/deli.js', 'js/deli.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8') + (f === 'js/deli.js' ? '\n;globalThis.DELI = DELI;' : '\n;globalThis.DELI_DATA = DELI_DATA;'), ctx, { filename: f });
for (const f of fs.readdirSync(path.join(ROOT, 'js/deli')).filter(f => f.endsWith('.js')).sort()) vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/deli', f), 'utf8'), ctx, { filename: 'js/deli/' + f });
for (const [f, name] of [['js/world.js', 'World'], ['js/render.js', 'Render']]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8') + `\n;globalThis.${name} = ${name};`, ctx, { filename: f });
const R = ctx.Render, D = ctx.DELI;

// ---- the ZRCALNI VLAK's cab in the paint ----
// (the colour-neutral body: the paint's place-holder is [1, 0, 1], the stripe's [0, 1, 0]; every car's own copy is recoloured from them)
const tagged = (id) => { const T = R.kitTry(id); if (!T || T.status !== 'ok') return null; const c = T.geo.attributes.color.array, N = T.geo.userData.outerN; let p = 0, s = 0;
  for (let i = 0; i < N * 3; i += 3) { if (c[i] === 1 && c[i + 1] === 0 && c[i + 2] === 1) p++; else if (c[i] === 0 && c[i + 1] === 1 && c[i + 2] === 0) s++; } return { p, s, N }; };
const Z = tagged('zrcalni'), KA = tagged('kamen');
check('the ZRCALNI VLAK and the KAMEN build (their own bodies)', !!Z && !!KA);
if (Z && KA) {
  check('the ZRCALNI VLAK\'s cab is in the player\'s paint: painted vertices on the outer shell, at least half of the KAMEN\'s', Z.p >= 300 && Z.p >= KA.p * 0.5, `${Z.p} of ${Z.N} (KAMEN ${KA.p} of ${KA.N})`);
  check('its stripe too (the garage\'s second colour)', Z.s > 0, Z.s + ' vertices');
}
const src = fs.readFileSync(path.join(ROOT, 'js/cars/zrcalni.js'), 'utf8');
check('no fixed black stands in for the paint in js/cars/zrcalni.js (P is K.paint; the bonnet mount without its own paint)', /const P = K\.paint\b/.test(src) && !/paint:\s*K\s*=>/.test(src));
check('the garage offers it colours and it starts in one of them (not a black one)', (() => { const M = C.MODELS.find(m => m.id === 'zrcalni'); return !!M && M.kit !== false; })());

// ---- the 16 window tints ----
// (the shader, js/deli/barve.js: glass = mix(glass, c, a); the shine = 1 - 0.7 a; mirror: the sky on it.
// Seen: the colour moved by 0.015 or more on a channel, or the shine down by a fifth or more (a >= 0.3), or a mirror)
const GL = [[0.1, 0.13, 0.19], [0.04, 0.05, 0.08]], T = D.look.TINT, unseen = [], rows = [];
for (let k = 1; k <= 16; k++) { const t = T[k]; if (!t) { unseen.push(k + ' none'); continue; }
  const d = Math.min(...GL.map(g => Math.max(...g.map((v, i) => Math.abs(v + (t.c[i] - v) * t.a - v))))); rows.push(k + ':' + d.toFixed(3) + (t.mirror ? 'm' : ''));
  if (!(d >= 0.015 || t.a >= 0.3 || t.mirror > 0)) unseen.push(k + ' ' + d.toFixed(4)); }
check('every one of the 16 window tints changes the glass (its colour, its shine or a mirror on it)', !unseen.length, unseen.join(', ') || rows.join(' '));
check('the clear ceramic film (13) stays a light one: brighter than the lightest dark film (1), a faint mirror', T[13] && T[13].a <= 0.4 && T[13].c.reduce((a, b) => a + b) > T[1].c.reduce((a, b) => a + b) * 2 && T[13].mirror > 0 && T[13].mirror <= 0.4);
// (each car with its own body takes the tints: DELI.dress is the same code in the garage and in a race)
const IDS = ['nosorogmt', 'hrosc', 'tiger', 'skorpijon'], noGlass = [];
for (const id of IDS) { const K = R.kitTry(id); if (!K || K.status !== 'ok') { noGlass.push(id + ' no body'); continue; } const c = K.geo.attributes.color.array; let g = 0;
  for (let i = 0; i < c.length; i += 3) if (GL.some(G => Math.abs(c[i] - G[0]) < 0.05 && Math.abs(c[i + 1] - G[1]) < 0.05 && Math.abs(c[i + 2] - G[2]) < 0.05)) g++;
  if (g < 12) noGlass.push(id + ' ' + g); }
check('NOSOROG MT, SKAKAČ, TIGER and ŠKORPIJON H have glass the tint finds (the glass\'s colour within 0.05)', !noGlass.length, noGlass.join(', ') || 'all');

// (a body without a kit, TAIFUN LM's: the tint alone goes on its material, every one of the 16, in the garage and in a race; no other part does)
{ const M = C.MODELS.find(m => m.id === 'lm'), mk = () => { const m = new THREE.MeshPhongMaterial({ vertexColors: true }); m.userData.dirt = { value: 0 }; return m; };
  const dress = (deli, mat) => D.dress({ car: { deli }, M, E: null, mat, body: null, bodyG: null, grp: null }), miss = [];
  for (let k = 1; k <= 16; k++) { const mat = mk(), d = dress({ zatemnitev: k, barva: 5 }, mat), sh = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <specularmap_fragment>\n#include <emissivemap_fragment>' };
    mat.onBeforeCompile(sh); const G = sh.uniforms.uDlG && sh.uniforms.uDlG.value;
    if (!d || d.low !== 0 || typeof d.step !== 'function' || !G || Math.abs(G.w - T[k].a) > 1e-9 || Math.abs(G.x - T[k].c[0]) > 1e-9 || !/step\(0\.020, min\(distance/.test(sh.fragmentShader)) miss.push(k); }
  check('TAIFUN LM (no kit): each of the 16 tints goes on its glass, not on its black parts (the glass\'s colour within 0.02)', !!M && !M.kit && !miss.length, miss.join(', ') || 'all');
  const m0 = new THREE.MeshPhongMaterial(), k0 = m0.onBeforeCompile;
  check('and nothing without a tint, nor on the shared material', dress({ barva: 5 }, mk()) === null && dress({ zatemnitev: 4 }, m0) === null && m0.onBeforeCompile === k0);
  check('render.js dresses a body without a kit when it has a tint', /car\.deli && \(KE \? KE\.deli : car\.deli\.zatemnitev\)/.test(fs.readFileSync(path.join(ROOT, 'js/render.js'), 'utf8')));
}

// (STRELA EV, an old body with mounts: the tint dressed first (v.dl) must not take the underglow and the smoke's place in oldMountFit (K240))
{ const M = C.MODELS.find(m => m.id === 'ev'), g0 = D.glow; let calls = 0; D.glow = () => { calls++; return { mesh: null, step: () => {} }; };
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  const grp = new THREE.Group(), b = new THREE.Mesh(geo, new THREE.MeshPhongMaterial()); grp.add(b); const v = { grp, body: b, dl: { low: 0, step: () => {}, smoke: null } }, fit = () => { try { R.oldMountFit(v, M, { zatemnitev: 7, luc_pod_avtom: 3, dim_gum: 2 }, 0xc0392b, { own: true, smoke: true }); } catch (e) { return String(e); } return ''; };
  const e1 = fit(), dl = v.dl; fit(); D.glow = g0;
  check('STRELA EV: with a tint the underglow and the smoke stay, and a second fit adds no second underglow', !!dl && dl.glow === true && !!dl.smoke && v.dl === dl && calls === 1, `${calls} glows ${e1}`); }

// ---- the sky mixed into the glass: never more than all of it (K236) ----
// (the mirror film (7) lifts the specular strength to × 2.8; mix(colour, sky, 2.8 × cgR) went past 1 and took red and green under 0: vivid
// blue patches on the screen in the garage (TAIFUN LM, STRELA EV, KAZE RS, VIHAR V8). The real shader text is built here, render.js's sky
// (CG_ENV) and then the car's dress, and the sky's share in every blend of it is worked out for the strongest shine)
{ const m = /const CG_ENV = (\(\(\) => \{[\s\S]*?\}\)\(\));/.exec(fs.readFileSync(path.join(ROOT, 'js/render.js'), 'utf8')), sky = m ? vm.runInNewContext(m[1], { THREE }) : '';
  const M = C.MODELS.find(m => m.id === 'lm'), over = [], seen = [];
  for (let k = 1; k <= 16; k++) { const mat = new THREE.MeshPhongMaterial({ vertexColors: true }); mat.userData.dirt = { value: 0 };
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', sky); };
    D.dress({ car: { deli: { zatemnitev: k } }, M, E: null, mat, body: null, bodyG: null, grp: null });
    const sh = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <specularmap_fragment>\n#include <envmap_fragment>' }; mat.onBeforeCompile(sh);
    // (the three ways three.js blends the sky: mix(a, b, share), and + envColor.xyz * share)
    const shares = [...sh.fragmentShader.matchAll(/(?:envColor\.xyz(?: \* specularStrength)?, |\+= envColor\.xyz \* )(.*?)( \);|;)/g)].map(x => x[1].trim());
    const S = T[k].mirror ? 1 + T[k].mirror * 1.5 : 1 - 0.7 * T[k].a; seen.push(shares.length);
    for (const e of shares) for (const cgR of [0.2, 0.6, 1]) { let v; try { v = vm.runInNewContext(e, { min: Math.min, max: Math.max, clamp: (x, a, b) => Math.min(b, Math.max(a, x)), specularStrength: S, cgR }); } catch (_) { v = NaN; }
      if (!(v >= 0 && v <= 1)) over.push(`${k}: ${e} = ${v}`); } }
  check('the sky\'s share in the glass stays within 0 to 1 at every one of the 16 tints (over 1: blue patches on the mirror film, 7)', seen.length === 16 && seen.every(c => c === 3) && !over.length, over.slice(0, 2).join(' | ') || `${seen[0]} blends`); }

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
